// Anzeigen: PFD des Airbus im Cockpit und oben links (gleiches Bild), Triebwerksanzeige, Hebel. Dazu die Kurven im Menü.
const insC = $('#insC'), insG = insC.getContext('2d'); insC.width = 560; insC.height = 560;
const DC = { g: '#3ce46c', c: '#33d3ff', w: '#f1f3f5', m: '#ff55ee', a: '#ff9d1e' };
function fmaOf(r, ph) {
  const w = DC.w, g = DC.g, c = DC.c, eng = [[r.ap ? (S.sick === 'cap' ? 'AP2' : 'AP1') : '', w], ['1 FD 2', w], ['A/THR', r.lev === 'TOGA' ? c : w]]; if (S.mode === 'catch') eng[0] = ['', w];
  if (r.lev === 'TOGA') return [[['MAN', w], ['TOGA', w, 1]], [['SRS', g], ['ALT', c]], [[ph === 'to' ? 'RWY' : 'GA TRK', g], ['NAV', c]], [], eng];
  if (ph === 'crz') return [[['MACH', g]], [['ALT CRZ', g]], [['NAV', g]], [], eng]; if (ph === 'clb' || r.ph === 'ga' || r.ph === 'air') return [[['THR CLB', g]], [[r.ft > MAA - 80 && r.ft < MAA + 80 ? 'ALT' : 'OP CLB', g], ['ALT', DC.m]], [['NAV', g]], [], eng];
  if (r.ph === 'roll' || r.ph === 'land') return [[], [['ROLL OUT', g]], [], [], eng]; return [[['SPEED', g]], [['G/S', g]], [['LOC', g]], [['CAT 1', w]], eng];
}
function pfdOf(r) {
  const ph = S.mode === 'handle' || S.mode === 'solo' ? 'crz' : FL.o.ph, cr = ph === 'crz', ias = cr ? 268 + (r.kt - 459) * 0.6 : r.kt, app = ph === 'app' && r.lev !== 'TOGA' && r.ph === 'app', he = app ? clamp((r.ft - pathFt(r.x)) * 0.16, -45, 45) : clamp((r.gam < -0.5 && !app ? -r.gam * 8 : 0) * -1, -45, 45);
  return { pwr: 1, roll: r.bank * DEG, pitch: r.pitch, slip: 0, fd: r.ph === 'roll' || r.ph === 'land' ? 0 : 1, fdp: he, fdr: clamp((app ? -r.z * 700 : 0) - r.bank * 1.4, -50, 50), ias, iasT: Math.round(cr ? 268 : ph === 'app' ? VAPP : ph === 'to' ? V2 : 190), spdMan: false, vmax: cr ? 305 : cfgv(VFE, Math.max(r.conf, r.confT)), vls: cr ? 214 : cfgv(VLS, r.conf), trend: 0, mach: cr ? 0.78 : 0, alt: r.ft, altT: cr ? 35000 : MAA, altMan: true, gnd: r.ft < THR_FT + 2500, vs: r.vs, hdg: r.trk, trk: r.trk, fma: fmaOf(r, ph), std: cr, ils: null };
}
function extras(d, r) {
  if (S.mode === 'handle' || S.mode === 'solo') return; const x = d.x, agl = r.ft - THR_FT; x.textBaseline = 'middle';
  if (FL.o.ph === 'app' && r.ph === 'app') { const he = clamp((r.ft - pathFt(r.x)) / (12 + Math.max(0, r.x - GS.x) * 1000 * 0.0063 / 0.3048), -2.2, 2.2), lz = clamp(r.z * 1000 / (52 + (r.x - THR27.x) * 16), -2.2, 2.2), dia = (a, b) => { x.strokeStyle = DC.m; x.lineWidth = 3; x.beginPath(); x.moveTo(a, b - 9); x.lineTo(a + 8, b); x.lineTo(a, b + 9); x.lineTo(a - 8, b); x.closePath(); x.stroke(); }; x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(349, 178, 18, 144); x.fillRect(166, 380, 144, 18); x.strokeStyle = DC.w; x.lineWidth = 2; for (const k of [-2, -1, 1, 2]) for (const [a, b] of [[358, 250 + k * 30], [238 + k * 30, 389]]) { x.beginPath(); x.arc(a, b, 3.4, 0, TAU); x.stroke(); } dia(358, 250 + he * 30); dia(238 + lz * 30, 389); }
  if (agl < 2500 && r.ph !== 'roll' && r.ph !== 'land') AK.tx(x, String(agl < 50 ? Math.round(agl) : Math.round(agl / 10) * 10), 238, 366, DC.g, 27, 'center', 700);
}
let scrT = -1e9, ewT = -1e9;
function drawScreens(now, force) {
  if (S.mode === 'cube' || (!force && now - scrT < 80 && now > scrT)) return; scrT = now; const r = S.ac, ps = pfdOf(r); for (const d of AK.DU.pfd) { AK.drawPFD(d, ps); extras(d, r); AK.duEnd(d); } insG.drawImage(AK.DU.pfd[0].cv, 0, 0, 560, 560);
  if (!inside || (!force && now - ewT < 250 && now > ewT)) return; ewT = now; AK.drawISIS(AK.DU.isis, ps); const n2 = n => 0.6 + n * 0.38, i = Math.round(r.confT), sf = [[0, 0], [18, 0], [18, 10], [22, 14], [22, 21], [27, 25]][i];
  AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [r.n1, r.n1], n2: [n2(r.n1), n2(r.n1)], thr: levA, lim: r.lev === 'TOGA' ? ['TOGA', '92.0%'] : ['CLB', '86.0%'], fob: 4800, slat: sf[0] / 27, flap: sf[1] / 25, conf: ['0', '1', '1+F', '2', '3', 'FULL'][i], memo: [] });
  if (!drawScreens.nd) { drawScreens.nd = true; const m = Object.assign({}, ps, { gs: 140, tas: 146, air: true, rng: 20 }); AK.DU.nd.forEach(d => AK.drawND(d, m)); AK.drawSD(AK.DU.sd, { pwr: 1, page: 'hyd', hyd: [3000, 3000, 3000], ptu: 0, rat: 0, eng: [1, 1], bluePump: 1, yelec: 0, tat: 12, sat: 11, gw: 75000 }); }
}
function liveCockpit(r) { const C_ = AK.COCKPIT; C_.thr.forEach(g => { g.rotation.z = -0.30 + levA * 0.65; }); if (C_.flap) C_.flap.rotation.z = 0.28 - [0, 1, 1, 2, 3, 4][clamp(Math.round(r.confT), 0, 5)] * 0.14; (AK.mov.gearLever || []).forEach(g => { g.position.y = r.gearT ? -0.045 : 0.045; }); if (C_.sb) C_.sb.rotation.z = 0.30; }
let instK = '';
function drawInst() { const f = $('#inst'), show = S.inst && !S.quiz && S.mode !== 'cube' && !((S.view === 'crew' || S.view === 'door') && matchMedia('(max-width:820px)').matches); if (String(show) !== instK) { instK = String(show); f.hidden = !show; stage.classList.toggle('noinst', !show); } }

/* ---------- Kurven im Menü ---------- */
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function chartBase(id, W_, H_) { const c = $(id); if (!c || !c.offsetParent) return null; if (c.width !== W_ * 2) { c.width = W_ * 2; c.height = H_ * 2; } const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W_, H_); g.font = '600 11px Inter, system-ui, sans-serif'; return g; }
function drawFlChart() {
  const W_ = 340, H_ = 200, g = chartBase('#flC', W_, H_); if (!g || !FL || FL.o.ph === 'crz') return; const f = r => r.ft - THR_FT, hi = Math.max(...FL.S.map(f), ...FR.S.map(f), 400) * 1.05, T1 = FL.end, X = t => 42 + t / T1 * 286, YY = h => 172 - h / hi * 150, m = css('--ar-muted');
  g.strokeStyle = css('--ar-border'); g.fillStyle = m; g.textAlign = 'right'; for (let h = 0; h <= hi; h += hi > 1800 ? 1000 : 500) { g.beginPath(); g.moveTo(42, YY(h)); g.lineTo(328, YY(h)); g.stroke(); g.fillText(fmt(h), 37, YY(h) + 4); } g.textAlign = 'center'; for (let t = 0; t <= T1; t += 30) g.fillText(t + ' s', clamp(X(t), 48, 318), 190);
  g.lineWidth = 2; g.strokeStyle = CREF; g.beginPath(); FR.S.forEach((r, i) => { if (r.t <= T1) g[i ? 'lineTo' : 'moveTo'](X(r.t), YY(f(r))); }); g.stroke(); g.lineWidth = 2.6; let p = null; for (const r of FL.S) { const q = [X(r.t), YY(f(r))]; if (p) { g.strokeStyle = r.sick && r.ctl === 'pf' ? '#e0263c' : COWN; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } p = q; } g.lineWidth = 1;
  for (const [k, n] of [['evt', 'fails'], ['take', 'takes over']]) if (FL.P[k] !== undefined) { const x = X(FL.P[k]); g.strokeStyle = m; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 172); g.stroke(); g.setLineDash([]); g.fillStyle = css('--ar-text'); g.textAlign = k === 'evt' ? 'right' : 'left'; g.fillText(n, clamp(x + (k === 'evt' ? -3 : 3), 78, 270), k === 'evt' ? 14 : 28); }
  g.fillStyle = COWN; g.beginPath(); g.arc(X(S.t), YY(f(S.ac)), 4.4, 0, TAU); g.fill(); g.fillStyle = m; g.textAlign = 'left'; g.fillText('Height, ft', 2, 12);
}
function drawCauses() {
  const W_ = 340, H_ = 168, g = chartBase('#csC', W_, H_); if (!g) return; const L = [['Fatigue', 38.9], ['Stomach and bowel', 27.5], ['Infection', 13.8], ['Ear, nose, throat', 10.4]]; L.forEach(([n, v], i) => { const y = 12 + i * 38; g.fillStyle = css('--ar-text'); g.textAlign = 'left'; g.fillText(n, 12, y + 8); g.fillStyle = css('--ar-border'); g.fillRect(12, y + 14, 270, 11); g.fillStyle = css('--ar-primary'); g.fillRect(12, y + 14, v / 40 * 270, 11); g.fillStyle = css('--ar-text'); g.textAlign = 'right'; g.fillText(v + ' %', 330, y + 24); });
}
