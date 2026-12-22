// Labor 1: Wandler (analog zu digital), Dualzahl aus acht Bits, einzelnes Gatter mit Schaltern, Bodenspoiler-Schaltung, Speicher.
/* ---------- Wandler ---------- */
const AD = (function () {
  const g = LG.adc, X0 = -6.5, W = 13, H = 5, y = v => v / 10 * H, NS = 200, o = { bits: [] };
  const back = shadowy(mesh(rgeo(W + 0.7, H + 0.9, 0.16, 0.1), matC('#10203a', { roughness: 0.6, metalness: 0.1 }), g, [0, H / 2, -0.35])); back.castShadow = false;
  const gp = plate(g, W, H, [0, H / 2, -0.25], 90); o.grid = bits => gp.draw('b' + bits, (c, w, h) => { const st = 10 / Math.pow(2, bits), few = bits <= 5; c.lineWidth = 1.5; for (let v = 0; v <= 10.001; v += few ? st : 1) { c.strokeStyle = 'rgba(150,185,235,.3)'; c.beginPath(); c.moveTo(0, h - v / 10 * h); c.lineTo(w, h - v / 10 * h); c.stroke(); } });
  for (const v of [0, 5, 10]) text(g, v + ' V', 0.9, 0.42, [X0 - 0.85, y(v), 0], { c: '#fff', bg: '#10203a', s: 0.66 });
  const mA = mStd(K.amber, { roughness: 0.3, emissive: K.amber, emissiveIntensity: 0.55 }), mD = mStd('#2f86ff', { roughness: 0.3, emissive: '#1d6fe0', emissiveIntensity: 0.6 }); o.ana = curve(g, 320, 0.065, mA, 0.1); o.dig = curve(g, 640, 0.05, mD, 1.0);
  const im = o.im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: lin('#5aa2ff'), roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.8 }), NS); im.castShadow = true; im.frustumCulled = false; g.add(im);
  for (let i = 0; i < 12; i++) o.bits.push(bitCube(g, 0.8, [0, 0.02, 2.5], K.blue)); const tag = o.tag = plate(g, 3.0, 0.5, [0, 0, 2.6], 120); o.now = mesh(new T.BoxGeometry(0.03, H, 0.03), mStd('#ffffff', { emissive: '#fff', emissiveIntensity: 0.6 }), g, [X0 + W, H / 2, 0.55]);
  const m4 = new T.Matrix4(); o.clock = 0;
  o.step = dt => {
    o.clock += dt; const t = o.clock, x = s => X0 + W + (s - t) / R.WIN * W, fs = S.fs, k1 = Math.floor(t * fs), k0 = Math.ceil((t - R.WIN) * fs), q = s => R.adc(R.sig(S.sig, s), S.bits); o.grid(S.bits);
    o.ana.set(u => { const s = t - R.WIN * (1 - u); return [x(s), y(R.sig(S.sig, s))]; });
    // Treppe: Wert der letzten Probe bis zur nächsten halten
    const P = []; for (let k = k0 - 1; k <= k1; k++) { const v = y(q(k / fs).v), a = Math.max(X0, x(k / fs)), b = Math.min(X0 + W, x((k + 1) / fs)); if (b > a) { if (S.sig === 'wave' && fs < 3) P.push([clamp(x(k / fs), X0, X0 + W), v]); else P.push([a, v], [b, v]); } }
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); let j = 1; o.dig.set(u => { const s = u * L[L.length - 1]; while (j < P.length - 1 && L[j] < s) j++; const w = clamp((s - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]), 0, 1); return [lerp(P[j - 1][0], P[j][0], w), lerp(P[j - 1][1], P[j][1], w)]; });
    let n = 0; const w = Math.min(0.24, W / R.WIN / fs * 0.55); for (let k = k0; k <= k1 && n < NS; k++) { const h = Math.max(0.02, y(q(k / fs).v)); m4.makeScale(w, h, 0.3).setPosition(x(k / fs), h / 2, 0.75); im.setMatrixAt(n++, m4); } im.count = n; im.instanceMatrix.needsUpdate = true;
    const c = o.last = q(k1 / fs), s = R.bin(c.code, S.bits); o.bits.forEach((b, i) => { b.m.visible = i < S.bits; if (i < S.bits) { b.m.position.x = (i - (S.bits - 1) / 2) * 0.92; b.set(+s[i]); } }); tag.m.position.set(0, -0.62, 2.72); textOn(tag, f1(c.v) + ' V', { c: '#fff', bg: K.blue, s: 0.68 }); o.v = R.sig(S.sig, t);
  };
  return o;
})();

/* ---------- Dualzahl ---------- */
const NU = (function () {
  const g = LG.num, o = { b: [], n: 0 }, X = i => (3.5 - i) * 1.75, s = 0.185, col = [new T.Color(), new T.Color()]; col[1].copy(lin('#2f86ff')); col[0].copy(lin('#8fa0b6'));
  const im = new T.InstancedMesh(new T.BoxGeometry(s * 0.9, s * 0.9, s * 0.9), new T.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1 }), 255); im.castShadow = true; im.frustumCulled = false; g.add(im); const m4 = new T.Matrix4(), bit = []; let k = 0;
  for (let i = 0; i < 8; i++) { const n = 1 << i, wd = Math.min(8, n); for (let j = 0; j < n; j++) { m4.makeTranslation(X(i) + (j % 8 - (wd - 1) / 2) * s, 1.1 + Math.floor(j / 8) * s, -0.35); im.setMatrixAt(k, m4); im.setColorAt(k, col[0]); bit[k++] = i; } }
  for (let i = 0; i < 8; i++) { o.b.push(bitCube(g, 1.25, [X(i), 0, 0.2], K.blue, () => { S.count = false; S.num ^= 1 << i; })); text(g, String(1 << i), 1.1, 0.46, [X(i), -0.93, 0.45], { c: '#fff', bg: '#24344c', s: 0.72 }); rbox(g, 1.6, 0.14, 1.2, PANEL, [X(i), 0.76, -0.35], 0.05); }
  rbox(g, 14.4, 0.24, 2.6, BODY, [0, -1.32, 0], 0.08); const p = plate(g, 5.2, 1.15, [0, 5.0, -0.3], 110); let was = -1; o.wrap = 0;
  o.step = dt => { if (S.count && S.play) { o.n += dt * 22; while (o.n >= 1) { o.n--; S.num = (S.num + 1) % 256; if (!S.num) o.wrap = 1.6; } } o.wrap = Math.max(0, o.wrap - dt); if (was === S.num) return; was = S.num; const v = R.bin(S.num, 8); o.b.forEach((b, i) => b.set(+v[7 - i])); for (let i = 0; i < 255; i++) im.setColorAt(i, col[S.num >> bit[i] & 1]); im.instanceColor.needsUpdate = true; textOn(p, '= ' + S.num, { c: '#fff', bg: '#10203a', s: 0.72 }); };
  return o;
})();

/* ---------- Gatterkörper ---------- */
function gateShape(t) {
  const s = new T.Shape(); if (t === 'NOT') { s.moveTo(-0.75, -0.8); s.lineTo(0.7, 0); s.lineTo(-0.75, 0.8); s.closePath(); return s; }
  if (/AND/.test(t)) { s.moveTo(-0.95, -0.85); s.lineTo(0.1, -0.85); s.absarc(0.1, 0, 0.85, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-0.95, 0.85); s.closePath(); return s; }
  s.moveTo(-1.0, -0.85); s.quadraticCurveTo(0.35, -0.88, 0.98, 0); s.quadraticCurveTo(0.35, 0.88, -1.0, 0.85); s.quadraticCurveTo(-0.52, 0, -1.0, -0.85); return s;
}
const GCOL = { AND: '#1d6fe0', OR: '#7c3aed', NOT: '#e08a1c', NAND: '#0f7fa8', NOR: '#a02fc0', XOR: '#0f9f8a' };
function gateBody(g, type, pos, k, label) {
  const o = group(g, pos); o.scale.setScalar(k || 1); const geo = new T.ExtrudeGeometry(gateShape(type), { depth: 0.42, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 32 }); geo.translate(0, 0, -0.21); shadowy(mesh(geo, mStd(GCOL[type], { roughness: 0.32, metalness: 0.15 }), o));
  if (/^N/.test(type)) shadowy(mesh(new T.SphereGeometry(0.16, 24, 16), M.chrome, o, [(type === 'NOT' ? 0.7 : /AND/.test(type) ? 0.95 : 0.98) + 0.16, 0, 0]));
  if (type === 'XOR') { const c = new T.QuadraticBezierCurve3(V(-1.32, -0.88, 0), V(-0.82, 0, 0), V(-1.32, 0.88, 0)); shadowy(mesh(new T.TubeGeometry(c, 20, 0.07, 10), mStd(GCOL.XOR, { roughness: 0.32 }), o)); }
  text(o, label || type, type === 'NOT' ? 0.8 : 1.35, 0.5, [type === 'NOT' ? -0.26 : -0.1, 0, 0.3], { c: '#fff', s: 0.8, px: 170 }); return o;
}
const outX = t => (/^N/.test(t) ? (t === 'NOT' ? 1.02 : 1.3) : 0.95);

/* ---------- Ein Gatter, darunter dieselbe Funktion aus Schaltern ---------- */
const GT = (function () {
  const g = LG.gate, o = { v: {} }; toggle(g, [-5.6, 3.55, 0], 'Input A', () => S.a, () => act('ab:' + (1 - S.a) + S.b)); const tb = toggle(g, [-5.6, 1.45, 0], 'Input B', () => S.b, () => act('ab:' + S.a + (1 - S.b)));
  o.out = lamp(g, [5.5, 2.5, 0.1], 0.5, K.on); const inA = {}, inB = {}, ou = {};
  rbox(g, 13.6, 3.7, 0.16, matC('#f4f7fb', { roughness: 0.7 }), [0, -1.75, -0.5], 0.1).receiveShadow = true;
  for (const t in R.GATES) {
    const G = group(g), two = R.GATES[t].n === 2; gateBody(G, t, [0.2, 2.5, 0], 1.35); inA[t] = wire(G, two ? [[-4.7, 3.55, 0.05], [-3.0, 3.55, 0.05], [-3.0, 3.05, 0.05], [-0.9, 3.05, 0.05]] : [[-4.7, 3.55, 0.05], [-3.0, 3.55, 0.05], [-3.0, 2.5, 0.05], [-0.8, 2.5, 0.05]], 0.085); inB[t] = two ? wire(G, [[-4.7, 1.45, 0.05], [-3.0, 1.45, 0.05], [-3.0, 1.95, 0.05], [-0.9, 1.95, 0.05]], 0.085) : null; ou[t] = wire(G, [[0.2 + outX(t) * 1.35, 2.5, 0.05], [4.8, 2.5, 0.05]], 0.085);
    // Schalterbild: links Batterie, parallele Zweige, rechts Lampe
    const br = R.GATES[t].br, Y = br.length === 1 ? [-1.75] : [-1.05, -2.5], sw = [], seg = [], xs = n => n === 1 ? [0] : [-1.55, 1.55]; const Z = -0.2;
    const feed = wire(G, [[-5.0, -1.75, Z], [-3.2, -1.75, Z]], 0.06), ret = wire(G, [[3.2, -1.75, Z], [4.95, -1.75, Z]], 0.06);
    br.forEach((z, i) => { const y = Y[i], q = xs(z.length), up = Math.abs(y + 1.75) > 0.01, S0 = [], a = [-3.2, -1.75, Z]; let x0 = -3.2;
      q.forEach((x, j) => { S0.push(wire(G, j === 0 && up ? [a, [-3.2, y, Z], [x - 0.6, y, Z]] : [[x0, y, Z], [x - 0.6, y, Z]], 0.06, { rad: 0.15 })); x0 = x + 0.6; const h = group(G, [x - 0.6, y, Z]), bl = group(h); shadowy(mesh(new T.CylinderGeometry(0.055, 0.055, 1.24, 12), M.brass, bl, [0.62, 0, 0], [0, 0, Math.PI / 2])); for (const e of [-0.6, 0.6]) mesh(new T.SphereGeometry(0.11, 16, 12), M.brass, G, [x + e, y, Z]); const inv = z[j][0] === '!'; text(G, z[j].slice(-1) + (inv ? ' opens' : ' closes'), 1.35, 0.32, [x, y - 0.34, Z + 0.1], { c: inv ? '#b45a00' : '#1a2738', s: 0.86, px: 150 }); sw.push({ bl, k: z[j], x: 0 }); });
      S0.push(wire(G, up ? [[x0, y, Z], [3.2, y, Z], [3.2, -1.75, Z]] : [[x0, y, Z], [3.2, y, Z]], 0.06, { rad: 0.15 })); seg.push(S0); });
    o.v[t] = { G, sw, seg, feed, ret };
  }
  const bat = group(g, [-5.65, -1.75, -0.05]); rodX(bat, 0.36, 1.0, matC('#1b1e22', { roughness: 0.4 }), [-0.12, 0, 0], 'x'); rodX(bat, 0.365, 0.42, matC('#c9872f', { roughness: 0.3, metalness: 0.7 }), [0.32, 0, 0], 'x'); rodX(bat, 0.13, 0.14, M.steel, [0.6, 0, 0], 'x'); o.bulb = lamp(g, [5.4, -1.75, 0], 0.36, '#f2b01c');
  o.step = dt => { const t = S.gate, u = o.v[t], a = S.a, b = S.b, y = R.GATES[t].f(a, b); for (const k in o.v) o.v[k].G.visible = k === t; tb.G.visible = R.GATES[t].n === 2; inA[t].set(a); if (inB[t]) inB[t].set(b); ou[t].set(y); o.out.set(y); o.bulb.set(y);
    const cl = u.sw.map(s => R.closed(s.k, a, b)); u.sw.forEach((s, i) => { s.x += ((cl[i] ? 0 : 1) - s.x) * (dt ? 1 - Math.exp(-dt / 0.07) : 1); s.bl.rotation.z = s.x * 0.52; }); u.feed.set(1, '#f2b01c'); u.ret.set(y, '#f2b01c'); let k = 0; R.GATES[t].br.forEach((z, i) => { let p = true; z.forEach((s, j) => { u.seg[i][j].set(p, '#f2b01c'); p = p && cl[k + j]; }); u.seg[i][z.length].set(p || y, '#f2b01c'); k += z.length; }); };
  return o;
})();

/* ---------- Bodenspoiler: vier Gatter, dazu das Flugzeug ---------- */
const SP = (function () {
  const g = LG.spoil, o = {}, N = [['gl', 'Left gear down'], ['gr', 'Right gear down'], ['arm', 'Spoilers armed'], ['idle', 'Levers idle'], ['rev', 'Reverse']], Y = { gl: 1.4, gr: -0.25, arm: -1.9, idle: -3.55, rev: -5.2 }, nm = { gl: 'L gear', gr: 'R gear', arm: 'Armed', idle: 'Idle', rev: 'Reverse' };
  for (const [k] of N) toggle(g, [-6.6, Y[k], 0], nm[k], () => S.sp[k], () => act('sp:' + k), { w: 1.6 });
  gateBody(g, 'AND', [-2.4, 0.58, 0], 0.95); gateBody(g, 'AND', [-2.4, -2.72, 0], 0.95); gateBody(g, 'OR', [0.9, -3.2, 0], 0.95); gateBody(g, 'AND', [4.0, -1.2, 0], 0.95); const z = 0.02, w = o.w = {}, L = (k, p) => { w[k] = wire(g, p, 0.065); };
  L('gl', [[-5.7, 1.4, z], [-4.4, 1.4, z], [-4.4, 0.95, z], [-3.25, 0.95, z]]); L('gr', [[-5.7, -0.25, z], [-4.4, -0.25, z], [-4.4, 0.2, z], [-3.25, 0.2, z]]); L('arm', [[-5.7, -1.9, z], [-4.4, -1.9, z], [-4.4, -2.35, z], [-3.25, -2.35, z]]); L('idle', [[-5.7, -3.55, z], [-4.4, -3.55, z], [-4.4, -3.1, z], [-3.25, -3.1, z]]); L('rev', [[-5.7, -5.2, z], [-1.2, -5.2, z], [-1.2, -3.58, z], [0.1, -3.58, z]]);
  L('g', [[-1.5, 0.58, z], [2.2, 0.58, z], [2.2, -0.82, z], [3.15, -0.82, z]]); L('a', [[-1.5, -2.72, z], [-0.8, -2.72, z], [-0.8, -2.82, z], [0.1, -2.82, z]]); L('o', [[1.8, -3.2, z], [2.4, -3.2, z], [2.4, -1.58, z], [3.15, -1.58, z]]); L('out', [[4.9, -1.2, z], [6.0, -1.2, z]]); o.lamp = lamp(g, [6.6, -1.2, 0.05], 0.42, K.on);
  o.x = 0; o.step = dt => { const s = S.sp, r = R.spoiler(s); for (const [k] of N) w[k].set(s[k]); for (const k of ['g', 'a', 'o', 'out']) w[k].set(r[k]); o.lamp.set(r.out); o.x += (r.out - o.x) * (dt ? 1 - Math.exp(-dt / 0.35) : 1); if (AC) AC.pose({ spoiler: o.x, gear: 1 }); };
  return o;
})();

/* ---------- Speicher: zwei NOR-Gatter, über Kreuz verbunden ---------- */
const ME = (function () {
  const g = LG.mem, o = {}, z = 0.02, w = {}, L = (k, p, zz) => { w[k] = wire(g, p.map(q => [q[0], q[1], q[2] === undefined ? z : q[2]]), 0.075); };
  const btn = (y, name, c, k) => { const G = group(g, [-6, y, 0]); rbox(G, 2.0, 1.7, 0.3, PANEL, [0, 0, 0], 0.1); text(G, name, 1.8, 0.36, [0, -0.6, 0.17], { c: '#1a2738', s: 0.84, px: 150 }); rodX(G, 0.5, 0.22, M.steel, [0, 0.16, 0.2], 'z'); const b = rodX(G, 0.4, 0.3, mStd(c, { roughness: 0.35 }), [0, 0.16, 0.36], 'z'); pick(G, () => act(k + ':1')); return b; };
  o.bs = btn(-1.5, 'Fault occurs', K.red, 'set'); o.br = btn(2.6, 'Reset', K.blue, 'rst'); gateBody(g, 'NOR', [0, 2.1, 0], 1.15); gateBody(g, 'NOR', [0, -1.0, 0], 1.15);
  L('r', [[-4.9, 2.6], [-1.0, 2.6]]); L('s', [[-4.9, -1.5], [-1.0, -1.5]]); L('q', [[1.5, 2.1], [4.9, 2.1]]); L('qn', [[1.5, -1.0], [3.4, -1.0]]); L('fb', [[2.5, 2.1], [2.5, 1.0], [-2.2, 0.1, 0.35], [-2.2, -0.52], [-1.0, -0.52]]); L('fa', [[2.5, -1.0], [2.5, 0.1], [-2.2, 1.0, -0.35], [-2.2, 1.6], [-1.0, 1.6]]);
  for (const y of [2.1, -1.0]) mesh(new T.SphereGeometry(0.14, 16, 12), M.brass, g, [2.5, y, z]); o.lamp = lamp(g, [5.7, 2.1, 0.1], 0.55, '#ff9d1c'); text(g, 'MASTER\nCAUTION', 1.9, 0.9, [5.7, 0.95, 0.1], { c: '#fff', bg: '#10203a', s: 0.72 });
  o.step = dt => { S.set = Math.max(0, S.set - dt); S.rst = Math.max(0, S.rst - dt); const s = S.set > 0 ? 1 : 0, r = S.rst > 0 ? 1 : 0, L = R.latch(s, r, S.q); S.q = L.q; w.r.set(r, K.blue); w.s.set(s, K.red); w.q.set(L.q); w.fb.set(L.q); w.qn.set(L.qn); w.fa.set(L.qn); o.lamp.set(L.q); o.bs.position.z = s ? 0.26 : 0.36; o.br.position.z = r ? 0.26 : 0.36; };
  return o;
})();
