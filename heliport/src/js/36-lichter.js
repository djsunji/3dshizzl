// Befeuerung: Leuchtfeuer, Anflugbefeuerung, Pfeil, HAPI, FATO (weiss), TLOF (grün), gelber Kreis. Am Tag sind sie aus, ausser in den Lektionen über Lichter.
const LIG = { field: group(scene), deck: group(scene) }, LSETS = [];
const GLOW = (() => { const k = canvasTex(64, 64), r = k.g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.16, 'rgba(255,255,255,.85)'); r.addColorStop(0.4, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); k.g.fillStyle = r; k.g.fillRect(0, 0, 64, 64); k.t.encoding = T.LinearEncoding; k.t.needsUpdate = true; return k.t; })();
// Lampen mit fester Grösse in Metern, aber nie kleiner als einige Pixel; aCol wird je Bild gesetzt
const LVS = 'attribute vec3 aCol; attribute float aS; attribute float aM; uniform float uH; varying vec3 vC; void main(){ vC = aCol; vec4 m = modelViewMatrix * vec4(position, 1.0); float L = length(m.xyz); gl_PointSize = clamp(aS * uH / max(0.1, -m.z), aM, 110.0); m.xyz *= 1.0 - min(0.5, 1.2 / L + 0.01); gl_Position = projectionMatrix * m; if (aCol.r + aCol.g + aCol.b < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }';
const LFS = 'uniform sampler2D uM; varying vec3 vC; void main(){ float a = texture2D(uM, gl_PointCoord).a; gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.8, 1.0, a) * 0.6) * a, a); }';
const LMAT = new T.ShaderMaterial({ uniforms: { uM: { value: GLOW }, uH: { value: 800 } }, vertexShader: LVS, fragmentShader: LFS, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
const LW = '#fff4dc', LG = '#0dff3c', LY = '#ffc21a', LR = '#ff2818', LCOL = {};
const col3 = c => LCOL[c] || (LCOL[c] = new T.Color(c));
let LPT = null, LL = [], liKey = '', BPOS = V(0, 0, 0), HPOS = V(0, 0, 0);
function liSync() {
  const d = DI, roof = isRoof(), k = [S.heli, S.cls, S.site, S.lay, S.fault, S.gap].join('|'); if (k === liKey) return; liKey = k; const L = LL = [], G = group(null), b = bau(), [px, pz] = padXZ(), y0 = roof ? 0 : 0;
  const lamp = (x, y, z, c, s, art, i, dose) => { L.push({ x, y, z, c, s, art, i: i || 0 }); if (dose !== 0) b.zyl('#cfd4d8', x, y - (dose || 0.18), z, 0.1, dose || 0.18, 8); };
  // TLOF grün: höchstens 5 m Abstand am Boden, 3 m auf dem Dach, Kreis mindestens 14 Lampen
  { const n = nLights(d.tlof, roof ? 3 : 5, 14), r = d.tlof / 2 + 0.45; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; lamp(px + Math.cos(a) * r, 0.24, pz + Math.sin(a) * r, S.fault === 'tlofl' ? LR : LG, 1.6, 'tlof'); } }
  // gelber Kreis als Lichtstreifen
  { const n = 24, r = d.circle / 2 + 0.25; for (let i = 0; i < n; i++) { const a = i / n * TAU; lamp(px + Math.cos(a) * r, 0.1, pz + Math.sin(a) * r, LY, 0.8, 'circle', 0, 0); } }
  // FATO weiss: Kreis höchstens 5 m, mindestens 10; Rechteck höchstens 50 m, mindestens 4 je Seite
  if (!roof) { if (d.lang) { const x0 = -d.fato / 2, x1 = d.len - d.fato / 2, z = d.fato / 2, nx = Math.max(3, Math.ceil(d.len / 50)); for (let i = 0; i <= nx; i++) for (const s of [-1, 1]) lamp(lerp(x0, x1, i / nx), 0.24, s * (z + 0.5), LW, 1, 'fato'); for (const x of [x0 - 0.5, x1 + 0.5]) for (const q of [-1 / 3, 1 / 3]) lamp(x, 0.24, q * z, LW, 1, 'fato'); } else { const n = nLights(d.fato, 5, 10), r = d.fato / 2 + 0.4; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; lamp(Math.cos(a) * r, 0.24, Math.sin(a) * r, LW, 1.6, 'fato'); } } }
  if (S.lay === 'aim') for (let i = 0; i < 6; i++) { const a = (i / 3 + 0.5) * TAU / 2 + 0, h = 9 * Math.sqrt(3) / 2, P = [[h * 2 / 3, 0], [-h / 3, 4.5], [-h / 3, -4.5]], p = P[i >> 1], q = P[((i >> 1) + 1) % 3], u = i % 2 ? 0.5 : 0.06; lamp(lerp(p[0], q[0], u) * 0.92, 0.1, lerp(p[1], q[1], u) * 0.92, LW, 0.8, 'aim', 0, 0); }
  // Anflugpfeil: fünf weisse Lampen in Linie, 1.5 m Abstand
  if (!d.lang) { const [xm] = MKG[S.site].userData.pfeil || [-9, 6]; for (let i = 0; i < 5; i++) lamp(xm + (i - 2) * (roof ? 1.5 : 1.5), 0.08, 0, LW, 0.6, 'align', i, 0); }
  if (!roof) for (const [i, [s, z, f]] of APPL.entries()) { const x = -d.fato / 2 - s; lamp(x, 0.5, z, LW, f ? 1.9 : 1.4, f ? 'flash' : 'appr', (s - 120) / 30, 0.45); }
  // Leuchtfeuer: am Hangar oder auf dem Technikaufbau des Spitals
  if (roof) { BPOS.set(-31.5, 0.65, 0); b.zyl('#dfe3e6', -31.5, -0.2, 0, 0.12, 0.65); } else { BPOS.set(6, 14.6, 103); b.zyl('#dfe3e6', 6, 12.4, 103, 0.12, 2.1); } b.zyl('#f4f4f4', BPOS.x, BPOS.y - 0.25, BPOS.z, 0.28, 0.5); lamp(BPOS.x, BPOS.y, BPOS.z, '#ffffff', 5, 'beacon', 0, 0);
  // HAPI: ein Gerät links neben dem Platz
  HPOS.set(roof ? -11.6 : -d.hw * 0.4, roof ? 0.45 : 0.62, roof ? -11.6 : -d.hw - 4); if (S.lay !== 'x') { b.box('#e8721c', HPOS.x, HPOS.y - 0.28, HPOS.z, 0.9, 0.5, 0.55); b.box('#20262c', HPOS.x - 0.46, HPOS.y - 0.16, HPOS.z, 0.03, 0.26, 0.36); for (const s of [-1, 1]) b.zyl('#8a939b', HPOS.x + s * 0.3, 0, HPOS.z, 0.05, HPOS.y - 0.25, 8); lamp(HPOS.x - 0.55, HPOS.y, HPOS.z, LG, 1.6, 'hapi', 0, 0); }
  for (const g of [LIG.field, LIG.deck]) for (const c of g.children.slice()) { g.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  b.fertig(G); const n = L.length, P = new Float32Array(n * 3), Z = new Float32Array(n); L.forEach((l, i) => { P.set([l.x, l.y, l.z], i * 3); Z[i] = l.s; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aCol', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aS', new T.BufferAttribute(Z, 1)); g.setAttribute('aM', new T.BufferAttribute(new Float32Array(n).fill(12), 1));
  LPT = new T.Points(g, LMAT); LPT.frustumCulled = false; LPT.raycast = () => {}; LPT.renderOrder = 6; G.add(LPT); LIG[S.site].add(G);
}
// Winkel, unter dem der Hubschrauber (oder im Pilotenbild die Kamera) das HAPI sieht
function hapiE() { const h = S.st, u = Math.hypot(h.x - HPOS.x, h.z - HPOS.z); return Math.atan2(h.h + 1.6 - HPOS.y, Math.max(1, u)) / DEG; }
const gpSet = () => S.gp || GP[S.cat];
const hapiNow = () => hapi(S.kind === 'app' && S.st.r > 70 ? hapiE() : gpSet(), gpSet());
function liStep(t) {
  LIG.field.visible = S.site === 'field'; LIG.deck.visible = S.site === 'deck'; const an = S.night || has('lights'), A = LPT.geometry.attributes.aCol, only = S.lit, day = S.night ? 1 : 0.8, M = LPT.geometry.attributes.aM, pr = renderer.getPixelRatio();
  LL.forEach((l, i) => { let on = an ? 1 : 0; if (l.art === 'beacon') on = an && beacon(t) ? 1 : 0; else if (l.art === 'hapi') { const h = hapiNow(); on = S.night || has('hapi') || an ? (h[0].length === 2 ? (t * 2) % 1 < 0.5 ? 1 : 0 : 1) : 0; l.c = h[0].includes('g') ? LG : LR; } else if (l.art === 'flash') { const u = (t % 1) * 5; on = an && Math.floor(u) === 3 - l.i ? 1 : an ? 0.0 : 0; } const da = !only || l.art === only || (only === 'appr' && l.art === 'flash') || (only === 'tlof' && l.art === 'circle'); if (!da) on *= 0.16; M.setX(i, (only && da ? (l.art === 'beacon' ? 60 : l.art === 'circle' ? 14 : l.art === 'appr' || l.art === 'flash' ? 30 : 22) : l.art === 'beacon' || l.art === 'hapi' ? 20 : 9) * pr); const c = col3(l.c); A.setXYZ(i, c.r * on * day, c.g * on * day, c.b * on * day); }); A.needsUpdate = M.needsUpdate = true; LMAT.uniforms.uH.value = 1 / PX.k * renderer.getPixelRatio();
}
/* ---------- Sektoren des HAPI als Fächer in der Anflugebene (Breite ×1, Winkel massstäblich) ---------- */
const HFAN = group(scene); let hfKey = '';
function hfSync() {
  HFAN.visible = has('hapi') && S.view !== 'pilot'; const k = [HPOS.x, HPOS.z, gpSet(), S.site].join('|'); if (!HFAN.visible || k === hfKey) return; hfKey = k; for (const c of HFAN.children.slice()) { HFAN.remove(c); c.geometry.dispose(); }
  const g = gpSet(), R = 950, pt = a => [HPOS.x - Math.cos(a * DEG) * R, HPOS.y + Math.sin(a * DEG) * R, HPOS.z], E = [[g + HAPI.on / 2, g + 2.6, LG, 0.2], [g - HAPI.on / 2, g + HAPI.on / 2, LG, 0.62], [g - HAPI.on / 2 - HAPI.low, g - HAPI.on / 2, LR, 0.66], [Math.max(0.3, g - 2.6), g - HAPI.on / 2 - HAPI.low, LR, 0.2]];
  for (const [a, b, c, al] of E) { const m = new T.Mesh(geoOf([HPOS.x, HPOS.y, HPOS.z, ...pt(a), ...pt(b)], null, [0, 1, 2]), new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: al, side: T.DoubleSide, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = 4; m.raycast = () => {}; HFAN.add(m); }
}
/* ---------- Flugweg ---------- */
const WEG = tubes(3.2); WEG.renderOrder = 5; scene.add(WEG); let wegKey = '';
function wegSync() { WEG.visible = has('path') && S.view !== 'pilot' && ['app', 'dep', 'taxi'].includes(S.kind); if (!WEG.visible || wegKey === FL_KEY) return; wegKey = FL_KEY; const P = []; for (let i = 0; i < FL.n; i += 8) { const p = V(FL.x[i], FL.h[i] + 1.5, FL.z[i]); if (!P.length || p.distanceTo(P[P.length - 1]) > 0.6) P.push(p); } tubeGeo([{ p: P, c: '#ffffff', a: 0.95 }], WEG.geometry); }
