vec3 flugplatz(vec3 col, vec2 p, float px){
  float n = vn(p * 0.02) * 16.0, inn = max(kasten(p, vec2(0.0, 22.0), vec2(150.0 + n, 96.0 + n * 0.5), px + 3.0), uRwy < -1.0 ? kasten(p, vec2(160.0, uRwy * 0.5), vec2(760.0 + n, -uRwy * 0.5 + 62.0 + n), px + 3.0) : 0.0);
  vec3 g = gras(p, px) * (1.0 + 0.05 * (step(0.5, fract(p.y / 12.0)) * 2.0 - 1.0) * (1.0 - smoothstep(4.0, 9.0, px)));
  col = mix(col, g, inn);
  float vf = kasten(p, vec2(0.0, 62.0), vec2(66.0, 21.5), px), ta = kasten(p, vec2(0.0, 34.0), vec2(4.0, 10.0), px), st = kasten(p, vec2(-190.0, 116.0), vec2(330.0, 3.2), px), pa = kasten(p, vec2(-62.0, 101.0), vec2(20.0, 14.0), px), vw = kasten(p, vec2(34.0, 98.0), vec2(6.0, 18.0), px);
  float bel = max(vf, max(max(ta, vw), max(st, pa)));
  float fuge = max(linie(fract(p.x / 7.5) * 7.5 - 3.75, 0.03, px), linie(fract(p.y / 7.5) * 7.5 - 3.75, 0.03, px)) * vf;
  col = mix(col, asphalt(p, px) * (1.12 - 0.3 * fuge), bel);
  col = mix(col, vec3(0.88), linie(fract((p.x + 62.0) / 2.6) * 2.6 - 1.3, 0.06, px) * pa * step(abs(p.y - 107.0), 5.0));
  if (uRwy < -1.0) {
    vec2 r = p - vec2(120.0, uRwy); float bahn = kasten(p, vec2(120.0, uRwy), vec2(700.0, 15.0), px); vec3 b = asphalt(p + 40.0, px) * (0.93 + 0.1 * vn(vec2(p.x * 0.03, p.y * 0.5)));
    float w = linie(abs(r.y) - 14.2, 0.45, px) * step(abs(r.x), 699.0); w = max(w, linie(r.y, 0.23, px) * step(fract(r.x / 50.0), 0.6) * step(abs(r.x), 640.0));
    w = max(w, step(660.0, abs(r.x)) * step(abs(r.x), 690.0) * step(fract((r.y + 13.5) / 3.6), 0.5) * step(abs(r.y), 13.5)); b = mix(b, vec3(0.92), w); col = mix(col, b, bahn);
  }
  return col;
}
