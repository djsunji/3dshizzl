// Echte Volumenwolken (gemeinsam/volumenwolken.js, nie Kugeln): Passatwolken und Quellwolken über beiden Karten, dazu die Nebelbank von Porto.
const CLD = { eu: new T.Group(), isl: new T.Group(), fog: new T.Group() }; MAPG.add(CLD.eu, CLD.fog); ISLG.add(CLD.isl);
const VOLU = { uOp: { value: 0.92 }, uDark: { value: 0 }, uSun: { value: V(0.35, 1, 0.55).normalize() } }, FOGU = { uOp: { value: 0.96 }, uDark: { value: 0 }, uSun: { value: V(0.35, 1, 0.55).normalize() } };
{
  let s = 911; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, coarse = matchMedia('(pointer: coarse)').matches, inv = new T.Matrix4(), cp = V(0, 0, 0);
  const soft = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
  // Steckt die Kamera im Kasten der Wolke, werden die Rückseiten gezeichnet, sonst fehlt sie von innen
  const inside = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.03); return (r, sc, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  const cu = () => { const z = 0.34 + R() * 0.2, L = []; for (let k = 0; k < 13; k++) { const u = k / 12, a = R() * TAU, d = z * (1 - 0.5 * u) * Math.sqrt(R()), r = z * (0.4 - 0.17 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.5, r * 0.3 + z * 0.42 * u, Math.sin(a) * d, r * 1.4, r * 0.75, r * 1.15, clamp(0.45 + 0.5 * u, 0, 1), 0]); } return L; };
  const make = (L, U, o) => { let v = null; try { v = makeVolumenWolke(T, L, Object.assign({ renderer, uniforms: U, steps: coarse ? 32 : 52, res: 48 }, o)); } catch (e) { console.warn(e); } if (v) { soft(v.material); v.mesh.raycast = () => {}; v.mesh.renderOrder = 7; } return v; };
  const forms = [0, 1, 2].map(() => make(cu(), VOLU, { density: 26 })).filter(Boolean);
  const put = (grp, sp) => sp.forEach((q, i) => { const f = forms[i % forms.length]; if (!f) return; const m = f.mesh.clone(); m.position.x += q[0]; m.position.y += q[1]; m.position.z += q[2]; m.scale.multiplyScalar(q[3]); m.onBeforeRender = inside(m); grp.add(m); });
  put(CLD.eu, [[mx(-9.8), 0.35, mz(47.6), 1.1], [mx(-6.8), 0.36, mz(48.4), 1.3], [mx(-5.4), 0.33, mz(46.4), 0.9], [mx(-1.0), 0.4, mz(48.6), 1.1], [mx(4.0), 0.42, mz(48.9), 1.0], [mx(5.8), 0.36, mz(41.0), 1.0], [mx(3.6), 0.34, mz(39.3), 1.2], [mx(8.4), 0.36, mz(42.3), 1.0], [mx(-3.4), 0.55, mz(38.1), 0.9], [mx(0.8), 0.36, mz(38.2), 0.8]]);
  const isl = []; for (let i = 0; i < 16; i++) isl.push([OX + MCX - IW * 0.44 + R() * IW * 0.74, 0.3 + R() * 0.08, MCZ + (i % 2 ? 1 : -1) * (1.7 + R() * 4), 0.6 + R() * 0.6]); put(CLD.isl, isl);
  const L = []; for (let k = 0; k < 44; k++) { const v = k / 43, r = 0.34 + R() * 0.2; L.push([-0.28 + (R() - 0.5) * (1.5 - 1.0 * Math.abs(v - 0.5)), 0.05 + R() * 0.02, (v - 0.5) * 2.6, r, 0.1 + R() * 0.03, r * 1.1, 0.7 + R() * 0.2, 0]); }
  const fog = make(L, FOGU, { density: 11, noise: 1.1, steps: coarse ? 40 : 64 }); if (fog) { fog.mesh.position.add(V(mx(AD.LPPR[1]), 0.02, mz(AD.LPPR[0]))); fog.mesh.onBeforeRender = inside(fog.mesh); CLD.fog.add(fog.mesh); }
}
themeHooks.push(d => { VOLU.uDark.value = FOGU.uDark.value = d ? 1 : 0; });
