// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'What lies there' },
  { t: 'What is runway debris?', s: 'Anything that does not belong there', set: { mode: 'clear', view: 'row', c: { tool: 'hand' }, play: false }, labels: ['Titanium strip', 'Spanner', 'Tyre piece'],
    b: `<p>Eight things lie on the runway: a strip of metal, a bolt, a spanner, a piece of asphalt, a fuel cap, a wire, a piece of tyre and a plastic sheet.</p><p>All of them are <b>FOD</b>, foreign object debris. It means any object in the movement area that has no job there and can harm an aircraft.</p>
<p>The same three letters are also used for the harm itself, foreign object damage.</p>`,
    acts: [['view:row', 'The whole row'], ['view:rtop', 'From above'], ['tool:hand', 'Pick them up']],
    x: '<b>FOD</b> is an inanimate object within the movement area which has <b>no operational or aeronautical function</b> and may be a hazard to aircraft.',
    q: { q: 'Which of these is FOD?', a: ['A forgotten spanner on the taxiway', 'A runway edge light in its place', 'A hare that crosses the runway', 'A windsock beside the runway'], c: 0, why: 'The spanner has no job there. Lights and windsocks have one, and animals belong to wildlife hazard management.' } },
  { t: 'Where it comes from', s: 'Aircraft, people, pavement, wind', set: { mode: 'eng', view: 'eside', e: { o: 'stone', p: 'taxi', d: 2 } }, labels: ['Piece of asphalt'],
    b: `<p>A small piece of the surface has broken loose. It lies two metres ahead of the engine, and with a little thrust it is drawn in.</p><p>Debris comes from <b>aircraft</b> (panels, caps, tyre pieces), from <b>people</b> (tools, luggage parts), from the <b>pavement</b> (asphalt, stones) and from <b>building sites and wind</b>.</p>
<p>A jet blast over a loose edge blows new stones onto the taxiway. That is one reason to use little thrust there.</p>`,
    acts: [['eo:stone', 'Asphalt'], ['eo:bolt', 'Bolt'], ['eo:plastic', 'Plastic sheet'], ['eo:cap', 'Fuel cap']],
    x: 'Typical sources: <b>aircraft parts, ground equipment, broken pavement, building works, luggage, weather</b>. Good housekeeping on the apron keeps the runway clean.',
    q: { q: 'Which source of debris can a pilot reduce directly?', a: ['Stones blown from the edge, by using little thrust', 'Cracks in the concrete, by landing long', 'Tools left behind, by dimming the lights', 'Plastic from building sites, by using reverse'], c: 0, why: 'Jet blast over unpaved or loose ground lifts stones and throws them onto the pavement.' } },
  { t: 'Mostly metal, often dark', s: 'Hard to see on asphalt', set: { mode: 'clear', view: 'rtop', c: { tool: 'hand' }, play: false }, labels: ['Tyre piece', 'Steel bolt', 'Plastic sheet'],
    b: `<p>Look from above. The white sheet stands out at once. The black tyre piece almost disappears on the asphalt.</p><p>A study in France found that <b>more than 60 %</b> of the pieces were metal and 18 % rubber. <b>Nearly half</b> were dark.</p>
<p>From a cockpit at 150 kt nobody can rely on seeing such a piece in time.</p>`,
    acts: [['view:rtop', 'From above'], ['view:row', 'From the side']],
    x: 'Most common material: <b>metal</b>, then <b>rubber</b>. Dark objects make up nearly half and are easily missed.',
    q: { q: 'Which material is found most often as runway debris?', a: ['Metal', 'Rubber', 'Glass', 'Paper'], c: 0, why: 'In the French study over 60 % was metal, followed by rubber with 18 %.' } },
  { g: '43 centimetres of titanium' },
  { t: 'The strip on the runway', s: 'Paris, 25 July 2000', set: { mode: 'run', view: 'over', t: 26 }, labels: ['Titanium strip', 'Concorde'],
    b: `<p>A Concorde accelerates for take-off. At <b>1,722 m</b> a strip of titanium lies in the way of its left main wheels. It is 43 cm long and 3 cm wide.</p><p>It had fallen from the engine cowl of an airliner that took off <b>five minutes earlier</b>. Nobody knew.</p>
<p>The strip was a replacement part that had not been made or fitted as the manufacturer prescribes.</p>`,
    acts: [['t:26|view:over', 'See it again'], ['view:chase', 'From behind'], ['view:side', 'From the side']],
    x: 'Maintenance must follow <b>approved data</b>. A part that is made or fitted differently can come off and endanger <b>another</b> aircraft.',
    q: { q: 'Where did the metal strip in Paris come from?', a: ['From an aircraft that had taken off five minutes earlier', 'From the Concorde itself', 'From a building site beside the runway', 'From a runway light'], c: 0, why: 'It was a wear strip from an engine cowl of the aircraft that departed before.' } },
  { t: 'Wheel 2 rolls over it', s: '175 kt, one hundredth of a second', set: { mode: 'run', view: 'wheel', t: 37.9 }, labels: ['Wheel 2', 'Titanium strip', 'Tyre piece'],
    b: `<p>You look at the left main gear in slow motion. The right front wheel, <b>wheel 2</b>, rolls over the strip at <b>175 kt</b>.</p><p>The strip cuts the tyre across. The pressure and the spin tear it apart, and large pieces fly off upwards.</p>
<p>The aircraft was already above V<sub>1</sub> of 150 kt.</p>`,
    acts: [['t:39.15|view:wheel', 'The hit again'], ['t:39.15|view:tank', 'Look at the wing'], ['view:side', 'From the side']],
    x: 'A tyre at take-off speed carries <b>high load, high pressure and high spin</b>. A cut that would be harmless at the gate can destroy it on the runway.',
    q: { q: 'Why did the cut destroy the tyre so completely?', a: ['High speed, load and pressure tore the cut open', 'The brakes were still on', 'The tyre was filled with fuel vapour', 'The runway was wet'], c: 0, why: 'The spin alone pulls the tread outwards with great force. A deep cut removes the strength that holds it.' } },
  { t: '4.5 kg against the wing', s: 'The tank breaks from the inside', set: { mode: 'run', view: 'tank', t: 39.1 }, labels: ['Tyre piece', 'Tank 5', 'Torn out'],
    b: `<p>A piece of tyre weighing <b>4.5 kg</b> hits the underside of the wing. Above it lies fuel tank 5, nearly full.</p><p>The rubber does not cut through at this place. The blow sends a <b>pressure wave</b> through the fuel, shown as a white front. A plate of the tank is pushed out from the <b>inside</b>, a little further on.</p>
<p>With no air space in a full tank, the fuel cannot give way.</p>`,
    acts: [['t:39.18|view:tank', 'The blow again'], ['t:39.15|view:wheel', 'From the wheel'], ['view:side', 'From the side']],
    x: 'An impact on a <b>full tank</b> can break it at another place: the liquid passes the <b>pressure</b> on.',
    q: { q: 'How was the tank opened in this accident?', a: ['The pressure wave in the fuel pushed a plate out from inside', 'The strip itself flew into the tank', 'The engine threw a blade into the wing', 'The fuel boiled'], c: 0, why: 'The torn piece of the lower skin showed that it was pushed outwards, away from the point of impact.' } },
  { t: 'Fuel, then fire', s: 'About 60 kg every second', set: { mode: 'run', view: 'chase', t: 38.8 }, labels: ['Fire', 'Concorde'],
    b: `<p>Fuel pours out at about <b>60 kg per second</b>. Little more than a second later it burns behind the wing.</p><p>Engines 1 and 2 lose thrust, because they take in hot gas and pieces. The aircraft turns to the left, towards the runway edge.</p>
<p>In an earlier case in 1979 the leak was only about 4 kg per second, and nothing caught fire.</p>`,
    acts: [['t:38.8|view:chase', 'Again'], ['view:side', 'From the side'], ['view:over', 'From above']],
    x: 'One piece of debris set off a <b>chain</b>: tyre, tank, fire, loss of thrust. Each link removes a protection the next one needs.',
    q: { q: 'What made this case much worse than the tyre burst of 1979?', a: ['The leak was many times larger and caught fire', 'The runway was shorter', 'The aircraft was heavier than its engines could lift', 'The crew used the wrong runway'], c: 0, why: 'About 60 kg/s instead of about 4 kg/s. That much fuel fed a large, steady flame.' } },
  { t: 'Too late to stop', s: 'The strip lay behind V1', set: { mode: 'run', view: 'side', t: 31 }, labels: ['Concorde', 'Fire'],
    b: `<p>V<sub>1</sub> was 150 kt. The wheel hit the strip 6 seconds later at 175 kt, and the fire followed at 182 kt.</p><p>Investigators calculated a stop from that point. The aircraft would have left the end of the runway at <b>74 kt</b>, or at 115 kt with fewer brakes working.</p>
<p>All 109 people on board and 4 on the ground lost their lives. The remaining runway gave no safe choice any more.</p>`,
    acts: [['t:32|view:side', 'From V1'], ['t:39|view:side', 'From the hit'], ['view:over', 'Overview']],
    x: 'Above <b>V<sub>1</sub></b> the take-off is continued. Debris is most dangerous exactly there: <b>high energy and no runway left to stop</b>.',
    q: { q: 'Why was stopping not an option when the fire began?', a: ['The speed was well above V1 and the runway left was too short', 'The wheel brakes are switched off during take-off', 'The tower had not cleared a stop', 'The nose wheel was already in the air'], c: 0, why: 'At 182 kt a stop would have ended beyond the runway end at high speed.' } },
  { t: 'Reading the runway', s: 'The debris tells the story', set: { mode: 'run', view: 'map', t: 45 }, labels: ['Titanium strip', 'Piece of tank 5', 'First soot', 'Lift-off'],
    b: `<p>Afterwards the runway looked like this. First the strip and the tyre pieces, then a plate of the tank, then soot.</p><p>The order shows the cause: the tyre failed <b>before</b> the tank, and the tank <b>before</b> the fire.</p>
<p>That is why nobody clears a runway after an accident until each piece has been photographed and measured.</p>`,
    acts: [['t:26|view:over', 'See the take-off'], ['view:map', 'The runway afterwards']],
    x: 'After an accident, debris is <b>evidence</b>. It stays in place until the investigators release it, except to save lives.',
    q: { q: 'What did the order of the pieces on the runway prove?', a: ['The tyre failed first, then the tank, then came the fire', 'The fire burned the tyre', 'The aircraft landed before the accident', 'The engine broke first'], c: 0, why: 'Strip and rubber lay at about 1,720 m, the tank piece at about 1,800 m, and the first soot at about 1,885 m.' } },
  { t: 'What was changed', s: 'Tyres, tanks and rules', set: { mode: 'tyre', view: 'lab', y: { o: 'strip', kt: 175, ty: 'new' } }, labels: ['Tyre piece', 'Titanium strip'],
    b: `<p>Same strip, same speed, but a tyre of the newer kind. It is cut as well, but it breaks into <b>much smaller pieces</b>.</p><p>The Concorde got such tyres, <b>Kevlar linings</b> in the tanks and stronger protection for cables near the gear.</p>
<p>The European rules for large aeroplanes now ask for proof that pieces of a wheel or tyre do not cause a dangerous fuel leak.</p>`,
    acts: [['ty:new', 'Newer tyre'], ['ty:old', 'Tyre as in 2000'], ['view:low', 'From the front']],
    x: '<b>CS-25.734</b>: protection against <b>wheel and tyre failures</b>. <b>CS-25.963(e)</b>: fuel tank covers must resist tyre pieces and engine debris.',
    q: { q: 'How did the new tyres help?', a: ['They break into smaller pieces with less energy', 'They cannot be cut by metal', 'They roll without air', 'They push debris aside'], c: 0, why: 'A lighter piece carries less energy, so the wing can take the hit.' } },
  { g: 'How debris does damage' },
  { t: 'Speed counts twice', s: 'From 60 kt to 175 kt', set: { mode: 'tyre', view: 'lab', y: { o: 'strip', kt: 175, ty: 'old' } }, labels: ['Tyre piece', 'Titanium strip'],
    b: `<p>A single wheel with a piece of wing above it. At 175 kt the piece carries about 45 kJ, like a car of 1.5 t at <b>28 km/h</b>.</p><p>Now choose 60 kt. The strip only cuts the tyre, and the air stays in.</p>
<p>Energy grows with the <b>square</b> of the speed. The tyre in this model bursts from about 120 kt.</p>`,
    acts: [['kt:60', '60 kt'], ['kt:100', '100 kt'], ['kt:140', '140 kt'], ['kt:175', '175 kt']],
    x: 'Kinetic energy is <b>½ m v²</b>. Twice the speed gives <b>four times</b> the energy.',
    q: { q: 'A piece flies off at 140 kt instead of 70 kt. Its energy is…', a: ['four times as high', 'twice as high', 'the same', 'eight times as high'], c: 0, why: 'The speed enters squared: 2 × 2 = 4.' } },
  { t: 'Sharp beats heavy', s: 'What cuts a tyre', set: { mode: 'tyre', view: 'low', y: { o: 'wrench', kt: 175, ty: 'old' } }, labels: ['Spanner', 'Titanium strip', 'Tyre piece'],
    b: `<p>The spanner weighs four times as much as the strip. Still it only cuts the tyre in this model, while the thin strip destroys it.</p><p>The shape decides: a <b>hard, thin edge</b> that stands up cuts deep. Rubber and plastic do not hurt the tyre.</p>
<p>A cut tyre may look fine and fail on the next take-off. After rolling over something, have the tyres checked.</p>`,
    acts: [['o:wrench', 'Spanner'], ['o:bolt', 'Steel bolt'], ['o:strip', 'Titanium strip'], ['o:rubber', 'Tyre piece']],
    x: 'After rolling over an object: <b>report it</b> and have the <b>tyres inspected</b> before the next flight.',
    q: { q: 'You rolled over a bolt, and the aircraft feels normal. What now?', a: ['Report it and have the tyres checked before the next flight', 'Nothing, a tyre that holds is a good tyre', 'Report it only if the pressure is low', 'Use less thrust next time'], c: 0, why: 'A cut can stay hidden and open under full load. And the bolt is still lying there for the next aircraft.' } },
  { t: 'Into the engine', s: 'The suction reaches the ground', set: { mode: 'eng', view: 'efront', e: { o: 'bolt', p: 'toga', d: 3 } }, labels: ['Steel bolt', 'Suction reaches'],
    b: `<p>The red half circle shows how far the engine can lift this object. At take-off thrust it reaches almost <b>5 m</b> for a bolt.</p><p>The bolt is drawn in and hits the fan blades. Even small <b>nicks</b> can grow into cracks.</p>
<p>Choose idle: the circle shrinks and the same bolt stays where it is. The reach in this model is a teaching value.</p>`,
    acts: [['p:toga|d:3', 'Take-off'], ['p:taxi|d:3', 'Breakaway'], ['p:idle|d:3', 'Idle'], ['eo:plastic|p:toga|d:3', 'Plastic sheet']],
    x: 'Low hanging engines are the most exposed. Keep <b>thrust low</b> on dirty ground, and avoid a high setting while standing still.',
    q: { q: 'When is the danger of drawing objects into the engine greatest?', a: ['High thrust while standing still or slow', 'Idle thrust while taxiing', 'Cruise thrust at FL 350', 'Engine off at the gate'], c: 0, why: 'Then the engine takes its air from close to the ground, and a vortex can lift objects.' } },
  { g: 'Finding it' },
  { t: 'Driving the runway', s: 'At least twice a day', set: { mode: 'find', view: 'fcar', f: { m: 'car', kmh: 50, pass: 1 } }, labels: [],
    b: `<p>You sit in the inspection car. The runway is closed while you drive along it and look for debris, damage and faulty lights.</p><p>At larger aerodromes, code number 3 or 4, this happens at least <b>twice a day</b>. At small ones, at least once.</p>
<p>In addition there is an inspection after each report, after an accident and after building works.</p>`,
    acts: [['view:fcar', 'Driver'], ['view:ftrk', 'Beside the car'], ['view:fover', 'Whole runway']],
    x: 'Movement area inspections: code number <b>1 or 2 at least once a day</b>, code number <b>3 or 4 at least twice a day</b>.',
    q: { q: 'How often is the movement area of a code number 4 aerodrome inspected at least?', a: ['Twice a day', 'Once a day', 'Once a week', 'Before each landing'], c: 0, why: 'Twice for code number 3 or 4, once for code number 1 or 2.' } },
  { t: 'Slower and twice', s: 'How many of 13 are found?', set: { mode: 'find', view: 'fover', f: { m: 'car', kmh: 90, pass: 1 } }, labels: ['Inspection car', 'New strip'],
    b: `<p>Thirteen objects lie here. At 90 km/h the driver finds only about half. Green means found, red means missed.</p><p>Take <b>50 km/h</b> and <b>two passes</b>, one on each side. Now nearly all are found, but the runway is closed for twice as long.</p>
<p>If there is time for one pass only, drive <b>against the landing traffic</b>, with beacon and headlights on.</p>`,
    acts: [['kmh:90|pass:1', '90 km/h, once'], ['kmh:50|pass:1', '50 km/h, once'], ['kmh:50|pass:2', '50 km/h, twice'], ['kmh:30|pass:2', '30 km/h, twice']],
    x: '<b>Two or more passes</b> are best. With one pass, drive <b>towards the landing traffic</b>.',
    q: { q: 'Only one pass is possible. Which direction?', a: ['Towards the landing traffic', 'With the landing traffic', 'The direction does not matter', 'Across the runway'], c: 0, why: 'The driver sees an approaching aircraft, and its crew sees the headlights and the beacon.' } },
  { t: 'Five minutes are enough', s: 'The gap between two inspections', set: { mode: 'find', view: 'fover', f: { m: 'car', kmh: 50, pass: 1 }, t: 60 }, labels: ['New strip', 'Inspection car'],
    b: `<p>Watch the place near the beginning of the runway. The car has already passed it. After 75 seconds a new strip falls there, and nobody will see it.</p><p>In Paris the strip had been lying there for about <b>5 minutes</b>. In addition, the afternoon inspection had been put off for a fire drill and not yet done.</p>
<p>An inspection on time would hardly have found that strip. It still matters, because most debris lies there much longer.</p>`,
    acts: [['t:60|m:car|pass:1', 'Car, one pass'], ['m:car|pass:2', 'Two passes'], ['m:radar', 'Fixed radar']],
    x: 'An inspection is a <b>snapshot</b>. Debris that falls a minute later stays until the next one, or until somebody reports it.',
    q: { q: 'Why can two inspections a day not prevent every such accident?', a: ['Debris can fall between them, minutes before the next aircraft', 'Inspections are done only at night', 'Cars may not enter the runway', 'Metal cannot be seen by eye'], c: 0, why: 'In Paris the strip lay there for about five minutes.' } },
  { t: 'Radar and cameras', s: 'Watching between two aircraft', set: { mode: 'find', view: 'fsens', f: { m: 'radar', kmh: 50, pass: 1 } }, labels: [],
    b: `<p>A small radar beside the runway scans the surface all the time. Three of them cover these 4,200 m, and the runway stays <b>open</b>.</p><p>The new strip is found soon after it falls. Then somebody has to look at the picture, stop the traffic and <b>fetch it</b>.</p>
<p>Cameras do the same with pictures but suffer in darkness and rain. Radar on a car sees far ahead of the driver.</p>`,
    acts: [['m:radar|view:fsens', 'Fixed radar'], ['m:cam|view:fsens', 'Cameras'], ['m:mob|view:ftrk', 'Car with radar'], ['m:radar|view:fover', 'Whole runway']],
    x: 'Automatic systems <b>add to</b> the inspections. They do not replace them, and a person confirms each alarm.',
    q: { q: 'What is the main advantage of a fixed debris radar?', a: ['It checks the runway between movements without closing it', 'It removes the debris itself', 'It replaces all inspections by people', 'It warns the pilot directly by voice'], c: 0, why: 'It scans all the time. Removing the object still needs a person on the runway.' } },
  { g: 'Getting rid of it' },
  { t: 'The magnet leaves it', s: 'Titanium does not stick', set: { mode: 'clear', view: 'rside', c: { tool: 'mag' } }, labels: ['Titanium strip', 'Steel bolt', 'Spanner'],
    b: `<p>The car pushes a magnetic bar over the row. The steel bolt and the spanner jump up to it.</p><p>The <b>titanium strip stays</b>. So do aluminium, many stainless steels, stones, rubber and plastic.</p>
<p>A magnet is useful on building sites and aprons, but a clean magnet does not prove a clean runway.</p>`,
    acts: [['tool:mag|view:rside', 'Magnet again'], ['tool:mag|view:row', 'The whole row'], ['tool:mt|view:rside', 'Friction mat']],
    x: 'Magnetic bars lift <b>iron and most steels only</b>. Not titanium, not aluminium, not some stainless steels.',
    q: { q: 'A magnetic bar has cleaned the taxiway. What may still lie there?', a: ['Pieces of titanium and aluminium', 'Steel bolts', 'Iron nails', 'Steel tools'], c: 0, why: 'Aircraft are built largely from materials that no magnet can lift.' } },
  { t: 'Sweep, then trace', s: 'Whose part is it?', set: { mode: 'clear', view: 'rside', c: { tool: 'swp' } }, labels: ['Tyre piece', 'Titanium strip'],
    b: `<p>The vacuum sweeper takes nearly everything. Only the large tyre piece has to be picked up by hand. On runways the brushes should have <b>no metal bristles</b>, because these break off and become debris themselves.</p><p>Then comes the second half of the work: <b>where does it come from?</b></p>
<p>If it is a part of an aircraft, the operators must be told. Somewhere an aircraft is flying without it.</p>`,
    acts: [['tool:swp|view:rside', 'Sweeper'], ['tool:hand|view:row', 'By hand'], ['tool:mag|view:rside', 'Magnet']],
    x: 'Found aircraft parts: <b>keep, note time and place, inform the aircraft operators</b>.',
    q: { q: 'You find a panel with rivets on the runway. What comes after removing it?', a: ['Informing the aircraft operators', 'Throwing it away', 'Waiting for someone to ask for it', 'Repainting the runway'], c: 0, why: 'The aircraft that lost it may be in the air, and it may lose more.' } },
  { t: 'Four parts, one programme', s: 'Prevent, detect, remove, evaluate', set: { mode: 'clear', view: 'row', c: { tool: 'hand' } }, labels: ['Titanium strip', 'Steel bolt', 'Fuel cap'],
    b: `<p>Picking up by hand is slow, but it gets all eight. The cheapest piece is the one that <b>never falls</b>.</p><p>So an aerodrome runs a programme: <b>prevention</b> with training, <b>detection</b>, <b>removal</b> and <b>evaluation</b> of what was found and where.</p>
<p>Example: three bolts in one week at the same stand point to one loose trolley. Repairing it helps more than any sweeper.</p>`,
    acts: [['tool:hand', 'By hand'], ['tool:swp', 'Sweeper'], ['tool:mt', 'Friction mat'], ['tool:mag', 'Magnet']],
    x: '<b>ADR.OPS.B.016</b>: the aerodrome operator establishes a FOD control programme with <b>training, prevention, detection and removal, and analysis of the data</b>.',
    q: { q: 'Who has to run the FOD control programme of an aerodrome?', a: ['The aerodrome operator', 'The airline with the most flights', 'The tower controller on duty', 'The police'], c: 0, why: 'The rules for aerodromes put this duty on the aerodrome operator.' } },
  { g: 'In the cockpit' },
  { t: 'Say it at once', s: 'What, where, when', set: { mode: 'case', view: 'eye', id: 'roll' }, labels: ['Metal strip'],
    b: `<p>You roll for take-off and see a strip of metal ahead at 60 kt. This is the moment to <b>stop</b>.</p><p>Then tell the tower <b>what</b> you saw and <b>where</b>: distance from the threshold, left or right, or the nearest taxiway.</p>
<p>The same goes for a bump, a bang or a missing cap on the walk-around. Your report protects the next aircraft.</p>`,
    acts: [['case:roll', 'At 60 kt'], ['case:bang', 'After V1'], ['case:final', 'On final']],
    x: 'Tell the tower about debris <b>at once</b>. After a report the runway is <b>inspected before</b> the next aircraft uses it.',
    q: { q: 'You feel a bump during the take-off roll and lift off normally. What do you do?', a: ['Tell the tower as soon as you can, so the runway is inspected', 'Write it down and report it after landing', 'Nothing, because the aircraft flies', 'Turn back below 500 ft'], c: 0, why: 'You may have lost something, or rolled over something. The next aircraft is already waiting.' } },
  { t: 'Your turn', s: 'Eight cases, three answers', set: { mode: 'case', id: 'tower' }, labels: [], noSeek: true,
    b: `<p>You are pilot, controller or inspector. Read the black box and answer in the picture.</p><p>Afterwards you see why one answer is better than the others.</p>
<ul><li><b>Report</b> what you see, with the place</li><li><b>Inspect</b> before the next aircraft</li><li><b>Trace</b> where the piece came from</li></ul>`,
    acts: [['case:next', 'Another case'], ['case:part', 'A found part'], ['case:drill', 'The fire drill'], ['tab:decide', 'Practice in the tab']],
    x: '<b>Report, inspect, trace.</b> When in doubt, the runway waits.',
    q: { q: 'A crew reports a possible bump, and the next aircraft is lined up. The best answer?', a: ['Hold it until the runway has been inspected', 'Clear it with a warning to look out', 'Clear it, because nothing was seen', 'Wait for the evening inspection'], c: 0, why: 'Dark pieces cannot be seen from a cockpit at speed. A few minutes of delay are the price of being sure.' } },
];
let LES = null, curLes = -1; const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'runway-debris', open: setupLesson, act, isActive }); }
let startT = 26;                                                        // Beginn des Startlaufs in dieser Lektion
const T0 = () => S.mode !== 'run' ? 0 : S.view === 'wheel' ? 38.2 : S.view === 'tank' ? 39.1 : Math.min(startT, 38.8);
function replay() { setTime(T0()); S.play = S.view !== 'map'; }
function setupLesson(k) {
  curLes = k; if (k < 0) { if (S.mode !== 'run') { S.mode = 'run'; caseUi(); recompute(); } startT = 26; go('over'); replay(); syncUi(); return; } const s = lessonItems[k].set || {}; S.rate = 1;
  if (s.mode === 'case') { newCase(s.id); syncUi(); return; } S.mode = s.mode; caseUi(); S.y = Object.assign(TY0(), s.y || {}); S.e = Object.assign(EN0(), s.e || {}); S.f = Object.assign(FI0(), s.f || {}); S.c = Object.assign(CL0(), s.c || {}); startT = s.mode === 'run' ? s.t : 26;
  recompute(); setTime(s.t || 0); go(s.view); S.play = s.play !== false && s.view !== 'map'; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const KEYM = { dm: 0, o: 'tyre', kt: 'tyre', ty: 'tyre', eo: 'eng', p: 'eng', d: 'eng', m: 'find', kmh: 'find', pass: 'find', seed: 'find', tool: 'clear', sw: 0 };
function act(g) {
  let need = false, view = null, t = null, mode = S.mode;
  for (const p of g.split('|')) {
    const i = p.indexOf(':'), k = p.slice(0, i), v = p.slice(i + 1);
    if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'case') { newCase(v === 'next' ? null : v); syncUi(); return; }
    if (k === 'view') { view = v; continue; } if (k === 't') { t = +v; continue; }
    need = true; if (KEYM[k]) mode = KEYM[k];
    if (k === 'dm') mode = v; else if (k === 'sw') mode = v; else if (k === 'o') S.y.o = v; else if (k === 'kt') S.y.kt = +v; else if (k === 'ty') S.y.ty = v; else if (k === 'eo') S.e.o = v; else if (k === 'p') S.e.p = v; else if (k === 'd') S.e.d = +v;
    else if (k === 'm') S.f.m = v; else if (k === 'kmh') S.f.kmh = +v; else if (k === 'pass') S.f.pass = +v; else if (k === 'seed') S.f.seed = v === 'next' ? S.f.seed % 40 + 1 : +v; else if (k === 'tool') { S.c.tool = v; if (!view && S.view === 'rside') view = 'rside'; }
  }
  if (view && !fits(view, mode)) { const z = VIEWS.find(q => q[0] === view)[3]; if (z !== mode) { mode = z; need = true; } }
  const nm_ = mode !== S.mode; if (nm_) { S.mode = mode; S.rate = 1; caseUi(); } if (need) recompute(); const wasEnd = S.t >= RUN.T - 0.05, wasMap = S.view === 'map';
  if (t !== null) setTime(t); if (view || nm_ || !fits(S.view, mode)) go(view || S.view); if (t !== null) S.play = S.view !== 'map'; else if (need || wasEnd || wasMap || S.mode === 'run' && /^(wheel|tank)$/.test(S.view) && Math.abs(S.t - FOD.HIT) > 0.6) replay(); else if (view) S.play = S.view !== 'map'; syncUi();
}
function isActive(g) {
  return g.split('|').every(p => { const i = p.indexOf(':'), k = p.slice(0, i), v = p.slice(i + 1), multi = g.includes('|');
    if (k === 'view') return S.view === v; if (k === 'tab') return false; if (k === 't') return multi && S.mode === 'find'; if (k === 'case') return S.mode === 'case' && TR.id === v; if (KEYM[k] && S.mode !== KEYM[k]) return false;
    return String({ o: S.y.o, kt: S.y.kt, ty: S.y.ty, eo: S.e.o, p: S.e.p, d: S.e.d, m: S.f.m, kmh: S.f.kmh, pass: S.f.pass, seed: S.f.seed, tool: S.c.tool }[k]) === v; });
}
