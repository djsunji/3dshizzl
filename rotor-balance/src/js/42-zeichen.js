// Zeichen im Bild: Bahnen der Blattspitzen, Blitzbilder, Kräfte, Uhr um den Rotor, Schilder an den Teilen.
const basicM = (c, op, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), transparent: true, opacity: op === undefined ? 1 : op, depthWrite: false, side: T.DoubleSide, toneMapped: false }, o));
const NG = group(scene), BAHN = tubes(3.4), NRG = 96; NG.add(BAHN); BAHN.renderOrder = 6; BAHN.raycast = () => {}; let bahnK = '';
/* Eine Bahn je Blatt in seiner Farbe; liegen alle zusammen, eine grüne */
function bahnen(H) {
  const w = werte(), k = [S.head, S.kt, S.at, S.nr, EXT(), NRV.toFixed(2), w.h.map(x => x.toFixed(1))].join(); if (k === bahnK) return; bahnK = k; const L = [], eins = w.sp < 3;
  for (let i = 0; i < (eins ? 1 : H.N); i++) L.push({ p: [...Array(NRG)].map((_, j) => { const p = j / NRG * TAU, b = winkel(H, i, p) - (eins ? w.h[i] / 1000 / H.R * EXT() : 0); return V(-Math.cos(p) * H.R * Math.cos(b), H.R * Math.sin(b), H.dir * Math.sin(p) * H.R * Math.cos(b)); }), c: eins ? '#2fcf6a' : BC[i], a: 0.95, closed: true });
  tubeGeo(L, BAHN.geometry);
}
/* ---------- Blitzbilder: jede Blattspitze blitzt an derselben Stelle auf und bleibt als Bild stehen ---------- */
const BLITZ = group(scene), BB = BC.map(c => mesh(new T.BoxGeometry(0.02, 0.05, 0.2), basicM(c, 0.9), BLITZ)), LINIE = tubes(2.2); BLITZ.add(LINIE); LINIE.raycast = () => {}; LINIE.renderOrder = 5; BB.forEach(m => { m.raycast = () => {}; m.renderOrder = 7; }); let hellB = [0, 0, 0, 0, 0], letzt = [], linK = '';
const quer = V(-Math.sin(A0), 0, Math.cos(A0));
function blitze(H, dt) {
  BLITZ.visible = S.view === 'tips' && !S.flag && NRV > 0.6; const kp = Math.atan2(H.dir * Math.sin(A0), -Math.cos(A0));      // Azimut in Drehrichtung ab dem Heck beim Blitz
  for (let i = 0; i < H.N; i++) { const p = ((PSI + i * TAU / H.N - kp) / TAU) % 1; if (letzt[i] !== undefined && Math.floor(PSI / TAU + i / H.N - kp / TAU) !== letzt[i]) hellB[i] = 1; letzt[i] = Math.floor(PSI / TAU + i / H.N - kp / TAU); hellB[i] *= Math.exp(-dt * 5); }
  if (!BLITZ.visible) return; const b0 = flug(), pz = b0.b0 + b0.bc * Math.cos(kp) + b0.bs * Math.sin(kp), c = _k1.copy(HC).addScaledVector(dirA, H.R * Math.cos(pz) + 0.06), up = welle(kopf(), _k2), y0 = H.R * Math.sin(pz), w = werte(), d = 0.27; c.addScaledVector(up, y0);
  BB.forEach((m, i) => { m.visible = i < H.N; if (!m.visible) return; m.position.copy(c).addScaledVector(quer, (i - (H.N - 1) / 2) * d); m.position.y += w.h[i] / 1000 * EXT(); m.rotation.y = -A0; m.material.opacity = 0.72 + 0.28 * hellB[i]; m.scale.set(1, 1 + 0.5 * hellB[i], 1); });
  const k = [S.head, c.x.toFixed(2), c.y.toFixed(3), c.z.toFixed(2)].join(); if (k !== linK) { linK = k; const a = c.clone().addScaledVector(quer, -H.N * d / 2 - 0.1), e = c.clone().addScaledVector(quer, H.N * d / 2 + 0.1); tubeGeo([{ p: seg(a, e, 24), c: '#ffffff', a: 0.95, dash: 14 }], LINIE.geometry); }
}
/* ---------- Kräfte: Unwucht dreht mit, starkes Blatt hebt ---------- */
const KA = { L: arrow('#ff3b6b', 0.055), Q: arrow('#2f8bff', 0.055) }, KE = { L: V(0, 0, 0), Q: V(0, 0, 0) }, _k1 = V(0, 0, 0), _k2 = V(0, 0, 0), _k3 = V(0, 0, 0);
for (const k in KA) { scene.add(KA[k]); const b = basicM(k === 'L' ? '#ff3b6b' : '#2f8bff', 1, { depthTest: false }); KA[k].traverse(o => { if (o.material) o.material = b; o.renderOrder = 9; o.raycast = () => {}; }); }
const azV = (H, p, r, y) => V(-Math.cos(p) * r, y || 0, H.dir * Math.sin(p) * r);
function kraefte(H) {
  const w = werte(), on = S.force && NRV > 0.6 && ['heli', 'edge', 'top'].includes(S.view), l = on && an('lat') && w.lat > 0.2, q = on && an('vert') && w.vert > 0.08, u = H.R / 5; KA.L.visible = l; KA.Q.visible = q; const up = welle(kopf(), _k2);
  if (l) { const p = PSI + Math.atan2(w.L[1], w.L[0]), d = azV(H, p, 1), a = _k1.copy(HC).addScaledVector(up, 0.32 * u), n = u * clamp(0.9 + 2.6 * w.lat, 1, 3.6); KA.L.set(a, d, n); KE.L.copy(a).addScaledVector(d, n); }
  if (q) { const p = PSI + Math.atan2(w.Q[1], w.Q[0]), d = azV(H, p, 0.72 * H.R), a = _k3.copy(HC).add(d).addScaledVector(up, 0.72 * H.R * Math.sin(flug().b0) + 0.12), n = u * clamp(0.7 + 2.4 * w.vert, 0.9, 2.6); KA.Q.set(a, up, n); KE.Q.copy(a).addScaledVector(up, n); }
}
/* ---------- Uhr um den Rotor: Stellung von Blatt 1 beim stärksten Ausschlag ---------- */
const UHR = group(NG), UZ = tubes(5), UK = tubes(1.8), UE = V(0, 0, 0); UHR.add(UZ, UK); [UZ, UK].forEach(m => { m.renderOrder = 6; m.raycast = () => {}; }); let uhrK = '';
function uhr(H) {
  const w = werte(), on = S.clock && NRV > 0.6; UHR.visible = !!on; if (!on) return; const vt = S.clock === 'vert', z = vt ? w.Q : w.L, a = vt ? uhrVert(H, z) : uhrLat(H, z), k = [S.head, a.toFixed(2), len(z) > 0.04].join(); UE.set(Math.cos(a) * H.R * 0.86, 0.45, Math.sin(a) * H.R * 0.86); if (k === uhrK) return; uhrK = k;
  const r = H.R * 1.09, L = [{ p: [...Array(97)].map((_, i) => V(Math.cos(i / 96 * TAU) * r, 0.1, Math.sin(i / 96 * TAU) * r)), c: '#ffffff', a: 0.9 }]; for (let i = 0; i < 12; i++) { const c = Math.cos(i * PI / 6), s = Math.sin(i * PI / 6), f = i % 3 ? 0.96 : 0.9; L.push({ p: [V(c * r * f, 0.1, s * r * f), V(c * r, 0.1, s * r)], c: '#ffffff', a: 0.95 }); } tubeGeo(L, UK.geometry);
  UZ.visible = len(z) > 0.04; tubeGeo([{ p: [V(0, 0.45, 0), UE.clone()], c: BC[0], a: 1 }], UZ.geometry);
}
/* ---------- Fahrtrichtung ---------- */
const FAHRT = arrow('#7fd0ff', 0.12); scene.add(FAHRT); { const b = basicM('#39b6ff'); FAHRT.traverse(o => { if (o.material) o.material = b; o.raycast = () => {}; }); }

/* ---------- Schilder ---------- */
const kopf = () => KOPFE[S.head], WP = V(0, 0, 0), ngP = v => NG.localToWorld(WP.copy(v)), nahK = () => S.view === 'head';
const spitze = i => { const b = kopf().bb[i]; return b.g.localToWorld(WP.set(b.xT, 0.03, 0)); };
for (let i = 0; i < 5; i++) label('Blade ' + (i + 1), '', BC[i], () => spitze(i), () => i < HX().N && ['edge', 'heli', 'top'].includes(S.view), 3 + i * 0.1);
const LBT = BC.map((c, i) => label('Blade ' + (i + 1), '', c, () => WP.copy(BB[i].position).setY(BB[i].position.y + 0.05), () => BLITZ.visible && i < HX().N, 1));
const LBF = BC.map((c, i) => label('Blade ' + (i + 1), '', c, () => WP.copy(STRICH[i].position).addScaledVector(quer, 0.13 * (i % 2 ? 1 : -1)), () => S.flag && S.view === 'tips' && STRICH[i].visible, 1)); LBF.forEach((l, i) => l.d.classList.add('teil', i % 2 ? 'links' : 'rechts'));
label('Tracking flag', 'white tape on a pole', '#8796ab', () => WP.copy(BAND.position).setY(BAND.position.y + 0.45), () => S.flag, 2).d.classList.add('teil', 'hoch');
label('Rotating pull', 'towards the heavy blade', '#ff3b6b', () => WP.copy(KE.L), () => KA.L.visible, 1); label('Extra lift', 'of the high blade', '#2f8bff', () => WP.copy(KE.Q), () => KA.Q.visible, 1);
const teil = (n, s, c, get, show, w) => label(n, s, c, get, show, 2).d.classList.add('teil', w);
teil('Pitch link', 'makes the blade angle', '#ff8a1f', () => { const o = kopf(), k = o.K, m = o.k === 'r44' ? k.links[0] : o.k === 'h125' ? k.MOV.links[0] : k.SPIN.links[0][0]; m.updateWorldMatrix(true, false); return m.getWorldPosition(WP); }, () => nahK() && !!kopf(), 'links');
teil('Trim tab', 'bent up or down', '#ff8a1f', () => { const b = kopf().bb[S.sel]; return b.tab.localToWorld(WP.set(0, 0, HX().dir * 0.05)); }, () => S.view === 'blade', 'hoch');
teil('Tip weight', 'sits inside the tip', '#d9a521', () => { const b = kopf().bb[S.sel]; return b.W[0].getWorldPosition(WP); }, () => S.view === 'blade' && S.st.w[S.sel] > 0, 'rechts');
teil('Chord weight', 'on an arm across the blades', '#d9a521', () => kopf().sehne[0].getWorldPosition(WP), () => nahK() && S.head === 'r44' && S.st.ch !== 0, 'rechts');
teil('Bifilar absorber', 'swinging weights', '#1d6fe0', () => kopf().K.SPIN.bif.localToWorld(WP.set(0, 0.24, 0)), () => nahK() && S.head === 'uh60' && S.st.abs, 'hoch');
teil('Vibration absorber', 'mass on springs', '#1d6fe0', () => nabe(kopf(), WP).setY(WP.y + 0.3), () => nahK() && S.head === 'h125' && S.st.abs, 'hoch');
teil('Lateral sensor', 'at the gearbox', '#ff3b6b', () => kopf().sensL.getWorldPosition(WP), () => S.sens && ['heli', 'cabin'].includes(S.view), 'links');
teil('Vertical sensor', 'in the cabin', '#2f8bff', () => kopf().sensV.getWorldPosition(WP), () => S.sens && ['heli', 'cabin'].includes(S.view), 'rechts');
for (const h of [12, 3, 6, 9]) label(String(h), '', '#8796ab', () => { const a = h * PI / 6; return ngP(_k3.set(Math.cos(a) * HX().R * 1.17, 0.1, Math.sin(a) * HX().R * 1.17)); }, () => UHR.visible, 1);
const lbU = label('Blade 1 at the peak', '', BC[0], () => ngP(UE), () => UHR.visible && UZ.visible, 0);
function schildWerte() { const w = werte(); LBT.forEach((l, i) => { if (i < HX().N) setLabel(l, 'Blade ' + (i + 1), (w.h[i] > 0 ? '+' : '') + f1(w.h[i]) + ' mm'); }); if (UHR.visible) { const z = S.clock === 'vert' ? w.Q : w.L; setLabel(lbU, 'Blade 1 at the peak', uhrTx(S.clock === 'vert' ? uhrVert(HX(), z) : uhrLat(HX(), z))); } }
