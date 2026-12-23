// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Lage, Technik, Ansicht und Zusatz im Bild ein.
// Inhalt nach EASA-Lernzielen 081 und 070, AUPRTA Rev. 3, AMC zu ORO.FC.220&230 und FAA AC 120-111 (Vorlagen für Nose high, Nose low).
const LESSONS = [
  { g: 'What an upset is' },
  { t: 'When is it an upset?', s: '25° up, 10° down, 45° bank', id: 'def',
    set: { pose: 'norm', view: 'behind', show: 'limits' }, labels: [],
    b: `<p>An <b>upset</b> is an undesired aircraft state: the aircraft leaves, without intention, the attitudes and speeds of normal line flying. The green arc shows the usual limit values.</p>
<ul><li><b>Pitch</b> more than <b>25° nose up</b> or <b>10° nose down</b>.</li><li><b>Bank</b> more than <b>45°</b>.</li><li>Or inside these limits, but at a <b>speed that does not fit</b> the conditions.</li></ul>
<p>The yellow pointer is the aircraft. Do not wait for the limit: act as soon as the flight path diverges.</p>`,
    acts: [['pose:norm', 'Normal turn, 25°'], ['pose:up', '26° nose up'], ['pose:down', '11° nose down'], ['pose:bank', '50° bank'], ['pose:slow', 'Wings level, too slow']],
    x: 'Upset: pitch above 25° nose up, pitch below 10° nose down, bank above 45°, or within these values at an inappropriate airspeed. Newer texts (AUPRTA Rev. 3) define it simply as an undesired airplane state.',
    q: { q: 'Which attitude counts as an upset in the classic definition?', a: ['Bank 50°, pitch 3° up', 'Bank 30°, pitch 15° up', 'Bank 25°, pitch 8° down', 'Bank 40°, pitch 20° up'], c: 0, why: 'The limits are 25° nose up, 10° nose down and 45° bank. Only the 50° bank is outside.' } },
  { t: 'How aircraft get there', s: 'Environment, systems, people',
    set: { scn: 'wake', view: 'behind' }, labels: [],
    b: `<p>A <b>wake vortex</b> from a heavy aircraft rolls the A321neo. The pilot rolls back to wings level with the sidestick, then recovers the height.</p>
<ul><li><b>Environment</b>: wake turbulence, windshear, mountain waves, thunderstorms, icing.</li><li><b>Systems</b>: autopilot or autothrust failure, wrong air data, flight control faults.</li><li><b>People</b>: distraction, spatial disorientation, poor monitoring, wrong inputs.</li></ul>
<p>Often two of them come together. Loss of control in flight remains one of the leading causes of fatal airline accidents.</p>`,
    acts: [['scn:wake', 'With recovery'], ['scn:wake,none', 'Hands off'], ['view:side', 'From the side'], ['view:path', 'Whole path']],
    x: 'Causes of upsets: environmentally induced, system-induced, pilot-induced, or a combination. Prevention comes first: avoid the hazard, monitor, and correct small deviations early.',
    q: { q: 'Which group does an upset after an unnoticed autothrust failure belong to?', a: ['System-induced, with poor monitoring', 'Environmentally induced', 'Structural', 'None, it is not an upset'], c: 0, why: 'The system starts it. It becomes an upset because nobody notices the falling speed.' } },
  { t: 'Stop it before it starts', s: 'Monitoring speed and thrust',
    set: { scn: 'decay', view: 'side' }, labels: ['Angle of attack'],
    b: `<p>Level flight, thrust stuck at idle. The speed trend arrow on the PFD points down. The pilot sees it, calls “Speed!” and adds thrust. There is <b>no upset</b>.</p>
<ul><li>If nobody looks, the autopilot or the pilot keeps pulling to hold the height. Angle of attack grows until the <b>stall warning</b>.</li><li>The pilot monitoring announces every deviation, and again if it does not stop.</li></ul>`,
    acts: [['scn:decay', 'Speed noticed'], ['scn:decay,none', 'Nobody looks'], ['cmp:decay', 'Compare both'], ['view:side', 'From the side']],
    x: 'UPRT = upset prevention and recovery training. Prevention has priority: awareness and early correction. The pilot monitoring calls out airspeed and attitude and any continued divergence.',
    q: { q: 'What is the most effective protection against loss of control in flight?', a: ['Monitoring and correcting early', 'Fast rudder inputs', 'Flying with maximum thrust', 'Disconnecting the autopilot in cruise'], c: 0, why: 'A small deviation that is corrected early never becomes an upset.' } },
  { t: 'Energy: height, speed, thrust', s: 'What you can trade',
    set: { scn: 'high', view: 'side', show: 'energy' }, labels: [],
    b: `<p>Below the PFD you see two stores of energy: <b>height</b> (blue) and <b>speed</b> (orange). The nose is high: speed turns into height. When the nose comes down, height turns back into speed.</p>
<ul><li>This trade is <b>quick</b>.</li><li><b>Thrust</b> adds total energy, but slowly, and little at high altitude.</li><li><b>Drag</b> takes energy away. Speed brakes help when there is too much.</li></ul>
<p>So first ask: is my energy high or low? Is it increasing or decreasing?</p>`,
    acts: [['scn:high', 'Nose high'], ['scn:dive', 'Steep dive'], ['scn:stall', 'Stall'], ['view:path', 'Whole path']],
    x: 'Energy forms: kinetic (speed), potential (height), chemical (fuel, through thrust). Height and speed can be exchanged. Aim: the right energy state, neither too low nor too high.',
    q: { q: 'An aircraft is low on speed but has plenty of height. What is the fastest way to gain speed?', a: ['Lower the nose and trade height for speed', 'Wait for the engines at idle', 'Extend the speed brakes', 'Pull and climb'], c: 0, why: 'Potential energy turns into kinetic energy at once. Engines need seconds, and at high altitude they have little extra thrust.' } },
  { t: 'Recognise and confirm', s: 'The first two seconds',
    set: { scn: 'low', view: 'seat' }, labels: [],
    b: `<p>From the captain's seat. The shock (<b>startle</b>) tempts you to grab the stick and pull. First <b>read the attitude</b>, then act.</p>
<ul><li>Which way is the horizon? Which way does the bank pointer lie? What does the speed do?</li><li><b>Confirm</b>: compare both PFDs with the standby instrument.</li><li>Say it: <b>“Nose high”</b> or <b>“Nose low”</b>. Either pilot can call.</li><li>Then: <b>autopilot off, autothrust off</b>. They may work against you.</li></ul>`,
    acts: [['scn:low', 'Nose low'], ['scn:inv', 'Almost inverted'], ['scn:high', 'Nose high'], ['slow:0.5', 'Slow motion'], ['view:behind', 'From behind']],
    x: 'Order of every recovery: recognise and confirm the situation, announce it, disconnect autopilot and autothrust, then pitch, roll, thrust. A large out-of-trim may appear when the autopilot disconnects.',
    q: { q: 'What comes directly after recognising and confirming the upset?', a: ['Disconnect autopilot and autothrust', 'Full rudder', 'Read the checklist', 'Extend the slats'], c: 0, why: 'Autopilot and autothrust can make unwanted changes during the recovery. Disconnect them, then fly by hand.' } },

  { g: 'Angle of attack and stall' },
  { t: 'A wing stalls by angle', s: 'Not by attitude, not by speed',
    set: { scn: 'lowstall', view: 'side' }, labels: ['Angle of attack', 'Flight path', 'Nose'],
    b: `<p>The nose points <b>below the horizon</b>, and still the wing is stalled. The flight path (pink) is far steeper than the nose (white). The fan between them is the <b>angle of attack</b>.</p>
<ul><li>A wing stalls above its <b>critical angle of attack</b>, at any attitude and any speed.</li><li>So a stall is always recovered in the same way: <b>reduce the angle of attack</b>.</li><li>Pushing feels wrong with the ground in the window. It is right.</li></ul>`,
    acts: [['scn:lowstall', 'Push first'], ['scn:lowstall,back', 'Stick back'], ['view:seat', "Captain's seat"], ['view:side', 'From the side']],
    x: 'Nose low and stalled: recover from the stall first, even if that means pushing with the nose already low. Only then roll and pull. The stall speed changes with mass and load factor, the critical angle of attack does not change with them.',
    q: { q: 'Pitch is 10° nose down, the stall warning sounds. What is the first action on the stick?', a: ['Push, to reduce the angle of attack', 'Pull, because the nose is low', 'Full aileron', 'Nothing, a stall is impossible nose low'], c: 0, why: 'The stall comes first. Only an attached airflow lets you roll and pull.' } },
  { t: 'Stall recovery', s: 'Nose down, wings level, thrust',
    set: { scn: 'stall', view: 'side' }, labels: ['Angle of attack', 'Flight path'],
    b: `<p>At the first sign of a stall, warning or buffet, always the same order:</p>
<ul><li>Autopilot and autothrust <b>off</b>.</li><li><b>Nose down</b> until the warning stops. Trim if needed.</li><li><b>Wings level</b>.</li><li><b>Thrust as needed</b>, speed brakes in.</li><li>When the speed is safe: gently back to the flight path.</li></ul>
<p>“Thrust only” leaves the wing stalled. Look at the height it costs.</p>`,
    acts: [['scn:stall', 'By the book'], ['scn:stall,thrust', 'Thrust only'], ['scn:stall,back', 'Stick back'], ['cmp:stall', 'Compare']],
    x: 'Old training aimed at minimum height loss with maximum thrust. Today: reducing the angle of attack has priority over height. TOGA at once can push the nose up when the engines hang under the wing.',
    q: { q: 'What has priority in a stall recovery?', a: ['Reducing the angle of attack', 'Keeping the altitude', 'Selecting TOGA first', 'Levelling the wings with rudder'], c: 0, why: 'Only a smaller angle of attack ends the stall. Height is the price for it.' } },
  { t: 'The second stall', s: 'Pulling up too early',
    set: { scn: 'stall', tech: 'early', view: 'side' }, labels: ['Angle of attack'],
    b: `<p>The warning stops, the pilot pulls at once. The speed is still low, the wing <b>stalls again</b>.</p>
<ul><li>More lift is needed to stop the descent. At n g the stall speed rises with <b>√n</b>: at 1.5 g by 22 %, at 2 g by 41 %.</li><li>Wait until the speed is well above the warning speed, slightly nose low.</li><li>Then pull smoothly. If the warning returns, release the stick.</li></ul>`,
    acts: [['scn:stall,early', 'Pulled too early'], ['scn:stall', 'Waited for speed'], ['cmp:stall', 'Compare'], ['view:path', 'Whole path']],
    x: 'Secondary stall: caused by a pull-up that is too early or too hard. Stall speed × √n. After a recovery the aim is slightly nose low until the airspeed increases sufficiently.',
    q: { q: 'The 1 g stall speed is 140 kt. What is it in a 2 g pull-out?', a: ['About 198 kt', '140 kt', '280 kt', '170 kt'], c: 0, why: '140 × √2 = 198 kt.' } },
  { t: 'Stall at cruise altitude', s: 'Little margin, little thrust',
    set: { scn: 'cruise', view: 'path' }, labels: [],
    b: `<p>The same recovery at <b>FL370</b>. It costs <b>thousands of feet</b>, and it must.</p>
<ul><li>At high Mach number the wing stalls at a <b>smaller angle of attack</b>. The usual pitch of low altitude would be too much.</li><li>The engines give only a fraction of their sea level thrust. They <b>cannot</b> pull you out.</li><li>Damping is weaker in thin air: small, smooth inputs.</li></ul>`,
    acts: [['scn:cruise', 'By the book'], ['scn:cruise,thrust', 'Thrust only'], ['cmp:cruise', 'Compare'], ['view:side', 'From the side']],
    x: 'High altitude: thrust-limited, small margin between low speed and high speed buffet, stall at a lower angle of attack. Accept the height loss. Tell ATC when able.',
    q: { q: 'Why must a stall recovery at high altitude trade height for speed?', a: ['The engines have little excess thrust there', 'The stall warning does not work', 'The rudder is locked', 'Air resistance is zero'], c: 0, why: 'Thrust falls with air density. The needed energy comes from height.' } },
  { t: 'Holding the stick back', s: 'Stalled down to the ground',
    set: { scn: 'cruise', tech: 'back', view: 'side' }, labels: ['Angle of attack', 'Flight path'],
    b: `<p>The stick stays back, thrust is at maximum. The nose does not look alarming, but the aircraft <b>sinks fast</b>. The angle of attack stays above the limit.</p>
<ul><li>Clues: high descent rate, normal pitch, buffet, stall warning, poor roll control.</li><li><b>Air France 447</b> (2009) stalled near FL380. Nose-up inputs went on, and it stayed stalled for about three and a half minutes until it hit the sea.</li><li>In an Airbus the <b>automatic trim</b> can follow the stick and move the stabiliser nose up. Then push longer, or trim by hand.</li></ul>`,
    acts: [['scn:cruise,back', 'Stick back'], ['scn:cruise', 'Push'], ['view:seat', "Captain's seat"], ['view:path', 'Whole path']],
    x: 'A stalled aircraft can have a normal looking pitch attitude. Stall warning plus high sink rate = push until the warning stops, and keep it there long enough.',
    q: { q: 'Pitch 8° up, full thrust, 10,000 ft/min down and buffet. What is happening?', a: ['The aircraft is stalled', 'A normal descent', 'An overspeed', 'A microburst only'], c: 0, why: 'Nose above the horizon and a steep path downwards mean a very large angle of attack.' } },

  { g: 'Nose high' },
  { t: 'Nose-high recovery', s: 'Push, thrust, roll, recover',
    set: { scn: 'high', view: 'side' }, labels: ['Angle of attack', 'Flight path'],
    b: `<p>Pitch 40° and the speed runs away. The steps:</p>
<ul><li>“Nose high”, autopilot and autothrust <b>off</b>.</li><li><b>Pitch</b>: push as much as needed for a nose-down rate, up to full forward.</li><li><b>Thrust</b>: adjust if required.</li><li><b>Roll</b>: only if the nose does not come down.</li><li><b>Recover</b>: once the speed increases, level off slightly nose low.</li></ul>`,
    acts: [['scn:high', 'By the book'], ['scn:high,late', 'Five seconds late'], ['scn:high,hold', 'Hold the nose up'], ['view:path', 'Whole path'], ['fly:high', 'Fly it yourself']],
    x: 'Nose high: recognise and confirm, AP and A/THR off, nose-down control for a nose-down pitch rate, thrust as required, roll (not above about 60°) if needed, recover to level flight when airspeed is increasing.',
    q: { q: 'Pitch 40° up, speed decreasing, wings level. What is the first control input?', a: ['Nose-down elevator', 'Aileron to 60° bank', 'Full rudder', 'Speed brakes'], c: 0, why: 'First push. Rolling is the second tool, when pitch control does not give a nose-down rate.' } },
  { t: 'Unload: less than 1 g', s: 'The wing needs less lift',
    set: { run: 'push', view: 'side' }, labels: ['Lift', 'Weight'],
    b: `<p>The pilot pushes. The blue lift arrow shrinks. At a lower load factor the wing needs <b>less angle of attack</b>, so it stays away from the stall even at very low speed.</p>
<ul><li>At 0.5 g the stall speed falls to 71 % (√0.5). At 0 g the wing cannot stall.</li><li>Loose objects float, passengers feel light. That is acceptable for some seconds.</li><li>Limit: stay above the negative limit load, <b>−1 g</b> clean.</li></ul>`,
    acts: [['run:push', 'Push to about 0 g'], ['scn:high', 'In the recovery'], ['slow:0.5', 'Slow motion'], ['view:seat', "Captain's seat"]],
    x: 'Unloading = pushing to a load factor below 1 g. It reduces angle of attack and induced drag, improves acceleration and roll control. Limit loads clean: +2.5 g and −1 g, with slats or flaps out +2 g and 0 g.',
    q: { q: 'What happens to the stall speed when the pilot unloads to 0.5 g?', a: ['It falls to about 71 %', 'It stays the same', 'It doubles', 'It rises by 41 %'], c: 0, why: 'VS changes with √n. √0.5 = 0.71.' } },
  { t: 'Thrust pushes the nose up', s: 'Engines under the wing',
    set: { scn: 'hightrim', view: 'side' }, labels: ['Angle of attack', 'Flight path'],
    b: `<p>Direct law, full thrust, and the stabiliser is <b>trimmed nose up</b>. The pilot pushes, but the elevator alone is not enough. Watch THS and thrust.</p>
<ul><li>Engines <b>below the centre of gravity</b> make a nose-up moment. The lower the speed, the more it counts.</li><li>So <b>reduce thrust</b> until the nose comes down, only as far as needed.</li><li><b>Trim nose down</b> when the elevator is not enough.</li></ul>`,
    acts: [['scn:hightrim', 'Reduce thrust and trim'], ['scn:hightrim,pushonly', 'Push only'], ['cmp:trim', 'Compare'], ['view:behind', 'From behind']],
    x: 'Underwing engines: more thrust = nose-up moment. In a nose-high upset reducing thrust can help to lower the nose. This is why the template says “adjust thrust”, not “TOGA”.',
    q: { q: 'Nose-high upset, full forward stick, the nose does not come down. The engines hang under the wing. What helps?', a: ['Reduce thrust as needed', 'Select TOGA', 'Trim nose up', 'Extend the flaps'], c: 0, why: 'Less thrust means less nose-up moment. Nose-down trim helps as well.' } },
  { t: 'Bank to lower the nose', s: 'Tilt the lift, up to 60°',
    set: { scn: 'high', tech: 'bank', view: 'behind' }, labels: ['Lift', 'Weight'],
    b: `<p>If pushing does not work, <b>roll</b>. The lift tilts to the side, its vertical part gets smaller and the nose falls through the horizon.</p>
<ul><li>At 60° bank only <b>half</b> of the lift points up (cos 60° = 0.5).</li><li>Not more than about <b>60°</b>. Keep the load low, do not pull.</li><li>If already banked, use that bank. Do not hurry to level the wings.</li><li>Roll level when the nose approaches the horizon.</li></ul>`,
    acts: [['scn:high,bank', 'Push and bank'], ['scn:high', 'Push only'], ['view:side', 'From the side'], ['view:path', 'Whole path']],
    x: 'Nose high: a bank of up to about 60° may be used to get a nose-down pitch rate when normal pitch control is not effective. The bank turns the lift vector away from the vertical.',
    q: { q: 'What is the normal maximum bank for lowering the nose in a nose-high recovery?', a: ['About 60°', '15°', '33°', '90°'], c: 0, why: 'Templates give about 60°. More bank would turn the nose-high upset into a nose-low one.' } },

  { g: 'Nose low' },
  { t: 'Nose-low recovery', s: 'Roll, thrust, recover',
    set: { scn: 'low', view: 'behind' }, labels: [],
    b: `<p>Nose 20° low, bank 75°, speed rising. The steps:</p>
<ul><li>“Nose low”, autopilot and autothrust <b>off</b>.</li><li>Stalled? Then recover from the <b>stall first</b>.</li><li><b>Roll</b> in the shortest direction to wings level.</li><li><b>Thrust and drag</b>: as the speed needs.</li><li><b>Recover</b> to level flight, smoothly.</li></ul>`,
    acts: [['scn:low', 'By the book'], ['scn:low,late', 'Five seconds late'], ['view:path', 'Whole path'], ['view:seat', "Captain's seat"], ['fly:low', 'Fly it yourself']],
    x: 'Nose low: recognise and confirm, AP and A/THR off, recover from stall if required, roll in the shortest direction to wings level, thrust and drag as required, recover to level flight.',
    q: { q: 'Nose 20° low, bank 75° right, 290 kt, no stall. What comes first after disconnecting?', a: ['Roll left to wings level', 'Pull hard', 'Roll right', 'Select TOGA'], c: 0, why: 'Shortest way to wings level first. Then the lift points up and the pull works.' } },
  { t: 'Roll first, then pull', s: 'The spiral dive trap',
    set: { cmp: 'low', view: 'path' }, labels: [],
    b: `<p>Three A321neo start in the same spiral dive. Green rolls first. Orange <b>pulls while still banked</b>. Pink reacts late.</p>
<ul><li>At 75° bank only a quarter of the lift points up (cos 75° = 0.26). Pulling mostly <b>tightens the turn</b>.</li><li>The load rises, the nose stays low, the speed keeps growing.</li><li>Wings level, the same pull lifts the nose at once.</li></ul>`,
    acts: [['cmp:low', 'Compare again'], ['scn:low,pull', 'Pull first'], ['scn:low', 'Roll first'], ['view:behind', 'From behind']],
    x: 'Spiral dive: bank, nose low, speed increasing. Level the wings before raising the nose. Do not increase positive g or use nose-up trim until near wings level.',
    q: { q: 'Why should the wings be nearly level before pulling out of a nose-low upset?', a: ['Only then the lift acts upwards', 'Because the elevator is locked in a bank', 'To stop the engines from surging', 'Because the stall speed is zero'], c: 0, why: 'With bank the lift points sideways. Pulling raises load and turn rate, but hardly the nose.' } },
  { t: 'The shortest way', s: 'Bank beyond 90°',
    set: { scn: 'inv', view: 'behind' }, labels: [],
    b: `<p>Bank 140° to the right, sky below. The shortest way to wings level is to the <b>left</b>: against the bank.</p>
<ul><li>On the PFD: roll towards the side where the <b>sky pointer</b> of the bank scale lies.</li><li>The long way goes through inverted flight. The nose falls further and the speed rises.</li><li>While inverted, <b>do not pull</b>. The lift would point to the ground.</li></ul>`,
    acts: [['scn:inv', 'Short way'], ['scn:inv,long', 'Long way'], ['view:seat', "Captain's seat"], ['cmp:inv', 'Compare']],
    x: 'Roll in the shortest direction to wings level, also when inverted. With bank beyond 90° a pull points the lift downwards and steepens the dive.',
    q: { q: 'The aircraft is banked 120° to the left. Which way do you roll?', a: ['To the right', 'To the left', 'Either way, it is equal', 'First pull, then left'], c: 0, why: 'Rolling right is 120° to wings level. Rolling left would be 240° through inverted flight.' } },
  { t: 'Unload while rolling', s: 'Ailerons and rolling loads',
    set: { cmp: 'inv', view: 'behind' }, labels: [],
    b: `<p>Green rolls with little load. Orange <b>pulls while rolling</b>. Look at “Rolling g” in the table.</p>
<ul><li>Near the stall the ailerons work badly. Forward stick lowers the angle of attack, and the aircraft <b>rolls better</b>.</li><li>Rolling and pulling together loads one wing more than the other. The structure is certified for only <b>two thirds</b> of the limit load while rolling: 2.5 g × ⅔ = <b>1.67 g</b>.</li><li>Orange may save some height here. It pays with an overload.</li></ul>`,
    acts: [['cmp:inv', 'Compare again'], ['scn:inv', 'Unloaded'], ['scn:inv,nounload', 'Pulling'], ['view:path', 'Whole paths']],
    x: 'Reducing the load factor makes the roll more effective, especially at high angle of attack. Rolling pull-out: CS-25 asks for two thirds of the positive manoeuvring load factor.',
    q: { q: 'How can the pilot improve roll control at a high angle of attack?', a: ['Push forward to unload', 'Pull back', 'Apply full rudder', 'Extend speed brakes'], c: 0, why: 'A smaller angle of attack keeps the airflow attached over the ailerons.' } },
  { t: 'Too fast: idle and drag', s: 'VMO, MMO and the pull-out',
    set: { scn: 'dive', view: 'side' }, labels: ['Flight path'],
    b: `<p>24° nose low, wings level, the red strip of VMO comes closer. <b>Thrust idle, speed brakes out</b>, raise the nose smoothly.</p>
<ul><li>Energy is too high. With the thrust left on, the speed passes the limit.</li><li>Pull with a steady load, not above <b>2.5 g</b>. A bit of overspeed is better than a broken wing.</li><li>At high Mach watch for <b>buffet</b> and do not pull into it. Speed brakes in again when the speed is under control.</li></ul>`,
    acts: [['scn:dive', 'Idle and speed brakes'], ['scn:dive,noslow', 'Thrust stays on'], ['cmp:dive', 'Compare'], ['view:path', 'Whole path']],
    x: 'High speed in a nose-low upset: reduce thrust, extend speed brakes if needed. The limit load factor clean is +2.5 g. Beyond 1.5 × limit load (3.75 g) the structure may fail.',
    q: { q: 'Nose low, wings level, speed near VMO and rising. What do you do with thrust and drag?', a: ['Thrust idle, speed brakes as needed', 'TOGA, speed brakes in', 'Thrust unchanged, flaps out', 'TOGA, gear down'], c: 0, why: 'Energy is too high. Reduce thrust and add drag, then raise the nose. Flaps would be overstressed at this speed.' } },

  { g: 'Traps and protections' },
  { t: 'Hands off the rudder', s: 'Pedal reversals break fins',
    set: { run: 'rud2', view: 'behind', show: 'fin' }, labels: ['Fin load'],
    b: `<p>Full pedal right, left, right at 250 kt. Each reversal hits the fin while the aircraft is still <b>sideslipping</b>. Sideslip and rudder add up, and the load passes the ultimate load.</p>
<ul><li>For roll use the <b>ailerons</b>. The rudder is only for coordination or a real yaw problem.</li><li>Below V<sub>A</sub> <b>one</b> full input is covered. A <b>reversal</b> is not.</li><li><b>American 587</b> (2001), an A300-600, lost its fin after alternating full pedal inputs in wake turbulence.</li></ul>`,
    acts: [['run:rud1', 'One input'], ['run:rud2', 'Reversals'], ['run:ail', 'Sidestick only'], ['view:behind', 'From behind']],
    x: 'Rudder is never an appropriate first response to wake vortex, windshear or bank in an upset, including a stall. VA does not protect against full pedal reversals or against inputs in more than one axis.',
    q: { q: 'Does flying below VA allow full alternating rudder inputs?', a: ['No, reversals can exceed the ultimate load', 'Yes, at any time', 'Yes, but only in cloud', 'Yes, if the flaps are up'], c: 0, why: 'VA covers a single full deflection of one control, not reversals.' } },
  { t: 'What the Airbus does for you', s: 'Normal and alternate law',
    set: { run: 'normal', view: 'behind' }, labels: [],
    b: `<p>Normal law with full right stick: the A321neo stops at <b>67° bank</b>. Pitch, angle of attack, speed and load are limited too.</p>
<ul><li>So most upsets in this model start in <b>alternate or direct law</b>, after a failure, or with a hit from outside.</li><li>Beyond extreme attitudes the <b>abnormal attitude law</b> takes over. It gives full authority for the recovery.</li><li>Recovery technique is the same in every law: push, roll, thrust, recover.</li></ul>`,
    acts: [['run:normal', 'Normal law'], ['scn:inv', 'After the wake hit'], ['view:side', 'From the side'], ['slow:0.5', 'Slow motion']],
    x: 'Normal law: bank 67°, pitch 30° up and 15° down, 2.5/−1 g clean, high angle of attack and high speed protection. In alternate law the pitch, bank and angle of attack protections are lost, the load factor limit stays.',
    q: { q: 'Which protection of the A320 family remains in alternate law?', a: ['Load factor limitation', 'Bank angle protection', 'Pitch attitude protection', 'Alpha max'], c: 0, why: 'Alternate law keeps the load factor limitation. The other protections are lost.' } },
  { t: 'Your turn', s: 'Call it, disconnect, recover',
    set: { hand: 'low', view: 'behind' }, labels: [],
    b: `<p>First <b>name the situation</b> with the buttons in the picture. Then the clock runs: autothrust off, sidestick and thrust lever are yours.</p>
<ul><li>Drag the stick, or use the arrow keys. Down pulls, up pushes.</li><li>The message at the top left tells you the next step.</li><li>At the end you see what worked and how much height it took.</li></ul>`,
    acts: [['hand:low', 'Nose low, banked'], ['hand:high', 'Nose high'], ['hand:stall', 'Stall'], ['tab:fly', 'All situations']],
    x: 'Memory aid: confirm, disconnect, push or unload, roll, thrust, stabilise. The pilot monitoring calls out speed, attitude and every further divergence.',
    q: { q: 'What is the last step of every upset recovery?', a: ['Recover to level flight with suitable pitch, thrust and drag', 'Reconnect the autopilot at once', 'Climb back with TOGA', 'Apply opposite rudder'], c: 0, why: 'First a stable state at a safe speed. Then analyse the cause and decide about automation.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'upset-recovery', open: setupLesson, act, isActive: lesActive }); }
function setupLesson(k) {
  const s = lessonItems[k].set; S.slow = 1; S.show = s.show || ''; PR.on = false;
  if (s.view) S.view = s.view; if (s.pose) pose(s.pose); else if (s.run) runScr(s.run); else if (s.cmp) compare(s.cmp); else if (s.hand) hand(s.hand); else demo(s.scn, s.tech); viewsFor(s.view);
}
// Knöpfe: «scn:lage,technik», «cmp:…», «pose:…», «run:…», «hand:…» (hier selbst fliegen), «fly:…» (im Reiter Fly), «view:…», «slow:0.5», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), keep = LES && LES.current >= 0 ? lessonItems[LES.current].set.show || '' : '';
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); return; } if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; syncUi(); return; }
  if (k === 'fly') { Rahmen.show('fly', true); hand(v); viewsFor(S.view === 'path' ? 'behind' : ''); return; }
  if (k === 'pose') { S.show = 'limits'; pose(v); viewsFor(v === 'up' || v === 'down' || v === 'slow' ? 'side' : 'behind'); return; }
  S.show = k === 'run' && v !== 'push' && v !== 'normal' ? 'fin' : keep; if (k === 'scn') { const [a, b] = v.split(','); demo(a, b); } else if (k === 'cmp') compare(v); else if (k === 'run') runScr(v); else if (k === 'hand') hand(v); viewsFor(k === 'hand' && S.view === 'path' ? 'behind' : '');
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'pose') return S.who === 'pose' && S.pose === v; if (k === 'run') return S.who === 'run' && S.run === v && S.mode === 'fly'; if (k === 'cmp') return S.mode === 'cmp' && S.cmp === v;
  if (k === 'hand') return S.mode === 'fly' && S.who === 'user' && S.scn === v; if (k === 'scn') { const [a, b] = v.split(','); return S.mode === 'fly' && S.who === 'demo' && S.scn === a && S.tech === (b || 'ok'); } return false;
}
