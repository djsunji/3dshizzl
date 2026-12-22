// Start: Ort wählen, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setPlace(p, view) {
  const ch = S.place !== p || !setPlace.on; setPlace.on = 1; S.place = p; const hall = p === 'tun', gnd = p === 'gnd'; HALL.visible = TUN.visible = hall; SKY.visible = CLOUDS.g.visible = !hall; LAND.visible = gnd; CLOUDS.g.position.y = gnd ? 520 : 0; renderer.toneMappingExposure = hall ? 0.72 : 0.95;
  placeOff(); if (hall) hideAll([]); const r = p === 'gnd' ? 26 : hall ? 7 : p === 'cmp' ? 90 : Math.max(8, R.AC[S.ac].b * 0.62), c = keyL.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: hall ? 60 : r * 6 + 60 }); c.updateProjectionMatrix();
  placeAll(0); go(view || Object.keys(VIEWS[p])[0], ch); shadows(); changed();
}
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: [Name, kurz, Ziel, Ort, Faktor für schmale Bilder]; Orte im Flug wachsen mit der Spannweite ---------- */
const tipP = a => { const c = a.chains[a.chains.length > 1 ? 1 : 0], q = c[c.length - 1], m = a.chains[0][a.chains[0].length - 1]; return V(-(q.le + q.c * 0.6), (q.z + m.z) / 2 + (a.id === 'a321' ? 0.5 : 0) + 0.02 * a.b, q.s); };
const skyV = f => () => f(R.AC[S.ac]), gndV = f => () => { const a = R.AC[S.gac]; return f(a, Math.min(GND.h, 4) * 0 + gFloor(S.gac)); };
const VIEWS = {
  tun: {
    all: ['Whole wing', 'All', () => [[-0.9, 3.05, 0.1], [-6.4, 6.0, 4.6]], 1.55], rear: ['From behind', 'Rear', () => [[-0.6, 2.85, 0], [-9.0, 4.0, 1.5]], 1.6],
    tip: ['Right wing tip', 'Tip', () => { const c = TB.w ? TB.w.chains : null, e = c ? c[c.length > 1 ? 1 : 0] : null, q = e ? e[e.length - 1] : { s: 2, z: 0 }; return [[-0.6, 2.85 + q.z * 0.45, q.s + 0.02], [-3.1, 3.55 + q.z * 0.5, q.s + 1.2]]; }, 1.25], sec: ['Side view', 'Side', () => { const s = TB.w ? TB.w.h * 0.45 : 1; return [[0.42, 3.3, s], [0.3, 3.12, s + 3.7]]; }, 1.3], top: ['From above', 'Top', () => [[-0.7, 2.9, 0], [-1.6, 11, 0.01]], 1.45],
  },
  sky: {
    all: ['Whole aircraft', 'All', skyV(a => [[-a.b * 0.35, 0, 0], [-a.b * 1.25, a.b * 0.62, a.b * 1.12]]), 1.75], rear: ['From behind', 'Rear', skyV(a => [[-a.b * 0.3, 0, 0], [-a.b * 2.05, a.b * 0.42, a.b * 0.16]]), 1.5],
    tip: ['Right wing tip', 'Tip', skyV(a => { const p = tipP(a), k = a.b * (a.id === 'a388' ? 0.8 : 1); return [[p.x - k * 0.02, p.y - k * 0.02, p.z - k * 0.03], [p.x - k * 0.24, p.y + k * 0.05, p.z + k * 0.085]]; }), 1.2], front: ['From the front', 'Front', skyV(a => [[-a.b * 0.1, 0, 0], [a.b * 1.45, a.b * 0.3, a.b * 0.7]]), 1.3],
  },
  cmp: { all: ['All four', 'All', () => [[-14, -2, 2], [-104, 62, 2]], 2.2], top: ['From above', 'Top', () => [[-14, 0, 2], [-16, 142, 2.01]], 1.9], left: ['Slender wings', 'Slender', () => [[-10, -2, -24], [-72, 34, -27]], 1.75], right: ['Short wings', 'Short', () => [[-10, -2, 49], [-58, 28, 51]], 1.75] },
  gnd: {
    all: ['Whole aircraft', 'All', gndV((a, f) => [[-a.b * 0.25, f + a.b * 0.02, 0], [-a.b * 1.35, f + a.b * 0.42, a.b * 1.15]]), 1.5], rear: ['From behind', 'Rear', gndV((a, f) => [[-a.b * 0.3, f + a.b * 0.02, 0], [-a.b * 2.0, f + a.b * 0.3, a.b * 0.12]]), 1.5],
    side: ['From the side', 'Side', gndV((a, f) => [[-a.b * 0.12, f + a.b * 0.04, 0], [-a.b * 0.3, f + a.b * 0.1, a.b * 1.6]]), 1.5], tail: ['Tailplane', 'Tail', gndV((a, f) => [[-(TAILP[a.id][0] - a.b * 0.02), f + a.b * 0.05, 0], [-(TAILP[a.id][0] + a.b * 0.42), f + a.b * 0.22, a.b * 0.5]]), 1.3],
  },
};
const phone = () => matchMedia('(max-width:820px)').matches;
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.place) return; seg._k = S.place; seg.innerHTML = Object.entries(VIEWS[S.place]).map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
// am Boden folgt die Kamera dem Flugzeug in der Höhe
const camY = () => S.place === 'gnd' ? GND.h : 0;
function camPose(id) { const v = VIEWS[S.place][id], [a, b] = v[2](), t = V(...a), p = V(...b), f = Math.max(1, v[3] / Math.max(0.5, camera.aspect)); t.y += camY(); p.y += camY(); return { t, p: t.clone().add(p.sub(t).multiplyScalar(f)) }; }
function shiftView() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const s = phone() ? [0.07, 0.11] : w / h < 1.35 ? [0.1, 0.13] : [0.07, 0.07];   // Platz für die Wertekarte oben rechts
  camera.setViewOffset(w, h, Math.round(s[0] * w), Math.round(-s[1] * h), w, h); }
let tw = null;
function go(id, instant) {
  const L = VIEWS[S.place]; if (!L[id]) id = Object.keys(L)[0]; buildViews(); S.view = id; const c = camPose(id), p = S.place, b = p === 'sky' ? R.AC[S.ac].b : p === 'gnd' ? R.AC[S.gac].b : 1;
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  const [mi, ma, ne] = p === 'tun' ? [0.7, 14, 0.05] : p === 'cmp' ? [14, 420, 1] : [b * 0.08, b * 6, Math.max(0.05, b * 0.012)]; controls.minDistance = mi; controls.maxDistance = ma; if (LES) LES.refresh(); controls.maxPolarAngle = p === 'gnd' ? Math.PI * 0.497 : p === 'tun' ? Math.PI * 0.62 : Math.PI; shiftView(); camera.near = ne; camera.far = p === 'tun' ? 90 : p === 'gnd' ? 14000 : 6000; camera.updateProjectionMatrix(); changed();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; go.y = camY(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200, y: camY() }; go.y = camY();
}

/* ---------- Schilder ---------- */
const at = (p, f) => () => S.place === p && (!f || f()), tg = (x, y, z) => TUN.localToWorld(V(x, y, z)), tz = () => TB.w.h, sheetEnd = (f, u) => { const k = f.k || f; return k; }; void sheetEnd;
// Kern des rechten Spitzenwirbels: Schwerpunkt der äusseren Fäden im Schritt t
const coreOf = (sol, r, k, t) => { let a = 0, b = 0, g = 0; k.node.forEach((n, i) => { if (n.g > 0 && n.s > sol.w.h * 0.6) { a += k.S[t][i] * n.g; b += k.Z[t][i] * n.g; g += n.g; } }); return [a / g, b / g]; };
label('Low pressure', 'above the wing', CC.lo, () => { const s = tz() * 0.72, c = TB.ch(s); return tg(-(c.le + c.c * 0.4), 0.03, s); }, at('tun', () => S.view === 'tip' && S.dev === 'none' && S.strands), 1);
label('High pressure', 'below the wing', CC.up, () => { const s = tz() * 0.9, c = TB.ch(s); return tg(-(c.le + c.c * 0.75), -0.2, s); }, at('tun', () => S.view === 'tip' && S.dev === 'none' && S.strands), 1);
label('Tip vortex', '', CC.dev, () => { const [s, z] = TB.core; return tg(-3.1, z + 0.12, s); }, at('tun', () => (S.sheet || S.strands) && S.view !== 'sec'), 2);
label('Downwash', '', CC.down, () => { const d = TB.down[26], c = TB.ch(Math.abs(d[0])); return tg(-(c.le + c.c + 0.28), -TB.sa * (c.le + c.c) - d[1] * TDK * 0.8, d[0]); }, at('tun', () => S.down && S.view !== 'sec'), 1);
label('Upwash', '', CC.rise, () => { const d = TB.down[39]; return tg(-(TB.ch(tz()).le + TB.ch(tz()).c + 0.28), 0.1 - d[1] * TDK, d[0]); }, at('tun', () => S.down && S.view !== 'sec'), 3);
label('Lift along the span', '', CC.lift, () => { const s = tz() * 0.25, c = TB.ch(s); return tg(-(c.le + c.c * 0.25), TB.gs(s) * THK + 0.12, s); }, at('tun', () => S.lift), 1);
label('Ellipse', 'the best shape', '#8796ab', () => { const s = -tz() * 0.8, c = TB.ch(-s); return tg(-(c.le + c.c * 0.25), ellG(TB.w, S.cl)(s) * THK + 0.1, s); }, at('tun', () => S.lift && S.shape !== 'ell'), 3);
label('Free stream', '', CC.free, () => TUN.localToWorld(FP.a0.clone().lerp(FP.a1, 0.3)).add(V(0, 0.03, 0)), at('tun', () => S.force), 2);
label('Local flow', 'turned down by the downwash', CC.eff, () => TUN.localToWorld(FP.a0.clone().lerp(FP.o, 0.45)).add(V(0, -0.16, 0)), at('tun', () => S.force), 3);
label('Lift', 'at 90° to the local flow', CC.lift, () => TUN.localToWorld(FP.o.clone().lerp(FP.tip, 0.55)).add(V(-0.3, 0, 0)), at('tun', () => S.force), 1);
label('Induced drag', '', CC.drag, () => TUN.localToWorld(FP.dr.clone()).add(V(-0.05, 0.05, 0)), at('tun', () => S.force), 1);
label('Flap end vortex', '', CC.dev, () => { const k = TB.f.k, t = 34, L = k.lines[0]; let j = 0, m = 0; L.forEach(i => { const n = k.node[i]; if (n.s < tz() * 0.8 && Math.abs(n.g) > m) { m = Math.abs(n.g); j = i; } }); return tg(-(k.node[j].x + k.xs[t]), k.Z[t][j] + 0.1, k.S[t][j]); }, at('tun', () => S.flap && S.sheet), 1);
const devL = (n, d) => label(n, '', CC.dev, () => { const c = TB.w.chains[1] || TB.w.chains[0], q = c[c.length - 1]; return tg(-(q.le + q.c / 2), q.z + 0.1, q.s); }, at('tun', () => S.dev === d), 1);
devL('Winglet', 'winglet'); devL('More span', 'long'); devL('Raked tip', 'raked'); devL('Fence', 'fence');
const FDL = k => FD[k].position.clone().add(V(-FD[k].userData.L * 0.6, 0, 0));
label('Induced drag', '', CC.drag, () => FDL('di').add(V(0, R.AC[S.ac].b * 0.03, 0)), at('sky', () => S.force), 1); label('Other drag', '', '#8796ab', () => FDL('dp').add(V(0, -R.AC[S.ac].b * 0.055, 0)), at('sky', () => S.force), 2);
label('Tip vortex', '', CC.dev, () => { const f = FLEET[S.ac]; return f.g.localToWorld(V(-f.a.b * 1.15, f.core[1] + f.a.b * 0.03, f.core[0])); }, at('sky', () => S.sheet && S.view !== 'tip'), 3);
for (const [n, ids, sm] of [['Sharklet', ['a321'], '2.4 m high'], ['Rounded tip', ['b732'], ''], ['Winglet', ['crj9'], ''], ['Wingtip fence', ['a388'], 'up and down'], ['Raked wing tip', ['b789'], '']]) label(n, sm, CC.dev, () => { const f = FLEET[S.ac], c = f.a.chains, q = c[c.length > 1 ? 1 : 0], e = q[q.length - 1]; return f.g.localToWorld(V(-(e.le + e.c * 0.5), e.z - Math.sin(SKYP.th * DEG) * e.le + f.a.b * 0.008, e.s)); }, at('sky', () => ids.includes(S.ac) && S.view === 'tip'), 1);
const CN = { ask21: 'ASK 21', a321: 'A321neo', c172: 'Cessna 172', fa18: 'F/A-18C' }; for (const id of CMP) label(CN[id], 'aspect ratio ' + (R.AC[id].b ** 2 / R.AC[id].S).toFixed(1), id === 'fa18' ? CC.drag : CC.eff, () => V(S.view === 'top' ? 26 : 8, 6, CMPO[id].z), at('cmp', () => S.view === 'all' || S.view === 'top' || (S.view === 'left') === (id === 'ask21' || id === 'a321')), 1);
label('Tip vortex', 'spreads outwards near the ground', CC.dev, () => { const f = FLEET[S.gac]; return f.g.localToWorld(V(-f.a.b * 0.95, f.core[1] + f.a.b * 0.05, f.core[0])); }, at('gnd', () => S.sheet), 2);
label('Wing height', '', '#e09a1c', () => HGT.position.clone().setY(gH(S.gac, GND.h) * 0.55), at('gnd', () => HGT.visible), 1);
label('Downwash', '', CC.down, () => { const f = FLEET[S.gac]; return f.g.localToWorld(V(-f.a.b * 0.18, 0, f.a.b * 0.2)); }, at('gnd', () => S.down), 3);
// Massstab: Höhe des Flügels über der Piste
const HGT = group(scene); { const m = mStd('#e09a1c', { emissive: '#e09a1c', emissiveIntensity: 0.5 }); HGT.b = mesh(new T.CylinderGeometry(1, 1, 1, 10), m, HGT); HGT.c = [mesh(new T.BoxGeometry(1, 1, 1), m, HGT), mesh(new T.BoxGeometry(1, 1, 1), m, HGT)]; }
function placeHgt() { const on = S.place === 'gnd' && S.view === 'side'; HGT.visible = on; if (!on) return; const a = R.AC[S.gac], h = gH(S.gac, GND.h), w = a.b * 0.0035; HGT.position.set(a.b * 0.17, 0, a.b * 0.3); HGT.b.position.y = h / 2; HGT.b.scale.set(w, h, w); HGT.c[0].position.y = w; HGT.c[1].position.y = h; HGT.c.forEach(c => c.scale.set(a.b * 0.05, w, a.b * 0.05)); }

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (S.place === 'tun') return [R.SHAPES[S.shape] + ' wing', row('Lift coefficient', f2(S.cl)) + row('Aspect ratio', String(S.ar)) + row('Downwash angle', lesVal('eps')) + (S.dev === 'none' ? row('Efficiency e', lesVal('e')) : '') + (S.dev !== 'none' ? row('Induced drag', lesVal('devd')) + row('Root bending', lesVal('devm')) + row('Span', lesVal('devb')) : row('Induced drag C<sub>Di</sub>', TB.r.cdi.toFixed(3)))];
  if (S.place === 'sky') { const d = skyDrag(); return [R.AC[S.ac].n, row('Airspeed', S.kt + ' kt', S.kt <= skyMin()) + (S.bank ? row('Load factor', f2(skyN())) : '') + row('Lift coefficient', f2(d.CL)) + row('Induced drag', kN(d.di)) + row('Other drag', kN(d.dp)) + row('Lift to drag', f1(d.ld))]; }
  if (S.place === 'cmp') return ['Induced drag', CMP.map(id => row(CN[id], (id === 'ask21' ? '1' : cmpRel(id).toFixed(1)) + ' ×')).join('')];
  return [R.AC[S.gac].n, row('Wheels', f1(GND.h) + ' m') + row('Height / span', lesVal('hb')) + row('Induced drag', lesVal('gk')) + row('Downwash at tail', lesVal('td'))];
}
const callEl = $('#call');
function updCall() {
  let c = null; if (S.place === 'sky') { if (S.kt <= skyMin() + 1) c = ['red', 'Slowest speed', 'Any slower and the clean wing stalls']; else if (S.force) { const s = skyDrag().share; c = s > 0.54 ? ['red', 'Induced drag', 'is the larger part'] : s < 0.46 ? ['blue', 'Parasite drag', 'is the larger part'] : ['green', 'Both equal', 'Minimum drag']; } }
  if (S.place === 'gnd') { const k = gK(S.gac, GND.h); c = S.gdemo === 'land' && GND.h < 1.2 ? ['amber', 'Floating', 'Little drag, slow deceleration'] : k < 0.8 ? ['green', 'In ground effect', 'Less downwash, less induced drag'] : k < 0.96 ? ['amber', 'Edge of ground effect', ''] : ['blue', 'Free air', 'Full induced drag']; }
  if (S.place === 'tun' && S.dev !== 'none' && !S.lift) { const g = gainT(S.dev, S.cl, S.dh); c = g < -0.3 ? ['red', 'Costs drag', 'The extra friction wins'] : g > 0.3 ? ['green', 'Saves drag', 'Less induced drag than extra friction'] : ['amber', 'No gain', 'Friction and saving are equal']; }
  const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const SL = [['#arSl', 'ar'], ['#twSl', 'tw'], ['#clSl', 'cl'], ['#dhSl', 'dh'], ['#cl2Sl', 'cl'], ['#ktSl', 'kt'], ['#mkSl', 'mk'], ['#bkSl', 'bank'], ['#hwSl', 'hw']];
let slT = 0; for (const [id, k] of SL) $(id).addEventListener('input', e => { S[k] = +e.target.value; if (k === 'hw') S.gdemo = ''; if (k === 'dh' && S.dev === 'none') S.dev = 'winglet'; changed(); const n = performance.now(); if (n - slT > 60) { slT = n; syncUi(); } }), $(id).addEventListener('change', () => syncUi());
const TG = [['#shBtn', 'sheet'], ['#stBtn', 'strands'], ['#liBtn', 'lift'], ['#dwBtn', 'down'], ['#foBtn', 'force'], ['#flBtn', 'flap']]; for (const [id, k] of TG) $(id).addEventListener('change', e => { S[k] = e.target.checked; changed(); syncUi(); });
function syncUi() {
  buildViews(); const sv = (id, v) => { if (!$(id).matches(':active')) $(id).value = v; }; $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act)));
  const a = R.AC[S.ac]; $('#ktSl').min = Math.max(a.kt[0], skyMin()); $('#ktSl').max = a.kt[1]; $('#mkSl').min = Math.ceil(a.mMin / a.m * 20) / 20; $('#mkSl').max = Math.floor(a.mMax / a.m * 20) / 20; S.mk = clamp(S.mk, +$('#mkSl').min, +$('#mkSl').max); S.kt = clamp(S.kt, +$('#ktSl').min, +$('#ktSl').max);
  for (const [id, k] of SL) sv(id, S[k]); for (const [id, k] of TG) $(id).checked = S[k];
  setOut('#arOut', String(S.ar)); setOut('#twOut', S.tw === 0 ? 'none' : f1(Math.abs(S.tw)) + '° washout'); setOut('#clOut', f2(S.cl)); setOut('#cl2Out', f2(S.cl)); setOut('#dhOut', Math.round(S.dh * 100) + ' % of the half span'); setOut('#ktOut', S.kt + ' kt'); setOut('#mkOut', fmt(a.m * S.mk) + ' kg'); setOut('#bkOut', S.bank ? S.bank + '°' : 'level'); setOut('#hwOut', S.gdemo ? 'automatic' : f1(S.hw) + ' m');
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Induced drag at half the speed', '4 times'], ['Induced drag at 60° bank', '4 times'], ['Fuel saved by Sharklets (Airbus)', 'up to 4 %'], ['Less induced drag at ¼ span height', '23.5 %'], ['Ground effect starts at', 'one span'], ['Aspect ratio', 'b² / S']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }
function devTable() { const h = Object.keys(DEVS).map(d => { const q = solT({ shape: S.shape, ar: S.ar, tw: S.tw, flap: S.flap, dev: d, dh: S.dh }).sol.at(S.cl), z = plainT().sol.at(S.cl); return `<tr class="${S.dev === d ? 'on' : ''}"><td>${DEVS[d][0]}</td><td>${pc((q.cdi / z.cdi - 1) * 100)}</td><td>${pc((q.mr / z.mr - 1) * 100)}</td><td>${pc((q.b / z.b - 1) * 100)}</td></tr>`; }).join(''), t = $('#devTab'); if (t._h !== h) { t._h = h; t.innerHTML = '<tr><th></th><th>Induced drag</th><th>Bending</th><th>Span</th></tr>' + h; } }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); FL.px.value = 1.1 * Math.tan(camera.fov * DEG / 2) / h * (LOW ? 1.4 : 1); const a0 = camera.aspect; camera.aspect = w / h; shiftView(); camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.05) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const sunV = V(0, 0, 0), YAX = V(0, 1, 0);
function placeAll(dt) {
  FL.t.value += dt; if (S.place === 'tun') { keyL.position.set(5, 15, 7); keyL.target.position.set(0, 2, 0); hemiL.intensity = TH.hemi * 0.5; keyL.intensity = TH.key * 0.95; placeTun(); return; }
  let hd = 0, v = 60; const r = keyL.shadow.camera.right; if (S.place === 'sky') { placeSky(dt); hd = SKYP.hd; v = Math.min(110, S.kt * 0.5); } else if (S.place === 'cmp') placeCmp(dt); else { placeGnd(dt); v = GC[S.gac].v; }
  CLOUDS.step(dt, hd, v); sunV.copy(SUN).applyAxisAngle(YAX, S.place === 'gnd' ? 0 : hd * DEG); if (S.place === 'gnd') sunV.set(0.30, 0.86, 0.42).normalize(); const c = S.place === 'gnd' ? 8 : 0; keyL.position.copy(sunV).multiplyScalar(r * 3 + 20); keyL.position.y += c; keyL.target.position.set(-R.AC[S.gac].b * 0.1 * (c ? 1 : 0), c, 0); hemiL.intensity = TH.hemi; keyL.intensity = TH.key * (c ? 1.7 : 1.1);
}
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; const vis = id => { const e = $(id); return e && e.offsetParent !== null; }; if (vis('#spCv')) drawSpan(chartBase($('#spCv'))); if (vis('#drCv')) drawDrag(chartBase($('#drCv'))); if (vis('#gaCv')) { drawGain(chartBase($('#gaCv'))); devTable(); } if (vis('#grCv')) drawGround(chartBase($('#grCv'))); lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  if (S.place === 'tun') { const k = TB.wkey; buildTun(); if (k !== TB.wkey) lastPanel = 0; } placeAll(dt); placeHgt();
  if (S.place === 'gnd') { const y = camY(), d = y - (go.y === undefined ? y : go.y); go.y = y; if (d) { camera.position.y += d; controls.target.y += d; if (tw) for (const q of [tw.p0, tw.t0, tw.p1, tw.t1]) q.y += d; } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (S.place === 'gnd' && camera.position.y < 0.6) camera.position.y = 0.6;
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } updCall(); let D = { tun: S.force ? null : drawSpan, sky: S.view === 'tip' ? null : drawDrag, gnd: drawGround }[S.place]; if (phone()) D = null; tc.hidden = !D; if (D) D(small(tc));   // am Handy ist neben der Karte kein Platz für den Verlauf
  }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.WGL.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TABP = { wing: () => { if (S.place !== 'tun') { Object.assign(S, DEF()); setPlace('tun', 'all'); } S.lift = S.down = true; S.strands = false; S.force = false; }, tips: () => { if (S.place !== 'tun') { Object.assign(S, DEF()); setPlace('tun', 'tip'); } if (S.dev === 'none') S.dev = 'winglet'; S.force = S.lift = S.down = false; S.sheet = S.strands = true; go('tip'); }, fly: () => { if (S.place !== 'sky') { const k = S.ac; Object.assign(S, DEF()); S.ac = k; S.kt = R.AC[k].v; setPlace('sky', 'all'); } else if (S.view === 'tip') go('all'); S.force = true; }, ground: () => { if (S.place !== 'gnd') { const k = S.gac; Object.assign(S, DEF()); S.gac = k; setPlace('gnd', 'rear'); } } };
Rahmen.init({ onTab: n => { if (TABP[n]) TABP[n](); changed(); syncUi(); }, onLayout: resize });
S.cl = 1; setPlace('tun', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
