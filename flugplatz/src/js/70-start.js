// Start: Bild füllen (Flugzeug, Hindernis, Flächen), Beschriftungen, Kameras, Werte oben rechts, Menüs «Obstacles» und «Runway»,
// hell/dunkel, Grösse, Bildschleife.
function advance(dt) { if (!FL || S.fl === 'none') return; if (S.t >= FL.end - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 4) { S.hold = 0; S.t = S.fl === 'app' ? 25 : 0; acUpdate(); if (S.view === 'chase' || S.view === 'pilot') go(S.view, true); } return; } S.t += dt * S.rate; acUpdate(); }

/* ---------- Beschriftungen im Bild ---------- */
const at3 = (x, m, z) => V(x / 1000, mY(m), z / 1000), notCab = () => S.view !== 'pilot', near = () => ['rwy', 'west', 'east', 'line', 'big', 'apron'].includes(S.foc), D = () => dims(S.type, S.num);
label('RWY 09', '', '#0e1b2c', () => at3(-EH, 1, 0), () => S.foc !== 'line' && S.foc !== 'big', 3); label('RWY 27', '', '#0e1b2c', () => at3(EH, 1, 0), () => S.foc !== 'line' && S.foc !== 'big', 3);
const sl1 = (k, n, small, get, pr) => { const o = label(n, '', (SURF[k] || {}).c, get, () => surfOn(k) && notCab(), pr || 2); o.smallF = small; return o; };
const pc = v => (v * 100).toFixed(1).replace('.0', '') + ' %';
const SLB = [
  sl1('app', 'Approach', () => slopeTxt(D()).split(',')[0], () => { const d = D(), s = S.foc === 'long' ? 7600 : Math.min(d.app.len * 0.8, S.foc === 'app' ? 3600 : S.foc === 'east' ? 250 : 4200); return at3(EH + 60 + s, appH(d, s), 0); }),
  sl1('tr', 'Transitional', () => pc(D().tr), () => { const d = D(), z = S.foc === 'apron' ? 0.5 : 0.8; return at3(S.foc === 'apron' ? -640 : -300, 45 * z, d.strip.half + 45 * z / d.tr); }),
  sl1('ihs', 'Inner horizontal', () => '45 m', () => at3(-EH - 400, 45, D().ihs.r * 0.62)), sl1('con', 'Conical', () => pc(0.05), () => { const d = D(), r = d.ihs.r + d.con.h * 10; return at3(-1000, 45 + d.con.h / 2, r); }),
  sl1('toc', 'Take-off climb', () => pc(D().toc.slope), () => { const d = D(), s = S.foc === 'west' ? 260 : S.foc === 'long' ? 7000 : Math.min(d.toc.len * 0.7, 3800); return at3(tocX0(cfg()) - s, s * d.toc.slope, 0); }),
  sl1('iapp', 'Inner approach', () => pc((D().ofz || { slope: 0 }).slope), () => at3(EH + 700, 13, 0)), sl1('itr', 'Inner transitional', () => pc((D().ofz || { tr: 0 }).tr), () => at3(400, 30, 60 + 90)), sl1('balk', 'Balked landing', () => pc((D().ofz || { bs: 0 }).bs), () => at3(-EH, 26, 0)),
];
const nl = (k, n, s, get) => label(n, s, SM[k].userData.c, get, () => S.neu && notCab(), 2);
nl('nhs', 'Horizontal (OES)', '90 m', () => at3(-1500, 90, 7000)); nl('napp', 'New approach (OFS)', '3.33 %', () => at3(EH + 3400, 112, 0)); nl('ntr', 'New transitional', '20 %, to 60 m', () => at3(0, 55, 350));
label('60 m', 'after 3,000 m', '#e8590c', () => at3(EH + 3060, 60, appHalf(D(), 3000)), () => surfOn('app') && S.hi === 'app' && D().app.sec.length > 2 && notCab(), 3); label('150 m', 'after 6,600 m', '#e8590c', () => at3(EH + 6660, 150, -appHalf(D(), 6600)), () => surfOn('app') && S.hi === 'app' && D().app.sec.length > 2 && notCab(), 3);
label('Chapel Hill', '92 m', '#e0364b', () => V(HILL.x, hW(HILL.x, HILL.z) + 0.02, HILL.z), () => S.pen && S.show.includes('ihs') && notCab(), 3);
const al = (n, k, get, sm) => { const o = label(n, '', '#0e1b2c', get, () => (k === 'cwy' || k === 'swy' ? S[k] > 0 : k === 'emas' ? S.emas : S.area.includes(k) && (k !== 'resa' || S.resa > 0)) && notCab(), 2); o.smallF = sm; SLB.push(o); return o; };
al('Strip', 'strip', () => (near() && S.foc !== 'rwy' ? at3(S.foc === 'east' ? EH - 60 : -EH + 60, 0, D().strip.half * 0.85) : at3(500, 0, D().strip.half * 0.9)), () => m0(D().strip.half) + ' each side'); al('Graded', 'grade', () => at3(-100, 0, D().strip.grade * 0.8), () => m0(D().strip.grade) + ' each side');
al('RESA', 'resa', () => (S.foc === 'east' || S.fl === 'under' ? at3(stripE(cfg()) + S.resa / 2, 0, -60) : at3(stripW(cfg()) - S.resa / 2, 0, -60)), () => m0(S.resa)); al('Clearway', 'cwy', () => at3(-EH - S.cwy * 0.72, 0, 45), () => m0(S.cwy)); al('Stopway', 'swy', () => at3(-EH - S.swy / 2, 0, 0), () => m0(S.swy)); al('Arresting bed', 'emas', () => at3(-EH - 105, 0, 24), () => 'EMAS');
for (const p of FLEET) label(p.n, p.span.toFixed(1) + ' m · ' + codeLetter(p.span) + (p.fold ? ' (folded ' + codeLetter(p.fold) + ')' : ''), '#ffd24a', () => at3(p.x, p.h + 3, 0), () => S.line, 1);
const obLb = label('Obstacle', '', '#e0364b', () => { const o = S.ob; return o ? V(o.x / 1000, A ? mY(A.top) + 0.004 : 0, o.z / 1000) : V(0, -99, 0); }, () => !!S.ob && notCab(), 0);

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['top', 'Map', 'Map'], ['side', 'Side', 'Side'], ['west', 'Along runway', 'Along'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['obst', 'Obstacle', 'Obst.']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches;
// Bildmitte (km), Radius (km), Überhöhung, Blickrichtung der Übersicht
const FOC = {
  bowl: { x: 0.5, z: 0.3, r: 6.2, k: 5, d: [0.34, 0.46, 0.74] }, long: { x: 0, z: 0, r: 15.5, k: 5, d: [0.12, 0.6, 0.79], sx: 1 }, app: { x: 4.6, z: 0, r: 4.0, k: 5, d: [0.5, 0.5, 0.7] }, toc: { x: -4.6, z: 0, r: 4.2, k: 5, d: [-0.5, 0.5, 0.7] },
  new: { x: 0.5, z: 0.5, r: 11.5, k: 5, d: [0.3, 0.62, 0.72] }, ofz: { x: 0.1, z: 0, r: 1.75, k: 3, d: [0.42, 0.42, 0.75] }, rwy: { x: 0, z: 0, r: 1.5, k: 1, d: [0.3, 0.62, 0.72] },
  west: { x: -1.42, z: 0, r: 0.3, k: 1, d: [0.5, 0.5, 0.7] }, east: { x: 1.55, z: 0, r: 0.33, k: 1, d: [0.45, 0.42, 0.78] }, line: { x: 0.7, z: 0, r: 0.19, k: 1, d: [0.42, 0.42, 0.75] }, big: { x: 0.64, z: 0, r: 0.17, k: 1, d: [-0.3, 0.75, 0.6] }, apron: { x: -0.25, z: -0.2, r: 0.42, k: 1, d: [-0.85, 0.22, 0.12] },
};
const exFor = v => (S.ex !== 'auto' ? S.ex : v === 'chase' || v === 'pilot' ? 1 : v === 'obst' ? 1 : FOC[S.foc].k);
const acP = () => V(S.ac.x / 1000, OWN.position.y || mY(S.ac.h), S.ac.z / 1000);
const obP = u => { const o = S.ob; return o ? V(o.x / 1000, mY(gM(o.x, o.z) + o.h * (u === undefined ? 0.55 : u)), o.z / 1000) : V(3, mY(20), 0); };
function anchor(v) { return v === 'chase' || v === 'pilot' ? acP() : v === 'obst' ? obP() : V(FOC[S.foc].x, TH_Y + (FOC[S.foc].r > 1 ? 0.03 * EX.k : 0), FOC[S.foc].z); }
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && hud.offsetParent && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth + 16 : 0; if (!hw) return c;
  const L = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize().multiplyScalar(hw / 2 * L * PX.k * 0.35); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
function camPose(id) {
  const f = Math.max(phone() ? 1.25 : 1, 1.25 / Math.max(0.5, camera.aspect)), F = FOC[S.foc], a = S.ac;
  if (id === 'chase') { const t = acP(), d = dirT(a.hdg), n = dirT(a.hdg + 90), b = 0.13 * f; return { t: t.clone().add(V(d.x * 0.04, 0.004, d.z * 0.04)), p: t.clone().add(V(-d.x * b - n.x * b * 0.42, 0.045 * f, -d.z * b - n.z * b * 0.42)) }; }
  if (id === 'pilot') { const d = dirT(a.hdg), e = V(a.x / 1000 + d.x * 0.02, mY(a.h) + 0.0062, a.z / 1000 + d.z * 0.02), g = a.h > 6 && S.fl !== 'to' ? 5 : 1; return { p: e, t: e.clone().add(V(d.x * 2, -2 * Math.tan(g * DEG), d.z * 2)) }; }
  if (id === 'obst') { const t = obP(), h = S.ob ? S.ob.h / 1000 : 0.06, L = Math.max(0.045, h * 2.9) * f; return frame({ t, p: t.clone().add(V(0.62 * L, 0.2 * L + h * 0.1, 0.78 * L)) }); }
  const t = anchor(id), r = F.r;
  if (id === 'top') return frame({ t, p: t.clone().add(V(0, r * 2.75 * f, 0.01 * r)) });
  // grosse Flächen von Norden: im Süden stehen die Berge davor
  if (id === 'side') return frame({ t, p: t.clone().add(V(0, r * (r > 1 ? 0.3 : 0.16) + 0.012, (r > 2 ? -1 : 1) * r * 2.85 * f)) });
  if (id === 'west' && S.foc === 'apron') return frame({ t: V(-0.42, TH_Y + 0.012, -0.24), p: V(-1.12, TH_Y + 0.085, -0.04) });
  if (id === 'west') { const q = r > 1 && S.foc !== 'rwy'; return frame({ t: V(q ? 0 : F.x > 0.9 ? 1.2 : -0.1, TH_Y + 0.012, -0.12), p: V(q ? -2.6 : F.x > 0.9 ? 2.2 : -1.35, TH_Y + (q ? 0.5 : 0.075), 0.02) }); }
  return frame({ t, p: t.clone().add(V(...F.d).normalize().multiplyScalar(r * 2.75 * f)) });
}
let tw = null, lastAnchor = null, lastTrk = 270, exTw = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  if (id === 'obst' && !S.ob) id = 'over'; if ((id === 'chase' || id === 'pilot') && (S.fl === 'none' || S.line)) id = 'over';
  const from = EX.k; S.view = id; EX.to = exFor(id); exSet(EX.to); acUpdate(); placeOwn(); if (S.line) buildLine(); LINE.visible = S.line; obst(); showSurf();
  const c = camPose(id); if (from !== EX.to && !instant) exSet(from);
  controls.enabled = id !== 'pilot'; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastTrk = S.ac.hdg; camera.up.set(0, 1, 0); obst();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { exSet(EX.to); obst(); placeOwn(); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); tw = null; lastAnchor = anchor(id); dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, k0: from, s: performance.now(), d: 1000 }; changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { if (S.view === 'chase' || S.view === 'pilot') { const k = EX.k; EX.k = EX.to; placeOwn(); const c = camPose(S.view); EX.k = k; tw.p1 = c.p; tw.t1 = c.t; } lastAnchor = an; lastTrk = S.ac.hdg; return; }
  if (S.view === 'pilot') { const c = camPose('pilot'); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); return; }
  if (S.view !== 'chase') { lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1) { go('chase', true); return; } camera.position.add(d); controls.target.add(d);
  const dh = (S.ac.hdg - lastTrk) * DEG; lastTrk = S.ac.hdg; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an);
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const amsl = m => fmt((m + THR_M) / 0.3048) + ' ft AMSL';
function hudHtml() {
  const a = S.ac, d = D();
  if (S.hud === 'obst' && S.ob && A) return [OBK[S.ob.k].n, row('Height', m1(S.ob.h)) + row('Top above threshold', m1(A.top), 0, 1) + row('Top', amsl(A.top), 0, 1) + (A.g ? row('Lowest surface', SURF[A.g.id].n.replace(' surface', '')) + row('Surface height', m1(A.g.h)) + row(A.pen > 0 ? 'Too high by' : 'Margin', m1(Math.abs(A.pen)), A.pen > 0 ? 'bad' : 'good') : row('Lowest surface', 'none')) + `<tr class="vd"><td colspan="2" class="${A.kind}">${A.verdict}</td></tr>`];
  if (S.hud === 'line') return ['Wingspan and code', FLEET.map(p => row(p.n, p.span.toFixed(1) + ' m · ' + codeLetter(p.span))).join('') + row('777-9, tips folded', '64.8 m · E')];
  if (S.hud === 'ac' && S.fl !== 'none') {
    let h = row('Phase', PHN[a.ph]) + row('Ground speed', Math.round(a.v / KT) + ' kt', 0, 1);
    if (S.fl === 'over') { const R = overResult(S.kt, S.emas, S.resa, cfg()), x = Math.max(0, -EH - a.x); h += row('After runway end', m0(x)) + row('Will stop at', m0(R.d), R.zone === 'beyond' ? 'bad' : 'good') + row('Strip and RESA end', m0(60 + S.resa), 0, 1); }
    else if (S.fl === 'veer') h += row('From centre line', m0(a.z)) + row('Graded to', m0(d.strip.grade), 0, 1);
    else if (S.fl === 'under') h += row('Before threshold', a.x > EH ? m0(a.x - EH) : 'passed') + row('Height', m0(a.h));
    else { h += row('Height above runway', m0(a.h)); if (a.x > EH && S.fl !== 'to') h += row('To threshold', a.x - EH > 1000 ? ((a.x - EH) / 1000).toFixed(1) + ' km' : m0(a.x - EH), 0, 1); const id = S.fl === 'to' ? 'toc' : S.fl === 'balk' ? (a.x > EH ? 'iapp' : 'balk') : 'app', L = olsAt(a.x, a.z, cfg(), true).find(q => q.id === id); if (L && a.h > 0.5) h += row('Above the surface', m0(a.h - L.h), 'good'); }
    return ['A321neo', h];
  }
  return [RT[S.type] + ' · code ' + S.num, (S.area.length || S.cwy || S.swy ? row('Strip, each side', m0(d.strip.half)) + row('Graded, each side', m0(d.strip.grade), 0, 1) + row('RESA', m0(S.resa) + (S.resa < d.resa.rec ? ' (min. ' + d.resa.min + ')' : '')) + (S.cwy || S.swy ? row('TODA', m0(declared(cfg()).TODA)) + row('ASDA', m0(declared(cfg()).ASDA)) : '')
    : row('Approach', m0(d.app.len)) + row('Slope', slopeTxt(d).replace(', then', ',')) + row('Inner horizontal', '45 m · ' + (d.ihs.r / 1000) + ' km') + row('Conical', '5 % · +' + d.con.h + ' m') + row('Transitional', pc(d.tr), 0, 1) + row('Take-off climb', pc(d.toc.slope), 0, 1))];
}
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menüs ---------- */
$('#obPick').innerHTML = Object.keys(OBK).map(k => `<button type="button" data-o="${k}">${OBK[k].n}</button>`).join('');
$$('#obPick [data-o]').forEach(b => b.addEventListener('click', () => { S.obK = b.dataset.o; setOb({ k: S.obK, h: OBK[S.obK].h }); S.hud = 'obst'; obst(); go(S.view); syncUi(); }));
const PRE = [['Under the approach', 'crane,2600,0,40'], ['Beside the runway', 'building,-560,-300,30'], ['On the airport road', 'lorry,1610,0,4'], ['On the Chapel Hill', 'mast,450,3350,30'], ['In the west, departure', 'building,-2600,80,30'], ['Outside everything', 'turbine,-3000,-8000,150']];
$('#obPre').innerHTML = PRE.map(([n, v]) => `<button type="button" data-p="${v}">${n}</button>`).join('');
$$('#obPre [data-p]').forEach(b => b.addEventListener('click', () => { act('ob:' + b.dataset.p); S.hud = 'obst'; syncUi(); }));
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); obst(); if (S.view === 'obst') { const c = camPose('obst'); camera.position.copy(c.p); controls.target.copy(c.t); tw = null; } S.hud = $('[data-panel=obst]').hidden ? S.hud : 'obst'; changed(); syncUi(); });
sl('#oxSl', v => setOb({ x: v })); sl('#ozSl', v => setOb({ z: v })); sl('#ohSl', v => setOb({ h: v }));
$('#ktSl').addEventListener('input', e => { S.kt = +e.target.value; S.hud = 'ac'; S.foc = 'west'; startFl('over'); go(S.view === 'chase' || S.view === 'top' ? S.view : 'over'); syncUi(); });
$$('[data-act]').forEach(b => b.addEventListener('click', () => { act(b.dataset.act); }));
// Fahrten im Reiter «Runway»: passende Schutzflächen und Ansicht
const SCN = { app: ['bowl', 'chase', ALLS, []], to: ['toc', 'over', ['toc'], []], over: ['west', 'over', [], ['strip', 'grade', 'resa']], under: ['east', 'chase', [], ['strip', 'grade', 'resa']], veer: ['rwy', 'chase', [], ['strip', 'grade']], balk: ['ofz', 'over', [], ['strip', 'ofz']] };
$$('#scn [data-f]').forEach(b => b.addEventListener('click', () => { const [f, v, sh, ar] = SCN[b.dataset.f]; S.foc = f; S.show = sh.slice(); S.area = ar.slice(); S.hi = null; S.neu = S.line = false; S.ob = null; if (b.dataset.f === 'balk' && !D().ofz) S.type = 'P1'; S.hud = 'ac'; startFl(b.dataset.f); go(v); syncUi(); }));
$$('#showSf [data-sf]').forEach(e => e.addEventListener('change', () => { const k = e.dataset.sf; if (k === 'ofz') { S.area = e.checked ? [...S.area, 'ofz'] : S.area.filter(q => q !== 'ofz'); if (e.checked && !D().ofz) S.type = 'P1'; } else S.show = e.checked ? [...S.show, k] : S.show.filter(q => q !== k); S.hi = null; syncUi(); }));
$$('#showAr [data-ar2]').forEach(e => e.addEventListener('change', () => { const k = e.dataset.ar2; S.area = e.checked ? [...S.area, k] : S.area.filter(q => q !== k); if (e.checked && FOC[S.foc].r > 2) { S.foc = 'rwy'; go('over'); } S.hud = S.hud === 'obst' ? 'dims' : S.hud; syncUi(); }));
for (const [id, k] of [['#neuBtn', 'neu'], ['#nightBtn', 'night'], ['#emasBtn', 'emas'], ['#lineBtn', 'line'], ['#cloudBtn', 'clouds']]) $(id).addEventListener('change', e => { const on = e.target.checked; if (k === 'neu') { act('neu:' + (on ? 1 : 0)); S.foc = on ? 'new' : 'bowl'; go('over'); } else if (k === 'night') act('night:' + (on ? 1 : 0)); else if (k === 'emas') { S.area = ['strip', 'resa']; S.show = []; S.foc = 'west'; S.hud = 'ac'; S.emas = on; startFl('over'); go('over'); } else if (k === 'line') { S.line = on; S.hud = on ? 'line' : 'dims'; S.fl = on ? 'none' : 'app'; S.show = on ? [] : ALLS.slice(); S.area = []; S.ob = null; S.foc = on ? 'line' : 'bowl'; startFl(S.fl); go('over'); } else S[k] = on; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const R = [1, 2, 4, 8], i = R.indexOf(S.rate); S.rate = R[(i + 1) % R.length]; syncUi(); });
$('#exBtn').addEventListener('click', () => { S.ex = EX.to > 1 ? 1 : 5; go(S.view); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function surfList() { const o = S.ob; if (!o || !A) return ''; const L = A.L; return L.length ? L.map((q, i) => `<tr><td><i style="background:${SURF[q.id].c}"></i>${SURF[q.id].n}</td><td class="${A.top > q.h ? 'bad' : ''}">${m1(q.h)}${i ? '' : ' ◂'}</td></tr>`).join('') : '<tr><td>No surface above this point</td><td></td></tr>'; }
function syncUi() {
  flight(); obst(); showSurf(); const d = D(), o = S.ob, press = (sel, f) => $$(sel).forEach(b => b.setAttribute('aria-pressed', f(b)));
  press('#obPick [data-o]', b => !!o && o.k === b.dataset.o); press('#obPre [data-p]', b => !!o && [o.k, o.x, o.z, o.h].join() === b.dataset.p); press('[data-act]', b => lesActive(b.dataset.act)); press('#scn [data-f]', b => S.fl === b.dataset.f); press('#camSeg [data-v]', b => b.dataset.v === S.view);
  $$('[data-act="type:P2"]').forEach(b => { b.disabled = S.num < 3; }); $$('#camSeg [data-v]').forEach(b => { const v = b.dataset.v; b.hidden = v === 'obst' ? !o : (v === 'chase' || v === 'pilot') && (S.fl === 'none' || S.line); });
  if (o) { $('#ohSl').max = OBK[o.k].max; $('#oxSl').value = o.x; $('#ozSl').value = o.z; $('#ohSl').value = o.h; const e = o.x - EH, w = -EH - o.x; setOut('#oxOut', e > 0 ? m0(e) + ' east of threshold 27' : w > 0 ? m0(w) + ' west of the runway' : 'beside the runway'); setOut('#ozOut', o.z ? m0(Math.abs(o.z)) + (o.z < 0 ? ' north' : ' south') : 'on the centre line'); setOut('#ohOut', m1(o.h)); const g = gM(o.x, o.z); setOut('#ogOut', (g >= 0 ? '+' : '−') + m1(Math.abs(g))); }
  setOut('#obTbl', surfList()); setLabel(obLb, o ? OBK[o.k].n : '', o ? m1(o.h) + (A && A.pen > 0 && S.show.length ? ', ' + m1(A.pen) + ' too high' : '') : ''); obLb.d.style.setProperty('--c', A && (A.pen > 0 || A.kind === 'bad') && S.show.length ? '#e0364b' : '#22c55e');
  for (const l of SLB) setLabel(l, l.txt, l.smallF());
  $('#ktSl').value = S.kt; setOut('#ktOut', S.kt + ' kt'); $$('#showSf [data-sf]').forEach(e => { e.checked = e.dataset.sf === 'ofz' ? S.area.includes('ofz') : S.show.includes(e.dataset.sf); }); $$('#showAr [data-ar2]').forEach(e => { e.checked = S.area.includes(e.dataset.ar2); });
  $('#neuBtn').checked = S.neu; $('#nightBtn').checked = S.night; $('#emasBtn').checked = S.emas; $('#lineBtn').checked = S.line; $('#cloudBtn').checked = S.clouds;
  const D1 = declared(cfg()); setOut('#rwTbl', [['Strip, each side', m0(d.strip.half)], ['Graded, each side', m0(d.strip.grade)], ['RESA, minimum · recommended', (d.resa.min ? m0(d.resa.min) : 'none') + ' · ' + m0(d.resa.rec)], ['TORA · TODA', fmt(D1.TORA) + ' · ' + m0(D1.TODA)], ['ASDA · LDA', fmt(D1.ASDA) + ' · ' + m0(D1.LDA)]].map(q => `<tr><td>${q[0]}</td><td>${q[1]}</td></tr>`).join(''));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); const xb = $('#exBtn'); setOut('#exBtn', 'Heights ×' + EX.to); xb.setAttribute('aria-pressed', EX.to > 1);
  if (LES) LES.refresh(); lesAfter(); updHud(); changed();
}
function updHud() { const [t, h] = hudHtml(); setOut('#hudT', t); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } }
$('#specs').innerHTML = [['Approach surface, code 4 instrument', '2 % · 2.5 % · level, 15,000 m'], ['Transitional surface', '14.3 % (1:7)'], ['Inner horizontal', '45 m, radius 4,000 m'], ['Conical', '5 %, 100 m high'], ['Take-off climb', '2 %, 15,000 m'], ['Strip, each side', '140 m, graded 75 m'], ['RESA', '90 m, recommended 240 m'], ['Code number limits', '800 · 1,200 · 1,800 m'], ['Code letter limits', '15 · 24 · 36 · 52 · 65 · 80 m']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse, Dunst ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; }
window.addEventListener('resize', resize);
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (EX.k !== EX.to) exSet(u >= 1 ? EX.to : lerp(tw.k0, EX.to, e));
    placeOwn(); followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null;
  } else { placeOwn(); followCam(); if (S.view !== 'pilot') controls.update(); }
  const g = hW(camera.position.x, camera.position.z) + 0.004; if (camera.position.y < g) camera.position.y = g;
  placeOwn(); obst(); lampStep(now); CU.step(); TREES.step(camera.position, window.ADR_STOP); waterU.uT.value = now / 1000;
  if (OBM.rotor) OBM.rotor.rotation.z = now / 1400;
  scene.fog.density = S.view === 'chase' || S.view === 'pilot' || S.view === 'obst' ? 0.02 : 0.011;
  { const f = S.view === 'pilot' ? 0.05 : Math.min(camera.position.distanceTo(controls.target), Math.max(0.02, camera.position.y - g) * 3), nr = clamp(f * 0.06, 0.002, 1); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  renderer.render(scene, camera); updLabels();
}
function tick(now) {
  if (!window.ADR_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) { advance(dt); spinFans(dt); } render(now);
  if (now - lastUi > 150) { lastUi = now; updHud(); if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; if (EX.k !== EX.to) { exSet(EX.to); obst(); } });
controls.maxDistance = 90; controls.minDistance = 0.02; controls.maxPolarAngle = Math.PI * 0.495; camera.far = 400; camera.updateProjectionMatrix();
themeHooks.push(d => { LAMP.material.opacity = 1; });
buildSurf(); exSet(5); startFl('app'); buildLessons(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else { if (S.quiz || QZ.saved) { quizOff(); syncUi(); } if (n === 'obst') { if (!S.ob) { if (S.line || S.neu || !S.show.length) { S.line = S.neu = false; S.show = ALLS.slice(); S.area = []; S.foc = 'app'; } if (S.fl === 'none') startFl('app'); setOb({ k: S.obK, x: 3000, z: 150, h: OBK[S.obK].h }); obst(); go('over'); } S.hud = 'obst'; syncUi(); } }
  changed(); }, onLayout: resize });
if (LES.current < 0) go('over', true);
syncUi(); resize(); go(S.view, true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
