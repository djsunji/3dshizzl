// Der A321neo (aus a321neo/src/a321-auszug.js, mit Kabine und Cockpit): die Besatzung mit ihrem Essen, Rauch im Cockpit mit
// Sauerstoffmasken, und das durchsichtige Flugzeug mit den Stellen, an denen giftige Stoffe stecken.
// Koordinaten: P(X, y, z) mit X von der Nase nach hinten (m), y ab Boden, z nach rechts (Kapitän links, z < 0). Menschen wie in informationsverarbeitung/.
let E = null, P = (x, y, z) => V(-x, y, z), ACF = null;
const CKP = group(scene); CKP.visible = false; const AC = { CREW: [], built: false };
function roundBox(w, h, d, r, seg) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y);
  s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: seg || 3, curveSegments: 5 });
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
// Durchsichtige Menschen mit Gehirn, Herz und Adern (gemeinsam/glasmensch.js); userData: head, arms[{ sh, el, s }]
const GM = makeGlasmensch(T, { linear: true, low: matchMedia('(pointer: coarse)').matches });
const CK = { X: 2.86, y: 3.815, z: 0.56 };
const SHOWCK = { skin: 0, surf: 0, doorP: 0, struct: 0, cabin: 0, interior: 1, gear: 0, eng: 0, cargo: 0, fuel: 0, hyd: 0, apu: 0, nav: 0, water: 0, oxy: 0 }, SHOWAC = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 1, interior: 1, gear: 1, eng: 1, cargo: 1, fuel: 1, hyd: 1 };
function setSkin(op) { if (AC.op === op) return; AC.op = op; for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.needsUpdate = true; } for (const m of E.decalMats) m.opacity = op; }
// Quick-Donning-Maske mit Brille, Schlauch
function maskGroup(hd) {
  const g = group(hd), si = mStd('#3c434d', { roughness: 0.55 }), gl = new T.MeshPhysicalMaterial({ color: lin('#bfe6ff'), roughness: 0.03, transparent: true, opacity: 0.35, clearcoat: 1, depthWrite: false });
  mesh(new T.SphereGeometry(0.052, 22, 16), si, g, [0.088, 0.058, 0]).scale.set(0.85, 1.05, 0.95); mesh(cyl(0.022, 0.026, 0.03, 18), M.steel, g, [0.135, 0.045, 0], [0, 0, -1.4]); mesh(new T.CapsuleGeometry(0.036, 0.075, 8, 18), gl, g, [0.082, 0.118, 0], [Math.PI / 2, 0, 0]); mesh(new T.TorusGeometry(0.04, 0.006, 8, 30), si, g, [0.106, 0.118, 0], [0, Math.PI / 2, 0]).scale.set(1.75, 0.95, 1);
  const st = mStd('#e8792c', { roughness: 0.6 }); for (const y of [0.075, 0.135]) mesh(new T.TorusGeometry(0.106, 0.007, 8, 36), st, g, [-0.006, y, 0], [Math.PI / 2, y > 0.1 ? 0.25 : -0.2, 0]).scale.set(1, 0.9, 1); pipe([[0.14, 0.03, 0], [0.17, -0.06, 0.03], [0.1, -0.2, 0.12], [-0.02, -0.34, 0.24]], 0.011, st, g); return g;
}
function buildAC() {
  if (AC.built) return; AC.built = true;
  try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
  P = E.PK; ACF = E.ROOT; CKP.add(ACF); if (E.pose) E.pose({ gear: 1, conf: 0 });
  ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; }); for (const o of E.pickables) if (o.userData.pid === 'o2pax') o.visible = false;
  // Für den Blick auf die Besatzung von vorn: Fensterrahmen und Deckenpult weg
  AC.cut = []; { const bx = new T.Box3(); CKP.updateMatrixWorld(true); const y0 = E.ROOT.localToWorld(P(0, 4.8, 0)).y, ck = E.ROOT.getObjectByName('cockpit'); ck.traverse(o => { if (!o.isMesh) return; bx.setFromObject(o); const h = bx.max.y - bx.min.y, w = bx.max.z - bx.min.z; if (bx.min.y > y0 || (h > 1.9 && w > 1.8) || (h > 0.4 && h < 0.8 && w > 2.8 && bx.max.y > 4.7)) AC.cut.push(o); }); }
  AC.bulk = E.pickables.filter(o => o.userData.pid === 'bulk');
  AC.CREW = [GM.person({ tint: '#8fc0ff', stripes: 4, headset: true }), GM.person({ tint: '#74dcc6', stripes: 3, headset: true })];
  AC.CREW.forEach((g, i) => { g.position.copy(P(CK.X, CK.y, (i ? 1 : -1) * CK.z)); ACF.add(g); const u = g.userData; u.mask = maskGroup(u.head); u.tray = group(g, [0.3, 0.2, 0]); mesh(roundBox(0.3, 0.015, 0.38, 0.006), mStd('#3f5876', { roughness: 0.6 }), u.tray); u.ck = dish(u.tray, 'ck', 0.01, 0, 0.2); u.pa = dish(u.tray, 'pa', 0.01, 0, 0.2); u.ck.position.y = u.pa.position.y = 0.01; });
  for (const m of Object.values(HAZE)) m.visible = false;
  buildSpots();
}
/* ---------- Himmel vor den Fenstern ---------- */
const SKYC = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uD: { value: 0 } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform float uD; varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c = h > 0.0 ? mix(vec3(0.80, 0.90, 0.98), vec3(0.16, 0.40, 0.78), pow(h, 0.55)) : mix(vec3(0.78, 0.86, 0.92), vec3(0.42, 0.55, 0.62), pow(-h, 0.5)); gl_FragColor = vec4(mix(c, c * vec3(0.10, 0.13, 0.22), uD), 1.0); }` });
const SKYD = mesh(new T.SphereGeometry(400, 32, 20), SKYC, CKP); SKYD.renderOrder = -10; themeHooks.push(d => { SKYC.uniforms.uD.value = d ? 1 : 0; });
/* ---------- Dunst im Cockpit: weiche Schwaden (Rauschen im Shader) ---------- */
const HAZE = {}; (function () {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: { value: 0 }, uA: { value: 0 } }, vertexShader: 'varying vec2 vU; varying float vI; void main(){ vU = uv; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec2 s = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); c.xy += position.xy * s; vI = modelMatrix[3].x * 7.0 + modelMatrix[3].z * 3.0; gl_Position = projectionMatrix * c; }',
    fragmentShader: `uniform float uT, uA; varying vec2 vU; varying float vI; ${NOISE} void main(){ vec2 p = vU * 3.0; float n = n3(vec3(p.x + vI, p.y - uT * 0.35, uT * 0.2 + vI)) * 0.6 + n3(vec3(p * 2.3 + vI, uT * 0.35)) * 0.3 + n3(vec3(p * 5.0, uT * 0.5 + vI)) * 0.12; float e = 1.0 - smoothstep(0.12, 0.5, length(vU - 0.5)); gl_FragColor = vec4(vec3(0.60, 0.62, 0.66), smoothstep(0.3, 0.85, n) * e * uA); }` });
  for (let i = 0; i < 11; i++) { const q = new T.Mesh(new T.PlaneGeometry(1, 1), m); q.scale.set(1.5, 1.2, 1); q.renderOrder = 12; q.frustumCulled = false; CKP.add(q); HAZE[i] = q; } HAZE.m = null; delete HAZE.m; AC.hm = m;
})();
const GREEN = new T.Color('#a9bf7a');
// kind: 'meal' (p: Übelkeit je Pilot, t Stunden) oder 'fumes' (t Sekunden)
function placeCrew(kind, sick, t, wall) {
  const fum = kind === 'fumes', don = fum && S.mask ? smooth(t, 10, 13) : 0, eat = !fum && t > R.EAT - 0.25 && t < R.EAT + 0.6;
  AC.CREW.forEach((g, i) => {
    const u = g.userData, s = fum ? (S.mask ? 0 : smooth(t, 22, 46)) : sick[i], hd = u.head; u.state({ sick: 0.5 * s, brain: 1 - (fum ? 0.6 : 0.25) * s, beat: 1 + 0.35 * s }); u.mat.u.uC.value.copy(u.tint).lerp(GREEN, 0.7 * s * (fum ? 0.3 : 1));
    hd.rotation.z = -0.85 * s + 0.03 * Math.sin(wall * 0.8 + i) - (eat ? 0.25 + 0.1 * Math.sin(wall * 2 + i) : 0); hd.rotation.x = (i ? -1 : 1) * 0.3 * s; hd.rotation.y = (1 - s) * 0.25 * Math.sin(wall * 0.35 + i * 2); u.mask.visible = don > 0.02; u.mask.position.set(0.3 * (1 - don), -0.25 * (1 - don), 0); u.tray.visible = !fum && t < R.EAT + 0.6 && t > R.EAT - 0.6; u.ck.visible = !(S.split && i); u.pa.visible = !u.ck.visible;
    // Arme: fliegen, essen, Bauch halten
    u.arms.forEach(a => { const h = a.s < 0 ? 0 : 1, e = eat && h ? 0.5 + 0.5 * Math.sin(wall * 2.2 + i) : 0; a.sh.rotation.set(0, a.s * 0.75 * s * (fum ? 0 : 1), 0.25 * (1 - s) + 0.35 * e); a.el.rotation.set(0, a.s * 0.85 * s * (fum ? 0 : 1), 0.1 + 1.25 * e); });
    g.rotation.z = -0.16 * s;
  });
  AC.hm.uniforms.uT.value = wall; AC.hm.uniforms.uA.value = fum ? 0.6 * smooth(t, 1, 24) : 0; for (let i = 0; i < 11; i++) { HAZE[i].visible = fum && S.mode === 'fumes'; HAZE[i].position.copy(P(1.9 + (i % 4) * 0.45, 4.15 + (i % 3) * 0.42 + 0.05 * Math.sin(wall * 0.5 + i), -0.9 + (i * 0.618 % 1) * 1.8)); }
}
/* ---------- Gefahrenstellen am Flugzeug ---------- */
// at: [X, y, z], cam: Blickrichtung, r: Abstand, way: wie der Stoff in den Körper kommt
const SPOTS = {
  hyd: { n: 'Hydraulic fluid', w: 'landing gear bay', c: '#a855f7', at: [22.6, 2.5, -1.5], cam: [0.3, -0.05, -1], r: 9, way: ['skin', 'eyes'], do: 'Rinse eyes and skin with plenty of water, see a doctor.' },
  fuel: { n: 'Jet fuel', w: 'wing tank', c: '#f59e0b', at: [20.5, 3.25, -7], cam: [0.7, 0.75, -1], r: 13, way: ['breathe', 'skin'], do: 'Fresh air. Take off soaked clothes, wash with soap and water.' },
  oil: { n: 'Hot engine oil', w: 'into the bleed air', c: '#ef4444', at: [16.4, 2.2, -5.75], cam: [0.9, 0.2, -1], r: 11, way: ['breathe', 'eyes'], do: 'Oxygen masks on, 100 %. Then the smoke and fumes checklist.' },
  ice: { n: 'De-icing fluid', w: 'wings and fuselage', c: '#f97316', at: [27, 5.8, -0.6], cam: [-0.6, 0.6, -1], r: 17, way: ['breathe', 'swallow'], do: 'Shut the bleed air and packs while the aircraft is sprayed.' },
  o3: { n: 'Ozone', w: 'air at high altitude', c: '#06b6d4', at: [18.8, 2.3, 0], cam: [0.6, -0.12, -1], r: 13, way: ['breathe'], do: 'Ozone converters in the bleed air. Fly lower or on another route.' },
  bat: { n: 'Lithium battery', w: 'phone, tablet or laptop', c: '#22c55e', at: [13.4, 4.9, -1.0], cam: [0.5, 0.45, -1], r: 8, way: ['breathe', 'eyes'], do: 'Halon or water on the flames, then cool with lots of water. No ice, do not cover it.' },
  foam: { n: 'Burning plastic and foam', w: 'seats, panels, wiring', c: '#64748b', at: [31, 4.6, 0], cam: [-0.5, 0.45, -1], r: 9, way: ['breathe'], do: 'Smoke hood or oxygen mask, stay low, fight the fire at once.' },
  hg: { n: 'Mercury', w: 'in the cargo hold', c: '#94a3b8', at: [11.0, 2.35, 0], cam: [0.4, -0.05, -1], r: 9, way: ['breathe'], do: 'Keep away, air the area, no vacuum cleaner. Maintenance checks the structure.' },
  hal: { n: 'Extinguishing agent', w: 'extinguishers on board', c: '#e11d48', at: [4.1, 4.9, 0.5], cam: [0.6, 0.35, 1], r: 7, way: ['breathe'], do: 'Use it on the fire, then ventilate. In the cockpit: masks on first.' },
};
const SPM = {}; function buildSpots() {
  for (const k in SPOTS) { const s = SPOTS[k], g = group(ACF); g.position.copy(P(...s.at)); const m = new T.MeshBasicMaterial({ color: lin(s.c), transparent: true, opacity: 0.95, toneMapped: false, depthTest: false }), h = new T.MeshBasicMaterial({ color: lin(s.c), transparent: true, opacity: 0.3, toneMapped: false, depthTest: false, depthWrite: false }); const a = mesh(new T.SphereGeometry(0.22, 20, 14), m, g), b = mesh(new T.SphereGeometry(0.5, 24, 16), h, g); a.renderOrder = 21; b.renderOrder = 20; SPM[k] = { g, a, b }; }
}
function placeSpots(wall) { for (const k in SPM) { const on = k === S.spot, o = SPM[k], z = S.view === 'spot' ? 0.45 : 1; o.a.scale.setScalar((on ? 1.25 : 1) * z); o.b.visible = on; o.b.scale.setScalar((1.1 + 0.35 * Math.sin(wall * 3)) * z); } }
