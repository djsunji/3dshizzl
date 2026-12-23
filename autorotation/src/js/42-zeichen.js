// Zeichen im Bild: Bereiche der Rotorscheibe (getrieben, treibend, Stall), Kräfte, Flugweg mit Abschnitten, Vergleichsflüge, Zielpunkt, Höhenmassstab, Schilder.
const basicM = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, toneMapped: false });
const ZC = { driven: '#2f7bff', drive: '#22c55e', stall: '#e0264b', rev: '#6b7280' };
const PHC = { fly: '#dfe7f2', fail: '#ff4d5e', entry: '#ffb224', settle: '#ffb224', glide: '#3d9bff', flare: '#ff8a1f', level: '#c084fc', cushion: '#2fd070', down: '#2fd070' };
/* ---------- Bereiche auf der Scheibe ---------- */
const DTX = canvasTex(320, 320), DISC = (() => { const n = 96, P = [0, 0, 0], U = [0.5, 0.5], I = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); P.push(c * HK.R, 0.02, s * HK.R); U.push(0.5 + s * 0.5, 0.5 + c * 0.5); if (i) I.push(0, i, i + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: DTX.t, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, opacity: 0.8 })); m.renderOrder = 5; m.raycast = () => {}; scene.add(m); return m; })();
// Anströmung des laufenden Zustands: das Sinken wird so gewählt, dass die Luft gleich durch die geneigte Scheibe strömt wie im Flug
function betNow() { const h = S.h, u = Math.max(0, h.u), at = siteAt(), n = clamp(h.g || 1, 0.3, 2.2), tl = Math.atan2(0.5 * at.rho * HK.f * u * u, S.mass * G * n), w = clamp((h.Vc - u * Math.sin(tl)) / Math.cos(tl), -30, 6); return bet(at, S.mass, u / KTM, w, clamp(h.nr, 60, 115), n); }
const hexN = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function drawDisc(x, W, B) {
  const im = x.createImageData(W, W), d = im.data, c = W / 2, K = {}; for (const k in ZC) K[k] = hexN(ZC[k]);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const r = (i + 0.5 - c) / c, f = (c - j - 0.5) / c, q = Math.hypot(r, f), k = (j * W + i) * 4; if (q > 1 || q < 0.06) continue; const z = q < RIN ? 'stall' : sect(B, q, Math.atan2(r, -f)).z, col = K[z], st = z === 'rev' && ((i + j) >> 3) & 1 ? 0.75 : 1; d[k] = col[0] * st; d[k + 1] = col[1] * st; d[k + 2] = col[2] * st; d[k + 3] = 235; } x.putImageData(im, 0, 0);
}
let discKey = '', BET1 = null;
// Pfeile in der Rotorebene: mit der Drehung (treibt an) oder dagegen (bremst)
const DPF = [...Array(8)].flatMap((_, i) => [0, 1, 2].map(k => { const a = arrow('#ffffff', 0.05); const m = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); a.traverse(o => { if (o.material) o.material = m; o.renderOrder = 7; o.raycast = () => {}; }); scene.add(a); return { a, psi: (i + 0.5) / 8 * TAU, k }; }));
const _d1 = V(0, 0, 0), _d2 = V(0, 0, 0), _d3 = V(0, 0, 0), _q1 = new T.Quaternion();
const discPt = (r, psi, out) => (out || V(0, 0, 0)).set(-Math.cos(psi) * r * HK.R, 0.05, Math.sin(psi) * r * HK.R).applyQuaternion(DISC.quaternion).add(DISC.position);
function discStep() {
  const an = S.disc && !['pilot', 'path'].includes(S.view) && lebt(); DISC.visible = an; if (!an) { DPF.forEach(p => { p.a.visible = false; }); return; }
  const h = S.h, key = [Math.round(h.u), Math.round(h.Vc * 3), Math.round((h.g || 1) * 15), Math.round(h.nr), S.mass, S.pa, S.oat].join();
  if (key !== discKey) { discKey = key; BET1 = betNow(); drawDisc(DTX.g, 320, BET1); DTX.t.needsUpdate = true; }
  discN(_d1); hubP(DISC.position).addScaledVector(_d1, 0.1); _q1.setFromUnitVectors(_yy, _d1); DISC.quaternion.setFromAxisAngle(_yy, -h.psi).premultiply(_q1);
  for (const p of DPF) { const [a, b] = zones(BET1, p.psi), r = p.k === 0 ? (Math.max(a, 0.24) + b) / 2 : p.k === 1 ? (b + 1) / 2 : a * 0.62, ok = p.k === 0 ? b - a > 0.16 : p.k === 1 ? 1 - b > 0.07 : a > 0.3; p.a.visible = ok; if (!ok) continue; const s = p.k === 0 ? 1 : -1, L = p.k === 0 ? 1.15 : 0.8; discPt(r, p.psi, _d2); _d2.addScaledVector(_d1, 0.08); _d3.set(Math.sin(p.psi) * s, 0, Math.cos(p.psi) * s).applyQuaternion(DISC.quaternion); p.a.set(_d2.clone().addScaledVector(_d3, -L / 2), _d3, L); }
}
/* ---------- Kräfte ---------- */
const KR = group(scene), KF = { T: arrow('#2f8bff', 0.075), W: arrow('#e0364b', 0.075), H: arrow('#ffb400', 0.06) }; for (const k in KF) { KR.add(KF[k]); const b = new T.MeshBasicMaterial({ color: KF[k].userData.mat.color, toneMapped: false, depthTest: false, transparent: true }); b.color.convertSRGBToLinear(); KF[k].traverse(o => { if (o.material) o.material = b; o.renderOrder = 8; o.raycast = () => {}; }); }
const KTIP = { T: V(0, 0, 0), W: V(0, 0, 0), H: V(0, 0, 0) }, _k1 = V(0, 0, 0), _k2 = V(0, 0, 0), _k3 = V(0, 0, 0), _k4 = V(0, 0, 0), _k5 = V(0, 0, 0);
function kraftStep() {
  KR.visible = S.force && !['pilot', 'path'].includes(S.view); if (!KR.visible) return; const h = S.h, hp = hubP(_k1); discN(_k2);
  const Lt = clamp(h.g, 0, 1.8) * 3.4; KF.T.visible = Lt > 0.05; if (Lt > 0.05) KF.T.set(hp, _k2, Lt); KTIP.T.copy(hp).addScaledVector(_k2, Lt);
  const cg = bodyPt([0, HK.cg, 0], _k3); KF.W.set(cg, _k4.set(0, -1, 0), 3.4); KTIP.W.copy(cg).add(_k4.set(0, -3.4, 0));
  const tr = bodyPt(HD.tr, _k5), L = clamp(Math.abs(h.Ttr) * 3.4 / (S.mass * G) * 7, 0, 5), s = Math.sign(h.Ttr) || 1; KF.H.visible = L > 0.12; if (KF.H.visible) { _k4.set(-Math.sin(h.psi) * s, 0, Math.cos(h.psi) * s); KF.H.set(tr, _k4, L); KTIP.H.copy(tr).addScaledVector(_k4, L); }
}
/* ---------- Flugweg: Farbe je Abschnitt, Vergleichsflüge, Zielpunkt ---------- */
const WEG = tubes(3.2), CWEG = tubes(3), ZIEL = tubes(2.6), MARK = [], CEND = []; for (const m of [WEG, CWEG, ZIEL]) { m.renderOrder = 4; m.raycast = () => {}; scene.add(m); }
const wegPt = (x, h, z, o) => V(x + o[0], h + HK.cg, z + o[1]);
function wegGeo(R, o, i0, i1) { const L = []; let c = null, P = []; const st = Math.max(1, Math.round((i1 - i0) / 500)); for (let i = i0; i <= i1; i += st) { const f = PHC[R.PH[i]] || PHC.fly, p = wegPt(R.x[i], R.h[i], R.z[i], o); if (f !== c) { if (P.length) { P.push(p); L.push({ p: P, c }); } P = []; c = f; } P.push(p); } if (P.length > 1) L.push({ p: P, c }); return L; }
flHooks.push(() => {
  const R = FL; MARK.length = 0; CEND.length = 0; if (R.o.kind === 'hold') { tubeGeo([], WEG.geometry); tubeGeo([], CWEG.geometry); return; }
  tubeGeo(wegGeo(R, OFF, 0, R.n - 1), WEG.geometry); const at = t => { const h = stateAt(R, t); return wegPt(h.x, h.h, h.z, OFF); }, M = R.M; if (R.tF !== null) MARK.push(['fail', at(R.tF)]); for (const k of ['flare', 'cushion']) if (M[k] !== undefined) MARK.push([k, at(M[k])]);
  const Z = cmpFl(), L = []; for (const c of Z) { const P = [], n = Math.max(1, Math.round(c.R.n / 300)); for (let i = 0; i < c.R.n; i += n) P.push(wegPt(c.R.x[i], c.R.h[i], c.R.z[i], OFF)); L.push({ p: P, c: c.c }); CEND.push([c.n, wegPt(c.R.xT, 0, c.R.zT, OFF), c.c, c.R]); } tubeGeo(L, CWEG.geometry);
});
{ const kr = (r, n) => [...Array(n)].map((_, i) => V(AIM + Math.cos(i / n * TAU) * r, 0.12, Math.sin(i / n * TAU) * r)); tubeGeo([{ p: kr(9, 72), c: '#ffd23f', closed: true }, { p: kr(8.6, 72), c: '#ffd23f', closed: true }], ZIEL.geometry); }
const CPF = [0, 1, 2].map(() => { const m = mesh(new T.CylinderGeometry(9, 9, 0.25, 40), basicM('#fff', 0.85), scene); m.raycast = () => {}; m.renderOrder = 4; return m; });
/* ---------- Höhenmassstab für die Landung: Stange mit Zahlen, sie begleitet den Hubschrauber ---------- */
const MASS = group(scene); { const P = [{ p: seg(V(0, 0, 0), V(0, 100 * FTM, 0), 60), c: '#ffffff' }]; for (let f = 0; f <= 100; f += 10) P.push({ p: [V(0, f * FTM, 0), V(f % 20 ? -0.6 : -1, f * FTM, 0)], c: '#ffffff' }); const L = tubes(2); tubeGeo(P, L.geometry); MASS.add(L);
  for (let f = 0; f <= 100; f += 20) { const k = canvasTex(160, 72); k.g.fillStyle = 'rgba(8,14,26,.74)'; k.g.fillRect(0, 0, 160, 72); k.g.fillStyle = '#fff'; k.g.font = '700 44px Inter, Arial, sans-serif'; k.g.textAlign = 'center'; k.g.textBaseline = 'middle'; k.g.fillText(f + ' ft', 80, 38); const m = mesh(new T.PlaneGeometry(1.9, 0.86), new T.MeshBasicMaterial({ map: k.t, transparent: true, toneMapped: false, side: T.DoubleSide, depthWrite: false }), MASS, [-2.1, f * FTM + (f ? 0 : 0.43), 0]); m.raycast = () => {}; } }
const PFW = arrow('#39b6ff', 0.17); scene.add(PFW); { const b = new T.MeshBasicMaterial({ color: lin('#39b6ff'), toneMapped: false }); PFW.traverse(o => { if (o.material) o.material = b; o.raycast = () => {}; }); }
function zeichenStep() {
  const flug = S.kind !== 'hold' || S.hand; WEG.visible = S.trace && flug && !S.cmp && S.view !== 'pilot'; CWEG.visible = !!S.cmp && S.view !== 'pilot'; ZIEL.visible = flug && !S.cmp && (S.kind === 'full' || S.hand || S.h0 > 60);
  CPF.forEach((m, i) => { const e = CEND[i]; m.visible = CWEG.visible && !!e; if (m.visible) { m.position.copy(e[1]).setY(0.2); m.material.color.set(e[2]).convertSRGBToLinear(); } });
  const hf = S.h.h / FTM; MASS.visible = S.view === 'side' && flug && hf < 130; if (MASS.visible) MASS.position.set(HP0.x - (S.kind === 'hover' && S.h0 < 20 ? 7.2 : 7.8) * Math.cos(S.h.psi), 0, HP0.z - 3);
  const w = windV(_w1), ws = w.length(); PFW.visible = ws > 1 && !['pilot', 'path'].includes(S.view); if (PFW.visible) { _k2.copy(w).normalize(); const c = hubP(_k1), L = 2 + S.wind * 0.12; c.y += 3.2; PFW.set(c.clone().addScaledVector(_k2, -L / 2), _k2, L); }
  discStep(); kraftStep();
}
/* ---------- Beschriftungen ---------- */
const camR = () => V(1, 0, 0).applyQuaternion(camera.quaternion), relHub = (r, y) => () => { const u = camR(); u.y = 0; u.normalize(); return hubP().addScaledVector(u, r).add(V(0, y, 0)); };
const airV = () => LUFT.g.visible;
label('Downwash', '', AIRC.down, relHub(-1.2, -5.4), () => airV() && S.h.Vc > -4 && S.h.V < 30, 3);
label('Air from below', '', AUF, relHub(-5.6, -3.4), () => airV() && S.h.vy < -4, 2);
const zPt = z => () => { const psi = z === 'stall' ? -90 * DEG : z === 'drive' ? 140 * DEG : 90 * DEG, [a, b] = zones(BET1, psi); return discPt(z === 'stall' ? a * 0.6 : z === 'drive' ? (a + b) / 2 : (b + 1) / 2, psi); };
label('Driven region', 'slows the rotor', ZC.driven, zPt('driven'), () => DISC.visible && 1 - zones(BET1, 90 * DEG)[1] > 0.03, 2);
label('Driving region', 'turns the rotor', ZC.drive, zPt('drive'), () => { if (!DISC.visible) return false; const [a, b] = zones(BET1, 140 * DEG); return b - a > 0.1; }, 1);
label('Stall region', 'slows the rotor', ZC.stall, zPt('stall'), () => DISC.visible, 3);
label('Rotor thrust', '', '#2f8bff', () => KTIP.T, () => KR.visible && KF.T.visible, 2);
label('Weight', '', '#e0364b', () => KTIP.W.clone().add(V(0, 0.2, 0)), () => KR.visible, 3);
label('Tail rotor thrust', '', '#ffb400', () => KTIP.H, () => KR.visible && KF.H.visible, 2);
label('Wind', '', '#39b6ff', () => PFW.position.clone().add(V(0, 0.4, 0)), () => PFW.visible, 2);
const wegV = () => WEG.visible && !S.hand && S.view === 'path';
for (const [k, n, c] of [['fail', 'Engine fails', PHC.fail], ['flare', 'Flare', PHC.flare], ['cushion', 'Cushion', PHC.cushion]]) label(n, '', c, () => MARK.find(m => m[0] === k)[1], () => wegV() && MARK.some(m => m[0] === k), k === 'cushion' ? 3 : 2);
label('R44', '', '#ffffff', () => HP0.clone().add(V(0, HK.cg * (GR - 1) + 2.6 * GR, 0)), () => S.view === 'path', 1);
const zielL = label('Aiming point', '', '#ffd23f', () => V(AIM, 1, 0), () => ZIEL.visible && (S.view === 'path' || S.hand), 4);
const cL = [0, 1, 2].map(i => label('', '', '#fff', () => CEND[i][1].clone().add(V(0, 6 + i * 0, 0)), () => CWEG.visible && !!CEND[i], 1));
flHooks.push(() => CEND.forEach(([n, , c, R], i) => { setLabel(cL[i], n, fmt(rund(R.dist, 10)) + ' m'); cL[i].d.style.setProperty('--c', c); }));
