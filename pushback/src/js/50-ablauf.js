// Ablauf je Ort: Lage der Flugzeuge, Fahrzeuge, Menschen, Strahl, Warnringe, Licht. Lokale Orte (lx, lz) sind auf das Flugzeug bezogen: Nase +x, links −z.
const T0 = () => S.mode === 'push' ? PB.T0P[S.pv] : 0;
const TMAX = () => ({ blast: PB.BT, stand: 0, arr: PB.TA[S.av], push: PB.TP[S.pv], leave: PB.LT }[S.mode] || 0);
// Der Boden ist ein riesiges Rechteck. Als ein einziges Feld wird seine Tiefe ungenau und er verschluckt Markierungen: feines Gitter am Stand, grob in der Ferne
LAND.traverse(o => { if (o.material !== groundM) return; const e = [-20000, -4000, -900, -450, -260, -180, -120, -90, -60, -40, -20, 0, 20, 40, 60, 90, 130, 260, 900, 4000, 20000], n = e.length - 1, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setXY(k, e[k % (n + 1)] - LAND.position.z, e[n - Math.floor(k / (n + 1))] - LAND.position.x); g.computeBoundingSphere(); o.geometry = g; });
let shadowT = 0;
const { K, A, B } = PB, MX = PB.MX, NX = PB.NX;
const BZ = 30, bx0 = () => S.th === 'to' ? -255 : PB.TWX;   // Strahl: auf dem Rollweg, bei Startschub auf der Piste
const own = () => S.mode === 'blast' && S.ac === 'b777' ? craft('b777') : S.mode === 'stand' && S.st === 'prop' ? craft('dash') : S.mode === 'leave' ? craft('b777') : ACF;
const L2W = (g, x, y, z) => V(x, y, z).applyEuler(g.rotation).add(g.position);
const one = (ac) => PB.AC[ac].one;   // Seite des einzelnen Triebwerks
/* ---------- Leute ---------- */
const CAST = [['hs', '#26344d', '#232c3d', '#d4f02a'], ['w1', '#26344d', '#232c3d', '#ff7a1a'], ['w2', '#26344d', '#232c3d', '#ff7a1a'], ['dr', '#26344d', '#232c3d', '#d4f02a'], ['dr2', '#26344d', '#232c3d', '#d4f02a'], ['mar', '#26344d', '#232c3d', '#ff7a1a'], ['ld', '#26344d', '#232c3d', '#d4f02a'], ['gp', '#26344d', '#232c3d', '#d4f02a'], ['v1', '#26344d', '#232c3d', '#d4f02a'], ['v2', '#3d4a5c', '#232c3d', '#ff7a1a'], ['v3', '#26344d', '#232c3d', '#d4f02a'], ['cw', '#f3f5f7', '#1c2433', '#d4f02a']], PIX = {};
{ const q = new T.Color(), HA = ['#2a1c14', '#5a3d24', '#1a1512', '#8a6a42'], put = (k, i, h, two) => { q.copy(lin(h)); if (two) { HM.IM[k].setColorAt(2 * i, q); HM.IM[k].setColorAt(2 * i + 1, q); } else HM.IM[k].setColorAt(i, q); }; CAST.forEach(([id, sh, tr, v], i) => { PIX[id] = i; put('torso', i, sh); put('arm', i, sh, 1); put('thigh', i, tr, 1); put('shin', i, tr, 1); put('hair', i, HA[i % 4]); put('vest', i, v); }); }
const WANDS = Array.from({ length: 6 }, () => { const m = mesh(new T.CapsuleGeometry(0.035, 0.42, 4, 10), mStd('#ff5a1a', { emissive: '#ff4a10', emissiveIntensity: 1.8 }), scene); m.visible = false; return m; }); let wn = 0;
const ARM = { up: [2.75, 2.75], cross: [2.95, 2.95], thumb: [0.05, 2.6], side: [0.05, 1.45], both: [1.5, 1.5] }, UPV = V(0, 1, 0), _w = V(0, 0, 0);
// o: { ar, lean, ph, wands, F }; yaw 0 = +x
function put1(id, x, y, z, yaw, pose, o) {
  o = o || {}; const i = PIX[id], sit = pose === 'sit' || pose === 'pilot0', b = pose === 'walk' ? HM.walk(o.ph || 0, 0.5) : pose === 'run' ? HM.walk(o.ph || 0, 0.85) : pose === 'pilot0' ? HM.POSE.pilot : HM.POSE[pose] || pose, p = { th: b.th.slice(), kn: b.kn.slice(), ar: (o.ar || b.ar).slice(), vest: 0.12 }; let lean = o.lean || (pose === 'kneel' ? 0.3 : pose === 'write' ? 0.08 : pose === 'run' ? 0.16 : 0), hy = sit ? 0.53 : pose === 'kneel' ? 0.5 : HIP, hx = 0;
  if (o.fall !== undefined) { lean = -o.fall * 1.5; p.th = [-lean, -lean]; hy = 0.12 + (HIP - 0.12) * Math.cos(lean); hx = Math.sin(lean) * HIP; p.ar = [o.fall * 2.2, o.fall * 1.8]; }
  const P = V(x + Math.cos(yaw) * hx, y + hy, z - Math.sin(yaw) * hx); HM.set(i, P, yaw, lean, p, o.F);
  if (o.wands) for (const s of [0, 1]) { const m = WANDS[wn++], a = p.ar[s]; if (!m) return; const tilt = (o.cross ? -0.75 : 0.12) * (s ? 1 : -1), sx = 0.12 * Math.cos(a) + 0.55 * Math.sin(a), sy = 0.5 + 0.12 * Math.sin(a) - 0.55 * Math.cos(a), sz = (s ? 1 : -1) * 0.205, dx = Math.sin(a + 0.35), dy = -Math.cos(a + 0.35), c = Math.cos(yaw), n = Math.sin(yaw); _w.set(dx * c + tilt * n, dy, -dx * n + tilt * c).normalize(); m.quaternion.setFromUnitVectors(UPV, _w); m.position.set(P.x + sx * c + sz * n, P.y + sy, P.z - sx * n + sz * c).addScaledVector(_w, 0.22); m.visible = true; }
}
const inF = (g, id, lx, lz, yaw, pose, o) => { const p = L2W(g, lx, 0, lz); put1(id, p.x, 0, p.z, yaw + g.rotation.y, pose, o); };
// Weg durch Punkte [Zeit, x, z]: Ort, Blick in Laufrichtung, läuft
function way(P, t, run) { let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), dx = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dz), mv = L > 0.05 && u > 0 && u < 1; return { x: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), yaw: L > 0.05 ? Math.atan2(-dz, dx) : null, mv, ph: u * L * (run ? 3 : 4.2) }; }
const go1 = (g, id, P, t, yaw, pose, o, run) => { const q = way(P, t, run); inF(g, id, q.x, q.z, q.mv ? q.yaw : yaw, q.mv ? run ? 'run' : 'walk' : pose, q.mv ? { ph: q.ph, wands: o && o.wands } : o); return q; };
/* ---------- Schlepper und Stangen ---------- */
const setTug = (g, x, z, yaw) => { g.visible = true; g.position.set(x, 0, z); g.rotation.y = yaw; };
const relS = r => { let d = r; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
// Wegfahren nach dem Trennen: lokale Punkte, Zeit 0 … 1
const LEAVE = new T.CatmullRomCurve3([V(NX + PB.BAR, 0, 0), V(25, 0, 0), V(30, 0, -2), V(33.5, 0, -7), V(34.5, 0, -14), V(34.5, 0, -22)]), CLEARP = new T.CatmullRomCurve3([V(NX + PB.BAR, 0, 0), V(25, 0, 0.6), V(28.5, 0, 4), V(27, 0, 9.5), V(20, 0, 11.6), V(13, 0, 11.4), V(6.6, 0, 9.6)]);
function pushTug(p, wa, ta, t) {   // Schlepper und Stange in der Welt; nach dem Trennen auf einer Kurve
  const tb = S.tug === 'tbl' && S.pv !== 'pin' && S.pv !== 'brake'; TBL.visible = tb; TUG.visible = TOWB.visible = !tb; const v = S.pv;
  if ((v === 'ok' || v === 'clear') && t > K.pull) { const cur = v === 'ok' ? LEAVE : CLEARP, u = clamp((t - K.pull) / (v === 'ok' ? 13 : 9), 0, 1), e = v === 'ok' ? smooth(u, 0, 1) : u * u * (2 - u), q = cur.getPointAt(e), d = cur.getTangentAt(Math.min(1, e)), w = L2W(ACF, q.x, 0, q.z), y = Math.atan2(-d.z, d.x) + ACF.rotation.y;
    if (tb) { const b = L2W(ACF, q.x - PB.BAR * d.x, 0, q.z - PB.BAR * d.z); setTug(TBL, b.x, b.z, y); } else { setTug(TUG, w.x, w.z, y); setTug(TOWB, w.x - PB.BAR * Math.cos(y), w.z + PB.BAR * Math.sin(y), y); } return; }
  const far = v === 'ok' ? 10 * (1 - smooth(t, 3.4, K.conn)) : 0;   // Stift zuerst: Schlepper und Stange kommen danach
  if (tb) setTug(TBL, p.nx + far, p.nz, wa); else { setTug(TOWB, p.nx + far, p.nz, wa); setTug(TUG, p.hx + far, p.hz, ta); }
}
/* ---------- Orte ---------- */
const HIDE = () => [NB, PUSHG, GPU, CABLE, LOADER, TRAIN, STAIRS, CHN, ...CHM, ...CONES, ...Object.values(OBJG), ...Object.values(BIG), PINF, RING, GAPL, BRG.g || BRG];
function applyMode() {
  const m = S.mode, o = own(); HIDE().forEach(g => { g.visible = false; }); ACF.visible = o === ACF || m === 'leave' || m === 'blast'; o.visible = true; NB.visible = m !== 'leave'; BRG.visible = true; steer(0); BRG.set(0); BRG2.set(1); setPose(NB, { x: MX, z: -44, a: 0 }, MX); SHEAR.visible = FAN.visible = false;
  if (ACF !== o || m === 'stand' || m === 'leave') setPose(ACF, { x: MX, z: 0, a: 0 }, MX);
  if (m === 'blast') { const c = PB.AC[S.ac]; setPose(o, { x: bx0(), z: BZ, a: -Math.PI / 2 }, c.mx); OBJG[S.obj] && (OBJG[S.obj].visible = true); if (S.obj === 'c172') { const p = craft('c172'); p.visible = true; } if (o !== ACF) { BRG.set(1); } }
  if (m === 'stand') { CONES.forEach((c, i) => { c.visible = S.st !== 'prop'; c.position.set(CONEP[i][0], 0, CONEP[i][1]); }); chocks(1, S.st !== 'prop'); if (S.st === 'clr') { BRG.set(1); GPU.visible = LOADER.visible = TRAIN.visible = true; GPU.position.set(25.2, 0, 4.8); GPU.rotation.y = Math.PI; CABLE.visible = true; LOADER.position.set(12.84, 0, 7.4); LOADER.rotation.y = Math.PI / 2; TRAIN.position.set(12.6, 0, 14.4); TRAIN.rotation.y = 0; } else { TRAIN.visible = true; TRAIN.position.set(35.4, 0, 9); TRAIN.rotation.y = Math.PI / 2; } }
  if (m === 'leave') { STAIRS.visible = true; STAIRS.position.set(-14.1, 0, -3.52); BRG.set(1); chocks(1, true); CONES.forEach((c, i) => { c.visible = i !== 5; c.position.set(CONEP[i][0], 0, CONEP[i][1]); }); }
  if (m === 'push') { PUSHG.visible = true; [TUG, TOWB, TBL, TUG2, TOWB2].forEach(g => { g.visible = false; }); }
  shadowT = 0;
}
function chocks(u, all) { CHN.visible = u > 0; CHN.position.set(NX, 0, 0); CHM.forEach((c, i) => { c.visible = u > 0.5 && all; c.position.set(MX, 0, i ? 3.8 : -3.8); }); }
const jetOn = (g) => { JET.position.copy(g.position); JET.rotation.copy(g.rotation); JET.updateMatrixWorld(true); };
// Strahl zeigen: ac, Schubstufe, Anteile [links, rechts], Farbfeld, Zonen, Stromfäden
function jet(g, ac, th, amp, o, now) {
  const on = Math.max(...amp) > 0.05; JET.visible = on || !!o.zone; if (!JET.visible) return; jetOn(g); FIELD.visible = on && !!o.field; if (FIELD.visible) { setField(ac, th, amp.map(a => Math.min(1, a))); fieldM.uniforms.uA.value = o.alpha || 1; } ZONE.visible = !!o.zone; if (o.zone) setZone(ac, o.zth || th, amp.map(a => a > 0.08), o.zone);
  if (on && o.threads !== false) runThreads(ac, th, amp.map(a => Math.min(1, a)), now); else FJ.visible = FI.visible = false;
}
/* ---------- Strahl auf dem Rollweg ---------- */
const objP = () => { const c = PB.AC[S.ac]; return L2W(own(), c.noz - S.d, 0, one(S.ac) * c.ez); };   // steht hinter dem linken Triebwerk
function runBlast(t, now) {
  const o = own(), c = PB.AC[S.ac], q = PB.simAt(PB.sim(S.ac, S.th, S.obj, S.d), t), amp = c.th[S.th].one ? [1, 0] : [1, 1], p = objP(), u = 0.35 + 0.65 * smooth(t, 1, 3); jet(o, S.ac, S.th, amp.map(a => a * u), { field: S.show === 'cont', zone: S.show === 'zone' ? ['in', 'ex'] : null }, now); if (S.show === 'cont') { const k = smooth(t, 0.4, 2.6); fieldM.uniforms.uA.value = 0.35 + 0.65 * k; }
  if (S.obj === 'person') put1('v1', p.x, 0, p.z - q[0], -Math.PI / 2, 'stand', { fall: smooth(q[1], 0, 1), ar: [0.1, 0.1] }); else { const g = S.obj === 'c172' ? craft('c172') : OBJG[S.obj]; g.visible = true; const sd = { cone: 0.2, cart: 0, cartb: 0, uld: 0, c172: 1.25 }[S.obj]; if (S.obj === 'c172') { const a = -0.42 * smooth(q[1], 0, 1); g.rotation.order = 'YXZ'; g.rotation.set(a, 0, 0); g.position.set(p.x, 0, p.z).add(V(0, sd * Math.sin(-a), -sd * (1 - Math.cos(a)))); } else if (S.obj === 'cone') { const a = q[1] > 0 ? -Math.PI / 2 * q[1] : 0; g.rotation.set(a, 0, 0); if (q[1] >= 1) { g.rotation.set(-Math.PI / 2, 0, 0); g.children[0].rotation.y = -q[0] * 2.2; } else g.children[0].rotation.y = 0; g.position.set(p.x + (q[1] >= 1 ? Math.sin(q[0] * 0.35) * 0.8 : 0), 0.18 * q[1], p.z - q[0]); } else { g.rotation.set(0, S.obj === 'uld' ? q[0] * 0.05 : Math.PI, 0); g.position.set(p.x, 0, p.z - q[0]); } }
}
/* ---------- Am Stand ---------- */
function runStand(now) {
  const s = S.st; if (s === 'clr') { JET.visible = false; const z0 = -44 + 17.9, z1 = -17.9, y = 5.2, x = -3.6; GAPL.visible = true; bar3(V(x, y, z0), V(x, y, z1)); put1('v1', 27.4, 0, 8.5, Math.PI, 'stand'); inF(ACF, 'ld', 10.8, 6.6, Math.PI / 2, 'write'); return; }
  if (s === 'prop') { const D = craft('dash'); jetOn(D); JET.visible = true; FIELD.visible = FJ.visible = FI.visible = false; ZONE.visible = true; setZone('dash', '', [true, true], []); blurProp(D); if (D.A && D.A.spin) D.A.spin(now * 16); put1('v1', 11.5, 0, -10.6, Math.PI + 0.5, 'stand'); put1('v2', 19.5, 0, -2.6, Math.PI, 'stand'); return; }
  jet(ACF, 'a321', S.th === 'brk' || S.th === 'to' ? S.th : 'idle', [1, 1], { zone: S.th === 'to' ? ['in', 'ex'] : ['in', 'ex', 'ok'] }, now); if (S.th !== 'to') put1('v1', 5.0, 0, -15.0, Math.PI / 2 - 1.2, 'stand'); put1('v2', 21.8, 0, -3.4, Math.PI - 0.2, 'stand');
}
// Drehender Propeller: Blätter fast durchsichtig, dazu die schwache Scheibe des Modells
function blurProp(D) { if (D.bl || !D.A) return; D.bl = 1; D.A.ANIM.props.forEach(p => { const M = new Map(); [].concat(p.blades).forEach(b => (b.g || b).traverse(q => { if (!q.isMesh) return; if (!M.has(q.material)) { const m = q.material.clone(); m.transparent = true; m.opacity = 0.24; m.depthWrite = false; M.set(q.material, m); } q.material = M.get(q.material); q.castShadow = false; })); p.disc.visible = p.tipRing.visible = true; p.disc.material.opacity = 0.14; p.tipRing.material.opacity = 0.5; }); }
function bar3(a, b) { const d = b.clone().sub(a), L = d.length(); GAPL.b.position.copy(a).add(b).multiplyScalar(0.5); GAPL.b.quaternion.setFromUnitVectors(_x, d.normalize()); GAPL.b.scale.x = L; GAPL.e.forEach((m, i) => { m.position.copy(i ? b : a); }); }
/* ---------- Ankunft ---------- */
const EARLY = [[0, 9.4, 22.4], [28, 9.4, 22.4], [31.5, 9.3, 14], [36, 8.9, 7.8], [43, 8.9, 7.8], [48.5, 9.6, 22.4], [58, 9.6, 22.4]], GPX = u => lerp(33.5, 25.2, u);
function runArr(t, now) {
  const v = S.av, r = PB.rpmArr(v, t), x = PB.arrX(t), bea = PB.beaArr(v, t), ap = v === 'apu', work = ap ? B.bea : v === 'early' ? 999 : A.bea; ACF.position.set(x, 0, 0); ACF.rotation.y = 0; if (ap && t > B.gpu) { /* Bodenstrom bei laufendem Triebwerk 1 */ }
  jet(ACF, 'a321', 'idle', r, { zone: Math.max(...r) > 0.09 ? ['in', 'ex'] : null }, now); if (Math.max(...r) < 0.09) JET.visible = false;
  const c0 = work + 2; CHN.visible = t > (ap ? B.gpu - 2 : c0 + 3); CHN.position.set(NX, 0, 0); CHM.forEach((c, i) => { c.visible = t > c0 + 9 + i; c.position.set(MX, 0, i ? 3.8 : -3.8); }); CONES.forEach((c, i) => { c.visible = t > work + 9 + i * 0.8; c.position.set(CONEP[i][0], 0, CONEP[i][1]); });
  const g0 = ap ? B.gpu - 1 : work + 9, gu = smooth(t, g0, g0 + 8); GPU.visible = true; GPU.position.set(GPX(gu), 0, lerp(8.5, 4.8, gu)); GPU.rotation.y = Math.PI; CABLE.visible = t > g0 + 13; LOADER.visible = TRAIN.visible = true; const lu = smooth(t, work + 13, work + 23); LOADER.position.set(12.84, 0, lerp(27, 7.4, lu)); LOADER.rotation.y = Math.PI / 2; TRAIN.position.set(35.4, 0, 10); TRAIN.rotation.y = Math.PI / 2; BRG.set(smooth(t, work + 8, work + 22));
  // Einweiser, Leute hinter der roten Linie, Keile, Kegel, Lader
  const w = Math.sin(now * 4.5); if (t < A.stop) put1('mar', 30.4, 0, 0, Math.PI, 'stand', t > A.stop - 2.2 ? { ar: ARM.cross, wands: 1, cross: 1 } : { ar: [2.2 + 0.55 * w, 2.2 + 0.55 * w], wands: 1 }); else put1('mar', 30.4, 0, 0, Math.PI, 'stand', { wands: 1 });
  if (v === 'early') go1(ORG0, 'ld', EARLY, t, t > 36 && t < 43 ? Math.PI / 2 + 0.4 : t < 36 ? Math.PI / 2 : Math.PI / 2, 'stand', t > 36.2 && t < 43 ? { lean: -0.12 + 0.05 * w, ar: [1.0 + 0.25 * w, 1.3 - 0.25 * w] } : null, true); else go1(ORG0, 'ld', [[0, 14, 22.6], [work + 14, 14, 22.6], [work + 24, 14.4, 6.4], [999, 14.4, 6.4]], t, Math.PI / 2, t > work + 24 ? 'write' : 'stand');
  const gt = ap ? B.gpu : c0; go1(ORG0, 'gp', ap ? [[0, 31, 5], [gt - 6, 31, 5], [gt - 2, 17.6, 1.5], [gt + 2, 17.6, 1.5], [gt + 5, 23.4, 3.2], [gt + 9, 23.4, 3.2], [gt + 13, 18.6, 1.0], [gt + 17, 18.6, 1.0], [gt + 22, 31, 5], [B.bea + 3, 31, 5], [B.bea + 12, -1, 5.2], [999, -1, 5.2]] : [[0, 31, 5], [gt, 31, 5], [gt + 3, 17.6, 1.5], [gt + 5, 17.6, 1.5], [gt + 9, 0.6, 5.0], [gt + 12, 0.6, 5.0], [gt + 17, 18.6, 1.6], [999, 18.6, 1.6]], t, Math.PI, t > gt - 2 && t < gt + 5 || t > gt + 12 ? 'kneel' : 'stand');
  put1('v1', 28.2, 0, -8.6, Math.PI, 'stand'); go1(ORG0, 'v2', [[0, 28.6, -10.2], [work + 8, 28.6, -10.2], [work + 14, 24, 0.9], [work + 22, 9.2, -9.4], [999, 9.2, -9.4]], t, Math.PI, 'stand');
}
const ORG0 = new T.Group();
/* ---------- Pushback ---------- */
function runPush(t, now) {
  const v = S.pv, p = PB.pushPose(v, t), tx = PB.taxiX(v, t), r = PB.rpmPush(v, t), kn = K, moving = t > K.go && Math.abs(p.s) > 0.01 && (v !== 'angle' || t < TL) && t < (v === 'two' ? PB.TS2 : K.stop); setPose(ACF, { x: p.x + tx * Math.cos(p.a), z: p.z - tx * Math.sin(p.a), a: p.a }, MX); ACF.updateMatrixWorld(true);
  const rel = relS(p.wa - p.a), sw = v === 'pin' ? 1.05 * smooth(t, 16, 16.7) : 0; STEER.rotation.y = v === 'pin' ? sw : t > K.stop ? 0 : rel;
  if (v === 'two') { const q = PB.pose2(Math.min(t, PB.TS2)); setPose(NB, q, MX); setTug(TOWB2, q.nx, q.nz, q.wa); setTug(TUG2, q.hx, q.hz, q.ta); const n = PB.near2(Math.min(t, PB.TS2)); GAPL.visible = t > PB.TS2 - 9; if (GAPL.visible) bar3(V(n.a[0], 4.2, n.a[1]), V(n.b[0], 4.2, n.b[1])); put1('dr2', TUG2.position.x + 2.6 * Math.cos(q.ta), 0.55, TUG2.position.z - 2.6 * Math.sin(q.ta), q.ta + Math.PI, 'pilot0'); }
  if (v === 'pin') { TUG.visible = true; const bar = t > 8.5; setTug(TUG, NX + 7.4, 0, 0); setTug(TOWB, NX, 0, sw); void bar; }
  else if (v === 'brake') { const j = t > 8 ? 0.55 * smooth(t, 8.8, 9.15) * (1 - 0.0) : 0, bk = t > 9; setTug(TUG, p.hx - j, 0, 0); setTug(TOWB, p.nx - j + (bk ? 0.35 : 0), bk ? 0.35 * smooth(t, 9, 9.3) : 0, bk ? 0.09 * smooth(t, 9, 9.3) : 0); TOWB.position.y = 0; SHEAR.visible = bk; const u = clamp((t - 9) / 0.7, 0, 1); SHEAR.position.set(NX + 0.7, 0.45 * (1 - u * u), 0.2); SHEAR.scale.setScalar(0.3 + 1.1 * u); }
  else pushTug(p, p.wa, p.ta, t);
  const Tg = TBL.visible ? TBL : TUG, ox = TBL.visible ? 5.0 : 2.6, oz = TBL.visible ? -0.75 : 0, d = V(ox, 0, oz).applyEuler(Tg.rotation).add(Tg.position); put1('dr', d.x, 0.55, d.z, Tg.rotation.y + (v === 'clear' && t > K.pull ? 0 : Math.PI), 'pilot0');
  FAN.visible = v === 'angle' || v === 'ok' && S.view === 'nose' && t > K.go && t < K.stop; if (FAN.visible) { FAN.position.set(p.nx, 0, p.nz); FAN.rotation.y = p.a; FAN.nd.rotation.y = rel; }
  const ck = v === 'ok' ? t < K.chk + 3 : v === 'pin'; CHN.visible = ck; CHN.position.set(NX, 0, 0); CHM.forEach((c, i) => { c.visible = ck && t < K.chk + 1; c.position.set(MX, 0, i ? 3.8 : -3.8); });
  // Stift am Bugfahrwerk, später in der Hand
  const pinIn = v !== 'pin' && t > 2.4, shown = v === 'ok' && t > K.safe - 5.5; PINF.visible = pinIn || shown || v === 'pin' && false;
  if (PINF.visible && !shown) { PINF.position.copy(L2W(ACF, NX - 0.1, 1.45, -0.3)); PINF.rotation.set(0, ACF.rotation.y, 0); PINF.scale.setScalar(1); }
  const big = Math.max(...r), th = big > 1.05 ? 'brk' : 'idle'; jet(ACF, 'a321', th, r, { field: 1, alpha: 0.8, zone: big > 0.12 ? ['in'] : null, zth: 'idle' }, now); if (big < 0.06) JET.visible = false;
  pushPeople(v, t, now, moving, p, r);
}
const TL = PB.TLIM + 0.6;
function pushPeople(v, t, now, mv, p) {
  const wk = mv ? { ph: p.s * 4.0 } : null, w = Math.sin(now * 3), wlk = (id, lx, lz, yaw, o) => inF(ACF, id, lx, lz, yaw, mv ? 'walk' : 'stand', Object.assign({}, wk || {}, o));
  // Leute an den Flügelspitzen: Blick nach hinten, bei Gefahr gekreuzte Stäbe
  const stop = v === 'two' && t > PB.TS2 - 0.8 || v === 'angle' && t > PB.TLIM, end = v === 'ok' || v === 'clear', aw = end ? smooth(t, K.dis, K.dis + 13) : 0;
  if (v !== 'pin' && v !== 'brake') for (const s of [-1, 1]) { const id = s < 0 ? 'w1' : 'w2'; if (aw > 0 && s < 0) { const q = way([[K.dis, -3, -19.6], [K.dis + 13, 12, -25], [999, 12, -25]], t); inF(ACF, id, q.x, q.z, q.mv ? q.yaw : -0.5, q.mv ? 'walk' : 'stand', { ph: q.ph, wands: 1 }); } else if (aw > 0) { const q = way([[K.dis, -3, 19.6], [K.dis + 14, 20, 26], [999, 20, 26]], t); inF(ACF, id, q.x, q.z, q.mv ? q.yaw : 0.5, q.mv ? 'walk' : 'stand', { ph: q.ph, wands: 1 }); } else wlk(id, -3, s * 19.6, Math.PI + (v === 'two' && s < 0 ? -0.5 : 0), stop ? { ar: ARM.cross, wands: 1, cross: 1 } : t > K.go - 1 ? { ar: [0.2, 2.5], wands: 1 } : { wands: 1 }); }
  // Kopfhörer: Stift, Keile, geht neben der Nase mit, trennt, zeigt den Stift
  const hs = (P, yaw, pose, o) => go1(ACF, 'hs', P, t, yaw, pose, o);
  if (v === 'pin') { const f = smooth(t, 16.15, 16.8); if (f > 0) inF(ACF, 'hs', 18.4 - 0.2 * f, -1.35 - 0.7 * f, -Math.PI / 2, 'stand', { fall: f }); else inF(ACF, 'hs', 18.4, -1.25, -Math.PI / 2, t < 14 ? 'kneel' : 'stand', { ar: [0.6, 0.8] }); inF(ACF, 'cw', 22.4, 3.6, Math.PI - 0.5, 'stand', t > 16.3 ? { ar: ARM.up } : null); return; }
  if (v === 'brake') { inF(ACF, 'hs', 18.8, -4.6, Math.PI - 0.6, 'stand', t > 9.2 ? { ar: ARM.up } : t < 7 ? { ar: [0.05, 2.5] } : null); wlk('w1', -3, -19.6, Math.PI, { wands: 1 }); wlk('w2', -3, 19.6, Math.PI, { wands: 1 }); return; }
  if (t < K.chk) { hs([[0, 16.1, -1.15], [5, 16.1, -1.15], [7, 18.6, -1.6], [K.clr, 18.6, -1.6], [K.clr + 2, 16.6, -1.8], [999, 16.6, -1.8]], -Math.PI / 2, t < 5 || t > K.clr + 2 ? 'kneel' : 'write'); return; }
  if (t < K.go) { hs([[K.chk, 16.6, -1.8], [K.chk + 3, 16.6, -1.8], [K.chk + 6, 18.8, -4.6], [999, 18.8, -4.6]], Math.PI - 0.6, t < K.chk + 3 ? 'kneel' : 'stand', { ar: [0.05, 2.5] }); return; }
  if (t < K.dis || v === 'two' || v === 'angle') { wlk('hs', 18.8, -4.6, mv ? Math.PI : Math.PI - 0.5, { ar: [0.05, 2.5] }); return; }
  if (v === 'clear') { hs([[K.dis, 18.8, -4.6], [K.dis + 3, 18, -1.8], [K.pull, 18, -1.8], [K.pull + 5, 25, -14], [999, 25, -14]], Math.PI, 'write'); return; }
  const P = [[K.dis, 18.8, -4.6], [K.dis + 3, 18.2, -1.6], [K.safe - 9, 18.2, -1.6], [K.safe - 8, 16.1, -1.15], [K.safe - 6, 16.1, -1.15], [K.show + 0.2, 25.5, -13.5], [999, 25.5, -13.5]], q = way(P, t), look = Math.PI - 0.95, atEnd = t > K.show + 0.2;
  const ar = atEnd ? t < K.wave ? [0.05, 2.55] : [0.05, 2.45 + 0.35 * Math.sin(now * 5)] : [0.6, 1.0]; inF(ACF, 'hs', q.x, q.z, q.mv ? q.yaw : atEnd ? look : -Math.PI / 2, q.mv ? 'walk' : atEnd ? 'stand' : t > K.safe - 8 && t < K.safe - 6 ? 'kneel' : 'write', q.mv ? { ph: q.ph } : { ar });
  if (t > K.safe - 5.5) { const y = (q.mv ? q.yaw : look) + ACF.rotation.y, a = atEnd ? ar[1] : 0.2, h = L2W(ACF, q.x, 0, q.z), s = 0.12 * Math.cos(a) + 0.55 * Math.sin(a), yy = HIP + 0.5 + 0.12 * Math.sin(a) - 0.55 * Math.cos(a); PINF.visible = true; PINF.position.set(h.x + s * Math.cos(y) + 0.205 * Math.sin(y), yy + 0.05, h.z - s * Math.sin(y) + 0.205 * Math.cos(y)); PINF.rotation.set(0, y + Math.PI / 2, 0.12 * w); PINF.scale.setScalar(1.6); }
}
/* ---------- Vorfeld verlassen ---------- */
function runLeave(t, now) {
  const o = craft('b777'), p = PB.leave(S.ang); setPose(o, p, 0); const amp = S.lth === 'one' ? [0, 1] : [1, 1], u = 0.35 + 0.65 * smooth(t, 1, 3); jet(o, 'b777', S.lth, amp.map(a => a * u), { field: 1 }, now); fieldM.uniforms.uA.value = 0.35 + 0.65 * smooth(t, 0.4, 2.6);
  const tip = PB.stairTip(S.ang, S.lth, t); STAIRS.rotation.z = -tip * Math.PI / 2 * 0.985; STAIRS.updateMatrixWorld(true); const hit = PB.stairV(S.ang, S.lth);
  put1('cw', -1.0, SILL + 0.02, 0.7, -Math.PI / 2 + 3.14, 'stand', { F: STAIRS.matrixWorld, ar: tip > 0.02 ? [2.2, 2.3] : hit > PB.LIM && t > 3 ? [1.0, 1.4] : undefined }); put1('v1', 28.2, 0, -9, Math.PI, 'stand');
}
/* ---------- Alles zusammen ---------- */
function rings(now) {
  RING.visible = false; const on = (p, r, c) => { RING.visible = true; RING.position.copy(p); RING.scale.setScalar(r * 2 * (1 + 0.08 * Math.sin(now * 4))); RING.material.color.copy(lin(c)).multiplyScalar(U.uNight.value > 0.5 ? 0.8 : 1.6); }, m = S.mode, t = S.t;
  if (m === 'push') { if (S.pv === 'pin' && t < 9) on(L2W(ACF, NX, 1.3, -0.2), 0.8, C.amber); if (S.pv === 'pin' && t > 16) on(V(17.6, 0.6, -2.2), 1.7, C.red); if (S.pv === 'brake' && t > 9) on(V(NX + 0.8, 0.5, 0), 0.9, C.red); if (S.pv === 'clear' && t > K.dis + 8) { const g = TUG.visible ? TUG : TBL; on(L2W(g, 2.6, 1.2, 0), 3.8, C.red); }; }
  if (m === 'arr') { if (S.av === 'early' && t > 31 && t < 48) { const q = way(EARLY, t); on(V(q.x, 1.0, q.z), 1.6, C.red); } if (S.av === 'apu' && t > A.cut + 8 && t < B.cut) on(L2W(ACF, 6.7, 1.8, -5.75), 2.0, C.red); }
}
let nowT = 0;
function runAll(t, dt) {
  const now = performance.now() / 1000, m = S.mode; nowT = now; U.uT.value = now % 1000; VU.uClO.value.set(now * 6, now * 2); wn = 0; WANDS.forEach(q => { q.visible = false; }); for (let i = 0; i < NP; i++) HM.hide(i); fieldM.uniforms.uTime.value = now % 100;
  if (m === 'blast') runBlast(t, now); if (m === 'stand') runStand(now); if (m === 'arr') runArr(t, now); if (m === 'push') runPush(t, now); if (m === 'leave') runLeave(t, now); rings(now); HM.done();
  const r = m === 'blast' ? S.ac === 'a321' ? S.th === 'one' ? [1.2, 0] : [1, 1].map(() => S.th === 'idle' ? 1 : 1.6) : [0, 0] : m === 'stand' ? S.st === 'idle' ? [1, 1] : [0, 0] : m === 'arr' ? PB.rpmArr(S.av, t) : m === 'push' ? PB.rpmPush(S.pv, t) : [0, 0]; if (dt) { fans(r, dt); const b = BIG.b777; if (b && b.visible && b.A && b.A.spin) b.A.spin(now * 14); }
  const bo = m === 'blast' ? own() === ACF : m === 'stand' ? S.st === 'idle' : m === 'arr' ? PB.beaArr(S.av, t) : m === 'push' ? PB.beaPush(S.pv, t) : false; setBeacon(BEA, bo, now); setBeacon(BEA2, m === 'push' && S.pv === 'two' && t > PB.T2 - 8, now + 0.4); for (const k in BIG) if (BIG[k].bea) setBeacon(BIG[k].bea, BIG[k].visible, now);
  focusSun();
}
/* ---------- Licht ---------- */
const focus = () => S.mode === 'blast' ? V(bx0(), 0, BZ - 12) : S.mode === 'push' ? V(ACF.position.x + 4, 0, ACF.position.z) : S.mode === 'leave' ? V(-40, 0, 0) : V(3, 0, 0); let sunF = V(1e9, 0, 0);
function focusSun(force) { const f = focus(); if (!force && f.distanceTo(sunF) < 5) return; sunF.copy(f); const k = S.mode === 'leave' ? 75 : S.mode === 'blast' ? 62 : 46; keyL.target.position.copy(f); keyL.position.copy(f).addScaledVector(SUN, 140); const c = keyL.shadow.camera; if (c.right !== k) { Object.assign(c, { left: -k, right: k, top: k, bottom: -k, far: 320 }); c.updateProjectionMatrix(); } keyL.target.updateMatrixWorld(); shadeP.position.set(f.z - LAND.position.z, 0.018, LAND.position.x - f.x); shadowT = 0; }
function lightMode() {
  const n = S.night ? 1 : 0; STU.value = 0; U.uNight.value = n; U.uGrey.value = 0; VU.uCl.value.set(1300, 2100, 0.42, 1); hemiL.intensity = n ? 0.5 : 0.75; keyL.intensity = n ? 0.45 : 2.4; keyL.color.set(n ? 0x9fb8ff : 0xfff1dc); makeEnv(); WINL.emissiveIntensity = n ? 1.6 : 0; if (PIPE) PIPE.CU.uExp.value = n ? 1.9 : 0.92; focusSun(true);
}
