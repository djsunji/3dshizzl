// Boeing 747-8 (b747-8/src über gemeinsam/flugzeug-auszug.js): Querruder am weichen Flügel, Sperre der äusseren Querruder, Spoiler,
// Flügelflattern (Biegung und Drehung) und Trimmen mit der ganzen Höhenflosse. Wird erst gebaut, wenn es gebraucht wird.
const JETG = group(scene); JETG.visible = false; JETG.rotation.order = 'YZX';
const JOX = 38, JSP = 34.2, JU = flexU(JETG, JSP);
let J = null, JAR = null;
const JS = { ph: 0, p: 0, a: 0, t: 0, f: { y: 0, v: 0, a: 0, w: 0 }, vf: Infinity, next: 1, kick: 0, r: { p: 0, o: 0, i: 0, s: 0, eta: 1 }, tw: 0, ths: 0, el: 0, th: 0 };
const jSec = s => ({ le: J.W.le(s), c: J.W.ch(s), y: J.W.yr(s) });
const jp = (sd, s, f, up) => { const q = J.foilPt(J.W, s, f, up ? 1 : -1); return V(JOX - q[0], q[1], sd * s); };   // sd +1 rechts
const jw = (sd, s, f, up) => { const p = jp(sd, s, f, up), u = Math.pow(s / JSP, 1); void u; const l = sd < 0 ? JU.uSgn.value : 1, lt = sd < 0 ? JU.uTS.value : 1; p.y += l * arr(JU.uW.value, s, JSP) + lt * Math.sin(arr(JU.uT.value, s, JSP)) * (p.x - arr(JU.uX.value, s, JSP)); return p; };
function ensureJet() {
  if (J) return; J = window.makeB7478(T, renderer, {}); J.ROOT.position.x = JOX; JETG.add(J.ROOT);
  J.ROOT.traverse(o => { if (o.isSprite) o.visible = false; });
  for (const c of J.comps) if (c.vis === false) c.g.visible = false;
  for (let i = 0; i < NW; i++) { const s = Math.max(3.25, i / (NW - 1) * JSP), q = jSec(s); JU.uX.value[i] = JOX - (q.le + 0.38 * q.c); }
  for (const id of ['fluegel', 'fluegelspitze', 'krueger', 'klappen', 'innenquerruder', 'querruder', 'spoiler', 'gondel', 'triebwerk', 'pylone']) { const c = J.byId[id]; if (c) flexGroup(c.g, JU, 'jet'); }
  tint(J.byId.querruder.g, CC.ail, true); tint(J.byId.innenquerruder.g, CC.inn, true); tint(J.byId.spoiler.g, CC.sp, true); tint(J.byId.hoehenruder.g, CC.elev);
  JAR = { out: {}, lost: {}, inn: {}, sp: {}, fl: {} };
  for (const s of [1, -1]) { JAR.out[s] = arrow(CC.ail, 0.24); JAR.lost[s] = arrow(CC.bad, 0.24); JAR.inn[s] = arrow(CC.inn, 0.2); JAR.sp[s] = arrow(CC.sp, 0.22); JAR.fl[s] = arrow(CC.lift, 0.26); for (const k in JAR) JETG.add(JAR[k][s]); }
  JAR.roll = turnArrow(CC.help, 8.5, 0.2, 'x'); JAR.roll.position.set(16, 0, 0); JETG.add(JAR.roll);
  JAR.tail = arrow(CC.elev, 0.3); JETG.add(JAR.tail);
  setTint(S.tint);
}
function jetPose(aOut, aIn, spR, spL, elev, ths) {                      // Winkel in Grad, Hinterkante nach unten positiv; aOut, aIn: links
  const A = J.ANIM, sp = J.setPivot;
  A.ail.forEach(p => sp(p, -(p.side > 0 ? aOut : -aOut) * DEG * p.side)); A.flaperon.forEach(p => sp(p, -(p.side > 0 ? aIn : -aIn) * DEG * p.side));
  A.spoil.forEach(p => sp(p, (p.n >= 3 ? p.side < 0 ? spR : spL : 0) * DEG * p.side));
  A.ths.forEach(p => sp(p, ths * DEG)); A.elev.forEach(p => sp(p, elev * DEG * p.side));
}
function placeJet(dt) {
  ensureJet(); const m = S.jm, on = S.arrows; JS.t += dt; let bend = 0, tw = 0, aO = 0, aI = 0, sR = 0, sL = 0;
  if (m === 'roll') {
    let a = S.ja; if (S.jdemo) { const k = JS.t % 9; a = k < 1.9 ? 1 : k < 2.6 ? 0 : k < 6.4 ? -1 : k < 7.1 ? 0 : 1; }
    JS.a += (a - JS.a) * (1 - Math.exp(-dt * 5)); const s = { kt: S.jkt, a: JS.a, lock: S.lock, spo: S.spo, inn: S.inn }; JS.r = R.roll747(s);
    JS.p += (JS.r.p - JS.p) * Math.min(1, dt / 0.7); JS.ph += JS.p * dt; if (!S.jdemo && Math.abs(S.ja) < 0.03) JS.ph *= Math.exp(-dt * 0.8); if (S.jdemo) JS.ph *= Math.exp(-dt * 0.12); JS.ph = clamp(JS.ph, -45, 45);
    aO = JS.r.locked ? 0 : 20 * JS.a; aI = S.inn ? 18 * JS.a : 0; sR = S.spo ? Math.max(0, JS.a) * 32 : 0; sL = S.spo ? Math.max(0, -JS.a) * 32 : 0; tw = JS.r.twist * 1.6;   // linker Flügel: Nase nach unten, 1,6-fach gezeichnet
    if (dt > 0) ftrPush(JS.a * 0.9, JS.p / 26);
  } else {
    JS.ph *= Math.exp(-dt * 2); JS.p = 0; JS.a = 0; JS.r = R.roll747({ kt: S.jkt, a: 0, lock: 'auto', spo: false, inn: false });
    if (m === 'flut') {
      const p = R.wingPar(S), key = S.stiff + '|' + S.cg; if (JS.k !== key) { JS.k = key; JS.vf = R.vFlutter(p, 900); }
      JS.next -= dt; let kick = 0; if (JS.kick > 0) { kick = 6; JS.kick -= dt; } else if (JS.next < 0) { JS.next = 6; JS.kick = 0.12; }
      if (dt > 0) R.fStep(JS.f, p, S.wkt, dt, { y: 1, a: 0.1 }, kick); bend = JS.f.y * 14; tw = JS.f.a * 1.0 / DEG; if (dt > 0) ftrPush(JS.f.y / 0.2, JS.f.a / 0.16); JS.amp = Math.hypot(JS.f.y / 0.16, JS.f.a / 0.13);
    }
  }
  const tail = m === 'tail', wT = tail ? (S.tail === 'stab' ? -4.5 : 0) : 0, wE = tail ? (S.tail === 'elev' ? 13 : S.tail === 'both' ? 13 : 0) : 0, wTh = S.tail === 'both' ? -4.5 : wT; JS.ths += (wTh - JS.ths) * Math.min(1, dt * 1.6); JS.el += (wE - JS.el) * Math.min(1, dt * 1.6);
  if (!dt) { JS.ths = wTh; JS.el = wE; }
  jetPose(aO, aI, sR, sL, JS.el, JS.ths);
  for (let i = 0; i < NW; i++) { const s = i / (NW - 1) * JSP, u = clamp((s - 3) / (JSP - 3), 0, 1); JU.uW.value[i] = 2.2 * u * u + bend * u * u; JU.uT.value[i] = tw * DEG * (m === 'roll' ? smooth(s, 9, 27) : Math.pow(u, 1.3)); }
  JU.uSgn.value = 1; JU.uTS.value = m === 'roll' ? -1 : 1;
  if (m === 'roll') for (let i = 0; i < NW; i++) JU.uT.value[i] *= -1;  // Feld gilt für rechts, links ist es gespiegelt
  JS.tw = tw; JS.bend = bend;
  JETG.rotation.set(JS.ph * DEG, 0, 0); flexSync(JU);
  // Pfeile: Auftriebsänderung durch Ruder (oben am Ort des Ruders) und Verlust durch die Verdrehung
  const roll = m === 'roll' && on, v = S.jkt / 300;
  for (const s of [1, -1]) {
    const d = -s * JS.a, put = (a, st, f, L) => { const q = jw(s, st, f, L > 0); a.set(q.add(V(0, L > 0 ? 0.3 : -0.3, 0)), V(0, L > 0 ? 1 : -1, 0), roll ? Math.abs(L) : 0); };
    const La = JS.r.locked ? 0 : d * 5.2 * v; put(JAR.out[s], 26.6, 0.8, La); put(JAR.lost[s], 28.6, 0.25, JS.r.locked ? 0 : -La * (1 - JS.r.eta)); put(JAR.inn[s], 12.9, 0.85, S.inn ? d * 2.6 * v : 0); put(JAR.sp[s], 18, 0.6, S.spo && d < 0 ? d * 4.2 * v : 0);
    const f = JAR.fl[s], L = m === 'flut' && on ? 4.2 + clamp(JS.f.a * 30, -4, 4) : 0; f.set(jw(s, 28, 0.3, true).add(V(0, 0.3, 0)), V(0, 1, 0), Math.max(0, L));
  }
  JAR.roll.set(roll ? clamp(JS.p / 14, -1, 1) : 0);
  JAR.tail.set(V(JOX - 74, tail && 1 ? 10.5 : 0, 5.5), V(0, -1, 0), tail && on ? (S.tail === 'both' ? 7 : 4) : 0);
}
