// Karte Westeuropas mit echtem Relief (Bild und Höhen aus flugplan/src): Unfallort, die fünf Staaten nach Annex 13, Meldewege.
const MAPG = group(scene);
const HM8 = (() => { const b = atob(HOEHEN.b64), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; })();
function hM(lat, lon) { const x = clamp(Math.round((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * HOEHEN.nx - 0.5), 0, HOEHEN.nx - 1), y = clamp(Math.round((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0) * HOEHEN.ny - 0.5), 0, HOEHEN.ny - 1); return 20 * HM8[y * HOEHEN.nx + x]; }
const mapT = new T.TextureLoader().load('/*KARTE*/', () => { uiDirty = true; }); mapT.encoding = T.sRGBEncoding; mapT.anisotropy = 8;
const landMat = new T.MeshStandardMaterial({ map: mapT, roughness: 0.95, metalness: 0, envMapIntensity: 0.7 }), sideMat = mStd('#33475f', { roughness: 0.6 });
{ const NX = HOEHEN.nx, NY = HOEHEN.ny, pos = new Float32Array(NX * NY * 3), uv = new Float32Array(NX * NY * 2), idx = new Uint32Array((NX - 1) * (NY - 1) * 6); let k = 0;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i, u = i / (NX - 1), v = j / (NY - 1); pos[n * 3] = MCX + (u - 0.5) * MW; pos[n * 3 + 1] = YM(HM8[n] * 20); pos[n * 3 + 2] = MCZ + (v - 0.5) * MH; uv[n * 2] = u; uv[n * 2 + 1] = 1 - v; if (i < NX - 1 && j < NY - 1) { idx[k++] = n; idx[k++] = n + NX; idx[k++] = n + 1; idx[k++] = n + 1; idx[k++] = n + NX; idx[k++] = n + NX + 1; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals(); const m = new T.Mesh(g, landMat); m.receiveShadow = true; MAPG.add(m); }
mesh(new T.BoxGeometry(MW, 0.45, MH), sideMat, MAPG, [MCX, -0.232, MCZ]);
mesh(new T.PlaneGeometry(MW * 1.7, MH * 1.7), new T.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false, color: new T.Color(0.12, 0.16, 0.24), opacity: 0.35 }), MAPG, [MCX + 0.5, -0.9, MCZ + 0.9], [-Math.PI / 2, 0, 0]).renderOrder = -5;
const mp = id => V(mx(UN.ST[id].lo), Math.max(0, YM(hM(UN.ST[id].la, UN.ST[id].lo))) + 0.02, mz(UN.ST[id].la));
const PINS = {};
for (const id in UN.ST) { const g = group(MAPG); g.position.copy(mp(id)); const ds = []; for (let i = 0; i < 4; i++) { const mt = mStd('#888888', { roughness: 0.35, emissiveIntensity: 0.3 }), d = mesh(new T.CylinderGeometry(0.34, 0.34, 0.14, 40), mt, g, [0, 0.1 + i * 0.17, 0]); d.castShadow = true; ds.push(d); } const ring = mesh(new T.RingGeometry(0.46, 0.55, 56), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: T.DoubleSide, depthWrite: false }), g, [0, 0.03, 0], [-Math.PI / 2, 0, 0]); ring.renderOrder = 2; PINS[id] = { g, ds, ring, top: V(0, 0, 0), n: 0 }; }
// Unfallort: pulsierender Ring und ein kleines Flugzeug (Umriss der A321neo aus dem grossen Modell wäre zu schwer, darum ein Kegel als Nadel)
const CRASH = group(MAPG); { mesh(new T.ConeGeometry(0.13, 0.5, 24), mStd('#e0364b', { emissive: '#e0364b', emissiveIntensity: 0.5 }), CRASH, [0, 0.27, 0], [Math.PI, 0, 0]); }
const CRR = [0, 1].map(() => { const m = mesh(new T.RingGeometry(0.93, 1, 64), new T.MeshBasicMaterial({ color: lin('#e0364b'), transparent: true, side: T.DoubleSide, depthWrite: false }), CRASH, [0, 0.05, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = 3; return m; });
const ICAOP = V(mx(MAP.lon0) + 0.35, 0.6, mz(48.7)); { const g = group(MAPG, [ICAOP.x, 0, ICAOP.z]); mesh(new T.CylinderGeometry(0.3, 0.3, 0.16, 6), mStd('#0b57a4', { emissive: '#0b57a4', emissiveIntensity: 0.3 }), g, [0, 0.1, 0]); mesh(new T.ConeGeometry(0.16, 0.42, 4), mStd('#0b57a4'), g, [-0.5, 0.12, 0], [0, 0, Math.PI / 2]); }
const ARCS = group(MAPG); let mapK = '';
function buildMap() {
  const c = UN.CASES[S.cas], L = UN.leader(S.cas), k = S.cas; if (mapK === k) return; mapK = k;
  for (const id in PINS) { const p = PINS[id], r = UN.rolesOf(S.cas, id); p.n = r.length; p.roles = r; p.g.visible = r.length > 0 && id !== 'SEA'; p.ds.forEach((d, i) => { d.visible = i < r.length; if (r[i]) { d.material.color.copy(lin(UN.ROLE[r[i]][1])); d.material.emissive.copy(lin(UN.ROLE[r[i]][1])); } }); p.ring.visible = id === L; p.ring.material.color.copy(lin('#ffffff')); p.top.copy(p.g.position).add(V(0, 0.22 + r.length * 0.17, 0)); }
  const o = mp(c.occ); CRASH.position.copy(c.occ === 'SEA' ? o : o.clone().add(V(-0.75, 0, 0.35))); if (c.occ === 'CH') CRASH.position.copy(o).add(V(0.7, 0.05, 0.3));
  while (ARCS.children.length) { const m = ARCS.children[0]; flowMs.splice(flowMs.indexOf(m.material), 1); m.geometry.dispose(); ARCS.remove(m); }
  const from = PINS[L].top.clone(), arc = (b, col) => { const m = from.clone().lerp(b, 0.5); m.y += 0.8 + from.distanceTo(b) * 0.28; const cu = new T.QuadraticBezierCurve3(from, m, b), pts = cu.getPoints(24), o2 = flowPipe(pts, 0.035, col, 1.4); o2.renderOrder = 4; ARCS.add(o2); return o2; };
  for (const id of UN.notified(S.cas)) arc(PINS[id].top, UN.ROLE[UN.rolesOf(S.cas, id)[0]][1]); arc(ICAOP, '#0b57a4');
}
function runMap(t) { buildMap(); const real = performance.now() / 1000; CRR.forEach((m, i) => { const u = (real / 2 + i / 2) % 1; m.scale.setScalar(0.2 + 0.7 * u); m.material.opacity = 0.9 * (1 - u); });
  for (const id in PINS) { const p = PINS[id]; if (!p.g.visible) continue; const hl = !S.role || (p.roles || []).includes(S.role); p.ds.forEach((d, i) => { const on = !S.role || p.roles[i] === S.role; d.material.emissiveIntensity = on ? (S.role ? 0.35 : 0.1) : 0.02; d.material.transparent = !on; d.material.opacity = on ? 1 : 0.35; }); p.g.scale.setScalar(hl && S.role ? 1.25 : 1); p.ring.scale.setScalar(1 + 0.06 * Math.sin(real * 3)); }
  ARCS.visible = !S.role; }
