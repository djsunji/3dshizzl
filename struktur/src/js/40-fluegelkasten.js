// Der Flügelkasten im Prüfstand: Holme, Rippen, Stringer und Haut, links eingespannt, rechts belastet.
// Lasten: 'bend' (Auftrieb biegt nach oben), 'down' (am Boden), 'twist' (Verdrehen), 'drag' (nach hinten). Beult ohne Stringer.
const BOX = group(scene);
const BX = { x0: -3.2, L: 6.4, cy: 2.6, c0: 0.95, c1: 0.72, h0: 0.31, h1: 0.2 };
const bxU = { uB: { value: 0 }, uT: { value: 0 }, uD: { value: 0 }, uBk: { value: 0 }, uPz: { value: 0.21 }, uCut: { value: 0.35 } };
const bxC = u => lerp(BX.c0, BX.c1, u), bxH = u => lerp(BX.h0, BX.h1, u);
{
  // part: 1 Oberhaut, 2 Unterhaut, 3 Stringer und Gurte, 4 Stege, 5 Rippen, 0 Rest
  const flex = part => `
    float u = clamp((p.x + 3.2) / 6.4, 0.0, 1.0), hh = mix(0.31, 0.20, u), cc = mix(0.95, 0.72, u), y = p.y - 2.6, z = p.z;
    float m = 1.0 - 0.8 * u;
    ${part === 1 ? 'if (uBk > 0.0) { float w = sin(3.14159 * (p.x + 3.2) / 0.32) * sin(3.14159 * (z + cc) / uPz) * smoothstep(0.98, 0.8, abs(z) / cc) * smoothstep(0.0, 0.06, u) * smoothstep(1.0, 0.9, u); y += (max(w, -0.12) + 0.12) * uBk * 0.055 * m; h.x += abs(w) * uBk * -0.35; }' : ''}
    ${part >= 1 && part <= 3 ? 'h.x += -uB * m * clamp(y / hh, -1.0, 1.0) - uD * m * clamp(z / cc, -1.0, 1.0); h.y = abs(uT) * 0.85; h.z = 0.95;' : ''}
    ${part === 4 ? 'h.y = clamp(abs(uB) * 0.55 + abs(uT) * 0.85, 0.0, 1.0); h.x = -uD * m * sign(z); h.z = 0.95;' : ''}
    ${part === 5 ? 'h.y = clamp(abs(uT) * 0.5 + abs(uB) * 0.12, 0.0, 1.0); h.z = 0.8;' : ''}
    float a = uT * 0.30 * u * u * (1.5 - 0.5 * u), ca = cos(a), sa = sin(a); vec2 q = vec2(ca * y - sa * z, sa * y + ca * z);
    p.y = 2.6 + q.x + uB * 0.80 * (3.0 * u * u - u * u * u) * 0.5; p.z = q.y + uD * 0.38 * u * u;`;
  const vdecl = 'uniform float uB, uT, uD, uBk, uPz;';
  const RIB = 10, ribX = i => BX.x0 + 0.06 + i * (BX.L - 0.12) / (RIB - 1);
  const rivF = `vec2 q = vS; float rr = rivet(vec2(q.x, abs(fract((q.y + 0.5) * 9.0) - 0.5) / 9.0 * 1.7), 0.05, 0.007).x;
    float rx = abs(fract((q.x + 3.14) / 0.6978 + 0.5) - 0.5) * 0.6978; rr = max(rr, rivet(vec2(q.y * 1.7, rx), 0.05, 0.007).x); diffuseColor.rgb *= 1.0 - 0.45 * rr;`;
  const riv0 = CRACK_GLSL;
  const pm = (c, part, o, f) => patch(mStd(c, Object.assign({ roughness: 0.45, metalness: 0.25, side: T.DoubleSide }, o)), Object.assign({ key: 'box' + part + (f ? 'r' : '') + (f && f.cut ? 'c' : ''), u: Object.assign({}, bxU, f ? crackU() : {}), vdecl, flex: flex(part) }, f ? { uv: true, fdecl: riv0 + 'uniform float uCut;', frag: (f.cut ? 'if (vS.x > uCut) discard;' : '') + rivF } : {}));
  const prim = '#9fa84e', primD = '#8a9444';
  BOX.userData.mats = { skin: '#d3d8dd', stringer: prim };
  // Häute: Netz in x und z, uv = (x, Anteil der Sehne −0,5…0,5)
  const skin = sgn => { const nx = 128, nz = 60, pos = [], nor = [], uv = [], idx = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const u = i / nx, v = j / nz * 2 - 1, x = BX.x0 + u * BX.L; pos.push(x, BX.cy + sgn * (bxH(u) * (1 - 0.10 * v * v) + 0.006), v * bxC(u)); nor.push(0, sgn, 0); uv.push(x, v / 2); if (i < nx && j < nz) { const a = i * (nz + 1) + j, b = a + nz + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
  BOX.userData.top = mesh(skin(1), pm('#ccd2d8', 1, { metalness: 0.75, roughness: 0.36 }, { cut: true }), BOX);
  BOX.userData.bot = mesh(skin(-1), pm('#ccd2d8', 2, { metalness: 0.75, roughness: 0.36 }, {}), BOX);
  // Längsteile folgen Sehne und Höhe: Kasten mit Unterteilung, danach verjüngt
  const taper = (g, v, sgn, inset) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) - BX.x0) / BX.L; p.setY(i, BX.cy + sgn * (bxH(u) * (1 - 0.10 * v * v) - inset) + p.getY(i)); p.setZ(i, v * bxC(u) + p.getZ(i)); } return g; };
  const bar = (w, h, dy, dz) => boxG(BX.L, h, w, BX.x0 + BX.L / 2, dy, dz, 48, 1, 1);
  const strG = []; for (const sgn of [1, -1]) for (let j = 1; j < 9; j++) { const v = -1 + j * 2 / 9; strG.push(taper(bar(0.045, 0.005, 0, 0), v, sgn, 0.004), taper(bar(0.005, 0.05, -sgn * 0.026, 0), v, sgn, 0.004), taper(bar(0.03, 0.005, -sgn * 0.05, 0.014), v, sgn, 0.004)); }
  BOX.userData.str = mesh(mergeG(strG), pm(prim, 3), BOX); BOX.userData.str.castShadow = true;
  // Holme: Steg über die ganze Höhe, Gurte oben und unten, Steifen
  const webG = [], capG = [];
  for (const v of [-1, 1]) {
    const n = 48, pos = [], idx = []; for (let i = 0; i <= n; i++) { const u = i / n, x = BX.x0 + u * BX.L, z = v * (bxC(u) - 0.02), h = bxH(u) * 0.9; pos.push(x, BX.cy - h, z, x, BX.cy + h, z); if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); webG.push(g);
    for (const sgn of [1, -1]) capG.push(taper(bar(0.1, 0.022, -sgn * 0.006, -v * 0.06), v, sgn, 0.012), taper(bar(0.018, 0.085, -sgn * 0.045, -v * 0.03), v, sgn, 0.012));
    for (let i = 0; i < 26; i++) { const x = BX.x0 + 0.13 + i * 0.245, u = (x - BX.x0) / BX.L; webG.push(boxG(0.014, bxH(u) * 1.7, 0.035, x, BX.cy, v * (bxC(u) + 0.0), 1, 4, 1)); }
  }
  mesh(mergeG(webG), pm('#7f8f9f', 4, { metalness: 0.5 }), BOX).castShadow = true; mesh(mergeG(capG), pm('#93a2b1', 3, { metalness: 0.5 }), BOX);
  // Rippen mit Erleichterungslöchern und Ausschnitten für die Stringer
  const ribG = []; for (let i = 0; i < RIB; i++) {
    const x = ribX(i), u = (x - BX.x0) / BX.L, c = bxC(u) - 0.035, h = bxH(u), sh = new T.Shape(), e = 0.012, top = v => h * (1 - 0.10 * v * v) - e; const pts = [];
    const side = sgn => { const L = []; for (let k = 0; k <= 18; k++) { const v = -1 + k / 9; L.push([v * c, sgn * top(v)]); } const o = []; for (let k = 0; k < L.length; k++) { const v = -1 + k / 9; o.push(L[k]); if (k % 2 === 1 && 0) void v; } return o; };
    pts.push(...side(-1), ...side(1).reverse()); pts.forEach((q, k) => k ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1]));
    for (let j = 0; j < 4; j++) { const p = new T.Path(), cx = (-0.75 + j * 0.5) * c, r = h * 0.52; p.absellipse(cx, 0, Math.min(r, c * 0.19), r, 0, TAU, true); sh.holes.push(p); }
    const g = new T.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false, curveSegments: 20 }); g.rotateY(-Math.PI / 2); g.translate(x + 0.006, BX.cy, 0); ribG.push(g);
    for (let j = 0; j < 4; j++) { const tg = new T.TorusGeometry(1, 0.05, 6, 28); tg.scale(Math.min(h * 0.52, c * 0.19), h * 0.52, 0.12); tg.rotateY(-Math.PI / 2); tg.translate(x, BX.cy, (-0.75 + j * 0.5) * c); ribG.push(tg); }
  }
  BOX.userData.rib = mesh(mergeG(ribG), pm('#c98f3a', 5, { roughness: 0.5 }), BOX); BOX.userData.rib.castShadow = true;
  // Nase und Hinterkante nur angedeutet (durchsichtig), damit man das Profil erkennt
  const prof = (pts) => { const pos = [], idx = [], n = 32; for (let i = 0; i <= n; i++) { const u = i / n, c = bxC(u), h = bxH(u); for (const [a, b] of pts) pos.push(BX.x0 + u * BX.L, BX.cy + b * h, a * c); } const m = pts.length; for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, a + 1, b, b, a + 1, b + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const ghost = patch(new T.MeshPhysicalMaterial({ color: lin('#cfdcea'), transparent: true, opacity: 0.2, side: T.DoubleSide, roughness: 0.12, depthWrite: false }), { key: 'box0', u: bxU, vdecl, flex: flex(0) });
  const le = []; for (let k = 0; k <= 20; k++) { const a = Math.PI / 2 + k / 20 * Math.PI; le.push([-1 + Math.cos(a) * 0.42, Math.sin(a) * 0.9]); }
  mesh(prof(le), ghost, BOX); mesh(prof([[1, 0.9], [1.35, 0.62], [1.75, 0.3], [2.15, 0.02], [1.75, -0.12], [1.35, -0.5], [1, -0.9]]), ghost, BOX);
  // Einspannung: Wand aus Stahl
  const wall = group(BOX); const ws = mStd('#2f5fa8', { roughness: 0.45, metalness: 0.3 });
  mesh(new T.BoxGeometry(0.5, 4.6, 3.6), ws, wall, [-3.49, 2.3, 0]).castShadow = true;
  for (const z of [-1.4, 1.4]) { const b = mesh(new T.BoxGeometry(2.6, 0.24, 0.24), ws, wall, [-4.6, 2, z], [0, 0, 0.95]); b.castShadow = true; }
  const bolt = new T.InstancedMesh(new T.CylinderGeometry(0.035, 0.035, 0.05, 6), M.steel, 40), m4 = new T.Matrix4(), q = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2);
  for (let i = 0; i < 40; i++) { const t = i < 20 ? [(-1 + (i + 0.5) / 10) * 1.05, 0.42] : [(-1 + (i - 19.5) / 10) * 1.05, -0.42]; m4.compose(V(-3.22, BX.cy + t[1], t[0]), q, V(1, 1, 1)); bolt.setMatrixAt(i, m4); } wall.add(bolt);
  // Belastung an der Spitze: Rahmen und Zylinder
  BOX.userData.yoke = group(BOX); mesh(new T.BoxGeometry(0.1, 0.5, 1.62), ws, BOX.userData.yoke, [0, 0, 0]).castShadow = true;
}
const BXA = [0, 1, 2, 3].map(() => { const a = arrow('#1d9bf0', 0.045); BOX.add(a); return a; });
function boxPoint(x, y, z) {                                          // gleicher Ort wie im Schattierer (für Schilder und Pfeile)
  const u = clamp((x - BX.x0) / BX.L, 0, 1), a = bxU.uT.value * 0.30 * u * u * (1.5 - 0.5 * u), c = Math.cos(a), s = Math.sin(a);
  return V(x, BX.cy + c * y - s * z + bxU.uB.value * 0.80 * (3 * u * u - u * u * u) * 0.5, s * y + c * z + bxU.uD.value * 0.38 * u * u);
}
// Beullast in % der sicheren Last: mit Stringern über der Bruchlast, ohne bei einem Drittel
const BUCKLE = { with: 165, without: 35 };
const BXS = { b: 0, t: 0, d: 0, bk: 0 };
function placeBox(dt) {
  const L = S.load / 100, tg = { b: S.box === 'bend' ? L : S.box === 'down' ? -L * 0.5 : 0, t: S.box === 'twist' ? L : 0, d: S.box === 'drag' ? L : 0 };
  const lim = S.stri ? BUCKLE.with : BUCKLE.without; tg.bk = S.box === 'bend' ? smooth(S.load, lim, lim * 2.2) * 1.3 : 0;
  const k = dt > 0 ? 1 - Math.exp(-dt * 6) : 1; for (const n in BXS) { BXS[n] += (tg[n] - BXS[n]) * k; if (Math.abs(tg[n] - BXS[n]) < 1e-4) BXS[n] = tg[n]; }
  bxU.uB.value = BXS.b; bxU.uT.value = BXS.t; bxU.uD.value = BXS.d; bxU.uBk.value = BXS.bk; bxU.uPz.value = S.stri ? 0.2 : 0.62;
  bxU.uCut.value = S.cover ? 9 : 0.02;
  BOX.userData.str.visible = S.stri;
  const y = BOX.userData.yoke, p = boxPoint(3.26, 0, 0); y.position.copy(p); y.rotation.set(BXS.t * 0.30, 0, BXS.b * 0.80 * 1.5 / BX.L);
  const col = S.box === 'down' ? '#e8590c' : '#1d9bf0'; BXA.forEach(a => { a.userData.mat.color.copy(lin(col)); a.userData.mat.emissive.copy(lin(col)); a.visible = false; });
  if (!S.arrows) return;
  if (S.box === 'bend') BXA[0].set(boxPoint(3.26, 0.3, 0), up, 0.25 + 1.1 * L); else if (S.box === 'down') BXA[0].set(boxPoint(3.26, 1.0 + 0.5 * L, 0), dn, 0.25 + 0.5 * L);
  else if (S.box === 'twist') { BXA[0].set(boxPoint(3.26, -0.3, 0.8), up, 0.3 + 0.8 * L); BXA[1].set(boxPoint(3.26, 0.3, -0.8), dn, 0.3 + 0.8 * L); } else BXA[0].set(boxPoint(3.26, 0, 0.85), V(0, 0, 1), 0.3 + 0.9 * L);
}
