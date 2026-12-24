// Luftströmung um den Flügel aus den Wirbeln des Rechenkerns: Stromlinien (rot = langsam, hoher Druck; blau = schnell, tiefer Druck),
// Randwirbel, dazu der Auftrieb je Fläche als Farbe auf dem Flügel. Gerechnet wird nur, wenn sich Höhe, Lage oder Bauteile merklich ändern.
const AIRG = group(scene), FLOW = flowTubes(4.4, 1), LOAD = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.86, side: T.DoubleSide, toneMapped: false, fog: false, depthWrite: false })); FLOW.renderOrder = 5; LOAD.renderOrder = 3; FLOW.raycast = LOAD.raycast = () => {}; AIRG.add(FLOW, LOAD);
const FARB = ['#0b3fd6', '#3f8dff', '#eef4f8', '#ff8a2a', '#e01224'].map(c => new T.Color(c)), farbe = (u, out) => { u = clamp(u, 0, 1) * 4; const i = Math.min(3, Math.floor(u)); return out.copy(FARB[i]).lerp(FARB[i + 1], u - i); };
const airS = q => { const a = q || S.s, h = clamp(a.hw === undefined ? a.y : a.hw, 0.3, 400), g = h < 1 ? 0.25 : h < 6 ? 0.5 : h < 20 ? 2 : 20; return { h: Math.round(h / g) * g, al: Math.round(clamp(a.al, -4, 11) * 2) / 2, fl: Math.round(clamp(a.fl, 0, 1) * 4) * 5, tail: S.tail, plate: S.plate, de: Math.round(a.de / 2) * 2 }; };
let airK = '', airQ = null, flowK = '', loadK = '';
function airSolve(o) { const k = JSON.stringify(o); if (k !== airK) { airK = k; airQ = R.solve(o); } return airQ; }
// Geschwindigkeit (Anströmung = 1) am Punkt x, s, z des Rechennetzes
const _u = [0, 0, 0]; function wind(q, x, s, z) { _u[0] = 1; _u[1] = _u[2] = 0; for (let i = 0; i < q.P.length; i++) R.shoe(x, s, z, q.P[i].A, q.P[i].B, q.g[i], q.w, _u); return _u; }
// Anzeige 1: Farbe = Druck; 2: Farbe = Bewegung nach unten (blau) oder oben (rot); 3: wie 2, nur an den Flügelspitzen
function flowBuild(q, o, mode) {
  const L = [], c = new T.Color(), w = -o.h, st = COARSE ? 1.6 : 1.2;
  const line = (s, z, x0, x1, tag) => {
    const P = [], C = []; let x = x0, y = s, h = z; for (let i = 0; i < 170 && x < x1; i++) { const u = wind(q, x, y, h), vv = Math.hypot(u[0], u[1], u[2]), cp = 1 - vv * vv, d = x > 58 ? st * 2 : st; P.push(V(LUN.cg - x, h + o.h, y)); C.push(mode > 1 ? clamp(u[2] / Math.max(0.3, u[0]) * (mode === 3 ? 4.2 : 6.5), -1, 1) * 0.8 : cp * 1.5); const m = d / Math.max(0.35, vv), mx = x + u[0] * m / 2, my = y + u[1] * m / 2, mz = h + u[2] * m / 2, e = wind(q, mx, my, Math.max(w + 0.12, mz)); x += Math.max(0.2, e[0] * m); y += e[1] * m; h = Math.max(w + 0.15, h + e[2] * m); }
    // Farbe je Stück aus dem Druckbeiwert, Dauer eines Laufs aus der Länge
    for (let i = 0; i < P.length - 1; i += 5) { const S_ = P.slice(i, Math.min(P.length, i + 6)); if (S_.length < 2) break; let m = 0; for (let k = i; k < Math.min(C.length, i + 6); k++) m += C[k] / Math.min(6, C.length - i); farbe(0.5 + clamp(m, -0.8, 0.8) * 0.62, c); L.push({ p: S_, c: '#' + c.getHexString(), a: tag * (1 - 0.7 * sstep(80, x1, LUN.cg - S_[0].x)), n0: i }); }
  };
  const zu = (s, u) => lerp(Math.max(w, -5), 2.2, u), X1 = 128;
  if (mode === 3) for (const sd of [1, -1]) for (const s of [18, 19.4, 20.6, 21.5, 22.3, 23.2, 24.6]) for (const z of [0.7, 2.2, 3.7, 5.6]) line(sd * s, Math.max(w + 0.3, z), 18, X1, 0.95);
  else for (const sd of [1, -1]) { for (const s of [5, 8.5, 12, 15.5, 19]) { for (const u of [0.3, 0.75]) line(sd * s, zu(s, u), 12, X1, 0.95); line(sd * s, 5.4, 12, X1, 0.8); line(sd * s, 8.2, 20, X1, 0.55); } for (const s of [21.4, 22.6, 24.5]) for (const z of [1.2, 3.6]) line(sd * s, Math.max(w + 0.3, z), 16, X1 + 20, 0.95); }
  // Strichlage der Lichtpunkte über die Stücke hinweg fortlaufend
  const g = tubeGeo(L, FLOW.geometry), al = g.attributes.aL.array; let v = 0; for (const l of L) { let d = l.n0 * st; for (let i = 0; i < l.p.length; i++) { if (i) d += l.p[i].distanceTo(l.p[i - 1]); for (let k = 0; k < SIDES; k++) al[v++] = d / 21; } } g.attributes.aL.needsUpdate = true;
}
function loadBuild(q) {
  const P = [], C = [], I = [], c = new T.Color(), c2 = new T.Color(); q.P.forEach((p, i) => { if (p.kind !== 'w') return; const lx = p.te[0], rx = p.te[1], f = (e, t) => [t[0] - (t[0] - e[0]) * 4 / 3, t[1], t[2] - (t[2] - e[2]) * 4 / 3], K = [f(p.A, lx), f(p.B, rx), rx, lx]; const u = clamp(q.cp[i] / 1.25, 0, 1); c.copy(FARB[2]).lerp(FARB[3], clamp(u * 2, 0, 1)); if (u > 0.5) c.lerp(FARB[4], (u - 0.5) * 2); for (const sd of [1, -1]) { const b = P.length / 3; for (const k of K) { c2.copy(c).convertSRGBToLinear(); P.push(LUN.cg - k[0], k[2] + q.h + 1.05, sd * k[1]); C.push(c2.r, c2.g, c2.b); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); } });
  LOAD.geometry.dispose(); const g = LOAD.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
}
function airStep(t) {
  FLOW.visible = !!S.flow && S.s.V > 25; LOAD.visible = !!S.press && S.s.V > 25; if (!FLOW.visible && !LOAD.visible) return; const o = airS(), k = JSON.stringify(o), fk = S.flow + k;
  if (FLOW.visible && flowK !== fk) { flowK = fk; flowBuild(airSolve(o), o, +S.flow); } if (LOAD.visible && loadK !== k) { loadK = k; loadBuild(airSolve(o)); }
  const s = S.s; AIRG.position.y = s.y - o.h; AIRG.rotation.y = -(s.psi || 0); FLOW.material.uniforms.uT.value = t; FLOW.material.uniforms.uSp.value = 0.35 + s.V / 125 * 0.75;
}
