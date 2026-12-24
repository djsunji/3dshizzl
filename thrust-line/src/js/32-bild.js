// Zeichen im Bild: Schublinie, Schwerpunkt, Hebelarm, Momente um den Schwerpunkt, Kraft am Leitwerk, Strahl der Triebwerke und des
// Propellers. Dazu die Wegansicht mit Geisterbildern.
const SC = { ok: '#19b35b', up: '#ff9a1f', dn: '#3b9bff', line: '#ffd21f', arm: '#ff4d9a', tail: '#2fd08a', warn: '#ff3b47' };
const stateCol = h => h.w ? SC.warn : Math.abs(h.th - h.th0) > 12 ? SC.up : SC.ok;
const see = m => { m.depthTest = false; m.depthWrite = false; m.transparent = true; return m; };
// Strahl: offener Kegel, hinten durchsichtig, mit ziehenden Schlieren
const PLUME_FS = 'uniform float uA, uT; uniform vec3 uC0, uC1; varying vec2 vU; varying float vF; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0)), f.x), f.y); } void main(){ float x = vU.y, a = vU.x * 14.0; a = min(a, 14.0 - a); float s = 0.45 + 0.75 * n(vec2(a, x * 7.0 - uT * 3.0)) * n(vec2(a * 0.5 + 3.0, x * 16.0 - uT * 5.0) + 0.4); float al = uA * s * pow(1.0 - x, 1.25) * smoothstep(0.0, 0.04, x) * mix(0.35, 1.0, vF); gl_FragColor = vec4(mix(uC0, uC1, smoothstep(0.0, 0.55, x)), clamp(al, 0.0, 0.9)); }';
const PLUME_VS = 'varying vec2 vU; varying float vF; void main(){ vU = vec2(uv.x, 1.0 - uv.y); vec4 p = modelViewMatrix * vec4(position, 1.0); vec3 nn = normalize(normalMatrix * normal); vF = pow(abs(dot(nn, normalize(-p.xyz))), 1.6); gl_Position = projectionMatrix * p; }';
function plumeMesh(r0, r1, L, c0, c1) { const g = new T.CylinderGeometry(r0, r1, L, 36, 16, true); g.translate(0, -L / 2, 0); g.rotateZ(-Math.PI / 2); const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uA: { value: 0 }, uT: { value: 0 }, uC0: { value: new T.Color(c0) }, uC1: { value: new T.Color(c1) } }, vertexShader: PLUME_VS, fragmentShader: PLUME_FS, transparent: true, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 5; return m; }
// Wendel des Propellerstrahls: Linien mit wandernden Lichtpunkten, Deckkraft nach Schub
function washTubes() { const t = flowTubes(4, 1), m = t.material; m.uniforms.uB.value = 0.45; m.uniforms.uA = { value: 0 }; m.fragmentShader = m.fragmentShader.replace('uniform float uT;', 'uniform float uT; uniform float uA;').replace('vCol.a * a)', 'vCol.a * a * uA)'); return t; }

/* ---------- Ein Satz Zeichen je Flugzeug. Innen gilt: Flugzeuglänge = 44.5 (wie A321neo) ---------- */
const GFXN = 4, GFX = [];
class Gfx {
  constructor() {
    const g = this.g = group(scene); this.line = tubes(3.4, { depthTest: false }); this.arm = tubes(5.5, { depthTest: false }); this.arc = tubes(6, { depthTest: false }); this.arcE = tubes(5, { depthTest: false }); this.thr = arrow('#ffb300', 0.3); this.tail = arrow(SC.tail, 0.26); this.hd = this.cone(); this.hdE = this.cone();
    [this.thr, this.tail].forEach(a => { see(a.userData.mat); a.traverse(o => { o.renderOrder = 22; }); }); [this.line, this.arm, this.arc, this.arcE].forEach((m, i) => { m.renderOrder = 20 + i; }); g.add(this.line, this.arm, this.arc, this.arcE, this.thr, this.tail, this.hd, this.hdE);
    const k = canvasTex(64, 64), c = k.g; c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 30, 0, TAU); c.fill(); c.fillStyle = '#111'; for (const a of [0, Math.PI]) { c.beginPath(); c.moveTo(32, 32); c.arc(32, 32, 26, a, a + Math.PI / 2); c.fill(); } c.lineWidth = 4; c.strokeStyle = '#111'; c.beginPath(); c.arc(32, 32, 28, 0, TAU); c.stroke();
    this.cg = new T.Sprite(new T.SpriteMaterial({ map: k.t, depthTest: false })); this.cg.renderOrder = 25; g.add(this.cg); this.jets = {}; this.key = ''; this.kA = ''; this.dM = 0; this.tip = { thr: V(0, 0, 0), arm: V(0, 0, 0), arc: V(0, 0, 0), arcE: V(0, 0, 0), tail: V(0, 0, 0), cg: V(0, 0, 0), wash: V(0, 0, 0) }; g.visible = false;
  }
  cone() { const m = mesh(new T.ConeGeometry(0.75, 1.9, 18), see(new T.MeshBasicMaterial({ color: '#fff' }))); m.renderOrder = 24; return m; }
  jet(id) {
    if (this.jets[id]) return this.jets[id]; const G = GEOM[id], g = group(this.g), u = G.u, y = -AC[id].zT / u, L = []; g.position.set(G.x / u, y, 0);
    if (G.plume) for (const z of G.zs) { const m = plumeMesh(G.r / u, G.r * 2.3 / u, G.plume / u, '#ffb45a', '#e9f1fb'); m.position.z = z / u; g.add(m); L.push(m); }
    else { const R = G.R / u, W = G.wash / u, m = plumeMesh(R * 0.96, R * 0.8, W, '#8fd0ff', '#dff0ff'); g.add(m); L.push(m); const t = this.wash = washTubes(), P = []; for (let k = 0; k < 6; k++) { const p = []; for (let i = 0; i <= 60; i++) { const v = i / 60, a = k / 6 * TAU + v * 5.2, r = R * (0.93 - 0.17 * smooth(v, 0, 0.5)) * (k % 2 ? 1 : 0.62); p.push(V(-v * W, Math.sin(a) * r - v * v * 1.1 * (id === 'c172' ? 1 : 0), Math.cos(a) * r)); } P.push({ p, c: k % 2 ? '#0a6fd6' : '#2f9cf0', a: 1, a1: 0.8 }); } tubeGeo(P, t.geometry); const al = t.geometry.attributes.aL; for (let i = 0; i < al.count; i++) al.array[i] = Math.floor((i % (61 * SIDES)) / SIDES) / 60 * 5; al.needsUpdate = true; g.add(t); g.t = t; }
    g.L = L; return this.jets[id] = g;
  }
  // s Rechnung, par Gruppe des Flugzeugs, o: { arm, mom, jet, near }
  draw(s, par, o, now) {
    const g = this.g, id = s.id, G = GEOM[id], u = G.u, A = s.A, f = s.f, T1 = this.tip; g.visible = true; g.position.copy(par.position); g.quaternion.copy(par.quaternion); g.scale.setScalar(par.scale.x * u);
    const n = (f.noz || 0) * DEG, d = V(Math.cos(n), -Math.sin(n), 0), E = V(G.x / u, -A.zT / u, 0), F = E.clone().addScaledVector(d, -E.dot(d)), lv = clamp(s.thr / f.Tm, 0, 1), near = o.near, k = id + n.toFixed(3) + (near ? 1 : 0); this.arm.visible = this.line.visible = this.cg.visible = o.arm;
    if (o.arm && this.key !== k) { this.key = k; const L = near ? 15 : 27; tubeGeo([{ p: seg(F.clone().addScaledVector(d, -L), F.clone().addScaledVector(d, L), 2 * L), c: SC.line, a: 1, dash: near ? 14 : 22 }], this.line.geometry); const e = d.clone().multiplyScalar(near ? 0.32 : 0.5); tubeGeo([{ p: [V(0, 0, 0), F.clone().multiplyScalar(0.5), F], c: SC.arm, a: 1 }, { p: [F.clone().sub(e), F, F.clone().add(e)], c: SC.arm, a: 1 }], this.arm.geometry); }
    const gs = near ? 0.55 : 1; this.cg.scale.setScalar(near ? 1.15 : 1.9); T1.cg.set(0, 1.4 * gs, 0); T1.arm.copy(F).multiplyScalar(0.5).add(V(-0.9 * gs, 0, 0));
    // Schubpfeil an der Schublinie, vor dem Triebwerk
    const a0 = F.clone().addScaledVector(d, near ? 2.6 : id === 'c172' ? 21.5 : id === 'a321' ? 9.5 : 4), tl = (0.6 + lv * 8.5) * gs; this.thr.visible = o.arm && lv > 0.01; this.thr.scale.set(1, 1, 1); if (this.thr.visible) this.thr.set(a0, d, tl); T1.thr.copy(a0).addScaledVector(d, tl * 0.6).add(V(0, A.zT > 0 ? -1.5 * gs : 1.5 * gs, 0));
    // Momente: Änderung seit dem ausgetrimmten Zustand, als Bogen vor der Nase. Länge nach dem Ausschlag, den das Höhenruder dafür bräuchte
    const M0 = s.f0 || f, dM = f.MT + f.MS - M0.MT - M0.MS, eq = dM / f.B, dE = s.de - (s.de0 || 0) + ((s.tu - (s.tu0 === undefined ? s.tu : s.tu0)) / A.tau); this.dM = dM; this.eq = eq; this.dE = dE;
    this.bow(this.arc, this.hd, o.mom ? eq : 0, near ? 9 : 16.5, T1.arc, near); this.bow(this.arcE, this.hdE, o.mom && Math.abs(dE) > 0.25 ? dE : 0, near ? 7 : 12.5, T1.arcE, near, SC.tail);
    const te = o.mom && !near && Math.abs(dE) > 0.25, tx = V(G.tail[0] / u, G.tail[1] / u, G.tz / u * 0.5); this.tail.visible = te; if (te) { const l = clamp(1.2 + Math.abs(dE) * 1.2, 1.2, 9), up = dE < 0 ? 1 : -1; this.tail.set(tx.clone().add(V(0, up * 0.6, 0)), V(0, up, 0), l); T1.tail.copy(tx).add(V(0, up * (l + 1.6), 0)); }
    for (const q in this.jets) this.jets[q].visible = false; const J = this.jet(id); J.visible = o.jet; if (o.jet) { J.rotation.z = -n; const a = G.plume ? 0.06 + 0.85 * Math.pow(lv, 1.2) : clamp((lv - 0.05) * 0.55, 0, 0.5), t = (now * 0.001) % 1000; J.L.forEach(m => { m.material.uniforms.uA.value = a; m.material.uniforms.uT.value = t; m.scale.x = 0.35 + 0.65 * Math.sqrt(lv); }); if (J.t) { J.t.material.uniforms.uA.value = clamp(lv * 1.15 - 0.05, 0, 1); J.t.material.uniforms.uT.value = t * (0.8 + lv); } T1.wash.set((G.x - (G.wash || G.plume) * 0.45) / u, -A.zT / u + (G.R || G.r * 2) / u + 0.9, 0); }
    g.updateMatrixWorld(true); for (const q in T1) T1[q].applyMatrix4(g.matrixWorld);
  }
  bow(m, hd, e, R, tip, near, col) {
    const v = m.visible = hd.visible = Math.abs(e) > 0.12; if (!v) { m._k = ''; tip.set(R, 0, 0); return; } const w = clamp(12 + Math.abs(e) * 21, 14, 105) * DEG, s = e > 0 ? 1 : -1, c = col || (e > 0 ? SC.up : SC.dn), k = Math.round(w * 80) + '|' + s + '|' + R; const a1 = s * w * 0.62, a0 = -s * w * 0.38;
    if (m._k !== k) { m._k = k; tubeGeo([{ p: [...Array(37)].map((_, i) => { const a = lerp(a0, a1, i / 36); return V(Math.cos(a) * R, Math.sin(a) * R, 0); }), c, a: 0.25, a1: 1 }], m.geometry); }
    hd.material.color.copy(lin(c)); hd.scale.setScalar(near ? 0.6 : 1); hd.position.set(Math.cos(a1) * R, Math.sin(a1) * R, 0); hd.rotation.z = a1 + (s > 0 ? 0 : Math.PI); tip.set(Math.cos(a1) * R, Math.sin(a1) * R, 0).multiplyScalar(1 + 1.6 / R).add(V(0, s * (near ? 1.2 : 2.2), 0));
  }
}
const gfx = i => GFX[i] || (GFX[i] = new Gfx());

/* ---------- Spur der letzten Sekunden ---------- */
const trail = tubes(3.4); scene.add(trail);
function drawTrail(s, on) {
  const H = s.hist, pts = []; trail.visible = on; if (!on) return; for (let i = Math.max(0, H.length - 80); i < H.length; i += 2) { const p = H[i].p; pts.push(V(p[0] - s.pos[0], p[1] - s.pos[1], 0)); }
  if (pts.length > 2) { pts.pop(); pts.push(V(0, 0, 0)); } trail.visible = pts.length > 2; if (trail.visible) tubeGeo([{ p: pts, c: '#ff4fa3', a: 0, a1: 0.7 }], trail.geometry);
}

/* ---------- Wegansicht: der ganze Flug von der Seite ---------- */
// Lange, flache Schwingungen: Höhen überhöht gezeichnet
const vex = () => S.scn === 'tot' || S.mode === 'fly' && S.who === 'run' && S.run === 'long' ? 5 : 1;
const PATH = (() => {
  const G = group(scene), rib = tubes(4.6), aux = tubes(1.8); G.add(rib, aux); G.visible = false; let GH = null;
  const c = V(0, 3000, 0), box = { x0: 0, x1: 1, y0: 0, y1: 1 }, m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), col = new T.Color(); let t0 = -1e9, dist = 2500;
  const Yv = p => [p[0], y00() + (p[1] - y00()) * vex(), p[2]], y00 = () => cur().hist[0].p[1];
  const start = V(0, 0, 0), low = V(0, 0, 0), end = [0, 1, 2, 3].map(() => V(0, 0, 0));
  function bounds(dt) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const add = p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }; SIMS.forEach(s => { s.hist.forEach(h => add(Yv(h.p))); add(Yv(s.pos)); }); Object.assign(box, { x0, x1, y0, y1 }); const u = GEOM[cur().id].u;
    const k = dt ? 1 - Math.exp(-dt / 0.5) : 1, th = Math.tan(camera.fov * DEG / 2), w = Math.max(x1 - x0, 900 * u), h = Math.max(y1 - y0, 260 * u), d = Math.max(w * (isPhone() ? 0.62 : 0.95) / (th * camera.aspect), h * 0.95 / th) * (isPhone() ? 1.15 : 1.08); c.x += ((x0 + x1) / 2 - c.x) * k; c.y += ((y0 + y1) / 2 - c.y) * k; c.z = 0; const d1 = dist; dist += (d - dist) * k; return dist / d1;
  }
  return { G, c, start, low, end, bounds, get dist() { return dist; }, show(v) { G.visible = v; }, dirty() { t0 = -1e9; }, draw(now) {
    G.position.set(-c.x, -c.y, -c.z); if (now - t0 < 180) return; t0 = now; const id = cur().id, gh = ghostOf(id), one = SIMS.length === 1, L = [], A = []; let n = 0; if (GH !== gh) { if (GH) G.remove(GH); GH = gh; G.add(gh); }
    const k = dist * Math.tan(camera.fov * DEG / 2) * 2 * camera.aspect * (isPhone() ? 0.095 : 0.066) / GEOM[id].len, put_ = (R, p, cc) => { if (n >= GHOST_N) return; quatOf(R, q); m4.compose(V(p[0], p[1], p[2]), q, sc.setScalar(k)); gh.setMatrixAt(n, m4); gh.setColorAt(n, col.copy(lin(cc))); n++; };
    SIMS.forEach((s, i) => {
      const H = s.hist; if (H.length < 2) return; let run = [], cc = ''; H.forEach(h => { const cj = one ? stateCol(h) : TCOL[i], p = V(...Yv(h.p)); if (cj !== cc && run.length) { run.push(p); L.push({ p: run, c: cc, a: 0.95 }); run = []; } cc = cj; run.push(p); }); run.push(V(...Yv(s.pos))); if (run.length > 1) L.push({ p: run, c: cc, a: 0.95 });
      const T_ = H[H.length - 1].t - H[0].t, gap = Math.max(one ? 2 : 4, T_ / (one ? 9 : 5)); let nx = H[0].t; H.forEach(h => { if (h.t >= nx && H[H.length - 1].t - h.t > gap * 0.7) { put_(h.R, Yv(h.p), one ? stateCol(h) : TCOL[i]); if (one) A.push({ p: [V(...Yv(h.p)), V(h.p[0], box.y0 - (box.y1 - box.y0) * 0.06, h.p[2])], c: '#ffffff', a: 0.4 }); nx = h.t + gap; } });
      put_(s.R, Yv(s.pos), one ? stateCol(H[H.length - 1]) : TCOL[i]); end[i].set(...Yv(s.pos)).sub(c).add(V(0, k * GEOM[id].len * 0.24, 0));
    });
    const a = SIMS[0].hist[0].p, w = (box.x1 - box.x0) * 0.03; let lo = null; SIMS[0].hist.forEach(h => { if (!lo || h.p[1] < lo[1]) lo = h.p; }); if (lo) lo = Yv(lo); A.push({ p: seg(V(box.x0 - w, a[1], a[2]), V(box.x1 + w, a[1], a[2]), 20), c: '#ffffff', a: 0.75, dash: 46 }); if (one && lo && a[1] - lo[1] > 12) A.push({ p: seg(V(box.x0 - w, lo[1], lo[2]), V(box.x1 + w, lo[1], lo[2]), 20), c: '#ffd43b', a: 0.9, dash: 46 });
    start.set(a[0], a[1], a[2]).sub(c); if (lo) low.set(lo[0], lo[1], lo[2]).sub(c); gh.count = n; gh.instanceMatrix.needsUpdate = true; if (gh.instanceColor) gh.instanceColor.needsUpdate = true; tubeGeo(L, rib.geometry); tubeGeo(A, aux.geometry);
  } };
})();
