// Ackerland um den Flughafen: Felder, Hecken und Feldwege im Shader, aus der Lage in km gerechnet (aus circling/src/js/24-natur.js)
const ACKER_GLSL = `
float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
vec2 h22(vec2 p){ vec3 a = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); a += dot(a, a.yzx + 33.33); return fract((a.xx + a.yz) * a.zy); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 5.3) + 0.15 * vn(p * 4.3 - 2.7); }
// Linie der Breite w (km) im Abstand d; weit weg wird sie blasser statt zu flimmern
float strich(float d, float w, float px){ return (1.0 - smoothstep(w - px * 0.5, w + px * 0.5, d)) * min(1.0, w / px * 1.4); }
vec3 acker(vec2 p, float px){
  vec2 w = p + 0.26 * (vec2(vn(p * 0.8), vn(p * 0.8 + 17.0)) - 0.5) + 0.01 * (vec2(vn(p * 5.0), vn(p * 5.0 + 9.0)) - 0.5);
  vec2 c = w / 0.95, ic = floor(c), fc = c - ic, id = ic; float f1 = 9.0, f2 = 9.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = g + 0.15 + 0.7 * h22(ic + g) - fc; float d = dot(o, o); if (d < f1) { f2 = f1; f1 = d; id = ic + g; } else if (d < f2) f2 = d; }
  float rand = (sqrt(f2) - sqrt(f1)) * 0.95 * 0.6;
  vec2 r = h22(id + 31.7); float a = (r.x - 0.5) * 2.6, ca = cos(a), sa = sin(a); vec2 q = vec2(ca * w.x + sa * w.y, ca * w.y - sa * w.x);
  float br = mix(0.075, 0.17, r.y), iv = floor(q.y / br), fv = q.y / br - iv, sl = mix(0.17, 0.52, h21(vec2(iv, floor(r.x * 91.0)))), su = q.x / sl + h21(vec2(iv + 7.0, r.y * 53.0)) * 5.0, iu = floor(su), fu = su - iu;
  vec2 k = h22(vec2(iu + floor(r.x * 57.0), iv + floor(r.y * 43.0)));
  float t = k.x, m = fract(k.y * 7.3), acre = step(0.56, t);
  vec3 wiese = mix(vec3(0.335, 0.455, 0.185), vec3(0.45, 0.545, 0.245), m);
  vec3 col = wiese;
  if (t > 0.945) col = vec3(0.40, 0.345, 0.25); else if (t > 0.88) col = mix(vec3(0.55, 0.515, 0.34), vec3(0.47, 0.46, 0.29), m); else if (t > 0.76) col = mix(vec3(0.64, 0.585, 0.35), vec3(0.56, 0.545, 0.32), m); else if (t > 0.56) col = mix(vec3(0.25, 0.375, 0.15), vec3(0.32, 0.43, 0.17), m);
  // Fahrgassen und Reihen, gemähte Bahnen auf manchen Wiesen
  float s1 = sin(q.y * 1047.0), s2 = abs(fract(q.y / 0.024) - 0.5) * 2.0, n1 = 1.0 - smoothstep(0.0012, 0.0035, px), n2 = 1.0 - smoothstep(0.004, 0.012, px);
  col *= 1.0 + acre * (0.07 * s1 * n1 - 0.13 * smoothstep(0.88, 0.96, s2) * n2) + (1.0 - acre) * step(0.6, k.y) * 0.05 * (step(0.5, fract(q.y / 0.03)) * 2.0 - 1.0) * n2;
  col *= 0.93 + 0.14 * vn(w * 26.0) + 0.05 * (vn(w * 130.0) - 0.5);
  // Rand: Grassaum, manche Parzellen mit Hecke, zwischen den Gewannen ein Feldweg
  float dv = min(fv, 1.0 - fv) * br, du = min(fu, 1.0 - fu) * sl, e = min(dv, du), zack = vn(w * 95.0);
  col = mix(col, wiese * 0.86, 0.75 * strich(e, 0.0028, px));
  float hk = step(0.72, k.y) * step(0.3, vn(q * 7.0)); col = mix(col, vec3(0.135, 0.215, 0.10) * (0.75 + 0.5 * zack), hk * strich(e, 0.0028 + 0.0045 * zack, px));
  col = mix(col, vec3(0.60, 0.565, 0.47), 0.8 * strich(rand, 0.003, px));
  float al = step(0.45, h21(id + 3.0)); col = mix(col, vec3(0.13, 0.21, 0.10) * (0.75 + 0.5 * zack), al * strich(abs(rand - 0.011), 0.0022 + 0.0042 * zack, px));
  return mix(col, vec3(0.375, 0.455, 0.215) * (0.93 + 0.14 * vn(p * 1.3)), 0.6 * smoothstep(0.008, 0.045, px));   // aus grosser Höhe ruhiger
}
`;
