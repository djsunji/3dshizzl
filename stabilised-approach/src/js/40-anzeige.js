// Anzeigen: PFD und Triebwerksanzeige des Airbus leben im Cockpit und oben links als Vergrösserung (gleiches Bild). Dazu die Kurven im Menü.
const DC = { g: '#3ce46c', c: '#33d3ff', a: '#ff9d1e', r: '#ff3a33', m: '#ff55ee', w: '#f1f3f5' };
const insC = $('#insC'), insG = insC.getContext('2d'); insC.width = 560; insC.height = 560;
// Flugmodus-Anzeige: fünf Spalten [Text, Farbe, Kasten]
function fmaOf(r, o) {
  const w = DC.w, g = DC.g, c = DC.c, ap = !(FL.g && (FL.g.pitch || FL.g.push)) && !FL.live, eng = [[ap ? 'AP1' : '', w], ['1 FD 2', w]], one = o.eng === 1, noAt = o.fix && r.nm <= o.fix[0] && !r.ga;
  if (r.lev === 'TOGA') { const ga = r.ph === 'ga'; return [[['MAN', w], ['TOGA', w, 1]], [['SRS', g], ['ALT', c]], [[r.nav ? 'NAV' : 'GA TRK', g], [r.nav ? '' : 'NAV', c]], [], [...(ga ? eng : [['', w], eng[1]]), ['A/THR', c]]]; }
  if (r.ph === 'clb') return [[[one ? 'THR MCT' : 'THR CLB', g]], [['OP CLB', g], ['ALT', DC.m]], [['NAV', g]], [], [...eng, ['A/THR', w]]];
  if (r.ph === 'lvl') return [[['SPEED', g]], [['ALT', g]], [['NAV', g]], [], [...eng, ['A/THR', w]]];
  if (r.ph === 'ga') return [[['SPEED', g]], [['G/S', g]], [['LOC', g]], [], [['', w], ['1 FD 2', w], ['A/THR', w]]];
  if (r.ph === 'roll') return [[], [['ROLL OUT', g]], [], [['CAT 3', w], ['DUAL', w]], [...eng, ['', w]]];
  if (r.ph === 'flare') return [[['THR IDLE', g]], [['FLARE', g]], [], [['CAT 3', w], ['DUAL', w]], [...eng, ['A/THR', w]]];
  const L = r.ft - THR_FT < 400 && Math.abs(gsDots(r)) < 1 && Math.abs(locDots(r)) < 1; return [noAt ? [] : [['SPEED', g]], L ? [['LAND', g]] : [['G/S', g]], L ? [] : [['LOC', g]], [['CAT 3', w], [one ? 'SINGLE' : 'DUAL', w]], [...eng, noAt ? ['', w] : ['A/THR', w]]];
}
function pfdOf(r, o) {
  const vl = cfg(r.conf, 'vls'), ga = r.lev === 'TOGA', tgt = ga ? (o.eng === 1 ? 12.5 : 15) : null, sr = at(FL, Math.max(0, r.t - 1)), vt = r.ga ? VAPP : cfg(r.confT, 'vt'), tr = (r.kt - sr.kt) * 10, he = clamp((r.ft - pathFt(r.x)) * 0.16, -22, 22);
  return { pwr: 1, roll: r.bank * DEG, pitch: r.pitch, slip: 0, fd: r.ph === 'roll' ? 0 : 1, fdp: clamp(ga ? (r.pitch - tgt) * 6.4 : r.ph === 'app' ? he : 0, -60, 60), fdr: clamp(w180(r.trk - (r.nav ? 360 : 270)) * -1.2 - r.bank, -50, 50), ias: r.kt, iasT: Math.round(vt), spdMan: false, vmax: cfg(Math.max(r.conf, r.confT), 'vfe'), vls: vl, trend: Math.abs(tr) > 2 ? tr : 0, mach: 0,
    alt: r.ft, altT: MAA, altMan: true, gnd: true, vs: r.vs, hdg: r.trk, trk: r.trk, fma: fmaOf(r, o), std: false, ils: null };
}
// Localizer und Gleitweg am Rand des künstlichen Horizonts, Funkhöhe, Bodenband
function extras(d, r) {
  const x = d.x; x.textBaseline = 'middle'; const agl = r.ft - THR_FT, dots = (n, f) => { x.strokeStyle = DC.w; x.lineWidth = 2; for (const k of [-2, -1, 1, 2]) { const [a, b] = f(k); x.beginPath(); x.arc(a, b, 3.4, 0, TAU); x.stroke(); } }, dia = (a, b) => { x.strokeStyle = DC.m; x.lineWidth = 3; x.beginPath(); x.moveTo(a, b - 9); x.lineTo(a + 8, b); x.lineTo(a, b + 9); x.lineTo(a - 8, b); x.closePath(); x.stroke(); };
  if (!r.ga) { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(349, 178, 18, 144); x.fillRect(166, 380, 144, 18); dots(0, k => [358, 250 + k * 30]); dots(0, k => [238 + k * 30, 389]); if (r.nm > 0.05) dia(358, 250 + clamp(gsDots(r), -2.2, 2.2) * 30); dia(238 - clamp(locDots(r), -2.2, 2.2) * 30, 389); }
  if (agl < 2500) AK.tx(x, String(agl < 50 ? Math.round(agl) : Math.round(agl / 10) * 10), 238, 366, agl < DA + 60 ? DC.a : DC.g, 27, 'center', 700);
}
let scrT = -1e9, ewT = -1e9;
function drawScreens(now, force) {
  if (!force && now - scrT < 70 && now > scrT) return; scrT = now; const r = S.ac, o = FL.o, ps = pfdOf(r, o); for (const d of AK.DU.pfd) { AK.drawPFD(d, ps); extras(d, r); AK.duEnd(d); }
  insG.drawImage(AK.DU.pfd[0].cv, 0, 0, 560, 560); if (!inside || (!force && now - ewT < 160 && now > ewT)) return; ewT = now; AK.drawISIS(AK.DU.isis, ps);
  const q = [[0, 0], [18, 0], [18, 10], [22, 14], [22, 21], [27, 25]], i = clamp(Math.floor(r.conf), 0, 4), u = r.conf - i, sl = lerp(q[i][0], q[i + 1][0], u), fl = lerp(q[i][1], q[i + 1][1], u), n2 = n => 0.6 + n * 0.38, memo = r.ga ? [['GA', DC.g]] : r.gear > 0.98 && r.conf > 4.95 ? [['LDG GEAR DN', DC.g], ['SIGNS ON', DC.g], ['CABIN READY', DC.g], ['FLAPS SET', DC.g]] : [[r.gear > 0.98 ? 'LDG GEAR DN' : 'LDG GEAR … DOWN', r.gear > 0.98 ? DC.g : DC.c], ['FLAPS … FULL', DC.c]];
  AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [r.n1, o.eng === 1 ? 0.04 : r.n1b], n2: [n2(r.n1), o.eng === 1 ? 0.1 : n2(r.n1b)], thr: levA, lim: r.lev === 'TOGA' ? ['TOGA', '92.0%'] : ['CLB', '86.0%'], fob: 4800, slat: sl / 27, flap: fl / 25, conf: CF[Math.round(r.confT)].n, memo });
  if (!drawScreens.nd) { drawScreens.nd = true; const m = Object.assign({}, ps, { gs: 140, tas: 146, air: true, rng: 20 }); AK.DU.nd.forEach(d => AK.drawND(d, m)); AK.drawSD(AK.DU.sd, { pwr: 1, page: 'hyd', hyd: [3000, 3000, 3000], ptu: 0, rat: 0, eng: [1, 1], bluePump: 1, yelec: 0, tat: 12, sat: 11, gw: 75000 }); }
}
function liveCockpit(r) {
  const C_ = AK.COCKPIT; C_.thr.forEach(g => { g.rotation.z = -0.30 + levA * 0.65; }); if (C_.flap) C_.flap.rotation.z = 0.28 - [0, 1, 1, 2, 3, 4][clamp(Math.round(r.confT), 0, 5)] * 0.14; (AK.mov.gearLever || []).forEach(g => { g.position.y = r.gearT ? -0.045 : 0.045; }); if (C_.sb) C_.sb.rotation.z = 0.30;
}
let instK = '';
function drawInst() { const f = $('#inst'), show = S.inst && !S.quiz && S.view !== 'gate'; if (String(show) !== instK) { instK = String(show); f.hidden = !show; } }

/* ---------- Kurven im Menü ---------- */
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function chartBase(id, W_, H_) { const c = $(id); if (!c || !c.offsetParent) return null; if (c.width !== W_ * 2) { c.width = W_ * 2; c.height = H_ * 2; } const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W_, H_); g.font = '600 11px Inter, system-ui, sans-serif'; return g; }
// Anflug: Fahrt, Sinkrate und Schub über der Höhe, grün hinterlegt der erlaubte Bereich
function drawAppChart() {
  const W_ = 340, H_ = 262, g = chartBase('#appC', W_, H_); if (!g || !FL) return; const X0 = 12, X1 = 328, H0 = 1500, X = h => X0 + (H0 - h) / H0 * (X1 - X0), t = css('--ar-text'), m = css('--ar-muted'), rows = [['Speed, kt', 110, 220, VREF, VREF + 20, r => r.kt], ['Sink rate, ft/min', 0, 1800, 0, 1000, r => -r.vs], ['Thrust, N1 %', 20, 100, 47.5, 100, r => r.n1 * 100]];
  const D = FL.S.filter(r => !r.ga && r.ph !== 'roll' && r.ft - THR_FT < H0 && r.ft > THR_FT);
  rows.forEach(([n, a, b, lo, hi, f], i) => { const y0 = 20 + i * 78, h = 50, YY = v => y0 + h - clamp((v - a) / (b - a), 0, 1) * h; g.fillStyle = css('--ar-surface'); g.fillRect(X0, y0, X1 - X0, h); g.fillStyle = 'rgba(34,197,94,.20)'; g.fillRect(X0, YY(hi), X1 - X0, YY(lo) - YY(hi)); g.fillStyle = t; g.textAlign = 'left'; g.fillText(n, X0, y0 - 6); g.fillStyle = m; g.textAlign = 'right'; g.fillText(i === 0 ? `${lo} to ${hi}` : i === 1 ? 'max 1,000' : 'above 47 %', X1, y0 - 6);
    for (const q of [1000, 500]) { g.strokeStyle = m; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(q), y0); g.lineTo(X(q), y0 + h); g.stroke(); g.setLineDash([]); } g.lineWidth = 2.2; let p = null; for (const r of D) { const v = f(r), ok = v >= lo - 0.6 && v <= hi + 0.6, q = [X(r.ft - THR_FT), YY(v)]; if (p) { g.strokeStyle = ok ? '#16a34a' : '#e0263c'; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } p = q; } g.lineWidth = 1;
    const a_ = S.ac, ag = a_.ft - THR_FT; if (!a_.ga && ag < H0 && ag > 5) { g.fillStyle = COWN; g.beginPath(); g.arc(X(ag), YY(f(a_)), 4.2, 0, TAU); g.fill(); } });
  g.fillStyle = m; g.textAlign = 'center'; for (const q of [1000, 500]) g.fillText(fmt(q) + ' ft', X(q), H_ - 8); g.textAlign = 'right'; g.fillText('runway', X1, H_ - 8);
}
// Durchstarten: Höhe über der Zeit, eigener Flug und Vergleich
function drawGaChart() {
  const W_ = 340, H_ = 190, g = chartBase('#gaC', W_, H_); if (!g || !FL || FL.P.ga === undefined) return; const t0 = FL.P.ga, T1 = 30, h0 = FL.gaFt - THR_FT, hm = h0 + 700, lo = 0, X = t => 38 + (t + 4) / (T1 + 4) * 290, YY = h => 164 - (h - lo) / (hm - lo) * 146, m = css('--ar-muted'), t = css('--ar-text');
  g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; const st = hm > 1200 ? 500 : 200; for (let h = 0; h <= hm; h += st) { g.beginPath(); g.moveTo(38, YY(h)); g.lineTo(328, YY(h)); g.stroke(); g.fillText(fmt(h), 33, YY(h) + 4); } g.textAlign = 'center'; for (const q of [0, 10, 20, 30]) g.fillText(q + ' s', clamp(X(q), 40, 318), 182); g.fillStyle = 'rgba(120,130,110,.5)'; g.fillRect(38, 164, 290, 3);
  const line = (F, c) => { if (!F) return; const b = F.P.ga === undefined ? t0 : F.P.ga; g.strokeStyle = c; g.lineWidth = 2.6; g.beginPath(); let s = 0; for (const r of F.S) { const q = r.t - b; if (q < -4 || q > T1) continue; if (r.ft - THR_FT > hm + 40) break; g[s++ ? 'lineTo' : 'moveTo'](X(q), YY(clamp(r.ft - THR_FT, 0, hm))); } g.stroke(); g.lineWidth = 1; };
  g.save(); g.beginPath(); g.rect(38, 8, 290, 160); g.clip(); line(FG, CGO); line(FL, CGA === '#3d97ff' ? COWN : COWN); const q = S.t - t0; if (q > -4 && q < T1) { g.fillStyle = COWN; g.beginPath(); g.arc(X(q), YY(S.ac.ft - THR_FT), 4.4, 0, TAU); g.fill(); } g.restore(); g.fillStyle = t; g.textAlign = 'left'; g.fillText('Height, ft', 42, 14);
}
