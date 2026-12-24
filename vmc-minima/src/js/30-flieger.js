// Flugzeuge aus dem Repo: Cessna 172 (wir), H145 (wir als Hubschrauber) und E195-E2 (Verkehr nach Instrumenten). In den Aussenansichten
// werden sie mit der Entfernung vergrössert, damit man sie sieht; im Cockpit und bis etwa 100 m Abstand stimmt die Grösse.
// Nase nach +x, y nach oben, Drehung YZX: Querlage (x), Kurs (y), Längsneigung (z).
// Dunst auf den Flugzeugen wie im Gelände: Kontrast fällt mit exp(−3.912 · d / Sicht)
T.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, 1.0 - exp(-fogDensity * vFogDepth));\n#endif';
scene.fog = new T.FogExp2(0xc6d6e6, 1e-5);
const linFix = (r, k) => r.traverse(o => { if (o.isSprite) o.visible = false; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= k; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.88); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
const HDG = h => (90 - h) * DEG;
function craft(b) { const g = group(scene); g.rotation.order = 'YZX'; g.visible = false; g.add(b.root); return Object.assign(b, { g, pos: V(0, 0, 0), hdg: 90, bank: 0, pit: 0 }); }
const AC = {};
AC.c172 = (() => {
  const C = makeC172(T), r = C.root; linFix(r, 0.35); const b = group(null), st = -C.GROUND; b.add(r);
  const GM = makeGlasmensch(T, { low: COARSE }), p = GM.sitz({ at: [-1.13, -0.17, -0.27], k: 0.86, lean: -0.12, headset: true, hands: [{ x: -0.72, y: 0.02, z: -0.42 }, { x: -0.72, y: 0.02, z: -0.14 }], feet: [{ x: -0.32, y: -0.52, z: -0.36 }, { x: -0.32, y: -0.52, z: -0.18 }] }); r.add(p);
  const pr = r.getObjectByName('propeller'), sp = pr && pr.children[0];
  return craft({ C, root: b, pilot: p, wheel: st, len: 8.3, eye: [-0.94, 0.6, -0.27], step(t, on) { if (sp) sp.rotation.x = on ? t * 41 : 0.6; }, lamps: [['#ff3030', [-0.9, 1.0, -5.5]], ['#30ff60', [-0.9, 1.0, 5.5]], ['#ffffff', [-5.6, 0.7, 0]], ['s', [-5.4, 1.9, 0]]] });
})();
AC.h145 = (() => {
  const H = window.makeH145(T, { low: COARSE }), b = group(null); linFix(H.ROOT, 0.5); b.add(H.ROOT); H.ROOT.position.y = -1.5;
  const p = makeGlasmensch(T, { low: COARSE }).sitz({ at: [1.6, 1.335, 0.42], k: 0.93, lean: -0.02, headset: true, hands: [{ x: 1.94, y: 1.21, z: 0.155 }, { x: 2.03, y: 1.53, z: 0.44 }], feet: [{ x: 2.62, y: 1.06, z: 0.32 }, { x: 2.62, y: 1.06, z: 0.52 }] }); H.ROOT.add(p);
  return craft({ root: b, pilot: p, wheel: 1.5, len: 13.6, eye: [1.98, 0.38, 0.34], step(t, on) { H.rotor(on ? t * 27 : 0.4, { nr: on ? 100 : 0, lift: on ? 1 : 0, coll: 0.5, lon: on ? 0.12 : 0 }); }, lamps: [['#ff3030', [-3.6, 0.9, -1.4]], ['#30ff60', [-3.6, 0.9, 1.4]], ['#ffffff', [-6.4, 2.2, 0]], ['s', [-1, 2.1, 0]]] });
})();
AC.e195 = (() => {
  const E = window.makeE195(T, renderer), r = E.ROOT, b = group(null), l = []; r.traverse(o => { if (o.isPointLight) l.push(o); if (o.isSprite || (o.userData && o.userData.kind)) o.visible = false; }); l.forEach(o => o.parent.remove(o));   // Kabinenlicht leuchtet sonst weit in die Landschaft
  r.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) if (!m._e) { m._e = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.45; } }); b.add(r); r.position.x = -0.7;
  const P0 = E.gearM.map(m => m.grp.position.clone()); let k = '';
  return craft({ root: b, wheel: 0, len: 41.5, step() {}, lamps: [['#ff3030', [-6, 3.6, -17]], ['#30ff60', [-6, 3.6, 17]], ['#ffffff', [-20, 5, 0]], ['s', [-1, 5.4, 0]], ['L', [15, 2, 0]]],
    cfg(g, f) { const q = g + '|' + f; if (q === k) return; k = q; for (const u of E.surfs) { let a = 0; if (u.type === 'flap') a = u.sd * 37 * f; else if (u.type === 'slat') a = -u.sd * 25 * f; else continue; u.piv.quaternion.setFromAxisAngle(u.axis, a * DEG); } E.gearN.grp.rotation.z = (1 - g) * 92 * DEG; E.gearM.forEach((m, i) => { m.grp.rotation.x = m.sd * (1 - g) * 88 * DEG; m.grp.position.set(P0[i].x, P0[i].y - (1 - g) * 0.04, P0[i].z - m.sd * (1 - g) * 0.6); }); for (const x of E.braces) if (x && x.m) x.m.visible = g > 0.55; else if (x && x.isObject3D) x.visible = g > 0.55; E.G.gear.visible = g > 0.01; } });
})();
envHooks.push(t => { scene.environment = t; });
// Lampen: Punkte mit fester Bildgrösse, nur bei Nacht deutlich
const glow = (() => { const c = canvasTex(64, 64), g = c.g.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 64, 64); c.t.needsUpdate = true; return c.t; })();
for (const k in AC) { AC[k].L = AC[k].lamps.map(([c, p]) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: glow, color: c.length > 1 ? c : '#ffffff', size: c === 'L' ? 26 : 12, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.layers.set(1); m.raycast = () => {}; m.userData.k = c; AC[k].root.add(m); return m; }); }
// Schatten am Boden: weicher Fleck, nur in Bodennähe
const SHAD = (() => { const m = mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glow, color: '#0a140c', transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), scene); m.layers.set(1); return m; })();
const own = () => AC[S.ac];
// Ein Flugzeug setzen; big: so viele Bildpunkte soll es mindestens lang sein
function put(a, now, big, motor = true) {
  const d = camera.position.distanceTo(a.pos), px = a.len / (d * 2 * Math.tan(camera.fov * DEG / 2)) * stage.clientHeight; a.k = big ? Math.max(1, big / Math.max(px, 0.01)) : 1; a.g.visible = true;
  a.g.position.copy(a.pos); a.g.scale.setScalar(a.k); a.g.rotation.set(a.bank * DEG, HDG(a.hdg), a.pit * DEG); a.step(now / 1000, motor);
  const f = (now / 1000) % 1.2; for (const l of a.L) { const s = l.userData.k === 's'; l.visible = S.night ? !s || f < 0.09 : s ? f < 0.09 : l.userData.k === 'L'; l.material.opacity = clamp(4 * Math.exp(-scene.fog.density * d), 0, 1) * (S.night ? 1 : 0.7); }
}

/* ---------- Lichter der Orte und der Piste bei Nacht ---------- */
const TOWN = (() => {
  const P = [], C = [], r = rngT(5), c = new T.Color(), add = (x, z, y, k, b) => { P.push(x, y, z); c.set(k).multiplyScalar(b); C.push(c.r, c.g, c.b); };
  for (const [x, z, R, n] of [[-3.8, -4.2, 3.6, 1700], [-8.5, -4.5, 2.2, 420], [0.6, -5.2, 2.2, 520], [-1.4, 1.3, 0.8, 170], [4.6, 4.6, 1.4, 280], [2.9, -2.0, 0.9, 170], [-1.6, -2.6, 1, 220], [10.6, 17.8, 3, 700], [3.4, 7.6, 1, 120], [8.6, 3.4, 1.4, 180], [-5, -14, 2.2, 260], [2, -13, 2, 240], [9, -9, 2.4, 260], [-13, -13, 2.6, 240], [12, -18, 3, 300], [-10, -18.5, 1.6, 420], [-3, -17.2, 1.5, 420], [4, -15, 1.5, 380], [-6, -20, 1.5, 300], [0, -21, 1.6, 300], [-12, -15, 1.2, 260], [-6, 7, 2.4, 140], [16, 6, 3, 240]]) for (let i = 0; i < (COARSE ? n * 0.6 : n); i++) { const a = r() * TAU, q = R * Math.pow(r(), 0.8), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; add(X * 1000, Z * 1000, groundM(X * 1000, Z * 1000) + 8, r() < 0.7 ? '#ffc27a' : '#fff0d8', 0.35 + 0.65 * r()); }
  const rw = (l, q, k) => { const x = l * 0.643 - q * 0.766, z = l * 0.766 + q * 0.643; add(x, z, groundM(x, z) + 1.5, k, 1); }; for (let l = 0; l <= 1700; l += 60) { rw(l, -16, '#fff2d6'); rw(l, 16, '#fff2d6'); } for (let q = -14; q <= 14; q += 4) { rw(-4, q, '#40ff70'); rw(1705, q, '#ff4040'); } for (let l = 60; l <= 720; l += 60) for (const q of [-2, 0, 2]) rw(-l, q, '#ffffff');
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: glow, vertexColors: true, size: 5, sizeAttenuation: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.layers.set(1); m.frustumCulled = false; m.visible = false; scene.add(m); return m;
})();
function rngT(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
