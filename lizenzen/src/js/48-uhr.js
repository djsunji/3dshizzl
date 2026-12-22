// 24-Stunden-Uhr: Mitternacht hinten, im Uhrzeigersinn. Aussen die Flugdienstzeit (Band) mit Bögen für die Flüge und Pfosten an der Grenze, innen die Ruhezeit.
const DIAL = group(STUD), RB = [8.3, 10.1], RR = [5.7, 7.3], RSB = [10.2, 10.8], RARC = 9.2;
const ang = m => m / 1440 * TAU, polar = (m, r, y) => V(Math.sin(ang(m)) * r, y || 0, -Math.cos(ang(m)) * r);
{ const p = mesh(new T.CylinderGeometry(12.6, 12.8, 0.6, 96), mStd('#e7ecf2', { roughness: 0.55 }), DIAL, [0, -0.31, 0]); p.castShadow = p.receiveShadow = true;
  const t = canvasTex(2048, 2048, g => { const c = 1024, k = 1024 / 12.5; g.fillStyle = '#f6f8fb'; g.beginPath(); g.arc(c, c, 1024, 0, TAU); g.fill();
    const wedge = (a, b, r0, r1, f) => { g.fillStyle = f; g.beginPath(); g.arc(c, c, r1 * k, a / 24 * TAU - Math.PI / 2, b / 24 * TAU - Math.PI / 2); g.arc(c, c, r0 * k, b / 24 * TAU - Math.PI / 2, a / 24 * TAU - Math.PI / 2, true); g.fill(); };
    const cg = g.createConicGradient(-Math.PI / 2, c, c); [[0, '#24365c'], [0.17, '#2d4470'], [0.27, '#f2c58b'], [0.33, '#dff0fb'], [0.5, '#fdf6dc'], [0.68, '#dff0fb'], [0.76, '#f0b27c'], [0.84, '#2d4470'], [1, '#24365c']].forEach(([a, b]) => cg.addColorStop(a, b)); g.fillStyle = cg; g.beginPath(); g.arc(c, c, 5.2 * k, 0, TAU); g.fill();
    wedge(0, 24, 5.6, 7.4, '#e3e9f0'); wedge(0, 24, 8.2, 10.2, '#e3e9f0'); wedge(2, 6, 7.5, 8.1, '#8a4bd0'); g.save(); g.translate(c, c); g.fillStyle = '#fff'; g.font = '800 38px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; 'WOCL'.split('').forEach((q, i) => { g.save(); g.rotate((3.4 + i * 0.4) / 24 * TAU); g.fillText(q, 0, -7.8 * k); g.restore(); });
    for (let h = 0; h < 24; h++) { const a = h / 24 * TAU; g.save(); g.rotate(a); g.fillStyle = h % 6 ? '#93a1b3' : '#13233d'; g.fillRect(-(h % 6 ? 2 : 5), -12.42 * k, h % 6 ? 4 : 10, 0.2 * k); g.strokeStyle = 'rgba(19,35,61,.10)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -5.3 * k); g.lineTo(0, -10.3 * k); g.stroke(); g.restore(); if (h % 2 === 0) { const r = 11.42 * k; g.fillStyle = '#13233d'; g.font = `800 ${h % 6 ? 62 : 86}px ${FONT}`; g.fillText(String(h).padStart(2, '0'), Math.sin(a) * r, -Math.cos(a) * r); } }
    g.restore(); }); t.t.anisotropy = 16; const m = mesh(new T.CircleGeometry(12.5, 96), new T.MeshStandardMaterial({ map: t.t, roughness: 0.6 }), DIAL, [0, 0.004, 0], [-Math.PI / 2, 0, 0]); m.receiveShadow = true; }
// Bandstück als Körper; Grösse a…b in Minuten
function bandGeo(a, b, r0, r1, h) { const n = Math.max(2, Math.ceil(Math.abs(b - a) / 10)), P = [], I = []; for (let i = 0; i <= n; i++) { const m = lerp(a, b, i / n); for (const [r, y] of [[r0, 0], [r0, h], [r0, h], [r1, h], [r1, h], [r1, 0]]) { const p = polar(m, r, y); P.push(p.x, p.y, p.z); } }
  for (let i = 0; i < n; i++) for (const q of [0, 2, 4]) { const u = i * 6 + q; I.push(u, u + 1, u + 6, u + 1, u + 7, u + 6); } const e = n * 6, k = P.length / 3; for (const [s, d] of [[0, 1], [e, -1]]) { const j = P.length / 3; for (const q of [0, 1, 3, 5]) P.push(P[(s + q) * 3], P[(s + q) * 3 + 1], P[(s + q) * 3 + 2]); if (d > 0) I.push(j, j + 2, j + 1, j, j + 3, j + 2); else I.push(j, j + 1, j + 2, j, j + 2, j + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
const band = c => { const m = mesh(new T.BufferGeometry(), mStd(c, {}), DIAL); m.material.color.copy(tone(c, 0.75)); Object.assign(m.material, { roughness: 0.42, side: T.DoubleSide }); m.castShadow = m.receiveShadow = true; m.userData.k = ''; return m; };
const setBand = (m, a, b, r, h, col) => { m.visible = b - a > 0.5; if (!m.visible) return; const k = [Math.round(a), Math.round(b), r[0], h].join(); if (m.userData.k !== k) { m.userData.k = k; m.geometry.dispose(); m.geometry = bandGeo(a, b, r[0], r[1], h); } if (col) m.material.color.copy(lin(col)); };
const B_ = { sby: band('#e2b93b'), fdp: band('#2563c9'), disc: band('#f2a516'), over: band('#e0364b'), post: band('#7f8ea3'), rest: band('#0f8f86'), free: band('#cfe3f7') };
B_.free.material.transparent = true; B_.free.material.opacity = 0.75;
const flagPost = c => { const g = group(DIAL); mesh(new T.CylinderGeometry(0.07, 0.07, 2.5, 12), post, g, [0, 1.25, 0]).castShadow = true; mesh(new T.BoxGeometry(2.0, 0.16, 0.14), mStd(c, { roughness: 0.45 }), g, [0, 0.75, 0]).castShadow = true; mesh(new T.SphereGeometry(0.17, 16, 12), mStd(c, { roughness: 0.4 }), g, [0, 2.55, 0]); return g; };
const P_MAX = flagPost('#e0364b'), P_DISC = flagPost('#f2a516');
const putPost = (g, m) => { g.position.copy(polar(m, RARC, 0)); g.rotation.y = Math.PI / 2 - ang(m); };
const LEGS = [...Array(10)].map(() => { const m = new T.Mesh(new T.BufferGeometry(), mStd('#d6246e', { roughness: 0.4 })); m.castShadow = true; m.visible = false; DIAL.add(m); return m; });
const HAND = group(DIAL); mesh(new T.BoxGeometry(0.1, 0.08, 10.4), new T.MeshBasicMaterial({ color: lin('#ffc21c').multiplyScalar(1.4) }), HAND, [0, 0.42, -5.4]); mesh(new T.CylinderGeometry(0.4, 0.45, 0.5, 28), post, HAND, [0, 0.25, 0]);
const MINI = group(DIAL), MS = { a321: 0.075, b777: 0.05 }; let miniB = null;
function miniUse(k) { if (miniB === k) return; miniB = k; while (MINI.children.length) MINI.remove(MINI.children[0]); const g = twin(k); g.scale.setScalar(MS[k]); g.position.x = (k === 'a321' ? 44.5 : 76.7) / 2 * MS[k]; MINI.add(g); }
const arcH = l => clamp((l[1] - l[0]) * 0.011, 0.55, 3.4), arcP = (l, u) => polar(lerp(l[0], l[1], u), RARC, 0.42 + arcH(l) * Math.pow(Math.sin(Math.PI * u), 0.8));
let PL = LX.plan(S.d), planK = '';
function setPlan() {
  const k = JSON.stringify(S.d); PL = LX.plan(S.d); if (k === planK) return; planK = k; LEGS.forEach((m, i) => { const l = PL.legs[i]; m.visible = !!l; if (!l) return; const p = []; for (let q = 0; q <= 28; q++) p.push(arcP(l, q / 28)); m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(p), 40, 0.085, 10); });
  putPost(P_MAX, S.d.rep + PL.max); putPost(P_DISC, S.d.rep + PL.max + PL.disc); P_DISC.visible = PL.fdp > PL.max;
}
const DUT = 20, dutyM = t => PL.t0 + clamp((t - 0.6) / (DUT - 1.8), 0, 1) * (PL.next - PL.t0), dutyT = m => 0.6 + (m - PL.t0) / (PL.next - PL.t0) * (DUT - 1.8);
function runDuty(t) {
  setPlan(); const m = dutyM(t), r = S.d.rep, lim = r + PL.max, e = Math.min(m, PL.end); setBand(B_.sby, PL.t0, Math.min(m, r), RSB, 0.3); setBand(B_.fdp, r, Math.min(e, lim), RB, 0.34); setBand(B_.disc, lim, Math.min(e, lim + PL.disc), RB, 0.34); setBand(B_.over, lim + PL.disc, e, RB, 0.34); setBand(B_.free, Math.max(r, e), lim, RB, 0.1); setBand(B_.post, PL.end, Math.min(m, PL.off), RB, 0.34); setBand(B_.rest, PL.off, m, RR, 0.34); if (m > r + PL.max && m < PL.end) B_.free.visible = false;
  HAND.rotation.y = -ang(m); miniUse(S.d.crew > 2 ? 'b777' : 'a321'); let p = null, d = null; const on = PL.legs.findIndex(l => m >= l[0] && m <= l[1]);
  if (on >= 0) { const l = PL.legs[on], u = (m - l[0]) / (l[1] - l[0]); p = arcP(l, u); d = arcP(l, Math.min(1, u + 0.01)).sub(arcP(l, Math.max(0, u - 0.01))); d.y *= 0.55; } else { const nx = PL.legs.find(l => l[0] > m), q = nx ? nx[0] : PL.end; p = polar(q, RARC, 0.42); d = polar(q + 2, RARC, 0).sub(polar(q - 2, RARC, 0)); }
  MINI.position.copy(p); MINI.quaternion.setFromUnitVectors(V(1, 0, 0), V(Math.hypot(d.x, d.z), d.y, 0).normalize()).premultiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.atan2(-d.z, d.x)));
}
/* ---------- Dienstplan: 42 Tage als Säulen, rollende Fenster als Glaskästen, vier Röhren dahinter ---------- */
const ROS = group(STUD), RW = 0.76, RN = 42, RX = i => (i - (RN - 1) / 2) * RW, RHH = 0.24, RZ = 4; plate(34, 5.2, ROS, 0, RZ); { const p = mesh(new T.BoxGeometry(15.6, 4.6, 3.6), mStd('#dfe6ee', { roughness: 0.55 }), ROS, [0, 1.69, -4.4]); p.castShadow = p.receiveShadow = true; }
const rosT = canvasTex(4096, 640), rosP = mesh(new T.PlaneGeometry(33.4, 4.9), new T.MeshStandardMaterial({ map: rosT.t, roughness: 0.6 }), ROS, [0, 0.004, RZ], [-Math.PI / 2, 0, 0]); rosP.receiveShadow = true;
const colG = new T.BoxGeometry(1, 1, 1); colG.translate(0, 0.5, 0); const COLD = new T.InstancedMesh(colG, mStd('#ffffff', { roughness: 0.45 }), RN), COLB = new T.InstancedMesh(colG, mStd('#b81a5b', { roughness: 0.4 }), RN); for (const m of [COLD, COLB]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; for (let i = 0; i < RN; i++) m.setColorAt(i, lin('#ffffff')); ROS.add(m); }
const FRM = [['d7', 7, '#f2a516', 4.6], ['d14', 14, '#0f8f86', 5.3], ['d28', 28, '#1d6fe0', 6.0]].map(([k, n, c, h], i) => { const g = group(ROS), m = mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide }), g); m.renderOrder = 4 + i; const e = new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: lin(c) })); g.add(e); const bar = mesh(new T.BoxGeometry(1, 0.12, 0.34), mStd(c, { roughness: 0.4 }), g, [0, -0.5, 0.62 + i * 0.12]); bar.castShadow = true; return { g, k, n, h, bar, d: 2.4 + i * 0.35 }; });
const RT = tubeSet(ROS, 4, 3.4, -4.6); RT.forEach(q => { q.g.position.y = 3.99; }); const M4 = new T.Matrix4(), roster = () => { const A = LX.ROST[S.ros][2]; if (!S.add) return A; const B = A.map(q => q.slice()); for (let i = 5; i < 42; i += 7) if (B[i][0] === 0) B[i] = [S.add, Math.round(S.add * 0.5)]; return B; };
let rosK = '';
const bars = () => S.yr ? LX.YEAR[S.yr][2].map(b => [b, b]) : roster();
function drawRoster() {
  const k = S.ros + S.add + S.yr; if (k === rosK) return; rosK = k; const A = bars(), yr = !!S.yr, g = rosT.g, W = 4096, H = 640, pw = 33.4, px = x => (x + pw / 2) / pw * W, w = yr ? 32 / 24 : RW, X = i => yr ? (i - 11.5) * w : RX(i); g.fillStyle = '#f6f8fb'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < A.length; i++) { g.fillStyle = (yr ? i < 12 : Math.floor(i / 7) % 2 === 0) ? '#e6ecf3' : '#f6f8fb'; g.fillRect(px(X(i) - w / 2), 0, w / pw * W + 1, H); g.fillStyle = '#5a6b80'; g.font = `700 ${yr ? 58 : 46}px ${FONT}`; g.fillText(yr ? 'JFMAMJJASOND'[i % 12] : String(i + 1), px(X(i)), 460); }
  if (yr) { g.fillStyle = INK; g.font = '800 76px ' + FONT; g.fillText('Year 1', px(X(5.5)), 565); g.fillText('Year 2', px(X(17.5)), 565); }
  for (let i = 0; i < RN; i++) { const q = A[i] || [0, 0], h = q[0] * (yr ? 0.036 : RHH), b = q[1] * (yr ? 0.036 : RHH); M4.makeScale(q[0] ? w * 0.74 : 0, Math.max(0.001, h), q[0] ? 1.25 : 0); M4.setPosition(X(i), 0.01, RZ - 0.3); COLD.setMatrixAt(i, M4); M4.makeScale(q[1] && !yr ? w * 0.5 : 0, Math.max(0.001, b), q[1] && !yr ? 0.35 : 0); M4.setPosition(X(i), 0.01, RZ + 0.4); COLB.setMatrixAt(i, M4); }
  COLD.instanceMatrix.needsUpdate = COLB.instanceMatrix.needsUpdate = true; rosT.t.needsUpdate = true;
}
const ROT = () => S.yr ? 16 : 18, rosDay = t => { const n = S.yr ? 24 : RN; return Math.min(n - 1, Math.floor(clamp((t - 0.4) / (ROT() - 1.2), 0, 0.99999) * n)); }, rosT4 = d => 0.4 + (d + 0.5) / (S.yr ? 24 : RN) * (ROT() - 1.2);
const inC = tone('#2f6fd6', 0.75), futC = tone('#b9c6d6', 0.75), oldC = tone('#7f93ad', 0.7);
function runRoster(t) {
  drawRoster(); const d = rosDay(t), yr = !!S.yr, A = bars(), w = yr ? 32 / 24 : RW, X = i => yr ? (i - 11.5) * w : RX(i);
  for (let i = 0; i < RN; i++) COLD.setColorAt(i, i > d ? futC : i > d - (yr ? 12 : 28) ? inC : oldC); COLD.instanceColor.needsUpdate = true;
  const F = yr ? [[d < 12 ? 0 : 12, d < 12 ? 11 : 23], [Math.max(0, d - 11), d], null] : FRM.map(f => [Math.max(0, d - f.n + 1), d]);
  FRM.forEach((f, i) => { const q = F[i]; f.g.visible = !!q; if (!q) return; const L = (q[1] - q[0] + 1) * w; f.g.scale.set(L, yr ? 4.6 + i * 0.6 : f.h, f.d); f.g.position.set((X(q[0]) + X(q[1])) / 2, (yr ? 4.6 + i * 0.6 : f.h) / 2 + 0.02, RZ - 0.1); });
  RT.forEach((q, i) => { q.g.visible = !yr || i < 2; q.g.position.x = yr ? (i - 0.5) * 4 : (i - 1.5) * 3.4; }); if (yr) { const s = LX.ysum(LX.YEAR[S.yr][2], d); setTube(RT[0], s.cal, 900, 1150, 'calendar year'); setTube(RT[1], s.roll, 1000, 1150 / 0.9, '12 months'); }
  else { const s = LX.sums(A, d); setTube(RT[0], s.d7, 60, 75, 'duty, 7 days'); setTube(RT[1], s.d14, 110, 137.5, 'duty, 14 days'); setTube(RT[2], s.d28, 190, 237.5, 'duty, 28 days'); setTube(RT[3], s.b28, 100, 125, 'flight, 28 days'); }
}
