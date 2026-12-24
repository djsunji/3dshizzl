// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Szene, Zustand und Ansicht ein.
// Inhalt nach ICAO Annex 14 Band I, 2.6 und Attachment A (Überlast), und den Lernzielen 010 (Aerodromes).
const LESSONS = [
  { g: 'Under the wheels' },
  { t: 'Why a runway can be too weak', s: 'The weight goes into the ground', labels: ['Tyre contact', 'Subgrade'],
    set: { mode: 'cut', ac: 'b779', view: 'gear' },
    b: `<p>A loaded 777-9 stands on the runway. The ground in front of the right main gear is dug away, so you can look under the wheels. The colours show the pressure.</p>
<ul><li>Red is high pressure, blue is low. It is highest right under the tyres and fades with depth.</li><li>The top layers are strong. The natural soil at the bottom, the <b>subgrade</b>, is weak.</li><li>If too much pressure reaches the subgrade, it gives way. The runway gets ruts and cracks.</li><li>So every airport has to publish what its pavement can carry, and every aircraft has a number for what it asks for.</li></ul>`,
    acts: [['press:1', 'Show the pressure'], ['press:0', 'Hide it'], ['view:soil', 'Closer'], ['view:all', 'Whole aircraft']],
    x: 'The pavement spreads the wheel loads until the subgrade can carry them. Pavement strength is reported for aircraft with an apron mass above 5 700 kg.',
    q: { q: 'What does the pavement of a runway do with the wheel loads?', a: ['It spreads them until the subgrade can carry them', 'It carries them alone, the subgrade is not loaded', 'It passes them on unchanged', 'It turns them into heat'], c: 0, why: 'The layers make the loaded area larger with depth. The subgrade carries what is left.' } },
  { t: 'Flexible: many layers', s: 'Asphalt on crushed stone', labels: ['Asphalt', 'Base course', 'Subbase'],
    set: { mode: 'cut', ac: 'b779', type: 'F', view: 'soil', press: false },
    b: `<p>This is a <b>flexible</b> pavement, code letter <b>F</b>. Look at the layers from top to bottom.</p>
<ul><li><b>Asphalt</b>: closes the surface and takes the tyre pressure.</li><li><b>Base course</b>: crushed stone. <b>Subbase</b>: gravel.</li><li>Each layer is weaker and cheaper than the one above, because less pressure reaches it.</li><li>The pavement bends a little under each wheel. Make it thicker and watch the subgrade.</li></ul>`,
    acts: [['press:1', 'Show the pressure'], ['th:0.6', '60 cm thick'], ['th:1', '100 cm'], ['th:1.6', '160 cm'], ['press:0', 'Layers only']],
    x: 'Flexible pavement (F): asphalt surface on base and subbase. It spreads the load layer by layer.',
    q: { q: 'Which letter in a PCR code stands for an asphalt runway on crushed stone?', a: ['F', 'R', 'A', 'W'], c: 0, why: 'F is flexible, R is rigid. A is a subgrade category and W a tyre pressure category.' } },
  { t: 'Rigid: a stiff concrete slab', s: 'One slab does the work', labels: ['Concrete slab', 'Joint', 'Subgrade'],
    set: { mode: 'cut', ac: 'b779', type: 'R', view: 'soil' },
    b: `<p>Now the runway is <b>rigid</b>, code letter <b>R</b>. A concrete slab about 40 cm thick lies on a thin base. Compare the colours with asphalt.</p>
<ul><li>The slab is so stiff that it spreads the load over a very wide area. The subgrade sees little pressure.</li><li>Instead the <b>slab itself bends</b>. The underside is pulled, and concrete is weak in tension. That is where cracks start.</li><li>The slabs are separated by <b>joints</b>, so that they can expand in the heat. Steel bars pass the load to the next slab.</li></ul>`,
    acts: [['type:R', 'Rigid'], ['type:F', 'Flexible'], ['slab:0.25', '25 cm slab'], ['slab:0.4', '40 cm slab'], ['view:cross', 'Cross-section']],
    x: 'Rigid pavement (R): concrete slab. The critical point is the bending stress at the bottom of the slab, not the pressure on the subgrade.',
    q: { q: 'What limits the strength of a rigid pavement?', a: ['The bending stress in the concrete slab', 'The thickness of the asphalt', 'The friction of the surface', 'The tyre tread'], c: 0, why: 'The stiff slab carries the load by bending. The tension at its underside decides.' } },
  { t: 'The soil has a letter', s: 'Subgrade A, B, C or D', labels: ['Subgrade'],
    set: { mode: 'cut', ac: 'b779', type: 'F', sub: 'A', view: 'soil' },
    b: `<p>Under every runway lies natural soil. Go from strong ground to soft ground and watch the ACR in the value card.</p>
<ul><li><b>A High</b>: E 150 MPa or more. <b>B Medium</b>: 100 to 150. <b>C Low</b>: 60 to 100. <b>D Ultra low</b>: below 60.</li><li>E is the <b>modulus of elasticity</b>: how much the soil resists being squeezed.</li><li>The softer the soil, the more harm the same aircraft does. A full 777-9 has 590 on A and 1,280 on D.</li><li>The letters are the same for flexible and rigid pavements.</li></ul>`,
    acts: [['sub:A', 'A High'], ['sub:B', 'B Medium'], ['sub:C', 'C Low'], ['sub:D', 'D Ultra low'], ['view:soil', 'Look at the soil']],
    x: 'Subgrade categories: A high, B medium, C low, D ultra low. In the ACR-PCR method they are defined by the modulus E, the same for F and R.',
    q: { q: 'A PCR code contains the letter D for the subgrade. What does that mean?', a: ['The soil under the pavement has ultra low strength', 'The pavement is damaged', 'The runway is for daytime use only', 'The tyre pressure is limited to a low value'], c: 0, why: 'A is the strongest category and D the weakest.' } },
  { t: 'Near the top, far below', s: 'Tyre pressure or total weight', labels: ['Tyre contact', 'Subgrade'],
    set: { mode: 'cut', ac: 'b779', type: 'F', sub: 'B', view: 'cross' },
    b: `<p>The cut now runs across the runway. Look at the two wheels side by side. At the top each tyre has its own bulb. Deeper down the bulbs melt into one.</p>
<ul><li><b>Near the surface</b> only the <b>tyre pressure</b> counts. The asphalt has to stand it.</li><li><b>Deep down</b> the <b>whole gear</b> counts. The soil cannot tell the wheels apart any more.</li><li>So more wheels help, but only if they stand far enough apart.</li><li>That is why the PCR code has one number for the strength and an extra letter for the tyre pressure.</li></ul>`,
    acts: [['ac:a321', 'A321neo, 2 wheels'], ['ac:a359', 'A350-900, 4 wheels'], ['ac:b779', '777-9, 6 wheels'], ['view:soil', 'Along the runway'], ['view:cross', 'Across the runway']],
    x: 'Tyre pressure stresses the surface layer. Gear load and wheel arrangement stress the subgrade.',
    q: { q: 'Which layer is stressed most by a high tyre pressure?', a: ['The surface layer', 'The subgrade', 'The subbase', 'All layers the same'], c: 0, why: 'With depth the load of all wheels mixes. The tyre pressure is only felt near the top.' } },
  { g: 'ACR: what the aircraft asks for' },
  { t: 'One wheel stands for all', s: 'How the ACR is made', labels: ['Single wheel', 'Subgrade'],
    set: { mode: 'cut', ac: 'b779', type: 'F', sub: 'B', view: 'gear' },
    b: `<p>Six wheels, four wheels, two wheels: how can one number compare them? Replace the gear by one single wheel and look at the colours again.</p>
<ul><li>The method looks for a <b>single wheel</b> that would need the <b>same pavement</b> as the whole gear. Its tyre pressure is always <b>1.50 MPa</b>.</li><li>For a full 777-9 on flexible pavement and soil B this wheel carries <b>32.5 t</b>. A real wheel of the 777-9 carries 27.7 t.</li><li><b>ACR</b> = 2 × this load in hundreds of kilograms: 2 × 325 = <b>650</b>.</li><li>ACR means <b>Aircraft Classification Rating</b>. The manufacturer publishes it, you look it up.</li></ul>`,
    acts: [['single:1', 'Single wheel'], ['single:0', 'Real gear'], ['ac:a321', 'A321neo'], ['ac:b779', '777-9'], ['view:soil', 'Closer']],
    x: 'ACR = twice the derived single wheel load in hundreds of kg, at a standard tyre pressure of 1.50 MPa.',
    q: { q: 'An aircraft has an ACR of 500. Which derived single wheel load is behind it?', a: ['25 000 kg', '50 000 kg', '5 000 kg', '500 000 kg'], c: 0, why: 'Half of 500 is 250, and 250 hundreds of kilograms are 25 000 kg.' } },
  { t: 'One aircraft, eight numbers', s: 'Two pavements times four soils', labels: ['none'],
    set: { mode: 'bars', set: 'eight', ac: 'b779', view: 'all' },
    b: `<p>These are all ACRs of one aircraft at its maximum mass. The left four are for flexible pavement, the right four for rigid. The block below shows the soil.</p>
<ul><li>Each aircraft has <b>eight</b> values: F and R, each with A, B, C and D.</li><li>You need the one that fits the runway. For a code with <b>R</b> and <b>B</b> you read the ACR for R and B.</li><li>The values climb from A to D. With six-wheel gears the step to soil D is very large on flexible pavement.</li></ul>`,
    acts: [['ac:b732', '737-200'], ['ac:a321', 'A321neo'], ['ac:b779', '777-9'], ['ac:a388', 'A380-800']],
    x: 'The ACR depends on the pavement type and the subgrade category. Always read the ACR for the same two letters as in the PCR.',
    q: { q: 'A runway has the code PCR 740/F/C/X/T. Which ACR do you compare with it?', a: ['The one for flexible pavement and subgrade C', 'The one for rigid pavement and subgrade C', 'The highest of all eight values', 'The average of the four flexible values'], c: 0, why: 'Pavement type and subgrade category of ACR and PCR must match.' } },
  { t: 'Heavier is not always harder', s: 'Seven aircraft side by side', labels: ['none'],
    set: { mode: 'bars', set: 'fleet', type: 'R', sub: 'A', view: 'all' },
    b: `<p>Seven aircraft at their maximum mass, on concrete over strong soil. In front of each bar stand the main wheels of one side. Compare the A321neo with the A380.</p>
<ul><li>The A380 is almost <b>six times</b> as heavy. Yet the numbers are nearly the same: 660 and 650.</li><li>The A380 spreads its mass over <b>20 main wheels</b>. The A321neo has only four, and each carries 23 t.</li><li>What counts is the load <b>per wheel</b>, the <b>distance</b> between the wheels and the tyre pressure.</li></ul>`,
    acts: [['ts:RA', 'Rigid, soil A'], ['ts:FA', 'Flexible, soil A'], ['ts:RB', 'Rigid, soil B'], ['ts:FB', 'Flexible, soil B']],
    x: 'A larger aircraft does not automatically need a stronger runway. Number and spacing of the wheels decide as well as the mass.',
    q: { q: 'Why can an A380 have about the same ACR as an A321neo?', a: ['Its mass is spread over many more wheels', 'Its tyres have a much lower pressure of 0.5 MPa', 'Its wings carry part of the mass on the ground', 'The ACR ignores the mass'], c: 0, why: 'The A380 has 20 main wheels instead of four. The load per wheel is similar.' } },
  { t: 'Soft soil changes the order', s: 'When wheels stand too close', labels: ['none'],
    set: { mode: 'bars', set: 'fleet', type: 'F', sub: 'A', view: 'all' },
    b: `<p>The same seven aircraft on asphalt. Start with strong soil A, then change to soft soil D. Watch the 777-9.</p>
<ul><li>On soil A the A350-900 has the highest value with 700. The 777-9 has only 590.</li><li>On soil D the 777-9 is far ahead with <b>1,280</b>.</li><li>Soft soil needs a thick pavement. Deep down the loads of the six wheels overlap, as you saw in the cut.</li><li>So never take a value from the wrong column. The difference can be more than double.</li></ul>`,
    acts: [['ts:FA', 'Soil A'], ['ts:FB', 'Soil B'], ['ts:FC', 'Soil C'], ['ts:FD', 'Soil D']],
    x: 'On weak subgrades the wheels of a bogie act together, so the ACR of multi-wheel gears rises strongly from A to D.',
    q: { q: 'Why does the ACR of a 777-9 rise so much on weak soil?', a: ['The loads of its six wheels overlap deep in the ground', 'Its tyre pressure rises on weak soil', 'Its mass is higher there', 'Its wheels sink into the asphalt'], c: 0, why: 'A thick pavement is needed, and at that depth the bulbs of all wheels have merged.' } },
  { t: 'Less mass, lower ACR', s: 'The same aircraft, half empty', labels: ['none'],
    set: { mode: 'bars', set: 'fleet', type: 'F', sub: 'B', view: 'all' },
    b: `<p>So far all aircraft were at their maximum mass. Take fuel and load away and the bars shrink.</p>
<ul><li>The manufacturer publishes the ACR for the <b>maximum mass</b> and for a <b>low mass</b>. Between them you <b>interpolate</b>.</li><li>So a flight with little fuel may use a runway that is too weak for the full aircraft.</li><li>Use the <b>actual</b> mass, for landing the landing mass.</li></ul>`,
    acts: [['u:1', 'Maximum mass'], ['u:0.5', 'Halfway'], ['u:0', 'Low mass'], ['tab:acr', 'Use the slider']],
    x: 'The ACR varies with mass. For a mass between the published values, interpolate.',
    q: { q: 'An aircraft has an ACR of 600 at 250 t and 400 at 170 t. About which ACR does it have at 210 t?', a: ['500', '600', '400', '550'], c: 0, why: '210 t lies halfway between 170 t and 250 t, so the value lies halfway between 400 and 600.' } },
  { g: 'PCR: what the pavement offers' },
  { t: 'Read the code', s: 'Five parts, always in this order', labels: ['none'],
    set: { mode: 'check', ac: 'a321', pcr: 760, type: 'R', sub: 'B', ty: 'W', ev: 'T', part: 'pcr', view: 'board' },
    b: `<p>PCR means <b>Pavement Classification Rating</b>. You find it in the AIP with the runway data. The sign shows a full code. Go through the parts.</p>
<ul><li><b>760</b>: the strength. The number alone is worth nothing without the letters.</li><li><b>R</b>: rigid pavement. <b>F</b> would be flexible.</li><li><b>B</b>: medium subgrade.</li><li><b>W</b>: no limit for the tyre pressure.</li><li><b>T</b>: found by a technical evaluation.</li><li>In some AIPs the slashes are left out: PCR 760 RBWT.</li></ul>`,
    acts: [['part:pcr', '760'], ['part:type', 'R'], ['part:sub', 'B'], ['part:ty', 'W'], ['part:ev', 'T']],
    x: 'Order of the PCR code: number, pavement type, subgrade strength, maximum tyre pressure, evaluation method.',
    q: { q: 'What does the third part of PCR 760/R/B/W/T tell you?', a: ['The subgrade has medium strength', 'The pavement is flexible', 'The tyre pressure is medium', 'Two aircraft may use it at once'], c: 0, why: 'The order is number, pavement type, subgrade, tyre pressure, method. B is the medium subgrade.' } },
  { t: 'The rule: ACR up to PCR', s: 'Compare two numbers', labels: ['none'],
    set: { mode: 'check', ac: 'b789', pcr: 740, type: 'F', sub: 'B', ty: 'W', ev: 'T', view: 'all' },
    b: `<p>The 787-9 stands on a runway with PCR 740/F/B/W/T. The ground under it is green: it may use the runway without restriction. Now try others.</p>
<ul><li><b>ACR lower than or equal to PCR</b>, and the tyre pressure within the letter: <b>unrestricted operations</b>.</li><li>The 787-9 has 660 for F and B. 660 is less than 740.</li><li>With the code 740/R/B/W/T the same aircraft needs 860. The same number, but a different letter, and the answer turns to no.</li></ul>`,
    acts: [['type:F', '740/F/B/W/T'], ['type:R', '740/R/B/W/T'], ['ac:a321', 'A321neo'], ['ac:b789', '787-9'], ['ac:b779', '777-9']],
    x: 'ACR ≤ PCR: unrestricted operations, provided the tyre pressure is within the limit.',
    q: { q: 'Runway: PCR 700/F/A/W/T. Aircraft: ACR 700 for F and A. What applies?', a: ['It may use the runway without restriction', 'It may not use the runway', 'It needs an exemption each time', 'It may only land, not take off'], c: 0, why: 'The ACR may be equal to the PCR.' } },
  { t: 'The letter for the tyres', s: 'W, X, Y or Z', labels: ['none'],
    set: { mode: 'check', ac: 'a359', pcr: 900, type: 'F', sub: 'B', ty: 'W', ev: 'T', part: 'ty', view: 'all' },
    b: `<p>The PCR of 900 is high enough for the A350-900. Its tyres have 1.71 MPa, about 248 psi. Change the fourth letter of the code.</p>
<ul><li><b>W</b> unlimited. <b>X</b> high, up to <b>1.75</b> MPa. <b>Y</b> medium, up to <b>1.25</b> MPa. <b>Z</b> low, up to <b>0.50</b> MPa.</li><li>With X it still fits. With Y it does not, even though the ACR is fine.</li><li>High tyre pressure harms <b>thin or soft asphalt</b>. Concrete stands almost any tyre pressure.</li></ul>`,
    acts: [['ty:W', 'W'], ['ty:X', 'X'], ['ty:Y', 'Y'], ['ty:Z', 'Z'], ['view:gear', 'Look at the tyres']],
    x: 'Tyre pressure: W unlimited, X 1.75 MPa, Y 1.25 MPa, Z 0.50 MPa. Both the ACR and the tyre pressure must fit.',
    q: { q: 'Runway: PCR 800/F/B/Y/T. Aircraft: ACR 600 for F and B, tyre pressure 1.45 MPa. May it operate without restriction?', a: ['No, the tyre pressure is above 1.25 MPa', 'Yes, the ACR is below the PCR', 'No, the ACR is too low', 'Yes, Y allows up to 1.75 MPa'], c: 0, why: 'Y limits the tyre pressure to 1.25 MPa. Both conditions must be met.' } },
  { t: 'Tested or tried', s: 'The last letter: T or U', labels: ['none'],
    set: { mode: 'check', ac: 'b732', pcr: 400, type: 'F', sub: 'C', ty: 'Y', ev: 'U', part: 'ev', view: 'board' },
    b: `<p>The last letter tells you where the number comes from.</p>
<ul><li><b>T</b>, technical evaluation: engineers have measured the layers and calculated the strength for the real traffic.</li><li><b>U</b>, using aircraft experience: certain aircraft have used the runway regularly and it has held.</li><li>U says less. It proves that the runway carries what it knows, and not what else it could carry.</li><li>For the pilot the comparison stays the same.</li></ul>`,
    acts: [['ev:U', 'U experience'], ['ev:T', 'T technical'], ['view:all', 'See the aircraft'], ['view:board', 'See the code']],
    x: 'T: technical evaluation. U: using aircraft experience.',
    q: { q: 'What does U at the end of a PCR code mean?', a: ['The strength was found from experience with the aircraft that use it', 'The runway is unpaved', 'The strength is unknown', 'The tyre pressure is unlimited'], c: 0, why: 'U stands for using aircraft experience. Unlimited tyre pressure is W.' } },
  { t: 'Too heavy: what now?', s: 'Find the mass that fits', labels: ['none'],
    set: { mode: 'check', ac: 'b779', pcr: 760, type: 'R', sub: 'B', ty: 'W', ev: 'T', view: 'all' },
    b: `<p>A full 777-9 with an ACR of 1,040 stands on PCR 760/R/B/W/T. The ground is red. Take mass away until it turns green.</p>
<ul><li>At about <b>294 t</b> the ACR has come down to 760. That costs about 58 t of fuel or load.</li><li>In the tab <b>PCR</b> you see the highest mass that fits.</li><li>If that is not enough, the operator can ask the airport for an <b>overload</b> permission, or choose another airport.</li></ul>`,
    acts: [['u:1', '352 t'], ['u:0.7', '294 t'], ['u:0.6', '275 t'], ['tab:pcr', 'Highest mass']],
    x: 'If the ACR is above the PCR, reduce the mass or get permission from the aerodrome operator.',
    q: { q: 'Your ACR is above the PCR. Which measure lowers the ACR?', a: ['Less fuel or load', 'A higher flap setting', 'More tyre pressure', 'A longer take-off run'], c: 0, why: 'The ACR depends on the mass. Flaps and take-off run do not change it, and more tyre pressure does not help.' } },
  { t: 'Small aircraft, simple rule', s: 'Up to 5 700 kg', labels: ['none'],
    set: { mode: 'light', view: 'all' },
    b: `<p>A Cessna 172 stands in front of a different sign. For light aircraft there is no PCR code.</p>
<ul><li>If a pavement is meant for aircraft with an apron mass of <b>5 700 kg or less</b>, two limits are reported: the <b>mass</b> and the <b>tyre pressure</b>.</li><li>Example: <b>4 800 kg/0.60 MPa</b>.</li><li>The Cessna 172 has 1 157 kg and about 0.3 MPa. It fits easily.</li></ul>`,
    acts: [['view:board', 'Read the sign'], ['view:all', 'See the aircraft']],
    x: 'Pavements for aircraft of 5 700 kg apron mass or less: maximum allowable mass and maximum allowable tyre pressure, for example 4 800 kg/0.60 MPa.',
    q: { q: 'How is the strength of a pavement for aircraft up to 5 700 kg reported?', a: ['Maximum mass and maximum tyre pressure', 'With a PCR and four letters', 'With the ACR of the largest aircraft', 'It is not reported at all'], c: 0, why: 'The PCR code is only used for pavements for aircraft above 5 700 kg.' } },
  { g: 'Life of a runway' },
  { t: 'Every pass counts', s: 'A runway is used up slowly', labels: ['Wheel path'],
    set: { mode: 'life', view: 'road', over: 0, share: 0.05, t: 0, play: 1 },
    b: `<p>Time runs fast: two years pass every second. All aircraft here have an ACR equal to the PCR. Watch the wheel paths of the asphalt.</p>
<ul><li>No single pass breaks the runway. Each one uses up a <b>tiny part</b> of its life.</li><li>Engineers add up all parts. When the sum reaches <b>100 %</b>, the runway is used up and has to be renewed.</li><li>Here that takes 20 years with five passes a day.</li><li>So PCR is not a breaking limit. It is the strength for a <b>planned life</b>.</li></ul>`,
    acts: [['t:0', 'New runway'], ['yr:10', 'After 10 years'], ['yr:20', 'After 20 years'], ['view:cross', 'Look inside'], ['view:road', 'From above']],
    x: 'Pavement damage adds up with every movement. The PCR belongs to a traffic mix and a design life, not to a single breaking load.',
    q: { q: 'What happens when an aircraft with an ACR slightly above the PCR rolls over the runway once?', a: ['It uses up a little more of the runway life', 'The runway breaks at once', 'Nothing, one pass never does any damage', 'The PCR rises'], c: 0, why: 'Damage builds up over many passes. A slightly higher load shortens the life a little.' } },
  { t: 'Overload: 10 % and 5 %', s: 'When a little too much is allowed', labels: ['Wheel path'],
    set: { mode: 'life', view: 'road', over: 0.1, share: 0.05, t: 0, play: 1 },
    b: `<p>Now one pass in twenty comes from an aircraft whose ACR is 10 % above the PCR. Compare the life of the runway with larger overloads.</p>
<ul><li><b>ACR up to 10 % above the PCR</b>: occasional movements should do no harm. This holds for flexible and rigid pavements.</li><li>Such movements should stay at about <b>5 % of all movements in a year</b>, not counting light aircraft.</li><li>In this model that costs one year out of 20. With 50 % overload the life drops to 9 years.</li><li>The <b>aerodrome operator</b> decides, not the pilot.</li></ul>`,
    acts: [['over:0', 'No overload'], ['over:0.1', '10 % overload'], ['over:0.25', '25 %'], ['over:0.5', '50 %'], ['yr:20', 'After 20 years']],
    x: 'Overload guidance in Annex 14: ACR not more than 10 % above PCR, overload movements about 5 % of the annual movements. Under the old ACN-PCN method rigid pavements only had 5 % overload.',
    q: { q: 'PCR 600. Up to which ACR are occasional overload movements normally acceptable?', a: ['660', '630', '720', '900'], c: 0, why: '10 % of 600 is 60, so the limit is 660.' } },
  { t: 'When overload is never a good idea', s: 'Damage, thaw and water', labels: ['Subgrade', 'Wheel path'],
    set: { mode: 'life', view: 'cross', over: 0.1, share: 0.05, wet: true, t: 0, play: 1 },
    b: `<p>The soil is soaked with water. The same traffic runs over it. Compare it with dry soil and watch the ruts.</p>
<ul><li>Water makes the subgrade <b>soft</b>. After frost it is worst: the ice melts from the top, and the water cannot drain away.</li><li>No overload during <b>thaw</b>, or when water has weakened the ground.</li><li>No overload on a pavement that already shows <b>cracks or ruts</b>.</li><li>The airport checks the pavement regularly when it allows overloads.</li></ul>`,
    acts: [['wet:1', 'Soaked soil'], ['wet:0', 'Dry soil'], ['yr:10', 'After 10 years'], ['view:road', 'From above']],
    x: 'No overload movements on pavements with signs of distress or failure, during thaw after frost, or when water weakens the pavement or its subgrade.',
    q: { q: 'In which season is a runway most sensitive to overload?', a: ['During the thaw after a period of frost', 'In deep frost', 'In dry summer weather', 'In dry autumn weather'], c: 0, why: 'Meltwater is trapped in the ground and makes the subgrade soft. Deep frozen ground is hard.' } },
  { g: 'Use it' },
  { t: 'Check the whole way', s: 'Runway, taxiway and apron', labels: ['Runway', 'Taxiway A', 'Main apron', 'Taxiway B', 'Old apron'],
    set: { mode: 'route', ac: 'b779', rt: 'a', view: 'all', t: 0, play: 1 },
    b: `<p>The full 777-9 may use the runway. It rolls to the main apron, and there it has to stop. Every surface has its own code. Try other ways and other aircraft.</p>
<ul><li>Runway 740/F/B: the 777-9 needs 650. Fine. Main apron <b>900/R/B</b>: it needs <b>1,040</b>. Too much.</li><li>Taxiway B is weaker than the runway, with 560/F/B.</li><li>Check <b>all</b> surfaces on your way: runway, taxiways and stand. The weakest one decides.</li><li>An aircraft that stands or rolls slowly loads the ground longer. That is why aprons are often concrete.</li></ul>`,
    acts: [['ac:b779', '777-9'], ['ac:b789', '787-9'], ['ac:a321', 'A321neo'], ['rt:a', 'Via taxiway A'], ['rt:b', 'Via taxiway B']],
    x: 'PCRs are published for runways, taxiways and aprons. Compare the ACR with each surface you use, each time with the matching letters.',
    q: { q: 'The runway carries your aircraft. What else do you check?', a: ['The PCR of the taxiways and the apron you will use', 'Nothing, taxiways are always as strong as the runway', 'Only the PCR of the other runway', 'Only the width of the taxiway'], c: 0, why: 'Taxiways and aprons can be weaker or have a different pavement type.' } },
  { t: 'The old names: ACN and PCN', s: 'What has changed', labels: ['none'],
    set: { mode: 'check', ac: 'a321', pcr: 740, type: 'F', sub: 'B', ty: 'W', ev: 'T', view: 'board' },
    b: `<p>Until recently the numbers were called <b>ACN</b> and <b>PCN</b>. ICAO replaced them on <b>28 November 2024</b> by ACR and PCR.</p>
<ul><li>The rule and the five parts of the code are the same. The calculation is new and fits modern gears better.</li><li>The numbers are about <b>ten times as large</b>: a PCN looks like 85 F/C/W/U, a PCR like 790 F/C/W/U.</li><li><b>Never compare</b> an ACR with a PCN, or an ACN with a PCR.</li><li>EASA states may change later, so you can still meet a PCN in an AIP. Then use the ACN.</li></ul>`,
    acts: [['view:board', 'Read the code'], ['view:all', 'See the aircraft'], ['tab:pcr', 'Build your own code']],
    x: 'ACN-PCN was replaced by ACR-PCR (ICAO: 28 November 2024). Do not mix the two methods. Only compare ACR with PCR and ACN with PCN.',
    q: { q: 'The AIP still gives PCN 85/F/C/W/T. Which aircraft value do you need?', a: ['The ACN for flexible pavement and subgrade C', 'The ACR for flexible pavement and subgrade C', 'The ACR divided by two', 'The derived single wheel load'], c: 0, why: 'A PCN belongs to the old method and may only be compared with an ACN.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'runway-strength', open: openLesson, act, isActive }); }
function openLesson(k) {
  const s = LESSONS.filter(x => x.t)[k].set, d = (n, v) => s[n] === undefined ? v : s[n];
  Object.assign(S, { ac: d('ac', 'b779'), u: d('u', 1), single: false, press: d('press', true), th: 1.0, slab: 0.4, type: d('type', 'F'), sub: d('sub', 'B'), pcr: d('pcr', 740), ty: d('ty', 'W'), ev: d('ev', 'T'), part: d('part', ''), set: d('set', 'fleet'), sheet: false, over: d('over', 0), share: d('share', 0.05), wet: d('wet', false), rt: d('rt', 'a') });
  setMode(s.mode, s.t || 0, s.view); S.play = !!s.play; syncUi();
}
