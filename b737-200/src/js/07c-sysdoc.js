/* ====================== SYSTEMFÜHRER NACH ATA-KAPITELN ======================
   Je System: gezeigte Bauteile (comps, deckend), Umfeld (ctx, deckend), Kamera (view), Kurztext, Ablauf, Cockpit, Prüfungswissen
   für die EASA-ATPL-Theorie (021, 022, 040, 050, 062, 081) und Vorführ-Schaltflächen (act). Werte gelten für die Boeing 737-200, gerundet;
   Ausstattung und Zahlen unterscheiden sich je nach Baujahr (Original oder Advanced) und Betreiber. */
const SYSDOC = [
  { id: 'klima', ata: '21', name: 'Air conditioning and pressurisation', col: 0x57e3c4, comps: ['klima', 'zapfluft'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.5, -0.28, 0.82], t: [11.95, -1.5, 0], span: 15 }, act: ['apu', 'eng'],
    kurz: 'Two air conditioning packs under the centre wing turn hot bleed air into cool, dry cabin air. Cabin pressure builds up because air keeps flowing in while the outflow valve at the rear only lets it out in a throttled way. The 737-200 holds a pressure differential of about 7.5 psi: at FL 350 the cabin is at about 8,000 ft.',
    ablauf: [
      'Bleed air from the engines or the APU flows via the pack valves into the air conditioning bay under the centre wing.',
      'In the pack a heat exchanger cools the air with ram air, a compressor raises pressure and temperature, a second heat exchanger cools it again, and in the cooling turbine the air expands and becomes very cold (air cycle machine). A water separator dries it.',
      'A mixing valve adds warm bleed air bypassing the cooling section until the selected temperature is reached. Cockpit and cabin have separate controllers.',
      'The air rises in the side walls and flows via ceiling ducts into the cabin; the cockpit has its own duct.',
      'The pressure controller sets the outflow valve. In automatic mode the crew enters cruise altitude and landing field elevation; the cabin altitude then climbs and descends along with them in a shallow profile.'
    ],
    cockpit: 'Overhead panel: pack switches, temperature selection for cockpit and cabin, bleed switches with duct pressure indication; pressurisation panel with selection of cruise altitude and landing field elevation, indications for cabin altitude, rate of climb and pressure differential, modes AUTO, STANDBY and MANUAL.',
    pruef: [
      'Maximum pressure differential of the 737-200 about 7.5 psi. Safety valves open just above it; a negative pressure relief valve lets air in when the pressure outside is higher than inside.',
      'Cabin altitude normally at most 8,000 ft; from 10,000 ft the cabin altitude warning sounds (intermittent horn); the passenger masks drop at about 14,000 ft.',
      'Time of useful consciousness (TUC) at rest: FL 250 approx. 3–5 min, FL 300 approx. 1–2 min, FL 350 approx. 30–60 s, FL 400 approx. 15–20 s; about half that in a rapid decompression.',
      'Rapid decompression: bang, fog from condensation, cold, flying dust, ear pain. Oxygen masks on, then emergency descent.',
      'If the cabin climbs or descends quickly, the pressure change can strain the ears: the cabin rate of climb is therefore limited (about 500 ft/min up, 350 ft/min down).'
    ] },
  { id: 'autoflug', ata: '22', name: 'Autopilot and flight director', col: 0x3fd6ff, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_cruise', 'ph_ldg', 'ph_park'],
    kurz: 'The 737-200 has an analogue autopilot (Sperry SP-77, on later Advanced the SP-177) with flight director. It holds attitude, heading and altitude, follows VOR and localizer beams and flies ILS approaches. There was no flight management computer at first: the crew navigates from beacon to beacon, and performance data come from tables. Many -200s later received autothrottle.',
    ablauf: [
      'On the glareshield control panel the crew sets heading, altitude and mode and selects the frequencies on the navigation receivers.',
      'The autopilot works in two loops: the inner one holds attitude using gyros, the outer one guides onto heading, altitude or beam.',
      'The autopilot servos move the control cables and so, visibly, the control wheel and trim wheel; hydraulic system B supplies the force.',
      'The flight director shows two bars in the attitude indicator. When the pilot flies by hand, he follows them; the autopilot follows the same commands.',
      'On an ILS approach the autopilot first captures the localizer, then the glide slope. In the model: select cruise and approach and look at the round dials from the pilot\'s seat.'
    ],
    cockpit: 'Autopilot control panel on the glareshield with engage levers, turn and pitch knob, mode switches (HDG, VOR/LOC, APP, ALT HOLD); flight director switches; disconnect button on the control wheel; A/P DISC warning light in front of each pilot.',
    pruef: [
      'The inner control loop stabilises attitude, the outer loop guides onto heading, altitude or beam.',
      'Fail-passive: a failure disconnects the autopilot without a large deviation, and the pilot takes over. Fail-operational: the landing is completed automatically even after a failure (needs several channels).',
      'Flight director: shows steering commands that the pilot follows by hand; it does not control anything itself.',
      'Yaw damper: a separate channel that moves the rudder against Dutch roll; switched on even without the autopilot.',
      'Watch the trim before disconnecting the autopilot: a trimmed-out aircraft does not jump on disconnect.'
    ] },
  { id: 'funk', ata: '23', name: 'Radio and communication', col: 0xc5e86c, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.32, 0.72, 0.62], t: [13.55, 0.4, 0], span: 27 }, act: [],
    kurz: 'Two to three VHF radios for voice communication, an HF radio for oceanic flights and selective calling (SELCAL). The antennas sit on the top and bottom, the HF antenna in the leading edge of the fin. Plus interphone, cabin loudspeakers and the cockpit voice recorder.',
    ablauf: [
      'Each pilot selects on his audio panel which radios he hears and on which he transmits.',
      'The frequencies are set on the radio control units in the centre pedestal.',
      'VHF radio only reaches line of sight, about 100 to 200 NM depending on altitude.',
      'HF radio uses reflection from the ionosphere and reaches thousands of kilometres; SELCAL alerts the crew when the ground station calls the aircraft.',
      'The cockpit voice recorder records the last 30 minutes and sits in the tail, where it is most likely to survive a crash.'
    ],
    cockpit: 'Audio panels at captain and first officer; VHF and HF control units in the centre pedestal; transmit button on the control wheel; cabin interphone.',
    pruef: [
      'VHF 118–137 MHz, channel spacing 8.33 kHz or 25 kHz; range approx. 1.23 · (√h₁ + √h₂) NM with h in ft.',
      'HF 2–30 MHz, sky wave; higher frequencies by day, lower at night.',
      'Transponder mode A (identity), C (altitude), S (selective, with data exchange). Codes 7500 hijack, 7600 radio failure, 7700 emergency.',
      'Emergency locator transmitter (ELT) on 121.5 and 406 MHz.'
    ] },
  { id: 'elektrik', ata: '24', name: 'Electrical power', col: 0xb48cff, comps: ['elektrik'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.45, 0.2, 0.87], t: [8.66, -0.8, 0], span: 22 }, act: ['ext', 'apu', 'eng'],
    kurz: 'Two generators on the engines, each behind a constant speed drive (CSD), supply 115 V AC at 400 Hz. A third generator sits on the APU. The two sides do not run in parallel: each generator feeds its own busbar (split bus). Rectifiers turn this into 28 V DC, and the battery keeps the most important consumers alive.',
    ablauf: [
      'On the ground, electricity comes from the ground power unit (receptacle at the front right under the fuselage) or from the APU generator.',
      'After engine start the crew connects the engine generators; the CSD keeps the speed and so the frequency constant despite changing engine speed.',
      'If a generator fails, the bus transfer switches its busbar to the other side, or the crew feeds it with the APU generator.',
      'Transformer rectifiers (TR) supply the 28 V DC busbars; an inverter turns battery power into the standby AC for the most important instruments.',
      'If both generators fail, the battery supplies radio, navigation and basic instruments via standby busbars for about 30 minutes.'
    ],
    cockpit: 'Electrical panel in the overhead with voltmeter, ammeter and frequency meter, generator and bus transfer switches, CSD temperature indication and CSD disconnect switches, battery switch and standby power switch.',
    pruef: [
      'AC 115/200 V, 400 Hz, three phases; the high frequency allows small, light transformers and motors.',
      'CSD: hydromechanical drive that converts the varying engine speed into a constant generator speed. On overheating or loss of oil pressure it is disconnected and can only be reconnected on the ground.',
      'Split bus means: generators are never paralleled, so no phase and load sharing is needed. Later types (e.g. 747), on the other hand, run in parallel.',
      'Nickel-cadmium batteries can go into thermal runaway: monitor the temperature.',
      'On generator failure, shed loads (load shedding), such as galleys.'
    ] },
  { id: 'kabine', ata: '25', name: 'Cabin and emergency equipment', col: 0xe8d3b0, comps: ['kabine', 'sauerstoff'], ctx: ['tueren'], cut: 'oben', view: 'top', act: [],
    kurz: 'The cabin of the 737-200 has the fuselage cross-section of the 707: six seats per row with a single aisle. Typical are about 115 seats in two classes, at most 130. At the front are galley and lavatory, at the rear a second galley and lavatory. Two overwing emergency exits supplement the four doors.',
    ablauf: [
      'Four doors: two entry doors on the left, two service doors on the right. Many -200s have a built-in stair (airstair) at the front so that they can do without passenger steps.',
      'One overwing emergency exit per side; passengers climb onto the wing and slide down over the trailing edge.',
      'Escape slides are attached to the doors; for an emergency they are hooked into the floor before opening (armed) and inflate when the door is opened.',
      'Emergency lighting with floor path marking leads to the exits in the dark; it has its own batteries.',
      'Fire extinguishers, oxygen bottles, megaphones, first-aid kits and, on flights over water, life jackets and life rafts are distributed in the cabin.'
    ],
    cockpit: 'Switches for seat belt and no smoking signs, emergency lights (ARMED, ON, OFF), call buttons to the cabin; indicator lights for open doors.',
    pruef: [
      'Evacuation within 90 seconds using half of the exits (CS 25.803).',
      'One flight attendant per 50 passenger seats (minimum crew).',
      'The number of seats is limited by the emergency exits, not by the cabin length.',
      'Smoke hoods (PBE) for the crew; halon fire extinguishers for cabin fires.'
    ] },
  { id: 'feuer', ata: '26', name: 'Fire protection', col: 0xff4f4f, comps: ['brandschutz'], ctx: ['triebwerk', 'pylone', 'apu', 'fracht'],
    view: { dir: [-0.6, 0.38, 0.7], t: [16.55, -0.3, 0.5], span: 26 }, flow: ['fire'], act: [],
    kurz: 'Fire detection loops in each engine nacelle, in the APU and in the wheel well report fire and overheat. Two extinguisher bottles in the main gear well serve either the left or the right engine; the APU has its own bottle. The cargo holds of the -200 were originally built without an extinguishing system: they are so airtight that a fire suffocates from lack of oxygen.',
    ablauf: [
      'A detection loop measures the temperature along the engine. If it gets too high, the fire bell sounds, and the master fire warning and the fire handle light up red.',
      'Pulling the fire handle shuts off fuel, hydraulics and bleed air and disconnects the generator.',
      'Turning the handle left or right discharges one of the two bottles into the engine. If the fire is still burning after about 30 seconds, the second bottle follows.',
      'The APU discharges its bottle at the push of a button, and on the ground in case of fire also automatically via the ground warning.',
      'Lavatories have smoke detectors and a small extinguisher in the waste bin; hand-held fire extinguishers are in the cabin.'
    ],
    cockpit: 'Fire protection panel in the aft centre pedestal with the fire handles for engine 1, APU and engine 2, test switches for loops and bottles, indications for discharged bottles; fire warning lights in front of both pilots.',
    pruef: [
      'Fire classes: A solids, B liquids, C gases, D metals. Water only for class A, halon for A, B and C.',
      'Detection systems: loops with a eutectic salt (resistance drops with heat) or gas (pressure rises); spot detectors (thermal switches). Smoke detectors optical or ionising.',
      'Cargo compartment classes: class D (old) suffocates fire through airtightness, class C with detector and extinguisher. Since 2008 class D compartments must have been converted.',
      'Brake fire: no water on hot brakes; the fire brigade approaches from the front or rear, not from the side (rims can burst).'
    ] },
  { id: 'steuerung', ata: '27', name: 'Flight controls (cables)', col: 0x4d7dff, comps: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hoehenleitwerk'], ctx: [],
    view: { dir: [-0.3, 0.75, 0.6], t: [17.55, -0.5, 0], span: 29 }, act: ['ctl', 'flaps'],
    kurz: 'Control wheel and pedals move steel cables to hydraulic power control units (PCU) on the ailerons, elevators and rudder. Hydraulic systems A and B work in parallel. If both fail, the ailerons and elevators can be moved directly via the cables and balance tabs (manual reversion): heavy, but flyable. In addition there are flight spoilers, trimmable stabiliser, Krueger flaps, slats and triple-slotted flaps.',
    ablauf: [
      'Roll: the control wheel moves the ailerons; from about 10° of deflection the flight spoilers on the inner wing of the turn also extend and help with roll.',
      'Pitch: the control column moves the elevators. A feel computer (elevator feel) creates a counterforce with the dynamic pressure, so the pilot feels the speed in the controls.',
      'Trim: the whole stabiliser moves electrically via the trim switches on the control wheel, via the autopilot, or by hand via the large trim wheels next to the thrust levers.',
      'Yaw: the pedals move the rudder via a hydraulic unit; a yaw damper damps Dutch roll. As a backup there is a standby unit.',
      'Flaps: a hydraulic motor (system B) drives all flaps via torque tubes and screwjacks; from flaps 1 the Krueger flaps and slats extend fully. As a backup an electric motor extends the flaps slowly.'
    ],
    cockpit: 'Control wheels and pedals; flap lever with detents 0 to 40 and flap indicator; speed brake lever with ARMED position; trim wheels with stabiliser position indicator; trim cutout switches (STAB TRIM CUTOUT); FLIGHT CONTROLS panel with switches for A and B, standby rudder, yaw damper and alternate flaps.',
    pruef: [
      'Manual reversion: without hydraulics, balance tabs move the control surface aerodynamically, and the pilot controls via the cables. There is no rudder backup this way, hence the standby system.',
      'Runaway stabiliser: hold the controls, autopilot off, trim cutout off, hold the trim wheel by hand.',
      'Control effectiveness: deflection effect proportional to dynamic pressure; control forces grow with v².',
      'Aileron reversal at high speed: the wing twists; that is why the spoilers play a larger part at high speed.',
      'Mach trim: as Mach number rises, an actuator moves the elevator neutral position upwards, against Mach tuck.'
    ] },
  { id: 'kraftstoff', ata: '28', name: 'Fuel system', col: 0xff9c33, comps: ['kraftstoff'], ctx: ['triebwerk', 'pylone', 'apu'], view: 'top', act: ['eng', 'apu'],
    kurz: 'Three tanks: one main tank each in the left and right wing and a centre tank in the centre wing, together about 19,500 litres on the Advanced. In each tank two electric pumps deliver fuel. Normally each main tank supplies its own engine; a crossfeed valve connects both sides. Centre tank fuel is used first.',
    ablauf: [
      'Refuelling is through a pressure connection under the right wing leading edge; a control panel regulates the filling of each tank.',
      'Before take-off the centre tank pumps run; they deliver higher pressure than the wing tank pumps and are therefore emptied first.',
      'When the centre tank is empty, the main tank pumps take over: tank 1 supplies engine 1, tank 2 engine 2.',
      'If one side becomes heavier, the crew opens the crossfeed valve and switches off the pumps on the lighter side.',
      'Ahead of the engine a heat exchanger warms the fuel so that ice crystals do not clog the filter (fuel heat).'
    ],
    cockpit: 'Fuel panel with pump switches and LOW PRESSURE warning lights, crossfeed switch with valve indication, quantity indicators per tank, fuel temperature, fuel heat switch and filter bypass indication.',
    pruef: [
      'Jet A-1: freezing point at most −47 °C. Density about 0.8 kg/l.',
      'If both pumps of a tank fail, the engine-driven pump sucks the fuel (suction feed); at high altitude dissolved gas can come out of solution, so an altitude limit applies.',
      'Fuel in the wing relieves the wing root (bending moment): wing tanks are emptied last.',
      'The 737-200 has no fuel jettison system; before an early landing it must hold or land overweight.'
    ] },
  { id: 'hydraulik', ata: '29', name: 'Hydraulics', col: 0x3fbf5f, comps: ['hyd_g', 'hyd_b', 'hyd_y'], ctx: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'],
    view: 'top', act: ['eng', 'eng1', 'yelec', 'rat'],
    kurz: 'Two main systems at 3,000 psi: system A with two engine-driven pumps and system B with two electric pumps. Together both move the ailerons, elevators and rudder. A small standby system with its own electric pump is the backup for rudder, leading edges and thrust reversers. In the model green is A, blue is B, yellow is standby.',
    ablauf: [
      'System A: as soon as an engine runs, its pump supplies pressure. In the model: "Engine 1 only" shows that one pump holds the system.',
      'System B: the electric pumps run as soon as there is electricity and the crew switches them on, so also on the ground with APU or ground power.',
      'A operates the landing gear, nose wheel steering, ground spoilers, thrust reversers and the alternate brakes; B the flaps, leading edges and normal brakes.',
      'The reservoirs in the main gear well are pressurised with bleed air so that the pumps do not suck in air.',
      'Standby: if A or B fails, the crew switches on the standby pump. It drives the standby rudder unit and can extend the leading edges.'
    ],
    cockpit: 'Hydraulic panel with pump switches and LOW PRESSURE lights for A and B, pressure indicators, reservoir quantity indicators; FLIGHT CONTROLS panel with switches A, B and STBY RUD; brake pressure indicator.',
    pruef: [
      'Pressure p = F / A: small pistons with high pressure produce large forces. The fluid is practically incompressible.',
      'Constant-pressure, variable-delivery pumps (axial piston with swash plate) are standard.',
      'An accumulator smooths pressure peaks and holds pressure for the parking brake.',
      'Hydraulic fluid Skydrol (phosphate ester): fire-resistant, but irritates the skin and damages paint.',
      'Loss of A and B: ailerons and elevators mechanical (manual reversion), rudder via standby, landing gear by gravity, flaps electric.'
    ] },
  { id: 'eis', ata: '30', name: 'Ice and rain protection', col: 0xff70d0, comps: ['eisschutz'], ctx: ['zapfluft', 'triebwerk', 'pylone'],
    view: { dir: [-0.72, 0.5, 0.48], t: [14.05, -0.6, 6.0], span: 17 }, act: ['ai', 'eng'],
    kurz: 'Hot bleed air de-ices the slats and the engine inlets with lip, inlet guide vanes and hub. The Krueger flaps and the horizontal stabiliser are not heated. The windscreens, pitot probes, static ports, angle-of-attack vanes and temperature probes are heated electrically. Against rain there are wipers and rain repellent.',
    ablauf: [
      'Wing anti-ice opens one valve per side; bleed air flows through perforated tubes (piccolo tubes) into the slats and exits at the bottom.',
      'Engine anti-ice leads air from the high-pressure compressor into the inlet lip, guide vanes and hub of the JT8D.',
      'Window and probe heating run electrically as soon as the crew switches them on; the windows also become softer and therefore more resistant to bird strikes.',
      'Rain: wipers and, at the push of a button, a rain repellent that makes water bead off the windscreen.',
      'In the model: select "Anti-ice on". Without a running engine there is no hot air.'
    ],
    cockpit: 'Overhead panel with WING ANTI-ICE and ENGINE ANTI-ICE switches and valve indications, WINDOW HEAT per window, PITOT/STATIC HEAT with failure lights; wiper switches.',
    pruef: [
      'Icing conditions: TAT below +10 °C with visible moisture (clouds, fog with visibility below 1,600 m, rain, snow); on the ground also on a wet runway.',
      'Anti-icing prevents ice from forming, de-icing removes ice that has formed. The 737 uses hot-air anti-icing on the wing.',
      'Clear ice (large droplets, 0 to −10 °C) is the most dangerous; rime ice (small droplets, colder) forms at the front.',
      'De-icing on the ground: type I fluid removes ice, types II and IV protect for a while (holdover time).',
      'Ice on the leading edge lowers CL,max and the critical angle of attack: the stall warning comes too late.'
    ] },
  { id: 'anzeigen', ata: '31', name: 'Instruments, warnings, flight recorder', col: 0xffb224, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_park', 'ph_to', 'ph_cruise'],
    kurz: 'Everything is analogue: in front of each pilot is the "T" of airspeed indicator, attitude indicator, altimeter and below them the heading indicator. In the middle are the engine instruments: EPR, N1, EGT, N2 and fuel flow. Warnings come via the red fire warning and the amber master caution with an annunciator panel. A flight data recorder and the voice recorder sit in the tail.',
    ablauf: [
      'The airspeed indicator is a capsule between total and static pressure; a red-and-white needle (barber pole) shows the maximum speed.',
      'Attitude indicator and heading indicator are driven by gyros; a standby horizon sits in the middle.',
      'The master caution lights up amber for every fault; the annunciator next to it shows in which panel the cause lies.',
      'Aural warnings: fire bell, take-off configuration horn (flaps, trim or spoilers wrong when thrust is applied), landing gear horn, overspeed clacker, cabin altitude horn.',
      'Flight recorder: originally a metal foil, later magnetic tape and solid-state memory; the voice recorder holds the last 30 minutes.'
    ],
    cockpit: 'Instrument panel with round dials, master caution and fire warning in front of both pilots, flap indicator and gear lights in the middle; test buttons for the warning lights.',
    pruef: [
      'The airspeed indicator measures dynamic pressure, i.e. IAS; CAS corrects installation and instrument errors; EAS accounts for compressibility; TAS for density.',
      'Static port blocked: altimeter freezes, airspeed indicator over-reads in the climb and under-reads in the descent. Pitot probe blocked with drain open: airspeed drops to zero; with drain closed: the airspeed indicator acts like an altimeter.',
      'Gyro errors: precession, apparent drift due to the earth\'s rotation (15° · sin latitude per hour).',
      'EPR = pressure at the exit / pressure at the inlet: on the JT8D the measure of thrust.',
      'GPWS (ground proximity warning) became mandatory in the USA from 1975 and was retrofitted to many -200s.'
    ] },
  { id: 'fahrwerk', ata: '32', name: 'Landing gear and brakes', col: 0xd9dee4, comps: ['hauptfahrwerk', 'bugfahrwerk'], ctx: ['hyd_g', 'hyd_b'],
    view: { dir: [-0.62, -0.12, 0.78], t: [11.01, -2.0, 0], span: 19 }, act: ['gear'],
    kurz: 'The main gear retracts inwards into the fuselage without any gear doors: the wheels lie exposed in the well, and the hubcaps sit flush with the fuselage. The nose gear retracts forward and has doors. It is powered by hydraulic system A; in an emergency the gear falls out by gravity.',
    ablauf: [
      'Gear lever UP: hydraulics A unlocks the gears, actuators retract them, uplocks hold them up.',
      'The main gear legs swing in sideways; the outer wheel with its hubcap lies in a rubber seal in the fuselage.',
      'Gear lever DOWN: uplocks open, the gears fall and are extended; side braces lock them. Three green lights mean down and locked.',
      'Manual extension: handles in the cockpit floor pull the uplocks open via cables; the gears fall by gravity and airflow.',
      'Brakes: steel multi-disc brakes, supplied by system B, backup from A; an anti-skid system prevents locking. Many -200 Advanced have autobrake.'
    ],
    cockpit: 'Gear lever with red and green lights in the middle of the instrument panel; manual extension handles in the floor; parking brake lever; nose wheel steering tiller to the left of the captain; anti-skid and autobrake switches.',
    pruef: [
      'Aquaplaning: dynamic hydroplaning from about 9 · √p (kt, p in psi) with a rotating wheel, about 7.7 · √p with a non-rotating one.',
      'Tyres are filled with nitrogen (no oxygen, no moisture). Fusible plugs in the rim release pressure after hot braking.',
      'After a high-energy rejected take-off let the brakes cool; brake energy depends on v².',
      'Nose wheel steering via the tiller up to about ±78°, via the pedals only a few degrees.',
      'For unpaved runways there was a gravel kit: deflector on the nose wheel and blow-away jets ahead of the engines against stone damage.'
    ] },
  { id: 'licht', ata: '33', name: 'Lighting', col: 0xff5a5a, comps: ['licht'], ctx: [], view: 'home', act: ['light'],
    kurz: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobe lights and red rotating beacons on the top and bottom make the aircraft visible. In addition landing lights, runway turnoff lights, taxi light on the nose gear and wing lights with which the crew checks the wing for ice at night.',
    ablauf: [
      'Before engine start the beacon goes on: caution, engines about to run.',
      'When taxiing, the taxi and turnoff lights are added; when lining up on the runway, strobes and landing lights.',
      'Below 10,000 ft the landing lights stay on so others can see the aircraft and birds can avoid it.',
      'In the model: "Lights on" switches the exterior lighting; strobes and beacon flash.'
    ],
    cockpit: 'Light switches in the overhead panel and on the glareshield; interior lighting with dimmers for instruments and panels.',
    pruef: [
      'Navigation lights: red left, green right, each 110° sector; tail light white 140°.',
      'Anti-collision lights (beacon and strobes) are mandatory from engine start.',
      'If you see a red navigation light on the left and a green one on the right, the other aircraft is coming towards you.'
    ] },
  { id: 'navigation', ata: '34', name: 'Air data and navigation', col: 0x58d68d, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.5, 0.12, 0.86], t: [2.28, -0.3, 0], span: 8 }, act: ['radar'],
    kurz: 'Pitot probes and static ports at the front of the fuselage provide total and ambient pressure; from these the airspeed indicator, altimeter and vertical speed indicator measure. For navigation the 737-200 has VOR, ILS, DME, ADF and weather radar. For long-haul there was an inertial navigation system or Doppler as an option. Heading gyros are slaved by flux valves in the wingtips.',
    ablauf: [
      'The pitot probes sit left and right ahead of the cockpit windows, the static ports on both sides of the fuselage so that sideslip is compensated.',
      'Two angle-of-attack vanes on the nose control the stall warning (stick shaker).',
      'VOR and ILS receive in the VHF band; the course deviation appears on the HSI, the glide slope on the attitude indicator.',
      'The weather radar antenna in the radome sweeps back and forth; the image appears on a radar screen in the centre pedestal.',
      'A radio altimeter measures the height above ground for the approach.'
    ],
    cockpit: 'Navigation receivers (NAV 1, NAV 2, ADF, DME) in the centre pedestal, course selection on the HSIs, radar control unit and radar screen, transponder.',
    pruef: [
      'VOR: 108–118 MHz, radial from phase comparison. ILS: localizer 108–112 MHz, glide slope in the UHF band, usually 3°.',
      'DME measures slant range via signal travel time; ADF takes bearings on NDBs in the long and medium wave band.',
      'Inertial navigation: accelerometers and gyros, no external aids, drift grows with time.',
      'Altimeter setting: QNH below the transition altitude, 1013.25 hPa (STD) above it.',
      'Weather radar sees precipitation, not clear-air turbulence; tilt the antenna down to distinguish ground returns.'
    ] },
  { id: 'sauerstoff', ata: '35', name: 'Oxygen', col: 0x9be86f, comps: ['sauerstoff'], ctx: ['kabine'], cut: 'oben', view: { dir: [-0.15, 0.95, 0.27], t: [10.42, 0, 0], span: 17 }, flow: ['oxy'], act: [],
    kurz: 'The pilots have quick-donning masks on a high-pressure cylinder. For the passengers, chemical oxygen generators sit above each seat row; pulling on the mask starts them for about 12 minutes. Early -200s also had oxygen cylinders with a distribution network for the cabin.',
    ablauf: [
      'If the cabin altitude rises above about 14,000 ft, the doors of the service units open and the masks drop down.',
      'Pulling on the mask releases a firing pin: sodium chlorate decomposes and releases oxygen. The generator becomes very hot.',
      'The crew puts on their masks with one hand in a few seconds and speaks via a microphone in the mask.',
      'Immediately afterwards the emergency descent to 10,000 ft or the minimum altitude begins, because the cabin oxygen only lasts a short time.'
    ],
    cockpit: 'Crew masks in stowage boxes next to the seats with cylinder pressure indication; switch to deploy the passenger masks manually.',
    pruef: [
      'Decompression: put your own mask on first, then help others.',
      'Crew masks with diluter demand: mix cabin air and oxygen depending on altitude; 100% setting for smoke.',
      'Chemical generators cannot be switched off and produce heat; as cargo they are dangerous goods.',
      'Hypoxia: euphoria, visual disturbances, poor judgement; those affected often do not notice it themselves.'
    ] },
  { id: 'pneumatik', ata: '36', name: 'Pneumatics (bleed air)', col: 0xff6a3d, comps: ['zapfluft'], ctx: ['triebwerk', 'pylone', 'apu', 'klima'],
    view: { dir: [-0.45, 0.62, 0.64], t: [13.05, -0.8, 1.8], span: 21 }, act: ['apu', 'eng'],
    kurz: 'The JT8D delivers compressed air from its high-pressure compressor: normally from the 8th stage, at low thrust additionally from the 13th stage so that the pressure is sufficient. Ducts lead the air into the fuselage, an isolation valve couples both sides, and the APU can feed in. Consumers are the air conditioning, wing and engine anti-ice, engine starting and the pressurisation of the hydraulic and water reservoirs.',
    ablauf: [
      'At high thrust the 8th-stage air is sufficient; at idle the 13th-stage valve opens.',
      'A pressure regulating and shutoff valve limits the duct pressure; overheat sensors along the ducts report leaks.',
      'On the ground the APU supplies bleed air for air conditioning and starter; the isolation valve then connects both sides.',
      'The starter is a small air turbine on the engine gearbox: bleed air spins N2 up until ignition and fuel are switched on.'
    ],
    cockpit: 'Bleed air panel with switches for engine and APU bleed, isolation valve, dual-needle duct pressure indicator left and right, warning lights for duct overheat (DUCT OVERHEAT).',
    pruef: [
      'Bleed air costs thrust and increases fuel burn and EGT; for take-off performance the packs are therefore sometimes off (packs off take-off).',
      'Two bleed stages: low stage for economy, high stage for enough pressure at idle.',
      'A leak in a bleed duct can damage cables and structure: overheat warning and shutoff.',
      'Smoke in the cabin from the air conditioning often points to oil in the bleed air (fume event).'
    ] },
  { id: 'wasser', ata: '38', name: 'Water and waste', col: 0x6fb6ff, comps: ['wasser'], ctx: ['kabine'], view: { dir: [-0.45, 0.4, 0.8], t: [21.22, -0.6, 0], span: 16 }, flow: ['water'], act: [],
    kurz: 'A potable water tank under the cabin floor supplies the galleys and wash basins; compressed air pushes the water through the lines. The lavatories of the 737-200 are recirculating toilets: each has its own tank with chemicals that filters and reuses the flushing water.',
    ablauf: [
      'The water tank is filled on the ground via a connection on the underside of the fuselage.',
      'Bleed air (or a compressor on the ground) pressurises the tank.',
      'Waste water from the wash basins runs out via heated drain masts, where it evaporates immediately.',
      'The toilet tanks are emptied on the ground via a service panel and refilled with chemicals.'
    ],
    cockpit: 'No controls in the cockpit; level indication on the flight attendant panel.',
    pruef: [
      'Lines and drain masts are heated so that nothing freezes.',
      'Later types use vacuum toilets with a central tank; the recirculating toilet needs fewer lines but more maintenance.'
    ] },
  { id: 'apu', ata: '49', name: 'Auxiliary power unit (APU)', col: 0xc9b58a, comps: ['apu'], ctx: ['zapfluft', 'elektrik'], view: { dir: [0.72, 0.28, 0.64], t: [28.13, 0.4, 0], span: 7.5 }, act: ['apu'],
    kurz: 'In the tail cone, behind a firewall, sits a small AiResearch GTCP85 gas turbine. On the ground it supplies electricity and bleed air for air conditioning and engine starting. In flight on the -200 it may usually only supply electricity.',
    ablauf: [
      'Battery on, APU switch to START: the inlet door opens and an electric starter spins up the APU.',
      'At about 10% speed ignition and fuel come in, and the APU accelerates by itself to 100% and holds the speed constant.',
      'At operating speed the ready light comes on; the generator can be connected and the bleed air opened.',
      'On shutdown it runs without load for a while to cool down, then the inlet door closes.'
    ],
    cockpit: 'APU switch (OFF, ON, START), EGT indicator, warning lights for oil pressure, overheat and overspeed; APU fire handle in the fire protection panel.',
    pruef: [
      'APU speed is constant, power is controlled via the fuel quantity; the limit is the EGT.',
      'Bleed air extraction loads the APU more than the generator: at high EGT the bleed air is reduced first.',
      'In case of fire on the ground the APU shuts down by itself and can discharge its bottle automatically.'
    ] },
  { id: 'tueren', ata: '52', name: 'Doors and emergency exits', col: 0xf2c14e, comps: ['tueren', 'fracht'], ctx: ['kabine'], view: 'side', act: ['door'],
    kurz: 'Four cabin doors as plug doors: cabin pressure presses them into the frame. One overwing emergency exit per side. Two cargo doors at the lower right open inwards and upwards; they are operated by hand.',
    ablauf: [
      'A plug door is larger than its opening. To open it, you first pull it inwards, fold in the upper and lower edges and then swing it outwards.',
      'The escape slide lies in a compartment on the door; before departure its girt bar is hooked into floor fittings (slide armed).',
      'The overwing exit is a plug that you pull inwards and throw out.',
      'Cargo doors: release the handle and push the door inwards and upwards by hand. The cargo is loaded loose; containers do not fit.',
      'In the model: "Open doors".'
    ],
    cockpit: 'Warning lights for open doors and cargo doors on the overhead panel.',
    pruef: [
      'Plug doors cannot be opened under pressure: just 1 psi presses on the door with over a tonne.',
      'Exit types: type I (floor-level door, at least 61 × 122 cm), type III (overwing exit, 51 × 91 cm).',
      'When disarming the slide before opening at the gate, always cross-check.'
    ] },
  { id: 'triebwerke', ata: '70–80', name: 'P&W JT8D engines', col: 0x9fb4c8, comps: ['triebwerk', 'gondel', 'anbau', 'pylone'], ctx: [], view: 'eng', act: ['eng', 'rev'],
    kurz: 'Two Pratt & Whitney JT8Ds, two-spool turbofans with a low bypass ratio (about 1:1). They hang under the wings close to the lower wing surface, without a long pylon. Depending on the version they deliver 64 to 71 kN (14,500 to 16,000 lbf). Control is hydromechanical; the thrust parameter is the engine pressure ratio EPR.',
    ablauf: [
      'Inlet: the air meets a two-stage fan. Part of it flows around the core in the long bypass duct.',
      'The rest goes into the low-pressure compressor (six stages including the fan) and the seven-stage high-pressure compressor.',
      'Nine combustion chambers in a ring (can-annular combustor) burn the fuel.',
      'One high-pressure turbine stage drives the high-pressure compressor (N2), three low-pressure stages drive the fan and low-pressure compressor (N1).',
      'Core and bypass flows mix in a mixer and leave the nozzle together. Thrust reverser: two doors (buckets) close behind the nozzle and turn the jet forward.'
    ],
    cockpit: 'Thrust levers with reverse levers, start switches on the overhead panel (GRD, OFF, FLT), fuel levers below the thrust levers; instruments EPR, N1, EGT, N2, fuel flow, oil pressure, oil temperature, oil quantity, vibration.',
    pruef: [
      'Bypass ratio = air through the bypass duct / air through the core. Low on the JT8D (≈ 1), high on modern fans (5 to 12): less noise, less fuel burn.',
      'EPR = total pressure at the nozzle exit / total pressure at the inlet; on modern engines N1 is the thrust parameter.',
      'Compressor stall: the flow separates on the blades, bang, EGT rises. Bleed valves help during starting and at part load.',
      'Start problems: hot start (EGT too high), hung start (speed stops rising), wet start (no ignition).',
      'Thrust decreases with altitude and temperature; at high temperature the EGT is the limit (flat rating).'
    ] },
  { id: 'struktur', ata: '51–57', name: 'Fuselage, wing and tail', col: 0x8fa3b5, comps: ['struktur', 'fluegelstruktur'], ctx: ['hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'], view: 'home', act: [],
    kurz: 'Aluminium semi-monocoque construction: frames give the shape, stringers stiffen the skin, the skin carries load too. At the top the fuselage has the cross-section of the 707 and 727. The wing with 25° sweep has two spars and a centre box that is also a tank. The horizontal tail can be adjusted as a whole stabiliser.',
    ablauf: [
      'The fuselage is a pressure vessel: on every flight it is inflated and relaxed again (pressure cycle).',
      'The wings are attached to the centre box; landing gear and engines hang on reinforced ribs and spars.',
      'The engines sit short and close under the wing: this keeps the aircraft low so that it can be loaded without ground equipment.',
      'The fin has a long dorsal fin that improves directional stability at large sideslip angles.'
    ],
    cockpit: 'No controls; monitoring by inspections according to the maintenance programme.',
    pruef: [
      'Safe-life: the part is replaced after a fixed life. Fail-safe: other parts take over. Damage tolerance: cracks grow slowly and are found during inspections.',
      'Load factors for transport aircraft (CS-25): +2.5 g to −1 g, with flaps +2 g to 0 g.',
      'Fatigue from pressure cycles is particularly high on short-haul flights: flight cycles are counted, not just hours. The Aloha 243 accident (1988, a 737-200) showed the consequences of corrosion and multiple site damage.'
    ] }
];
