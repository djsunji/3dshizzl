// Was im Bild erklärt: die F-22, das befohlene Ruder als Schatten, Ziellinie und Flugzeugachse mit dem Winkel dazwischen,
// der Pfeil des Sticks und die Bildfolge.
/* ---------- F-22A (Drehpunkt am Boden zwischen den Haupträdern) ---------- */
const B22 = new T.Group(); craft.add(B22); B22.visible = false; let F22 = null;
function build22() {
  if (F22 || !window.makeF22) return; const M = window.makeF22(T, { srgb: true, low: phone() }), p = V(0, 0, 0), q = []; M.gear(1); M.ROOT.updateMatrixWorld(true);
  M.ROOT.traverse(o => { if (!o.isMesh || !o.visible) return; const a = o.geometry.attributes.position, n = Math.max(1, Math.floor(a.count / 6000)); for (let i = 0; i < a.count; i += n) { p.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); if (Math.abs(p.z) > 1 && Math.abs(p.z) < 2.6 && p.x < 2 && p.x > -5) q.push([p.x, p.y]); } });
  const y = q.reduce((m, r) => Math.min(m, r[1]), 9), w = q.filter(r => r[1] < y + 0.06), x = w.reduce((s, r) => s + r[0], 0) / Math.max(1, w.length); M.ROOT.position.set(-x, -y, 0); M.ROOT.traverse(o => { if (o.isMesh) o.castShadow = true; }); B22.add(M.ROOT); F22 = M; F22.gx = x; F22.gy = y; F22.gk = 1;
}
const is22 = () => S.scene === 'run' && RUN && RUN.ac === 'f22';
const CY = () => is22() ? 1.7 : 3.9, LEN = () => is22() ? { nose: 11, tip: 6.8, k: 0.5 } : { nose: 23, tip: 17.6, k: 1 };
// Ruder stellen: d Höhenruder, a Querruder (ziehen und rechts positiv)
function pose22(d, a, gear) { if (F22.gk !== gear) { F22.gear(gear); F22.gk = gear; } const s = -d * 22, f = gear > 0.5 ? 20 : 4; F22.surfaces({ stab: [s, s], ail: [a * 20, -a * 20], lef: 8, fla: [f, f] }); }

// Höhenruder der A321 mit vollem Weg (setAc nimmt nur 70 % davon)
const elv = d => (d - 0.1) / 0.7;

/* ---------- Befohlenes Ruder als orange Hülle ---------- */
const ghM = new T.MeshBasicMaterial({ color: new T.Color('#ff7a00').convertSRGBToLinear(), transparent: true, opacity: 0.62, depthWrite: false, side: T.DoubleSide, toneMapped: false }), ghN = ghM.clone(), GHO = { a321: [], f22: [] }; ghN.depthTest = false; ghN.opacity = 0.55;   // an der A321 auch durch das Ruder hindurch zu sehen
function mkGhost(list, src) { const g = src.clone(true); g.traverse(o => { if (o.isMesh) { o.material = list === GHO.a321 ? ghN : ghM; o.castShadow = false; o.renderOrder = 15; } }); src.parent.add(g); list.push({ src, g }); }
function ghosts(on, cd) {
  const f = is22(), L = GHO[f ? 'f22' : 'a321']; if (!L.length) { if (!on) return; if (!f && A321) for (const p of A321.ANIM.elev) mkGhost(L, p.g); if (f) for (const n of STAB22()) mkGhost(L, n); }
  for (const q of GHO.a321) q.g.visible = on && !f; for (const q of GHO.f22) q.g.visible = on && f; if (!on) return;
  if (f) pose22(cd, cur.da, cur.gear); else setAc(Object.assign({}, cur, { sy: elv(cd), sx: cur.da })); for (const q of L) { q.g.position.copy(q.src.position); q.g.quaternion.copy(q.src.quaternion); q.g.scale.copy(q.src.scale); }
}
// Drehteile der Höhenleitwerke der F-22: Knoten, die sich mit dem Ruder bewegen
function STAB22() { const a = [], q0 = new Map(), r = F22.ROOT; F22.surfaces({ stab: [0, 0] }); r.traverse(o => q0.set(o, o.quaternion.clone())); F22.surfaces({ stab: [15, 15] }); r.traverse(o => { if (q0.get(o).angleTo(o.quaternion) > 0.01 && !a.some(p => { let n = o; while (n) { if (n === p) return true; n = n.parent; } return false; })) a.push(o); }); return a; }

/* ---------- Ziellinie (grün), Flugzeugachse (blau), Winkel dazwischen, Pfeil des Sticks (orange) ---------- */
const LG = new T.Group(); LG.rotation.order = 'YZX'; scene.add(LG); const LA = new T.Group(); craft.add(LA);
const along = (a, b, n, ax) => [...Array(n + 1)].map((_, i) => { const v = lerp(a, b, i / n); return ax === 'x' ? V(v, 0, 0) : V(0, 0, v); });
function lineSet(ax, k) {   // k 1 A321, 0,5 F-22
  const A = tubes(4), G = tubes(4), s = [], r = ax === 'x' ? [25 * k, 44 * k] : [19 * k, 32 * k], blue = [{ p: along(r[0], r[1], 12, ax), c: C.own }], sd = ax === 'x' ? [1] : [1, -1]; if (sd.length > 1) blue.push({ p: along(-r[0], -r[1], 12, ax), c: C.own });
  for (const d of sd) for (let i = 0; i < 9; i++) { const a = lerp(r[0] - 1, r[1] + 3 * k, i / 9), l = (r[1] - r[0]) / 16; s.push({ p: along(d * a, d * (a + l), 3, ax), c: '#22c55e' }); }
  for (const m of [A, G]) { m.renderOrder = 28; m.material.depthTest = false; } tubeGeo(blue, A.geometry); tubeGeo(s, G.geometry); LA.add(A); LG.add(G); return { A, G, r, sd };
}
const LSET = { x1: lineSet('x', 1), z1: lineSet('z', 1), x2: lineSet('x', 0.5) };
const wedgeM = new T.MeshBasicMaterial({ color: new T.Color('#ffd23f').convertSRGBToLinear(), transparent: true, opacity: 0.45, depthWrite: false, depthTest: false, side: T.DoubleSide, toneMapped: false }), wedge = new T.Mesh(new T.BufferGeometry(), wedgeM); wedge.renderOrder = 27; wedge.frustumCulled = false; { const g = wedge.geometry; g.setAttribute('position', new T.BufferAttribute(new Float32Array(3 * 2 * 26), 3)); const I = []; for (let s = 0; s < 2; s++) for (let i = 0; i < 12; i++) { const o = s * 26 + i * 2; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } g.setIndex(I); }
const WG = new T.Group(); WG.rotation.order = 'YZX'; scene.add(WG); WG.add(wedge);
const arM = new T.MeshBasicMaterial({ color: new T.Color(C.st).convertSRGBToLinear(), depthTest: false, transparent: true, toneMapped: false }), arW = new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, toneMapped: false });
function mkArrow() { const g = new T.Group(), a = [[arW, 1.25, 29], [arM, 1, 30]].map(([m, f, ro]) => { const s = new T.Mesh(new T.CylinderGeometry(0.42 * f, 0.42 * f, 1, 14), m), h = new T.Mesh(new T.ConeGeometry(1.25 * f, 2.6 * f, 20), m); s.renderOrder = h.renderOrder = ro; g.add(s, h); return { s, h, f }; }); craft.add(g); g.set = (v, k) => { const l = Math.abs(v) * 10; g.visible = l > 0.5; if (!g.visible) return; g.scale.set(k, k * (v < 0 ? -1 : 1), k); for (const q of a) { q.s.scale.y = l; q.s.position.y = l / 2; q.h.position.y = l + 1.1; } g.top = l + 3; }; return g; }
const ARR = [mkArrow(), mkArrow()];
// Marken im Blick aus dem Cockpit: grüner Balken am Ziel, blaues W auf der Flugzeugachse
const PV = { t: tubes(4), w: tubes(4), g: new T.Group(), b: new T.Group() }; PV.g.rotation.order = PV.b.rotation.order = 'YZX'; { const D = 260, sg = (a, b) => [...Array(9)].map((_, i) => V(D, lerp(a[1], b[1], i / 8), lerp(a[0], b[0], i / 8))); tubeGeo([{ p: sg([-46, 0], [-12, 0]), c: '#22c55e' }, { p: sg([12, 0], [46, 0]), c: '#22c55e' }], PV.t.geometry); tubeGeo([{ p: sg([-10, 0], [-5, 0]), c: C.own }, { p: sg([-5, 0], [-2.5, -4]), c: C.own }, { p: sg([-2.5, -4], [0, 0]), c: C.own }, { p: sg([0, 0], [2.5, -4]), c: C.own }, { p: sg([2.5, -4], [5, 0]), c: C.own }, { p: sg([5, 0], [10, 0]), c: C.own }], PV.w.geometry); for (const m of [PV.t, PV.w]) { m.renderOrder = 28; m.material.depthTest = false; } PV.g.add(PV.t); PV.b.add(PV.w); scene.add(PV.g, PV.b); }
const axisRoll = () => S.scene === 'fly' ? S.fly === 'roll' : RUN && RUN.A === 'ph';
const _c = V(0, 0, 0);
function lines() {
  const f = is22(), roll = axisRoll(), seq = S.view === 'seq', pil = S.view === 'pilot', on = !seq && !pil && !cur.gnd && S.view !== 'tail' && cur.tg !== null, set = roll ? 'z1' : f ? 'x2' : 'x1', cy = CY(), k = LEN().k;
  for (const n in LSET) { LSET[n].A.visible = LSET[n].G.visible = on && n === set; } LA.position.set(0, cy, 0); _c.set(0, cy, 0); craft.localToWorld(_c); LG.position.copy(_c); LG.rotation.set(roll ? cur.tp : cur.ph, -cur.psi, roll ? cur.th : cur.tg); wedge.visible = on;
  if (on) { WG.position.copy(_c); WG.rotation.set(roll ? 0 : cur.ph, -cur.psi, roll ? cur.th : 0); const P = wedge.geometry.attributes.position, L = LSET[set], a0 = roll ? cur.tp : cur.tg, a1 = roll ? cur.ph : cur.th; for (let s = 0; s < 2; s++) for (let i = 0; i <= 12; i++) { const a = lerp(a0, a1, i / 12), d = roll ? (s ? -1 : 1) : s ? 0 : 1; for (let j = 0; j < 2; j++) { const r = L.r[j ? 1 : 0] * d, o = (s * 26 + i * 2 + j); if (roll) P.setXYZ(o, 0, -Math.sin(a) * r, Math.cos(a) * r); else P.setXYZ(o, Math.cos(a) * r, Math.sin(a) * r, 0); } } P.needsUpdate = true; }
  const as = !seq && !pil && S.view !== 'tail' && !cur.gnd; if (!as) { ARR[0].visible = ARR[1].visible = false; } else if (roll) { ARR[0].position.set(-3.5, cy + 1, 17); ARR[1].position.set(-3.5, cy + 1, -17); ARR[0].set(-cur.sx, k); ARR[1].set(cur.sx, k); } else { ARR[0].position.set(LEN().nose * 0.93, cy, 0); ARR[0].set(cur.sy, k); ARR[1].visible = false; }
  PV.g.visible = PV.b.visible = pil && !cur.gnd; if (pil) { const c = acPt(LEN().nose * 0.85, cy + 0.8, 0); PV.g.position.copy(c); PV.b.position.copy(c); PV.g.rotation.set(roll ? cur.tp : 0, -cur.psi, roll ? cur.th : cur.tg); PV.b.rotation.set(cur.ph, -cur.psi, cur.th); }
}

/* ---------- Bildfolge: sieben Bilder (am Handy fünf) bei den grössten Ausschlägen des Sticks ---------- */
const SEQ = { g: new T.Group(), L: [], mid: 0, wide: 300, y: 0, tex: {}, run: null, ok: false }; scene.add(SEQ.g); SEQ.g.visible = false; const SQ = { n: phone() ? 5 : 7 };
const SQD = { side: { w: 54, h: 20, d: 50 }, rear: { w: 42, h: 18, d: 45 }, s22: { w: 24, h: 9, d: 24 } };
function seqTex(kind) {
  if (SEQ.tex[kind]) return SEQ.tex[kind]; const q = SQD[kind], f = kind === 's22', b = f ? B22 : body, rt = new T.WebGLRenderTarget(1024, Math.round(1024 * q.h / q.w), { encoding: T.sRGBEncoding, samples: 4 }), sc = new T.Scene(), cam = new T.OrthographicCamera(-q.w / 2, q.w / 2, q.h / 2, -q.h / 2, 1, 200), par = b.parent, vis = b.visible, cy = f ? 1.7 : 5.5;
  sc.environment = scene.environment; sc.add(new T.HemisphereLight(0xdfeaff, 0x6d7a58, 0.9)); const l = new T.DirectionalLight(0xfff2dd, 2); l.position.copy(kind === 'rear' ? V(-0.75, 0.7, 0.3) : V(0.3, 0.7, 0.75)); sc.add(l); ghosts(false); if (f) pose22(0, 0, 0); else setAc(Object.assign({}, cur, { sy: 0, sx: 0, gear: kind === 'rear' ? 1 : 0, conf: kind === 'rear' ? 5 : 0, spo: 0, cL: 0, cR: 0, cN: 0 })); const sp = ACL.map(c => c.visible); ACL.forEach(c => { c.visible = false; });
  b.visible = true; sc.add(b); if (kind === 'rear') { cam.position.set(-100, cy, 0); cam.lookAt(0, cy, 0); } else cam.position.set(0, cy, 100); const cc = renderer.getClearColor(new T.Color()).clone(), ca = renderer.getClearAlpha(); renderer.setClearColor(0, 0); renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = true; renderer.setClearColor(cc, ca);
  par.add(b); b.visible = vis; ACL.forEach((c, i) => { c.visible = sp[i]; }); rt.texture.generateMipmaps = false; return (SEQ.tex[kind] = rt.texture);
}
// Zeitpunkte: die Umkehrpunkte des Sticks; ohne Schwingung gleichmässig ab der Störung
function seqTimes(R) {
  const k = R.A === 'ph' ? 'sx' : 'sy', L = R.tr.filter(o => o.t > LW.TG && !o.gnd), E = []; for (let i = 4; i < L.length - 4; i++) { const v = L[i][k]; if (Math.abs(v) < 0.12) continue; let m = true; for (let j = 1; j <= 4; j++) if (Math.abs(L[i - j][k]) > Math.abs(v) || Math.abs(L[i + j][k]) > Math.abs(v)) m = false; if (!m) continue; const e = E[E.length - 1]; if (e && e.v * v > 0) { if (Math.abs(v) >= Math.abs(e.v) - 1e-6 && L[i].t - e.t1 > 0.1) { if (Math.abs(v) > Math.abs(e.v)) e.t = L[i].t; else e.t = (e.t0 + L[i].t) / 2; e.v = v; } e.t1 = L[i].t; } else E.push({ t: L[i].t, t0: L[i].t, t1: L[i].t, v }); }
  if (R.pio && E.length >= SQ.n) { let i = E.findIndex(e => e.t > R.pio - 1.4); i = clamp(i, 0, E.length - SQ.n); return E.slice(i, i + SQ.n).map(e => e.t); } const t0 = LW.TG + 0.3; return [...Array(SQ.n)].map((_, i) => t0 + i * 0.95);
}
function seqBuild(R) {
  if (!R || SEQ.run === R) return; SEQ.run = R; const kind = R.ac === 'f22' ? 's22' : R.A === 'ph' ? 'rear' : 'side', q = SQD[kind], tx = seqTex(kind); while (SEQ.L.length) { const m = SEQ.L.pop().m; SEQ.g.remove(m); m.geometry.dispose(); m.material.dispose(); }
  const ts = seqTimes(R), O = ts.map(t => LW.at(R.tr, t)), geo = new T.PlaneGeometry(q.w, q.h); SEQ.kind = kind; SEQ.mid = O[(SQ.n - 1) / 2].x; SEQ.wide = SQ.n * q.d + 8; const h0 = O.reduce((s, o) => s + o.h, 0) / SQ.n; SEQ.y = h0; const cy = kind === 's22' ? 1.7 : 5.5;
  O.forEach((o, i) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })), x = SEQ.mid + (i - (SQ.n - 1) / 2) * q.d; m.position.set(x, o.h + cy, 0); m.rotation.z = kind === 'rear' ? -o.ph : o.th; m.renderOrder = 9 + i; SEQ.g.add(m); SEQ.L.push({ m, t: ts[i], o, x }); });
}
function seq(on, t) { SEQ.g.visible = on; if (!on) return; seqBuild(RUN); for (const q of SEQ.L) q.m.material.opacity = t >= q.t - 0.02 ? 1 : 0.32; }
