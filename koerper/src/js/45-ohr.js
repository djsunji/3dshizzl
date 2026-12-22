// Das rechte Ohr von vorn, im Schnitt durch das Schläfenbein: Ohrmuschel, Gehörgang, Trommelfell, Hammer, Amboss, Steigbügel,
// Schnecke mit Basilarmembran und Haarzellen, Bogengänge und Ohrtrompete (Eustachische Röhre) zum Rachen. Aussen = links.
// Eine Einheit sind etwa 2,5 cm (Länge des Gehörgangs); Trommelfell und Knöchelchen sind grösser gezeichnet.
const EARG = group(scene); EARG.visible = false;
const CANAL = [[-1.75, 0.02, 0, 0.27], [-1.42, 0.07, 0, 0.2], [-1.0, 0.1, 0, 0.17], [-0.5, 0.03, 0, 0.165], [0.02, 0, 0, 0.2]];
const TUBE_E = [[0.36, -0.3, 0, 0.085], [0.62, -0.55, 0, 0.055], [0.95, -0.82, 0, 0.05], [1.3, -1.08, 0, 0.1], [1.62, -1.24, 0, 0.17]];
const COCH = V(1.2, 0.06, 0.02), midEar = (x, y, z) => sEll(x, y, z, [0.33, 0.04, 0], [0.3, 0.42, 0.26]);
const boneSdf = (x, y, z) => {
  let d = sBox(x, y, z, [0.2, -0.12, -0.36], [1.5, 1.2, 0.36], 0.09);
  d = Math.max(d, z - 0.0);
  const c = Math.min(sPath(x, y, z, CANAL, 0.17), midEar(x, y, z), sPath(x, y, z, TUBE_E, 0.05), sEll(x, y, z, [COCH.x, COCH.y, 0], [0.45, 0.44, 0.3]), sEll(x, y, z, [0.9, 0.62, 0], [0.4, 0.4, 0.27]));
  return smax(d, -c, 0.02);
};
let earBuilt = false, EARO = null;
function buildEar() {
  if (earBuilt) return; earBuilt = true;
  const cav = (x, y, z) => Math.min(sPath(x, y, z, CANAL, 0.17), midEar(x, y, z), sPath(x, y, z, TUBE_E, 0.05), sEll(x, y, z, [COCH.x, COCH.y, 0], [0.45, 0.44, 0.3]), sEll(x, y, z, [0.9, 0.62, 0], [0.4, 0.4, 0.27]));
  const bone = new T.Mesh(netz(boneSdf, [-1.36, -1.38, -0.76], [1.76, 1.14, 0.05], 0.028, (x, y, z, nx, ny, nz) => {
    const n = Math.sin(x * 53 + Math.sin(y * 47) * 2) * Math.sin(y * 59 + Math.sin(x * 31) * 2), c = cav(x, y, z);
    if (nz > 0.55 && z > -0.03) { const skin = -1.3 - x > -0.13 || (x < -0.45 && c < 0.07) || y < -1.18; if (skin) return n > 0.3 ? '#d99a86' : '#e2a893'; if (c < 0.05 && x > -0.1) return '#f3e4c8'; return '#ecd9b4'; }
    if (c < 0.05) return x < 0.02 ? '#e6ad98' : x > 1.5 ? '#d7867c' : '#e39a90';
    return '#dfa58f';
  }), wetMat({ clearcoat: 0.15, roughness: 0.6 })); EARG.add(bone);
  // Schwammiger Knochen: Poren aus Zellrauschen auf der Schnittfläche
  bone.material.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vO; varying float vCut;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; vCut = step(0.55, normal.z) * step(-0.05, position.z);');
    s.fragmentShader = `varying vec3 vO; varying float vCut; vec2 h2(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float pore(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), r = g + h2(i + g) - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b) - sqrt(a); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float yel = smoothstep(0.02, 0.12, diffuseColor.g - diffuseColor.b) * smoothstep(0.45, 0.6, diffuseColor.g) * smoothstep(0.9, 1.0, vCut); float po = smoothstep(0.1, 0.32, pore(vO.xy * 15.0)); diffuseColor.rgb *= mix(1.0, mix(1.06, 0.66, po), yel);`);
  };
  // Ohrmuschel: flache Schale mit äusserer Leiste, innerer Falte, Ohrläppchen und Mulde vor dem Gehörgang
  const helix = []; for (let i = 0; i <= 22; i++) { const a = 0.35 + i / 22 * 4.5; helix.push([-1.72 - 0.05 * Math.sin(a), 0.2 + 0.74 * Math.sin(a) * (Math.sin(a) < 0 ? 0.9 : 1), -0.1 + 0.44 * Math.cos(a), 0.062]); }
  const anti = []; for (let i = 0; i <= 14; i++) { const a = 0.9 + i / 14 * 3.3; anti.push([-1.72, 0.2 + 0.48 * Math.sin(a), -0.08 + 0.26 * Math.cos(a), 0.055]); }
  const pin = new T.Mesh(netz((x, y, z) => {
    let d = smax(sEll(x, y, z, [-1.5, 0.16, -0.1], [0.2, 0.8, 0.46]), -sEll(x, y, z, [-1.92, 0.2, -0.08], [0.36, 0.62, 0.33]), 0.06);
    d = smin(d, sPath(x, y, z, helix, 0.062), 0.05); d = smin(d, sPath(x, y, z, anti, 0.055), 0.05); d = smin(d, sEll(x, y, z, [-1.62, -0.62, -0.02], [0.09, 0.2, 0.17]), 0.08); d = smin(d, sEll(x, y, z, [-1.66, 0.02, 0.27], [0.07, 0.11, 0.07]), 0.06);
    return smax(d, -sPath(x, y, z, CANAL.slice(0, 3), 0.17), 0.04);
  }, [-1.95, -0.95, -0.72], [-1.22, 1.12, 0.48], 0.03), new T.MeshPhysicalMaterial({ color: lin('#e8b39c'), roughness: 0.6, clearcoat: 0.12 })); EARG.add(pin);

  // Trommelfell: Kegel, Verschiebung kommt aus dem Zustand
  const DR = 0.205, dg = new T.CircleGeometry(DR, 48, 0, TAU), rings = 14, dp = [], di = [], K = 40; dp.push(0, 0, 0); for (let i = 1; i <= rings; i++) for (let j = 0; j < K; j++) { const r = i / rings, a = j / K * TAU; dp.push(0, Math.cos(a) * r * DR, Math.sin(a) * r * DR); }
  for (let j = 0; j < K; j++) di.push(0, 1 + j, 1 + (j + 1) % K); for (let i = 0; i < rings - 1; i++) for (let j = 0; j < K; j++) { const a = 1 + i * K + j, b = 1 + i * K + (j + 1) % K; di.push(a, a + K, b, b, a + K, b + K); }
  dg.dispose(); const drumG = new T.BufferGeometry(); drumG.setAttribute('position', new T.Float32BufferAttribute(dp, 3)); drumG.setIndex(di);
  const DM = new T.MeshPhysicalMaterial({ color: lin('#e9d3c4'), roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.82, side: T.DoubleSide }), drum = new T.Mesh(drumG, DM); drum.rotation.z = -0.22; EARG.add(drum);
  const ring = mesh(new T.TorusGeometry(DR, 0.014, 10, 48), mStd('#d8a58d', { roughness: 0.5 }), drum, null, [0, Math.PI / 2, 0]);
  function setDrum(off) { const p = drumG.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getY(i), p.getZ(i)) / DR; p.setX(i, 0.07 * (1 - r) + off * (1 - r * r)); } p.needsUpdate = true; drumG.computeVertexNormals(); }

  // Gehörknöchelchen
  const BONE = new T.MeshPhysicalMaterial({ color: lin('#fbf2de'), roughness: 0.35, clearcoat: 0.6 }), os = f => netz(f, [-0.1, -0.2, -0.12], [0.66, 0.42, 0.12], 0.0115);
  const mal = group(EARG), inc = group(EARG), sta = group(EARG);
  mal.add(new T.Mesh(os((x, y, z) => { let d = sCap(x, y, z, [0.075, -0.05, 0], [0.12, 0.15, 0], 0.017, 0.026); d = smin(d, sEll(x, y, z, [0.155, 0.27, 0], [0.056, 0.066, 0.052]), 0.05); return smin(d, sCap(x, y, z, [0.12, 0.14, 0], [0.07, 0.17, 0], 0.012, 0.006), 0.015); }), BONE));
  inc.add(new T.Mesh(os((x, y, z) => { let d = sEll(x, y, z, [0.255, 0.265, 0], [0.062, 0.055, 0.046]); d = smin(d, sCap(x, y, z, [0.29, 0.25, 0], [0.325, 0.05, 0], 0.03, 0.014), 0.04); d = smin(d, sCap(x, y, z, [0.325, 0.045, 0], [0.365, 0.035, 0], 0.014, 0.018), 0.015); return smin(d, sCap(x, y, z, [0.28, 0.28, 0], [0.37, 0.31, 0], 0.03, 0.01), 0.03); }), BONE));
  sta.add(new T.Mesh(os((x, y, z) => { let d = sEll(x, y, z, [0.405, 0.03, 0], [0.024, 0.024, 0.024]); d = smin(d, Math.min(sPath(x, y, z, [[0.42, 0.035, 0], [0.48, 0.085, 0], [0.56, 0.09, 0]], 0.0105), sPath(x, y, z, [[0.42, 0.025, 0], [0.48, -0.025, 0], [0.56, -0.03, 0]], 0.0105)), 0.012); return smin(d, sEll(x, y, z, [0.572, 0.03, 0], [0.013, 0.082, 0.05]), 0.01); }), BONE));

  // Schnecke: 2,6 Windungen, vorn offen, innen das Band der Basilarmembran in Farben (hoch an der Basis, tief an der Spitze)
  const spir = u => { const a = Math.PI + u * 2.6 * TAU, r = lerp(0.38, 0.055, Math.pow(u, 0.86)); return V(COCH.x + r * Math.cos(a), COCH.y - r * Math.sin(a) * -1, COCH.z + u * 0.24 - 0.02); };
  const rad = u => lerp(0.088, 0.04, u), hue = u => new T.Color().setHSL(0.78 * (1 - u) * 0.98, 0.85, 0.52);
  const NS = 260, sp = [], sn = [], si = [], KS = 16;
  for (let i = 0; i <= NS; i++) { const u = i / NS, c = spir(u), t = spir(Math.min(1, u + 0.004)).sub(spir(Math.max(0, u - 0.004))).normalize(), z = V(0, 0, 1), o = t.clone().cross(z).normalize(), w = o.clone().cross(t); for (let j = 0; j <= KS; j++) { const a = Math.PI * (0.92 + 1.16 * j / KS), n = o.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a) * (w.z > 0 ? 1 : -1)), r = rad(u) * 1.02; sp.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r); sn.push(-n.x, -n.y, -n.z); if (i < NS && j < KS) { const q = i * (KS + 1) + j; si.push(q, q + 1, q + KS + 1, q + 1, q + KS + 2, q + KS + 1); } } }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); sg.setAttribute('normal', new T.Float32BufferAttribute(sn, 3)); sg.setIndex(si);
  EARG.add(new T.Mesh(sg, new T.MeshPhysicalMaterial({ color: lin('#d9b7c9'), roughness: 0.4, clearcoat: 0.5, side: T.DoubleSide })));
  const NB = 520, bp = new Float32Array((NB + 1) * 6), bc = new Float32Array((NB + 1) * 6), bi = [], base = [];
  for (let i = 0; i <= NB; i++) { const u = i / NB, c = spir(u), t = spir(Math.min(1, u + 0.004)).sub(spir(Math.max(0, u - 0.004))).normalize(), o = t.clone().cross(V(0, 0, 1)).normalize(), h = hue(u).convertSRGBToLinear(); base.push({ c, o, r: rad(u), h }); if (i < NB) { const q = i * 2; bi.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3)); bg.setAttribute('color', new T.BufferAttribute(bc, 3)); bg.setIndex(bi);
  EARG.add(new T.Mesh(bg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false })));
  // Haarzellen auf dem Band: abgestorbene liegen grau und kurz
  const NH = 190, hair = new T.InstancedMesh(new T.CylinderGeometry(0.0035, 0.006, 1, 7).translate(0, 0.5, 0).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), NH); hair.frustumCulled = false; EARG.add(hair);
  // Bogengänge und Nerv
  const cm = new T.MeshPhysicalMaterial({ color: lin('#cfb3d6'), roughness: 0.35, clearcoat: 0.6 });
  for (const [r, p] of [[[0.3, 0.7, 0.2], [0.86, 0.68, 0]], [[0.2, -0.6, 0.6], [0.98, 0.66, 0]], [[1.35, 0.1, 0], [0.9, 0.55, 0.02]]]) mesh(new T.TorusGeometry(0.17, 0.03, 14, 60), cm, EARG, p, r);
  mesh(new T.SphereGeometry(0.11, 28, 20), cm, EARG, [0.79, 0.34, 0]).scale.set(0.95, 1.2, 0.9); const wn = mesh(new T.SphereGeometry(0.075, 24, 16), cm, EARG, [0.69, 0.06, -0.02]); wn.scale.set(1, 1.35, 0.9);
  const nm = mStd('#f2c94c', { roughness: 0.45 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; pipe([[COCH.x + 0.03 * Math.cos(a), COCH.y + 0.03 * Math.sin(a), -0.04], [1.36, 0.06 + 0.03 * Math.sin(a), -0.24], [1.6 + 0.02 * Math.cos(a), 0.12 + 0.045 * Math.sin(a), -0.2 + 0.03 * Math.cos(a)], [2.05, 0.2 + 0.045 * Math.sin(a), -0.1 + 0.03 * Math.cos(a)]], 0.02, nm, EARG); }
  // Ohrtrompete: weiches Stück, das zuklappt oder sich öffnet
  const flapM = new T.MeshPhysicalMaterial({ color: lin('#d9736c'), roughness: 0.4, clearcoat: 0.6 }), flaps = [-1, 1].map(s => { const c = curveOf([[0.7, -0.62, 0], [0.95, -0.82, 0], [1.2, -1.0, 0]]), m = new T.Mesh(new T.TubeGeometry(c, 24, 0.036, 12, false), flapM); EARG.add(m); return { m, s }; });
  const mucus = new T.Mesh(new T.TubeGeometry(curveOf([[0.62, -0.555, 0], [0.95, -0.82, 0], [1.26, -1.05, 0]]), 24, 0.075, 14, false), new T.MeshPhysicalMaterial({ color: lin('#b7c96a'), roughness: 0.2, clearcoat: 1, transparent: true, opacity: 0.8 })); EARG.add(mucus);
  // Luft: Teilchen im Gehörgang (und davor) und im Mittelohr
  const NA = 1500, NM = 420, rnd = rng(91), aP = [], ag = new T.BufferGeometry(), ap = new Float32Array((NA + NM) * 3), ac = new Float32Array((NA + NM) * 3);
  const cc = new T.CatmullRomCurve3(CANAL.map(p => V(p[0], p[1], p[2]))), CN = 60, cpt = cc.getSpacedPoints(CN);
  for (let i = 0; i < NA; i++) { const u = rnd(); aP.push({ u: u * 1.9 - 0.9, a: rnd() * TAU, r: Math.sqrt(rnd()) }); }
  const mP = []; while (mP.length < NM) { const x = 0.05 + rnd() * 0.56, y = -0.36 + rnd() * 0.8, z = rnd() * 0.4 - 0.2; if (midEar(x, y, z) < -0.02) mP.push([x, y, z, rnd()]); }
  ag.setAttribute('position', new T.BufferAttribute(ap, 3)); ag.setAttribute('color', new T.BufferAttribute(ac, 3));
  const airM = new T.PointsMaterial({ size: 0.028, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, map: (() => { const c = canvasTex(64, 64), g = c.g.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 64, 64); return c.t; })(), toneMapped: false }), air = new T.Points(ag, airM); air.frustumCulled = false; EARG.add(air);

  // Ohrstöpsel aus Schaumstoff
  const plug = new T.Mesh(new T.TubeGeometry(curveOf([[-1.62, 0.04, 0], [-1.4, 0.072, 0], [-1.12, 0.09, 0]]), 20, 0.168, 28, false), new T.MeshStandardMaterial({ color: lin('#f08a24'), roughness: 0.95 })); EARG.add(plug);
  for (const [x, y] of [[-1.62, 0.04], [-1.12, 0.09]]) { const c = new T.Mesh(new T.SphereGeometry(0.168, 28, 16), plug.material); c.position.set(x, y, 0); c.scale.x = 0.4; plug.add(c); } plug.visible = false;
  EARO = {
    drum, DM, spir,
    // st: { ph Phase der Welle, amp 0…1, x Ort auf der Membran (0 Spitze … 1 Basis), off Trommelfell, open 0…1, cold, dens Mittelohr, dc Druck aussen (1 = Meereshöhe), hl Fall des Hörverlusts, red Entzündung }
    set(st) {
      const v = Math.sin(st.ph) * st.amp, k = 0.02 * v;
      setDrum(st.off + k); DM.color.copy(lin('#e9d3c4')).lerp(lin('#d23b34'), st.red);
      mal.position.x = k * 0.8 + st.off * 0.62; mal.rotation.z = -0.1 * v * 0.5; inc.position.x = k * 0.7 + st.off * 0.34; inc.rotation.z = 0.05 * v * 0.5; sta.position.x = k * 0.6 + st.off * 0.14;
      // Wanderwelle: wächst von der Basis (u = 0) bis zum Ort der Frequenz, dann bricht sie ab
      const up = 1 - st.x, L = clamp(st.amp * 1.3, 0, 1);
      for (let i = 0; i <= NB; i++) {
        const u = i / NB, q = base[i], env = u < up ? Math.exp(-Math.pow((u - up) / 0.11, 2)) : Math.exp(-Math.pow((u - up) / 0.028, 2)), pre = u < up ? 0.16 : 0, w = st.wave * L * (env + pre * Math.min(1, u * 12)) * Math.sin(st.ph - (u - up) * 95 * (1 + u)), hot = st.wave * L * env;
        const f = R.freqAt(1 - u), dead = st.hl === 'noise' ? clamp((R.loss('noise', f) - 16) / 40, 0, 1) : st.hl === 'age' ? clamp((R.loss('age', f) - 12) / 40, 0, 1) : 0;
        for (const s of [0, 1]) { const o = i * 6 + s * 3, r = (s ? 0.86 : -0.86) * q.r; bp[o] = q.c.x + q.o.x * r; bp[o + 1] = q.c.y + q.o.y * r; bp[o + 2] = q.c.z + w * 0.05 + 0.004; const g = 0.42 + hot * 0.9; bc[o] = lerp(q.h.r, 0.16, dead * 0.8) * g + hot * 0.35; bc[o + 1] = lerp(q.h.g, 0.16, dead * 0.8) * g + hot * 0.35; bc[o + 2] = lerp(q.h.b, 0.17, dead * 0.8) * g + hot * 0.3; }
      }
      bg.attributes.position.needsUpdate = bg.attributes.color.needsUpdate = true;
      const m4 = new T.Matrix4(), qt = new T.Quaternion(), sc = V(), p = V(), ax = V(), alive = lin('#fff6df'), gone = lin('#5b4a50'), c = new T.Color();
      for (let i = 0; i < NH; i++) { const u = (i + 0.5) / NH, b = base[Math.round(u * NB)], f = R.freqAt(1 - u), ls = st.hl === 'noise' || st.hl === 'age' ? R.loss(st.hl, f) : 0, dead = ls > 14 && ((i * 37) % 100) / 100 < (ls - 12) / 42; const o = i * 0 + Math.round(u * NB) * 6 + 2; p.set(b.c.x, b.c.y, bp[o]); ax.copy(b.o); qt.setFromAxisAngle(ax, dead ? 1.25 : 0); sc.set(1, 1, dead ? 0.028 : 0.055 * (0.6 + b.r * 6)); m4.compose(p, qt, sc); hair.setMatrixAt(i, m4); hair.setColorAt(i, c.copy(dead ? gone : alive)); }
      hair.instanceMatrix.needsUpdate = true; hair.instanceColor.needsUpdate = true;
      for (const f of flaps) { const g = 0.034 + 0.03 * st.open; f.m.position.set(0.6 * g * f.s, 0.8 * g * f.s, 0); f.m.scale.set(1, 1, 1); } mucus.visible = st.cold; plug.visible = !!st.plug;
      // Schall in Luft: Teilchen schwingen hin und her, Verdichtungen wandern zum Trommelfell
      const kx = st.kx, cA = st.dark ? [0.62, 0.82, 1] : [0.05, 0.3, 0.62], cB = st.dark ? [1, 0.62, 0.35] : [0.85, 0.22, 0.05], nOut = Math.round(NA * clamp(st.dc, 0.4, 1));
      for (let i = 0; i < NA; i++) { const P = aP[i]; let u = P.u; const am = st.plug && u < 0.25 ? st.ampOut : st.amp; const s = Math.sin(st.ph - u * kx + kx), d = am * 0.055 * Math.cos(st.ph - u * kx + kx); u = Math.min(0.985, u + d); let x, y, z; if (u >= 0) { const a = u * CN, q = Math.floor(a), A = cpt[q], B = cpt[Math.min(CN, q + 1)], e = a - q, rr = (u < 0.35 ? lerp(0.23, 0.15, u / 0.35) : 0.145) * P.r; x = lerp(A.x, B.x, e); y = lerp(A.y, B.y, e) + Math.cos(P.a) * rr; z = Math.sin(P.a) * rr * 0.9; } else { const rr = P.r * (0.23 - u * 0.75); x = -1.75 + u * 1.5; y = 0.02 + Math.cos(P.a) * rr; z = Math.sin(P.a) * rr * 0.8; }
        const vis = i < nOut ? 1 : 0; ap[i * 3] = vis ? x : 99; ap[i * 3 + 1] = y; ap[i * 3 + 2] = z; const h = am > 0.01 ? smooth(s, 0.1, 1) * Math.min(1, am * 1.6) : 0; for (let c3 = 0; c3 < 3; c3++) ac[i * 3 + c3] = lerp(cA[c3], cB[c3], h); }
      const nm2 = Math.round(NM * 0.62 * clamp(st.dens, 0.2, 1.6)); for (let i = 0; i < NM; i++) { const P = mP[i], o = (NA + i) * 3, j = st.jit; ap[o] = i < nm2 ? P[0] + 0.006 * Math.sin(j * 3 + P[3] * 40) : 99; ap[o + 1] = P[1] + 0.006 * Math.cos(j * 2.6 + P[3] * 60); ap[o + 2] = P[2]; for (let c3 = 0; c3 < 3; c3++) ac[o + c3] = st.dark ? [0.55, 1, 0.75][c3] : [0.0, 0.42, 0.25][c3]; }
      ag.attributes.position.needsUpdate = ag.attributes.color.needsUpdate = true;
    },
  };
}
