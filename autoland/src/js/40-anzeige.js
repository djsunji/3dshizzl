// Anzeigen: PFD mit FMA und Triebwerksanzeige des Airbus leben im Cockpit und oben links als Vergrösserung (gleiches Bild), darunter die rote
// AUTOLAND-Leuchte. Dazu die Kurven im Menü.
const DC = { g: '#3ce46c', c: '#33d3ff', a: '#ff9d1e', r: '#ff3a33', m: '#ff55ee', w: '#f1f3f5' };
const insC = $('#insC'), insG = insC.getContext('2d'); insC.width = 560; insC.height = 560;
// Flugmodus-Anzeige: fünf Spalten [Text, Farbe, Kasten]
function fmaOf(r) {
  const w = DC.w, g = DC.g, c = DC.c, P = FL.P, land = P.land !== undefined && r.t >= P.land, noAt = FL.o.f === 'ath' && P.fault !== undefined && r.t >= P.fault, ap = r.ap === 2 ? 'AP 1+2' : r.ap === 1 ? (FL.o.f === 'ap1' && P.fault !== undefined && r.t >= P.fault && FL.o.arch === 'dual' ? 'AP 2' : 'AP 1') : '', eng = at_ => [[ap, w], ['1 FD 2', w], [at_, w]];
  if (r.ga) return r.lev === 'TOGA' ? [[['MAN', w], ['TOGA', w, 1]], [['SRS', g], ['ALT', c]], [['GA TRK', g]], [], [['', w], ['1 FD 2', w], ['A/THR', c]]] : [[['THR CLB', g]], [['OP CLB', g], ['ALT', DC.m]], [['GA TRK', g]], [], [['', w], ['1 FD 2', w], ['A/THR', w]]];
  const C_ = CAPS[r.cap], cap = r.cap === 'NONE' ? [] : r.cap === 'DUAL' ? [['CAT 3', w], ['DUAL', w], ['NO DH', w]] : r.cap === 'SINGLE' ? [['CAT 3', w], ['SINGLE', w], ['DH ' + C_.dh, w]] : [[C_.n, w], ['', w], ['DH ' + C_.dh, w]], sp = noAt ? [] : r.lev === 'IDLE' ? [['THR IDLE', g]] : [['SPEED', g]];
  if (r.ph === 'roll') return [[], P.rollout !== undefined ? [['ROLL OUT', g]] : [], [], cap, eng('')];
  if (r.ph === 'flare') return [sp, [['FLARE', g]], [], cap, eng(noAt ? '' : 'A/THR')];
  if (land) return [sp, [['LAND', g]], [], cap, eng(noAt ? '' : 'A/THR')];
  return [sp, r.ver === 'ALT' ? [['ALT', g], ['G/S', c]] : [[r.ver === 'GS*' ? 'G/S*' : 'G/S', g]], r.lat === 'HDG' ? [['HDG', g], ['LOC', c]] : [[r.lat, g]], cap, eng(noAt ? '' : 'A/THR')];
}
function pfdOf(r) {
  const vl = cfg(r.conf, 'vls'), sr = at(FL, Math.max(0, r.t - 1)), vt = r.ga ? VAPP : cfg(r.confT, 'vt'), tr = (r.kt - sr.kt) * 10;
  return { pwr: 1, roll: r.bank * DEG, pitch: r.pitch, slip: 0, fd: r.ph === 'roll' || r.ph === 'flare' ? 0 : 1, fdp: clamp(r.ga ? (r.pitch - 15) * 6.4 : r.ap === 0 ? 40 : 0, -60, 60), fdr: clamp(w180(r.trk - 270) * -1.2 * (r.lat === 'HDG' ? 0 : 1) - r.bank * 0.3, -50, 50), ias: r.kt, iasT: Math.round(vt), spdMan: false, vmax: cfg(Math.max(r.conf, r.confT), 'vfe'), vls: vl, trend: Math.abs(tr) > 2 ? tr : 0, mach: 0,
    alt: r.ft, altT: ALT_FT, altMan: true, gnd: true, vs: r.vs, hdg: r.hdg, trk: r.trk, fma: fmaOf(r), std: false, ils: null };
}
// Localizer und Gleitweg am Rand des künstlichen Horizonts, Funkhöhe, Bodenband
function extras(d, r) {
  const x = d.x; x.textBaseline = 'middle'; const agl = r.ft - THR_FT, dots = (n, f) => { x.strokeStyle = DC.w; x.lineWidth = 2; for (const k of [-2, -1, 1, 2]) { const [a, b] = f(k); x.beginPath(); x.arc(a, b, 3.4, 0, TAU); x.stroke(); } }, dia = (a, b) => { x.strokeStyle = DC.m; x.lineWidth = 3; x.beginPath(); x.moveTo(a, b - 9); x.lineTo(a + 8, b); x.lineTo(a, b + 9); x.lineTo(a - 8, b); x.closePath(); x.stroke(); };
  const F = FL.o.f, bad = FL.P.fault !== undefined && r.t >= FL.P.fault, flag = (t, a, b) => { x.fillStyle = '#000'; x.fillRect(a - 26, b - 13, 52, 26); AK.tx(x, t, a, b, DC.r, 22, 'center', 700); };
  if (!r.ga) { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(349, 178, 18, 144); x.fillRect(166, 380, 144, 18); dots(0, k => [358, 250 + k * 30]); dots(0, k => [238 + k * 30, 389]); if (bad && F === 'gs') flag('G/S', 358, 250); else if (r.nm > 0.05) dia(358, 250 + clamp(r.gd, -2.2, 2.2) * 30); if (bad && F === 'loc') flag('LOC', 238, 389); else dia(238 - clamp(r.ld, -2.2, 2.2) * 30, 389); }
  if (agl < 2500 && r.ph !== 'roll') { const h = Math.max(0, r.raA), dh = CAPS[r.cap].dh || AH; AK.tx(x, String(h < 50 ? Math.round(h) : Math.round(h / 10) * 10), 238, 366, h < dh + 100 ? DC.a : DC.g, 27, 'center', 700); }
}
let scrT = -1e9, ewT = -1e9;
function drawScreens(now, force) {
  if (!force && now - scrT < 70 && now > scrT) return; scrT = now; const r = S.ac, o = FL.o, ps = pfdOf(r); for (const d of AK.DU.pfd) { AK.drawPFD(d, ps); extras(d, r); AK.duEnd(d); }
  insG.drawImage(AK.DU.pfd[0].cv, 0, 0, 560, 560); if (!inside || (!force && now - ewT < 160 && now > ewT)) return; ewT = now; AK.drawISIS(AK.DU.isis, ps);
  const q = [[0, 0], [18, 0], [18, 10], [22, 14], [22, 21], [27, 25]], i = clamp(Math.floor(r.conf), 0, 4), u = r.conf - i, sl = lerp(q[i][0], q[i + 1][0], u), fl = lerp(q[i][1], q[i + 1][1], u), n2 = n => 0.6 + n * 0.38, memo = r.ga ? [['GA', DC.g]] : r.gear > 0.98 && r.conf > 4.95 ? [['LDG GEAR DN', DC.g], ['SIGNS ON', DC.g], ['CABIN READY', DC.g], ['FLAPS SET', DC.g]] : [[r.gear > 0.98 ? 'LDG GEAR DN' : 'LDG GEAR … DOWN', r.gear > 0.98 ? DC.g : DC.c], ['FLAPS … FULL', DC.c]];
  AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [r.n1, r.n1], n2: [n2(r.n1), n2(r.n1)], thr: levA, lim: r.lev === 'TOGA' ? ['TOGA', '92.0%'] : ['CLB', '86.0%'], fob: 4800, slat: sl / 27, flap: fl / 25, conf: CF[Math.round(r.confT)].n, memo });
  if (!drawScreens.nd) { drawScreens.nd = true; const m = Object.assign({}, ps, { gs: 140, tas: 146, air: true, rng: 20 }); AK.DU.nd.forEach(d => AK.drawND(d, m)); AK.drawSD(AK.DU.sd, { pwr: 1, page: 'hyd', hyd: [3000, 3000, 3000], ptu: 0, rat: 0, eng: [1, 1], bluePump: 1, yelec: 0, tat: 12, sat: 11, gw: 75000 }); }
}
function liveCockpit(r) {
  const C_ = AK.COCKPIT; C_.thr.forEach(g => { g.rotation.z = -0.30 + levA * 0.65; }); if (C_.flap) C_.flap.rotation.z = 0.28 - [0, 1, 1, 2, 3, 4][clamp(Math.round(r.confT), 0, 5)] * 0.14; (AK.mov.gearLever || []).forEach(g => { g.position.y = r.gearT ? -0.045 : 0.045; }); if (C_.sb) C_.sb.rotation.z = 0.30;
}
let instK = '';
function drawInst() { const f = $('#inst'), show = S.inst && !S.quiz; if (String(show) !== instK) { instK = String(show); f.hidden = !show; } }
const lampOn = r => r.light && !r.ga && r.ph !== 'roll';
function drawLamp(now) { const on = lampOn(S.ac), e = $('#alight'), k = (on ? 'on' : '') + (on && (now / 350 | 0) % 2 ? ' lo' : ''); if (e._k !== k) { e._k = k; e.className = k; } }

/* ---------- Kurven im Menü ---------- */
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function chartBase(id, W_, H_) { const c = $(id); if (!c || !c.offsetParent) return null; if (c.width !== W_ * 2) { c.width = W_ * 2; c.height = H_ * 2; } const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W_, H_); g.font = '600 11px Inter, system-ui, sans-serif'; return g; }
// Die letzten 15 Sekunden: Radiohöhe und Sinkrate über der Zeit bis zum Aufsetzen, mit den Moduswechseln
function drawFlareChart() {
  const W_ = 340, H_ = 236, g = chartBase('#flC', W_, H_); if (!g || !FL) return; const P = FL.P, tz = P.td ?? P.ga ?? FL.end, T0 = -13, T1 = 3, X = t => 38 + (t - T0) / (T1 - T0) * 290, m = css('--ar-muted'), tx = css('--ar-text');
  const row = (y0, h, lo, hi, f, name, ticks, fm) => { const YY = v => y0 + h - clamp((v - lo) / (hi - lo), 0, 1) * h; g.fillStyle = css('--ar-surface'); g.fillRect(38, y0, 290, h); g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; for (const v of ticks) { g.beginPath(); g.moveTo(38, YY(v)); g.lineTo(328, YY(v)); g.stroke(); g.fillText(fm(v), 33, YY(v) + 4); } g.fillStyle = tx; g.textAlign = 'left'; g.fillText(name, 38, y0 - 6);
    for (const [F, own] of [[FG, 0], [FL, 1]]) { if (!F) continue; const z = own ? tz : F.P.td ?? F.P.ga ?? F.end; let p = null; for (const r of F.S) { const q = r.t - z; if (q < T0 || q > T1) { p = null; continue; } const n = [X(q), YY(f(r))]; if (p) { g.strokeStyle = own ? CP[phase(r, F)] : CGO; g.lineWidth = own ? 2.6 : 1.8; g.beginPath(); g.moveTo(...p); g.lineTo(...n); g.stroke(); } p = n; } g.lineWidth = 1; }
    const q = S.t - tz; if (q > T0 && q < T1) { g.fillStyle = COWN; g.beginPath(); g.arc(X(q), YY(f(S.ac)), 4.3, 0, TAU); g.fill(); } };
  row(20, 92, 0, 160, r => r.ft - THR_FT, 'Radio height, ft', [0, 50, 100, 150], v => v); row(140, 66, 0, 900, r => Math.max(0, -r.vs), 'Sink rate, ft/min', [0, 400, 800], v => v);
  const used = []; for (const [k, n] of [['flare', 'FLARE'], ['td', 'touch']]) if (P[k] !== undefined) { const x = X(P[k] - tz); if (x < 40 || x > 330) continue; g.strokeStyle = m; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 206); g.stroke(); g.setLineDash([]); g.fillStyle = m; g.textAlign = 'center'; g.fillText(n, clamp(x, 60, 312), 222); }
}
// Blick von oben auf die Piste, quer stark vergrössert: Weg des Fahrwerks, Pistenrand
function drawLatChart() {
  const W_ = 340, H_ = 170, g = chartBase('#laC', W_, H_); if (!g || !FL) return; const X = d => 14 + (d + 900) / 3300 * 312, YY = y => 78 + clamp(y, -44, 44) * 1.45, m = css('--ar-muted');
  g.fillStyle = 'rgba(80,130,80,.22)'; g.fillRect(14, 14, 312, 128); g.fillStyle = '#5b636c'; g.fillRect(X(0), YY(-RWY_HW), X(2400) - X(0), YY(RWY_HW) - YY(-RWY_HW)); g.strokeStyle = 'rgba(255,255,255,.8)'; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(X(0), YY(0)); g.lineTo(X(2400), YY(0)); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(34,197,94,.3)'; g.fillRect(X(BOX.d0), YY(-BOX.y), X(BOX.d1) - X(BOX.d0), YY(BOX.y) - YY(-BOX.y));
  const line = (F, own) => { let p = null; for (const r of F.S) { const d = (THR27.x - r.x) * 1000; if (d < -900 || d > 2400) { p = null; continue; } const n = [X(d), YY(yOf(r))]; if (p) { g.strokeStyle = own ? CP[phase(r, F)] : CGO; g.lineWidth = own ? 3 : 2; g.beginPath(); g.moveTo(...p); g.lineTo(...n); g.stroke(); } p = n; } g.lineWidth = 1; }; if (FG) line(FG, 0); line(FL, 1);
  const d = (THR27.x - S.ac.x) * 1000; if (d > -900 && d < 2400) { g.fillStyle = COWN; g.beginPath(); g.arc(X(d), YY(yOf(S.ac)), 4.4, 0, TAU); g.fill(); } g.fillStyle = m; g.textAlign = 'left'; g.fillText('left', 18, 26); g.fillText('right', 18, 138); g.textAlign = 'center'; g.fillText('threshold', X(0), 160); g.fillText('1,000 m', X(1000), 160); g.fillText('2,000 m', X(2000), 160);
}
