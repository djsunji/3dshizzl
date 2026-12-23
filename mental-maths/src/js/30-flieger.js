// Flugzeuge im Bild: Cessna 172 und A321neo aus dem Repo. Rosa Bahn = deine Zahl (Flugzeug in echten Farben), grüne Bahn = exakte Rechnung
// (dasselbe Flugzeug ganz in Grün). Dazu Wege, Fehlerfläche dazwischen, Lote zum Boden und der Balken am Ende.
const COL = { own: '#ff4fa0', ref: '#22c36b', err: '#ffb21e', plan: '#ffffff', wind: '#bfe3ff', blue: '#5aa9ff', red: '#ff3b4a' };
const calm = (r, k) => r.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; o.raycast = () => {}; for (const m of o.material ? [].concat(o.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
function mid(R) { R.scale.setScalar(0.001); const g = new T.Group(); g.add(R); g.updateMatrixWorld(true); const b = new T.Box3(), q = new T.Box3(); R.traverse(o => { if (o.isMesh && o.visible) b.union(q.setFromObject(o)); }); R.position.sub(b.getCenter(V(0, 0, 0))); return g; }
let A3 = null; const SRC = {};
function source(k) {   // k: c172, a321, a321g (Fahrwerk und Klappen draussen)
  if (SRC[k]) return SRC[k];
  try {
    if (k === 'c172') { const r = makeC172(T).root; r.rotation.z = 0;   // Farben der Cessna sind für sRGB-Ausgabe gerechnet, diese Bühne gibt linear aus: zurückrechnen (wie in kurvenflug/)
      r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
      return SRC[k] = mid(r); }
    if (!A3) { A3 = window.makeA321(T, renderer, { srgb: false }); calm(A3.ROOT, 0.45); A3.pose({ gear: 0, conf: 0 }); SRC.box = mid(A3.ROOT); }
    A3.pose(k === 'a321g' ? { gear: 1, conf: 5 } : { gear: 0, conf: 0 }); return SRC[k] = SRC.box.clone(true);
  } catch (e) { console.error(k, e); fail('The aircraft could not be built. Please reload the page.'); return SRC[k] = new T.Group(); }
}
const GREEN = mStd('#17a85a', { roughness: 0.6, metalness: 0, envMapIntensity: 0.25, emissive: new T.Color('#05301a'), emissiveIntensity: 0.8 }), POOL = {};
function plane(k, i) {   // i: 0 = deine Zahl, 1 = exakt
  const id = k + i; if (POOL[id]) return POOL[id]; const g = source(k).clone(true); if (i) g.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(() => GREEN) : GREEN; });
  const pr = g.getObjectByName('propeller'); g.userData.prop = pr ? pr.children[0] : null; g.visible = false; scene.add(g); return POOL[id] = g;
}
let AC = [];
const FUT = tubes(2.2), PAST = tubes(4.2), DROP = tubes(1.6), GAP = tubes(5), DECO = tubes(2.6), PASTX = tubes(7.5); PASTX.renderOrder = 12; FUT.renderOrder = 11; PAST.renderOrder = 13; DROP.renderOrder = 10; DECO.renderOrder = 9; GAP.renderOrder = 15; scene.add(FUT, PASTX, PAST, DROP, GAP, DECO);
const FILLM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }), fillMesh = o => { const m = mesh(new T.BufferGeometry(), FILLM, scene); m.frustumCulled = false; m.renderOrder = o; return m; };
const ERR = fillMesh(6), AREA = fillMesh(5);
const rgb = c => { const q = new T.Color(c); return [q.r, q.g, q.b]; };
const pV = p => V(p.x, Y(p.h), p.z);
// tris: [{ p: [a, b, c], c: Farbe, a: Deckkraft }]
function fillGeo(m, tris) { const pos = [], col = []; for (const t of tris) { const c = rgb(t.c); for (const p of t.p) { pos.push(p.x, p.y, p.z); col.push(...c, t.a); } } m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.geometry.setAttribute('color', new T.Float32BufferAttribute(col, 4)); }
const LINEAR = { gs: 1, time: 1, tas: 1, mach: 1, vor: 1 };   // beide fliegen dieselbe Linie, nur verschieden schnell
flHooks.push(F => {
  for (const k in POOL) POOL[k].visible = false; const k = F.kind === 'a321' && ['rod', 'xw', 'cold'].includes(S.rule) ? 'a321g' : F.kind;
  AC = [plane(k, 0), plane(k, 1)]; AC[0].visible = true; AC[1].visible = !S.hide;
  const line = (P, c) => ({ p: P.map(pV), c, a: 0.42 }); tubeGeo(S.hide ? [] : [line(F.P, COL.own), line(F.ref, COL.ref)], FUT.geometry);
  const Q = []; if (!S.hide && !LINEAR[S.rule]) { const n = Math.min(F.P.length, F.ref.length); for (let i = 0; i < n - 1; i += 4) { const j = Math.min(n - 1, i + 4), a = pV(F.P[i]), b = pV(F.ref[i]), c = pV(F.P[j]), d = pV(F.ref[j]); Q.push({ p: [a, b, c], c: COL.err, a: 0.34 }, { p: [b, d, c], c: COL.err, a: 0.34 }); } } fillGeo(ERR, Q);
  pastK = '';
});
let pastK = '';
function drawPast() {
  const F = FL, k = S.t.toFixed(3) + S.hide; if (k === pastK) return; pastK = k; const L = [], Lx = [];
  if (!S.hide && S.t > 0) for (const [P, c] of [[F.ref, COL.ref], [F.P, COL.own]]) { const T1 = Math.min(S.t, last(P).t), pts = []; for (const p of P) { if (p.t >= T1) break; pts.push(pV(p)); } pts.push(pV(at(P, T1))); if (pts.length > 1) (P === F.ref ? Lx : L).push({ p: pts, c }); }
  tubeGeo(L, PAST.geometry); tubeGeo(Lx, PASTX.geometry);
  const D = []; for (const i of S.hide ? [0] : [0, 1]) { const p = AC[i].position; D.push({ p: seg(p, V(p.x, hY(p.x, p.z), p.z), 6), c: i ? COL.ref : COL.own, a: 0.55 }); } tubeGeo(D, DROP.geometry);
  const a = AC[0].position, b = AC[1].position; tubeGeo(S.done && !S.hide && a.distanceTo(b) > 0.004 ? [{ p: seg(a, b, 12), c: COL.err }] : [], GAP.geometry);
}
/* Lage: Kurs, Steigwinkel aus der Bahn (gedämpft), Querlage */
const _m = new T.Matrix4(), POSB = [0, 0];
function placeAll(dt) {
  [FL.P, FL.ref].forEach((P, i) => {
    const t = Math.min(S.t, last(P).t), p = at(P, t), q = at(P, Math.max(0, t - FL.T / 200)), g = AC[i], ds = Math.hypot(p.x - q.x, p.z - q.z), gam = ds > 1e-5 ? Math.atan((p.h - q.h) * FTM / 1000 / ds) / DEG : 0;
    POSB[i] += (p.bank - POSB[i]) * (dt > 0.5 ? 1 : clamp(dt * 7, 0, 1)); const app = AC[i] === POOL['a321g' + i], pt = clamp(gam * 1.3 + (app ? 4 : 1.5), -10, 13) * DEG, h = p.hdg * DEG, b = POSB[i] * DEG;
    const f = V(Math.sin(h) * Math.cos(pt), Math.sin(pt), -Math.cos(h) * Math.cos(pt)), hr = V(Math.cos(h), 0, Math.sin(h)), u0 = hr.clone().cross(f), r = hr.clone().multiplyScalar(Math.cos(b)).addScaledVector(u0, -Math.sin(b)), u = r.clone().cross(f);
    g.position.set(p.x, Y(p.h), p.z); g.quaternion.setFromRotationMatrix(_m.makeBasis(f, u, r)); if (g.userData.prop) g.userData.prop.rotation.x += dt * 34;
  });
}
function scaleAll() { const ph = phone(), px = (S.view === 'chase' ? 170 : S.view === 'end' ? 96 : 66) * (ph ? 0.68 : 1), t = TYPES[FL.kind], w = Math.max(t.len, t.span) / 1000; for (const g of AC) g.scale.setScalar(clamp(camera.position.distanceTo(g.position) * PX.k * px / w, 1, 4000)); }
