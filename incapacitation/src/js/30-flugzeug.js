// Der A321neo mit Cockpit (a321neo/src): von aussen in km in der Landschaft, von innen in einer eigenen Szene in Metern, die über das Bild
// der Landschaft gezeichnet wird. Sitze und Cockpittür sind hier herausgelöst, damit sie sich bewegen können.
const headRot = t => (90 - t) * DEG;
let E;
try { E = window.makeA321Kabine(T, renderer, { srgb: false }); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const AK = E.ck, ACF = E.ROOT, CG = E.PK(20.6, 3.6, 0), LEN = 0.0445, GH = 0.0036, P0 = E.PK;
const ACP = new T.Group(); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);
const PW = (X, y, z) => E.PK(X, y, z).sub(CG);
for (const k of ['cargo', 'fc', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'lights', 'apu', 'doors', 'dims', 'glow', 'struct']) if (E.G[k]) E.G[k].visible = false;
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
{ const seen = new Set(); ACF.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) if (m.envMapIntensity !== undefined && !seen.has(m)) { seen.add(m); m.envMapIntensity *= 0.45; } }); }
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk' || o.userData.pid === 'pilotseat');
const OWN = group(scene), OWNM = group(OWN); OWN.rotation.order = 'YZX'; OWNM.scale.setScalar(0.001);
const cabScene = new T.Scene(), cabCam = new T.PerspectiveCamera(52, 1, 0.04, 60);
{ const h = new T.HemisphereLight(0xeaf2ff, 0x6d7480, 0.95), k = new T.DirectionalLight(0xfff1dc, 0.75), r = new T.DirectionalLight(0xdfe9ff, 0.35); k.position.set(8, 8, -4); r.position.set(-3, 5, 6); cabScene.add(h, k, r); cabScene.userData = { h, k, r }; }

/* ---------- Teile des Cockpits: Sitze je Seite, Tür, was für den Blick von vorn weg muss ---------- */
OWNM.add(ACP); ACP.updateMatrixWorld(true);
const CKR = ACF.getObjectByName('cockpit') || E.byId.cockpit.g, toRoot = new T.Matrix4();
const parts = []; CKR.traverse(o => { if (o.isMesh) parts.push(o); });
const TOPS = [], FRONTCUT = [], DOORMESH = [], SEATM = [];
const rootBox = o => { toRoot.copy(ACF.matrixWorld).invert().multiply(o.matrixWorld); o.geometry.computeBoundingBox(); return o.geometry.boundingBox.clone().applyMatrix4(toRoot); };
const XR = X => P0(X, 0, 0).x;                                             // Station → x im Rahmen des Flugzeugs
for (const o of parts) {
  const b = rootBox(o), sub = o.userData.sub || '';
  if (sub === 'Pilot seats' || sub === 'Harnesses') SEATM.push(o); else if (sub === 'Cockpit door') DOORMESH.push(o);
  else if (b.min.x > XR(2.75) || b.min.y > 5.05 || sub === 'Overhead panel' || sub === 'Window frame' || sub === 'Eye position indicator' || sub === 'Glareshield with FCU and EFIS') FRONTCUT.push(o);
 
}
// Geometrie eines Teils im Rahmen des Flugzeugs, Dreiecke nach Seite getrennt
function takeTris(o, keep) {
  toRoot.copy(ACF.matrixWorld).invert().multiply(o.matrixWorld); const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(toRoot), p = g.attributes.position, id = [];
  for (let i = 0; i < p.count; i += 3) { const z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; if (keep(x, z, y)) id.push(i, i + 1, i + 2); }
  const n = new T.BufferGeometry(); for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], s = a.itemSize, r = new Float32Array(id.length * s); id.forEach((q, j) => { for (let c = 0; c < s; c++) r[j * s + c] = a.array[q * s + c]; }); n.setAttribute(k, new T.BufferAttribute(r, s)); } return n;
}
const SEAT = [-1, 1].map(s => { const g = group(ACF); for (const o of SEATM) { const m = mesh(takeTris(o, (x, z) => z * s > 0 && x > XR(3.13)), o.material, g); m.raycast = () => {}; } return g; });
{ const rest = group(ACF); for (const o of SEATM) { const m = mesh(takeTris(o, x => x <= XR(3.13)), o.material, rest); m.raycast = () => {}; o.visible = false; o.userData.gone = true; } SEAT.rest = rest; }
const DOOR = group(ACF); { const b = rootBox(DOORMESH[0]); DOOR.position.set(b.min.x, 0, b.min.z); DOOR.userData.b = b; DOORMESH.forEach(o => { const g = takeTris(o, () => true); g.translate(-b.min.x, 0, -b.min.z); const m = o.material.clone(); m.transparent = true; DOOR.userData.m = m; mesh(g, m, DOOR).raycast = () => {}; o.visible = false; o.userData.gone = true; }); }
// Grosse Sammelteile (Decke, Verkleidung) quer teilen: für den Blick von vorn verschwindet nur das obere Stück
for (const o of parts) { const b = rootBox(o); if (o.userData.gone || FRONTCUT.includes(o) || b.max.y < 4.8 || b.max.y - b.min.y < 1) continue; const up = (x, z, y) => (y > 4.72 && x > XR(3.7)) || (y > 4.44 && x > XR(2.35)), hi = mesh(takeTris(o, up), o.material, ACF), lo = mesh(takeTris(o, (x, z, y) => !up(x, z, y)), o.material, ACF); hi.raycast = lo.raycast = () => {}; o.visible = false; o.userData.gone = true; FRONTCUT.push(hi); TOPS.push(lo, hi); }

const SKINP = ['skin', 'surf', 'doorP', 'gear', 'eng'];
let inside = null, cutV = null, wasIn = null;
function setInside(v) {
  const on = !!v, front = v === 'crew' || v === 'door';
  if (on !== inside) { inside = on; for (const k of ['cabin', 'interior']) E.G[k].visible = on; CKBULK.forEach(o => { if (!o.userData.gone) o.visible = !on && o.userData.pid !== 'pilotseat'; }); (on ? cabScene : OWNM).add(ACP); for (const g of [...SEAT, SEAT.rest, DOOR, PPL, ...TOPS]) g.visible = on; }
  if (cutV !== front || on !== wasIn) { wasIn = on; cutV = front; FRONTCUT.forEach(o => { o.visible = !front; }); for (const k of SKINP) if (E.G[k]) E.G[k].visible = !front; }
}

/* ---------- Menschen: Gelenke an Hüfte, Knie, Schulter, Ellbogen und Hals ---------- */
function roundBox(w, h, d, r) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001); const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
// Blick nach +x, linke Seite −z, Ursprung in der Hüfte. Gestalt aus gesundheit/src/js/46-flugzeug.js, hier mit Gelenken
function person(o) {
  const g = new T.Group(), up = group(g), sh_ = mStd(o.shirt, { roughness: 0.75 }), skin = mStd(o.skin, { roughness: 0.6 }), hair = mStd(o.hair, { roughness: 0.75 }), tr = mStd('#0c111b', { roughness: 0.85 }), shoe = mStd('#121418', { roughness: 0.35 }), gold = mStd('#e5b84a', { roughness: 0.35, metalness: 0.5 }), navy = mStd(o.tie || '#141c2c', { roughness: 0.6 }), white = mStd('#fbfbf8', { roughness: 0.4 }), iris = mStd('#33404a', { roughness: 0.2 }), lip = mStd(o.lip || '#b8736a', { roughness: 0.5 });
  const hy = 0.86, tl = hy - 0.42, prof = [[0, 0], [0.13, 0], [0.14, 0.08], [0.155, tl * 0.55 + 0.1], [0.165, tl + 0.13], [0.135, tl + 0.2], [0.07, tl + 0.24], [0.05, tl + 0.25], [0, tl + 0.25]].map(q => new T.Vector2(q[0], q[1]));
  mesh(new T.LatheGeometry(prof, 28), sh_, up, [0.01, 0.11, 0], [0, 0, 0.1]).scale.set(0.72, 1, 1.32); const fr = group(up, [0.01, 0.11, 0]); fr.rotation.z = 0.1;
  const tie = new T.Shape(); tie.moveTo(-0.012, 0); tie.lineTo(0.012, 0); tie.lineTo(0.022, -tl - 0.02); tie.lineTo(0, -tl - 0.05); tie.lineTo(-0.022, -tl - 0.02); tie.closePath(); mesh(new T.ExtrudeGeometry(tie, { depth: 0.008, bevelEnabled: false }), navy, fr, [0.116, tl + 0.17, 0], [0, Math.PI / 2, 0]);
  for (const s of [-1, 1]) { mesh(new T.BoxGeometry(0.012, 0.05, 0.05), sh_, fr, [0.105, tl + 0.18, s * 0.03], [s * 0.6, 0, -0.25]); if (o.stripes) { const ep = group(fr, [-0.01, tl + 0.2, s * 0.125]); ep.rotation.x = s * -0.18; mesh(roundBox(0.11, 0.012, 0.05, 0.005), navy, ep); for (let k = 0; k < o.stripes; k++) mesh(new T.BoxGeometry(0.006, 0.004, 0.052), gold, ep, [0.035 - k * 0.016, 0.007, 0]); } }
  mesh(new T.SphereGeometry(0.15, 18, 12), tr, g, [-0.02, 0.07, 0]).scale.set(1, 0.55, 1.2); mesh(roundBox(0.1, 0.03, 0.34, 0.012), tr, up, [-0.03, 0.155, 0]);
  const legs = [-1, 1].map(s => { const hip = group(g, [0.02, 0.06, s * 0.095]); mesh(new T.CapsuleGeometry(0.07, 0.34, 6, 14), tr, hip, [0.19, 0, 0], [0, 0, Math.PI / 2]); const kn = group(hip, [0.4, 0, 0]); mesh(new T.CapsuleGeometry(0.056, 0.32, 6, 14), tr, kn, [0, -0.21, 0]); mesh(roundBox(0.25, 0.075, 0.095, 0.03), shoe, kn, [0.06, -0.44, 0]); return { hip, kn, s }; });
  const arms = [-1, 1].map(s => { const sh = group(up, [0.01, hy - 0.25, s * 0.205]), tw = group(sh); mesh(new T.CapsuleGeometry(0.05, 0.11, 6, 14), sh_, tw, [0, -0.06, 0]); mesh(new T.CapsuleGeometry(0.041, 0.12, 6, 12), skin, tw, [0, -0.17, 0]); const el = group(tw, [0, -0.27, 0]); mesh(new T.CapsuleGeometry(0.037, 0.2, 6, 12), skin, el, [0.12, 0, 0], [0, 0, Math.PI / 2]); const hand = mesh(new T.SphereGeometry(0.038, 14, 10), skin, el, [0.265, 0, 0]); hand.scale.set(1.35, 0.7, 0.85); return { sh, tw, el, s }; });
  mesh(new T.CylinderGeometry(0.041, 0.047, 0.09, 16), skin, up, [0.07, hy - 0.14, 0]);
  const hd = group(up, [0.07, hy - 0.1, 0]); mesh(new T.SphereGeometry(0.1, 32, 24), skin, hd, [0, 0.11, 0]).scale.set(0.98, 1.1, 0.84); mesh(new T.SphereGeometry(0.07, 24, 16), skin, hd, [0.012, 0.07, 0]).scale.set(0.95, 0.92, 1); mesh(new T.SphereGeometry(0.016, 14, 10), skin, hd, [0.097, 0.088, 0], [0, 0, -0.5]).scale.set(0.9, 1.7, 0.85); mesh(new T.CapsuleGeometry(0.004, 0.026, 4, 8), lip, hd, [0.094, 0.045, 0], [Math.PI / 2, 0, 0]);
  const lids = []; for (const s of [-1, 1]) { mesh(new T.SphereGeometry(0.024, 12, 10), skin, hd, [0, 0.1, s * 0.084]).scale.set(0.75, 1.15, 0.35); mesh(new T.SphereGeometry(0.013, 14, 10), white, hd, [0.083, 0.115, s * 0.033]).scale.set(0.6, 0.8, 1.15); mesh(new T.SphereGeometry(0.0075, 12, 8), iris, hd, [0.09, 0.115, s * 0.033]); const l = mesh(new T.SphereGeometry(0.0145, 14, 10), skin, hd, [0.0845, 0.1155, s * 0.033]); l.scale.set(0.75, 0.85, 1.2); lids.push(l); mesh(new T.CapsuleGeometry(0.003, 0.026, 4, 8), hair, hd, [0.094, 0.137, s * 0.035], [Math.PI / 2 + s * 0.12, 0, 0]); }
  mesh(new T.SphereGeometry(0.106, 32, 18, 0, TAU, 0, Math.PI * 0.5), hair, hd, [-0.006, 0.122, 0], [0, 0, 0.62]).scale.set(1, 1.06, 0.9); mesh(new T.SphereGeometry(0.096, 24, 16), hair, hd, [-0.035, 0.1, 0]).scale.set(0.8, 1.02, 0.87);
  if (o.long) mesh(new T.SphereGeometry(0.045, 16, 12), hair, hd, [-0.1, 0.13, 0]); else for (const s of [-1, 1]) mesh(new T.SphereGeometry(0.03, 12, 10), o.temple || hair, hd, [0.01, 0.13, s * 0.08]).scale.set(1, 1, 0.4);
  const hs = group(hd); if (o.headset) { const m = mStd('#23272d', { roughness: 0.4 }); mesh(new T.TorusGeometry(0.115, 0.009, 8, 32, Math.PI), m, hs, [-0.005, 0.11, 0], [0, Math.PI / 2, 0]); for (const s of [-1, 1]) mesh(new T.CylinderGeometry(0.036, 0.036, 0.026, 24), m, hs, [0, 0.1, s * 0.097], [Math.PI / 2, 0, 0]); mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 0.085, -0.11), V(0.06, 0.05, -0.1), V(0.105, 0.045, -0.045)]), 14, 0.004, 6, false), m, hs); }
  // Gurt über den Schultern (sichtbar, wenn verriegelt) und Sauerstoffmaske
  const belt = group(up); { const m = mStd('#d9912b', { roughness: 0.8 }); for (const s of [-1, 1]) mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(-0.06, 0.66, s * 0.09), V(0.05, 0.69, s * 0.095), V(0.125, 0.56, s * 0.08), V(0.135, 0.36, s * 0.05), V(0.125, 0.2, 0.01 * s)]), 24, 0.012, 6, false), m, belt); mesh(new T.CylinderGeometry(0.03, 0.03, 0.02, 20), mStd('#c3c9cf', { metalness: 0.7, roughness: 0.3 }), belt, [0.135, 0.2, 0], [0, 0, Math.PI / 2]); }
  const mask = group(hd); { const m = mStd('#e8d25a', { roughness: 0.5, transparent: true, opacity: 0.92 }); mesh(new T.SphereGeometry(0.045, 20, 14), m, mask, [0.09, 0.058, 0]).scale.set(0.8, 1.05, 0.95); mesh(new T.TorusGeometry(0.103, 0.004, 6, 32), white, mask, [-0.006, 0.075, 0], [Math.PI / 2, -0.15, 0]).scale.set(1, 0.9, 1); mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.12, 0.035, 0), V(0.15, -0.08, 0.03), V(0.12, -0.25, 0.12), V(0.02, -0.42, 0.22)]), 20, 0.007, 6, false), white, mask); }
  const ms = new Set(); g.traverse(q => { q.raycast = () => {}; if (q.material) ms.add(q.material); }); ms.forEach(m => { m.color.multiplyScalar(0.62); m.envMapIntensity = 0.5; }); g.userData = { up, hd, arms, legs, lids, skin, skin0: skin.color.clone(), belt, mask, hs }; return g;
}
const PPL = group(ACF), HIPY = 3.815, SX = 2.86, SZ = 0.56;
const CAP = person({ shirt: '#aeb7c1', skin: '#e3bb9a', hair: '#4a3a2e', stripes: 4, headset: 1 }), FOP = person({ shirt: '#aeb7c1', skin: '#b98868', hair: '#24170f', stripes: 3, long: true, lip: '#9c5a52', headset: 1 }), CCP = person({ shirt: '#23406e', skin: '#e0b48e', hair: '#6a3f22', long: true, tie: '#d6246e' });
PPL.add(CAP, FOP, CCP);
// Hand zu einem Punkt (im Rahmen des Flugzeugs) führen: Zwei-Glied-Gelenk, w = 0…1 mischt mit der Ruhelage
const _a = V(0, 0, 0), _b = V(0, 0, 0), _c = V(0, 0, 0), _q = new T.Quaternion(), _q0 = new T.Quaternion(), U1 = 0.27, U2 = 0.27;
function reach(p, k, tgt, w) {
  const a = p.userData.arms[k]; p.updateMatrixWorld(true); _a.copy(tgt); ACF.localToWorld(_a); a.sh.parent.worldToLocal(_a); _a.sub(a.sh.position); const d = clamp(_a.length(), 0.12, U1 + U2 - 0.012), cosE = (U1 * U1 + U2 * U2 - d * d) / (2 * U1 * U2); const e = -Math.PI / 2 + (Math.PI - Math.acos(clamp(cosE, -1, 1)));
  a.el.rotation.z = lerp(a.el.rotation.z, e, w); _b.set(U2 * Math.cos(e), -U1 + U2 * Math.sin(e), 0).normalize(); _c.copy(_a).normalize(); _q.setFromUnitVectors(_b, _c); _q0.copy(a.sh.quaternion); a.sh.quaternion.copy(_q0.slerp(_q, w));
}
const armRest = (p, sit) => p.userData.arms.forEach(a => { a.sh.rotation.set(0, a.s * 0.3 * sit, 0.1 * sit); a.el.rotation.set(0, 0, sit ? -0.2 : -1.35); });
const legSit = (p, sit, ph) => p.userData.legs.forEach(l => { const w = ph === undefined ? 0 : Math.sin(ph + (l.s > 0 ? Math.PI : 0)) * 0.42; l.hip.rotation.z = lerp(-Math.PI / 2 + w, 0, sit); l.kn.rotation.z = lerp(Math.PI / 2 - Math.max(0, -Math.sin(ph === undefined ? 0 : ph + 1 + (l.s > 0 ? Math.PI : 0))) * 0.5, 0.06, sit); });
const eyes = (p, shut) => p.userData.lids.forEach(l => { l.visible = shut; });

/* ---------- Ziele für die Hände, Licht für die Priorität ---------- */
ACP.updateMatrixWorld(true);
const locOf = (o, y) => { const v = V(0, y || 0, 0); o.localToWorld(v); return ACF.worldToLocal(v); };
const STK = AK.COCKPIT.stick.map(g => ({ g, p: locOf(g, 0.13) })).sort((a, b) => a.p.z - b.p.z), LEVP = () => locOf(AK.COCKPIT.thr[0], 0.36);
const FLOORY = E.CFY;
const PRIO = [-1, 1].map(s => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const t = new T.CanvasTexture(c), m = mesh(new T.PlaneGeometry(0.07, 0.035), new T.MeshBasicMaterial({ map: t, toneMapped: false }), PPL); m.position.copy(P0(1.86, 4.36, s * SZ)); m.rotation.y = -Math.PI / 2; m.raycast = () => {}; return { m, c, t, s, k: '' }; });
function setPrio(i, st) { const p = PRIO[i]; if (p.k === st) return; p.k = st; const g = p.c.getContext('2d'); g.fillStyle = '#0b0e12'; g.fillRect(0, 0, 128, 64); g.textAlign = 'center'; if (st === 'red') { g.fillStyle = '#ff2d2d'; g.beginPath(); g.moveTo(i ? 14 : 114, 12); g.lineTo(i ? 14 : 114, 52); g.lineTo(i ? 114 : 14, 32); g.fill(); } else { g.font = '700 34px Inter, sans-serif'; g.fillStyle = st === 'green' ? '#35e06a' : '#1c2228'; g.fillText('CAPT', 64, 44); if (i && st) { g.fillStyle = '#0b0e12'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#35e06a'; g.fillText('F/O', 64, 44); } } p.m.visible = !!st; p.t.needsUpdate = true; }

/* ---------- Haltung aller Personen aus dem Zustand C (40-ablauf.js) ---------- */
const GREY = new T.Color('#7d776c'), RED_ = new T.Color('#8a4432');
function sitAt(p, s) { p.position.copy(P0(SX, HIPY, s * SZ)); p.rotation.set(0, 0, 0); legSit(p, 1); armRest(p, 1); const u = p.userData; u.up.rotation.set(0, 0, 0); u.hd.rotation.set(0, 0, 0); u.belt.visible = false; u.mask.visible = false; eyes(p, false); u.skin.color.copy(u.skin0); p.visible = true; }
// c: { sick: 0|1|null, kind, on 0…1, stiff, sec 0…1, o2 0…1, ctl: wer steuert (0,1,null), prio, tap, cap: { X, sit } , cc: { X, z, face } | null, door 0…1, stk, look }
function poseCrew(c, wall) {
  [CAP, FOP].forEach((p, i) => {
    const s = i ? 1 : -1, u = p.userData, bl = Math.sin(wall * 0.9 + i * 2) > 0.992; SEAT[i].position.set(0, 0, 0); sitAt(p, s); u.up.rotation.z = 0.012 * Math.sin(wall * 1.3 + i); eyes(p, bl);
    if (i === 0 && c.cap && !c.cap.sit) { const X = c.cap.X; p.position.copy(P0(X, FLOORY + 0.915, c.cap.z)); p.rotation.y = c.cap.face; legSit(p, 0, c.cap.walk ? wall * 7 : undefined); armRest(p, 0); u.hs.visible = false; if (c.cap.knock) { const k = 0.5 + 0.5 * Math.sin(wall * 5); reach(p, 1, P0(X - 0.32, FLOORY + 1.35 + 0.03 * k, c.cap.z + 0.2), 1); } return; }
    u.hs.visible = true;
    if (c.sick === i) {
      const on = c.on, sec = c.sec, kd = c.kind; SEAT[i].position.x = -0.2 * smooth(sec, 0.45, 1); p.position.x += SEAT[i].position.x; const sl = on * (1 - smooth(sec, 0.05, 0.5));
      if (kd === 'collapse') { u.up.rotation.z = -0.62 * sl + 0.1 * sec; u.up.rotation.x = -s * 0.24 * sl * -1; u.hd.rotation.z = -0.62 * sl - 0.12 * sec * on; u.hd.rotation.x = s * 0.25 * on; eyes(p, on > 0.4); u.skin.color.lerp(GREY, 0.45 * on); u.arms.forEach(a => { a.sh.rotation.z = lerp(a.sh.rotation.z, 0.5, sl); a.el.rotation.z = lerp(a.el.rotation.z, -0.9, on); }); }
      else if (kd === 'seizure') { const j = c.stiff * Math.sin(wall * 31) * 0.022; u.up.rotation.z = 0.16 * sl + j; u.hd.rotation.z = 0.32 * sl + j * 2; u.hd.rotation.y = -s * 0.35 * sl; eyes(p, on > 0.5 && Math.sin(wall * 2) > -0.6); u.skin.color.lerp(RED_, 0.3 * sl); const l = u.legs[1]; l.kn.rotation.z = lerp(0.06, 0.75, sl); l.hip.rotation.z = -0.08 * sl; }
      else { u.hd.rotation.z = -0.16 * on; u.hd.rotation.y = 0; u.up.rotation.z = -0.05 * sl; eyes(p, false); u.skin.color.lerp(GREY, 0.22 * on); }
      if (sl > 0.02 || on < 1) { if (kd !== 'collapse') { reach(p, i ? 1 : 0, STK[i].p, (kd === 'freeze' ? 1 - 0.45 * on : 1) * (1 - sec)); } else { reach(p, i ? 1 : 0, STK[i].p, 1 - 0.25 * on - 0.75 * sec); } if (on < 0.5 && !c.ap) reach(p, i ? 0 : 1, LEVP(), 1 - on * 2); }
      if (sec > 0.5) u.arms.forEach(a => { a.sh.rotation.set(0, a.s * 0.3, 0.1); a.el.rotation.set(0, 0, -0.2); });
      u.belt.visible = sec > 0.15; u.mask.visible = c.o2 > 0.5;
    } else {
      const fly = c.ctl === i, mate = c.look ? smooth(c.look, 0, 1) : 0; u.hd.rotation.y = -s * -0.95 * mate + (1 - mate) * 0.12 * Math.sin(wall * 0.4 + i * 2); u.hd.rotation.z = -0.1;
      if (fly && !c.ap) { reach(p, i ? 1 : 0, STK[i].p, 1); reach(p, i ? 0 : 1, LEVP(), 1); } else if (fly) reach(p, i ? 0 : 1, c.tap === 'fcu' ? P0(1.9, 4.42, s * 0.12) : LEVP(), c.tap ? 1 : 0.0);
    }
  });
  [CAP, FOP].forEach((p, i) => { const own = S.view === 'pilot' && (i ? 1 : -1) === other(), u = p.userData; u.up.children.forEach(o => { if (o !== u.belt && !u.arms.some(a => a.sh === o)) o.visible = !own; }); });
  const q = CCP, h = c.cc; q.visible = !!h && !(S.view === 'behind' && h.X < 4); if (h) { q.position.copy(P0(h.X, FLOORY + 0.915, h.z)); q.rotation.set(0, h.face, 0); legSit(q, 0, h.walk ? wall * 7 : undefined); armRest(q, 0); const u = q.userData; u.up.rotation.set(0, 0, -(h.lean || 0)); u.hd.rotation.set(0, 0, 0); u.belt.visible = u.mask.visible = false; eyes(q, Math.sin(wall * 0.8) > 0.993); if (h.hold) { const sx = SX + 0.12, zz = h.hold * SZ; reach(q, 0, P0(sx, HIPY + 0.6, zz - 0.14), 1); reach(q, 1, P0(sx, HIPY + 0.6, zz + 0.14), 1); } if (h.phone) reach(q, 1, P0(h.X - 0.14, FLOORY + 1.6, h.z + 0.1), 1); }
  DOOR.rotation.y = -1.45 * c.door; DOOR.userData.m.opacity = S.view === 'door' ? 0.32 : 1; DOOR.userData.m.depthWrite = S.view !== 'door';
  const st = c.stk || [0, 0]; STK.forEach((k, i) => { const m = c.sick === i || c.ctl === i; k.g.rotation.x = m ? -st[0] * 0.28 : 0; k.g.rotation.z = m ? -st[1] * -0.28 : 0; });
  if (AK.COCKPIT.ped) AK.COCKPIT.ped.forEach(g => g.children.forEach(p => { p.position.x = 2.62 - p.userData.q * (c.ped || 0) * 0.05; }));
  setPrio(0, c.prio === 0 ? 'green' : c.prio === 1 ? 'red' : ''); setPrio(1, c.prio === 1 ? 'green' : c.prio === 0 ? 'red' : '');
}

/* ---------- Schatten ---------- */
const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill(); K.t.needsUpdate = true; return K.t;
})(), shGeo = new T.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
const FLOOR = THR_FT * FTK + 0.0008, OWNSH = mesh(shGeo, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); OWNSH.renderOrder = 2; OWNSH.raycast = () => {};
function setShadow(x, y, z, trk, len, on) { const agl = y - THR_EL, o = 0.42 * (1 - sstep(0.12, 0.9, agl)); OWNSH.visible = on && o > 0.01; if (!OWNSH.visible) return; const t = Math.max(0, agl) / SUN.y, sx = x - SUN.x * t, sz = z - SUN.z * t; OWNSH.position.set(sx, (agl < 0.02 ? FLOOR : hAt(sx, sz)) + 0.0025, sz); OWNSH.rotation.y = headRot(trk); OWNSH.scale.setScalar(len * 1.08); OWNSH.material.opacity = o; }

/* ---------- Lage, Klappen, Räder, Triebwerke ---------- */
let pose0 = '', fanA = 0, levA = 0.74; const LVA = { IDLE: 0, CL: 0.74, TOGA: 1 };
const setAtt = (g, r, k) => { g.position.set(r.x, Math.max(Y(r.ft), FLOOR) + GH * k, r.z); g.rotation.set(r.bank * DEG, headRot(r.trk), r.pitch * DEG); };
function placeAc(dt) {
  const a = S.ac; if (!a) return; const k = OWN.scale.x, cab = inCab(S.view), q = v => Math.round(v * 40) / 40; setInside(cab ? S.view : null);
  const p = { gear: q(a.gear), conf: q(a.conf), roll: q(clamp(a.stk ? a.stk[0] * 0.8 : 0, -1, 1)), pitch: q(clamp(0.12 - (a.stk ? a.stk[1] * 0.5 : 0), -0.6, 0.8)), spoiler: a.brk || (a.ph === 'land' && !(a.sick && a.ctl === 'pf')) ? 1 : 0 }, pk = JSON.stringify(p); if (pk !== pose0) { pose0 = pk; E.pose(p); if (cutV) for (const g of SKINP) if (E.G[g]) E.G[g].visible = false; }
  setAtt(OWN, a, k); setShadow(a.x, Y(a.ft), a.z, a.trk, LEN * k, !cab); const lv = LVA[a.lev] ?? 0.74; levA += dt < 0 ? lv - levA : clamp(lv - levA, -1.6 * dt, 1.6 * dt);
}
function spinFans(dt) { fanA += dt * (2 + 9 * S.ac.n1); if (E.fans) E.fans.forEach(f => f.set(fanA)); }
function scaleAc() { const m = S.view === 'side' ? clamp(camera.position.distanceTo(OWN.position) * PX.k * 112 / LEN, 1, 30) : 1, low = sstep(0, 0.2, Y(S.ac.ft - THR_FT)); OWN.scale.setScalar(lerp(Math.min(m, 5), m, low)); }

/* ---------- Kameras im Cockpit, mit dem Finger drehbar ---------- */
const other = () => (S.mode === 'solo' ? -1 : S.sick === 'cap' ? 1 : -1), orb = v => inCab(v) || v === 'cube';
const CABV = {
  crew: () => ({ p: PW(0.75, 5.0, 0), t: PW(3.0, 4.3, 0), fov: 50, r: 0.7 }), behind: () => ({ p: PW(3.86, 5.0, 0), t: PW(1.9, 4.25, 0), fov: 72, r: 0.35 }),
  pilot: () => ({ p: PW(2.8, 4.66, other() * 0.5), t: PW(1.9, 4.42, other() * -0.02), fov: 66, r: 0.9 }), door: () => ({ p: PW(1.75, 4.95, -0.1), t: PW(4.3, 4.25, 0.12), fov: 60, r: 0.8 }),
};
const CO = { az: 0, el: 0, k: 1 };
const _vo = V(0, 0, 0);
function cabCams() {
  const c = CABV[S.view](), as = Math.max(0.55, camera.aspect), d = c.p.clone().sub(c.t), sph = new T.Spherical().setFromVector3(d); sph.theta += CO.az; sph.phi = clamp(sph.phi + CO.el, 0.35, 2.1); sph.radius *= CO.k; const pos = S.view === 'crew' || S.view === 'door' ? c.t.clone().add(V(0, 0, 0).setFromSpherical(sph)) : c.p, tgt = pos === c.p ? c.p.clone().sub(V(0, 0, 0).setFromSpherical(sph)) : c.t;
  cabCam.fov = clamp(c.fov * (stage.clientWidth < 600 && (S.view === 'crew' || S.view === 'door') ? 1.08 : 1) * (as < 1.25 ? 1.25 / as : 1) ** 0.75, 36, 92) * (pos === c.p ? CO.k : 1); cabCam.aspect = camera.aspect; cabCam.position.copy(pos); cabCam.up.set(0, 1, 0); cabCam.lookAt(tgt); { const w = stage.clientWidth, h = stage.clientHeight, dn = S.view === 'crew' || S.view === 'door' ? (matchMedia('(max-width:820px)').matches ? 0.14 : 0.1) : 0; if (S.quiz || !dn) cabCam.clearViewOffset(); else cabCam.setViewOffset(w, h, 0, -h * dn, w, h); } cabCam.updateProjectionMatrix(); cabCam.updateMatrixWorld(true);
  _q0.copy(OWN.quaternion); camera.quaternion.copy(_q0).multiply(cabCam.quaternion); camera.position.copy(OWN.position).add(_vo.copy(pos).multiplyScalar(0.001).applyQuaternion(_q0)); if (camera.fov !== cabCam.fov) { camera.fov = cabCam.fov; camera.updateProjectionMatrix(); setPx(); }
}
{ const pts = new Map(); let pd = 0; cv.addEventListener('pointerdown', e => { if (orb(S.view)) { pts.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch (x) {} } });
  cv.addEventListener('pointermove', e => { const o = pts.get(e.pointerId); if (!o || !orb(S.view)) return; const n = [e.clientX, e.clientY]; pts.set(e.pointerId, n); if (pts.size === 1) { const r = (S.view === 'cube' ? 3 : CABV[S.view]().r), sg = S.view === 'crew' || S.view === 'door' || S.view === 'cube' ? 1 : -1; CO.az = clamp(CO.az - (n[0] - o[0]) * 0.005 * sg, -r, r); CO.el = clamp(CO.el - (n[1] - o[1]) * 0.004 * sg, -0.55, 0.55); } else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) CO.k = clamp(CO.k * pd / d, 0.45, 1.25); pd = d; } dirty = true; });
  const end = e => { pts.delete(e.pointerId); pd = 0; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('wheel', e => { if (!orb(S.view)) return; e.preventDefault(); CO.k = clamp(CO.k * Math.exp(e.deltaY * 0.001), 0.45, 1.25); dirty = true; }, { passive: false }); }
function outCam() { if (camera.fov !== 40) { camera.fov = 40; camera.updateProjectionMatrix(); setPx(); } }
function setPx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
const _hp = V(0, 0, 0), headAt = p => p.userData.hd.getWorldPosition(_hp).add(V(0, 0.27, 0)).multiplyScalar(0.001 * OWN.scale.x).applyQuaternion(OWN.quaternion).add(OWN.position);
const cabPt = (X, y, z) => PW(X, y, z).multiplyScalar(0.001 * OWN.scale.x).applyQuaternion(OWN.quaternion).add(OWN.position);
