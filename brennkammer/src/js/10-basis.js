// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Achse des Triebwerks = x, die Luft strömt nach +x.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => { const r = Math.round(n); return (r === 0 ? 0 : r).toLocaleString('en-US').replace('-', '−'); };
const f1 = n => { const r = Math.round(n * 10) / 10; return (r === 0 ? 0 : r).toFixed(1).replace('-', '−'); };
const pct = n => fmt(n) + ' %', cel = k => fmt((k - 273) / 10) * 1 === 0 ? '0 °C' : fmt(Math.round((k - 273) / 10) * 10) + ' °C', grad = c => fmt(Math.round(c / 10) * 10) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'cut', play: true, view: 'all', labels: true, ch: 'temp',               // ch: Kurve in der Wertekarte
  pw: 100, alt: 0, fu: 100, wet: 0, dome: 'rich', col: 'air', spl: true, cs: '', // Kammer: Schub, Höhe, Treibstoff in % des normalen, Regen, Bauart, Farbe der Luft, Kerosin zeigen, Fall
  wm: 'film', coat: false, block: false,                                        // Wand: Kühlung, Keramik, verstopfter Kühlspalt
  nt: 'sim', q: 100, coke: false,                                               // Düse: Bauart, Treibstoff in %, verkokt
  ign: 2, bad: false, map: false,                                               // Ring: Zahl der Zündkerzen, verstopfte Düse, Temperaturkarte
  ty: 'ann',                                                                    // Bauart der Kammer: can, tub, ann, rev
};
// Farben der Luftwege und Zustände, überall gleich
const KC = { sw: '#2f8fff', pr: '#19c3b2', di: '#a66bff', co: '#7fc4ff', fuel: '#ffd23a', ok: '#1fa866', warn: '#e8a013', bad: '#dc3340', hot: '#ff6a2a', st: '#6b7784', cold: '#3b8fe8' };
