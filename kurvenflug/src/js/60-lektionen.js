// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flugzeuge, Kurve, Wind und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 081 (Kräfte in der Kurve, Lastvielfaches, Radius und Drehrate, Schieben, Grenzen).
// Werte aus der Simulation: <span data-v="…">, gefüllt in lesAfter.
const B = (...L) => L.map(b => ['bank:' + b, b + '°']), v_ = k => `<b><span data-v="${k}"></span></b>`;
const VW = { chase: ['view:chase', 'Behind'], front: ['view:front', 'Front'], over: ['view:over', 'Overview'], above: ['view:above', 'Above'], pilot: ['view:pilot', 'Pilot'], top: ['view:top', 'Map'] };
const LESSONS = [
  { g: 'Why an aircraft turns' },
  { t: 'Lift turns the aircraft', s: 'Bank tilts the lift', set: { bank: 30, forces: 'out', view: 'chase' }, labels: ['Lift', 'Weight', 'Horizontal part', 'Vertical part'],
    b: `<p>The wings are banked ${v_('bank')}. <b style="color:#15a34a">Lift</b> always points away from the wing, so it tilts too. Its <b style="color:#b87400">horizontal part</b> pulls the aircraft into the turn.</p>
<ul><li class="lr">Bank ${v_('bank')}: horizontal part ${v_('hor')} of the weight, turning ${v_('rate')}.</li><li>The <b>vertical part</b> carries the weight.</li><li>With wings level there is no horizontal part and no turn.</li><li>The rudder does not turn the aircraft. It only keeps the turn balanced.</li></ul>`,
    acts: [...B(0, 15, 30, 45), VW.chase, VW.front],
    x: 'The force towards the centre of a balanced turn is the horizontal part of the lift: L × sin bank. The vertical part is L × cos bank and equals the weight in a level turn.',
    q: { q: 'What pulls an aircraft towards the centre of a balanced turn?', a: ['The horizontal part of the lift', 'The rudder', 'The thrust', 'The inner aileron'], c: 0, why: 'Bank tilts the lift towards the centre.' } },
  { t: 'More bank needs more lift', s: 'Hold height or sink', set: { bank: 45, pull: 'fix', nfix: 1, pw: 'cruise', forces: 'out', view: 'chase' }, labels: ['Lift', 'Weight', 'Vertical part', 'Horizontal part'],
    b: `<p>Bank 45°, but the pilot does not pull. Lift is still as large as in level flight, only tilted. Its vertical part is too small: the aircraft sinks at ${v_('sink')}.</p>
<ul><li class="lr">Lift ${v_('n')} times the weight, vertical speed ${v_('vs')}.</li><li>Pulling back raises the <b>angle of attack</b> and so the lift.</li><li>At 45° of bank level flight needs 1.41 times the weight.</li><li>Pull while you roll in, relax while you roll out.</li></ul>`,
    acts: [['hold:no', 'No pull'], ['hold:yes', 'Pull to hold height'], VW.chase, VW.front],
    x: 'Level turn at constant speed: the angle of attack must increase, because the lift must be larger than the weight.',
    q: { q: 'You roll from level flight into a level turn at the same speed. What must increase?', a: ['The angle of attack', 'The mass', 'The wing area', 'The rudder deflection only'], c: 0, why: 'At the same speed more lift needs a larger angle of attack.' } },
  { t: 'Load factor', s: 'What you feel in the seat', set: { bank: 60, forces: 'in', view: 'chase' }, labels: ['Apparent weight', 'Lift', 'Weight', 'Centrifugal force'],
    b: `<p>Seen from inside the aircraft. Weight and centrifugal force add up to the <b style="color:#9333ea">apparent weight</b>. At ${v_('bank')} you feel ${v_('n')} times as heavy.</p>
<ul><li class="lr">Bank ${v_('bank')}: load factor ${v_('n')}.</li><li><b>Load factor n = lift ÷ weight = 1 ÷ cos bank</b> in a level turn.</li><li>30° gives 1.15, 45° gives 1.41, 60° gives 2.0.</li><li>In a balanced turn the apparent weight points straight at the cabin floor. A cup of coffee stays full.</li></ul>`,
    acts: [...B(30, 45, 60), ['forces:in', 'Seen from inside'], ['forces:out', 'Seen from outside'], VW.front],
    x: 'n depends only on the bank angle in a level turn. Mass, speed and type of aircraft do not matter.',
    q: { q: 'What is the load factor in a level turn with 60° of bank?', a: ['2.0', '1.5', '1.73', '1.15'], c: 0, why: 'cos 60° = 0.5, and 1 ÷ 0.5 = 2.' } },
  { t: 'The stall comes earlier', s: 'Stall speed × √n', set: { bank: 45, ias: 72, forces: 'out', stallv: true, view: 'chase' }, labels: ['Lift', 'Weight'],
    b: `<p>The Cessna flies at ${v_('ias')} with ${v_('bank')} of bank. Wings level it would stall at 48 kt, now at ${v_('vs1')}. Watch the red arc on the airspeed dial.</p>
<ul><li class="lr">Bank ${v_('bank')}: stall at ${v_('vs1')}, margin ${v_('marg')}.</li><li>The wing always stalls at the same <b>angle of attack</b>. More lift reaches it at a higher speed.</li><li>30°: +7 %. 45°: +19 %. 60°: +41 %.</li><li>Try 60° at this speed: hardly any margin is left.</li></ul>`,
    acts: [...B(0, 30, 45, 60), VW.chase, VW.pilot],
    x: 'Stall speed in a turn = level stall speed × √n = level stall speed ÷ √cos bank.',
    q: { q: 'Level stall speed 60 kt. What is it in a level turn with 60° of bank?', a: ['85 kt', '120 kt', '69 kt', '60 kt'], c: 0, why: '√2 = 1.41, and 60 × 1.41 = 85 kt.' } },
  { g: 'Radius and rate of turn' },
  { t: 'Bank makes it tight', s: 'Four Cessnas at the same speed', set: { cmp: 'bank', view: 'over', rate: 2 }, labels: ['15°', '30°', '45°', '60°'],
    b: `<p>Four Cessna 172 start side by side at 100 kt. Only the bank differs. At <b>60°</b> the circle has a radius of ${v_('R3')}, at <b>15°</b> it is ${v_('R0')}.</p>
<ul><li><b>Radius = V² ÷ (g × tan bank)</b>.</li><li>15°: ${v_('R0')}. 30°: ${v_('R1')}. 45°: ${v_('R2')}. 60°: ${v_('R3')}.</li><li>From 15° to 30° you save a lot of space. From 45° to 60° you save less, but the load factor goes from 1.4 to 2.</li></ul>`,
    acts: [['again', 'Start again'], VW.over, VW.top],
    x: 'More bank: smaller radius and higher rate of turn. The price is a higher load factor.',
    q: { q: 'Speed stays the same and the bank increases. What happens?', a: ['Radius falls, rate of turn rises', 'Radius rises, rate of turn falls', 'Both rise', 'Both fall'], c: 0, why: 'More horizontal lift bends the path more.' } },
  { t: 'Speed makes it wide', s: 'V squared', set: { cmp: 'speed', view: 'over', rate: 2 }, labels: ['80 kt', '100 kt', '120 kt'],
    b: `<p>The same bank of 30°, three speeds. At 80 kt the radius is ${v_('R0')}, at 120 kt it is ${v_('R2')}. That is 1.5 times the speed, but <b>2.25 times the radius</b>.</p>
<ul><li>Speed counts <b>squared</b>: twice the speed gives four times the radius.</li><li>What counts is <b>true airspeed</b>.</li><li>In a narrow valley: slow down first, then turn.</li></ul>`,
    acts: [['cmp:speed,20', 'Bank 20°'], ['cmp:speed,30', 'Bank 30°'], ['cmp:speed,45', 'Bank 45°'], VW.over, VW.top],
    x: 'Learn the proportions: radius grows with V², rate of turn falls with 1 ÷ V.',
    q: { q: 'Bank 30°. TAS rises from 100 kt to 200 kt. The radius becomes', a: ['four times as large', 'twice as large', 'half as large', 'eight times as large'], c: 0, why: '(200 ÷ 100)² = 4.' } },
  { t: 'Who is round first?', s: 'Rate of turn', set: { cmp: 'race', view: 'top', rate: 4 }, labels: ['70 kt', '100 kt', '130 kt'],
    b: `<p>Same bank of 30°, same centre, all start in the west. The <b>slowest</b> aircraft is round first: 360° in ${v_('T0')}. The fastest needs ${v_('T2')}.</p>
<ul><li>Rates of turn: ${v_('r0')}, ${v_('r1')} and ${v_('r2')}.</li><li><b>Rate = g × tan bank ÷ V</b>.</li><li>Slow means a small circle <b>and</b> a quick turn.</li></ul>`,
    acts: [['again', 'Start again'], VW.top, VW.over],
    x: 'Same bank and half the speed: a quarter of the radius and twice the rate of turn.',
    q: { q: 'Two aircraft fly with the same bank. Which has the higher rate of turn?', a: ['The slower one', 'The faster one', 'The heavier one', 'Both the same'], c: 0, why: 'V is below the fraction line in the formula.' } },
  { t: 'Mass does not matter', s: 'A321neo and F/A-18C on one circle', set: { cmp: 'mass', view: 'over', rate: 6 }, labels: ['A321neo', 'F/A-18C'],
    b: `<p>A 75-tonne A321neo and a 16-tonne F/A-18C, both at 250 kt with 30° of bank. They fly the <b>same circle</b> with a radius of ${v_('R0')} and keep their distance.</p>
<ul><li>The heavy one needs more force to turn, but its lift is larger in the same proportion.</li><li>Mass cancels out: radius and rate depend only on <b>TAS and bank</b>.</li><li>Mass still counts for the limits: a heavier aircraft stalls at a higher speed.</li></ul>`,
    acts: [VW.over, VW.top, VW.chase, ['again', 'Start again']],
    x: 'If a question gives you the mass and asks for radius or rate of turn: ignore the mass.',
    q: { q: 'Same TAS, same bank. Aircraft A has twice the mass of B. How do the turn radii compare?', a: ['They are equal', 'A needs twice the radius', 'A needs four times the radius', 'B needs twice the radius'], c: 0, why: 'Mass is on both sides of the equation and cancels.' } },
  { t: 'Rate one', s: '360° in two minutes', set: { cmp: 'rate', view: 'top', rate: 6 }, labels: ['80 kt', '120 kt', '180 kt', '250 kt'],
    b: `<p>Two Cessnas and two A321neo, all turning <b>3° per second</b>. They stay in line like the hand of a clock and are round in 2 minutes.</p>
<ul><li>The faster, the more bank: ${v_('b0')} at 80 kt, ${v_('b1')} at 120 kt, ${v_('b2')} at 180 kt, ${v_('b3')} at 250 kt indicated.</li><li>Rule of thumb: <b>bank = TAS ÷ 10 + 7</b>. For 120 kt that is 19°. At very low speeds it is 2 or 3° too high.</li><li>90° takes 30 seconds, 180° takes 1 minute.</li></ul>`,
    acts: [['again', 'Start again'], VW.top, VW.over],
    x: 'Rate one = standard rate = 3°/s. Some books use TAS ÷ 10 + 7, others 15 % of TAS. Both give nearly the same bank at 120 to 150 kt.',
    q: { q: 'TAS 150 kt. Which bank gives about rate one?', a: ['22°', '15°', '30°', '35°'], c: 0, why: '150 ÷ 10 + 7 = 22°.' } },
  { t: 'Airliners turn slower', s: '25° of bank is the limit', set: { type: 'a321', ias: 250, bank: 25, view: 'chase', forces: 'out', rate: 2 }, labels: ['Lift', 'Weight', 'Horizontal part', 'Vertical part'],
    b: `<p>An A321neo at 250 kt with 25° of bank turns only ${v_('rate')}. A full circle takes ${v_('T')} and has a radius of ${v_('R')}.</p>
<ul><li class="lr">Bank ${v_('bank')}: ${v_('rate')}, load factor ${v_('n')}, circle in ${v_('T')}.</li><li>Rate one at this speed needs about ${v_('b1n')} of bank. That is too much for the cabin.</li><li>Instrument procedures therefore assume <b>25° or 3°/s, whichever needs less bank</b>.</li></ul>`,
    acts: [...B(15, 25, 33), VW.chase, VW.front, VW.over],
    x: 'Holding and most instrument turns: 25° of bank or rate one, whichever requires the lesser bank. Slow aircraft fly rate one, fast ones 25°.',
    q: { q: 'A jet holds at 230 kt TAS. Which limit applies in the turn?', a: ['25° of bank', 'Rate one', '30° of bank', '15° of bank'], c: 0, why: 'Rate one would need about 30° of bank, more than 25°.' } },
  { t: 'Higher means wider', s: '250 kt indicated at three levels', set: { cmp: 'alt', view: 'over', rate: 10 }, labels: ['4,000 ft', 'FL 200', 'FL 350'],
    b: `<p>Three A321neo, all with 250 kt on the airspeed indicator and 25° of bank. At 4,000 ft the radius is ${v_('R0')}, at FL 350 it is ${v_('R2')}.</p>
<ul><li>In thin air the same indicated speed means a much higher <b>true airspeed</b>: ${v_('v0')}, ${v_('v1')} and ${v_('v2')}.</li><li>Radius grows with TAS squared.</li><li>A holding pattern at high level needs far more airspace.</li></ul>`,
    acts: [VW.over, VW.top, ['again', 'Start again']],
    x: 'Same IAS and bank at a higher altitude: larger radius, lower rate of turn.',
    q: { q: 'Constant IAS and bank in a climb. What happens to the rate of turn?', a: ['It falls', 'It rises', 'It stays the same', 'It falls only above FL 250'], c: 0, why: 'TAS increases, and rate = g × tan bank ÷ TAS.' } },
  { t: 'Turning in wind', s: 'Circle in the air, loops on the ground', set: { cmp: 'wind', wd: 270, ws: 25, wmode: 'bank', view: 'over', rate: 6 }, labels: ['Cessna 172', 'Point on the ground'],
    b: `<p>Wind from the west at 25 kt. With constant bank the Cessna flies a perfect circle <b>in the air</b>. The air moves east, so the white track over the ground becomes a row of loops.</p>
<ul><li class="lr">Ground speed ${v_('gs')}, bank ${v_('bank')}.</li><li>To stay on the <b style="color:#a38600">yellow circle on the ground</b>, the bank must change all the time.</li><li>Flying <b>downwind</b> the ground speed is highest: most bank. Upwind: least bank.</li><li>Airspeed and load factor do not feel a steady wind.</li></ul>`,
    acts: [['wmode:bank', 'Constant bank'], ['wmode:point', 'Around the point'], ['wind:0', 'No wind'], ['wind:25', '25 kt'], VW.over, VW.top],
    x: 'A steady wind does not change stall speed, radius in the air or rate of turn. It only shifts the circle over the ground.',
    q: { q: 'You fly a true circle around a church in strong wind. Where is the bank steepest?', a: ['Directly downwind', 'Directly upwind', 'With wind from the left', 'It is the same everywhere'], c: 0, why: 'The ground speed is highest there, so the path must be bent hardest.' } },
  { t: 'Start the turn early', s: 'Lead before a waypoint', set: { cmp: 'lead', dh: 90, view: 'over', rate: 5 }, labels: ['Waypoint', 'Turns early', 'Turns at the point'],
    b: `<p>Two A321neo at 250 kt fly north and want the pink track. One turns <b style="color:#15a34a">early</b> and rolls out on it. The other waits for the <b style="color:#e0364b">waypoint</b> and ends up beside the track.</p>
<ul><li class="lr">Turn of ${v_('dh')}: start ${v_('lead')} before the point.</li><li><b>Lead = radius × tan (half the turn angle)</b>, plus a little for rolling in.</li><li>For 90° the lead is one radius. For 30° it is about a quarter of that.</li><li>The FMS does this for you at a fly-by waypoint.</li></ul>`,
    acts: [['dh:30', '30°'], ['dh:60', '60°'], ['dh:90', '90°'], ['dh:120', '120°'], VW.over, VW.top],
    x: 'Fly-by waypoint: turn before the point. Fly-over waypoint: turn only after passing it, then get back to the track.',
    q: { q: 'Turn radius 3 NM, course change 90°. How far before the waypoint does the turn begin, about?', a: ['3 NM', '1.5 NM', '6 NM', '0 NM'], c: 0, why: 'tan 45° = 1, so the lead equals the radius.' } },
  { g: 'Balanced or not' },
  { t: 'The ball', s: 'Three turns with the same bank', set: { bank: 30, ball: 1, forces: '', vec: true, view: 'above' }, labels: ['Flight path', 'Nose'],
    b: `<p>Bank 30° to the right. Look at the ball in the dial and at the two arrows: <b>white</b> is the flight path, <b style="color:#a38600">yellow</b> the nose. Now: ${v_('coord')}.</p>
<ul><li class="lr">${v_('coord')}: turning ${v_('rate')}, ball ${v_('ball')}.</li><li><b>Balanced</b>: nose along the path, ball in the middle.</li><li><b>Slip</b>: nose outside the path, ball on the <b>inside</b>.</li><li><b>Skid</b>: nose inside the path, ball on the <b>outside</b>.</li><li>Remedy for both: <b>step on the ball</b>.</li></ul>`,
    acts: [['ball:-1', 'Slip'], ['ball:0', 'Balanced'], ['ball:1', 'Skid'], VW.above, VW.chase, VW.front],
    x: 'Slip: rate of turn too low for the bank. Skid: rate of turn too high for the bank. The ball moves with the apparent weight.',
    q: { q: 'Right turn, ball to the right. What is happening?', a: ['Slip: the rate is too low for the bank', 'Skid: the rate is too high for the bank', 'The turn is balanced', 'The aircraft is stalling'], c: 0, why: 'The ball falls to the inside, so the aircraft slips into the turn.' } },
  { t: 'Side force in slip and skid', s: 'Why the rate changes', set: { bank: 30, ball: 1, forces: 'out', view: 'front' }, labels: ['Side force', 'Lift', 'Horizontal part'],
    b: `<p>The air hits the fuselage from the side and makes a <b style="color:#d9531e">side force</b>. In a <b>skid</b> it pushes into the turn, so the aircraft turns faster: ${v_('rate')} instead of ${v_('rateb')}.</p>
<ul><li class="lr">${v_('coord')}: ${v_('rate')} at ${v_('bank')} of bank.</li><li>In a <b>slip</b> the side force pushes outwards and slows the turn.</li><li>Both cost drag. A slip is used on purpose to lose height.</li><li>The side force is drawn four times larger than true.</li></ul>`,
    acts: [['ball:-1', 'Slip'], ['ball:0', 'Balanced'], ['ball:1', 'Skid'], VW.front, VW.chase],
    x: 'In a skid the centrifugal force is larger than the horizontal part of the lift. In a slip it is smaller.',
    q: { q: 'In which turn is the centrifugal force smaller than the horizontal part of the lift?', a: ['In a slipping turn', 'In a skidding turn', 'In a balanced turn', 'In every turn with more than 30° of bank'], c: 0, why: 'The rate is too low for the bank, so there is too little centrifugal force.' } },
  { t: 'Stall in a skid', s: 'The classic trap before landing', set: { cmp: 'stall', ball: 1, forces: '', vec: false, view: 'chase' }, labels: [],
    b: `<p>Right turn at 30° of bank, low speed, too much right rudder. The speed falls, the nose is held up, and the wing stalls. The aircraft rolls <b>into the turn</b>, towards the ground.</p>
<ul><li class="lr">${v_('coord')}: ${v_('ias')}, bank ${v_('bankn')}. ${v_('stall')}</li><li>A stalled aircraft rolls the way it <b>yaws</b>.</li><li><b>Skid</b>: under the bottom, bank goes past 90° within seconds.</li><li><b>Slip</b>: over the top, first back towards level.</li><li><b>Balanced</b>: the nose drops with little roll.</li></ul>`,
    acts: [['ball:1', 'Skid'], ['ball:-1', 'Slip'], ['ball:0', 'Balanced'], ['again', 'Start again'], VW.chase, VW.front],
    x: 'Danger on the turn to final: overshooting the centreline and helping with rudder. Better go around than skid.',
    q: { q: 'You overshoot final and tighten the turn with rudder only. What is the danger?', a: ['A stall that rolls you into the turn', 'A slip with more drag', 'Too much height', 'Structural failure'], c: 0, why: 'Rudder without bank is a skid. A stall in a skid rolls into the turn, close to the ground.' } },
  { t: 'What the needle shows', s: 'Rate, not bank', set: { bank: 12, ias: 80, view: 'pilot', pw: 'hold' }, labels: [],
    b: `<p>You sit in the Cessna. The little aircraft in the turn coordinator is on the <b>L or R mark: rate one</b>. The bank is only ${v_('bank')} at ${v_('ias')}.</p>
<ul><li class="lr">${v_('ias')}, bank ${v_('bank')}: ${v_('rate')}.</li><li>At 120 kt the same needle needs ${v_('b120')} of bank.</li><li>The instrument shows <b>rate of turn</b>. The turn coordinator also reacts to rolling, the older turn indicator does not.</li><li>For bank look at the attitude indicator.</li></ul>`,
    acts: [['needle:80', '80 kt, rate one'], ['needle:120', '120 kt, rate one'], ['bank:0', 'Wings level'], VW.pilot, VW.chase],
    x: 'Turn indicator: rate gyro with a horizontal axis, shows yaw rate only. Turn coordinator: rate gyro tilted by about 30°, shows roll rate and yaw rate.',
    q: { q: 'What does a turn coordinator show directly?', a: ['Rate of roll and rate of turn', 'Bank angle', 'Load factor', 'Turn radius'], c: 0, why: 'Its tilted gyro senses roll at first and then the rate of turn.' } },
  { g: 'Steep, climbing and descending turns' },
  { t: 'Steep turns need power', s: 'Induced drag × n²', set: { bank: 45, pw: 'cruise', forces: '', view: 'chase' }, labels: [],
    b: `<p>Steep turn at 45° with the power for level flight. The height is held, but the speed bleeds away: now ${v_('ias')}. The larger lift costs <b>twice the induced drag</b>.</p>
<ul><li class="lr">Bank ${v_('bank')}, ${v_('pw')}: speed ${v_('ias')}, stall at ${v_('vs1')}. ${v_('stall')}</li><li>Induced drag grows with the <b>square of the load factor</b>: × 2 at 45°, × 4 at 60°.</li><li>With full power this Cessna keeps its speed at 45°.</li><li>At 60° even full power is not enough. The speed falls until the wing stalls.</li></ul>`,
    acts: [['steep:45,cruise', '45°, cruise power'], ['steep:45,full', '45°, full power'], ['steep:60,full', '60°, full power'], VW.chase, VW.pilot, VW.front],
    x: 'In a level turn at constant speed you need more angle of attack and more thrust than in straight flight.',
    q: { q: 'By what factor does induced drag rise from level flight to a 60° level turn at the same speed?', a: ['4', '2', '1.41', '8'], c: 0, why: 'Load factor 2, squared: 4.' } },
  { t: 'The outer wing is faster', s: 'Overbanking tendency', set: { bank: 45, ias: 80, tips: true, forces: '', view: 'top3' }, labels: ['Outer wing', 'Inner wing'],
    b: `<p>The outer wing tip flies the larger circle: ${v_('vo')} against ${v_('vi')} inside. More speed gives more lift, so the aircraft wants to <b>bank more</b>.</p>
<ul><li class="lr">Bank ${v_('bank')} at ${v_('ias')}: outside ${v_('vo')}, inside ${v_('vi')}.</li><li>Hold it with a little aileron <b>against</b> the turn.</li><li>The slower and tighter the turn and the longer the wing, the stronger the effect. Gliders feel it most.</li><li>The arrows exaggerate the difference 14 times.</li></ul>`,
    acts: [...B(15, 30, 45, 60), ['view:top3', 'Above'], VW.chase],
    x: 'The overbanking tendency grows with a small radius and a large span.',
    q: { q: 'Why does an aircraft tend to increase its bank in a steep level turn?', a: ['The outer wing is faster and lifts more', 'The outer wing has more fuel', 'The ailerons lose effect', 'The inner wing is in clean air'], c: 0, why: 'Lift grows with the square of the speed.' } },
  { t: 'Climbing and descending turns', s: 'Which wing has more angle of attack?', set: { bank: 30, ias: 75, climb: 5, tips: true, forces: '', view: 'side' }, labels: ['Outer wing', 'Inner wing'],
    b: `<p>Now ${v_('cd')}. Both wings change height equally fast, but the inner one flies a shorter way. So the air meets the two wings at <b>different angles</b>.</p>
<ul><li class="lr">${v_('cd2')}: ${v_('aoa')}.</li><li><b>Climbing turn</b>: the outer wing has the larger angle of attack. This adds to the overbanking.</li><li><b>Descending turn</b>: the inner wing has the larger angle of attack. This works against it.</li><li>In a Cessna the difference is only some hundredths of a degree. In a tight, steep spiral it is much more.</li></ul>`,
    acts: [['climb:5', 'Climbing turn'], ['climb:0', 'Level turn'], ['climb:-5', 'Descending turn'], ['view:side', 'Side'], VW.chase],
    x: 'Climbing turn: outer wing larger angle of attack. Descending turn: inner wing larger angle of attack.',
    q: { q: 'In a steady descending turn, which wing has the larger angle of attack?', a: ['The inner wing', 'The outer wing', 'Both the same', 'The upper wing'], c: 0, why: 'It descends equally fast on a shorter path, so the air comes more from below.' } },
  { t: 'Spiral dive', s: 'Roll first, then pull', set: { cmp: 'spiral', fix: 'roll', view: 'chase', forces: '' }, labels: [],
    b: `<p>The pilot looks at the chart. The bank creeps up, the nose drops, the speed rises. ${v_('phase')} Now ${v_('ias')}, ${v_('n')} g.</p>
<ul><li class="lr">${v_('phase')} Speed ${v_('ias')}, load factor ${v_('n')}, bank ${v_('bankn')}, ${v_('vs')}.</li><li><b>Right</b>: power idle, roll wings level, then ease out of the dive.</li><li><b>Wrong</b>: pulling with bank only tightens the spiral. The load factor reaches the limit of 3.8.</li><li>Spin or spiral? In a spiral the <b>speed rises</b>. In a spin it stays low.</li></ul>`,
    acts: [['fix:roll', 'Roll, then pull'], ['fix:pull', 'Only pull'], ['again', 'Start again'], VW.chase, ['view:side', 'Side'], VW.pilot],
    x: 'Order in a spiral dive: power idle, wings level, ease out. The aircraft is not stalled.',
    q: { q: 'High speed, high bank, height falling fast. What do you do first?', a: ['Power idle and roll wings level', 'Pull hard', 'Full rudder against the turn', 'Full power'], c: 0, why: 'With wings level the lift points up again, and a gentle pull is enough.' } },
  { g: 'The limits' },
  { t: 'Three limits', s: 'Stall, structure and thrust', set: { type: 'c172', bank: 60, ias: 94, forces: '', view: 'chase' }, labels: [], chart: 1,
    w: `<p>The diagram shows how fast the aircraft can turn at each speed. The pink dot is the ${v_('name')} you see. Tap a point and it flies there.</p><canvas class="scr chart" data-chart="1"></canvas>`,
    b: `<canvas class="scr chart" data-chart="1"></canvas>
<ul><li class="lr">${v_('ias')}, bank ${v_('bank')}: ${v_('rate')}, radius ${v_('R')}, ${v_('n')} g.</li><li><b style="color:#e0364b">Red</b>: slower than this corner the wing <b>stalls</b> first.</li><li><b style="color:#8b5cf6">Violet</b>: faster than the corner the <b>limit load factor</b> is reached first.</li><li><b style="color:#15a34a">Green</b>: only below this line does <b>full power</b> hold height and speed.</li></ul>`,
    acts: [['lim:c172', 'Cessna 172'], ['lim:a321', 'A321neo'], ['lim:f18', 'F/A-18C'], VW.chase, VW.over],
    x: 'Highest rate and smallest radius: at the corner of stall line and limit load factor, the manoeuvring speed VA.',
    q: { q: 'At which speed can an aircraft turn fastest?', a: ['At VA, where stall line and load limit meet', 'At VNE', 'Just above the level stall speed', 'At minimum drag speed'], c: 0, why: 'Slower, the wing stalls first. Faster, the same load factor gives a lower rate.' } },
  { t: 'Each at its best', s: 'The tightest circle of three aircraft', set: { cmp: 'best', view: 'over', rate: 1 }, labels: ['Cessna 172', 'A321neo', 'F/A-18C'],
    b: `<p>All three fly at their corner speed and limit load factor. The slow Cessna wins on space: ${v_('R0')}. The F/A-18C needs ${v_('R2')}, although it pulls <b>7.5 g</b>.</p>
<ul><li>Cessna: ${v_('v0')}, 3.8 g, ${v_('r0')}.</li><li>A321neo: ${v_('v1')}, 2.5 g, ${v_('r1')}, radius ${v_('R1')}. Never done with passengers.</li><li>F/A-18C: ${v_('v2')}, 7.5 g, ${v_('r2')}.</li><li>Low speed beats high g when space is short.</li><li>None of the three can hold this turn with its thrust. In reality the speed falls or the nose drops.</li></ul>`,
    acts: [VW.over, VW.top, ['again', 'Start again']],
    x: 'Radius at the limit depends on V² ÷ tan bank. A low stall speed gives a low VA and so a tiny circle.',
    q: { q: 'What helps most to turn in a very small space?', a: ['A low speed with a safe margin above the stall', 'A high mass', 'The highest possible speed', 'A skidding turn'], c: 0, why: 'The radius grows with the square of the speed.' } },
];
const lessonItems = LESSONS.filter(l => !l.g); let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'kurvenflug', open: k => setupLesson(k), act, isActive: lesActive, after: () => lesAfter() }); }
const coord = () => { const b = S.cmp === 'stall' || !S.cmp ? S.ball : 0; return b < 0 ? 'Slip' : b > 0 ? 'Skid' : 'Balanced'; };
const secs = t => !isFinite(t) || t > 9999 ? '–' : t < 100 ? Math.round(t) + ' s' : Math.floor(Math.round(t) / 60) + ' min ' + String(Math.round(t) % 60).padStart(2, '0') + ' s';
const vsTxt = v => (Math.abs(v) < 40 ? '0' : (v > 0 ? '+' : '−') + fmt(Math.round(Math.abs(v) / 50) * 50)) + ' ft/min';
function lesVal(k) {
  const s = F[0]; if (!s) return ''; const m = k.match(/^([RrTbv])(\d)$/); if (m) { const q = F[+m[2]]; return !q ? '' : m[1] === 'R' ? dist(radOf(q)) : m[1] === 'r' ? Math.abs(q.rate).toFixed(1) + '°/s' : m[1] === 'T' ? secs(360 / Math.abs(q.rate)) : m[1] === 'b' ? d0(q.bank) : S.cmp === 'best' ? kt(iasKt(q)) : kt(tasKt(q)); }
  switch (k) {
    case 'bank': return d0(s.bank); case 'bankn': return Math.round(s.bank) + '°'; case 'hor': return Math.round(Math.abs(s.n * Math.sin(s.bank * DEG)) * 100) + ' %'; case 'rate': return Math.abs(s.rate) < 0.05 ? 'not at all' : Math.abs(s.rate).toFixed(1) + '°/s'; case 'rateb': return rateOf(tasKt(s), Math.abs(s.bank)).toFixed(1) + '°/s';
    case 'n': return s.n.toFixed(s.n < 2.95 ? 2 : 1); case 'vs': return vsTxt(s.vs); case 'sink': return vsTxt(Math.min(0, s.vs)).replace('−', ''); case 'ias': return kt(iasKt(s)); case 'vs1': return kt(vStall(s.T, s.n, s.ft)); case 'marg': return Math.max(0, Math.round(iasKt(s) - vStall(s.T, s.n, s.ft))) + ' kt';
    case 'R': return dist(radOf(s)); case 'T': return secs(360 / Math.abs(s.rate)); case 'b1n': return d0(bankFor(tasKt(s), 3)); case 'b120': return d0(bankFor(tasOf(120, S.ft), 3)); case 'gs': return kt(s.gs); case 'dh': return S.dh + '°'; case 'lead': return (radius(tasOf(250, S.ft), 25) * Math.tan(S.dh / 2 * DEG) / 1852 + tasOf(250, S.ft) * KTM * 25 / TYPES.a321.roll / 2 / 1852).toFixed(1) + ' NM';
    case 'coord': return coord(); case 'ball': return Math.abs(ballOf(s)) < 0.7 ? 'in the middle' : ballOf(s) > 0 === s.rate > 0 ? 'on the inside' : 'on the outside'; case 'stall': return s.stall ? 'The wing is stalled.' : ''; case 'pw': return S.pw === 'full' ? 'full power' : 'cruise power';
    case 'vo': return tips(s).vo.toFixed(1) + ' kt'; case 'vi': return tips(s).vi.toFixed(1) + ' kt'; case 'cd': return S.climb > 0 ? 'a climbing turn' : S.climb < 0 ? 'a descending turn' : 'a level turn'; case 'cd2': return S.climb > 0 ? 'Climbing turn' : S.climb < 0 ? 'Descending turn' : 'Level turn';
    case 'aoa': { const t = tips(s), d = Math.abs(t.outer - t.inner); return d < 0.02 ? 'both wings have the same angle' : (t.outer > t.inner ? 'outer' : 'inner') + ' wing ' + d.toFixed(2) + '° more'; }
    case 'phase': return { away: 'Nobody is watching.', pull: 'The pilot only pulls.', roll: 'Power idle, rolling level.', ease: 'Wings level, easing out.', done: 'Recovered.' }[s.ph] || 'Still a normal turn.'; case 'name': return s.T.n;
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); charts(); }
function setupLesson(k) { if (k < 0) return; quizOff(); setup(lessonItems[k].set); }
function setup(o) { manOff(); Object.assign(S, DEF); for (const k in o) if (k !== 'view') S[k] = o[k]; S.play = true; rebuild(); go(o.view || 'over'); syncUi(); }
// Werte ändern: ein einzelnes Flugzeug fliegt die neue Kurve von selbst an, sonst beginnt die Aufstellung neu
const LIVE = ['bank', 'ias', 'ball', 'climb', 'pull', 'nfix', 'pw', 'wd', 'ws', 'dir', 'forces', 'rings', 'trail', 'tips', 'vec'];
function set(o, cam) {
  const ch = Object.keys(o).filter(k => S[k] !== o[k]); Object.assign(S, o); const s = F[0];
  if (S.cmp || !s || s.type !== S.type || S.man || s.stall || ch.some(k => !LIVE.includes(k))) { rebuild(); go(S.view); }
  else { const c = s.c, ft = S.ft, d = S.dir, V0 = tasOf(S.ias, ft) * KTM; c.bank = S.bank * d; c.sl = S.ball * d * 9; c.V = V0; c.pw = S.pw === 'hold' ? 'hold' : 'free'; c.power = S.pw === 'full' ? 1 : levelPower(s.T, V0, ft); if (S.climb) { c.pull = 'gam'; c.gam = S.climb; } else { if (c.pull !== 'level') c.ft0 = s.ft; c.pull = S.pull; c.nfix = S.nfix; }
    if (S.type === 'f18' || ch.includes('ias') && Math.abs(S.ias - iasKt(s)) > 25) s.V = V0; if (S.view === 'over' || S.view === 'top') go(S.view); }
  S.play = true; syncUi();
}
function act(c) {
  if (c === 'again') { rebuild(); go(S.view); S.play = true; syncUi(); return; } const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { go(v); syncUi(); } else if (k === 'hold') set(v === 'yes' ? { pull: 'level', pw: 'full' } : { pull: 'fix', nfix: 1, pw: 'cruise' }); else if (k === 'cmp') { const [a, b] = v.split(','); set({ cmp: a, bank: +b }); } else if (k === 'wind') set({ ws: n });
  else if (k === 'needle') set({ ias: n, bank: Math.round(bankFor(tasOf(n, S.ft), 3) * 10) / 10 }); else if (k === 'steep') { const [b, p] = v.split(','); Object.assign(S, { bank: +b, pw: p, ias: 100 }); rebuild(); go(S.view); S.play = true; syncUi(); }
  else if (k === 'lim') { const q = { c172: [94, 60], a321: [250, 45], f18: [350, 75] }[v]; Object.assign(S, { type: v, ias: q[0], bank: q[1] }); rebuild(); go(S.view); S.play = true; syncUi(); } else if (k === 'ball' && S.cmp === 'stall') { S.ball = n; rebuild(); go(S.view); S.play = true; syncUi(); } else set({ [k]: isNaN(n) ? v : n });
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v; if (k === 'hold') return (S.pull === 'level') === (v === 'yes'); if (k === 'cmp') return S.cmp + ',' + S.bank === v; if (k === 'wind') return S.ws === n; if (k === 'needle') return S.ias === n && S.bank > 0; if (k === 'steep') return S.bank + ',' + S.pw === v; if (k === 'lim') return S.type === v; return isNaN(n) ? S[k] === v : S[k] === n;
}
