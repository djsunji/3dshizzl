// Wer wo sitzt, liegt, arbeitet, geht oder schwimmt. Jede Person hat Ziel, Richtung und Haltung; gehen sie an einen neuen Platz, laufen sie dorthin.
const MAN = [...Array(NMEN)].map(() => ({ p: V(0, 0, 0), yaw: 0, ph: 0, go: false }));
const SITZE = [[5.42, -1, -1], [5.42, 1, -1], [6.52, -1, 1], [6.52, 1, 1], [7.36, -1, 1], [7.36, 1, 1], [3.99, -0.76, 1], [3.99, 0.76, 1]];   // aus pc-12/src/js/15-innen.js: Station, Seite, Blickrichtung
const P_ = MEN.POSE, nach = (x0, z0, x1, z1) => Math.atan2(-(z1 - z0), x1 - x0);
const ruht = () => S.act === 'rest';
// Lagerplätze: [x, z, Blick, Haltung, Höhe über dem Boden]
function platz(i) {
  const k = S.place, day = LI.el > 0, h = S.hour;
  if (S.walk) return [k === 'jungle' ? -30 - i * 1.7 : -24 - i * 2.1, k === 'jungle' ? (i % 2 - 0.5) * 0.5 : 13 + i * 0.5, PI + (k === 'jungle' ? 0 : -0.18), null, 0];
  if (k === 'desert') {
    if (S.mirror && i === 7) return [8.6, 5, 0.1, P_.spiegel, 0];
    if (S.act === 'work') { const J = [[-0.6, 9.1, -0.6, P_.grab], [4.5, 10.7, -0.9, P_.grab], [9.7, 7.6, -0.9, P_.knie], [13.7, 10.8, 2.6, P_.knie], [2, 5.4, -0.4, P_.knie], [-8.6, 9.2, 0.2, P_.grab], [9.4, -12.4, 0.3, P_.knie], [1.8, 11.9, 0.3, P_.steh]][i]; if (S.still || i !== 1) return [...J, 0]; }
    if (S.shel === 'built') { const x = -6.45 + (i % 4) * 1.28, z = i < 4 ? 3 : 5.3; return S.act === 'sit' || i % 3 === 1 ? [x, z, i < 4 ? -PI / 2 : PI / 2, P_.sitz, 0.16] : [x, z + 0.05, i < 4 ? -PI / 2 : -PI / 2, i % 4 === 2 ? P_.seite : P_.lieg, 0.16]; }
    if (S.shel === 'cabin') return ['sitz', i];
    return [[-3.4, 5.2, -0.8, P_.sitz], [-2, 6.6, -1.2, P_.sitz], [0.2, 9.8, 0.6, P_.steh], [3.4, 6.9, 2.6, P_.steh], [-5.4, 6.2, -0.4, P_.sitz], [-4.2, 7.7, 0.9, P_.steh], [5.4, 9.4, 2.4, P_.sitz], [1.9, 5.9, -2.9, P_.sitz]][i].concat(0);
  }
  if (k === 'arctic') {
    if (S.mirror && i === 7) return [8.6, 5, 0.1, P_.spiegel, 0];
    if (S.act === 'work') return [[4.4, 8.8, PI, P_.knie], [-2.4, 9.6, 2.5, P_.grab], [-7.9, 9.9, 0.6, P_.grab], [2.5, 10.1, 0.9, P_.steh], [-13.4, 10.4, 0.6, P_.grab], [-8, 5, -1, P_.knie], [9.5, -12.2, 0.4, P_.knie], [5.5, 7.6, 3.6, P_.steh]][i].concat(0);
    if (S.shel === 'built') { const [x, z] = DOM[i >> 2], j = i % 4, zz = -1.05 + j * 0.62, y = DOMY + (S.mat ? 0.1 : 0.02); if (S.act === 'sit') { const q = [[-0.72, 0.2, -0.05], [-0.55, -0.45, -0.6], [0.02, -0.72, -1.4], [0.62, -0.42, -2.5]][j]; return [x + q[0], z + q[1], q[2], P_.sitz, y]; } return j === 0 ? [x - 0.3, z - 0.72, -0.9, P_.sitz, y] : [x - 0.12 + (j === 0 ? 0 : 0.05), z + zz * 0.98 - 0.1, 0, j % 2 ? P_.seite : P_.lieg, y]; }
    if (S.shel === 'cabin') return ['sitz', i];
    return [[-2.4, 4.4, -0.3, P_.sitz], [-1.5, 4.8, -0.2, P_.sitz], [-0.6, 4.4, -0.2, P_.sitz], [0.6, 6.4, 2.9, P_.steh], [-3.4, 4.5, 0.1, P_.sitz], [-1.2, 6.3, 0.9, P_.steh], [-2.3, 6, 0.2, P_.steh], [2.2, 5.2, 2.7, P_.steh]][i].concat(0);
  }
  if (k === 'jungle') {
    if (S.mirror && i === 7) return [6.2, 17.5, -0.8, P_.spiegel, 0];
    if (S.act === 'work') return [[1.8, 9.5, PI, P_.knie], [2.2, 17.4, -0.8, P_.knie], [-1.2, 19.4, 0.5, P_.zeig], [12.6, 14.4, 1.3, P_.knie], [-4.4, 5, -1.3, P_.steh], [-10.9, 9.6, 0.6, P_.steh], [0.2, 20.7, -1.4, P_.knie], [-0.7, 10.4, 0.6, P_.steh]][i].concat(0);
    if (S.shel === 'built') { const x = PLA.x - PLA.L / 2 + 0.36 + i * 0.67; return S.act === 'sit' || i % 4 === 1 ? [x, PLA.z + 0.3, -PI / 2, P_.sitz, PLA.h + 0.05] : [x, PLA.z + 0.05, -PI / 2, i % 3 === 2 ? P_.seite : P_.lieg, PLA.h + 0.05]; }
    return [[-3, 4.8, -1.3, P_.sitz], [-4.4, 5.4, 0.3, P_.lieg], [-1.8, 6.9, -2.4, P_.steh], [2.2, 5.4, -1.6, P_.sitz], [-6.3, 6.6, 0.8, P_.seite], [1.6, 8.4, 2.4, P_.sitz], [-5.4, 8.4, 0.4, P_.lieg], [3.8, 7.8, 2.2, P_.steh]][i].concat(0);
  }
  return null;
}
const SITZF = new T.Matrix4(), HN = V(0, 0, 0);
function seeMann(i, t) {
  const x0 = INS.p.x, z0 = INS.p.z;
  if (S.swim === 'none') { const a = i / 8 * TAU + 0.2, r = 1.0, lie = S.canopy ? P_.insel : Object.assign({}, P_.insel, { lean: 26 }); if (S.mirror && i === 1 || S.fires && i === 1) return MEN.set(i, Math.cos(0.45) * 0.98, 0.12, Math.sin(0.45) * 0.98, -0.45, S.fires ? Object.assign({}, P_.knie, { lean: -4, ar: [40, 120], el: [30, 10] }) : Object.assign({}, P_.knie, { lean: 0, ar: [20, 98], el: [30, 55] }), INS.F()); return MEN.set(i, Math.cos(a) * r, 0.07, Math.sin(a) * r, -a + PI, lie, INS.F()); }
  if (S.swim === 'one' && i > 0) return MEN.hide(i); let x, z, yaw, o = P_.treib, d = 0;
  if (S.swim === 'huddle') { const n = 8, a = i / n * TAU, r = i < 8 ? 0.82 : 0; x = x0 + Math.cos(a) * r; z = z0 + Math.sin(a) * r; yaw = -a + PI; o = P_.rund; d = 0.02; } else if (S.swim === 'help') { if (i > 2) return MEN.hide(i); x = x0 + i * 2.1 - 2; z = z0 + (i % 2) * 1.5; yaw = -0.5 + i * 0.8; o = P_.help; } else { x = x0; z = z0; yaw = -0.7; const s = Math.sin(t * 2.6), m = S.wtMin; o = m < 5 ? { y: 0, lie: 12 + 3 * s, th: [30 + 20 * s, 30 - 20 * s], kn: [40, 40], ar: [90 + 20 * s, 90 - 20 * s], out: [50, 50], el: [40, 40], sp: 8 } : m < 30 ? { y: 0, lie: 20, th: [20, 12], kn: [30, 36], ar: [40 + 5 * s, 38], out: [48, 48], el: [30, 30], sp: 6 } : { y: 0, lie: 38, lean: 12, th: [8, 6], kn: [14, 18], ar: [14, 12], out: [34, 34], el: [10, 10], sp: 5 }; }
  MEN.set(i, x, seaH(x, z) - (o === P_.help ? 0.24 : 0.3) + d, z, yaw, o);
}
let leuteKey = '', LTOT = 0;
function leuteSync(t, dt, snap) {
  MEN.dress(S.place); if (isP('sea')) { for (let i = 0; i < NMEN; i++) { if (!S.raft && S.swim === 'none') MEN.hide(i); else seeMann(i, t); } spieg.p.copy(V(1.45, 1.25, 0.62).applyMatrix4(INS.F())); MEN.done(); return; }
  const tot = S.plan ? LTOT : 0;
  for (let i = 0; i < NMEN; i++) {
    const m = MAN[i], z = platz(i); if (z[0] === 'sitz') { const [st, s, r] = SITZE[i]; m.p.set(6.4 - st, 0, s * 0.44); m.yaw = 0; m.go = false; MEN.set(i, 6.4 - st - 0.02, 1.19 + 0.0, s * 0.44, r < 0 ? PI : 0, Object.assign({}, P_.stuhl, { y: 0.52 }), PC.ROOT.matrixWorld); continue; }
    const [x, zz, yaw, pose, up] = z, dx = x - m.p.x, dz = zz - m.p.z, d = Math.hypot(dx, dz);
    if (S.walk) { const w = (S.wk || 0), q = x - w; MEN.set(i, q, hAt(q, zz + Math.abs(q + 24) * 0.0) , zz + (isP('jungle') ? 0 : (q + 24) * -0.18 * -1) * 0, yaw, MEN.walk(t * 4.6 + i * 1.7, 0.9)); m.p.set(q, 0, zz); m.yaw = yaw; continue; }
    if (snap || d < 0.06 || d > 60) { m.p.set(x, 0, zz); m.yaw = yaw; m.go = false; let o = pose; if (o === P_.grab) { const s = Math.sin(t * 2.4 + i); o = { y: 0.86, lean: 34 + 10 * s, th: [22, -8], kn: [26, 14], ar: [58 + 14 * s, 44 + 14 * s], el: [28, 40] }; } else if (o === P_.knie) { const s = Math.sin(t * 3 + i * 2); o = Object.assign({}, P_.knie, { ar: [66 + 8 * s, 58 - 8 * s] }); }
      const y = hAt(x, zz) + up; if (tot && pose === P_.steh) o = P_.sitz; MEN.set(i, x, y + (o === P_.lieg || o === P_.seite || o === P_.sitz ? 0 : 0), zz, yaw, o); if (pose === P_.spiegel) spieg.p.set(x + 0.42, y + 1.62, zz + 0.12); }
    else { const v = Math.min(d, 1.7 * dt * Math.max(1, d / 7)); m.p.x += dx / d * v; m.p.z += dz / d * v; m.yaw = Math.atan2(-dz, dx); m.ph += v * 3.6; MEN.set(i, m.p.x, hAt(m.p.x, m.p.z), m.p.z, m.yaw, MEN.walk(m.ph, 0.85)); }
  }
  MEN.done();
}
