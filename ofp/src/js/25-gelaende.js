// Westeuropa mit echtem Relief (karte.webp und 06-hoehen.js aus flugplan/). Der Rand der Karte löst sich im Dunst auf.
const HM = (() => { const b = atob(HOEHEN.b64), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; })();
function hM(lat, lon) {                                                     // Höhe in Metern
  const x = clamp((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * HOEHEN.nx - 0.5, 0, HOEHEN.nx - 1.001), y = clamp((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0) * HOEHEN.ny - 0.5, 0, HOEHEN.ny - 1.001);
  const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * HOEHEN.nx + i;
  return 20 * ((HM[k] * (1 - u) + HM[k + 1] * u) * (1 - v) + (HM[k + HOEHEN.nx] * (1 - u) + HM[k + HOEHEN.nx + 1] * u) * v);
}
const gY = (lat, lon) => YM(hM(lat, lon)), gYp = p => gY(LAT0 - p.z / KZ, LON0 + p.x / KX);
const MX0 = mx(MAP.lon0), MX1 = mx(MAP.lon1), MZ0 = mz(MAP.lat1), MZ1 = mz(MAP.lat0);
{
  const NX = HOEHEN.nx, NY = HOEHEN.ny, pos = new Float32Array(NX * NY * 3), uv = new Float32Array(NX * NY * 2), idx = new Uint32Array((NX - 1) * (NY - 1) * 6); let k = 0;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i, u = i / (NX - 1), v = j / (NY - 1); pos[n * 3] = lerp(MX0, MX1, u); pos[n * 3 + 1] = YM(HM[n] * 20); pos[n * 3 + 2] = lerp(MZ0, MZ1, v); uv[n * 2] = u; uv[n * 2 + 1] = 1 - v; if (i < NX - 1 && j < NY - 1) { idx[k++] = n; idx[k++] = n + NX; idx[k++] = n + 1; idx[k++] = n + 1; idx[k++] = n + NX; idx[k++] = n + NX + 1; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const tx = new T.TextureLoader().load('/*KARTE*/', () => { dirty = true; $('#load').classList.add('done'); }); tx.anisotropy = 8;
  const m = new T.MeshStandardMaterial({ map: tx, roughness: 0.95, metalness: 0, transparent: true, envMapIntensity: 0.35 });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vE;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvE = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vE;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nvec2 e = min(vE, 1.0 - vE) * vec2(17.8, 14.6); float f = 1.0 - (1.0 - smoothstep(0.0, 1.5, e.x)) ; f *= smoothstep(0.0, 0.85, e.y); gl_FragColor.rgb = mix(vec3(0.70, 0.79, 0.88), gl_FragColor.rgb * 1.12, f); gl_FragColor.a = smoothstep(0.0, 0.6, min(e.x, e.y * 1.6));'); };
  const o = mesh(g, m, scene); o.renderOrder = -2;
}
/* ---------- Quellwolken als echte Volumen (gemeinsam/volumenwolken.js), abseits der Strecke ---------- */
const VOLU = { uOp: { value: 0.9 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, CLOUDS = group(scene);
{
  let s = 911; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, inv = new T.Matrix4(), cp = V(0, 0, 0);
  // Steckt die Kamera im Kasten der Wolke, werden die Rückseiten gezeichnet, sonst fehlt sie von innen
  const inside = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.03); return (r, sc, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  const cu = () => { const z = 0.34 + R() * 0.2, L = []; for (let k = 0; k < 13; k++) { const u = k / 12, a = R() * TAU, d = z * (1 - 0.5 * u) * Math.sqrt(R()), r = z * (0.4 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.5, r * 0.3 + z * 0.42 * u, Math.sin(a) * d, r * 1.4, r * 0.75, r * 1.15, clamp(0.45 + 0.5 * u, 0, 1), 0]); } return L; };
  const make = L => { let v = null; try { v = makeVolumenWolke(T, L, { renderer, uniforms: VOLU, steps: COARSE ? 32 : 52, res: 48, density: 26 }); } catch (e) { console.warn(e); } if (v) { v.mesh.raycast = () => {}; v.mesh.renderOrder = 3; } return v; };
  const F = [0, 1, 2].map(() => make(cu())).filter(Boolean);
  if (F.length) [[-4.8, 48.4, 1.2], [-0.6, 47.7, 1.0], [2.8, 48.6, 1.1], [0.6, 45.6, 0.9], [-1.4, 43.9, 0.8], [6.6, 42.2, 0.9], [4.6, 40.6, 1.0], [8.2, 43.6, 0.8], [-4.4, 41.6, 1.0], [-3.2, 39.2, 0.8], [2.0, 38.6, 0.9], [-7.4, 44.6, 1.2]].forEach((q, i) => { const m = F[i % F.length].mesh.clone(); m.position.add(V(mx(q[0]), 0.36, mz(q[1]))); m.scale.multiplyScalar(q[2]); m.onBeforeRender = inside(m); CLOUDS.add(m); });
}
