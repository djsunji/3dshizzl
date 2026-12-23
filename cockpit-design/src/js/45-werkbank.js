// Werkbank: Hebelformen, Hebel zum Ertasten, Zeiger und Hebel, Höhenmesser, Triebwerksanzeigen und das «Basic T».
// Alles steht um den Ursprung, die Kamera schaut von +z. Einheit frei gewählt (rund 1 dm).
const BENCH = group(scene), BG = {}; for (const k of STUDIO) BG[k] = group(BENCH);
const panelM = mStd('#4d5a67', { roughness: 0.62, metalness: 0.25 }), panelD = mStd('#2b333c', { roughness: 0.7, metalness: 0.2 }), screwM = M.steel;
function plate(w, h, d, parent, pos, rot, mat) { const g = group(parent, pos); if (rot) g.rotation.set(...rot); mesh(roundBox(w, h, d, 0.09, 4), mat || panelM, g); for (const x of [-1, 1]) for (const y of [-1, 1]) mesh(new T.CylinderGeometry(0.055, 0.055, 0.03, 16).rotateX(Math.PI / 2), screwM, g, [x * (w / 2 - 0.17), y * (h / 2 - 0.17), d / 2 + 0.01]); return g; }
const picM = t => new T.MeshBasicMaterial({ map: t, toneMapped: false });

/* ---------- Hebelformen ---------- */
const KNOBS = [
  { k: 'gear', n: 'Landing gear', s: 'a wheel', c: '#e9edf0' }, { k: 'flap', n: 'Flaps', s: 'a wing section', c: '#e9edf0' }, { k: 'thr', n: 'Throttle', s: 'smooth, black', c: '#17191d' },
  { k: 'prop', n: 'Propeller', s: 'broad waves, blue', c: '#1f57c8' }, { k: 'mix', n: 'Mixture', s: 'sharp teeth, red', c: '#c9242b' },
];
function starGeo(n, r0, r1, d, round) { const s = new T.Shape(), N = 180; for (let i = 0; i <= N; i++) { const a = i / N * TAU, u = (a * n / TAU) % 1, w = round ? 0.5 + 0.5 * Math.cos(u * TAU) : 1 - Math.abs(2 * u - 1), r = lerp(r0, r1, w); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return g; }
function wingGeo(c, t, w) { const s = new T.Shape(), N = 40, y = x => 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x), cam = x => 0.16 * x * (1 - x); for (let i = 0; i <= N; i++) { const x = Math.pow(i / N, 1.6); i ? s.lineTo(x * c, (cam(x) + y(x)) * c) : s.moveTo(0, 0); } for (let i = N; i >= 0; i--) { const x = Math.pow(i / N, 1.6); s.lineTo(x * c, (cam(x) - y(x)) * c); } const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2 }); g.translate(-c * 0.42, 0, -w / 2); return g; }
const nightM = mStd('#0c0f14', { roughness: 0.55, metalness: 0.1 });
function knobMesh(k, parent) {
  const g = group(parent), add = (geo, m) => { const q = mesh(geo, m, g); q.userData.day = m; return q; }, col = (c, o) => mStd(c, Object.assign({ roughness: 0.38, metalness: 0.05 }, o));
  if (k === 'gear') { const ty = [[0.2, -0.17], [0.36, -0.19], [0.46, -0.15], [0.5, -0.07], [0.5, 0.07], [0.46, 0.15], [0.36, 0.19], [0.2, 0.17]].map(([r, y]) => new T.Vector2(r, y)); add(new T.LatheGeometry(ty, 48).rotateX(Math.PI / 2), col('#1c1f24', { roughness: 0.75 })); add(new T.CylinderGeometry(0.31, 0.31, 0.36, 40).rotateX(Math.PI / 2), col('#e9edf0')); add(new T.CylinderGeometry(0.09, 0.09, 0.42, 24).rotateX(Math.PI / 2), M.steel); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; add(new T.CylinderGeometry(0.03, 0.03, 0.4, 10).rotateX(Math.PI / 2).translate(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0), M.steel); } }
  if (k === 'flap') add(wingGeo(1.25, 0.24, 0.62), col('#e9edf0'));
  if (k === 'thr') add(new T.CapsuleGeometry(0.33, 0.42, 12, 32).rotateX(Math.PI / 2), col('#17191d', { roughness: 0.28 }));
  if (k === 'prop') add(starGeo(7, 0.36, 0.5, 0.34, true), col('#1f57c8'));
  if (k === 'mix') add(starGeo(18, 0.38, 0.5, 0.34, false), col('#c9242b'));
  if (k === 'plain') add(new T.CapsuleGeometry(0.24, 0.34, 10, 28), col('#23282f', { roughness: 0.35 }));
  return g;
}
const KX = i => (i - 2) * 1.45;
KNOBS.forEach((K, i) => { K.g = group(BG.knobs, [KX(i), 0.15, 0]); K.m = knobMesh(K.k, K.g); mesh(new T.CylinderGeometry(0.07, 0.09, 1.1, 16), M.steel, BG.knobs, [KX(i), -0.75, 0]); mesh(new T.CylinderGeometry(0.2, 0.2, 0.05, 24), panelD, BG.knobs, [KX(i), -1.19, 0]); });
mesh(roundBox(7.6, 0.22, 1.5, 0.08), panelM, BG.knobs, [0, -1.32, 0]);
let nightOn = null;
function setNight(on) { if (on === nightOn) return; nightOn = on; KNOBS.forEach(K => K.m.children.forEach(c => { c.material = on ? nightM : c.userData.day; })); }

/* ---------- Zwei Hebel vor der Scheibe: Klappen oder Fahrwerk? ---------- */
const RUN = canvasTex(1024, 400);
function drawRun(u) {           // Blick auf die Piste nach dem Aufsetzen, u: zurückgelegter Weg (0 … 1 je Mittellinienstrich)
  const g = RUN.g, W = 1024, H = 400, hz = 170, night = isDark(); const sk = g.createLinearGradient(0, 0, 0, hz); sk.addColorStop(0, night ? '#0b1730' : '#5e9fe0'); sk.addColorStop(1, night ? '#31456a' : '#d5e6f4'); g.fillStyle = sk; g.fillRect(0, 0, W, hz);
  g.fillStyle = night ? '#1b2a22' : '#7fa05a'; g.fillRect(0, hz, W, H - hz); g.fillStyle = night ? '#22302c' : '#5f8250'; for (let i = 0; i < 26; i++) { const x = i * 42, h = 10 + 9 * Math.sin(i * 2.3) + 6 * Math.sin(i * 5.1); g.fillRect(x, hz - h, 42, h + 1); }
  const X = (z, s) => W / 2 + s / z * 640, Y = z => hz + 150 / z; g.fillStyle = night ? '#30353c' : '#5b6067'; g.beginPath(); g.moveTo(X(60, -1), Y(60)); g.lineTo(X(60, 1), Y(60)); g.lineTo(X(0.6, 1), Y(0.6)); g.lineTo(X(0.6, -1), Y(0.6)); g.fill(); g.fillStyle = '#f2f4f6';
  for (let i = 0; i < 24; i++) { const z0 = 0.62 + (i + 1 - u) * 1.3 - 1.3, z1 = z0 + 0.7; if (z1 < 0.62) continue; const a = Math.max(0.62, z0); g.beginPath(); g.moveTo(X(a, -0.03), Y(a)); g.lineTo(X(a, 0.03), Y(a)); g.lineTo(X(z1, 0.03), Y(z1)); g.lineTo(X(z1, -0.03), Y(z1)); g.fill(); }
  g.fillStyle = '#ffe9b0'; for (let i = 0; i < 18; i++) for (const s of [-1.08, 1.08]) { const z = 0.7 + (i + 1 - u) * 1.3 - 1.3; if (z < 0.62) continue; g.beginPath(); g.arc(X(z, s), Y(z) - 5 / z, Math.max(1.2, 6 / z), 0, TAU); g.fill(); } RUN.t.needsUpdate = true;
}
const SW = {};
(function () {
  const g = BG.sw; mesh(new T.PlaneGeometry(6.4, 2.5), picM(RUN.t), g, [0, 1.75, -0.9]); for (const [w, h, x, y] of [[6.7, 0.2, 0, 3.05], [6.7, 0.24, 0, 0.42], [0.2, 2.8, -3.28, 1.75], [0.2, 2.8, 3.28, 1.75]]) mesh(roundBox(w, h, 0.3, 0.06), panelD, g, [x, y, -0.85]);
  const p = plate(5.2, 2.3, 0.25, g, [0, -1.0, 0], [-0.5, 0, 0]); SW.p = p; SW.L = [-1, 1].map(s => { mesh(roundBox(0.22, 1.5, 0.03, 0.02), M.black, p, [s * 1.15, 0, 0.13]); const q = group(p, [s * 1.15, 0, 0.1]); mesh(new T.CylinderGeometry(0.075, 0.075, 0.75, 14).rotateX(Math.PI / 2), M.steel, q, [0, 0, 0.35]); const h = group(q, [0, 0, 0.85]), K = {}; for (const k of ['plain', 'gear', 'flap']) { K[k] = knobMesh(k, h); K[k].scale.setScalar(k === 'plain' ? 1.15 : 0.95); if (k === 'gear') K[k].rotation.set(0.25, Math.PI / 2 - 0.55, 0); if (k === 'flap') K[k].rotation.set(0.5, -0.35, 0); } return { q, K, y: 0, to: 0 }; });
})();
// Hebel stellen: links Klappen oder Fahrwerk; shaped: Rad und Flügel statt gleicher Griffe
function setSw(flapLeft, shaped) { SW.L.forEach((L, i) => { const is = (i === 0) === flapLeft ? 'flap' : 'gear'; L.is = is; for (const k in L.K) L.K[k].visible = shaped ? k === is : k === 'plain'; }); }
setSw(true, false);

/* ---------- Vier Zeiger, vier Hebel ---------- */
const LV = { needle: [], lev: [], tag: [] };
function gaugeTex(n) {
  const c = canvasTex(256, 256), g = c.g; g.fillStyle = '#0a0d11'; g.beginPath(); g.arc(128, 128, 127, 0, TAU); g.fill(); g.lineWidth = 13; const A = u => (135 + 270 * u) * DEG; for (const [a, b, q] of [[0.25, 0.72, '#2fbf6b'], [0.72, 0.82, '#f2a516'], [0.82, 1, '#e8323c']]) { g.strokeStyle = q; g.beginPath(); g.arc(128, 128, 106, A(a), A(b)); g.stroke(); }
  g.strokeStyle = '#f1f3f5'; g.lineWidth = 4; for (let i = 0; i <= 10; i++) { const a = A(i / 10), r = i % 5 ? 84 : 76; g.beginPath(); g.moveTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.stroke(); }
  g.fillStyle = '#f1f3f5'; g.textAlign = 'center'; g.font = '800 44px ' + FONT; g.fillText(String(n), 128, 206); g.font = '600 19px ' + FONT; g.fillText('OIL °C', 128, 232); return c.t;
}
const numTex = n => { const c = canvasTex(64, 64), g = c.g; g.fillStyle = '#f1f3f5'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#10151c'; g.font = '800 46px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 32, 35); return c.t; };
(function () {
  const g = BG.lev, up = plate(6.6, 1.95, 0.25, g, [0, 1.0, -0.35], [-0.08, 0, 0]), lo = plate(6.6, 2.1, 0.25, g, [0, -1.05, 0.3], [-0.55, 0, 0], panelD), X = i => (i - 1.5) * 1.55; LV.X = X;
  for (let i = 0; i < 4; i++) {
    mesh(new T.TorusGeometry(0.68, 0.06, 12, 48), M.steel, up, [X(i), 0, 0.14]); mesh(new T.CircleGeometry(0.66, 48), picM(gaugeTex(i + 1)), up, [X(i), 0, 0.135]); const n = group(up, [X(i), 0, 0.17]); mesh(new T.BoxGeometry(0.5, 0.045, 0.02).translate(0.2, 0, 0), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), n); mesh(new T.CylinderGeometry(0.07, 0.07, 0.05, 20).rotateX(Math.PI / 2), M.dark, n); LV.needle.push(n);
    mesh(roundBox(0.18, 1.35, 0.03, 0.02), M.black, lo, [X(i), 0.05, 0.13]); const q = group(lo, [X(i), 0.35, 0.1]); mesh(new T.CylinderGeometry(0.065, 0.065, 0.6, 14).rotateX(Math.PI / 2), M.steel, q, [0, 0, 0.3]); mesh(roundBox(0.52, 0.34, 0.3, 0.1), mStd('#1a1e24', { roughness: 0.35 }), q, [0, 0, 0.68]);
    const t = mesh(new T.PlaneGeometry(0.26, 0.26), picM(numTex(i + 1)), q, [0, 0, 0.84]); LV.tag.push(t); LV.lev.push({ q, y: 0.35, to: 0.35 });
  }
  LV.num = LV.tag.map(t => t.material); LV.v = [0.5, 0.48, 0.52, 0.5]; LV.vt = LV.v.slice();
})();
function setLev(ord) { ord.forEach((n, i) => { LV.tag[i].material = LV.num[n]; }); LV.ord = ord; }
setLev(R.ORD.match);

/* ---------- Höhenmesser ---------- */
const ALTC = canvasTex(1024, 1024), ALTG = {};
(function () {
  const g = BG.alt; plate(4.6, 4.6, 0.25, g, [0, 0, -0.2]); ALTG.round = group(g); mesh(new T.TorusGeometry(1.86, 0.13, 16, 80), M.dark, ALTG.round, [0, 0, 0]); mesh(new T.CircleGeometry(1.82, 80), picM(ALTC.t), ALTG.round, [0, 0, 0.0]);
  ALTG.sq = group(g); mesh(roundBox(3.9, 3.9, 0.12, 0.1), M.dark, ALTG.sq, [0, 0, -0.06]); mesh(new T.PlaneGeometry(3.5, 3.5), picM(ALTC.t), ALTG.sq, [0, 0, 0.02]); mesh(new T.CylinderGeometry(0.2, 0.22, 0.3, 30).rotateX(Math.PI / 2), M.black, ALTG.round, [-1.75, -1.75, 0.1]);
})();
let altKey = '';
function drawAlt(type, alt) {
  const k = type + alt; if (k === altKey) return; altKey = k; const g = ALTC.g, W = 1024, c = 512, ink = '#f3f5f7'; ALTG.round.visible = type !== 'tape'; ALTG.sq.visible = type === 'tape'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#07090c'; g.fillRect(0, 0, W, W); g.textBaseline = 'middle'; g.textAlign = 'center';
  if (type === 'tape') {
    const x = 560, w = 210, k1 = 0.62; g.fillStyle = '#1b66b8'; g.fillRect(90, 130, 420, 382); g.fillStyle = '#80502a'; g.fillRect(90, 512, 420, 382); g.strokeStyle = '#ffdf1f'; g.lineWidth = 12; g.beginPath(); g.moveTo(130, 512); g.lineTo(230, 512); g.lineTo(230, 540); g.moveTo(470, 512); g.lineTo(370, 512); g.lineTo(370, 540); g.stroke();
    g.fillStyle = '#5a616b'; g.fillRect(x, 130, w, 764); g.save(); g.beginPath(); g.rect(x, 130, w + 180, 764); g.clip(); g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 5; g.font = '600 50px ' + MONO; for (let q = Math.floor((alt - 700) / 100) * 100; q <= alt + 700; q += 100) { const y = c - (q - alt) * k1; g.beginPath(); g.moveTo(x + w - 26, y); g.lineTo(x + w, y); g.stroke(); if (q % 500 === 0) g.fillText(String(q / 100).padStart(3, '0'), x + 88, y); } g.restore();
    g.fillStyle = '#000'; g.fillRect(x - 14, c - 62, 330, 124); g.strokeStyle = '#ffdf1f'; g.lineWidth = 6; g.strokeRect(x - 14, c - 62, 330, 124); g.fillStyle = '#3ce46c'; g.textAlign = 'right'; g.font = '700 98px ' + MONO; g.fillText(String(Math.floor(alt / 100)), x + 184, c + 4); g.font = '700 66px ' + MONO; g.fillText(String(alt % 100).padStart(2, '0'), x + 296, c + 4);
  } else {
    g.translate(c, c); g.strokeStyle = ink; g.fillStyle = ink; for (let i = 0; i < 50; i++) { const a = i / 50 * TAU - Math.PI / 2, m = i % 5 === 0; g.lineWidth = m ? 11 : 5; g.beginPath(); g.moveTo(Math.cos(a) * 492, Math.sin(a) * 492); g.lineTo(Math.cos(a) * (m ? 436 : 460), Math.sin(a) * (m ? 436 : 460)); g.stroke(); if (m) { g.font = '700 96px ' + FONT; g.fillText(String(i / 5), Math.cos(a) * 372, Math.sin(a) * 372 + 6); } }
    const h = R.hands(alt), hand = (deg, f) => { g.save(); g.rotate(deg * DEG); f(); g.restore(); }; g.font = '600 38px ' + FONT;
    if (type === '3p') {
      g.fillText('ALTITUDE', 0, 150); g.fillText('1000 FT', 0, 196);
      hand(h.h10000, () => { g.fillStyle = ink; g.fillRect(-5, -400, 10, 440); g.beginPath(); g.moveTo(-34, -436); g.lineTo(34, -436); g.lineTo(0, -376); g.fill(); });
      hand(h.h1000, () => { g.fillStyle = '#07090c'; g.strokeStyle = ink; g.beginPath(); g.moveTo(0, -262); g.lineTo(38, -196); g.lineTo(17, 40); g.lineTo(-17, 40); g.lineTo(-38, -196); g.closePath(); g.fillStyle = ink; g.fill(); });
      hand(h.h100, () => { g.fillStyle = ink; g.strokeStyle = '#07090c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -440); g.lineTo(16, -395); g.lineTo(16, 90); g.lineTo(-16, 90); g.lineTo(-16, -395); g.closePath(); g.fill(); g.stroke(); });
    } else {
      g.fillStyle = '#000'; g.fillRect(-302, -68, 206, 136); g.strokeStyle = '#8d97a3'; g.lineWidth = 6; g.strokeRect(-302, -68, 206, 136); g.fillStyle = ink; g.font = '700 108px ' + MONO; g.fillText(String(Math.floor(alt / 1000)).padStart(2, '0'), -199, 8); g.font = '600 38px ' + FONT; g.fillText('× 1000 FT', -199, 106); g.fillText('100 FT', 150, 190);
      hand(h.h100, () => { g.fillStyle = ink; g.strokeStyle = '#07090c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -440); g.lineTo(18, -390); g.lineTo(18, 90); g.lineTo(-18, 90); g.lineTo(-18, -390); g.closePath(); g.fill(); g.stroke(); });
    }
    g.fillStyle = '#c4cbd3'; g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fill();
  }
  ALTC.t.needsUpdate = true;
}

/* ---------- Triebwerksanzeigen: lange Zeiger, kleine Marken oder nur Zahlen ---------- */
const CHKC = canvasTex(900, 1240);
(function () { const g = BG.chk; plate(4.1, 5.4, 0.25, g, [0, 0, -0.2], null, panelD); mesh(new T.PlaneGeometry(3.6, 4.96), picM(CHKC.t), g, [0, 0, -0.06]); })();
const CROW = [['N1', '%', v => v * 122], ['EGT', '°C', v => v * 1020], ['OIL', '°C', v => v * 178], ['VIB', '', v => v * 5]];
let chkKey = '';
// v: [[4 Werte Triebwerk 1], [4 Werte Triebwerk 2]] (0 … 1); v = null: leer
function drawChk(type, v) {
  const k = type + JSON.stringify(v); if (k === chkKey) return; chkKey = k; const g = CHKC.g; g.fillStyle = '#05070a'; g.fillRect(0, 0, 900, 1240); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#cfd6de'; g.font = '700 40px ' + FONT; g.fillText('ENG 1', 230, 42); g.fillText('ENG 2', 670, 42);
  CROW.forEach(([n, u, f], r) => { const y = 212 + r * 288; g.fillStyle = '#9fb0c4'; g.font = '700 34px ' + FONT; g.fillText(n, 450, y - 12); g.font = '500 26px ' + FONT; g.fillText(u, 450, y + 24);
    [230, 670].forEach((x, e) => {
      const A = q => (135 + 270 * q) * DEG, lim = r === 3 ? 0.5 : 0.85, val = v ? v[e][r] : null, tx = val === null ? '' : r === 3 ? f(val).toFixed(1) : String(Math.round(f(val)));
      if (type !== 'num') { g.lineWidth = 8; g.strokeStyle = '#dfe5ea'; g.beginPath(); g.arc(x, y, 108, A(0), A(lim)); g.stroke(); g.strokeStyle = '#e8323c'; g.beginPath(); g.arc(x, y, 108, A(lim), A(1)); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#dfe5ea'; for (let i = 0; i <= 10; i++) { const a = A(i / 10); g.beginPath(); g.moveTo(x + Math.cos(a) * 104, y + Math.sin(a) * 104); g.lineTo(x + Math.cos(a) * 88, y + Math.sin(a) * 88); g.stroke(); } }
      if (val === null) return; const a = A(val);
      if (type === 'big') { g.strokeStyle = '#ffffff'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - Math.cos(a) * 22, y - Math.sin(a) * 22); g.lineTo(x + Math.cos(a) * 98, y + Math.sin(a) * 98); g.stroke(); g.lineCap = 'butt'; g.fillStyle = '#c4cbd3'; g.beginPath(); g.arc(x, y, 16, 0, TAU); g.fill(); }
      if (type === 'small') { g.fillStyle = '#ff9a3c'; for (let i = -1; i <= 1; i++) { const b = a + i * 0.045; g.beginPath(); g.arc(x + Math.cos(b) * 122, y + Math.sin(b) * 122, 4, 0, TAU); g.fill(); } }
      if (type !== 'big') { g.fillStyle = type === 'num' ? '#3ce46c' : '#ff9a3c'; g.font = `600 ${type === 'num' ? 78 : 46}px ` + MONO; g.fillText(tx, x, y); }
    }); }); CHKC.t.needsUpdate = true;
}

/* ---------- Basic T: sechs Uhren oder ein Bildschirm ---------- */
const TEEN = [['Attitude', 0, 0], ['Airspeed', -1, 0], ['Altitude', 1, 0], ['Heading', 0, -1], ['Turn', -1, -1], ['Vertical speed', 1, -1]], TEE = [];
(function () {
  const g = BG.tee; TEE.board = plate(5.6, 3.9, 0.25, g, [0, 0, -0.2]); const face = (n, f) => { const c = canvasTex(320, 320), q = c.g; q.translate(160, 160); q.fillStyle = '#0a0d11'; q.beginPath(); q.arc(0, 0, 158, 0, TAU); q.fill(); q.save(); f(q); q.restore(); q.textAlign = 'center'; return c.t; };
  const tick = (q, n, m, r) => { q.strokeStyle = '#f1f3f5'; for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2; q.lineWidth = i % m ? 3 : 6; q.beginPath(); q.moveTo(Math.cos(a) * 150, Math.sin(a) * 150); q.lineTo(Math.cos(a) * (i % m ? 138 : 128), Math.sin(a) * (i % m ? 138 : 128)); q.stroke(); } };
  const nm = (q, L, r) => { q.fillStyle = '#f1f3f5'; q.font = '700 30px ' + FONT; q.textAlign = 'center'; q.textBaseline = 'middle'; L.forEach((t, i) => { const a = i / L.length * TAU - Math.PI / 2; q.fillText(t, Math.cos(a) * r, Math.sin(a) * r); }); }, hand = (q, d, l, w) => { q.save(); q.rotate(d * DEG); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(0, -l); q.lineTo(w, -l + 22); q.lineTo(w, 30); q.lineTo(-w, 30); q.lineTo(-w, -l + 22); q.fill(); q.restore(); };
  const cap = (q, t, y) => { q.fillStyle = '#9fb0c4'; q.font = '600 20px ' + FONT; q.textAlign = 'center'; q.fillText(t, 0, y); };
  const plane = (q, s, c) => { q.strokeStyle = c || '#ffdf1f'; q.lineWidth = 8; q.beginPath(); q.moveTo(-80 * s, 0); q.lineTo(-28 * s, 0); q.lineTo(-28 * s, 14 * s); q.moveTo(80 * s, 0); q.lineTo(28 * s, 0); q.lineTo(28 * s, 14 * s); q.stroke(); q.fillStyle = c || '#ffdf1f'; q.fillRect(-6, -6, 12, 12); };
  const F = [
    q => { q.beginPath(); q.arc(0, 0, 146, 0, TAU); q.clip(); q.fillStyle = '#2f86dc'; q.fillRect(-160, -160, 320, 172); q.fillStyle = '#8a5a2b'; q.fillRect(-160, 12, 320, 160); q.strokeStyle = '#fff'; q.lineWidth = 4; for (const y of [12, -28, -68, 52]) { const w = y === 12 ? 160 : 34; q.beginPath(); q.moveTo(-w, y); q.lineTo(w, y); q.stroke(); } plane(q, 1); },
    q => { tick(q, 40, 5); nm(q, ['', '40', '60', '80', '100', '120', '140', '160'], 104); cap(q, 'KNOTS', 56); hand(q, 225, 118, 7); }, q => { tick(q, 50, 5); nm(q, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(String), 104); cap(q, 'ALT', 56); hand(q, 108, 72, 11); hand(q, 180, 122, 6); },
    q => { tick(q, 72, 3); nm(q, ['N', '3', '6', 'E', '12', '15', 'S', '21', '24', 'W', '30', '33'], 108); plane(q, 0.7, '#ffb020'); }, q => { q.strokeStyle = '#fff'; q.lineWidth = 8; for (const a of [-1, 1]) { q.beginPath(); q.moveTo(a * 118, 26); q.lineTo(a * 146, 34); q.stroke(); q.beginPath(); q.moveTo(a * 122, 0); q.lineTo(a * 150, 0); q.stroke(); } plane(q, 1.25, '#fff'); cap(q, '2 MIN', 92); q.fillStyle = '#e9edf0'; q.fillRect(-60, 44, 120, 26); q.fillStyle = '#111'; q.beginPath(); q.arc(0, 57, 12, 0, TAU); q.fill(); },
    q => { tick(q, 24, 6); q.save(); q.rotate(-Math.PI / 2); q.restore(); q.fillStyle = '#f1f3f5'; q.font = '700 30px ' + FONT; q.textAlign = 'center'; q.textBaseline = 'middle'; [['0', 180], ['1', 240], ['2', 300], ['1', 120], ['2', 60]].forEach(([t, a]) => q.fillText(t, Math.cos(a * DEG) * 104, Math.sin(a * DEG) * 104)); cap(q, 'FT/MIN × 1000', 44); hand(q, -90, 82, 7); },
  ];
  TEEN.forEach(([n, x, y], i) => { const q = group(g); mesh(new T.CircleGeometry(0.78, 56), picM(face(n, F[i])), q); mesh(new T.TorusGeometry(0.79, 0.05, 12, 56), M.dark, q); TEE.push({ g: q, x: x * 1.75, y: y * 1.75 + 0.87 }); });
  // Bildschirm mit denselben Angaben am selben Ort
  const c = canvasTex(1000, 1000), k = c.g, X = 500, Y = 430; k.fillStyle = '#000'; k.fillRect(0, 0, 1000, 1000); k.fillStyle = '#2f86dc'; k.fillRect(280, 170, 420, 280); k.fillStyle = '#8a5a2b'; k.fillRect(280, 450, 420, 240); k.strokeStyle = '#fff'; k.lineWidth = 5; for (const y of [450, 390, 330, 510]) { const w = y === 450 ? 210 : 55; k.beginPath(); k.moveTo(X - 10 - w, y); k.lineTo(X - 10 + w, y); k.stroke(); } k.save(); k.translate(490, Y); plane(k, 1.7); k.restore();
  const tape = (x, v, st, r) => { k.fillStyle = '#5a616b'; k.fillRect(x, 170, 150, 520); k.fillStyle = '#fff'; k.font = '600 40px ' + MONO; k.textAlign = 'center'; k.textBaseline = 'middle'; for (let i = -2; i <= 2; i++) if (i) k.fillText(String(v + i * st), x + 75, Y - i * 100); k.fillStyle = '#000'; k.fillRect(x - 8, Y - 42, 166, 84); k.strokeStyle = '#ffdf1f'; k.lineWidth = 5; k.strokeRect(x - 8, Y - 42, 166, 84); k.fillStyle = '#3ce46c'; k.font = '700 54px ' + MONO; k.fillText(r, x + 75, Y + 2); }; tape(90, 120, 20, '120'); tape(745, 25, 5, '2500');
  k.fillStyle = '#5a616b'; k.fillRect(280, 810, 420, 90); k.fillStyle = '#fff'; k.font = '600 40px ' + MONO; ['34', '35', '0', '1', '2'].forEach((t, i) => k.fillText(t, 310 + i * 90, 866)); k.strokeStyle = '#ffdf1f'; k.lineWidth = 8; k.beginPath(); k.moveTo(490, 780); k.lineTo(490, 832); k.stroke();
  TEE.pfd = group(g, [0, 0, 0.05]); mesh(roundBox(3.9, 3.9, 0.14, 0.1), M.dark, TEE.pfd, [0, 0, -0.08]); mesh(new T.PlaneGeometry(3.6, 3.6), picM(c.t), TEE.pfd, [0, 0, 0.02]);
  // das T
  const TT = (w, h, y, s) => { const q = new T.Shape(), a = s; q.moveTo(-w, y + a); q.lineTo(w, y + a); q.lineTo(w, y - a); q.lineTo(a, y - a); q.lineTo(a, y - h); q.lineTo(-a, y - h); q.lineTo(-a, y - a); q.lineTo(-w, y - a); q.closePath(); const P = q.getPoints().map(p => V(p.x, p.y, 0)); const cu = new T.CurvePath(); P.forEach((p, i) => cu.add(new T.LineCurve3(p, P[(i + 1) % P.length]))); return mesh(new T.TubeGeometry(cu, 400, 0.035, 8, true), new T.MeshBasicMaterial({ color: lin('#ff2d78'), toneMapped: false }), g, [0, 0, 0.12]); };
  TEE.t6 = TT(2.66, 2.62, 0.87, 0.88); TEE.tp = TT(1.6, 1.62, 0.25, 0.62); TEE.k = 0; TEE.kt = 0; TEE.p = 0;
})();
const TMIX = [3, 0, 5, 1, 2, 4];                                                         // «früher»: jede Uhr an einem anderen Platz
/* ---------- je Bild ---------- */
function tickBench(dt) {
  const e = Math.min(1, dt * 9);
  if (S.mode === 'knobs') KNOBS.forEach((K, i) => { const big = S.knob === K.k; K.g.rotation.y += dt * (big ? 0.9 : 0.35); const s = lerp(K.g.scale.x, big ? 1.25 : 1, e); K.g.scale.setScalar(s); });
  if (S.mode === 'sw') { SW.u = ((SW.u || 0) + dt * 2.4) % 1; drawRun(SW.u); SW.L.forEach(L => { L.y += (L.to - L.y) * e; L.q.position.y = L.y; }); }
  if (S.mode === 'lev') { LV.v = LV.v.map((v, i) => v + (LV.vt[i] - v) * e); LV.needle.forEach((n, i) => { n.rotation.z = -(135 + 270 * LV.v[i]) * DEG; }); LV.lev.forEach(L => { L.y += (L.to - L.y) * e; L.q.position.y = L.y; }); }
  if (S.mode === 'tee') { TEE.kt = S.tee === 'mix' ? 1 : 0; TEE.k += (TEE.kt - TEE.k) * Math.min(1, dt * 3.5); TEE.forEach((q, i) => { const m = TEE[TMIX[i]]; q.g.position.set(lerp(q.x, m.x, TEE.k), lerp(q.y, m.y, TEE.k), Math.sin(TEE.k * Math.PI) * (0.3 + i * 0.12)); q.g.visible = S.tee !== 'pfd'; }); TEE.pfd.visible = TEE.tp.visible = S.tee === 'pfd'; TEE.board.visible = S.tee !== 'pfd'; TEE.t6.visible = S.tee === 'six' && TEE.k < 0.03; }
}
