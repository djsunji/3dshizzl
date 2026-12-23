// Die Anflugkarte: eigene Zeichnung (1000 × 1500 Einheiten) im Aufbau der üblichen Anflugkarten, alle Zahlen aus 05-rechnen.js.
// Das Fenster im Bild zeigt den ganzen Bogen oder den Ausschnitt eines Kartenzeichens. Ziehen, zoomen, antippen.
const KW = 1000, KH = 1500, PLAN = { x0: 0, y0: 300, x1: 1000, y1: 940, k: 20.5, cx: -3.1, cz: -10.6 };
const kx = x => 500 + (x - PLAN.cx) * PLAN.k, ky = z => 620 + (z - PLAN.cz) * PLAN.k;
const PF = { x0: 60, x1: 960, y0: 975, y1: 1112 }, px = s => PF.x0 + 40 + (13 - s) / 15.6 * 860, py = ft => PF.y1 - (ft - 1660) / (6200 - 1660) * (PF.y1 - PF.y0);
const N0 = v => String(Math.round(v)), hgt = v => `${N0(v)}' (${N0(v - PR.thr)}')`;
const FACE = '"Inter", system-ui, sans-serif';
const GSV = [90, 110, 130, 140, 150, 170], mmss = t => Math.floor(t / 60) + ':' + String(Math.round(t % 60)).padStart(2, '0');
const SHEET = (() => {
  const Q = COARSE ? 1.6 : 2, c = document.createElement('canvas'); c.width = KW * Q; c.height = KH * Q; const g = c.getContext('2d'); g.scale(Q, Q);
  const INK = '#10151d', T0 = (t, x, y, z, o) => { o = o || {}; g.font = `${o.w || 600} ${z}px ${FACE}`; g.textAlign = o.a || 'left'; g.textBaseline = 'middle'; if (o.halo) { g.lineJoin = 'round'; g.lineWidth = o.halo === true ? 5 : o.halo; g.strokeStyle = 'rgba(255,255,255,.94)'; g.strokeText(t, x, y); } g.fillStyle = o.c || INK; g.fillText(t, x, y); return g.measureText(t).width; };
  const L0 = (P, w, col, dash) => { g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.lineWidth = w; g.strokeStyle = col || INK; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); };
  const box = (x, y, w, h, lw) => { g.lineWidth = lw || 1.6; g.strokeStyle = INK; g.strokeRect(x, y, w, h); };
  const m = p => [kx(p.x), ky(p.z)], poly = (P, w, col, dash) => L0(P.map(m), w, col, dash);
  const arrow = (x, y, a, s, col) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(-s, s * 0.42); g.lineTo(-s, -s * 0.42); g.closePath(); g.fillStyle = col || INK; g.fill(); g.restore(); };
  function head() {
    g.fillStyle = '#fff'; g.fillRect(0, 0, KW, KH);
    T0('BERN-BELP', 16, 24, 31, { w: 800 }); T0('SWITZERLAND · training chart, invented procedure', 16, 51, 15, { c: '#4a5563' });
    T0('ILS or LOC RWY 14', 984, 24, 31, { w: 800, a: 'right' }); T0('11-1 · CAT A B C D', 984, 51, 16, { a: 'right', w: 700 });
    L0([[0, 66], [KW, 66]], 2.6);
    [['ATIS', '125.13'], ['BERN Approach', '127.33'], ['BERN Tower', '121.03'], ['Ground', '121.81']].forEach(([a, b], i) => { const x = 125 + i * 250; T0(a, x, 77, 13, { a: 'center', c: '#4a5563' }); T0(b, x, 95, 19, { a: 'center', w: 800 }); if (i) L0([[i * 250, 66], [i * 250, 108]], 1.4); });
    L0([[0, 108], [KW, 108]], 2.6);
    // Briefingstreifen
    const cols = [[0, 122, 'LOC', PR.id, PR.freq], [122, 250, 'Final', 'Apch Crs', CRS + '°'], [250, 415, 'GP intercept', 'D' + PR.fap.toFixed(1), hgt(PR.fapAlt)], [415, 575, 'ILS CAT C', 'DA(H)', hgt(MIN.C.da)], [575, 740, `Apt Elev ${PR.adElev}'`, '', `RWY 14 ${PR.thr}'`]];
    for (const [a, b, p, q, r] of cols) { const x = (a + b) / 2; T0(p, x, 124, 15, { a: 'center', c: p.startsWith('Apt') ? INK : '#4a5563', w: p.startsWith('Apt') ? 800 : 600 }); T0(q, x, 146, 17, { a: 'center', w: 800 }); T0(r, x, 172, a === 122 ? 28 : r.length > 9 ? 19 : 22, { a: 'center', w: 800 }); L0([[b, 108], [b, 192]], 1.4); }
    L0([[0, 192], [740, 192]], 1.6);
    T0('MISSED APCH', 10, 207, 15, { w: 800 }); T0(`Climb STRAIGHT AHEAD to ${PR.maTurn}', then LEFT turn direct NEBAR,`, 128, 207, 17.5, { w: 600 }); T0(`climbing to ${PR.maAlt}', and hold. No turn before the MAPt. MAX ${PR.maKt} KIAS in the turn.`, 10, 231, 17.5, { w: 600 });
    L0([[0, 247], [740, 247]], 1.6);
    T0(`1. DME required.   2. Missed approach climb gradient MIM ${PR.maGrad.toFixed(1)} %.`, 10, 262, 16.5); T0(`3. Trans alt 7000'.   4. Circling not authorised SW of RWY 14/32.`, 10, 284, 16.5);
    // MSA
    const X = 870, Y1 = 187, R = 67; g.beginPath(); g.arc(X, Y1, R, 0, TAU); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    for (const q of MSA) { const a = (q.a + VAR + 180) * DEG, u = [Math.sin(a), -Math.cos(a)]; L0([[X, Y1], [X + u[0] * R, Y1 + u[1] * R]], 1.8); const lx = X + u[0] * (R + 21), ly = Y1 + u[1] * (R + 11); arrow(X + u[0] * R * 0.42, Y1 + u[1] * R * 0.42, Math.atan2(-u[1], -u[0]), 12); T0(r3(q.a) + '°', lx, ly, 15, { a: 'center', w: 700 }); }
    MSA.forEach((q, i) => { const mid = (q.a + w360(q.b - q.a) / 2 + VAR + 180) * DEG, d = [0.56, 0.6, 0.62][i]; T0(N0(q.ft) + "'", X + Math.sin(mid) * R * d + [0, 6, -4][i], Y1 - Math.cos(mid) * R * d + [0, 0, 9][i], 16, { a: 'center', w: 800, halo: 4 }); });
    T0('MSA IBX DME 25 NM', X, 289, 14.5, { a: 'center', w: 700 }); L0([[740, 108], [740, 300]], 1.6); L0([[0, 300], [KW, 300]], 2.6);
  }
  function tri(x, y, s, fill) { g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.9, y + s * 0.65); g.lineTo(x - s * 0.9, y + s * 0.65); g.closePath(); g.fillStyle = fill ? INK : '#fff'; g.fill(); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke(); }
  function plan() {
    g.save(); g.beginPath(); g.rect(0, 300, KW, 640); g.clip();
    // Gelände: Stufen je 1,000 ft und Schummerung
    const w = 500, h = 320, b = document.createElement('canvas'); b.width = w; b.height = h; const q = b.getContext('2d'), I = q.createImageData(w, h), F = new Float32Array(w * h), BD = [[2000, [250, 250, 246]], [2500, [244, 238, 219]], [3000, [235, 221, 187]], [3500, [225, 201, 154]], [4000, [211, 179, 126]], [9999, [194, 155, 102]]];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) F[j * w + i] = gFt((i * 2 - 500) / PLAN.k + PLAN.cx, (300 + j * 2 - 620) / PLAN.k + PLAN.cz);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, f = F[k], c0 = BD.find(e => f < e[0])[1], sh = clamp(((F[Math.min(k + 1, w * h - 1)] - F[Math.max(0, k - 1)]) + (F[Math.min(k + w, w * h - 1)] - F[Math.max(0, k - w)])) / 260, -1, 1) * 16; for (let e = 0; e < 3; e++) I.data[k * 4 + e] = clamp(c0[e] - sh, 0, 255); I.data[k * 4 + 3] = 255; }
    q.putImageData(I, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 300, 1000, 640);
    // LOC: Feder
    const e0 = along(-0.95), f1 = along(13.2, -0.42), f2 = along(13.2, 0.42), f3 = along(12.7); g.beginPath(); [e0, f1, f3].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...m(p))); g.closePath(); g.fillStyle = 'rgba(40,90,170,.45)'; g.fill(); g.beginPath(); [e0, f2, f3].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...m(p))); g.closePath(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); poly([e0, f1, f3, f2, e0], 1.3, '#28508f');
    // Bogen und Radiale
    const A = ringP(12, PR.sorux + VAR, 320 - 360, 80); poly(A, 4.2); poly([at(1.4, PR.sorux + VAR), at(17, PR.sorux + VAR)], 1.4, INK, [9, 6]); poly([at(1.4, PR.lead + VAR), at(13.6, PR.lead + VAR)], 1.4, INK, [9, 6]);
    { const p = m(at(12, 5)); arrow(p[0], p[1], Math.PI + 0.06, 20); const t = m(at(12.9, 12)); T0(`D12 IBX Arc · ${PR.arcMin}'`, t[0] + 34, t[1], 19, { a: 'center', w: 800, halo: true }); }
    // Warteschleife
    { const hp = pathMaker(FIX.NEBAR.x, FIX.NEBAR.z, TRK); hp.turn(RT1, 180).straight(3 * NM).turn(RT1, 180).straight(3 * NM); poly(hp.P, 2.8); const a = hp.P[Math.floor(hp.P.length * 0.36)], e = m(a); arrow(e[0], e[1], (a.trk - 90) * DEG, 16); const o = m(along(15.1, 1.3)); T0('317°', m(along(12.1, 3.35))[0], m(along(12.1, 3.35))[1], 17, { a: 'center', w: 700, halo: true }); T0('137°', m(along(14.2, -0.75))[0], m(along(14.2, -0.75))[1], 17, { a: 'center', w: 700, halo: true }); T0(`MHA ${PR.hold}'`, o[0] + 5, o[1], 15.5, { a: 'center', w: 800, halo: true }); T0('1 min', o[0] + 5, o[1] + 18, 15, { a: 'center', halo: true }); }
    // Endanflug, Fehlanflug
    poly([along(12), along(PR.mapt)], 5.4); { const s = m(along(7)); arrow(s[0], s[1], (TRK - 90) * DEG, 24); const c = m(along(6.0, -1.3)); T0(CRS + '°', c[0], c[1], 27, { a: 'center', w: 800, halo: 6 }); }
    { const P = buildPath({ route: 'hold', app: 'ils', end: 'ga', dec: MIN.C.da, grad: PR.maGrad }), i = P.mark.ga; const L = P.P.slice(i).filter((_, k) => k % 4 === 0); poly(L, 3, INK, [13, 7]); const a = L[Math.floor(L.length * 0.53)], e = m(a); arrow(e[0], e[1], (a.trk - 90) * DEG, 18); }
    // Piste
    { const a = m(along(0.108)), b2 = m(along(-0.826)); L0([a, b2], 9); }
    // DME-Sender und Kasten
    { const p = m(at(0, 0)), x = p[0] + 92, y = p[1] + 52; g.fillStyle = '#fff'; g.fillRect(x, y, 170, 54); box(x, y, 170, 54, 2); T0('ILS DME', x + 85, y + 13, 14, { a: 'center' }); T0(`${CRS}° ${PR.freq} ${PR.id}`, x + 85, y + 36, 18, { a: 'center', w: 800 }); L0([[x, y + 20], [p[0] + 14, p[1] + 14]], 1.4); }
    // Punkte
    const f = (k, dx, dy, a, l1, l2, fill) => { const p = m(FIX[k]); tri(p[0], p[1], 11, fill); T0(l1, p[0] + dx, p[1] + dy, 20, { a, w: 800, halo: true }); if (l2) T0(l2, p[0] + dx, p[1] + dy + 20, 16.5, { a, w: 700, halo: true }); };
    f('SORUX', 12, 24, 'center', 'SORUX', `(IAF) ${PR.iaf}'`, true); { const p = m(at(7.6, 50)); T0('R-' + r3(PR.sorux), p[0] + 10, p[1] + 26, 16, { a: 'center', w: 700, halo: true }); }
    { const p = m(FIX.NEBAR); L0([[p[0] - 114, p[1] + 2], [p[0] - 12, p[1]]], 1.2); } f('NEBAR', -118, 2, 'right', 'NEBAR', '(IAF) (IF) D12.0', true); f('FAP', -20, 2, 'right', 'FAF D' + PR.fap.toFixed(1), '', false); f('SDF', -20, 10, 'right', 'D5.0', '', false);
    { const p = m(at(13.9, PR.lead + VAR)); T0('LR-' + PR.lead, p[0] + 30, p[1] - 6, 17, { a: 'center', w: 800, halo: true }); } { const p = m(FIX.MAPT); T0('M', p[0] - 18, p[1] + 8, 19, { a: 'center', w: 800, halo: true }); L0([[p[0] - 8, p[1] - 7], [p[0] + 8, p[1] + 7]], 3); }
    // Höhenpunkte
    SPOTS.forEach((s, i) => { const [x, y] = [kx(s.x), ky(s.z)]; if (i && (x < 40 || x > 960 || y < 330 || y > 925)) return; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fillStyle = INK; g.fill(); T0(N0(s.ft) + "'", x + (i ? 8 : 12), y - (i ? 9 : 14), i ? 15 : 19, { w: i ? 600 : 800, halo: 4 }); if (!i) { L0([[x + 38, y + 34], [x + 10, y + 9]], 5); arrow(x + 5, y + 4, -Math.PI * 0.77, 16); } });
    // Massstab und Nord
    { const n = NM * PLAN.k, x = 24, y = 922; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(12, 894, n * 5 + 60, 40); L0([[x, y], [x + 5 * n, y]], 3); for (let i = 0; i <= 5; i++) L0([[x + i * n, y - 6], [x + i * n, y + 3]], 2); T0('0', x, y - 16, 14, { a: 'center' }); T0('5 NM', x + 5 * n, y - 16, 14, { a: 'center' }); }
    { const x = 945, y = 862, a = VAR * DEG; L0([[x, y + 40], [x, y - 40]], 2.4); arrow(x, y - 48, -Math.PI / 2, 15); L0([[x, y + 40], [x + Math.sin(a) * 74, y + 40 - Math.cos(a) * 74]], 1.6, '#c2185b'); T0('VAR 3° E', x - 30, y + 56, 15, { w: 700, halo: true }); }
    g.restore(); L0([[0, 940], [KW, 940]], 2.6);
  }
  function profile() {
    const gy = py(1660); g.fillStyle = '#e9dfc6'; g.beginPath(); g.moveTo(px(13), gy + 8); for (let s = 13; s >= -2.6; s -= 0.1) { const p = along(s); g.lineTo(px(s), Math.min(gy, py(Math.max(1660, gFt(p.x, p.z))))); } g.lineTo(px(-2.6), gy + 8); g.fill(); L0([[px(13), gy], [px(-2.6), gy]], 1.6);
    const mk = (s, ft) => L0([[px(s), gy], [px(s), py(ft) + 2]], 1.3, INK, [5, 4]); mk(12, 4500); mk(8.8, 4500); mk(5, gpAlt(5)); mk(1, gpAlt(1) + 500);
    L0([[px(12.9), py(4500)], [px(PR.fap), py(4500)], [px(sDA), py(MIN.C.da)]], 4.4); L0([[px(sDA), py(MIN.C.da)], [px(0), gy - 3]], 1.8, INK, [5, 4]);
    // LOC mit Stufen
    L0([[px(PR.fap), py(4500)], [px(5.9), py(3000)], [px(5), py(3000)], [px(3.6), py(2250)], [px(1), py(2250)]], 1.8, '#28508f', [9, 5]);
    L0([[px(1), py(2250)], [px(0.1), py(2650)], [px(-1.6), py(3900)]], 2.6, INK, [11, 6]); arrow(px(-1.75), py(4010), -0.6, 16);
    T0('NEBAR', px(12), 958, 17, { a: 'center', w: 800 }); T0('D12.0', px(12), 976, 14.5, { a: 'center', w: 700 }); T0('FAF · D8.8', px(8.8), 958, 17, { a: 'center', w: 800 }); T0("4500'", px(10.5), py(4500) - 13, 19, { a: 'center', w: 800, halo: true }); T0(CRS + '°', px(10.5), py(4500) + 15, 17, { a: 'center', w: 700, halo: true });
    T0(`GP ${PR.gp.toFixed(1)}°`, px(6.9), py(gpAlt(6.9)) - 24, 19, { w: 800, halo: true }); T0('D5.0', px(5), 1000, 16, { a: 'center', w: 800, halo: true }); T0("3000'", px(5.55), py(3000) + 13, 16, { a: 'center', w: 800, halo: true, c: '#28508f' }); T0("MDA 2250'", px(2.6), py(2250) + 11, 15, { a: 'center', w: 800, halo: true, c: '#28508f' });
    T0('M', px(1), py(gpAlt(1) + 1150), 19, { a: 'center', w: 800, halo: true }); T0('D1.0', px(1), py(gpAlt(1) + 1750), 14.5, { a: 'center', w: 700, halo: true }); T0(`RDH ${PR.rdh}'`, px(-0.2), 1098, 15.5, { w: 700, halo: true }); T0(`RWY 14 ${PR.thr}'`, px(-2.5), 1124, 15, { a: 'right', w: 700 });
    T0("TA 7000'", 10, 1124, 15, { w: 700 });
    [[12, 8.8], [8.8, 5], [5, 1], [1, 0]].forEach(([a, b]) => T0((a - b).toFixed(1), (px(a) + px(b)) / 2, 1124, 15, { a: 'center', w: 700 }));
    L0([[0, 1136], [KW, 1136]], 2);
    // DME-Höhen-Tabelle
    T0('IBX DME', 14, 1147, 14, { w: 700 }); T0('Altitude (LOC)', 14, 1165, 14, { w: 700 }); [8, 7, 6, 5, 4, 3, 2].forEach((d, i) => { const x = 190 + i * 118; T0(d.toFixed(1), x, 1147, 16, { a: 'center', w: 700 }); T0(N0(Math.round(gpAlt(d) / 10) * 10) + "'", x, 1165, 17, { a: 'center', w: 800 }); L0([[x - 59, 1136], [x - 59, 1176]], 1.2); });
    L0([[0, 1176], [KW, 1176]], 2);
  }
  function tables() {
    T0('Gnd speed (kt)', 10, 1189, 14); T0(`GP ${PR.gp.toFixed(1)}°   ft/min`, 10, 1213, 14); T0(`FAF to MAPt ${(PR.fap - PR.mapt).toFixed(1)} NM`, 10, 1237, 14); GSV.forEach((v, i) => { const x = 206 + i * 76; L0([[x - 38, 1176], [x - 38, 1250]], 1.1); T0(v, x, 1189, 16, { a: 'center', w: 700 }); T0(Math.round(rod(v)), x, 1213, 16, { a: 'center', w: 700 }); T0(mmss(tMapt(v)), x, 1237, 16, { a: 'center', w: 700 }); }); L0([[0, 1201], [624, 1201]], 1); L0([[0, 1225], [624, 1225]], 1); L0([[624, 1176], [624, 1250]], 2);
    // Befeuerung
    { const x = 676; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x, 1184 + i * 5.2, 1.7, 0, TAU); g.fillStyle = INK; g.fill(); } for (let i = 0; i < 4; i++) L0([[x - 13 + i * 2.4, 1186 + i * 10], [x + 13 - i * 2.4, 1186 + i * 10]], 2.2); L0([[x - 9, 1232], [x + 9, 1232]], 3); T0('FALS 720 m', x + 26, 1192, 14, { w: 700 }); T0('HIRL', x + 26, 1211, 14, { w: 700 }); T0('PAPI 3.0°', x + 26, 1230, 14, { w: 700 }); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x - 38 + i * 7, 1242, 2.8, 0, TAU); g.fillStyle = i < 2 ? '#fff' : '#d32f2f'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); } }
    L0([[806, 1176], [806, 1250]], 1.6);
    // Fehlanflug in Bildern
    { L0([[822, 1236], [822, 1194]], 3); arrow(822, 1186, -Math.PI / 2, 13); T0(PR.maTurn + "'", 834, 1212, 15, { w: 800 }); g.beginPath(); g.arc(900, 1230, 13, -0.1, -Math.PI * 0.62, true); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); arrow(885, 1216, Math.PI * 0.95, 11); T0('LT', 899, 1232, 13, { a: 'center', w: 800 }); T0('NEBAR', 954, 1200, 15, { a: 'center', w: 800 }); L0([[924, 1218], [984, 1218]], 1.4); T0(PR.maAlt + "'", 954, 1234, 16, { a: 'center', w: 800 }); }
    L0([[0, 1250], [KW, 1250]], 2.6);
    // Minima
    const X = [0, 56, 380, 700, 1000]; T0('STRAIGHT-IN LANDING RWY 14', 378, 1263, 15, { a: 'center', w: 800 }); T0('CIRCLE-TO-LAND', 850, 1263, 15, { a: 'center', w: 800 }); T0('not SW of RWY', 850, 1282, 14, { a: 'center' }); L0([[0, 1274], [700, 1274]], 1.2);
    T0('ILS', 110, 1287, 17, { a: 'center', w: 800 }); T0('missed apch MIM 4.0 %', 250, 1287, 13.5, { a: 'center' }); T0('LOC (GP out)', 540, 1287, 17, { a: 'center', w: 800 }); L0([[0, 1300], [KW, 1300]], 1.4);
    const hd = (x, t) => T0(t, x, 1312, 13.5, { a: 'center', c: '#4a5563', w: 700 }); hd(28, 'CAT'); hd(118, 'DA(H)'); hd(222, 'RVR'); hd(324, 'ALS out'); hd(440, 'MDA(H)'); hd(548, 'RVR'); hd(646, 'ALS out'); hd(780, 'MDA(H)'); hd(940, 'VIS'); L0([[0, 1323], [KW, 1323]], 1.4);
    CATS.forEach((c, i) => { const y = 1340 + i * 35, q = MIN[c], v = (t, x, z) => T0(t, x, y, z || 17, { a: 'center', w: 700 }); T0(c, 28, y, 21, { a: 'center', w: 800 }); v(hgt(q.da), 118); v(q.r.full + 'm', 222); v(q.r.out + 'm', 324); v(hgt(q.mda), 440); v(q.m.full + 'm', 548); v(q.m.out + 'm', 646); v(hgt2(q.cda, q.cdh), 780); v(q.cv + 'm', 940); L0([[0, y + 17.5], [KW, y + 17.5]], 1); });
    for (const x of X.slice(1, 4)) L0([[x, x === 56 ? 1300 : x === 380 ? 1274 : 1250], [x, 1463]], x === 700 ? 2.2 : 1.6); for (const x of [180, 268, 500, 596, 866]) L0([[x, 1300], [x, 1463]], 0.9);
    T0('Training chart for ATPLReady. Invented procedure, frequencies and names. NOT FOR NAVIGATION.', 500, 1482, 16, { a: 'center', w: 700, c: '#b3261e' }); box(1.5, 1.5, KW - 3, KH - 3, 3);
  }
  const hgt2 = (a, h) => `${a}' (${h}')`;
  head(); plan(); profile(); tables();
  return c;
})();
