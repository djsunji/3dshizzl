// Das ganze Flugzeug: A321neo aus a321neo/src/a321-auszug.js, an den Stössen exakt geteilt und Stück für Stück zusammengesetzt. Dazu die Cessna 172 mit Strebe.
const HOLD = {};                                                           // Schnittstelle des A321neo, auch für den Flügel
function getA321() {
  if (HOLD.a) return HOLD.a; let A; try { A = window.makeA321(T, renderer, { shadow: false }); } catch (e) { fail('The aircraft could not be built.'); throw e; }
  A.pose({ gear: 1, conf: 0 }); A.ROOT.updateMatrixWorld(true); return HOLD.a = A;
}
/* Ein Bauteil in Flugzeugkoordinaten: Liste { mat, pos, nor, uv, col } ohne Index */
function bake(list) {
  const out = [], v = V(), n = V(), m3 = new T.Matrix3(), m4 = new T.Matrix4();
  for (const c of list) c.g.traverse(o => {
    if (!o.isMesh || !o.geometry.attributes.position || (o.userData && o.userData.kind === 'beam')) return; let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; if (!vis && c.vis !== false) return;
    const N = o.isInstancedMesh ? o.count : 1, g = o.geometry, ix = g.index, tot = ix ? ix.count : g.attributes.position.count, A = g.attributes, gr = Array.isArray(o.material) && g.groups.length ? g.groups : [{ start: 0, count: tot, materialIndex: 0 }];
    for (const G of gr) { const mat = Array.isArray(o.material) ? o.material[G.materialIndex] : o.material, cnt = Math.min(G.count, tot - G.start); if (!mat) continue;
      const pos = new Float32Array(cnt * N * 3), nor = new Float32Array(cnt * N * 3), uv = A.uv ? new Float32Array(cnt * N * 2) : null, col = A.color ? new Float32Array(cnt * N * 3) : null; let w = 0;
      for (let k = 0; k < N; k++) { m4.copy(o.matrixWorld); if (o.isInstancedMesh) { const q = new T.Matrix4(); o.getMatrixAt(k, q); m4.multiply(q); } m3.getNormalMatrix(m4); const neg = m4.determinant() < 0;
        for (let i = 0; i < cnt; i++) { let j = i; if (neg) j = i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i; j = ix ? ix.getX(G.start + j) : G.start + j; v.fromBufferAttribute(A.position, j).applyMatrix4(m4); pos[w * 3] = v.x; pos[w * 3 + 1] = v.y; pos[w * 3 + 2] = v.z; if (A.normal) { n.fromBufferAttribute(A.normal, j).applyMatrix3(m3).normalize(); nor[w * 3] = n.x; nor[w * 3 + 1] = n.y; nor[w * 3 + 2] = n.z; } if (uv) { uv[w * 2] = A.uv.getX(j); uv[w * 2 + 1] = A.uv.getY(j); } if (col) { col[w * 3] = A.color.getX(j); col[w * 3 + 1] = A.color.getY(j); col[w * 3 + 2] = A.color.getZ(j); } w++; } }
      out.push({ mat, order: o.renderOrder, pos, nor, uv, col, neg: false }); }
  });
  return out;
}
/* Teilt an Ebenen x = cuts[k] (absteigend, die Nase zeigt nach +x). Gibt je Abschnitt eine Liste von Netzen */
function splitX(parts, cuts) {
  const secs = Array.from({ length: cuts.length + 1 }, () => []), B = cuts.concat(-1e9);
  for (const P of parts) {
    const F = [['pos', 3], ['nor', 3], ['uv', 2], ['col', 3]].filter(f => P[f[0]]), O = secs.map(() => { const o = {}; F.forEach(f => o[f[0]] = []); return o; }), n = P.pos.length / 9;
    const vert = i => { const o = []; for (const [f, k] of F) for (let c = 0; c < k; c++) o.push(P[f][i * k + c]); return o; }, push = (s, tri) => { for (const q of tri) { let c = 0; for (const [f, k] of F) for (let e = 0; e < k; e++) O[s][f].push(q[c++]); } };
    for (let t = 0; t < n; t++) { const x0 = P.pos[t * 9], x1 = P.pos[t * 9 + 3], x2 = P.pos[t * 9 + 6], mx = Math.max(x0, x1, x2), mi = Math.min(x0, x1, x2); let s = 0; while (mx <= B[s]) s++;
      if (mi >= B[s]) { push(s, [vert(t * 3), vert(t * 3 + 1), vert(t * 3 + 2)]); continue; }
      let poly = [vert(t * 3), vert(t * 3 + 1), vert(t * 3 + 2)];
      for (; poly.length > 2; s++) { const c = B[s], a = [], b = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], ip = p[0] >= c, iq = q[0] >= c; (ip ? a : b).push(p); if (ip !== iq) { const u = (c - p[0]) / (q[0] - p[0]), m = p.map((v, k) => v + (q[k] - v) * u); m[0] = c; a.push(m); b.push(m); } } for (let k = 1; k < a.length - 1; k++) push(s, [a[0], a[k], a[k + 1]]); poly = b; } }
    O.forEach((o, i) => { if (o.pos.length) secs[i].push(Object.assign({ mat: P.mat, order: P.order }, o)); });
  }
  return secs;
}
const partG = p => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p.pos instanceof Float32Array ? p.pos : new Float32Array(p.pos), 3)); g.setAttribute('normal', new T.BufferAttribute(p.nor instanceof Float32Array ? p.nor : new Float32Array(p.nor), 3)); if (p.uv) g.setAttribute('uv', new T.BufferAttribute(p.uv instanceof Float32Array ? p.uv : new Float32Array(p.uv), 2)); if (p.col) g.setAttribute('color', new T.BufferAttribute(p.col instanceof Float32Array ? p.col : new Float32Array(p.col), 3)); return g; };

/* Farben: nach Werk, nach Aufgabe, nach Werkstoff */
const FCOL = {
  sec: { naz: '#2f7fd6', ham: '#e8792a', bro: '#2f9e5b', get: '#c9367a', sta: '#e2b51f', oth: '#8a94a1' },
  prim: { p: '#2f7fd6', s: '#f0a020' },
  mat: { al: '#b9c6d6', cf: '#2b3340', gl: '#8fd3b4', ti: '#b0452f', mix: '#8a94a1' },
};
const flatM = {}; const flat = c => flatM[c] || (flatM[c] = mStd(c, { roughness: 0.42, metalness: 0.12, side: T.DoubleSide }));
const GHOST = new T.MeshPhysicalMaterial({ color: lin('#dbe7f4'), transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide, roughness: 0.2 }), BONE = { fus: mStd('#6f93c4', { roughness: 0.5, metalness: 0.3, side: T.DoubleSide }), wing: mStd('#c98f3a', { roughness: 0.5, metalness: 0.3, side: T.DoubleSide }) };
const CUTS = [14, 5.2, -2.7, -16.2];
function makeFal(parent) {
  const g = group(parent), A = getA321(), U = { uPx: { value: 30 } }, by = id => A.byId[id] ? [A.byId[id]] : [], P = [], prim = {};
  // Lack: hinter der Front noch Grundierung
  const paintM = m => { if (prim[m.uuid]) return prim[m.uuid]; const c = m.clone(); if (!m.transparent) flexM(c, 'fal' + (m.map ? 'm' : '') + m.type, U, 'uniform float uPx;', '', '{ float k = smoothstep(uPx + 0.05, uPx - 0.05, vWp.x); vec3 pr = mix(vec3(0.42, 0.46, 0.13), vec3(0.50, 0.53, 0.30), oN(vWp * 1.4)); diffuseColor.rgb = mix(diffuseColor.rgb, pr, k); }'); return prim[m.uuid] = c; };
  // k: { sec, prim, mat } Schlüssel der Farben; raw: kommt fertig an; bone: Gerippe
  const addP = (id, list, k, o) => { const q = group(g); o = o || {}; for (const p of list) { const own = o.raw ? p.mat : paintM(p.mat), m = new T.Mesh(partG(p), own); m.renderOrder = p.order || 0; m.castShadow = !p.mat.transparent; m.receiveShadow = true; m.userData = { own, tr: p.mat.transparent }; q.add(m); } P.push({ id, g: q, k, bone: o.bone }); return q; };
  const fus = splitX(bake([...by('rumpf'), ...by('radom'), ...by('tueren')]), CUTS), bones = splitX(bake(by('struktur').map(c => ({ g: c.g, vis: false }))), CUTS), SK = ['naz', 'naz', 'ham', 'ham', 'ham'], N = ['nose', 'fwd', 'mid', 'rear', 'tail'];
  fus.forEach((L, i) => addP(N[i], L, { sec: SK[i], prim: 'p', mat: 'al' })); bones.forEach((L, i) => addP(N[i], L, {}, { bone: 'fus' }));
  const radome = P.find(p => p.id === 'nose'); void radome;
  addP('bf', bake(by('verkleidung')), { sec: 'oth', prim: 's', mat: 'gl' });
  const side = (list, sd) => list.map(p => { const keep = []; for (let t = 0; t < p.pos.length / 9; t++) if ((p.pos[t * 9 + 2] + p.pos[t * 9 + 5] + p.pos[t * 9 + 8]) * sd > 0) keep.push(t); const pick = (a, n) => { if (!a) return null; const o = new Float32Array(keep.length * n * 3); keep.forEach((t, i) => o.set(a.subarray(t * n * 3, (t + 1) * n * 3), i * n * 3)); return o; }; return { mat: p.mat, order: p.order, pos: pick(p.pos, 3), nor: pick(p.nor, 3), uv: pick(p.uv, 2), col: pick(p.col, 3) }; }).filter(p => p.pos.length);
  const both = (id, ids, k, o) => { const L = bake(ids.flatMap(by).map(c => o && o.bone ? { g: c.g, vis: false } : c)); for (const sd of [1, -1]) addP(id + (sd > 0 ? 'R' : 'L'), side(L, sd), k, o); };
  both('wing', ['fluegel'], { sec: 'bro', prim: 'p', mat: 'al' }); both('wing', ['fluegelstruktur'], {}, { bone: 'wing' }); both('slat', ['vorfluegel'], { sec: 'oth', prim: 's', mat: 'al' }); both('mov', ['klappen', 'querruder', 'spoiler'], { sec: 'sta', prim: 's', mat: 'cf' }); both('shark', ['sharklet'], { sec: 'oth', prim: 's', mat: 'cf' });
  both('htp', ['hoehenleitwerk'], { sec: 'get', prim: 'p', mat: 'cf' }); both('htp', ['hoehenruder'], { sec: 'get', prim: 's', mat: 'cf' }); addP('vtp', bake(by('seitenleitwerk')), { sec: 'sta', prim: 'p', mat: 'cf' }); addP('vtp', bake(by('seitenruder')), { sec: 'sta', prim: 's', mat: 'cf' });
  both('gear', ['hauptfahrwerk'], { sec: 'oth', prim: 'p', mat: 'ti' }, { raw: true }); addP('nlg', bake(by('bugfahrwerk')), { sec: 'oth', prim: 'p', mat: 'ti' }, { raw: true }); both('eng', ['gondel', 'triebwerk'], { sec: 'oth', prim: 's', mat: 'mix' }, { raw: true }); both('pyl', ['pylone'], { sec: 'oth', prim: 'p', mat: 'ti' }, { raw: true });
  // Wege: von wo die Teile kommen (x, y, z) und in welchem Schritt sie fahren [von, bis]
  const MV = { nose: [[[4, 0, 0], 0, 0.8], [[3.5, 0, 0], 1, 1.9]], fwd: [[[1.5, 0, 0], 0, 0.8], [[3.5, 0, 0], 1, 1.9]], mid: [[[0, 0, 0], 0, 1]], rear: [[[-2.4, 0, 0], 0, 0.8]], tail: [[[-4.8, 0, 0], 0, 0.8]], bf: [[[0, -1.5, 9], 3.3, 3.9]],
    wingR: [[[0, 0, 9], 2, 2.9]], wingL: [[[0, 0, -9], 2, 2.9]], gearR: [[[0, 0, 7], 2.2, 2.9]], gearL: [[[0, 0, -7], 2.2, 2.9]], nlg: [[[10, 0, 0], 2.2, 2.9]], pylR: [[[5, 0, 6], 2.3, 2.95]], pylL: [[[5, 0, -6], 2.3, 2.95]],
    slatR: [[[4, 0, 9], 3.1, 3.8]], slatL: [[[4, 0, -9], 3.1, 3.8]], movR: [[[-4, 0, 9], 3.1, 3.8]], movL: [[[-4, 0, -9], 3.1, 3.8]], sharkR: [[[-1, 0, 13], 3.2, 3.9]], sharkL: [[[-1, 0, -13], 3.2, 3.9]], vtp: [[[-3, 7, 0], 3, 3.8]], htpR: [[[-5, 0, 7], 3.2, 3.9]], htpL: [[[-5, 0, -7], 3.2, 3.9]], engR: [[[9, 0, 4], 4, 4.5]], engL: [[[9, 0, -4], 4, 4.5]] };
  const late = { nlg: 1.9, gearR: 1.9, gearL: 1.9 }; void late;
  // Montageböcke unter den Rumpfteilen, bis das Fahrwerk trägt
  const jig = {}; [['nose', 16.8, 1.7], ['fwd', 9.5, 1.98], ['mid', 1.2, 1.98], ['rear', -8.5, 1.98], ['tail', -17.6, 1.6]].forEach(([id, x, r]) => { const j = group(g); for (const d of [-1.1, 1.1]) { const a = arcG([[r + 0.05, x + d - 0.14], [r + 0.05, x + d + 0.14], [r + 0.3, x + d + 0.14], [r + 0.3, x + d - 0.14]], Math.PI * 0.74, Math.PI * 1.26, 20); a.translate(0, id === 'tail' ? 4.05 : 3.82, 0); solid(a, YELL, j); for (const z of [-1.2, 1.2]) solid(boxG(0.24, 2.0, 0.24, x + d, 1.0, z), YELL, j); solid(boxG(0.3, 0.16, 3.2, x + d, 0.08, 0), YELL, j); } solid(boxG(2.6, 0.12, 0.2, x, 0.3, 1.2), YELL, j); solid(boxG(2.6, 0.12, 0.2, x, 0.3, -1.2), YELL, j); jig[id] = j; });
  // Stützen unter den Flügeln vor der Montage
  const wj = {}; for (const sd of [1, -1]) { const j = group(g); for (const s of [4.5, 9.5, 14]) { const p = A.W[sd].pt(s, 0.4, false); solid(boxG(0.3, p.y, 0.3, p.x, p.y / 2 - 0.03, p.z), YELL, j); solid(boxG(1.4, 0.14, 0.9, p.x, 0.07, p.z), YELL, j); } wj[sd > 0 ? 'wingR' : 'wingL'] = j; }
  const off = (id, t) => { const o = V(0, 0, 0); for (const [d, a, b] of MV[id] || []) { const u = 1 - smooth(t, a, b); o.x += d[0] * u; o.y += d[1] * u; o.z += d[2] * u; } return o; };
  let key = '';
  const part = { g, A, off, upd(t, col) {
    for (const p of P) { p.g.position.copy(off(p.id, t)); const a = MV[p.id] ? Math.min(...MV[p.id].map(m => m[1])) : 0; p.g.visible = (p.bone ? col === 'bones' : true) && (a < 0.5 || t > a - 1.05 || t === 0); }
    for (const k in jig) { jig[k].position.copy(off(k, t)); jig[k].visible = t < 3; } for (const k in wj) { wj[k].position.copy(off(k, t)); wj[k].visible = t < 2.98 && t > 0.95; } if (t === 0) for (const k in wj) wj[k].visible = true;
    U.uPx.value = col !== 'paint' || t >= 5 ? -40 : t < 4.5 ? 40 : lerp(22, -24, (t - 4.5) / 0.5);
    if (key !== col) { key = col; for (const p of P) for (const m of p.g.children) { const u = m.userData; if (p.bone) { m.material = BONE[p.bone]; continue; } m.visible = !(u.tr && col !== 'paint'); m.material = col === 'paint' ? u.own : col === 'bones' ? GHOST : flat(FCOL[col][p.k[col]]); m.castShadow = col !== 'bones' && !u.tr; } renderer.shadowMap.needsUpdate = true; } } };
  return part;
}

/* Strebe oder freitragend: Cessna 172 mit Auftriebspfeilen und dem Biegemoment als Band über dem Flügel */
function makeCant(parent) {
  const g = group(parent), C = makeC172(T), ac = group(g); ac.add(C.root); C.root.traverse(o => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  const bx = new T.Box3().setFromObject(C.root); ac.position.y = -bx.min.y; g.updateMatrixWorld(true);
  const strut = C.byId.struts, NB = 60, bands = [], col = new T.Color();
  for (const sd of [1, -1]) { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(NB * 6), 3)); geo.setAttribute('color', new T.BufferAttribute(new Float32Array(NB * 6), 3)); const ix = []; for (let i = 0; i < NB - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } geo.setIndex(ix); const m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: 0.86, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 4; g.add(m); bands.push({ sd, m, geo }); }
  const lift = []; for (const sd of [1, -1]) for (let i = 0; i < 7; i++) { const a = arrow('#1d9bf0', 0.035); g.add(a); lift.push({ sd, i, a }); } const pull = [1, -1].map(sd => { const a = arrow('#e8590c', 0.05); g.add(a); return { sd, a }; });
  let key = '', cur = null;
  const o = { g, bx, get cur() { return cur; }, upd(cw) {
    const big = cw === 'a321'; ac.visible = !big; if (strut) strut.g ? strut.g.visible = cw === 'c172' : strut.visible = cw === 'c172'; const F = part('fal'); F.g.visible = big; if (big) F.upd(5, S.col === 'paint' ? 'paint' : 'paint');
    if (key === cw) return; key = cw; const type = big ? 'a321' : 'c172', w = R.WG[type]; cur = R.wingM(type, cw === 'c172'); const MX = big ? cur.max : R.wingM('c172', false).max, hh = big ? 9 : 2.6;
    const topOf = (sd, s) => { if (big) return F.A.W[sd].pt(s, 0.35, true); return V(o.wx, o.wy - 0.3 + 0.03 * s, sd * s); };
    for (const b of bands) { const P = b.geo.attributes.position, K = b.geo.attributes.color; for (let i = 0; i < NB; i++) { const p = topOf(b.sd, cur.S[i]), h = cur.M[i] / MX * hh; P.setXYZ(i * 2, p.x, p.y + 0.06, p.z); P.setXYZ(i * 2 + 1, p.x, p.y + 0.06 + Math.abs(h) + 0.01, p.z); const u = clamp(Math.abs(cur.M[i]) / MX, 0, 1); col.set(u < 0.5 ? '#3aa7f0' : '#f0b429').lerp(new T.Color(u < 0.5 ? '#f0b429' : '#e0362c'), u < 0.5 ? u * 2 : u * 2 - 1); K.setXYZ(i * 2, col.r, col.g, col.b); K.setXYZ(i * 2 + 1, col.r, col.g, col.b); } P.needsUpdate = K.needsUpdate = true; }
    for (const l of lift) { const s = lerp(w.r + 0.3, w.b2 * 0.97, l.i / 6), p = topOf(l.sd, s); p.y -= big ? 1.6 : 0.65; p.x += big ? 0.3 : 0.6; l.a.scale.setScalar(1); l.a.set(p, V(0, 1, 0), (big ? 1.3 : 0.75) * Math.sqrt(1 - (s / w.b2) ** 2) + 0.12); }
    for (const q of pull) { const a = V(o.wx + 0.5, o.wy - 0.25, q.sd * w.st), b = V(o.wx + 0.5, o.wy - 1.45, q.sd * 0.75), d = b.clone().sub(a); q.a.set(a.clone().addScaledVector(d, 0.25), d, cw === 'c172' ? 0.9 : 0); q.a.visible = cw === 'c172'; }
  } };
  const wb = new T.Box3(); C.parts.forEach(p => { if (/wing/.test(p.id)) wb.expandByObject(p.g); }); const c = wb.isEmpty() ? bx : wb; o.wx = lerp(c.min.x, c.max.x, 0.6); o.wy = c.max.y + 0.05; o.wing = c; return o;
}
