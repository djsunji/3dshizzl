// Globus: Bildpunkte der Sterne, ihre Adressen (GHA, SHA, Deklination), Polhöhe, Kreise gleicher Höhe, der Flug nach Hawaii.
const gG = new T.Group(); scene.add(gG);
/* ---------- Bildpunkte aller 57 Sterne ---------- */
const gpPts = (() => {
  const n = Object.values(NAVST), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(n.flatMap(i => vOf([STERNE[i][1], STERNE[i][0]]).map(x => x * (RE + 0.02))), 3));
  const m = new T.Points(g, new T.PointsMaterial({ size: 7 * renderer.getPixelRatio(), sizeAttenuation: false, map: dotTex, color: COL.star, transparent: true, depthWrite: false })); m.renderOrder = 5; m.frustumCulled = false; scene.add(m); return m;
})();
const meDot = mkDot(gG, COL.me, 17), gpDots = [0, 1, 2].map(i => mkDot(gG, STC[i], 17)), gpGlow = [0, 1, 2].map(() => { const s = mkGlow(1.5); gG.add(s); return s; }), fixDot = mkDot(gG, COL.fix, 17);
const STH = 3.1;                                                    // Höhe des Lichtpunkts über dem Bildpunkt in Einheiten
const isC = () => ['circ1', 'circ2', 'circ3', 'zd', 'sun'].includes(S.show), gStars = () => S.show === 'circ3' ? sel3() : S.show === 'circ2' ? SETS[S.st].slice(0, 2) : ['turn', 'gp', 'addr', 'circ1', 'zd'].includes(S.show) ? [S.sel] : [];
const stC = n => { const i = sel3().indexOf(n); return S.show === 'circ2' || S.show === 'circ3' ? STC[Math.max(0, i)] : COL.star; };
const gpNow = n => n === 'Sun' ? cur.sun : gpOf(starOf(n), S.t);
const merid = (lon, a, b, h) => Array.from({ length: 61 }, (_, i) => ballOf([lerp(a, b, i / 60), lon], h)), eqArc = (l0, dl, h) => Array.from({ length: 73 }, (_, i) => ballOf([0, l0 + dl * i / 72], h));
function updGlobe() {
  const F = S.mode === 'flight', sh = F ? 'flight' : S.show, L = sh === 'sun' ? ['Sun'] : gStars(), tk = S.t.toFixed(3), ll = cur.ll;
  eU.uSun.value.set(...vOf(cur.sun)); eU.uDay.value = sh === 'sun' ? 1 : 0; stars.rotation.y = gpPts.rotation.y = -cur.gst * DEG; gpPts.visible = ['gp', 'turn'].includes(sh);
  meDot.visible = !['addr', 'gp', 'turn'].includes(sh) && !F; meDot.position.copy(ballOf(ll, 0.02));
  [0, 1, 2].forEach(i => { const n = L[i], on = !!n && !F && sh !== 'pole'; gpDots[i].visible = gpGlow[i].visible = on; if (!on) return; const g = gpNow(n), c = n === 'Sun' ? COL.star : stC(n); gpDots[i].material.color.set(c); gpDots[i].position.copy(ballOf(g, 0.03)); gpGlow[i].position.copy(ballOf(g, STH)); gpGlow[i].scale.setScalar(n === 'Sun' ? 2.4 : 1.4); });
  // Lichtstrahl vom Stern senkrecht auf den Bildpunkt, Kreise gleicher Höhe
  dyn('gRay', gG, L.length && sh !== 'pole' && !F ? sh + L + tk + ll : '', () => L.flatMap(n => { const g = gpNow(n), c = n === 'Sun' ? COL.star : stC(n), z = distNM(ll, g), o = [{ p: [ballOf(g, 0), ballOf(g, STH - 0.15)], c, w: 2.5, dash: 0.24 }]; if (isC() && sh !== 'zd') o.push({ p: circle(g, z, 240).map(q => ballOf(q, 0.012)), c, w: 4 }); return o; }));
  // Zenitdistanz: Grosskreis vom Beobachter zum Bildpunkt, parallele Strahlen
  dyn('gZd', gG, sh === 'zd' || sh === 'circ1' ? sh + tk + ll + S.sel : '', () => { const u = V(...vOf(cur.gp)), p = ballOf(ll, 0), z = ballOf(ll, 0).normalize(); return [{ p: arcG(ll, cur.gp, 0.02), c: '#ffffff', w: 4 }].concat(sh === 'zd' ? [{ p: [p, p.clone().addScaledVector(u, STH)], c: COL.star, w: 2.5, dash: 0.24 }, { p: [p, p.clone().addScaledVector(z, 2.1)], c: COL.zen, w: 2 }] : []); });
  // Adresse des Sterns
  dyn('gAdr', gG, sh === 'addr' ? tk + S.sel : '', () => {
    const g = cur.gp, a = -cur.gst, sha = shaOf(starOf(S.sel)[0]), gha = ghaOf(starOf(S.sel)[0], S.t);
    return [{ p: eqArc(0, 360, 0.01), c: '#8fa3c0', w: 1.5 }, { p: merid(0, -90, 90, 0.01), c: '#ffffff', w: 2 }, { p: merid(n180(a), -90, 90, 0.01), c: COL.aries, w: 2 }, { p: merid(g[1], -90, 90, 0.01), c: COL.star, w: 1.5 },
      { p: eqArc(0, -cur.gst, 0.30), c: COL.aries, w: 6 }, { p: eqArc(a, -sha, 0.30), c: COL.sha, w: 6 }, { p: eqArc(0, -gha, 0.62), c: COL.gha, w: 4 }, { p: merid(g[1], 0, g[0], 0.03), c: COL.dec, w: 7 }];
  });
  // Spur des Bildpunkts in den letzten Stunden
  dyn('gTrk', gG, sh === 'turn' ? S.sel + (S.t * 20 | 0) + S.st0.toFixed(2) : '', () => { const h = clamp(S.t - S.st0, 0, 23.93), g = cur.gp; return h < 0.02 ? [] : [{ p: Array.from({ length: 121 }, (_, i) => ballOf([g[0], g[1] + 15.041 * h * (1 - i / 120)], 0.02)), c: COL.star, w: 4 }]; });
  // Polhöhe: Achse, Sehstrahl parallel dazu, Horizont, Breite im Erdmittelpunkt
  dyn('gPol', gG, sh === 'pole' ? '' + ll : '', () => {
    const f = frameOf(ll), p = ballOf(ll, 0), y = V(0, 1, 0), la = ll[0], arcAt = (c, r, a, b, u, v) => Array.from({ length: 33 }, (_, i) => { const w = lerp(a, b, i / 32); return c.clone().addScaledVector(u, r * cosD(w)).addScaledVector(v, r * sinD(w)); }), e = V(cosD(ll[1]), 0, -sinD(ll[1])), O = V(0, 0, 0);
    return [{ p: [V(0, -8.2, 0), V(0, 10.6, 0)], c: '#ffffff', w: 2 }, { p: eqArc(0, 360, 0.01), c: '#8fa3c0', w: 1.5 }, { p: [O, e.clone().multiplyScalar(RE)], c: '#8fa3c0', w: 2 }, { p: [O, p.clone().multiplyScalar(1.32)], c: COL.zen, w: 2 }, { p: [p, p.clone().addScaledVector(y, 4.2)], c: COL.star, w: 3.5 }, { p: [p.clone().addScaledVector(f.n, -2.6), p.clone().addScaledVector(f.n, 3.8)], c: '#5ad1ff', w: 3 },
      { p: arcAt(O, 2.4, 0, la, e, y), c: COL.me, w: 6 }, { p: arcAt(p, 1.9, 0, la, f.n, f.up), c: COL.me, w: 6 }];
  }, { over: true });
  updFlight(F);
}
/* ---------- Flug: geplante Strecke, wahrer Weg, gekoppelter Ort mit Kreis der Unsicherheit ---------- */
const flG = new T.Group(); scene.add(flG); const estDot = mkDot(flG, COL.dr, 17), trueDot = mkDot(flG, '#ffffff', 17), fxDots = [...Array(9)].map(() => mkDot(flG, COL.fix, 11)), plane = new T.Group(); flG.add(plane);
dyn('fRoute', flG, 'r', () => [{ p: arcG(FLT.A.ll, FLT.B.ll, 0.012, 90), c: '#8fa3c0', w: 2, dash: 0.09 }]);
function updFlight(on) {
  flG.visible = on; if (!on) return; const r = run(), f = cur.fl, k = (S.fixes ? 'f' : 'd') + (S.fh * 30 | 0), upto = r.R.slice(0, Math.max(2, Math.round(S.fh * 60) + 1)).filter((_, i, A) => i % 6 === 0 || i === A.length - 1);
  dyn('fTrue', flG, k, () => [{ p: upto.map(q => ballOf(q.P, 0.016)), c: '#ffffff', w: 3 }]); dyn('fEst', flG, k, () => { const L = [[]]; upto.forEach((q, i) => { if (i && distNM(q.E, upto[i - 1].E) > 60 || i && r.F.some(x => x.h > upto[i - 1].h && x.h <= q.h)) L.push([]); L[L.length - 1].push(ballOf(q.E, 0.014)); }); return L.filter(l => l.length > 1).map(p => ({ p, c: COL.dr, w: 3 })); });
  dyn('fCirc', flG, k, () => [{ p: circle(f.E, f.r, 60).map(q => ballOf(q, 0.015)), c: COL.dr, w: 2.5 }]); estDot.position.copy(ballOf(f.E, 0.02)); trueDot.position.copy(ballOf(f.P, 0.02)); trueDot.visible = false;
  fxDots.forEach((d, i) => { const x = r.F[i]; d.visible = !!x && x.h <= S.fh; if (d.visible) d.position.copy(ballOf(x.ll, 0.018)); });
  const C = c130(); if (C.at !== plane) { plane.add(C.ROOT); C.at = plane; C.ROOT.position.set(-NXC + 14.9, -3.2, 0); C.ROOT.rotation.set(0, 0, 0); C.clip(null); }
  const F = frameOf(f.P), p = ballOf(f.P), fw = F.n.clone().multiplyScalar(cosD(f.hd)).addScaledVector(F.e, sinD(f.hd)), rt = V(0, 0, 0).crossVectors(fw, F.up).normalize(), Lp = clamp(camera.position.distanceTo(p) * 0.05, 0.05, 0.5); plane.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(fw, F.up, rt)); plane.position.copy(p).addScaledVector(F.up, Lp * 0.35 + 0.02); plane.scale.setScalar(Lp / 29.8); C.spin(S.play ? performance.now() / 90 : 0.3);
}
/* ---------- Schilder ---------- */
const onG = (...k) => S.mode !== 'flight' && k.includes(S.show), gpT = g => `${latT(g[0])} ${lonT(g[1])}`;
[0, 1, 2].forEach(i => mkLabel('', 'tag', () => gpGlow[i].position, { pr: 1 + i, c: STC[i], free: true, id: 'gs' + i, show: () => S.mode !== 'flight' && S.show !== 'pole' && (S.show === 'sun' ? i === 0 : !!gStars()[i]) }));
[0, 1, 2].forEach(i => mkLabel('', 'note', () => gpDots[i].position, { pr: 4 + i, c: STC[i], id: 'gp' + i, show: () => onG('gp', 'turn', 'zd', 'circ1', 'sun') && i === 0 }));
mkLabel('You<small>31° N 142° W</small>', 'tag', () => meDot.position, { pr: 0, c: COL.me, id: 'me', show: () => meDot.visible });
mkLabel('Zenith distance', 'note', () => ballOf(slerp(cur.ll, cur.gp, 0.5), 0.03), { pr: 2, c: '#ffffff', id: 'zd', show: () => onG('zd', 'circ1') });
const eqP = (l, h) => ballOf([0, l], h);
mkLabel('GHA Aries', 'note', () => eqP(-cur.gst * 0.5, 0.3), { pr: 2, c: COL.aries, id: 'ga', show: () => onG('addr') }); mkLabel('SHA', 'note', () => eqP(-cur.gst - shaOf(starOf(S.sel)[0]) * 0.5, 0.3), { pr: 2, c: COL.sha, id: 'gsha', show: () => onG('addr') });
mkLabel('GHA star', 'note', () => eqP(-ghaOf(starOf(S.sel)[0], S.t) * 0.22, 0.62), { pr: 3, c: COL.gha, id: 'ggha', show: () => onG('addr') }); mkLabel('Declination', 'note', () => ballOf([cur.gp[0] * 0.5, cur.gp[1]], 0.03), { pr: 3, c: COL.dec, id: 'gdec', show: () => onG('addr') });
mkLabel('Greenwich', 'tag', () => ballOf([52, 0], 0.02), { pr: 6, c: '#ffffff', show: () => onG('addr') }); mkLabel('Aries', 'tag', () => ballOf([40, -cur.gst], 0.02), { pr: 6, c: COL.aries, show: () => onG('addr') });
mkLabel('Towards Polaris', 'tag', () => ballOf(cur.ll, 0).add(V(0, 4.2, 0)), { pr: 1, c: COL.star, free: true, show: () => onG('pole') }); mkLabel('Horizon', 'tag', () => ballOf(cur.ll, 0).addScaledVector(frameOf(cur.ll).n, 3.8), { pr: 4, c: '#5ad1ff', free: true, show: () => onG('pole') });
mkLabel('Latitude', 'note', () => { const a = cur.ll[0] / 2, e = V(cosD(cur.ll[1]), 0, -sinD(cur.ll[1])); return e.multiplyScalar(2.6 * cosD(a)).add(V(0, 2.6 * sinD(a), 0)); }, { pr: 2, c: COL.me, id: 'plat', free: true, show: () => onG('pole') });
mkLabel('Altitude', 'note', () => { const f = frameOf(cur.ll), a = cur.ll[0] / 2; return ballOf(cur.ll, 0).addScaledVector(f.n, 2.1 * cosD(a)).addScaledVector(f.up, 2.1 * sinD(a)); }, { pr: 2, c: COL.me, id: 'palt', free: true, show: () => onG('pole') });
mkLabel('Possible fix', 'tag', () => fixDot.position, { pr: 1, c: COL.fix, id: 'alt', show: () => fixDot.visible });
const fOn = () => S.mode === 'flight';
mkLabel('True position', 'note', () => plane.position, { pr: 1, c: '#ffffff', show: fOn }); mkLabel('Navigator’s position', 'note lf', () => estDot.position, { pr: 2, c: COL.dr, id: 'est', show: () => fOn() && cur.fl.off > 6 });
mkLabel('California', 'tag', () => ballOf(FLT.A.ll, 0.02), { pr: 4, c: '#8fa3c0', show: fOn }); mkLabel('Honolulu', 'tag', () => ballOf(FLT.B.ll, 0.02), { pr: 3, c: '#8fa3c0', show: fOn });
const LID = {}; LB.forEach(l => { if (l.id) LID[l.id] = l; });
function globeLabels() {
  const L = S.show === 'sun' ? ['Sun'] : gStars(); L.forEach((n, i) => { const g = gpNow(n), c = n === 'Sun' ? COL.star : stC(n), a = altAz(cur.ll, g); setLabel(LID['gs' + i], n + (isC() ? `<small>altitude ${dmT(a.h)}</small>` : ''), c); setLabel(LID['gp' + i], (n === 'Sun' ? 'Point under the Sun' : 'Ground position') + `<small>${gpT(g)}</small>`, c); });
  setLabel(LID.me, `You<small>${gpT(cur.ll)}</small>`); setLabel(LID.zd, `Zenith distance ${dmT(90 - cur.h)}<small>= ${nmT((90 - cur.h) * 60)} on the ground</small>`);
  const s = starOf(S.sel); setLabel(LID.ga, `GHA Aries<small>${dmT(cur.gst)}</small>`); setLabel(LID.gsha, `SHA<small>${dmT(shaOf(s[0]))}, never changes</small>`); setLabel(LID.ggha, `GHA ${S.sel}<small>${dmT(ghaOf(s[0], S.t))}</small>`); setLabel(LID.gdec, `Declination<small>${latT(s[1])}</small>`);
  setLabel(LID.plat, `Latitude ${dmT(cur.ll[0])}`); setLabel(LID.palt, `Altitude of the pole ${dmT(cur.ll[0])}`); if (fOn()) setLabel(LID.est, `Navigator’s position<small>${nmT(cur.fl.off)} off</small>`);
}
// Zwei Kreise schneiden sich zweimal: der zweite Schnittpunkt
function otherCut() {
  const L = SETS[S.st].slice(0, 2).map(n => V(...vOf(gpNow(n)))), n = V(0, 0, 0).crossVectors(L[0], L[1]).normalize(), p = V(...vOf(cur.ll)); return llOf(p.addScaledVector(n, -2 * p.dot(n)).toArray());
}
function updCut() { fixDot.visible = S.mode !== 'flight' && S.show === 'circ2'; if (fixDot.visible) { const o = otherCut(); fixDot.position.copy(ballOf(o, 0.03)); fixDot.material.color.set('#ff6b6b'); setLabel(LID.alt, `Other crossing<small>${nmT(distNM(o, cur.ll))} away</small>`, '#ff6b6b'); } }
