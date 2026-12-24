// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'Why ferry an aircraft?' },
  { t: 'The aircraft must go home', s: 'What a ferry flight is', set: { scene: 'to', view: 'front' },
    b: `<p>An engine is broken, or the landing gear cannot be retracted. The aircraft can still fly, but the spare part and the hangar are somewhere else.</p>
<ul><li>A <b>ferry flight</b> moves the aircraft, not people or freight.</li><li>Here a Boeing 747-8 leaves with <b>engine 1 dead</b>. Three engines carry it home.</li></ul>`,
    acts: [['view:top', 'From above'], ['view:chase', 'From behind'], ['goto:gd', 'Gear down instead']],
    x: 'Ferry flight: without passengers, to bring an aircraft to maintenance, to storage or to its operator. It is not commercial air transport.',
    q: { q: 'What is the purpose of a ferry flight?', a: ['To move the aircraft itself, for example to maintenance', 'To carry freight at a lower price', 'To train cabin crew', 'To bring late passengers home'], c: 0, why: 'Nobody pays to be on board. The aircraft is the load.' } },
  { t: 'A permit to fly', s: 'When the certificate no longer fits', set: { scene: 'prep', view: 'gearM', what: 'pins' },
    b: `<p>The certificate of airworthiness counts only while the aircraft meets its approved design. With the gear locked down for repair it does not. Then a <b>permit to fly</b> can allow the flight, if it is shown that the aircraft can fly safely:</p>
<ul><li>First the <b>flight conditions</b> are approved: configuration, limits, route, crew.</li><li>Then the permit is issued, for this purpose only.</li></ul>`,
    acts: [['view:gearN', 'Nose gear pin'], ['view:gearM', 'Main gear pin'], ['view:whole', 'Whole aircraft']],
    x: 'EU rules: Part 21, Subpart P. EASA or an approved design organisation approves flight conditions that concern the design. The authority of the State of registry, or an approved organisation with this privilege, issues the permit.',
    q: { q: 'Which document can allow a flight when the aircraft does not meet its certificate of airworthiness, but can fly safely?', a: ['A permit to fly', 'A noise certificate', 'An air operator certificate', 'A flight plan'], c: 0, why: 'The permit replaces the certificate for one purpose, under approved conditions.' } },
  { t: 'Who may be on board?', s: 'As few as possible', set: { scene: 'to', view: 'side' },
    b: `<p>One safety margin is already used up. So nobody rides along who is not needed:</p>
<ul><li><b>No passengers and no freight.</b> The cabin crew stay at home too.</li><li>Only the flight crew that the aircraft needs, trained and briefed for this flight.</li><li>Less load also means less mass, and mass is what three engines have to lift.</li></ul>`,
    acts: [['view:front', 'From the front'], ['view:pilot', 'Pilot’s view'], ['play:1', 'Take off again']],
    x: 'US rule 14 CFR 91.611 for a ferry flight with one engine inoperative: only the required flight crew. The operating mass is limited to the minimum for the flight plus the reserve fuel.',
    q: { q: 'Who may be on a three-engine ferry flight of a four-engined airliner under 14 CFR 91.611?', a: ['Only the required flight crew', 'Flight crew and passengers who agree', 'Flight crew and up to 19 passengers', 'Anyone employed by the airline'], c: 0, why: 'The rule limits the people at risk to those who are needed.' } },
  { g: 'Taking off on three engines' },
  { t: 'What to do with the dead engine', s: 'Windmill, or no blades', set: { scene: 'prep', view: 'engF', what: 'eng' },
    b: `<p>In flight the air turns the fan of the dead engine. This <b>windmilling</b> costs energy, so it makes drag:</p>
<ul><li>If the fan may turn, it can stay as it is.</li><li>If not, mechanics take out the <b>fan blades</b>. The drag is smaller, and nothing can shake.</li></ul>`,
    acts: [['off:0', 'Let it windmill'], ['off:1', 'Remove the blades'], ['view:engS', 'From the side']],
    x: 'A windmilling engine makes drag on its own side and adds to the yaw. Remove the drag, and yaw and fuel burn go down.',
    q: { q: 'Why does a windmilling fan cause drag?', a: ['The air has to turn it and loses energy', 'It still burns fuel', 'It blows air forward', 'It makes the wing heavier'], c: 0, why: 'The energy for turning comes from the airflow, that is from the aircraft.' } },
  { t: 'Three engines push sideways', s: 'The yawing moment', set: { scene: 'to', view: 'top', tech: 'book', at: 'half' },
    b: `<p>Engines 2 and 3 balance each other. <b>Engine 4</b> stands alone, 21 metres from the centre line, and turns the nose towards the dead engine:</p>
<ul><li>Red arc: the engines turn the aircraft left.</li><li>Blue arc: <b>rudder and nose wheels</b> turn it right.</li><li>The take-off stays straight only while blue can match red.</li></ul>`,
    acts: [['dead:1', 'Engine 1 dead'], ['dead:2', 'Engine 2 dead'], ['view:chase', 'From behind']],
    x: 'Yawing moment = thrust difference times arm. An outboard engine has the longer arm, so its failure is the more critical one.',
    q: { q: 'Engine 1 of a four-engined aircraft is dead. Where does the nose want to go at full thrust?', a: ['To the left, towards the dead engine', 'To the right, away from the dead engine', 'Up', 'Nowhere, engine 4 corrects it'], c: 0, why: 'There is more thrust on the right, and it pushes the nose to the left.' } },
  { t: 'Engine 4 comes last', s: 'Thrust follows the speed', set: { scene: 'to', view: 'chase', tech: 'book' },
    b: `<p>The rudder needs airflow. At low speed it can hold almost nothing. So the crew do it in two steps:</p>
<ul><li><b>Symmetric engines first:</b> 2 and 3 go to take-off thrust.</li><li>Then engine 4 comes up <b>slowly, as the speed grows</b>. Full thrust is reached near the smallest control speed.</li><li>The other pilot pushes the control column forward, so that the nose wheels grip.</li></ul>`,
    acts: [['tech:book', 'By the book'], ['view:top', 'From above'], ['tab:to', 'Open the diagram']],
    x: 'Rudder force grows with the square of the speed. Thrust of the lone engine is added only as fast as the rudder can balance it.',
    q: { q: 'How is take-off thrust set with engine 1 inoperative?', a: ['Engines 2 and 3 first, then engine 4 gradually with speed', 'Engine 4 first, then 2 and 3', 'All three together before brake release', 'Only engines 2 and 3, engine 4 stays at idle'], c: 0, why: 'The balanced pair needs no rudder. The lone engine needs a lot of it.' } },
  { t: 'Too much, too early', s: 'The swing', set: { scene: 'to', view: 'top', tech: 'fast' },
    b: `<p>Now engine 4 goes up quickly, at only 50 knots. The rudder is fully deflected and still too weak:</p>
<ul><li>The nose wheels slide sideways and the aircraft swings left.</li><li>The crew close the levers at once, but a 260-tonne aircraft does not stop on the spot.</li></ul>`,
    acts: [['tech:fast', 'Again: too early'], ['tech:book', 'By the book'], ['view:chase', 'From behind']],
    x: 'If directional control is lost below V1: close the thrust levers at once. Without the thrust difference the swing stops growing.',
    q: { q: 'The aircraft swings during the thrust increase at 50 kt. What is the correct action?', a: ['Close all thrust levers and stop', 'Add thrust on engine 4', 'Rotate early', 'Lift the nose wheels'], c: 0, why: 'The thrust difference causes the swing. Take it away first.' } },
  { t: 'Too careful costs runway', s: 'Engine 4 too late', set: { scene: 'to', view: 'side', tech: 'slow', at: 'half' },
    b: `<p>The opposite mistake is less dramatic. Engine 4 stays back for too long:</p>
<ul><li>The aircraft stays straight, with rudder to spare.</li><li>It accelerates more slowly and uses <b>over 100 metres more</b> runway.</li></ul>`,
    acts: [['tech:slow', 'Too late'], ['tech:book', 'By the book'], ['goto:live', 'Try it yourself']],
    x: 'The published distance assumes the published technique. A slower thrust increase makes the calculated distance invalid.',
    q: { q: 'Engine 4 reaches take-off thrust later than planned. What is the effect?', a: ['The take-off distance becomes longer', 'VMCG becomes higher', 'The rudder stalls', 'The mass limit rises'], c: 0, why: 'Less thrust during the roll means less acceleration.' } },
  { t: 'The smallest control speed', s: 'VMCG with one engine already dead', set: { scene: 'to', view: 'top', tech: 'book', at: 'vmcg' },
    b: `<p>From a certain speed the rudder alone can hold full thrust. For this aircraft it is about 112 knots:</p>
<ul><li>With an <b>inboard</b> engine dead it is much lower, because the arm is shorter.</li><li>If <b>both engines on one side</b> were dead, it would be far higher. So a second failure during the roll means stop.</li></ul>
<p>Open the diagram: the red dashed line is full thrust, the blue line the rudder. They cross at VMCG.</p>`,
    acts: [['dead:1', 'Outboard dead'], ['dead:2', 'Inboard dead'], ['tab:to', 'Open the diagram']],
    x: 'VMCG: the smallest speed on the ground at which rudder alone, without nose wheel steering, holds the aircraft after an engine failure. For a ferry flight the book gives a special value.',
    q: { q: 'Why is VMCG lower when an inboard engine is dead?', a: ['The remaining thrust difference has a shorter arm', 'An inboard engine has more thrust', 'The rudder becomes larger', 'The aircraft is heavier'], c: 0, why: 'Moment is force times arm. The inboard arm is about half as long.' } },
  { t: 'Wind from the wrong side', s: 'Crosswind limit', set: { scene: 'to', view: 'chase', wind: 20, at: 'half' },
    b: `<p>The fin works like a weather vane: the nose turns into the wind. Wind from the <b>side of the dead engine</b> pushes the nose the same way as engine 4:</p>
<ul><li>At 20 knots the rudder is used up for most of the roll.</li><li>At 25 knots it is no longer enough.</li></ul>`,
    acts: [['wind:7', '7 kt, dead side'], ['wind:20', '20 kt, dead side'], ['wind:25', '25 kt, dead side'], ['wind:-15', '15 kt, good side']],
    x: 'Ferry limits are far below the normal crosswind limit. One operator’s 747-400 procedure allows only 7 kt from the dead side.',
    q: { q: 'Engine 1 is dead. Which crosswind is worse for the take-off?', a: ['From the left', 'From the right', 'Both are equal', 'Crosswind has no effect'], c: 0, why: 'The nose turns into the wind, to the left, and engine 4 pushes it there as well.' } },
  { g: 'Mass, runway and weather' },
  { t: 'And if a second engine fails?', s: 'The climb that must remain', set: { scene: 'to', view: 'chase', f2: 2, at: 'lo' },
    b: `<p>Engine 2 fails just after take-off. Now both engines on the left are dead, and the aircraft must still climb:</p>
<ul><li>US rule: with <b>two engines dead on one side</b>, a climb of at least <b>1.2 %</b> must remain.</li><li>A light 747 manages it easily. A heavy one hardly climbs at all.</li></ul>`,
    acts: [['m7:260', '260 tonnes'], ['m7:390', '390 tonnes'], ['f2:0', 'No second failure'], ['view:front', 'From the front']],
    x: '14 CFR 91.611: steady gradient of at least 1.2 % in the final take-off climb with two critical engines inoperative. On a four-engined aircraft these are two adjacent engines on one side.',
    q: { q: 'Which second failure must a three-engine ferry take-off be able to survive?', a: ['The other engine on the same side', 'Only the engine on the other side', 'None, the risk is accepted', 'All remaining engines'], c: 0, why: 'Two dead engines on one side are the worst case, and the rule asks for it.' } },
  { t: 'Longer runway, lower mass', s: 'The factor 1.15', set: { scene: 'to', view: 'side', m7: 330, at: 'half' },
    b: `<p>Three engines accelerate more slowly than four. The rule adds 15 % on top:</p>
<ul><li>At 260 tonnes about 1,570 metres are needed. With four engines it would be about 1,070.</li><li>At 400 tonnes it would be 3,500 metres. This runway has 2,800.</li><li>So take <b>only the fuel you need</b>, and plan a stop on the way if necessary.</li></ul>`,
    acts: [['m7:260', '260 tonnes'], ['m7:330', '330 tonnes'], ['m7:400', '400 tonnes'], ['tab:to', 'Open the diagram']],
    x: 'Turbine aircraft, 14 CFR 91.611: take-off distance to 35 ft with one engine inoperative, multiplied by 1.15, must fit on the runway.',
    q: { q: 'The calculated three-engine distance to 35 ft is 2,000 m. How long must the runway be, with the factor 1.15?', a: ['2,300 m', '2,000 m', '2,150 m', '3,000 m'], c: 0, why: '2,000 m times 1.15 is 2,300 m.' } },
  { t: 'Only on a good day', s: 'Runway, weather, houses', set: { scene: 'to', view: 'front', tech: 'book', at: 'lo' },
    b: `<p>The performance is thin, so everything else must be good:</p>
<ul><li>A <b>dry runway</b>, unless the manual allows a wet one.</li><li>No take-off over thickly populated areas.</li><li>Weather at least good enough for <b>visual flight</b>, at departure and at destination.</li><li>The remaining engines are inspected before the flight.</li></ul>`,
    acts: [['view:pilot', 'Pilot’s view'], ['view:chase', 'From behind'], ['play:1', 'Take off again']],
    x: 'The conditions stand in the flight manual and in the rule: approved procedure, dry runway, light aircraft, good weather, minimum crew, engines inspected.',
    q: { q: 'Which condition belongs to a three-engine ferry take-off?', a: ['The runway is dry, unless the manual approves a wet one', 'It must take place at night', 'The runway must slope upwards', 'All packs run at full flow'], c: 0, why: 'On a wet runway nose wheels hold less and the stop takes longer.' } },
  { t: 'Kansas City, 1995', s: 'When it goes wrong', set: { scene: 'to', view: 'top', tech: 'fast' },
    b: `<p>16 February 1995. A cargo DC-8 is to be ferried with engine 1 dead. (The model shows the same kind of swing with a 747.)</p>
<ul><li>The crew used a <b>wrong VMCG</b>: 107 knots instead of 116. A temperature was read in the wrong unit.</li><li>First attempt: the aircraft swings, the crew stop near 100 knots.</li><li>Minutes later they try again and lift off <b>below the calculated speed</b>. The aircraft crashes. Three people die.</li></ul>
<p>The investigators also named poor understanding of the procedure and fatigue.</p>`,
    acts: [['tech:fast', 'The swing'], ['tech:book', 'By the book'], ['goto:live', 'Try it yourself']],
    x: 'A swing at the first attempt is a warning. Find the reason before you try again: speeds, technique, fatigue.',
    q: { q: 'What was wrong with the speeds in the Kansas City accident?', a: ['VMCG was calculated too low because of a wrong temperature unit', 'V2 was too high because of the headwind', 'The fuel was too cold', 'The speeds were for a wet runway'], c: 0, why: 'With a VMCG that is too low, thrust is added before the rudder can hold it.' } },
  { g: 'Flying with the gear down' },
  { t: 'Pinned down', s: 'The gear cannot come up', set: { scene: 'prep', view: 'whole', what: 'pins' },
    b: `<p>After a gear fault it is often safest to leave the wheels where they are. The gear is then <b>secured in the down position</b>, for example with the ground lock pins:</p>
<ul><li>Normally a red flag means: remove before flight. On this ferry flight the approved conditions say what stays in.</li><li>The price is drag, on every mile of the way.</li></ul>`,
    acts: [['view:gearM', 'Main gear pin'], ['view:gearN', 'Nose gear pin'], ['goto:gd', 'Take off like this']],
    x: 'Gear lock pins stop the gear from folding on the ground. A pin that is forgotten on a normal flight means the gear cannot be retracted.',
    q: { q: 'What do gear lock pins do?', a: ['They keep the gear mechanically locked down', 'They hold the gear doors open', 'They lock the brakes', 'They lock the gear up in flight'], c: 0, why: 'With the pin in, the leg cannot fold, even if somebody moves the lever.' } },
  { t: 'One engine and six wheels', s: 'Climb with gear down', set: { scene: 'gd', view: 'side', m3: 72, down: 1, fail: 1 },
    b: `<p>The A321neo lifts off and loses an engine. The green aircraft is the same one, but with the gear up:</p>
<ul><li>At first they climb together. Then the green one has its wheels away and <b>climbs better</b>.</li><li>At 72 tonnes the pink one still climbs safely, only lower.</li></ul>`,
    acts: [['down:1', 'Gear down'], ['down:0', 'Gear up'], ['view:way', 'Both paths'], ['fail:0', 'Both engines run']],
    x: 'Normal rule for two engines: at least 2.4 % climb in the second segment, one engine out and gear up. With the gear down this must be proven with its drag included.',
    q: { q: 'Which part of the take-off suffers most from gear that stays down?', a: ['The second segment climb after an engine failure', 'The first 50 kt of the roll', 'The taxi to the runway', 'The engine start'], c: 0, why: 'There the thrust is halved, and the drag would normally be gone.' } },
  { t: 'Leave tonnes behind', s: 'Lower take-off mass', set: { scene: 'gd', view: 'way', m3: 88, down: 1, fail: 1, at: 'far' },
    b: `<p>88 tonnes are fine with gear up, but with gear down the climb after an engine failure is too weak:</p>
<ul><li>In this model the limit falls from about 92 to 83 tonnes.</li><li>Nobody is on board, so the mass is mostly <b>fuel</b>. Less fuel means a shorter leg.</li></ul>`,
    acts: [['m3:72', '72 tonnes'], ['m3:83', '83 tonnes'], ['m3:91', '91 tonnes'], ['tab:gd', 'Open the table']],
    x: 'More drag means less climb. The only quick remedy is less mass, so gear-down flights are often climb limited.',
    q: { q: 'Gear stays down for the whole flight. How does the climb-limited take-off mass change?', a: ['It decreases', 'It increases', 'It stays the same', 'It only depends on the runway length'], c: 0, why: 'Thrust minus drag must still lift the aircraft. More drag leaves less for climbing.' } },
  { t: 'Lower and slower', s: 'Limits in cruise', set: { scene: 'map', view: 'chaseM', ac: 'down', from: 'LIS', way: 'd' },
    b: `<p>Look at the wheels: they stay out all the way from Lisbon to Zurich.</p>
<ul><li>With gear down the A320 family may fly at most <b>280 knots or Mach 0.67</b>. Structure and doors are not made for more.</li><li>The drag also takes away height. Around FL250 is typical instead of FL390.</li></ul>`,
    acts: [['ac:down', 'Gear down'], ['ac:up', 'Gear up'], ['view:over', 'Whole route']],
    x: 'VLE and MLE: highest speed with the gear extended. VLO: highest speed for moving it. On the A320 family VLE is higher than VLO.',
    q: { q: 'Which speed limits a flight with the gear fixed down?', a: ['VLE / MLE', 'VLO', 'VFE', 'VMCG'], c: 0, why: 'LE stands for landing gear extended. VLO is for the movement.' } },
  { t: 'Twice the fuel for a mile', s: 'Range', set: { scene: 'map', view: 'range', show: 'range', from: 'CHQ' },
    b: `<p>Both circles start in Crete with the same 6 tonnes of fuel:</p>
<ul><li>Green: gear up. Pink: gear down.</li><li>The range falls by almost <b>half</b>. Drag is higher, and the aircraft flies low, where jet engines are thirsty.</li></ul>`,
    acts: [['from:CHQ', 'From Chania'], ['from:IST', 'From Istanbul'], ['from:LIS', 'From Lisbon'], ['from:HEL', 'From Helsinki']],
    x: 'Use the gear-down fuel tables of the manual. The predictions of the flight management system are calculated for gear up.',
    q: { q: 'Why does fuel use per mile rise so much with gear down?', a: ['More drag and a lower, less efficient cruise level', 'The hydraulic pumps need the fuel', 'The engines run at idle', 'The tanks become smaller'], c: 0, why: 'Both effects multiply. That is why the range can fall by half.' } },
  { t: 'Crete to Hannover, 2000', s: 'The forgotten drag', set: { scene: 'map', view: 'over', show: 'story', way: 'a' },
    b: `<p>12 July 2000. An Airbus A310 with 151 people leaves Crete. The gear does not come up, and the crew fly on:</p>
<ul><li>The flight management system shows enough fuel. It <b>does not know about the gear drag</b>.</li><li>After a third of the way half the fuel is gone. The new goal is Munich, then Vienna.</li><li>They pass Zagreb and do not land. About 12 miles before Vienna both engines stop.</li></ul>
<p>The aircraft touches down some 660 metres before the runway. 26 people are slightly hurt, and the aircraft is a write-off.</p>`,
    acts: [['play:1', 'Watch it again'], ['view:chaseM', 'Follow the aircraft'], ['view:over', 'Whole route']],
    x: 'Compare real fuel with the plan at every waypoint. Your own measurement of kilograms per mile beats a prediction made for another configuration.',
    q: { q: 'Why did the flight management system show enough fuel?', a: ['It calculated without the drag of the extended gear', 'The fuel gauges were broken', 'It used the wrong wind', 'The crew had entered too much fuel'], c: 0, why: 'The prediction was made for the normal, clean aircraft.' } },
  { g: 'The way home' },
  { t: 'The Alps in between', s: 'Engine failure in cruise', set: { scene: 'map', view: 'alps', from: 'CHQ', way: 'd', ac: 'down', out: 1 },
    b: `<p>The direct way from Crete to Zurich crosses the Alps. Now one engine fails:</p>
<ul><li>One engine and extended wheels: the aircraft <b>sinks</b> to about 12,000 feet.</li><li>The safe height over the mountains is more than 14,000 feet. This route is out.</li></ul>`,
    acts: [['way:d', 'Direct'], ['way:a', 'Around the Alps'], ['ac:up', 'Direct, gear up'], ['ac:down', 'Direct, gear down']],
    x: 'After an engine failure in cruise the net flight path must clear all terrain and obstacles by the required margin along the route.',
    q: { q: 'An A321neo with gear fixed down cannot clear the Alps on one engine. What is the solution?', a: ['A route around the mountains', 'Cross them at night', 'Fly faster', 'Take more fuel'], c: 0, why: 'More fuel makes it heavier and lowers the height further. Only another route helps.' } },
  { t: 'Around instead of across', s: 'The price of the detour', set: { scene: 'map', view: 'over', from: 'CHQ', way: 'a', ac: 'down', out: 1 },
    b: `<p>Past Italy and up the Rhône valley the ground stays low. Even on one engine the aircraft stays clear:</p>
<ul><li>The detour costs about <b>450 miles</b>, over an hour and four tonnes of fuel.</li><li>It leads over the sea. The permit may ask for a route close to land, so check this too.</li></ul>`,
    acts: [['way:a', 'Around the Alps'], ['way:d', 'Direct'], ['view:alps', 'At the mountains'], ['tab:map', 'Compare both']],
    x: 'Three limits meet on one route: terrain after an engine failure, fuel, and the restrictions of the permit.',
    q: { q: 'What speaks for the longer route?', a: ['Terrain clearance after an engine failure', 'Less fuel burn', 'A shorter flight time', 'More passengers'], c: 0, why: 'It costs fuel and time, but it is the only one that stays safe.' } },
  { t: 'And the 747 on three?', s: 'Lose one more', set: { scene: 'map', view: 'alps', from: 'CHQ', way: 'd', ac: 'b3', out: 1 },
    b: `<p>The 747 flies home on three engines, around FL310. A second one fails:</p>
<ul><li>Two engines are left for an almost empty aircraft. It sinks to about 25,000 feet and stays there.</li><li>So for this ferry flight the Alps are no problem. The <b>take-off</b> was the hard part.</li></ul>`,
    acts: [['ac:b3', '747 on three'], ['ac:down', 'A321neo, gear down'], ['view:chaseM', 'Follow the aircraft']],
    x: 'Each ferry flight has its own weak point: three engines at take-off, gear down in climb, range and terrain.',
    q: { q: 'What is the most critical phase of a three-engine ferry flight?', a: ['The take-off roll and the first climb', 'The cruise', 'The descent', 'The taxi to the gate'], c: 0, why: 'There thrust is highest, speed lowest, and the rudder weakest.' } },
  { t: 'Ask every State', s: 'Article 40', set: { scene: 'map', view: 'over', from: 'IST', way: 'd', ac: 'down', show: 'perm', perm: 0 },
    b: `<p>The certificate of airworthiness is recognised worldwide. A permit to fly is not. So a State outside your own system must <b>agree before you enter</b>:</p>
<ul><li>Green States use the same European rules.</li><li>Orange States must be asked, each one.</li></ul>`,
    acts: [['perm:0', 'Before asking'], ['perm:1', 'All have agreed'], ['way:a', 'Along the Danube'], ['way:d', 'Direct']],
    x: 'Chicago Convention, Article 40: an aircraft whose certificate is endorsed, because it does not meet the standards, needs the permission of each State whose territory it enters.',
    q: { q: 'An aircraft does not meet the international airworthiness standards. What is needed to fly over another State?', a: ['Permission of that State', 'Only a flight plan', 'Only the permission of ICAO', 'Nothing, overflight is always free'], c: 0, why: 'ICAO sets standards. Permission comes from the State itself.' } },
  { t: 'One State says no', s: 'Plan a second way', set: { scene: 'map', view: 'over', from: 'IST', way: 'd', ac: 'down', show: 'perm', perm: 2 },
    b: `<p>An example: Serbia does not agree. The direct route is closed:</p>
<ul><li>The airspace belongs to the State, so its answer counts, at every level.</li><li>Along the Danube only one State must be asked: Türkiye, where the flight starts.</li><li>The detour is about 100 miles and avoids the high Alps as well.</li></ul>`,
    acts: [['way:d', 'Direct'], ['way:a', 'Along the Danube'], ['tab:map', 'Compare both']],
    x: 'Answers can take days. Ask early, ask for more than one route, and carry the permissions on board.',
    q: { q: 'An overflown State refuses the ferry flight. What can the operator do?', a: ['Choose a route that avoids this State', 'Fly over it at high level', 'Fly over it at night', 'File the flight plan without a remark'], c: 0, why: 'The State has sovereignty over its airspace, at every level and hour.' } },
  { t: 'Before you go', s: 'The ferry checklist', set: { scene: 'map', view: 'over', from: 'IST', way: 'a', ac: 'down', show: 'perm', perm: 1 },
    b: `<p>All green. A ferry flight is won on the ground:</p>
<ul><li>Permit to fly or manual procedure, with all conditions read</li><li>Permission of every State on the route</li><li>Mass, runway and climb for the <b>real</b> configuration</li><li>Fuel from the right table, checked again in flight</li><li>Terrain and alternates after one more failure</li><li>Only the crew you need, rested and trained</li></ul>`,
    acts: [['goto:to', 'Three engines'], ['goto:gd', 'Gear down'], ['goto:live', 'Practice']],
    x: 'The commander may refuse a ferry flight like any other flight. Pressure to bring the aircraft home is no reason to go.',
    q: { q: 'Which fuel figure is right for planning a gear-down ferry?', a: ['The gear-down table of the manual', 'The normal flight plan plus 5 %', 'The prediction of the flight management system', 'The fuel of the last flight'], c: 0, why: 'Only the table for this configuration contains the drag of the wheels.' } },
  { g: 'Your turn' },
  { t: 'Move the lever', s: 'Three-engine take-off by hand', set: { scene: 'live', view: 'chase' },
    b: `<p>Two engines run up on their own. You move the lever of the lone outboard engine, on the left:</p>
<ul><li>Watch the two bars, top right. The upper one must stay <b>shorter</b> than the blue one.</li><li>Push the lever up as the blue bar grows. Too fast, and you swing. Too slow, and the runway runs out.</li></ul>
<p>You can also use the arrow keys up and down.</p>`,
    acts: [['new:1', 'New take-off'], ['view:top', 'From above'], ['view:chase', 'From behind']],
    x: 'Rule of thumb for this model: a quarter of the thrust at 40 kt, half at 80 kt, everything at about 115 kt.',
    q: { q: 'What tells you how quickly the lone engine may be advanced?', a: ['How much rudder is still in reserve', 'The colour of the runway lights', 'The oil pressure', 'The cabin altitude'], c: 0, why: 'When the rudder reaches its stop, there is nothing left against more thrust.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'ferry-flights', open: setupLesson, act, isActive }); }
function loadSet(s) { Object.assign(S, STD); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; S.rate = 1; }
// Kurz vor die Stelle springen, um die es geht
function jump(at) { if (at === 'far') { const o = RUN.tr.find(q => q.x > 6200); setTime(o ? o.t : 60); return; } if (S.scene === 'to') { const sp = v => { const o = RUN.tr.find(q => q.u / KT >= v); return o ? o.t : 0; }; setTime(at === 'half' ? sp(35) : at === 'vmcg' ? sp(85) : at === 'lo' ? Math.max(0, (RUN.e('vr') || { t: 0 }).t - 2) : startT()); } }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; loadSet(s); setScene(s.scene, s.view); if (s.at) jump(s.at); S.play = true; placeAll(0); go(S.view, true); syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const les = () => curLes >= 0 && lessonItems[curLes].set.scene === S.scene ? lessonItems[curLes].set : {};
// Nach einer Wahl neu rechnen und von der passenden Stelle abspielen
function redo(sc, view) { if (S.scene !== sc) setScene(sc, view || VLIST[vkey(sc)][0]); else { recompute(); const at = les().at; if (at) jump(at); else setTime(startT()); buildViews(); placeAll(0); go(VLIST[vkey(sc)].includes(S.view) ? S.view : VLIST[vkey(sc)][0], true); } S.play = true; syncUi(); }
const DEF = { to: ['front', {}], gd: ['side', {}], map: ['over', {}], live: ['chase', {}] };
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'goto') { loadSet({}); setScene(v, DEF[v][0]); S.play = true; Rahmen.show(v, true); syncUi(); return; }
  if (k === 'play') { setTime(startT()); S.play = true; syncUi(); return; }
  if (k === 'view') { go(v); if (S.t >= RUN.T - 0.1 && S.scene !== 'live') setTime(startT()); if (!(S.scene === 'live' && LV.done)) S.play = true; syncUi(); return; }
  if (k === 'tech' || k === 'dead' || k === 'wind' || k === 'm7' || k === 'f2') { S[k] = k === 'tech' ? v : n; if (k === 'dead' && n === 2 && S.f2 === 2) S.f2 = 1; if (k === 'f2' && n) S.dead = n === 1 ? 2 : 1; redo('to', 'front'); return; }
  if (k === 'off') { S.off = n; if (S.scene === 'prep') { recompute(); syncUi(); } else redo('to', 'front'); return; }
  if (k === 'what') { S.what = v; redo('prep'); return; }
  if (k === 'm3' || k === 'down' || k === 'fail') { S[k] = n; redo('gd', 'side'); return; }
  if (k === 'from' || k === 'way' || k === 'ac') { S[k] = v; if (S.show === 'story') { S.show = 'route'; } if (S.show === 'range' && k !== 'from') S.show = 'route'; redo('map', 'over'); return; }
  if (k === 'out') { S.out = n; S.show = 'route'; redo('map', 'over'); return; } if (k === 'perm') { S.perm = n; S.show = 'perm'; redo('map', 'over'); return; }
  if (k === 'show') { S.show = v; if (v === 'story') S.way = 'a'; if (S.scene === 'map') S.view = v === 'range' ? 'range' : 'over'; redo('map', v === 'range' ? 'range' : 'over'); return; }
  if (k === 'new') { if (S.scene !== 'live') setScene('live', 'chase'); if (LV.s.t > 0.5 || LV.done) newLive(); S.play = true; S.rate = 1; go(S.view, true); syncUi(); return; }
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v, sc = S.scene;
  if (k === 'view') return S.view === v; if (k === 'off') return (sc === 'to' || sc === 'prep') && S.off === n; if (k === 'tech') return sc === 'to' && S.tech === v; if (k === 'dead' || k === 'wind' || k === 'm7' || k === 'f2') return sc === 'to' && S[k] === n;
  if (k === 'what') return sc === 'prep' && S.what === v; if (k === 'm3' || k === 'down' || k === 'fail') return sc === 'gd' && S[k] === n; if (k === 'from' || k === 'way' || k === 'ac') return sc === 'map' && S.show !== 'story' && (k === 'from' || S.show !== 'range') && S[k] === v; if (k === 'out') return sc === 'map' && S.show === 'route' && S.out === n; if (k === 'perm') return sc === 'map' && S.show === 'perm' && S.perm === n; if (k === 'show') return sc === 'map' && S.show === v; return false;
}
