// Anzeigen: Karte oben rechts, Ansage, Menü «Calculate» (Unterlagen, Urteil, Vergleich) und Menü «Checks» (welche Kontrolle hilft).
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const r5 = m => fmt(Math.round(m / 5) * 5);

/* ---------- Karte oben rechts ---------- */
const hudCv = $('#hudCv'), H_OK = '#5fe39a', H_AM = '#ffb52e', H_BAD = '#ff7a85';
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height, s = cur.a, ph = phone(), F = RUN.a; g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H); if (!s) return; const left = RW.L - s.x, hot = s.h < 1 && s.th > s.lim - 1.5;
  const rows = [['Speed', Math.round(s.v) + ' kt'], s.h > 1 ? ['Height', fmt(s.h / FT) + ' ft'] : [left < 0 ? 'Past the end' : 'Runway left', r5(Math.abs(left)) + ' m', left < 0 ? H_BAD : left < 400 && s.v > 30 && S.o.fail !== 'stop' ? H_AM : null], ['Pitch', s.th.toFixed(1) + '°', hot ? H_BAD : null], ['Thrust', Math.round(s.lev * 100) + ' %', s.lev > 0.3 && s.lev < 0.85 ? H_AM : null], ['Mass, real', tons(S.q.m) + ' t'], ['Mass, typed', tons(S.e.m) + ' t', S.e.m !== S.q.m ? H_BAD : null]];
  const use = ph ? rows.slice(0, 3) : rows, rh = ph ? 62 : 39, f = ph ? 33 : 24; setOut('#hudT', 'Take-off');
  g.textBaseline = 'alphabetic'; use.forEach((r, i) => { const y = (ph ? 56 : 36) + i * rh; g.textAlign = 'left'; g.fillStyle = '#9fb0c6'; g.font = FNT(600, f - 2); g.fillText(r[0], 14, y, W * 0.52); g.textAlign = 'right'; g.fillStyle = r[2] || '#fff'; g.font = FNT(700, f); g.fillText(r[1], W - 14, y, W * 0.5); });
  g.fillStyle = '#1b2433'; g.fillRect(0, H - 60, W, 60); g.textAlign = 'center'; const p = S.fms, t = p ? `V1 ${Math.round(p.v1)}  ·  VR ${Math.round(p.vr)}  ·  V2 ${Math.round(p.v2)}` : 'FMS: no speeds yet'; g.fillStyle = p ? '#e4ebf5' : H_AM; let z = ph ? 31 : 25; g.font = FNT(800, z); while (g.measureText(t).width > W - 20 && z > 14) g.font = FNT(800, --z); g.fillText(t, W / 2, H - 21); void F;
}

/* ---------- Ansage ---------- */
const callEl = $('#call');
const say = e => { const F = RUN.a; return { kt100: ['', '100 knots'], v1: S.o.fail === 'stop' ? ['amber', 'Engine failure: STOP'] : S.o.fail === 'go' ? ['amber', 'V1, engine failure: continue'] : ['blue', 'V1'], vr: ['', 'Rotate'], tail: ['red', `Tail strike at ${Math.round(e.v)} kt`], toga: ['amber', 'TOGA: full thrust'], lof: [F.lof && F.lof.x > RW.L ? 'red' : 'green', F.lof && F.lof.x > RW.L ? 'Airborne after the runway end' : 'Lift-off'], end: F.lof && F.lof.x < RW.L ? [F.endFt < 35 ? 'red' : 'blue', `${r5(F.endFt)} ft over the runway end`] : ['red', 'Off the end'], loc: e.hit ? ['red', 'Hits the localizer antenna'] : null, out: ['red', 'Off the end, not flying'], stopped: F.off ? ['red', `Stopped ${r5(e.x - RW.L)} m past the end`] : ['green', `Stopped, ${r5(RW.L - e.x)} m left`] }[e.k]; };
function updCall() {
  let e = null; if (!RUN.a.park && S.view !== 'inside' && S.view !== 'efb' && !(S.mode === 'catch' && !CT.done)) for (const x of RUN.a.ev) if (x.t <= S.t + 1e-6 && say(x) && (S.t - x.t < 2.4 * Math.max(1, S.rate) || /stopped|out/.test(x.k))) if (!(e && /tail|loc/.test(e.k) && /lof/.test(x.k) && S.t - e.t < 1.6)) e = x;
  const c = e ? say(e) : null, key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b>` : '';
}

/* ---------- Menü «Calculate» ---------- */
const docRow = (n, v) => `<tr><td>${n}</td><td>${v}</td></tr>`;
const docs = q => `<div class="doc"><h4>Loadsheet</h4><table>${docRow('Zero fuel mass', tons(q.zfm) + ' t')}${docRow('Take-off mass', '<b>' + tons(q.m) + ' t</b>')}</table></div><div class="doc"><h4>ATIS</h4><table>${docRow('Wind', windTxt(q.wind) + (q.wind ? ' kt' : ''))}${docRow('Runway', q.sfc === 'wet' ? 'Wet' : 'Dry')}${docRow('OAT', valTxt('oat', q.oat) + ' °C')}${docRow('QNH', q.qnh + ' hPa')}</table></div><div class="doc wide"><h4>Clearance and flap lever</h4><table>${docRow('Line up', 'Runway 27, ' + EF.POSN[q.pos])}${docRow('Flap lever', RT.FLAP[q.flap].n)}</table></div>`;
function verdict() {
  const F = RUN.a, d = EF.diff(S.q, S.e), A = EF.calc(S.q), f = S.fms; if (!f) return ['', 'The FMS is empty', 'Type the numbers on the tablet, calculate, then enter the result into the FMS.'];
  const right = A.ok && f.v1 === A.v1 && f.vr === A.vr && f.v2 === A.v2 && f.T === A.T, low = 'The aircraft '; let t, b, c = 'bad';
  if (S.o.fail === 'stop') { t = F.off ? 'Off the end' : `Stopped with ${r5(RW.L - F.stop.x)} m left`; b = F.off ? `It leaves the runway at ${Math.round(F.end.v)} kt.` : `The stop began at ${Math.round(f.v1)} kt.`; c = F.off ? 'bad' : right ? 'ok' : 'warn'; }
  else if (!F.lof) { t = 'It does not fly'; b = low + 'runs off the end at ' + Math.round(F.end ? F.end.v : 0) + ' kt.'; }
  else if (F.lof.x > RW.L) { t = 'Airborne after the runway end'; b = `Lift-off ${r5(F.lof.x - RW.L)} m behind the runway.`; }
  else { t = F.tail ? 'Tail strike, then airborne' : right ? 'A normal take-off' : F.endFt < 35 ? 'Only just over the end' : 'Airborne, with less margin'; b = `Lift-off with ${r5(F.left)} m of runway left, ${r5(F.endFt)} ft high at the runway end.`; c = F.tail || F.endFt < 35 && S.o.fail === 'none' ? 'bad' : right ? 'ok' : 'warn'; const o = RUN.ref; if (c === 'warn' && o && o.lof && o.endFt !== null) { b += ` With the correct numbers: ${r5(o.endFt)} ft.`; } if (c === 'warn' && right === false && o && F.endFt >= o.endFt) t = 'It flies, but the speeds are wrong'; }
  if (right && d.length) b += ' The wrong entry did not change the result this time.'; return [c, t, b];
}
let docT = '';
function calcPanel() {
  setHtml('#docs', docs(S.q)); const v = verdict(), e = $('#caVerdict'); e.className = 'verdict ' + v[0]; setHtml(e, `<b>${v[1]}</b>${v[2]}`);
  const A = EF.calc(S.q), f = S.fms, row = (n, a, b) => `<tr><td>${n}</td><td class="${f && a !== b ? 'bad' : ''}">${f ? a : '–'}</td><td>${A.ok ? b : '–'}</td></tr>`; const R = RUN.a, o = RUN.ref, x = (F, k) => F && F.lof ? k === 'l' ? r5(F.left < 0 ? 0 : F.left) + ' m' : (F.endFt === null ? '0' : r5(F.endFt)) + ' ft' : 'none';
  setHtml('#caTab', `<tr><th></th><th>In the FMS</th><th>Correct</th></tr>` + row('V<sub>1</sub>', f && f.v1 + ' kt', A.v1 + ' kt') + row('V<sub>R</sub>', f && f.vr + ' kt', A.vr + ' kt') + row('V<sub>2</sub>', f && f.v2 + ' kt', A.v2 + ' kt') + row('Flex', f && (f.flex ? f.flex + ' °C' : 'TOGA'), A.flex ? A.flex + ' °C' : 'TOGA') + (f && S.o.fail !== 'stop' ? `<tr><td>Runway left at lift-off</td><td>${x(R, 'l')}</td><td>${x(o, 'l')}</td></tr><tr><td>Height at the runway end</td><td>${x(R, 'h')}</td><td>${x(o, 'h')}</td></tr>` : '')); void docT;
}

/* ---------- Menü «Checks» ---------- */
function checksPanel() {
  const L = EF.checks(S.q, S.e, S.fms, { copy: S.copy, stale: S.stale }, RUN.ref, RUN.a.park ? null : RUN.a), n = L.filter(l => l.hit).length, wrong = S.id !== 'none' && (EF.diff(S.q, S.e).length || S.fms && L.some(l => l.k === 'fms' && l.hit));
  setHtml('#ckList', L.map(l => `<div class="chk ${l.hit ? 'hit' : ''}"><i>${l.hit ? '!' : '–'}</i><div><b>${l.n}</b><small>${l.t}</small></div><span>${l.hit ? 'finds it' : wrong ? 'misses it' : 'agrees'}</span></div>`).join(''));
  const e = $('#ckVerdict'); e.className = 'verdict ' + (!wrong ? 'ok' : n > 0 ? 'ok' : 'bad'); setHtml(e, !wrong ? '<b>Nothing to find</b>All sources agree.' : n ? `<b>${n} ${n === 1 ? 'check finds' : 'checks find'} this error</b>${n === 1 ? 'Only one stands between the error and the runway.' : 'Skip one and another still catches it.'}` : '<b>No check finds this error</b>The aircraft takes off with it.');
}
