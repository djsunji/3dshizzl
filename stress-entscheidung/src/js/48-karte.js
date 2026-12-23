// Karte der Alpen (Gelände und Satellitenbild aus mindesthoehen/, Kacheln aus adsb/, Höhe ×1,8): eine A321neo hält südöstlich von
// Zürich. Der Ring zeigt, wie weit der Treibstoff über der Reserve noch reicht. Marke ALPEN füllt der Bau.
let MW2 = null; const MAPG = group(scene); MAPG.visible = false;
const APC = { open: '#16a34a', closed: '#e0364b', wx: '#7f8ea3', fuel: '#7f8ea3' };
function buildMap() {
  const ALP = MAPG, SUN = PSUN, TH = { fog: '#c6d6e6' }, themeHooks = [], skyU = makeSky(MAPG), EX = 1.8, KX = 76.63, KZ = 111.2, JAM = { x: 0, z: 0, r: 1 }; let dirty = true;
  /*ALPEN*/
  terrU.uGrid.value = 0;
  const ll = (lat, lon) => ({ x: (lon - 8.5) * KX, z: -(lat - 46.5) * KZ });
  const yAt = (x, z) => { const i = clamp(Math.round((x - HG.x0) / HG.d), 0, HG.nx - 1), j = clamp(Math.round((z - HG.z0) / HG.d), 0, HG.nz - 1); return HG.H[j * HG.nx + i] / 1000 * EX; };
  const AY = 3.05 * EX, H0 = (() => { const p = ll(R.HOLD.lat, R.HOLD.lon); return V(p.x, AY, p.z); })();       // Halten in 10,000 ft
  /* ---------- Flugzeug: Kopie der Aussenteile, Nase nach +x ---------- */
  const own = group(MAPG); own.rotation.order = 'YXZ'; { const c = OTHER.children[0].clone(true); c.traverse(o => { o.raycast = () => {}; }); c.position.set(0, 0, 0); const g = group(own); g.add(c); g.scale.setScalar(0.001); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(c), q = b.getCenter(V(0, 0, 0)); g.position.sub(q.sub(own.position)); }
  /* ---------- Warteschleife: 1 Minute je Schenkel, Achse Nordwest ---------- */
  const PAT = (() => { const L = 13, r = 4.2, P = [], u = V(-0.74, 0, -0.67), v = V(0.67, 0, -0.74); const at = (a, b) => H0.clone().addScaledVector(u, a).addScaledVector(v, b); for (let i = 0; i <= 20; i++) P.push(at(-L / 2 + L * i / 20, -r)); for (let i = 1; i < 16; i++) { const a = i / 16 * Math.PI; P.push(at(L / 2 + Math.sin(a) * r, -Math.cos(a) * r)); } for (let i = 0; i <= 20; i++) P.push(at(L / 2 - L * i / 20, r)); for (let i = 1; i < 16; i++) { const a = i / 16 * Math.PI; P.push(at(-L / 2 - Math.sin(a) * r, Math.cos(a) * r)); } return new T.CatmullRomCurve3(P, true, 'catmullrom', 0.5); })();
  const pat = tubes(2.4), ring = tubes(4), route = tubes(4), gone = tubes(2.2); [pat, ring, route, gone].forEach(m => { m.renderOrder = 6; MAPG.add(m); }); pat.renderOrder = 5; tubeGeo([{ p: PAT.getSpacedPoints(90), c: '#ffffff', a: 0.75, closed: true }], pat.geometry);
  /* ---------- Flugplätze: Säulen ---------- */
  const AP = {}; for (const k in R.AP) { const p = ll(R.AP[k].lat, R.AP[k].lon), y = yAt(p.x, p.z), m = new T.MeshStandardMaterial({ roughness: 0.4, transparent: true, opacity: 0.9 }), g = group(MAPG, [p.x, y, p.z]); const c = mesh(new T.CylinderGeometry(1.1, 1.1, 14, 20), m, g, [0, 7, 0]); mesh(new T.CylinderGeometry(4.4, 4.4, 0.5, 36), m, g, [0, 0.3, 0]); AP[k] = { p: V(p.x, y, p.z), m, g, c, top: V(p.x, y + 15, p.z) }; }
  /* ---------- Gewitter und Nebel als Volumenwolken ---------- */
  const U = () => ({ uOp: { value: 0 }, uSun: { value: PSUN.clone() }, uDark: { value: 0 }, uTint: { value: new T.Color(1, 1, 1) }, uFlash: { value: 0 } }), cl = {};
  { const r = R.rng(12), cb = [], fog = []; for (let i = 0; i < 26; i++) { const u = i / 25, a = r() * TAU, d = lerp(9, 6, u) * Math.sqrt(r()); cb.push([Math.cos(a) * d, 2.4 + 12.5 * u, Math.sin(a) * d * 0.8, 4.6, 3, 4.4, 0.2 + 0.7 * u, 0]); } for (let i = 0; i < 12; i++) { const a = r() * TAU, d = 9 * Math.sqrt(r()); cb.push([3 + Math.cos(a) * d * 1.35, 16.4 + r() * 0.8, Math.sin(a) * d, 5, 1.7, 5, 0.95, 0]); } for (let i = 0; i < 34; i++) { const a = r() * TAU, d = 15 * Math.sqrt(r()); fog.push([Math.cos(a) * d, 0.7, Math.sin(a) * d * 0.7, 5.2, 1.1, 5, 0.75, 0]); }
    const mk = (L, k, x, z, y, res) => { const u = U(); let w = null; try { w = makeVolumenWolke(T, L, { renderer, uniforms: u, steps: COARSE ? 40 : 64, res }); } catch (e) { w = null; } if (!w) { cl[k] = null; return; } w.mesh.position.set(x, y, z); w.mesh.scale.setScalar(k === 'bsl' ? 1.25 : 1.7); w.mesh.renderOrder = 9; w.mesh.raycast = () => {}; MAPG.add(w.mesh); cl[k] = { m: w.mesh, u }; };
    const z = AP.zrh.p, f = AP.fdh.p, b = AP.bsl.p; mk(cb, 'zrh', z.x - 6, z.z - 7, z.y, 56); mk(cb, 'fdh', f.x + 5, f.z - 5, f.y, 56); mk(fog, 'bsl', b.x, b.z, b.y, 44); }
  let K = '';
  const dest = k => AP[k].p, o = { own, AP, H0, AY, EX, cl, PAT, yAt,
    // t: Minute, d: { k, t } gewählter Ausweichplatz und Zeitpunkt, sel: Plätze, zu denen Linien führen (FOR-DEC)
    place(t, d, sel, view, sim, dt) {
      const td = d ? t - d.t : -1, hx = d ? d.t : t, u = (hx / 4) % 1; let p, q;
      if (td <= 0) { p = PAT.getPointAt(u); q = PAT.getTangentAt(u); } else { const a = PAT.getPointAt(u), b = dest(d.k), f = clamp(td / R.flyT(d.k), 0, 1); p = a.clone().lerp(b, f); p.y = lerp(AY, b.y + 0.6, smooth(f, 0.35, 1)); q = b.clone().sub(a).setY(0).normalize(); if (f >= 1) p.y = b.y + 0.8; }
      own.position.copy(p); own.rotation.set(0, Math.atan2(-q.z, q.x), 0); if (view === 'fol') own.scale.setScalar(Math.max(1, camera.position.distanceTo(p) * PX.k * 120 / 0.0445)); else own.scale.setScalar(Math.max(1, camera.position.distanceTo(p) * PX.k * 66 / 0.0445));
      const rr = R.reach(Math.min(t, d ? d.t : 99)), key = [rr.toFixed(1), d ? d.k + d.t.toFixed(1) : '', (sel || []).join()].join(); if (key !== K) { K = key; const C = [], c0 = PAT.getPointAt(u); for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, x = H0.x + Math.cos(a) * rr, z = H0.z + Math.sin(a) * rr; C.push(V(x, Math.max(yAt(x, z), 0.2) + 0.9, z)); } tubeGeo(rr > 3 ? [{ p: C, c: '#ffb21e', closed: true }] : [], ring.geometry);
        const L = d ? [d.k] : sel || []; if (L.length) tubeGeo(L.map(k => ({ p: seg(d ? c0 : H0, AP[k].top, 40).map((v, i) => v.add(V(0, Math.sin(i / 40 * Math.PI) * 9, 0))), c: d || L.length < 2 ? '#3ddc7f' : '#ffffff' })), route.geometry); route.visible = L.length > 0; }
      for (const k in AP) { const s = R.option(k, d ? d.t : t), a = AP[k]; a.m.color.copy(lin(APC[s])); a.m.emissive.copy(lin(APC[s])); a.m.emissiveIntensity = s === 'open' ? 0.35 : 0.12; a.c.scale.y = s === 'open' ? 1 : 0.55; a.c.position.y = 7 * a.c.scale.y; a.top.y = a.p.y + 14 * a.c.scale.y + 1; a.s = s; }
      const op = (k, v) => { const c = cl[k]; if (!c) return; c.u.uOp.value = v; c.m.visible = v > 0.01; }; op('zrh', 0.96 * (1 - smooth(t, R.REOPEN - 6, R.REOPEN + 3))); op('fdh', 0.96 * smooth(t, 28, R.AP.fdh.wx - 6)); op('bsl', 0.9 * smooth(t, 18, R.AP.bsl.wx - 10)); for (const k of ['zrh', 'fdh']) if (cl[k]) cl[k].u.uTint.value.setRGB(0.8, 0.84, 0.92); if (cl.zrh) { const f = Math.floor(sim * 7); cl.zrh.u.uFlash.value = (f * 7919 % 53) < 3 ? 0.9 : 0; } if (cl.fdh) { const f = Math.floor(sim * 6); cl.fdh.u.uFlash.value = (f * 6947 % 61) < 3 ? 0.8 : 0; }
      terrLod();
    } };
  return o;
}
