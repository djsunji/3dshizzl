// Die E195-E2 (Dejans Modell aus e195-e2/index.html) im Reiseflug, die Druckwellen von der Nase (Unterschall, Schallgeschwindigkeit,
// Überschall mit Machkegel), die Farben der örtlichen Machzahl auf der Flügeloberseite und der Druckpunkt für den Mach Tuck.
const AC_G = group(scene);            // Halter: in jeder Ansicht anders gesetzt
const ACF = group(AC_G);              // Neigung (Mach Tuck, Steigflug) und Rütteln (Buffet)
let E195 = null;
try {
  E195 = window.makeE195(T, renderer);
  E195.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  E195.ROOT.position.set(0, -3.5, 0);
  ACF.add(E195.ROOT);
} catch (e) { console.error('E195', e); fail('The aircraft model could not be built. Please reload the page.'); }
// Fahrwerk eingefahren, Klappen null
if (E195) {
  for (const s of E195.surfs) s.piv.quaternion.identity();
  if (E195.gearN) E195.gearN.grp.rotation.z = 92 * DEG;
  for (const m of E195.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); }
  for (const b of E195.braces) b.visible = false;
}
const OX = E195 ? E195.OX : 20.75;
const NOSE = V(OX - 0.05, 2.62 - 3.5, 0); // Nase im Halter
// Höhenruder für die Mach-Trimmung (Ausschlag in Grad, + = Nase hoch)
function setElev(deg) { if (!E195) return; for (const s of E195.surfs) if (s.type === 'elev') s.piv.quaternion.setFromAxisAngle(s.axis, s.sd * (-deg / 10) * 25 * DEG * 0.4); }

/* ---------- Druckwellen: Kreise in einer waagrechten und einer senkrechten Ebene durch die Nase ---------- */
// Im Flugzeug gesehen: alle dt Sekunden geht eine Welle von der Nase aus. Sie wächst mit der Schallgeschwindigkeit a und
// wandert mit der Fluggeschwindigkeit M·a nach hinten. Im Bild verlangsamt: a = 46 m/s.
const WAVE = { a: 46, dt: 0.3, n: 16 };
const waveU = { uT: { value: 0 }, uM: { value: 0.78 }, uA: { value: WAVE.a }, uDt: { value: WAVE.dt }, uDark: { value: 0 } };
const WAVE_FS = `uniform float uT; uniform float uM; uniform float uA; uniform float uDt; uniform float uDark; varying vec2 vQ;
void main(){
  float acc = 0.0, pile = 0.0;
  float ph = mod(uT, uDt);
  for (int k = 0; k < ${WAVE.n}; k++) {
    float age = ph + float(k) * uDt;
    float r = uA * age, cx = -uM * uA * age;
    float d = abs(length(vQ - vec2(cx, 0.0)) - r);
    float fade = 1.0 - age / (uDt * ${WAVE.n}.0);
    float w = 0.55 + 0.012 * r;
    acc += exp(-d * d / (w * w)) * fade * fade;
  }
  // Machkegel im Überschall: die Hüllkurve der Wellen
  if (uM > 1.0) { float mu = asin(1.0 / uM); float x = -vQ.x; float s = abs(vQ.y) * cos(mu) - x * sin(mu); float age = x / (uM * uA); if (x > 0.0) pile = exp(-s * s / 1.2) * (1.0 - smoothstep(0.6, 1.0, age / (uDt * ${WAVE.n}.0))); }
  float edge = 1.0 - smoothstep(0.55, 1.0, max(abs(vQ.x + 200.0) / 280.0, abs(vQ.y) / 190.0));
  float a = (clamp(acc * 0.42, 0.0, 0.8) + pile * 0.9) * edge;
  vec3 c = mix(vec3(0.07, 0.34, 0.78), vec3(0.55, 0.8, 1.0), uDark);
  c = mix(c, vec3(0.88, 0.16, 0.24), clamp(pile, 0.0, 1.0));
  if (a < 0.01) discard;
  gl_FragColor = vec4(c, a);
}`;
function wavePlane(rotX) {
  const m = new T.Mesh(new T.PlaneGeometry(560, 380, 1, 1), new T.ShaderMaterial({
    uniforms: waveU, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: WAVE_FS,
  }));
  m.geometry.translate(-200, 0, 0); m.rotation.x = rotX; m.position.copy(NOSE); m.renderOrder = 2; AC_G.add(m); return m;
}
const WAVE_H = wavePlane(-Math.PI / 2), WAVE_V = wavePlane(0);
WAVE_H.scale.y = -1; // in der waagrechten Ebene: y des Kreises = z der Welt
themeHooks.push(d => { waveU.uDark.value = d ? 1 : 0; });

/* ---------- Örtliche Machzahl auf der Oberseite der Flügel ---------- */
// Gitter über die Flügeloberseite (Spannweite × Sehne), Farben aus dem Profilschnitt (superkritisch), zur Spitze und zur Wurzel schwächer
const WDEC = { nu: 26, nv: 44, meshes: [] };
const FV = [...Array(WDEC.nv + 1)].map((_, j) => 0.5 - 0.5 * Math.cos(j / WDEC.nv * Math.PI));
if (E195) for (const sd of [1, -1]) {
  const Wg = E195.W[sd], pos = [], idx = [], s0 = 1.6, s1 = 16.9;
  for (let i = 0; i <= WDEC.nu; i++) { const s = lerp(s0, s1, i / WDEC.nu); for (let j = 0; j <= WDEC.nv; j++) { const p = Wg.pt(s, FV[j], 1); pos.push(p.x, p.y + 0.025, p.z); } }
  for (let i = 0; i < WDEC.nu; i++) for (let j = 0; j < WDEC.nv; j++) { const a = i * (WDEC.nv + 1) + j, b = a + 1, c = a + WDEC.nv + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.88, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.renderOrder = 3; E195.ROOT.add(m); WDEC.meshes.push(m);
}
const _rgb = [0, 0, 0];
function paintWing(sec) {
  for (const m of WDEC.meshes) {
    const col = m.geometry.attributes.color;
    for (let i = 0; i <= WDEC.nu; i++) {
      const u = i / WDEC.nu, k = smooth(u, 0, 0.12) * (1 - 0.35 * smooth(u, 0.75, 1)); // Wurzel und Spitze etwas schwächer
      for (let j = 0; j <= WDEC.nv; j++) {
        const f = FV[j], mlSurf = mlAt(sec.U, f), ml = sec.M + (mlSurf - sec.M) * k;
        machRGB(ml, _rgb); const o = (i * (WDEC.nv + 1) + j) * 3; col.array[o] = _rgb[0]; col.array[o + 1] = _rgb[1]; col.array[o + 2] = _rgb[2];
      }
    }
    col.needsUpdate = true;
  }
}
// örtliche Machzahl einer Seite an der Stelle f (0 … 1) aus der Tabelle
function mlAt(side, f) {
  const xs = XS_F, n = xs.length; let i = 1; while (i < n - 1 && xs[i] < f) i++;
  const a = xs[i - 1], b = xs[i], u = (f - a) / Math.max(1e-6, b - a);
  if (side.xs !== null && side.xs > a && side.xs <= b) return f <= side.xs ? side.ml[i - 1] : side.ml[i];
  return side.ml[i - 1] + (side.ml[i] - side.ml[i - 1]) * u;
}

/* ---------- Druckpunkt, Schwerpunkt und Höhenleitwerk für den Mach Tuck ---------- */
const TUCK = group(E195 ? E195.ROOT : ACF);
const MACS = (() => { if (!E195) return { s: 7, xle: 17.3 }; let s = 0; for (; s < 17; s += 0.01) if (E195.W[1].pl(s).c <= AC.MAC) break; return { s, xle: E195.W[1].pl(s).xle }; })();
const XCG = st => OX - (MACS.xle + st * AC.MAC);  // Station in Prozent MAC → x im Bild
const liftA = arrow(C.green, 0.22), tailA = arrow(C.orange, 0.16), wtA = arrow('#5a6b80', 0.2);
TUCK.add(liftA, tailA, wtA);
const cgBall = mesh(new T.SphereGeometry(0.45, 24, 16), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }), TUCK);
{ const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#111'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); cgBall.material.map = new T.CanvasTexture(c); }
const momArc = tubes(5); TUCK.add(momArc);
const XHT_ = OX - 37.3; // Höhenleitwerk etwa bei Station 37.3 (Druckpunkt Höhenleitwerk)
function placeTuck(sec, trimOn) {
  const xcp = sec.xcp, xc = XCG(xcp), yW = E195 ? E195.WY0 + MACS.s * E195.WDH + 0.4 : 3;
  const xg = XCG(0.25), Ltot = 7;
  // Momentengleichgewicht um den Schwerpunkt: Lw·(xcg−xcp) = Lt·(xht−xcg) (Abtrieb positiv nach unten)
  const arm = xg - xc, armT = xg - XHT_, Lt = Ltot * arm / Math.max(1, armT);
  liftA.set(V(xc, yW, 0), V(0, 1, 0), Ltot + Math.max(0, Lt));
  wtA.set(V(xg, 3.2, 0), V(0, -1, 0), 5.5);
  const tl = Math.abs(Lt) * 2.2; tailA.set(V(XHT_, Lt > 0 ? 6.4 : 5.3, 0), V(0, Lt > 0 ? -1 : 1, 0), Math.max(0.6, tl));
  cgBall.position.set(xg, 3.3, 0);
  // Pfeil für das Moment (rot: Nase senkt sich, wenn nicht getrimmt)
  const tuck = Math.max(0, xcp - (sec.foil === 'super' ? 0.34 : 0.27));
  const show = tuck > 0.005 && !trimOn, pts = [];
  if (show) { const r = 4.5, ang = Math.min(1.6, tuck * 9); for (let k = 0; k <= 24; k++) { const a = Math.PI * 0.5 + ang * (k / 24); pts.push(V(xg + Math.cos(a) * r * 1.4, 3.3 + Math.sin(a) * r, 2.2)); } }
  tubeGeo(show ? [{ p: pts, c: C.red, a: 0.95 }] : [], momArc.geometry); momArc.visible = show;
  return tuck;
}
