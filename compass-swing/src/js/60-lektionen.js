// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'Magnets and iron' },
  { t: 'Three norths', s: 'True, magnetic and compass', labels: ['Magnetic north', 'Compass north', 'Compass'],
    set: { mode: 'swing', pre: 'ferry', h: 60, view: 'field' },
    b: `<p>The green arrow is <b>magnetic north</b>: the direction of the horizontal field of the Earth. The violet arrow is <b>compass north</b>: where the needle in this Cessna really points. The aircraft itself pulls it aside.</p><p>The angle between the two is the <b>deviation</b>.</p>
<ul><li><b>Variation:</b> from true north to magnetic north. It depends on the <b>place</b>.</li><li><b>Deviation:</b> from magnetic north to compass north. It depends on the <b>aircraft and its heading</b>.</li><li>Both are named east or west. East is plus.</li></ul>`,
    acts: [['h:60', 'Heading 060°'], ['h:150', 'Heading 150°'], ['h:240', 'Heading 240°'], ['view:cockpit', 'Read the compass']],
    x: 'Compass + deviation = magnetic. Magnetic + variation = true. <b>East is plus, west is minus</b>. "Deviation east, compass least."',
    q: { q: 'What is deviation?', a: ['The angle between magnetic north and compass north', 'The angle between true north and magnetic north', 'The angle between the field of the Earth and the horizontal', 'The difference between heading and track'], c: 0, why: 'Between true and magnetic north lies variation. The angle to the horizontal is dip, heading to track is drift.' } },
  { t: 'Red and blue poles', s: 'A magnet among the needles', labels: ['Hard iron', 'Earth field'],
    set: { mode: 'bench', sp: 'magnet', h: 90, view: 'top', play: false },
    b: `<p>Every small needle on the table is a compass. Far from the bar they point north. Near the bar they follow <b>its</b> field.</p><p>The north-seeking end is painted <b>red</b>, the south-seeking end <b>blue</b>. Look at the ends of the bar: the red tips of the needles turn towards the blue pole.</p>
<ul><li>Unlike poles attract, like poles repel.</li><li>Field lines leave at the red pole and enter at the blue pole.</li><li>Each needle shows the <b>sum</b> of two fields. This is the whole secret of deviation.</li></ul>`,
    acts: [['sp:earth', 'Only the Earth'], ['sp:magnet', 'With the magnet'], ['view:close', 'Closer'], ['view:top', 'From above']],
    x: '<b>Red</b> = north-seeking pole, <b>blue</b> = south-seeking pole. The red end of a compass needle is attracted by a blue pole.',
    q: { q: 'A blue (south-seeking) pole lies to the right of a compass. What does the north end of the needle do?', a: ['It turns towards the right', 'It turns towards the left', 'Nothing, the poles are alike', 'It dips straight down'], c: 0, why: 'The north-seeking end is red. Red and blue attract each other, so it swings towards the blue pole.' } },
  { t: 'Hard iron', s: 'It keeps its magnetism', labels: ['Hard iron'],
    set: { mode: 'bench', sp: 'magnet', view: 'all', play: true },
    b: `<p>The bar turns, and its red end stays red. This is <b>hard iron</b>: difficult to magnetise, but it keeps its magnetism for years.</p>
<ul><li>In the aircraft: crankshaft, engine parts, bolts and other hardened steel.</li><li>It gets its magnetism when the aircraft is <b>built</b>, hammered and riveted while standing on one heading, or later by a <b>lightning strike</b>.</li><li>It turns <b>with</b> the aircraft. For the compass it is a magnet fixed to the airframe.</li></ul>`,
    acts: [['sp:magnet', 'Hard iron'], ['sp:soft', 'Soft iron'], ['view:top', 'From above'], ['play:1', 'Turn again']],
    x: 'Hard iron = <b>permanent</b> magnetism. Its strength does <b>not</b> depend on heading or latitude.',
    q: { q: 'Which statement about hard iron magnetism in an aircraft is correct?', a: ['It is permanent and turns with the aircraft', 'It is induced again on every heading', 'It disappears when the engine stops', 'It changes sign at the magnetic equator'], c: 0, why: 'Hard iron keeps its poles. Only induced magnetism, in soft iron, follows the field around it.' } },
  { t: 'Soft iron', s: 'A magnet on loan', labels: ['Soft iron'],
    set: { mode: 'bench', sp: 'soft', view: 'all', play: true },
    b: `<p>Same bar, other material. Watch the colours while it turns: the ends are strong in line with the field, <b>fade</b> when the bar lies across it, and then <b>change places</b>.</p>
<ul><li><b>Soft iron</b> is easy to magnetise and loses it just as easily.</li><li>It has no magnetism of its own. The field of the Earth <b>induces</b> it.</li><li>So its effect depends on <b>heading, attitude and latitude</b>.</li></ul>`,
    acts: [['h2:0', 'Along the field'], ['h2:90', 'Across the field'], ['h2:180', 'Turned round'], ['play:1', 'Let it turn']],
    x: 'Soft iron = <b>temporary, induced</b> magnetism. It changes with heading and with the magnetic latitude.',
    q: { q: 'What happens to the magnetism of a soft iron bar that is turned by 180° in the field of the Earth?', a: ['Its poles change ends', 'It stays exactly as it was', 'It becomes permanent', 'It doubles'], c: 0, why: 'The field induces the poles again. The end that points north is always the north-seeking one.' } },
  { t: 'Current makes a field', s: 'Wires, radios and lights', labels: ['Wire with current', 'Earth field'],
    set: { mode: 'bench', sp: 'wire', view: 'all' },
    b: `<p>A copper wire is not magnetic. But when a <b>direct current</b> flows, a field runs in circles around it. The needles close to the wire show the circle.</p>
<ul><li>Switch the current off: the disturbance is gone at once.</li><li>Reverse it: the circle runs the other way.</li><li>Two wires close together, one there and one back, almost cancel. That is why cables near the compass are <b>twisted in pairs</b>.</li><li>Aluminium, copper and brass do nothing by themselves. They are used around the compass.</li></ul>`,
    acts: [['cur:1', 'Current up'], ['cur:-1', 'Current down'], ['cur:0', 'Switched off'], ['sp:alu', 'Aluminium']],
    x: 'Electrical deviation appears only when the equipment is <b>on</b>. The card must say if the swing was done with the <b>radios on or off</b>.',
    q: { q: 'Why does a compass correction card state whether the radios were on?', a: ['Their current creates a field that changes the deviation', 'Radio waves turn the magnetic north pole', 'The radios heat the compass liquid', 'The radios supply the compass with power'], c: 0, why: 'A direct current has a magnetic field. A direct reading compass needs no power at all.' } },
  { g: 'Magnetism in the aircraft' },
  { t: 'Iron in the Cessna', s: 'What disturbs the compass', labels: ['Crankshaft', 'Landing gear legs', 'Cables and radios', 'Control tubes', 'Compass'],
    set: { mode: 'swing', pre: 'ferry', xray: 1, vec: 0, petal: 0, h: 50, view: 'field' },
    b: `<p>The airframe of the Cessna 172 is aluminium, so it is invisible for the compass. What counts is steel and current. <b>Red</b>: hard iron. <b>Blue</b>: soft iron. <b>Yellow</b>: cables and radios.</p>
<ul><li>The compass sits high at the windshield, far away from the engine.</li><li>The effect falls very fast with the distance: twice as far from a small magnet means <b>one eighth</b>.</li><li>So a small thing close by can be worse than the engine. A headset, a phone or a magnetic screwdriver is enough.</li></ul>`,
    acts: [['view:field', 'Aircraft'], ['h:140', 'From the other side'], ['headin:1', 'Headset at the compass'], ['headin:0', 'Take it away']],
    x: 'Keep anything with a magnet or a loudspeaker <b>away from the compass</b>: headset, phone, tablet cover, tools.',
    q: { q: 'A small magnet is moved from 20 cm to 40 cm away from the compass. How large is its field at the compass now?', a: ['About one eighth', 'About one half', 'About one quarter', 'Unchanged'], c: 0, why: 'The field of a small magnet falls with the cube of the distance: 1/2 × 1/2 × 1/2 = 1/8.' } },
  { t: 'Components P and Q', s: 'All the iron in two arrows', labels: ['Magnetic north', 'P', 'Q', 'Compass north'],
    set: { mode: 'swing', pre: 'strike', turn: 1, petal: 0, view: 'field', play: true },
    b: `<p>Nobody measures every bolt. All hard iron together acts like two magnets at the compass: <b>P</b> (red) along the aircraft and <b>Q</b> (yellow) across it. The third one, <b>R</b>, is vertical and does no harm in level flight.</p><p>The aircraft turns. Green stays, red and yellow turn with the aircraft, and violet is the sum.</p>
<ul><li><b>+P</b> pulls the north end of the needle towards the <b>nose</b>, like a blue pole in front.</li><li><b>+Q</b> pulls it towards the <b>right wing</b>.</li><li>Both are negative here, after a lightning strike: P points to the tail.</li></ul>`,
    acts: [['pre:strike', 'Lightning strike'], ['pre:onlyB', 'Only P'], ['pre:onlyC', 'Only Q'], ['view:top', 'From above']],
    x: '<b>P</b> fore and aft, plus = forward. <b>Q</b> athwartships, plus = to starboard. <b>R</b> vertical, plus = down.',
    q: { q: 'Which component describes the hard iron magnetism along the fore-and-aft axis?', a: ['P', 'Q', 'R', 'Z'], c: 0, why: 'P is fore and aft, Q across, R vertical. Z is the vertical component of the field of the Earth.' } },
  { vals: 1, t: 'Coefficient B', s: 'Largest on east and west', labels: ['P', 'Magnetic north', 'Compass north'],
    set: { mode: 'comp', pre: 'onlyB', turn: 1, h: 0, view: 'top', play: true },
    b: `<p>Only P, a pull to the nose. On <b>north</b> the red arrow lies in line with the green one: the needle is only pulled harder, not aside. On <b>east</b> it stands across, and the deviation is largest.</p>
<ul><li>The deviation is <b>B × sin(heading)</b>.</li><li>Zero on N and S, largest on E and W, with opposite signs.</li><li>So measure on E and W: <b>B = (E − W) / 2</b>.</li></ul>`,
    acts: [['h2:0', 'North'], ['h2:90', 'East'], ['h2:180', 'South'], ['h2:270', 'West']],
    x: 'Coefficient <b>B</b>: from component P, varies with the <b>sine</b> of the heading, maximum on <b>E and W</b>.',
    q: { q: 'On which headings is the deviation caused by coefficient B largest?', a: ['East and west', 'North and south', 'NE, SE, SW and NW', 'It is the same on all headings'], c: 0, why: 'On E and W the fore-and-aft component stands across the field of the Earth.' } },
  { vals: 1, t: 'Coefficient C', s: 'Largest on north and south', labels: ['Q', 'Magnetic north', 'Compass north'],
    set: { mode: 'comp', pre: 'onlyC', turn: 1, h: 0, view: 'top', play: true },
    b: `<p>Only Q, a pull to the right wing. Now <b>north</b> is the bad heading: the yellow arrow stands across the green one. On <b>east</b> it lies in line with it and does nothing.</p>
<ul><li>The deviation is <b>C × cos(heading)</b>.</li><li>Largest on N and S, zero on E and W.</li><li>So measure on N and S: <b>C = (N − S) / 2</b>.</li></ul>`,
    acts: [['h2:0', 'North'], ['h2:90', 'East'], ['h2:180', 'South'], ['pre:onlyB', 'Compare with B']],
    x: 'Coefficient <b>C</b>: from component Q, varies with the <b>cosine</b> of the heading, maximum on <b>N and S</b>.',
    q: { q: 'Deviation on north is +4°, on south −2°. How large is coefficient C?', a: ['+3°', '+1°', '+2°', '+6°'], c: 0, why: 'C = (N − S) / 2 = (4 − (−2)) / 2 = +3°.' } },
  { vals: 1, t: 'Coefficient A', s: 'The same everywhere', labels: ['Lubber line', 'Magnetic north'],
    set: { mode: 'comp', pre: 'onlyA', turn: 1, h: 0, view: 'all', play: true },
    b: `<p>The needle is right now: violet lies on green. Still the reading is wrong by 6° on <b>every</b> heading. The compass is mounted slightly turned, so the red <b>lubber line</b> does not point to the nose.</p>
<ul><li>No magnet can correct this. The <b>compass or the sensor</b> is turned in its mount.</li><li>It is the mean of all deviations: <b>A = (N + E + S + W) / 4</b>.</li></ul>`,
    acts: [['h2:0', 'North'], ['h2:120', 'Heading 120°'], ['h2:240', 'Heading 240°'], ['k:-6,0,0', 'Turn the compass straight'], ['k:0,0,0', 'As before']],
    x: 'Coefficient <b>A</b>: <b>constant</b> on all headings, usually a misaligned lubber line. Corrected by <b>turning the instrument</b>.',
    q: { q: 'Deviations: N +3°, E +5°, S −1°, W +1°. How large is coefficient A?', a: ['+2°', '+8°', '0°', '+4°'], c: 0, why: 'A = (3 + 5 − 1 + 1) / 4 = 8 / 4 = +2°.' } },
  { vals: 1, t: 'Four times per turn', s: 'Horizontal soft iron', labels: ['Deviation east', 'Deviation west'],
    set: { mode: 'swing', pre: 'onlyD', turn: 1, h: 0, view: 'top', play: true },
    b: `<p>The coloured band on the ground is the deviation on every heading. Outside the circle it is <b>east</b>, inside it is <b>west</b>. With soft iron there are not two lobes but <b>four</b>.</p>
<ul><li>Horizontal soft iron takes its poles from the heading. The error changes sign <b>four times</b> per turn.</li><li>It is called <b>quadrantal</b> deviation, with the coefficients <b>D</b> (largest on NE, SE, SW, NW) and <b>E</b> (largest on N, E, S, W).</li><li>Turning the screws of a normal compass cannot remove it. In light aircraft it is small.</li></ul>`,
    acts: [['pre:onlyD', 'Soft iron, D'], ['pre:onlyB', 'Hard iron, B'], ['pre:onlyC', 'Hard iron, C'], ['view:all', 'From the side']],
    x: 'B and C are <b>semicircular</b> (two lobes). D and E are <b>quadrantal</b> (four lobes) and come from horizontal <b>soft iron</b>.',
    q: { q: 'What causes quadrantal deviation?', a: ['Horizontal soft iron magnetised by the field of the Earth', 'A lubber line that is not aligned', 'The permanent magnetism of the engine', 'Variation at the place of the swing'], c: 0, why: 'Induced poles change with the heading, so the effect repeats in every quadrant.' } },
  { vals: 1, t: 'The whole curve', s: 'A + B sin + C cos', labels: ['Deviation east', 'Deviation west', 'Compass north'],
    set: { mode: 'swing', pre: 'ferry', turn: 1, h: 0, view: 'all', play: true },
    b: `<p>A real aircraft has everything at once. Watch the violet point on the curve at the top right and the band on the ground: both show the same thing.</p>
<ul><li><b>Deviation = A + B × sin(heading) + C × cos(heading)</b>.</li><li>Here A = +2°, B = +9°, C = −6°.</li><li>On 120°: 2 + 9 × 0.87 − 6 × (−0.5) = <b>about +13°</b>. The fields give 12°, because the formula is meant for small angles.</li></ul>`,
    acts: [['h2:0', 'North'], ['h2:120', 'Heading 120°'], ['h2:210', 'Heading 210°'], ['h2:300', 'Heading 300°']],
    x: 'Learn it by heart: <b>A + B sin(hdg) + C cos(hdg)</b>. The green zone of the curve is ±10°.',
    q: { q: 'A = +1°, B = +4°, C = −2°. What is the deviation on heading 270°?', a: ['−3°', '+5°', '+3°', '−1°'], c: 0, why: 'sin 270° = −1 and cos 270° = 0. So 1 − 4 + 0 = −3°.' } },
  { g: 'The swing' },
  { t: 'When to swing', s: 'The magnetism has changed', labels: ['Deviation east', 'Deviation west', 'Magnetic north', 'Compass north'],
    set: { mode: 'swing', pre: 'done', turn: 1, h: 0, view: 'top', play: true },
    b: `<p>This compass was well compensated: the band is a thin line. In the next step, press <b>Lightning strike</b> and look again.</p>
<ul><li>After a <b>lightning strike</b>, a <b>heavy landing</b> or another shock.</li><li>After an <b>engine change</b> or work with magnetic parts, or new <b>electrical or radio</b> equipment.</li><li>After <b>long storage</b> on one heading, or a move to a very <b>different magnetic latitude</b>.</li><li>At the intervals of the maintenance programme, and whenever the card seems wrong.</li></ul>`,
    acts: [['pre:done', 'Well compensated'], ['pre:strike', 'Lightning strike'], ['pre:ferry', 'Engine change'], ['pre:stored', 'Long storage']],
    x: 'Swing after: lightning, shock, engine or major component change, new electrical equipment, long time on one heading, large change of latitude, <b>doubt</b>.',
    q: { q: 'After which event is a compass swing NOT needed for this reason alone?', a: ['A long flight at the same magnetic latitude', 'A lightning strike', 'An engine change', 'Six months of storage on one heading'], c: 0, why: 'Flying does not change the magnetism of the aircraft. The other three can.' } },
  { t: 'The place for it', s: 'The compass base', labels: ['Buried DC cable', 'Steel hangar', 'Steel mesh in the slab', 'Parked tug', 'Landing compass'],
    set: { mode: 'site', site: 'cable', view: 'all' },
    b: `<p>Before anybody swings an aircraft, the <b>place</b> is surveyed. The needles are drawn six times stronger than real. Dark green means less than 0.1°, yellow is already too much.</p><p>Nothing is to be seen on the grass here, but there is a <b>cable</b> in the ground.</p>
<ul><li>Far from buildings, fences, power lines and vehicles. The FAA suggests 100 ft, the Singapore authority asks for <b>200 m</b> from large magnetic objects.</li><li>No reinforcing steel in the concrete.</li><li>The direction of north may differ by <b>0.25°</b> at most.</li></ul>`,
    acts: [['site:clean', 'Good site'], ['site:cable', 'Buried cable'], ['site:rebar', 'Steel mesh'], ['site:hangar', 'Hangar'], ['site:truck', 'Parked tug']],
    x: 'The compass base must be <b>surveyed</b> and marked. Steel under the surface makes a good-looking place unusable.',
    q: { q: 'Which surface is unsuitable for a compass base?', a: ['Concrete with steel reinforcement', 'Concrete without steel', 'Asphalt on gravel', 'Short grass on firm soil'], c: 0, why: 'The steel mesh bends the field differently at every point. Here the error reaches several degrees.' } },
  { t: 'Prepare the aircraft', s: 'As in flight', labels: ['Landing compass', 'Compass', 'Headset'],
    set: { mode: 'swing', pre: 'ferry', prog: 'abc', view: 'all', vec: 0, petal: 0, play: false, t: 1 },
    b: `<p>The swing must find the magnetism of the aircraft <b>in flight</b>. So everything is set as in cruise: engine running, radios on, doors closed, controls near their cruise position.</p><p>Behind the tail stands the reference, a <b>landing compass</b> on a tripod, far enough from the aircraft.</p>
<ul><li>Loose things out: tools, headsets, clipboards with magnets.</li><li>A tailwheel aircraft may need its tail lifted to the flight attitude.</li><li>Only a <b>non-magnetic</b> screwdriver, made of brass for example.</li></ul>`,
    acts: [['view:all', 'Aircraft'], ['view:cockpit', 'The compass'], ['view:top', 'From above'], ['play:1', 'Start the swing']],
    x: 'Swing with the <b>engine running</b> and the <b>electrical equipment on</b>, in the attitude of level flight.',
    q: { q: 'Why is the engine running during a compass swing?', a: ['To have the same magnetic state as in flight', 'To charge the compass magnets', 'To cool the avionics', 'To turn the aircraft faster'], c: 0, why: 'The generator and its currents are part of the disturbance that the card must describe.' } },
  { vals: 1, t: 'Measure four, then correct', s: 'The method with coefficients', labels: ['Landing compass', 'Deviation east', 'Deviation west'],
    set: { mode: 'swing', pre: 'ferry', prog: 'abc', view: 'top', vec: 0, play: true },
    b: `<p>The Cessna stops on N, E, S and W. Each stop gives one yellow point. Then the three coefficients are computed and taken out: <b>A and C on north, B on east</b>. Watch the band collapse.</p>
<ul><li>N −3°, E +10°, S +9°, W −8°.</li><li>A = (−3 + 10 + 9 − 8) / 4 = <b>+2°</b></li><li>B = (10 − (−8)) / 2 = <b>+9°</b></li><li>C = (−3 − 9) / 2 = <b>−6°</b></li></ul>`,
    acts: [['play:1', 'From the start'], ['t:28', 'Correct A and C'], ['t:39', 'Correct B'], ['t:999', 'After the check swing'], ['tab:swing', 'Do it yourself']],
    x: '<b>Correcting swing:</b> measure on N, E, S, W, compute, compensate. <b>Check swing:</b> measure again and write the card.',
    q: { q: 'Deviations: N −3°, E +10°, S +9°, W −8°. How large is coefficient B?', a: ['+9°', '+2°', '+1°', '−6°'], c: 0, why: 'B = (E − W) / 2 = (10 + 8) / 2 = +9°. The value +2° is A, −6° is C.' } },
  { t: 'How the screws work', s: 'Two pairs of small magnets', labels: ['Fore-and-aft magnets', 'Cross magnets', 'P', 'Q'],
    set: { mode: 'comp', pre: 'onlyB', h: 90, view: 'screws' },
    b: `<p>Under the compass sit two pairs of tiny magnets. When the two magnets of a pair lie <b>opposite</b> to each other, they cancel. Turn the screw and they open like <b>scissors</b>: now a field remains.</p><p>It is set to be exactly as strong as P, but in the <b>other direction</b>.</p>
<ul><li>The <b>E-W screw</b> moves the pair that acts fore and aft. It removes <b>B</b> and is used on E or W.</li><li>The <b>N-S screw</b> moves the pair that acts across. It removes <b>C</b> and is used on N or S.</li></ul>`,
    acts: [['k:0,0,0', 'Neutral'], ['k:0,-7,0', 'Half way'], ['k:0,-14,0', 'B removed'], ['view:top', 'Look at the arrows'], ['view:screws', 'The magnets']],
    x: 'B is corrected with magnets acting <b>fore and aft</b>, C with magnets acting <b>athwartships</b>, A by turning the instrument.',
    q: { q: 'On which heading do you turn the E-W screw of a direct reading compass?', a: ['East or west', 'North or south', 'North-east', 'On any heading'], c: 0, why: 'On E and W the fore-and-aft pair stands across the field and can move the needle. On N it could not.' } },
  { vals: 1, t: 'Half on south, half on west', s: 'The method heading by heading', labels: ['Deviation east', 'Deviation west', 'Landing compass'],
    set: { mode: 'swing', pre: 'ferry', prog: 'faa', view: 'top', vec: 0, play: true },
    b: `<p>Without any calculation: on <b>north</b> turn the N-S screw until the compass reads 360. On <b>east</b> the E-W screw until it reads 090. On <b>south</b> take out only <b>half</b> of the error, on <b>west</b> half as well.</p>
<ul><li>Why half? On north, the screw removed C <b>and</b> A together. On south the wrong part shows up <b>twice</b>.</li><li>Half of it back, and the error is shared between N and S.</li><li>What stays everywhere is coefficient A, here +2°.</li></ul>`,
    acts: [['play:1', 'From the start'], ['t:1', 'North'], ['t:8.5', 'East'], ['t:17.8', 'South: half'], ['t:27', 'West: half']],
    x: 'N and E: remove <b>all</b> of the error. S and W: remove <b>half</b>. Then check every 30° and write the card.',
    q: { q: 'N and E have been set to zero. On south the compass reads 186°. What do you do?', a: ['Turn the N-S screw until it reads 183°', 'Turn the N-S screw until it reads 180°', 'Turn the E-W screw until it reads 183°', 'Leave it and write 186° on the card'], c: 0, why: 'Half of the 6° error is removed on south, with the N-S screw. 3° remain.' } },
  { t: 'The correction card', s: 'FOR and STEER', labels: ['Compass'],
    set: { mode: 'swing', pre: 'done', h: 60, view: 'cockpit', cardOn: 1 },
    b: `<p>Some degrees always remain. The <b>check swing</b> measures them, and the card next to the compass tells the pilot what to steer.</p><p><b>FOR</b> is the magnetic heading that you want. <b>STEER</b> is what the compass must show.</p>
<ul><li>Steps of not more than <b>45°</b> (CS-25), on light aircraft normally <b>30°</b>.</li><li>The card says if the <b>radios</b> were on, and carries the date of the swing.</li><li>After compensation the deviation may not be more than <b>10°</b> on any heading in level flight. Maintenance rules are stricter: Australia asks for 5° on a primary direct reading compass.</li></ul>`,
    acts: [['h:60', 'Heading 060°'], ['h:150', 'Heading 150°'], ['h:240', 'Heading 240°'], ['pre:ferry', 'Before the swing'], ['pre:done', 'After the swing']],
    x: 'FOR = <b>magnetic</b> heading, STEER = <b>compass</b> heading. Largest permitted deviation of the compensated compass: <b>10°</b>.',
    q: { q: 'The card reads: FOR 120, STEER 123. What is the deviation on this heading?', a: ['3° W', '3° E', '123° W', '0°'], c: 0, why: 'The compass reads more than magnetic, so deviation is minus, west: 120 − 123 = −3°. "Deviation west, compass best."' } },
  { g: 'After the swing' },
  { vals: 1, t: 'Far away from home', s: 'Another magnetic latitude', labels: ['Magnetic north', 'P', 'Compass north'],
    set: { mode: 'comp', pre: 'north', k: { a: 0, b: -11, c: 0 }, h: 90, lat: 45, view: 'top' },
    b: `<p>This compass was compensated at home: no deviation on east. Now the aircraft moves north. The horizontal field <b>H</b> gets weaker, the same iron weighs more, and an error comes back.</p>
<ul><li>The compensating magnets are hard iron. They can only cancel <b>hard</b> iron everywhere.</li><li>Part of the error came from <b>vertical soft iron</b>. It is magnetised by the vertical field <b>Z</b>, which grows towards the poles and <b>changes sign</b> south of the magnetic equator.</li><li>So the balance found at home is not right elsewhere.</li></ul>`,
    acts: [['lat:45', 'Home, 45° N'], ['lat:65', '65° N'], ['lat:0', 'Magnetic equator'], ['lat:-35', '35° S']],
    x: 'Deviation from hard iron grows as <b>H gets smaller</b> (1/H). From vertical soft iron it follows <b>Z/H</b>, the tangent of the dip. Swing again after a large change of latitude.',
    q: { q: 'Why does the deviation caused by hard iron increase towards the magnetic poles?', a: ['The horizontal component of the field of the Earth gets weaker', 'The hard iron gets more magnetic', 'The variation gets larger', 'The compass liquid gets colder'], c: 0, why: 'The disturbing field stays the same, but the directing force H becomes smaller.' } },
  { t: 'It was fine yesterday', s: 'Radios and a headset', labels: ['Headset', 'Compass'],
    set: { mode: 'swing', pre: 'done', h: 0, head: 1, cardOn: 0, view: 'cockpit' },
    b: `<p>Heading north, and the compass is wrong by more than 10°. The aircraft is healthy: somebody has put a <b>headset</b> next to the compass. Its loudspeakers contain strong magnets.</p>
<ul><li>Take it away and the reading is right again.</li><li>Then switch radios and lights on: a small error remains as long as the current flows.</li><li>If a compass and the gyro do not agree, first look <b>around the compass</b>, then at the card, then think of a swing.</li></ul>`,
    acts: [['headin:1', 'Headset there'], ['headin:0', 'Taken away'], ['el:1', 'Radios and lights on'], ['el:0', 'All off']],
    x: 'If electrical loads cause a deviation of more than <b>10°</b> in a light aircraft, a placard must say <b>which loads</b> do it.',
    q: { q: 'In flight the compass suddenly disagrees with the runway heading by 12°. What do you check first?', a: ['If a magnetic object lies near the compass', 'If the variation has changed since take-off', 'If the engine must be changed', 'If the pitot heat is broken'], c: 0, why: 'A headset, phone or tablet near the compass is the most common and simplest cause.' } },
  { t: 'Far from the iron', s: 'The remote sensor', labels: ['Remote sensor', 'Compass'],
    set: { mode: 'swing', pre: 'ferry', xray: 1, parts: 'flux', vec: 0, petal: 0, h: 110, view: 'field' },
    b: `<p>The best cure for deviation is <b>distance</b>. A remote indicating compass puts its sensor into the <b>wing</b>, far from the engine, the cockpit and the cables. Only an electrical signal goes to the instrument.</p>
<ul><li>Such a system allows a residual deviation of about <b>2°</b>, instead of 5° for a direct reading compass (Australian and Singapore limits).</li><li>It steadies the signal with a <b>gyro</b>, so there are hardly any turning and acceleration errors.</li><li>It needs electrical power. The simple compass stays on board as the <b>standby</b>.</li></ul>`,
    acts: [['view:field', 'Aircraft'], ['view:top', 'From above'], ['mode:flux', 'Look into the sensor'], ['mode:swing', 'Back to the aircraft']],
    x: 'The detector unit sits in the <b>wing tip or tail</b>, where the aircraft magnetism is smallest.',
    q: { q: 'Why is the flux valve of a remote indicating compass mounted near the wing tip?', a: ['There the magnetic influence of the aircraft is smallest', 'There it is cooled by the airflow', 'There the magnetic dip is zero', 'There it moves least in turns'], c: 0, why: 'Distance from the engine, steel parts and cables keeps the deviation small.' } },
  { t: 'Inside the flux valve', s: 'A compass without a needle', labels: ['Leg 1', 'Leg 2', 'Leg 3', 'Exciter coil', 'Nose'],
    set: { mode: 'flux', turn: 1, h: 0, view: 'all', play: true },
    b: `<p>Nothing turns here except the aircraft. Three iron legs, <b>120°</b> apart, collect the horizontal field of the Earth. The arrows show how much runs along each leg.</p>
<ul><li>The <b>exciter coil</b> in the middle carries alternating current. It saturates the iron again and again, so the steady field of the Earth is let in and out.</li><li>The changing part induces a voltage in the three <b>pick-up coils</b>.</li><li>Every heading gives its own set of three voltages. That is how the system knows the heading.</li><li>The sensor hangs like a <b>pendulum</b>, so it stays level and senses only H.</li></ul>`,
    acts: [['h2:0', 'North'], ['h2:90', 'East'], ['h2:180', 'South'], ['play:1', 'Let it turn'], ['view:top', 'From above']],
    x: 'Flux valve: senses the <b>horizontal component</b>, fed with <b>AC</b>, output of <b>three pick-up coils</b> at 120°. It does not rotate in azimuth against the aircraft.',
    q: { q: 'What does a flux valve sense?', a: ['The direction of the horizontal component of the field of the Earth', 'The vertical component only', 'The rotation of the Earth', 'The variation at the present position'], c: 0, why: 'Hanging level like a pendulum, it measures H relative to the aircraft.' } },
  { t: 'From compass to true', s: 'Use what you have learned', labels: ['Magnetic north', 'Compass north'],
    set: { mode: 'swing', pre: 'ferry', h: 240, view: 'top', petal: 0 },
    b: `<p>The aircraft flies 240° magnetic. The needle follows violet, so the compass reads another number. The way from one to the other is always the same:</p><p><b>Compass, deviation, magnetic, variation, true.</b></p>
<ul><li>To the right in this row: <b>add east, subtract west</b>.</li><li>To the left, from true to compass: the other way round.</li><li>Here: compass 243°, deviation 3° W, gives 240° magnetic. With variation 4° E it is 244° true.</li></ul>`,
    acts: [['h:240', 'Heading 240°'], ['h:120', 'Heading 120°'], ['view:cockpit', 'Read the compass'], ['tab:practice', 'Practice']],
    x: '<b>C D M V T</b>, add east. Compass 243°, deviation 3° W, variation 4° E: 243 − 3 + 4 = <b>244° true</b>.',
    q: { q: 'True heading 100°, variation 5° W, deviation 3° E. Which compass heading do you steer?', a: ['102°', '108°', '098°', '092°'], c: 0, why: 'Magnetic = 100 + 5 = 105°. Compass = 105 − 3 = 102°.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'compass-swing', open: setupLesson, act, isActive, after: (k, st) => { if (k >= 0 && st === 'Watch' && lessonItems[k].vals && !phone() && document.body.classList.contains('ar-fk-nov')) { const b = $('.ar-fk [data-fk=vals]'); if (b) b.click(); } changed(); } }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; Object.assign(S, DEFS(), { cardOn: 0, show: 0, secret: false }, s); setMode(s.mode, s.t || 0, s.view, !!s.play); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
const split = c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; };
const kOf = v => { const [a, b, c] = v.split(',').map(Number); return { a, b, c }; };
function isActive(c) {
  const [k, v] = split(c); if (k === 'view' || k === 'sp' || k === 'site' || k === 'pre' || k === 'mode') return S[k] === v; if (k === 'h') return !S.turn && !S.prog && S.h === +v; if (k === 'h2') return !S.play && Math.abs(CSW.n180(NOW.h - +v)) < 0.6; if (k === 'lat' || k === 'el' || k === 'cur') return +S[k] === +v; if (k === 'headin') return +S.head === +v; if (k === 'k') { const q = kOf(v); return S.k.a === q.a && S.k.b === q.b && S.k.c === q.c; } return false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g), stay = () => { applyMode(); lightMode(); runAll(S.t, 0); if (LES) LES.refresh(); changed(); syncUi(); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (views().some(q => q[0] === v)) go(v); return; }
  if (k === 'mode') { if (v === 'flux') { S.turn = 1; setMode('flux', 0, 'all', true); } else { if (S.mode === 'flux') S.turn = 0; setMode(v, 0, v === 'swing' && S.parts === 'flux' ? 'field' : 'all', !!S.turn); } return; }
  if (k === 'h') { S.h = +v; S.turn = 0; S.prog = ''; stay(); return; }
  if (k === 'h2') { S.t = n360(+v - S.h) / 360 * TURN; S.play = false; shadowT = 0; stay(); return; }
  if (k === 't') { S.t = clamp(+v, 0, TMAX()); S.play = +v < TMAX(); shadowT = 0; stay(); return; }
  if (k === 'play') { S.t = 0; S.play = true; stay(); return; }
  if (k === 'pre') { S.pre = v; S.k = { a: 0, b: 0, c: 0 }; S.cus = null; stay(); return; }
  if (k === 'headin') { S.head = +v; stay(); return; } if (k === 'lat' || k === 'el' || k === 'cur') { S[k] = +v; stay(); return; } if (k === 'k') { S.k = kOf(v); stay(); return; }
  if (k === 'sp') { const same = S.mode === 'bench'; S.sp = v; S.cur = 1; if (!same) { S.h = 0; setMode('bench', 0, 'all', true); } else { S.play = TMAX() > 0 && (S.play || S.tab === 'magnets'); stay(); } return; }
  if (k === 'site') { S.site = v; if (S.mode !== 'site') setMode('site', 0, 'all', false); else stay(); return; }
  if (k === 'prog') { S.prog = v; S.k = { a: 0, b: 0, c: 0 }; S.turn = 0; S.vec = 0; setMode('swing', 0, 'top', true); }
}
