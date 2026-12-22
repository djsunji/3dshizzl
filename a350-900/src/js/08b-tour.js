/* ====================== RUNDGANG: DIE BESONDERHEITEN DER A350-900 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'The A350-900 at a glance', tag: 'Dimensions', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'The A350-900 is 66.80 m long and has a wingspan of 64.75 m. For comparison, the orange outline shows an A321neo at the same stopping point.',
    html: '<p>The A350 XWB (Extra Wide Body) is the first Airbus airliner whose fuselage and wings are made mostly of carbon fibre reinforced plastic. It first flew on 14 June 2013 and entered service with Qatar Airways in January 2015. The family includes the A350-900, the stretched A350-1000 and the A350F freighter.</p><dl class="facts"><div><dt>Length</dt><dd>66.80 m</dd></div><div><dt>Wingspan</dt><dd>64.75 m</dd></div><div><dt>Fuselage</dt><dd>5.96 m wide, 6.09 m high</dd></div><div><dt>Maximum take-off mass</dt><dd>up to 283 t</dd></div><div><dt>Fuel</dt><dd>approx. 141,000 L</dd></div><div><dt>Engines</dt><dd>2 × Rolls-Royce Trent XWB-84</dd></div><div><dt>Seats</dt><dd>300–350 typical</dd></div><div><dt>Composite</dt><dd>53 % of the structure</dd></div></dl><p class="fine">Dimensions from the Airbus manual «Aircraft Characteristics – Airport and Maintenance Planning», Rev. July 2026.</p>' },
  { name: 'The nose with the black mask', tag: '53 / 56', view: 'nose', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The six cockpit windows sit in a black painted band that ends round at the rear and whose lower edge rises towards the middle: the hallmark of the A350, often called the «raccoon mask».',
    html: '<p>The black area makes the windows look larger and hides the frames. The windshields run from the middle diagonally back and outwards; the rearmost side window is rounded at the back. Below the nose sit the pitot probes, angle-of-attack sensors and static ports, behind them the nose gear bay.</p><ul class="exam"><li>Pilot eye position: 3.04 m behind the nose, 0.53 m from the centre line (Airbus).</li><li>View forward and down: about 20°, the ground is visible from about 14 m ahead of the nose.</li></ul>' },
  { name: 'The CFRP wing', tag: '57', view: 'top', preset: 'struktur', set: { phase: 'park' },
    kurz: 'The wing is built of CFRP, swept about 31.9° and has an area of 442 m². The skins are made in Stade, the wing is equipped in Broughton (Wales).',
    html: '<p>CFRP allows a slender, highly cambered shape with a high aspect ratio at low weight. The centre wing box is CFRP too. In cruise the wing adapts its camber: the flaps move out by small angles (variable camber) to optimise the lift distribution and the wing root bending moment.</p><ul class="exam"><li>Higher aspect ratio ⇒ less induced drag.</li><li>CFRP hardly fatigues and does not corrode ⇒ longer maintenance intervals.</li><li>The trailing edge has a kink inboard (Yehudi): room for the gear and large inner flaps.</li></ul>' },
  { name: 'The curved wing tip', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Instead of an added winglet, the tip bends upwards by about 2 m in a smooth curve. It reduces the tip vortices and so the induced drag.',
    html: '<p>A tip vortex forms because the air at the tip flows from the lower surface (overpressure) to the upper surface (low pressure). The curved tip increases the effective span without increasing the span on the ground: with 64.75 m the A350-900 stays in ICAO code E and fits the same gates as the 777 and the A330.</p><p>The navigation light and the strobe sit at the trailing edge of the tip.</p>' },
  { name: 'Trent XWB: three shafts', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'The Rolls-Royce Trent XWB-84 delivers 84,200 lbf of thrust. The fan measures 3.00 m and has 22 hollow titanium blades.',
    html: '<p>The nacelle is transparent here: you can see the spinner, fan, guide vanes, the 8-stage intermediate-pressure compressor, the 6-stage high-pressure compressor, the annular combustor and the turbines. The fan turns with the low-pressure shaft (N1), the intermediate- and high-pressure shafts (N2, N3) turn faster.</p><dl class="facts"><div><dt>Thrust</dt><dd>84,200 lbf (375 kN)</dd></div><div><dt>Bypass ratio</dt><dd>approx. 9.3:1</dd></div><div><dt>Compressor</dt><dd>Fan, 8 IP, 6 HP</dd></div><div><dt>Turbine</dt><dd>1 HP, 2 IP, 6 LP</dd></div><div><dt>Nacelle</dt><dd>3.94 m diameter</dd></div></dl><ul class="exam"><li>Three shafts: each compressor group runs at its best speed, and the shafts are short and stiff.</li><li>That is why N1, N2 and N3 appear on the ECAM.</li></ul>' },
  { name: 'High lift: droop nose, slats, flaps', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true }, ghost: [],
    kurz: 'For landing (CONF FULL) the gapless droop nose lowers inboard, outboard the slats extend with a gap, the flaps move back and down, and the spoilers droop onto the flaps.',
    html: '<p>The A350 has single-slotted flaps (adaptive dropped hinge flaps). The gap between wing and flap is shaped by the spoilers, which swing down with the flaps (drooped spoilers). The inboard droop nose has no gap and is quieter than a slat.</p><ul class="exam"><li>Flap lever 0, 1, 2, 3, FULL; on the ground position 1 also extends flaps (1+F).</li><li>In cruise: small flap deflections for variable camber and differential flap setting (inner and outer different).</li><li>Two ailerons per wing, both droop slightly with the flaps (aileron droop).</li></ul>' },
  { name: 'Four-wheel main gear', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Two bogies with four wheels each carry the mass. Track 10.60 m, wheelbase 28.67 m, axle spacing in the bogie 2.04 m.',
    html: '<p>The legs are mounted on the wing behind the rear spar, each braced by two side stays, and swing inwards into the bay under the belly fairing to retract; the bay doors open only while the gear is moving. The nose gear retracts forwards. Carbon brakes with anti-skid and autobrake; plus brake-to-vacate, which aims the braking at a chosen runway exit.</p><dl class="facts"><div><dt>Track</dt><dd>10.60 m</dd></div><div><dt>Wheelbase</dt><dd>28.67 m</dd></div><div><dt>Main tyres</dt><dd>1400 × 530R23</dd></div><div><dt>Nose tyres</dt><dd>1050 × 395R16</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit: sidestick and control laws', tag: '22 / 27', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Like all fly-by-wire Airbuses, the A350 flies with sidesticks. The normal, alternate and direct control laws are the same as in the A320 and A330.',
    html: '<p>In normal law the sidestick commands a load factor in pitch and a roll rate in roll. The protections are hard: angle of attack, bank, load factor and speed cannot be exceeded. If computers or sensors fail, the controls revert to alternate and finally to direct law.</p><ul class="exam"><li>Common type rating with the A330 (cross crew qualification).</li><li>Six identical 15-inch displays, operated through the KCCU with trackball.</li><li>The sidesticks are not coupled; with simultaneous inputs the deflections are added (DUAL INPUT).</li></ul>' },
  { name: 'Cabin and cargo', tag: '25', view: 'top', preset: 'kabine', set: { phase: 'park' },
    kurz: 'Cut open from above: 1-2-1 business suites at the front, behind them economy 3-3-3 with nine seats per row. Below the floor, LD3 containers stand in the forward and aft holds.',
    html: '<p>The cabin is 5.61 m wide. With a CFRP fuselage the cabin pressure altitude may be at most 6,000 ft, and the air can stay more humid; this reduces fatigue on long-haul flights. The forward hold takes up to 20, the aft hold up to 16 LD3 containers.</p><p>With the cross-section (Fuselage cut › Cross) you can see how cabin, cargo hold and wing box lie on top of each other.</p>' },
  { name: 'Systems: 2H/2E', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Two hydraulic systems (green and yellow) at 5,000 psi, plus electric backup actuators: «2H/2E». Four generators supply electricity, bleed air feeds air conditioning and anti-ice.',
    html: '<p>The A350 replaces the third hydraulic system with electric actuators that have their own small pump (EHA and EBHA). The higher system pressure of 5,000 psi saves line weight. Each engine drives two variable frequency generators.</p><ul class="exam"><li>Green: 2 pumps on the left engine, yellow: 2 pumps on the right, both with an electric pump for the ground.</li><li>RAT: on the A350 it supplies only electricity, no hydraulics.</li><li>Fuel: two wing tanks, centre tank, nitrogen inerting.</li></ul><p>In «Model» mode each system can be shown and clicked on its own.</p>' }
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
/* ---------- Weiter-Leiste ----------
   Dejans Regel: «Weiter» ist immer sichtbar und bedienbar. Die Leiste steht fest unter dem Menü (Handy: über der Reiterleiste), in jedem
   Reiter: Im Reiter Tour blättert sie die Stationen, in den anderen führt sie zur offenen Station zurück oder gleich zur nächsten.
   (Vorher standen Back und Next am Ende des Textes, auf dem Handy also unter dem Bildrand; aufgebaut wie die Leiste der CRJ900-Seite.) */
const NX = document.createElement('div'); NX.className = 'rl-away a350-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
function showTop(el) { window.scrollBy({ top: el.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' }); }
function nextBar() {
  const at = document.querySelector('.ar-tab[aria-selected=true]'), tab = at ? at.dataset.tab : '';
  /* Reiter Controls aus der Tour heraus wäre sonst leer, und der Reiter Tour nach «Open controls» ebenso */
  if (S.mode === 'sys') { if (tab === 'controls' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl'; else if (tab === 'systems' && document.body.dataset.rp === 'ctl') document.body.dataset.rp = ''; }
  const i = TOUR.indexOf(S.stop), on = i >= 0;
  NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === 'systems', p = TOUR[i - 1], n = TOUR[i + 1], no = k => 'Station ' + (k + 1);
  const l = here ? (p ? [i - 1, '‹ ' + no(i - 1), p.name] : null) : [i, '‹ Back to ' + no(i).toLowerCase(), TOUR[i].name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>' + no(i) + ' of ' + TOUR.length + '</small><b>' + esc(TOUR[i].name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || TOUR[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, back = k === TOUR.indexOf(S.stop), at = document.querySelector('.ar-tab[aria-selected=true]');
  if (document.body.dataset.rp === 'ctl') document.body.dataset.rp = '';
  if ((!at || at.dataset.tab !== 'systems') && window.Rahmen) window.Rahmen.show('systems');
  if (S.mode !== 'sys') setMode('sys');
  if (!back) showStop(TOUR[k]);
  nextBar();
  const pn = document.querySelector('[data-panel=systems]');
  if (PHONE.matches) showTop(docEl); else if (pn) pn.scrollTop = 0;
});
document.querySelectorAll('.ar-tab').forEach(b => new MutationObserver(nextBar).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
docEl.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, i = TOUR.indexOf(S.stop);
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
