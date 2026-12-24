// Start: Zeit, selber entscheiden, Beschriftungen, Kameras, Werte oben rechts, Ansage, Menüs «Lab» und «Decide», Grösse, Bildschleife.
// In der Ansicht «Cabin» wird die Kabine in einem zweiten Durchgang gezeichnet.
const phone = () => matchMedia('(max-width:820px)').matches;
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Zeit: der Ablauf ist gerechnet, S.t ist die Stelle darin ---------- */
const endT = () => S.stop0 ? Math.min(S.stop0, durAll()) : durAll(), HOLD = 3; let hold = 0;
function advance(dt) {
  if (S.man) { manAdvance(dt * S.rate); placeAll(); return; }
  if (S.t >= endT()) { hold += dt; if (hold > (S.stop0 ? 0.8 : HOLD)) { hold = 0; S.t = S.t0; placeAll(); if (S.view !== 'side') jump(); return; } } else { hold = 0; S.t = Math.min(endT(), S.t + dt * S.rate); } placeAll();
}
hooks.push(() => { hold = 0; });
/* ---------- Ansage oben links: hängt nur von der Stelle im Ablauf ab ---------- */
const callEl = $('#call');
function callOf() {
  const s = F[0]; if (S.quiz || !s || !s.x) return null; if (S.cmp) return null; const x = s.x, u = s.tp === null ? -9 : x.t - s.tp, d = S.man ? MAN.td : s.fl.td;
  if (x.td) return d.k === 'land' ? ['blue', 'Landed', 'Parachute not used'] : d.k === 'ok' ? ['green', 'Touchdown', 'Down safely'] : ['red', 'Touchdown', d.k === 'hard' ? 'Too fast: hard impact' : 'Far too fast'];
  if (u >= 0) return x.torn ? ['red', 'Canopy', 'Torn: far too fast'] : u < SCH.tOut ? ['amber', 'Rocket', 'Lines run out'] : x.ph === 'fill' ? ['amber', 'Canopy opens', x.a < 0.3 ? 'Slider holds it back' : 'Slider comes down'] : x.ph === 'snub' ? ['blue', 'Canopy open', 'Hangs nose-low'] : x.cut && x.t - x.cut < 2.4 ? ['blue', 'Rear strap released', 'Tail drops'] : ['green', 'Under the canopy', 'Steady descent'];
  if (S.man) return manCall(); const k = s.fl.P.kind, T = x.t - s.fl.evT; if (k === 'climb' || k === 'turnback') return T < 0 ? ['blue', 'Climb', 'After take-off'] : ['red', 'Engine failure', 'Nose down, 92 kt']; if (k === 'spiral') return ['red', 'Spiral dive', 'Bank and speed grow']; if (x.ph === 'spin') return ['red', 'Spin', 'Falling fast']; if (k === 'glide') return ['amber', 'Engine out', 'Glide to a field']; return ['blue', 'Cirrus SR22', 'Level flight'];
}
function updCall() { const k = callOf(), key = k ? k.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; }

/* ---------- Selber entscheiden: dieselbe Rechnung, der Benutzer hat den Griff ---------- */
const padEl = $('#pad'); let manAcc = 0, manR = rng((Date.now() % 99991) + 11), cardOn = false;
function manStart() {
  quizOff(); const v = S.man ? S.view : 'follow'; if (S.man) manOff(); Object.assign(S, DEF, { man: true }); MAN = newMan(S.task, manR); manAcc = 0; cardOn = false;
  rebuild(); document.body.classList.add('man'); padEl.hidden = false; $('#manRes').hidden = true; go(v === 'side' ? 'follow' : v, true); syncUi(); padShow();
}
function manOff() { if (!S.man) return; S.man = false; padEl.hidden = true; document.body.classList.remove('man'); $('#manRes').hidden = true; }
function manAdvance(dt) { if (MAN.J.done && MAN.t > MAN.td.t + 14) return; manAcc += dt; while (manAcc >= DT) { manAcc -= DT; manStep(MAN, DT); } if (MAN.J.done && !cardOn) { cardOn = true; manCard(); } }
function manCall() { const k = S.task, l = F[0].l; if (k === 'spin') return MAN.ph === 'spin' ? ['red', 'Spin', 'Decide now'] : ['amber', 'Slow in the turn', 'Stall warning']; if (k === 'spiral') return ['red', 'Lost in cloud', l.ias > 140 ? 'Above 140 KIAS' : 'Speed rises']; return ['red', 'Engine failure', l.agl < 600 ? 'Below 600 ft' : l.agl < 2000 ? '600 to 2,000 ft' : 'Above 2,000 ft']; }
function manCard() { const J = MAN.J, e = $('#manRes'); e.hidden = false; e.innerHTML = `<h3 class="ar-h3">Your decision</h3><p class="mr ${J.ok ? 'ok' : 'bad'}">${J.ok ? 'Good decision' : 'Not the best way'}</p><table class="res">${J.rows.map(r => `<tr><td>${r[0]}</td><td${r[2] ? '' : ' class="bad"'}>${r[1]}</td></tr>`).join('')}</table>`; if (phone() && !$('[data-panel=fly]').hidden) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
const free = () => S.man && MAN.tp === null && !MAN.td && !['spin', 'spiral'].includes(S.task);
const CTRL = { pull: () => { if (MAN.tp === null && !MAN.td) pullNow(MAN); }, left: () => { if (free()) MAN.want.bank = MAN.want.bank > 0 ? 0 : -25; }, right: () => { if (free()) MAN.want.bank = MAN.want.bank < 0 ? 0 : 25; }, level: () => { if (free()) MAN.want.bank = 0; }, again: () => manStart() };
$$('#pad [data-c]').forEach(b => { b.addEventListener('click', () => { if (S.man) { CTRL[b.dataset.c](); if (!S.play) togglePlay(); padShow(); } }); b.addEventListener('contextmenu', e => e.preventDefault()); });
function padShow() { if (!S.man) return; const w = MAN.want, f = free(); for (const [k, v] of [['left', w.bank < 0], ['level', !w.bank], ['right', w.bank > 0]]) { const e = $(`#pad [data-c=${k}]`); e.setAttribute('aria-pressed', !!(f && v)); e.disabled = !f; } $('#pad [data-c=pull]').disabled = MAN.tp !== null || !!MAN.td; }

/* ---------- Beschriftungen im Bild ---------- */
const FAR = () => V(0, -99, 0), chAt = k => () => { const s = F[0], c = s && s.o.ch; return c && c.at && c.at[k] && c.e ? c.at[k].clone().multiplyScalar(0.001 * s.k).add(s.p) : FAR(); }, onAc = p => () => { const s = F[0]; return s ? s.p.clone().addScaledVector(s.f, p[0] / 1000).addScaledVector(s.u, p[1] / 1000).addScaledVector(s.r, p[2] / 1000) : FAR(); };
const u_ = () => { const s = F[0]; return !s || !s.x || s.tp === null ? -9 : s.x.t - s.tp; }, nah = () => near(S.view), gnd = () => F[0].x.ph === 'ground';
label('Handle', '', '#e3202c', onAc([GRIFF[0], GRIFF[1] + 0.03, 0]), () => inCab(S.view) && u_() < 1.5 || S.glass && nah() && u_() < 0, 1); label('Parachute and rocket', '', '#c65a0a', onAc([KASTEN[0], KASTEN[1] + 0.2, 0]), () => S.glass && nah() && u_() < 0, 2); label('Front strap', '', '#c65a0a', onAc([X(1.9), 0.38, 0.6]), () => S.glass && nah() && u_() < 0, 3); label('Rear strap', '', '#c65a0a', onAc([X(4.62), 0.5, 0.16]), () => S.glass && S.view === 'close' && u_() < 0, 5);
label('Rocket', '', '#64748b', chAt('rock'), () => nah() && u_() > 0.15 && u_() < SCH.tOut + 0.6, 1); label('Packed canopy', '', '#c65a0a', chAt('bag'), () => nah() && u_() > 0.5 && u_() < SCH.tOut, 2); label('Slider', '', '#334155', chAt('ring'), () => ['follow', 'above'].includes(S.view) && u_() > SCH.tOut + 0.4 && !gnd(), 2); label('Canopy', '', '#c65a0a', chAt('cap'), () => nah() && u_() > SCH.tOut + 0.8, 3);
label('Line cutter', '', '#e3202c', chAt('cut'), () => ['close', 'front'].includes(S.view) && u_() > 3 && !F[0].x.cut, 1); label('Front strap', '', '#c65a0a', chAt('strapF'), () => ['close', 'front'].includes(S.view) && u_() > 3 && !gnd(), 2); label('Rear strap', '', '#c65a0a', chAt('strapB'), () => ['close', 'front'].includes(S.view) && u_() > 3 && F[0].x.cut > 0 && !gnd(), 3);
const sideTop = s => { const c = s.o.ch, p = s.p.clone(); if (c.e && u2(s) > 0.5) return p.add(c.at.cap ? c.at.cap.clone().multiplyScalar(0.001 * s.k) : V(0, 0, 0)).add(V(0, 0.002, 0)); return p.add(V(0, 0.003 * s.k, 0)); }, u2 = s => s.tp === null ? -9 : s.x.t - s.tp;
const lbP = [0, 1, 2].map(i => label('', '', '#888', () => F[i] ? sideTop(F[i]) : FAR(), () => !!F[i] && S.view === 'side' && F.length > 1, 1)), lbQ = [0, 1, 2].map(i => label('Pull', '', '#e3202c', () => PULLP[i] || FAR(), () => S.view === 'side' && !!PULLP[i] && F.length === 1, 4)), lbT = [...Array(9)].map((_, i) => label('', '', '#64748b', () => LADT[i] ? LADT[i].p : FAR(), () => S.view === 'side' && !!LADT[i], 6));
// Namen und Höhen wechseln laufend: vom Filter «Few» ausnehmen, bei «Off» trotzdem ausblenden
for (const o of [...lbP, ...lbQ, ...lbT]) { const f = o.show; o.d.setAttribute('data-ar-keep', ''); o.show = () => f() && !document.body.classList.contains('ar-fk-off'); }
function names() { F.forEach((s, i) => { if (S.man || i > 2) return; lbP[i].d.style.setProperty('--c', s.col); setLabel(lbP[i], s.name, s.x.td ? KT[s.fl.td.k] : f10(s.l.agl) + ' ft'); }); LADT.forEach((q, i) => { if (lbT[i]) setLabel(lbT[i], q.f ? fmt(q.f) + ' ft' : 'Ground'); }); }

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Path'], ['follow', 'Whole'], ['close', 'Close'], ['above', 'Above'], ['ground', 'Ground'], ['cabin', 'Cabin'], ['crew', 'Crew']];
$('#camSeg').innerHTML = VIEWS.map(([v, w]) => `<button type="button" data-v="${v}">${w}</button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const hudOn = () => { const h = $('#hud'); return h && getComputedStyle(h).display !== 'none' ? h.offsetWidth + 16 : 0; };
function frame(c, k) { const hw = hudOn(); if (!hw) return c; const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize().multiplyScalar(hw / 2 * D * PX.k * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) }; }
// Wie weit Schirm und Flugzeug auseinander sind (0 vor dem Zug, 1 mit gestreckten Leinen); weich, damit die Kamera ruhig bleibt
const stretch = s => { const u = u2(s); return u < 0 ? 0 : sstep(0.1, SCH.tOut + 0.4, u); };
function anchor() {                                    // worum sich die Kamera dreht (km)
  const s = F[0], v = S.view, p = s.p.clone(); if (v === 'side' || inCab(v) || v === 'close' || v === 'front') return p; const c = s.o.ch.c, q = stretch(s); if (c && s.o.ch.e) p.addScaledVector(c, 0.001 * q * (v === 'above' ? 0.75 : 0.52)); return p;
}
const hdgA = s => { const f = s.f, h = Math.hypot(f.x, f.z); return h > 0.25 ? Math.atan2(f.x, -f.z) : (S.man ? MAN.P.hdg : s.fl.P.hdg) * DEG; };
function camPose(id) {
  const asp = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.1 : 1, 1.25 / asp), s = F[0], t = anchor(), u = V(0, 1, 0), hd = (S.man ? 90 : s.fl.P.hdg) * DEG, d = V(Math.sin(hd), 0, -Math.cos(hd)), n = V(Math.cos(hd), 0, Math.sin(hd)), P = (x, y, z) => ({ t: t.clone(), p: t.clone().addScaledVector(d, x / 1000 * f).addScaledVector(u, y / 1000 * f).addScaledVector(n, z / 1000 * f) });
  if (id === 'close') return S.glass ? (t.addScaledVector(d, -0.0013), frame(P(3.5, 3.4, 13.5), 0.4)) : frame(P(4.5, 2.6, 14), 0.4); if (id === 'front') return frame(P(13, 2.2, 5), 0.4); if (id === 'follow') { const q = 0.36 + 0.64 * Math.max(stretch(s), S.stop0 && S.stop0 < 6 ? 0.8 : u2(s) < 0 && s.tp !== null ? 0.45 : 0); if (S.man) t.addScaledVector(u, (phone() ? -0.007 : -0.004) * q); return frame(P(14 * q, 6 * q, 56 * q), phone() ? 0.7 : 0.45); } if (id === 'above') return frame(P(-16, 38, 24), 0.4);
  if (id === 'ground') { const e = S.man || !s.fl.td ? s.x.x : at(s.fl, s.fl.td.t).x, X0 = e[0] + 34, Z0 = e[2] + 62 * f, y = gndY(X0, Z0) / 1000 + 0.0022; return { p: V(X0 / 1000, y, Z0 / 1000), t }; }
  if (inCab(id)) return { p: t.clone(), t: t.clone().addScaledVector(d, 0.02) };
  // Ganzer Weg von Süden, leicht von oben; Höhenleiter links mit im Bild
  const b = boxAll(), v = Math.tan(20 * DEG), hf = 1 - hudOn() / stage.clientWidth * (phone() ? 0.35 : 0.85), h = (b.y1 - b.g + 0.05) / 2, w = (b.x1 - b.x0) / 2 * 1.1 + 0.075, D = Math.max(h * 1.5 / v, w / (v * asp * hf)) + 0.02; KFAR = clamp((phone() ? 26 : 34) * 2 * v / (stage.clientHeight || 1) * D / 0.0118, 1, 4); const c = V((b.x0 + b.x1) / 2 - 0.02, b.g + h * 0.86, HOME.z); return frame({ t: c, p: c.clone().add(V(-D * 0.06, D * 0.12, D)) }, 0.9);
}
let tw = null, lastAnchor = null;
function setFov() { const f = S.view === 'crew' ? 82 : inCab(S.view) ? (camera.aspect < 1.2 ? 74 : 64) : 40; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function jump() { lastAnchor = null; go(S.view, true); }
function go(id, instant) {
  if (S.man && id === 'side') id = 'follow'; const v0 = S.view, old = lastAnchor; S.view = id; setFov(); controls.enabled = !inCab(id) && id !== 'ground'; for (const e of [stage, document.body]) e.classList.toggle('cab', inCab(id)); $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === id); if (b.dataset.v === 'side') b.hidden = S.man; }); { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
  if (id !== 'side') KFAR = 1; const c = camPose(id); placeAll(); camera.up.set(0, 1, 0); lastAnchor = anchor(); const far = id === 'side' || v0 === 'side' || inCab(v0) || inCab(id) || id === 'ground' || v0 === 'ground' || !old; if (id === 'side') paths();
  if (instant || far || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (controls.enabled) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(old), t0: controls.target.clone().sub(old), s: performance.now(), d: 900 };
}
const FX = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)), _q = new T.Quaternion(), EYE = V(X(3.72), 0.56, 0.03), EYE2 = V(X(1.98), 0.56, 0.05), BX = new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2, 0));
function followCam(now) {
  const v = S.view, s = F[0]; if (v === 'side') return;
  if (inCab(v)) { s.g.updateMatrixWorld(true); camera.position.copy(v === 'crew' ? EYE2 : EYE).applyMatrix4(s.g.matrixWorld); camera.quaternion.copy(s.g.quaternion).multiply(v === 'crew' ? BX : FX).multiply(_q.setFromAxisAngle(V(1, 0, 0), (v === 'crew' ? -25 : -2) * DEG)); camera.updateMatrixWorld(); return; }
  if (v === 'ground') { const c = camPose(v); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); camera.fov = clamp(2 * Math.atan(0.021 / c.p.distanceTo(c.t)) / DEG, 12, 46); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); return; }
  const an = anchor(); if (tw) { const c = camPose(v), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.copy(tw.p0.clone().lerp(c.p.clone().sub(an), e)).add(an); controls.target.copy(tw.t0.clone().lerp(c.t.clone().sub(an), e)).add(an); camera.lookAt(controls.target); lastAnchor = an; if (u >= 1) tw = null; return; }
  const d = an.clone().sub(lastAnchor || an); lastAnchor = an; camera.position.add(d); controls.target.add(d); 
  if (v === 'follow') { const q = stretch(s), k0 = zoomQ; zoomQ = q; if (k0 !== null && q > k0 && !S.stop0) { const a = 0.36 + 0.64 * Math.max(k0, 0.45), b = 0.36 + 0.64 * Math.max(q, 0.45); camera.position.sub(controls.target).multiplyScalar(b / a).add(controls.target); } } else zoomQ = null; controls.update();
}
let zoomQ = null;

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const s = F[0], l = s.l; if (F.length > 1) return '<tr><th></th><th>Height</th><th>Sinking</th><th>Load</th></tr>' + F.map(q => `<tr><td><i class="c" style="--c:${q.col}"></i></td><td>${f10(q.l.agl)} ft</td><td>${q.x.td ? '0' : fmt(Math.max(0, Math.round(-q.l.vs / 100) * 100))}</td><td>${q.x.n.toFixed(1)} g</td></tr>`).join('');
  const u = u2(s), fast = u < 0 && l.ias > AC.vpd + 0.5; return row('Height above ground', f10(l.agl) + ' ft', S.man && u < 0 && l.agl < 600 ? 'bad' : 'ok') + row('Sinking', s.x.td ? '0 ft/min' : f10(Math.max(0, -l.vs)) + ' ft/min') + row('Speed', kt(l.ias), fast ? 'bad' : 'ok') + (u < 0 ? '' : row('Since the pull', u.toFixed(1) + ' s') + row('Canopy open', Math.round(s.x.a * 100) + ' %') + row('Load', s.x.n.toFixed(1) + ' g', 0, 1) + row('Nose', lesPitch(l.pitch), 0, 1));
}
const lesPitch = p => Math.abs(p) < 2 ? 'level' : Math.round(Math.abs(p)) + '° ' + (p > 0 ? 'up' : 'down');
const HT = { loss: 'Level flight and spin', low: 'Height of the pull', wait: 'Time before the pull', speed: 'Speed at the pull', air: 'Density of the air', mass: 'Weight', wind: 'Wind', back: 'After an engine failure' };

/* ---------- Zeitregler mit den Phasen des eigenen Flugzeugs ---------- */
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.t = S.t0 + tSl.value / 1000 * (endT() - S.t0); S.play = false; hold = 0; placeAll(); jump(); playShow(); if (LES && LES.current >= 0) lesAfter(); });
let phK = ''; function phases() {
  const k = [fleetId, S.t0, S.stop0, S.view === 'side'].join(); if (k === phK) return; phK = k; const lg = $('#legend'); if (S.man || !FL[0]) { lg.hidden = true; return; } const f = FL[0], n = 100, G = []; let p0 = ''; for (let i = 0; i <= n; i++) { const p = phaseOf(f, Math.min(f.dur, S.t0 + i / n * (endT() - S.t0))); if (p !== p0) { if (p0) G.push(`${PHN[p0][1]} ${i / n * 100}%`); G.push(`${PHN[p][1]} ${i / n * 100}%`); p0 = p; } } G.push(`${PHN[p0][1]} 100%`); tSl.style.setProperty('--ph', `linear-gradient(90deg,${G.join(',')})`);
  const all = new Set(); for (const q of FL) for (let i = 0; i < q.L.length; i += 4) all.add(q.L[i].ph); lg.hidden = S.view !== 'side'; lg.innerHTML = Object.keys(PHN).filter(p => all.has(p) && p !== 'ground').map(p => `<span><i style="--c:${PHN[p][1]}"></i>${PHN[p][0]}</span>`).join('');
}
/* ---------- Menüs «Lab» und «Decide» ---------- */
const KIND = [['level', 'Level flight'], ['climb', 'Engine failure in the climb'], ['spin', 'Spin'], ['spiral', 'Spiral dive']], SL = { agl: ['#aglSl', v => fmt(v) + ' ft above ground'], ias: ['#iasSl', v => v + ' KIAS' + (v > AC.vpd ? ', above VPD' : '')], pull: ['#pullSl', v => v + ' s after the event'], wind: ['#windSl', v => v + ' kt'], m: ['#mSl', v => fmt(v) + ' lb'], da: ['#daSl', v => 'air of ' + fmt(v + 1440) + ' ft'] };
$('#kindPick').innerHTML = KIND.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); $$('#kindPick button').forEach(b => b.addEventListener('click', () => lab({ kind: b.dataset.k, ias: { level: 100, climb: 91, spin: 75, spiral: 118 }[b.dataset.k], pull: b.dataset.k === 'spin' ? 3 : 2 })));
const LAB0 = { kind: 'level', agl: 1000, ias: 100, pull: 2, wind: 0, da: 0, m: 3600 }, LABK = Object.keys(LAB0);
function lab(o) { const v = S.view, k = {}; for (const q of LABK) k[q] = S.cmp || S.t0 || S.stop0 || S.pull > 90 ? LAB0[q] : S[q]; setup({ ...k, ...o, view: v }); }
let slT = 0; for (const k in SL) $(SL[k][0]).addEventListener('input', e => { const v = +e.target.value; setOut(SL[k][0] + 'O', SL[k][1](v)); clearTimeout(slT); slT = setTimeout(() => lab({ [k]: v }), 140); });
function labTable() {
  const f = FL[0]; if (!f || S.cmp || S.man) return ''; const r = (a, b, bad) => `<tr><td>${a}</td><td${bad ? ' class="bad"' : ''}>${b}</td></tr>`, d = f.td, p = f.ev.pull ? look(at(f, f.ev.pull)) : null; if (!d) return r('Result', 'still in the air');
  return r('Result', KT[d.k], d.k === 'crash' || d.k === 'hard') + (p ? r('Height at the pull', f10(p.agl) + ' ft') + r('Speed at the pull', kt(p.ias) + (p.ias > AC.vpd + 0.5 ? ', above VPD' : ''), p.ias > AC.vpd + 0.5) + r('Height lost', f.loss ? f10(f.loss) + ' ft' : 'more than there was', !f.loss) + (f.lossS ? r('From the start of the spin', f10(f.lossS) + ' ft') : '') + r('Highest load', f.nmax.toFixed(1) + ' g') + r('Time to touchdown', Math.round(d.t - f.ev.pull) + ' s') : r('Pull', 'too late, already down', true)) + r('Sink rate at the ground', f10(d.vs) + ' ft/min', d.vs > 1950) + r('Same as a fall from', ((d.vs * FPM) ** 2 / 2 / G0 / FTM).toFixed(0) + ' ft') + r('Drift speed', kt(d.gs));
}
$('#taskPick').innerHTML = Object.keys(TASKS).map(k => `<button type="button" data-k="${k}">${TASKS[k].n}<small>${TASKS[k].s}</small></button>`).join('');
$$('#taskPick button').forEach(b => b.addEventListener('click', () => { S.task = b.dataset.k; if (S.man) manStart(); else syncUi(); })); $('#manBtn').addEventListener('click', () => { if (S.man) setup({ view: 'follow' }); else manStart(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function playShow() { const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); }
function togglePlay() { S.play = !S.play; if (S.play && !S.man && S.t >= endT()) { S.t = S.t0; placeAll(); jump(); } syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const R = S.man ? [0.5, 1] : [0.25, 0.5, 1, 2]; S.rate = R.find(r => r > S.rate) || R[0]; syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.repeat) return; const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'level', p: 'pull', P: 'pull' }[e.key];
  if (S.man && k) { CTRL[k](); padShow(); e.preventDefault(); e.stopImmediatePropagation(); return; } if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
}, true);
function syncUi() {
  $$('#kindPick button').forEach(b => b.setAttribute('aria-pressed', !S.cmp && b.dataset.k === S.kind)); $$('#taskPick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.task)); for (const k in SL) { const v = Math.min(S[k], +$(SL[k][0]).max); $(SL[k][0]).value = v; setOut(SL[k][0] + 'O', SL[k][1](v)); } $('#iasSl').disabled = S.kind !== 'level';
  const mb = $('#manBtn'); mb.textContent = S.man ? 'Stop' : 'Start'; mb.classList.toggle('prim', !S.man); playShow(); setOut('#rateBtn', '×' + ({ 0.25: '¼', 0.5: '½' }[S.rate] || S.rate)); setOut('#hudT', S.man ? TASKS[S.task].n : HT[S.cmp] || 'Cirrus SR22'); setOut('#labTbl', labTable());
  document.body.classList.toggle('quiz-on', !!S.quiz); padShow(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } charts(); dirty = true;
}
function buildInfo() { $('#specs').innerHTML = [['Height loss, level flight, G5', '561 ft'], ['Height loss, one-turn spin, G5', '1,081 ft'], ['Highest demonstrated speed VPD', '140 KIAS'], ['Sink rate under the canopy', '< 1,700 ft/min'], ['Canopy, G5', '65 ft (19.8 m)'], ['Maximum mass, G5', '3,600 lb (1,633 kg)']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setFov(); if (F.length && lastAnchor && (S.view === 'side' || Math.abs(a - w / h) > 0.08)) go(S.view, true); charts(); dirty = true; }
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, hudW = -1, cabOn = false, glassOn = null;
renderer.autoClear = false;
function cabin() { if (cabOn) return; cabOn = true; const g = POOL[0].g; g.traverse(o => o.layers.enable(1)); POOL[0].ch.G.traverse(o => o.layers.enable(1)); const l = new T.PointLight(0xffffff, 0.35, 0.006, 1); l.position.set(X(3.5), 0.55, 0); l.layers.set(1); g.add(l); scene.traverse(o => { if (o.isLight && !o.isPointLight) o.layers.enable(1); }); }
// Haut durchsichtig: Rumpf und Flügel werden Glas, Fensterglas und Innenhaut fallen weg
function see() { AC3.straps.visible = S.glass && near(S.view) && u_() < SCH.tOut * 0.8; const on = S.glass && near(S.view); if (glassOn === on) return; glassOn = on; const m = AC3.mats; for (const q of [m.skin, m.white]) { q.transparent = on; q.opacity = on ? (q === m.skin ? 0.32 : 0.5) : 1; q.depthWrite = !on; q.alphaTest = !on && q === m.skin ? 0.5 : 0; q.needsUpdate = true; } AC3.liner.visible = !on; AC3.lid.visible = !on; AC3.hole.visible = !on; }
function render(now) {
  if (S.view === 'side') { const w = hudOn(); if (w !== hudW && lastAnchor) go('side', true); hudW = w; }
  const cab = inCab(S.view), s = F[0], H = s.g, side = S.view === 'side'; if (cab) cabin(); followCam(now); if (side) controls.update(); see(); if (glassOn) { AC3.lid.visible = false; AC3.hole.visible = false; } else AC3.hole.visible = true;
  const low = hAt(camera.position.x, camera.position.z); if (!cab && S.view !== 'ground' && camera.position.y < low + 0.0012) { camera.position.y = low + 0.0012; camera.lookAt(controls.target); }
  terrU.uT.value = now / 1000 % 1000; skyU.uHigh.value = 0.4; terrU.uFogD.value = 0.0125; paths(); names(); F.forEach((q, i) => { q.g.visible = side || i === 0; q.o.ch.G.visible = q.o.ch.G.visible && (side || i === 0); });
  terrLod(); CU.step(); { const c = near(S.view) && camera.position.y - low < 0.12, h = H.position; TREES.U.uA.value.set(c ? h.x : 99, c ? h.z : 99); TREES.U.uK.value.set(c ? camera.position.x : 99, c ? camera.position.z : 99); } TREES.step(camera.position); if (cab) screens(); const nr = clamp(Math.min(Math.max(0.0006, camera.position.y - low) * (S.view === 'ground' ? 0.4 : 1), cab ? 9 : camera.position.distanceTo(side ? controls.target : H.position)) * 0.06, 0.0003, 1.2);
  if (Math.abs(nr - camera.near) > camera.near * 0.1 || camera.far < 1) { camera.near = nr; camera.far = 260; camera.updateProjectionMatrix(); }
  const chv = s.o.ch.G.visible, shv = s.o.sh.visible; renderer.clear(); if (cab) { H.visible = false; s.o.ch.G.visible = false; } renderer.render(scene, camera); H.visible = true;
  if (cab) { s.o.ch.G.visible = chv; const n0 = camera.near; camera.layers.set(1); camera.near = 0.00008; camera.far = 0.09; camera.updateProjectionMatrix(); renderer.clearDepth(); renderer.render(scene, camera); camera.layers.set(0); camera.near = n0; camera.far = 260; camera.updateProjectionMatrix(); } void shv;
  updLabels(); updCall(); phases(); if (!S.man) { const v = String(Math.round((S.t - S.t0) / Math.max(0.1, endT() - S.t0) * 1000)); if (tSl.value !== v && (document.activeElement !== tSl || S.play)) tSl.value = v; setOut('#tOut', S.t.toFixed(1) + ' s'); }
}
function tick(now) {
  if (!window.CAPS_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) { advance(dt); moveParts(dt * S.rate); } else moveParts(0); render(now);
  if (now - lastUi > 120) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (S.man) padShow(); if (LES && LES.current >= 0) lesAfter(); else charts(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 40; controls.minDistance = 0.004; controls.maxPolarAngle = Math.PI * 0.85; camera.far = 260; camera.updateProjectionMatrix();
rebuild(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) quizOff();
  if (n !== 'fly' && S.man) { manOff(); if (n === 'lessons' && LES.current >= 0) setupLesson(LES.current); else setup({ view: 'follow' }); }
  if (n === 'lab' && (S.cmp || S.t0 || S.stop0 || S.pull > 90)) setup({ ...LAB0, view: 'side' }); if (n === 'lessons' && LES.current >= 0) { const o = lessonItems[LES.current].set; if (Object.keys(DEF).some(k => !['rate', 'play', 'glass'].includes(k) && (o[k] === undefined ? DEF[k] : o[k]) !== S[k])) setupLesson(LES.current); } syncUi();
}, onLayout: resize });
if (LES.current < 0) setup({ view: 'follow', agl: 1200 });
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
