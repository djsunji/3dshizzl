// Luft um den Hauptrotor (Klasse Strom aus rotorgrenzen/): mit der Fahrt bläst es den eigenen Abwind nach hinten weg.
const _yy = V(0, 1, 0), _w1 = V(0, 0, 0), _w2 = V(0, 0, 0), _w3 = V(0, 0, 0);
const LUFT = new Strom(COARSE ? 420 : 760, HD.r44.R);
const luftRes = () => { LUFT.fresh = true; };
const FRISCH = '#ffd23f';                                                            // frische Luft von oben und vorn: gelb, Abwind: blau
themeHooks.push(d => { LUFT.farben(d); const c = new T.Color(FRISCH); LUFT.cols.up = [c.r, c.g, c.b]; });
// Farbe nach Herkunft statt nach Geschwindigkeit: gelb, bis das Teilchen durch die Scheibe ging, danach (und im Abwind darunter) blau
const zeichneS = LUFT.zeichne; LUFT.zeichne = function () { const n = this.ax, fn = this.free.dot(n); for (let i = 0; i < this.n; i++) this.vn[i] = this.pass[i] || (this.y0[i] < 0 && this.vn[i] - fn < -0.3 * this.vi) ? -99 : 99; zeichneS.call(this); };
let lKey = '';
function luftStep(dt) {
  const c = CN, on = S.air && S.view !== 'blade'; LUFT.a = c.H.R; if (disc()) LUFT.free.set(-c.V, 0, 0); else LUFT.free.set(-H0.u - S.hw * KTM, -H0.w, -H0.v);
  LUFT.ax.set(0, 1, 0).transformDirection(NG.matrixWorld); LUFT.vi = Math.max(1, c.vi); LUFT.I = 0; LUFT.gy = disc() ? -1e9 : -HC.y;
  const sl = S.slice && S.view !== 'top', key = sl + S.view + S.kind + S.head + (disc() ? S.kt : ''); if (key !== lKey) { lKey = key; LUFT.slice = sl; const qu = S.view === 'behind'; LUFT.u.set(qu ? 0 : 1, 0, qu ? 1 : 0); LUFT.fresh = true; }
  LUFT.step(dt, HC, on, S.rings && on);
}
