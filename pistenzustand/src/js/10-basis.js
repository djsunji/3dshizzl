// Grundlagen: Hilfen, Pistenplan, Wetterfolge und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. x = Landerichtung (Piste 27, x = 0 an der Schwelle 27), y = oben, z = rechts in Landerichtung.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const fm = n => fmt(n) + ' m';
const kt = n => Math.round(n) + ' kt';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = RC, R0 = P.RWY, DL = P.DECL;

/* ---------- Pistenplan (m ab der Schwelle 27) ---------- */
const RW = {
  L: R0.len, W: R0.w, H: R0.w / 2, thr: R0.dt,
  stop: R0.len + R0.stop, clear: R0.len + R0.clear, resa: R0.len + R0.stop + R0.resa,
  clW: 76, twZ: -190,
  obs: { x: 6000, z: 55, hill: 46, mast: 33 },   // Hügel mit Sendemast weit hinter dem Pistenende (aus dem Startmodell)
};
const L3 = RW.L / 3;

/* ---------- Belag je Drittel: Gewichte für den Shader ---------- */
// A = (nass, Pfützen, Matsch, Schnee), B = (Schneedecke fest, Eis, Reif, Schnee nass/grau)
function layers(t) {
  const c = (t.cov == null ? 100 : t.cov) / 100, d = t.d || 0, k = t.k;
  const A = [0, 0, 0, 0], B = [0, 0, 0, 0];
  if (k === 'wet' || k === 'slip') A[0] = 1;
  else if (k === 'frost') B[2] = c;
  else if (k === 'water') { A[0] = 1; A[1] = c * clamp(0.35 + d / 10, 0, 1); }
  else if (k === 'slush') { A[0] = 0.8; A[2] = c * clamp(0.45 + d / 12, 0, 1); }
  else if (k === 'wetsnow') { A[3] = c * clamp(0.4 + d / 20, 0, 1); B[3] = 0.7; A[0] = 0.4; }
  else if (k === 'drysnow') { A[3] = c * clamp(0.4 + d / 20, 0, 1); }
  else if (k === 'compact') B[0] = c;
  else if (k === 'snowcomp') { B[0] = 1; A[3] = c * 0.55; }
  else if (k === 'ice') B[1] = c;
  else if (k === 'wetice') { B[1] = c; A[0] = 1; }
  else if (k === 'watercomp') { B[0] = 1; A[0] = 1; A[1] = 0.35; }
  else if (k === 'snowice') { B[1] = 1; A[3] = c * 0.5; }
  return { A, B };
}

/* ---------- Ein Wintertag an der Piste: von trocken über Regen und Schnee bis Eis ---------- */
// pr: Niederschlag (rain, sleet, snow, frz), pi: Stärke, sky: 0 klar … 1 grau und tief, g: Schnee im Gelände 0 … 1
const D3 = (k, d, cov) => ({ k, d, cov });
const STAGES = [
  { n: 'Dry', s: 'Cool afternoon, dry runway', oat: 8, pr: '', pi: 0, sky: 0.15, g: 0, th: [D3('dry'), D3('dry'), D3('dry')] },
  { n: 'Light rain', s: 'The surface darkens and shines', oat: 6, pr: 'rain', pi: 0.45, sky: 0.65, g: 0, th: [D3('wet'), D3('wet'), D3('wet')] },
  { n: 'Heavy shower', s: 'Water collects faster than it drains', oat: 5, pr: 'rain', pi: 1, sky: 0.9, g: 0, th: [D3('wet', 0, 100), D3('water', 5, 50), D3('water', 7, 75)] },
  { n: 'Rain turns to snow', s: 'Wet flakes melt into slush', oat: 1, pr: 'sleet', pi: 0.8, sky: 0.9, g: 0.35, th: [D3('slush', 4, 75), D3('slush', 6, 100), D3('slush', 8, 100)] },
  { n: 'Heavy snow', s: 'Wet snow piles up on the runway', oat: -1, pr: 'snow', pi: 1, sky: 1, g: 0.9, th: [D3('wetsnow', 12, 100), D3('wetsnow', 15, 100), D3('wetsnow', 15, 100)] },
  { n: 'Ploughed', s: 'Snow banks on the sides, compacted snow left', oat: -4, pr: 'snow', pi: 0.25, sky: 0.8, g: 1, th: [D3('compact', 0, 100), D3('snowcomp', 4, 50), D3('compact', 0, 100)] },
  { n: 'Cold night', s: 'Compacted snow at −17 °C', oat: -17, pr: '', pi: 0, sky: 0.3, g: 1, th: [D3('compact', 0, 100), D3('compact', 0, 100), D3('compact', 0, 100)] },
  { n: 'Freezing rain', s: 'Supercooled rain freezes on contact', oat: -2, pr: 'frz', pi: 0.7, sky: 0.95, g: 1, th: [D3('ice', 0, 100), D3('ice', 0, 100), D3('ice', 0, 100)] },
  { n: 'Thaw', s: 'Water on top of ice: runway closed', oat: 1, pr: 'rain', pi: 0.3, sky: 0.85, g: 0.85, th: [D3('wetice', 0, 100), D3('wetice', 0, 100), D3('wetice', 0, 100)] },
  { n: 'De-iced and cleared', s: 'Chemicals and sweepers: wet again', oat: 2, pr: '', pi: 0, sky: 0.6, g: 0.75, th: [D3('wet'), D3('wet'), D3('wet')] },
];
const STAGE_T = 7;
STAGES.forEach((s, i) => { s.bank = [0, 0, 0, 0, 0, 1, 1, 1, 0.8, 0.7][i]; s.wetG = [0, 0.8, 1, 1, 0.3, 0, 0, 0.4, 0.8, 0.6][i]; });   // Sekunden je Stufe in der Wetterfolge

/* ---------- Pisten zum Wählen (Landung und Start): Belag auf allen Dritteln und das Wetter dazu ---------- */
const W3 = (k, d, cov) => [0, 1, 2].map(() => D3(k, d, cov));
const PRE = {
  dry:     { n: 'Dry', th: W3('dry'), oat: 10, pr: '', pi: 0, sky: 0.15, g: 0, bank: 0, wetG: 0 },
  wet:     { n: 'Wet', th: W3('wet'), oat: 8, pr: 'rain', pi: 0.4, sky: 0.7, g: 0, bank: 0, wetG: 0.9 },
  water:   { n: 'Water 6 mm', th: W3('water', 6, 100), oat: 8, pr: 'rain', pi: 1, sky: 0.9, g: 0, bank: 0, wetG: 1 },
  mixed:   { n: 'Wet, slush at the end', th: [D3('wet'), D3('wet'), D3('slush', 6, 50)], oat: 1, pr: 'sleet', pi: 0.5, sky: 0.85, g: 0.3, bank: 0, wetG: 1 },
  slush:   { n: 'Slush 6 mm', th: W3('slush', 6, 100), oat: 1, pr: 'sleet', pi: 0.7, sky: 0.9, g: 0.4, bank: 0, wetG: 1 },
  slush13: { n: 'Slush 13 mm', th: W3('slush', 13, 100), oat: 0, pr: 'sleet', pi: 0.9, sky: 0.95, g: 0.5, bank: 0, wetG: 1 },
  wetsnow: { n: 'Wet snow 10 mm', th: W3('wetsnow', 10, 100), oat: -1, pr: 'snow', pi: 0.8, sky: 1, g: 0.9, bank: 0, wetG: 0.3 },
  compact: { n: 'Compacted snow, −5 °C', th: W3('compact', 0, 100), oat: -5, pr: 'snow', pi: 0.2, sky: 0.7, g: 1, bank: 1, wetG: 0 },
  cold:    { n: 'Compacted snow, −20 °C', th: W3('compact', 0, 100), oat: -20, pr: '', pi: 0, sky: 0.3, g: 1, bank: 1, wetG: 0 },
  ice:     { n: 'Ice', th: W3('ice', 0, 100), oat: -3, pr: '', pi: 0, sky: 0.8, g: 1, bank: 1, wetG: 0.3 },
  wetice:  { n: 'Wet ice', th: W3('wetice', 0, 100), oat: 0, pr: 'rain', pi: 0.3, sky: 0.85, g: 0.85, bank: 0.8, wetG: 0.8 },
};
function applyPre(k) { const p = PRE[k]; if (!p) return; S.pre = k; S.th = p.th.map(o => Object.assign({}, o)); for (const n of ['oat', 'pr', 'pi', 'sky', 'g', 'bank', 'wetG']) S[n] = p[n]; }

/* ---------- Zustand ---------- */
const S = {
  mode: 'wx', play: true, t: 0, view: 'over',
  th: STAGES[0].th.map(o => Object.assign({}, o)), oat: 8, pr: '', pi: 0, sky: 0.15, g: 0, bank: 0, wetG: 0, stage: 0, pre: 'dry', toc: 'stop',
  m: 73500, wind: 0, xw: 0, ab: 'med', rev: 'max', psi: P.AC.psi, fix: false,
  tom: 83000, labels: true,
};
// Farben im Bild und in den Grafiken
const C = { brk: '#1d6fe0', rev: '#e8590c', drag: '#7c3aed', disp: '#8a6a3c', ok: '#16a34a', bad: '#e0364b', aq: '#e0364b', own: '#d6246e', lda: '#7c3aed', tod: '#16a34a', asd: '#e8a10c' };
const codeC = c => P.CODE_C[clamp(c, 0, 6)];
