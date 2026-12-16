// Grundlagen: Hilfen, Orte, der Schnitt entlang des Grosskreises Shanwick–New York, Zustand.
// Massstab: 1 Einheit = 1000 km. Achsen wie three.js: x zum Nullmeridian am Äquator, y zum Nordpol, z = -(90° Ost).
// Höhen von Ionosphäre, Strahlen und Flugzeug im Bild 3-fach gestreckt (VX), Satelliten in wahrer Höhe.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const RE = 6.371, VX = 3, VXV = 15; // VXV: Höhen in der Ansicht VHF (sonst sähe man die Wölbung der Erde kaum)
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const nm = km => fmt(km / NM);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let dirty = true;
function llh(lat, lon, r, v) { const cl = Math.cos(lat * DEG); return (v || new T.Vector3()).set(cl * Math.cos(lon * DEG) * r, Math.sin(lat * DEG) * r, -cl * Math.sin(lon * DEG) * r); }
const latOf = v => Math.asin(v.y / v.length()) / DEG, lonOf = v => Math.atan2(-v.z, v.x) / DEG;

/* ---------- Orte ---------- */
// HF-Station von Shanwick Radio in Ballygreen (Irland); Shanwick OAC in Prestwick; Gander; New York JFK
const PLACES = {
  bal: { lat: 52.73, lon: -8.88, n: 'Shanwick Radio', s: 'HF and VHF station, Ballygreen, Ireland' },
  pik: { lat: 55.51, lon: -4.59, n: 'Shanwick OAC', s: 'Oceanic control centre, Prestwick' },
  gan: { lat: 48.95, lon: -54.57, n: 'Gander', s: 'Gander OAC and Gander Radio' },
  jfk: { lat: 40.64, lon: -73.78, n: 'New York', s: 'JFK' },
  ges: { lat: 52.26, lon: 6.44, n: 'Ground earth station', s: 'satellite ground station (place for illustration)' },
};
Object.values(PLACES).forEach(p => { p.u = llh(p.lat, p.lon, 1); p.p = p.u.clone().multiplyScalar(RE); });

/* ---------- Der Schnitt: Grosskreis von Ballygreen nach New York ---------- */
const PA = PLACES.bal.u.clone(), PB = PLACES.jfk.u.clone();
const PATH_KM = Math.acos(PA.dot(PB)) * R_E;
const PN = new T.Vector3().crossVectors(PA, PB).normalize(); // Normale der Schnittebene
const PT = new T.Vector3().crossVectors(PN, PA).normalize(); // Richtung nach Westen am Anfang
const S0 = -350, S1 = 4300; // Ausschnitt des Schnitts in km (Ost bis West)
function dirAt(s, v) { const a = s / R_E; return (v || new T.Vector3()).copy(PA).multiplyScalar(Math.cos(a)).addScaledVector(PT, Math.sin(a)); }
// Punkt im Schnitt: s km vom Sender, h km hoch (im Bild VX-fach, in der Ansicht VHF VXV-fach)
function at(s, h, v) { return dirAt(s, v).multiplyScalar(RE + VX * h / 1000); }
function atV(s, h, v) { return dirAt(s, v).multiplyScalar(RE + VXV * h / 1000); }
const acAt = v => (S.view === 'vhf' ? atV : at)(S.d, S.alt * FT, v);
// wo der Schnitt 30° W kreuzt
const S30W = (() => { let a = 0, b = PATH_KM; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (lonOf(dirAt(m)) > -30) a = m; else b = m; } return (a + b) / 2; })();

/* ---------- Zustand ---------- */
// mode: hf (Raumwelle im Schnitt), vhf (Sicht), sat (SATCOM und CPDLC), globe (Ionosphäre um die Erde)
const S = {
  view: 'hf', f: 13.3, day: true, dayK: 1, land: false, d: S30W, alt: 35000, hs: 300,
  geo: true, iri: false, t: 0, play: false, layers: true, rays: true,
};
const G = {}; // Ergebnisse (propagate, Empfang, VHF)
const FREQ_MIN = 0.2, FREQ_MAX = 30;
const f2slider = f => Math.round(1000 * Math.log(f / FREQ_MIN) / Math.log(FREQ_MAX / FREQ_MIN));
const slider2f = v => { const f = FREQ_MIN * Math.pow(FREQ_MAX / FREQ_MIN, v / 1000); return f < 1 ? Math.round(f * 100) / 100 : f < 10 ? Math.round(f * 10) / 10 : Math.round(f * 10) / 10; };
const fTxt = f => f < 1 ? fmt(f * 1000) + ' kHz' : f1(f).replace(/\.0$/, '') + ' MHz';
// Farben
const COL = { D: '#f2a33a', E: '#3fc48b', F1: '#38b6d8', F2: '#a173f2', sky: '#ffc247', crit: '#ffffff', esc: '#8fa6c8', abs: '#ff6b5b', ground: '#4ade80', dead: '#ff5a5f', vhf: '#5eead4', vhfBad: '#ff5a5f', sat: '#7dd3fc', iri: '#f0abfc' };
