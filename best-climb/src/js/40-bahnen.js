// Flugzeuge und ihre Bahnen: bis zu drei Cessnas oder A321neo, Linie, Vorhang mit einer Marke alle 10 Sekunden, Massgitter, Tor
// (gleicher Weg), Fläche (gleiche Höhe), Stromleitung als Hindernis, Kraftpfeile, Dreieck «eine Sekunde» und Windstriche.
GHOST.visible = false;
const LOW = () => S.lanes[0].c && S.lanes[0].c.flap ? 0 : 1;               // dieses Flugzeug trägt sein Schild unten
const LANES = []; let RUN = null, a321 = null;
function discTex() { return PDISC ? PDISC.material.clone() : null; }
function cessna(i) { if (!i) return { g: craft, prop: PROP, disc: PDISC }; const g = group(scene), b = PARK.clone(); b.rotation.copy(C2.root.rotation); b.position.copy(C2.root.position); g.rotation.order = 'YXZ'; g.add(b); let d = null; if (PDISC) { d = new T.Mesh(PDISC.geometry, discTex()); d.position.copy(PDISC.position); d.rotation.copy(PDISC.rotation); d.renderOrder = 14; d.material.opacity = 0.42; b.add(d); } return { g, disc: d }; }
function airbus() {                                                      // A321neo: einmal bauen, nach Material zusammenfassen, Rumpfmitte in den Ursprung
  if (!a321) { const A = window.makeA321(T, renderer, { low: COARSE }); if (A.pose) A.pose({ gear: 0, conf: 0 }); A.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; }); const m = mergeModel(A.ROOT), b = new T.Box3().setFromObject(m), c = b.getCenter(V(0, 0, 0)); m.position.set(-c.x, -c.y, -c.z); m.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); a321 = new T.Group(); a321.add(m); }
  const g = group(scene); g.rotation.order = 'YXZ'; g.add(a321.clone()); return { g };
}
const curtM = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.17, depthWrite: false, side: T.DoubleSide, toneMapped: false });
for (let i = 0; i < 3; i++) {
  const L = { i, c172: null, a321: null, all: tubes(1.6), done: tubes(4), tick: tubes(1.6), curt: new T.Mesh(new T.BufferGeometry(), curtM(C.vx)), s: null, p: V(0, 0, 0), marks: [] };
  L.all.renderOrder = 21; L.done.renderOrder = 23; L.tick.renderOrder = 22; L.curt.renderOrder = 20; L.curt.frustumCulled = false; scene.add(L.all, L.done, L.tick, L.curt);
  L.lab = label('ac', () => V(L.p.x, L.p.y + (i === LOW() ? (isJet() ? -8 : -0.4) : isJet() ? 9 : 2.6) * L.k, L.p.z), () => L.on && S.view !== 'hill' && !(i === 0 && S.view === 'cockpit') && !(S.quiz), 1); L.k = 1;
  for (let k = 0; k < 3; k++) { const m = { on: false, t: 0, p: V(0, 0, 0) }; m.o = label('v', () => m.p, () => m.on && L.on && S.t >= m.t - 1e-6 && S.view !== 'hill' && !S.quiz, 2 + k); L.marks.push(m); }
  LANES.push(L);
}
LANES[0].c172 = cessna(0);
const laneZ = i => { const n = S.lanes.length, d = S.mode !== 'air' ? 12.6 : isJet() ? 110 : 26; return (i - (n - 1) / 2) * d; };
const px = s => X0() + s.x, py = s => Y0() + s.h * EX() + (S.mode === 'air' ? 0 : 0);
const laneCond = i => ({ ...S.c, ...(S.lanes[i].c || {}) });
/* ---------- Alles neu rechnen ---------- */
function recompute(keep) {
  buildStrip(); const o = { T: S.T }; RUN = { lanes: S.lanes.map((l, i) => S.mode === 'air' ? P.runAir(laneCond(i), l.v, o) : P.runDep({ ...laneCond(i), ob: S.c.ob }, l.v, o)) }; RUN.T = Math.max(...RUN.lanes.map(r => r.T)); if (S.mode === 'fly') { RUN.lanes[0] = { tr: FLY.s && FLY.s.tr.length ? FLY.s.tr : [RUN.lanes[0].tr[0]], ev: [], s: RUN.lanes[0].s, T: 1e9, end: 'ok' }; }
  if (!keep) S.t = 0; S.t = clamp(S.t, 0, RUN.T); buildPaths(); buildGrid(); buildLine(); doneT = -9; changed();
}
const pts = (tr, z, step, up) => { const p = []; let n = 0; for (const s of tr) { if (up !== undefined && s.t > up) break; if (n++ % step === 0) p.push(V(px(s), py(s) + (S.mode === 'air' ? 0 : 0.4), z)); } if (up !== undefined) { const s = P.at1(tr, 't', up); p.push(V(px(s), py(s) + (S.mode === 'air' ? 0 : 0.4), z)); } else { const s = tr[tr.length - 1]; p.push(V(px(s), py(s), z)); } return p; };
function buildPaths() {
  LANES.forEach((L, i) => {
    L.on = i < S.lanes.length; L.all.visible = L.done.visible = L.tick.visible = L.curt.visible = L.on; for (const k of ['c172', 'a321']) if (L[k]) L[k].g.visible = false; L.marks.forEach(m => { m.on = false; }); if (!L.on) return;
    const l = S.lanes[i], r = RUN.lanes[i], z = laneZ(i), col = l.col, k = isJet() ? 'a321' : 'c172'; if (!L[k]) L[k] = k === 'a321' ? airbus() : cessna(i); L[k].g.visible = true; L.m = L[k]; setLabel(L.lab, `${l.n}${l.kt === false ? '' : ` <small>${kt(r.tr[r.tr.length - 1].v)}</small>`}`); L.lab.d.classList.toggle('dn', i === LOW()); L.lab.d.style.background = col; L.lab.d.style.color = '#fff';
    tubeGeo(r.tr.length > 2 ? [{ p: pts(r.tr, z, 4), c: col, a: 0.35 }] : [], L.all.geometry);
    const q = [], I = [], tk = [], base = Y0(); let n = 0; L.ct = [];
    r.tr.forEach((s, j) => { if (j % 5) return; const x = px(s), y = py(s); q.push(x, base, z, x, y, z); if (n) I.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n, 2 * n - 1, 2 * n + 1); L.ct.push(s.t); n++; });
    for (let t = 10; t <= r.T; t += 10) { const s = P.at1(r.tr, 't', t); if (s.h > 1) tk.push({ p: [V(px(s), base, z), V(px(s), py(s), z)], c: col, a: 0.75, t }); } L.tk = tk; L.tn = -1;
    L.curt.geometry.dispose(); const g = L.curt.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.setIndex(I); L.curt.material.color.set(col); L.curt.visible = S.mode !== 'fly' || i > 0;
    // Marken: gleicher Weg, gleiche Höhe, Hindernis
    let m = 0; const put = (t, x, y, html, cls) => { const o = L.marks[m++]; if (!o) return; o.on = true; o.t = t; o.p.set(x, y + (isJet() ? 60 : 12) + (i % 2 ? 0 : 0), z); setLabel(o.o, html, undefined, 'lbl v ' + (cls || '')); o.o.d.style.background = cls ? '' : col; };
    if (S.gate) { const s = P.atX(r, S.gate); if (s) put(s.t, px(s), py(s), `${l.n}: ${ft(s.h)}`); }
    if (S.plane) { const s = P.atH(r, S.plane); if (s) put(s.t, X0() + s.x, Y0() + S.plane * EX(), `${l.n}: ${Math.round(s.t)} s`); }
    for (const e of r.ev) if (e.k === 'ob') put(Math.min(e.t, r.T), px(e), Math.max(e.h, 4), `${l.n}: ${fmt(Math.abs(e.clear) / FT)} ft ${e.clear < 0 ? 'too low' : 'above'}`, e.clear < 0 ? 'red' : 'grn');
  });
}
/* ---------- Massgitter, Tor und Fläche ---------- */
const GRID = tubes(1.1), gateM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, toneMapped: false })), planeM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide, toneMapped: false })), edgeL = tubes(2.4);
GRID.renderOrder = 17; gateM.renderOrder = planeM.renderOrder = 18; edgeL.renderOrder = 19; for (const m of [gateM, planeM]) m.frustumCulled = false; scene.add(GRID, gateM, planeM, edgeL);
const SC = [...Array(12)].map((_, i) => { const o = { on: false, p: V(0, 0, 0) }; o.l = label('sc', () => o.p, () => o.on && GRID.visible, 6); o.l.d.setAttribute('data-ar-keep', ''); return o; });
const gateLab = label('dim', () => gateLab.p, () => S.gate && S.mode === 'air' && S.view !== 'hill', 1), planeLab = label('dim', () => planeLab.p, () => S.plane && S.mode === 'air' && S.view !== 'hill', 1); gateLab.p = V(0, 0, 0); planeLab.p = V(0, 0, 0); gateLab.d.setAttribute('data-ar-keep', ''); planeLab.d.setAttribute('data-ar-keep', '');
function bounds() { let x = 1, h = 1; RUN.lanes.forEach(r => { const s = r.tr[r.tr.length - 1]; x = Math.max(x, s.x); r.tr.length > 2 && (h = Math.max(h, s.h)); }); return { x, h }; }
const quad = (m, a) => { m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(a, 3)); m.geometry.setIndex([0, 1, 2, 0, 2, 3]); };
function buildGrid() {
  const air = S.mode === 'air', B = bounds(), z = laneZ(S.lanes.length - 1) + (isJet() ? 260 : 60), e = EX(), dx = isJet() ? 2000 : B.x > 1700 ? 500 : 200, dh = (isJet() ? 1000 : B.h / FT > 900 ? 250 : B.h / FT > 420 ? 200 : 100) * FT, xm = Math.ceil(B.x / dx) * dx, hm = Math.ceil(B.h / dh) * dh, L = []; let n = 0; SC.forEach(s => { s.on = false; });
  const lab = (x, y, t) => { const s = SC[n++]; if (!s) return; s.on = true; s.p.set(x, y, z); setLabel(s.l, t); };
  if (air) { for (let h = 0; h <= hm + 1; h += dh) { L.push({ p: seg(V(X0(), Y0() + h * e, z), V(X0() + xm, Y0() + h * e, z), 40), c: '#ffffff', a: h ? 0.42 : 0.8 }); if (h && Math.round(h / dh) % (hm / dh > 5 ? 2 : 1) === 0) lab(X0(), Y0() + h * e, '+' + ft(h)); } for (let x = 0; x <= xm + 1; x += dx) { L.push({ p: seg(V(X0() + x, Y0(), z), V(X0() + x, Y0() + hm * e, z), 20), c: '#ffffff', a: x ? 0.42 : 0.8 }); if (x && Math.round(x / dx) % (xm / dx > 5 ? 2 : 1) === 0) lab(X0() + x, Y0(), isJet() ? x / 1000 + ' km' : fm(x)); } }
  tubeGeo(L, GRID.geometry); const z0 = laneZ(0) - (isJet() ? 200 : 40), E = [], top = Y0() + hm * e; gateM.visible = air && !!S.gate; planeM.visible = air && !!S.plane;
  if (gateM.visible) { const x = X0() + S.gate; quad(gateM, [x, Y0(), z0, x, top, z0, x, top, z, x, Y0(), z]); E.push({ p: [V(x, Y0(), z0), V(x, top, z0), V(x, top, z), V(x, Y0(), z), V(x, Y0(), z0)], c: '#ffffff', a: 0.95 }); gateLab.p.set(x, Y0(), z0); setLabel(gateLab, `Same distance <small>${fm(S.gate)}</small>`, '#0b2350'); }
  if (planeM.visible) { const y = Y0() + S.plane * e, a = X0(), b = X0() + xm; quad(planeM, [a, y, z0, b, y, z0, b, y, z, a, y, z]); E.push({ p: [...seg(V(a, y, z0), V(b, y, z0), 40), ...seg(V(b, y, z), V(a, y, z), 40), V(a, y, z0)], c: '#ffffff', a: 0.95 }); planeLab.p.set(lerp(a, b, 0.3), y, z0); setLabel(planeLab, `Same height <small>+${ft(S.plane)}</small>`, '#0b2350'); }
  tubeGeo(E, edgeL.geometry);
}
/* ---------- Stromleitung quer zur Flugbahn: zwei Gittermasten, Seile mit Durchhang und Warnkugeln ---------- */
const LINE = group(world), steelM = mS(0x9aa3ab, { metalness: 0.5, roughness: 0.5 }), wireM = mS(0x2b3036, { metalness: 0.4, roughness: 0.6 }), ballR = mS(0xff5a1f, { roughness: 0.5 }), ballW = mS(0xf4f4f0, { roughness: 0.5 }); let lineK = '';
const obT = tubes(3.4); obT.renderOrder = 19; scene.add(obT);              // aus der Ferne: Umriss der Leitung in Rot
const obLab = label('dim', () => S.view === 'side' ? V(S.c.obx, 0, -120) : V(S.c.obx, S.c.obh + 3, 34), () => S.c.ob && S.mode !== 'air' && S.view !== 'hill', 2);
function beam(list, a, b, r) { const d = b.clone().sub(a), g = new T.BoxGeometry(r, d.length(), r); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); const m = a.clone().add(b).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); list.push(g); }
function joinGeo(l) { const p = [], n = []; for (const g0 of l) { const g = g0.index ? g0.toNonIndexed() : g0; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g; }
function buildLine() {
  LINE.visible = !!S.c.ob && S.mode !== 'air'; tubeGeo(LINE.visible ? [{ p: [V(S.c.obx, 0, -120), V(S.c.obx, S.c.obh, -120), V(S.c.obx, S.c.obh, 120), V(S.c.obx, 0, 120)], c: C.ob, a: 0.95 }] : [], obT.geometry); const k = [S.c.obx, S.c.obh].join(); setLabel(obLab, `Power line <small>${ft(S.c.obh)} high</small>`, C.ob); if (!LINE.visible || k === lineK) return; lineK = k; while (LINE.children.length) { const m = LINE.children[0]; m.geometry.dispose(); LINE.remove(m); }
  const x = S.c.obx, Z = 120, sag = 6, H = S.c.obh + sag, B = [], b0 = Math.max(2.4, H * 0.075), w = [];        // höchstes Seil in der Mitte genau auf obh
  for (const s of [-1, 1]) for (const zz of [s * Z]) { const y0 = hAt(x, zz) - 0.3, at = (u, a, b) => { const r = lerp(b0, 0.55, Math.min(1, u * 1.06)); return V(x + a * r, y0 + (H - y0) * u, zz + b * r); }, N = Math.max(5, Math.round(H / 7)); for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) beam(B, at(0, a, b), at(1, a, b), 0.26); for (let i = 0; i < N; i++) { const u = i / N, v = (i + 1) / N; for (const [a, b, c, d] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) { beam(B, at(u, a, b), at(v, c, d), 0.13); beam(B, at(u, c, d), at(v, a, b), 0.13); beam(B, at(v, a, b), at(v, c, d), 0.12); } } for (const f of [0.62, 0.76, 0.9]) { const y = y0 + (H - y0) * f, l = f > 0.7 && f < 0.8 ? 7.5 : 5.6; for (const q of [-1, 1]) { beam(B, V(x, y, zz), V(x + q * l, y + 0.4, zz), 0.3); beam(B, V(x, y + 1.8, zz), V(x + q * l, y + 0.4, zz), 0.16); beam(B, V(x + q * l, y + 0.4, zz), V(x + q * l, y - 1.3, zz), 0.14); } } }
  const tower = new T.Mesh(joinGeo(B), steelM); tower.castShadow = true; tower.frustumCulled = false; LINE.add(tower);
  const wire = (dx, y, sg, r) => { for (const [za, zb] of [[-Z, Z], [Z, Z + 320], [-Z - 320, -Z]]) { const c = []; for (let i = 0; i <= 26; i++) { const u = i / 26; c.push(V(x + dx, y - sg * 4 * u * (1 - u), lerp(za, zb, u))); } w.push(new T.TubeGeometry(new T.CatmullRomCurve3(c), 40, r, 5)); } };
  wire(0, H, sag, 0.075); for (const f of [0.62, 0.76, 0.9]) for (const q of [-1, 1]) wire(q * (f > 0.7 && f < 0.8 ? 7.5 : 5.6), H * f - 1.1, sag + 1, 0.06); const W = new T.Mesh(joinGeo(w), wireM); W.frustumCulled = false; LINE.add(W);
  const sg = new T.SphereGeometry(0.75, 16, 12); [-90, -60, -30, 0, 30, 60, 90].forEach((zz, i) => { const u = (zz + Z) / (2 * Z), m = new T.Mesh(sg.clone(), i % 2 ? ballW : ballR); m.position.set(x, H - sag * 4 * u * (1 - u), zz); LINE.add(m); });
}
/* ---------- Kraftpfeile und Sekundendreieck ---------- */
function arrow(col) { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: new T.Color(col).convertSRGBToLinear(), emissive: new T.Color(col).convertSRGBToLinear(), emissiveIntensity: 0.45, roughness: 0.55 }), s = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 18), m), h = new T.Mesh(new T.ConeGeometry(1, 1, 22), m); g.add(s, h); g.renderOrder = 24; scene.add(g); g.set = (a, d, len, r) => { g.visible = len > 0.05; if (!g.visible) return; const hl = Math.min(len * 0.45, r * 5); s.scale.set(r, len - hl, r); s.position.y = (len - hl) / 2; h.scale.set(r * 2.3, hl, r * 2.3); h.position.y = len - hl / 2; g.position.copy(a); g.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.tip = a.clone().addScaledVector(d, len); g.mid = a.clone().addScaledVector(d, len / 2); }; return g; }
LANES.forEach((L, i) => { L.F = { T: arrow(C.T), D: arrow(C.D), W: arrow(C.W) }; L.tri = tubes(4); L.tri.renderOrder = 24; scene.add(L.tri); L.fl = ['T', 'D', 'W'].map(k => label('dim', () => L.F[k].mid.clone().add(V(0, (k === 'W' ? -0.9 : 0.9) * (isJet() ? 5.3 : 1), 0)), () => L.on && L.F[k].visible && S.arrows === 'force', 1)); L.tl = [0, 1].map(j => { const o = { p: V(0, 0, 0) }; o.l = label('v', () => o.p, () => L.on && S.arrows === 'tri' && S.view !== 'hill', 1); return o; }); });
function drawForces() {
  const on = S.view !== 'hill' && S.view !== 'cockpit' && S.view !== 'side'; obT.visible = S.view === 'side' && LINE.visible;
  LANES.forEach((L, i) => {
    const f = L.on && on && S.arrows === 'force', t = L.on && on && S.arrows === 'tri'; for (const k in L.F) if (!f) L.F[k].visible = false; L.tri.visible = t; if (!f && !t) return; const c = laneCond(i), p = P.perf(c, L.s.v), k = isJet() ? 5.3 : 1, d = V(Math.cos(p.gam), Math.sin(p.gam), 0), b = d.clone().multiplyScalar(-1), q = L.p.clone().add(V(0, isJet() ? 0 : 1.25, 0));
    if (f) { const sc = 40 * k, r = 0.17 * k; L.F.T.set(q.clone().addScaledVector(d, 3.4 * k), d, p.T * sc, r); L.F.D.set(q.clone().addScaledVector(b, 5.6 * k), b, p.D * sc, r); L.F.W.set(q.clone().addScaledVector(b, 5.6 * k + p.D * sc), b, Math.max(0, p.X) * sc, r); setLabel(L.fl[0], `Thrust <small>${fmt(p.TN)} N</small>`, C.T); setLabel(L.fl[1], `Drag <small>${fmt(p.DN)} N</small>`, C.D); setLabel(L.fl[2], `Weight part <small>${fmt(Math.max(0, p.XN))} N</small>`, C.W); }
    if (t) { const a = q.clone().addScaledVector(V(1, 0, 0), 4.2 * k), x = V(a.x + p.gs, a.y, a.z), y = V(x.x, a.y + p.vz, a.z), col = S.lanes[i].col; tubeGeo([{ p: seg(a, x, 12), c: '#ffffff' }, { p: seg(x, y, 6), c: col }, { p: seg(a, y, 12), c: col }], L.tri.geometry); L.tl[0].p.copy(y).add(V(0, 0.9, 0)); L.tl[1].p.set((a.x + x.x) / 2, a.y - 0.3, a.z); setLabel(L.tl[0].l, `Height ${p.vz.toFixed(1)} m <small>in one second</small>`); setLabel(L.tl[1].l, `Distance ${p.gs.toFixed(0)} m <small>in one second</small>`); L.tl[0].l.d.style.background = col; }
  });
}
/* ---------- Wind: Striche, die mit dem Wind um den Blickpunkt ziehen ---------- */
const windL = tubes(2); windL.renderOrder = 18; scene.add(windL); const WS = [...Array(COARSE ? 16 : 30)].map((_, i) => ({ x: P.rng(i + 3)() * 2, y: (i * 7 % 10) / 10 - 0.5, z: (i * 37 % 100) / 100 - 0.5 })); let windOn = false;
function stepWind(dt) {
  const w = S.c.wind, c = controls.target, D = clamp(camera.position.distanceTo(c), 40, 3000), R = D * 0.8; if (!w || S.view === 'hill' || S.view === 'cockpit') { if (windOn) { tubeGeo([], windL.geometry); windOn = false; } return; } windOn = true; const d = -Math.sign(w), len = (0.05 + Math.abs(w) * 0.006) * R;
  tubeGeo(WS.map(s => { s.x = (s.x + dt * (0.05 + Math.abs(w) * 0.012) + 2) % 2; const u = s.x - 1, x = c.x + d * u * R, y = Math.max(3, c.y + s.y * R * 0.62), z = c.z + s.z * R * 0.6; return { p: [V(x, y, z), V(x + d * len / 2, y, z), V(x + d * len, y, z)], c: '#ffffff', a: 0.02, a1: 0.8 * (1 - u * u) }; }), windL.geometry);
}
/* ---------- Flugzeuge an die Stelle ---------- */
let doneT = -9, cur = null, surfK = '';
function placeCraft() {
  if (!RUN) return; LANES.forEach((L, i) => {
    if (!L.on) return; const r = RUN.lanes[i], s = L.s = S.mode === 'fly' && i === 0 && FLY.s ? { ...FLY.s, vz: FLY.s.vz, on: FLY.s.on } : P.at1(r.tr, 't', Math.min(S.t, r.T)); L.p.set(px(s), py(s), laneZ(i)); const c = laneCond(i);
    s.th = isJet() ? s.gam / DEG + clamp(9.5 - (s.v - 190) * 0.05, 2, 10) : S.mode === 'fly' && i === 0 ? s.th - 1.5 : s.on ? 7 * smooth(s.v, P.vlof(c) - 7, P.vlof(c)) : s.gam / DEG + clamp(P.alphaOf(c, s.v * KT) - 1.5, -2, 13); const g = L.m.g; g.position.copy(L.p); g.rotation.set(0, 0, s.th * DEG);
  });
  cur = LANES[0].s; const a = LANES[0], q = cur; ACS.ias = q.v; ACS.ft = S.c.pa + q.h / FT; ACS.vs = (q.vz || 0) / FT * 60; ACS.pitch = q.th;
  const low = S.mode !== 'air'; sunL.target.position.copy(a.p); sunL.position.copy(SUN).multiplyScalar(300).add(a.p); const sx = a.p.x - SUN.x / SUN.y * a.p.y, sz = a.p.z - SUN.z / SUN.y * a.p.y; shCatch.position.set(sx, 0.02, sz); shCatch.visible = low && a.p.y < 70;
  if (Math.abs(doneT - S.t) > (S.play ? 0.25 : 0.01)) { doneT = S.t; LANES.forEach((L, i) => { if (!L.on) return; const r = RUN.lanes[i], z = laneZ(i), col = S.lanes[i].col; if (S.mode === 'fly' && i === 0) { tubeGeo(r.tr.length > 6 ? [{ p: pts(r.tr, z, 6), c: col }] : [], L.done.geometry); return; } tubeGeo(S.t > 0.3 ? [{ p: pts(r.tr, z, 4, Math.min(S.t, r.T)), c: col }] : [], L.done.geometry); let n = L.ct.findIndex(t => t > S.t); if (n < 0) n = L.ct.length; L.curt.geometry.setDrawRange(0, Math.max(0, n - 1) * 6); const k = L.tk.filter(q => q.t <= S.t).length; if (k !== L.tn) { L.tn = k; tubeGeo(L.tk.slice(0, k), L.tick.geometry); } }); }
}
function moveParts(dt) {
  if (isJet()) return; const s = cur; if (PROP) PROP.rotation.x += dt * 27; if (PDISC) PDISC.material.opacity = 0.42; const k = [laneCond(0).flap, s.on].join(); if (k === surfK) return; surfK = k; C2.setSurfaces({ flap: laneCond(0).flap || 0, roll: 0, pitch: 0.15, yaw: 0, trim: 0.1, doors: 0, brake: false });
}
// Aus der Ferne grösser gezeichnet, nah in echter Grösse
function scaleAll() { const far = S.view === 'side' || S.view === 'wires' || S.view === 'over'; LANES.forEach(L => { if (!L.on) return; const len = isJet() ? 44 : 9.6; L.k = far ? clamp(camera.position.distanceTo(L.p) * PX.k * (stage.clientWidth < 520 ? 38 : 58) / len, 1, S.view === 'wires' ? 1.6 : 40) : 1; L.m.g.scale.setScalar(L.k); }); }
