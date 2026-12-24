// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'The runway behind you' },
  { t: 'What you give away', s: '700 m stay behind the tail', set: { view: 'over', cmp: 'A' }, labels: ['Behind you', 'Ground roll', 'Left', 'From A', 'From B'],
    b: `<p>The white A321neo starts from intersection <b>B</b>, the blue see-through one from <b>A</b>, the full length. Both weigh 78 t and both have the right numbers.</p><p>The grey band beside the runway is the part behind the white aircraft. Those <b>700 m</b> can no longer help, neither to fly nor to stop.</p>
<p>The old saying is: the runway behind you is useless. It is allowed all the same, as long as the rest is enough.</p>`,
    acts: [['pos:A', 'Full length'], ['pos:B', 'From B'], ['pos:C|m:74000', 'From C at 74 t'], ['view:side', 'From the side']],
    x: 'An <b>intersection take-off</b> starts from a taxiway entry that is not the beginning of the runway. Only the distance from there on counts.',
    q: { q: 'What does an intersection take-off change?', a: ['The distance available, because the runway behind the aircraft no longer counts', 'Only the taxi time, the distance available stays the same', 'The length of the runway for landing aircraft', 'Nothing, as long as the runway is dry'], c: 0, why: 'All take-off distances are counted from the intersection. They get shorter by the part behind you.' } },
  { t: 'Four distances from here', s: 'Declared for each intersection', set: { view: 'sign', cmp: 'off' }, labels: ['Take-off run available'],
    b: `<p>The aircraft holds short at B. From here on, this much is left: <b>TORA 2,100 m</b>, <b>ASDA 2,100 m</b> and <b>TODA 2,300 m</b> with the clearway of 200 m.</p><p>You do not measure this yourself. The AIP publishes <b>declared distances for the intersection</b>, in the aerodrome part under AD 2.13.</p>
<p>No declared distances for an intersection means no calculation, and so no take-off from there.</p>`,
    acts: [['pos:A', 'Hold at A'], ['pos:B', 'Hold at B'], ['pos:C|m:74000', 'Hold at C'], ['view:side', 'Take off']],
    x: 'TORA, TODA and ASDA all get shorter by the same amount. The clearway counts for the <b>TODA</b> only, at most <b>half the TORA</b>.',
    q: { q: 'Full length: TORA 2,800 m, TODA 3,000 m. What is the TODA from an intersection 700 m further on?', a: ['2,300 m', '2,100 m', '3,000 m', '2,650 m'], c: 0, why: '3,000 m minus 700 m. The clearway is still there at the far end.' } },
  { t: 'The yellow sign', s: 'Metres left and an arrow', set: { view: 'sign', cmp: 'off', q: { pos: 'C', m: 74000 } }, labels: ['Take-off run available'],
    b: `<p>Beside the entry stands a yellow sign with black writing. It shows the <b>take-off run available</b> in metres and an arrow in the take-off direction. Here it reads 1650 m.</p><p>The black sign with the yellow letter tells you <b>where you are</b>.</p>
<p>Read both before you enter. They are the last check outside the cockpit.</p>`,
    acts: [['pos:A', 'Sign at A'], ['pos:B', 'Sign at B'], ['pos:C', 'Sign at C'], ['view:chase', 'Take off']],
    x: 'An <b>intersection take-off sign</b> gives the remaining TORA plus an arrow. Compare it with the TORA in your calculation.',
    q: { q: 'What does the number on an intersection take-off sign mean?', a: ['The remaining take-off run available from that entry, in metres', 'The distance to the next exit, in feet', 'The length of the whole runway, in metres', 'The landing distance available, in metres'], c: 0, why: 'It is the TORA from this point in the direction of the arrow.' } },
  { g: 'Lining up costs runway' },
  { t: 'Turning onto the runway', s: '12.6 m are gone', set: { mode: 'line', view: 'top' }, labels: ['Distances start here', 'TORA, TODA', 'ASDA'],
    b: `<p>The red line is where the declared distances start in this model: the edge of the taxiway behind the aircraft. The A321neo turns as tightly as it can.</p><p>When it is lined up, the main wheels stand <b>12.6 m</b> down the runway. Nobody can take off from the red line itself.</p>
<p>This loss is the <b>line-up allowance</b>. It is taken off the declared distances before the calculation.</p>`,
    acts: [['t:0', 'Turn again'], ['view:near', 'Low, from behind'], ['view:top', 'From above'], ['view:cockpit', 'From the cockpit']],
    x: '<b>CAT.POL.A.205</b>: the operator must take account of the <b>loss of runway length due to alignment</b> of the aeroplane before take-off.',
    q: { q: 'Do declared distances already include the loss from lining up?', a: ['No, the operator has to subtract it', 'Yes, always for a 90° turn', 'Yes, but only on wet runways', 'Only for turboprops'], c: 0, why: 'Declared distances do not account for the line-up. The rule asks the operator to do it.' } },
  { t: 'Main wheels, nose wheels', s: 'Two different corrections', set: { mode: 'line', view: 'top', at: 'end' }, labels: ['TORA, TODA', 'ASDA'],
    b: `<p>Two lengths lie beside the aircraft. The amber one ends at the <b>main wheels</b>, the blue one at the <b>nose wheels</b>.</p><p>Flying: the main wheels leave the ground last, so TORA and TODA lose 12.6 m. Stopping: the nose wheels must stay on the runway, so ASDA loses <b>29.5 m</b>.</p>
<p>The difference is the wheelbase, 16.9 m on the A321neo.</p>`,
    acts: [['t:0', 'Turn again'], ['t:60', 'Lined up'], ['view:near', 'Low, from behind']],
    x: 'Correction for <b>TORA and TODA</b>: to the main gear. Correction for <b>ASDA</b>: to the nose gear, so it is larger by the <b>wheelbase</b>.',
    q: { q: 'Which distance gets the larger line-up correction?', a: ['ASDA, by the length of the wheelbase', 'TODA, because of the clearway', 'TORA, because the main wheels are heavy', 'All three get the same'], c: 0, why: 'For the stop the whole aircraft has to stay on the runway, so the nose wheels count.' } },
  { t: 'Following the yellow line', s: 'Smooth, but 70 m longer', set: { mode: 'line', view: 'top', lu: { man: 'line', cmp: true } }, labels: ['TORA, TODA', 'Tight turn'],
    b: `<p>The yellow line leads onto the runway in a wide curve. With the nose wheels on it, the main wheels cut the corner and the aircraft is straight only after about <b>80 m</b>.</p><p>The blue aircraft shows the tight turn from the manufacturer’s table. The calculation counts on that one.</p>
<p>When the numbers are close to the limit, that is 70 m you have not calculated.</p>`,
    acts: [['lm:line', 'Yellow line'], ['lm:tight', 'Tight turn'], ['view:near', 'Low, from behind'], ['view:cockpit', 'From the cockpit']],
    x: 'The allowance is valid only for the <b>manoeuvre it was made for</b>. If you line up differently, you use more runway than calculated.',
    q: { q: 'The calculation assumes the tight 90° entry. You follow the lead-on line instead. What happens?', a: ['You start further down the runway than calculated', 'You start further back than calculated', 'Nothing, both end at the same point', 'Only the TODA changes'], c: 0, why: 'The aircraft needs more length to get straight, and that length is missing for the take-off.' } },
  { t: 'Steering angle', s: 'More angle, less loss', set: { mode: 'line', view: 'near', lu: { st: 45, cmp: true } }, labels: ['TORA, TODA'],
    b: `<p>Here the nose wheels turn only 45° instead of 73°. The circle is wider and the main wheels end up at <b>24 m</b> instead of 12.6 m.</p><p>The pivot point lies on the line through the main wheels. The sharper the nose wheels turn, the closer it moves to the aircraft.</p>
<p>A tight turn loads the tyres and needs dry, clean ground. On a slippery surface the nose wheels slide straight on.</p>`,
    acts: [['st:45', '45°'], ['st:60', '60°'], ['st:73.1', '73°'], ['view:top', 'From above']],
    x: 'Loss for a 90° entry: distance of the outer wheels from the edge, plus half the track, plus <b>wheelbase ÷ tan (steering angle)</b>.',
    q: { q: 'What makes the line-up loss smaller?', a: ['A larger nose wheel steering angle', 'A longer wheelbase', 'A wider main gear', 'A higher take-off mass'], c: 0, why: 'With more steering angle the turn radius of the main wheels shrinks, and so does the loss.' } },
  { t: 'Turning round on the runway', s: 'Backtrack and 180°', set: { mode: 'line', view: 'top', q: { pos: 'A' }, lu: { man: 'back' } }, labels: ['TORA, TODA', 'ASDA'],
    b: `<p>Without a taxiway at the beginning, the aircraft taxies back on the runway and turns round at the end. This is the <b>180° turnaround</b>.</p><p>The nose wheels now swing round close to the runway edge, 3 m away. Lined up, the A321neo has used <b>21.0 m</b> for flying and <b>37.9 m</b> for stopping.</p>
<p>Both are more than for the 90° entry, because the nose needs room to swing.</p>`,
    acts: [['lm:back', '180° turn'], ['lm:tight', '90° entry'], ['view:near', 'Low, from behind']],
    x: 'Two entries usually need a correction: the <b>90° taxiway entry</b> and the <b>180° turnaround</b> on the runway.',
    q: { q: 'For the same aircraft, which entry costs more runway?', a: ['The 180° turnaround', 'The 90° entry with full steering', 'Both cost the same', 'Neither, if there is a turn pad'], c: 0, why: 'A321: 21.0 m against 12.6 m for the TODA in the Airbus table.' } },
  { t: 'Bigger aircraft', s: 'A350-900: 24 m and 53 m', set: { mode: 'line', view: 'top', lu: { ac: 'a350', st: 64.2, X: 4 } }, labels: ['TORA, TODA', 'ASDA'],
    b: `<p>The A350-900 has a wheelbase of almost 29 m. On this 45 m wide runway it cannot use its full steering angle: the nose wheels would get too close to the far edge.</p><p>It loses <b>24.3 m</b> for flying and <b>52.9 m</b> for stopping, about twice as much as the A321neo.</p>
<p>The manufacturer gives a table for each type. A few rows are in the Line-up tab.</p>`,
    acts: [['ac:a350', 'A350-900'], ['ac:a321', 'A321neo'], ['ac:a350|st:72', 'Too sharp: 72°'], ['view:near', 'Low, from behind']],
    x: 'The correction depends on the <b>type</b> (wheelbase, track, steering angle) and on the <b>runway width</b>, not on the mass.',
    q: { q: 'Why does the A350 not use its full steering angle on a 45 m wide runway?', a: ['Its nose wheels would come too close to the runway edge', 'Its main wheels would leave the taxiway', 'Its engines would touch the ground', 'The tower does not allow it'], c: 0, why: 'The nose wheels swing far out in front of the pivot point. They have to keep a safe distance from the edge.' } },
  { t: 'Small, but not nothing', s: 'Half a tonne, or your margin', set: { view: 'over', cmp: 'off', ev: 'go', q: { pos: 'C', m: 76000, man: 'line' }, al: false, at: 'fail' }, labels: ['Left', 'One engine', '35 ft'],
    b: `<p>From C, 76 t. The crew forgot the allowance and then followed the wide yellow line. An engine fails just before V<sub>1</sub>.</p><p>The aircraft crosses the runway end at about <b>2 ft</b>. With the allowance, 76 t would not have been allowed at all: the limit from C is 75.7 t.</p>
<p>On a long runway nobody notices the missing metres. On a short one they are the margin.</p>`,
    acts: [['al:0|man:line', 'As described'], ['al:0|man:tight', 'With a tight turn'], ['al:1|man:tight|m:74000', 'Allowed: 74 t'], ['view:end', 'From the runway end']],
    x: 'For this A321neo at C the allowance costs about <b>0.5 t</b> of take-off mass. It matters only when the <b>runway</b> is the limit.',
    q: { q: 'When does the line-up allowance reduce the highest take-off mass?', a: ['When the runway length is the limit', 'When the climb gradient is the limit', 'When the maximum structural mass is the limit', 'Always by the same amount'], c: 0, why: 'If climb or structure limits first, some metres of runway change nothing.' } },
  { g: 'New point, new numbers' },
  { t: 'Less runway, more thrust', s: 'Flex 47 becomes flex 40', set: { view: 'cockpit', ck: 'mcdu', cmp: 'off' },
    b: `<p>The take-off page for B: flex <b>40 °C</b>. From A the same aircraft could use flex <b>47 °C</b>. With less runway the engines have to give more.</p><p>V<sub>1</sub> changes too, here only by a knot. V<sub>R</sub> and V<sub>2</sub> stay, because mass and flaps are the same.</p>
<p>So a new intersection means a <b>complete new calculation</b>, not only one new line.</p>`,
    acts: [['pos:A|ck:mcdu', 'Numbers for A'], ['pos:B|ck:mcdu', 'Numbers for B'], ['view:cockpit', 'Seat view'], ['view:side', 'Watch the take-off']],
    x: 'Shorter distance: <b>less flex</b> (more thrust), another <b>V<sub>1</sub></b>, perhaps other flaps. Reduced thrust calculated for the full length is too little at the intersection.',
    q: { q: 'Compared with the full length, the flex temperature for an intersection is usually …', a: ['lower, so the thrust is higher', 'higher, so the thrust is lower', 'the same, only V2 changes', 'not allowed at all'], c: 0, why: 'A lower assumed temperature means less reduction. The shorter runway needs more thrust.' } },
  { t: 'V1 gets squeezed', s: 'Stop or go, both must fit', set: { view: 'over', cmp: 'off', ev: 'stop' }, labels: ['Stopping', 'V1', 'Left'],
    b: `<p>From A, V<sub>1</sub> may lie anywhere between about 121 and 145 kt. From B at 78 t with flex 40 only <b>135 kt</b> is left: faster is too fast to stop, slower is too slow to fly on.</p><p>The aircraft stops here from exactly that speed.</p>
<p>The bars in the Take-off tab show this window for all three points.</p>`,
    acts: [['pos:B|ev:stop', 'Stop from B'], ['pos:B|ev:go', 'Go from B'], ['pos:A|ev:stop', 'Stop from A'], ['tab:run', 'Show the window']],
    x: 'ASDA sets the <b>highest</b> V<sub>1</sub>, TODA and TORA set the <b>lowest</b>. A shorter runway pushes them together. When they cross, the mass is too high.',
    q: { q: 'What happens to the range of possible V1 speeds on a shorter runway?', a: ['It gets smaller', 'It gets larger', 'It moves above VR', 'It does not depend on the runway'], c: 0, why: 'Less ASDA lowers the upper limit, less TODA raises the lower one.' } },
  { t: 'Too heavy for C', s: 'The mass limit drops', set: { view: 'over', cmp: 'off', ev: 'stop', q: { pos: 'C' } }, labels: ['Past the end', 'Stopping'],
    b: `<p>From C this aircraft may weigh at most <b>75.7 t</b>. It weighs 78 t. Even with full thrust no V<sub>1</sub> fits, and the stop ends behind the runway.</p><p>From B the limit is 86.4 t, from A the full 89 t.</p>
<p>The answer to an offer for C can then only be no.</p>`,
    acts: [['m:78000|pos:C', '78 t from C'], ['m:74000|pos:C', '74 t from C'], ['m:78000|pos:B', '78 t from B'], ['tab:run', 'Compare all three']],
    x: 'The <b>performance-limited take-off mass</b> belongs to the intersection, the wind, the temperature and the runway condition. Compare it with the actual mass each time.',
    q: { q: 'The take-off mass is above the limit for the offered intersection. What do you do?', a: ['Decline and use a longer distance', 'Accept and use full thrust', 'Accept and lower V1 by 10 kt', 'Accept if the runway is dry'], c: 0, why: 'The limit already contains full thrust and the best V1. Only more runway or less mass helps.' } },
  { t: 'Wet runway', s: 'The short runway suffers more', set: { view: 'side', cmp: 'off', ev: 'stop', at: 'v1', q: { pos: 'B', sfc: 'wet' } }, labels: ['Stopping', 'Stopped'],
    b: `<p>Water on the runway makes the stop longer. From A the limit stays at 89 t, because the structure limits first. From B it drops from 86.4 to <b>81.5 t</b>, from C from 75.7 to <b>71.5 t</b>.</p><p>V<sub>1</sub> for B is now 127 instead of 135 kt, and the flex falls from 40 to 31 °C.</p>
<p>If the rain comes after your calculation, the old numbers are worth nothing.</p>`,
    acts: [['pos:B|sfc:wet', 'Wet, from B'], ['pos:B|sfc:dry', 'Dry, from B'], ['pos:A|sfc:wet', 'Wet, from A'], ['tab:run', 'Compare all three']],
    x: 'On a <b>wet</b> runway V<sub>1</sub> is lower. The mass allowed on a wet runway may never be <b>higher</b> than on a dry one.',
    q: { q: 'It starts to rain after you calculated the intersection for a dry runway. What now?', a: ['Calculate again for the wet runway before take-off', 'Keep the numbers, the engines have not changed', 'Add 10 kt to V1', 'Take off within 5 minutes'], c: 0, why: 'The stop is longer. V1, thrust and perhaps the mass limit change.' } },
  { t: 'Is it worth it?', s: 'Two minutes and some fuel', set: { view: 'over', cmp: 'A', at: 'v0' }, labels: ['From A', 'From B', 'Behind you'],
    b: `<p>From C you save 1,150 m of taxiing: nearly two minutes at 20 kt and about 20 kg of fuel. The tower can fill gaps and the queue gets shorter.</p><p>The price is higher thrust: from A the engines may run with 18 % less thrust, from B with 12 % less, from C at 74 t with full thrust. That wears them more.</p>
<p>And there is less runway if something goes wrong.</p>`,
    acts: [['pos:B|m:78000', 'From B'], ['pos:C|m:74000', 'From C at 74 t'], ['tab:run', 'Compare all three']],
    x: 'For: <b>taxi time, fuel, runway capacity</b>. Against: <b>less margin</b>, higher thrust, new calculation, risk of mixing up entries.',
    q: { q: 'What is a disadvantage of an intersection take-off?', a: ['Less margin and usually more thrust', 'More taxi fuel', 'A lower climb speed limit', 'A longer queue on the taxiway'], c: 0, why: 'You trade distance for time. The calculation must show that the rest is still enough.' } },
  { g: 'When the numbers do not fit' },
  { t: 'Looks normal', s: 'Numbers for A, take-off from B', set: { view: 'over', cmp: 'right', num: 'A' }, labels: ['Left', 'Lift-off', 'Right numbers'],
    b: `<p>The numbers in the computer are for A, but the aircraft starts from <b>B</b>. The thrust is too low by 7 °C of flex.</p><p>With both engines running nothing seems wrong. It lifts off about 120 m later than the blue one and crosses the end at <b>138 ft</b> instead of 225 ft.</p>
<p>That is why this mistake is often found only later, in the recorded flight data.</p>`,
    acts: [['num:A', 'Numbers for A'], ['num:own', 'Right numbers'], ['view:end', 'From the runway end']],
    x: 'A normal take-off is <b>no proof</b> of right numbers. The rules keep a reserve for the engine failure, and exactly this reserve is gone.',
    q: { q: 'Why is a take-off with full-length numbers from an intersection often not noticed?', a: ['With all engines running it still works', 'The warning system corrects the thrust', 'V1 is always the same', 'The tower changes the numbers'], c: 0, why: 'The missing reserve shows only when an engine fails or the take-off is rejected.' } },
  { t: 'Until something fails', s: 'Same mistake, one engine out', set: { view: 'end', cmp: 'off', num: 'A', ev: 'go', at: 'fail', q: { sfc: 'wet' } }, labels: ['One engine', 'Past the end'],
    b: `<p>The same mistake on a wet runway, and now an engine fails just before V<sub>1</sub>. The crew does the right thing for its numbers and continues.</p><p>The aircraft is still on the ground when the runway ends, at <b>147 kt</b>.</p>
<p>On a dry runway it would cross the end at about 10 ft.</p>`,
    acts: [['num:A|sfc:wet|ev:go', 'Wet, continue'], ['num:A|sfc:dry|ev:go', 'Dry, continue'], ['num:own|sfc:wet|ev:go', 'Wet, right numbers'], ['view:over', 'Overview']],
    x: 'V<sub>1</sub> promises that <b>stop and go</b> both work, but only for the distance it was calculated for.',
    q: { q: 'What does V1 from the full-length calculation guarantee at an intersection?', a: ['Nothing, it belongs to another distance', 'A safe stop, but not a safe take-off', 'A safe take-off, but not a safe stop', 'Both, with a small loss'], c: 0, why: 'V1 is balanced for one distance. With less runway the stop, the take-off or both can fail.' } },
  { t: '4 ft over the end', s: 'Numbers for A, take-off from C', set: { view: 'end', cmp: 'off', num: 'A', q: { pos: 'C' }, at: 'vr', back: 7 }, labels: ['Lift-off'],
    b: `<p>Same numbers, but from <b>C</b>, 1,150 m further on. No engine fails. The aircraft lifts off 66 m before the end and crosses it at <b>4 ft</b>.</p><p>If the crew notices early enough and sets full thrust (TOGA), it still gains some height.</p>
<p>In Lisbon in 2019 an A320 became airborne with 110 m left after such a mix-up.</p>`,
    acts: [['toga:0', 'Flex from A'], ['toga:late', 'TOGA when noticed'], ['toga:0|ev:go', 'With engine failure'], ['view:over', 'Overview']],
    x: 'The end of the runway comes too fast: set <b>TOGA</b>. Below V<sub>1</sub> a stop may be possible, but this V<sub>1</sub> is not right either.',
    q: { q: 'During the take-off roll you notice that the runway end comes much too early. What helps most to get airborne?', a: ['Full take-off thrust (TOGA)', 'Retract the flaps', 'Rotate 20 kt early', 'Reduce the thrust to flex'], c: 0, why: 'More thrust shortens the rest of the roll. Rotating far too early risks a tail strike.' } },
  { t: 'The empty field', s: 'Luton, June 2025', set: { view: 'cockpit', ck: 'mcdu', cmp: 'off', num: 'A' },
    b: `<p>Look at <b>TO SHIFT</b> on the take-off page: empty. That means full length. The aircraft stands at B, so 700 M should be there.</p><p>At Luton an A320 crew had numbers for 1,982 m and took off from an entry with 1,771 m. They answered yes to the offer of that entry out of habit. The empty field did not make anyone check.</p>
<p>The aircraft lifted off about 310 m before the end.</p>`,
    acts: [['num:A|ck:mcdu', 'As in the FMS'], ['num:own|ck:mcdu', 'Corrected'], ['view:cockpit', 'Seat view'], ['num:A|view:side', 'Watch the take-off']],
    x: 'On Airbus aircraft <b>TO SHIFT</b> tells the flight management system how far from the runway threshold the take-off starts. It does <b>not</b> check your speeds.',
    q: { q: 'You accept another intersection. What must follow before take-off?', a: ['New performance data, entered and cross-checked by both pilots', 'Only a new entry in the shift field', 'Only a new taxi clearance', 'A faster line-up'], c: 0, why: 'V-speeds, flex and flaps belong to the point. The shift field alone changes none of them.' } },
  { t: 'Which entry is this?', s: 'Three checks before you go', set: { view: 'sign', cmp: 'off', num: 'A' }, labels: ['Take-off run available'],
    b: `<p>Heathrow 2019: planned from N2W with 3,380 m, taken from N4E with 2,702 m. Toulouse 2023: planned from N2, taken from N4, about 500 m less. The entries looked alike and had similar names.</p><p>Three checks help:</p><ul><li><b>Sign</b>: letter and metres</li><li><b>Chart</b>: is this the planned entry?</li><li><b>Numbers</b>: point and TORA in the calculation</li></ul>
<p>Here the sign says 2100 m, the calculation says 2,800 m. Stop and sort it out.</p>`,
    acts: [['pos:B', 'Sign at B'], ['pos:A', 'Sign at A'], ['num:A|ck:mcdu', 'The numbers']],
    x: 'Before entering the runway both pilots confirm: <b>runway, entry point, TORA</b>. If one of them does not fit, stay behind the holding point.',
    q: { q: 'The sign shows 2100 m, your calculation uses a TORA of 2,800 m. What do you do?', a: ['Hold short and sort it out before entering', 'Enter and set full thrust', 'Subtract 700 m from the V1 speed', 'Go on, signs are always approximate'], c: 0, why: 'One of the two is wrong for this place. That has to be clear before the runway.' } },
  { g: 'With other traffic' },
  { t: 'Behind a heavy', s: 'Three minutes instead of two', set: { mode: 'wake', view: 'wside', w: { pos: 'B', sep: 120 } }, labels: ['Wake', 'A350-900', 'A321neo'],
    b: `<p>An A350-900 has taken off from the full length. Its two <b>wake vortices</b> sink and then lie low over the ground.</p><p>From B the A321neo lifts off <b>further down the runway</b>, right where the A350 left the ground. From A it is already above that place.</p>
<p>So the waiting time grows from 2 to <b>3 minutes</b> when you start from an intermediate part of the runway.</p>`,
    acts: [['wpos:B|sep:120', 'From B, 2 min'], ['wpos:B|sep:180', 'From B, 3 min'], ['wpos:A|sep:120', 'From A, 2 min'], ['view:wchase', 'Behind the A321']],
    x: 'MEDIUM or LIGHT behind HEAVY: <b>2 min</b> from the same point, <b>3 min</b> from an intermediate part of the same runway. Behind SUPER: 3 and 4 min.',
    q: { q: 'A MEDIUM departs behind a HEAVY that used the full length. The MEDIUM starts from an intersection. Minimum time?', a: ['3 minutes', '2 minutes', '1 minute', '4 minutes'], c: 0, why: 'From an intermediate part of the same runway one minute is added.' } },
  { t: 'Who decides?', s: 'The tower offers, the captain says yes or no', set: { view: 'sign', cmp: 'off' }, labels: ['Take-off run available'],
    b: `<p>A pilot may ask for an intersection, and the tower may offer one. The offer says nothing about your performance: the controller does not know your mass, flaps or numbers.</p><p>The <b>commander</b> decides. Declining is always possible.</p>
<p>The most dangerous answer is a quick yes under time pressure.</p>`,
    acts: [['pos:B', 'Hold at B'], ['pos:C|m:74000', 'Hold at C'], ['case:none', 'See an offer']],
    x: 'An intersection take-off needs a <b>request or an offer</b> and the <b>agreement of the pilot</b>. Responsibility for the performance stays with the crew.',
    q: { q: 'The tower offers an intersection. Who is responsible for checking that the distance is enough?', a: ['The commander of the aircraft', 'The tower controller', 'The aerodrome operator', 'The company in charge of the runway lights'], c: 0, why: 'Only the crew knows mass, thrust and configuration.' } },
  { t: 'Your turn', s: 'Accept, wait or decline', set: { mode: 'offer', view: 'sign' }, noSeek: true,
    b: `<p>You hold at the runway and the tower offers an entry. Read the black box: which numbers do you have, and has anything changed?</p><p>Answer in the picture. Then you see what your answer would have meant.</p>
<ul><li><b>Accept</b>: right numbers are there and still valid</li><li><b>Stand by</b>: possible, but calculate first</li><li><b>Decline</b>: too heavy or not enough distance</li></ul>`,
    acts: [['case:next', 'Another offer'], ['case:heavy', 'Too heavy'], ['case:rain', 'Rain'], ['tab:decide', 'Practice in the tab']],
    x: '<b>No valid numbers, no intersection.</b> Time pressure is never a reason to skip the calculation.',
    q: { q: 'You are offered an intersection you have not calculated. The best answer?', a: ['Stand by, and calculate first', 'Accept, and calculate while lining up', 'Accept, and use full thrust to be safe', 'Accept, if the aircraft in front did the same'], c: 0, why: 'Full thrust alone does not give you a valid V1 or a mass limit.' } },
];
let LES = null, curLes = -1; const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'intersection-takeoff', open: setupLesson, act, isActive }); }
let atNow = null;                                                       // Ereignis, vor dem nach einer Wahl neu gestartet wird
function setupLesson(k) {
  curLes = k; if (k < 0) { if (S.mode !== 'run') { leave(); S.mode = 'run'; recompute(); go('over'); replay(); syncUi(); } return; } const s = lessonItems[k].set || {}; leave(); S.rate = 1; atNow = s.at ? [s.at, s.back] : null;
  S.mode = s.mode || 'run'; S.q = Object.assign(IS.DAY(), s.q || {}); S.num = s.num || 'own'; S.al = s.al !== false; S.ev = s.ev || 'none'; S.toga = null; S.cmp = s.cmp || 'off'; S.lu = Object.assign(LU0(), s.lu || {}); S.w = Object.assign(W0(), s.w || {});
  if (S.mode === 'offer') { newCase('none'); go('sign'); syncUi(); return; }
  offUi(); recompute(); replay(); go(s.view || 'over', false, !!s.ck, s.ck || null); S.play = !S.ck && S.view !== 'sign' && S.t < RUN.T; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Nach einer Wahl läuft der Start von vorn oder kurz vor dem gewählten Ereignis neu
function replay() {
  if (S.mode === 'offer' && !TR.done) return; if (S.mode === 'line') { setTime(atNow && atNow[0] === 'end' ? RUN.T : 0); S.play = S.t < RUN.T; return; } if (S.mode === 'wake') { setTime(HVT - 14); S.play = true; return; }
  const e = atNow && atNow[0] !== 'v0' ? RUN.a.get(atNow[0]) : null; setTime(e ? Math.max(0, e.t - (atNow[1] || 4)) : 0); S.play = S.view !== 'sign' && !S.ck;
}
const QK = /^(m|oat|wind|pos|sfc|man)$/, STR = /^(pos|sfc|man)$/;
function act(g) {
  let need = false, view = null, ck = null; const parts = g.split('|');
  for (const p of parts) {
    const i = p.indexOf(':'), k = p.slice(0, i), v = p.slice(i + 1);
    if (k === 'tab') { Rahmen.show(v, true); return; }
    if (k === 'case') { newCase(v === 'next' ? null : v); go('sign'); syncUi(); return; }
    if (k === 't') { setTime(+v); S.play = S.t < RUN.T; if (S.view === 'sign') go('over'); syncUi(); return; }
    if (k === 'view') { view = v; continue; } if (k === 'ck') { view = 'cockpit'; ck = v; continue; }
    need = true;
    if (k === 'std') { leave(); S.mode = 'run'; S.q = IS.DAY(); S.num = 'own'; S.al = true; S.ev = 'none'; S.toga = null; S.cmp = 'A'; atNow = null; }
    else if (QK.test(k)) { S.q[k] = STR.test(k) ? v : +v; if (S.mode === 'wake' || S.mode === 'offer') { leave(); S.mode = 'run'; } }
    else if (k === 'num') S.num = v; else if (k === 'al') S.al = v === '1'; else if (k === 'ev') { S.ev = v; if (v === 'none') atNow = null; } else if (k === 'toga') { S.toga = v === 'late' ? 'late' : null; if (parts.length < 2) S.ev = 'none'; } else if (k === 'cmp') S.cmp = v;
    else if (k === 'ac') { S.lu.ac = v; S.lu.st = IS.AC[v].st; S.lu.X = IS.AC[v].X; } else if (k === 'lm') S.lu.man = v; else if (k === 'st') S.lu.st = +v; else if (k === 'X') S.lu.X = +v; else if (k === 'lc') S.lu.cmp = v === '1';
    else if (k === 'wpos') S.w.pos = v; else if (k === 'sep') S.w.sep = +v;
  }
  if (need) { if (/^(ac|lm|st|X|lc):/.test(g)) S.mode = 'line'; recompute(); if (S.mode === 'line') atNow = null; }
  if (view) { const same = !need; go(view, false, !!ck, ck); if (S.mode === 'run' && view !== 'sign') { if (same && S.t >= RUN.T - 0.1 || need || !S.play && S.t < 0.05) replay(); else S.play = true; } else if (need || S.mode !== 'run' && S.t >= RUN.T - 0.05 && S.mode !== 'line') replay(); }
  else if (need) { if (S.view === 'sign' && S.mode === 'run') setTime(0); else replay(); go(S.view, false, !!S.ck, S.ck); }
  syncUi();
}
function isActive(g) {
  return g.split('|').every(p => { const i = p.indexOf(':'), k = p.slice(0, i), v = p.slice(i + 1), multi = g.includes('|');
    if (k === 'view') return S.view === v && !S.ck; if (k === 'ck') return S.view === 'cockpit' && S.ck === v; if (/^(tab|std)$/.test(k)) return multi; if (k === 'case') return TR.id === v; if (k === 't') return false;
    if (QK.test(k)) return String(S.q[k]) === v; if (k === 'num') return S.num === v; if (k === 'al') return S.al === (v === '1'); if (k === 'ev') return S.ev === v; if (k === 'toga') return (S.toga || '0') === v; if (k === 'cmp') return S.cmp === v;
    if (k === 'ac') return S.lu.ac === v && (multi || S.lu.st === IS.AC[v].st); if (k === 'lm') return S.lu.man === v; if (k === 'st') return S.lu.st === +v; if (k === 'X') return S.lu.X === +v; if (k === 'lc') return S.lu.cmp === (v === '1'); if (k === 'wpos') return S.w.pos === v; if (k === 'sep') return S.w.sep === +v; return false; });
}
