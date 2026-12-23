// Lektionen: jede setzt Beladung, Betrieb, Wind und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const VAL = k => `<b><span data-v="${k}"></span></b>`, BLATT = '<div class="sheet" data-sheet></div>';
const LESSONS = [
  { g: 'Hanging under the rotor' },
  { t: 'The fuselage hangs like a pendulum', s: 'Rotor thrust above, weight below', labels: ['Centre of gravity', 'Rotor thrust', 'Weight'], set: { c: 'two', force: true, line: true, view: 'side' },
    b: `<p>In the hover the whole helicopter <b>hangs from the rotor head</b>. It turns until the <b>centre of gravity</b> (CG) is under the hub. The CG is now ${VAL('xm')}, so the nose is ${VAL('pit')}.</p><ul><li>Purple is the mast, dashed yellow is the plumb line below the hub.</li><li>Change the loading and watch the fuselage swing.</li></ul>`,
    acts: [['case:heavy', 'Two heavy in front'], ['case:solo', 'Pilot alone'], ['case:light', 'Light pilot alone'], ['case:two', 'Two on board']],
    x: 'With a teetering rotor the hub passes <b>no moment</b> to the fuselage. In a steady hover the line of the rotor thrust must therefore go through the CG.',
    q: { q: 'A helicopter with a teetering rotor hovers steadily in calm air. Where is its CG?', a: ['Vertically below the rotor hub', 'Always on the mast axis', 'In front of the skids', 'At the height of the hub'], c: 0, why: 'Thrust and weight balance only when they act on one vertical line, so the fuselage swings until the CG is under the hub.' } },
  { t: 'Along and across', s: 'The CG has two coordinates', labels: ['Centre of gravity', 'Forward limit', 'Aft limit'], set: { c: 'two', plate: true, line: false, view: 'cg' },
    b: `<p>A helicopter needs its CG in <b>two directions</b>: along the fuselage (longitudinal) and across it (lateral). The green field shows the limits in <b>real size</b>.</p><ul><li>Along: ${VAL('x')} aft of the datum.</li><li>Across: ${VAL('y')}.</li><li>The whole field is only ${VAL('spanx')} long and ${VAL('spany')} wide.</li></ul>`,
    acts: [['view:cg', 'Close'], ['view:load', 'Whole cabin'], ['view:top', 'From above'], ['view:rear', 'From behind']],
    x: 'Aeroplane loading usually only checks the longitudinal CG. In helicopters the <b>lateral</b> CG matters as well, because seats, tanks, a hoist and cargo sit far from the centre line compared with the small range.',
    q: { q: 'Which CG position must be checked for a helicopter?', a: ['Longitudinal and lateral', 'Only longitudinal', 'Only lateral', 'Only vertical'], c: 0, why: 'Both have limits in the flight manual, because the cyclic needs reserve in all directions.' } },
  { t: 'Mass times arm along', s: 'From the datum to each item', labels: ['Datum', 'Pilot', 'Front left', 'Empty', 'Main tank', 'Auxiliary tank'], set: { c: 'two', mode: 'ground', arms: 'x', line: false, view: 'load3' },
    b: `<p>The flight manual fixes a <b>datum</b> plane. For the R44 it lies 2,540 mm in front of the mast. Each mass has an <b>arm</b> from this plane, and mass × arm is its <b>moment</b>.</p>${BLATT}<ul><li>CG = total moment ÷ total mass = ${VAL('x')}.</li></ul>`,
    acts: [['l:ar=80', 'Add aft passenger'], ['l:ar=0', 'Remove'], ['l:pl=110', 'Heavier in front'], ['case:two', 'Reset']],
    x: '<b>CG = total moment ÷ total mass.</b> The manufacturer may put the datum anywhere. If it lies in front of the nose, all longitudinal arms are positive.',
    q: { q: 'Total mass 1,000 kg, total moment 2,450,000 kg·mm. Where is the CG?', a: ['2,450 mm aft of the datum', '2,450 mm aft of the mast', '245 mm aft of the datum', '2,450 mm forward of the datum'], c: 0, why: '2,450,000 ÷ 1,000 = 2,450 mm. Arms count from the datum, not from the mast.' } },
  { t: 'Mass times arm across', s: 'Left is minus, right is plus', labels: ['Centre line', 'Pilot', 'Front left', 'Main tank', 'Auxiliary tank'], set: { c: 'two', mode: 'ground', arms: 'y', line: false, view: 'top' },
    b: `<p>For the lateral CG the arms start at the <b>centre line</b>: right is positive, left is negative. Masses on both sides cancel each other.</p>${BLATT.replace('data-sheet', 'data-sheet="y"')}<ul><li>Now the CG is ${VAL('y')}.</li></ul>`,
    acts: [['l:pl=0', 'Left passenger leaves'], ['l:pl=75', 'Back in'], ['l:al=80', 'Add aft left'], ['l:al=0', 'Remove']],
    x: 'The usual convention: <b>right positive, left negative</b>. The tank arms count too: in the R44 the main tank is on the left, the auxiliary tank on the right.',
    q: { q: 'Pilot 80 kg at +300 mm, passenger 80 kg at −300 mm, everything else on the centre line. Lateral CG?', a: ['0 mm', '+300 mm', '+600 mm', '−150 mm'], c: 0, why: '80 × 300 and 80 × (−300) cancel each other.' } },
  { t: 'The range is small', s: 'A mast in the middle, a hand width to each side', labels: ['Centre of gravity', 'Forward limit', 'Aft limit'], set: { c: 'four', plate: true, line: false, view: 'load' },
    b: `<p>An aeroplane wing with its tailplane tolerates a wide CG range. A helicopter hangs from <b>one point</b>, and the cyclic has only a few degrees to correct.</p>${CV('env', 'CG envelope: mass against longitudinal CG')}<ul><li>Blue dot: now. Orange: the way until the tanks are empty.</li><li>At high mass the range gets narrower.</li></ul>`,
    acts: [['case:two', 'Two on board'], ['case:four', 'Four on board'], ['case:over', 'Too heavy']],
    x: 'The R44 II limits: <b>1,134 kg</b> maximum, CG 2,337 to 2,604 mm at low mass, 2,362 to 2,489 mm at maximum mass. Mass and CG must <b>both</b> be inside.',
    q: { q: 'Why is the allowed CG range of a helicopter small?', a: ['It hangs from the rotor head and the cyclic has limited travel', 'The skids are short', 'The fuel tanks are small', 'The tail rotor needs a fixed mass'], c: 0, why: 'A CG away from the mast must be balanced with cyclic, and the travel to the stop is limited.' } },
  { g: 'Along: nose low, nose high' },
  { t: 'CG forward: nose low, stick back', s: 'Two heavy people in front', labels: ['Centre of gravity', 'Mast tilt'], set: { c: 'heavy', line: true, view: 'side' },
    b: `<p>Two people of 120 kg sit in front. The nose hangs ${VAL('pit')}. Without correction the disc would tilt forward with the fuselage, so the pilot holds the cyclic <b>back</b>: ${VAL('stk')}.</p>${CV('stick', 'Cyclic position between its stops')}<ul><li>Blue is the stick, red is the last 10% before the stop.</li></ul>`,
    acts: [['case:heavy', 'Heavy in front'], ['case:two', 'Normal'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: '<b>Forward CG: nose-low attitude in the hover, cyclic held aft.</b> The disc itself stays level in calm air. Only the fuselage and the stick show the CG.',
    q: { q: 'How do you recognise a forward CG in the hover without wind?', a: ['Nose low, aft cyclic needed', 'Nose high, forward cyclic needed', 'One skid low, right pedal needed', 'Rotor RPM drops'], c: 0, why: 'The CG swings under the hub, so the nose goes down. The disc stays level only with aft cyclic.' } },
  { t: 'Forward of the limit', s: 'What is missing for the flare', labels: ['Centre of gravity', 'Forward limit'], set: { c: 'over', plate: true, line: true, view: 'side' },
    b: `<p>Four people of 95 kg, bags and full tanks: ${VAL('m')}, too heavy and too far <b>forward</b>. Hovering still works, and that is the trap. The aft travel left is ${VAL('ra')}.</p><ul><li>A flare, a stop or a tailwind needs <b>more</b> aft cyclic. After an engine failure there may be none left to flare.</li><li>Limits also protect strength and blade clearance, not only the stick.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:cg', 'Limits'], ['case:over', 'Too heavy'], ['case:four', 'Four lighter people']],
    x: 'Do not continue a flight when the hover shows excessive aft cyclic. With fuel burn the CG can move even further forward, and the <b>flare in autorotation</b> needs the most aft cyclic of the whole flight.',
    q: { q: 'What is the main danger of a CG in front of the forward limit?', a: ['Not enough aft cyclic for flare or deceleration', 'Not enough forward cyclic for cruise', 'The tail rotor loses thrust', 'The engine overheats'], c: 0, why: 'Much of the aft travel is already used to hold the hover.' } },
  { t: 'CG aft: nose high, stick forward', s: 'A light pilot alone', labels: ['Centre of gravity'], set: { c: 'light', line: true, view: 'side' },
    b: `<p>The cabin of the R44 is in front of the mast, engine and tail behind it. With a <b>50 kg pilot alone</b> and full tanks the CG moves aft: ${VAL('xm')}. The nose rises, the tail hangs low.</p>${CV('stick', 'Cyclic position between its stops')}<ul><li>The tail is closer to the ground at take-off and landing.</li></ul>`,
    acts: [['l:pf=50', '50 kg'], ['l:pf=68', '68 kg'], ['l:pf=100', '100 kg'], ['view:cg', 'Limits']],
    x: '<b>Aft CG: tail-low attitude, forward cyclic.</b> The R44 handbook asks for at least <b>68 kg</b> (150 lb) for the pilot when flying alone. Many helicopters have such a minimum pilot mass.',
    q: { q: 'Why does a flight manual give a minimum mass for a pilot flying alone?', a: ['To keep the CG in front of the aft limit', 'To keep the total mass above empty mass', 'To increase the rotor RPM', 'To reach the pedals'], c: 0, why: 'Without enough mass in front the heavy rear of the helicopter puts the CG too far aft.' } },
  { t: 'CG aft limits your speed', s: 'The cyclic runs out in front', labels: ['Centre of gravity'], set: { c: 'light', mode: 'fwd', V: 100, line: false, view: 'side' },
    b: `<p>With speed the disc wants to blow back, so the cyclic moves <b>forward</b>. An aft CG has already used some of this travel. At ${VAL('v')} the forward travel left is ${VAL('rf')}.</p>${CV('speed', 'Cyclic position against airspeed')}<ul><li>With this loading only 10% remains at ${VAL('vmax')}.</li></ul>`,
    acts: [['v:60', '60 kt'], ['v:100', '100 kt'], ['v:120', '120 kt'], ['case:heavy', 'CG forward'], ['case:light', 'CG aft']],
    x: 'Aft CG: the forward stop may come before VNE. If a gust pitches the nose up then, there is no forward cyclic left to stop it. <b>Forward CG hurts in the flare, aft CG hurts in fast flight.</b>',
    q: { q: 'Which flight condition is critical with the CG behind the aft limit?', a: ['High-speed forward flight', 'Hover with headwind on the nose at 5 kt', 'Autorotation flare', 'Ground run with rotor stopped'], c: 0, why: 'High speed needs the most forward cyclic, and the aft CG already takes a part of it.' } },
  { t: 'Wind changes the picture', s: 'The same loading, headwind or tailwind', labels: ['Wind', 'Centre of gravity'], set: { c: 'heavy', wind: 20, wdir: 180, line: true, view: 'side' },
    b: `<p>To hover over one spot you must fly against the wind. A <b>tailwind</b> needs the cyclic further back. With a forward CG both add up: aft travel left ${VAL('ra')}.</p>${CV('stick', 'Cyclic position between its stops')}<ul><li>Turn into the wind and the stick moves forward again.</li></ul>`,
    acts: [['wind:0,0', 'Calm'], ['wind:20,180', '20 kt from behind'], ['wind:20,0', '20 kt headwind'], ['wind:20,90', '20 kt from the right']],
    x: 'A strong <b>headwind can hide a forward CG</b>: the stick feels normal. Check the attitude again in calm air or before turning out of the wind.',
    q: { q: 'Forward CG and hover: with which wind is the aft cyclic reserve smallest?', a: ['Tailwind', 'Headwind', 'Calm air', 'Wind has no effect on the cyclic'], c: 0, why: 'Both the forward CG and the tailwind need aft cyclic.' } },
  { t: 'Ballast for the light pilot', s: 'A small mass far in front', labels: ['Centre of gravity', 'Aft limit', 'Forward limit'], set: { c: 'light', plate: true, line: false, view: 'load' },
    b: `<p>The 50 kg pilot is ${VAL('okx')}. <b>Ballast in front</b> helps: the box under the front left seat lies far forward, so 23 kg there move the CG well inside. Less fuel changes little here, because the tanks sit close to the mast.</p>${CV('env', 'CG envelope: mass against longitudinal CG')}`,
    acts: [['l:bf=0', 'No ballast'], ['l:bf=23', '23 kg under the seat'], ['f:30', 'Little fuel'], ['f:126.6', 'Full tanks']],
    x: 'The further the ballast is from the CG, the less you need. <b>Ballast = total mass × needed shift ÷ (distance from the ballast to the new CG).</b> It must be tied down and entered in the load sheet.',
    q: { q: 'Where does ballast work best against an aft CG?', a: ['As far forward as allowed', 'Under the mast', 'In the tail', 'In the fuel tank'], c: 0, why: 'A long arm gives a large moment with little mass.' } },
  { g: 'Fuel moves the CG' },
  { t: 'Fuel sits behind the mast', s: 'It burns off, the CG moves forward', labels: ['Centre of gravity', 'Empty tanks'], set: { c: 'two', f: 126.6, plate: true, trail: true, burn: true, line: false, view: 'cg' },
    b: `<p>Both tanks of the R44 lie <b>behind</b> the mast, so burning fuel moves the CG <b>forward</b>. The orange line is its way from full to empty. Now ${VAL('fuel')}, CG ${VAL('x')}.</p><ul><li>Fast forward: the tanks empty in 12 seconds.</li></ul>`,
    acts: [['view:cg', 'Close'], ['view:load', 'Tanks'], ['burn:1', 'Burn the fuel'], ['f:126.6', 'Full tanks']],
    x: 'Which way the CG moves depends only on <b>where the tanks are</b>. In the R44 it moves forward, in another type it may move aft or go one way first and then back.',
    q: { q: 'The fuel tanks lie aft of the CG. What happens to the CG during the flight?', a: ['It moves forward', 'It moves aft', 'It stays where it is', 'It moves up'], c: 0, why: 'Mass disappears behind the CG, so the rest balances further forward.' } },
  { t: 'Legal at take-off, outside at landing', s: 'Check both ends of the flight', labels: ['Centre of gravity', 'Empty tanks', 'Forward limit'], set: { c: 'heavy', plate: true, trail: true, line: false, view: 'cg' },
    b: `<p>Two heavy people and full tanks: the CG is ${VAL('okx')}. Now burn the fuel: with empty tanks it would be at ${VAL('x0')}, the limit is ${VAL('lim0')}.</p>${CV('env', 'CG envelope with fuel path')}<ul><li>The dashed line leaves the green area before the tanks are dry.</li></ul>`,
    acts: [['f:126.6', 'Take-off'], ['burn:1', 'Burn the fuel'], ['f:0', 'Empty tanks'], ['case:two', 'Lighter crew']],
    x: 'Calculate the CG with <b>take-off fuel and with empty tanks</b>. The Robinson handbook asks for both. If one of them is outside, change the loading before the flight.',
    q: { q: 'For which conditions must the CG be inside the limits?', a: ['For the whole flight, from take-off to landing', 'Only at take-off', 'Only at landing', 'Only at maximum mass'], c: 0, why: 'Fuel burn moves the CG, so a legal take-off does not guarantee a legal landing.' } },
  { t: 'Two tanks, left and right', s: 'Fuel also moves the CG across', labels: ['Centre of gravity', 'Empty tanks'], set: { c: 'solo', f: 126.6, plate: true, trail: true, burn: true, line: false, view: 'top3' },
    b: `<p>The small auxiliary tank is on the <b>right</b>, the main tank on the <b>left</b>. The auxiliary tank feeds the main tank and is empty first. So the CG goes left a little, then <b>right</b> as the main tank empties: ${VAL('y')}.</p>${CV('lat', 'Lateral CG against longitudinal CG')}`,
    acts: [['burn:1', 'Burn the fuel'], ['f:126.6', 'Full'], ['f:80', 'Main tank only'], ['f:0', 'Empty']],
    x: 'The pilot alone sits on the right, and the empty main tank on the left no longer helps. The <b>largest lateral offset comes at the end</b> of a solo flight.',
    q: { q: 'Pilot alone on the right, main tank on the left. When is the lateral CG furthest to the right?', a: ['With an empty main tank', 'With full tanks', 'Right after engine start', 'It does not change'], c: 0, why: 'The fuel on the left was the counterweight.' } },
  { g: 'Across: one skid low' },
  { t: 'One skid is low anyway', s: 'The tail rotor pushes', labels: ['Rotor thrust', 'Tail rotor thrust', 'Lower skid'], set: { c: 'two', force: true, line: false, view: 'rear' },
    b: `<p>The tail rotor holds the nose, and it also pushes the helicopter to the <b>right</b>. The pilot tilts the disc a little left against it. Here the fuselage hangs ${VAL('rol')} although the CG is nearly in the middle.</p><ul><li>So a small tilt in the hover is <b>normal</b> for this type.</li></ul>`,
    acts: [['view:rear', 'From behind'], ['view:side', 'Side'], ['mode:ground', 'Land'], ['mode:hover', 'Lift off']],
    x: 'With a rotor that turns <b>counter-clockwise seen from above</b>, the tail rotor pushes to the right and the <b>left skid</b> hangs low. For clockwise rotors it is the other way round.',
    q: { q: 'Counter-clockwise main rotor, CG on the centre line, hover in calm air. Which skid is usually low?', a: ['The left skid', 'The right skid', 'Neither, it is always level', 'The front of both'], c: 0, why: 'The disc tilts left against the tail rotor thrust and the fuselage hangs with it.' } },
  { t: 'Loading to one side', s: 'Lateral CG and lateral cyclic', labels: ['Centre of gravity'], set: { c: 'solo', L: { pf: 110 }, f: 40, line: true, view: 'rear' },
    b: `<p>A pilot of 110 kg alone: the CG lies ${VAL('y')}. The right side hangs lower than with a passenger, and the cyclic moves <b>left</b>: ${VAL('lat')}.</p>${CV('stick', 'Cyclic position between its stops')}`,
    acts: [['l:pl=0', 'Pilot alone'], ['l:pl=110', 'Passenger front left'], ['l:pl=0,al=110', 'Passenger aft left'], ['view:top', 'Top']],
    x: 'Lateral CG to the right needs <b>left cyclic</b>, to the left needs right cyclic. Near the stop you cannot stop a drift or a roll to the heavy side.',
    q: { q: 'The CG lies to the right of the centre line. Which cyclic does the hover need compared with a centred CG?', a: ['More left cyclic', 'More right cyclic', 'More aft cyclic', 'The same'], c: 0, why: 'The fuselage hangs right side low, so the stick goes left to keep the disc where it must be.' } },
  { t: 'Everyone on one side', s: 'Change seats, not people', labels: ['Centre of gravity', 'Forward limit', 'Aft limit'], set: { c: 'right', plate: true, trail: true, line: false, view: 'top3' },
    b: `<p>Two people of 136 kg, both on the right. The CG lies ${VAL('y')}, the limit is ${VAL('liml')}. With empty tanks it goes <b>outside</b>. Seat the passenger on the left and the problem is gone, at the same mass.</p>${CV('lat', 'Lateral CG against longitudinal CG')}`,
    acts: [['case:right', 'Both right'], ['case:split', 'One on each side'], ['burn:1', 'Burn the fuel'], ['view:rear', 'From behind']],
    x: 'The lateral CG depends on <b>who sits where</b>. Free choice of seats is not harmless in a small helicopter. Brief the seats when you brief the passengers.',
    q: { q: 'The lateral CG is outside on the right. What is the simplest cure?', a: ['Move a passenger from the right to the left', 'Add fuel in the right tank', 'Fly slower', 'Hold more right cyclic'], c: 0, why: 'The change of side doubles the effect: the moment disappears on the right and appears on the left.' } },
  { t: 'The corner is cut off', s: 'Aft CG leaves less room to the side', labels: ['Centre of gravity', 'Forward limit', 'Aft limit'], set: { c: 'light', L: { pf: 68 }, f: 80, plate: true, line: false, view: 'top3' },
    b: `<p>The lateral limit is not the same everywhere. Up to 2,540 mm the R44 allows ±76 mm, at 2,604 mm only <b>±38 mm</b>. With this CG at ${VAL('x')} it is ${VAL('liml')}.</p>${CV('lat', 'Lateral CG against longitudinal CG')}`,
    acts: [['l:pf=68', 'Pilot 68 kg'], ['l:pf=110', 'Pilot 110 kg'], ['l:pl=70', 'With passenger'], ['l:pl=0', 'Alone']],
    x: 'Read the lateral chart <b>after</b> the longitudinal CG: the allowed lateral CG can depend on the longitudinal CG (R44) or on the mass (H145).',
    q: { q: 'R44, longitudinal CG 2,604 mm. Which lateral limit applies?', a: ['±38 mm', '±76 mm', '±152 mm', 'None'], c: 0, why: 'Behind 2,540 mm the limit shrinks from 76 mm to 38 mm.' } },
  { t: 'Flying without doors', s: 'A small mass on a long arm', labels: ['Centre of gravity', 'Forward limit', 'Aft limit'], set: { c: 'solo', L: { pf: 110 }, f: 20, plate: true, line: false, view: 'load' },
    b: `<p>Take off both left doors for a photo flight. They weigh only 6.6 kg together, but their arm is almost 600 mm. The CG moves <b>away</b> from the removed mass, to the right: ${VAL('y')}.</p>${CV('lat', 'Lateral CG against longitudinal CG')}`,
    acts: [['doors:0', 'Doors on'], ['doors:1', 'Left doors off'], ['l:pl=80', 'Photographer left'], ['l:pl=0', 'Pilot alone']],
    x: '<b>Removed equipment counts with a minus.</b> Subtract its mass and its moments. Doors, seats, dual controls and hoists change the basic empty mass and CG.',
    q: { q: 'You remove a door on the left side. Where does the lateral CG go?', a: ['To the right', 'To the left', 'Forward only', 'It does not move'], c: 0, why: 'The left side gets lighter, so the balance point moves to the right.' } },
  { g: 'Rotor head and hoist' },
  { t: 'A stiff head tilts less', s: 'R44 and H145 compared', labels: ['Centre of gravity'], set: { c: 'heavy', line: true, view: 'side' },
    b: `<p>The teetering head of the R44 passes no moment, so the fuselage must swing fully under the hub. The <b>bearingless</b> head of the H145 pushes on the mast itself. It tilts much less for the same offset.</p>${CV('head', 'Fuselage tilt against CG offset for two rotor heads')}<ul><li>Now: CG ${VAL('xm')}, nose ${VAL('pit')}.</li></ul>`,
    acts: [['case:heavy', 'R44'], ['ty:h145', 'H145']],
    x: 'Hinge offset or a hingeless head gives a <b>hub moment</b>: more control power and a wider usable CG range. The price is bending in head and mast, so CG limits there also protect the mast.',
    q: { q: 'Which rotor head tolerates a CG offset with the smallest fuselage tilt?', a: ['Hingeless or bearingless', 'Teetering', 'All the same', 'A two-blade head without hinge offset'], c: 0, why: 'A stiff head transfers a moment to the fuselage as soon as the disc tilts against the mast.' } },
  { t: 'Every type has its own chart', s: 'The H145 envelope', labels: ['Centre of gravity', 'Forward limit', 'Aft limit'], set: { ty: 'h145', c: 'crew', plate: true, line: false, view: 'load' },
    b: `<p>The H145 with a rescue crew: ${VAL('m')} of 3,800 kg, CG ${VAL('x')}. Here the datum is 4,500 mm in front of the mast, and the lateral limit is 100 mm up to 3,000 kg, <b>80 mm</b> above.</p>${CV('env', 'CG envelope of the H145')}`,
    acts: [['case:crew', 'Crew of four'], ['case:full', 'Full tanks'], ['view:cg', 'Limits'], ['view:load', 'Cabin']],
    x: 'Never carry numbers from one type to another: datum, limits and tank arms are all different. <b>Use the chart and the weighing report of this very helicopter.</b>',
    q: { q: 'Where do you find the empty mass and empty CG of a certain helicopter?', a: ['In its own weighing report and mass record', 'In the brochure of the type', 'In the ATPL textbook', 'On the fuel gauge'], c: 0, why: 'Each helicopter is weighed. Equipment makes even sister ships different.' } },
  { t: 'A person on the hoist', s: 'Short of mass, long on arm', labels: ['Centre of gravity', 'Lower skid'], set: { ty: 'h145', c: 'hoist1', line: true, view: 'rear' },
    b: `<p>The hoist hangs <b>1.4 m</b> to the right. One person of 90 kg on the hook moves the CG ${VAL('y')}, limit ${VAL('liml')}. The load acts at the <b>hoist arm</b>, no matter how long the cable is.</p>${CV('lat', 'Lateral CG against longitudinal CG')}`,
    acts: [['l:ho=0', 'Hook empty'], ['l:ho=90', 'One person'], ['l:ho=180', 'Two persons'], ['view:load', 'Door']],
    x: 'The cable pulls at the hoist. A hanging load therefore counts <b>at the arm of its attachment point</b>. As soon as the person sits in the cabin, the arm becomes shorter.',
    q: { q: 'A person hangs 20 m below the hoist. Which lateral arm counts?', a: ['The arm of the hoist', '20 m', 'The arm of the cabin seat', 'Zero, the load hangs freely'], c: 0, why: 'The cable force acts at the hoist. Its length does not matter for the CG in a steady hover.' } },
  { t: 'When the hook gets too heavy', s: 'Who sits on the other side?', labels: ['Centre of gravity', 'Forward limit', 'Aft limit'], set: { ty: 'h145', c: 'hoist2', plate: true, line: false, view: 'rear' },
    b: `<p>Two people with equipment, 230 kg: the CG goes to ${VAL('y')}, the limit is ${VAL('liml')}. The hoist could lift it, <b>the CG says no</b>. Even a heavy crew on the left side is hardly enough: lift one after the other.</p>${CV('lat', 'Lateral CG against longitudinal CG')}`,
    acts: [['case:hoist2', '230 kg'], ['l:ho=115', 'One by one'], ['l:pl=136,al=136', 'Heavy crew on the left'], ['view:cg', 'Limits']],
    x: 'The hoist limit, the floor limit and the <b>lateral CG</b> are separate checks. The lowest one wins.',
    q: { q: 'The hoist is approved for 272 kg. May you always lift 272 kg?', a: ['No, mass and lateral CG must also stay inside', 'Yes, always', 'Yes, if the cable is short', 'Only with full tanks'], c: 0, why: 'The structural limit of the hoist says nothing about the balance of the helicopter.' } },
  { g: 'Before and after lift-off' },
  { t: 'Shift and add', s: 'Two formulas for the ramp', labels: ['Centre of gravity', 'Empty tanks'], set: { c: 'four', plate: true, line: false, view: 'load' },
    b: `<p>You need no new load sheet for one change.</p><ul><li><b>Move a mass:</b> CG shift = mass × distance ÷ total mass.</li><li><b>Add a mass:</b> CG shift = mass × (its arm − old CG) ÷ new total mass.</li></ul><p>Now: ${VAL('m')}, CG ${VAL('x')}. Swap the aft right passenger (65 kg) for a bag at the aft left seat and compare.</p>${BLATT}`,
    acts: [['case:four', 'Four on board'], ['l:ar=0', 'Aft right leaves'], ['l:ba=15', 'Add 15 kg aft'], ['l:pl=100', 'Heavier front left']],
    x: 'Signs: aft of the old CG is plus. Example: 65 kg moved 762 mm forward at 1,053 kg gives 65 × 762 ÷ 1,053 = <b>47 mm forward</b>.',
    q: { q: '50 kg move 800 mm aft in a helicopter of 1,000 kg. How far does the CG move?', a: ['40 mm aft', '40 mm forward', '400 mm aft', '16 mm aft'], c: 0, why: '50 × 800 ÷ 1,000 = 40 mm, in the direction of the move.' } },
  { t: 'The hover tells the truth', s: 'Lift off slowly and look', labels: ['Centre of gravity', 'Lower skid'], set: { c: 'heavy', mode: 'hover', lift: true, line: true, view: 'side' },
    b: `<p>Raise the collective slowly. The skid on the <b>light</b> side leaves the ground first, then the helicopter swings to its hover attitude: nose ${VAL('pit')}, stick ${VAL('stk')}.</p>${CV('stick', 'Cyclic position between its stops')}<ul><li>If stick or attitude look unusual, <b>land and recalculate</b>.</li></ul>`,
    acts: [['lift:1', 'Lift off again'], ['mode:ground', 'Land'], ['case:heavy', 'CG forward'], ['case:light', 'CG aft'], ['view:rear', 'From behind']],
    x: 'The hover check does not replace the calculation: hub moment, wind and tail rotor all change the picture. It is the <b>last chance to notice</b> an error while the ground is near.',
    q: { q: 'After lift-off you need much more aft cyclic than usual. What do you do?', a: ['Land and check the loading', 'Continue, the fuel burn will help', 'Accelerate to regain control', 'Turn the tail into the wind'], c: 0, why: 'It points to a forward CG, and in the R44 fuel burn makes it worse.' } },
  { t: 'Now you', s: 'Hold the hover with an unusual CG', labels: [], set: { c: 'heavy', line: true, view: 'rear' },
    b: `<p>Take the cyclic and stay over the yellow circle. Collective and pedals are flown for you, and a stability aid helps.</p>${CV('stick', 'Cyclic position between its stops')}<ul><li>The middle of the stick is <b>not</b> the neutral position. Find the one that this loading needs.</li><li>Orange ring: where the stick must settle.</li></ul>`,
    acts: [['hand:heavy', 'CG forward'], ['hand:light', 'CG aft'], ['hand:right', 'CG right'], ['hand:0', 'Give back control']],
    x: 'A changed CG shifts the <b>stick position</b>, not the way the helicopter reacts to a small movement. That is why pilots notice it mainly at the first lift-off.',
    q: { q: 'Which control do you mainly use to correct a CG offset in the hover?', a: ['Cyclic', 'Collective', 'Pedals', 'Throttle'], c: 0, why: 'Only the cyclic tilts the disc against the mast.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Die richtige Antwort steht oben zuerst; hier kommt sie an wechselnde Stellen
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'helicopter-balance', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const quer = y => Math.abs(y) < 0.5 ? 'on the centre line' : fmt(Math.abs(y)) + ' mm to the ' + (y > 0 ? 'right' : 'left');
const grd = (v, a, b) => Math.abs(v) < 0.05 ? '0.0°' : Math.abs(v).toFixed(1) + '° ' + (v > 0 ? a : b);
function lesVal(k) {
  const c = curCG(), t = T_(), q = trimNow(), r = rest(S.ty, q), d = Math.round(t.xm - c.x), st = t.stop, a = q.c1 / DEG, b = q.c2 / DEG;
  switch (k) {
    case 'm': return fmt(c.m) + ' kg'; case 'x': return fmt(c.x) + ' mm'; case 'xm': return d ? Math.abs(d) + ' mm ' + (d > 0 ? 'forward of' : 'aft of') + ' the mast' : 'under the mast'; case 'y': return quer(c.y);
    case 'pit': return grd(q.pit / DEG, 'up', 'down'); case 'rol': return grd(q.rol / DEG, 'right side low', 'left side low'); case 'stk': return a < 0 ? Math.round(-a / st.a * 100) + '% of the aft travel' : Math.round(a / st.f * 100) + '% of the forward travel'; case 'lat': return b < 0 ? Math.round(-b / st.l * 100) + '% of the left travel' : Math.round(b / st.r * 100) + '% of the right travel';
    case 'rf': return Math.max(0, r.f).toFixed(1) + '° of ' + st.f + '°'; case 'ra': return Math.max(0, r.a).toFixed(1) + '° of ' + st.a + '°'; case 'spanx': return fmt(c.lim.aft - c.lim.fwd) + ' mm'; case 'spany': return fmt(2 * t.lat(t.xm, c.m)) + ' mm'; case 'liml': return '±' + fmt(c.lim.lat) + ' mm';
    case 'vmax': { const v = vStick(S.ty, c); return v === null ? 'more than ' + (t.vmax + 20) + ' kt' : v + ' kt'; } case 'v': return S.V + ' kt'; case 'fuel': return fmt(S.fuel) + ' kg of fuel'; case 'x0': return fmt(CG0.x) + ' mm'; case 'lim0': return fmt(CG0.lim.fwd) + ' mm'; case 'okx': return c.bad.f ? 'forward of the limit' : c.bad.a ? 'aft of the limit' : 'inside the limits';
  } return '';
}
function sheet(y) { const c = curCG(), R = rows(S.ty, S.L, S.fuel), i = y ? 'y' : 'x', z = v => y ? vz(v) : fmt(v), mo = v => (y && v > 0 ? '+' : '') + fmt(v / 1000); return `<table><tr><th></th><th>kg</th><th>arm, mm</th><th>moment, kg·m</th></tr>${R.map(r => `<tr><td>${r.s}</td><td>${fmt(r.m)}</td><td>${z(r[i])}</td><td>${mo(r.m * r[i])}</td></tr>`).join('')}<tr class="sum${c.ok ? '' : ' bad'}"><td>Total, CG</td><td>${fmt(c.m)}</td><td>${z(c[i])}</td><td>${mo(y ? c.My : c.Mx)}</td></tr></table>`; }
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); $$('[data-sheet]').forEach(e => { if (e.offsetParent === null) return; const h = sheet(e.dataset.sheet === 'y'); if (e._h !== h) { e._h = h; e.innerHTML = h; } }); }
const DEF = { mode: 'hover', V: 0, wind: 0, wdir: 0, view: 'side', force: false, arms: '', plate: false, line: true, trail: false, xray: true, verdeckt: false };
// Zustand setzen: o aus einer Lektion, einer Frage oder dem Menü
function zustand(o) {
  handOff(); const ty = o.ty || 'r44', C = CASES[ty][o.c || Object.keys(CASES[ty])[0]]; setLoad(ty, o.L || C[1], o.f === undefined ? C[2] : o.f); caseK = o.L || o.f !== undefined ? '' : o.c || ''; for (const k in DEF) S[k] = o[k] === undefined ? DEF[k] : o[k]; if (o.mode === 'fwd') S.V = o.V || 100; if (o.lift) SIM = NEWS(); else simSettle(); if (o.burn) burnOn(); S.play = true;
}
let caseK = 'two';
function setupLesson(k) { if (k < 0) return; quizOff(); const s = lessonItems[k].set; zustand(s); go(S.view); syncUi(); }
function burnOn() { S.fuel = S.f0 = S.f0 > 1 ? S.f0 : fuelMax(T_()); S.burn = 1; S.trail = true; }
function ladeL(v) { for (const p of v.split(',')) { const [k, w] = p.split('='); if (+w) S.L[k] = +w; else delete S.L[k]; } if (S.L.ho && S.mode === 'ground') S.mode = 'hover'; caseK = ''; }
// Knöpfe: «view:…», «case:…», «l:pf=80,pl=0» Massen, «f:kg», «burn:1», «mode:…», «v:kt», «wind:kt,°», «doors:0|1», «ty:…», «lift:1», «hand:Beispiel|0»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',').map(Number); if (k === 'view') { go(v); syncUi(); return; } if (k === 'hand') { if (v === '0') handOff(); else { const C = CASES.r44[v]; setLoad('r44', C[1], C[2]); caseK = v; handOn(); } syncUi(); return; }
  if (S.hand) handOff(); if (k === 'case' || k === 'ty') { const ty = k === 'ty' ? v : Object.keys(CASES).find(q => CASES[q][v]), key = k === 'ty' ? v === 'h145' ? 'front' : 'two' : v, C = CASES[ty][key], neu = ty !== S.ty; setLoad(ty, C[1], C[2]); caseK = key; if (neu || !SIM) { if (S.L.ho) S.mode = 'hover'; simSettle(); go(S.view, true); } }
  else if (k === 'l') { ladeL(v); S.burn = false; } else if (k === 'f') { S.burn = false; S.fuel = n; if (n > S.f0 || !S.trail) S.f0 = n; } else if (k === 'burn') burnOn(); else if (k === 'mode') S.mode = v; else if (k === 'v') { S.mode = 'fwd'; S.V = n; } else if (k === 'wind') [S.wind, S.wdir] = L; else if (k === 'doors') { if (n) S.L.doors = 1; else delete S.L.doors; } else if (k === 'lift') { S.mode = 'hover'; SIM = NEWS(); }
  S.play = true; syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',').map(Number);
  switch (k) { case 'view': return S.view === v; case 'case': return caseK === v && !S.hand; case 'l': return v.split(',').every(p => { const [a, w] = p.split('='); return (S.L[a] || 0) === +w; }); case 'f': return !S.burn && Math.abs(S.fuel - n) < 0.5; case 'burn': return !!S.burn; case 'mode': return S.mode === v; case 'v': return S.mode === 'fwd' && S.V === n; case 'wind': return S.wind === L[0] && (!S.wind || S.wdir === L[1]); case 'doors': return !!S.L.doors === !!n; case 'ty': return S.ty === v; case 'hand': return v === '0' ? !S.hand : S.hand && caseK === v; } return false;
}
