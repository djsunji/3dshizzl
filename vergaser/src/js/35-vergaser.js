// Schwimmervergaser im Schnitt (Bauart Marvel-Schebler, Luft von unten nach oben). Achse y, Schnitt bei z = 0, Masse in cm (ungefähr).
// Venturi, Düse, Schwimmerkammer, Gemischventil, Luftkorrektur, Leerlauf, Beschleunigerpumpe, Drosselklappe, Eis, Luft- und Benzinteilchen.
const CARB = new T.Group(); scene.add(CARB);
const YT = 3.6, RT = 1.98, LEV = -0.86, TIP = -0.5, CB = {};
const throat = y => y < -0.6 ? lerp(2.25, 1.5, smooth(y, -4.4, -0.9)) : lerp(1.5, 2.0, smooth(y, -0.3, 2.3));   // innerer Halbmesser
const plateA = thr => lerp(7, 87, Math.pow(clamp(thr, 0, 1), 0.92)) * DEG;                                      // Winkel der Klappe, 0 = zu
/* Farbe der Lufttemperatur: violett und blau unter null, hell bei 15 °C, orange bis rot aus dem Heizmantel */
const TC = [[-32, '#5b2fd0'], [-14, '#2446e0'], [-1, '#1f86f2'], [12, '#35b8e8'], [24, '#5ccdb8'], [40, '#ffae3b'], [62, '#ff5a1f']].map(a => [a[0], lin(a[1])]);
const tempCol = (t, c) => { let i = 0; while (i < TC.length - 2 && t > TC[i + 1][0]) i++; return (c || new T.Color()).copy(TC[i][1]).lerp(TC[i + 1][1], clamp((t - TC[i][0]) / (TC[i + 1][0] - TC[i][0]), 0, 1)); };
const hx = t => '#' + tempCol(t).convertLinearToSRGB().getHexString();
const NZ = (() => { const h = (a, b, c) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }, f = t => t * t * (3 - 2 * t); return (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = f(x - i), v = f(y - j), w = f(z - k), L = lerp; return L(L(L(h(i, j, k), h(i + 1, j, k), u), L(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), L(L(h(i, j, k + 1), h(i + 1, j, k + 1), u), L(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w); }; })();
const BRASS = new T.MeshStandardMaterial({ color: lin('#cfa03f'), metalness: 0.75, roughness: 0.32, side: T.DoubleSide }), KNOB = mStd('#c62228', { roughness: 0.36, metalness: 0.15 }), KNOBK = mStd('#1a1d21', { roughness: 0.4, metalness: 0.1 });

(function body() {
  const cyl = (x, z, r, y, a, b) => Math.max(Math.hypot(x, z) - r, a - y, y - b), box = (x, y, z, x0, y0, x1, y1, d, r) => sBox(x, y, z, [(x0 + x1) / 2, (y0 + y1) / 2, 0], [(x1 - x0) / 2, (y1 - y0) / 2, d], r);
  const BORE = [[[4.05, -3.7], [4.05, -4.42], 0.2], [[4.05, -4.4], [0, -4.4], 0.17], [[0, -4.42], [0, TIP + 0.1], 0.17], [[3.42, -4.4], [3.42, 1.15], 0.1], [[3.42, 1.08], [3.95, 1.08], 0.1], [[2.95, -4.4], [2.95, 3.95], 0.1], [[2.95, 3.86], [1.8, 3.86], 0.085], [[2.95, 3.22], [1.8, 3.22], 0.085], [[7.9, 0], [7.9, -4.9], 0.42], [[7.9, -4.88], [2.0, -4.88], 0.1], [[5.6, 1.1], [5.6, 2.6], 0.2], [[7.9, 1.1], [7.9, 2.6], 0.14], [[4.05, 1.1], [4.05, 2.6], 0.16]];
  const f = (x, y, z) => {
    let d = Math.min(cyl(x, z, 2.62, y, -6.2, 6.2), cyl(x, z, 3.35, y, 5.7, 6.2), cyl(x, z, 3.3, y, -6.2, -5.75), box(x, y, z, 1.6, -5.35, 3.8, 4.5, 1.05, 0.25));
    let b = box(x, y, z, 2.9, -5.35, 9.35, 2.15, 3.0, 0.4); b = Math.max(b, -box(x, y, z, 3.78, -3.9, 8.85, 1.3, 2.5, 0.22)); b = Math.min(b, cyl(x - 7.9, z, 0.72, y, -5, -1.6)); d = Math.min(d, b);
    d = Math.max(d, -(Math.hypot(x, z) - throat(y)));
    d = Math.min(d, sCap(x, y, z, [0, -4.4, 0], [2.6, -4.4, 0], 0.4), Math.max(sCap(x, y, z, [0, -4.4, 0], [0, TIP, 0], 0.4, 0.3), y - TIP));
    for (const h of BORE) d = Math.max(d, -sCyl(x, y, z, h[0], h[1], h[2])); return d;
  };
  CARB.add(cast(f, [-3.6, -6.5, -3.3], [9.65, 6.5, 0.3], 0.105, HOUSE, 2, 0, -1, null, { cap: 0.03, sdf: true }));
  const bp = [20, 70, 110, 160].map(a => [2.98 * Math.cos(-a * DEG), 6.27, 2.98 * Math.sin(-a * DEG)]); bolts(CARB, bp, [0, 1, 0], 0.22, 0.16); bolts(CARB, bp.map(p => [p[0], -6.27, p[2]]), [0, 1, 0], 0.22, 0.16);
  // Benzin: Kammer, Kanäle
  const g = CB.fuel = group(CARB), Fm = FU.gas, vol = new T.MeshPhysicalMaterial({ color: lin('#f5b21c'), roughness: 0.08, metalness: 0, transparent: true, opacity: 0.62, depthWrite: false, side: T.DoubleSide, emissive: lin('#8a5200'), emissiveIntensity: 0.28 });
  const h = LEV + 3.88, m = mesh(new T.BoxGeometry(5.05, h, 2.44), vol, g, [6.315, -3.88 + h / 2, -1.24]); m.renderOrder = 2; CB.vol = m;
  CB.surf = mesh(new T.PlaneGeometry(5.05, 2.44), new T.MeshPhysicalMaterial({ color: lin('#ffd25a'), roughness: 0.03, transparent: true, opacity: 0.55, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), g, [6.315, LEV, -1.24], [-Math.PI / 2, 0, 0]); CB.surf.renderOrder = 3;
  CB.ch = [seg(g, [4.05, -3.9], [4.05, -4.55], 0.2, Fm), seg(g, [4.2, -4.4], [-0.14, -4.4], 0.17, Fm), seg(g, [0, -4.4], [0, LEV + 0.05], 0.17, Fm), seg(g, [2.95, -4.4], [2.95, LEV], 0.1, Fm), seg(g, [3.42, -4.4], [3.42, LEV - 0.6], 0.1, Fm), seg(g, [7.9, -4.88], [2.0, -4.88], 0.1, Fm)]; CB.pumpF = seg(g, [7.9, -4.8], [7.9, -2.6], 0.42, Fm);
  CB.idleF = seg(g, [2.95, LEV], [2.95, 3.86], 0.1, Fm); CB.idleH = seg(g, [2.95, 3.86], [2.0, 3.86], 0.085, Fm); CB.nozF = seg(g, [0, LEV], [0, TIP + 0.02], 0.17, Fm);
  // Düsen aus Messing: Hauptdüse, Leerlaufdüse
  halfRev(CARB, [[0.08, 0], [0.165, 0.03], [0.165, 0.26], [0.08, 0.26]], BRASS, [3.6, -4.4], 0); halfRev(CARB, [[0.045, 0], [0.098, 0], [0.098, 0.3], [0.045, 0.3]], BRASS, [2.95, -2.2], 90);
  // Gemischventil: Nadel von oben, mit rotem Hebel
  const mx = CB.mixV = group(CARB, [4.05, 0, 0]); add(mx, rev([[0, -4.35], [0.05, -4.3], [0.18, -3.95], [0.13, -3.85], [0.13, 3.3], [0, 3.3]], M.brass, { seg: 24 })); add(mx, rev([[0, 3.25], [0.36, 3.3], [0.42, 3.55], [0.36, 3.85], [0, 3.92]], KNOB, { seg: 28 })); halfRev(CARB, [[0.16, 0], [0.42, 0], [0.42, 0.5], [0.16, 0.5]], BRASS, [4.05, 2.15], 90, { seg: 12 });
  // Schwimmer mit Hebel, Schwimmernadel, Zulauf
  const fl = CB.float = group(CARB), fb = (x, y, z) => { const a = sBox(x, y, z, [5.75, -0.62, 0], [1.12, 0.62, 1.7], 0.32); return Math.max(a, -(a + 0.13)); }; { const c = cast(fb, [4.5, -1.4, -1.9], [7.0, 0.15, 0.3], 0.075, BRASS, 2, 0, -1, BRASS, { cap: 0.03 }); fl.add(c); }
  CB.arm = group(CARB, [7.15, 0.95, -0.2]); rbox(CB.arm, 2.0, 0.09, 0.4, MATS.bolt, [-0.95, 0, 0], null, 0.04, 0.02); rod(CB.arm, [0, 0, -0.4], [0, 0, 0.32], 0.09, MATS.shaft, 14); rod(CB.arm, [-1.42, 0, 0], [-1.42, -1.0, 0], 0.06, MATS.bolt, 10);
  CB.needle = group(CARB, [5.6, 0, 0]); add(CB.needle, rev([[0, 1.0], [0.1, 1.0], [0.1, 1.42], [0.17, 1.5], [0.02, 1.82], [0, 1.82]], MATS.shaft, { seg: 24 })); halfRev(CARB, [[0.1, 0], [0.2, 0], [0.2, 0.5], [0.13, 0.5]], BRASS, [5.6, 1.68], 90);
  stub(CARB, [5.6, 2.15], 90, 1.5, 0.2, Fm); CB.inF = stream(CARB, [[5.6, 3.6], [5.6, 1.6]], { col: '#fff1b8', size: 0.16, v: 1.2, per: 2 });
  // Beschleunigerpumpe
  const p = CB.pump = group(CARB, [7.9, 0, 0]); add(p, rev([[0, -2.5], [0.4, -2.5], [0.4, -2.2], [0.12, -2.1], [0.12, 4.0], [0, 4.0]], MATS.shaft, { seg: 28 })); add(p, rev([[0.36, -2.52], [0.425, -2.52], [0.425, -2.3], [0.36, -2.3]], MATS.rubber, { seg: 28 })); CB.pspr = helix(0.3, 1, 6, 0.035, MATS.bolt); CARB.add(CB.pspr);
  CB.link = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 1, 14), MATS.shaft); CB.link.castShadow = true; CARB.add(CB.link); hose(CARB, [[2.25, -4.88, -0.02], [0.8, -4.88, -0.02], [0.72, -4.3, -0.05], [0.72, -1.2, -0.05]], 0.1, M.brass, 0.35);
  // Drosselklappe mit Welle; Hebel dahinter
  const t = CB.plate = group(CARB, [0, YT, 0]), pg = new T.CylinderGeometry(RT * 0.995, RT * 0.995, 0.13, 48, 1, false, Math.PI / 2, Math.PI), pm = new T.Mesh(pg, BRASS); shadow(pm); t.add(pm); const cap = new T.Mesh(new T.PlaneGeometry(RT * 1.99, 0.13), BRASS); t.add(cap); rod(t, [0, 0, -3.5], [0, 0, 0.02], 0.2, MATS.shaft, 24); rbox(t, 2.2, 0.5, 0.16, MATS.bolt, [0.8, 0, -3.3], null, 0.22, 0.03); bolts(t, [[-0.4, 0.14, -0.7], [0.4, 0.14, -0.7], [0, 0.14, -1.3]].slice(0, 2), [0, 1, 0], 0.12, 0.08);
})();

/* ---------- Eis: Schalen, die auf Wand, Klappe und Düse wachsen ---------- */
const ICE = (function () {
  const mat = new T.MeshPhysicalMaterial({ color: lin('#e9f6ff'), roughness: 0.34, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.3, envMapIntensity: 1.3, emissive: lin('#7fb4e6'), emissiveIntensity: 0.16, side: T.DoubleSide }), L = [];
  look(mat, 'ice', `{ float n = oN(vOp * 9.0) * 0.6 + oN(vOp * 23.0) * 0.4; diffuseColor.rgb *= mix(vec3(0.42, 0.66, 0.92), vec3(1.0), smoothstep(0.2, 0.8, n)); float g = oN(vOp * 60.0); diffuseColor.rgb += step(0.86, g) * 0.25; diffuseColor.rgb *= mix(vec3(0.6, 0.76, 0.92), vec3(1.0), smoothstep(-1.9, -0.1, vOp.z)); }`, `{ vec3 q = vOp * 14.0; float e = 0.3, n0 = oN(q); vec3 g = vec3(oN(q + vec3(e,0,0)) - n0, oN(q + vec3(0,e,0)) - n0, oN(q + vec3(0,0,e)) - n0); normal = normalize(normal - (viewMatrix * vec4(g, 0.0)).xyz * 0.55); }`);
  /* fn(u, v) → [Ort, Normale, Gewicht]; u läuft von Schnittkante zu Schnittkante */
  function shell(parent, nu, nv, fn) {
    const cols = nu + 5, N = cols * (nv + 1), P = new Float32Array(N * 3), B = [], ind = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) { const u = clamp((i - 2) / nu, 0, 1), [p, n, w] = fn(u, j / nv), base = i === 0 || i === cols - 1, q = 0.35 + 0.75 * NZ(p[0] * 2.3 + 9, p[1] * 2.3 + 9, p[2] * 2.3 + 9) + 0.35 * NZ(p[0] * 6.1, p[1] * 6.1 + 40, p[2] * 6.1 + 20); B.push([p, n, base ? 0 : w * q]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < cols - 1; i++) { if (i === 1 || i === cols - 3) continue; const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1; ind.push(a, b, d, a, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(ind); const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); let last = -1;
    const o = { m, set(a) { m.visible = a > 0.004; if (!m.visible || Math.abs(a - last) < 0.004) return; last = a; for (let i = 0; i < N; i++) { const [p, n, w] = B[i], t = w * a; P[i * 3] = p[0] + n[0] * t; P[i * 3 + 1] = p[1] + n[1] * t; P[i * 3 + 2] = p[2] + n[2] * t; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); } }; L.push(o); return o;
  }
  const ring = (y0, y1, w) => (u, v) => { const a = Math.PI + u * Math.PI, y = lerp(y0, y1, v), r = throat(y) + 0.01, c = Math.cos(a), s = Math.sin(a); return [[r * c, y, r * s - 0.001], [-c, 0, -s], w(y, u)]; }, bell = (y, a, b, c, d) => smooth(y, a, b) * (1 - smooth(y, c, d));
  const wall = shell(CARB, 56, 34, ring(2.3, 6.1, (y, u) => bell(y, 2.3, 3.3, 4.6, 6.1) * (0.75 + 0.35 * Math.abs(Math.cos(u * Math.PI)))));
  const ven = shell(CARB, 50, 22, ring(-0.9, 2.2, y => bell(y, -0.9, 0.3, 1.0, 2.2) * 0.55));
  const disc = s => (u, v) => { const a = Math.PI + u * Math.PI, r = RT * 0.99 * v, rim = smooth(v, 0.55, 0.92) * (1 - smooth(v, 0.965, 1) * 0.8); return [[r * Math.cos(a), s * 0.066, r * Math.sin(a)], [0, s, 0], (0.42 + 0.55 * rim + 0.3 * (1 - smooth(v, 0.05, 0.3))) * (v > 0.995 ? 0.2 : 1)]; };
  const top = shell(CB.plate, 46, 24, disc(1)), bot = shell(CB.plate, 46, 24, disc(-1));
  const noz = shell(CARB, 30, 18, (u, v) => { const a = Math.PI + u * Math.PI, y = lerp(-1.6, TIP + 0.02, v), r = lerp(0.33, 0.3, v) + 0.005, c = Math.cos(a), s = Math.sin(a); return [[r * c, y, r * s], [c, 0.25, s], smooth(v, 0, 0.75) * 0.5]; });
  return { mat, wall, set(g, thr, blk) { const a = Math.max(1 - Math.exp(-g / 7.5), Math.min(0.62, (blk || 0) * 0.7)); const b = Math.max(0, a - 0.05); wall.set(b * 1.5); top.set(b * 1.2); bot.set(b * 0.5); ven.set(Math.max(0, a - 0.12) * 0.9); noz.set(Math.max(0, a - 0.06) * 0.7); this.t = a * 1.0; }, t: 0 };
})();

/* ---------- Strömung: Luftpfeile und Benzintröpfchen teilen sich an der Klappe ---------- */
const FIELD = (function () {
  let al = 0.5; const LOW = -7.2, TOP = 9.4;
  // Grenze zwischen dem Strom links und rechts der Klappe (rechts liegt die Kante tief)
  const div = y => { const s = RT * Math.sin(al), c = RT * Math.cos(al), a = YT - s, b = YT + s; return y <= a ? c * smooth(y, a - 2.4, a) : y < b ? lerp(c, -c, (y - a) / Math.max(0.01, b - a)) : -c * (1 - smooth(y, b, b + 2.4)); };
  const rad = y => Math.max(0.5, (y < -6.2 ? 2.3 : throat(y)) - (y > 2.4 && y < 6 ? ICE.t * smooth(y, 2.4, 3.3) * (1 - smooth(y, 4.8, 6)) : 0)) * 0.94;
  const N = 420, G = new T.ConeGeometry(0.075, 0.3, 6), mA = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0.95 }), A = new T.InstancedMesh(G, mA, N), ND = 220, gd = new T.IcosahedronGeometry(0.075, 1), Dm = new T.InstancedMesh(gd, new T.MeshStandardMaterial({ color: lin('#ffbe1a'), roughness: 0.15, metalness: 0, emissive: lin('#c97a00'), emissiveIntensity: 0.55 }), ND), NS = 120, Sm = new T.InstancedMesh(new T.OctahedronGeometry(0.06, 0), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NS);
  for (const m of [A, Dm, Sm]) { m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; CARB.add(m); } A.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); A.renderOrder = 4;
  const rn = rng(97), P = [], Q = [], K = []; for (let i = 0; i < N; i++) P.push({ s: rn() < 0.5 ? 0 : 1, q: 0.06 + 0.88 * rn(), k: Math.pow(rn(), 1.5) * 0.72, y: LOW + (TOP - LOW) * rn(), j: rn() }); for (let i = 0; i < ND; i++) Q.push({ s: rn() < 0.5 ? 0 : 1, q: 0.1 + 0.8 * rn(), k: rn() * 0.5, u: rn(), j: rn() }); for (let i = 0; i < NS; i++) K.push({ s: rn() < 0.5 ? 0 : 1, q: 0.05 + 0.9 * rn(), k: rn() * 0.6, u: rn(), j: rn() });
  const o = new T.Object3D(), up = V(0, 1, 0), d = V(), c = new T.Color();
  const X = (s, q, y) => { const r = rad(y), b = clamp(div(y), -r + 0.05, r - 0.05); return s ? lerp(b, r, q) : lerp(-r, b, q); }, wid = (s, y) => { const r = rad(y), b = clamp(div(y), -r + 0.05, r - 0.05); return Math.max(0.12, (s ? r - b : r + b) * r / 2); };
  const Z = (x, y, k) => 0.06 - k * Math.sqrt(Math.max(0, rad(y) * rad(y) - x * x));
  /* f: { thr, flow 0…1, fuel 0…1, tp, ice: Schneeteilchen 0…1, pump 0…1 } */
  function step(dt, f) {
    al = plateA(f.thr); const tp = f.tp, sp = f.flow > 0.004 ? 1.2 + 5.2 * f.flow : 0, dens = clamp(0.25 + f.flow * 0.9, 0, 1);
    const tAt = y => { const a = tp.in - tp.dv * smooth(y, -3.5, -0.6) * (1 - 0.5 * smooth(y, 0.5, 2.5)), b = tp.df * smooth(y, -0.4, 3.0), e = tp.dt * smooth(y, YT - 0.7, YT + 0.5); return a - b - e; };
    for (let i = 0; i < N; i++) { const p = P[i], w = wid(p.s, p.y), v = clamp(sp * 2.2 / w, sp * 0.5, 26); p.y += v * dt; if (p.y > TOP) p.y = LOW + (p.y - TOP) % 1; const x = X(p.s, p.q, p.y), x2 = X(p.s, p.q, p.y + 0.12); o.position.set(x, p.y, Z(x, p.y, p.k)); d.set(x2 - x, 0.12, 0).normalize(); o.quaternion.setFromUnitVectors(up, d); const e = Math.min(1, (p.y - LOW) * 1.2, (TOP - p.y) * 1.2); o.scale.setScalar(p.j < dens && sp > 0 ? Math.max(0.001, e) * 1.15 : 0.0001); o.scale.y *= clamp(0.75 + v * 0.05, 0.8, 1.7); o.updateMatrix(); A.setMatrixAt(i, o.matrix); A.setColorAt(i, tempCol(tAt(p.y), c)); }
    A.instanceMatrix.needsUpdate = A.instanceColor.needsUpdate = true;
    const main = smooth(f.thr, 0.07, 0.2), idle = 1 - smooth(f.thr, 0.1, 0.26);
    for (let i = 0; i < ND; i++) { const p = Q[i], kind = i < ND * 0.72 ? 0 : i < ND * 0.88 ? 1 : 2; p.u += dt * (kind === 1 ? 0.55 : 0.35 + 0.5 * f.flow); if (p.u > 1) p.u -= 1; let s = 0, x, y, z;
      if (kind === 0) { y = lerp(TIP + 0.05, 7.6, p.u); const sprd = smooth(p.u, 0, 0.3), xs = X(p.s, p.q, y); x = lerp((p.q - 0.5) * 0.25, xs, sprd); z = Z(x, y, p.k * sprd); s = p.j < f.fuel * main ? (1 - 0.72 * p.u) * 1.15 : 0; }
      else if (kind === 1) { const h2 = f.thr > 0.05 && i % 2; y = lerp(h2 ? 3.22 : 3.86, 8, p.u); x = 1.95 - smooth(p.u, 0, 0.5) * (0.35 + p.q * 1.6); z = 0.05 - p.k * 0.6 * p.u; s = p.j < f.fuel * idle * 1.6 && f.flow > 0.004 ? 0.85 * (1 - 0.6 * p.u) : 0; }
      else { y = lerp(-1.15, 7.2, p.u); x = lerp(0.72, X(1, 0.35 + p.q * 0.5, y), smooth(p.u, 0, 0.25)); z = Z(x, y, p.k * p.u); s = p.j < f.pump * 1.5 ? 1.45 * (1 - 0.6 * p.u) : 0; }
      o.position.set(x, y, z); o.quaternion.identity(); o.scale.setScalar(Math.max(0.0001, s * Math.min(1, (1 - p.u) * 8))); o.updateMatrix(); Dm.setMatrixAt(i, o.matrix); }
    Dm.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NS; i++) { const p = K[i]; p.u += dt * (0.25 + 0.4 * f.flow); if (p.u > 1) p.u -= 1; const y = lerp(0.4, 6.4, p.u), x = X(p.s, p.q, y); o.position.set(x + Math.sin(p.u * 30 + p.j * 9) * 0.04, y, Z(x, y, p.k) + 0.03); o.rotation.set(p.u * 9, p.j * 6, p.u * 5); o.scale.setScalar(p.j < f.ice ? 0.95 * Math.min(1, p.u * 6, (1 - p.u) * 6) + 0.0001 : 0.0001); o.updateMatrix(); Sm.setMatrixAt(i, o.matrix); }
    Sm.instanceMatrix.needsUpdate = true;
  }
  return { step };
})();
/* Teile nach dem Zustand stellen. Rückgabe: nichts */
let pumpJet = 0, lastThr = null, mixG = null;
function setCarb(e, s, dt) {
  const a = e.a, thr = s.thr; if (lastThr === null) lastThr = thr; const dth = thr - lastThr; lastThr += dth * (dt ? 1 - Math.exp(-dt / 0.14) : 1); pumpJet = Math.max(0, pumpJet - (dt || 0) * 0.9); if (dth > 0.02 && dt) pumpJet = Math.min(1, pumpJet + dth * 4 * dt / 0.14);
  const th = lastThr; CB.plate.rotation.z = -plateA(th); CB.pump.position.y = lerp(1.1, 0, th); const py = CB.pump.position.y; CB.pumpF.span([7.9, -4.8], [7.9, -2.55 + py]); CB.pspr.position.set(7.9, 2.35, 0); CB.pspr.scale.set(1, 1.35 + py, 1); CB.link.position.set(7.9, 4.3 + py, -0.6); CB.link.scale.y = 0.01;
  mixG = mixG === null || !dt ? s.mix : mixG + (s.mix - mixG) * (1 - Math.exp(-dt / 0.15)); CB.mixV.position.y = -0.0 + 0.55 * mixG;
  const q = clamp(a.fuel / 40, 0, 1), on = a.phi > 0.01 && e.rpm > 150, fu = on ? clamp(0.25 + q * 0.95, 0, 1) * smooth(a.phi, 0.2, 1.3) * 1.05 : 0, fl = clamp(a.mdot / 0.11, 0, 1);
  CB.float.position.y = LEV + 0.86 - q * 0.05; CB.arm.rotation.z = 0.02 + q * 0.07; CB.needle.position.y = -0.03 - q * 0.12; CB.inF.v = on ? 0.3 + q : 0;
  const main = smooth(th, 0.07, 0.2); CB.nozF.visible = on && main > 0.2; CB.idleF.visible = CB.idleH.visible = on && th < 0.24;
  FIELD.step(dt || 0, { thr: th, flow: fl, fuel: fu, tp: e.tp, ice: e.ir && e.ir.grow > 0.0008 ? clamp(e.ir.ex / 5, 0.12, 0.9) : 0, pump: on ? pumpJet : 0 });
  ICE.set(e.ice, th, e.blk);
}
