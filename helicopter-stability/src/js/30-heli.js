// Hubschrauber: R44 und H145 aus den Vollmodellen des Repos (gemeinsam/heli-auszug.js), Lage und Rotor aus der Rechnung, rechts ein gläserner Pilot,
// im H145 Bildschirme mit Fluglage und den eingeschalteten Betriebsarten. Beide Rotoren drehen von oben gesehen gegen den Uhrzeigersinn.
const HELIS = {}, HG = group(scene), GMENSCH = makeGlasmensch(T, { low: COARSE, linear: true });
const HDAT = { r44: { eye: [1.13, 1.6, 0.29], nose: 2.3, tail: -6.3 }, h145: { eye: [1.83, 2.13, 0.4], nose: 3.3, tail: -7.2 } };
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
  return h;
}
const hdgOf = r => ((Math.round(r / DEG) % 360) + 360) % 360, h3 = r => String(hdgOf(r)).padStart(3, '0') + '°';
// Eingeschaltete Hilfen zur Zeit t
function modeNow() { const o = FL.o; if (S.hand) return S.mode; if (o.fail === 'dead' && S.t > 3) return 'off'; if (FL.M.catch !== undefined && S.t > FL.M.catch) return 'hand'; if (o.act === 'hovon' && S.t < T_ACT) return 'att'; return o.mode; }
function achsen() { const m = modeNow(), o = FL.o; return { off: ['AFCS OFF'], hand: ['AFCS OFF'], sas: ['SAS'], att: ['ATT'], hov: ['HOV', 'ALT', 'HDG'], cru: o.ax === 3 ? ['ALT', 'HDG'] : ['IAS', 'HDG', 'ALT'] }[m]; }
function drawScr(s) {
  const x = s.k.g, h = S.h, W = 512, H = 384, F = (n, w) => { x.font = `${w || 700} ${n}px Inter, Arial`; }; x.fillStyle = '#05070a'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (s.e) { const a = achsen(), an = modeNow() !== 'off' && modeNow() !== 'hand'; F(26, 600); x.fillStyle = '#9fb0c2'; x.fillText('AUTOPILOT', 256, 44); a.forEach((t, i) => { x.fillStyle = an ? '#3fe06a' : '#ffb02a'; F(an ? 64 : 52); x.fillText(t, 256, 130 + i * 84); }); }
  else {
    const y = 200 + h.th / DEG * 6; x.save(); x.beginPath(); x.rect(96, 50, 320, 290); x.clip(); x.translate(256, y); x.rotate(-h.ph); x.fillStyle = '#2a78d0'; x.fillRect(-500, -900, 1000, 900); x.fillStyle = '#7a4a22'; x.fillRect(-500, 0, 1000, 900); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-500, 0); x.lineTo(500, 0); for (let p = -30; p <= 30; p += 10) if (p) { x.moveTo(-40, -p * 6); x.lineTo(40, -p * 6); } x.stroke(); x.restore(); x.strokeStyle = '#ffd21f'; x.lineWidth = 7; x.beginPath(); x.moveTo(170, 200); x.lineTo(225, 200); x.moveTo(287, 200); x.lineTo(342, 200); x.stroke();
    x.fillStyle = '#3fe06a'; F(28); x.fillText(achsen().join('   '), 256, 25); x.fillStyle = '#f2f5f8'; F(36); x.fillText(Math.max(0, Math.round(h.V / KTM)), 48, 200); x.fillText(Math.round(Math.max(0, h.h - 1.7) / FTM / 5) * 5, 464, 200); F(30); x.fillText(h3(h.ps), 256, 362); F(18, 600); x.fillStyle = '#9fb0c2'; x.fillText('IAS kt', 48, 162); x.fillText('RA ft', 464, 162);
  }
  s.k.t.needsUpdate = true;
}
const HP0 = V(0, 0, 0); let rotA = 0, panT = 0; S.h = {}; for (const c of CHAN) S.h[c] = 0;
const lebt = () => S.hand ? !handOver || handOver === 'ok' : !(FL && S.t >= FL.tEnd - 0.02 && FL.end !== 'ok');
// Neigung der Rotorebene gegen den Rumpf (rad, + = nach hinten / nach rechts): Fahrtwind hebt vorn an, der Cyclic senkt, eine Drehung hinkt nach. Fürs Bild gerechnet.
function scheibe(h) { const R = ART[S.heli], u = h.gx - h.wx - (S.hand ? 0 : S.kt * KTM), v = h.gy - h.wy; return { a: clamp(0.0045 * u - 0.0055 * h.db - 0.12 * h.q, -0.2, 0.2), b: clamp(-0.0045 * v + 0.0055 * h.da - 0.12 * h.p, -0.2, 0.2), R: R.R }; }
function placeHeli(dt) {
  const h = S.h, H = makeHeli(S.heli), a = ART[S.heli], cab = S.view === 'pilot'; for (const k in HELIS) HELIS[k].g.visible = k === S.heli; if (S.heli === 'h145') innen(H, cab);
  H.kipp.position.set(h.x + X0(), Math.max(h.h, 1.2), h.y); H.kipp.rotation.set(h.ph, -h.ps, h.th, 'YZX'); H.M.ROOT.position.y = -a.cg; HP0.copy(H.kipp.position); H.pilot.visible = !cab;
  rotA += dt * 20 * (lebt() ? 1 : 0); const d = scheibe(h), col = clamp(0.45 + (h.sc || 0) / 60, 0.1, 0.9);
  H.M.rotor(rotA, S.heli === 'r44' ? { nr: 100, lift: 1, coll: col, lon: -d.a, lat: d.b, ped: 0.12, cone: 0.048, blur: cab ? 0.45 : 0.8, tt: rotA * 5.7 } : { nr: 100, lift: 1, coll: col, lon: clamp(-d.a * 4, -1, 1), lat: clamp(d.b * 4, -1, 1) });
  if (H.disc) { H.disc.visible = !cab; H.disc.rotation.set(d.b, 0, d.a); }
  H.M.lights(performance.now() / 1000, true, isDark()); H.g.updateMatrixWorld(true);
  if (cab && performance.now() - panT > 90) { panT = performance.now(); if (H.scr) H.scr.forEach(drawScr); else if (H.M.panel) H.M.panel({ eng: 102, rot: 102, V: Math.max(0, h.V), h: Math.max(0, h.h - 1.2), vs: h.vs, pit: h.th / DEG, rol: h.ph / DEG, map: 22, coll: 0.5, lights: true }); }
}
const bodyPt = (p, out) => makeHeli(S.heli).M.ROOT.localToWorld((out || V(0, 0, 0)).set(...p));
const hubP = out => bodyPt([0, ART[S.heli].hub, 0], out);
// Achse der Rotorebene im Bild, k: Überhöhung der Neigung gegen den Rumpf
const _dq = new T.Quaternion(); function discN(out, k) { const d = scheibe(S.h); out.set(-Math.sin(clamp(d.a * k, -0.6, 0.6)), 1, Math.sin(clamp(d.b * k, -0.6, 0.6))).normalize(); return out.applyQuaternion(makeHeli(S.heli).kipp.getWorldQuaternion(_dq)); }
const cabV = () => S.view === 'pilot', mechV = () => S.view === 'mech';
