// Selbstversuche mit den eigenen Augen: Blinder Fleck, Schärfe am Rand, Autokinese, Nachbild. Gezeichnet auf eine eigene Leinwand über der Bühne.
const TC2 = $('#testCv'), TG = TC2.getContext('2d'), expEl = $('#exp');
const X = { ph: 'idle', t: 0, line: false, size: 1, L: [], res: { near: [], mid: [], far: [] }, big: { near: [], mid: [], far: [] }, cur: null, shown: 0 };
const RESL = [['near', 2], ['mid', 8], ['far', 16]];
function testSize() { const d = Math.min(2, devicePixelRatio || 1), w = stage.clientWidth, h = stage.clientHeight; if (TC2.width !== Math.round(w * d) || TC2.height !== Math.round(h * d)) { TC2.width = Math.round(w * d); TC2.height = Math.round(h * d); } TG.setTransform(d, 0, 0, d, 0, 0); return { w, h }; }
const plane = (g, x, y, w, c) => { const k = outline('top', c); if (k) { g.imageSmoothingQuality = 'high'; g.drawImage(k, x - w / 2, y - w / 2, w, w); } };
const cross = (g, x, y, r, c) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke(); };
const LETT = 'CDHKNRSVZ';
function newLetter() { const r = Math.random, pos = RESL[Math.floor(r() * 3)], c = LETT[Math.floor(r() * LETT.length)], o = [c]; while (o.length < 4) { const q = LETT[Math.floor(r() * LETT.length)]; if (!o.includes(q)) o.push(q); } o.sort(() => r() - 0.5); X.cur = { pos: pos[0], ang: pos[1], side: r() < 0.5 ? -1 : 1, c, o }; X.ph = 'fix'; X.t = 0; }
function testReset() { X.ph = 'idle'; X.t = 0; X.cur = null; testCard(); }
const btn = (a, t, c) => `<button type="button" class="${c || ''}" data-x="${a}">${t}</button>`;
const HOWT = {
  blind: ['Find your blind spot', 'Close your <b>left</b> eye. Look only at the cross with the right eye. Move closer or further away until the aircraft vanishes.'],
  edge: ['Reading beside the point', 'Look at the cross all the time. A letter flashes for a fifth of a second beside it. Which one was it?'],
  auto: ['A light in the dark', 'Best in a dark room, full screen. Stare at the point for 20 seconds. Does it move?'],
  after: ['An image that stays', 'Stare at the white dot on the aircraft for 15 seconds without moving your eyes. Then look at the blank page.'],
};
function testCard() {
  const on = S.mode === 'test', k = S.test; expEl.hidden = !on; if (!on) return; const [h, p] = HOWT[k]; let q = p, b = '';
  if (k === 'blind') b = btn('line', X.line ? 'Remove the line' : 'Put a line behind it', 'go');
  if (k === 'edge') { const s = r => { const L = X.size > 1 ? X.big[r] : X.res[r]; return L.length ? Math.round(L.filter(Boolean).length / L.length * 100) + ' %' : '–'; }; const sc = `<span class="sc">near ${s('near')} · middle ${s('mid')} · edge ${s('far')}</span>`; if (X.ph === 'idle') b = btn('go', X.res.near.length ? 'Go on' : 'Start', 'go') + btn('size', X.size > 1 ? 'Small letters' : 'Bigger letters'); else if (X.ph === 'ask') { q = 'Which letter was it? ' + sc; b = X.cur.o.map(c => btn('a:' + c, c, 'ab')).join(''); } else q = 'Eyes on the cross. ' + sc; if (X.ph === 'told') { q = (X.ok ? '<b>Right.</b> ' : `<b>It was ${X.cur.c}.</b> `) + sc; b = btn('go', 'Next letter', 'go') + btn('stop', 'Stop'); } }
  if (k === 'auto') { if (X.ph === 'idle') b = btn('go', 'Start', 'go'); else if (X.ph === 'run') { q = 'Keep staring at the point.'; } else { q = 'The point <b>never moved</b>: here is its frame. If it seemed to wander, that was autokinesis. With the frame there is something to compare it with, and it stands still.'; b = btn('go', 'Again', 'go'); } }
  if (k === 'after') { if (X.ph === 'idle') b = btn('go', 'Start', 'go'); else if (X.ph === 'run') q = 'Keep looking at the white dot.'; else { q = 'Do you see an aircraft in the <b>opposite colour</b>? The tired receptors report less, for many seconds. After a flash or a laser it is the same, only much stronger.'; b = btn('go', 'Again', 'go'); } }
  expEl.innerHTML = `<div class="h"><b>${h}</b><span class="ms" id="expT"></span></div><p>${q}</p>${b ? `<div class="r">${b}</div>` : ''}`; stage.style.setProperty('--card', expEl.offsetHeight + 'px'); dirty = true;
}
expEl.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) testAct(b.dataset.x); });
function testAct(a) {
  if (a === 'line') X.line = !X.line; else if (a === 'size') X.size = X.size > 1 ? 1 : 2.6; else if (a === 'stop') { X.ph = 'idle'; X.cur = null; }
  else if (a === 'go') { if (S.test === 'edge') newLetter(); else { X.ph = 'run'; X.t = 0; } }
  else if (a[0] === 'a') { X.ok = a.slice(2) === X.cur.c; (X.size > 1 ? X.big : X.res)[X.cur.pos].push(X.ok); X.ph = 'told'; }
  testCard();
}
function tickTest(dt) {
  if (S.mode !== 'test') return; X.t += dt; const k = S.test;
  if (k === 'edge' && X.cur) { if (X.ph === 'fix' && X.t > 1.1) { X.ph = 'show'; X.t = 0; X.shown = 0; } else if (X.ph === 'show' && X.t > 0.2 && X.shown) { X.ph = 'ask'; testCard(); } }
  const T0 = k === 'auto' ? 20 : 15; if ((k === 'auto' || k === 'after') && X.ph === 'run') { const e = $('#expT'); if (e) e.textContent = Math.max(0, Math.ceil(T0 - X.t)) + ' s'; if (X.t > T0) { X.ph = 'done'; X.t = 0; testCard(); } }
}
function drawTest() {
  const { w, h } = testSize(), g = TG, k = S.test, card = expEl.offsetHeight + 24, H = h - card, cy = Math.max(H * 0.52, 74); g.globalAlpha = 1; const ph = w < 560;
  g.fillStyle = k === 'auto' ? '#000' : k === 'after' ? '#eef1f4' : '#f7f8fa'; g.fillRect(0, 0, w, h);
  if (k === 'blind') { const D = Math.min(w * 0.66, 520), x0 = w / 2 - D / 2, x1 = w / 2 + D / 2, s = D / 520 * 0.62; if (X.line) { g.strokeStyle = '#1d6fe0'; g.lineWidth = Math.max(5, D * 0.018); g.beginPath(); g.moveTo(x1 - D * 0.3, cy); g.lineTo(Math.min(w, x1 + D * 0.3), cy); g.stroke(); g.fillStyle = '#f7f8fa'; g.beginPath(); g.arc(x1, cy, 42 * s, 0, TAU); g.fill(); } cross(g, x0, cy, 13, '#0e1b2c'); if (!X.line) plane(g, x1, cy, 92 * s, '#d6246e'); g.fillStyle = '#5a6b80'; g.font = `500 ${ph ? 11 : 13}px ${FONT}`; g.textAlign = 'center'; g.fillText('look here', x0, cy + 34); X.D = D; }
  if (k === 'edge') { cross(g, w / 2, cy, 11, '#0e1b2c'); if (X.cur && X.ph === 'show') { const x = w / 2 + X.cur.side * (w * 0.47) * X.cur.ang / 17; g.fillStyle = '#0e1b2c'; g.font = `700 ${Math.round((ph ? 17 : 22) * X.size)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(X.cur.c, x, cy); X.shown++; } g.textBaseline = 'alphabetic'; }
  if (k === 'auto') { const c = g.createRadialGradient(w / 2, cy, 0, w / 2, cy, 5); c.addColorStop(0, '#ffe9c0'); c.addColorStop(0.4, '#c9a060'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.beginPath(); g.arc(w / 2, cy, 5, 0, TAU); g.fill(); if (X.ph === 'done') { g.strokeStyle = '#6f8fb8'; g.lineWidth = 1.5; const q = Math.min(H * 0.36, 90); g.strokeRect(w / 2 - q, cy - q, q * 2, q * 2); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(w / 2 + s * 14, cy); g.lineTo(w / 2 + s * q, cy); g.moveTo(w / 2, cy + s * 14); g.lineTo(w / 2, cy + s * q); } g.stroke(); } }
  if (k === 'after') { if (X.ph !== 'done') { plane(g, w / 2, cy, Math.min(w * 0.7, H * 0.9), '#e0182d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, cy, 5, 0, TAU); g.fill(); } else { g.fillStyle = '#8d99a8'; g.beginPath(); g.arc(w / 2, cy, 3, 0, TAU); g.fill(); } }
}
