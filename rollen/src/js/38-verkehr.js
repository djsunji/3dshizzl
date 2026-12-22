// Verkehr (A321neo im Anflug, Dash 8 auf Piste 33 oder auf A, Fahrzeug), Schlepper, Einwinker mit Leuchtstäben, Lichtkanone
// auf dem Turm, rote Leuchtkugel, Volumenwolken.
const TRF = {};
function bakeOnce(root, holder) { holder.add(root); holder.updateMatrixWorld(true); const b = bakeStatic(root); holder.remove(root); return b; }
{
  // zweite A321neo: aus dem eigenen Modell zusammengebacken (Drehpunkt am Hauptfahrwerk wie beim eigenen)
  const g = new T.Group(); g.rotation.order = 'YZX'; g.visible = false; scene.add(g);
  try { const b = bakeStatic(A321.ROOT); b.children.forEach(m => { m.castShadow = false; }); g.add(b); } catch (e) { g.add(makeJet(41.5, '#2f6fe4')); }
  const sh = new T.Mesh(new T.PlaneGeometry(46, 40), blobMat()); sh.rotation.x = -Math.PI / 2; sh.position.set(1, 0.07, 0); sh.renderOrder = 8; g.add(sh); g.userData.sh = sh;
  const L = pts([[21, 2.2, 0, 0xfff4dd], [2, 3.4, 4.5, 0xfff4dd], [2, 3.4, -4.5, 0xfff4dd]], glowMat(5, 4, 26)); g.add(L); g.userData.land = L; TRF.a321 = g;
}
function dash() {
  if (TRF.dash) return TRF.dash;
  const g = new T.Group(); g.rotation.order = 'YZX'; scene.add(g);
  try {
    const D = window.makeDash8(T, renderer), h = new T.Group(), GX = D.byId && D.byId.hauptfahrwerk ? 15.75 : 15.75; D.root.rotation.y = Math.PI; D.root.position.set(GX, 2.09, 0); h.add(D.root); h.rotation.z = -0.85 * DEG; const o = new T.Group(); o.add(h); o.updateMatrixWorld(true); const b = bakeStatic(h); b.children.forEach(m => { m.castShadow = false; }); g.add(b);
    // drehende Propeller: durchscheinende Scheiben
    for (const sd of [-1, 1]) { const d = new T.Mesh(new T.CircleGeometry(D.PR_R || 2.05, 40), new T.MeshBasicMaterial({ color: 0x99a2ad, transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false })); d.rotation.y = Math.PI / 2; d.position.set(GX - D.XP, 2.09 + (D.YP || 1), sd * Math.abs(D.ZN || 4.4)); g.add(d); }
  } catch (e) { console.error('Dash8', e); g.add(makeJet(32, '#16a34a')); }
  const sh = new T.Mesh(new T.PlaneGeometry(36, 32), blobMat()); sh.rotation.x = -Math.PI / 2; sh.position.set(1, 0.07, 0); sh.renderOrder = 8; g.add(sh); g.userData.sh = sh;
  const L = pts([[13, 1.6, 0, 0xfff4dd]], glowMat(4, 3, 20)); g.add(L); inFront(g); TRF.dash = g; return g;
}
function putTraffic(g, p) { g.visible = true; g.position.set(p.x, p.y || 0, p.z); g.rotation.set(0, Math.atan2(-p.dz, p.dx), (p.pitch || 0) * DEG); if (g.userData.sh) g.userData.sh.visible = !(p.y > 0.6); }
// Fahrzeug der Flughafenbetriebe (gelb, Warnbalken) und Schlepper
{
  const yel = mL(0xf2b705, { roughness: 0.5 }), dk = mL(0x23272c, { roughness: 0.7 }), gl = mL(0x243345, { roughness: 0.2, metalness: 0.3 });
  const wheels = (g, L, W, r) => { for (const x of [-1, 1]) for (const z of [-1, 1]) { const w = new T.Mesh(new T.CylinderGeometry(r, r, 0.3, 14), dk); w.rotation.x = Math.PI / 2; w.position.set(x * L, r, z * W); g.add(w); } };
  const bx = (g, w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
  const car = new T.Group(); bx(car, 5, 0.9, 2, yel, 0, 0.95, 0); bx(car, 2.6, 0.8, 1.8, gl, -0.2, 1.75, 0); bx(car, 2.4, 0.08, 1.8, yel, -0.2, 2.18, 0); wheels(car, 1.6, 0.95, 0.42);
  const bar = bx(car, 0.3, 0.2, 1.4, new T.MeshBasicMaterial({ color: 0xffa21a, toneMapped: false }), 0, 2.35, 0); bar.castShadow = false; car.visible = false; scene.add(car); TRF.car = car;
  const tug = new T.Group(); bx(tug, 6.4, 0.9, 3.2, yel, 1.2, 0.8, 0); bx(tug, 1.7, 1.2, 2.6, gl, 3.2, 1.8, 0); bx(tug, 1.8, 0.1, 2.8, yel, 3.2, 2.45, 0); wheels(tug, 2.2, 1.5, 0.6); tug.visible = false; scene.add(tug); TRF.tug = tug;
}

/* ---------- Einwinker ---------- */
// Armwinkel: [seitlich (0 = hängt, 90 = waagrecht zur Seite, 180 = oben), nach vorn (Grad), Ellbogen (Grad nach innen/oben)] für rechts und links
const MAN = (() => {
  const g = new T.Group(); g.visible = false; scene.add(g);
  const skin = mL(0xb97f5c), vest = mL(0xb7d400, { emissive: 0x5a6a00, emissiveIntensity: 0.12 }), navy = mL(0x1c2740), strip = mL(0xc9ced4, { emissive: 0x888888, emissiveIntensity: 0.12 }), shoe = mL(0x15181c), hel = mL(0x1b2530);
  const cap = (r, l, m, p) => { const o = new T.Mesh(new T.CapsuleGeometry(r, l, 6, 14), m); o.castShadow = true; (p || g).add(o); return o; };
  for (const s of [-1, 1]) { const l = cap(0.095, 0.68, navy); l.position.set(s * 0.12, 0.5, 0); const f = new T.Mesh(new T.BoxGeometry(0.12, 0.09, 0.28), shoe); f.position.set(s * 0.12, 0.05, 0.05); g.add(f); }
  const tor = new T.Mesh(new T.LatheGeometry([[0, 0.86], [0.165, 0.86], [0.172, 0.95], [0.165, 1.05], [0.185, 1.2], [0.205, 1.34], [0.19, 1.43], [0.12, 1.485], [0.06, 1.51], [0, 1.51]].map(p => new T.Vector2(...p)), 28), vest); tor.scale.set(1.15, 1, 0.72); tor.castShadow = true; g.add(tor);
  const nk = new T.Mesh(new T.CylinderGeometry(0.052, 0.058, 0.12, 14), skin); nk.position.y = 1.54; g.add(nk);
  for (const [y, r] of [[1.0, 0.174], [1.17, 0.186]]) { const b = new T.Mesh(new T.CylinderGeometry(r, r, 0.05, 28), strip); b.position.y = y; b.scale.set(1.15, 1, 0.74); g.add(b); }
  const hd = new T.Mesh(new T.SphereGeometry(0.115, 20, 14), skin); hd.position.y = 1.66; hd.scale.y = 1.15; hd.castShadow = true; g.add(hd);
  const hr = new T.Mesh(new T.SphereGeometry(0.122, 20, 10, 0, TAU, 0, Math.PI * 0.45), hel); hr.position.y = 1.69; g.add(hr);
  { const v = new T.Mesh(new T.SphereGeometry(0.119, 20, 8, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.44, Math.PI * 0.13), mL(0x11161c, { roughness: 0.2 })); v.position.y = 1.67; v.scale.y = 1.1; g.add(v); }   // Schutzbrille
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.04, 14), mL(0xe0364b)); e.rotation.z = Math.PI / 2; e.position.set(s * 0.125, 1.66, 0); g.add(e); }
  const arms = {}; const glow = new T.MeshBasicMaterial({ color: 0xff5a1f, toneMapped: false });
  // Er schaut nach +z (zum Flugzeug); seine rechte Seite liegt bei −x
  for (const [k, s] of [['R', -1], ['L', 1]]) {
    const sh = new T.Group(); sh.position.set(s * 0.235, 1.41, 0); g.add(sh);
    const up = cap(0.055, 0.22, vest, sh); up.position.y = -0.15;
    const el = new T.Group(); el.position.y = -0.31; sh.add(el);
    const fo = cap(0.045, 0.2, skin, el); fo.position.y = -0.13;
    const hand = new T.Mesh(new T.SphereGeometry(0.055, 12, 10), skin); hand.position.y = -0.28; el.add(hand);
    const palm = new T.Mesh(new T.BoxGeometry(0.1, 0.16, 0.03), skin); palm.position.y = -0.34; palm.visible = false; el.add(palm);
    const wand = new T.Group(); wand.position.y = -0.3; el.add(wand); const w1 = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.12, 8), hel); w1.position.y = -0.05; wand.add(w1);
    const w2 = new T.Mesh(new T.CylinderGeometry(0.028, 0.034, 0.4, 12), glow); w2.position.y = -0.3; wand.add(w2);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: TXR.glow, color: 0xff6a2a, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); sp.scale.setScalar(0.9); sp.position.y = -0.3; wand.add(sp);
    arms[k] = { sh, el, hand, palm, wand, s, sp };
  }
  // a: seitlich, f: nach vorn, e: Ellbogen (dreht den Unterarm in der Ebene des Arms weiter nach oben und innen), ef: Ellbogen nach vorn, w: Stab gegen den Unterarm
  const set = (k, a, f, e, ef, w) => { const A = arms[k]; A.sh.rotation.set(-(f || 0) * DEG, 0, A.s * a * DEG, 'XYZ'); A.el.rotation.set(-(ef || 0) * DEG, 0, A.s * (e || 0) * DEG); A.wand.rotation.set(0, 0, A.s * (w || 0) * DEG); };
  const hands = (k, open) => { arms[k].palm.visible = open === 1; arms[k].wand.visible = open === undefined; };
  const osc = (t, p) => 0.5 - 0.5 * Math.cos(t / p * TAU);
  function pose(id, t) {
    let u; hands('R'); hands('L');
    if (id === 'gate') { set('R', 176, 0, 0); set('L', 176, 0, 0); }
    else if (id === 'ahead') { u = osc(t, 1.3); for (const k of ['R', 'L']) set(k, 38, 20, lerp(72, 138, u), 20); }
    else if (id === 'left' || id === 'right') { const o = id === 'left' ? 'R' : 'L', b = id === 'left' ? 'L' : 'R'; u = osc(t, 1.0); set(o, 90, 0, 0); set(b, 62, 10, lerp(48, 128, u), 0); }
    else if (id === 'slow') { u = osc(t, 1.4); for (const k of ['R', 'L']) set(k, lerp(28, 58, u), 28, 0); }
    else if (id === 'stop') { const c = t % 5; u = smooth(c, 0.6, 3.2); for (const k of ['R', 'L']) set(k, lerp(90, 170, u), 0, lerp(0, 22, u), 0, lerp(0, 22, u)); }
    else if (id === 'estop') { const c = t % 3.2; u = smooth(c, 0.4, 0.62); for (const k of ['R', 'L']) set(k, lerp(20, 170, u), 0, lerp(0, 22, u), 0, lerp(0, 22, u)); }
    else if (id === 'brakes') { const c = t % 3.6; set('L', 8, 0, 0); set('R', 48, 15, 128, 0); hands('R', c < 1.6 ? 1 : 2); }
    else if (id === 'chocks') { u = osc(t, 0.8); for (const k of ['R', 'L']) set(k, 165, 0, 8, 0, lerp(35, 88, u)); }
    else if (id === 'cut') { u = osc(t, 1.8); set('L', 8, 0, 0); const A = arms.R; A.sh.rotation.set(-101 * DEG, 0, -15 * DEG); A.el.rotation.set(0, 0, lerp(35, 105, u) * DEG); A.wand.rotation.set(0, 0, 25 * DEG); }
  }
  return { g, pose, arms };
})();
themeHooks.push(d => { for (const k in MAN.arms) MAN.arms[k].sp.material.opacity = d ? 1 : 0.35; });

/* ---------- Lichtkanone auf dem Turm und rote Leuchtkugel ---------- */
const GUN = (() => {
  const p = V(TOWER.x + 4, TOWER.y, TOWER.z), col = { green: 0x00ff20, red: 0xff1200, white: 0xffffff };
  const mk = s => { const o = new T.Sprite(new T.SpriteMaterial({ map: TXR.glow, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, fog: false })); o.scale.setScalar(s); o.position.copy(p); o.renderOrder = 28; o.visible = false; scene.add(o); return o; };
  const a = mk(16), b = mk(16), beam = tubes(5); beam.renderOrder = 27; beam.visible = false; scene.add(beam);
  const flare = mk(30); for (const q of [a, flare]) q.material.blending = T.NormalBlending; let lastK = '';
  function step(sig, t, target) {
    const L = sig && X.LIGHTS.find(l => l.id === sig); if (!L) { a.visible = b.visible = beam.visible = flare.visible = false; return false; }
    const on = L.f === 0 || (L.f === 1 && (t % 1.4) < 0.7);
    flare.visible = L.f === 2; a.visible = b.visible = beam.visible = on && L.f !== 2;
    if (L.f === 2) { const c = t % 6, h = 8 + 120 * Math.sin(clamp(c / 5, 0, 1) * Math.PI * 0.72); flare.position.set(TOWER.x - c * 7, TOWER.y + h, TOWER.z + c * 5); flare.material.color.setHex(0xff1200); flare.scale.setScalar(Math.max(26, camera.position.distanceTo(flare.position) * 0.05) * (1 + 0.15 * Math.sin(t * 23))); flare.material.opacity = 1 - smooth(c, 5, 6); return true; }
    const d = camera.position.distanceTo(p), k = clamp(d * 0.075, 5, 90); a.scale.setScalar(k); b.scale.setScalar(k * 0.45); a.material.color.setHex(col[L.c]); b.material.color.setHex(0xffffff); b.material.opacity = 0.9;
    const key = L.c + target.x.toFixed(0) + target.y.toFixed(0) + target.z.toFixed(0); if (key !== lastK) { lastK = key; tubeGeo([{ p: seg(p, target, 24), c: { green: '#18e05a', red: '#ff3a2a', white: '#ffffff' }[L.c], a: 0.5, a1: 0.1 }], beam.geometry); }
    return on;
  }
  return { step, p };
})();

/* ---------- Schönwetterwolken: echte Volumen (gemeinsam/volumenwolken.js) ---------- */
const VOLU = { uOp: { value: 0.95 }, uDark: U.uDark, uSun: { value: SUN.clone() } };
const CLOUDS = (() => {
  const R = (() => { let s = 4711; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), forms = [], list = [];
  for (let f = 0; f < 4; f++) {
    const L = [], n = 15, s = 480 + R() * 200;
    for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.5 * u) * Math.sqrt(R()) * 1.1, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.5, r * 0.35 + s * 0.6 * u * (0.7 + 0.4 * R()), Math.sin(a) * d, r * 1.4, r * 0.9, r * 1.2, clamp(0.2 + 0.8 * Math.pow(u, 0.7) - 0.15 * d / s, 0.05, 1), 0]); }
    let v = null; try { v = makeVolumenWolke(T, L, { renderer, uniforms: VOLU, steps: matchMedia('(pointer: coarse)').matches ? 40 : 56, res: 48 }); } catch (e) { console.warn(e); }
    if (!v) return []; v.mesh.raycast = () => {}; forms.push(v);
  }
  const spots = [[-6200, 1800], [-8200, -3200], [-5200, -6200], [2600, 5200], [6200, 3600], [7800, -2200], [-3200, 6200], [1200, -7400], [4200, -5600], [9800, 1400], [-9800, 600]];
  spots.forEach((p, i) => { const m = forms[i % 4].mesh.clone(); m.onBeforeRender = () => {}; m.material.side = T.FrontSide; m.position.set(p[0], 1350 + R() * 200, p[1]); const k = 0.9 + R() * 0.7; m.scale.set(k, 0.8 + R() * 0.3, k); m.rotation.y = 0; m.renderOrder = -2; scene.add(m); list.push(m); });
  return list;
})();
// Flugzeuge, Fahrzeuge und Einwinker nach den Lichtern am Boden zeichnen
const inFront = o => o.traverse(c => { if (c.isMesh && !c.material.transparent && c.renderOrder < 9) c.renderOrder += 9; });
[craft, TRF.a321, TRF.car, TRF.tug, MAN.g].forEach(inFront);
function cloudsOn() { const on = S.tod !== 'lvp'; CLOUDS.forEach(m => { m.visible = on; }); }
