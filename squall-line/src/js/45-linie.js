// Die Linie an ihrem Ort: Lebenslauf und Scherung auf das Volumen übertragen, Schnitt, Blitze, Radarbild am Boden, Strömung, Flugweg, Anzeigen auf Leinwand.
const ZC = -20000, CUT = -32200;                                                                         // Mitte der Linie im Bild (z), Lage des Schnitts ab Mitte
const VOL = volume({ kind: 'sq', y: SQ.BASE, h: 10400, ext: 0.022, p1: [0, 1, 420, 90], ls: 150, map: { t: MAPT }, box: [430, 13400], c: [0, ZC], halfX: 150000, halfZ: 108000 });
VOL.U.uO.value.set(0, 0, ZC); VOL.m.visible = true;
const LN = { x: 30000, L: SQ.life(3), key: '', shx: 1e9, tilt: 3000 };
const hNow = () => S.mode === 'line' ? S.h : 3, isCut = () => S.mode === 'line' && /side|wide/.test(S.view), frontX = (z, L) => LN.x + SQ.front(z - ZC, (L || LN.L).bow);
const radarOn = () => S.mode === 'line' && S.echo && !isCut() || S.mode === 'avoid' && S.view === 'map' || S.mode === 'passage' && S.view === 'map';
function setLine() {
  const L = LN.L = SQ.life(hNow()), U = VOL.U; LN.tilt = S.mode === 'line' ? SQ.SHEAR[S.shear].tilt : 3000; const weak = S.mode === 'line' && S.shear !== 'bal' ? 0.86 : 1;
  LN.x = S.mode === 'line' ? 30000 - L.bow * 0.6 : S.mode === 'avoid' ? 0 : SQ.at(S.t) - SQ.front(-ZC, L.bow);
  U.uO.value.x = LN.x; U.uP1.value.set(SQ.TOW + L.lead, L.H * weak, 420, 90); U.uP2.value.set(L.st, L.arc, L.rain, L.mx); U.uP3.value.set(L.bow, LN.tilt, smooth(L.lead, 1000, 7000), 0);
  U.uSec.value.set(isCut() ? 1 : 0, ZC + CUT, S.sec, 0); VOL.m.visible = !radarOn();
  const k = S.mode + L.h.toFixed(1) + S.shear; if (k !== LN.key || Math.abs(LN.x - LN.shx) > 2500) { LN.key = k; LN.shx = LN.x; shC.set(LN.x - 40000, ZC); const v = VOL.m.visible, c = U.uSec.value.x; VOL.m.visible = true; U.uSec.value.x = 0; bakeShadow(); U.uSec.value.x = c; VOL.m.visible = v; terrU.uSh.value.set(-shC.x, -shC.y, 1 / SHW, 1); }
  terrU.uCut.value = isCut() ? ZC + CUT : 1e7; CUTP.constant = terrU.uCut.value; ERDE.visible = isCut();
}
// Schnitt durch den Boden
const ERDE = (() => { const n = 260, P = [], C = [], I = [], z = ZC + CUT; for (let i = 0; i <= n; i++) { const x = -260000 + 520000 * i / n, y = groundY(x, z); [[y + 4, 0.42, 0.34, 0.25], [y - 700, 0.33, 0.26, 0.19], [-60000, 0.20, 0.16, 0.13]].forEach(([h, a, b, c]) => { P.push(x, h, z); C.push(a, b, c); }); if (i < n) for (const k of [0, 1]) { const a = i * 3 + k; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); const m = mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), scene); m.visible = false; return m; })();
/* ---------- Blitze: eine Zelle leuchtet von innen ---------- */
const GL = { n: 1, k: 0, b: null }; const BOLT = tubes(2.2); overScene.add(BOLT); BOLT.visible = false;
function blitz(dt) {
  GL.n -= dt; if (GL.n < 0) { GL.n = (0.7 + 2.6 * Math.random()) / Math.max(0.3, LN.L.H); GL.k = 0.42; let z = 0, u = 0, i = 0; do { z = (Math.random() * 2 - 1) * 90000; u = 2500 + Math.random() * 7000; } while (SQ.tower(u, z, LN.L.mx) < 6000 && i++ < 40); if (isCut()) z = CUT - 2500; const x = frontX(z + ZC) - SQ.TOW - LN.L.lead - u; VOL.U.uGp.value.set(x, 3500 + 4500 * Math.random(), z + ZC);
    const near = Math.hypot(x - camera.position.x, z + ZC - camera.position.z) < 60000; GL.b = near && Math.random() < 0.6 && !isCut() && VOL.m.visible; if (GL.b) { const P = []; let a = x, c = z + ZC; for (let y = 2100; y > 440; y -= 110) { P.push(V(a, y, c)); a += (Math.random() - 0.5) * 210; c += (Math.random() - 0.5) * 210; } tubeGeo([{ p: P, c: '#f4f1ff', a: 0.95 }], BOLT.geometry); } }
  GL.k -= dt; const q = GL.k > 0 ? GL.k > 0.3 ? 1 : GL.k > 0.2 ? 0.12 : 0.75 : 0; VC.uGl.value = q; BOLT.visible = !!GL.b && q > 0.5;
}
/* ---------- Radarbild als Karte am Boden ---------- */
const RK = canvasTex(300, 400), RX0 = -130000, RXW = 175000, RZW = 220000, vnz = (x, z) => 2.4 * Math.sin(x / 5100 + 1.3 * Math.sin(z / 7300)) + 2.2 * Math.sin(z / 4300 + 1.1 * Math.sin(x / 6100 + 1)) + 1.3 * Math.sin((x + z) / 2300);
const echoAt = (x, z, L) => { const s = SQ.front(z, L.bow) - x, d = SQ.column(s, z, L); return d > 6 ? d + vnz(x, z) : d; };          // x, z ab Mitte der Linie
const RPL = mesh(new T.PlaneGeometry(RXW, RZW), new T.MeshBasicMaterial({ map: RK.t, transparent: true, opacity: 0.86, depthTest: false, depthWrite: false }), overScene, null, [-Math.PI / 2, 0, 0]); RPL.renderOrder = -3; let rkK = '';
RK.t.magFilter = T.NearestFilter;
function radarMap() { RPL.visible = radarOn(); if (!RPL.visible) return; RPL.position.set(LN.x + RX0 + RXW / 2, 700, ZC); const k = LN.L.h.toFixed(1); if (k === rkK) return; rkK = k; const { c, g } = RK; g.clearRect(0, 0, c.width, c.height); for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const q = SQ.COL(echoAt(RX0 + (i + 0.5) / c.width * RXW, (j + 0.5) / c.height * RZW - RZW / 2, LN.L)); if (q) { g.fillStyle = q; g.fillRect(i, j, 1, 1); } } RK.t.needsUpdate = true; }

/* ---------- Strömung im Schnitt ---------- */
const FLOW = { in: { c: '#ff7a2f' }, rij: { c: '#2f8bff' }, cold: { c: '#8f6bff' } }; let flK = '';
for (const k in FLOW) { FLOW[k].m = flowTubes(4.5, 0.9); FLOW[k].m.material.depthTest = false; FLOW[k].m.material.uniforms.uB.value = 0.45; overScene.add(FLOW[k].m); }
function strom() {
  const on = isCut(); for (const k in FLOW) FLOW[k].m.visible = on && (S.flow === 'all' || S.flow === k); if (!on || !S.flow) return; const key = LN.L.h.toFixed(1) + S.shear + LN.x; if (key === flK) return; flK = key;
  const x0 = frontX(ZC + CUT), ld = LN.L.lead, ti = y => LN.tilt * (y - SQ.BASE) / 10000, z = ZC + CUT + 150, pt = (s, y) => V(x0 - s, y, z), weg = (P, n) => new T.CatmullRomCurve3(P.map(p => pt(p[0], p[1])), false, 'centripetal').getPoints(n || 70), tw_ = (u, y) => [SQ.TOW + ld + u + ti(y), y], H = LN.L.H, hh = y => SQ.BASE + (y - SQ.BASE) * H;
  const mk = (L, m, d) => { const g = tubeGeo(L.map(l => ({ p: l, c: m.c, a: 0.95, dash: Math.max(2, Math.round(l.reduce((a, p, i) => i ? a + p.distanceTo(l[i - 1]) : 0, 0) / d)) })), m.m.geometry); m.m.geometry = g; };
  mk([[700, 0], [1250, 1], [1900, 2]].map(([y, k]) => weg([[-52000, y], [-20000, y], [-3500, y + 100], [600, y + 900], [3400 + ld * 0.8, y + 1500], tw_(3200 + k * 700, hh(5200 + k * 300)), tw_(4200 + k * 700, hh(8600)), ...(k === 0 ? [tw_(2500, hh(10600)), [-6000, hh(10950)], [-19000, hh(10850)]] : [tw_(8500 + k * 2500, hh(10300 + k * 250)), [32000 + ld, hh(9900 + k * 300)], [66000 + ld, hh(9300 + k * 400)]])])), FLOW.in, 9000);
  mk([5600, 6400, 7200].map((y, k) => weg([[112000, y], [70000, y - 700], [38000, y - 2300], [20000, 2600 + k * 350], [11000, 1400 + k * 260], [5000, 900 + k * 190], [1500, 750 + k * 120]])), FLOW.rij, 9000);
  mk([[8200, 4300, 1], [9400, 4000, -1], [7600, 3600, 1], [10400, 3300, -1]].map(([u, y, r]) => { const a = tw_(u, hh(y)); return weg(r > 0 ? [a, [a[0] - 300, 1900], [a[0] - 1400, 1000], [a[0] - 4200, 720], [900, 680]] : [a, [a[0] + 400, 1700], [a[0] + 2600, 950], [a[0] + 9000, 740], [a[0] + 24000, 690]], 50); }), FLOW.cold, 5000);
}
/* ---------- Flugweg ---------- */
const RWEG = tubes(4), RWEG2 = tubes(2.4); RWEG.material.depthTest = RWEG2.material.depthTest = false; overScene.add(RWEG, RWEG2); let rwK = '';
function weg() { const m = S.view === 'map'; RWEG.visible = S.mode === 'avoid' && m; RWEG2.visible = S.mode === 'avoid' && S.view === 'wide'; if (S.mode !== 'avoid' || rwK === S.rt) return; rwK = S.rt; const P = [...Array(161)].map((_, i) => { const q = SQ.fly(S.rt, i / 160); return V(q.x, q.y, q.z + ZC); }), c = SQ.ROUTES[S.rt].ok ? '#12a150' : '#e0364b'; tubeGeo([{ p: P, c }], RWEG.geometry); tubeGeo([{ p: P, c: '#ffffff', a: 0.8, dash: 90 }], RWEG2.geometry); }

/* ---------- Anzeigen auf Leinwand ---------- */
const hudC = $('#hudC'), hg = hudC.getContext('2d'), CSSV = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#667'; let hudK = '';
function hudCanvas(now) {
  const art = S.mode === 'avoid' ? 'nd' : S.mode === 'passage' ? 'baro' : S.mode === 'line' && S.syn ? 'syn' : ''; hudC.hidden = !art; if (!art) { hudK = ''; return; }
  const k = art + (art === 'nd' ? S.rt + Math.round(S.p * 4) + S.att : art === 'baro' ? Math.round(S.t * 4) + innerWidth : '') + matchMedia('(prefers-color-scheme:dark)').matches + document.documentElement.dataset.theme; if (k === hudK) return; hudK = k; const W = 480, H = art === 'baro' ? 330 : 400; if (hudC.width !== W || hudC.height !== H) { hudC.width = W; hudC.height = H; } hg.setTransform(1, 0, 0, 1, 0, 0); hg.clearRect(0, 0, W, H); ({ nd: navi, baro: spur, syn: wetterkarte })[art](hg, W, H);
}
// Bordradar: Bogen bis 160 NM, 90° breit; mit Dämpfung verschwindet, was hinter starkem Regen liegt
function navi(g, W, H) {
  g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); const q = SQ.fly(S.rt, S.p / 100), L = LN.L, R = 100 * SQ.NM, cx = W / 2, cy = H - 34, px = (H - 74) / R, st = 3000, NB = 76, B = 1.5;
  for (let b = 0; b < NB; b++) { const a = (b / (NB - 1) - 0.5) * B, h = q.hd + a, cs = Math.cos(h), sn = Math.sin(h), da = B / NB; let at = 0; for (let r = st; r < R; r += st) { let d = echoAt(q.x + cs * r, q.z + sn * r, L); if (S.att) { const v = d; d -= at; at += Math.max(0, v - 32) * 0.36; } const c = SQ.COL(d); if (!c) continue; g.strokeStyle = c; g.lineWidth = st * px + 1; g.beginPath(); g.arc(cx, cy, r * px, -Math.PI / 2 + a - da * 0.55, -Math.PI / 2 + a + da * 0.55); g.stroke(); } }
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.fillStyle = '#dfe7f2'; g.font = '600 17px Inter,sans-serif'; g.textAlign = 'left'; for (const n of [20, 40, 60, 80]) { g.setLineDash(n === 20 ? [] : [5, 6]); g.beginPath(); g.arc(cx, cy, n * SQ.NM * px, -Math.PI / 2 - 0.78, -Math.PI / 2 + 0.78); g.stroke(); g.fillText(n, cx + Math.sin(0.79) * n * SQ.NM * px + 3, cy - Math.cos(0.79) * n * SQ.NM * px + 6); } g.setLineDash([]);
  g.strokeStyle = '#ff63d8'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 80; i++) { const p = SQ.fly(S.rt, S.p / 100 + i / 80 * (1 - S.p / 100)), dx = p.x - q.x, dz = p.z - q.z, f = dx * Math.cos(q.hd) + dz * Math.sin(q.hd), l = -dx * Math.sin(q.hd) + dz * Math.cos(q.hd); g[i ? 'lineTo' : 'moveTo'](cx + l * px, cy - f * px); } g.save(); g.setLineDash([9, 6]); g.stroke(); g.restore();
  g.strokeStyle = '#ffe14a'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy - 16); g.lineTo(cx, cy + 16); g.moveTo(cx - 15, cy); g.lineTo(cx + 15, cy); g.moveTo(cx - 7, cy + 12); g.lineTo(cx + 7, cy + 12); g.stroke(); g.fillStyle = '#7fe3ff'; g.font = '700 17px Inter,sans-serif'; g.fillText('WX  100 NM', 12, 24); if (S.att) { g.fillStyle = '#ffc233'; g.fillText('ATTENUATED', 12, 46); }
}
// Druck, Wind und Temperatur am Platz über die Zeit
function spur(g, W, H) {
  const tx = CSSV('--ar-text'), mu = CSSV('--ar-muted'), bo = CSSV('--ar-border'), X = t => 44 + (t + 50) / 160 * (W - 56), ro = [['QNH', 'hPa', 1004, 1014, '#7c3aed', w => w.q], ['Wind', 'kt', 0, 65, '#e0364b', w => w.gust, w => w.mean], ['Temp.', '°C', 14, 32, '#e8780c', w => w.T, w => w.Td]], hh = (H - 26) / 3; g.lineJoin = 'round';
  ro.forEach((r, i) => { const y0 = 8 + i * hh, Y = v => y0 + hh - 14 - (v - r[2]) / (r[3] - r[2]) * (hh - 26); g.strokeStyle = bo; g.lineWidth = 1.5; g.strokeRect(44, y0, W - 56, hh - 10); for (const [f, lw] of [[r[6], 2], [r[5], 4]]) { if (!f) continue; g.globalAlpha = f === r[6] ? 0.5 : 1; g.strokeStyle = r[4]; g.lineWidth = lw; g.beginPath(); for (let t = -50; t <= 110; t += 0.5) g[t === -50 ? 'moveTo' : 'lineTo'](X(t), Y(f(SQ.wx(t)))); g.stroke(); g.globalAlpha = 1; } g.fillStyle = r[4]; g.font = '700 18px Inter,sans-serif'; g.textAlign = 'right'; g.fillText(r[0], W - 18, y0 + 20); g.fillStyle = mu; g.font = '500 14px Inter,sans-serif'; g.fillText(r[3], 40, y0 + 14); g.fillText(r[2], 40, y0 + hh - 12); });
  g.strokeStyle = tx; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(S.t), 6); g.lineTo(X(S.t), H - 28); g.stroke(); g.fillStyle = mu; g.textAlign = 'center'; for (const [t, n] of [[-43, '1000'], [17, '1100'], [77, '1200']]) g.fillText(n + ' UTC', X(t), H - 6);
}
// Bodenkarte: Tief mit Warm- und Kaltfront, die Böenlinie davor im Warmsektor
function wetterkarte(g, W, H) {
  g.fillStyle = '#eef3ee'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8b98a8'; g.lineWidth = 1.6; const lx = 185, ly = 95; for (let k = 1; k < 7; k++) { g.beginPath(); for (let a = 0; a <= 6.30; a += 0.1) { const r = k * 52, kn = Math.exp(-Math.pow(a - 1.75, 2) / 0.10) * 0.20 * r + Math.exp(-Math.pow(a - 0.42, 2) / 0.12) * 0.10 * r; g[a ? 'lineTo' : 'moveTo'](lx + Math.cos(a) * (r + kn) * 1.15, ly + Math.sin(a) * (r + kn)); } g.stroke(); }
  const bz = (a, b, c, u) => [0, 1].map(i => (1 - u) * (1 - u) * a[i] + 2 * u * (1 - u) * b[i] + u * u * c[i]), cf = [[lx, ly], [235, 210], [95, 372]], wf = [[lx, ly], [300, 105], [455, 215]], sq = [[285, 175], [300, 255], [215, 362]], path = q => { g.beginPath(); for (let u = 0; u <= 1.001; u += 0.05) g[u ? 'lineTo' : 'moveTo'](...bz(...q, u)); };
  const sy = (q, col, rund) => { path(q); g.strokeStyle = g.fillStyle = col; g.lineWidth = 4; g.stroke(); for (let u = 0.12; u < 1; u += 0.15) { const p = bz(...q, u), n = bz(...q, u + 0.02), a = Math.atan2(n[1] - p[1], n[0] - p[0]); g.save(); g.translate(...p); g.rotate(a); g.beginPath(); if (rund) g.arc(0, 0, 9, Math.PI, 0); else { g.moveTo(-10, 0); g.lineTo(0, -15); g.lineTo(10, 0); } g.fill(); g.restore(); } };
  sy(cf, '#1d5fd6', false); sy(wf, '#d8342c', true); path(sq); g.strokeStyle = '#111'; g.lineWidth = 5; g.setLineDash([26, 8, 4, 6, 4, 8]); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#c0231c'; g.font = '800 34px Inter,sans-serif'; g.textAlign = 'center'; g.fillText('L', lx - 22, ly + 4); g.font = '700 19px Inter,sans-serif'; g.fillStyle = '#b4540a'; g.fillText('Warm sector', 385, 300); g.fillStyle = '#1d5fd6'; g.fillText('Cold air', 62, 230); g.fillStyle = '#111'; g.textAlign = 'left'; g.fillText('Squall line', 252, 378); g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(268, 360); g.lineTo(262, 322); g.stroke();
}
