// Flugzeuge am Himmel (je beim ersten Gebrauch gebaut): ASK 21, Cessna 172, Boeing 777-9. Das eigene steht in der Bildmitte und bleibt auf seiner
// Flugbahn (x-Achse), Himmel und Wolken drehen sich. Dazu Auftriebspfeile, Anströmung, Widerstand, Bahn und Nase, Haubenfaden, zweites Flugzeug.
const OFF = { ask: [0, 0], c172: [0, 0], b779: [36.5, 0] }, LEN = { ask: [3.05, -5.1, 1.2, 1.6], c172: [1.6, -6.6, 1.9, 1.75], b779: [36.5, -40.2, 12, 11] }, SPAN = { ask: 17, c172: 11, b779: 71.75 };
const E77 = s => s <= 32.1 ? 25.29 + 0.6435 * s : R.interp([[32.1, 45.946], [33.3, 46.8], [34.5, 48.24], [35.2, 49.27], [35.875, 51.02]], s), T77 = s => s <= 12.4 ? 41.25 + Math.max(0, s - 3.1) * 0.0677 : s <= 32.1 ? 41.88 + (s - 12.4) * 0.3506 : R.interp([[32.1, 48.787], [33.3, 49.33], [34.5, 50.08], [35.2, 50.72], [35.875, 51.4]], s);
const MAKE = {
  ask(g) {
    const r = makeASK21({ tip: '#d0202e' }); g.add(r); calm(r, 0.9); const pv = r.userData.piv; for (const k of ['ail', 'rud']) paintCtl(pv.filter(p => p.userData.k === k), CC[k]);
    // Haubenfaden: roter Wollfaden in der Mitte der Haube, dreht mit dem Schiebewinkel
    const yarn = group(g, [CG - 0.98, 0.462, 0]), ym = mStd('#e3202e', { roughness: 0.8, emissive: '#e3202e', emissiveIntensity: 0.35 }), yb = group(yarn); yb.rotation.z = -0.2; pipe([[0, 0, 0], [-0.08, 0.004, 0], [-0.17, 0.002, 0], [-0.26, 0.004, 0]], 0.0045, ym, yb); mesh(new T.BoxGeometry(0.03, 0.003, 0.03), mStd('#ffffff'), yarn, [0, 0, 0]);
    return { yarn, crew: r.userData.crew, top: (y, f) => { const w = wAt(Math.abs(y)); return V(CG - (w[0] + f * w[3]), w[1] + 0.09 * w[3], y); }, step() {}, pose(d, rud) { ruder21(r, d.aR, d.aL, rud); }, te: y => { const w = wAt(Math.abs(y)); return V(CG - w[0] - w[3], w[1], y); }, fin: V(CG - 7.6, 0.7, 0), eye: EYE21 };
  },
  c172(g) {
    const C1 = makeC172(T); C1.root.rotation.z = 0; const r = C1.root; g.add(r); r.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); calm(r, 0.85); paintCtl([C1.byId.ailerons.g], CC.ail, 0.62); paintCtl([C1.byId.rudder.g], CC.rud, 0.62); let a = 0; const H = C1.byId.ailerons.hinges;
    return { top: (y, f) => { const q = C1.wingPt(y, Math.max(0.02, f), true); if (f < 0.02) q.x += (0.02 - f) * 1.5; return q.add(V(0, 0.03, 0)); }, step(dt) { a += dt * 21; C1.propSpin.rotation.x = a; }, pose(d, rud) { C1.setSurfaces({ flap: 0, roll: 0, pitch: 0, yaw: clamp(rud / 17, -1, 1), trim: 0 }); H[1].pivot.rotation.z = d.aR * DEG; H[-1].pivot.rotation.z = d.aL * DEG; }, te: y => C1.wingPt(y, 1, true), fin: V(-6.1, 1.35, 0) };
  },
  b779(g) {
    const J = window.makeB7779(T, renderer, { low: LOW }), sp = J.setPivot, A = J.ANIM; J.ROOT.position.x = OFF.b779[0]; g.add(J.ROOT); J.ROOT.traverse(o => { if (o.isSprite) o.visible = false; }); for (const c of J.comps) if (c.vis === false) c.g.visible = false; if (A.flex) A.flex.value = 0.6; calm(g, 0.85);
    paintCtl([J.byId.querruder.g], CC.ail); paintCtl([J.byId.flaperon.g], CC.inn); paintCtl(A.spoil.filter(p => p.n >= 3).map(p => p.inner), CC.sp); for (const p of A.rud) paintCtl([p.inner || p], CC.rud);
    let fl = -1; const top = (y, f) => { const s = Math.abs(y), a = E77(s), b = T77(s); return V(OFF.b779[0] - (a + f * (b - a)), J.W.yr(s) + 0.05 * (b - a) + 2.2 * 0.6 * Math.pow(s / 35.9, 2), y); };
    return { top, te: y => top(y, 1), fin: V(OFF.b779[0] - 71, 9, 0), step() {}, pose(d, rud, kt) {
      const F = R.flap('b779', kt) * 20; if (Math.abs(F - fl) > 0.05) { fl = F; A.slats.forEach(p => { const k = F / 27, ch = J.W.ch(Math.abs(p.A.z)); sp(p, F * DEG * p.side, V(-0.045 * ch * k, -0.03 * ch * k, 0)); }); A.flaps.forEach(p => { const k = F / 30; sp(p, -F * DEG * p.side, V(0.55 * p.cf * k, -0.08 * p.cf * k, 0)); }); }
      A.ail.forEach(p => sp(p, -((p.side > 0 ? d.aL : d.aR) + F * 0.15) * DEG * p.side)); A.flaperon.forEach(p => sp(p, -((p.side > 0 ? d.iL : d.iR) + F * 0.4) * DEG * p.side)); A.spoil.forEach(p => { const v = p.n >= 3 ? (p.side > 0 ? d.sL : d.sR) : 0; sp(p, (v > 0.5 ? v : -F * 0.3) * DEG * p.side); }); A.rud.forEach(p => sp(p, rud * DEG)); } };
  },
};

/* ---------- Ein Flugzeug mit seinen Zeichen ---------- */
const CR = {};
function craft(id, i) {
  const key = id + (i || 0); if (CR[key]) return CR[key]; const g = group(scene), body = group(g); body.rotation.order = 'YZX'; let M1; try { M1 = MAKE[id](body); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; }
  const b = SPAN[id], w = b * 0.0035, C = { id, g, body, M: M1, b, w, L: [], wind: {}, n: 7 };
  if (!i) {
    for (const s of [-1, 1]) for (let k = 0; k < C.n; k++) { const a = arrow(CC.lift, w * 0.95); a.userData.mat.envMapIntensity = 0.3; body.add(a); C.L.push({ a, s, y: s * b / 2 * lerp(id === 'b779' ? 0.14 : 0.13, 0.95, k / (C.n - 1)) }); }
    for (const s of [-1, 1]) { C.wind[s] = arrow(CC.wind, w * 1.3); body.add(C.wind[s]); }
    C.drag = arrow(CC.bad, w * 2.1); body.add(C.drag); C.rud = arrow(CC.rud, w * 1.7); body.add(C.rud);
  }
  // Bahn, Nase und der Winkel dazwischen
  const x0 = LEN[id][0] * 1.12, len = b * (id === 'b779' ? 0.62 : id === 'ask' ? 0.5 : 0.62), y = id === 'c172' ? 0.95 : id === 'ask' ? 0.05 : 2.2; C.path = dashes(len + x0, w * 0.9, 13, CC.path); C.nose = mesh(new T.CylinderGeometry(w * 0.55, w * 0.55, len + x0, 10), flatMat(CC.nose), group(g), [(len + x0) / 2, 0, 0], [0, 0, Math.PI / 2]); C.fan = fan(x0, x0 + len * 0.93, CC.nose); C.path.position.y = C.fan.position.y = y; C.nose.parent.position.y = y; g.add(C.path, C.fan); C.end = x0 + len;
  C.yaw = turnArrow(CC.bad, x0 + len * 0.62, w * 1.5, 'y'); C.yaw.position.y = y + w * 3; g.add(C.yaw);
  return CR[key] = C;
}

/* ---------- Vorführungen: Sollwerte über die Zeit ---------- */
// Zeiten in Sekunden; die 777 rollt langsamer und bekommt mehr Zeit
const P = [{ s: R.fresh() }, { s: R.fresh() }]; let demoT = 0, note = '';
const cfg = () => ({ ac: S.ac, kt: S.kt, type: S.type, out: S.out, inn: S.inn, sp: S.sp, brk: S.brk });
const cfg2 = () => S.twin === 'rud' ? cfg() : S.twin === 'c172' ? { ac: 'c172', kt: S.kt * R.AC.c172.vs / R.AC.ask.vs, type: S.type } : Object.assign(cfg(), { type: S.twin });
const slowF = () => S.slow ? 0.35 : 1;
function script(s, t, ac) {
  const k = ac === 'b779' ? 1.7 : ac === 'ask' ? 1.35 : 1, B = 30 * DEG, u = t / k; let ph = 'level', want = 0;
  if (S.demo === 'turn') { const c = u % 17, right = c < 8.5, v = c % 8.5; if (v < 0.8) ph = 'level'; else if (v < 5) { ph = 'in'; want = right ? B : -B; } else { ph = 'out'; } if (ph === 'in' && Math.abs(s.ph - want) < 4 * DEG) ph = 'turn'; if (ph === 'out' && Math.abs(s.ph) < 3 * DEG) ph = 'level'; }
  else if (S.demo === 'roll') { const c = u % 9; want = c < 4.5 ? B : -B; ph = Math.abs(s.ph - want) < 4 * DEG ? 'turn' : 'in'; }
  return { a: R.bankTo(s, want), ph };
}
function restart() { for (const p of P) p.s = R.fresh(); if (S.demo === 'drop' || S.demo === 'push') P[0].s.ph = -14 * DEG; demoT = 0; acc = 0; TR.length = 0; }
const TR = []; let acc = 0, trN = 0;                                  // Verlauf des Schiebewinkels
function stall(s, dt) {                                                // linker Flügel hängt, kurz vor dem Strömungsabriss
  void dt; const t = demoT; if (S.demo === 'drop') return t < 0.7 ? { a: 0, co: false } : { a: 1, co: false };
  return t < 0.7 ? { a: 0, co: false } : t < 1.7 ? { a: 0, d: 0, low: true } : { a: R.bankTo(s, 0), co: true, low: true };
}
function simulate(dt) {
  acc += dt * slowF(); const h = 0.02; let n = 0;
  while (acc >= h && n++ < 12) {
    acc -= h; demoT += h;
    P.forEach((p, i) => {
      if (i && !S.twin) return; const o = i ? cfg2() : cfg(), s = p.s; let u;
      if (S.demo === 'drop' || S.demo === 'push') { const q = stall(s, h); u = { a: q.a, d: q.d || 0, co: q.co }; o.nmax = 1; p.low = lerp(p.low || 1, q.low ? 0.62 : 1, 0.06); if (demoT < 0.1) p.low = 1; o.CL = R.cl1(R.AC[o.ac], o.kt) * p.low; if (demoT > (S.demo === 'drop' ? 5.2 : 7.5) || s.ph < -60 * DEG) { note = ''; restart(); return; } }
      else if (S.demo && !S.man) { const q = script(s, demoT, S.twin === 'c172' ? 'ask' : o.ac); note = i ? note : q.ph; u = { a: q.a, co: i ? S.twin === 'rud' : S.co }; }
      else u = { a: S.a, d: S.d, co: S.co };
      R.step(o, s, u, h); if (Math.abs(s.ph) > 75 * DEG && S.demo !== 'drop') { s.ph = clamp(s.ph, -75 * DEG, 75 * DEG); s.p = 0; }
    });
    if (S.man) flyStep(h); if (++trN % 5 === 0) { TR.push([P[0].s.be / DEG, S.twin ? P[1].s.be / DEG : null]); if (TR.length > 110) TR.shift(); }
  }
  if (acc > 0.3) acc = 0;
}

/* ---------- Zeichnen ---------- */
const TILT = 4, cB = lin('#1d9bf0'), cG = lin('#22c55e'), cR = lin('#e0364b'), _c = new T.Color();
function drawCraft(i, dt) {
  const p = P[i], s = p.s, id = i ? cfg2().ac : S.ac, C = p.C = craft(id, i), W = s.W || R.wing(i ? cfg2() : cfg(), R.deflect(cfg(), 0), { kt: S.kt, n: 1, p: 0 }), d = s.de || R.deflect(cfg(), 0); s.W = W; s.de = d; C.g.visible = true;
  const gap = S.twin ? 0.62 * Math.max(SPAN[S.ac], SPAN[cfg2().ac]) : 0; C.g.position.set(0, 0, S.twin ? (i ? gap : -gap) : 0);
  C.M.pose(d, s.d * R.AC[id].dmax, S.kt); C.M.step(dt); C.body.rotation.set(s.ph, s.be, clamp(W.al / DEG - (id === 'c172' ? 5 : 6), -6, 12) * DEG * (S.place === 'sky' ? 0.8 : 1));
  const pilot = S.view === 'pilot', on = S.path && !pilot && !['wl', 'wr'].includes(S.view); C.path.visible = C.nose.visible = on; C.fan.visible = on && Math.abs(s.be) > 0.6 * DEG; C.fan.set(s.be); C.nose.parent.rotation.y = s.be; if (C.M.yarn) C.M.yarn.rotation.y = clamp(-s.be * 1.15, -1, 1); if (C.M.crew) C.M.crew[0].visible = !pilot;
  C.yaw.set(on && S.lift && !S.twin ? clamp((W.Cn) * 90, -0.55, 0.55) * (Math.abs(W.Cn) > 0.0006 ? 1 : 0) : 0); C.yaw.visible = C.yaw.visible && !!S.lift;
  if (i) return; const a = R.AC[id], h = a.b / 2, mean = a.S * W.CL / a.b, k = a.b * 0.15 / Math.max(0.2, mean), at = (L, y) => { const u = (y + h) / a.dy - 0.5, j = clamp(Math.floor(u), 0, R.N - 2); return lerp(L[j], L[j + 1], clamp(u - j, 0, 1)); };
  for (const q of C.L) { const L = at(W.L, q.y), t = clamp((q.y * W.tilt - at(W.w, q.y)) * TILT, -0.75, 0.75), B = C.M.top(q.y, 0.27), show = S.lift && !pilot && S.view !== 'top' && L * k > 0.02 * a.b * 0.15; q.a.set(B, V(Math.sin(t), Math.cos(t), 0), show ? L * k : 0); q.t = t; if (show) { const u = ['drop', 'push'].includes(S.demo) ? -at(W.sep, q.y) : clamp((t + 0.11) / 0.32, -1, 1); _c.copy(cB).lerp(u < 0 ? cR : cG, Math.abs(u)); q.a.userData.mat.color.copy(_c); q.a.userData.mat.emissive.copy(_c); } }
  for (const sd of [-1, 1]) { const y = sd * h * 0.86, t = clamp(y * W.tilt * TILT, -0.75, 0.75), E = C.M.top(y, -0.12), dir = V(-Math.cos(t), Math.sin(t), 0), l = a.b * 0.2; C.wind[sd].set(E.clone().addScaledVector(dir, -l), dir, S.wind && !pilot ? l : 0); }
  // Der Flügel, der zurückgehalten wird
  const sd = W.Cn < 0 ? -1 : 1, f = clamp(Math.abs(W.Cn) * 26, 0, 0.3) * a.b, y = sd * h * (id === 'b779' ? 0.6 : 0.72); C.drag.set(C.M.te(y).add(V(-0.01 * a.b, 0, 0)), V(-1, 0, 0), S.hud === 'bars' && !pilot && f > 0.018 * a.b ? f : 0); C.dragS = sd;
  const r = s.d * a.b * (id === 'b779' ? 0.12 : 0.13), sg = r > 0 ? 1 : -1; C.rud.set(C.M.fin.clone().add(V(0, 0, sg * (Math.abs(r) + 0.02 * a.b))), V(0, 0, -sg), !pilot && Math.abs(r) > 0.008 * a.b && (S.co || S.man || S.d) ? Math.abs(r) : 0);
}
function hideSky() { for (const k in CR) CR[k].g.visible = false; }
let hd = 0;
function placeSky(dt) { simulate(dt); for (const k in CR) CR[k].g.visible = false; drawCraft(0, dt); if (S.twin) drawCraft(1, dt); hd = P[0].s.chi; }
