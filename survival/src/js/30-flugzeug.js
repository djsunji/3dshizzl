// Pilatus PC-12 nach der Bauchlandung: Aussenmodell aus pc-12/ (siehe pc12-auszug.js), Fahrwerk eingefahren, Propeller in Segelstellung, Tür offen.
const PC = makePC12(T, { low: COARSE });
const FLG = group(scene); FLG.add(PC.ROOT); PC.gear(0); PC.flaps(40); PC.door(1);
const GLAS = [];   // Teile, die für den Blick in die Kabine durchsichtig werden
for (const id of ['fuselage', 'cabin-interior', 'passenger-door', 'cargo-door']) if (PC.byId[id]) PC.byId[id].g.traverse(o => { if (o.isMesh) GLAS.push(o); });
const glasMat = new Map();
function glas(on) { for (const o of GLAS) { if (!o.userData.m0) o.userData.m0 = o.material; const f = m => { if (!glasMat.has(m)) { const q = m.clone(); q.transparent = true; q.opacity = 0.3; q.depthWrite = false; glasMat.set(m, q); } return glasMat.get(m); }; o.material = on ? (Array.isArray(o.userData.m0) ? o.userData.m0.map(f) : f(o.userData.m0)) : o.userData.m0; o.castShadow = !on && o.userData.cs !== false; } }
// Lage je Ort: [Höhe, Nicken, Rollen] so, dass der Bauch im Boden steckt
const LAGE = { desert: [-0.86, 1.2, -2.2], arctic: [-0.92, 0.6, 1.6], jungle: [-0.88, 1.6, -3], sea: [-0.95, 0, 0] };
function flugzeug(t) {
  const p = S.place, [h, ni, ro] = LAGE[p]; let y = h, a = ni, r = ro;
  if (p === 'sea') { const k = S.sink; y = h - 0.5 + seaH(0, 0) * 0.7 * (1 - k) - 34 * k * k; a = -3 - 38 * sstep(0, 0.35, k) + 1.4 * Math.sin(t * 0.8) * (1 - k); r = 2.2 * Math.sin(t * 0.63 + 1) * (1 - k); }
  FLG.visible = !(p === 'sea' && S.sink > 0.97); FLG.position.set(0, y, 0); FLG.rotation.set(-r * DEG, 0, a * DEG, 'YZX'); glas(S.shel === 'cabin' && S.view === 'in' && p !== 'sea' || (p === 'arctic' && S.view === 'in' && S.shel === 'cabin'));
}
