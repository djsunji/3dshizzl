// Lektionen: jede setzt Flug, Anzeigen und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const VAL = k => `<b><span data-v="${k}"></span></b>`;
const SINK = [['fpm:0', 'Level'], ['fpm:300', '300 ft/min'], ['fpm:600', '600 ft/min'], ['fpm:1000', '1,000 ft/min']];
const LESSONS = [
  { g: 'What you hear' },
  { t: 'Four sounds, one helicopter', s: 'Who makes the noise', labels: ['Loudest direction', 'Flight direction'], set: { kt: 80, wake: false, dome: true, view: 'side' },
    b: `<p>An R44 cruises at 80 kt. The bowl under it shows how loud it is in <b>every direction</b>, 150 m away. Its sound has four parts.</p>${CV('src', 'Level of the four sound sources')}<ul><li>Tap a part to see only its own bowl.</li></ul>`,
    acts: [['solo:', 'All'], ['solo:base', 'Rotor, steady'], ['solo:tail', 'Tail rotor'], ['solo:bvi', 'Blade slap'], ['solo:hsi', 'High speed'], ['ton:1', 'Sound on'], ['ton:0', 'Sound off']],
    x: 'Steady rotor noise has two parts. <b>Loading noise</b> comes from lift and drag and is strongest <b>below</b>. <b>Thickness noise</b> comes from the blade pushing air aside and is strongest <b>in the plane of the rotor</b>.',
    q: { q: 'Which part of the rotor noise is strongest directly below the helicopter?', a: ['Loading noise from the lift of the blades', 'Thickness noise', 'High-speed impulsive noise', 'Noise from the air intakes only'], c: 0, why: 'Lift pushes the air down, so its sound goes mostly downwards. Thickness and high-speed noise stay near the rotor plane.' } },
  { t: 'The beat of the blades', s: 'Blade passing frequency', labels: [], set: { kt: 40, wake: false, hits: false, beat: true, view: 'top', rate: 40 },
    b: `<p>Each blade sends out one pressure wave per turn. This rotor makes ${VAL('bpf')} beats per second. The rings grow with the <b>speed of sound</b>, in the same slow motion as the blades.</p><ul><li>Two blades give a slow chop. Five blades beat so fast that it becomes a hum.</li></ul>`,
    acts: [['head:r44', 'R44, 2 blades'], ['head:h125', 'H125, 3 blades'], ['head:h145', 'H145, 5 blades'], ['ton:1', 'Sound on'], ['ton:0', 'Sound off']],
    x: '<b>Blade passing frequency</b> = number of blades × revolutions per second. An R44 at 408 RPM: 2 × 6.8 = 13.6 per second.',
    q: { q: 'A 3-blade rotor turns at 390 RPM. Blade passing frequency?', a: ['19.5 per second', '6.5 per second', '130 per second', '39 per second'], c: 0, why: '390 ÷ 60 = 6.5 turns per second, times 3 blades = 19.5.' } },
  { t: 'The tail rotor', s: 'The whine behind', labels: ['Loudest direction'], set: { kt: 80, wake: false, dome: true, solo: 'tail', view: 'behind' },
    b: `<p>The tail rotor is small and turns fast. In the R44 its two blades pass about <b>81 times per second</b>, six times as often as those of the main rotor. The ear hears a <b>higher tone</b>.</p><ul><li>The sound here plays the tail rotor alone.</li></ul>`,
    acts: [['head:r44', 'R44, open'], ['head:h125', 'H125, open'], ['head:h145', 'H145, Fenestron'], ['ton:1', 'Sound on'], ['ton:0', 'Sound off']],
    x: 'Higher tones lose more on their way through the air. A <b>Fenestron</b> sounds high and fades quickly with distance. The deep beat of a main rotor carries far.',
    q: { q: 'Why does the main rotor carry further than the tail rotor?', a: ['Low tones are weakened less by the air', 'It is always the louder source close by', 'Its sound travels faster', 'The tail boom blocks the tail rotor'], c: 0, why: 'All tones travel at the same speed, but the air swallows high tones first.' } },
  { t: 'Every tip leaves a vortex', s: 'The wake of a rotor', labels: ['Tip vortex', 'Flight direction'], set: { kt: 60, near: false, hits: false, view: 'rotor' },
    b: `<p>Under the blade the pressure is higher than above it. At the tip the air rolls round the end and leaves a <b>tip vortex</b>, like at a wing. Because the blade turns, the vortex is laid down as a <b>coil</b>.</p><ul><li>More airspeed pulls the coil apart. Try the hover and 100 kt.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:30', '30 kt'], ['kt:60', '60 kt'], ['kt:100', '100 kt'], ['view:top', 'Top'], ['view:side', 'Side']],
    x: '<b>Tip vortices</b> come from the pressure difference between the two sides of the blade. They cause induced drag, and they are the raw material of blade slap.',
    q: { q: 'What causes a blade tip vortex?', a: ['Air flowing from the high pressure below to the low pressure above the tip', 'The downwash hitting the ground', 'The torque of the main rotor', 'Shock waves on the advancing blade'], c: 0, why: 'It is the same effect as at the wing tip of an aeroplane.' } },
  { g: 'A blade meets a vortex' },
  { t: 'Cruise: the wake sinks away', s: 'Why level flight is quieter', labels: ['Old vortices', 'Flight direction'], set: { kt: 100, view: 'side' },
    b: `<p>In cruise the disc leans forward and air flows <b>down through it</b>. The old vortices drop below the rotor before the next blade arrives. The coil stays blue.</p><ul><li><b>Red</b> marks a vortex that is close enough to be hit.</li></ul>`,
    acts: [['kt:60', '60 kt'], ['kt:80', '80 kt'], ['kt:100', '100 kt'], ['kt:120', '120 kt'], ['view:side', 'Side'], ['view:rotor', 'Rotor']],
    x: 'Two things push the vortices down: the <b>induced flow</b> of the rotor and the <b>forward tilt</b> of the disc in fast flight.',
    q: { q: 'Why is there little blade slap in fast level flight?', a: ['The vortices are carried down and away from the disc', 'The blades make no vortices at high speed', 'The rotor turns slower', 'The sound is left behind the helicopter'], c: 0, why: 'The blades still leave vortices, but they pass well below the next blade.' } },
  { t: 'Descent: the wake stays', s: 'Flying in your own coil', labels: ['Blade slap', 'Old vortices'], set: { kt: 60, fpm: 600, view: 'side' },
    b: `<p>Now the R44 descends at 600 ft/min and 60 kt. Air comes from below and <b>cancels the downwash</b>. The vortices stay at the height of the blades, and the coil turns red.</p><ul><li>Go through the four steps. At 1,000 ft/min the coil is <b>above</b> the disc.</li></ul>`,
    acts: SINK,
    x: 'Blade slap has a technical name: <b>blade-vortex interaction (BVI)</b>. It is typical for a <b>descent with little power</b> at moderate speed.',
    q: { q: 'In which flight condition is blade slap most likely?', a: ['Shallow powered descent at moderate airspeed', 'Fast level cruise', 'Vertical climb', 'Steep autorotation'], c: 0, why: 'There the flow through the disc is close to zero and the vortices stay in the plane of the blades.' } },
  { t: 'The hit', s: 'On the blade', labels: ['Hit'], set: { kt: 60, fpm: 600, view: 'blade', rate: 60 },
    b: `<p>You ride on a blade. On one side of a vortex the air goes up, on the other side down. The <b>angle of attack jumps</b> within a few milliseconds, and so does the lift.</p>${CV('jump', 'Change of angle of attack round one turn')}<ul><li>Each sharp step is a hit. A sudden change of lift is a <b>bang</b>.</li></ul>`,
    acts: [['ps:hit', 'Stop at a hit'], ['ps:-1', 'Keep turning'], ['fpm:0', 'Level flight'], ['fpm:600', '600 ft/min'], ['view:blade', 'On the blade'], ['view:top', 'Top']],
    x: 'What matters for the noise is not how much lift there is, but <b>how fast it changes</b>.',
    q: { q: 'What produces the bang of a blade-vortex interaction?', a: ['A very fast change of lift on the blade', 'The blade touching the airframe', 'The engine exhaust', 'A high steady lift'], c: 0, why: 'A steady force makes a soft tone. A sudden change of force radiates a sharp pulse.' } },
  { t: 'Side by side is loudest', s: 'Parallel hits', labels: ['Blade slap', 'Weaker hit', 'Advancing side'], set: { kt: 60, fpm: 600, view: 'top', rate: 60 },
    b: `<p>Look from above. Over the right rear a blade lies almost <b>parallel</b> to an old vortex and meets it with a <b>large part of its length at once</b>. All these small bangs add up.</p><ul><li>Where blade and vortex cross like scissors, only one point is hit at a time. That is much quieter.</li></ul>`,
    acts: [['ps:hit', 'Parallel hit'], ['ps:67', 'Crossing'], ['ps:302', 'Retreating side'], ['ps:-1', 'Keep turning']],
    x: 'The loudest hits happen on the <b>advancing side</b>: the blade is nearly parallel to the vortex and also meets the <b>fastest air</b>.',
    q: { q: 'Why is a parallel blade-vortex interaction so loud?', a: ['A large part of the blade is hit at the same moment', 'The vortex is stronger there', 'The blade stops for a moment', 'The tail rotor hits it as well'], c: 0, why: 'The pulses from all parts of the blade leave together and arrive together.' } },
  { t: 'A few centimetres decide', s: 'Miss distance', labels: ['Blade slap'], set: { kt: 60, fpm: 600, view: 'behind' },
    b: `<p>The strongest hit passes the blade at ${VAL('miss')}. The noise at 150 m is ${VAL('L')}. Change the descent in small steps and watch both.</p>${CV('cut', 'Noise over the rate of descent')}<ul><li>Tap the diagram to set the descent.</li></ul>`,
    acts: [['fpm:200', '200 ft/min'], ['fpm:400', '400 ft/min'], ['fpm:600', '600 ft/min'], ['fpm:800', '800 ft/min'], ['fpm:1000', '1,000 ft/min']],
    x: 'Gusts and small control movements shift the vortices too. That is why the slap often <b>comes and goes</b> during an approach.',
    q: { q: 'What does "miss distance" mean here?', a: ['The distance at which a blade passes a tip vortex', 'The distance between rotor and tail boom', 'The distance to the landing site', 'The distance between two blades'], c: 0, why: 'The smaller it is, the stronger the jump of lift.' } },
  { t: 'Where the bang goes', s: 'Forward and down', labels: ['Loudest direction', 'Blade slap'], set: { kt: 60, fpm: 600, wave: true, dome: true, solo: 'bvi', view: 'rotor', rate: 60 },
    b: `<p>The orange shells are the pressure waves of single hits. They are strongest <b>ahead of the helicopter and below it, towards the advancing side</b>. So people hear you <b>before</b> you arrive.</p>`,
    acts: [['view:rotor', 'Rotor'], ['view:side', 'Side'], ['view:behind', 'Behind'], ['view:top', 'Top'], ['dome:0', 'Hide the bowl'], ['dome:1', 'Show the bowl']],
    x: 'Some pilots <b>cannot hear</b> their own blade slap well in the cockpit. Silence in the headset is no proof of a quiet approach.',
    q: { q: 'Where is blade slap of the main rotor loudest on the ground?', a: ['Ahead of the helicopter, towards the advancing side', 'Directly behind the tail', 'Only directly below', 'Towards the retreating side and behind'], c: 0, why: 'The parallel hits on the advancing side radiate forwards and down.' } },
  { t: 'The other way round', s: 'H125: clockwise rotor', labels: ['Loudest direction', 'Advancing side', 'Blade slap'], set: { head: 'h125', kt: 65, fpm: 600, dome: true, view: 'behind' },
    b: `<p>The H125 rotor turns <b>clockwise</b> seen from above. Its advancing side is on the <b>left</b>, so everything is mirrored: the hits and the loud direction.</p>`,
    acts: [['head:h125', 'H125'], ['head:r44', 'R44'], ['view:behind', 'Behind'], ['view:top', 'Top']],
    x: 'Rotor <b>counter-clockwise</b> (Robinson, Bell, Sikorsky, H145): advancing blade on the <b>right</b>. Rotor <b>clockwise</b> (H125): advancing blade on the <b>left</b>.',
    q: { q: 'An H125 flies past two houses, one on each side at the same distance. It slaps. Which house hears more of the main rotor?', a: ['The house on the left', 'The house on the right', 'Both the same', 'Neither'], c: 0, why: 'Its advancing side is the left one.' } },
  { g: 'When it slaps' },
  { t: 'The map of the noise', s: 'Airspeed against descent', labels: ['Blade slap'], set: { kt: 60, fpm: 600, view: 'side' },
    b: `<p>Every point is one flight condition of the R44. <b>Red is loud.</b> The red island is the blade slap. Tap anywhere to fly there.</p>${CV('egg', 'Noise over airspeed and rate of descent')}<ul><li>Find a way from 100 kt level to a slow descent that goes <b>round</b> the island.</li></ul>`,
    acts: [['fly:100,0', 'Cruise'], ['fly:70,300', 'Shallow'], ['fly:60,600', 'Normal'], ['fly:60,1000', 'Steep'], ['fly:60,-500', 'Climb']],
    x: 'Pilots call this diagram the <b>fried egg</b>. Many light helicopters slap most at about 50 to 80 kt and 300 to 700 ft/min. The exact place depends on the type.',
    q: { q: 'You hear blade slap in a 500 ft/min descent at 65 kt. Which change helps, if it is safe?', a: ['A clearly higher or a clearly lower rate of descent', 'Holding exactly this condition', 'A steep turn', 'Raising the RPM above the limit'], c: 0, why: 'Either way the vortices leave the plane of the blades. Steeper also keeps you higher above the houses.' } },
  { t: 'Slowing down counts as descent', s: 'Deceleration', labels: ['Blade slap', 'Old vortices'], set: { kt: 60, fpm: 0, dec: 1, view: 'side' },
    b: `<p>To slow down you tilt the disc <b>back</b>. Then the air meets it from below, just like in a descent. Losing 1 kt per second acts like a path <b>3° steeper</b>.</p>${CV('egg', 'Noise over airspeed and rate of descent')}<ul><li>White dot: the real descent. Red dot: what the rotor feels.</li></ul>`,
    acts: [['dec:0', 'Steady speed'], ['dec:1', 'Lose 1 kt/s'], ['dec:2', 'Lose 2 kt/s'], ['fpm:0', 'Level'], ['fpm:600', '600 ft/min']],
    x: 'Slowing down in level flight can <b>start</b> the slap. Slowing down in a descent that already slaps can <b>end</b> it, because the rotor feels an even steeper path.',
    q: { q: 'What does a deceleration of 0.1 g mean for the rotor?', a: ['The same as a flight path about 6° steeper', 'The same as a climb', 'Nothing, only the airspeed changes', 'A higher tip speed'], c: 0, why: 'The disc tilts back by about 0.1 rad, that is 5.7°.' } },
  { t: 'Turns', s: 'More lift, stronger vortices', labels: ['Loudest direction'], set: { kt: 65, fpm: 500, bank: 30, dome: true, view: 'behind' },
    b: `<p>In a turn the blades carry more than the weight, here ${VAL('n')} times. Stronger lift means <b>stronger vortices</b>. The bowl also <b>banks with the helicopter</b>.</p><ul><li>Bank right, towards the advancing side: the loud side points at the ground. Bank left: it points at the horizon.</li></ul>`,
    acts: [['bank:-30', '30° left'], ['bank:0', 'Straight'], ['bank:30', '30° right'], ['fpm:0', 'Level'], ['fpm:500', '500 ft/min'], ['head:r44', 'R44'], ['head:h125', 'H125']],
    x: 'Fly Neighborly advice: turn <b>away from the advancing blade</b>, and turn <b>level</b> rather than descending. With a counter-clockwise rotor that is a turn to the <b>left</b>.',
    q: { q: 'Counter-clockwise rotor. Which turn is usually the quietest for people on the ground?', a: ['A level turn to the left', 'A descending turn to the right', 'A descending turn to the left', 'A tight turn to the right'], c: 0, why: 'Away from the advancing blade, without descending and without a high load.' } },
  { g: 'High-speed noise' },
  { t: 'The fastest tip', s: 'Close to the speed of sound', labels: ['Fastest tip', 'Advancing side'], set: { head: 'h125', kt: 130, wave: true, wake: false, view: 'top', rate: 60 },
    b: `<p>At the advancing tip, rotation and airspeed <b>add up</b>. This H125 reaches Mach ${VAL('mach')}. The violet waves leave from there, straight <b>ahead</b>.</p>${CV('mach', 'Mach number of the advancing tip over airspeed')}`,
    acts: [['kt:80', '80 kt'], ['kt:110', '110 kt'], ['kt:130', '130 kt'], ['kt:140', '140 kt'], ['ton:1', 'Sound on'], ['ton:0', 'Sound off']],
    x: 'Tip Mach number = (tip speed from rotation + airspeed) ÷ speed of sound. <b>Compressibility</b> at the advancing tip limits the top speed, just like the stall of the retreating blade.',
    q: { q: 'Tip speed 218 m/s, airspeed 67 m/s, speed of sound 340 m/s. Mach number of the advancing tip?', a: ['0.84', '0.64', '0.44', '0.97'], c: 0, why: '(218 + 67) ÷ 340 = 0.84. The retreating tip only has (218 − 67) ÷ 340 = 0.44.' } },
  { t: 'A cold day is louder', s: 'Temperature and Mach', labels: ['Loudest direction', 'Fastest tip'], set: { head: 'h125', kt: 140, T: -20, dome: true, solo: 'hsi', wake: false, view: 'side' },
    b: `<p>In cold air sound is slower: ${VAL('a')} now. The same tip speed is then a <b>higher Mach number</b>, ${VAL('mach')}. Shock waves form at the tip and reach out into the air.</p>${CV('mach', 'Mach number of the advancing tip over airspeed')}`,
    acts: [['T:35', '35 °C'], ['T:15', '15 °C'], ['T:-20', '−20 °C'], ['kt:110', '110 kt'], ['kt:140', '140 kt']],
    x: '<b>High-speed impulsive noise</b> stays near the plane of the rotor and runs far ahead. It grows steeply with the tip Mach number. Flying <b>slower</b> helps at once.',
    q: { q: 'Same airspeed and RPM, but the air is much colder. The Mach number of the advancing tip', a: ['increases', 'decreases', 'stays the same', 'becomes zero'], c: 0, why: 'The speed of sound falls with temperature, so the ratio rises.' } },
  { t: 'Two different bangs', s: 'Slap or speed?', labels: ['Loudest direction', 'Blade slap', 'Fastest tip'], set: { head: 'h125', kt: 65, fpm: 600, dome: true, view: 'side' },
    b: `<p>Both sound like chopping, but they need <b>opposite</b> cures. Compare the pressure at the ground.</p>${CV('pulse', 'Sound pressure over one turn')}<ul><li>Slap: narrow spikes, down and ahead, in a descent. High speed: broader pulses, level and ahead, in fast flight.</li></ul>`,
    acts: [['fly:65,600', 'Slap'], ['fast:1', 'High speed'], ['fly:80,0', 'Quiet cruise'], ['ton:1', 'Sound on'], ['ton:0', 'Sound off']],
    x: 'Slap: change the <b>rate of descent</b>. High-speed noise: reduce <b>airspeed</b>.',
    q: { q: 'A helicopter chops loudly in level flight at 140 kt on a freezing day. The most likely reason?', a: ['High Mach number at the advancing tip', 'Blade-vortex interaction', 'Vortex ring state', 'Ground resonance'], c: 0, why: 'Fast, cold and level: compressibility at the advancing tip.' } },
  { t: 'Quieter rotors', s: 'What designers can do', labels: ['Blade slap'], set: { head: 'h145', kt: 65, fpm: 500, wave: true, view: 'rotor', rate: 60 },
    b: `<p>The H145 has <b>five blades</b>. Each carries less, so each vortex is weaker for its size. The beat is ${VAL('bpf')} per second and sounds smoother.</p><ul><li><b>Lower tip speed</b> is the strongest tool, but it costs lift and kinetic energy for an autorotation.</li><li><b>Swept or curved tips</b> meet the vortex bit by bit instead of all at once.</li></ul>`,
    acts: [['head:r44', '2 blades'], ['head:h125', '3 blades'], ['head:h145', '5 blades'], ['view:top', 'Top'], ['ton:1', 'Sound on'], ['ton:0', 'Sound off']],
    x: 'The <b>Blue Edge</b> blade of the Airbus H160 is bent forward and then back. It is never parallel to a vortex over its whole length. Airbus gives 3 to 4 dB less noise.',
    q: { q: 'How does a double-swept blade reduce blade slap?', a: ['It meets the vortex bit by bit, not over its whole length at once', 'It makes no tip vortex', 'It turns faster', 'It keeps the vortex inside the hub'], c: 0, why: 'The small pulses are spread out in time and no longer add up.' } },
  { g: 'Flying quietly' },
  { t: 'Fly higher', s: 'Distance is the best cure', labels: ['Village', 'Helicopter'], set: { kind: 'over', ft: 500, view: 'side', from: 38 },
    b: `<p>The R44 crosses a village. The colours on the ground show the <b>loudest moment</b> at each place. At the house it is ${VAL('max')}.</p>${CV('dist', 'Noise over height')}`,
    acts: [['ft:500', '500 ft'], ['ft:1000', '1,000 ft'], ['ft:2000', '2,000 ft'], ['view:map', 'Map'], ['view:house', 'From the house']],
    x: 'Doubling the distance takes away about <b>6 to 8 dB</b>. The FAA recommends at least <b>2,000 ft</b> above noise-sensitive areas (AC 91-36D).',
    q: { q: 'A helicopter overhead at 500 ft makes 74 dB(A). About how much at 1,000 ft?', a: ['67 dB(A)', '37 dB(A)', '73 dB(A)', '80 dB(A)'], c: 0, why: 'Twice the distance: 6 dB less from spreading, plus a little that the air absorbs.' } },
  { t: 'A shallow approach', s: '3° over the village', labels: ['Village', 'Helicopter'], set: { kind: 'app', path: 'flat', view: 'side', from: 138 },
    b: `<p>Approach at 3°. The R44 is only about <b>400 ft</b> above the houses, and it is close to the slap. The path is <b>pink</b> where it slaps. The house gets ${VAL('max')}.</p>${CV('flug', 'Height, airspeed and noise at the house over time')}`,
    acts: [['re:0', 'From the start'], ['re:v', 'Near the village'], ['view:map', 'Map'], ['view:side', 'Side'], ['view:house', 'From the house']],
    x: 'Two effects add up in a shallow approach: <b>less height</b> and <b>blade slap</b>.',
    q: { q: 'Why is a shallow approach so noisy for people below?', a: ['The helicopter is lower and may stay in the blade slap range', 'The rotor turns faster', 'The engine needs full power', 'The tail rotor stops'], c: 0, why: 'Low for a long time, and the vortices stay near the disc.' } },
  { t: 'Steeper is quieter', s: '3°, 6° or 9°', labels: ['Village', 'Landing site', 'Helicopter'], set: { kind: 'app', path: 'steep', view: 'map', from: 60 },
    b: `<p>Same helicopter, same landing site. Only the path changes. Louder than 75 dB(A): ${VAL('km')}. At the house: ${VAL('max')}.</p>${CV('flug', 'Height, airspeed and noise at the house over time')}`,
    acts: [['path:flat', '3°'], ['path:norm', '6°'], ['path:steep', '9°'], ['view:map', 'Map'], ['view:side', 'Side'], ['view:house', 'From the house']],
    x: 'Fly Neighborly advice: a glide path <b>a few degrees steeper</b> than normal. For the AS350 B3 the guide lists about 60 kt and 1,000 ft/min, roughly 9°.',
    q: { q: 'What does a 9° approach do compared with 6° at the same airspeed?', a: ['It stays higher for longer and moves the vortices above the disc', 'It needs a lower rate of descent', 'It keeps the rotor in its own vortices', 'It makes the footprint longer'], c: 0, why: 'More height, less slap, and a smaller loud area.' } },
  { t: 'Turning over houses', s: 'Which way round?', labels: ['Village', 'Helicopter'], set: { kind: 'turn', side: 'R', view: 'map', from: 12 },
    b: `<p>A half turn above the village, in a descent. Compare left and right, and then a level turn. At the house: ${VAL('max')}.</p>${CV('flug', 'Height, airspeed and noise at the house over time')}`,
    acts: [['turn:R', 'Right, descending'], ['turn:L', 'Left, descending'], ['turn:V', 'Left, level'], ['head:r44', 'R44'], ['head:h125', 'H125'], ['view:map', 'Map'], ['view:chase', 'Follow']],
    x: 'NASA and FAA flight tests with eight to ten helicopter types gave the same order: <b>level turns are quieter than descending turns</b>, and in a descent turning away from the advancing blade is quieter.',
    q: { q: 'You must turn over a village. What is best for noise?', a: ['A level, gentle turn away from the advancing blade', 'A tight descending turn', 'A decelerating turn towards the advancing blade', 'A series of quick reversals'], c: 0, why: 'Low load, no descent, and the loud side points away from the ground.' } },
  { t: 'Listen from the house', s: 'You hear it before you see it', labels: ['Helicopter'], set: { kind: 'app', path: 'norm', view: 'house', from: 55 },
    b: `<p>You stand beside the microphone. Turn the <b>sound on</b> and wait. Level now: ${VAL('Lh')}. The sound arrives late: the helicopter is ${VAL('d')} away, so what you hear is ${VAL('late')} old.</p>${CV('src', 'Level of the four sound sources at the house')}`,
    acts: [['ton:1', 'Sound on'], ['ton:0', 'Sound off'], ['path:flat', '3°'], ['path:norm', '6°'], ['path:steep', '9°'], ['re:v', 'Near the village']],
    x: 'Impulsive noise annoys more than a steady sound of the same level. The meter shows dB(A), the ear reacts to the <b>bangs</b>.',
    q: { q: 'Sound travels about 340 m per second. A helicopter is 1,700 m away. How old is the sound you hear?', a: ['5 s', '2 s', '0.2 s', '17 s'], c: 0, why: '1,700 ÷ 340 = 5 s.' } },
  { t: 'Safety comes first', s: 'Limits of the quiet approach', labels: ['Old vortices'], set: { kt: 30, fpm: 1000, view: 'side' },
    b: `<p>A steep path is quiet, but not at <b>low speed</b>. Here the R44 sinks at 1,000 ft/min with only 30 kt. Its vortices pile up around the disc.</p><ul><li>Keep the airspeed until the sink rate is small.</li><li>Wind, obstacles, performance and the height-velocity diagram decide first. Noise comes after them.</li></ul>`,
    acts: [['fly:30,1000', 'Too slow'], ['fly:60,1000', 'Quiet and safe'], ['fly:60,600', 'Loud'], ['view:side', 'Side'], ['view:rotor', 'Rotor']],
    x: 'High sink rate, low airspeed and power applied lead to the <b>vortex ring state</b>. Quiet flying never means entering that range.',
    q: { q: 'Which limit must you respect when you fly a steeper approach for noise reasons?', a: ['Do not combine a high rate of descent with very low airspeed', 'Do not fly above 500 ft', 'Do not use the collective', 'Do not fly into the wind'], c: 0, why: 'That is the way into the vortex ring state.' } },
  { t: 'The quiet pilot', s: 'Summary', labels: ['Blade slap', 'Loudest direction'], set: { kt: 60, fpm: 1000, dome: true, wave: true, view: 'rotor' },
    b: `<p>One rotor, two bangs and a handful of cures.</p>${CV('egg', 'Noise over airspeed and rate of descent')}<ul><li><b>Cruise</b>: high, and not faster than needed.</li><li><b>Descent</b>: a little steeper, slow down late and briskly.</li><li><b>Turns</b>: level, gentle, away from the advancing blade.</li><li><b>Route</b>: keep noise-sensitive places away from your advancing side.</li></ul>`,
    acts: [['fly:100,0', 'Cruise'], ['fly:60,600', 'Slap'], ['fly:60,1000', 'Steep and quiet'], ['view:top', 'Top'], ['view:side', 'Side']],
    x: 'Remember the pair: <b>vortex hit</b> = blade slap in the descent. <b>Mach number</b> = high-speed noise at the advancing tip.',
    q: { q: 'Which pair is correct?', a: ['Blade slap: tip vortices in a descent. High-speed noise: Mach number of the advancing tip', 'Blade slap: Mach number. High-speed noise: tip vortices', 'Both come from the engine', 'Both come from the retreating blade stall'], c: 0, why: 'Different causes, different cures.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'blade-slap', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const cmT = m => m < 0.995 ? Math.round(m * 100) + ' cm' : f1(m) + ' m';
function lesVal(k) {
  const c = CN; if (!c) return ''; switch (k) {
    case 'bpf': return f1(bpf(HX())); case 'miss': return c.u && c.u.EV[0] && c.u.EV[0].s > 0.12 ? cmT(c.u.hm) : 'more than 30 cm'; case 'L': return Math.round(c.L) + ' dB(A)'; case 'n': return c.n.toFixed(2); case 'mach': return c.Mat.toFixed(2); case 'a': return Math.round(schall(S.T)) + ' m/s';
  }
  if (!FL || disc()) return ''; const d = HC.distanceTo(WP.set(MIC.x, MIC.y, MIC.z)); switch (k) { case 'max': return 'up to ' + Math.round(FL.max) + ' dB(A)'; case 'km': return FL.km75 < 0.02 ? 'nowhere' : f1(FL.km75) + ' km²'; case 'Lh': return Math.round(H0.Lh) + ' dB(A)'; case 'd': return fmt(rund(d, 10)) + ' m'; case 'late': return f1(d / schall(S.T)) + ' s'; } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) { S.les = false; return; } quizOff(); setzen(lessonItems[k].set); S.les = true; go(S.view, !lastAnchor); syncUi(); }
// Knöpfe: view, kt, fpm, fly (Fahrt, Sinken), fast, dec, bank, T, head, dome, solo, wave, ps (Blatt anhalten, -1 dreht weiter), path, turn, ft, re (0 von vorn, v vor dem Dorf), ton
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, wieder = () => { const t = S.from; neuFlug(); startAt(t || 0); };
  switch (k) {
    case 'view': go(v); break; case 'kt': case 'fpm': case 'dec': case 'bank': case 'T': S[k] = n; break; case 'fly': [S.kt, S.fpm] = v.split(',').map(Number); S.dec = S.bank = 0; S.T = 15; break; case 'fast': S.kt = 140; S.fpm = 0; S.T = -20; break;
    case 'head': S.head = v; if (disc()) go(S.view, true); else { wieder(); go(S.view, true); } break; case 'dome': case 'wave': S[k] = v === '1'; break; case 'solo': S.solo = v; S.hits = v === '' || v === 'bvi'; break; case 'ton': S.ton = v === '1'; if (S.ton) { S.play = true; S.ps = null; } break;
    case 'ps': if (v === 'hit') { const e = CN && evA(); halte(e ? e.p : 38 * DEG); } else if (n < 0) { S.ps = null; S.play = true; } else halte(n * DEG); break; case 'path': S.path = v; S.from = { flat: 138, norm: 55, steep: 50 }[v]; wieder(); if (S.view !== 'map' && S.view !== 'house') go(S.view, true); break; case 'turn': S.side = v === 'R' ? 'R' : 'L'; S.lev = v === 'V'; wieder(); go(S.view, true); break; case 'ft': S.ft = n; wieder(); if (S.view !== 'map') go(S.view, true); break;
    case 're': startAt(v === 'v' ? Math.max(0, (FL.M.vill || 20) - 14) : 0); S.play = true; if (S.view !== 'map') go(S.view, true); break;
  }
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) { case 'view': case 'head': case 'path': return S[k] === v; case 'solo': return (S.solo || '') === v; case 'kt': case 'fpm': case 'dec': case 'bank': case 'T': case 'ft': return S[k] === n; case 'fly': return v === S.kt + ',' + S.fpm && !S.dec && !S.bank; case 'fast': return S.kt === 140 && S.T === -20; case 'dome': case 'wave': case 'ton': return !!S[k] === (v === '1'); case 'ps': if (v === 'hit') { const e = CN && evA(); return !!e && S.ps !== null && Math.abs(S.ps - e.p) < 0.01; } return n < 0 ? S.ps === null : S.ps !== null && Math.abs(S.ps - n * DEG) < 0.01; case 'turn': return S.lev ? v === 'V' : v === S.side; } return false;
}
