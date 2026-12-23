// Schnee, Reif, Film und versagter Film auf einer Fläche: ein Netz knapp über der Haut mit eigenem Schattierer.
// aO = Reihenfolge der Behandlung (0 … 1), aQ = (Spannweite m, Sehnenanteil 0 … 1, Merkmal: 1 = rechtes Höhenleitwerk)
const FILM_VS = NOISE_GLSL + `attribute float aO; attribute vec3 aQ; varying vec3 vW; varying vec3 vN; varying float vO; varying vec3 vQ; varying float vSn;
uniform float uP1; uniform float uP2; uniform float uSnowH; uniform float uFail; uniform float uMiss; uniform float uH; uniform float uUp;
void main(){ vO = aO; vQ = aQ; float o = aO + (vn(vec2(aQ.x * 1.7, aQ.y * 5.0)) - 0.5) * 0.05; float done = smoothstep(o - 0.012, o + 0.012, uP1) * (1.0 - uMiss * aQ.z);
  float ed = smoothstep(0.0, 0.07, aQ.y) * (1.0 - smoothstep(0.93, 1.0, aQ.y)); float n = vn(aQ.xy * vec2(1.6, 9.0)) * 0.6 + vn(aQ.xy * vec2(5.0, 28.0)) * 0.4; vSn = 1.0 - done;
  float h = uUp + (1.0 - done) * uSnowH * ed * (0.55 + 0.8 * n) + uFail * 0.012 * n * ed + uH * done;
  vec4 w = modelMatrix * vec4(position + normal * h, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FILM_FS = SKY_GLSL + NOISE_GLSL + FOG_GLSL + `varying vec3 vW; varying vec3 vN; varying float vO; varying vec3 vQ; varying float vSn;
uniform float uP1; uniform float uP2; uniform float uSnowH; uniform float uFrost; uniform vec3 uC1; uniform vec3 uC2; uniform float uA1; uniform float uA2; uniform float uFail; uniform float uShear; uniform float uSpd; uniform float uIce; uniform float uT; uniform float uMiss; uniform vec2 uClip; uniform float uSc; uniform float uWet;
void main(){ if (vQ.y < uClip.x || vQ.y > uClip.y) discard; vec2 q = vec2(vQ.x, vQ.y * uSc); vec3 vd = normalize(cameraPosition - vW), N = normalize(vN); float d = length(cameraPosition - vW), fine = 1.0 - smoothstep(6.0, 40.0, d);
  float miss = uMiss * vQ.z, jag = (vn(q * vec2(2.2, 1.6)) - 0.5) * 0.05; float d1 = smoothstep(vO + jag - 0.012, vO + jag + 0.012, uP1) * (1.0 - miss), d2 = smoothstep(vO + jag - 0.012, vO + jag + 0.012, uP2) * (1.0 - miss);
  float n1 = fb(q * 1.7), n2 = fb(q * 7.0 + 3.1), day = mix(1.0, 0.13, uNight); vec3 T1 = normalize(cross(N, vec3(0.0, 0.0, 1.0))), T2 = cross(N, T1);
  // Schnee oder Reif
  float gx = vn(q * 6.0 + vec2(0.3, 0.0)) - vn(q * 6.0 - vec2(0.3, 0.0)), gy = vn(q * 6.0 + vec2(0.0, 0.3)) - vn(q * 6.0 - vec2(0.0, 0.3)); vec3 Ns = normalize(N + (T1 * gy + T2 * gx) * 0.55 * step(0.01, uSnowH));
  float ls = 0.36 + 0.62 * max(dot(Ns, uSun), 0.0) + 0.16 * Ns.y; vec3 sn = vec3(0.74, 0.79, 0.86) * ls * (0.9 + 0.16 * n2); sn += step(0.985, h21(floor(q * 140.0))) * 0.5 * fine * uFrost; float sa = mix(1.0, 0.62 + 0.3 * n2, uFrost) * step(0.001, uSnowH + uFrost);
  // Film: dünn und glänzend; beim Start laufen Wellen nach hinten, der Film reisst von vorn auf
  float loc = clamp(uShear * 1.45 - vQ.y * 0.40 - (n1 - 0.5) * 0.35, 0.0, 1.0), th = 1.0 - loc; float str = vn(vec2(q.x * 16.0, q.y * 0.8 - uT * uSpd * 0.05)); th *= mix(1.0, smoothstep(0.25, 0.75, str), smoothstep(0.25, 0.9, loc));
  float wv = clamp(uSpd / 40.0, 0.0, 1.0) * th; float ph = q.y * 16.0 - uT * (3.0 + uSpd * 0.16) + 5.0 * vn(vec2(q.x * 2.4, q.y * 1.2 - uT * 0.6)); float rip = cos(ph) * wv * 0.42 + (vn(q * vec2(9.0, 7.0) - vec2(0.0, uT * 0.12)) - 0.5) * 0.10;
  vec3 Nf = normalize(N + T1 * rip + T2 * (vn(q * vec2(8.0, 5.0) + 7.7) - 0.5) * 0.10);
  vec3 tint = mix(uC1, uC2, d2); float ta = mix(uA1, uA2, d2) * th; float dif = 0.42 + 0.62 * max(dot(Nf, uSun), 0.0); vec3 R = reflect(-vd, Nf); float F = 0.03 + 0.97 * pow(1.0 - max(dot(Nf, vd), 0.0), 5.0);
  vec3 refl = skyCol(normalize(vec3(R.x, abs(R.y) + 0.02, R.z))) + vec3(1.0, 0.95, 0.85) * pow(max(dot(R, uSun), 0.0), 220.0) * 2.2 * (1.0 - uNight);
  // Versagen: weisse, matte Inseln zuerst an den Kanten, wo der Film dünn ist
  float edge = max(1.0 - smoothstep(0.0, 0.16, vQ.y), smoothstep(0.80, 1.0, vQ.y)); float thr = 1.02 - uFail * 1.16 - edge * 0.26 * smoothstep(0.0, 0.25, uFail); float fv = n1 * 0.7 + n2 * 0.3; float bad = smoothstep(thr - 0.05, thr + 0.05, fv) * step(0.004, uFail) * d1; float gl = (1.0 - 0.85 * smoothstep(0.0, 0.5, uFail)) * (1.0 - bad);
  float ice = smoothstep(0.98 - uIce * 0.9, 1.06 - uIce * 0.9, fv + 0.1) * step(0.01, uIce) * d1;
  vec3 fc = tint * dif * (0.8 + 0.2 * n2) + refl * F * gl * 1.1; float fa = clamp(ta + F * 0.75 * gl * step(0.03, th) * uWet, 0.0, 1.0);
  vec3 bc = vec3(0.70, 0.745, 0.81) * (0.42 + 0.6 * max(dot(Ns, uSun), 0.0)) * (0.82 + 0.3 * n2); fc = mix(fc, bc, bad); fa = mix(fa, 0.96, bad);
  vec3 ic = vec3(0.52, 0.62, 0.72) * (0.6 + 0.5 * n2) + refl * F * 1.6; fc = mix(fc, ic, ice); fa = mix(fa, 0.80, ice);
  vec3 c = mix(sn * 1.0, fc, d1); float a = mix(sa, fa, d1); if (a < 0.012) discard; float fe = smoothstep(uClip.x, uClip.x + 0.03, vQ.y) * (1.0 - smoothstep(uClip.y - 0.03, uClip.y, vQ.y));
  gl_FragColor = vec4(fogTo(c * day, vW, uFogK), a * fe); }`;
const FU0 = () => ({ uP1: { value: 0 }, uP2: { value: 0 }, uSnowH: { value: 0.06 }, uFrost: { value: 0 }, uC1: { value: lin(FL.t1.col) }, uC2: { value: lin(FL.t4.col) }, uA1: { value: 0.34 }, uA2: { value: 0.55 }, uFail: { value: 0 }, uShear: { value: 0 }, uSpd: { value: 0 }, uIce: { value: 0 }, uMiss: { value: 0 }, uH: { value: 0.004 }, uUp: { value: 0.004 }, uClip: { value: new T.Vector2(-0.01, 1.01) }, uSc: { value: 5 }, uWet: { value: 1 } });
const filmMat = u => new T.ShaderMaterial({ uniforms: Object.assign(u, { uSun: U.uSun, uNight: U.uNight, uHaze: U.uHaze, uGrey: U.uGrey, uFogK: FOGK, uT: U.uT }), vertexShader: FILM_VS, fragmentShader: FILM_FS, transparent: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
// Netz aus einer Punktfunktion p(u, f): u über die Spannweite, f über die Sehne
function filmGeo(p, nu, nf, order, span, flag) {
  const P = [], O = [], Q = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nf; j++) { const u = i / nu, f = j / nf, v = p(u, f); P.push(v.x, v.y, v.z); O.push(order(u, f)); Q.push(span(u), f, flag || 0); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nf; j++) { const a = i * (nf + 1) + j, b = a + 1, c = a + nf + 1, d = c + 1; I.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aO', new T.Float32BufferAttribute(O, 1)); g.setAttribute('aQ', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals();
  const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i++) s += n.getY(i); if (s < 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; return g;
}
/* ---------- A321neo: Flügel (Spitze zuerst), Höhenleitwerk, Rumpfrücken ---------- */
const FA = FU0(), FAM = filmMat(FA), FILMS = group(ACF); FA.uSc.value = 4.5;
const WO = s => 0.78 * (1 - (s - 2.0) / 14.6), HO = s => 0.62 * (1 - (s - 0.9) / 5.1);   // Reihenfolge der Behandlung
for (const sd of [-1, 1]) {
  mesh(filmGeo((u, f) => E.W[sd].pt(lerp(2.02, 16.55, u), lerp(0.004, 0.985, f), 1), TOUCH ? 70 : 120, 26, u => WO(lerp(2.02, 16.55, u)), u => lerp(2.02, 16.55, u)), FAM, FILMS).renderOrder = 3;
  mesh(filmGeo((u, f) => E.H[sd].pt(lerp(0.95, 6.0, u), lerp(0.006, 0.98, f), 1), 44, 18, u => HO(lerp(0.95, 6.0, u)), u => lerp(0.95, 6.0, u) + 30, sd > 0 ? 1 : 0), FAM, FILMS).renderOrder = 3;
}
// Rumpfrücken: vordere Hälfte von den vorderen Fahrzeugen, hintere von den hinteren
{ const R = 1.985, y0 = E.CY + 0.09, crown = (x0, x1, o0, o1, k) => mesh(filmGeo((u, f) => { const a = lerp(-0.98, 0.98, f); return V(lerp(x0, x1, u), y0 + R * Math.cos(a) * 1.0, R * Math.sin(a)); }, 60, 18, u => lerp(o0, o1, u), u => lerp(x0, x1, u) + k), FAM, FILMS); FILMS.crown = [crown(14.2, 0, 0.8, 0.99, 60), crown(-9.5, 0, 0.64, 0.99, 90)]; FILMS.crown.forEach(m => { m.renderOrder = 3; }); }
// Punkt, auf den ein Fahrzeug beim Fortschritt u zielt: vorn (fr) Flügel dann Rumpf, hinten Höhenleitwerk dann Rumpf
function aim(fr, sd, u) {
  if (fr) { if (u < 0.78) { const s = 2.0 + 14.6 * (1 - u / 0.78), k = 0.30 + 0.16 * Math.sin(u * 95); return E.W[sd].pt(clamp(s, 2.3, 16.3), k, 1); } const w = (u - 0.78) / 0.22; return V(lerp(13.6, 0.8, w), E.CY + 1.75, sd * 1.05); }
  if (u < 0.62) { const s = 0.9 + 5.1 * (1 - u / 0.62); return E.H[sd].pt(clamp(s, 1.1, 5.8), 0.35 + 0.15 * Math.sin(u * 95), 1); } const w = (u - 0.62) / 0.38; return V(lerp(-9.2, -0.6, w), E.CY + 1.75, sd * 1.05);
}
/* ---------- Cessna 172: Film nur für den Startlauf ---------- */
let FC = null; function cesFilm() { if (FC) return FC; const g = cessna(); FC = FU0(); FC.uSc.value = 2.2; FC.uUp.value = 0.006; const m = filmMat(FC); if (g.ok) for (const sd of [-1, 1]) mesh(filmGeo((u, f) => g.pt(sd, lerp(0.85, 5.05, u), lerp(0.02, 0.97, f)), 50, 22, () => 0, u => lerp(0.85, 5.05, u) + (sd > 0 ? 9 : 0)), m, g).renderOrder = 3; return FC; }
const setFilm = (u, o) => { for (const k in o) { const q = u['u' + k].value; if (q && q.isColor) q.copy(o[k]); else u['u' + k].value = o[k]; } };
const flCol = k => lin(FL[k].col), flA = (k, mix) => ({ t1: 0.34, t2: 0.42, t3: 0.50, t4: 0.56 })[k] * (0.55 + 0.45 * (mix || 100) / 100);
/* ---------- Fallender Schnee, Niesel, Regen: Teilchen in einem Kasten, der mit der Kamera wandert ---------- */
const PREC = (() => {
  const N = TOUCH ? 5000 : 12000, a = new Float32Array(N * 3), r = new Float32Array(N); for (let i = 0; i < N; i++) { a[3 * i] = rnd(); a[3 * i + 1] = rnd(); a[3 * i + 2] = rnd(); r[i] = rnd(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('aR', new T.BufferAttribute(r, 1));
  const u = { uT: U.uT, uBox: { value: V(46, 26, 46) }, uV: { value: V(0.5, -1.3, 0.3) }, uSz: { value: 0.05 }, uPx: { value: 600 }, uNight: U.uNight, uA: { value: 0.9 }, uSw: { value: 1 }, uC: { value: new T.Color(0.86, 0.9, 0.96) } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'attribute float aR; uniform float uT; uniform vec3 uBox; uniform vec3 uV; uniform float uSz; uniform float uPx; uniform float uSw; varying float vA; void main(){ vec3 p = position * uBox + uV * uT * (0.75 + 0.5 * aR); p.x += sin(uT * 1.3 + aR * 40.0) * 0.35 * uSw; p.z += cos(uT * 1.1 + aR * 70.0) * 0.35 * uSw; vec3 c = cameraPosition; p = mod(p - c + uBox * 0.5, uBox) - uBox * 0.5 + c; vec4 v = viewMatrix * vec4(p, 1.0); float d = -v.z; vA = smoothstep(0.5, 2.2, d) * (1.0 - smoothstep(uBox.x * 0.36, uBox.x * 0.5, d)); if (p.y < 0.02) vA = 0.0; gl_PointSize = clamp(uSz * (0.6 + 0.8 * aR) * uPx / max(d, 0.4), 1.3, 22.0); gl_Position = projectionMatrix * v; }',
    fragmentShader: 'uniform vec3 uC; uniform float uA; uniform float uNight; varying float vA; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0 || vA < 0.01) discard; gl_FragColor = vec4(uC * mix(1.0, 0.3, uNight), uA * vA * (1.0 - r * r)); }' });
  const pt = new T.Points(g, m); pt.frustumCulled = false; pt.renderOrder = 8; scene.add(pt);
  // Regen als kurze Striche
  const NR = TOUCH ? 1800 : 4200, b = new Float32Array(NR * 6), e = new Float32Array(NR * 2), q = new Float32Array(NR * 2); for (let i = 0; i < NR; i++) { const x = [rnd(), rnd(), rnd()], z = rnd(); for (let k = 0; k < 2; k++) { b.set(x, 6 * i + 3 * k); e[2 * i + k] = k; q[2 * i + k] = z; } }
  const h = new T.BufferGeometry(); h.setAttribute('position', new T.BufferAttribute(b, 3)); h.setAttribute('aE', new T.BufferAttribute(e, 1)); h.setAttribute('aR', new T.BufferAttribute(q, 1)); const w = { uT: U.uT, uBox: { value: V(30, 20, 30) }, uV: { value: V(0.8, -7, 0.4) }, uL: { value: 0.05 }, uNight: U.uNight, uA: { value: 0.4 } };
  const ln = new T.LineSegments(h, new T.ShaderMaterial({ uniforms: w, transparent: true, depthWrite: false, vertexShader: 'attribute float aE; attribute float aR; uniform float uT; uniform vec3 uBox; uniform vec3 uV; uniform float uL; varying float vA; void main(){ vec3 p = position * uBox + uV * uT * (0.85 + 0.3 * aR); vec3 c = cameraPosition; p = mod(p - c + uBox * 0.5, uBox) - uBox * 0.5 + c; p -= normalize(uV) * uL * aE; vec4 v = viewMatrix * vec4(p, 1.0); vA = smoothstep(0.4, 1.5, -v.z) * (1.0 - smoothstep(9.0, 15.0, -v.z)); if (p.y < 0.02) vA = 0.0; gl_Position = projectionMatrix * v; }', fragmentShader: 'uniform float uA; uniform float uNight; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.75, 0.82, 0.9) * mix(1.0, 0.35, uNight), uA * vA); }' })); ln.frustumCulled = false; ln.renderOrder = 8; scene.add(ln);
  const LV = { vls: [0.07, 0.04], ls: [0.3, 0.05], ms: [0.72, 0.06], hs: [1, 0.075] };
  // k = Art, wind = zusätzlicher Fahrtwind in −x
  return { u, w, set(k, wind) { const s = LV[k], r = k === 'fzdz' || k === 'fzra' || k === 'csw'; pt.visible = !!s; ln.visible = r; if (s) { g.setDrawRange(0, Math.round(N * s[0])); u.uSz.value = s[1]; u.uV.value.set(0.5 - (wind || 0), k === 'vls' ? -0.8 : -1.3, 0.3); } if (r) { h.setDrawRange(0, 2 * Math.round(NR * (k === 'fzdz' ? 0.9 : 0.75))); w.uL.value = k === 'fzdz' ? 0.045 : 0.2; w.uV.value.set(0.6 - (wind || 0), k === 'fzdz' ? -2.4 : -7, 0.3); w.uA.value = k === 'fzdz' ? 0.42 : 0.38; } } };
})();
