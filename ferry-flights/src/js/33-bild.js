// Dejans Boeing 747-8 mit vier einzeln drehenden Triebwerken, Schubpfeile, Gierbogen, Spur auf der Piste, Flugwege des A321neo mit
// Geist-Flugzeug und die Sicherungsstifte am Fahrwerk.
const lin3 = c => new T.Color(c).convertSRGBToLinear();
const jumbo = new T.Group(), jHold = new T.Group(); jumbo.rotation.order = 'YZX'; jumbo.add(jHold); scene.add(jumbo);
const ROOT7 = V(37.4, 5.76, 0), J7 = [];                                         // J7: Triebwerke 1 bis 4, von links nach rechts
let B7 = null;
try {
  B7 = window.makeB7478(T, renderer, { spin: false }); B7.ROOT.position.copy(ROOT7); B7.ROOT.rotation.z = -0.0087; jHold.add(B7.ROOT); B7.poseGear(1);
  B7.ROOT.traverse(o => { if (o.isMesh) o.castShadow = true; });
  for (const E of [...B7.ENG].sort((a, b) => a.no - b.no)) { const bl = []; for (const o of E.SPIN) o.g.traverse(m => { if (m.isMesh && /^(Fan blades|Titanium leading edges of the fan)/.test(m.userData.sub || '')) bl.push(m); }); J7.push({ no: E.no, x: 37.4 - E.x, y: 5.76 + E.y, z: -E.z, spin: E.SPIN, bl, a: 0, w: 0, to: 0 }); }
} catch (e) { console.error('B747-8', e); }
const jPt = (x, y, z) => jumbo.localToWorld(_pt.set(x, y, z)).clone();
let geK = -1, suK = '';
function pose7(o) {                                                               // o: Zustand aus FY (Fahrwerk, Seitenruder, Höhenruder)
  if (!B7) return; const g = Math.round(o.gear * 50) / 50; if (g !== geK) { geK = g; B7.poseGear(g); }
  const A = B7.ANIM, sp = B7.setPivot, el = o.el || 0, br = o.br || 0, k = [o.dr.toFixed(3), el.toFixed(2), br.toFixed(2)].join(); if (k === suK) return; suK = k; const f = 10, q = f / 30;
  A.flaps.forEach(p => { sp(p, -f * (p.aft ? 0.62 : 0.9) * DEG * p.side, V(0.62 * p.cf * q, -0.10 * p.cf * q, 0)); if (p.aft) sp(p.aft, -f * 0.6 * DEG * p.side); });
  A.rud.forEach(p => sp(p, o.dr * 27 * DEG)); A.elev.forEach(p => sp(p, el * DEG * p.side));
}
function spin7(dt) { for (const e of J7) { e.w += (e.to - e.w) * Math.min(1, dt * 1.2); e.a += dt * e.w; for (const s of e.spin) s.g.rotation.x = -(s.spool === 1 ? e.a : e.a * 2.3); } }

/* ---------- Pfeile am Flugzeug: Schub grün, Widerstand des toten Triebwerks rot ---------- */
const CYL = new T.CylinderGeometry(1, 1, 1, 28, 1, true).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), CON = new T.ConeGeometry(1, 1, 36).rotateZ(-Math.PI / 2).translate(0.5, 0, 0);
// Farbe mit Rundung und hellem Rand, am Anfang durchsichtig, Lichtbänder laufen in Pfeilrichtung (uR: Anfang und Ende in m)
const FLOW = { value: 0 }, flowM = (c, a, b) => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uR: { value: new T.Vector2(a || 0, b === undefined ? 1 : b) }, uT: FLOW }, transparent: true, toneMapped: false,
  vertexShader: 'uniform vec2 uR; varying float vA; varying vec3 vN, vE; void main(){ vA = mix(uR.x, uR.y, position.x); vec4 e = modelViewMatrix * vec4(position, 1.0); vE = -e.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * e; }',
  fragmentShader: `uniform vec3 uC; uniform float uT; varying float vA; varying vec3 vN, vE; void main(){ vec3 n = normalize(vN); float f = 1.0 - abs(dot(n, normalize(vE))), l = 0.5 + 0.5 * n.y, b = fract(vA / 7.0 - uT * 0.9), w = smoothstep(0.0, 0.75, b) * (1.0 - smoothstep(0.86, 1.0, b));
  vec3 c = uC * mix(0.72, 1.14, l) + vec3(1.0) * (0.20 * w + 0.34 * f * f); gl_FragColor = vec4(c, mix(0.0, 0.96, smoothstep(0.0, 6.0, vA))); }` });
function pfeil(col, r) {
  const g = new T.Group(), m = flowM(col), mb = flowM(col), a = new T.Mesh(CYL, m), b = new T.Mesh(CON, mb); g.add(a, b); g.visible = false; g.renderOrder = 12;
  g.set = (l, x, y, z, c) => { g.visible = Math.abs(l) > r * 1.2; if (!g.visible) return; const n = Math.abs(l), h = Math.min(r * 5, n * 0.6), k = Math.min(1, n / (r * 6)); g.position.set(x, y, z); g.scale.x = l < 0 ? -1 : 1; a.scale.set(n - h * 0.98, r * k, r * k); b.scale.set(h, r * 2.2 * k, r * 2.2 * k); b.position.x = n - h; m.uniforms.uR.value.set(0, n - h); mb.uniforms.uR.value.set(n - h, n); if (n < 8) { m.uniforms.uR.value.x += 4; mb.uniforms.uR.value.addScalar(4); } if (c) { m.uniforms.uC.value.set(c); mb.uniforms.uC.value.set(c); } }; return g;
}
/* ---------- Heisse Luft hinter den laufenden Triebwerken: zart, nach hinten verwehend ---------- */
const PLG = new T.CylinderGeometry(1, 1, 1, 28, 24, true).rotateZ(-Math.PI / 2).translate(0.5, 0, 0);
function plume(par, r) {
  const u = { uP: { value: 0 }, uT: FLOW, uDark: U.uDark }, m = new T.Mesh(PLG, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    vertexShader: 'varying float vA; varying float vG; varying vec3 vN, vE; void main(){ vA = position.x; vG = atan(position.z, position.y); float k = mix(0.8, 2.1, pow(vA, 0.8)); vec3 q = vec3(position.x, position.yz * k); vec4 e = modelViewMatrix * vec4(q, 1.0); vE = -e.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * e; }',
    fragmentShader: `uniform float uP, uT, uDark; varying float vA, vG; varying vec3 vN, vE; ${NOISE_GLSL}
void main(){ float f = abs(dot(normalize(vN), normalize(vE))), n = fb(vec2(vA * 7.0 - uT * 5.0, sin(vG) * 2.0 + 4.0)); float a = f * f * (1.0 - vA) * (1.0 - vA) * smoothstep(0.0, 0.05, vA) * (0.35 + 0.9 * n) * uP; gl_FragColor = vec4(mix(vec3(0.93, 0.96, 1.0), vec3(1.0, 0.72, 0.46), 0.25 + 0.5 * uDark), a * 0.42); }` }));
  m.renderOrder = 11; m.castShadow = false; m.visible = false; par.add(m); m.set = (p, x, y, z) => { m.visible = p > 0.03; u.uP.value = Math.min(1, p); m.position.set(x, y, z); m.scale.set(-(14 + 26 * p), r, r); }; return m;
}
const PL7 = [0, 1, 2, 3].map(() => plume(jumbo, 1.15)), PL3 = [0, 1].map(() => plume(craft, 0.95));
if (B7) glanz(B7.ROOT); if (A321) glanz(A321.ROOT);
const THR = [0, 1, 2, 3].map(() => { const p = pfeil('#22c55e', 0.55); jumbo.add(p); return p; }), DRG = pfeil(C.red, 0.42); jumbo.add(DRG);
// Gierbogen über dem Flugzeug: rot die Triebwerke, blau Seitenruder und Bugrad
const mkArc = c => { const g = new T.Group(), l = tubes(6), m = new T.Mesh(CON, flowM(c, 8, 12)); l.renderOrder = 24; g.add(l, m); g.visible = false; jumbo.add(g); let k = ''; g.end = V(30, 17, 0);
  g.set = (a, r, y) => { g.visible = Math.abs(a) > 0.05; if (!g.visible) return; const q = [a.toFixed(2), r].join(); if (q === k) return; k = q; const p = []; for (let i = 0; i <= 24; i++) { const u = a * i / 24; p.push(V(Math.cos(u) * r, y, Math.sin(u) * r)); } tubeGeo([{ p, c, a: 0.25, a1: 1 }], l.geometry); m.position.copy(p[24]); g.end.copy(p[24]); m.rotation.y = -(a + Math.sign(a) * Math.PI / 2); m.scale.set(4.6, 1.5, 1.5); }; return g; };
const ARCE = mkArc('#ff5a4a'), ARCR = mkArc('#2f8cff');

/* ---------- Spur auf der Piste (747) und Flugwege (A321neo) ---------- */
const TRK = tubes(4.5), TR0 = tubes(2); TRK.renderOrder = 21; TR0.renderOrder = 20; scene.add(TRK, TR0);
// Linien nicht durch das Flugzeug: rund um HOLE (Mitte des Flugzeugs) blenden sie aus
const HOLE = { value: V(0, 0, 0) }, HOLEG = { value: V(0, 0, 0) }, hole = (m, r) => { const a = m.material; a.uniforms.uHole = HOLE; a.uniforms.uHoleG = HOLEG; a.vertexShader = a.vertexShader.replace('void main(){', 'varying vec3 vWh; void main(){ vWh = (modelMatrix * vec4(position, 1.0)).xyz;'); const e = a.fragmentShader.lastIndexOf('}'); a.fragmentShader = 'varying vec3 vWh; uniform vec3 uHole, uHoleG;\n' + a.fragmentShader.slice(0, e) + ` gl_FragColor.a *= smoothstep(${r.toFixed(1)}, ${(r + 26).toFixed(1)}, min(distance(vWh, uHole), distance(vWh, uHoleG))); }`; };
const zCol = z => Math.abs(z) > 16 ? C.red : Math.abs(z) > 6 ? C.amb : '#19b257';
function drawTrack(tr, t) {
  const L = []; let p = [], c = null, q = null; for (const o of tr) { if (o.t > t) break; if (q && Math.hypot(o.x - q.x, o.h - q.h, o.z - q.z) < 4) continue; const k = o.h > 1 ? '#19b257' : zCol(o.z); const v = V(o.x, o.h + 0.35, o.z); if (k !== c) { if (p.length) { p.push(v); L.push({ p, c }); } p = [v]; c = k; } else p.push(v); q = o; }
  if (p.length > 1) L.push({ p, c }); TRK.visible = L.length > 0; if (L.length) tubeGeo(L, TRK.geometry);
}
const PTH = tubes(4.5), PSTM = tubes(1.4); hole(PTH, 24); hole(TRK, 38); PTH.renderOrder = 21; PSTM.renderOrder = 20; scene.add(PTH, PSTM);
// Zwei Wege: grün Fahrwerk oben, rosa Fahrwerk unten; dazu Lote alle 1000 m
function buildPaths(U, D) {
  const ln = (R, c, a) => { const p = []; let q = null; for (const o of R.tr) { if (o.h < 0.5) continue; if (q && o.x - q.x < 40) continue; q = o; p.push(V(o.x, o.h + 3, 0)); } return { p, c, a }; };
  tubeGeo([ln(U, '#17b35a', 1), ln(D, C.own, 1)], PTH.geometry); const s = []; for (let x = 2000; x <= 9000; x += 1000) { const a = FY.hAtX(U, x), b = FY.hAtX(D, x); if (a > 6) s.push({ p: [V(x, 0.5, 0), V(x, Math.max(a, b) + 3, 0)], c: '#ffffff', a: 0.12, a1: 0.7 }); } tubeGeo(s, PSTM.geometry);
}
const GHOST = new T.Group(); GHOST.rotation.order = 'YZX'; scene.add(GHOST); let ghostOn = false;
function mkGhost() { if (ghostOn || !A321) return; ghostOn = true; const vis = A321.ROOT.parent; A321.pose({ gear: 0, conf: 2 }); const g = bakeStatic(A321.ROOT); const m = new T.MeshLambertMaterial({ color: 0x2fd070, emissive: 0x0b5a2a, transparent: true, opacity: 0.42, depthWrite: false }); g.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } }); GHOST.add(g); setAc(AC0); }
const AC0 = { gear: 1, conf: 2, spo: 0, sx: 0, sy: 0, dr: 0, cL: 0.2, cR: 0.2, cN: 0.15 };

const FILL = new T.DirectionalLight(0xffffff, 0); scene.add(FILL, FILL.target);   // hellt die Unterseite bei Nahaufnahmen auf
/* ---------- Sicherungsstifte mit roten Fahnen am Fahrwerk des A321neo ---------- */
const PINS = new T.Group(); craft.add(PINS); const flagT = cnvT(512, 80, (x, w, h) => { x.fillStyle = '#c8101c'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 40px Inter, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('REMOVE BEFORE FLIGHT', w / 2, h / 2 + 2); }), FLG = [];
const PINP = [['Nose gear pin', 16.9, 1.55, -0.28], ['Left gear pin', 0.34, 1.5, -3.42], ['Right gear pin', 0.34, 1.5, 3.42]];
{ const steel = mS(0xd4d9df, { metalness: 0.8, roughness: 0.25 }), mat = new T.MeshStandardMaterial({ map: flagT, side: T.DoubleSide, roughness: 0.9, color: 0xb4b4b4, envMapIntensity: 0.4 });
  for (const [, x, y, z] of PINP) { const g = new T.Group(); g.position.set(x, y, z); const p = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.42, 12).rotateX(Math.PI / 2), steel), r = new T.Mesh(new T.TorusGeometry(0.06, 0.011, 8, 20), steel), s = z < 0 ? -1 : 1; r.position.z = s * 0.25; p.position.z = s * 0.02; g.add(p, r);
    const f = new T.PlaneGeometry(0.78, 0.115, 24, 1); f.translate(0.39, 0, 0); if (s < 0) { const u = f.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); }   // von beiden Seiten lesbar
    const m = new T.Mesh(f, mat); m.position.z = s * 0.26; m.rotation.z = -Math.PI / 2 + 0.12; m.userData.p0 = f.attributes.position.array.slice(); FLG.push(m); g.add(m); PINS.add(g); } }
function waveFlags(t) { if (!PINS.visible) return; FLG.forEach((m, i) => { const a = m.geometry.attributes.position, b = m.userData.p0; for (let k = 0; k < a.count; k++) a.array[3 * k + 2] = b[3 * k + 2] + Math.sin(b[3 * k] * 9 - t * 4 + i) * 0.05 * b[3 * k]; a.needsUpdate = true; }); }
