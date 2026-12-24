// Hundert Versuche als hundert kleine Flugzeuge: alle bekommen dieselbe Schräglage, grün steuert richtig, rot rollt zuerst falsch weiter.
const FIELD = group(scene); FIELD.visible = false;
const PLG = (() => {
  // Kleines Flugzeug von hinten gesehen (Nase nach −z): Rumpf, Flügel, Leitwerk, in einem Netz
  const parts = [], put = (g, x, y, z) => { g.translate(x, y, z); parts.push(g.index ? g.toNonIndexed() : g); };
  // Umriss der DA42: schlanker Rumpf, zwei Gondeln, gepfeilte Randbögen, T-Leitwerk
  const dreh = L => { const g = new T.LatheGeometry(L.map(([r, z]) => new T.Vector2(r, z)), 10); g.rotateX(Math.PI / 2); return g; }, fl = (b, ci, ca, h, sw, di) => { const g = new T.BoxGeometry(b, h, 1, 2, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.abs(p.getX(i)) / (b / 2), c = ci + (ca - ci) * u; p.setZ(i, p.getZ(i) * c + sw * u); p.setY(i, p.getY(i) * (1 - 0.45 * u) + di * u); } g.computeVertexNormals(); return g; };
  put(dreh([[0.004, -0.42], [0.075, -0.36], [0.12, -0.22], [0.13, -0.06], [0.1, 0.1], [0.05, 0.26], [0.025, 0.44], [0.004, 0.46]]), 0, 0, 0); put(fl(0.92, 0.2, 0.11, 0.075, 0.03, 0.035), 0, -0.02, -0.05); put(fl(0.29, 0.12, 0.08, 0.055, 0.03, 0), 0, 0.2, 0.4); const lw = new T.BoxGeometry(0.045, 0.22, 0.13); put(lw, 0, 0.1, 0.38);
  for (const s of [-1, 1]) { put(dreh([[0.004, -0.29], [0.055, -0.25], [0.066, -0.12], [0.05, 0.04], [0.004, 0.12]]), s * 0.18, -0.005, 0); put(new T.BoxGeometry(0.02, 0.1, 0.07), s * 0.45, 0.06, -0.01); }
  const n = parts.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; parts.forEach(g => { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
})();
const FD = [0, 1, 2].map(() => { const m = new T.InstancedMesh(PLG, mStd('#ffffff', { roughness: 0.6, metalness: 0, envMapIntensity: 0.6 }), 100); m.frustumCulled = false; for (let i = 0; i < 100; i++) m.setColorAt(i, new T.Color('#fff')); FIELD.add(m); return m; });
// Tafel hinter jedem Feld, unten der Farbstreifen der Bauart
const TAFM = mStd('#ffffff', { roughness: 0.75, metalness: 0, envMapIntensity: 0.5 }); themeHooks.push(d => { TAFM.color.set(d ? '#1a2b4a' : '#ffffff').convertSRGBToLinear(); });
const TAF = [0, 1, 2].map(() => { const g = group(FIELD), r = 0.5, w = 5.35, h = 5.45, s = new T.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); const m = mesh(new T.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 12 }), TAFM, g, [0, 0, -1.05]); m.castShadow = m.receiveShadow = true; const st = mStd('#ffffff', { roughness: 0.4 }); mesh(new T.BoxGeometry(2 * w - 1.2, 0.12, 0.06), st, g, [0, -h + 0.2, -0.76]); return { g, st }; });
const FORD = [0, 1, 2].map(j => { const r = AF.rng(41 + j), o = [...Array(100)].map((_, i) => i); for (let i = 99; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } const rank = []; o.forEach((c, i) => { rank[c] = i; }); return rank; });
const FJIT = (() => { const r = AF.rng(9); return [...Array(100)].map(() => [r() < 0.5 ? -1 : 1, r()]); })();
const FT = 7.5, fm4 = new T.Matrix4(), fq = new T.Quaternion(), fp = V(0, 0, 0), f1 = V(1, 1, 1), fz = V(0, 0, 1), fc = new T.Color(), fC = { n: lin('#64748b'), ok: lin('#12a34a'), bad: lin('#ea1f1f') };
let MY = null;                                            // eigenes Ergebnis: { W: {pct, rt, n}, R: … }
const fieldData = () => S.set === 'you' ? { n: 'You', src: MY && MY.W && MY.R ? `Your own test, ${MY.W.n} recoveries with each display` : 'Your own test', R: [['W', 'Moving horizon', MY && MY.W ? MY.W.pct : 0], ['R', 'Moving aircraft', MY && MY.R ? MY.R.pct : 0]] } : AF.STUDY[S.set];
const FGAP = 11.6, fieldX = (j, n) => (j - (n - 1) / 2) * FGAP;
function runField() {
  const D = fieldData().R, n = D.length, t = S.t % FT; FD.forEach((m, j) => { m.visible = TAF[j].g.visible = j < n; if (j >= n) return; TAF[j].g.position.x = fieldX(j, n); TAF[j].st.color.copy(lin(D[j][0] === 'W' ? KC.W : D[j][0] === 'R' ? KC.R : KC.felt)); m.position.set(fieldX(j, n), 0, 0); const bad = Math.round(D[j][2]), none = S.set === 'you' && !(MY && MY[D[j][0]]);
    for (let i = 0; i < 100; i++) { const [s, r] = FJIT[i], w = FORD[j][i] < bad, a = smooth(t, 0.3, 1.0), t0 = 1.5 + r * 0.7, u = smooth(t, t0, t0 + 1.3), out = smooth(t, FT - 0.8, FT - 0.1), b = s * (45 * a + (w ? 62 : -45) * u) * (1 - out), k = none ? 0 : smooth(t, t0, t0 + 0.35) * (1 - out);
      fq.setFromAxisAngle(fz, -b * DEG); fp.set((i % 10 - 4.5) * 1.0, (4.5 - Math.floor(i / 10)) * 1.02, 0); fm4.compose(fp, fq, f1); m.setMatrixAt(i, fm4); m.setColorAt(i, fc.copy(fC.n).lerp(w ? fC.bad : fC.ok, k)); }
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
}
