// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Aufgabe, Werte, Ansicht und Schritt ein.
const SHOW = {
  calc: [{ flip: 0, th: 0, t: 'Slide rule side: numbers, units, air data' }], open: [{ flip: 0, ex: 1, th: 25, t: 'A fixed scale below, a turning disc with windows above' }],
  wind: [{ flip: 1, th: 0, s: 120, sd: 'L', t: 'Wind side: a ring, a clear window and a slide' }], openw: [{ flip: 1, ex: 1, th: 0, s: 120, sd: 'L', t: 'The slide runs under the ring' }],
  ten: [{ flip: 0, th: 0, t: 'Both rings show the same numbers', m: [rim(A(12), '12', '12', 'read')] }], div: [{ flip: 0, th: 0, t: '10 to 15: each small line is 0.1', m: [rim(A(12.4), '12.4', '12.4', 'read')] }], div2: [{ flip: 0, th: 0, t: '15 to 30: each small line is 0.2', m: [rim(A(17.8), '17.8', '17.8', 'read')] }], div3: [{ flip: 0, th: 0, t: '30 to 60: each small line is 0.5', m: [rim(A(42.5), '42.5', '42.5', 'read')] }], div4: [{ flip: 0, th: 0, t: '60 to 100: each small line is 1', m: [rim(A(83), '83', '83', 'read')] }],
};
const LESSONS = [
  { g: 'Two rings of numbers' },
  { t: 'Two sides, two jobs', s: 'What is on the flight computer', set: { show: 'calc', view: 'face' },
    b: `<p>This is a flight computer like the <b>CRP-5</b>. It has no battery, only scales that move against each other. One side is a <b>circular slide rule</b> for time, fuel, units and air data. The other side is for the <b>wind</b>.</p>
<ul><li>Open it: under the turning disc lies a fixed plate. The windows in the disc show parts of it.</li><li>On the wind side a slide moves under a clear ring.</li></ul>`,
    acts: [['show:calc', 'Slide rule side'], ['show:open', 'Open it'], ['show:wind', 'Wind side'], ['show:openw', 'Open the wind side']],
    x: 'You may bring a mechanical flight computer to the exam. Practise with the one you own: the marks sit in slightly different places on each make.',
    q: { q: 'Which side do you use for litres into US gallons?', a: ['The circular slide rule', 'The wind side with the low speed slide', 'The wind side with the squared grid', 'Either side'], c: 0, why: 'Units are ratios, and the slide rule does ratios.' } },
  { t: 'Adding lengths multiplies', s: 'The disc, rolled out straight', set: { task: 'mult', v: { a: 2, b: 3 }, view: 'strip' },
    b: `<p>Roll the two rings out and you get two rulers. The numbers are not evenly spaced: the place of each number is its <b>logarithm</b>. Put the length of 2 and the length of 3 one after the other and you stand at <b>6</b>.</p>
<ul><li>Turning the disc moves the inner ruler. That adds a length, so it multiplies.</li><li>4 × 5 runs off the right end and comes back on the left. On a circle you do not notice.</li></ul>`,
    acts: [['in:a=2,b=3', '2 × 3'], ['in:a=1.5,b=4', '1.5 × 4'], ['in:a=4,b=5', '4 × 5'], ['view:strip', 'Rolled out'], ['view:face', 'As a disc']],
    x: 'One full turn is a factor of 10. That is why the scale starts again at 10.',
    q: { q: 'Why does turning the disc multiply?', a: ['The scale is logarithmic, and adding logarithms multiplies', 'The two rings have different sizes', 'The numbers are evenly spaced', 'The gears inside multiply'], c: 0, why: 'log 2 + log 3 = log 6. The disc adds the lengths.' } },
  { t: 'Read the small lines', s: 'The value of a line changes', set: { show: 'div', view: 'read' },
    b: `<p>The numbers get closer together as you go round, so the small lines change their value. Between 10 and 15 a line is <b>0.1</b>, later 0.2, 0.5 and 1.</p>
<ul><li>Count the lines between two numbers before you read.</li><li>You can read about three digits. More is not there.</li></ul>`,
    acts: [['show:div', '10 to 15'], ['show:div2', '15 to 30'], ['show:div3', '30 to 60'], ['show:div4', '60 to 100'], ['show:ten', 'Whole disc', 1]],
    x: 'Exam answers are far enough apart for the accuracy of the computer. If two answers are very close, calculate.',
    q: { q: 'Between 15 and 16 there are 4 small lines, so 5 gaps. What is one line worth?', a: ['0.2', '0.1', '0.5', '1'], c: 0, why: '1 divided into 5 gaps is 0.2.' } },
  { t: 'You place the decimal point', s: 'The scale only knows digits', set: { task: 'dist', v: { gs: 120, t: 6 }, view: 'read' },
    b: `<p>The 12 on the ring can be 1.2, 12, 120 or 1,200. The computer gives the <b>digits</b>. The size comes from your head.</p>
<ul><li>120 kt for 6 min: the disc shows 12. An hour gives 120 NM, a tenth of an hour gives <b>12 NM</b>.</li><li>At 60 min the same digits mean 120 NM.</li></ul>`,
    acts: [['in:gs=120,t=6', '6 min'], ['in:gs=120,t=60', '60 min'], ['in:gs=120,t=30', '30 min'], ['view:read', 'Close up'], ['view:face', 'Whole side']],
    x: 'Estimate first, then turn. A wrong answer in the exam often has the right digits and a wrong zero.',
    q: { q: '95 kt for 40 min. The disc shows 63.3. What is the distance?', a: ['63.3 NM', '6.33 NM', '633 NM', '0.63 NM'], c: 0, why: '40 min is two thirds of an hour, so a bit more than 60 NM.' } },
  { g: 'Time, distance and fuel' },
  { t: 'One setting holds the whole flight', s: 'From Linate to Zurich', set: { task: 'time', v: { d: 124, gs: 110 }, view: 'fly' },
    b: `<p>The Cessna flies <b>124 NM</b> from Milano Linate to Zurich at <b>110 kt</b>. Put the big <b>60</b> under 110 once, and leave the disc alone. Outside is now distance, inside is time.</p>
<ul><li>Watch the green line run round the disc: each pair it touches is one moment of the flight.</li><li>Total time: <b><span data-v="res"></span></b>. The pins on the map are 5 minutes apart.</li></ul>`,
    acts: [['view:fly', 'Fly it'], ['view:read', 'Close up'], ['in:gs=90', '90 kt'], ['in:gs=110', '110 kt'], ['in:gs=125', '125 kt'], ['view:strip', 'Rolled out']],
    x: 'The 60 is the hour. Put it under anything «per hour»: knots, litres per hour, kilograms per hour.',
    q: { q: '60 stands under 110 kt. What do you read under 55 NM?', a: ['30 min', '55 min', '60 min', '20 min'], c: 0, why: 'Half the distance, half the time. The ratio is the same all round the disc.' } },
  { t: 'Groundspeed from two fixes', s: 'Time under distance', set: { task: 'gs', v: { d: 46, t: 23 }, view: 'read' },
    b: `<p>You need <b>23 min</b> for <b>46 NM</b>. Put 23 inside under 46 outside. Now go to the 60 and read above it: <b><span data-v="res"></span></b>.</p>
<ul><li>You asked: how far would I fly in 60 minutes?</li><li>With the same setting you can read the time for the rest of the leg.</li></ul>`,
    acts: [['in:d=46,t=23', '46 NM, 23 min'], ['in:d=38,t=17', '38 NM, 17 min'], ['in:d=15,t=9', '15 NM, 9 min'], ['view:read', 'Close up'], ['view:face', 'Whole side'], ['view:fly', 'Fly it']],
    x: 'Update the ETA with the measured groundspeed, not with the planned one.',
    q: { q: 'You fly 27 NM in 15 min. Groundspeed?', a: ['108 kt', '180 kt', '55 kt', '90 kt'], c: 0, why: '15 min is a quarter of an hour: 4 × 27 = 108 kt.' } },
  { t: 'Fuel is the same sum', s: 'Litres outside, minutes inside', set: { task: 'fuel', v: { ff: 33, t: 68 }, view: 'fly' },
    b: `<p>The Cessna burns <b>33 litres per hour</b>. Put 60 under 33. Above 68 min you read <b><span data-v="res"></span></b>. While it flies, the green line shows how much is gone from the glass.</p>
<ul><li>Only the outer ring changed its meaning, from miles to litres.</li><li>It works the same in kilograms or gallons.</li></ul>`,
    acts: [['view:fly', 'Fly it'], ['in:ff=28', '28 l/h'], ['in:ff=33', '33 l/h'], ['in:ff=40', '40 l/h'], ['view:read', 'Close up'], ['view:strip', 'Rolled out']],
    x: 'Keep the units together. Flow in US gallons per hour gives fuel in US gallons.',
    q: { q: 'Fuel flow 36 l/h. Fuel for 50 min?', a: ['30 l', '43 l', '18 l', '36 l'], c: 0, why: '50 min is five sixths of an hour: 36 × 5 ÷ 6 = 30 l.' } },
  { t: 'Find the real fuel flow', s: 'Compare with the plan', set: { task: 'flow', v: { f: 24, t: 42 }, view: 'read' },
    b: `<p>After <b>42 min</b> you have used <b>24 litres</b>. Put 42 under 24 and read above the 60: <b><span data-v="res"></span></b>. The plan said 33 l/h.</p>
<ul><li>A higher flow means less endurance. Look at the mixture, the power setting and a possible leak.</li></ul>`,
    acts: [['in:f=24,t=42', '24 l in 42 min'], ['in:f=20,t=42', '20 l in 42 min'], ['in:f=30,t=42', '30 l in 42 min'], ['view:read', 'Close up'], ['view:fly', 'Fly it']],
    x: 'Known amount and known time: set them against each other, then read at the 60.',
    q: { q: '18 l used in 30 min. Fuel flow?', a: ['36 l/h', '18 l/h', '54 l/h', '9 l/h'], c: 0, why: 'Half an hour, so twice as much per hour.' } },
  { t: 'More than an hour', s: 'The yellow hours ring', set: { task: 'time', v: { d: 120, gs: 72 }, view: 'read' },
    b: `<p>120 NM at 72 kt takes <b><span data-v="res"></span></b>. The small <b>yellow ring</b> gives the same in hours and minutes: <b>1:40</b>.</p>
<ul><li>100 min is 1 h 40 min, not 1.00 or 1.40 hours.</li></ul>`,
    acts: [['in:d=120,gs=72', '72 kt'], ['in:d=120,gs=80', '80 kt'], ['in:d=120,gs=60', '60 kt'], ['view:read', 'Close up'], ['view:face', 'Whole side'], ['view:fly', 'Fly it']],
    x: 'A decimal hour is a trap: 1.5 h is 1 h 30 min, and 0.1 h is 6 min.',
    q: { q: 'You read 95 min. That is …', a: ['1 h 35 min', '1 h 55 min', '0 h 95 min', '1.35 h'], c: 0, why: '95 − 60 = 35.' } },
  { g: 'Units' },
  { t: 'Miles and kilometres', s: 'The red marks', set: { task: 'conv', v: { x: 230, a: 'km', b: 'nm' }, view: 'read' },
    b: `<p>The <b>red marks</b> on the edge have fixed distances from each other. Turn 230 under the km mark, go to the NM mark and read inside: <b><span data-v="res"></span></b>.</p>
<ul><li>The value always goes on the <b>inner</b> ring, under the mark of its unit.</li><li>In the same setting you also have the statute miles.</li></ul>`,
    acts: [['in:x=230,a=km,b=nm', 'km to NM'], ['in:x=230,a=km,b=sm', 'km to st m'], ['in:x=230,a=nm,b=km', 'NM to km'], ['view:read', 'Close up'], ['view:face', 'Whole side'], ['view:strip', 'Rolled out']],
    x: '1 NM = 1.852 km. As a check: kilometres are nearly twice the nautical miles.',
    q: { q: 'Roughly how many NM are 100 km?', a: ['54 NM', '185 NM', '62 NM', '87 NM'], c: 0, why: '100 ÷ 1.852 = 54. 62 would be statute miles.' } },
  { t: 'Litres and gallons', s: 'US or imperial', set: { task: 'conv', v: { x: 180, a: 'l', b: 'usg' }, view: 'read' },
    b: `<p>180 litres are <b><span data-v="res"></span></b>. There are two gallon marks close together. The imperial gallon is bigger, so you get fewer of them.</p>
<ul><li>Compare both marks without turning the disc.</li></ul>`,
    acts: [['in:x=180,a=l,b=usg', 'l to US gal'], ['in:x=180,a=l,b=ig', 'l to imp gal'], ['in:x=50,a=usg,b=l', '50 US gal to l'], ['view:read', 'Close up'], ['view:face', 'Whole side']],
    x: '1 US gal = 3.785 l, 1 imp gal = 4.546 l. If a question only says «gallons», look in the text for which one.',
    q: { q: '40 US gallons are about …', a: ['151 l', '182 l', '10.6 l', '88 l'], c: 0, why: '40 × 3.785 = 151. 182 l would be imperial gallons.' } },
  { t: 'From litres to kilograms', s: 'Specific gravity', set: { task: 'mass', v: { x: 180, a: 'l', sg: 0.72, b: 'kg' }, view: 'read' },
    b: `<p>The tank gives litres, the mass and balance needs kilograms. Put 180 under the litres mark and read at <b>0.72</b> on the blue density scale: <b><span data-v="res"></span></b>.</p>
<ul><li>Avgas is about 0.72, Jet A-1 about 0.80.</li><li>There is one blue scale for kg and one for lb.</li></ul>`,
    acts: [['in:x=180,a=l,sg=0.72,b=kg', 'Avgas, kg'], ['in:x=180,a=l,sg=0.72,b=lb', 'Avgas, lb'], ['in:x=180,a=l,sg=0.8,b=kg', 'Jet A-1, kg'], ['view:read', 'Close up'], ['view:face', 'Whole side']],
    x: 'Litres × specific gravity = kilograms. Kilograms must be fewer than litres, because fuel is lighter than water.',
    q: { q: '1,000 l of Jet A-1 with specific gravity 0.80 weigh …', a: ['800 kg', '1,250 kg', '1,760 kg', '363 kg'], c: 0, why: '1,000 × 0.8 = 800 kg. In pounds it is 1,760.' } },
  { g: 'Air data' },
  { t: 'TAS from CAS', s: 'The airspeed window', set: { task: 'tas', v: { cas: 170, pa: 18000, c: -30 }, view: 'read' },
    b: `<p>In the <b>airspeed window</b> you put the pressure altitude, <b>18 thousand feet</b>, against the temperature, <b>−30 °C</b>. That sets the air density. Then CAS is inside and TAS outside: <b><span data-v="res"></span></b>.</p>
<ul><li>The window does not know the speed. One setting fits every CAS at this level.</li><li>Warmer or higher: thinner air, more TAS.</li></ul>`,
    acts: [['in:cas=170,pa=18000,c=-30', '18,000 ft, −30 °C'], ['in:cas=170,pa=18000,c=-10', '−10 °C'], ['in:cas=170,pa=10000,c=-30', '10,000 ft'], ['in:cas=120,pa=18000,c=-30', 'CAS 120'], ['view:read', 'Close up'], ['view:face', 'Whole side']],
    x: 'Use the corrected outside air temperature (COAT), not the indicated one. The indicated temperature is too warm at high speed.',
    q: { q: 'Same CAS and pressure altitude, but warmer air. The TAS …', a: ['increases', 'decreases', 'stays the same', 'depends on the wind'], c: 0, why: 'Warm air is less dense. You must fly faster for the same dynamic pressure.' } },
  { t: 'Faster than 300 kt', s: 'Compressibility correction', set: { task: 'tas', v: { cas: 280, pa: 35000, c: -47 }, view: 'read' },
    b: `<p>At <b>FL350</b> with CAS 280 the disc first gives 511 kt. That is too much, because fast air is compressed in the pitot tube. The window <b>COMP. CORR.</b> repairs it: TAS ÷ 100 − 3 = about 2, so turn <b>2 divisions to the left</b>.</p>
<ul><li>New reading: <b><span data-v="res"></span></b>.</li><li>The exact formula gives <b><span data-v="exact"></span></b>.</li></ul>`,
    acts: [['st:0', '1 Window'], ['st:1', '2 First TAS'], ['st:2', '3 Correct'], ['st:3', '4 Final TAS'], ['view:read', 'Close up'], ['view:face', 'Whole side']],
    x: 'Below 300 kt TAS you skip the correction. Above it, the correction always makes the TAS smaller.',
    q: { q: 'The first TAS is 450 kt. How many divisions do you turn left?', a: ['1.5', '4.5', '3', '0.5'], c: 0, why: '450 ÷ 100 − 3 = 1.5.' } },
  { t: 'TAS from the Mach number', s: 'The Mach index', set: { task: 'mach', v: { M: 0.78, c: -50 }, view: 'read' },
    b: `<p>For a Mach number you only need the temperature. Put the red <b>Mach index</b> on <b>−50 °C</b>. Then Mach is inside and TAS outside: Mach 0.78 is <b><span data-v="res"></span></b>.</p>
<ul><li>Above the 10, which is Mach 1.0, you read the local speed of sound.</li><li>No compressibility correction here: the Mach number already contains it.</li></ul>`,
    acts: [['in:M=0.78,c=-50', '−50 °C'], ['in:M=0.78,c=-65', '−65 °C'], ['in:M=0.78,c=-30', '−30 °C'], ['in:M=0.84,c=-50', 'Mach 0.84'], ['view:read', 'Close up'], ['view:face', 'Whole side']],
    x: 'Speed of sound in kt = 38.95 × √T, with T in kelvin. The altitude does not matter, only the temperature.',
    q: { q: 'Constant Mach number, and the air gets colder. The TAS …', a: ['decreases', 'increases', 'stays the same', 'increases, then decreases'], c: 0, why: 'Cold air has a lower speed of sound, so the same Mach number is a lower TAS.' } },
  { t: 'Density altitude', s: 'Two windows, one setting', set: { task: 'da', v: { pa: 5000, c: 30 }, view: 'read' },
    b: `<p>An aerodrome at <b>5,000 ft</b> pressure altitude on a day with <b>+30 °C</b>. Set both in the airspeed window. The <b>density altitude</b> window now shows <b><span data-v="res"></span></b>.</p>
<ul><li>At +5 °C, which is ISA here, both altitudes are the same.</li><li>The aircraft performs as if it were at the density altitude.</li></ul>`,
    acts: [['in:pa=5000,c=30', '+30 °C'], ['in:pa=5000,c=5', '+5 °C (ISA)'], ['in:pa=5000,c=-15', '−15 °C'], ['in:pa=2000,c=35', '2,000 ft, +35 °C'], ['view:read', 'Close up'], ['view:face', 'Whole side']],
    x: 'Check with 120 ft per degree: 25 °C above ISA gives 25 × 120 = 3,000 ft more.',
    q: { q: 'Pressure altitude 3,000 ft, temperature 10 °C above ISA. Density altitude?', a: ['About 4,200 ft', 'About 1,800 ft', '3,000 ft', 'About 3,300 ft'], c: 0, why: '10 × 120 = 1,200 ft, and warm air makes it higher.' } },
  { t: 'True altitude', s: 'When the air is not ISA', set: { task: 'true', v: { h: 20000, c: -35 }, view: 'read' },
    b: `<p>The altimeter expects ISA. In cold air the pressure levels lie closer together. Put <b>20 thousand ft</b> over <b>−35 °C</b> in the <b>altitude window</b>. Indicated is inside, true is outside: <b><span data-v="res"></span></b>.</p>
<ul><li>Cold: you are <b>lower</b> than indicated. Warm: you are higher.</li><li>This is another window than the one for airspeed. Mixing them up is a common mistake.</li></ul>`,
    acts: [['in:h=20000,c=-35', '−35 °C'], ['in:h=20000,c=-25', '−25 °C (ISA)'], ['in:h=20000,c=-10', '−10 °C'], ['in:h=10000,c=-35', '10,000 ft'], ['view:read', 'Close up'], ['view:face', 'Whole side']],
    x: 'Rule to check: 4 % for each 10 °C away from ISA.',
    q: { q: 'Indicated 20,000 ft, the air is 10 °C colder than ISA. True altitude?', a: ['About 19,200 ft', 'About 20,800 ft', '20,000 ft', 'About 18,000 ft'], c: 0, why: '4 % of 20,000 is 800 ft, and cold means lower.' } },
  { g: 'The wind side' },
  { t: 'The triangle is on the slide', s: 'Why it works', set: { task: 'hdg', v: { trk: 36, tas: 170, wd: 83, ws: 35 }, view: 'tri', st: -1 },
    b: `<p>The arcs on the slide are speeds from one point far below. The straight lines are angles from the same point. So the slide is a piece of a big drawing, and the <b>wind triangle</b> lies in it: <b>TAS</b> up to the centre, <b>wind</b> from the centre to the cross, <b>groundspeed</b> back to the point.</p>
<ul><li>You never draw the long sides. You read their ends: speed on the arc, drift on the line.</li></ul>`,
    acts: [['view:tri', 'Whole triangle'], ['view:face', 'The computer'], ['in:wd=83,ws=35', 'Wind 083/35'], ['in:wd=350,ws=35', 'Wind 350/35'], ['in:wd=220,ws=35', 'Wind 220/35']],
    x: 'With the wind marked downwards, TAS always sits under the centre dot and the groundspeed at the cross.',
    q: { q: 'What do the arcs on the slide show?', a: ['Speed', 'Drift angle', 'Wind direction', 'Time'], c: 0, why: 'Each arc has the same distance from the origin, and that distance is the speed.' } },
  { t: 'Why you turn twice', s: 'Heading and groundspeed', set: { task: 'hdg', v: { trk: 36, tas: 170, wd: 83, ws: 35 }, view: 'face' },
    b: `<p>Track 036, TAS 170, wind 083/35. With the track at the index you read a drift. Turn into the wind by that drift, and the cross moves with the ring. So the <b>drift changes a little</b>, and you adjust once more.</p>
<ul><li>It fits when heading and drift together give your track. Result: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['st:0', '1 Wind'], ['st:1', '2 Track'], ['st:2', '3 First turn'], ['st:3', '4 Balanced'], ['view:face', 'The computer'], ['view:read', 'The cross'], ['view:tri', 'Whole triangle']],
    x: 'All directions must have the same north. Forecast winds are true. A tower wind is magnetic.',
    q: { q: 'The index shows heading 100 and the cross shows 8° drift to the right. What is the track?', a: ['108', '092', '100', '008'], c: 0, why: 'Drift right: the track lies to the right of the heading.' } },
  { t: 'Two slides, L and H', s: 'Do not mix the scales', set: { task: 'hdg', v: { trk: 90, tas: 440, wd: 30, ws: 80 }, view: 'face', st: -1 },
    b: `<p>The slide has two faces. <b>L</b> goes to 300 kt, <b>H</b> to 750 kt with a smaller scale. An airliner at <b>440 kt</b> with 80 kt of wind only fits on H. Result: <b><span data-v="res"></span></b>.</p>
<ul><li>Mark the wind with the same face on which you read the groundspeed.</li><li>On H, one centimetre is 25 kt. On L it is 10 kt.</li></ul>`,
    acts: [['in:trk=90,tas=440,wd=30,ws=80', '440 kt on H'], ['in:trk=90,tas=120,wd=30,ws=20', '120 kt on L'], ['view:face', 'The computer'], ['view:read', 'The cross'], ['view:tri', 'Whole triangle']],
    x: 'If the drift looks far too big or too small, check which face is showing.',
    q: { q: 'You mark 40 kt of wind on L, then turn the slide to H. What goes wrong?', a: ['The same distance now means 100 kt', 'Nothing', 'The wind direction is wrong', 'The TAS is wrong'], c: 0, why: 'The scale on H is 2.5 times smaller, so 4 cm are 100 kt.' } },
  { t: 'Crosswind on the squared grid', s: 'Runway 19, wind 150/25', set: { task: 'xw', v: { rw: 190, wd: 150, ws: 25 }, view: 'face' },
    b: `<p>At the bottom of the L face is a <b>squared grid</b>. Put its 0 under the centre, mark the wind straight down, then turn the runway to the index. The cross shows both parts at once: <b><span data-v="xh"></span></b> down the middle and <b><span data-v="res"></span></b> to the side.</p>
<ul><li>If the cross ends up above the zero line, you have a tailwind.</li></ul>`,
    acts: [['in:rw=190,wd=150,ws=25', 'Wind 150/25'], ['in:rw=190,wd=190,ws=25', 'Wind 190/25'], ['in:rw=190,wd=100,ws=25', 'Wind 100/25'], ['in:rw=190,wd=50,ws=25', 'Wind 050/25'], ['view:face', 'The computer'], ['view:read', 'The cross']],
    x: 'Runway direction and tower wind are both magnetic, so you can use them directly.',
    q: { q: 'Runway 27, wind 300/20. Crosswind?', a: ['10 kt from the right', '17 kt from the right', '10 kt from the left', '20 kt from the right'], c: 0, why: 'The angle is 30°, and half of 20 is 10. 300 is to the right of 270.' } },
  { t: 'Find the wind in flight', s: 'From heading, track and speeds', set: { task: 'wind', v: { hdg: 227, tas: 420, dr: 7, gs: 385 }, view: 'face' },
    b: `<p>Now backwards. Heading 227 and TAS 420 are set. Mark the cross where <b>drift 7° right</b> meets <b>GS 385</b>. Turn until the cross is straight below the centre: the index shows the direction, the distance is the speed. Wind <b><span data-v="res"></span></b>.</p>
<ul><li>Straight below, not above. Above would give the wind from the opposite side.</li></ul>`,
    acts: [['st:0', '1 Heading, TAS'], ['st:1', '2 Mark'], ['st:2', '3 Turn'], ['view:face', 'The computer'], ['view:read', 'The cross'], ['view:tri', 'Whole triangle']],
    x: 'Think first: drift to the right means wind from the left, GS below TAS means some headwind. The answer must fit both.',
    q: { q: 'Heading 360, drift to the left, GS greater than TAS. The wind comes from …', a: ['behind on the right', 'ahead on the right', 'behind on the left', 'ahead on the left'], c: 0, why: 'Drift to the left: wind from the right. More GS than TAS: tailwind.' } },
  { t: 'Wind from two drifts', s: 'No groundspeed needed', set: { task: 'multi', v: { h1: 195, d1: 6, h2: 278, d2: -4, tas: 220 }, view: 'face' },
    b: `<p>You do not know the groundspeed, but you can see the drift. On heading <b>195</b> it is 6° right, on heading <b>278</b> it is 4° left. Each drift gives a <b>line</b> on the ring. The wind is where the lines cross: <b><span data-v="res"></span></b>.</p>
<ul><li>The TAS must be the same on both headings.</li><li>The headings should be 70° to 110° apart. Then the lines cross cleanly.</li></ul>`,
    acts: [['st:0', '1 First line'], ['st:1', '2 Second line'], ['st:2', '3 Read the wind'], ['view:face', 'The computer'], ['view:read', 'The crossing']],
    x: 'With almost equal headings the lines are nearly parallel, and a small error in the drift gives a very wrong wind.',
    q: { q: 'Why should the two headings be about 90° apart?', a: ['The drift lines then cross at a clear angle', 'The TAS is then higher', 'The drift is then zero', 'The slide only fits then'], c: 0, why: 'Lines that cross at a steep angle give a sharp point.' } },
  { g: 'Without mistakes' },
  { t: 'The upside down mistake', s: 'Right numbers, wrong ring', set: { task: 'gs', v: { d: 15, t: 9 }, view: 'face' },
    b: `<p>15 NM in 9 min. If you put 15 under 9 instead of 9 under 15, you read <b>36</b> above the 60. Nobody flies at 36 kt. The right answer is <b><span data-v="res"></span></b>.</p>
<ul><li>Fixed rule: <b>time is always on the inner ring</b>.</li><li>Then ask: is the size possible for this aircraft?</li></ul>`,
    acts: [['task:gs:d=15,t=9', 'Right: 9 under 15'], ['task:gs:d=9,t=15', 'Wrong: 15 under 9'], ['view:face', 'Whole side'], ['view:read', 'Close up'], ['view:strip', 'Rolled out']],
    x: 'Three checks before you tick an answer: the right ring, the right window, the right size.',
    q: { q: 'Time is always read on …', a: ['the inner ring', 'the outer ring', 'the slide', 'the density scale'], c: 0, why: 'The 60 and the hours ring are on the inner disc.' } },
];
const lessonItems = LESSONS.filter(l => !l.g); let LES = null; for (const l of lessonItems) l.labels = [''];
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'flight-computer', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesAfter() { if (S.ms) return; const v = S.v, ok = okTask(S.task, v), A_ = { res: () => ans(S.task, v), exact: () => S.task === 'tas' ? Math.round(tasX(v.cas, v.pa, v.c)) + ' kt' : '', xh: () => { const h = TASK.xw.val2(v); return Math.round(Math.abs(h)) + (h >= -0.5 ? ' kt headwind' : ' kt tailwind'); } }; if (ok) $$('#lessons [data-v]').forEach(e => { const t = A_[e.dataset.v](); if (e.textContent !== t) e.textContent = t; }); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set; S.mode = 'les'; if (s.show) { S.shown = s.show; show(SHOW[s.show], s.view); } else load(s.task, s.v, s.view, s.st); }
// Knöpfe: «show:…», «in:k=v,k=v», «task:id:k=v,…», «view:…», «st:n»
const parse = s => Object.fromEntries(s.split(',').map(p => { const [a, b] = p.split('='); return [a, isNaN(+b) ? b : +b]; }));
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'show') { S.shown = v; show(SHOW[v], /^div/.test(v) ? 'read' : 'face'); } else if (k === 'view') { go(v); syncUi(); } else if (k === 'st') setStep(+v, true);
  else if (k === 'in') { const o = S.v; load(S.task, { ...o, ...parse(v) }, S.view); if (LES.current >= 0 && lessonItems[LES.current].set.st === -1) setStep(STEPS.length - 1); } else if (k === 'task') { const [id, q] = v.split(/:(.*)/); load(id, parse(q), S.view); }
}
function lesActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'show') return !!S.ms && S.shown === v; if (k === 'view') return S.view === v; if (S.ms) return false; if (k === 'st') return S.st === +v; const q = k === 'task' ? v.split(/:(.*)/)[1] : v; return Object.entries(parse(q)).every(([a, b]) => S.v[a] === b); }
