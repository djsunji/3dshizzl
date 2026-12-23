// Anzeigen oben links: Kreuzzeiger wie im Cockpit mit den Angaben der gewählten Anlage; darunter je nach Lektion Fehler je Satellit,
// Schutzgrenzen, Zeitschlitze des Datenfunks, Impulse des MLS oder der Vergleich der drei Systeme.
const insC = $('#insC'), insG = insC.getContext('2d'), auxC = $('#auxC'), auxG = auxC.getContext('2d');
for (const [c, w, h] of [[insC, 330, 168], [auxC, 330, 168]]) { c.width = w * 2; c.height = h * 2; c.getContext('2d').scale(2, 2); }
const RX = { gls: null, mls: null, ils: null }, CDI = { l: 0, v: 0 };
const ilsEnv = () => Object.assign({}, ILSR.ENV0, { snow: S.snow, ob: S.ob === 'none' ? null : Object.assign({ id: S.ob }, obPos(S.s)) });
// Nadel der gewählten Anlage: { flag, l, v, vflag, why }
function now1() {
  const a = S.ac, t = S.clk * 6;
  if (S.sys === 'gls') { const q = RX.gls = rxGls(envG(), APP(), a, t); return { flag: q.flag, vflag: q.flag, l: S.cor ? q.l : clampN(dev(APP(), rawPos(q, a)).l, -2.4, 2.4), v: q.flag ? 0 : S.cor ? q.v : dev(APP(), rawPos(q, a)).v, why: q.why }; }
  if (S.sys === 'mls') { const q = RX.mls = rxMls({}, a, { az: S.saz, el: S.sel }); if (S.scn === 'seg' || S.scn === 'curve') return { flag: false, vflag: false, l: 0, v: 0, why: '' }; return { flag: q.flag, vflag: q.vflag, l: q.l, v: q.v, why: q.why }; }
  const q = RX.ils = ILSR.rx(ilsEnv(), a); return { flag: q.loc.flag, vflag: q.gs.flag, l: q.loc.dots, v: q.gs.dots, why: '' };
}
const rawPos = (q, a) => { const e = q.G.raw || { e: 0, n: 0, u: 0 }; return { x: a.x + e.e / 1000, z: a.z - e.n / 1000, ft: a.ft + e.u / 0.3048 }; };
let ND = { flag: false, l: 0, v: 0 };
function receive(dt) { ND = now1(); const f = dt < 0 ? 1 : clamp(dt * 5, 0, 1); CDI.l += ((ND.flag ? 0 : ND.l) - CDI.l) * f; CDI.v += ((ND.vflag ? 0 : ND.v) - CDI.v) * f; }
const F2 = (g, px, w) => { g.font = `${w || 600} ${px}px Inter, system-ui, sans-serif`; };
function backdrop(g) { g.clearRect(0, 0, 330, 168); g.fillStyle = '#0b1119'; g.fillRect(0, 0, 330, 168); }
function flagBox(g, x, y, t) { g.fillStyle = '#e0263c'; g.beginPath(); g.roundRect(x - 17, y - 9, 34, 18, 4); g.fill(); g.fillStyle = '#fff'; F2(g, 11, 800); g.textAlign = 'center'; g.fillText(t, x, y + 4); }
const side = (v, d) => Math.abs(v).toFixed(d === undefined ? 1 : d) + '°' + (Math.abs(v) < 0.05 ? '' : v > 0 ? ' right' : ' left');
function insRows() {
  const a = S.ac, A = APP(), dm = d => d.toFixed(d < 10 ? 2 : 1) + ' NM';
  if (S.sys === 'gls') { const q = RX.gls; return ['GLS', COL.gb, [['Channel', String(chan(VDBF, A.rpds))], ['Ident', A.id], ['Distance', dm(Math.max(0, q.D.u) / NMK)], q.flag ? ['Status', q.why, 1] : ['Status', 'valid']]]; }
  if (S.sys === 'mls') { const q = RX.mls; return ['MLS', '#a78bfa', [['Channel', '540'], q.back ? ['Back az', side(q.bz)] : ['Azimuth', q.flag ? 'flag' : side(q.az), q.flag], ['Elevation', q.vflag ? (q.back ? 'none' : 'flag') : q.el.toFixed(2) + '°', q.vflag && !q.back], ['DME/P', S.dme ? q.dme.toFixed(2) + ' NM' : 'off', !S.dme]]]; }
  const q = RX.ils; return ['ILS', '#fbbf24', [['Frequency', '109.50'], ['Ident', 'I-WAL'], ['LOC DDM', Math.abs(q.loc.ddm).toFixed(3)], ['GP DDM', q.gs.flag ? 'flag' : Math.abs(q.gs.ddm).toFixed(3), q.gs.flag]]];
}
function drawIns() {
  const g = insG, cx = 84, cy = 84, d = 28; backdrop(g); g.fillStyle = '#141d29'; g.beginPath(); g.arc(cx, cy, 74, 0, TAU); g.fill(); g.strokeStyle = '#3a4a5e'; g.lineWidth = 1.5; g.stroke();
  g.strokeStyle = '#e8eef6'; g.lineWidth = 1.6; for (const k of [-2, -1, 1, 2]) { g.beginPath(); g.arc(cx + k * d, cy, 3.2, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy + k * d, 3.2, 0, TAU); g.stroke(); } g.beginPath(); g.arc(cx, cy, 6, 0, TAU); g.stroke();
  g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = '#ffffff'; const n = S.sys === 'ils' ? ['LOC', 'GS'] : S.sys === 'gls' ? ['LAT', 'VERT'] : ['AZ', 'EL'];
  if (!ND.flag) { const x = cx - CDI.l * d; g.beginPath(); g.moveTo(x, cy - 50); g.lineTo(x, cy + 50); g.stroke(); } else flagBox(g, cx - 34, cy - 38, n[0]);
  if (!ND.vflag) { const y = cy + CDI.v * d; g.beginPath(); g.moveTo(cx - 50, y); g.lineTo(cx + 50, y); g.stroke(); } else if (!(S.sys === 'mls' && RX.mls.back)) flagBox(g, cx + 34, cy + 38, n[1]);
  const [t, c, L] = insRows(); g.textAlign = 'left'; g.fillStyle = c; F2(g, 19, 800); g.fillText(t, 176, 33); L.forEach(([a, b, bad], i) => { const y = 62 + i * 27; g.textAlign = 'left'; F2(g, 12, 600); g.fillStyle = '#a9b8ca'; g.fillText(a, 176, y); g.textAlign = 'right'; g.fillStyle = bad ? '#ff7a85' : '#fff'; F2(g, b.length > 12 ? 11 : 14, 700); g.fillText(b, 318, y); });
}
const ttl = (g, a, b, c) => { g.textAlign = 'left'; F2(g, 11.5, 700); g.fillStyle = '#a9b8ca'; g.fillText(a, 12, 17); if (b) { g.textAlign = 'right'; g.fillStyle = c || '#fff'; g.fillText(b, 318, 17); } };
/* Fehler je Satellit: bernstein gemessen, grün was nach der Korrektur bleibt */
function drawErr() {
  const g = auxG, G = RX.gls.G, st = S.rays === 'sta'; backdrop(g); const p = st ? '' : S.cor ? 'position off ' + mag(G.cor).toFixed(1) + ' m' : 'position off ' + mag(G.raw).toFixed(1) + ' m'; ttl(g, st ? 'Range error in m' : 'Range error in m', p, S.cor ? '#4ade80' : COL.raw);
  const mx = S.bad >= 0 || S.iono === 'storm' ? 34 : 10, y0 = 142, k = 108 / mx; g.strokeStyle = '#2b394b'; g.lineWidth = 1; for (const v of [0, mx / 2]) { g.beginPath(); g.moveTo(12, y0 - v * k); g.lineTo(318, y0 - v * k); g.stroke(); }
  SATS.forEach((s, i) => { const x = 16 + i * 38, b = G.bars[i], off = S.off & (1 << i), out = !off && S.cor && S.bad === i; g.textAlign = 'center'; F2(g, 11, 700); g.fillStyle = off ? '#516072' : S.bad === i ? '#ff7a85' : '#cfd9e6'; g.fillText(s.n, x + 15, 158); if (off) return; const h = Math.min(108, Math.max(2, Math.abs(b.raw) * k)); g.fillStyle = S.bad === i ? COL.bad : COL.raw; g.globalAlpha = S.cor && !st ? 0.45 : 1; g.fillRect(x, y0 - h, 13, h); g.globalAlpha = 1; g.fillStyle = '#e8eef6'; F2(g, 10, 700); g.fillText(Math.abs(b.raw).toFixed(1), x + 7, y0 - h - 4); if (S.cor && !st) { if (out) { g.fillStyle = '#ff7a85'; g.fillText('out', x + 23, y0 - 5); } else { const q = Math.max(2, Math.abs(b.left) * k); g.fillStyle = '#22c55e'; g.fillRect(x + 16, y0 - q, 13, q); } } });
}
/* Schutzgrenzen gegen Alarmgrenzen */
function drawPl() {
  const g = auxG, q = RX.gls; backdrop(g); const bad = q.flag; ttl(g, 'How sure is the position?', bad ? 'not good enough' : 'good enough', bad ? '#ff7a85' : '#4ade80');
  const bar = (y, n, v, lim, mx, e) => { g.textAlign = 'left'; F2(g, 12, 700); g.fillStyle = '#cfd9e6'; g.fillText(n, 12, y); g.textAlign = 'right'; g.fillText(v > 90 ? 'none' : v.toFixed(1) + ' m', 318, y); const W = 306, X = u => 12 + W * clamp(u / mx, 0, 1); g.fillStyle = '#1e2937'; g.beginPath(); g.roundRect(12, y + 7, W, 17, 4); g.fill(); g.fillStyle = v > lim ? '#e0263c' : '#14b8a6'; g.beginPath(); g.roundRect(12, y + 7, Math.max(4, X(v) - 12), 17, 4); g.fill(); g.fillStyle = '#4ade80'; g.fillRect(X(e) - 1.5, y + 9, 3, 13); g.strokeStyle = '#ffd166'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(lim), y + 3); g.lineTo(X(lim), y + 28); g.stroke(); g.fillStyle = '#ffd166'; g.textAlign = X(lim) > 250 ? 'right' : 'center'; F2(g, 10.5, 700); g.fillText('limit ' + Math.round(lim) + ' m', X(lim) > 250 ? 318 : X(lim), y + 40); };
  bar(42, 'Vertical protection level', q.G.vpl, q.VAL, Math.max(16, q.VAL * 1.25), q.G.cor ? Math.abs(q.G.cor.u) : 0); bar(110, 'Lateral protection level', q.G.lpl, q.LAL, q.LAL * 1.25, q.G.cor ? Math.abs(q.G.cor.n) : 0);
}
/* VHF-Datenfunk: ein Rahmen von 0.5 s mit 8 Zeitschlitzen; die Station sendet hier in den Schlitzen C und G */
function drawVdb() {
  const g = auxG, off = jam() || stnOff(), u = (S.clk / 4) % 1; backdrop(g); ttl(g, 'One frame: 0.5 s, 8 slots', VDBF.toFixed(2) + ' MHz', COL.gb); const w = 38, x0 = 13;
  for (let i = 0; i < 8; i++) { const mine = i === 2 || i === 6, act = Math.floor(u * 8) === i; g.fillStyle = mine && !off ? (act ? '#2dd4bf' : '#0f766e') : '#1e2937'; g.beginPath(); g.roundRect(x0 + i * w, 30, w - 3, 40, 5); g.fill(); g.textAlign = 'center'; F2(g, 13, 800); g.fillStyle = mine && !off ? '#fff' : '#6b7c90'; g.fillText('ABCDEFGH'[i], x0 + i * w + 17, 55); } g.fillStyle = '#ffd166'; g.fillRect(x0 + u * 8 * w - 1, 26, 2.5, 48);
  const M = [['1', 'Corrections, every frame'], ['2', 'Station and integrity data'], ['4', 'Approach paths (FAS data)']]; M.forEach(([n, t], i) => { const y = 96 + i * 26, hot = !off && (i === 0 ? u > 0.25 && u < 0.375 : u > 0.75 && u < 0.875 && (Math.floor(S.clk / 4) % 2) + 1 === i); g.fillStyle = hot ? '#2dd4bf' : '#243244'; g.beginPath(); g.roundRect(13, y - 13, 22, 19, 5); g.fill(); g.textAlign = 'center'; F2(g, 12, 800); g.fillStyle = hot ? '#04211e' : '#dbe5f0'; g.fillText(n, 24, y + 1); g.textAlign = 'left'; F2(g, 12.5, 600); g.fillStyle = off ? '#6b7c90' : '#dbe5f0'; g.fillText(t, 44, y + 1); });
}
/* MLS: Empfang über der Zeit; der Abstand der beiden Impulse ist der Winkel */
const thJ = () => { const o = obNow(); return o ? -mlsAz(o) : null; };
function drawTof() {
  const g = auxG, k = SCN.k, s = SC[k], th = mlsTh(k, S.ac), t1 = tTo(k, th), t2 = tFro(k, th), X = t => 12 + 306 * t / s.all, y0 = 112, seen = SCN.T, gap = tGap(k, th), c = k === 'az' ? '#a78bfa' : k === 'el' ? '#f472b6' : '#38bdf8', done = seen > t2 + 100; backdrop(g); ttl(g, s.n + ' beam', (SCN.ph === 'pause' ? 'turning' : SCN.ph) || 'next', c);
  g.fillStyle = '#121b27'; g.fillRect(12, 40, 306, 72); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(X(s.one), 40, X(s.one + s.pause) - X(s.one), 72); const jt = k === 'az' ? thJ() : null;
  const curve = (hi, a) => { g.globalAlpha = a; g.beginPath(); for (let i = 0; i <= 306; i++) { const t = s.all * i / 306; if (t > hi) break; const b = beamAt(k, t); let v = b.on ? pulse(k, b.th - th) : 0; g[i ? 'lineTo' : 'moveTo'](12 + i, y0 - 58 * v); } g.strokeStyle = c; g.lineWidth = 2.2; g.stroke(); if (jt !== null) { g.beginPath(); for (let i = 0; i <= 306; i++) { const t = s.all * i / 306; if (t > hi) break; const b = beamAt(k, t); g[i ? 'lineTo' : 'moveTo'](12 + i, y0 - 26 * (b.on ? pulse(k, b.th - jt) : 0)); } g.strokeStyle = COL.bad; g.lineWidth = 1.8; g.stroke(); } g.globalAlpha = 1; };
  if (k === 'bz' && !(RX.mls && RX.mls.back)) { g.textAlign = 'center'; F2(g, 14, 700); g.fillStyle = '#a9b8ca'; g.fillText('not in the beam yet', 165, 82); return; }
  curve(1e9, 0.28); curve(seen, 1); g.fillStyle = '#ffd166'; g.fillRect(X(Math.min(seen, s.all)) - 1, 36, 2, 80);
  g.strokeStyle = done ? '#fff' : '#51647a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(t1), y0 + 6); g.lineTo(X(t1), y0 + 14); g.lineTo(X(t2), y0 + 14); g.lineTo(X(t2), y0 + 6); g.stroke(); g.textAlign = 'center'; F2(g, 10.5, 700); g.fillStyle = '#a9b8ca'; g.fillText('TO', X(t1), 34); g.fillText('FRO', X(t2), 34);
  g.textAlign = 'left'; F2(g, 15, 800); g.fillStyle = '#fff'; g.fillText((Math.round(gap / 5) * 5).toLocaleString('en-US') + ' µs', 12, 152); g.textAlign = 'right'; g.fillStyle = c; g.fillText(k === 'el' ? th.toFixed(1) + '° up' : Math.abs(th) < 0.05 ? 'on the centre line' : side(-th), 318, 152);
}
/* Vergleich: Kursfehler entlang des Anflugs (µA), ILS mit Störung, MLS und GLS ohne */
let bendK = '', bendL = [], bendMax = 0;
function drawCmp() {
  const g = auxG, E = ilsEnv(), k = [S.ob, S.s].join(); if (k !== bendK) { bendK = k; bendL = E.ob ? ILSR.bends(E, 'loc', 0.15, 8, 260) : [[0.15, 0], [8, 0]]; bendMax = bendL.reduce((m, q) => Math.max(m, Math.abs(q[1])), 0); } const mx = 20, X = km => 318 - km / 8 * 280, YY = v => 90 - v / mx * 50; backdrop(g); ttl(g, 'Course error in µA', 'limit CAT III', '#7ee2a8'); const lim = km => ILSR.uA(ILSR.bendLim('III', km));
  g.fillStyle = 'rgba(66,226,131,.16)'; g.beginPath(); for (let i = 0; i <= 60; i++) g[i ? 'lineTo' : 'moveTo'](X(i * 8 / 60), YY(Math.min(mx, lim(i * 8 / 60)))); for (let i = 60; i >= 0; i--) g.lineTo(X(i * 8 / 60), YY(-Math.min(mx, lim(i * 8 / 60)))); g.fill(); F2(g, 10, 600); g.fillStyle = '#a9b8ca'; g.textAlign = 'right'; for (const v of [-mx, 0, mx]) g.fillText(v, 32, YY(v) + 3.5);
  g.lineWidth = 1.8; g.strokeStyle = '#fbbf24'; g.beginPath(); bendL.forEach(([km, v], i) => g[i ? 'lineTo' : 'moveTo'](X(km), YY(clamp(v, -mx, mx)))); g.stroke(); g.strokeStyle = '#a78bfa'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0.15), YY(0)); g.lineTo(X(8), YY(0)); g.stroke(); g.strokeStyle = '#2dd4bf'; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(X(0.15), YY(0)); g.lineTo(X(8), YY(0)); g.stroke(); g.setLineDash([]);
  const km = S.ac.x - THR27.x; if (km > 0 && km < 8) { g.fillStyle = '#ff5fa2'; g.beginPath(); g.moveTo(X(km), 146); g.lineTo(X(km) - 5, 155); g.lineTo(X(km) + 5, 155); g.fill(); } g.textAlign = 'left'; F2(g, 11.5, 800); [['ILS', '#fbbf24', 44], ['MLS', '#a78bfa', 76], ['GLS', '#2dd4bf', 112]].forEach(([t, c, x]) => { g.fillStyle = c; g.fillText(t, x, 33); });
}
const auxNow = () => (S.quiz || S.aux === 'none' ? 'none' : (S.aux === 'err' || S.aux === 'pl' || S.aux === 'vdb') && S.sys !== 'gls' ? 'none' : S.aux === 'tof' && !scanning() ? 'none' : S.aux);
const auxOn = () => auxNow() !== 'none';
let instK = '';
function drawInst() {
  const f1 = $('#inst'), a = auxNow(), show = S.inst && !S.quiz && !(near(S.view) && a === 'none'), main = !near(S.view) && !(S.view === 'sky' && a !== 'none'), k = show + '|' + a + '|' + main; if (k !== instK) { instK = k; f1.hidden = !show; $('#auxF').hidden = a === 'none'; $('#insF').hidden = !main; }
  if (!show) return; if (main) drawIns(); if (a !== 'none') ({ err: drawErr, pl: drawPl, vdb: drawVdb, tof: drawTof, cmp: drawCmp })[a]();
}
