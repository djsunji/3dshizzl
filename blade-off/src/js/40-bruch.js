// Das Triebwerk: Dejans LEAP-1A (../../a321neo/leap1a-geo.js). Vorn löst sich eine Fanschaufel (Rechnung R.release), das Gehäuse schwingt (R.ring),
// danach läuft der Fan unwuchtig, bis die Sicherung am Lager 1 bricht (R.run). Zwei Teile der Seite teilen sich dieses Triebwerk: fbo und imb.
const KE = 6, A0 = -62 * DEG, FANX = 0.165, PIV = 0.79, XB = 0.435, EXAG = 5; // A0: Uhrlage der Schaufel beim Bruch (rechts oben von vorn), EXAG: Kreisbahn vergrössert
const P3 = (s, r, a) => V(s, r * Math.cos(a), -r * Math.sin(a)), E3 = (s, r, a) => P3(s, r, a || 0).multiplyScalar(KE);
let ENGU = null;
const RELS = {}, relOf = n => RELS[n] || (RELS[n] = R.release(n / 100));
/* Verformung des Gehäuses im Vertex-Shader: Summe der Ringformen, am stärksten in der Fanebene */
const RING = { uRc: { value: new Float32Array(R.NM * 2) }, uRk: { value: 1 }, uRg: { value: 0 } };
function ringLook(m) {
  const ob = m.onBeforeCompile; m.onBeforeCompile = function (s, r) {
    ob.call(m, s, r); Object.assign(s.uniforms, RING);
    s.vertexShader = `uniform float uRc[${R.NM * 2}]; uniform float uRk; varying float vRw;\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float ra = length(position.yz), a = atan(-position.z, position.y), w = 0.0; for (int j = 0; j < ${R.NM}; j++) { float n = float(j + 2); w += uRc[j * 2] * cos(n * a) + uRc[j * 2 + 1] * sin(n * a); }
        float x = position.x - 0.16; w *= exp(-x * x / (x < 0.0 ? 0.55 : 0.30)); vRw = w; transformed.yz += position.yz / max(ra, 0.01) * w * uRk; }`);
    s.fragmentShader = 'uniform float uRg; varying float vRw;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += uRg * (vRw > 0.0 ? vec3(1.0, 0.16, 0.02) : vec3(0.02, 0.22, 1.0)) * smoothstep(0.004, 0.045, abs(vRw));');
  }; m.customProgramCacheKey = () => 'ring'; m.needsUpdate = true;
}
/* Schaufel mit gezackter Bruchkante: aR = Höhe in der heilen Schaufel, aC = Lage in der Tiefe */
const JAG = 'float jag(float c, float k){ return 0.020 * sin(c * 31.0 + k * 5.1) + 0.013 * sin(c * 73.0 + k * 9.7) + 0.007 * sin(c * 171.0 + k * 3.3); }\n';
function shardMat(base, lo, hi, kl, kh) {
  const m = base.clone(); m.userData = {}; m.clippingPlanes = null; m.uniformsX = { uLo: { value: lo }, uHi: { value: hi }, uKl: { value: kl }, uKh: { value: kh }, uBr: { value: new T.Vector2(1, 1) }, uTi: { value: 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.uniformsX); s.vertexShader = 'attribute float aR; attribute float aC; varying float vR; varying float vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vR = aR; vC = aC;');
    s.fragmentShader = 'uniform float uLo, uHi, uKl, uKh, uTi; uniform vec2 uBr; varying float vR; varying float vC;\n' + JAG + s.fragmentShader.replace('#include <color_fragment>', `float eL = vR - uLo - jag(vC, uKl), eH = uHi + jag(vC, uKh) - vR; if (eL < 0.0 || eH < 0.0) discard;
      #include <color_fragment>
      { diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.05, 0.20), uTi); float e = min(eL + 1.0 - uBr.x, eH + 1.0 - uBr.y); diffuseColor.rgb = mix(vec3(0.36, 0.37, 0.38), diffuseColor.rgb, smoothstep(0.0, 0.022, e)); if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.045, 0.045, 0.05); }`); };
  m.customProgramCacheKey = () => 'shard'; return m;
}
function makeEng() {
  if (ENGU) return ENGU; const g = group(scene), U = ENGU = { g }, e = group(g); e.scale.setScalar(KE); const LEAP = window.buildLEAP1A(Math.min(2, devicePixelRatio || 1)), BY = LEAP.byId; e.add(LEAP.root); U.BY = BY;
  const CUT = [new T.Plane(V(0, 0, -1), 0)]; LEAP.getFlame().clippingPlanes = CUT;
  ['fire', 'start', 'mounts', 'pylon', 'oil', 'agb', 'eec', 'fuel', 'acc', 'sens', 'bleed', 'ign', 'brg'].forEach(k => { if (BY[k]) BY[k].g.visible = false; });
  // Gehäuse: Belag über den Schaufeln deutlich grün, Gondel im Navy der Lackierung
  const CASE = ['fancase', 'inlet', 'fancowl']; CASE.forEach(k => { BY[k].g.traverse(o => { if (o.isInstancedMesh) o.visible = false; }); BY[k].mats.forEach(ringLook); });
  const navy = lin('#27457c'); for (const id of ['inlet', 'fancowl', 'reverser']) { const c = BY[id], was = lin(new T.Color(c.color)); c.mats.forEach(m => { if (Math.abs(m.color.r - was.r) < 0.02 && Math.abs(m.color.b - was.b) < 0.02) m.color.copy(navy); }); }
  BY.fancase.mats[0].color.copy(lin('#66727e')); BY.fancase.mats[1].color.copy(lin('#8fd0a4'));
  let cutK = null; const setCut = on => { if (cutK === on) return; cutK = on; LEAP.comps.forEach(c => c.mats.forEach(m => { if (m.userData.clip) { m.clippingPlanes = on ? CUT : null; m.needsUpdate = true; } })); };

  const cutBo = on => { if (cutBo.k === on) return; cutBo.k = on; BY.booster.mats.forEach(m => { m.side = T.DoubleSide; m.clippingPlanes = on ? CUT : null; m.needsUpdate = true; }); }; // Verdichtertrommel aufgeschnitten: Blick auf Lager 1

  /* Fan: Schaufel 0 bricht, die drei folgenden werden beschädigt */
  const fan = BY.fan, im = fan.rot.children.find(o => o.isInstancedMesh && o.count === 18), ZERO = new T.Matrix4().makeScale(0, 0, 0), M0 = [...Array(18)].map((_, i) => { const m = new T.Matrix4(); im.getMatrixAt(i, m); return m; });
  const bg = im.geometry.clone(), bp = bg.attributes.position, nV = bp.count; { const r = new Float32Array(nV), c = new Float32Array(nV); for (let i = 0; i < nV; i++) { r[i] = Math.hypot(bp.getY(i), bp.getZ(i)); c[i] = (bp.getX(i) + 0.1) / 0.55 + 0.7 * bp.getZ(i); } bg.setAttribute('aR', new T.BufferAttribute(r, 1)); bg.setAttribute('aC', new T.BufferAttribute(c, 1)); }
  const HURT = [[17, 7.4, 0.13, 10.4, 0.34], [16, 11.5, 0.07, 15.5, 0.17], [15, 16, 0.05, 24, 0.09]].map(([k, t1, d1, t2, d2], j) => { const m = shardMat(im.material, 0, 2, 0, k), q = new T.Mesh(bg, m); q.matrixAutoUpdate = false; q.matrix.copy(M0[k]); q.visible = false; q.castShadow = true; fan.rot.add(q); return { k, t1, d1, t2, d2, m, q }; });
  /* Bruchstücke */
  const SH = [], L = R.RN[1] - R.RN[0]; let shK = null;
  const build = rel => { if (shK === rel) return; shK = rel; SH.forEach(s => { e.remove(s.m); s.m.geometry.dispose(); }); SH.length = 0; rel.pieces.forEach(([a, b], i) => { const G = bg.clone(), lo = i ? (R.RN[a] + R.RN[a - 1]) / 2 : 0, hi = i < rel.pieces.length - 1 ? (R.RN[b] + R.RN[b + 1]) / 2 : 2, m = new T.Mesh(G, shardMat(im.material, lo, hi, a, b + 1)); m.material.uniformsX.uTi.value = 0.5; m.frustumCulled = false; m.castShadow = true; e.add(m); SH.push({ m, a, b, sp: (i % 2 ? 1 : -1) * (0.05 + 0.03 * i) }); }); };
  const no = im.geometry.attributes.normal, NX = new Float32Array(R.K), NY = NX.slice(), NZ = NX.slice(); U.mid = SH.map(() => V());
  const pose = (rel, ms) => {
    const { A, B, f } = rel.at(ms), ca = Math.cos(A0), sa = Math.sin(A0), pre = ms < R.T0 ? rel.w * (ms - R.T0) / 1000 : 0, cp = Math.cos(A0 + pre), sp = Math.sin(A0 + pre); for (let i = 0; i < R.K; i++) { const x = lerp(A.x[i * 2], B.x[i * 2], f), y = lerp(A.x[i * 2 + 1], B.x[i * 2 + 1], f); NX[i] = x * cp - y * sp; NY[i] = x * sp + y * cp; NZ[i] = lerp(A.z[i], B.z[i], f); }
    const cr = i => i < 0 || i > R.K - 2 || rel.brk[i] >= 0 && rel.brk[i] <= ms ? 1 : 0; SH.forEach(s => s.m.material.uniformsX.uBr.value.set(s.a ? cr(s.a - 1) : ms >= R.T0 ? 1 : 0, s.b < R.K - 1 ? cr(s.b) : 0));
    U.mid = SH.map(s => { let a = s.a, b = s.b; while (a > 0 && !(rel.brk[a - 1] >= 0 && rel.brk[a - 1] <= ms)) a--; while (b < R.K - 1 && !(rel.brk[b] >= 0 && rel.brk[b] <= ms)) b++; const free = a === s.a && b === s.b && SH.length > 1, tb = Math.max(a ? rel.brk[a - 1] : 0, b < R.K - 1 ? rel.brk[b] : 0), tu = free ? s.sp * smooth(ms - tb, 0, 14) * 5 : 0, ct = Math.cos(tu), st = Math.sin(tu), P = s.m.geometry.attributes.position, Q = s.m.geometry.attributes.normal, mi = V();
      for (let i = 0; i < nV; i++) { const u = (bp.getY(i) - R.RN[0]) / L, k = clamp(Math.floor(u), a, b - 1), w = u - k, dx = (NX[k + 1] - NX[k]), dy = (NY[k + 1] - NY[k]), l = Math.hypot(dx, dy) || 1, tx = dx / l, ty = dy / l; let q = -bp.getZ(i), sx = bp.getX(i) - FANX; const s2 = sx * ct - q * st * 0.35; q = sx * st * 0.35 + q * ct; const w1 = clamp(w, -3, 4), z = lerp(NZ[k], NZ[k + 1], clamp(w, 0, 1));
        const x = NX[k] + tx * w1 * L - ty * q, y = NY[k] + ty * w1 * L + tx * q; let rr = Math.hypot(x, y), kq = rr > 0.991 ? 0.991 / rr : 1; P.setXYZ(i, FANX + s2 + z, x * kq, -y * kq); const n1 = no.getY(i), n2 = -no.getZ(i); Q.setXYZ(i, no.getX(i), tx * n1 - ty * n2, -(ty * n1 + tx * n2)); }
      P.needsUpdate = Q.needsUpdate = true; const k = (s.a + s.b) >> 1; mi.set(FANX + NZ[k], NX[k], -NY[k]); s.m.visible = mi.x < 2.2 && mi.x > -1.2; return mi; });
  };
  /* Splitter: jeder Stoss wirft kleine Stücke, die im Kreis laufen und mit der Luft nach hinten ziehen */
  const NF = 900, FG = new T.BoxGeometry(1, 0.16, 0.6), FM = mStd('#2b3036', { metalness: 0.25, roughness: 0.55 }), FI = new T.InstancedMesh(FG, FM, NF); FI.instanceColor = new T.InstancedBufferAttribute(new Float32Array(NF * 3), 3); FI.frustumCulled = false; e.add(FI); let fk = null, FP = []; const fo = new T.Object3D(), fc = new T.Color();
  const seed = rel => { if (fk === rel) return; fk = rel; const rr = rng(77), H = rel.hits.filter(h => h.J > 3), sum = H.reduce((a, h) => a + Math.min(h.J, 160), 0); let i = 0, acc = 0; FP = []; for (const h of H) { acc += Math.min(h.J, 160) / sum * NF; while (i < acc && i < NF) { const li = rr(); FP.push({ t0: h.ms + rr() * 0.8, a: h.a + A0, w: rel.w * (0.35 + 0.5 * rr()), d: 0.02 + 0.32 * rr() * rr(), f: 60 + 160 * rr(), v: -14 + 26 * rr(), ac: 900 + 2600 * rr(), s: 0.006 + 0.026 * rr() ** 3, x: FANX - 0.1 + 0.22 * rr(), r1: rr() * 6, r2: rr() * 6, sp: 300 * (rr() - 0.5), li }); const q = FP[i]; fc.set(li < 0.62 ? '#30363d' : li < 0.78 ? '#c9d2da' : li < 0.94 ? '#8fd0a4' : '#ffb347').convertSRGBToLinear(); FI.setColorAt(i, fc); i++; } } FI.instanceColor.needsUpdate = true; };
  const chips = ms => { for (let i = 0; i < NF; i++) { const p = FP[i]; let vis = 0; if (p && ms > p.t0) { const t = (ms - p.t0) / 1000, x = p.x + p.v * t + 0.5 * p.ac * t * t; if (x < 2.3) { const a = p.a + p.w * t / (1 + 9 * t), r = 0.985 - p.d * Math.abs(Math.sin(p.f * t)); fo.position.set(x, r * Math.cos(a), -r * Math.sin(a)); fo.rotation.set(p.r1 + p.sp * t, p.r2 + p.sp * t * 0.7, 0); vis = p.s * smooth(ms - p.t0, 0, 0.3) * (x > 2 ? (2.3 - x) / 0.3 : 1); } } fo.scale.setScalar(vis || 1e-5); fo.updateMatrix(); FI.setMatrixAt(i, fo.matrix); } FI.instanceMatrix.needsUpdate = true; };
  /* Staub vom Belag, Blitz der Sprengladung */
  const PUF = [0, 1, 2, 3].map(() => haze(e, [FANX, 0, 0], [0.55, 0.6, 0.6], '#b9c4bd', { f: 7, k: 9, ball: 1 })); const FLS = haze(e, [FANX, 0, 0], [0.4, 0.4, 0.4], '#ffd9a0', { f: 6, k: 22, ball: 1 });
  const charge = group(e); rod(charge, [0.09, 0.305, 0], [0.26, 0.325, 0], 0.016, mStd('#f2c21a', { roughness: 0.4, emissive: '#8a5a00', emissiveIntensity: 0.4 }), 16); rod(charge, [0.0, 0.27, 0], [0.09, 0.305, 0], 0.004, mStd('#c8282c'), 8);

  /* Lager 1 mit Sicherung (LRD): Kegel innen am Lager, aussen am Fanrahmen, dazwischen Scherbolzen */
  const half = { a0: Math.PI / 2, len: Math.PI, seg: 96 }, onX = (p, m) => { const q = rev(p, m, half); q.rotation.z = -Math.PI / 2; return q; };
  const brg = group(e), gIn = group(brg), gOut = group(brg), mS = mStd('#8b97a3', { metalness: 0.7, roughness: 0.42 }), mG = mStd('#d9b040', { metalness: 0.9, roughness: 0.28 }), mF = mStd('#7c3aed', { metalness: 0.2, roughness: 0.4, emissive: '#5b21b6', emissiveIntensity: 0.5 }); [mS, mG].forEach(m => { m.side = T.DoubleSide; });
  gIn.add(onX([[0.122, 0.416], [0.134, 0.416], [0.134, 0.454], [0.122, 0.454]], mG)); gIn.add(onX([[0.134, 0.414], [0.146, 0.414], [0.150, 0.446], [0.196, 0.505], [0.214, 0.505], [0.214, 0.517], [0.190, 0.517], [0.140, 0.456], [0.134, 0.456]], mS));
  gOut.add(onX([[0.190, 0.519], [0.216, 0.519], [0.262, 0.582], [0.345, 0.700], [0.352, 0.700], [0.352, 0.714], [0.336, 0.714], [0.252, 0.592], [0.208, 0.531], [0.190, 0.531]], mS)); const b2 = group(e); b2.add(onX([[0.094, 0.772], [0.112, 0.772], [0.112, 0.808], [0.094, 0.808]], mG)); b2.add(onX([[0.112, 0.784], [0.122, 0.784], [0.330, 0.800], [0.330, 0.812], [0.112, 0.796]], mS));
  const pinI = [], pinO = []; for (let i = 0; i <= 10; i++) { const a = Math.PI + (i + 0.5) / 11 * Math.PI - Math.PI, p = [0.203 * Math.cos(a), -0.203 * Math.sin(a)]; pinI.push(rod(gIn, [0.496, p[0], p[1]], [0.518, p[0], p[1]], 0.0072, mF, 12)); pinO.push(rod(gOut, [0.518, p[0], p[1]], [0.540, p[0], p[1]], 0.0072, mF, 12)); } const FFL = haze(e, [0.52, 0, -0.1], [0.3, 0.6, 0.4], '#ffc58a', { f: 8, k: 12, ball: 1 });
  const balls = group(BY.fan.rot); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; rod(balls, [0.42, 0.1155 * Math.cos(a), 0.1155 * Math.sin(a)], [0.45, 0.1155 * Math.cos(a), 0.1155 * Math.sin(a)], 0.0085, MATS.bolt, 10); }
  // Niederdruckwelle hinten bleibt in ihrer Mitte
  { const c = BY.n1.rot.children[1]; if (c) BY.lpt.rot.add(c); }
  const TILT = ['spinner', 'fan', 'booster', 'n1'].map(k => BY[k].rot); TILT.forEach(r => { r.rotation.order = 'ZYX'; });
  const aU = arrow('#d6246e', 0.022), aF = arrow('#e8590c', 0.022); e.add(aU, aF); [aU, aF].forEach(a => { a.userData.sh.renderOrder = a.userData.hd.renderOrder = 9; a.userData.mat.depthTest = false; a.userData.mat.transparent = true; });
  const NT = 140, tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(new Float32Array(NT * 3), 3)); const trail = new T.Line(tg, new T.LineBasicMaterial({ color: lin('#ff3d7f'), toneMapped: false })); trail.frustumCulled = false; e.add(trail); const TR = [];
  /* Öl aus der Lagerkammer in den Verdichter und mit der Zapfluft nach oben */
  const cur = P => new T.CatmullRomCurve3(P.map(p => V(...p)), false, 'centripetal'), oilP = [[0.47, 0.17, -0.03], [0.62, 0.3, -0.05], [0.78, 0.385, -0.05], [0.92, 0.29, -0.04], [1.06, 0.19, -0.03], [1.3, 0.185, -0.03], [1.5, 0.192, -0.03], [1.55, 0.3, -0.03], [1.56, 0.62, -0.03], [1.62, 1.0, -0.03], [1.78, 1.45, -0.03]], oc = cur(oilP), U_ = flow(e, oc, { n: 150, size: 0.021, v: 0.75, rad: 0.02, stops: [[0, '#e0971a'], [0.5, '#c9a878'], [1, '#d8d3cb']] }); U_.im.material.depthTest = false; U_.im.renderOrder = 8;
  const pipeB = duct(e, cur(oilP.slice(6).map(p => p.slice())), 0.045, '#c8d6e4', { bands: false }), mist = volume(e, [1.78, 1.45, -0.03], [0, 0, Math.PI / 2], 0.75, 0.5, 3, { r0: 0.12, sp: 0.6 }), mist2 = volume(e, [0.45, 0.17, -0.02], [0, 0, 0.5], 0.5, 0.24, 3, { r0: 0.16, sp: 0.8 }); U.pipe = pipeB;
  let a = A0, a2 = 0, or = 0; U.disp = V(); U.heavy = V(0, 1, 0);
  const tilt = (y, z) => { const D = PIV - FANX; TILT.forEach(r => { r.position.set(0, y * PIV / D, z * PIV / D); r.rotation.z = -y / D; r.rotation.y = z / D; }); gIn.position.set(0, 0, 0); };
  U.upd = dt => {
    const f = S.mode === 'fbo', rel = relOf(f ? S.nb : 101); build(rel); seed(rel);
    const nac = f && S.nac, cut = !f || S.view === 'side' || S.view === 'nac' || S.view === 'path'; setCut(cut); cutBo(!f); for (const k of ['inlet', 'fancowl']) BY[k].g.visible = nac; ['reverser', 'corecowl', 'nozzle', 'trf', 'lpt', 'tcf', 'hpt', 'comb'].forEach(k => { BY[k].g.visible = f ? nac || (cut && k !== 'reverser' && k !== 'corecowl') : k !== 'reverser' && k !== 'corecowl'; }); BY.fancase.g.visible = f; brg.visible = b2.visible = balls.visible = !f; charge.visible = f && S.src === 'charge' && S.ms < R.T0;
    const ms = f ? S.ms : 60, off = ms >= R.T0; let sp;
    if (f) { a = A0 + rel.w * (ms - R.T0) / 1000; sp = a; a2 = a * 3; tilt(0, 0); R.ring(rel, ms, RING.uRc.value); RING.uRk.value = S.wave ? 3 : 1; RING.uRg.value = S.wave ? 1.2 : 0; }
    else { const s = U.s = R.run(S.it, { lrd: S.lrd, sec: S.sec, kt: S.kt }); a += dt * 4.2 * s.n; a2 += dt * 6 * (s.off ? 0.1 : 1); sp = a; const h = a + Math.PI, d = h - s.ph, x = Math.min(0.17, s.x * EXAG); U.disp.set(0, x * Math.cos(d), -x * Math.sin(d)); U.heavy.set(0, Math.cos(h), -Math.sin(h)); tilt(U.disp.y, U.disp.z);
      const kb = (PIV - XB) / (PIV - FANX); gIn.position.set(0, U.disp.y * kb, U.disp.z * kb); if (!s.soft) { gOut.position.copy(gIn.position).multiplyScalar(0.55); gIn.position.copy(gOut.position); } else gOut.position.set(0, 0, 0); FFL.set(s.soft ? 0.9 * smooth(S.it, 0.1, 0.16) * (1 - smooth(S.it, 0.25, 0.9)) : 0); mF.emissiveIntensity = s.soft ? 0.25 : 0.4 + 0.5 * clamp(s.F / 6e5, 0, 1);
      const o = V(FANX, U.disp.y, U.disp.z), on = S.it >= 0; aU.set(o, U.heavy, on ? 0.12 + 0.75 * s.U / R.pull(1) : 0); const dn = U.disp.clone().normalize(); aF.set(V(0.70, 0, 0).addScaledVector(dn, 0.36), dn, on && x > 1e-4 ? 0.06 + 0.75 * s.F / R.pull(1) : 0); aU.visible = aF.visible = on && S.view === 'fan';
      if (dt > 0.001) { const t = V(-0.47, 0, 0), D = PIV - FANX; t.y = U.disp.y * (PIV + 0.47) / D; t.z = U.disp.z * (PIV + 0.47) / D; TR.push(t); if (TR.length > NT) TR.shift(); } const tp = tg.attributes.position; for (let i = 0; i < NT; i++) { const t = TR[Math.min(i, TR.length - 1)] || o; tp.setXYZ(i, t.x, t.y, t.z); } tp.needsUpdate = true; }
    trail.visible = !f && S.it >= 0; if (f) { aU.visible = aF.visible = false; FFL.set(0); }
    const sm = f ? 0 : U.s.smoke, oil = !f && (S.view === 'oil' || S.view === 'fuse'); U_.on = sm > 0.05; U_.v = 0.4 + 0.6 * sm; U_.dens = sm; pipeB.visible = !f && S.view === 'oil'; mist.set(sm * 0.9); mist2.set(sm * 0.7);
    LEAP.comps.forEach(c => { if (c.spool) c.rot.rotation.x = -(c.spool === 1 ? sp : a2); }); LEAP.SPIN.forEach(x => { x.g.rotation.x = -(x.spool === 1 ? sp : a2); });
    // Schaufeln: 0 fehlt nach dem Bruch, 15 bis 17 mit ausgebrochener Spitze
    im.setMatrixAt(0, ZERO); for (const h of HURT) { const on = ms > h.t1; h.q.visible = on; im.setMatrixAt(h.k, on ? ZERO : M0[h.k]); if (on) h.m.uniformsX.uHi.value = 0.985 - (ms > h.t2 ? h.d2 : h.d1); } im.instanceMatrix.needsUpdate = true;
    if (f) pose(rel, ms); else SH.forEach(s => { s.m.visible = false; }); FI.visible = f && off; if (f) chips(ms); if (charge.visible) charge.rotation.x = -a;
    FLS.set(f && S.src === 'charge' ? 0.95 * smooth(ms, 4.95, 5.05) * (1 - smooth(ms, 5.4, 8)) : 0); { const q = P3(FANX, 0.34, A0); FLS.b.position.copy(q); }
    [[7.4, 0.9], [10.3, 1.0], [15, 0.8], [5.3, 0.45]].forEach(([t0, k], i) => { const h = rel.hits.find(h => h.ms >= t0) || rel.hits[0], t = ms - t0, an = h.a + A0 + 0.03 * t, on = f && t > 0; PUF[i].b.position.set(FANX + 0.012 * t + 0.0005 * t * t, 0.86 * Math.cos(an), -0.86 * Math.sin(an)); PUF[i].b.scale.set(0.3 + 0.02 * t, 0.42 + 0.012 * t, 0.42 + 0.012 * t); PUF[i].set(on ? 0.62 * k * smooth(t, 0, 1.2) * (1 - smooth(t, 9, 26)) : 0); });
    U.hit = (rel.hits.find(h => !h.k) || { a: 0 }).a + A0; U.rel = rel;
  };
  U.bladeAt = r => { const k = clamp((r - R.R0) / L, 0, R.K - 1.001), i = k | 0, f = k - i; return V(FANX + NZ[i], lerp(NX[i], NX[i + 1], f), -lerp(NY[i], NY[i + 1], f)).multiplyScalar(KE); };
  U.trailAt = () => P3(FANX - 0.1, 0.8, a - TAU / 18).multiplyScalar(KE); U.gap = () => P3(FANX, 0.62, a).multiplyScalar(KE); U.clearTrail = () => { TR.length = 0; };
  return U;
}
