// Hubschrauber: R44 und H145 aus den Vollmodellen des Repos (gemeinsam/heli-auszug.js), Lage und Rotorebene in wahrer Grösse aus der Rechnung, rechts ein gläserner Pilot.
// Am R44 dazu: altes Leitwerk (rechts) oder neues (beidseits), Berührungsring am Mast, loser Gegenstand in der Kabine und nach dem Bruch der frei wegfliegende Rotor.
const HELIS = {}, HG = group(scene), GMENSCH = makeGlasmensch(T, { low: COARSE, linear: true });
const HDAT = { r44: { eye: [1.13, 1.6, 0.29] }, h145: { eye: [1.83, 2.13, 0.4] } };
/* Zusätze am R44 */
// Kopie ohne userData: dort zeigen die Teile auf sich selbst, clone() könnte sie nicht lesen
function klon(o) { const L = []; o.traverse(x => { L.push([x, x.userData]); x.userData = {}; }); const c = o.clone(true); L.forEach(([x, u]) => { x.userData = u; }); return c; }
function heck(h) {
  const M = h.M, st = M.byId.stabilizer.g, neuS = group(M.ROOT); for (const z of [0.7, -0.7]) { const c = klon(st); c.scale.z = z; neuS.add(c); } h.stab = { alt: st, neu: neuS };
  // Ring dort, wo die Blattwurzeln den Mast treffen
  h.ring = mesh(new T.TorusGeometry(0.066, 0.017, 10, 36), new T.MeshBasicMaterial({ color: '#8c9cab', toneMapped: false }), M.ROOT, [0, ART.r44.hub - 0.105, 0], [PI / 2, 0, 0]); h.ring.raycast = () => {};
  const f = group(null), hg = [M.byId.hub.g, M.byId.blades.g]; hg.forEach(g => f.add(klon(g))); f.children.forEach(c => c.position.y -= ART.r44.hub); h.frei = group(scene); h.frei.add(f); h.frei.visible = false; h.rotorT = [...hg, M.byId['pitch-links'].g];
}
/* Loser Gegenstand: eine Trinkflasche auf dem linken Sitz, sie steigt unter 0 g */
const FLA = (() => { const g = group(null), m = mStd('#2f8bff', { roughness: 0.35, envMapIntensity: 0.8 }), k = mStd('#f4f6f8'); mesh(new T.CylinderGeometry(0.036, 0.036, 0.17, 20), m, g); mesh(new T.CylinderGeometry(0.03, 0.036, 0.03, 20), m, g, [0, 0.1, 0]); mesh(new T.CylinderGeometry(0.018, 0.018, 0.035, 14), k, g, [0, 0.13, 0]); g.traverse(o => { o.raycast = () => {}; }); return g; })();
const FLP = { r44: [1.02, 1.03, -0.29], h145: [1.85, 1.36, -0.4] }, FLC = { r44: [1.62, 1.0, -0.2], h145: [2.65, 1.62, 0.05] };
// In der Pilotensicht ist die Zelle von innen dunkel ausgekleidet, nicht lackiert (wie in helikopter-leistung/src/js/30-heli.js)
function innen(H, an) { const M = H.M.MAT; if (!H.haut) { H.haut = []; H.M.ROOT.traverse(o => { const m = o.material; if (m && m.map && m.color && m.roughness === 0.9 && m.color.r < 0.25 && !H.haut.includes(m)) H.haut.push(m); }); } H.haut.forEach(m => { m.envMapIntensity = an ? 0.1 : 1; if (!m.userData.hell) m.userData.hell = m.color.clone(); m.color.copy(m.userData.hell).multiplyScalar(an ? 0.3 : 1); }); ['white', 'red', 'cred', 'liner'].forEach(k => { const m = M[k]; if (!m || !m.color) return; if (!m.userData.aus) m.userData.aus = [m.color.clone(), m.roughness, m.envMapIntensity, m.clearcoat]; if (m.userData.in !== an) { m.userData.in = an; const a = m.userData.aus; an ? m.color.set('#2c3036').convertSRGBToLinear() : m.color.copy(a[0]); m.roughness = an ? 1 : a[1]; m.envMapIntensity = an ? 0.12 : a[2]; if (a[3] !== undefined) m.clearcoat = an ? 0 : a[3]; } }); }
function makeHeli(k) {
  if (HELIS[k]) return HELIS[k];
  const M = (k === 'r44' ? window.makeR44 : window.makeH145)(T, { low: COARSE }), g = group(HG), kipp = group(g); kipp.rotation.order = 'YZX'; kipp.add(M.ROOT); const h = HELIS[k] = { M, g, kipp, disc: null };
  h.pilot = GMENSCH.sitz(k === 'r44' ? { tint: '#8fc0ff', headset: true, k: 0.86, at: [0.99, 0.99, 0.29], lean: -0.12, hands: [V(1.27, 0.86, 0.05), V(1.34, 1.12, 0.29)], feet: [V(1.72, 0.66, 0.2), V(1.72, 0.66, 0.38)] }
    : { tint: '#8fc0ff', headset: true, k: 0.88, at: [1.75, 1.36, 0.4], lean: -0.1, hands: [V(2.1, 1.2, 0.13), V(2.17, 1.54, 0.4)], feet: [V(2.6, 1.04, 0.3), V(2.6, 1.04, 0.5)] }); M.ROOT.add(h.pilot);
  if (k === 'h145') {
    const c = canvasTex(256, 256); { const r = c.g.createRadialGradient(128, 128, 8, 128, 128, 128); r.addColorStop(0, 'rgba(60,64,68,0)'); r.addColorStop(0.15, 'rgba(60,64,68,.5)'); r.addColorStop(0.92, 'rgba(60,64,68,.32)'); r.addColorStop(0.935, 'rgba(240,170,30,.6)'); r.addColorStop(0.985, 'rgba(240,170,30,.55)'); r.addColorStop(1, 'rgba(240,170,30,0)'); c.g.fillStyle = r; c.g.fillRect(0, 0, 256, 256); c.t.needsUpdate = true; }
    const g2 = new T.RingGeometry(0.3, 5.42, 72, 1), P = g2.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), q = Math.hypot(x, y); P.setXYZ(i, x, 0.045 * q, y); } { const uv = g2.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + P.getX(i) / 10.84, 0.5 + P.getZ(i) / 10.84); }
    h.disc = mesh(g2, new T.MeshBasicMaterial({ map: c.t, transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide }), M.root, [0, 3.22, 0]); h.disc.raycast = () => {}; h.disc.renderOrder = 4;
    const pg = M.byId['instrument-panel'].pg; h.scr = [];
    [-0.33, 0.055, 0.33].forEach((z, i) => { const b = mesh(new T.BoxGeometry(0.022, 0.215, 0.268), M.MAT.panel2, pg, [0.004, 0.022, z]); b.raycast = () => {}; const k = canvasTex(512, 384), m = mesh(new T.PlaneGeometry(0.235, 0.176), new T.MeshBasicMaterial({ map: k.t, toneMapped: false }), pg, [-0.0085, 0.03, z], [0, -PI / 2, 0]); m.raycast = () => {}; h.scr.push({ k, e: i === 1 }); });
  }
  if (k === 'r44') heck(h);
  return h;
}
const hdgOf = r => ((Math.round(r / DEG) % 360) + 360) % 360, h3 = r => String(hdgOf(r)).padStart(3, '0') + '°';
function drawScr(s) {
  const x = s.k.g, h = S.h, W = 512, H = 384, F = (n, w) => { x.font = `${w || 700} ${n}px Inter, Arial`; }; x.fillStyle = '#05070a'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (s.e) { F(30, 600); x.fillStyle = '#9fb0c2'; x.fillText('LOAD FACTOR', 256, 70); F(120); x.fillStyle = h.n < 0.5 ? '#ffb02a' : '#3fe06a'; x.fillText(h.n.toFixed(1), 256, 200); }
  else {
    const y = 200 + h.th / DEG * 6; x.save(); x.beginPath(); x.rect(96, 50, 320, 290); x.clip(); x.translate(256, y); x.rotate(-h.ph); x.fillStyle = '#2a78d0'; x.fillRect(-500, -900, 1000, 900); x.fillStyle = '#7a4a22'; x.fillRect(-500, 0, 1000, 900); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-500, 0); x.lineTo(500, 0); for (let p = -30; p <= 30; p += 10) if (p) { x.moveTo(-40, -p * 6); x.lineTo(40, -p * 6); } x.stroke(); x.restore(); x.strokeStyle = '#ffd21f'; x.lineWidth = 7; x.beginPath(); x.moveTo(170, 200); x.lineTo(225, 200); x.moveTo(287, 200); x.lineTo(342, 200); x.stroke();
    x.fillStyle = '#f2f5f8'; F(36); x.fillText(Math.max(0, Math.round(h.V / KTM)), 48, 200); x.fillText(Math.round(Math.max(0, h.h) / FTM / 20) * 20, 464, 200); F(30); x.fillText(h3(h.ps), 256, 362); F(18, 600); x.fillStyle = '#9fb0c2'; x.fillText('IAS kt', 48, 162); x.fillText('ALT ft', 464, 162);
  }
  s.k.t.needsUpdate = true;
}
const HP0 = V(0, 0, 0); let rotA = 0, panT = 0, stopT = 0; S.h = {}; for (const c of CHAN) S.h[c] = 0; S.h.n = 1;
const cabV = () => S.view === 'pilot', kopfV = () => S.view === 'head';
// Rotor noch dran? Nach der Mastberührung trennt er sich
const riss = () => FL && FL.end === 'bump' && S.t > FL.M.end + 0.001;
const _q1 = new T.Quaternion();
function placeHeli(dt) {
  const h = S.h, H = makeHeli(S.heli), a = ART[S.heli], cab = cabV(), ab = riss(); for (const k in HELIS) { HELIS[k].g.visible = k === S.heli; if (HELIS[k].frei) HELIS[k].frei.visible = false; } if (S.heli === 'h145') innen(H, cab);
  H.kipp.position.set(h.x + X0(), Math.max(h.h, 1.2), h.y); H.kipp.rotation.set(h.ph, -h.ps, h.th, 'YZX'); H.M.ROOT.position.y = -a.cg; HP0.copy(H.kipp.position); H.pilot.visible = !cab;
  // Rotor: am Kopf läuft er in der Zeit des Ablaufs, höchstens so schnell, dass man den Blättern folgen kann; sonst fürs Auge
  const kopf = kopfV(); rotA += dt * (kopf ? Math.min(9, a.Om * S.rate) : 20); const still = FL && FL.end === 'boom' && S.t >= FL.M.end - 0.001; if (still) { rotA = PI + 0.05; }
  const col = clamp(0.45 + h.dc / 10, 0.1, 0.9), kon = still ? -0.02 : clamp(0.048 * h.n, -0.02, 0.1);
  if (S.heli === 'r44') H.M.rotor(rotA, { nr: 100, lift: 1, coll: col, lon: -h.a, lat: h.b, ped: 0.12, cone: kon, blur: kopf || still ? 0 : cab ? 0.45 : 0.7, tt: rotA * 5.7 }); else H.M.rotor(rotA, { nr: 100, lift: 1, coll: col, lon: clamp(-h.a * 5, -1, 1), lat: clamp(h.b * 5, -1, 1) });
  if (H.disc) { H.disc.visible = !cab && !kopf; H.disc.rotation.set(h.b, 0, h.a); }
  if (H.stab) { H.stab.alt.visible = S.stab === 'old'; H.stab.neu.visible = S.stab === 'new'; H.ring.material.color.set(h.te >= ST2 - 0.4 ? '#ff2d3d' : h.te > ST1 ? '#ffb02a' : '#8c9cab'); H.ring.visible = kopf || h.te > ST2 - 0.4; }
  if (H.rotorT) { H.rotorT.forEach(g => { g.visible = !ab; }); if (ab) rotorFrei(H); }
  // Flasche: auf dem Sitz, in der Pilotensicht vorn auf der Konsole
  if (FLA.parent !== H.M.ROOT) H.M.ROOT.add(FLA); { const p = (cab ? FLC : FLP)[S.heli]; FLA.visible = S.item && !kopf; FLA.position.set(p[0], p[1] + 0.085 + h.fl, p[2]); FLA.rotation.set(h.fl * 2.2, 0, h.fl * 3.1); }
  H.M.lights(performance.now() / 1000, true, isDark()); H.g.updateMatrixWorld(true);
  if (cab && performance.now() - panT > 90) { panT = performance.now(); if (H.scr) H.scr.forEach(drawScr); else if (H.M.panel) H.M.panel({ eng: 102, rot: 102, V: Math.max(0, h.V), h: Math.max(0, h.h), vs: h.vh, pit: h.th / DEG, rol: h.ph / DEG, map: 22, coll: 0.5, lights: true }); }
}
// Freier Rotor: startet mit Ort, Lage und Tempo der Nabe beim Bruch, steigt noch etwas und dreht sich weiter
function rotorFrei(H) {
  const i = FL.N - 1, t = S.t - FL.M.end, g = H.frei, e = {}; for (const c of CHAN) e[c] = FL[c][i]; const q = _q1.setFromEuler(new T.Euler(e.ph, -e.ps, e.th, 'YZX')), n = V(0, ART.r44.hub - ART.r44.cg, 0).applyQuaternion(q);
  g.visible = !cabV(); g.position.set(e.x + X0(), e.h, e.y).add(n).addScaledVector(n.normalize(), 5 * t + 2 * t * t); g.position.x += e.vx * t * 0.86; g.position.z += e.vy * t + Math.sign(e.b) * 2.2 * t; g.position.y += e.vh * t - 3.5 * t * t;
  g.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(new T.Euler(e.b + Math.sign(e.b) * 0.9 * t, rotA * 0.6, e.a + 0.7 * t)));
}
const bodyPt = (p, out) => makeHeli(S.heli).M.ROOT.localToWorld((out || V(0, 0, 0)).set(...p));
const hubP = out => bodyPt([0, ART[S.heli].hub, 0], out);
// Achse der Rotorebene im Bild (wahre Neigung)
const _dq = new T.Quaternion(); function discN(out) { const h = S.h; out.set(-Math.sin(h.a), 1, Math.sin(h.b)).normalize(); return out.applyQuaternion(makeHeli(S.heli).kipp.getWorldQuaternion(_dq)); }
