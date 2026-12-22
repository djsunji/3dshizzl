// Zeichen im Bild: Windsektoren und Windpfeil, Farben auf der Rotorscheibe (Anstellwinkel, Machzahl), Kräfte, Drehpunkt an der Kufe, Höhenmassstab.
const basicM = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, toneMapped: false });
/* ---------- Sektoren des relativen Windes (FAA AC 90-95), fest am Rumpf ---------- */
const SEKTOREN = [['ring', 'Tail rotor vortex ring', C.red, 6.9, 8.1], ['cock', 'Weathercock', C.violet, 8.3, 9.5], ['disc', 'Main rotor vortices', '#ffb400', 9.7, 10.9]];
const SG = group(scene), sekM = {};
function sektGeo(a0, a1, r0, r1) { const n = 40, P = [], I = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n) * DEG, c = Math.cos(a), s = Math.sin(a); P.push(c * r0, 0, s * r0, c * r1, 0, s * r1); if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; }
for (const [k, n, c, r0, r1] of SEKTOREN) { const m = new T.Mesh(sektGeo(...SEKT[k], r0, r1), basicM(c, 0.4)); m.renderOrder = 3; m.raycast = () => {}; SG.add(m); sekM[k] = m; const L = tubes(1.6); const [a0, a1] = SEKT[k], arc = r => [...Array(41)].map((_, i) => { const a = lerp(a0, a1, i / 40) * DEG; return V(Math.cos(a) * r, 0, Math.sin(a) * r); }); tubeGeo([{ p: [...arc(r0), ...arc(r1).reverse()], c, closed: true }], L.geometry); L.renderOrder = 4; SG.add(L); }
// Gradkreis: Nase 0°, alle 30° ein Strich
{ const L = tubes(1.4), P = [{ p: [...Array(97)].map((_, i) => V(Math.cos(i / 96 * TAU) * 6.7, 0, Math.sin(i / 96 * TAU) * 6.7)), c: '#ffffff', a: 0.85 }]; for (let i = 0; i < 12; i++) { const a = i * 30 * DEG; P.push({ p: [V(Math.cos(a) * 6.2, 0, Math.sin(a) * 6.2), V(Math.cos(a) * 6.7, 0, Math.sin(a) * 6.7)], c: '#ffffff' }); } tubeGeo(P, L.geometry); SG.add(L); }
const WPF = arrow('#7fd0ff', 0.17); scene.add(WPF); { const b = new T.MeshBasicMaterial({ color: lin('#39b6ff'), toneMapped: false }); WPF.traverse(o => { if (o.material) o.material = b; o.raycast = () => {}; }); }
/* ---------- Farben auf der Scheibe ---------- */
const DTX = canvasTex(320, 320), DISC = (() => { const n = 96, P = [], U = [], I = []; P.push(0, 0, 0); U.push(0.5, 0.5); for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); P.push(c * HK.R, 0.02, s * HK.R); U.push(0.5 + s * 0.5, 0.5 + c * 0.5); if (i) I.push(0, i, i + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: DTX.t, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, opacity: 0.86 })); m.renderOrder = 5; m.raycast = () => {}; scene.add(m); return m; })();
const RAMP = [[0, [44, 80, 200]], [0.35, [40, 165, 210]], [0.55, [70, 190, 90]], [0.78, [240, 205, 50]], [0.92, [245, 130, 25]], [1, [215, 30, 50]]];
const ramp = u => { u = clamp(u, 0, 1); for (let i = 1; i < RAMP.length; i++) if (u <= RAMP[i][0]) { const [a, p] = RAMP[i - 1], [b, q] = RAMP[i], t = (u - a) / (b - a); return p.map((v, k) => v + (q[k] - v) * t); } return RAMP[RAMP.length - 1][1]; };
let discKey = '', BET1 = null;
function betNow() { const h = S.h, at = siteAt(); return betTrim(at, S.mass * clamp(h.g || 1, 0.3, 2.2), Math.max(0, h.V), clamp(h.nr, 60, 112)); }
function drawDisc(x, W, mode, B) {
  const im = x.createImageData(W, W), d = im.data, c = W / 2; for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const r = (i + 0.5 - c) / c, f = (c - j - 0.5) / c, q = Math.hypot(r, f), k = (j * W + i) * 4; if (q > 1 || q < 0.12) continue; const p = Math.atan2(r, -f), a = aoaAt(B, q, p); let col, al = 235;
    if (mode === 'mach') { const m = machAt(B, q, p); col = a === -99 ? [90, 96, 108] : ramp((m - 0.1) / 0.82); } else if (a === -99) { const s = ((i + j) >> 3) & 1; col = s ? [105, 110, 122] : [70, 75, 86]; } else col = a > STALL ? [190, 12, 60] : ramp(clamp((a - 0) / STALL, 0, 0.93));
    d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = al; } x.putImageData(im, 0, 0);
}
function discStep() {
  DISC.visible = !!S.disc && S.view !== 'pilot' && lebt(); if (!DISC.visible) return; const h = S.h, key = S.disc + Math.round(h.V * 2) + '|' + Math.round((h.g || 1) * 20) + '|' + Math.round(h.nr) + '|' + S.mass + '|' + S.pa + '|' + S.oat;
  if (key !== discKey) { discKey = key; BET1 = betNow(); drawDisc(DTX.g, 320, S.disc, BET1); DTX.t.needsUpdate = true; }
  discN(_d1); hubP(DISC.position).addScaledVector(_d1, 0.1); _q1.setFromUnitVectors(_yy, _d1); DISC.quaternion.setFromAxisAngle(_yy, -h.psi).premultiply(_q1);
}
const _d1 = V(0, 0, 0), _q1 = new T.Quaternion();
/* ---------- Kräfte und Drehpunkt ---------- */
const KR = group(scene), KF = { T: arrow('#2f8bff', 0.075), W: arrow('#e0364b', 0.075), H: arrow('#ffb400', 0.06) }; for (const k in KF) { KR.add(KF[k]); const b = new T.MeshBasicMaterial({ color: KF[k].userData.mat.color, toneMapped: false, depthTest: false, transparent: true }); b.color.convertSRGBToLinear(); KF[k].traverse(o => { if (o.material) o.material = b; o.renderOrder = 8; o.raycast = () => {}; }); }
const PKT = mesh(new T.SphereGeometry(0.13, 20, 14), new T.MeshBasicMaterial({ color: '#ff3355', toneMapped: false, depthTest: false }), KR); PKT.renderOrder = 9;
const KTIP = { T: V(0, 0, 0), W: V(0, 0, 0), H: V(0, 0, 0) };
function kraftStep() {
  KR.visible = S.force && !['pilot', 'hub'].includes(S.view); if (!KR.visible) return; const h = S.h, W = S.mass * G, k = 3.4 / W, hp = hubP(_k1); discN(_k2);
  const Lt = Math.max(0, h.g) * 3.4, u = _k2; KF.T.visible = Lt > 0.05; if (Lt > 0.05) KF.T.set(hp, u, Lt); KTIP.T.copy(hp).addScaledVector(u, Lt); KF.T.scale.set(1, 1, 1);
  const cg = bodyPt([0, HK.cg, 0], _k3); KF.W.set(cg, _k4.set(0, -1, 0), 3.4); KTIP.W.copy(cg).add(_k4.set(0, -3.4, 0));
  const D = HDAT[S.heli], tr = bodyPt(D.tr, _k5), s = mir() ? -1 : 1, L = clamp(h.Ttr * k * 7, 0, 5); KF.H.visible = S.kind !== 'roll' && L > 0.1; if (KF.H.visible) { _k4.set(-Math.sin(h.psi) * s, 0, Math.cos(h.psi) * s); KF.H.set(tr, _k4, L); KTIP.H.copy(tr).addScaledVector(_k4, L); }
  PKT.visible = S.kind === 'roll' && !S.hand; PKT.position.copy(PIV);
}
const _k1 = V(0, 0, 0), _k2 = V(0, 0, 0), _k3 = V(0, 0, 0), _k4 = V(0, 0, 0), _k5 = V(0, 0, 0);
/* ---------- Höhenmassstab: steht fest in der Luft und zieht beim Sinken vorbei ---------- */
const MASS = group(scene); { const P = []; for (let f = 0; f <= 1500; f += 20) { const y = f * FTM, l = f % 100 === 0 ? 1.3 : 0.55; P.push({ p: [V(0, y, 0), V(l, y, 0)], c: '#ffffff', a: f % 100 ? 0.75 : 1 }); } P.push({ p: seg(V(0, 0, 0), V(0, 1500 * FTM, 0), 150), c: '#ffffff' }); const L = tubes(1.7); tubeGeo(P, L.geometry); MASS.add(L);
  for (let f = 0; f <= 1500; f += 100) { const k = canvasTex(192, 72); k.g.fillStyle = 'rgba(8,14,26,.72)'; k.g.fillRect(0, 0, 192, 72); k.g.fillStyle = '#fff'; k.g.font = '700 46px Inter, Arial, sans-serif'; k.g.textAlign = 'center'; k.g.textBaseline = 'middle'; k.g.fillText(f.toLocaleString('en-US'), 96, 38); const m = mesh(new T.PlaneGeometry(1.7, 0.64), new T.MeshBasicMaterial({ map: k.t, transparent: true, toneMapped: false, side: T.DoubleSide, depthWrite: false }), MASS, [2.4, f * FTM, 0]); m.raycast = () => {}; } }
/* Matsch an der festgehaltenen Kufe */
const HALT = (() => { const o = [46, 34 + HK.spur], b = bau(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.12 + 0.03 * (i % 5); b.add(new T.IcosahedronGeometry(r, 1), i % 3 ? '#5b4630' : '#6d5539', [-1.1 + (i * 0.37) % 2.5, 0.02, Math.cos(a) * 0.16], [a, a, 0], [1.5, 0.55, 1.2]); } const g = group(scene, [o[0], 0, o[1]]); b.fertig(g); return g; })();
function zeichenStep() {
  const h = S.h, w = windV(_w1), ws = w.length(); SG.visible = S.sect && !['pilot', 'hub'].includes(S.view); if (SG.visible) { SG.position.copy(hubP(_k1)); SG.position.y -= 1.6; SG.rotation.y = -h.psi; SG.scale.set(1, 1, mir() ? -1 : 1); const b = mir() ? (360 - h.beta) % 360 : h.beta; for (const [k] of SEKTOREN) { const inn = h.V > 3 && inS(b, SEKT[k]); sekM[k].material.opacity = inn ? 0.78 : 0.26; } }
  WPF.visible = ws > 1 && S.air && !['pilot', 'hub'].includes(S.view) && (S.sect || S.tail); if (WPF.visible) { _k2.copy(w).normalize(); const c = hubP(_k1), L = 2 + ws * 0.42; c.y -= 1.6; WPF.set(c.clone().addScaledVector(_k2, -(11.3 + L)), _k2, L); }
  MASS.visible = ['vrs', 'rpm'].includes(S.kind) && !['pilot', 'top', 'chase'].includes(S.view) && !S.hand; MASS.position.set(HP0.x - 10.5, 0, HP0.z - 2.5); HALT.visible = S.kind === 'roll' && !S.hand; HALT.position.z = 34 + (mir() ? -1 : 1) * HK.spur;
  discStep(); kraftStep();
}
/* ---------- Beschriftungen ---------- */
const cabV = () => S.view === 'pilot' || S.view === 'hub', airV = () => S.air && !cabV() && !S.disc && !S.tail;
const camR = () => V(1, 0, 0).applyQuaternion(camera.quaternion), relHub = (r, y) => () => { const u = camR(); u.y = 0; u.normalize(); return hubP().addScaledVector(u, r).add(V(0, y, 0)); };
label('Vortex ring', '', C.orange, relHub(6.1, 0.4), () => airV() && S.h.I > 0.15, 1);
label('Tip vortices', '', '#ffffff', () => { const r = LUFT.rings[4]; return r ? relHub(4.6, r.y)() : hubP(); }, () => airV() && S.rings && S.h.I < 0.15 && S.h.V < 12, 3);
label('Downwash', '', AIRC.down, relHub(-1.2, -6.2), () => airV() && S.h.I < 0.15 && S.h.V < 6 && S.h.vy > -9, 3);
label('Upflow', '', '#dfe7f2', relHub(-7.8, -2.4), () => airV() && S.h.vy < -3.5, 4);
label('Air goes round again', '', AIRC.re, relHub(-6.4, 2.1), () => airV() && S.h.I > 0.15, 3);
label('Wind', '', '#39b6ff', () => WPF.position.clone().add(V(0, 0.4, 0)), () => WPF.visible, 2);
const grad3 = a => String(Math.round(a)).padStart(3, '0');
for (const m of [false, true]) for (const [k, n, c, r0, r1] of SEKTOREN) { const G = m ? [360 - SEKT[k][1], 360 - SEKT[k][0]] : SEKT[k]; label(n, G.map(grad3).join('–') + '°', c, () => { const a = (G[0] + G[1]) / 2 * DEG + S.h.psi; return SG.position.clone().add(V(Math.cos(a) * r1, 0, Math.sin(a) * r1)); }, () => SG.visible && mir() === m, 3); }
label('Advancing blade', '', '#1f6fff', () => bodyPt([0, 3.3, mir() ? -4.2 : 4.2]), () => S.disc && DISC.visible, 2);
label('Retreating blade', '', C.red, () => bodyPt([0, 3.3, mir() ? 4.2 : -4.2]), () => S.disc && DISC.visible, 2);
label('Rotor thrust', '', '#2f8bff', () => KTIP.T, () => KR.visible && KF.T.visible, 2);
label('Weight', '', '#e0364b', () => KTIP.W.clone().add(V(0, 0.2, 0)), () => KR.visible, 3);
label('Tail rotor thrust', '', '#ffb400', () => KTIP.H, () => KR.visible && KF.H.visible, 2);
label('Pivot point', '', '#ff3355', () => PIV, () => KR.visible && PKT.visible, 1);
label('Tail rotor', '', '#ffb400', () => bodyPt(HDAT[S.heli].tr).add(V(0, 1, 0)), () => S.tail && !cabV(), 3);
label('Teeter hinge', '', '#ffb224', () => bodyPt([0, 3.2, 0]), () => S.view === 'hub', 2);
label('Mast', '', '#9fb2c8', () => bodyPt([0, 2.85, 0]), () => S.view === 'hub', 3);
