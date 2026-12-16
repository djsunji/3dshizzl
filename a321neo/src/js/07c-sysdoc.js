/* ====================== SYSTEMFÜHRER NACH ATA-KAPITELN ======================
   Je System: gezeigte Bauteile (comps, deckend), Umfeld (ctx, deckend), Kamera (view), Kurztext, Ablauf, Cockpit, Prüfungswissen
   für die EASA-ATPL-Theorie (021, 022, 040, 050, 062, 081) und Vorführ-Schaltflächen (act). Werte gelten für die A320-Familie, gerundet. */
const SYSDOC = [
  { id: 'klima', ata: '21', name: 'Air conditioning and pressurisation', col: 0x57e3c4, comps: ['klima', 'zapfluft'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.5, -0.28, 0.82], t: [16.8, -1.4, 0], span: 21 }, act: ['apu', 'eng'],
    kurz: 'Two air conditioning packs turn hot bleed air into cool, dry cabin air. Cabin pressure builds up because air keeps flowing in and the outflow valve in the tail lets it out only in a throttled way. So the cabin altitude stays at no more than about 8,000 ft even at FL 390.',
    ablauf: [
      'Bleed air from the engines or the APU flows through the flow control valves into the packs in the wing-to-body fairing.',
      'In the pack a heat exchanger cools the air with ram air, a compressor raises pressure and temperature, a second heat exchanger cools it again, and in the cooling turbine the air expands and becomes very cold (air cycle cooling). A water separator dries it.',
      'Filtered recirculated air from the cabin is added in the mixer unit below the cabin floor.',
      'Hot bleed air is mixed in through trim valves: cockpit, forward and aft cabin each get their own temperature.',
      'Two automatic pressure controllers operate the outflow valve, alternating from flight to flight. In the climb the cabin altitude rises slowly, in the descent the controller brings it to the elevation of the destination airport.'
    ],
    cockpit: 'Overhead panel AIR COND with PACK 1 and 2, temperature selection per zone, APU BLEED and X BLEED; panel CABIN PRESS with MODE SEL, MAN V/S CTL and DITCHING (closes all openings below the waterline). ECAM pages BLEED, COND and CAB PRESS.',
    pruef: [
      'Maximum normal differential pressure approx. 8.1 psi. Two safety valves in the aft pressure bulkhead open at approx. 8.6 psi overpressure and at approx. −1 psi, when the outside pressure is higher than inside.',
      'Cabin altitude max. 8,000 ft; warning CAB PR EXCESS CAB ALT from approx. 9,550 ft; passenger masks drop at approx. 14,000 ft.',
      'Time of useful consciousness (TUC) at rest: FL 250 approx. 3–5 min, FL 300 approx. 1–2 min, FL 350 approx. 30–60 s, FL 400 approx. 15–20 s; about half that in a rapid decompression.',
      'Rapid decompression: bang, fog from condensation, cold, flying dust, ear pain. Oxygen masks on, then emergency descent.',
      'RAM AIR valve: emergency ventilation if both packs fail, opens only below 1 psi differential pressure.'
    ] },
  { id: 'autoflug', ata: '22', name: 'Autopilot and flight guidance', col: 0x3fd6ff, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_cruise', 'ph_ldg', 'ph_park'],
    kurz: 'Two Flight Management and Guidance Computers (FMGC) guide the aircraft. The FM part knows the route, performance data and fuel and computes the whole flight profile; the FG part controls the autopilot (AP), flight director (FD) and autothrust (A/THR). On the FCU the pilots choose whether a value is set by them (selected) or flown by the FMGC (managed).',
    ablauf: [
      'Before the flight the crew enters route, weights, fuel, take-off data and cruise level on the MCDU.',
      'On the FCU each channel (speed, heading, altitude, climb and descent) is pulled (selected, pilot value) or pushed (managed, FMGC profile).',
      'The FMGCs compute the target attitude and target thrust and send them to the flight control computers and the engine controls (FADEC). The autopilot does not move the sidesticks.',
      'Autothrust works without moving the thrust levers: they stay in the CL detent, and thrust varies between idle and that limit.',
      'The flight mode annunciator (FMA) at the top of the PFD shows in five columns what is active (green) and what is armed (blue). In the model: choose cruise or approach and look at the PFD from the pilot seat.'
    ],
    cockpit: 'FCU on the glareshield with AP1, AP2, A/THR, LOC and APPR; two MCDUs on the pedestal; thrust levers with the detents TOGA, FLX/MCT, CL and IDLE; disconnect buttons on the sidestick and the thrust levers.',
    pruef: [
      'The inner control loop stabilises attitude, the outer loop guides onto heading, altitude or beam.',
      'Autoland with two autopilots: fail-passive (CAT 3 SINGLE) means a failure disconnects without a large deviation and the pilot takes over; fail-operational (CAT 3 DUAL) means the landing is completed automatically even after a failure.',
      'Alpha floor: at a very high angle of attack, autothrust sets TOGA thrust by itself (A.FLOOR, then TOGA LK).',
      'Flight director: shows steering commands that the pilot follows by hand.',
      'Managed (pushed): values from the FMGC, shown dashed with a dot on the FCU; selected (pulled): pilot input.'
    ] },
  { id: 'funk', ata: '23', name: 'Radio and communication', col: 0xc5e86c, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.32, 0.72, 0.62], t: [18, 0.6, 0], span: 38 }, act: [],
    kurz: 'Three VHF radios for voice and data link, and depending on equipment HF for oceanic flights and satellite communication. The antennas sit as flat blade antennas on top and bottom of the fuselage. In the cockpit, frequencies are set on three Radio Management Panels (RMP), and the Audio Control Panel (ACP) selects what you hear and where you transmit.',
    ablauf: [
      'VHF 1 and 2 for voice with air traffic control and the company, VHF 3 usually for data link (ACARS, CPDLC).',
      'On the RMP a frequency is preselected (STBY) and made active with the transfer switch.',
      'Announcements (PA) and interphone run through the cabin data system (CIDS); calls between cockpit and cabin come with a light and a chime.',
      'The emergency locator transmitter (ELT) at the rear of the fuselage transmits automatically after an impact on 406 MHz (satellite) and 121.5 MHz (homing).'
    ],
    cockpit: 'Three RMPs and three ACPs on the pedestal, transmit button on the sidestick, hand microphone, headset; the oxygen mask has its own microphone.',
    pruef: [
      'VHF voice 118.000–136.975 MHz, in Europe with 8.33 kHz spacing; emergency frequency 121.5 MHz.',
      'VHF works only in line of sight: range in NM ≈ 1.23 · (√height transmitter + √height receiver), heights in ft. At FL 350 about 230 NM to a ground station.',
      'HF (2–30 MHz) uses the sky wave reflected by the ionosphere: higher frequencies by day, lower at night.',
      'Transponder codes: 7700 emergency, 7600 radio failure, 7500 unlawful interference.',
      'SELCAL calls the crew with a four-letter code, so they do not have to listen all the time.'
    ] },
  { id: 'elektrik', ata: '24', name: 'Electrical power', col: 0xb48cff, comps: ['elektrik'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.45, 0.2, 0.87], t: [13, -0.9, 0], span: 31 }, act: ['ext', 'apu', 'eng', 'rat'],
    kurz: 'One generator on each engine (IDG), one on the APU and the external power receptacle supply 115 V AC at 400 Hz. Transformer rectifiers (TR) turn it into 28 V DC. Two batteries, a static inverter and an emergency generator driven by the blue hydraulics secure emergency operation.',
    ablauf: [
      'Each engine generator feeds its own side (AC BUS 1 and 2); the sides are separate (split bus).',
      'If a generator fails, bus tie contactors close and another source takes over. Priority: own engine generator, then external power, then APU generator, then the generator of the other side.',
      'TR 1, TR 2 and the essential TR (ESS TR) supply the DC buses; the batteries are on the battery bus.',
      'If both AC buses fail in flight, the ram air turbine (RAT) extends. It drives the blue hydraulics, and its hydraulic motor turns the emergency generator for the most important buses (AC ESS, DC ESS).',
      'Until the emergency generator runs, and at very low speed, the batteries take over; the static inverter then supplies AC for part of the AC ESS bus.'
    ],
    cockpit: 'Overhead panel ELEC with BAT 1 and 2, GEN 1 and 2, APU GEN, EXT PWR, BUS TIE, GALY & CAB and the IDG disconnect switches under guards. ECAM page ELEC.',
    pruef: [
      'AC 115/200 V, 400 Hz, three-phase: at 400 Hz transformers and motors are much smaller and lighter than at 50 Hz.',
      'IDG = generator with a built-in constant speed drive (CSD): the frequency stays fixed although the engine speed varies.',
      'The pilot disconnects an IDG for overheat or loss of oil pressure; it can only be reconnected on the ground.',
      'DC 28 V through TR units; batteries secure emergency supply and APU start.',
      'Load shedding: when power is short, galleys and cabin loads are switched off first.'
    ] },
  { id: 'kabine', ata: '25', name: 'Cabin and emergency equipment', col: 0xe8d3b0, comps: ['kabine', 'sauerstoff'], ctx: ['tueren'], cut: 'oben', view: 'top', act: [],
    kurz: 'Typically 180 to 220 seats in two classes, 244 at most. Galleys at the front and rear, lavatories, overhead bins and above each seat row a service unit with reading light, air outlet, signs and oxygen masks. The required emergency equipment comes on top.',
    ablauf: [
      'The flight attendant panel (FAP) at door 1 controls lights, temperature, water indication and announcements through the cabin data system (CIDS).',
      'Emergency equipment: life vests under the seats, hand fire extinguishers, first aid kits, megaphones, torches, smoke hoods (PBE), portable oxygen, emergency locator transmitter.',
      'Floor proximity escape path marking glows without power and leads to the exits even in smoke.',
      'The emergency lighting has its own batteries and switches on when power fails.'
    ],
    cockpit: 'Overhead panel SIGNS (seat belts and no smoking), EMER EXIT LT, CALLS, EVAC (evacuation signal) and cabin call.',
    pruef: [
      'At least one cabin crew member per 50 passenger seats (EASA ORO.CC.100).',
      'Evacuation of all occupants within 90 s using half of the exits (CS 25.803).',
      'The smoke hood (PBE) supplies about 15 min of oxygen for firefighting.',
      'Hand fire extinguishers: halon for fires in the cabin, water only for solid materials (class A).'
    ] },
  { id: 'feuer', ata: '26', name: 'Fire protection', col: 0xff4f4f, comps: ['brandschutz'], ctx: ['triebwerk', 'pylone', 'apu', 'fracht'],
    view: { dir: [-0.6, 0.38, 0.7], t: [22, -0.2, 0.5], span: 34 }, flow: ['fire'], act: [],
    kurz: 'Fires are detected at the engines, the APU, in the cargo holds, the lavatories and the avionics bay. Engines and APU have fixed extinguishing systems with bottles, the cargo hold has its own bottle; hand extinguishers are kept in the cabin and cockpit.',
    ablauf: [
      'Each engine and the APU have two detection loops (A and B). Fire is reported when both respond; if one is faulty, the other is enough.',
      'In a fire: red fire push-button, MASTER WARN and continuous repetitive chime (CRC).',
      'The fire push-button (ENG FIRE) silences the aural warning, closes the fuel low-pressure valve, hydraulic fire valve, bleed and pack valve, disconnects the generator, removes power from the FADEC and arms the squibs.',
      'AGENT 1 discharges the first bottle (in flight after a 10 s wait), AGENT 2 after another 30 s if the fire keeps burning.',
      'On the ground the APU system extinguishes automatically; the cargo extinguisher is triggered from the cockpit after a smoke warning.'
    ],
    cockpit: 'Overhead panel FIRE with ENG 1 FIRE, APU FIRE and ENG 2 FIRE, AGENT buttons and TEST; panel CARGO SMOKE; ECAM warnings with checklist.',
    pruef: [
      'Fire classes: A solids, B liquids, C gases, D metals; for electrical fires remove power first.',
      'Halon interrupts the chemical chain reaction; water cools and is suitable for class A only.',
      'Fire detectors: resistance or capacitance loops (temperature) or gas-filled pneumatic loops; smoke detectors optical or ionisation.',
      'Smoke in the cockpit: oxygen masks at 100 % or overpressure (EMERGENCY), smoke goggles, establish communication.'
    ] },
  { id: 'steuerung', ata: '27', name: 'Flight controls (fly-by-wire)', col: 0x4d7dff, comps: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hoehenleitwerk', 'rechner'], ctx: [],
    view: { dir: [-0.3, 0.75, 0.6], t: [24, -0.5, 0], span: 40 }, act: ['ctl', 'flaps'],
    kurz: 'Sidesticks and pedals send electrical commands to seven computers: two ELAC (elevators and ailerons), three SEC (spoilers, backup for the elevators) and two FAC (rudder, yaw damper). Hydraulic actuators from three independent systems move the surfaces. In normal law the computers protect the whole flight envelope.',
    ablauf: [
      'In normal law the sidestick does not command a surface deflection but a demand: pitch = load factor (released 1 g, the aircraft holds its path), roll = roll rate.',
      'The computers compare demand and actual values (inertial data from the ADIRUs) and move the actuators; the trimmable stabilizer trims automatically at the same time.',
      'Roll with ailerons and spoilers 2 to 5; spoilers 2 to 4 also act as speed brakes, all five as ground spoilers after landing.',
      'Rudder through the pedals, plus yaw damping and turn coordination by the FACs.',
      'Slats and flaps are driven by torque shafts from one power control unit each; two SFCCs monitor position and synchronisation, wing tip brakes stop them in case of asymmetry.'
    ],
    cockpit: 'Two sidesticks with priority button, pedals, trim wheel (mechanical to the stabilizer), speed brake and flap levers, overhead panel FLT CTL with ELAC, SEC and FAC buttons. ECAM page F/CTL.',
    pruef: [
      'Normal law: load factor +2.5/−1 g (with flaps +2/0 g), pitch attitude +30°/−15°, bank max. 67° (released, back to 33°), angle-of-attack protection and overspeed protection.',
      'Alternate law: some protections are lost, stall warning active. Direct law: the sidestick acts directly on the surfaces, no auto trim (USE MAN PITCH TRIM).',
      'Mechanical backup: rudder through the pedals, stabilizer through the trim wheel.',
      'With the flaps extended, the ailerons droop 5° (aileron droop) and so increase lift.',
      'A321: CONF 1 = 18/0, 1+F = 18/10, 2 = 22/14, 3 = 22/21, FULL = 27/25 (slats/flaps in degrees).'
    ] },
  { id: 'kraftstoff', ata: '28', name: 'Fuel system', col: 0xff9c33, comps: ['kraftstoff'], ctx: ['triebwerk', 'pylone', 'apu'], view: 'top', act: ['eng', 'apu'],
    kurz: 'One tank in each wing and the centre tank in the centre wing box, small vent tanks outboard. The engines are fed from the wing tanks only; the centre tank tops them up through jet pumps. About 23,500 L in total, much more with additional tanks (A321LR, XLR).',
    ablauf: [
      'Two electric pumps per wing tank push the fuel through the low-pressure valve in the pylon to the engine.',
      'The centre tank has no feed pumps: jet pumps, driven by the pump flow of the wing tanks, top up the wing tanks as soon as there is room. The wings stay full for a long time and so relieve the wing root.',
      'The crossfeed valve (X FEED) connects both sides, for example after a pump failure or with an imbalance.',
      'At the engine the high-pressure pump raises the pressure, the metering unit doses the fuel as the FADEC commands; on the way the fuel cools the engine oil and the generator.',
      'Pressure refuelling is done at the coupling under the right wing, automatically up to the preset quantity if required.'
    ],
    cockpit: 'Overhead panel FUEL with pump buttons L1, L2, R1, R2, centre tank transfer and X FEED; ENG MASTER closes the low- and high-pressure valves. ECAM page FUEL, fuel on board (FOB) on the E/WD.',
    pruef: [
      'Jet A-1: freezing point max. −47 °C, density approx. 0.8 kg/L; Jet A (USA) −40 °C; Jet B is a wide-cut fuel with a gasoline fraction.',
      'The A321 cannot jettison fuel: in an emergency a landing above the maximum landing mass is allowed, followed by an inspection.',
      'Vent tanks with NACA inlets keep the tank at ambient pressure and catch overflow.',
      'The maximum zero fuel mass (MZFM) protects the wing root: load in the fuselage bends the wing, fuel in the wing counteracts it.',
      'Bonding during refuelling against sparks from static charge.'
    ] },
  { id: 'hydraulik', ata: '29', name: 'Hydraulics', col: 0x3fbf5f, comps: ['hyd_g', 'hyd_b', 'hyd_y'], ctx: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'],
    view: 'top', act: ['eng', 'eng1', 'yelec', 'rat'],
    kurz: 'Three independent systems, green, blue and yellow, at 3,000 psi each. Every important control surface has actuators from at least two systems; even after two systems fail, the aircraft stays controllable.',
    ablauf: [
      'Green: engine-driven pump on engine 1. Yellow: engine-driven pump on engine 2, electric pump and hand pump for the cargo doors. Blue: electric pump, in an emergency the ram air turbine.',
      'The PTU (power transfer unit) couples green and yellow without exchanging fluid: if the pressure in one system drops more than 500 psi below the other, the healthy system drives a pump in the weak one. On the ground you hear it as the typical barking.',
      'Priority valves cut off large users at low pressure so the flight controls get priority.',
      'The reservoirs are pressurised with bleed air so the pumps do not cavitate.',
      'In the model: start only engine 1, then the PTU supplies the yellow system.'
    ],
    cockpit: 'Overhead panel HYD with ENG 1 PUMP, ENG 2 PUMP, ELEC PUMP blue and yellow, PTU and RAT MAN ON. ECAM page HYD with pressure, quantity and PTU arrow.',
    pruef: [
      'Pascal: pressure acts equally everywhere, force = pressure × area. 3,000 psi is about 207 bar.',
      'Fluid: synthetic phosphate ester oil (purple), fire-resistant, attacks skin, eyes and paint; never mix with mineral oil (red).',
      'Engine-driven pumps are variable displacement axial piston pumps; they keep the pressure constant.',
      'Accumulators with a nitrogen pre-charge buffer peaks; the brake accumulator holds the parking brake.',
      'If green and yellow fail, blue still powers the elevators, ailerons, rudder and slats; flaps and stabilizer are frozen, and the landing is flown at a higher speed.'
    ] },
  { id: 'eis', ata: '30', name: 'Ice and rain protection', col: 0xff70d0, comps: ['eisschutz'], ctx: ['zapfluft', 'triebwerk', 'pylone'],
    view: { dir: [-0.72, 0.5, 0.48], t: [19.5, -0.4, 8.5], span: 23 }, act: ['ai', 'eng'],
    kurz: 'Hot bleed air keeps the leading edges of slats 3 to 5 and the engine intake lips free of ice (anti-icing). Windshields, side windows, probes and drain masts are heated electrically. Wipers deal with rain.',
    ablauf: [
      'Wing (WING): bleed air flows through perforated piccolo tubes into the leading edges of the three outer slats and leaves at the bottom. On the ground only a 30 s test runs.',
      'Engines (ENG 1, ENG 2): each engine heats its intake lip with its own high-pressure bleed air, independent of the rest of the bleed system. Idle speed and fuel burn rise slightly.',
      'Windshields are heated against ice and fogging, side windows only against fogging; two controllers (WHC) hold the temperature.',
      'Pitot probes, static ports, angle-of-attack sensors and temperature probes are heated by three probe heat computers (PHC) as soon as an engine runs; on the ground the pitot probes only at low power.',
      'An ice indicator with a light between the windshields shows the crew when ice is building up.'
    ],
    cockpit: 'Overhead panel ANTI ICE with WING, ENG 1, ENG 2 and PROBE/WINDOW HEAT; wiper switch on each side (SLOW, FAST). ECAM memos WING A.ICE and ENG A.ICE.',
    pruef: [
      'Icing conditions: OAT on the ground or TAT in flight at or below 10 °C with visible moisture (clouds, fog with visibility below 1,600 m, rain, snow, slush).',
      'Anti-icing prevents ice from forming (heated continuously), de-icing removes ice that has formed (cyclic, for example with rubber boots).',
      'Clear ice: large supercooled drops near 0 °C, smooth and heavy. Rime ice: small drops at lower temperatures, rough and brittle.',
      'Ice on the wing lowers CLmax and the critical angle of attack and increases drag: the stall can come before the stall warning.',
      'Ground de-icing: type I (hot, thin, short holdover time), types II and IV (thickened, longer). The holdover time starts with the last application.'
    ] },
  { id: 'anzeigen', ata: '31', name: 'Displays, warnings, flight recorders', col: 0xffb224, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_park', 'ph_to', 'ph_cruise'],
    kurz: 'Six identical screens: one PFD and one ND per pilot, in the middle the ECAM with the E/WD (engines, warnings, memos) and the SD (system pages). Three Display Management Computers (DMC) generate the images; two Flight Warning Computers (FWC) and two System Data Acquisition Concentrators (SDAC) monitor the systems.',
    ablauf: [
      'The SDACs collect system data, the FWCs evaluate it and generate warnings, memos and the checklists on the E/WD.',
      'The SD automatically shows the system page that fits the flight phase or the failure, for example DOOR on the ground or HYD.',
      'Warning levels: level 3 red with MASTER WARN and continuous chime, level 2 amber with MASTER CAUT and single chime, level 1 amber without sound.',
      'During take-off (T.O INHIBIT) and landing (LDG INHIBIT), less important warnings are held back.',
      'The flight data recorder (FDR) stores hundreds of parameters, the cockpit voice recorder (CVR) conversations and sounds in the cockpit. Both sit in the tail and carry underwater locator beacons.'
    ],
    cockpit: 'Glass cockpit with six screens, ECAM control panel on the pedestal (page keys, CLR, RCL, STS, EMER CANC), MASTER WARN and MASTER CAUT on the glareshield, ISIS standby instrument.',
    pruef: [
      'ECAM (Airbus) shows the failure and the remedy together; EICAS (Boeing) shows messages, the checklist is separate.',
      'Colours: red act immediately, amber take note, green normal, blue action or armed, magenta targets and special notes, white titles.',
      'FDR at least 25 h; CVR 25 h on new large aircraft, formerly 2 h; underwater locator beacons now at least 90 days.',
      'Flight recorders are orange and protected against impact, fire and water pressure.'
    ] },
  { id: 'fahrwerk', ata: '32', name: 'Landing gear and brakes', col: 0xd9dee4, comps: ['hauptfahrwerk', 'bugfahrwerk'], ctx: ['hyd_g', 'hyd_y'],
    view: { dir: [-0.62, -0.12, 0.78], t: [14.5, -2.55, 0], span: 27 }, act: ['gear'],
    kurz: 'Twin-wheel nose gear and two main gears with two wheels each that retract sideways into the fuselage. Retraction and extension are hydraulic through the green system, controlled by two landing gear control interface units (LGCIU). Carbon disc brakes with anti-skid and autobrake.',
    ablauf: [
      'Gear lever up: doors open, the gear retracts, the doors close. This works only in the air, when the shock struts are extended.',
      'Free fall extension: the crank in the cockpit (three turns) unlocks the doors and the gear, which extends by gravity and air loads.',
      'Normal brakes through green with anti-skid and autobrake (BSCU computer); alternate brakes through yellow with an accumulator that also holds the parking brake.',
      'Autobrake LO and MED for landing, MAX for a rejected take-off; the ground spoilers extend at idle and on ground contact.',
      'Nose wheel steering through yellow: up to ±75° with the tiller, ±6° with the pedals.'
    ],
    cockpit: 'Gear lever with three green indications, autobrake buttons LO, MED and MAX, brake pressure indicator, tiller, parking brake on the pedestal. ECAM page WHEEL.',
    pruef: [
      'Limit speeds: VLO extension 250 kt, VLO retraction 220 kt, VLE 280 kt or M 0.67.',
      'Aquaplaning: Vp ≈ 9 · √(tyre pressure in psi) kt with a spinning wheel, ≈ 7.7 · √p when touching down with a non-rotating wheel.',
      'Shock strut: oleo-pneumatic, the gas cushion springs, the oil damps.',
      'The anti-skid system compares wheel speed with the reference speed and releases the brake before the wheel locks.',
      'Fusible plugs in the wheel rims let the air out after heavy braking before a hot tyre bursts.'
    ] },
  { id: 'licht', ata: '33', name: 'Lighting', col: 0xff5a5a, comps: ['licht'], ctx: [], view: 'home', act: ['light'],
    kurz: 'Navigation lights show the direction of flight, strobe lights and the red beacon make the aircraft visible. Landing, taxi and runway turn-off lights light the way, logo and wing lights make the tail and the wing leading edge visible.',
    ablauf: [
      'Beacon: on before an engine starts or the aircraft moves; off after shutdown.',
      'Navigation lights: on as long as the aircraft is in operation.',
      'Strobes: from entering the runway until vacating it after landing.',
      'Landing lights: take-off and landing, usually below 10,000 ft.',
      'Wing lights: checking the wing leading edge for ice at night.'
    ],
    cockpit: 'Overhead panel EXT LT with STROBE, BEACON, WING, NAV & LOGO, RWY TURN OFF, LAND and NOSE (TAXI, T.O).',
    pruef: [
      'Navigation lights: red left, green right (110° each), white aft (140°).',
      'If you see red and green at the same time, the other aircraft is flying straight towards you; white only means you see it from behind.',
      'Anti-collision lights (red beacon, white strobe) are required at night.'
    ] },
  { id: 'navigation', ata: '34', name: 'Air data and navigation', col: 0x58d68d, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.5, 0.12, 0.86], t: [4.4, -0.35, 0], span: 11 }, act: ['radar'],
    kurz: 'Three air data and inertial reference systems (ADIRS) provide airspeed, altitude, angle of attack, attitude and position. On top come VOR, DME, ILS and GPS (two multi-mode receivers), radio altimeters, weather radar, transponder, collision avoidance (TCAS) and ground proximity warning (EGPWS).',
    ablauf: [
      'Three pitot probes and six static ports provide total and static pressure, pressure transducers turn them into signals. Three angle-of-attack sensors and two temperature probes complete them.',
      'Each ADIRU combines an air data computer (ADR) and an inertial platform (IR) with laser gyros and accelerometers. On the ground it aligns in about 10 min.',
      'The FMGCs blend inertial, GPS and radio position into the best position and compute its accuracy for RNP procedures.',
      'The ISIS standby instrument has its own sensors and shows attitude, airspeed and altitude even if all screens fail.'
    ],
    cockpit: 'Overhead panel ADIRS (NAV, ATT, OFF), AIR DATA and ATT HDG switching, EFIS control panels on the glareshield, transponder and weather radar control panel on the pedestal.',
    pruef: [
      'Pitot probe blocked, drain open: airspeed drops to zero. Pitot probe and drain blocked: the airspeed indicator acts like an altimeter and over-reads in the climb.',
      'Static port blocked: the altimeter freezes, the VSI shows zero, airspeed under-reads in the climb and over-reads in the descent.',
      'IAS → CAS (position and instrument error) → EAS (compressibility) → TAS (density). At high altitude TAS is much greater than CAS.',
      'ILS: localizer 108.10–111.95 MHz (odd tenths), glide path 329–335 MHz, usually 3°.',
      'TCAS II: traffic advisory (TA) about 40 s, resolution advisory (RA) about 25 s before closest approach. Always follow an RA, even against an ATC instruction.'
    ] },
  { id: 'sauerstoff', ata: '35', name: 'Oxygen', col: 0x9be86f, comps: ['sauerstoff'], ctx: ['kabine'], cut: 'oben', view: { dir: [-0.15, 0.95, 0.27], t: [12, 0, 0], span: 22 }, flow: ['oxy'], act: [],
    kurz: 'In an emergency the pilots breathe from quick-donning masks supplied by a high-pressure bottle in the avionics bay. For the passengers, chemical oxygen generators sit above each seat row in the service units.',
    ablauf: [
      'Cockpit: the bottle (approx. 1,850 psi) supplies the quick-donning masks through a pressure regulator.',
      'The quick-donning mask can be put on with one hand in under 5 s; selector N (diluted), 100 % and EMERGENCY (overpressure against smoke).',
      'Cabin: above about 14,000 ft cabin altitude the service unit doors open and the masks drop. Only pulling the mask fires the generator; it supplies about 15 min of oxygen and gets hot.',
      'The crew can also release the masks by hand with MASK MAN ON.',
      'Portable bottles and smoke hoods for the cabin crew.'
    ],
    cockpit: 'Overhead panel OXYGEN with CREW SUPPLY, MASK MAN ON and PASSENGER SYS ON; bottle pressure on the ECAM page DOOR/OXY.',
    pruef: [
      'EASA (CAT.IDE.A.235, simplified): the crew needs oxygen all the time above 13,000 ft cabin altitude, and between 10,000 and 13,000 ft after the first 30 min.',
      'Passengers: above 15,000 ft all, between 14,000 and 15,000 ft 30 %, between 10,000 and 14,000 ft 10 % after 30 min.',
      'Aircraft flying above FL 250: quick-donning masks for the pilots and at least 10 min of supply for all passengers.',
      'Hypoxia: hypoxic (altitude), anaemic (too little haemoglobin, for example from carbon monoxide), stagnant (circulation), histotoxic (poisons, alcohol).',
      'Chemical generators (sodium chlorate) cannot be switched off and get very hot.'
    ] },
  { id: 'pneumatik', ata: '36', name: 'Pneumatics (bleed air)', col: 0xff6a3d, comps: ['zapfluft'], ctx: ['triebwerk', 'pylone', 'apu', 'klima'],
    view: { dir: [-0.45, 0.62, 0.64], t: [19.5, -0.8, 2.2], span: 30 }, act: ['apu', 'eng'],
    kurz: 'Hot compressed air is taken from the high-pressure compressor of both engines, cooled, pressure-limited and distributed to the air conditioning, wing anti-ice, engine starters and reservoirs. On the ground the APU or a ground cart supplies the air.',
    ablauf: [
      'At high rpm the air comes from an intermediate compressor stage; at idle the HP valve opens and takes it from the last stage.',
      'The bleed valve limits the pressure, the precooler in the pylon cools it with fan air to about 200 °C.',
      'Two bleed monitoring computers (BMC) monitor pressure, temperature and leaks; leak detection loops along the ducts trigger the isolation.',
      'When APU bleed is open, the engine valves close and the crossbleed valve opens.',
      'Users: air conditioning and pressurisation, wing anti-ice, engine air starters, pressure in the hydraulic and water reservoirs.'
    ],
    cockpit: 'Overhead panel AIR COND with ENG 1 BLEED, ENG 2 BLEED, APU BLEED and X BLEED (SHUT, AUTO, OPEN). ECAM page BLEED.',
    pruef: [
      'APU bleed: for engine start up to approx. 20,000 ft, for air conditioning up to approx. 22,500 ft.',
      'Bleed air costs thrust and fuel; when take-off performance is tight, the take-off is made with the packs off.',
      'A leak blows hot air onto structure and cables, so it is isolated automatically.',
      'The Boeing 787 needs no bleed air and produces cabin air with electric compressors.'
    ] },
  { id: 'wasser', ata: '38', name: 'Water and waste', col: 0x6fb6ff, comps: ['wasser'], ctx: ['kabine'], view: { dir: [-0.45, 0.4, 0.8], t: [30, -0.6, 0], span: 22 }, flow: ['water'], act: [],
    kurz: 'A potable water tank in the aft lower fuselage supplies the galleys and wash basins. The toilets work with vacuum and empty into a waste tank next to it.',
    ablauf: [
      'The potable water tank is pressurised with air (bleed air or compressor); that is how the water flows to galleys and wash basins.',
      'Grey water from the wash basins goes overboard through heated drain masts.',
      'The vacuum toilets suck into the waste tank; below approx. 16,000 ft a blower makes the vacuum, above that the difference between cabin and outside air is enough.',
      'On the ground potable water is refilled and waste is pumped out through service panels.'
    ],
    cockpit: 'Quantities on the flight attendant panel (FAP) in the cabin; in the cockpit only fault messages.',
    pruef: [
      'Drain masts are heated so no ice forms that could break off and cause damage.',
      'Grey water goes overboard, toilet waste stays in the tank.'
    ] },
  { id: 'apu', ata: '49', name: 'Auxiliary power unit (APU)', col: 0xc9b58a, comps: ['apu'], ctx: ['zapfluft', 'elektrik'], view: { dir: [0.72, 0.28, 0.64], t: [41.4, 0.55, 0], span: 10 }, act: ['apu'],
    kurz: 'A small gas turbine in the tail cone supplies electricity through its own generator and bleed air for air conditioning and engine start, on the ground and in an emergency. A firewall separates it from the fuselage.',
    ablauf: [
      'APU MASTER SW opens the inlet flap under the tail, START turns the turbine with an electric starter powered by the batteries.',
      'At about 95 % rpm ECAM shows APU AVAIL: generator and bleed air can be used.',
      'The APU control (ECB) regulates speed and exhaust temperature and shuts down if limits are exceeded.',
      'Shutdown: bleed off first, after bleed use a cooling run, then the inlet flap closes.'
    ],
    cockpit: 'Overhead panel APU with MASTER SW and START, APU FIRE, APU GEN and APU BLEED. ECAM page APU with speed, exhaust temperature and flap position.',
    pruef: [
      'Start on batteries up to approx. 25,000 ft, operation up to approx. 39,000 ft; bleed air for engine start up to approx. 20,000 ft, for air conditioning up to approx. 22,500 ft.',
      'In flight the APU is a backup power source; for ETOPS it must start reliably in flight.',
      'Many airports, Zurich among them, limit APU running time on the stand; power and conditioned air then come from the gate.'
    ] },
  { id: 'tueren', ata: '52', name: 'Doors and emergency exits', col: 0xf2c14e, comps: ['tueren', 'fracht'], ctx: ['kabine'], view: 'side', act: ['door'],
    kurz: 'Four passenger and service doors on each side, plus two large cargo doors low on the right and a door to the aft bulk hold. All fuselage doors are plug doors: cabin pressure presses them into the frame. Cabin versions with overwing exits instead of door 2 also exist.',
    ablauf: [
      'To open, the door lifts, comes free of its stops, swings outwards and folds forward parallel to the fuselage.',
      'Before the flight the slides are armed (ARMED): if the door is opened then, the slide inflates within a few seconds; a pressure cylinder helps to open the door.',
      'The cargo doors open upwards, driven by the yellow hydraulics, on the ground through the electric or hand pump.',
      'The cockpit door is bullet- and intrusion-proof and locked electrically; from outside it opens only after the pilots release it.'
    ],
    cockpit: 'ECAM page DOOR/OXY with every door, slide and hatch; warning with a door open; cockpit door control panel on the pedestal.',
    pruef: [
      'Plug door: larger than its opening, cannot be opened under pressure.',
      'Evacuation within 90 s using half of the exits (CS 25.803).',
      'Depending on equipment, the slides also serve as rafts in a ditching (slide-raft).',
      'Before opening on the ground the cabin must be depressurised, otherwise a door can fly open violently.'
    ] },
  { id: 'triebwerke', ata: '70–80', name: 'CFM LEAP-1A engines', col: 0x9fb4c8, comps: ['triebwerk', 'gondel', 'anbau', 'pylone'], ctx: [], view: 'eng', act: ['eng', 'rev'],
    kurz: 'Two twin-spool turbofans with a bypass ratio of about 11 : 1; most of the thrust comes from the fan. The engine control (FADEC) handles everything from start to shutdown, and the thrust reverser turns only the bypass flow forwards.',
    ablauf: [
      'Low-pressure spool (N1): fan and three-stage booster, driven by the seven-stage low-pressure turbine.',
      'High-pressure spool (N2): ten-stage compressor, driven by the two-stage high-pressure turbine. The combustor (TAPS) burns lean with low nitrogen oxides.',
      'Start: ENG MODE to IGN/START, ENG MASTER ON. The FADEC opens the start valve, bleed air turns the air starter, and with enough N2 ignition and fuel follow. In a hot or hung start the FADEC aborts by itself.',
      'Thrust is controlled by N1: the thrust levers sit in a detent (TOGA, FLX/MCT, CL, IDLE), and the FADEC computes the target from it.',
      'Thrust reverser: translating sleeves move aft, blocker doors close the bypass duct, cascades turn the air forwards; green hydraulics for engine 1, yellow for engine 2.'
    ],
    cockpit: 'ENG MASTER 1 and 2 and ENG MODE on the pedestal, thrust levers with reverser levers, indications N1, EGT, N2 and fuel flow on the E/WD, ECAM page ENG.',
    pruef: [
      'Thrust ≈ air mass flow × increase in velocity: a large fan accelerates a lot of air a little, which is quieter and more economical.',
      'Compressor stall and surge: flow breakdown at the compressor blades; prevented by variable stator vanes (VSV) and bleed valves.',
      'Hot start: EGT above the limit. Hung start: rpm stays below idle. Wet start: no ignition.',
      'Flex take-off: reduced take-off thrust with an assumed temperature, saves the engine.',
      'With altitude, air density and mass flow drop and so does thrust; likewise above the flat rating temperature.'
    ] },
  { id: 'struktur', ata: '51–57', name: 'Fuselage, wing and tail', col: 0x8fa3b5, comps: ['struktur', 'fluegelstruktur'], ctx: ['hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'], view: 'home', act: [],
    kurz: 'Semi-monocoque construction: frames, stringers and a load-carrying outer skin of aluminium alloys form the fuselage. The wing box of front and rear spars, ribs and stiffened skins is also the fuel tank. The horizontal and vertical tail, fairings and many control surfaces are made of carbon fibre composite.',
    ablauf: [
      'Lift bends the wing upwards; the spar caps and the skin carry the bending, the closed box carries the torsion.',
      'Cabin pressure stretches the fuselage skin; the hoop stress is twice as large as the longitudinal stress.',
      'The forward and aft pressure bulkheads close off the pressure cabin, the aft one as a curved dome.',
      'Fuel in the wing counteracts the bending from lift; that is why the centre tank is emptied first.'
    ],
    cockpit: 'Limits in the manual: maximum masses (MTOM, MLM, MZFM), load factors, differential pressure.',
    pruef: [
      'Limit load must not cause permanent deformation; ultimate load = 1.5 × limit load, at least 3 s without failure.',
      'Safe-life: the part is replaced after a fixed life. Fail-safe: other parts take over. Damage tolerance: cracks grow slowly and are found during inspections.',
      'Load factors for transport aircraft (CS-25): +2.5 g to −1 g, with flaps +2 g to 0 g.',
      'Fatigue from pressure cycles is especially high on short-haul flights: flight cycles are counted, not just hours.'
    ] }
];
