/* ====================== SYSTEMFÜHRER NACH ATA-KAPITELN ======================
   Je System: gezeigte Bauteile (comps, deckend), Umfeld (ctx, deckend), Kamera (view), Kurztext, Ablauf, Cockpit, Prüfungswissen
   für die EASA-ATPL-Theorie (021, 022, 040, 050, 062, 081) und Vorführ-Schaltflächen (act). Werte gelten für den CRJ900, gerundet;
   Ausstattung und Zahlen unterscheiden sich je nach Baujahr und Betreiber. Quellen: siehe README. */
const SYSDOC = [
  { id: 'klima', ata: '21', name: 'Air conditioning and pressurisation', col: 0x57e3c4, comps: ['klima', 'zapfluft'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [0.35, 0.42, 0.84], t: [28.6, 0.1, 0], span: 9.5 }, act: ['apu', 'eng'],
    kurz: 'Two packs behind the aft pressure bulkhead turn hot bleed air into cool cabin air. Pressure builds up because air keeps flowing in while the outflow valve lets it out only in a throttled way. The valve sits in the aft pressure bulkhead.',
    ablauf: [
      'Bleed air from the engines or the APU reaches the packs directly in the aft equipment bay.',
      'In the pack a heat exchanger cools the air with ram air, a compressor raises its pressure and temperature, a second heat exchanger cools it again, and in the turbine it expands and becomes very cold (air cycle machine).',
      'Warm bleed air is mixed in until the selected temperature is reached. The left pack mainly supplies the flight deck, the right one the cabin; if one pack fails, the other serves both.',
      'Ducts along the ceiling bring the air to the cabin, a separate duct under the floor to the flight deck.',
      'One of two automatic controllers sets the outflow valve. The crew only enters the landing elevation; the other controller takes over after a failure, and there is a manual mode.'
    ],
    cockpit: 'Overhead panel: PACK switches, temperature selectors for cockpit and cabin, RAM AIR; CABIN PRESS panel with PRESS CONTROL, manual altitude and rate, EMER DEPRESS. Cabin altitude, rate and differential pressure are on the EICAS status page.',
    pruef: [
      'CABIN ALT caution above 8,500 ft and warning above 10,000 ft cabin altitude; passenger masks at about 14,000 ft; DIFF PRESS warning above 8.6 psi.',
      'Safety valves open at a maximum pressure differential; they also let air in when the pressure outside is higher (negative differential, limit −0.5 psi).',
      'Time of useful consciousness (TUC): FL 250 approx. 3–5 min, FL 300 approx. 1–2 min, FL 350 approx. 30–60 s, FL 400 approx. 15–20 s; shorter in a rapid decompression.',
      'Rapid decompression: bang, fog, cold, ear pain. Oxygen masks on first, then emergency descent.',
      'If inflow and outflow are equal, the cabin altitude stays constant. Opening the outflow valve makes the cabin climb.'
    ] },
  { id: 'autoflug', ata: '22', name: 'Autopilot and flight director', col: 0x3fd6ff, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_cruise', 'ph_ldg', 'ph_park'],
    kurz: 'One autopilot with two flight control computers (Collins Pro Line 4). It flies attitude, heading, altitude, speed by pitch, the FMS route and ILS approaches. Most CRJ900 have no autothrottle: the pilots set the thrust by hand, even when the autopilot is flying.',
    ablauf: [
      'On the flight control panel on the glareshield the crew selects heading, altitude, vertical speed or navigation source.',
      'Both flight control computers calculate the commands; one of them is the active source for autopilot and flight director.',
      'The flight director shows the command as magenta bars on the primary flight display (PFD). The autopilot follows the same command.',
      'Servos move the control cables, so the control wheels move visibly.',
      'On an ILS the system captures the localizer first and then the glide slope. In the model: choose approach and look at the PFD from the pilot\'s seat.'
    ],
    cockpit: 'Flight control panel with FD, AP ENG, SPEED, APPR, HDG, NAV, 1/2 BANK, ALT, VS and AP DISC; disconnect button on each control wheel; TOGA buttons on the thrust levers; mode display at the top of the PFD.',
    pruef: [
      'The inner control loop stabilises attitude, the outer loop guides onto heading, altitude or beam.',
      'Fail-passive: a failure disconnects the autopilot without a large deviation. Fail-operational: the landing is completed automatically even after a failure.',
      'Without autothrottle the energy is the pilot\'s job: in ALT hold with too little thrust the autopilot keeps pulling until the stick shaker comes.',
      'Yaw dampers (two channels) work independently of the autopilot against Dutch roll.',
      'The stick shaker disconnects the autopilot automatically.'
    ] },
  { id: 'funk', ata: '23', name: 'Radio and communication', col: 0xc5e86c, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.32, 0.72, 0.62], t: [12.5, 0.2, 0], span: 25 }, act: [],
    kurz: 'Two VHF radios for voice, a third one often for data (ACARS), HF as an option. The blade antennas stand on top and below the fuselage. Added to this are the interphone, the cabin address system and the cockpit voice recorder.',
    ablauf: [
      'The pilots tune all radios on two radio tuning units on the pedestal or through the FMS control units.',
      'On the audio control panel each pilot selects which radio to hear and on which one to transmit.',
      'VHF reaches line of sight: the higher the aircraft, the farther.',
      'ACARS sends short data messages, for example load data and weather, automatically.',
      'The cockpit voice recorder sits at the tail, where it is most likely to survive an accident.'
    ],
    cockpit: 'Radio tuning units and audio panels on the pedestal; push-to-talk switch on each control wheel; EMER call to the cabin on the overhead panel.',
    pruef: [
      'VHF 118–137 MHz, channel spacing 8.33 kHz or 25 kHz; range approx. 1.23 · (√h₁ + √h₂) NM with h in ft.',
      'HF 2–30 MHz, sky wave; higher frequencies by day, lower at night.',
      'Transponder mode A (identity), C (altitude), S (selective, with data exchange). Codes 7500 hijack, 7600 radio failure, 7700 emergency.',
      'Emergency locator transmitter (ELT) on 121.5 and 406 MHz.'
    ] },
  { id: 'elektrik', ata: '24', name: 'Electrical power', col: 0xb48cff, comps: ['elektrik', 'adg'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.62, 0.22, -0.75], t: [9, -0.6, 0], span: 22 }, act: ['ext', 'apu', 'eng', 'rat'],
    kurz: 'Three equal generators of 40 kVA: one integrated drive generator (IDG) per engine and one on the APU. Four transformer rectifiers make direct current, two batteries bridge gaps. If all AC power is lost in flight, the air-driven generator (ADG) drops out of the right side of the nose.',
    ablauf: [
      'On the ground, electricity comes from the APU or from a ground power unit at the receptacle on the front right.',
      'After engine start the IDGs take over automatically. A hydromechanical drive keeps them at 12,000 rpm whatever the engine speed, so the frequency stays at 400 Hz.',
      'If a generator fails, the automatic bus priority connects its bus to another source: AC bus 1 first looks for IDG 1, then the APU, IDG 2 and external power.',
      'Four transformer rectifier units (TRU) supply 28 V DC. The main battery (17 Ah) and the APU battery (43 Ah) cover interruptions and start the APU.',
      'If all AC power is gone, the ADG deploys by itself and feeds with 15 kVA: the AC essential bus, hydraulic pump 3B, slats and flaps and one stabiliser trim channel. In the model: choose cruise under Controls, then press "Air-driven generator".'
    ],
    cockpit: 'Overhead panel ELECTRICAL POWER: IDG disconnect, GEN 1, APU GEN, GEN 2, AC power for the ground unit, BATTERY MASTER, DC SERVICE. ADG handle on the pedestal for manual deployment. The AC and DC electrical pages on EICAS show all buses.',
    pruef: [
      'AC 115/200 V, 400 Hz, three phases; the high frequency allows small, light transformers and motors.',
      'IDG = constant speed drive and generator in one unit. On overheating or low oil pressure it is disconnected; it can only be reconnected on the ground.',
      'A disconnected generator and a disconnected drive are different things: opening the generator breaker is reversible in flight.',
      'A ram air turbine loses power with speed: near the landing speed the ADG gives less and less.',
      'Nickel-cadmium batteries can go into thermal runaway: monitor the temperature.'
    ] },
  { id: 'kabine', ata: '25', name: 'Cabin and emergency equipment', col: 0xe8d3b0, comps: ['kabine', 'sauerstoff'], ctx: ['tueren'], cut: 'oben', view: 'top', act: [],
    kurz: 'Two seats left and two right of one aisle, up to 90 seats. The cabin is 2.55 m wide and 1.89 m high in the aisle. Large bags do not fit into the overhead bins of regional jets, so they are handed over at the aircraft and stowed in the baggage compartment.',
    ablauf: [
      'Boarding is through the front left door over the built-in airstair or a bridge.',
      'Exits: passenger door at the front left, service door at the front right and two overwing exits on each side.',
      'The passenger door sill is so low that no slide is needed: passengers walk down the stair.',
      'Over the wing, passengers climb out onto the wing and slide off over the trailing edge with the flaps extended.',
      'Emergency lights and floor path marking lead to the exits; they have their own batteries.'
    ],
    cockpit: 'Switches for NO SMOKING, SEAT BELTS and EMER LTS on the overhead panel; the DOORS page on EICAS shows every door.',
    pruef: [
      'Evacuation within 90 seconds using half of the exits (CS 25.803).',
      'One flight attendant per 50 passenger seats or part of it: 90 seats need two.',
      'The maximum number of seats follows from the exits, not from the cabin length.',
      'Protective breathing equipment (PBE) for the crew, halon fire extinguishers for cabin fires.'
    ] },
  { id: 'feuer', ata: '26', name: 'Fire protection', col: 0xff4f4f, comps: ['brandschutz'], ctx: ['triebwerk', 'pylone', 'apu', 'fracht'],
    view: { dir: [0.45, 0.42, 0.78], t: [27.2, 0.1, 0.4], span: 14 }, flow: ['fire'], act: [],
    kurz: 'Detection loops report fire or overheat at the engines, the APU and in the main gear bay. Two bottles serve either engine, the APU has its own. The baggage compartments have smoke detectors and an extinguishing system.',
    ablauf: [
      'Two detection loops per zone measure the temperature along their whole length. Both must report before the fire warning comes; this avoids false alarms.',
      'Warning: fire bell, MASTER WARNING, a red message on EICAS and the red ENG FIRE PUSH switch on the glareshield.',
      'The crew sets the thrust lever to idle and shut-off, then pushes ENG FIRE PUSH: fuel, hydraulic and bleed valves close, the generator goes off line and the bottles are armed.',
      'BOTTLE 1 discharges the first bottle. If the warning stays on, the second one follows.',
      'An APU fire on the ground shuts the APU down and discharges its bottle automatically.'
    ],
    cockpit: 'ENG FIRE PUSH and BOTTLE switches on the glareshield, APU FIRE PUSH, CARGO SMOKE PUSH; test panel for the detection loops on the overhead panel.',
    pruef: [
      'Fire classes: A solids, B liquids, C gases, D metals. Water only for class A, halon for A, B and C.',
      'Detection loops: with a eutectic salt the resistance drops with heat, with gas the pressure rises. Smoke detectors are optical or ionising.',
      'Cargo compartment class C: smoke detector, extinguisher that the crew can use from the cockpit, and control of the ventilation.',
      'Brake fire: the fire brigade approaches from the front or rear, not from the side, because rims can burst.'
    ] },
  { id: 'steuerung', ata: '27', name: 'Flight controls', col: 0x4d7dff, comps: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hoehenleitwerk'], ctx: [],
    view: { dir: [0.42, 0.62, 0.66], t: [22, 0.2, 0], span: 31 }, act: ['ctl', 'flaps'],
    kurz: 'Control wheels, columns and pedals move hydraulic power control units (PCU) through cables. Spoilers, slats, flaps and stabiliser trim are controlled electrically. There is no mechanical backup without hydraulics, but every primary control surface is supplied by several of the three systems.',
    ablauf: [
      'Roll: each aileron has two PCUs, the left one from systems 1 and 3, the right one from systems 2 and 3. The multifunction spoilers help, signalled by wire.',
      'Pitch: each elevator has three PCUs, one per system. A feel unit gives the column an artificial force.',
      'Yaw: three PCUs on the rudder. A limiter reduces the travel from 33° at low speed to 4° at high speed.',
      'Trim: a jackscrew with two electric motors tilts the whole stabiliser between +2° and −13°. A clacker sounds when it runs longer than 3 seconds. The captain\'s switch has priority.',
      'High lift: slats and flaps have electric drives with two motors each. With one motor they move at half speed.',
      'After landing all spoilers extend when both main gears carry weight; that puts the load on the wheels.'
    ],
    cockpit: 'Control wheels with split trim switches and STAB TRIM disconnect; ROLL DISC and PITCH DISC handles; SLATS/FLAPS lever 0, 1, 8, 20, 30, 45; FLIGHT SPOILER lever; STAB TRIM CH 1 and CH 2 switches. The F/CTL page on EICAS shows every surface.',
    pruef: [
      'Irreversible controls: air loads do not reach the column, so artificial feel is necessary, and flutter dampers hold the surface if pressure is lost.',
      'Jammed elevator or aileron: disconnect the two sides and fly with the free one.',
      'Runaway stabiliser: hold the column, press the disconnect button on the wheel, switch both trim channels off.',
      'Large rudder deflection at high speed can overload the fin: that is why there is a rudder limiter.',
      'Aileron reversal at high speed: the wing twists; spoilers do not have this problem.'
    ] },
  { id: 'kraftstoff', ata: '28', name: 'Fuel system', col: 0xff9c33, comps: ['kraftstoff'], ctx: ['triebwerk', 'pylone', 'apu'], view: 'top', act: ['eng', 'apu'],
    kurz: 'About 8,890 kg in two wing tanks and a centre tank. Ejector pumps without moving parts feed the engines, electric boost pumps are the backup. The feed lines run through the fuselage to the tail.',
    ablauf: [
      'Refuelling is through a single point at the right wing root; valves stop each tank at the selected quantity.',
      'Scavenge ejectors collect fuel from the wing and keep the collector tank at each wing root full, even in a sideslip or climb.',
      'From the collector tank the main ejector feeds the engine. It works with fuel under pressure from the engine-driven pump.',
      'For the engine start, and when the feed pressure drops, the two electric boost pumps run automatically.',
      'Transfer ejectors move the centre tank fuel into the wing tanks as soon as there is room.',
      'If the wings become unequal, the crossflow pump moves fuel to the lighter side, automatically or by hand. A gravity crossflow valve is the backup.'
    ],
    cockpit: 'FUEL panel: L and R BOOST PUMP, XFLOW AUTO OVERRIDE, L and R XFLOW, GRAVITY XFLOW. Quantities on EICAS, the FUEL page shows pumps and valves.',
    pruef: [
      'Ejector (jet pump, Venturi principle): a fast motive flow draws fuel along. No moving parts, no heat source in the tank.',
      'Fuel in the wing relieves the wing root in flight. That matters more here, because no engines hang under the wing.',
      'Jet A-1: freezing point at most −47 °C, density about 0.8 kg/l.',
      'After a leak do not open the crossflow: the good side would drain through the leak.',
      'Tank vents keep the pressure balanced and are used to protect the structure during refuelling.'
    ] },
  { id: 'hydraulik', ata: '29', name: 'Hydraulics', col: 0x3fbf5f, comps: ['hyd_g', 'hyd_b', 'hyd_y'], ctx: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'],
    view: 'top', act: ['eng', 'eng1', 'yelec', 'rat'],
    kurz: 'Three separate systems at 3,000 psi, each with two pumps. Systems 1 and 2 have an engine-driven pump and an electric backup, system 3 has two electric pumps. In the model system 1 is green, 2 is blue and 3 is yellow.',
    ablauf: [
      'Pump 1A sits on the left engine, pump 2A on the right one. "Engine 1 only" shows that system 2 then has no main pump.',
      'The electric pumps 1B, 2B and 3B are normally on AUTO. They run as soon as the flaps leave 0 and electricity is available: so there is double pressure for take-off and landing.',
      'Pump 3A runs continuously and supplies landing gear, nose wheel steering and the inboard brakes.',
      'Pumps 1B and 2B are fed from the generator of the opposite side. So the loss of one engine does not take both pumps of one system.',
      'If all generators fail, the air-driven generator feeds pump 3B. System 3 then still moves both ailerons, both elevators and the rudder.'
    ],
    cockpit: 'HYDRAULIC panel on the overhead with switches 1B, 2B, 3A, 3B (OFF, AUTO, ON). The HYD page on EICAS shows pumps, pressures, temperatures, brake pressure and fluid quantities.',
    pruef: [
      'Pressure p = F / A: small pistons with high pressure produce large forces. The fluid is practically incompressible.',
      'Three independent systems and no fluid exchange: one leak can empty only one system.',
      'Constant-pressure, variable-delivery pumps (axial piston with swash plate) are standard.',
      'An accumulator smooths pressure peaks and holds pressure for the parking brake.',
      'Hydraulic fluid of the phosphate ester type (Skydrol) is fire-resistant, but irritates the skin and damages paint.'
    ] },
  { id: 'eis', ata: '30', name: 'Ice and rain protection', col: 0xff70d0, comps: ['eisschutz'], ctx: ['zapfluft', 'triebwerk', 'pylone'],
    view: { dir: [-0.72, 0.5, 0.48], t: [17.5, -0.5, 5.0], span: 17 }, act: ['ai', 'eng'],
    kurz: 'Hot bleed air heats the slats and the engine inlet lips, electricity the windows and probes. The horizontal tail is not heated. Two ice detectors warn the crew.',
    ablauf: [
      'The wing anti-ice valves regulate the temperature of the leading edge. The hot air flows through perforated piccolo tubes and leaves through slots.',
      'The cowl anti-ice valves lead bleed air into the inlet lips of the engines.',
      'An ICE message comes from two ice detectors at the nose: amber when the protection is off, green when it is on.',
      'Leak detection loops along the ducts report escaping hot air before it damages the structure.',
      'In the model: select "Anti-ice on". Without a running engine there is no hot air.'
    ],
    cockpit: 'ANTI-ICE panel on the overhead: WING, L and R COWL, LH and RH WSHLD, PROBES. The A/ICE page on EICAS shows temperatures and valves.',
    pruef: [
      'Icing conditions: TAT +10 °C or below with visible moisture (clouds, fog with visibility below 1,500 m, rain, snow); on the ground also on a wet or snowy runway.',
      'Even frost as rough as sandpaper can reduce CLmax strongly and increase drag. Clean aircraft concept: no take-off with ice, snow or frost on the wing.',
      'Several take-off accidents of the smaller sister types without slats (CRJ200, Challenger) were caused by contaminated leading edges.',
      'Anti-icing prevents ice, de-icing removes it. Hot bleed air costs thrust.',
      'Clear ice (large droplets, 0 to −10 °C) is the most dangerous; rime ice (small droplets, colder) forms at the front.'
    ] },
  { id: 'anzeigen', ata: '31', name: 'Displays, warnings, recorders', col: 0xffb224, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_park', 'ph_to', 'ph_cruise'],
    kurz: 'Six screens show everything: two primary flight displays (PFD), two multifunction displays (MFD) and two EICAS displays in the middle. EICAS stands for engine indication and crew alerting system. A standby instrument works independently of them.',
    ablauf: [
      'PFD: attitude in the middle, speed tape on the left, altitude tape and vertical speed on the right, autopilot modes at the top, compass below.',
      'MFD: route from the FMS, weather radar, traffic (TCAS), terrain, or checklists.',
      'EICAS 1: N1, ITT, N2, fuel flow, oil, the messages, gear and flap position and fuel quantity.',
      'EICAS 2: status page or system diagrams that the crew selects on the EICAS control panel. In the model it shows the hydraulic systems live.',
      'If a screen fails, its contents can be switched to another one with the reversion switches.'
    ],
    cockpit: 'Six screens, integrated standby instrument, MASTER WARNING and MASTER CAUTION lights, EICAS control panel on the pedestal, reversionary panels at the side.',
    pruef: [
      'Message colours: red = warning, act immediately; amber = caution, soon; cyan = advisory; white = status.',
      'The dark cockpit principle: in normal operation no light is on in the overhead panel.',
      'ITT = interturbine temperature: measured between the high-pressure and low-pressure turbine, because the turbine inlet itself is too hot for probes.',
      'Flight data recorder: at least 25 hours; cockpit voice recorder: 2 hours, on newer aircraft 25 hours.',
      'Altitude tape: 1013 hPa (STD) above the transition altitude.'
    ] },
  { id: 'fahrwerk', ata: '32', name: 'Landing gear and brakes', col: 0xd9dee4, comps: ['hauptfahrwerk', 'bugfahrwerk'], ctx: ['hyd_g', 'hyd_b', 'hyd_y'],
    view: { dir: [-0.62, -0.10, 0.78], t: [11.5, -1.9, 0], span: 21 }, act: ['gear'],
    kurz: 'Tricycle gear with two wheels per leg. Because the engines sit at the tail, the legs can be short. System 3 moves the gear and the nose wheel steering, the main wheels retract inwards into the belly without doors of their own.',
    ablauf: [
      'UP: system 3 unlocks and retracts the legs. The main legs swing inwards, the nose leg forwards.',
      'The spinning wheels are braked during retraction. The nose doors close; brush seals close the gap around the main wheels.',
      'DOWN: the uplocks open, the legs extend and lock. Proximity sensors report the position to EICAS.',
      'Emergency: the LANDING GEAR MANUAL RELEASE handle opens the uplocks. The gear falls by gravity; system 2 pushes the main legs into the lock, and the airflow helps the nose leg.',
      'Braking: system 3 feeds the inboard, system 2 the outboard brakes. Anti-skid releases each wheel that is about to lock.'
    ],
    cockpit: 'Landing gear lever and ANTI-SKID switch on the centre panel; tiller at the left of the captain; MANUAL RELEASE handle on the pedestal; gear position and brake temperatures on EICAS.',
    pruef: [
      'VLO = maximum speed for operating the gear (extend 220 kt, retract 200 kt), VLE = with gear extended (220 kt).',
      'Anti-skid compares the wheel speeds and reduces the pressure on a wheel that slows down too fast.',
      'Aquaplaning speed on a spinning tyre ≈ 9 · √p (kt, p in psi); on a wheel that does not turn yet ≈ 7.7 · √p.',
      'The shock strut contains oil and nitrogen: the gas is the spring, the oil through an orifice is the damper.',
      'Fusible plugs in the wheels let the air out before an overheated tyre bursts.',
      'The aircraft stands with its nose 1.6° low. This shows in the model as well.'
    ] },
  { id: 'licht', ata: '33', name: 'Lighting', col: 0xff5a5a, comps: ['licht'], ctx: [], view: 'home', act: ['light'],
    kurz: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobes and red beacons make the aircraft visible. Landing and taxi lights shine forward from the wing roots and the nose gear.',
    ablauf: [
      'BEACON on: engines are running or are about to start. Ground staff keep away.',
      'NAV lights are on whenever the aircraft is powered in the dark.',
      'STROBE lights are switched on when entering the runway.',
      'LANDING lights are normally on below 10,000 ft, also by day, against bird strikes and for visibility.',
      'With the wing inspection lights the crew checks the leading edge for ice at night.'
    ],
    cockpit: 'EXTERNAL LTS and LANDING LTS panels at the bottom of the overhead panel; integral lighting and dome light.',
    pruef: [
      'Navigation lights: red left and green right visible from ahead to 110° to each side, white over 140° to the rear.',
      'If you see green and red at the same height, an aircraft is coming towards you.',
      'If you see only white, you follow it. If you see red on the right-hand side, the other one has the right of way.',
      'Strobes can dazzle in cloud: switch them off if necessary.'
    ] },
  { id: 'navigation', ata: '34', name: 'Air data and navigation', col: 0x58d68d, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.5, 0.12, 0.86], t: [2.4, -0.3, 0], span: 8 }, act: ['radar'],
    kurz: 'Pitot-static probes and temperature probe feed two air data computers. Attitude and heading come from two reference systems, the position from GPS and the two flight management systems (FMS). Weather radar, TCAS and EGPWS warn of thunderstorms, traffic and terrain.',
    ablauf: [
      'The probes measure total pressure and static pressure. The air data computers calculate speed, altitude, Mach number and vertical speed.',
      'Two angle-of-attack vanes on the nose feed the stall protection computer.',
      'The FMS combines GPS, DME and VOR into one position and guides along the route; the crew enters it on two control units on the pedestal.',
      'The weather radar sends pulses in the X band; rain reflects them. In the model: switch the radar on and watch the antenna.',
      'TCAS asks the transponders of other aircraft and commands climb or descend if a collision threatens. EGPWS compares the position with a terrain database.'
    ],
    cockpit: 'FMS control units on the pedestal, navigation source selection next to the displays, weather radar panel, transponder and TCAS control through the radio tuning units.',
    pruef: [
      'Blocked static port: the altimeter stays, the airspeed reads too low in the climb and too high in the descent.',
      'Blocked pitot tube (drain closed as well): the airspeed indicator behaves like an altimeter, reads more in the climb.',
      'TCAS resolution advisory (RA): follow it at once, even against an ATC instruction.',
      'Radar: the antenna tilt decides what you see. A heavy storm can hide another one behind it (attenuation).',
      'Raw static pressure is wrong near the skin (position error); the computer corrects it.'
    ] },
  { id: 'sauerstoff', ata: '35', name: 'Oxygen', col: 0x9be86f, comps: ['sauerstoff'], ctx: ['kabine'], cut: 'oben', view: { dir: [-0.15, 0.95, 0.27], t: [11, 0, 0], span: 18 }, flow: ['oxy'], act: [],
    kurz: 'The pilots have quick-donning masks on a high-pressure cylinder. For the passengers, chemical oxygen generators sit above the seats; pulling on the mask starts them.',
    ablauf: [
      'The masks in the cabin drop automatically at about 14,000 ft cabin altitude or by switch.',
      'Pulling the mask fires the generator: sodium chlorate burns and gives off oxygen. It gets hot and cannot be stopped.',
      'The supply lasts for an emergency descent to about 10,000 ft.',
      'The cockpit masks can be put on with one hand within 5 seconds. They supply diluted oxygen, 100 % or overpressure against smoke.'
    ],
    cockpit: 'Mask boxes at the side of each pilot with N, 100 % and EMERGENCY; PASS OXY switch; crew oxygen pressure on the EICAS status page.',
    pruef: [
      'Above FL 250 quick-donning masks must be available for the pilots (within 5 seconds, with one hand).',
      'Oxygen under pressure and oil or grease: danger of explosion.',
      'Demand regulator: supplies only when breathing in. Continuous flow: simple, used for passengers.',
      'Hypoxia: loss of judgement comes before symptoms are noticed. Masks on first, then checklist.'
    ] },
  { id: 'pneumatik', ata: '36', name: 'Pneumatics (bleed air)', col: 0xff6a3d, comps: ['zapfluft'], ctx: ['triebwerk', 'pylone', 'apu', 'klima'],
    view: { dir: [-0.30, 0.66, 0.68], t: [22.5, -0.2, 0], span: 21 }, act: ['apu', 'eng'],
    kurz: 'Compressed air of about 45 psi from the engines or the APU supplies air conditioning, pressurisation, anti-ice and engine start. Because the engines sit at the tail, the manifold is short; only the wing anti-ice ducts run far forward.',
    ablauf: [
      'At normal thrust the 6th compressor stage supplies the air, at low thrust the 10th stage takes over through its valve.',
      'Regulating valves keep the manifold at about 45 psi.',
      'The isolation valve separates left and right. For engine start or after a failure it opens, so that one source feeds both sides.',
      'The APU supplies bleed air on the ground and up to 25,000 ft, for example for take-off with full engine thrust.',
      'Two leak detection loops run along every duct. If one reports, the crew closes the valve of that side.'
    ],
    cockpit: 'BLEED AIR panel on the overhead with BLEED SOURCE, ISOL and MANUAL selection; the ECS page on EICAS shows pressures and valves.',
    pruef: [
      'Bleed air costs thrust and fuel: at a given thrust the turbine temperature rises.',
      'Low stage in normal operation, high stage at idle: the high stage alone would waste energy.',
      'Check valves prevent air of the high stage from flowing back into the low stage.',
      'A leak near structure or wiring is dangerous because of temperatures of several hundred degrees.'
    ] },
  { id: 'wasser', ata: '38', name: 'Water and waste', col: 0x6fb6ff, comps: ['wasser'], ctx: ['kabine'], view: { dir: [-0.45, 0.4, 0.8], t: [21, -0.6, 0], span: 14 }, flow: ['water'], act: [],
    kurz: 'A potable water tank under the cabin floor supplies galley and wash basin. The lavatory at the rear has a waste tank that ground staff empty through a service panel.',
    ablauf: [
      'Ground staff fill the potable water tank through a service panel on the fuselage.',
      'The water is brought to the galley at the front and the lavatory at the rear.',
      'Water from the basin leaves through a heated drain mast or is collected.',
      'Waste is collected in the tank and emptied on the ground with a vehicle.'
    ],
    cockpit: 'No controls in the cockpit; heaters work automatically.',
    pruef: [
      'Blue ice: a leaking waste valve forms ice on the outside that can fall off and hit an engine at the tail.',
      'Potable water is drained when the aircraft stands in freezing temperatures without power.',
      'Water spills in the cabin floor area cause corrosion and can damage electronics below.'
    ] },
  { id: 'apu', ata: '49', name: 'Auxiliary power unit (APU)', col: 0xc9b58a, comps: ['apu'], ctx: ['zapfluft', 'elektrik'], view: { dir: [0.62, 0.34, -0.72], t: [31.9, 0.4, 0], span: 7.5 }, act: ['apu'],
    kurz: 'A small gas turbine in the tail cone gives electricity and bleed air. On the ground it makes the aircraft independent, in flight it is a reserve for the generators.',
    ablauf: [
      'START: the inlet door opens and an electric motor on the APU battery turns the turbine.',
      'An electronic control unit adds fuel and ignition and watches speed and temperature.',
      'At 95 % speed the APU is ready: it keeps its speed constant, so the generator runs without a constant speed drive.',
      'After an engine or generator failure it takes over the electrical load. It can be started up to 37,000 ft.',
      'Before switching it off, the bleed air is taken away so that the turbine cools down.'
    ],
    cockpit: 'APU panel on the overhead: PWR FUEL and START/STOP; speed and temperature on the EICAS status page; APU FIRE PUSH on the glareshield.',
    pruef: [
      'Electrical power has priority over bleed air: if the temperature gets too high, the control unit reduces the bleed air.',
      'Automatic shutdown on the ground, among other things for fire, overspeed, overtemperature and low oil pressure; in flight fewer faults shut it down.',
      'The generator works up to 41,000 ft, bleed air is limited to 25,000 ft, because the thin air is not enough for both.',
      'The dispatch without APU is possible within limits (MEL), but not for every route.'
    ] },
  { id: 'tueren', ata: '52', name: 'Doors and emergency exits', col: 0xf2c14e, comps: ['tueren', 'fracht'], ctx: ['kabine'], view: 'side', act: ['door'],
    kurz: 'The passenger door at the front left folds down and is the stair at the same time. Opposite it is the service door. Over the wing there are two exits per side. All baggage doors are on the left.',
    ablauf: [
      'The airstair door is hinged at the bottom. It folds outwards and forms the steps; a cable with a counterbalance slows it down.',
      'The service door at the right is used for catering and as an emergency exit.',
      'Overwing exits: unlock from inside, take the hatch out of the frame and throw it outside.',
      'The large aft baggage door lies just ahead of the left engine. Loading is only allowed when that engine stands still.',
      'Sensors report every door to EICAS. If one is not locked, a warning comes at take-off thrust.'
    ],
    cockpit: 'DOORS page on EICAS with a drawing of all doors; escape hatch in the cockpit ceiling for the pilots.',
    pruef: [
      'Plug door: cabin pressure presses it into the frame, so it cannot open in flight. Doors that open outwards need strong locks and sensors.',
      'Total force on a door = pressure difference × area: with 8 psi (55 kPa) and 1.6 m² about 88 kN.',
      'The flight crew needs its own emergency exits: windows that open or a hatch.',
      'Exits over the wing: with flaps extended the way to the ground is shorter.'
    ] },
  { id: 'triebwerke', ata: '70–80', name: 'GE CF34-8C5 engines', col: 0x9fb4c8, comps: ['triebwerk', 'gondel', 'anbau', 'pylone'], ctx: [], view: 'eng', act: ['eng', 'rev'],
    kurz: 'Two high-bypass turbofans of 64.5 kN each (with automatic power reserve) sit on pylons at the rear fuselage. The bypass ratio is about 5:1. FADEC computers control them; the thrust is set by the fan speed N1.',
    ablauf: [
      'Start: bleed air drives the starter, which turns the N2 spool. At 20 % N2 the crew moves the thrust lever to idle: fuel and ignition come on.',
      'The fan pushes most of the air past the core. This cold jet makes most of the thrust.',
      'The rest is compressed in ten stages, burnt in the annular combustor and drives two high-pressure and four low-pressure turbine stages.',
      'If one engine fails during take-off, the automatic power reserve (APR) raises the other one to maximum thrust.',
      'Reverse thrust: the rear cowl slides aft, blocker doors close the fan duct, and cascades turn the fan air forwards. In the model: start the engines, then "Thrust reverser".'
    ],
    cockpit: 'Thrust levers with SHUT OFF, IDLE, CLIMB, TOGA and MAX POWER positions, reverse levers in front of them; ENG START panel on the overhead; N1, ITT, N2, fuel flow, oil and vibration on EICAS.',
    pruef: [
      'Thrust F = ṁ · (v jet − v aircraft): a large air mass accelerated a little is more efficient than a small mass accelerated a lot.',
      'Propulsive efficiency rises with the bypass ratio, noise falls.',
      'Engines at the tail: clean wing, short gear, little yaw after a failure. In return: heavier fuselage, less relief of the wing, long fuel lines, tail-heavy when empty.',
      'Hot start: ITT too high. Hung start: speed stays too low. Wet start: no ignition. Shut the fuel off in all three cases.',
      'Reverse thrust works best at high speed; at low speed the engine can suck in its own exhaust and dirt.'
    ] },
  { id: 'struktur', ata: '51–57', name: 'Fuselage, wing and tail', col: 0x8fa3b5, comps: ['struktur', 'fluegelstruktur'], ctx: ['hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'], view: 'home', act: [],
    kurz: 'A slim aluminium fuselage with 2.69 m diameter, stretched from the business jet Challenger over the CRJ100/200 and CRJ700. At the tail the fuselage carries a lot: engines, fin and the stabiliser on top.',
    ablauf: [
      'Semi-monocoque: frames give the shape, stringers stiffen the skin, and the skin carries loads as well.',
      'The pressurised part ends at the aft pressure bulkhead behind the baggage compartment. Behind it lie the aft equipment bay, the fin and the APU without cabin pressure.',
      'Two strong frames carry the engine pylons.',
      'The wing has two spars and a centre box, which is also a tank. Winglets increase the span to 24.85 m.',
      'The fin carries the stabiliser: its bending and torsion go through strong frames into the fuselage.'
    ],
    cockpit: 'No controls. The speed limits VMO/MMO 330 kt and 0.85 and the turbulence speed protect the structure.',
    pruef: [
      'Hoop stress in the fuselage skin σ = p · r / t; it is twice as high as the longitudinal stress. A smaller radius needs a thinner skin.',
      'Safe-life: replace after a fixed life. Fail-safe: other parts take over. Damage tolerance: cracks grow slowly and are found during inspections.',
      'Load factors for large aeroplanes (CS-25): at least +2.5 g to −1 g, with flaps +2 g to 0 g.',
      'Fatigue counts in flight cycles: regional jets fly many short legs and collect pressure cycles quickly.',
      'Without engines under the wing, only the fuel relieves the bending moment at the wing root.'
    ] }
];
