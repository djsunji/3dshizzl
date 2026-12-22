// Strömung sichtbar gemacht: Wirbelschicht hinter dem Flügel (rollt sich auf), Rauchfäden um Flügel und Spitze, Abwindpfeile, Auftriebsberg über dem Flügel.
// Alles liegt im Bezugssystem des Flügels: Punkt (x hinten, s rechts, z oben) → Bild V(−x, z, s).
const CC = { up: '#ff8a1f', lo: '#2f9bff', lift: '#16a34a', drag: '#e0364b', down: '#2f7de0', eff: '#19b3c4', free: '#8796ab', dev: '#d6246e', ell: '#5a6b80', rise: '#ff8a1f' };
const FL = { t: { value: 0 }, dark: { value: 0 }, px: { value: 0.002 } };
themeHooks.push(d => { FL.dark.value = d ? 1 : 0; });

/* ---------- Schicht: ein Netz über alle Wirbelfäden, links gespiegelt ---------- */
function makeSheet(parent) {
  const m = new T.ShaderMaterial({ uniforms: { uT: FL.t, uDark: FL.dark, uA: { value: 1 }, uLen: { value: 1 }, uB: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    vertexShader: 'attribute vec3 aU; varying vec3 vU; varying vec3 vP; void main(){ vU = aU; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `varying vec3 vU; varying vec3 vP; uniform float uT, uDark, uA, uLen, uB;
void main(){
  float x = vU.x / uLen, k = clamp(vU.z, 0.0, 1.0); vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float edge = pow(1.0 - abs(dot(n, normalize(vP))), 2.0);
  float puls = 0.5 + 0.5 * sin((vU.x / uB * 9.0 - uT * 5.0) * 1.0 + sin(vU.y * 40.0) * 0.6), str = mix(0.55 + 0.45 * smoothstep(0.25, 0.75, abs(fract(vU.y * 26.0) - 0.5) * 2.0), 0.78, smoothstep(0.18, 0.45, fwidth(vU.y * 26.0)));
  vec3 c = mix(vec3(0.90, 0.95, 1.0), vec3(1.0, 0.56, 0.72), pow(k, 0.6)); c = mix(c, c * 0.92, uDark);
  float a = (0.24 + 0.34 * edge + 0.44 * k) * str * (0.72 + 0.28 * puls) * smoothstep(0.0, 0.03, x) * (1.0 - smoothstep(0.55, 1.0, x)) * uA;
  gl_FragColor = vec4(c, a);
}` });
  const me = new T.Mesh(new T.BufferGeometry(), m); me.frustumCulled = false; me.renderOrder = 6; parent.add(me);
  // k: Wirbellagen aus R.wake, zo: Höhenversatz je Faden (der Flügel ist angestellt), gm: Bezugsstärke für die Farbe
  me.set = (k, zo, gm, b) => {
    const P = [], U = [], I = [], nt = k.xs.length; for (const ln of k.lines) for (const sd of [1, -1]) { const o0 = P.length / 3, n = ln.length; ln.forEach((j, a) => { const L = k.node[j], c = L.s < 1e-6 ? 0 : Math.min(1, Math.abs(L.g) / gm);   // die Mitte hebt sich mit der linken Seite auf
      for (let t = 0; t < nt; t++) { P.push(-(L.x + k.xs[t]), k.Z[t][j] + zo(L), sd * k.S[t][j]); U.push(k.xs[t], a / n, c); } });
      for (let a = 0; a < n - 1; a++) for (let t = 0; t < nt - 1; t++) { const p = o0 + a * nt + t; I.push(p, p + 1, p + nt, p + 1, p + nt + 1, p + nt); } }
    me.geometry.dispose(); const g = me.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(U, 3)); g.setIndex(I); m.uniforms.uLen.value = k.xs[nt - 1]; m.uniforms.uB.value = b;
  };
  return me;
}

/* ---------- Rauchfäden: Bänder, die immer zur Kamera zeigen, mit laufenden Pulsen ---------- */
function makeStrands(parent, w) {
  const m = new T.ShaderMaterial({ uniforms: { uT: FL.t, uW: { value: w }, uPx: FL.px, uL: { value: 1 }, uV: { value: 1 }, uDark: FL.dark }, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    vertexShader: `attribute vec3 aD; attribute vec4 aU; attribute vec3 aC; uniform float uW, uPx; varying vec4 vU; varying vec3 vC;
void main(){ vU = aU; vC = aC; vec4 p = modelViewMatrix * vec4(position, 1.0); vec3 d = mat3(modelViewMatrix) * aD; vec3 s = cross(d, p.xyz); float l = length(s); s = l > 1e-6 ? s / l : vec3(0.0, 1.0, 0.0);
  float hw = max(uW * length(modelMatrix[0].xyz), -p.z * uPx); p.xyz += s * hw * aU.x; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec4 vU; varying vec3 vC; uniform float uT, uL, uV, uDark; void main(){ float r = 1.0 - vU.x * vU.x; float q = fract(vU.y / uL - uT * uV + vU.z); float k = smoothstep(0.0, 0.55, q) * (1.0 - smoothstep(0.86, 1.0, q)); vec3 c = mix(vC, vec3(1.0), (0.12 + 0.35 * k) * r); gl_FragColor = vec4(c, (0.34 + 0.6 * k) * smoothstep(0.0, 0.6, r) * vU.w); }` });
  const me = new T.Mesh(new T.BufferGeometry(), m); me.frustumCulled = false; me.renderOrder = 7; parent.add(me);
  // L: [{ p: [V…], c: Farbe, a: Deckkraft }]; Länge eines Pulses uL in Metern
  me.set = (L, puls, v) => {
    const P = [], Dd = [], U = [], C = [], I = []; L.forEach((q, li) => { const n = q.p.length, c = lin(q.c).convertLinearToSRGB(); let u = 0; const ph = (li * 0.381) % 1; for (let i = 0; i < n; i++) { const a = q.p[Math.max(0, i - 1)], b = q.p[Math.min(n - 1, i + 1)], p = q.p[i]; if (i) u += p.distanceTo(q.p[i - 1]); const al = (q.a || 1) * smooth(i, -0.5, 5) * smooth(n - 1 - i, 0, n * 0.3), o = P.length / 3; for (const e of [1, -1]) { P.push(p.x, p.y, p.z); Dd.push(b.x - a.x, b.y - a.y, b.z - a.z); U.push(e, u, ph, al); C.push(c.r, c.g, c.b); } if (i < n - 1) I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } });
    me.geometry.dispose(); const g = me.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aD', new T.Float32BufferAttribute(Dd, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(U, 4)); g.setAttribute('aC', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); m.uniforms.uL.value = puls; m.uniforms.uV.value = v;
  };
  return me;
}
// Rechnet Schicht und Fäden für einen gelösten Flügel. o: { X, k, up: Fäden je Seite über und unter dem Flügel, tip: Fäden um die Spitze, th: Dicke des Profils, lead: Vorlauf, gap: Abstand zur Haut, pitch: Nickwinkel des Flugzeugs in Grad (sonst Anstellwinkel des Flügels) }
function flowOf(sol, r, o) {
  const w = sol.w, al = (o.pitch === undefined ? r.al : o.pitch) * DEG, sa = Math.sin(al), main = w.chains[0], h = w.h, G = r.G, nM = main.length - 1, zoff = L => -sa * L.x;
  const at = s => { let i = 1; while (i < nM && main[i].s < s) i++; const a = main[i - 1], b = main[i], u = clamp((s - a.s) / (b.s - a.s), 0, 1); return { le: lerp(a.le, b.le, u), c: lerp(a.c, b.c, u), z: lerp(a.z, b.z, u) }; };
  const gam = s => { let i = 1; while (i < nM - 1 && (main[i].s + main[i - 1].s) / 2 < s) i++; const j = Math.max(1, i - 1), a = (main[j].s + main[j - 1].s) / 2, b = (main[i].s + main[i - 1].s) / 2; return b > a ? clamp((G[j - 1] - G[i - 1]) / (b - a), -0.2, 1.1) : 0; };   // Wirbeldichte: halbe Differenz der Quergeschwindigkeit oben und unten
  const tr = [], pre = [], pt = (x, s, z) => [x, s, z], half = x => 5 * o.th * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4), cam = x => 0.03 * 4 * x * (1 - x);
  const addS = (s0, d, c) => {                                          // d +1 über, −1 unter dem Flügel
    const q0 = at(Math.min(s0, h * 0.999)), p = [], N = 18, L = o.lead; let s = s0; const g = gam(Math.min(s0, h * 0.995)) * o.k; for (let i = 0; i <= 10; i++) { const x = q0.le - L * (1 - i / 10); p.push(pt(x, s0 - d * g * 0.04 * q0.c * (i / 10), q0.z - sa * q0.le + d * 0.02 * q0.c - 0.10 * CLk * q0.c * Math.pow(1 - i / 10, 1.5))); } s = p[10][1];
    for (let i = 1; i <= N; i++) { const u = i / N, q = at(Math.min(Math.abs(s), h * 0.999)); s -= d * g * 0.5 * q.c / N; if (d < 0 && s > h) s = Math.min(s, h * 1.06); const x = q.le + q.c * u; p.push(pt(x, s, q.z - sa * x + q.c * (cam(u) + d * (half(u) + o.gap)))); }
    const e = p[p.length - 1]; tr.push([s, e[2] + sa * e[0]]); pre.push({ p, c, xe: e[0], a: 0.95 });
  };
  const CLk = r.CL; const col = d => d > 0 ? CC.lo : CC.up;
  for (let i = 0; i < o.up; i++) { const s = h * lerp(0.1, 0.97, Math.pow((i + 0.5) / o.up, 0.72)); addS(s, 1, CC.lo); addS(s, -1, CC.up); }
  // Fäden um die Spitze: von unten aussen herum nach oben
  const tips = w.chains.length > 1 ? w.chains.slice(1) : [main]; for (const c of tips) { const n = c.length, e = c[n - 1], f = c[n - 2], dl = Math.hypot(e.s - f.s, e.z - f.z), ds = (e.s - f.s) / dl, dz = (e.z - f.z) / dl, sg = 1, cc = Math.max(e.c, w.cm * 0.32);
    for (let i = 0; i < o.tip; i++) { const v = i / Math.max(1, o.tip - 1), ro = o.rt * w.b * (0.35 + 0.65 * ((i * 0.618) % 1)), a0 = lerp(-150, -20, v) * DEG, a1 = a0 + sg * 85 * DEG * Math.min(1.3, 0.5 + CLk * 0.7), p = [], P = (x, a, k) => { const A = Math.cos(a) * ro * k, B = Math.sin(a) * ro * k * sg; p.push(pt(x, e.s + ds * A - dz * B * 1, e.z + dz * A + ds * B - sa * x)); };
      for (let j = 0; j <= 10; j++) P(e.le - o.lead * (1 - j / 10), a0, 1); for (let j = 1; j <= 14; j++) { const u = j / 14; P(e.le + cc * u, lerp(a0, a1, u * u * (3 - 2 * u)), 1); } const q = p[p.length - 1]; tr.push([q[1], q[2] + sa * q[0]]); pre.push({ p, c: v < 0.62 ? CC.up : CC.lo, xe: q[0], a: 1 }); } }
  const k = R.wake(sol, r, { X: o.X, n: o.n || 80, k: o.k, tr }), L = []; const bz = -sol.hg;
  pre.forEach((q, i) => { const pts = q.p.slice(); for (let t = 2; t < k.xs.length; t++) pts.push([q.xe + k.xs[t], k.S[t][k.nv + i], k.Z[t][k.nv + i] - sa * q.xe]);
    for (let n = 0; n < 2; n++) for (let j = 1; j < 40; j++) { pts[j] = [pts[j][0], (pts[j - 1][1] + 2 * pts[j][1] + pts[j + 1][1]) / 4, (pts[j - 1][2] + 2 * pts[j][2] + pts[j + 1][2]) / 4]; }
    if (sol.hg != null) for (const a of pts) a[2] = Math.max(a[2], bz + 0.05); for (const sd of [1, -1]) L.push({ p: pts.map(a => V(-a[0], a[2], sd * a[1])), c: q.c, a: q.a }); });
  return { k, L, zoff, gm: Math.max(...G) * 0.35, sa };
}

/* ---------- Abwindpfeile: eine Reihe quer hinter dem Flügel ---------- */
function makeDown(parent, n, r) {
  const mk = c => mStd(c, { roughness: 0.45, emissive: c, emissiveIntensity: 0.25 }), sh = new T.CylinderGeometry(r, r, 1, 8).translate(0, -0.5, 0), hd = new T.ConeGeometry(r * 3, r * 7, 14).translate(0, -r * 3.5, 0), g = group(parent), A = {};
  for (const [k, c] of [['d', CC.down], ['u', CC.rise]]) { const m = mk(c); A[k] = [new T.InstancedMesh(sh, m, n), new T.InstancedMesh(hd, m, n)]; A[k].forEach(x => { x.frustumCulled = false; g.add(x); }); }
  const m4 = new T.Matrix4(), q0 = new T.Quaternion(), q1 = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI), s = V(1, 1, 1), z = V(0, 0, 0), HH = r * 7;
  // L: [[x, y, z, Länge nach unten]]
  g.set = L => { let nd = 0, nu = 0; for (const [x, y, zz, l] of L) { const a = Math.abs(l); if (a < r * 1.5) continue; const dn = l > 0, q = dn ? q0 : q1, hl = Math.min(HH, a * 0.6), sg = dn ? -1 : 1, k = dn ? nd++ : nu++, [b, c] = A[dn ? 'd' : 'u']; b.setMatrixAt(k, m4.compose(z.set(x, y, zz), q, s.set(1, Math.max(0.001, a - hl), 1))); c.setMatrixAt(k, m4.compose(z.set(x, y + sg * (a - hl), zz), q, s.set(1, hl / HH, 1))); }
    A.d.forEach(o => { o.count = nd; o.instanceMatrix.needsUpdate = true; }); A.u.forEach(o => { o.count = nu; o.instanceMatrix.needsUpdate = true; }); };
  return g;
}
// Abwind über der Spannweite: innen aus den Streifen, aussen aus dem Wirbelfeld; Winkel in rad, nach unten positiv
function downSpan(sol, r, smax, n) {
  const P = sol.P.filter(p => p.ci === 0), out = [], v = P.map(p => -r.w[p === undefined ? 0 : sol.P.indexOf(p)] / 2), h = sol.w.h, up = 0.85 * v.reduce((a, b) => a + b, 0) / v.length; for (let i = 0; i < n; i++) { const s = -smax + 2 * smax * i / (n - 1), a = Math.abs(s); let y; if (a < h * 0.985) { let j = 1; while (j < P.length - 1 && P[j].s < a) j++; y = lerp(v[j - 1], v[j], clamp((a - P[j - 1].s) / (P[j].s - P[j - 1].s), 0, 1)); } else y = clamp(R.downAt(sol, r, [sol.w.chains[0][0].le + 3 * sol.w.cm, Math.max(a, h * 1.03), sol.w.chains[0][sol.w.chains[0].length - 1].z]) / 2, -Math.max(0, up), 0.09); out.push([s, y]); } return out;
}

/* ---------- Auftriebsberg: Vorhang über dem Flügel, dazu die Ellipse als Vergleich ---------- */
function makeHill(parent, r) {
  const g = group(parent), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: 'attribute float aV; varying float v; varying vec3 q; void main(){ v = aV; q = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float v; varying vec3 q; uniform float uS; void main(){ float l = smoothstep(0.42, 0.5, abs(fract(q.z / uS) - 0.5)); gl_FragColor = vec4(mix(vec3(0.05, 0.62, 0.34), vec3(0.30, 0.86, 0.52), v), 0.20 + 0.34 * v + 0.22 * l); }', uniforms: { uS: { value: 0.2 } } });
  const me = mesh(new T.BufferGeometry(), m, g), top = mesh(new T.BufferGeometry(), mStd('#16a34a', { emissive: '#16a34a', emissiveIntensity: 0.4, roughness: 0.5 }), g), ell = mesh(new T.BufferGeometry(), mStd('#f2f5f9', { emissive: '#9fb0c4', emissiveIntensity: 0.6, roughness: 0.5 }), g); me.renderOrder = 5; me.frustumCulled = false;
  // base(s) → Fusspunkt, val(s) → Höhe, ref(s) → Höhe der Ellipse (oder null)
  g.set = (h, base, val, ref, grid) => { const n = 90, P = [], A = [], I = [], C = [], E = []; for (let i = 0; i <= n; i++) { const s = h * Math.sin((i / n - 0.5) * Math.PI), b = base(Math.abs(s)), v = val(Math.abs(s)); P.push(b.x, b.y, s, b.x, b.y + v, s); A.push(0, 1); C.push(V(b.x, b.y + v, s)); if (ref) E.push(V(b.x, b.y + ref(Math.abs(s)), s)); if (i < n) I.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3); }
    me.geometry.dispose(); me.geometry = new T.BufferGeometry(); me.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); me.geometry.setAttribute('aV', new T.Float32BufferAttribute(A, 1)); me.geometry.setIndex(I); m.uniforms.uS.value = grid; top.geometry.dispose(); top.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(C), 140, r, 6);
    ell.visible = !!ref; if (ref) { ell.geometry.dispose(); const cu = new T.CatmullRomCurve3(E), pos = [], idx = [], N = 34; for (let k = 0; k < N; k++) { const t = new T.TubeGeometry(new T.CatmullRomCurve3([0, 0.5, 1].map(u => cu.getPointAt(clamp((k + 0.18 + u * 0.64) / N, 0, 1)))), 4, r * 0.8, 5), o = pos.length / 3; pos.push(...t.attributes.position.array); idx.push(...Array.from(t.index.array, v => v + o)); t.dispose(); } ell.geometry = new T.BufferGeometry(); ell.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ell.geometry.setIndex(idx); ell.geometry.computeVertexNormals(); } };
  return g;
}
