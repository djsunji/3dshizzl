// Nachtbild: Die Szene wird mit dem Licht der Nacht in ein Bild mit grossem Helligkeitsumfang gezeichnet, einmal für das Auge, einmal für die Brille
// (nahes Infrarot). Danach rechnet ein Shader daraus das Bild auf der Netzhaut oder auf dem Leuchtschirm. Licht: 1 = Vollmond am Boden (100 mlx).
const NU = { uE: { value: 1 }, uMoon: { value: 1 }, uMd: { value: V(0, 1, 0) }, uPh: { value: 1 }, uCl: { value: 0 }, uNir: { value: 0 }, uFogC: { value: new T.Color() }, uMist: { value: 0 }, uCp: { value: V(0, 0, 0) }, uTown: { value: 1 } };
const NSKY = new T.Mesh(sky.geometry, new T.ShaderMaterial({ uniforms: NU, side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: sky.material.vertexShader,
  fragmentShader: `uniform float uE, uMoon, uPh, uCl, uNir, uMist, uTown; uniform vec3 uMd, uFogC, uCp; varying vec3 vD;
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(vec3(i, 0.5)), hash(vec3(i + vec2(1.0, 0.0), 0.5)), f.x), mix(hash(vec3(i + vec2(0.0, 1.0), 0.5)), hash(vec3(i + 1.0, 0.5)), f.x), f.y); }
void main(){
  vec3 d = normalize(vD); float h = d.y, ho = 1.0 - clamp(h, 0.0, 1.0);
  vec3 c = vec3(0.55, 0.72, 1.0) * uE * (0.10 + 0.16 * pow(ho, 4.0));
  float s = max(dot(d, uMd), 0.0); c += vec3(0.9, 0.95, 1.0) * uMoon * (0.10 * pow(s, 6.0) + 0.6 * pow(s, 120.0));
  // Lichtglocke der Stadt am Horizont
  vec3 st = normalize(vec3(330.0, 0.0, 0.0) - vec3(uCp.x, 0.0, uCp.z) + vec3(0.01)); c += vec3(1.0, 0.72, 0.42) * 0.05 * uTown * pow(max(0.0, dot(normalize(vec3(d.x, 0.001, d.z)), st)), 6.0) * pow(ho, 9.0) * step(0.0, h) * (1.0 + 1.5 * uCl);
  float wo = 0.0; if (h > 0.0) { vec2 q = d.xz / (h + 0.16); float n = ns(q * 1.1) * 0.5 + ns(q * 2.6 + 4.0) * 0.3 + ns(q * 6.0) * 0.2; wo = smoothstep(1.02 - uCl * 1.1, 1.22 - uCl * 0.85, n + 0.32) * smoothstep(0.0, 0.06, h) * step(0.02, uCl); }
  if (h > -0.02) { vec3 g = floor(d * 230.0); float r = hash(g); vec3 e = fract(d * 230.0) - 0.5; float kl = exp(-dot(e, e) * 16.0), auge = smoothstep(0.9972, 1.0, r), bri = smoothstep(0.985, 1.0, r); float mw = 1.0 + 1.6 * exp(-pow(dot(d, normalize(vec3(0.5, 0.35, -0.75))) * 3.2, 2.0));
    c += vec3(0.95, 0.97, 1.0) * kl * mix(auge * 1.5, (bri * 0.05 + auge * 0.4) * mw, uNir) * smoothstep(0.0, 0.16, h) * (1.0 - wo); }
  float sc = smoothstep(0.99985, 0.99989, dot(d, uMd)); if (sc > 0.0) { vec3 u = normalize(cross(uMd, vec3(0.0, 1.0, 0.0))); float lx = dot(d, u) / 0.0162, ly = dot(d, cross(u, uMd)) / 0.0162; float term = (1.0 - 2.0 * uPh) * sqrt(max(0.0, 1.0 - ly * ly)); sc *= smoothstep(term - 0.08, term + 0.08, lx); }
  c += vec3(1.0, 0.97, 0.9) * sc * 30.0 * (1.0 - 0.97 * wo);
  c = mix(c, vec3(0.7, 0.8, 1.0) * uE * 0.30 + vec3(1.0, 0.8, 0.6) * 0.012 * uTown + vec3(uMoon * 0.25 * pow(s, 24.0)), wo * 0.96);
  c = mix(c, uFogC, max(uMist, smoothstep(0.1, -0.02, h) * 0.75)); gl_FragColor = vec4(c, 1.0); }` }));
NSKY.frustumCulled = false; NSKY.renderOrder = -10; NSKY.visible = false; scene.add(NSKY);
/* ---------- Wolkenbank im Tal (echte Volumenwolke) für den Einflug in Wolken ---------- */
const BANKU = { uTint: { value: new T.Color(0, 0, 0) }, uSun: { value: V(0, 1, 0) }, uOp: { value: 0.98 } };
const BANK = (() => { const R = rnd(31), L = []; for (let i = 0; i < 46; i++) { const z = -2300 + 4600 * i / 45, u = R(); L.push([(R() - 0.5) * 900, 170 + 330 * u, z, 330 + 260 * R(), 150 + 120 * R(), 260 + 160 * R(), 0.35 + 0.5 * u, 0]); } const v = makeVolumenWolke(T, L, { renderer, uniforms: BANKU, steps: COARSE ? 36 : 60, res: 64, density: 0.02 }); if (!v) return null; v.mesh.position.set(5450, 40, 0); v.mesh.raycast = () => {}; v.mesh.renderOrder = 3; scene.add(v.mesh); return v.mesh; })();

/* ---------- Bilder und Nachbearbeitung ---------- */
const mkRT = () => { const r = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, magFilter: T.LinearFilter, minFilter: T.LinearFilter }); r.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); return r; };
const RTE = mkRT(), RTN = mkRT(); renderer.autoClear = false;
const PU = { tE: { value: RTE.texture }, tN: { value: RTN.texture }, uM: { value: 0 }, uGain: { value: 1 }, uNo: { value: 0 }, uPh: { value: V(0.2, 1, 0.25) }, uW: { value: 0.5 }, uR: { value: 0.4 }, uRes: { value: new T.Vector2(1, 1) }, uT: { value: 0 }, uB: { value: 1 }, uBe: { value: 1 }, uDead: { value: 0 }, uVeil: { value: 0 }, uPr: { value: 1 }, uAd: { value: 1 } };
const PSC = new T.Scene(), PCAM = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), PQ = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: PU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tE, tN; uniform float uM, uGain, uNo, uW, uR, uT, uB, uBe, uDead, uVeil, uPr, uAd; uniform vec3 uPh; uniform vec2 uRes; varying vec2 vU;
float h2(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
vec3 srgb(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
// Blosses Auge: im Dunkeln nur Grautöne, unscharf und schwach; helle Lampen farbig
vec3 auge(vec2 u){ vec3 c = min(texture2D(tE, u).rgb, 60.0), w = vec3(0.0); for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + 0.5) / 12.0) * uBe; w += min(texture2D(tE, u + vec2(cos(a), sin(a)) * r / uRes).rgb, 4.0); } w /= 12.0;
  float L = dot(c, vec3(0.25, 0.6, 0.15)), Lw = dot(w, vec3(0.2, 0.55, 0.25)), hell = smoothstep(0.25, 1.6, L); float stab = 0.36 * uAd * pow(max(Lw, 0.0), 0.8); float mx = max(c.r, max(c.g, c.b)); vec3 zapf = mix(c / max(mx, 1e-4) * (1.0 - exp(-mx * 0.62)), 1.0 - exp(-c * 0.62), 0.25); return mix(vec3(0.82, 0.93, 1.12) * stab, zapf, hell) + zapf * 0.25 * (1.0 - hell) * smoothstep(0.02, 0.25, max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b))); }
// Leuchtschirm: Regelung, Rauschen, Farbe des Phosphors
vec3 brille(vec2 u, float tot){ float w = 0.0; vec2 q = uB / uRes; w = dot(texture2D(tN, u).rgb, vec3(0.34)) * 0.36; w += dot(texture2D(tN, u + vec2(q.x, 0.0)).rgb + texture2D(tN, u - vec2(q.x, 0.0)).rgb + texture2D(tN, u + vec2(0.0, q.y)).rgb + texture2D(tN, u - vec2(0.0, q.y)).rgb, vec3(0.34)) * 0.16;
  float v = 1.0 - exp(-1.9 * pow(max(0.0, w + uVeil) * uGain, 1.12)); vec2 g = floor(u * uRes / (1.7 * uPr)); float n = h2(g + floor(uT * 24.0) * 17.3), n2 = h2(g + 91.0 + floor(uT * 24.0) * 7.7); v += (n - 0.5) * uNo * (0.35 + sqrt(v)) + step(1.0 - uNo * 0.035, n2) * 0.4 * smoothstep(0.02, 0.25, uNo); return pow(clamp(v * tot, 0.0, 1.0), 1.4) * uPh; }
void main(){ vec2 px = (vU - 0.5) * uRes; vec3 c; float tot = uDead > 1.5 ? 0.0 : 1.0;
  if (uM < 0.5) c = auge(vU);
  else if (uM < 1.5) c = brille(vU, tot);
  else if (uM < 2.5) { float x = vU.x * uRes.x - uW * uRes.x; c = x < 0.0 ? auge(vU) : brille(vU, tot); }
  else { float r = length(px) / (uR * uRes.y), k = 1.0 - smoothstep(0.985, 1.0, r); vec3 e = auge(vU) * smoothstep(1.0, 1.035, r); vec3 b = k > 0.0 ? brille(vU, tot * (uDead > 0.5 ? 0.62 + 0.3 * smoothstep(-0.2, 0.5, px.x / (uR * uRes.y)) : 1.0)) * (1.0 - 0.25 * smoothstep(0.75, 1.0, r)) : vec3(0.0); c = mix(e, b, k); }
  gl_FragColor = vec4(srgb(c), 1.0); }` })); PQ.frustumCulled = false; PSC.add(PQ);
// Überlagerungen: Flugweg, Drähte, Platzgrösse. Sie liegen nach der Nachbearbeitung über dem Bild
const OV = new T.Scene(); const weiss = new T.Color(1, 1, 1), _fc = new T.Color(), dunkelRT = (() => { const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(5, 16, 8), new T.MeshBasicMaterial({ color: new T.Color(0.012, 0.015, 0.022), side: T.BackSide, toneMapped: false, fog: false }))); return pmrem.fromScene(s, 0, 0.1, 50); })();
const cloudK = () => { const h = S.st; if (S.kind !== 'imc' || S.react !== 'norm') return 0; const a = sstep(4720, 5080, h.x) * (1 - sstep(860, 960, h.h)); return a; };
const visNow = () => { if (S.kind === 'imc' && S.react === 'norm') { const h = S.st, k = cloudK(); if (h.h > 860 && h.x > 5000) return lerp(70, 1500, sstep(860, 1000, h.h)); return Math.exp(lerp(Math.log(lerp(7000, 2600, sstep(3000, 4700, h.x))), Math.log(60), k)); } if (S.kind === 'imc') return lerp(7000, 3200, sstep(2600, 4300, S.st.x)); return S.vis; };
const onTop = () => S.kind === 'imc' && S.react === 'norm' && S.st.h > 900;
let dayWas = null, gainS = 20, glareS = 0, NIGHT = { E: 1, gain: 1, glare: 0, no: 0 };
function lichtSync() { const day = S.look === 'day'; if (dayWas !== day) { dayWas = day; S.night = !day; applyTheme(); CU.G.visible = day; NSKY.visible = !day; sky.visible = day; scene.environment = day ? envRT.texture : dunkelRT.texture; LAMPE.visible = !day; BODU.uNacht.value = day ? 0 : 1; if (day) { SUN.set(-0.42, 0.62, 0.55).normalize(); keyL.color.set('#fff0d8'); keyL.intensity = 1.5; hemiL.intensity = 0.5; hemiL.color.set('#d6e6fb'); hemiL.groundColor.set('#7d8468'); } } return day; }
function moonDir(out) { const a = S.az * DEG, e = Math.max(3, S.el) * DEG; return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); }
function pass(nir, rt, L) {
  const n = nir ? 1 : 0, E = L.sum / 100, cab = inCab(), top = onTop();
  BODU.uNir.value = n; NU.uNir.value = n; LU.uNir.value = n; LAUBM.forEach(m => m.color.setScalar(nir ? 4 : 1));
  // Farben des Mondlichts; Sterne geben im nahen Infrarot mehr
  const str = nir ? 2.2 : 1; keyL.color.setRGB(1, 0.97, 0.9); keyL.intensity = L.moon / 100 * 0.95; hemiL.color.setRGB(0.8, 0.9, 1); hemiL.groundColor.setRGB(0.25, 0.26, 0.24); hemiL.intensity = (L.star * str + L.town * 0.6 + L.moon * 0.16) / 100 * 0.9 + 0.00025;
  const lo = landOn() ? 1 : 0; SPOT.intensity = lo * (nir ? 10 : 26); FLUT.intensity = amDach() ? (nir ? 1.6 : 2.4) : S.flut ? (nir ? 7 : 22) : 0; CABL.intensity = cab ? (S.cab ? (nir ? 0.0004 : 0.012) : (nir ? 0.2 : 0.09)) : 0; CABL.color.setRGB(S.cab ? 0.35 : 1, S.cab ? 1 : 0.86, S.cab ? 0.7 : 0.66);
  SCRM.forEach(m => m.color.setScalar(nir ? (S.cab ? 0.0015 : 2.5) : 0.55)); BODU.uGl.value = nir ? 0.75 : 1;
  const st = E * (nir ? 1.3 : 1); _fc.setRGB(0.6, 0.75, 1).multiplyScalar(st * 0.24 + 0.0002); const mist = cloudK(); if (mist > 0.02 && lo) _fc.addScalar(1.6 * mist); if (mist > 0.02) _fc.addScalar(0.02 * mist * (Math.sin(performance.now() / 175) > 0.9 ? 6 : 0.4)); scene.fog.color.copy(_fc); NU.uFogC.value.copy(_fc);
  BANKU.uTint.value.setRGB(0.62, 0.75, 1).multiplyScalar(L.moon / 100 * 0.55 + L.star / 100 * (nir ? 0.35 : 0.5)); void top;
  renderer.setRenderTarget(rt); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, camera);
}
// Beleuchteter Boden im Blickfeld (Flutlicht, Landescheinwerfer) regelt die Brille ebenfalls zurück
const amDach = () => S.st.x < 2600 && S.kind !== 'site';   // über der Stadt beleuchtet dasselbe Licht das Dach des Spitals
function bodenGl(cab) { let g = 0; if (S.flut && !amDach()) { const p = _lp.copy(FLUT.position).sub(camera.position), L = p.length(); g += 0.2 * Math.min(1, Math.pow(55 / L, 2)) * sstep(0.55, 0.9, p.dot(_ld) / L); } if (landOn()) { const p = _lp.copy(SPOT.target.position).sub(SPOT.position), L = p.length(); g += (cab ? 0.35 : 0.2 * Math.min(1, 60 / camera.position.distanceTo(SPOT.position))) * Math.min(1, 14 / L); } return g; }
const _sz = new T.Vector2();
function rtSize() { renderer.getDrawingBufferSize(_sz); for (const r of [RTE, RTN]) if (r.width !== _sz.x || r.height !== _sz.y) r.setSize(_sz.x, _sz.y); PU.uRes.value.copy(_sz); }
// Radius des Brillenkreises (halber Bildwinkel 20°) als Anteil der Bildhöhe
const nvgR = () => Math.tan(20 * DEG) / Math.tan(camera.fov * DEG / 2) / 2;
function renderWorld(now, dt) {
  const day = lichtSync(); if (amDach()) FLUT.position.set(-13, DECK + 9, 12); else FLUT.position.set(SITE.x + TLF[0] - 2, 6.4, SITE.z + TLF[1]); scene.fog.density = 1.73 / Math.max(40, day ? Math.max(20000, S.vis * 3) : visNow()); if (BANK) BANK.visible = S.kind === 'imc' && !onTop() && cloudK() < 0.97;
  if (day) { BODU.uNir.value = 0; LAUBM.forEach(m => m.color.setScalar(1)); BANKU.uTint.value.setRGB(1, 1, 1); BANKU.uSun.value.copy(SUN); SPOT.intensity = FLUT.intensity = CABL.intensity = 0; SCRM.forEach(m => m.color.setScalar(1)); renderer.setRenderTarget(null); renderer.clear(); renderer.render(scene, camera); return; }
  rtSize(); const L = luxNow(), pr = renderer.getPixelRatio(), cab = inCab(); moonDir(SUN); BANKU.uSun.value.copy(SUN); NU.uMd.value.copy(SUN); NU.uPh.value = S.phase; NU.uCl.value = S.cl; NU.uE.value = L.sum / 100; NU.uMoon.value = L.moon / 100; NU.uMist.value = cloudK(); NU.uCp.value.copy(camera.position); if (S.el <= 0 || S.phase < 0.02) NU.uPh.value = 0;
  LU.uFog.value = scene.fog.density; LU.uH.value = _sz.y / (2 * Math.tan(camera.fov * DEG / 2)); LU.uPr.value = pr; LU.uHal.value = (cab ? LU.uH.value : _sz.y / (2 * tanF) * 0.8) * HALO * DEG; LU.uMist.value = clamp(1 - (visNow() - 600) / 4500, 0, 1);
  const gl0 = lampStep(now / 1000); camera.getWorldDirection(_ld); const mo = Math.max(0, _ld.dot(SUN)), glM = L.moon > 0.5 && S.el > 0 ? 0.05 * L.moon / 100 * Math.pow(mo, 40) * 8 : 0; const gl = gl0 + glM + (cab && !S.cab ? 0.09 : 0) + (S.daz && S.ask && S.t > S.ask.t - 3 ? 0.35 : 0) + bodenGl(cab) + (cloudK() > 0.5 ? (landOn() ? 0.5 : 0.01) : 0);
  const g = gainOf(L.sum * 1.3, gl); gainS = dt ? gainS + (g - gainS) * Math.min(1, dt * 3) : g; glareS = gl; LU.uG.value = gainS; NIGHT = { E: L.sum, L, gain: gainS, glare: gl, no: noiseOf(L.sum * (1 + 0), gl) };
  const look = S.look, M = look === 'eye' ? 0 : look === 'split' ? 2 : cab ? 3 : 1, needE = M !== 1, needN = M !== 0; renderer.shadowMap.autoUpdate = true;
  if (needE) { if (M === 2) { RTE.scissorTest = true; RTE.scissor.set(0, 0, Math.ceil(_sz.x * S.wipe) + 6, _sz.y); } else { RTE.scissorTest = false; } pass(false, RTE, L); renderer.shadowMap.autoUpdate = false; }
  if (needN) { const r = nvgR() * _sz.y; if (M === 2) { const x = Math.max(0, Math.floor(_sz.x * S.wipe) - 6); RTN.scissorTest = true; RTN.scissor.set(x, 0, _sz.x - x, _sz.y); } else if (M === 3) { const x = Math.max(0, _sz.x / 2 - r - 4), y = Math.max(0, _sz.y / 2 - r - 4); RTN.scissorTest = true; RTN.scissor.set(x, y, Math.min(_sz.x, 2 * r + 8), Math.min(_sz.y, 2 * r + 8)); } else RTN.scissorTest = false; pass(true, RTN, L); }
  renderer.shadowMap.autoUpdate = true; PU.uM.value = M; PU.uGain.value = gainS; PU.uNo.value = NIGHT.no * (cloudK() > 0.5 ? 1.5 : 1); PU.uPh.value.set(...(S.phos === 'green' ? [0.36, 1, 0.33] : [0.83, 0.96, 1.05])); PU.uW.value = S.wipe; PU.uR.value = nvgR(); PU.uT.value = now / 1000 % 100; PU.uDead.value = S.dead; PU.uPr.value = pr; const amin = camera.fov * 60 / (_sz.y / pr); PU.uB.value = clamp(acuity(L.sum) / 20 / amin * 0.75, 0.5, 5) * pr; PU.uBe.value = clamp(acuityEye(L.sum) / 20 / amin * 0.5, 0.6, 5) * pr; PU.uVeil.value = S.daz && S.ask && S.t > S.ask.t - 3 ? 0.55 : cab && !S.cab ? 0.02 : 0;
  PU.uAd.value = 0.8; renderer.setRenderTarget(null); renderer.clear(); renderer.render(PSC, PCAM);
}
function renderOver() { if (!OV.children.some(c => c.visible)) return; renderer.clearDepth(); renderer.render(OV, camera); }
