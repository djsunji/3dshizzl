// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Drei Bilder: Weltkugel mit Blick auf den Nordpol (Reiter Route und Decide), Reiseflug über dem Meereis (Fuel, 1 Einheit = 1 m), Longyearbyen (Airport, 1 Einheit = 1 m).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI, clamp = PO.cl, smooth = PO.sm, lerp = PO.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), neg = s => String(s).replace('-', '−'), gr = (n, f) => neg((f || (x => Math.round(x)))(n)) + ' °C', t10 = n => fmt(Math.round(n / 10) * 10);
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z), phone = () => matchMedia('(max-width:820px)').matches;
const hm = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); }, mins = m => m < 60 ? Math.round(m) + ' min' : Math.floor(Math.round(m) / 60) + ' h ' + String(Math.round(m) % 60).padStart(2, '0') + ' min';

/* ---------- Zustand ---------- */
const DEF = {
  rt: 'pol', set: 'plan', ov: '', ap: '',                                   // Route: Strecke, erlaubte Ausweichplätze, Einblendungen (mit Komma), gewählter Platz
  day: 'cold', fuel: 'a1', fix: 'none', card: 'temp', xray: true,           // Fuel
  part: 'gnd', temp: -25, hft: 1000, heat: 'apu', stay: 'board', resc: 'ready', rwy: 'clear', suits: true,   // Airport: part = gnd (nach der Landung) oder app (Anflug)
};
const S = Object.assign({ mode: 'route', view: 'pole', play: false, labels: true, cs: 0, tt: { route: 0, fuel: 0, airport: 0, decide: 0 } }, JSON.parse(JSON.stringify(DEF)));
const DUR = { route: 32, fuel: 34, airport: 30, decide: 30 };               // Sekunden für den ganzen Flug, im Reiter Airport für 24 Stunden
const has = k => S.ov.split(',').includes(k), HOURS = 24;
const hour = () => S.mode === 'airport' ? S.tt.airport / 100 * HOURS : S.tt[S.mode] / 100 * PO.RT[S.mode === 'fuel' && S.fix === 'um' ? 'um' : S.mode === 'fuel' ? 'pol' : S.rt].h;
let FR = null, frK = ''; function fuelNow() { const k = [S.day, S.fuel, S.fix].join(); if (k !== frK) { frK = k; FR = PO.fuelRun({ day: S.day, fuel: S.fuel, fix: S.fix }); } return FR; }
let GR = null, grK = ''; function groundNow() { const k = [S.heat, S.stay, S.resc, S.rwy, S.suits].join(); if (k !== grK) { grK = k; GR = PO.ground(S); } return GR; }
