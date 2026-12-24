// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter und Zustand ein (alles andere fällt auf DEF zurück), tt = Stand der Zeitleiste, h = Stunde.
// Inhalt nach den EASA-Lernzielen 070 (Langstrecken- und Polarflüge), Quellen im README. Zahlen aus 05-rechnen.js, geprüft in pruefen.js.
const LESSONS = [
  { g: 'The polar route' },
  { t: 'Over the top of the world', s: 'Helsinki to Tokyo', labels: ['Helsinki', 'Tokyo', 'North Pole'],
    set: { mode: 'route', view: 'pole', h: 0.2, ov: 'rus', play: true },
    b: `<p>You look down on the North Pole. The white line is the route of an A350-900 from Helsinki to Tokyo: past Svalbard, over the pole and through the Bering Strait.</p>
<p>The dashed red line is the shorter way through Russia. Airlines from the EU have not been allowed to fly there since 2022. The polar route takes almost <b>13 hours</b> instead of 9.</p>
<ul><li>Move the time slider and follow the aircraft.</li><li>Switch the way through Russia off and on.</li></ul>`,
    acts: [['ov:rus', 'Through Russia'], ['view:chase', 'Close to the aircraft'], ['view:pole', 'From above the pole']],
    x: 'Polar routes connect Europe, North America and Asia. They are chosen for distance, wind and closed airspace.',
    q: { q: 'Why do some flights from Europe to Japan cross the North Pole?', a: ['The shorter way is closed to them, and the pole is the next best', 'The air is warmer over the pole', 'There are more airports along the way', 'Radio reception is best there'], c: 0, why: 'With Russian airspace closed, the ways left are over the pole or south of Russia. Air, airports and radio are all worse up there.' } },
  { t: 'The line at 78° North', s: 'Where polar rules begin', labels: ['78', 'North Pole'],
    set: { mode: 'route', view: 'pole', h: 2.3 },
    b: `<p>The orange dashed circle lies at <b>78° North</b>. The American rules call everything inside it the <b>North Polar area</b>. An operator needs its own approval to fly there.</p>
<p>The South Polar area begins at 60° South. The European rules draw no such circle, but ask for the same things: alternates, radio, equipment and training for the route.</p>
<ul><li>Fly in and out of the circle. How long is the aircraft inside?</li></ul>`,
    acts: [['h:2.35', 'Into the circle'], ['h:3.95', 'At the pole'], ['h:5.35', 'Out again']],
    x: 'FAA: North Polar area = north of 78° N, South Polar area = south of 60° S. Approval needs diversion airports, a recovery plan, a fuel freeze strategy, radio, MEL changes, training and cold-weather suits.',
    q: { q: 'Where does the North Polar area of the FAA begin?', a: ['78° North', '66.5° North, the Arctic Circle', '60° North', '82° North'], c: 0, why: 'North of 78° N. The 60° line is the southern limit, and 82° N is about where geostationary satellites are lost.' } },
  { t: 'Three things run short', s: 'Airports, radio, warmth', labels: ['A350'],
    set: { mode: 'route', view: 'pole', h: 3.95, ov: 'time' },
    b: `<p>Over the pole three things run short that are normal elsewhere:</p>
<table class="tbl"><tr><td>Airports</td><td>hours away</td></tr><tr><td>Radio</td><td>no VHF, no usual satellite</td></tr><tr><td>Warmth</td><td>cold fuel, cold ground</td></tr></table>
<ul><li>Switch from one map to the next. All three problems peak near the pole.</li></ul>`,
    acts: [['only:time', 'Airports'], ['only:geo', 'Radio'], ['only:cold', 'Cold air']],
    x: 'Polar flight planning means: alternates with a recovery plan, communication along the whole route, and fuel temperature.',
    q: { q: 'Which three subjects need special planning on a polar route?', a: ['Alternates, communication, fuel temperature', 'Noise, slots, bird strike', 'Runway length, wake turbulence, icing on departure', 'Oxygen, ditching, sandstorms'], c: 0, why: 'Few airports, weak radio and very cold air are what makes the pole different from other long routes.' } },
  { g: 'Few alternates' },
  { t: 'The empty map', s: 'Minutes to the next runway', labels: ['Rovaniemi', 'Fairbanks', 'A350'],
    set: { mode: 'route', view: 'pole', h: 4.1, ov: 'time' },
    b: `<p>Green means close to an airport, yellow far, <b>red more than 3 hours away</b> on one engine. Only four airports count here: Rovaniemi, Fairbanks, Cold Bay and Sapporo.</p>
<p>Just past the pole the next runway is more than <b>3 hours</b> away. The yellow line shows which one it is.</p>
<ul><li>Move the time slider: when does the yellow line jump to another airport?</li></ul>`,
    acts: [['h:1.2', 'Off Norway'], ['h:4.0', 'Near the pole'], ['h:7.0', 'Bering Strait'], ['h:9.0', 'Aleutians']],
    x: 'The farthest point from any alternate decides which EDTO approval the flight needs.',
    q: { q: 'What decides how much EDTO time a polar route needs?', a: ['The point of the route that is farthest from an adequate airport', 'The total length of the route', 'The time spent north of 78° N', 'The distance between departure and destination alternate'], c: 0, why: 'The one-engine-out flying time from the worst point must fit into the approval. The length of the whole route does not matter.' } },
  { t: 'One more airport helps', s: 'The wall of minutes', labels: ['A350', 'Pituffik', 'Fairbanks'],
    set: { mode: 'route', view: 'low', h: 4.1, ov: 'time', set: 'plan', card: 'near' },
    b: `<p>The wall on the route shows the minutes to the next airport. The white line is <b>180 minutes</b>. Without help from Greenland the wall rises above it.</p>
<p>With <b>Pituffik</b> in Greenland as an alternate the peak near the pole almost disappears. But it is a military base: the operator must ask for it beforehand.</p>
<ul><li>Add and remove Pituffik. Read the longest time in the graph.</li></ul>`,
    acts: [['set:plan', 'Four airports'], ['set:perm', 'With Pituffik'], ['view:pole', 'From above'], ['view:low', 'The wall']],
    x: 'Alternates must be named in the plan and be open and usable: runway, weather, rescue services, permission. More about EDTO in its own model.',
    q: { q: 'A route is 203 minutes from the nearest alternate at its worst point. The operator holds EDTO 180. What is possible?', a: ['Add a suitable alternate nearer to the route', 'Fly it anyway if the weather is good', 'Fly faster on two engines', 'Count the time from the pole only'], c: 0, why: 'Either a nearer alternate or a larger approval is needed. Good weather or a higher normal speed change nothing.' } },
  { t: 'Not every runway counts', s: 'What an alternate must offer', labels: ['Pituffik', 'Longyearbyen', 'Resolute', 'Utqiagvik'],
    set: { mode: 'route', view: 'pole', h: 3.2, ap: 'YRB' },
    b: `<p>The pins stand on real airports. Their colour shows what they are worth to an A350: green usable, yellow by permission, orange <b>emergency only</b>, red unsuitable.</p>
<p>Resolute Bay in Canada has 1,982 m of <b>gravel</b>. An A350 may land there only in a dire emergency.</p>
<ul><li>Choose an airport and compare the runways in the card.</li></ul>`,
    acts: [['ap:YRB', 'Resolute Bay'], ['ap:THU', 'Pituffik'], ['ap:LYR', 'Longyearbyen'], ['ap:FAI', 'Fairbanks']],
    x: 'Check: runway length and strength, approach aids, fire service, opening hours, fuel, parking, shelter for all people on board, help within reach.',
    q: { q: 'Which airport is the best en-route alternate for a wide-body aircraft?', a: ['3,000 m runway, open at night, shelter for 300 people', '1,980 m of gravel, 40 minutes nearer', '3,000 m runway, no permission to use it', '2,500 m runway, closed at weekends'], c: 0, why: 'It must be usable when you need it, and the people must survive there. Nearness alone is not enough.' } },
  { t: 'One runway in the dark', s: 'Longyearbyen, 78° North', labels: ['Your A350', 'Terminal'],
    set: { mode: 'airport', view: 'field', h: 1.5 },
    b: `<p>This is Longyearbyen on Svalbard, with its real mountains. From late October to mid-February the Sun never rises here.</p>
<p>There is <b>one runway</b> of 2,483 m and no parallel taxiway. About 2,500 people live in the town 5 km away. In normal planning big airliners may <b>not</b> use it as an alternate. In an emergency they may.</p>
<ul><li>Look around: where would 280 people go?</li></ul>`,
    acts: [['view:field', 'The airport'], ['view:jet', 'Your aircraft'], ['view:final', 'From the approach']],
    x: 'An airport for emergencies only does not count as an EDTO alternate. The commander may still land there in an emergency.',
    q: { q: 'An airport may only be used in an emergency. Can it be an en-route alternate in the flight plan?', a: ['No, but the commander may use it in an emergency', 'Yes, that is what alternates are for', 'Yes, if it lies north of 78° N', 'No, and it may never be used'], c: 0, why: 'Planned alternates must be available. In an emergency the commander may land anywhere that saves lives.' } },
  { g: 'Weak radio' },
  { t: 'VHF ends at the coast', s: 'Line of sight only', labels: ['A350', 'North Pole'],
    set: { mode: 'route', view: 'pole', h: 1.8, ov: 'vhf' },
    b: `<p>VHF travels in a straight line. At FL 350 it reaches about <b>215 NM</b>, then the Earth is in the way. The green circles show it around stations on the route.</p>
<p>Between Svalbard and Alaska there is no station. The aircraft crosses the pole without VHF contact to the ground.</p>
<ul><li>Fly on and find where the last circle ends and the next one begins.</li></ul>`,
    acts: [['h:1.8', 'Norway'], ['h:2.9', 'Last VHF'], ['h:4.0', 'Nothing'], ['h:6.6', 'Alaska']],
    x: 'VHF range in NM is about 1.23 × √height in ft: at FL 350 around 230 NM in theory, about 200 NM in practice.',
    q: { q: 'Why can a crew over the pole not use VHF to talk to ATC?', a: ['No station is within line of sight', 'Cold air absorbs VHF', 'The compass disturbs the radio', 'VHF is forbidden north of 78° N'], c: 0, why: 'VHF does not bend around the Earth. Without stations on the ice there is nobody within 200 NM.' } },
  { t: 'The satellite sinks', s: 'The limit at 82° North', labels: ['Geostationary', 'A350', 'Lost'],
    set: { mode: 'route', view: 'space', h: 1.2, ov: 'geo' },
    b: `<p>Now you see the Earth from the side, in true scale. A <b>geostationary satellite</b> stands 36,000 km above the equator. The violet lines are its last view of the Earth.</p>
<p>They touch it at <b>81° North</b>. Further north the satellite is below the horizon. In practice SATCOM of this kind ends at about 82°.</p>
<ul><li>Fly north and watch the link to the aircraft.</li></ul>`,
    acts: [['h:1.2', '69° N'], ['h:2.7', '80° N'], ['h:3.9', '89° N'], ['view:pole', 'From above']],
    x: 'Geostationary SATCOM (Inmarsat): usable up to about 82° N and S. North of it: HF voice, HF data link or satellites in polar orbits.',
    q: { q: 'Why is there no geostationary SATCOM near the pole?', a: ['The satellite is below the horizon', 'The aurora destroys the antenna', 'The satellite turns away from the pole', 'The aircraft flies too fast'], c: 0, why: 'It stands above the equator. Seen from 82° N it is at the horizon, further north the Earth hides it.' } },
  { t: 'What still works', s: 'HF and low satellites', labels: ['Iceland Radio', 'Low orbit', 'A350'],
    set: { mode: 'route', view: 'pole', h: 3.7, ov: 'geo,hf' },
    b: `<p>In the violet area two links remain. <b>HF</b> jumps between the Earth and the ionosphere and reaches thousands of kilometres. It crackles, but it reaches the pole.</p>
<p>Satellites in <b>low polar orbits</b> (Iridium) all meet over the pole. There the cover is even better than at the equator. Not every aircraft has them on board.</p>
<ul><li>Switch between HF and low satellites.</li></ul>`,
    acts: [['ov:hf', 'HF'], ['ov:leo', 'Low satellites'], ['ov:geo', 'SATCOM limit']],
    x: 'The crew must have a working long-range link on the whole route: HF voice, HF data link or SATCOM that covers the pole. SELCAL saves listening to the noise.',
    q: { q: 'Which link works at 88° North?', a: ['HF, or a satellite system with polar orbits', 'VHF and geostationary SATCOM', 'VHF only', 'None at all'], c: 0, why: 'HF is reflected by the ionosphere. Low satellites in polar orbits pass right over the pole.' } },
  { t: 'When the Sun cuts HF', s: 'Solar storm over the pole', labels: ['Iceland Radio', 'A350', 'No HF'],
    set: { mode: 'route', view: 'pole', h: 3.7, ov: 'geo,hf,storm' },
    b: `<p>After a strong solar storm, particles fall in near the magnetic pole. The ionosphere then swallows HF for <b>hours or days</b>. This is <b>polar cap absorption</b>, here in red.</p>
<p>An aircraft with geostationary SATCOM only would then be cut off. Such flights are planned <b>further south</b> that day. The radiation dose is also higher.</p>
<ul><li>Switch the storm on and off.</li></ul>`,
    acts: [['ov:storm', 'Solar storm'], ['ov:leo', 'Low satellites'], ['rt:um', 'Route further south'], ['rt:pol', 'Over the pole']],
    x: 'Before a polar flight check the space weather: HF blackout, radiation, GNSS. The Space Weather model shows the details.',
    q: { q: 'Polar cap absorption is forecast. The aircraft has HF and geostationary SATCOM. What is sensible?', a: ['A route that stays within reach of the satellite', 'The polar route on a higher HF frequency', 'The polar route with VHF as a backup', 'No change, HF works at night'], c: 0, why: 'North of 82° both links would be missing. Polar cap absorption can last for days and covers all HF frequencies there.' } },
  { g: 'Cold fuel' },
  { t: 'Fuel follows the air', s: 'SAT, TAT and the tank', labels: ['Outer', 'Inner', 'Air'],
    set: { mode: 'fuel', view: 'wing', h: 0.6, day: 'cold', play: true },
    b: `<p>The wing is see-through, the colour of the fuel shows its temperature. The outside air (<b>SAT</b>) is −60 °C and colder. It is compressed at the leading edge and warms up. The gauge shows this as <b>TAT</b>.</p>
<p>Over hours the fuel approaches a value close to the TAT. The thin <b>outer tank</b> cools first.</p>
<ul><li>Let the flight run and compare the blue lines in the graph.</li></ul>`,
    acts: [['h:0.6', 'After take-off'], ['h:3', '3 hours'], ['h:6', '6 hours'], ['h:11', '11 hours']],
    x: 'TAT = SAT × (1 + 0.2 M²), in kelvin. At Mach 0.85 the TAT is about 30 °C above the SAT. In a long cruise the fuel temperature tends towards the TAT.',
    q: { q: 'Which temperature does fuel in the wing approach on a long flight?', a: ['One close to the TAT', 'The SAT', 'The cabin temperature', '15 °C'], c: 0, why: 'The skin of the wing feels the compressed air, which is almost as warm as the TAT. The fuel follows slowly.' } },
  { t: 'When fuel turns to wax', s: 'The freezing point', labels: ['Wax', 'Pump', 'Outer'],
    set: { mode: 'fuel', view: 'tank', h: 5.9, day: 'ext', fuel: 'a', card: 'frz' },
    b: `<p>Jet fuel does not freeze like water. Below its <b>freezing point</b> wax crystals appear, here white. They can block the pumps and filters.</p>
<p>The type of fuel makes a big difference:</p>
<table class="tbl"><tr><td>Jet A (USA)</td><td>−40 °C</td></tr><tr><td>Jet A-1 (most of the world)</td><td>−47 °C</td></tr></table>
<ul><li>Same tank, same cold: change the fuel.</li></ul>`,
    acts: [['fuel:a', 'Jet A'], ['fuel:a1', 'Jet A-1']],
    x: 'Freezing point: the temperature at which the last wax crystals melt when the fuel is warmed. Highest value allowed: Jet A −40 °C, Jet A-1 −47 °C.',
    q: { q: 'Which statement about freezing points is correct?', a: ['Jet A-1: −47 °C, Jet A: −40 °C', 'Jet A-1: −40 °C, Jet A: −47 °C', 'Both: −50 °C', 'Jet A-1: 0 °C like water'], c: 0, why: 'Jet A-1 stays liquid for longer. This is why it is preferred for polar flights.' } },
  { t: 'Three degrees of margin', s: 'The limit in the cockpit', labels: ['Outer', 'Inner'],
    set: { mode: 'fuel', view: 'wing', h: 4.6, day: 'cold', fuel: 'a' },
    b: `<p>The fuel must stay at least <b>3 °C above</b> its freezing point. That is the limit the crew works with: −37 °C for Jet A, −44 °C for Jet A-1. In the graph it is the dashed red line.</p>
<p>On this cold day the fuel falls to about −40 °C. With Jet A-1 that is fine. With Jet A it is too cold.</p>
<ul><li>Change fuel and weather. When does the blue line cross the limit?</li></ul>`,
    acts: [['fuel:a', 'Jet A'], ['fuel:a1', 'Jet A-1'], ['day:cold', 'Cold day'], ['day:ext', 'Extreme cold']],
    x: 'Lowest fuel temperature = freezing point + 3 °C. The manual of the aircraft may set another margin. Always read the coldest tank.',
    q: { q: 'The tanks hold Jet A-1. What is the usual lowest fuel temperature in flight?', a: ['−44 °C', '−47 °C', '−50 °C', '−37 °C'], c: 0, why: 'Freezing point −47 °C plus 3 °C margin. −37 °C is the value for Jet A.' } },
  { t: 'Too cold: what helps', s: 'Lower, faster, around', labels: ['Outer', 'Inner'],
    set: { mode: 'fuel', view: 'wing', h: 6, day: 'ext', fuel: 'a1', fix: 'none' },
    b: `<p>Extreme cold: the fuel crosses its limit after 5 hours. Three things warm it up:</p>
<table class="tbl"><tr><td>Descend 7,000 ft</td><td>about +7 °C</td></tr><tr><td>Fly Mach 0.02 faster</td><td>about +1 °C</td></tr><tr><td>Fly around the cold</td><td>depends on the map</td></tr></table>
<ul><li>Try all three and look at the lowest fuel temperature.</li><li>The fuel reacts slowly: 15 minutes to 1 hour. So act <b>before</b> the limit.</li></ul>`,
    acts: [['fix:none', 'Do nothing'], ['fix:down', 'Descend'], ['fix:fast', 'Faster'], ['fix:um', 'Go around']],
    x: 'Raise the TAT: descend to warmer air, increase the Mach number (+0.01 Mach is about +0.5 to 0.7 °C), or fly to a warmer air mass. In very cold air 3,000 to 5,000 ft may be enough, in extreme cases down to FL 250.',
    q: { q: 'The fuel is 1 °C above its limit and falling. What warms it most?', a: ['Descending into warmer air', 'Reducing the Mach number', 'Climbing to a higher level', 'Switching the fuel pumps off'], c: 0, why: 'Several thousand feet lower the air is much warmer. A little more Mach helps only a little. Slower flight cools the fuel.' } },
  { t: 'Plan it on the ground', s: 'Fuel, route and mixture', labels: ['A350'],
    set: { mode: 'route', view: 'pole', h: 4.6, ov: 'cold', day: 'ext' },
    b: `<p>The colours show the air at FL 350. The core north of Alaska is below <b>−75 °C</b>. The dispatcher sees it in the forecast one day ahead.</p>
<p>A route around the core costs almost an hour. Often it is cheaper to <b>measure the freezing point</b> of the fuel: it is usually lower than the guaranteed value.</p>
<ul><li>Compare the two routes.</li><li>Jet A and Jet A-1 <b>mixed</b> in the tank: treat it all as Jet A.</li></ul>`,
    acts: [['rt:pol', 'Over the pole'], ['rt:um', 'Around the cold'], ['day:mild', 'Usual day'], ['day:ext', 'Extreme cold']],
    x: 'EASA SIB 2026-04: Jet A may now be supplied at European airports. Read the fuel slip, treat mixtures as Jet A (−40 °C) and check polar routes again.',
    q: { q: 'An aircraft has 20 t of Jet A left and takes on 80 t of Jet A-1. Which freezing point do you use without a measurement?', a: ['−40 °C, as for Jet A', '−47 °C, as for Jet A-1', '−45.6 °C, the average', '−43.5 °C, the middle'], c: 0, why: 'Freezing points cannot be averaged. Without a measurement the worse fuel counts.' } },
  { g: 'After landing' },
  { t: 'Lower than you think', s: 'The altimeter in the cold', labels: ['Altimeter', 'You really'],
    set: { mode: 'airport', part: 'app', view: 'app', temp: -25, hft: 1000, card: 'err' },
    b: `<p>Cold air is dense, so the pressure levels move closer to the ground. The altimeter notices nothing. The blue ghost flies where the altimeter says, the solid aircraft where you <b>really</b> are.</p>
<p>At −25 °C and 1,000 ft above the airport you are about <b>160 ft too low</b>.</p>
<ul><li>Change the temperature and watch the pale pressure levels sink.</li><li>Twice the height means twice the error.</li></ul>`,
    acts: [['temp:15', '15 °C'], ['temp:0', '0 °C'], ['temp:-25', '−25 °C'], ['temp:-40', '−40 °C'], ['hft:2000', '2,000 ft'], ['hft:1000', '1,000 ft']],
    x: 'Rule: 4 % of the height above the airport for every 10 °C below ISA. Correct all minimum heights in the cold. “From warm to cold, do not be bold.”',
    q: { q: 'Airport at sea level, −25 °C (ISA −40 °C). The altimeter with QNH shows 1,000 ft. How high are you?', a: ['About 840 ft', 'About 1,160 ft', 'Exactly 1,000 ft', 'About 600 ft'], c: 0, why: '4 % for every 10 °C: 40 °C below ISA gives 16 %, so about 160 ft too low.' } },
  { t: 'One jet blocks the airport', s: 'No taxiway, no way round', labels: ['Your A350', 'Rescue'],
    set: { mode: 'airport', view: 'field', h: 6, rwy: 'blocked', card: 'cab' },
    b: `<p>Your A350 stopped on the runway and cannot taxi. Nobody else can land: <b>not even the rescue aircraft</b>.</p>
<p>It happened in Iqaluit, Canada, in February 2017. A Boeing 777 on its way from Zürich to Los Angeles landed there with one engine shut down. The runway stayed closed for about two hours.</p>
<ul><li>Clear the runway and compare when help arrives.</li></ul>`,
    acts: [['rwy:blocked', 'Runway blocked'], ['rwy:clear', 'Taxied clear'], ['h:9', 'After 9 h'], ['h:16', 'After 16 h']],
    x: 'If it is safe, leave the runway. Small airports have no tractor or tow bar for a wide-body aircraft.',
    q: { q: 'You have diverted to an airport with a single runway. The aircraft can still taxi. Why leave the runway quickly?', a: ['Otherwise nobody can land to help you', 'The tyres freeze to the runway within minutes', 'Runways are not lit at night', 'The ILS would be too strong'], c: 0, why: 'A blocked runway closes the airport for rescue flights, ambulances and other aircraft in trouble.' } },
  { t: 'The cabin cools quickly', s: 'Keep the APU running', labels: ['Cabin', 'Heater'],
    set: { mode: 'airport', view: 'jet', h: 2.5, heat: 'none', suits: false, card: 'cab' },
    b: `<p>It is <b>−25 °C</b> outside. The capsule in the fuselage shows the cabin temperature. Without heating the cabin drops below freezing in about 3 hours. Water pipes and toilets fail too.</p>
<p>With the <b>APU</b> running it stays warm. So polar flights need an APU that works, and enough fuel for it.</p>
<ul><li>Try the three ways of heating.</li></ul>`,
    acts: [['heat:none', 'No heating'], ['heat:apu', 'APU'], ['heat:cart', 'Heater cart'], ['h:1', '1 h'], ['h:2.9', '3 h']],
    x: 'For polar flights the MEL is stricter: APU, fuel quantity and temperature display, autothrottle, long-range radio, extra medical kit and defibrillator.',
    q: { q: 'Why must the APU of a twin work before a polar flight?', a: ['It gives power in flight and heats the cabin after a diversion', 'It heats the fuel in the wings', 'It is needed for HF radio', 'It drives the third engine'], c: 0, why: 'In flight it replaces a lost generator. On the ground it supplies power and warm air when nothing else is there.' } },
  { t: 'Two suits for the outside', s: 'Who opens the door?', labels: ['Heater', 'Your A350'],
    set: { mode: 'airport', view: 'jet', h: 1.8, heat: 'cart', suits: true, card: 'cab' },
    b: `<p>Somebody has to go out: look at the aircraft, talk to the ground staff, connect a hose. At −25 °C with wind, bare skin freezes in minutes.</p>
<p>So at least <b>two cold-weather suits</b> must be on board of polar flights. In the model the heater cart is connected after 1 hour with suits, after 3½ hours without.</p>
<ul><li>Take the suits away and compare the cabin temperature.</li></ul>`,
    acts: [['suits:1', 'Two suits'], ['suits:0', 'No suits'], ['h:1.8', '1 h 48'], ['h:3.8', '3 h 48']],
    x: 'FAA: at least two cold-weather anti-exposure suits, unless the season makes them unnecessary. EASA asks for survival equipment for the area. The Survival model shows it.',
    q: { q: 'What are the two cold-weather suits on a polar flight for?', a: ['For crew members who work outside after a diversion', 'For the two pilots during the cruise', 'For ditching in the Arctic Ocean', 'For the oldest passengers'], c: 0, why: 'They allow crew members to leave the aircraft and organise help. Two, because nobody should go alone.' } },
  { t: 'Bring everybody home', s: 'The recovery plan', labels: ['Rescue', 'Your A350', 'Terminal'],
    set: { mode: 'airport', view: 'apron', h: 9.3, heat: 'apu', resc: 'ready', stay: 'board', card: 'cab' },
    b: `<p>Every polar alternate needs a <b>recovery plan</b>, written before the first flight: Who sends an aircraft? Who feeds and houses the people? How do they get home?</p>
<p>In Iqaluit the 216 passengers stayed on board for over 12 hours. The heating worked. Then another aircraft took them on to New York.</p>
<ul><li>Compare a prepared operator with one that starts to search only now.</li><li>Move the time and watch people change aircraft.</li></ul>`,
    acts: [['resc:ready', 'Plan ready'], ['resc:late', 'No plan'], ['stay:hall', 'Wait in the hall'], ['stay:board', 'Wait on board'], ['h:9.3', '9 h 18']],
    x: 'The plan must cover the care of people at the airport and their onward transport. Under FAA rules the operator shows that it works and checks it every year.',
    q: { q: 'What does a passenger recovery plan contain?', a: ['Shelter, food, care and onward transport at each diversion airport', 'The order in which passengers leave by the slides', 'The refund of tickets', 'The route of the search aircraft'], c: 0, why: 'It starts after the landing: keep the people safe and warm, then get them out.' } },
  { g: 'Decide' },
  { t: 'Go or no go?', s: 'The list before departure', labels: ['A350', 'Pituffik'],
    set: { mode: 'route', view: 'pole', h: 4, ov: 'time', set: 'perm' },
    b: `<p>Before a polar flight, crew and dispatcher check the same list:</p>
<table class="tbl"><tr><td>Alternates</td><td>open, weather, permission</td></tr><tr><td>Radio</td><td>one long-range link everywhere</td></tr><tr><td>Space weather</td><td>HF, radiation</td></tr><tr><td>Fuel</td><td>type, freezing point, forecast</td></tr><tr><td>Aircraft</td><td>MEL: APU, fuel temperature, HF</td></tr><tr><td>Cabin</td><td>suits, medical kit</td></tr></table>
<ul><li>Go through the maps once more and find the hardest hour of the flight.</li></ul>`,
    acts: [['only:time', 'Alternates'], ['only:geo', 'SATCOM'], ['only:storm', 'Solar storm'], ['only:cold', 'Cold air']],
    x: 'If one item is missing, change the route or wait. Polar routes are always an option, never a must.',
    q: { q: 'Which finding is a reason not to fly over the pole today?', a: ['APU inoperative and the MEL demands it for polar flights', 'Jet A-1 in the tanks and usual temperatures', 'Two alternates open with good weather', 'New crew meals on board'], c: 0, why: 'The MEL rules for polar flights are binding. The flight can go on another route or after the repair.' } },
  { t: 'Now you decide', s: 'Eight cases', labels: ['A350', 'Pituffik', 'Longyearbyen', 'Fairbanks'],
    set: { mode: 'decide', view: 'pole', cs: 0 },
    b: `<p>Eight situations from polar flights. The map shows where you are and which airports are in reach.</p>
<ul><li>Open the <b>Decide</b> tab, read the case and choose.</li><li>Think of the people first, then of the aircraft, then of the plan.</li></ul>`,
    acts: [['tab:decide', 'Open the cases']],
    x: 'Nearest suitable airport for engine failure. Nearest possible airport for fire. A hospital for the sick. Warmer air for cold fuel.',
    q: { q: 'Fire on board, 80° North. Which airport?', a: ['The nearest one where a landing is possible', 'The nearest one in the EDTO plan', 'The one with the best hotel', 'The one on the way to the destination'], c: 0, why: 'With an uncontrolled fire minutes count. The plan is no longer important.' } },
];
let LES = null;
const LNUM = LESSONS.filter(l => l.t).length;
function setH(h) { const R = S.mode === 'airport' ? HOURS : S.mode === 'fuel' ? fuelNow().H : PO.RT[S.rt].h; S.tt[S.mode] = clamp(h / R * 100, 0, 100); }
function openLesson(k) {
  const l = LESSONS.filter(x => x.t)[k], s = l.set; Object.assign(S, JSON.parse(JSON.stringify(DEF))); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n]; S.card = s.card || { route: 'near', fuel: 'temp', airport: 'cab', decide: '' }[s.mode]; S.mode = s.mode; if (s.cs !== undefined) S.cs = s.cs; S.play = !!s.play; setH(s.h || 0); setMode(s.mode, s.view);
}
const OVS = ['time', 'vhf', 'geo', 'hf', 'leo', 'storm', 'cold', 'rus'];
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); if (LES) LES.refresh(); return; }
  if (k === 'h') { setH(+v); S.play = false; } else if (k === 'ov') { const L = S.ov ? S.ov.split(',') : [], j = L.indexOf(v); if (j < 0) { L.push(v); if (['time', 'cold'].includes(v)) for (const x of ['time', 'cold', 'geo']) if (x !== v && L.includes(x)) L.splice(L.indexOf(x), 1); } else L.splice(j, 1); S.ov = OVS.filter(x => L.includes(x)).join(); }
  else if (k === 'only') S.ov = v; else if (k === 'ap') S.ap = S.ap === v && S.mode === 'route' && !LESSON() ? '' : v; else if (k === 'temp' || k === 'hft') { S[k] = +v; S.part = 'app'; if (S.view !== 'app') go('app'); } else if (k === 'suits') S.suits = v === '1';
  else if (k === 'rt') { const h = hour(); S.rt = v; setH(h); } else if (k === 'fix') { const h = hour(); S.fix = v; setH(h); } else if (k === 'case') { S.cs = clamp(+v, 0, CASES.length - 1); go(S.view); } else if (k === 'ans') { if (CSN[S.cs] === null) CSN[S.cs] = +v; } else if (k === 'part') { S.part = v; S.card = v === 'app' ? 'err' : 'cab'; go(v === 'app' ? 'app' : 'field'); } else if (k === 'reset') { CSN.fill(null); S.cs = 0; go(S.view); }
  else S[k] = v;
  syncUi();
}
const LESSON = () => { const t = document.querySelector('.ar-tab[aria-selected=true]'); return !!t && t.dataset.tab === 'lessons'; };
function isActive(g) { const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'ov') return has(v); if (k === 'only') return S.ov === v; if (k === 'temp' || k === 'hft') return S[k] === +v; if (k === 'suits') return S.suits === (v === '1'); if (k === 'h') return Math.abs(hour() - v) < 0.06; if (k === 'case') return S.cs === +v; if (k === 'tab' || k === 'ans' || k === 'reset') return false; return String(S[k]) === v; }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'polar-operations', open: openLesson, act, isActive }); }
