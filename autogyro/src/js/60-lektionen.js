// Lektionen: jede setzt Flug, Handlung, Masse, Wetter und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const VAL = k => `<b><span data-v="${k}"></span></b>`;
const LESSONS = [
  { g: 'A rotor without an engine' },
  { t: 'Looks like a helicopter, flies differently', s: 'Autogyro and R44 side by side', labels: ['Autogyro', 'Helicopter R44'], set: { kind: 'level', kt: 60, duo: true, view: 'side' },
    b: `<p>Both fly level at 60 kt. The <b>helicopter</b> drives its rotor with the engine and tilts it <b>forward</b>. The <b>autogyro</b> has a free rotor that is tilted <b>back</b>. Its engine only turns the propeller.</p><ul><li>Switch the air on: at the R44 it goes <b>down</b> through the rotor, at the autogyro it comes <b>from below</b>.</li></ul>`,
    acts: [['air:1', 'Air on'], ['air:0', 'Air off'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Other names: <b>gyroplane</b>, gyrocopter, autogiro. The rotor is in <b>autorotation all the time</b>. This is why the topic helps for the exam: the same regions and forces work in a helicopter after an engine failure.',
    q: { q: 'What drives the rotor of an autogyro in cruise?', a: ['Air that flows up through the disc', 'The engine through a gearbox', 'The propeller wash', 'An electric motor'], c: 0, why: 'The disc is tilted back, so the airflow meets it from below and keeps it turning.' } },
  { t: 'Air from below', s: 'The propeller pushes, the rotor lifts', labels: ['Air from below', 'Rotor force', 'Weight', 'Propeller thrust'], set: { kind: 'level', kt: 60, air: true, view: 'side' },
    b: `<p>The propeller pushes the autogyro forward. The rotor is tilted back by ${VAL('A')}, so the air flows <b>up through the disc</b>. That turns the rotor and gives lift.</p><ul><li>Forces: the rotor force points up and a little <b>back</b>. The propeller must balance this drag.</li></ul>`,
    acts: [['show:air', 'Airflow'], ['show:force', 'Forces'], ['kt:40', '40 kt'], ['kt:60', '60 kt'], ['kt:80', '80 kt']],
    x: 'No airspeed, no rotor drive: an autogyro <b>cannot hover</b> in still air. Slow flight needs a large disc angle, fast flight a small one.',
    q: { q: 'Why can a normal autogyro not hover in still air?', a: ['Without airflow through the disc the rotor is not driven', 'The propeller is too small', 'The tail has no rotor', 'It has only two blades'], c: 0, why: 'The rotor gets its energy only from air that flows through it, by forward speed or by descending.' } },
  { t: 'Three regions of the disc', s: 'Who drives, who brakes', labels: ['Driven region', 'Driving region', 'Stall region'], set: { kind: 'level', kt: 60, disc: true, view: 'rotor' },
    b: `<p>The <b>green</b> part drives the rotor. The <b>blue</b> tips and the <b>red</b> centre slow it down. In steady flight they are in balance.</p><ul><li>Straight down the regions are rings. With airspeed they move to the <b>retreating side</b> (left).</li></ul>`,
    acts: [['stead:vert', 'Straight down'], ['stead:35', '35 kt'], ['stead:60', '60 kt'], ['stead:85', '85 kt'], ['view:top', 'Top']],
    x: 'Exactly the picture of a helicopter in autorotation: <b>driven region</b> outside, <b>driving region</b> in the middle, <b>stall region</b> inside. Grey is the <b>reverse flow region</b> of the retreating side.',
    q: { q: 'With airspeed, to which side do the stall and driving regions move?', a: ['To the retreating side', 'To the advancing side', 'To the front', 'They stay in the centre'], c: 0, why: 'The retreating blade meets slower air at a higher angle of attack, so both regions move outwards there.' } },
  { t: 'Why the middle part drives', s: 'Lift that leans forward', labels: ['Driven region', 'Driving region', 'Stall region'], set: { kind: 'vert', disc: true, view: 'rotor', blatt: 0.45 },
    b: `<p>Lift stands at right angles to the airflow. Air from below <b>tilts it forward</b>. If the total force leans ahead of the rotor axis, it <b>pulls the blade round</b>.</p>${CV('sect', 'Forces at one section of the blade')}<ul><li>At the <b>tip</b> the airflow is flat: the force leans back.</li></ul>`,
    acts: [['blatt:0.95', 'Tip'], ['blatt:0.45', 'Middle'], ['blatt:0.13', 'Near the hub']],
    x: 'The blades of an autogyro have a <b>small fixed pitch angle</b>, a few degrees. With a large angle the drag would win and the rotor would stop.',
    q: { q: 'Where does the total air force point in the driving region?', a: ['Ahead of the axis of rotation', 'Behind the axis of rotation', 'Straight down', 'Exactly along the blade'], c: 0, why: 'Its forward part accelerates the blade in the direction of rotation.' } },
  { t: 'The rotor finds its own speed', s: 'Too slow or too fast, it comes back', labels: [], set: { kind: 'rpm', f: 0.8, view: 'side', rate: 0.5 },
    b: `<p>Here the rotor starts <b>20% too slow</b>. Nobody touches anything. The air speeds it up until driving and braking parts are equal again. Now: ${VAL('rpm')}.</p>${CV('rpm', 'Rotor speed over time')}`,
    acts: [['f:0.8', '20% too slow'], ['f:1', 'Steady'], ['f:1.25', '25% too fast']],
    x: 'This balance is <b>stable</b>, but only while the rotor stays loaded and air flows through it from below. The pilot of an autogyro has <b>no collective</b> lever and no governor.',
    q: { q: 'What happens after a small loss of rotor RPM in steady loaded flight?', a: ['The RPM returns by itself', 'The rotor stops', 'The pilot must lower the collective', 'The engine speeds up the rotor'], c: 0, why: 'At lower RPM the driving part becomes larger and accelerates the rotor.' } },
  { t: 'Weight and turns set the RPM', s: 'More load, faster rotor', labels: ['Rotor force', 'Weight'], set: { kind: 'level', kt: 60, force: true, view: 'side' },
    b: `<p>A heavier autogyro turns its rotor faster, without any action by the pilot. A steep turn does the same. Now: ${VAL('last')}, ${VAL('rpm')}.</p>${CV('load', 'Rotor speed against rotor load')}`,
    acts: [['mb:340,0', 'Pilot alone'], ['mb:450,0', 'Two people'], ['mb:500,0', 'Maximum mass'], ['mb:450,45', '45° turn'], ['mb:450,60', '60° turn']],
    x: 'RPM grows with the <b>square root of the load</b>. MTOsport handbook: green 200 to 550, caution up to <b>610 RPM</b> (red line), never below 280 RPM in flight. Bank limit 60°.',
    q: { q: 'The load factor rises from 1 to 2. By which factor does the rotor RPM change?', a: ['About 1.4', '2', '0.5', 'It stays the same'], c: 0, why: 'Rotor thrust grows with RPM², so RPM grows with the square root: √2 = 1.41.' } },
  { g: 'Stick, rudder, throttle' },
  { t: 'The stick tilts the whole head', s: 'No swashplate, no collective', labels: ['Rotor head', 'Teeter hinge', 'Ring gear'], set: { kind: 'level', kt: 60, view: 'head', rate: 0.1 },
    b: `<p>Two push rods run from the stick to the top of the mast. They tilt the <b>complete rotor head</b>, and the disc follows. Head tilt now: ${VAL('del')} back.</p><ul><li>Slow flight needs more stick <b>back</b>. Compare the head at 30 kt and at 85 kt.</li></ul>`,
    acts: [['kt:30', '30 kt'], ['kt:60', '60 kt'], ['kt:85', '85 kt'], ['view:pilot', 'Stick']],
    x: 'This is <b>direct control</b>, introduced by Juan de la Cierva in the 1930s. A helicopter tilts its disc with a <b>swashplate</b> that changes the blade pitch during each turn.',
    q: { q: 'How does the pilot of this autogyro tilt the rotor disc?', a: ['By tilting the complete rotor head', 'With the collective lever', 'With the rudder pedals', 'By changing engine power'], c: 0, why: 'The stick moves the rotor head on its pivots. The blade pitch angle itself is fixed.' } },
  { t: 'Two blades on one hinge', s: 'Teetering equals out the lift', labels: ['Teeter hinge', 'Rotor head', 'Ring gear'], set: { kind: 'level', kt: 60, view: 'head', rate: 0.05 },
    b: `<p>The advancing blade gets more air than the retreating one. Without a hinge the autogyro would roll over. The two blades <b>rock on the teeter hinge</b> like a seesaw: one goes up, the other down. Flap now: ${VAL('B1')}.</p><ul><li>Faster flight, more flapping.</li></ul>`,
    acts: [['kt:30', '30 kt'], ['kt:60', '60 kt'], ['kt:85', '85 kt'], ['view:rotor', 'Whole rotor']],
    x: 'Cierva solved the <b>dissymmetry of lift</b> with flapping hinges. His C.4 flew in Spain in January <b>1923</b>, long before the first usable helicopters.',
    q: { q: 'What does the teeter hinge equalise?', a: ['The different lift of advancing and retreating blade', 'The torque of the engine', 'The weight of the two pilots', 'The propeller thrust'], c: 0, why: 'The advancing blade flaps up and loses angle of attack, the retreating blade flaps down and gains some.' } },
  { t: 'No torque, no tail rotor', s: 'A rudder is enough', labels: [], set: { kind: 'level', kt: 60, view: 'chase' },
    b: `<p>Nothing turns the rotor from inside the aircraft, so there is <b>no torque reaction</b>. The autogyro needs no tail rotor, only a <b>rudder</b> in the wash of the propeller.</p><ul><li>Push the pedals and watch the rudder.</li></ul>`,
    acts: [['rud:-1', 'Left pedal'], ['rud:0', 'Neutral'], ['rud:1', 'Right pedal']],
    x: 'The propeller has its own small torque and slipstream, so power changes still need some rudder. A <b>helicopter in autorotation</b> also has almost no rotor torque: you need the opposite pedal.',
    q: { q: 'Why does an autogyro need no tail rotor?', a: ['Its rotor is not driven by the engine, so there is no torque reaction', 'Its rotor turns too slowly', 'The two blades cancel each other', 'The propeller turns the other way'], c: 0, why: 'Torque reaction only exists when the engine in the fuselage drives the rotor.' } },
  { g: 'Take-off' },
  { t: 'Wake up the rotor', s: 'Pre-rotation to 200 RPM', labels: ['Ring gear', 'Rotor head', 'Teeter hinge'], set: { kind: 'takeoff', view: 'head', from: ['pre', 0] },
    b: `<p>On the ground no air turns the rotor. A <b>pre-rotator</b> brings it to 200 RPM: a small gear on a flexible shaft from the engine. Stick forward, brakes on. Now: ${VAL('rpm')}.</p>${CV('rpm', 'Rotor speed during pre-rotation')}`,
    acts: [['view:head', 'Head'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'The pre-rotator is <b>disconnected</b> before the aircraft moves, so it causes no torque in flight. Without it the MTOsport handbook gives about 320 m of taxiing to bring the rotor up. Some gyroplanes store so much rotor energy that they can do a <b>jump take-off</b>.',
    q: { q: 'When does the pre-rotator drive the rotor?', a: ['Only on the ground before the take-off run', 'During the climb', 'All the time', 'Only after an engine failure'], c: 0, why: 'It only gives the first turns. After that the airflow takes over.' } },
  { t: 'The complete take-off', s: 'Stick back, balance, accelerate', labels: ['Lift-off', 'Climb', 'Brakes off'], set: { kind: 'takeoff', view: 'side', from: ['roll', -1] },
    b: `<p><b>1</b> Stick fully back, brakes off, full power: air flows into the disc, the RPM rises. <b>2</b> The nose comes up: balance on the main wheels. <b>3</b> It lifts off. <b>4</b> Stay low and build up speed, then climb at 55 kt.</p><ul><li>${VAL('rpm')}, ${VAL('ias')}</li></ul>`,
    acts: [['jump:roll', 'Brakes off'], ['jump:balance', 'Balance'], ['jump:accel', 'Lift-off'], ['view:side', 'Side'], ['view:path', 'Whole path'], ['view:pilot', 'Pilot']],
    x: 'The rotor lifts more and more as its RPM grows, so there is <b>no exact rotation speed</b> as in an aeroplane. Handbook: take-off run 20 to 170 m, 320 m to 15 m height, depending on mass and power.',
    q: { q: 'What is the first job of the airflow during the take-off run?', a: ['To speed up the rotor', 'To cool the brakes', 'To turn the propeller', 'To hold the nose down'], c: 0, why: 'With the stick back the disc catches the air. RPM first, then lift.' } },
  { t: 'Blade flap', s: 'Too fast with a slow rotor', labels: [], set: { kind: 'takeoff', act: 'flap', view: 'side', from: ['roll', -1], rate: 0.5 },
    b: `<p>Here the pilot starts with only <b>75 RPM</b>. The speed grows faster than the RPM. The slow blades flap so far that they <b>hit the stops</b> and shake the aircraft.</p>${CV('flap', 'Blade flap over time')}<ul><li>${VAL('rpm')}, flap ${VAL('B1')}</li></ul>`,
    acts: [['act:flap', 'With 75 RPM'], ['act:ok', 'With 200 RPM'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Correct action: <b>stick forward, power back</b>, slow down and begin again. The same reason limits taxi speed with a turning rotor. Helicopters know it as <b>blade sailing</b> when the rotor runs up or down in strong wind.',
    q: { q: 'What causes blade flap in the take-off run?', a: ['Too much airspeed for a low rotor RPM', 'Too much rotor RPM', 'Too little fuel', 'A tailwind component of 2 kt'], c: 0, why: 'At low RPM the advancing blade gets much more lift than the retreating one, and centrifugal force is too small to hold the blades.' } },
  { t: 'Climb too early', s: 'Stuck behind the power curve', labels: [], set: { kind: 'takeoff', act: 'early', mass: 500, view: 'side', from: ['accel', -1.5], force: false },
    b: `<p>The pilot pulls the nose up right after lift-off. The autogyro hangs in the air with <b>full power</b> at about 25 kt and stops climbing. Now: ${VAL('ias')}, ${VAL('vs')}.</p>${CV('power', 'Power needed and available against airspeed')}`,
    acts: [['act:early', 'Climb at once'], ['act:ok', 'Speed first'], ['view:side', 'Side'], ['view:path', 'Whole path']],
    x: 'Left of the lowest point you need <b>more power to fly slower</b>: the back side of the power curve. The way out costs height: <b>lower the nose</b> to gain speed. So accelerate close to the ground first.',
    q: { q: 'You are on the back side of the power curve with full power and no climb. What helps?', a: ['Lower the nose and accelerate', 'Pull the stick back', 'Reduce power', 'Apply full rudder'], c: 0, why: 'More speed reduces the power needed, and the surplus gives the climb.' } },
  { g: 'Slow and fast' },
  { t: 'Power for level flight', s: 'Slow is expensive, fast too', labels: ['Rotor force', 'Weight', 'Propeller thrust'], set: { kind: 'level', kt: 60, view: 'side', force: true },
    b: `<p>The least power is needed at about <b>${VAL('vmin')}</b>. Slower than that the disc must tilt far back and drags a lot. Faster than that the body drag grows.</p>${CV('power', 'Power needed and available against airspeed')}<ul><li>Tap the curve. Now ${VAL('hp')}, nose ${VAL('pit')}.</li></ul>`,
    acts: [['kt:30', '30 kt'], ['kt:40', '40 kt'], ['kt:60', '60 kt'], ['kt:85', '85 kt']],
    x: 'MTOsport handbook: lowest speed in level flight 30 to 35 mph (about <b>28 kt</b>), best climb about <b>56 kt</b>, VNE 120 mph (<b>104 kt</b>).',
    q: { q: 'What limits the lowest speed in level flight of an autogyro?', a: ['The available engine power', 'The stall of the rotor at the blade tips', 'The rotor RPM red line', 'The tail height'], c: 0, why: 'Below that speed the drag of the strongly tilted disc needs more power than the engine has. The rotor itself still lifts.' } },
  { t: 'It does not stall, it sinks', s: 'Engine idle, stick back', labels: ['Vertical descent', 'Nose down', 'Power on'], set: { kind: 'slow', view: 'side', trace: true, from: ['back', -1] },
    b: `<p>The pilot closes the throttle and holds the nose up. An aeroplane would stall. The autogyro slows to <b>zero</b> forward speed and sinks <b>straight down</b>. The rotor keeps turning: ${VAL('rpm')}, ${VAL('vs')}.</p><ul><li>To fly on, lower the nose: that costs height.</li></ul>`,
    acts: [['jump:back', 'Slow down'], ['jump:vert', 'Straight down'], ['jump:dive', 'Fly on'], ['view:side', 'Side'], ['view:path', 'Whole path'], ['air:1', 'Air']],
    x: 'The descent is much too fast for a landing: about <b>2,000 ft/min</b> in this model. A <b>vortex ring</b> cannot form, because the air flows up through the whole disc.',
    q: { q: 'An autogyro is slowed to zero airspeed at height, engine idle. What happens?', a: ['It descends vertically with a turning rotor', 'The rotor stalls and stops', 'It hovers', 'It enters a spin'], c: 0, why: 'Air from below drives the rotor in the vertical descent as well.' } },
  { t: 'Fast flight', s: 'What happens on the left side', labels: ['Driven region', 'Driving region', 'Stall region'], set: { kind: 'level', kt: 85, disc: true, view: 'top' },
    b: `<p>At 85 kt the retreating blade is slow against the air. The <b>red and grey</b> area on the left grows, the green one moves outwards. The rotor turns at ${VAL('rpm')}.</p><ul><li>Above VNE there is no reserve for gusts and no safe control.</li></ul>`,
    acts: [['kt:40', '40 kt'], ['kt:60', '60 kt'], ['kt:85', '85 kt'], ['view:rotor', 'Rotor']],
    x: '<b>Retreating blade stall</b> limits every rotor. In an autogyro the stalled part lies <b>near the hub</b>, about 20 to 40% of the radius (FAA). A powered helicopter rotor stalls at the <b>tip</b> of the retreating blade.',
    q: { q: 'Where does retreating blade stall begin in a rotor in autorotation?', a: ['In the inner part of the blade', 'At the blade tip', 'On the advancing blade', 'At the front of the disc'], c: 0, why: 'Air from below gives the largest angles of attack near the hub. In powered flight the tip has the largest angle.' } },
  { g: 'The engine stops' },
  { t: 'Already in autorotation', s: 'No entry, no hurry with the RPM', labels: ['Rotor force', 'Weight', 'Propeller thrust'], set: { kind: 'land', view: 'side', from: ['F', -2], force: true, rate: 0.5 },
    b: `<p>The engine fails at 300 ft. The rotor was never connected to it, so <b>its drive does not change</b>: ${VAL('rpm')}. Only the thrust is gone. The pilot lowers the nose to keep the speed, and the RPM dips a little.</p>${CV('rpm', 'Rotor speed over time')}`,
    acts: [['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:path', 'Whole path']],
    x: 'A <b>helicopter</b> must first change from powered flight to autorotation: lower the collective within about a second, or the rotor stalls. The autogyro saves this step.',
    q: { q: 'What is the first action after an engine failure in an autogyro in cruise?', a: ['Lower the nose to keep the airspeed', 'Lower the collective', 'Pull the stick fully back', 'Engage the pre-rotator'], c: 0, why: 'The rotor is already in autorotation. Speed is what you need for the glide and the flare.' } },
  { t: 'Longest time or longest way', s: 'Two glide speeds', labels: ['Air from below'], set: { kind: 'glide', kt: 52, view: 'side', air: true },
    b: `<p>At about <b>35 kt</b> you sink slowest. At about <b>52 kt</b> you glide farthest. Straight down is the worst.</p>${CV('polar', 'Vertical speed against airspeed without engine')}<ul><li>Tap the curve. Now ${VAL('sink')}, glide ${VAL('gr')}.</li></ul>`,
    acts: [['stead:vert', 'Straight down'], ['glide:35', '35 kt'], ['glide:52', '52 kt'], ['glide:80', '80 kt']],
    x: 'Handbook: slowest descent at 40 mph, best glide at 60 mph with about <b>1 : 4</b> when the propeller stands still. That is steep: 1,000 ft of height give only about 1,200 m. The model sinks a little faster than the handbook.',
    q: { q: 'From 1,000 ft with a glide ratio of 4 : 1, how far can you glide?', a: ['About 1,200 m', 'About 300 m', 'About 4,000 m', 'About 12 km'], c: 0, why: '1,000 ft = 305 m. 305 m × 4 = 1,220 m.' } },
  { t: 'Flare and landing', s: 'Speed becomes lift, then a short roll', labels: ['Flare', 'Touchdown'], set: { kind: 'land', view: 'side', from: ['flare', -2.5], rate: 0.5 },
    b: `<p>Near the ground the pilot pulls the stick back. The disc brakes, the rotor speeds up, and the autogyro touches down almost without speed. Result: ${VAL('vTD')}.</p>${CV('land', 'Flight path of different landings')}`,
    acts: [['act:ok', 'Correct'], ['act:noflare', 'No flare'], ['act:high', 'Flare too high'], ['act:slow', 'Approach too slow']],
    x: 'You need <b>airspeed</b> for the flare. Handbook: approach at about <b>50 kt</b>, landing roll 0 to 20 m. After touchdown the stick stays back until the aircraft stands, then goes forward.',
    q: { q: 'Which approach leads to a hard landing without engine?', a: ['A very slow, steep approach', 'An approach at 50 kt', 'An approach into the wind', 'An approach with a normal flare'], c: 0, why: 'Without speed there is no energy for the flare that stops the descent.' } },
  { t: 'Height and speed', s: 'Where an engine failure hurts', labels: ['Engine fails', 'Touchdown'], set: { kind: 'land', view: 'side', kt: 40, h0: 80, hv: true },
    b: `<p>Low <b>and</b> slow is dangerous: too little height to gain speed for the flare. <b>Tap the diagram</b>, the engine fails right there. Result: ${VAL('vTD')}.</p>${CV('hv', 'Height-velocity diagram')}`,
    acts: [['hv:80,40', '80 ft, 40 kt'], ['hv:80,65', '80 ft, 65 kt'], ['hv:300,40', '300 ft, 40 kt'], ['hv:10,40', '10 ft, 40 kt'], ['view:path', 'Whole path']],
    x: 'Helicopters have the same <b>height-velocity diagram</b>. The take-off path goes around the area: speed close to the ground, then climb. The coloured fields are <b>calculated by this model</b>. For real flying only the flight manual counts.',
    q: { q: 'Which point is the worst for an engine failure?', a: ['80 ft and 35 kt', '80 ft and 65 kt', '500 ft and 40 kt', '5 ft and 40 kt'], c: 0, why: 'At 80 ft there is not enough height to accelerate from 35 kt to a speed that allows a flare.' } },
  { g: 'Keep the rotor loaded' },
  { t: 'Pushing the stick', s: 'Low g takes the drive away', labels: ['Rotor force', 'Weight'], set: { kind: 'push', act: 'hard', view: 'side', force: true, from: ['push', -1], rate: 0.25 },
    b: `<p>The pilot pushes the stick hard. The disc turns its edge to the wind, less air comes from below, and the rotor force <b>drops to about a third</b>: ${VAL('g')}. The RPM falls.</p>${CV('gload', 'Load factor over time')}<ul><li>${VAL('rpm')}</li></ul>`,
    acts: [['act:hard', 'Hard push'], ['act:ok', 'Gentle push'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'An unloaded rotor <b>slows down</b>. If it gets too slow, the blades flap wildly and it cannot recover. The handbook prohibits negative g. In two-blade helicopters low g brings <b>mast bumping</b>.',
    q: { q: 'What happens to the rotor RPM in a low-g push-over?', a: ['It falls', 'It rises', 'The governor holds it', 'It is not affected'], c: 0, why: 'Without load and without air from below nothing drives the rotor, but drag continues to brake it.' } },
  { t: 'Power push-over', s: 'When the thrust line lies too high', labels: ['Centre of gravity', 'Propeller thrust', 'Rotor force'], set: { kind: 'push', act: 'hard', zt: 0.25, view: 'side', force: true, from: ['push', -1], rate: 0.25 },
    b: `<p>Teaching variant: the propeller pushes <b>25 cm above</b> the centre of gravity. While the rotor carries, it holds the nose. When it is unloaded, the thrust <b>throws the nose down</b>. Pulling now makes the blades hit the aircraft.</p>${CV('flap', 'Blade flap over time')}`,
    acts: [['pz:hard,0.25', 'High thrust line, pull'], ['pz:close,0.25', 'High thrust line, close throttle'], ['pz:hard,0', 'Thrust through the CG']],
    x: 'The real MTOsport has its thrust line close to the centre of gravity. UK CAA research asks for no more than <b>2 inches</b> of offset. Handbook after a push-over: <b>close the throttle</b>, stick quiet, level attitude. Up and down swings from over-correcting (PIO) can lead here too.',
    q: { q: 'Rotor unloaded, high thrust line, the nose drops. What is the correct first action?', a: ['Close the throttle and keep the stick quiet', 'Full power', 'Pull the stick hard back', 'Push the stick further forward'], c: 0, why: 'The thrust turns the nose down. Take it away, then the rotor can load up again.' } },
  { t: 'Now you', s: 'Take-off, landing, engine failure', labels: [], set: { kind: 'takeoff', view: 'chase', from: ['pre', 0] },
    b: `<p>Take the controls: <b>stick</b> forward and back, and <b>throttle</b>. The model keeps the wings level.</p><table class="res"><tr><td><b>1</b></td><td>Pre-rotate to 200 RPM</td></tr><tr><td><b>2</b></td><td>Stick back, full throttle</td></tr><tr><td><b>3</b></td><td>Nose up: ease the stick, balance</td></tr><tr><td><b>4</b></td><td>Lift-off: stay low, 50 kt, climb</td></tr></table>`,
    acts: [['hand:takeoff', 'Take-off'], ['hand:land', 'Landing'], ['hand:fail', 'Engine failure'], ['tab:practice', 'Practice questions']],
    x: 'Keys: <b>arrow down</b> stick back, <b>arrow up</b> stick forward, <b>W S</b> throttle, <b>space</b> pre-rotator. On a phone use the two sticks. The tab <b>Fly</b> has all settings.',
    q: { q: 'Which order is correct for the take-off?', a: ['Pre-rotate, stick back, balance, accelerate low, climb', 'Accelerate, pre-rotate, stick back, climb', 'Stick back, climb, accelerate, pre-rotate', 'Balance, pre-rotate, climb, stick back'], c: 0, why: 'First RPM, then lift, then speed, then height.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'autogyro', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const fpmT = v => fmt(rund(v, 10)) + ' ft/min', gradT = (v, k) => (v / DEG).toFixed(k || 0).replace('-', '\u2212') + '°';
const ENDT = { ok: 'safe landing', hard: 'hard landing, damage', crash: 'crash' };
function lesVal(k) {
  const h = S.h, R = FL;
  switch (k) {
    case 'A': return gradT(h.A, 0); case 'del': return gradT(h.del, 1); case 'B1': return gradT(h.B1, 1); case 'pit': return gradT(h.pit, 0); case 'rpm': return Math.round(h.rpm) + ' RPM'; case 'ias': return Math.round(iasKt(h)) + ' kt'; case 'g': return h.g.toFixed(2) + ' g'; case 'last': return fmt(h.T / G) + ' kg on the rotor';
    case 'vs': return (Math.abs(h.vy) < 0.05 ? '0' : fmt(rund(h.vy * FPM, 10))) + ' ft/min'; case 'sink': return fpmT(Math.max(0, -h.vy * FPM)); case 'gr': return S.kind === 'vert' ? 'none' : R.tr ? R.tr.gr.toFixed(1) + ' : 1' : ''; case 'vmin': return kurveP().lo[0] + ' kt'; case 'hp': return Math.round(Math.max(0, h.Th) * h.V / AG.eta / 745.7) + ' hp'; case 'vTD': return R.vTD === undefined || !ENDT[R.end] ? '' : fpmT(R.vTD) + ', ' + ENDT[R.end];
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); setKind(s.kind, s); S.rate = s.rate || 1; S.play = true; curFlight(); startAt(t0Of()); go(S.view); syncUi(); }
function hvStart(h, kt) { if (S.hand) handOff(); S.kind = 'land'; S.act = 'ok'; S.wind = 0; S.h0 = h; S.kt = kt; S.from = ['F', -1.5]; curFlight(); startAt(t0Of()); S.play = true; go(NAH() && S.view !== 'rotor' && S.view !== 'top' || S.view === 'path' ? S.view : 'side'); syncUi(); }
// Knöpfe: «view:…», «act:…», «kt:kt», «stead:vert|kt», «glide:kt», «mb:kg,°», «f:Anteil», «blatt:Anteil», «rud:−1|0|1», «air:0|1», «show:air|force», «pz:Handlung,m», «jump:Abschnitt», «hv:ft,kt», «hand:…», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',').map(Number), again = () => { curFlight(); startAt(t0Of()); S.play = true; if (S.view === 'path') go('path', true); syncUi(); };
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'air') { S.air = v === '1'; S.disc = false; if (S.air && !NAH()) go('side'); luftRes(); syncUi(); return; } if (k === 'show') { S.air = v === 'air'; S.force = v === 'force'; luftRes(); syncUi(); return; } if (k === 'hand') { handOn(v); return; } if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'blatt') { S.blatt = n; syncUi(); return; } if (k === 'rud') { S.rudZ = n; syncUi(); return; }
  if (k === 'jump') { S.from = [v, v === 'accel' ? -0.6 : -0.3]; again(); return; } if (k === 'hv') { hvStart(L[0], L[1]); return; }
  if (k === 'act') S.act = v; else if (k === 'kt') S.kt = n; else if (k === 'stead') { if (v === 'vert') S.kind = 'vert'; else { S.kind = 'level'; S.kt = n; } S.h0 = v === 'vert' ? 1500 : 500; } else if (k === 'glide') { S.kind = 'glide'; S.kt = n; S.h0 = 1500; } else if (k === 'mb') [S.mass, S.bank] = L; else if (k === 'f') S.f = n; else if (k === 'pz') { S.act = v.split(',')[0]; S.zt = L[1]; }
  if (k === 'mb' && S.bank && S.view === 'side') S.view = 'chase'; else if (k === 'mb' && !S.bank && S.view === 'chase') S.view = 'side'; again(); if (k === 'mb') go(S.view);
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',').map(Number);
  switch (k) {
    case 'view': return S.view === v; case 'act': return S.act === v; case 'air': return S.air === (v === '1'); case 'show': return !!S[v]; case 'kt': return S.kt === n; case 'stead': return v === 'vert' ? S.kind === 'vert' : S.kind === 'level' && S.kt === n; case 'glide': return S.kind === 'glide' && S.kt === n; case 'mb': return S.mass === L[0] && S.bank === L[1]; case 'f': return S.f === n;
    case 'blatt': return Math.abs(S.blatt - n) < 0.04; case 'rud': return (S.rudZ || 0) === n; case 'pz': return S.act === v.split(',')[0] && S.zt === L[1]; case 'jump': return Array.isArray(S.from) && S.from[0] === v; case 'hv': return S.h0 === L[0] && S.kt === L[1]; case 'hand': return S.hand === v;
  } return false;
}
