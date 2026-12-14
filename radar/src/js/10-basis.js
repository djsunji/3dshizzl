// Grundlagen: Hilfen, Gelände, Radarstation, Verkehr, Gewitterzellen und Zustand.
// Koordinaten: x = Ost, n = Nord in km ab dem Flugplatzbezugspunkt LSZH (LV95 2683650 / 1256970), Höhen h in km über Meer.
// Im Bild: X = x, Z = -n, Y = h × EX (Überhöhung). Radarstrahlen biegen sich in der Standardatmosphäre: Erde mit 4/3 des Radius.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const Z = window.ZH;
if (!Z) { fail('The terrain data could not be loaded. Please reload the page.'); throw new Error('zh-data.js missing'); }
const DEG = Math.PI / 180, FT = 0.0003048, NM = 1.852, C_KM = 299792.458, RE43 = 8495;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const ftOf = km => km / FT;
const lvl = km => { const ft = ftOf(km); return ft >= 6000 ? 'FL' + String(Math.round(ft / 100)).padStart(3, '0') : fmt(Math.round(ft / 100) * 100) + ' ft'; };
const curv = d => d * d / (2 * RE43); // so weit fällt die Erde in d km Abstand unter die Tangente (km)
const wrap = a => ((a % 360) + 360) % 360;
let EX = 2, dirty = true;
const Y = h => h * EX;

/* ---------- Gelände (Meter, 250-m-Raster, Zeilen Nord → Süd) ---------- */
const TER = Z.ter, NX = TER.nx, NY = TER.ny, ST = TER.step, X0 = TER.x0, N1 = TER.n1, X1 = X0 + (NX - 1) * ST, N0 = N1 - (NY - 1) * ST;
const HM = (() => { const b = atob(TER.data), a = new Float32Array(b.length >> 1); for (let i = 0; i < a.length; i++) a[i] = (b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8) / 10; return a; })();
function terrM(x, n) {
  const fi = Math.min(NX - 1.0001, Math.max(0, (x - X0) / ST)), fj = Math.min(NY - 1.0001, Math.max(0, (N1 - n) / ST));
  const i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * NX + i;
  return (HM[k] * (1 - u) + HM[k + 1] * u) * (1 - v) + (HM[k + NX] * (1 - u) + HM[k + NX + 1] * u) * v;
}
const terrKm = (x, n) => terrM(x, n) * 0.001;
// Bodenart aus dem Luftbild (Wasser, Siedlung), wird nach dem Laden des Bildes gefüllt: 0 Land, 1 Wasser, 2 Siedlung
const LAND = new Uint8Array(NX * NY);
const landAt = (x, n) => { const i = Math.round((x - X0) / ST), j = Math.round((N1 - n) / ST); return i < 0 || j < 0 || i >= NX || j >= NY ? 0 : LAND[j * NX + i]; };

/* ---------- Bodenradar: Beispielstandort auf einem Hügel nördlich des Flughafens ---------- */
const RAD = { x: 4.25, n: 9.25, mast: 0.02, rpm: 15 };
RAD.g = terrKm(RAD.x, RAD.n); RAD.h = RAD.g + RAD.mast;
const ROT = 60 / RAD.rpm; // Sekunden je Umdrehung
// Sichtlinie von a nach b (je x, n, h): frei oder der Punkt, an dem das Gelände sie schneidet
function los(ax, an, ah, bx, bn, bh) {
  const D = Math.hypot(bx - ax, bn - an), N = Math.max(4, Math.ceil(D / 0.2));
  for (let k = 1; k < N; k++) {
    const u = k / N, px = ax + (bx - ax) * u, pn = an + (bn - an) * u;
    const hl = ah + (bh - ah) * u - D * D * u * (1 - u) / (2 * RE43), g = terrKm(px, pn);
    if (g > hl) return { ok: false, x: px, n: pn, h: g, d: D * u, D };
  }
  return { ok: true, D };
}
const azOf = (dx, dn) => wrap(Math.atan2(dx, dn) / DEG);

/* ---------- Gewitterzellen (Beispiel): Radarreflektivität in dBZ ---------- */
// z: stärkster Wert unten im Kern, rc: Kernradius km (dort 12 dB schwächer), top: Wolkenobergrenze km
const FRZ = 4.0, CBASE = 1.4; // Nullgradgrenze rund 13 000 ft, Wolkenuntergrenze rund 4600 ft
const CELLS = [
  { id: 'A', x: -8, n: -5, z: 57, rc: 3.4, top: 12.2, anvil: 1 },
  { id: 'B', x: 6.5, n: -4, z: 51, rc: 3.0, top: 11.4, anvil: 0.85 },
  { id: 'C', x: -13, n: -24, z: 47, rc: 2.8, top: 10.4, anvil: 0.7 },
  { id: 'D', x: -34, n: 10, z: 40, rc: 2.4, top: 7.2, anvil: 0 },
];
const CELL = Object.fromEntries(CELLS.map(c => [c.id, c]));
// höchster Wert der Zelle in der Höhe h: oberhalb der Nullgradgrenze Eis und Graupel, die schwächer zurückstrahlen
function cellTop(c, h) {
  if (h > c.top || h < 0) return -99;
  let z = c.z;
  if (h > FRZ) { const a = h - FRZ; z -= a <= 3 ? 3.5 * a : 10.5 + 6 * (a - 3); }
  return z - 25 * smooth(h, c.top - 1.5, c.top);
}
function cellZ(c, x, n, h) {
  const dx = x - c.x, dn = n - c.n, r2 = dx * dx + dn * dn;
  if (r2 > 100) return -99;
  const zt = cellTop(c, h); if (zt < 0) return -99;
  const core = zt - 12 * r2 / (c.rc * c.rc);
  const skirt = h < FRZ + 0.6 ? zt - 32 - 6 * r2 / (4.8 * c.rc * c.rc) : -99; // leichter Regen rund um die Zelle
  return Math.max(core, skirt);
}
function dbz(x, n, h) { let z = -99; for (const c of CELLS) { const v = cellZ(c, x, n, h); if (v > z) z = v; } return z; }
// Regenmenge aus der Reflektivität (Z = 200 R^1.6) und Dämpfung im X-Band (9.3 GHz, je km, ein Weg)
const rainOf = dB => dB < 5 ? 0 : Math.pow(Math.pow(10, dB / 10) / 200, 1 / 1.6);
const attX = dB => { const R = rainOf(dB); return R > 0 ? 0.0122 * Math.pow(R, 1.257) : 0; };

/* ---------- Verkehr ---------- */
// Wege als Linienzug (x, n, h km) mit Geschwindigkeit in kt; der Weg beginnt nach dem Ende neu
function track(pts, kt) {
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push({ a, b, d, L }); L += d; }
  const v = kt * NM / 3600;
  return t => {
    let s = (t * v) % L; const g = seg.find(q => s <= q.L + q.d) || seg[seg.length - 1], u = (s - g.L) / g.d;
    return { x: g.a[0] + (g.b[0] - g.a[0]) * u, n: g.a[1] + (g.b[1] - g.a[1]) * u, h: g.a[2] + (g.b[2] - g.a[2]) * u, hd: Math.atan2(g.b[0] - g.a[0], g.b[1] - g.a[1]), gs: kt };
  };
}
function orbit(cx, cn, r, h, kt, ph) {
  const w = kt * NM / 3600 / r;
  return t => { const q = ph + w * t; return { x: cx + r * Math.sin(q), n: cn + r * Math.cos(q), h, hd: q + Math.PI / 2, gs: kt }; };
}
const ft = f => f * FT;
const TRAFFIC = [
  { id: 'swr', cs: 'SWR28K', type: 'Airbus A320neo', kind: 'jet', tail: '#2f6fe4', ms: true, code: '3412', at: track([[58, 40, ft(13000)], [30, 22, ft(10000)], [15, 6, ft(7000)]], 260) },
  { id: 'ezs', cs: 'EZS91T', type: 'Airbus A320neo', kind: 'jet', tail: '#f08c1a', ms: true, code: '1037', at: track([[-0.9, -0.6, ft(1900)], [-4, 1.5, ft(4000)], [-12, 12, ft(8000)], [-22, 32, ft(14000)]], 240) },
  { id: 'c172', cs: 'HB-CQA', type: 'Cessna 172', kind: 'cessna', ms: false, code: '7000', at: orbit(9.5, -19, 2.4, ft(4500), 100, 0.6) },
  { id: 'gld', cs: 'Glider', type: 'Glider', kind: 'glider', ms: false, code: null, at: orbit(-24, 26, 0.45, ft(5500), 50, 0) },
  { id: 'heli', cs: 'HBZKA', type: 'Helicopter', kind: 'heli', ms: true, code: '7000', heli: true, at: null },
  { id: 'own', cs: 'RDY195', type: 'Embraer E195-E2', kind: 'e195', ms: true, code: '4721', own: true, at: null },
];
const TG = Object.fromEntries(TRAFFIC.map(a => [a.id, a]));
// Helikopter: im Linthtal bei Mollis hin und her, in fester Höhe über dem Boden
const HELI = [[40.0, -37.2], [39.7, -44.8]];
// Pisten in Zürich (Enden aus OurAirports, in km ab dem Bezugspunkt): für die Karte auf dem Radarbild
const RWY = [[-0.88, -0.65, 1.6, -0.9], [-1.09, 2.05, 1.15, -0.38], [-1.0, 1.21, 0.57, -2.15]];

/* ---------- Zustand ---------- */
const S = {
  play: true,
  psr: true, ssr: true, mti: false, prf: 1000, ppiR: 40, sq: '7000', identT: -99, heliAgl: 500,
  mode: 'wx', tilt: 0, gain: 0, wxR: 40, alt: 15000, pos: 29, trk: 'c',
  labels: true, beams: true, los: false, clouds: true, cores: false, shadow: false, shH: 1000, frz: false,
  hud: 'gnd', view: 'all', sel: null, pulse: null, notes: {},
};
let tSim = 0;
// Ort unseres Flugzeugs: auf der Linie nach Osten zur Zelle A (oder 10 km nördlich davon), pos = Abstand zu A in NM
function ownState() {
  const A = CELL.A, n = A.n + (S.trk === 'n' ? 10 : 0), x = A.x - S.pos * NM;
  return { x, n, h: S.alt * FT, hd: 90 * DEG, gs: 280 };
}
function heliState(t) {
  const [a, b] = HELI, L = Math.hypot(b[0] - a[0], b[1] - a[1]), v = 90 * NM / 3600, s = (t * v) % (2 * L), u = s < L ? s / L : 2 - s / L;
  const x = a[0] + (b[0] - a[0]) * u, n = a[1] + (b[1] - a[1]) * u, back = s >= L;
  return { x, n, h: terrKm(x, n) + S.heliAgl * FT, hd: Math.atan2(b[0] - a[0], b[1] - a[1]) + (back ? Math.PI : 0), gs: 90 };
}
const stateOf = (a, t) => a.own ? ownState() : a.heli ? heliState(t) : a.at(t);
