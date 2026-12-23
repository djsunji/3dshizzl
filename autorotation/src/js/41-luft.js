// Luft um den Hauptrotor des laufenden Flugs (Klasse Strom aus rotorgrenzen/): in der Autorotation strömt sie von unten nach oben durch die Scheibe.
const _yy = V(0, 1, 0), _w1 = V(0, 0, 0), _w2 = V(0, 0, 0);
const LUFT = new Strom(COARSE ? 420 : 760, HK.R);
const luftRes = () => { LUFT.fresh = true; };
const AUF = '#ffd23f';                                                               // Luft von unten: gelb, damit sie vor Himmel und Schnee auffällt
themeHooks.push(d => { LUFT.farben(d); const c = new T.Color(AUF); LUFT.cols.up = [c.r, c.g, c.b]; });
// Wind als Vektor (Richtung, in die er bläst); wdir ist die Herkunft im Bild: 0 = von vorn (+x), 90 = von rechts
function windV(out) { const a = S.wdir * DEG, v = S.wind * KTM; return out.set(-v * Math.cos(a), 0, -v * Math.sin(a)); }
let lSlice = null;
function luftStep(dt) {
  const h = S.h, w = windV(_w1), hp = hubP(_w2), nah = !['pilot', 'path'].includes(S.view), on = S.air && !S.disc && nah && lebt();
  LUFT.free.set(w.x - h.vx, -h.vy, w.z - h.vz); discN(LUFT.ax); LUFT.vi = Math.max(1, h.vi); LUFT.I = clamp(h.I * 3.4 - 0.15, 0, 1); LUFT.gy = -hp.y; if (LUFT.gy < -30) LUFT.gy = -1e9;
  const sl = S.slice && S.view !== 'top', key = sl + S.view; if (key !== lSlice) { lSlice = key; LUFT.slice = sl; const c = h.psi, qu = S.view === 'chase'; LUFT.u.set(qu ? -Math.sin(c) : Math.cos(c), 0, qu ? Math.cos(c) : Math.sin(c)); LUFT.fresh = true; }
  LUFT.step(dt, hp, on, S.rings && on);
}
