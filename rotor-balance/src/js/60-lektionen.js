// Lektionen: jede setzt Hubschrauber, Fehler, Fahrt und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const HEADS4 = [['head:r44', 'R44'], ['head:h125', 'H125'], ['head:uh60', 'UH-60'], ['head:h145', 'H145']];
const VAL = k => `<b><span data-v="${k}"></span></b>`;
const LESSONS = [
  { g: 'What you feel' },
  { t: 'Every shake has a rhythm', s: 'Count it, and you know the source', labels: ['Rotating pull', 'Extra lift'], set: { head: 'r44', fault: 'both', view: 'heli' },
    b: `<p>A helicopter always shakes a little. The useful question is <b>how often</b>. A shake that comes once per rotor turn points to <b>one blade that is different</b> from the others.</p>${CV('spec', 'Strength of each vibration')}<ul><li>Main rotor now: ${VAL('rpm')}, that is ${VAL('hz1')}.</li><li>Show one shake at a time. The movement is drawn far larger than in flight.</li></ul>`,
    acts: [['only:', 'All together'], ['only:lat', 'Sideways'], ['only:vert', 'Up and down'], ['only:n', 'Blade rhythm'], ['only:tail', 'Tail rotor']],
    x: '<b>1/rev</b> (one per rev) means once per turn of the main rotor. <b>N/rev</b> means as often as there are blades: 2/rev for two blades, 3/rev for three.',
    q: { q: 'A vibration appears exactly once per main rotor revolution. What is the likely cause?', a: ['One main rotor blade differs from the others in mass or track', 'A worn engine bearing', 'The normal shake of all blades', 'A tail rotor out of balance'], c: 0, why: 'If all blades were equal, nothing would repeat only once per turn. One odd blade does.' } },
  { t: 'Sideways: the heavy blade', s: 'Mass imbalance, lateral 1/rev', labels: ['Rotating pull', 'Blade 1'], set: { head: 'r44', fault: 'mass', view: 'heli', only: 'lat' },
    b: `<p>Blade 1 is a few grams too heavy at the tip. Centrifugal force pulls harder on it, and this extra pull <b>turns with the rotor</b>. It drags the mast right, forward, left, back.</p><ul><li>Only ${VAL('fault')} too much at the tip gives ${VAL('lat')}.</li><li>The cabin <b>rolls from side to side</b> once per turn, because the pull acts high above the centre of gravity.</li></ul>`,
    acts: [['view:heli', 'Helicopter'], ['view:cabin', 'Cabin'], ['view:top', 'Top'], ['fault:mass', 'Heavy blade'], ['fault:clean', 'Balanced']],
    x: '<b>Lateral</b> 1/rev: think of <b>mass</b>, so rotor <b>balance</b>.',
    q: { q: 'What is the typical cause of a lateral vibration once per revolution?', a: ['A mass imbalance of the main rotor', 'Too little fuel', 'A blade that bends too much in the hover', 'A too high collective setting'], c: 0, why: 'The heavier blade pulls the hub outwards. The direction of the pull turns once per revolution.' } },
  { t: 'Up and down: the high blade', s: 'Out of track, vertical 1/rev', labels: ['Extra lift', 'Blade 1'], set: { head: 'r44', fault: 'track', view: 'heli', only: 'vert', kt: 60 },
    b: `<p>Now blade 1 stands at a slightly larger angle. It lifts more and flies <b>higher</b> than the other one: the rotor is <b>out of track</b>.</p><ul><li>Height difference at the tips: ${VAL('sp')}.</li><li>Each time the strong blade comes past, the nose is lifted: the cabin <b>bounces</b> at ${VAL('vert')}.</li></ul>`,
    acts: [['view:heli', 'Helicopter'], ['view:edge', 'Rotor edge'], ['view:cabin', 'Cabin'], ['fault:track', 'High blade'], ['fault:clean', 'In track']],
    x: '<b>Vertical</b> 1/rev: think of <b>lift</b>, so blade <b>track</b>. Out of track means the tips do not follow the same path.',
    q: { q: 'A vertical vibration once per revolution points to:', a: ['A blade out of track', 'A mass imbalance along the blade', 'A worn tail rotor bearing', 'A low rotor speed'], c: 0, why: 'One blade makes more lift than the others and pulls the helicopter up once per turn.' } },
  { t: 'Tell them apart', s: 'Seat, stick, pedals', labels: ['Lateral sensor', 'Vertical sensor'], set: { head: 'r44', fault: 'mass', view: 'cabin', sens: true },
    b: `<p>Watch the crew. Is it <b>swaying</b> or <b>bouncing</b>? Mechanics use two sensors for the same question: one at the gearbox for sideways, one in the cabin for up and down.</p>${CV('wave', 'Signals of the two sensors')}<ul><li>Sideways ${VAL('lat')}, up and down ${VAL('vert')}.</li></ul>`,
    acts: [['fault:mass', 'Heavy blade'], ['fault:track', 'High blade'], ['fault:both', 'Both'], ['fault:tail', 'Tail rotor']],
    x: 'Main rotor: felt in the <b>whole cabin and the cyclic</b>, slow enough to count. Tail rotor: a fast <b>buzz in the pedals</b>.',
    q: { q: 'You feel a fast buzz in the pedals, too quick to count. Where do you look first?', a: ['At the tail rotor', 'At the main rotor track', 'At the skids', 'At the main rotor tip weights'], c: 0, why: 'High frequency comes from parts that turn fast. The pedals are linked to the tail rotor.' } },
  { t: 'Low, medium, high', s: 'Vibrations in cycles per minute', labels: [], set: { head: 'r44', fault: 'tail', view: 'heli' },
    b: `<p>Handbooks sort vibrations by <b>cycles per minute</b> (cpm). One turn per minute gives one cycle per minute.</p><table class="res"><tr><td>Main rotor, 1/rev</td><td>${VAL('cpm1')}</td></tr><tr><td>Blade rhythm, ${VAL('nrevn')}</td><td>${VAL('cpmn')}</td></tr><tr><td>Tail rotor</td><td>${VAL('cpmt')}</td></tr></table><ul><li><b>Low</b>: about 100 to 500 cpm, main rotor.</li><li><b>Medium</b>: about 1,000 to 2,000 cpm.</li><li><b>High</b>: above 2,000 cpm, engine and, on most types, tail rotor.</li></ul>`,
    acts: HEADS4,
    x: 'Large slow rotor, low frequency. The bigger the helicopter, the slower the rotor: the UH-60 turns at only 258 rpm, so its tail rotor falls into the <b>medium</b> range.',
    q: { q: 'A main rotor turns at 390 rpm. What is the frequency of its 1/rev vibration?', a: ['390 cycles per minute, a low frequency', '1,170 cycles per minute, a medium frequency', '3,900 cycles per minute, a high frequency', '39 cycles per minute'], c: 0, why: 'Once per turn at 390 turns per minute is 390 cycles per minute, or 6.5 Hz.' } },
  { g: 'The shake that is always there' },
  { t: 'As many shakes as blades', s: 'N per rev', labels: [], set: { head: 'r44', fault: 'clean', view: 'heli', only: 'n', kt: 100 },
    b: `<p>This rotor is perfectly balanced and in track, and it still shakes. In forward flight every blade gets more and less lift round the circle, and each one passes its kick on to the hub.</p><ul><li>${VAL('nb')} blades: ${VAL('nb')} kicks per turn, ${VAL('hzn')}.</li><li>Strength now: ${VAL('n')}.</li></ul>`,
    acts: HEADS4,
    x: 'N/rev is <b>inherent</b>. No balancing can remove it. More blades: higher frequency and usually a <b>smaller</b> amplitude.',
    q: { q: 'Which vibration is normal in a healthy four-bladed rotor in cruise?', a: ['4 per revolution', '1 per revolution, lateral', '1 per revolution, vertical', '3 per revolution'], c: 0, why: 'All blades do the same one after the other, so the fuselage feels one kick per blade.' } },
  { t: 'Why only N per rev gets through', s: 'The hub adds up all blades', labels: [], set: { head: 'uh60', fault: 'clean', view: 'top', kt: 100, harm: 3 },
    b: `<p>A single blade shakes 1, 2, 3, 4 and more times per turn. At the hub these forces <b>add up</b>. Try it: most of them cancel.</p>${CV('harm', 'Forces of the blades and their sum')}<ul><li>Only when the rhythm fits the <b>number of blades</b>, all push at the same moment.</li></ul>`,
    acts: [['harm:1', '1×'], ['harm:2', '2×'], ['harm:3', '3×'], ['harm:4', '4×'], ['harm:5', '5×']],
    x: 'The hub is a <b>filter</b>: with N equal blades the vertical forces reach the fuselage only at N, 2N, 3N per rev. If you feel 1/rev, the blades are <b>not equal</b>.',
    q: { q: 'Why does a rotor with equal blades not pass a vertical 1/rev force to the fuselage?', a: ['The forces of the blades cancel at the hub', 'The blades have no lift changes once per turn', 'The skids absorb it', 'The engine governor removes it'], c: 0, why: 'While one blade pushes up, the others push down by the same amount in total.' } },
  { t: 'Shake and airspeed', s: 'Rough at 20 kt, smooth at 60, rough again', labels: [], set: { head: 'r44', fault: 'clean', view: 'heli', only: 'n', kt: 20 },
    b: `<p>The blade rhythm changes with speed. At about 15 to 25 kt the rotor flies through its <b>own tip vortices</b>. At high speed the <b>advancing and retreating</b> sides differ most.</p>${CV('nspeed', 'Vibration against airspeed')}<ul><li>Now: ${VAL('n')} at ${VAL('kt')}.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:20', '20 kt'], ['kt:60', '60 kt'], ['kt:100', '100 kt'], ['kt:120', '120 kt']],
    x: 'A shudder while passing <b>translational lift</b> is normal. A growing low-frequency shake near maximum speed can announce <b>retreating blade stall</b>.',
    q: { q: 'During the approach the helicopter shudders briefly at about 20 kt, then it is smooth again. What was it?', a: ['The normal shake when passing translational lift', 'A blade out of track', 'A tail rotor failure', 'A mass imbalance'], c: 0, why: 'At this speed the tip vortices pass close through the disc. The shake ends as the speed changes.' } },
  { t: 'Swinging weights: UH-60', s: 'The bifilar absorber', labels: ['Bifilar absorber'], set: { head: 'uh60', fault: 'clean', view: 'head', kt: 100, only: 'n' },
    b: `<p>What cannot be removed can be <b>answered</b>. Four weights hang loosely on arms above the rotor head. They swing <b>against</b> the shake and take most of it before it reaches the cabin.</p><ul><li>4/rev in the cabin: ${VAL('n')}.</li><li>Take the absorber off and compare.</li></ul>`,
    acts: [['abs:1', 'With absorber'], ['abs:0', 'Without'], ['view:head', 'Rotor head'], ['view:heli', 'Helicopter']],
    x: 'An absorber treats the <b>N/rev</b>, not the 1/rev. It is no replacement for track and balance.',
    q: { q: 'What is the job of a bifilar absorber on the rotor head?', a: ['It reduces the vibration that comes from the number of blades', 'It balances a heavy blade', 'It damps the lead-lag movement of the blades', 'It limits blade flapping'], c: 0, why: 'Its weights swing against the regular shake of the rotor. A heavy blade still needs a balance weight.' } },
  { t: 'Tuning: spring or swing', s: 'Why the rotor speed matters', labels: ['Vibration absorber', 'Bifilar absorber'], set: { head: 'h125', fault: 'clean', view: 'head', kt: 100, only: 'n' },
    b: `<p>The H125 carries a <b>mass on springs</b> above its three-blade head. A spring has <b>one</b> own rhythm. Swinging weights are pulled straight by centrifugal force, so their rhythm <b>follows the rotor speed</b>.</p>${CV('absorb', 'Remaining vibration against rotor speed')}<ul><li>Shake now: ${VAL('n')} at ${VAL('nr')} rotor speed.</li></ul>`,
    acts: [['nr:96', '96%'], ['nr:100', '100%'], ['nr:104', '104%'], ['head:uh60', 'UH-60'], ['head:h125', 'H125']],
    x: 'An absorber works at the frequency it is <b>tuned</b> to. Away from it, a spring type can even make the shake <b>stronger</b>.',
    q: { q: 'Why do swinging weights stay tuned when the rotor speed changes a little?', a: ['Centrifugal force pulls them back and changes with rotor speed', 'They are glued to the mast', 'Their springs get softer', 'They weigh more at high speed'], c: 0, why: 'The restoring force grows with the square of the rotor speed, so the own rhythm rises in step with it.' } },
  { g: 'Track: do all tips fly the same path?' },
  { t: 'The flag', s: 'The oldest way to see the track', labels: ['Tracking flag', 'Blade 1', 'Blade 2'], set: { head: 'r44', fault: 'track', view: 'tips', at: 'ground', flag: true, rate: 20 },
    b: `<p>The tips are coloured with chalk. A mechanic brings a strip of white tape on a pole slowly to the edge of the turning rotor. Each blade leaves <b>its own mark</b>.</p><ul><li>One line: in track. Two lines: the upper colour is the <b>high blade</b>.</li><li>Difference now: ${VAL('sp')}, drawn ten times larger.</li></ul>`,
    acts: [['view:tips', 'Blade tips'], ['view:heli', 'Helicopter'], ['fault:track', 'Out of track'], ['fault:clean', 'In track']],
    x: 'The flag works only <b>on the ground</b> and is dangerous. It cannot show what the blades do in forward flight.',
    q: { q: 'After flag tracking there are two marks, red above blue. What does it mean?', a: ['The red blade flies higher than the blue one', 'The red blade is heavier', 'The rotor turns too slowly', 'Both blades are in track'], c: 0, why: 'Each tip leaves its colour at its own height. Two heights mean two different paths.' } },
  { t: 'Strobe and camera', s: 'Freeze the tips, also in flight', labels: ['Blade 1', 'Blade 2', 'Blade 3'], set: { head: 'h125', fault: 'track', view: 'tips', rate: 20 },
    b: `<p>A <b>strobe light</b> flashes once per blade, always at the same place. To the eye the tips seem to stand still, one image per blade. Modern sets use a camera and measure the heights.</p><ul><li>Dashed line: average path. Now: ${VAL('sp')} between highest and lowest.</li><li>It works in the hover and in cruise.</li></ul>`,
    acts: [['fault:track', 'Out of track'], ['fault:clean', 'In track'], ['kt:0', 'Hover'], ['kt:100', '100 kt'], ['view:edge', 'Rotor edge'], ['view:tips', 'Blade tips']],
    x: 'Typical limits lie at about <b>6 mm</b> (¼ inch) in the hover. The Robinson R44 manual allows ¼ inch in the hover and ⅜ inch in forward flight.',
    q: { q: 'What is the advantage of strobe or camera tracking over the flag?', a: ['It also shows the track in forward flight', 'It makes balancing unnecessary', 'It works without turning the rotor', 'It corrects the blades by itself'], c: 0, why: 'Track can change with airspeed, and nobody can hold a flag at 100 kt.' } },
  { t: 'Pitch link: move the whole blade', s: 'Correcting the hover track', labels: ['Pitch link'], set: { head: 'r44', fault: 'track', view: 'head' },
    b: `<p>The length of the <b>pitch link</b> sets the angle of one whole blade. A shorter link means less angle, less lift, and the blade flies lower.</p><ul><li>Blade 1 is high by ${VAL('sp')}. Shorten its link in steps of one sixth of a turn.</li><li>Then look at the tips.</li></ul>`,
    acts: [['pl:0,0', 'Original'], ['pl:0,-3', '3 sixths'], ['pl:0,-6', '6 sixths'], ['view:head', 'Rotor head'], ['view:tips', 'Blade tips']],
    x: 'On the R44 half a turn of the upper rod end changes the blade angle by 0.24° and the track by about <b>6 mm</b>. The manual shortens the link of the <b>high</b> blade.',
    q: { q: 'In the hover one blade flies too high. What is the usual correction?', a: ['Shorten the pitch link of the high blade', 'Add weight to the tip of the high blade', 'Lengthen the pitch link of the high blade', 'Raise the rotor speed'], c: 0, why: 'On this type a shorter link lowers the blade angle. The blade lifts less and comes down to the others.' } },
  { t: 'The climbing blade', s: 'In track in the hover, out of track in cruise', labels: ['Blade 1', 'Blade 2', 'Blade 3'], set: { head: 'h125', fault: 'climb', view: 'tips', kt: 0, rate: 20 },
    b: `<p>In the hover all three tips fly together. Now accelerate: one blade <b>climbs out</b>. Its profile or its trim tab is a little different, and that shows with airspeed.</p>${CV('split', 'Height of each blade tip against airspeed')}<ul><li>Difference now: ${VAL('sp')}, bounce ${VAL('vert')}.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:60', '60 kt'], ['kt:100', '100 kt'], ['kt:120', '120 kt'], ['view:edge', 'Rotor edge']],
    x: 'A vertical 1/rev that <b>grows with airspeed</b>: climbing blade. The pitch link cannot cure it, because it moves the blade the same amount at every speed.',
    q: { q: 'The rotor is smooth in the hover, but a vertical 1/rev grows with airspeed. What does this suggest?', a: ['A blade that climbs with airspeed, a case for the trim tab', 'A heavy blade tip', 'A normal N/rev vibration', 'Worn skids'], c: 0, why: 'Mass imbalance is there in the hover too. Only the lift of this blade changes with airspeed.' } },
  { t: 'Trim tab', s: 'Correcting the track in cruise', labels: ['Trim tab'], set: { head: 'h125', fault: 'climb', view: 'blade', kt: 100, sel: 1, rate: 20 },
    b: `<p>The <b>trim tab</b> is a small metal strip at the trailing edge. Bent <b>down</b>, it twists the blade nose down and the blade flies <b>lower</b>. Its effect grows with airspeed, just like the fault.</p>${CV('split', 'Height of each blade tip against airspeed')}<ul><li>Blade 2 climbs. Which setting brings the lines together, and which is too much?</li></ul>`,
    acts: [['trim:1,0', '0°'], ['trim:1,-2', '2° down'], ['trim:1,-3', '3° down'], ['trim:1,3', '3° up'], ['view:blade', 'Trim tab'], ['view:tips', 'Blade tips']],
    x: '<b>Pitch link for the hover, trim tab for forward flight.</b> Tab up: blade flies higher. Tab down: blade flies lower. A bent tab also shifts the hover track a little, so check it again.',
    q: { q: 'What happens when the trim tab of a blade is bent down?', a: ['The blade flies lower, above all at higher airspeed', 'The blade flies higher in the hover only', 'The blade becomes heavier', 'The rotor speed rises'], c: 0, why: 'The tab pushes the trailing edge up and the nose down. The blade angle and the lift get smaller.' } },
  { t: 'All links together', s: 'Autorotation rotor speed', labels: ['Pitch link'], set: { head: 'r44', fault: 'clean', view: 'head', at: 'fly', auto: true },
    b: `<p>Changing <b>one</b> link moves one blade. Changing <b>all</b> links by the same amount leaves the track alone, but shifts the lowest collective pitch. That sets the rotor speed in <b>autorotation</b>.</p><ul><li>Autorotation rotor speed now: ${VAL('anr')} of the target.</li><li>Track difference: still ${VAL('sp')}.</li></ul>`,
    acts: [['all:-6', '1 turn shorter'], ['all:0', 'Original'], ['all:6', '1 turn longer']],
    x: 'Longer links: more minimum pitch, <b>lower</b> autorotation rotor speed. After any track work this check comes last. On the R44 one full turn changes it by about 3½%.',
    q: { q: 'All pitch links are made longer by the same amount. What changes?', a: ['The rotor speed in autorotation becomes lower', 'One blade goes out of track', 'The rotor becomes unbalanced', 'Nothing at all'], c: 0, why: 'All blades keep a larger angle with the lever fully down. More drag, less rotor speed.' } },
  { g: 'Balance: where is the heavy spot?' },
  { t: 'Measured in ips', s: 'Inches per second', labels: ['Lateral sensor', 'Rotating pull'], set: { head: 'r44', fault: 'mass', view: 'heli', sens: true, only: 'lat' },
    b: `<p>Balance sets give the shake as a <b>speed</b>: inches per second, <b>ips</b>. The way the cabin really moves is tiny.</p>${CV('wave', 'Signal of the lateral sensor')}<ul><li>Now ${VAL('lat')}, that is ${VAL('mms')}.</li><li>Real movement to each side: ${VAL('disp')}. In the picture it is 250 times larger.</li></ul>`,
    acts: [['wt:1,0', 'Uncorrected'], ['wt:1,4', '4 g on blade 2'], ['wt:1,8', '8 g on blade 2']],
    x: 'A common limit for the main rotor is <b>0.2 ips</b>. 1 ips = 25.4 mm/s.',
    q: { q: 'Which value is a typical upper limit for 1/rev vibration after rotor balancing?', a: ['0.2 ips', '2 ips', '20 ips', '0.002 ips'], c: 0, why: 'Many maintenance manuals, for example that of the R44, ask for 0.2 inches per second or less.' } },
  { t: 'The clock angle', s: 'Strength and direction', labels: ['Blade 1 at the peak', '12', '3', '6', '9'], set: { head: 'h125', fault: 'mass', view: 'top', clock: 'lat', only: 'lat' },
    b: `<p>To know <b>where</b> the heavy spot is, the set also notes where blade 1 stands when the sensor swings furthest to the right. Seen from above like a clock, with 12 at the nose: ${VAL('clock')}.</p>${CV('polar', 'Clock chart of the lateral vibration')}<ul><li>Distance from the centre: strength in ips. Green area: within limits.</li><li>Arrows 1, 2, 3: which way weight on that blade moves the point.</li></ul>`,
    acts: [['heavy:0', 'Blade 1 heavy'], ['heavy:1', 'Blade 2 heavy'], ['heavy:2', 'Blade 3 heavy']],
    x: 'One reading needs <b>two values</b>: amplitude in ips and phase as clock angle. Only both together tell where weight is missing. Each type has its own chart, so clock angles differ between types.',
    q: { q: 'Which two values describe a rotor imbalance completely?', a: ['Amplitude and clock angle', 'Airspeed and altitude', 'Rotor speed and torque', 'Track height and blade length'], c: 0, why: 'The amplitude says how much, the clock angle says where.' } },
  { t: 'Weight on the opposite side', s: 'Moving the point to the centre', labels: ['Tip weight'], set: { head: 'h125', fault: 'heavy1', view: 'top', clock: 'lat', only: 'lat' },
    b: `<p>Blade 1 is heavy, but three blades have no blade exactly opposite. The answer: weight on <b>both</b> others. Follow the point.</p>${CV('polar', 'Clock chart of the lateral vibration')}<ul><li>Still ${VAL('lat')}.</li><li>Weight on blade 2 alone moves the point sideways, too.</li></ul>`,
    acts: [['wts:0,0,0', 'None'], ['wts:0,20,0', 'Blade 2'], ['wts:0,0,20', 'Blade 3'], ['wts:0,20,20', 'Blades 2 and 3'], ['view:blade', 'See the weight'], ['view:top', 'Top']],
    x: 'With three or more blades, weights on <b>two neighbouring blades</b> can correct any direction. Every weight is an arrow, and arrows add up.',
    q: { q: 'Blade 1 of a three-bladed rotor is too heavy. Where can weight be added?', a: ['On blades 2 and 3 in equal parts', 'On blade 1', 'On blade 2 only', 'At the mast'], c: 0, why: 'The two pulls add up to one that points exactly away from blade 1.' } },
  { t: 'Two blades: along and across', s: 'Span and chord', labels: ['Chord weight', 'Rotating pull'], set: { head: 'r44', fault: 'chord', view: 'top', clock: 'lat', only: 'lat' },
    b: `<p>With two blades, tip weights act only <b>along</b> the line of the blades. This rotor is also too heavy <b>across</b> it. So the R44 has weights on a small arm across the blades, too: arrow C.</p>${CV('polar', 'Clock chart of the lateral vibration')}<ul><li>Now ${VAL('lat')}. Tip weight alone cannot reach the centre.</li></ul>`,
    acts: [['bal:0,0,0', 'Uncorrected'], ['bal:0,6,0', 'Tip weight'], ['bal:0,0,-120', 'Chord weight'], ['bal:0,6,-120', 'Both'], ['view:head', 'Rotor head'], ['view:top', 'Top']],
    x: '<b>Spanwise</b> balance: weight at the blade tips. <b>Chordwise</b> balance: weight across the blades, moving the hub sideways, or sweeping a blade.',
    q: { q: 'Why does a two-bladed rotor need chordwise balancing as well?', a: ['Tip weights act only along the line of the two blades', 'Its blades are too short for tip weights', 'It has no lateral vibration', 'Its rotor speed is too low'], c: 0, why: 'An imbalance at right angles to the blades needs a weight in that direction.' } },
  { t: 'Track first, then balance', s: 'Why the order matters', labels: ['Extra lift', 'Rotating pull'], set: { head: 'h125', fault: 'both', view: 'edge' },
    b: `<p>A high blade also has more drag and pulls the hub sideways a little. So a wrong track shows up as a <b>false imbalance</b>. If you balance first, you start again after tracking.</p><ul><li>Sideways: ${VAL('lat')}. Up and down: ${VAL('vert')}.</li><li>Correct the track and watch <b>both</b> values.</li></ul>`,
    acts: [['fix:none', 'As it came'], ['fix:track', 'Track only'], ['fix:mass', 'Balance only'], ['fix:all', 'Both']],
    x: '<b>Track affects balance</b> strongly, balance hardly affects track. A first rough balance is allowed if the shake is too strong to fly.',
    q: { q: 'Why is the blade track normally corrected before the final balance?', a: ['Because the track also changes the lateral vibration', 'Because weights can only be fitted in flight', 'Because balancing changes the blade angle', 'Because the balance sensor measures the track'], c: 0, why: 'A blade that flies high also has more drag. Its path changes the sideways reading.' } },
  { g: 'The whole job, and the pilot' },
  { t: 'The full sequence', s: 'From ground run to autorotation', labels: ['Lateral sensor', 'Vertical sensor'], set: { head: 'uh60', fault: 'both', view: 'heli', sens: true },
    b: `<p>Every change needs a new measurement. A normal order:</p><ul><li><b>Ground</b>: rough track, no strong shake.</li><li><b>Hover</b>: track with the pitch links, sideways with weights.</li><li><b>Forward flight</b> in steps: track with the trim tabs.</li><li><b>Hover again</b>: final balance.</li><li><b>Autorotation</b>: rotor speed check.</li></ul><p>Then try it yourself in the <b>Workshop</b> tab.</p>`,
    acts: [['fix:none,0', 'As it came'], ['fix:hover,0', 'Hover done'], ['fix:hover,100', 'Now 100 kt'], ['fix:all,100', 'Tabs done'], ['fix:all,0', 'Final hover']],
    x: 'One change at a time, then measure. The maintenance manual of the type always decides.',
    q: { q: 'Which order is sensible for track and balance?', a: ['Hover track, forward flight track, final balance, autorotation rpm', 'Autorotation rpm, forward flight, ground run', 'Final balance, then hover track, then ground run', 'Forward flight first, hover last, no ground run'], c: 0, why: 'Each step relies on the one before. The final balance and the autorotation check come after all changes to the blades.' } },
  { t: 'When the shake is a warning', s: 'Sudden is different from slow', labels: ['Rotating pull', 'Blade 1'], set: { head: 'h145', fault: 'ice', view: 'heli', kt: 60, only: 'lat' },
    b: `<p>Ice has just come off <b>one</b> blade. The others still carry theirs, and the rotor is suddenly far out of balance: ${VAL('lat')}.</p><ul><li><b>Slowly</b> growing shake: write it up, have it checked.</li><li><b>Suddenly</b> strong or fast growing: something has come loose, broken or changed on a blade.</li></ul>`,
    acts: [['fault:clean', 'Before'], ['fault:ice', 'Ice shed'], ['view:heli', 'Helicopter'], ['view:cabin', 'Cabin']],
    x: 'A sudden, strong vibration: <b>land as soon as it is safe</b>, without violent control movements, and do not fly again before an inspection.',
    q: { q: 'In cruise a strong 1/rev vibration starts suddenly. Best action?', a: ['Reduce speed gently and land as soon as it is safe', 'Accelerate to find out whether it stops', 'Carry on to the destination and report it later', 'Switch off the hydraulics'], c: 0, why: 'A sudden change means a blade or the hub has changed. It can get worse quickly.' } },
  { t: 'Finding the source', s: 'Summary', labels: ['Rotating pull', 'Extra lift'], set: { head: 'h125', fault: 'mass', view: 'heli' },
    b: `<p>Two questions lead to the source: <b>how often</b>, and <b>which way</b>?</p><table class="res"><tr><td>1/rev sideways</td><td>Mass: weights</td></tr><tr><td>1/rev up and down, same in hover and cruise</td><td>Track: pitch link</td></tr><tr><td>1/rev up and down, grows with speed</td><td>Track: trim tab</td></tr><tr><td>N/rev</td><td>Normal, check absorber and mounts if stronger</td></tr><tr><td>Buzz in the pedals</td><td>Tail rotor</td></tr></table>`,
    acts: [['fault:mass', 'Heavy blade'], ['fault:track', 'High blade'], ['fault:climb,100', 'Climbing blade'], ['fault:clean,100', 'Only N/rev'], ['fault:tail', 'Tail rotor']],
    x: 'Lateral: <b>mass</b>. Vertical: <b>track</b>. N/rev: <b>normal</b>. High frequency: <b>tail rotor or engine</b>.',
    q: { q: 'A two-bladed helicopter has a slight 2/rev vibration in cruise. How do you judge it?', a: ['It is normal for a two-bladed rotor', 'One blade is too heavy', 'One blade is out of track', 'The tail rotor is out of balance'], c: 0, why: 'Two blades, two kicks per turn. Only a clear increase needs a check of absorbers, mounts and worn parts.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [1, 3, 0, 2][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'rotor-balance', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const ips = v => f2(v) + ' ips';
function lesVal(k) {
  const H = HX(), w = werte(), B = BXX(), nr = S.nr / 100;
  switch (k) {
    case 'rpm': return fmt(cpm(H) * nr) + ' rpm'; case 'hz1': return f1(hzOf(H) * nr) + ' turns per second'; case 'hzn': return f1(hzOf(H) * H.N * nr) + ' per second'; case 'lat': return ips(w.lat); case 'vert': return ips(w.vert); case 'n': return ips(w.n); case 'sp': return f1(w.sp) + ' mm';
    case 'fault': { const m = Math.max(...S.st.fm); return fmt(m) + ' g'; } case 'cpm1': return fmt(cpm(H)) + ' cpm'; case 'cpmn': return fmt(cpm(H) * H.N) + ' cpm'; case 'cpmt': return fmt(B.tail) + ' cpm'; case 'nrevn': return H.N + '/rev'; case 'nb': return String(H.N); case 'kt': return S.kt + ' kt'; case 'nr': return S.nr + '%';
    case 'anr': return f1(autoNr(H, S.st)) + '%'; case 'mms': return f1(w.lat * 25.4) + ' mm/s'; case 'disp': return f2(w.lat * 25.4 / H.om) + ' mm'; case 'clock': return w.lat > 0.04 ? uhrTx(uhrLat(H, w.L)) : 'no clear angle';
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) { S.les = false; return; } const s = lessonItems[k].set; quizOff(); setzen(s); S.les = true; go(S.view, !lastAnchor); syncUi(); }
// Knöpfe: view, head, kt, only, fault (Name[,kt]), heavy, wt, wts, bal, pl, tab, all, abs, nr, harm, fix (none|hover|track|mass|all[,kt])
let FIX = '';
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, a = v.split(','), H = HX(); S.play = true;
  const merk = () => { const w = werte(); if (S.clock) PTS.push({ h: S.head, v: S.clock === 'vert', z: S.clock === 'vert' ? w.Q : w.L }); if (PTS.length > 8) PTS.shift(); };
  switch (k) {
    case 'view': go(v); break; case 'head': wechsel(v); go(S.view, true); break; case 'kt': S.kt = n; S.at = 'fly'; break; case 'only': S.only = v; break; case 'nr': case 'harm': S[k] = n; break;
    case 'fault': S.fault = a[0]; S.st = fehler(S.head, a[0]); if (S.flag) ZT = 0; if (a[1] !== undefined) S.kt = +a[1]; else if (S.les && lessonItems[LES.current] && lessonItems[LES.current].set.fault !== 'ice') S.kt = lessonItems[LES.current].set.kt || 0; break;
    case 'heavy': PTS.length = 0; S.st = neuSt(H); S.st.fm[n] = Math.round(0.5 / kLat(H) * 1000 / BXX().ws) * BXX().ws; break;
    case 'wt': merk(); S.st = Object.assign({}, S.st, { w: S.st.w.map((x, j) => j === +a[0] ? +a[1] : x) }); break; case 'wts': merk(); S.st = Object.assign({}, S.st, { w: S.st.w.map((x, j) => +a[j] || 0) }); S.sel = +a[1] ? 1 : +a[2] ? 2 : 1; break;
    case 'bal': merk(); S.st = Object.assign({}, S.st, { w: [+a[0], +a[1]], ch: +a[2] }); break;
    case 'pl': case 'trim': S.st = Object.assign({}, S.st, { [k === 'pl' ? k : 'tab']: S.st[k === 'pl' ? k : 'tab'].map((x, j) => j === +a[0] ? +a[1] : x) }); S.sel = +a[0]; break; case 'all': S.st = Object.assign({}, S.st, { pl: S.st.pl.map(() => n) }); break;
    case 'abs': S.st = Object.assign({}, S.st, { abs: v === '1' }); break; case 'fix': { FIX = v; const st = fehler(S.head, S.fault), r = rat(H, st), f = a[0]; if (f === 'track' || f === 'all') { st.pl = r.pl; st.tab = r.tab; } if (f === 'hover') { const q = rat(H, Object.assign({}, st, { fc: st.fc.map(() => 0) })); st.pl = q.pl; } if (f === 'mass' || f === 'all' || f === 'hover') { const q = f === 'mass' ? { w: st.fm.map(x => Math.max(...st.fm) - x), ch: -st.fs } : rat(H, st); st.w = q.w; st.ch = q.ch; } S.st = st; if (a[1] !== undefined) S.kt = +a[1]; break; }
  }
  if (k !== 'fix' && (k === 'fault' || k === 'head')) FIX = 'none' + (S.kt ? ',' + S.kt : ''); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, a = v.split(','), st = S.st;
  switch (k) {
    case 'view': case 'head': case 'only': return S[k] === v; case 'kt': case 'nr': case 'harm': return S[k] === n; case 'fault': return S.fault === a[0] && (a[1] === undefined || S.kt === +a[1]); case 'heavy': return st.fm[n] > 0;
    case 'wt': case 'pl': case 'trim': return st[k === 'wt' ? 'w' : k === 'trim' ? 'tab' : k][+a[0]] === +a[1]; case 'wts': return st.w.join() === v; case 'bal': return st.w.join() + ',' + st.ch === v; case 'all': return st.pl.every(x => x === n); case 'abs': return st.abs === (v === '1'); case 'fix': return FIX === v || (v === 'none' || v === 'none,0') && FIX.startsWith('none') && !S.kt;
  } return false;
}
