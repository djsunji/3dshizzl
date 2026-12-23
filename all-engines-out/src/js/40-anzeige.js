// Anzeigen: PFD, Triebwerke und Warnungen (EWD), Hydraulikseite (SD) des Airbus im Cockpit und oben links als Vergrösserung. Im Notstrom bleiben
// der linke PFD, der linke ND und der obere ECAM-Schirm an. Dazu die Kurven im Wertefeld und in den Menüs.
const DC = { g: '#3ce46c', c: '#33d3ff', a: '#ff9d1e', r: '#ff3a33', m: '#ff55ee', w: '#f1f3f5' };
const insC = $('#insC'), insG = insC.getContext('2d'); insC.width = 512; insC.height = 512;
function pfdOf(r) {
  const o = U ? U.o : FL.o, vl = vmin(o.w, r.conf) + 6, w = DC.w, g = DC.g, c = DC.c, tgt = r.on ? null : U ? vgd(o.w, r.ft) : r.gear > 0.3 ? vapp(o.w) : r.ft > 20000 && o.spd === 'std' ? 280 : vgd(o.w, r.ft), sr = U ? r : at(FL, Math.max(0, r.t - 1)), tr = (r.kt - sr.kt) * 10;
  return { pwr: 1, roll: r.bank * DEG, pitch: r.pitch, slip: 0, fd: r.on ? 1 : 0, fdp: 0, fdr: 0, ias: r.kt, iasT: tgt ? Math.round(tgt) : Math.round(r.kt), spdMan: false, vmax: r.gear > 0.05 ? 280 : r.conf > 0.1 ? 230 : 350, vls: vl, trend: Math.abs(tr) > 2 ? tr : 0, mach: r.ft > 25000 ? r.V / Math.sqrt(1.4 * 287.053 * isa(r.ft).T) : 0,
    alt: r.ft, altT: r.on ? Math.round(r.ft / 1000) * 1000 : 3000, altMan: true, gnd: r.ft - r.fl < 2500, vs: r.vs, hdg: r.trk, trk: r.trk, fma: r.on ? [[['MACH', g]], [[S.k === 'dep' ? 'CLB' : 'ALT CRZ', g]], [['NAV', g]], [], [['AP1', w], ['1 FD 2', w], ['A/THR', w]]] : [[], [], [], [], [['', w], ['', w], ['', c]]], std: r.ft > 6000, ils: null };
}
const ewdOf = r => { const o = U ? U.o : FL.o, fuel = o.fuel, e = r.on ? 0 : 1; return { pwr: 1, n1: [r.n1, r.n1], n2: [r.n2, r.n2], thr: r.on ? 0.74 : 0, lim: r.on ? ['CLB', '86.0%'] : null, fob: fuel ? 0 : 4800, slat: r.conf > 1 ? (18 + 4 * (r.conf - 1)) / 27 : r.conf * 18 / 27, flap: 0, conf: r.confT ? String(r.confT) : '0',
  memo: !e ? [] : r.gear > 0.05 ? [['ENG ALL ENG FAILURE', DC.r], [' APPR SPD … ' + vapp(o.w), DC.c], [' GRVTY GEAR EXTN', DC.c], [' FLAPS SLOW / LOCKED', DC.a]] : [['ENG ALL ENG FAILURE', DC.r], [' THR LEVERS … IDLE', DC.c], [' OPT SPD … ' + (r.ft > 20000 ? '280' : Math.round(vgd(o.w, r.ft))), DC.c], [r.rat > 0.9 ? 'EMER GEN' : 'EMER ELEC PWR', r.rat > 0.9 ? DC.g : DC.c], [fuel ? ' FUEL EXHAUSTED' : ' ENG RELIGHT', fuel ? DC.a : DC.c]] }; };
const sdOf = r => { const blue = r.on ? 3000 : r.rat > 0.9 ? (r.kt > 140 ? 2500 : 1200) : 800 + 1700 * r.rat, dead = r.on ? 3000 : Math.max(0, 3000 * Math.exp(-(r.t - (U ? -60 : FL.P.fo)) / 6)); return { pwr: 1, page: 'hyd', hyd: [dead, blue, dead], ptu: 0, rat: r.rat > 0.9 ? 1 : 0, eng: r.on ? [1, 1] : [0, 0], bluePump: r.on ? 1 : 0, yelec: 0, tat: Math.round(isa(r.ft).T - 273 + (r.V * r.V) / 2010), sat: Math.round(isa(r.ft).T - 273), gw: S.w * 1000 }; };
let scrT = -1e9, ewT = -1e9, scrK = '';
function drawScreens(now, force) {
  if (!force && now - scrT < 80 && now > scrT) return; scrT = now; const r = S.ac, slow = force || now - ewT > 240 || now < ewT, want = S.inst, D = AK.DU, off = { pwr: 0 };
  const k = want + (inside ? 1 : 0), ch = k !== scrK; scrK = k; if (want === 'pfd' || inside) { const ps = pfdOf(r); AK.drawPFD(D.pfd[0], ps); if (inside && slow) { AK.drawPFD(D.pfd[1], r.on ? ps : off); AK.drawISIS(D.isis, ps); const m = Object.assign({}, ps, { gs: r.gs, tas: r.V / KT, air: true, rng: 40 }); AK.drawND(D.nd[0], m); AK.drawND(D.nd[1], r.on ? m : off); } }
  if ((slow || ch) && (want === 'ewd' || inside)) AK.drawEWD(D.ewd, ewdOf(r)); if ((slow || ch) && (want === 'hyd' || inside)) AK.drawSD(D.sd, inside && !r.on ? off : sdOf(r)); if (slow) ewT = now;
  const s = want === 'ewd' ? D.ewd : want === 'hyd' ? D.sd : D.pfd[0]; if (want !== 'none' && !(inside && want === 'hyd')) insG.drawImage(s.cv, 0, 0, 512, 512);
}
function liveCockpit(r) { const C_ = AK.COCKPIT, l = r.on ? 0.74 : 0; C_.thr.forEach(g => { g.rotation.z = -0.30 + l * 0.65; }); if (C_.flap) C_.flap.rotation.z = 0.28 - [0, 1, 2, 3, 4][clamp(Math.round(r.confT || 0), 0, 4)] * 0.14; (AK.mov.gearLever || []).forEach(g => { g.position.y = r.gearT ? -0.045 : 0.045; }); }
let instK = '';
function drawInst() { const show = S.inst !== 'none' && !S.quiz; if (String(show) !== instK) { instK = String(show); $('#inst').hidden = !show; } }

/* ---------- Kurven ---------- */
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function chartBase(id, W_, H_) { const c = $(id); if (!c || !c.offsetParent) return null; if (c.width !== W_ * 2) { c.width = W_ * 2; c.height = H_ * 2; } const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W_, H_); g.font = '600 11px Inter, system-ui, sans-serif'; return g; }
// Höhenprofil: Höhe über dem Restweg, dazu die nötige Höhe bei Green Dot
function drawProfile(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g || !FL) return; const F = U || FL, D = F.S.filter(r => r.t >= (F.P.fo || 0)), r0 = RW_(), dist = r => Math.hypot(r.x - r0.x, r.z - r0.z) / NMK, xm = Math.max(5, Math.ceil(Math.max(...D.map(dist)) / 5) * 5), hm = Math.max(3000, Math.ceil(Math.max(...D.map(r => r.ft)) / 5000) * 5000), X0 = 38, X1 = W_ - 8, Y0 = H_ - 20, Y1 = 14, X = d => X0 + (1 - d / xm) * (X1 - X0), YY = h => Y0 - h / hm * (Y0 - Y1), m = css('--ar-muted');
  g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; const st = hm > 20000 ? 10000 : hm > 8000 ? 5000 : 1000; for (let h = 0; h <= hm; h += st) { g.beginPath(); g.moveTo(X0, YY(h)); g.lineTo(X1, YY(h)); g.stroke(); g.fillText(h >= 1000 ? h / 1000 + 'k' : '0', X0 - 5, YY(h) + 4); }
  g.textAlign = 'center'; const sx = xm > 60 ? 20 : xm > 25 ? 10 : 5; for (let d = 0; d <= xm; d += sx) g.fillText(d ? String(d) : 'Rwy', clamp(X(d), X0 + 6, X1 - 8), H_ - 5); g.textAlign = 'left'; g.fillText('ft', 4, 11);
  const o = F.o, w = windAt(o, 12000), e = Math.atan2(D[0].z - r0.z, D[0].x - r0.x); void w; g.beginPath(); for (let i = 0; i <= 40; i++) { const d = xm * i / 40 * NMK, h = Math.min(hm, needFt(o, r0.x + Math.cos(e) * d, r0.z + Math.sin(e) * d, r0)); g[i ? 'lineTo' : 'moveTo'](X(d / NMK), YY(h)); } g.strokeStyle = m; g.setLineDash([5, 4]); g.lineWidth = 1.6; g.stroke(); g.setLineDash([]);
  const line = (R, c, wd) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); let n = 0; for (let i = 0; i < R.length; i += 3) { const r = R[i]; g[n++ ? 'lineTo' : 'moveTo'](X(dist(r)), YY(r.ft)); } g.stroke(); }; if (FG && !U) line(FG.S.filter(r => r.t >= FG.P.fo), CGO, 2); line(D, COWN, 2.4); g.lineWidth = 1;
  const a = S.ac; g.fillStyle = COWN; g.beginPath(); g.arc(clamp(X(dist(a)), X0, X1), YY(Math.min(a.ft, hm)), 4.4, 0, TAU); g.fill();
}
// Wiederanlassen: Bereich über Fahrt und Höhe
function drawRelight(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g) return; const X0 = 36, X1 = W_ - 8, Y0 = H_ - 20, Y1 = 12, X = v => X0 + (v - 140) / 220 * (X1 - X0), YY = h => Y0 - h / 38000 * (Y0 - Y1), m = css('--ar-muted'), t = css('--ar-text');
  const box = (b, c, n, y) => { g.fillStyle = c + '3a'; g.strokeStyle = c; g.fillRect(X(b.v0), YY(b.top), X(b.v1) - X(b.v0), YY(0) - YY(b.top)); g.strokeRect(X(b.v0), YY(b.top), X(b.v1) - X(b.v0), YY(0) - YY(b.top)); g.fillStyle = t; g.textAlign = 'left'; g.fillText(n, X(b.v0) + 5, y); };
  g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; for (let h = 0; h <= 30000; h += 10000) { g.beginPath(); g.moveTo(X0, YY(h)); g.lineTo(X1, YY(h)); g.stroke(); g.fillText(h ? h / 1000 + 'k' : '0', X0 - 5, YY(h) + 4); } g.textAlign = 'center'; for (const v of [150, 200, 250, 300, 350]) g.fillText(v, X(v), H_ - 5);
  box(RL.start, '#f2a516', 'Starter', YY(RL.start.top) + 14); box(RL.wind, '#3d97ff', 'Windmill', YY(RL.wind.top) + 14); g.fillStyle = m; g.textAlign = 'right'; g.fillText('ft / kt', X1, 10);
  const F = FL; g.strokeStyle = COWN; g.lineWidth = 1.6; g.beginPath(); let n = 0; for (let i = 0; i < F.S.length; i += 4) { const r = F.S[i]; if (r.t < F.P.fo || r.t > S.t) continue; g[n++ ? 'lineTo' : 'moveTo'](X(Math.max(140, r.kt)), YY(r.ft)); } g.stroke(); g.lineWidth = 1; g.fillStyle = COWN; g.beginPath(); g.arc(X(clamp(S.ac.kt, 140, 360)), YY(S.ac.ft), 4.6, 0, TAU); g.fill();
}
// Gleitstrecke je 1,000 ft über der Fahrt, mit Wind; Green Dot markiert
function drawPolar(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g) return; const o = FL.o, X0 = 30, X1 = W_ - 8, Y0 = H_ - 20, Y1 = 14, X = v => X0 + (v - 160) / 180 * (X1 - X0), YY = q => Y0 - q / 3 * (Y0 - Y1), m = css('--ar-muted'), ft = S.ac.ft > 20500 ? 26000 : 10000, f = (v, w) => nmPer1000({ ft, kt: v, vs: -999, conf: 0, gear: 0 }, w);
  g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; for (let q = 0; q <= 3; q++) { g.beginPath(); g.moveTo(X0, YY(q)); g.lineTo(X1, YY(q)); g.stroke(); g.fillText(q, X0 - 6, YY(q) + 4); } g.textAlign = 'center'; for (const v of [180, 220, 260, 300, 340]) g.fillText(v + '', Math.min(X(v), X1 - 8), H_ - 5); g.textAlign = 'left'; g.fillText('NM per 1,000 ft', X0 + 2, 10);
  const ln = (w, c, wd) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); let n = 0; for (let v = 160; v <= 340; v += 4) { const y = f(v, w); g[n++ ? 'lineTo' : 'moveTo'](X(v), YY(y)); } g.stroke(); g.lineWidth = 1; const b = vgd(w, ft); g.fillStyle = COK; g.beginPath(); g.arc(X(b), YY(f(b, w)), 4, 0, TAU); g.fill(); }; if (FG && FG.o.w !== o.w) ln(FG.o.w, CGO, 2); ln(o.w, css('--ar-text'), 2.4);
  const a = S.ac; if (a.ph === 'glide') { const v = clamp(a.kt, 160, 340); g.fillStyle = COWN; g.beginPath(); g.arc(X(v), YY(f(v, o.w)), 4.8, 0, TAU); g.fill(); }
}
// Flughöhe und Kabinenhöhe über der Zeit
function drawCabin(id, W_, H_) {
  const g = chartBase(id, W_, H_); if (!g) return; const F = FL, X0 = 36, X1 = W_ - 8, Y0 = H_ - 20, Y1 = 12, T1 = F.end - F.P.fo, X = t => X0 + (t - F.P.fo) / T1 * (X1 - X0), YY = h => Y0 - h / 36000 * (Y0 - Y1), m = css('--ar-muted'), t = css('--ar-text');
  g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; for (let h = 0; h <= 30000; h += 10000) { g.beginPath(); g.moveTo(X0, YY(h)); g.lineTo(X1, YY(h)); g.stroke(); g.fillText(h ? h / 1000 + 'k' : '0', X0 - 5, YY(h) + 4); } g.textAlign = 'center'; for (let q = 5; q * 60 < T1; q += 5) g.fillText(q + ' min', X(F.P.fo + q * 60), H_ - 5);
  g.strokeStyle = CBAD; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X0, YY(14000)); g.lineTo(X1, YY(14000)); g.stroke(); g.setLineDash([]); g.fillStyle = t; g.textAlign = 'right'; g.fillText('masks drop 14,000 ft', X1, YY(14000) - 4);
  for (const [k, c] of [['ft', COWN], ['cab', '#3d97ff']]) { g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); let n = 0; for (let i = 0; i < F.S.length; i += 6) { const r = F.S[i]; if (r.t < F.P.fo) continue; g[n++ ? 'lineTo' : 'moveTo'](X(r.t), YY(r[k])); } g.stroke(); if (S.t > F.P.fo) { g.fillStyle = c; g.beginPath(); g.arc(X(S.t), YY(S.ac[k]), 4, 0, TAU); g.fill(); } } g.lineWidth = 1;
}
const CHART = { prof: drawProfile, rl: drawRelight, pol: drawPolar, cab: drawCabin }, CHN = { prof: 'Dashed: height needed at green dot', rl: 'Speed and height for a relight', pol: 'Green dots: best glide speed', cab: 'Pink: aircraft, blue: cabin' };
function drawHudChart() { const c = $('#hudC'), k = CHART[S.ch] && !S.quiz ? S.ch : ''; c.hidden = !k; setOut('#hudCap', k ? CHN[k] : ''); if (k) CHART[k]('#hudC', 236, 150); }
