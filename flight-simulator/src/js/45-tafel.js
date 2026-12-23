// Wertekarte oben rechts: Sitz mit den Pfeilen der gespürten Kraft, Verlauf über die Zeit, Beine als Balken.
const hudCv = $('#hudCv'), hudCh = $('#hudCh'), hg = hudCv.getContext('2d'), cg = hudCh.getContext('2d');
const ink = () => isDark() ? { t: '#eaf1fb', m: '#8fa0bc', l: 'rgba(143,160,188,.35)', s: '#3b4c6b', f: '#22304a' } : { t: '#0e1b2c', m: '#5a6b80', l: 'rgba(90,107,128,.28)', s: '#aebccd', f: '#e6edf6' };
const arrow2 = (g, x, y, dx, dy, w, c) => { const L = Math.hypot(dx, dy), a = Math.atan2(dy, dx), h = Math.min(w * 3, L * 0.6); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.fillRect(0, -w / 2, L - h, w); g.beginPath(); g.moveTo(L, 0); g.lineTo(L - h, -w * 1.4); g.lineTo(L - h, w * 1.4); g.fill(); g.restore(); };
// Mensch im Sitz, Blick nach rechts; blau: im Flugzeug, rosa: im Simulator, beides im Rahmen des Sitzes
function drawSeat() {
  const g = hg, W = 480, H = 300, k = ink(); g.clearRect(0, 0, W, H); g.save(); g.translate(150, 20); g.lineCap = 'round'; g.lineJoin = 'round';
  const L = (c, w, p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  L(k.s, 20, [[32, 30], [44, 196], [128, 196]]); L(k.s, 10, [[84, 200], [84, 252]]); L(k.f, 44, [[72, 100], [74, 164]]); L(k.f, 32, [[78, 172], [150, 170], [158, 240], [180, 244]]); L(k.f, 18, [[76, 96], [96, 142], [146, 136]]); g.fillStyle = k.f; g.beginPath(); g.arc(80, 48, 27, 0, TAU); g.fill();
  const s = 11.6, a = FELT.ac, b = FELT.sim; arrow2(g, 74, 112, -a[0] * s, a[1] * s, 13, BLU); if (S.mode !== 'thresh' || true) arrow2(g, 74, 112, -b[0] * s, b[1] * s, 7, PNK); g.restore();
  g.font = '700 22px ' + FONT; g.textAlign = 'left'; g.textBaseline = 'middle'; if (S.mode !== 'thresh') { g.fillStyle = BLU; g.fillText('Aircraft', 346, 60); } g.fillStyle = PNK; g.fillText('Simulator', 346, 92); g.fillStyle = k.m; g.font = '500 20px ' + FONT; g.fillText('felt “down”', 346, 124);
}
function drawChart() {
  const g = cg, W = 480, H = 210, k = ink(), r = cur(), A = r.A, up = S.fl === 'steep' && S.mode === 'trick', T0 = Tend(), x0 = 44, x1 = 470, y0 = 34, y1 = 188, lim = up ? [0.8, 1.6] : S.fl === 'rto' || S.fl === 'landing' ? [-0.45, 0.35] : [-0.1, 0.4]; if (S.mode === 'tune') { lim[0] = -0.1; lim[1] = 0.4; }
  const X = t => x0 + (x1 - x0) * t / T0, Y = v => y1 - (clamp(v, lim[0], lim[1]) - lim[0]) / (lim[1] - lim[0]) * (y1 - y0); g.clearRect(0, 0, W, H); g.font = '600 19px ' + FONT; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = k.m; g.fillText(up ? 'Weight in g' : 'Push from the seat back in g', x0, 14);
  g.strokeStyle = k.l; g.lineWidth = 1.5; g.textAlign = 'right'; for (const v of up ? [1, 1.4] : lim[0] < -0.2 ? [-0.4, 0, 0.3] : [0, 0.3]) { g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); g.fillText(String(v).replace('-', '−'), x0 - 6, Y(v)); }
  const line = (L, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); for (let t = 0; t <= T0; t += 0.12) { const v = L(t) / R.G; t ? g.lineTo(X(t), Y(v)) : g.moveTo(X(t), Y(v)); } g.stroke(); g.setLineDash([]); };
  line(t => R.at(up ? A.fy : A.fx, t), BLU, 5); if (S.mode === 'tune' || S.mot) line(t => R.at(up ? r.fy : r.fx, t), PNK, 4); g.strokeStyle = k.t; g.lineWidth = 2; g.beginPath(); g.moveTo(X(S.t), y0 - 6); g.lineTo(X(S.t), y1 + 6); g.stroke();
}
function drawLegs() {
  const g = hg, W = 480, H = 300, k = ink(); g.clearRect(0, 0, W, H); g.font = '600 20px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  LEGU.forEach((u, i) => { const x = 34 + i * 73, e = Math.abs(u - 0.5) * 2, c = e > 0.985 ? '#f0384f' : e > 0.8 ? '#f5a51b' : '#19c37d'; g.fillStyle = k.f; g.fillRect(x, 24, 48, 210); g.fillStyle = c; g.fillRect(x, 24 + 210 * (1 - u), 48, 210 * u); g.strokeStyle = k.m; g.lineWidth = 1.5; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(x - 6, 129); g.lineTo(x + 54, 129); g.stroke(); g.setLineDash([]); g.fillStyle = k.t; g.fillText((R.LMIN + u * R.HEX.stroke).toFixed(1), x + 24, 256); });
  g.fillStyle = k.m; g.fillText('leg length in m', 240, 284);
}
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const g2 = v => (v / R.G).toFixed(2).replace('-', '−') + ' g';
function hudHtml() {
  const m = S.mode;
  if (m === 'trick') { const r = cur(), q = FELT.q; if (S.fl === 'steep' || S.fl === 'turn') return row('Bank, aircraft', Math.round(R.at(r.A.ph, S.t) / DEG) + '°') + row('Bank, cabin', Math.round(q[3] / DEG) + '°') + row('Weight, aircraft', (FELT.ac[1] / R.G).toFixed(2) + ' g', FELT.ac[1] > 1.2 * R.G) + row('Weight, cabin', (FELT.sim[1] / R.G).toFixed(2) + ' g'); return row('Push, aircraft', g2(FELT.ac[0])) + row('Push, cabin', g2(FELT.sim[0])) + row('Moved forward', q[0].toFixed(1).replace('-', '−') + ' m', 0, 1) + row('Cabin nose up', Math.round(q[4] / DEG).toString().replace('-', '−') + '°'); }
  if (m === 'tune') { ownRide(); const c = OWN.sc; return row('First push', Math.round(c.onset * 100) + ' %', c.onset < 0.17) + row('Steady push', Math.round(c.steady * 100) + ' %', c.steady < 0.8) + row('Tilt noticed', c.over > 0 ? c.over.toFixed(1) + ' s' : 'no', c.over > 0) + row('Legs at the stop', c.hits > 0 ? c.hits.toFixed(1) + ' s' : 'no', c.hits > 0); }
  if (m === 'thresh') return row('Tilt', Math.round(THR.a) + '°') + row('Tilt rate', Math.abs(THR.r).toFixed(1) + ' °/s', Math.abs(THR.r) > R.NOTICE) + row('Push from gravity', g2(FELT.sim[0])) + row('Pilot notices', Math.abs(THR.r) > R.NOTICE ? 'tilting' : 'nothing', Math.abs(THR.r) > R.NOTICE);
  if (m === 'axes') { const q = AX.q, d = v => Math.round(v / DEG).toString().replace('-', '−') + '°', c = v => (v * 100).toFixed(0).replace('-', '−') + ' cm'; return row('Forward', c(q[0]), 0, S.axis !== 'surge') + row('Up', c(q[1]), 0, S.axis !== 'heave') + row('Right', c(q[2]), 0, S.axis !== 'sway') + row('Roll', d(q[3]), 0, S.axis !== 'roll') + row('Pitch', d(q[4]), 0, S.axis !== 'pitch') + row('Yaw', d(q[5]), 0, S.axis !== 'yaw') + (AX.hit ? row('Leg', 'at the stop', 1) : ''); }
  if (m === 'level') { const L = R.LEVELS[S.lvl]; return row('Motion', L.dof === 6 ? '6 axes' : S.lvl === 'A' ? 'generic' : '3 axes') + row('Picture', L.fov[0] + '° × ' + L.fov[1] + '°') + row('Longest delay', L.delay + ' ms') + row('Vibration tests', L.vib ? 'yes' : 'no', 0, 1); }
  if (m === 'picture') { const e = S.coll ? 0 : Math.abs(R.screenError(0.56)); return row('Runway, captain', 'ahead') + row('Runway, first officer', e ? Math.round(e) + '° left' : 'ahead', e > 0) + row('Picture seems', S.coll ? 'far away' : '3 m away', !S.coll); }
  return '';
}
const TITLE = { trick: () => FL().nm, tune: () => 'Your setting', thresh: () => 'Slow tilt', axes: () => S.axis === 'own' ? 'Your sliders' : S.axis === 'all' ? 'All six axes' : S.axis[0].toUpperCase() + S.axis.slice(1), level: () => 'Level ' + S.lvl, picture: () => S.coll ? 'Mirror' : 'Ordinary screen' };
function drawHud() { const m = S.mode, c = clocked(); hudCv.hidden = !(c || m === 'thresh' || m === 'axes'); hudCh.hidden = !c; if (c || m === 'thresh') drawSeat(); if (m === 'axes') drawLegs(); if (c) drawChart(); }
