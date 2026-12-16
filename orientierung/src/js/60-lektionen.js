// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 040 (Human Performance and Limitations): 040.02.02.04 Gleichgewichtsorgan und
// räumliche Desorientierung, 040.02.02.03 Sehen, mit den Anflug-Täuschungen.
const LESSONS = [
  { g: 'Balance: the inner ear' },
  { t: 'Three senses for orientation', s: 'Eyes, inner ear, seat of the pants',
    set: { mode: 'ear', ear: 'spin', t: 0, view: 'all' },
    b: `<p>On the ground three senses agree about which way is up. In cloud only two are left, and both can be fooled.</p>
<ul><li><b>Vision</b>: by far the most reliable. With a visible horizon the eyes overrule everything else.</li><li><b>Vestibular system</b> in the inner ear: three <b>semicircular canals</b> for rotation and two <b>otolith organs</b> (utricle and saccule) for gravity and linear acceleration.</li><li><b>Proprioception</b> («seat of the pants»): pressure on skin, muscles and joints. It only feels the total force and cannot tell gravity from a turn.</li></ul><p>Spatial disorientation means the pilot's sense of attitude or motion does not match reality. Without the horizon the brain trusts the inner ear, and the inner ear has limits.</p>`,
    acts: [['view:ear', 'Inner ear, magnified'], ['view:all', 'Person on the chair']],
    x: 'Vision is the dominant sense for orientation. Without visual reference the vestibular system and proprioception give false information: in IMC, believe the instruments.',
    q: { q: 'Which sense provides the most reliable orientation information in flight?', a: ['Vision', 'The semicircular canals', 'The otolith organs', 'Proprioception (seat of the pants)'], c: 0, why: 'With a visible horizon the eyes give a true picture. The vestibular system and the seat of the pants are easily fooled.' } },
  { t: 'Semicircular canals feel rotation', s: 'The fluid lags behind',
    set: { mode: 'ear', ear: 'spin', t: 2, view: 'ear' },
    b: `<p>Each canal is a ring filled with fluid, the <b>endolymph</b>. At one end the ring widens into the <b>ampulla</b>, closed by a gel flap with hair cells: the <b>cupula</b>.</p>
<ul><li>When the head starts to turn, the ring turns with it but the fluid <b>lags behind</b> by its inertia. It pushes the cupula over, the hair cells fire: you feel the turn.</li><li>Three canals at right angles cover <b>roll, pitch and yaw</b>. Here: yaw blue, pitch green, roll pink.</li><li>The canals respond to <b>angular acceleration</b>. Very gentle changes, below about 2°/s², are not detected at all.</li></ul>`,
    acts: [['t:3', 'The chair starts'], ['t:8', 'Cupula bent'], ['view:all', 'Whole picture']],
    x: 'Semicircular canals detect angular acceleration (roll, pitch, yaw). The endolymph lags behind the moving canal and deflects the cupula. Accelerations below the threshold (about 2°/s²) are not sensed.',
    q: { q: 'What do the semicircular canals detect?', a: ['Angular acceleration', 'Linear acceleration', 'Gravity', 'Constant angular velocity'], c: 0, why: 'A change in rotation makes the endolymph lag and bends the cupula. Linear acceleration and gravity are sensed by the otoliths.' } },
  { t: 'A steady turn is not felt', s: 'The cupula springs back',
    set: { mode: 'ear', ear: 'spin', t: 12, view: 'all' },
    b: `<p>The chair keeps turning at 90°/s. Watch the pink arrow above the head: that is what the person feels.</p>
<ul><li>At a constant rate the fluid is carried along by friction until it turns with the ring. The cupula springs back to the middle.</li><li>After about <b>10–30 seconds</b> (longer for fast rotation) the sensation of turning has gone, although the chair still turns.</li><li>In flight: in a long, steady turn in cloud the pilot soon feels <b>wings level</b>.</li></ul>`,
    acts: [['t:12', 'Still felt'], ['t:30', 'Fading'], ['t:44', 'Nothing felt']],
    x: 'During a prolonged constant-rate rotation the endolymph catches up and the cupula returns to neutral: after about 10–20 s no rotation is perceived.',
    q: { q: 'A pilot has been in a steady rate-one turn in cloud for 30 seconds. What does the vestibular system report?', a: ['No rotation: the turn is no longer felt', 'A turn in the same direction, at the same rate', 'A turn in the opposite direction', 'A climb'], c: 0, why: 'At constant angular velocity the cupula returns to neutral. Only a change in rotation is felt.' } },
  { t: 'Stopping feels like turning back', s: 'The fluid runs on',
    set: { mode: 'ear', ear: 'spin', t: 46, view: 'all' },
    b: `<p>Now the chair stops. The ring stops with the head, but the fluid <b>runs on</b> and bends the cupula the other way.</p>
<ul><li>The person feels a turn in the <b>opposite direction</b>, strong and convincing, although nothing moves.</li><li>The eyes often jerk to and fro (nystagmus) and the person may feel sick.</li><li>In flight: rolling out of a long turn feels like starting a turn the <b>other way</b>. The pilot may roll back into the original turn.</li></ul>`,
    acts: [['t:50', 'The chair stops'], ['t:56', 'Turning back?'], ['t:80', 'Fading']],
    x: 'After a prolonged rotation, stopping produces the sensation of rotation in the opposite direction.',
    q: { q: 'After a long steady turn to the left the pilot rolls wings level. What may the pilot feel?', a: ['A turn to the right', 'A turn to the left', 'Nothing unusual', 'A pitch-up'], c: 0, why: 'The endolymph keeps moving when the turn stops and deflects the cupula the other way: it feels like a turn to the right.' } },
  { t: 'Otoliths feel gravity and tilt', s: 'Crystals on a gel layer',
    set: { mode: 'ear', ear: 'tilt', t: 0, view: 'oto' },
    b: `<p>The <b>utricle</b> (lying flat) and the <b>saccule</b> (standing upright) each hold a patch of hair cells, the <b>macula</b>.</p>
<ul><li>On the hair cells lies a gel layer with heavy crystals of calcium carbonate, the <b>otoconia</b>.</li><li>When the head tilts, gravity pulls the heavy layer downhill. The hairs bend: the brain knows which way is down.</li><li>Unlike the canals, the otoliths go on reporting a tilt for as long as it lasts.</li></ul>`,
    acts: [['t:3', 'Tilt back'], ['t:20', 'Held at 20°'], ['view:all', 'Person']],
    x: 'The otolith organs (utricle and saccule) sense linear acceleration and the direction of gravity, i.e. head tilt. They do not adapt to a sustained tilt.',
    q: { q: 'Which organ tells the brain that the head is tilted?', a: ['The otolith organs', 'The semicircular canals', 'The cochlea', 'The Eustachian tube'], c: 0, why: 'Gravity shifts the otolithic membrane on the macula of the utricle and saccule.' } },
  { t: 'Acceleration feels like tilt', s: 'The otoliths cannot tell the difference',
    set: { mode: 'ear', ear: 'accel', t: 0, view: 'all' },
    b: `<p>Now the chair stands upright on a sled that accelerates forward at 0.37 g.</p>
<ul><li>Inertia makes the heavy otolithic layer slide <b>backwards</b>, exactly as if the head were tilted back.</li><li>The otoliths only feel the resultant of gravity and acceleration. Here it points 20° backwards: the brain reads «tilted back 20°».</li><li>When the speed becomes steady the feeling fades. <b>Braking</b> slides the layer forward: it feels like tilting forward.</li></ul>`,
    acts: [['t:3', 'Accelerate'], ['t:14', 'Feels tilted back'], ['t:27', 'Brake'], ['view:oto', 'The otoliths']],
    x: 'Linear acceleration and tilt are indistinguishable for the otoliths. Forward acceleration = nose-up sensation, deceleration = nose-down sensation.',
    q: { q: 'Without outside visual reference, a strong forward acceleration gives the sensation of …', a: ['… pitching up', '… pitching down', '… rolling right', '… descending'], c: 0, why: 'The otolithic membrane lags backwards, as it would when the head tilts back: the brain interprets it as a nose-up attitude.' } },
  { t: 'Coriolis on the chair', s: 'Head down in a turn: tumbling',
    set: { mode: 'ear', ear: 'cor', t: 28, view: 'all' },
    b: `<p>The chair has turned steadily for half a minute; the turn is no longer felt. Now the person looks down quickly.</p>
<ul><li>The horizontal canal leaves the plane of rotation: its fluid now brakes, it reports a turn the other way.</li><li>The roll canal enters the plane of rotation: its fluid lags, it reports a roll.</li><li>Two canals report at once: a violent sensation of <b>tumbling</b> about an axis that makes no sense, often with nausea. This is the <b>Coriolis illusion</b>.</li></ul>`,
    acts: [['t:34', 'Before'], ['t:35', 'Head down'], ['view:ear', 'Canals']],
    x: 'Coriolis illusion: a head movement in a different plane during a prolonged rotation stimulates two canals at once and produces a strong tumbling sensation. Avoid head movements during turns in IMC.',
    q: { q: 'What causes the Coriolis illusion?', a: ['A head movement during a prolonged turn', 'A slow roll below the threshold', 'A strong forward acceleration', 'Flying over a sloping cloud layer'], c: 0, why: 'Moving the head out of the plane of rotation stimulates two semicircular canals at the same time.' } },

  { g: 'Illusions in flight' },
  { t: 'The leans', s: 'A slow roll nobody notices',
    set: { mode: 'fly', fly: 'leans', t: 0, view: 'chase', imc: 1 },
    b: `<p>A Cessna 172 in cloud. The real attitude is the aircraft; the pink ghost is the attitude the pilot <b>feels</b>.</p>
<ul><li>The aircraft rolls slowly to the right, 0.5°/s. That is below the threshold of the canals: the pilot feels <b>level</b> at 15° bank.</li><li>The pilot then notices the attitude indicator and rolls level at a normal rate. That roll <b>is</b> felt.</li><li>Result: wings level, but it feels like a <b>left bank</b>. The pilot leans to the right in the seat to feel upright.</li></ul>`,
    acts: [['t:20', 'Rolling slowly'], ['t:45', '15° bank'], ['t:53', 'The leans'], ['imc:0', 'Show the horizon'], ['imc:1', 'In cloud']],
    x: 'The leans: after a roll below the threshold, correcting to wings level creates the false sensation of banking in the opposite direction. It is the most common form of spatial disorientation.',
    q: { q: 'A pilot in IMC corrects an unnoticed right bank back to wings level. What illusion is likely?', a: ['A sensation of banking to the left', 'A sensation of banking to the right', 'A sensation of climbing', 'No illusion'], c: 0, why: 'The slow roll to the right was not sensed, the correction to the left was. The pilot now feels a left bank: the leans.' } },
  { t: 'The graveyard spiral', s: 'Feels level, spirals down',
    set: { mode: 'fly', fly: 'spiral', t: 0, view: 'chase', imc: 1 },
    b: `<p>A left turn in cloud, 25° bank. After 20 seconds it no longer feels like a turn.</p>
<ul><li>The bank creeps to 45°, unnoticed. The nose drops, the speed and the descent rate grow.</li><li>The pilot sees the altimeter unwind and <b>pulls back</b>. In a steep bank that only tightens the turn and steepens the spiral.</li><li>On recovery, the canals report the roll-out as a turn to the <b>right</b>. A pilot who believes it rolls back into the spiral.</li></ul>`,
    acts: [['t:20', 'Turn no longer felt'], ['t:50', 'Bank creeps up'], ['t:56', 'Pulling'], ['t:66', 'Roll-out'], ['tab:fly', 'Real and felt bank']],
    x: 'Graveyard spiral: in a prolonged turn the sensation of turning fades; loss of altitude leads the pilot to pull back, which tightens the spiral. Recover on instruments: wings level first, then pitch.',
    q: { q: 'In a graveyard spiral the pilot notices loss of altitude and pulls back on the controls. What happens?', a: ['The spiral tightens and the descent continues', 'The aircraft climbs back to its altitude', 'The bank angle decreases', 'The aircraft stalls immediately'], c: 0, why: 'With a steep bank, back pressure mainly tightens the turn. First roll wings level on the attitude indicator, then recover from the dive.' } },
  { t: 'Coriolis in flight', s: 'Looking down in a steep turn',
    set: { mode: 'fly', fly: 'corfly', t: 25, view: 'chase', imc: 1 },
    b: `<p>A steep turn in cloud. After half a minute the turn is no longer felt. Then the pilot drops the head to pick up a chart.</p>
<ul><li>Two canals report a rotation at the same time: the pilot feels the aircraft <b>tumble</b> in roll and pitch.</li><li>The sensation is overwhelming and may cause the pilot to make violent, wrong control inputs.</li><li>In real aircraft the turn rate is lower than on the chair, but the illusion is still strong enough to cause loss of control.</li></ul>`,
    acts: [['t:34', 'Before'], ['t:35.5', 'Head down'], ['t:43', 'Head up']],
    x: 'Avoid rapid head movements during turns, climbs or descents in IMC; keep charts and switches within easy reach and look down slowly.',
    q: { q: 'How can a pilot reduce the risk of the Coriolis illusion?', a: ['Avoid quick head movements, especially in turns', 'Fly with the head tilted into the turn', 'Close the eyes during the turn', 'Use a higher turn rate'], c: 0, why: 'The illusion needs a head movement out of the plane of rotation. Slow, minimal head movements avoid it.' } },
  { t: 'Somatogravic illusion', s: 'Going around at night',
    set: { mode: 'fly', fly: 'somato', feel: 0, t: 0, view: 'side' },
    b: `<p>The A321neo goes around at night over dark terrain. TOGA power, pitch 15°, strong acceleration.</p>
<ul><li>The otoliths add the acceleration to gravity. The felt vertical tilts back by more than 10°: 15° pitch feels like <b>25 to 30°</b>.</li><li>The same happens on a night take-off over the sea or a dark area.</li><li>This pilot trusts the attitude indicator and holds 15°. The aircraft climbs away normally; the feeling fades when the acceleration ends.</li></ul>`,
    acts: [['t:6', 'TOGA'], ['t:20', 'Feels too steep'], ['view:chase', 'Behind'], ['view:side', 'From the side']],
    x: 'Somatogravic illusion: a strong forward acceleration produces a false sensation of nose-up pitch, deceleration a false sensation of nose-down pitch. Most dangerous on take-off and go-around at night or in IMC.',
    q: { q: 'During a night go-around the pilot feels the aircraft is pitching up too steeply. Which illusion is this most likely?', a: ['Somatogravic illusion', 'The leans', 'Coriolis illusion', 'Autokinesis'], c: 0, why: 'The forward acceleration tilts the felt vertical backwards: the otoliths report more nose-up than there really is.' } },
  { t: 'Flying by feel', s: 'Pushing towards the ground',
    set: { mode: 'fly', fly: 'somato', feel: 1, t: 0, view: 'side' },
    b: `<p>The same go-around, but this pilot flies by feel. It feels much too steep, so the pilot <b>pushes the nose down</b> until it feels like 15°.</p>
<ul><li>With a lower nose the aircraft accelerates even more, and the illusion grows: the pilot pushes further.</li><li>The aircraft levels off and starts to <b>descend</b> towards the ground in the dark, at high speed.</li><li>Several fatal accidents followed exactly this pattern. Only the GPWS warning and a firm pull-up on the attitude indicator save the aircraft here.</li></ul>`,
    acts: [['t:14', 'Pushing'], ['t:24', 'Descending'], ['feel:0', 'On instruments instead'], ['feel:1', 'By feel']],
    x: 'After a night take-off or go-around, maintain the pitch attitude on the attitude indicator and monitor the vertical speed and altitude. Never correct a felt pitch-up without checking the instruments.',
    q: { q: 'What is the danger of the somatogravic illusion after a night take-off?', a: ['The pilot lowers the nose and may fly into the ground', 'The pilot pulls up too much and stalls', 'The pilot banks into a spiral', 'The pilot loses sight of the runway lights'], c: 0, why: 'The false nose-up sensation leads the pilot to push forward. The aircraft then accelerates further and may descend into terrain.' } },
  { t: 'Beating disorientation', s: 'Believe the instruments',
    set: { mode: 'fly', fly: 'leans', t: 53, view: 'chase', imc: 1 },
    b: `<p>Everyone can be disoriented: it is a normal reaction of normal senses. What matters is to recognise it and act.</p>
<ul><li><b>Type I</b> (unrecognised): the pilot does not notice anything wrong. The most dangerous. <b>Type II</b> (recognised): the pilot feels the conflict and can resolve it. <b>Type III</b> (incapacitating): overwhelming, the pilot cannot act.</li><li>Get proficient in instrument flying and keep a regular instrument scan; believe the instruments over the feeling.</li><li>Use the autopilot, avoid head movements, and do not fly into cloud without an instrument rating.</li><li>Other illusions: <b>false horizon</b> from sloping cloud tops or lights on the ground, <b>autokinesis</b> (a single light in the dark seems to move), <b>flicker vertigo</b> (propeller or strobe at 4–20 Hz).</li></ul>`,
    acts: [['imc:0', 'Horizon visible'], ['imc:1', 'In cloud'], ['felt:0', 'Hide the feeling'], ['felt:1', 'Show the feeling']],
    x: 'Spatial disorientation: Type I unrecognised, Type II recognised, Type III incapacitating. Prevention: instrument proficiency, trust the instruments, avoid head movements, use the autopilot.',
    q: { q: 'Which type of spatial disorientation is the most dangerous?', a: ['Type I: unrecognised', 'Type II: recognised', 'Type III: incapacitating', 'All are equally dangerous'], c: 0, why: 'In Type I the pilot does not know that something is wrong and therefore does nothing to correct it.' } },

  { g: 'Vision' },
  { t: 'Cones and rods', s: 'Sharp centre, sensitive edge',
    set: { mode: 'eye', eye: 'day', gaze: 0, view: 'all' },
    b: `<p>The right eye, cut open and seen from above. Light from the aircraft passes the cornea, the pupil and the lens and forms an image on the <b>retina</b>.</p>
<ul><li><b>Cones</b> (yellow): colour, fine detail, need daylight. Packed in the <b>fovea</b>, the small pit opposite the pupil: only there is vision sharp.</li><li><b>Rods</b> (violet): no colour, little detail, but very sensitive to dim light and movement. None in the fovea, most at about 20° from it.</li><li>Look beside the aircraft: its image moves off the fovea and becomes less sharp.</li></ul>`,
    acts: [['gaze:0', 'Look at it'], ['gaze:10', 'Look 10° away'], ['gaze:30', 'Look 30° away'], ['view:retina', 'The retina']],
    x: 'Cones: fovea, colour, detail, daylight (photopic vision). Rods: periphery, black and white, low light and movement (scotopic vision). There are no rods in the fovea.',
    q: { q: 'Where on the retina is visual acuity highest?', a: ['In the fovea', 'At the blind spot', 'At about 20° from the fovea', 'Evenly over the whole retina'], c: 0, why: 'The fovea contains only densely packed cones and gives the sharpest, colour vision.' } },
  { t: 'Night vision', s: 'Look beside it, give it 30 minutes',
    set: { mode: 'eye', eye: 'night', gaze: 0, t: 1800, view: 'all' },
    b: `<p>A faint light at night. Looking straight at it, it vanishes: its image falls on the fovea, where there are no rods.</p>
<ul><li><b>Off-centre viewing</b>: look about 10–20° beside the object. Its image then falls where the rods are densest.</li><li><b>Dark adaptation</b>: the cones adapt in about 7 minutes, the rods need about <b>30 minutes</b> (the pigment rhodopsin must build up). A bright light destroys it in seconds.</li><li>Dim red cockpit light helps to keep the adaptation. Hypoxia, smoking and lack of vitamin A all degrade night vision, hypoxia noticeably from about 5,000 ft cabin altitude.</li></ul>`,
    acts: [['gaze:0', 'Look straight at it'], ['gaze:15', 'Look 15° beside it'], ['t:0', 'Just switched off the light'], ['t:600', 'After 10 min'], ['t:1800', 'After 30 min']],
    x: 'At night use off-centre (peripheral) viewing, about 10° to 20° from the object. Full dark adaptation of the rods takes about 30 minutes and is lost quickly in bright light.',
    q: { q: 'How long does full dark adaptation of the eyes take?', a: ['About 30 minutes', 'About 2 minutes', 'About 7 minutes', 'About 2 hours'], c: 0, why: 'The cones adapt in about 7 minutes; the rods need about 30 minutes to reach full sensitivity.' } },
  { t: 'Blind spot and collision course', s: 'It stays still and grows',
    set: { mode: 'eye', eye: 'blind', gaze: 0, t: 0, view: 'all' },
    b: `<p>Where the optic nerve leaves the eye there are no receptors: the <b>blind spot</b>, about 15° to the side of the centre of vision.</p>
<ul><li>An aircraft on a <b>collision course</b> keeps the same bearing: it does not move in the windscreen, it only grows. Here it sits exactly in the blind spot.</li><li>For a long time it is tiny. In the last seconds it suddenly fills the view («blossom effect»): too late to avoid.</li><li>With both eyes open the other eye covers the blind spot, unless a window post or the nose blocks that eye. Move the head and scan.</li></ul>`,
    acts: [['t:0', '3 km away'], ['t:24', '600 m'], ['t:28.6', '140 m'], ['gaze:8', 'Move the eyes']],
    x: 'An aircraft on a collision course shows no relative movement: it stays at the same place in the windscreen and only grows. Scan in short movements of about 10°, at least a second each, and move the head.',
    q: { q: 'An aircraft on a collision course with you will appear …', a: ['… stationary in the windscreen, growing slowly at first and then rapidly', '… to move quickly across the windscreen', '… to move up in the windscreen', '… to shrink'], c: 0, why: 'Constant relative bearing means no movement across the field of view. The apparent size grows slowly at first, then very fast.' } },
  { t: 'Empty field myopia', s: 'Nothing to look at, focused at arm\'s length',
    set: { mode: 'eye', eye: 'myopia', focus: 'near', view: 'all' },
    b: `<p>In a featureless sky, in haze or above a uniform cloud layer, there is nothing to focus on. The eye relaxes to a focus of about <b>1–2 metres</b>.</p>
<ul><li>A distant aircraft is then out of focus: it is <b>not seen</b>, although it is in the field of view.</li><li>The lens is thicker than it should be; the image of the distant aircraft forms in front of the retina and arrives blurred.</li><li>Cure: look at something far away from time to time, a wing tip, a cloud, the horizon, to reset the focus.</li></ul>`,
    acts: [['focus:near', 'Empty sky'], ['focus:far', 'Refocus on a distant cloud'], ['view:lens', 'Lens and rays']],
    x: 'Empty field myopia: with no object to focus on, the eye focuses at about 1–2 m. Periodically focus on distant objects during the lookout.',
    q: { q: 'What is empty field myopia?', a: ['The eye focuses at a short distance when there is nothing to look at', 'Short-sightedness that develops with age', 'Loss of vision in the blind spot', 'Blurred vision caused by hypoxia'], c: 0, why: 'Without a target the eye relaxes to its resting focus of about 1–2 m, so distant objects are blurred.' } },

  { g: 'Approach illusions' },
  { t: 'Sloping runways', s: 'Upslope: feels high, flies low',
    set: { mode: 'appr', appr: 'up', t: 0, view: 'side' },
    b: `<p>Pilots learn what a runway looks like on a normal 3° approach. They fly to make the runway look like that again.</p>
<ul><li><b>Upsloping runway</b>: it looks longer and steeper than usual, as if you were too high. The pilot descends below the glide path: a <b>low approach</b>.</li><li><b>Downsloping runway</b>: it looks flatter, as if you were too low. The pilot stays above the glide path: a <b>high approach</b> and a long landing.</li><li>Green dashed: the 3° glide path. Orange: the path flown to keep the familiar picture. The PAPI shows the truth.</li></ul>`,
    acts: [['appr:up', 'Upslope'], ['appr:down', 'Downslope'], ['appr:normal', 'Flat'], ['view:pilot', 'Pilot\'s view'], ['tab:appr', 'Compare the pictures']],
    x: 'Upsloping runway: illusion of being too high → tendency to fly a low approach. Downsloping runway: illusion of being too low → high approach.',
    q: { q: 'On an approach to an upsloping runway the pilot is likely to …', a: ['… fly a lower approach than normal', '… fly a higher approach than normal', '… land long', '… feel too low'], c: 0, why: 'The upslope makes the runway look as if seen from above the glide path. Correcting for that feeling brings the aircraft low.' } },
  { t: 'Narrow and wide runways', s: 'Narrow: feels high, flies low',
    set: { mode: 'appr', appr: 'narrow', t: 0, view: 'pilot' },
    b: `<p>Pilots also judge the height from the width of the runway.</p>
<ul><li><b>Narrower</b> than usual (here 30 m instead of 45 m): it looks farther away and as if seen from higher up. The pilot flies <b>low</b>.</li><li><b>Wider</b> than usual (60 m): it looks closer, as if you were too low. The pilot flies <b>high</b> and may flare too high.</li><li><b>Haze</b> makes the runway appear farther away (low approach), <b>rain</b> on the windscreen makes it look lower in the windscreen (low approach), <b>bright lights</b> make it look closer (high approach).</li></ul>`,
    acts: [['appr:narrow', 'Narrow, 30 m'], ['appr:wide', 'Wide, 60 m'], ['appr:normal', '45 m'], ['view:side', 'From the side']],
    x: 'Narrow runway: illusion of being high → low approach. Wide runway: illusion of being low → high approach. Haze and rain: low approach. Bright runway lights: high approach.',
    q: { q: 'A pilot used to wide runways approaches a narrow one. What is the likely error?', a: ['Flying a lower approach than normal', 'Flying a higher approach than normal', 'Landing too far to the left', 'No error, width has no effect'], c: 0, why: 'The narrow runway gives the illusion of being higher than one is: the pilot descends too low.' } },
  { t: 'Black hole approach', s: 'Dark night, no lights before the runway',
    set: { mode: 'appr', appr: 'black', t: 0, view: 'side' },
    b: `<p>A clear, dark night. Before the runway there is nothing: water or unlit land. Only the runway lights and the city behind it are visible.</p>
<ul><li>Without ground lights below, the pilot has no cue for height. Many pilots keep the runway lights at the same angle in the windscreen.</li><li>That path is an arc that sags far <b>below the glide path</b> several miles out, then steepens near the runway. It can end in the water or the terrain short of the runway.</li><li>Use the ILS or the PAPI, a stabilised approach and the altimeter. Do not descend below a safe altitude on visual judgement alone.</li></ul>`,
    acts: [['t:30', 'Far out'], ['t:70', 'Lowest point'], ['view:pilot', 'Pilot\'s view'], ['view:side', 'From the side']],
    x: 'Black hole approach (dark area before the runway, lights beyond it): illusion of being too high → the pilot flies a dangerously low approach. Use the glide slope or PAPI.',
    q: { q: 'During a black hole approach the pilot tends to …', a: ['… fly too low', '… fly too high', '… land long', '… overshoot the centreline'], c: 0, why: 'With no lights below the approach the pilot feels too high and descends below the glide path, often far from the runway.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1;
let LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'orientierung', open: setupLesson, act, isActive });
}
// stellt das Modell für Lektion k ein (die Anzeige macht Rahmen.lessons)
function setupLesson(k) {
  curLes = k;
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of ['ear', 'fly', 'eye', 'appr', 'gaze']) if (s[n] !== undefined) S[n] = s[n];
  if (s.feel !== undefined) S.feel = !!s.feel;
  if (s.imc !== undefined) S.imc = !!s.imc;
  if (s.focus !== undefined) S.focusFar = s.focus === 'far';
  if (s.appr) applyAppr(s.appr);
  S.felt = true;
  setMode(s.mode, s.t || 0, s.view || 'all');
  S.play = true; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Welche Knöpfe der Lektion gerade gelten
function isActive(code) {
  const [k, v] = code.split(':');
  if (k === 'view') return S.view === v;
  if (k === 'imc') return S.imc === (v === '1');
  if (k === 'felt') return S.felt === (v === '1');
  if (k === 'feel') return S.feel === (v === '1');
  if (k === 'gaze') return S.gaze === +v;
  if (k === 'focus') return S.focusFar === (v === 'far');
  if (k === 'appr') return S.appr === v;
  if (k === 'ear') return S.mode === 'ear' && S.ear === v;
  if (k === 'fly') return S.mode === 'fly' && S.fly === v;
  if (k === 'eye') return S.mode === 'eye' && S.eye === v;
  return false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'imc') { S.imc = v === '1'; changed(); syncUi(); return; }
  if (k === 'felt') { S.felt = v === '1'; changed(); syncUi(); return; }
  if (k === 'gaze') { S.gaze = +v; changed(); syncUi(); return; }
  if (k === 'focus') { S.focusFar = v === 'far'; changed(); syncUi(); return; }
  if (k === 'feel') { S.feel = v === '1'; setMode('fly', 0, S.mode === 'fly' ? S.view : 'side'); }
  else if (k === 'ear') { S.ear = v; setMode('ear', 0, S.mode === 'ear' ? S.view : 'all'); }
  else if (k === 'fly') { S.fly = v; setMode('fly', 0, S.mode === 'fly' ? S.view : (v === 'somato' ? 'side' : 'chase')); }
  else if (k === 'eye') { S.eye = v; if (v === 'night') S.gaze = 0; setMode('eye', v === 'night' ? 1800 : 0, 'all'); }
  else if (k === 'appr') { applyAppr(v); setMode('appr', 0, S.mode === 'appr' ? S.view : 'side'); }
  S.play = true; syncUi();
}
function applyAppr(v) { S.appr = v; const a = APPR_SET[v]; if (a) { S.slope = a.slope; S.width = a.width; S.night = a.night; } }
