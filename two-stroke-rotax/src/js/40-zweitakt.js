// Ein Zylinder des Rotax 582 im Schnitt: Kurbelkammer, Überströmer, Auslass mit Resonanzauspuff, Drehschieber mit Vergaser.
// 1 Einheit = 50 mm, danach mit K2 vergrössert. Überströmer und Einlass liegen in Wirklichkeit seitlich, hier in der Schnittebene.
const K2 = 3.6, TWO = new T.Group(); scene.add(TWO); TWO.scale.setScalar(K2);
const TW = (function () {
  const g = TWO, u = { r: 0.76, H: 1.28, L: 2.5 }, r = u.r, YT = u.H / 2 + u.L + 0.55; u.YT = YT; u.crown = th => YT - R.pos2(th) * u.H; const DX = -1.74, DY = -0.51, IY = 0.15; u.DX = DX; u.DY = DY;
  const yE = u.crown(R.TS.EO), yT = u.crown(R.TS.TO), yB = u.crown(180); Object.assign(u, { yE, yT, yB });
  /* Gehäuse, Zylinder und Kopf aus einem Stück, vorne aufgeschnitten */
  const trP = [[-0.78, 1.12, 0], [-1.1, 1.3, 0], [-1.2, 1.7, 0], [-1.18, 2.15, 0], [-1.02, 2.48, 0], [-0.7, 2.54, 0]], exP = [[0.7, (yE + yB) / 2, 0], [1.4, 2.6, 0], [2.0, 2.55, 0]], dome = (x, z) => YT + 0.06 + 0.4 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / 0.42)); u.dome = dome;
  const f = (x, y, z) => {
    let o = Math.min(sBox(x, y, z, [0, 2.85, 0], [1.46, 1.06, 1.2], 0.12), sBox(x, y, z, [0, 4.2, 0], [1.36, 0.42, 1.12], 0.14), sBox(x, y, z, [0, 1.5, 0], [1.4, 0.6, 1.1], 0.12)); o = smin(o, Math.max(Math.hypot(x, y) - 1.36, Math.abs(z) - 0.95), 0.25);
    o = Math.min(o, sBox(x, y, z, [0, YT + 0.03, 0], [1.54, 0.09, 1.28], 0.04), sBox(x, y, z, [0, 1.75, 0], [1.6, 0.09, 1.3], 0.04)); o = smin(o, Math.max(Math.hypot(y - DY, z) - 1.12, Math.abs(x - DX) - 0.24), 0.1); o = smin(o, sBox(x, y, z, [-1.2, -0.1, 0], [0.6, 0.75, 0.72], 0.1), 0.12); o = Math.min(o, Math.max(Math.hypot(y - IY, z) - 0.42, Math.abs(x + 2.2) - 0.36)); o = smin(o, sCap(x, y, z, [1.2, 2.62, 0], [1.72, 2.57, 0], 0.42), 0.12);
    o = Math.max(o, x - 1.84);
    let h = Math.max(Math.hypot(x, z) - (r + 0.012), 0.4 - y, y - YT - 0.02); h = Math.min(h, Math.max(Math.hypot(x, y) - 1.07, Math.abs(z) - 0.66)); h = Math.min(h, Math.max(sEll(x, y, z, [0, YT + 0.04, 0], [0.64, 0.43, 0.64]), YT - y - 0.05));
    h = Math.min(h, sPath(x, y, z, trP, 0.13), Math.max(sPath(x, y, z, exP, 0.25))); h = Math.min(h, Math.max(Math.hypot(y - IY, z) - 0.27, Math.abs(x + 1.8) - 1.0), Math.max(Math.hypot(y - DY, z) - 1.0, Math.abs(x - DX) - 0.07), Math.max(Math.hypot(y - DY, z) - 0.12, Math.abs(x + 1.55) - 0.42));
    // Wasserräume um Zylinder und Kopf
    for (const s of [-1, 1]) h = Math.min(h, sBox(s * x, y, z, [1.13, 3.28, 0], [0.13, 0.27, 0.85], 0.1), sBox(s * x, y, z, [0.96, 4.18, 0], [0.2, 0.24, 0.8], 0.12)); h = Math.min(h, sBox(x, y, z, [1.18, 2.06, 0], [0.12, 0.14, 0.85], 0.08), sBox(x, y, z, [0, 4.42, 0], [0.16, 0.12, 0.8], 0.08));
    for (const s of [-1, 1]) h = Math.min(h, sCap(x, y, z, [s * 0.32, 4.02, 0], [s * 0.42, 4.7, 0], 0.115));
    return smax(o, -h, 0.07);
  };
  g.add(cast(f, [-2.62, -1.7, -1.4], [1.9, 4.74, 1.4], 0.056, MATS.head, 2, 0, -1, CUT2, { sdf: true, cap: 0.016 }));
  // Wasser in den Räumen
  const wm = new T.MeshStandardMaterial({ color: lin('#2f86d8'), roughness: 0.25, metalness: 0.05, emissive: lin('#1556a0'), emissiveIntensity: 0.35 }); u.wm = wm; for (const s of [-1, 1]) { rbox(g, 0.25, 0.53, 0.8, wm, [s * 1.13, 3.28, -0.44], null, 0.09, 0.01); rbox(g, 0.39, 0.47, 0.74, wm, [s * 0.96, 4.18, -0.41], null, 0.11, 0.01); } rbox(g, 0.23, 0.27, 0.8, wm, [1.18, 2.06, -0.44], null, 0.07, 0.01); rbox(g, 0.31, 0.23, 0.74, wm, [0, 4.42, -0.41], null, 0.07, 0.01);
  u.S = [-1, 1].map(s => { const p = sparkPlug(g, [s * 0.32, 4.02, -0.02], [0, 0, -s * 0.146], 0.36); hose(g, [[s * 0.44, 4.84, -0.02], [s * 0.5, 5.15, -0.05], [s * 0.7, 5.3, -0.4], [s * 0.75, 5.3, -1.3]], 0.05, MATS.lead, 0.2); return p; });
  /* Kolben, Pleuel, Kurbelwelle */
  const pm = new T.MeshStandardMaterial({ color: lin('#a7afb7'), metalness: 0.5, roughness: 0.45, side: T.DoubleSide }), q = r - 0.004, pp = [[0, 0.035], [0.5, 0.02], [q, 0]]; for (const y of [0.1, 0.2]) pp.push([q, -y + 0.02], [q - 0.03, -y + 0.02], [q - 0.03, -y - 0.02], [q, -y - 0.02]); pp.push([q, -1.28], [q - 0.075, -1.28], [q - 0.075, -0.3], [q - 0.16, -0.17], [0, -0.13]);
  u.P = group(g); add(u.P, rev(pp, MATS.cast, { a0: Math.PI / 2, len: Math.PI, seg: 60, cut: pm })); for (const y of [0.1, 0.2]) add(u.P, rev([[q - 0.03, -y - 0.016], [r + 0.008, -y - 0.016], [r + 0.008, -y + 0.016], [q - 0.03, -y + 0.016]], M.dark, { a0: Math.PI / 2, len: Math.PI, seg: 60, cut: new T.MeshBasicMaterial({ color: lin('#23272c'), side: T.DoubleSide }) }));
  rod(u.P, [0, -0.55, -0.55], [0, -0.55, 0.1], 0.13, MATS.shaft, 24);
  u.R = group(g); add(u.R, rev([[0.13, -0.09], [0.21, -0.09], [0.21, 0.09], [0.13, 0.09]], MATS.nickel, { seg: 28 }), [0, 0, 0], [Math.PI / 2, 0, 0]); rbox(u.R, 0.2, u.L - 0.5, 0.11, MATS.nickel, [0, -u.L / 2 + 0.03, 0], null, 0.05, 0.02); add(u.R, rev([[0.2, -0.1], [0.32, -0.1], [0.32, 0.1], [0.2, 0.1]], MATS.nickel, { seg: 32 }), [0, -u.L, 0], [Math.PI / 2, 0, 0]);
  u.K = group(g); add(u.K, rev([[0, -0.13], [1.0, -0.13], [1.0, 0.13], [0, 0.13]], MATS.iron, { seg: 60 }), [0, 0, -0.42], [Math.PI / 2, 0, 0]); rod(u.K, [0, u.H / 2, -0.35], [0, u.H / 2, 0.12], 0.2, MATS.shaft, 28); rod(u.K, [0, 0, -1.6], [0, 0, -0.3], 0.26, MATS.shaft, 32); for (const s of [-1, 1]) add(u.K, rev([[0, -0.02], [0.13, -0.02], [0.13, 0.02], [0, 0.02]], M.dark, { seg: 24 }), [s * 0.52, 0.42, -0.28], [Math.PI / 2, 0, 0]);
  /* Drehschieber: Scheibe mit Ausschnitt von 132°, dreht mit der Kurbelwelle */
  { const s = new T.Shape(), a = 132 / 2 * DEG; s.absarc(0, 0, 0.96, a, TAU - a, false); s.absarc(0, 0, 0.3, TAU - a, TAU + a, false); s.lineTo(0.96 * Math.cos(a), 0.96 * Math.sin(a)); const h = new T.Path(); h.absarc(0, 0, 0.1, 0, TAU, true); s.holes.push(h);
    const e = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 60 }); e.translate(0, 0, -0.025); const m = new T.Mesh(e, mStd('#e0a53a', { metalness: 0.7, roughness: 0.3 })); shadow(m); const w = group(g, [DX, DY, 0]); w.rotation.y = -Math.PI / 2; u.D = group(w); u.D.add(m); add(u.D, rev([[0, -0.16], [0.16, -0.16], [0.16, 0.16], [0, 0.16]], MATS.shaft, { seg: 24 }), null, [Math.PI / 2, 0, 0]); rod(g, [DX - 0.2, DY, 0], [DX + 0.62, DY, 0], 0.09, MATS.shaft, 18); }
  /* Vergaser mit Schieber, Schwimmerkammer und Luftfilter */
  { const c = group(g, [0, IY, 0]), HB = HOUSE; halfRev(c, [[0.27, -2.6], [0.4, -2.6], [0.4, -2.85], [0.5, -2.9], [0.5, -3.7], [0.4, -3.75], [0.4, -3.95], [0.33, -3.95], [0.29, -3.7], [0.24, -3.3], [0.27, -2.9]], HB, [0, 0], 0); const hb = [[0.27, -2.45], [0.36, -2.45], [0.36, -2.7], [0.27, -2.7]]; halfRev(c, hb, MATS.rubber, [0, 0], 0, { cut: MATS.rubber });
    add(c, rev([[0.3, 0.42], [0.4, 0.42], [0.4, 1.15], [0.12, 1.22], [0.12, 1.32], [0.07, 1.32], [0.07, 1.15], [0.3, 1.08]], HB, { a0: Math.PI / 2, len: Math.PI, seg: 40 }), [-3.3, 0, 0]); u.slide = group(c, [-3.3, 0, 0]); add(u.slide, rev([[0, 0], [0.27, 0], [0.27, 0.55], [0.2, 0.55], [0.2, 0.1], [0, 0.1]], M.brass, { a0: Math.PI / 2, len: Math.PI, seg: 36, cut: M.brass })); rod(u.slide, [0, -0.62, 0], [0, 0.1, 0], 0.03, MATS.bolt, 10); const sp = helix(0.12, 0.6, 7, 0.018); sp.position.y = 0.12; u.slide.add(sp); u.ssp = sp;
    add(c, rev([[0, -1.0], [0.42, -1.0], [0.46, -0.94], [0.46, -0.42], [0.4, -0.42], [0.4, -0.9], [0, -0.92]], HB, { a0: Math.PI / 2, len: Math.PI, seg: 40 }), [-3.3, 0, 0]); add(c, rev([[0, -0.9], [0.39, -0.9], [0.39, -0.6], [0, -0.6]], new T.MeshStandardMaterial({ color: lin('#e6b21e'), roughness: 0.3, transparent: true, opacity: 0.85 }), { a0: Math.PI / 2, len: Math.PI, seg: 40, cut: new T.MeshStandardMaterial({ color: lin('#e6b21e'), roughness: 0.3, side: T.DoubleSide }) }), [-3.3, 0, 0]);
    halfRev(c, [[0.4, -3.95], [0.8, -4.0], [0.8, -4.9], [0.72, -5.0], [0.0, -5.0], [0.0, -4.92], [0.66, -4.9], [0.7, -4.8], [0.7, -4.1], [0.4, -4.05]], mStd('#a83a2c', { roughness: 0.9, metalness: 0 }), [0, 0], 0, { cut: new T.MeshStandardMaterial({ color: lin('#c98a7c'), roughness: 0.9, side: T.DoubleSide }) }); }
  /* Resonanzauspuff: Diffusor, Trommel, Gegenkonus, Endrohr. Verkürzt gezeichnet */
  const PX = u.PX = [[1.84, 0.27], [2.7, 0.33], [4.7, 0.92], [6.1, 0.92], [7.6, 0.22], [8.9, 0.2]], PY = u.PY = 2.55; u.pr = x => { for (let i = 1; i < PX.length; i++) if (x <= PX[i][0]) return lerp(PX[i - 1][1], PX[i][1], clamp((x - PX[i - 1][0]) / (PX[i][0] - PX[i - 1][0]), 0, 1)); return PX[5][1]; };
  { const w = 0.055, pr = [...PX.map(p => [p[1], p[0]]), ...PX.slice().reverse().map(p => [p[1] + w, p[0]])]; halfRev(g, pr, heatLook(MATS.inox.clone(), 'P', 1.84, 4.2, PX.slice(1, 5).map(p => p[0])), [0, PY], 0, { seg: 72, crease: 40 }); for (const x of [1.98]) halfRev(g, [[0.32, x - 0.07], [0.5, x - 0.07], [0.5, x + 0.07], [0.32, x + 0.07]], MATS.bolt, [0, PY], 0); }
  return u;
})();
/* Gas in der Schnittebene: Farbe zeigt frisch oder verbrannt, Dichte zeigt den Druck, im Auspuff läuft die Druckwelle */
(function () {
  const u = TW, x0 = -5.2, x1 = 9.1, y0 = -1.12, y1 = 4.3, U = u.gu = { uY: { value: 3 }, uPc: { value: 1 }, uP: { value: 1 }, uF: { value: 1 }, uB: { value: 0 }, uT: { value: 0 }, uTr: { value: 0 }, uEx: { value: 0 }, uIn: { value: 0 }, uLost: { value: 0 }, uW: { value: new T.Vector3(-1, -1, -1) }, uAmp: { value: 1 }, uHot: { value: 0 }, uFire: { value: 0 } };
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `
uniform float uY, uPc, uP, uF, uB, uT, uTr, uEx, uIn, uLost, uAmp, uHot, uFire; uniform vec3 uW; varying vec2 vP;
float h2(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return ns(p) * .55 + ns(p * 2.1 + 7.) * .3 + ns(p * 4.3 + 3.) * .15; }
float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
float pr(float x){ return x < 2.7 ? mix(.27, .33, clamp((x - 1.84) / .86, 0., 1.)) : x < 4.7 ? mix(.33, .92, (x - 2.7) / 2.) : x < 6.1 ? .92 : x < 7.6 ? mix(.92, .22, (x - 6.1) / 1.5) : .2; }
void main(){
  vec2 p = vP; float n = fb(p * 3.6 + vec2(uT * .5, -uT * .7)), a = 0.; vec3 c = vec3(0.);
  vec3 FR = vec3(.10, .42, .92), BU = vec3(.62, .30, .16);
  float dm = 3.69 + .06 + .40 * sqrt(max(0., 1. - p.x * p.x / .42));
  bool cyl = abs(p.x) < .768 && p.y > uY + .02 && p.y < dm;
  bool cas = (length(p) < 1.07 || abs(p.x) < .77 && p.y > .4) && p.y < uY - .13;
  float tr = min(min(seg(p, vec2(-.8, 1.12), vec2(-1.1, 1.3)), seg(p, vec2(-1.1, 1.3), vec2(-1.2, 1.7))), min(seg(p, vec2(-1.2, 1.7), vec2(-1.18, 2.15)), min(seg(p, vec2(-1.18, 2.15), vec2(-1.02, 2.48)), seg(p, vec2(-1.02, 2.48), vec2(-.78, 2.54)))));
  if (cyl) {
    // Umkehrspülung: frisches Gas steigt links hoch, wendet oben und drückt das alte rechts hinaus
    float h = (p.y - uY) / max(.05, dm - uY), w = (p.x + .77) / 1.54, s = w < .5 ? h * .5 + w * .16 : 1. - h * .5 - (1. - w) * .16, fr = smoothstep(uF + .1, uF - .1, s + (n - .5) * .3); if (uF > .93) fr = 1.; if (uF < .06) fr = 0.;
    c = mix(BU, FR, fr); a = clamp(.34 + .13 * log(max(uP, .5)) + .22 * n, .2, .92);
    if (uB > .001 && uB < .999 || uHot > .01) { float d = min(length(p - vec2(-.32, 4.0)), length(p - vec2(.32, 4.0))), r = uB * 1.25, inn = smoothstep(r + .06, r - .06, d + (n - .5) * .2); vec3 hot = mix(vec3(1., .42, .06), vec3(1., .86, .45), n); c = mix(c, mix(BU, hot, uHot), inn); c += vec3(1., .7, .3) * exp(-pow((d - r) / .07, 2.)) * uFire; a = max(a, .45 + .5 * inn * uHot); }
  } else if (cas) { c = FR * (1. + .25 * (n - .5)); a = clamp(.16 + (uPc - .85) * .95 + .16 * n, .08, .85); if (uPc < 1.) c = mix(c, vec3(.35, .62, .95), .5); }
  else if (tr < .13) { c = FR; a = .25 + .5 * uTr + (uPc - 1.) * .4; }
  else if (abs(p.y - .15) < .27 && p.x < -.95 && p.x > -4.9) { bool past = p.x > -1.7; c = FR; a = past ? .3 + (uPc - 1.) : .22 + .35 * uIn * (.6 + .8 * n); if (abs(p.x + 1.74) < .07) a = .15 + .4 * uIn; if (p.x < -3.3) c = vec3(.35, .66, .95); }
  else if (p.x > .75 && p.x < 8.9) {
    float R0 = p.x < 1.84 ? .25 : pr(p.x), yc = p.x < 1.84 ? mix(2.66, 2.55, (p.x - .75) / 1.1) : 2.55; if (abs(p.y - yc) > R0) discard;
    float L = (p.x - .8) / 6.2, lf = uLost * 3.4, fr = smoothstep(lf + .12, lf - .12, (p.x - .8) + (n - .5) * .5) * step(.01, uLost); c = mix(mix(vec3(.55, .32, .2), vec3(.44, .40, .40), smoothstep(0., 1.2, L)), FR, fr); a = .32 + .22 * n + .2 * uEx * exp(-L * 3.);
    // Wellen: hinaus (Druck), zurück als Sog und als Druckstoss
    float w0 = uW.x < 0. ? 0. : exp(-pow((L - uW.x) / .05, 2.)), w1 = uW.y < 0. ? 0. : exp(-pow((L - uW.y) / .06, 2.)), w2 = uW.z < 0. ? 0. : exp(-pow((L - uW.z) / .05, 2.));
    c = mix(c, vec3(1., .55, .12), w0 * .85 * uAmp); c = mix(c, vec3(.45, .85, 1.), w1 * .85 * uAmp); c = mix(c, vec3(1., .16, .3), w2 * .95 * uAmp); a = max(a, max(w0, max(w1, w2)) * .92 * uAmp);
  } else discard;
  gl_FragColor = vec4(pow(c, vec3(1. / 1.35)), a);
}` });
  const geo = new T.PlaneGeometry(x1 - x0, y1 - y0); geo.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); u.gas = new T.Mesh(geo, m); u.gas.position.z = -0.02; u.gas.renderOrder = 2; TWO.add(u.gas);
  /* Teilchen: Jedes gehört zu einer Füllung und macht den ganzen Weg: Vergaser, Kurbelkammer, Überströmer, Zylinder, Auspuff */
  const N = u.N = 260, GEN = 3, rnd = rng(23); u.A = Array.from({ length: N }, (_, i) => ({ a: rnd(), b: rnd(), c: rnd(), ti: lerp(238, 402, rnd()), tt: 480 + lerp(4, 100, Math.pow(rnd(), 0.8)), te: 720 + lerp(97, 178, Math.pow(rnd(), 1.3)), fuel: i % 4 === 0, rk: rnd() }));
  u.pp = new Float32Array(N * GEN * 3); u.pc = new Float32Array(N * GEN * 3); u.pg = new T.BufferGeometry(); u.pg.setAttribute('position', new T.BufferAttribute(u.pp, 3)); u.pg.setAttribute('color', new T.BufferAttribute(u.pc, 3)); u.pts = new T.Points(u.pg, new T.PointsMaterial({ size: 0.075 * K2, map: DOT, transparent: true, alphaTest: 0.3, vertexColors: true, toneMapped: false, depthWrite: false })); u.pts.frustumCulled = false; u.pts.renderOrder = 4; TWO.add(u.pts);
})();
const wayAt = (P, s) => { s = clamp(s, 0, 1) * (P.length - 1); const i = Math.min(P.length - 2, s | 0), w = s - i, e = w; return [lerp(P[i][0], P[i + 1][0], e), lerp(P[i][1], P[i + 1][1], e)]; };
/* Lage eines Teilchens. A: absoluter Winkel, 0 = OT der Umdrehung, in der es angesaugt wird. col: 0 Luft, 1 verbrannt; null = unsichtbar */
function partAt(q, A, cy) {
  const u = TW, y = u.crown(R.mod(A, 360)), rest = yc => { const yy = lerp(-0.92, Math.max(-0.7, yc - 0.42), q.b), w = yy > 0.85 ? 0.68 : Math.min(0.98, Math.sqrt(Math.max(0.02, 1.0 - yy * yy))); return [(q.a * 2 - 1) * w * 0.94, yy]; }, cyl = yc => { const x = (q.a * 2 - 1) * 0.72, top = u.dome(x, 0) - 0.04; return [x, lerp(yc + 0.07, Math.max(yc + 0.09, top), q.c)]; };
  const t0 = q.ti - 55; if (A < t0) return null; if (A < q.ti + 45) { const s = (A - t0) / 100, to = rest(y); return [...wayAt([[-5.0, 0.15 + (q.b - 0.5) * 0.9], [-4.2, 0.15 + (q.b - 0.5) * 0.4], [-3.3, 0.08], [-2.3, 0.15 + (q.a - 0.5) * 0.4], [-1.3, 0.15 + (q.a - 0.5) * 0.4], to], s), 0]; }
  if (A < q.tt - 26) return [...rest(y), 0];
  if (A < q.tt + 26) { const s = (A - q.tt + 26) / 52, j = (q.b - 0.5) * 0.18; return [...wayAt([rest(u.crown(R.mod(q.tt - 26, 360))), [-0.8, 1.12 + j], [-1.12, 1.34 + j], [-1.2 + j, 1.75], [-1.18 + j, 2.15], [-0.95, 2.5 + j], [-0.55, 2.7 + j], [-0.42 + j, 3.2], cyl(y)], s), 0]; }
  const lost = q.rk > cy.trap; if (lost) { const B = q.tt + 30; if (A > B && A < B + 150) { const s = (A - B) / 150, out = Math.sin(Math.min(1, s * 1.1) * Math.PI * 0.5); return [...wayAt([cyl(y), [0.55, 3.0], [0.8, 2.66], [1.4, 2.6 + (q.b - 0.5) * 0.3], [2.3 + q.c, 2.55 + (q.b - 0.5) * 0.4]], out), 0]; } if (A >= B + 150) { const s = (A - B - 150) / 200; return s < 1 ? [2.3 + q.c + s * 5.5, 2.55 + (q.b - 0.5) * 2 * 0.8 * u.pr(2.3 + q.c + s * 5.5), 0] : null; } }
  if (A < q.te) { const bt = cy.b[Math.round(R.mod(A, 360) * 2)], burnt = A > 720 - 18 && (A > 780 || bt > q.c * 0.9); return [...cyl(y), burnt ? 1 : 0]; }
  const s = (A - q.te) / 230; if (s >= 1) return null; const yy = (q.b - 0.5) * 1.7, pth = [cyl(u.crown(R.mod(q.te, 360))), [0.8, 2.66], [1.8, 2.56], [3.0, 2.55 + yy * 0.35], [4.7, 2.55 + yy * 0.85], [6.1, 2.55 + yy * 0.8], [7.6, 2.55 + yy * 0.18], [8.9, 2.55 + yy * 0.16]]; return [...wayAt(pth, 1 - Math.pow(1 - s, 1.25)), 1];
}
const cAir2 = lin('#2f8fe8'), cFu2 = lin('#ffc21f'), cEx2 = lin('#a5715a');
function setTwo(th, cy, rpm, time) {
  const u = TW, a = th * DEG, y = u.crown(th), n = R.at2(cy, th), pin = [u.H / 2 * Math.sin(a), u.H / 2 * Math.cos(a)]; u.P.position.y = y; u.K.rotation.z = -a; u.R.position.y = y - 0.55; u.R.rotation.z = Math.asin(clamp(pin[0] / u.L, -1, 1)); u.D.rotation.z = Math.PI / 2 + (th - 320) * DEG;
  const lift = 0.1 + 0.22 * clamp((rpm - 1500) / 5000, 0, 1); u.slide.position.y = lift - 0.15; const G = u.gu, w = R.pipe(th, rpm), open = R.exOpen(th); G.uY.value = y; G.uPc.value = n.pc; G.uP.value = n.p; G.uF.value = n.f; G.uB.value = th > 330 || th < 60 ? n.b : 0; G.uT.value = time; G.uTr.value = R.trOpen(th); G.uEx.value = open; G.uIn.value = R.inOpen(th); G.uLost.value = clamp(n.lost, 0, 0.6); G.uW.value.set(w.out, w.suck, w.push);
  const hot = th < 100 ? 1 - smooth(th, 8, 95) : th > R.TS.SP ? smooth(th, R.TS.SP, R.TS.SP + 12) : 0; G.uHot.value = hot; G.uFire.value = th > R.TS.SP || th < 25 ? 1 : 0; if (th < 60) G.uB.value = 1; else if (th < R.TS.SP) G.uB.value = 0; if (th < 60 && n.b < 0.98) G.uB.value = n.b; if (th < 100) G.uF.value = 0;
  const sp = th >= R.TS.SP - 1 && th < R.TS.SP + 11; u.S.forEach(s => s.arc.set(sp ? 1 : 0));
  for (let i = 0; i < u.N; i++) for (let k = 0; k < 3; k++) { const q = u.A[i], j = (i * 3 + k) * 3, p = partAt(q, th + 360 * k, cy); if (!p) { u.pp[j + 1] = -999; continue; } const vib = 0.01; u.pp[j] = p[0] + Math.sin(time * 7 + i) * vib; u.pp[j + 1] = p[1] + Math.cos(time * 6 + i * 2) * vib; u.pp[j + 2] = 0.13; const C0 = p[2] ? cEx2 : q.fuel ? cFu2 : cAir2; u.pc[j] = C0.r; u.pc[j + 1] = C0.g; u.pc[j + 2] = C0.b; }
  u.pg.attributes.position.needsUpdate = u.pg.attributes.color.needsUpdate = true; u.now = { th, n };
}

/* Sockel und Stützen: der Zweitakter und daneben der Viertakter */
const TWOS = group(scene), CYCS = group(scene), CYY = -5.95 + 5.2 * 0.52 - 5.2 * CY.yo; TWOS.visible = CYCS.visible = false;
(function () {
  const y = -6.05; plinth(TWOS, 6.4, y, -1.2, 51, 9.6); rbox(TWOS, 5.2, 1.5, 3.2, M.dark, [0, -5.3, -1.8], null, 0.3, 0.1);
  post(TWOS, 5.4 * K2, y, (TW.PY - 0.975) * K2, -1.5, 0.3); post(TWOS, -3.3 * K2, y, (0.15 - 1.0) * K2, -0.75, 0.24); post(TWOS, -4.45 * K2, y, (0.15 - 0.8) * K2, -1.4, 0.24); plinth(CYCS, -31, y, -1.2, 14, 9.6);
})();
