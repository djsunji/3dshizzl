// Anzeigen: PFD, Navigationsanzeige und Triebwerke des Airbus im Cockpit (das PFD auch oben links als Vergrösserung), Kurven im Wertefeld und in den Menüs.
const DC = { g: '#3ce46c', c: '#33d3ff', a: '#ff9d1e', r: '#ff3a33', m: '#ff55ee', w: '#f1f3f5' };
const insC = $('#insC'), insG = insC.getContext('2d'); insC.width = 512; insC.height = 512;
function pfdOf(r) {
  const o = FL.o, w = DC.w, g = DC.g, V2 = v2(o.w), land = o.cs === 'land', eo = r.eng < 2, sr = at(FL, Math.max(0, r.t - 1)), tr = (r.kt - sr.kt) * 10, tgt = land ? vapp(o.w) : eo ? V2 : V2 + 10, air = r.ph === 'air';
  return { pwr: 1, roll: r.bank * DEG, pitch: r.pitch, slip: 0, fd: 1, fdp: 0, fdr: 0, ias: Math.max(30, r.kt), iasT: Math.round(tgt), spdMan: false, vmax: r.gear > 0.05 ? 280 : 215, vls: land ? vapp(o.w) - 5 : V2 - 4, trend: Math.abs(tr) > 2 ? tr : 0, mach: 0,
    alt: r.ft, altT: 20000, altMan: false, gnd: r.ft - r.fl < 2500, vs: r.vs, hdg: r.trk, trk: r.trk, fma: [[[land ? 'SPEED' : r.br ? '' : 'MAN TOGA', land ? g : w]], [[land ? 'G/S' : r.br ? '' : 'SRS', g]], [[land ? 'LOC' : air ? 'NAV' : r.br ? '' : 'RWY', g]], [], [['', w], ['1 FD 2', w], ['', w]]], std: false, ils: null };
}
const ewdOf = r => { const e = r.eng < 2, t = e ? Math.min(1, (r.t - (FL.P.fail || 0)) / 7) : 0; return { pwr: 1, n1: [lerp(r.n1, 0.14, t), r.n1], n2: [lerp(0.96, 0.2, t), 0.97], thr: 1, lim: ['TOGA', '95.6%'], fob: 6400, slat: Math.min(1, r.conf) * 18 / 27, flap: Math.max(0, r.conf - 1) * 10 / 35, conf: r.conf > 1.02 ? '1+F' : r.conf > 0.02 ? '1' : '0', memo: e ? [['ENG 1 FAIL', DC.a], [' THR LEVER 1 … IDLE', DC.c]] : [['T.O INHIBIT', DC.m]] }; };
/* ---------- Navigationsanzeige: Gelände nach Höhe, Piste, Flugzeug unten in der Mitte ---------- */
const ndK = canvasTex(512, 512), TR_ = 84, ndT = (() => { const c = document.createElement('canvas'); c.width = c.height = TR_; const g = c.getContext('2d'); return { c, g, d: g.createImageData(TR_, TR_) }; })();
function drawNd(r) {
  const g = ndK.g, W = 512, R = 10 * NMK, k = 372 / R, cx = 256, cy = 420, d = dirT(r.trk), D = ndT.d.data; g.fillStyle = '#05070b'; g.fillRect(0, 0, W, W);
  for (let j = 0; j < TR_; j++) for (let i = 0; i < TR_; i++) { const px = ((i + 0.5) / TR_ * W - cx) / k, py = (cy - (j + 0.5) / TR_ * W) / k, x = r.x + d.x * py - d.z * px, z = r.z + d.z * py + d.x * px, dh = groundFt(x, z) - r.ft, q = (j * TR_ + i) * 4, dot = (i + j) % 2; let c = [0, 0, 0];
    if (dh > 0) c = dot ? [176, 26, 22] : [92, 12, 12]; else if (dh > -500) c = dot ? [150, 116, 14] : [70, 54, 8]; else if (dh > -2000) c = dot ? [24, 96, 42] : [8, 36, 16]; D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; D[q + 3] = Math.hypot(px, py) * k > 378 ? 0 : 235; }
  ndT.g.putImageData(ndT.d, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(ndT.c, 0, 0, W, W); g.imageSmoothingEnabled = true;
  const P = (x, z) => { const a = x - r.x, b = z - r.z; return [cx + (-a * d.z + b * d.x) * k, cy - (a * d.x + b * d.z) * k]; };
  { const a = P(0, 0), b = P(RWY.d.x * RWY.km, RWY.d.z * RWY.km); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  g.strokeStyle = g.fillStyle = '#e8edf2'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, 378, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); g.setLineDash([8, 10]); g.beginPath(); g.arc(cx, cy, 186, Math.PI, TAU); g.stroke(); g.setLineDash([]);
  g.font = '600 22px "Barlow Condensed", Arial, sans-serif'; g.textAlign = 'center'; for (let h = 0; h < 360; h += 10) { const a = w180(h - r.trk); if (Math.abs(a) > 62) continue; const s = Math.sin(a * DEG), c = Math.cos(a * DEG), l = h % 30 ? 8 : 15; g.beginPath(); g.moveTo(cx + s * 378, cy - c * 378); g.lineTo(cx + s * (378 + l), cy - c * (378 + l)); g.stroke(); if (h % 30 === 0) g.fillText(h / 10, cx + s * 404, cy - c * 404 + 8); }
  g.strokeStyle = '#ffd21f'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx, cy - 24); g.lineTo(cx, cy + 26); g.moveTo(cx - 28, cy - 2); g.lineTo(cx + 28, cy - 2); g.moveTo(cx - 11, cy + 20); g.lineTo(cx + 11, cy + 20); g.stroke();
  g.textAlign = 'left'; g.font = '700 26px "Barlow Condensed", Arial, sans-serif'; g.fillStyle = '#3ce46c'; g.fillText('GS ' + Math.round(r.gs) + '  TAS ' + Math.round(r.tas), 12, 32); g.textAlign = 'right'; g.fillStyle = '#33d3ff'; g.fillText('TERR 10 NM', 500, 32);
}
let scrT = -1e9, ewT = -1e9;
function drawScreens(now, force) {
  if (S.sc !== 'field' || (!force && now - scrT < 80 && now > scrT)) return; scrT = now; const r = S.ac, slow = force || now - ewT > 240 || now < ewT, D = AK.DU; if (S.inst === 'none' && !inside) return;
  const ps = pfdOf(r); AK.drawPFD(D.pfd[0], ps); if (inside && slow) { AK.drawPFD(D.pfd[1], ps); AK.drawISIS(D.isis, ps); drawNd(r); for (const s of D.nd) { s.x.save(); s.x.setTransform(1, 0, 0, 1, 0, 0); s.x.drawImage(ndK.c, 0, 0, s.cv.width, s.cv.height); s.x.restore(); s.t.needsUpdate = true; } AK.drawEWD(D.ewd, ewdOf(r)); AK.drawSD(D.sd, { pwr: 0 }); } if (slow) ewT = now;
  if (S.inst !== 'none') insG.drawImage(D.pfd[0].cv, 0, 0, 512, 512);
}
function liveCockpit(r) { const C_ = AK.COCKPIT, l = r.n1 > 0.7 ? 1 : 0; C_.thr.forEach(g => { g.rotation.z = -0.30 + l * 0.65; }); if (C_.flap) C_.flap.rotation.z = 0.28 - (r.conf > 0.5 ? 1 : 0) * 0.14; (AK.mov.gearLever || []).forEach(g => { g.position.y = r.gear > 0.95 ? -0.045 : 0.045; }); }
const instOn = () => S.inst !== 'none' && !S.quiz && S.sc === 'field' && near();
let instK = '';
function drawInst() { const show = instOn(); if (String(show) !== instK) { instK = String(show); $('#inst').hidden = !show; } }

/* ---------- Kurven ---------- */
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888', gN = () => (FG ? CMPS[S.cmp][1] : ''), oN = () => (S.air === 'sea' ? 'Sea level air' : 'La Paz');
function chartBase(id, W_, H_) { const c = $(id); if (!c || !c.offsetParent) return null; if (c.width !== W_ * 2 || c.height !== H_ * 2) { c.width = W_ * 2; c.height = H_ * 2; } const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W_, H_); g.font = '600 11px Inter, system-ui, sans-serif'; g.lineWidth = 1; g.textAlign = 'left'; return g; }
// Balken: [Name, Wert, Farbe, Text], lim: [Wert, Text]
function bars(id, W_, H_, L, mx, lim) {
  const g = chartBase(id, W_, H_); if (!g) return; const t = css('--ar-text'), X1 = W_ - 6, bot = lim ? 15 : 2, rh = (H_ - bot) / L.length, X = v => 6 + clamp(v / mx, 0, 1) * (X1 - 6);
  L.forEach(([n, v, c, tx], i) => { const y = i * rh; g.fillStyle = css('--ar-border'); g.fillRect(6, y + 15, X1 - 6, rh - 20); g.fillStyle = c; g.fillRect(6, y + 15, Math.max(2, X(v) - 6), rh - 20); g.fillStyle = t; g.textAlign = 'left'; g.fillText(n, 6, y + 11); g.textAlign = 'right'; g.fillText(tx, X1, y + 11); });
  if (lim) { const x = X(lim[0]); g.strokeStyle = CBAD; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); L.forEach((_, i) => { g.moveTo(x, i * rh + 13); g.lineTo(x, i * rh + rh - 3); }); g.stroke(); g.setLineDash([]); g.fillStyle = CBAD; g.textAlign = x > W_ * 0.6 ? 'right' : 'center'; g.fillText(lim[1], Math.min(X1, x + (x > W_ * 0.6 ? 14 : 0)), H_ - 2); }
}
const LIMN = [['field', 'Runway length'], ['climb', 'Climb, one engine'], ['tyre', 'Tyre speed'], ['brake', 'Brakes'], ['struct', 'Structure']], BYN = { field: 'runway length', climb: 'climb on one engine', tyre: 'tyre speed', brake: 'brakes', struct: 'structure' };
const limO = () => (S.sc === 'ports' ? portCase(portOf().p, S.day, S.w) : FL.o);
function drawLimits(id, W_, H_) { const o = limO(), l = limits(o); bars(id, W_, H_, LIMN.map(([k, n]) => [n, l[k] - 40, k === l.by ? CAMB : '#8fa0b5', (l[k] > 96.9 && k !== 'struct' ? 'over 97' : l[k] <= 45.1 ? 'under 45' : Math.floor(l[k])) + ' t']), 58, [o.w - 40, 'now ' + o.w + ' t']); }
function drawRuns(id, W_, H_) { const ex = F => { const q = strecken(F.o); if (F.uLo && F.o.cs === 'go') q.lo = F.uLo * 1000; return q; }, a = ex(FL), L = [], add = (n, k) => { L.push([n + ', ' + oN(), a[k], COWN, R10(a[k]) + ' m']); if (FG) { const b = ex(FG); L.push([n + ', ' + gN().toLowerCase(), b[k], CGO, R10(b[k]) + ' m']); } }; add('Lift-off', 'lo'); add('Engine fails, go', 'eo'); if (!FG) add('Engine fails, stop', 'stop'); bars(id, W_, H_, L, 4400, [4000, 'runway end']); }
const spdOf = F => (F.o.cs === 'land' ? [vapp(F.o.w), at(F, F.P.thr).gs] : [at(F, F.P.lift || F.P.v1).kt, F.gsLo || at(F, F.P.v1).gs]);
function drawSpeeds(id, W_, H_) { const a = spdOf(FL), L = [['Indicated airspeed', a[0], '#8fa0b5', Math.round(a[0]) + ' kt'], ['Ground speed, ' + oN(), a[1], a[1] > TYRE ? CBAD : COWN, Math.round(a[1]) + ' kt']]; if (FG) { const b = spdOf(FG); L.push(['Ground speed, ' + gN().toLowerCase(), b[1], CGO, Math.round(b[1]) + ' kt']); } bars(id, W_, H_, L, 230, FL.o.cs === 'land' ? null : [TYRE, 'tyre limit 195 kt']); }
function drawBrakes(id, W_, H_) { const L = [[oN(), FL.E / 8e6, COWN, (FL.E / 8e6).toFixed(0) + ' MJ']]; if (FG) L.push([gN(), FG.E / 8e6, CGO, (FG.E / 8e6).toFixed(0) + ' MJ']); bars(id, W_, H_, L, 50, [BRK / 1e6, 'limit 42 MJ']); }
function drawDens(id, W_, H_) { const d = densAlt(ELEV, S.oat); bars(id, W_, H_, [['Airport', ELEV, '#8fa0b5', F0(ELEV) + ' ft'], ['Density altitude at ' + String(S.oat).replace('-', '−') + ' °C', d, CAMB, R100(d) + ' ft']], 18500); }
function drawTemp(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g) return; const o = FL.o, X0 = 30, X1 = W_ - 8, Y0 = H_ - 18, Y1 = 16, X = t => X0 + (t + 10) / 35 * (X1 - X0), YY = w => Y0 - (w - 56) / 20 * (Y0 - Y1), m = css('--ar-muted'), t = css('--ar-text');
  g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; for (const w of [60, 65, 70, 75]) { g.beginPath(); g.moveTo(X0, YY(w)); g.lineTo(X1, YY(w)); g.stroke(); g.fillText(w, X0 - 5, YY(w) + 4); } g.textAlign = 'center'; for (const q of [-10, 0, 10, 20]) g.fillText(String(q).replace('-', '−') + ' °C', X(q), H_ - 4); g.textAlign = 'left'; g.fillText('t allowed', 4, 10);
  g.strokeStyle = COWN; g.lineWidth = 2.6; g.beginPath(); for (let q = -10; q <= 25; q++) g[q === -10 ? 'moveTo' : 'lineTo'](X(q), YY(limits(Object.assign({}, o, { oat: q })).max)); g.stroke(); const v = limits(o).max; g.fillStyle = COWN; g.beginPath(); g.arc(X(clamp(o.oat, -10, 25)), YY(v), 5, 0, TAU); g.fill(); g.fillStyle = t; g.textAlign = o.oat > 8 ? 'right' : 'left'; g.fillText(Math.floor(v) + ' t', X(o.oat) + (o.oat > 8 ? -9 : 9), YY(v) + (o.oat > 8 ? 15 : -8));
}
// Nutzlast: Masse bis zur Grenze als Streifen, darunter die Sitze
function drawPay(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g) return; const p = payload(FL.o, S.dest), t = css('--ar-text'), X1 = W_ - 6, X = w => 6 + w / MTOM * (X1 - 6); let x = 0; const part = (w, c) => { g.fillStyle = c; g.fillRect(X(x), 16, X(x + w) - X(x), 18); x += w; };
  g.fillStyle = css('--ar-border'); g.fillRect(6, 16, X1 - 6, 18); part(OEW, '#8fa0b5'); part(p.fuel, CAMB); part(p.pay, COWN); g.fillStyle = t; g.fillText('empty 50', 8, 11); g.fillText('fuel ' + p.fuel.toFixed(0), X(OEW) - 14, 11); g.fillText('payload ' + p.pay.toFixed(0) + ' t', X(OEW + p.fuel) + 8, 11);
  const xl = X(p.max); g.strokeStyle = CBAD; g.lineWidth = 2; g.beginPath(); g.moveTo(xl, 13); g.lineTo(xl, 38); g.stroke(); const n = 25, dx = (X1 - 6) / n, y0 = 46, dy = (H_ - y0 - 2) / 8; for (let i = 0; i < SEATS; i++) { g.fillStyle = i < p.pax ? COWN : css('--ar-border'); g.fillRect(6 + (i % n) * dx, y0 + Math.floor(i / n) * dy, dx - 2, dy - 2.5); }
}
function drawTurn(id, W_, H_) { const r = (F, c, n) => { const a = F.P.turn === undefined ? at(F, F.end - 1) : at(F, F.P.turn + 4); return [n, turnR(210, rho(F.o, a.ft), 25), c, turnR(210, rho(F.o, a.ft), 25).toFixed(1) + ' km']; }; bars(id, W_, H_, [r(FL, COWN, 'Turn radius, ' + oN()), ...(FG ? [r(FG, CGO, 'Turn radius, ' + gN().toLowerCase())] : [])], 5.2); }
// Längsprofil der Piste, 16-fach überhöht, mit dem Flugzeug
function drawSlope(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g) return; const t = css('--ar-text'), X = u => 8 + u / 4 * (W_ - 16), YY = f => H_ - 26 - (f - RWY.ft10) / 204 * (H_ - 62), a = S.ac, u = clamp(along(a.x, a.z), 0, 4);
  g.fillStyle = '#a98f6d'; g.beginPath(); g.moveTo(X(0), H_ - 16); g.lineTo(X(0), YY(RWY.ft10)); g.lineTo(X(4), YY(RWY.ft28)); g.lineTo(X(4), H_ - 16); g.fill(); g.strokeStyle = CAMB; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0), YY(RWY.ft10)); g.lineTo(X(4), YY(RWY.ft28)); g.stroke();
  g.fillStyle = COWN; g.beginPath(); g.arc(X(u), YY(rwyFt(u)) - 6, 5, 0, TAU); g.fill(); g.fillStyle = t; g.fillText('62 m over 4,000 m', 8, 12); g.fillText('west 13,110 ft', 8, H_ - 3); g.textAlign = 'right'; g.fillText('east 13,314 ft', W_ - 8, H_ - 3);
}
const CHART = { slope: [drawSlope, 116, 'Height drawn 16 times larger. The picture shows the true slope.'], lim: [drawLimits, 172, 'Mass each limit allows. The lowest one (yellow) decides.'], run: [drawRuns, 150, 'Distances on the 4,000 m runway'], spd: [drawSpeeds, 128, ''], brk: [drawBrakes, 92, 'Energy in each of the eight brakes'], dens: [drawDens, 78, ''], temp: [drawTemp, 140, 'Highest take-off mass over temperature'], pay: [drawPay, 128, ''], turn: [drawTurn, 78, 'At 210 kt and 25° of bank'] };
const seatCap = () => { const p = payload(FL.o, S.dest); return `${p.pax} of ${SEATS} seats can be sold to ${DEST.find(d => d[0] === S.dest)[1]}`; };
function drawHudChart() { const c = $('#hudC'), k = CHART[S.ch] && !S.quiz ? S.ch : ''; c.hidden = !k; setOut('#hudCap', k ? (k === 'pay' ? seatCap() : CHART[k][2]) : ''); if (k) CHART[k][0]('#hudC', 236, CHART[k][1]); }
