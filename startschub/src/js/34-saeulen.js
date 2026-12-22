// Die Grenzen als Säulen neben der Piste: jede Säule ist die grösste Startmasse, die diese Grenze bei der gewählten Temperatur erlaubt.
// Eine Ebene in Rosa liegt auf der wirklichen Startmasse. Steigt die angenommene Temperatur, sinken die Säulen, bis die erste die Ebene berührt.
// Daneben das Thermometer mit OAT, TREF, angenommener Temperatur und Höchstwert.
const BAR = { x0: 1010, z: 185, w: 18, step: 34, h: t => clamp((t - 50) * 1.5, 1.5, 78) }, BG = new T.Group(); BG.position.set(BAR.x0, 0, BAR.z); scene.add(BG);
const BARS = {};
{
  const grad = cnvT(8, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#9aa3ad'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const base = new T.Mesh(new T.BoxGeometry(BAR.step * 7 + 26, 1.6, 44), mS(0x39424e, { roughness: 0.55, metalness: 0.2 })); base.position.set(BAR.step * 2.5 + 11, 0.8, 0); base.receiveShadow = true; BG.add(base);
  const tip = new T.Mesh(new T.BoxGeometry(BAR.step * 7 + 22, 0.4, 40), mS(0xe7ebf0, { roughness: 0.6 })); tip.position.set(BAR.step * 2.5 + 11, 1.8, 0); tip.receiveShadow = true; BG.add(tip);
  RT.LIM.forEach((l, i) => {
    const m = new T.MeshStandardMaterial({ color: new T.Color(LCOL[l.k]).convertSRGBToLinear(), map: grad, roughness: 0.32, metalness: 0.1, envMapIntensity: 0.7 });
    const g = new T.BoxGeometry(BAR.w, 1, BAR.w); g.translate(0, 0.5, 0); const b = new T.Mesh(g, m); b.position.set(i * BAR.step, 2, 0); b.castShadow = true; BG.add(b);
    const q = BARS[l.k] = { m: b, h: 0, to: 0, x: i * BAR.step, l };
    q.lab = label('bar', () => V(BAR.x0 + q.x, q.h + 6, BAR.z), () => S.view === 'limits' && !S.quiz, 1); q.lab.d.setAttribute('data-ar-keep', '');
    q.nam = label('bar nm', () => V(BAR.x0 + q.x, 1, BAR.z + 25), () => S.view === 'limits' && S.quiz, 1); q.nam.d.setAttribute('data-ar-keep', ''); setLabel(q.nam, l.n, LCOL[l.k]);
  });
}
// Ebene auf der Startmasse, feiner Rahmen
const MPL = new T.Mesh(new T.PlaneGeometry(BAR.step * 6 + 6, 40), new T.MeshBasicMaterial({ color: 0xd6246e, transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false, toneMapped: false })); MPL.rotation.x = -Math.PI / 2; MPL.renderOrder = 15; BG.add(MPL);
const MPLr = tubes(2.5); MPLr.renderOrder = 16; BG.add(MPLr); { const a = BAR.step * 3 + 3, L = [V(-a, 0, 20), V(a, 0, 20), V(a, 0, -20), V(-a, 0, -20)]; tubeGeo([{ p: L, c: C.a, closed: true }], MPLr.geometry); }
const mplLb = label('ac own dn', () => V(BAR.x0 + 2, MPL.position.y, BAR.z + 20), () => S.view === 'limits', 0.5); mplLb.d.setAttribute('data-ar-keep', '');
/* Thermometer: −20 … 80 °C */
const TH3 = { g: new T.Group(), y: t => 9 + (clamp(t, -20, 80) + 20) * 0.62 }; TH3.g.position.set(BAR.step * 6.1, 2, 0); BG.add(TH3.g);
{
  const glass = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0, envMapIntensity: 1.2, depthWrite: false }), red = mS(0xe02432, { roughness: 0.3 }), wh = mS(0xf6f7f9, { roughness: 0.5 }), dk = mS(0x222a35);
  const back = new T.Mesh(new T.BoxGeometry(17, 82, 1.4), wh); back.position.set(0, 41, -5); back.castShadow = true; TH3.g.add(back);
  const bulb = new T.Mesh(new T.SphereGeometry(5, 28, 18), red); bulb.position.y = 6; TH3.g.add(bulb);
  const tube = new T.Mesh(new T.CylinderGeometry(2.9, 2.9, 68, 24, 1, true), glass); tube.position.y = 43; tube.renderOrder = 12; TH3.g.add(tube);
  const cg = new T.CylinderGeometry(2.2, 2.2, 1, 20); cg.translate(0, 0.5, 0); TH3.col = new T.Mesh(cg, red); TH3.col.position.y = 6; TH3.g.add(TH3.col);
  for (let t = -20; t <= 80; t += 10) { const b = new T.Mesh(new T.BoxGeometry(t % 20 ? 2.2 : 3.6, 0.35, 0.3), dk); b.position.set(-6.2, TH3.y(t), -4.1); TH3.g.add(b); }
  const mk = (c, sd) => { const m = new T.Mesh(new T.ConeGeometry(1.6, 3.4, 4), mS(c, { roughness: 0.5 })); m.rotation.z = Math.PI / 2; m.position.set(6.6, 0, -2); TH3.g.add(m); return m; };
  TH3.oat = mk(0x2f7de1); TH3.ref = mk(0x64748b); TH3.max = mk(0xe08a00);
  const at = (o, dx) => () => V(BAR.x0 + TH3.g.position.x + dx, 2 + o.position.y, BAR.z);
  const on = () => S.view === 'limits';
  TH3.lt = label('st tf', () => V(BAR.x0 + TH3.g.position.x + 19, 2 + TH3.v, BAR.z), () => on() && isFlex(), 0.6); TH3.lo = label('st', at(TH3.oat, 17), on, 2); TH3.lr = label('st', at(TH3.ref, 17), on, 3); TH3.lm = label('st', at(TH3.max, 17), on, 4);
  [TH3.lt, TH3.lo].forEach(l => l.d.setAttribute('data-ar-keep', ''));
}
TH3.v = TH3.y(15); TH3.to = TH3.v;
function setBars() {
  const c = S.c, m = c.m / 1000, first = LM0.first;
  for (const k in BARS) { const q = BARS[k], t = LM0.by[k] / 1000; q.t = t; q.to = 2 + BAR.h(t); const bad = t < m - 0.05; q.bad = bad;
    setLabel(q.lab, `${q.l.n}<small>${t > 100 ? 'over 100 t' : t < 52 ? 'not possible' : t.toFixed(1) + ' t'}</small>`, LCOL[k], 'lbl bar' + (bad ? ' no' : k === first ? ' fst' : ''));
    q.m.material.emissive.set(bad ? 0x7a0010 : k === first ? new T.Color(LCOL[k]) : 0x000000); q.m.material.emissiveIntensity = bad ? 0.8 : 0.28; }
  MPL.position.y = MPLr.position.y = 2 + BAR.h(m); setLabel(mplLb, `Take-off mass ${tons(c.m)} t`);
  const t = PL.T; TH3.to = TH3.y(t); TH3.oat.position.y = TH3.y(c.oat); TH3.ref.position.y = TH3.y(RT.tref(c)); TH3.max.position.y = TH3.y(P0.f.hi || RT.tmax(c));
  setLabel(TH3.lt, `Assumed ${Math.round(t)}°`, C.a); setLabel(TH3.lo, `OAT ${Math.round(c.oat)}°`, '#2f7de1'); setLabel(TH3.lr, `TREF ${Math.round(RT.tref(c))}°`, '#64748b'); setLabel(TH3.lm, `Max ${RT.tmax(c)}°`, '#e08a00');
}
function stepBars(dt) {
  const k = Math.min(1, dt * 6); let mv = false;
  for (const n in BARS) { const q = BARS[n]; if (Math.abs(q.to - q.h) > 0.02) { q.h += (q.to - q.h) * k; mv = true; } q.m.scale.y = Math.max(0.5, q.h - 2); }
  if (Math.abs(TH3.to - TH3.v) > 0.02) { TH3.v += (TH3.to - TH3.v) * k; mv = true; } TH3.col.scale.y = Math.max(0.5, TH3.v - 6); return mv;
}
