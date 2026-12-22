// Anzeigen: Karte oben rechts (Höhe, Fahrt, Schub, Klappen, Pegel im Dorf), Ansage oben links, Farbskala, Menü mit Tabellen und Grafiken.
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement);
  return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function rrect(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ---------- Karte oben rechts ---------- */
const hudCv = $('#hudCv'), CF = ['0', '1', '1+F', '2', '3', 'FULL'];
const cutYet = k => !!RUNS[k] && RUNS[k].R.E.some(e => e.k === 'cut' && e.t <= S.t);
const thrName = (s, k) => S.mode === 'dep' ? (cutYet(k) ? 'Climb' : 'Take-off') : s.phase === 'gnd' || s.T < 24e3 ? 'Idle' : s.T < 42e3 ? 'Low' : 'Power';
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height; g.clearRect(0, 0, W, H); g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H);
  const K = ['a', 'b'].filter(k => cur[k]); if (!K.length) return;
  const two = K.length > 1, cx = i => two ? (i ? 332 : 218) : 332;
  g.textBaseline = 'alphabetic'; K.forEach((k, i) => { g.fillStyle = k === 'a' ? '#ff7db3' : '#7db4ff'; g.textAlign = 'right'; g.font = FNT(800, 23); g.fillText(nameOf(k), cx(i) + 34, 32); });
  const vs = s => (s.gam > 0 ? '+' : s.gam < -0.001 ? '−' : '') + fmt(Math.abs(Math.sin(s.gam) * s.v * KT / FT * 60 / 100) * 100);
  const rows = [['Height', s => fmt(s.h / FT / 10) * 1 === 0 ? '0' : fmt(Math.round(s.h / FT / 10) * 10), 'ft'], ['Speed', s => String(Math.round(s.v)), 'kt'], ['Climb', vs, 'fpm'], ['Thrust', thrName, ''], ['Flaps', s => CF[Math.round(s.conf)], ''], ['Gear', s => s.gear > 0.98 ? 'Down' : s.gear < 0.02 ? 'Up' : 'Moving', '']];
  if (S.mode === 'arr') rows[2][0] = 'Vertical';
  // Handy: nur Höhe, Schub und Klappen, dafür gross
  const ph = phone(), use = ph ? rows.filter(r => /Height|Thrust|Flaps/.test(r[0])) : rows, rh = ph ? 52 : 32, f1 = ph ? 30 : 21, f2 = ph ? 32 : 23;
  use.forEach(([n, f, u], r) => { const y = (ph ? 88 : 66) + r * rh; g.fillStyle = '#9fb0c6'; g.textAlign = 'left'; g.font = FNT(600, f1); g.fillText(n + (u && !ph ? ' ' + u : ''), 14, y); g.textAlign = 'right'; g.font = FNT(700, f2); g.fillStyle = '#fff'; K.forEach((k, i) => g.fillText(f(cur[k], k), cx(i) + 34, y)); });
  // Pegel im gewählten Dorf
  const m = MIC[S.mic]; if (!m || m.v.m !== S.mode) return;
  g.fillStyle = '#1b2433'; g.fillRect(0, 242, W, H - 242); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = FNT(800, ph ? 27 : 22); g.fillText(m.v.n, 14, 270); g.fillStyle = '#9fb0c6'; g.font = FNT(600, ph ? 23 : 19); g.fillText('peak dB(A)', 14, 297);
  K.forEach((k, i) => { const L = m.L[k]; if (!L) return; g.textAlign = 'right'; g.fillStyle = dbC(L.live); g.font = FNT(800, ph ? 28 : 24); g.fillText(L.live < 40 ? 'quiet' : Math.round(L.live), cx(i) + 34, 270); g.fillStyle = '#e4ebf5'; g.font = FNT(700, ph ? 27 : 21); g.fillText(L.done ? L.peak.toFixed(1) : '…', cx(i) + 34, 297); });
}

/* ---------- Ansage ---------- */
const callEl = $('#call');
const SAY = { rot: 'Rotate', lof: 'Lift-off', cut: 'Thrust back to climb', acc: 'Nose down, accelerate', clean: 'Flaps and slats up', end: '3,000 ft: procedure ends', tod: 'Idle, continuous descent', level: 'Level at 4,000 ft: thrust up', gs: 'Glide path from below', gear: 'Gear down', full: 'Landing flaps set', thr: 'Threshold' };
function updCall() {
  let e = null, kk = 'a'; if (S.t > 0.5) for (const k of ['a', 'b']) if (RUNS[k]) for (const x of RUNS[k].R.E) if (x.t <= S.t + 1e-6 && S.t - x.t < 2.6 * S.rate && (!e || x.t >= e.t)) { e = x; kk = k; }
  if (S.cert && S.view === 'cert') e = null;
  const c = e ? { k: kk === 'a' ? 'pink' : 'blue', s: nameOf(kk), b: SAY[e.k] || e.b } : null, key = c ? c.k + c.s + c.b : ''; if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}
/* ---------- Farbskala ---------- */
function updScale() {
  const e = $('#scale'), d = S.map === 'diff', key = S.map + S.mode + S.proc + HX.to; if (e._k === key) return; e._k = key; e.hidden = S.map === 'off';
  const hx = HX.to > 1 ? `<span class="hx">heights ×${HX.to}</span>` : '';
  e.innerHTML = (d ? `<b>Quieter with</b><span class="df"><i style="background:${C.a}"></i>${nameOf('a')}</span><span class="df"><i style="background:${C.b}"></i>${nameOf('b')}</span>` : `<b>Peak dB(A)</b><span class="cells">${DBC.map((c, i) => `<i style="background:${c}">${50 + i * 5}</i>`).join('')}</span>`) + hx;
}

/* ---------- Menü ---------- */
function levelTable(id) {
  // bei einem Flug: das andere Verfahren daneben (nur gerechnet, nicht im Bild)
  const dep = S.mode === 'dep', own = dep && S.proc === 'own';
  const c1 = dep ? [job('dep', depP('1')), job('dep', depP('2'))] : [job('arr', arrP('cdo')), job('arr', arrP('step'))], cols = own ? [RUNS.a, ...c1] : c1, hd = own ? ['Own', 'NADP 1', 'NADP 2'] : dep ? ['NADP 1', 'NADP 2'] : ['CDO', 'Stepped'];
  setHtml(id, '<tr><th>Peak level, dB(A)</th>' + hd.map(h => `<th>${h}</th>`).join('') + '</tr>' + VK().map(k => { const v = NA.VIL[k], L = cols.map(c => c.peak[k]), mn = Math.min(...L);
    return `<tr class="${S.mic === k ? 'now' : ''}"><td><b>${v.n}</b><small>${v.s}</small></td>${L.map(x => `<td class="${x - mn < 0.25 && Math.max(...L) - mn > 0.5 ? 'ok' : ''}"><b>${x.toFixed(1)}</b></td>`).join('')}</tr>`; }).join(''));
}
function depPanel() {
  const v = $('#depVerdict'), P1 = job('dep', depP('1')), P2 = job('dep', depP('2'));
  let c = 'ok', h;
  if (S.proc === '1') h = '<b>NADP 1: relief close in</b>Thrust back at 800 ft, V<sub>2</sub> + 10 to 20 kt with take-off flaps to 3,000 ft, then accelerate and clean up.';
  else if (S.proc === '2') h = '<b>NADP 2: relief further out</b>From 800 ft lower the nose, accelerate and retract the flaps; climb thrust with the first retraction.';
  else if (S.proc === 'both') { const d = P1.peak.birch - P2.peak.birch, e = P1.peak.moos - P2.peak.moos; const w = (n, x) => Math.abs(x) < 0.25 ? `same in ${n}` : `NADP ${x < 0 ? 1 : 2} is ${Math.abs(x).toFixed(1)} dB quieter in ${n}`; h = `<b>Each one helps a different village</b>${w('Birchwil', d)}, ${w('Moosegg', e)}.`; }
  else { const q = NA.verdict(S.cut, S.acc); c = q.ok ? 'ok' : 'bad'; h = `<b>${q.b}</b>${q.s}`; }
  v.className = 'verdict ' + c; setHtml(v, h);
  levelTable('#depTab'); drawProfile($('#depCv')); drawUnder($('#depNv'));
}
function arrPanel() {
  const v = $('#arrVerdict'), A = job('arr', arrP('cdo')), B = job('arr', arrP('step')), d = B.peak.hoch - A.peak.hoch;
  const lvl = '5.6 NM level at 4,000 ft with thrust on';
  v.className = 'verdict ' + (S.prof === 'step' ? 'warn' : 'ok');
  setHtml(v, (S.prof === 'cdo' ? '<b>Continuous descent</b>No level segment, idle or near idle down to the final approach.' : S.prof === 'step' ? `<b>Stepped approach</b>${lvl}.` : `<b>CDO is ${d.toFixed(1)} dB quieter in Hochfeld</b>The stepped approach flies ${lvl}.`) + (S.cfg === 'early' ? ' Gear and landing flaps come out 13 to 14 NM before the threshold: more drag, more thrust, more noise.' : ''));
  levelTable('#arrTab'); drawProfile($('#arrCv')); drawUnder($('#arrNv'));
}
// Achsen: Abflug km ab Bremsen lösen, Anflug NM vor der Schwelle
function axes(cvs, ymax, yst, yl, y0) {
  const B = chartBase(cvs), { g, muted, grid, ink } = B, W = cvs.width, H = cvs.height, L = 66, R = W - 14, Tp = 30, Bo = H - 42, dep = S.mode === 'dep'; y0 = y0 || 0;
  const X = x => dep ? L + (R - L) * x / 26000 : L + (R - L) * (x / NM + 26) / 26, Y = v => Bo - (Bo - Tp) * (v - y0) / (ymax - y0);
  g.font = FNT(600, 17); g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.textBaseline = 'middle'; g.textAlign = 'right';
  for (let v = y0; v <= ymax + 1e-6; v += yst) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.fillText(fmt(v), L - 8, Y(v)); }
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if (dep) for (let k = 0; k <= 25; k += 5) g.fillText(k + (k === 25 ? ' km' : ''), Math.min(X(k * 1000), R - 24), H - 16); else for (let k = 25; k >= 0; k -= 5) g.fillText(k + (k === 0 ? ' NM' : ''), Math.min(X(-k * NM), R - 20), H - 16);
  g.textAlign = 'left'; g.fillText(yl, 6, 18);
  g.setLineDash([3, 5]); g.strokeStyle = muted; let lastX = -99; for (const k of VK()) { const v = NA.VIL[k]; if (v.z) continue; const x = X(v.x); g.beginPath(); g.moveTo(x, Tp); g.lineTo(x, Bo); g.stroke(); g.fillStyle = ink; g.textAlign = 'center'; g.font = FNT(700, 16); g.fillText(v.n, clamp(x, 100, R - 40), 18); lastX = x; } g.setLineDash([]);
  return Object.assign(B, { X, Y, L, R, Tp, Bo });
}
function pairs() { const dep = S.mode === 'dep', a = job(S.mode, dep ? depP('1') : arrP('cdo')), b = job(S.mode, dep ? depP('2') : arrP('step')), bo = isBoth(), l = [[a, C.a, bo || S.proc === '1' && dep || S.prof === 'cdo' && !dep], [b, C.b, bo || isB()]]; if (dep && S.proc === 'own') { l[0][2] = l[1][2] = false; l.push([RUNS.a, '#7c3aed', true]); } return l.sort((p, q) => p[2] - q[2]); }
function line(A, pts, c, on) { const { g } = A; g.strokeStyle = c; g.globalAlpha = on ? 1 : 0.35; g.lineWidth = on ? 4.5 : 2.5; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.globalAlpha = 1; }
function drawProfile(cvs) {
  const dep = S.mode === 'dep', A = axes(cvs, dep ? 6000 : 8000, 2000, 'ft', 0), { g, X, Y, L, R, muted } = A;
  if (dep) for (const h of [800, 3000]) { g.strokeStyle = '#e8a10c'; g.setLineDash([8, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(L, Y(h)); g.lineTo(R, Y(h)); g.stroke(); g.setLineDash([]); g.fillStyle = muted; g.textAlign = 'right'; g.font = FNT(600, 15); g.fillText(fmt(h) + ' ft', R - 2, Y(h) - 5); }
  for (const [j, c, on] of pairs()) { line(A, j.R.tr.filter((_, i) => i % 6 === 0).map(o => [X(dep ? o.s : Math.min(0, o.x)), Y(o.h / FT)]), c, on); }
  for (const k of ['a', 'b']) if (cur[k]) { g.fillStyle = S.proc === 'own' && dep ? '#7c3aed' : C[k]; g.beginPath(); g.arc(X(dep ? cur[k].s : Math.min(0, cur[k].x)), Y(cur[k].h / FT), 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); }
}
function drawUnder(cvs) {
  const A = axes(cvs, 90, 10, 'dB(A)', 40), { X, Y } = A;
  for (const [j, c, on] of pairs()) line(A, j.under.filter(p => p[1] > 38).map(p => [X(p[0]), Y(clamp(p[1], 40, 90))]), c, on);
}
function evList(host, E, k) { host.innerHTML = E.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${mmss(e.t)}</span><b>${e.b}</b><small>${[S.mode === 'dep' || e.h > 20 ? ft(e.h) : '', e.s].filter(Boolean).join(' · ')}</small></button>`).join(''); host.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t + 0.01); S.play = false; syncUi(); })); }
function markEv(host) { let last = null; host.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t) last = b; }); if (last) last.classList.add('now'); }
