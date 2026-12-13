// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Lage, Zeit und Ansicht ein.
// Inhalt nach EASA-Lernzielen 021.10.09 (Propeller) und 081.07.01–04 (Propeller in Principles of Flight), PPL P20/P80.
const LESSONS = [
  { g: 'The blade' },
  { t: 'Blade angle, helix angle and angle of attack', s: 'A blade section is a small wing',
    set: { mode: 'blade', sit: 'climb', ptype: 'fixed', flat: false, sta: 'mid', view: 'section' },
    b: `<p>Each piece of the blade moves in two directions at once: round in the <b>plane of rotation</b> (2π × radius × rev/s) and forward with the aircraft (TAS). Together it moves on a helix, and the air meets it along that path: the <b>relative airflow</b>.</p>
<ul><li><b>Blade angle</b> (magenta): between the chord line and the plane of rotation.</li><li><b>Helix angle</b> (blue): between the relative airflow and the plane of rotation.</li><li><b>Angle of attack</b> (amber): what is left between the chord and the relative airflow.</li><li>Small blade angle = <b>fine pitch</b>, large blade angle = <b>coarse pitch</b>.</li></ul>`,
    acts: [['view:section', 'Look along the blade'], ['sta:root', 'Root'], ['sta:tip', 'Tip'], ['tab:blade', 'Open the velocity triangle']],
    x: 'Blade angle = helix angle + angle of attack. Example: blade angle 30°, helix angle 22° → angle of attack 8°. Standing still the helix angle is zero and the angle of attack equals the blade angle.',
    q: { q: 'The blade angle is 25° and the helix angle 19°. What is the angle of attack?', a: ['6°', '44°', '19°', '25°'], c: 0, why: 'The angle of attack is the blade angle minus the helix angle: 25° − 19° = 6°.' } },
  { t: 'Why the blade is twisted', s: 'Same angle of attack from root to tip',
    set: { mode: 'blade', sit: 'climb', ptype: 'fixed', flat: false, sta: 'tip', view: 'prop' },
    b: `<p>The tip travels a much longer circle than the root, so it moves much faster. At the same TAS the <b>helix angle is large near the root and small near the tip</b>.</p>
<ul><li>A blade with the same blade angle everywhere would have a small angle of attack at the root and a large one at the tip.</li><li>The blade is therefore <b>twisted</b>: the blade angle decreases from root to tip so that every section works at a good angle of attack.</li><li>Switch the twist off and compare the angle of attack along the blade.</li></ul>`,
    acts: [['flat:1', 'Blade without twist'], ['flat:0', 'Real, twisted blade'], ['tab:blade', 'See the angles along the blade']],
    x: 'Blade twist: the blade angle decreases from root to tip because the rotational speed and so the helix angle change along the blade. The aim is a nearly constant angle of attack.',
    q: { q: 'Why is a propeller blade twisted?', a: ['To keep the angle of attack nearly the same along the blade', 'To make the tip stronger', 'To reduce the tip speed', 'To give a larger angle of attack at the tip'], c: 0, why: 'The helix angle falls from root to tip. A falling blade angle (twist) keeps the angle of attack close to the best value everywhere.' } },
  { t: 'Fixed pitch: the airspeed changes everything', s: 'Run-up, cruise and dive',
    set: { mode: 'blade', sit: 'run', ptype: 'fixed', flat: false, sta: 'mid', view: 'section' },
    b: `<p>A fixed-pitch propeller has one blade angle. Only the airspeed and the rpm change the angle of attack.</p>
<ul><li><b>Standing still</b>: helix angle zero, the angle of attack is the full blade angle. Largest at the start of the take-off run; parts of the blade may even be stalled.</li><li><b>Faster</b>: the helix angle grows, the angle of attack falls. Thrust and torque fall, so the rpm <b>rises</b>: slightly on the take-off run, much in a dive.</li><li>In a dive the rpm can go past the red line: reduce the power.</li><li>Best efficiency only at one combination of speed and rpm: a climb propeller (fine) or a cruise propeller (coarse) is always a compromise.</li></ul>`,
    acts: [['sit:run', 'Run-up'], ['sit:cruise', 'Cruise'], ['sit:dive', 'Dive']],
    x: 'Fixed pitch, constant rpm: more TAS → larger helix angle → smaller angle of attack → less thrust and torque. With the throttle fixed the rpm rises as the aircraft accelerates.',
    q: { q: 'A fixed-pitch propeller, throttle unchanged. The aircraft enters a dive. What happens?', a: ['The angle of attack falls and the rpm rises', 'The angle of attack rises and the rpm falls', 'The blade angle increases', 'Nothing: the rpm is set by the throttle'], c: 0, why: 'More TAS gives a larger helix angle, the angle of attack falls, the propeller absorbs less torque and speeds up.' } },
  { t: 'Windmilling', s: 'Throttle closed: the air drives the propeller',
    set: { mode: 'blade', sit: 'glide', ptype: 'fixed', flat: false, sta: 'mid', view: 'section' },
    b: `<p>With the throttle closed the rpm falls while the airspeed stays. The relative airflow now hits the blade from the front side.</p>
<ul><li>The angle of attack becomes <b>negative</b>: the force on the blade points backwards (drag) and its part in the plane of rotation <b>drives</b> the propeller.</li><li>The propeller turns the engine: it is <b>windmilling</b>, and it makes a lot of drag.</li><li>On a twin with a failed engine this drag is on the dead side and adds to the yaw. A constant-speed propeller is even worse, because the governor drives the blades to fine pitch. The cure is to <b>feather</b>.</li></ul>`,
    acts: [['sit:glide', 'Glide, throttle closed'], ['sit:cruise', 'Compare with cruise'], ['tab:gov', 'Feathering on the governor']],
    x: 'Windmilling: negative angle of attack, the aerodynamic force gives drag and turns the propeller. Feathering (about 90°) gives the least drag and stops the propeller.',
    q: { q: 'What is true for a windmilling propeller?', a: ['The angle of attack is negative and it produces drag', 'It produces a small forward thrust', 'The blade angle is about 90°', 'The engine drives it at low rpm'], c: 0, why: 'The airflow drives the propeller. The angle of attack is negative, the force has a rearward part (drag).' } },
  { t: 'Geometric pitch, effective pitch and slip', s: 'How far it moves in one turn',
    set: { mode: 'blade', sit: 'cruise', ptype: 'fixed', flat: false, sta: 'mid', view: 'helix' },
    b: `<p>The orange line is the real path of the tip through the air. The grey dashed line is the path it would take with zero angle of attack, like a screw in wood.</p>
<ul><li><b>Geometric pitch</b>: the distance it would advance in one turn = 2πr × tan(blade angle). This propeller: 60 in = 1.52 m.</li><li><b>Effective pitch</b>: the distance it really advances in one turn (TAS ÷ rev/s).</li><li><b>Slip</b> = geometric − effective pitch. No slip, no angle of attack, no thrust.</li></ul>`,
    acts: [['sit:run', 'Standing still: no advance'], ['sit:cruise', 'Cruise'], ['sit:dive', 'Dive: hardly any slip']],
    x: 'Geometric pitch = 2πr × tan(blade angle). Effective pitch = distance actually moved per revolution. Slip = geometric − effective pitch.',
    q: { q: 'What is the slip of a propeller?', a: ['Geometric pitch minus effective pitch', 'Effective pitch minus geometric pitch', 'The angle between chord and plane of rotation', 'The loss of rpm in a climb'], c: 0, why: 'The propeller advances less per turn than its geometric pitch. The difference is the slip.' } },
  { t: 'Constant speed: the blade angle follows', s: 'Good angle of attack at every speed',
    set: { mode: 'blade', sit: 'climb', ptype: 'cs', flat: false, sta: 'mid', view: 'section' },
    b: `<p>Now the blades can turn in the hub. A governor sets the blade angle so that the propeller absorbs exactly the engine power at the selected rpm.</p>
<ul><li>More TAS or more manifold pressure → <b>larger blade angle</b>, the rpm stays.</li><li>Take-off and climb: fine pitch and high rpm (here 2,700) for full power.</li><li>Cruise: lower rpm (here 2,400), the blades go coarser.</li><li>The angle of attack stays close to its best value over a wide speed range: <b>high efficiency</b>.</li></ul>`,
    acts: [['sit:climb', 'Climb'], ['sit:cruise', 'Cruise'], ['sit:dive', 'Dive'], ['pt:fixed', 'Compare: fixed pitch']],
    x: 'Constant-speed propeller: blade angle increases with TAS and with manifold pressure; selecting a lower rpm at the same power also increases the blade angle. Fine pitch and high rpm for take-off.',
    q: { q: 'Constant-speed propeller, rpm unchanged. The aircraft accelerates in level flight. What does the blade angle do?', a: ['It increases', 'It decreases', 'It stays the same', 'It goes to the fine pitch stop'], c: 0, why: 'More TAS increases the helix angle. To keep the angle of attack and the rpm, the governor coarsens the blades.' } },

  { g: 'The constant-speed unit' },
  { t: 'Flyweights, speeder spring and pilot valve', s: 'How the governor feels the rpm',
    set: { mode: 'gov', gov: 'throttle', hub: 'single', t: 0, view: 'gov' },
    b: `<p>The governor is driven by the engine. Inside, two <b>flyweights</b> swing outwards with rising rpm and lift the <b>pilot valve</b>. The <b>speeder spring</b> presses down on the valve; the propeller lever sets how hard.</p>
<ul><li><b>On speed</b>: flyweight force and spring balance, the valve closes the port, the oil in the hub is trapped.</li><li><b>Overspeed</b>: flyweights out, valve up: the blades go coarser until the rpm is back.</li><li><b>Underspeed</b>: flyweights in, valve down: the blades go finer.</li><li>The governor has its own gear pump to raise the engine oil pressure, for quick pitch changes.</li></ul>`,
    acts: [['view:gov', 'Close-up of the governor'], ['view:hub', 'Look into the hub'], ['t:4', 'Open the throttle']],
    x: 'Governor: flyweights against the speeder spring move the pilot valve. Overspeed → flyweights out → blade angle increases. Underspeed → flyweights in → blade angle decreases.',
    q: { q: 'In an overspeed, what do the flyweights of the governor do?', a: ['Move out and make the blades coarser', 'Move in and make the blades finer', 'Move out and make the blades finer', 'Compress the speeder spring to lower the rpm'], c: 0, why: 'More rpm, more centrifugal force: the flyweights move out against the spring, the pilot valve moves and the blade angle increases until the rpm is back.' } },
  { t: 'Throttle: the rpm stays, the blades move', s: 'Manifold pressure shows the power',
    set: { mode: 'gov', gov: 'throttle', hub: 'single', t: 3, view: 'all' },
    b: `<p>The throttle is opened at 4 s and closed again at 17 s. Watch the rpm in the chart and the blades.</p>
<ul><li>More power: a short overspeed, then the blades go <b>coarser</b> and the rpm is back at 2,400.</li><li>Less power: a short underspeed, the blades go <b>finer</b>.</li><li>The rpm no longer shows the power. The pilot needs the <b>manifold pressure (MAP)</b> gauge: in the governing range the throttle controls MAP.</li></ul>`,
    acts: [['t:3', 'Open the throttle'], ['t:16', 'Close the throttle'], ['tab:gov', 'See rpm and blade angle']],
    x: 'With a constant-speed propeller the throttle controls manifold pressure and the propeller lever controls rpm. Opening the throttle at a fixed lever setting increases the blade angle; the rpm stays.',
    q: { q: 'Constant-speed propeller, lever unchanged. The pilot opens the throttle. What happens after a short moment?', a: ['MAP rises, rpm stays, the blade angle increases', 'MAP and rpm rise, the blade angle stays', 'Rpm rises, the blade angle decreases', 'Nothing changes on the propeller'], c: 0, why: 'The governor coarsens the blades so that the propeller absorbs the extra power at the same rpm. The power shows on the MAP gauge.' } },
  { t: 'The propeller lever', s: 'It sets the speeder spring',
    set: { mode: 'gov', gov: 'lever', hub: 'single', t: 3, view: 'gov' },
    b: `<p>The propeller lever does not move the blades directly. It sets the force of the speeder spring.</p>
<ul><li><b>Lever forward</b>: the spring is pressed harder, the governor senses an underspeed and makes the blades finer until the rpm reaches the new value (here 2,700).</li><li><b>Lever back</b>: less spring force, the governor coarsens the blades, the rpm drops (here to 2,100); MAP rises a little.</li><li>Increase power: mixture rich, rpm up, then throttle. Reduce power: throttle first, then rpm.</li></ul>`,
    acts: [['t:3', 'Lever forward'], ['t:16', 'Lever back'], ['view:hub', 'Watch the blades']],
    x: 'Moving the propeller lever forward compresses the speeder spring: the governor senses underspeed and fines the blades, rpm increases. To increase power: rpm first, then MAP; to reduce: MAP first, then rpm.',
    q: { q: 'The pilot moves the propeller lever forward. What does the governor do?', a: ['It senses an underspeed and makes the blades finer', 'It senses an overspeed and makes the blades coarser', 'It opens the throttle', 'It drains the oil from the governor pump'], c: 0, why: 'The lever compresses the speeder spring. Compared to the new setting the rpm is too low: the governor fines the blades until the higher rpm is reached.' } },
  { t: 'Dive and climb', s: 'The governor holds the rpm',
    set: { mode: 'gov', gov: 'dive', hub: 'single', t: 2, view: 'all' },
    b: `<p>Power and lever stay. First the aircraft dives and speeds up to 155 kt, then it climbs and slows to 75 kt.</p>
<ul><li>Faster: the windmilling tendency would raise the rpm, the governor <b>coarsens</b> the blades.</li><li>Slower in the climb: the governor <b>fines</b> them.</li><li>A very quick increase of speed can be faster than the governor: an overspeed. Then reduce throttle and airspeed.</li></ul>`,
    acts: [['t:2', 'Start the dive'], ['t:16', 'Start the climb'], ['tab:gov', 'See rpm and blade angle']],
    x: 'Accelerating in level flight or a dive coarsens the blades, slowing in a climb fines them. A rapid speed increase can cause a transient overspeed.',
    q: { q: 'Constant-speed propeller, power and lever unchanged. The aircraft slows down in a climb. What happens?', a: ['The blade angle decreases, the rpm stays', 'The blade angle increases, the rpm stays', 'The rpm decreases', 'The blades go to feather'], c: 0, why: 'Less TAS gives a smaller helix angle. To keep the rpm the governor fines the blades.' } },
  { t: 'The fine pitch stop', s: 'Throttle closed: it acts like a fixed propeller',
    set: { mode: 'gov', gov: 'idle', hub: 'single', t: 3, view: 'hub' },
    b: `<p>On the approach the throttle is closed. The governor tries to hold 2,400 rpm and drives the blades finer and finer, until they reach the <b>fine pitch stop</b>.</p>
<ul><li>Now the governor cannot do more: the propeller works like a <b>fixed-pitch</b> propeller and the rpm falls below the selected value.</li><li>For the approach the lever goes fully forward (maximum rpm), so that full power is there for a go-around.</li></ul>`,
    acts: [['t:3', 'Close the throttle'], ['view:hub', 'Look into the hub'], ['tab:gov', 'See the rpm fall']],
    x: 'Once the blades reach the fine pitch stop (e.g. throttle closed) the propeller behaves as fixed-pitch and the rpm falls below the selected value.',
    q: { q: 'On the approach with the throttle closed the rpm is below the selected value. Why?', a: ['The blades are at the fine pitch stop', 'The governor has failed', 'The speeder spring is broken', 'The blades are in feather'], c: 0, why: 'The governor has fined the blades as far as it can. At the stop the propeller acts like a fixed-pitch propeller.' } },
  { t: 'Oil pressure lost', s: 'Single-engine: fine. Twin: feather',
    set: { mode: 'gov', gov: 'oil', hub: 'single', t: 3, view: 'hub' },
    b: `<p>The hub is <b>single-acting</b>: oil moves the blades one way, a natural force the other way.</p>
<ul><li><b>Single-engine</b>: oil makes the blades <b>coarser</b>; the centrifugal twisting moment of the blades makes them finer. Oil lost → <b>fine pitch</b>: full power stays available, but watch for an overspeed.</li><li><b>Twin, feathering</b>: oil makes the blades <b>finer</b>; a spring and counterweights drive them coarser up to <b>feather</b>. Oil lost → the propeller feathers.</li></ul>`,
    acts: [['hub:single', 'Single-engine'], ['hub:twin', 'Twin, feathering'], ['t:3', 'Watch from the start']],
    x: 'Single-acting hub. Most light twins: oil → fine, spring and counterweights → coarse/feather, so oil loss feathers. Many singles: oil → coarse, centrifugal twisting moment → fine, so oil loss gives fine pitch and full power.',
    q: { q: 'Light twin with feathering propellers. What happens to a propeller if its oil pressure is lost completely?', a: ['It goes to feather', 'It goes to fine pitch', 'It stays at the last blade angle', 'It goes into reverse'], c: 0, why: 'Oil holds the blades away from feather. Without oil the feathering spring and the counterweights turn the blades to feather.' } },
  { t: 'Engine failure: feather the propeller', s: 'Less drag, less yaw',
    set: { mode: 'gov', gov: 'feather', hub: 'twin', t: 2, view: 'all' },
    b: `<p>The engine of a light twin fails at 4 s. The governor still tries to hold the rpm: it drives the blades to <b>fine pitch</b>, the propeller windmills and makes a lot of drag on the dead side.</p>
<ul><li>At 12 s the pilot pulls the propeller lever through the gate to <b>FEATHER</b>: the oil is let out, spring and counterweights turn the blades to about <b>90°</b>.</li><li>The blades stand edge-on to the airflow, the propeller stops: less drag, less rudder, better climb on one engine, no further damage.</li><li><b>Centrifugal latches</b> stop the blades from feathering when the engine is shut down normally on the ground (starting with feathered blades would overload the starter).</li></ul>`,
    acts: [['t:3', 'Engine fails'], ['t:11', 'Feather'], ['view:hub', 'Look into the hub']],
    x: 'Feathering: blades turned to about 90° to the plane of rotation, chord along the airflow, the propeller stops. This removes most of the windmilling drag, reduces yaw and improves one-engine-inoperative performance.',
    q: { q: 'Why is a failed engine’s propeller feathered?', a: ['To reduce drag and yaw and stop the engine turning', 'To make it windmill and restart the engine', 'To produce reverse thrust', 'To keep the governor working'], c: 0, why: 'A windmilling propeller makes much drag on the dead side. Feathered, it stands edge-on, stops and gives the least drag.' } },

  { g: 'The turboprop' },
  { t: 'Free turbine: start with the propeller feathered', s: 'Two turbines, two shafts',
    set: { mode: 'tp', tp: 'start', t: 0, view: 'engine' },
    b: `<p>In a free-turbine turboprop (like the PT6A) the <b>compressor turbine</b> drives only the compressor (gas generator, N<sub>g</sub>). A separate <b>power turbine</b> drives the propeller through the <b>reduction gearbox</b> (N<sub>p</sub>).</p>
<ul><li>Air enters at the back, flows forward through the compressor, the reverse-flow combustion chamber and the two turbines, and leaves through the exhaust stacks at the front.</li><li>Because the shafts are separate, the engine can be <b>started with the propeller feathered</b>: little load on the starter. After start the condition lever takes the propeller out of feather.</li><li>The gearbox keeps the large propeller slow enough for a subsonic tip.</li></ul>`,
    acts: [['view:engine', 'Look into the engine'], ['t:13', 'Out of feather'], ['view:all', 'Overview']],
    x: 'Free (power) turbine: mechanically separate from the gas generator, drives the propeller through a reduction gearbox. The propeller can stay feathered during the start.',
    q: { q: 'On a free-turbine turboprop, what drives the propeller?', a: ['The power turbine, through the reduction gearbox', 'The compressor turbine, through the compressor shaft', 'The starter-generator', 'Both turbines on one shaft'], c: 0, why: 'The power turbine is free: it is not connected to the compressor and drives only the propeller.' } },
  { t: 'Flight fine pitch stop', s: 'The governor works above flight idle',
    set: { mode: 'tp', tp: 'takeoff', t: 1, view: 'all' },
    b: `<p>From flight idle to maximum power the propeller is governed like on the piston engine: the power lever sets the fuel (torque), the governor sets the blade angle for the selected N<sub>p</sub>.</p>
<ul><li>A <b>flight fine pitch stop</b> (here 15°) keeps the blades from going finer in flight. Below it the propeller would make huge drag, like a disc.</li><li>Power on a turboprop is shown as <b>torque</b>, not rpm.</li></ul>`,
    acts: [['t:1', 'Power up'], ['view:prop', 'Watch the blades'], ['tab:tp', 'See the blade angle']],
    x: 'Turboprops have a flight fine pitch stop that prevents too small a blade angle in flight. The torquemeter shows power.',
    q: { q: 'What does the flight fine pitch stop of a turboprop do?', a: ['It stops the blade angle going too small in flight', 'It stops the propeller from feathering', 'It limits the gas generator speed', 'It sets the reverse blade angle'], c: 0, why: 'In flight a blade angle below the flight fine stop would give very high drag and could overspeed the propeller. The stop prevents this.' } },
  { t: 'Beta range and reverse', s: 'The power lever sets the blade angle directly',
    set: { mode: 'tp', tp: 'landing', t: 4, view: 'all' },
    b: `<p>After touch-down the power lever is lifted over the gate behind flight idle: the <b>beta range</b>.</p>
<ul><li>In beta the power lever sets the <b>blade angle directly</b> (through the beta valve), not the governor.</li><li><b>Ground fine</b> (about 0°): almost no thrust, lots of drag: good for taxiing and braking.</li><li>Further back: <b>reverse</b> (here −15°). The propeller turns the same way, the blade angle is negative, the air is pushed forwards: reverse thrust shortens the landing roll.</li><li>Then back to ground idle at low speed, to keep debris and exhaust out of the engine.</li></ul>`,
    acts: [['t:5', 'Ground fine'], ['t:11', 'Reverse'], ['t:21', 'Back to ground idle'], ['tab:tp', 'See the blade angle']],
    x: 'Beta range: below flight idle (ground only) the power lever controls the blade angle directly. Ground fine gives drag for taxiing, reverse pitch gives reverse thrust for the landing roll. Rotation stays the same.',
    q: { q: 'In reverse pitch, what is true?', a: ['The blade angle is negative and the propeller turns the same way', 'The propeller turns the other way', 'The blades are at about 90°', 'The governor holds the rpm with a positive blade angle'], c: 0, why: 'The blades are turned past zero to a negative angle. The rotation does not change, but the air is pushed forwards.' } },
  { t: 'Engine failure on take-off: autofeather', s: 'No time to lose',
    set: { mode: 'tp', tp: 'failure', t: 4, view: 'all' },
    b: `<p>On a twin turboprop the <b>autofeather</b> system is armed for take-off. At 6 s the engine fails: torque drops while the power lever is still at take-off power.</p>
<ul><li>The system feathers the propeller automatically, faster than the crew could.</li><li>It then disarms the other engine's system, so that only one propeller can feather.</li><li>Without feathering, the windmilling propeller would make large drag and yaw towards the dead engine.</li></ul>`,
    acts: [['t:5', 'Engine fails'], ['view:prop', 'Watch the blades'], ['tab:tp', 'See the blade angle']],
    x: 'Autofeather (armed for take-off): on loss of torque with the power lever at a high setting it feathers the propeller of the failed engine and disarms the system of the other engine.',
    q: { q: 'What triggers an armed autofeather system?', a: ['Loss of torque with the power lever at a high setting', 'Pulling the condition lever to cut-off', 'A low oil quantity', 'Selecting reverse on the ground'], c: 0, why: 'Autofeather reacts to a torque loss while high power is selected: the sign of an engine failure on take-off.' } },

  { g: 'Effects on the take-off' },
  { t: 'Torque reaction', s: 'The aircraft wants to roll the other way',
    set: { mode: 'fx', fx: 'torque', dir: 'cw', t: 5, view: 'behind' },
    b: `<p>The engine turns the propeller clockwise (seen from behind). By Newton's third law the propeller turns the aircraft the other way: it wants to <b>roll left</b>.</p>
<ul><li>Strongest at high power and low airspeed: the take-off.</li><li>On the ground it presses the <b>left wheel</b> harder: more friction there, the aircraft <b>yaws left</b>.</li><li>On a twin with both propellers clockwise the torque reactions add up.</li></ul>`,
    acts: [['view:behind', 'From behind'], ['view:all', 'Overview'], ['t:5', 'Full power']],
    x: 'Torque reaction: clockwise propeller (from behind) → roll to the left; on the take-off run more load on the left wheel → yaw left. Greatest at high power, low speed.',
    q: { q: 'Propeller turning clockwise seen from the cockpit. Which way does the torque reaction roll the aircraft?', a: ['To the left', 'To the right', 'Nose up', 'It only yaws, it does not roll'], c: 0, why: 'The aircraft reacts against the propeller: the propeller turns clockwise, the aircraft rolls anticlockwise, to the left.' } },
  { t: 'Spiral slipstream', s: 'The air hits the fin from the left',
    set: { mode: 'fx', fx: 'slip', dir: 'cw', t: 6, view: 'all' },
    b: `<p>The propeller pushes the air backwards, but also sets it turning: the slipstream <b>spirals</b> around the fuselage in the direction of rotation.</p>
<ul><li>With a clockwise propeller it strikes the <b>left side of the fin</b>: the tail goes right, the nose <b>yaws left</b>.</li><li>Strongest at high power and low airspeed.</li><li>Designers offset the fin or the engine slightly. The slipstream also makes rudder and elevator work better at low speed.</li></ul>`,
    acts: [['view:all', 'Overview'], ['view:above', 'From above'], ['view:behind', 'From behind']],
    x: 'Spiral slipstream: with a clockwise propeller it strikes the left side of the fin and yaws the nose left; strongest at high power and low airspeed.',
    q: { q: 'Clockwise propeller (from behind). The spiral slipstream hits the fin on which side, and where does the nose go?', a: ['Left side, nose yaws left', 'Right side, nose yaws left', 'Left side, nose yaws right', 'Right side, nose yaws right'], c: 0, why: 'The slipstream turns with the propeller, meets the fin from the left and pushes the tail right: the nose goes left.' } },
  { t: 'P-factor (asymmetric blade effect)', s: 'The down-going blade pulls more',
    set: { mode: 'fx', fx: 'pf', dir: 'cw', t: 21, view: 'above' },
    b: `<p>After lift-off the aircraft climbs with a high angle of attack. The propeller axis is inclined to the airflow.</p>
<ul><li>The <b>down-going blade</b> (on the right with a clockwise propeller) meets the air at a larger angle of attack and speed than the up-going blade.</li><li>Its thrust is larger: the thrust centre moves right, the nose <b>yaws left</b>.</li><li>Greatest at high power, low airspeed and high angle of attack. Zero when the axis is in line with the airflow.</li></ul>`,
    acts: [['t:21', 'In the climb'], ['t:8', 'Compare: on the ground'], ['view:above', 'From above']],
    x: 'Asymmetric blade effect (P-factor): at high angle of attack the down-going blade produces more thrust. Clockwise propeller → thrust centre moves right → yaw left.',
    q: { q: 'Clockwise propeller, climb at high angle of attack. Which blade produces more thrust?', a: ['The down-going blade, on the right', 'The up-going blade, on the left', 'Both the same', 'The down-going blade, on the left'], c: 0, why: 'The down-going blade on the right meets the air at a larger angle of attack. Its thrust is larger, the aircraft yaws left.' } },
  { t: 'Gyroscopic precession', s: 'Nose up → yaw right',
    set: { mode: 'fx', fx: 'gyro', dir: 'cw', t: 15, view: 'all' },
    b: `<p>The spinning propeller is a gyroscope. A force on its disc takes effect <b>90° later</b> in the direction of rotation.</p>
<ul><li>At rotation the nose comes up: the top of the disc is pushed backwards. 90° later in the turning direction (on the right) it acts: the nose <b>yaws right</b>.</li><li>A tailwheel aircraft lowers its nose when the tail comes up on the take-off run: it yaws <b>left</b>.</li><li>Only while the attitude changes, not in steady flight.</li></ul>`,
    acts: [['t:15', 'Watch the rotation'], ['view:above', 'From above'], ['tab:fx', 'See all four']],
    x: 'Gyroscopic precession, clockwise propeller: pitching nose-up yaws right (nosewheel aircraft rotating); pitching nose-down yaws left (tailwheel aircraft raising the tail).',
    q: { q: 'Clockwise propeller (from behind). The pilot raises the nose quickly. Which way does precession yaw the aircraft?', a: ['To the right', 'To the left', 'It rolls left', 'It pitches down'], c: 0, why: 'The force acts 90° later in the direction of rotation: on the right side of the disc, the nose yaws right.' } },
  { t: 'All together: right rudder', s: 'And what changes with anticlockwise',
    set: { mode: 'fx', fx: 'all', dir: 'cw', t: 2, view: 'all' },
    b: `<p>With a clockwise propeller torque, slipstream and P-factor all yaw the aircraft <b>to the left</b> on the take-off and initial climb. The pilot holds <b>right rudder</b>.</p>
<ul><li>Largest yaw: full power, low airspeed, high angle of attack. Also on a go-around from the approach.</li><li>An <b>anticlockwise</b> propeller (some European and Russian engines) reverses every effect: yaw right, left rudder.</li><li>On a twin with both propellers clockwise the right engine's thrust is further out: the <b>left engine is critical</b>.</li></ul>`,
    acts: [['dir:cw', 'Clockwise'], ['dir:ccw', 'Anticlockwise'], ['tab:fx', 'See the yaw over time']],
    x: 'Clockwise propeller (from behind): torque rolls left, slipstream and P-factor yaw left, pitching up yaws right through precession. On the take-off: right rudder. Anticlockwise: everything reversed.',
    q: { q: 'A single-engine aircraft with an anticlockwise propeller (seen from behind) takes off. Which rudder will the pilot mostly need?', a: ['Left rudder', 'Right rudder', 'No rudder', 'Right rudder only at rotation'], c: 0, why: 'All effects are reversed with an anticlockwise propeller: the aircraft yaws right, so left rudder is needed.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1;
function buildLessons() {
  let i = 0;
  $('#lessons').innerHTML = LESSONS.map(l => l.g ? `<p class="lgrp">${l.g}</p>` : (() => { const k = i++; return `<div class="lc" data-l="${k}"><button type="button" aria-expanded="false"><span class="n">${k + 1}</span><span><b>${l.t}</b><small>${l.s}</small></span></button><div class="lb">${l.b}${l.acts ? `<div class="acts">${l.acts.map(([v, n]) => `<button type="button" class="btn" data-go="${v}">${n}</button>`).join('')}</div>` : ''}${l.x ? `<div class="ar-exam"><b>Exam tip</b> ${l.x}</div>` : ''}${l.q ? `<div class="quiz"><p class="q">${l.q.q}</p>${l.q.a.map((a, j) => `<button type="button" data-j="${j}">${a}</button>`).join('')}<p class="why"></p></div>` : ''}</div></div>`; })()).join('');
  $$('.lc>button').forEach(b => b.addEventListener('click', () => { const k = +b.parentNode.dataset.l; openLesson(curLes === k ? -1 : k); }));
  $$('.lc [data-go]').forEach(b => b.addEventListener('click', () => act(b.dataset.go)));
  // Antworten gemischt anzeigen (die richtige ist im Text immer die erste)
  $$('.quiz').forEach((q, qi) => { const Q = lessonItems[+q.closest('.lc').dataset.l].q, bs = [...q.querySelectorAll('button')], why = q.querySelector('.why'), rot = (qi * 3 + 1) % bs.length;
    bs.slice(rot).concat(bs.slice(0, rot)).forEach(b => q.insertBefore(b, why));
    bs.forEach(b => b.addEventListener('click', () => { const j = +b.dataset.j;
      bs.forEach(x => { x.disabled = true; const jj = +x.dataset.j; if (jj === Q.c) x.classList.add('ok'); else if (jj === j) x.classList.add('bad'); });
      q.querySelector('.why').innerHTML = (j === Q.c ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + Q.why; })); });
}
function openLesson(k) {
  curLes = k;
  $$('.lc').forEach(c => { const on = +c.dataset.l === k; c.classList.toggle('on', on); c.querySelector('button').setAttribute('aria-expanded', on); });
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of ['sit', 'ptype', 'flat', 'sta', 'gov', 'hub', 'tp', 'fx', 'dir']) if (s[n] !== undefined) S[n] = s[n];
  if (s.sit) { S.kt = SITS[s.sit].kt; S.thr = SITS[s.sit].thr; }
  if (s.fx) { for (const x in FXON) FXON[x] = s.fx === 'all' || s.fx === x; S.fx = 'all'; }
  S.spin = false;
  setMode(s.mode, s.t || 0, s.view || 'all');
  S.play = s.play !== 0; syncUi();
  const card = document.querySelector(`.lc[data-l="${k}"]`);
  if (card) requestAnimationFrame(() => card.scrollIntoView({ block: matchMedia('(max-width:820px)').matches ? 'start' : 'nearest', behavior: 'smooth' }));
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'sit') { S.sit = v; S.kt = SITS[v].kt; S.thr = SITS[v].thr; setMode('blade', 0, S.mode === 'blade' ? S.view : 'section'); }
  else if (k === 'pt') { S.ptype = v; if (v === 'cs') S.flat = false; setMode('blade', 0, S.mode === 'blade' ? S.view : 'section'); }
  else if (k === 'flat') { S.flat = v === '1'; S.ptype = 'fixed'; setMode('blade', 0, S.mode === 'blade' ? S.view : 'prop'); }
  else if (k === 'sta') { S.sta = v; setMode('blade', 0, S.mode === 'blade' ? S.view : 'section'); }
  else if (k === 'gov') { S.gov = v; if (v === 'feather') S.hub = 'twin'; setMode('gov', 0, S.mode === 'gov' ? S.view : 'all'); }
  else if (k === 'hub') { S.hub = v; if (v === 'single' && S.gov === 'feather') S.gov = 'oil'; setMode('gov', S.mode === 'gov' ? Math.min(S.t, 3) : 0, S.mode === 'gov' ? S.view : 'hub'); }
  else if (k === 'tp') { S.tp = v; setMode('tp', 0, S.mode === 'tp' ? S.view : 'all'); }
  else if (k === 'dir') { S.dir = v; setMode('fx', S.mode === 'fx' ? S.t : 2, S.mode === 'fx' ? S.view : 'all'); }
  S.play = true; syncUi();
}
