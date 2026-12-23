// Lektionen: jede setzt Hang, Handlung, Falle, Wetter und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const VAL = k => `<b><span data-v="${k}"></span></b>`;
const LESSONS = [
  { g: 'Landing on a slope' },
  { t: 'A whole slope landing', s: 'Hover, touch, lower, settle', labels: ['Slope', 'Upslope skid', 'Downslope skid', 'Rotor disc'], set: { kind: 'land', slope: 6, up: 1 },
    b: `<p>An R44 lands on a 6° slope. It hovers <b>across the slope</b>, puts down one skid, then the other. The body tilts with the slope, the <b>rotor disc stays level</b>.</p><ul><li>Look from the back, from the front and from above.</li><li>Drag the picture to look around it.</li></ul>`,
    acts: [['view:back', 'Back'], ['view:front', 'Front'], ['view:top', 'Top'], ['view:pilot', 'Pilot']],
    x: 'Slope landings are made <b>across</b> the slope, never with the tail uphill. The flight manual gives the limit. The usual training slope is much flatter than the limit.',
    q: { q: 'How should the helicopter point during a normal slope landing?', a: ['Across the slope, one skid uphill', 'Straight downhill, tail uphill', 'Straight uphill, tail downhill', 'The direction does not matter'], c: 0, why: 'Across the slope the tail rotor stays clear of the ground and the lateral cyclic can hold the disc level.' } },
  { t: 'Upslope skid first', s: 'Then the thrust goes down slowly', labels: ['Slope', 'Upslope skid', 'Downslope skid', 'Skid load', 'Rotor thrust'], set: { kind: 'land', slope: 6, up: 1, rate: 0.5, from: ['touch', -1.5], force: true, disc: false },
    b: `<p>The <b>upslope skid touches first</b>. The rotor still carries almost everything: ${VAL('T')} of the weight. Then the collective goes down slowly and the green arrows take over.</p>${CV('load', 'Rotor thrust and skid loads over time')}<ul><li>Follow the lines: thrust falls, the upslope skid takes load, the downslope skid comes last.</li></ul>`,
    acts: [['view:back', 'Back'], ['view:skid', 'Skid'], ['jump:touch', 'First contact'], ['jump:settle', 'Second contact']],
    x: 'Order: hover level, upslope skid down, light cyclic <b>into the slope</b>, collective down slowly until the downslope skid stands, collective fully down, cyclic to neutral.',
    q: { q: 'Which skid touches first in a slope landing?', a: ['The upslope skid', 'The downslope skid', 'Both at the same time', 'The skid on the tail rotor side'], c: 0, why: 'The uphill skid is closest to the ground. It becomes the support while the other side is lowered.' } },
  { t: 'The disc stays level', s: 'Cyclic into the slope', labels: ['Slope', 'Rotor disc', 'Rotor thrust'], set: { kind: 'land', slope: 8, up: 1, rate: 0.5, from: ['touch', -1], force: true },
    b: `<p>The body rolls away from the slope. To keep the thrust vertical, the cyclic moves <b>towards the slope</b> by about the same angle. Cyclic now: ${VAL('cyc')}.</p>${CV('cyc', 'Cyclic and roll angle over time')}<ul><li>Without this the thrust pulls the helicopter downhill: press the second button.</li></ul>`,
    acts: [['act:ok', 'Cyclic into the slope'], ['act:nocyc', 'Cyclic not moved'], ['view:back', 'Back'], ['view:front', 'Front']],
    x: 'The rotor disc follows the cyclic, not the body. The disc must stay parallel to the <b>horizon</b>, not to the slope.',
    q: { q: 'While the downslope skid is lowered, the cyclic is moved', a: ['into the slope', 'away from the slope', 'fully aft', 'not at all'], c: 0, why: 'The body tilts downhill. Cyclic towards the slope keeps the disc level, so no force pulls the helicopter downhill.' } },
  { t: 'Cyclic at the stop: go back', s: 'The slope is too steep', labels: ['Slope', 'Upslope skid', 'Downslope skid', 'Rotor disc'], set: { kind: 'land', slope: 13, up: -1, rate: 1, from: ['touch', -1.5] },
    b: `<p>Here the slope is 13°. The cyclic reaches its <b>stop</b> while the downslope skid is still in the air. The pilot raises the collective and goes <b>back to the hover</b>. Cyclic: ${VAL('cyc')}.</p>${CV('lim', 'Cyclic needed for each slope angle')}<ul><li>Tap the diagram to choose a slope.</li><li>Pushing the collective down anyway lets it slide.</li></ul>`,
    acts: [['slope:5', '5°'], ['slope:8', '8°'], ['slope:13', '13°'], ['act:force', 'Down anyway'], ['act:ok', 'Back to the hover']],
    x: 'Two things limit the slope: the <b>lateral cyclic travel</b> and the limit in the flight manual. Stop well before the cyclic hits the stop: hard stop contact also loads the mast.',
    q: { q: 'The cyclic is at its stop and the downslope skid has not touched. What is correct?', a: ['Return to the hover and choose a flatter place', 'Lower the collective quickly', 'Use pedal to swing the tail uphill', 'Shut down the engine'], c: 0, why: 'There is no control left to hold the disc level. Going on ends in a slide or a rollover.' } },
  { t: 'Which side uphill?', s: 'The tail rotor uses up cyclic', labels: ['Slope', 'Tail rotor thrust', 'Rotor thrust', 'Upslope skid'], set: { kind: 'land', slope: 7, up: -1, rate: 0.5, from: ['touch', -1.5], force: true },
    b: `<p>The tail rotor of the R44 pushes to the <b>right</b>. The pilot already holds some left cyclic against it. With the <b>left skid uphill</b> even more left cyclic is needed: ${VAL('need')}.</p>${CV('lim', 'Cyclic needed with left or right skid uphill')}<ul><li>Turn it round and compare the steepest slope: ${VAL('max')}.</li></ul>`,
    acts: [['sl:7,-1', 'Left skid uphill'], ['sl:7,1', 'Right skid uphill'], ['heli:r44', 'R44'], ['heli:h125', 'H125']],
    x: 'The drift from the tail rotor is called <b>translating tendency</b>. With a rotor that turns clockwise from above (H125) everything is mirrored.',
    q: { q: 'Rotor counter-clockwise from above. With which skid uphill does the cyclic reach its limit earlier?', a: ['Left skid', 'Right skid', 'Both the same', 'Only with the nose uphill'], c: 0, why: 'Tail rotor thrust acts to the right and already needs left cyclic. The slope then needs left cyclic too.' } },
  { t: 'Wind and loading', s: 'They take or give cyclic', labels: ['Slope', 'Wind', 'Rotor disc', 'Upslope skid'], set: { kind: 'land', slope: 8, up: 1, wind: 15, rate: 1, from: ['touch', -1.5] },
    b: `<p>Wind from the <b>downhill side</b> tilts the disc towards the slope and helps. Wind from <b>uphill</b> blows it downhill: the pilot needs more cyclic. Needed here: ${VAL('need')}.</p>${CV('lim', 'Cyclic needed with this wind and loading')}<ul><li>A centre of gravity off to one side does the same.</li></ul>`,
    acts: [['wx:15,0', '15 kt from downhill'], ['wx:0,0', 'Calm'], ['wx:-15,0', '15 kt from uphill'], ['wx:0,-4', 'CG 4 cm downhill']],
    x: 'After landing passengers get out and fuel flows: the lateral centre of gravity <b>changes on the slope</b>. Check the cyclic again before you lift off.',
    q: { q: 'What reduces the slope on which you can land?', a: ['Wind from the uphill side', 'Calm wind', 'Dry short grass', 'A centre of gravity towards the uphill side'], c: 0, why: 'It tilts the disc downhill, so more of the cyclic travel is used to keep it level.' } },
  { t: 'Nose uphill, tail uphill', s: 'The tail rotor comes close', labels: ['Slope', 'Tail rotor'], set: { kind: 'nose', slope: 10, up: -1, view: 'side', rate: 0.5, from: 2 },
    b: `<p>Here the <b>tail points uphill</b>. The ground rises towards the tail. On this 10° slope the tail <b>hits the grass</b> before the skids stand.</p><ul><li>Nose uphill keeps the tail clear, but behind you the ground falls away and you see nothing of it.</li></ul>`,
    acts: [['sl:10,-1', 'Tail uphill 10°'], ['sl:5,-1', 'Tail uphill 5°'], ['sl:10,1', 'Nose uphill 10°'], ['sl:5,1', 'Nose uphill 5°']],
    x: 'Longitudinal slope limits are often <b>different</b> from the lateral ones. Fore and aft cyclic must keep the disc away from the tail boom.',
    q: { q: 'Why is a landing with the tail uphill avoided?', a: ['The tail rotor can strike the slope', 'The engine loses power', 'The rotor turns faster', 'The skids slide uphill'], c: 0, why: 'The tail is the lowest part on the uphill side and sinks further when the nose goes down.' } },
  { t: 'Too fast on the collective', s: 'A hard second contact', labels: ['Slope', 'Skid load', 'Downslope skid'], set: { kind: 'land', slope: 8, up: 1, act: 'drop', rate: 0.5, from: ['touch', -0.5], force: true, disc: false },
    b: `<p>The upslope skid stands, and the pilot <b>drops the collective</b>. The downslope skid falls to the ground. Peak load on one skid: ${VAL('pk')} of the weight.</p>${CV('load', 'Skid loads with a fast or slow collective')}<ul><li>Slow is not only softer: you can still go back at any moment.</li></ul>`,
    acts: [['act:drop', 'Collective dropped'], ['act:ok', 'Collective slowly'], ['view:skid', 'Skid'], ['view:back', 'Back']],
    x: 'When both skids stand: collective fully down and <b>wait</b>. Make sure the helicopter does not slide or settle on one side before you reduce the RPM.',
    q: { q: 'After both skids are on the slope, you first', a: ['lower the collective fully and check that nothing slides', 'shut down the engine at once', 'move the cyclic fully downhill', 'raise the collective again to test the brakes'], c: 0, why: 'Only the full weight on the skids gives the friction that holds the helicopter.' } },
  { t: 'Rotor and people', s: 'Never approach from uphill', labels: ['Slope', 'Blade clearance', 'Danger', 'Safe side'], set: { kind: 'land', slope: 8, up: -1, view: 'back', clear: true, from: ['settle', -0.1], halt: true },
    b: `<p>The cyclic holds the disc level, so <b>uphill</b> the ground comes closer to the blades. Clearance at the uphill blade tip: ${VAL('clear')}. The person there is already under the blades.</p><ul><li>People come and go on the <b>downhill side</b>, in sight of the pilot.</li><li>A steeper slope takes away more height.</li></ul>`,
    acts: [['slope:2', '2°'], ['slope:5', '5°'], ['slope:8', '8°'], ['view:back', 'Back'], ['view:top', 'Top']],
    x: 'At low RPM the blades <b>droop</b> and gusts make them flap: the clearance gets even smaller during start and shut-down.',
    q: { q: 'A helicopter stands across a slope with turning rotor. From where may passengers approach?', a: ['From the downhill side, in sight of the pilot', 'From the uphill side', 'From behind', 'From any side if they bend down'], c: 0, why: 'Uphill the blades are close to the ground. Behind is the tail rotor.' } },
  { g: 'Lifting off from a slope' },
  { t: 'Downslope skid first', s: 'The landing in reverse', labels: ['Slope', 'Upslope skid', 'Downslope skid', 'Rotor disc'], set: { kind: 'lift', slope: 7, up: 1, rate: 0.5 },
    b: `<p>First the cyclic <b>into the slope</b> until the disc is level, then slowly collective. The downslope skid rises, the body gets level, then it lifts <b>straight up</b>. Cyclic: ${VAL('cyc')}.</p>${CV('cyc', 'Cyclic and roll angle during the lift-off')}`,
    acts: [['jump:cyclic', 'Cyclic'], ['jump:raise', 'Collective'], ['jump:level', 'Level'], ['view:back', 'Back'], ['view:front', 'Front']],
    x: 'As the body gets level, the cyclic returns towards neutral. Do not turn the tail uphill when you leave.',
    q: { q: 'Lift-off from a slope: which skid leaves the ground first?', a: ['The downslope skid', 'The upslope skid', 'Both together', 'The skid on the wind side'], c: 0, why: 'The body is first brought level around the upslope skid, then the helicopter lifts vertically.' } },
  { t: 'Two mistakes at lift-off', s: 'Too little and too much cyclic', labels: ['Slope', 'Upslope skid', 'Critical angle', 'Rotor thrust'], set: { kind: 'lift', slope: 7, up: 1, act: 'over', rate: 0.5, force: true, gauge: true, from: ['raise', 0.5] },
    b: `<p><b>Too much</b> cyclic into the slope: the helicopter does not stop when it is level. It rolls on <b>uphill over the upslope skid</b>. Roll angle ${VAL('rol')}.</p>${CV('cyc', 'Cyclic and roll angle during the mistake')}<ul><li>No cyclic: it slides downhill.</li><li>Collective down in time: it falls back on the skids.</li></ul>`,
    acts: [['act:over', 'Too much cyclic'], ['act:overfix', 'Collective down in time'], ['act:nocyc', 'No cyclic'], ['act:ok', 'Correct']],
    x: 'FAA: if the upslope skid sticks or the roll goes towards the slope, <b>lower the collective</b> smoothly. A roll of about 5 to 8° uphill is the practical limit.',
    q: { q: 'During lift-off from a slope the helicopter rolls uphill past level. What do you do?', a: ['Lower the collective smoothly', 'Raise the collective quickly', 'Add more cyclic uphill', 'Push the pedal downhill'], c: 0, why: 'Less thrust takes away the tipping moment and the weight puts the helicopter back on its skids.' } },
  { g: 'Dynamic rollover' },
  { t: 'Three ingredients', s: 'Pivot, rolling, thrust', labels: ['Pivot point', 'Tie-down', 'Rotor thrust', 'Weight'], set: { kind: 'roll', trap: 'tie', side: 1, act: 'none', rate: 0.5, force: true, gauge: true, from: ['raise', 1] },
    b: `<p>Flat ground, but the right skid is <b>still tied down</b>. The pilot raises the collective: the helicopter does not rise, it <b>rolls around the skid</b> and falls over within seconds.</p><ul><li><b>Pivot point</b>: something holds a skid.</li><li><b>Rolling motion</b>: it has begun to turn around it.</li><li><b>Thrust</b> close to the weight: it keeps pushing.</li></ul>`,
    acts: [['trap:tie,1', 'Skid tied down'], ['trap:none,1', 'Skid free'], ['view:back', 'Back'], ['view:front', 'Front'], ['view:skid', 'Skid']],
    x: 'Dynamic rollover needs <b>all three</b>: a pivot point, a rolling motion and a lateral moment from thrust near or above the weight. Take one away and it stops.',
    q: { q: 'Which three things are needed for a dynamic rollover?', a: ['Pivot point, rolling motion, thrust that exceeds the righting moment', 'Tailwind, high mass, low RPM', 'Slope, wet grass, forward speed', 'High altitude, full fuel, right pedal'], c: 0, why: 'A skid that is held becomes the pivot. The rolling mass and the rotor thrust then turn the helicopter over it.' } },
  { t: 'Who tips, who rights', s: 'Moments around the skid', labels: ['Pivot point', 'Rotor thrust', 'Weight', 'Critical angle'], set: { kind: 'roll', trap: 'tie', side: 1, act: 'none', rate: 0.25, force: true, gauge: true, disc: false, from: ['raise', 2] },
    b: `<p>The <b>weight</b> pulls back towards the ground. Its lever arm is the red line, and it gets <b>shorter</b> as the helicopter tilts. The <b>rotor</b> tips it further, even with full opposite cyclic.</p>${CV('mom', 'Righting and tipping moment about the skid')}<ul><li>Where the lines cross, the cyclic can no longer stop it.</li></ul>`,
    acts: [['tj:100', 'Thrust 100%'], ['tj:70', '70%'], ['tj:40', '40%'], ['tj:0', 'No thrust']],
    x: 'The diagram shows the best case: <b>full cyclic against the roll</b> and no rolling speed. Rolling speed makes it worse.',
    q: { q: 'The helicopter tilts around one skid. What happens to the righting moment of the weight?', a: ['It gets smaller, because the lever arm gets shorter', 'It gets larger with the angle', 'It stays the same', 'It is always zero'], c: 0, why: 'The centre of gravity moves towards a point above the skid. There the lever arm is zero.' } },
  { t: 'The critical angle', s: 'More thrust, smaller angle', labels: ['Critical angle', 'Pivot point'], set: { kind: 'roll', trap: 'tie', side: 1, act: 'none', rate: 0.25, gauge: true, force: true, disc: false, from: ['raise', 1] },
    b: `<p>Beyond the <b>critical angle</b> full opposite cyclic does not help any more. On the gauge it is the border from green to red: ${VAL('krit')} now. Watch it <b>shrink</b> as the collective comes up.</p>${CV('crit', 'Critical angle against rotor thrust')}<ul><li>Tap the diagram: critical angle for each thrust.</li></ul>`,
    acts: [['tj:0', 'No thrust'], ['tj:50', '50%'], ['tj:80', '80%'], ['tj:100', '100%']],
    x: 'The model gives an angle <b>without rolling speed</b>. In practice the FAA names only <b>5 to 8°</b> of roll, because the helicopter is already moving and the pilot needs time.',
    q: { q: 'How does the critical rollover angle change when the rotor thrust increases?', a: ['It becomes smaller', 'It becomes larger', 'It does not change', 'It becomes 90°'], c: 0, why: 'More thrust carries more of the weight and adds to the tipping moment. The righting moment is used up earlier.' } },
  { t: 'Static rollover', s: 'Without any thrust', labels: ['Centre of gravity', 'Pivot point', 'Critical angle'], set: { kind: 'tilt', side: 1, view: 'back', gauge: true, rate: 1 },
    b: `<p>Rotor stopped, on a tilting table. The helicopter stands until the <b>centre of gravity is above the lower skid</b>. Only then it falls: ${VAL('stat')}. Table now: ${VAL('table')}.</p><ul><li>This needs far more angle than the dynamic rollover with thrust.</li></ul>`,
    acts: [['heli:r44', 'R44'], ['heli:h125', 'H125'], ['view:back', 'Back'], ['view:front', 'Front']],
    x: 'The <b>static rollover angle</b> depends only on skid width and height of the centre of gravity. For most helicopters it is above 30°. In flight with thrust the critical angle is much smaller.',
    q: { q: 'When does a static rollover begin?', a: ['When the centre of gravity passes over the skid', 'At 5° of roll', 'When the cyclic hits the stop', 'When the thrust equals the weight'], c: 0, why: 'Up to there the weight pulls it back. Beyond it the weight itself tips it over.' } },
  { t: 'Rolling speed counts', s: 'Same angle, different end', labels: ['Critical angle'], set: { kind: 'state', side: 1, act: 'low', r0: 6, p0: 10, tw: 1, rate: 0.25, gauge: true },
    b: `<p>At 6° nothing seems lost. But the helicopter <b>is already rolling</b>, here with ${VAL('p0')}. The pilot reacts after ${VAL('delay')}. The diagram shows what still helps from each point.</p>${CV('phase', 'Roll angle against roll rate: what still helps')}<ul><li><b>Tap a point</b>: the helicopter starts there.</li></ul>`,
    acts: [['st:3,5', '3°, 5°/s'], ['st:6,10', '6°, 10°/s'], ['st:10,30', '10°, 30°/s'], ['act:left', 'Opposite cyclic only'], ['act:low', 'Collective down']],
    x: 'The faster the roll, the <b>smaller</b> the angle from which you can still recover. The FAA says the critical angle can be passed in less than two seconds.',
    q: { q: 'What makes a recovery harder at the same roll angle?', a: ['A higher roll rate', 'A lower roll rate', 'Less collective', 'A wider skid gear'], c: 0, why: 'The rolling mass must first be stopped. During this time the angle keeps growing.' } },
  { t: 'Collective down, not cyclic', s: 'The reaction that works', labels: ['Pivot point', 'Tie-down', 'Critical angle'], set: { kind: 'roll', trap: 'tie', side: 1, act: 'left', rate: 0.5, gauge: true, force: true, from: ['react', -1.5] },
    b: `<p>The right skid is stuck and it rolls right. The pilot pulls <b>full left cyclic</b>. The disc tilts back, but the thrust still lifts the free side: it <b>falls over</b>.</p>${CV('rolls', 'Roll angle with three reactions')}<ul><li>Now lower the collective: the weight puts it back.</li></ul>`,
    acts: [['act:left', 'Opposite cyclic only'], ['act:low', 'Collective down'], ['act:none', 'No reaction'], ['act:pull', 'More collective']],
    x: 'Robinson SN-9: quickly applying <b>down collective</b> is the most effective way to stop a dynamic rollover. FAA: smooth, moderate rate. Slamming it down can bounce it over to the other side.',
    q: { q: 'What is the correct recovery from a beginning dynamic rollover?', a: ['Lower the collective', 'Raise the collective to break free', 'Opposite cyclic with constant collective', 'Full pedal against the roll'], c: 0, why: 'It takes away the thrust, which is the only thing that keeps tipping. Cyclic alone reacts too weakly and too late.' } },
  { t: 'You have less than two seconds', s: 'Reaction time', labels: ['Critical angle'], set: { kind: 'roll', trap: 'tie', side: 1, act: 'low', delay: 0.9, rate: 0.5, gauge: true, from: ['react', -1.8] },
    b: `<p>Same helicopter, same correct reaction, only <b>later</b>. From 2° of roll the pilot needs ${VAL('delay')} until the collective moves. Result: ${VAL('ende')}, largest roll angle ${VAL('rmax')}.</p>${CV('rolls', 'Roll angle with this reaction time')}`,
    acts: [['delay:0.2', '0.2 s'], ['delay:0.5', '0.5 s'], ['delay:0.9', '0.9 s'], ['delay:1.4', '1.4 s']],
    x: 'So the real protection is <b>before</b> the roll: raise the collective slowly, feel that both skids are free, and be ready to lower it.',
    q: { q: 'Why is the collective raised slowly at lift-off?', a: ['A roll is noticed early, with a low roll rate', 'The engine needs time to cool', 'The tail rotor would stall', 'The skids need air below them'], c: 0, why: 'A slow lift-off gives time to feel a stuck skid while the angle and the roll rate are still small.' } },
  { g: 'What makes it worse, how to avoid it' },
  { t: 'Right skid down is worse', s: 'Rotor counter-clockwise', labels: ['Tail rotor thrust', 'Pivot point', 'Critical angle'], set: { kind: 'roll', trap: 'tie', side: 1, act: 'left', rate: 0.5, gauge: true, force: true, from: ['react', -1.5] },
    b: `<p>The tail rotor of the R44 pushes to the right, <b>high above the skids</b>. If the right skid is the pivot, it helps to tip the helicopter over. If the left skid is held, it works against the roll.</p>${CV('crit', 'Critical angle for the right and the left skid')}<ul><li>Critical angle now: ${VAL('krit')}.</li></ul>`,
    acts: [['trap:tie,1', 'Right skid held'], ['trap:tie,-1', 'Left skid held'], ['tj:100', 'Thrust 100%'], ['tj:80', '80%']],
    x: 'FAA list for counter-clockwise rotors. The critical angle is reduced by: <b>right skid down, crosswind from the left, right lateral centre of gravity, left yaw</b>.',
    q: { q: 'Rotor counter-clockwise from above. Which pivot is more critical?', a: ['Right skid', 'Left skid', 'Both the same', 'The rear end of either skid'], c: 0, why: 'Tail rotor thrust acts to the right and adds to a roll to the right.' } },
  { t: 'The H125: mirrored', s: 'Rotor clockwise', labels: ['Tail rotor thrust', 'Pivot point', 'Critical angle'], set: { heli: 'h125', kind: 'roll', trap: 'tie', side: -1, act: 'pull', rate: 0.5, gauge: true, force: true, from: ['react', -1.5] },
    b: `<p>The rotor of the H125 turns the <b>other way</b>. Its tail rotor pushes to the left, so the <b>left skid</b> is the bad side. Here the pilot tries to break free with more collective and right cyclic.</p>${CV('crit', 'Critical angle of the H125 for both skids')}<ul><li>Critical angle now: ${VAL('krit')}.</li></ul>`,
    acts: [['trap:tie,-1', 'Left skid held'], ['trap:tie,1', 'Right skid held'], ['act:pull', 'More collective'], ['act:low', 'Collective down']],
    x: 'Read the question carefully: <b>direction of rotation</b> first, then tail rotor thrust, then the critical side.',
    q: { q: 'Rotor clockwise from above. To which side does the tail rotor thrust act?', a: ['To the left', 'To the right', 'Upwards', 'It alternates'], c: 0, why: 'The torque turns the fuselage to the left, so the tail rotor must push the tail to the left to turn the nose right.' } },
  { t: 'Crosswind and centre of gravity', s: 'Small things add up', labels: ['Wind', 'Pivot point', 'Critical angle'], set: { kind: 'roll', trap: 'tie', side: 1, act: 'left', wind: 15, zo: 0, rate: 0.5, gauge: true, from: ['react', -1.5] },
    b: `<p>Right skid held. Wind <b>from the left</b> pushes the same way as the roll. So does a centre of gravity to the right. Critical angle at full thrust: ${VAL('kritv')}.</p>${CV('crit', 'Critical angle with wind and loading')}`,
    acts: [['wx:15,4', 'Wind left, CG right'], ['wx:15,0', 'Wind from the left'], ['wx:0,0', 'Calm, CG centred'], ['wx:-15,0', 'Wind from the right']],
    x: 'Typical trap: pilot alone on the right seat, wind from the left, tail rotor to the right. All three act in the <b>same direction</b>.',
    q: { q: 'Rotor counter-clockwise, right skid stuck. Which wind makes a rollover more likely?', a: ['From the left', 'From the right', 'From ahead', 'Wind has no influence'], c: 0, why: 'It pushes the helicopter to the right, in the direction of the roll.' } },
  { t: 'What can hold a skid', s: 'Ice, mud, ropes, roots', labels: ['Frozen skid', 'Mud', 'Tie-down', 'Tree root', 'Pivot point'], set: { kind: 'roll', trap: 'ice', side: 1, act: 'none', rate: 0.5, view: 'skid', from: ['raise', 1] },
    b: `<p>Not only a slope is dangerous. A skid can be <b>frozen</b>, sit in <b>mud</b>, hang on a <b>tie-down</b> or slide against a <b>root</b>. Result here: ${VAL('ende')}.</p><ul><li>Walk round the helicopter and look at both skids before you start.</li></ul>`,
    acts: [['trap:ice,1', 'Ice'], ['trap:mud,1', 'Mud'], ['trap:tie,1', 'Tie-down'], ['trap:root,1', 'Root'], ['act:low', 'Collective down']],
    x: 'Real case: in 2023 an R44 at Limmen in Australia rolled over on lift-off after a skid met a <b>hidden tree root</b> (ATSB). Sideways hover close to the ground is a classic cause too: Robinson says at least 5 ft.',
    q: { q: 'Which one can become a pivot point for a dynamic rollover?', a: ['A skid frozen to the ground', 'A high rotor RPM', 'A long tail boom', 'An open door'], c: 0, why: 'Anything that holds one skid while the rest of the helicopter can move becomes a pivot point.' } },
  { t: 'Lift off in two steps', s: 'Light on the skids, then up', labels: ['Rotor disc', 'Skid load'], set: { kind: 'roll', trap: 'none', act: 'clean', rate: 0.5, force: true, view: 'back' },
    b: `<p><b>Step 1</b>: collective up slowly until the helicopter is <b>light on the skids</b>. Set cyclic and pedals so that it neither rolls nor turns. <b>Step 2</b>: lift straight up into the hover.</p>${CV('load', 'Thrust and skid loads during the lift-off')}<ul><li>If one side stays down, you notice it here, with a small angle.</li></ul>`,
    acts: [['two:none', 'Both skids free'], ['two:ice', 'One skid frozen: stop'], ['view:back', 'Back'], ['view:skid', 'Skid']],
    x: 'Never hurry between ground and hover. No sideways or backward movement near the ground, none with a skid still touching.',
    q: { q: 'What is the purpose of the short pause light on the skids?', a: ['To find the right cyclic and to feel whether a skid is stuck', 'To let the engine reach full power', 'To warm the gearbox oil', 'To save fuel'], c: 0, why: 'With little weight on the skids any roll or drift shows early, and lowering the collective ends it at once.' } },
  { t: 'Now you fly', s: 'Everything in six lines', labels: ['Slope', 'Upslope skid', 'Critical angle'], set: { kind: 'land', slope: 6, up: 1, gauge: false, rate: 1 },
    b: `<p>Take the controls. The collective and the cyclic <b>stay where you put them</b>. Lower the upslope skid first and stop if the cyclic reaches the end.</p><table class="res"><tr><td><b>1</b></td><td>Hover across the slope, upslope skid down</td></tr><tr><td><b>2</b></td><td>Cyclic into the slope, disc level</td></tr><tr><td><b>3</b></td><td>Collective down slowly to the second skid</td></tr><tr><td><b>4</b></td><td>Cyclic at the stop: back to the hover</td></tr><tr><td><b>5</b></td><td>Lift off slowly, feel both skids</td></tr><tr><td><b>6</b></td><td>It rolls: collective down</td></tr></table>`,
    acts: [['hand:land', 'Land on the slope'], ['hand:lift', 'Lift off'], ['hand:stuck', 'Is a skid stuck?'], ['tab:practice', 'Practice questions']],
    x: 'Keys: <b>W S</b> collective, <b>left and right arrow</b> cyclic, <b>X</b> centres the cyclic. On a phone use the two sliders. The tab <b>Fly</b> has slope, wind and helicopter to choose.',
    q: { q: 'Which action is right in both cases: too steep a slope, and a beginning rollover on a stuck skid?', a: ['None: too steep means back to the hover, a stuck skid means collective down', 'Collective up in both cases', 'Collective fully down in both cases', 'Full cyclic downhill in both cases'], c: 0, why: 'On the slope both skids are free, so you can climb away. A stuck skid does not let go, so the thrust must go.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'slope-rollover', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const ENDT = { ok: 'landed', abort: 'back to the hover', slid: 'slides downhill', hard: 'hard contact', rolled: 'rolled over', saved: 'back on both skids', free: 'skid came free', held: 'still held', tail: 'tail strike', toppled: 'toppled over', time: 'stopped' };
const endText = R => R.o.kind === 'lift' && R.end === 'ok' ? 'in the hover' : R.o.kind === 'lift' && R.end === 'slid' ? 'slides downhill' : ENDT[R.end] || '';
const lr = (v, a, b) => Math.abs(v) < 1.5 ? 'centred' : Math.round(Math.abs(v)) + '% ' + (laengs() ? (v > 0 ? 'forward' : 'aft') : v > 0 ? 'right' : 'left');
const needNow = () => cycNeed(zRefUp(), Math.max(0.01, S.slope)).cyc, zRefUp = () => Object.assign(zRef(), { up: S.up });
const MAXS = {}; const maxNow = () => { const k = JSON.stringify(zRefUp()); return MAXS[k] || (MAXS[k] = slopeMax(zRefUp())); };
function lesVal(k) {
  const h = S.h, R = FL, W = R.e.W;
  switch (k) {
    case 'T': return Math.round(h.T / W * 100) + '%'; case 'cyc': return lr(h.cyc * 100); case 'rol': return Math.abs(h.rol / DEG).toFixed(0) + '°'; case 'need': { const n = needNow() * 100; return n > 100 ? 'more than there is' : Math.round(n) + '% of the travel'; } case 'max': return Math.round(maxNow()) + '°';
    case 'pk': return Math.round(R.pk * 100) + '%'; case 'clear': return Math.max(0, abstV).toFixed(1) + ' m'; case 'krit': return Math.round(kritNow()) + '°'; case 'kritv': return Math.round(critAng(envNow(), pivI(), envNow().W)) + '°'; case 'stat': return Math.round(statCrit(envNow())(pivI())) + '°'; case 'table': return Math.round(Math.abs(h.sl) / DEG) + '°';
    case 'p0': return Math.round(S.p0) + '°/s'; case 'delay': return S.delay.toFixed(1) + ' s'; case 'ende': return endText(R); case 'rmax': return Math.min(90, Math.round(R.rmax)) + '°';
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); setKind(s.kind, s); S.rate = s.rate || 1; S.play = !s.halt; curFlight(); startAt(t0Of()); go(S.view); syncUi();
}
// Knöpfe: «view:…», «act:…», «slope:°», «sl:°,Seite», «heli:…», «wind:kt», «zo:cm», «wx:kt,cm», «trap:Art,Seite», «two:Falle», «delay:s», «st:°,°/s», «tj:%», «jump:Abschnitt», «hand:…», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(','), again = () => { curFlight(); startAt(t0Of()); S.play = !S.halt; syncUi(); };
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'hand') { handOn(v); return; } if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'tj') { S.tj = n; tjZeit(n); return; }
  if (S.hand) handOff(); if (k === 'jump') { S.from = [v, v === 'touch' ? -0.6 : -0.3]; again(); return; }
  if (k === 'act') S.act = v; else if (k === 'slope') { S.slope = n; if (S.act === 'force' && n < 9) S.act = 'ok'; } else if (k === 'sl') { S.slope = +L[0]; S.up = +L[1]; } else if (k === 'heli') { S.heli = v; S.mass = 0; } else if (k === 'wind') S.wind = n; else if (k === 'zo') S.zo = n / 100; else if (k === 'wx') { S.wind = +L[0]; S.zo = +L[1] / 100; }
  else if (k === 'trap') { S.trap = L[0]; S.side = +L[1]; } else if (k === 'two') { S.trap = v; S.act = v === 'none' ? 'clean' : 'low'; S.delay = 0.2; } else if (k === 'delay') S.delay = n; else if (k === 'st') { if (S.kind !== 'state') { S.kind = 'state'; S.trap = 'tie'; S.from = 0; if (!ACTN.state[S.act]) S.act = 'low'; } S.r0 = +L[0]; S.p0 = +L[1]; }
  again();
}
// Schub im Momentenbild wählen: der Ablauf springt an die Stelle mit diesem Schub und hält dort an
function tjZeit(p) { if (S.hand || S.kind !== 'roll') { syncUi(); return; } const R = curFlight(), W = R.e.W; let j = 0, b = 1e9; for (let i = 0; i < R.n; i++) { if (R.tOn !== null && R.T[i] > R.tOn + 0.8) break; const d = Math.abs(R.TR[i] / W * 100 - p); if (d < b) { b = d; j = i; } } S.play = false; S.t = R.T[j]; S.hold = 0; callT = 0; setEv(); heliUpdate(); syncUi(); }
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',');
  switch (k) {
    case 'view': return S.view === v; case 'act': return S.act === v; case 'slope': return S.slope === n; case 'sl': return S.slope === +L[0] && S.up === +L[1]; case 'heli': return S.heli === v; case 'wind': return S.wind === n; case 'zo': return Math.abs(S.zo * 100 - n) < 0.1; case 'wx': return S.wind === +L[0] && Math.abs(S.zo * 100 - L[1]) < 0.1;
    case 'trap': return S.trap === L[0] && S.side === +L[1]; case 'two': return S.trap === v; case 'delay': return S.delay === n; case 'st': return Math.abs(S.r0 - L[0]) < 0.1 && S.p0 === +L[1]; case 'tj': return S.tj === n; case 'jump': return Array.isArray(S.from) && S.from[0] === v; case 'hand': return S.hand === v;
  } return false;
}
