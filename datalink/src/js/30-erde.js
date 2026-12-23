// Die Erde mit der Strecke Zürich – New York (Bilder aus ../navigationsglobus und ../gnss, Shader nach adsb/), Funkstationen, Zentralen,
// Satelliten, dem Weg jeder Nachricht und der Abdeckung der vier Funkwege.
const gv = (u, h) => V(u[0], u[1], u[2]).multiplyScalar(RG + (h || 0)), ALTH = 0.75;   // Flughöhe im Bild überhöht
const sunO = V(...uv(14, -30)), MAXC = 20;
const earthU = { tDay: { value: null }, tWater: { value: null }, uSun: { value: sunO }, uReady: { value: 0 }, uCov: { value: 0 }, uN: { value: 0 }, uC: { value: 0 }, uP: { value: [...Array(MAXC)].map(() => V(0, 1, 0)) }, uK: { value: new T.Color('#35c8ff') } };
const earth = mesh(new T.SphereGeometry(RG, 192, 96), new T.ShaderMaterial({ uniforms: earthU,
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(position); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDay; uniform sampler2D tWater; uniform vec3 uSun; uniform float uReady; uniform float uCov; uniform int uN; uniform float uC; uniform vec3 uP[${MAXC}]; uniform vec3 uK; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){ vec3 N = normalize(vN), W = normalize(cameraPosition - vW), L = normalize(uSun); float ndl = dot(N, L), day = smoothstep(-0.1, 0.2, ndl);
  vec3 c = mix(vec3(0.16, 0.27, 0.45), texture2D(tDay, vUv).rgb, uReady) * (0.12 + 1.1 * max(ndl, 0.0)); float w = texture2D(tWater, vUv).r * uReady; vec3 H = normalize(L + W); c += vec3(1.0, 0.93, 0.8) * (pow(max(dot(N, H), 0.0), 260.0) * 0.1 + pow(max(dot(N, H), 0.0), 20.0) * 0.035) * w * day;
  if (uCov > 0.5 && uCov < 1.5) { float m = -1.0; for (int i = 0; i < ${MAXC}; i++) { if (i >= uN) break; m = max(m, dot(N, uP[i])); } float px = fwidth(m) * 1.6 + 1e-7, in_ = smoothstep(uC - px, uC + px, m), ed = smoothstep(px * 2.0, 0.0, abs(m - uC)); vec3 bad = vec3(1.0, 0.27, 0.34); float st = step(0.62, fract((gl_FragCoord.x + gl_FragCoord.y) / 13.0));
    c = mix(c, mix(bad, uK, in_), mix(0.10 + 0.2 * st, 0.34, in_)); c = mix(c, vec3(1.0), ed * 0.8); }
  if (uCov > 1.5) { float la = degrees(asin(N.y)), lo = degrees(atan(-N.z, N.x)); float nat = step(-52.0, lo) * step(lo, -12.0) * step(27.0, la) * step(la, 80.0) * (1.0 - step(la, 44.0) * step(lo, -40.0)), eu = step(-10.0, lo) * step(lo, 30.0) * step(35.5, la) * step(la, 70.0); c = mix(c, vec3(1.0, 0.82, 0.25), nat * 0.38); c = mix(c, vec3(0.2, 0.78, 1.0), eu * 0.38); }
  float f = pow(1.0 - max(dot(N, W), 0.0), 2.4); gl_FragColor = vec4(mix(c, vec3(0.36, 0.6, 1.0), f * 0.6 * smoothstep(-0.25, 0.35, ndl)), 1.0); }`, extensions: { derivatives: true } }), OCE);
{ const L = new T.TextureLoader(); L.load('../navigationsglobus/earth.webp', t => { t.anisotropy = 8; earthU.tDay.value = t; earthU.uReady.value = 1; dirty = true; }); L.load('../gnss/earth-water.webp', t => { earthU.tWater.value = t; dirty = true; }); }
mesh(new T.SphereGeometry(RG * 1.07, 96, 48), new T.ShaderMaterial({ uniforms: { uSun: { value: sunO } }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(position); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uSun; varying vec3 vN; varying vec3 vW; void main(){ float d = -dot(normalize(vN), normalize(cameraPosition - vW)), a = pow(smoothstep(0.0, 0.4, d), 2.4); gl_FragColor = vec4(vec3(0.31, 0.56, 0.91) * a * (0.12 + 0.95 * smoothstep(-0.35, 0.45, dot(normalize(vN), normalize(uSun)))), 1.0); }' }), OCE);
{ const sp = mesh(new T.SphereGeometry(1, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: 'varying vec3 vD; float h(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); } void main(){ vec3 d = normalize(vD), g = floor(d * 260.0); float r = h(g), s = step(0.9976, r) * smoothstep(0.5, 0.1, length(fract(d * 260.0) - 0.5)); gl_FragColor = vec4(vec3(0.012, 0.02, 0.045) + vec3(0.8, 0.86, 1.0) * s * (0.4 + 0.6 * h(g + 3.0)), 1.0); }' }), OCE); sp.frustumCulled = false; sp.renderOrder = -10; }

/* ---------- Strecke und Grenzen der Zentralen ---------- */
const UCOL = { LSAZ: '#9fd6ff', LFEE: '#ffffff', EGTT: '#9fd6ff', EISN: '#ffffff', EGGX: '#ffd23f', CZQX: '#ffe9a0', CZQM: '#ffffff', KUSA: '#9fd6ff' };
const RLINE = tubes(2.4), RBAR = tubes(2.6), RPAST = tubes(4); [RLINE, RBAR, RPAST].forEach((m, i) => { m.renderOrder = 5 + i; OCE.add(m); });
tubeGeo(UNITS.map(q => ({ p: [...Array(41)].map((_, i) => gv(oDir(q.a + (q.b - q.a) * i / 40), ALTH)), c: UCOL[q.id], a: 0.8 })), RLINE.geometry);
tubeGeo(UNITS.slice(1).map(q => ({ p: seg(gv(oDir(q.a, -75), ALTH), gv(oDir(q.a, 75), ALTH), 6), c: '#ffffff', a: 0.75 })), RBAR.geometry);
/* ---------- Bodenstationen, Zentralen, Rechner ---------- */
const mG = c => new T.MeshStandardMaterial({ color: new T.Color(c), roughness: 0.6, metalness: 0, emissive: new T.Color(c), emissiveIntensity: 0.12 });
const SITE = {};   // Name → { g, p, h }; Grösse nach Bildschirm
function site(k, u, px, make) { const g = group(OCE), n = V(...u); make(g); g.position.copy(n).multiplyScalar(RG); g.quaternion.setFromUnitVectors(V(0, 1, 0), n); SITE[k] = { g, u, px, p: g.position }; return SITE[k]; }
const mast = c => g => { const m = mG(c), w = mG('#eef2f7'); for (const a of [0, 1, 2]) { const q = a / 3 * TAU; mesh(new T.CylinderGeometry(0.025, 0.05, 1.05, 6), w, g, [Math.cos(q) * 0.13, 0.5, Math.sin(q) * 0.13], [-Math.sin(q) * 0.22, 0, Math.cos(q) * 0.22]); } for (const y of [0.3, 0.6, 0.9]) mesh(new T.TorusGeometry(0.2 - y * 0.14, 0.018, 6, 20), w, g, [0, y, 0], [Math.PI / 2, 0, 0]); mesh(new T.CylinderGeometry(0.03, 0.03, 0.55, 8), m, g, [0, 1.3, 0]); mesh(new T.CylinderGeometry(0.26, 0.3, 0.05, 24), m, g, [0, 0.03, 0]); };
const haus = c => g => { const m = mG('#cfd6de'), d = mG('#33465f'), k = new T.MeshBasicMaterial({ color: c }); mesh(new T.BoxGeometry(1.1, 0.42, 0.75), m, g, [0, 0.21, 0]); mesh(new T.BoxGeometry(1.12, 0.12, 0.77), d, g, [0, 0.24, 0]); mesh(new T.BoxGeometry(0.62, 0.3, 0.5), m, g, [-0.12, 0.57, 0]); mesh(new T.BoxGeometry(0.64, 0.09, 0.52), d, g, [-0.12, 0.6, 0]); mesh(new T.CylinderGeometry(0.02, 0.02, 0.45, 6), m, g, [0.36, 0.62, 0]); mesh(new T.SphereGeometry(0.06, 12, 8), k, g, [0.36, 0.87, 0]); mesh(new T.CylinderGeometry(0.85, 0.9, 0.05, 32), k, g, [0, 0.02, 0]); };
const schuessel = c => g => { const m = mG('#eef2f7'); mesh(new T.CylinderGeometry(0.09, 0.16, 0.4, 12), m, g, [0, 0.2, 0]); const s = new T.Mesh(new T.SphereGeometry(0.62, 28, 10, 0, TAU, 0, 0.95), new T.MeshStandardMaterial({ color: 0xf2f5f9, side: T.DoubleSide, roughness: 0.4 })); s.position.set(0.35, 1.05, 0); s.rotation.set(0, 0, Math.PI - 0.6); g.add(s); mesh(new T.CylinderGeometry(0.02, 0.02, 0.5, 6), mG(c), g, [0.12, 0.85, 0], [0, 0, 0.6]); mesh(new T.CylinderGeometry(0.4, 0.45, 0.05, 28), mG(c), g, [0, 0.02, 0]); };
const kasten = c => g => { for (const z of [-0.3, 0, 0.3]) { mesh(new T.BoxGeometry(0.5, 0.95, 0.26), mG('#33465f'), g, [0, 0.48, z]); for (const y of [0.25, 0.45, 0.65, 0.85]) mesh(new T.BoxGeometry(0.02, 0.05, 0.18), mG(c), g, [0.26, y, z]); } mesh(new T.CylinderGeometry(0.62, 0.66, 0.05, 32), mG(c), g, [0, 0.02, 0]); };
for (const g of VGS) site('v:' + g.n, g.u, 17, mast(COL.dn)); for (const g of HGS) site('h:' + g.n, g.u, 22, mast('#c79bff'));
for (const q of UNITS) site('u:' + q.id, q.u, 26, haus(COL.up)); site('ges:geo', GES.geo.u, 24, schuessel('#ffd23f')); site('ges:iri', GES.iri.u, 24, schuessel('#ffd23f')); site('hub:FANS', HUB.FANS.u, 22, kasten('#7be08a')); site('hub:ATN', HUB.ATN.u, 22, kasten('#7be08a')); site('ops', uv(46.2, 7.4), 24, haus(COL.aoc));
/* ---------- Satelliten ---------- */
const satG = (() => { const b = new T.BoxGeometry(0.62, 0.36, 0.36).toNonIndexed(), p = [0.9, -0.9].map(z => new T.BoxGeometry(0.34, 0.03, 1.1).toNonIndexed().translate(0, 0, z)), pos = [], nor = [], col = []; [[b, '#e8c56a'], [p[0], '#3d6fd0'], [p[1], '#3d6fd0']].forEach(([g, c]) => { const k = new T.Color(c); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(k.r, k.g, k.b); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g; })();
const satM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2, emissive: new T.Color('#33405a') });
const IRI = new T.InstancedMesh(satG, satM, SATN); IRI.frustumCulled = false; OCE.add(IRI); const iriP = (i, t) => V(...satU(i, t)).multiplyScalar(RG + SATH / 100);
const GEOM = GEOU.map(u => { const m = mesh(satG, satM, OCE); m.position.set(...u).multiplyScalar(RG * GEOR); m.lookAt(0, 0, 0); m.rotateX(-Math.PI / 2); return m; });
const GRING = tubes(1.2); OCE.add(GRING); tubeGeo([{ p: [...Array(121)].map((_, i) => V(...uv(0, i * 3)).multiplyScalar(RG * GEOR)), c: '#ffd23f', a: 0.35, dash: 180 }], GRING.geometry);

/* ---------- Flugzeug: leichte Fassung der A321neo (aus 32-flugzeug.js) ---------- */
const OAC = group(OCE); OAC.matrixAutoUpdate = false; const _mx = new T.Matrix4(), _sx = new T.Matrix4();
const acU = () => oDir(nmOf(se), se.off), acP = () => gv(acU(), ALTH);
function putAc() {
  const n = nmOf(se), u = V(...acU()), f = V(...oDir(n + 3, se.off)).sub(V(...oDir(n - 3, se.off))); f.addScaledVector(u, -f.dot(u)).normalize(); const r = f.clone().cross(u), p = u.clone().multiplyScalar(RG + ALTH), px = (S.view === 'near' ? 150 : S.view === 'earth' ? 62 : 92) * (phone() ? 0.75 : 1), s = clamp(camera.position.distanceTo(p) * PX.k * px / 44.5, 0.0001, 5);
  _mx.makeBasis(f, u, r); _sx.makeScale(s, s, s); _mx.multiply(_sx).setPosition(p); OAC.matrix.copy(_mx); OAC.matrixWorldNeedsUpdate = true; OAC.userData = { p, u, s };
}
/* ---------- Wege der Nachrichten ---------- */
const PGLOW = (() => { const c = canvasTex(64, 64), g = c.g, r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.28, 'rgba(255,255,255,.95)'); r.addColorStop(0.42, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c.t; })();
const PK = [...Array(6)].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: PGLOW, transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = 20; s.visible = false; OCE.add(s); return s; });
const PWAY = tubes(3.2); PWAY.renderOrder = 12; OCE.add(PWAY);
const surf = (a, b) => { const A = V(...a), B = V(...b), w = Math.acos(clamp(A.dot(B), -1, 1)), n = Math.max(4, Math.ceil(w * 40)); return [...Array(n + 1)].map((_, i) => { const t = i / n, q = w < 1e-4 ? A.clone() : A.clone().multiplyScalar(Math.sin((1 - t) * w) / Math.sin(w)).addScaledVector(B, Math.sin(t * w) / Math.sin(w)); return q.multiplyScalar(RG + 0.25 + Math.sin(t * Math.PI) * Math.min(4, w * 9)); }); };
const endU = m => m.net === 'AOC' ? SITE.ops.u : unitOf(m.unit).u, hubK = m => m.net === 'ATN' ? 'ATN' : 'FANS';
function hopP(m, h) { const u = m.acu || (m.acu = oDir(Math.min(O.nm, se.nm0 + se.kt * m.t0 / 3600), se.off)); return h === 'ac' ? { p: gv(u, ALTH) } : h === 'gs' ? { p: gv(m.gs.u, 0.35), u: m.gs.u } : h === 'sat' ? { p: m.med === 'geo' ? GEOM[m.si].position.clone() : iriP(m.si, m.t0) } : h === 'ges' ? { p: gv(GES[m.med].u, 0.35), u: GES[m.med].u } : h === 'hub' ? { p: gv(HUB[hubK(m)].u, 0.35), u: HUB[hubK(m)].u } : { p: gv(endU(m), 0.35), u: endU(m) }; }
// Streckenzug je Abschnitt, einmal je Nachricht
function legs(m) { if (m.legs) return m.legs; const H = m.hops.map(h => hopP(m, h)); return (m.legs = H.slice(1).map((b, i) => H[i].u && b.u ? surf(H[i].u, b.u) : seg(H[i].p, b.p, 8))); }
const onWay = m => m.stat === 'fail' || !m.hops || S.sesO !== se ? -1 : clamp((se.t - m.t0) / Math.max(0.1, m.lat), 0, 9), LINGER = () => 1.6 * S.rate;
const packs = () => se.M.filter(m => m.hops && m.lat && se.t - m.t0 < m.lat + LINGER());
let pwK = '', PKM = null;
function stepPacks() {
  const L = packs(), k = L.map(m => m.id).join() + '|' + S.view; if (k !== pwK) { pwK = k; const Q = []; for (const m of L) legs(m).forEach(p => Q.push({ p, c: colOf(m), a: 0.85 })); tubeGeo(Q, PWAY.geometry); } PWAY.visible = L.length > 0; PKM = null;
  PK.forEach((s, i) => { const m = L[L.length - 1 - i]; s.visible = false; if (!m) return; const x = (se.t - m.t0) / m.lat; if (x > 1) return; let j = 0; while (j < m.at.length - 2 && x > m.at[j + 1]) j++; const f = clamp((x - m.at[j]) / Math.max(1e-6, m.at[j + 1] - m.at[j]), 0, 1), P = legs(m)[j], y = f * (P.length - 1), a = Math.min(P.length - 2, Math.floor(y)); s.position.copy(P[a]).lerp(P[a + 1], y - a); s.material.color.set(colOf(m)); s.scale.setScalar(camera.position.distanceTo(s.position) * PX.k * 34); s.visible = true; if (!PKM) PKM = { m, p: s.position }; });
}
/* ---------- Abdeckung ---------- */
let covK = '';
function setCov() {
  const c = S.cov; earthU.uCov.value = !c ? 0 : c === 'rule' ? 2 : 1; if (!c || c === 'rule') { covK = c; return; } if (covK === c && c !== 'iri') return; covK = c;
  const P = c === 'vhf' ? VGS.map(g => g.u) : c === 'geo' ? GEOU : c === 'hf' ? HGS.map(g => g.u) : null, U = earthU.uP.value; let L = P;
  if (c === 'iri') { const v = camera.position.clone().normalize(), a = [v.x, v.y, v.z]; L = [...Array(SATN)].map((_, i) => satU(i, se.t)).sort((x, y) => dot3(y, a) - dot3(x, a)).slice(0, MAXC); }
  L.slice(0, MAXC).forEach((u, i) => U[i].set(...u)); earthU.uN.value = Math.min(MAXC, L.length); earthU.uK.value.set(MED[c].c);
  earthU.uC.value = c === 'vhf' ? Math.cos(horizonNm(100, 35000) * NMK / RE) : c === 'hf' ? Math.cos(2700 * NMK / RE) : c === 'iri' ? Math.cos(SATC) : (() => { const e = 5 * DEG; return Math.cos(Math.PI / 2 - e - Math.asin(Math.cos(e) / GEOR)); })();
}
const front = p => { const n = p.clone().normalize(), d = camera.position.clone().sub(p).normalize(); return n.dot(d) > 0.05; };
const LINKL = tubes(1.8); LINKL.renderOrder = 9; OCE.add(LINKL); let lkK = '';
function stepErde() {
  putAc(); setCov(); const L = linksAt(nmOf(se), se.off, se.fl * 100, se.t), ph = phone() ? 0.8 : 1, act = pickMed(se, se.act ? netOf(se.act) : 'FANS'); se.lk = L; se.pm = act;
  const far = S.view === 'earth' || S.view === 'pole', med = new Set(packs().map(m => m.med)); if (act) med.add(act.k);
  for (const k in SITE) { const s = SITE[k], h = k[0] === 'h' && k[1] === ':', on = h ? S.cov === 'hf' || med.has('hf') && act && act.k === 'hf' && act.x.g.n === k.slice(2) : k === 'ges:geo' ? S.sat3 !== 'iri' : k === 'ges:iri' ? se.eq.sat === 'iri' || S.cov === 'iri' : k === 'ops' ? !!se.aoc : k.startsWith('u:') ? !S.cov || k.slice(2) === se.act : k === 'hub:ATN' || k === 'hub:FANS' ? !S.cov || S.cov === 'hf' : k.startsWith('v:') ? S.cov !== 'geo' && S.cov !== 'iri' && S.cov !== 'hf' : true; s.g.visible = on; if (on) s.g.scale.setScalar(clamp(camera.position.distanceTo(s.p) * PX.k * s.px * ph * (far && k[0] !== 'h' ? 0.75 : 1) / 1.2, 0.01, 12)); }
  const showI = S.cov === 'iri' || se.eq.sat === 'iri' && (S.view === 'earth' || med.has('iri')); IRI.visible = showI; if (showI) { const m = new T.Matrix4(), q = new T.Quaternion(), s = V(1, 1, 1), b = L.iri; for (let i = 0; i < SATN; i++) { const p = iriP(i, se.t); q.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()); s.setScalar(clamp(camera.position.distanceTo(p) * PX.k * (b && b.i === i ? 30 : 16) * ph / 2.9, 0.05, 9)); m.compose(p, q, s); IRI.setMatrixAt(i, m); } IRI.instanceMatrix.needsUpdate = true; }
  const showG = S.cov === 'geo' || se.eq.sat === 'geo' && S.view === 'earth'; GRING.visible = showG; GEOM.forEach(m => { m.visible = showG || med.has('geo'); m.scale.setScalar(clamp(camera.position.distanceTo(m.position) * PX.k * 40 * ph / 2.9, 0.1, 30)); });
  // dünne Linie: Weg, den die nächste Nachricht nähme
  const k = act ? act.k + (act.x.g ? act.x.g.n : act.x.i) + Math.round(nmOf(se) * 2) : ''; if (k !== lkK) { lkK = k; if (act) { const b = act.x.g ? gv(act.x.g.u, 0.3) : act.k === 'geo' ? GEOM[act.x.i].position : iriP(act.x.i, se.t); tubeGeo([{ p: seg(acP(), b, 8), c: MED[act.k].c, a: 0.75, dash: act.k === 'geo' ? 160 : 14 }], LINKL.geometry); } } LINKL.visible = !!act;
  stepPacks();
}
