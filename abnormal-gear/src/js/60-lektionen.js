// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'Not three greens' },
  { t: 'One wheel is missing', s: 'What this is about', set: { scene: 'land', view: 'front', gear: 'left' },
    b: `<p>The crew move the gear lever down, and one leg does not lock. An <b>abnormal gear landing</b> is a landing with one or more legs up, unlocked or turned.</p>
<ul><li>It is rare, and the aircraft can take it. In the real cases in this model, almost everybody walked away.</li><li>The crew have time. Fly first, then the checklist, then the landing.</li></ul>`,
    acts: [['gear:left', 'Left main gear up'], ['gear:nose', 'Nose gear up'], ['gear:up', 'All gear up'], ['gear:down', 'Normal landing']],
    x: 'Order: fly the aircraft, climb or stay at a safe height, tell ATC, work through the checklist. Nobody has to land in a hurry unless fuel or fire says so.',
    q: { q: 'One leg does not lock on final approach. What comes first?', a: ['Go around and fly the aircraft safely', 'Land at once before it gets worse', 'Switch off the hydraulics', 'Shut down one engine'], c: 0, why: 'A gear problem needs time. A go-around buys it.' } },
  { t: 'Three legs, two sensors each', s: 'The normal way down', set: { scene: 'gear', view: 'belly', fault: 'none', mode: 'lever' },
    b: `<p>Lever down. Green hydraulic pressure opens the doors, swings the legs out and closes the doors again.</p>
<ul><li>Watch the triangles on the <b>WHEEL page</b>, top right: red while a leg moves, green when it is <b>down and locked</b>.</li><li>There are two triangles per leg. Two separate systems check each leg.</li></ul>`,
    acts: [['play:1', 'Play again'], ['view:legs', 'Main gear'], ['view:nose', 'Nose gear'], ['rate:0.5', 'Half speed']],
    x: 'Green means down and locked. Red means not locked. No light with the lever up means up and locked.',
    q: { q: 'What does a green gear indication mean?', a: ['The leg is down and locked', 'The leg is moving', 'The doors are open', 'The brakes are ready'], c: 0, why: 'The colour reports the lock, not only the position.' } },
  { t: 'A red light can lie', s: 'One sensor fails', set: { scene: 'gear', view: 'legs', fault: 'sens', mode: 'lever', at: 9 },
    b: `<p>One of the two sensor systems reports the left leg as not locked. The leg is down. The other system shows green:</p>
<ul><li><b>One green triangle per leg is enough</b> to confirm down and locked.</li><li>So check first: is it the leg, or only the indication?</li></ul>`,
    acts: [['fault:sens', 'Sensor fault'], ['fault:left', 'Leg really hangs'], ['fault:none', 'No fault']],
    x: 'Two independent indications exist so that one failed sensor does not lead to an unnecessary emergency.',
    q: { q: 'One triangle of the left leg is red, the other is green. The leg is …', a: ['down and locked', 'up and locked', 'in transit', 'broken'], c: 0, why: 'One green from either system is enough.' } },
  { t: 'Gravity extension', s: 'Three turns of the crank', set: { scene: 'gear', view: 'belly', fault: 'hyd', mode: 'lever' },
    b: `<p>No pressure in the green system: the lever does nothing. The second way needs no hydraulics.</p>
<ul><li>On the A321 a crank between the pilots is turned <b>three times</b>. It cuts the pressure and releases the locks.</li><li>Doors and legs fall by their own weight. The airflow helps the nose gear backwards into its lock.</li></ul>`,
    acts: [['mode:lever', 'Gear lever'], ['mode:grav', 'Turn the crank'], ['view:nose', 'Nose gear']],
    x: 'Alternate extension: gravity, spring, gas or a separate pump, depending on the type. It must work without the normal hydraulic system.',
    q: { q: 'What moves the legs during gravity extension?', a: ['Their own weight, with help from the airflow', 'The yellow hydraulic system', 'An electric motor in each leg', 'Bleed air'], c: 0, why: 'The crank only releases the locks. The rest is weight and airflow.' } },
  { t: 'The price of gravity', s: 'Open doors, no steering', set: { scene: 'gear', view: 'belly', fault: 'hyd', mode: 'grav', at: 15 },
    b: `<p>The legs are locked, but two things stay different until the system is reset:</p>
<ul><li>The <b>gear doors stay open</b>. More drag, more noise, more fuel.</li><li><b>Nose wheel steering is lost.</b> After landing the crew stop on the runway and wait for a tug.</li></ul>
<p>With the gear down, fuel and speed predictions of the flight management system are no longer valid.</p>`,
    acts: [['mode:grav', 'Watch it again'], ['view:legs', 'Main gear'], ['fault:none', 'Compare: normal']],
    x: 'After a gravity extension on the A320 family: doors open, no nose wheel steering, gear cannot be retracted. Plan the diversion with a gear-down fuel flow.',
    q: { q: 'What is lost after a gravity extension on the A320 family?', a: ['Nose wheel steering', 'All wheel brakes', 'The rudder', 'The landing lights'], c: 0, why: 'The hydraulic supply to the gear is cut, and steering goes with it.' } },
  { t: 'The leg that hangs', s: 'Try again, then accept it', set: { scene: 'gear', view: 'legs', fault: 'left', mode: 'lever' },
    b: `<p>The left leg is caught on its own door. Two legs are down, one is not. The checklist tries to change that:</p>
<ul><li>Cycle the lever if the checklist allows it, then gravity extension.</li><li>Follow the <b>waiting times</b>. In Rome in 2013 one crew waited 52 seconds instead of more than two minutes before the gravity extension.</li><li>Some crews try gentle turns with extra g. It often does not help.</li></ul>`,
    acts: [['mode:lever', 'Gear lever'], ['mode:grav', 'Gravity extension'], ['fault:nose', 'Nose gear stuck'], ['view:belly', 'From below']],
    x: 'Follow the checklist and its waiting times. Do not invent your own procedure, and do not raise legs that are safely down unless the checklist asks for it.',
    q: { q: 'Two legs are locked, one is not, all procedures are finished. What now?', a: ['Prepare a landing on the legs that are down', 'Keep trying until the fuel is gone', 'Shut down both engines in cruise', 'Land with a strong tailwind'], c: 0, why: 'At some point the crew accept the situation and use the time to prepare.' } },
  { t: 'The low pass', s: 'What the tower can see', set: { scene: 'pass', view: 'glass', lock: 0, at: 7 },
    b: `<p>The crew fly past the tower and ask: are the wheels down? You look through the binoculars.</p>
<ul><li>You see a leg that hangs down. You <b>cannot see whether it is locked</b>.</li><li>Switch between locked and not locked. Only the cockpit display changes.</li><li>Many manuals forbid the low pass: low, slow and busy, for little information.</li></ul>`,
    acts: [['lock:0', 'Not locked'], ['lock:1', 'Locked'], ['view:tower', 'Without binoculars'], ['play:1', 'Pass again']],
    x: 'A tower fly-by can only confirm that a leg looks extended. It never confirms that it is locked.',
    q: { q: 'What can the tower controller confirm during a low pass?', a: ['That the leg appears to be down', 'That the leg is locked', 'That the hydraulic system works', 'That the brakes work'], c: 0, why: 'The lock is inside. Nobody can see it from outside.' } },

  { g: 'Prepare the landing' },
  { t: 'Burn fuel, keep a reserve', s: 'Lighter is slower', set: { scene: 'land', view: 'side', gear: 'left', fuel: 14 },
    b: `<p>With 14 t of fuel on board the approach speed is 145 kt. After about 4½ hours of holding, 3 t are left and it is 134 kt.</p>
<ul><li>Less mass and less speed mean <b>less energy</b> to get rid of, and less fuel that could burn.</li><li>Do not burn it all. Keep enough for a <b>go-around and a second approach</b>, and to bring the engines to the right moment.</li></ul>`,
    acts: [['fuel:14', '14 t on board'], ['fuel:8', '8 t'], ['fuel:3', '3 t'], ['tab:land', 'Compare the numbers']],
    x: 'Reduce mass by holding or, where fitted, by jettison. The A321 has no fuel jettison. Always keep a safe reserve.',
    q: { q: 'Why does the crew burn fuel before an abnormal gear landing?', a: ['Lower mass, lower speed, less energy and less fuel for a fire', 'To move the centre of gravity forward', 'Because empty tanks float', 'To cool the brakes'], c: 0, why: 'Energy grows with mass and with the square of speed.' } },
  { t: 'Which side should the wind blow from?', s: 'The good side', set: { scene: 'land', view: 'chase', gear: 'left', wind: 1, at: 'metal' },
    b: `<p>The left engine will scrape and pull the nose to the left. A crosswind from the left also turns the nose to the left, into the wind.</p>
<ul><li>Both add up: the pilot needs <b>full right pedal</b>.</li><li>With the wind from the right, the side of the good leg, the wind works against the scraping. About half pedal is enough.</li></ul>`,
    acts: [['wind:1', 'Wind from the bad side'], ['wind:-1', 'Wind from the good side'], ['wind:0', 'No wind'], ['tab:land', 'Pedal use']],
    x: 'Choose a long runway into the wind. If there is a crosswind, avoid it from the side of the missing main gear.',
    q: { q: 'The left main gear is up. Which crosswind is worse?', a: ['From the left', 'From the right', 'Both are the same', 'A headwind'], c: 0, why: 'The nose turns into the wind, the same way the scraping engine pulls it.' } },
  { t: 'Cabin, fire service, foam', s: 'Use the time on the ground too', set: { scene: 'land', view: 'side', gear: 'left', at: 'metal' },
    b: `<p>While the aircraft holds, everybody else gets ready:</p>
<ul><li><b>Cabin</b>: tell them what is wrong, how long it takes, the brace signal and which exits may be unusable.</li><li><b>Fire service</b>: waits beside the runway and follows as soon as the aircraft has passed.</li><li><b>Foam carpet</b>: no longer recommended. The FAA withdrew its guidance, and the foam is better used on a real fire.</li></ul>`,
    acts: [['play:1', 'Watch the trucks'], ['view:chase', 'Behind'], ['tab:rest', 'After the stop']],
    x: 'Brief the cabin crew on type of emergency, intentions, time available and special instructions. Foaming the runway is not a standard procedure any more.',
    q: { q: 'Should the crew ask for a foam carpet on the runway?', a: ['No, it is not recommended any more', 'Yes, always', 'Only for nose gear problems', 'Only at night'], c: 0, why: 'Its benefit is not proven, and it uses up foam the fire service may need.' } },
  { t: 'Use every leg you have', s: 'Two are better than none', set: { scene: 'land', view: 'front', gear: 'left' },
    b: `<p>Would it be nicer to pull the good legs up and land flat on the belly? No.</p>
<ul><li>Each leg is built to <b>take up the landing</b>. The fuselage is not.</li><li>With two legs the metal touches late and slowly. On the belly it touches at full landing speed.</li></ul>`,
    acts: [['gear:left', 'Two legs'], ['gear:up', 'No legs'], ['gear:mains', 'Nose gear only'], ['tab:land', 'Compare']],
    x: 'In general: land on all available landing gear. It absorbs energy, keeps the engines and tanks away from the runway, and keeps direction.',
    q: { q: 'One main gear is stuck up, the others are locked. The usual choice is to …', a: ['land with the available gear down', 'retract all gear and land on the belly', 'land on the grass', 'ditch near the coast'], c: 0, why: 'Shock struts and tyres absorb far more than a fuselage.' } },

  { g: 'One main gear missing' },
  { t: 'Hold the wing up', s: 'Aileron instead of a wheel', set: { scene: 'land', view: 'front', gear: 'left' },
    b: `<p>Touchdown on the right wheels. The left wing has no leg below it, so the <b>ailerons</b> carry it.</p>
<ul><li>As the speed falls, the ailerons get weaker. Watch the bar <b>Ailerons</b> grow.</li><li>Before it is full, the pilot lowers the wing gently. The engine touches at about 107 kt.</li><li>Let go right after touchdown and it drops at 126 kt.</li></ul>`,
    acts: [['hold:ok', 'Hold, then lower'], ['hold:drop', 'Let go at once'], ['view:close', 'At the engine'], ['rate:0.5', 'Half speed']],
    x: 'Touch down on the good leg, keep the wing with the missing leg up with roll control, and lower it while there is still control left.',
    q: { q: 'The left main gear is up. During the roll-out the pilot …', a: ['holds the left wing up with right aileron, then lowers it gently', 'rolls left at once', 'keeps the ailerons neutral', 'extends the speed brakes'], c: 0, why: 'Every knot less at contact means less heat, less damage and a shorter scrape.' } },
  { t: 'Spoilers stay off', s: 'They would drop the wing', set: { scene: 'land', view: 'front', gear: 'left', spo: 1 },
    b: `<p>Here somebody armed the ground spoilers. At touchdown they kill the lift that holds the wing.</p>
<ul><li>The ailerons cannot carry the wing alone. It drops within two seconds, at about 127 kt.</li><li>Without spoilers the lift stays, and the wing stays up for another 14 seconds.</li></ul>`,
    acts: [['spo:1', 'Spoilers armed'], ['spo:0', 'Not armed'], ['view:close', 'At the engine'], ['tab:land', 'Compare']],
    x: 'Abnormal landing gear: ground spoilers not armed, autobrake off. Lift on the wing is now a help.',
    q: { q: 'Why are the ground spoilers not armed with one main gear up?', a: ['They destroy the lift that keeps the wing up', 'They use too much hydraulic fluid', 'They would block the slides', 'They increase the engine thrust'], c: 0, why: 'Spoilers put weight on the wheels. Here one wheel is missing.' } },
  { t: 'When to cut the engines', s: 'Not too early, not too late', set: { scene: 'land', view: 'close', gear: 'left', off: 'late', at: 'metal' },
    b: `<p>The engine on the bad side will touch the runway. If it still runs, fuel flows to the damaged spot: <b>fire</b>.</p>
<ul><li><b>Too late</b>: the nacelle scrapes with the engine running.</li><li><b>Too early</b>: the engines drive the hydraulic pumps. About 30 seconds after shutdown the pressure falls and the controls get weak.</li><li><b>Right</b>: the engine on the bad side in the flare, the other one when the metal touches.</li></ul>`,
    acts: [['off:late', 'Too late'], ['off:early', 'Too early'], ['off:ok', 'Right moment'], ['view:front', 'From the front']],
    x: 'Shut down early enough that the fuel is cut before the nacelle touches, and late enough to keep hydraulic power for the flight controls.',
    q: { q: 'Why not shut down both engines at 1,000 ft?', a: ['The hydraulic pressure would fall before the landing is over', 'The nacelles would cool down too much', 'The gear would retract', 'The tower would lose contact'], c: 0, why: 'You need the controls most between touchdown and the stop.' } },
  { t: 'It pulls to the side', s: 'Pedal and the other brake', set: { scene: 'land', view: 'chase', gear: 'left', at: 'metal' },
    b: `<p>The scraping engine sits almost six metres left of the centreline. It brakes there and turns the nose to the left.</p>
<ul><li><b>Right pedal</b> against it, as long as there is airflow over the rudder.</li><li><b>Right brake</b>: it pulls to the other side and stops the aircraft at the same time.</li><li>Nose wheels on the ground help to keep the direction.</li></ul>`,
    acts: [['play:1', 'Play again'], ['view:front', 'From the front'], ['gear:right', 'Mirror image'], ['rate:0.5', 'Half speed']],
    x: 'The aircraft yaws towards the missing leg. Correct with rudder, nose wheel steering if available, and the brake of the good leg.',
    q: { q: 'The right main gear is missing and the right engine scrapes. The aircraft turns …', a: ['to the right', 'to the left', 'not at all', 'backwards'], c: 0, why: 'The drag acts on the right side and turns the nose that way.' } },
  { t: 'No reverse thrust', s: 'Tempting and wrong', set: { scene: 'land', view: 'close', gear: 'left', off: 'late', spo: 1, rev: 1, hold: 'drop', at: 'td' },
    b: `<p>This crew do everything as on a normal day: spoilers, reverse and both engines running. All of it hurts here.</p>
<ul><li>The wing falls hard, more than 2 m/s.</li><li>The open reverser and the running engine grind on the runway. It burns after two seconds.</li><li>It stops earlier, but in flames.</li></ul>`,
    acts: [['asusual:1', 'As usual'], ['right:1', 'As the checklist says'], ['view:front', 'From the front'], ['tab:land', 'Compare']],
    x: 'No reverse thrust when a nacelle or the nose will touch: an engine that reverses is an engine that runs.',
    q: { q: 'Which of these belongs to a landing with one main gear up?', a: ['Reverse thrust not used', 'Autobrake MAX', 'Ground spoilers armed', 'Full reverse on the good side'], c: 0, why: 'Spoilers, autobrake and reverse are made for three good legs.' } },

  { g: 'Nose gear missing' },
  { t: 'Hold the nose off', s: 'The elevator carries it', set: { scene: 'land', view: 'front', gear: 'nose' },
    b: `<p>Both main legs are fine. The nose has nothing below it. After touchdown the pilot keeps pulling: the <b>elevator</b> holds the nose up.</p>
<ul><li>The aircraft slows down, mostly by air drag.</li><li>At about 90 kt the pilot lowers the nose slowly. Engines off first.</li><li>On the A321 the engines touch first, then the nose.</li></ul>`,
    acts: [['play:1', 'Play again'], ['view:close', 'At the nose'], ['view:pilot', 'Pilot’s view'], ['gear:down', 'Compare: normal']],
    x: 'Nose gear up: hold the nose off, lower it gently while the elevator still works, engines off before the metal touches.',
    q: { q: 'Which control holds the nose up after touchdown?', a: ['The elevator', 'The ailerons', 'The brakes', 'The ground spoilers'], c: 0, why: 'It needs airflow, so its force falls with the square of the speed.' } },
  { t: 'Lower it in time', s: 'Before the elevator gives up', set: { scene: 'land', view: 'close', gear: 'nose', hold: 'long', at: 'metal' },
    b: `<p>Holding the nose up for ever does not work. Here the pilot pulls until the elevator is too weak. Then the nose <b>falls</b>.</p>
<ul><li>Held too long: it hits at 1.6 m/s.</li><li>Let go at touchdown: it slams down at more than 120 kt.</li><li>Lowered in time: slow, soft, and still under control.</li></ul>`,
    acts: [['hold:long', 'Held too long'], ['hold:drop', 'Let go at once'], ['hold:ok', 'Lowered in time'], ['tab:land', 'Compare']],
    x: 'Lower the nose before elevator control is lost. The same idea holds for the wing with a missing main gear.',
    q: { q: 'When does the pilot lower the nose?', a: ['Before the elevator loses its effect', 'As late as physically possible', 'Immediately at touchdown', 'After the aircraft has stopped'], c: 0, why: 'While control is left, the pilot decides how fast it comes down.' } },
  { t: 'Brakes push the nose down', s: 'Half pedal at most', set: { scene: 'land', view: 'close', gear: 'nose', brk: 'hard', at: 'td' },
    b: `<p>The brakes act at the wheels, far below the centre of gravity. They tip the aircraft forward.</p>
<ul><li>Full brakes: the elevator loses, the nose falls hard after about 13 seconds.</li><li>Gentle brakes: the elevator can hold it. Brake harder only when the nose is down.</li><li>So <b>no autobrake</b>. It would brake at once.</li></ul>`,
    acts: [['brk:hard', 'Full brakes'], ['brk:ok', 'Gentle brakes'], ['view:front', 'From the front'], ['tab:land', 'Compare']],
    x: 'Nose gear abnormal: do not use the autobrake. Brake gently while the nose is in the air. Airbus gives about half pedal for the A350.',
    q: { q: 'Why is the autobrake not used with the nose gear up?', a: ['Braking pitches the nose down', 'It needs nose wheel steering', 'It would overheat the tyres', 'It only works with reverse'], c: 0, why: 'The braking force acts below the centre of gravity.' } },
  { t: 'People as ballast', s: 'Centre of gravity aft', set: { scene: 'land', view: 'close', gear: 'nose', aft: 1, at: 'metal' },
    b: `<p>The nose is heavy because the centre of gravity lies in front of the main wheels. Moved aft, the nose gets lighter.</p>
<ul><li>In this model about 20 people move to the rear seats. The centre of gravity moves 35 cm.</li><li>The nose comes down softer.</li><li>Only within the <b>limits</b> of the aircraft, and everybody must be seated and strapped in for landing.</li></ul>`,
    acts: [['aft:1', 'Centre of gravity aft'], ['aft:0', 'Normal'], ['tab:land', 'Compare']],
    x: 'Nose gear up: an aft centre of gravity helps to hold the nose off, if the limits and the cabin allow it.',
    q: { q: 'Which centre of gravity helps with the nose gear up?', a: ['Aft, inside the limits', 'As far forward as possible', 'Aft of the aft limit', 'It makes no difference'], c: 0, why: 'A shorter lever arm to the main wheels means less force on the elevator.' } },
  { t: 'Wheels across', s: 'JetBlue 292, Los Angeles 2005', set: { scene: 'land', view: 'close', gear: 'skew', at: 'noseT' },
    b: `<p>21 September 2005: an A320 takes off in Burbank. The nose gear is down, but its wheels stand <b>90° across</b>.</p>
<ul><li>More than two hours of holding to burn fuel. Then a long runway in Los Angeles.</li><li>Touchdown at 120 kt, nose held off. The tyres burn away and the rims grind along the centreline.</li><li>The engines were shut down at 60 kt. It stopped about 300 m before the end. Everybody left by <b>stairs</b>.</li></ul>`,
    acts: [['play:1', 'Play again'], ['view:front', 'From the front'], ['gear:nose', 'Compare: nose gear up'], ['turned:1', 'In the air']],
    x: 'Turned nose wheels are still a leg to land on. Airbus described five such landings of the A320 family from 2005 to 2021.',
    q: { q: 'Why did the crew of JetBlue 292 hold for two hours?', a: ['To burn fuel and land lighter and slower', 'To wait for darkness', 'To let the wheels turn back', 'To cool the tyres'], c: 0, why: 'The A320 cannot jettison fuel.' } },

  { g: 'No main gear at all' },
  { t: 'All gear up', s: 'LOT 16, Warsaw 2011', set: { scene: 'land', view: 'side', gear: 'up' },
    b: `<p>1 November 2011: a Boeing 767 from Newark with 231 people. The main hydraulic system for the gear had leaked empty. The alternate extension did nothing either: a <b>circuit breaker</b> was open, and nobody noticed.</p>
<ul><li>Belly landing in Warsaw, flat and soft. <b>Nobody was injured.</b></li><li>When the aircraft was lifted and the breaker pushed in, the gear came down normally.</li></ul>`,
    acts: [['play:1', 'Play again'], ['view:front', 'From the front'], ['view:close', 'At the engines'], ['tab:rest', 'How it stands']],
    x: 'Gear up landing: normal approach speed, low sink rate, engines off just before contact, wings level.',
    q: { q: 'What stopped the alternate extension of LOT 16?', a: ['An open circuit breaker', 'Ice on the doors', 'Too much speed', 'A broken lever'], c: 0, why: 'If a system does not react, the breakers belong to the search, as far as the checklist allows.' } },
  { t: 'Sliding on the engines', s: 'No wheels, no brakes', set: { scene: 'land', view: 'front', gear: 'up', at: 'td' },
    b: `<p>Without main wheels there are <b>no brakes</b> and no nose wheel steering. The aircraft slides on its engines and the rear fuselage.</p>
<ul><li>Direction: only with the rudder, and only while it is fast.</li><li>Metal slows down better than you may think. In this model it needs about as much runway as a landing with normal brakes.</li><li>FedEx 1376, a Boeing 757 in Chattanooga in 2023, still ran 830 ft past the end of the runway. The three people on board were unhurt.</li></ul>`,
    acts: [['gear:up', 'All gear up'], ['gear:mains', 'Nose gear only'], ['view:close', 'At the engines'], ['tab:land', 'The distance']],
    x: 'Belly landing: plan for a long runway. No wheel brakes, spoilers only if the checklist asks for them.',
    q: { q: 'How does the pilot steer during a belly landing?', a: ['With the rudder, while there is speed', 'With the nose wheel', 'With differential brakes', 'With the thrust reversers'], c: 0, why: 'All other means need wheels or running engines.' } },

  { g: 'After the stop' },
  { t: 'How it stands', s: 'High doors, low doors', set: { scene: 'rest', view: 'restL', gear: 'left', evac: 'ok' },
    b: `<p>The aircraft now leans on what is left. The doors have moved with it. Look at the heights:</p>
<ul><li><b>Nose gear up</b>: the front doors are low, the rear doors about five metres high.</li><li><b>One main gear up</b>: one side low, the other high.</li><li><b>All up</b>: it tips back. The rear doors are about one metre above the runway.</li></ul>`,
    acts: [['gear:left', 'Left main gear up'], ['gear:nose', 'Nose gear up'], ['gear:up', 'All gear up'], ['gear:down', 'Normal']],
    x: 'Slides must also work with one or more legs collapsed. The crew still check every slide before they send people.',
    q: { q: 'The nose gear has collapsed. Which doors are highest?', a: ['The rear doors', 'The front doors', 'All the same', 'The overwing exits'], c: 0, why: 'The nose lies on the ground, so the tail stands up.' } },
  { t: 'Flat and steep slides', s: 'Both cost time', set: { scene: 'rest', view: 'restL', gear: 'nose', evac: 'both' },
    b: `<p>A slide is made for the normal height. Then it lies at about 34°.</p>
<ul><li>Too high: <b>steep</b>. People arrive fast and get hurt.</li><li>Too low: <b>flat</b>. People have to walk or crawl. In Warsaw the flat rear slides slowed the evacuation.</li></ul>`,
    acts: [['gear:nose', 'Nose gear up'], ['gear:up', 'All gear up'], ['gear:left', 'Left main gear up'], ['view:door', 'At a slide']],
    x: 'After a gear problem expect some slides to be too steep, too flat or not usable. Cabin crew decide door by door.',
    q: { q: 'All gear is up and the aircraft has tipped back. What is the problem with the rear slides?', a: ['They lie too flat, people hardly slide', 'They are too steep', 'They do not inflate', 'They point upwards'], c: 0, why: 'The sill is close to the ground, so there is little slope.' } },
  { t: 'Evacuate or wait for stairs?', s: 'Fire decides', set: { scene: 'rest', view: 'restL', gear: 'left', evac: 'fire' },
    b: `<p>An evacuation injures people. In Rome three people were slightly hurt on the slides. So it is not automatic:</p>
<ul><li><b>Fire, smoke or leaking fuel</b>: evacuate at once, on the side away from the fire.</li><li><b>Nothing burns</b>: keep everybody seated, let the fire service look, use stairs. JetBlue 292 and Virgin 43 did that.</li></ul>`,
    acts: [['evac:fire', 'Fire on the left'], ['evac:ok', 'No fire'], ['evac:both', 'Slides on both sides'], ['view:restR', 'Right side']],
    x: 'The commander decides. No fire and no danger: a normal or rapid disembarkation can be safer than the slides.',
    q: { q: 'The aircraft has stopped on one engine nacelle. No fire, no smoke. What is reasonable?', a: ['Let the fire service check and leave by stairs', 'Always use all slides', 'Restart the engines', 'Taxi to the stand'], c: 0, why: 'Slides are for danger. Without danger they only add injuries.' } },
  { t: 'Rome, twice in one year', s: 'Wizz Air and Alitalia, 2013', set: { scene: 'land', view: 'front', gear: 'left' },
    b: `<p>Rome Fiumicino saw two A320 land with one main gear leg missing, less than four months apart:</p>
<ul><li><b>8 June, Wizz Air</b>, left leg missing, 171 on board. The pilot held the left wing up and let it down onto the engine. Three slightly injured on the slides.</li><li><b>29 September, Alitalia</b>, right leg missing, 157 on board. Turns with 1.75 g did not help. Engines off just before touchdown. Nobody injured.</li></ul>`,
    acts: [['gear:left', 'Like Wizz Air'], ['gear:right', 'Like Alitalia'], ['view:close', 'At the engine'], ['tab:rest', 'After the stop']],
    x: 'Main gear up landings with a trained crew usually end with a damaged nacelle and few or no injuries.',
    q: { q: 'What do both Rome landings have in common?', a: ['They used the two legs that were locked', 'They landed on a foam carpet', 'They used full reverse', 'They pulled all gear up'], c: 0, why: 'Land on what you have, hold the rest up.' } },

  { g: 'Your turn' },
  { t: 'Bring it down softly', s: 'You hold the wing or the nose', set: { scene: 'live', view: 'front' },
    b: `<p>A leg is missing. Which one is new every time. You have two controls:</p>
<ul><li>The <b>slider</b> on the left holds the wing or the nose up. Keep it at the top after touchdown. Before the bar in the display turns red, pull it down <b>slowly</b>.</li><li><b>Engines off</b>: after touchdown, but before the metal touches.</li></ul>
<p>Keyboard: arrow up and down, and E for the engines.</p>`,
    acts: [['live:left', 'Left main gear up'], ['live:nose', 'Nose gear up'], ['new:1', 'Surprise me'], ['tab:live', 'Result']],
    x: 'Remember the order: touch down on what you have, hold up what is missing, engines off, lower gently, keep straight, stop, look for fire.',
    q: { q: 'Which order is right with one main gear up?', a: ['Touch down, hold the wing, engines off, lower it gently', 'Engines off, spoilers, reverse, lower it', 'Lower the wing, touch down, reverse', 'Brake hard, lower the wing, engines off'], c: 0, why: 'Hold it while you can, cut the fuel before the metal touches, lower it while you still have control.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'abnormal-gear', open: setupLesson, act, isActive }); }
function loadSet(s) { Object.assign(S, STD); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; S.rate = 1; }
// Kurz vor ein Ereignis springen: Aufsetzen, erster Metallkontakt, Bugrad am Boden
const jump = at => { const e = RUN.e(at); setTime(e ? Math.max(0, e.t - (at === 'td' ? 3 : 5)) : startT()); };
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; loadSet(s); setScene(s.scene, s.view); if (s.at) { if (typeof s.at === 'number') setTime(s.at); else jump(s.at); } S.play = true; placeAll(0); if (!CUSTOM(S.view)) go(S.view, true); syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const les = () => curLes >= 0 && lessonItems[curLes].set.scene === S.scene ? lessonItems[curLes].set : {};
function toScene(sc, v) { setScene(sc, v || (VLIST[sc].includes(S.view) ? S.view : VLIST[sc][0])); }
// Nach einer Wahl neu rechnen und an die Stelle springen, an der man den Unterschied sieht
function redo(sc) {
  if (S.scene !== sc) toScene(sc); else { recompute(); const at = les().at; if (sc === 'land' && typeof at === 'string') jump(RUN.e(at) ? at : 'td'); else setTime(startT()); placeAll(0); if (!CUSTOM(S.view)) go(S.view, true); }
  S.play = true; syncUi();
}
const landKey = (k, v) => { S[k] = v; if (S.scene === 'rest' && k === 'gear') { recompute(); placeAll(0); go(S.view, true); syncUi(); } else redo('land'); };
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'play') { setTime(S.scene === 'pass' ? 7 : startT()); S.play = true; syncUi(); return; }
  if (k === 'rate') { S.rate = S.rate === n ? 1 : n; if (S.t >= RUN.T - 0.1) setTime(startT()); S.play = true; syncUi(); return; }
  if (k === 'view') { if (!VLIST[S.scene].includes(v)) { const sc = Object.keys(VLIST).find(q => VLIST[q].includes(v)); setScene(sc, v); } else { go(v); if (S.t >= RUN.T - 0.1 && S.scene !== 'live') setTime(startT()); } if (!(S.scene === 'live' && LV.done)) S.play = true; syncUi(); return; }
  if (k === 'fault' || k === 'mode') { S[k] = v; if (S.scene !== 'gear') toScene('gear', 'belly'); else { recompute(); setTime(S.mode === 'grav' ? 0 : 1); } S.play = true; syncUi(); return; }
  if (k === 'turned') { S.fault = 'skew'; S.mode = 'lever'; setScene('gear', 'nose'); setTime(6); S.play = true; syncUi(); return; }
  if (k === 'lock') { S.lock = n; if (S.scene !== 'pass') setScene('pass', 'glass'); else { recompute(); if (S.t > 17) setTime(7); } S.play = true; syncUi(); return; }
  if (k === 'gear' || k === 'off' || k === 'hold' || k === 'brk') { landKey(k, v); return; }
  if (k === 'spo' || k === 'rev' || k === 'wind' || k === 'aft' || k === 'fuel') { landKey(k, n); return; }
  if (k === 't2') { S[v] = S[v] ? 0 : 1; redo('land'); return; }
  if (k === 'asusual') { Object.assign(S, { spo: 1, rev: 1, off: 'late', hold: 'drop' }); redo('land'); return; }
  if (k === 'right') { Object.assign(S, { spo: 0, rev: 0, off: 'ok', hold: 'ok', brk: 'ok', aft: 0, wind: 0 }); redo('land'); return; }
  if (k === 'evac') { S.evac = v; if (S.scene !== 'rest') toScene('rest', 'restL'); else { placeAll(0); if (v === 'fire') go(S.view, true); } syncUi(); return; }
  if (k === 'new' || k === 'live') { if (S.scene !== 'live') setScene('live', 'front'); if (k === 'live' || LV.s.t > LV.s.T - 6.9 || LV.done) newLive(k === 'live' ? v : null); S.play = true; S.rate = 1; go(S.view, true); syncUi(); return; }
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v, sc = S.scene, land = sc === 'land';
  if (k === 'view') return S.view === v; if (k === 'rate') return S.rate === n; if (k === 'fault') return sc === 'gear' && S.fault === v; if (k === 'mode') return sc === 'gear' && S.mode === v; if (k === 'lock') return sc === 'pass' && S.lock === n;
  if (k === 'gear') return (land || sc === 'rest') && S.gear === v; if (k === 'off' || k === 'hold' || k === 'brk') return land && S[k] === v; if (k === 'spo' || k === 'rev' || k === 'wind' || k === 'aft' || k === 'fuel') return land && S[k] === n; if (k === 't2') return land && !!S[v];
  if (k === 'asusual') return land && !!S.spo && !!S.rev && S.off === 'late' && S.hold === 'drop'; if (k === 'right') return land && !S.spo && !S.rev && S.off === 'ok' && S.hold === 'ok' && S.brk === 'ok' && !S.aft && !S.wind;
  if (k === 'evac') return sc === 'rest' && S.evac === v; if (k === 'live') return sc === 'live' && S.gear === v; return false;
}
