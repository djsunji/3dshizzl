// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Im Bild: Strömung nach +x, y nach oben, Sehne des Profils 6 Einheiten = 1 m.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const { clamp, lerp, smooth } = BL;
const f1 = n => (n < 0 ? '−' : '') + Math.abs(n).toFixed(1), f2 = n => (n < 0 ? '−' : '') + Math.abs(n).toFixed(2);
const mm = m => { const v = m * 1000; return (v < 10 ? v.toFixed(1) : Math.round(v)) + ' mm'; };
const pct = f => Math.round(f * 100) + ' %';
const hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  mode: 'layer', play: true, t: 0, view: 'section', labels: true, flow: true,
  // Profil (Reiter Layer und Stall)
  obj: 'wing', foil: 'round', aoa: 2, V: 50, rough: false, vg: false, slat: false, flap: false, press: false, tufts: true, probe: 0.15, dimple: false,
  // Flügelformen
  plan: 'rect', wA: 8, wash: 0, strip: false, fence: false, slatO: false,
  // Leitwerk
  cfg: 'T', tA: 6, de: 0,
  run: 'free',
};
// Vorführungen mit Zeitleiste
const RUNS = {
  slow: { n: 'Slowly to the stall', mode: 'stall', T: 18 },
  wslow: { n: 'Slowly to the stall', mode: 'wings', T: 18 },
  pusher: { n: 'T-tail with stick pusher', mode: 'tail', T: 22 },
  deep: { n: 'T-tail without stick pusher', mode: 'tail', T: 22 },
  low: { n: 'Low tail', mode: 'tail', T: 22 },
};
const COL = { lam: '#22b8f0', turb: '#ff9a1f', sep: '#ff4458' };
