// Teil «Jet lag»: der Flug über die Zeitzonen auf dem Globus. Sonne nach der Weltzeit (Tag und Nacht wandern mit),
// Zeitzonen als Streifen (die überflogenen gelb), die Strecke auf dem Grosskreis, die 787-9 darauf, Uhren an Abflug- und Zielort
// und über dem Flugzeug: Ortszeit (blau) gegen die innere Uhr (orange), die noch auf Heimatzeit läuft.
const SPH = 3;        // Bildsekunden pro Flugstunde
const ACS = 0.0021;   // Massstab des Flugzeugs auf dem Globus (rund 2000-fach, sonst unsichtbar)
const plane = JET.root; plane.scale.setScalar(ACS); scene.add(plane);

/* ---------- Ring um das Flugzeug: in den fernen Ansichten sonst kaum zu finden ---------- */
const haloTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,0.5)'); r.addColorStop(0.2, 'rgba(175,212,255,0.28)'); r.addColorStop(0.55, 'rgba(110,170,255,0.08)'); r.addColorStop(1, 'rgba(110,170,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3.5; g.beginPath(); g.arc(64, 64, 38, 0, Math.PI * 2); g.stroke();
  return new T.CanvasTexture(c);
})();
const acHalo = new T.Sprite(new T.SpriteMaterial({ map: haloTex, color: '#ffffff', transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: false })); acHalo.renderOrder = 9; scene.add(acHalo);
function updHalo(t) {
  const k = smooth(camera.position.distanceTo(plane.position), 0.8, 2.0);
  acHalo.visible = S.mode === 'jet' && plane.visible && k > 0.01 && !behindEarth(plane.position); if (!acHalo.visible) return;
  acHalo.position.copy(plane.position); acHalo.material.opacity = k; const sc = 0.042 * (1 + 0.07 * Math.sin(t * 3)); acHalo.scale.set(sc, sc, 1);
}

/* ---------- Strecke und Zeitleiste ---------- */
// Höhenprofil: Steigflug 25 min, Reiseflug FL 390, Sinkflug 30 min
function ftAt(h, block) { const up = 25 / 60, dn = 30 / 60; return h < up ? 39000 * smooth(h, 0, up) : h > block - dn ? 39000 * (1 - smooth(h, block - dn, block)) : 39000; }
let TL = { T: 0 };
const routeT = tubes(3.4), routeDoneT = tubes(4.6), trailT = tubes(3.0);
function buildRoute() {
  const fx = C.fx, A = fx.A.ll, B = fx.B.ll, n = 160, pts = [];
  for (let i = 0; i <= n; i++) pts.push(posOf(slerpLL(A, B, i / n), ftAt(i / n * fx.F.block, fx.F.block)));
  ROUTE.pts = pts; ROUTE.D = distNM(A, B);
  setTubes(routeT, [{ p: pts, c: COL.route, a: 0.45, dash: 0.05 }]);
  TL = { T: fx.F.block * SPH };
  // Zeitzonen: von der Zone des Abflugorts bis zu der des Ziels (nominal, 15° je Zone)
  const zA = Math.floor((A[1] + 7.5) / 15), zB = Math.floor((B[1] + 7.5) / 15);
  earthU.uZA.value = zA; earthU.uZB.value = zB;
  buildZoneLabels(zA, zB);
}
const ROUTE = { pts: [], D: 0 };
let curSt = null;
const _f = V(0, 0, 0), _u = V(0, 0, 0), _r = V(0, 0, 0), _m = new T.Matrix4();
function placeFlight() {
  const fx = C.fx, h = S.t / SPH, u = clamp(h / fx.F.block, 0, 1);
  const ll = slerpLL(fx.A.ll, fx.B.ll, u), ll2 = slerpLL(fx.A.ll, fx.B.ll, Math.min(1, u + 0.002));
  const tr = u < 0.999 ? courseOf(ll, ll2) : courseOf(slerpLL(fx.A.ll, fx.B.ll, 0.998), fx.B.ll);
  curSt = { ll, tr, ft: ftAt(h, fx.F.block), h, u };
  plane.visible = S.mode === 'jet';
  posOf(ll, curSt.ft, plane.position); _u.copy(plane.position).normalize(); plane.position.addScaledVector(_u, 0.014);
  _f.copy(dirOf(ll, tr)); _r.crossVectors(_f, _u).normalize(); const up = V(0, 0, 0).crossVectors(_r, _f);
  _m.makeBasis(_f, up, _r); plane.quaternion.setFromRotationMatrix(_m);
  // geflogener Teil der Strecke hell
  const k = Math.max(1, Math.round(u * (ROUTE.pts.length - 1)));
  setTubes(routeDoneT, [{ p: ROUTE.pts.slice(0, k + 1), c: COL.zone, a: 0.95 }]);
  setSun(fx.depUTC + h);
}
// Sonne zur Weltzeit (Tag im Januar)
let sunUTC = 0;
function setSun(utc) {
  sunUTC = utc; const v = sunVec(utc, 15);
  sunDir.set(v[0], v[1], v[2]).normalize(); sunL.position.copy(sunDir).multiplyScalar(50); dirty = true;
}
/* ---------- Kondensstreifen ---------- */
const TR = []; let trailH = -1;
function updTrails() {
  const h = S.t / SPH;
  if (Math.abs(h - trailH) > 0.3 || h < trailH) TR.length = 0;
  trailH = h;
  if (S.mode === 'jet' && curSt && curSt.ft > 27000) { const p = V(-JET.L * 0.45, 0.4, 0).applyMatrix4(plane.matrixWorld); if (!TR.length || TR[TR.length - 1].distanceTo(p) > 0.004) TR.push(p); if (TR.length > 90) TR.shift(); }
  else TR.length = 0;
  setTubes(trailT, TR.length > 1 ? [{ p: TR.slice().reverse(), c: '#ffffff', a: 0.8, fade: 1.2 }] : []);
}

/* ---------- Uhren als Schilder ---------- */
// Kleines 24-Stunden-Zifferblatt: 00 unten, 12 oben (wie der Sonnenstand); Zeiger blau = Ortszeit, orange = innere Uhr
function clockSvg(local, body) {
  const hand = (h, c, r, w) => { const a = (wrap24(h) / 24) * TAU + Math.PI; const x = 20 + Math.sin(a) * r, y = 20 - Math.cos(a) * r; return `<line x1="20" y1="20" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  // Nachtsektor 18–06 Uhr dunkel (untere Hälfte), WOCL 02–06 rot
  const arc = (h0, h1, r, c, w) => { const p = h => { const a = (h / 24) * TAU + Math.PI; return [20 + Math.sin(a) * r, 20 - Math.cos(a) * r]; }; const [x0, y0] = p(h0), [x1, y1] = p(h1); return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${h1 - h0 > 12 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${c}" stroke-width="${w}"/>`; };
  return `<svg class="clk" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#0b1630" stroke="rgba(255,255,255,.35)"/>${arc(18, 30, 15.5, 'rgba(120,140,200,.35)', 3)}${arc(2, 6, 15.5, '#ff5a6a', 3)}${arc(6, 18, 15.5, 'rgba(255,214,90,.35)', 3)}${body != null ? hand(body, COL.body, 11, 3) : ''}${hand(local, COL.local, 14, 2.4)}<circle cx="20" cy="20" r="2.2" fill="#fff"/></svg>`;
}
const placeLbl = {}, zoneLbls = [];
for (const k in PLACES) placeLbl[k] = mkLabel('', 'ap clkl', () => posOf(PLACES[k].ll, 0), { pr: 1, c: COL.local, flip: true, show: () => S.mode === 'jet' && (C.fx.F.from === k || C.fx.F.to === k) });
const acLbl = mkLabel('', 'ac clkl', () => plane.visible ? plane.position.clone().addScaledVector(plane.position.clone().normalize(), 0.03) : null, { pr: 0, show: () => S.mode === 'jet' });
function buildZoneLabels(zA, zB) {
  zoneLbls.forEach(l => { l.d.remove(); LB.splice(LB.indexOf(l), 1); }); zoneLbls.length = 0;
  if (zA === zB) return;
  const fx = C.fx, lo = Math.min(zA, zB), hi = Math.max(zA, zB);
  for (let z = lo; z <= hi; z++) {
    // Punkt der Strecke in der Mitte dieser Zone
    let best = null; for (let i = 0; i <= 200; i++) { const ll = slerpLL(fx.A.ll, fx.B.ll, i / 200), zz = Math.floor((ll[1] + 7.5) / 15); if (zz === z) { if (!best) best = { a: i, b: i }; else best.b = i; } }
    if (!best) continue;
    const ll = slerpLL(fx.A.ll, fx.B.ll, (best.a + best.b) / 400), off = z;
    const l = mkLabel(`UTC${off > 0 ? '+' + off : off < 0 ? '−' + -off : ''}`, 'zone', () => posOf([ll[0] + (fx.A.ll[0] > 20 ? 4.5 : -4.5), ll[1]], 0), { pr: 6, c: COL.zone, show: () => S.mode === 'jet' && S.zones });
    zoneLbls.push(l);
  }
}
function updClockLabels() {
  const fx = C.fx, utc = fx.depUTC + S.t / SPH, home = fx.A;
  const land = S.t >= TL.T - 1e-6, lag = land ? lagAfter(fx, S.day) : fx.shift;
  for (const k in PLACES) {
    const P = PLACES[k], loc = utc + P.utc + (land ? S.day * 24 : 0);
    const isHome = k === fx.F.from;
    setLabel(placeLbl[k], `${clockSvg(loc, null)}<span>${P.n} ${hhmm(loc)}<small>${P.tz} · UTC${P.utc >= 0 ? '+' : '−'}${Math.abs(P.utc)}${isHome ? ' · home base' : ''}</small></span>`, isHome ? COL.home : COL.local);
  }
  // über dem Flugzeug: Ortszeit unten am Boden (nach der überflogenen Länge) und innere Uhr (Heimatzeit, nach der Ankunft angepasst)
  const zNow = land ? fx.B.utc : Math.round(curSt.ll[1] / 15), loc = utc + zNow + (land ? S.day * 24 : 0);
  const body = land ? loc - lag : utc + home.utc;
  setLabel(acLbl, `${clockSvg(loc, body)}<span>Body ${hhmm(body)}<small>Local ${hhmm(loc)}${Math.abs(wrap24(body - loc + 12) - 12) > 0.2 ? ' · ' + f1(Math.abs(wrap24(body - loc + 12) - 12)) + ' h apart' : ' · in step'}</small></span>`);
}
