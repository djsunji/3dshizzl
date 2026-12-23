// Anzeigen: PFD des Airbus im Cockpit und oben links (gleiches Bild), Triebwerksanzeige, Hebel. Dazu die Kurven im Menü.
const insC = $('#insC'), insG = insC.getContext('2d'); insC.width = 560; insC.height = 560;
const DC = { g: '#3ce46c', c: '#33d3ff', w: '#f1f3f5', m: '#ff55ee', a: '#ff9d1e' };
function fmaOf(r, ph) {
  const w = DC.w, g = DC.g, c = DC.c, eng = [[r.ap ? 'AP1' : '', w], ['1 FD 2', w], ['A/THR', r.lev === 'TOGA' ? c : w]];
  if (r.lev === 'TOGA') return [[['MAN', w], ['TOGA', w, 1]], [['SRS', g], ['ALT', c]], [[ph === 'to' ? 'RWY' : 'GA TRK', g], ['NAV', c]], [], eng];
  if (ph === 'crz') return [[['MACH', g]], [['ALT CRZ', g]], [['NAV', g]], [], eng]; if (ph === 'hold') return [[['SPEED', g]], [['ALT', g]], [['NAV', g]], [], eng]; if (r.ph === 'ga' || r.ph === 'air') return [[['THR CLB', g]], [[r.ft > MAA - 80 && r.ft < MAA + 80 ? 'ALT' : 'OP CLB', g], ['ALT', DC.m]], [['NAV', g]], [], eng];
  if (r.ph === 'roll' || r.ph === 'land') return [[], [['ROLL OUT', g]], [], [], eng]; return [[['SPEED', g]], [['G/S', g]], [['LOC', g]], [['CAT 1', w]], eng];
}
function pfdOf(r) {
  const ph = PHS(), cr = ph === 'crz', ias = cr ? 268 + (r.kt - 459) * 0.6 : r.kt, app = ph === 'app' && r.lev !== 'TOGA' && r.ph === 'app', he = app ? clamp((r.ft - pathFt(r.x)) * 0.16, -45, 45) : clamp((r.gam < -0.5 && !app ? -r.gam * 8 : 0) * -1, -45, 45);
  return { pwr: 1, roll: r.bank * DEG, pitch: r.pitch, slip: 0, fd: r.ph === 'roll' || r.ph === 'land' ? 0 : 1, fdp: he, fdr: clamp((app ? -r.z * 700 : 0) - r.bank * 1.4, -50, 50), ias, iasT: Math.round(cr ? 268 : r.ph === 'ga' || ph === 'hold' ? 200 : ph === 'app' ? VAPP : V2), spdMan: false, vmax: cr ? 305 : cfgv(VFE, Math.max(r.conf, r.confT)), vls: cr ? 214 : cfgv(VLS, r.conf), trend: 0, mach: cr ? 0.78 : 0, alt: r.ft, altT: cr ? 35000 : MAA, altMan: true, gnd: r.ft < THR_FT + 2500, vs: r.vs, hdg: r.trk, trk: r.trk, fma: fmaOf(r, ph), std: cr, ils: null };
}
function extras(d, r) {
  if (PHS() === 'crz') return; const x = d.x, agl = r.ft - THR_FT; x.textBaseline = 'middle';
  if (PHS() === 'app' && r.ph === 'app') { const he = clamp((r.ft - pathFt(r.x)) / (12 + Math.max(0, r.x - GS.x) * 1000 * 0.0063 / 0.3048), -2.2, 2.2), lz = clamp(r.z * 1000 / (52 + (r.x - THR27.x) * 16), -2.2, 2.2), dia = (a, b) => { x.strokeStyle = DC.m; x.lineWidth = 3; x.beginPath(); x.moveTo(a, b - 9); x.lineTo(a + 8, b); x.lineTo(a, b + 9); x.lineTo(a - 8, b); x.closePath(); x.stroke(); }; x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(349, 178, 18, 144); x.fillRect(166, 380, 144, 18); x.strokeStyle = DC.w; x.lineWidth = 2; for (const k of [-2, -1, 1, 2]) for (const [a, b] of [[358, 250 + k * 30], [238 + k * 30, 389]]) { x.beginPath(); x.arc(a, b, 3.4, 0, TAU); x.stroke(); } dia(358, 250 + he * 30); dia(238 + lz * 30, 389); }
  if (agl < 2500 && r.ph !== 'roll' && r.ph !== 'land') AK.tx(x, String(agl < 50 ? Math.round(agl) : Math.round(agl / 10) * 10), 238, 366, DC.g, 27, 'center', 700);
}
let scrT = -1e9, ewT = -1e9;
function drawScreens(now, force) {
  if (S.mode === 'me' || (!force && now - scrT < 80 && now > scrT)) return; scrT = now; const r = S.ac, ps = pfdOf(r); for (const d of AK.DU.pfd) { AK.drawPFD(d, ps); extras(d, r); AK.duEnd(d); } insG.drawImage(AK.DU.pfd[0].cv, 0, 0, 560, 560);
  if (!inside || (!force && now - ewT < 250 && now > ewT)) return; ewT = now; AK.drawISIS(AK.DU.isis, ps); const n2 = n => 0.6 + n * 0.38, i = Math.round(r.confT), sf = [[0, 0], [18, 0], [18, 10], [22, 14], [22, 21], [27, 25]][i];
  AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [r.nl, r.nr], n2: [n2(r.nl), n2(r.nr)], thr: Math.max(...levA), lim: r.lev === 'TOGA' ? ['TOGA', '92.0%'] : ['CLB', '86.0%'], fob: Math.round(r.fuel / 10) * 10, slat: sf[0] / 27, flap: sf[1] / 25, conf: ['0', '1', '1+F', '2', '3', 'FULL'][i], memo: [] });
  if (!drawScreens.nd) { drawScreens.nd = true; const m = Object.assign({}, ps, { gs: 140, tas: 146, air: true, rng: 20 }); AK.DU.nd.forEach(d => AK.drawND(d, m)); AK.drawSD(AK.DU.sd, { pwr: 1, page: 'hyd', hyd: [3000, 3000, 3000], ptu: 0, rat: 0, eng: [1, 1], bluePump: 1, yelec: 0, tat: 12, sat: 11, gw: 75000 }); }
}
function liveCockpit(r) { const C_ = AK.COCKPIT; THR2.forEach((q, i) => { q.g.rotation.z = -0.30 + levA[i] * 0.65; }); if (C_.flap) C_.flap.rotation.z = 0.28 - [0, 1, 1, 2, 3, 4][clamp(Math.round(r.confT), 0, 5)] * 0.14; (AK.mov.gearLever || []).forEach(g => { g.position.y = r.gearT ? -0.045 : 0.045; }); if (C_.sb) C_.sb.rotation.z = 0.30; }
let instK = '';
function drawInst() { const f = $('#inst'), show = S.inst && !S.quiz && S.mode !== 'me' && !(FRONT.includes(S.view) && matchMedia('(max-width:820px)').matches); if (String(show) !== instK) { instK = String(show); f.hidden = !show; stage.classList.toggle('noinst', !show); } }

/* ---------- Kurven im Menü ---------- */
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function chartBase(id, W_, H_) { const c = $(id); if (!c || !c.offsetParent) return null; if (c.width !== W_ * 2) { c.width = W_ * 2; c.height = H_ * 2; } const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W_, H_); g.font = '600 11px Inter, system-ui, sans-serif'; return g; }
// Schreckreflex: Balken je Körperteil, Beginn der Muskelantwort (Messwerte, kräftig) und Dauer im Modell (blass)
function drawMs() {
  const W_ = 340, H_ = 218, g = chartBase('#msC', W_, H_); if (!g) return; const L = 74, R_ = 10, X = m => L + Math.pow(clamp(m, 0, 1500) / 1500, 0.55) * (W_ - L - R_), mu = css('--ar-muted'), tx = css('--ar-text'), bd = css('--ar-border'), ms = msOf(S.t), rows = REF.map(q => [q.n, q.a, q.b, LAST[S.amp], '#ff5a2a']).concat([['Thinking', THINK, THINK, 1500, '#37a0ff']]);
  g.textBaseline = 'middle'; g.textAlign = 'center'; for (const m of [0, 50, 100, 200, 500, 1000, 1500]) { g.strokeStyle = bd; g.lineWidth = 1; g.beginPath(); g.moveTo(X(m), 8); g.lineTo(X(m), H_ - 34); g.stroke(); g.fillStyle = mu; g.fillText(m + '', X(m) - (m === 1500 ? 8 : 0), H_ - 24); } g.fillText('ms after the bang', (L + W_) / 2, H_ - 9);
  rows.forEach(([n, a, b, e, c], i) => { const y = 21 + i * 28; g.textAlign = 'left'; g.fillStyle = tx; g.font = '600 12px Inter, system-ui, sans-serif'; g.fillText(n, 4, y); g.fillStyle = c; const eE = i === 0 ? 330 : e; g.globalAlpha = 0.22; g.fillRect(X(a), y - 8, X(eE) - X(a), 16); g.globalAlpha = 1; if (b > a) g.fillRect(X(a), y - 8, X(b) - X(a), 16); else g.fillRect(X(a), y - 8, 4, 16); });
  if (S.mode === 'ms' && ms >= 0) { g.strokeStyle = tx; g.lineWidth = 2; g.beginPath(); g.moveTo(X(ms), 6); g.lineTo(X(ms), H_ - 34); g.stroke(); }
}
// Denkvermögen nach dem Schreck
const HOWN = { act: ['Act at once', '#e0364b'], cool: ['Fly, then COOL', '#1d6fe0'], brief: ['Briefed before', '#16a34a'] };
function drawCog() {
  const W_ = 340, H_ = 190, g = chartBase('#cgC', W_, H_); if (!g) return; const L = 42, B = 32, X = t => L + (t + 3) / 43 * (W_ - L - 8), Y_ = v => 10 + (1 - v) * (H_ - 10 - B), mu = css('--ar-muted'), bd = css('--ar-border'); g.textBaseline = 'middle';
  g.textAlign = 'right'; for (const v of [0, 0.5, 1]) { g.strokeStyle = bd; g.beginPath(); g.moveTo(L, Y_(v)); g.lineTo(W_ - 8, Y_(v)); g.stroke(); g.fillStyle = mu; g.fillText(v * 100 + ' %', L - 5, Y_(v)); } g.textAlign = 'center'; for (const t of [0, 10, 20, 30, 40]) g.fillText(t + '', X(t) - (t === 40 ? 6 : 0), H_ - B + 11); g.fillText('seconds after the bang', (L + W_) / 2, H_ - 7);
  for (const k in HOWN) { g.strokeStyle = HOWN[k][1]; g.lineWidth = 2.5; g.beginPath(); for (let t = -3; t <= 40; t += 0.25) g[t === -3 ? 'moveTo' : 'lineTo'](X(t), Y_(cog(t, k))); g.stroke(); }
}
