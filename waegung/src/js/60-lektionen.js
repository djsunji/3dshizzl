// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein; st ändert die saubere Cessna.
const LESSONS = [
  { g: 'On three scales' },
  { t: 'Why an aircraft is weighed', s: 'Every calculation starts here', labels: ['Nose scale', 'Left scale', 'Right scale', 'Empty CG'],
    set: { mode: 'c172', view: 'all' },
    b: `<p>This Cessna 172 stands on three scales. Their sum is its mass, and the way the load splits between them gives its <b>centre of gravity</b>.</p><p>The result is the <b>basic empty mass</b> (BEM) with its CG. Every load sheet of this aircraft starts with these two numbers.</p>
<ul><li>No two aircraft of a type weigh the same. Equipment, paint and repairs differ.</li><li>An aircraft gets <b>heavier with age</b>: dirt, moisture, repairs, new equipment.</li><li>An error here is hidden in every flight that follows.</li></ul>`,
    acts: [['view:all', 'Whole aircraft'], ['view:nose', 'Nose scale'], ['view:side', 'From the side']],
    x: 'The <b>basic empty mass</b> includes fixed equipment, unusable fuel and full oil. It comes from <b>weighing</b>, not from the brochure.',
    q: { q: 'Which value is found by weighing the aircraft?', a: ['The basic empty mass and its CG', 'The maximum take-off mass', 'The traffic load', 'The maximum zero fuel mass'], c: 0, why: 'Maximum masses are certified limits. The empty mass and its CG belong to this one aircraft and must be measured.' } },
  { t: 'Read the scales', s: 'Mass from the sum, CG from the split', labels: ['Nose scale', 'Left scale', 'Right scale', 'Empty CG'],
    set: { mode: 'c172', view: 'front', arms: 1, st: { unus: 0 } },
    b: `<p>The blue arrows are the forces of the scales, the red arrow is the weight. The nose carries <b>212 kg</b>, the main wheels <b>268</b> and <b>269 kg</b>. Together: <b>749 kg</b>.</p>
<ul><li>The main wheels carry 72 % of the mass, so the CG lies close to them.</li><li>If the CG moves forward, the nose scale goes up and the main scales go down. The sum stays the same.</li><li>Left and right are nearly equal: sideways, the CG is on the centre line.</li></ul>`,
    acts: [['st:tools=1', '12 kg in the back'], ['st:tools=0', 'Take it out'], ['view:nose', 'Watch the nose scale'], ['view:front', 'All three']],
    x: 'Mass = <b>sum of all readings</b>. More load on the nose wheel means a CG further forward.',
    q: { q: 'A load is moved from the baggage area to the front seat. What do the scales show?', a: ['More on the nose, less on the mains, same total', 'More on all three', 'Less on the nose, more on the mains, same total', 'No change at all'], c: 0, why: 'Moving a load does not change the mass. The CG moves forward, towards the nose wheel.' } },
  { t: 'Arms and the datum', s: 'The nose wheel has a minus sign', labels: ['Datum', 'Nose arm', 'Main arm', 'CG arm'],
    set: { mode: 'c172', view: 'arms', arms: 2, st: { unus: 0 } },
    b: `<p>The pink line is the <b>datum</b>. On the Cessna 172 it is the front face of the firewall. All arms are measured from there, aft is plus.</p><p>The nose wheel is <b>ahead</b> of the datum: its arm is <b>−0.16 m</b>. The main wheels are at <b>+1.47 m</b>.</p>
<ul><li>Moments: 212 × (−0.16) + 537 × 1.47 = <b>755 kgm</b>.</li><li>CG = 755 ÷ 749 = <b>1.01 m</b> aft of the datum.</li><li>The green zone on the ruler is the range the CG may use in flight at low mass.</li></ul>`,
    acts: [['view:arms', 'All arms'], ['view:side', 'From the side'], ['view:ruler', 'The ruler'], ['tab:weigh', 'The weighing sheet']],
    x: 'CG = <b>sum of moments ÷ sum of masses</b>. Arms ahead of the datum are <b>negative</b>. Forgetting the sign is the classic mistake.',
    q: { q: 'Nose wheel 200 kg at −0.20 m, main wheels 500 kg at +1.40 m. Where is the CG?', a: ['0.94 m aft of the datum', '1.06 m aft of the datum', '1.00 m aft of the datum', '0.60 m aft of the datum'], c: 0, why: '(200 × −0.20 + 500 × 1.40) ÷ 700 = (−40 + 700) ÷ 700 = 0.94 m.' } },
  { g: 'Do it right' },
  { t: 'Get it ready', s: 'This one is not', labels: ['Tool box', 'Fuel', 'Missing seat', 'Water and mud'],
    set: { mode: 'c172', view: 'back', st: 'mess' },
    b: `<p>This Cessna rolled in from the rain and went straight onto the scales. The skin is transparent, so you can see what is wrong.</p>
<ul><li>A <b>tool box</b> is in the baggage area. It does not belong to the aircraft.</li><li>The <b>rear seat</b> is in the workshop. It does belong to the aircraft, so it must be back in.</li><li>There is <b>fuel</b> in the tanks, <b>water and mud</b> on the skin.</li><li>Check the aircraft against its <b>equipment list</b>: everything on the list on board, nothing else.</li></ul>`,
    acts: [['st:tools=0', 'Tools out'], ['st:seat=0', 'Seat in'], ['st:fuel=0', 'Drain the fuel'], ['st:wet=0', 'Clean and dry']],
    x: 'Before weighing: aircraft <b>complete, clean</b>, fluids accounted for, in a <b>closed building</b>, scales <b>calibrated and zeroed</b>.',
    q: { q: 'A seat on the equipment list was taken out for repair. What is right?', a: ['Put it back or correct the result for it before use', 'Weigh without it, the seat is not equipment', 'Add 84 kg for the seat', 'Weigh without it and change nothing'], c: 0, why: 'The basic empty mass belongs to the aircraft with its listed equipment. Missing items must be accounted for with mass and arm.' } },
  { t: 'Level the aircraft', s: 'Four degrees move the CG by 7 cm', labels: ['Nose strut', 'Empty CG', 'True CG'],
    set: { mode: 'c172', view: 'side', arms: 1, st: { lev: 0 } },
    b: `<p>On its wheels a Cessna 172 sits about <b>4° nose up</b>. The CG is high above the wheels, so it swings aft and unloads the nose wheel. The sheet then puts the CG <b>7 cm too far aft</b>.</p><p>The mass is right, the CG is wrong.</p>
<ul><li>Lower the nose strut or let air out of the nose tyre until the <b>spirit level</b> is centred.</li><li>Green marker: true empty CG. Violet marker: CG from the scales.</li><li>Too low is wrong as well: then the CG seems too far forward.</li></ul>`,
    acts: [['st:lev=0', 'As it stands'], ['st:lev=1', 'Level'], ['st:lev=1.6', 'Nose too low'], ['view:nose', 'The nose strut']],
    x: 'Weigh the aircraft <b>level</b>, in the attitude given by the manufacturer. A wrong attitude falsifies the <b>CG</b>, not the total mass.',
    q: { q: 'An aircraft is weighed with its nose too high. What is the result?', a: ['Correct mass, CG too far aft', 'Mass too low, correct CG', 'Correct mass, CG too far forward', 'Mass too high, CG too far aft'], c: 0, why: 'The scales still carry the whole weight. But the CG, above the wheels, tilts aft and loads the main wheels more.' } },
  { t: 'Close the door', s: 'Wings do not know they are being weighed', labels: ['Lift', 'Nose scale'],
    set: { mode: 'c172', view: 'wind', arms: 1, st: { wind: 15 } },
    b: `<p>The hangar door is open and 15 kt blow over the wings. They make <b>lift</b>, and the scales show about <b>19 kg too little</b>. The numbers also jump with every gust.</p>
<ul><li>Lift grows with the <b>square</b> of the wind speed: 20 kt give four times as much as 10 kt.</li><li>So weigh in a <b>closed building</b>, with ventilation and heaters off.</li></ul>`,
    acts: [['st:wind=10', '10 kt'], ['st:wind=20', '20 kt'], ['st:wind=0', 'Close the door'], ['view:nose', 'Watch the scale']],
    x: 'Weigh in an <b>enclosed building</b>. Wind over the wings makes the aircraft seem <b>lighter</b>.',
    q: { q: 'Why must an aircraft be weighed in a closed building?', a: ['Air flowing over the wings changes the readings', 'Scales are not allowed to get wet', 'The fuel must not evaporate', 'The temperature must be exactly 15 °C'], c: 0, why: 'Even a light wind makes lift, and gusts make the readings jump.' } },
  { t: 'Tare: what is only on the scale', s: 'Chocks, jacks, blocks', labels: ['Chocks', 'Left scale', 'Right scale'],
    set: { mode: 'c172', view: 'main', st: { chocks: 1 } },
    b: `<p>Orange chocks hold the main wheels. They stand on the scales, so the scales weigh them too: <b>4 kg</b>.</p>
<ul><li>Everything on the scale that is not aircraft is <b>tare</b>. Weigh it alone and subtract it.</li><li>With jacks, the adapters between jack and load cell are tare too.</li><li><b>Release the brakes</b>: a braked wheel can push sideways against the scale.</li></ul>`,
    acts: [['st:sub=1', 'Subtract the tare'], ['st:sub=0', 'Forget it'], ['st:chocks=0', 'Take the chocks away']],
    x: 'Net mass = scale reading − <b>tare</b>.',
    q: { q: 'The scales show 1,240 kg. Chocks of 6 kg stand on them. What is the net mass?', a: ['1,234 kg', '1,246 kg', '1,240 kg', '1,228 kg'], c: 0, why: '1,240 − 6 = 1,234 kg. The chocks do not belong to the aircraft.' } },
  { t: 'Fuel and oil', s: 'Unusable fuel belongs to the aircraft', labels: ['Fuel', 'Empty CG', 'True CG'],
    set: { mode: 'c172', view: 'back', st: { fuel: 1, unus: 0 } },
    b: `<p>Full tanks: 142 kg of usable fuel on the scales. This is not the empty aircraft, so <b>drain it</b>.</p><p>But draining also takes out the last litres that the engine could never use. This <b>unusable fuel</b>, here 8 kg, is part of the basic empty mass and is <b>added again</b> on the sheet.</p>
<ul><li>Other way: fill the tanks completely and subtract the usable fuel with its measured density.</li><li><b>Oil is full</b> for the weighing. It stays in the basic empty mass.</li></ul>`,
    acts: [['st:fuel=1', 'Full tanks'], ['st:fuel=0,unus=0', 'Drained'], ['st:fuel=0,unus=1', 'Add the unusable fuel']],
    x: 'Basic empty mass: <b>with</b> unusable fuel and full oil, <b>without</b> usable fuel.',
    q: { q: 'What is part of the basic empty mass?', a: ['Unusable fuel and full engine oil', 'Usable fuel and full engine oil', 'Neither fuel nor oil', 'The crew and unusable fuel'], c: 0, why: 'Unusable fuel can never be burned and the oil is always on board. Crew belongs to the dry operating mass.' } },
  { t: 'A whole weighing', s: 'From the wash to the result', labels: ['Fuel', 'Tool box', 'Chocks', 'Nose strut', 'Empty CG'],
    set: { mode: 'c172', view: 'prog', prog: 1, play: true },
    b: `<p>Watch it once from start to end: clean, drain, roll onto the scales, release the brakes, level, read, calculate.</p>
<ul><li>The result: <b>757 kg</b>, CG <b>1.01 m</b> aft of the datum.</li><li>The weighing record also lists the equipment on board, the scales and the attitude, so that others can check it.</li><li>Weighing is done by the <b>manufacturer</b> or an <b>approved maintenance organisation</b>, not by the pilot.</li></ul>`,
    acts: [['t:0', 'From the start'], ['t:22', 'Levelling'], ['t:35', 'The result'], ['tab:weigh', 'Do it yourself']],
    x: 'Weighing is accomplished by the <b>manufacturer</b> or by an <b>approved maintenance organisation</b>.',
    q: { q: 'Who may weigh an aircraft used for commercial air transport?', a: ['The manufacturer or an approved maintenance organisation', 'The commander', 'The handling agent', 'Any licensed pilot'], c: 0, why: 'That is what CAT.POL.MAB.100 demands.' } },
  { g: 'Airliners and fleets' },
  { t: 'An airliner on jacks', s: 'Load cells in place of scales', labels: ['Forward jack', 'Left wing jack', 'Right wing jack', 'Empty CG'],
    set: { mode: 'a321', view: 'all', arms: 1 },
    b: `<p>This A321neo hangs on three jacks: one under the forward fuselage, one under each wing. Between jack and aircraft sits a red <b>load cell</b> that measures the force.</p><p>The jack points are 2.74 m and 21.83 m behind the nose. They are <b>fixed points</b> on the structure, so the arms are known exactly.</p>
<ul><li>Forward 3,630 kg, each wing 22,390 kg: the CG is close to the wing jacks.</li><li>Wheels on scales work too. But the shock struts shift the wheels a little, so their arms must be <b>measured each time</b>.</li></ul>`,
    acts: [['view:all', 'All three jacks'], ['view:fwd', 'Forward jack'], ['view:wing', 'Wing jack'], ['view:side', 'From the side']],
    x: 'CG from jacks: same formula, with the arms of the <b>jacking points</b>.',
    q: { q: 'Aircraft of 48,000 kg, jacks at 3 m and 22 m, CG at 20.1 m. What does the forward load cell show?', a: ['4,800 kg', '43,200 kg', '4,147 kg', '9,600 kg'], c: 0, why: 'Moments about the wing jacks: 48,000 × (22 − 20.1) ÷ (22 − 3) = 48,000 × 1.9 ÷ 19 = 4,800 kg.' } },
  { t: 'How often?', s: 'Four years, nine years', labels: ['Your aircraft', 'Allowed range'],
    set: { mode: 'fleet', view: 'all', n: 1, play: true },
    b: `<p>One A321neo on the board. In the middle: mass and CG as weighed. Time runs, and it slowly gets <b>heavier</b>.</p><p>So the operator weighs again: at the latest after <b>4 years</b> if each aircraft has its own mass, after <b>9 years</b> if <b>fleet masses</b> are used.</p>
<ul><li>Also <b>before it enters service</b>. A new aircraft weighed at the factory need not be weighed again, if the records are corrected for changes.</li><li>And whenever the effect of modifications or repairs is <b>not accurately known</b>.</li></ul>`,
    acts: [['y:0', 'Just weighed'], ['y:4', 'After 4 years'], ['y:9', 'After 9 years'], ['play:1', 'Let time run']],
    x: 'Weighing: <b>before entry into service</b>, then every <b>4 years</b> (individual masses) or <b>9 years</b> (fleet masses).',
    q: { q: 'An operator uses individual aircraft masses. After how long must an aircraft be weighed again at the latest?', a: ['4 years', '9 years', '1 year', '5 years'], c: 0, why: 'Four years with individual masses, nine years with fleet masses.' } },
  { t: 'New equipment', s: 'Small parts, long arm', labels: ['Old radios', 'Autopilot servo', 'Empty CG', 'CG before'],
    set: { mode: 'c172', view: 'back', xray: 1, mods: ['radio', 'pilot'], arms: 1 },
    b: `<p>Old radios out: −9 kg at 0.38 m (red). A new autopilot servo in the tail: +5 kg at 3.20 m (green). The mass has hardly changed, but the CG has moved <b>2.2 cm aft</b>.</p>
<ul><li>Known mass and arm: the new values may be <b>calculated</b>.</li><li>Mass and CG must be established again when the changes add up to more than <b>± 0.5 % of the maximum landing mass</b> or <b>± 0.5 % of the MAC</b>.</li><li>Here that is 5.8 kg or 0.7 cm.</li></ul>`,
    acts: [['mods:', 'Before'], ['mods:radio', 'Radios out'], ['mods:radio,pilot', 'Servo in as well'], ['mods:radio,pilot,paint', 'And new paint']],
    x: 'Limits for changes: <b>± 0.5 % of the maximum landing mass</b>, <b>± 0.5 % of the mean aerodynamic chord</b>, added up since the last weighing.',
    q: { q: 'Maximum landing mass 66,000 kg. From which total change of the dry operating mass must mass and CG be established again?', a: ['More than 330 kg', 'More than 660 kg', 'More than 3,300 kg', 'More than 66 kg'], c: 0, why: '0.5 % of 66,000 kg = 330 kg.' } },
  { t: 'One mass for the whole fleet', s: 'If they are nearly alike', labels: ['Allowed range', 'Out of the range'],
    set: { mode: 'fleet', view: 'all', n: 12, yrs: 5.6 },
    b: `<p>Twelve A321neo of one airline. If they are nearly alike, all may use the same <b>fleet mass</b> and fleet CG.</p><p>The green square is the tolerance: <b>± 0.5 % of the maximum landing mass</b> (396 kg) and <b>± 0.5 % of the MAC</b> (2.1 cm). The red ones have drifted out.</p>
<ul><li>An aircraft outside may no longer use the fleet values. It gets its <b>own mass</b>.</li><li>Move the years and see how the fleet spreads.</li></ul>`,
    acts: [['y:0', 'Just weighed'], ['y:5.6', 'After 5½ years'], ['y:9', 'After 9 years'], ['view:top', 'From above']],
    x: 'Fleet mass tolerance: dry operating mass <b>± 0.5 % of the maximum landing mass</b>, CG <b>± 0.5 % of the MAC</b>.',
    q: { q: 'One aircraft of a fleet is 0.7 % of the maximum landing mass heavier than the fleet mass. What follows?', a: ['It is operated with its individual mass', 'It may keep using the fleet mass', 'The whole fleet is grounded', 'Its fuel load is reduced by 0.7 %'], c: 0, why: 'The tolerance is ± 0.5 %. Outside, the aircraft leaves the group and uses its own values.' } },
  { t: 'How many must be weighed?', s: '(n + 51) ÷ 10', labels: ['Weighed', 'Allowed range'],
    set: { mode: 'fleet', view: 'all', n: 12, yrs: 0, sel: 1 },
    b: `<p>For the fleet mass not every aircraft has to be weighed. The blue ones are the smallest allowed number: <b>7 of 12</b>.</p>
<ul><li><b>2 or 3</b> aircraft: all of them.</li><li><b>4 to 9</b>: (n + 3) ÷ 2.</li><li><b>10 or more</b>: (n + 51) ÷ 10.</li><li>Always <b>round up</b>. Choose those that were not weighed for the longest time.</li><li>At most <b>48 months</b> between two fleet evaluations.</li></ul>`,
    acts: [['n:3', '3 aircraft'], ['n:9', '9 aircraft'], ['n:12', '12 aircraft'], ['n:30', '30 aircraft']],
    x: '2–3: <b>n</b>. 4–9: <b>(n + 3) ÷ 2</b>. 10 and more: <b>(n + 51) ÷ 10</b>. Round up.',
    q: { q: 'A fleet has 29 identical aeroplanes. How many must be weighed at least for the fleet mass?', a: ['8', '16', '29', '3'], c: 0, why: '(29 + 51) ÷ 10 = 8.' } },
  { t: 'From empty to dry operating mass', s: 'Pilots 85 kg, cabin crew 75 kg', labels: ['Pilots', 'Cabin crew', 'Catering'],
    set: { mode: 'a321', view: 'crew', jk: 0, crew: 1 },
    b: `<p>The A321neo is back on its wheels. Two pilots, four cabin crew and the trolleys go on board. Now it is ready for the operation: the <b>dry operating mass</b> (DOM).</p>
<ul><li>Pilots <b>85 kg</b> each, cabin crew <b>75 kg</b> each, hand baggage included.</li><li>48,400 + 2 × 85 + 4 × 75 + 1,230 of catering, water and loose equipment = <b>50,100 kg</b>.</li><li>Extra crew baggage must be added, and its position counted for the CG.</li></ul>`,
    acts: [['view:crew', 'The crew'], ['view:side', 'From the side'], ['view:all', 'Whole aircraft']],
    x: 'DOM = BEM + <b>crew, catering, removable equipment</b>. Standard: flight crew <b>85 kg</b>, cabin crew <b>75 kg</b>.',
    q: { q: 'BEM 40,000 kg, 2 pilots, 4 cabin crew, catering 700 kg. What is the DOM with standard masses?', a: ['41,170 kg', '41,190 kg', '41,204 kg', '40,700 kg'], c: 0, why: '40,000 + 2 × 85 + 4 × 75 + 700 = 40,000 + 170 + 300 + 700 = 41,170 kg.' } },
  { g: 'Passengers and bags' },
  { t: 'Where the 84 kg come from', s: 'People on a scale', labels: ['Standard mass', 'Average so far', 'Passenger scale'],
    set: { mode: 'pax', view: 'all', play: true },
    b: `<p>Passengers step on the scale with their hand baggage, just before boarding. Each one drops a block on the wall. Some are light, some heavy, but a clear hill grows.</p><p>Its middle, for all adults on large aircraft, is <b>84 kg</b>.</p>
<ul><li>Men <b>88 kg</b>, women <b>70 kg</b>. With 80 % men that makes 84 kg.</li><li>Holiday charter: <b>76 kg</b>. More women, less hand baggage.</li><li>Children from 2 to under 12: <b>35 kg</b>. Infants on a lap: 0 kg.</li><li>Valid from <b>20 passenger seats</b>; "all adult" from 30 seats.</li></ul>`,
    acts: [['t:0', 'From the start'], ['view:scale', 'At the scale'], ['view:wall', 'The wall'], ['tab:people', 'All standard masses']],
    x: 'All adult <b>84 kg</b>, holiday charter <b>76 kg</b>, child <b>35 kg</b>, infant on a lap <b>0</b>. <b>Hand baggage is included</b>, checked baggage is not.',
    q: { q: 'What does the standard mass of 84 kg include?', a: ['The passenger with clothes and hand baggage', 'The passenger with checked baggage', 'Only the body mass', 'The passenger and an adult seat'], c: 0, why: 'Hand baggage is part of the passenger mass. Checked baggage has its own standard masses.' } },
  { t: 'When is a survey good enough?', s: 'The average calms down', labels: ['Standard mass', 'Average so far'],
    set: { mode: 'pax', view: 'wall', t: 10, play: true }, vals: 1,
    b: `<p>An airline may use its own standard masses if it weighs enough passengers. Watch <b>95 % sure</b> in the values: with a few people the average may be 10 % wrong, after 2,000 it is known to better than 1 %.</p>
<ul><li>At least <b>2,000 passengers</b> on aircraft with 40 seats or more, chosen at random.</li><li>Accuracy: <b>1 %</b> for "all adult", <b>2 %</b> for men or women alone.</li><li>Four times as many people make the error <b>half</b> as large.</li><li>Review the result at least every <b>5 years</b>.</li></ul>`,
    acts: [['t:6', 'After 5'], ['t:21', 'After 19'], ['t:40', 'After 2,000']],
    x: 'A weighing survey must be <b>random</b> and representative of the operation, with <b>at least 2,000</b> passengers (40 seats or more).',
    q: { q: 'A survey is to become twice as accurate. How many passengers must be weighed?', a: ['Four times as many', 'Twice as many', 'Half as many', 'Ten times as many'], c: 0, why: 'The error shrinks with the square root of the number of passengers.' } },
  { t: 'Why small aircraft need more', s: 'Four people are not an average', labels: ['Standard mass', 'With the addition'],
    set: { mode: 'stat', view: 'all', seats: 4, t: 14, play: true },
    b: `<p>Now each block is a whole <b>flight</b>: the average mass of its passengers. With only 4 on board, one heavy group pushes the average up by 10 or 15 kg. With 180 on board, heavy and light even out.</p>
<ul><li>So the standard masses get an addition: <b>+16 kg</b> for 1 to 5 seats, <b>+8 kg</b> for 6 to 9, <b>+4 kg</b> for 10 to 19.</li><li>The red line is 84 kg plus the addition. For 4 people only about 3 % of the flights are beyond it.</li></ul>`,
    acts: [['seats:4', '4 on board'], ['seats:9', '9 on board'], ['seats:19', '19 on board'], ['seats:180', '180 on board']],
    x: 'The <b>fewer seats</b>, the <b>higher</b> the standard mass per person.',
    q: { q: 'Why are the standard passenger masses higher for small aeroplanes?', a: ['In a small group the average scatters more', 'Passengers of small aeroplanes eat more', 'Small aeroplanes have heavier seats', 'Checked baggage is included there'], c: 0, why: 'With few passengers a heavy group is much more likely. The addition covers that risk.' } },
  { t: 'Four people for the Cessna', s: '104 and 86 kg', labels: ['Two men', 'Two women'],
    set: { mode: 'c172', view: 'pax4', pax4: 1 },
    b: `<p>Two men and two women with hand baggage. For <b>1 to 5 seats</b>: men <b>104 kg</b>, women <b>86 kg</b>. Together <b>380 kg</b>, half of what the empty Cessna weighs.</p>
<ul><li>6 to 9 seats: 96 and 78 kg. 10 to 19 seats: 92 and 74 kg.</li><li>No hand baggage in the cabin: <b>minus 6 kg</b> per person.</li><li>Below 10 seats you may also <b>ask</b> for the body mass and add at least <b>4 kg</b> for clothing and <b>6 kg</b> for hand baggage.</li><li>With 19 seats or fewer, checked bags are always <b>weighed</b>.</li></ul>`,
    acts: [['pax4:1', 'With hand baggage'], ['pax4:2', 'Without'], ['view:side', 'From the side']],
    x: '1–5 seats: <b>104 / 86</b>. 6–9: <b>96 / 78</b>. 10–19: <b>92 / 74</b>. Without hand baggage −6 kg. Stated mass: <b>+4 kg and +6 kg</b>, below 10 seats only.',
    q: { q: 'A 4-seat aeroplane, two men and one woman, no hand baggage in the cabin. What is their standard mass?', a: ['276 kg', '294 kg', '252 kg', '288 kg'], c: 0, why: '2 × (104 − 6) + (86 − 6) = 196 + 80 = 276 kg.' } },
  { t: 'When the standard is wrong', s: 'A rugby team is not an average', labels: ['Load sheet', 'Really on board'],
    set: { mode: 'group', view: 'all', grp: 'team' },
    b: `<p>48 rugby players with kit bags. The load sheet says 48 × 84 kg. The platform shows <b>1,234 kg more</b>.</p>
<ul><li>If a group will clearly differ from the standard, use <b>actual masses</b> by weighing, or add an adequate <b>increment</b>.</li><li>Typical cases: sports teams, military with equipment.</li><li>A school class is the opposite: much lighter. This matters too, because the <b>CG</b> and the take-off trim are then wrong.</li></ul>`,
    acts: [['grp:mix', 'A normal mix'], ['grp:team', 'Rugby teams'], ['grp:kids', 'A school class']],
    x: 'Standard masses must <b>not</b> be used blindly: if passengers or bags are expected to deviate significantly, <b>weigh them or add an increment</b>.',
    q: { q: 'A military unit with heavy cabin baggage boards. What must the operator do?', a: ['Use actual masses or add an adequate increment', 'Use the 76 kg of holiday charters', 'Use 84 kg, the standard is always valid', 'Leave the first row empty'], c: 0, why: 'The group clearly differs from the average person behind the standard mass.' } },
  { t: '«Miss» is not a child', s: 'A real case from 2020', labels: ['Load sheet', 'Really on board'],
    set: { mode: 'group', view: 'all', grp: 'miss' },
    b: `<p>July 2020, a Boeing 737 leaves England for Mallorca. The booking system took every "Miss" for a girl. <b>38 women</b>, here in pink, were on the load sheet with <b>35 kg</b> instead of 69 kg.</p>
<ul><li>The aircraft was <b>1,244 kg heavier</b> than its load sheet said.</li><li>The flight stayed within its safe limits. The British investigators still classed it as a <b>serious incident</b>.</li><li>Compare the load sheet with what you see: <b>38 children?</b> A quick look into the cabin would have shown the error.</li></ul>`,
    acts: [['view:all', 'Both columns'], ['view:people', 'The passengers'], ['grp:mix', 'A normal mix']],
    x: 'A load sheet is only as good as its input. The <b>commander</b> must be satisfied with mass and balance before the flight.',
    q: { q: '30 women are entered as children by mistake (35 kg instead of 70 kg). By how much is the real take-off mass higher than on the load sheet?', a: ['1,050 kg', '2,100 kg', '1,470 kg', '350 kg'], c: 0, why: '30 × (70 − 35) = 1,050 kg.' } },
  { t: 'Checked bags', s: '11, 13 and 15 kg', labels: ['Standard mass', 'Average so far', 'Baggage scale'],
    set: { mode: 'bags', view: 'all', reg: 'eur', t: 14, play: true },
    b: `<p>Bags have standard masses too, and they depend on how far people travel. Choose the region and watch the hill move.</p>
<ul><li><b>Domestic</b>, take-off and landing in one state: <b>11 kg</b> per bag.</li><li><b>European region</b>: <b>13 kg</b>. <b>Intercontinental</b>: <b>15 kg</b>. All other: 13 kg.</li><li>Valid from <b>20 passenger seats</b>. With 19 or fewer every bag is weighed.</li><li>A survey for own values needs at least <b>2,000 bags</b>.</li></ul>`,
    acts: [['reg:dom', 'Domestic'], ['reg:eur', 'European region'], ['reg:int', 'Intercontinental'], ['view:belt', 'The belt']],
    x: 'Per checked bag: <b>11</b> domestic, <b>13</b> European region, <b>15</b> intercontinental.',
    q: { q: 'A flight from Zürich to New York with 150 checked bags. Which baggage mass is used?', a: ['2,250 kg', '1,950 kg', '1,650 kg', '3,450 kg'], c: 0, why: 'Intercontinental: 150 × 15 kg = 2,250 kg.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'waegung', open: setupLesson, act, isActive, after: (k, st) => { if (k >= 0 && st === 'Watch' && lessonItems[k].vals && !phone() && document.body.classList.contains('ar-fk-nov')) { const b = $('.ar-fk [data-fk=vals]'); if (b) b.click(); } changed(); } }); }
const stOf = v => v === 'mess' ? WGH.MESS() : Object.assign(WGH.CLEAN(), v || {});
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; Object.assign(S, DEFS(), s, { st: stOf(s.st) }); setMode(s.mode, s.t || 0, s.view, !!s.play); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
const split = c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; }, pairs = v => Object.fromEntries(v.split(',').map(p => { const [a, b] = p.split('='); return [a, +b]; }));
function isActive(c) {
  const [k, v] = split(c); if (k === 'view' || k === 'grp' || k === 'reg') return S[k] === v; if (k === 'st') return !S.prog && Object.entries(pairs(v)).every(([a, b]) => Math.abs(S.st[a] - b) < 0.01); if (k === 'n' || k === 'seats' || k === 'pax4') return S[k] === +v; if (k === 'y') return !S.play && Math.abs((S.t || S.yrs) - +v) < 0.05; if (k === 'mods') return S.mods.join() === v; return false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g), stay = () => { shadowT = 0; runAll(S.t, 0.001); if (LES) LES.refresh(); changed(); syncUi(); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (views().some(q => q[0] === v)) go(v); return; }
  if (k === 'st') { S.prog = 0; Object.assign(S.st, pairs(v)); stay(); return; }
  if (k === 'mods') { S.mods = v ? v.split(',') : []; stay(); return; }
  if (k === 't') { S.t = clamp(+v, 0, TMAX()); S.play = S.mode === 'c172' || S.t < TMAX() - 7; stay(); return; }
  if (k === 'play') { S.t = 0; S.yrs = 0; S.play = true; stay(); return; }
  if (k === 'y') { S.play = false; S.t = 0; S.yrs = +v; stay(); return; }
  if (k === 'n') { S.n = +v; stay(); return; } if (k === 'pax4') { S.pax4 = +v; stay(); return; }
  if (k === 'seats') { S.seats = +v; S.t = 18; S.play = true; applyMode(); go(S.view === 'all' ? 'all' : S.view); stay(); return; }
  if (k === 'grp') { S.grp = v; stay(); return; } if (k === 'reg') { S.reg = v; S.t = 18; S.play = true; stay(); return; }
}
