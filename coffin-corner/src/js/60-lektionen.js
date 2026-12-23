// Lektionen. set und acts benutzen dieselben Knöpfe: «win|env|wing:ft=…,M=…» stellt eine Lage ein, «run:name,Ansicht» führt etwas vor,
// «chart:range,FL,t,Querlage» oder «chart:limit,FL,t,Mach» liest die Tafel ab, «gust:0.35» ist eine Böe, dazu «view:», «slow:», «tab:», «task:».
const LESSONS = [
  { g: 'Two limits' },
  { t: 'The speed window', s: 'Too slow behind, too fast ahead',
    set: 'win:ft=35000', labels: ['Low-speed', 'High-speed'],
    b: `<p>Behind the tail stands an <b>amber wall</b>, ahead of the nose a <b>red wall</b>. Between them the air flows smoothly.</p>
<ul><li>Amber: too slow, <b>low-speed buffet</b>. At FL350 and 78 t it starts at M .56, 186 kt.</li><li>Red: too fast, <b>high-speed buffet</b>. It starts at M .84, 285 kt.</li><li>Buffet is a shaking caused by separated airflow. It is the first sign of a stall.</li></ul>`,
    acts: [['win:ft=35000,M=.6', 'Slow, M .60'], ['win:ft=35000', 'Cruise, M .78'], ['win:ft=35000,M=.83', 'Fast, M .83'], ['view:wing', 'See the wing section']],
    x: 'Every aircraft has two stall speeds at altitude: a low-speed stall and a high-speed (shock) stall. The speed range between them shrinks with altitude.',
    q: { q: 'What limits the speed range free of buffet at high altitude?', a: ['Low-speed buffet below, high-speed buffet above', 'VFE below, VLE above', 'Best glide speed below, VA above', 'Only the engine thrust'], c: 0, why: 'Below the window the angle of attack is too high, above it the shock wave separates the flow.' } },
  { t: 'The slow limit', s: 'The angle of attack gets too high',
    set: 'run:slow,wing', labels: ['Angle of attack', 'Flow separates'],
    b: `<p>The aircraft gets slower at FL350. To keep the same lift, the <b>angle of attack</b> grows until the flow separates at the rear of the wing.</p>
<ul><li>At high Mach number the wing stalls at a <b>smaller angle of attack</b> than near the ground.</li><li>The indicated stall speed therefore <b>rises with altitude</b>.</li><li>The cure is the same as at low level: reduce the angle of attack.</li></ul>`,
    acts: [['run:slow,wing', 'Watch again'], ['run:slow,win', 'Outside view'], ['wing:ft=35000,M=.7', 'M .70'], ['wing:ft=35000,M=.57', 'M .57']],
    x: 'Compressibility lowers CLmax and the critical angle of attack. So the 1 g stall IAS is not constant: it increases at high altitude.',
    q: { q: 'How does the indicated stall speed change in a climb to high altitude?', a: ['It increases, because CLmax falls with Mach number', 'It decreases, because density falls', 'It stays exactly constant', 'It only depends on temperature'], c: 0, why: 'At low Mach numbers the IAS of the stall is nearly constant. With a higher Mach number CLmax falls and the stall IAS rises.' } },
  { t: 'The fast limit', s: 'A shock wave separates the flow',
    set: 'run:fast,wing', labels: ['Supersonic', 'Shock wave', 'Flow separates'],
    b: `<p>The aircraft gets faster. Above the wing the air is <b>supersonic</b> and ends in a <b>shock wave</b>. The shock gets stronger until the flow separates behind it.</p>
<ul><li>This is the <b>shock stall</b>. The angle of attack is small.</li><li>More lift makes the shock stronger. So a heavy aircraft reaches this limit earlier.</li><li>The cure: less Mach number and no extra load factor.</li></ul>`,
    acts: [['run:fast,wing', 'Watch again'], ['run:fast,win', 'Outside view'], ['wing:ft=35000,M=.78', 'M .78'], ['wing:ft=35000,M=.85', 'M .85']],
    x: 'High-speed buffet: shock-induced separation above MCRIT. It can occur at a small angle of attack.',
    q: { q: 'What causes high-speed buffet?', a: ['Flow separation behind a shock wave', 'Flow separation at the stagnation point', 'Vibration of the engines at high thrust', 'Ice on the leading edge'], c: 0, why: 'The pressure jump in the shock wave thickens the boundary layer until it separates.' } },
  { t: 'MMO comes before the buffet', s: 'A margin on the fast side',
    set: 'win:ft=33000,M=.79,show=mmo', labels: ['MMO', 'High-speed'],
    b: `<p>The white frame is <b>MMO</b>, M .82 for the A321neo. It stands before the red wall, so the fast limit is normally not reached.</p>
<ul><li>In straight cruise flight a transport aircraft must be free of buffet up to VMO/MMO (CS 25.251).</li><li>Close to the ceiling, or with load factor, the red wall moves <b>in front of MMO</b>. Then MMO no longer protects.</li></ul>`,
    acts: [['win:ft=33000,M=.79,show=mmo', 'FL330'], ['win:ft=39000,M=.77,show=mmo', 'FL390'], ['win:ft=37000,M=.77,bank=33,show=mmo', 'FL370, 33° bank']],
    x: 'VMO/MMO are limits for operation. VD/MD, the design dive speeds, lie above them. For the A320 family MD is about M .07 above MMO.',
    q: { q: 'In which situation can buffet start below MMO?', a: ['At high altitude, high mass or in a turn', 'Only with flaps extended', 'Never, this is forbidden by certification', 'Only at low altitude'], c: 0, why: 'The certified margin applies to defined conditions. More lift demand brings the high-speed buffet to a lower Mach number.' } },
  { g: 'Climbing into the corner' },
  { t: 'Why the window closes', s: 'A climb from FL290 to FL405',
    set: 'run:climb,win', labels: ['Low-speed', 'High-speed'],
    b: `<p>The aircraft climbs at 78 t. The air gets thinner and <b>both walls move in</b>.</p>
<ul><li>Lower pressure means the wing needs more lift coefficient at the same Mach number.</li><li>Free of buffet: <b>161 kt</b> at FL290, <b>99 kt</b> at FL350, <b>52 kt</b> at FL390.</li><li>Most of the change is on the slow side.</li></ul>`,
    acts: [['run:climb,win', 'Climb again'], ['win:ft=29000,M=.74', 'FL290'], ['win:ft=35000,M=.74', 'FL350'], ['win:ft=39000,M=.74', 'FL390'], ['run:climb,env', 'Climb in the envelope']],
    x: 'L = CL · ½ · γ · p · M² · S. At constant mass and Mach number CL is inversely proportional to the static pressure p.',
    q: { q: 'Why does the range between the two buffet speeds shrink with altitude?', a: ['The required lift coefficient rises as the pressure falls', 'The engines vibrate more', 'The speed of sound rises', 'The wing area shrinks in the cold'], c: 0, why: 'A higher CL brings the wing closer to both limits at once.' } },
  { t: 'The coffin corner', s: 'Both limits meet',
    set: 'run:corner,env', labels: ['Coffin corner'],
    b: `<p>The tent shows all states without buffet: Mach number across, altitude upwards. The amber and the red side meet at the top edge. This is the <b>coffin corner</b>.</p>
<ul><li>The altitude where they meet in 1 g flight is the <b>aerodynamic ceiling</b>. For 78 t it is about 41,000 ft in this model.</li><li>Here only one speed is left. Slower means buffet and faster means buffet.</li><li>One small gust at 40,900 ft is enough to touch the limit.</li></ul>`,
    acts: [['run:corner,env', 'Climb to the corner'], ['run:corner,win', 'Seen from outside'], ['view:wing', 'Wing section'], ['env:ft=35000', 'Back at FL350']],
    x: 'Aerodynamic ceiling = coffin corner: low-speed and high-speed buffet occur at the same speed in 1 g flight. No manoeuvre is possible there.',
    q: { q: 'What is the aerodynamic ceiling?', a: ['The altitude where low-speed and high-speed buffet meet at 1 g', 'The altitude where climb rate is 500 ft/min', 'The altitude where thrust equals weight', 'The certified maximum altitude'], c: 0, why: 'The other ceilings come from thrust, or from the certificate.' } },
  { t: 'What the pilot sees', s: 'The speed tape closes in',
    set: 'win:ft=40000,M=.74', labels: ['Low-speed', 'High-speed'],
    b: `<p>Look at the speed tape at the top right. The <b>amber</b> band comes from below and the <b>red</b> band from above.</p>
<ul><li>At FL400 and 78 t only 201 to 239 kt are left.</li><li>At constant Mach number the indicated airspeed falls in the climb. So the pointer slides towards the amber band.</li><li>The bar below the tape shows how much load factor is left before the buffet.</li></ul>`,
    acts: [['win:ft=31000,M=.74', 'FL310'], ['win:ft=36000,M=.74', 'FL360'], ['win:ft=40000,M=.74', 'FL400'], ['gust:0.12', 'Small gust']],
    x: 'Real tapes show VLS (lowest selectable speed), alpha protection speeds and VMO/MMO. VLS already includes margins to the buffet at altitude.',
    q: { q: 'In a climb at constant Mach number the indicated airspeed', a: ['decreases', 'increases', 'stays the same', 'equals the true airspeed'], c: 0, why: 'Static pressure falls, and with it the dynamic pressure for the same Mach number.' } },
  { t: 'The U-2 at 70,000 ft', s: 'Cruising next to the corner',
    set: 'run:u2edge,win', labels: ['Low-speed', 'High-speed'],
    b: `<p>The U-2A lived in this corner. At 70,500 ft and 6.4 t the model has a window of only <b>15 kt</b>. The film touches both sides.</p>
<ul><li>At 60,000 ft it is still 73 kt wide, at 70,000 ft 18 kt, at 71,000 ft 10 kt.</li><li>Real U-2 pilots worked with margins down to about 5 kt.</li><li>In this window a 20° turn at 70,000 ft leaves 7 kt.</li></ul>`,
    acts: [['run:u2edge,win', 'Touch both limits'], ['win:ac=u2,ft=60000,M=.68,m=6.4', '60,000 ft'], ['win:ac=u2,ft=70000,M=.69,m=6.4,bank=20', '20° bank'], ['env:ac=u2,ft=70500,M=.69,m=6.4', 'In the envelope']],
    x: 'Airliners stay far below their aerodynamic ceiling. For the exam the coffin corner is a theoretical limit, for aircraft like the U-2 it was daily work.',
    q: { q: 'Why did the U-2 fly so close to its coffin corner?', a: ['Its mission needed the highest possible altitude', 'It had no airspeed indicator', 'It was too light', 'Its engine failed below 60,000 ft'], c: 0, why: 'Height was its protection. The price was a speed window of a few knots.' } },
  { g: 'What moves the walls' },
  { t: 'Mass', s: 'Heavy means a narrow window',
    set: 'env:ft=37000,m=78', labels: ['Coffin corner'],
    b: `<p>Change the mass at FL370. The <b>whole tent</b> sinks or rises.</p>
<ul><li>65 t: 109 kt wide, aerodynamic ceiling 44,800 ft.</li><li>78 t: 76 kt wide, 41,000 ft.</li><li>90 t: 40 kt wide, 38,000 ft.</li><li>Rule for the stratosphere: 10 % less mass lifts the ceiling by about 2,200 ft. This is why long flights climb in steps.</li></ul>`,
    acts: [['env:ft=37000,m=65', '65 t'], ['env:ft=37000,m=78', '78 t'], ['env:ft=37000,m=90', '90 t'], ['view:win', 'Speed window']],
    x: 'As mass increases, low-speed buffet speed rises, high-speed buffet Mach number falls and the aerodynamic ceiling falls.',
    q: { q: 'Fuel is burnt at constant level. The buffet limits', a: ['move apart', 'move together', 'do not move', 'both move to higher speeds'], c: 0, why: 'Less mass needs less lift coefficient. The slow limit falls and the fast limit rises.' } },
  { t: 'Bank angle', s: 'A turn makes the aircraft heavier',
    set: 'run:turn,win', labels: ['Low-speed', 'High-speed'],
    b: `<p>FL370 at 78 t. At <b>25° bank</b> all is calm. At <b>40° bank</b> the buffet starts.</p>
<ul><li>Load factor n = 1 / cos φ. 25° gives 1.10 g, 40° gives 1.30 g.</li><li>For the wing 1.10 g is the same as 10 % more mass.</li><li>Window here: 76 kt level, 53 kt at 25°, 40 kt at 30°, none at 40°.</li></ul>`,
    acts: [['win:ft=37000,M=.765,bank=25', '25° bank'], ['win:ft=37000,M=.765,bank=30', '30° bank'], ['win:ft=37000,M=.765,bank=40', '40° bank'], ['env:ft=37000,M=.765,bank=30', 'In the envelope']],
    x: 'Stall speed grows with √n at low Mach number. At altitude the fast limit moves in too, so a turn costs margin on both sides.',
    q: { q: 'What is the load factor in a level turn with 40° bank?', a: ['1.3', '1.15', '1.41', '2.0'], c: 0, why: 'n = 1 / cos 40° = 1.31, taught as 1.3.' } },
  { t: 'Turbulence', s: 'A gust adds load factor',
    set: 'run:gust,win', labels: ['Low-speed', 'High-speed'],
    b: `<p>An upward gust raises the angle of attack. For a moment <b>both walls jump in</b>.</p>
<ul><li>At FL370 the strong gust reaches 1.28 g and the aircraft shakes.</li><li>At FL330 the same gust stays free of buffet.</li><li>So before turbulence the better question is not only “which speed”, but also “<b>which level</b>”.</li></ul>`,
    acts: [['run:gust,win', 'Gusts at FL370'], ['run:gustlow,win', 'Same gusts at FL330'], ['run:gust,env', 'In the envelope'], ['slow:0.5', 'Slow motion']],
    x: 'Turbulence at altitude: turbulence speed or Mach number from the manual, and enough buffet margin. A descent of 4,000 ft helps more than a speed change.',
    q: { q: 'Severe turbulence is expected and you are near the maximum altitude. What is the best preparation?', a: ['Descend to gain buffet margin and fly the turbulence speed', 'Climb above the maximum altitude', 'Fly at MMO', 'Reduce to the lowest selectable speed'], c: 0, why: 'A lower level gives margin on both sides at once.' } },
  { t: 'Centre of gravity', s: 'The tail pushes down',
    set: 'env:ft=38000,cg=17', labels: ['Coffin corner'],
    b: `<p>With a <b>forward CG</b> the tailplane pushes down harder. The wing must carry this too, as if the aircraft were heavier.</p>
<ul><li>CG 17 %: ceiling 40,300 ft in this model.</li><li>CG 25 %: 41,000 ft. CG 37 %: 42,000 ft.</li><li>An aft CG widens the window and saves fuel. The price is less static stability.</li></ul>`,
    acts: [['env:ft=38000,cg=17', 'Forward, 17 %'], ['env:ft=38000,cg=25', 'Middle, 25 %'], ['env:ft=38000,cg=37', 'Aft, 37 %']],
    x: 'Forward CG: higher stall speed, lower aerodynamic ceiling, more stable. Aft CG: the opposite.',
    q: { q: 'How does a forward CG influence the buffet limits?', a: ['It narrows the speed range', 'It widens the speed range', 'It has no influence', 'It only moves the high-speed limit up'], c: 0, why: 'More tail download needs more wing lift, so more CL.' } },
  { t: 'Temperature', s: 'It moves the thrust, not the walls',
    set: 'win:ft=37000,isa=15', labels: ['Low-speed', 'High-speed'],
    b: `<p>Warmer air at the same flight level and Mach number: the walls <b>do not move</b>.</p>
<ul><li>Lift depends on pressure and Mach number. Temperature does not appear.</li><li>TAS grows, from 447 kt to 467 kt with ISA +20.</li><li>But the engines lose <b>thrust</b>. The ceiling for 500 ft/min falls from 38,500 ft to 32,200 ft at 78 t.</li></ul>`,
    acts: [['win:ft=37000,isa=0', 'ISA'], ['win:ft=37000,isa=20', 'ISA +20'], ['env:ft=37000,isa=0,show=ceil', 'Ceilings, ISA'], ['env:ft=37000,isa=20,show=ceil', 'Ceilings, ISA +20']],
    x: 'Exam trap: the aerodynamic ceiling at a given mass, in pressure altitude, does not depend on temperature. The service ceiling does.',
    q: { q: 'Which ceiling falls when the air at altitude is warmer than ISA?', a: ['The service ceiling', 'The aerodynamic ceiling', 'The certified ceiling', 'None of them'], c: 0, why: 'Less density means less thrust. The buffet limits depend on pressure altitude and Mach number.' } },
  { g: 'Margins and ceilings' },
  { t: 'The 1.3 g margin', s: 'Room for turns and gusts',
    set: 'env:ft=35500,M=.745', labels: ['1.3 g', 'Coffin corner'],
    b: `<p>Nobody flies at the coffin corner. The dark line is the ceiling with <b>1.3 g</b>: here buffet only starts when the load factor reaches 1.3.</p>
<ul><li>1.3 g is a level turn with 40° bank, or a strong gust.</li><li>For 78 t this ceiling is 35,500 ft. It lies <b>5,500 ft below</b> the corner.</li><li>The aircraft sits exactly on it. The gust button uses up the margin.</li></ul>`,
    acts: [['gust:0.3', 'Gust of 0.3 g'], ['win:ft=35500,M=.745,bank=40', 'Turn with 40° bank'], ['env:ft=39000,M=.745', 'Too high: FL390'], ['env:ft=35500,M=.745', 'Back on the line']],
    x: 'AMC 25.251(e): the maximum altitude should allow a load factor increase of 0.3 g without buffet. 1.3 g corresponds to 40° bank.',
    q: { q: 'What does the 1.3 g buffet boundary mean?', a: ['Up to 0.3 g more than level flight is possible before buffet', 'The structure fails at 1.3 g', 'The stall speed is 1.3 times higher', 'The climb gradient is 1.3 %'], c: 0, why: 'It leaves room for 40° of bank, or for a gust.' } },
  { t: 'Which ceiling counts?', s: 'REC MAX is the lowest of three',
    set: 'env:ft=33000,show=ceil', labels: ['Certified', '1.3 g', 'Thrust'],
    b: `<p>Three lines limit the cruise level. The <b>lowest</b> one is the recommended maximum, REC MAX on an Airbus.</p>
<ul><li><b>Aerodynamic</b>: 0.3 g to the buffet.</li><li><b>Service</b>: at least a small rate of climb is left, here 500 ft/min at climb thrust.</li><li><b>Certified</b>: FL391 for this aircraft, from cabin pressure and tests.</li><li>65 t: the certificate counts. 78 t: aerodynamics. Warm air: thrust.</li></ul>`,
    acts: [['env:ft=33000,m=65,show=ceil', '65 t'], ['env:ft=33000,m=78,show=ceil', '78 t'], ['env:ft=33000,m=78,isa=20,show=ceil', '78 t, ISA +20'], ['env:ft=31000,m=88,show=ceil', '88 t']],
    x: 'Service ceiling of a jet: 500 ft/min. Absolute ceiling: 0 ft/min. At the absolute ceiling only one speed gives level flight.',
    q: { q: 'Which statement about the recommended maximum altitude is correct?', a: ['It is the most limiting of aerodynamic, thrust and certified limits', 'It is always the certified altitude', 'It does not depend on mass', 'It equals the coffin corner altitude'], c: 0, why: 'The flight management computer compares the limits for the actual mass and temperature.' } },
  { t: 'Green dot and the unstable side', s: 'Slow gets slower',
    set: 'win:ft=37000,m=82,M=.76', labels: ['Low-speed'],
    b: `<p>The green circle on the speed tape is <b>green dot</b>, the speed with the least drag. At FL370 and 82 t it is 248 kt. The cruise at M .78 is only 252 kt.</p>
<ul><li>Above green dot: a little slower means less drag. The speed recovers by itself.</li><li>Below green dot: slower means <b>more drag</b>. The speed runs away towards the amber wall.</li><li>Do not cruise below green dot.</li></ul>`,
    acts: [['win:ft=37000,m=82,M=.78', 'Cruise, M .78'], ['win:ft=37000,m=82,M=.70', 'Below green dot'], ['run:warm,win', 'Watch the speed decay'], ['tab:env', 'Move it yourself']],
    x: 'Speed instability (back side of the drag curve): below minimum drag speed more thrust is needed to fly slower.',
    q: { q: 'Below the minimum drag speed a small loss of speed', a: ['increases drag, so the speed falls further', 'decreases drag, so the speed recovers', 'does not change drag', 'raises the engine thrust limit'], c: 0, why: 'Induced drag grows faster than parasite drag falls. This is the unstable side.' } },
  { g: 'Reading the buffet chart' },
  { t: 'Find the speed range', s: 'From bank angle to two Mach numbers',
    set: 'chart:range,350,75,30', labels: [],
    b: `<p>FL350, 75 t, 30° bank. Follow the pink line.</p>
<ul><li>Start at the <b>bank angle</b> at the bottom right. Go up to the <b>mass line</b> for 75 t.</li><li>Go left to the curve for <b>FL350</b>. The line cuts it twice.</li><li>Go down: <b>M .61</b> is the slow limit and <b>M .82</b> the fast limit.</li></ul>`,
    acts: [['chart:range,350,75,30', 'Draw it again'], ['chart:range,350,75,0', 'Wings level'], ['chart:range,370,75,30', 'FL370'], ['chart:range,350,85,30', '85 t']],
    x: 'Real charts add lines for CG and give IAS too. The way is always the same: load factor, mass, altitude, Mach number.',
    q: { q: 'On the buffet onset chart the horizontal line cuts the altitude curve twice. What do the two points show?', a: ['Low-speed and high-speed buffet Mach numbers', 'VMO and MMO', 'Best range and best endurance', 'Two possible masses'], c: 0, why: 'Between the two points the flow stays attached.' } },
  { t: 'Read it backwards', s: 'From Mach number to bank angle',
    set: 'chart:limit,350,75,.78', labels: [],
    b: `<p>Now the question is: how steep may I turn at M .78? Start at the <b>Mach number</b>.</p>
<ul><li>Up to the curve for FL350, right to the line for 75 t, down to the bank angle.</li><li>Result: buffet at <b>1.35 g</b>, that is about <b>42°</b> of bank.</li><li>At FL370 only 1.23 g and 36° are left.</li></ul>`,
    acts: [['chart:limit,350,75,.78', 'FL350'], ['chart:limit,370,75,.78', 'FL370'], ['chart:limit,350,85,.78', '85 t'], ['chart:limit,350,75,.82', 'M .82']],
    x: 'If the chart gives a load factor, convert it: cos φ = 1 / n.',
    q: { q: 'The chart gives buffet onset at n = 1.15. Which bank angle is this?', a: ['30°', '15°', '40°', '45°'], c: 0, why: 'cos φ = 1 / 1.15 = 0.87, so φ = 30°.' } },
  { t: 'Find the highest level', s: 'With 1.3 g at M .78',
    set: 'chart:range,350,75,40', labels: [],
    b: `<p>Which level still gives 0.3 g at 75 t and M .78? Use <b>40° bank</b> and compare the curves.</p>
<ul><li>The horizontal line is fixed by mass and load factor.</li><li>FL350: the line passes inside the curve, from M .67 to M .79. M .78 fits.</li><li>FL370: the line passes <b>above</b> the curve. No speed gives 1.3 g.</li><li>So FL350 is the answer. After burning 10 t, try again.</li></ul>`,
    acts: [['chart:range,350,75,40', 'FL350'], ['chart:range,370,75,40', 'FL370'], ['chart:range,370,65,40', 'FL370, 65 t'], ['tab:practice', 'Practise reading']],
    x: 'The highest point of a curve is the coffin corner for that level. If the line touches it, only one Mach number is left.',
    q: { q: 'The horizontal line of n times mass passes above the curve of your flight level. What does this mean?', a: ['Buffet at every speed for this load factor', 'No buffet at any speed', 'Buffet only above MMO', 'The mass is too low'], c: 0, why: 'The wing cannot give this lift without buffet at that level.' } },
  { g: 'Flying near the corner' },
  { t: 'The speed decays', s: 'Warm air, thrust at the limit',
    set: 'run:warm,win', labels: ['Low-speed'],
    b: `<p>FL370, 82 t. The air gets 20 °C warmer. The autothrust is already at <b>maximum thrust</b>, and the Mach number still falls.</p>
<ul><li>The aircraft slides below green dot, to the unstable side.</li><li>More thrust is not available. <b>Height</b> is the only energy left.</li><li>So descend early and call ATC. The descent also opens the window.</li></ul>`,
    acts: [['run:warm,win', 'Nobody reacts'], ['run:warmfix,win', 'Descend to FL320'], ['run:warmfix,env', 'In the envelope'], ['task:warm', 'Fly it yourself']],
    x: 'Watch speed trend, thrust and temperature in cruise. A climb close to the ceiling in warm air can end below green dot.',
    q: { q: 'In cruise near the ceiling the speed falls although thrust is at maximum. What do you do?', a: ['Descend', 'Climb to colder air', 'Extend flaps', 'Wait until the speed is stable'], c: 0, why: 'Without thrust reserve only a descent can give back speed.' } },
  { t: 'The speed runs up', s: 'Wind shear near MMO',
    set: 'run:shear,win', labels: ['MMO', 'High-speed'], show: 'mmo',
    b: `<p>The headwind grows quickly. The Mach number runs from .79 through <b>MMO</b> to .826.</p>
<ul><li>Select a lower speed early. Use speed brakes with care: they also bring the buffet closer.</li><li>Keep the autopilot on if possible. Do <b>not pull hard</b>: extra g narrows the window on the fast side.</li><li>Do not overcorrect into the amber side.</li></ul>`,
    acts: [['run:shear,win', 'Watch again'], ['view:wing', 'Wing section'], ['win:ft=36000,M=.82,show=mmo', 'At MMO'], ['task:shear', 'Fly it yourself']],
    x: 'On Airbus aircraft the OVERSPEED warning comes at VMO +4 kt or MMO +0.006. Near the ceiling “slower” and “faster” are both dangerous, so small corrections are the rule.',
    q: { q: 'Why should you avoid a hard pull-up during an overspeed at high altitude?', a: ['The load factor brings high-speed buffet closer', 'The engines would flame out', 'The IAS would rise further', 'The flaps could extend'], c: 0, why: 'More lift at high Mach number makes the shock stronger.' } },
  { t: 'Stall near the ceiling', s: 'It takes thousands of feet',
    set: 'run:stall,win', labels: ['Low-speed'],
    b: `<p>FL380, 80 t, thrust at idle. The speed falls through the amber wall and the wing <b>stalls</b>.</p>
<ul><li>First <b>nose down</b>, until the stall warning stops. Then wings level.</li><li>Thrust is weak up here. It cannot replace the descent.</li><li>Wait for speed, then pull out <b>gently</b>. Pulling early brings the buffet back.</li><li>In this example it takes about 7,000 ft.</li></ul>`,
    acts: [['run:stall,win', 'Watch again'], ['run:stall,env', 'In the envelope'], ['run:stall,wing', 'Wing section'], ['slow:0.5', 'Slow motion']],
    x: 'Recovery from low-speed and high-speed buffet differs in speed, but both begin with less angle of attack. When in doubt: unload and descend.',
    q: { q: 'What is the first action in a stall at high altitude?', a: ['Reduce the angle of attack', 'Select TOGA and hold altitude', 'Extend slats', 'Use rudder to raise a wing'], c: 0, why: 'Only a smaller angle of attack attaches the flow again. Expect a large height loss.' } },
  { t: 'Your turn', s: 'Five situations near the limit',
    set: 'task:turb,win', labels: [],
    b: `<p>Turbulence at <b>FL380</b>, 78 t. The margin is under 0.2 g. Use the buttons in the picture and get back to 0.3 g.</p>
<ul><li><b>Level</b> gives the most margin.</li><li><b>Mach</b> puts you in the middle of the window.</li><li><b>Bank</b> costs margin.</li><li>The tab “Fly” has four more situations, also with the U-2A.</li></ul>`,
    acts: [['task:turb,win', 'Start again'], ['task:turn', 'Turn at FL370'], ['task:u2', 'U-2A at 70,500 ft'], ['tab:fly', 'All situations']],
    x: 'Memory aid: high, heavy, turning and rough air all narrow the window. Lower, lighter, level and calm all widen it.',
    q: { q: 'Which combination gives the smallest margin to buffet?', a: ['High level, high mass, bank and turbulence', 'Low level, low mass, wings level', 'High level, low mass, aft CG', 'Low level, high mass, wings level'], c: 0, why: 'All four raise the lift coefficient that the wing has to give.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'coffin-corner', open: setupLesson, act, isActive: lesActive }); }
function setupLesson(k) { S.slow = 1; act(lessonItems[k].set); if (lessonItems[k].show) { S.show = lessonItems[k].show; ENV.redo(); } }
const POSE0 = { ac: 'a321', ft: 35000, M: 0.78, m: 78, bank: 0, cg: 25, isa: 0 };
const poseOf = v => { const o = Object.assign({}, POSE0, { show: '' }); v.split(',').filter(Boolean).forEach(p => { const [k, x] = p.split('='); o[k] = k === 'ac' || k === 'show' ? x : +x; }); return o; };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), p = v.split(',');
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); return; } if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; syncUi(); return; }
  if (k === 'gust') { if (S.src !== 'set') setPose({}); if (S.view === 'chart') go('win'); gust(+v); return; }
  if (k === 'win' || k === 'env' || k === 'wing') { const o = poseOf(v); ENV.redo(); setPose(o); go(k); return; }
  if (k === 'run') { S.show = LES && LES.current >= 0 && lessonItems[LES.current].show || ''; startRun(p[0]); go(p[1] || (S.view === 'chart' ? 'win' : S.view)); return; }
  if (k === 'task') { S.show = p[0] === 'shear' ? 'mmo' : ''; if (!p[1]) Rahmen.show('fly', true); startTask(p[0]); go(p[1] || (S.view === 'env' ? 'env' : 'win')); return; }
  if (k === 'chart') showBoard(p[0] === 'range' ? { dir: 'range', fl: +p[1], m: +p[2], b: +p[3] } : { dir: 'limit', fl: +p[1], m: +p[2], M: +p[3], b: 0 });
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), p = v.split(',');
  if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'gust') return S.gust >= 0; if (k === 'run') return S.src === 'run' && S.run === p[0] && S.view === (p[1] || S.view); if (k === 'task') return isTask() && S.task === p[0];
  if (k === 'win' || k === 'env' || k === 'wing') { const o = poseOf(v); return S.src === 'set' && S.view === k && Object.keys(o).every(q => S[q] === o[q]); }
  if (k === 'chart') { const h = S.ch; return S.view === 'chart' && h.dir === p[0] && h.fl === +p[1] && h.m === +p[2] && (p[0] === 'range' ? h.b === +p[3] : h.M === +p[3]); } return false;
}
