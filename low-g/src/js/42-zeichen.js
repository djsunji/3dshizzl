// Zeichen im Bild: Winkel gegen den Horizont, Rotorebene, Schub, Heckrotor und Leitwerk mit ihren Kräften, Winkelmesser am Rotorkopf, Luftbewegung als Pfeile im Raum, Flugweg.
const FARB = { T: '#2f8bff', tr: '#ff4fa0', st: '#ffb02a', disc: '#ffd23f', ax: '#ff9f2e', path: '#ffffff', up: '#39c6ff', dn: '#ff5a5f', gut: '#36d07a' };
const vorne = c => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, depthTest: false, transparent: true });
const pfeilV = (c, r) => { const a = arrow(c, r), m = vorne(c); a.traverse(o => { if (o.material) o.material = m; o.renderOrder = 9; o.raycast = () => {}; }); scene.add(a); return a; };
const KF = { T: pfeilV(FARB.T, 0.08), tr: pfeilV(FARB.tr, 0.07), st: pfeilV(FARB.st, 0.07) }, TIP = {}; for (const k in KF) TIP[k] = V(0, 0, 0);
const _a1 = V(0, 0, 0), _a2 = V(0, 0, 0), _yy = V(0, 1, 0);
const linie = (w, o, ro) => { const m = tubes(w, o); m.renderOrder = ro || 8; m.raycast = () => {}; scene.add(m); return m; };
const WINK = linie(2.8, { depthTest: false }), WEG = linie(2.4, null, 5), WT = V(0, 0, 0), ARM = linie(2.2, { depthTest: false }), AT = V(0, 0, 0);
const RING = linie(2.8, null, 6); tubeGeo([{ p: [...Array(72)].map((_, i) => V(Math.cos(i / 72 * TAU), 0, Math.sin(i / 72 * TAU))), c: FARB.disc, closed: true, a: 0.95 }], RING.geometry);
/* Winkelmesser am Rotorkopf: liegt in der Ebene, in die sich die Rotorebene neigt */
const MESS = linie(3, { depthTest: false }, 10), MD = V(0, 0, -1), MT = { disc: V(0, 0, 0), s1: V(0, 0, 0), s2: V(0, 0, 0) };
function messer() {
  const h = S.h, H = makeHeli(S.heli), hub = ART[S.heli].hub, on = kopfV() && !riss(); MESS.visible = on; if (!on) return; if (h.te > 1.2) { const d = V(-h.a, 0, h.b).normalize(); MD.lerp(d, 0.25); if (MD.lengthSq() < 0.05) MD.copy(d); MD.normalize(); }
  // MD zeigt dorthin, wo die Rotorebene tiefer liegt; w = Winkel unter der Senkrechten zum Mast
  const P = (w, r, s) => V(MD.x * r * Math.cos(w) * s, hub - r * Math.sin(w) * s, MD.z * r * Math.cos(w) * s).applyMatrix4(H.M.ROOT.matrixWorld), te = Math.hypot(h.a, h.b), R = 0.62, bog = (a, b, c, r) => ({ p: [...Array(9)].map((_, i) => P(lerp(a, b, i / 8) * DEG, r || R, 1)), c }), L = [{ p: seg(P(0, 0.1, 1), P(0, R + 0.06, 1), 12), c: '#ffffff', dash: 6 }];
  if (!ART[S.heli].K) { L.push(bog(0, ST1, FARB.gut), bog(ST1, ST2, FARB.st), bog(ST2, 24, FARB.dn), { p: [P(ST1 * DEG, 0.3, 1), P(ST1 * DEG, R + 0.03, 1)], c: FARB.st }, { p: [P(ST2 * DEG, 0.3, 1), P(ST2 * DEG, R + 0.03, 1)], c: FARB.dn }); MT.s1.copy(P(ST1 * DEG, R + 0.05, 1)); MT.s2.copy(P(ST2 * DEG, R + 0.05, 1)); }
  L.push({ p: [P(te, R + 0.02, -1), P(te, R + 0.02, 1)], c: FARB.disc }); tubeGeo(L, MESS.geometry); MT.disc.copy(P(te, R + 0.02, -1));
}
/* Böe: Pfeile auf und ab, fest im Raum, über der Flugbahn der Rechnung */
const LM = {}; for (const [k, c] of [['u', FARB.up], ['d', FARB.dn]]) { LM[k] = new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: 0.75, depthWrite: false }); // der Schaft läuft hinten ins Durchsichtige aus
  LM[k].onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vY = position.y;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= smoothstep(-0.52, 0.45, vY) * 0.92 + 0.08;'); }; }
const LUFT = (() => { const g = group(scene), A = []; for (let i = 0; i < 31; i++) for (const z of i % 2 ? [-10] : [-10, 10]) { const m = { u: arrow(FARB.up, 0.26), d: arrow(FARB.dn, 0.26) }; for (const k in m) { m[k].traverse(o => { if (o.material) o.material = LM[k]; o.raycast = () => {}; }); g.add(m[k]); } A.push([5 + i * 10, z, m]); } return { g, A, key: '', up: V(0, 0, 0), dn: V(0, 0, 0) }; })();
function luft() {
  const on = S.kind === 'gust' && !cabV() && !kopfV(); LUFT.g.visible = on; if (!on) return; for (const [, z, m] of LUFT.A) if (z > 0) for (const k in m) m[k].children.forEach(c => { c.visible = S.view !== 'side'; }); const x0 = S.kt * KTM * T0, key = [S.amp, S.kt, S.hand].join(); if (key === LUFT.key) return; LUFT.key = key; const y = 450, o = { kind: 'gust', amp: S.amp };
  for (const [x, z, m] of LUFT.A) { const w = luftW(o, x), L = Math.abs(w) * 0.42, p = V(x + x0 + X0(), y - Math.sign(w) * L / 2, z); m.u.visible = m.d.visible = false; if (L > 0.5) (w > 0 ? m.u : m.d).set(p, V(0, Math.sign(w), 0), L); } LUFT.up.set(35 + x0 + X0(), y + 7, -10); LUFT.dn.set(143 + x0 + X0(), y + 7, -10);
}
let wegKey = '';
function weg() {
  const an = S.path && !cabV() && !kopfV() && S.view !== 'back', i1 = Math.max(1, Math.min(FL.T.length - 1, Math.round(S.t / FL.dt))), key = [FL_KEY, S.hand ? FL.T.length : i1, an].join(); WEG.visible = an && FL.T.length > 2; if (!an || key === wegKey) return; wegKey = key;
  const n = S.hand ? FL.T.length - 1 : i1, P = [], st = Math.max(1, Math.floor(n / 160)); for (let i = 0; i <= n; i += st) P.push(V(FL.x[i] + X0() - 6.6, FL.h[i] + 6.6 * Math.sin(-FL.th[i]) * 0.9, FL.y[i])); if (P.length > 1) tubeGeo([{ p: P, c: FARB.path, a: 0, a1: 0.8 }], WEG.geometry);
}
function zeichenStep() {
  const h = S.h, frei = !cabV() && !kopfV(), a = ART[S.heli], p = HP0, back = S.view === 'back', ab = riss();
  // Winkel gegen den Horizont: Seitenansicht Nicken, von hinten Rollen
  const wi0 = S.ang && frei && (S.view === 'side' || back); WINK.visible = wi0;
  if (wi0) { const c = Math.cos(h.ps), s = Math.sin(h.ps), f = back ? V(-s, 0, c) : V(c, 0, s), w = back ? -h.ph : h.th, L = back ? 3.4 : 5.2, r = (q, l) => p.clone().addScaledVector(f, l * Math.cos(q)).add(V(0, l * Math.sin(q), 0)), B = []; for (let i = 0; i <= 14; i++) B.push(r(w * i / 14, L * 0.86)); tubeGeo([{ p: seg(r(0, -L), r(0, L), 40), c: '#ffffff', dash: 20 }, { p: [r(w, -L), r(w, L)], c: FARB.ax }, { p: B, c: FARB.ax }], WINK.geometry); WT.copy(r(w / 2, L * 0.98)); }
  const hp = hubP(_a1), dn = discN(_a2), di = S.disc && frei && !ab; RING.visible = di; if (di) { RING.position.copy(hp); RING.quaternion.setFromUnitVectors(_yy, dn); RING.scale.setScalar(a.R); }
  // Kräfte: Schub (Länge nach dem Lastvielfachen), Heckrotor, Abtrieb am Leitwerk; die kleinen sind grösser gezeichnet
  const kr = S.force && frei && !ab, K = makeHeli(S.heli).kipp.getWorldQuaternion(_dq), q = (x, y, z) => V(x, y, z).applyQuaternion(K); KF.T.visible = KF.tr.visible = KF.st.visible = ARM.visible = false;
  if (kr) {
    const LT = 3.4 * Math.abs(h.n), s = h.n < 0 ? -1 : 1; if (LT > 0.12) { const d = dn.clone().multiplyScalar(s); KF.T.set(hp, d, LT); } TIP.T.copy(hp).addScaledVector(dn, s * Math.max(0.5, LT));
    if (S.force !== 'lift') { const r44 = S.heli === 'r44', tp = bodyPt(r44 ? [-6, 1.93, 0.1] : [-6.6, 2.5, 0.2]), Lt = clamp(h.Ltr / a.htr / (r44 ? 150 : 380), 0.4, 3.2); KF.tr.set(tp, q(0, 0, 1), Lt); TIP.tr.copy(tp).add(q(0, 0, Lt));
    if (r44 && S.stab === 'old') { const sp = bodyPt([-6.2, 1.84, 0.55]), f = h.Lst / a.yst / 130, L = Math.min(2.6, Math.abs(f)); if (L > 0.15) KF.st.set(sp, q(0, -Math.sign(f), 0), L); TIP.st.copy(sp).add(q(0, -Math.sign(f) * L, 0)); }
    // Hebelarm: der Schwerpunkt als Kreuz, darüber zieht der Heckrotor
    if (back) { ARM.visible = true; const z = bodyPt([0, a.cg, 0]); tubeGeo([{ p: [z.clone().add(q(0, 0, -0.35)), z.clone().add(q(0, 0, 0.35))], c: '#ffffff' }, { p: [z.clone().add(q(0, -0.35, 0)), z.clone().add(q(0, 0.35, 0))], c: '#ffffff' }], ARM.geometry); AT.copy(z); } }
  }
  messer(); luft(); weg();
}
/* ---------- Beschriftungen ---------- */
const wL = label('Pitch', '', FARB.ax, () => WT, () => WINK.visible, 1);
label('Rotor thrust', '', FARB.T, () => TIP.T, () => S.force && !cabV() && !kopfV() && !riss(), 2);
label('Tail rotor thrust', '', FARB.tr, () => TIP.tr, () => KF.tr.visible, 2);
label('Download', '', FARB.st, () => TIP.st, () => KF.st.visible, 3);
label('Centre of gravity', '', '#ffffff', () => AT, () => ARM.visible, 4);
const dL = label('Rotor disc', '', FARB.disc, () => kopfV() ? MT.disc : RING.position.clone().add(V(S.view === 'back' ? 0 : -ART[S.heli].R * 0.8, 0.2, S.view === 'back' ? -ART[S.heli].R * 0.8 : 0)), () => RING.visible || MESS.visible, 1);
label('Rubber stop ' + ST1 + '°', '', FARB.st, () => MT.s1, () => MESS.visible && !ART[S.heli].K, 3);
label('Metal on mast ' + ST2 + '°', '', FARB.dn, () => MT.s2, () => MESS.visible && !ART[S.heli].K, 2);
label('Rising air', '', FARB.up, () => LUFT.up, () => LUFT.g.visible, 3);
label('Sinking air', '', FARB.dn, () => LUFT.dn, () => LUFT.g.visible, 3);
label('Loose bottle', '', '#2f8bff', () => FLA.getWorldPosition(_a1).clone().add(V(0, 0.16, 0)), () => S.item && !kopfV() && !S.force && S.h.fl > 0.02, 3);
label('Blade meets the tail boom', '', FARB.dn, () => bodyPt([-4.9, 2.05, 0]), () => FL.end === 'boom' && S.t >= FL.M.end - 0.001 && !cabV() && !kopfV(), 1);
label('Rotor gone', '', FARB.dn, () => HELIS.r44.frei.position, () => riss() && HELIS.r44 && HELIS.r44.frei.visible && !kopfV(), 1);
function schilder() { const b = S.view === 'back', w = S.h.th / DEG, n = Math.round(Math.abs(w)); setLabel(wL, b ? 'Bank ' + rollT(S.h.ph) : 'Pitch ' + n + '°' + (n < 1 ? '' : w > 0 ? ' up' : ' down')); setLabel(dL, kopfV() ? 'Rotor disc ' + Math.round(S.h.te) + '°' : 'Rotor disc'); }
