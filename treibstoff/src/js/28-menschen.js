// Menschen als Instanzen (Skelett aus notfall/): Betanker, Piloten, Kabinenbesatzung und Fluggäste.
function merge(L) { const P = [], N = []; for (let g of L) { if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals(); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return o; }
const NP = 46, HIP = 0.88;
const HM = (function () {
  const cap = (r, l, y, sx, sz) => { const g = new T.CapsuleGeometry(r, l, 3, 9); g.scale(sx || 1, 1, sz || 1); g.translate(0, y, 0); return g; };
  const G = {
    torso: merge([cap(0.135, 0.34, 0.3, 0.85, 1.3), cap(0.12, 0.08, 0.02, 1, 1.25)]), vest: merge([cap(0.15, 0.2, 0.34, 1.15, 1.32), (() => { const g = new T.TorusGeometry(0.105, 0.05, 8, 16); g.rotateX(Math.PI / 2); g.translate(0.02, 0.57, 0); return g; })()]),
    head: merge([cap(0.1, 0.05, 0.75, 0.95, 0.84), cap(0.045, 0.06, 0.6)]), hair: (() => { const g = new T.SphereGeometry(0.112, 14, 8, 0, TAU, 0, Math.PI * 0.56); g.rotateZ(0.42); g.translate(-0.014, 0.79, 0); return g; })(),
    arm: merge([cap(0.045, 0.22, -0.13), (() => { const g = cap(0.038, 0.2, -0.13); g.rotateZ(0.35); g.translate(0, -0.27, 0); return g; })()]), hand: (() => { const g = new T.SphereGeometry(0.045, 8, 6); g.translate(0.095, -0.53, 0); return g; })(),
    thigh: cap(0.075, 0.3, -0.2), shin: cap(0.055, 0.3, -0.2), shoe: (() => { const g = new T.BoxGeometry(0.25, 0.08, 0.095); g.translate(0.055, -0.42, 0); return g; })(),
  };
  const n2 = { arm: 1, hand: 1, thigh: 1, shin: 1, shoe: 1 }, IM = {};
  for (const k in G) { const m = new T.InstancedMesh(G[k], mStd('#ffffff', { roughness: k === 'vest' ? 0.45 : 0.8 }), NP * (n2[k] ? 2 : 1)); m.frustumCulled = false; m.castShadow = k === 'torso' || k === 'head' || k === 'thigh' || k === 'shin'; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.renderOrder = 1; scene.add(m); IM[k] = m; }
  const SK = ['#e0b896', '#d2a27c', '#b98a68', '#8d5b3e', '#6d4630', '#efcdb0'], HA = ['#2a1c14', '#5a3d24', '#1a1512', '#8a6a42', '#b9b3aa', '#3a2a1e'], P2 = [];
  // Kleidung: Betanker in Orange mit Weste, Piloten mit weissem Hemd, Kabine in Weinrot, Fluggäste bunt
  const SH = ['#4c6f9c', '#9b4a55', '#c9c4b6', '#4d7a60', '#d0a24a', '#6b5f8f', '#2f3b4c', '#b7683f'];
  for (let i = 0; i < NP; i++) { const col = (k, hex) => { const q = lin(hex); if (n2[k]) { IM[k].setColorAt(2 * i, q); IM[k].setColorAt(2 * i + 1, q); } else IM[k].setColorAt(i, q); }, role = i < 3 ? 'fuel' : i < 6 ? 'pilot' : i < 10 ? 'crew' : 'pax';
    const sh = { fuel: '#2b3a55', pilot: '#f3f5f7', crew: '#a3174f', pax: SH[i % 8] }[role], tr = role === 'pax' ? ['#2b3340', '#3d4048', '#6e5f4b'][i % 3] : '#1c2433', sk = SK[(i * 5 + 1) % 6];
    col('torso', sh); col('arm', sh); col('head', sk); col('hand', role === 'fuel' ? '#e07a1a' : sk); col('hair', role === 'fuel' ? '#f2c21a' : HA[(i * 7) % 6]); col('thigh', tr); col('shin', tr); col('shoe', '#191b1f'); col('vest', '#ff7a1a'); P2.push({ sz: 0.96 + (i * 37 % 10) / 100 }); }
  const B = new T.Matrix4(), L = new T.Matrix4(), M = new T.Matrix4(), qy = new T.Quaternion(), qz = new T.Quaternion(), ax = V(0, 1, 0), az = V(0, 0, 1), one = V(1, 1, 1), Z = new T.Matrix4().makeScale(0, 0, 0), sc = V(1, 1, 1), pp = V(0, 0, 0);
  const setK = (k, i, m) => IM[k].setMatrixAt(i, m);
  // p Hüfte (Welt oder mit Rahmen F), yaw um y (0 = +x), lean nach vorn, o: { th:[l,r], kn:[l,r], ar:[l,r], vest 0…1 } Winkel in rad nach vorn
  function set(i, p, yaw, lean, o, F) {
    qy.setFromAxisAngle(ax, yaw); qz.setFromAxisAngle(az, -lean); B.compose(p, qy.multiply(qz), sc.setScalar(P2[i].sz)); if (F) B.premultiply(F);
    setK('torso', i, B); setK('head', i, B); if (o.hood) setK('hair', i, Z); else setK('hair', i, B);
    if (o.vest > 0) { M.copy(B); L.makeScale(0.7 + 0.42 * o.vest, 1, 0.75 + 0.3 * o.vest); M.multiply(L); setK('vest', i, M); } else setK('vest', i, Z);
    for (let s = 0; s < 2; s++) { const z = s ? 1 : -1, j = 2 * i + s;
      qz.setFromAxisAngle(az, o.ar[s]); L.compose(pp.set(0, 0.5, z * 0.205), qz, one); M.multiplyMatrices(B, L); setK('arm', j, M); setK('hand', j, M);
      qz.setFromAxisAngle(az, o.th[s] + lean); L.compose(pp.set(0, 0, z * 0.09), qz, one); M.multiplyMatrices(B, L); setK('thigh', j, M);
      qz.setFromAxisAngle(az, -o.kn[s]); L.compose(pp.set(0, -0.42, 0), qz, one); M.multiply(L); setK('shin', j, M); setK('shoe', j, M); }
  }
  function hide(i) { for (const k in IM) if (n2[k]) { setK(k, 2 * i, Z); setK(k, 2 * i + 1, Z); } else setK(k, i, Z); }
  const POSE = { sit: { th: [1.45, 1.45], kn: [1.4, 1.4], ar: [0.45, 0.45], vest: 0 }, stand: { th: [0, 0], kn: [0, 0], ar: [0.05, 0.05], vest: 0 }, watch: { th: [0.03, -0.03], kn: [0, 0], ar: [0.9, 0.35], vest: 1 }, reach: { th: [0.05, -0.05], kn: [0, 0], ar: [2.5, 2.3], vest: 1 }, pour: { th: [0.12, 0.02], kn: [0.1, 0], ar: [1.25, 1.1], vest: 1 } };
  const done = () => { for (const k in IM) IM[k].instanceMatrix.needsUpdate = true; };
  return { IM, set, hide, POSE, done };
})();
const CREWG = glasBesatzung(T, HM, { [4]: { tint: '#8fc0ff', stripes: 4, headset: true }, [3]: { tint: '#74dcc6', stripes: 3, headset: true } }, { low: matchMedia('(pointer: coarse)').matches, linear: true, parent: scene });   // Piloten durchsichtig, siehe gemeinsam/glas-besatzung.js
for (let i = 0; i < NP; i++) HM.hide(i); HM.done(); const HMG = v => { for (const k in HM.IM) HM.IM[k].visible = v; };
