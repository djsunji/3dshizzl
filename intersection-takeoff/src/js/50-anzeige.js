// Anzeigen: Karte oben rechts, Ansage, Menü «Take-off» (Urteil, Vergleich der Einmündungen, V1-Bereich, Ablauf), «Line-up» und «Wake».
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement);
  return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const r5 = m => fmt(Math.round(m / 5) * 5), WHY = { field: 'runway too short', climb: 'climb limit', obst: 'obstacle', brake: 'brakes', tyre: 'tyres', struct: 'maximum take-off mass' };

/* ---------- Karte oben rechts ---------- */
const hudCv = $('#hudCv'), H_OK = '#5fe39a', H_AM = '#ffb52e', H_BAD = '#ff7a85';
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height, s = cur.a, ph = phone(); g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H); if (!s) return; let rows, foot, ttl, few;
  if (S.mode === 'line') {
    const U = RUN.U, u = cur.u, now = u.x < 0 ? 0 : u.x, dn = settled(); ttl = 'Lining up'; rows = [['Aircraft', U.A.n], ['Nose wheels', Math.abs(u.d) < 1 ? 'straight' : `${Math.round(Math.abs(u.d))}° ${u.d > 0 ? 'left' : 'right'}`], ['Heading', String(Math.round((270 + u.a + 360 - 0.01) % 360) || 360).padStart(3, '0') + '°'], ['Main wheels', dn ? U.L.toFixed(1) + ' m' : '…', dn ? H_AM : null], ['Nose wheels at', dn ? U.N.toFixed(1) + ' m' : '…', dn ? '#8fb8ff' : null]]; few = [0, 1, 3, 4]; if (ph) rows[4][0] = 'Nose';
    foot = !dn ? ['Turning onto the runway', '#e4ebf5'] : U.tight ? [`Nose wheels ${U.clear.toFixed(1)} m from the edge`, H_BAD] : [`${U.L.toFixed(1)} m less to fly, ${U.N.toFixed(1)} m to stop`, H_AM];
  } else if (S.mode === 'wake') {
    const w = RUN.W, wait = Math.max(0, S.w.sep - S.t), ag = Math.max(0, S.t - HVT); ttl = 'Behind a heavy aircraft'; rows = [['From', S.w.pos === 'A' ? 'A, full length' : S.w.pos + ', intersection'], ['Waiting time', S.w.sep / 60 + ' min'], [wait > 0 ? 'Still to wait' : 'Speed', wait > 0 ? mmss(wait) : Math.round(s.v) + ' kt'], ['Wake strength', Math.round(IS.wakeK(ag) * 100) + ' %', IS.wakeK(ag) > 0.4 ? H_BAD : H_AM], ['Height', fmt(s.h / FT) + ' ft']]; few = [1, 2, 3];
    foot = wait > 0 ? ['Holding short', '#e4ebf5'] : w.hit ? ['Climbs through the wake', H_BAD] : ['Climbs above the wake', H_OK];
  } else if (S.mode === 'offer' && !TR.done) { const O = TR.O; ttl = 'At the holding point'; rows = [['Mass', tons(O.q.m) + ' t'], ['Runway', O.q.sfc === 'wet' ? 'wet' : 'dry', O.e.now && O.e.now.sfc ? H_AM : null], ['Wind', windTxt(O.q.wind), O.e.now && O.e.now.wind ? H_AM : null], ['Tower offers', O.e.off, H_AM], ['Numbers for', O.e.have.join(', ')]]; few = [0, 1, 3, 4]; foot = ['Your answer?', '#e4ebf5']; }
  else {
    const left = RW.L - s.x, F = RUN.a, pos = F.q.pos, held = S.view === 'sign'; ttl = `Runway 27 from ${pos}`; rows = held ? [['TORA', fmt(RW.L - F.base) + ' m'], ['TODA', fmt(RW.clear - F.base) + ' m'], ['ASDA', fmt(RW.L - F.base) + ' m'], ['Behind you', fmt(F.base) + ' m', F.base ? H_AM : null]] : [['Speed', Math.round(s.v) + ' kt'], s.h > 1 ? ['Height', fmt(s.h / FT) + ' ft'] : [left < 0 ? 'Past the end' : 'Runway left', r5(Math.abs(left)) + ' m', left < 0 ? H_BAD : left < 300 && s.v > 30 ? H_AM : null], ['Numbers for', P0.q.pos + (P0.q.sfc !== F.q.sfc ? ', ' + P0.q.sfc : ''), P0.q.pos !== pos ? H_BAD : null], ['Thrust', flexOn() ? `Flex ${P0.flex}°` : 'TOGA'], ['Mass', tons(F.q.m) + ' t']]; few = [0, 1, 2]; foot = [`V1 ${Math.round(P0.v1)}  ·  VR ${Math.round(P0.vr)}  ·  V2 ${Math.round(P0.v2)}`, P0.ok ? '#e4ebf5' : H_BAD];
  }
  setOut('#hudT', ttl); const use = ph ? rows.filter((r, i) => few.includes(i)) : rows, rh = ph ? (use.length > 3 ? 56 : 66) : 45, f = ph ? 31 : 25;
  g.textBaseline = 'alphabetic'; use.forEach((r, i) => { const y = (ph ? 44 : 38) + i * rh; g.textAlign = 'left'; g.fillStyle = '#9fb0c6'; g.font = FNT(600, f - 2); g.fillText(r[0], 14, y, W * 0.52); g.textAlign = 'right'; g.fillStyle = r[2] || '#fff'; g.font = FNT(700, f); g.fillText(r[1], W - 14, y, W * 0.52); });
  g.fillStyle = '#1b2433'; g.fillRect(0, H - 60, W, 60); g.textAlign = 'center'; g.fillStyle = foot[1]; let z = ph ? 31 : 25; g.font = FNT(800, z); while (g.measureText(foot[0]).width > W - 20 && z > 14) g.font = FNT(800, --z); g.fillText(foot[0], W / 2, H - 21);
}
const windTxt = w => w ? Math.abs(w) + ' kt ' + (w > 0 ? 'headwind' : 'tailwind') : 'calm';

/* ---------- Ansage ---------- */
const callEl = $('#call');
const say = (e, F) => ({ fail: ['amber', 'Engine failure'], toga: ['pink', 'Noticed: full thrust'], v1: ['blue', F.o.ev === 'stop' ? 'V1: stop' : 'V1'], vr: ['', 'Rotate'], lof: ['green', 'Lift-off'], scr: ['green', '35 ft'], gear: null, end: e.h > 0 ? [e.h < 10 ? 'red' : 'green', `Runway end at ${Math.round(e.h / FT)} ft`] : ['red', `Off the end at ${Math.round(e.v)} kt`], out: ['red', 'Off the end'], stopped: F.off ? ['red', `Stopped ${r5(-F.stopLeft)} m past the end`] : ['green', `Stopped, ${r5(F.stopLeft)} m left`] })[e.k];
function updCall() {
  let c = null; if (S.mode === 'wake') { const hx = S.t; c = hx < S.w.sep - 1 ? S.t > HVT && S.t < HVT + 4 ? ['blue', 'Heavy airborne'] : S.t > HVT + 8 ? ['amber', 'Waiting, time runs faster'] : null : S.t < S.w.sep + 4 ? ['green', 'Take-off'] : null; }
  else if (S.mode === 'run' && S.view !== 'sign' || S.mode === 'offer' && TR.done) { let e = null; for (const x of RUN.a.ev) if (say(x, RUN.a) && x.t <= S.t + 1e-6 && (S.t - x.t < 2.4 * Math.max(1, S.rate) || /stopped|out/.test(x.k))) e = x; c = e ? say(e, RUN.a) : null; }
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b>` : '';
}

/* ---------- Menü «Take-off» ---------- */
function verdict() {
  const F = RUN.a, wr = wrongNum(), n = wr ? `Numbers for ${S.num}, aircraft at ${S.q.pos}. ` : '';
  if (!P0.ok) return ['bad', 'No take-off allowed', `${n}At ${tons(P0.q.m)} t the limit is the ${P0.why === 'field' ? 'runway' : WHY[P0.why]}. The pink aircraft shows what full thrust would do.`];
  if (S.ev === 'stop') return F.off ? ['bad', F.stopLeft === null ? 'Not stopped after 300 m of overrun' : `Stopped ${r5(-F.stopLeft)} m past the end`, `${n}It crosses the runway end at ${Math.round(F.vEnd)} kt.`] : [wr && F.stopLeft < 150 ? 'warn' : 'ok', `Stopped with ${r5(F.stopLeft)} m left`, n + (wr ? 'Less than the rules want.' : 'Engine failure 1 s before V<sub>1</sub>, no reverse thrust counted on the dry runway.')];
  if (F.off) return ['bad', 'Still on the ground at the runway end', `${n}The end comes at ${Math.round(F.vEnd || F.get('end').v)} kt.`]; const ft = F.endFt === null ? null : Math.round(F.endFt), low = S.ev === 'go' ? F.margin < 0 || wr && ft < 15 : ft < 35;
  return [low ? 'bad' : wr ? 'warn' : 'ok', `${ft} ft over the runway end`, `${n}Lift-off with ${r5(F.lofLeft)} m left${S.ev === 'go' ? ' on one engine' : ''}.${wr && !low ? ' Nothing looks wrong as long as both engines run.' : ''}`];
}
// Drei Pisten untereinander: hinter dem Flugzeug, Aufrollen, gebraucht, übrig
function drawPosChart(cvs) {
  const B = chartBase(cvs), { g, ink, muted } = B, W = cvs.width, H = cvs.height, L = 52, R = W - 14, X = m => L + (R - L) * m / 3000; g.textBaseline = 'middle';
  IS.POS.forEach((p, i) => { const y = 40 + i * 92, h = 34, n = IS.calc(Object.assign({}, S.q, { pos: p }), S.al), b = RT.RWY[p] || 0, bar = (a, z, c) => { g.fillStyle = c; g.fillRect(X(a), y, Math.max(1, X(z) - X(a) - 1), h); }; const on = p === S.q.pos;
    g.fillStyle = on ? '#d6246e' : muted; g.font = FNT(800, 26); g.textAlign = 'center'; g.fillText(p, 26, y + h / 2); if (b) bar(0, b, PH.beh[0]); const a0 = b + 12.6; bar(b, b + 29.5, PH.lup[0]);
    if (n.ok) { const asd = Math.min(n.need.asd, RW.L - a0); bar(b + 29.5, b + 29.5 + asd, PH.acc[0]); if (b + 29.5 + asd < RW.L) bar(b + 29.5 + asd, RW.L, '#7fd6a4'); } else { bar(b + 29.5, RW.L, C.bad); }
    g.font = FNT(600, 18); g.textAlign = 'left'; g.fillStyle = ink; g.fillText(n.ok ? `Stop needs ${fmt(Math.round(n.need.asd / 10) * 10)} of ${fmt(Math.floor(n.corr.asda))} m` : `Not allowed: ${WHY[n.why]}`, X(b) + 2, y + h + 17); if (on) { g.strokeStyle = '#d6246e'; g.lineWidth = 3; g.strokeRect(X(b) - 2, y - 3, X(RW.L) - X(b) + 4, h + 6); } });
}
// Erlaubter Bereich von V1 je Ort
function drawV1Chart(cvs) {
  const B = chartBase(cvs), { g, ink, muted, grid } = B, W = cvs.width, H = cvs.height, L = 52, R = W - 20, N = IS.POS.map(p => IS.calc(Object.assign({}, S.q, { pos: p }), S.al)), v0 = 100, v1 = Math.max(155, Math.ceil(N[0].vr / 5) * 5 + 5), X = v => L + (R - L) * clamp((v - v0) / (v1 - v0), 0, 1); g.textBaseline = 'middle'; g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.font = FNT(600, 17); g.textAlign = 'center'; for (let v = v0; v <= v1; v += 10) { g.beginPath(); g.moveTo(X(v), 16); g.lineTo(X(v), H - 36); g.stroke(); g.fillText(v, X(v), H - 20); }
  N.forEach((n, i) => { const y = 34 + i * 48; g.fillStyle = IS.POS[i] === S.q.pos ? '#d6246e' : muted; g.font = FNT(800, 24); g.fillText(IS.POS[i], 26, y); if (!n.ok) { g.fillStyle = C.bad; g.font = FNT(700, 18); g.textAlign = 'left'; g.fillText('no V1 fits', L + 8, y); g.textAlign = 'center'; return; } g.fillStyle = '#1d6fe0'; g.fillRect(X(n.lo) - 2, y - 11, Math.max(5, X(n.hi) - X(n.lo) + 4), 22); g.fillStyle = '#d6246e'; g.beginPath(); g.arc(X(n.v1), y, 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); g.fillStyle = ink; g.fillRect(X(n.vr) - 2, y - 15, 4, 30); });
}
function evList(host, F) {
  const E = F.ev.filter(e => say(e, F)); host.innerHTML = E.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${mmss(e.t)}</span><b>${say(e, F)[1]}</b><small>${e.x > RW.L ? r5(e.x - RW.L) + ' m past the end' : r5(RW.L - e.x) + ' m to the end'} · ${Math.round(e.v)} kt</small></button>`).join('');
  host.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { if (S.view === 'sign') go('over'); setTime(+b.dataset.t + 0.01); S.play = false; syncUi(); }));
}
function markEv(host) { let last = null; host.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t) last = b; }); if (last) last.classList.add('now'); }
let evBuilt = null;
function runPanel() {
  if (S.mode !== 'run') return; const v = verdict(), e = $('#rnVerdict'); e.className = 'verdict ' + v[0]; setHtml(e, `<b>${v[1]}</b>${v[2]}`); drawPosChart($('#rnCv')); drawV1Chart($('#rnV1'));
  const row = (n, f) => `<tr><td>${n}</td>${IS.POS.map(p => `<td${p === S.q.pos ? ' class="ok"' : ''}>${f(p, IS.calc(Object.assign({}, S.q, { pos: p }), S.al))}</td>`).join('')}</tr>`;
  setHtml('#rnTab', `<tr><th></th>${IS.POS.map(p => `<th>${p}</th>`).join('')}</tr>` + row('TORA, m', p => fmt(RW.L - (RT.RWY[p] || 0))) + row('Highest mass, t', p => tons(IS.rtom(Object.assign({}, S.q, { pos: p }), S.al).m)) + row('V<sub>1</sub>, kt', (p, c) => c.ok ? Math.round(c.v1) : '–') + row('V<sub>R</sub>, kt', (p, c) => c.ok ? Math.round(c.vr) : '–') + row('V<sub>2</sub>, kt', (p, c) => c.ok ? Math.round(c.v2) : '–') + row('Thrust', (p, c) => c.ok ? c.flex === null ? 'TOGA' : 'Flex ' + c.flex + '°' : '–'));
  if (evBuilt !== RUN.a) { evBuilt = RUN.a; evList($('#rnEv'), RUN.a); } markEv($('#rnEv'));
}

/* ---------- Menü «Line-up» ---------- */
function linePanel() {
  if (S.mode !== 'line') return; const U = RUN.U, q = IS.luOf(S.lu.ac, 'tight', U.A.st, U.A.X), d = U.L - q.L, e = $('#luVerdict'); e.className = 'verdict ' + (U.tight ? 'bad' : d > 5 ? 'warn' : 'ok');
  setHtml(e, `<b>${U.L.toFixed(1)} m and ${U.N.toFixed(1)} m used</b>${U.tight ? `The nose wheels come within ${U.clear.toFixed(1)} m of the runway edge. That is too close.` : S.lu.man === 'back' ? 'Turned round on the runway at its start.' : d > 1 ? `${Math.round(d)} m more than the tight turn in the table.` : d < -1 ? 'Shorter than the table, because the main wheels run closer to the edge.' : 'As in the manufacturer’s table.'}`);
  setHtml('#luTab', `<tr><td>TORA after lining up</td><td>${(RW.L - (RT.RWY[S.q.pos] || 0) - U.L).toFixed(0)} m</td></tr><tr><td>TODA</td><td>${(RW.clear - (RT.RWY[S.q.pos] || 0) - U.L).toFixed(0)} m</td></tr><tr><td>ASDA</td><td>${(RW.L - (RT.RWY[S.q.pos] || 0) - U.N).toFixed(0)} m</td></tr>`);
}
function buildLuTable() { const f = v => v === null ? '–' : v.toFixed(1); $('#luAir').innerHTML = '<tr><th></th><th>90° TORA</th><th>90° ASDA</th><th>180° TORA</th><th>180° ASDA</th></tr>' + IS.TABLE.map(r => `<tr${/A321|A350-900/.test(r[0]) ? ' class="now"' : ''}><td>${r[0]}</td>${r.slice(1).map(v => `<td>${f(v)}</td>`).join('')}</tr>`).join(''); }
