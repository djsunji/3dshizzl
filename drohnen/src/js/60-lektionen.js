// Lektionen: jede setzt Szene, Schalter, Tempo und Ansicht. Werte in <span data-v> kommen laufend aus der Szene.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const LESSONS = [
  { g: 'Drones and their rules' },
  { t: 'Who shares this sky?', s: 'Unmanned aircraft, RPAS and the C2 link', labels: ['Matternet', 'A321neo', 'H145'], set: { sc: 'all', view: 'over', rate: 2, from: 24 },
    b: `<p>An airliner on final, a rescue helicopter and three drones use the same sky. The <b>Matternet M2</b> carries blood samples from the hospital to a laboratory. Nobody on board, nobody nearby holds the sticks.</p><ul><li><b>Unmanned aircraft (UA):</b> flies without a pilot on board.</li><li><b>Remotely piloted aircraft (RPA):</b> a UA flown by a remote pilot.</li><li><b>RPAS:</b> the whole system, that is RPA, remote pilot station and <b>C2 link</b> (command and control).</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:chase', 'Delivery drone'], ['view:cock', 'A321neo cockpit'], ['view:top', 'Map']],
    x: 'Every RPA is an unmanned aircraft. A fully <b>autonomous</b> aircraft is also unmanned, but it is no RPA, because no pilot can step in.',
    q: { q: 'What does an RPAS consist of?', a: ['Only the aircraft', 'Aircraft, remote pilot station and C2 link', 'Aircraft and control tower', 'Two drones and one pilot'], c: 1, why: 'The S stands for system: aircraft, remote pilot station, C2 link and other components it needs.' } },
  { t: 'Open, specific, certified', s: 'The risk decides, not the job', labels: ['Mini', 'Matrice', 'Matternet'], set: { sc: 'line', view: 'over', rate: 1 },
    b: `<p>Five real drones side by side, from 249 g to 11.5 kg. EU rule 2019/947 sorts <b>flights by risk</b>, not drones by size.</p><table class="res"><tr><td><b>Open</b></td><td>Low risk. No permission. In sight, up to 120 m, below 25 kg</td></tr><tr><td><b>Specific</b></td><td>More risk, such as flights beyond visual line of sight. Authorisation or declaration</td></tr><tr><td><b>Certified</b></td><td>Risk like manned aviation, such as carrying people. Certified drone, certified operator, licensed pilot</td></tr></table>`,
    acts: [['view:over', 'All five'], ['view:side', 'From the side'], ['view:chase', 'Close to the Mini']],
    x: 'The same drone may fly in the open category today and in the specific category tomorrow. Switzerland applies the EU rules since 2023.',
    q: { q: 'A drone below 25 kg flies beyond the visual line of sight of its pilot. Which category?', a: ['Open', 'Specific', 'No rules apply', 'Always certified'], c: 1, why: 'The open category requires visual line of sight. Beyond it, the flight needs an authorisation in the specific category.' } },
  { t: 'Class marks C0 to C4', s: 'Mass and equipment', labels: ['Mini', 'Air 3', 'Mavic', 'Matrice'], set: { sc: 'line', view: 'side', rate: 1 },
    b: `<p>A drone for the open category carries a <b>class mark</b>. Look at the marks under the names.</p><table class="res"><tr><td><b>C0</b></td><td>Below 250 g</td></tr><tr><td><b>C1</b></td><td>Below 900 g (or below 80 J impact energy)</td></tr><tr><td><b>C2</b></td><td>Below 4 kg, with low-speed mode</td></tr><tr><td><b>C3, C4</b></td><td>Below 25 kg</td></tr></table>`,
    acts: [['view:side', 'Compare sizes'], ['view:over', 'From the front'], ['view:top', 'From above']],
    x: 'The Matternet M2 has no class mark here: it flies in the <b>specific</b> category, where the authorisation sets the conditions.',
    q: { q: 'Which class mark does a drone of 720 g carry, if it meets the requirements?', a: ['C0', 'C1', 'C3', 'C4'], c: 1, why: 'C1 covers drones below 900 g.' } },
  { t: 'A1, A2 and A3', s: 'How close to people?', labels: ['Uninvolved', 'Residential', 'Mavic', 'Mini', 'Matrice'], set: { sc: 'sub', op: 'a2', view: 'over', rate: 1 },
    b: `<p>The open category has three subcategories. The ring shows the distance to <b>uninvolved people</b>. Now: a C2 drone in A2 keeps <b>30 m</b>.</p><table class="res"><tr><td><b>A1</b></td><td>C0 may pass over a single person, C1 should not</td></tr><tr><td><b>A2</b></td><td>C2. 30 m from people, <b>5 m</b> in low-speed mode</td></tr><tr><td><b>A3</b></td><td>C2, C3, C4. No uninvolved people, <b>150 m</b> from residential areas</td></tr></table>`,
    acts: [['op:a1', 'A1: Mini'], ['op:a2', 'A2: 30 m'], ['op:a2s', 'A2: 5 m, slow'], ['op:a3', 'A3: 150 m']],
    x: 'Never over <b>assemblies of people</b>, with any drone in the open category. Minimum age is 16 in general. A1 (C1) and A3 need the online exam, A2 an additional one.',
    q: { q: 'A C2 drone flies in A2 with low-speed mode on. How far must it stay from uninvolved people?', a: ['150 m', '50 m', '5 m', '1 m'], c: 2, why: '30 m normally, 5 m with low-speed mode active.' } },
  { t: '120 m above the ground', s: 'The limit follows the terrain', labels: ['120 m', 'Air 3'], set: { sc: 'agl', op: 'follow', view: 'side', rate: 2 },
    b: `<p>The yellow line runs <b>120 m above the closest point of the ground</b>. The drone climbs with the hill and stays legal. Height above the ground now: <b><span data-v="agl"></span></b>.</p><p>Then start on the hilltop instead. The drone holds its altitude, the ground falls away. Its height above the pilot stays 60 m, but above the ground it is soon too high.</p>`,
    acts: [['op:follow', 'Follow the hill'], ['op:top', 'Start on the hilltop'], ['view:side', 'Side'], ['view:chase', 'Drone']],
    x: '120 m is about <b>400 ft</b>. VFR traffic normally flies at 500 ft or higher away from towns. The gap is small, and helicopters and landing aircraft are often lower.',
    q: { q: 'A drone starts on a hilltop, climbs 60 m and flies level out over the valley, 110 m deeper. What is its height above the ground there?', a: ['60 m, legal', '110 m, legal', '170 m, too high', '120 m, legal'], c: 2, why: '60 m + 110 m = 170 m above the ground, more than 120 m.' } },
  { t: 'Tall obstacles', s: 'When 120 m may be exceeded', labels: ['155 m', '120 m'], set: { sc: 'mast', op: 'near', view: 'over', rate: 2 },
    b: `<p>This mast is <b>140 m</b> high. Its owner asks for an inspection. Close to an obstacle taller than <b>105 m</b> the drone may fly up to <b>15 m above its top</b>: here 155 m.</p><p>The green cylinder shows where: within <b>50 m</b> horizontally of the mast.</p>`,
    acts: [['op:near', '16 m from the mast'], ['op:far', '75 m from the mast'], ['view:chase', 'Drone']],
    x: 'Three conditions: obstacle taller than 105 m, within 50 m horizontally, and at the request of the <b>entity responsible for the obstacle</b>.',
    q: { q: 'Which horizontal distance to a tall obstacle allows flying above 120 m, if its owner asks?', a: ['Up to 5 m', 'Up to 50 m', 'Up to 150 m', 'Any distance'], c: 1, why: 'Within 50 m horizontally of the obstacle.' } },
  { t: 'Visual line of sight', s: 'VLOS and BVLOS', labels: ['Mavic', 'Mini', 'Matrice'], set: { sc: 'vlos', op: 'm3e', view: 'eye', rate: 2 },
    b: `<p>You stand beside the remote pilot and see the drone in its <b>true size</b>. Distance <b><span data-v="dist"></span></b>, apparent size <b><span data-v="size"></span></b>. A good eye resolves about 1 arc minute, but to see where the drone is heading it needs much more.</p><p>In <b>VLOS</b> the pilot sees the drone without aids and can avoid other aircraft. <b>BVLOS</b> means beyond that.</p>${CV('size', 'Apparent size of three drones against distance')}`,
    acts: [['op:mini', 'Mini'], ['op:m3e', 'Mavic 3E'], ['op:m350', 'Matrice 350'], ['view:eye', 'Remote pilot'], ['view:chase', 'Drone']],
    x: 'An <b>observer</b> beside the pilot may help. Binoculars or the camera picture do not replace the direct view of the drone.',
    q: { q: 'Which statement about VLOS is right?', a: ['The camera picture is enough', 'The pilot must see the drone directly, without aids', 'VLOS always means exactly 500 m', 'Binoculars extend VLOS'], c: 1, why: 'Continuous, unaided visual contact. The distance depends on size, light and visibility.' } },
  { t: 'Give way to manned aircraft', s: 'Always, and early', labels: ['H145', 'Mavic'], set: { sc: 'yield', op: 'yes', view: 'over', rate: 1, from: 6 },
    b: `<p>A rescue helicopter crosses at 85 m. The remote pilot hears it and <b>descends at once</b>. Distance to the helicopter: <b><span data-v="sep"></span></b>.</p><p>At 60 m/s the helicopter covers 2.5 km in about 40 seconds. Its crew has almost no chance to see a drone of 50 cm.</p>`,
    acts: [['op:yes', 'Descend'], ['op:no', 'Stay at 80 m'], ['view:cock', 'H145 cockpit'], ['view:eye', 'Remote pilot'], ['t:14', 'Heard']],
    x: 'The unmanned aircraft <b>keeps clear of manned aircraft</b> in every category. If a flight becomes a risk to others, the remote pilot stops it.',
    q: { q: 'A helicopter approaches a drone at the same height. Who gives way?', a: ['The helicopter', 'The drone', 'The one coming from the left', 'Nobody below 500 ft'], c: 1, why: 'The remote pilot must avoid manned aircraft: descend or land at once.' } },
  { g: 'Near the airport' },
  { t: 'Where may I fly?', s: 'CTR and the 5 km around the runway', labels: ['CTR', '5 km', 'Your drone'], set: { sc: 'zones', view: 'top', rate: 1, ctr: true, us: false, me: { ty: 'air3', x: 900, z: 2700, h: 40 } },
    b: `<p>Swiss rules around an aerodrome. Your Air 3 (720 g) is <b><span data-v="rd"></span></b> from the runway. Verdict: <b><span data-v="ver"></span></b>.</p><table class="res"><tr><td>On the aerodrome</td><td>Permission for <b>every</b> drone</td></tr><tr><td>Within <b>5 km</b> of the runway</td><td>Permission from 250 g, at any height</td></tr><tr><td>CTR, more than 5 km</td><td>Permission from 250 g, above <b>120 m</b></td></tr></table>`,
    acts: [['me:air3,900,2700,40', 'Air 3, 4 km away'], ['me:mini,900,2700,40', 'Mini, same place'], ['me:air3,3600,2900,40', 'Air 3, 6 km away'], ['me:air3,3600,2900,140', 'Same, at 140 m'], ['view:over', 'Overview']],
    x: 'Other States draw their <b>geographical zones</b> differently. Before each flight, look at the official map of the country. The permission comes from the aerodrome or the ATS unit.',
    q: { q: 'Switzerland: a drone of 900 g, 3 km from the runway, 30 m high. What is needed?', a: ['Nothing below 120 m', 'Permission', 'A pilot licence', 'A transponder'], c: 1, why: 'Within 5 km of the runway a drone of 250 g or more needs permission at any height.' } },
  { t: 'Below the glide path', s: 'Where airliners come down to drone height', labels: ['Glide path', '120 m'], set: { sc: 'final', op: '4', view: 'side', rate: 1, gp: true, us: false, from: 22 },
    b: `<p>A drone hovers at 120 m, <b>4 km</b> before touchdown. The A321neo passes <b>90 m</b> above it on the 3° glide path. That is far too little for comfort, but no collision.</p>${CV('gp', 'Glide path height against distance to touchdown')}<p>At <b>2.3 km</b> the glide path itself reaches 120 m. From there to the runway the airliner is inside the height band of drones.</p>`,
    acts: [['op:4', 'Drone at 4 km'], ['op:2.3', 'At 2.3 km'], ['op:1.2', 'At 1.2 km'], ['view:side', 'Side'], ['view:chase', 'Drone']],
    x: 'Glide path height ≈ distance × tan 3°: about <b>52 m per km</b>, or 318 ft per NM.',
    q: { q: 'At which distance before touchdown is a 3° glide path 120 m high?', a: ['1.0 km', '2.3 km', '5.0 km', '7.5 km'], c: 1, why: '120 m ÷ tan 3° = 2,290 m.' } },
  { t: 'Seen too late', s: 'A drone from the cockpit', labels: ['Mavic'], set: { sc: 'final', op: '2.3', view: 'cock', rate: 0.5, gp: false, us: false, from: 26 },
    b: `<p>You sit in the A321neo at 140 kt. The Mavic 3E is drawn in its <b>true size</b>. Time left: <b><span data-v="tgo"></span></b>, apparent size <b><span data-v="size"></span></b>.</p><p>140 kt is <b>72 m/s</b>. The drone grows to 5 arc minutes only 340 m ahead, <b>less than 5 seconds</b> before the meeting. A drone that hovers does not move in the windshield, so the eye misses it even longer.</p>`,
    acts: [['view:cock', 'Cockpit'], ['view:over', 'Outside'], ['t:30', '10 s before'], ['t:38', '2 s before']],
    x: 'See and avoid does not work against small drones. Protection comes from <b>separate airspace</b>, permissions and height limits.',
    q: { q: 'Why does a hovering drone on the flight path stay unseen for so long?', a: ['It is always white', 'It stays at the same place in the windshield and grows only at the end', 'Windshields filter drones out', 'It flies faster than the aircraft'], c: 1, why: 'No relative motion, tiny size. The picture grows quickly only in the last seconds.' } },
  { t: 'What an impact does', s: 'Speed counts squared', labels: ['Mavic', 'A321neo'], set: { sc: 'final', op: '2.3', view: 'over', rate: 0.5, gp: false, us: false, from: 34 },
    b: `<p>The drone hits the wing leading edge. At 140 kt a Mavic 3E of 915 g carries <b>2.4 kJ</b>. At 250 kt it would be <b>7.6 kJ</b>.</p><p>Tests and simulations of the ASSURE research group (USA) show: a drone does <b>more damage than a bird of the same mass</b>. Motors, battery and camera are hard, a bird is mostly water. The horizontal stabiliser suffered most, the windshield least.</p>`,
    acts: [['t:40', 'Impact'], ['view:cock', 'Cockpit'], ['view:chase', 'Drone']],
    x: 'E = ½ m v². Twice the speed means four times the energy. Below 10,000 ft aircraft fly slower, so drones low on final hit with less energy than in the climb.',
    q: { q: 'The speed rises from 125 kt to 250 kt. How does the impact energy change?', a: ['It doubles', 'It becomes four times as large', 'It stays the same', 'It becomes eight times as large'], c: 1, why: 'The speed enters squared.' } },
  { t: 'Drone at the runway', s: 'Verify, stop, search, reopen', labels: ['Unknown', 'A321neo', 'Airport'], set: { sc: 'sight', view: 'over', rate: 2, us: false, from: 0 },
    b: `<p>A crew sees a drone at the runway. The tower <b>stops landings and take-offs</b>, the A321neo goes around. Airport and police <b>verify</b> the report and search for the remote pilot. After a runway inspection the runway opens again.</p><p>London Gatwick, December 2018: about 33 hours of disruption, 1,000 flights, 140,000 passengers. No drone was ever proven.</p>`,
    acts: [['t:5', 'Sighting'], ['t:16', 'Go-around'], ['t:113', 'Inspection'], ['t:125', 'Open again'], ['view:cock', 'A321neo cockpit']],
    x: 'EASA guidance for aerodromes: closing the runway is the <b>last resort</b> and as short as possible. Offenders are sorted into clueless, careless, reckless and criminal.',
    q: { q: 'What does EASA guidance say about closing a runway because of a drone?', a: ['Always for 24 hours', 'Never allowed', 'Last resort, and as short as possible', 'Only the airline decides'], c: 2, why: 'The response depends on the verified threat. Closure is kept to a minimum.' } },
  { t: 'You see a drone: what now?', s: 'Fly, tell ATC, write a report', labels: ['Mavic'], set: { sc: 'final', op: '4', view: 'cock', rate: 0.5, gp: false, us: false, from: 26 },
    b: `<p>Look for the drone below the nose. As a crew you do three things:</p><ol><li><b>Fly the aircraft.</b> No abrupt manoeuvre close to the ground.</li><li><b>Tell ATC</b> at once: position, height, distance, size, colour, direction of flight.</li><li>After landing: <b>occurrence report</b>. After a hit, have the aircraft inspected before the next flight.</li></ol>`,
    acts: [['view:cock', 'Cockpit'], ['view:over', 'Outside'], ['t:35', '5 s before'], ['op:1.2', 'Drone at 1.2 km']],
    x: 'A near miss with a drone is a <b>reportable occurrence</b>. Dangerous proximity between aircraft is an airprox, also when one of them is unmanned.',
    q: { q: 'What do you do first, when a drone appears on final?', a: ['Write the report', 'Fly the aircraft and inform ATC', 'Ask the passengers for photos', 'Turn off the transponder'], c: 1, why: 'Aviate first, then tell ATC so other crews are warned.' } },
  { g: 'U-space' },
  { t: 'U-space airspace', s: 'Many drones, managed by data', labels: ['U-space', 'Matternet', 'Matrice'], set: { sc: 'all', view: 'over', rate: 2, us: true },
    b: `<p>The turquoise box is a <b>U-space airspace</b>: a geographical zone where drones may fly only <b>with U-space services</b>. This one lies inside the CTR, over the town, up to 500 ft.</p><p>Controllers do not guide drones by voice. Computers exchange plans, positions and warnings. The rules are (EU) 2021/664, 665 and 666.</p>`,
    acts: [['view:over', 'Overview'], ['sw:ctr', 'CTR and 5 km'], ['view:top', 'Map'], ['view:chase', 'Delivery drone']],
    x: 'The <b>Member State</b> designates U-space airspace, based on a risk assessment. The first Swiss one is planned at Zurich, inside the CTR.',
    q: { q: 'Who designates U-space airspace?', a: ['The drone manufacturer', 'The State', 'The biggest operator', 'ICAO in Montreal'], c: 1, why: 'The Member State designates it after an airspace risk assessment.' } },
  { t: 'Four mandatory services', s: 'And who provides them', labels: ['Matternet', 'Mavic', 'U-space'], set: { sc: 'auth', op: 'later', view: 'over', rate: 4, us: true, vol: true, ids: true },
    b: `<p>Two drones, each with its own authorised volume and its identification. In every U-space airspace four services are <b>mandatory</b>:</p><ul><li><b>Network identification:</b> who flies where?</li><li><b>Geo-awareness:</b> which zones and limits apply?</li><li><b>Flight authorisation:</b> is my volume free?</li><li><b>Traffic information:</b> who is near me?</li></ul><p>A State may add <b>weather information</b> and <b>conformance monitoring</b>.</p>`,
    acts: [['view:over', 'Overview'], ['view:side', 'Side'], ['sw:ids', 'Identification'], ['sw:vol', 'Volumes']],
    x: '<b>USSP</b>: certified U-space service provider, the contact for operators. <b>CIS</b>: common information service, one data source for all. ATS units exchange data with both.',
    q: { q: 'Which service is not mandatory in every U-space airspace?', a: ['Network identification', 'Flight authorisation', 'Weather information', 'Traffic information'], c: 2, why: 'Weather information and conformance monitoring are added only if the State requires them.' } },
  { t: 'Network identification', s: 'The number plate in the network', labels: ['Matternet', 'Matrice', 'Mini'], set: { sc: 'all', view: 'over', rate: 1, us: true, ids: true, near: 1 },
    b: `<p>Every drone sends its data to its USSP all the time. The labels show a part of it: <b>height, course and speed</b>.</p><ul><li>Operator registration number and serial number</li><li>Position, height, course, speed</li><li>Position of the <b>remote pilot</b>, or the take-off point</li><li>Emergency status and time</li></ul>`,
    acts: [['sw:ids', 'Labels on or off'], ['view:over', 'Overview'], ['view:chase', 'Delivery drone'], ['view:top', 'Map']],
    x: 'Do not mix it up with <b>direct remote identification</b>: that one is a local radio broadcast from the drone, which a phone nearby can receive. Network identification runs over the USSPs.',
    q: { q: 'What does the public see of the operator through network identification?', a: ['Name and home address', 'The operator registration number', 'The bank account', 'Nothing at all'], c: 1, why: 'The registration number is shown. Only authorities can link it to a person.' } },
  { t: 'Geo-awareness', s: 'Know the zones before you fly', labels: ['Hospital', 'Open-air', 'Mavic'], set: { sc: 'geo', op: 'direct', view: 'over', rate: 2, us: true, geo: true },
    b: `<p>The direct way leads through the zone of the <b>hospital helipad</b> and over an <b>open-air event</b>, a zone only for today. The drone stops at the edge.</p><p>Geo-awareness gives the operator the zones, <b>temporary restrictions</b> and airspace limits, with the time they were updated.</p>`,
    acts: [['op:direct', 'Direct way'], ['op:around', 'Around the zones'], ['view:top', 'Map'], ['t:26', 'Warning']],
    x: 'The system warns. The <b>operator and the remote pilot</b> stay responsible for respecting the zones.',
    q: { q: 'What does the geo-awareness service provide?', a: ['Radar vectors', 'Zones, restrictions and their updates', 'Battery charging', 'A live video of the route'], c: 1, why: 'Applicable conditions, zones and temporary restrictions, in a current version.' } },
  { t: 'Flight authorisation', s: 'Space and time, booked in advance', labels: ['Conflict', 'Matternet', 'Mavic'], set: { sc: 'auth', op: 'same', view: 'over', rate: 4, us: false, vol: true },
    b: `<p>Each flight books <b>4D volumes</b>: a piece of space for a piece of time. The photo flight (pink) wants to cross the delivery (blue) at the same height and time. <b>Rejected.</b></p>${CV('vol', 'Volumes of both flights: height against time')}<p>Three ways out: another time, another height, or priority.</p>`,
    acts: [['op:same', 'Same time'], ['op:later', '3 minutes later'], ['op:low', '45 m lower'], ['op:prio', 'Police flight'], ['view:side', 'Side']],
    x: 'Equal priority: <b>first come, first served</b>. Special operations such as police and rescue have <b>priority</b>. An earlier authorisation may then be changed or withdrawn.',
    q: { q: 'Two photo flights with equal priority want the same volume. Which one gets it?', a: ['The one that asked first', 'The more expensive one', 'The lighter one', 'Both together'], c: 0, why: 'First come, first served, as long as the priority is equal.' } },
  { t: 'Traffic information', s: 'Knowing is not yet avoiding', labels: ['H145', 'Matrice'], set: { sc: 'traffic', op: 'act', view: 'over', rate: 3, us: true },
    b: `<p>A Matrice 350 inspects a tower. A rescue helicopter flies to the hospital, right past it. The <b>traffic information service</b> warns the remote pilot, who lands on the roof. Distance to the helicopter: <b><span data-v="sep"></span></b>.</p>`,
    acts: [['op:act', 'Land at once'], ['op:ignore', 'Ignore the warning'], ['t:6', 'Warning'], ['view:cock', 'H145 cockpit'], ['view:eye', 'Remote pilot']],
    x: 'The service covers manned aircraft and other drones, with position, course and speed. It gives <b>no instructions</b>: the operator must act to avoid a collision.',
    q: { q: 'The remote pilot receives traffic information about a helicopter. Who avoids the collision?', a: ['The USSP steers the drone away', 'The remote pilot acts and gives way', 'The helicopter must climb', 'Nobody, the message is enough'], c: 1, why: 'The service informs. The operator has to take the action.' } },
  { t: 'Conformance monitoring', s: 'Is the drone inside its volume?', labels: ['Matternet', 'Air 3'], set: { sc: 'conf', op: 'gust', view: 'over', rate: 2, us: false, vol: true, from: 74 },
    b: `<p>A gust pushes the delivery drone out of its authorised volume, towards another drone. Deviation: <b><span data-v="dev"></span></b>.</p><p>Conformance monitoring notices it and alerts the operator. If the deviation continues, <b>other operators nearby, the USSPs and the ATS unit</b> are told as well.</p>`,
    acts: [['op:gust', 'Gust'], ['op:calm', 'Calm air'], ['t:90', 'Leaves the volume'], ['view:top', 'Map']],
    x: 'Volumes contain a margin for wind and navigation errors. In this model: 35 m to each side, 15 m up and down. These are teaching values.',
    q: { q: 'What does the conformance monitoring service watch?', a: ['The battery of the drone', 'Whether the drone keeps to its flight authorisation', 'The noise on the ground', 'The licence of the pilot'], c: 1, why: 'It compares the real flight with the authorisation and alerts on deviations.' } },
  { t: 'ATC closes a part', s: 'Dynamic airspace reconfiguration', labels: ['Closed', 'H145', 'U-space', 'Matrice'], set: { sc: 'dar', op: 'closed', view: 'over', rate: 2, us: true },
    b: `<p>This U-space airspace lies in <b>controlled airspace</b>. A rescue helicopter needs the way to the hospital. The ATS unit <b>closes the western part</b> for drones. The Mavic lands, the Matrice in the east works on.</p><p>Drones and controlled aircraft are kept apart by <b>separate airspace</b>, not by headings and levels for each drone.</p>`,
    acts: [['op:closed', 'Close the west'], ['op:open', 'All open'], ['t:14', 'Closed'], ['t:90', 'Open again'], ['view:top', 'Map']],
    x: 'Dynamic airspace reconfiguration is a <b>temporary change of the limits</b> of the U-space airspace by the ATS unit. It exists only within controlled airspace.',
    q: { q: 'How are drones in U-space airspace kept apart from aircraft controlled by ATC?', a: ['By radar vectors for each drone', 'By temporarily changing the limits of the U-space airspace', 'By voice on the tower frequency', 'By traffic lights'], c: 1, why: 'Dynamic airspace reconfiguration segregates both kinds of traffic.' } },
  { t: 'VFR through U-space', s: 'Be electronically conspicuous', labels: ['H145', 'Matrice'], set: { sc: 'traffic', op: 'dark', view: 'over', rate: 2, us: true, from: 18 },
    b: `<p>The same helicopter, now with its <b>signal switched off</b>. The U-space service providers do not see it, so nobody warns the remote pilot.</p><p>Therefore <b>SERA.6005(c)</b>: manned aircraft in U-space airspace that receive <b>no air traffic control service</b> must make themselves <b>electronically conspicuous</b> all the time.</p>`,
    acts: [['op:dark', 'Not conspicuous'], ['op:act', 'Conspicuous'], ['view:cock', 'H145 cockpit'], ['view:eye', 'Remote pilot']],
    x: 'Ways to be seen include certified ADS-B Out on 1090 MHz and <b>ADS-L</b>, a simple signal on 860 MHz or through a mobile phone.',
    q: { q: 'When must a manned aircraft be electronically conspicuous in U-space airspace?', a: ['Always at night only', 'When it receives no air traffic control service', 'Only above FL100', 'Never'], c: 1, why: 'With an ATC service, the ATS unit keeps drones away by reconfiguring the airspace. Without it, the aircraft must be visible to the USSPs.' } },
  { t: 'When the C2 link is lost', s: 'The plan must be on board', labels: ['C2 link', 'Matternet', 'Alternate'], set: { sc: 'lost', op: 'cont', view: 'over', rate: 2, us: false, from: 40 },
    b: `<p>After 48 s the <b>C2 link</b> breaks. No commands arrive, no telemetry comes back. The drone waits a few seconds, then flies its <b>contingency procedure</b> to an alternate landing site.</p><p>With a second failure the motors stop and the <b>parachute</b> opens: it cannot choose the place, only the speed of the fall.</p>`,
    acts: [['op:cont', 'Contingency'], ['op:chute', 'Parachute'], ['t:48', 'Link lost'], ['view:chase', 'Drone']],
    x: 'Large RPAS use transponder code <b>7400</b> for a lost C2 link in the USA, and in the UK since May 2026. ICAO has not adopted it, so it is not one of the three worldwide codes 7500, 7600 and 7700.',
    q: { q: 'What does a drone do after a lost C2 link?', a: ['It follows a procedure programmed before the flight', 'It waits until the tower calls', 'It climbs to FL100', 'It always falls down at once'], c: 0, why: 'The contingency procedure must already be on board, for example return, alternate site or landing.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curSet = {};
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'drohnen', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const mainId = () => (actor('d') ? 'd' : actor('me') ? 'me' : actor('m2') ? 'm2' : actor('mini') ? 'mini' : FL.act[0].id);
const abst = (a, b) => Math.hypot(a.x - b.x, a.h - b.h, a.z - b.z), gnd = p => Math.max(0, p.h - hAt(p.x, p.z));
const arcT = v => (v < 10 ? v.toFixed(1) : Math.round(v)) + (v < 1.05 && v >= 0.95 ? ' arc minute' : ' arc minutes');
const VT = { ok: 'allowed', ask: 'permission needed', no: 'not in the open category' };
function lesVal(k) {
  const p = at(mainId()), pilot = { x: PILOT.x, h: PILOT.y, z: PILOT.z }, w = UA[(actor(mainId()) || {}).ty];
  switch (k) {
    case 'agl': return mtr(gnd(p)); case 'dist': return mtr(abst(p, pilot)); case 'dev': return mtr(p.dev || 0);
    case 'sep': return actor('h145') ? mtr(Math.round(abst(p, at('h145')) / 5) * 5) : '';
    case 'tgo': { const s = (FL.tm || 0) - S.t; return s > 0 ? s.toFixed(s < 10 ? 1 : 0) + ' s' : 'passed'; }
    case 'size': { const d = S.sc === 'final' ? Math.max(8, at('a321').x - 19 - p.x) : abst(p, pilot); return S.sc === 'final' && S.t > FL.tm ? 'passed' : arcT(arcmin(w.w, d)); }
    case 'rd': return km(rwyDist(S.me.x, S.me.z)); case 'ver': return VT[check(S.me.ty, S.me.x, S.me.z, S.me.h).res];
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { sc: 'all', op: '', view: 'over', rate: 1, us: true, ctr: false, geo: false, ids: false, vol: false, gp: false, near: 0, play: true, night: false };
const OHNE = ['line', 'sub', 'agl', 'mast', 'vlos', 'yield', 'final', 'sight'];                // hier spielt der U-space-Luftraum keine Rolle
function setScene(o) { const n = S.night; Object.assign(S, DEF, { free: null, from: 0, us: !OHNE.includes(o.sc) }, o); if (o.me) S.me = Object.assign({}, o.me); if (!S.op) S.op = SC[S.sc].ops ? SC[S.sc].ops[0] : ''; if (n !== S.night) applyTheme(); scene0(); startAt(S.from || 0); go(S.view); syncUi(); }
function setupLesson(k) { if (k < 0) return; quizOff(); curSet = lessonItems[k].set; setScene(curSet); }
// Knöpfe: «op:…» (Variante der Szene, von vorn), «sc:id/op», «view:…», «me:Typ,x,z,h», «sw:us|ctr|geo|ids|vol|gp», «t:Sekunde»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { S.play = true; if (curSet.op && curSet.sc === S.sc && S.op !== curSet.op) { S.op = curSet.op; scene0(); } startAt(+v); go(S.view); syncUi(); return; }
  if (k === 'sw') { S[v] = !S[v]; syncUi(); return; }
  if (k === 'me') { const [ty, x, z, h] = v.split(','); S.me = { ty, x: +x, z: +z, h: +h }; ME_KEY(); go(S.view); syncUi(); return; }
  if (k === 'sc') { const [s, o] = v.split('/'); S.sc = s; S.op = o || ''; } else if (k === 'op') S.op = v;
  S.play = true; scene0(); const from = S.sc === 'traffic' && v === 'act' ? 0 : curSet.sc === S.sc ? curSet.from || 0 : 0; startAt(from); go(S.view); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'op') return S.op === v; if (k === 'sw') return !!S[v]; if (k === 'sc') return S.sc + '/' + S.op === v; if (k === 'me') return [S.me.ty, S.me.x, S.me.z, S.me.h].join() === v; return false;
}
