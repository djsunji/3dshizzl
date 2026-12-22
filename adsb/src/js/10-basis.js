// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Alpen: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben, Höhen EX-fach überhöht. Nordatlantik: 1 Einheit = 100 km, Kugel.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, EX = 1.8, RG = 63.71;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const sstep = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US'), ftT = n => fmt(Math.round(n / 100) * 100) + ' ft', f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const flT = ft => ft >= 7000 ? 'FL' + String(Math.round(ft / 100)).padStart(3, '0') : fmt(Math.round(ft / 100) * 100) + ' ft';
const COARSE = matchMedia('(pointer: coarse)').matches, phone = () => matchMedia('(max-width:820px)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTM / 1000 * EX, hY = (x, z) => hM(x, z) / 1000 * EX;
// Farben der vier Quellen, überall gleich: Linien, Flächen, Bildschirm, Text
const COL = { psr: '#ffb03a', ssr: '#ff6fa8', mlat: '#b98cff', ads: '#35c8ff', own: '#ffffff', bad: '#ff4656', ok: '#3ddc7f', truth: '#9fb0c6' };
const SNAME = { psr: 'Primary radar', ssr: 'SSR Mode S', mlat: 'Multilateration', ads: 'ADS-B' };

/* ---------- Zustand ---------- */
const S = {
  sc: 'alps', view: 'over', play: true, rate: 4, labels: true, quiz: null,
  t: 0, from: 0, foc: 'a321', rx: 'peaks', src: 'psr ssr mlat ads', radN: true, radS: false,   // src: Quellen auf dem Bildschirm
  cov: '', covFt: 10000, gnss: 'ok', xpOff: '', hyp: 0, surf: false, wave: false, alt3: true, truth: false, cloud: false, tisb: false, msg: '',
  ot: 2.0, iv: 14, per: true, ev: true, dev: '', dem: [], emg: 0, sb: false, grd: false,          // Nordatlantik, Zeit in Stunden
};
const hasS = k => (' ' + S.src + ' ').includes(' ' + k + ' '), rxIds = () => Array.isArray(S.rx) ? S.rx : RXSET[S.rx] || [];
const cfg = () => ({ rx: rxIds(), radN: S.radN, radS: S.radS, gnss: S.gnss, xpOff: S.xpOff, psr: hasS('psr'), ssr: hasS('ssr'), ads: hasS('ads'), mlat: hasS('mlat') });
const oOpt = () => ({ iv: S.iv, per: S.per, ev: S.ev, dev: S.dev, dem: S.dem, emg: S.emg });
const ocean = () => S.sc === 'ocean';
