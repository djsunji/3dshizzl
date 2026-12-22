// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'The wind' },
  { t: 'Crosswind component', s: 'Headwind and crosswind in one wind', set: { scene: 'wind', view: 'plan', dir: 220, kt: 30 },
    b: `<p>Runway 27 points to 270°. The wind comes <b>from 220° with 30 kt</b>, so it crosses the runway at 50°. Split the blue arrow into two parts:</p>
<ul><li><b>Crosswind</b> = wind × sin of the angle: 30 × sin 50° = 23 kt, from the left.</li><li><b>Headwind</b> = wind × cos of the angle: 30 × cos 50° = 19 kt.</li><li>Without a calculator use the clock: 15° is a quarter of the wind, 30° a half, 45° three quarters, 60° and more all of it.</li></ul>`,
    acts: [['wind:240_30', '30° off'], ['wind:225_30', '45° off'], ['wind:210_30', '60° off'], ['wind:180_30', '90° off'], ['view:sock', 'Windsock']],
    x: 'Crosswind = wind speed × sin of the angle between wind and runway. At 30° off it is half of the wind.',
    q: { q: 'Runway 27, wind 240°/30 kt. How large is the crosswind component?', a: ['15 kt', '26 kt', '30 kt', '10 kt'], c: 0, why: 'The angle is 30°, and sin 30° = 0.5. Half of 30 kt is 15 kt.' } },
  { t: 'Gusts and limits', s: 'What «demonstrated» means', set: { scene: 'wind', view: 'plan', dir: 200, kt: 38 },
    b: `<p>The tower gives a wind averaged over a few minutes, plus gusts. For the crosswind you use the <b>gust</b> value.</p>
<ul><li>The <b>maximum demonstrated crosswind</b> is what the test pilots flew. CS-25 asks for at least 20 kt on a dry runway. For the A320neo family it is 38 kt including gusts.</li><li>It is not automatically a limit. The operator turns it into one.</li><li>A slippery runway lowers it. Guide values from an Airbus briefing: good braking 35 kt, medium 25 kt, poor 15 kt. Your operations manual has the figures that count.</li></ul>`,
    acts: [['wind:200_38', '38 kt'], ['wind:200_30', '30 kt'], ['wind:200_16', '16 kt'], ['wind:90_15', 'From behind'], ['view:sock', 'Windsock']],
    x: 'The demonstrated crosswind is a value shown in flight test, not necessarily a limit. Include gusts, and reduce it on wet or contaminated runways.',
    q: { q: 'What is the maximum demonstrated crosswind?', a: ['The highest crosswind flown during certification', 'The wind at which the tyres slip', 'A limit set by the tower', 'The average crosswind at the aerodrome'], c: 0, why: 'It shows what was tested. More may be possible, but nobody has proved it.' } },
  { t: 'Approach speed', s: 'A margin for the wind', set: { scene: 'wind', view: 'plan', dir: 270, kt: 30 },
    b: `<p>Read V<sub>APP</sub> in the card. It is the lowest selectable speed V<sub>LS</sub>, 135 kt here, plus a correction for the wind.</p>
<ul><li>On the A320 family the correction is <b>one third of the headwind</b>, but at least 5 and at most 15 kt.</li><li>Below 15 kt of headwind you therefore always add 5 kt.</li><li>Near the ground the wind drops, and with it the airspeed. The margin pays for that.</li></ul>`,
    acts: [['wind:270_6', '6 kt headwind'], ['wind:270_30', '30 kt headwind'], ['wind:270_45', '45 kt headwind'], ['wind:180_30', 'Only crosswind']],
    x: 'Too fast means a long float and a long landing. Too slow means a high pitch and a tail strike. Fly the correct speed at the threshold.',
    q: { q: 'V<sub>LS</sub> is 135 kt, the headwind 30 kt. Which V<sub>APP</sub> results from the one third rule?', a: ['145 kt', '135 kt', '165 kt', '150 kt'], c: 0, why: 'One third of 30 kt is 10 kt. That lies between 5 and 15 kt, so 135 + 10 = 145 kt.' } },
  { g: 'On final approach' },
  { t: 'Crabbed approach', s: 'Nose into the wind, wings level', set: { scene: 'land', view: 'top', cross: 25, tech: 'part', from: 'start' },
    b: `<p>25 kt from the left. The nose points about <b>10° to the left</b> of the runway, but the aircraft flies exactly along the centreline. The pink arrow is the heading, the blue one the track.</p>
<ul><li>The wings are level and the ball is centred: no sideslip, little drag.</li><li>The wind pushes the whole mass of air sideways. The crab makes up for it.</li><li>From the cockpit the runway lies off to the right.</li></ul>`,
    acts: [['cross:10', '10 kt'], ['cross:25', '25 kt'], ['cross:38', '38 kt'], ['cross:-25', 'From the right'], ['view:pilot', 'Pilot’s view'], ['view:front', 'From the front']],
    x: 'Crab angle in degrees ≈ crosswind × 60 ÷ true airspeed. 25 kt at 140 kt gives about 11°.',
    q: { q: 'You fly a crabbed approach with the wind from the left. Where does the nose point?', a: ['To the left of the runway, wings level', 'To the right of the runway, wings level', 'Along the runway, left wing down', 'Along the runway, right wing down'], c: 0, why: 'You turn into the wind until the track follows the centreline.' } },
  { t: 'Sideslip approach', s: 'Wing low, opposite rudder', set: { scene: 'land', view: 'chase', cross: 25, tech: 'slip', from: 'start' }, 
    b: `<p>At 270 ft the pilot changes the method. The <b>left wing goes down</b> into the wind, and the <b>right pedal</b> keeps the nose on the runway heading.</p>
<ul><li>Now the nose points along the runway. The lift of the banked wing holds against the wind.</li><li>The controls are crossed: stick left, pedal right. That costs drag.</li><li>With 25 kt the model needs about 8° of bank. Engine and flap get close to the runway, so airliners do not fly the approach this way.</li></ul>`,
    acts: [['tech:slip', 'Sideslip'], ['tech:part', 'Crab'], ['cross:15', '15 kt'], ['cross:25', '25 kt'], ['view:front', 'From the front'], ['view:pilot', 'Pilot’s view']],
    x: 'Wing-low method: upwind wing down, opposite rudder. The upwind main gear touches first.',
    q: { q: 'Wind from the left, wing-low landing. Which controls do you hold?', a: ['Stick left, right rudder', 'Stick left, left rudder', 'Stick right, left rudder', 'Stick right, right rudder'], c: 0, why: 'The stick puts the upwind wing down, the opposite rudder keeps the nose on the centreline.' } },
  { t: 'Stable or go around', s: 'Decide before the flare', set: { scene: 'land', view: 'pilot', cross: 20, gust: 8, tech: 'part', from: 'start' },
    b: `<p>20 kt of crosswind with gusts. A good landing begins with a stable approach. At <b>1,000 ft in cloud</b>, or <b>500 ft in sight of the ground</b>, all of this must fit:</p>
<ul><li>On the path and on the centreline, landing flaps and gear down.</li><li>Speed between V<sub>APP</sub> − 5 and + 10 kt, sink rate not above 1,000 ft/min, bank within 7°.</li><li>Thrust stabilised, normally above idle.</li></ul>
<p>If not: go around. That is a normal manoeuvre, not a mistake.</p>`,
    acts: [['gust:8', 'With gusts'], ['gust:0', 'Without gusts'], ['view:pilot', 'Pilot’s view'], ['view:chase', 'Behind'], ['view:front', 'From the front']],
    x: 'Not stable at 1,000 ft (IMC) or 500 ft (VMC), or unstable later: go around.',
    q: { q: 'At 400 ft in good visibility the speed is V<sub>APP</sub> + 20 kt with idle thrust. What do you do?', a: ['Go around', 'Extend the flare to lose speed', 'Push the nose down to land earlier', 'Continue, the runway is long'], c: 0, why: 'Below 500 ft the approach must be stable. Excess speed near the ground leads to a float, a long landing or a bounce.' } },
  { g: 'Aligning with the runway' },
  { t: 'De-crab in the flare', s: 'Rudder aligns, stick holds', set: { scene: 'land', view: 'front', cross: 20, tech: 'decrab', from: 'flare' },
    b: `<p>Below 30 ft the pilot aligns the aircraft, seen here from the end of the runway:</p>
<ul><li>The <b>downwind pedal</b> (right) brings the nose onto the centreline.</li><li>At the same time the <b>stick goes into the wind</b> (left) to keep the wings level or the upwind wing slightly low.</li><li>The wheels touch before the wind can carry the aircraft away.</li></ul>`,
    acts: [['rate:0.5', 'Slow motion'], ['rate:1', 'Normal speed'], ['view:chase', 'Behind'], ['view:top', 'From above'], ['view:gear', 'At the wheels'], ['view:pilot', 'Pilot’s view']],
    x: 'De-crab: rudder to align the nose, into-wind aileron against the roll and the drift. Start it in the flare, not earlier.',
    q: { q: 'Crosswind from the left. How do you de-crab?', a: ['Right rudder, stick to the left', 'Left rudder, stick to the left', 'Right rudder, stick to the right', 'Left rudder, stick to the right'], c: 0, why: 'The nose points left, so right rudder aligns it. The stick goes into the wind.' } },
  { t: 'Why it rolls', s: 'Yaw makes the wing rise', set: { scene: 'land', view: 'chase', cross: 33, tech: 'noroll', from: 'flare' },
    b: `<p>33 kt from the left, and the pilot uses only the rudder. While the nose swings right, two things <b>lift the left wing</b>:</p>
<ul><li>The left wing moves forward and gets more airspeed, so more lift.</li><li>Now the wind meets the aircraft from the left. Swept wings with dihedral roll away from a sideslip.</li></ul>
<p>The aircraft banks downwind and drifts away. The stick into the wind prevents that.</p>`,
    acts: [['tech:noroll', 'Rudder only'], ['tech:decrab', 'With stick into the wind'], ['rate:0.5', 'Slow motion'], ['view:front', 'From the front'], ['view:top', 'From above']],
    x: 'Secondary effect of rudder: roll in the direction of the yaw. Counter it with aileron.',
    q: { q: 'You push the right pedal to de-crab. What happens without any stick input?', a: ['The aircraft also rolls to the right', 'The aircraft rolls to the left', 'The nose drops only', 'Nothing else'], c: 0, why: 'Yaw to the right speeds up the left wing, and the sideslip lifts it further: roll to the right.' } },
  { t: 'Strong crosswind', s: 'About 5° crab and 5° bank', set: { scene: 'land', view: 'front', cross: 33, tech: 'part', from: 'flare' },
    b: `<p>With 33 kt a full alignment would need too much bank. So the pilot takes out only <b>a part of the crab</b>.</p>
<ul><li>Airbus: at touchdown not more than about <b>5° of crab</b> and <b>5° of bank</b>.</li><li>The gear takes the rest of the crab, the small bank holds the drift.</li></ul>`,
    acts: [['tech:part', 'Partial de-crab'], ['tech:decrab', 'Full de-crab'], ['cross:25', '25 kt'], ['cross:38', '38 kt'], ['rate:0.5', 'Slow motion'], ['view:chase', 'Behind']],
    x: 'Strong crosswind on an Airbus: partial de-crab, residual crab and bank each up to about 5°.',
    q: { q: 'Why does an A321 not align fully in 35 kt of crosswind?', a: ['The bank needed would bring engine and wing too close to the runway', 'The rudder must not be used in the flare', 'The tyres hold better with crab', 'The autothrust would disconnect'], c: 0, why: 'Zero crab in 35 kt needs about 9° of bank. Splitting it keeps both angles small.' } },
  { t: 'De-crab too early', s: 'The wind takes over', set: { scene: 'land', view: 'top', cross: 25, tech: 'early', from: 'flare' },
    b: `<p>The pilot aligns the nose at about 50 ft and levels the wings. From now on nothing holds against the wind: the aircraft <b>drifts to the right</b>.</p>
<ul><li>It touches well off the centreline, with sideways speed.</li><li>Drift near the ground that you cannot stop: go around.</li></ul>`,
    acts: [['tech:early', 'Too early'], ['tech:decrab', 'In the flare'], ['view:front', 'From the front'], ['view:pilot', 'Pilot’s view'], ['view:over', 'Overview']],
    x: 'De-crabbed too early the aircraft drifts downwind. De-crabbed too late it lands with crab.',
    q: { q: 'You align the nose at 60 ft with wings level. What follows?', a: ['A drift to the downwind side', 'A drift to the upwind side', 'A shorter landing', 'A higher approach speed'], c: 0, why: 'Without crab and without bank the aircraft moves with the air.' } },
  { t: 'Landing with the crab', s: 'Dry is hard, slippery is soft', set: { scene: 'land', view: 'gear', cross: 25, tech: 'crab', from: 'td' },
    b: `<p>Nobody aligned. The aircraft touches with about 10° of crab.</p>
<ul><li>On a <b>dry</b> runway the tyres grip. The main wheels sit behind the centre of gravity, so their side force <b>swings the nose straight</b>, with a jerk and a high side load on the gear.</li><li>On a <b>slippery</b> runway that force is missing. The aircraft keeps its crab and slides on.</li></ul>`,
    acts: [['surf:dry', 'Dry'], ['surf:slip', 'Slippery'], ['view:top', 'From above'], ['view:gear', 'At the wheels'], ['tech:part', 'Partial de-crab'], ['rate:0.5', 'Slow motion']],
    x: 'Main gear behind the centre of gravity: a tricycle aircraft straightens itself after a crabbed touchdown on a dry runway.',
    q: { q: 'What straightens a crabbed aircraft after touchdown on a dry runway?', a: ['The side force of the main wheels behind the centre of gravity', 'The reverse thrust', 'The nose wheel before it touches', 'The headwind'], c: 0, why: 'The tyres push sideways behind the centre of gravity and yaw the nose towards the direction of travel.' } },
  { g: 'Flare and touchdown' },
  { t: 'A normal flare', s: '30 ft, idle, touchdown', set: { scene: 'land', view: 'side', cross: 0, from: 'flare' },
    b: `<p>No crosswind now, only the flare. The approach sinks at about 700 ft/min.</p>
<ul><li>At about <b>30 ft</b> the pilot pulls gently. The pitch rises from 3° to about 6 to 7°.</li><li>«<b>Retard</b>» sounds at 20 ft: thrust levers to idle, at touchdown at the latest. Otherwise the spoilers stay in.</li><li>Touchdown at 100 to 200 ft/min, about 300 to 500 m behind the threshold. Do not wait for a perfectly soft touch.</li></ul>`,
    acts: [['ev:flare', 'Flare'], ['ev:td', 'Touchdown'], ['rate:0.5', 'Slow motion'], ['view:gear', 'At the wheels'], ['view:tail', 'At the tail'], ['view:pilot', 'Pilot’s view']],
    x: 'The flare reduces the sink rate, not mainly the speed. A firm touchdown in the right place is better than a soft one too far down the runway.',
    q: { q: 'What is the purpose of the flare?', a: ['To reduce the sink rate before touchdown', 'To increase the speed', 'To shorten the roll-out with the brakes', 'To deploy the spoilers'], c: 0, why: 'You raise the nose, lift grows, and the sink rate falls from about 700 to 100 or 200 ft/min.' } },
  { t: 'Flare too late', s: 'Hard landing', set: { scene: 'land', view: 'gear', cross: 0, flare: 'late', from: 'td' },
    b: `<p>The pilot pulls at 11 ft instead of 30 ft. There is no time left to stop the sink rate.</p>
<ul><li>The wheels hit with more than <b>600 ft/min</b>. Certification covers 10 ft/s, which is 600 ft/min.</li><li>Pulling hard at the last moment makes it worse: the main gear sits behind the centre of gravity and is pushed down.</li><li>A hard landing must be written into the technical log. The aircraft is inspected before the next flight.</li></ul>`,
    acts: [['flare:late', 'Too late'], ['flare:ok', 'Normal'], ['view:side', 'From the side'], ['rate:0.5', 'Slow motion']],
    x: 'CS-25 landing gear: 10 ft/s (600 ft/min) at the design landing weight. Report every suspected hard landing.',
    q: { q: 'You suspect a hard landing. What do you do?', a: ['Report it in the technical log, the aircraft is inspected', 'Nothing if the tyres look fine', 'Wait for the next scheduled check', 'Fly the next sector with a lower weight'], c: 0, why: 'Damage may be hidden. Only an inspection can clear the aircraft.' } },
  { t: 'Flare too high', s: 'Float and long landing', set: { scene: 'land', view: 'side', cross: 0, flare: 'high', from: 'flare' },
    b: `<p>The flare begins at 60 ft and is too strong. The aircraft floats along the runway, the <b>speed falls</b> and the <b>pitch grows</b>.</p>
<ul><li>Touchdown about 300 m later than normal. That distance is missing for the brakes.</li><li>Holding it off for a soft touch brings the tail closer to the runway.</li><li>If you will not touch inside the touchdown zone: go around.</li></ul>`,
    acts: [['flare:high', 'Too high'], ['flare:ok', 'Normal'], ['view:over', 'Overview'], ['view:tail', 'At the tail'], ['ev:td', 'Touchdown']],
    x: 'Excess height or speed at the threshold becomes extra landing distance. The touchdown zone is the first 3,000 ft or the first third of the runway, whichever is less.',
    q: { q: 'What are the two main dangers of a long float?', a: ['Running out of runway and a tail strike', 'Engine fire and icing', 'Tyre burst and flap overspeed', 'Loss of pressurisation and stall of the tailplane'], c: 0, why: 'Runway is used up while the pitch rises as the speed falls.' } },
  { t: 'Ground effect', s: 'Less induced drag near the runway', set: { scene: 'land', view: 'front', cross: 0, flare: 'high', from: 'flare' },
    b: `<p>Below one wingspan, 36 m for the A321, the ground hinders the wing tip vortices. In the last metres you feel it most.</p>
<ul><li><b>Less downwash</b>, so less induced drag, and a little more lift at the same angle of attack.</li><li>The aircraft wants to <b>float</b>.</li><li>Less downwash at the tailplane pushes the <b>nose down</b>. The pilot holds it with a little back stick.</li></ul>`,
    acts: [['view:front', 'From the front'], ['view:side', 'From the side'], ['flare:high', 'Long float'], ['flare:ok', 'Normal flare']],
    x: 'Entering ground effect: induced drag decreases, lift increases, nose-down pitching moment. Leaving it, the reverse.',
    q: { q: 'What happens to an aircraft entering ground effect at a constant angle of attack?', a: ['Lift increases, induced drag decreases', 'Lift decreases, induced drag increases', 'Both increase', 'Both decrease'], c: 0, why: 'The weaker downwash tilts the lift forward and raises the effective angle of attack.' } },
  { g: 'When it goes wrong' },
  { t: 'The bounce', s: 'Hold the pitch', set: { scene: 'land', view: 'side', cross: 0, flare: 'bounce', after: 'hold', from: 'bounce' },
    b: `<p>Late flare, thrust not yet at idle. So the spoilers stay in, the wings keep lifting, and the aircraft <b>jumps back into the air</b>.</p>
<ul><li><b>Light bounce</b> (up to about 5 ft): hold the pitch, thrust to idle, let it settle.</li><li><b>High bounce</b>: hold the pitch and go around. The runway left is too short and the energy too low.</li><li>In both cases: do not chase the runway with the stick.</li></ul>`,
    acts: [['after:hold', 'Hold the pitch'], ['after:ga', 'Go around'], ['after:push', 'Push'], ['after:pull', 'Pull'], ['view:gear', 'At the wheels'], ['rate:0.5', 'Slow motion']],
    x: 'Typical causes of a bounce: high sink rate, late flare, too much speed, thrust above idle, gusts.',
    q: { q: 'After a high bounce the correct reaction is to …', a: ['hold the pitch and go around', 'push the nose down to land quickly', 'pull to soften the next touchdown', 'deploy the reversers in the air'], c: 0, why: 'A high bounce leaves little speed and little runway. Pushing or pulling causes the worst damage.' } },
  { t: 'Pushing after a bounce', s: 'Nose gear first', set: { scene: 'land', view: 'side', cross: 0, flare: 'bounce', after: 'push', from: 'bounce' },
    b: `<p>The reflex: the pilot pushes to get back onto the runway. The nose drops and the <b>nose gear hits first</b>.</p>
<ul><li>It is built to steer, not to take the landing load. It can collapse.</li><li>The impact throws the nose up again, and the next bounce is higher. After two or three of these «porpoises» something breaks.</li></ul>`,
    acts: [['after:push', 'Push'], ['after:hold', 'Hold the pitch'], ['rate:0.5', 'Slow motion'], ['view:gear', 'At the wheels'], ['view:chase', 'Behind']],
    x: 'Porpoising: bounces that grow because the pilot follows with the elevator. The way out is a go-around.',
    q: { q: 'What is the danger of a firm push on the stick after a bounce?', a: ['Touchdown on the nose gear', 'A tail strike', 'The spoilers retract', 'The brakes overheat'], c: 0, why: 'The nose drops below level, and the weak nose gear takes the load.' } },
  { t: 'Tail strike', s: '9.7° is the end', set: { scene: 'land', view: 'tail', cross: 0, flare: 'bounce', after: 'pull', from: 'tail' },
    b: `<p>Now the pilot pulls instead. The A321 is long. With the main gear compressed the tail touches at only <b>9.7° of pitch</b>. The shorter A320 reaches 11.7°.</p>
<ul><li>A normal touchdown needs 5 to 7°. That leaves little room.</li><li>The other pilot calls «<b>Pitch</b>» above 7.5° and watches the display.</li><li>Most tail strikes at landing follow a bounce, a high flare or low speed. After a strike: do not pressurise the cabin more than needed, land, have it inspected.</li></ul>`,
    acts: [['after:pull', 'Pull'], ['after:hold', 'Hold the pitch'], ['rate:0.5', 'Slow motion'], ['view:side', 'From the side'], ['pitch:9.7', 'Measure it']],
    x: 'Longer fuselage on the same gear: smaller pitch limit. Compressed shock absorbers cost about 1.5° more.',
    q: { q: 'Why is an A321 more exposed to tail strikes than an A319?', a: ['Its tail reaches further behind the main gear', 'Its engines are heavier', 'Its nose gear is shorter', 'It lands without flaps'], c: 0, why: 'The longer rear fuselage touches at a smaller pitch angle.' } },
  { t: 'Too slow', s: 'Speed becomes pitch', set: { scene: 'land', view: 'tail', cross: 0, flare: 'slow', from: 'tail' },
    b: `<p>This approach is 13 kt below V<sub>APP</sub>. The lift must stay the same, so the wing needs <b>more angle of attack</b>. The aircraft already flies nose high.</p>
<ul><li>In the flare little is left, and the tail touches before the landing looks bad from the cockpit.</li><li>Less than V<sub>APP</sub> − 5 kt: the other pilot calls «Speed».</li></ul>`,
    acts: [['flare:slow', '13 kt too slow'], ['flare:ok', 'Correct speed'], ['view:side', 'From the side'], ['view:tail', 'At the tail'], ['rate:0.5', 'Slow motion']],
    x: 'Lower speed needs a higher angle of attack for the same lift. On final approach that means a higher pitch.',
    q: { q: 'An approach well below V<sub>APP</sub> mainly increases the risk of …', a: ['a tail strike and a hard landing', 'floating', 'overrunning the flap limit speed', 'hydroplaning'], c: 0, why: 'High pitch and little energy for the flare.' } },
  { t: 'Engine and wing clearance', s: 'How much bank fits', set: { scene: 'geo', view: 'back', pitch: 5, bank: 10, ext: 0 },
    b: `<p>Bank and pitch use the same space. In this model something touches at about <b>16° of bank</b>: the engine nacelle with the nose level, the wing tip or outer flap with the nose up.</p>
<ul><li>That sounds like a lot. But 9° for a full sideslip in 30 kt plus one gust brings you there.</li><li>So: no more than about 5° at touchdown, and the callout «Bank» above 7°.</li></ul>`,
    acts: [['bank:5', '5° bank'], ['bank:10', '10° bank'], ['bank:16', '16° bank'], ['pitch:0', '0° pitch'], ['pitch:5', '5° pitch'], ['pitch:9', '9° pitch'], ['view:gside', 'From the side']],
    x: 'Pitch limits are given by the tail, bank limits by engine nacelle, flap or wing tip. The published diagram combines both.',
    q: { q: 'Which part limits the bank at touchdown on an airliner with low engines under the wing?', a: ['The engine nacelle or the wing tip', 'The nose gear door', 'The tail cone', 'The antennas on the belly'], c: 0, why: 'At low pitch the nacelle is the lowest part outside the gear. At high pitch the flaps and wing tip come down.' } },
  { g: 'On the runway' },
  { t: 'Keeping straight', s: 'The tail is a weathervane', set: { scene: 'land', view: 'chase', cross: 25, tech: 'part', weather: false, from: 'roll' },
    b: `<p>After touchdown this pilot takes feet and hand off the controls. The wind pushes on the fin and the nose turns <b>into the wind</b>. The aircraft leaves the runway on the upwind side.</p>
<ul><li>Fly it until it stops: <b>rudder</b> for the direction, <b>stick into the wind</b> so that the upwind wing stays down.</li><li>Lower the nose without delay: the nose wheel helps to steer.</li><li>The rudder fades with the speed, the nose wheel takes over.</li></ul>`,
    acts: [['weather:0', 'Hands off'], ['weather:1', 'With corrections'], ['view:top', 'From above'], ['view:pilot', 'Pilot’s view'], ['view:over', 'Overview']],
    x: 'On the ground an aircraft weathercocks into the wind. Rudder authority falls with the square of the speed.',
    q: { q: 'Roll-out with the wind from the left. Which way does the nose tend to turn?', a: ['To the left', 'To the right', 'It stays straight', 'Up'], c: 0, why: 'The wind pushes the fin to the right, so the nose turns left, into the wind.' } },
  { t: 'Sliding on a slippery runway', s: 'Reverse pulls you off', set: { scene: 'land', view: 'chase', cross: 15, surf: 'slip', tech: 'part', fix: false, from: 'roll' },
    b: `<p>Poor braking action, 15 kt from the left, full reverse and brakes. The aircraft points into the wind, and the <b>reverse thrust pulls it backwards and to the side</b>. The tyres are busy braking and cannot hold.</p>
<ul><li>The way back: <b>release the brakes</b>, <b>reverse to idle</b>, steer to the centreline.</li><li>Only then brake again. It costs runway, but keeps you on it.</li></ul>`,
    acts: [['fix:0', 'Keep braking'], ['fix:1', 'Correct it'], ['cross:5', '5 kt'], ['cross:15', '15 kt'], ['view:top', 'From above'], ['view:front', 'From the front']],
    x: 'Tyre grip is shared: what goes into braking is missing for holding sideways. Reverse on a crabbed aircraft has a downwind component.',
    q: { q: 'With full reverse on an icy runway you slide to the downwind edge. What comes first?', a: ['Release the brakes and set reverse to idle', 'Brake harder', 'Full reverse and full brakes together', 'Shut down both engines'], c: 0, why: 'The tyres get their side grip back, and the sideways pull of the reverse disappears.' } },
  { t: 'Go-around near the ground', s: 'Accept the second touch', set: { scene: 'land', view: 'side', cross: 0, flare: 'bounce', after: 'ga', from: 'bounce' },
    b: `<p>You can go around until the reversers are selected. After this bounce the pilot sets <b>TOGA</b>.</p>
<ul><li>The engines need several seconds to spin up. The aircraft sinks first and <b>may touch again</b>. That is acceptable.</li><li><b>Hold the pitch</b>, do not pull away from the runway. Of 49 Airbus tail strikes from 2022 to 2024, 21 happened in a go-around near the ground.</li><li>Rotate only when speed and thrust are there. Keep flaps and gear until it climbs.</li></ul>`,
    acts: [['after:ga', 'Go around'], ['after:hold', 'Land'], ['after:pull', 'Pull'], ['view:tail', 'At the tail'], ['view:chase', 'Behind']],
    x: 'Once reverse is selected you must stop. Before that a go-around is always possible.',
    q: { q: 'Up to which moment can you still go around after touchdown?', a: ['Until the reversers are selected', 'Until the spoilers move', 'Until the nose wheel touches', 'Never after touchdown'], c: 0, why: 'A reverser may not stow again. Once selected, a full stop landing follows.' } },
  { t: 'Fly it yourself', s: 'Your landing with a score', set: { scene: 'fly', view: 'pilot', cross: 15, lvl: 1 },
    b: `<p>You hold the stick from 230 ft. Leave the pitch alone until <b>30 ft</b>, then pull gently. Press <b>Idle</b> at 20 ft.</p>
<ul><li>First you only flare. The model flies pedals and bank.</li><li>Then take over the pedals, at last the bank as well.</li><li>The slider for the pedals stays where you leave it. On the keyboard: arrows for the stick, A and D for the pedals, I for idle.</li></ul>`,
    acts: [['lvl:1', 'Only the flare'], ['lvl:2', 'Flare and pedals'], ['lvl:3', 'Everything'], ['new:1', 'Again'], ['tab:fly', 'Change the wind'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot’s view']],
    x: 'Look far down the runway in the flare, not at the spot in front of the nose. That way you see sink rate and drift.',
    q: { q: 'Where should you look during the flare?', a: ['Towards the far end of the runway', 'At the spot right in front of the nose', 'At the airspeed only', 'At the wing tip'], c: 0, why: 'The far end shows changes in pitch, sink rate and drift best.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'seitenwind', open: setupLesson, act, isActive }); }
function loadSet(s) { Object.assign(S, STD); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; S.rate = 1; }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; loadSet(s); setScene(s.scene, s.view); S.play = true; syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const LANDK = /^(cross|gust|surf|tech|flare|after|fix|weather)$/, SCV = { wind: /^(plan|sock)$/, geo: /^(back|gside|gtail)$/, land: /^(chase|front|top|side|tail|gear|pilot|over)$/, fly: /^(chase|pilot|side)$/ };
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'rate') { S.rate = n; if (S.scene === 'land' && n < 1) { const e = EV('td'); if (S.t >= RUN.T - 0.1 || (e && S.t > e.t + 6)) setTime(startT()); S.play = true; } syncUi(); return; }
  if (k === 'view') { if (!SCV[S.scene].test(v)) { const l = curLes >= 0 ? lessonItems[curLes].set : null, sc = l && SCV[l.scene].test(v) ? l.scene : Object.keys(SCV).find(q => SCV[q].test(v)); if (l && l.scene === sc) loadSet(l); setScene(sc, v); S.play = true; syncUi(); return; }
    go(v); if (S.scene === 'land') { const e = EV('td'); if (S.t >= RUN.T - 0.1 || (e && /^(tail|gear)$/.test(v) && S.t > e.t + 5 && S.from !== 'roll')) setTime(startT()); S.play = true; } syncUi(); return; }
  if (k === 'ev') { if (S.scene !== 'land') act('view:side'); const e = EV(v); if (e) { setTime(Math.max(0, e.t - 2)); S.play = true; } syncUi(); return; }
  if (k === 'wind') { const [a, b] = v.split('_'); S.dir = +a; S.kt = +b; if (S.scene !== 'wind') setScene('wind', 'plan'); syncUi(); return; }
  if (/^(pitch|bank|ext)$/.test(k)) { S[k] = n; if (S.scene !== 'geo') { if (k === 'pitch') { S.bank = 0; S.ext = 0; } setScene('geo', k === 'bank' ? 'back' : 'gside'); } syncUi(); return; }
  if (k === 'lvl' || k === 'new') { if (k === 'lvl') S.lvl = n; if (S.scene !== 'fly') setScene('fly', 'pilot'); else flyReset(); syncUi(); return; }
  if (LANDK.test(k)) {
    const val = k === 'cross' || k === 'gust' ? n : k === 'fix' || k === 'weather' ? v === '1' : v;
    if (S.scene === 'fly' && /^(cross|gust|surf)$/.test(k)) { S[k] = val; flyReset(); syncUi(); return; }
    if (S.scene !== 'land') { const l = curLes >= 0 && lessonItems[curLes].set; loadSet(l && l.scene === 'land' ? l : { from: 'flare' }); }
    S[k] = val; if (k === 'surf' && v !== 'slip') S.fix = false; if (k === 'after') { S.flare = 'bounce'; S.from = val === 'pull' ? 'bounce' : 'bounce'; } if (k === 'flare') S.from = { bounce: 'bounce', late: 'td', slow: 'td' }[v] || 'flare'; if (k === 'tech' && S.from === 'roll') S.from = 'flare'; if (k === 'tech' && v === 'slip') S.from = 'start'; if (k === 'fix') S.surf = 'slip';
    if (S.scene !== 'land') setScene('land', 'chase'); else { recompute(); setTime(startT()); if (/^(tail|gear)$/.test(S.view) && k === 'cross' && curLes < 0) go('chase'); } S.play = true; syncUi(); }
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'rate') return S.scene === 'land' && S.rate === +v; if (k === 'wind') return S.scene === 'wind' && v === S.dir + '_' + S.kt; if (/^(pitch|bank|ext)$/.test(k)) return S.scene === 'geo' && S[k] === +v; if (k === 'lvl') return S.scene === 'fly' && S.lvl === +v;
  if (/^(cross|gust|surf)$/.test(k)) return (S.scene === 'land' || S.scene === 'fly') && String(S[k]) === v; if (S.scene !== 'land') return false; if (k === 'after') return S.flare === 'bounce' && S.after === v; if (k === 'fix' || k === 'weather') return S[k] === (v === '1'); return S[k] === v;
}
