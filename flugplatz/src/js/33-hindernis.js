// Das verschiebbare Hindernis: Kran, Gebäude, Mast, Windrad oder Lastwagen in echter Grösse. Was über der tiefsten Fläche liegt, wird
// rot; ein Strich in fester Breite zeigt es auch von weitem. Tippen auf den Boden setzt es um (nur im Reiter «Obstacles»).
const OBG = group(scene), OBM = {}, LIM = { value: 1e5 };
const obM = (c, o) => { const m = mStd(c, Object.assign({ roughness: 0.65, envMapIntensity: 0.3 }, o)); m.onBeforeCompile = sh => { sh.uniforms.uLim = LIM; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWy;').replace('#include <project_vertex>', '#include <project_vertex>\n  vWy = (modelMatrix * vec4(transformed, 1.0)).y;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWy; uniform float uLim;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  if (vWy > uLim) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.92, 0.08, 0.14), 0.78);'); }; m.customProgramCacheKey = () => 'hindernis'; return m; };
const OMt = { red: obM('#d63a34'), white: obM('#eceff1'), steel: obM('#e0a92c'), wall: obM('#c8ccd0'), glass: obM('#3e566b', { roughness: 0.15, metalness: 0.4 }), dark: obM('#3a424c'), cab: obM('#2563a8') };
// Formen mit Einheitshöhe 1 (y) und Breiten in m
const beam = (g, m, a, b, w) => { const d = b.clone().sub(a), q = mesh(new T.BoxGeometry(w, d.length(), w), m, g); q.position.copy(a).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return q; };
const FORM = {
  crane(g, h) { const w = 1.1, jib = clamp(h * 0.75, 12, 55), back = jib * 0.3, y1 = h * 0.86; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) beam(g, OMt.steel, V(a * w, 0, b * w), V(a * w, y1, b * w), 0.32); const n = Math.max(4, Math.round(y1 / 3.2)); for (let i = 0; i < n; i++) { const p = y1 * i / n, q = y1 * (i + 1) / n, s = i % 2 ? 1 : -1; for (const e of [-1, 1]) { beam(g, OMt.steel, V(-s * w, p, e * w), V(s * w, q, e * w), 0.18); beam(g, OMt.steel, V(e * w, p, -s * w), V(e * w, q, s * w), 0.18); } }
    beam(g, OMt.steel, V(0, y1, 0), V(0, h, 0), 0.9); for (const e of [-0.8, 0.8]) beam(g, OMt.steel, V(e, y1, -back), V(e, y1, jib), 0.35); beam(g, OMt.steel, V(0, y1 + 1.6, -back), V(0, y1 + 1.6, jib), 0.35); for (let i = 0; i < 16; i++) { const z = -back + (jib + back) * i / 16, z2 = -back + (jib + back) * (i + 1) / 16; beam(g, OMt.steel, V(0.8, y1, z), V(0, y1 + 1.6, (z + z2) / 2), 0.16); beam(g, OMt.steel, V(-0.8, y1, z2), V(0, y1 + 1.6, (z + z2) / 2), 0.16); }
    beam(g, OMt.dark, V(0, h, 0), V(0, y1 + 1.6, jib * 0.7), 0.14); beam(g, OMt.dark, V(0, h, 0), V(0, y1 + 1.6, -back), 0.14); mesh(new T.BoxGeometry(2.4, 2.6, 3), OMt.wall, g, [0, y1 - 1.6, -back + 2]); mesh(new T.BoxGeometry(1.8, 2, 2), OMt.glass, g, [1.8, y1 - 0.6, 1]); beam(g, OMt.dark, V(0, y1, jib * 0.6), V(0, y1 * 0.45, jib * 0.6), 0.12); },
  building(g, h) { mesh(new T.BoxGeometry(34, h, 22), OMt.wall, g, [0, h / 2, 0]); const n = Math.max(1, Math.floor(h / 3.4)); for (let i = 0; i < n; i++) mesh(new T.BoxGeometry(34.3, 1.7, 22.3), OMt.glass, g, [0, (i + 0.55) * h / n, 0]); mesh(new T.BoxGeometry(8, 0.4, 6), OMt.dark, g, [6, h + 0.2 - 0.4, 0]); },
  mast(g, h) { for (let i = 0; i < 7; i++) mesh(new T.CylinderGeometry(0.9, 0.9, h / 7, 8), i % 2 ? OMt.white : OMt.red, g, [0, h * (i + 0.5) / 7, 0]); for (const a of [0, 2.09, 4.19]) for (const u of [0.55, 0.92]) beam(g, OMt.dark, V(0, h * u, 0), V(Math.cos(a) * h * 0.4, 0, Math.sin(a) * h * 0.4), 0.12); },
  turbine(g, h) { const r = h * 0.42, y = h - r; mesh(new T.CylinderGeometry(1.4, 2.6, y, 18), OMt.white, g, [0, y / 2, 0]); mesh(new T.BoxGeometry(3.4, 3.4, 9), OMt.white, g, [0, y, 1]); const ro = group(g, [0, y, -4.6]); mesh(new T.SphereGeometry(1.9, 14, 10), OMt.white, ro); for (let i = 0; i < 3; i++) { const b = group(ro); b.rotation.z = i / 3 * TAU; const s = new T.Shape(); s.moveTo(-1.1, 0); s.quadraticCurveTo(-2.4, r * 0.2, -0.5, r); s.lineTo(0.3, r); s.quadraticCurveTo(1.2, r * 0.3, 1.1, 0); mesh(new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }), OMt.white, b); } OBM.rotor = ro; },
  lorry(g, h) { mesh(new T.BoxGeometry(2.5, h - 1.1, 9.4), OMt.white, g, [0, 1.1 + (h - 1.1) / 2, 1.6]); mesh(new T.BoxGeometry(2.45, Math.min(2.6, h - 1), 2.3), OMt.cab, g, [0, 1 + Math.min(2.6, h - 1) / 2 - 0.2, -4.6]); mesh(new T.BoxGeometry(2.2, 0.9, 0.05), OMt.glass, g, [0, 2.3, -5.77]); mesh(new T.BoxGeometry(2, 0.4, 11.4), OMt.dark, g, [0, 0.95, 0.4]); for (const z of [-4.4, 2.6, 4.2, 5.4]) for (const e of [-1, 1]) mesh(new T.CylinderGeometry(0.5, 0.5, 0.35, 16), OMt.dark, g, [e * 1.08, 0.5, z], [0, 0, Math.PI / 2]); },
};
const OLN = tubes(4, { depthTest: false }), ORG = tubes(2.4, { depthTest: false }); OLN.renderOrder = 11; ORG.renderOrder = 10; scene.add(OLN, ORG);
// Hindernisfeuer
const LAMP = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: '#ff2a2a', size: 9, sizeAttenuation: false, transparent: true, depthWrite: false, depthTest: false, map: (() => { const K = canvasTex(32, 32), q = K.g.createRadialGradient(16, 16, 1, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(0.35, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); K.g.fillStyle = q; K.g.fillRect(0, 0, 32, 32); K.t.needsUpdate = true; return K.t; })() })); LAMP.renderOrder = 12; LAMP.frustumCulled = false; scene.add(LAMP);
let obKey = '', obLast = '', A = null;                      // A: letzte Beurteilung
function obst() {
  const o = S.ob; OBG.visible = OLN.visible = ORG.visible = LAMP.visible = !!o; if (!o) { A = null; return; }
  const gh = gM(o.x, o.z), c = cfg(), ks = [o.k, o.h].join('|');
  if (ks !== obKey) { obKey = ks; while (OBG.children.length) { const q = OBG.children.pop(); q.traverse(m => m.geometry && m.geometry.dispose()); } OBM.rotor = null; const g = new T.Group(); FORM[o.k](g, o.h); OBG.add(g); }
  const kk = [ks, o.x, o.z, EX.k, surfK, S.resa, S.show].join('|'); if (kk === obLast) return; obLast = kk;
  A = assess(o, c, gh); const x = o.x / 1000, z = o.z / 1000, y0 = mY(gh), y1 = mY(A.top), yl = A.g ? mY(Math.max(gh, A.g.h)) : 1e5;
  OBG.position.set(x, y0, z); OBG.scale.set(0.001, 0.001 * EX.k, 0.001); if (o.k === 'lorry') OBG.rotation.y = 0; LIM.value = A.g && A.pen > 0 && S.show.length ? yl : 1e5;
  const L = [{ p: [V(x, y0, z), V(x, Math.min(y1, yl), z)], c: '#22c55e' }]; if (y1 > yl) L.push({ p: [V(x, yl, z), V(x, y1, z)], c: '#e0364b' }); tubeGeo(L, OLN.geometry);
  // Ring auf der massgebenden Fläche
  if (A.g) { const r = EX.k > 1.5 ? 0.13 : 0.03, P = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; P.push(V(x + Math.cos(a) * r, yl, z + Math.sin(a) * r)); } tubeGeo([{ p: P, c: '#ffffff', closed: true }, ...(yl > y1 ? [{ p: [V(x, y1, z), V(x, yl, z)], c: '#ffffff', a: 0.8, dash: 7 }] : [])], ORG.geometry); } else tubeGeo([], ORG.geometry);
  const lp = [], n = o.h < 45 ? 1 : Math.max(2, Math.ceil(o.h / (o.h < 150 ? 52 : 105)) + 1); for (let i = 1; i <= n; i++) lp.push(x, mY(gh + o.h * (o.k === 'turbine' ? 0.6 : 1) * i / n), z); LAMP.geometry.dispose(); LAMP.geometry = new T.BufferGeometry(); LAMP.geometry.setAttribute('position', new T.Float32BufferAttribute(lp, 3));
}
function lampStep(now) {
  if (!S.ob) return; const h = S.ob.h, hi = h >= 150; LAMP.visible = S.night || hi; const med = h >= 45 && !hi, fl = hi || med ? (now % 1500 < 220 ? 1 : 0.12) : 1; LAMP.material.color.set(hi ? '#ffffff' : '#ff2a2a'); LAMP.material.opacity = fl * (S.night ? 1 : 0.85); LAMP.material.size = (hi ? 15 : 11) * (S.view === 'obst' ? (S.night ? 1.7 : 1) : 0.8) * renderer.getPixelRatio();
  // Strich nur, wenn das Hindernis selbst klein im Bild ist
  const d = camera.position.distanceTo(OBG.position); OLN.visible = d > 1.2; ORG.visible = !!A && !!A.g && S.show.length > 0;
}
function setOb(p) { S.ob = Object.assign({}, S.ob || { k: S.obK, x: 3000, z: 0, h: OBK[S.obK].h }, p); S.ob.h = clamp(S.ob.h, 2, OBK[S.ob.k].max); obLast = ''; changed(); }
// Antippen: Strahl gegen das Gelände
const _rc = new T.Raycaster(); let _dn = null;
cv.addEventListener('pointerdown', e => { _dn = e.isPrimary ? [e.clientX, e.clientY] : null; });
cv.addEventListener('pointerup', e => {
  if (!_dn || Math.hypot(e.clientX - _dn[0], e.clientY - _dn[1]) > 6 || $('[data-panel=obst]').hidden) return;
  const b = cv.getBoundingClientRect(); _rc.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, camera);
  const o = _rc.ray.origin, d = _rc.ray.direction; let t = 0, hit = null; for (let i = 0; i < 4000 && t < 60; i++) { const p = o.clone().addScaledVector(d, t), g = p.y - hW(p.x, p.z); if (g < 0.002) { hit = p; break; } t += Math.max(0.002, g * 0.5); }
  if (hit) { setOb({ x: clamp(Math.round(hit.x * 100) * 10, -17500, 17500), z: clamp(Math.round(hit.z * 100) * 10, -8000, 8000) }); S.hud = 'obst'; syncUi(); }
});
