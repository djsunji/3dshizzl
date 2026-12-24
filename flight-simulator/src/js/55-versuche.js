// Zwei Versuche: gerade halten mit verspätetem Bild (delay) und die Bewegung selbst einstellen (tune).
let held = null;                                   // Prüfung: angehaltene Uhr (window.FFS.hold / step)
const clock = () => held === null ? performance.now() / 1000 : held;
const cardEl = $('#exp'), kbtn = (v, h, c) => `<button type="button" data-x="${v}"${c ? ` class="${c}"` : ''}>${h}</button>`;
const RUNS = [0.1, 0.3, 0.6], RT = 14, RES = { delay: null, tune: 0 }, X = { ph: 'idle', i: 0, r: [], t0: 0 };
let seedN = 1 + Math.floor(Math.random() * 900), keyS = 0, padS = 0;
const hasCard = () => S.mode === 'delay' || S.mode === 'tune', msOf = d => Math.round(d * 1000) + ' ms';
function xReset() { X.ph = 'idle'; X.i = 0; X.r = []; DEL.see = 0; DEL.buf = []; DEL.P = null; padS = keyS = 0; xDraw(); }
function runStart() { X.ph = 'ready'; X.tw = 1.6; DEL.P = R.plant(seedN + X.i * 0); DEL.buf = []; DEL.see = 0; padS = keyS = 0; DEL.delay = RUNS[X.i]; xDraw(); }
function delayTick(dt) {
  if (X.ph === 'ready') { X.tw -= dt; if (X.tw <= 0) { X.ph = 'run'; xDraw(); } return; }
  if (X.ph !== 'run') { DEL.see *= Math.exp(-dt * 2); return; }
  const P = DEL.P; let n = Math.max(1, Math.round(dt / 0.0125)), h = dt / n; while (n--) P.step(clamp(padS + keyS, -1, 1), h);
  if (Math.abs(P.ph) > 60) { P.ph = clamp(P.ph, -60, 60); P.p = 0; } DEL.buf.push([P.t, P.ph]); let s = 0; while (DEL.buf.length > 1 && DEL.buf[1][0] <= P.t - DEL.delay) DEL.buf.shift(); s = DEL.buf[0][0] <= P.t - DEL.delay ? DEL.buf[0][1] : 0; DEL.see = s;
  const b = $('#pdBar'); if (b) b.style.width = Math.min(100, P.t / RT * 100) + '%';
  if (P.t >= RT) { X.r.push(P.rms()); X.i++; if (X.i < RUNS.length) runStart(); else { X.ph = 'done'; RES.delay = X.r.slice(); X.fin = performance.now(); xDraw(); syncUi(); } }
}
function xInput(v) {
  if (v === 'start' || v === 'again') { X.i = 0; X.r = []; seedN++; if (S.view !== 'pilot') go('pilot'); runStart(); changed(); return; }
  if (v === 'stop') { xReset(); syncUi(); return; }
  if (v === 'ride') { S.t = 0; S.run = true; xDraw(); syncUi(); return; }
}
const SLD = [['ks', 'Jump', 0, 1, 0.05, v => Math.round(v * 100) + ' %'], ['kt', 'Tilt', 0, 1, 0.05, v => Math.round(v * 100) + ' %'], ['tr', 'Tilt speed', 1, 12, 0.5, v => v + ' °/s']];
const verdict = c => c.hits > 0 ? 'A leg hits its stop. Bang, the illusion is gone.' : c.over > 0 ? 'The pilot notices the tilting: too fast.' : c.steady < 0.8 ? 'Quiet, but the push is too weak.' : c.onset < 0.17 ? 'Good push, but the first jump is missing.' : c.points < 88 ? 'Close. A little more is possible.' : 'Excellent. This feels like a take-off.';
function xHtml() {
  if (S.mode === 'tune') { ownRide(); const c = OWN.sc; return `<div class="h"><b id="tnP">${c.points} of 100 points</b><span class="ms${c.points < 60 ? ' bad' : ''}" id="tnV">${verdict(c)}</span></div>` + SLD.map(([k, n, a, b, st, f]) => `<label class="sr"><span>${n}</span><input type="range" data-s="${k}" min="${a}" max="${b}" step="${st}" value="${S[k]}" aria-label="${n}"><output>${f(S[k])}</output></label>`).join('') + `<div class="r">${kbtn('ride', S.run ? 'From the start' : 'Ride it', 'go')}</div>`; }
  if (X.ph === 'idle') return `<div class="h"><b>Keep the wings level</b></div><p>Three rounds of ${RT} seconds in gusty air. The picture comes <b>100, 300 and 600 ms late</b>. Steer with the grey bar, or with the keys ← and →.</p><div class="r">${kbtn('start', 'Start', 'go')}</div>`;
  if (X.ph === 'done') return `<div class="h"><b>Average bank error</b></div><table>${X.r.map((v, i) => `<tr><td>${msOf(RUNS[i])} late</td><td>${v.toFixed(1)}°</td></tr>`).join('')}</table><p>${X.r[2] > X.r[0] * 1.25 ? 'The later the picture, the more you over-correct.' : X.r[0] > 8 ? 'The wings were hardly level in any round. Push the knob away from the lower wing and try again.' : 'You held it well. Most people swing more and more with a late picture.'}</p><div class="r">${kbtn('again', 'Again')}</div>`;
  return `<div class="h"><b>Picture ${msOf(RUNS[X.i])} late</b><span class="ms">${X.ph === 'ready' ? 'Get ready' : `Round ${X.i + 1} of 3`}</span>${kbtn('stop', 'End', 'st')}</div><div class="pbar"><i id="pdBar"></i></div><div id="pad" role="slider" aria-label="Side stick" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0"><i id="knob"></i><span>◀</span><span>▶</span></div>`;
}
function xDraw() { const on = hasCard(); cardEl.hidden = !on; if (!on) { cardEl._h = ''; return; } const h = xHtml(); if (cardEl._h !== h) { cardEl._h = h; cardEl.innerHTML = h; } }
/* Bedienung der Karte: Knöpfe, Steuerbalken, Regler */
let downX = '', padId = null;
const padMove = e => { const p = $('#pad'); if (!p) return; const r = p.getBoundingClientRect(); padS = clamp((e.clientX - r.left - r.width / 2) / (r.width / 2 - 26), -1, 1); $('#knob').style.left = (50 + padS * 50 * (1 - 52 / r.width)) + '%'; };
cardEl.addEventListener('pointerdown', e => { const b = e.target.closest('[data-x]'); downX = b && performance.now() - (X.fin || -1e9) > 500 ? b.dataset.x : ''; const p = e.target.closest('#pad'); if (p) { padId = e.pointerId; try { p.setPointerCapture(e.pointerId); } catch (_) {} padMove(e); e.preventDefault(); } });
cardEl.addEventListener('pointermove', e => { if (padId === e.pointerId) padMove(e); });
const padUp = e => { if (padId === e.pointerId) { padId = null; padS = 0; const k = $('#knob'); if (k) k.style.left = '50%'; } }; addEventListener('pointerup', padUp); addEventListener('pointercancel', padUp);
cardEl.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || (e.detail !== 0 && downX !== b.dataset.x)) return; xInput(b.dataset.x); });
cardEl.addEventListener('input', e => { const k = e.target.dataset.s; if (!k) return; S[k] = +e.target.value; tuneText(); changed(); });
function tuneText() { ownRide(); const c = OWN.sc; $('#tnP').textContent = c.points + ' of 100 points'; const v = $('#tnV'); v.textContent = verdict(c); v.classList.toggle('bad', c.points < 60); cardEl.querySelectorAll('[data-s]').forEach(i => { i.value = S[i.dataset.s]; i.nextElementSibling.textContent = SLD.find(x => x[0] === i.dataset.s)[5](S[i.dataset.s]); }); RES.tune = Math.max(RES.tune, c.points); if (LES) liveRes(); }
const KEYS = { ArrowLeft: -1, ArrowRight: 1 }, keyOn = {};
document.addEventListener('keydown', e => { if (S.mode === 'delay' && X.ph === 'run' && KEYS[e.key]) { keyOn[e.key] = 1; keyS = ((keyOn.ArrowRight || 0) - (keyOn.ArrowLeft || 0)) * 0.6; e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('keyup', e => { if (KEYS[e.key]) { keyOn[e.key] = 0; keyS = ((keyOn.ArrowRight || 0) - (keyOn.ArrowLeft || 0)) * 0.6; } });
