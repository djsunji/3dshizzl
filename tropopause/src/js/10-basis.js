// Grundlagen: Hilfen, Massstab, Zustand, Daten laden. Die Rechnungen stehen in 05-rechnen.js.
// Globus (Reiter Globe und Flight, Ansichten Route und Schnitt): Erdradius 100, 1 Einheit = 1 km Höhe, also 64-fach überhöht. Auf Strecken wird die Erdkugel so
// gedreht, dass die Mitte der Strecke oben liegt und der Weg nach +x läuft. Gewitter und Flugzeug: 1 Einheit = 1 m, nichts überhöht.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = TP.cl, smooth = TP.sm, lerp = TP.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), sg = (n, f) => (n < 0 ? '−' : n > 0 ? '+' : '') + (f || fmt)(Math.abs(n));
const deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C', FLs = f => 'FL ' + String(Math.round(f / 10) * 10).padStart(3, '0'), kft = km => fmt(Math.round(TP.ftK(km) / 100) * 100) + ' ft';
const latS = l => { const r = Math.round(Math.abs(l)); return r + '°' + (r === 0 ? '' : l < 0 ? ' S' : ' N'); }, lonS = l => { const r = Math.round(Math.abs(l)); return r + '°' + (r === 0 || r === 180 ? '' : l < 0 ? ' W' : ' E'); };
const COARSE = matchMedia('(pointer: coarse)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z);
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ---------- Orte ---------- */
const CITY = { zrh: ['Zurich', 47.5, 8.6], sin: ['Singapore', 1.4, 104], nbo: ['Nairobi', -1.3, 36.8], jfk: ['New York', 40.6, -73.8], tos: ['Tromsø', 69.7, 18.9], pole: ['North Pole', 89, 0], dub: ['Dubai', 25.3, 55.4], syd: ['Sydney', -33.9, 151.2], yak: ['Yakutsk', 62, 129.7], sp: ['South Pole', -89, 0] };
const RT = { kef: ['Zurich to Reykjavik', '18 Feb 2022, winter'], hot: ['Zurich to Reykjavik', '19 Jul 2022, heat wave'], dub: ['Dublin to Warsaw', '18 Feb 2022, storm Eunice'], add: ['Addis Ababa to Frankfurt', '18 Feb 2022, from the tropics'] };

/* ---------- Zustand ---------- */
const DEF = {
  src: 'year', m: 0.5, t: 8, card: 'prof', col: 'h', shell: true, cut: false, wall: 'T', jet: false, clouds: true, pin: 'zrh', lon: 8.6, lat: 47.5,   // Reiter Globe; t: 0 … 14 in halben Tagen ab 14. Februar 2022, 15 = 19. Juli
  place: 'luzern', dT: null, sheet: true, board: false,                                                                          // Reiter Storm
  route: 'kef', fl: 350, fld: 'T', lay: true,                                                                                    // Reiter Flight
};
const S = Object.assign({ mode: 'globe', view: 'all', play: false, labels: true, quiz: null, tt: { storm: 14, flight: 6 } }, DEF);
const DUR = { storm: 34, flight: 60 }, onGlobe = () => S.mode === 'globe' || S.mode === 'flight' && S.view !== 'plane';
let ST = null, RN = null;
function calc() { ST = TP.storm(S.place, S.dT === null ? undefined : S.dT); RN = TP.run(S.route, S.fl); }
const uF = () => S.tt.flight / 100, fNow = () => TP.flyAt(RN.r, uF(), S.fl);
// Höhe (km) und Temperatur (°C) der Tropopause am Globus, je nach gezeigter Zeit
const tropAt = (lon, lat) => S.src === 'year' && S.mode !== 'flight' ? [TP.yearAt('zt', S.m, lon, lat), TP.yearAt('tt', S.m, lon, lat) - 273.15] : [TP.dayAt('zt', S.t, lon, lat), TP.dayAt('tt', S.t, lon, lat) - 273.15];

/* ---------- Daten: ../daten/*.js rufen TPWX auf ---------- */
const WANT = ['jahr', 'tage', 'strecken'], LD = {}; let onData = null;
window.TPWX = (name, M, s) => {
  if (typeof DecompressionStream === 'undefined') { fail('This browser is too old to unpack the weather data. The model works in a current version of Chrome, Edge, Firefox or Safari.'); return; }
  new Response(new Blob([TP.raw(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(b => { TP.unpack(name, M, new Uint8Array(b)); LD[name] = 1; if (WANT.every(k => LD[k]) && onData) onData(); }).catch(e => { console.error('Daten', name, e); fail('The weather data could not be unpacked. Please reload the page.'); });
};
function loadData(cb) { onData = cb; for (const k of WANT) { const e = document.createElement('script'); e.src = 'daten/' + k + '.js'; e.onerror = () => fail('The weather data did not load. Check the connection and reload the page.'); document.head.appendChild(e); } }
