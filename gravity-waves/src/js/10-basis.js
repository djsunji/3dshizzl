// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (GW). Welt in Metern, y = Höhe über Meer.
// Sierra Nevada: +x = mit dem Wind (068°), x = 0 am Kamm bei Independence, +z = nach Südsüdost. Burketown: +x = Zugrichtung der Morning Glory (222°), Ursprung Mitte der Piste 03/21.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, FT, KT, FPM } = GW, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US'), sgn = (v, d) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(d || 0), plus = (v, d) => (v > 0 ? '+' : '') + sgn(v, d);
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 7331; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Zustand ---------- */
// mode: 'os' Luftpaket, 'mw' Gebirgswelle, 'xr' Kamm überqueren, 'or' Entstehung auf der Karte, 'mg' Morning Glory in Burketown, 'ld' Landung, 'gl' Segelflug
const S = {
  mode: 'mw', play: false, t: 0, view: 'side', tab: 'lessons', labels: true,
  lap: 'iso', w0: 0,                                              // Luftpaket: Schichtung, Wind (kt)
  kt: 40, ang: 0, air: 'trap', wet: 'some', show: 'flow',         // Gebirgswelle: Wind auf Kammhöhe (kt), Abweichung von der Senkrechten (Grad), Schichtung, Feuchte, Zeichnung
  ft: 15000, cut: 90, turn: false,                                // Überquerung: Höhe, Winkel zum Kamm, Umkehr
  inv: 630, mwet: true, sect: false,                              // Morning Glory: Mächtigkeit der Inversion (m), feucht genug für Wolken, aufgeschnitten
  rwy: '03', when: 'final', dec: 'none',                          // Landung
  pos: 'front',                                                   // Segelflug
};
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', cyan: '#0ea5b7', vio: '#7c5ce0', orange: '#e8590c' };
