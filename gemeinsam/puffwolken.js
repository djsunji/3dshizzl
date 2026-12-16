/* ---------- Weiche Wolken aus Billboards (Dejan 16.12.2026: nie mehr Wolken aus Kugeln) ----------
   Gemeinsame Vorlage: in ein Modell kopieren (js/NN-puffwolken.js), dann
     const W = makePuffWolken(T, { top: '#ffffff', bottom: '#8f9aab', fogColor: '#c9d6e4', fogDensity: 0 });
     W.set([[x, y, z, r, licht 0..1], …]); scene.add(W.mesh);
   Jeder Eintrag ist ein Bausch mit Radius r: ein zur Kamera gedrehtes Rechteck mit weichem, ausgefranstem Rand
   (Rauschen im Atlas), hell oben und auf der Sonnenseite, grau unten. Viele überlappende Bäusche ergeben die Wolke.
   Läuft mit three r128 und r147 (nur ShaderMaterial und BufferGeometry). */
function makePuffWolken(T, o) {
  o = o || {};
  // Atlas 2 × 2: vier verschiedene ausgefranste Bäusche (Alpha) mit leichter Schattierung (Rot = Helligkeit)
  const C = 128, W = C * 2, D = new Uint8Array(W * W * 4);
  let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const G = 16, L = Array.from({ length: 4 }, () => Float32Array.from({ length: G * G }, rnd));
  const nz = (k, x, y) => { // weiches, kachelbares Rauschen 0..1 aus drei Oktaven
    let v = 0, a = 0.5, f = 4;
    for (let o2 = 0; o2 < 3; o2++, a *= 0.5, f *= 2) {
      const fx = (x * f) % G, fy = (y * f) % G, x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, w = fy - y0, su = u * u * (3 - 2 * u), sw = w * w * (3 - 2 * w);
      const g = L[k], i = (yy, xx) => g[((yy % G + G) % G) * G + ((xx % G + G) % G)];
      v += a * ((i(y0, x0) * (1 - su) + i(y0, x0 + 1) * su) * (1 - sw) + (i(y0 + 1, x0) * (1 - su) + i(y0 + 1, x0 + 1) * su) * sw);
    }
    return v / 0.875;
  };
  for (let k = 0; k < 4; k++) {
    const ox = (k % 2) * C, oy = (k >> 1) * C;
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) {
      const px = (i + 0.5) / C * 2 - 1, py = (j + 0.5) / C * 2 - 1, r = Math.sqrt(px * px + py * py);
      const n = nz(k, i / C, j / C), m = r + (n - 0.5) * 0.55;                 // ausgefranster Rand
      const a = Math.max(0, Math.min(1, (0.92 - m) / 0.42));
      const sh = Math.max(0, Math.min(1, 0.55 + 0.45 * (-py) * 0.7 + (n - 0.5) * 0.6)); // oben heller, Rauschen gibt Buckel
      const p = ((oy + j) * W + ox + i) * 4;
      D[p] = Math.round(sh * 255); D[p + 1] = D[p]; D[p + 2] = D[p]; D[p + 3] = Math.round(a * a * (3 - 2 * a) * 255);
    }
  }
  const tex = new T.DataTexture(D, W, W, T.RGBAFormat, T.UnsignedByteType);
  tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
  const lin = c => { const x = new T.Color(c); if (x.convertSRGBToLinear) x.convertSRGBToLinear(); return x; };
  const U = {
    tPuff: { value: tex }, uTop: { value: lin(o.top || '#ffffff') }, uBot: { value: lin(o.bottom || '#8f9aab') },
    uFog: { value: lin(o.fogColor || '#c9d6e4') }, uFogD: { value: o.fogDensity || 0 }, uOp: { value: o.opacity == null ? 1 : o.opacity }
  };
  const mat = new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, extensions: { fragDepth: true }, // fragDepth: für logarithmicDepthBuffer (sonst wirkungslos)
    vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 aC; attribute vec2 aQ; attribute vec3 aR;
varying vec2 vUv; varying float vL; varying float vFog; varying vec2 vQ;
uniform float uFogD;
void main(){
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float ang = aR.z * 6.2832; vec2 cs = vec2(cos(ang), sin(ang));
  vec2 q = vec2(cs.x * aQ.x - cs.y * aQ.y, cs.y * aQ.x + cs.x * aQ.y);
  vec3 c0 = (modelMatrix * vec4(aC, 1.0)).xyz;
  vec3 w = c0 + (right * q.x + up * q.y) * aR.x;
  float cell = floor(fract(aR.z * 7.0) * 4.0);
  vUv = (vec2(mod(cell, 2.0), floor(cell / 2.0)) + aQ * 0.5 + 0.5) * 0.5;
  vQ = aQ; vL = aR.y;
  vFog = 1.0 - exp(-length(cameraPosition - c0) * uFogD);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
#include <logdepthbuf_vertex>
}`,
    fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
uniform sampler2D tPuff; uniform vec3 uTop; uniform vec3 uBot; uniform vec3 uFog; uniform float uOp;
varying vec2 vUv; varying float vL; varying float vFog; varying vec2 vQ;
void main(){
  #include <logdepthbuf_fragment>
  vec4 t = texture2D(tPuff, vUv);
  float a = t.a * uOp; if (a < 0.01) discard;
  float l = clamp(vL * (0.65 + 0.55 * t.r) + 0.12 * vQ.y, 0.0, 1.0);
  vec3 c = mix(uBot, uTop, l);
  gl_FragColor = vec4(mix(c, uFog, vFog), a);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`
  });
  const geo = new T.BufferGeometry(), mesh = new T.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = o.renderOrder || 5;
  let P = [], idx = null, ord = null;
  // hinten zuerst zeichnen (einmal pro Bild aufrufen, wenn sich die Kamera bewegt): sonst scheinen hintere Bäusche durch
  function sort(cam) {
    if (!idx || !P.length) return;
    const cp = mesh.worldToLocal(cam.getWorldPosition(new T.Vector3())), x = cp.x, y = cp.y, z = cp.z;
    const d = P.map(p => (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y) + (p[2] - z) * (p[2] - z));
    ord.sort((a, b) => d[b] - d[a]);
    for (let k = 0; k < ord.length; k++) { const b = ord[k] * 4, o2 = k * 6; idx[o2] = b; idx[o2 + 1] = b + 1; idx[o2 + 2] = b + 2; idx[o2 + 3] = b; idx[o2 + 4] = b + 2; idx[o2 + 5] = b + 3; }
    geo.index.needsUpdate = true;
  }
  function set(list) {
    P = list.slice(); ord = list.map((_, i) => i);
    const n = list.length, C3 = new Float32Array(n * 12), Q = new Float32Array(n * 8), R = new Float32Array(n * 12), I = [];
    const cq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    list.forEach((p, i) => {
      const r = p[3], l = p[4] == null ? 1 : p[4], h = ((i * 0.6180339) % 1);
      for (let k = 0; k < 4; k++) {
        C3.set([p[0], p[1], p[2]], (i * 4 + k) * 3); Q.set(cq[k], (i * 4 + k) * 2); R.set([r * 1.35, l, h], (i * 4 + k) * 3);
      }
      const b = i * 4; I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
    geo.setAttribute('aC', new T.BufferAttribute(C3, 3)); geo.setAttribute('aQ', new T.BufferAttribute(Q, 2)); geo.setAttribute('aR', new T.BufferAttribute(R, 3));
    geo.setAttribute('position', new T.BufferAttribute(C3, 3));
    idx = new Uint32Array(I); geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
  }
  return { mesh, set, sort, uniforms: U };
}
if (typeof module !== 'undefined') module.exports = makePuffWolken;
