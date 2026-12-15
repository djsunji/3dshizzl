// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 021 (Hydraulik, Fahrwerk, Räder, Reifen, Bremsen, Elektrik, Treibstoff, Feuerschutz),
// Regeln aus CS-25 (25.729, 25.735, 25.857, 25.1351, 25.1195–25.1203). Aufbau der Systeme wie bei der A320-Familie.
const LESSONS = [
  { g: 'Hydraulics' },
  { t: 'Why hydraulics', s: 'Pascal, 3000 psi, three systems',
    set: { mode: 'hyd', hyd: 'start', t: 48, view: 'all' },
    b: `<p>No pilot can move the control surfaces of an 80-tonne airliner by muscle. A hydraulic system multiplies force: a pump makes pressure, a piston turns it into force.</p>
<ul><li><b>Pascal's law</b>: in a closed liquid the pressure acts equally in all directions. <b>Force = pressure × area</b>: 3000 psi on a piston of 10 in² gives 30,000 lbf (about 13.6 t).</li><li>A liquid hardly compresses: the piston moves at once and holds its position.</li><li>Fluid in airliners: <b>phosphate ester</b> (e.g. Skydrol, purple): fire resistant, but it attacks skin, paint and normal seals. Light aircraft use mineral oil (red). Never mix fluids: the seals swell and fail.</li><li>The A321 has <b>three independent systems</b>: <b>green</b>, <b>blue</b> and <b>yellow</b>. No fluid passes between them, so one leak can never empty all three. Every flight control surface is moved by at least two of them.</li></ul>`,
    acts: [['view:all', 'Whole aircraft'], ['view:bay', 'Reservoirs and pumps'], ['tab:hyd', 'Hydraulic page']],
    x: 'F = p × A. Phosphate ester fluid (Skydrol) is fire resistant but aggressive; seals must match the fluid, mixing fluids destroys seals. Redundancy through several independent systems.',
    q: { q: 'A hydraulic system works at 3000 psi. What force does an actuator with a piston area of 2 in² produce?', a: ['6,000 lbf', '1,500 lbf', '3,002 lbf', '600 lbf'], c: 0, why: 'Force = pressure × area = 3000 lb/in² × 2 in² = 6000 lbf.' } },
  { t: 'Pumps, reservoir and accumulator', s: 'How the three systems come alive',
    set: { mode: 'hyd', hyd: 'start', t: 0, view: 'bay' },
    b: `<p>An engine start on the ground, engine 2 first: the three systems come alive one after the other.</p>
<ul><li><b>Engine-driven pumps</b> on the gearboxes: engine 1 feeds <b>green</b>, engine 2 feeds <b>yellow</b>. They turn whenever the engine turns. Variable displacement: a pump delivers only the flow the users take, at constant pressure.</li><li><b>Blue</b> has an <b>electric pump</b>. In AUTO it runs as soon as one engine runs and AC power is there. Yellow has a second, electric pump for the ground and for the cargo doors.</li><li><b>Reservoir</b>: pressurised with bleed air so that the pumps never suck vapour or air (cavitation).</li><li><b>Accumulator</b>: nitrogen pre-charge behind a piston. Damps pressure surges, covers short peaks; the brake accumulator on yellow holds the parking brake.</li><li><b>Priority valve</b>: at low pressure it cuts off the heavy users (flaps, slats, gear) so that the flight controls keep what is left.</li></ul>`,
    acts: [['t:4', 'Engine 2 starts'], ['t:11', 'Blue pump on'], ['t:20', 'Engine 1: PTU test'], ['t:38', 'Control check']],
    x: 'Reservoirs are pressurised to prevent pump cavitation. Accumulator: stores pressure (nitrogen pre-charge), damps surges, parking and emergency brake. The priority valve protects the essential users at low pressure.',
    q: { q: 'Why is a hydraulic reservoir pressurised?', a: ['To prevent cavitation at the pump inlet', 'To raise the system pressure', 'To cool the fluid', 'To store energy for the brakes'], c: 0, why: 'Pressure on the reservoir pushes fluid to the pump inlet, so no bubbles form at altitude. The system pressure comes from the pumps.' } },
  { t: 'PTU: power across, fluid stays', s: 'Engine 1 fails after take-off',
    set: { mode: 'hyd', hyd: 'eng1', t: 0, view: 'bay' },
    b: `<p>Engine 1 fails right after take-off. The gear hangs on green, and green has just lost its only pump.</p>
<ul><li>The green engine-driven pump slows down with the engine: the green pressure falls.</li><li>The <b>PTU</b> (power transfer unit) is a hydraulic motor in one system on one shaft with a pump in the other. It moves <b>power</b>, not fluid. On the A321 it sits between green and yellow and works in <b>both directions</b>.</li><li>It starts by itself when the two pressures differ by more than <b>500 psi</b>. Here yellow drives it and green gets its pressure back.</li><li>The PTU alone retracts the gear, slower than the engine pump would. Watch the green pressure dip and recover.</li><li>On the ground it is inhibited between the two engine starts, and it tests itself when the second engine starts: that is the barking noise passengers hear.</li></ul>`,
    acts: [['t:3', 'Engine 1 fails'], ['t:12', 'Gear up'], ['view:bay', 'PTU and pumps'], ['view:gear', 'Gear']],
    x: 'A PTU transfers hydraulic power between two systems without transferring fluid (motor driven by one system, pump in the other, common shaft).',
    q: { q: 'What does a power transfer unit (PTU) do?', a: ['It transfers power from one hydraulic system to another, without fluid passing between them', 'It moves fluid from the fuller reservoir to the emptier one', 'It converts electrical power into hydraulic power', 'It connects two systems so that they share one reservoir'], c: 0, why: 'A motor and a pump on a common shaft: the fluids of the two systems stay separate.' } },
  { t: 'A leak: quantity first', s: 'RSVR LO LVL before SYS LO PR',
    set: { mode: 'hyd', hyd: 'leak', t: 0, view: 'all' },
    b: `<p>A green pipe in the left wing leaks.</p>
<ul><li>The pump holds the pressure as long as there is fluid: the <b>quantity</b> falls first. HYD G RSVR LO LVL is the early warning.</li><li>The crew switches the <b>PTU off</b> and the <b>engine 1 pump off</b>. A pump that sucks air runs dry and overheats; and the PTU would run flat out against an empty system and overheat yellow as well.</li><li>The green pressure then falls away: HYD G SYS LO PR.</li><li>Blue and yellow fly the aircraft. Lost with green: normal gear extension (use gravity), normal brakes (alternate brakes on yellow), reverser 1, spoilers 1 and 5. Slats and flaps move at half speed. The landing distance grows.</li><li>Hydraulic <b>fuses</b> in some lines close at a sudden large flow and keep the rest of the fluid in the system.</li></ul>`,
    acts: [['t:82', 'Low level'], ['t:88', 'PTU and pump off'], ['t:100', 'Pressure lost'], ['tab:hyd', 'Who loses what']],
    x: 'A leak shows first as falling quantity with normal pressure, then as loss of pressure when the reservoir is empty. Pumps off to prevent overheating. Hydraulic fuses limit the loss after a burst line.',
    q: { q: 'A hydraulic system shows a low reservoir level but normal pressure. What is most likely?', a: ['A leak; the pressure will go when the reservoir is empty', 'A pump failure', 'A blocked filter', 'A failed priority valve'], c: 0, why: 'The pumps keep the pressure while fluid is left, so the quantity drops first.' } },
  { t: 'Both engines out: the RAT', s: 'Blue alone',
    set: { mode: 'hyd', hyd: 'dual', t: 0, view: 'rat' },
    b: `<p>Both engines flame out. Windmilling engines turn too slowly to drive the pumps or the generators.</p>
<ul><li>Green and yellow lose their engine pumps and fall to zero; the accumulators bridge only a few seconds. With AC BUS 1 and 2 dead the blue electric pump stops too.</li><li>The <b>RAT</b> (ram air turbine) drops out of the belly fairing by itself when both AC buses are lost in flight. On the A321 it drives a <b>hydraulic pump in the blue system</b>: about 2500 psi.</li><li>Blue alone keeps ailerons, elevators, rudder and spoiler 3 alive, and it drives the <b>emergency generator</b> for the essential electrics.</li><li>No normal gear extension (gravity), brakes from the yellow accumulator only (about seven applications), no reversers.</li><li>The RAT needs airspeed: below about 140 kt its output collapses.</li></ul>`,
    acts: [['t:5', 'RAT deploys'], ['t:8.5', 'Blue back'], ['t:13', 'Emergency generator'], ['tab:elec', 'Electrics']],
    x: 'The RAT deploys automatically on loss of all AC power (or both engines). Driven by the airflow, it powers a hydraulic pump and/or a generator. It needs a minimum airspeed.',
    q: { q: 'After a dual engine flame-out the RAT of the A321 is out. What does it drive?', a: ['A pump in the blue hydraulic system, which also drives the emergency generator', 'Both AC buses directly', 'The green and yellow engine pumps', 'Only the batteries'], c: 0, why: 'The RAT is a hydraulic pump for blue. Blue powers the flight controls and a small hydraulic motor with the emergency generator.' } },

  { g: 'Landing gear and brakes' },
  { t: 'Retraction and indications', s: 'Green, red and no light',
    set: { mode: 'gear', gear: 'up', t: 0, view: 'side' },
    b: `<p>Positive climb, gear up. Watch the lights on the gear page.</p>
<ul><li><b>Green triangle</b>: that gear is down and locked. <b>Red UNLK</b>: the gear is not locked in the selected position (in transit, or a disagreement). <b>No light</b>: up and locked.</li><li>Sequence: the doors open, the downlocks release, the gear swings up (mains inwards into the belly, nose forwards), uplocks catch, the doors close. All of it on the <b>green</b> system.</li><li>The spinning main wheels are braked before they enter the wheel wells; the nose wheels stop against a brake band in the bay.</li><li>On the ground the lever cannot be moved up: <b>weight-on-wheels</b> sensing in the shock absorbers locks it.</li></ul>`,
    acts: [['t:1', 'Lever up'], ['t:9.2', 'Up and locked'], ['view:nose', 'Nose gear'], ['view:main', 'Main gear']],
    x: 'Green = down and locked; red = in transit or disagreement; no light = up and locked. Weight-on-wheels switches prevent retraction on the ground and switch many systems between ground and flight mode.',
    q: { q: 'During retraction a red gear light is on. What does it mean?', a: ['The gear is in transit or does not agree with the lever', 'The gear is down and locked', 'The gear is up and locked', 'The doors are closed'], c: 0, why: 'Red during the movement is normal; a red light that stays means a disagreement.' } },
  { t: 'Extension and the locks', s: 'Three green means locked',
    set: { mode: 'gear', gear: 'down', t: 0, view: 'main' },
    b: `<p>On the approach the lever goes down.</p>
<ul><li>Green pressure opens the doors and the <b>uplocks</b>, then extends the gear. Gravity helps; restrictors limit the speed. The big doors close again behind the extended gear.</li><li>The <b>downlocks</b> are mechanical: a lock stay on the side brace goes over centre and springs hold it. Once locked it stays locked without any pressure.</li><li>Three green means <b>down and locked</b>, not just down. A gear that is down but unlocked can fold at touch-down.</li><li>A red warning with a continuous chime comes if the gear is not down and locked close to the ground with landing flaps or low thrust.</li><li>Above 260 kt a safety valve takes the green pressure away from the gear.</li></ul>`,
    acts: [['t:1', 'Lever down'], ['t:9.9', 'Three green'], ['view:main', 'Main gear'], ['view:nose', 'Nose gear']],
    x: 'Downlocks are mechanical (over-centre brace) and hold without hydraulic pressure. Gear warning: not down and locked with landing flaps, or thrust at idle near the ground.',
    q: { q: 'What holds the main gear down after extension?', a: ['A mechanical lock (over-centre side brace)', 'Continuous hydraulic pressure', 'The weight of the aircraft', 'Nitrogen in the shock absorber'], c: 0, why: 'The over-centre lock holds by geometry and springs. No pressure is needed.' } },
  { t: 'Gravity extension', s: 'Three turns of the crank',
    set: { mode: 'gear', gear: 'free', t: 0, view: 'nose' },
    b: `<p>The green system is lost: no pressure for the gear.</p>
<ul><li>The lever alone does nothing: the uplocks need pressure to open.</li><li>The <b>gravity extension crank</b> on the pedestal, three turns clockwise: it shuts the gear off from the hydraulics and releases the door locks and the uplocks mechanically. Gravity pulls the gear down.</li><li>The nose gear retracts <b>forwards</b>: falling free, the airflow pushes it out and into its lock. Springs push the main-gear lock stays over centre.</li><li>The doors stay open and the gear cannot be retracted again: plan for more drag on a go-around.</li></ul>`,
    acts: [['t:4', 'Turn the crank'], ['t:13.2', 'Three green'], ['view:nose', 'Nose gear in the airflow']],
    x: 'Alternate (free-fall) extension: uplocks released mechanically, gear extends by gravity and airflow (a forward-retracting nose gear is pushed out by the airflow), downlock springs. Normally no retraction afterwards.',
    q: { q: 'Why does a forward-retracting nose gear help a free-fall extension?', a: ['The airflow pushes it backwards into the extended position', 'It is lighter than the main gear', 'It has its own hydraulic accumulator', 'It extends before the doors open'], c: 0, why: 'It swings forwards to retract, so the airflow pushes it the other way: down and back.' } },
  { t: 'Anti-skid', s: 'Maximum friction without locking',
    set: { mode: 'gear', gear: 'land', ab: 'max', as: 'on', rwy: 'wet', t: 0, view: 'wheel' },
    b: `<p>Full braking on a wet runway. Watch the wheel speed (green) on the chart and the marks on the wheels.</p>
<ul><li>Tyre friction is highest at about <b>10–20 % slip</b>, not with the wheel locked. A locked wheel slides with less friction and cannot steer.</li><li>The <b>anti-skid</b> compares each wheel with a reference speed. When a wheel slows too fast it dumps the brake pressure, lets the wheel spin up and brakes again.</li><li><b>Touch-down protection</b>: no brake pressure until the wheels have spun up.</li><li>Normal brakes work on green with anti-skid. The alternate brakes on yellow keep the anti-skid as long as yellow has pressure; on the accumulator alone it is gone.</li><li>Without anti-skid the pilot must brake carefully (on the Airbus at most 1000 psi): a locked wheel wears through the tyre in a second.</li></ul>`,
    acts: [['as:on', 'Anti-skid on'], ['as:off', 'Anti-skid off'], ['rwy:dry', 'Dry'], ['rwy:wet', 'Wet']],
    x: 'Anti-skid keeps the wheels near the slip of maximum friction (about 10–20 %) by releasing pressure when a wheel decelerates too fast. Touch-down protection: no braking before wheel spin-up. Without anti-skid: locked wheels, tyre burst.',
    q: { q: 'What is the main purpose of an anti-skid system?', a: ['Maximum braking friction without locking the wheels', 'A constant deceleration', 'To keep the brakes cool', 'To allow braking before touch-down'], c: 0, why: 'A constant deceleration is the job of the autobrake. The anti-skid controls the slip.' } },
  { t: 'Autobrake and hot brakes', s: 'A deceleration, not a pressure',
    set: { mode: 'gear', gear: 'land', ab: 'lo', as: 'on', rwy: 'dry', t: 0, view: 'side' },
    b: `<p>The autobrake holds a selected deceleration, not a brake pressure.</p>
<ul><li><b>LO</b> and <b>MED</b> for landing: about 1.7 and 3 m/s². LO on a long dry runway saves brakes; MED for short or slippery runways.</li><li>It is triggered by the <b>ground spoilers</b> coming out after touch-down. With reverse thrust it simply brakes less.</li><li><b>MAX</b> is for take-off only: full braking as soon as the ground spoilers deploy in a rejected take-off.</li><li>Pressing a brake pedal disconnects it. It needs the anti-skid and green pressure.</li><li>Brakes turn the kinetic energy into heat: the wheel page warns above 300 °C. <b>Fusible plugs</b> in the wheels melt and let the tyre down before it can burst.</li></ul>`,
    acts: [['ab:lo', 'LO'], ['ab:med', 'MED'], ['ab:max', 'Manual max'], ['tab:gear', 'Wheel page']],
    x: 'Autobrake: constant deceleration (not pressure), disconnected by pedal input, needs anti-skid. RTO or MAX mode for rejected take-off. Fusible plugs deflate an overheated tyre.',
    q: { q: 'During a landing with autobrake MED the crew selects reverse thrust. What happens?', a: ['The autobrake reduces the brake pressure and keeps the same deceleration', 'The autobrake disconnects', 'The deceleration doubles', 'The anti-skid switches off'], c: 0, why: 'The autobrake controls deceleration: more help from the reversers means less brake pressure.' } },
  { t: 'Aquaplaning', s: '9 √p and 7.7 √p',
    set: { mode: 'gear', gear: 'land', ab: 'med', as: 'on', rwy: 'flood', t: 0, view: 'wheel' },
    b: `<p>A flooded runway: a wedge of water under the tyres.</p>
<ul><li><b>Dynamic aquaplaning</b> starts at about <b>9 √p</b> knots (p = tyre pressure in psi). Here 220 psi: about 133 kt.</li><li>A wheel that is not yet turning (at touch-down) aquaplanes down to <b>7.7 √p</b>: here about 114 kt. Touch-down on a flooded runway is the worst case.</li><li>The wheels cannot spin up, so the anti-skid keeps the brakes off. Only drag slows the aircraft until the tyres touch the runway again.</li><li><b>Viscous</b> aquaplaning (thin film on a smooth surface) and <b>reverted rubber</b> (a locked tyre melts, steam lifts it) happen at lower speeds.</li></ul>`,
    acts: [['rwy:flood', 'Flooded'], ['rwy:wet', 'Wet'], ['rwy:dry', 'Dry'], ['tab:gear', 'See the chart']],
    x: 'Dynamic aquaplaning ≈ 9 √p kt (rotating tyre, p in psi), ≈ 7.7 √p kt for a non-rotating tyre at touch-down. Higher tyre pressure → higher aquaplaning speed.',
    q: { q: 'Tyre pressure 144 psi. Above about which speed can a rotating tyre aquaplane?', a: ['108 kt', '92 kt', '144 kt', '130 kt'], c: 0, why: '9 × √144 = 9 × 12 = 108 kt. For a non-rotating tyre 7.7 × 12 ≈ 92 kt.' } },

  { g: 'Electrics' },
  { t: 'AC, DC and the buses', s: 'From a cold aircraft to the APU',
    set: { mode: 'elec', elec: 'ground', t: 0, view: 'ebay' },
    b: `<p>A cold aircraft gets power, step by step.</p>
<ul><li><b>AC</b> 115 V, 400 Hz, three phases, from the generators: for big loads such as pumps, galleys and heating. 400 Hz makes transformers and motors small and light.</li><li><b>DC</b> 28 V for avionics and control. <b>TRs</b> (transformer rectifiers) make it from AC. The two <b>batteries</b> hang on the DC BAT bus: they are charged from it, start the APU and keep the essential buses alive in an emergency.</li><li>A <b>static inverter</b> makes AC from battery 1 for a few essential loads when no generator runs.</li><li><b>Buses</b> distribute the power. AC BUS 1 feeds the AC essential bus and, through TR 1, the DC side; the essential buses can take power from several sources.</li><li>Priority for each AC bus: its own generator, then <b>external power</b>, then the APU generator, then the other engine generator.</li></ul>`,
    acts: [['t:1', 'Batteries on'], ['t:6', 'External power'], ['t:16', 'APU start'], ['t:48', 'EXT PWR off']],
    x: 'AC 115/200 V 400 Hz; DC 28 V from TRUs (transformer rectifier units); static inverter DC → AC for the essential AC bus; batteries for APU start and emergency.',
    q: { q: 'Which unit converts AC into DC in an airliner?', a: ['The transformer rectifier unit (TRU)', 'The static inverter', 'The constant speed drive', 'The generator control unit'], c: 0, why: 'The static inverter does the opposite: DC to AC.' } },
  { t: 'IDG: constant speed, constant frequency', s: 'Own generator first',
    set: { mode: 'elec', elec: 'engines', t: 0, view: 'idg' },
    b: `<p>The generator must give <b>400 Hz</b> whatever the engine does, and the frequency depends on how fast the generator turns.</p>
<ul><li>The <b>IDG</b> (integrated drive generator) combines a <b>constant speed drive</b> (CSD, a hydro-mechanical gearbox) and the generator in one unit with its own oil. Each engine drives one: GEN 1 and GEN 2, 90 kVA each.</li><li>Move N2 below the electrical page: with the CSD the frequency stays at 400 Hz; without, it would follow the engine.</li><li>The voltage is held by the <b>generator control unit</b> through the field current. It also takes a faulty generator off the bus.</li><li>Each bus takes its own generator first. The generators are never paralleled: each feeds its own side, and the bus tie contactors close only when one side has lost its source.</li></ul>`,
    acts: [['n2:55', 'N2 55 %'], ['n2:95', 'N2 95 %'], ['t:22', 'GEN 1 online'], ['t:44', 'GEN 2 online']],
    x: 'The CSD keeps the generator speed, and so the frequency (400 Hz), constant while the engine speed varies; IDG = CSD + generator. Voltage is controlled by the GCU through the field excitation.',
    q: { q: 'What does the constant speed drive keep constant?', a: ['The frequency of the generator output', 'The voltage of the generator output', 'The load on the generator', 'The engine N2'], c: 0, why: 'Constant speed means constant frequency. The voltage is controlled by the generator control unit.' } },
  { t: 'Generator failure: transfer and shedding', s: 'IDG disconnect, APU in flight',
    set: { mode: 'elec', elec: 'idg', t: 0, view: 'idg' },
    b: `<p>IDG 1 overheats in cruise.</p>
<ul><li>The crew <b>disconnects</b> the IDG with its guarded pushbutton: a clutch separates it from the engine gearbox. Only maintenance can reconnect it, on the ground.</li><li>Disconnect only with the engine running or windmilling, and press no longer than three seconds.</li><li>AC BUS 1 transfers automatically to GEN 2: one generator for both sides. To protect it the <b>main galley is shed</b>.</li><li>The APU is started in flight and gives a second generator again.</li></ul>`,
    acts: [['t:8', 'IDG 1 OIL OVHT'], ['t:10', 'Disconnect'], ['t:50', 'APU generator']],
    x: 'IDG disconnect (high oil temperature, low oil pressure) is mechanical and cannot be reset in flight. Automatic bus transfer to the remaining source; load shedding (galleys) with only one generator.',
    q: { q: 'After an IDG has been disconnected in flight, how can it be reconnected?', a: ['Only on the ground', 'With the reset switch after it has cooled', 'Automatically when the oil is cool', 'By restarting the engine'], c: 0, why: 'The disconnect mechanism can only be reset on the ground with the engine stopped.' } },
  { t: 'Emergency electrical configuration', s: 'Batteries, RAT, emergency generator',
    set: { mode: 'elec', elec: 'emer', t: 0, view: 'rat' },
    b: `<p>All generators are lost.</p>
<ul><li>At once <b>battery 2</b> feeds the DC essential bus and <b>battery 1</b>, through the <b>static inverter</b>, the most essential AC loads. Battery time is limited (designed for about 30 minutes of essential loads).</li><li>The <b>RAT</b> drops out by itself and pressurises the blue hydraulic system. Blue drives the <b>emergency generator</b>: after about eight seconds it powers the AC essential bus, and the ESS TR feeds the DC essential bus.</li><li>Everything else is shed: AC and DC buses 1 and 2, galleys, cabin.</li><li>The essential buses keep the captain's displays, one radio, navigation and essential lights.</li><li>On the approach the emergency generator drops off when the gear comes down on older aircraft and the batteries take over again for the landing.</li></ul>`,
    acts: [['t:5', 'AC lost'], ['t:13.5', 'Emergency generator'], ['view:rat', 'RAT'], ['view:ebay', 'Batteries']],
    x: 'Loss of all generators: batteries and static inverter feed the essential buses, the RAT deploys and powers essential AC, all non-essential buses are shed.',
    q: { q: 'All generators fail. What powers the essential AC loads before the emergency generator is online?', a: ['A battery through the static inverter', 'The TRs', 'The APU battery charger', 'Nothing until the emergency generator is online'], c: 0, why: 'TRs need AC. The static inverter makes AC from a battery.' } },

  { g: 'Fuel' },
  { t: 'Tanks, pumps and Jet A-1', s: 'Wing tanks, centre tank, jet pumps',
    set: { mode: 'fuel', fuel: 'normal', t: 600, view: 'top' },
    b: `<p>The fuel sits in the wings between the front and rear spar and in the wing centre box: <b>integral tanks</b>, the structure itself is the tank.</p>
<ul><li>The A321 has one tank in each wing and a <b>centre tank</b>. The engines are fed <b>only from the wing tanks</b>.</li><li>Two electric <b>pumps</b> in each wing tank push fuel to the engine; the engine-driven pump then raises the pressure. Without tank pumps the engine can still suck fuel (gravity feed), at risk of vapour at altitude.</li><li>The centre tank has no pumps of its own: <b>jet pumps</b> without moving parts, driven by fuel from the wing tank pumps, move its fuel into the wing tanks. A transfer valve opens when a wing tank is 250 kg below full and closes when it is full again.</li><li>So the centre tank empties first and the wings stay full: fuel in the wings relieves the wing root (bending relief), one reason for the maximum zero fuel mass.</li><li><b>Jet A-1</b>: freezing point at most <b>−47 °C</b>, density about <b>0.8 kg/l</b>, rising as it gets colder. Quantity is shown as mass: capacitance probes plus a densitometer.</li></ul>`,
    acts: [['view:top', 'From above'], ['view:xfeed', 'Centre tank'], ['t:715', 'First transfer'], ['t:2875', 'Centre tank empty']],
    x: 'Jet A-1: freezing point max −47 °C, density ≈ 0.8 kg/l. Ejector pumps: no moving parts, motive flow. Boost pumps prevent vapour lock and cavitation; suction feed possible. Fuel quantity indicated as mass.',
    q: { q: 'How does an ejector (jet) pump work?', a: ['A motive flow of fuel under pressure drags more fuel along', 'An electric motor turns an impeller', 'The engine gearbox drives it', 'Bleed air pushes the fuel'], c: 0, why: 'It has no moving parts: the high-speed jet entrains the surrounding fuel.' } },
  { t: 'Imbalance and crossfeed', s: 'Pumps off on the light side',
    set: { mode: 'fuel', fuel: 'xfeed', t: 0, view: 'top' },
    b: `<p>Engine 2 has been shut down. Engine 1 alone burns from the left wing, the right wing stays as it is.</p>
<ul><li>The <b>imbalance</b> between the wings must stay within a limit (structure and roll control). The fuel page draws attention to it at 1500 kg.</li><li>The crew opens the <b>crossfeed</b> valve and switches the pumps of the <b>light</b> side off. The heavy side now feeds the running engine.</li><li>When the wings are level again: pumps on, crossfeed closed.</li><li>Before crossfeeding always ask: <b>could it be a leak?</b></li></ul>`,
    acts: [['t:2845', 'Imbalance'], ['t:2905', 'Crossfeed open'], ['t:5810', 'Balanced'], ['view:xfeed', 'Crossfeed valve']],
    x: 'To correct an imbalance: crossfeed open, boost pumps of the LIGHT side off, so that the heavy side feeds. Only after a leak has been excluded.',
    q: { q: 'The left wing is 500 kg lighter than the right. What is the correct crossfeed action (no leak)?', a: ['Crossfeed open, left pumps off', 'Crossfeed open, right pumps off', 'Crossfeed closed, left pumps off', 'Crossfeed open, all pumps off'], c: 0, why: 'The heavy right side must feed, so the pumps of the light left side are switched off.' } },
  { t: 'A fuel leak: no crossfeed', s: 'Fuel on board + used ≠ departure',
    set: { mode: 'fuel', fuel: 'leak', t: 0, view: 'leak' },
    b: `<p>Fuel leaks at the left pylon, upstream of the flowmeter.</p>
<ul><li>The flowmeter does not see the lost fuel, so <b>fuel used</b> looks normal. But <b>fuel on board + fuel used</b> becomes smaller than the fuel at departure. Doing that check regularly finds leaks.</li><li>The left wing goes down faster: it looks like an imbalance.</li><li>Opening the crossfeed now would pump the fuel of the good wing into the leak.</li><li>If the leak is at the engine or pylon, shut the engine down: the low-pressure fuel valve closes (engine master and fire pushbutton) and the leak stops. Land at the nearest suitable airport.</li></ul>`,
    acts: [['t:300', 'Leak starts'], ['t:995', 'Check does not add up'], ['t:1235', 'Engine 1 shut down'], ['view:leak', 'The leak']],
    x: 'Leak check: fuel on board + fuel used < fuel at departure, or an unexpected imbalance. With a suspected leak do NOT crossfeed. Leak at the engine: shut it down (fuel shutoff valve).',
    q: { q: 'Fuel on board plus fuel used is 400 kg less than at departure and one wing is lighter. What is likely, and what must you avoid?', a: ['A leak; do not open the crossfeed', 'A faulty flowmeter; open the crossfeed', 'Uneven engine burn; open the crossfeed', 'A density error; no action'], c: 0, why: 'Missing fuel that the flowmeters did not count is a leak. Crossfeeding would lose the fuel of the good side too.' } },

  { g: 'Fire protection' },
  { t: 'Detection: two loops', s: 'AND logic against false warnings',
    set: { mode: 'fire', fire: 'eng', t: 0, view: 'eng' },
    b: `<p>Each engine has <b>two detection loops</b> (A and B) around the hot section and in the pylon.</p>
<ul><li>A loop is a thin tube: a gas inside expands with heat and closes a pressure switch (pneumatic), or its resistance changes with heat (continuous loop with a eutectic salt).</li><li><b>AND logic</b>: the warning comes only when both loops detect, which avoids false warnings. If one loop has failed, the system works on the other one alone. Both loops breaking within a few seconds also counts as a fire: a flame may have burnt through them.</li><li>Fire warning: <b>continuous chime</b>, red master warning, the <b>ENG FIRE pushbutton</b> lights up red.</li><li>Fire classes: <b>A</b> solids, <b>B</b> liquids, <b>C</b> gases, <b>D</b> metals.</li></ul>`,
    acts: [['t:2', 'Fire starts'], ['t:3.6', 'Both loops'], ['view:eng', 'Engine 1'], ['tab:fire', 'Fire panel']],
    x: 'Dual-loop detection with AND logic (both loops must detect); single-loop operation after a loop fault. The fire test checks loops and warnings. Classes: A solids, B liquids, C gases, D metals.',
    q: { q: 'Why do engine fire detection systems use two loops with AND logic?', a: ['To prevent false fire warnings', 'To detect a fire twice as fast', 'To cover two engines', 'To discharge both bottles'], c: 0, why: 'One faulty loop alone cannot cause a fire warning.' } },
  { t: 'Engine fire: pushbutton and agents', s: 'Isolate, then extinguish',
    set: { mode: 'fire', fire: 'eng', t: 6, view: 'eng' },
    b: `<p>Confirm, idle, master off, fire pushbutton, agent.</p>
<ul><li><b>Thrust lever idle, engine master off</b>: both pilots confirm which engine.</li><li><b>Pushing the guarded ENG FIRE pushbutton</b> silences the chime, closes the low-pressure fuel valve, the hydraulic fire shut-off valve (engine 1 pump: green) and the bleed valve, switches the generator off and arms the squibs of both bottles. Green keeps its pressure through the PTU; AC BUS 1 moves to GEN 2.</li><li><b>Agent 1</b> after ten seconds, when the engine has run down and the airflow through the nacelle is small. If the fire light is still on 30 seconds later: <b>agent 2</b>.</li><li>Each engine has its own two bottles in the pylon. The agent is traditionally <b>Halon 1301</b>.</li></ul>`,
    acts: [['t:10', 'Fire pushbutton'], ['t:20', 'Agent 1'], ['t:50', 'Agent 2'], ['view:bottles', 'The bottles']],
    x: 'Fire handle or pushbutton: closes the fuel (LP), hydraulic and bleed shutoff valves, trips the generator, arms the extinguisher squibs. Second shot after about 30 s if the warning persists.',
    q: { q: 'What does operating the engine fire handle or pushbutton do?', a: ['It closes the fuel, hydraulic and bleed valves of that engine and arms the bottles', 'It discharges both bottles into the engine', 'It shuts down both engines', 'It starts the APU'], c: 0, why: 'It isolates the engine. Discharging the agent is a separate action.' } },
  { t: 'APU fire and cargo smoke', s: 'Automatic on the ground, metered in the hold',
    set: { mode: 'fire', fire: 'cargo', t: 0, view: 'cargo' },
    b: `<p>Two more fire zones, each with its own logic.</p>
<ul><li><b>APU</b>: on the ground it shuts down and discharges its bottle by itself; a horn at the nose gear warns the ground crew. In flight the crew does both.</li><li><b>Cargo holds</b> class C (CS 25.857): smoke detection, a built-in extinguisher, ventilation control. Smoke detectors, because a suitcase smoulders before it burns.</li><li>One bottle brings the agent up quickly (about 5 %); a second one, through a <b>flow metering</b> unit, then holds about 3 % for a long time. That time limits how far the aircraft may fly from an airport.</li><li>The isolation valves of the hold close, so the agent stays in. Divert: the agent keeps the fire down, the fire services put it out.</li></ul>`,
    acts: [['fire:apu', 'APU fire'], ['fire:cargo', 'Cargo smoke'], ['t:32', 'Bottle 1'], ['t:300', 'Bottle 2, metered']],
    x: 'Class C cargo compartment: smoke or fire detection, built-in extinguishing, ventilation control. High-rate discharge to knock down, then low-rate metering for the certified time. APU fire on the ground: automatic shutdown and discharge.',
    q: { q: 'Why does a metered, low-rate discharge follow the first bottle in a cargo fire?', a: ['To keep the agent concentration high enough until landing', 'To cool the first bottle', 'To test the second bottle', 'To blow the smoke out of the hold'], c: 0, why: 'The hold leaks a little; the metered flow keeps the concentration above the minimum until the aircraft is on the ground.' } },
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
