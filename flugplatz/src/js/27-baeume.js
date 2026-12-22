// Wald in zwei Stufen. Fern: einfache Bäume im Schutzbereich und unter dem Visual Approach, fest verteilt. Nah (rund 1.4 km um die
// Kamera): dichter Wald aus feineren Bäumen, Zelle um Zelle nachgeladen; dort verschwinden die einfachen. Dichte aus land().
const TREES = (() => {
  const coarse = COARSE, MAX = coarse ? 30000 : 90000, R = rnd(77), G = 0.2, nG = Math.ceil(TER.L / G), X0 = TER.cx - TER.L / 2, Z0 = TER.cz - TER.L / 2;
  const nearVill = (x, z) => VILLAGES.some(v => Math.hypot(x - v.x, z - v.z) < v.s * 0.4);
  // frei von Bäumen: Flugplatz, See und überall, wo ein 24 m hoher Baum in eine Hindernisfläche ragte (ausser auf dem Kapellhügel)
  const frei = (x, z) => (Math.abs(x) < 2.6 && Math.abs(z) < 0.52) || lakeE(x, z) < 1.06 || (Math.abs(z) < 0.9 && Math.abs(x) < 3.6 && treeLim(x, z) < 26);
  const treeLim = (x, z) => { const L = olsAt(x * 1000, z * 1000, BASE)[0]; return L ? L.h - (hAt(x, z) - THR_EL) * 1000 : 999; };
  const busch = new Map(), one = (x, z, h, dec) => { if (frei(x, z)) return; const k = Math.floor((z - Z0) / G) * nG + Math.floor((x - X0) / G), y = hAt(x, z) - 0.001, t = [x, y, z, h, R(), dec]; if (!busch.has(k)) busch.set(k, []); busch.get(k).push(t); (dec ? decL : con).push(t); };
  const con = [], decL = [];
  // Laub oder Nadel: gruppenweise, unten mehr Laub
  const laub = (x, z, h, r) => r < 0.72 * (1 - sstep(0.6, 1.0, h)) * sstep(0.3, 0.55, vnoise(x * 1.7 + 9, z * 1.7)) + 0.12 * (1 - sstep(0.9, 1.2, h));
  const cells = []; for (let j = 0; j < nG; j++) for (let i = 0; i < nG; i++) { const x = X0 + (i + 0.5) * G, z = Z0 + (j + 0.5) * G; if (rwyDist(x, z) < 9.8 || (x > 0 && x < 14 && Math.abs(z) < 12)) cells.push(j * nG + i); }
  for (let tries = 0; tries < MAX * 6 && con.length + decL.length < MAX; tries++) {
    const c = cells[(R() * cells.length) | 0], x = X0 + (c % nG + R()) * G, z = Z0 + (Math.floor(c / nG) + R()) * G, L = land(x, z), f = L.forest * (1 - L.rock) * (1 - L.snow);
    if (R() > f * 1.15 || nearVill(x, z) || frei(x, z)) continue;
    const r = R(); (laub(x, z, L.h, r) ? decL : con).push([x, L.h - 0.002, z, (0.02 + R() * 0.014) * (1 - 0.35 * sstep(1.4, 1.9, L.h)), R()]);
  }
  // Ufergehölz, Bäume in den Dörfern und an den Höfen, Alleen, einzelne Bäume im Feld
  for (const r of RIVERS) for (let i = 2; i < r.p.length - 2; i++) { const p = r.p[i], q = r.p[i + 1]; if (Math.abs(p[0]) > 14 || Math.abs(p[1]) > 14) continue; const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L, nz = (q[0] - p[0]) / L; for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { if (R() < (vnoise(i * 0.09, s * 7) > 0.42 ? 0.2 : 0.85)) continue; const o = s * (r.w + 0.008 + R() * 0.022); one(p[0] + nx * o, p[1] + nz * o, 0.011 + R() * 0.011, 1); } }
  for (const v of VILLAGES) for (let k = 0; k < 170 * v.s; k++) { const a = R() * TAU, d = v.s * 0.55 * Math.sqrt(R()), x = v.x + Math.cos(a) * d, z = v.z + Math.sin(a) * d; if (d < 0.03 || v.houses.some(h => (h[0] - x) ** 2 + (h[1] - z) ** 2 < 0.00012)) continue; one(x, z, 0.008 + R() * 0.009, R() < 0.88 ? 1 : 0); }
  for (const f of FARMS) for (let k = 0; k < 7; k++) { const a = R() * TAU, d = 0.025 + R() * 0.035; one(f[0] + Math.cos(a) * d, f[1] + Math.sin(a) * d, 0.009 + R() * 0.009, 1); }
  ROADS.slice(0, 15).forEach((r, n) => { if (n % 3 === 0) for (let i = 4; i < r.p.length - 4; i++) { const p = r.p[i], q = r.p[i + 1]; if (Math.abs(p[0]) > 12 || Math.abs(p[1]) > 14 || vnoise(i * 0.05, n) < 0.45) continue; const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; one(p[0] - (q[1] - p[1]) / L * 0.011, p[1] + (q[0] - p[0]) / L * 0.011, 0.011 + R() * 0.006, 1); } });
  for (let k = 0; k < 3200; k++) { const x = -9 + R() * 26, z = 4 - R() * 21; if (hAt(x, z) < 0.5) one(x, z, 0.009 + R() * 0.01, 1); }
  // Formen (Höhe 1): Farbe je Punkt, unten dunkler; Laubkronen mit weichen Normalen
  const paint = (g, f) => { const P = g.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const v = f(P.getX(i), P.getY(i), P.getZ(i)); c[i * 3] = v[0]; c[i * 3 + 1] = v[1]; c[i * 3 + 2] = v[2]; } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
  const soft = (g, cy, m) => { const P = g.attributes.position, N = g.attributes.normal, n = V(0, 0, 0), q = V(0, 0, 0); for (let i = 0; i < P.count; i++) { q.set(P.getX(i), (P.getY(i) - cy) * 1.1 + 0.05, P.getZ(i)).normalize(); n.set(N.getX(i), N.getY(i), N.getZ(i)).lerp(q, m).normalize(); N.setXYZ(i, n.x, n.y, n.z); } return g; };
  const dent = (g, a, f) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + a * (vnoise(x * f + 40 + y * 3, z * f + 40 - y * 5) - 0.5) * 2; P.setXYZ(i, x * k, y * k, z * k); } return g; };
  const kegel = (n, seg, jag) => { const G = []; for (let k = 0; k < n; k++) { const u = k / n, r = 0.27 * (1 - u * 0.78), h = 0.92 / n * 1.75, g = new T.ConeGeometry(r, h, seg, 1, true); if (jag) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < 0) { const a = Math.atan2(P.getZ(i), P.getX(i)), j = Math.abs(Math.cos(a * seg / 2 + k)) < 0.5 ? 0.78 : 1.08; P.setX(i, P.getX(i) * j); P.setZ(i, P.getZ(i) * j); } } g.rotateY(k * 0.7); g.translate(0, 0.08 + 0.92 * u * 0.9 + h / 2, 0); G.push(g); } return paint(soft(mergeGeo(G), 0.2, 0.35), (x, y, z) => { const q = Math.min(1, 0.42 + 0.35 * y + 1.4 * Math.hypot(x, z)); return [q, q, q]; }); };
  const laubk = (det, trunk) => { const a = dent(new T.IcosahedronGeometry(0.4, det), 0.32, 3.4); a.scale(1, 1.02, 1); a.translate(0, 0.54, 0); const G = [a]; if (trunk) { const b = new T.CylinderGeometry(0.03, 0.045, 0.25, 5, 1, true); b.translate(0, 0.1, 0); G.push(b); } return paint(soft(mergeGeo(G), 0.6, 0.7), (x, y) => { if (trunk && Math.hypot(x, 0) < 0.05 && y < 0.24) return [0.6, 0.45, 0.35]; const lo = trunk ? 0.42 : 0.62, q = lo + (1 - lo) * sstep(0.15, 0.85, y); return [q, q, q]; }); };
  const COL = [['#2f4d2b', '#4a6b36'], ['#46682f', '#74903f']], FERN = [['#33522d', '#46683a'], ['#46682f', '#64863c']], cA = new T.Color(), cB = new T.Color(), m4 = new T.Matrix4(), q4 = new T.Quaternion(), sc = V(1, 1, 1), UP = V(0, 1, 0), ps = V(0, 0, 0);
  const U = { uC: { value: new T.Vector3() }, uR: { value: 0 }, uEx: EX.u };
  const mat = fein => { const m = new T.MeshLambertMaterial({ vertexColors: true, side: fein ? T.DoubleSide : T.FrontSide });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uC; uniform float uR; uniform float uEx;').replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed.y /= uEx;\n  { float d = length(instanceMatrix[3].xz - uC.xz); ${fein ? 'transformed *= 1.0 - smoothstep(uR * 0.86, uR * 0.98, d);' : 'transformed *= smoothstep(uR * 0.88, uR, d);'} }`); };
    m.customProgramCacheKey = () => 'baum' + fein; themeHooks.push(d => m.color.set(d ? '#7a8594' : '#ffffff')); return m; };
  const setT = (m, i, t, dec) => { q4.setFromAxisAngle(UP, t[4] * TAU); const C = fein => fein ? COL[dec] : FERN[dec], w = t[3] * (0.85 + 0.35 * t[4]) * (dec ? 1.1 : 1); sc.set(w, t[3], w); m4.compose(ps.set(t[0], t[1], t[2]), q4, sc); m.setMatrixAt(i, m4); m.setColorAt(i, cA.set(C(m.userData.f)[0]).lerp(cB.set(C(m.userData.f)[1]), (t[4] * 13.7) % 1)); };
  const mk = (geo, n, fein) => { const m = new T.InstancedMesh(geo, mat(fein), Math.max(1, n)); m.userData.f = fein; m.raycast = () => {}; m.frustumCulled = false; ENV.add(m); return m; };
  const F = [mk(kegel(2, 6, false), con.length, 0), mk(laubk(0, false), decL.length, 0)]; [con, decL].forEach((L, d) => L.forEach((t, i) => setT(F[d], i, t, d)));
  // Nahbereich
  const RAD = coarse ? 0.85 : 1.4, CAP = coarse ? 9500 : 24000, N = [mk(kegel(4, 8, true), CAP, 1), mk(laubk(1, true), CAP, 1)], cache = new Map(); N[0].count = N[1].count = 0;
  N.forEach((m, d) => { m.setColorAt(0, cA.set('#fff')); m.instanceMatrix.setUsage(T.DynamicDrawUsage); });
  function cell(k) {
    let L = cache.get(k); if (L) return L; L = []; const i = k % nG, j = Math.floor(k / nG), n = 11, s = G / n;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const h1 = hsh(i * n + a, j * n + b), h2 = hsh(j * n + b + 5000, i * n + a), h3 = hsh(i * n + a - 900, j * n + b + 77), x = X0 + i * G + (a + h1) * s, z = Z0 + j * G + (b + h2) * s, g = land(x, z), f = g.forest * (1 - g.rock) * (1 - g.snow); if (f < 0.4 + 0.3 * h3 || frei(x, z) || nearVill(x, z)) continue; L.push([x, g.h - 0.0015, z, (0.019 + 0.013 * h3) * (1 - 0.35 * sstep(1.4, 1.9, g.h)), hsh(a + i * 31, b + j * 17), laub(x, z, g.h, h2) ? 1 : 0]); }
    for (const t of busch.get(k) || []) L.push(t); if (cache.size > 1500) cache.clear(); cache.set(k, L); return L;
  }
  let key = '', todo = [], want = [];
  function step(cam, all) {
    const cx = cam.x, cz = cam.z, on = cam.y - hW(cx, cz) < 1.6 && EX.k < 1.5 && cx > X0 + 2 && cx < X0 + TER.L - 2 && cz > Z0 + 2 && cz < Z0 + TER.L - 2;
    N[0].visible = N[1].visible = on; if (!on) { U.uR.value = 0; key = ''; return; }
    const ci = Math.floor((cx - X0) / G), cj = Math.floor((cz - Z0) / G), k = ci + '|' + cj;
    if (k !== key) { key = k; want = []; const r = Math.ceil(RAD / G); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) * G < RAD + 0.1) want.push([Math.hypot(i, j), (cj + j) * nG + ci + i]); want.sort((a, b) => a[0] - b[0]); todo = want.filter(w => !cache.has(w[1])); todo.dirty = true; }
    if (!todo.dirty) { U.uC.value.copy(cam); return; }
    const t0 = performance.now(); while (todo.length && (all || performance.now() - t0 < 5)) cell(todo.shift()[1]);
    if (todo.length) { U.uC.value.copy(cam); return; }
    todo.dirty = false; const n = [0, 0]; for (const w of want) for (const t of cell(w[1])) { const d = t[5]; if (n[d] < CAP) setT(N[d], n[d]++, t, d); }
    N.forEach((m, d) => { m.count = n[d]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); U.uC.value.copy(cam); U.uR.value = RAD;
  }
  return { step, N, F };
})();
