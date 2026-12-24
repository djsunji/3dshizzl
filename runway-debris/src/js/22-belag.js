// Belag aus der Nähe: Splittkörner, Fugen und Flecken im Asphalt, abgefahrene Farbe. Aus der Ferne mittelt sich alles von selbst weg.
// Kachel von 0,8 m: R, G = Neigung der Körner (x, z), B = Helligkeit (Mittel 0,5), A = Höhe
const SPLITT = (() => {
  const N = 512, C = 64, s = N / C, px = new Float32Array(C * C), pz = new Float32Array(C * C), br = new Float32Array(C * C), H = new Float32Array(N * N), B = new Float32Array(N * N), d = new Uint8Array(N * N * 4);
  for (let i = 0; i < C * C; i++) { px[i] = rnd(); pz[i] = rnd(); const q = rnd(); br[i] = 0.40 + 0.34 * rnd() + (q > 0.93 ? 0.34 : q < 0.12 ? -0.18 : 0); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / s, v = y / s, iu = Math.floor(u), iv = Math.floor(v); let a = 9, b = 9, id = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = ((iv + j + C) % C) * C + (iu + i + C) % C, dx = iu + i + px[k] - u, dz = iv + j + pz[k] - v, q = Math.sqrt(dx * dx + dz * dz); if (q < a) { b = a; a = q; id = k; } else if (q < b) b = q; }
    const e = Math.min(1, (b - a) * 2.6), h = e * (2 - e), k = y * N + x; H[k] = h * (0.55 + 0.45 * br[id]) + 0.06 * rnd(); B[k] = lerp(0.20, br[id], Math.min(1, h * 1.25)) + 0.07 * (rnd() - 0.5);
  }
  let m = 0; for (const b of B) m += b; m /= B.length;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = y * N + x, gx = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], gz = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x]; d[4 * k] = 127.5 - 110 * clamp(gx, -1, 1); d[4 * k + 1] = 127.5 - 110 * clamp(gz, -1, 1); d[4 * k + 2] = 255 * clamp(B[k] * 0.5 / m, 0, 1); d[4 * k + 3] = 255 * clamp(H[k], 0, 1); }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
})();
// k: 0 Schulter und Rollweg, 1 Piste mit Fertigerfugen und Rissen, 2 Farbe auf dem Belag
function korn(m, k) {
  m.onBeforeCompile = sh => {
    sh.uniforms.tKorn = { value: SPLITT };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tKorn; vec4 gKo; vec2 gKp;
float kh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float kn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); i = mod(i, 512.0); return mix(mix(kh(i), kh(i + vec2(1.0, 0.0)), f.x), mix(kh(i + vec2(0.0, 1.0)), kh(i + 1.0), f.x), f.y); }`)
      .replace('#include <map_fragment>', `
  { // Lage am Boden, aus der Kamera gerechnet, damit sie auch weit draussen genau bleibt
    vec3 rel = (vec4(-vViewPosition, 0.0) * viewMatrix).xyz; vec2 p = rel.xz + cameraPosition.xz; gKp = p; float fw = max(length(dFdx(rel.xz)), length(dFdy(rel.xz)));
    gKo = texture2D(tKorn, p / 0.8); vec4 k2 = texture2D(tKorn, mat2(0.6, 0.8, -0.8, 0.6) * p / 1.37 + 0.31); float nah = 1.0 - smoothstep(0.004, 0.05, fw), gr = kn(p / 0.9) * 0.5 + kn(p / 3.7 + 9.0) * 0.3 + kn(p / 0.21 + 3.0) * 0.2;
    gKo = mix(gKo, k2, 0.35 * smoothstep(0.35, 0.65, kn(p / 0.33 + 20.0)));
    ${k === 2 ? `float ab = smoothstep(0.30, 0.62, gKo.a + 0.75 * (kn(p / 0.45) * 0.6 + kn(p / 0.12) * 0.4) - 0.32); diffuseColor.rgb *= 0.90 + 0.12 * gr; diffuseColor.a *= mix(1.0, ab, 0.85 * nah);` : k === 3 ? `// Gummiabrieb: Streifen in Fahrtrichtung, dicht auf beiden Seiten der Achse, auf den Körnern stärker
    float q = p.y, dz = exp(-pow((abs(q) - 4.2) / 3.4, 2.0)) + 0.55 * exp(-pow(q / 2.2, 2.0)), st = kn(vec2(p.x / 46.0, q / 0.42)) * 0.45 + kn(vec2(p.x / 21.0 + 7.0, q / 0.17)) * 0.35 + kn(vec2(p.x / 9.0 + 3.0, q / 0.06)) * 0.20 * nah + 0.10 * (1.0 - nah);
    diffuseColor = vec4(0.012, 0.012, 0.014, clamp(dz * (0.12 + 1.15 * smoothstep(0.28, 0.85, st)), 0.0, 0.85) * smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.65, vUv.x) * mix(1.0, 0.45 + 0.85 * gKo.a, nah));` : `
    vec4 tx = texture2D(map, vUv), tm = texture2D(map, vUv, 9.0); diffuseColor *= mix(tx, tm, 0.80 * nah);
    diffuseColor.rgb *= mix(1.0, 0.30 + 1.40 * gKo.b, 0.92) * (0.84 + 0.32 * gr) * (0.93 + 0.14 * kn(p / 14.0));`}
    ${k === 1 ? `// Fertigerbahnen alle 7,5 m mit dunkler Naht, dazu feine Risse
    float s0 = abs(mod(p.y + 3.75, 7.5) - 3.75) + 0.02 * (kn(p / vec2(0.7, 0.2)) - 0.5), w0 = max(0.012, fw); diffuseColor.rgb *= 1.0 - 0.45 * (1.0 - smoothstep(w0 * 0.6, w0 * 1.6, s0)) * min(1.0, 0.025 / w0);
    float rn = kn(p / 2.6 + 0.30 * kn(p * 1.9) + 0.05 * kn(p * 17.0)), r1 = abs(rn - 0.5) / max(length(vec2(dFdx(rn), dFdy(rn))) / max(length(vec2(length(dFdx(rel.xz)), length(dFdy(rel.xz)))), 1e-6), 0.05), w1 = 0.0025 + 0.5 * fw; diffuseColor.rgb *= 1.0 - 0.42 * (1.0 - smoothstep(w1 * 0.4, w1 * 1.6, r1)) * min(1.0, 0.005 / w1) * smoothstep(0.62, 0.74, kn(p / 5.3 + 40.0)) * nah;` : ''}
  }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec2 n2 = (gKo.rg - 0.5) * 2.0; normal = normalize(normal + (viewMatrix * vec4(n2.x, 0.0, n2.y, 0.0)).xyz * ${k === 2 ? '0.55' : '0.95'}); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor - 0.30 * smoothstep(0.55, 0.95, gKo.b), 0.3, 1.0);');
  };
  m.customProgramCacheKey = () => 'korn' + k; m.needsUpdate = true;
}
korn(RM.sh, 0); korn(RM.twy, 0); korn(RM.stp, 0); korn(RM.rwy, 1); korn(RM.white, 2); korn(RM.rub, 3); korn(RM.yel, 2);
/* Halme um einen Punkt der Wiese, damit sie aus der Nähe nicht wie ein Teppich aussieht */
const HALM = (() => {
  const n = 9000, P = [], K = []; for (let b = 0; b < 5; b++) { const a = b * 2.4 + 0.3, w = 0.007, h = 0.10 + 0.05 * ((b * 7) % 3), dx = Math.cos(a), dz = Math.sin(a), ox = 0.05 * Math.cos(b * 1.9), oz = 0.05 * Math.sin(b * 1.9), l = 0.05; P.push(ox - dz * w, 0, oz + dx * w, ox + dz * w, 0, oz - dx * w, ox + dx * l, h, oz + dz * l); K.push(0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 1.12, 1.12, 1.0); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.95, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.4 }), n), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(), up = new T.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) { const r = 26 * Math.sqrt(rnd()), a = rnd() * Math.PI * 2, x = r * Math.cos(a), z = r * Math.sin(a), e = 0.7 + 0.9 * rnd(); M.compose(new T.Vector3(x, 0, z), q.setFromAxisAngle(up, rnd() * 6.3), new T.Vector3(e * 1.5, e * (r > 21 ? (26 - r) / 5 : 1), e * 1.5)); m.setMatrixAt(i, M); c.setRGB(0.17 + 0.07 * rnd(), 0.29 + 0.08 * rnd(), 0.055 + 0.03 * rnd()); m.setColorAt(i, c); }
  m.receiveShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m); return m;
})();
const halme = (x, z) => { HALM.visible = true; HALM.position.set(x, -0.08, z); };
