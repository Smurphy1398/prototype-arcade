/* S53 W10c — nominal gun mix table (offline model, NOT a listening test).
 * Run:  node assets/sfx/gun/gun_mix_table.mjs --out <dir> [--label name]   (from v2.0-ec; ffmpeg required via s53_audio_lib.mjs)
 * Loads the REAL src/audio-runtime.js in a vm sandbox, reads SFX_WEAPON_IDENTITY (+ s42CAudioTrim from s42-trust-audio.js),
 * and renders each firearm leaf the way arPlayWeaponSample routes it:
 *   body  = decode(file) -> playbackRate resample (firePlay.rate) -> BiquadFilter (filterHz/Type/Q) -> * baseGain
 *   baseGain = min(1, 0.9 * SFX_FAMILY_GAIN_TRIM.gun * firePlay.gain * s42 trim.gain)
 *   dual  = same, dualPath @ dualRate, dualFilterHz, gain baseGain*dualGain*s42 dualGain, delayed dualDelayMs
 * Metrics: peak, rms400 (from onset), LAFmax (A-weighted, 125 ms exponential "Fast" integrator max, dBFS) = primary loudness number.
 * NOT modelled (disclosed in the JSON): synth bodyLayer noise/osc, close-attack and indoor layers, transientBoost, envelope tails,
 * bus/master gain (identical for every gun), autofire stacking. preferSynthFire leaves (rpg, chainsaw) have no file body to measure. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { decode, resample, biquad, shape, peak, rms, spectralStats, avgSpectrum, sha256File } from "../s53_audio_lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..", "..");
const SFX = path.join(ROOT, "assets", "sfx");
const SRC_DIR = process.env.ZSS_SRC_DIR || path.join(ROOT, "src");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("out", null);
const LABEL = arg("label", "current");
const SR = 44100;
const db = (v) => (v > 1e-9 ? 20 * Math.log10(v) : -180);

/* ---- load runtime ---- */
const sandbox = {
  console, Math, JSON, Object, Array, String, Number, Boolean, isFinite, parseInt, parseFloat, Date,
  setTimeout() { return 0; }, clearTimeout() {},
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  audio: { ctx: null },
  audioBuses: { Master: { gain: 1, muted: false }, Weapons: { gain: 0.88, muted: false }, Zombies: { gain: 0.88, muted: false },
    Ambience: { gain: 0.88, muted: false }, UI: { gain: 0.88, muted: false }, Music: { gain: 0.32, muted: false } }
};
sandbox.global = sandbox; sandbox.window = sandbox;
/* --s53 "SMG_NORM=0,MECH=0": emulate load-time window.__S53 kill-switches so the same script renders the pre-S53 (A) or post (B) state. */
const S53FLAGS = arg("s53", null);
if (S53FLAGS) { sandbox.__S53 = {}; for (const kv of S53FLAGS.split(",").filter(Boolean)) { const [k, v] = kv.split("="); sandbox.__S53[k] = isNaN(+v) ? v : +v; } }
sandbox.effectiveBusGain = () => 0.88;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(SRC_DIR, "audio-runtime.js"), "utf8"), sandbox, { filename: "audio-runtime.js" });
const s42src = fs.readFileSync(path.join(SRC_DIR, "s42-trust-audio.js"), "utf8");
const a = s42src.indexOf("var s42CAudioTrim = {"), b = s42src.indexOf("var s42CLastSpatial");
vm.runInContext(s42src.slice(a, b), sandbox);
const ID = sandbox.SFX_WEAPON_IDENTITY, S42 = sandbox.s42CAudioTrim, FAM = sandbox.SFX_FAMILY_GAIN_TRIM;

/* --set "leaf:key=val,key=val;leaf2:..." applies in-memory firePlay overrides BEFORE the full table (what-if tuning; source is not modified). */
const SET = arg("set", null);
if (SET) for (const part of SET.split(";")) { const [leaf, kv] = part.split(":"); ID[leaf].firePlay = Object.assign({}, ID[leaf].firePlay); for (const p of kv.split(",").filter(Boolean)) { const [k, v] = p.split("="); ID[leaf].firePlay[k] = isNaN(+v) ? v : +v; } }

/* class assignment (loudness order target: pistol < smg < rifle < shotgun < heavy) */
const CLASS = {
  sidearm: "pistol", revolver: "pistol",
  nailgun: "smg", mac_smg: "smg", mp_carbine: "smg",
  m16_rifle: "rifle", m4a1_rifle: "rifle", ak_rifle: "rifle", m14_rifle: "rifle", lmg: "rifle", hunting_rifle: "rifle", fifty_sniper: "rifle",
  boomstick: "shotgun", pump_shotgun: "shotgun", auto_shotgun: "shotgun",
  grenade_lchr: "heavy", rpg: "heavy"
};
const ORDER = ["pistol", "smg", "rifle", "shotgun", "heavy"];

/* ---- A-weighting (IEC 61672), normalised to 0 dB at 1 kHz ---- */
const RA = (f) => { const f2 = f * f; return (12194 ** 2 * f2 * f2) / ((f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)); };
const RA1k = RA(1000);
const Aw = (f) => (f < 10 ? 0 : RA(f) / RA1k);
function lafMax(x) { /* 125 ms exponential integrator on squared A-weighted signal */
  const y = shape(x, Aw), tau = 0.125 * SR, k = 1 - Math.exp(-1 / tau);
  let e = 0, m = 0;
  for (let i = 0; i < y.length; i++) { e += k * (y[i] * y[i] - e); if (e > m) m = e; }
  return db(Math.sqrt(m));
}
const EDGES = [0, 125, 250, 500, 1000, 2000, 4000, 8000, 1e9];
function bandProfile(x) { /* dB per octave band of the 400 ms window, mean-removed => spectral SHAPE only */
  const { freqs, pow } = avgSpectrum(x, SR); const e = new Array(EDGES.length - 1).fill(1e-12);
  for (let k = 1; k < freqs.length; k++) for (let b = 0; b < e.length; b++) if (freqs[k] >= EDGES[b] && freqs[k] < EDGES[b + 1]) { e[b] += pow[k]; break; }
  const d = e.map((v) => 10 * Math.log10(v)); const m = d.reduce((p, q) => p + q, 0) / d.length; return d.map((v) => +(v - m).toFixed(1));
}
function onsetIndex(x) { const p = peak(x); const th = p * 0.05; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) >= th) return i; return 0; }

const cache = {};
const load = (rel) => cache[rel] || (cache[rel] = decode(path.join(SFX, rel), SR));

function pickFilter(play) {
  const hz = play.filterHz;
  if (hz == null) return null;
  const type = play.filterType || (hz < 900 ? "lowpass" : hz > 1400 ? "highpass" : "bandpass");
  return { type, hz, q: play.filterQ != null ? play.filterQ : 0.75 };
}
function renderLayer(rel, rate, filt, gain) {
  let x = resample(load(rel), rate);
  if (filt) x = biquad(x, filt.type, filt.hz, filt.q, SR);
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) y[i] = x[i] * gain;
  return y;
}

function renderLeaf(leaf, ov) {
  ov = ov || {};
  const row = ID[leaf], play = ov.play || row.firePlay || {};
  const s42 = S42[leaf] || {};
  const famTrim = FAM.gun != null ? FAM.gun : 1;
  const rawGain = 0.9 * famTrim * (play.gain != null ? play.gain : 1) * (s42.gain != null ? s42.gain : 1);
  const baseGain = Math.min(1, rawGain);
  const rel = ov.path || (row.firePaths || [])[0] || null;
  const res = { leaf, class: CLASS[leaf] || "other", kind: row.kind, primary: rel, authoredGain: play.gain != null ? play.gain : null,
    rate: play.rate != null ? play.rate : 1, filter: pickFilter(play), s42TrimGain: s42.gain != null ? s42.gain : 1, baseGain: +baseGain.toFixed(4) };
  if (row.preferSynthFire || !rel || !fs.existsSync(path.join(SFX, rel))) {
    res.modelled = false; res.note = row.preferSynthFire ? "preferSynthFire: body is synthesised at runtime, no file to render" : "no firePaths file"; return res;
  }
  const layers = [renderLayer(rel, res.rate, res.filter, baseGain)];
  const delays = [0];
  if (play.dualLayer && play.dualPath) {
    const dg = Math.min(1, baseGain * (play.dualGain != null ? play.dualGain : 0.5) * (s42.dualGain != null ? s42.dualGain : 1));
    const dRate = play.dualRate != null ? play.dualRate : res.rate * 0.92;
    const dF = { type: play.dualFilterType || "lowpass", hz: play.dualFilterHz != null ? play.dualFilterHz : (play.filterHz != null ? play.filterHz * 0.85 : 480), q: play.dualFilterQ != null ? play.dualFilterQ : 0.7 };
    layers.push(renderLayer(play.dualPath, dRate, dF, dg));
    delays.push(Math.round((play.dualDelayMs != null ? play.dualDelayMs : 28) * SR / 1000));
    res.dual = { path: play.dualPath, rate: dRate, gain: +dg.toFixed(4), filterHz: dF.hz, delayMs: play.dualDelayMs != null ? play.dualDelayMs : 28 };
  }
  let len = 0; layers.forEach((l, i) => { len = Math.max(len, l.length + delays[i]); });
  const mix = new Float32Array(len);
  layers.forEach((l, i) => { for (let j = 0; j < l.length; j++) mix[j + delays[i]] += l[j]; });
  const on = onsetIndex(mix), end = Math.min(mix.length, on + Math.round(0.4 * SR));
  const st = spectralStats(mix.subarray(on, Math.min(mix.length, on + Math.round(0.4 * SR))), SR);
  res.modelled = true;
  res.peak_dBFS = +db(peak(mix)).toFixed(2);
  res.rms400_dBFS = +db(rms(mix, on, end)).toFixed(2);
  res.laf_max_dBFS = +lafMax(mix).toFixed(2);
  res.centroidHz = st.centroidHz;
  res.bandShape_dB = bandProfile(mix.subarray(on, end));
  res.synthBodyLayerParams = play.bodyLayer ? { bodyNoiseGain: play.bodyNoiseGain, bodyOscGain: play.bodyOscGain, note: "NOT rendered (synth)" } : null;
  return res;
}

/* Glock alternates: same sidearm firePlay (rate/filter/gain), different body file — for the one-line A/B constant AR_GLOCK_BODY_ALT. */
const GLOCK_ALTS = ["gun/fire_pistol_01.wav", "gun/hl2_pistol_fire2.wav", "gun/hl2_pistol_fire3.wav"];
const leaves = Object.keys(CLASS).filter((l) => ID[l]).map(renderLeaf);
const med = (v) => { const s = v.slice().sort((p, q) => p - q); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const classes = {};
for (const c of ORDER) {
  const m = leaves.filter((l) => l.class === c && l.modelled);
  if (!m.length) { classes[c] = { n: 0 }; continue; }
  const v = m.map((l) => l.laf_max_dBFS);
  classes[c] = { n: m.length, median_laf: +med(v).toFixed(2), min_laf: Math.min(...v), max_laf: Math.max(...v), members: m.map((l) => l.leaf) };
}
const problems = [];
for (const l of leaves) {
  if (!l.modelled) continue;
  const c = classes[l.class]; l.deltaVsClassMedian_dB = +(l.laf_max_dBFS - c.median_laf).toFixed(2);
  if (Math.abs(l.deltaVsClassMedian_dB) > 6) problems.push(`${l.leaf} is ${l.deltaVsClassMedian_dB} dB from ${l.class} median (>6)`);
  if (l.peak_dBFS > 0) problems.push(`${l.leaf} nominal peak ${l.peak_dBFS} dBFS > 0`);
}
/* --try "leaf:key=val,key=val;leaf2:..." prints single-leaf what-if renders (firePlay overrides) and exits; used to tune, writes nothing. */
const TRY = arg("try", null);
if (TRY) {
  for (const part of TRY.split(";")) {
    const [leaf, kv] = part.split(":"); const play = Object.assign({}, ID[leaf].firePlay);
    for (const p of (kv || "").split(",").filter(Boolean)) { const [k, v] = p.split("="); play[k] = isNaN(+v) ? v : +v; }
    const r = renderLeaf(leaf, { play });
    console.log("TRY", leaf, kv, "=> peak", r.peak_dBFS, "rms400", r.rms400_dBFS, "LAFmax", r.laf_max_dBFS, "cent", r.centroidHz, "baseGain", r.baseGain);
  }
  process.exit(0);
}
const present = ORDER.filter((c) => classes[c].n);
for (let i = 1; i < present.length; i++) {
  if (!(classes[present[i - 1]].median_laf < classes[present[i]].median_laf)) problems.push(`class order violated: ${present[i - 1]} (${classes[present[i - 1]].median_laf}) !< ${present[i]} (${classes[present[i]].median_laf})`);
}
const glockAlt = GLOCK_ALTS.map((p) => { const r = renderLeaf("sidearm", { path: p }); return { path: p, at_current_gain: { peak_dBFS: r.peak_dBFS, rms400_dBFS: r.rms400_dBFS, laf_max_dBFS: r.laf_max_dBFS, centroidHz: r.centroidHz } }; });
/* pairs that share a fire-body file: spectral-shape distance (RMS of mean-removed octave-band dB; >= 4 dB = audibly different timbre) */
const PAIRS = [["m14_rifle", "lmg", "rifle_01/rifle_02 mirrored primary-dual"], ["grenade_lchr", "revolver", "revolver_body"], ["grenade_lchr", "fifty_sniper", "revolver_body"], ["revolver", "fifty_sniper", "revolver_body dual"], ["nailgun", "mac_smg", "smg_01"], ["auto_shotgun", "boomstick", "shotgun_01 dual"], ["m16_rifle", "m4a1_rifle", "5.56 crack family"], ["mp_carbine", "mac_smg", "smg family"]];
const byLeaf = {}; leaves.forEach((l) => { byLeaf[l.leaf] = l; });
const pairs = PAIRS.map(([p, q, why]) => { const A = byLeaf[p], B = byLeaf[q]; if (!A || !B || !A.modelled || !B.modelled) return { a: p, b: q, why, note: "unmodelled" }; const d = Math.sqrt(A.bandShape_dB.reduce((s2, v, i) => s2 + (v - B.bandShape_dB[i]) ** 2, 0) / A.bandShape_dB.length); return { a: p, b: q, why, shapeDistance_dB: +d.toFixed(2), centroidA: A.centroidHz, centroidB: B.centroidHz, dLAF_dB: +(A.laf_max_dBFS - B.laf_max_dBFS).toFixed(2), distinct: d >= 4 }; });
const ceilings = {}; for (const c of present) ceilings[c] = Math.max(...classes[c].members.map((m) => byLeaf[m].laf_max_dBFS));
const orderByCeiling = present.every((c, i) => i === 0 || ceilings[present[i - 1]] < ceilings[c]);
const out = {
  label: LABEL, generated: new Date().toISOString(), kind: "OFFLINE_MODEL (not rendered by the game, not heard)",
  runtimeSrc: path.join(SRC_DIR, "audio-runtime.js"), runtimeSha256: sha256File(path.join(SRC_DIR, "audio-runtime.js")),
  metric: "laf_max_dBFS = A-weighted, 125 ms Fast, max of rendered (primary+dual) after playbackRate+filter+baseGain; baseGain = min(1, 0.9*gunTrim*firePlay.gain*s42.gain)",
  bandRule: "every modelled weapon within +-6 dB of its class median; class medians strictly increasing pistol<smg<rifle<shotgun<heavy",
  notModelled: ["synth bodyLayer noise/osc", "close/indoor attack layers", "transientBoost", "envelope tails", "bus/master gain (same for all guns)", "autofire stacking", "preferSynthFire bodies (rpg, chainsaw)"],
  glockAlternatesAtCurrentSidearmPlay: glockAlt,
  sharedBodyPairs: pairs,
  classCeilings_laf: ceilings, orderByCeiling_pass: orderByCeiling, orderByMedian_pass: !problems.some((p) => p.startsWith("class order")),
  orderNote: "Strict class-MEDIAN order pistol<smg<rifle<shotgun<heavy. S53 W10d: with AR_SMG_NORM_S53 on (default) the SMG bodies are level-normalised (peak -1 dBFS) and gains re-tuned below the unity cap, and pistol/.357 are trimmed 1.5 dB; render with --s53 SMG_NORM=0 for the S52 state, where the SMG median sat below pistol (mp5/mac/nailgun fire files peak -3.2..-7.2 dBFS, pinned by the unity cap).",
  classes, leaves, problems, pass: problems.length === 0
};
if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, "GUN_MIX_TABLE.json"), JSON.stringify(out, null, 2)); }
const pad = (s, n) => String(s).padEnd(n);
console.log(pad("leaf", 14) + pad("class", 8) + pad("gain", 7) + pad("rate", 6) + pad("peak", 8) + pad("rms400", 8) + pad("LAFmax", 8) + pad("d/med", 7) + "cent");
for (const c of ORDER) for (const l of leaves.filter((q) => q.class === c)) {
  console.log(pad(l.leaf, 14) + pad(l.class, 8) + pad(l.baseGain, 7) + pad(l.rate, 6) + (l.modelled ? pad(l.peak_dBFS, 8) + pad(l.rms400_dBFS, 8) + pad(l.laf_max_dBFS, 8) + pad(l.deltaVsClassMedian_dB, 7) + l.centroidHz : "(" + l.note + ")"));
}
console.log("PAIRS (shape distance dB, >=4 = distinct):");
for (const p of pairs) console.log("  " + p.a + " vs " + p.b + ": " + (p.shapeDistance_dB != null ? p.shapeDistance_dB + (p.distinct ? " ok" : " SIMILAR") + " cent " + p.centroidA + "/" + p.centroidB + " dLAF " + p.dLAF_dB : p.note));
console.log("class ceilings (loudest member):", JSON.stringify(ceilings), "orderByCeiling:", orderByCeiling);
console.log("class medians:", ORDER.map((c) => c + "=" + (classes[c].median_laf != null ? classes[c].median_laf : "n/a")).join("  "));
console.log(problems.length ? "PROBLEMS:\n  " + problems.join("\n  ") : "PASS: no problems");
