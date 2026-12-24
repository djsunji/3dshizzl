// Ganze Flügel: der Halbflügel in der Halle (was man mit dem Gewinn macht) und die Flugzeuge am Himmel: A321neo und NASA F-8 mit dem überkritischen Flügel (TF-8A, 1971).
// Das Überschallgebiet kommt aus der Schnittrechnung senkrecht zur Pfeilung: Schnitt-Mach = M · cos Λ. Es ist am Rumpf und an der Spitze weich ausgeblendet (Lehrwert).
const calm = (r, k) => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k || 0.85; } });
/*TYPEN-WERKZEUG*/

/* ---------- Überschallgebiet auf einem Flügel. at(s) → [Vorderkante x, Tiefe, Höhe], ax: Richtung der Tiefe im Bild (+1 oder −1), top(s, x) → Höhe der Haut ---------- */
function makeSwept(parent, o) {
  const g = group(parent), NS = 40, NX = 56, sol = makeSol(), sides = o.both ? [1, -1] : [1], U = { uL: { value: 1 } }; let key = '';
  const skM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: 'attribute float aM; attribute vec2 aQ; varying float m; varying vec2 u; void main(){ m = aM; u = aQ; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float m; varying vec2 u; ' + MGL + 'void main(){ float e = smoothstep(0.0, 0.05, u.y) * (1.0 - smoothstep(0.96, 1.0, u.y)); vec3 c = mcol(m); float w = max(fwidth(m), 1e-5); c = mix(c, vec3(0.05), (1.0 - smoothstep(0.7, 1.8, abs(m - 1.0) / w)) * 0.8); gl_FragColor = vec4(c, 0.86 * e); }' });
  const parts = sides.map(sd => { const sk = sheet(g, skM, NX, NS, 4), aM = new T.BufferAttribute(new Float32Array(NX * NS), 1); sk.geometry.setAttribute('aM', aM); return { sd, sk, aM, po: sheet(g, pockM, 64, NS, 5), sh: sheet(g, shockM, 14, NS, 6), ft: sheet(g, new T.MeshBasicMaterial({ color: lin('#d8102c'), transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false }), 2, NS, 7) }; });
  const wk = makeWake(g, LOW ? 90 : 200, o.w || 0.03); wk.U.uDir.value = V(o.ax, 0.05, 0).normalize(); wk.U.uC.value.set('#ff4a5c'); void U;
  const me = { g, sol, o }, env = u => smooth(u, 0, 0.10) * (1 - smooth(u, 0.90, 1)); me.force = () => { key = ''; };
  me.set = (f, M, CL) => sol.set(f, M, CL);
  me.paint = () => {
    const r = me.r = sol.r, f = sol.f, q = SW.grid(f), ml = sol.st.ml, SM = []; for (let i = q.ile; i >= 0; i--) SM.push([q.X[i * SW.K], ml[i * SW.K]]); const mAt = x => { let i = 1; while (i < SM.length - 1 && SM[i][0] < x) i++; const a = SM[i - 1], b = SM[i]; return lerp(a[1], b[1], clamp((x - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1)); }, P = pocketOf(sol, true, 64), l = shockLine(sol, r.U, 14), sOf = j => lerp(o.s0, o.s1, j / (NS - 1)), W = [];
    for (const p of parts) {
      const pos = (s, x, h) => { const a = o.at(s); return [o.ax * (a[0] + x * a[1]) + (o.ox || 0), o.top(s, x) + h * a[1], p.sd * s]; };
      p.sk.visible = S.skin; p.sk.set((i, j) => pos(sOf(j), 0.015 + 0.955 * i / (NX - 1), 0.004)); for (let j = 0; j < NS; j++) for (let i = 0; i < NX; i++) p.aM.array[j * NX + i] = lerp(0.8, mAt(0.015 + 0.955 * i / (NX - 1)), 0.25 + 0.75 * env(j / (NS - 1))); p.aM.needsUpdate = true;
      p.po.visible = !!P && S.pocket; if (P) p.po.set((i, j) => { const e = env(j / (NS - 1)), h = Math.max(0, P[i][1] - P[i][3]); return pos(sOf(j), clamp(lerp(P[i][2], P[i][0], e), 0, 1), 0.005 + h * e); });
      p.sh.visible = p.ft.visible = !!l && S.skin; if (l) { const wd = 0.004 + 0.010 * smooth(r.U.m1, 1.05, 1.4), x0 = clamp(l[0][0], 0, 0.985); p.sh.visible = S.pocket && S.skin; p.sh.set((i, j) => { const e = env(j / (NS - 1)); return pos(sOf(j), x0 + (l[i][0] - l[0][0]) * e, 0.005 + (l[i][1] - l[0][1]) * e); }); p.ft.set((i, j) => pos(sOf(j), x0 + (i ? wd : -wd) * env(j / (NS - 1)), 0.006)); }
      if (r.sep > 0.02 && r.U.xs !== null && S.skin) for (let i = 0; i < 100; i++) { const s = lerp(lerp(o.s0, o.s1, 0.06), lerp(o.s0, o.s1, 0.94), (i * 0.7548) % 1), q2 = pos(s, lerp(clamp(r.U.xs, 0, 0.97), 1, (i * 0.618034) % 1), 0.012); W.push([...q2, 0.9 * r.sep]); }
    }
    wk.set(W); wk.visible = W.length > 0; const cm = o.at(lerp(o.s0, o.s1, 0.4))[1]; wk.U.uL.value = cm * 0.7; wk.U.uAmp.value = cm * 0.05;
  };
  me.step = ms => { sol.run(ms); const k = [sol.v, S.skin, S.pocket, me.ver || 0].join(); if (k !== key && sol.r) { key = k; me.paint(); } }; me.settle = () => { sol.settle(); me.step(0); }; return me;
}
/* ---------- Höhe der Flügeloberseite eines fertigen Flugzeugs: einmal von oben als Höhenbild gezeichnet ---------- */
function heightMap(root, x0, x1, z0, z1, y0, y1) {
  const N = 640, rt = new T.WebGLRenderTarget(N, N, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }), cam = new T.OrthographicCamera(x0, x1, -z0, -z1, 0.1, y1 - y0 + 0.2), sc = new T.Scene(), hid = [], par = root.parent, U = { y0: { value: y0 }, h: { value: y1 - y0 } };
  const mt = new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: 'varying float y; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); y = w.y; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying float y; uniform float y0, h; void main(){ float v = clamp((y - y0) / h, 0.0, 0.9999) * 255.0; gl_FragColor = vec4(floor(v) / 255.0, fract(v), 1.0, 1.0); }' });
  cam.position.set(0, y1 + 0.1, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true); root.traverse(o => { if (o.visible && (o.isSprite || o.isLine || o.isPoints || (o.isMesh && [].concat(o.material).some(m => m.transparent)))) { o.visible = false; hid.push(o); } });
  const pp = root.position.clone(), pr = root.rotation.clone(), t0 = renderer.getRenderTarget(), cc = new T.Color(), ca = renderer.getClearAlpha(); renderer.getClearColor(cc); if (par) par.remove(root); sc.add(root); sc.overrideMaterial = mt; root.updateMatrixWorld(true); renderer.setClearColor(0, 0); renderer.setRenderTarget(rt); renderer.clear(); const sa = renderer.shadowMap.enabled, su = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; renderer.render(sc, cam); const B = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, B); renderer.setRenderTarget(t0); renderer.setClearColor(cc, ca); renderer.shadowMap.needsUpdate = su; void sa; sc.remove(root); if (par) par.add(root); root.position.copy(pp); root.rotation.copy(pr); hid.forEach(o => { o.visible = true; }); rt.dispose(); mt.dispose();
  const rd1 = (i, j) => { i = clamp(i, 0, N - 1); j = clamp(j, 0, N - 1); const o = (j * N + i) * 4; return B[o + 2] ? y0 + (B[o] + B[o + 1] / 255) / 255 * (y1 - y0) : null; };
  return (x, z) => { const u = (x - x0) / (x1 - x0) * N - 0.5, v = (z1 - z) / (z1 - z0) * N - 0.5, i = Math.floor(u), j = Math.floor(v), a = [rd1(i, j), rd1(i + 1, j), rd1(i, j + 1), rd1(i + 1, j + 1)]; if (a.some(q => q === null)) { const w = a.filter(q => q !== null); return w.length ? w[0] : null; } return lerp(lerp(a[0], a[1], u - i), lerp(a[2], a[3], u - i), v - j); };
}
// aus dem Höhenbild eine glatte Funktion top(s, x)
function topOf(hm, at, ax, ox, s0, s1, dflt) {
  const NS = 40, NX = 40, G = []; for (let j = 0; j < NS; j++) { const s = lerp(s0, s1, j / (NS - 1)), a = at(s), r = []; for (let i = 0; i < NX; i++) { const x = 0.01 + 0.98 * i / (NX - 1), h = hm(ax * (a[0] + x * a[1]) + ox, s); r.push(h === null || Math.abs(h - dflt(s, x)) > 0.16 * a[1] + 0.1 ? NaN : h); } let l = null; const ok = r.map((v, i) => [v, i]).filter(q => isFinite(q[0])); if (!ok.length) { G.push(r.map((v, i) => dflt(s, 0.01 + 0.98 * i / (NX - 1)))); continue; } for (let i = 0; i < NX; i++) if (!isFinite(r[i])) { l = ok.reduce((m, q) => Math.abs(q[1] - i) < Math.abs(m[1] - i) ? q : m); r[i] = l[0]; } G.push(r); }
  return (s, x) => { const v = clamp((s - s0) / (s1 - s0), 0, 1) * (NS - 1), u = clamp((x - 0.01) / 0.98, 0, 1) * (NX - 1), j = Math.min(NS - 2, Math.floor(v)), i = Math.min(NX - 2, Math.floor(u)); return lerp(lerp(G[j][i], G[j][i + 1], u - i), lerp(G[j + 1][i], G[j + 1][i + 1], u - i), v - j); };
}

/* ---------- NASA F-8 mit überkritischem Flügel, nach der Dreiseitenansicht der NASA ---------- */
const F8W = [[0.35, 3.35, 6.6], [0.59, 4.03, 6.03], [1.03, 5.62, 4.55], [1.52, 7.07, 3.13], [2.4, 8.4, 2.32], [4.4, 10.28, 1.62], [6.2, 12.03, 1.38], [6.45, 12.5, 1.02], [6.54, 13.25, 0.36]].map(q => [q[0], q[1], q[2], lerp(0.95, 0.40, Math.pow(q[0] / 6.54, 0.75))]);
function makeF8() {
  const g = group(null), W = 'vec3(0.93, 0.94, 0.95)', BLU = 'vec3(0.07, 0.17, 0.45)', GLD = 'vec3(0.86, 0.66, 0.22)';
  const skin = TY.paint(`c = ${W}; float yy = 0.24 + 0.012 * p.x; float s1 = 1.0 - st(0.115, abs(p.y - yy)); float s2 = 1.0 - st(0.03, abs(p.y - yy + 0.19)); float in1 = st(1.5, p.x) * step(0.25, abs(p.z)); c = mix(c, ${BLU}, s1 * in1); c = mix(c, ${GLD}, s2 * in1); c = mix(c, vec3(0.05), (1.0 - st(3.1, p.x)) * st(0.42, p.y) * step(abs(p.z), 0.36)); c *= 1.0 - 0.22 * (ln(p.x - 3.7, 0.008) + ln(p.x - 6.1, 0.008) + ln(p.x - 8.9, 0.008) + ln(p.x - 11.2, 0.008) + ln(p.x - 13.2, 0.008) + ln(p.x - 15.1, 0.01)); c = mix(c, vec3(0.30, 0.29, 0.28), st(15.95, p.x)); c *= 0.97 + 0.04 * tn(p.xy * 6.0);`, { roughness: 0.32 });
  const wp1 = TY.paint(`c = ${W}; c *= 0.98 + 0.03 * tn(p.xz * 5.0);`, { roughness: 0.3 }), fin = TY.paint(`c = ${W}; float q = p.y - 0.30 * (p.x - 14.0); c = mix(c, ${BLU}, st(3.12, p.y)); c = mix(c, ${GLD}, (1.0 - st(0.035, abs(p.y - 3.04)))); c *= 1.0 - 0.35 * ln(p.x - 0.28 * p.y - 15.75, 0.008); void(q);`.replace(' void(q);', ''), { roughness: 0.32 });
  TY.body([[0.80, -0.83, 0.30, 0.42, 0.45, 2.4, 2.6], [1.4, -0.88, 0.40, 0.52, 0.46, 2.2, 2.7], [2.3, -0.92, 0.62, 0.57, 0.46, 2.0, 2.8], [3.6, -0.95, 0.92, 0.61, 0.46, 1.9, 2.8], [4.8, -0.97, 1.12, 0.64, 0.46, 1.9, 2.8], [6.5, -0.97, 1.16, 0.69, 0.46, 2.1, 2.7], [8.6, -0.95, 0.96, 0.74, 0.48, 2.2, 2.6], [10.5, -0.92, 0.95, 0.74, 0.48, 2.1, 2.5], [12.4, -0.82, 1.03, 0.70, 0.48, 2, 2.3], [14.4, -0.68, 0.96, 0.62, 0.5, 2, 2.1], [15.9, -0.58, 0.70, 0.55, 0.5, 2, 2], [16.6, -0.50, 0.57, 0.50, 0.5, 2, 2]], skin, g, { nose: false, n: 90, k: 48, cap: true, capMat: TY.BLK });
  TY.body([[0, -0.02, 0.02, 0.02, 0.5, 2, 2], [0.25, -0.12, 0.10, 0.12, 0.5, 2, 2], [0.7, -0.25, 0.22, 0.26, 0.5, 2, 2], [1.1, -0.30, 0.31, 0.34, 0.5, 2, 2]], TY.flat('#15171a', { roughness: 0.4 }), g, { n: 26 });                              // Radarnase über dem Einlauf
  TY.body([[1.0, 0.24, 0.36, 0.20, 0.3, 2, 2], [1.7, 0.36, 0.80, 0.31, 0.3, 2, 2], [2.4, 0.48, 1.16, 0.35, 0.3, 2, 2], [3.2, 0.60, 1.27, 0.33, 0.3, 2, 2], [3.8, 0.72, 1.16, 0.28, 0.3, 2, 2], [4.5, 0.90, 1.12, 0.15, 0.3, 2, 2]], TY.GLASS, g, { nose: false, n: 36 });
  const fr = TY.flat('#eef0f2', { roughness: 0.35 }); for (const x of [1.78, 3.25]) { const h = x < 2 ? 0.84 : 1.27, w = x < 2 ? 0.325 : 0.335, b = x < 2 ? 0.40 : 0.62, P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; P.push([x - 0.10 * Math.sin(a) * (x < 2 ? -1 : 0), b + (h - b) * Math.sin(a), w * 1.02 * Math.cos(a)]); } TY.tube(P, 0.022, fr, g); }
  const st1 = (sd, W1, th) => { const o = []; for (let i = 0; i < W1.length - 1; i++) for (let k = 0; k < 4; k++) { const u = k / 4, a = W1[i], b = W1[i + 1], q = a.map((v, j) => lerp(v, b[j], u)); o.push(q); } o.push(W1[W1.length - 1]); return o.map(q => ({ p: [q[1], q[3], sd * q[0]], c: q[2], t: th(q[0] / 6.54) })); };
  TY.both(s => { TY.wing(st1(s, F8W, u => lerp(0.10, 0.07, u) * (u < 0.24 ? lerp(0.55, 1, u / 0.24) : 1)), wp1, g, { cam: 0.008 }); TY.wing([[0.45, 13.75, 2.35], [0.72, 13.94, 2.2], [2.75, 16.3, 0.52]].map(q => ({ p: [q[1], 0, s * q[0]], c: q[2], t: 0.05 })), wp1, g); });
  TY.wing([[12.9, 0.95, 3.4], [13.4, 1.25, 2.85], [15.96, 3.68, 1.32], [16.06, 3.74, 1.15]].map(q => ({ p: [q[0], q[1], 0], c: q[2], t: 0.05 })), fin, g, { fin: true });
  const tx = (t, w, h, col) => { const c = canvasTex(256, Math.round(256 * h / w)); c.g.fillStyle = col; c.g.font = `700 ${Math.round(c.c.height * 0.8)}px ${FONT}`; c.g.textAlign = 'center'; c.g.textBaseline = 'middle'; c.g.fillText(t, 128, c.c.height / 2, 250); return new T.MeshStandardMaterial({ map: c.t, transparent: true, roughness: 0.4, depthWrite: false }); };
  for (const s of [1, -1]) { const p = (t, x, y, z, w, h) => { const m = mesh(new T.PlaneGeometry(w, h), tx(t, w, h, '#101c3a'), g, [-x, y, s * z], s > 0 ? [0, 0, 0] : [0, Math.PI, 0]); m.userData.txt = 1; }; p('NASA', 15.6, 2.45, 0.085, 0.95, 0.30); p('810', 15.35, 2.05, 0.09, 0.6, 0.28); }
  const nz = mesh(new T.CylinderGeometry(0.47, 0.44, 0.5, 32, 1, true), TY.STEEL, g, [-16.65, 0.035, 0], [0, 0, Math.PI / 2]); nz.castShadow = true; TY.disc(16.45, 0.035, 0, 0.45, TY.BLK, g).rotation.y = -Math.PI / 2; g.children[g.children.length - 1].material = TY.BLK;
  TY.tube([[0.0, 0, 0], [-0.7, 0, 0]], 0.022, TY.STEEL, g); return g;
}

/* ---------- Flugzeuge. SWP: Pfeilung, mit der die Schnittrechnung läuft: F-8 im Viertel der Tiefe, A321neo in der Mitte der Tiefe (dort steht der Stoss) ---------- */
const LENG = { f8: 17.4, a321: 44.5 }, OXD = { f8: 9.6, a321: 20.5 }, SWP = { f8: 42, a321: 23 };
const AW = [[1.98, 17.1, 6.07, -1.12], [6.3, 19.3, 3.96, -0.737], [16.6, 24.55, 1.714, 0.182]], tabS = (t, s) => { let i = 1; while (i < t.length - 1 && t[i][0] < s) i++; const a = t[i - 1], b = t[i], u = (s - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(k => lerp(a[k], b[k], u)); };
const WINGS = { a321: { at: s => tabS(AW, s), s0: 2.15, s1: 16.3 }, f8: { at: s => tabS(F8W, s), s0: 1.35, s1: 6.35 } };
const MAKE = {
  a321() { const A = window.makeA321(T, renderer, {}); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); A.ROOT.position.set(OXD.a321 - A.OX, -A.CY, 0); const g = group(null); g.add(A.ROOT); A.pose({ gear: 0, conf: 0 }); return { g, spin: a => { if (A.fans) for (const f of A.fans) f.set(a * 0.8); } }; },
  f8() { const g = group(null), a = makeF8(); a.position.x = OXD.f8; g.add(a); return { g, spin() {} }; },
};
const FLEET = {};
function craft(id) {
  if (FLEET[id]) return FLEET[id]; let M1; try { M1 = MAKE[id](); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; }
  const g = group(scene), body = group(g); body.add(M1.g); calm(M1.g); M1.g.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) o.castShadow = true; });
  const w = WINGS[id], hm = heightMap(M1.g, OXD[id] - (id === 'a321' ? 29 : 15), OXD[id] - (id === 'a321' ? 16 : 4), 0, id === 'a321' ? 17.5 : 7, -2.5, 3.5), foil = foilOf('s', id === 'a321' ? 12 : 8), df = (s, x) => { const a = w.at(s); return a[2] + foil.up(x) * a[1]; };
  const flow = makeSwept(body, { at: w.at, top: topOf(hm, w.at, -1, OXD[id], w.s0, w.s1, df), ax: -1, ox: OXD[id], s0: w.s0, s1: w.s1, both: true, w: id === 'a321' ? 0.03 : 0.012 }); return FLEET[id] = { id, g, body, M: M1, flow };
}
const hideAll = keep => { for (const k in FLEET) FLEET[k].g.visible = keep.includes(k); }, bp = (id, d, y, z) => V(OXD[id] - d, y, z), wp = (id, d, y, z) => FLEET[id].body.localToWorld(bp(id, d, y, z)), onW = (s, x, h) => { const f = FLEET[S.mode].flow.o, a = f.at(Math.abs(s)); return FLEET[S.mode].body.localToWorld(V(-(a[0] + x * a[1]) + f.ox, f.top(Math.abs(s), x) + (h || 0), s)); };
const mkA = c => { const a = arrow(c, 1); a.traverse(o => { if (o.isMesh) o.castShadow = false; }); scene.add(a); a.put = (p, d, L, w) => { const u = a.userData, hl = Math.min(w * 6, L * 0.55); a.position.copy(p); a.quaternion.setFromUnitVectors(V(0, 1, 0), d); u.sh.scale.set(w, Math.max(0.001, L - hl), w); u.sh.position.y = (L - hl) / 2; u.hd.position.y = L - hl / 2; u.hd.scale.set(w, hl / 6, w); a.visible = L > w * 0.5; a.end = p.clone().addScaledVector(d, L); }; a.visible = false; return a; };
const AR = { L: mkA(CC.lift), T: mkA('#f2a516') }, UP = V(0, 1, 0), DN = V(0, -1, 0);
const secM = (M, sw) => Math.min(0.79, Math.round(M * Math.cos(sw * DEG) * 200) / 200);
function placeSky(dt) {
  const id = S.mode, f = craft(id); hideAll([id]); f.g.position.set(0, 0, 0); f.body.rotation.set(0, 0, 2 * DEG); f.g.updateMatrixWorld(true); FL.t.value += 0; f.M.spin(FL.t.value * 9);
  f.flow.set(foilOf(S.af, 12), secM(S.am / 100, SWP[id]), 0.6); f.flow.step(9); const r = f.flow.r; if (r && r.sep) f.g.position.y = Math.sin(FL.t.value * 55) * 0.012 * r.sep; void dt;
  AR.L.visible = AR.T.visible = false; if (S.load && r) { const L = LENG[id] * 0.24, a = f.flow.o.at(lerp(f.flow.o.s0, f.flow.o.s1, 0.36)), d = a[0] + r.cp * a[1]; AR.L.put(wp(id, d, id === 'a321' ? 2.4 : 1.2, 0), UP, L, L * 0.035); AR.T.put(wp(id, id === 'a321' ? 42.2 : 16.2, id === 'a321' ? 1.2 : 0, 0), DN, L * 5.0 * Math.abs(r.cm), L * 0.035); }
}

/* ---------- Halbflügel in der Halle: derselbe Grundriss mit anderer Pfeilung und Dicke, dazu die Umrisse des alten Flügels ---------- */
const UW = group(scene, [0, 2.6, 0]), US = { sp: 3.6, cr: 1.75, ct: 0.62, ref: { sw: 25, t: 11 } }; UW.visible = false;
const uAt = sw => s => [Math.tan(sw * DEG) * s - 0.9, lerp(US.cr, US.ct, s / US.sp), 0], UB = { sw: 25, t: 11 }, UF = {}, USTAT = {};
function usePart() {
  if (UF.wing) return; const NS = 14, mk = (mat, ord) => { const m = sheet(UW, mat, 97, NS, ord); return m; }; UF.skin = new T.MeshPhysicalMaterial({ color: lin('#c9d6e4'), roughness: 0.25, transparent: true, opacity: 0.30, depthWrite: false, side: T.DoubleSide }); UF.wing = mk(UF.skin, 3);
  UF.fuel = sheet(UW, new T.MeshStandardMaterial({ color: lin('#e07a08'), roughness: 0.35, envMapIntensity: 0.5, side: T.DoubleSide }), 41, NS, 1); UF.fcap = [0, 1].map(() => mesh(new T.BufferGeometry(), UF.fuel.material, UW)); UF.root = mesh(new T.BufferGeometry(), mStd('#5b6879', { metalness: 0.7, roughness: 0.34, side: T.DoubleSide }), UW); UF.root.position.z = -0.03;
  UF.old = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xd6246e, depthTest: false, transparent: true })); UF.old.renderOrder = 9; UW.add(UF.old); UF.wallP = mesh(new T.BoxGeometry(4.6, 1.7, 0.06), mStd('#33414f', { roughness: 0.6 }), UW, [0.2, 0, -0.10]); UF.post = mesh(new T.BoxGeometry(0.3, 3.0, 0.22), TM.post, UW, [0.1, -1.6, -0.25]);
  const f = foilOf('n', US.ref.t), at = uAt(US.ref.sw), L = [], P = (s, x, up) => { const a = at(s); return [a[0] + x * a[1], (up ? f.up(x) : f.lo(x)) * a[1], s]; }; for (const s of [0, US.sp]) for (const up of [true, false]) for (let i = 0; i < 40; i++) L.push(...P(s, i / 40, up), ...P(s, (i + 1) / 40, up)); L.push(...P(0, 0, true), ...P(US.sp, 0, true), ...P(0, 1, true), ...P(US.sp, 1, true)); UF.old.geometry.setAttribute('position', new T.Float32BufferAttribute(L, 3));
  UF.flow = makeSwept(UW, { at: s => uAt(UB.sw)(s), top: (s, x) => { const a = uAt(UB.sw)(s); return UB.f.up(x) * a[1]; }, ax: 1, s0: 0.0, s1: US.sp, w: 0.008 });
}
function useNow() { const c = Math.cos(S.us * DEG), M1 = S.um / 100, dd = korn(S.uf, S.ut / 100, S.us, 0.5); return { dd, fuel: S.ut / US.ref.t, wt: Math.pow(US.ref.t / S.ut, 0.4) * Math.pow(Math.cos(US.ref.sw * DEG) / c, 0.9), Mn: Math.min(0.79, Math.round(M1 * c * 200) / 200), t: Math.round(S.ut / c * 2) / 2, cl: Math.min(0.8, Math.round(0.5 / c / c * 50) / 50), over: M1 > dd + 0.0051 }; }
function placeUse(dt) {
  usePart(); const q = dt ? 1 - Math.exp(-dt * 5) : 1, g = (a, b) => Math.abs(b - a) < 0.03 ? b : a + (b - a) * q; UB.sw = g(UB.sw, S.us); UB.t = g(UB.t, S.ut); const k = [UB.sw.toFixed(2), UB.t.toFixed(2), S.uf].join();
  if (k !== UF.k) {
    UF.k = k; const f = UB.f = SW.foil({ t: UB.t / 100, a: S.uf === 's' ? 1 : 0, b: S.uf === 's' ? 1 : 0 }), at = uAt(UB.sw), xs = i => (1 - Math.cos(i / 48 * Math.PI)) / 2, sj = j => j / 13 * US.sp, pt = (s, x, up, k1) => { const a = at(s); return [a[0] + x * a[1], (up ? f.up(x) : f.lo(x)) * a[1] * (k1 || 1), s]; };
    UF.wing.set((i, j) => i <= 48 ? pt(sj(j), xs(48 - i), true) : pt(sj(j), xs(i - 48), false)); UF.wing.geometry.computeVertexNormals(); const fs = s => 0.06 + s * 0.80, fx = i => lerp(0.16, 0.62, i), fp = (i, s) => i <= 19 ? pt(s, fx(1 - i / 19), true, 0.9) : i < 40 ? pt(s, fx((i - 20) / 19 > 1 ? 1 : (i - 20) / 19), false, 0.9) : pt(s, fx(1), true, 0.9); UF.fuel.set((i, j) => fp(i, fs(sj(j)))); UF.fuel.geometry.computeVertexNormals();
    const cap = (m, F, s) => { const h = new T.Shape(); F.forEach((p, i) => i ? h.lineTo(p[0], p[1]) : h.moveTo(p[0], p[1])); m.geometry.dispose(); m.geometry = new T.ShapeGeometry(h); m.position.z = s; }; for (const e of [0, 1]) cap(UF.fcap[e], Array.from({ length: 40 }, (_, i) => fp(i, fs(e * US.sp))), fs(e * US.sp)); cap(UF.root, Array.from({ length: 97 }, (_, i) => i <= 48 ? pt(0, xs(48 - i), true) : pt(0, xs(i - 48), false)), -0.03); UF.flow.ver = (UF.flow.ver || 0) + 1; shadows();
  }
  const u = USTAT.u = useNow(); UF.flow.set(foilOf(S.uf, u.t), u.Mn, u.cl); UF.flow.step(9); UF.old.visible = true;
}
