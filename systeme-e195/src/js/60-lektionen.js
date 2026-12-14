// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 021 (Hydraulik, Fahrwerk, Räder, Reifen, Bremsen, Elektrik, Treibstoff, Feuerschutz),
// Regeln aus CS-25 (25.729, 25.735, 25.857, 25.1351, 25.1195–25.1203).
const LESSONS = [
  { g: 'Hydraulics' },
  { t: 'Why hydraulics', s: 'Pascal, 3000 psi, three systems',
    set: { mode: 'hyd', hyd: 'start', t: 48, view: 'all' },
    b: `<p>No pilot can move the control surfaces of a 60-tonne airliner by muscle. A hydraulic system multiplies force: a pump makes pressure, a piston turns it into force.</p>
<ul><li><b>Pascal's law</b>: in a closed liquid the pressure acts equally in all directions. <b>Force = pressure × area</b>: 3000 psi on a piston of 10 in² gives 30,000 lbf (about 13.6 t).</li><li>A liquid hardly compresses: the piston moves at once and holds its position.</li><li>Fluid in airliners: <b>phosphate ester</b> (e.g. Skydrol, purple): fire resistant, but it attacks skin, paint and normal seals. Light aircraft use mineral oil (red). Never mix fluids: the seals swell and fail.</li><li>The E195-E2 has <b>three independent systems</b> (green 1, blue 2, orange 3). No fluid passes between them, so one leak can never empty all three.</li></ul>`,
    acts: [['view:all', 'Whole aircraft'], ['view:bay', 'Hydraulic bay'], ['tab:hyd', 'Hydraulic page']],
    x: 'F = p × A. Phosphate ester fluid (Skydrol) is fire resistant but aggressive; seals must match the fluid, mixing fluids destroys seals. Redundancy through several independent systems.',
    q: { q: 'A hydraulic system works at 3000 psi. What force does an actuator with a piston area of 2 in² produce?', a: ['6,000 lbf', '1,500 lbf', '3,002 lbf', '600 lbf'], c: 0, why: 'Force = pressure × area = 3000 lb/in² × 2 in² = 6000 lbf.' } },
  { t: 'Pumps, reservoir and accumulator', s: 'How a system comes alive',
    set: { mode: 'hyd', hyd: 'start', t: 0, view: 'bay' },
    b: `<p>An engine start on the ground: the three systems come alive one after the other.</p>
<ul><li><b>EDP</b> (engine-driven pump) on the gearbox of engines 1 and 2: the main pump, it turns whenever the engine turns. Variable displacement: it delivers only the flow the users take, at constant pressure.</li><li><b>ACMP</b> (AC motor pump): electric. 1 and 2 in AUTO back up the EDP; 3A runs all the time, 3B helps at high demand.</li><li><b>Reservoir</b>: pressurised so that the pumps never suck vapour or air (cavitation). Check its quantity with the gear down and the accumulators charged.</li><li><b>Accumulator</b>: nitrogen pre-charge behind a piston. Damps pressure surges, covers short peaks and holds pressure for the parking brake.</li><li><b>Priority valve</b>: at low pressure it cuts off less important users so that the flight controls keep what is left.</li></ul>`,
    acts: [['t:3', 'Pump 3A on'], ['t:9', 'Engine 1 starts'], ['t:23', 'Engine 2 starts'], ['t:38', 'Control check']],
    x: 'Reservoirs are pressurised to prevent pump cavitation. Accumulator: stores pressure (nitrogen pre-charge), damps surges, parking and emergency brake. The priority valve protects the essential users at low pressure.',
    q: { q: 'Why is a hydraulic reservoir pressurised?', a: ['To prevent cavitation at the pump inlet', 'To raise the system pressure', 'To cool the fluid', 'To store energy for the brakes'], c: 0, why: 'Pressure on the reservoir pushes fluid to the pump inlet, so no bubbles form at altitude. The system pressure comes from the pumps.' } },
  { t: 'PTU: power across, fluid stays', s: 'Engine 2 fails after take-off',
    set: { mode: 'hyd', hyd: 'eng2', t: 0, view: 'bay' },
    b: `<p>Engine 2 fails right after take-off. System 2 still has to retract the gear.</p>
<ul><li>EDP 2 slows down with the engine. Electric pump 2 was already running in AUTO (flaps out) and holds the pressure, but it is small.</li><li>The <b>PTU</b> (power transfer unit) is a hydraulic motor in system 1 on one shaft with a pump in system 2. It moves <b>power</b>, not fluid, from one system into the other.</li><li>Electric pump and PTU together retract the gear. Watch the pressure of system 2 dip and recover.</li><li>The PTU does not run if the driving system is low on fluid: it would only help a leak empty it.</li></ul>`,
    acts: [['t:3', 'Engine 2 fails'], ['t:12', 'Gear up'], ['view:bay', 'PTU and pumps'], ['view:gear', 'Gear']],
    x: 'A PTU transfers hydraulic power between two systems without transferring fluid (motor driven by one system, pump in the other, common shaft).',
    q: { q: 'What does a power transfer unit (PTU) do?', a: ['It transfers power from one hydraulic system to another, without fluid passing between them', 'It moves fluid from the fuller reservoir to the emptier one', 'It converts electrical power into hydraulic power', 'It connects two systems so that they share one reservoir'], c: 0, why: 'A motor and a pump on a common shaft: the fluids of the two systems stay separate.' } },
  { t: 'A leak: quantity first', s: 'LO QTY before LO PRESS',
    set: { mode: 'hyd', hyd: 'leak', t: 0, view: 'all' },
    b: `<p>A pipe of system 1 in the left wing leaks.</p>
<ul><li>The pumps hold the pressure as long as there is fluid: the <b>quantity</b> falls first. HYD 1 LO QTY is the early warning.</li><li>When the reservoir is empty the pumps suck air and the <b>pressure collapses</b>: HYD 1 LO PRESS. The pumps are switched off so that they do not run dry and overheat.</li><li>Systems 2 and 3 fly the aircraft. Lost: what only system 1 drives (outboard brakes, reverser 1) and half of the spoilers. The landing distance grows.</li><li>Hydraulic <b>fuses</b> in some lines close at a sudden large flow and keep the rest of the fluid in the system.</li></ul>`,
    acts: [['t:80', 'Quantity low'], ['t:100', 'Pressure lost'], ['tab:hyd', 'Who loses what']],
    x: 'A leak shows first as falling quantity with normal pressure, then as loss of pressure when the reservoir is empty. Pumps off to prevent overheating. Hydraulic fuses limit the loss after a burst line.',
    q: { q: 'A hydraulic system shows LO QTY but normal pressure. What is most likely?', a: ['A leak; the pressure will go when the reservoir is empty', 'A pump failure', 'A blocked filter', 'A failed priority valve'], c: 0, why: 'The pumps keep the pressure while fluid is left, so the quantity drops first.' } },
  { t: 'Both engines out: the RAT', s: 'System 3 alone',
    set: { mode: 'hyd', hyd: 'dual', t: 0, view: 'rat' },
    b: `<p>Both engines flame out. Windmilling engines turn too slowly to drive the EDPs or the generators.</p>
<ul><li>All pumps stop: systems 1 and 2 fall to zero, the accumulators bridge only a few seconds.</li><li>The <b>RAT</b> (ram air turbine) swings out by itself into the airflow when both AC buses are lost. Here it drives a generator: it powers the essential bus and with it electric pump <b>3A</b>.</li><li>System 3 alone keeps the flight controls. No spoilers, no normal gear extension (free fall), brakes from the accumulator only.</li><li>The RAT needs airspeed: its power falls off at low speed.</li></ul>`,
    acts: [['t:5', 'RAT deploys'], ['t:13', 'System 3 back'], ['view:rat', 'RAT'], ['tab:elec', 'Electrics']],
    x: 'The RAT deploys automatically on loss of all AC power (or both engines). Driven by the airflow, it powers essential electrics and/or a hydraulic pump. It needs a minimum airspeed.',
    q: { q: 'After a dual engine flame-out the RAT is out. What does it supply in this model?', a: ['The AC essential bus, which runs electric hydraulic pump 3A', 'Both AC buses and all pumps', 'Hydraulic system 1 directly', 'Only the batteries'], c: 0, why: 'Its power is limited: essential loads only. System 3 keeps the flight controls.' } },

  { g: 'Landing gear and brakes' },
  { t: 'Retraction and indications', s: 'Green, red and no light',
    set: { mode: 'gear', gear: 'up', t: 0, view: 'side' },
    b: `<p>Positive climb, gear up. Watch the lights on the gear page.</p>
<ul><li><b>Three green</b>: each gear down and locked. <b>Red</b>: gear in transit, or gear and lever disagree. <b>No light</b>: up and locked.</li><li>Sequence: downlocks release, doors open, gear swings up (mains inwards into the belly, nose forwards), uplocks catch, doors close.</li><li>The spinning main wheels are braked before they enter the wheel wells; the nose wheels stop against snubbers.</li><li>On the ground <b>weight-on-wheels</b> (squat) switches lock the lever: the gear cannot be retracted with weight on the wheels.</li></ul>`,
    acts: [['t:1', 'Lever up'], ['t:9.2', 'Up and locked'], ['view:nose', 'Nose gear'], ['view:main', 'Main gear']],
    x: 'Green = down and locked; red = in transit or disagreement; no light = up and locked. Weight-on-wheels switches prevent retraction on the ground and switch many systems between ground and flight mode.',
    q: { q: 'During retraction a red gear light is on. What does it mean?', a: ['The gear is in transit or does not agree with the lever', 'The gear is down and locked', 'The gear is up and locked', 'The doors are closed'], c: 0, why: 'Red during the movement is normal; a red light that stays means a disagreement.' } },
  { t: 'Extension and the locks', s: 'Three green means locked',
    set: { mode: 'gear', gear: 'down', t: 0, view: 'main' },
    b: `<p>On the approach the lever goes down.</p>
<ul><li>Hydraulic pressure opens the <b>uplocks</b> and the doors, then extends the gear. Gravity helps; restrictors limit the speed.</li><li>The <b>downlocks</b> are mechanical: a side brace goes over centre. Once locked it holds without any pressure.</li><li>Three green means <b>down and locked</b>, not just down. A gear that is down but unlocked can fold at touch-down.</li><li>A warning sounds if the gear is not down and locked with landing flaps or with the thrust at idle close to the ground.</li></ul>`,
    acts: [['t:1', 'Lever down'], ['t:9.9', 'Three green'], ['view:main', 'Main gear'], ['view:nose', 'Nose gear']],
    x: 'Downlocks are mechanical (over-centre brace) and hold without hydraulic pressure. Gear warning: not down and locked with landing flaps, or thrust at idle near the ground.',
    q: { q: 'What holds the main gear down after extension?', a: ['A mechanical lock (over-centre side brace)', 'Continuous hydraulic pressure', 'The weight of the aircraft', 'Nitrogen in the shock absorber'], c: 0, why: 'The over-centre lock holds by geometry and springs. No pressure is needed.' } },
  { t: 'Free fall extension', s: 'Gravity and airflow',
    set: { mode: 'gear', gear: 'free', t: 0, view: 'nose' },
    b: `<p>Hydraulic system 2 is lost: no pressure for the gear.</p>
<ul><li>The lever alone does nothing: the uplocks need pressure to open.</li><li>The <b>free-fall</b> (alternate) handle releases the uplocks and the door locks mechanically. Gravity pulls the gear down.</li><li>The nose gear retracts <b>forwards</b>: in free fall the airflow pushes it out and into its lock. Springs push the main-gear braces over centre.</li><li>The doors stay open and the gear cannot be retracted again: plan for more drag on a go-around.</li></ul>`,
    acts: [['t:4', 'Pull the handle'], ['t:13.2', 'Three green'], ['view:nose', 'Nose gear in the airflow']],
    x: 'Alternate (free-fall) extension: uplocks released mechanically, gear extends by gravity and airflow (a forward-retracting nose gear is pushed out by the airflow), downlock springs. Normally no retraction afterwards.',
    q: { q: 'Why does a forward-retracting nose gear help a free-fall extension?', a: ['The airflow pushes it backwards into the extended position', 'It is lighter than the main gear', 'It has its own hydraulic accumulator', 'It extends before the doors open'], c: 0, why: 'It swings forwards to retract, so the airflow pushes it the other way: down and back.' } },
  { t: 'Anti-skid', s: 'Maximum friction without locking',
    set: { mode: 'gear', gear: 'land', ab: 'max', as: 'on', rwy: 'wet', t: 0, view: 'wheel' },
    b: `<p>Full braking on a wet runway. Watch the wheel speed (green) on the chart and the marks on the wheels.</p>
<ul><li>Tyre friction is highest at about <b>10–20 % slip</b>, not with the wheel locked. A locked wheel slides with less friction and cannot steer.</li><li>The <b>anti-skid</b> compares each wheel with a reference speed. When a wheel slows too fast it dumps the brake pressure, lets the wheel spin up and brakes again.</li><li><b>Touch-down protection</b>: no brake pressure until the wheels have spun up. <b>Locked-wheel protection</b> compares wheel pairs.</li><li>Without anti-skid the pilot must brake carefully: a locked wheel wears through the tyre in a second.</li></ul>`,
    acts: [['as:on', 'Anti-skid on'], ['as:off', 'Anti-skid off'], ['rwy:dry', 'Dry'], ['rwy:wet', 'Wet']],
    x: 'Anti-skid keeps the wheels near the slip of maximum friction (about 10–20 %) by releasing pressure when a wheel decelerates too fast. Touch-down protection: no braking before wheel spin-up. Without anti-skid: locked wheels, tyre burst.',
    q: { q: 'What is the main purpose of an anti-skid system?', a: ['Maximum braking friction without locking the wheels', 'A constant deceleration', 'To keep the brakes cool', 'To allow braking before touch-down'], c: 0, why: 'A constant deceleration is the job of the autobrake. The anti-skid controls the slip.' } },
  { t: 'Autobrake and hot brakes', s: 'A deceleration, not a pressure',
    set: { mode: 'gear', gear: 'land', ab: 'lo', as: 'on', rwy: 'dry', t: 0, view: 'side' },
    b: `<p>The autobrake holds a selected deceleration, not a brake pressure.</p>
<ul><li><b>LO, MED, HI</b>: each a deceleration. LO on a long dry runway saves brakes; HI for short or slippery runways.</li><li>It starts after touch-down when the wheels have spun up and the ground spoilers are out. With reverse thrust it simply brakes less.</li><li><b>RTO</b> (take-off): full braking if the thrust levers are closed above a set speed.</li><li>Pedals or thrust levers forward disconnect it. It needs the anti-skid.</li><li>Brakes turn the kinetic energy into heat. <b>Fusible plugs</b> in the wheels melt and let the tyre down before it can burst.</li></ul>`,
    acts: [['ab:lo', 'LO'], ['ab:med', 'MED'], ['ab:hi', 'HI'], ['ab:max', 'Manual max']],
    x: 'Autobrake: constant deceleration (not pressure), disconnected by pedal input or thrust levers forward, needs anti-skid. RTO mode for rejected take-off. Fusible plugs deflate an overheated tyre.',
    q: { q: 'During a landing with autobrake MED the crew selects reverse thrust. What happens?', a: ['The autobrake reduces the brake pressure and keeps the same deceleration', 'The autobrake disconnects', 'The deceleration doubles', 'The anti-skid switches off'], c: 0, why: 'The autobrake controls deceleration: more help from the reversers means less brake pressure.' } },
  { t: 'Aquaplaning', s: '9 √p and 7.7 √p',
    set: { mode: 'gear', gear: 'land', ab: 'med', as: 'on', rwy: 'flood', t: 0, view: 'wheel' },
    b: `<p>A flooded runway: a wedge of water under the tyres.</p>
<ul><li><b>Dynamic aquaplaning</b> starts at about <b>9 √p</b> knots (p = tyre pressure in psi). Here 180 psi: about 121 kt.</li><li>A wheel that is not yet turning (at touch-down) aquaplanes down to <b>7.7 √p</b>: here about 103 kt. Touch-down on a flooded runway is the worst case.</li><li>The wheels cannot spin up, so the anti-skid keeps the brakes off. Only drag slows the aircraft until the tyres touch the runway again.</li><li><b>Viscous</b> aquaplaning (thin film on a smooth surface) and <b>reverted rubber</b> (a locked tyre melts, steam lifts it) happen at lower speeds.</li></ul>`,
    acts: [['rwy:flood', 'Flooded'], ['rwy:wet', 'Wet'], ['rwy:dry', 'Dry'], ['tab:gear', 'See the chart']],
    x: 'Dynamic aquaplaning ≈ 9 √p kt (rotating tyre, p in psi), ≈ 7.7 √p kt for a non-rotating tyre at touch-down. Higher tyre pressure → higher aquaplaning speed.',
    q: { q: 'Tyre pressure 144 psi. Above about which speed can a rotating tyre aquaplane?', a: ['108 kt', '92 kt', '144 kt', '130 kt'], c: 0, why: '9 × √144 = 9 × 12 = 108 kt. For a non-rotating tyre 7.7 × 12 ≈ 92 kt.' } },

  { g: 'Electrics' },
  { t: 'AC, DC and the buses', s: 'From a cold aircraft to the APU',
    set: { mode: 'elec', elec: 'ground', t: 0, view: 'ebay' },
    b: `<p>A cold aircraft gets power, step by step.</p>
<ul><li><b>AC</b> 115 V, 400 Hz, three phases, from the generators: for big loads such as pumps, galleys and heating. 400 Hz makes transformers and motors small and light.</li><li><b>DC</b> 28 V for avionics and control. <b>TRUs</b> (transformer rectifier units) make it from AC. The <b>batteries</b> (24 V) keep the DC essential bus alive and start the APU.</li><li>A <b>static inverter</b> makes AC from DC for the standby bus when no generator runs.</li><li><b>Buses</b> distribute the power. Essential buses carry what is needed to fly and can take power from several sources.</li></ul>`,
    acts: [['t:1', 'Battery on'], ['t:6', 'Ground power'], ['t:16', 'APU start'], ['t:42', 'APU generator']],
    x: 'AC 115/200 V 400 Hz; DC 28 V from TRUs (transformer rectifier units); static inverter DC → AC for the essential AC bus; batteries for APU start and emergency.',
    q: { q: 'Which unit converts AC into DC in an airliner?', a: ['The transformer rectifier unit (TRU)', 'The static inverter', 'The constant speed drive', 'The generator control unit'], c: 0, why: 'The static inverter does the opposite: DC to AC.' } },
  { t: 'IDG: constant speed, constant frequency', s: 'Own generator first',
    set: { mode: 'elec', elec: 'engines', t: 0, view: 'idg' },
    b: `<p>The generator must give <b>400 Hz</b> whatever the engine does, and the frequency depends on how fast the generator turns.</p>
<ul><li>The <b>IDG</b> (integrated drive generator) combines a <b>constant speed drive</b> (CSD, a hydro-mechanical gearbox) and the generator in one unit with its own oil.</li><li>Move N2 below the electrical page: with the CSD the frequency stays at 400 Hz; without, it would follow the engine.</li><li>The voltage is held by the <b>generator control unit</b> through the field current. It also takes a faulty generator off the bus.</li><li>Each bus takes its own IDG first, then the APU, then ground power, then the other IDG. The generators are not paralleled: each feeds its own side.</li></ul>`,
    acts: [['n2:55', 'N2 55 %'], ['n2:95', 'N2 95 %'], ['t:22', 'IDG 1 online'], ['t:44', 'IDG 2 online']],
    x: 'The CSD keeps the generator speed, and so the frequency (400 Hz), constant while the engine speed varies; IDG = CSD + generator. Voltage is controlled by the GCU through the field excitation.',
    q: { q: 'What does the constant speed drive keep constant?', a: ['The frequency of the generator output', 'The voltage of the generator output', 'The load on the generator', 'The engine N2'], c: 0, why: 'Constant speed means constant frequency. The voltage is controlled by the generator control unit.' } },
  { t: 'Generator failure: transfer and shedding', s: 'IDG disconnect, APU in flight',
    set: { mode: 'elec', elec: 'idg', t: 0, view: 'idg' },
    b: `<p>IDG 1 overheats in cruise.</p>
<ul><li>The crew <b>disconnects</b> the IDG: a dog clutch separates it from the engine gearbox. Only maintenance can reconnect it, on the ground.</li><li>Disconnect only with the engine running, and hold the switch only briefly.</li><li>AC BUS 1 transfers automatically to IDG 2: one generator for both sides. To protect it the <b>galleys are shed</b>.</li><li>The APU is started in flight and gives a second generator again.</li></ul>`,
    acts: [['t:8', 'IDG 1 OIL'], ['t:10', 'Disconnect'], ['t:50', 'APU generator']],
    x: 'IDG disconnect (high oil temperature, low oil pressure) is mechanical and cannot be reset in flight. Automatic bus transfer to the remaining source; load shedding (galleys) with only one generator.',
    q: { q: 'After an IDG has been disconnected in flight, how can it be reconnected?', a: ['Only on the ground', 'With the reset switch after it has cooled', 'Automatically when the oil is cool', 'By restarting the engine'], c: 0, why: 'The disconnect mechanism can only be reset on the ground with the engine stopped.' } },
  { t: 'Emergency: batteries and RAT', s: 'Only what you need to fly',
    set: { mode: 'elec', elec: 'emer', t: 0, view: 'rat' },
    b: `<p>All generators are lost.</p>
<ul><li>At once the <b>batteries</b> take over the DC essential bus and the <b>static inverter</b> feeds the AC standby bus. Battery time is limited (typically designed for at least 30 minutes of essential loads).</li><li>The <b>RAT</b> deploys automatically and after a few seconds powers the AC essential bus; the essential TRU feeds the DC essential bus.</li><li>Everything else is shed: AC and DC buses 1 and 2, galleys, cabin.</li><li>The essential buses keep one set of displays, a radio, navigation and essential lights.</li></ul>`,
    acts: [['t:5', 'AC lost'], ['t:13.5', 'RAT online'], ['view:rat', 'RAT'], ['view:ebay', 'Batteries']],
    x: 'Loss of all generators: batteries and static inverter feed the essential buses, the RAT deploys and powers essential AC, all non-essential buses are shed.',
    q: { q: 'All generators fail. What powers the AC standby bus before the RAT is online?', a: ['The batteries through the static inverter', 'The TRUs', 'The APU battery charger', 'Nothing until the RAT is online'], c: 0, why: 'TRUs need AC. The static inverter makes AC from the batteries.' } },

  { g: 'Fuel' },
  { t: 'Tanks, pumps and Jet A-1', s: 'Integral tanks, collector, ejector',
    set: { mode: 'fuel', fuel: 'normal', t: 600, view: 'top' },
    b: `<p>The fuel sits in the wings between the front and rear spar: <b>integral tanks</b>, the structure itself is the tank.</p>
<ul><li>A <b>collector tank</b> at the wing root holds the pumps. <b>Ejector (jet) pumps</b> without moving parts keep it full: a jet of fuel under pressure drags more fuel along.</li><li>Two electric <b>boost pumps</b> per side push fuel to the engine; the engine-driven pump then raises the pressure. Without boost pumps the engine can still suck fuel (suction feed), at risk of vapour at altitude.</li><li>Fuel in the wings relieves the wing root (bending relief): one reason for the maximum zero fuel mass.</li><li><b>Jet A-1</b>: freezing point at most <b>−47 °C</b>, density about <b>0.8 kg/l</b>, rising as it gets colder. Quantity is shown as mass: capacitance probes plus a densitometer.</li></ul>`,
    acts: [['view:top', 'From above'], ['view:wing', 'Left wing'], ['t:1800', '30 minutes later']],
    x: 'Jet A-1: freezing point max −47 °C, density ≈ 0.8 kg/l. Ejector pumps: no moving parts, motive flow. Boost pumps prevent vapour lock and cavitation; suction feed possible. Fuel quantity indicated as mass.',
    q: { q: 'How does an ejector (jet) pump work?', a: ['A motive flow of fuel under pressure drags more fuel along', 'An electric motor turns an impeller', 'The engine gearbox drives it', 'Bleed air pushes the fuel'], c: 0, why: 'It has no moving parts: the high-speed jet entrains the surrounding fuel.' } },
  { t: 'Imbalance and crossfeed', s: 'Pumps off on the light side',
    set: { mode: 'fuel', fuel: 'xfeed', t: 0, view: 'top' },
    b: `<p>Engine 2 has been shut down. Engine 1 alone burns from the left wing, the right wing stays full.</p>
<ul><li>The <b>imbalance</b> between the wings must stay within a limit (structure and roll control). Here the caution comes at 360 kg.</li><li>The crew opens the <b>crossfeed</b> and switches the pumps of the <b>light</b> side off. The heavy side now feeds the running engine.</li><li>When the wings are level again: crossfeed closed, pumps on.</li><li>Before crossfeeding always ask: <b>could it be a leak?</b></li></ul>`,
    acts: [['t:840', 'FUEL IMBALANCE'], ['t:900', 'Crossfeed open'], ['t:1800', 'Balanced'], ['view:xfeed', 'Crossfeed valve']],
    x: 'To correct an imbalance: crossfeed open, boost pumps of the LIGHT side off, so that the heavy side feeds. Only after a leak has been excluded.',
    q: { q: 'The left wing is 500 kg lighter than the right. What is the correct crossfeed action (no leak)?', a: ['Crossfeed open, left pumps off', 'Crossfeed open, right pumps off', 'Crossfeed closed, left pumps off', 'Crossfeed open, all pumps off'], c: 0, why: 'The heavy right side must feed, so the pumps of the light left side are switched off.' } },
  { t: 'A fuel leak: no crossfeed', s: 'Fuel on board + used ≠ departure',
    set: { mode: 'fuel', fuel: 'leak', t: 0, view: 'leak' },
    b: `<p>Fuel leaks at the left pylon, upstream of the flowmeter.</p>
<ul><li>The flowmeter does not see the lost fuel, so <b>fuel used</b> looks normal. But <b>fuel on board + fuel used</b> becomes smaller than the fuel at departure. Doing that check regularly finds leaks.</li><li>The left wing goes down faster: it looks like an imbalance.</li><li>Opening the crossfeed now would pump the fuel of the good wing into the leak.</li><li>If the leak is on the engine side, shut the engine down with the fire handle: the fuel shutoff valve stops the leak. Land at the nearest suitable airport.</li></ul>`,
    acts: [['t:300', 'Leak starts'], ['t:995', 'Check does not add up'], ['t:1235', 'Engine 1 shut down'], ['view:leak', 'The leak']],
    x: 'Leak check: fuel on board + fuel used < fuel at departure, or an unexpected imbalance. With a suspected leak do NOT crossfeed. Leak at the engine: shut it down (fuel shutoff valve).',
    q: { q: 'Fuel on board plus fuel used is 400 kg less than at departure and one wing is lighter. What is likely, and what must you avoid?', a: ['A leak; do not open the crossfeed', 'A faulty flowmeter; open the crossfeed', 'Uneven engine burn; open the crossfeed', 'A density error; no action'], c: 0, why: 'Missing fuel that the flowmeters did not count is a leak. Crossfeeding would lose the fuel of the good side too.' } },

  { g: 'Fire protection' },
  { t: 'Detection: two loops', s: 'AND logic against false warnings',
    set: { mode: 'fire', fire: 'eng', t: 0, view: 'eng' },
    b: `<p>Each engine has <b>two detection loops</b> (A and B) around the hot section.</p>
<ul><li>A loop is a thin tube: its resistance or capacitance changes with heat (continuous loop with a eutectic salt), or a gas inside expands and closes a pressure switch (pneumatic).</li><li><b>AND logic</b>: the warning comes only when both loops detect, which avoids false warnings. If one loop fails, the system works on the other one alone.</li><li>Fire warning: <b>bell</b>, red master warning, the <b>fire handle lights up</b>.</li><li>Fire classes: <b>A</b> solids, <b>B</b> liquids, <b>C</b> gases, <b>D</b> metals.</li></ul>`,
    acts: [['t:2', 'Fire starts'], ['t:3.6', 'Both loops'], ['view:eng', 'Engine 1'], ['tab:fire', 'Fire panel']],
    x: 'Dual-loop detection with AND logic (both loops must detect); single-loop operation after a loop fault. The fire test checks loops and warnings. Classes: A solids, B liquids, C gases, D metals.',
    q: { q: 'Why do engine fire detection systems use two loops with AND logic?', a: ['To prevent false fire warnings', 'To detect a fire twice as fast', 'To cover two engines', 'To discharge both bottles'], c: 0, why: 'One faulty loop alone cannot cause a fire warning.' } },
  { t: 'Engine fire: handle and bottles', s: 'Isolate, then extinguish',
    set: { mode: 'fire', fire: 'eng', t: 6, view: 'eng' },
    b: `<p>Confirm, idle, shut down, pull the handle, discharge.</p>
<ul><li><b>Thrust lever idle, engine off</b>: both pilots confirm which engine.</li><li><b>Pulling the fire handle</b> closes the fuel shutoff valve, the hydraulic shutoff valve (EDP 1), the bleed valve, trips the generator (IDG 1) and arms the bottles. System 1 keeps pressure from its electric pump; AC BUS 1 moves to IDG 2.</li><li>Turning the handle <b>discharges bottle A</b>. If the warning is still on after about 30 s, <b>bottle B</b>. Both bottles can serve either engine.</li><li>The agent is traditionally <b>Halon 1301</b>.</li></ul>`,
    acts: [['t:10', 'Handle pulled'], ['t:12.5', 'Bottle A'], ['t:42.5', 'Bottle B'], ['view:bottles', 'The bottles']],
    x: 'Fire handle: closes the fuel (LP), hydraulic and bleed shutoff valves, trips the generator, arms the extinguisher squibs. Second shot after about 30 s if the warning persists.',
    q: { q: 'What does pulling the engine fire handle do?', a: ['It closes the fuel, hydraulic and bleed valves of that engine and arms the bottles', 'It discharges both bottles into the engine', 'It shuts down both engines', 'It starts the APU'], c: 0, why: 'Pulling isolates the engine. Discharging is a separate action (turning the handle).' } },
  { t: 'APU fire and cargo smoke', s: 'Automatic on the ground, metered in the hold',
    set: { mode: 'fire', fire: 'cargo', t: 0, view: 'cargo' },
    b: `<p>Two more fire zones, each with its own logic.</p>
<ul><li><b>APU</b>: on the ground it shuts down and discharges its bottle by itself; a horn at the nose gear warns the ground crew.</li><li><b>Cargo holds</b> class C (CS 25.857): smoke detection, a built-in extinguisher, ventilation control. Smoke detectors, because a suitcase smoulders before it burns.</li><li>A <b>high-rate</b> bottle brings the agent up quickly (about 5 %), a <b>low-rate</b> bottle then meters it to hold about 3 % for typically 60 minutes or more. That time limits how far the aircraft may fly from an airport.</li><li>Ventilation off, so the agent stays in the hold. Divert.</li></ul>`,
    acts: [['fire:apu', 'APU fire'], ['fire:cargo', 'Cargo smoke'], ['t:32', 'High rate'], ['t:300', 'Low rate']],
    x: 'Class C cargo compartment: smoke or fire detection, built-in extinguishing, ventilation control. High-rate discharge to knock down, then low-rate metering for the certified time. APU fire on the ground: automatic shutdown and discharge.',
    q: { q: 'Why does a low-rate bottle follow the high-rate bottle in a cargo fire?', a: ['To keep the agent concentration high enough until landing', 'To cool the high-rate bottle', 'To test the second bottle', 'To blow the smoke out of the hold'], c: 0, why: 'The hold leaks a little; the metered flow keeps the concentration above the minimum until the aircraft is on the ground.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1;
let LES = null;
function buildLessons() {
  // Lektionen «Schritt für Schritt» im gemeinsamen Rahmen (Dejan, 13.12.2026): Liste mit Fortschritt, Schritte, Back/Next
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'systeme-e195', open: setupLesson, act, isActive });
}
// stellt das Modell für Lektion k ein (die Anzeige macht Rahmen.lessons)
function setupLesson(k) {
  curLes = k;
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of ['hyd', 'gear', 'ab', 'as', 'rwy', 'elec', 'fuel', 'fire']) if (s[n] !== undefined) S[n] = s[n];
  setMode(s.mode, s.t || 0, s.view || 'all');
  S.play = s.play !== 0; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Welche Knöpfe gerade gelten (Häkchen in «Try it»)
function isActive(c) {
  const [k, v] = c.split(':');
  if (k === 'view') return S.view === v;
  if (k === 'as' || k === 'ab' || k === 'rwy') return S.mode === 'gear' && S.gear === 'land' && S[k] === v;
  if (k === 'n2') return Math.round(S.n2 * 100) === +v;
  if (k === 'fire' || k === 'hyd' || k === 'gear' || k === 'elec' || k === 'fuel') return S.mode === k && S[k] === v;
  if (k === 'flow') return S.flow === (v === '1');
  return false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'flow') { S.flow = v === '1'; changed(); syncUi(); return; }
  if (k === 'n2') { S.n2 = +v / 100; changed(); syncUi(); return; }
  if (k === 'hyd' || k === 'elec' || k === 'fuel' || k === 'fire') { S[k] = v; setMode(k, 0, DEF_VIEW[k][v] || 'all'); }
  else if (k === 'gear') { S.gear = v; setMode('gear', 0, DEF_VIEW.gear[v]); }
  else if (k === 'ab' || k === 'as' || k === 'rwy') { S[k] = v; if (k === 'as' && v === 'off') S.ab = 'max'; if (k === 'ab' && v !== 'max') S.as = 'on'; S.gear = 'land'; setMode('gear', 0, S.mode === 'gear' ? S.view : 'wheel'); }
  S.play = true; syncUi();
}
