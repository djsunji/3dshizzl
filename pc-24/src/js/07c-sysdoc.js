WARP.on = false;                          // Bauraster zu Ende: ab hier nur noch wirkliche Stationen
/* ====================== SYSTEMFÜHRER NACH ATA-KAPITELN ======================
   Je System: gezeigte Bauteile (comps, deckend), Umfeld (ctx, deckend), Kamera (view), Kurztext, Ablauf, Cockpit, Prüfungswissen
   für die EASA-ATPL-Theorie (021, 022, 040, 050, 062, 081) und Vorführ-Schaltflächen (act). Werte gelten für den PC-24, gerundet;
   Ausstattung und Zahlen unterscheiden sich je nach Baujahr. Quellen: siehe README. */
const SYSDOC = [
  { id: 'klima', ata: '21', name: 'Air conditioning and pressurisation', col: 0x57e3c4, comps: ['klima', 'zapfluft'], ctx: ['triebwerk', 'pylone'],
    view: { dir: [0.35, 0.42, 0.84], t: [10.8, 0.2, 0], span: 7 }, act: ['ext', 'qpm', 'eng'],
    kurz: 'Cooling and pressurisation are separate jobs here. An electric vapour cycle machine cools the air like a refrigerator, also on the ground without engines. Bleed air from the engines warms the cabin and builds up the pressure.',
    ablauf: [
      'Bleed air flows into the cabin all the time. The outflow valve in the aft pressure bulkhead lets it out in a throttled way; that is how pressure builds up.',
      'A pressure controller moves the valve on its own. The crew only enters the landing elevation, or the flight management system does it.',
      'For cooling, a compressor squeezes the refrigerant until it is hot. In the condenser it gives its heat to the outside air and turns liquid.',
      'After the expansion valve the refrigerant is cold and evaporates in the evaporator. The cabin air blown through it gives off its heat and its moisture.',
      'Five electric heaters fine-tune the temperature, one for the cockpit and four for the cabin.'
    ],
    cockpit: 'Temperature for cockpit and cabin is set on the touchscreen or the display page. The lower multifunction display shows cabin altitude and differential pressure; a guarded DUMP switch opens the outflow valve in an emergency.',
    pruef: [
      'Maximum differential pressure 8.78 psi: at FL 450 the cabin is at 8,000 ft. A relief valve opens at 9.07 psi. A CABIN ALTITUDE warning comes from about 9,500 ft.',
      'Safety valves also let air in when the pressure outside is higher (negative differential).',
      'Airliners usually cool with an air cycle machine (bleed air, compressor, turbine). A vapour cycle machine uses a refrigerant and needs electricity instead of bleed air.',
      'Time of useful consciousness: FL 250 approx. 3–5 min, FL 350 approx. 30–60 s, FL 430 and above approx. 9–12 s; shorter in a rapid decompression.',
      'If inflow and outflow are equal, the cabin altitude stays constant. Opening the outflow valve makes the cabin climb.'
    ] },
  { id: 'autoflug', ata: '22', name: 'Autopilot and autothrottle', col: 0x3fd6ff, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_cruise', 'ph_ldg', 'ph_park'],
    kurz: 'Autopilot, flight director and autothrottle relieve a pilot who may be alone. They follow the route, climb and descend to selected altitudes, and hold the speed. If the cabin loses pressure and nobody reacts, an emergency descent mode brings the aircraft down on its own.',
    ablauf: [
      'On the guidance panel below the windshield the pilot selects heading, altitude, speed and the navigation source.',
      'Two channels calculate the commands and check each other.',
      'The flight director shows the command on the primary flight display (PFD). The autopilot follows the same command.',
      'Electric servos move the control cables, so the control wheels move visibly. A mechanical clutch lets the pilot overpower them.',
      'The autothrottle moves the thrust levers and holds the selected speed. In the model: choose approach and look at the PFD from the pilot\'s seat.'
    ],
    cockpit: 'Guidance panel with FD, AT, SPD, APR, HDG, NAV, AP, YD, ALT, VS and VNAV. Disconnect button on each control wheel. The active modes stand at the top of the PFD.',
    pruef: [
      'The inner control loop stabilises attitude, the outer loop guides onto heading, altitude or beam.',
      'Fail-passive: a failure disconnects the autopilot without a large deviation. Fail-operational: the landing is completed automatically even after a failure.',
      'The yaw damper moves the rudder against Dutch roll. Here it must work above FL 300.',
      'The bank is limited to about 27°, above FL 250 to about 17°, because the buffet margin shrinks at altitude.',
      'Check the mode display, not the button: the button shows what you asked for, the display what the system does.'
    ] },
  { id: 'funk', ata: '23', name: 'Radio and communication', col: 0xc5e86c, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.42, 0.62, 0.66], t: [6.0, 0.2, 0], span: 11 }, act: [],
    kurz: 'Two VHF radios for voice, a data link for clearances and weather, HF and satellite phone as options. The blade antennas stand on top and below the fuselage.',
    ablauf: [
      'The pilot enters frequencies on the touchscreen or lets the flight management system propose them from the database.',
      'On the audio panel each pilot selects which radio to hear and on which one to transmit.',
      'VHF reaches line of sight: the higher the aircraft, the farther.',
      'With CPDLC, controllers and pilots exchange written messages through a data link.',
      'The recorder at the tail stores the last two hours of cockpit sound together with the flight data.'
    ],
    cockpit: 'Frequencies stand at the edge of the PFD. Audio panels in the instrument panel, push-to-talk switch on each control wheel.',
    pruef: [
      'VHF 118–137 MHz, channel spacing 8.33 kHz or 25 kHz; range approx. 1.23 · (√h₁ + √h₂) NM with h in ft.',
      'HF 2–30 MHz, sky wave; higher frequencies by day, lower at night.',
      'Transponder mode A (identity), C (altitude), S (selective, with data exchange). Codes 7500 hijack, 7600 radio failure, 7700 emergency.',
      'Emergency locator transmitter (ELT) on 121.5 and 406 MHz.'
    ] },
  { id: 'elektrik', ata: '24', name: 'Electrical power', col: 0xb48cff, comps: ['elektrik'], ctx: ['triebwerk', 'pylone'],
    view: { dir: [-0.66, 0.36, 0.66], t: [7.2, -0.1, 0], span: 13.5 }, act: ['ext', 'qpm', 'eng', 'genf'],
    kurz: 'The whole aircraft runs on 28 V direct current. A starter-generator on each engine starts the engine first and then makes electricity. Two batteries carry the essential systems for about an hour if both generators fail.',
    ablauf: [
      'On the ground, electricity comes from an external unit at the receptacle on the right rear, or from the right engine in Quiet Power Mode.',
      'For the engine start the battery turns the starter-generator as a motor. After the start the same machine works as a generator.',
      'The left generator feeds the left bus, the right one the right bus. If one fails, the cross tie connects both buses to the other generator.',
      'Four distribution units switch the loads. Their 41 electronic circuit breakers appear on the screen; the pilot does not have to search for them behind the seat.',
      'If both generators fail, only the essential bus stays alive, on the batteries. In the model: press "Fail both generators" and look at the lower display.'
    ],
    cockpit: 'Overhead panel: BAT 1, BAT 2, EXT PWR, GEN 1, GEN 2 and the bus switches. The lower multifunction display shows generators, buses and batteries as a diagram.',
    pruef: [
      'Small jets use 28 V DC, airliners mostly 115 V / 400 Hz AC, because at high power AC needs lighter cables and machines.',
      'Load shedding: after a generator failure unimportant users such as cabin heating are switched off automatically.',
      'Generators in parallel must share the load equally; a control unit regulates voltage and protects against reverse current.',
      'Battery capacity in Ah: 40 Ah give 40 A for one hour in theory, in practice less at high current and in the cold.',
      'Nickel-cadmium and lithium batteries can go into thermal runaway: temperature is monitored.'
    ] },
  { id: 'kabine', ata: '25', name: 'Cabin and emergency equipment', col: 0xe8d3b0, comps: ['kabine', 'sauerstoff'], ctx: ['tueren', 'fracht'], cut: 'oben', view: 'cabtop', act: ['door'],
    kurz: 'The cabin has a flat floor and quick-change seats. Six to eight people fly in executive seats, ten in the commuter layout. The aft wall can be moved to trade cabin for baggage space.',
    ablauf: [
      'Passengers enter at the front left over the stairs built into the door.',
      'At the front stand the galley and the lavatory. The first four seats face each other as a club, with fold-out tables between them.',
      'During take-off and landing the tables are stowed and the seat backs upright, so that the way to the exits is clear.',
      'Emergency exits: the passenger door and one exit over each wing. The cargo door does not count as an emergency exit.',
      'As an ambulance aircraft it carries up to three stretchers, loaded level through the cargo door.'
    ],
    cockpit: 'Switches for the seat belt signs and the emergency lights on the overhead panel. Without a cabin crew the pilot gives the safety briefing.',
    pruef: [
      'A cabin crew member is required from 20 passenger seats upwards (one per 50 seats). The PC-24 needs none.',
      'Type IV exits are the smallest emergency exits: at least 48 × 66 cm, over the wing.',
      'The PC-24 is certified as a commuter aircraft under CS-23, not under CS-25 like airliners.',
      'Portable extinguisher, first-aid kit, torch and crash axe belong to the equipment, over water also life jackets.'
    ] },
  { id: 'feuer', ata: '26', name: 'Fire protection', col: 0xff4f4f, comps: ['brandschutz'], ctx: ['triebwerk', 'pylone', 'fracht'],
    view: { dir: [0.45, 0.42, 0.78], t: [12.2, 0.3, 0.2], span: 6.5 }, flow: ['fire'], act: [],
    kurz: 'Detection loops around each engine report fire or overheat. The pilot isolates the engine with one button and discharges the extinguisher with the next. The baggage area has a smoke detector.',
    ablauf: [
      'Two detection loops per engine measure the temperature along their whole length. Together they confirm a fire and avoid false alarms.',
      'Warning: a red message, MASTER WARNING, a voice and a light in the button of the affected engine.',
      'The crew sets the thrust lever to idle and presses ENG ISOL: fuel and bleed valves close and the generator goes off line.',
      'FIRE XTING discharges the bottle into the nacelle. The agent interrupts the chemical reaction of the fire.',
      'Smoke in the baggage area is fought by hand with the portable extinguisher, because the area can be reached from the cabin.'
    ],
    cockpit: 'L and R ENG ISOL, each with FIRE XTING, beside the flight guidance panel at eye level. Test button for the loops on the overhead panel.',
    pruef: [
      'Fire classes: A solids, B liquids, C gases, D metals. Water only for class A, halon for A, B and C.',
      'Detection loops: with a eutectic salt the resistance drops with heat, with gas the pressure rises. Smoke detectors are optical or ionising.',
      'An engine is only shut down after checking which one is affected: confirm, then act.',
      'Brake fire: the fire brigade approaches from the front or rear, not from the side, because rims can burst.'
    ] },
  { id: 'steuerung', ata: '27', name: 'Flight controls', col: 0x4d7dff, comps: ['seile', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hoehenleitwerk'], ctx: ['cockpit'],
    view: { dir: [0.46, 0.60, 0.66], t: [9.8, 0.2, 0], span: 17 }, act: ['ctl', 'flaps', 'gs'],
    kurz: 'Muscle power moves the ailerons, elevators and rudder through cables and rods. Electric motors drive flaps, spoilers and trim. Without hydraulics and even without electricity the aircraft can still be steered.',
    ablauf: [
      'Turning the control wheel pulls a cable; bell cranks and rods pass the movement to the aileron. Balance tabs move the opposite way and lighten the force.',
      'From about half wheel travel the multifunction spoilers on the inner wing of the turn help to roll.',
      'The elevators hang on the stabiliser at the top of the fin. For trimming, an electric jackscrew tilts the whole stabiliser between +10° and −5°.',
      'The rudder travel is limited: 20° with flaps in, up to 28° with flaps out. The yaw damper adds small corrections.',
      'Double-slotted Fowler flaps go to 8, 15 or 33°. A second supply (FLAP EMER PWR) moves them if the normal one fails.',
      'After touchdown the inner ground spoilers rise to 50° and the outer ones to 35°: lift disappears and the weight sits on the wheels.'
    ],
    cockpit: 'Control wheels with trim switches; flap lever 0, 8, 15, 33 and speed brake lever on the pedestal; alternate stabiliser trim switch. The lower display shows flaps and trim.',
    pruef: [
      'Reversible controls: the air loads reach the control wheel, so no artificial feel is needed. Irreversible (hydraulic) controls need it.',
      'A balance tab moves opposite to the surface and reduces force; an anti-balance tab moves the same way and increases it.',
      'Runaway trim: hold the column, press the disconnect button, switch the trim off, then use the alternate trim.',
      'Roll spoilers cause little adverse yaw: they add drag on the inside of the turn, while a down-going aileron adds drag on the outside.',
      'Asymmetric flaps cause roll. The system compares both sides and stops the motor.'
    ] },
  { id: 'kraftstoff', ata: '28', name: 'Fuel system', col: 0xff9c33, comps: ['kraftstoff'], ctx: ['triebwerk', 'pylone'], view: { dir: [-0.45, 0.68, 0.58], t: [9.0, 0, 0], span: 17 }, act: ['eng'],
    kurz: 'Both wings are tanks, 3,369 litres in total. Each side feeds its own engine through a collector tank. The system balances small differences by itself.',
    ablauf: [
      'Refuelling: one pressure connection at the right wing root fills both sides, or a filler cap on each wing is used.',
      'Fuel flows downhill along the wing to the collector next to the root. Flap valves stop it from flowing back out in a turn.',
      'For the start an electric boost pump delivers pressure. Then a jet pump takes over, driven by fuel that the engine pump sends back.',
      'From a difference of about 220 lb the system transfers fuel on its own until the wings are level again.',
      'If one engine stops, crossfeed lets the running engine use the fuel of both wings.'
    ],
    cockpit: 'PUMP L, CROSSFEED and PUMP R on the overhead panel, normally in AUTO. Quantity per side and total on the lower multifunction display, warnings in the message list.',
    pruef: [
      'A jet pump has no moving parts: a fast jet pulls fuel along (Venturi principle).',
      'Fuel in the wing relieves the wing root in bending. That is why the maximum zero fuel mass exists.',
      'Maximum imbalance here 330 lb: more would need permanent aileron.',
      'Jet A-1 freezes at −47 °C, Jet A at −40 °C. Warm return fuel helps, otherwise descend or fly faster.',
      'After a leak do not open the crossfeed: the good side would drain through the leak.'
    ] },
  { id: 'hydraulik', ata: '29', name: 'Hydraulics', col: 0x3fbf5f, comps: ['hyd'], ctx: ['hauptfahrwerk', 'elektrik'],
    view: { dir: [-0.55, 0.42, 0.72], t: [7.9, -1.2, 0], span: 5 }, act: ['ph_roll', 'ph_park'],
    kurz: 'The PC-24 shows how little hydraulics an aircraft needs. Only the wheel brakes work with fluid. Gear, flaps and spoilers are moved by electric motors.',
    ablauf: [
      'An electric motor drives the pump in the power pack in front of the main gear bay.',
      'The pump charges the accumulators to about 3,100 psi and stops. When the pressure drops to about 2,700 psi, it starts again.',
      'In the accumulator nitrogen is compressed behind a piston. It keeps the pressure ready even when the pump stands still.',
      'The brake control unit sends pressure to each wheel, as much as the pedal asks for and the anti-skid allows.',
      'The parking and emergency brake has its own accumulator and its own path. In the model: choose "Roll-out" and watch the pressure fall and the pump start.'
    ],
    cockpit: 'Brake pressure on the lower multifunction display, handle PARK / EMERGENCY BRAKE at the rear of the pedestal.',
    pruef: [
      'Pascal\'s law: pressure acts equally in all directions; force = pressure × area.',
      'Accumulator: stores pressure, dampens shocks and covers sudden demand. It is pre-charged with nitrogen, never with oxygen.',
      'Hydraulic fluid is practically incompressible. Air in the line makes the pedal spongy.',
      'More-electric aircraft: fewer pipes and leaks, simple fault finding, but higher demand for electrical power.',
      'Airliners have two or three hydraulic systems at 3,000 or 5,000 psi, because their controls cannot be moved by hand.'
    ] },
  { id: 'eis', ata: '30', name: 'Ice and rain protection', col: 0xff70d0, comps: ['eisschutz'], ctx: ['zapfluft', 'triebwerk', 'pylone'],
    view: { dir: [-0.70, 0.46, 0.54], t: [9.4, 0.3, 1.2], span: 15 }, act: ['eng', 'ai'],
    kurz: 'Hot air for the wing and the engine inlets, rubber boots for the tail, electricity for windshields and probes: three methods on one aircraft. Two detectors switch them on automatically.',
    ablauf: [
      'Two ice detectors on the nose sense ice growing on a vibrating probe and start the protection.',
      'Bleed air streams through a perforated pipe (piccolo tube) against the inside of the wing leading edge and leaves at the bottom.',
      'The inlet lips of both engines get hot air of their own, so that no ice breaks off and flies into the fan.',
      'At the stabiliser rubber boots are inflated in turn for a few seconds and break the ice off.',
      'Windshields and probes are heated electrically. The windshield has no wipers: a coating and the airflow clear the rain.'
    ],
    cockpit: 'ICE PROTECTION on the overhead panel: AUTO, WING, ENG, TAIL, WSHLD, PROBES. The lower display shows ON for each heated area.',
    pruef: [
      'Anti-icing prevents ice, de-icing removes ice that is already there. Hot air on the wing is anti-icing, boots are de-icing.',
      'Bleed air for heating costs thrust: take-off and climb performance is lower with ice protection on.',
      'Tailplane stall: ice on the stabiliser can cause a sudden nose-down pitch when the flaps go down. Raise the flaps again and pull.',
      'Clear ice forms from large drops near 0 °C, rime ice from small drops in colder air.',
      'Clean aircraft concept: no take-off with frost, ice or snow on wings and tail. A wing without slats is particularly sensitive.'
    ] },
  { id: 'anzeigen', ata: '31', name: 'Displays, warnings, recorders', col: 0xffb224, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_park', 'ph_to', 'ph_cruise'],
    kurz: 'Four 12-inch screens in a T: one primary flight display per pilot, two multifunction displays in the middle. If a screen fails, another one takes over its picture. A separate standby instrument has its own sensors and battery supply.',
    ablauf: [
      'Outside: the PFDs with attitude, speed, altitude, compass and autopilot modes, and beside them the engine gauges. The synthetic terrain picture can be shown behind them.',
      'In the middle at the top: flight plan and map with route, traffic, weather and terrain.',
      'In the middle at the bottom: messages of the crew alerting system (CAS) and the diagrams of the aircraft systems.',
      'Messages are sorted by urgency: red warning, amber caution, then advisories and status.',
      'Before take-off the system checks flaps, spoilers and trim. A wrong position gives a NO TAKEOFF message.'
    ],
    cockpit: 'MASTER WARNING and MASTER CAUTION in front of each pilot; pressing them silences the tone and re-arms the system. A cursor device on the pedestal moves the pointer.',
    pruef: [
      'Colours: red = act immediately, amber = be aware and act soon, green = normal, cyan = selected, magenta = guidance.',
      'The standby instrument shows attitude, speed and altitude independently of the main system.',
      'One unit records voice and flight data. It is orange, at the tail, and carries an underwater locator beacon (37.5 kHz).',
      'Terrain warning (TAWS) uses GPS position and a terrain database and looks ahead.'
    ] },
  { id: 'fahrwerk', ata: '32', name: 'Landing gear and brakes', col: 0xd9dee4, comps: ['hauptfahrwerk', 'bugfahrwerk'], ctx: ['hyd'],
    view: { dir: [-0.62, 0.02, 0.78], t: [5.6, -1.2, 0], span: 10.5 }, act: ['gear'],
    kurz: 'A gear for grass, gravel and snow: twin wheels with low tyre pressure and long, soft trailing links. Three electric motors retract and extend it, one for each leg.',
    ablauf: [
      'The wheels hang on a lever behind the leg (trailing link). On touchdown the lever swings up and presses the shock absorber together softly.',
      'Oil flows through a small hole in the shock absorber and turns the energy into heat; nitrogen acts as the spring.',
      'For retraction electric actuators pull the main legs inwards into the wing and the nose leg forwards into the nose.',
      'If the electrical extension fails, a handle releases the uplocks. The gear falls by gravity and locks down.',
      'Steel discs brake with hydraulic pressure from the power pack. When a wheel turns much slower than the others, the anti-skid releases its brake.'
    ],
    cockpit: 'Landing gear handle beside the centre displays with three lights: green = down and locked, red = moving. Emergency release handle on the pedestal. Steering with the pedals up to 16°, beyond that with differential braking and a free-castoring nose wheel up to 60°.',
    pruef: [
      'V_LE 250 kt is the maximum speed with the gear down, V_LO the maximum for moving it: 250 kt to extend, 200 kt to retract.',
      'Dynamic aquaplaning from about 9 · √p kt (p in psi) when the wheel turns: at 73 psi about 77 kt. Low tyre pressure is good on grass but means earlier aquaplaning.',
      'The chined nose tyre throws water and stones sideways, away from the engine inlets.',
      'Squat switches (weight on wheels) stop the gear from being retracted on the ground and release the ground spoilers.',
      'Anti-skid does not work at walking pace and gives the best braking just below the skid limit.'
    ] },
  { id: 'licht', ata: '33', name: 'Lighting', col: 0xff5a5a, comps: ['licht'], ctx: [], view: 'home', act: ['light'],
    kurz: 'All exterior lights are LEDs. They make the aircraft visible, show its direction and light up runway, taxiway and tail.',
    ablauf: [
      'Navigation lights show the direction of flight: red left, green right, white aft.',
      'Red beacons warn people on the ground that the engines are running or about to start.',
      'White strobes at the wingtips flash from entering the runway.',
      'Landing lights point along the approach path, taxi lights further down and to the sides.',
      'The wing inspection light shines on the leading edge, so the pilot can see ice at night.'
    ],
    cockpit: 'Row of switches on the overhead panel: NAV, BEACON, STROBE, LANDING, TAXI, LOGO, WING ICE.',
    pruef: [
      'Angles: red and green 110° each from straight ahead to the side, white tail light 140° aft.',
      'You see a red light on the left and a green one on the right with nothing between: an aircraft flies away from you. Red right, green left: it comes towards you.',
      'Beacon on before engine start, off after shutdown.',
      'Strobes are switched off in fog and cloud if they dazzle.'
    ] },
  { id: 'navigation', ata: '34', name: 'Air data and navigation', col: 0x58d68d, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.62, 0.14, 0.77], t: [1.9, -0.25, 0], span: 5 }, act: ['radar'],
    kurz: 'Probes on the nose measure pressure and angle of attack. Satellite navigation with SBAS guides the aircraft to small aerodromes without an ILS. Weather radar, TCAS and terrain warning watch the surroundings.',
    ablauf: [
      'The probes take in total pressure at the front and static pressure through small holes at the side.',
      'Two air data computers turn that into airspeed, Mach number, altitude and vertical speed.',
      'An inertial reference system and an attitude and heading system supply attitude and heading independently of each other.',
      'Two flight management systems combine GPS, inertial data and radio aids into one position and calculate the route.',
      'The radar in the nose sends pulses in the X band; raindrops reflect them.'
    ],
    cockpit: 'Speed, altitude and vertical speed on the PFD, route and weather on the upper multifunction display, standby instrument left of the centre displays.',
    pruef: [
      'Pitot tube blocked, static open: the airspeed indicator behaves like an altimeter and shows too much in the climb.',
      'Static ports blocked: the altimeter freezes, the vertical speed shows zero, the airspeed reads too low in the climb.',
      'SBAS (EGNOS in Europe) corrects GPS and allows LPV approaches with ILS-like minima.',
      'TCAS II gives traffic advisories (TA) and resolution advisories (RA). Follow an RA at once, even against ATC.',
      'Weather radar shows water, not turbulence itself. Dry hail and clear-air turbulence hardly return an echo.'
    ] },
  { id: 'sauerstoff', ata: '35', name: 'Oxygen', col: 0x9be86f, comps: ['sauerstoff'], ctx: ['kabine', 'cockpit'], cut: 'oben', view: { dir: [-0.15, 0.9, 0.42], t: [5.6, 0, 0], span: 9.5 }, flow: ['oxy'], act: [],
    kurz: 'At 45,000 ft only a few seconds remain after a decompression. The pilots\' masks can be put on with one hand, and the passenger masks drop on their own.',
    ablauf: [
      'A cylinder in the nose stores gaseous oxygen under high pressure. A regulator lowers it for the line.',
      'The crew masks hang beside the seats. Squeezing the grips inflates the straps, and the mask sits in under five seconds.',
      'When the cabin altitude climbs to about 12,850 ft, the boxes above the seats open. A second switch at about 14,800 ft serves as a backup.',
      'Pulling the mask down starts the flow.',
      'The emergency descent mode takes the aircraft to a breathable altitude.'
    ],
    cockpit: 'Masks beside the seats with the settings NORMAL, 100 % and EMERGENCY; oxygen pressure on the lower display.',
    pruef: [
      'Pressure demand masks are needed above about 40,000 ft: pure oxygen alone no longer gives enough partial pressure.',
      'Above FL 410 one pilot must wear the mask when the other leaves the seat; many operators ask for it earlier.',
      'Demand regulator: supplies only when breathing in. Continuous flow: simple, used for passengers.',
      'Oil and grease near oxygen under pressure can ignite by themselves.'
    ] },
  { id: 'pneumatik', ata: '36', name: 'Pneumatics (bleed air)', col: 0xff6a3d, comps: ['zapfluft'], ctx: ['triebwerk', 'pylone', 'klima'],
    view: { dir: [-0.35, 0.66, 0.66], t: [10.2, 0.2, 0], span: 11.5 }, act: ['qpm', 'eng', 'eng1'],
    kurz: 'Compressed air from both engines goes to the cabin, the wing leading edges, the inlets and the tail boots. One engine can supply everything.',
    ablauf: [
      'Air is taken from the compressor of each engine.',
      'A precooler and a valve bring it to a usable temperature and to about 45 to 60 psi.',
      'Ducts lead through the pylons into the rear of the fuselage, where a cross-bleed valve connects both sides.',
      'From there one branch goes to the cabin, one under the floor to the wings, a thin line up the fin to the boots.',
      'If a duct leaks, sensors along it report overheat, and the valve on that side closes.'
    ],
    cockpit: 'BLEED 1, CROSS and BLEED 2 on the overhead panel, pressure and valve positions on the display page.',
    pruef: [
      'Bleed air costs thrust and raises the turbine temperature (ITT).',
      'Airliners start their engines with compressed air. Here the starter-generator does it, so no air is needed for the start.',
      'Non-return valves stop the air of one engine from flowing into the other.',
      'Bleed leak: switch off the affected side and open the cross-bleed only if the leak is isolated.'
    ] },
  { id: 'wasser', ata: '38', name: 'Water and waste', col: 0x6fb6ff, comps: ['wasser'], ctx: ['kabine', 'tueren'], cut: 'laengs', view: { dir: [-0.40, 0.36, 0.84], t: [4.8, -0.2, 0], span: 5 }, flow: ['water'], act: [],
    kurz: 'One lavatory at the front with a wash basin. The waste tank is emptied from outside.',
    ablauf: [
      'Water comes from a small heated tank under the floor.',
      'The lavatory works with vacuum: a valve opens, and air sweeps everything into the waste tank with very little water.',
      'Ground staff empty the tank through a panel under the fuselage and refill the flushing liquid.',
      'In freezing weather, water is drained if the aircraft stays outside overnight.'
    ],
    cockpit: 'Tank levels on the cabin page of the touchscreen.',
    pruef: [
      'Leaking service panels freeze in cruise. Such "blue ice" can fall off and damage an engine at the tail.',
      'Smoke detectors in lavatories are required on airliners.'
    ] },
  { id: 'qpm', ata: '49', name: 'Quiet Power Mode instead of an APU', col: 0xc9b58a, comps: ['triebwerk', 'elektrik', 'zapfluft'], ctx: ['pylone', 'klima'], view: { dir: [0.40, 0.44, -0.80], t: [11.6, 0.2, -0.4], span: 8 }, act: ['qpm', 'ext', 'eng'],
    kurz: 'The PC-24 has no auxiliary power unit. On the ground the right engine takes over that job: in Quiet Power Mode it runs slower than normal idle and supplies electricity and air for the cabin.',
    ablauf: [
      'The pilot starts the right engine and selects QUIET PWR.',
      'The engine control lowers the speed of the high-pressure shaft to about 45 % instead of 53 % at normal idle.',
      'The generator delivers up to about 250 A: enough for avionics, lights and the electric cooling.',
      'The jet blast is weak and the noise low, so passengers can board on the left side. The passenger door and cargo door are on that side too.',
      'For taxiing the pilot switches back to normal idle and starts the left engine.'
    ],
    cockpit: 'Button QUIET PWR in the ENGINES field on the overhead panel. The primary flight displays show QPM beside engine 2.',
    pruef: [
      'APU: a small gas turbine, usually in the tail, for electricity and bleed air on the ground and as a backup in flight.',
      'Without an APU the aircraft saves mass, maintenance and a fire zone, but needs a running engine or external power on the ground.',
      'Hotel mode on turboprops works similarly: a propeller brake holds the propeller while the core runs.',
      'Keep the danger areas in front of and behind a running engine clear, also in quiet mode. The beacon must be on.'
    ] },
  { id: 'tueren', ata: '52', name: 'Doors and emergency exits', col: 0xf2c14e, comps: ['tueren', 'fracht'], ctx: ['kabine'], view: { dir: [-0.35, 0.14, 0.93], t: [7.8, -0.2, 0], span: 11 }, act: ['door'],
    kurz: 'Two doors on the left: the passenger door with stairs at the front and the large cargo door at the rear, as standard. An emergency exit lies over each wing.',
    ablauf: [
      'The passenger door hinges at the bottom. Its inner side carries the steps, a spring softens the opening.',
      'The cargo door is 1.25 × 1.30 m. An electric motor lifts it upwards, high enough to load a pallet with a forklift.',
      'Locking pins around the edge hold the door closed; the cabin pressure presses it into its seals.',
      'Sensors on the locks report every door that is not closed. In the model the cargo door stays closed while the left engine runs, because it would open right in front of its inlet.',
      'The overwing exits are pushed inwards and thrown out. People climb onto the wing and slide off over the flaps.'
    ],
    cockpit: 'Red message DOOR OPEN when a door is open with an engine running, amber when parked.',
    pruef: [
      'A plug door is larger inside than its frame: cabin pressure closes it. Doors that open outwards need locks and a warning system.',
      'With a cargo door open the mass and balance check matters: baggage behind the wing moves the centre of gravity aft.',
      'Exits must stay clear during taxi, take-off and landing.',
      'The passenger door sill is so low that no slide is needed.'
    ] },
  { id: 'triebwerke', ata: '70–80', name: 'Williams FJ44-4A engines', col: 0x9fb4c8, comps: ['triebwerk', 'gondel', 'anbau', 'pylone'], ctx: [], view: 'eng', act: ['eng', 'ph_to', 'ph_park'],
    kurz: 'Two small two-shaft turbofans with 15.2 kN of thrust each (3,420 lbf). If one fails at take-off, the other automatically gives 5 % more. A fully digital engine control (FADEC) starts, limits and matches them.',
    ablauf: [
      'The fan at the front is machined from one piece of titanium. Most of the air flows past the core.',
      'Behind the fan, axial stages and a centrifugal compressor squeeze the core air. A centrifugal stage saves length in small engines.',
      'In the ring-shaped combustion chamber the fuel burns continuously.',
      'One turbine stage drives the high-pressure shaft, two more stages drive fan and low-pressure compressor.',
      'A mixer joins hot and cold jet before the common nozzle. That lowers noise and improves thrust. The nozzle turns the jet by about 3° to reduce the pitch change with thrust.',
      'Start: the starter-generator turns the high-pressure shaft; at about 17 % the fuel ignites, and the engine runs up to idle.'
    ],
    cockpit: 'STOP RUN and START 1 / 2 on the overhead panel. N1, turbine temperature (ITT), N2, fuel flow and oil beside the primary flight displays. No reverser levers: the aircraft has no thrust reversers.',
    pruef: [
      'N1 is the main thrust indication on this type; ITT limits it: 855 °C for take-off (5 minutes), 835 °C continuous.',
      'Bypass ratio = cold mass flow : hot mass flow. A high ratio means low fuel burn and noise.',
      'Hot start: ITT rises too fast. Hung start: speed stays too low. In both cases shut off the fuel and motor the engine.',
      'Automatic thrust reserve: after an engine failure at take-off the remaining engine rises to 16 kN for up to 10 minutes.',
      'FADEC has two channels per engine and its own small generator, independent of the aircraft network at high speed.'
    ] },
  { id: 'struktur', ata: '51–57', name: 'Fuselage, wing and tail', col: 0x8fa3b5, comps: ['struktur', 'fluegelstruktur'], ctx: ['hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'], view: 'home', act: [],
    kurz: 'A classic aluminium structure: skin, frames and stringers carry the load together. The wing passes under the cabin, so the floor stays flat. Fairings and other lightly loaded parts are made of composites.',
    ablauf: [
      'The pressure cabin runs from the bulkhead ahead of the cockpit to the domed bulkhead behind the baggage area.',
      'The wing is one piece from tip to tip with spars, ribs and skins that form the fuel tank. It is bolted under the fuselage and covered by the belly fairing.',
      'Two strong frames at the tail carry the engine pylons.',
      'The fin takes the loads of the T-tail: bending and torsion from stabiliser and elevators.',
      'Around windows and doors the skin is thicker, because the stress flows around every hole.'
    ],
    cockpit: 'No indication in flight. Hard landings, overspeed and exceeded load factors are recorded and must be reported for inspection.',
    pruef: [
      'Semi-monocoque: skin, stringers and frames share the load. Monocoque: only the skin.',
      'Hoop stress in a pressurised tube is twice the longitudinal stress: σ = Δp · r / t.',
      'Fail-safe: a second load path takes over. Damage tolerant: a crack is found by inspection before it becomes dangerous. Safe life: replaced after a fixed number of cycles.',
      'Load limits +3.0 / −1.2 g clean; limit load × 1.5 = ultimate load.',
      'T-tail: works in clean air and lets the fin act as if it were taller, but needs a stiff fin and brings the risk of a deep stall.'
    ] }
];
