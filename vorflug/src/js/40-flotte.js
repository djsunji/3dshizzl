// Flotte: Plätze A (wir), B (der andere oder der Führer der Abfangjäger) und C (Rottenflieger). Jedes Muster wird beim ersten Gebrauch gebaut.
// Lichter als Punkte mit fester Bildgrösse: Positionslichter leuchten nur in ihrem Sektor, Blitzer und Landelichter nach Zustand.
const FLEET = { A: {}, B: {}, C: {} };
const calm = r => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= 0.45; } });
function centre(r) { r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c); }
const MAKE = {
  c172() {
    const C2 = makeC172(T), r = C2.root; r.rotation.z = 0;
    // Farben der Cessna sind für sRGB-Ausgabe gerechnet, diese Bühne gibt linear aus: zurückrechnen
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) { m._e = 1; m.envMapIntensity *= 0.35; } if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.88); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
    centre(r); const g = new T.Group(); g.add(r); const pr = r.getObjectByName('propeller'), sp = pr ? pr.children[0] : null; return { g, spin: a => { if (sp) sp.rotation.x = a * 3; } };
  },
  a321() {
    const A = window.makeA321(T, renderer, { srgb: false }); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); calm(A.ROOT);
    A.ROOT.position.set(-(A.OX - 21.5), -A.CY, 0); A.pose({ gear: 0, conf: 0 }); const g = new T.Group(); g.add(A.ROOT); let k = '0|0';
    return { g, gear: (u, conf) => { const n = u.toFixed(2) + '|' + conf; if (n !== k) { k = n; try { A.pose({ gear: u, conf }); } catch (e) {} } }, spin: a => { if (A.fans) for (const f of A.fans) f.set(a * 0.8); } };
  },
  dash8() { const A = window.makeDash8(T, renderer, { srgb: false }); calm(A.ROOT); centre(A.ROOT); const g = new T.Group(); g.add(A.ROOT); return { g, gear: u => { if (A.poseGear) A.poseGear(u); }, spin: a => A.spin(a * 2) }; },
  ask21() { return { g: makeASK21().root }; },
  zep() { const Z = makeZeppelin(); return { g: Z.root, spin: a => Z.props.forEach(p => { p.rotation.x = a * 1.5; }) }; },
  bal() { const B = makeBallon(); return { g: B.root, spin: a => { const on = (a * 0.12) % 1 < 0.35; B.flame.visible = on; B.flame.scale.set(1, 0.85 + 0.15 * Math.sin(a * 9), 1); B.hullM.emissive.set(S.night && on ? '#5a2c10' : '#000000'); } }; },
  f18() {
    const H = window.makeFA18C(T, { srgb: false, low: matchMedia('(pointer: coarse)').matches }), g = new T.Group(); calm(H.ROOT); H.MAT.duct.color.multiplyScalar(0.16); ['g1', 'g2', 'missile', 'white'].forEach(m => H.MAT[m].color.multiplyScalar(0.8));   // Sonne hier heller als auf der F/A-18-Seite, Einlaufkanal dunkel
    H.ROOT.position.set(-1.07, -2.05, 0); g.add(H.ROOT); let k = -1;
    const lamps = H.lamps.map(q => [q[0], V(q[1] - 1.07, q[2] - 2.05, q[3])]);
    return { g, lamps, gear: u => { const n = Math.round(u * 50) / 50; if (n === k) return; k = n; H.gear(n); H.surfaces({ lef: 4 + 14 * n, tef: 4 + 26 * n }); } };
  },
  tow() {
    const g = new T.Group(), C = MAKE.c172(), G2 = MAKE.ask21(); g.add(C.g); G2.g.position.set(-58, 2.2, 0); g.add(G2.g);
    const p = []; for (let i = 0; i <= 16; i++) { const u = i / 16; p.push(V(lerp(-4.1, -54.8, u), lerp(-0.2, 2.15, u) - 0.5 * Math.sin(u * Math.PI), 0)); }
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 40, 0.035, 6), mP('#e8b400', { emissive: new T.Color('#6b5200') }), g); return { g, spin: C.spin, main: C.g };
  },
};
/* ---------- Lichter ---------- */
const GLOW = (() => { const K = canvasTex(64, 64), q = K.g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.14, 'rgba(255,255,255,.95)'); q.addColorStop(0.3, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); K.g.fillStyle = q; K.g.fillRect(0, 0, 64, 64); K.t.needsUpdate = true; return K.t; })();
const LCOL = { red: '#ff2418', green: '#17e65a', white: '#fff6e2', strobe: '#ffffff', beacon: '#ff2a1a', land: '#fff4d2' };
// äusserste Punkte des Musters: dort sitzen die Lichter
function tips(g) {
  const o = { L: null, R: null, T: null, U: null, D: null }, v = V(0, 0, 0), top = [0, -1e9], bot = [0, 1e9]; g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), m4 = new T.Matrix4();
  g.traverse(c => { if (!c.isMesh || !c.visible || c.isInstancedMesh) return; const P = c.geometry.attributes.position; if (!P) return; m4.multiplyMatrices(inv, c.matrixWorld); const st = P.count > 6000 ? 3 : 1;
    for (let i = 0; i < P.count; i += st) { v.fromBufferAttribute(P, i).applyMatrix4(m4); if (!o.L || v.z < o.L.z) o.L = v.clone(); if (!o.R || v.z > o.R.z) o.R = v.clone(); if (!o.T || v.x < o.T.x) o.T = v.clone(); if (!o.F || v.y > o.F.y) o.F = v.clone(); if (Math.abs(v.z) < 0.6 && Math.abs(v.x) < 4) { if (v.y > top[1]) { top[1] = v.y; o.U = v.clone(); } if (v.y < bot[1]) { bot[1] = v.y; o.D = v.clone(); } } } });
  return o;
}
function lampen(type, g, own) {
  if (own) return own.map(q => ({ k: q[0], p: q[1].clone() })).concat([{ k: 'land', p: V(3.6, -1.2, 0) }]);   // das Muster kennt seine Leuchten selbst
  const o = tips(g), L = [], add = (k, p) => L.push({ k, p: p.clone() });
  if (type === 'bal') return L;
  add('red', o.L.add(V(0, 0, -0.08))); add('green', o.R.add(V(0, 0, 0.08))); add('white', o.T.add(V(-0.1, 0, 0)));
  if (type === 'ask21') return L;
  add('strobe', o.L); add('strobe', o.R); if (type === 'c172') add('beacon', o.F.clone().add(V(0, 0.08, 0))); else { add('beacon', o.U.add(V(0, 0.1, 0))); add('beacon', o.D.add(V(0, -0.1, 0))); }
  if (type === 'c172') { add('land', V(1.3, 0.55, -3.2)); add('land', V(1.3, 0.55, 3.2)); } else if (type === 'zep') add('land', V(18, -8.4, 0)); else { add('land', V(9, -1.4, -2.3)); add('land', V(9, -1.4, 2.3)); }
  return L;
}
const glows = [];
function slot(name, type) {
  const F = FLEET[name]; if (F[type]) return F[type];
  let M0; try { M0 = MAKE[type](); } catch (e) { console.error(type, e); const g = new T.Group(); mesh(new T.CylinderGeometry(1, 1, 20, 12), mP('#eee'), g, [0, 0, 0], [0, 0, Math.PI / 2]); M0 = { g }; }
  if (M0.gear) M0.gear(0, 0);
  const lp = lampen(type === 'tow' ? 'c172' : type, M0.main || M0.g, M0.lamps), out = group(scene); out.rotation.order = 'YXZ'; M0.g.scale.setScalar(0.001); const body = group(out); body.add(M0.g); out.visible = false;
  out.traverse(o => { if (o.isMesh) o.raycast = () => {}; });
  const spr = lp.map(l => { const s = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: new T.Color(LCOL[l.k]), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.renderOrder = 8; s.visible = false; s.raycast = () => {}; scene.add(s); const c = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: new T.Color(l.k === 'red' || l.k === 'beacon' ? '#ff5a4a' : l.k === 'green' ? '#4dff8c' : '#ffffff'), transparent: true, depthWrite: false, fog: false })); c.renderOrder = 9; c.visible = false; c.raycast = () => {}; scene.add(c); const q = { l, s, c }; glows.push(q); return q; });
  return (F[type] = Object.assign({ out, body, type, spr, L: RA.TYPES[type] ? RA.TYPES[type].L : 17.1, gearU: 0 }, M0));
}
const NOW = { A: null, B: null, C: null };         // die gerade sichtbaren Muster
function choose() {
  const R = run(), want = { A: R.own, B: R.oth, C: R.C ? 'f18' : null };
  for (const k of ['A', 'B', 'C']) { const n = want[k] ? slot(k, want[k]) : null; if (NOW[k] !== n) { if (NOW[k]) { NOW[k].out.visible = false; NOW[k].spr.forEach(q => { q.s.visible = q.c.visible = false; }); } NOW[k] = n; } }
}
const POS = { A: null, B: null, C: null };
let anim = 0;
function place(dt) {
  const R = run(); choose(); anim += dt;
  for (const k of ['A', 'B', 'C']) {
    const M1 = NOW[k]; POS[k] = null; if (!M1) continue;
    const p = RA.at(R[k], S.t), st = R.int ? RA.sigState(R, S.t, k === 'B' ? 'L' : k === 'C' ? 'W' : 'A') : { rock: 0, nav: true, strobe: true, beacon: true, land: false, gear: 0 };
    const land = R.land, ty = M1.type, cl0 = RA.TYPES[ty] ? RA.TYPES[ty].cls : 'jet', onG = p.ft < THR_FT + 60;
    if (land) { st.gear = 1; st.land = ty !== 'ask21'; }
    if (ty === 'ask21') { st.strobe = st.beacon = st.land = false; } if (!S.strobe) st.strobe = st.beacon = false;
    M1.gearU += clamp(st.gear - M1.gearU, -dt * S.rate * 0.35, dt * S.rate * 0.35); if (S.t < 0.3) M1.gearU = st.gear; if (M1.gear) M1.gear(M1.gearU, st.gear ? 3 : 0);
    const gy = { c172: 1.4, a321: 5.2, dash8: 3.4, ask21: 0.8 }[ty] || 0;
    M1.out.visible = !(k === 'A' && S.view === 'pilot'); M1.out.position.set(p.x, Y(p.ft) + (p.ft < THR_FT + 120 ? gy * 0.001 : 0), p.z);
    const pitch = cl0 === 'balloon' || cl0 === 'airship' ? 0 : onG ? 0 : clamp(Math.atan2(p.vs * FTK / 60, Math.max(20, p.kt) * KT / 1000) / DEG + (land ? (ty === 'ask21' ? 0 : 3) : ty === 'f18' ? 4 : 2), -14, 26);
    M1.out.rotation.set((onG ? 0 : p.bank + st.rock) * DEG, headRot(p.trk), pitch * DEG); if (ty === 'bal') M1.out.rotation.set(0, 0.4, 0);
    if (M1.spin) M1.spin(R.stop && k === 'B' ? 0.4 : anim * 9 % 1e4);
    POS[k] = { p, st, v: M1.out.position };
  }
}
// Vergrössern: aus der Ferne wächst das Bild des Flugzeugs, aber nie über 40 % des Abstands zum anderen, damit nichts zu früh «zusammenstösst»
function scaleAll() {
  const R = run(), near = Math.min(POS.A && POS.B ? POS.A.v.distanceTo(POS.B.v) : 9, 9), px = S.view === 'chase' ? 110 : S.view === 'top' ? 46 : 62;
  for (const k of ['A', 'B', 'C']) {
    const M1 = NOW[k]; if (!M1) continue; const L = (M1.type === 'tow' ? 34 : M1.L) * 0.001, d = camera.position.distanceTo(M1.out.position), one = S.view === 'pilot' || S.view === 'close' || S.mode === 'light' || (S.mode === 'int' && S.view !== 'field');
    const want = d * PX.k * (M1.type === 'zep' ? px * 1.35 : px) * (k === 'C' ? 0.8 : 1) / L; M1.k = one ? 1 : clamp(want, 1, Math.max(1, 0.4 * near / L)); M1.out.scale.setScalar(M1.k);
  }
}
const _w = V(0, 0, 0), _q = V(0, 0, 0), _f = V(0, 0, 0);
function shine(now) {
  const t = now / 1000;
  for (const k of ['A', 'B', 'C']) {
    const M1 = NOW[k], P = POS[k]; if (!M1 || !P) continue; const st = P.st, o = M1.out; o.updateMatrixWorld(true);
    _q.copy(camera.position); (M1.main || M1.g).worldToLocal(_q); const b = Math.atan2(_q.z, _q.x) / DEG, vis = RA.lights(b, 1.5), up = Math.abs(_q.y) > Math.hypot(_q.x, _q.z) * 3.5;
    const ph = (t + (k === 'A' ? 0.4 : k === 'C' ? 0.7 : 0)) % 1.25, str = st.solid ? st.strobe : st.strobe && (ph < 0.06 || (ph > 0.17 && ph < 0.23)), bc = st.solid ? st.beacon : st.beacon && ((t * 0.9 + (k === 'B' ? 0.5 : 0)) % 1) < 0.16;
    for (const { l, s, c } of M1.spr) {
      const nav = l.k === 'red' || l.k === 'green' || l.k === 'white'; let on = o.visible && (nav ? st.nav && (vis.includes(l.k) || up) : l.k === 'strobe' ? str : l.k === 'beacon' ? bc : st.land && _q.x > 0);
      let sz = nav ? (S.night ? 21 : 13) : l.k === 'strobe' ? (S.night ? 54 : 30) : l.k === 'beacon' ? (S.night ? 32 : 20) : (S.night ? 70 : 40) * clamp(_q.x / _q.length(), 0.1, 1);
      s.visible = c.visible = on; if (!on) continue;
      _w.copy(l.p); (M1.main || M1.g).localToWorld(_w); const d = camera.position.distanceTo(_w); _f.copy(camera.position).sub(_w).multiplyScalar(Math.min(0.0006 * M1.k / d, 0.3)); _w.add(_f);
      if (d < 0.12 && nav) sz *= 1.25; s.position.copy(_w); c.position.copy(_w); s.scale.setScalar(sz * PX.k * d); c.scale.setScalar(sz * 0.4 * PX.k * d); s.material.opacity = S.night ? 1 : 0.85;
    }
  }
}
