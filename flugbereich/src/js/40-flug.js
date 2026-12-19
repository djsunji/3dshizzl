// Flug: aus dem Zustand die Bahn rechnen (05-rechnen.js), Tafel und Böe dazu stellen, Ort zu einer Zeit.
let F = null;
const optsOf = () => ({ m: S.m, cat: S.cat, flaps: S.mode === 'vn' && S.flaps });
function flightOpts() {
  const o = optsOf();
  if (S.mode === 'vn') return Object.assign(o, { mode: 'pull', V: S.V, n: S.n });
  if (S.mode === 'gust') return Object.assign(o, { mode: 'gust', V: S.gV, ude: S.ude, down: S.down, flaps: false });
  if (S.mode === 'turn') return Object.assign(o, { mode: 'turn', V: S.tV, bank: S.bank, flaps: false });
  return Object.assign(o, { mode: 'spin', spin: S.spin, flaps: false });
}
function recompute() {
  F = fly(flightOpts());
  buildPath(F); buildGust(F);
  BOARD.m.visible = S.mode !== 'spin';
  boardDirty = true; S.t = clamp(S.t, 0, F.dur);
  // Mittelpunkt der Kurve (für Tafel und Kamera)
  if (S.mode === 'turn') { const p = F.pts, a = p.filter(q => q.k === 'turn'); F.cx = a.length ? a.reduce((s, q) => s + q.x, 0) / a.length : p[p.length - 1].x; F.cz = a.length ? a.reduce((s, q) => s + q.z, 0) / a.length : 0; }
  if (S.mode === 'spin') { const p = F.pts.filter(q => q.k === 'dev' || q.k === 'spir'); F.cx = p.length ? p.reduce((s, q) => s + q.x, 0) / p.length : 0; F.cz = p.length ? p.reduce((s, q) => s + q.z, 0) / p.length : 0; }
}
const cur = () => at(F, S.t);
// Spur im Diagramm: (Fahrt, Lastvielfaches) vom Anfang bis jetzt
function trailNow() { const k = Math.floor(S.t / DT), r = []; for (let i = 0; i <= k && i < F.pts.length; i += 2) r.push([F.pts[i].v, F.pts[i].n]); return r; }
// Punkt im Diagramm: wohin gezielt wird (Manöver), Spitze der Böe, Kurve
function target() {
  if (S.mode === 'vn') return { V: S.V, n: S.n, zone: F.zone };
  if (S.mode === 'gust') return { V: S.gV, n: F.peak, zone: F.zone };
  if (S.mode === 'turn') return { V: S.tV, n: F.T.n, zone: F.zone };
  return null;
}

/* ---------- Tafel im Bild ---------- */
let boardDirty = true, boardT = -1;
function drawBoard() {
  if (!BOARD.m.visible) return;
  const p = cur(), tg = target();
  const pt = { V: p.v, n: p.n, zone: p.warn === 'stall' ? 'stall' : p.warn || 'ok', ghost: tg && (Math.abs(tg.n - p.n) > 0.05) ? [tg.V, tg.n] : null };
  drawVn(BOARD.g, BOARD.c.width, BOARD.c.height, optsOf(), pt, trailNow(), { big: true, dark: isDark(), gust: S.mode === 'gust', ude: S.ude });
  BOARD.t.needsUpdate = true; boardDirty = false; boardT = S.t;
}
const boardPos = V(0, 0, 0);
// snap: sofort an den Platz; sonst dt (s) für die Glättung der Höhe
function placeBoard(p, snap, dt) {
  if (!BOARD.m.visible) return;
  if (S.mode === 'turn') { boardPos.set(F.cx, 30, F.cz); BOARD.m.position.copy(boardPos); BOARD.m.lookAt(camera.position); return; }
  // x genau mit dem Flugzeug, Höhe geglättet (die Tafel soll beim Hochziehen nicht zucken)
  const y = p.y + 20, k = snap ? 1 : 1 - Math.exp(-(dt || 0.016) * 2.5);
  boardPos.set(p.x - 22, lerp(boardPos.y, y, k), -90);
  BOARD.m.position.copy(boardPos); BOARD.m.rotation.set(0, 0, 0);
}
