/* ====================== RUNDGANG: DIE BESONDERHEITEN DER A380 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'The largest passenger aircraft', tag: 'Dimensions', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'The A380 is 72.7 m long, almost 80 m wide and 24 m high, and it has two passenger decks along its whole length. For comparison, the orange outline shows an A321neo at the same stopping point.',
    html: '<p>The A380-800 first flew in 2005 and entered service with Singapore Airlines in 2007. Exactly 251 were built up to 2021, most of them for Emirates. The span stayed just under 80 m so the A380 fits the airports\' 80 m box (ICAO aerodrome code F).</p><dl class="facts"><div><dt>Length</dt><dd>72.73 m</dd></div><div><dt>Wingspan</dt><dd>79.75 m</dd></div><div><dt>Height</dt><dd>24.1 m</dd></div><div><dt>Maximum take-off mass</dt><dd>up to 575 t</dd></div><div><dt>Engines</dt><dd>4 × Trent 900 or GP7200</dd></div></dl><ul class="exam"><li>Code F: span 65 to 80 m, main gear track up to 16 m.</li><li>ICAO wake turbulence category: Super (J), larger separation behind it.</li></ul>' },
  { name: 'Two full decks', tag: '53', view: 'side', preset: 'aussen', set: { phase: 'park', doorCmd: 1 },
    kurz: 'Unlike the 747, the A380 has two decks along its whole length. That is why the fuselage is not a circle but a tall oval: 7.14 m wide and 8.41 m high.',
    html: '<p>The main and upper decks each have their own doors: five below and three above on each side, 16 in all. The upper deck doors are almost 8 m above the ground; their escape slides are correspondingly long. At the front a wide straight staircase leads up, at the rear a spiral staircase. The cockpit lies between the decks.</p><dl class="facts"><div><dt>Doors</dt><dd>5 below, 3 above per side</dd></div><div><dt>Sill height</dt><dd>below about 5.1 m, above about 7.9 m</dd></div><div><dt>Fuselage</dt><dd>7.14 × 8.41 m</dd></div></dl><p>With Fuselage cut › Cross and the slider you can see how upper deck, main deck and cargo hold lie on top of each other.</p>' },
  { name: 'Huge wing with wingtip fence', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The wing has an area of 845 m² and is over 2 m thick at the root. There is no winglet at the end but a small fence, so the span stays below 80 m.',
    html: '<p>For the size of the A380 the span is rather short; that is why the wing is very deep and thick. This gives a lot of room for fuel, but also drag. The wingtip fence extends up and down and weakens the tip vortex.</p><ul class="exam"><li>Higher aspect ratio ⇒ less induced drag; the A380 has a comparatively low aspect ratio of about 7.5.</li><li>Sweep about 33.5° at 25 % chord ⇒ cruise Mach 0.85, MMO 0.89.</li><li>The ailerons deflect symmetrically in gusts and so relieve the wing (load alleviation).</li></ul>' },
  { name: 'Four Trent 900 engines', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true, true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'The Trent 900 is a three-shaft engine with a 2.95 m fan. Only the two inner engines have thrust reversers.',
    html: '<p>The nacelle is transparent here: you can see the spinner, 24 titanium fan blades, guide vanes, the compressors, the combustor and the turbines. On the Trent the fan turns alone with the low-pressure shaft (N1); the intermediate- and high-pressure parts run on their own shafts.</p><dl class="facts"><div><dt>Thrust</dt><dd>70,000 to 76,500 lbf per engine</dd></div><div><dt>Fan</dt><dd>2.95 m, 24 blades</dd></div><div><dt>Numbers</dt><dd>1 left outer to 4 right outer</dd></div></dl><ul class="exam"><li>Thrust reversers on 2 and 3 only: the outer engines hang over the runway edge and would ingest foreign objects; it also saves weight.</li><li>Critical engine in a failure: an outer one, because its lever arm is largest.</li></ul>' },
  { name: 'High lift: droop noses, slats, flaps', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true },
    kurz: 'For landing (CONF FULL) the droop noses hinge down inboard, six slats extend outboard, and three Fowler flaps per side move back and down.',
    html: '<p>The flap lever has five positions: 1, 1+F, 2, 3 and FULL. In 1 only the slats extend, from 1+F also the flaps. The inboard droop noses hinge down without a gap, the outboard slats open a gap.</p><dl class="facts"><div><dt>VFE</dt><dd>1: 263 kt, 1+F: 222, 2: 220, 3: 196, FULL: 182</dd></div><div><dt>Spoilers</dt><dd>8 per side</dd></div><div><dt>Ailerons</dt><dd>3 per side</dd></div></dl><ul class="exam"><li>Slat: opens a gap at the nose, raises the maximum lift coefficient and the critical angle of attack.</li><li>Fowler flap: first increases the area, then the camber.</li></ul>' },
  { name: '22 wheels on five gears', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The nose gear, two wing gears and two body gears carry 22 wheels in all. The rear axle of the body gears steers in tight turns.',
    html: '<p>The wing gears have four wheels each, the body gears six each. This spreads up to 575 t so that the runway loading is no higher than that of a 747. The wing gears retract inwards, the body gears rearwards into the fuselage. Of the 20 main wheels, 16 are braked.</p><dl class="facts"><div><dt>Wing gear track</dt><dd>12.46 m</dd></div><div><dt>Body gear track</dt><dd>5.26 m</dd></div><div><dt>Main tyres</dt><dd>1400 × 530 R23</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit between the decks', tag: '31', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The pilots sit about 7 m above the ground, between the main and upper decks. They fly with sidesticks; the controls are like the rest of the Airbus family.',
    html: '<p>Eight identical screens, two multifunction displays with keyboard and trackball instead of the old FMS control units, and two onboard information screens on the outside. The flight controls are fly-by-wire with flight envelope protection (normal law).</p><ul class="exam"><li>Long aircraft: the main gear is almost 30 m behind the pilots. When taxiing, overshoot the turn by a wide margin, otherwise the gear cuts the corner; taxi cameras help.</li><li>Cross crew qualification: short conversion between A380 and A350 possible.</li></ul>' },
  { name: 'Two decks and cargo', tag: '25', view: 'topf', preset: 'oberdeck', set: { phase: 'park' },
    kurz: 'Upper deck cut open: business class at the front, economy 2-4-2 at the rear. Below on the main deck economy sits ten abreast, with containers underneath.',
    html: '<p>With Fuselage cut › Main deck you see first class at the front, the straight staircase behind door 1 and economy 3-4-3. At the rear a spiral staircase leads up. The cabin is quiet because the engines hang far from the fuselage.</p><p>The view Camera › Upper deck puts the viewer on the upper deck.</p>' },
  { name: 'Systems overview', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Only two hydraulic systems, but at 5,000 psi, with electric actuators as backup. Plus eleven tanks, four variable frequency generators, two packs and the APU.',
    html: '<p>The A380 is the first Airbus airliner with the 2H/2E architecture: two hydraulic systems (green left, yellow right) and two electrical networks, which can also move control surfaces through EHA and EBHA.</p><ul class="exam"><li>Hydraulics: 5,000 psi, two pumps per engine, electric pumps on the ground.</li><li>Fuel: no centre tank; five tanks per wing, plus the trim tank in the horizontal stabilizer.</li><li>Electricity: 4 VFG with 360 to 800 Hz, 2 APU generators, external power, RAT.</li></ul><p>In Model mode, engines, APU, external power and electric pumps can be switched individually under Controls.</p>' }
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
/* Weiter-Leiste: steht fest unter dem Seitenfeld (auf dem Handy über der Reiterleiste) und ist in jedem Reiter sichtbar und bedienbar.
   Im Reiter Tour blättert sie die Stationen, in den anderen Reitern führt sie zur Station zurück. */
const NX = document.createElement('div'); NX.className = 'rl-away a380-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
function nextBar() {
  const at = document.querySelector('.ar-tab[aria-selected=true]'), tab = at ? at.dataset.tab : '', d = S.stop, i = TOUR.indexOf(d);
  if (tab === 'controls' && S.mode === 'sys' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl';   // sonst bliebe der Reiter Controls aus der Tour heraus leer
  if (tab === 'systems' && S.mode === 'sys' && document.body.dataset.rp === 'ctl') delete document.body.dataset.rp;
  const on = !!d && i >= 0; NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === 'systems', p = TOUR[i - 1], n = TOUR[i + 1], no = k => 'Station ' + (k + 1);
  const l = here ? (p ? [i - 1, '‹ ' + no(i - 1), p.name] : null) : [i, '‹ Back to ' + no(i).toLowerCase(), d.name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>' + no(i) + ' of ' + TOUR.length + '</small><b>' + esc(d.name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || TOUR[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, at = document.querySelector('.ar-tab[aria-selected=true]');
  if ((!at || at.dataset.tab !== 'systems') && window.Rahmen && Rahmen.show) Rahmen.show('systems');
  if (S.mode !== 'sys') setMode('sys');
  showStop(TOUR[k]); nextBar();
  if (PHONE.matches) window.scrollBy({ top: docEl.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' });
  else { const pn = document.querySelector('[data-panel=systems]'); if (pn) pn.scrollTop = 0; }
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
