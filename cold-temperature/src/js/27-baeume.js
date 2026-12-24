// Verschneiter Wald in der Nähe der Kamera: Bäume stehen nur, wo das Satellitenbild dunkel ist, und nur bis 450 m.
const onField = (x, z) => { const s = -(x * R0.x + z * R0.z), l = x * RS.x + z * RS.z; return s > -1.0 && s < 3.4 && Math.abs(l) < 0.2; };
const TREES = (() => {
  const R = COARSE ? 0.75 : 1.15, CELL = COARSE ? 0.024 : 0.017, MAX = COARSE ? 5000 : 16000, dum = new T.Object3D(), col = new T.Color(); let mask = null, mw = 0, mh = 0, last = V(99, 0, 99);
  const p = [], n = [], c = [], ring = (r, y0, y1, s) => { const K = 7; for (let k = 0; k < K; k++) { const a = k / K * TAU, b = (k + 1) / K * TAU, q = [[Math.cos(a) * r, y0, Math.sin(a) * r], [0, y1, 0], [Math.cos(b) * r, y0, Math.sin(b) * r]]; for (const v of q) { p.push(...v); const L = Math.hypot(v[0], 0.4 * r, v[2]) || 1; n.push(v[0] / L, 0.5, v[2] / L); if (v[1] === y1) c.push(2.5 * s, 2.55 * s, 2.9 * s); else c.push(0.8 * s, 0.85 * s, 0.9 * s); } } };
  ring(0.2, 0.07, 0.42, 0.78); ring(0.165, 0.27, 0.64, 0.88); ring(0.12, 0.5, 0.84, 1); ring(0.075, 0.7, 1, 1.12);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  const M0 = new T.MeshLambertMaterial({ vertexColors: true }), fog = M0.onBeforeCompile = s => { s.uniforms.uFogD = terrU.uFogD; s.uniforms.uFog = terrU.uFog; s.fragmentShader = 'uniform float uFogD; uniform vec3 uFog;\n' + s.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uFog, 1.0 - exp(-pow(length(vViewPosition) * uFogD, 1.25)));\n#include <dithering_fragment>'); }, im = new T.InstancedMesh(g, M0, MAX); im.count = 0; im.frustumCulled = false; im.raycast = () => {}; scene.add(im); im.setColorAt(0, col);
  texOK.push((k, img) => { if (k !== 'tN') return; try { const w = 2400, h = 1400, q = canvasTex(w, h).g; q.drawImage(img, 0, 0, w, h); const d = q.getImageData(0, 0, w, h).data; mask = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) { const r = d[i * 4], e = d[i * 4 + 1], b = d[i * 4 + 2], l = r + e + b; mask[i] = l < 330 ? 1 : 0; } mw = w; mh = h; last.set(99, 0, 99); } catch (e) { mask = null; } });
  function build(x0, z0) {
    let m = 0; const i0 = Math.floor((x0 - R) / CELL), i1 = Math.ceil((x0 + R) / CELL), j0 = Math.floor((z0 - R) / CELL), j1 = Math.ceil((z0 + R) / CELL);
    for (let j = j0; j < j1 && m < MAX; j++) for (let i = i0; i < i1 && m < MAX; i++) {
      let h = (i * 374761393 + j * 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); const a = ((h ^ h >>> 16) >>> 0) / 4294967296, b = (h >>> 8 & 255) / 255, x = (i + a) * CELL, z = (j + b) * CELL, d = Math.hypot(x - x0, z - z0) / R; if (d > 1 || onField(x, z)) continue;
      const u = Math.floor((x + 5) / 24 * mw), v = Math.floor((z + 5) / 14 * mh); if (u < 0 || v < 0 || u >= mw || v >= mh || !mask[v * mw + u]) continue; const y = hAt(x, z); if (y > 0.45 * VX) continue;
      const s = (0.013 + 0.011 * a) * (1 - sstep(0.7, 1, d)) * (1 - 0.4 * sstep(0.5, 0.8, y)); dum.position.set(x, y - 0.001, z); dum.rotation.y = a * 6; dum.scale.set(s * (0.8 + 0.4 * b), s, s * (0.8 + 0.4 * b)); dum.updateMatrix(); im.setMatrixAt(m, dum.matrix); col.setRGB(0.24 + 0.09 * a, 0.28 + 0.08 * b, 0.28 + 0.06 * a); im.setColorAt(m, col); m++;
    }
    im.count = m; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
  }
  return { im, step(p) { const g = p.y - hAt(p.x, p.z); im.visible = !!mask && g < 1.1; if (!im.visible || Math.hypot(p.x - last.x, p.z - last.z) < R * 0.16) return; last.copy(p); build(p.x, p.z); } };
})();
