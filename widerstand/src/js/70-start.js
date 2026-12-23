// Start: Ort wählen, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setPlace(p, view) {
  const ch = S.place !== p || !setPlace.on; setPlace.on = 1; S.place = p; const cab = p === 'bar' || p === 'pl'; CAB.visible = cab; BIG.visible = !cab; JNT.visible = p === 'jn'; ACG.visible = p === 'ac'; const bar = p === 'bar'; BODY.visible = SMOKE.visible = PRESS.visible = bar; for (const k in BA) if (!bar) BA[k].visible = false; PLT.visible = p === 'pl'; BD.scale.setScalar(p === 'jn' ? 0.55 : 1); BD.position.x = p === 'jn' ? 0.6 : 0;
  renderer.toneMappingExposure = 0.74; const r = cab ? 2.4 : p === 'jn' ? 4 : 9, c = keyL.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 40 }); c.updateProjectionMatrix();
  placeAll(0); go(view || Object.keys(VIEWS[p])[0], ch); shadows(); changed();
}
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: [Name, kurz, () => [Ziel, Ort], Faktor für schmale Bilder] ---------- */
const by = (x, y, z) => [x, y + BIGY, z], acB = f => () => f(craft(S.ac).lbox, S.ac);
const VIEWS = {
  bar: { all: ['Whole view', 'All', () => [[0.34, Y0 - 0.02, -0.1], [0.14, Y0 + 0.2, 3.45]], 1.42], close: ['Close', 'Close', () => [[S.body === 'strut' || S.body === 'flat' ? 0.12 : 0.1, Y0, -0.05], [-0.1, Y0 + 0.16, S.body === 'pair' ? 2.1 : 1.65]], 1.45], side: ['At an angle', 'Angle', () => [[0.3, Y0 - 0.04, -0.2], [2.3, Y0 + 0.75, 2.7]], 1.5] },
  pl: { all: ['Whole plate', 'All', () => [[0.26, Y0 - 0.05, -0.1], [0.15, Y0 + 0.42, 3.05]], 1.42], close: ['Front part', 'Front', () => [[-0.26, Y0 - 0.08, 0], [-0.3, Y0 + 0.08, 1.5]], 1.35], side: ['At an angle', 'Angle', () => [[0.2, Y0 - 0.12, -0.2], [1.9, Y0 + 0.95, 2.2]], 1.5] },
  jn: { all: ['Whole model', 'All', () => [by(0.95, -0.05, 0), by(4.4, 2.3, 6.0)], 1.5], tail: ['Corner', 'Corner', () => [by(0.62, jy() * 0.8 + 0.06, 0.45), by(2.15, jy() + 0.95, 1.85)], 1.3], front: ['From the front', 'Front', () => [by(JLE, 0.12, 0.42), by(-4.1, 0.5, 1.7)], 1.3], top: ['From above', 'Top', () => [by(0.4, 0, 0), by(0.6, 9, 0.02)], 1.45] },
  ac: {
    all: ['Whole aircraft', 'All', acB(b => { const k = b.max.z; return [by(0.7, 0.1, 0), by(k * 1.5, k * 0.62, k * 1.95)]; }), 1.6], low: ['From below', 'Below', acB((b, id) => { const k = b.max.z; return [by(id === 'a321' ? 0.8 : 0, -0.6, 0), by(k * 0.62, -k * 0.34, k * (id === 'a321' ? 2.35 : 1.65))]; }), 1.75], front: ['From the front', 'Front', acB(b => { const k = b.max.z; return [by(0, 0, 0), by(-k * 1.62, k * 0.22, k * 0.75)]; }), 1.7],
    rear: ['From behind', 'Rear', acB(b => { const k = b.max.z; return [by(0.6, 0, 0), by(k * 1.7, k * 0.72, k * 1.1)]; }), 1.7], plate: ['Plate', 'Plate', acB(b => { const k = b.max.z; return [by(-0.9, -0.55, k * 0.18), by(-k * 1.45, k * 0.28, k * 2.2)]; }), 1.75],
  },
};
const phone = () => matchMedia('(max-width:820px)').matches;
function buildViews() { const seg = $('#camSeg'), k = S.place + S.eq; if (seg._k === k) return; seg._k = k; seg.innerHTML = Object.entries(VIEWS[S.place]).filter(([v]) => v !== 'plate' || S.eq).map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); markView(); }
function camPose(id) { const v = VIEWS[S.place][id], [a, b] = v[2](), t = V(...a), p = V(...b), f = Math.max(1, v[3] / Math.max(0.5, camera.aspect)); return { t, p: t.clone().add(p.sub(t).multiplyScalar(f)) }; }
function shiftView() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const s = phone() ? [0, 0.05] : w / h < 1.35 ? [0.02, 0.05] : [0.04, 0.03]; camera.setViewOffset(w, h, Math.round(s[0] * w), Math.round(-s[1] * h), w, h); }   // Platz für die Wertekarte oben rechts
let tw = null;
function markView() { const sg = $('#camSeg'); sg.querySelectorAll('[data-v]').forEach(e => { const on = e.dataset.v === S.view; e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; }); }
function go(id, instant) {
  const L = VIEWS[S.place]; if (!L[id]) id = Object.keys(L)[0]; S.view = id; buildViews(); markView(); const c = camPose(id), cab = S.place === 'bar' || S.place === 'pl', [mi, ma] = cab ? [0.35, 9] : S.place === 'jn' ? [0.6, 15] : [1.5, 24]; controls.minDistance = mi; controls.maxDistance = ma; controls.maxPolarAngle = Math.PI * 0.75; if (LES) LES.refresh(); shiftView(); camera.near = cab ? 0.05 : 0.1; camera.far = 120; camera.updateProjectionMatrix(); changed();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const at = (p, f) => () => S.place === p && (!f || f()), cb = (x, y, z) => V(x, y + Y0, z), bg = (x, y, z) => V(x, y + BIGY, z), blunt = () => S.body !== 'flat' && S.body !== 'pair' && S.body !== 'strut';
label('High pressure', '', '#ff4b5a', () => cb(-(S.body === 'cut' || S.body === 'strut' ? 0.14 : 0.08), 0.06, 0.01), at('bar', () => S.press && S.body !== 'flat' && S.body !== 'pair'), 1);
label('Low pressure', '', '#3c8dff', () => cb(bodyR + 0.16, 0.16, 0.01), at('bar', () => S.press && blunt()), 1);
label('Form drag', '', CC.form, () => BA.form.position.clone().add(V(0.12 + R.body(S, S.v).form * NSC * 0.5, Y0 + 0.025, 0)), at('bar', () => S.force && S.body !== 'pair' && S.body !== 'flat'), 1);
label('Friction drag', '', CC.fric, () => BA.fric.position.clone().add(V(0.09, Y0 - 0.075, 0)), at('bar', () => S.force && (S.body === 'strut' || S.body === 'flat')), 2);
label('Streamlined strut', '10 cm thick', '#8c9cab', () => cb(0.02, 0.09, 0), at('bar', () => S.body === 'strut'), 4); label('Round bar', '10 cm thick', '#8c9cab', () => cb(-0.02, 0.1, 0), at('bar', () => S.body === 'cyl' && !S.press), 5);
label('Strut', '10 cm thick', '#8c9cab', () => cb(0.0, PAIR[0] + 0.08, 0), at('bar', () => S.body === 'pair'), 1); label('Wire', '', '#8c9cab', () => cb(-0.02, PAIR[1] + 0.03, 0), at('bar', () => S.body === 'pair'), 1);
const bly = u => { const x = u * S.len, l = R.layer(x, S); return cb(PX0 + x, PY0 + l.d * PK + 0.02, 0.01); }, xtr = () => clamp(R.plate(S).xt / S.len, 0, 1);
label('Laminar', 'little friction', '#4d9bff', () => bly(Math.max(0.06, xtr() * 0.5)), at('pl', () => xtr() > 0.08), 1); label('Turbulent', 'more friction', '#ff9a3c', () => bly(lerp(Math.max(0.1, xtr()), 1, 0.55)), at('pl', () => xtr() < 0.8), 1);
label('Friction drag', '', CC.fric, () => cb(PX0 + S.len + 0.03 + R.plate(S).d * PSC * 0.5, PY0 + 0.0, 0.03), at('pl', () => S.force), 1);
label('Interference drag', '', CC.inter, () => bg(JA.i.position.x + jnD().inter * JSC * 0.5, 0.05, 0), at('jn', () => JA.i.visible), 1); label('Wing and fuselage', 'added up', CC.form, () => bg(JA.d.position.x + 0.45, -0.22, 0), at('jn', () => S.force && S.cfg === 'both'), 2);
label('Separated corner', '', '#ff7a2f', () => bg(JLE + 0.92, jy() + 0.16, zAt(jy(), J.r) + 0.12), at('jn', () => S.cfg === 'both' && jnD().sep > 0.3), 1); label('Fairing', '', CC.inter, () => bg(JLE + 0.75, jy() + 0.16, zAt(jy(), J.r) + 0.12), at('jn', () => S.cfg === 'both' && S.fil > 0.05), 1);
const angL = label('Corner angle', '', '#e09a1c', () => bg(JLE - 0.02, jy() + 0.36, zAt(jy(), J.r) + 0.34), at('jn', () => S.cfg === 'both' && S.view === 'front'), 1);
for (const k in R.PART) if (k !== 'dirt') label(R.PART[k], '', PC[k], () => { const f = craft(S.ac), a = (f.ar[k] || [])[0]; return a ? a.position.clone().add(V((a.userData.L || 0) * 0.6, BIGY + 0.08, 0)) : V(0, -99, 0); }, at('ac', () => { const f = FLEET[S.ac], a = f && f.ar[k]; return !!a && a[0].visible; }), { gear: 1, sb: 1, inter: 2, wing: 3, fus: 3, nac: 4, tail: 4, strut: 2, cool: 3 }[k]);
label('Dirt', '', PC.dirt, () => { const p = craft(S.ac).sp.wing[0]; return bg(p.x - 0.6, p.y + 0.1, p.z * 0.75); }, at('ac', () => S.dirt), 1);
label('Equivalent plate', 'same parasite drag', CC.form, () => EQ.position.clone().add(V(0, BIGY + EQ.a / 2 + 0.05, 0)), at('ac', () => S.eq), 1);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (S.place === 'bar') { if (S.body === 'pair') return ['Strut and wire', row('Strut, 10 cm', lesVal('dstrut')) + row('Wire, ' + Math.round(S.wd * 1000) + ' mm', lesVal('dwire')) + row('Wind', S.v + ' m/s')]; const r = R.body(S, S.v); return [R.BODIES[S.body], row('Drag', nN(r.d)) + row('Form drag', nN(r.form)) + row('Friction drag', nN(r.fric)) + row('Drag coefficient', S.body === 'flat' ? '–' : f2(r.cd)) + row('Wind', S.v + ' m/s')]; }
  if (S.place === 'pl') { const r = R.plate(S); return [R.SURF[S.surf][0] + ' plate', row('Friction drag', nN(r.d)) + row('Laminar part', lesVal('lam')) + row('Wetted area', lesVal('wet')) + row('Wind', S.v + ' m/s')]; }
  if (S.place === 'jn') { const r = jnD(); return [{ wing: 'Wing alone', body: 'Fuselage alone', both: 'Wing and fuselage' }[S.cfg], row('Drag', nN(r.d)) + (r.wing ? row('Wing', nN(r.wing)) : '') + (r.body ? row('Fuselage', nN(r.body)) : '') + (S.cfg === 'both' ? row('Interference', nN(r.inter)) : '')]; }
  const d = acD(); return [R.AC[S.ac].n, row('Airspeed', S.kt + ' kt') + row('Parasite drag', nN(d.dp)) + (S.chart === 'drag' ? row('Induced drag', nN(d.di)) + row('V<sub>MD</sub>', lesVal('vmd')) : row('Coefficient C<sub>D0</sub>', d.cd0.toFixed(3)) + row('Equal to a plate of', lesVal('eq')))];
}
const callEl = $('#call');
function updCall() {
  let c = null; if (S.place === 'bar') c = { plate: ['red', 'Wide wake', 'Nearly all form drag'], cyl: ['red', 'Wake', 'Mostly form drag'], cut: ['amber', 'Wake is back', 'The tail is missing'], strut: S.fr < 2 ? ['amber', 'Too short', 'The flow separates early'] : S.fr > 5.5 ? ['amber', 'Long', 'Little form drag, more friction'] : ['green', 'Streamlined', 'Hardly any wake'], wire: ['red', 'Wake', 'Small, but badly shaped'], flat: ['green', 'No wake', 'Only friction'], pair: Math.abs(bD({ body: 'strut' }) / bD({ body: 'wire' }) - 1) < 0.08 ? ['amber', 'Same drag', 'Strut 10 cm, wire 6 mm'] : bD({ body: 'strut' }) < bD({ body: 'wire' }) ? ['red', 'The wire', 'has more drag'] : ['green', 'The strut', 'has more drag'] }[S.body];
  if (S.place === 'jn' && S.cfg === 'both') { const s = jnD().sep; c = s > 0.6 ? ['red', 'Separated corner', ''] : s > 0.3 ? ['amber', 'Some separation', 'in the corner'] : ['green', 'Attached flow', 'in the corner']; }
  if (S.place === 'ac' && S.chart === 'drag') { const d = acD(), s = d.di / d.d; c = s > 0.54 ? ['blue', 'Below V<sub>MD</sub>', 'Induced drag is larger'] : s < 0.46 ? ['red', 'Above V<sub>MD</sub>', 'Parasite drag is larger'] : ['green', 'Both equal', 'Minimum drag']; }
  const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const SL = [['#frSl', 'fr'], ['#vSl', 'v'], ['#v2Sl', 'v'], ['#lnSl', 'len'], ['#fiSl', 'fil'], ['#ktSl', 'kt']];
let slT = 0; for (const [id, k] of SL) $(id).addEventListener('input', e => { const v = +e.target.value; if (k === 'v') S.v = v; else if (k === 'fr' || k === 'fil') { act(k + ':' + v); return; } else S[k] = v; changed(); const n = performance.now(); if (n - slT > 60) { slT = n; syncUi(); } }), $(id).addEventListener('change', () => syncUi());
const TG = [['#smBtn', 'smoke'], ['#prBtn', 'press'], ['#tuBtn', 'tuft'], ['#foBtn', 'force'], ['#geBtn', 'gear'], ['#spBtn', 'spats'], ['#sbBtn', 'sb'], ['#diBtn', 'dirt'], ['#eqBtn', 'eq']]; for (const [id, k] of TG) $(id).addEventListener('change', e => { S[k] = e.target.checked; changed(); syncUi(); });
function syncUi() {
  buildViews(); const sv = (id, v) => { if (!$(id).matches(':active')) $(id).value = v; }; $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); const A = R.AC[S.ac]; $('#ktSl').min = A.kt[0]; $('#ktSl').max = A.kt[1]; S.kt = clamp(S.kt, A.kt[0], A.kt[1]);
  for (const [id, k] of SL) sv(id, S[k]); for (const [id, k] of TG) $(id).checked = S[k]; $('#geBox').hidden = S.ac === 'c172'; $('#spBox').hidden = S.ac !== 'c172'; $('#sbBox').hidden = S.ac !== 'a321';
  setOut('#frOut', f1(S.fr)); setOut('#vOut', S.v + ' m/s'); setOut('#v2Out', S.v + ' m/s'); setOut('#lnOut', Math.round(S.len * 100) + ' cm'); setOut('#fiOut', S.fil < 0.02 ? 'none' : Math.round(S.fil * 100) + ' %'); setOut('#ktOut', S.kt + ' kt'); if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Speed × 2', 'drag × 4'], ['Flat plate across the wind', 'C<sub>D</sub> ≈ 2.0'], ['Round bar', 'C<sub>D</sub> ≈ 1.2'], ['Streamlined strut', 'C<sub>D</sub> ≈ 0.07'], ['At V<sub>MD</sub>', 'parasite = induced'], ['More parasite drag', 'V<sub>MD</sub> lower']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const k = Math.tan(camera.fov * DEG / 2), pr = renderer.getPixelRatio(), us = h * pr / 2 / k; FL.px.value = 1.1 * k / h * (LOW ? 1.4 : 1); for (const m of smokeM.concat(WAKES, [bpM])) m.uniforms.uS.value = us; resize.us = us; const a0 = camera.aspect; camera.aspect = w / h; shiftView(); camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.05) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
function placeAll(dt) {
  FL.t.value += dt; const cab = S.place === 'bar' || S.place === 'pl'; if (cab) { keyL.position.set(2.5, 9, 7); keyL.target.position.set(0.3, 1.4, 0); } else { keyL.position.set(4, BIGY + 11, 8); keyL.target.position.set(0, BIGY, 0); } hemiL.intensity = TH.hemi * 0.55; keyL.intensity = TH.key * 0.95; if (S.place === 'bar') placeBar(dt); else if (S.place === 'pl') placePlate(dt); else if (S.place === 'jn') placeJoint(dt); else { placeAc(dt); if (WAKES._n !== WAKES.length) { WAKES._n = WAKES.length; for (const m of WAKES) m.uniforms.uS.value = resize.us || 400; } }
}
const CHART = () => S.place === 'bar' ? (S.body === 'strut' ? drawFine : drawBody) : S.place === 'pl' ? drawSkin : S.place === 'jn' ? drawJoint : S.chart === 'drag' ? drawDrag : drawParts;
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; const vis = id => { const e = $(id); return e && e.offsetParent !== null; }; for (const [id, f] of [['#boCv', drawBody], ['#fiCv', drawFine], ['#skCv', drawSkin], ['#joCv', drawJoint], ['#paCv', drawParts], ['#drCv', drawDrag]]) if (vis(id)) f(chartBase($(id))); lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  placeAll(dt); if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update(); if (camera.position.y < 0.3) camera.position.y = 0.3;
  if (BIG.visible) { const x = (camera.position.x - BD.position.x) / BD.scale.x; BD.children.forEach((c, i) => { c.visible = i < 3 ? x > -8.8 : x < 11.5; }); }   // Kamera im Rohr: diese Hälfte ausblenden, sonst sieht man nur Blech
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } updCall(); const D = phone() ? null : CHART(); tc.hidden = !D; if (D) D(small(tc)); }
  if (ARC.visible) setLabel(angL, 'Corner angle', 'about ' + Math.round(cornerAng() / 5) * 5 + '°'); renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.PDR.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const fresh = (p, o) => { const k = S.ac, kt = S.kt; Object.assign(S, DEF(), { ac: k, kt }, o); setPlace(p); }, TABP = { shape: () => { if (S.place !== 'bar') fresh('bar'); }, skin: () => { if (S.place !== 'pl') fresh('pl'); }, joint: () => { if (S.place !== 'jn') fresh('jn'); }, aircraft: () => { if (S.place !== 'ac') fresh('ac'); } };
Rahmen.init({ onTab: n => { if (TABP[n]) TABP[n](); changed(); syncUi(); }, onLayout: resize });
S.body = 'cyl'; setPlace('bar', 'all'); resize(); warm(LOW ? 90 : 150); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
