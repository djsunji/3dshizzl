// Baut src/js/02-staaten.js: die Lufträume der Staaten als gemeinsame Bögen auf der Karte (km). Land nach Natural Earth 1:50 Mio.
// (luftrecht/src/js/02-laender.js), das Meer geht an den nächsten Staat (höchstens 330 km). Das ersetzt die echten FIR-Grenzen nicht.
// Aufruf: node free-route-airspace/werkzeug/staaten.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const { WELT_A, WELT_F } = new Function(fs.readFileSync(path.join(R, 'luftrecht/src/js/02-laender.js'), 'utf8') + '\nreturn { WELT_A, WELT_F };')();
const rl = fs.readFileSync(path.join(R, 'luftrecht/src/js/05-rechnen.js'), 'utf8'), i0 = rl.indexOf('let BOGEN = null'), i1 = rl.indexOf('const inRing');
const GEB = new Function(rl.slice(i0, i1) + '\nreturn geo;')()(WELT_A, WELT_F);
const D = Math.PI / 180, RE = 6371, P0 = 48 * D, L0 = 12 * D, XW = 2400, NW = 1900, PX = 5, W = 2 * XW / PX, H = 2 * NW / PX;
const proj = (lon, lat) => { const f = lat * D, l = lon * D - L0, k = 2 * RE / (1 + Math.sin(P0) * Math.sin(f) + Math.cos(P0) * Math.cos(f) * Math.cos(l)); return [k * Math.cos(f) * Math.sin(l), k * (Math.cos(P0) * Math.sin(f) - Math.sin(P0) * Math.cos(f) * Math.cos(l))]; };
const USE = 'PT ES FR GB IE BE NL DE DK NO SE FI EE LV LT PL CZ SK HU AT CH IT SI HR BA RS AL MK GR BG RO MD UA TR CY MT MA'.split(' ');
const MERGE = { LU: 'BE', LI: 'CH', MC: 'FR', SM: 'IT', VA: 'IT', AD: 'ES', ME: 'RS', XK: 'RS', GI: 'ES', JE: 'GB', GG: 'GB', IM: 'GB', FO: 'DK', AX: 'FI' }, NAMEM = { Kosovo: 'RS', Vatican: 'IT', 'N. Cyprus': 'CY' };
const G = new Int16Array(W * H).fill(-1);            // -1 Meer, 0 kein Staat des Modells, i + 1 Staat i
for (const g of GEB) {
  let k = MERGE[g.k] || NAMEM[g.n] || g.k; if (!g.k && !NAMEM[g.n]) console.log('ohne Schlüssel:', g.n);
  const v = USE.indexOf(k) + 1;
  for (const p of g.polys) {
    if (p.b[2] < -40 || p.b[0] > 75 || p.b[3] < 20) continue;
    if (k === 'ES' && p.b[3] < 30 || k === 'PT' && p.b[2] < -12 || k === 'NO' && p.b[1] > 73) continue;
    const E = []; for (const r of p.R) { const q = r.map(a => { const b = proj(a[0], a[1]); return [(b[0] + XW) / PX - 0.5, (NW - b[1]) / PX - 0.5]; }); for (let i = 0, j = q.length - 1; i < q.length; j = i++) E.push([q[j], q[i]]); }
    for (let y = 0; y < H; y++) { const xs = []; for (const [a, b] of E) if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i])); x <= Math.min(W - 1, xs[i + 1]); x++) G[y * W + x] = v; }
  }
}
// Meer: nächster Staat über eine Entfernungssuche (8 Nachbarn mit echten Abständen vom Ursprung)
const src = new Int32Array(W * H).fill(-1), dst = new Float32Array(W * H).fill(1e9), Q = [];
for (let i = 0; i < W * H; i++) if (G[i] >= 0) { src[i] = i; dst[i] = 0; Q.push(i); }
for (let q = 0; q < Q.length; q++) { const i = Q[q], x = i % W, y = (i - x) / W, s = src[i], sx = s % W, sy = (s - sx) / W; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= W || v >= H) continue; const d = Math.hypot(u - sx, v - sy), j = v * W + u; if (d < dst[j] - 0.01 && d * PX < 330) { dst[j] = d; src[j] = s; Q.push(j); } } }
const L = new Int16Array(W * H); for (let i = 0; i < W * H; i++) L[i] = src[i] < 0 ? 0 : Math.max(0, G[src[i]]);
// glätten: Mehrheit im 7 × 7 Feld, dreimal; danach kleine Inseln eines Staats entfernen
for (let k = 0; k < 3; k++) { const o = L.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = {}; let b = o[y * W + x], m = 0; for (let v = Math.max(0, y - 3); v <= Math.min(H - 1, y + 3); v++) for (let u = Math.max(0, x - 3); u <= Math.min(W - 1, x + 3); u++) { const c = o[v * W + u]; n[c] = (n[c] || 0) + 1; if (n[c] > m) { m = n[c]; b = c; } } L[y * W + x] = b; } }
{ const seen = new Uint8Array(W * H), best = {}, comp = []; for (let i = 0; i < W * H; i++) if (!seen[i]) { const c = [i]; seen[i] = 1; for (let q = 0; q < c.length; q++) { const x = c[q] % W, y = (c[q] - x) / W; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + b, j = v * W + u; if (u >= 0 && v >= 0 && u < W && v < H && !seen[j] && L[j] === L[i]) { seen[j] = 1; c.push(j); } } } comp.push(c); const s = L[i]; if (!best[s] || c.length > best[s].length) best[s] = c; }
  for (const c of comp) { const s = L[c[0]]; if (c === best[s] || c.length > 4000 && s === 0) continue; const n = {}; for (const i of c) { const x = i % W; for (const j of [x && i - 1, x < W - 1 && i + 1, i - W, i + W]) if (j > 0 && j < W * H && L[j] !== s) n[L[j]] = (n[L[j]] || 0) + 1; } const t = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; if (t) for (const i of c) L[i] = +t[0]; } }
// Grenzen als Bögen zwischen Knoten: Kanten des Gitters, links und rechts verschiedene Staaten
const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : L[y * W + x], K = (x, y) => y * (W + 1) + x, adj = new Map(), add = (a, b) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push(b); };
for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) { if (x < W && at(x, y - 1) !== at(x, y)) { add(K(x, y), K(x + 1, y)); add(K(x + 1, y), K(x, y)); } if (y < H && at(x - 1, y) !== at(x, y)) { add(K(x, y), K(x, y + 1)); add(K(x, y + 1), K(x, y)); } }
const used = new Set(), ek = (a, b) => a < b ? a + '_' + b : b + '_' + a, XY = k => [k % (W + 1), Math.floor(k / (W + 1))], ARC = [];
const side = (a, b) => { const [x, y] = XY(a), [u, v] = XY(b); return u > x ? [at(x, y - 1), at(x, y)] : u < x ? [at(u, y), at(u, y - 1)] : v > y ? [at(x, y), at(x - 1, y)] : [at(x - 1, v), at(x, v)]; };   // [links, rechts] in Laufrichtung (Bild: y nach unten)
const walk = (a, b) => { const p = [a, b]; used.add(ek(a, b)); while (adj.get(b).length === 2 && b !== p[0]) { const n = adj.get(b).find(c => c !== p[p.length - 2]); if (n === undefined || used.has(ek(b, n))) break; used.add(ek(b, n)); p.push(n); b = n; } ARC.push({ p, s: side(p[0], p[1]) }); };
for (const [a, n] of adj) if (n.length !== 2) for (const b of n) if (!used.has(ek(a, b))) walk(a, b);
for (const [a, n] of adj) for (const b of n) if (!used.has(ek(a, b))) walk(a, b);
const km = k => { const [x, y] = XY(k); return [x * PX - XW, NW - y * PX]; };
function dp(P, t) { if (P.length < 3) return P; const a = P[0], b = P[P.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let m = 0, k = 0; for (let i = 1; i < P.length - 1; i++) { const p = P[i], d = l < 1 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l; if (d > m) { m = d; k = i; } } return m > t ? dp(P.slice(0, k + 1), t).slice(0, -1).concat(dp(P.slice(k), t)) : [a, b]; }
for (const a of ARC) { let P = a.p.map(km); const c = a.p[0] === a.p[a.p.length - 1]; if (!c) for (let k = 0; k < 3; k++) P = P.map((p, i) => i && i < P.length - 1 ? [(P[i - 1][0] + 2 * p[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * p[1] + P[i + 1][1]) / 4] : p); a.P = dp(P, 7).map(p => p.map(Math.round)); }
// Ringe je Staat: Bögen so drehen, dass der Staat links liegt, und aneinanderhängen
const OUT = {}; USE.forEach((k, s) => { const v = s + 1, open = []; ARC.forEach((a, i) => { if (a.s[0] === v) open.push([i, a.p[0], a.p[a.p.length - 1]]); if (a.s[1] === v) open.push([~i, a.p[a.p.length - 1], a.p[0]]); }); const rings = []; while (open.length) { const r = [open.shift()]; while (r[r.length - 1][2] !== r[0][1]) { const j = open.findIndex(o => o[1] === r[r.length - 1][2]); if (j < 0) { console.log('offener Ring', k); break; } r.push(open.splice(j, 1)[0]); } rings.push(r.map(o => o[0])); } OUT[k] = rings; });
const area = r => { const p = []; r.forEach(i => { const a = i < 0 ? ARC[~i].P.slice().reverse() : ARC[i].P; p.push(...a.slice(0, -1)); }); return p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0) / 2; };
for (const k of USE) { OUT[k].sort((a, b) => Math.abs(area(b)) - Math.abs(area(a))); console.log(k, OUT[k].length, Math.round(Math.abs(area(OUT[k][0])) / 1000)); }
const out = '// Erzeugt von werkzeug/staaten.js aus Natural Earth 1:50 Mio. (gemeinfrei): Bögen [Staat links, Staat rechts, x, n, …] in km, Ringe je Staat.\nconst STAAT_A = ' + JSON.stringify(ARC.map(a => [a.s[0] ? USE[a.s[0] - 1] : '', a.s[1] ? USE[a.s[1] - 1] : '', ...a.P.flat()])) + ';\nconst STAAT_R = ' + JSON.stringify(OUT) + ';\nif (typeof module !== \'undefined\') module.exports = { STAAT_A, STAAT_R };\n';
fs.writeFileSync(path.join(__dirname, '..', 'src', 'js', '02-staaten.js'), out); console.log(ARC.length, 'Bögen', out.length, 'Bytes');
