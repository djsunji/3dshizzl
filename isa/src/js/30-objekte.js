// Gegenstände in Samedan: Dejans Cessna 172 (cessna-172/src) von heute und dieselbe Cessna als blaues Vergleichsflugzeug, Schatten,
// Bahnen, Marken auf der Piste (Abheben, 50 ft), Höhenlinie zum Boden.
const MAG = '#e0257a', BLU = '#2f8cff', AMB = '#ffb21e', RED = '#ff3b4a', GRN = '#3ddc7f';
const headRot = t => (90 - t) * DEG;
const OWN = group(scene), GHO = group(scene); OWN.rotation.order = GHO.rotation.order = 'YXZ'; let PROPS = [], OWNL = 0.0083;
const C172 = new T.Group();   // Vorlage auch für die Luftsäule
(function makeOwn() {
  const C2 = makeC172(T), r = C2.root; r.rotation.z = 0;
  // Die Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
  r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
  r.scale.setScalar(0.001); r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c); OWNL = b.max.x - b.min.x; C172.add(r); C172.userData.low = (b.max.y - b.min.y) / 2;
  const prop = q => { const p = q.getObjectByName('propeller'); return p ? p.children[0] : null; };
  const a = C172.clone(true), g = C172.clone(true); OWN.add(a); GHO.add(g); PROPS = [prop(a), prop(g)].filter(Boolean);
  // Vergleich: dieselbe Form, blau und halb durchsichtig
  const mt = new T.MeshLambertMaterial({ color: '#4aa0ff', emissive: '#1558b8', emissiveIntensity: 0.55, transparent: true, opacity: 0.62 });
  g.traverse(o => { if (o.isMesh) { const m = [].concat(o.material)[0]; if (m && m.transparent && m.opacity < 0.9) o.visible = false; o.material = mt; } });
})();
const makeShadow = () => {
  const K = canvasTex(128, 128), g = K.g, X = q => 64 + q * 9; g.filter = 'blur(2px)'; g.fillStyle = '#000'; g.fillRect(X(-4), 64 - 5, 72, 10); g.fillRect(X(0.6), X(-5.5), 14, 99); g.fillRect(X(-4), X(-1.7), 9, 31); K.t.needsUpdate = true;
  const geo = new T.PlaneGeometry(0.0142, 0.0142); geo.rotateX(-Math.PI / 2); const m = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); m.renderOrder = 2;
  return (o, hdg) => { const p = o.position, a = p.y - hAt(p.x, p.z), t = Math.max(0, a) / SUN.y, x = p.x - SUN.x * t, z = p.z - SUN.z * t, op = 0.45 * (1 - sstep(0.08, 0.5, a)); m.visible = o.visible && op > 0.01; if (!m.visible) return; m.position.set(x, hAt(x, z) + 0.0012, z); m.rotation.y = headRot(hdg); m.scale.setScalar(o.scale.x); m.material.opacity = op; };
};
const shOwn = makeShadow(), shGho = makeShadow();
function spinFans(dt) { for (const p of PROPS) p.rotation.x += dt * 40; }

/* ---------- Bahnen: heute rot-violett, Vergleich blau; Vorhang zum Boden als feine Linien ---------- */
const PATHO = tubes(3.4), PATHR = tubes(3.4), PATHG = tubes(1.3), DROP = tubes(1.4); PATHO.renderOrder = PATHR.renderOrder = 6; PATHG.renderOrder = 3; DROP.renderOrder = 4; scene.add(PATHO, PATHR, PATHG, DROP);
flHooks.push(() => {
  const P = R => { const L = []; for (let i = 0; i < R.X.length; i += 4) L.push(V(R.X[i], Y(R.FT[i]) + (R.PH[i] === 'to' ? 0.002 : 0), R.Z[i])); return L; }, C = [], a = P(OW), b = P(RE);
  tubeGeo([{ p: a, c: MAG }], PATHO.geometry); tubeGeo([{ p: b, c: BLU }], PATHR.geometry);
  for (let s = 1; s < OW.S[OW.S.length - 1]; s += 1) { const i = OW.S.findIndex(q => q >= s), j = RE.S.findIndex(q => q >= s); if (i < 0) break; const x = OW.X[i], z = OW.Z[i]; C.push({ p: [V(x, Y(OW.G[i]), z), V(x, Y(Math.max(OW.FT[i], j > 0 ? RE.FT[j] : 0)), z)], c: '#ffffff', a: 0.5 }); }
  tubeGeo(C, PATHG.geometry);
});
/* ---------- Marken auf der Piste: Abheben und 50 ft, für heute und den Vergleich ---------- */
const MARK = group(scene), MK = {};
{
  const u = V(RW.sw.x - RW.ne.x, 0, RW.sw.z - RW.ne.z).normalize(), n = V(-u.z, 0, u.x), rot = Math.atan2(-u.z, u.x);
  for (const [k, c] of [['o', MAG], ['r', BLU]]) {
    const strip = mesh(new T.PlaneGeometry(0.006, 0.04).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -6, depthWrite: false }), MARK); strip.rotation.y = rot; strip.renderOrder = 2;
    const gate = tubes(3); gate.renderOrder = 5; MARK.add(gate); MK[k] = { strip, gate, c, lift: V(0, 0, 0), g50: V(0, 0, 0) };
  }
  MK.n = n;
}
flHooks.push(() => {
  for (const [k, R] of [['o', OW], ['r', RE]]) {
    const m = MK[k], s0 = WAYS[S.dir][0].s, at = ft => { const p = wayAt(S.dir, s0 + ft * FTK); return V(p.x, hAt(p.x, p.z), p.z); }; m.lift.copy(at(R.roll)); m.g50.copy(at(R.d50)); m.strip.position.copy(m.lift).y += 0.0012;
    const w = MK.n, g = m.g50, h = Y(50), p = s => g.clone().addScaledVector(w, s * 0.024); tubeGeo([{ p: [p(-1), p(-1).add(V(0, h, 0)), p(1).add(V(0, h, 0)), p(1)], c: m.c }, { p: [m.lift, m.lift.clone().add(V(0, 0.012, 0))], c: m.c }], m.gate.geometry);
  }
});
let dropK = '';
function drawDrop() { const a = AC.a; DROP.visible = S.place === 'sam' && !inCab(S.view) && a.ft - a.g > 200; if (!DROP.visible) return; const k = a.x.toFixed(2) + a.z.toFixed(2) + FL_KEY; if (k === dropK) return; dropK = k; tubeGeo([{ p: seg(V(a.x, Y(a.ft), a.z), V(a.x, Y(a.g), a.z), 12), c: a.ft - a.g < 300 ? RED : '#ffffff', a: 0.85 }], DROP.geometry); }
