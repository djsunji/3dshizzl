// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'Where, when and which birds' },
  { t: 'Where strikes happen', s: 'Most of them close to the ground', set: { scene: 'fly', run: 'climb', view: 'stat' },
    b: `<p>Each bird in the picture stands for one of 100 reported strikes to airliners, drawn at its height. <b>71 %</b> happen at or below 500 ft, <b>92 %</b> below 3,500 ft (FAA, 1990 to 2025).</p>
<ul><li>That is why take-off, initial climb, approach and landing are the critical phases.</li><li>Above 500 ft strikes become rarer: about a third fewer for every 1,000 ft.</li><li>The fewer strikes above 500 ft cause almost half of the damage: bigger birds, higher speed.</li></ul>`,
    acts: [['view:stat', 'Height bands'], ['view:over', 'Overview'], ['view:chase', 'Behind the aircraft']],
    x: 'Most bird strikes happen below 500 ft, during take-off, approach and landing. High birds are rare but heavy: geese and vultures are met well above 3,000 ft.',
    q: { q: 'In which height band do most bird strikes to airliners happen?', a: ['Ground to 500 ft', '500 to 3,000 ft', '3,000 to 10,000 ft', 'Above 10,000 ft'], c: 0, why: 'About 7 in 10 strikes are reported at or below 500 ft above the ground.' } },
  { t: 'When birds fly', s: 'Dawn, dusk and migration', set: { scene: 'apt', view: 'line', dusk: true },
    b: `<p>Birds follow a timetable. At <b>dawn and dusk</b> they move between the place where they feed and the place where they sleep. In <b>spring and autumn</b> they migrate, often at night and higher up.</p>
<ul><li>In late summer the young birds are out, and they do not know aircraft yet: 54 % of strikes with birds fall in July to October (FAA figures).</li><li>About 3 in 10 strikes happen at night, when nobody sees the flock.</li></ul>`,
    acts: [['dusk:1', 'Dusk'], ['dusk:0', 'Day'], ['view:line', 'Flight line'], ['view:over', 'Airfield']],
    x: 'Expect the most bird movements at dawn and dusk, and during the migrations in spring and autumn.',
    q: { q: 'At what time of day must you expect most bird movements near an aerodrome?', a: ['Around sunrise and sunset', 'At noon', 'At midnight', 'Evenly all day'], c: 0, why: 'Birds commute between roost and feeding ground around sunrise and sunset.' } },
  { t: 'Know your bird', s: 'Mass and flock size decide', set: { scene: 'apt', view: 'lineup' }, labels: ['Starling', 'Herring gull', 'Common buzzard', 'Canada goose'],
    b: `<p>Four birds at the same scale. Two things make a bird dangerous: its <b>mass</b> and the size of its <b>flock</b>.</p>
<ul><li><b>Starling</b>, 80 g: light, but thousands fly in one dense ball. Several go into both engines at once.</li><li><b>Herring gull</b>, about 1 kg: common at aerodromes, in tens or hundreds.</li><li><b>Common buzzard</b>, about 0.9 kg: alone, soars over the grass and hardly gives way.</li><li><b>Canada goose</b>, about 3.6 kg: heavy and in formation. The worst case for an airliner.</li></ul>`,
    acts: [['view:lineup', 'Side by side'], ['view:flock', 'Gulls on the grass'], ['part:engine', 'Into an engine']],
    x: 'Large flocking birds are the greatest hazard: heavy enough to break an engine, and numerous enough to hit several engines.',
    q: { q: 'Which birds are the greatest hazard to an airliner?', a: ['Heavy birds that fly in flocks', 'Single small birds', 'Birds that sit on hangars', 'Single birds of prey'], c: 0, why: 'Mass gives the energy, the flock hits several engines at the same time.' } },
  { g: 'The aerodrome' },
  { t: 'What attracts birds', s: 'Food, water, shelter', set: { scene: 'apt', view: 'over' },
    b: `<p>Birds come for three reasons: <b>food, water and shelter</b>. This airfield offers all three: short grass with worms, a pond next to the runway, and a landfill nearby.</p>
<ul><li>Drain the pond, or cover it with a net, and watch the geese disappear.</li><li>Close the landfill and the gulls lose their reason to come.</li></ul>`,
    acts: [['pond:0', 'Drain the pond'], ['pond:1', 'Pond open'], ['tip:shut', 'Close the landfill'], ['tip:open', 'Landfill open'], ['view:pond', 'At the pond'], ['view:over', 'Airfield']],
    x: 'Attractants are food (landfill, farmland, worms), water (ponds, wetlands) and shelter (trees, buildings, open grass).',
    q: { q: 'Which measure works longest against birds at an aerodrome?', a: ['Removing food, water and shelter', 'Gas cannons on a timer', 'A plastic hawk on the roof', 'Switching on the weather radar'], c: 0, why: 'Birds get used to scaring devices. Without food, water and shelter they have no reason to come.' } },
  { t: 'Landfill and flight line', s: 'The 13 km circle', set: { scene: 'apt', view: 'circle' }, labels: ['Landfill', 'Lake'],
    b: `<p>The gulls sleep on the lake and feed on the landfill. Neither is on the airfield, but their daily <b>flight line crosses the runway</b>.</p>
<ul><li>ICAO therefore looks at the land use in a circle of <b>13 km</b> around the aerodrome reference point.</li><li>New landfills and other attractants should stay out of it, unless a study shows that they are no hazard.</li></ul>`,
    acts: [['view:circle', '13 km circle'], ['view:tip', 'At the landfill'], ['view:line', 'Flight line'], ['tip:shut', 'Close the landfill'], ['tip:open', 'Landfill open']],
    x: 'Land use is assessed within 13 km of the aerodrome reference point. Landfills and other sites that attract wildlife should not be built there.',
    q: { q: 'Why can a landfill 5 km from the runway be a hazard?', a: ['Birds commute to it and cross the flight paths', 'Its smoke hides the runway', 'It reflects the ILS signal', 'It is not a hazard outside the fence'], c: 0, why: 'What counts is the route between food and roost, not only the birds on the airfield.' } },
  { t: 'Grass and habitat', s: 'Make the airfield boring', set: { scene: 'apt', view: 'flock', pond: false },
    b: `<p>Gulls and starlings like <b>short grass</b>: they find worms and see enemies early. In <b>longer grass</b> they feel unsafe and leave.</p>
<ul><li>There is no single right height. Long grass can hide voles, and voles attract buzzards.</li><li>The aerodrome chooses the height for the birds that are the biggest problem there.</li></ul>`,
    acts: [['grass:long', 'Let the grass grow'], ['grass:short', 'Mow it short'], ['view:flock', 'At the gulls'], ['view:over', 'Airfield']],
    x: 'Habitat management (grass height, drainage, no waste, no seeds) is the long-term measure. ICAO gives no single grass height for all aerodromes.',
    q: { q: 'Longer grass on the airfield …', a: ['keeps gulls away but can attract birds of prey', 'attracts gulls', 'has no effect on birds', 'is forbidden everywhere'], c: 0, why: 'Flocking birds avoid it, but small mammals live in it and buzzards hunt them.' } },
  { t: 'Scaring them away', s: 'And why it wears off', set: { scene: 'apt', view: 'truck' }, labels: ['Bird control'],
    b: `<p>The bird control unit drives to the flock and disperses it, with <b>pyrotechnics</b>, recorded <b>distress calls</b> or a <b>laser</b>. Trained dogs and falcons are used as well.</p>
<ul><li>Use the same means three times in a row. The birds learn that nothing happens: this is <b>habituation</b>.</li><li>Change the means and it works again.</li><li>A laser works best in low light. Geese hardly react to distress calls.</li></ul>`,
    acts: [['mean:pyro', 'Pyrotechnics'], ['mean:call', 'Distress call'], ['mean:laser', 'Laser'], ['dusk:1', 'Dusk'], ['target:goose', 'Go to the geese'], ['target:gull', 'Go to the gulls']],
    x: 'Birds get used to every scaring method (habituation). Vary the means, use them sparingly, and combine them with habitat management.',
    q: { q: 'A gas cannon fires every 10 minutes, day after day. What happens?', a: ['The birds get used to it', 'The birds leave for good', 'It works better each day', 'It attracts geese'], c: 0, why: 'A regular bang without any real threat is soon ignored.' } },
  { t: 'Birds on the runway', s: 'Do not take off', set: { scene: 'apt', view: 'ready', show: 'wait', tip: 'shut', pond: false }, labels: ['Bird control', 'Gulls'],
    b: `<p>You are lined up on runway 27 and see gulls on the runway. <b>Do not start the take-off roll.</b> Tell the tower and wait until the birds are gone.</p>
<ul><li>Call the bird control unit and watch the flock leave.</li><li>The commander reports a potential bird hazard to ATS as soon as the workload allows.</li><li>Aerodrome staff inspect the runway before movements. Tower and ATIS pass bird activity on to the crews.</li></ul>`,
    acts: [['mean:pyro', 'Send bird control'], ['mean:call', 'Distress call'], ['view:pilot', 'Pilot’s view'], ['view:ready', 'Behind the aircraft']],
    x: 'If birds are on the runway, delay the take-off and inform ATC. On observing a potential bird hazard the commander informs the ATS unit as soon as workload allows.',
    q: { q: 'Before take-off you see a flock on the runway. You …', a: ['wait and inform the tower', 'take off quickly at full thrust', 'switch on the weather radar to scare them', 'take off with the lights off'], c: 0, why: 'Waiting costs minutes. Weather radar does not scare birds.' } },
  { t: 'Warnings before the flight', s: 'AIP, NOTAM, BIRDTAM, ATIS', set: { scene: 'apt', view: 'line', dusk: true }, labels: ['Gulls'],
    b: `<p>Permanent bird concentrations and migration routes stand in the <b>AIP</b> (ENR 5.6 and the aerodrome section). Short-term activity comes by <b>NOTAM</b> and <b>ATIS</b>.</p>
<ul><li>A <b>BIRDTAM</b> is a special NOTAM about bird migration, used mostly in northern Europe and started by the military.</li><li>It gives the area, the heights, the validity and an intensity from 0 to 8. Only <b>5 or more</b> is published.</li><li>Birds in the ATIS belong in the take-off or approach briefing.</li></ul>`,
    acts: [['view:line', 'Flight line'], ['view:circle', 'From above'], ['dusk:0', 'Day']],
    x: 'BIRDTAM: intensity 0 to 8, published from 5. Permanent information on bird migration is in the AIP, ENR 5.6.',
    q: { q: 'What does a BIRDTAM with intensity 7 tell you?', a: ['Very heavy bird migration in the area given', '7 birds were seen', 'The strike rate is 7 %', 'Birds fly at 7,000 ft'], c: 0, why: 'The scale runs from 0 to 8. Only intensities of 5 and above are published.' } },
  { g: 'The impact' },
  { t: 'Energy: speed squared', s: '½ m v²', set: { scene: 'imp', part: 'wind', bird: 'gull', kt: 250, view: 'part' },
    b: `<p>The impact energy is <b>½ m v²</b>. Double the mass and it doubles. Double the speed and it is <b>four times</b> as high.</p>
<ul><li>Slow the same gull down and speed it up, and compare the energy on the card.</li><li>With heavy birds reported, a lower speed is your best protection. That also speaks for 250 kt or less below 10,000 ft.</li></ul>`,
    acts: [['kt:150', '150 kt'], ['kt:250', '250 kt'], ['kt:300', '300 kt'], ['bird:goose', 'Goose'], ['bird:gull', 'Gull'], ['bird:star', 'Starling']],
    x: 'Impact energy grows linearly with the mass of the bird and with the square of the speed. Speed matters more.',
    q: { q: 'Your speed is 300 kt instead of 150 kt. The impact energy of the same bird is …', a: ['four times as high', 'twice as high', 'the same', 'eight times as high'], c: 0, why: 'Energy goes with the square of the speed: 2² = 4.' } },
  { t: 'What the airframe must take', s: 'CS-25: a bird of 1.8 kg', set: { scene: 'imp', part: 'wing', bird: 'goose', kt: 250, view: 'whole' }, labels: ['Windscreen', 'Radome', 'Wing', 'Tail', 'Engine'],
    b: `<p>A large aeroplane must be able to continue safe flight and landing after hitting a bird of <b>1.8 kg (4 lb)</b>, at V<sub>C</sub> at sea level or 0.85 V<sub>C</sub> at 8,000 ft, whichever is more critical.</p>
<ul><li>A goose weighs twice as much. At 250 kt it already carries the energy of the test.</li><li>The windscreen must not be penetrated. One bird must not take out all pitot probes.</li><li>In the USA the tail must withstand 3.6 kg (8 lb).</li></ul>`,
    acts: [['part:wind', 'Windscreen'], ['part:nose', 'Radome'], ['part:wing', 'Wing'], ['part:tail', 'Tail'], ['kt:200', '200 kt'], ['kt:300', '300 kt']],
    x: 'CS-25: continued safe flight and landing after a 1.8 kg (4 lb) bird at V<sub>C</sub>. Small aeroplanes have much weaker protection.',
    q: { q: 'For which bird is the structure of a large aeroplane certified under CS-25?', a: ['1.8 kg at VC at sea level', '0.8 kg at approach speed', '3.6 kg at VMO', '8 kg at V2'], c: 0, why: '1.8 kg (4 lb) at VC at sea level or 0.85 VC at 8,000 ft, whichever is more critical.' } },
  { t: 'Bird in the engine', s: 'Bypass or core', set: { scene: 'imp', part: 'engine', bird: 'gull', n1: 90, core: false, view: 'cut' },
    b: `<p>The bird hits the fan first. Most of it is thrown outwards into the <b>bypass</b> and leaves at the back. That often costs little thrust. If it enters the <b>core</b>, it reaches the compressor.</p>
<ul><li>Compare bypass and core, and then a gull with a goose.</li><li>You notice it by bangs (compressor surge), vibration, a rising EGT, falling N1 and a smell of burnt feathers in the cabin.</li></ul>`,
    acts: [['core:0', 'Into the bypass'], ['core:1', 'Into the core'], ['bird:gull', 'Gulls'], ['bird:goose', 'Goose'], ['view:cut', 'Cutaway'], ['view:front', 'From the front']],
    x: 'Signs of ingestion: bang, vibration, rising EGT, thrust loss, burnt smell in the cabin. Damage to the core matters most.',
    q: { q: 'What is a typical sign of a bird in the core of the engine?', a: ['Bangs, vibration and a rising EGT', 'A falling cabin altitude', 'A stall warning', 'A flap asymmetry'], c: 0, why: 'Damaged blades disturb the airflow: the compressor surges, the fuel burns with too little air and the EGT rises.' } },
  { t: 'What an engine must take', s: 'CS-E 800 by inlet size', set: { scene: 'imp', part: 'engine', bird: 'goose', n1: 90, core: true, view: 'cut' },
    b: `<p>The test birds depend on the size of the inlet. For an engine of this size (inlet from 1.35 to 3.9 m²):</p>
<ul><li><b>One large bird of 2.75 kg:</b> the engine may fail, but without fire and without parts coming through the casing, and it must be possible to shut it down.</li><li><b>A flock</b> (one bird of 1.15 kg and several of 0.7 kg): at least 75 % thrust must remain, and the engine must keep running for 20 minutes.</li><li>A goose of 3.6 kg is heavier than the test bird.</li></ul>`,
    acts: [['bird:goose', 'Goose'], ['bird:gull', 'Two gulls'], ['bird:star', '30 starlings'], ['core:0', 'Into the bypass'], ['core:1', 'Into the core']],
    x: 'After one large bird the engine only has to fail safely. After a medium flock it must still give 75 % thrust. No engine is certified to keep running with geese in the core.',
    q: { q: 'After swallowing a single large bird, a certified engine …', a: ['may lose all thrust but must fail safely', 'must give full thrust', 'must give 75 % for 20 minutes', 'may burn but must not stop'], c: 0, why: 'For the large single bird the rule asks for no hazard: no fire, no uncontained parts, safe shutdown.' } },
  { t: 'Thrust makes it worse', s: 'High N1, more damage', set: { scene: 'imp', part: 'engine', bird: 'star', n1: 90, core: true, view: 'front' },
    b: `<p>The fan blades cut into the birds. The faster they turn, the harder the blow. At <b>high thrust</b> the same flock does much more damage than at <b>low thrust</b>.</p>
<ul><li>Send 30 starlings through the engine at 90 % and at 45 % N1 and compare the thrust.</li><li>This is the reason for the rule on short final, which comes later.</li></ul>`,
    acts: [['n1:90', 'N1 90 %'], ['n1:45', 'N1 45 %'], ['bird:star', 'Starlings'], ['bird:goose', 'Goose'], ['view:front', 'From the front'], ['view:cut', 'Cutaway']],
    x: 'Engine damage from birds grows with N1. On short final keep the thrust low rather than going around through the flock.',
    q: { q: 'A flock goes through the engines. When is the damage smallest?', a: ['At low thrust', 'At take-off thrust', 'At go-around thrust', 'Thrust makes no difference'], c: 0, why: 'At low N1 the blades hit the birds with much less speed.' } },
  { g: 'In the cockpit' },
  { t: 'Strike below 100 knots', s: 'Stop', set: { scene: 'fly', run: 'to', hit: 'low', act: 'stop', view: 'bird', t: 14 },
    b: `<p>At <b>80 kt</b> gulls rise in front of you and one hits the right engine. Below 100 kt a rejected take-off is a low risk: <b>stop</b>, leave the runway and have the engines inspected.</p>
<ul><li>Watch how much runway is left.</li><li>Then continue instead: you take unknown damage into the air.</li></ul>`,
    acts: [['act:stop', 'Reject'], ['act:go', 'Continue'], ['view:bird', 'From the flock'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot’s view'], ['view:side', 'From the side']],
    x: 'Below 100 kt: reject after a bird strike. Then have the aircraft inspected before the next take-off.',
    q: { q: 'At 70 kt in the take-off roll a gull goes into an engine. You …', a: ['reject the take-off', 'continue, the engine still runs', 'continue at full thrust', 'rotate early'], c: 0, why: 'At low speed stopping is easy, and damage can be found on the ground.' } },
  { t: 'Strike near V1', s: 'Stop before, go after', set: { scene: 'fly', run: 'to', hit: 'late', act: 'go', view: 'chase', t: 34 },
    b: `<p>Between 100 kt and <b>V<sub>1</sub></b> reject if thrust is lost. After V<sub>1</sub> you <b>continue</b>: the aircraft climbs on one engine, but it no longer stops on the runway.</p>
<ul><li>Strike just after V<sub>1</sub>: continue, then reject.</li><li>Strike at 125 kt: reject, then try to continue.</li></ul>`,
    acts: [['hit:late', 'Just after V1'], ['hit:mid', 'At 125 kt'], ['act:go', 'Continue'], ['act:stop', 'Reject'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Between 100 kt and V<sub>1</sub>: reject for a thrust loss. From V<sub>1</sub>: continue, unless the aircraft cannot fly safely.',
    q: { q: 'Just after V1 birds hit one engine and it loses thrust. You …', a: ['continue and fly the engine failure procedure', 'reject at once', 'reduce thrust on both engines', 'land straight ahead on the runway'], c: 0, why: 'After V1 the remaining runway is too short to stop, but the climb on one engine is assured.' } },
  { t: 'Birds ahead: climb', s: 'Most birds dive', set: { scene: 'fly', run: 'avoid', act: 'up', view: 'chase', t: 5 },
    b: `<p>Geese ahead at the same height. Many birds <b>dive</b> when they see a threat. So if you have time to react, go <b>above</b> them, within safe speed limits.</p>
<ul><li>Climb and see how the gap opens.</li><li>Descend: you and the birds go to the same place.</li></ul>`,
    acts: [['act:up', 'Climb'], ['act:down', 'Descend'], ['act:none', 'Do nothing'], ['view:pilot', 'Pilot’s view'], ['view:bird', 'From the flock'], ['view:chase', 'Behind']],
    x: 'Avoid birds by flying above them: they usually break downwards. Lights on below 10,000 ft help them to see you. Weather radar does not.',
    q: { q: 'In flight you see a flock ahead at your height. The best avoiding action is usually to …', a: ['climb above it', 'descend below it', 'turn off the lights', 'accelerate through it'], c: 0, why: 'Birds that feel threatened mostly dive. Keep a safe speed while you climb.' } },
  { t: 'Geese in both engines', s: 'US Airways 1549, 2009', set: { scene: 'fly', run: 'geese', act: 'go', view: 'chase', t: 8 },
    b: `<p>On 15 January 2009 an A320 met Canada geese at about <b>2,800 ft</b>, shortly after take-off from New York. Both engines lost almost all thrust. About 3½ minutes later it was on the Hudson River, and all 155 people survived.</p>
<ul><li>Here an A321neo has the same strike. Fly the aircraft first: best glide speed.</li><li>Then try a relight, start the APU and choose a landing place that you reach for sure.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:over', 'Overview'], ['view:bird', 'From the flock'], ['ev:hit', 'The strike'], ['ev:glide', 'The glide'], ['ev:water', 'Over the lake']],
    x: 'Large flocking birds can stop all engines at once. Priority: fly the aircraft, glide speed, relight, APU, landing site.',
    q: { q: 'Why did both engines fail on flight 1549?', a: ['Geese heavier than the test bird entered both cores', 'The fuel was contaminated', 'The crew shut down the wrong engine', 'Ice blocked the inlets'], c: 0, why: 'The geese weighed about 8 lb each. The engines were certified with a single bird of 4 lb.' } },
  { t: 'Birds on short final', s: 'Land, do not go around', set: { scene: 'fly', run: 'app', act: 'land', view: 'chase', t: 13 },
    b: `<p>At 100 ft a flock of starlings rises in front of you. <b>Keep the thrust low, fly through it and land.</b></p>
<ul><li>Then try the go-around: the engines run up just as the birds go in, and both lose thrust.</li><li>This happened to a Boeing 737-800 in Rome Ciampino in 2008. The investigators counted 86 impacts, and the left main gear collapsed on landing.</li><li>If you see the birds early, a go-around well before the flock is still fine.</li></ul>`,
    acts: [['act:land', 'Land'], ['act:ga', 'Go around'], ['view:chase', 'Behind'], ['view:bird', 'From the flock'], ['view:pilot', 'Pilot’s view'], ['view:side', 'From the side']],
    x: 'Birds on short final: do not go around. Fly through at low thrust and land. After a strike avoid reverse thrust if you can.',
    q: { q: 'At 100 ft on a stable approach you fly into a flock of birds. You …', a: ['continue and land with low thrust', 'go around with full thrust', 'pull up at idle', 'turn away steeply'], c: 0, why: 'High thrust makes the engine damage worse, and a go-around needs exactly the thrust you may lose.' } },
  { t: 'After the strike', s: 'Land, inspect, report', set: { scene: 'fly', run: 'app', act: 'land', view: 'side', t: 34 },
    b: `<p>After a strike in the air: check the engine values, fly the checklist and land at a suitable aerodrome. On the ground the aircraft is <b>inspected before the next flight</b>.</p>
<ul><li>On a dry, long runway do without reverse thrust: it would increase the damage.</li><li>Damage or loss of an essential service: the commander sends a <b>written report</b> to the authority after landing.</li><li>Under the EU reporting rules this is due within 72 hours. States pass the data on to the ICAO system <b>IBIS</b>.</li><li>Keep feathers and remains: they show which species it was.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:chase', 'Behind'], ['kt:150', 'A smear on the windscreen'], ['ev:td', 'Touchdown']],
    x: 'After a strike with significant damage or loss of an essential service the commander submits a written bird strike report after landing. ICAO collects the data in IBIS.',
    q: { q: 'To which ICAO system are bird strike reports sent?', a: ['IBIS', 'AFTN', 'ACARS', 'RAIM'], c: 0, why: 'IBIS is the ICAO Bird Strike Information System.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'vogelschlag', open: setupLesson, act, isActive }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; Object.assign(S, STD); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; setScene(s.scene, s.view, s.t || 0); S.play = true; syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const HITT = () => Math.max(0, (RUN.hit || RUN.pass || { t: 8 }).t - 8);
const APTV = /^(over|flock|truck|line|circle|tip|pond|ready|lineup)$/;
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 't') { setTime(n); S.play = true; syncUi(); return; }
  if (k === 'view') { const sc = /^(over|pilot)$/.test(v) ? (curLes >= 0 && !viewList().includes(v) ? lessonItems[curLes].set.scene : S.scene) : APTV.test(v) ? 'apt' : /^(stat|chase|bird|side)$/.test(v) ? 'fly' : 'imp'; if (sc !== S.scene) { const d = curLes >= 0 ? lessonItems[curLes].set : {}; Object.assign(S, STD); for (const n in STD) if (d[n] !== undefined) S[n] = d[n]; setScene(sc, v, d.t || 0); S.play = true; syncUi(); return; } if (S.show === 'wait' && GRP.gull.st !== 'ground' && GRP.gull.tau > 8) { GRP.gull.st = 'ground'; GRP.gull.tau = 0; } go(v); if (S.scene === 'fly' && RUN && !/over|stat/.test(v)) { const h = RUN.hit || RUN.pass; if (S.t >= RUN.T - 0.1 || (v === 'bird' && h && S.t > h.t + 6)) setTime(h ? HITT() : 0); S.play = true; } if (S.scene === 'imp') IM.tau = 0; syncUi(); return; }
  if (k === 'ev') { if (S.scene !== 'fly' && curLes >= 0) act('view:chase'); const e = BS.evOf(RUN, v); if (e) { setTime(Math.max(0, e.t - (v === 'glide' ? 1 : 4))); if (S.view === 'bird' && v !== 'hit') go('chase'); S.play = true; } syncUi(); return; }
  if (/^(grass|tip|pond|dusk|target|mean)$/.test(k)) { if (S.scene !== 'apt') { Object.assign(S, STD); setScene('apt', 'over', 0); }
    if (k === 'mean') { if (/circle|lineup|line|tip/.test(S.view)) go('truck'); useMean(v); } else if (k === 'target') { if (v === 'goose' && !S.pond) { S.pond = true; habChanged(); } aimAt(v); go('truck'); } else if (k === 'dusk') { S.dusk = v === '1'; applyTheme(); }
    else { S[k] = k === 'pond' ? v === '1' : v; if (k === 'pond' && !S.pond && S.target === 'goose') S.target = 'gull'; habChanged(); if (k === 'grass' && !/flock|over/.test(S.view)) go('flock'); if (k === 'tip' && !/circle|tip|over|line/.test(S.view)) go('over'); }
    S.play = true; syncUi(); return; }
  if (/^(run|hit|act)$/.test(k)) { if (k === 'run') { S.run = v; S.act = { to: 'stop', avoid: 'up', app: 'land' }[v] || 'go'; if (v === 'to' && !S.hit) S.hit = 'low'; } else S[k] = v; if (S.scene !== 'fly') setScene('fly', 'chase', 0); else recompute(); if (k === 'run') go(v === 'climb' ? 'stat' : 'chase'); else if (S.view === 'stat') go('chase'); buildViews(); setTime(HITT()); S.play = true; syncUi(); return; }
  if (/^(part|bird|kt|n1|core)$/.test(k)) { const was = S.scene, wp = S.part === 'engine', w0 = S.view === 'whole'; if (was !== 'imp') Object.assign(S, STD); S[k] = k === 'core' ? v === '1' : k === 'kt' || k === 'n1' ? n : v; if ((k === 'n1' || k === 'core') && S.part !== 'engine') S.part = 'engine'; if (k === 'kt' && S.part === 'engine') S.part = 'wind'; const e = S.part === 'engine'; if (was !== 'imp') setScene('imp', e ? 'cut' : 'part', 0); else if (k === 'part' || e !== wp || w0) { buildViews(); go(e ? 'cut' : 'part'); } IM.tau = 0; S.play = true; syncUi(); }
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'dusk') return S.scene === 'apt' && S.dusk === (v === '1'); if (/^(grass|tip|target)$/.test(k)) return S.scene === 'apt' && S[k] === v; if (k === 'pond') return S.scene === 'apt' && S.pond === (v === '1'); if (k === 'mean') return S.scene === 'apt' && (APT.pend === v || (FX.t >= 0 && FX.mean === v));
  if (/^(run|hit|act)$/.test(k)) return S.scene === 'fly' && S[k] === v; if (S.scene !== 'imp') return false; if (k === 'part') return S.part === v && S.view !== 'whole'; if (k === 'bird') return S.bird === v; if (k === 'kt') return S.part !== 'engine' && S.kt === +v; if (k === 'n1') return S.part === 'engine' && S.n1 === +v; if (k === 'core') return S.part === 'engine' && S.core === (v === '1'); return false;
}
