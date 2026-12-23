// Zeichen im Bild: Kräfte mit Hebelarmen, Drehpunkt an der Kufe, Winkelmesser mit kritischem Winkel, Rotorebene gegen den Horizont, Abstand der Blattspitzen, Wind, Schilder.
const FARB = { T: '#2f8bff', W: '#e0364b', H: '#ffb400', N: '#22c55e', wind: '#39b6ff', disc: '#ffd23f', piv: '#ff3d8b' };
const vorne = c => { const m = new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, depthTest: false, transparent: true }); return m; };
const pfeilV = (c, r) => { const a = arrow(c, r), m = vorne(c); a.traverse(o => { if (o.material) o.material = m; o.renderOrder = 9; o.raycast = () => {}; }); scene.add(a); return a; };
const KF = { T: pfeilV(FARB.T, 0.07), W: pfeilV(FARB.W, 0.07), H: pfeilV(FARB.H, 0.055), NL: pfeilV(FARB.N, 0.055), NR: pfeilV(FARB.N, 0.055), wind: pfeilV(FARB.wind, 0.11) }, TIP = {}; for (const k in KF) TIP[k] = V(0, 0, 0);
const _a1 = V(0, 0, 0), _a2 = V(0, 0, 0), _a3 = V(0, 0, 0), _yy = V(0, 1, 0);
const LINI = tubes(2.6, { depthTest: false }), PLIN = tubes(3.4, { depthTest: false }); for (const m of [LINI, PLIN]) { m.renderOrder = 8; m.raycast = () => {}; scene.add(m); }
const kreis = (c, r) => { const m = mesh(new T.SphereGeometry(r, 18, 12), vorne(c), scene); m.renderOrder = 10; m.raycast = () => {}; return m; }, PIVK = kreis(FARB.piv, 0.13), CGK = kreis('#ffffff', 0.1);
// Rotorebene: Ring und Linie durch die Spitzen, dazu die Waagrechte
const RING = tubes(2.6), WAAG = tubes(1.8); { const kr = [...Array(72)].map((_, i) => V(Math.cos(i / 72 * TAU), 0, Math.sin(i / 72 * TAU))); tubeGeo([{ p: kr, c: FARB.disc, closed: true, a: 0.95 }], RING.geometry); tubeGeo([{ p: seg(V(0, 0, -1), V(0, 0, 1), 40), c: '#ffffff', dash: 14 }], WAAG.geometry); for (const m of [RING, WAAG]) { m.renderOrder = 6; m.raycast = () => {}; scene.add(m); } }
// Hangwinkel: Linie auf dem Hang, Waagrechte und Bogen dazwischen
const HWIN = tubes(3, { depthTest: false }), HWT = V(0, 0, 0); HWIN.renderOrder = 5; HWIN.raycast = () => {}; scene.add(HWIN); let hwKey = '';
function hangWinkel() {
  HWIN.visible = !flach() && !cabV() && S.view !== 'top' && S.view !== 'skid'; if (!HWIN.visible) return; const k = [S.slope, S.up, laengs(), S.view].join(); if (k === hwKey) return; hwKey = k; const a = S.slope * DEG, u = S.up, q = laengs() ? 2.6 : S.view === 'front' ? 2.6 : -2.4, l = -4.9, L = 9.8, p = (r, w) => wP((l + r * Math.cos(w)) * u, l * Math.tan(a) + r * Math.sin(w) + 0.05, laengs() ? -q : q), b = [];
  for (let i = 0; i <= 12; i++) b.push(p(7.6, a * i / 12)); tubeGeo([{ p: [p(0, a), p(L / Math.cos(a), a)], c: '#ff9f2e' }, { p: seg(p(0, 0), p(L, 0), 24), c: '#ffffff', dash: 16 }, { p: b, c: '#ff9f2e' }], HWIN.geometry); HWT.copy(p(8.4, a * 0.5));
}
/* Winkelmesser: Sektor am Drehpunkt, grün bis zum kritischen Winkel, rot darüber. Ebene quer zur Längsachse, hinter der Kabine gezeichnet */
const MESS = (() => { const n = 48, r0 = 2.55, r1 = 3.35, pos = new Float32Array((n + 1) * 6), col = new Float32Array((n + 1) * 8), ix = []; for (let i = 0; i < n; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 4)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 7; m.raycast = () => {}; scene.add(m); const G1 = lin('#2fbf68'), RO = lin('#f0364c'), MAXW = 42;
  return { m, r0, r1, MAXW, set(p, q, krit) { for (let i = 0; i <= n; i++) { const w = i / n * MAXW, a = w * DEG, c = w <= krit ? G1 : RO; for (const j of [0, 1]) { const r = j ? r1 : r0, k = i * 2 + j; pos[k * 3] = p.x; pos[k * 3 + 1] = p.y + Math.sin(a) * r; pos[k * 3 + 2] = p.z - q * Math.cos(a) * r; col[k * 4] = c.r; col[k * 4 + 1] = c.g; col[k * 4 + 2] = c.b; col[k * 4 + 3] = 0.62; } } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; } }; })();
// Kufe, um die es kippt: 1 rechts, 0 links
function pivI() { if (S.kind === 'roll' || S.kind === 'state' || S.kind === 'tilt') return (S.hand ? (handO ? handO.side : 1) : S.side) > 0 ? 1 : 0; return S.up > 0 ? 1 : 0; }
const pivP = (x, out) => bodyPt([x || 0, 0.02, ART[S.heli].P[pivI()]], out), MX = -1.35;
const kritNow = () => { const e = envNow(), i = pivI(); if (S.kind === 'tilt') return statCrit(e)(i); return critAng(e, i, Math.max(0, S.h.T)); };
const messAn = () => S.gauge && !laengs() && !cabV() && S.view !== 'top' && S.view !== 'side';
let kritV = 20;
function zeichenStep() {
  const h = S.h, a = ART[S.heli], e = envNow(), W = e.W, k = 3.2 / W, L = laengs(), an = S.force && !cabV(), q = pivI() ? 1 : -1;
  const pf = (n, on, p, d, len) => { KF[n].visible = on && len > 0.12; if (KF[n].visible) { KF[n].set(p, d, len); TIP[n].copy(p).addScaledVector(d, len); } };
  const nah = S.view === 'skid', hp = hubP(_a1), dn = discN(_a2), cg = HP0; pf('T', an && !nah && !aus(), hp.clone(), dn, h.T * k); pf('W', an && !nah, cg.clone(), V(0, -1, 0), 3.2);
  pf('H', an && !nah && !L && !aus(), bodyPt(HDAT[S.heli].tr), V(0, -Math.sin(h.rol), Math.cos(h.rol)).multiplyScalar(Math.sign(h.Tt) || 1), Math.abs(h.Tt) * k * 7);
  const n = L ? V(-Math.sin(slNow()), Math.cos(slNow()), 0) : V(0, Math.cos(slNow()), -Math.sin(slNow())); if (!L) for (const [i, nm] of [[0, 'NL'], [1, 'NR']]) { const F = i ? h.FR : h.FL, p = bodyPt([0.3, 0, a.P[i]]), len = clamp(Math.abs(F) * k, 0, 3.4) * (nah ? 0.45 : 1), d = n.clone().multiplyScalar(Math.sign(F) || 1); pf(nm, an, F > 0 ? p.clone().addScaledVector(d, -len) : p, d, len); if (KF[nm].visible) TIP[nm].copy(p).addScaledVector(d, F > 0 ? -len : len); } else KF.NL.visible = KF.NR.visible = false;
  CGK.visible = (an && !nah) || S.kind === 'tilt'; CGK.position.copy(cg);
  // Wind
  const wi = Math.abs(S.wind) > 0.5 && !L && !cabV(); KF.wind.visible = wi; if (wi) { const d = V(0, 0, Math.sign(S.wind)), len = 1.6 + Math.abs(S.wind) * 0.09, p = HP0.clone().add(V(0, 0.4, -Math.sign(S.wind) * (2.7 + len))); KF.wind.set(p, d, len); TIP.wind.copy(p).addScaledVector(d, len / 2); }
  // Drehpunkt, Hebelarme
  const mess = messAn(), pv = pivP(MX); PIVK.visible = (an && S.gauge && !L) || mess; PIVK.position.copy(pivP(0)); PIVK.scale.setScalar(nah ? 0.5 : 1); const lin1 = [];
  if (an && S.gauge && !L && S.view === 'back') { const y = PIVK.position.y - 0.25, pz = PIVK.position.z; const arm = (z, c) => lin1.push({ p: [V(0, y, pz), V(0, y, z)], c }), lot = (p, c) => lin1.push({ p: seg(p, V(0, y, p.z), 14), c, dash: 9 }); lot(cg, FARB.W); arm(cg.z, FARB.W); }
  if (S.kind === 'tilt' && !cabV()) lin1.push({ p: seg(V(0, cg.y + 0.5, cg.z), V(0, 0.2, cg.z), 24), c: FARB.W, dash: 14 });
  tubeGeo(lin1, LINI.geometry); LINI.visible = lin1.length > 0;
  MESS.m.visible = PLIN.visible = mess; if (mess) { const kr = kritNow(); kritV = kr; MESS.set(pv, q, kr); const w = Math.max(0, q * h.rol), z = (r, g) => V(pv.x, pv.y + Math.sin(g) * r, pv.z - q * Math.cos(g) * r); tubeGeo([{ p: [pv.clone(), z(MESS.r1 + 0.35, w)], c: '#ffffff' }, { p: [pv.clone(), z(MESS.r1 + 0.1, 0)], c: '#cfd8e4', a: 0.6 }], PLIN.geometry); }
  hangWinkel();
  // Rotorebene
  const di = S.disc && !cabV() && !aus(); RING.visible = WAAG.visible = di; if (di) { RING.position.copy(hp).addScaledVector(dn, 0.16); RING.quaternion.setFromUnitVectors(_yy, dn); RING.scale.setScalar(a.R); WAAG.position.copy(RING.position); WAAG.scale.setScalar(a.R + 0.9); WAAG.rotation.y = L ? PI / 2 : 0; }
  // Abstand der bergseitigen Blattspitze
  ABST.visible = S.clear && !cabV(); if (ABST.visible) { const d = Math.sign(slNow()) || 1, b = spitzeP(d), y = basisY() + b.z * Math.tan(slNow()); tubeGeo([{ p: [b.top, b.top.clone().setY(y)], c: '#ff5a3c' }], ABST.geometry); ABT.copy(b.top).setY((b.top.y + y) / 2); abstV = b.top.y - y; }
}
const ABST = tubes(3.2), ABT = V(0, 0, 0); let abstV = 0; ABST.renderOrder = 7; ABST.raycast = () => {}; scene.add(ABST);
function spitzeP(d) { const h = S.h, w = h.rol + h.b1, R = ART[S.heli].R, hp = hubP(), z = (laengs() ? hp.x : hp.z) + d * R * Math.cos(w), y = hp.y - d * R * Math.sin(w); return { z, top: laengs() ? V(z, y, 0) : V(0, y, z) }; }
/* ---------- Beschriftungen ---------- */
label('Rotor thrust', '', FARB.T, () => TIP.T, () => KF.T.visible, 1);
label('Weight', '', FARB.W, () => TIP.W.clone().add(V(0, 0.15, 0)), () => KF.W.visible, 2);
label('Tail rotor thrust', '', FARB.H, () => TIP.H, () => KF.H.visible, 3);
label('Skid load', '', FARB.N, () => (S.h.FL > S.h.FR ? TIP.NL : TIP.NR), () => KF.NL.visible || KF.NR.visible, 4);
label('Wind', '', FARB.wind, () => TIP.wind.clone().add(V(0, 0.4, 0)), () => KF.wind.visible, 3);
label('Pivot point', '', FARB.piv, () => PIVK.position, () => PIVK.visible && S.view !== 'top', 2);
label('Centre of gravity', '', '#ffffff', () => CGK.position, () => CGK.visible, 4);
const mP = (w, r) => { const pv = pivP(MX), q = pivI() ? 1 : -1; return V(pv.x, pv.y + Math.sin(w * DEG) * r, pv.z - q * Math.cos(w * DEG) * r); };
const kL = label('Critical angle', '', '#f0364c', () => mP(clamp(kritV, 0, MESS.MAXW), MESS.r1 + 0.15), () => MESS.m.visible && kritV < MESS.MAXW, 1);
label('Rotor disc', '', FARB.disc, () => { const d = laengs() ? V(-1, 0, 0) : V(0, 0, -(S.up || 1)); return RING.position.clone().addScaledVector(d, ART[S.heli].R * 0.9); }, () => RING.visible, 3);
label('Upslope skid', '', '#ffffff', () => bodyPt([1.2, 0.05, ART[S.heli].P[S.up > 0 ? 1 : 0] * 1.75]), () => !laengs() && !flach() && !cabV(), 3);
label('Downslope skid', '', '#ffffff', () => bodyPt([1.2, 0.05, ART[S.heli].P[S.up > 0 ? 0 : 1] * 1.75]), () => !laengs() && !flach() && !cabV(), 4);
const hwL = label('Slope', '', '#ff9f2e', () => HWT, () => HWIN.visible, 1);
const abL = label('Blade clearance', '', '#ff5a3c', () => ABT, () => ABST.visible, 1);
label('Safe side', '', '#22c55e', () => LEUTE[0].position.clone().add(V(0, 1.95, 0)), () => LEUTE[0].visible, 3);
label('Danger', '', '#f0364c', () => LEUTE[1].position.clone().add(V(0, 1.95, 0)), () => LEUTE[1].visible, 2);
label('Tail rotor', '', FARB.H, () => bodyPt(HDAT[S.heli].tr), () => laengs() && !cabV(), 2);
for (const [k, n] of [['ice', 'Frozen skid'], ['mud', 'Mud'], ['tie', 'Tie-down'], ['root', 'Tree root']]) label(n, '', FARB.piv, () => FALL[k].position.clone().add(V(0.4, 0.1, 0)), () => FALL[k].visible && !cabV(), 1);
function schilder() { setLabel(hwL, 'Slope ' + S.slope + '°'); setLabel(kL, 'Critical angle ' + Math.round(kritV) + '°'); setLabel(abL, 'Blade clearance ' + Math.max(0, abstV).toFixed(1) + ' m'); }
