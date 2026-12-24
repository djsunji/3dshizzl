// Luft um die Rotoren (Klasse Strom aus rotorgrenzen/), je Rotor ein Feld. Die Felder addieren sich, so trifft der zweite Rotor auf den Abwind des ersten.
// Farben: gelb = frische Luft, blau = durch den ersten (oberen, vorderen) Rotor gegangen, grün = nur durch den unteren Rotor, also frisch von aussen angesaugt.
const _yy = V(0, 1, 0), _w1 = V(0, 0, 0), _w2 = V(0, 0, 0), _w3 = V(0, 0, 0), _u1 = V(0, 0, 0), _u2 = V(0, 0, 0), _f = V(0, 0, 0);
class StromR extends Strom {
  eigen(x, y, z) { return super.field(x, y, z); }
  field(x, y, z) { const a = super.field(x, y, z), p = this.par; if (!p) return a; _f.copy(a); const b = p.eigen(x + this.ox, y + this.oy, z + this.oz); return this.out.set(_f.x + b.x, _f.y + b.y, _f.z + b.z); }
  // Der Strahl unter dem Rotor zieht sich schon auf den ersten Metern zusammen
  ringStep(dt) { super.ringStep(dt); const n = this.ax, a = this.a; for (const r of this.rings) { if (r.b) continue; const h = r.x * n.x + r.y * n.y + r.z * n.z; r.a = a * (1 - 0.2 * sst(0, 0.32, -h / a)); } }
  // Höhe über der eigenen und der zweiten Scheibe
  hoehe(i, k) { const j = i * 3, p = this.p, q = k ? this.par : this, x = p[j] + (k ? this.ox : 0), y = p[j + 1] + (k ? this.oy : 0), z = p[j + 2] + (k ? this.oz : 0), n = q.ax, h = x * n.x + y * n.y + z * n.z; return [h, x * x + y * y + z * z - h * h, q.a]; }
  seed(i, neu) {
    const R = this.R, b = this.o.box, a = this.a, n = this.ax, f = this.free, sl = this.slice; if (sl) _u1.copy(this.u); else _u1.set(0, 0, 1); _u1.addScaledVector(n, -_u1.dot(n)).normalize(); _u2.crossVectors(n, _u1);
    const s = (f.length() > this.vi * 1.6 ? (R() < 0.72 ? lerp(-0.1, 0.42, R()) : lerp(-1.1, 0.8, R())) : lerp(b[2], b[1], R())) * a, r = b[0] * a * (sl ? 2 * R() - 1 : Math.sqrt(R())) * this.eng, w = sl ? (R() - 0.5) * 0.12 * a : 0, an = sl ? 0 : R() * TAU, c1 = sl ? r : Math.cos(an) * r, c2 = sl ? w : Math.sin(an) * r; let x = n.x * s + _u1.x * c1 + _u2.x * c2, y = n.y * s + _u1.y * c1 + _u2.y * c2, z = n.z * s + _u1.z * c1 + _u2.z * c2;
    if (neu && f.length() > this.vi * 0.6) { const q = 0.35 * a * b[0] / f.length() * R() * 2; x -= f.x * q; y -= f.y * q; z -= f.z * q; } if (y < this.gy + 0.1) y = this.gy + 0.1 + R() * a * 0.4;
    const j = i * 3; this.p[j] = x; this.p[j + 1] = y; this.p[j + 2] = z; this.age[i] = 0; this.life[i] = this.o.life * a / 5 * (0.5 + 0.7 * R()) * clamp(8 / Math.max(3, this.vi), 0.55, 1.4); this.pass[i] = 0; this.y0[i] = x * n.x + y * n.y + z * n.z; for (let k = 0; k < NP; k++) { const q = (i * NP + k) * 3; this.H[q] = x; this.H[q + 1] = y; this.H[q + 2] = z; }
    // Startet das Teilchen schon im Strahl, trägt es dessen Farbe
    if (!this.mk) { this.mk = new Uint8Array(this.n); this.hv = new Float32Array(this.n * 2); this.md = new Uint8Array(this.n); } let m = 0; for (let k = 0; k < (this.par ? 2 : 1); k++) { const [h, q, A] = this.hoehe(i, k); this.hv[i * 2 + k] = h; if (h < 0 && h > -2.4 * A && q < A * A * 0.72 && f.length() < this.vi * 1.6) { m = 1; this.md[i] = k; } } this.mk[i] = m;
  }
  partStep(dt) {
    super.partStep(dt); const N = this.par ? 2 : 1;
    for (let i = 0; i < this.n; i++) for (let k = 0; k < N; k++) { const [h, q, A] = this.hoehe(i, k), v = this.hv[i * 2 + k]; this.hv[i * 2 + k] = h; if (v > 0 && h <= 0 && q < A * A * 1.02 && !this.mk[i]) { this.md[i] = k; this.mk[i] = this.gruen && (k ? this.par : this) === this.unten ? 2 : 1; } }
  }
  zeichne() { for (let i = 0; i < this.n; i++) { const m = this.mk[i]; this.pass[i] = m === 2 ? 2 : 0; this.vn[i] = m ? -99 : 99; } super.zeichne();
    // Der Teil der Spur, der noch über der Scheibe liegt, ist frische Luft: gelb, bis das Teilchen durch den Rotor geht
    const C = this.C.array, A = this.A.array, K = this.cols.up; let k = 0; for (let i = 0; i < this.n; i++) { const m = this.mk[i], q = this.md[i] ? this.par : this, n = q && q.ax, ox = this.md[i] ? this.ox : 0, oy = this.md[i] ? this.oy : 0, oz = this.md[i] ? this.oz : 0; for (let s = 0; s < NP - 1; s++, k++) { const j = k * 4, a = k * 3; if (m && q && (A[a] + ox) * n.x + (A[a + 1] + oy) * n.y + (A[a + 2] + oz) * n.z > 0) { C[j] = K[0]; C[j + 1] = K[1]; C[j + 2] = K[2]; } C[j + 3] = Math.min(1, C[j + 3] * 1.45); } }
  }
}
const LUFT = [0, 1].map(i => { const l = new StromR(COARSE ? 260 : 460, 8); l.eng = 1; l.nr = i; l.ox = l.oy = l.oz = 0; return l; });
const luftRes = () => LUFT.forEach(l => { l.fresh = true; });
const FRISCH = '#ffd23f', GRUEN = '#2fd06f';
themeHooks.push(d => LUFT.forEach(l => { l.farben(d); const c = k => { const q = new T.Color(k); return [q.r, q.g, q.b]; }; l.cols.up = c(FRISCH); l.cols.re = c(GRUEN); }));
let lKey = '';
function luftStep(dt) {
  const on = S.air && !quad(), c = CN, H = c.H, zwei = !quad() && H.nR > 1, vx = c.V || 0, vy = S.pw < 0.5 ? -9 * (1 - S.pw) : 0, front = S.view === 'front' || S.view === 'behind', key = [S.id, S.view, S.kt, S.slice, S.pw].join(); if (key !== lKey) { lKey = key; luftRes(); }
  const lang = clamp(14 / Math.max(14, vx), 0.15, 1);                                    // schnelle Strömung läuft in Zeitlupe
  if (!on && !LUFT[0].g.visible && !LUFT[1].g.visible) return;
  LUFT.forEach((l, i) => { const an = on && (i === 0 || zwei); l.a = quad() ? 8 : H.R; l.ax.copy(ACH[i]); l.free.set(-vx, -vy, 0); l.vi = Math.max(2, (c.vi || [])[i] || 0) * (S.pw < 0.5 ? 0.6 : 1); l.gy = vx < 1 && S.pw > 0.95 ? -NAB[i].y : -1e9; l.slice = S.slice && S.view !== 'top'; if (front) l.u.set(0, 0, 1); else l.u.set(1, 0, 0); l.eng = S.id === 'tandem' ? 0.8 : 0.9; l.par = an && zwei ? LUFT[1 - i] : null; l.gruen = S.id === 'coax' && S.kt < 30; l.unten = LUFT[0]; if (l.par) { const d = _w1.copy(NAB[i]).sub(NAB[1 - i]); l.ox = d.x; l.oy = d.y; l.oz = d.z; } });
  // Beide Felder zuerst mit Ringen füllen, dann rechnen: sonst fehlt beim Start der Abwind des Partners
  if (on && zwei && LUFT[1].fresh) LUFT[1].reset(), LUFT[0].fresh = true;
  LUFT.forEach((l, i) => l.step(dt * lang, NAB[i], on && (i === 0 || zwei), S.rings && on && (i === 0 || zwei)));
}
