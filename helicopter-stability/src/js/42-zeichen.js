// Zeichen im Bild: Horizont und Rumpfachse mit Winkel, Rotorebene, Schub und Geschwindigkeit, Bö, Weg über Grund, Vergleichsflüge als Drahtfiguren, Kreis für den Schwebeflug.
const FARB = { T: '#2f8bff', v: '#ffb400', wind: '#39c6ff', disc: '#ffd23f', ax: '#ff9f2e', path: '#ffffff' }, DX = 4;
const vorne = c => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, depthTest: false, transparent: true });
const pfeilV = (c, r) => { const a = arrow(c, r), m = vorne(c); a.traverse(o => { if (o.material) o.material = m; o.renderOrder = 9; o.raycast = () => {}; }); scene.add(a); return a; };
const KF = { T: pfeilV(FARB.T, 0.07), v: pfeilV(FARB.v, 0.08), wind: pfeilV(FARB.wind, 0.12) }, TIP = {}; for (const k in KF) TIP[k] = V(0, 0, 0);
const _a1 = V(0, 0, 0), _a2 = V(0, 0, 0), _yy = V(0, 1, 0);
const linie = (w, o, ro) => { const m = tubes(w, o); m.renderOrder = ro || 8; m.raycast = () => {}; scene.add(m); return m; };
const WINK = linie(2.8, { depthTest: false }), WEG = linie(4, null, 5), VWEG = linie(3, null, 5), KREIS = linie(3, null, 4), WT = V(0, 0, 0);
const RING = linie(2.8, null, 6); tubeGeo([{ p: [...Array(72)].map((_, i) => V(Math.cos(i / 72 * TAU), 0, Math.sin(i / 72 * TAU))), c: FARB.disc, closed: true, a: 0.95 }], RING.geometry);
/* Drahtfigur für die Vergleichsflüge: Rotorkreis, Rumpf und Kufen, in der Farbe der Hilfe */
const GEIST = {}; function geist(m) {
  if (GEIST[m]) return GEIST[m]; const g = group(scene), c = MFARB[m], t = tubes(3); t.raycast = () => {}; const k = [...Array(48)].map((_, i) => V(Math.cos(i / 48 * TAU) * 5.2, 1.6, Math.sin(i / 48 * TAU) * 5.2)), L = [{ p: k, c, closed: true }, { p: [V(0, 1.6, 0), V(0, 0.2, 0)], c }, { p: [V(2.2, -0.5, 0), V(1.4, 0.35, 0), V(0, 0.5, 0), V(-1.4, 0.3, 0), V(-6.4, 0.5, 0), V(-6.8, 1.3, 0)], c }, { p: [V(2.2, -0.5, 0), V(0.4, -0.8, 0), V(-1.4, 0.3, 0)], c }]; for (const s of [-1, 1]) L.push({ p: [V(1.6, -1.3, s), V(-1.4, -1.3, s)], c }, { p: [V(0.7, -1.3, s), V(0.5, -0.6, 0)], c }, { p: [V(-0.8, -1.3, s), V(-0.7, -0.4, 0)], c });
  tubeGeo(L, t.geometry); t.rotation.order = 'YZX'; g.add(t); return (GEIST[m] = { g, t });
}
let wegKey = '', kKey = '';
const wegY = () => S.kt < 25 && !S.hand ? 0.12 : null, punkt = (R, i, y) => V(R.x[i] + X0(), y === null ? R.h[i] - 1.2 : y, R.y[i]);
function wege() {
  const G = VGL(), an = S.path && !cabV() && !mechV(), i1 = Math.max(1, Math.min(FL.n - 1, Math.round((S.hand ? FL.T[FL.n - 1] : S.t) / FL.dt))), key = [FL_KEY, S.hand ? FL.n : i1, S.cmp, an].join();
  WEG.visible = an && FL.n > 2; VWEG.visible = an && G.length > 0; for (const m in GEIST) GEIST[m].g.visible = false;
  for (const [m, R] of G) { const q = geist(m), h = stateAt(R, Math.min(S.t, R.tEnd)); q.g.visible = an; q.g.position.set(h.x + X0(), Math.max(1.4, h.h), h.y); q.t.rotation.set(h.ph, -h.ps, h.th, 'YZX'); }
  if (!an || key === wegKey) return; wegKey = key; const y = wegY(), bahn = (R, n) => { const P = [], st = Math.max(1, Math.floor(n / 240)); for (let i = 0; i <= n; i += st) P.push(punkt(R, i, y)); return P; };
  if (WEG.visible) { const n = S.hand ? FL.n - 1 : i1; tubeGeo([{ p: bahn(FL, n), c: MFARB[S.mode], a: S.hand ? 0.9 : 0.35, a1: 1 }], WEG.geometry); }
  if (VWEG.visible) tubeGeo(G.map(([m, R]) => ({ p: bahn(R, Math.min(i1, Math.floor(R.tEnd / R.dt), R.n - 1)), c: MFARB[m], a: 0.35, a1: 1 })).filter(l => l.p.length > 1), VWEG.geometry);
}
function zeichenStep() {
  const h = S.h, cab = cabV(), mech = mechV(), a = ART[S.heli], p = HP0, back = S.view === 'back';
  // Winkel gegen den Horizont: Seitenansicht Nicken, von hinten Rollen
  const wi = S.ang && !cab && !mech && (S.view === 'side' || back); WINK.visible = wi;
  if (wi) { const c = Math.cos(h.ps), s = Math.sin(h.ps), f = back ? V(-s, 0, c) : V(c, 0, s), w = back ? -h.ph : h.th, w0 = back ? 0 : 0, L = back ? 4.4 : 6.2, r = (q, l) => p.clone().addScaledVector(f, l * Math.cos(q)).add(V(0, l * Math.sin(q), 0)), B = []; for (let i = 0; i <= 10; i++) B.push(r(w * i / 10, L * 0.86)); tubeGeo([{ p: seg(r(w0, -L), r(w0, L), 40), c: '#ffffff', dash: 20 }, { p: [r(w, -L), r(w, L)], c: FARB.ax }, { p: B, c: FARB.ax }], WINK.geometry); WT.copy(r(w / 2, L * 0.98)); }
  // Rotorebene und Schub: Neigung gegen den Rumpf vierfach gezeichnet
  const di = S.disc && !cab && !mech, hp = hubP(_a1), dn = discN(_a2, S.disc ? DX : 1); RING.visible = di; if (di) { RING.position.copy(hp).addScaledVector(dn, 0.16); RING.quaternion.setFromUnitVectors(_yy, dn); RING.scale.setScalar(a.R); }
  const kr = S.force && !cab && !mech; KF.T.visible = kr; if (kr) { KF.T.set(hp, dn, 3.6 * clamp(h.nz || 1, 0.4, 1.6)); TIP.T.copy(hp).addScaledVector(dn, 3.6 * clamp(h.nz || 1, 0.4, 1.6)); }
  { const gx = h.gx * Math.cos(h.ps) - h.gy * Math.sin(h.ps) , gy = h.gx * Math.sin(h.ps) + h.gy * Math.cos(h.ps), v = Math.hypot(gx, gy), L = S.kt < 25 ? clamp(v * 0.9, 0, 6) : 0; KF.v.visible = kr && L > 0.35; if (KF.v.visible) { const d = V(gx / v, 0, gy / v), q = V(p.x, p.y - a.cg - 0.35, p.z); KF.v.set(q, d, L); TIP.v.copy(q).addScaledVector(d, L); } }
  // Luftbewegung: Pfeil auf der Seite, aus der sie kommt
  { const v = Math.hypot(h.wx, h.wy), bl = _a2.copy(camera.position).sub(p).normalize(), on = !cab && !mech && v > 0.6 && Math.abs(bl.x * h.wx + bl.z * h.wy) / Math.max(v, 0.1) < 0.9; KF.wind.visible = on; if (on) { const d = V(h.wx / v, 0, h.wy / v), L = 1.4 + clamp(v, 0, 16) * 0.32, top = S.view === 'top' ? 3 : 0.9, q = p.clone().addScaledVector(d, -(7.2 + L)).add(V(0, top, 0)); KF.wind.set(q, d, L); TIP.wind.copy(q).addScaledVector(d, L * 0.5); } }
  // Kreis am Boden: 5 m um die Mitte
  const kz = (S.hand || modeNow() === 'hov') && !cab && S.kt < 25 && S.view !== 'mech'; KREIS.visible = kz; if (kz) { const drin = Math.hypot(h.x, h.y) < 5, k = drin ? 1 : 0; if (kKey !== 'k' + k) { kKey = 'k' + k; tubeGeo([{ p: [...Array(64)].map((_, i) => V(Math.cos(i / 64 * TAU) * 5, 0.14, Math.sin(i / 64 * TAU) * 5)), c: drin ? '#36e07d' : '#ff9f2e', closed: true }], KREIS.geometry); } }
  wege();
}
/* ---------- Beschriftungen ---------- */
const gradT = () => { const b = S.view === 'back', w = b ? S.h.ph : S.h.th, n = Math.round(Math.abs(w) / DEG); return (b ? 'Bank ' : 'Pitch ') + n + '°' + (n < 1 ? '' : b ? (w > 0 ? ' right' : ' left') : w > 0 ? ' up' : ' down'); };
const wL = label('Pitch', '', FARB.ax, () => WT, () => WINK.visible, 1);
label('Rotor thrust', '', FARB.T, () => TIP.T, () => KF.T.visible, 2);
label('Speed over ground', '', FARB.v, () => TIP.v, () => KF.v.visible, 3);
const gL = label('Gust', '', FARB.wind, () => TIP.wind.clone().add(V(0, 0.5, 0)), () => KF.wind.visible && !(S.hand && S.dist === 'none'), 3);
label('Rotor disc', '', FARB.disc, () => RING.position.clone().add(V(S.view === 'back' ? 0 : -ART[S.heli].R * 0.8, 0.2, S.view === 'back' ? -ART[S.heli].R * 0.8 : 0)), () => RING.visible, 4);
for (const m of MODES) label(MNAME[m], '', MFARB[m], () => GEIST[m].g.position.clone().add(V(0, 3, 0)), () => !!(GEIST[m] && GEIST[m].g.visible), 2);
const eigL = label('', '', '#ffffff', () => HP0.clone().add(V(0, 3.4, 0)), () => !S.hand && !!S.cmp && !cabV() && !mechV() && S.path, 1);
function schilder() { setLabel(wL, gradT()); const w = FL.o.dist, v = Math.hypot(S.h.wx, S.h.wy) / KTM; setLabel(gL, (w === 'gust' ? 'Gust ' : w === 'wind' ? 'Wind ' : 'Turbulence ') + Math.round(v) + ' kt'); setLabel(eigL, MNAME[S.mode]); eigL.d.style.setProperty('--c', MFARB[S.mode]); }
