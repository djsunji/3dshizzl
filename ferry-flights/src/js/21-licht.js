// Licht am Flugplatz: tiefere, wärmere Nachmittagssonne, klarerer Himmel, blaueres Wasser und Spiegelungen mit Horizont, Boden und
// Wolken. Läuft vor den Wolken (25-wolken.js), damit sie dieselbe Sonne haben.
Object.assign(THEME.dark, { hemi: 0.46, sun: 0.75 });
SUN.set(0.46, 0.46, -0.76).normalize();
{ const c = sunL.shadow.camera; c.left = c.bottom = -54; c.right = c.top = 54; c.updateProjectionMatrix(); sunL.shadow.radius = 2.5; }
Object.assign(THEME.light, { top: '#1f66c4', hor: '#dfe8ee', bot: '#c3cdd0', sunC: '#ffe3b0', glow: '#170f06', fog: '#b4c4d6', fogD: 0.000015, hemi: 0.66, sun: 2.35, exp: 0.92 });
{ const f = terrMat.fragmentShader, sw = (s, a, b) => { if (!s.includes(a)) throw new Error('Gelände: Stelle fehlt: ' + a); return s.replace(a, b); };
  let s = sw(f, 'vec3 wc = mix(c, mix(uHor', 'c = mix(c, mix(vec3(0.05, 0.21, 0.31), vec3(0.10, 0.34, 0.42), vn(p / 420.0)), 0.72 * wat * (1.0 - 0.6 * uDark)); vec3 wc = mix(c, mix(uHor');
  // tiefe Sonne: Hänge im Licht etwas goldener, im Schatten kühler
  s = sw(s, 'vec2 sp = p + uSun.xz', 'c = mix(c, pow(c, vec3(0.93)) * mix(vec3(0.90, 0.96, 1.08), vec3(1.05, 1.025, 0.94), clamp(rel, 0.0, 1.0)), 1.0 - uDark); vec2 sp = p + uSun.xz'); terrMat.fragmentShader = s; }

/* ---------- Spiegelungen: Himmel mit Wolken, heller Horizont, Boden ---------- */
const envU = { uTop: skyU.uTop, uHor: skyU.uHor, uSun: U.uSun };
themeHooks.push(d => {
  if (d) return; const es = new T.Scene(), m = new T.Mesh(new T.SphereGeometry(100, 48, 32), new T.ShaderMaterial({ uniforms: envU, side: T.BackSide, toneMapped: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uTop, uHor, uSun; varying vec3 vD; ${NOISE_GLSL}
void main(){ vec3 d = normalize(vD); float h = d.y, s = max(dot(d, uSun), 0.0); vec3 c = mix(uHor * 1.12, uTop * 0.85, pow(clamp(h, 0.0, 1.0), 0.5));
  if (h > 0.02) { vec2 q = d.xz / (h + 0.18); float k = smoothstep(0.5, 0.72, fb(q * 1.7 + 3.0)); c = mix(c, vec3(1.15, 1.13, 1.1), k * 0.75 * smoothstep(0.02, 0.2, h)); }
  c = mix(c, mix(vec3(0.36, 0.40, 0.26), vec3(0.30, 0.31, 0.32), smoothstep(-0.12, -0.5, h)), smoothstep(0.015, -0.03, h));
  c += vec3(1.0, 0.86, 0.62) * (pow(s, 900.0) * 26.0 + pow(s, 12.0) * 0.5); gl_FragColor = vec4(c, 1.0); }` })); es.add(m);
  const pm = new T.PMREMGenerator(renderer); envRT.dispose(); envRT = pm.fromScene(es, 0.01); scene.environment = envRT.texture; pm.dispose(); m.geometry.dispose(); m.material.dispose();
  sunL.color.set(0xffe6c2); hemiL.color.set(0xd6e6ff); hemiL.groundColor.set(0x77765a);
});
// Wolken heller, mit wärmerem Licht
themeHooks.push(d => { if (!d) setTimeout(() => { VOLU.uTint.value.set('#fffaf2').multiplyScalar(1.16); dirty = true; }, 0); });
// Lack glatter und mit mehr Spiegelung
const glanz = r => r.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.isMeshPhysicalMaterial && m.clearcoat && !m._gl) { m._gl = 1; m.clearcoat = 1; m.clearcoatRoughness = 0.05; m.roughness = Math.min(m.roughness, 0.34); m.envMapIntensity = 1.05; } });
