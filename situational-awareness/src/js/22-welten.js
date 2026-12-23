// Die vier Schauplätze. Jeder hat einen gemeinsamen Teil, einen nur im Bild der Crew (mind) und einen nur in der Wirklichkeit (real).
// Boden und Wasser entstehen im Shader aus der Lage in km, das Gelände der Blue Ridge sind echte Höhen in natürlicher Überhöhung.
scene.fog = new T.FogExp2('#c6d6e6', 0.012);
const NOISE = `float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p){ return 0.5 * vn(p) + 0.28 * vn(p * 2.1 + 5.3) + 0.14 * vn(p * 4.3 - 2.7) + 0.08 * vn(p * 8.9 + 11.0); }`;
const groundU = { uFog: { value: new T.Color() }, uVis: { value: 30 }, uSun: { value: SUN }, uT: { value: 0 } };
const GVS = 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }';
const GFS = body => `uniform vec3 uFog; uniform float uVis; uniform vec3 uSun; uniform float uT; varying vec3 vW; varying vec3 vN;\n${NOISE}
void main(){ vec2 p = vW.xz; float d = length(cameraPosition - vW), px = length(fwidth(p)); vec3 n = normalize(vN), c; vec3 vd = normalize(cameraPosition - vW);
#define DET(f) (1.0 - smoothstep(0.25, 0.8, px * (f)))
${body}
 gl_FragColor = vec4(mix(c, uFog, 1.0 - exp(-pow(d / uVis, 1.5))), 1.0); }`;
const gmat = body => new T.ShaderMaterial({ uniforms: groundU, vertexShader: GVS, fragmentShader: GFS(body), extensions: { derivatives: true } });
// Laubwald im Dezember: braungraue Kronen, Wiesen in den Tälern, Schatten an steilen Hängen
const FOREST = flat => `float hgt = vW.y / 0.0003048, st = 1.0 - n.y, a = fb(p * 3.0), b = fb(p * 22.0);
 float wo = smoothstep(0.40, 0.52, a + (hgt - 550.0) * 0.0006 + st * 3.0);
 vec3 field = mix(vec3(0.40, 0.42, 0.24), vec3(0.50, 0.45, 0.29), vn(floor(p * 4.5) + 3.0)); field *= 0.92 + 0.16 * vn(p * vec2(60.0, 9.0)) * DET(60.0);
 vec3 wood = mix(vec3(0.27, 0.235, 0.19), vec3(0.37, 0.31, 0.24), b); wood = mix(wood, vec3(0.15, 0.22, 0.14), 0.6 * smoothstep(0.55, 0.7, fb(p * 8.0 + 9.0)));
 wood *= 1.0 + (vn(p * 130.0) - 0.5) * 0.9 * DET(130.0) + (vn(p * 48.0) - 0.5) * 0.45 * DET(48.0);
 c = mix(field, wood, wo); vec3 ns = normalize(vec3(n.x * 1.7, n.y, n.z * 1.7)); c *= 0.42 + 0.95 * max(0.0, dot(ns, uSun));`;
const GROUND = {
  // Everglades in einer mondlosen Nacht: Riedgras und stehendes Wasser
  bulb: gmat(`float a = fb(p * 1.4), w = smoothstep(0.52, 0.6, fb(p * vec2(2.2, 5.0) + 4.0)); c = mix(vec3(0.045, 0.075, 0.075), vec3(0.075, 0.105, 0.09), a); c *= 1.0 + (vn(p * vec2(60.0, 150.0)) - 0.5) * 0.7 * DET(150.0) + (vn(p * 22.0) - 0.5) * 0.5 * DET(22.0);
 vec3 r = reflect(-vd, vec3(0.0, 1.0, 0.0)); c = mix(c, vec3(0.05, 0.085, 0.14) + vec3(0.10, 0.13, 0.19) * pow(1.0 - max(vd.y, 0.0), 4.0), w * 0.85);`),
  runway: gmat('float a = fb(p * 6.0); c = mix(vec3(0.05, 0.085, 0.06), vec3(0.085, 0.12, 0.08), a); c *= 1.0 + (vn(p * 300.0) - 0.5) * 0.4 * DET(300.0) + (vn(p * 60.0) - 0.5) * 0.25 * DET(60.0);'),
  // San Francisco: Bucht vor der Schwelle, dahinter das Flugplatzgelände
  taxiway: gmat(`float sh = p.x + 0.12 + 0.01 * (vn(p * 9.0) - 0.5), wat = 1.0 - smoothstep(-0.004, 0.004, sh); wat = max(wat, 1.0 - smoothstep(-0.52, -0.5, p.y + 0.02 * vn(p * 5.0)));
 c = mix(vec3(0.075, 0.095, 0.075), vec3(0.10, 0.12, 0.095), fb(p * 7.0)); float r1 = vn(p * 90.0 + vec2(uT * 0.5, 0.0)) * vn(p * 210.0 - uT * 0.7); vec3 wc = vec3(0.035, 0.06, 0.10) + vec3(0.12, 0.15, 0.2) * pow(1.0 - max(vd.y, 0.0), 4.0) + 0.09 * smoothstep(0.35, 0.8, r1) * DET(200.0); c = mix(c, wc, wat);`),
  ridge: gmat(FOREST()),
};
// Bodenscheibe um die Kamera, Ringe nach aussen immer grösser: so bleibt die Tiefe auch dicht an der Piste genau
const plane = mesh((() => { const N = 48, P = [0, 0, 0], I = [], rr = []; for (let r = 0.01; r < 330; r *= 1.6) rr.push(r); rr.forEach((r, j) => { for (let i = 0; i < N; i++) { const a = i / N * TAU; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); const b = 1 + j * N + i, c = 1 + j * N + (i + 1) % N; if (!j) I.push(0, c, b); else I.push(b - N, c - N, b, b, c - N, c); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(I); return g; })(), GROUND.bulb, scene); plane.frustumCulled = false; plane.renderOrder = -8; plane.raycast = () => {};

/* ---------- Lichter: helle Punkte mit Schein, nie kleiner als ein paar Bildpunkte ---------- */
const LU = { uH: { value: 800 }, uF: { value: 1.2 } }, LGT = [];
function lights(parent, list, size) {   // list: [x, y, z, Farbe, Stärke, blinkt (Hz)]
  const n = list.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), k = new Float32Array(n * 2), q = new T.Color(); list.forEach((l, i) => { p.set([l[0], l[1], l[2]], i * 3); q.set(l[3]); c.set([q.r, q.g, q.b], i * 3); k.set([l[4] || 1, l[5] || 0], i * 2); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aC', new T.BufferAttribute(c, 3)); g.setAttribute('aK', new T.BufferAttribute(k, 2));
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: { uH: LU.uH, uF: LU.uF, uT: groundU.uT, uS: { value: size || 0.004 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'attribute vec3 aC; attribute vec2 aK; uniform float uH, uF, uS, uT; varying vec3 vC; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); float d = -p.z, s = uS * aK.x * uH * uF / max(d, 0.001); float bl = aK.y > 0.0 ? step(0.82, fract(uT * aK.y + position.x * 7.0)) : 1.0; vC = aC * bl * min(1.0, 0.35 + s * 0.22) * exp(-d * 0.05); gl_PointSize = clamp(s, 2.6, 26.0); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-r * r * 5.0) + 0.9 * (1.0 - smoothstep(0.18, 0.36, r)); if (r > 1.0) discard; gl_FragColor = vec4(vC * a, 1.0); }' }));
  m.frustumCulled = false; m.renderOrder = 3; m.raycast = () => {}; parent.add(m); LGT.push(m); return m;
}

/* ---------- Pisten und Rollwege ---------- */
const PAVE = c => new T.MeshStandardMaterial({ color: new T.Color(c), roughness: 0.95, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, envMapIntensity: 0.4 }), WHITE = PAVE('#cfd5db'), YELL = PAVE('#d9a520');
const asph = PAVE('#2b3036'), conc = PAVE('#363c43'); WHITE.polygonOffsetFactor = YELL.polygonOffsetFactor = -4; WHITE.polygonOffsetUnits = YELL.polygonOffsetUnits = -4;
const flatG = new T.PlaneGeometry(1, 1); flatG.rotateX(-Math.PI / 2);
const quad = (g, x, z, l, w, m, ro) => { const q = mesh(flatG, m, g, [x, 0, z]); q.scale.set(l, 1, w); q.renderOrder = ro || -5; q.raycast = () => {}; return q; };
function many(g, L, m, ro) { const q = new T.InstancedMesh(flatG, m, L.length), M4 = new T.Matrix4(); L.forEach(([x, z, l, w], i) => q.setMatrixAt(i, M4.makeScale(l, 1, w).setPosition(x, 0, z))); q.renderOrder = ro || -4; q.frustumCulled = false; q.raycast = () => {}; g.add(q); return q; }
function painted(g, txt, x, z, l, w, col) { const K = canvasTex(256, 256), q = K.g; q.fillStyle = col || '#dfe4e9'; q.font = '700 200px "Barlow Condensed", Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, 128, 138); K.t.needsUpdate = true; const geo = new T.PlaneGeometry(1, 1), m = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), g, [x, 0, z]); m.matrixAutoUpdate = false; m.matrix.makeBasis(V(0, 0, w), V(l, 0, 0), V(0, 1, 0)).setPosition(x, 0, z); m.renderOrder = -3; m.raycast = () => {}; return m; }
const frame = (parent, p, u) => { const g = group(parent, [p[0], 0, p[1]]); g.rotation.y = -Math.atan2(u[1], u[0]); return g; };
// Piste ab Anfang p in Richtung u, Länge und Breite in km. o: num, zebra (Balken an der Schwelle), lit, thr (versetzte Schwelle)
function runway(parent, p, u, L, W, o) {
  const g = frame(parent, p, u), e = W / 2, t = o.thr || 0; quad(g, L / 2, 0, L, W, asph); const w = [], n = Math.floor((L - t - 0.16) / 0.061); for (let i = 0; i < n; i++) w.push([t + 0.12 + i * 0.061, 0, 0.0366, 0.0009]); for (const s of [-1, 1]) w.push([L / 2, s * (e - 0.0008), L, 0.0009]); const nb = Math.round(W / 0.0055); for (let i = 0; i < nb; i++) { const z = -e + 0.003 + (i + 0.5) * (W - 0.006) / nb; w.push([t + 0.022, z, 0.03, 0.0018]); if (o.zebra2) w.push([L - 0.022, z, 0.03, 0.0018]); }
  if (o.aim) for (const s of [-1, 1]) w.push([t + 0.42, s * 0.011, 0.045, 0.008]); many(g, w, WHITE); if (o.num) painted(g, o.num, t + 0.062, 0, 0.026, 0.026);
  if (o.lit) { const l = []; for (let x = 0; x <= L + 1e-6; x += L / Math.round(L / 0.06)) for (const s of [-1, 1]) l.push([x, 0.0006, s * (e + 0.001), L - x < 0.6 && !o.plain ? '#ffd27a' : '#fff3da', 1.1]); for (let i = 0; i <= 10; i++) { l.push([t - 0.001, 0.0006, -e + W * i / 10, '#35ff7a', 1.1], [L, 0.0006, -e + W * i / 10, '#ff3b2f', 1.1]); } if (o.cl) for (let x = t; x < L; x += 0.03) l.push([x, 0.0003, 0.0005, '#fff8ea', 0.55]); g.userData.li = lights(g, l); }
  return g;
}
function taxi(parent, P, W, o) { o = o || {}; const l = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), g = frame(parent, a, [(b[0] - a[0]) / d, (b[1] - a[1]) / d]); quad(g, d / 2, 0, d + W, W, conc); quad(g, d / 2, 0, d, 0.0005, YELL, -4); const n = Math.round(d / 0.06); for (let k = 0; k <= n; k++) for (const s of [-1, 1]) if (o.blue !== false) l.push([a[0] + (b[0] - a[0]) * k / n - s * (b[1] - a[1]) / d * W * 0.56, 0.0005, a[1] + (b[1] - a[1]) * k / n + s * (b[0] - a[0]) / d * W * 0.56, '#3a6bff', 0.7]); if (o.green) for (let x = 0; x < d; x += 0.03) l.push([a[0] + (b[0] - a[0]) * x / d, 0.0004, a[1] + (b[1] - a[1]) * x / d, '#41ff9a', o.green]); } if (l.length) lights(parent, l); }
const cross = (g, x, z, s, m) => { for (const a of [1, -1]) { const q = quad(g, x, z, s, s * 0.16, m, -3); q.rotation.y = a * Math.PI / 4; } };
const town = (parent, n, box, seed, y) => { const R = rng(seed), l = []; for (let i = 0; i < n; i++) l.push([lerp(box[0], box[1], R()), (y || 0.004) + R() * 0.012, lerp(box[2], box[3], Math.pow(R(), 1.3)), ['#ffc36b', '#ffd9a0', '#fff1d8', '#ff9a4a'][Math.floor(R() * 4)], 0.8 + R() * 1.4]); return lights(parent, l, 0.007); };
function sign(parent, x, z, face, txt, bg, fg) { const K = canvasTex(256, 96), q = K.g; q.fillStyle = bg; q.fillRect(0, 0, 256, 96); q.fillStyle = fg; q.font = '700 76px "Barlow Condensed", Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, 128, 52); K.t.needsUpdate = true; const g = group(parent, [x, 0, z]); g.rotation.y = face; mesh(new T.PlaneGeometry(0.0062, 0.0023), new T.MeshBasicMaterial({ map: K.t, side: T.DoubleSide }), g, [0, 0.0018, 0]); return g; }

/* ---------- Schauplätze (erst gebaut, wenn sie gebraucht werden) ---------- */
const WORLD = {}, NIGHT = { bulb: true, runway: true, ridge: false, taxiway: true };
const BUILD = {
  bulb(w) { town(w.all, 700, [26, 60, -26, 26], 3); town(w.all, 26, [-34, 10, -9, 9], 8); },
  runway(w) {
    const g = w.all; g.position.y = Y(974); runway(g, [0, 0], [1, 0], LEX.L22, 0.0457, { num: '22', lit: true, aim: true, zebra2: true }); const r = runway(g, LEX.p0, LEX.u, LEX.s1, 0.0457, { num: '26', thr: LEX.s0 }); r.userData = {};
    taxi(g, [[1.25, LEX.za], [LEX.turn, LEX.za], [-0.012, LEX.za + 0.01], [-0.012, -0.012]], 0.023); sign(g, LEX.hold + 0.012, LEX.za + 0.022, Math.PI / 2, '8-26', '#c1121f', '#ffffff'); sign(g, 0.03, LEX.za + 0.024, Math.PI / 2, '4-22', '#c1121f', '#ffffff');
    // hinter dem Ende der kurzen Piste: Erdwall, Zaun und Bäume
    const f = frame(g, LEX.p0, LEX.u); mesh(new T.CylinderGeometry(0.0022, 0.0022, 0.05, 12, 1), mStd('#2f3a26', { roughness: 1 }), f, [LEX.s1 + 0.083, 0, 0], [Math.PI / 2, 0, 0]).scale.set(3, 1, 1); trees(f, LEX.s1 + 0.16, LEX.s1 + 0.5, -0.22, 0.22, 170, 6); town(g, 90, [2.4, 7, -4, 4], 5); town(g, 30, [-5, -1.5, -4, 4], 6);
  },
  ridge(w) {
    const q = GEL, H = gelH(), pos = new Float32Array(q.nx * q.nz * 3), idx = []; for (let j = 0; j < q.nz; j++) for (let i = 0; i < q.nx; i++) { const o = (j * q.nx + i) * 3, e = smooth(Math.min(i, j, q.nx - 1 - i, q.nz - 1 - j), 0, 9); pos[o] = (q.x0 + i * q.st) / 1000; pos[o + 1] = lerp(Y(360), H[j * q.nx + i] / 1000, e); pos[o + 2] = (q.z0 + j * q.st) / 1000; }
    for (let j = 0; j < q.nz - 1; j++) for (let i = 0; i < q.nx - 1; i++) { const k = j * q.nx + i; idx.push(k, k + q.nx, k + 1, k + 1, k + q.nx, k + q.nx + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = mesh(g, GROUND.ridge, w.real); m.renderOrder = -7; m.raycast = () => {}; m.frustumCulled = false; clouds(w.all);
  },
  taxiway(w) {
    const g = w.all; g.position.y = Y(13); const RW = 0.061;
    for (const [k, p] of [['mind', w.mind], ['real', w.real]]) { const r = runway(p, [0, 0], [1, 0], SFO.len, RW, { num: '28R', thr: SFO.thr, lit: true, cl: true, aim: true }), l = runway(p, [0, SFO.zL], [1, 0], SFO.len, RW, { num: '28L', thr: SFO.thr, lit: k === 'mind', cl: true, aim: true }); if (k === 'real') { cross(l, 0.02, 0, 0.04, YELL); lights(l, [-1, -0.5, 0, 0.5, 1].flatMap(u => [[0.02 + u * 0.012, 0.004 + u * 0.003, u * 0.004, '#fff', 1.4], [0.02 - u * 0.012, 0.004 + u * 0.003, u * 0.004, '#fff', 1.4]])); } app(p, 0); if (k === 'mind') app(p, SFO.zL); }
    taxi(g, [[-0.03, SFO.zC], [SFO.len, SFO.zC]], 0.023, { green: 1.35, blue: false }); taxi(g, [[0.02, SFO.zC], [0.02, 0.03]], 0.023, { green: 0.6 }); taxi(g, [[1.3, SFO.zC], [1.3, 0.03]], 0.023, { green: 0.6 }); town(g, 900, [4.2, 13, -5, 6], 9, 0.01); town(g, 260, [0.6, 4, 0.75, 3], 12);
    const TL = []; SFO.jets.forEach(([x], i) => { const wide = i < 3, k = jet(wide ? 'b789' : 'a321'); k.position.set(x, 0, SFO.zC); k.rotation.y = Math.PI; w.real.add(k); const h = wide ? 0.0315 : 0.0225; TL.push([x - h, 0.004, SFO.zC, '#ffffff', 1.5], [x, 0.0075, SFO.zC, '#ff3b2f', 1.6, 0.9], [x, 0.004, SFO.zC - h, '#ff3b2f', 0.9], [x, 0.004, SFO.zC + h, '#35ff7a', 0.9]); }); lights(w.real, TL);
  },
};
// Anflugbefeuerung in der Bucht
function app(p, z) { const l = []; for (let x = -0.03; x > -0.73; x -= 0.03) for (let i = -2; i <= 2; i++) l.push([x, 0.002, z + i * 0.0011, '#fff6e2', 0.9]); for (let i = -9; i <= 9; i++) l.push([-0.305, 0.002, z + i * 0.0016, '#fff6e2', 0.9]); lights(p, l); }
// Bäume: Stamm und drei versetzte Kronenlagen, als Reihe von Kopien
function trees(g, x0, x1, z0, z1, n, seed) { const R = rng(seed), geo = new T.ConeGeometry(0.004, 0.012, 9, 3), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.28 * Math.sin(i * 12.9); p.setXYZ(i, p.getX(i) * k, y + 0.006, p.getZ(i) * k); } geo.computeVertexNormals(); const m = new T.InstancedMesh(geo, mStd('#1f3122', { roughness: 1 }), n), M4 = new T.Matrix4(); for (let i = 0; i < n; i++) { const s = 0.7 + R() * 0.7; M4.makeRotationY(R() * 6).scale(V(s, s, s)).setPosition(lerp(x0, x1, R()), 0, lerp(z0, z1, R())); m.setMatrixAt(i, M4); } m.frustumCulled = false; m.raycast = () => {}; g.add(m); }
// Volumenwolken über dem Kamm (gemeinsam/volumenwolken.js): seitlich und über dem Flugweg, damit er sichtbar bleibt
const CLU = { uOp: { value: 0.93 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
function clouds(par) {
  const R = rng(77), vf = []; for (let q = 0; q < 3; q++) { const L = []; for (let k = 0; k < 15; k++) { const a = R() * TAU, d = 1.5 * Math.sqrt(R()), r = 0.45 + R() * 0.4, u = R(); L.push([Math.cos(a) * d * 1.3, 0.14 + u * 0.2, Math.sin(a) * d * 0.9, r, 0.15 + R() * 0.12, r * 0.85, 0.35 + u * 0.6, 0]); } const v = makeVolumenWolke(T, L, { renderer, uniforms: CLU, steps: matchMedia('(pointer: coarse)').matches ? 40 : 70, res: 48, density: 18 }); if (!v) break; v.mesh.renderOrder = 1; v.mesh.raycast = () => {}; vf.push(v); }
  const SP = []; for (let x = -38; x <= 12; x += 3.1) { SP.push([x + R(), -5.2 - R() * 2.5, 0.95 + R() * 0.5], [x + 1.4 + R(), 5.5 + R() * 3, 1.05 + R() * 0.6], [x + R() * 2, -9 - R() * 3, 1.15 + R() * 0.7]); }
  if (vf.length === 3) { const inv = new T.Matrix4(), cp = V(0, 0, 0); SP.forEach(([x, z, y], i) => { const v = vf[i % 3], m = v.mesh.clone(); m.position.set(m.position.x + x, m.position.y + y, m.position.z + z); m.scale.x *= 1.3; v.mesh.geometry.computeBoundingBox(); const bb = v.mesh.geometry.boundingBox.clone().expandByScalar(0.05); m.onBeforeRender = (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; par.add(m); }); }
  else { const W = makePuffWolken(T, { renderOrder: 1 }), P = []; SP.forEach(([x, z, y]) => { for (let k = 0; k < 7; k++) P.push([x + (R() - 0.5) * 3, y + R() * 0.3, z + (R() - 0.5) * 2, 0.4 + R() * 0.3, 0.5 + R() * 0.4]); }); W.set(P); W.mesh.raycast = () => {}; par.add(W.mesh); }
}
function world(id) { if (WORLD[id]) return WORLD[id]; const w = WORLD[id] = { id, g: group(scene) }; w.all = group(w.g); w.real = group(id === 'taxiway' ? w.all : w.g); w.mind = group(id === 'taxiway' ? w.all : w.g); BUILD[id](w); return w; }
let curW = null;
const GY = { bulb: 8, runway: 974, ridge: 330, taxiway: 13 }, MINDG = 400;
// Vor jedem Teilbild: was die Crew glaubt (mind) oder was da ist (real)
function showWorld(id, mind) { if (curW && curW !== WORLD[id]) curW.g.visible = false; curW = world(id); curW.g.visible = true; curW.mind.visible = !!mind; curW.real.visible = !mind; plane.material = GROUND[id]; plane.position.y = Y(id === 'ridge' ? (mind ? MINDG : GY.ridge) : GY[id]) - 0.0002; }
function mood(id) { if (S.night !== NIGHT[id]) { S.night = NIGHT[id]; applyTheme(); } }
const gndFt = (id, x, z, mind) => (id === 'ridge' ? (mind ? MINDG : terFt(x, z)) : GY[id]);
themeHooks.push(d => { groundU.uFog.value.set(d ? '#101a2e' : '#c9d6e2'); groundU.uVis.value = d ? 26 : 27; scene.fog.color.copy(groundU.uFog.value); scene.fog.density = d ? 0.02 : 0.022; skyU.uHazeC.value.copy(groundU.uFog.value); skyU.uHaze.value = d ? 0.85 : 0.9; hemiL.intensity = d ? 0.62 : 0.6; keyL.intensity = d ? 0.5 : 1; });
