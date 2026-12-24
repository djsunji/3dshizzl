// Zeichen im Bild: Bereiche der Rotorscheibe (getrieben, treibend, Stall), Kräfte mit Schublinie und Schwerpunkt, Flugweg, Aufsetzpunkt, Höhenmassstab, Schilder.
const basicM = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, toneMapped: false });
const ZC = { driven: '#2f7bff', drive: '#22c55e', stall: '#e0264b', rev: '#6b7280' };
const PHC = { fly: '#dfe7f2', pre: '#dfe7f2', roll: '#ffb224', balance: '#ffb224', accel: '#3d9bff', climb: '#2fd070', fail: '#ff4d5e', glide: '#3d9bff', flare: '#ff8a1f', down: '#2fd070', back: '#ffb224', vert: '#ff4d5e', dive: '#3d9bff', level: '#2fd070', push: '#ff4d5e' };
const NAH = () => !['pilot', 'path', 'head'].includes(S.view);
/* ---------- Bereiche auf der Scheibe ---------- */
const DTX = canvasTex(320, 320), DISC = (() => { const n = 96, P = [0, 0, 0], U = [0.5, 0.5], I = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); P.push(c * AG.R, 0.02, s * AG.R); U.push(0.5 + s * 0.5, 0.5 + c * 0.5); if (i) I.push(0, i, i + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: DTX.t, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, opacity: 0.8 })); m.renderOrder = 5; m.raycast = () => {}; scene.add(m); return m; })();
const zoneAt = (B, r, psi) => r < RIN ? 'stall' : sect(B, r, psi).z;
// Anfang und Ende des treibenden Bereichs auf einem Strahl
function zones(B, psi) { let a = 1, b = 0; for (let r = 0.06; r <= 1.0001; r += 0.02) if (zoneAt(B, r, psi) === 'drive') { a = Math.min(a, r); b = r; } return b ? [a, b] : [1, 1]; }
const hexN = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function drawDisc(x, W, B) {
  const im = x.createImageData(W, W), d = im.data, c = W / 2, K = {}; for (const k in ZC) K[k] = hexN(ZC[k]);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const r = (i + 0.5 - c) / c, f = (c - j - 0.5) / c, q = Math.hypot(r, f), k = (j * W + i) * 4; if (q > 1 || q < 0.06) continue; const z = zoneAt(B, q, Math.atan2(r, -f)), col = K[z], st = z === 'rev' && ((i + j) >> 3) & 1 ? 0.75 : 1; d[k] = col[0] * st; d[k + 1] = col[1] * st; d[k + 2] = col[2] * st; d[k + 3] = 235; } x.putImageData(im, 0, 0);
}
let discKey = '', BET1 = { mu: 0.1, lam: 0.02, B1: 0.03 };
const betNow = () => ({ mu: S.h.mu, lam: S.h.lam, B1: S.h.B1 });
// Pfeile in der Rotorebene: mit der Drehung (treibt an) oder dagegen (bremst)
const DPF = [...Array(8)].flatMap((_, i) => [0, 1, 2].map(k => { const a = arrow('#ffffff', 0.042); const m = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); a.traverse(o => { if (o.material) o.material = m; o.renderOrder = 7; o.raycast = () => {}; }); scene.add(a); return { a, psi: (i + 0.5) / 8 * TAU, k }; }));
const _d1 = V(0, 0, 0), _d2 = V(0, 0, 0), _d3 = V(0, 0, 0), _q1 = new T.Quaternion();
const discPt = (r, psi, out) => (out || V(0, 0, 0)).set(-Math.cos(psi) * r * AG.R, 0.05, Math.sin(psi) * r * AG.R).applyQuaternion(DISC.quaternion).add(DISC.position);
function discStep() {
  const an = S.disc && NAH() && lebt() && S.h.om > 8; DISC.visible = an; if (!an) { DPF.forEach(p => { p.a.visible = false; }); return; }
  const h = S.h, key = [Math.round(h.mu * 250), Math.round(h.lam * 700), Math.round(h.B1 * 400)].join(); if (key !== discKey) { discKey = key; BET1 = betNow(); drawDisc(DTX.g, 320, BET1); DTX.t.needsUpdate = true; }
  discN(_d1); hubP(DISC.position).addScaledVector(_d1, 0.08); _q1.setFromUnitVectors(_yy, _d1); DISC.quaternion.setFromAxisAngle(_yy, -(h.psi || 0)).premultiply(_q1);
  for (const p of DPF) { const [a, b] = zones(BET1, p.psi), r = p.k === 0 ? (Math.max(a, 0.24) + b) / 2 : p.k === 1 ? (b + 1) / 2 : a * 0.62, ok = p.k === 0 ? b - a > 0.16 : p.k === 1 ? 1 - b > 0.07 : a > 0.3 && a < 1; p.a.visible = ok; if (!ok) continue; const s = p.k === 0 ? 1 : -1, L = p.k === 0 ? 1.0 : 0.7; discPt(r, p.psi, _d2); _d2.addScaledVector(_d1, 0.07); _d3.set(Math.sin(p.psi) * s, 0, Math.cos(p.psi) * s).applyQuaternion(DISC.quaternion); p.a.set(_d2.clone().addScaledVector(_d3, -L / 2), _d3, L); }
}
/* ---------- Kräfte: Rotorkraft, Gewicht, Propellerschub, Widerstand; Schwerpunkt als Kugel ---------- */
const KR = group(scene), KF = { T: arrow('#2f8bff', 0.055), W: arrow('#e0364b', 0.055), P: arrow('#ff8a1f', 0.055), D: arrow('#aeb8c4', 0.045) }; for (const k in KF) { KR.add(KF[k]); const b = new T.MeshBasicMaterial({ color: KF[k].userData.mat.color, toneMapped: false, depthTest: false, transparent: true }); b.color.convertSRGBToLinear(); KF[k].traverse(o => { if (o.material) o.material = b; o.renderOrder = 8; o.raycast = () => {}; }); }
const KTIP = { T: V(0, 0, 0), W: V(0, 0, 0), P: V(0, 0, 0), D: V(0, 0, 0), S: V(0, 0, 0) }, _k1 = V(0, 0, 0), _k2 = V(0, 0, 0), _k3 = V(0, 0, 0), _k4 = V(0, 0, 0), _k5 = V(0, 0, 0);
const SPK = (() => { const k = canvasTex(128, 64), g = k.g; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#101418' : '#ffd23f'; g.fillRect(i * 32, j * 32, 32, 32); } const m = mesh(new T.SphereGeometry(0.085, 24, 16), new T.MeshBasicMaterial({ map: k.t, toneMapped: false, depthTest: false, transparent: true }), scene); m.renderOrder = 10; m.raycast = () => {}; return m; })();
const SLI = tubes(2.4); SLI.renderOrder = 9; SLI.raycast = () => {}; scene.add(SLI); SLI.material.depthTest = false;
const KM = 2.5;                                                                     // Pfeillänge für das Gewicht (m)
function kraftStep() {
  KR.visible = S.force && NAH(); SPK.visible = SLI.visible = KR.visible; if (!KR.visible) return; const h = S.h, W = S.mass * G, hp = hubP(_k1); discN(_k2);
  _k4.set(1, 0, 0).applyQuaternion(KIPP.quaternion); _k4.addScaledVector(_k2, -_k4.dot(_k2)).normalize(); _k3.copy(_k2).multiplyScalar(h.T / W).addScaledVector(_k4, -h.H / W); const Lt = Math.min(2.4, _k3.length()) * KM; _k3.normalize(); KF.T.set(hp, _k3, Lt); KTIP.T.copy(hp).addScaledVector(_k3, Lt);
  const yS = GY.prop[1] - S.zt, cg = bodyPt([0, yS, 0], _k3); SPK.position.copy(cg); SPK.rotation.set(0, 0.6, 0); KTIP.S.copy(cg); KF.W.set(cg, _k4.set(0, -1, 0), KM); KTIP.W.copy(cg).add(_k4.set(0, -KM, 0));
  const pr = bodyPt([GY.prop[0], GY.prop[1], 0], _k5), L = clamp(h.Th / W * KM, 0, 2.4); _k4.set(1, 0, 0).applyQuaternion(KIPP.quaternion); KF.P.visible = L > 0.06; if (KF.P.visible) KF.P.set(pr.clone().addScaledVector(_k4, -0.12 - L), _k4, L); KTIP.P.copy(pr).addScaledVector(_k4, -0.12 - L * 0.6);
  const D = 0.5 * siteAt().rho * AG.f * h.V * h.V / W * KM; KF.D.visible = D > 0.12; if (KF.D.visible) { _k5.set(h.vx + S.wind * KTM, h.vy, 0).normalize().multiplyScalar(-1).applyAxisAngle(_yy, -(h.psi || 0)); KF.D.set(cg, _k5, D); KTIP.D.copy(cg).addScaledVector(_k5, D); }
  SLI.visible = S.zt > 0; if (SLI.visible) tubeGeo([{ p: seg(bodyPt([GY.prop[0], GY.prop[1], 0]), bodyPt([2.6, GY.prop[1], 0]), 30), c: '#ff8a1f', dash: 14 }], SLI.geometry);
}
/* ---------- Flugweg: Farbe je Abschnitt, Zielpunkt ---------- */
const WEG = tubes(3.2), ZIEL = tubes(2.6), MARK = []; for (const m of [WEG, ZIEL]) { m.renderOrder = 4; m.raycast = () => {}; scene.add(m); }
const wegPt = (x, h, z) => V(x + OFF[0], h + AG.cg, (z || 0) + OFF[1]);
function wegGeo(R, i0, i1) { const L = []; let c = null, P = []; const st = Math.max(1, Math.round((i1 - i0) / 500)); for (let i = i0; i <= i1; i += st) { const f = PHC[R.PH[i]] || PHC.fly, p = wegPt(R.x[i], R.h[i], R.z[i]); if (f !== c) { if (P.length) { P.push(p); L.push({ p: P, c }); } P = []; c = f; } P.push(p); } if (P.length > 1) L.push({ p: P, c }); return L; }
flHooks.push(() => {
  const R = FL, M = R.M; MARK.length = 0; if (STEADY.includes(R.o.kind)) { tubeGeo([], WEG.geometry); return; } tubeGeo(wegGeo(R, 0, R.n - 1), WEG.geometry);
  const at = t => { const h = stateAt(R, t); return wegPt(h.x, h.h, h.z); }, m = (k, t) => { if (t !== undefined && t !== null) MARK.push([k, at(t)]); }; if (R.o.kind === 'land') { m('Engine fails', R.tF); m('Flare', M.flare); m('Touchdown', R.tTD); } else if (R.o.kind === 'takeoff') { m('Brakes off', M.rel); m('Lift-off', M.accel); m('Climb', M.climb); } else if (R.o.kind === 'slow') { m('Throttle back', M.back); m('Vertical descent', M.vert); m('Nose down', M.dive); m('Power on', M.level); } else if (R.o.kind === 'push') m('Push over', M.push);
});
{ const kr = (r, n) => [...Array(n)].map((_, i) => V(AIM + Math.cos(i / n * TAU) * r, 0.1, Math.sin(i / n * TAU) * r)); tubeGeo([{ p: kr(6, 72), c: '#ffd23f', closed: true }, { p: kr(5.7, 72), c: '#ffd23f', closed: true }], ZIEL.geometry); }
/* ---------- Höhenmassstab: Stange mit Zahlen, sie begleitet den Tragschrauber nahe am Boden ---------- */
const MASS = group(scene); { const P = [{ p: seg(V(0, 0, 0), V(0, 60 * FTM, 0), 60), c: '#ffffff' }]; for (let f = 0; f <= 60; f += 5) P.push({ p: [V(0, f * FTM, 0), V(f % 10 ? -0.35 : -0.6, f * FTM, 0)], c: '#ffffff' }); const L = tubes(2); tubeGeo(P, L.geometry); MASS.add(L);
  for (let f = 0; f <= 60; f += 10) { const k = canvasTex(160, 72); k.g.fillStyle = 'rgba(8,14,26,.74)'; k.g.fillRect(0, 0, 160, 72); k.g.fillStyle = '#fff'; k.g.font = '700 44px Inter, Arial, sans-serif'; k.g.textAlign = 'center'; k.g.textBaseline = 'middle'; k.g.fillText(f + ' ft', 80, 38); const m = mesh(new T.PlaneGeometry(1.3, 0.58), new T.MeshBasicMaterial({ map: k.t, transparent: true, toneMapped: false, side: T.DoubleSide, depthWrite: false }), MASS, [-1.35, f * FTM + (f ? 0 : 0.3), 0]); m.raycast = () => {}; } }
const PFW = arrow('#39b6ff', 0.11); scene.add(PFW); { const b = new T.MeshBasicMaterial({ color: lin('#39b6ff'), toneMapped: false }); PFW.traverse(o => { if (o.material) o.material = b; o.raycast = () => {}; }); }
function zeichenStep() {
  const flug = !stet(); WEG.visible = S.trace && flug && !['pilot', 'head'].includes(S.view); ZIEL.visible = S.kind === 'land' && S.view !== 'head';
  const hf = S.h.h / FTM; MASS.visible = S.view === 'side' && ['land', 'takeoff'].includes(S.kind) && hf < 75 && !S.duo; if (MASS.visible) MASS.position.set(HP0.x - 5.6, 0, HP0.z - 3);
  const w = windV(_w1), ws = w.length(); PFW.visible = ws > 1 && NAH(); if (PFW.visible) { _k2.copy(w).normalize(); const c = hubP(_k1), L = 1.4 + S.wind * 0.08; c.y += 1.8; PFW.set(c.clone().addScaledVector(_k2, -L / 2), _k2, L); }
  discStep(); kraftStep();
}
/* ---------- Beschriftungen ---------- */
const camR = () => V(1, 0, 0).applyQuaternion(camera.quaternion), relHub = (r, y) => () => { const u = camR(); u.y = 0; u.normalize(); return hubP().addScaledVector(u, r).add(V(0, y, 0)); };
const airV = () => LUFT.g.visible;
label('Air from below', '', AUF, relHub(3.6, -2.6), () => airV() && !S.duo && S.h.V > 8, 3);
label('Autogyro', 'no engine on the rotor', '#c5161d', () => hubP().add(V(0, 0.9, 0)), () => S.duo && NAH(), 1);
label('Helicopter R44', 'engine turns the rotor', '#1d6fe0', () => RG44.position.clone().add(V(0, RH + 1, 0)), () => S.duo && NAH(), 1);
const zPt = z => () => { const psi = z === 'stall' ? -90 * DEG : z === 'drive' ? 180 * DEG : 90 * DEG, [a, b] = zones(BET1, psi); return discPt(z === 'stall' ? a * 0.6 : z === 'drive' ? (a + b) / 2 : (b + 1) / 2, psi); };
label('Driven region', 'slows the rotor', ZC.driven, zPt('driven'), () => DISC.visible && 1 - zones(BET1, 90 * DEG)[1] > 0.03, 2);
label('Driving region', 'turns the rotor', ZC.drive, zPt('drive'), () => { if (!DISC.visible) return false; const [a, b] = zones(BET1, 180 * DEG); return b - a > 0.1; }, 1);
label('Stall region', 'slows the rotor', ZC.stall, zPt('stall'), () => DISC.visible, 3);
label('Rotor force', '', '#2f8bff', () => KTIP.T, () => KR.visible, 1);
label('Weight', '', '#e0364b', () => KTIP.W.clone().add(V(0, 0.2, 0)), () => KR.visible, 3);
label('Propeller thrust', '', '#ff8a1f', () => KTIP.P, () => KR.visible && KF.P.visible, 2);
label('Centre of gravity', '', '#ffd23f', () => KTIP.S, () => KR.visible && S.zt > 0, 2);
label('Wind', '', '#39b6ff', () => PFW.position.clone().add(V(0, 0.4, 0)), () => PFW.visible, 2);
const inK = (p, g) => () => (g || GM.kopf).localToWorld(V(...p));
label('Teeter hinge', 'both blades rock on it', '#e0a21c', inK([0, 0.05, 0.07], GM.nabe), () => S.view === 'head', 1);
label('Rotor head', 'tilts with the stick', '#aeb6bc', inK([-0.17, 0.05, -0.05]), () => S.view === 'head', 2);
label('Ring gear', 'only for the pre-rotation', '#5e666d', inK([0.22, 0.15, 0]), () => S.view === 'head', 3);
const mL = [0, 1, 2, 3].map(i => label('', '', '#fff', () => MARK[i][1], () => S.trace && !S.hand && S.view === 'path' && !!MARK[i], 2 + i * 0.1)), MKC = { 'Engine fails': '#ff4d5e', Flare: '#ff8a1f', Touchdown: '#2fd070', 'Lift-off': '#3d9bff', Climb: '#2fd070', 'Vertical descent': '#ff4d5e', 'Nose down': '#3d9bff', 'Power on': '#2fd070' };
flHooks.push(() => MARK.forEach(([n], i) => { setLabel(mL[i], n); mL[i].d.style.setProperty('--c', MKC[n] || '#ffb224'); }));
