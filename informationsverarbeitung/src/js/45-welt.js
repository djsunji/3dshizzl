// Die Welt vor den Fenstern: Himmel, Landschaft, Piste mit Rollwegen, Bäume, Hügel und ein zweiter A321neo.
// WORLD dreht um das Auge der Piloten (Querlage), LANDG liegt darin um die Flughöhe tiefer. Das eigene Flugzeug steht still.
const EYEX = P(2.69, 0, 0).x, EYEY = 4.7;
const WORLD = group(CKP, [EYEX, EYEY, 0]), LANDG = group(WORLD);
// Himmel mit Sonnenschein und hellem Dunst am Horizont; derselbe Dunst liegt als Nebel über der Ferne
const SUND = V(-0.5, 0.6, 0.62).normalize();
const SKYM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uT: { value: new T.Color() }, uH: { value: new T.Color() }, uS: { value: SUND }, uD: { value: 0 } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform vec3 uT, uH, uS; uniform float uD; varying vec3 vP;
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){ vec3 v = normalize(vP); float h = clamp(v.y, 0., 1.); vec3 c = mix(uH, uT, 1. - exp(-h * 7.)); float s = max(dot(v, uS), 0.);
  c += (1. - uD) * vec3(1., .88, .66) * (.16 * pow(s, 8.) + .5 * pow(s, 220.));
  if (uD > .5) { vec2 g = v.xz / (v.y + .35) * 90.; vec2 f = floor(g); float r = h2(f); c += step(.985, r) * smoothstep(.45, .0, length(fract(g) - .5)) * h2(f + 7.) * smoothstep(.05, .3, v.y); }
  gl_FragColor = vec4(c, 1.);
  #include <encodings_fragment>
}` });
{ const m = mesh(new T.SphereGeometry(15500, 40, 20), SKYM, WORLD); m.renderOrder = -20; m.raycast = () => {}; }
const flat = (w, d, mat, x, z, o) => { const m = mesh(new T.PlaneGeometry(w, d), mat, LANDG, [x, 0, z], [-Math.PI / 2, 0, 0]); mat.depthWrite = false; m.renderOrder = o; return m; };
const RWL = 2500, TWX = 300;                       // Pistenlänge; Rollweg, auf dem das andere Flugzeug steht (m ab Schwelle)
const GRND = [];
(function () {
  const r = R.rng(21);
  function fields(g, N, k, dens) {
    g.fillStyle = '#7f9c5b'; g.fillRect(0, 0, N, N); const F = ['#8fae62', '#a7b86a', '#c4bd79', '#6f8f4c', '#ab9668', '#9bb36f', '#cdc489', '#7a9455', '#a38f62', '#88a65a'];
    const a = 0.22; g.save(); g.translate(N / 2, N / 2); g.rotate(a); g.translate(-N * 0.75, -N * 0.75); let y = 0; while (y < N * 1.5) { const h = (26 + r() * 40) * k; let x = -r() * 60 * k; while (x < N * 1.5) { const w = (30 + r() * 120) * k; g.fillStyle = F[(r() * F.length) | 0]; g.fillRect(x, y, w - 1.4 * k, h - 1.4 * k); if (r() < 0.4) { g.strokeStyle = 'rgba(60,70,30,.13)'; g.lineWidth = 1; for (let q = 3; q < h; q += 4) { g.beginPath(); g.moveTo(x, y + q); g.lineTo(x + w, y + q); g.stroke(); } } x += w; } y += h; } g.restore();
    for (let i = 0; i < 46 * dens; i++) { const x = r() * N, y = r() * N, R0 = (16 + r() * 60) * k, a = r() * TAU, e = 0.4 + r() * 0.5, L = []; for (let q = 0; q < 260; q++) { const b = r() * TAU, d = Math.sqrt(r()) * R0 * (0.75 + 0.25 * Math.sin(b * 3 + i)); L.push([x + Math.cos(b) * d * Math.cos(a) - Math.sin(b) * d * e * Math.sin(a), y + Math.cos(b) * d * Math.sin(a) + Math.sin(b) * d * e * Math.cos(a)]); } g.fillStyle = 'rgba(24,40,22,.5)'; for (const [u, v] of L) g.fillRect(u + 1.5 * k, v + 1.5 * k, 5 * k, 5 * k); for (const [u, v] of L) { g.fillStyle = ['#3a5a31', '#446838', '#33502c', '#4e7340'][(r() * 4) | 0]; g.beginPath(); g.arc(u, v, (2 + r() * 1.8) * k, 0, TAU); g.fill(); } }
    for (let i = 0; i < 30 * dens; i++) { const x = r() * N, y = r() * N; for (let q = 0; q < 40; q++) { g.fillStyle = r() < 0.55 ? '#a8604f' : '#d8d2c6'; g.fillRect(x + (r() - 0.5) * 70 * k, y + (r() - 0.5) * 60 * k, 4 * k, 3 * k); } }
    g.strokeStyle = '#b3ada0'; g.lineWidth = 2 * k; for (let i = 0; i < 10; i++) { let x = r() * N, y = r() * N, d = r() * TAU; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 40; q++) { d += (r() - 0.5) * 0.5; x += Math.cos(d) * 40 * k; y += Math.sin(d) * 40 * k; g.lineTo(x, y); } g.stroke(); }
  }
  const big = canvasTex(2048, 2048); fields(big.g, 2048, 0.55, 1.2); const bm = new T.MeshLambertMaterial({ map: big.t }); const bp = mesh(new T.CircleGeometry(14500, 64), bm, LANDG, [2500, 0, 0], [-Math.PI / 2, 0, 0]); bm.depthWrite = false; bp.renderOrder = -12; big.t.wrapS = big.t.wrapT = T.RepeatWrapping; big.t.repeat.set(3, 3); GRND.push(bm);
  // Flugplatz: Gras mit Mähstreifen, Rollwege
  const af = canvasTex(4096, 1024), g = af.g, X = x => (x + 300) / 3200 * 4096, Y = z => (z + 400) / 800 * 1024, W = m => m / 3200 * 4096;
  const fade = g.createLinearGradient(0, 0, 0, 1024); g.fillStyle = '#84a55c'; g.fillRect(0, 0, 4096, 1024); for (let i = 0; i < 128; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,210,.05)' : 'rgba(20,50,10,.05)'; g.fillRect(i * 32, 0, 32, 1024); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,90,40,.16)' : 'rgba(170,185,110,.14)'; g.fillRect(r() * 4096, r() * 1024, 6 + r() * 14, 3 + r() * 4); }
  g.fillStyle = '#6a6e74'; const tw = (x0, z0, x1, z1) => g.fillRect(X(x0), Y(z0), W(x1 - x0), Y(z1) - Y(z0)); tw(0, 190, RWL, 213); for (const x of [0, TWX - 12, 1500, RWL - 23]) tw(x, 0, x + 24, 200);
  g.strokeStyle = '#e8c21f'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0), Y(201)); g.lineTo(X(RWL), Y(201)); for (const x of [12, TWX, 1512, RWL - 11]) { g.moveTo(X(x), Y(24)); g.lineTo(X(x), Y(201)); } g.stroke(); g.fillStyle = '#e8c21f'; for (const x of [12, TWX, 1512, RWL - 11]) for (let q = 0; q < 4; q++) g.fillRect(X(x) - W(11), Y(82 + q * 1.6), W(22), 1.4);
  const am = new T.MeshLambertMaterial({ map: af.t }); flat(3200, 800, am, 1300, 0, -11); GRND.push(am);
  const rw = canvasTex(256, 4096), q = rw.g, yy = x => 4096 - x / RWL * 4096, px = 256 / 45; q.fillStyle = '#494d53'; q.fillRect(0, 0, 256, 4096); for (let i = 0; i < 6000; i++) { q.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.05)'; q.fillRect(r() * 256, r() * 4096, 3, 20 + r() * 50); }
  for (const s of [0, 1]) { const Z = x => s ? 4096 - yy(x) : yy(x); const gr = q.createLinearGradient(0, Z(250), 0, Z(800)); gr.addColorStop(0, 'rgba(15,15,18,0)'); gr.addColorStop(0.4, 'rgba(15,15,18,.5)'); gr.addColorStop(1, 'rgba(15,15,18,0)'); q.fillStyle = gr; q.fillRect(60, Math.min(Z(250), Z(800)), 136, 550 / RWL * 4096); q.fillStyle = '#f2f3f5'; const bar = (x, L, z, w) => q.fillRect(128 + z * px - w * px / 2, Math.min(Z(x), Z(x + L)), w * px, L / RWL * 4096);
    for (let i = 0; i < 6; i++) for (const e of [-1, 1]) bar(6, 30, e * (2.6 + i * 3.4), 1.8); for (const e of [-1, 1]) { bar(300, 45, e * 11, 6); for (const [x, n] of [[150, 3], [450, 2], [600, 1]]) for (let i = 0; i < n; i++) bar(x, 22, e * (9 + i * 3), 1.8); }
    q.save(); q.translate(128, Z(62)); if (s) q.rotate(Math.PI); q.scale(1, 0.62); q.font = '700 70px Arial'; q.textAlign = 'center'; q.fillText(s ? '09' : '27', 0, 0); q.restore(); }
  q.fillStyle = '#f2f3f5'; for (let x = 110; x < RWL - 110; x += 50) q.fillRect(126, yy(x + 30), 5, 30 / RWL * 4096); q.fillRect(3, 0, 4, 4096); q.fillRect(249, 0, 4, 4096);
  rw.t.anisotropy = 16; const rm = new T.MeshLambertMaterial({ map: rw.t }), rp = flat(45, RWL, rm, RWL / 2, 0, -10); rp.rotation.z = -Math.PI / 2; GRND.push(rm);
  // Lichter: Pistenrand, Schwelle, Anflug, PAPI
  const lp = [], lc = [], add = (x, y, z, c) => { const k = lin(c); lp.push(x, y, z); lc.push(k.r, k.g, k.b); }; for (let x = 0; x <= RWL; x += 60) for (const e of [-1, 1]) add(x, 0.5, e * 23.5, '#fff1cf'); for (let z = -21; z <= 21; z += 3) add(-2, 0.5, z, '#35ff7a'); for (let x = 30; x <= 720; x += 30) for (const z of x === 300 ? [-14, -11, -8, -5, -2, 0, 2, 5, 8, 11, 14] : [-2, 0, 2]) add(-x, 1.5, z, '#ffffff'); [['#ffffff', 0], ['#ffffff', 1], ['#ff3030', 2], ['#ff3030', 3]].forEach(([c, i]) => add(330, 1, -38 - i * 9, c));
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new T.Float32BufferAttribute(lc, 3)); const lpt = new T.Points(lg, new T.PointsMaterial({ size: 2.6, sizeAttenuation: false, vertexColors: true, toneMapped: false })); LANDG.add(lpt);
  // Bäume, Häuser, Turm, Hügel
  const dm = new T.Object3D(), tc = new T.Color(), tm = [], N = 3000;
  const paint = (g, lo, hi, y0, y1) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const u = clamp((p.getY(i) - y0) / (y1 - y0), 0, 1), k = lerp(lo, hi, u); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
  const join = L => { const o = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3]]) { const a = new Float32Array(L.reduce((s, g) => s + g.attributes[k].array.length, 0)); let i = 0; for (const g of L) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } o.setAttribute(k, new T.BufferAttribute(a, n)); } return o; };
  const crown = (() => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + 0.16 * Math.sin(x * 5 + y * 3) * Math.sin(z * 4.3 - y * 2.2); p.setXYZ(i, x * 5 * q, 7.6 + y * 5.2 * q, z * 5 * q); } g.computeVertexNormals(); return paint(g, 0.5, 1.15, 3, 12); })();
  const fir = join([[4, 7, 5], [3.1, 6, 9], [2, 5.4, 12.8]].map(([w, h, y]) => paint(new T.ConeGeometry(w, h, 7, 1, true).translate(0, y, 0), 0.5, 1.1, y - h / 2, y + h / 2)));
  const TP = [[], []]; for (let n = 0; n < N;) { const cx = -4200 + r() * 9500, cz = (r() < 0.5 ? -1 : 1) * (430 + Math.pow(r(), 1.5) * 2800), m = 25 + r() * 90, a = r() * TAU, ln = r() < 0.35, k = r() < 0.4 ? 1 : 0; for (let i = 0; i < m && n < N; i++, n++) { const u = (r() - 0.5) * (ln ? 420 : 200), v = (r() - 0.5) * (ln ? 14 : 130); TP[r() < 0.85 ? k : 1 - k].push([cx + Math.cos(a) * u - Math.sin(a) * v, cz + Math.sin(a) * u + Math.cos(a) * v]); } }
  [crown, fir].forEach((g, k) => { const im = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), TP[k].length); TP[k].forEach(([x, z], i) => { const s = 0.7 + r() * 0.7; dm.position.set(x, 0, z); dm.rotation.y = r() * TAU; dm.scale.set(s, s * (0.85 + r() * 0.35), s); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); im.setColorAt(i, tc.set((k ? ['#35543a', '#2f4c36', '#3d5f3c'] : ['#5a7f3c', '#4c7236', '#6b8c44', '#7d9348'])[(r() * (k ? 3 : 4)) | 0]).convertSRGBToLinear()); }); im.frustumCulled = false; LANDG.add(im); tm.push(im); GRND.push(im.material); }); dm.rotation.set(0, 0, 0);
  const hg = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), H = new T.InstancedMesh(hg, new T.MeshLambertMaterial({ color: 0xffffff }), 60); for (let i = 0; i < 60; i++) { if (i < 5) { dm.position.set(1000 + i * 120, 0, 330); dm.scale.set(95, 16 + i % 2 * 5, 60); tc.set('#c8ced6'); } else { dm.position.set(-300 + r() * 3200, 0, -520 - r() * 700); dm.scale.set(10 + r() * 12, 6 + r() * 5, 9 + r() * 5); tc.set(['#d9d3c8', '#c9b9a5', '#b98a78'][(r() * 3) | 0]); } dm.updateMatrix(); H.setMatrixAt(i, dm.matrix); H.setColorAt(i, tc.convertSRGBToLinear()); } LANDG.add(H); GRND.push(H.material); const twr = mStd('#ffffff'); GRND.push(twr);
  mesh(new T.CylinderGeometry(5, 6, 42, 16), twr, LANDG, [900, 21, 300]); mesh(new T.CylinderGeometry(9, 7, 7, 16), mStd('#33506b', { roughness: 0.15, metalness: 0.4 }), LANDG, [900, 45, 300]);
  // Berge: Ring aus gefalteten Graten, unten Wald, oben Fels und Schnee
  const vn = (() => { const t = new Float32Array(4096); for (let i = 0; i < 4096; i++) t[i] = r(); const at = (i, j) => t[((i & 63) + (j & 63) * 64)]; return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(at(i, j), at(i + 1, j), a), lerp(at(i, j + 1), at(i + 1, j + 1), a), b); }; })();
  const ridge = (x, z) => { let s = 0, a = 1, w = 1, f = 1 / 2300; for (let o = 0; o < 6; o++) { let n = 1 - Math.abs(2 * vn(x * f + 17 * o, z * f + 9 * o) - 1); n *= n; s += n * a * w; w = clamp(n * 1.7, 0, 1); a *= 0.5; f *= 2.07; } return s / 1.6; };
  const nA = 420, nR = 44, pos = [], col = [], ix = [], hc = new T.Color(), H1 = []; for (let j = 0; j <= nR; j++) for (let i = 0; i <= nA; i++) { const a = i / nA * TAU, R0 = lerp(6800, 14300, Math.pow(j / nR, 0.85)), x = 2500 + Math.cos(a) * R0, z = Math.sin(a) * R0, up = smooth(R0, 6800, 12200); const h = i === nA ? H1[j * (nA + 1)] : (60 + 170 * up + 900 * Math.pow(up, 1.6)) * Math.pow(ridge(x, z), 1.1) - 30 * (1 - up) - 12; H1.push(h); pos.push(x, h, z); if (i < nA && j < nR) { const b = j * (nA + 1) + i; ix.push(b, b + 1, b + nA + 1, b + 1, b + nA + 2, b + nA + 1); } }
  const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); mg.setIndex(ix); mg.computeVertexNormals(); const nn = mg.attributes.normal; if (nn.getY(100) < 0) { mg.index.array.reverse(); mg.computeVertexNormals(); }
  const LC = ['#6f8c50', '#46663f', '#7b7a70', '#f3f7fb'].map(lin); for (let i = 0; i < H1.length; i++) { const h = H1[i], st = 1 - nn.getY(i), j = vn(pos[i * 3] / 160, pos[i * 3 + 2] / 160) * 160; hc.copy(LC[0]).lerp(LC[1], smooth(h + j, 60, 170)).lerp(LC[2], smooth(h + j, 330, 520)).lerp(LC[3], smooth(h + j * 1.4, 520, 700) * (1 - smooth(st, 0.42, 0.72))); hc.multiplyScalar(0.92 + 0.16 * vn(pos[i * 3] / 90, pos[i * 3 + 2] / 90)); col.push(hc.r, hc.g, hc.b); }
  mg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const mm = new T.MeshLambertMaterial({ vertexColors: true }); LANDG.add(new T.Mesh(mg, mm)); GRND.push(mm); GRND.lights = lpt;
})();
/* ---------- Der andere A321neo: Kopie der Aussenteile (gleiche Netze, kein zusätzlicher Speicher) ---------- */
const OTHER = (function () {
  const was = {}; for (const k in E.G) { was[k] = E.G[k].visible; E.G[k].visible = ['skin', 'surf', 'doorP', 'gear', 'eng', 'nav'].includes(k); }
  CREW.forEach(g => { g.visible = false; });
  const ud = []; ACF.traverse(o => { ud.push([o, o.userData]); o.userData = {}; }); const c = ACF.clone(true); ud.forEach(([o, u]) => { o.userData = u; }); CREW.forEach(g => g.visible = true); for (const k in E.G) E.G[k].visible = was[k];
  (function prune(o) { for (const ch of o.children.slice()) if (!ch.visible || ch.isSprite) o.remove(ch); else prune(ch); })(c);
  c.traverse(o => { o.raycast = () => {}; }); const g = group(LANDG); g.add(c);
  const sh = canvasTex(64, 64), q = sh.g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); sh.g.fillStyle = q; sh.g.fillRect(0, 0, 64, 64); const s = mesh(new T.PlaneGeometry(50, 12), new T.MeshBasicMaterial({ map: sh.t, transparent: true, depthWrite: false }), g, [0, 0.1, 0], [-Math.PI / 2, 0, 0]); s.renderOrder = -5;
  return g;
})();
if (E.pose) E.pose({ gear: 0, conf: 0 });
// u: 0 am Rollhalt, 1 auf der Piste. Es kommt von rechts (z > 0), Nase nach −z, und bleibt schräg auf der Piste stehen
function placeOther(u) { const a = clamp(u / 0.75, 0, 1), b = smooth(u, 0.62, 1); OTHER.position.set(TWX + 26 * b, 0, lerp(118, 6, a) * (1 - b)); OTHER.rotation.y = Math.PI / 2 - 0.75 * b; }
// d: Abstand bis zur Schwelle (m), h: Höhe des Auges über der Piste (m), bank: Querlage in Grad (rechts +), hdg: Ablage in Grad
function placeWorld(d, h, bank, hdg) { LANDG.position.set(d, -h, 0); WORLD.rotation.set(0, 0, 0); WORLD.rotation.order = 'XYZ'; WORLD.rotation.x = -bank * DEG; LANDG.rotation.y = (hdg || 0) * DEG; }
/* ---------- Quellwolken: echte Volumenwolken über den Bergen ---------- */
const CLU = { uOp: { value: 0.97 }, uSun: { value: SUND.clone() }, uDark: { value: 0 }, uTint: { value: new T.Color(1, 1, 1) } }, CLOUDG = group(LANDG);
(function () {
  const touch = matchMedia('(pointer:coarse)').matches, r = R.rng(77), F = []; for (let f = 0; f < 2; f++) { const L = [], s = 300 + 90 * f, n = 15 + f * 4; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = r() * TAU, d = s * (1 - 0.65 * u) * Math.sqrt(r()), q = s * (0.44 - 0.2 * u) * (0.8 + 0.4 * r()); L.push([Math.cos(a) * d * 1.6, q * 0.4 + s * 0.62 * u, Math.sin(a) * d * 1.3, q * 1.25, q, q * 1.15, 1, 0]); }
    let v = null; try { v = makeVolumenWolke(T, L, { renderer, uniforms: CLU, steps: touch ? 26 : 40, res: 48, colorChunks: true }); } catch (e) { v = null; } if (!v) return;
    v.material.fragmentShader = v.material.fragmentShader.replace('#include <tonemapping_fragment>\n#include <encodings_fragment>', 'gl_FragColor.rgb /= max(al, 0.001); gl_FragColor = linearToOutputTexel(vec4(gl_FragColor.rgb * 0.95, 1.0)); gl_FragColor = vec4(gl_FragColor.rgb * al, al);'); v.material.side = T.FrontSide; F.push(v); }
  [[9200, 960, -1500, 1.15, 0], [10800, 1150, 700, 1.35, 1], [8600, 930, 2500, 1, 0], [10400, 1120, -4300, 1.4, 1], [6800, 960, -4600, 1, 0], [10200, 1100, 4900, 1.3, 1]].forEach(([x, y, z, s, f]) => { const m = F[f].mesh.clone(); m.position.set(x, y, z); m.scale.setScalar(s); m.renderOrder = -3; m.raycast = () => {}; CLOUDG.add(m); });
})();
scene.fog = new T.FogExp2(0xffffff, 0.00005);
themeHooks.push(d => { SKYM.uniforms.uT.value.copy(lin(d ? '#04091a' : '#2a6fd0')); SKYM.uniforms.uH.value.copy(lin(d ? '#223350' : '#bfdcf5')); SKYM.uniforms.uD.value = d ? 1 : 0; scene.fog.color.copy(SKYM.uniforms.uH.value); CLU.uDark.value = d ? 1 : 0; CLU.uTint.value.setScalar(d ? 0.3 : 1); GRND.forEach(m => m.color.copy(lin(d ? '#4a5870' : '#ffffff'))); });
