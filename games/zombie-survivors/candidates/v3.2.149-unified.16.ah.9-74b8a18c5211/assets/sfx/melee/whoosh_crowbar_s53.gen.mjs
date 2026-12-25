/* S53 W10b: air-only crowbar whoosh. Deterministic (no RNG). Run: node whoosh_crowbar_s53.gen.mjs
 * Sources (existing project OGGs, left untouched): melee/swing_02.ogg (body) + melee/swing_01.ogg (air layer).
 * swing_03 is deliberately NOT used (18% energy < 200 Hz = thud / door-trunk read).
 * Chain: cut ~170 ms around energy peak -> zero-phase highpass 900 Hz (4th order) -> gentle lowpass 9 kHz ->
 * mix 1.0 / 0.55 -> asymmetric envelope (15 ms rise, ~100 ms decay) -> edge fades -> peak-normalise.
 * Nothing here has been heard by a human. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SR, decode, shape, hp4, lp6, fadeEdges, peak, rms, writeWav16, sha256File, measureFile } from "../s53_audio_lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const sfx = path.resolve(here, "..");
const SRC_BODY = path.join(sfx, "melee", "swing_02.ogg");
const SRC_AIR = path.join(sfx, "melee", "swing_01.ogg");
const OUT = path.join(here, "whoosh_crowbar_s53.wav");
const WIN_MS = 170, TARGET_PEAK_DBFS = -1.5;

function energyPeakCut(x, winMs) {
  const w = Math.floor(winMs / 1000 * SR), step = Math.floor(0.005 * SR);
  let best = 0, bestE = -1;
  for (let i = 0; i + w <= x.length; i += step) { const e = rms(x, i, i + w); if (e > bestE) { bestE = e; best = i; } }
  return { start: best, end: best + w };
}
function envelope(n) {
  const rise = Math.floor(0.015 * SR), tau = 0.045 * SR; /* exp decay: 45 ms tau -> ~100 ms to -20 dB */
  const e = new Float32Array(n);
  for (let i = 0; i < n; i++) e[i] = i < rise ? i / rise : Math.exp(-(i - rise) / tau);
  return e;
}
function prep(file) {
  const x = decode(file);
  const cut = energyPeakCut(x, WIN_MS);
  let seg = Float32Array.from(x.subarray(cut.start, cut.end));
  seg = shape(seg, (f) => hp4(900)(f) * lp6(9000)(f));
  return { seg, cut };
}
const a = prep(SRC_BODY), b = prep(SRC_AIR);
const n = Math.min(a.seg.length, b.seg.length);
const mix = new Float32Array(n);
for (let i = 0; i < n; i++) mix[i] = a.seg[i] + 0.55 * b.seg[i];
const env = envelope(n);
for (let i = 0; i < n; i++) mix[i] *= env[i];
fadeEdges(mix, 3, 6);
const pk = peak(mix), tgt = Math.pow(10, TARGET_PEAK_DBFS / 20);
for (let i = 0; i < n; i++) mix[i] *= tgt / pk;
writeWav16(OUT, mix, SR);

const m = measureFile(OUT);
const meta = {
  file: "melee/whoosh_crowbar_s53.wav", generator: "melee/whoosh_crowbar_s53.gen.mjs", lane: "S53 W10b",
  purpose: "air-only crowbar swing whoosh; replaces dense/flat whoosh_crowbar_01.wav via AR_CROWBAR_WHOOSH_S53 (old file kept)",
  sources: [
    { file: "melee/swing_02.ogg", sha256: sha256File(SRC_BODY), cutSamples: [a.cut.start, a.cut.end], role: "body (weight 1.0)" },
    { file: "melee/swing_01.ogg", sha256: sha256File(SRC_AIR), cutSamples: [b.cut.start, b.cut.end], role: "air layer (weight 0.55)" }
  ],
  excluded: ["melee/swing_03.ogg (18% <200 Hz)"],
  chain: "cut 170 ms @ energy peak; zero-phase HP4 900 Hz * LP6 9 kHz; mix; env rise 15 ms / exp tau 45 ms; fades 3/6 ms; normalise peak " + TARGET_PEAK_DBFS + " dBFS",
  measured: { durationS: m.durationS, peakDbFS: m.peakDbFS, rmsDbFS: m.rmsDbFS, crestDb: m.crestDb, centroidHz: m.centroidHz, onsetMs: m.onsetMs, lt200Frac: m.bandFrac.lt200, sha256: m.sha256 },
  reference_old: { file: "melee/whoosh_crowbar_01.wav", durationS: 0.24, peakDbFS: -1.41, rmsDbFS: -15.5, centroidHz: 3157 },
  humanListen: "NOT DONE - acceptance requires an owner/human A/B",
  license_note: "derived from existing project swing_* OGGs (see ATTRIBUTION.txt / ATTRIBUTION_S53.txt); placeholders ship with credits, never called cleared"
};
fs.writeFileSync(path.join(here, "whoosh_crowbar_s53.meta.json"), JSON.stringify(meta, null, 2) + "\n");
console.log(JSON.stringify(meta.measured));
