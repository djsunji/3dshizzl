// Reiter Fuel: A350-900 über dem Meereis, Flügel durchsichtig, Tanks in der Farbe der Temperatur. Die Luft staut sich an der Vorderkante und erwärmt sich.
const cruL = new T.DirectionalLight(0xffd9c0, 0.55); cruL.position.set(200, 120, 300); scene.add(cruL);
const airF = flowTubes(3.2, 0.5); airF.renderOrder = 7; scene.add(airF); const FLOWS = [];
function buildAirflow() {   // Stromlinien über und unter dem linken Flügel, Farbe = Temperatur der Luft
  const W = PL.A.W, L = [], ox = PL.A.ROOT.position.x; for (const s of [8, 13, 18, 23]) for (const sd of [1, -1]) { const le = W.le(s), c = W.ch(s), y = W.yr(s), t = W.tc(s) * c * 0.5, P = [], cs = []; for (let i = 0; i <= 60; i++) { const u = lerp(-1.3, 1.9, i / 60), f = clamp(u, 0, 1), near = Math.exp(-Math.pow(Math.max(0, -u, u - 1) * 2.2, 2)); P.push(V(-(le + u * c) + ox, y + sd * (0.25 + (t * Math.sin(PI * Math.pow(f, 0.6)) + 0.12) * near), -s)); cs.push(near); } L.push({ p: P, near: cs }); }
  FLOWS.push(...L);
}
let afK = ''; function airflow(q) { const k = [Math.round(q.sat), Math.round(q.tat)].join(); if (k === afK) return; afK = k; tubeGeo(FLOWS.map(l => ({ p: l.p, dash: 5, a: 0.85, cs: l.near.map(n => tcol(lerp(q.sat, q.tat, n)).toArray()) })), airF.geometry); }
function placeFuel(dt, st) {
  const p = plane(), R = fuelNow(), q = R.at(hour()); if (p.g.parent !== scene) scene.add(p.g); setGear(0); CAB.visible = false; p.g.position.set(0, 0, 0); p.g.scale.setScalar(1); p.g.rotation.set(0, 0, 0.026); xray(S.xray); setTanks(q); TKU.uFp.value = R.fp; TKU.uT.value += dt; PL.pipe.material.uniforms.uT.value += dt; airF.visible = S.xray && (S.view === 'wing' || S.view === 'tank') && q.fl > 100; airF.material.uniforms.uT.value += dt; airflow(q); spinFans(dt, 1); placeBg(dt, Math.max(1500, q.fl * 30.48));
}
