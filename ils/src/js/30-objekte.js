// Flugzeuge: Dejans A321neo als eigenes Flugzeug, dazu der Störkörper (Cessna 172, A321neo oder Boeing 747-8), erst beim ersten Zeigen
// gebaut. Schatten, geflogene Spur.
const headRot = t => (90 - t) * DEG;
const dim = (o, k) => o.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
const TYPES = { a321: { len: 0.0445 }, c172: { len: 0.0083 }, b747: { len: 0.0763 } };
// root in eine Gruppe setzen: Mitte im Ursprung; gh: Höhe des Ursprungs über dem Boden mit ausgefahrenem Fahrwerk
function centre(ty, root) { root.scale.setScalar(0.001); const g = new T.Group(); g.add(root); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), c = b.getCenter(V(0, 0, 0)); root.position.x -= c.x; root.position.z -= c.z; ty.gh = -b.min.y; return g; }
const A3 = window.makeA321(T, renderer, { srgb: false });
A3.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); dim(A3.ROOT, 0.45); A3.pose({ gear: 1, conf: 3 }); TYPES.a321.base = centre(TYPES.a321, A3.ROOT);
const BUILD = {
  a321() { const g = TYPES.a321.base.clone(true); return g; },
  b747() { const B = window.makeB7478(T, renderer, { srgb: false, spin: false }); if (B.poseGear) B.poseGear(1); dim(B.ROOT, 0.45); return centre(TYPES.b747, B.ROOT); },
  c172() {
    const r = makeC172(T).root; r.rotation.z = 0;
    // Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.88); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
    return centre(TYPES.c172, r);
  },
};
const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true; return K.t;
})(), shGeo = new T.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
const shadow = () => { const m = mesh(shGeo, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); m.renderOrder = 2; m.raycast = () => {}; return m; };
const OWN = group(scene), OWNSH = shadow(); OWN.rotation.order = 'YXZ'; OWN.add(TYPES.a321.base);
const OB = {}, OBSH = shadow();
function obModel(id) { if (OB[id]) return OB[id]; const g = OB[id] = group(scene); g.rotation.order = 'YXZ'; try { g.add(BUILD[id]()); } catch (e) { console.error(id, e); } return g; }
const obNow = () => (S.ac && S.ac.E.ob) || null;
let fanA = 0, pose0 = '', gearN = 1, flapN = 1;
function spinFans(dt) { fanA += dt * 9; if (A3.fans) for (const f of A3.fans) f.set(fanA); }
const inCab = v => v === 'pilot';
const FLOOR = THR_FT * FTK + 0.0008;
const GROUND_PH = ph => ph === 'roll';
function setShadow(sm, x, y, z, trk, len, on) { const agl = y - THR_EL, o = 0.42 * (1 - sstep(0.12, 0.9, agl)); sm.visible = on && o > 0.01; if (!sm.visible) return; const t = Math.max(0, agl) / SUN.y, sx = x - SUN.x * t, sz = z - SUN.z * t; sm.position.set(sx, (agl < 0.02 ? FLOOR : hAt(sx, sz)) + 0.0025, sz); sm.rotation.y = headRot(trk); sm.scale.setScalar(len * 1.08); sm.material.opacity = o; }
// dt < 0: Fahrwerk und Klappen springen auf den Sollwert
function placeAc(dt) {
  const a = S.ac; if (!a) return; const k = OWN.scale.x, agl = a.ft - THR_FT, cfg = S.scn === 'ils' || S.scn === 'above' || S.scn === 'user';
  const gT = cfg && a.ph !== 'ga' && a.nm < 5.2 ? 1 : 0, fT = cfg ? clamp((11 - a.nm) / 6.5, 0.33, 1) * (a.ph === 'ga' ? 0.6 : 1) : 0.33; if (dt < 0) { gearN = gT; flapN = fT; } else { gearN += clamp(gT - gearN, -dt / 9, dt / 9); flapN += clamp(fT - flapN, -dt / 15, dt / 15); }
  const pk = Math.round(gearN * 40) + '|' + Math.round(flapN * 30); if (pk !== pose0) { pose0 = pk; A3.pose({ gear: Math.round(gearN * 40) / 40, conf: Math.round(flapN * 30) / 10 }); }
  OWN.visible = !inCab(S.view); OWN.position.set(a.x, Math.max(Y(a.ft) + TYPES.a321.gh, FLOOR + TYPES.a321.gh * k), a.z); OWN.rotation.set(a.bank * DEG, headRot(a.trk), a.pitch * DEG);
  setShadow(OWNSH, a.x, Y(a.ft), a.z, a.trk, TYPES.a321.len * k, OWN.visible);
  const o = obNow(); for (const id in OB) OB[id].visible = !!o && o.id === id; OBSH.visible = false;
  if (o) { const g = obModel(o.id), q = obScale(o); g.visible = true; g.scale.setScalar(q); g.position.set(o.x, FLOOR + TYPES[o.id].gh * q + o.y, o.z); g.rotation.set(0, headRot(o.trk), (o.y > 0 ? 8 : 0) * DEG); setShadow(OBSH, o.x, FLOOR + o.y, o.z, o.trk, TYPES[o.id].len * q, true); }
  return agl;
}
// Von weitem grösser gezeichnet, am Boden und aus der Nähe in echter Grösse
function scaleAc() { const px = S.view === 'chase' ? 170 : 62, m = inCab(S.view) || S.view === 'chase' || S.view === 'locv' || S.view === 'gsv' || S.view === 'obv' ? 1 : clamp(camera.position.distanceTo(OWN.position) * PX.k * px / TYPES.a321.len, 1, 40), low = sstep(0, 0.2, Y(S.ac.ft - THR_FT)); OWN.scale.setScalar(lerp(Math.min(m, 3), m, low)); }
const obScale = o => (S.view === 'over' || S.view === 'side' || S.view === 'top' ? clamp(camera.position.distanceTo(V(o.x, FLOOR, o.z)) * PX.k * 30 / TYPES[o.id].len, 1, 3) : 1);
const TRAILM = tubes(3); TRAILM.renderOrder = 7; scene.add(TRAILM);
let trK = '';
function drawTrail() {
  let p = [], k; if (S.scn === 'user') { p = US.tr.map(q => V(q[0], Y(q[2]) + 0.004, q[1])); k = 'u' + US.tr.length; } else if (isFlight()) { const n = Math.min(FL.S.length - 1, Math.floor(S.t / DT)); k = FL_KEY + '|' + Math.floor(n / 2); if (k === trK) return; for (let i = Math.max(0, n - 700); i <= n; i += 4) p.push(V(FL.S[i][0], Y(FL.S[i][2]) + 0.004, FL.S[i][1])); } else k = 'p';
  if (k === trK) return; trK = k; tubeGeo(p.length > 1 ? [{ p, c: '#d6246e', a: 0.05, a1: 0.95 }] : [], TRAILM.geometry);
}
