// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Bahnen, Bedingungen, Marken, Zeit und Ansicht ein.
// Alle Zahlen im Text kommen aus der Rechnung (05-rechnen.js), damit Text und Bild gleich sind.
const Lc = o => ({ ...P.defaults(), ...o }), Ls = o => P.speeds(Lc(o)), rf = r => fmt(Math.round(r / 5) * 5) + ' ft/min', J = { ac: 'a321', m: 75000, pa: 10000, oat: -5 }, OB = { ob: true, obx: 1000, obh: 48.8 };
const S0 = Ls({}), SJ = Ls(J), airR = (o, v) => P.runAir(Lc(o), v, { T: 400 }), g2 = v => P.atX(airR({}, v), 2000).h, t1 = v => P.atH(airR({}, v), 1000 * FT).t, obR = v => P.runDep(Lc(OB), v, { T: 90 }).ev.find(e => e.k === 'ob').clear / FT;
const slow = { n: '52 kt', v: 52, col: C.x3 }, tClimb = (v, o, H) => H * FT / P.perf(Lc(o), v).vz;
const ALTS = h => Ls({ pa: h, oat: P.isaT(h) }), A8 = ALTS(8000), A10 = ALTS(10000), F10 = Ls({ flap: 10 }), F30 = Ls({ flap: 30 }), M9 = Ls({ m: 907 }), HOT = Ls({ pa: 5000, oat: 30 }), T2 = tClimb(S0.vx, {}, 1000), CC = P.perf(Lc({}), 85), W20 = P.perf(Lc({ wind: 20 }), S0.vx), WT = P.perf(Lc({ wind: -10 }), S0.vx);
const LESSONS = [
  { g: 'The two best climbs' },
  { t: 'Steepest or fastest', s: 'Vx and Vy side by side',
    set: { view: 'side', T: 90, rate: 8 }, labels: ['Vx', 'Vy'],
    b: `<p>Two identical Cessna 172S climb at full power from the same point. The blue one flies <b>V<sub>X</sub></b>, ${kt(S0.vx)}. The green one flies <b>V<sub>Y</sub></b>, ${kt(S0.vy)}. The blue path is steeper. The green aircraft is higher at every moment, but also further away.</p>
<ul><li>V<sub>X</sub> is the best <b>angle</b>: most height for each metre flown.</li><li>V<sub>Y</sub> is the best <b>rate</b>: most height for each minute.</li><li>Every upright line under a path marks 10 seconds.</li></ul>`,
    acts: [['t:0', 'Again'], ['view:chase', 'From behind'], ['view:side', 'From the side'], ['ex:1', 'Heights in true scale'], ['ex:3', 'Heights × 3']],
    x: 'V<sub>X</sub>: best angle, for obstacles. V<sub>Y</sub>: best rate, to reach a height soon. V<sub>X</sub> is always the lower speed, until both meet at the absolute ceiling.',
    q: { q: 'You want to be at 3,000 ft as early as possible. Which speed do you fly?', a: ['VY', 'VX', 'The slowest possible speed', 'The speed of least drag'], c: 0, why: 'As early as possible means the best rate: VY.' } },
  { t: 'Same distance', s: 'Vx wins on height per metre',
    set: { view: 'side', T: 66, rate: 6, gate: 2000 }, labels: ['Vx', 'Vy'],
    b: `<p>The white gate stands 2,000 m from the start. Compare the <b>heights</b> there: V<sub>X</sub> passes it at ${ft(g2('vx'))}, V<sub>Y</sub> at ${ft(g2('vy'))}.</p>
<ul><li>The difference is only ${ft(g2('vx') - g2('vy'))}. In a steady climb, V<sub>X</sub> is a small advantage, not a miracle.</li><li>The green aircraft is at the gate first. It is faster, so it had less time to climb.</li></ul>`,
    acts: [['gate:1000', 'Gate at 1,000 m'], ['gate:2000', 'Gate at 2,000 m'], ['view:gate', 'At the gate'], ['view:side', 'From the side']],
    x: 'Height ÷ distance is the climb gradient. The best gradient is found at V<sub>X</sub>.',
    q: { q: 'After the same distance flown, which aircraft is higher?', a: ['The one that climbs at VX', 'The one that climbs at VY', 'Both are at the same height', 'The faster one'], c: 0, why: 'VX gives the most height per distance.' } },
  { t: 'Same height', s: 'Vy wins on height per minute',
    set: { view: 'side', T: 95, rate: 8, plane: 1000 * FT }, labels: ['Vx', 'Vy'],
    b: `<p>The white surface lies 1,000 ft above the start. Compare the <b>times</b>: V<sub>Y</sub> reaches it after ${Math.round(t1('vy'))} seconds, V<sub>X</sub> after ${Math.round(t1('vx'))}.</p>
<ul><li>V<sub>Y</sub> climbs at ${rf(S0.py.roc)}, V<sub>X</sub> at ${rf(S0.px.roc)}.</li><li>The blue aircraft needs less distance for the same height, but more time.</li></ul>`,
    acts: [['plane:500', '500 ft'], ['plane:1000', '1,000 ft'], ['view:chase', 'From behind'], ['view:side', 'From the side']],
    x: 'Read the question carefully: «shortest time» or «rate» means V<sub>Y</sub>, «shortest distance», «angle» or «gradient» means V<sub>X</sub>.',
    q: { q: 'An aircraft climbs at 700 ft/min. How long does it need for 3,500 ft?', a: ['5 minutes', '7 minutes', '4 minutes', '3.5 minutes'], c: 0, why: '3,500 ÷ 700 = 5 minutes.' } },
  { g: 'Where they come from' },
  { t: 'Excess thrust makes the angle', s: 'sin γ = (T − D) ÷ W',
    set: { view: 'near', T: 120, rate: 1, ex: 1, lanes: [{ n: 'You', v: 62, col: C.you }], arrows: 'force', loop: 1 }, labels: ['Thrust', 'Drag', 'Weight'],
    b: `<p>In a climb, the thrust carries the <b>drag</b> and also a <b>part of the weight</b>, because the path points uphill. The two arrows behind the aircraft are together as long as the thrust in front.</p>
<ul><li>What the drag leaves over is the <b>excess thrust</b>. The more is left, the steeper you can climb.</li><li>Change the speed and watch the yellow arrow: it is longest at V<sub>X</sub>, ${kt(S0.vx)}.</li><li>Slower, the induced drag grows. Faster, the parasite drag grows and the propeller pulls less.</li></ul>`,
    acts: [['v:50', '50 kt'], ['v:62', '62 kt'], ['v:85', '85 kt'], ['v:105', '105 kt'], ['tab:curves', 'See the curves']],
    x: 'The climb angle depends on the <b>excess thrust</b> per weight: sin γ = (T − D) ÷ W. V<sub>X</sub> is where T − D is greatest.',
    q: { q: 'Thrust 2,400 N, drag 1,300 N, weight 11,000 N. What is the climb gradient?', a: ['10 %', '22 %', '12 %', '5 %'], c: 0, why: '(2,400 − 1,300) ÷ 11,000 = 0.10, so 10 %.' } },
  { t: 'Excess power makes the rate', s: 'Height gained in one second',
    set: { view: 'tri', T: 120, rate: 1, ex: 1, lanes: [LX, LY], arrows: 'tri', loop: 1 }, labels: ['Height', 'Distance', 'Thrust', 'Drag', 'Weight'],
    b: `<p>The triangles show <b>one second</b> of flight in true scale. V<sub>Y</sub> covers more distance and gains a little more height in the same second. V<sub>X</sub> has the steeper triangle.</p>
<ul><li>Rate = speed × angle. Faster than V<sub>X</sub> the angle shrinks slowly at first, and the higher speed more than makes up for it. At V<sub>Y</sub> the product is greatest.</li><li>Power is force × speed, so the rate depends on the <b>excess power</b>.</li></ul>`,
    acts: [['arrows:tri', 'One second'], ['arrows:force', 'The forces'], ['view:tri', 'Both aircraft'], ['tab:curves', 'See the curves']],
    x: 'Rate of climb = (power available − power required) ÷ weight. V<sub>Y</sub> is where the excess power is greatest.',
    q: { q: 'What decides the rate of climb?', a: ['Excess power', 'Excess thrust', 'Excess lift', 'Total thrust'], c: 0, why: 'In a steady climb the lift is even a little smaller than the weight. The rate comes from excess power.' } },
  { t: 'Reading the curve', s: 'Tangent and top',
    set: { view: 'slice', T: 60, play: 0 }, labels: ['Vx', 'Vy'],
    b: `<p>The white line at the front shows the rate of climb for every speed at sea level. Its <b>top</b> is V<sub>Y</sub>. For V<sub>X</sub>, draw a line from the zero point that just <b>touches</b> the curve.</p>
<ul><li>The slope of a line from zero is height ÷ distance. The steepest line that still reaches the curve gives the best angle.</li><li>On the left the curve ends at the stall, on the right at the highest level speed.</li></ul>`,
    acts: [['view:slice', 'The curve'], ['view:hill', 'All altitudes'], ['tab:curves', 'Tap your own speed']],
    x: 'Rate of climb against TAS: tangent from the origin = V<sub>X</sub>, highest point = V<sub>Y</sub>. The tangent always touches left of the top.',
    q: { q: 'Which point on the curve of rate of climb against speed gives VY?', a: ['The highest point', 'The tangent from the origin', 'The right end', 'The point at the stall'], c: 0, why: 'VY is the best rate, so the top of the curve.' } },
  { g: 'Climbing out' },
  { t: 'Over the power line', s: 'Here Vx decides',
    set: { mode: 'dep', view: 'side', T: 60, rate: 3, c: OB }, labels: ['Vx', 'Vy', 'Power'],
    b: `<p>Take-off with a power line 160 ft high, 1,000 m from the start of the runway. Flying V<sub>X</sub>, you pass ${fmt(obR('vx'))} ft above the wires. Flying V<sub>Y</sub>, you would be ${fmt(-obR('vy'))} ft too low.</p>
<ul><li>The gap is larger than in the steady climb. Going faster <b>costs height first</b>: from lift-off to V<sub>Y</sub>, the engine puts energy into speed.</li><li>By the book, clear an obstacle by at least 50 ft. This is too tight for real life.</li></ul>`,
    acts: [['t:0', 'Again'], ['view:wires', 'At the wires'], ['view:side', 'From the side'], ['view:chase', 'From behind'], ['c:obh=61', 'Wires 200 ft high'], ['c:obh=48.8', 'Wires 160 ft high']],
    x: 'Obstacle ahead: V<sub>X</sub> until it is cleared. The speed for the 50 ft point after a short-field take-off is lower still (56 kt with flaps 10° in this handbook).',
    q: { q: 'Trees stand close behind the runway. Which speed do you hold after lift-off?', a: ['VX until clear, then VY', 'VY until clear, then VX', 'VY all the time', 'The cruise climb speed'], c: 0, why: 'Angle first, rate afterwards.' } },
  { t: 'Clear? Then lower the nose', s: 'Vx is a tool for a minute',
    set: { mode: 'dep', view: 'side', T: 110, rate: 6, c: { ...OB, obh: 45 }, lanes: [{ n: 'Vx, then Vy', v: 'vxy', col: C.vy, kt: false }, { n: 'Vx only', v: 'vx', col: C.vx, kt: false }] }, labels: ['Vx, then Vy', 'Vx only', 'Power'],
    b: `<p>Both clear the wires at V<sub>X</sub>. Then the green one lowers the nose and goes to V<sub>Y</sub>. For a short time it climbs less, because it gains speed. After that it climbs faster.</p>
<ul><li>At V<sub>X</sub> the nose is high: you see little ahead, the engine gets little cooling air, and the stall is only ${fmt(S0.vx - S0.vs)} kt away.</li><li>If the engine stops at V<sub>X</sub>, the nose must go down at once.</li><li>Each further 1,000 ft takes ${Math.round(tClimb(S0.vx, {}, 1000))} s at V<sub>X</sub> and ${Math.round(tClimb(S0.vy, {}, 1000))} s at V<sub>Y</sub>.</li></ul>`,
    acts: [['t:0', 'Again'], ['view:chase', 'From behind'], ['view:cockpit', 'From the cockpit'], ['view:side', 'From the side']],
    x: 'Use V<sub>X</sub> only as long as you need it. It is close to the stall and hard on the engine.',
    q: { q: 'Why do you not climb at VX for longer than needed?', a: ['Little cooling air, poor view ahead, close to the stall', 'The wing could be overloaded', 'The rate of climb is highest there', 'The fuel flow is lower at VY'], c: 0, why: 'Low speed and a high nose: less cooling, less view and a small margin to the stall.' } },
  { t: 'Slower is not steeper', s: 'Pulling the nose up too far',
    set: { view: 'side', T: 90, rate: 8, lanes: [LX, slow] }, labels: ['Vx', '52 kt'],
    b: `<p>The wires come closer and you feel like pulling. The orange Cessna has slowed to <b>52 kt</b>. Its nose is higher, but its path is <b>flatter</b>: ${pc(P.perf(Lc({}), 52).grad)} instead of ${pc(S0.px.grad)}.</p>
<ul><li>Below V<sub>X</sub> the induced drag grows quickly and eats the excess thrust.</li><li>Pulling trades speed for height once. After that you are left with the worse climb.</li><li>The way out feels wrong but is right: lower the nose to V<sub>X</sub>.</li></ul>`,
    acts: [['v2:52', '52 kt'], ['v2:49', '49 kt'], ['v2:58', '58 kt'], ['noses:1', 'Compare the noses'], ['view:side', 'From the side']],
    x: 'Both slower and faster than V<sub>X</sub>, the climb angle gets smaller.',
    q: { q: 'You climb 8 kt below VX. What improves the climb angle?', a: ['Lower the nose and speed up to VX', 'Raise the nose', 'Lower more flaps', 'Keep the speed and wait'], c: 0, why: 'At VX the excess thrust is greatest. Slower means more drag.' } },
  { t: 'Cruise climb', s: 'A little faster, almost as good',
    set: { view: 'side', T: 95, rate: 8, plane: 1000 * FT, lanes: [LY, { n: '85 kt', v: 85, col: C.x3 }] }, labels: ['Vy', '85 kt'],
    b: `<p>Near its top the curve is flat. At <b>85 kt</b> you still climb at ${rf(CC.roc)}, against ${rf(S0.py.roc)} at V<sub>Y</sub>. And you get ahead faster.</p>
<ul><li>More cooling air for the engine and a better view over the nose.</li><li>The handbook gives 75 to 85 kt for the en-route climb at sea level.</li></ul>`,
    acts: [['v2:85', '85 kt'], ['v2:80', '80 kt'], ['v2:95', '95 kt'], ['noses:1', 'Compare the noses'], ['view:side', 'From the side']],
    x: 'Order of the speeds: V<sub>X</sub>, V<sub>Y</sub>, cruise climb speed.',
    q: { q: 'What is the main reason for a cruise climb above VY?', a: ['Better cooling, view and progress for a small loss of rate', 'A steeper climb', 'A higher rate of climb', 'A lower stalling speed'], c: 0, why: 'You give up a little rate and gain cooling, view and distance.' } },
  { g: 'What changes them' },
  { t: 'Weight', s: 'Heavy needs more speed',
    set: { view: 'side', T: 80, rate: 7, lanes: [{ n: 'Heavy, Vx', v: 'vx', col: C.vx }, { n: 'Light, Vx', v: 'vx', c: { m: 907 }, col: C.x3 }] }, labels: ['Heavy', 'Light'],
    b: `<p>Both fly their own V<sub>X</sub>. The heavy Cessna has 1,157 kg, the light one 907 kg. The light one climbs at ${pc(M9.px.grad)} instead of ${pc(S0.px.grad)}.</p>
<ul><li>More weight needs more lift, and that means more induced drag. The best speeds move <b>up</b>: V<sub>X</sub> from ${kt(M9.vx)} to ${kt(S0.vx)}, V<sub>Y</sub> from ${kt(M9.vy)} to ${kt(S0.vy)}.</li><li>The same excess thrust also has to lift more weight: angle and rate both fall.</li></ul>`,
    acts: [['v12:vx', 'Both at Vx'], ['v12:vy', 'Both at Vy'], ['view:chase', 'From behind'], ['view:side', 'From the side']],
    x: 'Higher mass: V<sub>X</sub> and V<sub>Y</sub> increase, gradient and rate of climb decrease.',
    q: { q: 'The aircraft is lighter than usual. What happens to VX and VY?', a: ['Both are lower', 'Both are higher', 'VX lower, VY higher', 'They stay the same'], c: 0, why: 'Less weight, less lift needed, lower best speeds.' } },
  { t: 'Flaps', s: 'Lower Vx, but a flatter climb',
    set: { view: 'side', T: 80, rate: 7, lanes: [{ n: 'Flaps 30°', v: 'vx', c: { flap: 30 }, col: C.x3 }, { n: 'Flaps up', v: 'vx', col: C.vx }] }, labels: ['Flaps up', 'Flaps 30', 'Flaps 10'],
    b: `<p>Each aircraft flies the V<sub>X</sub> for its own flap setting. With flaps 30° the path is clearly flatter: ${pc(F30.px.grad)} instead of ${pc(S0.px.grad)}. Flaps add drag, and drag takes away excess thrust.</p>
<ul><li>V<sub>X</sub> gets lower: ${kt(F10.vx)} with 10° and ${kt(F30.vx)} with 30°.</li><li>Flaps 10° help to <b>lift off earlier</b>. In the climb they cost a little: ${pc(F10.px.grad)}.</li><li>After a go-around, raise the flaps in steps. That gives the climb back.</li></ul>`,
    acts: [['f2:10', 'Flaps 10°'], ['f2:30', 'Flaps 30°'], ['view:flaps', 'Look at the flaps'], ['view:side', 'From the side']],
    x: 'Flaps down: V<sub>X</sub>, V<sub>Y</sub>, gradient and rate all decrease. The landing gear does the same.',
    q: { q: 'What do take-off flaps do to the climb gradient after lift-off?', a: ['They reduce it', 'They increase it', 'Nothing', 'They increase it at high altitude only'], c: 0, why: 'They shorten the ground roll, but their drag makes the climb flatter.' } },
  { t: 'Altitude', s: 'Vx up, Vy down',
    set: { view: 'side', T: 90, rate: 8, lanes: [{ n: 'Sea level', v: 'vy', col: C.vy }, { n: '8,000 ft', v: 'vy', c: { pa: 8000, oat: -1 }, col: C.x3 }] }, labels: ['Sea level', '8,000 ft'],
    b: `<p>Two climbs at V<sub>Y</sub>, drawn from the same starting point: one begins at sea level, one at 8,000 ft. In thin air the engine gives less power, and the rate falls from ${rf(S0.py.roc)} to ${rf(A8.py.roc)}.</p>
<ul><li>V<sub>X</sub> as indicated airspeed <b>rises</b>: ${kt(S0.vx)} at sea level, ${kt(A10.vx)} at 10,000 ft.</li><li>V<sub>Y</sub> as indicated airspeed <b>falls</b>: ${kt(S0.vy)} and ${kt(A10.vy)}.</li><li>As true airspeed, both rise: V<sub>Y</sub> from ${Math.round(S0.py.tas / KT)} to ${Math.round(A10.py.tas / KT)} kt.</li></ul>`,
    acts: [['v12:vx', 'Both at Vx'], ['v12:vy', 'Both at Vy'], ['view:chase', 'From behind'], ['view:side', 'From the side']],
    x: 'Climbing, piston aeroplane: V<sub>X</sub> (IAS) increases, V<sub>Y</sub> (IAS) decreases, both increase as TAS. Angle and rate decrease.',
    q: { q: 'You climb at VY from sea level to 10,000 ft. How do you change the indicated airspeed?', a: ['Reduce it slowly', 'Increase it slowly', 'Keep it constant', 'Reduce it until the stall warning'], c: 0, why: 'VY as IAS falls with altitude, in this Cessna by about 0.2 kt per 1,000 ft.' } },
  { t: 'Where they meet', s: 'Service and absolute ceiling',
    set: { view: 'hill', T: 60, play: 0, c: { pa: 8000, oat: -1 } }, labels: ['Vx', 'Vy', 'Absolute'],
    b: `<p>This hill shows the rate of climb for every speed and every altitude. The green line on the ridge is V<sub>Y</sub>, the blue one is V<sub>X</sub>. Towards the back, the hill gets lower and narrower until <b>both lines meet</b>.</p>
<ul><li><b>Service ceiling</b>: the best rate is still 100 ft/min. In this model near ${fmt(Math.round(P.ceiling(Lc({}), 100) / 100) * 100)} ft at full weight.</li><li><b>Absolute ceiling</b>: the rate is zero, near ${fmt(Math.round(P.ceiling(Lc({}), 0) / 100) * 100)} ft. Only one speed is left, so V<sub>X</sub> = V<sub>Y</sub>.</li></ul>`,
    acts: [['h:0', 'Sea level'], ['h:8000', '8,000 ft'], ['h:14000', '14,000 ft'], ['h:16500', '16,500 ft'], ['view:back', 'From the ceiling'], ['view:hill', 'The whole hill']],
    x: 'At the absolute ceiling V<sub>X</sub> = V<sub>Y</sub>, and the rate of climb is zero. Service ceiling: 100 ft/min for propeller aeroplanes.',
    q: { q: 'What is true at the absolute ceiling?', a: ['VX equals VY and the rate of climb is zero', 'VX is greater than VY', 'The rate of climb is 100 ft/min', 'VY equals the stalling speed'], c: 0, why: 'No excess power is left, and only one speed allows level flight.' } },
  { t: 'A hot day', s: 'Density altitude, not the altimeter',
    set: { view: 'side', T: 90, rate: 8, lanes: [{ n: 'ISA, 5 °C', v: 'vy', c: { pa: 5000, oat: 5 }, col: C.vy }, { n: 'Hot, 30 °C', v: 'vy', c: { pa: 5000, oat: 30 }, col: C.x3 }] }, labels: ['ISA', 'Hot'],
    b: `<p>Both climb from 5,000 ft. On the hot day the air is as thin as at <b>${fmt(Math.round(HOT.da / 100) * 100)} ft</b>. The rate falls from ${rf(ALTS(5000).py.roc)} to ${rf(HOT.py.roc)}.</p>
<ul><li>Take V<sub>X</sub>, V<sub>Y</sub> and the climb figures for the <b>density altitude</b>.</li><li>Warm air does the same as altitude: V<sub>X</sub> a little higher, V<sub>Y</sub> a little lower, less angle and less rate.</li></ul>`,
    acts: [['v12:vy', 'Both at Vy'], ['v12:vx', 'Both at Vx'], ['view:chase', 'From behind'], ['view:side', 'From the side']],
    x: 'High temperature = high density altitude = smaller gradient and lower rate of climb.',
    q: { q: 'The temperature rises by 20 °C at the same pressure altitude. What happens to the climb gradient?', a: ['It decreases', 'It increases', 'It stays the same', 'Only the rate changes'], c: 0, why: 'Thinner air: less thrust and power, so both angle and rate decrease.' } },
  { t: 'Wind', s: 'The angle over the ground',
    set: { view: 'side', T: 80, rate: 7, gate: 1000, c: { wind: 20 }, lanes: [{ n: 'Headwind', v: 'vx', col: C.vx }, { n: 'No wind', v: 'vx', c: { wind: 0 }, col: C.x3 }] }, labels: ['Headwind', 'No wind', 'Tailwind'],
    b: `<p>Both fly V<sub>X</sub>, one into <b>20 kt of headwind</b>. After the same time both are at the same height. But the headwind has held one of them back, so its path over the ground is steeper: ${pc(W20.gnd)} instead of ${pc(S0.px.gnd)}.</p>
<ul><li>The <b>rate of climb</b> stays the same. The aircraft only feels the air around it.</li><li>10 kt of tailwind make it ${pc(WT.gnd)}. This can put you into the obstacle.</li><li>V<sub>X</sub> and V<sub>Y</sub> themselves are defined in the air mass and do not change.</li></ul>`,
    acts: [['w1:20', '20 kt headwind'], ['w1:-10', '10 kt tailwind'], ['view:chase', 'From behind'], ['view:side', 'From the side']],
    x: 'Wind: no effect on the rate of climb and on the still-air gradient. Headwind makes the flight path angle over the ground steeper, tailwind flatter.',
    q: { q: 'What does a tailwind do after take-off?', a: ['Flatter path over the ground, same rate of climb', 'Flatter path and lower rate of climb', 'Steeper path, same rate of climb', 'Same path, lower rate of climb'], c: 0, why: 'More ground passes below in each minute, but the feet per minute stay the same.' } },
  { g: 'Jets' },
  { t: 'The jet', s: 'Vx is the speed of least drag',
    set: { view: 'side', T: 70, rate: 5, ex: 2, c: J }, labels: ['Vx', 'Vy', 'Thrust', 'Drag'],
    b: `<p>Two A321neo of 75 tonnes climb from 10,000 ft. V<sub>X</sub> is ${kt(SJ.vx)}, exactly the speed of least drag <b>V<sub>MD</sub></b>. V<sub>Y</sub> is ${kt(SJ.vy)}, far above it.</p>
<ul><li>A jet engine gives nearly the same thrust at every speed. So the most thrust is left over where the drag is least.</li><li>Power is thrust × speed. It grows with speed, and that pushes V<sub>Y</sub> up.</li><li>Airliners climb near V<sub>Y</sub>. V<sub>X</sub> is for a steep path when a height restriction is close.</li></ul>`,
    acts: [['t:0', 'Again'], ['view:chase', 'From behind'], ['arrows:force', 'Show the forces'], ['view:near', 'Beside'], ['view:side', 'From the side'], ['tab:curves', 'See the curves']],
    x: 'Jet: V<sub>X</sub> = V<sub>MD</sub>, V<sub>Y</sub> well above V<sub>MD</sub>. Propeller: V<sub>X</sub> below V<sub>MD</sub>.',
    q: { q: 'At which speed does a jet reach its best climb angle?', a: ['VMD', 'VMP', '1.32 × VMD', 'VMO'], c: 0, why: 'Constant thrust: the excess thrust is greatest at the speed of least drag.' } },
  { t: 'Propeller against jet', s: 'Thrust that fades with speed',
    set: { view: 'near', T: 120, rate: 1, ex: 1, loop: 1, lanes: [{ n: 'You', v: 74, col: C.you }], arrows: 'force' }, labels: ['Thrust', 'Drag'],
    b: `<p>Watch the blue thrust arrow of the Cessna while you change the speed. The faster it flies, the <b>less the propeller pulls</b>. The least drag is at V<sub>MD</sub>, ${kt(S0.vmd)}, but at lower speed there is more thrust. So the best angle is at ${kt(S0.vx)}, below V<sub>MD</sub>.</p>
<ul><li>Propeller: V<sub>X</sub> below V<sub>MD</sub>, V<sub>Y</sub> between V<sub>MP</sub> and about V<sub>MD</sub>.</li><li>Jet: V<sub>X</sub> at V<sub>MD</sub>, V<sub>Y</sub> well above.</li></ul>`,
    acts: [['v:55', '55 kt'], ['v:62', '62 kt'], ['v:74', '74 kt'], ['v:100', '100 kt'], ['tab:curves', 'See the curves']],
    x: 'Propeller: thrust falls with speed, power stays about the same. Jet: thrust stays about the same, power grows with speed.',
    q: { q: 'Why is VX of a propeller aeroplane below VMD?', a: ['Its thrust is greater at lower speed', 'Its drag is least there', 'Its power is constant', 'Its wing stalls later'], c: 0, why: 'A bit more drag is outweighed by the extra thrust at lower speed.' } },
  { g: 'Numbers' },
  { t: 'Gradient in per cent', s: 'Feet per minute ÷ knots',
    set: { view: 'side', T: 66, rate: 6, gate: 1000, plane: null, lanes: [LY] }, labels: ['Vy'],
    b: `<p>A gradient of 10 % means 10 m up for every 100 m ahead. There is a quick way from the cockpit instruments: <b>rate of climb ÷ ground speed</b> gives about the per cent.</p>
<ul><li>${fmt(S0.py.roc)} ft/min ÷ ${Math.round(S0.py.gs / KT)} kt = about ${(S0.py.roc / (S0.py.gs / KT)).toFixed(1)} %. Exactly it is ${pc(S0.py.gnd)}.</li><li>It works because 1 kt is about 100 ft/min.</li><li>The other way round: a departure asks for 5 %, your ground speed is 80 kt. You need 5 × 80 = 400 ft/min.</li><li>Do not mix up per cent and degrees: 10 % is only 5.7°.</li></ul>`,
    acts: [['gate:1000', '1,000 m'], ['gate:2000', '2,000 m'], ['tab:practice', 'Practise with numbers']],
    x: 'Gradient (%) ≈ rate of climb (ft/min) ÷ ground speed (kt). Precisely, 1 kt = 101.3 ft/min.',
    q: { q: 'A departure requires 6 %. Your ground speed is 90 kt. Which rate of climb do you need?', a: ['540 ft/min', '900 ft/min', '360 ft/min', '150 ft/min'], c: 0, why: '6 × 90 = 540 ft/min.' } },
  { t: 'Will it clear?', s: 'From 50 ft to the obstacle',
    set: { mode: 'dep', view: 'wires', T: 60, rate: 3, c: { ...OB, pa: 3000, oat: 25, obx: 1500 } }, labels: ['Vx', 'Vy', 'Power'],
    b: `<p>Aerodrome at 3,000 ft, 25 °C, the same wires, now 1,500 m from the start. Do the sum first: height at the obstacle = <b>50 ft + distance after the 50 ft point × gradient</b>.</p>
<ul><li>At V<sub>X</sub> you clear by ${fmt(P.runDep(Lc({ ...OB, pa: 3000, oat: 25, obx: 1500 }), 'vx', { T: 120 }).ev.find(e => e.k === 'ob').clear / FT)} ft. Not enough: plan for at least 50 ft.</li><li>Ways out: less weight, a cooler hour, another runway, or a turn before the wires.</li><li>With 10 kt of tailwind it does not work at all.</li></ul>`,
    acts: [['c:m=1157,wind=0,oat=25', '25 °C, full'], ['c:m=1157,wind=0,oat=5', '5 °C'], ['c:m=998,wind=0,oat=25', '998 kg'], ['c:m=1157,wind=-10,oat=25', '10 kt tailwind'], ['view:side', 'From the side'], ['view:wires', 'At the wires']],
    x: 'Measure the distance from the point where 50 ft are reached, not from lift-off or the start of the runway.',
    q: { q: 'You reach 15 m (50 ft) and climb at 8 %. An obstacle of 60 m stands 1,000 m further on. By how much do you clear it?', a: ['35 m', '20 m', '80 m', 'You do not clear it'], c: 0, why: '15 + 1,000 × 0.08 = 95 m. 95 − 60 = 35 m.' } },
  { t: 'Fly it yourself', s: 'Vx to the wires, then Vy',
    set: { mode: 'dep', view: 'chase', T: 60, rate: 2, c: { ...OB, obh: 45 }, lanes: [{ n: 'Vx, then Vy', v: 'vxy', col: C.vy, kt: false }] }, labels: ['Power', 'Vx, then Vy'],
    b: `<p>Now you hold the nose. In the tab <b>Fly</b> you take over right after lift-off. Clear the wires, then climb to 1,000 ft as quickly as you can. This is how it should look.</p>
<ul><li>You control the <b>speed with the nose</b>: nose up is slower, nose down is faster.</li><li>Blue mark on the airspeed indicator: V<sub>X</sub>. Green mark: V<sub>Y</sub>.</li><li>Make small changes and wait. The speed follows slowly.</li></ul>`,
    acts: [['tab:fly', 'Fly now'], ['t:0', 'Watch again'], ['view:cockpit', 'From the cockpit'], ['view:chase', 'From behind']],
    x: 'At full power, the elevator sets the speed, and the speed sets the climb.',
    q: { q: 'Full power, 55 kt, and the wires are close. VX is 62 kt. What do you do?', a: ['Lower the nose a little until 62 kt', 'Pull more', 'Lower full flaps', 'Reduce the power'], c: 0, why: 'You are too slow. At 62 kt the path is steepest.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function setupLesson(k) {
  curLes = k; if (k < 0) return; const s = lessonItems[k].set || {}; if (S.quiz) quizOff(); stopFly();
  S.c = P.defaults(); Object.assign(S.c, s.c || {}); S.mode = s.mode || 'air'; S.ex = s.ex || 3; S.T = s.T || 60; S.gate = s.gate || null; S.plane = s.plane || null; S.arrows = s.arrows || ''; S.loop = !!s.loop; S.rate = s.rate || 6; S.lanes = (s.lanes || [LX, LY]).map(l => ({ ...l, c: { ...(l.c || {}) } }));
  recompute(); buildViews(); placeCraft(); go(s.view || 'side', haveView ? 0 : 1); S.play = s.play !== 0; syncUi();
}
// Knöpfe in den Lektionen: c:schlüssel=wert,… | v: Fahrt 1 | v2: Fahrt 2 | v12: beide | f2: Klappen des ersten Flugzeugs | w1: Wind 1 | gate: | plane: ft | ex: | arrows: | h: | view: | tab: | t:
const parseC = v => v.split(',').map(p => { const [k, x] = p.split('='); return [k, +x]; }), vOf = v => /^v/.test(v) ? v : +v;
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { const s = curLes >= 0 && lessonItems[curLes].set; if (s && v === 'side') S.rate = s.rate || 6; go(v); syncUi(); return; } if (k === 'noses') { setTime(0); S.rate = 1; placeCraft(); go('near'); S.play = true; syncUi(); return; } if (k === 't') { setTime(+v); placeCraft(); if (FOLLOW[S.view]) go(S.view, 1); S.play = true; syncUi(); return; }
  const L = S.lanes; let keep = false; if (k === 'c') for (const [a, b] of parseC(v)) S.c[a] = b; else if (k === 'v') { setYou(+v); return; } else if (k === 'v2') { L[1].v = +v; L[1].n = v + ' kt'; } else if (k === 'v12') L.forEach(l => { l.v = v; l.n = l.n.replace(/V[xy]$/, v === 'vx' ? 'Vx' : 'Vy'); }); else if (k === 'f2') { L[0].c.flap = +v; L[0].n = `Flaps ${v}°`; surfK = ''; } else if (k === 'w1') { S.c.wind = +v; L[0].n = v > 0 ? 'Headwind' : 'Tailwind'; } else if (k === 'gate') S.gate = +v; else if (k === 'plane') S.plane = +v * FT; else if (k === 'ex') { S.ex = +v; keep = true; } else if (k === 'arrows') { S.arrows = v; if (S.view === 'side' && v) go('near'); syncUi(); changed(); return; } else if (k === 'h') { S.c.pa = +v; S.c.oat = P.isaT(+v); recompute(true); if (S.view === 'hill') buildHill(); syncUi(); return; }
  recompute(keep); placeCraft(); go(S.view); S.play = S.view !== 'hill' && S.view !== 'slice'; syncUi();
}
function isActive(g) { const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), L = S.lanes; return k === 'view' ? S.view === v || v === 'hill' && S.view === 'hill' && S.hv === 'hill' : k === 'c' ? parseC(v).every(([a, b]) => S.c[a] === b) : k === 'v' ? L[0].v === +v : k === 'v2' ? L[1] && L[1].v === +v : k === 'v12' ? L.every(l => l.v === v) : k === 'f2' ? L[0].c && L[0].c.flap === +v : k === 'w1' ? S.c.wind === +v : k === 'gate' ? S.gate === +v : k === 'plane' ? Math.abs((S.plane || 0) - v * FT) < 0.1 : k === 'ex' ? S.ex === +v : k === 'arrows' ? S.arrows === v : k === 'h' ? S.c.pa === +v : false; }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'best-climb', open: setupLesson, act, isActive }); }
