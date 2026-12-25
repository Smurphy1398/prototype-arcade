/* S53 W10d: level-normalised derived SMG / nailgun fire bodies. Run: node smg_norm_s53.gen.mjs  (deterministic, no RNG)
 * Problem (offline mix table, evidence/w10-audio/run3-mix + run4-mix/before): the SMG-class fire files peak -4.5 / -7.2 / -3.2 dBFS and the runtime
 * unity cap (arResolveEventGain / baseGain = min(1, ...)) stops firePlay.gain lifting them, so the SMG class sat BELOW the pistol class.
 * Fix: new files at the SAME length / same onset position as the originals (so the AR_FIRE_PCM_AUDIT onset rows carry over unchanged),
 * light lookahead peak limiting (max LIMIT_DB of gain reduction at the single loudest sample), then makeup to peak -1.0 dBFS.
 * With the peak at -1 dBFS the authored firePlay.gain can go BELOW the cap, so the level is tunable in both directions.
 * Sources are the project's existing fire files; originals are never modified. The MP5 source is a hard-truncated clip (shot sits in the last
 * ~31 ms of a 1.0 s file, ends at -26 dB RMS): a 5 ms cosine release is applied at the very end to avoid a click (that is the ONLY change to its shape).
 * Nothing here has been heard by a human. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SR, decode, peak, rms, writeWav16, sha256File, measureFile } from "../s53_audio_lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const sfx = path.resolve(here, "..");
const TARGET_PEAK_DBFS = -1.0;
const LIMIT_DB = 3.0;      /* max gain reduction applied at the peak (threshold = peak * 10^(-LIMIT_DB/20)) */
const LOOKAHEAD_MS = 1.5;
const RELEASE_MS = 35;
const RECIPES = {
  mp5:     { out: "fire_smg_mp5_s53.wav",     src: "gun/fire_smg_mp5_burst.wav", leaf: "mp_carbine", endFadeMs: 5,
             note: "PPSh master per MANIFEST.json (owner-owned recording); hard-truncated clip, shot in last ~31 ms" },
  mac:     { out: "fire_smg_mac_s53.wav",     src: "gun/fire_smg_mac_burst.wav", leaf: "mac_smg", endFadeMs: 0,
             note: "Carl Gustav M45 master per MANIFEST.json (owner-owned recording)" },
  nailgun: { out: "fire_smg_nailgun_s53.wav", src: "gun/fire_smg_01.wav",        leaf: "nailgun", endFadeMs: 0,
             note: "Free Firearm Sound Library (CC0-1.0) fire_smg_01, see ATTRIBUTION.txt" }
};
const db = (v) => (v > 1e-9 ? 20 * Math.log10(v) : -180);

function limit(x, threshold) {
  const n = x.length, L = Math.max(1, Math.round(LOOKAHEAD_MS * SR / 1000));
  const target = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = Math.abs(x[i]); target[i] = a > threshold ? threshold / a : 1; }
  /* sliding minimum over [i, i+L] (lookahead) */
  const m = new Float32Array(n);
  for (let i = 0; i < n; i++) { let mn = 1; const e = Math.min(n - 1, i + L); for (let j = i; j <= e; j++) if (target[j] < mn) mn = target[j]; m[i] = mn; }
  /* release smoothing: gain falls immediately (lookahead already placed it early), recovers exponentially */
  const rel = 1 - Math.exp(-1 / (RELEASE_MS * SR / 1000));
  const env = new Float32Array(n); let g = 1;
  for (let i = 0; i < n; i++) { g = m[i] < g ? m[i] : g + (m[i] - g) * rel; env[i] = g; }
  /* trailing boxcar of length L keeps every sample <= its own target (see header) and removes gain steps */
  const y = new Float32Array(n); let acc = 0;
  for (let i = 0; i < n; i++) {
    acc += env[i]; if (i >= L) acc -= env[i - L];
    const w = Math.min(i + 1, L);
    y[i] = x[i] * (acc / w);
  }
  return y;
}

const assets = [];
for (const [name, r] of Object.entries(RECIPES)) {
  const srcPath = path.join(sfx, r.src);
  const x = decode(srcPath);
  const pk0 = peak(x);
  let on = 0; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) >= pk0 * 0.05) { on = i; break; }
  const end0 = Math.min(x.length, on + Math.round(0.4 * SR));
  const y = limit(x, pk0 * Math.pow(10, -LIMIT_DB / 20));
  const g = Math.pow(10, TARGET_PEAK_DBFS / 20) / Math.max(peak(y), 1e-9);
  for (let i = 0; i < y.length; i++) y[i] *= g;
  if (r.endFadeMs) { const f = Math.round(r.endFadeMs * SR / 1000); for (let i = 0; i < f; i++) y[y.length - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / f); }
  const file = path.join(here, r.out);
  writeWav16(file, y, SR);
  const m = measureFile(file);
  assets.push({ path: "gun/" + r.out, leaf: r.leaf, note: r.note,
    derivedFrom: { path: r.src, sha256: sha256File(srcPath), peakDbFS: +db(pk0).toFixed(2), rms400DbFS: +db(rms(x, on, end0)).toFixed(2), onsetS: +(on / SR).toFixed(4) },
    limiter: { limitDb: LIMIT_DB, lookaheadMs: LOOKAHEAD_MS, releaseMs: RELEASE_MS }, makeupDb: +(db(g)).toFixed(2), endFadeMs: r.endFadeMs,
    sha256: m.sha256, bytes: m.bytes, durationS: m.durationS, peakDbFS: m.peakDbFS, rmsDbFS: m.rmsDbFS, centroidHz: m.centroidHz,
    rms400DbFS: +db(rms(y, on, Math.min(y.length, on + Math.round(0.4 * SR)))).toFixed(2), onsetMs: m.onsetMs });
}
const meta = { label: "OFFLINE_ASSET_ANALYSIS_NOT_LISTENING", lane: "S53 W10d", generator: "gun/smg_norm_s53.gen.mjs", sampleRate: SR,
  rule: "same length and onset position as the source (AR_FIRE_PCM_AUDIT onset rows carry over); originals untouched; routed behind AR_SMG_NORM_S53 in src/audio-runtime.js",
  targetPeakDbFS: TARGET_PEAK_DBFS, humanListen: "NOT DONE - acceptance requires a human listen", assets };
fs.writeFileSync(path.join(here, "smg_norm_s53.meta.json"), JSON.stringify(meta, null, 2) + "\n");
for (const a of assets) console.log(a.path, "dur", a.durationS, "src pk", a.derivedFrom.peakDbFS, "-> pk", a.peakDbFS, "rms400", a.derivedFrom.rms400DbFS, "->", a.rms400DbFS, "makeup", a.makeupDb, "cen", a.centroidHz);
