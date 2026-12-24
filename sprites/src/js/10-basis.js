// Grundlagen: Hilfen, Massstab, Zustand und die Lage der Welt.
// 1 Einheit = 1 km. «Ort»: Ursprung am Boden unter der Mitte des Gewitters (45,1°N 10,0°E), y nach oben, +x Osten, +z Süden, Erdmittelpunkt bei (0, −R, 0).
// WELT dreht den Ort so, dass im Reiter Spot der Beobachter senkrecht steht (sonst Einheitsmatrix).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = SP.cl, smooth = SP.sm, lerp = SP.mix, RE = SP.R;
const fmt = n => Math.round(n).toLocaleString('en-US'), sgn = x => (x < -0.05 ? '−' : '') + Math.abs(x).toFixed(Math.abs(x) < 9.95 ? 1 : 0) + '°';
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z);
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// ev: Erscheinung, t: Zeit in ms nach dem Beginn, sp: slow | real | photo, M: Ladungsmoment (C·km), pol: Vorzeichen, D: Abstand (km), ho: air | ground, sky: dark | moon | city
const DEF = { ev: 'sprite', sp: 'slow', M: 1200, pol: '+', D: 280, ho: 'air', sky: 'dark' };
const S = Object.assign({ mode: 'lights', view: 'side', play: true, labels: true, t: 0 }, DEF);
const evNow = () => S.mode === 'trigger' ? SP.trigger(S.M) : S.mode === 'identify' ? QZ.ev : S.mode === 'spot' ? 'sprite' : S.ev;   // none = nur der Blitz
const evOf = () => SP.EV[evNow()] || SP.EV.halo, stormOf = () => evOf().st, hoKm = () => S.ho === 'air' ? SP.FL : 0.45;

/* ---------- Lage ---------- */
const AZ = 336 * DEG, OU = V(Math.sin(AZ), 0, -Math.cos(AZ)), WELT = new T.Matrix4(), WINV = new T.Matrix4();   // Beobachter im Nordnordwesten (Richtung Zürich)
const kr = (x, z) => -(x * x + z * z) / (2 * RE);                                                         // Erdkrümmung: so weit liegt der Boden unter der Ebene
const AT = (x, h, z) => V(x, h + kr(x, z), z);
function obsLocal(d, h) { const a = d / RE, r = RE + h; return V(OU.x * Math.sin(a) * r, Math.cos(a) * r - RE, OU.z * Math.sin(a) * r); }
function setWelt() {
  if (S.mode !== 'spot' || S.view === 'geo') { WELT.identity(); WINV.identity(); return; }
  const a = S.D / RE, up = V(OU.x * Math.sin(a), Math.cos(a), OU.z * Math.sin(a)), f = V(-OU.x * Math.cos(a), Math.sin(a), -OU.z * Math.cos(a)), r = V(0, 0, 0).crossVectors(f, up);
  const e = up.y * RE, q = r.y * RE, n = -f.y * RE;                                                       // Drehung um den Erdmittelpunkt
  WELT.set(r.x, r.y, r.z, q, up.x, up.y, up.z, e - RE, -f.x, -f.y, -f.z, n, 0, 0, 0, 1); WINV.copy(WELT).invert();
}
