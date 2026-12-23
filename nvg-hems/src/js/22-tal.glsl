// Landstrasse und Einsatzwiese im Tal, dazu die Helligkeit im nahen Infrarot (Laub und Gras strahlen dort viel stärker zurück)
uniform float uNir; vec3 gEm = vec3(0.0);
vec3 tal(vec3 c, vec2 p, float px){
  float zr = -650.0 + 26.0 * sin((p.x - 6500.0) * 0.0021), d = abs(p.y - zr), on = step(1320.0, p.x);
  vec2 q = p - vec2(6500.0, -700.0); float wi = kasten(q, vec2(-10.0, 2.0), vec2(85.0, 34.0), px + 2.0); c = mix(c, gras(p, px) * (1.0 + 0.05 * (step(0.5, fract(q.x / 9.0)) * 2.0 - 1.0) * (1.0 - smoothstep(3.0, 7.0, px))), wi);
  c = mix(c, gras(p, px) * 0.92, (1.0 - smoothstep(5.2, 6.4, d)) * on); c = mix(c, asphalt(p, px), (1.0 - smoothstep(3.4 - px * 0.5, 3.4 + px * 0.5, d)) * on);
  c = mix(c, vec3(0.88), on * max(linie(p.y - zr, 0.07, px) * step(0.5, fract(p.x / 12.0)), linie(d - 3.15, 0.07, px))); return c;
}
vec3 infrarot(vec3 c){ float g = smoothstep(0.015, 0.11, c.g - max(c.r * 0.86, c.b)); return mix(c, vec3(clamp(0.55 + 2.1 * (c.g - 0.42), 0.16, 1.0)), g * uNir * 0.92); }
