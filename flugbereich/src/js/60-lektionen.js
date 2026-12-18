// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fahrt, Last, Masse, Querlage und Ansicht ein.
// Inhalt nach EASA-Lernzielen 081 (Lastvielfaches, Manövrier- und Böenbereich, VA, VNO, VNE, VD, Kurvenflug, Trudeln)
// und den Grenzlasten nach CS 23.337 (Normal +3.8/−1.52, Utility +4.4/−1.76, Klappen +2.0), Böen nach CS 23.341.
// Zahlen, die von den Reglern abhängen, stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Load factor' },
  { t: 'Reading the model', s: 'Lift, weight and the load factor',
    set: { mode: 'vn', V: 110, n: 2, m: 1157, cat: 'normal', flaps: false, view: 'side', t: 0 },
    labels: ['Lift', 'Weight'],
    b: `<p>The Cessna flies level, then pulls up. The blue arrows are the <b>lift</b> of each wing, the grey arrow is the <b>weight</b>.</p>
<ul><li>The <b>load factor</b> n is lift ÷ weight. In level flight n = 1: lift equals weight.</li><li>Pulling to 2 g, the wings carry twice the weight. Everything on board, the pilot too, feels twice as heavy.</li><li>The board behind shows the <b>V-n diagram</b>: speed to the right, load factor up. The pink line is the flight so far.</li></ul>`,
    acts: [['set:V=110,n=2', 'Pull 2 g'], ['set:V=110,n=0', 'Push to 0 g'], ['set:V=110,n=-1', 'Push to −1 g'], ['view:chart', 'Look at the board']],
    x: 'n = L ÷ W. Positive when the lift acts towards the pilot\'s head, negative when it acts towards the feet. The g-meter shows n; at 0 g objects float, at −1 g the pilot hangs in the straps.',
    q: { q: 'An aeroplane of 1,000 kg pulls out of a dive at 3 g. How much lift do the wings produce?', a: ['About 29,400 N (3 × weight)', 'About 9,800 N', 'About 3,000 N', 'About 19,600 N'], c: 0, why: 'n = L ÷ W, so L = 3 × 1,000 kg × 9.81 m/s² ≈ 29,400 N.' } },
  { t: 'Load factor in a turn', s: 'n = 1 ÷ cos bank',
    set: { mode: 'turn', tV: 100, bank: 60, view: 'front', t: 4 },
    labels: ['Lift', 'Weight'],
    b: `<p>In a level turn the lift tilts with the wings. Only its vertical part holds the weight, so the total lift must grow:</p>
<ul><li><b>n = 1 ÷ cos φ</b>. 30° bank: 1.15 g. 45°: 1.41 g. <b>60°: 2 g</b>. 75°: 3.9 g.</li><li>The horizontal part of the lift pulls the aircraft round the turn.</li><li>The load factor depends only on the bank angle, not on speed or aircraft type (in a level, coordinated turn).</li></ul>`,
    acts: [['set:bank=30', '30°'], ['set:bank=45', '45°'], ['set:bank=60', '60°'], ['tab:turn', 'Open Turn']],
    x: 'Level turn: n = 1/cos φ. 60° → 2 g, 45° → 1.41 g. At 75° the normal-category limit of 3.8 g is nearly reached (n = 3.86).',
    q: { q: 'What is the load factor in a level, coordinated turn with 60° bank?', a: ['2.0', '1.41', '1.15', '3.0'], c: 0, why: 'n = 1/cos 60° = 1/0.5 = 2.' } },
  { t: 'Stall speed in a turn', s: 'VS × √n',
    set: { mode: 'turn', tV: 70, bank: 60, view: 'chase', t: 0 },
    labels: ['Lift'],
    b: `<p>More load factor needs more lift, so the wing reaches its maximum lift coefficient at a higher speed:</p>
<ul><li><b>VS in the turn = VS × √n</b>. At 60° bank: 53 kt × √2 = <b>75 kt</b>, 41 % more.</li><li>Here the Cessna tries a 60° turn at only 70 kt: it <b>stalls in the turn</b>. The inner wing drops: the start of a spin.</li><li>Try 85 kt: now the turn holds.</li></ul>`,
    acts: [['set:tV=70,bank=60', '70 kt, 60°'], ['set:tV=85,bank=60', '85 kt, 60°'], ['set:tV=70,bank=30', '70 kt, 30°']],
    x: 'VS(turn) = VS × √n = VS ÷ √cos φ. 45°: +19 %, 60°: +41 %. An accelerated stall can happen at any speed below VA.',
    q: { q: 'The stall speed in level flight is 60 kt. What is it in a level 60° turn?', a: ['85 kt', '120 kt', '69 kt', '60 kt'], c: 0, why: 'n = 2, so 60 × √2 ≈ 85 kt.' } },
  { t: 'Radius and rate of turn', s: 'Speed widens the circle',
    set: { mode: 'turn', tV: 90, bank: 30, view: 'above', t: 0 },
    labels: [],
    b: `<p>The same bank gives a wider and slower turn at higher speed:</p>
<ul><li><b>Radius r = V² ÷ (g · tan φ)</b>: double the speed, four times the radius.</li><li><b>Rate ω = g · tan φ ÷ V</b>: double the speed, half the rate.</li><li>A <b>rate one turn</b> (3°/s, 360° in 2 minutes) needs a bank of about <b>15 % of the TAS</b> in knots: about 14° at 90 kt.</li></ul>
<p>Today: radius <b><span data-v="r"></span></b>, rate <b><span data-v="rate"></span></b>.</p>`,
    acts: [['set:tV=90,bank=30', '90 kt, 30°'], ['set:tV=130,bank=30', '130 kt, 30°'], ['set:tV=90,bank=14', 'Rate one at 90 kt'], ['view:above', 'From above']],
    x: 'At constant bank: radius ∝ V², rate ∝ 1/V. At constant speed: more bank → smaller radius, higher rate, higher n. Rate one (3°/s): bank ≈ 15 % of TAS in kt (TAS/10 × 1.5).',
    q: { q: 'At constant bank angle the true airspeed is doubled. The turn radius …', a: ['becomes four times as large', 'doubles', 'stays the same', 'halves'], c: 0, why: 'r = V²/(g tan φ): radius grows with the square of the speed.' } },

  { g: 'The V-n diagram' },
  { t: 'The stall line', s: 'How much can the wing give?',
    set: { mode: 'vn', V: 75, n: 3.8, m: 1157, cat: 'normal', flaps: false, view: 'side', t: 0 },
    labels: ['Lift'],
    b: `<p>The curved violet line on the left is the <b>stall line</b>. It shows the largest load factor the wing can produce at each speed:</p>
<ul><li><b>n max = (V ÷ VS)²</b>. At 53 kt (VS) only 1 g; at 75 kt 2 g; at 103 kt 3.8 g.</li><li>Here the pilot pulls for 3.8 g at 75 kt. The wing <b>stalls</b> at about 2 g: the point cannot leave the envelope.</li><li>Left of the line is not a place the aircraft can be: it stalls first.</li></ul>`,
    acts: [['set:V=75,n=3.8', '75 kt, pull hard'], ['set:V=75,n=1.8', '75 kt, 1.8 g'], ['set:V=95,n=3', '95 kt, 3 g']],
    x: 'Stall boundary n = (V/VS)², a parabola through (VS, 1). Below VA the aircraft stalls before it can reach the limit load factor.',
    q: { q: 'An aircraft stalls at 50 kt in level flight. What is the maximum load factor it can produce at 100 kt?', a: ['4', '2', '1.41', '8'], c: 0, why: 'n = (100/50)² = 4. Load factor grows with the square of the speed ratio.' } },
  { t: 'Limit and ultimate load', s: '+3.8 g, −1.52 g and 1.5 × that',
    set: { mode: 'vn', V: 140, n: 3.8, m: 1157, cat: 'normal', flaps: false, view: 'side', t: 0 },
    labels: ['Lift'],
    b: `<p>The red lines are the <b>limit load factors</b>, the most the structure must take in service without permanent damage:</p>
<ul><li><b>Normal</b> category: <b>+3.8 g / −1.52 g</b>. <b>Utility</b>: +4.4 / −1.76 g. Aerobatic: +6 / −3 g. Large aeroplanes (CS-25): +2.5 / −1 g.</li><li>Above the limit the structure may be <b>permanently deformed</b>.</li><li>The <b>ultimate load</b> is 1.5 × limit (here 5.7 g). The structure must hold it for 3 seconds; above it, it may <b>fail</b>.</li></ul>
<p>At 140 kt the wing can give far more than 3.8 g: only the pilot's hand keeps the load in the envelope.</p>`,
    acts: [['set:V=140,n=3.8', '3.8 g'], ['set:V=140,n=4.8', '4.8 g'], ['set:V=140,n=6.2', '6.2 g'], ['set:cat=utility', 'Utility']],
    x: 'Limit load: maximum expected in service, no permanent deformation. Ultimate load = 1.5 × limit (safety factor), no failure for 3 s. CS-23 normal +3.8/−1.52, utility +4.4/−1.76, aerobatic +6/−3; CS-25 +2.5/−1 (flaps +2.0/0).',
    q: { q: 'The safety factor between limit load and ultimate load is …', a: ['1.5', '1.25', '2.0', '3.8'], c: 0, why: 'Ultimate load = 1.5 × limit load in CS-23 and CS-25.' } },
  { t: 'Manoeuvring speed VA', s: 'Where the stall line meets the limit',
    set: { mode: 'vn', V: 103, n: 4.5, m: 1157, cat: 'normal', flaps: false, view: 'side', t: 0 },
    labels: [],
    b: `<p>The corner where the stall line meets the positive limit is the <b>design manoeuvring speed VA</b>, here <b><span data-v="va"></span></b>:</p>
<ul><li><b>VA = VS × √n limit</b> = 53 × √3.8 ≈ 103 kt.</li><li><b>At or below VA</b> the wing stalls before the structure is overloaded: even a full, abrupt pull cannot break it.</li><li><b>Above VA</b> a full pull can exceed the limit load. Try 103 kt and 130 kt with the same hard pull.</li></ul>`,
    acts: [['set:V=103,n=4.5', '103 kt, pull hard'], ['set:V=130,n=4.5', '130 kt, pull hard'], ['set:V=90,n=4.5', '90 kt']],
    x: 'VA = VS √n1. Full or abrupt control deflections only below VA, and even there only in one axis at a time and not alternating (rudder reversals and rolling pull-outs can still overload the structure).',
    q: { q: 'Why is the manoeuvring speed VA important?', a: ['Below it, the aircraft stalls before reaching the limit load factor', 'It is the maximum speed with flaps extended', 'It is the speed for best rate of climb', 'Above it, the aircraft cannot stall'], c: 0, why: 'At VA the stall line meets the limit load line. Below VA the maximum lift caps the load factor.' } },
  { t: 'VA falls with mass', s: 'A light aircraft needs a lower VA',
    set: { mode: 'vn', V: 100, n: 4.5, m: 850, cat: 'normal', flaps: false, view: 'side', t: 0 },
    labels: [],
    b: `<p>A lighter aircraft stalls at a lower speed. The stall line moves left, and the corner with the limit load moves with it:</p>
<ul><li><b>VA ∝ √mass</b>. At 850 kg VA is only <b><span data-v="va"></span></b>.</li><li>The limit load factor stays the same, but the same pull now reaches it at a lower speed: at 100 kt a hard pull overloads the light aircraft.</li><li>The POH gives VA for several masses. When light, use the lower value.</li></ul>`,
    acts: [['set:m=1157', '1,157 kg'], ['set:m=950', '950 kg'], ['set:m=850', '850 kg']],
    x: 'VA decreases with decreasing mass (VA ∝ √m). The limit load factor is fixed in g, so a lighter aircraft reaches it at a lower speed. A classic exam trap.',
    q: { q: 'The mass of an aeroplane decreases. What happens to VA?', a: ['It decreases', 'It increases', 'It stays the same', 'It increases with altitude'], c: 0, why: 'VS falls with √mass and VA = VS √n1, so VA falls too.' } },
  { t: 'VNO, VNE and VD', s: 'The speeds on the right',
    set: { mode: 'vn', V: 170, n: 2.5, m: 1157, cat: 'normal', flaps: false, view: 'chart', t: 0 },
    labels: [],
    b: `<p>The right edge of the envelope is set by speeds, shown again as the arcs of the airspeed indicator under the board:</p>
<ul><li><b>VC</b>, design cruising speed: the structure must take the full design gust here. On the ASI it is about <b>VNO</b>, the top of the <b>green arc</b> (129 kt).</li><li><b>Yellow arc</b> VNO to VNE: only in smooth air.</li><li><b>VNE</b>, the red line (163 kt), is 0.9 × <b>VD</b>, the design diving speed (181 kt). Above VD: flutter, control reversal, structural failure.</li><li><b>White arc</b>: VS0 to VFE, the flap range.</li></ul>`,
    acts: [['set:V=125,n=2.5', '125 kt'], ['set:V=170,n=2.5', '170 kt'], ['set:V=185,n=1.5', 'Over VD']],
    x: 'VNE = 0.9 VD. Green arc VS1–VNO, yellow VNO–VNE, red line VNE, white arc VS0–VFE. At VD the negative limit has risen to 0 g (CS-23 normal).',
    q: { q: 'On the airspeed indicator, the upper limit of the green arc is …', a: ['VNO', 'VNE', 'VA', 'VFE'], c: 0, why: 'The green arc runs from VS1 to VNO, the maximum structural cruising speed. Yellow is VNO to VNE, the caution range.' } },
  { t: 'Flaps down', s: 'A smaller envelope',
    set: { mode: 'vn', V: 80, n: 2.5, m: 1157, cat: 'normal', flaps: true, view: 'side', t: 0 },
    labels: [],
    b: `<p>With flaps the wing gives more lift at low speed: the stall line moves left (VS0 48 kt). But the flap structure is weaker:</p>
<ul><li>Limit load with flaps: <b>+2.0 g</b> (CS-23), no negative load.</li><li>Maximum speed <b>VFE</b> (85 kt with 30° flaps on the C172).</li><li>A pull to 2.5 g with flaps out overloads the flaps; leaving them out above VFE does as well.</li></ul>`,
    acts: [['set:flaps=1,V=80,n=2.5', '2.5 g with flaps'], ['set:flaps=1,V=80,n=1.8', '1.8 g with flaps'], ['set:flaps=0,V=80,n=1.8', 'Flaps up']],
    x: 'Flaps extended: limit +2.0 g (CS-23 and CS-25), VFE as speed limit. Flaps lower the stall speed (VS0 < VS1) and so move the stall line to the left.',
    q: { q: 'What is the positive limit load factor with flaps extended for a CS-23 aeroplane?', a: ['2.0', '3.8', '2.5', '4.4'], c: 0, why: 'CS 23.345: with flaps extended the positive limit is 2.0 g.' } },

  { g: 'Gusts and turbulence' },
  { t: 'Gust load', s: 'A vertical gust changes the angle of attack',
    set: { mode: 'gust', gV: 129, ude: 50, m: 1157, cat: 'normal', down: false, view: 'side', t: 0 },
    labels: ['Gust'],
    b: `<p>An upward gust tilts the airflow and suddenly raises the angle of attack. Lift jumps, and so does the load factor:</p>
<ul><li><b>Δn ∝ V · Ude ÷ (W/S)</b>: faster, stronger gust or lighter wing loading → larger jump.</li><li>Design gusts (CS-23): <b>50 ft/s at VC</b>, 25 ft/s at VD. The dashed amber <b>gust lines</b> on the board start at 1 g and grow with speed.</li><li>At VNO (129 kt) a 50 ft/s gust gives <b><span data-v="gpk"></span></b>: just inside the limit, by design.</li></ul>`,
    acts: [['set:gV=103', 'At VA'], ['set:gV=129', 'At VNO'], ['set:gV=163', 'At VNE'], ['set:down=1', 'Downward gust']],
    x: 'Gust load: Δn = ρ0 · Ude · V · a · Kg ÷ (2 W/S). Linear in speed: the gust lines are straight lines from 1 g. Higher lift slope a and lower wing loading W/S give larger Δn.',
    q: { q: 'Flying through the same gust at twice the speed, the increment in load factor is …', a: ['about twice as large', 'about four times as large', 'the same', 'half as large'], c: 0, why: 'The angle-of-attack change is Ude/V, the lift change ∝ V² × Ude/V = V × Ude: linear in speed.' } },
  { t: 'Flying in turbulence', s: 'Slow down, but not too slow',
    set: { mode: 'gust', gV: 163, ude: 50, m: 1157, cat: 'normal', down: false, view: 'side', t: 0 },
    labels: ['Gust'],
    b: `<p>At VNE a 50 ft/s gust pushes the load over the limit: <b><span data-v="gpk"></span></b>. In severe turbulence:</p>
<ul><li>Slow to the <b>turbulence penetration speed</b>, for a light aircraft about VA (VB, VRA in larger aircraft). Never above VNO: that is the meaning of the yellow arc.</li><li>Not too slow: at low speed a gust <b>stalls</b> the wing instead. Try 70 kt.</li><li>Fly attitude, not speed or height; accept height changes.</li></ul>`,
    acts: [['set:gV=163', 'At VNE'], ['set:gV=103', 'At VA'], ['set:gV=70', 'At 70 kt']],
    x: 'Turbulence penetration speed balances the two risks: high enough for stall margin, low enough to stay below the limit load. Light aircraft: at or below VA. Never in the yellow arc in rough air.',
    q: { q: 'Why should the speed be reduced before entering severe turbulence?', a: ['To keep the gust loads below the structural limit', 'To increase the stall margin', 'To reduce the stall speed', 'To fly at VNE as the maximum safe speed'], c: 0, why: 'Gust load grows with speed. At or below the turbulence penetration speed a severe gust stalls the wing before the structure is overloaded.' } },
  { t: 'Light is worse in a gust', s: 'Wing loading',
    set: { mode: 'gust', gV: 129, ude: 50, m: 850, cat: 'normal', down: false, view: 'side', t: 0 },
    labels: [],
    b: `<p>The same gust, the same speed, but the Cessna is light (850 kg):</p>
<ul><li>Lower wing loading W/S, so the same extra lift gives a <b>larger load factor</b>: <b><span data-v="gpk"></span></b>, over the limit.</li><li>Its VA is also lower (88 kt). So when light, slow down more in turbulence.</li><li>High-wing-loading aircraft ride turbulence more smoothly: one reason airliners feel steadier.</li></ul>`,
    acts: [['set:m=850', '850 kg'], ['set:m=1157', '1,157 kg'], ['set:gV=95,m=850', '850 kg at 95 kt']],
    x: 'Δn ∝ 1/(W/S): lighter aircraft and larger wings feel gusts more. Both VA and the turbulence penetration speed fall with mass.',
    q: { q: 'Two identical aeroplanes fly through the same gust at the same speed. One is light, one heavy. Which has the larger load factor increment?', a: ['The light one', 'The heavy one', 'Both the same', 'It depends on the altitude only'], c: 0, why: 'Δn = ΔL/W: the lift increment is the same, divided by a smaller weight.' } },

  { g: 'Spin' },
  { t: 'Stall plus yaw', s: 'How autorotation starts',
    set: { mode: 'spin', spin: 'spin', view: 'chase', t: 3.6 },
    labels: ['Down-going wing'],
    b: `<p>A spin needs two things: a <b>stalled wing</b> and <b>yaw</b>. Here the pilot holds the nose up until the stall, then gives full left rudder:</p>
<ul><li>The left wing moves down and back. Its relative airflow comes more from below: <b>higher angle of attack</b>, deeper into the stall, <b>less lift and more drag</b>.</li><li>The right wing rises: lower angle of attack, more lift.</li><li>The difference keeps the roll and yaw going: <b>autorotation</b>. The orange arrows show the airflow at each wingtip.</li></ul>`,
    acts: [['at:3.6', 'The stall'], ['at:8.5', 'Developed spin'], ['view:side', 'From the side']],
    x: 'Spin = autorotation of a stalled aeroplane. The down-going wing has the higher angle of attack (beyond CL max: less lift, more drag). No stall, no spin: unloading (reducing the angle of attack) is the key.',
    q: { q: 'In a developed spin to the left, the left wing has …', a: ['a higher angle of attack than the right wing', 'a lower angle of attack than the right wing', 'the same angle of attack', 'an angle of attack below the stall'], c: 0, why: 'The down-going (inner) wing meets air from further below, so its angle of attack is higher and it is deeper in the stall.' } },
  { t: 'Spin recovery: PARE', s: 'Power, ailerons, rudder, elevator',
    set: { mode: 'spin', spin: 'spin', view: 'chase', t: 15.5, tab: 'spin' },
    labels: [],
    b: `<p>Standard recovery for most light aircraft (always as the POH says):</p>
<ul><li><b>P</b>ower idle.</li><li><b>A</b>ilerons neutral.</li><li><b>R</b>udder full opposite to the rotation.</li><li><b>E</b>levator briskly forward to unstall the wing.</li><li>When the rotation stops: rudder neutral, then <b>pull out gently</b> without exceeding VNE or the limit load.</li></ul>
<p>Watch the sink rate in the spin: about 5,000 ft/min at only 55 kt.</p>`,
    acts: [['at:15.5', 'Before recovery'], ['at:19.6', 'Rotation stops'], ['at:21', 'Pull out'], ['view:side', 'From the side']],
    x: 'PARE: Power idle, Ailerons neutral, Rudder full opposite, Elevator forward. Spins are prohibited in many normal-category aircraft (C172: approved only in the utility category). Altitude loss of a light aircraft: several hundred feet per turn plus the recovery.',
    q: { q: 'In the standard spin recovery, which comes first after closing the throttle?', a: ['Ailerons neutral, then full opposite rudder, then elevator forward', 'Elevator fully back', 'Ailerons against the rotation', 'Full power'], c: 0, why: 'PARE. Opposite rudder stops the yaw, forward elevator unstalls the wing. Aileron into or against the spin can delay recovery.' } },
  { t: 'Spin or spiral dive?', s: 'Low speed or rising speed',
    set: { mode: 'spin', spin: 'spiral', view: 'chase', t: 10, tab: 'spin' },
    labels: [],
    b: `<p>Both rotate nose down, but they are different:</p>
<ul><li><b>Spin</b>: stalled. Speed <b>low and steady</b>, about 1 g, very high sink rate. Recovery: PARE.</li><li><b>Spiral dive</b>: not stalled. Speed <b>high and rising</b>, load factor rising, bank steep. Pulling back only tightens it.</li><li>Spiral recovery: <b>power idle, roll wings level first</b>, then pull out gently.</li></ul>`,
    acts: [['spin:spiral', 'Spiral dive'], ['spin:spin', 'Spin'], ['at:14', 'Spiral recovery'], ['view:above', 'From above']],
    x: 'Spin: low IAS, AoA above stall, ~1 g. Spiral dive: IAS increasing, high g, AoA normal. Spiral recovery: power off, level the wings, then ease out of the dive (do not pull in the bank).',
    q: { q: 'Which sign points to a spiral dive rather than a spin?', a: ['Rapidly increasing airspeed', 'Low, steady airspeed', 'Buffet and stall warning', 'Load factor close to 1 g'], c: 0, why: 'In a spiral dive the wing is not stalled: speed and g build up fast. In a spin the airspeed stays low.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'flugbereich', open: setupLesson, act, isActive: lesActive, after: lesAfter });
}
// Zahlen im Text
function lesAfter() {
  $$('#lessons [data-v]').forEach(e => {
    if (!F) return; const k = e.dataset.v;
    const t = S.mode === 'turn' ? turn(S.tV, S.bank, S.m) : null;
    e.textContent = k === 'va' ? ktS(va(S.m, S.cat)) : k === 'gpk' && S.mode === 'gust' ? n2(F.peak) + ' g' : k === 'r' && t ? fmt(t.r) + ' m' : k === 'rate' && t ? t.rate.toFixed(1) + '°/s' : e.textContent;
  });
}
const NUMK = ['V', 'n', 'm', 'gV', 'ude', 'tV', 'bank'], BOOLK = ['flaps', 'down'];
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of [...NUMK, ...BOOLK, 'cat', 'spin']) if (s[n] !== undefined) S[n] = s[n];
  if (s.mode === 'vn' && s.flaps === undefined) S.flaps = false;
  if (s.mode === 'gust' && s.down === undefined) S.down = false;
  setMode(s.mode || 'vn', s.view);
  setTime(s.t || 0); S.play = s.play !== false;
  if (s.tab) Rahmen.show(s.tab);
  syncUi();
}
// Knöpfe: «tab:…», «view:…», «at:Sekunden», «spin:spin|spiral», «mode:…», «set:a=1,b=2»
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'at') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'mode') { setMode(v); setTime(0); S.play = true; syncUi(); return; }
  if (k === 'spin') { S.spin = v; setMode('spin', S.mode === 'spin' ? S.view : null); setTime(0); S.play = true; syncUi(); return; }
  const pairs = k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]];
  for (const [a, b] of pairs) S[a] = NUMK.includes(a) ? +b : BOOLK.includes(a) ? b === '1' : b;
  refresh(); setTime(0); S.play = true; syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v;
  if (k === 'at' || k === 'tab') return false;
  if (k === 'spin') return S.mode === 'spin' && S.spin === v;
  if (k === 'mode') return S.mode === v;
  const pairs = k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]];
  return pairs.every(([a, b]) => NUMK.includes(a) ? Math.abs(S[a] - +b) < 1e-6 : BOOLK.includes(a) ? S[a] === (b === '1') : S[a] === b);
}
