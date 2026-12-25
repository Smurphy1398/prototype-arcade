/* S53 W10b (Grok finding #3): mechanical handling takes cut ONLY from the tails of gun/reload_01.ogg ("bolt")
 * and gun/reload_02.ogg ("cock"). NO fire_pistol_* slices (the S52 "rack" event was a gunshot slice, which read as
 * a muffled shot in the reload/rack position). Run: node mech_s53.gen.mjs  (deterministic, no RNG).
 * reload_02 has two clacks: pull ~90-170 ms, release ~268-345 ms (loudest, main hit at ~275 ms). reload_01 has one clack ~40-125 ms.
 * Event tuples: [src, startS, endS, playbackRate, onsetS, weight, highpassHz, lowpassHz].
 * Nothing here has been heard by a human. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SR, decode, shape, hp2, lp6, resample, peak, rms, writeWav16, sha256File, measureFile } from "../s53_audio_lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const sfx = path.resolve(here, "..");
const FILES = { bolt: "gun/reload_01.ogg", cock: "gun/reload_02.ogg" };
const TARGET_PEAK_DBFS = -7.0;
const RECIPES = {
  sidearm_rack: { leaf: "sidearm", description: "slide rack: pull clack, slide-travel rustle, release clack (reload_02 whole 80-360 ms; onset within ~15 ms)",
    dur: 0.285, events: [["cock", 0.080, 0.360, 1.00, 0.000, 1.00, 140, 9500]] },
  mp5_handle: { leaf: "mp_carbine", description: "light latch, short pull, sharp forward release",
    dur: 0.27, events: [["bolt", 0.040, 0.115, 1.18, 0.000, 0.48, 230, 9000], ["cock", 0.088, 0.165, 1.14, 0.045, 0.60, 260, 8800], ["cock", 0.268, 0.345, 1.22, 0.165, 0.94, 230, 10000]] },
  m16_handle: { leaf: "m16_rifle", description: "rear pull and compact closing clack",
    dur: 0.34, events: [["cock", 0.088, 0.170, 1.04, 0.000, 0.65, 170, 7600], ["cock", 0.268, 0.345, 1.10, 0.172, 0.92, 190, 8200]] },
  m4_handle: { leaf: "m4a1_rifle", description: "shorter bright pull, small latch, forward release",
    dur: 0.27, events: [["cock", 0.088, 0.160, 1.24, 0.000, 0.67, 250, 9500], ["bolt", 0.040, 0.115, 1.26, 0.095, 0.40, 300, 8800], ["cock", 0.268, 0.345, 1.26, 0.166, 0.92, 210, 9400]] },
  m14_bolt: { leaf: "m14_rifle", description: "heavier exposed bolt pull then lower closing clack",
    dur: 0.40, events: [["cock", 0.088, 0.170, 0.86, 0.000, 0.72, 110, 6400], ["cock", 0.268, 0.345, 0.88, 0.215, 0.95, 100, 6100]] },
  auto_bolt: { leaf: "auto_shotgun", description: "compact breech latch then heavy forward spring return",
    dur: 0.32, events: [["bolt", 0.040, 0.125, 0.92, 0.000, 0.64, 130, 5800], ["cock", 0.268, 0.345, 0.96, 0.120, 0.95, 110, 6500]] },
  lmg_charge: { leaf: "lmg", description: "large handle latch, long charging pull, heavy return",
    dur: 0.48, events: [["bolt", 0.040, 0.125, 0.78, 0.000, 0.65, 95, 5200], ["cock", 0.088, 0.170, 0.82, 0.100, 0.70, 100, 5600], ["cock", 0.268, 0.345, 0.84, 0.270, 1.00, 90, 6000]] }
};

const src = {}, srcMeta = {};
for (const [k, rel] of Object.entries(FILES)) {
  const p = path.join(sfx, rel); src[k] = decode(p);
  srcMeta[k] = { file: rel, sha256: sha256File(p), frames: src[k].length };
}
function piece(key, s, e, rate, hp, lp) {
  let a = Float32Array.from(src[key].subarray(Math.floor(s * SR), Math.floor(e * SR)));
  a = resample(a, rate);
  a = shape(a, (f) => hp2(hp)(f) * lp6(lp)(f));
  const fade = Math.min(Math.floor(0.002 * SR), a.length >> 2);
  for (let i = 0; i < fade; i++) { a[i] *= i / fade; a[a.length - 1 - i] *= i / fade; }
  return a;
}
const assets = [];
for (const [name, r] of Object.entries(RECIPES)) {
  const out = new Float32Array(Math.round(r.dur * SR));
  for (const [key, s, e, rate, onset, w, hp, lp] of r.events) {
    const a = piece(key, s, e, rate, hp, lp), idx = Math.round(onset * SR);
    for (let i = 0; i < a.length && idx + i < out.length; i++) out[idx + i] += a[i] * w;
  }
  let mean = 0; for (let i = 0; i < out.length; i++) mean += out[i]; mean /= out.length;
  for (let i = 0; i < out.length; i++) out[i] -= mean;
  const g = Math.pow(10, TARGET_PEAK_DBFS / 20) / Math.max(peak(out), 1e-9);
  for (let i = 0; i < out.length; i++) out[i] *= g;
  const f1 = Math.min(88, out.length >> 2), f2 = Math.min(220, out.length >> 2);
  for (let i = 0; i < f1; i++) out[i] *= i / f1;
  for (let i = 0; i < f2; i++) out[out.length - 1 - i] *= i / f2;
  const file = path.join(here, "mech_s53_" + name + ".wav");
  writeWav16(file, out, SR);
  const m = measureFile(file);
  assets.push({ path: "gun/mech_s53_" + name + ".wav", leaf: r.leaf, description: r.description, events: r.events, sha256: m.sha256, bytes: m.bytes,
    durationS: m.durationS, peakDbFS: m.peakDbFS, rmsDbFS: m.rmsDbFS, centroidHz: m.centroidHz, onsetMs: m.onsetMs, lt200Frac: m.bandFrac.lt200 });
}
const meta = { label: "OFFLINE_ASSET_ANALYSIS_NOT_LISTENING", lane: "S53 W10b", generator: "gun/mech_s53.gen.mjs", sampleRate: SR,
  rule: "sources are ONLY gun/reload_01.ogg and gun/reload_02.ogg; no fire_pistol_* slices", sources: srcMeta, targetPeakDbFS: TARGET_PEAK_DBFS,
  humanListen: "NOT DONE - acceptance requires a human listen", assets };
fs.writeFileSync(path.join(here, "mech_s53.meta.json"), JSON.stringify(meta, null, 2) + "\n");
for (const a of assets) console.log(a.path, a.durationS, "pk", a.peakDbFS, "rms", a.rmsDbFS, "cen", a.centroidHz, "onset", a.onsetMs);
