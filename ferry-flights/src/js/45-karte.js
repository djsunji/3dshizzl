// Karte: Europa mit echtem Relief, Strecken nach Hause mit Höhenprofil, Erlaubnis der Staaten, Reichweite. Eigene Szene, 1 Einheit = 27 km;
// Gelände und Flughöhe sind gleich gestreckt (rund 8-fach), damit Abstände zu den Bergen stimmen. Bild: relief.webp aus werkzeug/relief.py.
const MS = new T.Scene(), UK = 27, HK = 0.30, X3 = x => x / UK, Z3 = n => -n / UK, MW = 2 * FY.XW / UK, MH = 2 * FY.NW / UK, YF = fl => fl * 100 * FT / 1000 * HK, yFt = f => f * FT / 1000 * HK;
const mHemi = new T.HemisphereLight(0xffffff, 0x8a93a0, 1.0), mSun = new T.DirectionalLight(0xffffff, 1.7); mSun.position.set(-60, 120, -50); MS.add(mHemi, mSun);
const TL = new T.TextureLoader(), mTex = (u, w) => { const t = TL.load(u, x => { if (w) { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * x.image.height / x.image.width); c.getContext('2d').drawImage(x.image, 0, 0, c.width, c.height); x.image = c; x.needsUpdate = true; } dirty = true; }, undefined, () => console.warn('Bild fehlt', u)); t.anisotropy = 8; return t; };
const coarse = matchMedia('(pointer: coarse)').matches, PLW = coarse ? 2048 : 3072, PLH = Math.round(PLW * FY.NW / FY.XW), inkC = document.createElement('canvas'); inkC.width = PLW; inkC.height = PLH; const inkT = new T.CanvasTexture(inkC); inkT.premultiplyAlpha = true; inkT.anisotropy = 8;
const MU = { uCol: { value: null }, uH: { value: mTex('../free-route-airspace/karte-hoehe.webp') }, uInk: { value: inkT }, uDark: { value: 0 }, uHaze: { value: new T.Color() }, uT: FLOW };
// Am Telefon kleiner, um Speicher zu sparen
MU.uCol.value = mTex('relief.webp', coarse ? 2560 : 0);
const plate = new T.Mesh(new T.PlaneGeometry(MW, MH, coarse ? 300 : 520, coarse ? 238 : 412).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: MU, toneMapped: false,
transparent: true,
  vertexShader: `uniform sampler2D uH; varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 q = position; q.y = r * r * 4.8 * ${HK.toFixed(2)}; vW = q; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uCol, uH, uInk; uniform float uDark, uT; uniform vec3 uHaze; varying vec2 vUv; varying vec3 vW; ${NOISE_GLSL}
void main(){ vec3 c = texture2D(uCol, vUv).rgb; vec3 V = cameraPosition - vW; float dist = length(V), px = max(length(dFdx(vW.xz)), length(dFdy(vW.xz))), w = smoothstep(0.35, 0.65, texture2D(uH, vUv).g); V /= dist;
  // aus der Nähe: feine Felder und Wälder, damit das Bild nicht verschwimmt
  float nr = 1.0 - smoothstep(0.02, 0.09, px); c *= 1.0 + nr * (1.0 - w) * (0.42 * (fb(vW.xz * 7.0) - 0.5) + 0.22 * (vn(vW.xz * 31.0) - 0.5));
  // Meer: kleine Wellen, Himmel und Sonne spiegeln
  vec2 rn = (vec2(vn(vW.xz * 9.0 + uT * 0.35), vn(vW.xz * 9.0 + 17.0 - uT * 0.3)) - 0.5) * 0.16 * (1.0 - smoothstep(0.02, 0.2, px)) + (vec2(vn(vW.xz * 1.1 + uT * 0.05), vn(vW.xz * 1.1 + 5.0)) - 0.5) * 0.06; vec3 n = normalize(vec3(rn.x, 1.0, rn.y)), r = reflect(-V, n);
  float fr = 0.03 + 0.6 * pow(1.0 - max(dot(V, n), 0.0), 4.0), gl = pow(max(dot(r, normalize(vec3(-0.35, 0.72, -0.60))), 0.0), 38.0); c = mix(c, mix(c, uHaze, fr) + vec3(1.0, 0.93, 0.8) * gl * 0.26 * (1.0 - 0.7 * uDark), w);
  c = mix(c, c * vec3(0.42, 0.48, 0.62), uDark); vec4 k = texture2D(uInk, vUv); c = c * (1.0 - k.a) + k.rgb;
  c = mix(c, uHaze, smoothstep(30.0, 190.0, dist) * 0.42 * (1.0 - smoothstep(0.1, 0.75, V.y))); vec2 e = min(vUv, 1.0 - vUv) * vec2(${MW.toFixed(1)}, ${MH.toFixed(1)}); float al = smoothstep(0.0, 13.0, e.x) * smoothstep(0.0, 13.0, e.y); gl_FragColor = vec4(c, al); }` }));
plate.renderOrder = -5; MS.add(plate);
// Himmel hinter der Karte: ruhiger Verlauf über das ganze Bild
const BGU = { uA: { value: new T.Color() }, uB: { value: new T.Color() } }, mSky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: BGU, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = vec4(position.xy, 1.0, 1.0); }', fragmentShader: 'uniform vec3 uA, uB; varying float vY; void main(){ gl_FragColor = vec4(mix(uB, uA, smoothstep(0.1, 1.15, vY)), 1.0); }' })); mSky.frustumCulled = false; mSky.renderOrder = -10; MS.add(mSky);
themeHooks.push(d => { MU.uDark.value = d ? 1 : 0; MU.uHaze.value.set(d ? '#22314e' : '#cfdfee'); BGU.uA.value.set(d ? '#050b1a' : '#86b7e6'); BGU.uB.value.set(d ? '#1a2947' : '#dfeaf4'); MS.environment = scene.environment; mSun.intensity = d ? 1.1 : 1.9; mHemi.intensity = d ? 0.6 : 0.8; });

/* ---------- Farben der Staaten ---------- */
// Zustand je Staat: ok gleiche Regeln (EASA-System), ask Erlaubnis fehlt, yes erteilt, no verweigert
const REFUSE = 'RS';
const stOf = k => FY.EASA(k) ? 'ok' : S.perm === 2 && k === REFUSE ? 'no' : S.perm ? 'yes' : 'ask', STC = { ok: '#2f9e5b', yes: '#2f9e5b', ask: '#f0a020', no: '#e0364b' };
let inkK = '';
function drawInk(R) {
  const d = isDark(), P = S.show === 'perm', key = [P, d, S.perm, P ? R.states.join() : ''].join(); if (key === inkK) return; inkK = key; const g = inkC.getContext('2d'), u = PLW / 2048, px = x => (x / FY.XW + 1) / 2 * PLW, py = n => (1 - n / FY.NW) / 2 * PLH; g.clearRect(0, 0, PLW, PLH); g.lineJoin = 'round';
  const path = k => { g.beginPath(); FY.RING[k].forEach(r => { r.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1]))); g.closePath(); }); };
  if (P) for (const k of R.states) { path(k); g.globalAlpha = 0.55; g.fillStyle = STC[stOf(k)]; g.fill('evenodd'); g.globalAlpha = 1; }
  for (const k in FY.RING) { path(k); g.globalAlpha = P ? 0.85 : 0.5; g.strokeStyle = d ? '#c9d8ee' : '#ffffff'; g.lineWidth = (P ? 1.8 : 1.15) * u; g.stroke(); g.globalAlpha = 1; } inkT.needsUpdate = true;
}

/* ---------- Strecke, Wand bis zum Boden, Kreise, Plätze ---------- */
const RL = tubes(5), RL2 = tubes(2.6), RNG = tubes(4), LANE = tubes(3); [RL, RL2, RNG, LANE].forEach((m, i) => { m.renderOrder = 10 + i; MS.add(m); });
const WALL = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false, toneMapped: false })); WALL.frustumCulled = false; WALL.renderOrder = 9; MS.add(WALL);
const mapPt = (R, d, fl, up) => { const p = FY.ptAt(R, d); return V(X3(p.q[0]), YF(fl) + (up || 0), Z3(p.q[1])); };
const MJ = {}; const mjob = (k, f) => MJ[k] || (MJ[k] = f());
const mapRun = () => { const st = S.show === 'story', from = st ? 'X' : S.from, R = FY.route(from, S.way), O = FY.route(from, S.way === 'd' ? 'a' : 'd'), ac = st ? 'down' : S.ac, tp = mjob(from + S.way + ac, () => FY.trip(ac, R)); return { R, O, tp, ac }; };
// Ausfallstelle: rund 90 NM vor dem höchsten Hindernis
const failAt = (R, tp) => { let b = tp.P[0], x = 0; for (let i = 0; i < R.P.length; i++) if (R.P[i].d > R.nm * 0.35 && R.P[i].d < R.nm - 40 && R.P[i].top > x) { x = R.P[i].top; b = R.P[i]; } return Math.max(R.nm * 0.2, b.d - 170); };
const flAt = (M, d) => S.out && M.xf !== undefined ? FY.drift(M.tp, M.R, M.xf, d) : FY.lvl(M.R, M.tp.c.fl, d);
const hitAt = (M, d) => { const i = M.R.P.findIndex(p => p.d >= d), q = M.tp.P[i < 0 ? M.tp.P.length - 1 : i]; return d > 30 && d < M.R.nm - 30 && (q.low && (!S.out || d > M.xf + 60) || (!!S.out && d > M.xf && flAt(M, d) * 100 < q.clr && flAt(M, d) < FY.lvl(M.R, M.tp.c.fl, d) - 1)); };
let mapK = '';
function buildMap(M) {
  const { R, O } = M, st = S.show === 'story', k = [R.from, R.k, M.ac, S.out, S.show].join(); if (k === mapK) return; mapK = k; const N = 220, L = [], cok = '#ffffff'; let p = [], c = null;
  const col = d => S.out && hitAt(M, d) ? C.red : S.out && d > M.xf ? C.amb : st ? '#ffcf3f' : '#ff4f9a', pos = [], cl2 = [], ix = [], q = new T.Color();
  for (let i = 0; i <= N; i++) { const d = R.nm * i / N, v = mapPt(R, d, flAt(M, d), 0.05), k2 = col(d); if (k2 !== c) { if (p.length) { p.push(v); L.push({ p, c }); } p = [v]; c = k2; } else p.push(v); q.set(k2 === '#ff4f9a' ? '#ff8fc0' : k2).convertSRGBToLinear(); pos.push(v.x, v.y, v.z, v.x, 0.02, v.z); cl2.push(q.r, q.g, q.b, 0.9, q.r, q.g, q.b, 0.12); if (i) { const a = (i - 1) * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  L.push({ p, c }); tubeGeo(L, RL.geometry); WALL.geometry.dispose(); WALL.geometry = new T.BufferGeometry(); WALL.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); WALL.geometry.setAttribute('color', new T.Float32BufferAttribute(cl2, 4)); WALL.geometry.setIndex(ix); WALL.visible = S.show !== 'perm' && S.show !== 'range';
  const o = []; for (let i = 0; i <= 120; i++) o.push(mapPt(O, O.nm * i / 120, FY.lvl(O, M.tp.c.fl, O.nm * i / 120), 0.05)); tubeGeo([{ p: o, c: st ? '#ffffff' : '#3b4a60', a: 0.85, dash: 60 }], RL2.geometry); RL.visible = RL2.visible = S.show !== 'range';
}
const HOMEG = [];
const ring3 = (a, nm, c) => { const L = []; let p = []; for (const g of [...FY.ring(a, nm, 240), FY.ring(a, nm, 240)[0]]) { const q = FY.proj(g[0], g[1]); if (Math.abs(q[0]) < FY.XW - 250 && Math.abs(q[1]) < FY.NW - 250) p.push(V(X3(q[0]), 0.9, Z3(q[1]))); else { if (p.length > 1) L.push({ p, c }); p = []; } } if (p.length > 1) L.push({ p, c }); return L; };
// Reichweite mit gleich viel Treibstoff: 6 t, bei 61 t Startmasse
const RF = 6, RNGE = ['up', 'down'].map(k => { const c = FY.best(k, 61); return { k, c, nm: RF * 1000 / (c.nm * 1.04) }; }); let rngK = '';
function buildRings() { RNG.visible = S.show === 'range'; if (!RNG.visible || rngK === S.from) return; rngK = S.from; const g = FY.AP[S.from].g; tubeGeo([...ring3(g, RNGE[0].nm, '#17b35a'), ...ring3(g, RNGE[1].nm, C.own)], RNG.geometry); }
const PINM = new T.Group(); MS.add(PINM); const APD = {};
for (const k in FY.AP) { const q = FY.proj(...FY.AP[k].g), m = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.12, 24), new T.MeshBasicMaterial({ color: lin3(k === 'ZRH' ? '#e0364b' : '#0b2350'), toneMapped: false })), r = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.08, 24), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })), y = yFt(FY.top(q[0], q[1])) * 0.5 + 0.1; m.position.set(X3(q[0]), y + 0.04, Z3(q[1])); r.position.set(X3(q[0]), y, Z3(q[1])); PINM.add(m, r); APD[k] = { m, r, p: V(X3(q[0]), y + 0.3, Z3(q[1])) }; }
const mapAps = () => S.show === 'story' ? ['CHQ', 'HAJ', 'ZAG', 'VIE'] : [S.from, 'ZRH'];

/* ---------- Flugzeug auf der Karte: das echte Modell, stark vergrössert ---------- */
const MJET = new T.Group(); MJET.rotation.order = 'YZX'; MS.add(MJET);
const MSYM = new T.Mesh((() => { const s = new T.Shape(); [[2.1, 0], [1.6, 0.22], [0.5, 0.24], [-0.5, 1.9], [-0.95, 1.9], [-0.35, 0.22], [-1.5, 0.16], [-1.95, 0.75], [-2.25, 0.75], [-2.0, 0], [-2.25, -0.75], [-1.95, -0.75], [-1.5, -0.16], [-0.35, -0.22], [-0.95, -1.9], [-0.5, -1.9], [0.5, -0.24], [1.6, -0.22]].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0], p[1])); return new T.ShapeGeometry(s).rotateX(-Math.PI / 2); })(), new T.MeshBasicMaterial({ color: lin3('#ffcf3f'), side: T.DoubleSide, toneMapped: false })); MSYM.renderOrder = 30; MSYM.material.depthTest = false; MSYM.scale.setScalar(1.5); MJET.add(MSYM);
// Weicher Schatten des Flugzeugs auf der Karte
const MSHD = new T.Mesh(new T.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, opacity: 0.45, toneMapped: false, map: cnvT(256, 256, (x, w) => { const k = w / 8; x.translate(-w, 0); x.shadowColor = '#04101f'; x.shadowBlur = 9; x.shadowOffsetX = w; x.beginPath(); [[2.1, 0], [1.6, 0.22], [0.5, 0.24], [-0.7, 1.9], [-1.0, 1.9], [-0.35, 0.22], [-1.5, 0.16], [-1.95, 0.75], [-2.25, 0.75], [-2.0, 0], [-2.25, -0.75], [-1.95, -0.75], [-1.5, -0.16], [-0.35, -0.22], [-1.0, -1.9], [-0.7, -1.9], [0.5, -0.24], [1.6, -0.22]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo']((p[0] + 4) * k, (p[1] + 4) * k)); x.fill(); }) })); MSHD.renderOrder = 8; MS.add(MSHD);
let onMap = '';
// Die Modelle stehen nur einmal im Speicher: für die Karte ziehen sie um, am Flugplatz kommen sie zurück
function stageJets(w) {
  if (onMap === w) return; onMap = w; if (A321) { const m = w === 'a'; (m ? MJET : body).add(A321.ROOT); A321.ROOT.scale.setScalar(1); A321.ROOT.position.set(-(A321.OX - 21.97), 0, 0); if (m) { A321.ROOT.scale.setScalar(0.13); A321.ROOT.position.multiplyScalar(0.13); A321.ROOT.position.y = -0.4; } }
  if (B7) { const m = w === 'b'; (m ? MJET : jHold).add(B7.ROOT); const k = m ? 0.085 : 1; B7.ROOT.scale.setScalar(k); B7.ROOT.position.copy(ROOT7).multiplyScalar(k); if (m) B7.ROOT.position.y = 0; }
  MSYM.visible = w === 's';
}
