// Luft um die Rotoren (Klasse Strom aus rotorgrenzen/), für die AW609 je Rotor ein Feld. Neu: Teilchen starten längs der Rotorachse, auch wenn sie nach vorn zeigt.
const _yy = V(0, 1, 0), _w1 = V(0, 0, 0), _w2 = V(0, 0, 0), _w3 = V(0, 0, 0), _u1 = V(0, 0, 0), _u2 = V(0, 0, 0);
class StromA extends Strom {
  seed(i, neu) {
    const R = this.R, b = this.o.box, a = this.a, n = this.ax, f = this.free, sl = this.slice; if (sl) _u1.copy(this.u); else _u1.set(0, 0, 1); _u1.addScaledVector(n, -_u1.dot(n)); if (_u1.lengthSq() < 0.01) _u1.set(0, 1, 0).addScaledVector(n, -n.y); _u1.normalize(); _u2.crossVectors(n, _u1);
    let s = lerp(b[2], b[1], R()) * a, r = b[0] * a * (sl ? 2 * R() - 1 : Math.sqrt(R())) * this.eng, w = sl ? (R() - 0.5) * 0.12 * a : 0, an = sl ? 0 : R() * TAU; const kern = R() < this.I * 0.6; if (kern) { r = (0.45 + 0.85 * R()) * a * (sl && R() < 0.5 ? -1 : 1); s = lerp(-0.45, 0.75, R()) * a; }
    const c1 = sl ? r : Math.cos(an) * r, c2 = sl ? w : Math.sin(an) * r; let x = n.x * s + _u1.x * c1 + _u2.x * c2, y = n.y * s + _u1.y * c1 + _u2.y * c2, z = n.z * s + _u1.z * c1 + _u2.z * c2;
    if (neu && !kern && f.length() > this.vi * 0.6) { const q = 0.35 * a * b[0] / f.length() * R() * 2; x -= f.x * q; y -= f.y * q; z -= f.z * q; } if (y < this.gy + 0.1) y = this.gy + 0.1 + R() * a * 0.4;
    const j = i * 3; this.p[j] = x; this.p[j + 1] = y; this.p[j + 2] = z; this.age[i] = 0; this.life[i] = this.o.life * a / 5 * (0.5 + 0.7 * R()) * clamp(8 / Math.max(3, this.vi), 0.55, 1.4) * (1 + 0.7 * this.I); this.pass[i] = 0; this.y0[i] = x * n.x + y * n.y + z * n.z; for (let k = 0; k < NP; k++) { const q = (i * NP + k) * 3; this.H[q] = x; this.H[q + 1] = y; this.H[q + 2] = z; }
  }
}
const LUFT = [0, 1].map(i => { const l = new StromA(COARSE ? 260 : 460, 3.95); l.eng = 1; l.nr = i; return l; });
const luftRes = () => LUFT.forEach(l => { l.fresh = true; });
const FRISCH = '#ffd23f';                                                            // frische Luft: gelb; durch den Rotor gegangen: blau; mehrmals: orange
themeHooks.push(d => LUFT.forEach(l => { l.farben(d); const c = new T.Color(FRISCH); l.cols.up = [c.r, c.g, c.b]; }));
LUFT.forEach(l => { const z0 = l.zeichne; l.zeichne = function () { for (let i = 0; i < this.n; i++) this.vn[i] = this.pass[i] || (this.y0[i] < 0 && this.vn[i] - this.free.dot(this.ax) < -0.3 * this.vi) ? -99 : 99; z0.call(this); }; });
let lKey = '';
function luftStep(dt) {
  const on = S.air && !trio(), zwei = S.id === 'tilt', c = CN, th = c.gam || 0, vx = (c.V || 0) * Math.cos(th), vy = S.fall === 'vrs' ? -c.sink * (1 - 0) : H0 ? c.w || 0 : (c.V || 0) * Math.sin(th), front = S.view === 'front' || S.view === 'behind', key = [S.id, S.kind, S.view, disc() ? S.kt + '|' + nacJ() : '', S.fall, S.slice].join(); if (key !== lKey) { lKey = key; luftRes(); }
  const Vg = Math.hypot(vx, vy), lang = clamp(16 / Math.max(16, Vg), 0.12, 1);                       // schnelle Strömung läuft in Zeitlupe
  LUFT.forEach((l, i) => {
    const an = on && (i === 0 || zwei); l.a = HD[S.id === 'trio' ? 'tilt' : S.id].R; l.ax.copy(ACH[i]); l.free.set(-vx, -vy, 0); l.vi = S.fall === 'auto' ? 5 : S.fall === 'glide' ? 1.5 : Math.max(2, c.vi || 0); l.I = VR && i === 0 ? VR.I : 0; l.gy = disc() && S.kt < 1 && !S.fall && !trio() ? -NAB[i].y : H0 ? -NAB[i].y : -1e9; l.eng = zwei ? 0.8 : 1; l.slice = S.slice && S.view !== 'top';
    if (front) l.u.set(0, 0, 1); else l.u.set(-l.ax.y, l.ax.x, 0); l.step(dt * lang, NAB[i], an, S.rings && an);
  });
}
