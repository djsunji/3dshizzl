// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Ansicht und Zustand ein. Werte aus dem Bild: <span data-v="…">.
// Inhalt nach EASA-Lernzielen 050 (Thunderstorms) und 021 (Airframe, Electrics, Fuel), dazu 062 und 070. Quellen im README.
const LESSONS = [
  { g: 'Where lightning strikes' },
  { t: 'About once a year', s: 'Height, cloud and rain', set: { place: 'sky', view: 'all', kft: 10 }, labels: ['5,000 to 15,000 ft', '0 °C'],
    b: `<p>On average every airliner is struck by lightning about <b>once a year</b>. The bars on the left show at what height it happens: mostly between <b>5,000 and 15,000 ft</b>.</p><ul><li>Climb and descent bring most strikes, because the aircraft crosses this layer then.</li><li>Almost all struck aircraft were <b>inside cloud</b>, and most of them in rain.</li><li>In about four of ten cases nobody had reported a thunderstorm nearby.</li></ul>`,
    acts: [['kft:3', '3,000 ft'], ['kft:10', '10,000 ft'], ['kft:22', '22,000 ft'], ['kft:36', '36,000 ft']],
    x: 'Lightning strikes do not need a mature cumulonimbus. Cloud, precipitation and a temperature near 0 °C are the warning signs.',
    q: { q: 'In which phase of flight do most lightning strikes happen?', a: ['Climb and descent', 'Cruise at high level', 'Taxiing', 'Take-off run'], c: 0, why: 'The aircraft crosses the layer between about 5,000 and 15,000 ft in the climb and in the descent.' } },
  { t: 'Close to the freezing level', s: 'The temperature to remember', set: { place: 'sky', view: 'mid', kft: 10 }, labels: ['0 °C', '+10 °C', '−10 °C'],
    b: `<p>The lines show the temperature in the cloud. The risk is highest within about <b>5,000 ft of the freezing level</b>. In this air that is roughly <b>+10 °C to −10 °C</b>.</p><ul><li>You are at <b><span data-v="kft"></span></b>, the air has <b><span data-v="temp"></span></b>.</li><li>Risk here: <b><span data-v="risk"></span></b>.</li><li>Water drops, ice crystals and soft hail exist side by side in this layer. Their collisions separate the charges.</li></ul>`,
    acts: [['kft:5', '+10 °C'], ['kft:10', '0 °C'], ['kft:15', '−10 °C'], ['kft:25', '−30 °C']],
    x: 'Highest probability of a lightning strike: in or near cloud, within about 5,000 ft of the freezing level. If you must pass an active area, do not stay in this layer.',
    q: { q: 'Where is a lightning strike most likely?', a: ['In cloud near the 0 °C level', 'In clear air at −50 °C', 'Above the anvil', 'In fog at +15 °C'], c: 0, why: 'Statistics put most strikes in cloud within about 5,000 ft of the freezing level.' } },
  { t: 'Charges in the cloud', s: 'Plus on top, minus in the middle', set: { place: 'sky', view: 'all', kft: 10, field: true }, labels: ['Ice crystals, positive', 'Main negative charge', 'Small positive charge'],
    b: `<p>In the updraught, small <b>ice crystals</b> collide with heavier <b>soft hail</b>. The crystals become positive and rise. The hail becomes negative and stays in the middle of the cloud.</p><ul><li><b>Top</b>: positive charge.</li><li><b>Middle</b>, at about −10 to −20 °C: the large negative charge.</li><li><b>Base</b>: often a small positive area in the rain.</li><li>When the electric field gets too strong, the air breaks down. Lightning runs within a cloud, between clouds or to the ground.</li></ul>`,
    acts: [['field:1', 'Show the charges'], ['field:0', 'Show the strikes'], ['view:mid', 'Middle layer'], ['view:all', 'Whole cloud']],
    x: 'Upper part of the Cb positive, lower part negative, with a small positive area near the base. Most flashes stay inside the cloud.',
    q: { q: 'How is the charge usually spread in a cumulonimbus?', a: ['Positive at the top, negative lower down', 'Negative at the top, positive in the middle', 'Positive everywhere', 'Only the anvil is charged'], c: 0, why: 'Light ice crystals carry positive charge to the top, soft hail keeps the negative charge lower down.' } },
  { g: 'The strike' },
  { t: 'The aircraft starts it', s: 'Two leaders grow from the ends', set: { place: 'air', view: 'all', how: 'own', route: 'nose', t: 0 }, labels: ['First leader', 'Second leader'],
    b: `<p>About <b>nine out of ten</b> strikes are started by the aircraft itself. It is a long conductor in a strong electric field.</p><ul><li>The field pulls the charges apart: <b>plus</b> at one end, <b>minus</b> at the other.</li><li>At the nose, the tips and the tail the field gets so strong that the air breaks down. A <b>leader</b> grows out, then a second one at the other end.</li><li>When they have connected opposite charges, the full current flows through the aircraft.</li></ul><p>The film is about 20 times slower than reality or more.</p>`,
    acts: [['t:0', 'Charges move'], ['t:3.2', 'Leaders'], ['t:6.2', 'Main stroke'], ['t:8.5', 'Current flows']],
    x: 'An aircraft can trigger lightning in a cloud that has not produced any flash before.',
    q: { q: 'Most lightning strikes to aircraft are…', a: ['triggered by the aircraft itself', 'cloud-to-ground flashes that hit it by chance', 'caused by its radar', 'caused by hot engine exhaust'], c: 0, why: 'About 90 % start at the aircraft. Its ends strengthen the electric field until leaders grow.' } },
  { t: 'Hit by a passing flash', s: 'The rare case', set: { place: 'air', view: 'far', how: 'met', route: 'nose', t: 2.6 }, labels: ['Leader from the cloud'],
    b: `<p>Sometimes a natural flash is already on its way and meets the aircraft. The <b>leader</b> comes down from the cloud, jumps to the nearest point and leaves at another one.</p><ul><li>The aircraft becomes a part of the channel.</li><li>There are always at least <b>two points</b>: an entry and an exit.</li><li>Nose, wing tips, engine cowlings and tail are hit most often.</li></ul>`,
    acts: [['t:3.2', 'Leader arrives'], ['how:met', 'Passing flash'], ['how:own', 'Started by the aircraft']],
    x: 'Always look for an entry and an exit point, both on the extremities.',
    q: { q: 'After a strike, how many attachment points do you expect at least?', a: ['Two: entry and exit', 'One: the entry', 'None on a metal aircraft', 'Exactly ten'], c: 0, why: 'The current goes in at one point and out at another. A swept stroke adds more in between.' } },
  { t: 'The path of the current', s: 'Nose, wing tips, engines', set: { place: 'air', view: 'all', route: 'wing', t: 6.0 }, labels: ['Entry', 'Exit'],
    b: `<p>The current takes the way through the metal skin from the <b>entry</b> to the <b>exit</b>. Watch the orange lines.</p><ul><li><b>Wing to wing</b>: along both wings and around the centre fuselage.</li><li><b>Nose to tail</b>: along the whole fuselage.</li><li><b>Engine to fin</b>: through pylon, wing and fuselage.</li></ul>`,
    acts: [['route:nose', 'Nose to tail'], ['route:wing', 'Wing to wing'], ['route:eng', 'Engine to fin']],
    x: 'Between entry and exit the current spreads over the skin. All parts on the way need good electrical contact.',
    q: { q: 'Which parts are the most likely entry and exit points?', a: ['Extremities such as nose, wing tips and tail', 'The cabin windows', 'The middle of the lower fuselage', 'The wheel wells'], c: 0, why: 'At the ends of the aircraft the electric field is strongest.' } },
  { t: 'The swept stroke', s: 'The aircraft flies through the channel', set: { place: 'air', view: 'side', route: 'nose', t: 6.0 }, labels: ['Attachment point'],
    b: `<p>The hot channel stays in the air. The aircraft flies on, at 250 kt about <b>45 m in 0.35 s</b>. So the channel wanders from the nose along the fuselage.</p><ul><li>It sticks to one point, stretches, and jumps to the next. Attachment points so far: <b><span data-v="feet"></span></b>.</li><li>Each jump leaves a small burn.</li><li>At the tail there is no more skin. The channel <b>hangs on</b> to the trailing edge and burns longer at one point.</li></ul>`,
    acts: [['t:6.2', 'Main stroke'], ['t:9.5', 'Sweeping'], ['t:14.6', 'Hang-on at the tail'], ['view:close', 'Close to the skin']],
    x: 'Swept stroke: a row of small burns along the fuselage. Hang-on at trailing edges: one larger damage.',
    q: { q: 'Why does a strike often leave a row of small marks along the fuselage?', a: ['The aircraft moves forward through the fixed channel', 'Several clouds discharge one after the other', 'The skin is thinner at regular distances', 'The rivets attract the rain'], c: 0, why: 'The channel is almost fixed in the air, so its foot jumps aft along the skin.' } },
  { t: '200,000 amperes', s: 'Short peak, long tail', set: { place: 'air', view: 'side', route: 'nose', t: 6.0 }, labels: ['Attachment point'], chart: true,
    b: `<p>Aircraft are tested with four kinds of current. Now flowing: <b><span data-v="amps"></span></b>.</p><canvas class="scr chart" id="ampLes" width="640" height="330" aria-label="Current over time"></canvas><ul><li><b>A, first stroke</b>: up to 200,000 A, for less than half a millisecond. Great <b>force</b> and a shock wave.</li><li><b>B and C, continuing current</b>: only some hundred amperes, but up to one second. It <b>melts</b> holes.</li><li><b>D, restrike</b>: up to 100,000 A at a new point.</li></ul>`,
    acts: [['t:6.2', 'First stroke'], ['t:7.6', 'Continuing current'], ['t:9.4', 'Restrike']],
    x: 'High peak current: mechanical and magnetic forces. Long continuing current: heat and melted holes. The channel is about 30,000 °C hot.',
    q: { q: 'Which part of a flash mainly burns holes into the skin?', a: ['The long continuing current', 'The first microsecond', 'The thunder', 'The electric field before the strike'], c: 0, why: 'A few hundred amperes that last long at one point bring more heat than the short peak.' } },
  { g: 'Protection' },
  { t: 'Safe inside the cage', s: 'Why passengers feel nothing', set: { place: 'lab', view: 'all', lab: 'cage' }, labels: ['Current on the skin', 'Inside: no current'],
    b: `<p>This is a piece of the fuselage. A flash hits it: the current stays <b>on the outside</b>, in the conducting skin. It is a <b>Faraday cage</b>.</p><ul><li>Inside there is almost no electric field. The people hear a bang and see a flash.</li><li>Windows are small gaps, so a little magnetic field gets in. This matters for the wiring.</li><li>The cage only works if all parts of the skin are <b>connected</b>.</li></ul>`,
    acts: [['fire', 'Fire the lightning'], ['view:in', 'Look inside'], ['view:all', 'From outside']],
    x: 'A conducting fuselage acts as a Faraday cage: the current flows on the outside.',
    q: { q: 'Why are passengers protected during a lightning strike?', a: ['The current flows on the outside of the conducting fuselage', 'The cabin air is dry', 'The seats are earthed', 'The windows absorb the current'], c: 0, why: 'The skin guides the current around the cabin.' } },
  { t: 'Lightning zones', s: 'Not every place needs the same protection', set: { place: 'air', view: 'zone', t: 0, play: false, zones: 1 }, labels: ['Zone 1A', 'Zone 1B', 'Zone 2A', 'Zone 3'],
    b: `<p>The aircraft is divided into <b>zones</b>. They show where the arc can attach and how long it stays.</p><ul><li><b style="color:#e0364b">1A</b> first attachment, the channel soon moves on: nose, wing tips, cowling lips.</li><li><b style="color:#a21caf">1B</b> first attachment and <b>hang-on</b>: trailing edges of the extremities.</li><li><b style="color:#d97706">2A</b> swept stroke: fuselage, wing behind the engines. <b style="color:#a18207">2B</b> the same with hang-on.</li><li><b style="color:#4a7ba6">3</b> no attachment expected, but the current passes through. The best place for <b>fuel tanks</b>.</li></ul>`,
    acts: [['zones:1', 'Zones'], ['zones:0', 'Paint'], ['view:zone', 'From above'], ['view:below', 'From below']],
    x: 'Zone 1: initial attachment. Zone 2: swept stroke. Zone 3: conducted current only. Letter B: long hang-on. Newer standards add a zone 1C between 1A and 2A.',
    q: { q: 'Which zone only carries current, without an expected attachment?', a: ['Zone 3', 'Zone 1A', 'Zone 1B', 'Zone 2A'], c: 0, why: 'Zone 3 covers the areas between the attachment points.' } },
  { t: 'Metal and carbon', s: 'Three samples, one flash', set: { place: 'lab', view: 'all', lab: 'skin' }, labels: ['Aluminium', 'Carbon fibre, bare', 'Carbon fibre with copper mesh'],
    b: `<p>The same flash hits three samples of skin. Compare the <b>damage</b>.</p><ul><li><b>Aluminium</b> conducts well. The current spreads out: a few pits and melted spots.</li><li><b>Bare carbon fibre</b> conducts badly. The resin turns to gas in a flash, layers burst apart, fibres stand up.</li><li><b>Carbon fibre with a copper mesh</b>: the mesh takes the current. It burns away at one spot, the structure behind it stays sound.</li></ul>`,
    acts: [['fire', 'Fire the lightning'], ['view:cf', 'Bare carbon fibre'], ['view:cu', 'Copper mesh'], ['view:all', 'All three']],
    x: 'Composites conduct much worse than aluminium. They need a metal mesh, foil or strips on the outside, bonded to the rest of the structure.',
    q: { q: 'How are carbon fibre parts protected against lightning?', a: ['With a metal mesh or foil near the surface', 'With thicker paint', 'With rubber seals', 'They need no protection'], c: 0, why: 'The mesh gives the current an easy path, so the laminate does not have to carry it.' } },
  { t: 'Under the paint', s: 'Where the A321neo is carbon fibre', set: { place: 'lab', view: 'lay', lab: 'skin', layers: true }, labels: ['Paint', 'Copper mesh', 'Carbon fibre layers', 'Aluminium', 'Carbon fibre', 'Glass fibre', 'Metal strips'],
    b: `<p>The layers from outside to inside: <b>paint</b>, <b>copper mesh</b>, <b>carbon fibre layers</b>. The mesh is as light as thin cloth.</p><ul><li>On the A321neo the fin, the tailplane, the moving surfaces and the sharklets are carbon fibre. Fuselage and wing box are aluminium.</li><li>The <b>radome</b> must let the radar through, so it cannot have a mesh. Metal strips on it lead the current to the fuselage.</li><li>After a repair the mesh must be complete and connected again.</li></ul>`,
    acts: [['mat:1', 'Materials of the A321neo'], ['mat:nose', 'Strips on the radome'], ['mat:0', 'The layers']],
    x: 'Radome: glass fibre with metal diverter strips. Thick paint on a mesh can make the damage worse, because the arc stays longer at one point.',
    q: { q: 'Why does the radome have metal strips instead of a full metal mesh?', a: ['The weather radar must see through it', 'The mesh would be too heavy', 'The radome is never struck', 'The strips heat it against ice'], c: 0, why: 'A closed metal layer would block the radar beam.' } },
  { t: 'Bonding', s: 'One conductor from nose to tail', set: { place: 'lab', view: 'all', lab: 'bond', strap: true }, labels: ['Bonding strap', 'Hinge bearing'],
    b: `<p>A control surface hangs on bearings with grease in them. That is a poor electrical contact. A flexible <b>bonding strap</b> bridges the hinge.</p><ul><li><b>With</b> the strap the current goes around the bearing.</li><li><b>Without</b> it the current jumps through the bearing: sparks, pits, and the hinge may weld or jam.</li><li>Bonding also keeps all parts at the <b>same potential</b>, so no static sparks or radio noise arise between them.</li></ul>`,
    acts: [['strap:1', 'With strap'], ['strap:0', 'Without strap'], ['fire', 'Fire the lightning'], ['view:hinge', 'Close to the hinge']],
    x: 'Bonding connects all metal parts with low resistance. Purpose: same potential everywhere, path for lightning current, no sparks, less radio interference, return path of the electrical system.',
    q: { q: 'What is the purpose of bonding?', a: ['To keep all parts at the same electrical potential', 'To hold the rivets', 'To insulate the control surfaces', 'To heat the hinges'], c: 0, why: 'Parts at the same potential cannot spark to each other, and lightning current finds an easy way.' } },
  { t: 'Fuel tanks', s: 'Skin thick enough, no sparks inside', set: { place: 'lab', view: 'all', lab: 'tank', mm: 2.4 }, labels: ['Tank skin', 'Fuel vapour'],
    b: `<p>Above the fuel there may be vapour that burns. So lightning must never <b>melt through</b> the skin or cause a <b>spark inside</b>.</p><ul><li>Skin now <b><span data-v="mm"></span></b>, melted <b><span data-v="melt"></span></b>.</li><li>A sweeping arc stays only a moment at each point. An arc that <b>hangs on</b> melts much deeper.</li><li>In 1963 lightning ignited a wing tank of a Boeing 707 near Elkton. All 81 people died. Its skin was 1.6 mm thick there. Later designs use about 2 mm, and the vents have flame arrestors.</li></ul>`,
    acts: [['tank:2.4', '2.4 mm, sweeping arc'], ['tank:1.6', '1.6 mm, sweeping arc'], ['tank:hang', '2.4 mm, arc hangs on'], ['view:in', 'Look under the skin']],
    x: 'Protection of fuel tanks: tanks in zone 3 where possible, enough skin thickness, sealed fasteners, bonded pipes and caps, flame arrestors in the vents.',
    q: { q: 'Why must the skin over a fuel tank have a minimum thickness?', a: ['So that lightning cannot melt through it', 'To keep the fuel warm', 'To stop radio noise', 'To carry the static dischargers'], c: 0, why: 'A hole or a hot spot could ignite the vapour in the tank.' } },
  { t: 'Voltage in the wires', s: 'The indirect effects', set: { place: 'lab', view: 'all', lab: 'wire' }, labels: ['Open cable', 'Shielded cable', 'Magnetic field'],
    b: `<p>The current on the skin builds a strong <b>magnetic field</b> within microseconds. It <b>induces</b> a voltage in every cable below, without touching it.</p><ul><li><b>Open cable</b>: over a thousand volts reach the computer.</li><li><b>Shielded cable</b>, shield earthed at both ends: only a small pulse is left.</li><li>In addition: surge arrestors at the inputs, separated routes and several independent computers.</li></ul>`,
    acts: [['fire', 'Fire the lightning'], ['view:scope', 'Oscilloscope'], ['view:all', 'Whole stand']],
    x: 'Direct effects: burns, holes, torn straps. Indirect effects: induced voltages that upset or destroy avionics. Magnetic compasses may be wrong after a strike.',
    q: { q: 'What is an indirect effect of a lightning strike?', a: ['Voltage induced in the wiring', 'A hole in the radome', 'A burnt static discharger', 'A melted trailing edge'], c: 0, why: 'The fast change of the magnetic field induces voltage in the cables. The other three are direct effects.' } },
  { g: 'Static electricity' },
  { t: 'Charged by snow and ice', s: 'P-static', set: { place: 'air', view: 'all', mode: 'static', rain: 'snow', wicks: false }, labels: ['Negative charge on the skin'],
    b: `<p>An aircraft also charges itself. Ice crystals, snow, rain and dust hit the skin and leave <b>negative charge</b> behind. This is <b>precipitation static</b>, or P-static.</p><ul><li>Voltage against the air: <b><span data-v="kv"></span></b>.</li><li>The charge collects at tips and edges, because equal charges push each other apart.</li><li>Dry snow and ice crystals charge more than rain. Higher speed charges faster.</li></ul>`,
    acts: [['rain:snow', 'Dry snow'], ['rain:ice', 'Ice crystals'], ['rain:rain', 'Rain'], ['rain:clear', 'Clear air']],
    x: 'P-static: charging by friction with precipitation or dust. The aircraft normally becomes negatively charged.',
    q: { q: 'What causes precipitation static?', a: ['Particles that hit the skin and leave charge there', 'The electrical generators', 'The rotation of the Earth', 'A defective battery'], c: 0, why: 'Snow, ice crystals, rain and dust charge the aircraft on contact.' } },
  { t: 'Static dischargers', s: 'Let the charge go quietly', set: { place: 'air', view: 'wick', mode: 'static', rain: 'snow', wicks: true }, labels: ['Static dischargers'],
    b: `<p>The thin rods on the trailing edges are <b>static dischargers</b>, or static wicks. The charge leaves the aircraft at their fine tips, early and quietly.</p><ul><li><b>With</b> dischargers the voltage stays at <b><span data-v="kv"></span></b>.</li><li>Their high resistance keeps the current small and steady, so it makes hardly any radio noise.</li><li>They sit where the charge collects: wing tips, ailerons, elevators, rudder.</li><li>They are <b>not</b> lightning protection. A strike usually burns them off.</li></ul>`,
    acts: [['wicks:1', 'With dischargers'], ['wicks:0', 'Without dischargers'], ['view:wick', 'Wing tip'], ['view:tail', 'Tail']],
    x: 'Static dischargers lead static charge into the air and so reduce radio interference. They do not prevent lightning strikes.',
    q: { q: 'Static dischargers are fitted to…', a: ['reduce radio interference from static charge', 'prevent lightning strikes', 'earth the aircraft on the ground', 'improve the airflow at the trailing edge'], c: 0, why: 'They release the charge at a low voltage, before a noisy corona forms at antennas and tips.' } },
  { t: 'Noise in the headset', s: 'Which radios suffer', set: { place: 'air', view: 'front', mode: 'static', rain: 'snow', wicks: false }, labels: ['Antenna', 'Corona'],
    b: `<p>Without working dischargers the charge breaks out at the airframe itself, in pulses: a <b>corona</b>. Each pulse is a small radio transmitter.</p><canvas class="scr" id="radLes" width="640" height="300" aria-label="ADF needle and radio noise"></canvas><ul><li>Noise now: <b><span data-v="noise"></span></b>.</li><li>The <b>low</b> frequencies suffer most: the <b>ADF</b> needle wanders. HF crackles too, and strong static also reaches VHF.</li><li>Parts that are not bonded spark to each other and click in the radio.</li></ul>`,
    acts: [['wicks:0', 'Without dischargers'], ['wicks:1', 'With dischargers'], ['rain:clear', 'Leave the snow'], ['rain:snow', 'Back into snow']],
    x: 'P-static disturbs LF, MF and HF most: ADF and HF radio. The ADF may also point towards a thunderstorm.',
    q: { q: 'Which equipment is disturbed most by static in cloud?', a: ['ADF', 'GPS clock', 'Radio altimeter', 'Transponder'], c: 0, why: 'The ADF works in the LF and MF bands, where static noise is strongest.' } },
  { t: 'St. Elmo’s fire', s: 'A glow as a warning', set: { place: 'air', view: 'nose', mode: 'static', rain: 'ice', wicks: false, elmo: true }, labels: ['St. Elmo’s fire'],
    b: `<p>At night you can see the corona: a blue-violet glow at the nose, on the windshield frame, the wing tips and the antennas. This is <b>St. Elmo’s fire</b>.</p><ul><li>The glow itself is <b>harmless</b>.</li><li>But it shows a <b>strong electric field</b>. A lightning strike may follow.</li><li>Volcanic ash causes the same glow. Think of it when the radar shows no weather.</li></ul>`,
    acts: [['view:nose', 'Nose'], ['view:tip', 'Wing tip'], ['view:tail', 'Tail'], ['elmo:0', 'Field gets weaker']],
    x: 'St. Elmo’s fire = visible corona discharge. Not dangerous itself, but a sign of strong charging and possible lightning, or of volcanic ash.',
    q: { q: 'What does St. Elmo’s fire tell you?', a: ['The electric field is strong, lightning is possible', 'The windshield heating has failed', 'An engine fire has started', 'The aircraft has just been struck'], c: 0, why: 'It is a corona discharge in a strong field.' } },
  { g: 'In flight and on the ground' },
  { t: 'Before the strike', s: 'Avoid, prepare, protect your eyes', set: { place: 'sky', view: 'away', kft: 10, away: true }, labels: ['20 NM or more', '5,000 to 15,000 ft'],
    b: `<p>The best protection is distance. Stay at least <b>20 NM</b> away from a cumulonimbus. Lightning can also strike in clear air beside the cloud.</p><ul><li>Use forecast, weather radar and ATC. Radar shows <b>rain</b>, not charge.</li><li>Do not cruise near the freezing level in cloud and rain. Climb or descend through it.</li><li>At night turn the <b>cockpit lights up to full</b> and keep your eyes on the instruments. A flash can blind you for up to a minute or so.</li></ul>`,
    acts: [['away:1', 'Fly around it'], ['away:0', 'Fly through it'], ['kft:19', 'Climb to 19,000 ft'], ['kft:3', 'Descend to 3,000 ft']],
    x: 'Near thunderstorms at night: cockpit lighting to maximum, one pilot looks down at the instruments. This protects against flash blindness.',
    q: { q: 'Why do you turn the cockpit lights up when lightning is near at night?', a: ['To be less blinded by a flash', 'To warn other aircraft', 'To discharge the windshield', 'To save the battery'], c: 0, why: 'Eyes used to bright light are blinded less and for a shorter time.' } },
  { t: 'After the strike, in flight', s: 'Fly, check, write down', set: { place: 'air', view: 'all', route: 'nose', t: 15.5, play: false }, labels: ['Entry', 'Exit'],
    b: `<p>A bang, a flash, a smell of burning. In most cases the aircraft flies on normally.</p><ul><li><b>Fly the aircraft</b>. Check attitude, engines, pressurisation and warnings.</li><li>Compare the <b>compasses</b>: a magnetic compass may now be wrong. Check radios, navigation and fuel indication.</li><li>With failures or doubts: divert.</li><li><b>Write down</b> time, height, position of landing gear and flaps, warnings and what failed. An entry in the technical log is a must, even if all works.</li></ul>`,
    acts: [['t:6', 'See it again'], ['view:close', 'Burns on the skin'], ['view:all', 'Whole aircraft']],
    x: 'After a lightning strike: entry in the technical log and an inspection before further flight, even without visible damage.',
    q: { q: 'After a strike everything works normally. What must you do?', a: ['Report it in the technical log', 'Nothing', 'Switch off all radios', 'Dump fuel'], c: 0, why: 'Damage may be hidden. Maintenance has to inspect the aircraft.' } },
  { t: 'Find the damage', s: 'Eight places to check', set: { place: 'ramp', view: 'all', ramp: 'look' }, labels: [],
    b: `<p>The aircraft has landed after the strike. Tap the <b>yellow rings</b> in the picture, or use the list. Found: <b><span data-v="found"></span></b>.</p><div class="finds" data-finds></div>`,
    w: `<p>The aircraft has landed after the strike. Maintenance looks for the <b>entry</b>, the <b>exit</b> and the path between them.</p><p>Start at the extremities, then follow the fuselage. Tap the <b>yellow rings</b> in the picture. Found: <b><span data-v="found"></span></b>.</p>`,
    acts: [['view:all', 'Walk back'], ['find:next', 'Next place']],
    x: 'Typical damage: pits and burns in metal, holes in the radome, frayed or split composite, lost static dischargers, torn bonding straps, damaged lights, probes and antennas.',
    q: { q: 'Where does an inspection after a lightning strike begin?', a: ['At the extremities, to find entry and exit', 'In the cabin', 'At the brakes', 'At the wing root'], c: 0, why: 'Entry and exit are almost always at the ends. They show the path of the current.' } },
  { t: 'Refuelling: bond first', s: 'Static sparks near fuel', set: { place: 'ramp', view: 'fuel', ramp: 'fuel', step: 0 }, labels: ['Bonding cable', 'Fuel hose', 'Different charge'],
    b: `<p>Truck and aircraft can have a <b>different charge</b>. Fuel that flows through hoses and filters makes even more. A spark at the coupling could ignite vapour.</p><ul><li><b>1.</b> Connect the bonding cable. Both are now at the same potential.</li><li><b>2.</b> Connect the hose. <b>3.</b> Refuel.</li><li><b>4.</b> Remove the hose. <b>5.</b> Remove the cable <b>last</b>.</li></ul>`,
    acts: [['step:1', '1 Bonding cable'], ['step:2', '2 Hose'], ['step:3', '3 Refuel'], ['step:4', '4 Hose off'], ['step:5', '5 Cable off'], ['step:-1', 'Wrong: hose first']],
    x: 'Bonding cable on before the hose, off after the hose. Bonding the aircraft to the truck counts, the hose is no substitute for the cable.',
    q: { q: 'When is the bonding cable removed after refuelling?', a: ['After the hose has been disconnected', 'Before the hose is disconnected', 'As soon as fuel flows', 'After engine start'], c: 0, why: 'As long as the hose is connected, both must stay at the same potential.' } },
  { t: 'Thunderstorm over the apron', s: 'Stop work in time', set: { place: 'ramp', view: 'storm', ramp: 'storm', km: 12 }, labels: [],
    b: `<p>A flash is <b><span data-v="km"></span></b> away. The thunder needs <b><span data-v="thunder"></span></b> to arrive: about <b>3 seconds per kilometre</b>.</p><ul><li>Fuelling stops while a thunderstorm is close to the airport.</li><li>The ground crew takes off <b>wired headsets</b> and keeps away from the aircraft. Use hand signals.</li><li>If the parked aircraft is hit, the current goes through the gear into the ground. It is dangerous to stand near it.</li><li>Each airport sets its own distances for warning and stop. Here work stops at 5 km.</li></ul>`,
    acts: [['km:12', '12 km away'], ['km:6', '6 km away'], ['km:3', '3 km away'], ['km:0', 'Strike to the aircraft']],
    x: 'No refuelling during a thunderstorm close to the aerodrome. Nobody connected to the aircraft by headset or cable.',
    q: { q: 'You see a flash and hear the thunder 9 seconds later. How far away is it?', a: ['About 3 km', 'About 9 km', 'About 1 km', 'About 30 km'], c: 0, why: 'Sound travels about 340 m per second, so 9 seconds are about 3 km.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'blitzschlag', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const ampTxt = a => a <= 0 ? '0 A' : a >= 10000 ? fmt(Math.round(a / 1000) * 1000) + ' A' : fmt(Math.round(a / 10) * 10) + ' A';
// Spitzen dauern nur Mikrosekunden: die Anzeige hält sie fest, solange der Kanal hell nachleuchtet
function ampsShown(t) { const near = (r, d) => t >= r && t < r + d; if (near(R.T0.hit, 0.6)) return R.COMP.A.peak; for (const r of R.RESTRIKE) if (near(R.shown(r), 0.4)) return R.COMP.D.peak; if (near(R.T0.hit + 0.6, 0.65)) return R.COMP.B.avg; return R.amps(R.real(t)); }
const riskTxt = k => { const r = R.risk(k); return r > 0.6 ? 'high' : r > 0.25 ? 'medium' : 'low'; }, degC = v => (v > 0 ? '+' : '') + String(Math.round(v)).replace('-', '−') + ' °C', noiseTxt = () => { const n = R.noise(S.kv, S.wicks ? 1 : 0); return n > 0.6 ? 'strong' : n > 0.15 ? 'clear' : n > 0.02 ? 'weak' : 'none'; };
const feetN = () => S.t < R.T0.hit ? 0 : ZS.foot + 1;
function lesVal(k) {
  switch (k) {
    case 'kft': return fmt(S.kft * 1000) + ' ft'; case 'temp': return degC(R.temp(S.kft)); case 'risk': return riskTxt(S.kft);
    case 'feet': return String(feetN()); case 'amps': return ampTxt(ampsShown(S.t));
    case 'mm': return f1(S.mm) + ' mm'; case 'melt': return S.f < 0.12 ? 'not yet' : TNK.through ? 'through' : f1(R.skin(S.mm, S.hang ? 'hang' : 'sweep').depth) + ' mm';
    case 'kv': return Math.round(S.kv) + ' kV'; case 'noise': return noiseTxt();
    case 'found': return FINDS.filter(f => f.on).length + ' of ' + FINDS.length;
    case 'km': return S.km < 1 ? 'less than 1 km' : S.km + ' km'; case 'thunder': return S.km < 1 ? 'less than 3 s' : Math.round(R.thunder(S.km)) + ' s';
  }
  return '';
}
const findHtml = () => FINDS.map((f, i) => `<button type="button" class="ev${f === FSEL ? ' now' : ''}" data-find="${i}"><span>${f.on ? '✓' : i + 1}</span><b>${f.on ? f.t : 'Place ' + (i + 1)}</b><small>${f.on ? f.s : 'Not checked yet'}</small></button>`).join('');
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); const k = FINDS.map(f => +f.on).join('') + (FSEL ? FSEL.i : ''); $$('[data-finds]').forEach(e => { if (e._k !== k) { e._k = k; e.innerHTML = findHtml(); } }); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-find]'); if (b) find(+b.dataset.find); });
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; Object.assign(S, DEF(), { soft: S.soft }); for (const n in s) if (n !== 'place' && n !== 'view') S[n] = s[n];
  if (s.ramp === 'look') { FINDS.forEach(f => { f.on = false; }); FSEL = null; } layK = S.layers ? 1 : 0; autoF = s.place === 'lab' && !s.layers ? 2 : 0; S.kv = s.elmo ? 125 : 0; setPlace(s.place, s.view); syncUi();
}
// Knöpfe der Lektionen und im Menü
function act(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1), n = +v;
  if (k === 'view') { if (v === 'in' && S.lab === 'tank' && S.place === 'lab') S.f = 0; go(v); return; }
  if (k === 't') { S.t = n; S.play = true; S.mode = 'strike'; }
  else if (k === 'how') { S.how = v; S.t = v === 'own' ? 0 : 2.4; S.play = true; }
  else if (k === 'route') { S.route = v; S.t = Math.max(0, R.T0.hit - 1.6); S.play = true; go(v === 'eng' ? 'eng' : v === 'wing' ? 'all' : 'all'); }
  else if (k === 'zones') S.zones = n; else if (k === 'kft') S.kft = n; else if (k === 'field') S.field = !!n;
  else if (k === 'rain') { S.rain = v; S.mode = 'static'; } else if (k === 'wicks') S.wicks = !!n; else if (k === 'elmo') { S.elmo = !!n; if (!n) S.rain = 'clear'; }
  else if (k === 'fire') { S.f = 0; autoF = 0; if (S.layers) S.layers = false; }
  else if (k === 'strap') { S.strap = !!n; S.f = 0; }
  else if (k === 'tank') { S.hang = v === 'hang'; S.mm = S.hang ? 2.4 : n; S.f = 0; }
  else if (k === 'hang') { S.hang = !!n; S.f = -1; }
  else if (k === 'layers') { S.layers = !!n; S.f = -1; go(n ? 'lay' : 'all'); }
  else if (k === 'mat') { if (v === '0') { S.zones = 0; S.layers = true; S.lab = 'skin'; setPlace('lab', 'lay'); } else { S.zones = v === '1' ? 2 : 0; S.t = 0; S.play = false; S.mode = 'strike'; setPlace('air', v === '1' ? 'zone' : 'radome'); } }
  else if (k === 'find') { const j = v === 'next' ? FINDS.findIndex(f => !f.on) : n; find(j < 0 ? (FSEL ? (FSEL.i + 1) % FINDS.length : 0) : j); return; }
  else if (k === 'step') { S.step = n; okStep = simT; go(n === 1 || n === 5 ? 'cable' : n === 0 ? 'fuel' : 'hose'); }
  else if (k === 'away') { S.away = !!n; S.kft = 10; }
  else if (k === 'km') { S.km = n; go(n <= 1 ? 'hit' : 'storm'); STM.km = -1; }
  changed(); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) {
    case 'view': return S.view === v; case 'how': return S.how === v; case 'route': return S.route === v; case 'zones': return S.zones === n; case 'kft': return S.kft === n; case 'field': return S.field === !!n;
    case 'rain': return S.rain === v; case 'wicks': return S.wicks === !!n; case 'elmo': return S.elmo === !!n; case 'fire': return S.f >= 0 && S.f < LABT[S.lab]; case 'strap': return S.strap === !!n; case 'layers': return S.layers === !!n; case 'hang': return S.hang === !!n;
    case 'tank': return v === 'hang' ? S.hang : !S.hang && Math.abs(S.mm - n) < 0.01; case 'mat': return v === '0' ? S.place === 'lab' : S.place === 'air' && (v === '1' ? S.zones === 2 : S.zones === 0); case 'away': return S.away === !!n; case 'step': return S.step === n; case 'km': return S.km === n;
  }
  return false;
}
