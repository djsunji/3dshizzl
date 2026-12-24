// Reiter By hand: die Person dreht die Scheibe, den Ring und den Schieber selbst, liest ab und tippt die Zahl. Geprüft werden Einstellung und Ablesung getrennt.
const HT = { rnd: rng((Date.now() & 0xffff) + 31), q: null, grp: 'std', done: false, ok: 0, n: 0 };
const HPOOL = { std: ['time', 'gs', 'dist', 'fuel', 'flow'], unit: ['conv', 'mass'], air: ['tas', 'mach', 'da', 'true'], wind: ['hdg', 'wind', 'xw'] };
$('#hGrp').innerHTML = TG.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#hGrp [data-k]').forEach(b => b.addEventListener('click', () => { HT.grp = b.dataset.k; newHand(); }));
function newHand() {
  let q, i = 0; do q = makeQuestion(HT.rnd, HT.grp); while (++i < 300 && (!HPOOL[HT.grp].includes(q.id) || q.id === 'tas' && TASK.tas.val(q.v) > 300 || HT.q && q.id === HT.q.id && HPOOL[HT.grp].length > 1)); HT.q = q; HT.done = false;
  Object.assign(HANDS, { th: 0, line: 0, ring: 0, y: q.id === 'xw' ? -GRID0 : -12, sd: q.id === 'xw' ? 'G' : q.v.tas > 250 ? 'H' : 'L', dot: null, drag: null }); S.ms = null; S.mode = 'hand'; S.task = q.id; S.v = q.v; S.hide = true; S.st = 0; S.play = false; solve(); $('#hNum').value = $('#hNum2').value = ''; $('#hRes').hidden = true; go('face'); syncUi();
}
function handUi() {
  $$('#hGrp [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === HT.grp)); if (S.mode !== 'hand' && !HT.done || !HT.q) return; const q = HT.q, w = !!TASK[q.id].wind, two = q.id === 'hdg' || q.id === 'wind';
  setOut('#hQ', q.q); setOut('#hUnit', two || w && q.id !== 'xw' ? '°' : unitOf(TASK[q.id], q.v)); $('#hNum').placeholder = two ? TASK[q.id].name : 'Your reading'; $('#hRow2').hidden = !two; $('#hNum2').placeholder = q.id === 'wind' ? 'Wind speed' : 'Groundspeed';
  setOut('#hHow', w ? `Drag the <b>ring</b> to turn it and the <b>slide</b> to move it. <b>Tap</b> inside the ring to mark the cross.${q.id === 'xw' ? ' The squared grid is ready.' : ''}` : 'Drag the <b>disc</b> to turn it. Drag on the <b>outer scale</b> to move the white line.');
  $('#hNudge').hidden = HT.done; $('#hSlide').hidden = !w || HT.done; $('#hCheck').hidden = HT.done; $('#hNum').disabled = $('#hNum2').disabled = HT.done;
  $$('#hSlide [data-sd]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sd === HANDS.sd)); setOut('#hScore', HT.n ? `${HT.ok} of ${HT.n} right` : 'No answers yet');
}
$$('#hNudge [data-n]').forEach(b => b.addEventListener('click', () => { const n = +b.dataset.n; if (isWind()) HANDS.ring = w360(HANDS.ring - n * 2); else HANDS.th = w360(HANDS.th + n * 0.5); goals(); dirty = true; }));
$$('#hSlide [data-sd]').forEach(b => b.addEventListener('click', () => { const v = -HANDS.y / cmKt(); HANDS.wasG = HANDS.sd === 'G'; HANDS.sd = b.dataset.sd; HANDS.y = HANDS.sd === 'G' ? -GRID0 : -clamp(HANDS.wasG ? (HANDS.sd === 'H' ? 400 : 120) : v, SL[HANDS.sd].a, SL[HANDS.sd].b) * SL[HANDS.sd].k; NOW.s = HANDS.y; goals(); syncUi(); }));
$('#hNew').addEventListener('click', newHand); $('#hCheck').addEventListener('click', checkHand); for (const id of ['#hNum', '#hNum2']) $(id).addEventListener('keydown', e => { if (e.key === 'Enter' && !HT.done) checkHand(); });
const readNum = id => { const s = $(id).value.trim().replace(/[\s']/g, '').replace(/,(?=\d{3}\b)/g, '').replace(',', '.').replace('−', '-'); return s === '' ? NaN : +s; };
function checkHand() {
  const q = HT.q, t = TASK[q.id], x = readNum('#hNum'), y = readNum('#hNum2'), two = !$('#hRow2').hidden, box = $('#hRes'); box.hidden = false; if (!isFinite(x) || two && !isFinite(y)) { box.className = 'verd bad'; box.innerHTML = 'Type your reading first, only the number.'; return; }
  const X = t.val(q.v), Y = t.val2 ? t.val2(q.v) : 0, st = t.steps(q.v), last = st[st.length - 1]; let ok, why = '';
  if (two) { const tolA = q.id === 'wind' ? 5 : 2; ok = Math.abs(w180(x - X)) <= tolA && Math.abs(y - Y) <= Math.max(3, Y * 0.015); }
  else ok = Math.abs(x - X) <= Math.max(X * 0.02, q.id === 'xw' ? 1.5 : q.id === 'da' ? 350 : 0);
  if (!ok) {
    const set = t.wind ? w180(HANDS.ring - last.th) : w180(HANDS.th - last.th), near = Math.abs(set) < (t.wind ? 2.5 : 1.6), pow = x > 0 && !two ? L10(x / X) : 0;
    if (!two && Math.abs(pow) > 0.9 && Math.abs(pow - Math.round(pow)) < 0.01) why = 'The digits are right, but the <b>decimal point</b> is not. Estimate in your head first.';
    else if (near) why = t.wind && last.dot && !HANDS.dot ? 'The ring is right, but there is no cross.' : 'Your setting is right. The <b>reading</b> is wrong: check the ring and the divisions.';
    else why = 'The <b>setting</b> is not right yet. Watch the steps on the computer.';
  }
  HT.done = true; HT.n++; if (ok) HT.ok++; box.className = 'verd' + (ok ? '' : ' bad'); box.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${ans(q.id, q.v)}.${ok ? '' : ' ' + why}`;
  S.mode = 'calc'; S.hide = false; NOW.th = HANDS.th; NOW.ring = HANDS.ring; solve(); S.play = true; setStep(0);
}
/* ---------- Greifen ---------- */
const ray = new T.Raycaster(), plS = new T.Plane(), nrm = V(0, 0, 0), hitP = V(0, 0, 0), m2 = new T.Vector2();
function onDevice(e) {   // Punkt auf der oberen Seite des Rechners in cm (x, y) der sichtbaren Seite
  const r = cv.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(m2, camera); const G = isWind() ? BACK : FLIP; nrm.set(0, 0, 1).transformDirection(G.matrixWorld); plS.setFromNormalAndCoplanarPoint(nrm, G.localToWorld(V(0, 0, ZA))); if (!ray.ray.intersectPlane(plS, hitP)) return null; const p = G.worldToLocal(hitP.clone()); return { x: p.x, y: p.y, r: Math.hypot(p.x, p.y), a: w360(atan2d(p.x, p.y)) };
}
const ptrs = new Set();
cv.addEventListener('pointerdown', e => {
  ptrs.add(e.pointerId); if (S.mode !== 'hand' || !S.hide) return; if (ptrs.size > 1) { if (HANDS.drag) { HANDS.drag = null; controls.enableRotate = controls.enablePan = true; } return; } const p = onDevice(e); if (!p) return; const w = isWind(); let k = null;
  if (w) k = p.r > RC && p.r < 6.6 ? 'ring' : p.r <= RC || Math.abs(p.x) < 6 && Math.abs(p.y) < 20 ? 'slide' : null; else k = p.r < RB ? 'disc' : p.r < 8.6 ? 'line' : null; if (!k) return;
  HANDS.drag = { k, p0: p, a: p.a, id: e.pointerId, moved: 0, th: HANDS.th, ring: HANDS.ring, y: HANDS.y, sx: e.clientX, sy: e.clientY }; controls.enableRotate = controls.enablePan = false; if (k === 'line') { HANDS.line = p.a; goals(); dirty = true; } try { cv.setPointerCapture(e.pointerId); } catch (x) {}
}, true);
cv.addEventListener('pointermove', e => {
  const d = HANDS.drag; if (!d) { if (S.mode === 'hand' && S.hide && e.pointerType === 'mouse') { const p = onDevice(e); cv.style.cursor = p && p.r < 8.6 ? 'grab' : ''; } return; } if (e.pointerId !== d.id) return; const p = onDevice(e); if (!p) return; d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.sx, e.clientY - d.sy)); if (d.moved < 4) return;
  const da = w180(p.a - d.a); d.a = p.a; if (d.k === 'disc') HANDS.th = w360(HANDS.th + da); else if (d.k === 'ring') HANDS.ring = w360(HANDS.ring - da); else if (d.k === 'line') HANDS.line = p.a; else { const L = HANDS.sd === 'G' ? [-6, 2] : [-SL[HANDS.sd].b * SL[HANDS.sd].k, -SL[HANDS.sd].a * SL[HANDS.sd].k]; HANDS.y = clamp(d.y + p.y - d.p0.y, L[0], L[1]); } goals(); dirty = true;
});
function drop(e) { ptrs.delete(e.pointerId); const d = HANDS.drag; if (!d || e.pointerId !== d.id) return; HANDS.drag = null; controls.enableRotate = controls.enablePan = true; if (e.type === 'pointerup' && d.moved < 4 && d.k === 'slide' && d.p0.r < RC) HANDS.dot = { ang: w360(d.p0.a + HANDS.ring), d: d.p0.r / cmKt() }; goals(); if (S.view === 'read' && d.k === 'line') go('read'); dirty = true; }
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
