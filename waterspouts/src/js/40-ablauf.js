// Ablauf: aus Lage und Zeit werden Wirbel, Wolken, Licht, Flugzeug, Boote, Strömung und Pfeile gestellt.
let FLT = WD.flight(S.meet, S.fsz, null), FDEC = null, vT = 0, spin = 0, spinW = 0, spinT = 0, flowP = 0;
function newFlight() { FLT = WD.flight(S.meet, S.fsz, FDEC); drawTrack(); }
const isLand = () => S.mode === 'dd' || S.mode === 'da' || S.mode === 'sp' || S.mode === 'fl' || S.mode === 'pk';
const timed = () => S.mode === 'dd' || S.mode === 'ws' || S.mode === 'fl' || S.mode === 'pk';
const endT = () => S.mode === 'dd' ? WD.DDT : S.mode === 'ws' ? WD.WSE : S.mode === 'fl' ? FLT.T : S.mode === 'pk' ? WD.PKT : 600;
const speed = () => ({ dd: 2, ws: 12, fl: 1, pk: 1 })[S.mode] || 1;
const DDP = V(0, 0, 0), sgR = () => S.rot === 'ccw' ? -1 : 1;                                     // Gegenuhrzeigersinn von oben: Winkel in x/z nimmt ab
const sizeD = () => WD.SIZE[S.mode === 'fl' ? S.fsz : S.size];
// Orte der Staubteufel: gross im Bild und bis zu zwei weitere in der Ferne (Tagesgang)
const DAYP = [[-1040, -170, 5, 110], [-850, -330, 3.5, 75], [-1190, -430, 7, 150]];
const dayNow = () => WD.day(S.h, S.wind, S.surf, S.cloud);
function ddState() { const q = WD.SIZE[S.size], d = WD.devil(S.t), dr = (S.t - 120) * 1.1 * clamp(q.rc / 5, 0.25, 1.4); return { q, d, x: -1040 + dr, z: -170 + 8 * Math.sin(S.t / 23) * q.rc / 5 }; }
const lake = () => WD.lake(S.tw, S.ta, S.w8, S.conv);
const CMP = { dd: [-420, 0], ws: [70, 0], to: [900, -260] };
const DVZ = i => VU.uDv.value[i], ZERO = () => { VU.uDv.value.forEach(v => v.set(0, 0, 0, 0)); VU.uFn.value.forEach(v => v.set(0, 0, 0, 0)); };
let lightK = '', lkK = 0;
function weather(dt) {
  ZERO(); const m = S.mode, land = isLand(); LAND.visible = land; SEE.visible = !land; const wet = m === 'ws' || m === 'lk', st = m === 'ws' ? WD.spout(S.t) : null;
  if (m === 'dd') { const s = ddState(), k = s.d.k * (S.dust ? 1 : 0.022); DDP.set(s.x, 0, s.z); if (s.d.k > 0.01) { DVZ(0).set(s.x, s.z, Math.max(3, s.q.H * 1.25 * s.d.h), k); VU.uDr.value[0].set(s.q.rc * lerp(1.7, 1, s.d.h), spin * sgR()); } }
  if (m === 'da') { const n = dayNow().n, a = dayNow().act; DAYP.forEach((p, i) => { if (i < n) { DVZ(i).set(p[0] + 26 * Math.sin(vT / 21 + i * 2), p[1] + 14 * Math.sin(vT / 13 + i), p[3] * lerp(0.6, 1, a / 10), 1.6); VU.uDr.value[i].set(p[2], spin * (i === 1 ? 1 : -1)); } }); DDP.set(DAYP[0][0], 0, DAYP[0][1]); }
  if (m === 'fl') { const p = WD.ddPos(S.meet, S.t, S.fsz), q = WD.SIZE[S.fsz]; if (p) { DVZ(0).set(p.x, p.z, q.H * 1.25, 0.95 * (S.dust ? 1 : 0.02)); VU.uDr.value[0].set(q.rc, -spin); DDP.set(p.x, 0, p.z); } }
  if (m === 'pk') { const p = WD.parked(S.t, S.tie); DDP.set(PARK.x + p.x, 0, PARK.z + 1.5); const k = smooth(Math.abs(p.x), 72, 50); DVZ(0).set(DDP.x, DDP.z, 95, 0.9 * k); VU.uDr.value[0].set(6, -spin); }
  VU.uCl.value.set(0, 820, -9500, 2500); VU.uWl.value.set(0, 0, 0, 0); WU.uSp.value.set(0, 0, 0, 0); WU.uSr.value.set(20, 0, 0, 0); WU.uLand.value = m === 'cm' ? 1 : 0; WU.uTo.value.set(CMP.to[0], CMP.to[1], m === 'cm' ? 1 : 0);
  if (st) { VU.uCl.value.x = 1; VU.uWl.value.w = st.rain; VU.uFn.value[0].set(0, 0, st.rc * 0.92, st.len); VU.uFq.value[0].set(st.tilt, -spin, st.ring, 0); WU.uSp.value.set(0, 0, st.spot, st.spiral); WU.uSr.value.set(st.rc, -spin, st.ring, smooth(S.t, 400, 560) * (1 - st.d)); }
  if (m === 'lk') { const q = lake(), D = Math.max(260, q.depth * 700); lkK += (D - lkK) * (dt ? 1 - Math.exp(-dt * 2.2) : 1); VU.uCl.value.set(q.depth > 0.05 ? 1 : 0, clamp(300 + lkK * 0.22, 300, 900), -9500, lkK); if (q.k) { VU.uFn.value[0].set(0, 0, q.k === 2 ? 18 : 9, q.k === 2 ? 1 : 0.45); VU.uFq.value[0].set(60, -spin, q.k === 2 ? 0.8 : 0, 0); WU.uSp.value.set(0, 0, 1, q.k === 2 ? 0.3 : 0.9); WU.uSr.value.set(18, -spin, q.k === 2 ? 0.8 : 0, 0); } }
  if (m === 'cm') { const K = WD.KIND; VU.uCl.value.set(1, 1500, -260, 5200); VU.uWl.value.set(CMP.to[0], CMP.to[1], 170, 0); DVZ(0).set(CMP.dd[0], CMP.dd[1], K.dd.H * 1.25, 0.95); VU.uDr.value[0].set(K.dd.rc, -spin); VU.uFn.value[0].set(CMP.ws[0], CMP.ws[1], K.ws.rc * 0.92, 1); VU.uFq.value[0].set(50, -spin, 0.9, 0); VU.uFn.value[1].set(CMP.to[0], CMP.to[1], K.to.rc, 1); VU.uFq.value[1].set(70, -spin * 0.42, 1, 1); WU.uSp.value.set(CMP.ws[0], CMP.ws[1], 1, 0.25); WU.uSr.value.set(K.ws.rc, -spin, 0.9, 0); }
  // Licht nach der Tageszeit
  const s = m === 'da' ? dayNow().s : 1, el = m === 'da' ? clamp(s, 0.03, 1) : 0, nt = m === 'da' ? 1 - smooth(S.h, 5.8, 7.4) * (1 - smooth(S.h, 19.2, 20.8)) : 0;
  if (m === 'da') { const a = (S.h - 13.5) / 7.2 * Math.PI / 2, y = Math.max(0.06, Math.cos(a) * 0.93), x = -Math.sin(a); SUN.set(x, y, 0.42).normalize(); } else if (land) SUN.set(-0.62, 0.66, 0.42).normalize(); else SUN.set(-0.62, 0.52, 0.60).normalize(); U.uSun.value.copy(SUN);
  U.uNight.value = nt; U.uGrey.value = m === 'da' ? S.cloud / 8 * 0.9 : m === 'cm' ? 0.12 : 0; U.uSpace.value = 0; DU.uGl.value = m === 'da' ? 1 - 0.45 * S.cloud / 8 : 1; void el;
  keyL.intensity = lerp(2.6 * (1 - 0.7 * (m === 'da' ? S.cloud / 8 : 0)), 0.1, nt); hemiL.intensity = lerp(0.62, 0.10, nt); shadeP.material.opacity = 0.45 * (1 - nt) * (1 - (m === 'da' ? S.cloud / 9 : 0)); if (PIPE) PIPE.CU.uExp.value = lerp(wet || m === 'cm' ? 1.08 : 0.98, 2.2, nt);
  const k = [Math.round(nt * 8), Math.round(SUN.x * 6), S.cloud, land].join(); if (k !== lightK) { lightK = k; makeEnv(); }
}

/* ---------- Flugzeug ---------- */
const EYE = V(0.2, 1.75, -0.25);
function aircraft(dt) {
  const on = S.mode === 'fl' || S.mode === 'pk'; ACG.visible = on; ROPES.visible = S.mode === 'pk' && S.tie; if (!on) return; needAC(); if (!C2) return;
  if (S.mode === 'pk') { const p = WD.parked(S.t, S.tie); ACG.position.set(PARK.x + p.dx, p.up, PARK.z + p.dz); ACG.rotation.set(p.roll * DEG, -p.yaw * DEG, 0, 'YZX'); if (PROP) PROP.rotation.x = 0.6; return; }
  const p = FLT.at(S.t); ACG.position.set(p.x, p.y, p.z); ACG.rotation.set(p.roll * DEG, 0, p.pit * DEG, 'YZX'); if (PROP) PROP.rotation.x += dt * (p.mode === 'roll' ? 9 : 21);
}
function drawTrack() {
  const L = [], K = [], P = FLT.P, st = Math.max(1, Math.ceil(P.length / 890)); for (let i = 0; i < P.length; i += st) { const p = P[i]; L.push([p.x, p.y + 1.4, p.z]); K.push(rgb(Math.abs(p.roll) > 12 && p.mode !== 'ga' ? C.red : p.mode === 'ga' ? '#42e283' : '#ffffff')); } TRK.set(L, K); TRK.userData = { n: L.length, st };
  const G = []; for (let i = 0; i < 40; i++) { const x = lerp(WD.X0, WD.AIM, i / 39); G.push([x, (WD.AIM - x) * WD.GS + 1.4, 0]); } GSL.set(G);
}
function runAll(dt, now) {
  if (S.play || !timed()) vT += dt; const m = S.mode, q = sizeD();
  // Drehung in Zeitlupe nach der Grösse: gleiche Windgeschwindigkeit, grösserer Kreis, langsamere Drehung
  const om = m === 'ws' || m === 'lk' ? 2.0 : m === 'cm' ? 2.0 : clamp(q.v / KT / q.rc, 1.2, 5.2) * 0.8; if (S.play || !timed()) spin += dt * om; void spinW; void spinT; U.uT.value = vT;
  weather(dt); aircraft(dt); if (SEE.visible) boats(vT); BOATS.forEach(b => { b.visible = m !== 'cm' || b.userData.x > -160 && b.userData.x < 300; });
  if (S.play || !timed()) flowP = (flowP + dt * 0.10) % 1;
  { const d = m === 'dd' && S.view === 'flow', w = m === 'ws' && S.view === 'flow', st = w ? WD.spout(S.t) : null; if (d) { const s = ddState(); flow(s.d.k > 0.25, s.x, s.z, s.q.rc, s.q.H * 0.95, sgR(), 2.6, flowP, true); } else if (w) flow(st.v > 14, 0, 0, st.rc * 1.05, 330, -1, 1.7, flowP, false); else flow(false); }
  columnDraw(m === 'sp', dt);
  const r = m === 'ws' && S.view === 'over' && S.route; RTE[0].visible = RTE[1].visible = r;
  const fl = m === 'fl'; TRK.visible = fl; GSL.visible = fl && S.view === 'side'; if (fl) TRK.upto(Math.min(TRK.userData.n - 1, S.t / 0.1 / TRK.userData.st)); showArr(DRF, fl && S.meet !== 'none' && S.view !== 'rwy'); if (fl && S.meet !== 'none') arrow(DRF, [DDP.x, 1.2, DDP.z + 48 + q.rc * 3], [DDP.x, 1.2, DDP.z + 12 + q.rc * 3], 7);
  // Winde, die sich über dem See treffen
  const cv = m === 'lk'; WNDA.forEach((a, i) => { showArr(a, cv); if (!cv) return; const x = [-900, 700, -700, 900][i], sd = i < 2 ? 1 : -1, p = 60 * Math.sin(now / 500); if (S.conv) arrow(a, [x - sd * 120, 12, sd * 1450 - 100 - sd * p], [x + sd * 120, 12, sd * 700 - 100 - sd * p], 170); else arrow(a, [x - 420, 12, sd * 900 - 100], [x + 420, 12, sd * 900 - 100], 170); });
  if (LAND.visible) sock(m === 'da' ? 180 : 180, m === 'da' ? Math.max(1, S.wind) : 5, now / 1000);
}
