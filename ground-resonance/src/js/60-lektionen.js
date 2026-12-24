// Lektionen: jede setzt Hubschrauber, Zustand der Dämpfer, Ablauf und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const VAL = k => `<b><span data-v="${k}"></span></b>`;
const L_CG = 'Rotor centre of gravity', L_KR = 'Shaking force', L_LA = 'Load on the leg';
const LESSONS = [
  { g: 'What happens' },
  { t: 'Shaken apart in seconds', s: 'Same landing, two helicopters', labels: ['Gear damper'], set: { kind: 'land', fault: 'gear', view: 'heli', rate: 0.5 },
    b: `<p>A Schweizer 300C touches down gently, one skid first. Its landing gear dampers are <b>bad</b> (red). The rocking does not stop, it <b>grows</b>. A few seconds later the helicopter breaks up. This is <b>ground resonance</b>.</p><ul><li>Then make the same landing with good dampers.</li><li>The speed button shows how fast it really is.</li></ul>`,
    acts: [['fault:gear', 'Bad dampers'], ['fault:ok', 'Good dampers'], ['view:heli', 'Whole'], ['view:front', 'Front']],
    x: 'Ground resonance is a <b>self-excited</b> vibration of a helicopter with lead-lag hinges <b>while it touches the ground</b>. It can destroy the helicopter within seconds.',
    q: { q: 'When can ground resonance occur?', a: ['While the helicopter touches the ground with the rotor turning', 'In fast forward flight', 'In a vertical descent with power', 'Only when the engine has failed'], c: 0, why: 'It needs the ground: the landing gear is the spring on which the fuselage rocks.' } },
  { t: 'Blades that lead and lag', s: 'The hinge that makes it possible', labels: ['Lead-lag hinge', 'Lag damper'], set: { kind: 'stand', fault: 'gear', view: 'head', rate: 0.1, mark: false },
    b: `<p>Each blade of this rotor has a <b>vertical hinge</b>. The blade can run a little ahead (lead) or hang behind (lag). Centrifugal force pulls it straight again, a <b>damper</b> brakes the swing.</p><ul><li>Largest swing now: ${VAL('z')}.</li><li>Look at the head, then ride with the rotor.</li></ul>${CV('lag', 'Lead and lag angle of each blade over time')}`,
    acts: [['view:head', 'Rotor head'], ['view:rotor', 'Ride with it'], ['fault:gear', 'Bad gear'], ['fault:ok', 'All good']],
    x: 'Lead-lag is a movement <b>in the plane of rotation</b>. The air hardly damps it, so the rotor needs its own <b>lead-lag dampers</b>.',
    q: { q: 'Which freedom of movement of the blades is needed for ground resonance?', a: ['Lead-lag', 'Flapping', 'Feathering', 'Coning'], c: 0, why: 'Only movement in the plane of rotation shifts the blades closer together or further apart.' } },
  { t: 'No longer 120° apart', s: 'The spacing goes wrong', labels: ['Nose', 'Where the blade should be', 'Gap'], set: { kind: 'stand', fault: 'gear', view: 'rotor', rate: 0.05, gaps: true, from: 2 },
    b: `<p>Here you ride with the rotor, so the blades almost stand still and the nose runs round. The dashed lines show where the blades belong: <b>120° apart</b>. After a shock they swing, and the gaps differ: ${VAL('gap')}.</p><ul><li>Green: within 2°. Orange: up to 5°. Red: more.</li></ul>${CV('lag', 'Lead and lag angle of each blade over time')}`,
    acts: [['view:rotor', 'Ride with it'], ['view:top', 'From above'], ['fault:gear', 'Bad gear'], ['fault:ok', 'All good']],
    x: 'Three blades: 120° apart. Four blades: 90°. The classic trigger is a shock that moves the blades <b>out of this even spacing</b>.',
    q: { q: 'What does a shock through the landing gear do to a three-blade articulated rotor?', a: ['It moves the blades out of their 120° spacing', 'It changes the pitch of all blades', 'It stops the lead-lag dampers', 'It bends the mast'], c: 0, why: 'The hub is pushed sideways, the heavy blades lag behind that push, each by a different amount.' } },
  { t: 'The rotor is out of balance', s: 'Its centre of gravity leaves the mast', labels: [L_CG, L_KR], set: { kind: 'stand', fault: 'gear', view: 'top', rate: 0.05, cg: true, force: true, from: 2 },
    b: `<p>With even spacing the blades balance each other. With uneven spacing the <b>centre of gravity of the rotor</b> moves away from the mast. It circles, and the hub is pulled round with it.</p><ul><li>Offset now: ${VAL('cg')}.</li><li>Shaking force: ${VAL('force')} of the helicopter's weight.</li></ul>${CV('trace', 'Path of the rotor centre of gravity seen from above')}`,
    acts: [['view:top', 'From above'], ['view:heli', 'Whole'], ['fault:gear', 'Bad gear'], ['fault:ok', 'All good']],
    x: 'Key sentence: the blades are <b>no longer evenly spaced</b>, so the <b>centre of gravity of the rotor is off the axis</b> and an unbalanced force rotates with the hub.',
    q: { q: 'Uneven blade spacing means that', a: ['the centre of gravity of the rotor is no longer on the axis of rotation', 'the total rotor thrust becomes zero', 'the rotor speeds up', 'the centrifugal force of each blade disappears'], c: 0, why: 'The centrifugal forces no longer cancel each other. What is left over pulls the hub round.' } },
  { t: 'The fuselage starts to rock', s: 'From leg to leg', labels: [L_LA, L_KR, 'Gear damper'], set: { kind: 'stand', fault: 'gear', view: 'front', rate: 0.1, loads: true, force: true, from: 2.5 },
    b: `<p>The rotating force pulls the top of the mast to the side. The fuselage <b>rocks on its landing gear</b>: the load jumps from one leg to the other, sometimes a leg carries nothing.</p><ul><li>Rocking now: ${VAL('rock')}.</li></ul>${CV('rock', 'Rocking of the fuselage over time')}`,
    acts: [['view:front', 'Front'], ['view:gear', 'Landing gear'], ['view:heli', 'Whole'], ['fault:ok', 'All good'], ['fault:gear', 'Bad gear']],
    x: 'The landing gear acts as a <b>spring</b>. With its dampers in order, each swing gets smaller. That is what it must do.',
    q: { q: 'On what does the fuselage swing during ground resonance?', a: ['On the springs of its landing gear', 'On the tail rotor thrust', 'On the blade tips', 'On the swashplate'], c: 0, why: 'Oleo struts, elastic skids or tyres are springs. The body rocks on them.' } },
  { t: 'The vicious circle', s: 'Each one drives the other', labels: [L_CG, L_KR], set: { kind: 'stand', fault: 'gear', view: 'heli', rate: 0.1, cg: true, force: true, gaps: true, from: 1.6 },
    b: `<ol class="kreis"><li>The blades are unevenly spaced.</li><li>The hub is pulled round.</li><li>The fuselage rocks.</li><li>The rocking hub <b>throws the blades further</b> out of place.</li></ol><p>Then it starts again, stronger. Every turn feeds the next one. Shaking force now: ${VAL('force')} of the weight.</p>${CV('rock', 'Rocking of the fuselage over time')}`,
    acts: [['jump:1.6', 'Start'], ['jump:3.5', 'Growing'], ['jump:end-0.6', 'Just before'], ['jump:end+0', 'Break-up']],
    x: 'No outside force keeps it going. The movement <b>excites itself</b>, which is why waiting does not help.',
    q: { q: 'Why does the vibration keep growing?', a: ['Blade swing and fuselage rocking amplify each other', 'The engine governor adds more and more fuel', 'The ground becomes softer', 'The tail rotor stalls'], c: 0, why: 'The rocking hub moves the blades further, the blades pull the hub harder.' } },
  { g: 'Why it is a resonance' },
  { t: 'Rocking has its own rhythm', s: 'Rotor stopped, one push', labels: ['Gear damper'], set: { kind: 'free', fault: 'gear', soft: true, view: 'front', rate: 0.25, mark: false },
    b: `<p>The rotor stands still and somebody pushes hard at the mast. The helicopter rocks with its <b>natural frequency</b>, here ${VAL('freq')}. Mass and spring of the landing gear decide it, not the strength of the push.</p><ul><li>Good dampers stop it after one or two swings.</li><li>A strut that <b>cannot move</b> is a hard spring: small and fast.</li></ul>${CV('rock', 'Free rocking after one push')}`,
    acts: [['spring:good', 'Good damper'], ['spring:weak', 'No damping'], ['spring:hard', 'Strut stuck']],
    x: 'Natural frequency: <b>hard spring or small mass, fast</b>; soft spring or large mass, slow. The rotor thrust also unloads the gear and changes it.',
    q: { q: 'An oleo strut is overfilled and hardly compresses. What happens to the rocking frequency?', a: ['It rises', 'It falls', 'It becomes zero', 'It stays the same'], c: 0, why: 'A harder spring gives a higher natural frequency. It can move right into the range of the rotor.' } },
  { t: 'The slow whirl', s: 'Slower than the rotor', labels: [L_CG], set: { kind: 'stand', fault: 'gear', view: 'top', rate: 0.05, cg: true, from: 3 },
    b: `<p>Follow the pink dot, not the blades. The rotor turns at ${VAL('rot')}. The centre of gravity circles more slowly, at about ${VAL('whirl')}, because the swinging blades move backwards against the rotation.</p><ul><li>Riding with the rotor you see why: the swing runs from blade to blade.</li></ul>${CV('trace', 'Path of the rotor centre of gravity seen from above')}`,
    acts: [['view:top', 'From above'], ['view:rotor', 'Ride with it'], ['jump:2', 'Early'], ['jump:4.5', 'Late']],
    x: 'Slow whirl = <b>rotor frequency minus lead-lag frequency</b> of the blades. Example: 7.9 Hz − 2.4 Hz = 5.5 Hz. This slow one is the dangerous one.',
    q: { q: 'A rotor turns at 6.0 Hz, the blades lead and lag at 1.5 Hz. How fast does the unbalance circle in the dangerous case?', a: ['4.5 Hz', '6.0 Hz', '7.5 Hz', '1.5 Hz'], c: 0, why: 'Rotor frequency minus lead-lag frequency: 6.0 − 1.5 = 4.5 Hz.' } },
  { t: 'When the rhythms meet', s: 'Two lines cross', labels: [L_CG, L_KR], set: { kind: 'stand', fault: 'gear', view: 'heli', rate: 0.25, cg: true, force: true },
    b: `<p>The blue line is the slow whirl. It rises with rotor speed. The green lines are the rocking frequencies. Where they <b>come close</b>, rotor and fuselage swing in step and it builds up.</p>${CV('freq', 'Frequencies over rotor speed')}<ul><li>Tap the diagram to set the rotor speed.</li></ul>`,
    acts: [['nr:60', '60%'], ['nr:80', '80%'], ['nr:90', '90%'], ['nr:100', '100%']],
    x: '<b>Resonance</b>: the exciting frequency matches the natural frequency. Here the slow whirl of the blades meets the rocking of the fuselage on its gear.',
    q: { q: 'Ground resonance builds up when', a: ['the slow whirl of the blades is close to the rocking frequency of the fuselage', 'the rotor turns exactly twice as fast as the tail rotor', 'the fuselage stands perfectly still', 'the engine frequency is close to zero'], c: 0, why: 'Two movements with nearly the same frequency can hand energy to each other in every cycle.' } },
  { t: 'Grows or dies out?', s: 'A range of rotor speed', labels: ['Gear damper'], set: { kind: 'stand', fault: 'both', view: 'front', rate: 0.25 },
    b: `<p>Above zero the rocking grows, below zero it dies out. With good dampers (dashed) it dies out at <b>every</b> rotor speed. With bad ones there is a range where it grows. For small movements here: ${VAL('band')}.</p>${CV('grow', 'Growth over rotor speed')}<ul><li>Tap a rotor speed and watch. Lower rotor speed also means less force.</li></ul>`,
    acts: [['nr:30', '30%'], ['nr:60', '60%'], ['nr:90', '90%'], ['nr:100', '100%'], ['fault:ok', 'All good'], ['fault:both', 'All bad']],
    x: 'Ground resonance can appear during <b>run-up, shutdown and at normal rotor speed</b>. Changing the rotor speed leaves the range, but only if there is time.',
    q: { q: 'What do good dampers change in this diagram?', a: ['Growth is below zero at every rotor speed', 'The range only moves to a higher rotor speed', 'The rotor turns more slowly', 'The rocking frequency becomes zero'], c: 0, why: 'Enough damping takes out more energy than each cycle brings in, whatever the rotor speed.' } },
  { t: 'It doubles and doubles', s: 'Why there is no time', labels: [L_KR], set: { kind: 'stand', fault: 'gear', view: 'front', rate: 0.25, force: true },
    b: `<p>At first you hardly notice it. But the movement grows by the same <b>factor</b> in every second. Here it doubles about every ${VAL('double')} while it is small.</p>${CV('rock', 'Rocking over time')}<ul><li>From “was that something?” to break-up: ${VAL('time')}.</li></ul>`,
    acts: [['fault:gear', 'Bad gear'], ['fault:both', 'All bad'], ['rate:1', 'Real speed'], ['rate:0.25', '1:4']],
    x: 'You do <b>not</b> have time to find the cause. The reaction must be ready before you touch down.',
    q: { q: 'A vibration of 1 cm doubles every 0.5 s. How large would it be after 2 s?', a: ['16 cm', '4 cm', '8 cm', '2 cm'], c: 0, why: 'Four doublings: 1, 2, 4, 8, 16 cm.' } },
  { t: 'Where the energy comes from', s: 'A flywheel over your head', labels: [L_KR], set: { kind: 'land', fault: 'gear', view: 'heli', rate: 0.25, force: true, from: 3 },
    b: `<p>No wind and no bump pushes this helicopter. The energy comes from the <b>turning rotor</b>. At 100% it stores ${VAL('energy')}. That is enough to lift the whole helicopter ${VAL('lift')} high.</p><ul><li>The engine keeps topping it up.</li><li>That is why a shutdown helps: less rotor speed, less energy, smaller force.</li></ul>${CV('rock', 'Rocking over time')}`,
    acts: [['act:none', 'Rotor keeps turning'], ['act:down', 'Rotor slowed down'], ['heli:h300', '300C'], ['heli:uh60', 'UH-60']],
    x: 'Rotational energy grows with the <b>square</b> of rotor speed. At 70% rpm half of it is gone.',
    q: { q: 'Where does ground resonance take its energy from?', a: ['From the rotation of the main rotor', 'From the wind', 'From the tail rotor', 'From the springs of the landing gear'], c: 0, why: 'Springs only store and return energy. The rotor supplies it in every turn.' } },
  { g: 'Dampers' },
  { t: 'The dampers on the blades', s: 'They brake lead and lag', labels: ['Lag damper', 'Lead-lag hinge', 'Gap'], set: { kind: 'land', fault: 'both', view: 'head', rate: 0.1, from: 2 },
    b: `<p>With good lead-lag dampers a displaced blade swings back and stops. With bad ones (red) it keeps swinging, and the smallest rocking of the hub keeps it alive.</p><ul><li>Bad blade dampers <b>and</b> bad gear: broken after ${VAL('end')}.</li><li>Bad blade dampers alone: the good gear just holds it here. Do not count on it.</li></ul>${CV('lag', 'Lead and lag of each blade')}`,
    acts: [['fault:both', 'Both bad'], ['fault:lag', 'Blade dampers bad'], ['fault:ok', 'All good'], ['view:rotor', 'Ride with it']],
    x: 'Lead-lag dampers may be hydraulic, friction or elastomeric. Too weak, too different from each other, leaking or worn: <b>not airworthy</b>.',
    q: { q: 'What is the main task of the lead-lag dampers?', a: ['To stop the blades swinging in the plane of rotation', 'To limit coning', 'To soften the landing', 'To keep the rotor speed constant'], c: 0, why: 'In the plane of rotation the air gives almost no damping. The dampers must do it.' } },
  { t: 'The dampers on the ground', s: 'Oleos, skids and tyres', labels: ['Gear damper', 'Skid', L_LA], set: { kind: 'land', fault: 'gear', view: 'gear', rate: 0.1, loads: true, from: 0.7 },
    b: `<p>The four struts of the 300C are spring and damper in one. When the helicopter rocks they must <b>move</b> and turn movement into heat.</p><ul><li>Red: overfilled struts that cannot move. They damp nothing, and the hard spring raises the rocking frequency.</li><li>Two of the accidents behind this model had exactly this fault.</li></ul>${CV('load', 'Load on each leg over time')}`,
    acts: [['fault:gear', 'Overfilled'], ['fault:ok', 'Good struts'], ['view:gear', 'Landing gear'], ['view:front', 'Front']],
    x: 'Skid gear is <b>less prone</b> than wheels, but not immune. Wrong oleo pressure and wrong tyre pressure are classic causes.',
    q: { q: 'Which fault on the landing gear favours ground resonance?', a: ['Wrong pressure in an oleo strut', 'A scratched skid tube', 'A missing ground handling wheel', 'A dirty tyre'], c: 0, why: 'The strut no longer works as a damper and its stiffness changes.' } },
  { t: 'Both pairs must work', s: 'A map of the dampers', labels: ['Gear damper'], set: { kind: 'land', fault: 'gear', view: 'front', rate: 0.25 },
    b: `<p>Left to right: landing gear dampers. Bottom to top: lead-lag dampers. <b>Red</b>: rocking builds up at this rotor speed. <b>Green</b>: it dies out.</p>${CV('map', 'Map of both dampers')}<ul><li>Tap the map to choose the state of the dampers.</li><li>One cannot fully replace the other.</li></ul>`,
    acts: [['damp:100,100', 'Both good'], ['damp:100,30', 'Gear weak'], ['damp:15,60', 'Blades weak'], ['damp:15,15', 'Both weak']],
    x: 'Theory (Coleman and Feingold, 1940s): stability needs enough damping <b>on the blades and on the landing gear</b>, roughly the product of the two counts.',
    q: { q: 'The landing gear dampers are fully worn. Can perfect lead-lag dampers make up for it?', a: ['No, damping is needed on both', 'Yes, always', 'Yes, on skids', 'Only at 100% rotor speed'], c: 0, why: 'Without damping on one side that side keeps swinging and the other cannot take out enough energy.' } },
  { t: 'One bad blade damper', s: 'Two good ones are not enough', labels: ['Lag damper', 'Gap'], set: { kind: 'land', fault: 'one', view: 'rotor', rate: 0.05, gaps: true, from: 1.6 },
    b: `<p>Only <b>one</b> blade damper has failed here, together with the bad gear. This blade swings more than the others and the spacing is wrong at once. Gaps: ${VAL('gap')}.</p><ul><li>Break-up after ${VAL('end')}. With three good blade dampers it takes longer.</li></ul>${CV('lag', 'Lead and lag of each blade')}`,
    acts: [['fault:one', 'One failed'], ['fault:gear', 'Blade dampers good'], ['view:rotor', 'Ride with it'], ['view:head', 'Rotor head']],
    x: 'Dampers are checked and set as a <b>matched set</b>. Unequal dampers also show up earlier as a vibration once per revolution.',
    q: { q: 'Why must lead-lag dampers be matched to each other?', a: ['Otherwise the blades swing by different amounts and the rotor goes out of balance', 'Otherwise the tail rotor turns faster', 'Because each blade has a different length', 'To keep the skids level'], c: 0, why: 'Different damping gives different blade positions, and so an unbalance.' } },
  { t: 'Before the engine starts', s: 'What you can see and feel', labels: ['Gear damper', 'Skid', 'Lead-lag hinge', 'Lag damper'], set: { kind: 'still', fault: 'ok', view: 'gear', rate: 0.25 },
    b: `<p>This accident is best prevented on the walk-round.</p><ul><li><b>Struts</b>: same height, no leaks, chrome clean, within limits.</li><li><b>Tyres</b> (if fitted): correct pressure, all the same.</li><li><b>Blade dampers</b>: no leak, no cracks, equal resistance when each blade is moved by hand.</li><li><b>Ground</b>: firm and level, nothing that holds one skid.</li></ul>`,
    acts: [['view:gear', 'Landing gear'], ['view:head', 'Rotor head'], ['view:heli', 'Whole']],
    x: 'Exam favourites as causes: <b>faulty drag dampers, wrong oleo or tyre pressure, a hard or one-sided touchdown</b>.',
    q: { q: 'Which pre-flight check helps most to prevent ground resonance?', a: ['Oleo pressure and lead-lag dampers', 'Navigation lights', 'Fuel drain samples', 'Door locks'], c: 0, why: 'These two dampers take out the energy. Everything else only starts it.' } },
  { g: 'What starts it' },
  { t: 'One corner, too hard', s: 'The classic trigger', labels: ['Gear damper', L_LA], set: { kind: 'land', fault: 'worn', vs: 1, tilt: 5, view: 'front', rate: 0.25, loads: true, from: 0 },
    b: `<p>These gear dampers are <b>worn</b>, not dead. A soft landing dies out. The hard one, on one skid first, throws the blades so far that their dampers can no longer hold them: now ${VAL('ende')}.</p>${CV('trig', 'Growth over the size of the shock')}<ul><li>The diagram shows why: the further the blades are displaced, the worse it gets.</li></ul>`,
    acts: [['td:0.5,3', 'Soft, 3°'], ['td:1,5', 'Hard, 5°'], ['fault:worn', 'Worn gear'], ['fault:ok', 'Good gear']],
    x: 'The FAA names it: a <b>hard contact on one corner</b> of the landing gear sends a shock to the rotor head and moves the blades out of balance.',
    q: { q: 'Which touchdown is most likely to start ground resonance?', a: ['Hard, on one skid or wheel first', 'Soft, level on both skids', 'From a high hover, slowly', 'Into a light headwind, level'], c: 0, why: 'The one-sided shock pushes the hub sideways and shifts the blades unevenly.' } },
  { t: 'Through the range in run-up', s: 'It can start before take-off', labels: [L_KR, 'Gear damper'], set: { kind: 'runup', fault: 'both', view: 'heli', rate: 1, force: true, from: 5 },
    b: `<p>Nobody lands here. The rotor just speeds up: ${VAL('nr')}. On the way it passes speeds at which the rocking is excited. With bad dampers a little shaking is enough.</p>${CV('freq', 'Frequencies over rotor speed')}<ul><li>With good dampers the same run-up is quiet.</li></ul>`,
    acts: [['fault:both', 'Both bad'], ['fault:gear', 'Gear bad'], ['fault:ok', 'All good'], ['view:front', 'Front']],
    x: 'Dangerous phases: <b>run-up, light on the skids, touchdown, shutdown</b>. Light on the skids means a soft contact and an easily rocking fuselage.',
    q: { q: 'During run-up at 60% rpm a rocking starts and grows. What is correct?', a: ['Close the throttle and shut the rotor down', 'Accelerate quickly to 100%', 'Raise the collective fully', 'Wait for the governor'], c: 0, why: 'At low rotor speed you cannot fly away. Take the energy out of the rotor.' } },
  { g: 'Which helicopters?' },
  { t: 'Robinson R44: immune', s: 'Two blades, no lead-lag hinge', labels: ['Teeter hinge', 'No lead-lag hinge', 'Gear damper'], set: { kind: 'land', heli: 'r44', fault: 'gear', vs: 1, tilt: 5, view: 'head', rate: 0.25 },
    b: `<p>The R44 has a <b>teetering, semi-rigid</b> rotor. The two blades cannot swing in the plane of rotation, so they always stay 180° apart and the rotor stays balanced.</p><ul><li>Same bad gear, same hard touchdown: it is ${VAL('ende')}.</li></ul>${CV('freq', 'Frequencies over rotor speed')}`,
    acts: [['heli:r44', 'R44'], ['heli:h300', '300C'], ['view:front', 'Front'], ['view:head', 'Rotor head']],
    x: 'Semi-rigid (teetering) rotors <b>do not get ground resonance</b>. It is above all a problem of <b>fully articulated</b> rotors, normally with three or more blades.',
    q: { q: 'Which rotor type is not prone to ground resonance?', a: ['Two-blade semi-rigid (teetering)', 'Three-blade fully articulated', 'Five-blade fully articulated', 'Four-blade fully articulated'], c: 0, why: 'Without lead-lag movement the blade spacing cannot change.' } },
  { t: 'Airbus H125: rubber instead', s: 'No hinge, still lead-lag', labels: ['Flexible star arm', 'Frequency adapters', 'Elastic skid tubes'], set: { kind: 'land', heli: 'h125', fault: 'both', view: 'head', rate: 0.25, mark: true },
    b: `<p>The H125 has no lag hinge. Its blades still lead and lag in <b>elastic adapters</b> of rubber. They are spring and damper together. With worn parts it builds up too, only more slowly: here it doubles every ${VAL('double')}.</p>${CV('freq', 'Frequencies over rotor speed')}<ul><li>In 2010 an AS350 entered ground resonance in a running landing. The instructor lifted off, and it stopped.</li></ul>`,
    acts: [['fault:both', 'All worn'], ['fault:ok', 'All good'], ['view:head', 'Rotor head'], ['view:heli', 'Whole']],
    x: '“Hingeless” does not mean immune. What counts is whether the blades are <b>soft in the plane of rotation</b>.',
    q: { q: 'What damps lead-lag in a rotor head like that of the H125?', a: ['Elastomeric (rubber) elements', 'Hydraulic oleos in the skids', 'The tail rotor', 'Nothing, it has no lead-lag'], c: 0, why: 'The frequency adapters give elastic restoring force and damping.' } },
  { t: 'UH-60: wheels and four blades', s: 'Heavy, slower, more force', labels: ['Oleo strut and tyre', 'Gap', L_LA], set: { kind: 'land', heli: 'uh60', fault: 'both', view: 'heli', rate: 0.5, gaps: true, loads: true },
    b: `<p>Four blades belong <b>90° apart</b>. The Black Hawk stands on tyres and oleo struts, two more springs that must be right. Everything is slower here: rocking at ${VAL('freq')}. But the rotor stores ${VAL('energy')}.</p><ul><li>With both dampers bad: ${VAL('ende')}.</li></ul>${CV('rock', 'Rocking over time')}`,
    acts: [['fault:both', 'Both bad'], ['fault:ok', 'All good'], ['view:heli', 'Whole'], ['view:gear', 'Landing gear'], ['view:rotor', 'Ride with it']],
    x: '<b>Wheels are more prone than skids</b>: tyres are springs with little damping, and their pressure can be wrong.',
    q: { q: 'Which combination is most prone to ground resonance?', a: ['Fully articulated rotor and wheeled landing gear', 'Teetering rotor and skids', 'Teetering rotor and floats', 'Any helicopter in the hover'], c: 0, why: 'Lead-lag hinges plus tyres and oleos: two swinging systems that can meet.' } },
  { g: 'Getting out of it' },
  { t: 'Normal rpm: lift off', s: 'Leave the ground at once', labels: [L_CG, 'Gear damper'], set: { kind: 'land', fault: 'gear', act: 'lift', delay: 0.5, view: 'heli', rate: 0.5, cg: true },
    b: `<p>Rotor speed is in the normal range, so the helicopter can fly. <b>Lift off.</b> Without the ground there is no spring, the rocking ends and the blades find their even spacing again.</p><ul><li>Reaction after ${VAL('delay')}: ${VAL('ende')}.</li><li>Wait longer and see when it is too late.</li></ul>${CV('rock', 'Rocking over time')}`,
    acts: [['delay:0.5', '0.5 s'], ['delay:1.5', '1.5 s'], ['delay:3', '3 s'], ['view:heli', 'Whole'], ['view:top', 'From above']],
    x: 'Rotor speed <b>in the normal operating range</b>: fly off immediately. Let the blades settle in the hover, then make a normal, soft landing.',
    q: { q: 'Ground resonance starts at normal rotor speed. What is the correct action?', a: ['Lift off immediately', 'Lower the collective and wait', 'Apply full pedal', 'Pull the mixture and stay on the ground'], c: 0, why: 'In the air the rocking on the gear stops and the blades can realign.' } },
  { t: 'Low rpm: shut down', s: 'When you cannot fly away', labels: [L_KR, 'Gear damper'], set: { kind: 'stand', fault: 'both', nr: 0.85, act: 'down', delay: 0.3, view: 'heli', rate: 0.5, force: true },
    b: `<p>At 85% rotor speed there is not enough lift to fly away. The answer: <b>throttle closed, collective fully down</b>, rotor brake if the manual allows it. Rotor speed now: ${VAL('nr')}.</p><ul><li>Try to lift off anyway: it only gets light on the skids. With your choice: ${VAL('ende')}.</li></ul>${CV('rock', 'Rocking over time')}`,
    acts: [['act:down', 'Shut down'], ['act:lift', 'Try to lift off'], ['act:none', 'Do nothing'], ['view:front', 'Front']],
    x: 'Rotor speed <b>below the normal range</b>: close the throttle, collective fully down. Take the energy out of the rotor.',
    q: { q: 'Ground resonance starts at low rotor speed. What is the correct action?', a: ['Close the throttle and lower the collective fully', 'Raise the collective to lift off', 'Increase rotor speed to 100%', 'Move the cyclic against the rocking'], c: 0, why: 'There is no lift to leave the ground, so the rotor energy must go.' } },
  { t: 'What makes it worse', s: 'Waiting, chasing, touching again', labels: [L_KR], set: { kind: 'land', fault: 'gear', act: 'again', view: 'heli', rate: 0.5, force: true },
    b: `<p>Three wrong reactions. Watch how each one ends: ${VAL('ende')}.</p><ul><li><b>Touch down again at once</b>: the blades have not settled yet and the next shock hits a rotor that is already out of balance.</li><li><b>Collective down, rotor speed stays</b>: all the energy is still there.</li><li><b>Chasing it with the cyclic</b>: far too fast for you, about ${VAL('freqx')} swings per second.</li></ul>${CV('rock', 'Rocking over time')}`,
    acts: [['act:again', 'Touch again'], ['act:wait', 'Only collective'], ['act:none', 'Do nothing'], ['act:lift', 'Lift off']],
    x: 'After lifting off: <b>stay in the hover</b> until the vibration has gone. Then land softly and level, on another firm place if you can.',
    q: { q: 'You have lifted off and the vibration is fading. What next?', a: ['Stay in the hover until it has gone, then land softly', 'Put it back on the ground at once', 'Shut the engine down in the hover', 'Land with a sideways drift'], c: 0, why: 'A second shock before the blades have settled can start it again, stronger.' } },
  { t: 'Four real cases', s: 'What the reports say', labels: ['Gear damper'], set: { kind: 'land', fault: 'both', side: 1, view: 'heli', rate: 0.5, from: 0.4 },
    b: `<table class="res cases"><tr><td>300C, Denver 2012</td><td>Right skid first, rotor speed too low to lift off. All gear dampers out of limits, two overfilled. Destroyed, nobody hurt.</td></tr><tr><td>300C, Burbank 2004</td><td>Harder touchdown. The instructor had no time to react. Both front dampers overfilled.</td></tr><tr><td>300C, Liverpool 2010</td><td>3° slope, rotor speed below the green arc. Tried to lift off, could not. All three blade dampers broken.</td></tr><tr><td>AS350, Lake Charles 2010</td><td>Running landing. The instructor <b>lifted off</b>, it stopped, normal landing after that.</td></tr></table>`,
    acts: [['view:heli', 'Whole'], ['view:front', 'Front'], ['rate:1', 'Real speed'], ['tab:practice', 'Your turn']],
    x: 'The pattern: <b>worn or wrongly filled dampers + one-sided contact + low rotor speed</b>. After any ground resonance: inspection before the next flight.',
    q: { q: 'After ground resonance that was stopped in time, what comes next?', a: ['A technical inspection before the next flight', 'Nothing, if it stopped', 'Only a new weight and balance sheet', 'A longer warm-up'], c: 0, why: 'Hidden damage is likely. After the Lake Charles event a buckled tail boom was found.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Wo der erste Absatz ein Diagramm beschreibt, steht es schon bei Watch
['When the rhythms meet', 'Grows or dies out?', 'Both pairs must work'].forEach(n => { const l = lessonItems.find(x => x.t === n), i = l.b.indexOf('</p>') + 4, c = l.b.match(/<canvas[^]*?<\/canvas>/)[0]; l.w = l.b.slice(0, i) + c; l.b = l.b.slice(i); });
{ const l = lessonItems.find(x => x.t === 'The vicious circle'); l.w = l.b; l.b = CV('rock', 'Rocking of the fuselage over time'); }
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [1, 3, 0, 2][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'ground-resonance', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const ENDT = { broken: 'broken up', calm: 'calm again', shaking: 'still shaking', flown: 'safe in the hover', stopped: 'stopped, rotor slowed down' };
const endText = R => R.end === 'calm' && ['gear', 'both', 'one'].includes(S.fault) && !R.a.starr && R.tEnd > 12 ? 'no build-up from this shock' : ENDT[R.end] || '';
const energieT = J => J >= 1e6 ? (J / 1e6).toFixed(1) + ' MJ' : Math.round(J / 1000) + ' kJ', hz = f => f.toFixed(1) + ' Hz';
function lesVal(k) {
  const h = S.h, R = FL, a = AX(), W = R.e.W;
  switch (k) {
    case 'z': return zNow().toFixed(1) + '°'; case 'gap': return a.starr ? '180°, 180°' : luecken(a, h.ze).map(v => Math.round(v) + '°').join(', '); case 'cg': { const c = cgOf(a, h.psi, h.ze); return (Math.hypot(...c) * 100).toFixed(1) + ' cm'; } case 'force': return Math.round(Math.hypot(h.hx, h.hz) / W * 100) + '%'; case 'rock': return Math.abs(h.ph / DEG).toFixed(1) + '°';
    case 'freq': { const o = Object.assign(dampOpt(), S.kind === 'free' && S.soft ? { hart: 0 } : {}); return hz(bodyF(o)[0]); } case 'freqx': return Math.round(lagF(a, 1)[0]); case 'rot': return hz(lagF(a, Math.max(0.01, h.nr))[2]); case 'whirl': return hz(lagF(a, Math.max(0.01, h.nr))[0]); case 'nr': return Math.round(h.nr * 100) + '%';
    case 'band': { const b = bandK(dampOpt()); return b ? Math.round(b[0] * 100) + ' to ' + (b[1] > 1.13 ? 'over 110' : Math.round(b[1] * 100)) + '% rpm' : 'nowhere'; } case 'double': { const g = growAt(dampOpt(), Math.max(0.2, S.nr), 1); return g > 0.02 ? (Math.LN2 / g).toFixed(1) + ' s' : 'never'; }
    case 'time': return R.end === 'broken' && R.tDet ? (R.tEnd - R.tDet).toFixed(1) + ' s' : 'it does not break'; case 'end': return R.end === 'broken' ? (R.tEnd - (R.M.touch || R.M.push || 0)).toFixed(1) + ' s' : 'no break-up'; case 'ende': return endText(R); case 'energy': return energieT(rotE(a)); case 'lift': return Math.round(rotE(a) / W) + ' m'; case 'delay': return S.delay.toFixed(1) + ' s';
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = String(lesVal(e.dataset.v)).replace(/(\d) (s|m|cm|Hz|kJ|MJ)\b/g, '$1\u00a0$2'); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); setKind(s); curFlight(); startAt(t0Of()); go(S.view); syncUi(); }
// Knöpfe: «view:…», «fault:Name», «act:Reaktion», «heli:…», «nr:%», «damp:Blätter,Fahrwerk» (%), «td:m/s,°», «delay:s», «spring:good|weak|hard», «jump:s» oder «jump:end±s», «rate:…», «tab:…»
const SPR = { good: { gear: 1, soft: false }, weak: { gear: 0.12, soft: true }, hard: { gear: 0.12, soft: false } };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',');
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'rate') { S.rate = n; syncUi(); return; }
  if (S.hand) handOff(); if (k === 'jump') { S.from = /^end/.test(v) ? v : n; curFlight(); startAt(t0Of()); S.play = true; syncUi(); return; }
  if (k === 'fault') faultSet(v); else if (k === 'act') S.act = v; else if (k === 'heli') { S.heli = v; } else if (k === 'nr') { S.nr = n / 100; if (S.kind === 'runup' || S.kind === 'free' || S.kind === 'still') S.kind = 'stand'; } else if (k === 'damp') { S.fault = 'own'; S.lag = +L[0] / 100; S.gear = +L[1] / 100; S.one = false; } else if (k === 'td') { S.vs = +L[0]; S.tilt = +L[1]; } else if (k === 'delay') S.delay = n; else if (k === 'spring') { Object.assign(S, SPR[v]); S.fault = v === 'good' ? 'ok' : 'gear'; }
  if (k !== 'fault' && k !== 'heli' && k !== 'damp') S.from = 0; const v0 = S.view; curFlight(); startAt(t0Of()); S.play = true; if (k === 'heli') go(v0, true); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',');
  switch (k) {
    case 'view': return S.view === v; case 'fault': return S.fault === v; case 'act': return S.act === v; case 'heli': return S.heli === v; case 'nr': return Math.abs(S.nr * 100 - n) < 0.1; case 'damp': return Math.abs(S.lag * 100 - L[0]) < 0.6 && Math.abs(S.gear * 100 - L[1]) < 0.6; case 'td': return S.vs === +L[0] && S.tilt === +L[1]; case 'delay': return S.delay === n; case 'rate': return S.rate === n;
    case 'spring': return S.gear === SPR[v].gear && !!S.soft === SPR[v].soft; case 'jump': return String(S.from) === v;
  } return false;
}
