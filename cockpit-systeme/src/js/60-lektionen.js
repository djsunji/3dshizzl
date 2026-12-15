// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Flug, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 022 (Instrumentation): Luftdaten, Trägheitsnavigation, EFIS, AFCS, FMS.
// Zeiten der Ereignisse kommen aus der Rechnung (when), damit Text und Flug zusammenpassen.
const WHEN = {};
function when(id, f) { const k = id + f; if (WHEN[k] === undefined) { const r = R.simulate(id).run, s = r.find(f); WHEN[k] = s ? s.t : 0; } return WHEN[k]; }
const TM = {
  locCap: when('ils', s => s.lat === 'LOC'), gsCap: when('ils', s => s.vert === 'GS'), mins: when('ils', s => !s.ap), td: when('ils', s => s.onGnd),
  asel1: when('climb', s => s.vert === 'ASEL'), alt1: when('climb', s => s.vert === 'ALT'), flch2: when('climb', s => s.t > 100 && s.vert === 'FLCH'),
  lim: when('vs', s => s.t > 20 && s.at === 'LIM'), amber: when('vs', s => s.t > 20 && s.cas < s.vs1 * 1.23), vsF: when('vs', s => s.vert === 'FLCH'),
  vpth: when('vnav', s => s.vert === 'VPTH'),
};
const r5 = t => Math.round(t);
const LESSONS = [
  { g: 'Electronic flight instruments' },
  { t: 'The glass cockpit', s: 'Six displays, two of everything',
    set: { scn: 'ils', t: 150, view: 'seat' },
    b: `<p>An airliner cockpit shows almost everything on screens: the <b>electronic flight instrument system</b> (EFIS). The A321neo has six identical displays.</p>
<ul><li>In front of each pilot a <b>PFD</b> (primary flight display): attitude, speed, altitude, heading and the autopilot modes.</li><li>Next to it an <b>ND</b> (navigation display): the map with the flight plan.</li><li>In the middle the two <b>ECAM</b> displays: engines, warnings and memos on top (E/WD), system pages below (SD). Boeing and others call this EICAS.</li><li>The <b>FCU</b> (flight control unit) on the glareshield selects the autopilot modes, the <b>MCDUs</b> on the pedestal talk to the flight management system (FMGS).</li><li>Each side has its own sources: the captain's PFD normally shows ADIRU 1, the first officer's ADIRU 2; ADIRU 3 is the spare. That is why the two PFDs can disagree.</li></ul><p>Tap a display, the FCU or an MCDU in the picture to go there. Up close, their buttons and knobs work.</p>`,
    acts: [['view:seat', "Captain's seat"], ['view:pfd', 'Close to the PFD'], ['view:nd', 'Close to the ND'], ['view:gp', 'FCU']],
    x: 'If one display fails, its picture can be moved to another one (display reversion), e.g. the PFD onto the ND unit (Airbus: PFD/ND XFR). Know which display shows what by default.',
    q: { q: 'Why can the captain\'s and first officer\'s PFD show different airspeeds?', a: ['Each side is normally fed by its own air data source', 'The first officer\'s PFD shows TAS', 'The PFDs use different units', 'Only the captain\'s PFD is connected to the pitot probes'], c: 0, why: 'Side 1 and side 2 have independent sources. A difference means one source is wrong: a comparator warns.' } },
  { t: 'The PFD at a glance', s: 'Basic T on one screen',
    set: { scn: 'ils', t: 150, view: 'pfd', part: 'att' },
    b: `<p>The PFD puts the classic «basic T» on one screen: attitude in the middle, speed on the left, altitude on the right, heading below.</p>
<ul><li><b>Attitude</b>: the artificial horizon moves, the yellow aircraft symbol stays. Bank scale on top, pitch ladder in 2.5° steps.</li><li><b>Speed</b> and <b>altitude</b> are moving tapes with a readout box in the middle.</li><li><b>Vertical speed</b> right of the altitude, <b>heading</b> as a compass arc below.</li><li>The top line is the <b>flight mode annunciator</b> (FMA): what the autopilot and autothrust are doing.</li></ul>`,
    acts: [['part:att', 'Attitude'], ['part:spd', 'Speed tape'], ['part:alt', 'Altitude tape'], ['part:hdg', 'Heading'], ['part:fma', 'Mode annunciator'], ['part:fd', 'Flight director']],
    x: 'On the PFD, attitude comes from the IRS (AHRS on smaller aircraft), speed and altitude from the ADC. Heading on most airliners also from the IRS.',
    q: { q: 'Which system supplies the attitude shown on the PFD of an airliner?', a: ['The inertial reference system (IRS)', 'The air data computer (ADC)', 'The FMS', 'The radio altimeter'], c: 0, why: 'Attitude and heading come from the gyros of the IRS. The ADC gives speeds, altitude and vertical speed.' } },
  { t: 'Speed tape: trend, bugs and bands', s: 'What the colours on the left tape mean',
    set: { scn: 'vs', t: 60, view: 'pfd', part: 'spd' },
    b: `<p>Here the aircraft climbs in V/S mode and is slowly losing speed. Watch the speed tape.</p>
<ul><li>The <b>yellow trend arrow</b> shows the speed in <b>10 seconds</b> if the acceleration stays the same. Here it points down.</li><li>The <b>blue bug</b> is the speed selected on the FCU (magenta when the FMGS sets it: managed speed).</li><li>The <b>amber band</b> starts at the lowest selectable speed (VLS on Airbus), the <b>red</b> band marks the stall warning.</li><li>At the top a <b>red-black</b> «barber pole» marks VMO or MMO, whichever is lower.</li><li>Below the tape: <b>Mach</b> above about M 0.4.</li></ul>`,
    acts: [['t:60', 'Speed decays'], ['t:' + r5(TM.amber + 4), 'Into the amber band'], ['part:spd', 'Highlight the tape']],
    x: 'The speed trend vector shows the predicted speed in 10 seconds (Airbus and Boeing alike).',
    q: { q: 'The speed trend arrow on the PFD shows …', a: ['the speed expected in 10 seconds at the present acceleration', 'the selected speed', 'the maximum speed in the present configuration', 'the difference between IAS and TAS'], c: 0, why: 'It extrapolates the present acceleration over 10 seconds.' } },
  { t: 'The navigation display', s: 'ARC, ROSE and PLAN',
    set: { scn: 'vnav', t: 200, view: 'nd', nd: 'arc', ndR: 40 },
    b: `<p>The ND is the map. It shows the FMS route, waypoints, the aircraft and what affects the flight.</p>
<ul><li>The flight plan is <b>green</b>, the waypoint the aircraft flies to (TO waypoint) is <b>white</b> and named top right with distance and time.</li><li><b>ARC</b>: sector ahead, aircraft at the bottom, heading up. <b>ROSE</b>: full compass. <b>PLAN</b>: north up, for checking the route.</li><li>Top left: ground speed, TAS and the <b>wind</b> (arrow and number). The green dashed line is the <b>track</b>: heading and track differ by the drift.</li><li>T/D marks the <b>top of descent</b> the FMS has computed.</li><li>The ND can also show weather radar, TCAS traffic and terrain (see the Radar and TCAS models).</li></ul>`,
    acts: [['nd:arc', 'ARC'], ['nd:rose', 'ROSE'], ['nd:plan', 'PLAN'], ['ndr:10', '10 NM'], ['ndr:40', '40 NM']],
    x: 'In MAP/ARC mode the display is normally heading-up (some aircraft track-up); PLAN is always north-up and is used to review the flight plan on the MCDU.',
    q: { q: 'Which ND mode shows the route north-up?', a: ['PLAN', 'ARC', 'ROSE', 'Every mode'], c: 0, why: 'PLAN is north-up and centred on a waypoint. ARC and ROSE are heading-up.' } },
  { t: 'Colours, flags and comparators', s: 'When a source fails',
    set: { scn: 'cruise', t: 60, view: 'pfd', fail: 'ads', failT: 40 },
    b: `<p>The colours on the displays follow a code. A failure shows as a <b>red flag</b> in place of the value, never as a frozen or missing number.</p>
<ul><li>Green: active and normal. White: scales and actual values. Blue: armed modes and selected values. Magenta: managed targets from the FMGS. Amber: caution. Red: warning.</li><li>Here the air data part of ADIRU 1 (ADR 1) has failed: the left PFD shows red <b>SPD</b>, <b>ALT</b> and <b>V/S</b> flags. The right PFD is normal.</li><li>The crew switches the captain's side to ADIRU 3 (reversion). If ADIRU 3 were already in use on the other side, both PFDs would show the same source: no cross-check any more.</li><li>When both sides show values that differ too much, a <b>comparator</b> warns in amber: here CHECK SPD or CHECK ALT on the PFD and a discrepancy message on the ECAM. One side is wrong, but which one?</li></ul>`,
    acts: [['fail:ads', 'ADR 1 fails'], ['fail:static', 'Static blocked: disagree'], ['fail:none', 'All normal'], ['tab:disp', 'Colour table']],
    x: 'Failure flags are red. A comparator warning (e.g. IAS or ALT disagree) means both sides still show data but disagree: cross-check with the standby instrument.',
    q: { q: 'Both PFDs show valid airspeeds, but an amber «IAS» comparator flag appears. What does it mean?', a: ['The two sides disagree by more than a set amount', 'The airspeed is close to VMO', 'The selected speed cannot be reached', 'The pitot heat is off'], c: 0, why: 'A comparator compares side 1 and side 2. It cannot tell which is right: use the standby instrument.' } },
  { g: 'Air data and inertial reference' },
  { t: 'Probes and the air data computer', s: 'From pressure to numbers',
    set: { scn: 'cruise', t: 30, view: 'sensors', tab: 'air' },
    b: `<p>Speed and altitude come from pressures. The probes on the nose measure them, a computer turns them into numbers.</p>
<ul><li>The A321 has three <b>pitot probes</b> (total pressure), six <b>static ports</b>, three angle-of-attack vanes and two <b>TAT probes</b> (total air temperature).</li><li>Next to each probe an <b>air data module</b> (ADM) turns the pressure into a digital signal, so no long pipes run through the aircraft. Classic aircraft lead pipes to a central <b>air data computer</b> (ADC).</li><li>Three <b>ADIRUs</b> (purple) each combine an air data part (ADR, the ADC) and an inertial part (IR) with laser gyros: attitude, heading and position. Together: ADIRS.</li><li>From there the data go to the display computers (DMC, blue) and on to the displays (green dots), and to the autopilot, the FMGS, the transponder and the pressurisation.</li></ul>`,
    acts: [['view:sensors', 'Probes and computers'], ['flow:1', 'Show the data'], ['tab:air', 'Inputs and outputs']],
    x: 'ADC inputs: total pressure, static pressure, total air temperature (and AoA on many). Outputs: IAS/CAS, Mach, TAS, pressure altitude, vertical speed, SAT/TAT, overspeed warnings.',
    q: { q: 'Which of these is NOT an input to the air data computer?', a: ['Attitude', 'Static pressure', 'Total pressure', 'Total air temperature'], c: 0, why: 'Attitude comes from the IRS. The ADC needs pitot and static pressure and TAT.' } },
  { t: 'What the ADC computes', s: 'CAS, Mach, TAS, altitude, SAT',
    set: { scn: 'cruise', t: 300, view: 'sensors', tab: 'air' },
    b: `<p>The aircraft climbs at 280 kt. Watch the numbers in the Air data tab.</p>
<ul><li><b>CAS</b> from the dynamic pressure (pt − ps), calibrated to sea level: it stays 280 kt.</li><li><b>Mach</b> from the ratio (pt − ps) / ps: it rises in the climb, because ps falls.</li><li><b>SAT</b> from TAT corrected for the heating by compression: SAT = TAT / (1 + 0.2 M²).</li><li><b>TAS</b> = Mach × speed of sound at SAT. At constant CAS, TAS rises by about 2 % per 1,000 ft.</li><li><b>Altitude</b> from ps with the ISA table; vertical speed is its rate of change.</li></ul>`,
    acts: [['t:30', 'Low: 9,000 ft'], ['t:300', 'High: 19,000 ft'], ['tab:air', 'See the computer']],
    x: 'Climbing at constant CAS: Mach and TAS increase. Climbing at constant Mach: CAS decreases. The ADC needs no temperature for CAS and Mach, but it needs TAT for SAT and TAS.',
    q: { q: 'An aircraft climbs at constant CAS. What happens to the Mach number?', a: ['It increases', 'It decreases', 'It stays constant', 'It increases only above the tropopause'], c: 0, why: 'Static pressure falls with height, so the same dynamic pressure is a larger fraction of it: Mach rises.' } },
  { t: 'Blocked pitot or static', s: 'Wrong numbers, both sides compared',
    set: { scn: 'cruise', t: 40, view: 'pfd', fail: 'pitot', failT: 35 },
    b: `<p>A probe on the left gets blocked during the climb. The left PFD keeps showing numbers, but they are wrong. Compare left and right.</p>
<ul><li><b>Pitot and drain blocked</b> (icing): the trapped total pressure stays. In the climb the static pressure drops, so IAS <b>increases</b>: the airspeed indicator acts like an altimeter.</li><li><b>Static blocked</b>: altitude freezes, V/S shows zero, IAS reads <b>too low</b> in the climb and too high in the descent.</li><li>The comparators warn in amber (CHECK SPD, CHECK ALT). The crew finds the good side with the standby instrument and selects it.</li></ul>`,
    acts: [['fail:pitot', 'Pitot blocked'], ['fail:static', 'Static blocked'], ['fail:none', 'All normal'], ['view:pfd', 'Left PFD'], ['view:sensors', 'Which probe'], ['tab:air', 'ADC values']],
    x: 'Pitot blocked (drain blocked too): IAS over-reads in the climb, under-reads in the descent. Static blocked: altimeter frozen, VSI zero, IAS under-reads in the climb.',
    q: { q: 'The static ports are blocked in the climb. The airspeed indication will …', a: ['under-read', 'over-read', 'read correctly', 'drop to zero immediately'], c: 0, why: 'The trapped static pressure is too high for the new height, so pt − ps is too small: IAS reads low.' } },
  { t: 'The inertial reference system', s: 'Strapdown: gyros and accelerometers',
    set: { mode: 'gyro', view: 'iru', rate: 3, tab: 'air' },
    b: `<p>An IRS knows attitude, heading, speed and position without any outside signal. It only measures turns and accelerations.</p>
<ul><li>Each inertial reference unit (IRU; on the A321 the IR part of an ADIRU) has <b>three gyros</b> (one per axis) and <b>three accelerometers</b>, all fixed to the box: <b>strapdown</b>. Older systems had a stabilised platform on gimbals.</li><li>The computer keeps track of the attitude from the gyro rates and turns the accelerations into north, east and vertical.</li><li>Integrating acceleration once gives <b>speed</b>, twice gives <b>position</b>.</li><li>It is self-contained: no radio, no jamming. But small errors add up: the position <b>drifts</b>.</li></ul>`,
    acts: [['view:iru', 'The IRU'], ['view:rlg', 'One gyro'], ['tab:air', 'IRS in the menu']],
    x: 'Strapdown IRS: sensors fixed to the airframe, a computer replaces the platform. Accelerometers integrated once → velocity, twice → position.',
    q: { q: 'In a strapdown IRS, the accelerometers are …', a: ['fixed to the aircraft structure', 'kept level on a gimballed platform', 'aligned with true north by a motor', 'only used on the ground'], c: 0, why: 'Strapdown means the sensors are fixed to the aircraft; the computer does the transformation.' } },
  { t: 'The ring laser gyro', s: 'Sagnac effect, lock-in and dither',
    set: { mode: 'gyro', view: 'rlg', rate: 3, dither: 1, tab: 'air' },
    b: `<p>A ring laser gyro has no spinning parts. Two laser beams run in opposite directions round a triangle of mirrors.</p>
<ul><li>At rest both paths are equally long: same frequency, the fringes at the detector stand still.</li><li>When the block turns, one beam has a longer path than the other (<b>Sagnac effect</b>): the frequencies differ, the <b>fringes move</b>. Counting them gives the angle turned.</li><li>At very low turn rates the two beams «stick» together through back-scatter at the mirrors: <b>lock-in</b>. The gyro reads zero.</li><li>A <b>dither</b> spring shakes the block by a small known amount, so it is almost never in the lock-in zone.</li></ul>`,
    acts: [['rate:3', '3 °/s'], ['rate:-3', 'The other way'], ['rate:0.05', 'Very slow'], ['dither:0', 'Dither off'], ['dither:1', 'Dither on'], ['view:det', 'Detector']],
    x: 'RLG: frequency difference proportional to turn rate (Sagnac). Lock-in at low rates is prevented by mechanical dither. No moving parts apart from the dither, very short warm-up, no precession from friction.',
    q: { q: 'What is the purpose of the dither in a ring laser gyro?', a: ['To prevent lock-in at low rotation rates', 'To keep the laser beams in phase', 'To align the gyro with true north', 'To cool the laser'], c: 0, why: 'Dither keeps the block moving so the beams do not lock together at low turn rates.' } },
  { t: 'Alignment on the ground', s: 'Levelling and gyrocompassing',
    set: { mode: 'align', view: 'gate', lat: 47, t: 0, tab: 'air' },
    b: `<p>Before the first flight the IRS must find out where it is and which way is north. The aircraft must not move.</p>
<ul><li><b>Levelling</b>: the accelerometers find the vertical in a few seconds. Then attitude is available.</li><li><b>Gyrocompassing</b>: the gyros measure the turn of the earth, 15° per hour. Its horizontal part points to <b>true north</b>, the ratio of vertical to horizontal part gives the <b>latitude</b>.</li><li>The crew enters the present position (the IRS cannot find the longitude itself). Then the IRS is in <b>NAV</b> mode.</li><li>Close to the poles the horizontal part is too small: no alignment above about 78°. At high latitudes it takes longer.</li></ul>`,
    acts: [['lat:47', '47° N'], ['lat:75', '75° N'], ['lat:80', '80° N'], ['view:pfd', 'Flags on the PFD']],
    x: 'IRS alignment: about 10 min at mid latitudes, longer at high latitudes; latitude is measured and compared with the entered position, longitude must be entered. Do not move the aircraft during alignment.',
    q: { q: 'During alignment, how does the IRS determine true north?', a: ['From the horizontal component of the earth\'s rotation sensed by the gyros', 'From the magnetic sensor in the IRU', 'From the GNSS position', 'From the heading entered by the crew'], c: 0, why: 'Gyrocompassing: the horizontal component of the earth rate points north.' } },
  { t: 'Drift and position updating', s: 'Why the FMS mixes sources',
    set: { mode: 'align', view: 'gate', lat: 47, t: 900, tab: 'air' },
    b: `<p>An IRS alone drifts. Look at the chart «Drift in flight» in the Air data tab.</p>
<ul><li>A typical laser IRS drifts about <b>1 to 2 NM per hour</b>. On top runs the <b>Schuler oscillation</b> with a period of 84.4 minutes, which keeps the velocity error bounded.</li><li>The FMS therefore <b>updates</b> its position from GNSS, from DME/DME or from VOR/DME, and uses the IRS between updates and for short gaps.</li><li>The quality of the result is the <b>ANP</b> (actual navigation performance). It must stay below the <b>RNP</b> the airspace or procedure requires.</li><li>Switch GNSS off: the FMS falls back to DME/DME, ANP gets larger.</li></ul>`,
    acts: [['gnss:1', 'GNSS updating'], ['gnss:0', 'GNSS off'], ['tab:air', 'Drift chart']],
    x: 'Schuler period 84.4 min. IRS position error grows with time (typical specification 2 NM/h, 95 %). Updating with GNSS or DME/DME keeps the FMS position accurate.',
    q: { q: 'What is the period of the Schuler oscillation?', a: ['84.4 minutes', '24 hours', '28 days', '15 minutes'], c: 0, why: 'A pendulum as long as the earth radius would swing with 84.4 min. The IRS errors oscillate with that period.' } },
  { g: 'Autoflight' },
  { t: 'Autopilot, flight director, autothrust', s: 'Who does what',
    set: { scn: 'climb', t: 20, view: 'seat', tab: 'ap' },
    b: `<p>The <b>automatic flight control system</b> (AFCS) has three parts that can be used together or alone.</p>
<ul><li>The <b>flight director</b> (FD) computes the pitch and bank needed for the selected modes and shows them as green bars. It moves nothing.</li><li>The <b>autopilot</b> (AP) flies those commands with the control surfaces. Inner loop: keeps the attitude. Outer loop: the mode (heading, altitude, path).</li><li>The <b>autothrust</b> (A/THR) sets the thrust. On Airbus the thrust levers stay in the CL detent and do not move; on most other types (autothrottle) they move.</li><li>All three use the same modes. With AP off and FD on the pilot hand-flies the bars; the modes still change on their own.</li></ul>`,
    acts: [['view:pfd', 'FD bars on the PFD'], ['view:gp', 'FCU'], ['view:chase', 'Outside'], ['tab:ap', 'Autopilot tab']],
    x: 'FD = guidance only, AP = guidance + control. The inner loop stabilises attitude, the outer loop holds the selected path or mode.',
    q: { q: 'The flight director is ON, the autopilot OFF. Who controls the aircraft?', a: ['The pilot, following the FD commands', 'The autopilot outer loop', 'The autothrust', 'Nobody: the FD flies'], c: 0, why: 'The FD only displays commands. The pilot flies them by hand.' } },
  { t: 'Reading the FMA', s: 'Green active, blue armed',
    set: { scn: 'climb', t: r5(TM.asel1 - 25), view: 'pfd', part: 'fma', tab: 'ap' },
    b: `<p>The flight mode annunciator is the only place that tells you what the automatics will do. Read it, and say it aloud at every change.</p>
<ul><li>Columns as on Airbus: <b>thrust · vertical · lateral · engaged</b> (AP, FD, A/THR, in white).</li><li><b>Green</b>: the active mode. <b>Blue</b> below: an <b>armed</b> mode that will engage when its condition is met.</li><li>A new mode gets a <b>box</b> for 10 seconds, so a change is noticed.</li><li>Here: THR CLB, OP CLB (open climb) and NAV, with ALT armed in blue. Watch ALT* (altitude capture) take over, then ALT.</li></ul>`,
    acts: [['t:' + r5(TM.asel1 - 10), 'Before capture'], ['t:' + r5(TM.asel1 + 1), 'ALT*'], ['t:' + r5(TM.alt1 + 1), 'ALT'], ['part:fma', 'Highlight the FMA']],
    x: 'FMA: armed modes are shown in blue on Airbus (white on Boeing and Embraer), active in green. Always check the FMA after selecting a mode: the button only asks, the FMA tells.',
    q: { q: 'On the FMA, «LOC» is shown in blue under «HDG» in green. What does the aircraft do?', a: ['Flies the selected heading; the localizer will be captured when reached', 'Tracks the localizer', 'Holds wings level', 'Flies the FMS route'], c: 0, why: 'HDG is active. LOC is only armed and will become active at capture.' } },
  { t: 'Lateral modes: HDG, NAV, LOC', s: 'Heading, route, beam',
    set: { scn: 'ils', t: 60, view: 'chase', tab: 'ap' },
    b: `<p>Three ways to steer: a heading, the FMS route, or a radio beam.</p>
<ul><li><b>HDG</b> (HDG knob pulled: selected): turns to the selected heading (blue bug) and holds it. The wind makes the track differ.</li><li><b>NAV</b> (HDG knob pushed: managed; LNAV on other types): follows the flight plan; turns start before the waypoint (fly-by).</li><li><b>LOC</b>: tracks the localizer. Pressing <b>APPR</b> arms LOC and G/S; HDG stays active until the beam is captured.</li><li>Watch the FMA: LOC blue, then green at capture.</li></ul>`,
    acts: [['t:' + r5(TM.locCap - 20), 'Intercept heading'], ['t:' + r5(TM.locCap), 'LOC captured'], ['view:map', 'From above'], ['view:nd', 'ND']],
    x: 'APPR (APP on other types) arms localizer and glideslope. Capture logic waits for the beam; the glideslope is normally captured only after the localizer.',
    q: { q: 'Which mode follows the lateral route stored in the FMS?', a: ['NAV (LNAV on other types)', 'HDG', 'LOC', 'V/S'], c: 0, why: 'NAV or LNAV = lateral navigation along the FMS flight plan.' } },
  { t: 'Vertical modes: open climb, V/S, ALT*', s: 'Speed on elevator or on thrust',
    set: { scn: 'climb', t: r5(TM.flch2 - 2), view: 'chase', tab: 'ap' },
    b: `<p>Two ways to climb, and the difference matters.</p>
<ul><li><b>OP CLB / OP DES</b> (open climb or descent, ALT knob pulled; FLCH or level change on other types): thrust fixed (<b>THR CLB</b> up, <b>THR IDLE</b> down), the elevator holds the <b>speed</b>. The vertical speed is whatever results.</li><li><b>V/S</b> (V/S knob pulled): the elevator holds the selected <b>vertical speed</b>, the autothrust holds the speed: <b>SPEED</b>. Fine as long as the thrust is enough.</li><li>In both, <b>ALT</b> is armed in blue: near the FCU altitude the autopilot rounds off (<b>ALT*</b>) and then holds it (<b>ALT</b>).</li><li>Turning the ALT knob alone does not start a climb from ALT: you must pull or push a knob.</li></ul>`,
    acts: [['scn:climb', 'Open climb'], ['t:' + r5(TM.flch2 + 2), 'ALT knob pulled'], ['t:' + r5(TM.flch2 + 95), 'ALT*'], ['scn:vs', 'V/S climb']],
    x: 'Open climb (Airbus), FLCH or LVL CHG: speed via pitch, thrust fixed → cannot lose speed. V/S or FPA: path via pitch, speed via thrust → speed decays if thrust is not enough.',
    q: { q: 'In an open climb (level change, FLCH), what controls the airspeed?', a: ['The elevator (pitch)', 'The autothrust', 'The flaps', 'The trim only'], c: 0, why: 'In an open climb the thrust is fixed at climb thrust; pitch is varied to hold the speed.' } },
  { t: 'The V/S trap', s: 'When the thrust is not enough',
    set: { scn: 'vs', t: 20, view: 'pfd', part: 'spd', tab: 'ap' },
    b: `<p>FL200, climb to FL300 with V/S +3,500 ft/min selected. High up the engines give less thrust.</p>
<ul><li>The autothrust still shows <b>SPEED</b>, but it has reached climb thrust: it cannot hold the speed any more.</li><li>The elevator still holds 3,500 ft/min. The speed decays: trend arrow down, then into the <b>amber band</b>.</li><li>V/S mode holds the vertical speed <b>whatever happens to the speed</b>. In this model nothing stops it; a real Airbus gives up the V/S target when the speed reaches VLS, other types go on to the stick shaker.</li><li>The pilot pulls the ALT knob: <b>OP CLB</b>, speed on elevator again, the climb rate drops and the speed comes back.</li></ul>`,
    acts: [['t:' + r5(TM.lim), 'Thrust at the limit'], ['t:' + r5(TM.amber + 3), 'Amber band'], ['t:' + r5(TM.vsF + 1), 'OP CLB selected'], ['view:chase', 'Outside']],
    x: 'High V/S selected at high altitude: thrust limited, speed decays. Use open climb (FLCH) for large climbs; monitor speed in V/S mode.',
    q: { q: 'Climbing in V/S mode, the autothrust is already at climb thrust. What happens if the selected V/S is too high?', a: ['The speed decreases', 'The thrust levers move to TOGA by themselves', 'The thrust increases above climb thrust', 'The altitude capture is cancelled'], c: 0, why: 'In V/S the elevator holds the vertical speed. With thrust limited, the only thing left to give is speed.' } },
  { t: 'ILS approach', s: 'APPR: LOC and G/S, then minimums',
    set: { scn: 'ils', t: 0, view: 'chase', tab: 'ap' },
    b: `<p>From 5,000 ft on a heading towards runway 27. Wind from 300° at 20 kt.</p>
<ul><li><b>APPR</b> pressed: LOC and G/S armed (blue). The aircraft descends to 4,000 ft and keeps the intercept heading.</li><li><b>LOC captured</b>: the aircraft turns onto the centreline and crabs into the wind.</li><li><b>G/S captured</b> from below at 4,000 ft: the descent starts on the 3° path, about 700 ft/min at 140 kt.</li><li>At the <b>decision altitude</b> (here 200 ft above the threshold, CAT I) the pilot disconnects the autopilot and lands by hand. Near the ground the thrust goes to idle (the «RETARD» call on Airbus).</li></ul>`,
    acts: [['t:12', 'APPR pressed'], ['t:' + r5(TM.locCap), 'LOC'], ['t:' + r5(TM.gsCap), 'G/S'], ['t:' + r5(TM.mins - 4), 'Minimums'], ['view:pfd', 'PFD']],
    x: 'Glideslope intercept from below. 3° glide path ≈ 318 ft/NM; rate of descent ≈ 5 × ground speed (kt). Autoland needs fail-operational (or fail-passive for CAT IIIA) automatics.',
    q: { q: 'On a 3° glide path at a ground speed of 140 kt, the rate of descent is about …', a: ['700 ft/min', '420 ft/min', '1,000 ft/min', '1,400 ft/min'], c: 0, why: 'Rule of thumb: 5 × GS = 700 ft/min (exactly 318 ft/NM × 140 NM/h ÷ 60).' } },
  { g: 'Flight management' },
  { t: 'The FMS: database and flight plan', s: 'MCDU, F-PLN, direct to',
    set: { scn: 'vnav', t: 40, view: 'mcdu', page: 'legs', tab: 'fms' },
    b: `<p>The flight management system (FMS; on Airbus part of the FMGS, the flight management and guidance system) combines navigation, the flight plan and the performance of the aircraft.</p>
<ul><li>Its <b>navigation database</b> holds airports, navaids, waypoints, airways and procedures. It is updated every <b>28 days</b> (AIRAC cycle); a second cycle can be stored.</li><li>The crew builds the flight plan on the <b>MCDU</b>. The F-PLN page lists each waypoint with its constraints; the one the aircraft flies to is white.</li><li>NAV follows it. <b>DIR TO</b> a waypoint makes NAV fly straight there.</li><li>The <b>performance database</b> knows the aircraft: speeds, fuel, climb and descent.</li></ul>`,
    acts: [['page:legs', 'F-PLN'], ['page:prog', 'PROG'], ['page:pos', 'Position monitor'], ['view:map', 'Route from above']],
    x: 'Navigation database: AIRAC cycle of 28 days. The crew cannot change the database, only the flight plan built from it.',
    q: { q: 'How often is the FMS navigation database normally updated?', a: ['Every 28 days', 'Every 7 days', 'Every 56 days', 'Once a year'], c: 0, why: 'The AIRAC cycle is 28 days.' } },
  { t: 'Managed descent and the top of descent', s: 'The FMS plans the descent',
    set: { scn: 'vnav', t: r5(TM.vpth - 30), view: 'map', page: 'vnav', tab: 'fms' },
    b: `<p>FL150 on the arrival. The FMS builds the descent backwards from the constraints, with a 3° path here. Other types call this vertical navigation VNAV; Airbus calls it managed.</p>
<ul><li>The point where the path meets the cruise level is the <b>top of descent</b> (T/D on the ND).</li><li>Before T/D the level is held (<b>ALT CRZ</b>). At T/D the managed descent starts down on the path: <b>DES</b>. (On the real aircraft the crew first sets a lower FCU altitude and pushes the ALT knob; here that is already done.)</li><li>It keeps the speed and altitude constraints of the waypoints (shown on the ND and in F-PLN).</li><li>The managed descent never goes below the altitude set on the FCU: here 5,000 ft.</li></ul>`,
    acts: [['t:' + r5(TM.vpth - 20), 'Before T/D'], ['t:' + r5(TM.vpth + 10), 'At T/D'], ['page:vnav', 'PERF descent page'], ['view:nd', 'ND']],
    x: 'Geometric descent path built backwards from the constraints; T/D computed by the FMS. The altitude selected on the FCU (MCP, guidance panel) is a hard limit for VNAV.',
    q: { q: 'Where does VNAV start the descent?', a: ['At the top of descent computed by the FMS', 'When the pilot selects a lower altitude', 'At the first waypoint of the arrival', 'At 100 NM from destination'], c: 0, why: 'The FMS computes the T/D from the path and the constraints.' } },
  { t: 'Cost index', s: 'Time against fuel',
    set: { scn: 'vnav', t: 40, view: 'mcdu', page: 'perf', tab: 'fms' },
    b: `<p>The <b>cost index</b> (CI) tells the FMS how much an hour of flight time costs compared with fuel.</p>
<ul><li>CI = time cost ÷ fuel cost. <b>CI 0</b>: fuel is everything, the FMS flies the maximum range speed.</li><li>A <b>high CI</b>: time matters more, the FMS flies faster and burns more fuel.</li><li>The FMS uses it for the ECON speeds in climb, cruise and descent.</li><li>Move the slider and watch the ECON speeds. The numbers are illustrative.</li></ul>`,
    acts: [['ci:0', 'CI 0'], ['ci:30', 'CI 30'], ['ci:150', 'CI 150'], ['page:perf', 'INIT page']],
    x: 'Cost index = cost of time / cost of fuel. CI 0 = maximum range (minimum fuel); maximum CI = minimum time.',
    q: { q: 'A cost index of zero gives …', a: ['the maximum range speed (minimum fuel)', 'the minimum time speed', 'VMO in cruise', 'the speed for maximum endurance'], c: 0, why: 'With CI 0 time costs nothing: the FMS minimises fuel per distance.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  // Lektionen «Schritt für Schritt» im gemeinsamen Rahmen (Dejan, 13.12.2026): Liste mit Fortschritt, Schritte, Back/Next
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'cockpit-systeme', open: setupLesson, act, isActive: c => {
    const [k, v] = [c.slice(0, c.indexOf(':')), c.slice(c.indexOf(':') + 1)];
    if (k === 'view') return S.view === v; if (k === 'nd') return S.nd === v; if (k === 'ndr') return S.ndR === +v; if (k === 'part') return S.pfdPart === v;
    if (k === 'fail') return S.fail === v; if (k === 'lat') return S.lat === +v; if (k === 'gnss') return S.gnss === (v === '1'); if (k === 'rate') return Math.abs(S.rate - +v) < 1e-6;
    if (k === 'dither') return S.dither === (v === '1'); if (k === 'page') return S.page === v; if (k === 'ci') return S.ci === +v; if (k === 'scn') return S.scn === v && S.mode === 'fly'; if (k === 'flow') return S.flow === (v === '1');
    return false; } });
}
// stellt das Modell für Lektion k ein (die Anzeige macht Rahmen.lessons)
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  S.pfdPart = s.part || ''; S.fail = s.fail || 'none'; S.failT = s.failT !== undefined ? s.failT : 30;
  if (s.nd) S.nd = s.nd; if (s.ndR) S.ndR = s.ndR; if (s.page) S.page = s.page; if (s.lat !== undefined) S.lat = s.lat; if (s.rate !== undefined) S.rate = s.rate; if (s.dither !== undefined) S.dither = !!s.dither;
  const mode = s.mode || 'fly';
  if (mode === 'fly') { S.ev = null; S.took = false; setMode('fly', { scn: s.scn || 'ils', view: s.view, t: s.t || 0 }); rebuild(); setTime(s.t || 0); }
  else setMode(mode, { view: s.view, t: s.t || 0 });
  S.play = s.play !== 0; syncUi();
}
// Lektion von aussen öffnen (Links, Prüfroboter); k < 0 zeigt die Liste
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
