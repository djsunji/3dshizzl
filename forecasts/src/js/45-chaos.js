// Reiter Chaos: das Modell von Lorenz (1963) mit drei Zahlen. Eine Wolke von 300 fast gleichen Starts läuft auseinander.
const CHA = group(scene), CN = 300, CT = 12, CS_ = Math.round(CT / FC.LH), CK = 1.75, CP = p => V(p[0] * CK, 4 + p[2] * 1.35, -p[1] * CK * 0.8);
const STARTS = { calm: [25, 'Calm region', 'The runs stay together for a long time'], later: [3500, 'Splits later', 'Good at first, then two groups'], soon: [3075, 'Splits early', 'Two groups almost at once'] };
const ATT = tubes(1.3); { const A = FC.attractor(), P = []; for (let i = 0; i < 5200; i += 2) P.push(CP(A[i])); tubeGeo([{ p: P, c: '#7c93b8', a: 0.34 }], ATT.geometry); } CHA.add(ATT);
const CDOT = dots(CN, 7), CTR = tubes(3); CDOT.renderOrder = 12; CTR.renderOrder = 11; CHA.add(CDOT, CTR);
let chK = '', CH = null;
function chaos() {
  const k = S.p0 + S.eps; if (k === chK) return CH; chK = k; const p0 = FC.attractor()[STARTS[S.p0][0]], P = FC.cloud(p0, S.eps, CN, 4), D = new Float32Array(CN * (CS_ + 1) * 3), h = FC.LH;
  for (let m = 0; m < CN; m++) { let [x, y, z] = P[m]; const f = (a, b, c) => [10 * (b - a), a * (28 - c) - b, a * b - 8 / 3 * c]; for (let i = 0; i <= CS_; i++) { const o = (m * (CS_ + 1) + i) * 3; D[o] = x; D[o + 1] = y; D[o + 2] = z; const a = f(x, y, z), b = f(x + a[0] * h / 2, y + a[1] * h / 2, z + a[2] * h / 2), c = f(x + b[0] * h / 2, y + b[1] * h / 2, z + b[2] * h / 2), d = f(x + c[0] * h, y + c[1] * h, z + c[2] * h); x += h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); y += h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); z += h / 6 * (a[2] + 2 * b[2] + 2 * c[2] + d[2]); } }
  return CH = { D, at: (m, t) => { const i = (m * (CS_ + 1) + clamp(Math.round(t / h), 0, CS_)) * 3; return [D[i], D[i + 1], D[i + 2]]; } };
}
// Streuung und Anteil je Flügel zur Zeit t
function chStat(t) { const C2 = chaos(), P = Array.from({ length: CN }, (_, m) => C2.at(m, t)); return { sd: FC.lzSpread(P), right: Math.round(P.filter(p => p[0] > 0).length / CN * 100) }; }
const cO = new T.Color('#e8590c'), cB = new T.Color('#1d6fe0');
function updChaos() {
  const on = S.mode === 'chaos'; CHA.visible = on; if (!on) return; const C2 = chaos(), a = CDOT.geometry.attributes; for (let m = 0; m < CN; m++) { const p = C2.at(m, S.ct), v = CP(p), c = p[0] > 0 ? cO : cB; a.position.setXYZ(m, v.x, v.y, v.z); a.color.setXYZ(m, c.r, c.g, c.b); } a.position.needsUpdate = a.color.needsUpdate = true;
  const L = [], n = Math.round(S.ct / FC.LH), i0 = Math.max(0, n - 70); for (let m = 0; m < 24; m++) { const P = []; for (let i = i0; i <= n; i += 2) P.push(CP(C2.at(m, i * FC.LH))); if (P.length > 1) L.push({ p: P, c: C2.at(m, S.ct)[0] > 0 ? '#e8590c' : '#1d6fe0', a: 0, a1: 0.7 }); } CTR.visible = L.length > 0; if (L.length) tubeGeo(L, CTR.geometry);
}
