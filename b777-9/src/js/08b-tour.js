/* ====================== RUNDGANG: DIE BESONDERHEITEN DER 777-9 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'The longest airliner', tag: 'Dimensions', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'At 76.73 m long, the 777-9 replaces the 747-8 as the longest airliner. The orange outline shows an A321neo at the same stop position for comparison.',
    html: '<p>The 777X is the third generation of the 777: a stretched 777-300ER fuselage with a new wing, new engines and a 787-style cabin. Boeing is developing two versions, the 777-9 for passengers and the 777-8F as a freighter.</p><dl class="facts"><div><dt>Length</dt><dd>76.73 m</dd></div><div><dt>Wingspan</dt><dd>71.75 m (64.85 m folded)</dd></div><div><dt>Height</dt><dd>19.53 m</dd></div><div><dt>Maximum take-off mass</dt><dd>351.5 t</dd></div><div><dt>Maximum landing mass</dt><dd>266.3 t</dd></div><div><dt>Fuel</dt><dd>197,356 L</dd></div><div><dt>Range</dt><dd>approx. 13,500 km</dd></div><div><dt>Seats</dt><dd>426 typical in 2 classes</dd></div></dl><p class="fine">As of December 2026: certification is under way; Boeing expects the first delivery in 2027.</p>' },
  { name: 'Folding wingtips', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' }, act: 'fold',
    kurz: 'The outer 3.45 m of each wing fold up on the ground. In flight the 777-9 has the span of a code F aircraft, at the gate that of a 777-300ER.',
    html: '<p>A long, slender wing has little induced drag, but 71.75 m of span would not fit the gates and taxiways built for the 777 (ICAO code E: span below 65 m). Boeing therefore hinges the raked tips: folded, the span is 64.85 m.</p><ol class="steps"><li>Parked and taxiing, the tips stand up. Tap the button to move them.</li><li>Before take-off the crew extends them; pins lock the hinge. If the tips are not extended and locked, the take-off configuration warning sounds.</li><li>In flight they cannot fold: the mechanism is locked and without power.</li><li>After landing the tips fold again once the aircraft has slowed down.</li></ol><ul class="exam"><li>More span at the same wing area ⇒ higher aspect ratio ⇒ lower induced drag, most of all in the climb and at high mass.</li><li>The tips are raked (swept back more strongly) instead of carrying winglets, as on the 787 and 777-300ER.</li><li>There is no fuel, no slat and no control surface in the folding part, so nothing but the hinge, actuator and locks crosses the fold.</li></ol>' },
  { name: 'The CFRP wing', tag: '57', view: 'top', preset: 'struktur', set: { phase: 'park', foldCmd: 0 },
    kurz: 'The wing is built of carbon-fibre-reinforced plastic, longer and thinner than on the 777 and with a higher aspect ratio.',
    html: '<p>CFRP allows a more slender shape with the same strength; spars and skins are cured in autoclaves in a purpose-built hall in Everett. The leading edge is swept about 33°, the trailing edge almost straight inboard (Yehudi) so that the landing gear has room and the inboard flaps are large.</p><ul class="exam"><li>Higher aspect ratio ⇒ lower induced drag ⇒ less fuel burn in climb and cruise.</li><li>Thinner aerofoil ⇒ higher critical Mach number possible, but less tank volume per metre.</li><li>A long wing twists more: that is why the most important aileron (flaperon) is inboard.</li></ul>' },
  { name: 'GE9X: the largest engine', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'The fan measures 3.40 m. Only 16 CFRP blades with steel edges, an overall pressure ratio above 60:1 and ceramic matrix composite parts make the GE9X about 10% more efficient than the GE90-115B.',
    html: '<p>The nacelle is transparent here: you can see the spinner, fan, outlet guide vanes, the booster stages, the 11-stage high-pressure compressor, the combustor with CMC liner and the turbines. The fan turns with the low-pressure shaft (N1), the compressor with the high-pressure shaft (N2).</p><dl class="facts"><div><dt>Thrust 777-9</dt><dd>approx. 105,000 lbf</dd></div><div><dt>Certification</dt><dd>up to 134,300 lbf</dd></div><div><dt>Bypass ratio</dt><dd>approx. 10:1</dd></div><div><dt>Compressor</dt><dd>1 fan, 3 booster, 11 HP</dd></div><div><dt>Turbine</dt><dd>2 HP, 6 LP</dd></div></dl><p>Few, wide blades mean less weight and a slower, quieter fan. The large nacelle needs ground clearance: that is why the engine sits far forward and high on the wing.</p>' },
  { name: 'High lift: flaps, slats, drooped spoilers', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true }, ghost: [],
    kurz: 'For landing (flaps 30) seven slats extend with a slot, the flaps move aft and down, flaperons and ailerons droop with them, and the spoilers lower onto the flaps.',
    html: '<p>The 777X uses single-slotted flaps. The spoilers shape the clean slot between wing and flap: they tilt slightly downwards with the flaps (drooped spoilers). This saves weight and mechanisms compared with double-slotted flaps.</p><ul class="exam"><li>Slats: sealed for take-off (little drag), slotted for landing (high maximum lift coefficient).</li><li>Flaperon: aileron and flap at the same time, behind the engine.</li><li>Outboard ailerons: locked in cruise, otherwise aileron reversal on the flexible wing.</li></ul>' },
  { name: 'Six-wheel main gear', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Two bogies with six wheels each spread 351 t over 12 main gear wheels. The rearmost axle steers so that the tyres do not scrub in tight turns.',
    html: '<p>More wheels mean less load per wheel and so a lower runway loading (ACR/PCR). This allows the 777-9 to land on the same runways as the 777. The legs retract inwards; the nose gear retracts forward.</p><dl class="facts"><div><dt>Track</dt><dd>10.82 m</dd></div><div><dt>Wheelbase</dt><dd>32.33 m</dd></div><div><dt>Main tyres</dt><dd>52 × 21.0R22, 15.4 bar</dd></div><div><dt>Nose tyres</dt><dd>43 × 17.5R17</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit: fly-by-wire with control column', tag: '22 / 27', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Boeing sticks with the control column, even though the 777 has flown fly-by-wire since 1995. Both pilots\' columns are coupled and move with the autopilot.',
    html: '<p>The flight control computers (on the 777X from BAE Systems) work in three levels: Normal, Secondary and Direct. In normal mode, envelope functions protect against stall, overspeed and excessive bank. Unlike Airbus, the pilot can override these limits with a large force on the column (soft limits).</p><ul class="exam"><li>Pitch control C*U: the column commands pitch rate and load factor, the trim holds the speed.</li><li>TAC: automatic rudder deflection on engine failure.</li><li>New: touchscreens and larger displays modelled on the 787.</li></ul>' },
  { name: 'Cabin and cargo', tag: '25', view: 'top', preset: 'kabine', set: { phase: 'park' },
    kurz: 'Cut open at the top: business suites 1-2-1 at the front, behind them economy 3-4-3 with ten seats per row. Under the floor, LD3 containers stand in the forward and aft cargo holds.',
    html: '<p>The thinner cabin walls give about 10 cm more width: with 10 seats per row every centimetre counts. Add larger, higher windows, a cabin pressure equivalent to 6,000 ft and more humidity, which reduces fatigue on long-haul flights.</p><p>With the cross-section (Fuselage cut › Cross) you can see how cabin, cargo hold and wing box lie on top of each other.</p>' },
  { name: 'Systems overview', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Three hydraulic systems (L, C, R) at 3,000 psi, bleed air from the GE9X for air conditioning and anti-icing, two generators and the APU. The stripes show where something is flowing.',
    html: '<p>Unlike the 787, the 777X is not a "more electric aircraft": it uses bleed air like the 777. New are a more powerful electrical network (ELMS from GE, about 30% more power) and stronger backup generators.</p><ul class="exam"><li>Hydraulics L and R: engine pump plus electric pump.</li><li>Hydraulics C: two electric pumps, two air-driven pumps, emergency supply by the RAT.</li><li>Fuel: two main tanks, centre tank, crossfeed, jettison.</li></ul><p>In "Model" mode every system can be shown individually and clicked.</p>' }
];
const MODE_TABS = { model: ['Parts', 'Info', 'Controls', 'View'], sys: ['Stations', 'Explanation', 'Controls', 'View'] };
const sysListEl = $('sysList'), docEl = $('doc');
TOUR.forEach((d, i) => {
  const li = document.createElement('li');
  li.innerHTML = '<button type="button" data-i="' + i + '"><span class="ata"><i style="--c:#ffb224"></i>Nr. ' + (i + 1) + '</span><b>' + esc(d.name) + '</b></button>';
  sysListEl.appendChild(li); d.btn = li.firstChild;
});
sysListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; showStop(TOUR[+b.dataset.i]); if (PHONE.matches) setTab('info'); });
function setMode(m) {
  if (m === S.mode || !MODE_TABS[m]) return;
  S.mode = m; document.body.dataset.mode = m; document.body.dataset.rp = '';
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS[m][i]; });
  if (m === 'model') { S.lblOnly = null; select(null); setCompare(false); runPreset(PRESETS[0]); }
  if (m === 'sys') { select(null); showStop(S.stop || TOUR[0]); }
  setTab('teile'); lastLive = ''; syncLive(true); dirty = true; nextBar();
}
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS.model[i]; });
const STOP_ACTS = {
  gear: () => '<button type="button" class="btn prim" data-a="gear">' + (A.gearCmd ? 'Retract gear' : 'Extend gear') + '</button>',
  fold: () => '<button type="button" class="btn prim" data-a="fold">' + (A.foldCmd ? 'Extend wingtips' : 'Fold wingtips') + '</button>'
};
/* Weiter-Leiste (Dejans Regel: «Weiter» ist immer sichtbar und bedienbar): steht während des Rundgangs fest unten im Menü, am Handy über
   der Reiterleiste. Im Reiter Tour blättert sie die Stationen; in Controls und Info führt sie zur offenen Station zurück. Wie crj900/. */
const NX = document.createElement('div'); NX.className = 'rl-away b777-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
const arTab = () => { const at = document.querySelector('.ar-tab[aria-selected=true]'); return at ? at.dataset.tab : ''; };
function nextBar() {
  const tab = arTab(), i = TOUR.indexOf(S.stop), on = S.mode === 'sys' && i >= 0;
  /* Controls aus dem Rundgang: Bedienfeld einblenden (sonst bliebe der Reiter leer); zurück im Reiter Tour wieder die Erklärung */
  if (on && tab === 'controls' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl';
  if (on && tab === 'systems' && document.body.dataset.rp === 'ctl') document.body.dataset.rp = '';
  NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === 'systems', p = TOUR[i - 1], n = TOUR[i + 1];
  const l = here ? (p ? [i - 1, '‹ Station ' + i, p.name] : null) : [i, '‹ Back to station ' + (i + 1), TOUR[i].name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>Station 1 of ' + TOUR.length + '</small><b>' + esc(TOUR[i].name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || TOUR[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, back = k === TOUR.indexOf(S.stop);
  if (arTab() !== 'systems' && window.Rahmen) window.Rahmen.show('systems');
  if (document.body.dataset.rp === 'ctl') document.body.dataset.rp = '';
  if (!back) showStop(TOUR[k]);
  nextBar();
  /* Anfang der Erklärung zeigen; am Handy unter das stehende Bild rollen */
  const pn = document.querySelector('[data-panel=systems]');
  if (PHONE.matches) window.scrollBy({ top: docEl.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' });
  else if (pn) pn.scrollTop = Math.max(0, docEl.getBoundingClientRect().top - pn.getBoundingClientRect().top + pn.scrollTop - 12);
});
document.querySelectorAll('.ar-tab').forEach(b => new MutationObserver(nextBar).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
function showStop(d) {
  S.stop = d;
  const p = PRESETS.filter(q => q.id === d.preset)[0];
  if (d.set.phase) setPhase(d.set.phase);
  Object.keys(d.set).forEach(k => { if (k !== 'phase') A[k] = Array.isArray(d.set[k]) ? d.set[k].slice() : d.set[k]; });
  syncCtl();
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.preset = p.id; S.cut = p.cut; applyCut(); applyVis(); setCompare(!!d.cmp);
  goView(d.view);
  TOUR.forEach(x => x.btn.setAttribute('aria-current', x === d));
  renderStop(); dirty = true;
}
function renderStop() {
  const d = S.stop, i = TOUR.indexOf(d);
  docEl.innerHTML = '<div class="dh"><div><p class="ata" style="--c:#ffb224"><i></i>Station ' + (i + 1) + ' of ' + TOUR.length + ' · ' + esc(d.tag) + '</p><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p>' + (d.act ? '<div class="demo">' + STOP_ACTS[d.act]() + '</div>' : '') + d.html +
    /* Zurück und Weiter stehen in der festen Leiste unten (nextBar), nicht mehr am Ende des Textes */
    '<button type="button" class="btn" data-a="ctl" style="width:100%">Open controls</button>';
  docEl.scrollTop = 0; nextBar();
}
docEl.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, i = TOUR.indexOf(S.stop);
  if (a === 'next' && i < TOUR.length - 1) showStop(TOUR[i + 1]);
  if (a === 'prev' && i > 0) showStop(TOUR[i - 1]);
  if (a === 'fold') { A.air = false; A.foldCmd = A.foldCmd ? 0 : 1; anyCmd(); renderStop(); }
  if (a === 'gear') { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) A.air = true; anyCmd(); renderStop(); }
  if (a === 'ctl') { document.body.dataset.rp = 'ctl'; if (PHONE.matches) setTab('bed'); }
});
$('rpBack').addEventListener('click', () => { document.body.dataset.rp = ''; });

/* ---------- Bildaufbau ---------- */
let CW = 1, CH = 1;
function resize() {
  const r = stage.getBoundingClientRect(); CW = Math.max(1, r.width); CH = Math.max(1, r.height);
  renderer.setSize(CW, CH, false); camera.aspect = CW / CH; camera.updateProjectionMatrix(); dirty = true;
}
const ro = new ResizeObserver(resize); ro.observe(stage); resize();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  const st = step(dt), cam = stepCam(dt);
  controls.update();
  if (st.active) syncLive();
  if (st.moved) shadowDirty = true;
  if (Object.keys(FS).some(k => FS[k])) { flowT += dt; FLOW.offset.x = -flowT * 0.9; }
  if (dirty || st.active || cam) {
    /* Nahebene mit dem Abstand mitführen: feinere Tiefenauflösung aus der Ferne, kein Flimmern an Schrift und Fenstern */
    if (!S.inside) { const n = clamp(camera.position.distanceTo(controls.target) * 0.012, 0.1, 0.6); if (Math.abs(n - camera.near) > 0.02) { camera.near = n; camera.updateProjectionMatrix(); } }
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); dirty = false;
  }
}
