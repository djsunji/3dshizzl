// Hundert Versuche als hundert kleine Flugzeuge: alle bekommen dieselbe Schräglage, grün steuert richtig, rot rollt zuerst falsch weiter.
const FIELD = group(scene); FIELD.visible = false;
const PLG = (() => {
  // Kleines Flugzeug von hinten gesehen (Nase nach −z): Rumpf, Flügel, Leitwerk, in einem Netz
  const parts = [], put = (g, x, y, z) => { g.translate(x, y, z); parts.push(g.index ? g.toNonIndexed() : g); };
  const f = new T.SphereGeometry(0.135, 16, 12); f.scale(1, 1, 2.8); put(f, 0, 0, 0); const w = new T.BoxGeometry(0.8, 0.07, 0.2); put(w, 0, 0, -0.03); put(new T.BoxGeometry(0.4, 0.055, 0.12), 0, 0.03, 0.28); put(new T.BoxGeometry(0.055, 0.28, 0.14), 0, 0.17, 0.27);
  const n = parts.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; parts.forEach(g => { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
})();
const FD = [0, 1, 2].map(() => { const m = new T.InstancedMesh(PLG, mStd('#ffffff', { roughness: 0.6, metalness: 0, envMapIntensity: 0.45 }), 100); m.frustumCulled = false; for (let i = 0; i < 100; i++) m.setColorAt(i, new T.Color('#fff')); FIELD.add(m); return m; });
const FORD = [0, 1, 2].map(j => { const r = AF.rng(41 + j), o = [...Array(100)].map((_, i) => i); for (let i = 99; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } const rank = []; o.forEach((c, i) => { rank[c] = i; }); return rank; });
const FJIT = (() => { const r = AF.rng(9); return [...Array(100)].map(() => [r() < 0.5 ? -1 : 1, r()]); })();
const FT = 7.5, fm4 = new T.Matrix4(), fq = new T.Quaternion(), fp = V(0, 0, 0), f1 = V(1, 1, 1), fz = V(0, 0, 1), fc = new T.Color(), fC = { n: lin('#64748b'), ok: lin('#12a34a'), bad: lin('#ea1f1f') };
let MY = null;                                            // eigenes Ergebnis: { W: {pct, rt, n}, R: … }
const fieldData = () => S.set === 'you' ? { n: 'You', src: MY && MY.W && MY.R ? `Your own test, ${MY.W.n} recoveries with each display` : 'Your own test', R: [['W', 'Moving horizon', MY && MY.W ? MY.W.pct : 0], ['R', 'Moving aircraft', MY && MY.R ? MY.R.pct : 0]] } : AF.STUDY[S.set];
const FGAP = 11.6, fieldX = (j, n) => (j - (n - 1) / 2) * FGAP;
function runField() {
  const D = fieldData().R, n = D.length, t = S.t % FT; FD.forEach((m, j) => { m.visible = j < n; if (j >= n) return; m.position.set(fieldX(j, n), 0, 0); const bad = Math.round(D[j][2]), none = S.set === 'you' && !(MY && MY[D[j][0]]);
    for (let i = 0; i < 100; i++) { const [s, r] = FJIT[i], w = FORD[j][i] < bad, a = smooth(t, 0.3, 1.0), t0 = 1.5 + r * 0.7, u = smooth(t, t0, t0 + 1.3), out = smooth(t, FT - 0.8, FT - 0.1), b = s * (45 * a + (w ? 62 : -45) * u) * (1 - out), k = none ? 0 : smooth(t, t0, t0 + 0.35) * (1 - out);
      fq.setFromAxisAngle(fz, -b * DEG); fp.set((i % 10 - 4.5) * 1.0, (4.5 - Math.floor(i / 10)) * 1.02, 0); fm4.compose(fp, fq, f1); m.setMatrixAt(i, fm4); m.setColorAt(i, fc.copy(fC.n).lerp(w ? fC.bad : fC.ok, k)); }
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
}
