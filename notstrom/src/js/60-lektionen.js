// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set.run» ist derselbe Befehl wie ein Knopf (siehe act in 70-start.js).
// Inhalt nach den EASA-Lernzielen 021 (Elektrik: Verteilung, Notstrom, Batterien). Netz und Werte der A320-Familie, am Schluss die Cessna 172.
const LESSONS = [
  { g: 'The normal network' },
  { t: 'Two sides, three generators', s: 'Who feeds what on a normal day', labels: [],
    set: { run: 'run:norm', view: 'board' },
    b: `<p>This board is the electrical network of an A320 family aircraft. Every source has its <b>own colour</b>. Everything it feeds takes that colour.</p>
<ul><li><b>GEN 1</b> (blue) feeds AC BUS 1, the left side.</li><li><b>GEN 2</b> (yellow) feeds AC BUS 2, the right side.</li><li>The <b>APU generator</b> can replace either of them.</li><li>The generators never run in parallel: each bus has <b>one source at a time</b>.</li></ul>`,
    acts: [['view:board', 'Power board'], ['view:ac', 'Whole aircraft'], ['src:g1', 'Fail GEN 1'], ['run:norm', 'All normal again']],
    x: 'Split-bus system: each engine generator feeds its own side. The bus tie joins the sides only when a source is missing.',
    q: { q: 'Both engine generators work normally. How are the main AC buses of this aircraft fed?', a: ['Each generator feeds its own bus', 'Both generators feed both buses in parallel', 'GEN 1 feeds everything, GEN 2 waits', 'The batteries feed both buses'], c: 0, why: 'In a split-bus system the generators are not paralleled, so they need no common frequency and phase.' } },
  { t: 'The essential buses', s: 'The last ones to go dark', labels: [],
    set: { run: 'run:norm', view: 'ess' },
    b: `<p>Look at the middle of the board. Here sit the <b>essential buses</b>: AC ESS and DC ESS. They carry what you need to fly and land.</p>
<ul><li>The captain’s flight display and the upper ECAM screen.</li><li>VHF 1 and part of the flight control computers.</li><li>The captain’s pitot heat.</li></ul>
<p>Many paths lead here: from both sides, from the emergency generator and from the batteries. That is the whole idea of <b>emergency power</b>.</p>`,
    acts: [['view:ess', 'Essential buses'], ['view:board', 'Whole board'], ['src:g1', 'Fail GEN 1'], ['src:g2', 'Fail GEN 2']],
    x: 'Essential bus: supplies the equipment needed for safe flight and landing. It has the most alternative sources.',
    q: { q: 'What is connected to an essential bus?', a: ['Equipment needed for continued safe flight and landing', 'All cabin and galley equipment', 'Only the equipment for engine start', 'Only equipment used on the ground'], c: 0, why: 'Everything else can be switched off in an emergency, so the small sources are enough.' } },
  { t: 'From AC to DC', s: 'When a transformer rectifier fails', labels: [],
    set: { run: 'run:tr', view: 'board' },
    b: `<p><b>Transformer rectifiers</b> (TR) turn 115 V AC into 28 V DC. TR 1 and TR 2 feed the main DC buses. After 8 seconds, <b>TR 1</b> fails.</p>
<ul><li>DC BUS 1 loses power. After about <b>5 seconds</b> TR 2 takes it over through the DC BAT bus.</li><li>The <b>ESS TR</b> now feeds DC ESS. That keeps it separate.</li><li>Both main TRs gone: DC BUS 1 and 2 are dead, but <b>DC ESS stays alive</b>.</li></ul>`,
    acts: [['run:tr', 'TR 1 fails'], ['run:tr:20', 'After the transfer'], ['run:tr12:40', 'Both TRs failed'], ['view:ess', 'Look at DC ESS']],
    x: 'TRU: transformer plus rectifier, AC to DC. Static inverter: the opposite way, DC to AC.',
    q: { q: 'What does a transformer rectifier unit (TRU) do?', a: ['Changes AC to DC at lower voltage', 'Changes DC to AC', 'Raises the frequency to 400 Hz', 'Stores energy for emergencies'], c: 0, why: 'It lowers 115 V AC to about 28 V and rectifies it. The inverter does the reverse.' } },

  { g: 'One after another' },
  { t: 'Generator 1 fails', s: 'One generator carries both sides', labels: ['GEN 1', 'GEN 2', 'Galleys', 'Electrical bay'],
    set: { run: 'run:gen1', view: 'ac' },
    b: `<p>Cruise at night, FL350. After 6 seconds the generator of engine 1 fails. Watch the colours.</p>
<ul><li>The <b>bus tie</b> closes and GEN 2 feeds both sides. That takes a fraction of a second.</li><li>One generator gives 90 kVA. To be safe, the <b>galleys</b> are switched off at once.</li><li>This is called <b>load shedding</b>. The least important loads go first.</li><li>Passengers notice only that the coffee stays cold.</li></ul>`,
    acts: [['run:gen1:4', 'Before'], ['run:gen1:14', 'After'], ['view:board', 'Power board'], ['view:cock', 'Cockpit']],
    x: 'One generator failed: automatic transfer by the bus tie and automatic load shedding. Galley loads are shed first.',
    q: { q: 'One of two engine generators fails in flight. What happens to the galleys?', a: ['They are shed automatically', 'They are fed by the batteries', 'They go over to the emergency generator', 'Nothing changes'], c: 0, why: 'The remaining generator must not be overloaded, so the biggest non-essential loads go off first.' } },
  { t: 'The APU steps in', s: 'Back to two sources', labels: ['GEN 1', 'GEN 2', 'APU generator', 'Galleys'],
    set: { run: 'run:apu', view: 'ac' },
    b: `<p>With one generator left, the next failure would be serious. So the crew starts the <b>APU</b> at 16 seconds.</p>
<ul><li>It needs about <b>50 seconds</b>. Speed up the time with the 1× button.</li><li>Then the purple APU generator takes over the left side.</li><li>The galleys come back.</li><li>Again there is one source for each side, and <b>a reserve</b> if one more fails.</li></ul>`,
    acts: [['run:apu:12', 'One generator only'], ['run:apu:40', 'APU is starting'], ['run:apu:72', 'APU on line'], ['view:board', 'Power board']],
    x: 'Engine generator failed: try one reset, then start the APU and use its generator as the second source.',
    q: { q: 'Why does the crew start the APU after an engine generator has failed?', a: ['To have two independent sources again', 'To get more thrust', 'To cool the failed generator', 'Because the batteries are empty'], c: 0, why: 'The APU generator can carry a full side, so one more failure does not lead to an emergency.' } },
  { t: 'The second one goes', s: 'Eight seconds on batteries', labels: [],
    set: { run: 'run:both', view: 'board' },
    b: `<p>GEN 1 fails at 6 seconds, GEN 2 at 20 seconds, and the APU is off. Now <b>both main AC buses are dead</b>.</p>
<ul><li>At once the <b>batteries</b> take over the essential buses. BAT 1 feeds AC ESS through the inverter, BAT 2 feeds DC ESS.</li><li>Above 100 knots the <b>ram air turbine</b> (RAT) drops out by itself.</li><li>After about <b>8 seconds</b> the emergency generator (red) is on line.</li><li>It gives 5 kVA. Compare that with 90 kVA before.</li></ul>`,
    acts: [['run:both:14', 'One generator'], ['run:both:24', 'Batteries bridge'], ['run:both:40', 'Emergency generator'], ['view:ess', 'Essential buses'], ['view:belly', 'See the RAT']],
    x: 'Loss of all main generators: batteries at once, then RAT with emergency generator. The batteries only bridge the gap.',
    q: { q: 'Both main AC buses are lost in flight. What supplies the essential buses during the first seconds?', a: ['The batteries', 'The emergency generator', 'The APU generator', 'Nothing'], c: 0, why: 'The RAT must first extend and spin up. Until then the batteries bridge without a gap.' } },
  { t: 'Darkness in the cockpit', s: 'Which screens stay on', labels: ['GEN 1', 'GEN 2', 'MAN ON'],
    set: { run: 'run:both', view: 'cock' },
    b: `<p>The same failure, seen by the crew. Watch the six screens and the light.</p>
<ul><li>GEN 1 fails: almost nothing changes, only a message on the upper ECAM screen.</li><li>GEN 2 fails: the <b>first officer’s screens</b> and the lower ECAM go dark.</li><li>On batteries the captain has the <b>PFD</b> and the <b>upper ECAM</b>.</li><li>With the emergency generator his <b>navigation display</b> comes back too.</li></ul>
<p>So the captain flies, whoever was flying before.</p>`,
    acts: [['run:both:14', 'One generator'], ['run:both:24', 'On batteries'], ['run:both:40', 'Emergency generator'], ['view:ovh', 'Overhead panel']],
    x: 'Emergency electrical configuration on this type: PFD 1, ND 1 and the upper ECAM remain. The left-hand seat becomes pilot flying.',
    q: { q: 'Emergency electrical configuration on this aircraft: which screens still work with the emergency generator?', a: ['Captain’s PFD and ND, and the upper ECAM', 'First officer’s PFD and ND', 'All six screens', 'Only the lower ECAM'], c: 0, why: 'They hang on the AC essential buses. The other three belong to AC BUS 2.' } },
  { t: 'What you have lost', s: 'Emergency electrical configuration', labels: ['RAT', 'Emergency lights', 'Electrical bay', 'Galleys'],
    set: { run: 'run:both:44', view: 'ac' },
    b: `<p>The aircraft flies on, but as a different aircraft. The cabin is dark, and only the green emergency lights glow. They have <b>their own small batteries</b>.</p>
<ul><li><b>Lost:</b> autopilot, autothrust, anti-skid, nose wheel steering, reversers, radio altimeters, normal fuel pumps, outside lights.</li><li><b>Left:</b> one PFD, one ND, one radio, one transponder, one ILS.</li><li>Flight controls work in <b>alternate law</b>, and in direct law with the gear down.</li><li>The landing needs a <b>much longer runway</b>.</li></ul>`,
    acts: [['run:both:3', 'Before'], ['run:both:44', 'Emergency configuration'], ['view:cock', 'Cockpit'], ['view:board', 'Power board']],
    x: 'Emergency electrical configuration: hand-flown, one radio, no anti-skid, no reversers. Land as soon as possible on a long runway.',
    q: { q: 'Why is the landing distance much longer in the emergency electrical configuration?', a: ['Anti-skid, reversers and some spoilers are lost', 'The aircraft is heavier', 'The engines cannot go to idle', 'The RAT pushes the aircraft forward'], c: 0, why: 'These systems need the normal buses. The brakes must be used with care and limited pressure.' } },
  { t: 'Everything fails', s: 'The whole chain in 90 seconds', labels: [],
    set: { run: 'run:casc', view: 'board' },
    b: `<p>This time the APU already runs. Then the sources fail <b>one after another</b>. Count the lamps that stay on.</p>
<ul><li>8 s: GEN 1 fails, the APU takes the left side. <b>Nothing is lost.</b></li><li>22 s: GEN 2 fails, the APU feeds both sides. Galleys off.</li><li>36 s: the APU generator fails. Batteries, RAT, emergency generator.</li><li>66 s: the emergency generator fails. <b>Only the batteries</b> are left, for less than half an hour.</li></ul>`,
    acts: [['run:casc:14', 'APU helps'], ['run:casc:30', 'APU alone'], ['run:casc:50', 'Emergency generator'], ['run:casc:75', 'Batteries only'], ['view:cock', 'Cockpit']],
    x: 'Order of supply for the essential buses: engine generators, APU generator, emergency generator (RAT), batteries.',
    q: { q: 'Which order of sources is correct, from normal to last resort?', a: ['Engine generators, APU generator, emergency generator, batteries', 'Batteries, APU generator, engine generators, RAT', 'APU generator, batteries, engine generators, RAT', 'Engine generators, batteries, APU generator, external power'], c: 0, why: 'The batteries bridge gaps, but as a permanent source they come last because their energy is limited.' } },
  { t: 'Crew actions overhead', s: 'Reset once, then use the backup', labels: ['GEN 1', 'GEN 2', 'APU GEN', 'MAN ON'],
    set: { run: 'run:both:30', view: 'ovh' },
    b: `<p>This is the <b>ELEC</b> part of the overhead panel, with the <b>EMER ELEC PWR</b> part on the left. The amber FAULT lights show the failed generators.</p>
<ul><li>Switch each generator <b>off, then on</b> once. That resets a false trip.</li><li>If it fails again, leave it off. A real fault could cause a fire.</li><li>Is the RAT not out? Press <b>MAN ON</b> under EMER ELEC PWR.</li><li>Try the APU below about FL250. Each attempt costs battery time if nothing else feeds the buses.</li></ul>`,
    acts: [['run:both:14', 'GEN 1 failed'], ['run:both:22', 'Both failed'], ['ev:g1o', 'GEN 1 off, then on'], ['view:cock', 'Look at the screens']],
    x: 'A tripped generator may be reset once. If it trips again, it stays off.',
    q: { q: 'A generator has tripped. What is the usual procedure?', a: ['One reset attempt, then leave it off if it fails again', 'Reset it until it works', 'Never touch it', 'Shut down the engine at once'], c: 0, why: 'A nuisance trip is cured by one reset. Repeated resets of a real fault can overheat cables.' } },

  { g: 'The ram air turbine' },
  { t: 'A propeller in the wind', s: 'Emergency power from airspeed', labels: ['Propeller', 'Hydraulic pump', 'Hydraulic motor', 'Emergency generator'],
    set: { run: 'rat:220', view: 'ratall' },
    b: `<p>The <b>ram air turbine</b> drops out of the belly by a spring or an actuator. It needs neither fuel nor electricity, only <b>airspeed</b>. Here it is cut open.</p>
<ul><li>The wind turns two blades.</li><li>A shaft drives a <b>hydraulic pump</b>. It feeds the blue system with about <b>2,500 psi</b>.</li><li>So the RAT gives hydraulics <b>and</b> electricity.</li><li>In flight it cannot be retracted.</li></ul>`,
    acts: [['view:ratall', 'RAT cut open'], ['view:prop', 'Propeller'], ['view:egen', 'Emergency generator'], ['view:belly', 'On the aircraft']],
    x: 'RAT: extends automatically after loss of the main AC buses in flight, or by hand. It works as long as there is airspeed.',
    q: { q: 'Where does a ram air turbine get its energy?', a: ['From the airflow around the aircraft', 'From bleed air of the APU', 'From the batteries', 'From the engine gearbox'], c: 0, why: 'In the end the energy comes from height and speed of the aircraft, so it also works with both engines out.' } },
  { t: 'From oil to electricity', s: 'The emergency generator', labels: ['Hydraulic motor', 'Emergency generator', 'Blue hydraulic line'],
    set: { run: 'rat:220', view: 'egen' },
    b: `<p>The blue oil pressure drives a small <b>hydraulic motor</b>. It turns the <b>emergency generator</b>, which is cut open here.</p>
<ul><li>A valve controls the oil flow and keeps the speed <b>constant</b>, so the frequency stays at 400 Hz.</li><li>The generator gives <b>5 kVA</b> to AC ESS, and through the ESS TR also to DC ESS.</li><li>Other types do it differently: on the A380, for example, the RAT drives a generator <b>directly</b>.</li></ul>`,
    acts: [['view:egen', 'Generator'], ['view:ratall', 'Whole chain'], ['rat:220', '220 kt'], ['rat:115', '115 kt']],
    x: 'A320 family: RAT, blue hydraulics, hydraulic motor, emergency generator, essential buses.',
    q: { q: 'What drives the emergency generator of the A320 family?', a: ['A hydraulic motor in the blue system', 'The APU gearbox', 'An electric motor on the battery', 'Bleed air'], c: 0, why: 'The RAT pressurises the blue system, and a hydraulic motor turns the generator at constant speed.' } },
  { t: 'Speed keeps it alive', s: 'Never below 140 knots', labels: ['Propeller', 'Governor'],
    set: { run: 'rat:220', view: 'prop' },
    b: `<p>The power in the wind grows with the <b>cube of the speed</b>. Half the speed leaves only one eighth of the power.</p>
<ul><li>At high speed the <b>governor</b> turns the blades to a coarser angle, so the RAT does not overspeed.</li><li>At low speed the blades go fine. Below a limit even that is not enough and the RAT <b>stalls</b>.</li><li>Pressure and electricity are then gone.</li><li>The limit on this type: fly at least <b>140 kt</b>.</li></ul>`,
    acts: [['rat:280', '280 kt'], ['rat:220', '220 kt'], ['rat:140', '140 kt'], ['rat:115', '115 kt: stall']],
    x: 'Power of the airflow is proportional to the cube of the airspeed. Keep the minimum RAT speed from the checklist.',
    q: { q: 'The airspeed drops from 280 kt to 140 kt. How much power is left in the airflow at the RAT?', a: ['About one eighth', 'About one half', 'About one quarter', 'The same power'], c: 0, why: 'The power grows with the third power of the speed: 0.5 × 0.5 × 0.5 = 0.125.' } },
  { t: 'Gear down, lights out?', s: 'Old and new RAT', labels: ['Shut-off valve', 'Emergency generator', 'Hydraulic motor'],
    set: { run: 'rat:160:old:1', view: 'ratall' },
    b: `<p>The first A320s had a <b>smaller RAT</b>. With the gear down the aircraft is slow and the blue system needs all the pressure for the controls.</p>
<ul><li>So a valve <b>shuts off</b> the emergency generator as soon as the gear is down.</li><li>From then on <b>only the batteries</b> feed the essential buses.</li><li>Therefore: gear down <b>late</b> on the old type.</li><li>A319, A321 and later A320s have a bigger RAT. The generator stays on line.</li></ul>`,
    acts: [['rat:160:old:0', 'Old type, gear up'], ['rat:160:old:1', 'Old type, gear down'], ['rat:160:new:1', 'New type, gear down'], ['run:old', 'The same on the power board']],
    x: 'Know your aircraft: on some types gear extension disconnects the emergency generator and the batteries take over.',
    q: { q: 'On early A320s, what happened to the electrical supply when the gear went down in the emergency configuration?', a: ['The emergency generator dropped out and the batteries took over', 'The APU started by itself', 'The RAT retracted', 'All screens came back'], c: 0, why: 'The small RAT could not supply flight controls and generator together at approach speed.' } },

  { g: 'Only batteries' },
  { t: 'Two small batteries', s: 'The last energy on board', labels: ['Static inverter', 'DC ESS', 'AC ESS'],
    set: { run: 'bat:1:1:0:1', view: 'batall' },
    b: `<p>Two nickel-cadmium batteries with <b>24 V and 23 Ah</b> each. Together that is about 1.1 kWh, like a small electric bicycle or two. The time runs in minutes.</p>
<ul><li>BAT 2 feeds <b>DC ESS</b> with the radio.</li><li>BAT 1 feeds the <b>static inverter</b> for the captain’s screen.</li><li>The voltage stays almost constant for a long time. Then it <b>collapses</b> within minutes.</li><li>So the voltage does <b>not</b> tell you how much time is left.</li></ul>`,
    acts: [['bat:1:1:0:1:0', 'Full'], ['bat:1:1:0:1:15', 'After 15 minutes'], ['bat:1:1:0:1:25', 'After 25 minutes'], ['view:cell', 'Inside a battery']],
    x: 'Nickel-cadmium batteries hold an almost constant voltage until shortly before they are empty.',
    q: { q: 'Why is the voltage of a NiCd battery a poor sign of its remaining charge?', a: ['It stays almost constant until nearly empty', 'It rises during discharge', 'It is always zero under load', 'It changes with airspeed'], c: 0, why: 'The discharge curve is flat. Use the clock and the known capacity instead.' } },
  { t: 'DC into AC', s: 'The static inverter', labels: ['Static inverter', 'AC ESS'],
    set: { run: 'bat:1:1:0:1', view: 'inv' },
    b: `<p>A battery gives direct current, but the screen on AC ESS needs <b>115 V, 400 Hz</b>. The <b>static inverter</b> makes it. «Static» means: no moving parts.</p>
<ul><li>Transistors switch the current to and fro, and a transformer raises the voltage.</li><li>On this type it works by itself above <b>50 kt</b> when the batteries are the only source.</li><li>Below 50 kt it stops: the screens go dark after landing.</li><li>Without it the battery lasts longer, but the captain has only the standby instruments.</li></ul>`,
    acts: [['inv:1', 'Inverter on'], ['inv:0', 'Inverter off'], ['view:batall', 'Whole picture'], ['run:land:57', 'Below 50 kt']],
    x: 'Static inverter: battery DC to AC for the AC essential bus when no AC generator is available.',
    q: { q: 'What is the job of the static inverter?', a: ['To supply the AC essential bus from the battery', 'To charge the battery from AC', 'To change AC to DC', 'To control the generator speed'], c: 0, why: 'It turns battery DC into 115 V, 400 Hz AC. Charging and rectifying is done elsewhere.' } },
  { t: 'How long do they last?', s: 'Age and charge count', labels: [],
    set: { run: 'bat:0.8:0.9:0:1', view: 'batall' },
    b: `<p>On paper, two new and full batteries give roughly 22 to 30 minutes. In real life they are <b>older</b> and not always full.</p>
<ul><li>Rules calculate with <b>80 %</b> of the rated capacity and <b>90 %</b> charge. That leaves 72 % of the energy.</li><li>Cold batteries give even less.</li><li>Every load you switch off adds minutes.</li><li>Compare the green curve with the dashed one for a new battery.</li></ul>`,
    acts: [['bat:1:1:0:1', 'New and full'], ['bat:0.8:0.9:0:1', '80 % and 90 %'], ['bat:0.6:0.9:0:1', 'Old battery'], ['bat:0.8:0.9:0:0', 'Inverter off']],
    x: 'Battery duration is calculated with 80 % of the nameplate capacity and 90 % state of charge.',
    q: { q: 'A battery has 80 % of its rated capacity and is 90 % charged. How much of the rated energy is there?', a: ['72 %', '90 %', '80 %', '170 %'], c: 0, why: '0.8 × 0.9 = 0.72. The time on batteries shrinks in the same way.' } },
  { t: 'The APU gamble', s: 'Every start attempt costs minutes', labels: ['Static inverter', 'DC ESS'],
    set: { run: 'bat:1:1:1:1', view: 'batall' },
    b: `<p>Only batteries, no RAT. An APU generator would solve everything. But the APU <b>starter</b> takes its energy from the same batteries.</p>
<ul><li>One attempt costs about <b>3.5 minutes</b> of battery time.</li><li>Three failed attempts cost more than 10 minutes.</li><li>So try early, below the altitude limit for the start, and <b>count the attempts</b>.</li><li>Meanwhile, turn towards the nearest runway.</li></ul>`,
    acts: [['bat:1:1:0:1', 'No attempt'], ['bat:1:1:1:1', 'One attempt'], ['bat:1:1:3:1', 'Three attempts'], ['view:cell', 'Inside a battery']],
    x: 'APU start in emergency configuration: limited altitude, limited attempts, each one shortens the battery time.',
    q: { q: 'Two failed APU start attempts on batteries only. What does that cost on this aircraft?', a: ['About 7 minutes of battery time', 'Nothing', 'About 7 seconds', 'The whole battery'], c: 0, why: 'Each attempt takes about 3.5 minutes. Out of roughly 26 minutes that is a lot.' } },
  { t: 'Landing on emergency power', s: 'What fails while you slow down', labels: [],
    set: { run: 'run:land', view: 'board' },
    b: `<p>Final approach with the emergency generator, 140 knots, gear down. Watch the network while the aircraft slows down after touchdown.</p>
<ul><li>Below <b>100 kt</b> the RAT is too slow. The batteries take over.</li><li>Below <b>50 kt</b> the inverter stops. AC ESS is dead and the <b>captain’s screens go dark</b>.</li><li>VHF 1 on DC ESS <b>still works</b>. You can talk to the tower and the fire crew.</li><li>Know this before you land, and nobody is surprised.</li></ul>`,
    acts: [['run:land:10', 'Approach'], ['run:land:44', '80 kt'], ['run:land:60', '35 kt'], ['view:cock', 'Cockpit'], ['view:board', 'Power board']],
    x: 'Emergency landing on this type: at 100 kt batteries only, at 50 kt loss of AC ESS with all screens.',
    q: { q: 'Landing roll in emergency configuration, 40 kt. What still works?', a: ['VHF 1 on DC ESS', 'The captain’s PFD', 'Anti-skid', 'The first officer’s screens'], c: 0, why: 'BAT 2 feeds DC ESS directly. AC ESS has lost its inverter below 50 kt.' } },

  { g: 'Rules and real cases' },
  { t: 'What the rules demand', s: 'One hour without normal power', labels: [],
    set: { run: 'run:bat', view: 'ess' },
    b: `<p>Certification rules (CS-25.1351) say: the aircraft must be able to <b>fly and land safely without its normal electrical supply</b>. EASA explains how to show it.</p>
<ul><li>With a time-limited source such as a battery: at least <b>60 minutes</b>, of which 30 in cloud.</li><li>Batteries of this size cannot do that. So airliners carry a <b>RAT</b> or another source without a time limit.</li><li>The RAT must not depend on the power that has just been lost.</li><li>The battery covers the time until the RAT delivers.</li></ul>`,
    acts: [['run:bat', 'Batteries only'], ['run:both:40', 'With RAT'], ['bat:0.8:0.9:0:1', 'Battery time by the rules'], ['view:board', 'Whole board']],
    x: 'Emergency supply without a time limit: RAT, or a separate generator. With batteries alone: at least 60 minutes are required for large aeroplanes.',
    q: { q: 'Why does a large airliner need more than its batteries as an emergency supply?', a: ['The batteries cannot cover the required time', 'Batteries cannot supply AC', 'Batteries are not allowed in flight', 'The RAT is lighter than a battery'], c: 0, why: 'A time-limited source must last at least 60 minutes. A RAT works as long as the aircraft flies fast enough.' } },
  { t: 'Case: silent over France', s: 'A319 G-EZAC, 15 September 2006', labels: ['AC ESS FEED'],
    set: { run: 'run:feed', view: 'cock' },
    b: `<p>The A319 flew with GEN 1 off and the APU generator in its place. That was allowed. At FL320 the control unit of side 1 failed, and <b>AC BUS 1 was locked out</b>.</p>
<ul><li>AC ESS and DC ESS hung on AC BUS 1. The captain’s screens, the upper ECAM, <b>all three radios</b> and the transponder were lost.</li><li>GEN 2 worked perfectly the whole time.</li><li>On this older system the feed had to be changed <b>by hand</b>: AC ESS FEED to ALTN.</li><li>The crew landed safely in Bristol, without radio.</li></ul>`,
    acts: [['run:feed:8', 'Before'], ['run:feed:16', 'Bus 1 lost'], ['view:ovh', 'Overhead panel'], ['ev:altn', 'AC ESS FEED to ALTN'], ['run:feedA:16', 'Later aircraft: automatic'], ['view:board', 'Power board']],
    x: 'Lesson of the case: a single bus failure must not take all radios. The AC ESS feed was later made automatic by an airworthiness directive.',
    q: { q: 'Why did G-EZAC lose its essential buses although GEN 2 was working?', a: ['They were fed from AC BUS 1 and did not switch over by themselves', 'The batteries were empty', 'The RAT was damaged', 'The APU had no fuel'], c: 0, why: 'The feed had to be switched by hand. The later change does it automatically.' } },
  { t: 'Case: water in the electronics', s: 'Boeing 747-400 VH-OJM, 7 January 2008', labels: [],
    set: { run: 'run:bat', view: 'cock' },
    b: `<p>Descent to Bangkok, 365 people on board. A drain in the forward galley was blocked and water ran down onto the <b>generator control units</b>. Three of four AC buses failed.</p>
<ul><li>The aircraft had four healthy engines with four generators. One leak reached the electronics of several.</li><li>Flight displays of the captain, standby instruments and one radio ran on <b>batteries</b>, certified for at least 30 minutes.</li><li>It landed about <b>14 minutes</b> later. Nobody was hurt.</li></ul>
<p>The view shows battery supply in our A321neo, not the 747.</p>`,
    acts: [['run:norm:3', 'Normal supply'], ['run:bat:10', 'Batteries only'], ['view:board', 'Power board'], ['bat:1:1:0:1:14', 'Batteries after 14 minutes']],
    x: 'A common cause can take several independent systems at once: water, fire, wrong maintenance. Redundancy needs separation.',
    q: { q: 'What does the case of VH-OJM show?', a: ['One common cause can disable several independent sources', 'Four engines never lose electrical power', 'Batteries last for the whole flight', 'Water cannot reach electronics in flight'], c: 0, why: 'The generators were independent, but their control units sat together under one leak.' } },

  { g: 'Light aircraft' },
  { t: 'One alternator, one battery', s: 'Cessna 172', labels: ['Alternator', 'Main battery', 'Landing light', 'Pitot heat'],
    set: { run: 'c:1', view: 'c172' },
    b: `<p>A light aircraft has a simple DC network. One <b>alternator</b> on the engine gives <b>28 V</b> and up to 60 A. One <b>battery</b> with 24 V starts the engine.</p>
<ul><li>The alternator feeds all loads and <b>charges the battery</b>.</li><li>28 V must be higher than 24 V, or no current would flow into the battery.</li><li>There is no RAT, no APU and no second generator.</li><li>But the engine does not care: its <b>magnetos</b> make their own spark.</li></ul>`,
    acts: [['view:c172', 'Whole aircraft'], ['view:nose', 'Alternator and battery'], ['c:0:0:all', 'Fail the alternator'], ['c:1', 'All normal again']],
    x: 'Alternator voltage is higher than battery voltage so that the battery charges. The magneto ignition works without electricity.',
    q: { q: 'The alternator of a Cessna 172 with magnetos fails. What happens to the engine?', a: ['It keeps running', 'It stops at once', 'It loses half its power', 'It stops when the battery is empty'], c: 0, why: 'The magnetos are driven by the engine and need no battery.' } },
  { t: 'LOW VOLTS', s: 'Reading the warning', labels: ['Alternator', 'Main battery', 'Main bus', 'Standby battery'],
    set: { run: 'c:0:0:all', view: 'nose' },
    b: `<p>The alternator has failed. The current now flows <b>out of the battery</b>. Watch the two gauges.</p>
<ul><li>The ammeter shows a <b>discharge</b>: the needle goes to minus.</li><li>The voltage drops from 28 V to about 24 V. Below 24.5 V the <b>LOW VOLTS</b> light comes on.</li><li>Check the alternator breaker and switch. <b>Reset once</b>, not more.</li><li>With all loads on, the battery is empty after about a quarter of an hour.</li></ul>`,
    acts: [['c:1', 'Alternator works'], ['c:0:2:all', 'After 2 minutes'], ['c:0:12:all', 'After 12 minutes'], ['c:0:16:all', 'Empty: standby battery']],
    x: 'Ammeter with centre zero: minus means the battery discharges. LOW VOLTS means the alternator does not supply.',
    q: { q: 'In flight the ammeter shows a steady discharge. What has probably happened?', a: ['The alternator no longer supplies the bus', 'The battery is being charged', 'The magnetos have failed', 'The voltage is too high'], c: 0, why: 'All the loads now draw current from the battery. Time is running.' } },
  { t: 'Switch off, live longer', s: 'Load shedding by hand', labels: ['Main battery', 'Landing light', 'Pitot heat'],
    set: { run: 'c:0:0:min', view: 'c172' },
    b: `<p>On an airliner a computer sheds the loads. Here <b>you</b> do it. Switch off everything you do not need and watch the time.</p>
<ul><li>Big consumers first: landing light, <b>pitot heat</b> if there is no icing, pumps, second display.</li><li>With the flight display and one radio, the battery lasts about <b>three times longer</b>.</li><li>Save some energy for the end: flaps and one radio call.</li><li>By day in good weather this is no emergency, but <b>land soon</b>.</li></ul>`,
    acts: [['c:0:0:all', 'Everything on'], ['c:0:0:night', 'Night flight, reduced'], ['c:0:0:min', 'Only the essentials'], ['tab:bat', 'Choose the loads yourself']],
    x: 'Alternator failure: reduce the electrical load to the essentials and land as soon as practical.',
    q: { q: 'The alternator has failed on a day VFR flight in warm, clear air. Which load do you switch off first?', a: ['The pitot heat', 'The only radio', 'The flight display', 'The magnetos'], c: 0, why: 'It draws a lot of current and is not needed without icing.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'notstrom', open: openLesson, act, isActive }); }
function openLesson(k) { const s = LESSONS.filter(x => x.t)[k].set; act(s.run); go(s.view); syncUi(); }
