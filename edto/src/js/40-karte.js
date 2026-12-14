// Karte auf dem Globus: Gradnetz, Flughäfen mit Kreisen (60 min und genehmigte Zeit), Strecke mit Farben nach dem EDTO-Bereich,
// Einstieg und Ausstieg, ETP und PNR mit Linien zu den Flughäfen, Umleitungen im Höhenprofil, Wind als ziehende Striche.

/* ---------- Höhe auf der Strecke ---------- */
// Steigflug bis 160 NM, Sinkflug ab 130 NM vor New York (Höhe in ft)
const altRoute = s => AC.flCr * 100 * Math.min(smooth(s, 0, 160), 1 - smooth(s, ROUTE.D - 130, ROUTE.D));
// Höhe auf einer Umleitung: von ft0 auf die Höhe des Falls (über d1 NM), am Ende Sinkflug (die letzten 90 NM)
function divAlt(sc, d, D, ft0) { const c = AC.SC[sc], f1 = c.fl * 100, a = lerp(ft0, f1, smooth(d, 0, c.desc)); return a * (1 - smooth(d, D - 90, D)); }

/* ---------- Gradnetz ---------- */
const grat = tubes(1, { depthTest: true });
(() => {
  const L = [];
  for (let la = 20; la <= 80; la += 10) { const p = []; for (let lo = -110; lo <= 40; lo += 2) p.push(posOf([la, lo], 0)); L.push({ p, c: '#ffffff', a: 0.14 }); }
  for (let lo = -100; lo <= 30; lo += 10) { const p = []; for (let la = 10; la <= 84; la += 2) p.push(posOf([la, lo], 0)); L.push({ p, c: '#ffffff', a: 0.14 }); }
  setTubes(grat, L);
})();
const gratLbl = [];
for (const lo of [-60, -40, -20, 0]) gratLbl.push(mkLabel(Math.abs(lo) + '°' + (lo < 0 ? 'W' : lo > 0 ? 'E' : ''), 'grid', () => posOf([30, lo], 0), { pr: 9, show: () => S.view === 'all' || S.view === 'above' }));
for (const la of [40, 50, 60]) gratLbl.push(mkLabel(la + '°N', 'grid', () => posOf([la, -12], 0), { pr: 9, show: () => S.view === 'all' || S.view === 'above' }));

/* ---------- Flughäfen ---------- */
const apDots = (() => {
  const g = new T.BufferGeometry(), n = APS.length;
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
  APS.forEach((a, i) => { const p = posOf(a.ll, 0).multiplyScalar(1.0012); g.attributes.position.setXYZ(i, p.x, p.y, p.z); a.p = p; });
  const m = new T.Points(g, dotMat(13)); m.renderOrder = 8; m.frustumCulled = false; scene.add(m); return m;
})();
APS.forEach(a => {
  a.lbl = mkLabel('', 'ap', () => a.p, { pr: a.role === 'dep' || a.role === 'dest' ? 1 : a.role === 'ocean' ? 2 : 4, show: () => apShown(a), flip: true });
  // im Reiter EDTO: Schild anklicken schliesst den Flughafen oder öffnet ihn wieder
  a.lbl.d.addEventListener('click', e => { if (!a.lbl.d.classList.contains('click')) return; e.stopPropagation(); act((isOk(a.id) ? 'close:' : 'open:') + a.id); });
});
const isOk = id => S.ok.has(id);
function apShown(a) {
  if (S.mode === 'edto') return true;
  if (S.mode === 'pnr') return a.role === 'dep' || a.role === 'dest';
  if (S.mode === 'etp') { const [A, B] = S.pair.split('-'); return a.id === A || a.id === B || a.role === 'dep' || a.role === 'dest'; }
  if (S.mode === 'fuel') return a.role === 'dep' || a.role === 'dest' || C.fuel && C.fuel.pairs.some(p => p.A === a.id || p.B === a.id);
  return true;
}
function apColor(a) {
  if (!isOk(a.id)) return COL.closed;
  if (S.mode === 'etp') { const [A, B] = S.pair.split('-'); if (a.id === A) return COL.A; if (a.id === B) return COL.B; }
  if (S.mode === 'fuel' && C.fsel) { if (a.id === C.fsel.alt) return SC_COL[C.fsel.sc]; }
  return a.role === 'dep' || a.role === 'dest' ? COL.dep : a.role === 'ocean' ? COL.alt : COL.land;
}
function updAirports() {
  const col = apDots.geometry.attributes.color, pos = apDots.geometry.attributes.position, c = new T.Color();
  APS.forEach((a, i) => {
    c.set(apColor(a)); col.setXYZ(i, c.r, c.g, c.b);
    if (apShown(a)) pos.setXYZ(i, a.p.x, a.p.y, a.p.z); else pos.setXYZ(i, 0, 0, 0); // verborgen: in den Erdmittelpunkt
    const st = !isOk(a.id) ? 'Closed: weather below minima' : a.app + ' · ' + fmt(a.rwy) + ' m';
    setLabel(a.lbl, `<b>${a.id}</b> ${a.n}<small>${st}</small>`, apColor(a));
    a.lbl.d.classList.toggle('off', !isOk(a.id));
    const cl = S.mode === 'edto' && a.role !== 'dep' && a.role !== 'dest'; a.lbl.d.classList.toggle('click', cl);
    a.lbl.d.title = cl ? (isOk(a.id) ? 'Click to close ' : 'Click to reopen ') + a.n : '';
  });
  col.needsUpdate = true; pos.needsUpdate = true;
}

/* ---------- Kreise um die Flughäfen ---------- */
// Einzelne Kreise je Flughafen (dünn), dazu die Fläche aller Kreise zusammen als Schale über der Erde (Shader):
// grün innerhalb 60 min, blau innerhalb der genehmigten Zeit, rot ausserhalb (nur im Band um die Strecke), mit scharfen Umrissen.
const ringT = tubes(1.4), ruleT = tubes(1.6);
const COV = (() => {
  const N = APS.length, A = posOf(ROUTE.a, 0).normalize(), B = posOf(ROUTE.b, 0).normalize();
  const U = { uAp: { value: APS.map(a => posOf(a.ll, 0).normalize()) }, uOn: { value: new Array(N).fill(1) }, uThr: { value: 410 }, uRule: { value: 820 }, uLim: { value: 820 },
    uShow: { value: V(1, 1, 1) }, uPole: { value: V(0, 0, 0).crossVectors(A, B).normalize() }, uA: { value: A }, uB: { value: B }, uOp: { value: 1 } };
  const m = new T.Mesh(new T.SphereGeometry(RE * 1.0027, 192, 128), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, extensions: { derivatives: true },
    vertexShader: 'varying vec3 vN; void main(){ vN = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `#define N ${N}
      uniform vec3 uAp[N]; uniform float uOn[N]; uniform float uThr, uRule, uLim, uOp; uniform vec3 uShow, uPole, uA, uB; varying vec3 vN;
      const float RNM = 3440.065;
      void main(){
        vec3 n = normalize(vN); float d = 1e5;
        for (int i = 0; i < N; i++) { if (uOn[i] > 0.5) d = min(d, acos(clamp(dot(n, uAp[i]), -1.0, 1.0)) * RNM); }
        float xt = abs(asin(clamp(dot(n, uPole), -1.0, 1.0))) * RNM;
        float along = step(0.0, dot(cross(uA, n), uPole)) * step(0.0, dot(cross(n, uB), uPole));
        float band = along * (1.0 - smoothstep(180.0, 420.0, xt));
        float w = max(fwidth(d), 0.01);
        vec4 c = vec4(0.0);
        if (d < uThr && uShow.x > 0.5) c = vec4(0.27, 0.89, 0.60, 0.16);
        else if (d < uRule && uShow.y > 0.5) c = vec4(0.36, 0.62, 1.0, 0.17);
        if (d > uLim) c = vec4(1.0, 0.27, 0.33, 0.34 * band * uShow.z);
        float l60 = (1.0 - smoothstep(0.6 * w, 1.9 * w, abs(d - uThr))) * uShow.x;
        float lR = (1.0 - smoothstep(0.7 * w, 2.2 * w, abs(d - uRule))) * uShow.y;
        c = mix(c, vec4(0.30, 0.92, 0.62, 0.95), l60);
        c = mix(c, vec4(0.50, 0.74, 1.0, 1.0), lR);
        gl_FragColor = vec4(c.rgb, c.a * uOp);
      }` }));
  m.renderOrder = 3; scene.add(m);
  return { m, U };
})();
function buildRings() {
  const L = [], LR = [], on = S.mode === 'edto', rule = S.cRule && S.appr > 60;
  COV.m.visible = on;
  if (on && C.cov) {
    const U = COV.U; APS.forEach((a, i) => { U.uOn.value[i] = isOk(a.id) ? 1 : 0; });
    U.uThr.value = C.cov.thr; U.uRule.value = C.cov.rule; U.uLim.value = S.appr > 60 ? C.cov.rule : C.cov.thr;
    U.uShow.value.set(S.c60 ? 1 : 0, rule ? 1 : 0, 1);
    for (const a of APS) {
      if (!isOk(a.id)) continue;
      if (S.c60) L.push({ p: ringPts(a.ll, C.cov.thr, 0), c: '#46e39a', a: 0.45, dash: 0.06, closed: true });
      if (rule) LR.push({ p: ringPts(a.ll, C.cov.rule, 0), c: '#8fbfff', a: 0.4, dash: 0.1, closed: true });
    }
  }
  setTubes(ringT, L); setTubes(ruleT, LR);
}

/* ---------- Strecke ---------- */
const routeT = tubes(3.2), trackT = tubes(1.4), markT = tubes(2.2), legT = tubes(2.4), curtainG = new T.Group(); scene.add(curtainG);
const routePt = s => posOf(routeAt(s), altRoute(s));
// Teil der Strecke von s0 bis s1 als Punkte in der Flughöhe
function routePts(s0, s1) { const out = [], n = Math.max(2, Math.ceil((s1 - s0) / 12)); for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n); out.push(routePt(s)); } return out; }
// senkrechte Marke vom Boden bis zur Flughöhe
const pin = (ll, ft, c) => ({ p: [posOf(ll, 0), posOf(ll, ft * 1.12 + 3000)], c, a: 0.95 });
// Vorhang unter einer Linie bis zum Boden (zeigt die Höhe)
const curtainMat = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide });
function curtain(pts, c, a) {
  const pos = [], idx = [];
  pts.forEach((p, i) => { const g = p.clone().setLength(RE * 1.0004); pos.push(p.x, p.y, p.z, g.x, g.y, g.z); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, curtainMat.clone()); m.material.color.set(c); m.material.opacity = a || 0.12; m.renderOrder = 4; curtainG.add(m);
}
// Umleitung von ll (Höhe ft0) zum Flughafen id im Fall sc: Punkte mit Höhenprofil
function divPts(ll, id, sc, ft0) { const D = distNM(ll, AP[id].ll); return gcPts(ll, AP[id].ll, u => divAlt(sc, u * D, D, ft0), Math.max(24, Math.ceil(D / 15))); }

// Beschriftungen von Punkten auf der Strecke
const LBM = {
  entry: mkLabel('', 'tag', () => C.cov && C.cov.sEntry !== null ? routePt(C.cov.sEntry) : null, { pr: 2, c: COL.entry, show: () => S.mode === 'edto' && C.cov.edto }),
  exit: mkLabel('', 'tag', () => C.cov && C.cov.sExit !== null ? routePt(C.cov.sExit) : null, { pr: 2, c: COL.entry, show: () => S.mode === 'edto' && C.cov.edto }),
  max: mkLabel('', 'note', () => C.cov ? posOf(slerpLL(routeAt(C.cov.max.s), AP[C.cov.max.id].ll, 0.5), 0) : null, { pr: 3, c: '#ffffff', show: () => S.mode === 'edto' && !!C.cov.max.id }),
  etp: mkLabel('', 'flag', () => C.etp ? posOf(C.etp.ll, altRoute(C.etp.s) * 1.12 + 3000) : null, { pr: 1, c: COL.etp, show: () => S.mode === 'etp' && !!C.etp }),
  legA: mkLabel('', 'note', () => C.etp ? posOf(slerpLL(C.etp.ll, AP[C.etp.A].ll, 0.5), 0) : null, { pr: 3, c: COL.A, show: () => S.mode === 'etp' && !!C.etp }),
  legB: mkLabel('', 'note', () => C.etp ? posOf(slerpLL(C.etp.ll, AP[C.etp.B].ll, 0.5), 0) : null, { pr: 3, c: COL.B, show: () => S.mode === 'etp' && !!C.etp }),
  pnr: mkLabel('', 'flag', () => C.pnr ? posOf(C.pnr.ll, altRoute(C.pnr.s) * 1.12 + 3000) : null, { pr: 1, c: COL.pnr, show: () => S.mode === 'pnr' && !!C.pnr }),
  fetp: mkLabel('', 'flag', () => C.fsel ? posOf(C.fsel.e.ll, altRoute(C.fsel.e.s) * 1.12 + 3000) : null, { pr: 1, c: COL.etp, show: () => S.mode === 'fuel' && !!C.fsel }),
  fdiv: mkLabel('', 'note', () => C.fsel ? posOf(slerpLL(C.fsel.e.ll, AP[C.fsel.alt].ll, 0.55), 0) : null, { pr: 3, c: '#ffffff', show: () => S.mode === 'fuel' && !!C.fsel }),
};
const fEtpLbl = []; // weitere ETPs im Teil Fuel
for (let k = 0; k < 4; k++) fEtpLbl.push(mkLabel('', 'tag', () => C.fuel && C.fuel.pairs[k] && C.fuel.pairs[k].worst ? posOf(C.fuel.pairs[k].worst.e.ll, altRoute(C.fuel.pairs[k].worst.e.s) * 1.12 + 3000) : null, { pr: 4, c: COL.etp, show: () => S.mode === 'fuel' && C.fuel && C.fuel.pairs[k] && C.fuel.pairs[k].worst && C.fsel && C.fsel.k !== k }));

function buildRoute() {
  curtainG.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); curtainG.clear();
  const R = [], M = [], G = [], D = ROUTE.D;
  // Bodenspur, fein
  const tr = []; for (let i = 0; i <= 200; i++) tr.push(posOf(routeAt(D * i / 200), 0).multiplyScalar(1.0006));
  setTubes(trackT, [{ p: tr, c: '#ffffff', a: 0.35, dash: 0.05 }]);
  if (S.mode === 'edto') {
    const c = C.cov, cuts = [0, D];
    if (c.edto) cuts.push(c.sEntry, c.sExit); c.gaps.forEach(g => cuts.push(g.s0, g.s1));
    const xs = [...new Set(cuts.map(x => Math.round(x * 10) / 10))].sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i++) {
      const s0 = xs[i], s1 = xs[i + 1], m = (s0 + s1) / 2; if (s1 - s0 < 0.5) continue;
      const inGap = c.gaps.some(g => m >= g.s0 - 1 && m <= g.s1 + 1), inE = c.edto && m > c.sEntry && m < c.sExit;
      R.push({ p: routePts(s0, s1), c: inGap ? COL.gap : inE ? COL.edto : COL.thr });
    }
    if (c.edto) { M.push(pin(routeAt(c.sEntry), altRoute(c.sEntry), COL.entry), pin(routeAt(c.sExit), altRoute(c.sExit), COL.entry)); }
    if (c.max.id) G.push({ p: gcPts(routeAt(c.max.s), AP[c.max.id].ll, 0, 40).map(p => p.multiplyScalar(1.0008)), c: c.ok ? '#ffffff' : COL.gap, a: 0.9, dash: 0.06 });
    curtain(routePts(0, D), '#ffffff', 0.06);
  } else if (S.mode === 'etp' && C.etp) {
    const e = C.etp;
    R.push({ p: routePts(0, e.s), c: '#ffffff' }, { p: routePts(e.s, D), c: '#ffffff', a: 0.55 });
    M.push(pin(e.ll, altRoute(e.s), COL.etp));
    const ft0 = altRoute(e.s);
    for (const [id, c] of [[e.A, COL.A], [e.B, COL.B]]) {
      const pts = (e.A === 'LSZH' && id === 'LSZH') ? routePts(0, e.s).reverse() : (e.B === 'KJFK' && id === 'KJFK') ? routePts(e.s, D) : divPts(e.ll, id, S.sc, ft0);
      G.push({ p: pts, c, a: 0.95, dash: 0.07 }); if (S.sc !== 'normal') curtain(pts, c, 0.14);
    }
  } else if (S.mode === 'pnr' && C.pnr) {
    const p = C.pnr;
    R.push({ p: routePts(0, p.s), c: COL.thr }, { p: routePts(p.s, D), c: COL.gap, a: 0.85 });
    M.push(pin(p.ll, altRoute(p.s), COL.pnr));
    G.push({ p: routePts(0, p.s).reverse().map(q => q.clone().multiplyScalar(1 - 0.0035)), c: COL.pnr, a: 0.9, dash: 0.07 });
  } else if (S.mode === 'fuel' && C.fuel) {
    R.push({ p: routePts(0, D), c: '#ffffff', a: 0.8 });
    C.fuel.pairs.forEach((pr, k) => { if (pr.worst) M.push(pin(pr.worst.e.ll, altRoute(pr.worst.e.s), k === (C.fsel && C.fsel.k) ? COL.etp : '#c9a2d8')); });
    if (C.fsel) { const f = C.fsel, pts = divPts(f.e.ll, f.alt, f.sc, altRoute(f.e.s)); G.push({ p: pts, c: SC_COL[f.sc], a: 1 }); curtain(pts, SC_COL[f.sc], 0.2);
      const other = f.alt === f.A ? f.B : f.A; G.push({ p: divPts(f.e.ll, other, f.sc, altRoute(f.e.s)), c: SC_COL[f.sc], a: 0.45, dash: 0.07 }); }
  }
  setTubes(routeT, R); setTubes(markT, M); setTubes(legT, G);
}

/* ---------- Wind: ziehende Striche über dem Atlantik ---------- */
const WIND = (() => {
  const n = 520, pos = new Float32Array(n * 6), col = new Float32Array(n * 8), P = [];
  for (let i = 0; i < n; i++) P.push({ la: 24 + rnd() * 48, lo: -82 + rnd() * 106, age: rnd() * 3, life: 2 + rnd() * 2.5 });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 4));
  const m = new T.LineSegments(g, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 6; scene.add(m);
  const a = V(0, 0, 0), b = V(0, 0, 0);
  function step(dt) {
    m.visible = S.flow && S.ws > 0 && S.mode !== 'edto'; if (!m.visible) return; // EDTO-Kreise gelten bei Windstille
    const dir = (S.wd + 180) * DEG, sp = S.ws / 60 * 0.9; // Grad pro Sekunde (Bild), nicht massstäblich
    for (let i = 0; i < n; i++) {
      const q = P[i]; q.age += dt;
      if (q.age > q.life) { q.la = 24 + rnd() * 48; q.lo = -82 + rnd() * 106; q.age = 0; q.life = 2 + rnd() * 2.5; }
      const cl = Math.cos(q.la * DEG); q.la += Math.cos(dir) * sp * dt; q.lo += Math.sin(dir) * sp * dt / Math.max(0.2, cl);
      const k = 0.8 * sp; posOf([q.la, q.lo], 34000, a); posOf([q.la - Math.cos(dir) * k, q.lo - Math.sin(dir) * k / Math.max(0.2, cl)], 34000, b);
      pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
      const f = Math.sin(Math.PI * clamp(q.age / q.life, 0, 1)) * 0.55;
      col.set([0.85, 0.93, 1, f, 0.85, 0.93, 1, 0], i * 8);
    }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
  }
  return { m, step };
})();
