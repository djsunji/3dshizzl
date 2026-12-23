// Cockpit unter Druck: der Lichtkegel der Aufmerksamkeit um das PFD (unscharfer Rand als Ebene über dem Bild) und der Schreck in
// einer Wirbelschleppe. Was im Lichtkegel liegt, wird bemerkt.
const TUN = $('#tun'), VCALL = $('#call');
const w2 = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * stage.clientWidth, (1 - p.y) / 2 * stage.clientHeight, p.z]; };
const ck2w = v => ACF.localToWorld(v.clone());
const gearAt = () => { const o = (AK.mov.gearLever || [])[0]; if (!o) return ck2w(ANK.sd.p); o.updateWorldMatrix(true, false); return o.getWorldPosition(V(0, 0, 0)); };
const fcuAt = () => { const o = new T.Object3D(); AK.gsfMatrix(63, 24, 0).decompose(o.position, o.quaternion, o.scale); return ck2w(o.position); };
// acht Dinge, die in diesem Moment zählen; m: auch bei Langeweile bemerkt
const SIG = [
  { n: 'Speed', at: () => ck2w(ANK.pfdL.p), m: 1 }, { n: 'Thunderstorm on the ND', at: () => ck2w(ANK.ndL.p.clone().add(V(0, 0.02, 0.03))) }, { n: 'Fault message', at: () => ck2w(ANK.ewd.p.clone().add(V(0, -0.03, 0))), m: 1 },
  { n: 'System page', at: () => ck2w(ANK.sd.p) }, { n: 'Selected altitude', at: fcuAt, m: 1 }, { n: 'Gear lever', at: gearAt }, { n: 'Aircraft on the runway', at: () => OTHER.getWorldPosition(V(0, 0, 0)).add(V(0, 8, 0)), m: 1 }, { n: "Colleague's display", at: () => ck2w(ANK.pfdR.p) },
];
let seenN = 8;
const tunR = a => { const p = w2(ck2w(ANK.pfdL.p)), q = w2(ck2w(ANK.pfdR.p)); return R.field(a) * Math.hypot(p[0] - q[0], p[1] - q[1]); };
function drawTun(a, power) {
  const p = w2(ck2w(ANK.pfdL.p)), r = tunR(a), on = power > 0.01; TUN.hidden = !on; if (!on) return;
  TUN.style.opacity = power; const m = `radial-gradient(circle ${Math.round(r * 1.12)}px at ${Math.round(p[0])}px ${Math.round(p[1])}px,transparent 72%,#000 100%)`; if (TUN._m !== m) { TUN._m = m; TUN.style.maskImage = TUN.style.webkitMaskImage = m; }
}
function placeTunnel(t) {
  const a = S.ar, p = w2(ck2w(ANK.pfdL.p)), r = tunR(a); seenN = 0;
  SIG.forEach(s => { const q = w2(s.at()), d = Math.hypot(q[0] - p[0], q[1] - p[1]); s.on = d < r && (a >= 0.2 || !!s.m); if (s.on) seenN++; });
  drawND({ cell: 1 }); drawEWD({ msg: ['FUEL IMBALANCE'] }); drawSD(0); cockpitRest({ alt: 5000, ap: 0 });
  drawTun(a, smooth(a, 0.42, 0.55)); drawPFD({ spd: 142 + Math.round(2 * Math.sin(t)), alt: 1400, pitch: 2, bank: 0.6 * Math.sin(t * 0.8) }); placeWorld(2300, 140, 0.6 * Math.sin(t * 0.8), 0); placeOther(1);
}
/* ---------- Schreck ---------- */
const HOWS = { act: ['Act at once', 'Hands faster than the head'], roc: ['Relax, observe, confirm', 'One breath, then fly'], brief: ['Expected it', 'Talked about before'] };
let sNow = null;
function placeStartle(t) {
  const s = R.startle(t, S.how); sNow = s; const lag = R.startle(Math.max(0, t - 0.25), S.how).bank, sh = s.x > 0 ? Math.exp(-s.x * 1.6) * 0.006 : 0;
  camera.position.add(V(0, Math.sin(t * 61) * sh, Math.sin(t * 47) * sh)); drawTun(0.42 + 0.58 * (1 - s.cap), smooth(1 - s.cap, 0.08, 0.3));
  drawPFD({ spd: 158 + Math.round(6 * (s.x > 0 ? Math.sin(s.x) * Math.exp(-s.x / 8) : 0)), alt: 3000 - Math.min(220, Math.max(0, s.x) * 14 * (S.how === 'act' ? 1.6 : 0.8)), pitch: 1.5, bank: s.bank, fma: ['SPEED', 'G/S', 'LOC'] }); drawND({}); drawEWD({ msg: s.x > 0 ? ['AUTO FLT AP OFF'] : ['SEAT BELTS', 'NO SMOKING'] }); drawSD(0); cockpitRest({ alt: 3000, ap: s.x < 0 }); placeWorld(3900 - 20 * t, 420, (s.bank + lag) / 2, 0); placeOther(0);
}
function startleCall() {
  const s = sNow; if (!s) return null; const c = s.x < 0 ? ['', 'Quiet approach'] : s.st === 'startle' ? ['red', 'Startle: a reflex', 'about 1 s'] : null; if (c) return c;
  if (S.how === 'roc' && s.x < 9) return s.x < 3.4 ? ['amber', 'Relax', 'breathe, drop the shoulders'] : s.x < 6 ? ['amber', 'Observe', 'say what you see: bank, speed'] : ['amber', 'Confirm', 'then roll level'];
  return s.st === 'surprise' ? ['amber', S.how === 'act' ? 'Surprise: what is going on?' : 'Surprise', S.how === 'act' ? 'big inputs, late' : ''] : ['green', 'Head is back', ''];
}
