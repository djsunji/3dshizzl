// Zeichenhilfen für Felder: Kurve als Schlauch, durchscheinender Vorhang, Pfeilreihe, Feldlinien-Blatt, Wellen-Blatt, Strahlungskörper.
const CE = '#e8590c', CH = '#2f7de0', CAU = '#16a34a', CCA = '#7c3aed', CMO = '#e0364b', GOLD = mStd('#d9a83a', { metalness: 0.85, roughness: 0.28 }), DARK = mStd('#2b323b', { roughness: 0.55, metalness: 0.2 }), GREYB = mStd('#5d6977', { roughness: 0.55, metalness: 0.25 }), LIGHT = mStd('#e3e8ee', { roughness: 0.5, metalness: 0.1 }), WOOD = mStd('#b98d5c', { roughness: 0.75 });
const bas = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), toneMapped: false }, o));
/* Schlauch entlang einer Punktreihe, jedes Bild neu: set(i, x, y, z) für i = 0 … N, dann done() */
function strand(parent, N, r, mat, sides) {
  const K = sides || 6, P = new Float32Array((N + 1) * 3), pos = new Float32Array((N + 1) * K * 3), nor = new Float32Array((N + 1) * K * 3), idx = [], cs = [], sn = [];
  for (let k = 0; k < K; k++) { cs.push(Math.cos(k / K * TAU)); sn.push(Math.sin(k / K * TAU)); }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K; idx.push(a, b, a + K, b, b + K, a + K); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(nor, 3).setUsage(T.DynamicDrawUsage)); g.setIndex(idx);
  const m = new T.Mesh(g, mat); m.frustumCulled = false; parent.add(m); m.P = P; m.set = (i, x, y, z) => { P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; };
  m.done = () => {
    let nx = 0, ny = 0.3, nz = 1; for (let i = 0; i <= N; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(N, i + 1) * 3; let tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      let d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; let q = Math.hypot(nx, ny, nz); if (q < 1e-3) { nx = -ty; ny = tx; nz = 0; q = Math.hypot(nx, ny) || 1; } nx /= q; ny /= q; nz /= q;
      const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx; for (let k = 0; k < K; k++) { const o = (i * K + k) * 3, X = cs[k] * nx + sn[k] * bx, Y = cs[k] * ny + sn[k] * by, Z = cs[k] * nz + sn[k] * bz; nor[o] = X; nor[o + 1] = Y; nor[o + 2] = Z; pos[o] = P[i * 3] + r * X; pos[o + 1] = P[i * 3 + 1] + r * Y; pos[o + 2] = P[i * 3 + 2] + r * Z; }
    } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }; return m;
}
/* Fläche zwischen zwei Punktreihen */
function curtain(parent, N, color, op) {
  const pos = new Float32Array((N + 1) * 6), idx = []; for (let i = 0; i < N; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setIndex(idx);
  const m = new T.Mesh(g, bas(color, { transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = 3; parent.add(m);
  m.set = (i, x, y, z, u, v, w) => { const o = i * 6; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; pos[o + 3] = u; pos[o + 4] = v; pos[o + 5] = w; }; m.done = () => { g.attributes.position.needsUpdate = true; }; return m;
}
/* Pfeile vom Fusspunkt p in Richtung d (Länge |d|), als Instanzen */
const ARW = (() => { const s = new T.CylinderGeometry(0.32, 0.32, 0.72, 8), h = new T.ConeGeometry(1, 0.3, 12); s.translate(0, 0.36, 0); h.translate(0, 0.85, 0); return merge([s, h]); })();
function arrows(parent, n, r, color) {
  const im = new T.InstancedMesh(ARW, mStd(color, { roughness: 0.42, metalness: 0.1, emissive: color, emissiveIntensity: 0.25 }), n), o = new T.Object3D(), u = V(0, 1, 0), q = V(0, 0, 0); im.frustumCulled = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage); parent.add(im);
  im.put = (i, x, y, z, a, b, c) => { const L = Math.hypot(a, b, c); o.position.set(x, y, z); if (L > 1e-4) o.quaternion.setFromUnitVectors(u, q.set(a / L, b / L, c / L)); const w = r * Math.min(1, L / (r * 5)); o.scale.set(Math.max(w, 1e-5), Math.max(L, 1e-5), Math.max(w, 1e-5)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }; im.done = () => { im.instanceMatrix.needsUpdate = true; }; return im;
}
/* Massband zwischen zwei Punkten, mit Endstrichen */
function dim(parent, color) { const g = group(parent), m = bas(color), a = mesh(new T.CylinderGeometry(1, 1, 1, 10), m, g), e = [0, 1].map(() => mesh(new T.CylinderGeometry(1, 1, 1, 10), m, g)); g.set = (p, q, side, r) => { const d = q.clone().sub(p), L = d.length(); a.position.copy(p).addScaledVector(d, 0.5); a.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); a.scale.set(r, L, r); [p, q].forEach((x, i) => { e[i].position.copy(x); e[i].quaternion.setFromUnitVectors(V(0, 1, 0), side); e[i].scale.set(r, r * 14, r); }); }; return g; }

const VS = 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
/* Blatt mit den elektrischen Feldlinien eines Dipols: Höhenlinien der Stromfunktion (genau für sinusförmigen Strom) */
function fieldSheet(parent, w, h) {
  const u = { uL: { value: 0.5 }, uT: { value: 0 }, uLam: { value: 3 }, uGnd: { value: 0 }, uK: { value: 1 }, uH: { value: V(w / 2, h / 2, 0) }, uA: { value: lin('#d9480f') }, uB: { value: lin('#1c62c4') }, uDim: { value: 1 } };
  const m = mesh(new T.PlaneGeometry(w, h, 1, 1), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: VS, fragmentShader: `
    varying vec2 p; uniform float uL, uT, uLam, uGnd, uK, uDim; uniform vec3 uH, uA, uB; const float TP = 6.2831853;
    void main(){ if (uGnd > 0.5 && p.y < 0.0) discard; vec2 q = p / uLam; float l = uL * 0.5, w = TP * uT, c = cos(TP * l), mx = 2.0 * (1.0 - c);
      float s = cos(w - TP * length(q - vec2(0.0, l))) + cos(w - TP * length(q + vec2(0.0, l))) - 2.0 * c * cos(w - TP * length(q)); s *= 2.0 / max(mx, 0.0001);
      float z = s / 0.44, d = abs(fract(z) - 0.5) / max(fwidth(z), 1e-4), ln = 1.0 - smoothstep(0.75, 1.75, d); ln *= 1.0 - smoothstep(0.35, 0.8, fwidth(z));
      vec2 e = abs(p) / uH.xy; float f = (1.0 - smoothstep(0.72, 1.0, length(e))) * smoothstep(-3.55, -2.7, p.y) * uDim; vec3 col = s > 0.0 ? uA : uB;
      float a = (ln * 0.95 + (1.0 - ln) * 0.2 * min(1.0, abs(s) * 0.7)) * f * uK; if (a < 0.004) discard; gl_FragColor = vec4(col, a);
      #include <encodings_fragment>
    }` }), parent); m.renderOrder = 4; m.u = u; return m;
}
/* Waagrechtes Blatt mit den Wellen aus bis zu 24 Quellen (x, z, Re, Im), Längen in Bildeinheiten */
const NS = 24;
function waveSheet(parent, w, h) {
  const u = { uS: { value: Array.from({ length: NS }, () => new T.Vector4()) }, uN: { value: 1 }, uT: { value: 0 }, uLam: { value: 1 }, uX0: { value: -99 }, uAmp: { value: 1 }, uH: { value: V(w / 2, h / 2, 0) }, uA: { value: lin('#e8590c') }, uB: { value: lin('#1d6fe0') }, uDx: { value: 0 } };
  const m = mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: VS, fragmentShader: `
    varying vec2 p; uniform vec4 uS[${NS}]; uniform int uN; uniform float uT, uLam, uX0, uAmp, uDx; uniform vec3 uH, uA, uB; const float TP = 6.2831853;
    void main(){ vec2 q = vec2(p.x + uDx, -p.y); float re = 0.0, im = 0.0; for (int i = 0; i < ${NS}; i++) { if (i >= uN) break; vec4 s = uS[i]; float r = length(q - s.xy), k = TP * r / uLam, g = 1.0 / sqrt(r + 0.25), c = cos(k) * g, n = -sin(k) * g; re += s.z * c - s.w * n; im += s.z * n + s.w * c; }
      float ct = cos(TP * uT), st = sin(TP * uT), v = (re * ct - im * st) * uAmp; vec2 e = abs(p) / uH.xy; float f = (1.0 - smoothstep(0.78, 1.0, e.x)) * (1.0 - smoothstep(0.78, 1.0, e.y)) * smoothstep(uX0, uX0 + 0.12, q.x);
      float a = min(0.88, abs(v) * 0.9) * f; if (a < 0.004) discard; gl_FragColor = vec4(v > 0.0 ? uA : uB, a);
      #include <encodings_fragment>
    }` }), parent, null, [-Math.PI / 2, 0, 0]); m.renderOrder = 2; m.u = u; return m;
}
/* Strahlungskörper: Abstand vom Mittelpunkt = Feldstärke (linear) oder dB (für schmale Strahlen). Achse x, 'y' für stehende Antennen */
const RAMP = [[0, '#2f5fd0'], [0.35, '#18a5b8'], [0.6, '#3cba54'], [0.8, '#f2c21a'], [1, '#e8420c']].map(([k, c]) => [k, lin(c)]);
function ramp(v, o) { let i = 1; while (i < RAMP.length - 1 && v > RAMP[i][0]) i++; const a = RAMP[i - 1], b = RAMP[i], t = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return o.copy(a[1]).lerp(b[1], t); }
function lobe(parent, na, nb) {
  const n = (na + 1) * (nb + 1), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [], g = new T.BufferGeometry(), c = new T.Color(); for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const a = i * (nb + 1) + j; idx.push(a, a + nb + 1, a + 1, a + 1, a + nb + 1, a + nb + 2); }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx);
  const mt = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, transparent: true, opacity: 0.62, side: T.DoubleSide, envMapIntensity: 0.5 }), m = new T.Mesh(g, mt); m.frustumCulled = false; m.renderOrder = 7; parent.add(m);
  // e(d) mit d = [x, y, z]; axis: 'x' oder 'y'; dbf: dB-Skala mit diesem Boden; max: Länge des Hauptstrahls
  m.build = (e, axis, max, dbf) => {
    for (let i = 0; i <= na; i++) { const q = i / na, th = Math.PI * (dbf ? Math.pow(q, 1.7) : q), s = Math.sin(th), k = Math.cos(th); for (let j = 0; j <= nb; j++) { const ph = j / nb * TAU, d = axis === 'y' ? [s * Math.cos(ph), k, s * Math.sin(ph)] : [k, s * Math.cos(ph), s * Math.sin(ph)], v = e(d), r = Math.max(0.012, dbf ? clamp(1 + 20 * Math.log10(Math.max(v, 1e-6)) / dbf, 0, 1) : v), o = (i * (nb + 1) + j) * 3; pos[o] = d[0] * r * max; pos[o + 1] = d[1] * r * max; pos[o + 2] = d[2] * r * max; ramp(r, c); col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; } }
    g.computeVertexNormals(); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
  }; return m;
}
/* Stativ mit rundem Fuss */
function stand(parent, x, z, y0, y1, r) { const g = group(parent, [x, 0, z]); add(g, rev([[0, 0], [0.62, 0], [0.62, 0.05], [0.5, 0.1], [0.1, 0.16], [0, 0.16]], DARK), [0, y0, 0], null, r || 1); rod(g, [0, y0 + 0.1, 0], [0, y1, 0], 0.05, MATS.plastic); return g; }
