// Schilder im Bild: nur was die Szene gerade braucht.
const LBT = []; {
  const tag = (get, show, txt, col, pr) => { const o = label('tag', get, show, pr || 2); o.d.setAttribute('data-ar-keep', ''); LBT.push([o, txt, col || (() => '#5a6b80')]); return o; }, sm = s => '<br><small>' + s + '</small>', ms = v => v.toFixed(1) + ' m/s²';
  const fo = k => () => FA[k].visible && !!cur; tag(() => FA.lift.tip, fo('lift'), () => 'Lift' + sm(Math.round(cur.L / BR.AC.m / BR.G * 100) + ' % of the weight'), () => C.lift, 1); tag(() => FA.load.position, fo('load'), () => 'On the wheels' + sm(Math.round((cur.wl + cur.wr + cur.wn) / BR.AC.m / BR.G * 100) + ' % of the weight'), () => C.load, 1);
  tag(() => FA.aero.tip, fo('aero'), () => 'Drag' + sm(ms(cur.ad)), () => C.aero, 3); tag(() => FA.rev.tip, fo('rev'), () => 'Reverse' + sm(ms(cur.ar - cur.af)), () => C.rev, 2); tag(() => FA.brk.tip, fo('brk'), () => 'Wheel brakes' + sm(ms(cur.ab)), () => C.brk, 2);
  // Haltelinien
  const bl = (k, t, c) => tag(() => V(BARS[k].position.x, 1.4, -(RW.H + 4)), () => BARS[k].visible, t, () => c, 1); bl('stop', () => 'Stops after ' + r10(RUN.stopX) + ' m', C.own); bl('ref', () => 'Normal landing ' + r10(REF.stopX) + ' m', '#8a97a8'); bl('cut', () => 'End of the runway in São Paulo' + sm('1,940 m'), '#ff3b30');
  // Spoilerlogik
  const sy = () => S.scene === 'sys'; tag(() => acPt(-1.2, 3.6, -5), sy, () => { const c = sysCmd(); return 'Ground spoilers' + sm(c === 'full' ? 'full, 50°' : c === 'part' ? 'partial, 10°' : 'retracted'); }, () => { const c = sysCmd(); return c === 'full' ? C.ok : c === 'part' ? C.amb : '#8a97a8'; }, 1);
  for (const [k, z, n] of [['gl', -1, 'Left main gear'], ['gr', 1, 'Right main gear']]) tag(() => acPt(0, 1.6, z * (BR.AC.zm + 1)), () => sy() && /^(front|gear)$/.test(S.view), () => n + sm(S[k] ? 'on the ground' : 'in the air'), () => S[k] ? C.ok : C.amb, 2);
  // Luftstrom
  const ai = () => S.scene === 'air', wp = (x, y) => () => V(AC0.x + x * SEC.CH, AC0.y + y * SEC.CH, 0.1); tag(() => airUp.tip, () => ai() && airUp.visible, () => 'Lift' + sm(Math.round(BR.lift(S.kt * KT, -0.35 * DEG, angShow / 50) / BR.AC.m / BR.G * 100) + ' % of the weight'), () => C.lift, 1); tag(() => airBk.tip, () => ai() && airBk.visible, () => 'Drag' + sm(ms(BR.drag(S.kt * KT, -0.35 * DEG, angShow / 50) / BR.AC.m)), () => C.aero, 1);
  tag(() => { const p = SEC.spo(angShow)[1]; return V(AC0.x + ax(p[0]), AC0.y + ax(p[1]) + 0.1, 0); }, ai, () => 'Spoiler ' + Math.round(angShow) + '°', () => '#ffb02e', 1); tag(wp(1.04, -0.21), ai, () => 'Flap', null, 4); tag(wp(-0.06, -0.12), ai, () => 'Slat', null, 4);
  // Triebwerk
  const en = () => S.scene === 'eng', ep = (s, r, h) => () => V(eHold.position.x + s, EY + r * Math.cos(h * Math.PI / 6), -r * Math.sin(h * Math.PI / 6)), ct = () => en() && S.view !== 'whole';
  tag(ep(1.42, 1.16, 0.2), () => en() && kShow > 0.6, () => 'Cascade' + sm('turns the air forward'), () => AIRC.back, 1); tag(ep(0.9, 0.62, 0), () => ct() && kShow > 0.6 && !phone(), () => 'Blocker doors' + sm('close the fan duct'), () => '#ffb02e', 3);
  tag(() => ep(2.3 + 0.56 * kShow, 1.1, 0)(), en, () => 'Sleeve' + sm(kShow > 0.97 ? 'open' : kShow < 0.03 ? 'closed' : 'in transit'), () => kShow > 0.97 ? C.ok : kShow < 0.03 ? '#8a97a8' : C.amb, 2); tag(ep(4.6, 0.42, 6), en, () => 'Core stream' + sm('still pushes forward'), () => AIRC.hot, 1); tag(ep(-1.9, 1.1, 0), () => en() && kShow < 0.5, () => 'Fan air', () => AIRC.cold, 3);
  tag(ep(-1.7, 1.0, 6), () => en() && kShow > 0.6 && engIn(), () => 'Air is sucked in again', () => '#ffd23f', 1);
  tag(() => V(14.5 - 11.55 - 6.6, tgtY - 1.81 - 1.7, 5.9), () => S.scene === 'tgt', () => 'Two buckets' + sm(kT > 0.97 ? 'turn the whole jet' : kT < 0.03 ? 'stowed around the nozzle' : 'in transit'), () => kT > 0.97 ? C.ok : kT < 0.03 ? '#8a97a8' : C.amb, 1);
}
const RI = [BR.reingest(BR.ENG.ri), BR.reingest(1)], engIn = () => S.kt < RI[S.n ? 1 : 0];   // Fahrt, unter der die eigene Abluft wieder in den Einlauf gerät
function labelText() { for (const [o, t, c] of LBT) if (o.show()) setLabel(o, t(), c()); }
