// Ablauf: aus Lage und Zeit werden Staubwand, Gewitter, Licht, Flugzeug, Körner und Pfeile gestellt.
const isWall = () => S.mode === 'st' || S.mode === 'ae' || S.mode === 'fl' || S.mode === 'pk';
let FLT = HB.flight(S.gap, S.sev, null), FDEC = null;
function newFlight() { FLT = HB.flight(S.gap, S.sev, FDEC); drawTrack(); }
const stT = () => S.mode === 'fl' ? FLT.ts + S.t : S.t;                                       // Zeit des Gewitters
const frontX = (z, t) => { const r = HB.R(t === undefined ? stT() : t, S.sev), dz = (z || 0) - STORM.z; return r > Math.abs(dz) ? STORM.x - Math.sqrt(r * r - dz * dz) : STORM.x; };
const wallH = () => HB.sev(S.sev).H * lerp(0.35, 1, smooth(HB.R(stT(), S.sev), 0, 9000));
const PARK = V(-20, 0, 262), hdPark = () => S.nose === 'wind' ? 80 : 260;
const endT = () => S.mode === 'st' || S.mode === 'ae' ? HB.tEnd(S.sev) : S.mode === 'pk' ? HB.tPass(S.sev) + 1500 : S.mode === 'fl' ? FLT.T : 600;
const speed = () => ({ st: 60, ae: 40, pk: 15, fl: 4 })[S.mode] || 1;
const timed = () => isWall();
// dieselben Ausbuchtungen wie im Shader (Textur lesen), damit die Front am Platz zur gerechneten Zeit ankommt
const lobeAt = (() => { const t = VU.tN.value, I = t && t.image, d = I && I.data, N = I && I.width; const w = v => ((v % N) + N) % N; return (x, z) => { if (!d) return 0.5; const a = Math.atan2(z - STORM.z, -(x - STORM.x)) / TAU * 163363, g = (u, v, q) => { const X = u * N - 0.5, Y = v * N - 0.5, Z = q * N - 0.5, i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z); let s = 0; for (let c = 0; c < 8; c++) { const p = c & 1, r = c >> 1 & 1, m = c >> 2; s += d[(w(k + m) * N + w(j + r)) * N + w(i + p)] / 255 * (p ? X - i : 1 - X + i) * (r ? Y - j : 1 - Y + j) * (m ? Z - k : 1 - Z + k); } return s; }; return g(a * 16 / 163363, 0.37, 0.11) * 0.6 + g(a * 55 / 163363, 0.71, 0.52) * 0.4; }; })();
const LOA = lobeAt(0, 0), LOC = lobeAt(-20000, STORM.z);

const TYP = {
  syn: { n: 'Wide dust storm', H: d => d ? 3000 : 700, vis: d => d ? 1200 : 5000, k: 0.35, u: d => d ? 28 : 7, code: d => d ? 'BLDU' : 'DU' },
  devil: { n: 'Dust devil', H: () => 300, vis: () => 9999, k: 0, u: () => 6, code: () => 'PO' },
  drift: { n: 'Drifting dust', H: () => 0.8, vis: () => 9999, k: 1, u: () => 16, code: () => 'DRDU' },
  blow: { n: 'Blowing dust', H: () => 60, vis: () => 1500, k: 0.75, u: () => 26, code: () => 'BLDU' },
};
const isDay = () => !(S.mode === 'ty' && S.ty === 'syn' && S.day === 'night');
let lightK = '', flashT = 0, vT = 0;
function weather(now) {
  const w = isWall(), t = stT(), q = HB.sev(S.sev); VU.uW.value.set(w ? HB.R(t, S.sev) : 0, wallH(), HB.sgMax(S.sev), t * 3.2);
  const life = 1 - smooth(t, HB.T0 + 3000, HB.T0 + 6000); VU.uCb.value.set(w ? 1 : 0, lerp(0.15, 1, life), w ? smooth(t, -100, 500) * life : 0, 0);
  if (w && life > 0.3 && now > flashT) { if (now > flashT + 160) flashT = now + 2600 + 5200 * rnd(); else VU.uCb.value.w = 1.4 * (0.4 + 0.6 * Math.abs(Math.sin(now / 21))); }
  const cut = S.mode === 'st' && S.view === 'cut'; VU.uCut.value.set(STORM.z, cut ? 1 : 0); VU.uLo.value = cut ? LOC : LOA;
  const ty = S.mode === 'ty' ? TYP[S.ty] : null, d = isDay(); if (ty && S.ty !== 'devil') VU.uL.value.set(ty.H(d), S.ty === 'drift' ? 0.075 : 3 / ty.vis(d), ty.k, -vT * ty.u(d) / KT * (S.ty === 'syn' ? 6 : 1.3)); else VU.uL.value.set(0, 0, 0, 0);
  if (ty && S.ty === 'devil') { const a = vT / 30; DV.set(-1040 + 60 * Math.sin(a * 0.9), 0, -170 + 34 * Math.sin(a * 1.7)); VU.uDv.value.set(DV.x, DV.z, 260, vT * 9); } else VU.uDv.value.set(0, 0, 0, 0);
  // Licht: am Ort der Kamera unter dem Staub dunkel und warm
  const f = lightPos(), s = w ? HB.behind(f.x, f.z, t, S.sev) : -1, ins = w && f.y < wallH() ? smooth(s, -100, 900) * clamp(HB.sigma(Math.max(s, 600), S.sev) * 90, 0, 1) : 0, sy = ty && S.ty === 'syn' && d ? 1 : 0, nt = d ? 0 : 1;
  U.uNight.value = nt; U.uGrey.value = 0; U.uSpace.value = S.mode === 'wo' ? 1 : 0; DU.uGl.value = sy ? 0.62 : 1;
  keyL.intensity = lerp(lerp(2.6, 0.25, Math.max(ins, sy * 0.75)), 0.12, nt); hemiL.intensity = lerp(lerp(0.60, 0.26, ins), 0.10, nt); keyL.color.setRGB(1, lerp(0.90, 0.72, ins), lerp(0.74, 0.44, ins)); hemiL.color.setRGB(lerp(0.80, 1.0, Math.max(ins, sy)), 0.79, lerp(0.84, 0.46, Math.max(ins, sy))); shadeP.material.opacity = 0.45 * (1 - Math.max(ins, sy, nt)); if (PIPE) PIPE.CU.uExp.value = S.mode === 'gr' ? 0.92 : lerp(lerp(0.96, 1.7, ins), 2.2, nt);
  const k = [nt, S.mode === 'wo'].join(); if (k !== lightK) { lightK = k; makeEnv(); } void q;
}
const DV = V(0, 0, 0), lightPos = () => S.mode === 'fl' ? ACG.position : S.mode === 'st' ? camera.position : S.mode === 'pk' ? PARK : camera.position;

/* ---------- Flugzeug ---------- */
// Rahmen des Cockpits aus Sicht des Kapitäns (Ursprung am Auge, +x voraus): Blendschutz, Scheibenpfosten, Dachkante
const EYE = V(18.2, 5.0, -0.53), CP = group(scene); CP.visible = false;
{ const dk = mStd('#23272c', { roughness: 0.95 }), gy = mStd('#59615f', { roughness: 0.9 }), bar = (a, b, w, d, m) => { const p = V(...a), q = V(...b), o = mesh(new T.BoxGeometry(d, w, p.distanceTo(q)), m, CP); o.position.copy(p).lerp(q, 0.5); o.lookAt(q); return o; };
  const s = new T.Shape(); s.moveTo(0.62, -0.36); s.quadraticCurveTo(0.60, -0.30, 0.68, -0.29); s.lineTo(1.25, -0.33); s.lineTo(1.25, -1.2); s.lineTo(0.80, -1.2); s.lineTo(0.76, -0.40); mesh(new T.ExtrudeGeometry(s, { depth: 2.9, bevelEnabled: false, curveSegments: 10 }), dk, CP, [0, 0, -0.95]);
  bar([1.18, -0.36, 0.53], [0.80, 0.46, 0.53], 0.05, 0.085, gy); bar([1.02, -0.36, -0.60], [0.66, 0.46, -0.50], 0.05, 0.11, gy); bar([1.02, -0.36, 1.66], [0.66, 0.46, 1.56], 0.05, 0.11, gy); bar([0.74, 0.47, -1.1], [0.74, 0.47, 2.2], 0.12, 0.30, gy); bar([0.98, -0.34, -0.60], [-0.4, -0.34, -1.0], 0.10, 0.10, gy); }
function aircraft(now) {
  const on = S.mode === 'fl' || S.mode === 'pk' || S.mode === 'ae'; ACG.visible = on; CP.visible = S.mode === 'fl' && S.view === 'pilot'; if (!on) return; needAC(); if (!AC) return;
  if (S.mode === 'fl') { const p = FLT.at(S.t); ACG.position.set(p.x, p.y, p.z); ACG.rotation.set(p.roll * DEG, -(p.hd - 90) * DEG, p.pit * DEG, 'YZX'); ACG.visible = S.view !== 'pilot'; { const a = (p.hd - 90) * DEG, c = Math.cos(a), s = Math.sin(a); CP.position.set(p.x + c * EYE.x - s * EYE.z, p.y + EYE.y, p.z + s * EYE.x + c * EYE.z); CP.rotation.y = -a; } AC.pose({ gear: p.gear, conf: p.conf, fan: now / 60, spoiler: p.sp }); COV.visible = CHK.visible = false; return; }
  const cv0 = S.mode === 'ae' ? true : S.cov; ACG.position.copy(PARK); ACG.rotation.set(0, -((S.mode === 'ae' ? 80 : hdPark()) - 90) * DEG, 0, 'YZX'); AC.pose({ gear: 1, conf: 0, fan: 0.4 + (cv0 ? 0 : now / 900 * HB.wx(S.t, S.sev).now / 40), spoiler: 0 }); COV.visible = cv0; CHK.visible = true;
}
function drawTrack() {
  const L = [], K = [], P = FLT.P, st = Math.max(1, Math.ceil(P.length / 890)); for (let i = 0; i < P.length; i += st) { const p = P[i]; L.push([p.x, p.y + 1.5, p.z]); const c = Math.abs(p.ias - HB.VT) > 12 && p.mode === 'app' && p.y > 3 ? C.red : p.vis < 1000 ? '#ffb347' : '#ffffff'; K.push(rgb(c)); } TRK.set(L, K); TRK.userData = { n: L.length, st };
  const G = []; for (let i = 0; i < 80; i++) { const x = lerp(HB.X0, HB.TH, i / 79); G.push([x, -(x - HB.TH) * HB.GS + 15, 0]); } GSL.set(G);
}

/* ---------- Pfeile, Umweg, Strömung ---------- */
const SAR = { down: mkArr(C.blue, 7, 0.9), out: mkArr(C.blue, 7, 0.9), warm: mkArr(C.red, 7, 0.9), up: mkArr(C.red, 7, 0.9) };
{ const y = 11500, z0 = 14000, D = [], G = []; for (let i = 0; i < 60; i++) D.push([lerp(-62000, 112000, i / 59), y, STORM.z + lerp(4000, -3000, i / 59)]); const cu = new T.CatmullRomCurve3([V(-62000, y, z0 - 14000), V(-28000, y, 12000), V(4000, y, 34500), V(35000, y, 40500), V(68000, y, 34500), V(112000, y, 3000)]); for (const p of cu.getPoints(119)) G.push(p.toArray()); RTE[0].set(D); RTE[1].set(G); const K = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU; K.push([STORM.x + 37040 * Math.cos(a), y, STORM.z + 37040 * Math.sin(a)]); } KEEP.set(K); }
function arrows(now) {
  const side = S.mode === 'st' && S.view === 'side', cut = S.mode === 'st' && S.view === 'cut', t = stT(), fx = frontX(STORM.z, t), z = STORM.z + 9000, life = 1 - smooth(t, HB.T0 + 3000, HB.T0 + 6000);
  for (const k in SAR) showArr(SAR[k], side && (k === 'warm' || k === 'out' ? t > HB.T0 + 200 : life > 0.4)); if (side) { const pu = 0.5 + 0.5 * Math.sin(now / 420), d = 900 * pu;
    arrow(SAR.down, [STORM.x - 700, 7200 - d, z], [STORM.x - 700, 1900 - d * 0.6, z], 1500); arrow(SAR.up, [STORM.x + 3000, 4200 + d, z], [STORM.x + 3000, 10200 + d, z], 1500); arrow(SAR.out, [Math.min(STORM.x - 2500, fx + 14000) - d, 2700, z], [Math.min(STORM.x - 6000, fx + 3500) - d, 2700, z], 1500); arrow(SAR.warm, [fx - 15000 + d, 2700, z], [fx - 4500 + d, 2700, z], 1500); }
  for (const f of FLOW) { const on = cut && fx < STORM.x - 9500; f.L.visible = f.h.visible = f.d.visible = on; if (!on) continue; const k = wallH() / 1500, at = p => [fx + p.x * k, p.y * k, STORM.z + 30], Q = f.Q.map(at); f.L.set(Q); const a = Q[60], b = Q[57], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1, h = 230 * k, ux = dx / l, uy = dy / l; f.h.set([[a[0] - ux * h - uy * h * 0.6, a[1] - uy * h + ux * h * 0.6, a[2]], a, [a[0] - ux * h + uy * h * 0.6, a[1] - uy * h - ux * h * 0.6, a[2]]]); f.d.set([0, 1, 2, 3, 4].map(i => { const u = ((now / 5200 + i / 5) % 1) * 59, j = Math.floor(u); return [lerp(Q[j][0], Q[j + 1][0], u - j), lerp(Q[j][1], Q[j + 1][1], u - j), Q[j][2] + 5]; }), [0, 1, 2, 3, 4].map(() => rgb(f.c))); }
  const r = S.mode === 'st' && S.view === 'over' && S.route; RTE[0].visible = RTE[1].visible = KEEP.visible = r;
  const fl = S.mode === 'fl'; TRK.visible = fl && S.view !== 'pilot'; GSL.visible = fl && S.view === 'side'; if (fl) TRK.upto(Math.min(TRK.userData.n - 1, S.t / 0.25 / TRK.userData.st));
  const gr = S.mode === 'gr'; GAR.forEach((a, i) => { showArr(a, gr && S.wind > 1); if (gr && S.wind > 1) { const y = [1.2, 3.2, 6, 9][i], l = S.wind * 0.17 * Math.log(y / 0.06) / Math.log(9 / 0.06) + 0.4; arrow(a, [-GW * 0.44, y, -GD * 0.6], [-GW * 0.44 + l, y, -GD * 0.6], 0.9); } });
}
const GWET = { dry: [0, 0], crust: [0, 1], wet: [1, 0] };
function runAll(dt, now) {
  vT += dt; weather(now); aircraft(now); arrows(now);
  const land = !(S.mode === 'gr' || S.mode === 'wo'); LAND.visible = land; LAMP.visible = land && S.mode !== 'st'; GR.visible = S.mode === 'gr'; GLOBE.visible = S.mode === 'wo'; for (const k in REG) { REG[k].ln.visible = S.mode === 'wo'; REG[k].ln.material.uniforms.uPx.value = S.reg === k ? 6 : 3; }
  if (S.mode === 'wo') needWorld(); if (S.mode === 'gr') { if (S.play) grains(dt); const w = GWET[S.soil]; if (GR.userData.wet) { GR.userData.wet.value = w[0]; GR.userData.cru.value = w[1]; } }
  if (land) { const w = isWall() ? HB.wx(stT(), S.sev, SOCK.position.x, SOCK.position.z) : { dir: 80, now: TYP[S.ty] ? TYP[S.ty].u(isDay()) : 8 }; sock(w.dir, Math.max(2, w.now), now / 1000); }
}
