// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ansicht und Zustand ein (Rest = DEF). Zahlen mit data-v kommen
// aus dem Rechenkern (lesVals). pruefen.js vergleicht die Aussagen der Texte mit dem Modell.
const LESSONS = [
  { g: 'From airways to free routes' },
  { t: 'Roads in the sky', s: 'The ATS route network', labels: ['Airways', 'Zurich', 'Bucharest'], set: { mode: 'compare', show: 'awy', rt: 'buc', view: 'sky', t: 0.9 },
    b: `<p>For decades aircraft flew on <b>airways</b>. An airway links fixed points, often radio beacons on the ground. The grey net is such a network.</p>
<p>The orange line goes from Zurich to Bucharest along it. It bends at every point and is <b><span data-v="awyx"></span> % longer</b> than the shortest way.</p>
<ul><li>Follow the line from above. Look where it turns away from the destination.</li><li>Choose another flight. Some fit the network better than others.</li></ul>`,
    acts: [['rt:buc', 'Zurich–Bucharest'], ['rt:waw', 'Lisbon–Warsaw'], ['view:chart', 'From above'], ['t:0', 'Fly it']],
    x: 'ATS route: a specified route for channelling the flow of traffic. Its points are waypoints or navaids, its width depends on the navigation specification.',
    q: { q: 'Why is a flight along airways usually longer than the great circle?', a: ['It has to turn at the fixed points of the network', 'Aircraft on airways fly at a lower level', 'Airways always follow national borders', 'The wind is stronger on airways'], c: 0, why: 'The network offers only certain legs. The route follows them, even if the destination lies in another direction.' } },
  { t: 'Free route airspace', s: 'The idea', labels: ['Airways', 'Free route'], set: { mode: 'compare', show: 'both', rt: 'buc', view: 'sky', t: 0.9 },
    b: `<p><b>Free route airspace</b> (FRA) is a defined airspace in which the operator plans freely between an <b>entry point</b> and an <b>exit point</b>. No airway is needed. Points in between are possible.</p>
<p>Green is the free route. It follows the <b>shortest way</b> almost exactly.</p>
<p>One thing does not change: the flight stays <b>under air traffic control</b>.</p>
<ul><li>Start both aircraft together and watch who arrives first.</li><li>Switch the network off. The green line does not need it.</li></ul>`,
    acts: [['t:0', 'Start both'], ['net:0', 'Hide the network'], ['net:1', 'Show the network'], ['view:chart', 'From above']],
    x: 'FRA: users may freely plan a route between a defined entry point and a defined exit point, with the possibility of routing via intermediate points, without reference to the ATS route network, subject to airspace availability. Flights remain subject to ATC.',
    q: { q: 'Which statement about free route airspace is correct?', a: ['The route is planned freely, but the flight remains subject to air traffic control', 'The pilot may change the route in flight without a clearance', 'There is no separation service', 'Only flights under VFR may use it'], c: 0, why: 'Free means free planning. Clearance, separation and flow control work as before.' } },
  { t: 'What it saves', s: 'Miles, fuel and CO₂', labels: ['Airways', 'Free route'], set: { mode: 'compare', show: 'both', rt: 'ath', view: 'chart', t: 1.6 },
    b: `<p>On this flight from Dublin to Athens the free route saves <b><span data-v="snm"></span> NM</b>, <b><span data-v="smin"></span> minutes</b> and <b><span data-v="sfuel"></span> kg</b> of fuel.</p>
<p>In real life the gain per flight is often smaller. Controllers gave direct routes before, too. But now the short route is in the <b>plan</b>, so less fuel has to be loaded.</p>
<ul><li>Compare the flights below.</li><li>Real figures for Europe: in December 2007 the route design made flights 3.58 % longer than the shortest way. In July 2026 it was 1.42 %.</li></ul>`,
    acts: [['rt:ath', 'Dublin–Athens'], ['rt:fco', 'Stockholm–Rome'], ['rt:mla', 'Oslo–Malta'], ['rt:hel', 'Madrid–Helsinki']],
    x: '1 kg of jet fuel gives 3.16 kg of CO₂. Shorter planned distance also means less trip fuel, less contingency fuel and a lower take-off mass.',
    q: { q: 'A free route saves 40 NM at a ground speed of 480 kt. The aircraft burns 2,400 kg per hour. How much fuel is saved?', a: ['200 kg', '100 kg', '400 kg', '960 kg'], c: 0, why: '40 NM ÷ 480 kt = 5 minutes. 2,400 kg/h × 5/60 h = 200 kg.' } },

  { g: 'Where it exists' },
  { t: 'Europe today', s: 'Almost everywhere, day and night', labels: ['SEE FRA', 'BOREALIS', 'SECSI', 'BALTIC', 'ESPORT'], set: { mode: 'europe', view: 'chart' },
    b: `<p>Nearly all of Europe now has free route airspace <b>H24</b>, that means day and night. In Türkiye it is available at <b>night only</b>. Night was often the first step, because there is less traffic.</p>
<p>Coloured groups have joined their airspaces: <b>BOREALIS</b>, <b>BALTIC</b>, <b>SEE FRA</b>, <b>SECSI</b> and <b>ESPORT</b>.</p>
<ul><li>Tap a country to read its data.</li><li>Ukraine introduced FRA as well, but its airspace has been closed to civil flights since February 2022.</li></ul>`,
    acts: [['sel:CH', 'Switzerland'], ['sel:SE', 'Sweden'], ['sel:TR', 'Türkiye'], ['sel:', 'All']],
    x: 'EU rule (EU) 2021/116: free route airspace at least above FL305 in the whole Single European Sky, including cross-border, by 31 December 2025.',
    q: { q: 'Above which level does EU Regulation 2021/116 require free route airspace at least?', a: ['FL305', 'FL195', 'FL245', 'FL410'], c: 0, why: 'The rule asks for FRA at least above FL305. Many states go much lower.' } },
  { t: 'Step by step', s: 'From Portugal to all', set: { mode: 'europe', view: 'chart', yr: 2009 },
    b: `<p>It began on <b>7 May 2009</b> in Portugal, in the Lisbon flight information region. All other countries still used airways only for planning.</p>
<p>Then came the groups: <b>SECSI</b> in 2018, <b>SEE FRA</b> in 2019. Slovakia joined in 2021 and the Czech Republic in 2023. Switzerland followed on 1 December 2022.</p>
<ul><li>Go through the years.</li><li>The map shows these milestones, not the first day in every country.</li></ul>`,
    acts: [['yr:2009', '2009'], ['yr:2018', '2018'], ['yr:2019', '2019'], ['yr:2021', '2021'], ['yr:2023', '2023'], ['yr:2026', 'Today']],
    x: 'Typical stages of introduction: first at night or at high levels only, then H24, then lower levels, then across borders.',
    q: { q: 'Which country was the first in Europe with full free route airspace, in 2009?', a: ['Portugal', 'Germany', 'Switzerland', 'Italy'], c: 0, why: 'Portugal started on 7 May 2009 in the Lisbon FIR.' } },
  { t: 'Across the border', s: 'Cross-border FRA', labels: ['Zurich', 'Bucharest', 'Free route'], set: { mode: 'compare', show: 'fra', net: false, rt: 'buc', view: 'sky', pts: true, t: 0.9 },
    b: `<p>If every state planned alone, you would have to cross each border at a fixed point. Your line would have a small bend at every border.</p>
<p>In <b>cross-border FRA</b> the states join. The leg simply runs across the border. This flight crosses <b>six countries</b>, from Switzerland to Romania.</p>
<ul><li>Find the points on the green line. They lie inside the countries, not on the borders.</li><li>Look at the same flight from the side.</li></ul>`,
    acts: [['view:sky', '3D view'], ['view:chart', 'From above'], ['view:side', 'From the side'], ['view:air', 'Behind the aircraft']],
    x: 'Cross-border FRA: planning irrespective of national or FIR boundaries. The centres must exchange the flight data automatically, for example by OLDI messages.',
    q: { q: 'What is the advantage of cross-border free route airspace?', a: ['A leg can run across the border without a fixed point on it', 'No flight plan is needed', 'Route charges are no longer paid', 'The flight is controlled by one centre from start to end'], c: 0, why: 'The legs no longer have to go through boundary points. Control and charges remain with each state.' } },

  { g: 'Floor and ceiling' },
  { t: 'A block of air', s: 'Lower and upper limit', labels: ['Czech', 'Slovakia', 'Hungary', 'Romania', 'Bulgaria'], set: { mode: 'europe', view: 'see', vol: 'see' },
    b: `<p>Free route airspace is a <b>block with a floor and a ceiling</b>. Here are six countries of <b>SEE FRA</b>. The ceiling is FL660. The floor is different in each country.</p>
<p>Over the <b>Czech Republic</b> you may plan freely from FL095. Over <b>Slovakia</b> only from FL245.</p>
<ul><li>Turn the block and look at the steps of the floor.</li><li>Tap a country to read its floor.</li></ul>`,
    acts: [['sel:CZ', 'Czech Republic'], ['sel:SK', 'Slovakia'], ['sel:HU', 'Hungary'], ['sel:RO', 'Romania'], ['sel:BG', 'Bulgaria'], ['view:low', 'From below']],
    x: 'The vertical limits stand in the AIP of each state (ENR 1.3 and ENR 2). There is no common floor in Europe.',
    q: { q: 'Where do you find the vertical limits of a free route airspace?', a: ['In the AIP of the state, part ENR', 'In the aircraft flight manual', 'In the METAR of the nearest aerodrome', 'In the operational flight plan of the last flight'], c: 0, why: 'Each state publishes limits, times and points in its AIP, section ENR.' } },
  { t: 'Below the floor', s: 'From the runway into free airspace', labels: ['Zurich', 'Bucharest'], set: { mode: 'compare', show: 'fra', net: false, rt: 'buc', view: 'side', t: 0.25, hc: 'sect' },
    b: `<p>Below the floor you still need fixed routes: the <b>SID</b> after take-off, the <b>STAR</b> before landing, and airways or published connecting routes in between.</p>
<p>The section shows the flight from the side. The thick lines are the floors. Between them and the ceiling you plan freely.</p><canvas class="scr chart" id="lesCv" width="720" height="400" aria-label="Vertical section along the route with the floor of each state"></canvas>
<ul><li>Watch the aircraft climb through the floor.</li><li>A short flight that stays low gains little from FRA.</li></ul>`,
    acts: [['t:0', 'Climb out'], ['hour:0.9', 'In the cruise'], ['hour:1.45', 'In the descent'], ['view:air', 'Behind the aircraft']],
    x: 'If your cruising level is below the floor in one state on the way, plan that part on the ATS route network, or choose a higher level.',
    q: { q: 'You plan at FL230. The free route airspace ahead starts at FL245. What does that mean for your plan?', a: ['Plan this part on published routes, or cruise higher', 'You may plan direct, but only by day', 'You must plan around the country', 'Nothing, the floor applies only to departures'], c: 0, why: 'Below the floor the airspace is not free route airspace. Published routes apply there.' } },

  { g: 'The points' },
  { t: 'In and out: E and X', s: 'Entry and exit points', set: { mode: 'plan', task: 't1', hl: 'E', view: 'chart' },
    b: `<p>At the edge of a free route airspace stand its doors. <b>E</b> is an <b>entry point</b>: you may begin the free part here. <b>X</b> is an <b>exit point</b>: you may end it here. Some points are both.</p>
<p>A plan must start at a point with E and end at one with X. Swapping them is a mistake.</p>
<ul><li>Show the entry points, then the exit points.</li><li>No points lie on the border with Ukraine.</li></ul>`,
    acts: [['hl:E', 'Entry points'], ['hl:X', 'Exit points'], ['hl:', 'All points'], ['view:sky', '3D view']],
    x: 'The letters stand in brackets behind the point name in the AIP and on charts, for example (E), (X), (EX), (I), (AD). They say what the point may be used for.',
    q: { q: 'A point is published with the letter (X) only. What may you use it for?', a: ['To leave the free route airspace', 'To enter the free route airspace', 'For any purpose', 'Only for a holding'], c: 0, why: 'X stands for exit. For entry the point would need an E.' } },
  { t: 'In between: I', s: 'Intermediate points', set: { mode: 'plan', task: 't4', hl: 'I', view: 'chart' },
    b: `<p><b>I</b> stands for <b>intermediate point</b>. You can use one, several or, if the straight line works, very few of them. You need them to bend the route around something.</p>
<p>They have five-letter names or belong to a radio beacon. In some countries you may only use <b>published</b> points. Others also accept points given by coordinates.</p>
<ul><li>Go to the plan and tap a blue point. The line bends through it.</li><li>Tap it again to take it out.</li></ul>`,
    acts: [['hl:I', 'Intermediate points'], ['hl:', 'All points'], ['mid:sol', 'A route with points'], ['mid:', 'Without points']],
    x: 'In SEE FRA there is no limit on the number of intermediate points or on the length of a DCT leg. Points by coordinates or bearing and distance are not allowed there.',
    q: { q: 'What is an FRA intermediate point (I) used for?', a: ['To shape the route between entry and exit', 'To report the position to flow control', 'To change from IFR to VFR', 'To mark the top of descent'], c: 0, why: 'The route may go via intermediate points, for example around an active area.' } },
  { t: 'From and to an airport: D and A', s: 'Departure and arrival connecting points', labels: ['Prague'], set: { mode: 'plan', task: 't5', hl: 'AD', mid: 'sol', view: 'near' },
    b: `<p>If your airport lies below the block, you do not enter from the side. You come up from below. The door for this is a <b>departure connecting point</b>, <b>D</b>.</p>
<p>For the landing it is an <b>arrival connecting point</b>, <b>A</b>. Each one belongs to certain airports.</p>
<ul><li>The dashed line is the climb from Prague to its D point.</li><li>Look at the arrival in Bucharest: the free part ends at an A point.</li></ul>`,
    acts: [['task:t5', 'Departure Prague'], ['task:t6', 'Arrival Bucharest'], ['view:chart', 'From above'], ['view:sky', '3D view']],
    x: 'SID, connecting route, D, free route, A, connecting route, STAR. If the last point of the SID is already a D point, no connecting route is needed.',
    q: { q: 'Which FRA point does a flight use to get from the SID into free route airspace?', a: ['A departure connecting point (D)', 'An arrival connecting point (A)', 'An exit point (X)', 'Any navaid'], c: 0, why: 'D links departures of certain aerodromes with the free route airspace.' } },
  { t: 'How you write it', s: 'DCT in Item 15', set: { mode: 'plan', task: 't1', mid: 'sol', view: 'sky' },
    b: `<p>In the flight plan the free route is a list of points. Between them stands <b>DCT</b>, direct:</p><p><code class="fpl" data-v="i15"></code></p>
<p>N0450 is the speed, F350 the level. Every state you cross needs <b>at least one point</b>. This way each centre gets a point to work with.</p>
<ul><li>Count the countries and the points.</li><li>Outside free route airspace long DCT legs can be forbidden. Then airway names stand between the points.</li></ul>`,
    acts: [['view:sky', '3D view'], ['view:chart', 'From above'], ['tab:plan', 'Plan it yourself']],
    x: 'Item 15: speed, level, then the route. DCT between two points means that no ATS route is used. In SEE FRA at least one published point per control area on the way must be in the plan.',
    q: { q: 'How is a leg in free route airspace shown in Item 15 of the flight plan?', a: ['With DCT between the two points', 'With the letters FRA behind each point', 'With the great circle distance', 'With the magnetic track'], c: 0, why: 'Portions of the route within FRA are indicated by DCT.' } },

  { g: 'Rules of the plan' },
  { t: 'Do not cut the corner', s: 'Leave and come back', labels: ['Serbia'], set: { mode: 'plan', task: 't4', filed: true, view: 'chart' },
    b: `<p>The straight line from Hungary to the Greek border is short. But it crosses <b>Serbia</b>. Serbia is not part of this block, so the plan is <b>rejected</b>: a leg must not leave the airspace and come back.</p>
<p>The solution goes around the corner, through Romania.</p>
<ul><li>Compare both routes.</li><li>In reality the neighbour is a free route airspace too, and special rules join the two. Here the block stands alone.</li></ul>`,
    acts: [['mid:', 'Straight line'], ['mid:sol', 'Around the corner'], ['view:sky', '3D view'], ['view:chart', 'From above']],
    x: 'DCT legs that leave and re-enter the free route airspace laterally may not be planned, unless a cross-border agreement allows it.',
    q: { q: 'A direct leg inside a free route airspace runs for 40 NM through a neighbouring airspace that is not included. What happens to the plan?', a: ['It is rejected', 'It is accepted if the level is above FL305', 'It is accepted if the pilot has a radar transponder', 'It is accepted, but only by night'], c: 0, why: 'Legs must stay within the lateral limits. Add an intermediate point or use published boundary points.' } },
  { t: 'Keep away from the edge', s: 'Distance to the border', set: { mode: 'plan', task: 't1', mid: 'edge', filed: true, view: 'chart' },
    b: `<p>This route stays inside. Even so one leg is red: it runs <b>closer than 5 NM</b> to the border.</p>
<p>There it would be so close to the aircraft of the neighbour that both controllers would have to talk about every flight.</p>
<ul><li>Move the route further inside.</li><li>The distance differs: the Czech AIP says 5 NM, the Hungarian one 3 NM.</li></ul>`,
    acts: [['mid:edge', 'Along the border'], ['mid:sol', 'Further inside'], ['view:chart', 'From above'], ['view:sky', '3D view']],
    x: 'Traffic of the neighbour may fly just beyond the line. The AIP says how far a planned leg must stay inside.',
    q: { q: 'Why must a planned leg keep a distance from the border of the free route airspace?', a: ['To stay clear of traffic controlled by the neighbour', 'Because navigation is less accurate there', 'Because the route charge would be paid twice', 'Because no radar can see the border'], c: 0, why: 'Aircraft on both sides of the line are handled by different units. A buffer keeps them separated without coordination.' } },
  { t: 'The military is flying', s: 'Around or over', labels: ['TRA KILO', 'TRA LIMA', 'Free route'], set: { mode: 'compare', show: 'fra', net: false, rt: 'buc', on: 'KILO', fl: 310, view: 'spot', t: 0.9 },
    b: `<p>The red body is a <b>temporary reserved area</b>. It is active from FL095 to <b>FL330</b>. Around it lies a dashed <b>buffer zone</b> for flight planning.</p>
<p>At FL310 the route has to go <b>around</b> it. At FL350 it simply passes <b>over</b> the top.</p>
<ul><li>Change the level and look at the line.</li><li>TRA LIMA reaches up to FL660. There is no way over it.</li></ul>`,
    acts: [['fl:310', 'FL310'], ['fl:350', 'FL350'], ['on:KILO', 'KILO active'], ['on:LIMA', 'LIMA active'], ['on:', 'Nothing active'], ['view:spot', 'Look at it']],
    x: 'Airspace use plan (AUP): published the day before, shows which areas are active when. Changes come in an updated plan (UUP). FBZ: flight plan buffer zone around the area. A route through an active FBZ is rejected.',
    q: { q: 'An area is active from FL095 to FL330. Your free route crosses it. Which plan is possible?', a: ['Cruise at FL350 above it', 'Cruise at FL310 through it', 'Cruise at FL330 through it', 'Cross it at FL190, but at high speed'], c: 0, why: 'FL350 is above the area and its buffer. The other levels lie inside.' } },
  { t: 'Free, but with a rule book', s: 'The RAD', labels: ['Bucharest'], set: { mode: 'plan', task: 't6', mid: 'sol', hl: 'AD', view: 'near' },
    b: `<p>The <b>Route Availability Document</b>, <b>RAD</b>, is the common rule book for planning in Europe. It protects busy areas from too much traffic at once.</p>
<p>Typical rules: a point is only for arrivals to one airport, some points are compulsory, a certain pair of points may not be linked by DCT, or a level is capped on short flights.</p>
<ul><li>The yellow points are for arrivals to Bucharest only. An overflight may not use them as A points.</li></ul>`,
    acts: [['view:near', 'Near Bucharest'], ['view:sky', '3D view'], ['view:chart', 'From above']],
    x: 'RAD: published by EUROCONTROL for every AIRAC cycle (28 days). The central flight plan system (IFPS) checks every plan against it.',
    q: { q: 'What does the Route Availability Document (RAD) contain?', a: ['Rules on the use of routes and points for flight planning in Europe', 'The opening hours of aerodromes', 'The frequencies of all control centres', 'The weather minima of alternates'], c: 0, why: 'The RAD combines structural and flow control requirements for planning. It also covers free route airspace.' } },
  { t: 'Odd to the east, even to the west', s: 'Cruising levels stay', set: { mode: 'plan', task: 't1', mid: 'sol', pfl: 360, filed: true, view: 'sky' },
    b: `<p>Without airways, the level rule still applies. Magnetic track 000° to 179°: <b>odd</b> levels. 180° to 359°: <b>even</b> levels.</p>
<p>This flight goes east at FL360. The plan is rejected.</p>
<ul><li>Choose FL350 or FL370.</li><li>In free route airspace the track changes a little at every point. A track close to north or south needs special care.</li></ul>`,
    acts: [['pfl:360', 'FL360'], ['pfl:350', 'FL350'], ['pfl:370', 'FL370'], ['pfl:380', 'FL380']],
    x: 'The flight level orientation scheme is part of each FRA. If entry and exit need different levels (odd or even), the change is planned inside the airspace at a point.',
    q: { q: 'In free route airspace you fly a magnetic track of 095°. Which level fits (RVSM)?', a: ['FL370', 'FL360', 'FL380', 'FL340'], c: 0, why: 'Track 095° lies between 000° and 179°, so an odd level: FL330, FL350, FL370, FL390 …' } },

  { g: 'The best route' },
  { t: 'Shortest is not fastest', s: 'Use the wind', labels: ['Airways', 'Free route'], set: { mode: 'compare', show: 'both', rt: 'lis', w: 'jet', goal: 'dist', net: false, view: 'chart', t: 1.8 },
    b: `<p>Now a jet stream blows against the flight from Warsaw to Lisbon. The shortest route takes <b><span data-v="tdist"></span></b>.</p>
<p>The fastest route makes a detour of <b><span data-v="dnm"></span> NM</b> around the strong wind and needs only <b><span data-v="ttime"></span></b>.</p>
<ul><li>Switch between shortest and fastest. Look where the green line meets the yellow and orange wind.</li><li>Fly the other way, Lisbon to Warsaw. Now the route looks for the wind.</li></ul>`,
    acts: [['goal:dist', 'Shortest'], ['goal:time', 'Fastest'], ['rt:lis', 'Warsaw–Lisbon'], ['rt:waw', 'Lisbon–Warsaw']],
    x: 'Airways fix the route for all winds. FRA lets each flight use the wind of the day. This is the real advantage on long legs.',
    q: { q: 'With strong headwind on the great circle, why can a longer route be better?', a: ['Less headwind can save more time than the extra miles cost', 'Longer routes are always at higher levels', 'The true airspeed rises on longer routes', 'The great circle is not the shortest way'], c: 0, why: 'Time = distance ÷ ground speed. If ground speed grows more than distance, the longer way is faster.' } },
  { t: 'Every state has its price', s: 'Route charges', labels: ['Free route'], set: { mode: 'compare', show: 'fra', rt: 'sof', goal: 'dist', net: false, view: 'chart', t: 1.2 },
    b: `<p>Each state charges for its airspace. The <b>charge</b> is distance factor × weight factor × <b>unit rate</b>. Switzerland takes €168.53 per unit in 2026, Bulgaria €31.87.</p>
<p>From London to Sofia the shortest route costs <b>€<span data-v="cdist"></span></b> in charges, the cheapest <b>€<span data-v="ccost"></span></b>. It is only <b><span data-v="cnm"></span> NM</b> longer.</p>
<ul><li>Switch and see which countries the line avoids.</li></ul>`,
    acts: [['goal:dist', 'Shortest'], ['goal:cost', 'Cheapest'], ['tab:compare', 'Show all values']],
    x: 'Distance factor = great circle km in the charging zone ÷ 100, minus 20 km for each take-off and landing. Weight factor = √(MTOW in t ÷ 50). An A321neo with 93.5 t has 1.37.',
    q: { q: 'MTOW 78 t, 500 km through a zone with a unit rate of €80. No take-off or landing there. What is the route charge?', a: ['About €500', 'About €400', 'About €625', 'About €250'], c: 0, why: 'Distance factor 5.00. Weight factor √(78 ÷ 50) = 1.25. 5 × 1.25 × €80 = €500.' } },

  { g: 'The controller’s view' },
  { t: 'Conflicts on airways', s: 'The same places again and again', set: { mode: 'traffic', kind: 'awy', cnt: 120, view: 'sky', t: 2.95 },
    b: `<p><span data-v="cnt"></span> flights in three hours. A <b>conflict</b> means here: two aircraft at the same level would come closer than 5 NM if nobody acts.</p>
<p>On airways, routes cross at fixed points. The red columns show where conflicts occur: <b><span data-v="xa"></span></b> in total at <b><span data-v="sa"></span></b> places. The highest place has <b><span data-v="ma"></span></b>.</p>
<ul><li>Play it from the start and watch the columns grow.</li><li>A controller soon knows these places by heart.</li></ul>`,
    acts: [['t:0', 'From the start'], ['view:chart', 'From above'], ['view:sky', '3D view']],
    x: 'Radar separation en route is usually 5 NM, vertical separation in RVSM airspace 1,000 ft.',
    q: { q: 'Where do most conflicts occur in a network of airways?', a: ['At the points where routes cross or join', 'In the middle of long legs', 'Always at sector borders', 'Only near airports'], c: 0, why: 'All flights pass the same crossing points, so conflicts gather there.' } },
  { t: 'Conflicts in free airspace', s: 'Anywhere', set: { mode: 'traffic', kind: 'fra', cnt: 120, view: 'sky', t: 2.95 },
    b: `<p>The same flights, now direct. There are <b><span data-v="xf"></span></b> conflicts at <b><span data-v="sf"></span></b> places. They are <b>spread out</b>.</p>
<p>That has two sides. No single point is overloaded. But the next conflict can be <b>anywhere</b>, and it is harder to see.</p>
<ul><li>Switch between the two worlds and compare the columns.</li><li>Asked in a 2025 study, just under half of the control centres said conflicts are harder to identify, 65 % said they are easier to solve.</li></ul>`,
    acts: [['kind:awy', 'Airways'], ['kind:fra', 'Free routes'], ['view:chart', 'From above'], ['t:0', 'From the start']],
    x: 'FRA does not remove conflicts, it distributes them. That is why controllers need tools that look ahead: medium-term conflict detection (MTCD).',
    q: { q: 'How does free route airspace change the conflicts between aircraft?', a: ['They are spread over many places and harder to predict', 'They disappear', 'They all move to the entry points', 'They only occur at night'], c: 0, why: 'Tracks cross in many different places. Conflict detection tools help the controller.' } },
  { t: 'What it cannot do', s: 'Limits', labels: ['Airways', 'Free route'], set: { mode: 'compare', show: 'both', rt: 'waw', view: 'sky', t: 1.6 },
    b: `<p>Free routes do not make more room at the airport. <b>Capacity</b> of runways and sectors stays. A sector that is full still gives you a slot delay.</p>
<p>And the shortest plan is not always possible: active military areas, the RAD, storms and other traffic change it. Controllers can also give you a different route in flight.</p>
<ul><li>Fly the comparison to the end. The gain is minutes, not hours. But it comes on every flight, every day.</li><li>Then try the tasks in the tab <b>Plan</b>.</li></ul>`,
    acts: [['t:0', 'Fly to the end'], ['tab:plan', 'Plan a route'], ['tab:practice', 'Quiz']],
    x: 'FRA saves distance en route. It does not replace flow control, separation, SIDs, STARs or the need for a clearance.',
    q: { q: 'Which problem does free route airspace NOT solve?', a: ['Too little runway capacity at the destination', 'Detours caused by the airway network', 'Fixed crossing points on every border', 'Routes that cannot follow the wind'], c: 0, why: 'FRA changes the en-route part. Arrival capacity stays the same.' } },
];
let LES = null, curL = -1;
const routeSol = () => FR_SOL[S.task], EDGE_T1 = FR_SOL.edge;
function setMid(v) { const t = FR.TASK[S.task]; if (v === 'sol') { const s = routeSol(), a = FR.AP[t.a] ? s.p[0] : '', b = FR.AP[t.b] ? s.p[s.p.length - 1] : ''; S.pa = a || t.a; S.pb = b || t.b; S.mid = s.p.slice(1, -1).join('+'); S.pfl = s.fl; } else if (v === 'edge') S.mid = EDGE_T1.slice(1, -1).join('+'); else S.mid = ''; }
function setTask(k) { S.task = k; const t = FR.TASK[k]; S.pa = t.fr; S.pb = t.to; S.mid = ''; S.pfl = t.fl; S.filed = false; }
function openLesson(k) {
  curL = k; quizOff(); const l = LESSONS.filter(x => !x.g)[k], s = l.set; Object.assign(S, DEF, s); if (S.mode === 'plan') { setTask(S.task); if (s.mid) setMid(s.mid); if (s.pfl) S.pfl = s.pfl; S.filed = !!s.filed; } if (S.mode === 'europe' && s.view === 'see') S.vol = 'see';
  buildViews(); go(s.view || 'sky'); syncUi(); lesAfter();
}
let valK = '';
function lesVals() {
  const o = {}; if (S.mode === 'compare' && AWY) { plan(); const d = FR.direct(S.rt) / FR.NM, p = v => ((v / d - 1) * 100).toFixed(1), F = g => FR.free(S.rt, g, S.w, S.fl, onL()), a = F('dist'), b = F('time'), c = F('cost'), h = v => Math.floor(Math.round(v * 60) / 60) + ' h ' + String(Math.round(v * 60) % 60).padStart(2, '0') + ' min';
    Object.assign(o, { awyx: p(AWY.nm), frax: p(FRE.nm), snm: fmt(AWY.nm - FRE.nm), smin: fmt((AWY.h - FRE.h) * 60), sfuel: fmt((AWY.fuel - FRE.fuel) / 10) + '0', tdist: h(a.h), ttime: h(b.h), dnm: fmt(b.nm - a.nm), cdist: fmt(a.eur), ccost: fmt(c.eur), cnm: fmt(c.nm - a.nm) }); }
  if (S.mode === 'plan') o.i15 = FR.item15(planL(), S.pfl);
  if (S.mode === 'traffic') { const a = FR.traffic('awy', 120), f = FR.traffic('fra', 120); Object.assign(o, { cnt: 120, xa: a.X.length, sa: a.S.length, ma: a.S[0].n, xf: f.X.length, sf: f.S.length }); } return o;
}
function lesAfter() {
  const o = lesVals(); $$('#lessons [data-v]').forEach(e => { const v = o[e.dataset.v]; if (v !== undefined && e.textContent !== String(v)) e.textContent = v; });
  const c = $('#lesCv'); if (c && LCV[S.hc] && FRE) { const k = [S.hc, isDark(), rtKey, S.show, S.t.toFixed(2)].join(); if (c._k !== k) { c._k = k; LCV[S.hc](c); } }
}
const NUM = ['t', 'fl', 'pfl', 'cnt', 'yr'], BOOL = ['net', 'pts', 'filed'];
function act(code) {
  const i = code.indexOf(':'), k0 = code.slice(0, i), v = code.slice(i + 1), k = k0 === 'hour' ? 't' : k0;
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'tab') { Rahmen.show(v); return; }
  if (k === 't') { S.t = +v; S.play = k0 !== 'hour'; refresh(); if (S.view === 'air') go('air', true); syncUi(); return; }
  if (k === 'mid') { setMid(v); refresh(); syncUi(); return; } if (k === 'task') { setTask(v); setMid('sol'); go(S.view); syncUi(); return; }
  S[k] = NUM.includes(k) ? +v : BOOL.includes(k) ? v === '1' : v;
  if (k === 'rt') { S.play = false; plan(); S.t = 0.5 * endT(); go(S.view === 'spot' ? 'sky' : S.view); } if (k === 'on' && S.view === 'spot') go('spot'); if (k === 'kind') S.t = Math.min(S.t, span()[1]);
  refresh(); syncUi();
}
function isActive(code) {
  const i = code.indexOf(':'), k0 = code.slice(0, i), k = k0 === 'hour' ? 't' : k0, v = code.slice(i + 1); if (k0 === 't' || k === 'tab') return false; if (k === 't') return Math.abs(S.t - v) < 0.02;
  if (k === 'mid') { const s = v === 'sol' ? routeSol().p : v === 'edge' ? EDGE_T1 : null; return s ? S.mid === s.slice(1, -1).join('+') : S.mid === ''; } return BOOL.includes(k) ? S[k] === (v === '1') : String(S[k]) === v;
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'free-route-airspace', open: openLesson, act, isActive, after: () => lesAfter() }); }
if (typeof module !== 'undefined') module.exports = LESSONS;
