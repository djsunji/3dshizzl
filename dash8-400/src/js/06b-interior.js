/* ====================== COCKPIT UND KABINE ====================== */
/* ---------- Bildschirme als Canvas: PFD, MFD, ED ---------- */
const DU = {};
function duCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return { cv, q: cv.getContext('2d'), t }; }
['pfd1', 'mfd1', 'ed', 'mfd2', 'pfd2'].forEach(k => { DU[k] = duCanvas(320, 400); });
const DUF = '600 15px "Barlow Condensed", Arial, sans-serif';
function drawPFD(d, st) {
  const q = d.q, W0 = 320, H0 = 400; q.fillStyle = '#000'; q.fillRect(0, 0, W0, H0);
  const cx = 160, cy = 180, pitch = st.pitch, roll = st.roll;
  q.save(); q.beginPath(); q.rect(60, 60, 200, 240); q.clip();
  q.translate(cx, cy); q.rotate(-roll * D2R); q.translate(0, pitch * 5);
  q.fillStyle = '#2f7fd0'; q.fillRect(-300, -600, 600, 600); q.fillStyle = '#8a5a2b'; q.fillRect(-300, 0, 600, 600);
  q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(-300, 0); q.lineTo(300, 0); q.stroke();
  q.font = '600 12px Arial'; q.fillStyle = '#fff'; q.textAlign = 'center';
  for (let p = -20; p <= 20; p += 5) { if (!p) continue; const y = -p * 5, w = p % 10 ? 18 : 34; q.beginPath(); q.moveTo(-w, y); q.lineTo(w, y); q.stroke(); if (!(p % 10)) { q.fillText(Math.abs(p), -w - 12, y + 4); q.fillText(Math.abs(p), w + 12, y + 4); } }
  q.restore();
  q.strokeStyle = '#ffd400'; q.lineWidth = 4; q.beginPath(); q.moveTo(cx - 60, cy); q.lineTo(cx - 20, cy); q.lineTo(cx - 20, cy + 10); q.moveTo(cx + 60, cy); q.lineTo(cx + 20, cy); q.lineTo(cx + 20, cy + 10); q.stroke();
  q.fillStyle = '#ffd400'; q.fillRect(cx - 3, cy - 3, 6, 6);
  /* Fahrtband und Höhenband */
  q.fillStyle = 'rgba(60,60,60,.9)'; q.fillRect(4, 60, 50, 240); q.fillRect(266, 60, 50, 240);
  q.fillStyle = '#fff'; q.font = '600 14px Arial'; q.textAlign = 'right';
  for (let v = Math.floor(st.ias / 10) * 10 - 40; v <= st.ias + 60; v += 10) { const y = cy - (v - st.ias) * 2.4; if (y < 64 || y > 296 || v < 0) continue; q.fillText(v, 44, y + 5); q.fillRect(46, y, 8, 2); }
  q.textAlign = 'left'; for (let a = Math.floor(st.alt / 100) * 100 - 400; a <= st.alt + 500; a += 100) { const y = cy - (a - st.alt) * 0.24; if (y < 64 || y > 296 || a < 0) continue; q.fillRect(266, y, 8, 2); if (!(a % 200)) q.fillText(a, 276, y + 5); }
  q.fillStyle = '#000'; q.strokeStyle = '#fff'; q.lineWidth = 1.5; q.fillRect(2, cy - 13, 54, 26); q.strokeRect(2, cy - 13, 54, 26); q.fillRect(264, cy - 13, 54, 26); q.strokeRect(264, cy - 13, 54, 26);
  q.fillStyle = '#0f0'; q.font = '700 17px Arial'; q.textAlign = 'right'; q.fillText(Math.round(st.ias), 50, cy + 6); q.fillText(Math.round(st.alt), 314, cy + 6);
  q.fillStyle = '#0ff'; q.font = '600 14px Arial'; q.textAlign = 'center'; q.fillText('IAS', 29, 52); q.fillText('ALT', 291, 52);
  /* Kurs */
  q.fillStyle = '#222'; q.fillRect(60, 330, 200, 56); q.fillStyle = '#fff'; q.font = '600 14px Arial';
  for (let h = -30; h <= 30; h += 10) { const x = cx + h * 3, hd = (st.hdg + h + 360) % 360; q.fillText(String(Math.round(hd / 10)).padStart(2, '0'), x, 360); q.fillRect(x - 1, 333, 2, 8); }
  q.fillStyle = '#ffd400'; q.beginPath(); q.moveTo(cx, 344); q.lineTo(cx - 6, 333); q.lineTo(cx + 6, 333); q.fill();
  q.fillStyle = '#0f0'; q.font = '600 13px Arial'; q.fillText(st.fma, cx, 26); d.t.needsUpdate = true;
}
function gauge(q, x, y, r, v, max, col, lbl, txt) {
  q.strokeStyle = '#555'; q.lineWidth = 6; q.beginPath(); q.arc(x, y, r, PI * 0.75, PI * 2.25); q.stroke();
  q.strokeStyle = col; q.beginPath(); q.arc(x, y, r, PI * 0.75, PI * 0.75 + PI * 1.5 * clamp(v / max, 0, 1)); q.stroke();
  q.fillStyle = '#fff'; q.font = '700 18px Arial'; q.textAlign = 'center'; q.fillText(txt, x, y + 6); q.fillStyle = '#0ff'; q.font = '600 11px Arial'; q.fillText(lbl, x, y + r + 10);
}
function drawED(d, E) {
  const q = d.q; q.fillStyle = '#000'; q.fillRect(0, 0, 320, 400);
  E.forEach((e, i) => {
    const x = 85 + i * 150;
    gauge(q, x, 55, 36, e.tq, 125, e.tq > 100 ? '#ffd400' : '#0f0', 'TRQ %', Math.round(e.tq));
    gauge(q, x, 150, 36, e.np, 1100, '#0f0', 'NP RPM', Math.round(e.np));
    gauge(q, x, 245, 30, e.nh, 110, '#0f0', 'NH %', e.nh.toFixed(1));
    gauge(q, x, 330, 30, e.itt, 1000, e.itt > 850 ? '#ffd400' : '#0f0', 'ITT °C', Math.round(e.itt));
  });
  q.fillStyle = '#0ff'; q.font = '600 12px Arial'; q.textAlign = 'center'; q.fillText('ENG 1', 85, 392); q.fillText('ENG 2', 235, 392);
  d.t.needsUpdate = true;
}
function drawMFD(d, kind, st) {
  const q = d.q; q.fillStyle = '#000'; q.fillRect(0, 0, 320, 400); q.textAlign = 'center';
  if (kind === 'nd') {
    q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.arc(160, 300, 220, PI * 1.25, PI * 1.75); q.stroke();
    q.strokeStyle = '#0f0'; q.beginPath(); q.arc(160, 300, 110, PI * 1.25, PI * 1.75); q.stroke();
    q.strokeStyle = '#f0f'; q.beginPath(); q.moveTo(160, 300); q.lineTo(190, 160); q.lineTo(230, 90); q.stroke();
    q.fillStyle = '#ffd400'; q.beginPath(); q.moveTo(160, 290); q.lineTo(150, 315); q.lineTo(170, 315); q.fill();
    q.fillStyle = '#fff'; q.font = '600 14px Arial'; q.fillText('HDG ' + String(Math.round(st.hdg)).padStart(3, '0'), 160, 30);
    q.fillStyle = '#0ff'; q.fillText('GS ' + Math.round(st.gs) + '  TAS ' + Math.round(st.tas), 160, 380);
  } else {
    q.fillStyle = '#0ff'; q.font = '600 15px Arial'; q.fillText('HYDRAULICS', 160, 28);
    const hy = st.hyd; [['1', hy.h1], ['2', hy.h2], ['3', hy.h3]].forEach((h, i) => {
      const x = 60 + i * 100; q.strokeStyle = h[1] ? '#0f0' : '#777'; q.lineWidth = 3; q.strokeRect(x - 30, 50, 60, 150);
      q.fillStyle = h[1] ? '#0f0' : '#777'; q.font = '700 22px Arial'; q.fillText(h[0], x, 80); q.font = '600 14px Arial'; q.fillText(h[1] ? (i === 2 ? '3000' : '3000') : '0', x, 120); q.fillText('PSI', x, 140);
    });
    q.fillStyle = st.ptu ? '#0f0' : '#777'; q.font = '600 14px Arial'; q.fillText('PTU ' + (st.ptu ? 'ON' : 'OFF'), 160, 230);
    q.fillStyle = '#0ff'; q.fillText('FUEL', 160, 275); q.fillStyle = '#0f0'; q.font = '700 18px Arial'; q.fillText(Math.round(st.fuel / 2) + '   ' + Math.round(st.fuel / 2) + ' KG', 160, 300);
    q.fillStyle = '#0ff'; q.font = '600 14px Arial'; q.fillText('FLAP ' + st.flap + '   GEAR ' + (st.gear ? 'UP' : 'DN'), 160, 350);
  }
  d.t.needsUpdate = true;
}
c = comp({
  id: 'cockpit', label: false, name: 'Cockpit', short: 'Cockpit', cat: 'Cabin and cockpit', ata: '31', color: 0x7f8a96, recv: false, anchor: [2.6, 0.7, 0.7],
  text: 'Two-crew cockpit with five large liquid crystal displays: left and right a PFD (attitude, speed, altitude) and an MFD (navigation or system pages) each, and in the middle the engine display with torque, propeller speed NP, gas generator speed NH and turbine temperature ITT. On the centre pedestal are two power levers and two condition levers, plus the flap lever. It is controlled with classic control wheels and pedals.',
  facts: [['Screens', '5 LCD: PFD, MFD, ED, MFD, PFD'], ['Power Lever', 'Reverse, disc, flight idle to max'], ['Condition Lever', 'Fuel Off, Start & Feather, Min 850, Max 1020'], ['Controls', 'Control wheel and pedals, cables'], ['HUD', 'optional (HGS)']],
  parts: ['Instrument panel', 'Glareshield', 'Centre pedestal with levers', 'Control columns', 'Pilot seats', 'Overhead Panel']
});
const COCK = {};
const CKX = 0.30, CKY = 0.045;                                    // das ganze Cockpit sitzt 0,30 m weiter hinten als in der ersten Fassung (Scheiben nach Foto)
const FLC = -0.58;                                   // Cockpitboden (Augenhöhe der Piloten ca. 0,62)
(function () {
  const mP = c.m(0x3a4048, { metal: 0.2, rough: 0.7 }), mD = c.m(0x22262b, { metal: 0.2, rough: 0.6 }), mF = c.m(0x2b3036, { metal: 0.1, rough: 0.9 }), mS = c.m(0x2c3a4e, { metal: 0.1, rough: 0.8 });
  c.add(gridGeo(stepsBy(1.70, 3.75, 0.41), [-1, 1], (x, v) => [x, FLC, v * (halfW(x + CKX, FLC + CKY) - 0.02)]), mF, null, 'Cockpit floor');
  /* Instrumentenbrett mit fünf Bildschirmen, darüber der Blendschutz knapp unter der Scheibenunterkante */
  c.add(rbox(0.06, 0.60, 1.52, 0.02, 2.13, 0.03, 0), mP, null, 'Instrument panel');
  c.add(gridGeo(stepsBy(1.74, 2.22, 0.048), [-1, 1], (x, v) => [x, 0.345 - (2.22 - x) * 0.10, v * Math.min(0.80, Math.max(0.05, halfW(x + CKX, CKY + 0.345 - (2.22 - x) * 0.10) - 0.05))]), mD, null, 'Glareshield');
  [['pfd1', 0.58], ['mfd1', 0.30], ['ed', 0], ['mfd2', -0.30], ['pfd2', -0.58]].forEach(a => {
    const m = new T.MeshBasicMaterial({ map: DU[a[0]].t, toneMapped: false }); c.mats.push(m);
    const g = new T.PlaneGeometry(0.21, 0.26); g.rotateY(PI / 2); g.translate(2.165, 0.06, a[1]);
    c.add(g, m, null, a[0] === 'ed' ? 'Engine Display (ED)' : a[0].slice(0, 3).toUpperCase());
  });
  /* Beschriftete Flächen als Canvas: Instrumentenbrett (Bildschirmrahmen, Glareshield-Bedienteil, Warnfeld, Fahrwerk),
     Mittelsockel (Hebelkulissen, Trimmräder, Funkgeräte) und Overhead Panel (Schalterreihen) */
  const K = 800, pnl = duCanvas(1216, 480), pq = pnl.q, PX = z => (0.76 - z) * K, PY = y => (0.33 - y) * K;
  const rr2 = (q, x, y, w, h, r, f, st, lw) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); if (f) { q.fillStyle = f; q.fill(); } if (st) { q.strokeStyle = st; q.lineWidth = lw || 2; q.stroke(); } };
  const knob = (q, x, y, r, c) => { q.fillStyle = '#0d0f11'; q.beginPath(); q.arc(x, y, r + 3, 0, TAU); q.fill(); q.fillStyle = c || '#5c636b'; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.strokeStyle = '#d9dde1'; q.lineWidth = 2; q.beginPath(); q.moveTo(x, y); q.lineTo(x, y - r); q.stroke(); };
  { const g = pq.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, '#3b4149'); g.addColorStop(1, '#2a2f35'); pq.fillStyle = g; pq.fillRect(0, 0, 1216, 480);
    pq.font = '600 11px Arial'; pq.textAlign = 'center';
    /* Bildschirmrahmen mit Tastenleiste */
    [0.58, 0.30, 0, -0.30, -0.58].forEach(z => { rr2(pq, PX(z) - 96, PY(0.06) - 117, 192, 234, 8, '#101215', '#6a727b', 2); for (let i = -2; i <= 2; i++) rr2(pq, PX(z) + i * 30 - 9, PY(0.06) + 122, 18, 9, 2, '#565d66'); });
    /* Glareshield-Bedienteil (Flight Guidance): Drehknöpfe und Anzeigefenster */
    rr2(pq, PX(0.46), 8, 0.92 * K, 70, 6, '#23272c', '#59616a', 2);
    [['HDG', 0.36, '270'], ['NAV', 0.22], ['APPR', 0.12], ['ALT', -0.02, '17000'], ['VS', -0.14], ['IAS', -0.26, '210'], ['AP', -0.38]].forEach(k => {
      const x = PX(k[1]); if (k[2]) { rr2(pq, x - 30, 16, 60, 22, 3, '#06110a', '#3d444b', 1); pq.fillStyle = '#39e07a'; pq.font = '700 15px Arial'; pq.fillText(k[2], x, 33); knob(pq, x, 58, 9); }
      else { rr2(pq, x - 22, 30, 44, 26, 4, '#3f464e', '#7b838c', 1); pq.fillStyle = '#e8ecef'; pq.font = '600 11px Arial'; pq.fillText(k[0], x, 47); } });
    /* Master Warning / Caution links und rechts */
    [0.66, -0.66].forEach(z => { rr2(pq, PX(z) - 26, 14, 52, 26, 3, '#b3261e', '#111', 2); rr2(pq, PX(z) - 26, 46, 52, 26, 3, '#c98a12', '#111', 2); pq.fillStyle = '#fff'; pq.font = '700 9px Arial'; pq.fillText('WARNING', PX(z), 31); pq.fillText('CAUTION', PX(z), 63); });
    /* Unter den Bildschirmen: EFIS-Bedienteile, Standby-Instrumente, Fahrwerkshebel mit drei grünen Lampen */
    [0.58, 0.30, -0.30, -0.58].forEach(z => { rr2(pq, PX(z) - 80, 356, 160, 110, 6, '#262a30', '#555c65', 1.5); [-48, 0, 48].forEach(d => knob(pq, PX(z) + d, 392, 12)); [-48, -16, 16, 48].forEach(d => rr2(pq, PX(z) + d - 11, 428, 22, 16, 3, '#4a5159', '#868e97', 1)); });
    rr2(pq, PX(0) - 100, 356, 200, 110, 6, '#262a30', '#555c65', 1.5);
    [-62, 0].forEach((d, i) => { pq.fillStyle = '#07090b'; pq.beginPath(); pq.arc(PX(0) + d, 411, 34, 0, TAU); pq.fill(); pq.strokeStyle = '#8a929b'; pq.lineWidth = 2; pq.stroke();
      if (!i) { pq.save(); pq.beginPath(); pq.arc(PX(0) + d, 411, 30, 0, TAU); pq.clip(); pq.fillStyle = '#2f7fd0'; pq.fillRect(PX(0) + d - 34, 377, 68, 34); pq.fillStyle = '#8a5a2b'; pq.fillRect(PX(0) + d - 34, 411, 68, 34); pq.restore(); }
      else { pq.strokeStyle = '#e8ecef'; pq.lineWidth = 2; for (let a = 0; a < 12; a++) { const an = a / 12 * TAU; pq.beginPath(); pq.moveTo(PX(0) + d + Math.cos(an) * 24, 411 + Math.sin(an) * 24); pq.lineTo(PX(0) + d + Math.cos(an) * 30, 411 + Math.sin(an) * 30); pq.stroke(); } pq.beginPath(); pq.moveTo(PX(0) + d, 411); pq.lineTo(PX(0) + d + 14, 393); pq.stroke(); } });
    rr2(pq, PX(0) + 50, 372, 22, 78, 6, '#0b0d0f', '#6f7780', 1.5); pq.fillStyle = '#f2f4f5'; pq.beginPath(); pq.arc(PX(0) + 61, 430, 11, 0, TAU); pq.fill();
    [0, 1, 2].forEach(i => { pq.fillStyle = '#2fe36b'; pq.beginPath(); pq.arc(PX(0) + 84, 384 + i * 24, 5, 0, TAU); pq.fill(); });
    pnl.t.needsUpdate = true; }
  { const g = new T.PlaneGeometry(1.52, 0.60); g.rotateY(PI / 2); g.translate(2.1625, 0.03, 0); c.add(g, c.m(0xffffff, { map: pnl.t, metal: 0.1, rough: 0.8 }), null, 'Instrument panel'); }
  const ped = duCanvas(640, 272), dq = ped.q, QX = x => (x - 2.18) * K, QZ = z => (0.17 - z) * K;
  { dq.fillStyle = '#2b3036'; dq.fillRect(0, 0, 640, 272); rr2(dq, 4, 4, 632, 264, 8, null, '#5a626b', 2);
    [0.07, -0.07].forEach(z => rr2(dq, QX(2.40), QZ(z) - 7, 0.22 * K, 14, 6, '#08090a', '#70777f', 1.5));
    [0.105, -0.105].forEach(z => rr2(dq, QX(2.63), QZ(z) - 6, 0.16 * K, 12, 5, '#08090a', '#70777f', 1.5));
    rr2(dq, QX(2.58), QZ(-0.15) - 6, 0.10 * K, 12, 5, '#08090a', '#70777f', 1.5);
    [0.15, -0.15].forEach(z => { rr2(dq, QX(2.22), QZ(z) - 10, 0.14 * K, 20, 9, '#15181b', '#7b838c', 1.5); for (let i = 0; i < 9; i++) { dq.fillStyle = '#4d545c'; dq.fillRect(QX(2.225) + i * 12, QZ(z) - 9, 3, 18); } });
    [[2.82, 0.085], [2.82, -0.085], [2.91, 0.085], [2.91, -0.085]].forEach(p => { rr2(dq, QX(p[0]) - 30, QZ(p[1]) - 50, 60, 100, 4, '#1b1e22', '#666e77', 1.5); rr2(dq, QX(p[0]) - 22, QZ(p[1]) - 40, 44, 22, 2, '#06110a'); dq.fillStyle = '#39e07a'; dq.fillRect(QX(p[0]) - 16, QZ(p[1]) - 33, 32, 3); dq.fillRect(QX(p[0]) - 16, QZ(p[1]) - 26, 22, 3); knob(dq, QX(p[0]), QZ(p[1]) + 18, 10); });
    ped.t.needsUpdate = true; }
  /* Mittelsockel mit Power und Condition Levers */
  c.add(rbox(0.80, 0.36, 0.34, 0.03, 2.58, FLC + 0.20, 0), mP, null, 'Centre pedestal');
  { const g = new T.PlaneGeometry(0.80, 0.34); g.rotateX(-PI / 2); g.translate(2.58, FLC + 0.3815, 0); c.add(g, c.m(0xffffff, { map: ped.t, metal: 0.1, rough: 0.8 }), null, 'Centre pedestal'); }
  COCK.pl = []; COCK.cl = [];
  [0.07, -0.07].forEach((z, i) => {
    const g = new T.Group(); g.position.set(2.50, FLC + 0.38, z); c.g.add(g);
    c.add(rod(V(0, 0, 0), V(0, 0.2, 0), 0.008, 6), c.m(0xcfd4d8, { metal: 0.8, rough: 0.3 }), g, 'Power Lever ' + (i + 1));
    c.add(rbox(0.05, 0.04, 0.06, 0.01, 0, 0.21, 0), c.m(0x1c1f22, { rough: 0.5 }), g, 'Power Lever ' + (i + 1)); COCK.pl.push(g);
    const h = new T.Group(); h.position.set(2.70, FLC + 0.38, z * 1.5); c.g.add(h);
    c.add(rod(V(0, 0, 0), V(0, 0.16, 0), 0.007, 6), c.m(0xcfd4d8, { metal: 0.8, rough: 0.3 }), h, 'Condition Lever ' + (i + 1));
    c.add(rbox(0.035, 0.035, 0.05, 0.01, 0, 0.17, 0), c.m(0x8a8f94, { rough: 0.5 }), h, 'Condition Lever ' + (i + 1)); COCK.cl.push(h);
  });
  c.add(rbox(0.04, 0.03, 0.04, 0.01, 2.62, FLC + 0.56, -0.15), c.m(0xe8e8e8, { rough: 0.5 }), null, 'Flap lever');
  /* Steuerhörner und Sitze */
  COCK.yoke = [];
  SIDES.forEach(side => {
    const z = 0.46 * side, g = new T.Group(); g.position.set(2.50, FLC, z); c.g.add(g);
    c.add(rod(V(0, 0, 0), V(-0.05, 0.56, 0), 0.025, 8), mD, g, 'Control column');
    const y = new T.Group(); y.position.set(-0.07, 0.62, 0); g.add(y);
    c.add(rbox(0.04, 0.05, 0.30, 0.02, 0, 0, 0), mD, y, 'Control wheel'); SIDES.forEach(k => c.add(rbox(0.04, 0.12, 0.04, 0.02, 0, 0.04, 0.15 * k), mD, y, 'Control wheel'));
    COCK.yoke.push({ g, y });
    c.add(rbox(0.48, 0.12, 0.48, 0.05, 2.98, FLC + 0.40, z), mS, null, 'Pilot seat');
    c.add(rbox(0.12, 0.72, 0.46, 0.05, 3.24, FLC + 0.80, z), mS, null, 'Pilot seat');
    c.add(rbox(0.28, 0.06, 0.18, 0.02, 2.26, FLC + 0.16, z), mD, null, 'Pedals');
  });
  const ovh = duCanvas(512, 512), oq = ovh.q;
  { oq.fillStyle = '#2c3137'; oq.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { const x = 10 + k * 126, y = 10 + r * 100; rr2(oq, x, y, 114, 88, 5, '#23272c', '#59616a', 1.5);
      for (let i = 0; i < 4; i++) { const sx = x + 16 + i * 27, lit = (r * 7 + k * 3 + i) % 5 === 0; rr2(oq, sx - 8, y + 14, 16, 14, 2, lit ? '#2fbf62' : '#11151a', '#6f7780', 1); rr2(oq, sx - 4, y + 44, 8, 26, 3, '#d7dbdf'); oq.fillStyle = '#0d0f11'; oq.beginPath(); oq.arc(sx, y + 70, 7, 0, TAU); oq.fill(); } }
    ovh.t.needsUpdate = true; }
  c.add(gridGeo(range(2.62, 3.45, 4), range(-1, 1, 6), (x, v) => { const y = FT(x + CKX) - 0.12 - CKY; return [x, y, v * Math.min(0.40, halfW(x + CKX, y + CKY) - 0.1)]; }, { uv: (x, v) => [(1 - v) / 2, (x - 2.62) / 0.83] }), c.m(0xffffff, { map: ovh.t, metal: 0.1, rough: 0.8 }), null, 'Overhead Panel');
  c.add(gridGeo(range(FLC, FT(3.76 + CKX) - 0.05 - CKY, 12), [-1, 1], (y, v) => [3.76, y, v * Math.max(0.02, halfW(3.76 + CKX, y + CKY) - 0.04)]), c.m(0x6b737b, { metal: 0.1, rough: 0.8 }), null, 'Cockpit rear wall with door');
  c.g.position.x = CKX; c.g.position.y = CKY;
})();

c = comp({
  id: 'kabine', label: false, name: 'Cabin', short: 'Cabin', cat: 'Cabin and cockpit', ata: '25', color: 0x3c5a8a, recv: false, anchor: [12.0, 0.2, 0.6],
  text: 'In the standard layout the cabin offers 78 to 82 seats, four per row (2 + 2) with a centre aisle, up to 90 seats in high-density seating. Above the seats are overhead bins, at the front and rear galley and lavatory. Passengers board via the stairs in the forward and aft left doors. Because the wing is on top, all window seats have a clear view downwards, except behind the propellers.',
  facts: [['Seats', '78 to 82 (max. 90), 2 + 2'], ['Seat pitch', 'approx. 30 inches (76 cm)'], ['Overhead bins', 'approx. 4.05 m³'], ['Emergency exits', 'Doors forward and aft, emergency exits']],
  parts: ['Seats', 'Overhead bins', 'Cabin floor', 'Galley', 'Toilette']
});
(function () {
  const seats = [], mS = c.m(0xffffff, { metal: 0.05, rough: 0.8, vc: true }), mF = c.m(0x4a5560, { metal: 0.05, rough: 0.95 }), mB = c.m(0xe9e7e2, { metal: 0.05, rough: 0.7 });
  c.add(gridGeo(stepsBy(4.08, 23.0, 0.5), [-1, 1], (x, v) => [x, FLOOR, v * (halfW(x, FLOOR) - 0.02)]), mF, null, 'Cabin floor');
  const seat = (x, z) => [tint(rbox(0.46, 0.10, 0.44, 0.04, x, FLOOR + 0.42, z), '#1e3a6e'), tint(rbox(0.10, 0.62, 0.44, 0.04, x + 0.23, FLOOR + 0.78, z), '#1e3a6e'), tint(rbox(0.06, 0.10, 0.40, 0.02, x + 0.24, FLOOR + 1.06, z), '#0868e2'), tint(box(0.36, 0.36, 0.05, x + 0.02, FLOOR + 0.2, z), '#3a3f45')];
  for (let i = 0; i < 20; i++) { const x = 6.02 + i * 0.775; [0.80, 0.33, -0.33, -0.80].forEach(z => seats.push(...seat(x, z))); }
  c.add(merge(seats), mS, null, 'Passenger seats');
  SIDES.forEach(side => {
    const g = gridGeo(stepsBy(5.8, 21.3, 0.5), range(0, 1, 5), (x, v) => { const y = lerp(0.72, 1.04, v), w = halfW(x, y) - 0.04; return [x, y, side * lerp(w - 0.05, w - 0.46 + v * 0.2, Math.sin(v * PI / 2) * 0.6 + 0.4)]; }, { flip: side < 0 });
    c.add(g, mB, null, 'Overhead bins');
  });
  c.add(rbox(0.6, 1.58, 0.50, 0.04, 22.58, FLOOR + 0.80, -0.52), mB, null, 'Galley');
  c.add(rbox(0.6, 1.58, 0.50, 0.04, 22.58, FLOOR + 0.80, 0.52), mB, null, 'Toilette');
})();
c = comp({
  id: 'fracht', label: false, name: 'Baggage compartments', short: 'Baggage', cat: 'Cabin and cockpit', ata: '25', color: 0xb98a4a, recv: false, anchor: [23.9, 0.0, 1.0],
  text: 'The Dash 8-400 has no underfloor cargo hold like a jet, because the cabin floor is low. Baggage and cargo go into a forward compartment behind the cockpit (door on the right) and a large aft compartment behind the cabin (door on the left), both in the pressure cabin.',
  facts: [['Volumen', 'up to approx. 11.6 m³'], ['Payload', 'up to approx. 1724 kg'], ['Position', 'forward right and aft left, in the pressurised fuselage']],
  parts: ['Forward baggage compartment', 'Aft baggage compartment', 'Cargo nets']
});
(function () {
  const m = c.m(0xb98a4a, { metal: 0, rough: 0.9, op: 0.45 });
  c.add(rbox(1.10, 1.40, 0.74, 0.05, 4.99, FLOOR + 0.74, -0.62), m, null, 'Forward baggage compartment');
  c.add(rbox(1.50, 1.20, 1.26, 0.08, 23.95, 0.32, 0), m, null, 'Aft baggage compartment');
})();
c = comp({
  id: 'tueren', name: 'Doors and stairs', short: 'Doors', cat: 'Cabin and cockpit', ata: '52', color: 0xc9d1d9, recv: true, cast: true, anchor: [4.4, 0.3, 1.5],
  text: 'The forward left door is the passenger door with built-in stairs: it hinges down about its lower edge, with the steps and handrails on the inside. Because the fuselage sits so low, it reaches almost to the apron. At the rear left is a second passenger door, opposite on the right the service door; both swing outwards and forwards. At the front right are the baggage door just behind the cockpit and behind it the emergency exit with a window, at the rear left the door of the large baggage compartment. All doors are part of the pressure cabin and are monitored for locking before take-off.',
  facts: [['Passenger doors', 'forward left with stairs, aft left'], ['Baggage doors', 'forward right, aft left'], ['Emergency exit', 'forward right'], ['Service door', 'aft right'], ['Sill height', 'approx. 1.2 m above the apron']],
  parts: DOORS.map(d => d.nm)
});
(function () {
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xc4c9ce, { metal: 0.1, rough: 0.8, side: T.BackSide }), mSt = c.m(0x4b5158, { metal: 0.4, rough: 0.6 }), mRail = c.m(0xd6dade, { metal: 0.85, rough: 0.25 }), mEdge = c.m(0xe2b21c, { metal: 0, rough: 0.7 });
  DOORS.forEach(d => {
    const side = d.side, xa = d.x - d.w / 2, xb = d.x + d.w / 2;
    const ts = range(tOf(d.x, d.y0, side), tOf(d.x, d.y1, side), 14);
    const g = gridGeo(stepsBy(xa, xb, 0.1), ts, (x, t) => fpt(x, t, 0.004), { flip: side < 0, uv: skinUV });
    let p;
    if (d.stair) {
      /* Treppentür: klappt um die Unterkante nach aussen-unten, bis die Oberkante knapp über dem Vorfeld liegt.
         Stufen und Handläufe werden in der offenen Lage konstruiert und in das Türgelenk zurückgedreht. */
      const B = fpt(d.x, ts[0], 0.004), Tp = fpt(d.x, ts[ts.length - 1], 0.004), A = V(xa, B[1], B[2]);
      p = pivot(c.g, A, V(xb, B[1], B[2]));
      c.add(g, mO, p.inner, d.nm); c.add(g, mI, p.inner, d.nm);
      const L = Math.hypot(Tp[1] - B[1], Tp[2] - B[2]), a0 = Math.atan2((Tp[2] - B[2]) * side, Tp[1] - B[1]);          // Länge der Tür, Neigung geschlossen (gegen die Senkrechte, nach aussen positiv)
      const drop = B[1] - (gyAt(d.x) + 0.10), a1 = PI / 2 + Math.asin(clamp(drop / L, 0, 1));                               // offen: Winkel gegen die Senkrechte
      const ang = (a1 - a0) * side, n = 5, parts = [], rails = [], edges = [];
      const open = f => V(d.x, B[1] + Math.cos(a1) * L * f, B[2] + side * Math.sin(a1) * L * f);                    // Punkt auf der offenen Tür, f = 0 Schwelle .. 1 Türoberkante
      for (let k = 1; k <= n; k++) { const q = open((k - 0.35) / (n + 0.4)); parts.push(box(d.w * 0.80, 0.03, 0.26, d.x, q.y + 0.07, q.z)); edges.push(box(d.w * 0.80, 0.032, 0.03, d.x, q.y + 0.07, q.z + side * 0.115)); }
      [xa + 0.05, xb - 0.05].forEach(xr => {
        const r0 = open(0.10).add(V(0, 0.85, 0)), r1 = open(0.92).add(V(0, 0.85, 0)); r0.x = r1.x = xr;
        rails.push(rod(r0, r1, 0.016, 8));
        [0.12, 0.50, 0.90].forEach(f => { const b = open(f); b.x = xr; const t = b.clone().add(V(0, 0.85, 0)); rails.push(rod(b, t, 0.013, 6)); });
      });
      const axv = V(1, 0, 0);
      [[merge(parts), mSt, 'Stair steps'], [merge(edges), mEdge, 'Step edge'], [merge(rails), mRail, 'Handrail']].forEach(q => c.add(unrot(q[0], A, axv, ang), q[1], p.inner, q[2]));
      ANIM.doors.push({ p, kind: 'stair', side, ang });
    } else {
      /* Schwenktür: um die vordere Kante nach aussen */
      const y0 = fpt(xa, ts[0], 0.004), y1 = fpt(xa, ts[ts.length - 1], 0.004);
      p = pivot(c.g, V(xa - 0.03, y0[1], y0[2] + side * 0.03), V(xa - 0.03, y1[1], y1[2] + side * 0.03));
      c.add(g, mO, p.inner, d.nm); c.add(g, mI, p.inner, d.nm);
      ANIM.doors.push({ p, kind: 'swing', side, ang: d.exit ? 0 : -side * (d.w > 1 ? 1.75 : 2.3) });   // der Notausstieg bleibt am Boden zu
    }
  });
})();
