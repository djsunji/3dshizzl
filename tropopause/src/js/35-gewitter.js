// Reiter Storm: ein Gewitter wächst bis zur Tropopause. Höhen, Temperaturen und Wind kommen aus dem echten Profil des Tages, der Verlauf über die Zeit ist ein Lehrwert.
const PLACES = { hector: { gr: '#4b6b34', see: 0, mix: 0.45, R: 4300, W: 25000, A: 640, z: [-12.4, 131] }, reno: { gr: '#6f7a43', see: 0, mix: 0.5, R: 5600, W: 30000, A: 700, z: [35.5, -98.2] }, luzern: { gr: '#55763b', see: 0, mix: 0.5, R: 4400, W: 24000, A: 600, z: [47, 8] }, celtic: { gr: '#2d4a5c', see: 1, mix: 0, R: 2500, W: 9500, A: 380, z: [51, -7] } };
// Zustand der Wolke zur Zeit g (0 … 1): Höhe des Turms, des Doms, Breite des Ambosses, Regen
function cloudAt(g) { const s = ST, b = s.base, o = PLACES[S.place], u = smooth(g, 0, 0.46); if (!s.deep) { const t = b + Math.max(0.25, s.el - b) * smooth(g, 0, 0.5); return { top: t, dome: t, W: 0, rain: 0, st: g < 0.5 ? 'grow' : 'flat' }; }
  const top = lerp(b + 0.7, s.el, u), k = smooth(g, 0.42, 0.58), pul = 1 - 0.28 * (0.5 + 0.5 * Math.sin(g * 60)) * smooth(g, 0.6, 0.66); return { top, dome: top + (s.top - s.el) * k * pul, W: o.W * Math.pow(smooth(g, 0.38, 1.05), 0.8), rain: smooth(g, 0.42, 0.6), st: g < 0.40 ? 'grow' : g < 0.60 ? 'hit' : 'anvil' }; }
let CL = null;
function setCloud(g) {
  const o = PLACES[S.place], c = CL = cloudAt(g), U = CB.U, small = !ST.deep, R = small ? o.R * 0.55 : o.R * lerp(0.62, 1, smooth(g, 0, 0.5)), wi = smooth(ST.wEl, 12, 75);
  U.uP1.value.set(ST.base * 1000, c.top * 1000, c.dome * 1000, R); U.uP2.value.set(c.W, 0.10 + 0.55 * smooth(ST.shear, 10, 60), o.A * (small ? 0.6 : 1), c.rain); U.uP3.value.set(g, wi, 0, 0); U.uY.value = ST.base * 1000; U.uH.value = (c.top - ST.base) * 1000; U.uFlow.value = g * 2600; U.uExt.value = 0.022;
  U.uM.value.set(Math.max(c.W * 1.75, R * 4.5) + 4000, Math.max(c.W * 1.3, R * 3), c.W * 0.55 + 1500, 0); U.uB.value.set(small ? ST.base * 1000 - 300 : 100, Math.max(c.dome, c.top) * 1000 + 900, 0, 0); return c;
}
/* ---------- Tafel im Bild: Temperatur der Luft und der aufsteigenden Luft, die Höhen stimmen mit der Wolke überein ---------- */
const TB = canvasTex(760, 900), TBH = 20, TAF = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: TB.t, transparent: true, side: T.DoubleSide, depthWrite: false }), scene); TAF.renderOrder = 3; let tbKey = '';
function drawBoard(c) {
  const k = [S.place, ST.dT, c.top.toFixed(1), isDark()].join(); if (k === tbKey) return; tbKey = k; const g = TB.g, W = 760, H = 900, X = t => 80 + (t + 90) / 130 * (W - 110), Y = h => H - 24 - h / TBH * (H - 40); g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(8,20,44,.66)'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3); g.font = `600 30px ${FONT}`; g.textBaseline = 'middle';
  for (const f of [100, 200, 300, 400, 500, 600]) { const y = Y(f / TP.FTM / 10); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(80, y); g.lineTo(W - 10, y); g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.textAlign = 'right'; g.fillText(f, 72, y); } g.textAlign = 'center'; for (const t of [-80, -40, 0]) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(X(t), 10); g.lineTo(X(t), H - 24); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText((t < 0 ? '−' : '') + Math.abs(t) + '°', X(t), H - 42); }
  const L = ST.L, path = (q, col, w, to, d) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(d || []); g.lineJoin = 'round'; g.beginPath(); let on = false; for (const a of L) { if (a.h > to) break; on ? g.lineTo(X(a[q]), Y(a.h)) : g.moveTo(X(a[q]), Y(a.h)); on = true; } g.stroke(); g.setLineDash([]); };
  { g.fillStyle = 'rgba(255,170,70,.32)'; g.beginPath(); const P = L.filter(a => a.h <= Math.min(c.top, ST.el)); if (P.length > 2) { P.forEach((a, i) => i ? g.lineTo(X(a.T), Y(a.h)) : g.moveTo(X(a.T), Y(a.h))); P.slice().reverse().forEach(a => g.lineTo(X(a.Te), Y(a.h))); g.fill(); } }
  g.strokeStyle = '#b79bff'; g.lineWidth = 5; g.beginPath(); g.moveTo(80, Y(ST.trop)); g.lineTo(W - 4, Y(ST.trop)); g.stroke(); path('Te', '#ffffff', 7, 19.4); path('T', '#ffb03a', 7, Math.min(Math.max(c.dome, c.top), 19.4), [20, 11]); TB.t.needsUpdate = true;
}
const CREW = { x: -46000, z: 20000 };
function placeStorm(dt, now) {
  const g = S.tt.storm / 100, c = setCloud(g), o = PLACES[S.place]; CB.m.visible = true; LAY.m.visible = false; VC.uAlt.value = 0; VC.uFar.value = 260000; VC.uHz.value = 190000; VC.uSh.value.set(ST.trop * 1000, 0, S.sheet ? 1 : 0, S.place === 'celtic' ? 34000 : 62000); VC.uShC.value.set(4000, 0);
  SUN.copy(SUN0); setDay(1, 0); skyU.uTop.value.set('#2a68bd'); skyU.uHor.value.set('#cfe3f5'); skyU.uHazeC.value.set('#bfd4e8'); BU.uC.value.set(o.z[0] * DEG, o.z[1] * DEG); BU.uRot.value = 0; BU.uOff.value = 0; BU.uSee.value = o.see; BU.uMix.value = o.mix; BU.uGr.value.set(o.gr); boden.visible = true; boden.position.y = ST.s.z0 * 1000; const sh = c.W ? c.W * 1.05 : CB.U.uP1.value.w * 1.3; BU.uShd.value.set(c.W * 0.4 - 4000, -3000, sh, 0.42);
  const cel = S.place === 'celtic', tw = cel ? 13000 : 16000; TAF.visible = S.board && S.view === 'side'; TAF.scale.set(tw, TBH * 1000 * 900 / 860, 1); TAF.position.set(boardX(), TBH * 1000 / 2 - 20, 0); if (TAF.visible) drawBoard(c);
  const P = plane('a321'); if (P.g.parent !== scene) scene.add(P.g); P.g.visible = S.view === 'crew'; P.g.scale.setScalar(1); if (P.g.visible) { P.g.position.set(CREW.x, 390 / TP.FTM / 10 * 1000, CREW.z); P.g.rotation.set(0, 0, 2 * DEG); planeLife(P, S.play ? dt : 0, now); }
}
const boardX = () => S.place === 'celtic' ? -17500 : -PLACES[S.place].W * 0.62 - 15000;
