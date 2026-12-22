// Grundlagen: Hilfen, Massstab, Zustand, Farben. 1 Einheit = 1000 km, Achsen wie in strahlung/ und edto/ (x zu 0° N 0° O, y zum Nordpol).
// Die Karte: mo() rollt die Kugel um den Pol zur polarstereographischen Ebene ab (S.mo 0 = Globus, 1 = Karte), im Shader und in JS gleich.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = RAD, TAU = Math.PI * 2, RE = 6.371, LIFT = 1.1;
const clamp = cl, smooth = sm, lerp = (a, b, u) => a + (b - a) * u, V = (x, y, z) => new T.Vector3(x, y, z);
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const hS = h => { const m = Math.max(0, Math.round(h * 60)); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
const hm = h => hS(h).replace(':', ' h ') + ' min';
const llT = ll => { const p = Math.abs(ll[0]); return p > 89.9 ? (ll[0] > 0 ? '90°N' : '90°S') : f1(p) + '°' + (ll[0] >= 0 ? 'N' : 'S') + ' ' + (n => n < 0.05 ? '0.0°' : f1(n) + '°' + (ll[1] > 0 ? 'E' : 'W'))(Math.abs(n180(ll[1]))); };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
const S = {
  mode: 'flight', view: 'pole', play: true, t: 0, labels: true,
  route: 'AY73', chart: 0, mo: 0, hemi: 1, lon0: 0, grid: false, map: 'zones', season: 'summer', arrows: true, norths: 'tgm', ring: 'g', vec: false, line: '',
  lat: 75, lon: -60, tt: 40, probeAc: 'a359',
  ref: 'grid', nut: 66, nutOn: true, real: 0, fix: 0, utc: 12, quiz: null,
};
const COL = { t: '#37d67a', g: '#ff4fae', m: '#ffa02e', sun: '#ffe066', trk: '#ffffff' };

/* ---------- Karte: Kugel zur Ebene ---------- */
const MO = { uMo: { value: 0 }, uS: { value: 1 }, uLift: { value: LIFT } };
const MO_GLSL = `uniform float uMo; uniform float uS; uniform float uLift;
vec3 mo(vec3 p){ float r = length(p); vec3 n = p / r; float k = 2.0 / (1.0 + max(uS * n.y, -0.3)); return mix(p, vec3(n.x * k * ${RE}, uS * (r + uLift), n.z * k * ${RE}), uMo); }`;
function mo(p) { const u = S.mo; if (u <= 0) return p; const r = p.length(), nx = p.x / r, ny = p.y / r, nz = p.z / r, k = 2 / (1 + Math.max(S.hemi * ny, -0.3)) * RE; return p.set(lerp(p.x, nx * k, u), lerp(p.y, S.hemi * (r + LIFT), u), lerp(p.z, nz * k, u)); }
function ballOf(ll, h) { const v = vOf(ll), r = RE + (h || 0); return V(v[0] * r, v[1] * r, v[2] * r); }
const posOf = (ll, h) => mo(ballOf(ll, h));
// Örtliches Achsenkreuz im gerade gezeigten Bild: oben, Gitter-Nord (auch am Pol eindeutig), Gitter-Ost
function frameOf(ll) {
  const s = S.hemi, c = s * -n180(ll[1] - S.lon0) * DEG, p = posOf(ll, 0), up = ballOf(ll, 0).normalize().lerp(V(0, s, 0), S.mo).normalize();
  const la = ll[0] * DEG, lo = ll[1] * DEG, tn = V(-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)), te = V(-Math.sin(lo), 0, -Math.cos(lo));
  // rechtweisend Nord in der Kartenebene: zum Pol hin (Nord) oder vom Pol weg (Süd)
  const flat = V(-s * Math.cos(lo), 0, s * Math.sin(lo)); tn.lerp(flat, S.mo).addScaledVector(up, -tn.dot(up)).normalize(); te.crossVectors(tn, up).normalize();
  const gn = tn.clone().multiplyScalar(Math.cos(c)).addScaledVector(te, -Math.sin(c)).normalize(), ge = V(0, 0, 0).crossVectors(gn, up).normalize();
  return { p, up, gn, ge, tn, te };
}
