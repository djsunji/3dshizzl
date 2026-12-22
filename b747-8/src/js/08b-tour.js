/* ====================== RUNDGANG: DIE BESONDERHEITEN DER 747-8 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'The last and longest 747', tag: 'Dimensions', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'At 76.25 m the 747-8 is the longest 747 and was the longest airliner until the 777-9. The orange outline shows an A321neo at the same stop position for comparison.',
    html: '<p>The 747-8 is the third generation of the jumbo: stretched by 5.6 m compared with the 747-400, with a new wing, new engines and a 787-style cabin. It was built as the 747-8 Intercontinental passenger aircraft (shown in the model) and as the 747-8F freighter. The last of 1,574 747s built went to Atlas Air in January 2023.</p><dl class="facts"><div><dt>Length</dt><dd>76.25 m</dd></div><div><dt>Wingspan</dt><dd>68.40 m</dd></div><div><dt>Height</dt><dd>19.4 m</dd></div><div><dt>Maximum take-off mass</dt><dd>447.7 t</dd></div><div><dt>Engines</dt><dd>4 × GEnx-2B</dd></div></dl><ul class="exam"><li>Four engines: no ETOPS needed; with an engine failure 75% of thrust remains.</li><li>ICAO aerodrome code F because of the span over 65 m.</li></ul>' },
  { name: 'Upper deck and hump', tag: '53', view: 'hump', preset: 'aussen', set: { phase: 'park', doorCmd: 1 },
    kurz: 'The hump is the hallmark of the 747. It houses the cockpit and the upper deck, which on the 747-8 is about 4.1 m longer than on the 747-400.',
    html: '<p>The 747 was originally conceived as a freighter: the nose was meant to swing up, which is why the cockpit sits above the main deck. The airlines use the space behind it as an upper deck with its own door and a staircase behind door 1. In cross-section you see the egg-shaped upper deck profile above the almost round main deck.</p><dl class="facts"><div><dt>Main deck doors</dt><dd>5 per side</dd></div><div><dt>Upper deck</dt><dd>1 door per side, ends at x 29.8 m</dd></div><div><dt>Eye point</dt><dd>8.71 m above ground</dd></div></dl><p>With Fuselage cut › Cross and the slider you can see how the upper deck, main deck and cargo hold lie on top of each other.</p>' },
  { name: 'New wing with raked wingtip', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Instead of the winglets of the 747-400 the 747-8 has a more swept, rearward-extended wingtip. The span grows to 68.40 m.',
    html: '<p>The wing was redesigned: thicker, with a new aerofoil and more area (554 m²), but still made of aluminium. The raked wingtips lower induced drag, especially in the climb, and are lighter than winglets.</p><ul class="exam"><li>Larger span ⇒ lower induced drag.</li><li>Wing sweep 37.5° at 25% chord ⇒ high cruise Mach number (Mach 0.855).</li><li>The outboard ailerons are locked with the flaps retracted to avoid aileron reversal.</li></ul>' },
  { name: 'Four GEnx-2B engines', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true, true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'The GEnx-2B is the 747 version of the 787 engine: smaller fan (2.66 m), but with bleed air. Serrated edges (chevrons) on the nacelle and core nozzle make it quieter.',
    html: '<p>The nacelle is transparent here: you can see the spinner, 18 CFRP fan blades, outlet guide vanes, the booster stages, the high-pressure compressor, the combustor and the turbines. The fan turns with the low-pressure shaft (N1), the compressor with the high-pressure shaft (N2).</p><dl class="facts"><div><dt>Thrust</dt><dd>approx. 66,500 lbf per engine</dd></div><div><dt>Fan</dt><dd>2.66 m, 18 blades</dd></div><div><dt>Numbers</dt><dd>1 left outboard to 4 right outboard</dd></div></dl><ul class="exam"><li>Bleed air from the high-pressure compressor feeds air conditioning, anti-icing and demand pumps.</li><li>Critical engine on failure: an outboard one, because its lever arm is the largest.</li></ul>' },
  { name: 'High lift: Krueger flaps and trailing edge flaps', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true },
    kurz: 'For landing (flaps 30) the Krueger flaps swing forward under the leading edge, and the trailing edge flaps move aft and down: double-slotted inboard, single-slotted outboard.',
    html: '<p>The 747 has no slats but Krueger flaps along the whole leading edge; ten of them change their camber as they extend (variable camber). The triple-slotted flaps of the 747-400 were replaced by simpler ones on the 747-8; the larger wing makes up for it.</p><ul class="exam"><li>Krueger flap: extends the leading edge from below, raises the maximum lift coefficient and the critical angle of attack.</li><li>Slotted flap: high-energy air through the slot keeps the flow attached to the flap.</li><li>The inboard aileron behind the inboard engine always works, the outboard one only with flaps extended.</li></ul>' },
  { name: '18 wheels on five landing gears', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Nose, two wing and two body gears carry 18 wheels in total. The body gears steer in tight turns so the tyres do not scrub.',
    html: '<p>Four main gears with four wheels each spread up to 448 t so that the runway loading stays within limits. The wing gears retract inwards, the body gears forward into the fuselage. Body gear steering engages from about 20° of nose wheel angle.</p><dl class="facts"><div><dt>Wing gear track</dt><dd>10.99 m</dd></div><div><dt>Body gear track</dt><dd>3.83 m</dd></div><div><dt>Main tyres</dt><dd>52 × 21.0R22</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit on the upper deck', tag: '31', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The pilots sit 8.7 m above the ground and only 2.3 m ahead of the nose wheel. The two-crew cockpit of the 747-400 was supplemented with 777 technology.',
    html: '<p>Six large displays, electronic checklists and a vertical situation display in the navigation display. A short differences course is enough for 747-400 pilots. It is controlled with control columns: elevators and rudders hang on control cables, while on the 747-8 ailerons and spoilers are controlled electrically.</p><ul class="exam"><li>High seating position: when taxiing, go well past the turn (oversteering), otherwise the main gear cuts the corner.</li></ul>' },
  { name: 'Two decks and cargo', tag: '25', view: 'topf', preset: 'oberdeck', set: { phase: 'park' },
    kurz: 'Upper deck cut open: business class 2-2 in the hump. Below, on the main deck, economy sits ten abreast, and containers stand in the cargo hold underneath.',
    html: '<p>With Fuselage cut › Main deck you see first class in the nose, business class behind door 1 with the staircase to the upper deck, and economy 3-4-3. New compared with the 747-400 is the 787-style interior with larger overhead bins and LED lighting.</p><p>The view Camera › Upper deck places the viewer on the upper deck.</p>' },
  { name: 'Systems overview', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Four hydraulic systems at 3,000 psi, one per engine, bleed air for three air conditioning packs, four generators and the APU. The stripes show where something is flowing.',
    html: '<p>The 747 systems are fourfold: each engine drives a hydraulic pump and a generator. If an engine fails, its system\'s demand pump takes over.</p><ul class="exam"><li>Hydraulics 1 to 4: one engine pump and one demand pump each.</li><li>Fuel: centre tank, four main tanks, two reserve tanks and stabiliser tank; normally tank to engine.</li><li>Electricity: 4 IDGs, 2 APU generators, ground power.</li></ul><p>In model mode, engines, APU, ground power and demand pumps can be switched individually under Controls.</p>' }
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
const NX = document.createElement('div'); NX.className = 'rl-away b747-next'; NX.hidden = true;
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
