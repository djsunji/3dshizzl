// Anzeigen oben rechts (Faden oder Kugel mit Verlauf, Quellen des Wendemoments), Diagramm der Vergleiche, Selberfliegen mit Auswertung.
function chartBase(c) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const cs = getComputedStyle(document.documentElement); return { g, W: c.width, H: c.height, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
const small = c => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.fillStyle = 'rgba(11,18,32,.92)'; g.fillRect(0, 0, c.width, c.height); return { g, W: c.width, H: c.height, sm: true, ink: '#eaf1fb', muted: '#9db0cc', grid: 'rgba(157,176,204,.25)' }; };
function curve(g, pts, c, w, d) { g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(d || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); }
// Links der Faden (Segelflugzeug) oder die Kugel, rechts der Verlauf des Schiebewinkels: oben Nase links, unten Nase rechts der Bahn
function drawSlip(b) {
  const g = b.g, H = b.H, s = P[0].s, be = s.be / DEG, w = 160; g.save(); g.translate(w / 2 + 6, H / 2);
  if (S.ac === 'ask') { g.strokeStyle = b.grid; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 6, 62, 78, 0, Math.PI, TAU); g.stroke(); g.setLineDash([5, 6]); g.beginPath(); g.moveTo(0, -66); g.lineTo(0, 72); g.stroke(); g.setLineDash([]); g.translate(0, 66); g.rotate(-clamp(be * 1.4, -48, 48) * DEG); g.strokeStyle = '#ff4653'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -50, 0, -112); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); }
  else { const X = u => u * 62, yb = u => 12 - 13 * u * u; g.lineCap = 'round'; g.strokeStyle = '#e8eef4'; g.lineWidth = 42; g.beginPath(); for (let u = -1; u <= 1.01; u += 0.1) g.lineTo(X(u) * 0.92, yb(u)); g.stroke(); g.lineCap = 'butt'; g.fillStyle = '#0a0d11'; g.fillRect(-23, -10, 4, 44); g.fillRect(19, -10, 4, 44); const u = clamp(ball(s) / 14, -0.92, 0.92); g.beginPath(); g.arc(X(u) * 0.92, yb(u), 17, 0, TAU); g.fill(); }
  g.restore(); g.textAlign = 'center'; g.fillStyle = b.muted; g.font = `600 19px ${FONT}`; g.fillText(S.ac === 'ask' ? 'Yaw string' : 'Ball', w / 2 + 6, H - 6);
  const x0 = w + 26, x1 = b.W - 12, ym = Math.max(8, S.ac === 'b779' ? 8 : 20), Y = v => H / 2 - clamp(v, -ym, ym) / ym * (H / 2 - 26); g.strokeStyle = b.grid; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, H / 2); g.lineTo(x1, H / 2); g.stroke(); g.textAlign = 'left'; g.fillText('Nose left of path', x0, 20); g.fillText('Nose right', x0, H - 6);
  const L = i => TR.map((q, k) => [x1 - (TR.length - 1 - k) * (x1 - x0) / 110, q[i]]).filter(q => q[1] !== null).map(q => [q[0], Y(q[1])]); if (S.twin) curve(g, L(1), '#42e283', 4); curve(g, L(0), '#ff5fa2', 5);
}
// Kugel in Grad, rechts positiv: sie rollt zur Seite, von der der Wind kommt
const ball = s => { const a = R.AC[S.ac], n = 1 / Math.max(0.5, Math.cos(s.ph)); return Math.atan(-R.q(S.kt) * a.S * a.cyb * s.be / (a.m * R.G) / n) / DEG * 1.6; };
// Woher kommt das Wendemoment gerade? Balken nach links: Nase nach links
function yawParts() { const s = P[0].s, W = s.W, a = R.AC[S.ac]; if (!W) return []; const sp = S.ac === 'b779'; return [[sp ? 'Lift difference' : 'Aileron lift', W.nI], ['Wings moving', W.nR], [sp ? 'Spoiler drag' : 'Aileron shape', W.nP], ['Rudder', a.cnd * a.dmax / 25 * s.d], ['Fin and body', a.cnb * s.be]]; }
function drawBars(b) {
  const g = b.g, L = yawParts(), H = b.H, m = 0.012, x0 = 300, w = b.W - x0 - 14, X = v => x0 + w / 2 + clamp(v / m, -1, 1) * w / 2, h = (H - 34) / 5; g.font = `600 19px ${FONT}`; g.textAlign = 'center'; g.fillStyle = b.muted; g.fillText('Nose left', x0 + w * 0.2, 20); g.fillText('right', x0 + w * 0.82, 20); g.strokeStyle = b.grid; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0), 28); g.lineTo(X(0), H - 4); g.stroke();
  L.forEach(([n, v], i) => { const y = 30 + i * h; g.fillStyle = b.ink; g.textAlign = 'left'; g.font = `600 21px ${FONT}`; g.fillText(n, 12, y + h * 0.66); g.fillStyle = i < 3 ? '#ff7a85' : i === 3 ? '#ff5fa2' : '#7fa6dd'; const a = X(0), c = X(v); g.fillRect(Math.min(a, c), y + 5, Math.max(2, Math.abs(c - a)), h - 10); });
}

/* ---------- Vergleich: dieselbe Rolle, verschiedene Mittel ---------- */
const WAYS = { ask: [['equal', 'Equal ailerons', '#e0364b', { type: 'equal' }], ['diff', 'Differential', '#e8890c', { type: 'diff' }], ['frise', 'Frise', '#8f55e8', { type: 'frise' }], ['rud', 'With rudder', '#16a34a', { type: 'diff' }, true]] };
WAYS.c172 = WAYS.ask; WAYS.b779 = [['ail', 'Ailerons only', '#e0364b', { sp: false }], ['sp', 'Spoilers only', '#8f55e8', { out: false, inn: false }], ['all', 'All together', '#e8890c', {}], ['rud', 'All, with rudder', '#16a34a', {}, true]];
const CMP = { ac: 'ask', kt: 50 }, memo = {};
const runs = (ac, kt) => { const k = ac + kt; if (!memo[k]) memo[k] = WAYS[ac].map(w => Object.assign({ w }, R.run(Object.assign({ ac, kt, type: 'equal' }, w[3]), !!w[4], 30, ac === 'b779' ? 9 : 6))); return memo[k]; };
function drawCmp(b) {
  const g = b.g, L = runs(CMP.ac, CMP.kt), T1 = L[0].L[L[0].L.length - 1][0], top = Math.max(4, ...L.flatMap(r => r.L.map(q => q[1]))) * 1.1, bot = Math.min(-2, ...L.flatMap(r => r.L.map(q => q[1]))) * 1.15, l = 52, r = 12, t = 30, bb = 40, X = v => l + v / T1 * (b.W - l - r), Y = v => b.H - bb - (v - bot) / (top - bot) * (b.H - t - bb);
  g.font = `500 19px ${FONT}`; g.fillStyle = b.muted; g.strokeStyle = b.grid; g.lineWidth = 1; const st = top > 14 ? 5 : top > 6 ? 2 : 1; g.textAlign = 'right'; for (let v = Math.ceil(bot / st) * st; v <= top; v += st) { g.beginPath(); g.moveTo(l, Y(v)); g.lineTo(b.W - r, Y(v)); g.stroke(); g.fillText(f0(v) + '°', l - 7, Y(v) + 6); } g.textAlign = 'center'; for (let v = 0; v <= T1; v += T1 > 7 ? 2 : 1) g.fillText(v + (v + 1 > T1 ? ' s' : ''), Math.min(X(v), b.W - 22), b.H - 14); g.textAlign = 'left'; g.fillText('Nose away from the turn', l + 4, 20);
  curve(g, [[l, Y(0)], [b.W - r, Y(0)]], b.muted, 2); for (const q of L) { const on = q.w[0] === way(); g.globalAlpha = on ? 1 : 0.62; curve(g, q.L.map(p => [X(p[0]), Y(p[1])]), q.w[2], on ? 6 : 3); g.globalAlpha = 1; }
}
const way = () => { if (S.ac === 'b779') return S.co ? 'rud' : !S.sp ? 'ail' : !S.out && !S.inn ? 'sp' : 'all'; return S.co ? 'rud' : S.type; };
function setWay(k) { const w = WAYS[CMP.ac].find(q => q[0] === k) || WAYS[CMP.ac][0], ac = CMP.ac; Object.assign(S, DEF(), { ac, kt: CMP.kt, type: 'equal' }, w[3], { co: !!w[4] }); }
function cmpTable() { return '<tr><th></th><th>Nose off</th><th>Time to 27°</th></tr>' + runs(CMP.ac, CMP.kt).map(r => `<tr class="${r.w[0] === way() ? 'on' : ''}"><td><i style="background:${r.w[2]}"></i>${r.w[1]}</td><td>${f1(Math.max(...r.L.map(q => q[1])))}°</td><td>${f1(r.t)} s</td></tr>`).join(''); }

/* ---------- Selberfliegen: vier Wechsel von 30° links nach 30° rechts, der Faden soll gerade bleiben ---------- */
const FLY = { on: false, n: 0, t: 0, sum: 0, max: 0, want: 1, help: true, done: false, best: {} }, KEYS = {};
function flyStart() { Object.assign(S, { man: true, demo: '', a: 0, d: 0, co: false, twin: '', slow: false, brk: 0, out: true, inn: true, sp: true, type: S.ac === 'b779' ? 'equal' : 'diff', lift: false, wind: false, hud: 'str' }); restart(); Object.assign(FLY, { on: true, n: 0, t: 0, sum: 0, max: 0, want: 1, done: false }); document.body.classList.add('man'); $('#pad').hidden = false; padDraw(); changed(); }
function flyOff() { if (!S.man) return; S.man = false; S.a = S.d = 0; S.demo = 'turn'; FLY.on = false; document.body.classList.remove('man'); $('#pad').hidden = true; restart(); }
function flyStep(h) {
  if (KEYS.l || KEYS.r) S.a = clamp(S.a + (KEYS.r ? 1 : -1) * h * 3, -1, 1); else if (!PAD.a && KEYS.used) S.a *= Math.exp(-h * 9); if (KEYS.L || KEYS.R) S.d = clamp(S.d + (KEYS.R ? 1 : -1) * h * 3, -1, 1); else if (!PAD.d && KEYS.used) S.d *= Math.exp(-h * 9);
  if (!FLY.on || FLY.done) return; const s = P[0].s, b = Math.abs(s.be / DEG); FLY.t += h; FLY.sum += b * h; FLY.max = Math.max(FLY.max, b); if (s.ph * FLY.want > 28 * DEG) { FLY.n++; FLY.want *= -1; uiDirty = true; if (FLY.n >= 5) { FLY.done = true; const m = FLY.sum / FLY.t; if (!(FLY.best[S.ac] <= m)) FLY.best[S.ac] = m; } }
}
const grade = () => { const m = FLY.sum / Math.max(0.1, FLY.t), k = S.ac === 'b779' ? 0.5 : 1; return m < 2.5 * k ? ['green', 'Very well coordinated'] : m < 5 * k ? ['green', 'Good'] : m < 8 * k ? ['amber', 'More rudder with the stick'] : ['red', 'The nose swings a lot']; };
const PAD = { a: 0, d: 0 };
function padWire(id, k) { const e = $(id), mv = ev => { const r = e.getBoundingClientRect(); S[k] = clamp(((ev.clientX - r.left) / r.width * 2 - 1) * 1.15, -1, 1); if (Math.abs(S[k]) < 0.06) S[k] = 0; padDraw(); ev.preventDefault(); }; e.addEventListener('pointerdown', ev => { PAD[k] = 1; e.setPointerCapture(ev.pointerId); KEYS.used = false; mv(ev); }); e.addEventListener('pointermove', ev => { if (PAD[k]) mv(ev); }); for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, () => { PAD[k] = 0; S[k] = 0; padDraw(); }); }
// Hilfe: grüne Marke zeigt, wie viel Seitenruder gerade passt
function padDraw() { const s = P[0].s, W = s.W; $('#padA i').style.left = 50 + S.a * 44 + '%'; $('#padD i').style.left = 50 + S.d * 44 + '%'; const h = $('#padD u'); h.hidden = !FLY.help || !W; if (W) h.style.left = 50 + R.feet(cfg(), W.Cn, s.be) * 44 + '%'; }
const KM = { ArrowLeft: 'l', ArrowRight: 'r', a: 'L', A: 'L', d: 'R', D: 'R' };
window.addEventListener('keydown', e => { const k = KM[e.key]; if (!S.man || !k || e.ctrlKey || e.metaKey) return; if (e.target && e.target.type === 'range') return; KEYS[k] = 1; KEYS.used = true; e.preventDefault(); }); window.addEventListener('keyup', e => { const k = KM[e.key]; if (k) KEYS[k] = 0; }); window.addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = 0; });
