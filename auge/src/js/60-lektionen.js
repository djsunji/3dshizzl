// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 040.02.02 (Sehen). Gleichgewicht und Täuschungen beim Anflug stehen in orientierung/, hier geht es
// um das Auge selbst: Bild, Fehlsichtigkeit, Nachtsehen und Ausguck.
const LESSONS = [
  { g: 'The eye' },
  { t: 'From light to picture', s: 'Cornea, iris, lens, retina', labels: ['Cornea', 'Iris', 'Lens', 'Retina', 'Optic nerve'],
    set: { mode: 'eye', view: 'all', obj: 'far', logL: 3 },
    b: `<p>This is your <b>right eye</b>, cut open. Follow the yellow rays from the aircraft to the back of the eye.</p>
<ul><li>The <b>cornea</b> bends the light most: about two thirds of the total power.</li><li>The <b>iris</b> controls how much light comes in. Its opening is the pupil.</li><li>The <b>lens</b> does the fine focusing.</li><li>The <b>retina</b> turns light into nerve signals. They leave through the <b>optic nerve</b>, and the brain makes the picture.</li></ul>`,
    acts: [['view:all', 'Whole eye'], ['view:front', 'Cornea, iris and lens'], ['view:back', 'Retina and optic nerve']],
    x: 'Cornea: fixed, about 43 dioptres, roughly two thirds of the power. Lens: adjustable. Rods and cones sit in the retina. The picture on it is upside down.',
    q: { q: 'Which part of the eye bends the light most?', a: ['The cornea', 'The lens', 'The iris', 'The retina'], c: 0, why: 'The step from air into the cornea is the biggest. The lens only adds the adjustable part.' } },
  { t: 'The pupil', s: 'Fast, but it cannot do much', labels: ['Iris', 'Pupil'],
    set: { mode: 'eye', view: 'front', obj: 'far', logL: 4 },
    b: `<p>Change the light and watch the <b>iris</b>. The pupil opens from about <b>2 mm</b> in sunshine to <b>8 mm</b> in the dark.</p>
<ul><li>That is up to <b>16 times</b> more light. Between a sunny cloud and a dark night, the light changes many million times.</li><li>The pupil reacts within a second or so. The rest is done by the retina, and that takes <b>minutes</b>.</li><li>A wide pupil also shows every focusing error more clearly. That is why small errors disturb at night.</li></ul>`,
    acts: [['light:4', 'Sun on clouds'], ['light:2', 'Cockpit by day'], ['light:0', 'Dusk'], ['light:-3', 'Night']],
    x: 'The pupil adapts in about a second and changes the light by a factor of about 16. The large range of the eye comes from the chemistry of rods and cones.',
    q: { q: 'Why can the pupil alone not adapt the eye to the night?', a: ['It changes the light only by a factor of about 16', 'It needs 30 minutes to open', 'It closes in the dark', 'It works only for the cones'], c: 0, why: 'From 2 to 8 mm the area grows 16 times. The night is millions of times darker than the day.' } },
  { t: 'Focusing', s: 'Accommodation: the lens gets rounder', labels: ['Lens', 'Ciliary muscle'],
    set: { mode: 'eye', view: 'front', obj: 'far', logL: 2.5, age: 25 },
    b: `<p>Move the view from the aircraft to the instrument and on to the chart. The <b>lens</b> gets thicker each time.</p>
<ul><li>Far away: the <b>ciliary muscle</b> is relaxed, the lens is flat.</li><li>Near: the muscle tightens, the fibres slacken and the lens becomes round. This is <b>accommodation</b>.</li><li>Changing between outside and inside costs time, more so when you are tired or older. It is part of every scan.</li></ul>`,
    acts: [['obj:far', 'Aircraft outside'], ['obj:panel', 'Instrument, 80 cm'], ['obj:chart', 'Chart, 35 cm']],
    x: 'Accommodation = change of the shape of the lens by the ciliary muscle. Needed power in dioptres = 1 / distance in metres. Fatigue and age make it slower and weaker.',
    q: { q: 'What happens in the eye when you look from the horizon to the chart?', a: ['The ciliary muscle tightens and the lens gets rounder', 'The cornea gets flatter', 'The retina moves back', 'The ciliary muscle relaxes and the lens gets flatter'], c: 0, why: 'Near objects need more power. Only the lens can provide it.' } },
  { t: 'Cones and rods', s: 'A real piece of retina', labels: ['Cone', 'Rod'],
    set: { mode: 'ret', ecc: 0, retL: 2.5, view: 'patch' },
    b: `<p>You see 50 by 50 thousandths of a millimetre of retina, with the true number of cells. Move away from the centre and watch the mix change.</p>
<ul><li><b>Cones</b> (red, green, blue): colour and detail, in good light. They crowd in the <b>fovea</b>, the centre.</li><li><b>Rods</b> (violet): very sensitive, but without colour or detail. The centre has <b>none at all</b>.</li><li>Most rods stand about <b>20°</b> beside the centre.</li></ul>`,
    acts: [['ecc:0', 'Centre (fovea)'], ['ecc:4', '4° beside'], ['ecc:20', '20° beside'], ['ecc:60', '60° beside'], ['dens:1', 'Map of the whole eye']],
    x: 'About 5–7 million cones and 90–120 million rods. Fovea: only cones. Highest density of rods about 20° beside it. Cones: photopic vision and colour. Rods: scotopic vision and movement in the periphery.',
    q: { q: 'Which receptors does the centre of the fovea contain?', a: ['Only cones', 'Only rods', 'Rods and cones in equal numbers', 'None'], c: 0, why: 'That gives the best detail by day and a blind centre at night.' } },
  { t: 'Sharp only in the centre', s: 'Test your own edge of vision',
    set: { mode: 'test', test: 'edge' },
    b: `<p>Press <b>Start</b> in the picture and keep your eyes on the cross. Letters flash beside it. How far out can you still read them?</p>
<ul><li>Sharpness is full only within about <b>1 to 2°</b>. That is your thumb at arm's length.</li><li>At <b>5°</b> it is down to about a third, at <b>20°</b> to about a tenth.</li><li>The edge is still useful: it notices <b>movement</b>. Then the eye jumps there and the centre takes a closer look.</li></ul>`,
    acts: [['test:edge', 'Test again'], ['gz:0', 'In the eye: look at it'], ['gz:-8', 'In the eye: look beside it']],
    x: 'Visual acuity falls quickly with the angle from the fovea. 6/6 means: you see at 6 m what a normal eye sees at 6 m. 6/12 means: you must go to 6 m for what the normal eye sees at 12 m.',
    q: { q: 'What does a visual acuity of 6/12 mean?', a: ['You see at 6 m what a normal eye sees at 12 m', 'You see at 12 m what a normal eye sees at 6 m', 'You see six of twelve letters', 'You see twice as well as normal'], c: 0, why: 'The first number is your distance, the second one that of the normal eye.' } },
  { t: 'The blind spot', s: 'Make an aircraft disappear', labels: ['Optic nerve', 'Fovea'],
    set: { mode: 'test', test: 'blind' },
    b: `<p>Do the test in the picture. At the right distance the aircraft is <b>gone</b>, although it is still there.</p>
<ul><li>Where the <b>optic nerve</b> leaves the eye, there are no receptors. This place lies about <b>15°</b> to the outside of your field of view.</li><li>Now put the line behind it. The brain <b>fills the gap</b>: you see an unbroken line and never notice the hole.</li><li>With <b>both eyes</b> open, one eye covers for the other. It becomes dangerous when a window post hides the aircraft from one eye.</li></ul>`,
    acts: [['test:blind', 'The test'], ['gz:-15.5', 'What happens in the eye'], ['gz:0', 'Look straight at it']],
    x: 'Blind spot = optic disc, where the optic nerve leaves the retina. It lies on the nose side of the retina, so on the outer side of the field of view. Both eyes together have no blind spot by day.',
    q: { q: 'Why do you normally not notice the blind spot?', a: ['The other eye and the brain fill the gap', 'It is only present at night', 'It lies outside the field of view', 'The pupil covers it'], c: 0, why: 'The two blind spots lie at different places in the picture, and the brain completes what is missing.' } },

  { g: 'When the picture is not sharp' },
  { t: 'Short-sighted and long-sighted', s: 'Myopia and hypermetropia', labels: ['Retina', 'Glasses'],
    set: { mode: 'eye', view: 'all', obj: 'far', fault: 'myopia', age: 25, logL: 1.5 },
    b: `<p>This eye is <b>too long</b>. The rays meet before the retina and part again: the aircraft is blurred. Put the glasses on.</p>
<ul><li><b>Myopia</b> (short-sighted): sharp near, blurred far. Corrected with a <b>concave</b> lens (minus).</li><li><b>Hypermetropia</b> (long-sighted): the eye is <b>too short</b>. The picture would form behind the retina. Corrected with a <b>convex</b> lens (plus).</li><li>A young long-sighted eye can compensate by focusing all the time. This causes headaches and tired eyes.</li></ul>`,
    acts: [['fault:myopia', 'Short-sighted'], ['fault:hyper', 'Long-sighted'], ['glasses:1', 'Glasses on'], ['glasses:0', 'Glasses off'], ['obj:far', 'Aircraft'], ['obj:chart', 'Chart']],
    x: 'Myopia: long eyeball, focus in front of the retina, concave lens. Hypermetropia: short eyeball, focus behind the retina, convex lens.',
    q: { q: 'How is short-sightedness corrected?', a: ['With a concave lens', 'With a convex lens', 'With a cylindrical lens', 'With polarised glasses'], c: 0, why: 'The eye has too much power for its length. A concave lens spreads the light first.' } },
  { t: 'The ageing eye', s: 'Presbyopia: the chart moves away', labels: ['Lens', 'Glasses'],
    set: { mode: 'eye', view: 'front', obj: 'chart', fault: 'presb', age: 60, logL: 1 },
    b: `<p>The chart lies at 35 cm. Change the age and watch the <b>lens</b>: it becomes stiff and cannot round up any more.</p>
<ul><li><b>Presbyopia</b> usually starts between <b>40 and 50</b>. Far vision stays good.</li><li>First sign: you hold the chart further away, or need more light. In a dim cockpit it shows first.</li><li>Help: <b>half-moon, bifocal or varifocal</b> glasses. Full reading glasses blur the view outside.</li></ul>`,
    acts: [['age:20', '20 years'], ['age:45', '45 years'], ['age:60', '60 years'], ['glasses:1', 'Glasses on'], ['obj:panel', 'Instrument'], ['obj:far', 'Outside']],
    x: 'Presbyopia: loss of elasticity of the lens with age, a form of long-sightedness for near work. Correction with a convex lens, for pilots as look-over, bifocal or varifocal glasses.',
    q: { q: 'What causes presbyopia?', a: ['The lens loses its elasticity', 'The eyeball gets longer', 'The cornea becomes uneven', 'The pressure in the eye rises'], c: 0, why: 'The stiff lens can no longer get round enough for near objects.' } },
  { t: 'Astigmatism, cataract, glaucoma', s: 'Three more causes of poor vision', labels: ['Cornea', 'Lens', 'Retina'],
    set: { mode: 'eye', view: 'all', obj: 'panel', fault: 'astig', age: 25, logL: 2 },
    b: `<p>Compare the small picture at the top: it shows what this eye sees.</p>
<ul><li><b>Astigmatism</b>: the <b>cornea</b> is curved like a rugby ball. The yellow and blue rays meet at different places, so lines in one direction blur. Corrected with a <b>cylindrical</b> lens.</li><li><b>Cataract</b>: the <b>lens</b> becomes cloudy. Glare, pale colours, halos around lights. An artificial lens helps.</li><li><b>Glaucoma</b>: the pressure in the eye damages the optic nerve. The field of view shrinks <b>from the edge</b>, without pain and without being noticed.</li></ul>`,
    acts: [['fault:astig', 'Astigmatism'], ['fault:cat', 'Cataract'], ['fault:glau', 'Glaucoma'], ['fault:none', 'Healthy eye']],
    x: 'Astigmatism: unequal curvature of the cornea, cylindrical lens. Cataract: clouding of the lens. Glaucoma: raised pressure in the eye, loss of peripheral vision, found only in a check-up.',
    q: { q: 'Which disease reduces the field of view from the edge and often goes unnoticed?', a: ['Glaucoma', 'Cataract', 'Astigmatism', 'Presbyopia'], c: 0, why: 'The centre stays sharp for a long time. Only measuring pressure and field of view shows it early.' } },
  { t: 'Flying with glasses', s: 'What the medical requires', labels: ['Glasses'],
    set: { mode: 'eye', view: 'all', obj: 'panel', fault: 'myopia', glasses: true, age: 40, logL: 2 },
    b: `<p>Glasses are no obstacle to a licence, as long as the corrected vision is good enough and you follow a few rules:</p>
<ul><li>Class 1: <b>6/9</b> with each eye and <b>6/6</b> with both, with or without correction. Class 2: 6/12 and 6/9.</li><li>If you need glasses, wear them and carry a <b>spare pair</b> within reach.</li><li><b>Contact lenses</b>: for distance, one strength, not tinted. Dry cabin air makes them uncomfortable. Coloured or two-strength lenses are not allowed.</li><li>After <b>eye surgery</b> you are unfit at first, until the medical examiner clears you.</li></ul>`,
    acts: [['glasses:1', 'Glasses on'], ['glasses:0', 'Glasses off'], ['obj:far', 'Aircraft'], ['obj:panel', 'Instrument'], ['obj:chart', 'Chart']],
    x: 'Part-MED: one pair of glasses for all distances, spare pair available. Contact lenses monofocal, not tinted, for distance vision. No orthokeratology. Colour vision is tested with Ishihara plates.',
    q: { q: 'A pilot needs glasses to meet the vision requirements. What must be on board as well?', a: ['A spare pair of glasses', 'A pair of contact lenses', 'Tinted glasses', 'A magnifying glass'], c: 0, why: 'If the glasses break or get lost, the flight must still end safely.' } },
  { t: 'Sunglasses', s: 'Grey, not too dark, not polarised',
    set: { mode: 'look', look: 'sun', glass: 'none', gaze: [20, -4] },
    b: `<p>Low sun, haze, white clouds. Try the glasses one after the other and look outside, then at the instruments.</p>
<ul><li>Good: <b>neutral grey</b>, letting through about <b>15 to 30 %</b> of the light, with full <b>UV protection</b>.</li><li>Too dark: the instruments disappear.</li><li><b>Coloured</b> lenses change the colours of lights and displays.</li><li><b>Polarised</b> lenses can turn displays black and hide the glint of another aircraft.</li><li><b>Photochromic</b> lenses hardly darken behind a windscreen and take long to clear.</li></ul>`,
    acts: [['glass:none', 'No glasses'], ['glass:grey', 'Grey, 20 %'], ['glass:dark', 'Too dark, 3.5 %'], ['glass:yellow', 'Yellow'], ['gaze:sun', 'Towards the sun'], ['gaze:in', 'At the instruments']],
    x: 'UV and blue light increase with altitude (UV about 5 % per 1,000 ft). Choose sunglasses with neutral density, UV protection and 70–85 % absorption. No polarised or photochromic lenses.',
    q: { q: 'Which sunglasses suit flying best?', a: ['Neutral grey, unpolarised, with UV protection', 'Polarised and very dark', 'Yellow, for more contrast', 'Photochromic'], c: 0, why: 'Grey keeps the colours true, and without polarisation displays stay readable.' } },

  { g: 'Seeing at night' },
  { t: 'Day, dusk and night vision', s: 'Photopic, mesopic, scotopic', labels: ['Cone', 'Rod'],
    set: { mode: 'ret', ecc: 6, retL: 3, view: 'patch' },
    b: `<p>Dim the light and watch which cells still answer. The bright points falling in are the light.</p>
<ul><li><b>Photopic</b> (day): only <b>cones</b> work. Colour and detail, about 6/6.</li><li><b>Mesopic</b> (dusk, lit cockpit at night): <b>both</b> work, neither well.</li><li><b>Scotopic</b> (dark night): only <b>rods</b> work. No colour, sharpness about 6/60 or worse.</li><li>At dusk reds turn dark first and blue-green stays bright: rods prefer blue-green light. This is the <b>Purkinje effect</b>.</li></ul>`,
    acts: [['retL:3', 'Day'], ['retL:0', 'Dusk'], ['retL:-1.6', 'Full moon'], ['retL:-3', 'Dark night'], ['ecc:0', 'Look at the centre'], ['ecc:6', '6° beside']],
    x: 'Photopic: cones. Mesopic: rods and cones, typical for a cockpit at night. Scotopic: rods. Purkinje shift: the greatest sensitivity moves from yellow-green to blue-green.',
    q: { q: 'Which kind of vision does a pilot use in a dimly lit cockpit at night?', a: ['Mesopic', 'Photopic', 'Scotopic', 'Central rod vision'], c: 0, why: 'There is just enough light for the cones, while the rods work as well.' } },
  { t: 'Dark adaptation', s: 'Half an hour in 30 seconds', labels: ['Dim light'],
    set: { mode: 'night', t: 0, gaze: [-4, -3] },
    b: `<p>You come from a bright room and sit down in the dark. One second here is one minute. Watch the land and the stars appear.</p>
<ul><li>The <b>cones</b> are ready after about <b>7 to 10 minutes</b>. More is not possible for them.</li><li>Then the <b>rods</b> take over. They need about <b>30 minutes</b> and become some thousand times more sensitive.</li><li>The curve at the top has a <b>kink</b> where the rods overtake the cones.</li></ul>`,
    acts: [['t:0', 'Just out of the light'], ['t:7', 'Cones ready'], ['t:15', '15 minutes'], ['t:29', '30 minutes']],
    x: 'Cones adapt in about 7–10 min, rods in about 30 min (up to 45 min). Rebuilding rhodopsin (visual purple) needs vitamin A.',
    q: { q: 'How long does full adaptation of the rods to the dark take?', a: ['About 30 minutes', 'About 7 minutes', 'About 1 minute', 'About 2 hours'], c: 0, why: 'After 7 to 10 minutes only the cones are done.' } },
  { t: 'Look beside it', s: 'The night blind spot', labels: ['Dim light'],
    set: { mode: 'night', t: 29, play: false, aim: 'direct', mark: true },
    b: `<p>There is a faint light on the dark slope, inside the marked frame. You look <b>straight at it</b> and see nothing. Now look about 10° beside it.</p>
<ul><li>The centre of your eye has no rods. At night it is <b>blind</b>, over 5 to 10°.</li><li>Look <b>10 to 15° beside</b> the target: the light falls on many rods. This is <b>off-centre vision</b>.</li><li>Do not stare. After a few seconds the picture fades. Move your eyes on, <b>2 to 3 seconds</b> per place.</li></ul><p>Drag your view over the picture and find the light yourself.</p>`,
    acts: [['aim:direct', 'Straight at it'], ['aim:beside', '10° beside it'], ['aim:far', '40° beside it'], ['mark:0', 'Hide the frame']],
    x: 'At night look 10–15° beside the object, because the fovea has no rods. Scan slowly and do not stare.',
    q: { q: 'How do you best see a faint light at night?', a: ['Look 10 to 15° beside it', 'Look straight at it', 'Close one eye', 'Look at it for as long as possible'], c: 0, why: 'Beside the centre, the light meets the sensitive rods.' } },
  { t: 'Protect your night vision', s: 'One minute of white light', labels: ['Dim light'],
    set: { mode: 'night', t: 29.2, lamp: 'white', aim: 'beside', mark: true },
    b: `<p>After 30 minutes in the dark, someone switches on the white map light for <b>one minute</b>. Watch the faint light and the curve.</p>
<ul><li><b>White light</b> destroys the adaptation of the rods in seconds. Getting it back takes most of half an hour.</li><li><b>Red light</b> hardly disturbs the rods. But red and magenta on a chart vanish, and focusing gets harder.</li><li><b>One eye closed</b> in the light: that eye stays adapted.</li><li>So: dim the cockpit, use little white light, and turn it down more as the night goes on.</li></ul>`,
    acts: [['lamp:white', 'White light'], ['lamp:red', 'Red light'], ['eye:covered', 'White, one eye closed'], ['t:29', 'Before'], ['t:33', 'Two minutes after']],
    x: 'Avoid bright light 30 minutes before a night flight. Low white light is best for reading, red light keeps the adaptation but falsifies colours. Before a flash of bright light, close one eye.',
    q: { q: 'What is the disadvantage of red cockpit lighting?', a: ['Red and magenta markings on charts can no longer be seen properly', 'It destroys the adaptation of the rods at once', 'It dazzles more than white light', 'It works only by day'], c: 0, why: 'In red light, red print looks like white paper.' } },
  { t: 'Flash and laser', s: 'Seconds of blindness',
    set: { mode: 'flash', t: 0, flash: 'bolt', gaze: [-3, -2] },
    b: `<p>After five seconds something happens outside. How long until you can see again?</p>
<ul><li>A <b>lightning flash</b> bleaches the receptors. You see a dark <b>after-image</b> that moves with your eyes.</li><li>Near thunderstorms at night: turn the cockpit lights <b>full up</b>, lower the visor, one pilot looks inside.</li><li><b>Laser</b>: look away at once, shield your eyes, <b>do not rub them</b>. Lights up, autopilot on, hand over control, report it to ATC.</li></ul>`,
    acts: [['flash:bolt', 'Lightning'], ['flash:laser', 'Laser from the ground'], ['test:after', 'See an after-image yourself']],
    x: 'Flash blindness: temporary loss of vision after a bright light. Lightning: cockpit lighting to maximum. Laser: look away, light up, transfer control, report it, and see a doctor if it does not go away.',
    q: { q: 'You fly near thunderstorms at night. What protects against being blinded by lightning?', a: ['Turning up the cockpit lighting', 'Switching off all lights', 'Red lighting at minimum', 'Looking at the lightning'], c: 0, why: 'A bright cockpit keeps the pupil small and the eye less sensitive, so the instruments stay readable.' } },
  { t: 'Oxygen and smoking', s: 'The eye suffers first', labels: ['Dim light'],
    set: { mode: 'night', t: 29, play: false, aim: 'beside', mark: true, ft: 0 },
    b: `<p>The rods need a lot of oxygen. Take the cabin higher and watch the faint light and the stars.</p>
<ul><li>Night vision already gets worse from about <b>5,000 ft</b> cabin altitude.</li><li>Without oxygen, about <b>20 %</b> of the sensitivity is lost at 10,000 ft and <b>35 %</b> at 13,000 ft.</li><li>A <b>smoker</b> has carbon monoxide in the blood. At sea level, the eye already behaves as if at about 5,000 ft.</li><li>With <b>supplementary oxygen</b> it comes back quickly.</li></ul>`,
    acts: [['ft:0', 'Sea level'], ['ft:5000', '5,000 ft'], ['ft:10000', '10,000 ft'], ['ft:16000', '16,000 ft'], ['smoke:1', 'Smoker'], ['oxy:1', 'Oxygen on']],
    x: 'Night vision is the first sense to suffer from hypoxia. At night oxygen is recommended from 5,000 ft. Alcohol, tiredness and lack of vitamin A also reduce it.',
    q: { q: 'From what cabin altitude does night vision noticeably get worse without oxygen?', a: ['About 5,000 ft', 'About 10,000 ft', 'About 15,000 ft', 'About 20,000 ft'], c: 0, why: 'The retina uses a great deal of oxygen. Rods notice the lack long before you do.' } },
  { t: 'A light that wanders', s: 'Autokinesis: try it',
    set: { mode: 'test', test: 'auto' },
    b: `<p>Press <b>Start</b> and stare at the point for 20 seconds. Many people see it <b>drift</b>, although it stands still.</p>
<ul><li>In the dark, your eyes make small movements. Without anything to compare, the brain blames the <b>light</b>.</li><li>Pilots have followed stars or lights on the ground, taking them for another aircraft.</li><li>Do not stare. <b>Move your eyes</b>, look for a second reference and check the instruments. Several lights help more than one.</li></ul>`,
    acts: [['test:auto', 'Try again']],
    x: 'Autokinesis: a single fixed light in the dark seems to move after about 5–10 seconds of staring. Remedy: shift the gaze, use other references, trust the instruments.',
    q: { q: 'You stare at a single light in a dark night and it seems to move. What is the best thing to do?', a: ['Move your eyes and compare with other references', 'Stare harder', 'Follow the light', 'Switch off all instruments'], c: 0, why: 'The apparent movement comes from staring without a reference.' } },

  { g: 'Lookout' },
  { t: 'Sweep or steps', s: 'The moving eye sees nothing', labels: ['Traffic'],
    set: { mode: 'look', look: 'conv', brg: 20, how: 'sweep', t: 0 },
    b: `<p>Another Cessna comes from the right on a <b>collision course</b>. The ring shows where you look. First let the view <b>glide</b>, then use <b>steps</b>.</p>
<ul><li>While the eye moves, the brain switches the picture off (<b>saccadic suppression</b>). A smooth sweep feels thorough, but finds little.</li><li>Steps: move by <b>10° at most</b>, then <b>hold for at least one second</b>. Repeat over the whole windscreen.</li><li>Staring ahead is no better: the sharp area is only as wide as a thumb.</li></ul>`,
    acts: [['how:sweep', 'Glide smoothly'], ['how:steps', 'Steps of 10°'], ['how:stare', 'Stare ahead'], ['brg:20', 'From 20° right'], ['brg:-10', 'From 10° left']],
    x: 'Lookout: small regular eye movements of up to 10°, at least 1 second each. The eye needs the pause to focus and to recognise anything.',
    q: { q: 'What is the right way to scan the sky for traffic?', a: ['Steps of up to 10°, at least a second each', 'One smooth sweep from left to right', 'Staring straight ahead', 'Steps of 45°, half a second each'], c: 0, why: 'Only when the eye rests on a spot does a sharp picture form.' } },
  { t: 'Find it yourself', s: 'You are the lookout', labels: ['Traffic'],
    set: { mode: 'look', look: 'conv', how: 'self', t: 0 },
    b: `<p>One aircraft is on a collision course, somewhere between 30° left and 30° right. You have one minute. <b>Tap where you want to look</b>. When it is in the sharp part, tap <b>on it</b>.</p>
<ul><li>Note how small it is, and for how long.</li><li>Look near the <b>horizon</b> first. Traffic at your height is there.</li><li>By day, a good rule is about <b>16 seconds outside</b> and 4 to 5 seconds inside.</li></ul>`,
    acts: [['how:self', 'New search'], ['mark:1', 'Show it to me'], ['how:steps', 'Let the 10° steps do it']],
    x: 'Traffic on a collision course is usually close to the horizon line if it flies at the same altitude. Lights on, transponder on and radio calls help the others see you.',
    q: { q: 'Where in the windscreen do you find an aircraft that flies at your altitude?', a: ['On the horizon', 'Well above the horizon', 'Well below the horizon', 'Always straight ahead'], c: 0, why: 'Same height means same level as your eye, and that is the horizon.' } },
  { t: 'Collision course', s: 'It stands still, then it explodes', labels: ['Traffic'],
    set: { mode: 'look', look: 'conv', brg: 20, how: 'steps', mark: true, t: 20 },
    b: `<p>Watch the marked aircraft for the last seconds. It does <b>not move</b> in the windscreen. It only grows, first slowly, then suddenly.</p>
<ul><li><b>Constant bearing, no relative movement</b>: collision course. An aircraft that wanders across the windscreen will miss you.</li><li>The size doubles each time the distance halves. Most of it happens in the last seconds: the <b>blossom effect</b>.</li><li>Seeing, recognising, deciding and turning take about <b>12.5 seconds</b>. What you see later than that is too late.</li></ul>`,
    acts: [['look:conv', 'Collision course'], ['look:cross', 'It will miss'], ['t:30', '30 s left'], ['t:47.5', '12.5 s left'], ['t:57', '3 s left']],
    x: 'No relative motion = collision course. Reaction time about 12.5 s (FAA AC 90-48): see 0.1, recognise 1, notice the collision course 5, decide 4, move the controls 0.4, aircraft responds 2.',
    q: { q: 'An aircraft stays at the same place in your windscreen and grows. What does this mean?', a: ['You are on a collision course', 'It is flying away', 'It will pass behind you', 'It is flying in formation'], c: 0, why: 'Constant bearing and decreasing distance always lead to the same point.' } },
  { t: 'Behind the window post', s: 'Move your head', labels: ['Traffic'],
    set: { mode: 'look', look: 'post', mark: true, t: 24, play: false, aim: 'traffic' },
    b: `<p>The other Cessna is inside the ring, on a collision course. The <b>window post</b> hides it, and because its bearing stays constant, it will stay hidden.</p>
<ul><li>Compare <b>left eye</b> and <b>right eye</b>. They are only 6 cm apart, but each one sees past the post differently.</li><li>Now <b>lean forward</b>: the hidden sector becomes free.</li><li>A lookout always includes the <b>head</b>. In climb and descent, make gentle turns to see below and above the nose.</li></ul>`,
    acts: [['head:mid', 'Normal position'], ['head:left', 'Left eye'], ['head:right', 'Right eye'], ['head:lean', 'Lean forward']],
    x: 'Structure hides traffic, and on a collision course it hides it permanently. Move the head, lift a wing before turning, and do clearing turns.',
    q: { q: 'An aircraft on a collision course is hidden by the window post. What happens if you keep your head still?', a: ['It stays hidden until the end', 'It appears after a few seconds', 'It becomes visible as soon as it is bigger', 'The other eye always sees it'], c: 0, why: 'Its bearing does not change, so it stays behind the post.' } },
  { t: 'Empty sky', s: 'Empty field myopia', labels: ['Traffic'],
    set: { mode: 'look', look: 'empty', brg: 8, how: 'stare', focus: 'near', mark: true, t: 50, play: false, aim: 'traffic' },
    b: `<p>Milky haze, no horizon, nothing to look at. The relaxed eye does not focus on infinity but only about <b>one metre</b> away. The aircraft in the ring dissolves.</p>
<ul><li>This is <b>empty field myopia</b>. You do not notice it, as there is nothing blurred to see.</li><li>Remedy: look at something <b>far away</b> for a moment, such as the <b>wing tip</b>, a cloud edge or the ground. Then search on.</li><li>Do this again and again: the focus drifts back after about a minute.</li></ul>`,
    acts: [['focus:near', 'Eye at rest'], ['focus:far', 'After a look at the wing tip'], ['t:44', 'Further away'], ['t:50', 'Closer']],
    x: 'Without a target, the eye focuses at rest about 1 m ahead. Distant aircraft are then seen late or not at all. Look repeatedly at distant objects, for example the wing tip.',
    q: { q: 'What do you do against empty field myopia?', a: ['Look again and again at a distant object', 'Look into the empty sky for longer', 'Put on reading glasses', 'Close your eyes for a minute'], c: 0, why: 'A real target brings the focus out to far distance.' } },
  { t: 'Judging distance', s: 'Two eyes near, one is enough far away', labels: ['Convergence'],
    set: { mode: 'two', d2: 0.4, view: 'tall' },
    b: `<p>Both eyes turn towards the chart. The brain reads the distance from this <b>angle</b> and from the difference between the two pictures. Move the chart away.</p>
<ul><li>At 40 cm the angle is large, at 6 m almost nothing. Far outside, both eyes see <b>the same</b>.</li><li>Then the brain uses signs that also work with <b>one eye</b>: known size, perspective, overlap, texture, haze and movement.</li><li>These can deceive: clean air makes a mountain look nearer, haze makes a runway look further away.</li></ul>`,
    acts: [['d2:0.4', '40 cm'], ['d2:0.8', '80 cm'], ['d2:2', '2 m'], ['d2:6', '6 m']],
    x: 'Binocular cues: convergence and stereopsis, useful at short range. Monocular cues: size, perspective, overlap, texture, motion parallax, aerial perspective. They dominate at the distances of flying.',
    q: { q: 'How does a pilot mainly judge distance on approach?', a: ['With monocular cues such as size and perspective', 'With the convergence of the eyes', 'With the accommodation of the lens', 'With the blind spot'], c: 0, why: 'At several hundred metres both eyes see practically the same picture.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'auge', open: openLesson, act, isActive }); }
const DEF = { obj: 'far', fault: 'none', glasses: false, age: 30, logL: 3, dens: false, gz: 0, d2: 0.4, ecc: 0, retL: 2.5, lamp: 'none', eye: 'both', ft: 0, smoke: false, oxy: false, flash: 'bolt', mark: false, how: 'steps', look: 'conv', brg: 20, head: 'mid', focus: 'far', glass: 'none', test: 'blind' };
let curL = -1;
function openLesson(k) { curL = k;
  const s = lessonItems[k].set; Object.assign(S, DEF); S.aim = ''; for (const n in s) if (n in DEF) S[n] = s[n];
  S.play = s.play !== false; if (s.how === 'self') newSearch(); setMode(s.mode, s.t || 0, s.view); if (s.gaze) setGaze(s.gaze[0], s.gaze[1], true); if (s.aim) aimAt(s.aim, true); syncUi();
}
function isActive(c) {
  const [k, v] = c.split(':'); if (k === 'mode') return S.mode === v; if (k === 'view') return S.view === v; if (k === 't') return Math.abs(S.t - +v) < (S.play ? 1.3 : 0.6); if (k === 'light') return S.mode === 'eye' && S.logL === +v; if (k === 'aim' || k === 'gaze') return S.aim === v;
  if (MODEOF[k] && !MODEOF[k].includes(S.mode)) return false; if (k === 'lamp') return S.lamp === v && S.eye === 'both';
  if (typeof S[k] === 'boolean') return S[k] === (v === '1'); return String(S[k]) === v;
}
const MODEOF = { obj: ['eye'], fault: ['eye'], glasses: ['eye'], age: ['eye'], light: ['eye'], gz: ['eye'], dens: ['eye'], d2: ['two'], ecc: ['ret'], retL: ['ret'], lamp: ['night'], eye: ['night'], ft: ['night'], smoke: ['night'], oxy: ['night'], flash: ['flash'], how: ['look'], look: ['look'], brg: ['look'], head: ['look'], focus: ['look'], glass: ['look'], test: ['test'] };
function newSearch() { const l = S.brg; do { S.brg = Math.round((Math.random() * 60 - 30) * 2) / 2; } while (Math.abs(S.brg - l) < 6 || Math.abs(S.brg) < 3); S.mark = false; FOUND = null; }
function act(c) {
  const [k, v] = c.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { if (S.mode === 'look' && S.look === 'cross') { S.look = 'conv'; S.brg = 20; } const l = lessonItems[curL], back = v === '0' && l && l.set.t && !l.acts.some(x => x[0] === 't:0'); S.play = v === '0'; setTime(back ? l.set.t : +v); if (S.aim === 'traffic') aimAt('traffic', true); syncUi(); return; }
  if (k === 'mode') { S.play = true; startMode(v); syncUi(); return; }
  if (k === 'aim' || k === 'gaze') { aimAt(v); syncUi(); return; }
  const m = MODEOF[k], other = m && !m.includes(S.mode);
  if (k === 'light') S.logL = +v; else if (typeof S[k] === 'boolean') S[k] = v === '1'; else S[k] = /^-?[\d.]+$/.test(v) ? +v : v;
  if (k === 'lamp' && v !== 'none') S.eye = 'both'; if (k === 'eye' && v === 'covered') S.lamp = 'white';
  if (k === 'fault') { S.glasses = false; if (v === 'presb') S.age = 60; else if (v === 'hyper') S.age = 45; else if (S.age > 45) S.age = 30; } if (k === 'age' && S.fault === 'none' && v > 45) S.fault = 'presb';
  if (k === 'glasses' && S.glasses && !['myopia', 'hyper', 'presb', 'astig'].includes(S.fault)) S.fault = 'myopia'; if (k === 'gz') { S.dens = false; S.fault = 'none'; }
  if (k === 'how' && v === 'self') newSearch(); if (k === 'how') { S.look = 'conv'; S.focus = 'far'; S.head = 'mid'; if (v !== 'self') S.mark = false; if (v === 'stare') setGaze(0, 0, true); }
  if (k === 'look') { S.head = 'mid'; S.focus = v === 'empty' ? 'near' : 'far'; S.how = v === 'empty' ? 'stare' : 'steps'; S.mark = v !== 'sun'; S.glass = 'none'; if (v === 'conv' || v === 'cross') S.brg = 20; if (v === 'empty') S.brg = 8; } if (k === 'head') S.look = 'post'; if (k === 'focus') S.look = 'empty'; if (k === 'glass') S.look = 'sun'; if (k === 'brg') { S.look = 'conv'; if (S.how === 'self') S.how = 'steps'; }
  if (other) { S.play = true; if (k === 'dens') { S.dens = true; S.gz = 0; S.fault = 'none'; } setMode(m[0], startT(m[0]), { gz: v === '0' ? 'all' : 'back', dens: 'back' }[k]); if (k === 'gz') go(+v ? 'back' : 'all', true); }
  else if (['lamp', 'eye'].includes(k) && S.lamp !== 'none') { S.play = true; setTime(29.2); } else if (['flash', 'how', 'brg'].includes(k)) { S.play = true; setTime(0); } else if (k === 'look') { S.play = !['post', 'empty', 'sun'].includes(v); setTime(startT('look')); } else if (k === 'test') testReset();
  if (k === 'dens' && S.mode === 'eye') go('back'); if (k === 'gz' && S.mode === 'eye' && !other) go(+v ? 'back' : 'all'); if (k === 'd2') go(S.d2 > 0.8 ? 'teyes' : 'tall'); if (k === 'obj' && S.mode === 'eye' && !other) go(S.view);
  if (k === 'head' || k === 'focus') aimAt('traffic', true); if (S.mode === 'look' && ['look', 'how', 'brg'].includes(k)) { FOUND = null; if (S.look === 'cross' || S.look === 'post' || S.look === 'empty') aimAt('traffic', true); if (S.look === 'sun') setGaze(20, -4, true); }
  changed(); syncUi();
}
