// Lektionen: jede setzt Kopf, Versuch, Bewegung und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const HEADS5 = [['head:h300', '300C'], ['head:r44', 'R44'], ['head:uh60', 'UH-60'], ['head:h125', 'H125'], ['head:h145', 'H145']];
const LESSONS = [
  { g: 'Three movements' },
  { t: 'Why the blades must move', s: 'Forces on a turning blade', labels: ['Flapping', 'Lead-lag', 'Feathering'], set: { mode: 'move', head: 'h300', mot: 'all' },
    b: `<p>A rotor blade is long, thin and loaded differently at every point of its circle. If it were bolted on rigidly, the bending at the root would break it and shake the helicopter. So the head lets each blade move in <b>three ways</b>.</p><ul><li><b>Flapping</b>: up and down.</li><li><b>Lead-lag</b>: forwards and backwards in the plane of rotation.</li><li><b>Feathering</b>: about its own long axis.</li></ul>`,
    acts: [['mot:flap', 'Flapping'], ['mot:lag', 'Lead-lag'], ['mot:pitch', 'Feathering'], ['mot:all', 'All three']],
    x: 'Learn the pairs: flapping on a <b>horizontal</b> hinge, lead-lag (also dragging or hunting) on a <b>vertical</b> hinge, feathering about the <b>span</b> of the blade.',
    q: { q: 'Around which hinge does a blade of a fully articulated rotor lead and lag?', a: ['The vertical drag hinge', 'The horizontal flapping hinge', 'The feathering bearing', 'The teeter hinge'], c: 0, why: 'Lead-lag is a movement in the plane of rotation, so its axis stands vertical, along the mast.' } },
  { t: 'Flapping', s: 'Up and down on a horizontal hinge', labels: ['Flapping hinge', 'Flapping'], set: { mode: 'move', head: 'h300', mot: 'flap', view: 'side' },
    b: `<p>The blade swings up when its lift grows and down when it falls. A hinge cannot carry a bending moment, so the lift changes <b>do not bend the root</b> and do not tip the fuselage.</p><ul><li>Blade 1 flaps now: <b><span data-v="b1"></span></b>.</li><li>Look from the side, then from the blade.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:head', 'Rotor head'], ['view:blade', 'On the blade']],
    x: 'Flapping is <b>limited by nothing but forces</b> in normal flight: lift pulls up, centrifugal force pulls straight. The stops only work at low rotor speed.',
    q: { q: 'What is the main purpose of the flapping hinge?', a: ['It relieves the blade root of bending from changing lift', 'It changes the blade angle', 'It lets the blade speed up and slow down in rotation', 'It stops the rotor after landing'], c: 0, why: 'The blade is free to move up and down, so changing lift is not passed on as a bending moment.' } },
  { t: 'Lead-lag', s: 'Forwards and backwards, with a damper', labels: ['Lead-lag hinge', 'Lag damper', 'Lead-lag'], set: { mode: 'move', head: 'h300', mot: 'lag', view: 'top' },
    b: `<p>Seen from above, the blade runs a little <b>ahead</b> (lead) or hangs <b>behind</b> (lag). Drag and the Coriolis effect change with every turn, and the hinge lets the blade give way.</p><ul><li>Now: <b><span data-v="z1"></span></b>.</li><li>A <b>damper</b> on each blade brakes the swing. Watch it get longer and shorter.</li></ul>`,
    acts: [['view:top', 'Top'], ['view:head', 'Rotor head'], ['head:uh60', 'UH-60'], ['head:h300', '300C']],
    x: 'Lead-lag hinge and damper belong together: the hinge without a working damper opens the door to <b>ground resonance</b>.',
    q: { q: 'Why does a fully articulated rotor need lead-lag dampers?', a: ['The air brakes in-plane movement only weakly, so the swing must be damped', 'They hold up the blades when the rotor stands still', 'They set the pitch angle of the blades', 'They reduce the coning angle'], c: 0, why: 'Flapping is damped strongly by the air. Movement in the plane of rotation is not, so it needs its own damper.' } },
  { t: 'Feathering', s: 'Swashplate, pitch link, pitch horn', labels: ['Feathering bearing', 'Pitch horn', 'Swashplate', 'Feathering'], set: { mode: 'move', head: 'h300', mot: 'pitch', view: 'head' },
    b: `<p>Feathering is the only movement the pilot commands. The <b>swashplate</b> moves the <b>pitch links</b>, each link pushes a <b>pitch horn</b>, and the blade turns in its feathering bearing.</p><ul><li>Pitch angle of blade 1: <b><span data-v="th1"></span></b>.</li><li>Collective: the swashplate goes up or down, all blades change together.</li><li>Cyclic: the swashplate tilts, each blade changes once per turn.</li></ul>`,
    acts: [['mot:pitch', 'Collective'], ['mot:tilt', 'Cyclic'], ['view:side', 'Side'], ['view:head', 'Rotor head']],
    x: 'Collective changes the <b>size</b> of the total thrust, cyclic its <b>direction</b>. Both only change blade angles.',
    q: { q: 'What happens at the rotor head when the pilot moves the cyclic?', a: ['The swashplate tilts and the pitch of each blade changes once per revolution', 'The mast tilts in its bearings', 'The rotor speed changes', 'All blade angles change by the same amount'], c: 0, why: 'A tilted swashplate moves each pitch link up and down once per turn. The same change on all blades comes from the collective.' } },
  { g: 'Five rotor heads' },
  { t: 'Fully articulated: 300C', s: 'One hinge for each movement', labels: ['Flapping hinge', 'Lead-lag hinge', 'Feathering bearing', 'Lag damper'], set: { mode: 'move', head: 'h300', mot: 'all', axes: false },
    b: `<p>The classic head. Each of the three blades has its <b>own flapping hinge, lead-lag hinge and feathering bearing</b>, so it moves on its own, whatever the others do.</p><ul><li>Good: low stress, smooth, any number of blades.</li><li>Price: many bearings, dampers and grease points.</li></ul>`,
    acts: [['mot:flap', 'Flapping'], ['mot:lag', 'Lead-lag'], ['mot:pitch', 'Feathering'], ['axes:1', 'Show axes']],
    x: 'Fully articulated: each blade can <b>flap, lead-lag and feather independently</b>. Normally three or more blades.',
    q: { q: 'Which statement describes a fully articulated rotor?', a: ['Each blade can flap, lead-lag and feather independently of the others', 'Both blades flap together as one unit', 'The blades have no flapping movement at all', 'Only the hub tilts, the blades are rigid'], c: 0, why: 'That independence is what the word articulated stands for.' } },
  { t: 'Teetering: R44', s: 'Two blades like a seesaw', labels: ['Teeter hinge', 'Coning hinge', 'Pitch horn'], set: { mode: 'move', head: 'r44', mot: 'flap', view: 'side', axes: false },
    b: `<p>Two blades share <b>one hinge</b> across the mast. When one goes up, the other goes down. There is <b>no lead-lag hinge</b> and no damper.</p><ul><li>Robinson adds a <b>coning hinge</b> for each blade.</li><li>The hinge carries no moment: the fuselage simply <b>hangs</b> under the rotor.</li></ul>`,
    acts: [['mot:flap', 'Teetering'], ['mot:pitch', 'Feathering'], ['view:side', 'Side'], ['view:head', 'Rotor head'], ['axes:1', 'Show axes']],
    x: 'Other names: <b>semi-rigid</b> or <b>seesaw</b> rotor. Always two blades. Weak points: low-g and <b>mast bumping</b>.',
    q: { q: 'Which movements does a semi-rigid (teetering) rotor allow?', a: ['Flapping as a unit and feathering, but no lead-lag hinge', 'Lead-lag and flapping of each blade alone', 'Only lead-lag', 'None, the blades only bend'], c: 0, why: 'The two blades are joined and teeter together. In the plane of rotation they are stiff.' } },
  { t: 'Why it hangs under the hinge', s: 'Underslung rotor and Coriolis', labels: ['Teeter hinge'], set: { mode: 'move', head: 'r44', mot: 'flap', view: 'side', axes: true },
    b: `<p>Blades cone upwards. If the hinge were at blade level, one blade's centre of gravity would move <b>towards</b> the mast and the other <b>away</b> from it. By Coriolis one would speed up and one slow down.</p>${CV('under', 'Radius of the blade centres of gravity with and without underslinging')}<ul><li>So the hinge sits <b>above</b> the blades, level with their centres of gravity.</li><li>Red dots: the distances now stay almost equal.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:head', 'Rotor head']],
    x: 'Underslinging keeps the <b>centre of gravity of each blade at nearly the same distance</b> from the mast, so a two-bladed rotor needs no lead-lag hinge.',
    q: { q: 'Why is the hub of a two-bladed teetering rotor underslung?', a: ['To reduce the Coriolis effect while the blades flap', 'To increase the coning angle', 'To make the mast shorter', 'To raise the phase lag above 90°'], c: 0, why: 'The blade centres of gravity stay at about the same radius, so there is hardly any lead-lag force.' } },
  { t: 'Starflex: H125', s: 'A star that bends', labels: ['Flexible star', 'Spherical bearing', 'Frequency adapter'], set: { mode: 'move', head: 'h125', mot: 'all', axes: false },
    b: `<p>No bolts and no grease. The arm of the <b>glass fibre star bends</b> when the blade flaps. A <b>spherical bearing</b> of rubber and steel layers carries the centrifugal force and lets the blade turn.</p><ul><li>For lead-lag, the <b>frequency adapters</b> give way like stiff rubber. They are spring and damper in one.</li></ul>`,
    acts: [['mot:flap', 'Flapping'], ['mot:lag', 'Lead-lag'], ['mot:pitch', 'Feathering'], ['see:0', 'With absorber'], ['see:1', 'Without']],
    x: 'Hinges can be replaced by <b>flexible parts</b> and elastomeric bearings. The three movements stay the same.',
    q: { q: 'What does the job of the flapping hinge in a Starflex head?', a: ['The bending of the glass fibre star arm', 'A horizontal bolt with needle bearings', 'The mast', 'The pitch link'], c: 0, why: 'The arm is stiff in the plane of rotation but flexible up and down.' } },
  { t: 'Bearingless: H145', s: 'The blade neck does everything', labels: ['Flexbeam', 'Control cuff', 'Elastomeric damper'], set: { mode: 'move', head: 'h145', mot: 'all', axes: false },
    b: `<p>The five blades end in a <b>flexbeam</b> of glass fibre. It <b>bends</b> for flapping and lead-lag, and it <b>twists</b> for feathering. There is not even a feathering bearing.</p><ul><li>A stiff <b>cuff</b> around it, drawn see-through here, passes the pitch link movement to the blade.</li><li>Small rubber dampers calm the lead-lag.</li></ul>`,
    acts: [['mot:flap', 'Bend up'], ['mot:lag', 'Bend sideways'], ['mot:pitch', 'Twist'], ['see:0', 'Closed'], ['see:1', 'Open']],
    x: '<b>Hingeless</b>: no flapping and no lead-lag hinge, but usually a feathering bearing. <b>Bearingless</b>: no feathering bearing either. Older books call both <b>rigid rotors</b>.',
    q: { q: 'How do the blades of a hingeless (rigid) rotor flap?', a: ['By bending of the blade root or a flexible hub part', 'They do not flap at all', 'On a common teeter hinge', 'By tilting the mast'], c: 0, why: 'Rigid refers to the missing hinges. The blades still flap, by elastic bending.' } },
  { t: 'Elastomeric: UH-60', s: 'Three hinges in one rubber block', labels: ['Elastomeric bearing', 'Lag damper', 'Spindle'], set: { mode: 'move', head: 'uh60', mot: 'all', axes: false },
    b: `<p>Still fully articulated, but one <b>elastomeric bearing</b> per blade, thin layers of rubber and steel, does the work of all three hinges.</p><ul><li>No oil, no sudden failure, easy to inspect.</li><li>The rubber damps lead-lag too little, so there are still <b>hydraulic dampers</b>.</li></ul>`,
    acts: [['mot:flap', 'Flapping'], ['mot:lag', 'Lead-lag'], ['mot:pitch', 'Feathering'], ['view:top', 'Top'], ['view:head', 'Rotor head']],
    x: 'Benefit of elastomeric bearings: <b>no lubrication</b>, few parts, wear can be <b>seen</b> early as crumbs or cracks.',
    q: { q: 'What is an advantage of elastomeric bearings in a rotor head?', a: ['They need no lubrication', 'They make dampers unnecessary in every design', 'They prevent coning', 'They need no inspection'], c: 0, why: 'The movement happens inside the rubber layers, so there is nothing to grease. They still have to be inspected.' } },
  { t: 'All five side by side', s: 'What turns, what bends', labels: ['R44', '300C', 'UH-60', 'H125', 'H145'], set: { cmp: true, mot: 'flap' },
    b: `<p>The same movement on every head, all at true scale. Find the part that gives way: a <b>bolt</b>, a <b>rubber block</b> or a <b>flexible beam</b>.</p><ul><li>With lead-lag the R44 stands still: it has no such hinge.</li></ul>`,
    acts: [['mot:flap', 'Flapping'], ['mot:lag', 'Lead-lag'], ['mot:pitch', 'Feathering'], ['view:top', 'Top'], ['view:head', 'Front']],
    x: 'Match the name with the missing part: <b>teetering</b> no lead-lag hinge, <b>hingeless</b> no flapping and lead-lag hinge, <b>bearingless</b> no feathering bearing either.',
    q: { q: 'Which rotor head has neither flapping and lead-lag hinges nor a feathering bearing?', a: ['Bearingless', 'Fully articulated', 'Teetering', 'Semi-rigid'], c: 0, why: 'In a bearingless head a flexible beam takes over all three movements.' } },
  { g: 'Coning' },
  { t: 'The coning angle', s: 'Lift against centrifugal force', labels: ['Lift', 'Centrifugal force', 'Resultant', 'Tip path'], set: { mode: 'hover', head: 'r44' },
    b: `<p>In the hover the blades stand slightly up and form a flat <b>cone</b>. Lift pulls each blade up, the much larger <b>centrifugal force</b> pulls it out. The blade lies along the <b>resultant</b>.</p><ul><li>Lift of one blade: <b><span data-v="lift"></span></b>.</li><li>Its centrifugal force: <b><span data-v="cf"></span></b>.</li><li>Coning angle: <b><span data-v="cone"></span></b>.</li></ul>`,
    acts: [['ex:1', 'True angle'], ['ex:3', 'Angle ×3'], ['head:uh60', 'UH-60'], ['head:r44', 'R44']],
    x: 'Coning is an <b>equal</b> upward angle of all blades. Flapping changes <b>once per turn</b>. Do not mix them up.',
    q: { q: 'The coning angle is the result of:', a: ['Lift and centrifugal force', 'Drag and centrifugal force', 'Weight and drag', 'Torque and lift'], c: 0, why: 'The blade settles along the resultant of its lift and its centrifugal force.' } },
  { t: 'What makes the cone steeper', s: 'Mass, load factor, rotor speed', labels: ['Tip path', 'Hub plane'], set: { mode: 'hover', head: 'r44', forces: false },
    b: `<p>More lift needed: steeper cone. Less rotor speed: <b>much</b> steeper, because centrifugal force falls with the <b>square</b> of the speed. Coning now: <b><span data-v="cone"></span></b>.</p>${CV('cone', 'Coning angle against rotor speed')}<ul><li>80% rotor speed leaves only 64% of the centrifugal force.</li></ul>`,
    acts: [['cone:1,100,1', 'Full mass'], ['cone:0.7,100,1', 'Light'], ['cone:1,100,2', '2 g'], ['cone:1,80,1', '80% rpm']],
    x: 'Coning increases with <b>high mass, high load factor and low rotor speed</b>. A strongly coned disc is also smaller, so it gives less thrust.',
    q: { q: 'Which combination gives the largest coning angle?', a: ['High mass, low rotor speed', 'Low mass, low rotor speed', 'Low mass, high rotor speed', 'High mass, high rotor speed'], c: 0, why: 'High mass needs much lift, and low rotor speed gives little centrifugal force.' } },
  { t: 'Droop stops', s: 'When the rotor is slow', labels: ['Hub plane'], set: { mode: 'start', head: 'uh60', nr: 0, view: 'heli' },
    b: `<p>At standstill there is no centrifugal force. The blades sag until they rest on the <b>droop stops</b>. Start the rotor: the blades <b>straighten</b> long before there is any lift.</p><ul><li>Rotor speed: <b><span data-v="nr"></span></b>, centrifugal force: <b><span data-v="cfp"></span></b>.</li><li>Below about a third of the speed, a gust can lift a blade or push it down to the tail boom.</li></ul>`,
    acts: [['nr:0', 'Stop'], ['nr:25', '25%'], ['nr:50', '50%'], ['nr:100', '100%']],
    x: 'Danger for people: at low rotor speed the disc hangs <b>low at the front</b>. Never walk up to a rotor that is running down, and never approach from behind.',
    q: { q: 'What do droop stops do?', a: ['They limit how far the blades hang down at low rotor speed', 'They limit the coning angle in flight', 'They stop the lead-lag movement in cruise', 'They hold the swashplate level'], c: 0, why: 'Without enough centrifugal force the blades would hang down and could hit the tail boom.' } },
  { g: 'Flapping in flight' },
  { t: 'Dissymmetry of lift', s: 'Advancing and retreating blade', labels: ['Advancing side', 'Retreating side', 'Tip path'], set: { mode: 'cruise', head: 'h300', kt: 80, trim: false },
    b: `<p>In forward flight the <b>advancing</b> blade meets rotation plus airspeed, the <b>retreating</b> blade rotation minus airspeed. With equal pitch, one side would lift more and roll the helicopter over.</p><ul><li>The advancing blade flaps <b>up</b>: that lowers its angle of attack.</li><li>The retreating blade flaps <b>down</b>: that raises it. The lift evens out.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:40', '40 kt'], ['kt:80', '80 kt'], ['kt:120', '120 kt']],
    x: 'Flapping to equality: <b>up-flapping reduces</b> and <b>down-flapping increases</b> the angle of attack. That is the answer to dissymmetry of lift.',
    q: { q: 'How does flapping balance the lift between the two sides of the disc?', a: ['Flapping up reduces the angle of attack of the advancing blade', 'Flapping up increases the angle of attack of the advancing blade', 'The advancing blade slows down', 'The mast tilts to the retreating side'], c: 0, why: 'An upward moving blade meets air from above, which makes its angle of attack smaller. The retreating blade does the opposite.' } },
  { t: 'Blow-back and trim', s: 'The disc tilts to the rear', labels: ['Tip path', 'Hub plane', 'Advancing side'], set: { mode: 'cruise', head: 'h300', kt: 80, trim: false },
    b: `<p>The blade moves up fastest on the advancing side, but it is <b>highest over the nose</b>, about a quarter turn later. So the disc tilts: <b><span data-v="tilt"></span></b>.</p>${CV('rev', 'Pitch and flap angle round one turn')}<ul><li>This would slow you down. The pilot answers with <b>forward cyclic</b>.</li></ul>`,
    acts: [['trim:0', 'Cyclic centred'], ['trim:1', 'Cyclic forward'], ['kt:40', '40 kt'], ['kt:80', '80 kt'], ['kt:120', '120 kt']],
    x: 'Blow-back, also <b>flap-back</b>: with rising airspeed the disc tilts rearwards and the nose wants to rise. More speed needs <b>more forward cyclic</b>.',
    q: { q: 'A helicopter accelerates with the cyclic held fixed. What does the disc do?', a: ['It tilts rearwards', 'It tilts further forwards', 'It stays level with the hub', 'It only cones more'], c: 0, why: 'The up-flapping of the advancing blade reaches its highest point over the nose: flap-back.' } },
  { t: 'Phase lag', s: 'Cause first, effect a quarter turn later', labels: ['Pitch highest', 'Blade highest', 'Phase lag'], set: { mode: 'stick', head: 'r44', stick: 'fwd' },
    b: `<p>The pilot pushes the cyclic <b>forward</b>. The green point shows where the blade gets its <b>largest pitch</b>, the orange point where it stands <b>highest</b>. In between lie <b><span data-v="lag"></span></b> of rotation.</p><ul><li>The blade swings at its natural rhythm, and at resonance the answer comes a quarter period late.</li><li>The pitch links are set so that the disc still tilts where the stick points.</li></ul>`,
    acts: [['stick:fwd', 'Forward'], ['stick:aft', 'Aft'], ['stick:left', 'Left'], ['stick:right', 'Right']],
    x: 'Counter-clockwise rotor, cyclic forward: highest pitch on the <b>retreating</b> side (left), blade highest over the <b>tail</b>, lowest over the nose. Many books explain it with <b>gyroscopic precession</b>.',
    q: { q: 'Teetering rotor turning counter-clockwise: the pilot wants the disc to tilt forward. Where must the blade pitch be highest?', a: ['On the left, 90° before the tail', 'Over the tail', 'Over the nose', 'On the right, 90° before the nose'], c: 0, why: 'The blade reaches its highest point 90° after the highest pitch. Highest over the tail means highest pitch on the left side.' } },
  { t: 'Hinge offset and phase lag', s: 'Why it is not always 90°', labels: ['Pitch highest', 'Blade highest', 'Phase lag'], set: { mode: 'stick', head: 'h145', stick: 'fwd' },
    b: `<p>A hinge <b>away from the mast</b>, or a stiff neck, makes the blade swing <b>faster than once per turn</b>. It answers sooner, so the phase lag drops below 90°. Here: <b><span data-v="lag"></span></b>.</p>${CV('lagb', 'Phase lag of the five rotor heads')}`,
    acts: HEADS5,
    x: 'Phase lag is <b>exactly 90°</b> only for a teetering rotor or hinges in the centre. With hinge offset it is <b>less than 90°</b>, for hingeless rotors about 75 to 80°.',
    q: { q: 'Compared with a teetering rotor, the phase lag of a hingeless rotor is:', a: ['Smaller than 90°', 'Exactly 90°', 'Between 90° and 120°', '180°'], c: 0, why: 'The stiff blade root raises the flapping frequency, so the blade reacts earlier.' } },
  { g: 'Lead-lag and ground resonance' },
  { t: 'Coriolis effect', s: 'Like a skater pulling in the arms', labels: ['Flapping', 'Lead-lag'], set: { mode: 'move', head: 'h300', mot: 'cor', view: 'head' },
    b: `<p>When a blade flaps <b>up</b>, its centre of gravity comes <b>closer</b> to the mast. Like a skater with the arms pulled in, it wants to turn <b>faster</b> and runs ahead. Flapping down, it falls back.</p><ul><li>Flap: <b><span data-v="b1"></span></b>, lead-lag: <b><span data-v="z1"></span></b>. The movement is drawn far larger than in flight.</li></ul>`,
    acts: [['view:head', 'Rotor head'], ['view:top', 'Top'], ['view:side', 'Side'], ['head:uh60', 'UH-60'], ['head:h300', '300C']],
    x: 'Conservation of angular momentum: smaller radius, higher speed. A blade that flaps <b>up tends to lead</b>, a blade that flaps <b>down tends to lag</b>.',
    q: { q: 'A blade flaps up. What does the Coriolis effect do to it?', a: ['It tends to speed up and lead', 'It tends to slow down and lag', 'Its pitch angle increases', 'Its centrifugal force disappears'], c: 0, why: 'The centre of gravity moves closer to the axis. To keep its angular momentum the blade must turn faster.' } },
  { t: 'Ground resonance', s: 'Out of balance on the ground', labels: ['Rotor centre of gravity'], set: { mode: 'reso', head: 'h300', dampOk: false },
    b: `<p>A hard touch on one skid shakes the blades out of their even spacing. The <b>rotor centre of gravity</b> leaves the mast and circles. If the fuselage rocks on its gear in the same rhythm, both <b>build each other up</b>.</p><ul><li>Rocking now: <b><span data-v="amp"></span></b>. The dampers are worn.</li><li>It takes seconds and can destroy the helicopter.</li></ul>`,
    acts: [['res:hit', 'Touch down'], ['head:r44', 'R44'], ['head:h300', '300C'], ['view:heli', 'All'], ['view:disc', 'Disc']],
    x: 'Needs <b>ground contact</b> and blades that can <b>lead and lag</b>: typical of fully articulated rotors. Triggers: hard or one-sided landing, taxiing on rough ground, bad dampers, wrong tyre or strut pressure.',
    q: { q: 'Which rotor system is most likely to suffer from ground resonance?', a: ['Fully articulated', 'Teetering, two blades', 'Semi-rigid with underslung hub', 'Any rotor in a high hover'], c: 0, why: 'Only blades that move on lead-lag hinges can bunch up and shift the rotor centre of gravity so far.' } },
  { t: 'Stopping it', s: 'Dampers, lift off, shut down', labels: ['Rotor centre of gravity'], set: { mode: 'reso', head: 'h300', dampOk: false },
    b: `<p>Touch down with worn dampers, wait for the rocking to grow, then act. Rocking: <b><span data-v="amp"></span></b>.</p>${CV('amp', 'Rocking of the fuselage over time')}<ul><li>Rotor speed in the normal range: <b>lift off</b>. In the air the fuselage has nothing to rock on.</li><li>Too slow to fly: <b>collective down, throttle closed</b>, rotor brake if fitted.</li></ul>`,
    acts: [['res:hit', 'Touch down'], ['res:lift', 'Lift off'], ['res:down', 'Shut down'], ['damp:1', 'Good dampers'], ['damp:0', 'Worn dampers']],
    x: 'First choice with flying rotor speed: <b>immediately lift off</b> to a hover. Otherwise lower the collective and close the throttle.',
    q: { q: 'Ground resonance starts after landing. Rotor speed is still in the normal range. Best action?', a: ['Lift off immediately', 'Wait until the dampers calm it', 'Full aft cyclic', 'Apply full pedal'], c: 0, why: 'Without ground contact the fuselage loses its spring, the blades find their spacing again and the oscillation stops.' } },
  { g: 'What the head does to the helicopter' },
  { t: 'Hub moment', s: 'Two ways to turn the fuselage', labels: ['Tip path', 'Hub plane'], set: { mode: 'free', head: 'h145', stick: 'right' },
    b: `<p>The disc tilts right. In every helicopter the tilted <b>thrust</b> pulls the hub sideways. With hinge offset or stiff necks the blades also <b>lever the hub directly</b>: the hub moment. Share here: <b><span data-v="hub"></span></b>.</p>${CV('mom', 'Roll response of the five rotor heads')}<ul><li>Compare how long the fuselage takes to start rolling.</li></ul>`,
    acts: HEADS5,
    x: 'More hinge offset means <b>more control power</b> and quicker response. A teetering rotor has <b>no hub moment</b>: the fuselage follows only through the thrust.',
    q: { q: 'What does a larger flapping hinge offset change?', a: ['Control power increases and the fuselage responds faster', 'Control power becomes zero', 'The phase lag rises above 90°', 'The coning angle disappears'], c: 0, why: 'The centrifugal force of the tilted disc acts on a lever arm and turns the hub.' } },
  { t: 'Low-g', s: 'When the thrust is gone', labels: ['Tip path', 'Hub plane'], set: { mode: 'free', head: 'r44', stick: 'right', g: 0 },
    b: `<p>After a sharp pushover the helicopter is weightless: <b>almost no thrust</b>. The pilot moves the cyclic right. The disc of the R44 tilts, but the <b>fuselage does not follow</b>.</p><ul><li>Bank now: <b><span data-v="bank"></span></b>.</li><li>The gap between mast and hub closes until they hit: <b>mast bumping</b>.</li><li>The other heads still turn the fuselage, through the hub moment.</li></ul>${CV('resp', 'Bank angle after the same cyclic step')}`,
    acts: [['g:0', '0 g'], ['g:1', '1 g'], ['head:r44', 'R44'], ['head:h300', '300C'], ['head:h145', 'H145']],
    x: 'Teetering rotor at low-g: <b>never use lateral cyclic first</b>. Gentle <b>aft cyclic</b> loads the rotor again, then roll level. Best: never push over.',
    q: { q: 'Why does a teetering rotor lose roll control at low-g?', a: ['Without thrust no moment acts on the fuselage', 'The swashplate jams', 'The rotor speed falls to zero', 'The phase lag becomes 180°'], c: 0, why: 'Its only control moment comes from tilted thrust. The teeter hinge itself passes no moment on.' } },
  { t: 'Which head for which job', s: 'Summary', labels: ['R44', '300C', 'UH-60', 'H125', 'H145'], set: { cmp: true, mot: 'all' },
    b: `<p>Every design is a trade: simple, smooth, agile, cheap to maintain.</p><ul><li><b>Teetering</b>: simple and cheap, no ground resonance, but dangerous at low-g.</li><li><b>Articulated</b>: smooth and proven, but many parts and possible ground resonance.</li><li><b>Flexible star, bearingless</b>: few parts and very agile, but more vibration to deal with and costly materials.</li></ul>`,
    acts: [['mot:all', 'All three'], ['mot:flap', 'Flapping'], ['mot:lag', 'Lead-lag'], ['mot:pitch', 'Feathering']],
    x: 'Exam shortcut: <b>control power</b> grows from teetering over articulated to hingeless. <b>Phase lag</b> falls in the same order.',
    q: { q: 'Put the rotor types in order of rising control power:', a: ['Teetering, articulated, hingeless', 'Hingeless, articulated, teetering', 'Articulated, teetering, hingeless', 'Teetering, hingeless, articulated'], c: 0, why: 'No hub moment, a moderate one, a large one.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'rotorkoepfe', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
function lesVal(k) {
  const H = HX(), nr = S.nr / 100;
  switch (k) {
    case 'b1': return dg(W0.b[0], W0.b[0] > 0 ? ' up' : ' down'); case 'z1': { const z = W0.z[0] || 0; return Math.abs(z) < 0.004 ? 'in the middle' : f1(Math.abs(z) / RAD) + '° ' + (z > 0 ? 'lag' : 'lead'); } case 'th1': return dg(W0.th[0]);
    case 'lift': return f1(H.m * S.mk * G * S.g / H.N / 1000) + ' kN'; case 'cf': return fmt(cfOf(H, nr) / 1000) + ' kN'; case 'cone': return dg(ROTO.b0); case 'nr': return Math.round(nrS) + '%'; case 'cfp': return Math.round(nrS * nrS / 100) + '%';
    case 'tilt': return tiltTx(ROTO.A, ROTO.B); case 'lag': return Math.round(lagOf(H) / DEG) + '°'; case 'amp': return RESO ? f1(RESO.amp * 100) + ' cm' : ''; case 'bank': return bankTx(ROTO.ph); case 'hub': return Math.round(hubK(H) / (hubK(H) + thrK(H, H.m, 1)) * 100) + '%';
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) { S.les = false; return; } const s = lessonItems[k].set; quizOff();
  if (s.cmp) { setzen('move', Object.assign({ head: S.head }, s)); reihen(); } else setzen(s.mode, s); S.les = true; go(S.view, S.cmp || !lastAnchor); syncUi();
}
// Knöpfe: head, mot, view, axes, see, ex, cone (Masse, Drehzahl, g), nr, kt, trim, stick, g, damp, res (hit, lift, down)
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v; S.play = true;
  switch (k) {
    case 'view': go(v); break; case 'head': S.head = v; uKey = ''; control(); go(S.view, true); break; case 'mot': S.mot = v; if (v === 'tilt') S.axes = false; break;
    case 'axes': case 'see': S[k] = v === '1' ? (k === 'axes' ? !S.axes : true) : false; break; case 'ex': S.ex = n; break; case 'cone': [S.mk, S.nr, S.g] = v.split(',').map(Number); break;
    case 'nr': case 'kt': S[k] = n; break; case 'g': S.g = n; uKey = ''; break; case 'trim': S.trim = v === '1'; break; case 'stick': S.stick = v; if (S.mode === 'free') uKey = ''; break;
    case 'damp': S.dampOk = v === '1'; restart(); break; case 'res': resoAct(v); break;
  }
  control(); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) {
    case 'view': case 'mot': case 'stick': return S[k] === v; case 'head': return !S.cmp && S.head === v; case 'axes': case 'see': case 'trim': return S[k] === (v === '1'); case 'ex': case 'nr': case 'kt': case 'g': return S[k] === n;
    case 'cone': return [S.mk, S.nr, S.g].join() === v; case 'damp': return S.dampOk === (v === '1'); case 'res': return !!RESO && (v === 'lift' ? !!RESO.air : v === 'down' ? RESO.nrT < 1 : false);
  } return false;
}
