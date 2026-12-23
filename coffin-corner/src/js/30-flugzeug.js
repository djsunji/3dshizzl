// Die beiden Flugzeuge: Dejans A321neo (a321neo/src) und seine U-2A (u-2a/src). Beide hängen im selben Halter, die Nase zeigt nach +x.
// Die U-2A ist 2.4-mal vergrössert, damit sie neben den Tafeln gleich gut zu sehen ist.
const ACP = group(scene), SHK = group(ACP), FLEET = {};
let A321 = null, U2 = null;
try { A321 = window.makeA321(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
A321.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
A321.pose({ gear: 0, conf: 0 }); A321.ROOT.position.set(0, -3.82, 0); SHK.add(A321.ROOT);
FLEET.a321 = { o: A321.ROOT, nose: 21, tail: -23, top: 9 };
function needU2() {
  if (U2) return; U2 = window.makeU2A(T, { low: isPhone() }); const g = group(SHK); g.scale.setScalar(2.4); U2.ROOT.position.set(0.2, -1.75, 0); g.add(U2.ROOT); FLEET.u2 = { o: g, nose: 17.8, tail: -18.7, top: 7 };
}
let acOn = '';
function showAc(k) { if (k === 'u2') needU2(); if (acOn === k) return; acOn = k; for (const i in FLEET) FLEET[i].o.visible = i === k; }
const shape = () => FLEET[SIM.ac] || FLEET.a321;
// Lage: Querlage, Anstellwinkel und Bahn; beim Schütteln zittert die Zelle
let ailK = '';
function placeAc(s, now) {
  showAc(s.ac); const env = S.view === 'env', k = env ? ENV.K : 1, q = env ? ENV.at(s.M, s.ft, s.n) : null; ACP.visible = S.view !== 'wing'; ACP.scale.setScalar(k); if (env) ACP.position.copy(q); else ACP.position.set(0, 0, 0);
  ACP.rotation.set(0, 0, 0); ACP.rotation.order = 'YZX'; ACP.rotation.x = s.bank * DEG; ACP.rotation.z = clamp(s.gam * 2.2 + (s.aoa - 1) * DEG * 0.8, -0.25, 0.25);
  const sh = S.play && !calm() ? s.buf : 0; SHK.position.set(0, Math.sin(now * 0.083) * sh * 0.32 / k * (env ? 0.8 : 1), Math.sin(now * 0.061 + 1) * sh * 0.2); SHK.rotation.x = Math.sin(now * 0.049) * sh * 0.012;
  const al = Math.round(clamp((s.tB - s.bank) * 0.12, -1, 1) * 20) / 20, key = s.ac + al; if (key !== ailK) { ailK = key; if (s.ac === 'u2') U2.surfaces({ ail: [-al * 12, al * 12] }); else A321.pose({ gear: 0, conf: 0, roll: al }); }
}
