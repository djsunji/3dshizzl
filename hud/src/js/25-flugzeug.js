// Boeing 787-9 (Dejans Modell aus b787-9/src): Aussenmodell in der Szene, Cockpit mit Combiner und Projektor in einer eigenen Szene in Metern.
// Cockpitachsen (ROOT der 787): x nach vorn, y nach oben, z nach rechts; Nase bei x = 0. Der Captain sitzt links (z < 0).

/* ---------- Spiegelungen: einfacher Himmel mit hellem Horizont ---------- */
let ENVT = null;
function makeEnv787() {
  const es = new T.Scene(), g = new T.SphereGeometry(40, 32, 16), p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 40, k = Math.max(0, h); const c = h > 0 ? [0.62 - 0.3 * k, 0.7 - 0.26 * k, 0.8 - 0.12 * k] : [0.3 + 0.2 * (1 + h * 4 > 0 ? 1 + h * 4 : 0), 0.32 + 0.2 * (1 + h * 4 > 0 ? 1 + h * 4 : 0), 0.3 + 0.2 * (1 + h * 4 > 0 ? 1 + h * 4 : 0)]; col.set(c, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })));
  const pm = new T.PMREMGenerator(renderer); ENVT = pm.fromScene(es, 0.03).texture; pm.dispose();
}
makeEnv787();

/* ---------- Nebel und Infrarot auch für die Flugzeuge ---------- */
const patched = new Set();
function patchFog(m) {
  if (!m || patched.has(m) || !m.isMeshStandardMaterial) return; patched.add(m);
  m.onBeforeCompile = sh => {
    share(sh.uniforms, ...ALL_U);
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vWf;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvWf = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', ATMO_GL + '\nvarying vec3 vWf;\nvoid main() {').replace('#include <dithering_fragment>', `#include <dithering_fragment>
      if (uMode > 0.5) gl_FragColor.rgb = vec3(0.86 + 0.14 * dot(gl_FragColor.rgb, vec3(0.33)));
      gl_FragColor.rgb = fogged(gl_FragColor.rgb, vWf);`);
  };
  m.customProgramCacheKey = () => 'nebel787'; m.needsUpdate = true;
}
const AC = window.makeB7879(T, renderer, { srgb: false, low: LOWGPU, spin: true });
const CK = AC.CK, MW = V(-AC.GEARX.main, AC.gnd(AC.GEARX.main), 0);   // Aufstandspunkt der Haupträder
const EYE = V(-CK.eyeX, CK.eyeY, -CK.eyeZ);                          // Augenpunkt des Captains (design eye position)
const own = new T.Group(); own.rotation.order = 'YZX'; own.scale.setScalar(0.001); scene.add(own);
{
  // Landestellung: Klappen 30, Vorflügel aus, Fahrwerk aus
  const A = { slat: 27, flap: 30 }, { ANIM, setPivot, W, clamp: c, sstep } = AC;
  ANIM.slats.forEach(p => { const k = A.slat / 27, ch = W.ch(Math.abs(p.A.z)); setPivot(p, A.slat * DEG * p.side, V(-0.065 * ch * k, -0.03 * ch * k, 0)); });
  ANIM.kru.forEach(p => setPivot(p, -2.1 * p.side));
  ANIM.flaps.forEach(p => setPivot(p, -A.flap * DEG * p.side, V(0.55 * p.cf, -0.08 * p.cf, 0)));
  ANIM.flaperon.forEach(p => setPivot(p, -12 * DEG * p.side)); ANIM.ail.forEach(p => setPivot(p, -4.5 * DEG * p.side)); ANIM.spoil.forEach(p => setPivot(p, -6 * DEG * p.side));
}
AC.poseGear(1);
own.add(AC.ROOT);

/* ---------- Cockpit: eigene Szene in Metern, wird über die Aussenwelt gezeichnet ---------- */
const cabScene = new T.Scene(); cabScene.environment = ENVT;
const cabCam = new T.PerspectiveCamera(46, 1, 0.03, 60); cabCam.rotation.order = 'YXZ';
const cabHemi = new T.HemisphereLight(0xf2f6ff, 0x6a6660, 0.75), cabSun = new T.DirectionalLight(0xfff4e4, 0.5); cabSun.position.set(4, 6, -3); cabScene.add(cabHemi, cabSun);
const cab = new T.Group(); cab.rotation.y = Math.PI; cabScene.add(cab);   // innen: Quellachsen der 787 (x nach hinten, z nach links)
const OVERHEAD = [], TILLER = [], PFDP = V(0, 0, 0);
{
  const own2 = new Map(), cl2 = m => { if (Array.isArray(m)) return m.map(cl2); if (!own2.has(m)) { const c = m.clone(); own2.set(m, c); } return own2.get(m); };
  const rumpf = AC.byId.rumpf.g.clone();
  const del = []; rumpf.traverse(o => { if (o.isMesh) { const s = o.userData.sub || ''; if (/nose section|Inside of the skin|Cockpit window frames/.test(s)) { o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.max.x > 20) del.push(o); else o.material = cl2(o.material); } else del.push(o); } });
  del.forEach(o => o.parent && o.parent.remove(o)); cab.add(rumpf);
  const ck = AC.byId.cockpit.g; cab.add(ck);
  ck.traverse(o => { if (o.isMesh && /Overhead panel/.test(o.userData.sub || '')) OVERHEAD.push(o); if (o.isMesh && /tiller/.test(o.userData.sub || '')) TILLER.push(o); });
  cab.updateMatrixWorld(true); ck.traverse(o => { if (o.isMesh && /^Display PFD left/.test(o.userData.sub || '')) new T.Box3().setFromObject(o).getCenter(PFDP); });
}
scene.environment = ENVT;
AC.ROOT.traverse(o => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(patchFog); } });
// Flugzeug auf der Piste (für «Runway not clear»): Kopie der 787, quer auf der Piste beim Rollen
const other = own.clone(true); other.visible = false; scene.add(other); [own, other].forEach(g => g.traverse(o => { if (o.isMesh && !o.renderOrder) o.renderOrder = 4; }));

/* ---------- Combiner, Projektor, Haltearm ---------- */
const cm = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c), roughness: 0.55, metalness: 0.25 }, o));
const HUDG = new T.Group(); cabScene.add(HUDG);
const DIR = (az, el) => V(Math.cos(el * DEG) * Math.cos(az * DEG), Math.sin(el * DEG), Math.cos(el * DEG) * Math.sin(az * DEG));   // Flugzeugachsen, Grad ab Längsachse
const COMB = { c: EYE.clone().addScaledVector(DIR(0, HZ.OPT.cy), HZ.OPT.dist), w: 0.25, h: 0.2 };
const APER = V(EYE.x - 0.03, EYE.y + 0.235, EYE.z);                                              // Austritt des Projektors über dem Kopf
{
  const toE = EYE.clone().sub(COMB.c).normalize(), toP = APER.clone().sub(COMB.c).normalize();
  COMB.n = toE.clone().add(toP).normalize(); COMB.r = V(0, 0, 1); COMB.u = COMB.r.clone().cross(COMB.n).normalize(); if (COMB.u.y < 0) COMB.u.negate();
}
// Schnitt eines Strahls (von a in Richtung d) mit der Combinerebene
function onComb(a, d) { const t = COMB.c.clone().sub(a).dot(COMB.n) / d.dot(COMB.n); return a.clone().addScaledVector(d, t); }
const combU = { tEvs: { value: null }, tSvs: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uVis: { value: 0 }, uTr: { value: 0.8 }, uBr: { value: 1 } };
const roundRect = (w, h, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
const combM = new T.Group(); combM.position.copy(COMB.c); combM.matrixAutoUpdate = true;
{
  const m = new T.Matrix4().makeBasis(COMB.r, COMB.u, COMB.r.clone().cross(COMB.u)); combM.quaternion.setFromRotationMatrix(m); HUDG.add(combM);
  const glass = new T.Mesh(new T.ShapeGeometry(roundRect(COMB.w, COMB.h, 0.022), 8), new T.ShaderMaterial({ uniforms: combU, transparent: true, depthWrite: false, side: T.DoubleSide,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.SrcAlphaFactor,
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tEvs; uniform sampler2D tSvs; uniform vec2 uRes; uniform float uVis; uniform float uTr; uniform float uBr;
    void main(){ vec3 c = vec3(0.004, 0.016, 0.012);
      vec2 q = gl_FragCoord.xy / uRes; float g = 0.0;
      if (uVis > 0.5 && (uVis < 1.5 || uVis > 2.5)) g = 1.0 - exp(-max(texture2D(tEvs, q).g - 0.275, 0.0) * 11.0);
      if (uVis > 1.5) { vec3 e = uVis > 2.5 ? texture2D(tSvs, q).rgb : texture2D(tEvs, q).rgb; float h = clamp((e.r + e.g) * 0.55 - e.b * 0.4 - 0.12, 0.0, 1.0) * 0.68; g = uVis > 2.5 ? max(g, h * 0.7) : h; }
      c += vec3(0.16, 1.0, 0.36) * g * uBr;
      gl_FragColor = vec4(c, uTr * (uVis > 0.5 ? 0.72 : 1.0)); }` }));
  glass.renderOrder = 60; combM.add(glass); COMB.glass = glass;
  // Rahmen und Arm
  const o = roundRect(COMB.w + 0.008, COMB.h + 0.008, 0.026); o.holes.push(new T.Path(roundRect(COMB.w, COMB.h, 0.022).getPoints(8)));
  const fr = new T.Mesh(new T.ExtrudeGeometry(o, { depth: 0.006, bevelEnabled: false, curveSegments: 8 }), cm('#1d2126')); fr.position.z = -0.003; combM.add(fr);
  const top = COMB.c.clone().addScaledVector(COMB.u, COMB.h / 2), bar = (a, b, r) => { const d = b.clone().sub(a), me = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 10), cm('#2a2f36')); me.position.copy(a).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); HUDG.add(me); return me; };
  const mount = V(top.x - 0.09, APER.y + 0.05, EYE.z);
  bar(top.clone().add(V(0, 0, -0.06)), mount.clone().add(V(0, 0, -0.06)), 0.006); bar(top.clone().add(V(0, 0, 0.06)), mount.clone().add(V(0, 0, 0.06)), 0.006);
  const hub = new T.Mesh(new T.CylinderGeometry(0.013, 0.013, 0.16, 14), cm('#3a4048')); hub.rotation.x = Math.PI / 2; hub.position.copy(mount); HUDG.add(hub);
  // Projektor (Overhead Unit): Gehäuse mit Linse
  const ax = COMB.c.clone().sub(APER).normalize(), P = new T.Group(); P.position.copy(APER); P.quaternion.setFromUnitVectors(V(1, 0, 0), ax); HUDG.add(P);
  const add = (g, m, x, y, z) => { const me = new T.Mesh(g, m); me.position.set(x, y, z); P.add(me); return me; };
  const lens = new T.CylinderGeometry(0.052, 0.052, 0.012, 28); lens.rotateZ(Math.PI / 2);
  const tubeG = new T.CylinderGeometry(0.058, 0.064, 0.1, 28, 1, false); tubeG.rotateZ(Math.PI / 2);
  add(tubeG, cm('#24282e'), -0.052, 0, 0); add(lens, new T.MeshPhysicalMaterial({ color: new T.Color('#7fb8a0'), roughness: 0.05, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.75 }), 0.001, 0, 0);
  const bx = new T.Mesh(new T.BoxGeometry(0.2, 0.1, 0.17), cm('#343a42')); bx.position.copy(APER).add(V(-0.17, 0.055, 0)); HUDG.add(bx);
}
// Zweites HUD beim First Officer (nur Glas und Rahmen)
{ const c2 = combM.clone(); c2.position.z = -COMB.c.z; c2.children[0].material = new T.MeshPhysicalMaterial({ color: 0xbfd8cc, transparent: true, opacity: 0.1, roughness: 0.05, depthWrite: false, side: T.DoubleSide }); HUDG.add(c2); }

/* ---------- Anzeigen im Instrumentenbrett ---------- */
const PFDC = document.createElement('canvas'); PFDC.width = 740; PFDC.height = 540;
const NDC = document.createElement('canvas'); NDC.width = 740; NDC.height = 540;
const ENGC = document.createElement('canvas'); ENGC.width = 512; ENGC.height = 374;
const pfdT = new T.CanvasTexture(PFDC), ndT = new T.CanvasTexture(NDC), engT = new T.CanvasTexture(ENGC); [pfdT, ndT, engT].forEach(t => { t.anisotropy = 8; t.minFilter = T.LinearMipmapLinearFilter; });
const pfdU = { tP: { value: pfdT }, tS: { value: null }, uS: { value: 0 } };
const pfdMat = new T.ShaderMaterial({ uniforms: pfdU, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tP; uniform sampler2D tS; uniform float uS; varying vec2 vU; void main(){ vec4 p = texture2D(tP, vU); vec3 b = uS > 0.5 ? texture2D(tS, vU).rgb : vec3(0.0); gl_FragColor = vec4(mix(b, p.rgb, p.a), 1.0); }' });
const flat = t => new T.MeshBasicMaterial({ map: t });
cab.traverse(o => { if (!o.isMesh) return; const s = o.userData.sub || ''; if (/^Display PFD/.test(s)) o.material = pfdMat; else if (/^Display ND/.test(s)) o.material = flat(ndT); else if (/^Display EICAS/.test(s)) o.material = flat(engT); });

/* ---------- Lage des Flugzeugs aus dem Zustand ---------- */
const _off = V(0, 0, 0), _q = new T.Quaternion();
function placeOwn(s) {
  own.rotation.set(s.phi * DEG, Math.PI / 2 - (R14.qfu + s.psi) * DEG, s.th * DEG);
  const w = posOf(s.d, s.y, s.h); _off.copy(MW).multiplyScalar(-0.001).applyEuler(own.rotation); own.position.copy(w).add(_off);
  own.updateMatrixWorld(true);
  if (placeOwn.g !== Math.round(s.gear * 50)) { placeOwn.g = Math.round(s.gear * 50); AC.poseGear(s.gear); }
}
// Kamera der Aussenwelt passend zur Cockpitkamera
function worldFromCab() {
  own.getWorldQuaternion(_q); camera.position.copy(cabCam.position).multiplyScalar(0.001).applyQuaternion(_q).add(own.position); camera.quaternion.copy(_q).multiply(cabCam.quaternion);
  if (camera.fov !== cabCam.fov) { camera.fov = cabCam.fov; } camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
}
