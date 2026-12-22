/* ====================== RUNDGANG: DIE BESONDERHEITEN DER 787-9 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'The Dreamliner', tag: 'Dimensions', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'The 787-9 is 62.81 m long and flies up to about 14,000 km with two engines. The orange outline shows an A321neo at the same stop position for comparison.',
    html: '<p>In 2011 the 787 was the first airliner whose fuselage and wing are mostly made of carbon-fibre-reinforced plastic (CFRP), and the first large Boeing type without bleed air for the cabin. The family includes the 787-8, the 787-9 shown here, stretched by 6 m, and the 787-10.</p><dl class="facts"><div><dt>Length</dt><dd>62.81 m</dd></div><div><dt>Wingspan</dt><dd>60.12 m</dd></div><div><dt>Height</dt><dd>17.02 m</dd></div><div><dt>Fuselage</dt><dd>5.77 m wide, 5.94 m high</dd></div><div><dt>Maximum take-off mass</dt><dd>254 t</dd></div><div><dt>Maximum landing mass</dt><dd>192.8 t</dd></div><div><dt>Fuel</dt><dd>126,372 L</dd></div><div><dt>Range</dt><dd>approx. 14,000 km</dd></div><div><dt>Seats</dt><dd>approx. 290 in 2 classes</dd></div></dl><p class="fine">Dimensions from Boeing, Airport Planning Document D6-58333 Rev. Q (2025).</p>' },
  { name: 'CFRP barrel fuselage', tag: '53', view: 'home', preset: 'struktur', set: { phase: 'park' },
    kurz: 'The fuselage consists of a few CFRP barrels, each wound in one piece, instead of thousands of riveted aluminium sheets. About 50% of the structural mass is composite.',
    html: '<p>For each fuselage section, robots lay carbon fibre tapes onto a rotating mandrel; then the whole barrel cures in the autoclave. Frames and longitudinal stringers are bonded or riveted in, and the sections are joined in Everett or Charleston.</p><ul class="exam"><li>CFRP does not corrode and hardly fatigues: higher cabin humidity and a cabin altitude of only 6,000 ft are possible.</li><li>Larger window cut-outs weaken the structure less than with aluminium.</li><li>Drawback: lightning protection must be built in (copper mesh in the skin), and damage is harder to see from outside.</li></ul><p class="fine">Material shares by mass: approx. 50% CFRP, 20% aluminium, 15% titanium, 10% steel.</p>' },
  { name: 'Flexible wing with raked tips', tag: '57', view: 'fold', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The CFRP wing is long and slender and ends in a strongly swept-back tip (raked wingtip) instead of a winglet. In flight it visibly bends upwards.',
    html: '<p>The swept-back tip increases the span and so lowers induced drag without heavily loading the tip. The wing is swept about 32° at the quarter-chord line and bends by several metres in cruise; in the ultimate load test Boeing bent the tips up by 7.6 m.</p><ul class="exam"><li>Higher aspect ratio ⇒ lower induced drag ⇒ less fuel burn.</li><li>Variable camber: flaps and flaperons move a few degrees in cruise to adapt the aerofoil camber to the weight.</li><li>On the ground the tip hangs lower than in flight: watch the clearance from obstacles.</li></ul>' },
  { name: 'GEnx-1B with chevrons', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'The fan measures 2.82 m. 18 CFRP blades, a bypass ratio of about 9:1 and serrated nozzle edges (chevrons) make the GEnx economical and quiet. The alternative is the Rolls-Royce Trent 1000.',
    html: '<p>The nacelle is transparent here: you can see the spinner, fan, the four booster stages, the 10-stage high-pressure compressor, the combustor and the turbines. The fan turns with the low-pressure shaft (N1), the compressor with the high-pressure shaft (N2).</p><dl class="facts"><div><dt>Thrust</dt><dd>up to 76,100 lbf</dd></div><div><dt>Bypass ratio</dt><dd>approx. 9:1</dd></div><div><dt>Compressor</dt><dd>1 fan, 4 booster, 10 HP</dd></div><div><dt>Turbine</dt><dd>2 HP, 7 LP</dd></div></dl><p>The chevrons on the trailing edge of the nacelle mix the bypass flow more gently with the ambient air; the core nozzle behind them is plain: this lowers jet noise. On the 787 the engine supplies no bleed air for the cabin, only hot air for its own inlet.</p>' },
  { name: 'No bleed air: the electric aircraft', tag: '21 / 24 / 30', view: 'home', preset: 'luft', set: { phase: 'to' },
    kurz: 'Cabin air, wing anti-ice, engine starting and brakes run electrically. Each engine drives two starter-generators (VFSG) of 250 kVA each.',
    html: '<p>On the 787 no bleed air flows through the fuselage and wings. Four electric cabin air compressors (CAC) draw in outside air through their own ram air inlets on the belly and feed the two air conditioning packs. Heater mats instead of hot air heat the wing leading edges.</p><dl class="facts"><div><dt>Generators</dt><dd>4 × 250 kVA VFSG, 2 × 225 kVA APU</dd></div><div><dt>Network</dt><dd>235 V AC, ±270 V DC, 115 V AC, 28 V DC</dd></div><div><dt>Hydraulics</dt><dd>L, C, R at 5,000 psi</dd></div></dl><ul class="exam"><li>Advantage: the compressor works only as much as needed, and the engine loses no compressor air ⇒ about 3% less fuel burn.</li><li>The APU (APS 5000) supplies only electricity, no air; the engines start electrically via the VFSGs.</li><li>Hydraulics C: two electric pumps, emergency supply by the RAT.</li></ul>' },
  { name: 'High lift: flaps, slats, drooped spoilers', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true }, ghost: [],
    kurz: 'For landing (flaps 30) the slats extend with a slot, the single-slotted flaps move aft and down, and the spoilers lower onto the flaps.',
    html: '<p>Like the 777X, the 787 uses single-slotted flaps. The spoilers shape the clean slot between wing and flap: they tilt slightly downwards with the flaps (drooped spoilers). This saves weight and mechanisms compared with double-slotted flaps.</p><ul class="exam"><li>Slats: sealed for take-off (little drag), slotted for landing (high maximum lift coefficient). A Krueger flap sits directly inboard of the engine.</li><li>Flaperon: aileron and flap at the same time, behind the engine.</li><li>Outboard ailerons: only small deflection at high speed, otherwise the flexible wing twists (aileron reversal).</li></ul>' },
  { name: 'Landing gear with electric brakes', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Two bogies with four wheels each carry the 787-9. Braking is electric: instead of hydraulic pistons, four electric motors per wheel press the carbon discs together.',
    html: '<p>Electric brakes need no hydraulic lines down to the wheels. Each actuator can be replaced and monitored individually, and the aircraft may continue flying with one failed actuator. The legs retract inwards into the fuselage; the nose gear retracts forward.</p><dl class="facts"><div><dt>Track</dt><dd>9.80 m</dd></div><div><dt>Wheelbase</dt><dd>25.83 m</dd></div><div><dt>Main tyres</dt><dd>54 × 21.0R23</dd></div><div><dt>Nose tyres</dt><dd>40 × 16.0R16</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit: fly-by-wire, HUD and five large displays', tag: '22 / 27 / 31', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Five 15-inch displays, two head-up displays as standard, and control columns. From outside you recognise the 787 by its only four cockpit windows.',
    html: '<p>The flight control computers work in three levels: Normal, Secondary and Direct. In normal mode, envelope functions protect against stall, overspeed and excessive bank. As on the 777, the pilot can override these limits with a large force on the column (soft limits).</p><ul class="exam"><li>Pitch control C*U: the column commands pitch rate and load factor, the trim holds the speed.</li><li>Common type rating with the 777: a few days of differences training.</li><li>HUD: flight path, energy and runway in the field of view, also for landings in poor visibility.</li></ul>' },
  { name: 'Cabin and cargo', tag: '25', view: 'top', preset: 'kabine', set: { phase: 'park' },
    kurz: 'Cut open at the top: business 1-2-1 at the front, behind it economy 3-3-3 with nine seats per row. Under the floor, LD3 containers stand in the forward and aft cargo holds.',
    html: '<p>The windows are the largest of any airliner (about 27 × 47 cm) and have no blinds: passengers dim them electrochromically. The cabin pressure corresponds to 6,000 ft instead of 8,000 ft, and the air is more humid, which reduces fatigue on long-haul flights.</p><p>With the cross-section (Fuselage cut › Cross) you can see how cabin, cargo hold and wing box lie on top of each other.</p>' }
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
  setTab('teile'); lastLive = ''; syncLive(true); dirty = true;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS.model[i]; });
/* Weiter-Leiste (Projektregel: der Weiter-Knopf ist immer sichtbar und bedienbar): liegt fest unten im Menü, am Handy über der
   Reiterleiste. Im Reiter Tour blättert sie die Stationen; in den anderen Reitern führt sie zur offenen Station zurück. */
const NX = document.createElement('div'); NX.className = 'rl-away b787-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
function nextBar() {
  const at = document.querySelector('.ar-tab[aria-selected=true]'), tab = at ? at.dataset.tab : '', i = TOUR.indexOf(S.stop), on = i >= 0;
  if (tab === 'controls' && S.mode === 'sys' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl';   // sonst bliebe der Reiter leer
  NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === 'systems', p = TOUR[i - 1], n = TOUR[i + 1], no = k => 'Station ' + (k + 1);
  const l = here ? (p ? [i - 1, '‹ ' + no(i - 1), p.name] : null) : [i, '‹ Back to ' + no(i).toLowerCase(), TOUR[i].name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>' + no(i) + ' of ' + TOUR.length + '</small><b>' + esc(TOUR[i].name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || TOUR[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, back = k === TOUR.indexOf(S.stop), at = document.querySelector('.ar-tab[aria-selected=true]');
  if (!at || at.dataset.tab !== 'systems') Rahmen.show('systems');
  if (S.mode !== 'sys') setMode('sys');
  if (!back) showStop(TOUR[k]);
  nextBar();
  const pn = document.querySelector('[data-panel=systems]');
  if (PHONE.matches) window.scrollBy({ top: docEl.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' }); else if (pn) pn.scrollTop = 0;
});
document.querySelectorAll('.ar-tab').forEach(b => new MutationObserver(nextBar).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
const STOP_ACTS = {
  gear: () => '<button type="button" class="btn prim" data-a="gear">' + (A.gearCmd ? 'Retract gear' : 'Extend gear') + '</button>'
};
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
    '<button type="button" class="btn" data-a="ctl" style="width:100%">Open controls</button>';
  docEl.scrollTop = 0; nextBar();
}
docEl.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, i = TOUR.indexOf(S.stop);
  if (a === 'next' && i < TOUR.length - 1) showStop(TOUR[i + 1]);
  if (a === 'prev' && i > 0) showStop(TOUR[i - 1]);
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
