// Lektionen: jede setzt Hubschrauber, Weg in die Entlastung, Geschwindigkeit, Reaktion und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const VAL = k => `<b><span data-v="${k}"></span></b>`;
const LESSONS = [
  { g: 'When the rotor carries nothing' },
  { t: 'One push on the stick', s: 'Two seconds, and it rolls', labels: ['Pitch'], set: { kind: 'push', view: 'side' },
    b: `<p>An R44 cruises at 100 kt. The pilot pushes the cyclic <b>forward</b>. The nose drops and everybody feels <b>light in the seat</b>. The rotor now carries ${VAL('n')} times the weight. Then the helicopter rolls to the right, although nobody asked for it.</p>${CV('g', 'Load factor over time')}<ul><li>Watch it from behind too.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:back', 'Back'], ['view:pilot', 'Pilot'], ['rate:0.25', 'Quarter speed'], ['rate:1', 'Real time']],
    x: 'An abrupt <b>forward cyclic</b> input in forward flight unloads the rotor: <b>low-g</b>. With a teetering (two-bladed) rotor this can end in <b>mast bumping</b>.',
    q: { q: 'Which control input puts a helicopter in forward flight into a low-g condition?', a: ['An abrupt forward push of the cyclic', 'A gentle pull of the cyclic', 'Raising the collective', 'Right pedal'], c: 0, why: 'The disc tilts forward, its angle of attack drops and with it the thrust.' } },
  { t: 'What the load factor says', s: '1 g, half a g, nothing', labels: ['Rotor thrust', 'Pitch'], set: { kind: 'push', force: 'lift', view: 'side' },
    b: `<p>The <b>load factor</b> is rotor thrust divided by weight. In level flight it is 1. The blue arrow is the thrust: it shrinks to a stub.</p>${CV('g', 'Load factor over time')}<ul><li>Red band: low-g, below about <b>0.5 g</b> in this model.</li><li>The weight itself has not changed. Only the support is gone.</li></ul>`,
    acts: [['amp:3', 'Light push'], ['amp:5', 'Medium'], ['amp:8', 'Hard push'], ['rate:0.25', 'Quarter speed']],
    x: 'Load factor <b>n = thrust ÷ weight</b>. Low-g means the rotor thrust is clearly <b>smaller than the weight</b>. At 0 g you float.',
    q: { q: 'At a load factor of 0.2 the rotor thrust is', a: ['20% of the weight', '80% of the weight', 'equal to the weight', 'zero'], c: 0, why: 'n = thrust ÷ weight, so thrust = 0.2 × weight.' } },
  { t: 'Pull up, then push over', s: 'The classic trap', labels: ['Pitch', 'Loose bottle'], set: { kind: 'climb', view: 'side', from: 1.4 },
    b: `<p>The pilot climbs over an obstacle and then <b>levels off hard</b>. First the rotor carries double, then less than nothing: lowest value ${VAL('gmin')}. The bottle on the seat <b>floats</b>.</p>${CV('g', 'Load factor over time')}<ul><li>Low flying over hills, wires or a herd leads straight into this.</li></ul>`,
    acts: [['kind:climb', 'Pull up, push over'], ['kind:push', 'Push from level flight'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'A <b>pushover</b> after a pull-up or from level flight gives low-g. <b>Negative g</b>: objects lift off the seat and the floor.',
    q: { q: 'Which manoeuvre leads to the lowest load factor?', a: ['A pull-up followed by a brisk pushover', 'A level turn with 30° bank', 'A steady climb at 60 kt', 'An autorotation at constant speed'], c: 0, why: 'The flight path bends downwards. The faster it bends, the less the rotor has to carry.' } },
  { t: 'Steering needs thrust', s: 'A teetering rotor only pulls', labels: ['Rotor thrust', 'Rotor disc'], set: { kind: 'push', force: 'lift', disc: true, view: 'back' },
    b: `<p>Two blades on one <b>teetering hinge</b>: the hub passes <b>no bending moment</b> to the mast. The rotor steers the body only by <b>pulling</b> on it at an angle. Without thrust there is no pull. Roll control left: ${VAL('ctl')}.</p>${CV('ctl', 'Roll control over load factor')}<ul><li>At 0 g the R44 has <b>no</b> roll or pitch control from the rotor.</li></ul>`,
    acts: [['view:back', 'Back'], ['view:side', 'Side'], ['view:head', 'Rotor head'], ['rate:0.25', 'Quarter speed']],
    x: 'In a teetering rotor the control moment is <b>thrust × distance to the centre of gravity × tilt</b>. No thrust, no control. The disc still follows the stick.',
    q: { q: 'Why does a helicopter with a teetering rotor lose roll control in low-g?', a: ['Its control moment comes only from tilted rotor thrust', 'The hydraulics need 1 g to work', 'The swashplate locks', 'The blades stall at the tip'], c: 0, why: 'The hinge carries no moment. When the thrust is gone, tilting the disc has no effect on the body.' } },
  { g: 'The roll to the right' },
  { t: 'Nobody moved the stick sideways', s: 'It rolls by itself', labels: ['Bank'], set: { kind: 'push', view: 'back' },
    b: `<p>Seen from behind. The stick was only pushed forward, yet the helicopter banks: ${VAL('ph')}. The rate grows as long as the rotor is unloaded.</p>${CV('bank', 'Bank over time')}<ul><li>Dashed: the same push with the right reaction.</li></ul>`,
    acts: [['view:back', 'Back'], ['view:side', 'Side'], ['view:wide', 'Wide'], ['rate:0.25', 'Quarter speed'], ['rate:1', 'Real time']],
    x: 'Low-g in a helicopter with a rotor turning <b>counter-clockwise</b> (seen from above) brings an uncommanded roll to the <b>right</b>.',
    q: { q: 'Rotor turning counter-clockwise seen from above. Which roll do you expect in low-g?', a: ['To the right', 'To the left', 'None, only pitch', 'It alternates left and right'], c: 0, why: 'Tail rotor thrust acts to the right and above the centre of gravity. With a clockwise rotor everything is mirrored: roll to the left.' } },
  { t: 'The tail rotor sits too high', s: 'Thrust above the centre of gravity', labels: ['Tail rotor thrust', 'Centre of gravity', 'Bank', 'Rotor thrust'], set: { kind: 'push', force: true, view: 'back', stab: 'new' },
    b: `<p>The tail rotor pushes to the <b>right</b>, and it sits <b>above the centre of gravity</b>. That is a constant rolling moment. In level flight the main rotor leans a little to the left and cancels it. In low-g it cannot.</p>${CV('mom', 'Rolling moments now')}<ul><li>Pause and compare the bars before and after the push.</li></ul>`,
    acts: [['at:start', 'Before the push'], ['at:low', 'Low-g begins'], ['at:on', 'It rolls'], ['play:1', 'Play']],
    x: 'Tail rotor thrust <b>above the centre of gravity</b> gives a rolling moment. In normal flight <b>tilted main rotor thrust</b> balances it. In low-g it is <b>unopposed</b>.',
    q: { q: 'What balances the rolling moment of the tail rotor in normal flight?', a: ['The horizontal part of the tilted main rotor thrust', 'The horizontal stabiliser', 'The skids', 'The torque of the engine'], c: 0, why: 'The disc leans slightly to the left (counter-clockwise rotor). No thrust means no balance.' } },
  { t: 'The one-sided tailplane', s: 'Download on the right only', labels: ['Download', 'Tail rotor thrust', 'Bank'], set: { kind: 'push', force: true, view: 'back', stab: 'old' },
    b: `<p>Older R22, R44 and R66 have the tailplane only on the <b>right</b>. In cruise it pushes <b>down</b>, so it pulls the right side down as well. Newer measurements on the R66 show: on these helicopters it is the <b>bigger</b> part of the right roll.</p>${CV('mom', 'Rolling moments now')}<table class="res"><tr><td>Old, one side</td><td>${VAL('phold')} after 2.5 s</td></tr><tr><td>New, both sides</td><td>${VAL('phnew')} after 2.5 s</td></tr></table>`,
    acts: [['stab:old', 'Old, right side only'], ['stab:new', 'New, both sides'], ['view:back', 'Back'], ['view:side', 'Side'], ['at:on', 'It rolls']],
    x: 'For the exam the cause is the <b>tail rotor thrust above the CG</b>. On Robinsons the <b>asymmetric stabiliser</b> adds to it. A symmetric one makes the roll weaker, not impossible.',
    q: { q: 'What does a symmetric horizontal stabiliser change on a teetering-rotor helicopter in low-g?', a: ['The uncommanded roll is weaker', 'Low-g can no longer occur', 'Left cyclic now works at 0 g', 'The rotor no longer teeters'], c: 0, why: 'Its download no longer pulls on one side. The tail rotor and the loss of control remain.' } },
  { t: 'Speed makes it worse', s: 'Same push, more roll', labels: ['Bank'], set: { kind: 'push', kt: 110, view: 'back' },
    b: `<p>The download on the tailplane grows with the <b>square</b> of the airspeed, and the same stick movement unloads the rotor faster. At ${VAL('kt')} the largest bank within seconds is ${VAL('phm')}.</p>${CV('spd', 'Bank after 2.5 seconds over airspeed')}<ul><li>Tap the diagram to choose a speed.</li></ul>`,
    acts: [['kt:60', '60 kt'], ['kt:80', '80 kt'], ['kt:100', '100 kt'], ['kt:120', '120 kt'], ['stab:old', 'Old tailplane'], ['stab:new', 'New tailplane']],
    x: 'High airspeed makes low-g <b>quicker and more violent</b>. Slow down before you enter rough air.',
    q: { q: 'How does a higher airspeed affect the right roll in low-g?', a: ['It makes the roll faster', 'It has no effect', 'It turns it into a left roll', 'It gives more time to react'], c: 0, why: 'Tail forces grow with the square of the speed and the rotor unloads more quickly.' } },
  { g: 'The wrong reaction' },
  { t: 'The reflex: stick to the left', s: 'What everybody wants to do', labels: ['Bank', 'Rotor gone'], set: { kind: 'push', react: 'left', delay: 0.5, view: 'back' },
    b: `<p>It rolls right, so the hand goes <b>left</b>. The body does not care: it keeps rolling. Contact after ${VAL('tbump')} from the start of the roll. The mast breaks and the rotor leaves.</p>${CV('tee', 'Disc angle over time')}<ul><li>Dashed: the same push without any reaction.</li></ul>`,
    acts: [['react:left', 'Left cyclic'], ['react:none', 'No reaction'], ['react:aft', 'Gently aft'], ['rate:0.25', 'Quarter speed'], ['view:back', 'Back'], ['view:head', 'Rotor head']],
    x: '<b>Never</b> counter the right roll in low-g with <b>left cyclic</b>. The rotor is unloaded: the body does not follow, only the disc. Result: mast bumping.',
    q: { q: 'Low-g, the helicopter rolls right. The pilot applies full left cyclic. What happens?', a: ['The disc tilts left while the body keeps rolling right', 'The body rolls level at once', 'The rotor speeds up and loads again', 'Nothing moves at all'], c: 0, why: 'The disc follows the stick, the body does not follow the disc. The angle between them grows until the mast is hit.' } },
  { t: 'Inside the rotor head', s: 'The disc goes, the body stays', labels: ['Rotor disc', 'Rubber stop', 'Metal on mast'], set: { kind: 'push', react: 'left', delay: 0.5, view: 'head', rate: 0.1, from: ['on', 0.1], disc: true },
    b: `<p>You sit on the cabin roof, the camera rolls with the body. The yellow line is the <b>rotor disc</b>. The stick goes left, the disc leans left, the body rolls away to the right underneath it. Angle now: ${VAL('te')}.</p>${CV('pol', 'Disc tilt seen from above')}<ul><li>Two things add up: the <b>stick</b> and the <b>body rolling away</b>.</li></ul>`,
    acts: [['rate:0.05', 'Very slow'], ['rate:0.1', 'Slow'], ['rate:0.25', 'Quarter speed'], ['react:left', 'Left cyclic'], ['react:aft', 'Gently aft']],
    x: '<b>Mast bumping</b>: the blade roots or the hub of a teetering rotor strike the mast because the <b>flapping (teetering) angle</b> is too large.',
    q: { q: 'Mast bumping is contact between', a: ['the rotor hub or blade roots and the mast', 'the main rotor and the ground', 'the tail rotor and the fin', 'the swashplate and the gearbox'], c: 0, why: 'The teetering hinge has a limited travel. Beyond it, metal hits the rotating mast.' } },
  { t: 'Two stops', s: 'First rubber, then metal', labels: ['Rotor disc', 'Rubber stop', 'Metal on mast'], set: { kind: 'push', react: 'left', delay: 0.5, view: 'head', rate: 0.1, from: ['on', 0], disc: true },
    b: `<p>Measured on the R66: at <b>${ST1}°</b> the blade root touches a <b>rubber stop</b>, at <b>${ST2}°</b> it is <b>metal on the mast</b>. Normal flight needs less than 6°.</p>${CV('tee', 'Disc angle over time')}<ul><li>On the ground, at low rotor speed, the rubber stops may be touched. In flight never.</li><li>The model uses these R66 angles for the R44.</li></ul>`,
    acts: [['at:start', 'Cruise'], ['at:st1', 'Rubber stop'], ['at:end', 'Metal on mast'], ['play:1', 'Play']],
    x: 'Teetering stops limit the flapping. Other ways to large flapping angles: <b>excessive sideslip</b>, <b>low rotor RPM</b>, CG outside limits, abrupt cyclic.',
    q: { q: 'Which condition does NOT increase the risk of mast bumping?', a: ['A steady cruise at 1 g within the limits', 'Low rotor RPM', 'Large, abrupt cyclic movements', 'Low-g after a pushover'], c: 0, why: 'With normal thrust and smooth inputs the flapping angle stays small.' } },
  { t: 'What breaks', s: 'Two hits per turn', labels: ['Rotor gone', 'Bank'], set: { kind: 'push', react: 'left', delay: 0.5, view: 'wide', rate: 0.25, from: ['end', -0.7], T: 9 },
    b: `<p>At ${VAL('rpm')} the hub hammers on the mast about <b>14 times a second</b>. The tube dents, twists off under the drive torque and the rotor <b>separates</b>. Often a blade also strikes the cabin or the tail boom.</p><p>There is <b>no recovery</b> from here. No autorotation either.</p>${CV('tee', 'Disc angle over time')}`,
    acts: [['view:wide', 'Wide'], ['view:side', 'Side'], ['view:head', 'Rotor head'], ['rate:0.1', 'Slow'], ['rate:0.25', 'Quarter speed']],
    x: 'Mast bumping in flight usually ends with <b>mast failure, rotor separation or a blade through the fuselage</b>. It is almost always fatal.',
    q: { q: 'What is the typical result of severe mast bumping in flight?', a: ['Failure of the mast and loss of the main rotor', 'A slow loss of altitude', 'A higher rotor RPM', 'A jammed collective'], c: 0, why: 'The mast carries drive torque and weight at the same time. Once it is dented it shears within moments.' } },
  { t: 'No time to think', s: 'Real time', labels: ['Bank', 'Rotor gone'], set: { kind: 'push', react: 'left', delay: 0.5, view: 'back', rate: 1, from: 1 },
    b: `<p>Now at <b>real speed</b>. From the first roll to the contact: ${VAL('tbump')}. From the stick movement to the contact: ${VAL('tstick')}.</p>${CV('stk', 'Cyclic over time')}<ul><li>Recognising it takes most of that time.</li><li>So the decision must be made <b>before</b> the flight: light in the seat means <b>aft</b>.</li></ul>`,
    acts: [['rate:1', 'Real time'], ['rate:0.5', 'Half speed'], ['rate:0.1', 'Slow'], ['view:pilot', 'Pilot'], ['view:back', 'Back']],
    x: 'The rotor can diverge into the airframe in <b>less than half a second</b> (NTSB). Avoidance counts more than recovery.',
    q: { q: 'Why is prevention more important than recovery in low-g?', a: ['The rotor can hit the mast within fractions of a second', 'The recovery needs a second pilot', 'The recovery works only above 10 000 ft', 'The governor needs time to spool up'], c: 0, why: 'A wrong movement of the cyclic is enough. There is hardly time to recognise the situation.' } },
  { g: 'The right reaction' },
  { t: 'First: gently aft', s: 'Load the rotor again', labels: ['Bank', 'Rotor thrust'], set: { kind: 'push', react: 'aft', delay: 0.5, view: 'back', force: 'lift' },
    b: `<p>The same push, the same roll. The pilot ignores the bank and eases the cyclic <b>aft</b>. The disc tilts back, meets the air and <b>carries again</b>: ${VAL('n')}. Only now does the stick work sideways.</p>${CV('g', 'Load factor over time')}`,
    acts: [['react:aft', 'Gently aft'], ['react:left', 'Left cyclic'], ['react:none', 'No reaction'], ['view:side', 'Side'], ['view:back', 'Back']],
    x: 'Low-g recovery, step one: <b>gentle aft cyclic</b> to bring back rotor thrust. The roll is left alone until the rotor is loaded.',
    q: { q: 'What is the first action in a low-g condition with a right roll?', a: ['Gently move the cyclic aft', 'Full left cyclic', 'Raise the collective fully', 'Full left pedal'], c: 0, why: 'Aft cyclic restores thrust, and thrust restores control.' } },
  { t: 'Second: level the roll', s: 'The order decides', labels: ['Bank', 'Rotor thrust'], set: { kind: 'push', react: 'aft', delay: 0.5, view: 'back', force: 'lift' },
    b: `<ol><li><b>Aft</b>, until you feel your weight again.</li><li><b>Then</b> left cyclic to roll level.</li><li>Then raise the nose and settle the speed.</li></ol><p>In the diagram the sideways line stays at zero until the dashed line <b>Loaded</b>.</p>${CV('stk', 'Cyclic over time')}`,
    acts: [['at:re', 'Reaction'], ['at:load', 'Rotor loaded'], ['play:1', 'Play'], ['view:head', 'Rotor head'], ['view:back', 'Back']],
    x: 'Order: <b>aft cyclic, rotor loaded, then lateral cyclic</b>. The same left cyclic that breaks the mast at 0 g is correct at 1 g.',
    q: { q: 'When may the pilot use lateral cyclic to stop the roll?', a: ['After the rotor carries load again', 'Immediately, together with aft cyclic', 'Before anything else', 'Never, only pedals are allowed'], c: 0, why: 'With thrust the body follows the disc again and the angle at the mast stays small.' } },
  { t: 'Gently does not mean fully', s: 'A jerk aft hits the tail boom', labels: ['Blade meets the tail boom', 'Rotor disc', 'Pitch'], set: { kind: 'push', react: 'full', delay: 0.5, view: 'side', disc: true, rate: 0.25, from: ['re', -0.4] },
    b: `<p>Stick <b>full aft in a tenth of a second</b>: the disc flips back at once, the body follows late. The rear blade comes down to the <b>tail boom</b>.</p>${CV('pol', 'Disc tilt seen from above')}<ul><li>Low rotor RPM makes the blades bend further and brings it closer.</li></ul>`,
    acts: [['react:full', 'Full aft, fast'], ['react:aft', 'Gently aft'], ['view:side', 'Side'], ['view:head', 'Rotor head'], ['rate:0.1', 'Slow']],
    x: 'Abrupt aft cyclic can cause a <b>blade strike on the tail boom</b>. Smooth and firm, not a jerk.',
    q: { q: 'Why must the aft movement of the cyclic be smooth?', a: ['An abrupt movement can bring a blade into the tail boom', 'It would overspeed the tail rotor', 'It would switch off the governor', 'The skids could be damaged'], c: 0, why: 'The disc reacts within a fraction of a second, the fuselage much later.' } },
  { t: 'Every half second costs', s: 'React early', labels: ['Bank'], set: { kind: 'push', react: 'aft', delay: 1, view: 'back' },
    b: `<p>The right reaction, but later. Reaction ${VAL('delay')} after the roll begins: largest bank ${VAL('phm')}, height lost ${VAL('loss')}.</p>${CV('del', 'Bank and height lost over the delay')}<ul><li>Tap the diagram to choose a delay.</li><li>In a pushover close to the ground this height is not there.</li></ul>`,
    acts: [['delay:0', 'At once'], ['delay:0.5', '0.5 s'], ['delay:1', '1 s'], ['delay:2', '2 s'], ['view:back', 'Back'], ['view:wide', 'Wide']],
    x: 'Recognise low-g by the <b>feeling of lightness</b>, not by the roll. React to the lightness and the roll never becomes large.',
    q: { q: 'What is the earliest sign of an approaching low-g condition?', a: ['A feeling of lightness in the seat', 'The low rotor RPM horn', 'A right bank of 60°', 'A yaw to the left'], c: 0, why: 'You feel the missing support at once. The roll comes only after that.' } },
  { g: 'Do not get there' },
  { t: 'Rough air can do it too', s: 'Low-g without touching the stick', labels: ['Rising air', 'Sinking air', 'Bank'], set: { kind: 'gust', kt: 110, amp: 30, react: 'none', view: 'side', from: 1.2, mass: 850 },
    b: `<p>Behind a ridge the air goes up and then <b>down</b>. In the sinking air the rotor suddenly has nothing to push against: lowest load factor ${VAL('gmin')}. The pilot did nothing wrong with the stick.</p>${CV('g', 'Load factor over time')}<ul><li>Blue arrows: rising air. Red arrows: sinking air.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:back', 'Back'], ['view:pilot', 'Pilot'], ['amp:15', 'Weak'], ['amp:30', 'Strong'], ['amp:40', 'Severe']],
    x: '<b>Turbulence</b>, especially in the lee of hills and ridges, can cause low-g on its own. Do not over-control: small, smooth inputs.',
    q: { q: 'Where is the risk of low-g from turbulence highest?', a: ['Downwind (in the lee) of ridges in strong wind', 'Over a lake in calm air', 'In stable air at night', 'Upwind of a hill at 60 kt'], c: 0, why: 'In the lee the air tumbles down in strong rotors. Rising and sinking air lie close together.' } },
  { t: 'Slow down early', s: '60 to 70 knots', labels: ['Rising air', 'Sinking air'], set: { kind: 'gust', kt: 70, amp: 30, react: 'none', view: 'side', from: 1.2, mass: 850 },
    b: `<p>The same air, but at ${VAL('kt')}: lowest load factor ${VAL('gmin')}. A gust changes the load factor <b>less</b> at low speed, and you have more time.</p>${CV('gsp', 'Lowest load factor over airspeed')}<ul><li>Robinson: <b>60 to 70 kt</b> in significant turbulence.</li><li>R66: more than 110 kt only in smooth air.</li></ul>`,
    acts: [['kt:60', '60 kt'], ['kt:70', '70 kt'], ['kt:90', '90 kt'], ['kt:110', '110 kt'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'If you expect turbulence: <b>reduce speed</b>, for example to 60 to 70 kt in a Robinson, <b>before</b> you enter it. Better: another route, or wait.',
    q: { q: 'What is the right preparation before entering significant turbulence in a light helicopter with a teetering rotor?', a: ['Reduce airspeed', 'Increase airspeed to get through quickly', 'Lower the collective fully', 'Fly with the doors open'], c: 0, why: 'A lower speed reduces the change of load factor in each gust.' } },
  { t: 'Light and alone', s: 'Less mass, more effect', labels: ['Rising air', 'Sinking air'], set: { kind: 'gust', kt: 100, amp: 25, react: 'none', view: 'side', from: 1.2, mass: 800 },
    b: `<p>The same gust, the same rotor, but <b>less mass</b>. The force of the gust is equal, so a light helicopter is thrown about more: ${VAL('gmin')} instead of ${VAL('ghv')} when heavy.</p>${CV('gsp', 'Lowest load factor over airspeed')}<ul><li>Solo flights with little fuel are the light case.</li></ul>`,
    acts: [['mass:800', 'Solo, little fuel'], ['mass:1100', 'Two on board, full tanks'], ['kt:70', '70 kt'], ['kt:100', '100 kt']],
    x: 'A <b>low gross mass</b> increases the effect of gusts and control inputs on the load factor.',
    q: { q: 'The same vertical gust hits a heavy and a light helicopter of the same type. The load factor changes', a: ['more on the light one', 'more on the heavy one', 'equally on both', 'only on the heavy one'], c: 0, why: 'Equal extra force divided by a smaller weight gives a larger change.' } },
  { t: 'Start down with the lever', s: 'Collective, not a push', labels: ['Pitch'], set: { kind: 'coll', view: 'side', kt: 100, react: 'none' },
    b: `<p>You want to descend. <b>Lower the collective</b> smoothly and hold the attitude with the cyclic: load factor never below ${VAL('gmin')}. The same wish with a push on the stick ends in low-g.</p>${CV('g', 'Load factor over time')}`,
    acts: [['kind:coll', 'Lower the lever'], ['kind:push', 'Push the stick'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Begin a descent or level off from a climb with <b>smooth collective</b> and gentle cyclic. Never dive at an obstacle or push over after a zoom climb.',
    q: { q: 'What is the safe way to begin a descent from cruise in a helicopter with a teetering rotor?', a: ['Reduce the collective smoothly', 'Push the cyclic forward briskly', 'Roll the throttle off', 'Pull up first and then push over'], c: 0, why: 'The rotor stays loaded and the flight path bends down slowly.' } },
  { t: 'Not every rotor', s: 'Hingeless heads keep control', labels: ['Bank', 'Rotor thrust'], set: { heli: 'h145', kind: 'push', react: 'left', delay: 0.25, view: 'back', force: 'lift' },
    b: `<p>An H145 gets a push too. Load factor ${VAL('n')}, and the pilot moves the stick to the <b>left</b>. It <b>rolls left</b>. Its hingeless hub bends the mast directly, even without thrust.</p>${CV('ctl', 'Roll control over load factor')}<ul><li>There is no teetering hinge and so no mast bumping. The mast moment has its own limit.</li></ul>`,
    acts: [['heli:h145', 'H145, hingeless'], ['heli:r44', 'R44, teetering'], ['view:back', 'Back'], ['view:side', 'Side'], ['rate:0.25', 'Quarter speed']],
    x: 'Mast bumping is a hazard of <b>teetering (semi-rigid, two-bladed)</b> rotors. Hingeless and articulated heads with <b>hinge offset</b> keep control moments at low-g.',
    q: { q: 'Which rotor system is prone to mast bumping?', a: ['Semi-rigid, teetering, two-bladed', 'Hingeless, four-bladed', 'Bearingless, five-bladed', 'Fully articulated, three-bladed'], c: 0, why: 'Only with a teetering hub can the whole rotor tip against the mast like a seesaw.' } },
  { t: 'Hawks Nest, October 2023', s: 'An R66 behind a headland', labels: ['Rising air', 'Sinking air', 'Bank'], set: { kind: 'gust', kt: 115, amp: 40, react: 'none', view: 'back', from: 1.2, mass: 850, stab: 'old' },
    b: `<p>An R66 flew at <b>115 kt</b> and about 900 ft along the Australian coast, in the lee of a headland. The recorder shows a load factor from about <b>+2 to −0.6 g</b>, then a roll to the right: 90° in roughly <b>1.5 seconds</b>. The pilot answered with <b>left cyclic</b>. The helicopter broke up in flight, the pilot died.</p>${CV('g', 'Load factor over time')}<ul><li>Compare 65 kt in the same air.</li><li>The model shows a similar gust with an R44. It rolls less than the real R66 did.</li></ul>`,
    acts: [['kt:115', '115 kt'], ['kt:65', '65 kt'], ['view:back', 'Back'], ['view:side', 'Side'], ['rate:0.25', 'Quarter speed']],
    x: 'Fast, light, turbulent air: three risk factors at once. The accident report (ATSB) names the <b>high airspeed</b>, about 45 kt more than recommended for such air, the <b>left cyclic</b> and the one-sided tailplane.',
    q: { q: 'Which combination makes low-g with loss of control most likely?', a: ['Light, fast and in turbulence', 'Heavy, slow and in smooth air', 'Heavy, in the hover', 'Light, on the ground at idle'], c: 0, why: 'Each of the three makes the load factor drop further or the roll faster.' } },
  { t: 'React yourself', s: 'In slow motion', labels: ['Bank', 'Rotor gone', 'Blade meets the tail boom'], set: { kind: 'push', react: 'none', view: 'back' },
    b: `<p>Take the cyclic. The push comes at a moment you do not know. <b>First aft, then level.</b> Quarter speed at first, then try it faster.</p><p>Arrow <b>down</b> or pull the pad down: stick aft. Left and right: bank.</p>${CV('bank', 'Bank over time')}<p><b>Never practise this in a real helicopter.</b> Low-g exercises in flight are prohibited.</p>`,
    acts: [['hand:push', 'Take the cyclic'], ['hand:climb', 'After a pull-up'], ['tab:fly', 'More settings']],
    x: 'Low-g demonstrations in flight are <b>prohibited</b> for R22, R44 and R66. Train the recognition on the ground.',
    q: { q: 'How should low-g recovery be trained?', a: ['On the ground, by discussion or simulator', 'Solo, at a safe height', 'With an instructor below 500 ft', 'During every check flight'], c: 0, why: 'Several crews died while practising it. The manuals prohibit it.' } },
  { t: 'All together', s: 'What stays in the head', labels: ['Bank', 'Rotor thrust'], set: { kind: 'push', react: 'aft', delay: 0.25, view: 'back', force: 'lift' },
    b: `<table class="res"><tr><td>Cause</td><td>Forward push, pushover, turbulence</td></tr><tr><td>Sign</td><td>Light in the seat, then right roll</td></tr><tr><td>Why</td><td>No thrust, no control. Tail rotor above the CG</td></tr><tr><td>Wrong</td><td>Left cyclic: mast bumping</td></tr><tr><td>Right</td><td>Gently aft, then level the roll</td></tr><tr><td>Avoid</td><td>Slow down, smooth inputs, collective for the descent</td></tr></table>`,
    acts: [['react:aft', 'Gently aft'], ['react:left', 'Left cyclic'], ['react:none', 'No reaction'], ['tab:practice', 'Practice']],
    x: '<b>Aft, load, then roll.</b> And best of all: never let the rotor unload.',
    q: { q: 'Put the low-g recovery in the right order.', a: ['Aft cyclic, rotor loaded, then level the bank', 'Level the bank, then aft cyclic', 'Collective up, then left cyclic', 'Left pedal, then forward cyclic'], c: 0, why: 'Thrust first. Everything else depends on it.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'low-g', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const sek = (a, b) => a === undefined || b === undefined ? 'not at all' : (b - a).toFixed(1) + ' s';
function lesVal(k) {
  const h = S.h, R = FL, grad = v => Math.round(Math.abs(v)) + '°', lage = o => getFlight(flOpt(o));
  switch (k) {
    case 'n': return n1(h.n) + ' g'; case 'gmin': return n1(R.gMin) + ' g'; case 'ghv': return n1(lage({ mass: 1100 }).gMin) + ' g'; case 'ctl': return Math.max(0, Math.round(100 * wirkung(S.heli, h.n) / wirkung(S.heli, 1))) + '%'; case 'ph': return rollT(h.ph); case 'te': return grad(h.te);
    case 'phm': return grad(R.phm); case 'kt': return S.kt + ' kt'; case 'delay': return S.delay.toFixed(1) + ' s'; case 'loss': return fmt(Math.round(R.loss / FTM / 10) * 10) + ' ft'; case 'rpm': return Math.round(ART[S.heli].Om * 60 / TAU / 10) * 10 + ' rpm';
    case 'phold': case 'phnew': return grad(nach(flOpt({ stab: k === 'phold' ? 'old' : 'new' }), 2.5, 'ph') / DEG); case 'tbump': return R.end === 'bump' ? sek(R.M.on, R.M.end) : 'no contact'; case 'tstick': return R.end === 'bump' ? sek(R.M.re, R.M.end) : 'no contact';
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); setLage(s); S.play = !s.halt; curFlight(); startAt(t0Of()); go(S.view); syncUi(); }
// Knöpfe: «view:…», «kind:…», «react:…», «stab:…», «heli:…», «kt:…», «amp:…», «mass:kg», «delay:s», «rate:…», «at:Zeitpunkt» (springt dorthin und hält an), «play:1», «hand:Lage», «tab:…»
const TXTK = ['kind', 'react', 'stab', 'heli'];
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'rate') { S.rate = n; syncUi(); return; } if (k === 'hand') { handOn(v); return; } if (k === 'tab') { Rahmen.show(v, true); return; }
  if (S.hand) handOff(); if (k === 'at') { S.play = false; startAt(moment(v)); syncUi(); return; } if (k === 'play') { S.play = !S.play; if (S.play && S.t >= flEnd() - 0.02) startAt(t0Of()); syncUi(); return; }
  if (k === 'kind') { const g = v === 'gust'; if (g !== (S.kind === 'gust')) S.amp = g ? 30 : 8; } S[k] = TXTK.includes(k) ? v : n; curFlight(); startAt(t0Of()); S.play = !S.halt; go(S.view, true); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') return false; if (k === 'at') return !S.play && Math.abs(S.t - moment(v)) < 0.03; if (k === 'play') return S.play; if (k === 'hand') return S.hand === v; return TXTK.includes(k) || k === 'view' ? S[k] === v : S[k] === +v;
}
