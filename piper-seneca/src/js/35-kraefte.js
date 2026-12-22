/* Piper Seneca V, Teil 35: Kräfte im Flug als Pfeile (Schub, Widerstand des mitdrehenden Propellers, Seitenruderkraft) und der Propellerstrahl.
   Länge der Pfeile nach dem Rechenkern; der Ansatzpunkt des Schubs zeigt, dass das abwärts laufende Blatt mehr zieht. */
const P_FORCE = part('forces', 'prop'), P_SLIP = part('slipstream', 'prop'), ARR = {};
(function () {
  const mk = (id, col) => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: lin(col), toneMapped: false }), sh = mesh(new T.CylinderGeometry(0.045, 0.045, 1, 16), m), hd = mesh(new T.ConeGeometry(0.13, 0.34, 20), m); sh.userData.keep = hd.userData.keep = true; g.add(sh, hd); P_FORCE.g.add(g); ARR[id] = { g: g, sh: sh, hd: hd }; };
  mk('t0', 0xffb224); mk('t1', 0xffb224); mk('d0', 0xff5a5a); mk('d1', 0xff5a5a); mk('r', 0x4ade80);
  /* Schraubenlinien hinter jedem Propeller */
  [0, 1].forEach(i => { const s = i ? 1 : -1; for (let k = 0; k < 4; k++) { const P = []; for (let j = 0; j <= 60; j++) { const t = j / 60, a = k * PI / 2 + t * 2.6 * PI * (i ? -1 : 1), r = 0.78 - 0.12 * Math.min(1, t * 4); P.push(V(1.2 - 6.6 * t, NAC.y + r * Math.sin(a + 0) + 0.05 * t, s * NAC.z + r * Math.cos(a) * -1)); } flow(P, { part: P_SLIP, col: '#bfe3ff', size: 0.028, gap: 0.28, v: 4.2, on: () => E.e[i].T > 250, rate: () => 0.4 + E.e[i].T / 3000 }); } });
})();
function setArrow(q, p, dir, len) { q.g.visible = len > 0.12; if (!q.g.visible) return; q.g.position.copy(p); q.g.quaternion.setFromUnitVectors(_Y, dir); const l = Math.max(0.05, len - 0.34); q.sh.scale.y = l; q.sh.position.y = l / 2; q.hd.position.y = l + 0.17; }
const _fx = V(1, 0, 0), _bx = V(-1, 0, 0);
function setForces() {
  if (!P_FORCE.on) return; const a = arms(E.CL || 0.5, E.same), k = 0.78 / 1000;
  [0, 1].forEach(i => { const t = E.e[i].T, z = (i ? 1 : -1) * a[i]; setArrow(ARR['t' + i], V(1.62, NAC.y, z), _fx, Math.max(0, t) * k); setArrow(ARR['d' + i], V(1.15, NAC.y, z), _bx, Math.max(0, -t) * k * 3.4); });
  const y = (E.rud || 0) / 28; setArrow(ARR.r, V(-6.2, 2.35, 0), V(0, 0, y > 0 ? -1 : 1), Math.abs(y) * Math.pow(E.ias / 80, 2) * 2.0);
}
