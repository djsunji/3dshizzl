// Drei Blätter nebeneinander im gleichen Flugwind: gerade, leicht gepfeilt, Propfan. Farbe: Machzahl quer zur Vorderkante gegenüber der Grenze, ab der Stösse entstehen.
const BLK = ['str', 'mid', 'fan'], BGL = { uM: { value: 0.6 } };
function bladeMat(k) {
  const b = R.BL[k], m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.15, side: T.DoubleSide }), c = u => R.at(k, 0, u).crit, f = x => x.toFixed(4);
  m.onBeforeCompile = s => { s.uniforms.uM = BGL.uM; s.vertexShader = 'attribute vec2 au; varying vec2 vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vA = au;'); s.fragmentShader = `uniform float uM; varying vec2 vA;
float ovr(float u){ float r = 0.28 + 0.72 * u; float mt = ${f(b.ut / R.atm(35000).a)} * r; float L = ${f(b.sw * DEG)} * smoothstep(0.2, 0.86, r); return sqrt(uM * uM + mt * mt) * cos(L) - mix(${f(c(0))}, ${f(c(1))}, r); }
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 { float o = ovr(vA.x); vec3 a = vec3(0.045, 0.30, 0.62), g = vec3(0.05, 0.50, 0.30), y = vec3(0.95, 0.58, 0.04), r = vec3(0.80, 0.03, 0.03); vec3 q = o < -0.12 ? a : o < -0.03 ? mix(a, g, (o + 0.12) / 0.09) : o < 0.0 ? mix(g, y, (o + 0.03) / 0.03) : mix(y, r, clamp(o / 0.035, 0.0, 1.0)); diffuseColor.rgb = q * (0.82 + 0.18 * smoothstep(0.0, 0.06, vA.y)); if (o > 0.0) { float x = 0.5 + 0.22 * clamp(o / 0.12, 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), 0.85 * smoothstep(0.022, 0.0, abs(vA.y - x))); } }`); };
  m.customProgramCacheKey = () => 'mach' + k; return m;
}
/* Stoss: durchscheinende Wand auf der Saugseite, so hoch wie die Grenze überschritten ist */
function makeBlades(parent) {
  const g = group(parent), U = { g, it: [] }, R0 = 1.12, R1 = 4.0, XS = [-2.3, 0, 2.3], base = -2.6;
  BLK.forEach((k, i) => {
    const b = R.BL[k], q = group(g, [XS[i], base, 0]), chs = k === 'str' ? [[0, 0.42], [0.3, 0.62], [0.6, 0.64], [0.85, 0.52], [1, 0.34]] : CHORD(8, k === 'fan' ? 0.95 : 0.8), o = { r0: R0, r1: R1, ch: chs, b75: k === 'str' ? 60 : 56, sw: b.sw * 1.02, s: 1, nr: 60, tc: k === 'str' ? [[0, 0.2], [0.15, 0.13], [0.6, 0.075], [1, 0.05]] : [[0, 0.16], [0.12, 0.07], [0.5, 0.035], [1, 0.02]], cam: 0.025 }, geo = bladeGeo(o), m = mesh(geo, bladeMat(k), q); m.castShadow = true; fullRev(q, [[0, 0.5], [0.42, 0.5], [0.46, 0.6], [0.46, 0.98], [0.30, 1.06], [0.26, 1.2], [0, 1.2]], M.steel, [0, 0], 90);
    // Punkte auf der Vorderkante und Stosswand aus dem Netz lesen
    const nc = 15, p = geo.attributes.position, nr = 61, pt = (r, c) => V(p.getX(r * nc + c), p.getY(r * nc + c), p.getZ(r * nc + c)), le = u => { let j = 0; while (j < nr - 1 && (p.getY(j * nc) - R0) / (R1 - R0) < u) j++; return pt(j, 0).lerp(pt(j, 7), 0.0); };
    const wg = new T.BufferGeometry(), wp = new Float32Array(nr * 2 * 3), wi = []; for (let r = 0; r < nr - 1; r++) wi.push(r * 2, r * 2 + 1, r * 2 + 2, r * 2 + 1, r * 2 + 3, r * 2 + 2); wg.setAttribute('position', new T.BufferAttribute(wp, 3)); wg.setIndex(wi); const w = mesh(wg, new T.MeshBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false, toneMapped: false }), q); w.renderOrder = 4; w.frustumCulled = false;
    const shock = M0 => { let any = false; for (let r = 0; r < nr; r++) { const u = (p.getY(r * nc) - R0) / (R1 - R0), a = R.at(k, M0, 0.28 + 0.72 * u), h = Math.max(0, Math.min(0.75, a.over * 6)), c = clamp(7 + Math.round(a.over * 25), 7, 10), A = pt(r, c), n = pt(r, c).sub(V(p.getX((nr + r) * nc + c), p.getY((nr + r) * nc + c), p.getZ((nr + r) * nc + c))); if (n.length() < 1e-4) n.set(-1, 0, 0); n.normalize(); if (h > 0) any = true; wp.set([A.x, A.y, A.z, A.x + n.x * h, A.y + n.y * h, A.z + n.z * h], r * 6); } wg.attributes.position.needsUpdate = true; w.visible = any; };
    // Pfeile an der Spitze: Bewegung des Blattes nach vorn, Drehung, zusammen
    const ar = [arrow('#4aa8ff', 0.035), arrow('#1fae6a', 0.035), arrow('#ffffff', 0.045)]; ar.forEach(a => q.add(a)); U.it.push({ k, q, shock, le, ar, x: XS[i], top: base + R1 });
  });
  let last = -1; U.base = base; U.upd = dt => { if (last === S.M && dt) return; last = S.M; BGL.uM.value = S.M; U.it.forEach(e => { e.shock(S.M); const a = R.at(e.k, S.M, 0.92), tip = e.le(0.93), K = 1.35, v = V(-1, 0, 0), t = V(0, 0, 1), p0 = tip.clone().add(V(-0.04, 0, 0.02)); e.ar[0].set(p0, v, S.M * K); e.ar[1].set(p0, t, a.mt * K); e.ar[2].set(p0, v.clone().multiplyScalar(S.M).addScaledVector(t, a.mt).normalize(), a.hel * K); e.p0 = p0; e.a = a; }); };
  return U;
}
