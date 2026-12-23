// Alle Lampen der Nacht als Punkte mit fester Stärke für das Auge (v) und für die Brille (n). Rote und blaue LED strahlen kein nahes Infrarot ab: n ist fast 0.
// In der Brille hat jede helle Lampe einen Hof von fester Winkelgrösse, unabhängig von der Entfernung.
const LAMPS = [], HALO = 1.8;
const lamp = (x, y, z, c, v, n, o) => { const l = Object.assign({ x, y, z, c: new T.Color(c), v, n, s: 0.5, k: 1 }, o); LAMPS.push(l); return l; };
const NATR = '#ffb85c', WARM = '#ffd9a0', ROT = '#ff2a1a', BLAU = '#3a6bff', GRUEN = '#35ff62', WEISS = '#fff6e4';
{ // Spital und Stadt: Lampen aus den übernommenen Teilen, dazu Strassenlampen an den Kreuzungen
  for (const [x, y, z, c, s] of LAMPQ) lamp(x, y, z, c === '#74ff9c' ? GRUEN : c, c === '#ff3b30' ? 2 : 1, c === '#74ff9c' ? 0.25 : c === '#ff3b30' ? 1.6 : 1.2, { s: s > 5 ? 0.6 : 0.35, alt: c === '#74ff9c' ? 'deck' : '' });
  const rand = (x, z) => Math.hypot((x - 330) * 0.62, z * 0.9) - 860 - 380 * (vnoise(x * 0.0026 + 8, z * 0.0026) - 0.5); for (let i = -14; i < 20; i++) for (let j = -14; j < 14; j++) { const x = 24 + i * 96, z = 42 + j * 84; if (rand(x, z) > -30) continue; if (!(x > 17 && x < 319 && Math.abs(z) < 43)) lamp(x + 6, 7.5, z + 6, NATR, 1, 1.1); if (hsh(i + 5, j + 9) < 0.55) lamp(x + 48, 7.5, z + 6, NATR, 0.8, 0.9); }
  lamp(-31.5, 33.4, 0, '#ffffff', 5, 5, { blink: t => { const u = t % 2.4; return u < 0.12 || (u > 0.3 && u < 0.42) || (u > 0.6 && u < 0.72) || (u > 0.9 && u < 1.02) ? 1 : 0; } });
}
{ const R = rnd(9); for (const [x, z, r, n] of DOERFER) for (let i = 0; i < Math.max(2, n * 0.42); i++) { const a = R() * TAU, d = r * Math.sqrt(R()); lamp(x + Math.cos(a) * d, 3 + R() * 4, z + Math.sin(a) * d * 0.7, R() < 0.35 ? '#f3f0ff' : WARM, 0.35 + 0.5 * R(), R() < 0.3 ? 0.2 : 0.7); } }
for (const q of MASTS) for (const [y, m] of [[131, 3], [87, 1], [43.5, 1]]) for (const a of y > 100 ? [0] : [0, 1, 2]) lamp(q.x + (y > 100 ? 0 : Math.cos(a / 3 * TAU) * 1.3), y, q.z + (y > 100 ? 0 : Math.sin(a / 3 * TAU) * 1.3), ROT, m, q.art === 'led' ? 0 : m * 1.1, { s: 0.6, name: q.art });
{ // Einsatzort: Blaulicht (LED), Scheinwerfer, Flutlicht, Taschenlampen
  const X = SITE.x, Z = SITE.z, bl = (w, y, ph) => { for (const s of [-0.6, 0.6]) lamp(X + w[0], y, Z + w[1] + s, BLAU, 6, 0.03, { s: 0.6, blink: t => ((t * 2.1 + ph + (s > 0 ? 0.5 : 0)) % 1) < 0.18 ? 1 : 0.02, art: 'blue' }); };
  bl([RTW[0] + 1.2, RTW[1]], 2.95, 0); bl([POL[0], POL[1]], 1.7, 0.3); bl([TLF[0] + 1.6, TLF[1]], 3.35, 0.62); for (const [w, L, y] of [[POL, 2.35, 0.7], [RTW, 3.1, 0.9], [TLF, 3.9, 1]]) for (const s of [-0.65, 0.65]) lamp(X + w[0] + L, y, Z + w[1] + s, WEISS, 1.6, 2, { s: 0.3 });
  for (const s of [-0.6, 0.6]) lamp(X + TLF[0] - 2, 6.6, Z + TLF[1] + s, WEISS, 5, 5, { s: 0.5, art: 'flut' }); for (const [x, z] of [[-26, -13], [-26, 13], [26, -13], [26, 13]]) lamp(X + x, 0.7, Z + z, GRUEN, 0.7, 0.5, { s: 0.25, art: 'eck' });
}
lamp(SITE.x - 22, 1.5, SITE.z + 8, WEISS, 12, 14, { s: 0.6, art: 'daz' });   // jemand leuchtet dem Hubschrauber entgegen (Übung)
// Bewegte Lampen: Autos und die Lichter des Hubschraubers
const CARL = AUTOS.map(() => [-0.62, 0.62].map(s => ({ s, v: lamp(0, 0, 0, WEISS, 2.2, 2.6, { s: 0.3 }), h: lamp(0, 0, 0, ROT, 0.5, 0.4, { s: 0.25 }) })));
const HELL = [[[-5.35, 2.24, -1.37], ROT, 1], [[-5.35, 2.24, 1.37], GRUEN, 1], [[-7.9, 3.2, 0], WEISS, 0.8], [[-7.62, 3.95, 0], '#ffffff', 7, t => (t % 1.1) < 0.06 ? 1 : 0], [[0.2, 0.42, 0], ROT, 4, t => ((t + 0.4) % 1.3) < 0.1 ? 1 : 0], [[2.35, 0.55, 0], WEISS, 6, null, 'land']].map(([p, c, v, blink, art]) => ({ p, l: lamp(0, 0, 0, c, v, v * 0.7, { s: 0.3, blink, art: art || 'heli' }) }));
const LN = LAMPS.length, LGEO = new T.BufferGeometry(), LP = new Float32Array(LN * 3), LC = new Float32Array(LN * 3), LQ = new Float32Array(LN * 3); LAMPS.forEach((l, i) => LC.set([l.c.r, l.c.g, l.c.b], i * 3));
for (const [n, a] of [['position', LP], ['aC', LC], ['aQ', LQ]]) LGEO.setAttribute(n, new T.BufferAttribute(a, 3));
const LU = { uNir: { value: 0 }, uH: { value: 800 }, uHal: { value: 40 }, uG: { value: 1 }, uFog: { value: 0.0002 }, uPr: { value: 1 }, uMist: { value: 0 } };
const LAMPE = new T.Points(LGEO, new T.ShaderMaterial({ uniforms: LU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `attribute vec3 aC; attribute vec3 aQ; uniform float uNir, uH, uHal, uG, uFog, uPr, uMist; varying vec3 vC; varying float vK; varying float vR;
void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); float d = max(0.5, -m.z), L = length(m.xyz), att = exp(-pow(uFog * L, 2.0)), kern = max(3.0 * uPr, aQ.z * uH / d);
  if (uNir < 0.5) { float b = aQ.x * 16.0 * min(1.0, pow(650.0 / L, 1.15)) * att; vC = aC * b; vK = 0.0; gl_PointSize = min(300.0, kern * (1.7 + 1.2 * uMist)); vR = 1.0; if (b < 0.004) gl_Position = vec4(2.0); }
  else { float q = aQ.y * pow(620.0 / L, 1.25) * att, h = clamp(q, 0.0, 1.0); vC = vec3(1.0 / uG); float hof = uHal * (0.42 + 0.58 * sqrt(h)) * (1.0 + 1.3 * uMist); vR = clamp(kern / max(hof, 1.0), 0.06, 1.0); gl_PointSize = min(300.0, max(hof, kern)); vK = h; if (q < 0.004) vC = vec3(0.0); }
  m.xyz *= 1.0 - min(0.4, 0.9 / L + 0.14 * step(0.5, uNir)); gl_Position = projectionMatrix * m; if (vC.r + vC.g + vC.b < 1e-6) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
  fragmentShader: `uniform float uNir; varying vec3 vC; varying float vK; varying float vR; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float a;
  if (uNir < 0.5) a = exp(-r * r * 5.0) * (1.0 - r * r); else a = 3.5 * (1.0 - smoothstep(vR * 0.6, vR, r)) * min(1.0, vK * 6.0 + 0.15) + vK * 0.85 * (1.0 - smoothstep(0.82, 1.0, r)) * (1.0 - 0.35 * r); gl_FragColor = vec4(vC * a, 1.0); }` }));
LAMPE.frustumCulled = false; LAMPE.raycast = () => {}; LAMPE.renderOrder = 6; scene.add(LAMPE);
const _lp = V(0, 0, 0), _ld = V(0, 0, 0);
// Lampen setzen; Rückgabe: Blendung für die Regelung der Brille (Lampen nah und nahe der Blickrichtung zählen am meisten)
function lampStep(t) {
  AUTOS.forEach((a, i) => CARL[i].forEach(q => { const p = a.g.localToWorld(_lp.set(2.2, 0.7, q.s)); q.v.x = p.x; q.v.y = p.y; q.v.z = p.z; const r = a.g.localToWorld(_lp.set(-2.2, 0.75, q.s)); q.h.x = r.x; q.h.y = r.y; q.h.z = r.z; }));
  const cab = inCab(), aus = S.kind === 'roof'; for (const h of HELL) { const p = bodyPt(h.p, _lp); h.l.x = p.x; h.l.y = p.y; h.l.z = p.z; h.l.k = cab ? 0 : h.l.art === 'land' ? (landOn() ? 1 : 0) : aus && h.l.v > 2 ? 0 : 1; }
  camera.getWorldDirection(_ld); let gl = 0; const cp = camera.position, fd = LU.uFog.value;
  LAMPS.forEach((l, i) => { const o = i * 3, k = l.k * (l.blink ? l.blink(t) : 1) * (l.art === 'flut' ? (S.flut ? 1 : 0) : l.art === 'daz' ? (S.daz && S.ask && S.t > S.ask.t - 3 ? 1 : 0) : 1); LP[o] = l.x; LP[o + 1] = l.y; LP[o + 2] = l.z; LQ[o] = l.v * k; LQ[o + 1] = l.n * k; LQ[o + 2] = l.s; if (!l.n || !k) return;
    const x = l.x - cp.x, y = l.y - cp.y, z = l.z - cp.z, L = Math.hypot(x, y, z), c = (x * _ld.x + y * _ld.y + z * _ld.z) / L; if (c < 0.9) return; const q = Math.min(5, l.n * k * Math.pow(620 / Math.max(20, L), 1.25) * Math.exp(-Math.pow(fd * L, 2))); gl += 0.0011 * q * Math.sqrt(q) * sstep(0.9, 0.97, c); });
  for (const n of ['position', 'aQ']) LGEO.attributes[n].needsUpdate = true; return gl;
}
