// Ablauf: aus Zustand und Zeit S.t wird alles an seine Stelle gesetzt. RUN.T = Länge des Ablaufs in s.
terrain.position.y = -0.08;   // Wiese knapp unter dem Belag, sonst sticht sie aus der Nähe durch
const RUN = { T: 60, y: null, f: null }, TR = { done: false, id: null, K: null, a: null, score: { n: 0, ok: 0 } }, LTH = 1.2;   // LTH: Zeit, zu der das einzelne Rad trifft
const cur = { s: null, p: null, wk: null };
function recompute() {
  if (S.mode === 'run') RUN.T = FOD.T_END;
  else if (S.mode === 'tyre') { RUN.y = FOD.strike(S.y.o, S.y.kt, S.y.ty); RUN.T = LTH + 1.3; }
  else if (S.mode === 'eng') { RUN.T = 6; const y = JD.y, z = -Math.abs(JD.z); setSog(S.e.d, y, z); }
  else if (S.mode === 'find') { const R = RUN.f = FOD.find(Object.assign({ dark: U.uDark.value > 0.5 }, S.f)); RUN.T = R.T; FINDO.forEach((g, i) => { const o = R.L[i]; if (g.k !== o.k) { while (g.children.length) g.remove(g.children[0]); g.add(makePart(o.k)); g.k = o.k; } g.position.set(o.x, 0.02, o.z); g.rotation.y = o.a; }); }
  else if (S.mode === 'clear') RUN.T = S.c.tool === 'hand' ? 11 : 14; else RUN.T = 6;
  S.t = clamp(S.t, 0, RUN.T); changed();
}
/* Schilder an der Piste */
const _cg = new T.PlaneGeometry(1, 1); _cg.translate(0, 0.5, 0); _cg.rotateY(Math.PI / 2);
const curtain = (x, h, c, on, txt, cls) => { const m = new T.Mesh(_cg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { uC: { value: new T.Color(c) } }, vertexShader: 'varying vec2 vU; void main(){ vU = vec2(position.z + 0.5, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; varying vec2 vU; void main(){ float v = vU.y, e = min(vU.x, 1.0 - vU.x), a = 0.45 * pow(1.0 - v, 1.8); a = max(a, 0.9 * (1.0 - smoothstep(0.004, 0.008, e)) * (1.0 - v)); a = max(a, 1.0 - smoothstep(0.02, 0.035, v)); gl_FragColor = vec4(uC, a); }' })); m.position.set(x, 0.1, 0); m.scale.set(1, h, RW.W + 14); m.renderOrder = 23; m.frustumCulled = false; scene.add(m); const l = label('v ' + cls, () => V(x, h + 3, -RW.H - 7), () => m.visible, 2); setLabel(l, txt); return { m, on }; };
const CURT = [curtain(FOD.xOf('v1'), 26, '#3f7dff', () => S.view === 'over', 'V1 <small>150 kt</small>', ''), curtain(1722, 34, '#ff3b52', () => S.view === 'over', 'Titanium strip <small>1,722 m</small>', 'red'), curtain(FOD.xOf('lof'), 26, '#16a34a', () => S.view === 'over', 'Lift-off <small>2,900 m</small>', 'grn')];
FOD.MAP.forEach(([x, z, n, s], i) => { const l = label('dim', () => V(x, 6, z + (i % 2 ? 80 : -110)), () => S.mode === 'run' && S.view === 'map', 1); setLabel(l, `${n} <small>${s}</small>`, ['#ff3b52', '#ff9c1a', '#5b6573', '#16a34a'][i]); });
/* Namen */
const wp = (o, y) => { const p = V(); o.getWorldPosition(p); p.y += y || 0; return p; }, loc = (x, y, z) => craft.localToWorld(V(x, y, z));
const LBL = {
  con: label('ac own', () => craft.position.clone().add(V(0, 15 * craft.scale.x, 0)), () => craft.visible && /^(over|side)$/.test(S.view), 0),
  w2: label('tag', () => loc(WX, 1.35, WZ), () => S.mode === 'run' && S.view === 'wheel', 1), strip: label('tag', () => V(1722, 0.35, WZ), () => S.mode === 'run' && S.view === 'wheel' && Math.abs(craft.position.x + WX - 1722) < 7, 0),
  pc: label('tag', () => cur.pp || V(), () => !!cur.pp && /^(wheel|tank|lab|low)$/.test(S.view), 0), tk: label('tag', () => loc(TK5.I.x + 1.2, TK5.I.y + 0.7, TK5.I.z), () => S.mode === 'run' && /^(tank|wheel)$/.test(S.view), 1),
  tear: label('tag', () => loc(TK5.B.x, TK5.B.y - 0.15, TK5.B.z), () => S.mode === 'run' && S.view === 'tank' && S.t > FOD.HIT + 0.07, 1), fire: label('tag', () => loc(TK5.B.x - 26, 11, TK5.B.z), () => S.mode === 'run' && /^(chase|side)$/.test(S.view) && FOD.run(S.t).fire > 0.5, 1),
  lo: label('tag', () => V(LX, 0.4, 0), () => S.mode === 'tyre' && S.t < LTH + 0.01, 0), sk: label('tag', () => LW.g.localToWorld(V(-0.6, LTG[1] + 0.25, 0.4)), () => S.mode === 'tyre' && S.view === 'lab', 2),
  eo: label('tag', () => EOBJ[S.e.o].position.clone().add(V(0, 0.35, 0)), () => S.mode === 'eng' && !cur.sw, 0), ez: label('tag', () => V(EX + FOD.PWR[S.e.p].r * FOD.lift[S.e.o] * 0.72, 0.15, -Math.abs(JD.z) - FOD.PWR[S.e.p].r * FOD.lift[S.e.o] * 0.66), () => S.mode === 'eng' && S.view === 'efront', 1),
  car: label('ac own', () => (S.mode === 'clear' && S.c.tool === 'swp' ? SWP : CAR).g.position.clone().add(V(0, 3.4 * CAR.g.scale.x, 0)), () => S.mode === 'find' && CAR.g.visible && S.view !== 'fcar', 0),
  late: label('v red', () => V(520, 4, 5), () => S.mode === 'find' && /^(fover|fsens)$/.test(S.view) && S.t >= 75, 1),
  cs: label('tag', () => cur.cp || V(), () => S.mode === 'case' && !!cur.cp, 0),
};
setLabel(LBL.w2, 'Wheel 2', C.b); setLabel(LBL.strip, 'Titanium strip', C.bad); setLabel(LBL.tk, 'Tank 5 <small>nearly full</small>', '#ff9c1a'); setLabel(LBL.tear, 'Torn out from the inside', '#ff2f4e'); setLabel(LBL.fire, 'Fire', '#ff6a1a'); setLabel(LBL.sk, 'Wing skin', '#8c9cab'); setLabel(LBL.ez, 'Suction reaches this far', '#ff3b52'); setLabel(LBL.late, 'New strip <small>after 75 s</small>');
FOD.KINDS.forEach((k, i) => { const l = label('tag', () => ROWO[k].position.clone().add(V(0, 0.32, 0)), () => S.mode === 'clear' && ROWO[k].visible && ROWO[k].scale.x > 0.9 && (S.view !== 'rside' || S.t > 7.5 && ROWO[k].position.x < CX + 5), 1 + i % 2); setLabel(l, `${FOD.OBJ[k].n} <small>${FOD.OBJ[k].mat}</small>`, ({ steel: '#2f7de1', titanium: '#ff3b52' })[FOD.OBJ[k].mat] || '#8c9cab'); });

function bigK(p, len) { if (!/^(over|fover|fsens)$/.test(S.view)) return 1; const d = camera.position.distanceTo(p); return clamp((phone() ? 62 : 86) * PX.k * d / len, 1, len > 30 ? 6 : 30); }
function shade(i, x, z, h, a, k) { const b = blobs[i]; b.visible = h < 120; b.position.set(x, 0.06, z); b.rotation.z = a; b.scale.set(k, k, 1); b.material.opacity = 0.85 * (1 - h / 120); }
function placeAll() {
  const m = S.mode, ap = m === 'run', cs = m === 'case' ? TR.K.scene : ''; craft.visible = ap; JETG.visible = m === 'eng' || /^(tower|apron)$/.test(cs); GR.visible = ap; STRIPO.visible = ap; LABG.visible = m === 'tyre'; blobs.forEach(b => { b.visible = false; });
  ZONE.visible = ZRIM.visible = m === 'eng'; VORT.q.visible = m === 'eng'; FOD.KINDS.forEach(k => { EOBJ[k].visible = m === 'eng' && k === S.e.o || m === 'case' && k === TR.K.o && cs !== 'car'; EOBJ[k].scale.setScalar(1); ROWO[k].visible = m === 'clear'; LOBJ[k].visible = k === S.y.o; });
  FINDO.forEach(g => { g.visible = m === 'find' || cs === 'car' && false; }); for (const s of SENS.radar) s.g.visible = m === 'find' && S.f.m === 'radar'; for (const s of SENS.cam) s.g.visible = m === 'find' && S.f.m === 'cam';
  CAR.g.visible = m === 'find' && /^(car|mob)$/.test(S.f.m) || m === 'clear' && S.c.tool !== 'swp' || /^(found|car)$/.test(cs); SWP.g.visible = m === 'clear' && S.c.tool === 'swp'; SEEN.visible = m === 'find' && S.f.m === 'car' && S.view !== 'fcar'; RSEE.visible = m === 'find' && S.f.m === 'mob' && S.view !== 'fcar'; CAR.X.mag.visible = m === 'clear' && S.c.tool === 'mag'; CAR.X.mt.visible = m === 'clear' && S.c.tool === 'mt'; CAR.X.mob.visible = m === 'find' && S.f.m === 'mob'; CURT.forEach(c => { c.m.visible = ap && c.on(); }); CAR.g.scale.setScalar(1); cur.pp = null; cur.cp = null; cur.sw = false; dots([]);
  if (ap) placeRun(); else { for (const k in FV) FV[k].set(0); if (m === 'tyre') placeTyre(); else if (m === 'eng') placeEng(); else if (m === 'find') placeFind(); else if (m === 'clear') placeClear(); else placeCase(); }
}
function placeRun() {
  const s = cur.s = FOD.run(S.t), u = S.t - FOD.HIT, k = bigK(V(s.x, 0, 0), 62), close = /^(wheel|tank)$/.test(S.view); craft.scale.setScalar(k); craft.position.set(s.x - (close ? 0 : 0), s.h, s.z); craft.rotation.set(0, 0.03 * smooth(S.t, 42.5, 44) * (1 - smooth(S.t, 46, 49)), s.th * DEG); craft.updateMatrixWorld(true);
  const d = s.x + WX - 1722, P = WH.set(d, u, s.gs, { sev: 'burst', kg: 4.5 }, TK5.tg); if (P && u < 1.3) cur.pp = WH.g.localToWorld(WH.at.clone()).add(V(0, 0.15, 0)); setLabel(LBL.pc, 'Tyre piece <small>4.5 kg</small>', '#ff3b52'); if (CON) CON.GEAR.roll.forEach((w, i) => { if (i !== 6) w.rotation.z = -d / (i < 2 ? 0.39 : 0.6); });
  STRIPO.position.set(1722, u > 0 ? 0.02 + Math.max(0, 9 * Math.min(u, 0.6) - 16 * Math.min(u, 0.6) ** 2) * 0.3 : 0.02, WZ + (u > 0 ? 0.6 * Math.min(u, 0.6) : 0)); STRIPO.scale.setScalar(S.view === 'map' ? 1 : 1);
  TK5.set(u - 0.044, S.view === 'tank' || S.view === 'wheel'); FV.jet.set(close ? 0.9 * smooth(u, 0.07, 0.16) : 0); FV.spray.set(0.85 * s.leak * (1 - s.fire * 0.7)); FV.fire.set(0.98 * s.fire); FV.smoke.set(0.72 * smooth(S.t, 41.1, 43)); FV.dust.set(0.5 * smooth(u, 0.1, 0.5) * (1 - smooth(S.t, 43, 46)));
  const all = S.view === 'map'; for (const q of Object.values(MRK)) { const e = all ? q.x1 : Math.min(q.x1, s.x - 4), L = e - q.x0; q.visible = L > 1; if (L > 1) q.scale.x = L; if (q.material.map) { q.material.map.wrapS = T.RepeatWrapping; q.material.map.repeat.x = Math.max(1, L / 60); } }
  shade(0, s.x + 2, s.z, s.h, 0, 1.4 * k); blobs[0].scale.y = 0.9 * k; setLabel(LBL.con, `Concorde <small>${s.h > 3 ? fmt(s.h / FT) + ' ft' : Math.round(s.v) + ' kt'}</small>`);
  if (all) { craft.visible = false; blobs[0].visible = false; for (const k in FV) FV[k].set(0); dots(FOD.MAP.map(([x, z], i) => ({ p: V(x, 0.5, z), c: ['#ff3b52', '#ff9c1a', '#5b6573', '#16a34a'][i], s: 2 }))); } sunAt(craft.position, close ? 9 : 40 * k);
}
function placeTyre() {
  const R = RUN.y, u = S.t - LTH, d = R.v * u; LW.g.position.set(LX + d, 0.6, 0); LW.g.updateMatrixWorld(true); const P = LW.set(d, u, R.v, R, LTG); if (P && u < 1.2 && (!P.on || R.kg > 2)) cur.pp = LW.g.localToWorld(LW.at.clone()).add(V(0, 0.15, 0)); if (R.kg && R.kg < 2) { LW.bits.forEach((b, i) => { if (!i && P && !P.on) { b.visible = true; b.position.set(...P.p); } }); }
  const hitS = P && u > P.ti; SKIN.d.visible = !!hitS; SKIN.h.visible = !!hitS && R.E > 15; setLabel(LBL.pc, `Tyre piece <small>${R.kg} kg</small>`, '#ff3b52'); setLabel(LBL.lo, `${FOD.OBJ[S.y.o].n}`, C.bad); LOBJ[S.y.o].position.y = 0.02; sunAt(LW.g.position, 7); cur.s = { x: LX + d };
}
const JX = EX - (21.97 - JD.x) - 1.5;
function placeEng() {
  const y = JD.y, z = -Math.abs(JD.z), p = FOD.PWR[S.e.p], r = p.r * FOD.lift[S.e.o], o = EOBJ[S.e.o], hit = FOD.suck(S.e.o, S.e.p, S.e.d), t = S.t; JETG.position.set(JX, 0, 0); JETG.rotation.y = 0; JETG.scale.setScalar(1); shade(0, JX + 2, 0, 0, 0, 1); ZONE.position.set(EX - 0.1, 0.06, z); ZRIM.position.set(EX - 0.1, 0.07, z); ZONE.rotation.y = ZRIM.rotation.y = Math.PI; ZONE.scale.set(r, 1, r); ZRIM.scale.set(r, 1, r); VORT.m.uniforms.uA.value = 0.9 * p.w * smooth(t, 0, 0.8) * (hit ? 1 : 0.35); FANS.target = 0.3 + 1.6 * p.w;
  const q = hit ? clamp((t - 1.6) / 1.9, 0, 1) : 0, e = q * q * q; if (q > 0 && q < 1) { SOG.getPoint(e, o.position); o.rotation.set(t * 7, t * 9, t * 5); } else { o.position.set(EX + S.e.d, 0.02 + (hit ? 0 : 0.01 * Math.abs(Math.sin(t * 9)) * p.w), z); o.rotation.set(0, 0.6, 0); } o.visible = q < 1; o.scale.setScalar(1.6); cur.sw = q >= 1; cur.q = q; setLabel(LBL.eo, `${FOD.OBJ[S.e.o].n} <small>${S.e.d.toFixed(1)} m ahead</small>`, hit ? C.bad : C.ok); sunAt(V(EX, 0, z), 14); cur.s = { x: EX };
}
const FCOL = { wait: '#ffffff', ok: '#19c060', miss: '#ff2f4e' };
function placeFind() {
  const R = RUN.f, t = S.t, end = t >= RUN.T - 0.01, car = /^(car|mob)$/.test(S.f.m), L = []; let n = 0; R.L.forEach((o, i) => { const on = t >= o.t0, f = o.at !== null && t >= o.at; if (f) n++; FINDO[i].visible = on; if (on) { const gone = car && !f && (R.pass === 1 ? cur.p && FOD.carAt(R, t).x > o.x + 5 : end); L.push({ p: V(o.x, 0.4, o.z), c: f ? FCOL.ok : end || gone ? FCOL.miss : FCOL.wait, s: o.late && !f ? 2 : 1 }); } }); cur.n = n; // Fahrersitz: ein grüner Punkt, sobald der Fahrer etwas sieht
  if (S.view === 'fcar') { dots(R.L.filter(o => o.at !== null && t >= o.t0 && o.at - t < 70 / R.v && o.at - t > -0.2).map(o => ({ p: V(o.x, 0.2, o.z), c: FCOL.ok }))); } else dots(L);
  if (car) { const p = cur.p = FOD.carAt(R, t), k = bigK(V(p.x, 0, p.z), 5.3); CAR.g.position.set(p.x, 0, p.z); CAR.g.rotation.y = p.a; CAR.g.scale.setScalar(k); SEEN.scale.setScalar(1 / Math.max(1, k * 0.25)); RSEE.scale.setScalar(1 / k); CAR.WL.forEach(w => { w.rotation.z = -p.x / 0.39; }); sunAt(CAR.g.position, 12 * k); setLabel(LBL.car, `${FOD.METH[S.f.m]} <small>${Math.round(R.v * 3.6)} km/h</small>`); cur.s = { x: p.x }; }
  else { cur.p = null; cur.s = { x: 2100 }; const ph = (t % FOD.SCAN) / FOD.SCAN; for (const s of SENS.radar) { s.f.rotation.y = ph * Math.PI; s.h.rotation.y = s.f.rotation.y; } for (const s of SENS.cam) camFan(s, -300 + 600 * ph); sunAt(V(2100, 0, 62), 20); }
}
const toolX = { mag: 2.95, swp: -0.55, mt: -4.7 };
function placeClear() {
  const t = S.t, w = S.c.tool, V_ = SWP.g.visible ? SWP : CAR; if (w === 'hand') { CAR.g.position.set(CX - 6, 0, 3.4); CAR.g.rotation.y = 0; } else { const x = CX - 13 + 2.9 * t; V_.g.position.set(x, 0, 0); V_.g.rotation.y = 0; V_.WL.forEach(q => { q.rotation.z = -x / 0.42; }); if (w === 'swp') SWP.BR.forEach((b, i) => { b.rotation.y = t * 9 * (i ? 1 : -1); }); }
  const tx = V_.g.position.x + (toolX[w] || 0); let n = 0; FOD.KINDS.forEach((k, i) => { const o = ROWO[k], h = o.userData.home, tk = FOD.takes(w, k), at = w === 'hand' ? 0.8 + i * 1.1 : (h.x - (CX - 13) - toolX[w]) / 2.9, u = t - at; let q = 0; o.position.copy(h); o.scale.setScalar(1); if (tk && u > 0) { n++; q = clamp(u / (w === 'hand' ? 0.9 : 0.25), 0, 1); o.position.y += (w === 'hand' ? 1.1 : 0.12) * q; if (w === 'mag') { o.position.x = tx + (i % 2 ? 0.03 : -0.03); } o.scale.setScalar(w === 'mag' ? 1 : 1 - 0.95 * smooth(q, 0.55, 1)); o.visible = q < 1 || w === 'mag'; } }); cur.n = n; cur.s = { x: V_.g.position.x }; sunAt(V(CX + 4, 0, 0), 12);
}
const TWZ = RW.twZ;
function placeCase() {
  const K = TR.K, t = S.t, o = EOBJ[K.o]; cur.s = { x: 0 }; o.rotation.set(0, 0.7, 0);
  if (K.scene === 'pilot') { const v = K.id === 'bang' ? 80 : 31, x = (K.id === 'bang' ? 1300 : 700) + v * (TR.done && K.id === 'roll' ? t - t * t / 12 : t); cur.eye = V(x, 5.4, 0); o.visible = K.id === 'roll'; o.position.set(1100, 0.02, 0.4); if (o.visible) { cur.cp = V(1100, 0.8, 0.4); setLabel(LBL.cs, 'Metal strip', C.bad); dots([{ p: V(1100, 0.3, 0.4), c: '#ff2f4e', s: 2 }]); } sunAt(cur.eye, 40); }
  else if (K.scene === 'final') { cur.eye = V(-4650 + 72 * t, 244 - 3.8 * t, 0); o.visible = false; cur.cp = V(1400, 4, 6); setLabel(LBL.cs, 'Debris reported', C.bad); dots([{ p: V(1400, 0.4, 6), c: '#ff2f4e', s: 2 }]); }
  else if (K.scene === 'tower') { JETG.position.set(980, 0, 0); JETG.rotation.y = 0; shade(0, 982, 0, 0, 0, 1); o.position.set(1160, 0.02, -4); cur.cp = V(1160, 2, -4); setLabel(LBL.cs, 'Bump reported here', C.bad); dots([{ p: V(1160, 0.4, -4), c: '#ff2f4e', s: 2 }]); sunAt(JETG.position, 40); }
  else if (K.scene === 'found') { CAR.g.position.set(CX - 4.6, 0, -2.3); CAR.g.rotation.y = 0; o.position.set(CX, 0.02, 0.2); cur.cp = V(CX, 0.4, 0.2); setLabel(LBL.cs, 'Metal strip with rivet holes', C.bad); sunAt(V(CX, 0, 0), 9); }
  else if (K.scene === 'car') { CAR.g.position.set(110, 0, -RW.H - 45); CAR.g.rotation.y = -Math.PI / 2; sunAt(CAR.g.position, 9); }
  else { const walk = K.id === 'walk'; JETG.position.set(600, 0, TWZ); JETG.rotation.y = 0; shade(0, 602, TWZ, 0, 0, 1); if (walk) { o.position.set(600 + 1.5, 0.02, TWZ + 13); o.visible = false; cur.cp = V(600 + 1.6, 4.1, TWZ + 10.5); setLabel(LBL.cs, 'Fuel cap missing', C.bad); } else { o.position.set(619, 0.02, TWZ + 5.6); o.scale.setScalar(2.2); cur.cp = V(619, 0.6, TWZ + 5.6); setLabel(LBL.cs, 'Gravel', C.bad); dots([0, 1, 2, 3, 4, 5, 6].map(i => ({ p: V(615 + i * 2.1, 0.15, TWZ + 5.6 + 2.4 * Math.sin(i * 2.1)), c: '#ff9c1a' }))); } sunAt(JETG.position, 40); }
}
