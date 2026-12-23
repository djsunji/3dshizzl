// Grafiken für Menü und Bildecke: Mehrverbrauch je Höhe, Widerstand je Höhe, OPT und MAX über der Masse, Wind je Höhe, Treibstoffvergleich, FMS-Seite.
/*AXES*/
const FLT = [300, 340, 380, 420];
function drawPen(c) {
  const q = calc(), A = axes(c, { x0: 0, x1: 10, y0: 285, y1: 435, xt: [0, 2, 4, 6, 8, 10], xf: v => v + ' %', yt: FLT, L: 54, R: 28 }), g = A.g; g.fillStyle = 'rgba(224,54,75,.16)'; g.fillRect(A.L, A.Tp, A.W - A.L - A.R, Math.max(0, A.Y(q.max) - A.Tp)); poly(A, [[0, q.max], [10, q.max]], '#e0364b', 3); poly(A, [[0, q.opt], [10, q.opt]], '#d9a400', 3, [9, 6]);
  const p = []; for (let f = 288; f <= 431; f += 2) p.push([Math.min(12, q.at(f).pen), f]); g.save(); g.beginPath(); g.rect(A.L - 2, A.Tp, A.W - A.L - A.R + 2, A.H - A.Tp - A.B); g.clip(); poly(A, p, '#1d6fe0', 5); g.restore();
  txt(A, 9.9, q.max + 3, 'MAX', '#e0364b', 'right'); txt(A, 9.9, q.opt + (q.max - q.opt < 13 ? -10 : 3), 'OPT', '#b98a00', 'right'); const f = ownFL(); dot2(A, Math.min(9.8, q.at(f).pen), f, '#d6246e', 9);
}
function drawDrag(c) {
  const q = calc(), A = axes(c, { x0: 0, x1: 160, y0: 285, y1: 435, xt: [0, 50, 100, 150], xf: v => v + ' kN', yt: FLT, L: 54, R: 26 }), g = A.g, S3 = []; for (let f = 288; f <= 431; f += 3) S3.push(q.at(f)); const area = (a, b, col) => { g.fillStyle = col; g.beginPath(); S3.forEach((s, i) => { const x = A.X(b(s) / 1000), y = A.Y(s.fl); i ? g.lineTo(x, y) : g.moveTo(x, y); }); S3.slice().reverse().forEach(s => g.lineTo(A.X(a(s) / 1000), A.Y(s.fl))); g.closePath(); g.fill(); };
  g.save(); g.beginPath(); g.rect(A.L, A.Tp, A.W - A.L - A.R, A.H - A.Tp - A.B); g.clip(); area(() => 0, s => s.Dp, '#3d8bff'); area(s => s.Dp, s => s.Dp + s.Di, '#ff9a2e'); area(s => s.Dp + s.Di, s => s.D, '#ff3b5c'); g.restore(); poly(A, [[0, q.opt], [160, q.opt]], A.ink, 2, [8, 6]); txt(A, 158, q.opt + 3, 'OPT', A.ink, 'right'); const f = ownFL(), s = q.at(f); dot2(A, s.D / 1000, f, '#ffffff', 9);
}
const MASSL = (() => { const o = [], x = []; for (let m = 245; m >= 185; m -= 5) { o.push([m, SC.opt(m).fl]); x.push([m, SC.max(m).fl]); } return { o, x }; })();
function drawMass(c) {
  const A = axes(c, { x0: -247, x1: -183, y0: 325, y1: 425, xt: [-240, -220, -200], xf: v => -v + ' t', yt: [340, 360, 380, 400, 420], L: 54 }), k = S.mode === 'ridge' ? rgMain() : S.how === 'step' ? 'step' : S.how === 'cc' ? 'cc' : 'hold', p = []; poly(A, MASSL.x.map(([m, f]) => [-m, f]), '#e0364b', 3); poly(A, MASSL.o.map(([m, f]) => [-m, f]), '#d9a400', 4, [9, 6]);
  if (k !== 'hold' && k !== 'cc') { for (let i = 0; i <= 240; i++) { const m = lerp(245, 185, i / 240); p.push([-m, rgFl(k, m)]); } poly(A, p, '#d6246e', 4); } txt(A, -245, 366, 'MAX', '#e0364b'); txt(A, -206, 368, 'OPT', '#b98a00'); dot2(A, -mass(), S.mode === 'ridge' ? rgFl(k, mass()) : ownFL(), '#d6246e', 9);
}
function drawWind(c) {   // Wind je Höhe und die Grenze: rechts davon lohnt sich die Fläche mehr als die jetzige
  const q = calc(), f0 = ownFL(), w0 = jetAt(f0), A = axes(c, { x0: -110, x1: 70, y0: 285, y1: 435, xt: [-100, -50, 0, 50], xf: v => (v < 0 ? '−' : '') + Math.abs(v), yt: FLT, L: 54 }), b = [], w = []; for (let f = 288; f <= Math.min(431, q.max); f += 3) { b.push([clamp(SC.breakEven(q.m, f0, w0, f, q.o), -110, 70), f]); w.push([clamp(jetAt(f), -110, 70), f]); }
  const g = A.g; g.fillStyle = 'rgba(22,163,74,.15)'; g.beginPath(); b.forEach(([x, y], i) => i ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.lineTo(A.X(70), A.Y(b[b.length - 1][1])); g.lineTo(A.X(70), A.Y(288)); g.closePath(); g.fill(); poly(A, b, '#16a34a', 3, [8, 6]); poly(A, w, '#1d6fe0', 5); poly(A, [[-110, q.max], [70, q.max]], '#e0364b', 3); dot2(A, clamp(w0, -108, 68), f0, '#d6246e', 9);
}
function drawBars(c) {
  const on = S.on, K = ['low', 'fix', 'four', 'step', 'cc'].concat(S.plan === 'mine' ? ['mine'] : []), r = K.map(k => runOf(k, on).net), mn = Math.min(...r); bars(c, K.map((k, i) => { const b = check(runOf(k, on), on), no = b.tfc > 60 || b.max > 60; return [PN[k] + (no && k !== 'cc' ? ' (not possible)' : k === 'cc' ? ' (ideal)' : ''), r[i] - mn, k === S.plan ? '#d6246e' : '#8796ab', r[i] - mn < 5 ? 'least fuel' : '+' + t10(r[i] - mn) + ' kg']; }), { max: Math.max(...r) - mn || 1, fs: 18 });
}
// FMS-Seite für den Reiseflug (Lehrbild, nach Art der Boeing)
function cur() {
  if (S.mode === 'level' || S.mode === 'ridge') { const q = calc(), f = S.mode === 'ridge' ? rgFl(rgMain(), mass()) : ownFL(), L = q.lv.filter(s => s.fl > f + 2)[0]; return { fl: f, m: q.m, opt: q.opt, max: q.max, next: L && L.fl, d: null, M: S.M }; }
  const fly = S.mode === 'fly', on = fly ? FY.on : S.on, r = fly ? FY.run : runOf(S.plan, on), x = clamp(flightX(), R.a, R.b), a = SC.at(r, x), dT = SC.devT(x, flags(on)), P = Array.isArray(r.plan) ? r.plan : [], n = P.find((p, i) => p[0] > x && i && p[1] !== P[i - 1][1]); return { fl: a.fl, m: a.m, opt: SC.opt(a.m).fl, max: SC.max(a.m, { dT }).fl, next: n && n[1], d: n && n[0] - x, M: 0.85, w: a.w, x };
}
function drawCdu(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height, s = cur(), m = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', F = v => 'FL' + Math.round(v); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0f16'; g.fillRect(0, 0, W, H); const L = (x, y, t, col, z, al) => { g.font = `600 ${z || 30}px ${m}`; g.fillStyle = col; g.textAlign = al || 'left'; g.fillText(t, x, y); };
  L(W / 2, 38, 'ACT ECON CRZ', '#7fe3ff', 28, 'center'); L(20, 82, 'CRZ ALT', '#9fb0c4', 19); L(20, 114, F(s.fl), '#ffffff'); L(W - 20, 82, 'STEP TO', '#9fb0c4', 19, 'right'); L(W - 20, 114, s.next ? F(s.next) : 'NONE', '#ff7bd5', 30, 'right'); L(20, 158, 'ECON SPD', '#9fb0c4', 19); L(20, 190, '.' + Math.round(s.M * 1000), '#ff7bd5'); L(W - 20, 158, 'AT', '#9fb0c4', 19, 'right'); L(W - 20, 190, s.next ? (s.d == null ? 'OPT=' + F(s.fl + (s.next - s.fl) / 2) : fmt(s.d) + 'NM') : '----', '#ffffff', 27, 'right'); L(20, 234, 'OPT', '#9fb0c4', 19); L(20, 266, F(s.opt), '#ffe23d'); L(W - 20, 234, 'MAX', '#9fb0c4', 19, 'right'); L(W - 20, 266, F(s.max), '#ff6a78', 30, 'right'); L(W / 2, 234, 'GR WT', '#9fb0c4', 19, 'center'); L(W / 2, 266, f1(s.m), '#ffffff', 30, 'center');
}
const CARDS = { pen: [drawPen, 480, 400, 'Extra fuel per mile against flight level'], drag: [drawDrag, 480, 400, 'Drag: parasite (blue), induced (orange), wave (red)'], mass: [drawMass, 480, 400, 'Flight level against mass'], wind: [drawWind, 480, 400, 'Blue: wind (kt). In the green area a level beats yours'], bars: [drawBars, 480, 250, 'Fuel for the cruise, difference to the best'], cdu: [drawCdu, 480, 290, 'FMS cruise page'] };
