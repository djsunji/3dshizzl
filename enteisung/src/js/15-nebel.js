// Sprühnebel und Dampf als echtes Volumen: bis zu vier Strahlen von der Düse (a) zur Fläche (b), dazu der Dampf, der vom Auftreffpunkt aufsteigt.
// Wird in den Volumendurchgang der Bühne eingesetzt (siehe build.js). w = Stärke, steam = Anteil Dampf (heisse Flüssigkeit).
const MISTU = { uMA: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uMB: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uMC: { value: new THREE.Color(1, 1, 1) }, uMP: { value: new THREE.Vector4(0, 0, 0, 0) } };
const MIST_HEAD = 'uniform vec4 uMA[4]; uniform vec4 uMB[4]; uniform vec3 uMC; uniform vec4 uMP;';
const MIST_GLSL = `  // Sprühstrahl und Dampf
  if (uMP.x > 0.5) for (int k = 0; k < 4; k++) {
    float w = uMA[k].w; if (w < 0.01) continue; vec3 a = uMA[k].xyz, b = uMB[k].xyz, ab = b - a; float L = length(ab); vec3 ax = ab / L;
    if (!box(uCam, rd, min(a, b) - vec3(2.6, 1.0, 2.6), max(a, b) + vec3(2.6, 3.4, 2.6), t0, t1)) continue; t1 = min(t1, tS); const int N = ${TOUCH ? 22 : 34}; float dt = (t1 - t0) / float(N); if (dt <= 0.0) continue;
    for (int i = 0; i < N; i++) {
      vec3 p = uCam + rd * (t0 + (float(i) + j) * dt); float s = clamp(dot(p - a, ax), 0.0, L), r = length(p - a - ax * s), rr = 0.05 + 0.20 * s;
      float n = n3(p * 0.16 - ax * uT * 1.3) * 0.6 + n3(p * 0.45 - ax * uT * 2.6) * 0.4;
      float d = smoothstep(rr, rr * 0.25, r + (n - 0.5) * rr * 1.1) * (1.9 / (1.0 + s * 1.1)) * step(0.02, s) * w;
      vec3 q = p - b; float up = clamp(q.y / 3.2, 0.0, 1.0), sp = 0.75 + 1.5 * up; float m = n3(vec3(p.x, p.y - uT * 0.9, p.z) * 0.10 + 0.3) * 0.55 + n3(vec3(p.x, p.y - uT * 1.5, p.z) * 0.27) * 0.45;
      float st = smoothstep(1.0, 0.15, length(q.xz) / sp + (m - 0.5) * 2.2) * smoothstep(-0.35, 0.1, q.y) * (1.0 - smoothstep(0.35, 1.0, up)) * uMP.y * w * 0.9;
      vec3 c = mix(uMC, vec3(0.86, 0.89, 0.93), st / (st + d + 1e-3) * 0.92 + 0.06) * mix(0.95, 0.16, uNight);
      float al = 1.0 - exp(-(d * 1.5 + st) * dt); col += Tr * al * c; Tr *= 1.0 - al; if (Tr < 0.03) break;
    }
  }`;
