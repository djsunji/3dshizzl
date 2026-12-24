// Kulisse: Werkstatt mit Holzbank für Platten, Prüfung und Reparatur; Vorfeld für Rumpf und Flugzeug.
// Beide Räume werden einmal in eine Umgebungskarte gezeichnet. Sie ist der unscharfe Hintergrund und zugleich die Spiegelung auf Lack und Metall.
const KUL = (function () {
  const box = (es, w, h, d, x, y, z, c, ry) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(...c), toneMapped: false })); m.position.set(x, y, z); if (ry) m.rotation.y = ry; es.add(m); return m; };
  const dome = (es, f) => { const g = new T.SphereGeometry(400, 48, 32), p = g.attributes.position, col = []; for (let i = 0; i < p.count; i++) col.push(...f(p.getY(i) / 400, p.getX(i) / 400, p.getZ(i) / 400)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, toneMapped: false }))); };
  /* Werkstatt, Auge auf Höhe der Bank. Einheiten in Metern */
  function hall() {
    const es = new T.Scene(), F = -1.15, r = rng(12); dome(es, () => [0.12, 0.13, 0.15]);
    box(es, 60, 0.1, 60, 0, F - 0.05, 0, [0.30, 0.32, 0.345]); for (const [x, z] of [[-12, -30], [12, -30]]) box(es, 24, 14, 0.4, x, F + 7, z, [0.42, 0.45, 0.49]); for (const x of [-26, 26]) box(es, 0.4, 14, 60, x, F + 7, 0, [0.36, 0.385, 0.42]); box(es, 60, 14, 0.4, 0, F + 7, 30, [0.33, 0.35, 0.38]); box(es, 60, 0.3, 60, 0, F + 14, 0, [0.13, 0.14, 0.155]);
    for (let i = 0; i < 6; i++) box(es, 5.6, 5.4, 0.2, -20 + i * 8, F + 9, -29.6, [2.3, 2.55, 2.9]); for (let i = 0; i < 6; i++) box(es, 0.2, 4, 5.4, -25.6, F + 9, -22 + i * 8.6, [3.6, 3.7, 3.9]); // Fenster
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) box(es, 3.8, 0.12, 0.9, i * 9, F + 11.5, j * 9, [13, 12.6, 11.8]);                                                                    // Lampen
    for (let j = -2; j <= 2; j++) box(es, 58, 0.6, 0.4, 0, F + 12.6, j * 9 + 4, [0.2, 0.21, 0.24]);
    for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.PlaneGeometry(3.2, 11), new T.MeshBasicMaterial({ color: new T.Color(0.52, 0.56, 0.62), toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(-20 + i * 8, F + 0.01, -17); es.add(m); }
    // Werkzeugschränke, Regale, Arbeitsbühne: farbige Flecken in der Unschärfe
    for (let i = 0; i < 9; i++) { const x = -13.5 + i * 3.1 + r() * 0.7, h = 1.1 + 0.9 * r(), c = [[0.05, 0.12, 0.30], [0.40, 0.42, 0.45], [0.34, 0.07, 0.05], [0.10, 0.17, 0.27], [0.46, 0.47, 0.49], [0.42, 0.26, 0.06]][i % 6]; box(es, 2.1, h, 0.9, x, F + h / 2, -8.2 - 1.8 * r(), c); for (let k = 0; k < 4; k++) box(es, 1.9, 0.05, 0.02, x, F + 0.25 + k * h / 4.3, -7.4, c.map(v => v * 0.5)); }
    for (const x of [-20, 20]) for (let k = 0; k < 4; k++) { box(es, 1.2, 0.08, 14, x, F + 0.6 + k * 1.3, -8, [0.55, 0.26, 0.03]); for (let j = 0; j < 7; j++) if (r() > 0.2) box(es, 1, 0.8, 1.4, x, F + 1.05 + k * 1.3, -14 + j * 2, [0.2 + 0.4 * r(), 0.2 + 0.3 * r(), 0.2 + 0.25 * r()]); }
    box(es, 5, 0.15, 3, 8, F + 2.6, -15, [0.6, 0.45, 0.03]); for (const x of [5.6, 10.4]) box(es, 0.15, 2.6, 0.15, x, F + 1.3, -13.6, [0.6, 0.45, 0.03]);
    box(es, 9, 5.5, 0.2, 7, F + 5.5, 14, [2.6, 2.6, 2.6]); return es;
  }
  /* Vorfeld am Nachmittag: Himmel, Terminal, Hallen, Bäume, Hügel. Auge 4 m über dem Boden */
  function field() {
    const es = new T.Scene(), F = -4, r = rng(4); dome(es, (h, x) => { const k = Math.pow(Math.max(0, h), 0.42), w = Math.pow(Math.max(0, 1 - Math.abs(h) * 3), 3); return [lerp(0.66, 0.09, k) + 0.12 * w * (1 - x) * 0.5, lerp(0.76, 0.24, k) + 0.06 * w, lerp(0.86, 0.62, k)]; });
    const gr = new T.Mesh(new T.CircleGeometry(390, 64), new T.MeshBasicMaterial({ color: new T.Color(0.27, 0.275, 0.275), toneMapped: false })); gr.rotation.x = -Math.PI / 2; gr.position.y = F; es.add(gr);
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, h = 9 + 9 * Math.sin(a * 3 + 1) * Math.sin(a * 5) + 5 * r(); box(es, 44, h * 2, 2, 370 * Math.sin(a), F, 370 * Math.cos(a), [0.27, 0.36, 0.42], a); }
    for (let i = 0; i < 90; i++) { const a = i / 90 * TAU + 0.02 * r(), h = 5 + 5 * r(); box(es, 20, h, 2, 300 * Math.sin(a), F + h / 2, 300 * Math.cos(a), [0.085 + 0.03 * r(), 0.15 + 0.03 * r(), 0.085], a); }
    const G = [0.36, 0.44, 0.27]; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; box(es, 46, 0.2, 60, 250 * Math.sin(a), F, 250 * Math.cos(a), G.map(v => v * 0.62), a); }
    // Terminal hinten: Glasband unter hellem Dach, Fluggastbrücken
    box(es, 230, 15, 24, -20, F + 7.5, -165, [0.62, 0.64, 0.66]); box(es, 226, 8, 0.6, -20, F + 8, -152.6, [0.12, 0.2, 0.28]); for (let i = 0; i < 38; i++) box(es, 0.5, 8, 0.4, -132 + i * 6, F + 8, -152, [0.6, 0.62, 0.64]); box(es, 240, 1.6, 34, -20, F + 16, -163, [0.92, 0.93, 0.94]); for (let i = 0; i < 6; i++) { box(es, 4, 4, 30, -110 + i * 40, F + 6.5, -138, [0.7, 0.72, 0.74]); box(es, 1.2, 5, 1.2, -110 + i * 40, F + 2.4, -126, [0.3, 0.32, 0.35]); }
    box(es, 5, 38, 5, 118, F + 19, -190, [0.7, 0.71, 0.73]); box(es, 11, 5, 11, 118, F + 40, -190, [0.14, 0.2, 0.26]); box(es, 12, 1, 12, 118, F + 43, -190, [0.85, 0.86, 0.87]);
    for (const [x, z, a, c] of [[190, -60, -1.2, [0.55, 0.6, 0.66]], [205, 40, -1.6, [0.62, 0.62, 0.6]], [-200, -30, 1.4, [0.5, 0.56, 0.63]], [-190, 70, 1.8, [0.66, 0.66, 0.65]]]) { box(es, 80, 24, 50, x, F + 12, z, c, a); box(es, 60, 18, 52, x, F + 9, z, c.map(v => v * 0.55), a); }
    // Lichter und Rückwand für den Glanz auf dem Lack
    box(es, 60, 60, 2, -150, 210, 190, [9, 8.6, 7.8]).lookAt(0, 0, 0); return es;
  }
  const maps = {}; let lk = '', cur = '', mode = 'hit';
  function get(k) { if (maps[k]) return maps[k]; const es = k === 'hall' ? hall() : field(), pm = new T.PMREMGenerator(renderer), tm = renderer.toneMapping; const t = pm.fromScene(es, 0, 0.1, 900).texture; renderer.toneMapping = tm; pm.dispose(); es.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); return maps[k] = t; }
  cv.addEventListener('webglcontextrestored', () => { for (const k in maps) delete maps[k]; use(cur, true); });

  /* ---------- Holzbank: Bretter mit Maserung, gefaste Kante ---------- */
  const world = 'varying vec3 vKw;\n', ground = (m, key, u, body) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = world + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vKw = (modelMatrix * vec4(position, 1.0)).xyz;'); s.fragmentShader = world + Object.keys(u).map(k => `uniform float ${k};`).join('') + 'float kR = 0.6;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + body).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = kR;'); }; m.customProgramCacheKey = () => key; return m; };
  const wood = ground(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, envMapIntensity: 0.6 }), 'kwood', {}, `
    { float pw = 9.0, k = floor(vKw.z / pw), z = vKw.z - (k + 0.5) * pw, sh = oH(vec3(k, 3.0, 7.0)), x = vKw.x + sh * 90.0; float fw = fwidth(vKw.z) + fwidth(vKw.x) * 0.1, fd = 1.0 - smoothstep(0.15, 0.6, fw);
      float bend = 1.6 * oN(vec3(x * 0.035, k, 2.0)) + 0.5 * oN(vec3(x * 0.11, k, 9.0)), ring = oN(vec3((z + bend) * 1.5, x * 0.012 + k * 3.0, 4.0)), fine = oN(vec3((z + bend) * 9.0, x * 0.12, k)), pore = oN(vec3(z * 26.0, x * 0.55, k + 5.0));
      vec3 a = vec3(0.105, 0.048, 0.020), b = vec3(0.225, 0.118, 0.054); vec3 c = mix(a, b, smoothstep(0.2, 0.8, ring) * 0.75 + 0.25 * fine) * (0.86 + 0.28 * sh); c *= 1.0 - 0.28 * smoothstep(0.62, 0.8, pore) * fd; c *= 1.0 - 0.6 * smoothstep(pw * 0.5 - 0.14 - fw, pw * 0.5, abs(z)); c *= 0.9 + 0.2 * oN(vKw * 0.12);
      diffuseColor.rgb = c; kR = 0.46 + 0.2 * fine; }`);
  const TB = group(scene); { const m = new T.Mesh(rgeo(150, 63, 4, 0.8, 0.35), wood); m.rotation.x = -Math.PI / 2; m.position.set(4, -4.02, -4.5); m.receiveShadow = true; TB.add(m); }
  // Matte unter dem Prüfstück, eine Rolle Carbongewebe, ein paar Werkzeuge am hinteren Rand
  const MAT = new T.Mesh(rgeo(46, 32, 0.24, 1.2, 0.06), ground(new T.MeshStandardMaterial({ color: 0xffffff, envMapIntensity: 0.5 }), 'kmat', { uY: { value: 0 } }, `{ vec2 g = abs(fract(vKw.xz / 2.0) - 0.5) * 2.0, w = fwidth(vKw.xz) * 1.3; float ln = max(smoothstep(1.0 - w.x - 0.012, 1.0, g.x), smoothstep(1.0 - w.y - 0.012, 1.0, g.y)); diffuseColor.rgb = mix(vec3(0.022, 0.050, 0.062), vec3(0.075, 0.125, 0.14), ln * 0.6) * (0.9 + 0.2 * oN(vKw * 9.0)); kR = 0.72; }`)); MAT.rotation.x = -Math.PI / 2; MAT.receiveShadow = true; TB.add(MAT);
  const PR = group(TB); {
    const weave = ground(new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.25 }), 'kweave', {}, `{ vec2 q = vec2(vKw.x, vKw.y + vKw.z) * 3.4; float a = mod(floor(q.x) + floor(q.y), 4.0); vec2 f = fract(q); float w = a < 2.0 ? sin(f.y * 3.1416) : sin(f.x * 3.1416); float fd = 1.0 - smoothstep(0.25, 0.9, fwidth(q.x)); diffuseColor.rgb = vec3(0.035, 0.038, 0.045) * mix(1.1, (a < 2.0 ? 1.7 : 0.7) * (0.5 + 0.6 * w), fd); kR = a < 2.0 ? 0.32 : 0.5; }`);
    const ro = group(PR, [-26, 2.7, -27]); ro.rotation.y = 0.12; const c = new T.Mesh(new T.CylinderGeometry(2.7, 2.7, 26, 48), weave); c.rotation.z = Math.PI / 2; shadow(c); ro.add(c); const kern = new T.Mesh(new T.CylinderGeometry(1.3, 1.3, 28, 32), mStd('#a88660', { roughness: 0.85, metalness: 0 })); kern.rotation.z = Math.PI / 2; shadow(kern); ro.add(kern);
    const cu = mStd('#d9361f', { roughness: 0.38, metalness: 0 }), bk = mStd('#17191c', { roughness: 0.6 }); for (const [x, z, a, m] of [[17, -22, 0.35, cu], [21.5, -21, 0.28, MATS.leadB]]) { const s = group(PR, [x, 0.75, z]); s.rotation.y = a + Math.PI / 2; const h = new T.Mesh(new T.CapsuleGeometry(0.72, 5.2, 8, 20), m); h.rotation.z = Math.PI / 2; h.position.x = -4; shadow(h); s.add(h); rod(s, [-1.2, 0, 0], [7, -0.35, 0], 0.22, M.chrome, 20); rod(s, [-1.6, 0, 0], [-0.6, 0, 0], 0.5, bk); }
    const cl = group(PR, [30, 0.35, -19]); cl.rotation.y = -0.4; rbox(cl, 13, 0.32, 1.3, M.metal, [0, 0, 0], null, 0.08, 0.04); rbox(cl, 0.5, 0.32, 4.2, M.metal, [-6.2, 0, 1.9], null, 0.08, 0.04); rbox(cl, 2.6, 0.55, 2.0, bk, [-3.6, 0.1, 0.2], null, 0.2, 0.06); rbox(cl, 0.5, 0.32, 3.8, M.metal, [-4.7, 0, 1.9], null, 0.08, 0.04);
  }

  /* ---------- Vorfeld: Betonplatten mit Fugen, Flecken, Reifenspuren und gelber Linie. uK = Einheiten je Meter ---------- */
  const uK = { value: 1 }, uL = { value: 0 }, apM = ground(new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, envMapIntensity: 0.5 }), 'kap', { uK, uL }, `
    { vec2 p = vKw.xz / uK; float fw = length(fwidth(p)); vec2 s = p / 7.5, id = floor(s), f = abs(fract(s) - 0.5) * 7.5; float e = 3.75 - max(f.x, f.y);
      float big = oN(vec3(p * 0.09, 1.0)), mid = oN(vec3(p * 0.55, 5.0)), grit = oN(vec3(p * 26.0, 2.0)), gf = 1.0 - smoothstep(0.02, 0.09, fw); vec3 c = vec3(0.185, 0.188, 0.185) * (0.84 + 0.2 * big + 0.12 * (mid - 0.5) + 0.10 * (oH(vec3(id, 3.0)) - 0.5) + 0.22 * (grit - 0.5) * gf);
      float st = smoothstep(0.66, 0.86, oN(vec3(p * 0.33 + 20.0, 8.0))) * (0.6 + 0.4 * mid); c *= 1.0 - 0.16 * st; c *= 1.0 - 0.55 * smoothstep(0.03 + fw, 0.012, e) * (1.0 - smoothstep(0.05, 0.35, fw) * 0.75);
      float tr = 0.0; for (int i = 0; i < 2; i++) { float y = p.y - uL - (i == 0 ? 5.3 : -5.3) - 0.3 * sin(p.x * 0.05); tr += smoothstep(0.55, 0.1, abs(y)) * (0.4 + 0.6 * oN(vec3(p.x * 0.3, y * 7.0, 1.0))); } c *= 1.0 - 0.2 * tr;
      float ly = abs(p.y - uL); c = mix(c, vec3(0.04), smoothstep(0.17 + fw, 0.15, ly) * 0.75); c = mix(c, vec3(0.66, 0.40, 0.02) * (0.85 + 0.25 * mid), smoothstep(0.085 + fw * 0.6, 0.07, ly));
      diffuseColor.rgb = c; diffuseColor.a = 1.0 - smoothstep(70.0, 118.0, length(p)); kR = 0.82 - 0.25 * st; }`);
  const AP = new T.Mesh(new T.CircleGeometry(120, 72), apM); AP.rotation.x = -Math.PI / 2; AP.receiveShadow = true; AP.renderOrder = -2; scene.add(AP);

  function use(k, force) { if (cur === k && !force) return; cur = k; const t = get(k); scene.environment = t; scene.background = t; }
  function light() { const d = isDark(), h = cur === 'hall'; scene.backgroundBlurriness = h ? 0.075 : mode === 'fus' ? 0.05 : 0.02; scene.backgroundIntensity = d ? (h ? 0.3 : 0.2) : (h ? 0.95 : 0.9); renderer.toneMappingExposure = d ? (h ? 0.8 : 0.72) : (h ? 1.0 : 0.95); hemiL.intensity = d ? 0.1 : h ? 0.22 : 0.4; keyL.intensity = d ? (h ? 1.4 : 1.0) : (h ? 1.5 : 2.0); keyL.color.setHex(d && !h ? 0xcfe0ff : h ? 0xfff1de : 0xfff3e0); const inn = mode === 'fus' && (S.view === 'in' || S.view === 'near'); rimL.intensity = inn ? 1.35 : h ? 0.5 : 0.15; rimL.color.setHex(inn ? 0xfff0dc : 0x9cc8ff); rimL.position.set(...(inn ? [-14, 16, -30] : [-10, 4, -8])); }
  themeHooks.push(light);
  return {
    set(m, y) { mode = m; const out = m === 'fus' || m === 'air'; use(out ? 'field' : 'hall'); TB.visible = !out; AP.visible = out; TB.position.y = y; lk = ''; MAT.position.set(0, 0, -2.5); MAT.visible = m === 'ndt' || m === 'rep' || m === 'cmp'; uK.value = m === 'fus' ? 10 : 1; uL.value = m === 'fus' ? 16 : 0; AP.scale.setScalar(uK.value); AP.position.y = m === 'fus' ? y : 0; light(); },
    /* Ansicht: von unten ohne Bank, im Rumpf mit Kabinenlicht */
    look() { const k = mode + S.view; if (k === lk) return; lk = k; TB.visible = cur === 'hall' && !(mode === 'hit' && S.view === 'back'); light(); }
  };
})();
