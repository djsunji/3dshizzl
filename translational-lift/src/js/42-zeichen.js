// Zeichen im Bild: Scheibe mit Farben und Auftriebsgebirge, Fahrtpfeile am Blatt, acht Standbilder des Blatts, Rückströmgebiet, Bahn der Blattspitzen, Flugweg, Schilder.
const basicM = (c, op, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), transparent: true, opacity: op === undefined ? 1 : op, depthWrite: false, side: T.DoubleSide, toneMapped: false }, o));
const FARB = { adv: '#ff8a1f', ret: '#2f8bff', lift: '#22c065', rev: '#e0364b', tip: '#ffffff', own: '#d6246e' };
const RAMP = [[0, [44, 80, 200]], [0.3, [40, 165, 210]], [0.52, [70, 190, 90]], [0.75, [240, 205, 50]], [0.9, [245, 130, 25]], [1, [215, 30, 50]]];
const ramp = u => { u = clamp(u, 0, 1); for (let i = 1; i < RAMP.length; i++) if (u <= RAMP[i][0]) { const [a, p] = RAMP[i - 1], [b, q] = RAMP[i], t = (u - a) / (b - a); return p.map((v, k) => v + (q[k] - v) * t); } return RAMP[RAMP.length - 1][1]; };
// Bereich und Beschriftung jeder Farbkarte
const KARTE = {
  speed: { n: 'Airflow speed at the blade', a: '0', b: '280 m/s', f: q => Math.abs(q.UT) / 280 }, aoa: { n: 'Angle of attack', a: '0°', b: '13°, stall', f: q => q.a / STALL },
  lift: { n: 'Lift per metre of blade', a: '0', b: '3 kN/m', f: q => q.L / 3000 }, inflow: { n: 'Downwash at the disc', a: '0', b: '10 m/s', f: q => q.vi / 10 },
};
/* ---------- Scheibe: Netz über Radius und Umlauf, folgt der Neigung der Blätter ---------- */
const SR = 18, SA = 96, SCH = (() => {
  const g = new T.BufferGeometry(), n = (SR + 1) * (SA + 1), I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 4), 4));
  for (let j = 0; j < SA; j++) for (let i = 0; i < SR; i++) { const a = j * (SR + 1) + i, b = a + SR + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } g.setIndex(I);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 4; m.raycast = () => {}; NG.add(m); return m;
})();
const GIT = tubes(1.5); GIT.renderOrder = 6; NG.add(GIT); const RAND = tubes(3.4); RAND.renderOrder = 6; NG.add(RAND); const NABE = tubes(1.6); NABE.renderOrder = 5; NG.add(NABE);
const _cc = new T.Color(), BERG = 1.7 / 3000;                                         // Meter Höhe je N/m
let schKey = '';
function scheibe() {
  const c = CN, zeit = !disc(), an = S.view !== 'blade' && (S.map || S.berg || zeit || S.strobe || S.ring), key = [an, zeit ? PSI : '', S.head, S.kt, S.flap, S.map, S.berg, S.ex, S.uni, S.strobe].join();
  SCH.visible = an && !!(S.map || S.berg || zeit); RAND.visible = NABE.visible = !!an; GIT.visible = !!(an && S.berg); if (!an || key === schKey) return; schKey = key;
  const P = SCH.geometry.attributes.position, C2 = SCH.geometry.attributes.color, K = KARTE[S.berg && !S.map ? 'lift' : S.map], hh = q => S.berg ? Math.max(-0.4, q.L * BERG) : 0.05; let k = 0;
  for (let j = 0; j <= SA; j++) { const p = j / SA * TAU; for (let i = 0; i <= SR; i++, k++) { const r = 0.1 + 0.9 * i / SR, q = K ? schnitt(c, Math.min(r, 0.985), p) : null, v = auf(p, r * c.H.R, q ? hh(q) : 0); P.setXYZ(k, v.x, v.y, v.z);
    if (!q) C2.setXYZW(k, 0.12, 0.16, 0.22, 0.10 + 0.16 * r); else { const g = q.rev ? [90, 96, 110] : ramp(K.f(q)); _cc.setRGB(g[0] / 255, g[1] / 255, g[2] / 255).convertSRGBToLinear(); C2.setXYZW(k, _cc.r, _cc.g, _cc.b, S.berg ? 0.88 : 0.8); } } }
  P.needsUpdate = C2.needsUpdate = true; const n = 72, R = c.H.R;
  if (S.berg) { const L = []; for (let j = 0; j < 24; j++) { const p = j / 24 * TAU; L.push({ p: [...Array(15)].map((_, i) => { const r = 0.1 + 0.9 * i / 14; return auf(p, r * R, hh(schnitt(c, Math.min(r, 0.985), p)) + 0.015); }), c: '#0b1a30', a: 0.55 }); } for (const r of [0.4, 0.7, 0.985]) L.push({ p: [...Array(n)].map((_, j) => auf(j / n * TAU, r * R, hh(schnitt(c, r, j / n * TAU)) + 0.015)), c: '#0b1a30', a: 0.55, closed: true }); tubeGeo(L, GIT.geometry); }
  tubeGeo([{ p: [...Array(n)].map((_, j) => auf(j / n * TAU, R)), c: '#ffffff', a: 0.95, closed: true }], RAND.geometry);
  tubeGeo([{ p: [...Array(n)].map((_, j) => azV(j / n * TAU, R)), c: '#dfe8f5', a: 0.7, dash: 44, closed: true }], NABE.geometry);
}
/* ---------- Rückströmgebiet ---------- */
const REVK = tubes(3); REVK.renderOrder = 7; NG.add(REVK); let revKey = '';
function rueck() { const d = revR(CN), on = disc() && S.view !== 'blade' && (S.map === 'speed' || S.rev) && d > 0.12; REVK.visible = on; const k = S.head + S.kt + S.flap + S.ex; if (!on || k === revKey) return; revKey = k; const m = azV(-PI / 2, d / 2, 0.12); tubeGeo([{ p: [...Array(48)].map((_, i) => m.clone().add(V(Math.cos(i / 48 * TAU) * d / 2, 0, Math.sin(i / 48 * TAU) * d / 2))), c: FARB.rev, a: 1, closed: true }], REVK.geometry); }
/* ---------- Pfeile: Luft, die dem Blatt entgegenkommt ---------- */
const PFR = [0.13, 0.3, 0.45, 0.6, 0.75, 0.9], PF = [...Array(18)].map(() => { const a = arrow('#ffffff', 0.034), m = basicM('#ffffff', 0.96); a.traverse(o => { if (o.material) o.material = m; o.raycast = () => {}; o.renderOrder = 7; }); a.userData.m = m; NG.add(a); return a; });
const PFK = 0.0105, _dv = V(0, 0, 0);
function pfeile() {
  const on = disc() && S.arr, H = HX(); PF.forEach((a, n) => { const i = Math.floor(n / PFR.length), r = PFR[n % PFR.length]; a.visible = false; if (!on || i >= H.N || (S.view === 'blade' && i)) return; const p = PSI + i * TAU / H.N, q = schnitt(CN, r, p), nah = S.view === 'blade', L = Math.abs(q.UT) * PFK * (nah ? 0.55 : 1); if (L < 0.06) return;
    // Bewegungsrichtung des Blatts; die Luft kommt von dort (bei Rückströmung von hinten)
    _dv.set(Math.sin(p), 0, H.dir * Math.cos(p)); if (nah) { _dv.y = Math.tan(clamp(q.ph * 4, -0.9, 0.9)); _dv.normalize(); } const s = q.rev ? -1 : 1, at = auf(p, r * H.R, 0.03).addScaledVector(_dv, s * (0.16 + L)); a.set(at, _dv.multiplyScalar(-s), L); a.visible = true; const d = Math.abs(q.UT) - CN.vt * r; a.userData.m.color.copy(lin(q.rev ? FARB.rev : S.kt < 3 ? '#ffd23f' : d > 0 ? FARB.adv : FARB.ret)); });
}
/* ---------- Acht Standbilder des Blatts mit seinem Auftrieb ---------- */
const NS = 8, STB = [...Array(NS)].map((_, i) => { const g = group(NG), b = group(g), f = group(b), geo = new T.BoxGeometry(1, 0.035, 1); const m = mesh(geo, basicM('#eaf2ff', 0.42, { depthWrite: false }), f); m.renderOrder = 5; const a = arrow(FARB.lift, 0.055); const ma = basicM(FARB.lift, 1); a.traverse(o => { if (o.material) o.material = ma; o.raycast = () => {}; o.renderOrder = 7; }); NG.add(a); m.raycast = () => {}; return { g, b, f, m, a, i, ma, L: 0 }; });
const blattL = (c, p) => { let F = 0; for (let i = 0; i < 16; i++) { const r = 0.12 + 0.88 * (i + 0.5) / 16; F += schnitt(c, r, p).L * 0.88 / 16 * c.H.R; } return F; };   // Auftrieb des ganzen Blatts, N
function standbilder() {
  const on = disc() && S.strobe && S.view !== 'blade', H = HX(); for (const s of STB) { s.g.visible = s.a.visible = on; if (!on) continue; const p = s.i / NS * TAU, L = blattL(CN, p), b = betaB(CN, p), W1 = CN.W / H.N, r1 = 0.62; s.L = L; s.g.rotation.y = rotOf(H, p, 0); s.b.rotation.z = b; s.f.rotation.x = CN.th0 + CN.tc * Math.cos(p) + CN.ts * Math.sin(p); if (H.dir < 0) s.f.rotation.x *= -1; s.m.scale.set(H.R * 0.86, 1, H.c); s.m.position.x = H.R * 0.57;
    const l = Math.max(0.05, 1.7 * L / W1); s.a.set(auf(p, H.R * r1, 0.02), _dv.set(0, 1, 0), l); s.a.visible = true; const u = L / W1; s.ma.color.copy(lin(u > 1.12 ? FARB.adv : u < 0.88 ? FARB.ret : FARB.lift)); }
}
/* ---------- Höchster und tiefster Punkt der Blattspitzen, Fahrtrichtung, Blatt 1 ---------- */
const HIP = mesh(new T.SphereGeometry(0.14, 20, 14), basicM('#ff7a1a'), NG), LOP = mesh(new T.SphereGeometry(0.14, 20, 14), basicM('#2f8bff'), NG); HIP.renderOrder = LOP.renderOrder = 8; HIP.raycast = LOP.raycast = () => {};
const FAHRT = arrow('#39b6ff', 0.1), FAM = basicM('#39b6ff'); scene.add(FAHRT); FAHRT.traverse(o => { if (o.material) o.material = FAM; o.raycast = () => {}; });
const WIND = arrow('#b8e4ff', 0.09); scene.add(WIND); { const m = basicM('#7fd0ff'); WIND.traverse(o => { if (o.material) o.material = m; o.raycast = () => {}; }); }
const B1 = mesh(new T.TorusGeometry(0.3, 0.035, 10, 40), basicM(FARB.own), NG); B1.renderOrder = 9; B1.raycast = () => {};
/* ---------- Flugweg, gefärbt nach der Fahrt ---------- */
const WEG = tubes(5); scene.add(WEG); let wegK = null; const WC = { a: '#8796ab', b: '#ffb400', c: '#22c065', d: '#2f8bff' };
const wegF = k => k < 10 ? WC.a : k < ETL0 ? WC.b : k < ETL1 ? WC.c : WC.d;
function weg() { const on = !disc() && S.trace && S.view !== 'blade'; WEG.visible = on; if (!on || wegK === FL) return; wegK = FL; const L = []; let p = [], f = null; for (let i = 0; i < FL.n; i += 6) { const c = wegF(FL.ias[i]), q = V(FL.x[i], FL.h[i] + 0.25, FL.z[i]); p.push(q); if (f !== null && c !== f) { if (p.length > 1) L.push({ p, c: f, a: 0.95 }); p = [q]; } f = c; } if (p.length > 1) L.push({ p, c: f, a: 0.95 }); tubeGeo(L, WEG.geometry); }
function zeichenStep() {
  scheibe(); rueck(); pfeile(); standbilder(); weg(); const H = HX(), a = Math.hypot(CN.bc, CN.bs), pk = Math.atan2(CN.bs, CN.bc), on = disc() && S.top2 && a > 0.004 && S.view !== 'blade'; HIP.visible = LOP.visible = on; if (on) { HIP.position.copy(auf(pk, H.R)); LOP.position.copy(auf(pk + PI, H.R)); }
  const v = CN.V; FAHRT.visible = disc() && S.kt > 4 && S.view !== 'blade' && !S.air; if (FAHRT.visible) FAHRT.set(ngP(V(H.R * 1.1, 0, 0), _w3), _w1.set(1, 0, 0), 0.8 + v / 30 * 1.1);
  WIND.visible = !disc() && Math.abs(S.hw) > 1 && ['side', 'rotor'].includes(S.view); if (WIND.visible) { const s = S.hw > 0 ? -1 : 1, L = 1.2 + Math.abs(S.hw) * 0.12; WIND.set(_w3.copy(HC).add(_w1.set(s > 0 ? -7.6 - L : 7.6 + L, 0.6, 0)), _w1.set(s, 0, 0), L); }
  B1.visible = S.quiz === 'blade' || !!S.mark; if (B1.visible) { const p = psiFest(); B1.position.copy(auf(p, H.R * 0.8, 0.06)); B1.quaternion.copy(NG.quaternion).invert().multiply(camera.quaternion); }
}
/* ---------- Schilder ---------- */
const WP = V(0, 0, 0), nb = () => disc() && S.view !== 'blade', tipV = s => Math.round(CN.vt + s * CN.V);
const lbA = label('Advancing side', '', FARB.adv, () => ngP(azV(PI / 2, HX().R * 1.02, S.berg ? 0.2 : 0), WP), () => nb() && S.kt > 4 && S.quiz !== 'blade', 1), lbR = label('Retreating side', '', FARB.ret, () => ngP(azV(-PI / 2, HX().R * 1.02, 0), WP), () => nb() && S.kt > 4 && S.quiz !== 'blade', 1);
function schilder() {
  if (!nb()) return; const kn = p => f1(blattL(CN, p) / 1000) + ' kN', ao = p => f1(schnitt(CN, 0.75, p).a / DEG) + '°', t = S.strobe || S.berg || S.map === 'lift' ? [kn(PI / 2) + ' lift on this blade', kn(-PI / 2) + ' lift on this blade'] : S.map === 'aoa' ? ['angle of attack ' + ao(PI / 2), 'angle of attack ' + ao(-PI / 2)] : [`tip: ${Math.round(CN.vt)} + ${Math.round(CN.V)} = ${tipV(1)} m/s`, `tip: ${Math.round(CN.vt)} − ${Math.round(CN.V)} = ${tipV(-1)} m/s`]; setLabel(lbA, 'Advancing side', t[0]); setLabel(lbR, 'Retreating side', t[1]);
}
label('Reverse flow', 'air from behind', FARB.rev, () => ngP(azV(-PI / 2, revR(CN) / 2, 0.15), WP), () => REVK.visible, 2);
label('Highest point', '', '#ff7a1a', () => ngP(HIP.position, WP), () => HIP.visible && S.quiz !== 'blade', 2); label('Lowest point', '', '#2f8bff', () => ngP(LOP.position, WP), () => LOP.visible && S.quiz !== 'blade', 3);
label('This blade', '', FARB.own, () => ngP(B1.position, WP), () => B1.visible, 0);
label('Flight direction', '', '#39b6ff', () => ngP(V(HX().R * 1.1 + 1.6, 0.15, 0), WP), () => FAHRT.visible && ['rotor', 'top'].includes(S.view), 4);
label('Hub plane', 'square to the mast', '#8796ab', () => ngP(azV(-2.4, HX().R, 0), WP), () => NABE.visible && !!S.ring && nb(), 5);
label('More air drawn down', 'rear of the disc', '#e8750c', () => ngP(azV(0, HX().R * 0.8, 0.1), WP), () => nb() && S.map === 'inflow' && S.kt > 4, 2); label('Less air drawn down', 'front of the disc', '#28a5d2', () => ngP(azV(PI, HX().R * 0.8, 0.1), WP), () => nb() && S.map === 'inflow' && S.kt > 4, 2);
const luV = () => LUFT.m.visible && LUFT.g.visible;
label('Tip vortices', '', '#ffffff', () => { const r = LUFT.rings[3]; return r ? WP.set(HC.x + r.x + (S.view === 'behind' ? 0 : r.a), HC.y + r.y, HC.z + r.z + (S.view === 'behind' ? r.a : 0)) : WP.copy(HC); }, () => luV() && S.rings, 3);
label('Own downwash', '', AIRC.down, () => { const r = LUFT.rings[Math.min(8, LUFT.rings.length - 1)]; return r ? WP.set(HC.x + r.x, HC.y + r.y, HC.z + r.z) : WP.copy(HC); }, () => luV(), 3);
label('Headwind', '', '#7fd0ff', () => WP.copy(HC).add(_w1.set(8.6, 1, 0)), () => WIND.visible && S.hw > 0, 3); label('Tailwind', '', '#7fd0ff', () => WP.copy(HC).add(_w1.set(-8.6, 1, 0)), () => WIND.visible && S.hw < 0, 3);
label('16 kt', '', WC.c, () => { const i = Math.round((FL.M.e0 || 0) / FL.dt); return WP.set(FL.x[i], FL.h[i] + 0.3, FL.z[i]); }, () => WEG.visible && !!FL.M.e0, 4); label('24 kt', '', WC.d, () => { const i = Math.round((FL.M.e1 || 0) / FL.dt); return WP.set(FL.x[i], FL.h[i] + 0.3, FL.z[i]); }, () => WEG.visible && !!FL.M.e1, 4);
