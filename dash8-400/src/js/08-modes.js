/* ====================== MODI: SYSTEME (ATA) UND FLUGPHYSIK ====================== */
/* ---------- Vorführ-Aktionen ---------- */
const ACTS = {
  park: ['Parked', () => setPhase('park')],
  taxi: ['Engines running', () => setPhase('taxi')],
  cruise: ['Cruise', () => setPhase('cruise')],
  to: ['Take-off', () => setPhase('to')],
  ldg: ['Approach', () => setPhase('ldg')],
  eng1: ['Start ENG 1 only', () => { setPhase('park'); A.doorT = 0; ENG[0].on = true; A.cl = 3; A.pl = 0.08; A.phase = null; syncCtl(); }],
  ext: ['Ground power on/off', () => { A.ext = !A.ext; syncCtl(); }],
  stby: ['Standby pump', () => { A.stby = !A.stby; syncCtl(); }],
  ptu: ['PTU on/off', () => { A.ptuSw = !A.ptuSw; syncCtl(); }],
  gear: ['Landing gear up/down', () => { A.gearT = A.gearT ? 0 : 1; if (A.gearT) { A.air = true; A.tas = Math.max(A.tas, 140); A.doorT = 0; ENG.forEach(e => { e.on = true; }); if (A.cl < 2) A.cl = 3; } syncCtl(); }],
  steer: ['Steer nose wheel', () => { A.air = false; A.yaw = A.yaw ? 0 : 1; syncCtl(); }],
  roll: ['Roll right', () => { A.roll = A.roll ? 0 : 1; syncCtl(); }],
  pitch: ['Pull', () => { A.pitch = A.pitch ? 0 : 1; syncCtl(); }],
  yaw: ['Rudder right', () => { A.yaw = A.yaw ? 0 : 1; syncCtl(); }],
  flap35: ['Flaps 0 ↔ 35', () => { if (!ENG[0].on) setPhase('taxi'); A.flapT = A.flapT ? 0 : 35; syncCtl(); }],
  gs: ['Ground spoilers', () => { A.gsT = A.gsT ? 0 : 1; syncCtl(); }],
  deice: ['Boots on/off', () => { A.deice = !A.deice; syncCtl(); }],
  np1020: ['Condition MAX 1020', () => { if (!ENG[0].on) setPhase('taxi'); A.cl = 3; A.phase = null; syncCtl(); }],
  np850: ['Condition MIN 850', () => { if (!ENG[0].on) setPhase('cruise'); A.cl = 2; A.phase = null; syncCtl(); }],
  feather: ['Start & Feather', () => { if (!ENG[0].on) setPhase('taxi'); A.cl = 1; A.phase = null; syncCtl(); }],
  rev: ['Reverse', () => setPhase('roll')],
  door: ['Doors open/close', () => { A.doorT = A.doorT ? 0 : 1; syncCtl(); }],
  fuel: ['Tank almost empty / full', () => { A.fuel = A.fuel > 30 ? 15 : 85; FUEL.plane.constant = lerp(1.38, 2.06, A.fuel / 100); syncCtl(); }],
  light: ['Lights on/off', () => { A.light = !A.light; syncCtl(); }]
};
const SYSDOC = [
  { id: 'ata21', ata: '21', name: 'Air conditioning and pressurisation', comps: ['klima', 'zapfluft', 'triebwerk'], view: 'home', act: ['taxi', 'cruise', 'park'],
    kurz: 'Two air conditioning packs in the tail turn hot bleed air into cool, dry cabin air and maintain the cabin pressure.',
    ablauf: ['Bleed air from the engines flows through the wing and the rear fuselage to the two packs.', 'In the pack the heat exchanger precools with ram air; the air cycle machine compresses, cools again and expands the air through the turbine, making it very cold.', 'A water separator dries the air, and hot air is mixed in for the desired temperature.', 'Ducts on the cabin ceiling distribute the air; about a quarter goes into the cockpit.', 'The outflow valve on the aft pressure bulkhead lets out just enough air to maintain the planned cabin altitude.'],
    cockpit: 'Overhead: bleed switches 1 and 2, pack switches, temperature selectors for cockpit and cabin; automatic pressure control with landing field elevation, indication of cabin altitude, rate of climb and pressure differential.',
    pruef: ['Air cycle machine: cooling by expansion in the turbine (bootstrap principle).', 'Cabin pressure is controlled via the outgoing air (outflow valve), not via the incoming air.', 'Maximum pressure differential of the Dash 8-400 about 5.5 psi, cabin altitude about 8000 ft at 25,000 ft.', 'Safety valves limit overpressure and prevent negative differential pressure.'] },
  { id: 'ata24', ata: '24', name: 'Electrical power supply', comps: ['elektrik', 'triebwerk'], view: 'home', act: ['ext', 'eng1', 'taxi'],
    kurz: 'Direct current from starter-generators and batteries, wild frequency alternating current from generators on the propeller gearbox.',
    ablauf: ['Without an engine, batteries or the ground power receptacle supply 28 V DC.', 'During start the DC starter-generator works as a motor and spins up the gas generator (NH).', 'Once the engine runs by itself, it switches to generator mode and feeds the DC network.', 'When the propeller turns, the AC generators supply 115 V wild frequency for heaters, de-icing and large consumers.', 'Static inverters produce 115/26 V AC at 400 Hz from direct current for the instruments.'],
    cockpit: 'Overhead: battery switches (main, aux, standby), DC and AC generator switches, bus tie, ground power; MFD page ELECTRICAL.',
    pruef: ['Variable (wild) frequency AC: the frequency follows the propeller speed, good for resistive loads such as heaters.', 'Starter-generator: one machine for starting and power generation.', 'Transformer rectifier (TRU) converts AC to DC, inverter DC to AC.', 'On generator failure the other network supplies via the bus tie, with load shedding.'] },
  { id: 'ata26', ata: '26', name: 'Fire protection', comps: ['gondel', 'triebwerk', 'apu'], ghost: ['gondel'], view: 'eng', act: ['taxi'],
    kurz: 'Fire detectors in nacelles and baggage compartments, extinguisher bottles for the engines, smoke detectors in the lavatories.',
    ablauf: ['Detection loops in each nacelle detect fire or overheat.', 'In the cockpit the fire handle (PULL FUEL/HYD OFF) of the affected engine lights up.', 'Pulling the handle closes the fuel and hydraulic shutoff valves and disconnects bleed air and generator.', 'Then an extinguisher bottle is discharged into the nacelle; the second is ready and can also be fired into either nacelle.'],
    cockpit: 'Glareshield: fire handles ENG 1 and ENG 2, switches for forward and aft extinguisher bottle, test of the detection loops.',
    pruef: ['Two extinguisher bottles, each can be directed into either engine (two-shot system).', 'Pull the fire handle: fuel, hydraulics and bleed air shut off, generator disconnected.', 'Baggage compartments with smoke detectors; the aft baggage compartment is extinguished with halon.'] },
  { id: 'ata27', ata: '27', name: 'Flight controls', comps: ['querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'klappen'], view: 'rear', act: ['roll', 'pitch', 'yaw', 'flap35', 'gs'],
    kurz: 'Control wheel and pedals: ailerons mechanical, elevator and rudder hydraulically powered, roll spoilers and Fowler flaps.',
    ablauf: ['The control wheel moves the ailerons directly via cables; from small deflections the roll spoilers extend on the down-going side.', 'The control column moves the elevators, whose force is supplied by three actuators each from systems 1, 2 and 3.', 'The pedals control the two-part rudder; the aft segment deflects further.', 'The flap lever moves the double-slotted Fowler flaps via shafts to 0, 5, 10, 15 or 35°.', 'After touchdown all spoilers extend as lift dumpers.'],
    cockpit: 'Control wheels, pedals, flap lever, trim switches on the wheel, roll and pitch disconnect handles, yaw damper in the autopilot.',
    pruef: ['Roll spoilers reduce the adverse yaw of the ailerons.', 'Fowler flap: increases area and camber; the slots energise the boundary layer.', 'T-tail: risk of deep stall, hence the stick pusher.', 'Tandem rudder: high side force for Vmca from a small area.'] },
  { id: 'ata28', ata: '28', name: 'Fuel', comps: ['kraftstoff', 'triebwerk'], ghost: ['fluegel', 'gondel', 'rumpf'], view: 'top', act: ['taxi', 'fuel', 'park'],
    kurz: 'Two integral tanks in the wing with collector bays at the nacelles, ejector pumps and electric auxiliary pumps.',
    ablauf: ['Ejector pumps, driven by fuel under pressure, transfer fuel from the main tank into the collector bay.', 'The electric auxiliary pump pushes fuel from the collector bay to the engine.', 'The engine-driven high-pressure pump and the fuel metering unit (FMU) deliver the quantity the FADEC demands.', 'Via crossfeed one tank supplies both sides; transfer balances differences.'],
    cockpit: 'Fuel panel: tank auxiliary pumps 1 and 2, transfer, crossfeed; tank contents and fuel temperature on the engine display.',
    pruef: ['Integral tank: the wing box itself is the tank (sealed).', 'Ejector pump without moving parts, uses a motive jet.', 'Fuel quantity is measured capacitively.', 'Dash 8-400: about 5318 kg normal capacity.'] },
  { id: 'ata29', ata: '29', name: 'Hydraulics', comps: ['hyd1', 'hyd2', 'hyd3', 'hauptfahrwerk', 'bugfahrwerk', 'klappen', 'spoiler', 'hoehenruder', 'seitenruder', 'triebwerk'], view: 'top', act: ['eng1', 'ptu', 'stby', 'gear'],
    kurz: 'Three separate 3000 psi systems: no. 1 from the left engine, no. 2 from the right engine, no. 3 electric as a backup for the elevator.',
    ablauf: ['Each engine-driven pump (EDP) with variable delivery holds 3000 psi.', 'System 1 operates flaps, brakes, inboard spoilers, lower rudder, outboard elevator.', 'System 2 operates landing gear, nose wheel steering, parking brake, outboard spoilers, upper rudder, middle elevator.', 'If system 2 is lost (e.g. engine 2 off), the PTU uses pressure from system 1 to drive a pump in system 2.', 'System 3 supplies the inboard elevator actuators via an accumulator.'],
    cockpit: 'Hydraulic panel: standby pump, PTU switch, isolation valves; pressure and quantity on the MFD page HYD.',
    pruef: ['The PTU transfers power, not fluid, between two systems.', 'A priority valve protects the flight controls when pressure drops.', 'Accumulators buffer peaks and provide emergency braking (parking brake about 6 applications).', 'Isolation valves close in case of a leak so that the control surfaces keep their pressure.'] },
  { id: 'ata30', ata: '30', name: 'Ice and rain protection', comps: ['eisschutz', 'propeller'], view: 'front', act: ['deice', 'cruise'],
    kurz: 'Pneumatic boots on wing, tail and inlets, electric heating for propellers, windows and probes.',
    ablauf: ['The ice detector or the crew recognises icing, and de-icing is switched on.', 'Distribution valves inflate the boots one after the other with bleed air (fast or slow cycle).', 'The inflated rubber cracks the ice layer, and the airflow tears it off.', 'Between cycles, suction holds the boots flat against the contour.', 'The propeller blades are heated electrically at the roots, as are the windscreens.'],
    cockpit: 'Ice protection panel: airframe mode (fast, slow, manual), prop, windshield, pitot, ref speeds INCR.',
    pruef: ['Boots are a de-icing system, not prevention (anti-icing).', 'Inflating too early can form ice bridges on old boots (classic exam question).', 'Ref speeds INCR: higher approach speeds and earlier stall warning in icing.', 'Ice on the tail can lead to a tailplane stall, especially when extending the flaps.'] },
  { id: 'ata32', ata: '32', name: 'Landing gear', comps: ['hauptfahrwerk', 'bugfahrwerk', 'hyd2'], ghost: ['gondel'], view: 'home', act: ['gear', 'steer', 'park'],
    kurz: 'Retractable landing gear: main gear aft into the nacelles, nose gear forward, all from hydraulics no. 2.',
    ablauf: ['The gear lever controls the valves of system 2.', 'The doors open, the locks release, and the legs swing in.', 'Uplocks hold the legs up, and the doors close.', 'On extension the drag braces lock (downlocks): three green lights.', 'Alternate extension: handles unlock, gravity and air extend the gear, and the hand pump pushes it home.'],
    cockpit: 'Gear lever with indication (3 green), alternate extension handles, steering tiller on the left.',
    pruef: ['Weight-on-wheels switches (WOW) inhibit retraction on the ground.', 'Anti-skid prevents locked wheels.', 'Alternate extension by gravity (free fall).', 'Nose wheel steering: pedals small angle, tiller large angle.'] },
  { id: 'ata34', ata: '34', name: 'Navigation and air data', comps: ['avionik', 'cockpit'], ghost: ['rumpf'], view: 'front', act: ['light'],
    kurz: 'Pitot and static probes for speed and altitude, angle-of-attack vanes for stall protection, weather radar, radio and satellite navigation.',
    ablauf: ['Pitot probes measure total pressure, static ports the ambient pressure.', 'Air data computers calculate IAS, altitude, vertical speed, TAS and Mach from them.', 'Angle-of-attack vanes and computers trigger the stick shaker and, shortly before the stall, the stick pusher.', 'The weather radar in the radome shows precipitation on the MFD.'],
    cockpit: 'PFD with speed, altitude, attitude; MFD with navigation, radar and TCAS; standby instrument.',
    pruef: ['Pitot probe blocked, drain open: IAS drops to zero; pitot and drain blocked: the IAS acts like an altimeter.', 'The stick pusher on the T-tail prevents the deep stall.', 'Static ports on both sides compensate for sideslip errors.'] },
  { id: 'ata36', ata: '36', name: 'Bleed air (pneumatics)', comps: ['zapfluft', 'triebwerk', 'eisschutz'], view: 'home', act: ['taxi', 'deice'],
    kurz: 'Compressor air from the engines supplies air conditioning, pressurisation and de-icing boots.',
    ablauf: ['At high power, air is bled from the low-pressure stage.', 'At low power the HP valve opens and takes air from the high-pressure stage.', 'Shutoff valves separate each side; leak and overheat detectors monitor the ducts.'],
    cockpit: 'Bleed 1 and 2, bleed flow (min, norm, max), leak warnings.',
    pruef: ['Bleed air extraction costs power: higher ITT, less available torque.', 'For take-offs with marginal performance, bleed is reduced or switched off.'] },
  { id: 'ata49', ata: '49', name: 'Auxiliary power and hotel mode', comps: ['apu', 'triebwerk'], ghost: ['rumpf'], view: 'rear', act: ['taxi'],
    kurz: 'On the Dash 8-400 the APU in the tail is an option; without an APU the right engine often runs on the ground with the propeller brake.',
    ablauf: ['The APU is started electrically and supplies DC power and bleed air.', 'In hotel mode the propeller brake holds the right propeller, while the gas generator runs and supplies electricity and air.'],
    cockpit: 'APU panel (if installed), propeller brake on the centre pedestal.',
    pruef: ['The free power turbine allows the propeller brake with the gas generator running.'] },
  { id: 'ata52', ata: '52', name: 'Doors', comps: ['tueren', 'kabine'], view: 'home', act: ['door'],
    kurz: 'Two passenger doors with built-in stairs on the left, plus baggage and service doors.',
    ablauf: ['The stair door hinges outwards about its lower edge and forms the steps.', 'The baggage doors swing up.', 'Sensors report every door to the warning system; with a door open there is a take-off warning.'],
    cockpit: 'Door indication on the MFD (DOORS), warning light.',
    pruef: ['Plug doors are pressed into the frame by cabin pressure.', 'Emergency exits must be usable within the evacuation time.'] },
  { id: 'ata61', ata: '61', name: 'Propeller', comps: ['propeller', 'triebwerk'], view: 'eng', act: ['np1020', 'np850', 'feather', 'rev'],
    kurz: 'Six-bladed variable-pitch propellers with constant speed, feathering and reverse.',
    ablauf: ['The condition lever selects the propeller speed: 850 or 1020 rpm, or start & feather.', 'In flight the PEC keeps the speed constant: more power or more speed means a larger blade angle.', 'Below flight idle (ground only) the power lever sets the blade angle directly (beta range), down to reverse.', 'On engine failure autofeather feathers the propeller, and the drag drops sharply.', 'Overspeed governor and mechanical stops protect against overspeed and too small a blade angle in flight.'],
    cockpit: 'Condition levers 1 and 2, power levers with flight idle gate, alternate feather, autofeather, NP indication on the ED.',
    pruef: ['Constant-speed propeller: speed constant, blade angle variable, good efficiency over a wide speed range.', 'Feathered: blade angle about 80°, propeller stopped, minimum drag.', 'A windmilling propeller produces high drag and a strong yawing moment.', 'Beta range and reverse only on the ground; in flight there is a risk of loss of control.'] },
  { id: 'ata72', ata: '72', name: 'PW150A engine', comps: ['triebwerk', 'propeller'], view: 'eng', preset: 'triebwerk', act: ['eng1', 'to', 'park'],
    kurz: 'Turboshaft with a two-shaft gas generator and a free power turbine that turns the propeller via a gearbox.',
    ablauf: ['Air comes via the inlet below the spinner and the S-duct to the compressor.', 'Three axial stages (low pressure) and a centrifugal compressor (high pressure) compress the air.', 'Kerosene burns in the annular combustor; HP and LP turbines drive the compressors (NH, NL).', 'The two-stage power turbine drives the reduction gearbox via a shaft, and with it the propeller (NP).', 'The exhaust exits on the outer side and still provides some residual thrust.'],
    cockpit: 'Engine display: torque (TRQ), NP, NH, ITT, oil pressure and oil temperature; start via the engine start selector.',
    pruef: ['Free turbine: propeller and gas generator mechanically separate, easy starting, propeller brake possible.', 'Power = torque × speed; the cockpit shows torque.', 'ITT is the most important temperature limit during take-off.', 'Flat rated: full take-off power up to about 37 °C at sea level.'] },
  { id: 'ata76', ata: '76', name: 'Engine controls: power and condition levers', comps: ['cockpit', 'propeller', 'triebwerk'], view: 'pilot', act: ['taxi', 'to', 'cruise', 'rev'],
    kurz: 'Two levers per engine: power lever for power, condition lever for propeller speed and fuel.',
    ablauf: ['Power lever: from max reverse via disc and flight idle to max; the FADEC converts the lever position into power (torque).', 'Condition lever: fuel off, start & feather, min 850, max 1020; it sets the target propeller speed.', 'For take-off: condition to 1020, power lever into the rating detent; the FADEC delivers take-off torque.', 'In cruise: condition 850 lowers noise and fuel burn.', 'After landing: power levers over the flight idle gate into disc and reverse.'],
    cockpit: 'Centre pedestal: power levers with gate, condition levers; rating selection (NTOP, MTOP, MCL, MCR).',
    pruef: ['On a turboprop the power lever controls torque, the condition lever the speed.', 'The flight idle gate prevents beta in flight.', 'Uptrim: if one engine fails, the FADEC increases the power of the other.'] }
];
const sysListEl = $('sysList'), docEl = $('doc');
SYSDOC.forEach((d, i) => {
  const li = document.createElement('li'), col = byId[d.comps[0]] ? byId[d.comps[0]].color : 0x888888;
  li.innerHTML = '<button type="button" data-i="' + i + '"><span class="ata"><i style="--c:' + hex(col) + '"></i>ATA ' + esc(d.ata) + '</span><b>' + esc(d.name) + '</b></button>';
  sysListEl.appendChild(li); d.btn = li.firstChild; d.col = col;
});
const BASEV = ['rumpf', 'tueren', 'fluegel', 'seitenleitwerk', 'hoehenleitwerk', 'gondel', 'propeller', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'eisschutz'];
const SYSIDS = ['kraftstoff', 'hyd1', 'hyd2', 'hyd3', 'elektrik', 'zapfluft', 'klima', 'apu', 'triebwerk', 'avionik'];
/* Weiter-Leiste (Projektregel: der Weiter-Knopf ist immer sichtbar und bedienbar): liegt fest unten im Menü, am Handy über der
   Reiterleiste. Im Reiter Systems blättert sie die Kapitel, in Flight physics die Lektionen; in den anderen Reitern führt sie zu dem
   zurück, was zuletzt offen war. Übernommen von der CRJ900-Seite (crj900/src/js/08b-modes.js). */
const NX = document.createElement('div'); NX.className = 'rl-away d8-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
let nxLast = '', nxDoc = null;                                    // 'sys' oder 'pof': zuletzt gelesen; nxDoc = zuletzt offenes Kapitel (der Reiter Parts schliesst es)
/* Handy: Anfang des Textes unter das stehende Bild rollen (scrollIntoView würde ihn dahinter verstecken) */
function showTop(el) { window.scrollBy({ top: el.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' }); }
function nextBar() {
  if (S.mode === 'sys' && S.doc) { nxLast = 'sys'; nxDoc = S.doc; } else if (S.mode === 'pof') nxLast = 'pof';
  const at = document.querySelector('.ar-tab[aria-selected=true]'), tab = at ? at.dataset.tab : '';
  if (tab === 'controls' && S.mode === 'sys' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl';   // sonst bliebe der Reiter leer
  const sys = nxLast === 'sys', list = sys ? SYSDOC : LESSONS, i = sys ? SYSDOC.indexOf(S.doc || nxDoc) : LESSONS.indexOf(S.les), on = !!nxLast && i >= 0;
  NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === (sys ? 'systems' : 'physics'), p = list[i - 1], n = list[i + 1], no = k => sys ? 'Chapter ' + (k + 1) : 'Lesson ' + (k + 1);
  const l = here ? (p ? [i - 1, '‹ ' + no(i - 1), p.name] : null) : [i, '‹ Back to ' + no(i).toLowerCase(), list[i].name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>' + no(i) + ' of ' + list.length + '</small><b>' + esc(list[i].name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || list[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, sys = nxLast === 'sys', t = sys ? 'systems' : 'physics', at = document.querySelector('.ar-tab[aria-selected=true]');
  if ((!at || at.dataset.tab !== t) && window.Rahmen && Rahmen.show) Rahmen.show(t);
  if (sys) { if (S.doc !== SYSDOC[k]) showSysDoc(SYSDOC[k]); } else if (S.les !== LESSONS[k]) loadLesson(LESSONS[k]);
  nextBar();
  const pn = document.querySelector('[data-panel=' + t + ']'), el = sys ? docEl : lesTextEl;
  if (PHONE.matches) showTop(el); else if (pn) pn.scrollTop = sys ? 0 : Math.max(0, el.getBoundingClientRect().top - pn.getBoundingClientRect().top + pn.scrollTop - 12);
});
document.querySelectorAll('.ar-tab').forEach(b => new MutationObserver(nextBar).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
function showSysDoc(d) {
  S.doc = d;
  SYSDOC.forEach(x => x.btn.setAttribute('aria-current', x === d));
  if (d.preset) runPreset(PRESETS.filter(p => p.id === d.preset)[0]);
  else {
    const inner = d.comps.some(id => SYSIDS.indexOf(id) >= 0), vis = d.comps.concat(inner ? SKINS.concat(['propeller', 'hauptfahrwerk', 'bugfahrwerk']) : BASEV);
    const ghost = d.ghost || (inner ? SKINS : []);
    comps.forEach(c => { c.vis = vis.indexOf(c.id) >= 0; const g = ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
    S.preset = null; S.cut = 'aus'; applyCut(); applyVis(); goView(d.view);
    // Schilder bleiben aus, bis man sie selbst einschaltet (Dejan 15.12.2026).
  }
  docEl.innerHTML = '<div class="dh"><div><span class="ata"><i style="--c:' + hex(d.col) + '"></i>ATA ' + esc(d.ata) + '</span><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p><p class="live" id="docLive"></p>' +
    '<div class="demo">' + d.act.map(k => '<button type="button" class="btn" data-a="' + k + '">' + esc(ACTS[k][0]) + '</button>').join('') + '<button type="button" class="btn rpopen" data-a="__ctl">All controls</button></div>' +
    '<h3>How it works</h3><ol class="steps">' + d.ablauf.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol>' +
    '<h3>In the cockpit</h3><p class="cock">' + esc(d.cockpit) + '</p>' +
    '<h3>ATPL exam knowledge</h3><ul class="exam">' + d.pruef.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<h3>Parts in the model</h3><div class="chips">' + d.comps.filter(id => byId[id]).map(id => '<button type="button" data-c="' + id + '"><i style="--c:' + hex(byId[id].color) + '"></i>' + esc(byId[id].name) + '</button>').join('') + '</div>' +
    '<div class="pn">' + (function () { const i = SYSDOC.indexOf(d), p = SYSDOC[i - 1], n = SYSDOC[i + 1];
      return '<button type="button" data-n="' + (i - 1) + '"' + (p ? '' : ' disabled') + '><small>‹ ATA ' + (p ? esc(p.ata) : '') + '</small>' + (p ? esc(p.name) : '') + '</button><button type="button" data-n="' + (i + 1) + '"' + (n ? '' : ' disabled') + '><small>ATA ' + (n ? esc(n.ata) : '') + ' ›</small>' + (n ? esc(n.name) : '') + '</button>'; })() + '</div>';
  docEl.scrollTop = 0; syncDocLive(); nextBar();
  if (PHONE.matches) setTab('info');
}
function syncDocLive() { const el = $('docLive'); if (!el || !S.doc) return; el.textContent = liveText(S.doc.comps[0]); }
sysListEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showSysDoc(SYSDOC[+b.dataset.i]); });
docEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.a === '__ctl') { document.body.dataset.rp = 'ctl'; return; }
  if (b.dataset.a) { ACTS[b.dataset.a][1](); setTimeout(syncDocLive, 300); return; }
  if (b.dataset.c) { const c = byId[b.dataset.c]; if (!c.vis) { c.vis = true; applyVis(); } focusComp(c); return; }
  if (b.dataset.n != null) showSysDoc(SYSDOC[+b.dataset.n]);
});

/* ====================== FLUGPHYSIK TURBOPROP ====================== */
const PF = { tas: 150, pwr: 80, np: 1020, pl: 50, phi: 0, ice: 0, e1: 'run', boots: false, show: { forces: true, angles: true, flow: false } };
const KT = 0.5144, RHO0 = 1.225, PMAX = 3781e3, R75 = 0.75 * PR_R, ADISC = PI * PR_R * PR_R, WGT = 27000 * 9.81, SW = 63.1, ARW = 12.8;
const PCOL = { thr: '#0aac23', drag: '#dc3c3d', rot: '#ffb224', tas: '#56c2f0', res: '#e8e8e8', chord: '#ff6ad5', yaw: '#fbb315', rud: '#b070ff' };
/* Propeller an einem Betriebspunkt (75 % Radius): Helixwinkel, Blattwinkel (Constant Speed), Anstellwinkel, Schub */
function propPt(tas, pwr, np) {
  const V0 = Math.max(0.1, tas * KT), w = np / 60 * TAU, phi = Math.atan2(V0, Math.max(1, w * R75)) / D2R;
  const alpha = np < 50 ? 0 : 1.5 + 7 * pwr / 100, beta = np < 50 ? 80 : phi + alpha;
  const P = PMAX * pwr / 100, eta = 0.86 * (1 - Math.exp(-V0 / 32));
  const T0 = 0.75 * Math.cbrt(2 * RHO0 * ADISC * P * P);
  const Th = np < 50 ? 0 : Math.min(T0, eta * P / V0);
  return { V: V0, w, phi, alpha, beta, T: Th, P, u: w * R75 };
}
const thrTP = (tas, pwr) => propPt(tas, pwr, 1020).T;
const dragA = (tas, ice) => { const V0 = Math.max(25, tas * KT), q = 0.5 * RHO0 * V0 * V0, k = 1 / (PI * 0.8 * ARW), cl = WGT / (q * SW), cd0 = 0.027 * (1 + 0.6 * (ice || 0)); return q * SW * (cd0 + k * cl * cl); };
const VMD = Math.sqrt(2 * WGT / (RHO0 * SW)) * Math.pow(1 / (PI * 0.8 * ARW) / 0.027, 0.25) / KT;
/* Giermoment bei Ausfall links: rechts Startschub, links Windmühlen- oder Segelstellungswiderstand */
const deadDrag = (tas, st) => { const q = 0.5 * RHO0 * Math.pow(tas * KT, 2); return st === 'feather' ? 0.0015 * q * ADISC : 0.10 * q * ADISC; };
function yawReq(tas, st) { return (thrTP(tas, 100) + (st === 'run' ? -thrTP(tas, 100) : deadDrag(tas, st))) * (ZN + 0.45); }
const KRUD = 70;
const yawAvail = (tas, phi) => KRUD * Math.pow(tas * KT, 2) * (1 + 0.045 * clamp(phi, -5, 5));
function vmca(st, phi) { for (let t = 40; t < 260; t += 0.5) if (yawAvail(t, phi) >= yawReq(t, st === 'run' ? 'wind' : st)) return t; return 260; }
function iceCL(a, ice) { const amax = lerp(15.5, 9.5, ice), clmax = lerp(1.62, 1.12, ice), sl = (clmax - 0.25) / (amax - 1.2); const l0 = 0.25 + sl * a; if (a <= amax - 2) return l0; if (a <= amax) return lerp(l0, clmax, sstep(amax - 2, amax, a)); return clmax - (a - amax) * 0.09; }

const LESSONS = [
  { id: 'prop', no: 1, name: 'Blade angle and angle of attack of the propeller blade', chart: 'blatt', view: 'pprop', set: { tas: 150, pwr: 70, np: 1020, e1: 'run', ice: 0 }, show: { forces: true, angles: true, flow: false },
    html: '<p>Each propeller blade is a rotating wing. Its aerofoil sees an oncoming flow made of two parts: the rotational speed <b>ω·r</b> from the rotation and the flight speed <b>TAS</b> from the front. Together they give the path of the blade along a helix.</p><div class="fx">tan φ = TAS / (ω·r)<br>α = β − φ</div><p>φ is the helix angle of the path, β the blade angle (chord line against the plane of rotation), α the angle of attack of the blade aerofoil. Because ω·r increases outwards, the blade is twisted: a large blade angle inboard, a small one outboard, so that α stays similar everywhere.</p><p class="key"><span style="--c:#ffb224">ω·r rotational speed</span> <span style="--c:#56c2f0">TAS</span> <span style="--c:#e8e8e8">blade path</span> <span style="--c:#ff6ad5">chord line</span></p><p class="try">Raise the TAS: with a fixed blade angle α would become smaller until the propeller produces no more thrust. The constant speed governor increases β, and α stays in the good range. Then lower NP: φ becomes larger.</p>' },
  { id: 'cs', no: 2, name: 'Constant speed, beta, reverse and feathering', chart: 'bereich', view: 'pprop', set: { tas: 0, pwr: 10, np: 1020, pl: 10, e1: 'run' }, show: { forces: false, angles: true, flow: false },
    html: '<p>In flight the propeller control (PEC) holds the speed set by the condition lever (850 or 1020 rpm). If you add power, the propeller would turn faster; the governor increases the blade angle until the speed is right again. The pilot controls torque with the power lever and speed with the condition lever.</p><p>Below <b>flight idle</b> (only on the ground, via a gate) the power lever sets the blade angle directly: the <b>beta range</b> for taxiing with little thrust, beyond it <b>reverse</b> with a negative blade angle as a brake. In the <b>feathered</b> position the blade is almost parallel to the oncoming flow (about 80°); the propeller no longer turns and produces hardly any drag.</p><div class="fx">Power P = torque Q × ω</div><p class="try">Move the power lever from +100 via flight idle (+25) and disc (0) to −100 and watch the blade aerofoil; with the camera "Front" you see the whole blades. With "Feather" on engine 1 the blades turn into the wind.</p>' },
  { id: 'schub', no: 3, name: 'Thrust and power: turboprop versus jet', chart: 'schub', view: 'p34', set: { tas: 160, pwr: 100, np: 1020, e1: 'run' }, show: { forces: true, angles: false, flow: false },
    html: '<p>A turboshaft delivers roughly constant <b>power</b>, a jet engine roughly constant <b>thrust</b>. For the propeller</p><div class="fx">T = η · P / TAS</div><p>Thrust is very high at low speed (short take-off distance, good acceleration) and falls as speed increases. Where the thrust curve crosses the drag curve lies the maximum level speed.</p><p>For propeller aircraft the <b>best range</b> is at the minimum drag speed (V<sub>md</sub>, best L/D), the <b>longest endurance</b> at minimum power required (V<sub>mp</sub> ≈ 0.76 V<sub>md</sub>). For the jet both are higher (best range ≈ 1.32 V<sub>md</sub>, longest endurance at V<sub>md</sub>).</p><p class="key"><span style="--c:#0aac23">Thrust</span> <span style="--c:#dc3c3d">Drag</span></p><p class="try">Reduce the power: the green curve drops, and the intersection with the drag moves to the left.</p>' },
  { id: 'asym', no: 4, name: 'Engine failure, critical engine and Vmca', chart: 'vmca', view: 'ptop', set: { tas: 130, pwr: 100, np: 1020, e1: 'wind', phi: 0 }, show: { forces: true, angles: false, flow: false },
    html: '<p>If an engine fails, the thrust of the other creates a yawing moment about the centre of gravity. A <b>windmilling</b> propeller adds to it with high drag; when <b>feathered</b> this drag drops sharply. The rudder must balance the moment; its force grows with dynamic pressure, i.e. with V².</p><div class="fx">V<sub>mca</sub>: rudder moment(V) = yawing moment(V)</div><p>Seen from behind, both propellers of the Dash 8-400 turn clockwise. At high angle of attack the down-going blade (right) produces more thrust (P-factor), and the thrust line moves to the right. The right engine therefore has the longer lever arm: if the <b>left</b> one fails, the yawing moment is largest. The left engine is the <b>critical</b> one.</p><p>Up to 5° of bank towards the live engine reduces V<sub>mca</sub>, because a component of the weight helps with the balance and the sideslip angle becomes smaller.</p><p class="key"><span style="--c:#0aac23">Thrust right</span> <span style="--c:#dc3c3d">Drag left</span> <span style="--c:#fbb315">Yawing moment</span> <span style="--c:#b070ff">Rudder force</span></p><p class="try">Feather engine 1 and see how V<sub>mca</sub> drops. Then bank +5° (towards the live engine) and −5°.</p>' },
  { id: 'strahl', no: 5, name: 'Propeller slipstream, swirl and blown wing', chart: 'strahl', view: 'prear', set: { tas: 110, pwr: 90, np: 1020, e1: 'run' }, show: { forces: true, angles: false, flow: true },
    html: '<p>The propeller accelerates the air backwards. In the slipstream the dynamic pressure is higher than in the free flow:</p><div class="fx">q<sub>slipstream</sub> / q<sub>∞</sub> = 1 + T / (q<sub>∞</sub> · A)</div><p>At low speed and high power the effect is large. The wing behind the propeller then carries more (<b>blown wing</b>): increasing power reduces the sink rate, removing power costs lift.</p><p>The slipstream rotates with the propeller (<b>swirl</b>). With clockwise rotation seen from behind, the upper part hits the fin from the left and pushes the tail to the right: the nose yaws to the left. With the T-tail, the horizontal tail lies above the slipstream and stays largely undisturbed.</p><p class="try">Increase the power at low speed and watch the slipstream lines and the diagram.</p>' },
  { id: 'eis', no: 6, name: 'Icing and pneumatic de-icing', chart: 'eis', view: 'pwing', set: { tas: 180, pwr: 70, np: 850, e1: 'run', ice: 0.6 }, show: { forces: false, angles: false, flow: false },
    html: '<p>Even a few millimetres of rough ice on the leading edge strongly disturb the flow. The maximum lift coefficient drops, the wing stalls at a <b>lower angle of attack</b> and often without the usual warning, and the drag increases.</p><p>The Dash 8-400 breaks off ice with <b>pneumatic boots</b>: rubber chambers are inflated cyclically with bleed air. Because the stall protection is tuned to the clean wing, the crew selects <b>Ref speeds INCR</b> in icing: higher approach speeds and an earlier stall warning.</p><p class="key"><span style="--c:#56c2f0">clean wing</span> <span style="--c:#dc3c3d">iced wing</span></p><p class="try">Increase the ice accretion, then "Inflate boots". The ice breaks off and the red curve jumps back.</p>' }
];
/* ---------- Szene: Pfeile, Bögen, Linien ---------- */
const POF = new T.Group(); scene.add(POF); POF.visible = false;
function pArrow(col) {
  const m = new T.MeshBasicMaterial({ color: new T.Color(col), depthTest: false, transparent: true, opacity: 0.95, toneMapped: false });
  const g = new T.Group(), sh = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 10), m), hd = new T.Mesh(new T.ConeGeometry(1, 1, 14), m);
  sh.renderOrder = hd.renderOrder = 20; g.add(sh, hd); POF.add(g); return { g, sh, hd };
}
function setArrow(a, from, dir, len, w) {
  w = w || 0.06; if (len < 0.02) { a.g.visible = false; return; } a.g.visible = true;
  const d = dir.clone().normalize(), hl = Math.min(len * 0.4, w * 5);
  a.g.position.copy(from); a.g.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  a.sh.scale.set(w, len - hl, w); a.sh.position.set(0, (len - hl) / 2, 0); a.hd.scale.set(w * 2.4, hl, w * 2.4); a.hd.position.set(0, len - hl / 2, 0);
}
function pLine(col, n) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array((n || 64) * 3), 3));
  const l = new T.Line(g, new T.LineBasicMaterial({ color: new T.Color(col), depthTest: false, transparent: true, toneMapped: false })); l.renderOrder = 21; l.frustumCulled = false; POF.add(l); return l;
}
function setLine(l, pts) { const p = l.geometry.attributes.position, n = pts.length; for (let i = 0; i < p.count; i++) { const q = pts[Math.min(i, n - 1)]; p.setXYZ(i, q.x, q.y, q.z); } p.needsUpdate = true; l.visible = n > 1; }
function arcPts(c0, a, b, r, ang0, ang1, n) { const o = []; n = n || 32; for (let i = 0; i <= n; i++) { const t = lerp(ang0, ang1, i / n); o.push(c0.clone().addScaledVector(a, Math.cos(t) * r).addScaledVector(b, Math.sin(t) * r)); } return o; }
const PA = { rot: pArrow(PCOL.rot), tas: pArrow(PCOL.tas), res: pArrow(PCOL.res), thrL: pArrow(PCOL.thr), thrR: pArrow(PCOL.thr), drag: pArrow(PCOL.drag), dragL: pArrow(PCOL.drag), rud: pArrow(PCOL.rud) };
const PL = { chord: pLine(PCOL.chord, 2), plane: pLine('#8c9cab', 2), phi: pLine(PCOL.res, 33), alpha: pLine(PCOL.chord, 33), yaw: pLine(PCOL.yaw, 41), foil: pLine(PCOL.chord, 61), scale: pLine('#8c9cab', 61), bmark: pLine(PCOL.rot, 2), yawHead: pLine(PCOL.yaw, 3) };
/* Propellerstrahl als Schraubenlinien hinter beiden Propellern */
const SLIP = []; SIDES.forEach(side => { for (let k = 0; k < 3; k++) SLIP.push({ l: pLine(0x9fdcff, 120), side, k }); });
/* Eisansatz an der Flügelvorderkante */
const ICE = (function () {
  const g = []; SIDES.forEach(side => { [[1.47, 3.78], [5.04, ST - 0.18]].forEach(r => { g.push(gridGeo(stepsBy(r[0], r[1], 0.15), range(0, TAU, 10), (s, a) => { const p = foilPt(W, s, 0, true, side), rr = 0.055 * (1 + 0.35 * Math.sin(s * 9.1) * Math.sin(s * 3.3)) * (1 + 0.25 * Math.sin(a * 3 + s * 17)); return [p[0] - 0.02 + Math.cos(a) * rr * 0.8, p[1] + Math.sin(a) * rr + 0.012, p[2]]; })); }); });
  const m = new T.Mesh(merge(g), new T.MeshStandardMaterial({ color: lin(0xe9f4ff), roughness: 0.35, metalness: 0, transparent: true, opacity: 0.9, side: T.DoubleSide })); POF.add(m); return m;
})();
/* Beschriftungen */
const pofLblEl = $('pofLabels'), PLB = {};
function plbl(id, cls) { const d = document.createElement('div'); d.className = 'plbl ' + (cls || ''); pofLblEl.appendChild(d); PLB[id] = { d, p: V(), on: false }; return PLB[id]; }
['rot', 'tas', 'res', 'chord', 'phi', 'alpha', 'thrL', 'thrR', 'drag', 'dragL', 'yaw', 'rud', 'beta', 'pf', 'swirl'].forEach(k => plbl(k, ['phi', 'alpha', 'beta'].indexOf(k) >= 0 ? 'ang' : ''));
function setLbl(id, p, txt, col) { const L = PLB[id]; L.on = true; L.p.copy(p); if (L.t !== txt) { L.d.innerHTML = txt; L.t = txt; } L.d.style.setProperty('--c', col || '#8c9cab'); }
function drawPofLabels(w, h) {
  const top = PHONE.matches ? 70 : 130;
  Object.keys(PLB).forEach(k => {
    const L = PLB[k]; if (!L.on) { L.d.style.visibility = 'hidden'; return; }
    _v.copy(L.p).project(camera); if (_v.z > 1) { L.d.style.visibility = 'hidden'; return; }
    const x = clamp((_v.x + 1) / 2 * w, 8, w - L.d.offsetWidth - 8), y = clamp((1 - _v.y) / 2 * h, top, h - 80);
    L.d.style.visibility = 'visible'; L.d.style.transform = 'translate(' + Math.round(x + 6) + 'px,' + Math.round(y - 10) + 'px)';
  });
}
/* ---------- Kamera der Lektionen ---------- */
const PCL = V(XP, YP, ZN);
const PVIEWS = {
  pprop: { p: PCL.clone().add(V(-0.75, R75 + 7.5, -0.85)), t: PCL.clone().add(V(-0.7, R75, -0.9)) },
  pfront: { p: V(-3.6, 1.9, ZN + 2.2), t: PCL.clone().add(V(0, 0, -0.6)) },
  ptop: { p: V(17.0, 66, 0.01), t: V(17.0, 0, 0) },
  p34: { p: V(-13, 8.5, 24), t: V(14.2, 0.8, 0) },
  pside: { p: V(16.4, 1.4, 46), t: V(16.4, 1.4, 0) },
  prear: { p: V(46, 9, 16), t: V(18, 1.6, 0) },
  pwing: { p: V(6.6, 4.3, 13.2), t: V(14.2, 1.95, 8.4) }
};
function pofView(v, dur) {
  S.pview = v; const lv = v === 'lesson' ? (S.les ? S.les.view : 'p34') : v, w = PVIEWS[lv]; if (!w) return;
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  flyTo(w.p.clone(), w.t.clone(), dur);
  document.querySelectorAll('#pofCam button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
}
$('pofCam').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pofView(b.dataset.v); });
$('pofShow').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; PF.show[b.dataset.k] = !PF.show[b.dataset.k]; syncPof(); });

/* ---------- Lektionen laden, Regler ---------- */
const lesListEl = $('lesList'), lesTextEl = $('lesText');
LESSONS.forEach((l, i) => { const li = document.createElement('li'); li.innerHTML = '<button type="button" data-i="' + i + '"><span>' + l.no + '</span>' + esc(l.name) + '</button>'; lesListEl.appendChild(li); l.btn = li.firstChild; });
lesListEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) loadLesson(LESSONS[+b.dataset.i]); });
function loadLesson(l, dur) {
  S.les = l; LESSONS.forEach(x => x.btn.setAttribute('aria-current', x === l));
  Object.assign(PF, { tas: 150, pwr: 80, np: 1020, pl: 50, phi: 0, ice: 0, e1: 'run', boots: false }, l.set); PF.show = Object.assign({}, l.show);
  lesTextEl.innerHTML = '<h2>' + esc(l.name) + '</h2><p class="sub">Lesson ' + l.no + ' of ' + LESSONS.length + '</p>' + l.html;
  S.chart = l.chart; syncPof(); pofView('lesson', dur); nextBar();
}
const SLD = [['pTas', 'tas', v => Math.round(v) + ' kt'], ['pPwr', 'pwr', v => Math.round(v) + ' %'], ['pNp', 'np', v => Math.round(v)], ['pPl', 'pl', v => plTxt(v / 100)], ['pPhi', 'phi', v => (v > 0 ? '+' : '') + nf(v, 1) + '°'], ['pIce', 'ice', v => Math.round(v * 100) + ' %']];
SLD.forEach(s => $(s[0]).addEventListener('input', e => { let v = +e.target.value; if (s[1] === 'ice') v /= 100; PF[s[1]] = v; if (s[1] === 'pl') PF.pwr = clamp((v / 100 - FL_IDLE) / (1 - FL_IDLE) * 100, 0, 100); syncPof(); }));
[['pE1run', 'run'], ['pE1wind', 'wind'], ['pE1fth', 'feather']].forEach(q => $(q[0]).addEventListener('click', () => { PF.e1 = q[1]; syncPof(); }));
$('pBoots').addEventListener('click', () => { PF.boots = true; PF.bootT = 0; syncPof(); });
$('pofReset').addEventListener('click', () => { if (S.les) loadLesson(S.les); });
$('chartSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.chart = b.dataset.c; syncPof(); } });

/* Flugzeugzustand aus den Reglern */
function pofApply() {
  const L = S.les ? S.les.id : '', ground = L === 'cs' && PF.pl / 100 < FL_IDLE;
  A.air = !ground; A.gear = A.gearT = ground ? 0 : 1; A.flap = A.flapT = L === 'strahl' ? 15 : 0; A.door = A.doorT = 0; A.gs = A.gsT = 0; A.tas = PF.tas;
  A.roll = 0; A.pitch = 0; A.yaw = L === 'asym' && PF.e1 !== 'run' ? clamp(yawReq(PF.tas, PF.e1) / yawAvail(PF.tas, PF.phi), 0, 1) : 0;
  const pp = propPt(PF.tas, PF.pwr, PF.np);
  ENG.forEach((e, i) => {
    const dead = i === 0 && PF.e1 !== 'run';
    e.on = true; e.nh = dead ? (PF.e1 === 'wind' ? 18 : 0) : 64 + 34 * PF.pwr / 100;
    if (L === 'cs') {
      const pl = PF.pl / 100; e.beta = dead && PF.e1 === 'feather' ? 80 : pl < FL_IDLE ? (pl < 0 ? lerp(0, -13, -pl) : lerp(2, 9, pl / FL_IDLE)) : pp.beta; e.np = dead && PF.e1 === 'feather' ? 0 : PF.np;
    } else { e.beta = dead ? (PF.e1 === 'feather' ? 80 : 18) : pp.beta; e.np = dead ? (PF.e1 === 'feather' ? 0 : 640) : PF.np; }
    e.tq = dead ? 0 : 7 + 88 * PF.pwr / 100; e.itt = dead ? 200 : 430 + 380 * PF.pwr / 100;
  });
}
function syncPof() {
  SLD.forEach(s => { const v = PF[s[1]]; $(s[0]).value = s[1] === 'ice' ? Math.round(v * 100) : v; $(s[0] + 'O').textContent = s[2](v); });
  const L = S.les ? S.les.id : '';
  /* nur die Regler zeigen, die in der Lektion wirken */
  const use = { prop: ['pTas', 'pPwr', 'pNp'], cs: ['pPl', 'pNp'], schub: ['pTas', 'pPwr'], asym: ['pTas', 'pPhi'], strahl: ['pTas', 'pPwr'], eis: ['pIce'] }[L] || [];
  SLD.forEach(s => { $(s[0]).closest('.sl').style.display = use.indexOf(s[0]) >= 0 ? '' : 'none'; });
  $('pE1run').closest('.blk').querySelector('.grid-btn').style.display = L === 'asym' || L === 'cs' || L === 'strahl' ? '' : 'none';
  $('pE1run').closest('.blk').querySelector('h3').style.display = L === 'asym' || L === 'cs' || L === 'strahl' ? '' : 'none';
  $('pBoots').style.display = L === 'eis' ? '' : 'none';
  [['pE1run', 'run'], ['pE1wind', 'wind'], ['pE1fth', 'feather']].forEach(q => $(q[0]).setAttribute('aria-pressed', PF.e1 === q[1]));
  document.querySelectorAll('#pofShow button').forEach(b => b.setAttribute('aria-pressed', !!PF.show[b.dataset.k]));
  document.querySelectorAll('#chartSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.chart));
  pofApply(); pofScene(); drawChart(); drawHud(); dirty = true;
}

/* ---------- 3D-Überlagerungen ---------- */
let swT = 0;
function pofScene() {
  Object.keys(PLB).forEach(k => { PLB[k].on = false; PLB[k].d.classList.remove('warn'); });
  Object.keys(PA).forEach(k => { PA[k].g.visible = false; }); Object.keys(PL).forEach(k => { PL[k].visible = false; });
  SLIP.forEach(s => { s.l.visible = false; });
  const L = S.les ? S.les.id : '', pp = propPt(PF.tas, PF.pwr, PF.np);
  ICE.visible = PF.ice > 0.01; ICE.material.opacity = 0.35 + 0.6 * PF.ice; const ks = 0.3 + 0.7 * PF.ice; ICE.scale.set(1, 1, 1);
  ICE.material.color.setRGB(0.85, 0.92 * ks + 0.05, 1);
  /* Geschwindigkeitsdreieck am oberen Blatt des linken Propellers bei 75 % Radius */
  if ((L === 'prop' || L === 'cs') && PF.show.angles) {
    const e = ENG[0], bd = L === 'cs' ? e.beta : pp.beta, b = bd * D2R, P0 = PCL.clone().add(V(0, R75, 0)), k = 0.011;
    const ur = pp.u * k, vt = pp.V * k, ex = V(-1, 0, 0), ez = V(0, 0, -1);
    if (L === 'prop') {
      setArrow(PA.rot, P0, ez, ur, 0.025); setLbl('rot', P0.clone().addScaledVector(ez, ur + 0.1), 'ω·r ' + Math.round(pp.u) + ' m/s', PCOL.rot);
      setArrow(PA.tas, P0.clone().addScaledVector(ez, ur), ex, vt, 0.025); setLbl('tas', P0.clone().addScaledVector(ez, ur).addScaledVector(ex, vt * 0.6), 'TAS ' + Math.round(PF.tas) + ' kt', PCOL.tas);
      const rd = ez.clone().multiplyScalar(ur).addScaledVector(ex, vt); setArrow(PA.res, P0, rd, rd.length(), 0.02); setLbl('res', P0.clone().addScaledVector(rd, 0.45).add(V(0.3, 0, 0)), 'Blade path', PCOL.res);
      const ph = Math.atan2(vt, ur);
      setLine(PL.phi, arcPts(P0, ez, ex, 0.7, 0, ph, 32)); setLbl('phi', P0.clone().addScaledVector(ez, 0.75 * Math.cos(ph / 2)).addScaledVector(ex, 0.75 * Math.sin(ph / 2)), 'φ ' + nf(pp.phi, 1) + '°', PCOL.res);
      setLine(PL.alpha, arcPts(P0, ez, ex, 1.15, ph, b, 32)); setLbl('alpha', P0.clone().addScaledVector(ez, 1.2 * Math.cos((ph + b) / 2)).addScaledVector(ex, 1.2 * Math.sin((ph + b) / 2)), 'α ' + nf(pp.alpha, 1) + '°', PCOL.chord);
    }
    const cd = ez.clone().multiplyScalar(Math.cos(b)).addScaledVector(ex, Math.sin(b)), nrm = V(-Math.cos(b), 0, Math.sin(b)).multiplyScalar(-1);
    setLine(PL.chord, [P0.clone().addScaledVector(cd, -0.6), P0.clone().addScaledVector(cd, 1.9)]); setLbl('chord', P0.clone().addScaledVector(cd, 1.95), 'Chord β ' + nf(bd, 1) + '°', PCOL.chord);
    setLine(PL.plane, [P0.clone().addScaledVector(ez, -0.6), P0.clone().addScaledVector(ez, 2.6)]);
    /* Profilschnitt des Blatts (vergrössert) */
    const ch = 0.8, pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, w = Math.abs(2 * u - 1), f = 1 - Math.cos(w * PI / 2), t = 0.10 * nacaT(f) * (u > 0.5 ? 1 : -1) + camb(f, 0.04); pts.push(P0.clone().addScaledVector(cd, (0.5 - f) * ch + 0.2).addScaledVector(nrm, t * ch)); }
    setLine(PL.foil, pts);
  }
  if (L === 'cs') {
    /* Blattwinkel-Skala vor dem linken Propeller: 0° = Drehebene, 90° = in Flugrichtung */
    const c0 = PCL.clone().add(V(-0.1, R75, 0)), r = 1.4, ez = V(0, 0, -1), ex = V(-1, 0, 0), b = ENG[0].beta;
    setLine(PL.scale, arcPts(c0, ez, ex, r, -15 * D2R, 85 * D2R, 60));
    const d = ez.clone().multiplyScalar(Math.cos(b * D2R)).addScaledVector(ex, Math.sin(b * D2R));
    setLine(PL.bmark, [c0, c0.clone().addScaledVector(d, r + 0.3)]);
    setLbl('beta', c0.clone().addScaledVector(d, r + 0.45), 'β ' + nf(b, 0) + '° · ' + (b > 70 ? 'Feather' : b < -1 ? 'Reverse' : PF.pl / 100 < FL_IDLE ? 'Beta (Boden)' : 'Constant Speed'), PCOL.rot);
  }
  /* Schub- und Widerstandspfeile */
  if ((L === 'schub' || L === 'asym' || L === 'strahl') && PF.show.forces) {
    const sc = 1 / 9000, tR = pp.T, tL = PF.e1 === 'run' ? pp.T : 0, pf = L === 'asym' ? 0.45 : 0;
    const pR = V(XP - 0.9, YP, -ZN - pf), pLp = V(XP - 0.9, YP, ZN - pf);
    setArrow(PA.thrR, pR, V(-1, 0, 0), tR * sc, 0.08); setLbl('thrR', pR.clone().add(V(-tR * sc, 0.4, 0)), 'Thrust ' + nf(tR / 1000, 0) + ' kN', PCOL.thr);
    if (tL > 0) { setArrow(PA.thrL, pLp, V(-1, 0, 0), tL * sc, 0.08); setLbl('thrL', pLp.clone().add(V(-tL * sc, 0.4, 0)), 'Thrust ' + nf(tL / 1000, 0) + ' kN', PCOL.thr); }
    else { const dd = deadDrag(PF.tas, PF.e1); setArrow(PA.dragL, V(XP + 0.3, YP, ZN), V(1, 0, 0), Math.max(0.25, dd * sc * 2), 0.08); setLbl('dragL', V(XP + 1.4, YP + 0.5, ZN + 0.6), (PF.e1 === 'wind' ? 'Windmilling ' : 'Feather ') + nf(dd / 1000, 1) + ' kN', PCOL.drag); }
    if (L === 'schub') { const D = dragA(PF.tas, 0); setArrow(PA.drag, V(17.0, 0.6, 0), V(1, 0, 0), D * sc * 2, 0.08); setLbl('drag', V(17.0 + D * sc * 2, 0.9, 0), 'Drag ' + nf(D / 1000, 0) + ' kN', PCOL.drag); }
    if (L === 'asym' && PF.e1 !== 'run') {
      const cg = V(14.5, 1.3, 0), nr = yawReq(PF.tas, PF.e1), na = yawAvail(PF.tas, PF.phi);
      const arc = arcPts(cg, V(-1, 0, 0), V(0, 0, 1), 4.0, -0.35, 0.9, 40); setLine(PL.yaw, arc);
      const e0 = arc[arc.length - 1], e1 = arc[arc.length - 3]; setLine(PL.yawHead, [e0.clone().add(V(0.35, 0, -0.25)), e0, e1.clone().add(V(-0.1, 0, -0.45))]);
      setLbl('yaw', e0.clone().add(V(0, 0.4, 0.3)), 'Yawing moment ' + nf(nr / 1000, 0) + ' kNm', PCOL.yaw);
      const fr = Math.min(nr, na) / 17; setArrow(PA.rud, V(30.7, VT.base + 2.4, 0), V(0, 0, 1), fr * sc * 2.5, 0.07); setLbl('rud', V(30.7, VT.base + 2.9, fr * sc * 2.5 + 0.3), nr > na ? 'Rudder insufficient' : 'Rudder force', nr > na ? '#dc3c3d' : PCOL.rud);
      PLB.rud.d.classList.toggle('warn', nr > na);
      setLbl('pf', V(XP, YP - 1.2, -ZN - 0.5), 'Thrust line offset to the right (P-factor)', PCOL.thr);
    }
  }
  if (L === 'strahl' && PF.show.flow) setLbl('swirl', V(28.2, VT.base + 1.7, 0.8), 'Swirl hits the fin from the left', '#9fdcff');
  POF.visible = S.mode === 'pof';
}
function pofSlip(dt) {
  if (!(PF.show.flow && S.les)) { SLIP.forEach(s => { s.l.visible = false; }); return false; }
  swT += dt; const pp = propPt(PF.tas, PF.pwr, PF.np), vs = Math.sqrt(Math.max(0, pp.V * pp.V + 2 * pp.T / (RHO0 * ADISC))), pitch = TAU * Math.max(6, vs) / Math.max(10, pp.w) * 1.8;
  SLIP.forEach(s => {
    if (s.side > 0 && PF.e1 !== 'run') { s.l.visible = false; return; }
    const pts = [], c0 = V(XP, YP, ZN * s.side), r0 = PR_R * 0.62;
    for (let i = 0; i < 120; i++) { const x = i * 0.16, a = -(x / pitch * TAU) - s.k * TAU / 3 - swT * 1.5, r = r0 * (1 - 0.18 * sstep(0, 3, x)); pts.push(V(c0.x + x, c0.y + Math.cos(a) * r, c0.z + Math.sin(a) * r)); }
    setLine(s.l, pts);
  });
  return true;
}
/* ---------- Werte oben links ---------- */
function drawHud() {
  const L = S.les ? S.les.id : '', pp = propPt(PF.tas, PF.pwr, PF.np), it = [];
  it.push(['TAS', Math.round(PF.tas) + ' kt']); it.push(['NP', Math.round(ENG[1].np) + ' rpm']);
  if (L === 'prop' || L === 'cs') { it.push(['Helix φ', nf(pp.phi, 1) + '°']); it.push(['Blade β', nf(ENG[1].beta, 1) + '°']); if (L === 'prop') it.push(['Blade α', nf(pp.alpha, 1) + '°']); it.push(['ω·r (75 %)', Math.round(pp.u) + ' m/s']); }
  if (L === 'schub' || L === 'strahl') { it.push(['Thrust per eng.', nf(pp.T / 1000, 1) + ' kN']); it.push(['Power per eng.', Math.round(pp.P / 1000) + ' kW']); it.push(['Drag', nf(dragA(PF.tas) / 1000, 1) + ' kN']); }
  if (L === 'schub') it.push(['V_md', Math.round(VMD) + ' kt']);
  if (L === 'strahl') it.push(['q slipstream / q', nf(1 + pp.T / (0.5 * RHO0 * Math.max(1, pp.V * pp.V) * ADISC), 2)]);
  if (L === 'asym') { it.push(['Yawing moment', nf(yawReq(PF.tas, PF.e1) / 1000, 0) + ' kNm']); it.push(['Ruder max.', nf(yawAvail(PF.tas, PF.phi) / 1000, 0) + ' kNm']); it.push(['V_mca', Math.round(vmca(PF.e1, PF.phi)) + ' kt']); }
  if (L === 'eis') { it.push(['Ice accretion', Math.round(PF.ice * 100) + ' %']); it.push(['C_L max', nf(lerp(1.62, 1.12, PF.ice), 2)]); it.push(['α Stall', nf(lerp(15.5, 9.5, PF.ice), 1) + '°']); }
  const st = [];
  if (L === 'asym') { if (PF.e1 === 'run') st.push(['info', 'i', 'Both engines running: no yawing moment']); else { const v = vmca(PF.e1, PF.phi); st.push(PF.tas < v ? ['crit', '!', 'Below V_mca: direction cannot be held'] : ['good', '✓', 'Direction can be held with rudder']); st.push(['info', 'i', PF.e1 === 'wind' ? 'Propeller windmilling' : 'Feather']); } }
  if (L === 'cs') { const b = ENG[1].beta; st.push(ENG[0].beta > 70 ? ['warn', '!', 'Engine 1 feathered'] : b < -1 ? ['ser', '!', 'Reverse, ground only'] : PF.pl / 100 < FL_IDLE ? ['warn', '!', 'Beta range, ground only'] : ['good', '✓', 'Constant speed in flight']); }
  if (L === 'prop') st.push(pp.alpha > 7.5 ? ['warn', '!', 'high blade loading'] : ['good', '✓', 'Blade in the good α range']);
  if (L === 'eis' && PF.ice > 0.3) st.push(['ser', '!', 'Select ref speeds INCR']);
  const sub = s => esc(s).replace(/_(\w+)/, '<sub>$1</sub>');
  $('pofHud').innerHTML = '<dl>' + it.map(x => '<div><dt>' + sub(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>' + (st.length ? '<div class="st">' + st.map(s => '<span class="' + s[0] + '"><b>' + s[1] + '</b>' + sub(s[2]) + '</span>').join('') + '</div>' : '');
}

/* ---------- Diagramm ---------- */
const pcEl = $('pc'), pcq = pcEl.getContext('2d'), pcTip = $('pcTip');
const KF_T = '500 11px "Barlow", Arial, sans-serif', KF_L = '600 11px "Barlow Condensed", Arial, sans-serif';
let CHM = null;
function drawChart() {
  if (S.mode !== 'pof') return;
  const box = $('pcBox').getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(200, box.width), h = Math.max(150, box.height);
  pcEl.width = w * dpr; pcEl.height = h * dpr; const q = pcq; q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, w, h);
  const m = { l: 40, r: 10, t: 10, b: 30 }, pw = w - m.l - m.r, ph = h - m.t - m.b;
  const chf = CHARTS[S.chart]; if (!chf) return; const d = chf();
  const X = x => m.l + (x - d.x[0]) / (d.x[1] - d.x[0]) * pw, Y = y => m.t + ph - (y - d.y[0]) / (d.y[1] - d.y[0]) * ph;
  q.strokeStyle = '#27394b'; q.lineWidth = 1; q.font = KF_T; q.fillStyle = '#8c9cab';
  d.xt.forEach(t => { q.beginPath(); q.moveTo(X(t), m.t); q.lineTo(X(t), m.t + ph); q.stroke(); q.textAlign = 'center'; q.fillText(String(t).replace('.', ','), X(t), h - m.b + 14); });
  d.yt.forEach(t => { q.beginPath(); q.moveTo(m.l, Y(t)); q.lineTo(m.l + pw, Y(t)); q.stroke(); q.textAlign = 'right'; q.fillText(String(t).replace('.', ','), m.l - 5, Y(t) + 4); });
  q.font = KF_L; q.textAlign = 'right'; q.fillText(d.xl, m.l + pw, h - 3); q.save(); q.translate(11, m.t); q.rotate(-PI / 2); q.textAlign = 'right'; q.fillText(d.yl, 0, 0); q.restore();
  (d.bands || []).forEach(b => { q.fillStyle = b.c; q.fillRect(X(b.x0), m.t, X(b.x1) - X(b.x0), ph); q.fillStyle = '#cbd5de'; q.font = KF_L; q.textAlign = 'center'; q.fillText(b.t, (X(b.x0) + X(b.x1)) / 2, m.t + 16 + (b.dy || 0)); });
  q.save(); q.beginPath(); q.rect(m.l, m.t, pw, ph); q.clip();
  d.lines.forEach(L => { q.strokeStyle = L.c; q.lineWidth = L.w || 2; q.setLineDash(L.dash ? [5, 4] : []); q.beginPath(); L.pts.forEach((p, i) => i ? q.lineTo(X(p[0]), Y(p[1])) : q.moveTo(X(p[0]), Y(p[1]))); q.stroke(); });
  q.setLineDash([]);
  (d.vlines || []).forEach(v => { q.strokeStyle = v.c; q.lineWidth = 1.2; q.setLineDash([3, 3]); q.beginPath(); q.moveTo(X(v.x), m.t); q.lineTo(X(v.x), m.t + ph); q.stroke(); q.setLineDash([]); q.fillStyle = v.c; q.font = KF_L; q.textAlign = X(v.x) > m.l + pw - 80 ? 'right' : 'left'; q.fillText(v.t.replace(/_/g, ''), X(v.x) + (q.textAlign === 'right' ? -3 : 3), m.t + ph - 6 - (v.dy || 0)); });
  (d.dots || []).forEach(p => { q.fillStyle = p.c; q.strokeStyle = '#121b25'; q.lineWidth = 2; q.beginPath(); q.arc(X(p.x), Y(p.y), 5, 0, TAU); q.fill(); q.stroke(); });
  q.restore();
  $('pcLeg').innerHTML = d.lines.filter(L => L.n).map(L => '<span><i class="' + (L.dash ? 'dash' : '') + '" style="--c:' + L.c + '"></i>' + L.n + '</span>').join('');
  $('pcCap').innerHTML = d.cap || ''; $('pcSub').textContent = d.sub || '';
  CHM = { d, m, pw };
}
const fnPts = (x0, x1, f, n) => range(x0, x1, n || 80).map(x => [x, f(x)]);
const CHARTS = {
  blatt: () => {
    const fix = 32, pp = propPt(PF.tas, PF.pwr, PF.np);
    return { x: [0, 360], y: [-20, 70], xt: [0, 60, 120, 180, 240, 300, 360], yt: [-20, 0, 20, 40, 60], xl: 'TAS in kt', yl: 'Winkel in °', sub: '75 % Radius, NP ' + Math.round(PF.np),
      lines: [{ n: 'Helix angle φ', c: PCOL.res, pts: fnPts(0, 360, t => propPt(t, PF.pwr, PF.np).phi) }, { n: 'Blade angle β (constant speed)', c: PCOL.chord, pts: fnPts(0, 360, t => propPt(t, PF.pwr, PF.np).beta) },
        { n: 'α at fixed β = 32°', c: PCOL.rot, dash: true, pts: fnPts(0, 360, t => fix - propPt(t, PF.pwr, PF.np).phi) }],
      dots: [{ x: PF.tas, y: pp.phi, c: PCOL.res }, { x: PF.tas, y: pp.beta, c: PCOL.chord }],
      cap: 'With a fixed pitch the blade angle of attack falls as speed rises (dashed), and at low speed it becomes too large. The constant-speed propeller moves β along with φ, and α stays small and favourable.' };
  },
  bereich: () => {
    const b = ENG[0].beta;
    return { x: [-20, 90], y: [0, 1], xt: [-20, 0, 20, 40, 60, 80], yt: [], xl: 'Blade angle β in ° (teaching values)', yl: '', sub: 'Blade angle ranges',
      bands: [{ x0: -15, x1: -1, c: 'rgba(220,60,61,.22)', t: 'Reverse', dy: 36 }, { x0: -1, x1: 10, c: 'rgba(251,179,21,.18)', t: 'Beta (Boden)', dy: 18 }, { x0: 10, x1: 60, c: 'rgba(10,172,35,.16)', t: 'Flight range, constant speed' }, { x0: 76, x1: 86, c: 'rgba(140,156,171,.25)', t: 'Feather', dy: 18 }],
      lines: [], vlines: [{ x: b, c: '#ffb224', t: 'β ' + nf(b, 0) + '°' }],
      cap: 'Flight idle separates the flight range from the beta range. Below it the power lever controls the blade angle directly, permitted only on the ground. The angles are rounded teaching values, not manufacturer data.' };
  },
  schub: () => {
    const v = PF.tas, D = t => dragA(t) / 1000, Tt = t => 2 * thrTP(t, PF.pwr) / 1000, Tj = t => 2 * 0.62 * thrTP(60, 100) / 1000 * (1 - 0.0011 * t);
    let vmax = 0; for (let t = 100; t <= 400; t += 1) if (Tt(t) >= D(t)) vmax = t;
    return { x: [0, 360], y: [0, 140], xt: [0, 60, 120, 180, 240, 300, 360], yt: [0, 40, 80, 120], xl: 'TAS in kt (sea level)', yl: 'Kraft in kN', sub: 'Power ' + Math.round(PF.pwr) + ' %',
      lines: [{ n: 'Thrust turboprop (2 eng.)', c: PCOL.thr, pts: fnPts(5, 360, Tt) }, { n: 'Thrust jet (comparison)', c: '#8c9cab', dash: true, pts: fnPts(0, 360, Tj) }, { n: 'Drag', c: PCOL.drag, pts: fnPts(70, 360, D) }],
      vlines: [{ x: VMD * 0.76, c: '#56c2f0', t: 'V_mp', dy: 22 }, { x: VMD, c: '#ffb224', t: 'V_md' }].concat(vmax && vmax < 360 ? [{ x: vmax, c: PCOL.thr, t: 'V_max', dy: 28 }] : []),
      dots: [{ x: v, y: Tt(v), c: PCOL.thr }, { x: Math.max(70, v), y: D(Math.max(70, v)), c: PCOL.drag }],
      cap: 'The turboshaft thrust T = η·P/V falls with speed, while jet thrust stays almost the same. Best range of the propeller aircraft at V<sub>md</sub> (' + Math.round(VMD) + ' kt EAS), longest endurance at V<sub>mp</sub>. Simplified model, 27 t.' };
  },
  vmca: () => {
    const st = PF.e1 === 'run' ? 'wind' : PF.e1, v = vmca(st, PF.phi);
    return { x: [60, 220], y: [0, 400], xt: [60, 100, 140, 180, 220], yt: [0, 100, 200, 300, 400], xl: 'Speed in kt', yl: 'Yawing moment in kNm', sub: 'Failure left, right at take-off power',
      lines: [{ n: 'Yawing moment, windmilling', c: PCOL.drag, w: st === 'wind' ? 2.5 : 1.2, dash: st !== 'wind', pts: fnPts(60, 220, t => yawReq(t, 'wind') / 1000) }, { n: 'Yawing moment, feathered', c: PCOL.yaw, w: st === 'feather' ? 2.5 : 1.2, dash: st !== 'feather', pts: fnPts(60, 220, t => yawReq(t, 'feather') / 1000) },
        { n: 'Max. rudder moment (φ ' + nf(PF.phi, 1) + '°)', c: PCOL.rud, pts: fnPts(60, 220, t => yawAvail(t, PF.phi) / 1000) }],
      vlines: [{ x: v, c: '#ffb224', t: 'Vmca ' + Math.round(v) + ' kt' }], dots: [{ x: PF.tas, y: yawReq(PF.tas, st) / 1000, c: '#e8e8e8' }],
      cap: 'Left of the intersection the rudder is no longer sufficient. Feathering lowers the yawing moment and thus V<sub>mca</sub>, as does up to 5° of bank towards the live engine. Teaching model, not certified values.' };
  },
  strahl: () => {
    const r = (t, p) => { const pp = propPt(t, p, PF.np); return 1 + pp.T / (0.5 * RHO0 * Math.max(1, pp.V * pp.V) * ADISC); };
    return { x: [60, 300], y: [1, 3], xt: [60, 120, 180, 240, 300], yt: [1, 1.5, 2, 2.5, 3], xl: 'TAS in kt', yl: 'q in slipstream / q free', sub: 'Dynamic pressure in the propeller slipstream',
      lines: [{ n: 'Power ' + Math.round(PF.pwr) + ' %', c: PCOL.thr, pts: fnPts(60, 300, t => r(t, PF.pwr)) }, { n: '100 %', c: '#8c9cab', dash: true, pts: fnPts(60, 300, t => r(t, 100)) }, { n: '30 %', c: '#56c2f0', dash: true, pts: fnPts(60, 300, t => r(t, 30)) }],
      dots: [{ x: clamp(PF.tas, 60, 300), y: r(clamp(PF.tas, 60, 300), PF.pwr), c: PCOL.thr }],
      cap: 'At low speed and high power the dynamic pressure behind the propeller is a multiple of the free flow: the wing in the slipstream carries more, and tail parts in the slipstream are more effective.' };
  },
  eis: () => ({ x: [0, 20], y: [0, 1.8], xt: [0, 4, 8, 12, 16, 20], yt: [0, 0.5, 1, 1.5], xl: 'Angle of attack α in °', yl: 'C_L', sub: 'Wing without flaps',
    lines: [{ n: 'clean', c: '#56c2f0', pts: fnPts(0, 20, a => iceCL(a, 0), 120) }, { n: 'Ice accretion ' + Math.round(PF.ice * 100) + ' %', c: PCOL.drag, pts: fnPts(0, 20, a => iceCL(a, PF.ice), 120) }],
    vlines: [{ x: lerp(15.5, 9.5, PF.ice), c: PCOL.drag, t: 'Stall iced', dy: 14 }, { x: 15.5, c: '#56c2f0', t: 'Stall clean' }],
    cap: 'Ice lowers C<sub>L max</sub> and the stall angle of attack. The stall warning is tuned to the clean wing, hence ref speeds INCR. Qualitative model.' })
};
pcEl.addEventListener('pointermove', e => {
  if (!CHM) return; const r = pcEl.getBoundingClientRect(), x = e.clientX - r.left, d = CHM.d; if (!d.lines.length) { pcTip.hidden = true; return; }
  const xv = d.x[0] + (x - CHM.m.l) / CHM.pw * (d.x[1] - d.x[0]); if (xv < d.x[0] || xv > d.x[1]) { pcTip.hidden = true; return; }
  const rows = d.lines.map(L => { let best = L.pts[0]; L.pts.forEach(p => { if (Math.abs(p[0] - xv) < Math.abs(best[0] - xv)) best = p; }); return '<i style="--c:' + L.c + '"></i>' + (L.n || '') + ': ' + nf(best[1], best[1] < 10 ? 2 : 0); });
  pcTip.innerHTML = nf(xv, 0) + ' · ' + d.xl.split(' in ')[0] + '<br>' + rows.join('<br>'); pcTip.hidden = false;
  pcTip.style.transform = 'translate(' + Math.max(0, Math.min(x + 12, r.width - 210)) + 'px, 8px)';
});
pcEl.addEventListener('pointerleave', () => { pcTip.hidden = true; });

/* ---------- Moduswechsel ---------- */
function setMode(m) {
  if (m === S.mode) return; const prev = S.mode; S.mode = m; document.body.dataset.mode = m; document.body.dataset.rp = '';
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  if (prev === 'pof') { ENV.g.visible = true; POF.visible = false; sun.castShadow = true; setPhase('park'); ENG.forEach(e => Object.assign(e, { nh: 0, np: 0, tq: 0, itt: 15, beta: 80 })); A.gear = A.gearT; A.flap = A.flapT; A.door = A.doorT; }
  if (m === 'pof') {
    select(null); runPreset(PRESETS[0], 0); ENV.g.visible = false; sun.castShadow = false; setInside(false);
    loadLesson(S.les || LESSONS[0]); POF.visible = true;
  }
  if (m === 'sys') { select(null); showSysDoc(S.doc || nxDoc || SYSDOC[0]); }
  if (m === 'model') { S.doc = null; runPreset(PRESETS[0]); }
  nextBar();
  if (PHONE.matches) setTab('teile');
  setTimeout(() => { onResize(); drawChart(); }, 30); shadowDirty = true; dirty = true;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); });
window.addEventListener('resize', () => { if (S.mode === 'pof') drawChart(); });
let docT = 0;
function modeFrame(dt) {
  if (S.mode === 'sys') { docT += dt; if (docT > 0.5) { docT = 0; syncDocLive(); } }
  if (S.mode !== 'pof') return false;
  pofApply();
  let act = pofSlip(dt);
  if (PF.boots) { PF.bootT = (PF.bootT || 0) + dt; A.deice = true; if (PF.bootT > 1.0 && PF.ice > 0) { PF.ice = Math.max(0, PF.ice - dt * 1.2); syncPof(); } if (PF.bootT > 3.5) { PF.boots = false; A.deice = false; } act = true; }
  /* Propeller steht in den Lektionen mit Blattschnitt, sonst dreht er */
  const still = S.les && (S.les.id === 'prop' || S.les.id === 'cs');
  if (still) ENG.forEach(e => { e.ang = 0; });
  return act || !still;
}
