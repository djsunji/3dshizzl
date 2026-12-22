// Druckflächen als 3D-Relief: jedes Niveau ist ein durchscheinendes Tuch über der Karte, mit Isohypsen im Shader, eingefärbt nach
// Höhe, Temperatur oder Windstärke. Dazu Stromlinien (Lichtpunkte wandern mit dem Wind) und Windfahnen auf der Fläche.
const SURF = {}, SGROUP = group(scene);
const rampTex = R => { const N = 256, d = new Uint8Array(N * 4), a = R[0][0], b = R[R.length - 1][0]; for (let i = 0; i < N; i++) { const c = ramp(R, a + (b - a) * i / (N - 1)); d.set([c[0], c[1], c[2], 255], i * 4); } const t = new T.DataTexture(d, N, 1, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
const RT = { height: rampTex(HGT), temp: rampTex(TMP), speed: rampTex(SPD) };
const SURF_VS = 'attribute vec3 aV; varying vec3 vV; varying vec3 vN; varying vec3 vW; void main(){ vV = aV; vN = normal; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const SURF_FS = `uniform sampler2D tR; uniform vec4 uR; uniform float uStep; uniform float uOp; uniform vec3 uSun; uniform vec3 uInk; uniform float uDark; uniform vec4 uBox;
varying vec3 vV; varying vec3 vN; varying vec3 vW;
void main(){
  float val = uR.z > 1.5 ? vV.z : uR.z > 0.5 ? vV.y : vV.x, u = clamp((val - uR.x) / (uR.y - uR.x), 0.0, 1.0);
  vec3 c = texture2D(tR, vec2(u * 0.99 + 0.005, 0.5)).rgb;
  vec3 n = normalize(vN); float l = 0.62 + 0.5 * max(dot(n, uSun), 0.0), sl = smoothstep(0.0, 0.5, 1.0 - n.y);
  vec3 vd = normalize(cameraPosition - vW), hv = normalize(vd + uSun); if (n.y < 0.0) n = -n;
  c *= l; c += vec3(0.28) * pow(max(dot(n, hv), 0.0), 40.0); c = mix(c, c * vec3(0.72, 0.78, 0.95), uDark);
  float q = vV.x / uStep, fw = fwidth(q), d = abs(fract(q - 0.5) - 0.5), ln = 1.0 - smoothstep(fw * 0.7, fw * 1.7, d);
  float maj = 1.0 - step(0.5, mod(floor(q + 0.5), 4.0)); ln *= mix(0.62, 1.0, maj) * (1.0 - smoothstep(0.25, 0.6, fw));
  vec2 e = min(vW.xz - uBox.xy, uBox.zw - vW.xz); float ed = 1.0 - smoothstep(0.06, 0.16, min(e.x, e.y));
  float gz = 1.0 - abs(dot(n, vd)), a = uOp * (0.82 + 0.25 * gz * gz);
  c = mix(c, uInk, max(ln * 0.85, ed * 0.7)); a = max(a, max(ln * 0.9, ed * 0.8) * min(1.0, uOp * 1.7));
  gl_FragColor = vec4(c, clamp(a, 0.0, 1.0));
}`;
WX.LEVELS.forEach((L, i) => {
  const g = new T.PlaneGeometry(BX1 - BX0, BZ1 - BZ0, WX.NX - 1, WX.NY - 1); g.rotateX(-Math.PI / 2); g.translate((BX0 + BX1) / 2, 0, (BZ0 + BZ1) / 2);
  g.setAttribute('aV', new T.BufferAttribute(new Float32Array(WX.SZ * 3), 3));
  const m = new T.ShaderMaterial({ uniforms: { tR: { value: RT.height }, uR: { value: new T.Vector4() }, uStep: { value: CSTEP[L.p] }, uOp: { value: 0.8 }, uSun: { value: SUN }, uInk: { value: new T.Color('#0e1b2c') }, uDark: { value: 0 }, uBox: { value: new T.Vector4(BX0, BZ0, BX1, BZ1) } }, vertexShader: SURF_VS, fragmentShader: SURF_FS, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true } });
  const o = mesh(g, m, SGROUP); o.renderOrder = 2 + i; o.frustumCulled = false; o.visible = false; SURF[L.p] = { o, g, m, key: '' };
});
themeHooks.push(d => { for (const p in SURF) { SURF[p].m.uniforms.uDark.value = d ? 1 : 0; SURF[p].m.uniforms.uInk.value.set(d ? '#dce8fa' : '#0e1b2c'); } });
function fillSurf(p) {
  const s = SURF[p], sl = slice(p); if (s.key !== F.key) {
    s.key = F.key; const P = s.g.attributes.position, A = s.g.attributes.aV;
    // PlaneGeometry läuft zeilenweise von Norden nach Süden, das Gitter von Süden nach Norden
    for (let j = 0; j < WX.NY; j++) for (let i = 0; i < WX.NX; i++) { const q = (WX.NY - 1 - j) * WX.NX + i, v = j * WX.NX + i; P.setY(v, Yz(p, sl.Z[q])); A.setXYZ(v, sl.Z[q], sl.T[q] - 273.15, sl.K[q]); }
    P.needsUpdate = A.needsUpdate = true; s.g.computeVertexNormals();
  }
  const u = s.m.uniforms, c = S.col; u.tR.value = RT[c];
  if (c === 'height') u.uR.value.set(sl.mn, sl.mx, 0, 0); else if (c === 'temp') u.uR.value.set(-65, 22, 1, 0); else u.uR.value.set(0, 200, 2, 0);
}
// welche Niveaus zu sehen sind
function shownLevels() {
  if (S.mode === 'therm') return S.cols ? [500] : S.view === 'hodo' ? [] : [S.l0, S.l1];
  if (S.mode === 'jet') return [];
  if (S.mode === 'surf' && S.stack) return [850, 700, 500, 300, 200].concat([850, 700, 500, 300, 200].includes(S.lv) ? [] : [S.lv]);
  return [S.lv];
}
function updSurfs() {
  const L = shownLevels(), top = S.view === 'top';
  for (const p in SURF) { const on = L.includes(+p) && !(top && S.mode !== 'therm'); SURF[p].o.visible = on; if (on) { fillSurf(+p); SURF[p].m.uniforms.uOp.value = S.mode === 'therm' ? (S.cols ? 0.16 : 0.3) : S.stack && S.mode === 'surf' ? (+p === S.lv ? 0.72 : 0.3) : 0.8; } }
}

/* ---------- Stromlinien ---------- */
const FLOW = flowTubes(3, 0.32); FLOW.renderOrder = 12; scene.add(FLOW);
const BARBS = tubes(2.4); BARBS.renderOrder = 13; scene.add(BARBS);
const BFLAG = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#0b2350', side: T.DoubleSide })); BFLAG.renderOrder = 13; BFLAG.frustumCulled = false; scene.add(BFLAG);
const colS = kt => { const c = ramp(SPD, Math.max(kt, 45)); return new T.Color(c[0] / 255, c[1] / 255, c[2] / 255); };
let flowKey = '';
function streamlines(p) {
  const sl = slice(p), CS = COARSE ? 210 : 165, w = Math.ceil((WX.X1 - WX.X0) / CS), h = Math.ceil((WX.N1 - WX.N0) / CS), occ = new Int32Array(w * h), out = [];
  const cell = (x, n) => Math.floor((n - WX.N0) / CS) * w + Math.floor((x - WX.X0) / CS);
  let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, seeds = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) seeds.push([WX.X0 + (i + 0.5) * CS, WX.N0 + (j + 0.5) * CS, rnd()]);
  seeds.sort((a, b) => a[2] - b[2]);
  const vel = (x, n) => [WX.bil(sl.U, 0, x, n), WX.bil(sl.V, 0, x, n)];
  let id = 0;
  for (const s of seeds) {
    if (!inside(s[0], s[1], 60) || occ[cell(s[0], s[1])]) continue; id++;
    const run = dir => { const l = []; let x = s[0], n = s[1], t = 0; for (let k = 0; k < 70; k++) { const a = vel(x, n), sp = Math.hypot(a[0], a[1]); if (sp < 2) break; const ds = 40 * dir, mx = x + a[0] / sp * ds / 2, mn = n + a[1] / sp * ds / 2, b = vel(mx, mn), sb = Math.hypot(b[0], b[1]) + 1e-6; x += b[0] / sb * ds; n += b[1] / sb * ds; if (!inside(x, n, 30)) break; const c = cell(x, n); if (occ[c] && occ[c] !== id) break; occ[c] = id; t += ds * 1000 / sb / 21600; l.push([x, n, t, sb * WX.KTS]); } return l; };
    occ[cell(s[0], s[1])] = id; const a0 = vel(s[0], s[1]), f = run(1), b = run(-1).reverse(), all = b.concat([[s[0], s[1], 0, Math.hypot(a0[0], a0[1]) * WX.KTS]], f);
    if (all.length < 7) continue; const off = 40 + s[2] * 7;
    out.push({ p: all.map(q => P3(p, q[0], q[1], 0.14)), al: all.map(q => off + q[2]), cs: all.map(q => colS(q[3])), c: '#fff', a: 0.95 });
  }
  return out;
}
function updWind() {
  const on = S.mode === 'surf' || S.mode === 'fly', p = S.lv, top = S.view === 'top';
  FLOW.visible = on && S.wind === 'flow'; const bb = on && S.wind === 'barbs' && !top; BARBS.visible = BFLAG.visible = bb;
  const key = S.scn + p + S.wind; if (!on || S.wind === 'off' || key === flowKey) return; flowKey = key;
  if (S.wind === 'flow') { FLOW.geometry = tubeGeo(streamlines(p), FLOW.geometry); return; }
  const sl = slice(p), L = [], tv = [];
  for (let n = -2400; n < WX.N1 - 80; n += 400) for (let x = -3000; x < WX.X1 - 80; x += 400) {
    const u = WX.bil(sl.U, 0, x, n), v = WX.bil(sl.V, 0, x, n), kt = Math.hypot(u, v) * WX.KTS, b = barbLines(WX.dirOf(u, v) * DEG, kt, 230); if (b.calm) continue;
    const q3 = q => P3(p, x + q[0], n - q[1], 0.2);
    for (const l of b.lines) L.push({ p: l.map(q3), c: isDark() ? '#ffffff' : '#0b2350', a: 1 });
    for (const t of b.tris) for (const q of t) { const a = q3(q); tv.push(a.x, a.y, a.z); }
  }
  BARBS.geometry = tubeGeo(L, BARBS.geometry); BFLAG.geometry.dispose(); BFLAG.geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tv, 3));
}
themeHooks.push(d => { BFLAG.material.color.set(d ? '#ffffff' : '#0b2350'); flowKey = ''; });
