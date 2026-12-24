// Anzeigen: PFD, Triebwerke und Warnungen (EWD) des Airbus und eine Navigationsanzeige mit Gelände und beiden Wegen, im Cockpit und oben
// links als Vergrösserung. Dazu die Kurven im Wertefeld und in den Menüs.
const DC = { g: '#3ce46c', c: '#33d3ff', a: '#ff9d1e', r: '#ff3a33', m: '#ff55ee', w: '#f1f3f5' };
const insC = $('#insC'), insG = insC.getContext('2d'); insC.width = 512; insC.height = 512;
const oNow = () => (U ? U.o : FL.o);
function pfdOf(r) {
  const o = oNow(), w = DC.w, g = DC.g, c = DC.c, V2 = v2(o.w), eo = r.eng < 2, sr = U ? U.S[Math.max(0, U.S.length - 5)] : at(FL, Math.max(0, r.t - 1)), tr = (r.kt - sr.kt) * 10, tgt = r.ph === 'roll' ? V2 : eo ? (r.acc || r.conf < 0.5 ? vgd(o.w) : V2 + 10) : r.ft - ELEV > ACC_AE ? 250 : V2 + 15;
  return { pwr: 1, roll: r.bank * DEG, pitch: r.pitch, slip: 0, fd: 1, fdp: 0, fdr: 0, ias: Math.max(30, r.kt), iasT: Math.round(tgt), spdMan: false, vmax: r.gear > 0.05 ? 280 : r.conf > 1.1 ? 215 : r.conf > 0.1 ? 230 : 350, vls: r.conf > 1.1 ? V2 - 4 : r.conf > 0.1 ? V2 + 12 : vgd(o.w) - 18, trend: Math.abs(tr) > 2 ? tr : 0, mach: 0,
    alt: r.ft, altT: r.rt === 'eo' ? 10000 : 13000, altMan: false, gnd: r.ft - r.fl < 2500, vs: r.vs, hdg: r.trk, trk: r.trk, fma: [[[eo ? (r.rate === 'mct' ? 'THR MCT' : 'MAN TOGA') : r.rate === 'clb' ? 'THR CLB' : 'MAN TOGA', eo && r.rate !== 'mct' ? w : g]], [[r.ph === 'roll' || !r.acc && r.conf > 1.5 ? 'SRS' : 'CLB', g]], [[r.ph === 'roll' ? 'RWY' : U && U.c.bank !== null ? 'HDG' : 'NAV', g]], [], [['', w], ['1 FD 2', w], ['', w]]], std: false, ils: null };
}
const ewdOf = r => { const e = r.eng < 2, t = e ? Math.min(1, (r.t - (U ? U.ev.tf || r.t : FL.P.fail)) / 7) : 0, dead = lerp(r.n1, 0.14, t); return { pwr: 1, n1: [dead, r.n1], n2: [lerp(0.96, 0.2, t), 0.97], thr: r.rate === 'clb' ? 0.74 : 1, lim: r.rate === 'mct' ? ['MCT', '90.8%'] : r.rate === 'clb' ? ['CLB', '84.1%'] : ['TOGA', '95.6%'], fob: 6400, slat: Math.min(1, r.conf) * 18 / 27, flap: Math.max(0, r.conf - 1) * 10 / 35, conf: r.conf > 1.02 ? '1+F' : r.conf > 0.02 ? '1' : '0',
  memo: !e ? [['T.O INHIBIT', DC.m]] : [['ENG 1 FAIL', DC.a], [' ENG MODE SEL … IGN', DC.c], [' THR LEVER 1 … IDLE', DC.c], [' ENG MASTER 1 … OFF', DC.c], [r.gear > 0.1 ? 'LDG INHIBIT' : 'LAND ASAP', r.gear > 0.1 ? DC.m : DC.a]] }; };
/* ---------- Navigationsanzeige: Gelände nach Höhe, SID grün, Engine-Out-Weg gelb, Flugzeug unten in der Mitte ---------- */
const ndK = canvasTex(512, 512), TR_ = 84, ndT = (() => { const c = document.createElement('canvas'); c.width = c.height = TR_; const g = c.getContext('2d'); return { c, g, d: g.createImageData(TR_, TR_) }; })();
const thin = F => { const L = []; let l = null; for (const r of F.S) if (!l || Math.hypot(r.x - l.x, r.z - l.z) > 0.25) { L.push([r.x, r.z]); l = r; } return L; };
let ndSid = null, ndEo = null;
function drawNd(r) {
  if (!ndSid) { ndSid = thin(planOf('sid')); ndEo = thin(planOf('eo')); }
  const g = ndK.g, W = 512, R = 10 * NMK, k = 372 / R, cx = 256, cy = 420, d = dirT(r.trk), D = ndT.d.data; g.fillStyle = '#05070b'; g.fillRect(0, 0, W, W);
  for (let j = 0; j < TR_; j++) for (let i = 0; i < TR_; i++) { const px = ((i + 0.5) / TR_ * W - cx) / k, py = (cy - (j + 0.5) / TR_ * W) / k, x = r.x + d.x * py - d.z * px, z = r.z + d.z * py + d.x * px, dh = groundFt(x, z) - r.ft, q = (j * TR_ + i) * 4, dot = (i + j) % 2; let c = [0, 0, 0];
    if (dh > 0) c = dot ? [176, 26, 22] : [92, 12, 12]; else if (dh > -1000) c = dot ? [150, 116, 14] : [70, 54, 8]; else if (dh > -2000) c = dot ? [24, 96, 42] : [8, 36, 16]; D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; D[q + 3] = Math.hypot(px, py) * k > 378 ? 0 : 235; }
  ndT.g.putImageData(ndT.d, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(ndT.c, 0, 0, W, W); g.imageSmoothingEnabled = true;
  const P = (x, z) => { const a = x - r.x, b = z - r.z; return [cx + (-a * d.z + b * d.x) * k, cy - (a * d.x + b * d.z) * k]; };
  const ln = (L, c, dash) => { g.beginPath(); L.forEach((q, i) => { const p = P(...q); g[i ? 'lineTo' : 'moveTo'](...p); }); g.lineJoin = 'round'; g.setLineDash([]); g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 12; g.stroke(); g.strokeStyle = c; g.lineWidth = 6; g.setLineDash(dash); g.stroke(); g.setLineDash([]); };
  g.save(); g.beginPath(); g.arc(cx, cy, 378, 0, TAU); g.clip(); const eo = r.eng < 2 && r.rt === 'eo'; ln(eo ? ndSid : ndEo, eo ? '#8f9aa8' : '#ffd21f', [14, 10]); ln(eo ? ndEo : ndSid, '#37e36a', []);
  { const p = P(DEV.x, DEV.z); g.strokeStyle = '#d9a8ff'; g.lineWidth = 4; g.strokeRect(p[0] - 8, p[1] - 8, 16, 16); } { const a = P(0, 0), b = P(RWY.d.x * RWY.km, RWY.d.z * RWY.km); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore();
  g.strokeStyle = '#e8edf2'; g.fillStyle = '#e8edf2'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, 378, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); g.setLineDash([8, 10]); g.beginPath(); g.arc(cx, cy, 186, Math.PI, TAU); g.stroke(); g.setLineDash([]);
  g.font = '600 22px "Barlow Condensed", Arial, sans-serif'; g.textAlign = 'center'; for (let h = 0; h < 360; h += 10) { const a = w180(h - r.trk); if (Math.abs(a) > 62) continue; const s = Math.sin(a * DEG), c = Math.cos(a * DEG), l = h % 30 ? 8 : 15; g.beginPath(); g.moveTo(cx + s * 378, cy - c * 378); g.lineTo(cx + s * (378 + l), cy - c * (378 + l)); g.stroke(); if (h % 30 === 0) g.fillText(h / 10, cx + s * 404, cy - c * 404 + 8); }
  g.fillStyle = '#ffd21f'; g.fillRect(cx - 3, 30, 6, 26); g.strokeStyle = '#ffd21f'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy - 24); g.lineTo(cx, cy + 26); g.moveTo(cx - 28, cy - 2); g.lineTo(cx + 28, cy - 2); g.moveTo(cx - 11, cy + 20); g.lineTo(cx + 11, cy + 20); g.stroke(); g.lineCap = 'butt';
  g.textAlign = 'left'; g.font = '700 26px "Barlow Condensed", Arial, sans-serif'; const tx = (t, x, y, c) => { g.lineWidth = 6; g.strokeStyle = '#05070b'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }; tx('GS ' + Math.round(r.gs), 12, 32, '#3ce46c'); tx('5', cx - 210, cy - 6, '#33d3ff'); g.textAlign = 'right'; tx('TERR 10 NM', 500, 32, '#33d3ff'); if (r.eng < 2) tx(r.rt === 'eo' ? 'ENG OUT' : 'SID', 500, 62, r.rt === 'eo' ? '#ffd21f' : '#3ce46c');
}
let scrT = -1e9, ewT = -1e9, scrK = '';
function drawScreens(now, force) {
  if (!force && now - scrT < 80 && now > scrT) return; scrT = now; const r = S.ac, slow = force || now - ewT > 240 || now < ewT, want = S.inst, D = AK.DU, off = { pwr: 0 };
  const k = want + (inside ? 1 : 0), ch = k !== scrK; scrK = k; if (want === 'pfd' || inside) { const ps = pfdOf(r); AK.drawPFD(D.pfd[0], ps); if (inside && slow) { AK.drawPFD(D.pfd[1], ps); AK.drawISIS(D.isis, ps); } }
  if (slow || ch) { if (want === 'nd' || inside) { drawNd(r); if (inside) for (const s of D.nd) { s.x.save(); s.x.setTransform(1, 0, 0, 1, 0, 0); s.x.drawImage(ndK.c, 0, 0, s.cv.width, s.cv.height); s.x.restore(); s.t.needsUpdate = true; } } }
  if ((slow || ch) && (want === 'ewd' || inside)) { AK.drawEWD(D.ewd, ewdOf(r)); if (inside) AK.drawSD(D.sd, off); } if (slow) ewT = now;
  const s = want === 'ewd' ? D.ewd.cv : want === 'nd' ? ndK.c : D.pfd[0].cv; if (want !== 'none') insG.drawImage(s, 0, 0, 512, 512);
}
function liveCockpit(r) { const C_ = AK.COCKPIT, l = r.rate === 'clb' ? 0.74 : r.rate === 'mct' ? 0.86 : 1; C_.thr.forEach((g, i) => { g.rotation.z = -0.30 + (r.eng < 2 && i === 0 && r.gear < 0.02 ? 0 : l) * 0.65; }); if (C_.flap) C_.flap.rotation.z = 0.28 - (r.conf > 0.5 ? 1 : 0) * 0.14; (AK.mov.gearLever || []).forEach(g => { g.position.y = r.gear > 0.95 ? -0.045 : 0.045; }); }
let instK = '';
// In Übersicht, Karte und Seite stört die Karte des Flugzeugs; dort bleibt sie weg, eine vom Text verlangte Anzeige nur in der Übersicht
const instOn = () => S.inst !== 'none' && !S.quiz && !(S.view === 'over' || S.view === 'top' || (S.view === 'side' && S.inst === 'nd'));
function drawInst() { const show = instOn(); if (String(show) !== instK) { instK = String(show); $('#inst').hidden = !show; } }

/* ---------- Kurven ---------- */
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function chartBase(id, W_, H_) { const c = $(id); if (!c || !c.offsetParent) return null; if (c.width !== W_ * 2) { c.width = W_ * 2; c.height = H_ * 2; } const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W_, H_); g.font = '600 11px Inter, system-ui, sans-serif'; return g; }
// Höhenprofil über der Bahnstrecke: höchstes Gelände in der Zone, Brutto- und Netto-Flugweg, Vergleich
function drawProfile(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g || !FL) return; const F = U || FL, N = F.S, DM = Math.max(...N.map(r => r.D)), xm = Math.max(18, Math.min(U ? 1e9 : 64, DM)), top = Math.max(...N.map(r => r.ft)), hm = clamp(Math.ceil(top / 1000 + 0.5) * 1000, 4000, 10000), X0 = 34, X1 = W_ - 6, Y0 = H_ - 18, Y1 = 14, X = d => X0 + d / xm * (X1 - X0), YY = h => Y0 - (Math.min(h, hm) - 1500) / (hm - 1500) * (Y0 - Y1), m = css('--ar-muted');
  g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; for (let h = 2000; h <= hm; h += hm > 6000 ? 2000 : 1000) { g.beginPath(); g.moveTo(X0, YY(h)); g.lineTo(X1, YY(h)); g.stroke(); g.fillText(h / 1000 + 'k', X0 - 4, YY(h) + 4); }
  g.textAlign = 'center'; const st = xm > 40 ? 10 : 5; for (let q = st; q * NMK < xm; q += st) g.fillText(q + (q === st ? ' NM' : ''), Math.min(X(q * NMK), X1 - 10), H_ - 4); g.textAlign = 'left'; g.fillText('ft', 4, 11);
  const L = F.C && F.C.L || []; g.beginPath(); g.moveTo(X(0), Y0); let lx = 0; const every = Math.max(1, Math.floor(N.length / 400)); if (L.length && !U) { for (const r of N) if (r.D < L[0].D) { g.lineTo(X(r.D), YY(r.fl)); lx = r.D; } for (const q of L) { g.lineTo(X(q.D), YY(q.ob)); lx = q.D; } } else for (let i = 0; i < N.length; i += every) { g.lineTo(X(N[i].D), YY(N[i].fl)); lx = N[i].D; } g.lineTo(X(lx), Y0); g.closePath(); g.fillStyle = '#8b7355'; g.globalAlpha = 0.75; g.fill(); g.globalAlpha = 1;
  const line = (R, k, c, wd, da) => { g.strokeStyle = c; g.lineWidth = wd; g.setLineDash(da || []); g.beginPath(); R.forEach((r, i) => g[i ? 'lineTo' : 'moveTo'](X(Math.min(r.D, xm)), YY(r[k]))); g.stroke(); g.setLineDash([]); }, th = R => R.filter((r, i) => i % every === 0 && r.D <= xm);
  if (FG && !U) line(th(FG.S), 'ft', CGO, 2); line(th(N), 'ft', COWN, 2.4); if (L.length && !U) line(L.filter(q => q.D <= xm), 'net', css('--ar-text'), 1.6, [4, 3]); const a = S.ac; g.fillStyle = COWN; g.beginPath(); g.arc(X(Math.min(a.D, xm)), YY(a.ft), 4.4, 0, TAU); g.fill(); g.lineWidth = 1;
}
// Grenzen der Startmasse als Balken; die kleinste zählt
const LIMN = [['field', 'Runway 2,000 m'], ['climb', 'Climb 2.4 %'], ['sid', 'Obstacles, SID'], ['eo', 'Obstacles, engine-out']];
function drawLimits(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g) return; const L = limits(FL.o), X0 = 6, X1 = W_ - 40, w0 = 50, X = w => X0 + (w - w0) / (97 - w0) * (X1 - X0), t = css('--ar-text'), m = css('--ar-muted'), rh = (H_ - 14) / 4;
  const x = X(FL.o.w); g.strokeStyle = COWN; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x, 2); g.lineTo(x, H_ - 12); g.stroke(); g.setLineDash([]); g.fillStyle = COWN; g.textAlign = 'center'; g.fillText('now ' + FL.o.w + ' t', x, H_ - 1); g.lineWidth = 1;
  LIMN.forEach(([k, n], i) => { const y = 4 + i * rh, v = L[k], low = k === 'sid' ? L.sid === L.viaSid : v === L.viaEo; g.fillStyle = k === 'sid' ? CSID : k === 'eo' ? CEO : m; g.globalAlpha = low ? 1 : 0.45; g.fillRect(X0, y + 14, Math.max(2, X(v) - X0), rh - 19); g.globalAlpha = 1; g.fillStyle = t; g.textAlign = 'left'; g.fillText(n, X0, y + 10); g.fillText((v >= 96.9 ? '> 97' : v <= 50.1 ? '< 50' : v.toFixed(0)) + ' t', X(v) + 5, y + 14 + (rh - 19) / 2 + 4); });
}
// Kurvenradius über der Fahrt für 15° und 25°, mit der Breite, die das Tal lässt
function drawRadius(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g) return; const o = FL.o, X0 = 26, X1 = W_ - 8, Y0 = H_ - 18, Y1 = 12, X = v => X0 + (v - 130) / 110 * (X1 - X0), YY = r => Y0 - r / 6 * (Y0 - Y1), m = css('--ar-muted'), t = css('--ar-text');
  g.fillStyle = CBAD; g.globalAlpha = 0.16; g.fillRect(X0, Y1, X1 - X0, YY(2.35) - Y1); g.globalAlpha = 1; g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; for (let r = 0; r <= 6; r += 2) { g.beginPath(); g.moveTo(X0, YY(r)); g.lineTo(X1, YY(r)); g.stroke(); g.fillText(r, X0 - 5, YY(r) + 4); } g.textAlign = 'center'; for (const v of [140, 160, 180, 200, 220]) g.fillText(v + (v === 220 ? ' kt' : ''), X(v), H_ - 4); g.textAlign = 'left'; g.fillText('km', 4, 10); g.fillStyle = t; g.fillText('too wide for the valley', X0 + 4, Y1 + 11);
  for (const [b, c] of [[15, '#3d97ff'], [25, COK]]) { g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); for (let v = 130; v <= 240; v += 5) g[v === 130 ? 'moveTo' : 'lineTo'](X(v), YY(Math.min(6, turnR(v, 5000, o.oat, b)))); g.stroke(); g.fillStyle = t; g.fillText(b + '°', X(134), YY(turnR(134, 5000, o.oat, b)) - 5); } g.lineWidth = 1; const a = S.ac, vt = FL.P.turn !== undefined ? at(FL, FL.P.turn).kt : a.kt; g.fillStyle = COWN; g.beginPath(); g.arc(X(clamp(vt, 130, 240)), YY(Math.min(6, turnR(vt, 5000, o.oat, o.bank))), 5, 0, TAU); g.fill();
}
// Steigwinkel mit einem und zwei Triebwerken über der Masse
function drawGrad(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g) return; const o = FL.o, X0 = 28, X1 = W_ - 8, Y0 = H_ - 18, Y1 = 12, X = w => X0 + (w - 58) / 39 * (X1 - X0), YY = p => Y0 - p / 30 * (Y0 - Y1), m = css('--ar-muted'), t = css('--ar-text'), f = (w, e) => 100 * grad(w, v2(w) + 10, 3000, o.oat, 2, 0, e, 0);
  g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; for (let p = 0; p <= 30; p += 10) { g.beginPath(); g.moveTo(X0, YY(p)); g.lineTo(X1, YY(p)); g.stroke(); g.fillText(p, X0 - 5, YY(p) + 4); } g.textAlign = 'center'; for (const w of [60, 70, 80, 90]) g.fillText(w + ' t', X(w), H_ - 4); g.textAlign = 'left'; g.fillText('%', 6, 10);
  for (const [e, c, n] of [[2, CTWO, 'both engines'], [1, COWN, 'one engine']]) { g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); for (let w = 58; w <= 97; w += 3) g[w === 58 ? 'moveTo' : 'lineTo'](X(w), YY(Math.min(30, f(w, e)))); g.stroke(); g.fillStyle = t; g.fillText(n, X(70), YY(f(70, e)) - 8); g.fillStyle = c; g.beginPath(); g.arc(X(o.w), YY(f(o.w, e)), 4.4, 0, TAU); g.fill(); }
  g.strokeStyle = CBAD; g.setLineDash([4, 3]); g.lineWidth = 1.4; g.beginPath(); g.moveTo(X0, YY(2.4)); g.lineTo(X1, YY(2.4)); g.stroke(); g.setLineDash([]); g.lineWidth = 1;
}
const CHART = { prof: drawProfile, lim: drawLimits, rad: drawRadius, grad: drawGrad }, CHN = { prof: 'Pink: aircraft, dashed: net path, brown: highest ground in the zone', lim: 'The lowest limit counts', rad: 'Turn radius over speed for two bank angles', grad: 'Climb gradient over mass. Red: the 2.4 % minimum' };
function drawHudChart() { const c = $('#hudC'), k = CHART[S.ch] && !S.quiz ? S.ch : ''; c.hidden = !k; setOut('#hudCap', k ? CHN[k] : ''); if (k) CHART[k]('#hudC', 236, 150); }
