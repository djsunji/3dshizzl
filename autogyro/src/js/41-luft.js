// Luft um den Rotor (Klasse Strom aus rotorgrenzen/): am Tragschrauber strömt sie im Flug immer von unten durch die nach hinten geneigte Scheibe,
// beim R44 daneben drückt der angetriebene Rotor sie von oben nach unten.
const _yy = V(0, 1, 0), _w1 = V(0, 0, 0), _w2 = V(0, 0, 0);
const LUFT = new Strom(COARSE ? 420 : 760, AG.R); let LUFT2 = null;
const luftRes = () => { LUFT.fresh = true; if (LUFT2) LUFT2.fresh = true; };
const AUF = '#ffd23f';                                                               // Luft von unten: gelb, damit sie vor Himmel und Schnee auffällt
const luftF = (L, d) => { L.farben(d); const c = new T.Color(AUF); L.cols.up = [c.r, c.g, c.b]; };
themeHooks.push(d => { luftF(LUFT, d); if (LUFT2) luftF(LUFT2, d); });
// Wind als Vektor: er kommt von vorn (+x)
function windV(out) { return out.set(-S.wind * KTM, 0, 0); }
let lSlice = null;
function luftStep(dt) {
  const h = S.h, w = windV(_w1), hp = hubP(_w2), on = S.air && !S.disc && !['pilot', 'path', 'head'].includes(S.view) && lebt(), sl = S.slice && S.view !== 'top', key = sl + S.view, neu = key !== lSlice; lSlice = key;
  const setz = (L, vi, y) => { L.free.set(w.x - h.vx, -h.vy, w.z - (h.vz || 0)); L.vi = Math.max(1, vi); L.I = 0; L.gy = -y; if (L.gy < -30) L.gy = -1e9; if (neu) { L.slice = sl; const qu = S.view === 'chase'; L.u.set(qu ? 0 : 1, 0, qu ? 1 : 0); L.fresh = true; } };
  setz(LUFT, h.vi, hp.y); discN(LUFT.ax); LUFT.step(dt, hp, on, S.rings && on);
  const an2 = on && S.duo; if (an2 && !LUFT2) { LUFT2 = new Strom(COARSE ? 300 : 520, 5.03); luftF(LUFT2, isDark()); LUFT2.mat.uniforms.uRes.value.copy(LUFT.mat.uniforms.uRes.value); lSlice = null; }
  if (LUFT2) { const v = Math.max(2, h.V), vi = 104 / Math.max(10.4, v), q = RG44.position; _w2.set(q.x, q.y + RH, q.z); LUFT2.ax.set(Math.sin(0.02 + 0.06 * sstep(10, 32, v)), 1, 0).normalize(); setz(LUFT2, vi, _w2.y); LUFT2.step(dt, _w2, an2, S.rings && an2); }
}
