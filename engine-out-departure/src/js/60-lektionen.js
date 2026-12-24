// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Startpunkt (Marke + Sekunden) und Ansicht ein.
// Inhalt nach EASA-Lernzielen 032 Performance (Klasse A, Start) und 033 Flight Planning; Quellen im README.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'The normal way leads into the mountain' },
  { t: 'A departure for two engines', s: 'Over the saddle with full power',
    set: { fail: 99, rt: 'sid', from: ['lift', 0], view: 'over', rate: 8, wideFit: true }, labels: ['SID', 'Seefeld saddle', 'Innsbruck'],
    b: `<p>Runway 26 of Innsbruck lies at the bottom of the Inn valley. The normal departure of this lesson, the <b>SID</b>, turns right and leaves the valley over the saddle of Seefeld. With both engines it is easy: <b><span data-v="sadft"></span></b> above the saddle.</p>
<ul><li>The published climb gradient of a SID is made for aircraft with <b>all engines</b> running.</li><li>It says nothing about one engine.</li><li>That question belongs to the operator, not to the chart.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:top', 'Map'], ['view:pilot', 'Pilot'], ['from:sad,-25|view:side', 'At the saddle']],
    x: 'SID design (PANS-OPS) assumes all engines operating. Standard procedure design gradient: 3.3 %. A steeper one is printed on the chart.',
    q: { q: 'A SID needs a climb gradient of 3.3 %. For which case was it designed?', a: ['All engines operating', 'One engine inoperative', 'Two engines inoperative', 'Any engine failure after V1'], c: 0, why: 'Procedure designers use all engines. The engine failure case is the job of the operator.' } },
  { t: 'One engine less, most of the climb gone', s: 'Much more than half',
    set: { from: ['fail', -3], cmp: 'all', view: 'chase', rate: 1, ch: 'grad', inst: 'pfd' }, labels: ['Engine fails'],
    b: `<p>Engine 1 fails at V1. Half of the thrust is gone, but the climb shrinks from <b><span data-v="g2"></span></b> to <b><span data-v="g1"></span></b>. Drag has to be paid first. Only the thrust that is left over lifts the aircraft.</p>
<ul><li>The dead engine and the rudder add drag on top.</li><li>The light blue aircraft has both engines. Watch how it leaves.</li></ul>`,
    acts: [['from:fail,-3|view:chase', 'Failure again'], ['view:side', 'Side'], ['view:rwy', 'From the runway'], ['view:pilot', 'Pilot']],
    x: 'Climb gradient = (thrust − drag) ÷ weight. A twin that loses one engine loses 50 % of the thrust, but about 75 to 80 % of the climb.',
    q: { q: 'Why does a twin lose more than half of its climb gradient with one engine out?', a: ['Only the excess thrust climbs, and drag stays or grows', 'The wing loses half of its lift', 'The weight becomes larger', 'The other engine is reduced'], c: 0, why: 'Thrust minus drag is what counts. Half the thrust minus the full drag leaves little.' } },
  { t: 'The SID on one engine', s: 'The slope is faster',
    set: { rt: 'sid', from: ['hit', -55], view: 'side', rate: 4, ch: 'prof' }, labels: ['SID', 'Terrain'],
    b: `<p>Same failure, and the crew follows the SID as usual. The turn towards Seefeld is perfect. But the ground rises faster than the aircraft. This flight <b><span data-v="ends"></span></b> after <b><span data-v="hitnm"></span></b>.</p>
<ul><li>The aircraft climbs all the time. Climbing is not enough.</li><li>Nothing in the cockpit is wrong. The plan was wrong.</li></ul>`,
    acts: [['from:hit,-55|view:side', 'Last minute'], ['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['taws:1', 'Colour the terrain']],
    x: 'An aircraft that meets the certification climb (2.4 % in the second segment for a twin) may still fail to clear the terrain on a SID.',
    q: { q: 'An aircraft climbs with 2.6 % on one engine. The terrain under the SID rises with 6 %. What helps?', a: ['A different track with lower terrain', 'Following the SID more precisely', 'A higher V1', 'Retracting the gear later'], c: 0, why: 'No precision makes up for a missing gradient. The track or the mass has to change.' } },
  { t: 'The engine-out route', s: 'Stay where the ground is low',
    set: { rt: 'eo', cmp: 'sid', from: ['fail', 0], view: 'over', rate: 8, wideFit: true }, labels: ['Engine-out route', 'SID', 'Mieming plateau'],
    b: `<p>Water has already found the lowest way. The <b>engine-out route</b> follows the Inn valley to the west, climbs slowly, turns back where the valley is wide, and comes home high. It ends overhead with <b><span data-v="overft"></span></b> above the airport.</p>
<ul><li>Other names: EOSID, engine failure procedure, contingency procedure.</li><li>It buys distance. Distance times a small gradient is height.</li><li>The other aircraft stays on the SID with the same failure.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:top', 'Map'], ['from:turn,-10|view:side', 'Turn back'], ['view:chase', 'Behind']],
    x: 'CAT.POL.A.210: the operator must establish contingency procedures that give a safe route clear of obstacles, so that the aircraft can meet the en-route rules or land.',
    q: { q: 'Who must establish the engine failure route for a commercial flight?', a: ['The operator', 'Air traffic control', 'The aircraft manufacturer', 'The airport'], c: 0, why: 'The state publishes the SID. The operator has to cover the engine failure.' } },

  { g: 'Where the two ways part' },
  { t: 'The deviation point', s: 'One place, two answers',
    set: { fail: 3, dev: true, cmp: 'all', from: ['fail', -4], view: 'over', rate: 4 }, labels: ['Deviation point', 'Engine fails'],
    b: `<p>Both routes begin the same way. They part at the <b>deviation point</b>, here 2.7 NM after the start of the roll. This engine fails <b>before</b> it, so the crew takes the engine-out route.</p>
<ul><li>Before the point: engine-out route.</li><li>After the point: stay on the SID.</li><li>The crew needs only one question: where am I?</li></ul>`,
    acts: [['fail:0|from:fail,-4|view:over', 'At V1'], ['fail:3|from:fail,-4|view:over', 'Just before'], ['fail:7|cmp:all|from:fail,-4|view:over', 'After it'], ['view:pilot', 'Pilot']],
    x: 'EASA guidance: if the engine-out route differs from the normal departure, a deviation point is defined, and the all-engine route must be checked for a failure after it.',
    q: { q: 'The engine fails before the deviation point. Which route applies?', a: ['The engine-out route', 'The SID', 'Straight ahead until 10,000 ft', 'A direct turn back to the runway'], c: 0, why: 'Before the point the SID is not proven on one engine. The engine-out route is.' } },
  { t: 'Failure after the deviation point', s: 'Height already in the bank',
    set: { fail: 7, dev: true, net: true, from: ['fail', -5], view: 'side', rate: 4, ch: 'prof' }, labels: ['Deviation point', 'Engine fails'],
    b: `<p>Now the engine fails later, already <b><span data-v="failft"></span></b> above the airport. The SID stays open: the lowest clearance of the net path is <b><span data-v="minc"></span></b>.</p>
<ul><li>Two engines have paid for the height. One engine only has to keep it.</li><li>Turning back to the engine-out route from here is a guess. Nobody has checked that piece of sky.</li></ul>`,
    acts: [['fail:7|from:fail,-5|view:side', 'After the point'], ['fail:10|from:fail,-5|view:side', 'Even later'], ['fail:0|rt:sid|from:hit,-55|view:side', 'At V1, on the SID'], ['view:over', 'Overview']],
    x: 'After the deviation point the all-engine departure itself must be clear with an engine failure from that point on.',
    q: { q: 'Why may the crew stay on the SID when the engine fails after the deviation point?', a: ['The height gained on two engines is enough for the rest', 'The rules end at the deviation point', 'The remaining engine now gives more thrust', 'Terrain no longer counts above 1,500 ft'], c: 0, why: 'The operator has checked the SID from this point on one engine.' } },
  { t: 'The first 400 feet', s: 'Straight, then gently',
    set: { from: ['lift', -4], view: 'chase', rate: 1, inst: 'pfd', ch: '' }, labels: [],
    b: `<p>Right after lift-off nobody hurries into a turn. The aircraft is slow and low. V2 now, height above ground: <b><span data-v="agl"></span></b>.</p>
<ul><li>No track change below <b>50 ft</b> and half the wingspan.</li><li>Up to <b>400 ft</b>: at most <b>15°</b> of bank.</li><li>Above 400 ft: up to <b>25°</b>.</li><li>The bank angle now: <b><span data-v="bank"></span></b>.</li></ul>`,
    acts: [['from:lift,-4|view:chase', 'Lift-off'], ['view:rwy', 'From the runway'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'CAT.POL.A.210: no turn before half the wingspan and at least 50 ft above the end of the TORA. Bank up to 15° below 400 ft, up to 25° above.',
    q: { q: 'At 250 ft an engine-out route asks for a turn. Which bank may be planned without special approval?', a: ['15°', '25°', '30°', 'None at all'], c: 0, why: 'Between 50 ft and 400 ft the limit is 15°.' } },

  { g: 'How much clearance is enough' },
  { t: 'Gross path and net path', s: 'The rule flies a worse aircraft',
    set: { net: true, from: ['h35', 0], view: 'side', rate: 4, ch: 'prof', zone: true }, labels: ['Closest obstacle'],
    b: `<p>The aircraft flies the <b>gross</b> path, the climb that test pilots measured. The dashed white line is the <b>net</b> path. It climbs <b>0.8 % less</b>, for older engines, less perfect pilots and gusts. Obstacles are measured from the net path.</p>
<ul><li>Difference right now: <b><span data-v="ndiff"></span></b>.</li><li>It grows with every mile: 0.8 % is 49 ft per NM.</li></ul>`,
    acts: [['from:h35,0|view:side', 'From 35 ft'], ['from:turn,-20|view:side', 'Before the turn'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Net take-off flight path = gross gradient minus 0.8 % (two engines), 0.9 % (three) or 1.0 % (four). It starts 35 ft above the end of the take-off distance.',
    q: { q: 'Gross gradient 2.9 % on a twin. Which gradient is used for the obstacle check?', a: ['2.1 %', '2.9 %', '3.7 %', '1.8 %'], c: 0, why: '2.9 − 0.8 = 2.1 %.' } },
  { t: 'The area where obstacles count', s: 'A funnel that opens',
    set: { zone: true, w: 78, from: ['h35', 0], view: 'top', rate: 4 }, labels: ['Engine-out route'],
    b: `<p>Not every mountain counts, only what stands inside the coloured band. It starts <b><span data-v="w0"></span></b> to each side and opens by <b>12.5 m for every 100 m</b>. After a while it stops growing.</p>
<ul><li>Track change up to 15°: <b>300 m</b> each side.</li><li>Track change of more than 15°: <b>600 m</b> each side.</li><li>Less accurate navigation: 600 m and 900 m.</li><li>Green is clear, red is not.</li></ul>`,
    acts: [['rt:proc|from:h35,0|view:top', 'Engine-out route'], ['rt:sid|from:fail,20|view:top', 'On the SID'], ['view:over', 'Overview'], ['view:side', 'Side']],
    x: 'Semi-width = 90 m + 0.125 × D. For a wingspan under 60 m: half the span + 60 m + 0.125 × D. D is the distance from the end of the take-off distance available.',
    q: { q: 'Wingspan 36 m. How wide is the obstacle area 1,000 m after the end of the TODA, to each side?', a: ['203 m', '125 m', '215 m', '300 m'], c: 0, why: '18 m + 60 m + 0.125 × 1,000 m = 203 m.' } },
  { t: '35 feet, or 50 in the turn', s: 'The obstacle that decides',
    set: { zone: true, net: true, bank: 15, from: ['turn', 10], view: 'side', rate: 4, ch: 'prof' }, labels: ['Closest obstacle', 'Turn back'],
    b: `<p>One obstacle is always the worst. The model marks it. Here the crew turns with only 15° of bank, and the wide turn pushes the area into the mountain. Margin to the net path: <b><span data-v="minc"></span></b>.</p>
<ul><li>Needed: <b>35 ft</b> below the net path.</li><li>Needed with more than 15° of bank: <b>50 ft</b>, because a wing tip hangs down.</li><li>With 25° of bank the turn fits.</li></ul>`,
    acts: [['bank:15|from:turn,10|view:side', '15° of bank'], ['bank:25|from:turn,10|view:side', '25° of bank'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'The net path must clear all obstacles by 35 ft vertically or by the horizontal area. Where the bank exceeds 15°, the vertical margin is 50 ft.',
    q: { q: 'Why is the margin larger with more than 15° of bank?', a: ['The lower wing tip hangs below the flight path', 'The altimeter lags', 'The engines give less thrust', 'The wind is stronger'], c: 0, why: 'At 25° of bank the tip of an A321neo hangs about 25 ft below the fuselage line.' } },

  { g: 'The turn back' },
  { t: 'Speed and bank make the radius', s: 'The valley has walls',
    set: { from: ['turn', -5], view: 'top', rate: 2, ch: 'rad', zone: true }, labels: ['Turn back'],
    b: `<p>The turn must fit between the mountains. At <b><span data-v="kt"></span></b> and 25° of bank the radius is <b><span data-v="rad25"></span></b>. With 15° it would be <b><span data-v="rad15"></span></b>.</p>
<ul><li>Radius grows with the <b>square</b> of the true airspeed.</li><li>More bank makes it smaller, but costs climb.</li><li>In the chart, the pink dot must stay below the red field.</li></ul>`,
    acts: [['bank:25|from:turn,-5|view:top', '25°'], ['bank:20|from:turn,-5|view:top', '20°'], ['bank:15|from:turn,-5|view:top', '15°'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Radius = TAS² ÷ (g × tan bank). EASA guidance reduces the gradient in a turn: once the normal loss at 15°, twice at 20°, three times at 25°, and asks for V2 + 5 at 20° and V2 + 10 at 25°.',
    q: { q: 'TAS rises by 20 %, the bank stays the same. The turn radius grows by about', a: ['44 %', '20 %', '10 %', '100 %'], c: 0, why: '1.2² = 1.44.' } },
  { t: 'Do not accelerate too early', s: 'Fast is wide and low',
    set: { acc: 1500, zone: true, from: ['acc', -8], view: 'over', rate: 8, ch: 'prof', cmp: 'plan' }, labels: ['Acceleration', 'Turn back', 'This flight', 'As planned'],
    b: `<p>Normally the crew levels off at 1,500 ft, retracts the flaps and speeds up. Here that costs twice. The level part uses up valley, and the higher speed makes the turn too wide. Result: <b><span data-v="ends"></span></b>.</p>
<ul><li>The light blue aircraft waits until the turn is done.</li><li>That is why an engine-out route has its own acceleration height, written on the card.</li></ul>`,
    acts: [['acc:1500|cmp:plan|from:acc,-8|view:over', 'At 1,500 ft'], ['acc:800|cmp:plan|from:acc,-8|view:over', 'At 800 ft'], ['acc:0|cmp:none|from:turn,-8|view:over', 'After the turn'], ['view:side', 'Side']],
    x: 'Third segment: level acceleration at 400 ft or higher. The engine-out acceleration altitude depends on obstacles and on the time limit of the take-off thrust.',
    q: { q: 'What happens to an aircraft that accelerates before a turn in a narrow valley?', a: ['It is lower and turns wider', 'It is higher and turns tighter', 'It is lower but turns tighter', 'Nothing changes'], c: 0, why: 'The thrust goes into speed instead of height, and radius grows with speed squared.' } },
  { t: 'Clean up when it is safe', s: 'Level, faster, flaps in',
    set: { from: ['acc', -8], view: 'chase', rate: 2, inst: 'pfd', ch: '' }, labels: [],
    b: `<p>The turn is finished and the valley is below. Now the aircraft flies level, gains speed from <b>V2 + 10</b> to <b><span data-v="gd"></span></b> and retracts the flaps on the way. Speed now: <b><span data-v="kt"></span></b>.</p>
<ul><li>Clean, the same thrust climbs better.</li><li>After that the climb continues at the best angle, called green dot.</li></ul>`,
    acts: [['from:acc,-8|view:chase', 'Level off'], ['from:clean,-10|view:chase', 'Flaps in'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Final segment for a twin: clean, final take-off speed, maximum continuous thrust, gross gradient at least 1.2 %.',
    q: { q: 'Which minimum gross gradient applies to a twin in the final take-off segment?', a: ['1.2 %', '2.4 %', '0.8 %', '3.3 %'], c: 0, why: '2.4 % belongs to the second segment, 1.2 % to the final one.' } },
  { t: 'Ten minutes of take-off thrust', s: 'The clock runs too',
    set: { from: ['tl', -20], view: 'side', rate: 4, inst: 'ewd', ch: 'prof' }, labels: ['10 minutes'],
    b: `<p>The remaining engine may give take-off thrust only for a limited time: often 5 minutes, with approval <b>10 minutes</b> on one engine. A long valley route uses it up. Then the lever goes back to <b>maximum continuous</b>.</p>
<ul><li>Turn, acceleration and clean-up must fit into this time.</li><li>In this flight the aircraft is clean after <b><span data-v="cleanmin"></span> minutes</b>.</li></ul>`,
    acts: [['from:tl,-20|view:side', 'At 10 minutes'], ['from:clean,-20|view:side', 'Before that'], ['inst:ewd', 'Engine display'], ['view:over', 'Overview']],
    x: 'The time limit of take-off thrust sets the highest possible acceleration altitude. Limits come from the flight manual, usually 5 or 10 minutes.',
    q: { q: 'What limits the acceleration altitude upwards?', a: ['The time limit of the take-off thrust', 'The cabin altitude', 'The length of the runway', 'The transition altitude'], c: 0, why: 'Acceleration and flap retraction have to be finished before the thrust must be reduced.' } },

  { g: 'The mass that is allowed' },
  { t: 'The lowest limit counts', s: 'Runway, climb, obstacles',
    set: { from: ['go', 6], view: 'rwy', rate: 1, ch: 'lim', inst: 'none' }, labels: [],
    b: `<p>Before every take-off the mass is checked against each limit. The <b>smallest</b> wins. Today with the engine-out route: <b><span data-v="viaeo"></span></b>.</p>
<ul><li>Runway: stop or go within 2,000 m: <span data-v="lfield"></span>.</li><li>Climb: 2.4 % in the second segment: <span data-v="lclimb"></span>.</li><li>Obstacles on the SID: <span data-v="lsid"></span>.</li><li>Obstacles on the engine-out route: <span data-v="leo"></span>.</li></ul>`,
    acts: [['from:go,6|view:rwy', 'Take-off'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Regulated take-off mass (RTOM) = the lowest of field length, climb, obstacle, tyre speed and brake energy limit, and never above the structural limit.',
    q: { q: 'Limits: runway 79 t, climb 91 t, obstacles 74 t, structure 89 t. What is the highest take-off mass?', a: ['74 t', '79 t', '91 t', '83 t'], c: 0, why: 'All limits must be met, so the lowest one decides.' } },
  { t: 'A route is worth tonnes', s: 'Why airlines take the trouble',
    set: { w: 62, rt: 'sid', net: true, zone: true, from: ['fail', 40], view: 'side', rate: 8, ch: 'lim' }, labels: ['Closest obstacle', 'SID'],
    b: `<p>There is another way to be safe on the SID: be light. At <b>62 t</b> even one engine clears the saddle. But the engine-out route allows <b><span data-v="gain"></span> more</b>. That is about <b><span data-v="pax"></span> passengers</b> with bags.</p>
<ul><li>On the SID: <span data-v="viasid"></span>.</li><li>With the engine-out route: <span data-v="viaeo"></span>.</li></ul>`,
    acts: [['w:62|rt:sid|from:fail,40|view:side', '62 t on the SID'], ['w:78|rt:sid|from:hit,-55|view:side', '78 t on the SID'], ['w:78|rt:proc|from:fail,40|view:over', '78 t, engine-out route'], ['view:over', 'Overview']],
    x: 'Without a separate engine-out route the obstacles under the SID limit the take-off mass.',
    q: { q: 'The SID limits the mass by obstacles. What does a special engine-out route change?', a: ['The obstacle limit, so more mass may be allowed', 'The climb limit of 2.4 %', 'The brake energy limit', 'The structural limit'], c: 0, why: 'A route over lower ground moves only the obstacle limit.' } },
  { t: 'Hot day', s: 'Thin air costs tonnes',
    set: { oat: 35, w: 82, net: true, zone: true, from: ['fail', 10], view: 'over', rate: 8, ch: 'lim', cmp: 'cool' }, labels: ['This flight', '0 °C', 'Closest obstacle'],
    b: `<p><b>35 °C</b> and 82 t. The engines give less thrust in hot air, and the same indicated speed is a higher true speed. The limit with the engine-out route falls to <b><span data-v="viaeo"></span></b>. This flight: <b><span data-v="ends"></span></b>.</p>
<ul><li>The light blue aircraft takes off at 0 °C and stays higher.</li><li>A fixed route does not help if the mass is wrong for the day.</li></ul>`,
    acts: [['oat:35|cmp:cool|from:fail,10|view:over', '35 °C'], ['oat:0|cmp:none|from:fail,10|view:over', '0 °C'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'High temperature and high elevation reduce the field, climb and obstacle limits. Below the flat rating temperature the thrust stays constant.',
    q: { q: 'Temperature rises above the flat rating limit. The obstacle-limited mass', a: ['decreases', 'increases', 'stays the same', 'depends only on the runway'], c: 0, why: 'Less thrust means a flatter climb, so the aircraft has to be lighter.' } },
  { t: 'Wind: half and one and a half', s: 'The rule does not trust it',
    set: { wind: -10, net: true, from: ['fail', 0], view: 'side', rate: 4, ch: 'lim', cmp: 'plan' }, labels: ['This flight', 'As planned'],
    b: `<p>A tailwind of 10 kt. The aircraft rolls longer, passes the runway end lower and climbs at a flatter angle over the ground. The light blue one has no wind. Net path clears: <b><span data-v="minc"></span></b>.</p>
<ul><li>For planning only <b>50 %</b> of the headwind counts.</li><li>A tailwind counts with <b>150 %</b>.</li><li>Allowed today: <b><span data-v="viaeo"></span></b>.</li></ul>`,
    acts: [['wind:-10|cmp:plan|from:fail,0|view:side', '10 kt tailwind'], ['wind:20|cmp:plan|from:fail,0|view:side', '20 kt headwind'], ['view:over', 'Overview'], ['view:rwy', 'From the runway']],
    x: 'Not more than 50 % of the reported headwind and not less than 150 % of the reported tailwind may be used.',
    q: { q: 'Reported headwind 24 kt. How much may be used in the take-off calculation?', a: ['12 kt', '24 kt', '36 kt', '0 kt'], c: 0, why: 'Half of the headwind component.' } },

  { g: 'On the day' },
  { t: 'Brief it before the take-off', s: 'Decide while it is quiet',
    set: { from: ['go', 0], view: 'pilot', rate: 1, inst: 'nd', ch: '' }, labels: [],
    b: `<p>Still on the ground there is time to think. The crew agrees on the case that hopefully never comes:</p>
<ul><li>Which route, and up to which <b>deviation point</b>?</li><li>First turn: where, which way, what bank?</li><li>Which height for the acceleration?</li><li>Where does the route end, and where will we land?</li></ul>
<p>Look at the navigation display: the SID is green, the engine-out route is dashed yellow.</p>`,
    acts: [['from:go,0|view:pilot', 'Line up'], ['view:chase', 'Outside'], ['view:over', 'Overview']],
    x: 'The departure briefing covers the engine failure after V1, including the route, the acceleration altitude and the landing plan.',
    q: { q: 'When does the crew choose between SID and engine-out route?', a: ['Before take-off, as part of the briefing', 'After reaching the acceleration altitude', 'When air traffic control asks', 'After the engine checklist'], c: 0, why: 'In the first minute after a failure there is no time to compare routes.' } },
  { t: 'When it happens', s: 'Fly, steer, then talk',
    set: { from: ['fail', -4], view: 'pilot', rate: 1, inst: 'nd', ch: '' }, labels: [],
    b: `<p>Engine 1 stops at V1. The order never changes: hold the <b>direction</b>, rotate, fly <b>V2</b>, gear up. Then select the route. On the display the engine-out route turns green.</p>
<ul><li>Many flight computers propose the route by themselves <b>before</b> the deviation point. After it they do not.</li><li>Someone has to check that the proposal is the right one.</li><li>Air traffic control expects you on the SID. Tell them as soon as the hands are free.</li></ul>`,
    acts: [['from:fail,-4|view:pilot', 'Failure again'], ['view:chase', 'Behind'], ['inst:ewd', 'Engine display'], ['inst:pfd', 'PFD'], ['inst:nd', 'Navigation display']],
    x: 'Aviate, navigate, communicate. Air traffic control does not know the engine-out route of the operator, so it must be told.',
    q: { q: 'An engine fails and the crew leaves the SID for the engine-out route. What about air traffic control?', a: ['Tell them as soon as the workload allows', 'Ask for a clearance before the turn', 'Nothing, they know the route', 'Wait for the acceleration altitude'], c: 0, why: 'The turn cannot wait for a clearance. But the controller must know, because other traffic is around.' } },
  { t: 'Weather and guidance', s: 'Can you see the valley?',
    set: { from: ['dev', 30], view: 'pilot', rate: 2, inst: 'nd', taws: true, ch: '' }, labels: [],
    b: `<p>The narrow band of 300 or 600 m is only allowed if the aircraft really stays inside it. Either the <b>navigation</b> is accurate enough, or the crew sees good <b>landmarks</b>.</p>
<ul><li>Visual route: the landmarks must be visible at all times. The operator sets a minimum cloud base and visibility.</li><li>On this display red is above the aircraft, yellow is just below it.</li><li>Otherwise the band doubles to 600 m or widens to 900 m, and more mountain counts.</li></ul>`,
    acts: [['view:pilot', 'Pilot'], ['view:over', 'Coloured terrain'], ['view:chase', 'Behind'], ['zone:1|view:top', 'The band']],
    x: 'Narrow obstacle areas (300 m / 600 m) need the required navigational accuracy or visual course guidance. Otherwise use 600 m / 900 m.',
    q: { q: 'Track change over 15°, and the crew cannot maintain the required navigational accuracy. Obstacles count up to', a: ['900 m to each side', '600 m to each side', '300 m to each side', '1,852 m to each side'], c: 0, why: '600 m needs the accuracy. Without it the limit is 900 m.' } },
  { t: 'Where the route ends', s: 'High enough, and then?',
    set: { from: ['tl', 0], view: 'over', rate: 4, ch: 'prof' }, labels: ['Innsbruck', 'Engine-out route'],
    b: `<p>The route ends overhead, <b><span data-v="overft"></span></b> above the airport and on one engine. A safe end is part of the plan: high enough for the <b>en-route</b> rules, or a landing.</p>
<ul><li>Return to Innsbruck, if weather and mass allow it.</li><li>Otherwise the <b>take-off alternate</b>. A twin must reach it within <b>one hour</b> on one engine.</li><li>If you cannot land back in this weather, you need that alternate before you start.</li></ul>`,
    acts: [['from:tl,0|view:over', 'The way home'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'Take-off alternate for a two-engine aircraft: within one hour at the one-engine cruising speed, still air. The engine-out route has to connect to the en-route phase or to a landing.',
    q: { q: 'When does a twin need a take-off alternate?', a: ['If it could not land at the departure airport because of weather or performance', 'Always', 'Only for flights over 3 hours', 'Only at night'], c: 0, why: 'If the way back is closed, another airport within one hour on one engine must be open.' } },
  { t: 'Everything together', s: 'Every failure has an answer',
    set: { fail: 0, dev: true, zone: true, net: true, wideFit: true, from: ['fail', -4], view: 'over', rate: 16, ch: 'prof' }, labels: ['Deviation point', 'Engine fails', 'Closest obstacle'],
    b: `<p>Move the engine failure along the departure and check the result: <b><span data-v="ends"></span></b>.</p>
<ul><li>Low mountain, light aircraft: the SID is enough.</li><li>High mountain: a route of its own, with a deviation point.</li><li>No route clears it: take off lighter, or later when it is cool.</li></ul>
<p>Then try it yourself in the tab <b>Fly</b>. You do not know where the engine fails.</p>`,
    acts: [['fail:0|from:fail,-4|view:over', 'At V1'], ['fail:4|from:fail,-4|view:over', '2.2 NM'], ['fail:5.2|from:fail,-4|view:over', 'Just after the point'], ['fail:9|from:fail,-4|view:over', '4.9 NM']],
    x: 'The operator must show obstacle clearance for an engine failure at any point of the take-off flight path, not only at V1.',
    q: { q: 'For which place of the engine failure must a safe route exist?', a: ['For every point of the departure', 'Only for V1', 'Only for the runway end', 'Only below 400 ft'], c: 0, why: 'V1 is often the worst case for height, but a failure in a turn or after the deviation point needs an answer too.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'engine-out-departure', open: setupLesson, act, isActive: lesActive, after: (k, st) => { lesAfter(); if (st === 'Watch' && k >= 0 && lessonItems[k].set.ch && document.body.classList.contains('ar-fk-nov')) { const b = $('[data-fk=vals]'); if (b) b.click(); } } }); }
function lesVal(k) {
  const a = S.ac, o = FL.o, P = FL.P, C = FL.C, ft = v => R100(v) + ' ft', kt = v => Math.round(v) + ' kt', t = v => Math.round(v) + ' t', pc = e => (100 * grad(o.w, v2(o.w) + 10, 3000, o.oat, 2, 0, e, 0)).toFixed(1) + ' %', L = () => limits(o);
  switch (k) {
    case 'sadft': { const F = P.sad === undefined ? planOf('sid') : FL, r = at(F, F.P.sad); return ft(r.ft - groundFt(r.x, r.z)); } case 'g2': return pc(2); case 'g1': return pc(1); case 'ends': return endTxt(FL); case 'hitnm': return P.hit === undefined ? 'no contact' : (at(FL, P.hit).D / NMK).toFixed(1) + ' NM';
    case 'overft': { const F = P.over === undefined ? planOf('eo') : FL; return ft(at(F, F.P.over).ft - ELEV); } case 'failft': return P.fail === undefined ? '' : ft(at(FL, P.fail).ft - ELEV); case 'minc': return !C.at ? 'no limit' : C.at.c + C.at.req < 0 ? R10(-C.at.c - C.at.req) + ' ft missing' : R10(C.at.c + C.at.req) + ' ft';
    case 'agl': return R10(Math.max(0, a.ft - a.fl)) + ' ft'; case 'bank': return Math.round(Math.abs(a.bank)) + '°'; case 'ndiff': { const n = netNow(); return n ? R10(Math.max(0, n.gross - n.net)) + ' ft' : '0 ft'; } case 'w0': return Math.round(half(0, false) * 1000) + ' m'; case 'kt': return kt(a.kt); case 'gd': return kt(vgd(o.w));
    case 'rad25': return turnR(P.turn === undefined ? a.kt : at(FL, P.turn).kt, 5300, o.oat, 25).toFixed(1) + ' km'; case 'rad15': return turnR(P.turn === undefined ? a.kt : at(FL, P.turn).kt, 5300, o.oat, 15).toFixed(1) + ' km'; case 'cleanmin': return P.clean === undefined ? 'some' : (P.clean / 60).toFixed(1);
    case 'viaeo': return t(L().viaEo); case 'viasid': return t(L().viaSid); case 'lfield': return t(L().field); case 'lclimb': return t(L().climb); case 'lsid': return t(L().sid); case 'leo': return t(L().eo); case 'gain': return t(Math.round(L().viaEo) - Math.round(L().viaSid)); case 'pax': return String((Math.round(L().viaEo) - Math.round(L().viaSid)) * 10);
  }
  return '';
}
function lesAfter() { if (!FL || !S.ac) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); flyOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  startAt(...(s.from || ['fail', 0])); go(s.view || 'over'); syncUi();
}
// Startpunkt: Marke plus Sekunden. Marken stehen in FL.P
function startAt(ph, dt) { S.from = [ph, dt || 0]; callT = 0; S.hold = 0; flight(); const p = FL.P[ph] === undefined ? FL.P.fail || FL.P.lift || 0 : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t; acUpdate(); }
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view und from haben eigene Regeln
const NUM = { w: 1, oat: 1, wind: 1, fail: 1, bank: 1, acc: 1, rate: 1 }, BOOL = { zone: 1, net: 1, taws: 1, lines: 1, dev: 1 }, valOf = (k, v) => (NUM[k] ? +v : BOOL[k] ? v === '1' : v), REFLY = ['w', 'oat', 'wind', 'fail', 'rt', 'bank', 'acc', 'cmp'];
function act(code) {
  let re = false, vw = null, fr = null;
  for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; } else { S[k] = code === c && BOOL[k] ? !S[k] : valOf(k, v); if (REFLY.includes(k)) re = true; } }
  if (fr) { startAt(...fr); if (!vw) vw = S.view; if (LES && LES.current >= 0) S.rate = lessonItems[LES.current].set.rate || 1; } else if (re) startAt(...S.from); if (vw === 'over' && S.rate < 4) S.rate = 4; if (vw || re) go(vw || S.view); S.play = true; syncUi();
}
function lesActive(code) { const L = code.split('|'); return L.every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'from') { const [p, d] = v.split(','); return L.length === 2 && L.some(q => q.startsWith('view:')) ? S.from[0] === p && S.from[1] === +d : true; } return S[k] === valOf(k, v); }); }
