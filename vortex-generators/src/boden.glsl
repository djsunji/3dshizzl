  if (d.y < 0.0) {
    float t = 3.0 / max(-d.y, 0.012); vec2 g = d.xz * t + uPos;
    float e = smoothstep(27.0, 4.0, t), nah = smoothstep(11.0, 4.5, t);
    // Fluren: unregelmässige Gebiete (Voronoi), in jedem liegen die Felder anders gedreht, dazwischen Wege
    vec2 q = g * 0.85 + 0.25 * vec2(vn(g * 1.3), vn(g * 1.3 + 9.0)), ip = floor(q), fp = fract(q), id = vec2(0.0); float d1 = 9.0, d2 = 9.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(float(i), float(j)), s = o + vec2(h2(ip + o), h2(ip + o + 37.0)) - fp; float l = dot(s, s); if (l < d1) { d2 = d1; d1 = l; id = ip + o; } else if (l < d2) d2 = l; }
    float rnd = h2(id + 5.0), an = rnd * 3.14159, rand = sqrt(d2) - sqrt(d1); mat2 R = mat2(cos(an), -sin(an), sin(an), cos(an));
    vec2 f1 = R * g * vec2(4.6, 2.3 + 1.6 * rnd); f1.x += 0.5 * step(0.5, fract(floor(f1.y) * 0.5)); vec2 c1 = floor(f1), f2 = fract(f1); float r = h2(c1 + id * 7.0), r2 = h2(c1 + id * 3.0 + 19.0);
    vec3 f = r < 0.34 ? vec3(0.135, 0.245, 0.060) : r < 0.55 ? vec3(0.215, 0.315, 0.085) : r < 0.70 ? vec3(0.42, 0.365, 0.150) : r < 0.84 ? vec3(0.085, 0.185, 0.050) : r < 0.94 ? vec3(0.33, 0.35, 0.11) : vec3(0.235, 0.175, 0.105);
    f *= 0.85 + 0.30 * r2; f *= 1.0 + 0.09 * nah * sin((r2 > 0.5 ? f1.x : f1.y) * 60.0) ; f *= 0.90 + 0.20 * vn(g * 17.0);
    float ab = min(min(f2.x, 1.0 - f2.x) / 4.6, min(f2.y, 1.0 - f2.y) / 3.0), he = smoothstep(0.012, 0.004, ab) * step(0.45, h2(c1 + 3.0)); f = mix(f, vec3(0.045, 0.095, 0.035), he * 0.8 * nah);
    float weg = smoothstep(0.022, 0.012, rand); f = mix(f, vec3(0.44, 0.42, 0.37), weg * 0.75 * smoothstep(18.0, 6.0, t));
    // Dörfer: Dächer und Gärten um die Wegkreuzungen
    float dorf = step(rnd, 0.24) * smoothstep(0.30, 0.16, sqrt(d1)); if (dorf > 0.01) { vec2 hq = R * g * 26.0, hi = floor(hq), hf = fract(hq) - 0.5; float hr = h2(hi + 1.0), ha = h2(hi + 8.0) * 3.14159; hf -= 0.40 * (vec2(h2(hi + 4.0), h2(hi + 6.0)) - 0.5); hf = mat2(cos(ha), -sin(ha), sin(ha), cos(ha)) * hf; float da = step(max(abs(hf.x), abs(hf.y) * 1.5), 0.16 + 0.14 * h2(hi + 2.0)) * step(1.0 - dorf * 0.8, hr); f = mix(f, vec3(0.14, 0.21, 0.08), dorf * 0.7); f = mix(f, (hr > 0.75 ? vec3(0.42, 0.17, 0.10) : hr > 0.4 ? vec3(0.32, 0.22, 0.17) : vec3(0.46, 0.45, 0.43)) * (hf.x > 0.0 ? 1.15 : 0.80), da * mix(0.5, 1.0, nah)); }
    // Wald mit Kronen, Schatten am Rand gegenüber der Sonne
    float wn1 = fb(g * 0.55 + 4.0) + 0.035 * vn(g * 9.0), wn2 = fb((g + vec2(0.030, -0.043)) * 0.55 + 4.0) + 0.035 * vn((g + vec2(0.030, -0.043)) * 9.0), wood = smoothstep(0.535, 0.545, wn1);
    f *= 1.0 - 0.45 * smoothstep(0.530, 0.545, wn2) * (1.0 - wood); float kr = vn(g * 42.0) * 0.55 + vn(g * 95.0 + 5.0) * 0.45; f = mix(f, mix(vec3(0.030, 0.075, 0.032), vec3(0.105, 0.185, 0.062), smoothstep(0.25, 0.80, kr)) * (0.80 + 0.45 * vn(g * 3.1)), wood);
    // Fluss mit Ufer und Glanz
    float ri = abs(fb(g * 0.22 + 11.0) - 0.47), wa = smoothstep(0.0075, 0.0060, ri); f = mix(f, vec3(0.10, 0.16, 0.06), smoothstep(0.0115, 0.0080, ri) * 0.8); vec3 rf = reflect(d, normalize(vec3(0.05 * (vn(g * 90.0) - 0.5), 1.0, 0.05 * (vn(g * 90.0 + 7.0) - 0.5)))); f = mix(f, vec3(0.085, 0.175, 0.225) + 0.35 * hor * pow(1.0 - max(-d.y, 0.0), 3.0) + vec3(1.0, 0.9, 0.7) * pow(max(dot(rf, uSun), 0.0), 60.0) * 0.5, wa);
    // Wolkenschatten und leichte Wellen im Gelände
    f *= 0.82 + 0.36 * fb(g * 0.8); f *= 1.0 - 0.30 * smoothstep(0.50, 0.66, fb(g * 0.30 + 21.0));
    c = mix(hor, f * 1.10, e * 0.94);
  }
