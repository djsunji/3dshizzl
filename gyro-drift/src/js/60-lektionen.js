// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'The perfect gyro' },
  { t: 'It holds its direction', s: 'Rigidity in space', labels: ['Spin axis', 'Stand'],
    set: { mode: 'bench', base: 'turn', view: 'all' },
    b: `<p>The stand turns and tilts, but the <b>spin axis</b> (magenta) keeps pointing the same way. This is <b>rigidity</b>. The two rings, called <b>gimbals</b>, let the stand move around the rotor.</p>
<ul><li>Rigidity grows with rotor <b>speed</b>, with <b>mass</b>, and with the distance of the mass from the axis. That is why the rotor has a heavy rim.</li><li>The gyro does not know where north is or where up is. It only keeps the direction it was given, measured against the <b>stars</b>.</li><li>All errors in this model begin with that last sentence.</li></ul>`,
    acts: [['base:turn', 'Move the stand'], ['base:', 'Stand still'], ['view:top', 'From above']],
    x: 'A gyro with freedom in <b>two gimbals</b> (three axes with the spin axis) is rigid in <b>space</b>, not relative to the Earth.',
    q: { q: 'What keeps its direction when the stand of a free gyro is turned?', a: ['The spin axis, relative to space', 'The spin axis, relative to the ground', 'The outer gimbal, relative to the aircraft', 'Nothing, all parts turn with the stand'], c: 0, why: 'Rigidity is relative to space. Relative to the turning Earth, the same axis slowly seems to move.' } },
  { t: 'Push it, and it goes sideways', s: 'Precession', labels: ['Weight', 'Movement'],
    set: { mode: 'bench', push: 'end', rpm: 1, view: 'all' },
    b: `<p>A weight pulls one end of the axis <b>down</b> (red). The end does not drop. It moves <b>sideways</b> (green), 90° further round in the direction of rotation: <b>precession</b>.</p>
<ul><li>Slow rotor: the same weight moves the axis much <b>faster</b>.</li><li>Rotor stopped: the axis simply falls over.</li><li>Precession is a nuisance when it comes from friction, and a tool when the designer uses it on purpose.</li></ul>`,
    acts: [['rpm:1', 'Full speed'], ['rpm:0.35', '35 % speed'], ['rpm:0', 'Rotor stopped'], ['view:top', 'From above']],
    x: 'Rate of precession = torque / (moment of inertia × rotor speed). <b>More speed, less precession.</b>',
    q: { q: 'The vacuum pump gets weak and the rotor slows down. What happens to the wander of the gyro?', a: ['It increases, because rigidity is lower', 'It decreases, because precession is lower', 'It does not change', 'It changes direction'], c: 0, why: 'With less spin, the same small friction and imbalance move the axis faster.' } },
  { t: 'Drift or topple?', s: 'Two words for wander', labels: ['Drift', 'Topple'],
    set: { mode: 'bench', push: 'end', rpm: 0.6, view: 'all' },
    b: `<p><b>Wander</b> is any movement of the spin axis away from its reference. It has two parts with their own names.</p><p>Blue sector: the axis moves in the <b>horizontal</b> plane, this is <b>drift</b>. Amber sector: the axis tilts in the <b>vertical</b> plane, this is <b>topple</b>.</p>
<ul><li>A weight on the end of the axis makes it <b>drift</b>.</li><li>Twisting the outer ring makes it <b>topple</b>.</li><li>A gyro with a <b>vertical</b> axis can only topple. It cannot drift, because an axis that points up has no compass direction.</li></ul>`,
    acts: [['push:end', 'Weight: drift'], ['push:twist', 'Twist: topple'], ['view:top', 'From above'], ['view:side', 'From the side']],
    x: '<b>Drift</b> = wander in the horizontal plane. <b>Topple</b> = wander in the vertical plane.',
    q: { q: 'Which kind of wander is impossible for a gyro with a vertical spin axis?', a: ['Drift', 'Topple', 'Real wander', 'Apparent wander'], c: 0, why: 'Drift is a change of direction in the horizontal plane. A vertical axis has no direction there.' } },
  { t: 'Real wander', s: 'No gyro is perfect', labels: ['Spin axis'],
    set: { mode: 'bench', push: 'real', rpm: 1, view: 'all' },
    b: `<p>Nobody touches this gyro, and still the axis walks away. The line shows its path. This is <b>real wander</b>: the axis truly moves in space.</p>
<ul><li>Causes: <b>friction</b> in the gimbal bearings, a rotor or gimbal that is not perfectly <b>balanced</b>, worn parts.</li><li>It cannot be calculated in advance. It differs from one instrument to the next and from day to day.</li><li>The other kind is <b>apparent wander</b>. There the gyro is perfect and we are the ones who move. It <b>can</b> be calculated.</li></ul>`,
    acts: [['rpm:1', 'Full speed'], ['rpm:0.35', '35 % speed'], ['view:top', 'From above']],
    x: '<b>Real</b> wander: friction, imbalance. <b>Apparent</b> wander: rotation of the Earth and movement over the Earth.',
    q: { q: 'What causes real wander?', a: ['Bearing friction and imbalance', 'The rotation of the Earth', 'A flight to the east', 'The convergence of the meridians'], c: 0, why: 'The other three are causes of apparent wander. The axis stays fixed in space, only our reference moves.' } },

  { g: 'The Earth turns' },
  { t: 'Parked for a day', s: 'Look at it from space', labels: ['Gyro axis', 'Up'],
    set: { mode: 'earth', kind: 'vg', lat: 47, T: 24, view: 'space' },
    b: `<p>A perfect gyro stands in Zurich. At the start its axis points straight <b>up</b>. Then the Earth turns for 24 hours. The magenta axis never moves in space, but the green arrow, <b>up</b> in Zurich, goes round with the Earth.</p>
<ul><li>Now switch to the view from the ground: the same thing looks as if the gyro <b>topples</b> and comes back after a day.</li><li>Nothing is wrong with the gyro. Our horizon turns: <b>apparent wander</b>.</li></ul>`,
    acts: [['view:space', 'From space'], ['view:ground', 'From the ground'], ['t:0', 'Start again']],
    x: 'The Earth turns <b>15° per hour</b> (15.04°, to be exact). The combination of drift and topple depends on latitude and on the axis.',
    q: { q: 'Why does a perfect gyro on the ground seem to wander?', a: ['The Earth turns below it', 'Its bearings have friction', 'Gravity pulls on the rotor', 'The magnetic field turns it'], c: 0, why: 'The axis keeps its direction in space. The observer turns with the Earth.' } },
  { t: 'Drift follows the sine', s: 'From equator to pole', labels: ['North', 'Gyro axis'],
    set: { mode: 'earth', kind: 'dg', many: 1, T: 6, view: 'ground' },
    b: `<p>Seven directional gyros stand on one meridian, all set to <b>north</b> (green). Six hours pass. Near the pole the axis has turned far away from north, at the equator not at all.</p>
<ul><li>Drift by Earth rate = <b>15° × sin(latitude)</b> per hour.</li><li>Equator 0°, 30° latitude 7.5°, 45° latitude 10.6°, pole 15° per hour.</li><li>In the north the axis turns <b>clockwise</b> seen from above, in the south <b>anticlockwise</b>.</li></ul>`,
    acts: [['view:ground', 'Facing the meridian'], ['view:above', 'From the north'], ['t:0', 'Start again']],
    x: 'Earth rate drift of a directional gyro: <b>15 × sin(lat)</b> °/h. Maximum at the poles, <b>zero at the equator</b>.',
    q: { q: 'Where is the drift of a directional gyro due to Earth rate zero?', a: ['At the equator', 'At the poles', 'At 45° latitude', 'Nowhere'], c: 0, why: 'sin 0° = 0. At the equator the horizontal plane does not turn about the vertical.' } },
  { t: 'Topple follows the cosine', s: 'The other half', labels: ['Up', 'Gyro axis'],
    set: { mode: 'earth', kind: 'vg', many: 1, T: 6, view: 'ground' },
    b: `<p>The same seven places, but now the axes point <b>up</b>. At the equator the axis lies flat after six hours. The closer to the pole, the less it leans.</p>
<ul><li>Topple by Earth rate = <b>15° × cos(latitude)</b> per hour.</li><li>Equator 15°, 60° latitude 7.5°, pole 0° per hour.</li><li>The top always leans towards the <b>west</b> first, like a star that sets.</li><li>So a vertical gyro needs something that keeps pulling it upright: an <b>erection system</b>.</li></ul>`,
    acts: [['view:ground', 'Facing the meridian'], ['view:above', 'From the north'], ['t:0', 'Start again']],
    x: 'Vertical axis: topple <b>15 × cos(lat)</b> °/h, no drift. At the <b>pole</b> a vertical gyro stays upright by itself.',
    q: { q: 'How fast does a free gyro with a vertical axis topple at 60° N?', a: ['7.5° per hour', '13° per hour', '15° per hour', '0° per hour'], c: 0, why: '15° × cos 60° = 7.5° per hour.' } },
  { t: 'North, or east?', s: 'A free axis at the equator', labels: ['Start direction', 'Gyro axis'],
    set: { mode: 'earth', kind: 'hg', ax: 90, lat: 0, T: 6, view: 'ground' },
    b: `<p>We are at the equator with a free gyro whose axis is <b>horizontal</b> and points <b>east</b>. Its eastern end rises like a star, by 15° per hour. After six hours it points straight up.</p>
<ul><li>Turn the axis to <b>north</b>: now it lies parallel to the axis of the Earth. No drift, no topple, all day long.</li><li>At other latitudes a horizontal axis usually drifts <b>and</b> topples.</li><li>Topple of a horizontal axis = 15° × cos(latitude) × sin(direction of the axis).</li></ul>`,
    acts: [['ax:90', 'Axis to the east'], ['ax:0', 'Axis to the north'], ['ax:45', 'Axis to the north-east'], ['view:space', 'From space']],
    x: 'At the equator a horizontal axis pointing <b>north and south</b> neither drifts nor topples. Pointing <b>east and west</b> it topples 15° per hour.',
    q: { q: 'A free gyro at the equator has a horizontal axis pointing east and west. What do you see?', a: ['It topples 15° per hour and does not drift', 'It drifts 15° per hour and does not topple', 'It drifts and topples 7.5° per hour', 'Neither drift nor topple'], c: 0, why: 'cos 0° = 1 gives the full topple, sin 0° = 0 gives no drift.' } },
  { t: 'The heading reads too low', s: 'Which way is the error?', labels: ['North', 'Gyro axis'],
    set: { mode: 'earth', kind: 'dg', lat: 47, T: 6, view: 'above' },
    b: `<p>Zurich, 47° N, the aircraft is parked facing <b>north</b>. The heading indicator holds on to the magenta axis and calls it north. The axis turns clockwise, so the aircraft seems to point more and more to the <b>left</b> of it.</p>
<ul><li>After one hour the indicator shows <b>349°</b> instead of 360°, after six hours 294°.</li><li>In the <b>northern</b> hemisphere the reading <b>decreases</b>.</li><li>In the <b>southern</b> hemisphere it <b>increases</b>.</li></ul>`,
    acts: [['lat:47', '47° N'], ['lat:-47', '47° S'], ['lat:0', 'Equator'], ['view:ground', 'From the side']],
    x: 'Northern hemisphere: Earth rate makes the heading indicator <b>under-read</b>, sign <b>minus</b>. Southern hemisphere: plus.',
    q: { q: 'A heading indicator without correction is set to 090° at 30° N and left for two hours. What does it show?', a: ['075°', '105°', '082°', '098°'], c: 0, why: '15 × sin 30° = 7.5° per hour. Two hours: 15°. In the north it reads less: 090 − 15 = 075°.' } },

  { g: 'The aircraft moves' },
  { t: 'Flying makes it worse', s: 'Transport wander', labels: ['Concorde', 'North'],
    set: { mode: 'earth', kind: 'dg', lat: 50, gs: 480, trk: 90, er: 0, T: 6, crumbs: 1, view: 'route' },
    b: `<p>To see only one effect, the Earth is <b>stopped</b>. Concorde flies east along 50° N at a subsonic 480 kt. Green is <b>north</b> at each point, magenta the gyro. The meridians run together at the pole, so north itself turns from place to place.</p>
<ul><li><b>Transport wander</b> = ground speed east or west / 60 × <b>tan(latitude)</b> per hour. Here 480 / 60 × 1.19 = 9.5° per hour.</li><li>Eastbound in the north: same direction as Earth rate, the reading <b>decreases</b>.</li><li>Westbound: it <b>increases</b>.</li></ul>`,
    acts: [['trk:90', 'To the east'], ['trk:270', 'To the west'], ['trk:0', 'To the north'], ['view:route', 'The whole route']],
    x: 'Transport wander = <b>convergency</b> of the meridians that you cross. Northern hemisphere: east minus, west plus. Southern: the other way round.',
    q: { q: 'What is the transport wander at 60° N on a track of 090° with 300 kt ground speed?', a: ['About 8.7° per hour, reading decreases', 'About 8.7° per hour, reading increases', 'About 2.5° per hour, reading decreases', 'About 5° per hour, reading increases'], c: 0, why: '300 / 60 × tan 60° = 5 × 1.73 = 8.7° per hour. East in the north: minus.' } },
  { t: 'North and south are free', s: 'Along a meridian', labels: ['Concorde', 'North'],
    set: { mode: 'earth', kind: 'dg', lat: 10, gs: 480, trk: 0, er: 0, T: 6, crumbs: 1, view: 'route' },
    b: `<p>Now the flight goes due <b>north</b>, from 10° N to 58° N. Green and magenta stay together all the way: no meridian is crossed, so there is <b>no transport drift</b>.</p>
<ul><li>Switch the Earth on again: Earth rate appears, and it <b>grows</b> on the way north, because sin(latitude) grows.</li><li>A <b>vertical</b> gyro is different. It topples by ground speed / 60 per hour in every direction of flight, because the horizon tilts under it.</li></ul>`,
    acts: [['er:0', 'Earth stopped'], ['er:1', 'Earth turning'], ['kind:vg', 'Vertical axis'], ['kind:dg', 'Directional gyro']],
    x: 'Transport drift needs an <b>east or west</b> component. On a track of 000° or 180° it is <b>zero</b>.',
    q: { q: 'An aircraft flies along a meridian from 20° N to 50° N. Which statement about its directional gyro is right?', a: ['No transport wander, but Earth rate that increases', 'Transport wander that increases, no Earth rate', 'Neither Earth rate nor transport wander', 'Both stay constant'], c: 0, why: 'No meridian is crossed. Earth rate goes from 15 × sin 20° to 15 × sin 50° per hour.' } },
  { t: 'Faster than the Earth', s: 'Concorde against the clock', labels: ['Concorde', 'North'],
    set: { mode: 'earth', kind: 'dg', lat: 50, gs: 1150, trk: 270, T: 3, crumbs: 1, view: 'route' },
    b: `<p>At 50° N the ground moves east at 579 kt because the Earth turns. Concorde flies <b>west</b> with 1,150 kt. In space, it moves west, and the gyro error changes its sign.</p>
<ul><li>Earth rate: 15 × sin 50° = <b>−11.5°</b> per hour.</li><li>Transport wander: 1,150 / 60 × tan 50° = <b>+22.8°</b> per hour.</li><li>Total: <b>+11.3°</b> per hour. The reading now goes up.</li><li>At 579 kt both effects cancel. The Sun would stand still, and so would the gyro.</li></ul>`,
    acts: [['gs:1150', '1,150 kt'], ['gs:579', '579 kt'], ['gs:300', '300 kt'], ['trk:90', 'To the east'], ['trk:270', 'To the west']],
    x: 'Westbound, transport wander works <b>against</b> Earth rate in both hemispheres. Eastbound they <b>add up</b>.',
    q: { q: 'When do Earth rate and transport wander of a directional gyro act in opposite directions?', a: ['On a westbound flight', 'On an eastbound flight', 'On a northbound flight', 'Only in the southern hemisphere'], c: 0, why: 'Flying west means turning against the Earth. This holds in the north and in the south.' } },

  { g: 'Correcting the drift' },
  { t: 'The latitude nut', s: 'A small wrong for a big right', labels: ['Latitude nut', 'Earth rate', 'Nut'],
    set: { mode: 'inst', dev: 'di', lat: 47, nut: 47, view: 'nut' },
    b: `<p>On one end of the spin axis sits a small <b>nut</b> on a thread (amber). It makes this end a little heavier. The gyro answers with precession, <b>sideways</b>, exactly as fast as the Earth turns, but the other way.</p>
<ul><li>Screw it further out: more torque, more correction.</li><li>The nut is set for <b>one</b> latitude. Its correction is 15° × sin(latitude of the setting).</li><li>So the designer adds a real wander on purpose, to hide an apparent one.</li></ul>`,
    acts: [['nut:', 'No nut'], ['nut:47', 'Set for 47° N'], ['nut:70', 'Set for 70° N'], ['view:all', 'Whole instrument']],
    x: 'The latitude nut corrects only <b>Earth rate</b>, and only at the latitude it is <b>set</b> for. It does nothing against transport wander.',
    q: { q: 'What does the latitude nut of a directional gyro do?', a: ['It creates real wander equal and opposite to Earth rate', 'It raises the rotor speed', 'It locks the outer gimbal', 'It corrects transport wander'], c: 0, why: 'It applies a small torque to the inner gimbal. The precession cancels the drift by Earth rate.' } },
  { t: 'The nut in the wrong place', s: 'Home in Zurich, landing in Cape Town', labels: ['North', 'Gyro axis'],
    set: { mode: 'earth', kind: 'dg', lat: -34, nut: 47, T: 6, view: 'above' },
    b: `<p>This instrument was adjusted in Zurich for 47° N. Now it stands in Cape Town at 34° S. The nut still adds <b>+11.0°</b> per hour, and the Earth adds another <b>+8.4°</b>. Instead of cancelling, the two add up.</p>
<ul><li>At 47° N the sum is zero.</li><li>At the equator only the nut is left: +11.0° per hour.</li><li>In the other hemisphere it is worse than with no nut at all.</li></ul>`,
    acts: [['lat:47', 'Zurich, 47° N'], ['lat:0', 'Equator'], ['lat:-34', 'Cape Town, 34° S'], ['nut:', 'Without the nut']],
    x: 'Nut set for the north and used further <b>north</b>: the reading still decreases, but slowly. Used further <b>south</b>: it <b>increases</b>.',
    q: { q: 'A directional gyro is corrected for 30° N and is used at 30° S. What is the total drift?', a: ['+15° per hour', '0° per hour', '−15° per hour', '+7.5° per hour'], c: 0, why: 'Nut +7.5° and Earth +7.5° per hour: together +15° per hour, the reading increases.' } },
  { t: 'All four together', s: 'The calculation in the exam', labels: ['Concorde', 'North'],
    set: { mode: 'earth', kind: 'dg', lat: 50, gs: 480, trk: 90, nut: 30, real: 2, T: 6, crumbs: 1, view: 'route' },
    b: `<p>The total is a simple sum. Put the four lines below each other, each with its sign, and only then add. Here: 50° N, track 090°, 480 kt, nut set for 30° N, real wander +2° per hour.</p>
<ul><li><b>Earth rate:</b> −15 × sin 50° = −11.5</li><li><b>Transport:</b> −480 / 60 × tan 50° = −9.5</li><li><b>Latitude nut:</b> +15 × sin 30° = +7.5</li><li><b>Real wander:</b> +2.0</li><li><b>Total: −11.5° per hour.</b> The reading decreases.</li></ul>`,
    acts: [['trk:90', 'To the east'], ['trk:270', 'To the west'], ['nut:', 'Without the nut'], ['nut:30', 'Nut set for 30° N'], ['tab:wander', 'Own numbers']],
    x: 'Northern hemisphere: Earth rate <b>−</b>, east <b>−</b>, west <b>+</b>, nut set for north <b>+</b>. A minus means that the gyro <b>under-reads</b>.',
    q: { q: '30° N, parked, nut set for 45° N, no real wander. How does the reading change?', a: ['+3.1° per hour', '−3.1° per hour', '+10.6° per hour', '−7.5° per hour'], c: 0, why: 'Nut +15 × sin 45° = +10.6. Earth −7.5. Sum +3.1° per hour.' } },
  { t: 'Every 15 minutes', s: 'What the pilot does', labels: ['North', 'Gyro axis'],
    set: { mode: 'earth', kind: 'dg', lat: 47, gs: 110, trk: 90, nut: 47, real: -9, T: 1, view: 'above' },
    b: `<p>Nobody calculates this in a light aircraft. The pilot compares the heading indicator with the <b>magnetic compass</b> and turns the card back: at least every <b>15 minutes</b>, in straight and level flight at a steady speed.</p>
<ul><li>A drift of up to <b>3° in 15 minutes</b> is commonly accepted for a light aircraft.</li><li>This one, seen for an hour, has a tired bearing. It loses 9° per hour from friction and another 2° from the flight.</li><li>More than that: write it in the technical log. Often the vacuum is low or the bearings are worn.</li></ul>`,
    acts: [['real:-9', 'Tired bearing'], ['real:0', 'Only transport wander'], ['t:0', 'Start again']],
    x: 'Align the heading indicator with the compass about every <b>15 minutes</b>, only in <b>straight, level, unaccelerated</b> flight.',
    q: { q: 'When do you set the heading indicator to the magnetic compass?', a: ['In straight, level flight at constant speed', 'In a rate-one turn', 'During the take-off run', 'While accelerating to cruise speed'], c: 0, why: 'In turns and during speed changes the compass itself shows errors.' } },

  { g: 'Keeping the horizon upright' },
  { t: 'Four little flaps', s: 'Air-driven erection', labels: ['Vane', 'Reaction', 'Axis moves back'],
    set: { mode: 'inst', dev: 'air', tilt: 'pitch', view: 'close' },
    b: `<p>This rotor belongs to an <b>attitude indicator</b>. The air that has driven it leaves through four openings below. In front of each one hangs a <b>vane</b> like a pendulum. The axis leans: on one side the vane opens the port, on the opposite side it closes it.</p>
<ul><li>More air on one side gives a <b>reaction</b> (red).</li><li>It acts <b>90° away</b> from the lean. Precession turns it round the corner, and the axis goes back up.</li><li>Upright, all four ports are half open and the forces cancel.</li><li>The rate is slow, about <b>8° per minute</b>. The picture runs faster.</li></ul>`,
    acts: [['tilt:pitch', 'Leaning forward'], ['tilt:roll', 'Leaning to the side'], ['tilt:', 'Upright'], ['view:all', 'Whole instrument']],
    x: 'The attitude indicator is an <b>earth gyro</b>: a tied gyro with a <b>vertical</b> axis, kept there by <b>gravity</b> through its erection system.',
    q: { q: 'What do the pendulous vanes of an air-driven attitude indicator do?', a: ['They steer the exhaust air so that precession erects the axis', 'They drive the rotor', 'They stop the gimbals at 60°', 'They cool the bearings'], c: 0, why: 'Unequal exhaust gives a reaction torque. By precession it moves the axis back to the vertical.' } },
  { t: 'Switches and torque motors', s: 'Electric erection', labels: ['Level switch', 'Torque motor'],
    set: { mode: 'inst', dev: 'elec', tilt: 'pitch', view: 'all' },
    b: `<p>An electric horizon has no air. A drop of <b>mercury</b> in a small glass tube runs to the lower end and closes a contact: a <b>level switch</b>. It starts a <b>torque motor</b>, and precession does the rest.</p>
<ul><li>Leaning forward: the motor on the <b>roll</b> axis works.</li><li>Leaning to the side: the motor on the <b>pitch</b> axis works.</li><li>Always the <b>other</b> axis, because precession acts 90° further on.</li><li>For a <b>fast erection</b> the motors get a higher voltage. Use it only on the ground or in steady, level flight.</li></ul>`,
    acts: [['tilt:pitch', 'Leaning forward'], ['tilt:roll', 'Leaning to the side'], ['tilt:', 'Upright']],
    x: 'Pitch level switch → torque motor on the <b>roll</b> axis. Roll level switch → torque motor on the <b>pitch</b> axis.',
    q: { q: 'The lateral level switch of an electric horizon closes. Where does the torque act?', a: ['On the pitch axis', 'On the roll axis', 'On the spin axis', 'On the case'], c: 0, why: 'To move the axis in roll, the torque must act 90° away, on the pitch axis.' } },
  { t: 'Fooled by speed', s: 'The acceleration error', labels: ['Gyro axis', 'Apparent vertical', 'True vertical'],
    set: { mode: 'fly', prog: 'accel', view: 'gyro' },
    b: `<p>A Spitfire accelerates in level flight for 45 seconds. Pendulums cannot tell gravity from acceleration. They hang <b>backwards</b>, so the apparent vertical (yellow) leans <b>forward</b>, and the erection system pulls the gyro after it.</p>
<ul><li>The horizon bar sinks: the instrument shows a <b>climb</b> of up to 6°, although the aircraft flies level.</li><li>After that it needs about the same time again to come back.</li><li>A pilot who believes it pushes the nose <b>down</b>. Close to the ground, for example after take-off at night, that is dangerous.</li></ul>`,
    acts: [['t:0', 'From the start'], ['t:12', 'After 45 seconds'], ['t:25', 'One minute later'], ['view:chase', 'Outside view']],
    x: 'Acceleration: false <b>climb</b>. Deceleration: false <b>descent</b>. An air-driven horizon also shows a small false <b>right bank</b> when it accelerates (anticlockwise rotor).',
    q: { q: 'What does an air-driven attitude indicator show during a long acceleration in level flight?', a: ['A climb', 'A descent', 'A steep left turn', 'The correct attitude'], c: 0, why: 'The vanes hang back and erect the axis to a false vertical that leans forward.' } },
  { t: 'Fooled by a turn', s: '90°, 180°, 270°, 360°', labels: ['Gyro axis', 'Apparent vertical', 'True vertical'],
    set: { mode: 'fly', prog: 'turn', view: 'gyro' },
    b: `<p>A Cessna 172 flies a full <b>rate-one</b> turn to the right. In the turn the apparent vertical leans <b>inwards</b>. The gyro follows it slowly, while the direction of "inwards" keeps turning with the aircraft.</p>
<ul><li>After <b>90°</b>: a little climb, too <b>little</b> bank.</li><li>After <b>180°</b>: the largest climb error, about 5°, bank nearly right.</li><li>After <b>270°</b>: climb, too <b>much</b> bank.</li><li>After <b>360°</b>: both almost gone. The errors have cancelled.</li></ul>`,
    acts: [['t:8.6', 'After 90°'], ['t:16.1', 'After 180°'], ['t:23.6', 'After 270°'], ['t:31.5', 'After 360°'], ['prog:half', 'Roll out at 180°']],
    x: 'Turning error, simple horizon: 90° <b>climb and under-reads</b> bank, 180° <b>climb</b>, 270° <b>climb and over-reads</b>, 360° correct.',
    q: { q: 'You roll out level after a turn of 180°. What does a simple air-driven horizon show?', a: ['A slight climb', 'A slight descent', 'A steep bank', 'Nothing, the flag appears'], c: 0, why: 'Half a turn has pushed the top of the axis towards the new nose direction. The error disappears within a minute.' } },

  { g: 'When it topples' },
  { t: 'Two axes in one line', s: 'Gimbal lock', labels: ['Spin axis', 'Outer axis'],
    set: { mode: 'bench', base: 'lock', view: 'all' },
    b: `<p>The stand tilts until the <b>outer axis</b> of the gimbals lies in line with the <b>spin axis</b>. Now two axes do the same job, and one freedom is lost. Then the stand moves on: the outer ring has to <b>jump round</b> in no time.</p>
<ul><li>A real ring has mass and cannot do that. It hits the gyro with a large torque, and the axis is thrown away.</li><li>This is <b>gimbal lock</b>. To avoid it, the maker fits <b>stops</b> before the two axes meet.</li><li>But a stop also gives a torque when it is hit. So this gyro <b>topples</b> at its limits.</li></ul>`,
    acts: [['t:0', 'From the start'], ['t:8', 'In line'], ['t:12', 'The jump'], ['view:side', 'From the side']],
    x: 'Gimbal lock: the <b>spin axis</b> comes into line with the <b>outer gimbal axis</b>. The gyro loses one degree of freedom.',
    q: { q: 'When does gimbal lock occur?', a: ['When the spin axis lines up with the outer gimbal axis', 'When the rotor runs too fast', 'When the latitude nut is lost', 'When both gimbals are at right angles'], c: 0, why: 'At right angles all is well. In line, one freedom of movement is missing.' } },
  { t: 'Loop in a Spitfire', s: 'The horizon hits its stops', labels: ['Gyro axis', 'True vertical'],
    set: { mode: 'fly', prog: 'loop', view: 'chase' },
    b: `<p>Spitfire V with an early air-driven horizon. Its limits here: <b>60° in pitch, 110° in bank</b>. Watch the two dials in the loop. At 60° nose up the inner ring hits its stop, and the axis is thrown sideways.</p>
<ul><li>From then on the instrument shows nonsense. Back in level flight it still does.</li><li>A slow <b>roll</b> does the same when the bank passes 110°.</li><li>That is why pilots <b>caged</b> (locked) such gyros before aerobatics.</li><li>Later electric types allow the full roll and about 85° in pitch.</li></ul>`,
    acts: [['prog:loop', 'Loop'], ['prog:roll', 'Slow roll'], ['view:gyro', 'Look inside'], ['view:far', 'The whole path']],
    x: 'Typical limits: air-driven horizon about <b>±60° pitch, ±110° bank</b>. Electric: about <b>±85° pitch</b>, roll free. Directional gyro: about <b>±55°</b>.',
    q: { q: 'What happens when an air-driven attitude indicator exceeds its pitch limit?', a: ['The gimbal hits a stop and the gyro topples', 'The rotor stops', 'The instrument corrects itself at once', 'Only the heading becomes wrong'], c: 0, why: 'The stop gives a torque, and precession throws the axis away. The attitude is useless until it has erected again.' } },
  { t: 'Ten minutes of nonsense', s: 'The way back', labels: ['Gyro axis', 'True vertical'],
    set: { mode: 'fly', prog: 'loop', t: 24, view: 'gyro' },
    b: `<p>The loop is over and the Spitfire flies level. The gyro leans by more than 80°. The vanes pull it up at <b>8° per minute</b>. The picture now runs 51 times faster.</p>
<ul><li>80° / 8° per minute = about <b>10 minutes</b>. The Royal Air Force manual gives 10 to 15 minutes for this early type.</li><li>With a <b>caging</b> knob or <b>fast erection</b> it takes much less. Both set the gyro to the attitude of the <b>aircraft</b>, so fly straight and level first.</li><li>Until then: turn indicator, airspeed, altimeter and compass.</li></ul>`,
    acts: [['t:24', 'After the loop'], ['t:30', 'Some minutes later'], ['t:38', 'Upright again'], ['view:chase', 'Outside view']],
    x: 'Cage or fast-erect only in <b>straight, level, unaccelerated</b> flight. Otherwise the gyro is erected to a wrong vertical.',
    q: { q: 'A toppled gyro leans by 40° and erects at 8° per minute. How long does it take?', a: ['5 minutes', '50 seconds', '20 minutes', '1 minute'], c: 0, why: '40 / 8 = 5 minutes.' } },
  { t: 'The card that spins', s: 'Heading indicator in a steep turn', labels: ['Gyro axis', 'North'],
    set: { mode: 'fly', prog: 'steep', view: 'gyro' },
    b: `<p>Steep turn in the Cessna with <b>60°</b> of bank. This heading indicator allows <b>55°</b> of tilt. While the nose points north nothing happens. Near <b>east</b>, the bank tilts straight along the spin axis. The ring hits its stop, and the card whips round.</p>
<ul><li>After the turn the reading is about 25° wrong.</li><li>With <b>45°</b> of bank it survives. But look at the numbers: up to <b>10°</b> wrong in the turn and right again after it. This is the <b>gimballing error</b>, pure geometry.</li><li>On the cardinal headings the gimballing error is zero.</li></ul>`,
    acts: [['prog:steep', '60° of bank'], ['prog:gimbal', '45° of bank'], ['view:chase', 'Outside view'], ['tab:topple', 'More manoeuvres']],
    x: 'Gimballing error: only while <b>banked or pitched</b>, gone in level flight. Toppling: the error <b>stays</b> until you set the card again.',
    q: { q: 'The heading indicator is wrong during a banked turn, but correct after rolling out. What was it?', a: ['Gimballing error', 'Real wander', 'Topple', 'Transport wander'], c: 0, why: 'The two rings are not at right angles in a bank. The error disappears when the wings are level.' } },
  { t: 'Four kinds of gyro', s: 'Say it in one line each', labels: ['Spin axis'],
    set: { mode: 'inst', dev: 'air', tilt: '', view: 'all' },
    b: `<p>With all of this, the four names in the exam make sense. They only say <b>what the axis is tied to</b>.</p>
<ul><li><b>Space gyro</b> (free gyro): tied to nothing. It keeps its direction in space.</li><li><b>Tied gyro:</b> held in a fixed relation to something. The directional gyro is tied to the <b>horizontal</b> plane.</li><li><b>Earth gyro:</b> a tied gyro held by <b>gravity</b> to the vertical. This is the attitude indicator.</li><li><b>Rate gyro:</b> only <b>one</b> gimbal, held by springs. It measures a rate of turn.</li></ul>`,
    acts: [['dev:air', 'Horizon, by air'], ['dev:elec', 'Horizon, electric'], ['dev:di', 'Directional gyro'], ['tab:practice', 'Practice']],
    x: 'Attitude indicator: <b>earth</b> gyro, vertical axis, 2 gimbals. Heading indicator: <b>tied</b> gyro, horizontal axis, 2 gimbals. Turn indicator: <b>rate</b> gyro, horizontal axis, 1 gimbal.',
    q: { q: 'Which gyro does an attitude indicator use?', a: ['An earth gyro with a vertical spin axis', 'A rate gyro with a horizontal spin axis', 'A space gyro with a horizontal spin axis', 'A tied gyro with one gimbal'], c: 0, why: 'Gravity, through the erection system, keeps its axis vertical.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'gyro-drift', open: setupLesson, act, isActive, after: () => changed() }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; Object.assign(S, DEFS(), s); setMode(s.mode, s.t || 0, s.view, true); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
const split = c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; };
const NUM = ['rpm', 'lat', 'gs', 'trk', 'er', 'real', 'ax'], STR = ['push', 'base', 'dev', 'tilt', 'prog', 'kind'];
function isActive(c) { const [k, v] = split(c); if (k === 'view') return S.view === v; if (k === 'nut') return v === '' ? S.nut === null : S.nut === +v; if (NUM.includes(k)) return S[k] === +v; if (STR.includes(k)) return S[k] === v; return false; }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g), stay = () => { applyMode(); buildViews(); lightMode(); runAll(S.t, 0); if (LES) LES.refresh(); changed(); syncUi(); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (views().some(q => q[0] === v)) go(v); return; }
  if (k === 't') { S.t = clamp(+v, 0, TMAX()); S.play = +v === 0; stay(); return; }
  if (k === 'nut') { S.nut = v === '' ? null : +v; S.t = 0; S.play = true; stay(); return; }
  if (k === 'kind') { S.kind = v; S.t = 0; S.play = true; stay(); return; }
  if (k === 'rpm' && !S.push) S.push = 'end';
  if (NUM.includes(k)) S[k] = +v; else if (STR.includes(k)) S[k] = v; else return; S.t = 0; S.play = true; stay();
  if (k === 'prog') go(S.view, true); if (k === 'dev') go(views().some(q => q[0] === S.view) ? S.view : 'all');
}
