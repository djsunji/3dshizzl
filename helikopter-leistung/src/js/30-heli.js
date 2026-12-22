// Hubschrauber: H145 und H125 (gemeinsam/heli-auszug.js), Rotorscheibe, Anzeigen im Cockpit, Rauch beim Triebwerksausfall, Lage aus der Zeitreihe.
const HELIS = {}, HG = group(scene);
const GLAS = [];
// In der Pilotensicht ist die Zelle von innen dunkel ausgekleidet, nicht lackiert
function innen(H, an) { const M = H.M.MAT; if (!H.haut) { H.haut = []; H.M.ROOT.traverse(o => { const m = o.material; if (m && m.map && m.color && m.roughness === 0.9 && m.color.r < 0.25 && !H.haut.includes(m)) H.haut.push(m); }); } H.haut.forEach(m => { m.envMapIntensity = an ? 0.1 : 1; if (!m.userData.hell) m.userData.hell = m.color.clone(); m.color.copy(m.userData.hell).multiplyScalar(an ? 0.3 : 1); }); ['white', 'red', 'cred', 'liner'].forEach(k => { const m = M[k]; if (!m || !m.color) return; if (!m.userData.aus) m.userData.aus = [m.color.clone(), m.roughness, m.envMapIntensity, m.clearcoat]; if (m.userData.in !== an) { m.userData.in = an; const a = m.userData.aus; an ? m.color.set('#2c3036').convertSRGBToLinear() : m.color.copy(a[0]); m.roughness = an ? 1 : a[1]; m.envMapIntensity = an ? 0.12 : a[2]; if (a[3] !== undefined) m.clearcoat = an ? 0 : a[3]; } }); }
function makeHeli(k) {
  if (HELIS[k]) return HELIS[k];
  const M = (k === 'h145' ? window.makeH145 : window.makeH125)(T, { low: COARSE }), g = group(HG), kipp = group(g, [0, 1.5, 0]); M.ROOT.position.y = -1.5; kipp.add(M.ROOT);
  const h = HELIS[k] = { M, g, kipp, disc: null };
  if (k === 'h145') {
    // Unschärfe des drehenden Rotors (beim H125 im Modell)
    const c = canvasTex(256, 256); { const r = c.g.createRadialGradient(128, 128, 8, 128, 128, 128); r.addColorStop(0, 'rgba(60,64,68,0)'); r.addColorStop(0.15, 'rgba(60,64,68,.5)'); r.addColorStop(0.92, 'rgba(60,64,68,.32)'); r.addColorStop(0.935, 'rgba(240,170,30,.6)'); r.addColorStop(0.985, 'rgba(240,170,30,.55)'); r.addColorStop(1, 'rgba(240,170,30,0)'); c.g.fillStyle = r; c.g.fillRect(0, 0, 256, 256); c.t.needsUpdate = true; }
    h.disc = mesh(new T.ConeGeometry(5.42, 0.3, 64, 1, true), new T.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide }), M.root, [0, 3.36, 0]); h.disc.rotation.x = PI; h.disc.raycast = () => {}; h.disc.renderOrder = 4;
    const g2 = new T.RingGeometry(0.3, 5.42, 72, 1), P = g2.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), q = Math.hypot(x, y); P.setXYZ(i, x, 0.045 * q, y); } h.disc.geometry = g2; h.disc.rotation.x = 0; h.disc.position.y = 3.22; { const uv = g2.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + P.getX(i) / 10.84, 0.5 + P.getZ(i) / 10.84); } h.disc.material.map = c.t;
    // drei Bildschirme im Brett: links und rechts Fluglage, in der Mitte die Triebwerke
    const pg = M.byId['instrument-panel'].pg; h.scr = [];
    [-0.33, 0.055, 0.33].forEach((z, i) => { const b = mesh(new T.BoxGeometry(0.022, 0.215, 0.268), M.MAT.panel2, pg, [0.004, 0.022, z]); b.raycast = () => {}; const k = canvasTex(512, 384), m = mesh(new T.PlaneGeometry(0.235, 0.176), new T.MeshBasicMaterial({ map: k.t, toneMapped: false }), pg, [-0.0085, 0.03, z], [0, -PI / 2, 0]); m.raycast = () => {}; h.scr.push({ k, e: i === 1 }); });
  }
  if (k === 'h125') {
    // Bildschirme im Brett des H125: links Fluglage, Mitte Triebwerk, rechts Fluglage vor dem Piloten
    const pg = group(M.byId.panel.pg || M.byId.panel.g, [2.5, 1.16, 0.06]); pg.rotation.z = -0.13; h.scr = [];
    [-0.29, 0, 0.29].forEach((z, i) => { const b = mesh(new T.BoxGeometry(0.014, 0.21, 0.268), M.MAT.black, pg, [-0.006, 0.27, z]); b.raycast = () => {}; const k = canvasTex(512, 384), m = mesh(new T.PlaneGeometry(0.24, 0.18), new T.MeshBasicMaterial({ map: k.t, toneMapped: false }), pg, [-0.0145, 0.27, z], [0, -PI / 2, 0]); m.raycast = () => {}; h.scr.push({ k, e: i === 1 }); });
  }
  return h;
}
/* Rauch aus dem Auspuff des ausgefallenen Triebwerks: weiche Bäusche mit unregelmässigem Rand */
const RAUCH = (() => {
  const N = 46, k = canvasTex(128, 128), R = rnd(7); k.g.clearRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { const a = R() * TAU, d = 34 * Math.sqrt(R()), r = 12 + R() * 18, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, g = k.g.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.g.fillStyle = g; k.g.fillRect(0, 0, 128, 128); } k.t.needsUpdate = true;
  const L = [...Array(N)].map((_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: k.t, color: '#5b5f66', transparent: true, depthWrite: false, opacity: 0, rotation: i * 2.4, toneMapped: false })); s.raycast = () => {}; s.visible = false; scene.add(s); return s; });
  // Lage aus der Zeit gerechnet (geht auch beim Zurückspringen): Bausch i entsteht bei tFail + i · 0.09 s
  return t => { const R0 = curFlight(), on = R0.tFail !== null && S.site; L.forEach((s, i) => { const t0 = on ? R0.tFail + i * 0.09 : 0, a = on ? (t - t0) : -1; if (a < 0 || a > 3.6 || S.view === 'pilot') { s.visible = false; return; } const q = stateAt(R0, t0), e = stateAt(R0, Math.max(0, t0 - 0.001)); s.visible = true; s.position.set(q.x - 1.9 + e.u * 0.25 * (1 - Math.exp(-a * 2)) - S.hw * KTM * a * 0.6 + Math.sin(i * 5.1) * 0.3 * a, q.h + 2.7 + 0.25 * a - (e.u < 6 ? 0.9 * a : 0), -0.6 + Math.cos(i * 3.7) * 0.35 * a); s.scale.setScalar(0.7 + a * 1.5); s.material.opacity = 0.85 * (1 - i / N) * Math.pow(1 - a / 3.6, 1.5) * Math.min(1, a * 8); }); };
})();
const PCT = { mcp: 653 / 838 * 100, aeo: 100, oc: 441 / 419 * 100, o2: 574 / 419 * 100, o30: 662 / 419 * 100 };
function drawScr(s) {
  const x = s.k.g, h = S.h, W = 512, H = 384; x.fillStyle = '#05070a'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (s.e) {
    const bar = (cx, q, n) => { const m = 170, y0 = 330, k = 260 / m, two = curFlight().tFail !== null && S.t >= FL.tFail, lim = two ? [[PCT.oc, '#ffd23c'], [PCT.o2, '#ff9a3c'], [PCT.o30, '#ff4a3c']] : [[PCT.mcp, '#ffd23c'], [100, '#ff4a3c']]; x.fillStyle = '#1b232c'; x.fillRect(cx - 32, y0 - 260, 64, 260); x.fillStyle = q < 5 && two ? '#ff4a3c' : q > lim[0][0] + 1 ? '#ffd23c' : '#3fe06a'; x.fillRect(cx - 32, y0 - q * k, 64, q * k); lim.forEach(([v, c]) => { x.fillStyle = c; x.fillRect(cx - 44, y0 - v * k - 2, 88, 5); }); x.fillStyle = '#f2f5f8'; x.font = '700 34px Inter,Arial'; x.fillText(Math.round(q), cx, 34); x.font = '600 22px Inter,Arial'; x.fillText(n, cx, 358); };
    if (HELI[S.heli].two) { bar(130, h.q1, 'TQ 1'); bar(270, h.q2, 'TQ 2'); } else bar(200, h.q1, 'TQ'); x.fillStyle = '#1b232c'; x.fillRect(388, 70, 50, 260); x.fillStyle = h.nr < 97 ? '#ff4a3c' : '#3fe06a'; x.fillRect(388, 330 - h.nr / 110 * 260, 50, h.nr / 110 * 260); x.fillStyle = '#f2f5f8'; x.font = '700 34px Inter,Arial'; x.fillText(Math.round(h.nr), 413, 34); x.font = '600 22px Inter,Arial'; x.fillText('NR', 413, 358);
    if (FL.tFail !== null && S.t >= FL.tFail) { x.fillStyle = '#ff4a3c'; x.fillRect(182, 176, 40, 0); x.font = '700 26px Inter,Arial'; x.fillText(HELI[S.heli].two ? 'OEI' : 'ENG OUT', 200, 120); }
  } else {
    const p = -h.pt / DEG, y = 192 - (-h.pt / DEG) * 6; x.save(); x.beginPath(); x.rect(96, 20, 320, 300); x.clip(); x.fillStyle = '#2a78d0'; x.fillRect(96, 0, 320, 400); x.fillStyle = '#7a4a22'; x.fillRect(96, y, 320, 600); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(96, y); x.lineTo(416, y); for (let a = -30; a <= 30; a += 10) if (a) { x.moveTo(216, y + a * 6); x.lineTo(296, y + a * 6); } x.stroke(); x.restore(); x.strokeStyle = '#ffd23c'; x.lineWidth = 7; x.beginPath(); x.moveTo(170, 192); x.lineTo(225, 192); x.lineTo(256, 212); x.lineTo(287, 192); x.lineTo(342, 192); x.stroke();
    x.fillStyle = '#0c1116'; x.fillRect(0, 20, 88, 300); x.fillRect(424, 20, 88, 300); x.fillStyle = '#f2f5f8'; x.font = '700 38px Inter,Arial'; x.fillText(Math.max(0, Math.round(iasKt(h))), 44, 192); x.fillText(Math.max(-999, Math.round(h.h / FTM / 5) * 5), 468, 192); x.font = '600 20px Inter,Arial'; x.fillStyle = '#5fd6ff'; x.fillText('KT', 44, 226); x.fillText('FT', 468, 226); x.fillStyle = '#3fe06a'; x.font = '700 26px Inter,Arial'; x.fillText(Math.round(h.w / FTM * 6) * 10 + ' ft/min', 256, 350);
  }
  s.k.t.needsUpdate = true;
}
let rotA = 0, scrT = 0;
function placeHeli(dt) {
  const h = S.h, H = makeHeli(S.heli); innen(H, S.view === 'pilot'); for (const k in HELIS) HELIS[k].g.visible = k === S.heli;
  H.g.position.set(h.x, h.h, 0); H.kipp.rotation.z = h.pt;
  rotA += dt * 21 * h.nr / 100; const lift = h.ph === 'stop' || (h.h < 0.05 && S.t < 0.1) ? 0.15 : 1, col = clamp((h.p || 300) / 900 + 0.2, 0.1, 1); H.M.rotor(rotA, { nr: h.nr, lift, coll: h.ph === 'stop' ? 0.1 : col, lon: clamp(-h.pt * 1.5, -0.8, 0.8) });
  if (H.disc) { H.disc.visible = S.view !== 'pilot'; H.disc.material.opacity = 0.5 * sstep(30, 80, h.nr); H.disc.rotation.z = -clamp(-h.pt * 0.35, -0.12, 0.12); }
  H.M.lights(performance.now() / 1000, true, isDark());
  if (H.scr && S.view === 'pilot' && performance.now() - scrT > 80) { scrT = performance.now(); H.scr.forEach(drawScr); }
}
