// Drähte, die sich biegen und abnützen (Netz wird auf der CPU nachgeführt), und der Lichtbogen mit Funken und Licht.
const LITZE = (function () { const c = canvasTex(128, 128), g = c.g; g.fillStyle = '#d9a071'; g.fillRect(0, 0, 128, 128); g.lineWidth = 9; for (let k = -2; k < 9; k++) { g.strokeStyle = '#7d421c'; g.beginPath(); g.moveTo(k * 21.33, 0); g.lineTo(k * 21.33 + 64, 128); g.stroke(); g.strokeStyle = 'rgba(255,232,205,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(k * 21.33 + 11, 0); g.lineTo(k * 21.33 + 75, 128); g.stroke(); g.lineWidth = 9; } c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.needsUpdate = true; return c.t; })();
const COPW = new T.MeshStandardMaterial({ map: LITZE, metalness: 0.6, roughness: 0.32 });
// Isolierung mit aufgedruckter Kennung: uv.x läuft um den Draht, uv.y entlang
function wireMat(col, id, o, sh) { const c = canvasTex(256, 1024), g = c.g; g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 1024); g.fillStyle = '#4b5058'; g.font = `600 30px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [x, y] of [[54, 250], [182, 760]]) { g.save(); g.translate(x, y); g.rotate(-Math.PI / 2); g.fillText(id, 0, 0); g.restore(); } c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(1, 0.2); c.t.offset.y = sh || 0; c.t.needsUpdate = true; return skin(new T.MeshPhysicalMaterial(Object.assign({ color: lin(col), map: c.t, roughness: 0.42, metalness: 0, clearcoat: 0.45, clearcoatRoughness: 0.35 }, o)), { sc: [5, 14, 14], c: 0.05, r: 0.3, b: 0.012 }); }
/* Ein Draht entlang x von x0 bis x1. fn(x) → [y, z, Radius, Schnittebene unten (Abstand vom Drahtmittelpunkt) oder null, r, g, b (nur mit Farben)] */
function strand(parent, mat, x0, x1, nx, nr, colors, warp) { // warp: Verteilung der Ringe, u von -1 bis 1
  const X = i => { const u = i / nx; return warp ? lerp(x0, x1, 0.5 + 0.5 * warp(u * 2 - 1)) : lerp(x0, x1, u); };
  const N = (nx + 1) * (nr + 1), pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), col = colors ? new Float32Array(N * 3) : null, idx = [];
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nr; j++) { const k = i * (nr + 1) + j; uv[k * 2] = j / nr; uv[k * 2 + 1] = X(i) * 0.8; if (i < nx && j < nr) idx.push(k, k + 1, k + nr + 1, k + 1, k + nr + 2, k + nr + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); if (col) g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; parent.add(m); const cs = [], sn = []; for (let j = 0; j <= nr; j++) { cs.push(Math.cos(j / nr * TAU)); sn.push(Math.sin(j / nr * TAU)); }
  return { m, set(fn) {
    let p = null; for (let i = 0; i <= nx; i++) {
      const x = X(i), q = fn(x, i); if (!p) p = fn(x + 0.01); else p = fn(x - 0.01); const s = i ? -1 : 1, dy = (p[0] - q[0]) / (0.01 * s), dz = (p[1] - q[1]) / (0.01 * s), dr = (p[2] - q[2]) / (0.01 * s);
      for (let j = 0; j <= nr; j++) {
        const k = (i * (nr + 1) + j) * 3, c = cs[j], e = sn[j]; let y = q[2] * c, ny = c, nz = e, nx_ = -(dy * c + dz * e) - clamp(dr, -2, 2); if (q[3] !== null && q[3] !== undefined && y < -q[3]) { y = -q[3]; ny = -1; nz = 0; nx_ = 0; }
        pos[k] = x; pos[k + 1] = q[0] + y; pos[k + 2] = q[1] + q[2] * e; const l = Math.hypot(nx_, ny, nz) || 1; nor[k] = nx_ / l; nor[k + 1] = ny / l; nor[k + 2] = nz / l; if (col) { const w = q[7] ? q[7](x, j / nr) : 0; col[k] = lerp(q[4], 0.012, w); col[k + 1] = lerp(q[5], 0.011, w); col[k + 2] = lerp(q[6], 0.01, w); }
      }
    } for (const a in g.attributes) if (a !== 'uv') g.attributes[a].needsUpdate = true;
  } };
}

/* ---------- Lichtbogen ---------- */
const ARCG = (function () { const c = canvasTex(256, 256), g = c.g.createRadialGradient(128, 128, 2, 128, 128, 127); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.09, 'rgba(240,247,255,1)'); g.addColorStop(0.22, 'rgba(150,196,255,.72)'); g.addColorStop(0.5, 'rgba(90,140,255,.24)'); g.addColorStop(1, 'rgba(70,110,255,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 256, 256); return c.t; })();
const ARCS = [];
// size: Länge des Bogens; o.grav: Fall der Funken, o.n: Zahl der Funken
function arcFx(parent, pos, size, o) {
  o = o || {}; const g = group(parent, pos), r = rng(o.seed || 7), n = o.n || 46, hot = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), bolt = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6), hot, 21), sm = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), sp = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), sm, n), gl = new T.Sprite(new T.SpriteMaterial({ map: ARCG, transparent: true, depthWrite: false, toneMapped: false })), L = new T.PointLight(0xbcd6ff, 0, size * 22, 1.6);
  for (const m of [bolt, sp]) { m.frustumCulled = false; m.renderOrder = 8; g.add(m); } gl.renderOrder = 9; g.add(gl); L.position.set(0, size * 0.4, size * 0.8); g.add(L); const P = Array.from({ length: n }, () => ({ l: 0, p: V(0, 0, 0), v: V(0, 0, 0), a: 1 })), ob = new T.Object3D(), up = V(0, 1, 0), a = V(0, 0, 0), b = V(0, 0, 0), d = V(0, 0, 0), c = new T.Color(); for (let i = 0; i < n; i++) sp.setColorAt(i, c.set('#ffffff')); let lv = 0, k = 0, owe = 0;
  const A = { g, lv: 0, hot, set(q) { k = q; }, burst(q) { owe += q; lv = Math.max(lv, 1); }, clear() { k = lv = owe = 0; P.forEach(p => { p.l = 0; }); A.step(0); },
    step(dt) {
      lv = k > lv ? k : Math.max(k, lv - dt * 9); A.lv = lv; const on = lv > 0.03; bolt.visible = gl.visible = on; L.intensity = on ? lv * (1.6 + 0.8 * r()) : 0; owe += k * dt * 90;
      if (on) { for (let s = 0; s < 3; s++) { const e = o.to || [0, -size, 0]; a.set((r() - 0.5) * size * 0.5, 0, (r() - 0.5) * size * 0.4); for (let i = 0; i < 7; i++) { const u = (i + 1) / 7; b.set(e[0] * u + (r() - 0.5) * size * 0.42, e[1] * u + (r() - 0.5) * size * 0.1, e[2] * u + (r() - 0.5) * size * 0.42); d.subVectors(b, a); const l = d.length(); ob.position.copy(a).addScaledVector(d, 0.5); ob.quaternion.setFromUnitVectors(up, d.normalize()); const w = size * 0.028 * (s ? 0.6 : 1) * lv; ob.scale.set(w, l, w); ob.updateMatrix(); bolt.setMatrixAt(s * 7 + i, ob.matrix); a.copy(b); } } bolt.instanceMatrix.needsUpdate = true; gl.scale.setScalar(size * (3.6 + 1.6 * r()) * (0.4 + 0.6 * lv)); gl.material.opacity = clamp(lv * 1.1, 0, 1); }
      let any = false; P.forEach((p, i) => { if (p.l <= 0 && owe >= 1) { owe--; const t = r() * TAU, q = (0.5 + r()) * size * (o.v || 5); p.l = p.a = 0.35 + r() * 0.75; p.p.set(0, -size * 0.3, 0); p.v.set(Math.cos(t) * q * 0.8, (r() * 1.1 - 0.25) * q, Math.sin(t) * q * 0.8); } if (p.l > 0) { p.l -= dt; p.v.y -= (o.grav || 9) * size * dt; p.p.addScaledVector(p.v, dt); any = true; const u = clamp(p.l / p.a, 0, 1); ob.position.copy(p.p); ob.quaternion.setFromUnitVectors(up, d.copy(p.v).normalize()); ob.scale.set(size * 0.025 * (0.4 + u), size * 0.09 * (0.4 + u), size * 0.025 * (0.4 + u)); sp.setColorAt(i, c.setRGB(1, 0.25 + 0.75 * u, 0.05 + 0.8 * u * u)); } else ob.scale.setScalar(1e-5); ob.updateMatrix(); sp.setMatrixAt(i, ob.matrix); }); owe = Math.min(owe, 30); sp.visible = any; sp.instanceMatrix.needsUpdate = true; if (sp.instanceColor) sp.instanceColor.needsUpdate = true;
    } }; ARCS.push(A); return A;
}
