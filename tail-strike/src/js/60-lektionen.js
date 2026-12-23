// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'Why the tail touches' },
  { t: 'The pitch limit', s: '9.7° or 11.2°', set: { scene: 'geo', view: 'gside', pitch: 9.7, ext: 0 },
    b: `<p>The aircraft turns about its main wheels. Lift the nose far enough and the tail reaches the runway. On the A321 that happens at:</p>
<ul><li><b>9.7°</b> with the shock absorbers compressed, as just after touchdown.</li><li><b>11.2°</b> with the shock absorbers extended, as in the last moment before lift-off.</li><li>Every centimetre of height adds room. A few metres up, pitch alone can no longer cause a strike.</li></ul>`,
    acts: [['pitch:6', '6° pitch'], ['pitch:9.7', '9.7° pitch'], ['pitch:11.2', '11.2° pitch'], ['ext:0', 'Compressed'], ['ext:1', 'Extended'], ['view:gtail', 'At the tail']],
    x: 'The tail strike pitch is smaller with compressed shock absorbers. That is why landings are more critical than take-offs.',
    q: { q: 'When is the pitch limit of an aircraft smallest?', a: ['On the ground with compressed shock absorbers', 'On the ground with extended shock absorbers', 'At 50 ft in the flare', 'It is always the same'], c: 0, why: 'Compressed legs lower the whole aircraft, so the tail has less room.' } },
  { t: 'Long tail, small angle', s: 'Three aircraft compared', set: { scene: 'geo', view: 'fleet', pitch: 9.7 },
    b: `<p>All three raise the nose together. Each one stops as soon as its tail touches.</p>
<ul><li>What counts is the <b>length behind the main wheels</b> and the <b>height of the tail</b>.</li><li>A320 and A321 share wing and gear. The A321 is 6.9 m longer, and its tail touches at 9.7° instead of 11.7°.</li><li>The Dash 8-400 has a long, low fuselage and the least room of the three.</li></ul>`,
    acts: [['pitch:5', '5° pitch'], ['pitch:7.5', '7.5° pitch'], ['pitch:9.7', '9.7° pitch'], ['pitch:14', '14° pitch'], ['view:gside', 'Only the A321']],
    x: 'Longer fuselage on the same landing gear: smaller pitch limit. Know the value of the variant you fly today.',
    q: { q: 'A pilot changes from the A320 to the A321. What must they remember about pitch?', a: ['The tail touches at a smaller angle', 'The tail touches at a larger angle', 'The limit is the same', 'The A321 needs no flare'], c: 0, why: 'The A321 is 6.9 m longer. With compressed gear its limit is 9.7° instead of 11.7°.' } },
  { t: 'What gets damaged', s: 'Skin, frames, pressure bulkhead', set: { scene: 'geo', view: 'inside', pitch: 9.7, ext: 0 },
    b: `<p>The skin is transparent here. Red shows where the A321 scrapes along the runway.</p>
<ul><li>First to go are the <b>skin</b>, the <b>frames</b> behind it and the drain mast.</li><li>All of this belongs to the <b>pressurised cabin</b>. A crack there carries the cabin pressure on the next flight.</li><li>Just behind sits the <b>rear pressure bulkhead</b>, the blue dome. It closes the cabin. Behind it are the tail and the auxiliary power unit.</li></ul>`,
    acts: [['view:inside', 'Inside the tail'], ['view:gtail', 'With the skin'], ['view:gside', 'From the side'], ['pitch:6', '6° pitch'], ['pitch:9.7', '9.7° pitch']],
    x: 'A tail strike can damage the pressure hull. So: no pressurisation, and an inspection before the next flight.',
    q: { q: 'Why is a tail strike dangerous even if the aircraft flies normally afterwards?', a: ['The pressure hull may be damaged', 'The tyres lose pressure', 'The nose gear cannot retract', 'The fuel flows aft'], c: 0, why: 'The scraped area is part of the pressurised fuselage, close to the rear pressure bulkhead.' } },
  { t: 'Where it happens', s: '49 cases counted', set: { scene: 'land', view: 'tail', ld: 'high', after: 'pull' },
    b: `<p>Airbus counted 49 tail strikes from January 2022 to September 2024:</p>
<ul><li><b>5 at take-off</b></li><li><b>23 at landing</b></li><li><b>21 in a go-around</b> close to the ground</li></ul>
<p>So nine out of ten happen when the aircraft comes down, not when it leaves. The buttons show one example of each.</p>`,
    acts: [['to:fast', 'At take-off'], ['pullhigh:1', 'At landing'], ['roll:gapull', 'In a go-around'], ['rate:0.5', 'Slow motion']],
    x: 'Most tail strikes happen at landing and in go-arounds close to the ground, often after a bounce.',
    q: { q: 'In which phase do most tail strikes happen today?', a: ['Landing, including go-arounds near the ground', 'Take-off roll', 'Climb after flap retraction', 'Taxiing'], c: 0, why: 'In the Airbus figures 44 of 49 cases were landings or go-arounds.' } },
  { g: 'At take-off' },
  { t: 'A normal rotation', s: '3° per second', set: { scene: 'to', view: 'side', to: 'ok' },
    b: `<p>89 t, V<sub>R</sub> 147 kt. The pilot starts at <b>V<sub>R</sub></b> and pulls once, smoothly.</p>
<ul><li>The nose rises at about <b>3° per second</b>.</li><li>After 4 to 5 seconds, at about 10°, the wheels leave the runway.</li><li>Watch the red limit in the card: it moves away while the shock absorbers extend. The tail passes about <b>30 cm</b> above the runway. The margin is that small on every take-off.</li></ul>`,
    acts: [['to:ok', 'Play again'], ['view:tail', 'At the tail'], ['view:seq', 'Sequence'], ['view:pilot', 'Pilot’s view'], ['rate:0.5', 'Slow motion'], ['tab:to', 'Diagram']],
    x: 'Rotate at V<sub>R</sub> with the rate given by the manufacturer, about 3° per second on the A320 family.',
    q: { q: 'What rotation rate do Airbus procedures ask for on the A320 family?', a: ['About 3° per second', 'About 1° per second', 'About 6° per second', 'As fast as the stick allows'], c: 0, why: '3° per second gives the calculated take-off distance and keeps the tail clear.' } },
  { t: 'Rotated too fast', s: 'The wheels are still down', set: { scene: 'to', view: 'tail', to: 'fast' },
    b: `<p>Now the pilot pulls hard: 9° per second is commanded. Pitch grows faster than the lift can raise the aircraft.</p>
<ul><li>The nose passes 11° while the tail is still close to the runway.</li><li>This happened to an A320 in Melbourne in 2016. A trainee rotated at about 9° per second, and the tail touched the runway.</li></ul>`,
    acts: [['to:fast', '9° per second'], ['to:ok', '3° per second'], ['view:side', 'From the side'], ['view:seq', 'Sequence'], ['rate:0.5', 'Slow motion']],
    x: 'Excessive rotation rate is a main cause of tail strikes at take-off.',
    q: { q: 'Why does a fast rotation lead to a tail strike?', a: ['Pitch grows before the aircraft has gained height', 'The engines lose thrust', 'The flaps retract', 'The nose wheel steers away'], c: 0, why: 'The aircraft needs time to accelerate upwards. If the nose is faster, the tail goes down to the runway.' } },
  { t: 'Rotated too early', s: 'Not enough lift yet', set: { scene: 'to', view: 'side', to: 'early' },
    b: `<p>The rate is correct, but the pilot pulls <b>14 kt before V<sub>R</sub></b>. At this speed the wing needs more angle of attack to carry the aircraft.</p>
<ul><li>At 10° the wheels are still on the runway, and the nose keeps rising.</li><li>The tail touches before lift-off.</li><li>Typical reasons: a wrong V<sub>R</sub>, a wrong callout, or a reflex to avoid something on the runway.</li></ul>`,
    acts: [['to:early', '14 kt too early'], ['to:ok', 'At VR'], ['view:tail', 'At the tail'], ['view:seq', 'Sequence'], ['rate:0.5', 'Slow motion']],
    x: 'Lower speed means more angle of attack for the same lift, so a higher pitch at lift-off.',
    q: { q: 'You rotate at the right rate but well below V<sub>R</sub>. What follows?', a: ['Lift-off needs a higher pitch, the tail may touch', 'Lift-off at a lower pitch', 'A shorter take-off without any risk', 'The aircraft cannot pitch up'], c: 0, why: 'The missing speed has to be replaced by angle of attack.' } },
  { t: 'The wrong weight', s: 'One wrong digit', set: { scene: 'to', view: 'side', to: 'weight' },
    b: `<p>The crew entered <b>69 t instead of 89 t</b>. The computer gives a V<sub>R</sub> that is 18 kt too low, and too little thrust. The crew does everything else right, and still the tail scrapes.</p>
<ul><li>Melbourne 2009, an Airbus A340-500 of Emirates: 262.9 t entered instead of 362.9 t. The tail struck the runway. The aircraft lifted off only behind the end of the runway.</li><li>What helps: two independent calculations and a rough check. «Does this speed fit this weight?»</li></ul>`,
    acts: [['to:weight', '69 t entered'], ['to:ok', '89 t entered'], ['view:tail', 'At the tail'], ['view:seq', 'Sequence'], ['tab:to', 'Diagram']],
    x: 'A take-off weight entered too low gives speeds that are too low and too little thrust: tail strike and overrun.',
    q: { q: 'The take-off weight was entered 20 t too low. What is the result?', a: ['V<sub>R</sub> too low and thrust too low', 'V<sub>R</sub> too high and thrust too high', 'Only the fuel figure is wrong', 'V<sub>R</sub> too low, but more thrust than needed'], c: 0, why: 'The computer plans for a light aircraft: low speeds and strongly reduced thrust.' } },
  { t: 'Trim and centre of gravity', s: 'The nose comes up by itself', set: { scene: 'to', view: 'side', to: 'trim' },
    b: `<p>The stabiliser is trimmed too far nose up, or the load sits further aft than the load sheet says. The effect is the same.</p>
<ul><li>The nose starts to rise <b>before V<sub>R</sub></b>, without any pull.</li><li>The usual pull now turns the aircraft <b>too fast</b>.</li><li>So set the trim from the final load sheet, and be ready to hold the nose down.</li></ul>`,
    acts: [['to:trim', 'Wrong trim'], ['to:ok', 'Correct trim'], ['view:tail', 'At the tail'], ['view:pilot', 'Pilot’s view'], ['rate:0.5', 'Slow motion']],
    x: 'Centre of gravity further aft than planned, or trim too far nose up: light controls, early and fast rotation, tail strike risk.',
    q: { q: 'The real centre of gravity is further aft than the trim setting assumes. How does the rotation feel?', a: ['The nose rises early and easily', 'The nose is very heavy', 'Nothing changes', 'The aircraft yaws'], c: 0, why: 'Less nose-down moment is left, so the same pull gives a faster rotation.' } },
  { t: 'Gusts at rotation', s: 'The headwind drops', set: { scene: 'to', view: 'side', to: 'shear' },
    b: `<p>During the rotation the headwind drops by 18 kt within two seconds. The airspeed stops rising, and lift is missing.</p>
<ul><li>The aircraft stays on its wheels longer, the nose keeps going up, the tail touches.</li><li>In gusts: rotate at V<sub>R</sub>, not earlier, and with the normal rate, not faster.</li><li>Large sideways stick inputs in a crosswind raise the spoilers on one wing. That costs lift too.</li></ul>`,
    acts: [['to:shear', 'Headwind drops'], ['to:ok', 'Steady wind'], ['view:tail', 'At the tail'], ['view:seq', 'Sequence'], ['tab:to', 'Diagram']],
    x: 'Wind shear or gusts at rotation: speed and lift fall, the lift-off is delayed, pitch grows.',
    q: { q: 'What is the danger when the headwind drops suddenly during rotation?', a: ['Delayed lift-off with rising pitch', 'Too early lift-off', 'Too much rudder authority', 'The brakes engage'], c: 0, why: 'Airspeed falls with the headwind. The aircraft stays down while the nose is already high.' } },
  { t: 'Too slow is no solution', s: 'The runway gets short', set: { scene: 'to', view: 'seq', to: 'slow' },
    b: `<p>Out of fear for the tail the pilot raises the nose at only about 1° per second. The tail stays clear, but the take-off gets long.</p>
<ul><li>35 ft comes about <b>300 m later</b> than with a normal rotation.</li><li>The calculated take-off distance is no longer valid. Behind a short runway obstacles are waiting.</li></ul>`,
    acts: [['to:slow', '1° per second'], ['to:ok', '3° per second'], ['view:side', 'From the side'], ['tab:to', 'Diagram']],
    x: 'Airbus: 2° instead of 3° per second already costs about 300 m of take-off distance.',
    q: { q: 'What is the drawback of a very slow rotation?', a: ['A longer take-off distance', 'A tail strike is more likely', 'The flaps are overloaded', 'V<sub>1</sub> becomes higher'], c: 0, why: 'The aircraft rolls on while the nose rises slowly. The performance figures assume the normal rate.' } },
  { g: 'At landing' },
  { t: 'The margin at touchdown', s: 'Only a few degrees', set: { scene: 'land', view: 'side', ld: 'ok' },
    b: `<p>A normal landing of the A321: flare at 30 ft, thrust to idle, touchdown at about 7° in this model.</p>
<ul><li>In daily service 4.5 to 5.5° are usual. The limit is 9.7°.</li><li>The pilot monitoring watches the pitch and calls «<b>Pitch</b>» above 7.5°.</li><li>After touchdown the nose goes down without delay. Never keep it up to brake with the wing.</li></ul>`,
    acts: [['ld:ok', 'Play again'], ['view:tail', 'At the tail'], ['view:gear', 'At the wheels'], ['view:pilot', 'Pilot’s view'], ['rate:0.5', 'Slow motion'], ['tab:land', 'Diagram']],
    x: 'The pilot monitoring calls «Pitch» at the value in the operating procedures, 7.5° on the A321.',
    q: { q: 'Who watches the pitch during the flare of an A321?', a: ['The pilot monitoring, with a callout above the set value', 'Nobody, there is no time', 'The tower', 'Only the pilot flying, silently'], c: 0, why: 'The pilot flying looks outside. The pilot monitoring reads the pitch and calls «Pitch».' } },
  { t: 'Too slow', s: 'Speed turns into pitch', set: { scene: 'land', view: 'tail', ld: 'slow' },
    b: `<p>The approach is 13 kt below V<sub>APP</sub>. For the same lift the wing needs more angle of attack, so the aircraft already flies nose high.</p>
<ul><li>In the flare the pitch passes 10°. The tail touches right after the wheels.</li><li>The remedy comes earlier: react to the callout «Speed», add thrust, or go around.</li></ul>`,
    acts: [['ld:slow', '13 kt too slow'], ['ld:ok', 'Correct speed'], ['view:side', 'From the side'], ['view:seq', 'Sequence'], ['rate:0.5', 'Slow motion']],
    x: 'Speed well below V<sub>APP</sub> before the flare increases the risk of a tail strike.',
    q: { q: 'At 100 ft the speed is 10 kt below V<sub>APP</sub> and falling. What is the best decision?', a: ['Go around', 'Flare higher and longer', 'Set idle early', 'Continue and hold the nose up'], c: 0, why: 'Energy is missing for the flare. More pitch makes it worse.' } },
  { t: 'Holding it off', s: 'Waiting for the soft touch', set: { scene: 'land', view: 'side', ld: 'held' },
    b: `<p>The flare begins at 60 ft. The pilot keeps the aircraft floating and waits for a perfect touchdown.</p>
<ul><li>The speed falls, so the pitch must grow to nearly 9°.</li><li>Touchdown is soft, but the stick stays back, and the tail follows a second later.</li><li>Fly the aircraft onto the runway in the touchdown zone. Firm is fine.</li></ul>`,
    acts: [['ld:held', 'Held off'], ['ld:ok', 'Normal flare'], ['view:tail', 'At the tail'], ['view:seq', 'Sequence'], ['tab:land', 'Diagram']],
    x: 'Prolonged hold-off: speed decreases, pitch increases, runway is used up. Do not trade the tail for a soft landing.',
    q: { q: 'Why is a long hold-off dangerous for the tail?', a: ['Pitch rises as the speed falls', 'The shock absorbers extend too far', 'The spoilers deploy in the air', 'Ground effect disappears'], c: 0, why: 'Less speed needs more angle of attack to stay in the air.' } },
  { t: 'Stick back after touchdown', s: 'The spoilers help the nose up', set: { scene: 'land', view: 'tail', ld: 'back' },
    b: `<p>The touchdown is normal. But the pilot forgets to release the stick.</p>
<ul><li>When the <b>ground spoilers</b> extend, they also push the nose up a little. The pilot has to counter that.</li><li>Here the stick stays back, and the pitch grows past 9.7° with the wheels on the runway.</li><li>Glasgow 2015, an A321: first touchdown at 7.4°, the second at more than 9.5°. The main factor was the stick held back after touchdown. Neither pilot noticed the strike.</li></ul>`,
    acts: [['ld:back', 'Stick back'], ['ld:ok', 'Stick released'], ['view:side', 'From the side'], ['view:gear', 'At the wheels'], ['rate:0.5', 'Slow motion'], ['tab:land', 'Diagram']],
    x: 'Ground spoiler extension can cause a nose-up moment. Fly the nose down smoothly after touchdown.',
    q: { q: 'What effect can the ground spoilers have on the pitch at touchdown?', a: ['A nose-up moment', 'A strong nose-down moment', 'None', 'They limit the pitch to 7.5°'], c: 0, why: 'On the A321 the extension tends to raise the nose. The pilot counters it with the stick.' } },
  { g: 'The bounce' },
  { t: 'Why it bounces', s: 'Too much energy left', set: { scene: 'land', view: 'gear', ld: 'light', after: 'hold' },
    b: `<p>The flare comes late, and the thrust is still on. The wheels hit with more than 500 ft/min.</p>
<ul><li>The shock absorbers give part of the energy back.</li><li>The wing still carries almost the whole weight. The <b>spoilers wait for idle thrust</b>, so nothing holds the aircraft down.</li><li>Usual causes: high sink rate, too much speed, late flare, thrust not at idle, gusts.</li></ul>`,
    acts: [['ld:light', 'With the bounce'], ['ld:ok', 'Without'], ['view:side', 'From the side'], ['view:seq', 'Sequence'], ['rate:0.5', 'Slow motion']],
    x: 'Causes of a bounce: excessive sink rate, excess airspeed, late flare, wrong power management, gusty wind (EASA SIB 2013-20).',
    q: { q: 'Which combination favours a bounce most?', a: ['High sink rate and thrust above idle', 'Low sink rate and idle thrust', 'Extended spoilers and brakes', 'A long runway'], c: 0, why: 'Energy comes back from the landing gear, and the wing still lifts because the spoilers stay in.' } },
  { t: 'Light bounce', s: 'Hold the pitch and land', set: { scene: 'land', view: 'side', ld: 'light', after: 'hold' },
    b: `<p>The aircraft is about 5 ft up. The pilot does almost nothing, and that is right:</p>
<ul><li><b>Hold the pitch.</b> Do not push, do not pull.</li><li><b>Thrust to idle</b>, so that the spoilers can extend.</li><li>The second touchdown is softer. Then lower the nose as usual.</li></ul>`,
    acts: [['after:hold', 'Hold the pitch'], ['after:pull', 'Pull'], ['after:push', 'Push'], ['after:ga', 'Go around'], ['view:tail', 'At the tail'], ['rate:0.5', 'Slow motion']],
    x: 'Light bounce: maintain the pitch attitude, thrust idle, complete the landing.',
    q: { q: 'What do you do after a light bounce?', a: ['Hold the pitch, thrust idle, land', 'Push to get down quickly', 'Pull to soften the second touchdown', 'Select reverse in the air'], c: 0, why: 'A constant pitch gives a second, lighter touchdown with a clear tail and a clear nose gear.' } },
  { t: 'High bounce', s: 'Hold the pitch and go around', set: { scene: 'land', view: 'side', ld: 'high', after: 'ga' },
    b: `<p>Now the nose was coming up at the moment of touchdown. The aircraft climbs well above 10 ft.</p>
<ul><li><b>Hold the pitch, set TOGA, go around.</b> Accept a second touch if it comes.</li><li>Press «Try to land»: the aircraft floats on, loses speed and touches far down the runway.</li></ul>`,
    acts: [['after:ga', 'Go around'], ['after:hold', 'Try to land'], ['view:chase', 'Behind'], ['view:seq', 'Sequence'], ['tab:land', 'Diagram']],
    x: 'High bounce: maintain the pitch, apply go-around thrust, do not try to land.',
    q: { q: 'The aircraft bounces to 15 ft. What is correct?', a: ['Hold the pitch and go around', 'Idle and push', 'Idle and pull before the second touchdown', 'Extend the speed brakes by hand'], c: 0, why: 'Speed and runway are running out. A go-around with a constant pitch keeps tail and nose gear clear.' } },
  { t: 'Pulling after a bounce', s: 'The tail pays', set: { scene: 'land', view: 'tail', ld: 'high', after: 'pull' },
    b: `<p>The runway comes closer, and the pilot pulls to make the second touchdown soft.</p>
<ul><li>The speed is low by now, so the pull gives pitch rather than lift.</li><li>The wheels touch, the shock absorbers compress, the limit falls to 9.7°, and the tail is on the runway.</li><li>Washington 2023, an A321neo: first touchdown at 7.5°, bounce to about 3 ft, second touchdown at <b>10.1°</b>.</li></ul>`,
    acts: [['after:pull', 'Pull'], ['after:ga', 'Go around'], ['view:side', 'From the side'], ['view:seq', 'Sequence'], ['rate:0.5', 'Slow motion'], ['tab:land', 'Diagram']],
    x: 'Never increase the pitch to soften the second touchdown.',
    q: { q: 'Why does pulling after a bounce so often end in a tail strike?', a: ['Pitch rises while the speed falls and the gear compresses', 'The tail gets heavier', 'The elevator loses all effect', 'The spoilers retract'], c: 0, why: 'All three work together: more pitch, less lift and a smaller limit at the second touchdown.' } },
  { t: 'Pushing after a bounce', s: 'The nose gear pays', set: { scene: 'land', view: 'side', ld: 'light', after: 'push' },
    b: `<p>The other reflex: push, to get back onto the runway. The <b>nose gear hits first</b>.</p>
<ul><li>It can collapse. The impact also throws the nose up again, and the next bounce is higher. This is called <b>porpoising</b>.</li><li>Tokyo Narita 2009, a McDonnell Douglas MD-11 freighter: large nose-down inputs, three bounces, the aircraft rolled over and burned. Both pilots died.</li></ul>`,
    acts: [['after:push', 'Push'], ['after:hold', 'Hold the pitch'], ['view:gear', 'At the wheels'], ['view:seq', 'Sequence'], ['rate:0.5', 'Slow motion']],
    x: 'Porpoising: pitch oscillations with growing bounces. The way out is a constant pitch and a go-around.',
    q: { q: 'What is porpoising?', a: ['Repeated bounces with growing pitch movements', 'A slide on a wet runway', 'A swing into the wind', 'A vibration of the nose wheel'], c: 0, why: 'The pilot follows each bounce with the elevator, a little too late, and makes the next one bigger.' } },
  { g: 'Go-around close to the ground' },
  { t: 'Thrust first, then pitch', s: 'A second touch is allowed', set: { scene: 'land', view: 'side', ld: 'roll', after: 'ga' },
    b: `<p>The aircraft is on the runway, slow, with idle thrust. The pilot decides to go around.</p>
<ul><li><b>TOGA</b>. The engines need a few seconds to spin up.</li><li><b>Hold the pitch</b> and let the wheels roll. That is fine.</li><li>When the speed is back at <b>V<sub>APP</sub></b>, rotate gently. Only when it climbs: flaps one step, then gear.</li></ul>`,
    acts: [['roll:ga', 'Hold, then rotate'], ['roll:gapull', 'Pull at once'], ['view:tail', 'At the tail'], ['view:chase', 'Behind'], ['view:seq', 'Sequence'], ['tab:land', 'Diagram']],
    x: 'A go-around is possible until reverse thrust is selected. After that you must stop.',
    q: { q: 'You go around after touchdown. When do you rotate?', a: ['When the speed is at least V<sub>APP</sub>', 'At once, with full back stick', 'As soon as TOGA is set', 'When the gear is up'], c: 0, why: 'The engines need time. Rotating before the speed is back drags the tail along the runway.' } },
  { t: 'Pulling too early', s: 'Full back stick at low speed', set: { scene: 'land', view: 'tail', ld: 'roll', after: 'gapull' },
    b: `<p>The same situation, but now the pilot sets TOGA and pulls the stick fully back.</p>
<ul><li>The thrust is not there yet. Engines under the wing also push the nose up when it comes.</li><li>The pitch rises quickly at low speed, and the tail strikes.</li><li>In one Airbus case the tail touched at 10.9°, 23 kt below V<sub>APP</sub>.</li><li>If the other pilot takes over: say «I have control» and press the priority button. Two sticks pulled together add up.</li></ul>`,
    acts: [['roll:gapull', 'Pull at once'], ['roll:ga', 'Hold, then rotate'], ['view:side', 'From the side'], ['view:seq', 'Sequence'], ['rate:0.5', 'Slow motion']],
    x: 'Engines below the centre of gravity give a nose-up moment with go-around thrust. Counter it, do not add to it.',
    q: { q: 'Why does go-around thrust raise the nose on an airliner with engines under the wing?', a: ['The thrust acts below the centre of gravity', 'The thrust acts above the centre of gravity', 'The flaps extend further', 'The tail loses weight'], c: 0, why: 'A force below the centre of gravity turns the nose up.' } },
  { g: 'Afterwards' },
  { t: 'After a strike at take-off', s: 'Stay low, stay unpressurised', set: { scene: 'to', view: 'chase', to: 'weight' },
    b: `<p>You are airborne, and the cabin crew reports a bang and scraping. Take it seriously, even if all instruments look normal.</p>
<ul><li>Work through the <b>tail strike checklist</b>. The old A320 procedure shows the idea: land as soon as possible, not above FL100 or the minimum safe altitude, both air conditioning packs off, climb at about 500 ft/min.</li><li>Without cabin pressure nothing pulls on the damaged skin.</li><li><b>Tell ATC</b>: debris may lie on the runway.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:tail', 'At the tail'], ['view:inside', 'Look inside'], ['to:weight', 'Play again']],
    x: 'Suspected tail strike at take-off: do not pressurise the cabin, return and land, inform ATC.',
    q: { q: 'You suspect a tail strike during take-off. What do you do?', a: ['Keep the cabin unpressurised and land as soon as possible', 'Climb to cruise level and check the pressure there', 'Continue if there is no warning', 'Dump the cabin air at FL350'], c: 0, why: 'Cabin pressure would load a hull that may be cracked.' } },
  { t: 'The repair that failed', s: 'Seven and twenty-two years later', set: { scene: 'geo', view: 'inside', pitch: 9.7, ext: 0 },
    b: `<p>Two Boeing 747s show why every strike needs a correct repair:</p>
<ul><li><b>Japan Airlines 123.</b> Tail strike in Osaka in 1978. The rear pressure bulkhead was repaired wrongly, with one row of rivets carrying the load instead of two. It burst on 12 August 1985. 520 people died.</li><li><b>China Airlines 611.</b> Tail strike in Hong Kong in 1980. The patch on the skin was too small, and cracks grew from the scratches beneath it. On 25 May 2002 the aircraft broke up in cruise. 225 people died.</li></ul>`,
    acts: [['view:inside', 'Bulkhead and skin'], ['view:gtail', 'With the skin'], ['view:gside', 'From the side']],
    x: 'After any suspected tail strike: entry in the technical log, inspection and repair as the manufacturer prescribes. Fatigue makes hidden damage grow with every flight.',
    q: { q: 'What made both accidents possible years after the tail strike?', a: ['An improper repair and fatigue cracks', 'A second tail strike', 'Corroded engines', 'Overloaded cargo holds'], c: 0, why: 'Every flight loads and unloads the pressure hull. A weak repair cracks a little further each time.' } },
  { g: 'Your turn' },
  { t: 'Rotate it yourself', s: '147 kt, 3° per second', set: { scene: 'fly', view: 'side', mode: 'rot' },
    b: `<p>The aircraft accelerates by itself. Wait for <b>147 kt</b>, then pull.</p>
<ul><li>Pull the stick back by about a third and hold it there. The card shows the rotation in degrees per second.</li><li>Keep the white limit mark ahead of your pitch until the wheels are off.</li><li>On the keyboard hold the down arrow.</li></ul>`,
    acts: [['new:1', 'Again'], ['view:side', 'From the side'], ['view:tail', 'At the tail'], ['view:pilot', 'Pilot’s view'], ['tab:fly', 'Result']],
    x: 'One smooth pull, then hold the rate. Correct with small inputs, not with a second pull.',
    q: { q: 'During rotation you notice 6° per second. What do you do?', a: ['Ease the pull to get back to about 3° per second', 'Pull more to lift off sooner', 'Set idle thrust', 'Push fully forward'], c: 0, why: 'A slightly smaller pull slows the rotation while the aircraft gains height.' } },
  { t: 'Catch the bounce', s: 'Land or go around?', set: { scene: 'fly', view: 'side', mode: 'bounce', hop: 'any' },
    b: `<p>The autopilot spoils the landing on purpose. From the first touchdown the aircraft is yours, at half speed. The bounce is light or high, you do not know in advance.</p>
<ul><li>Leave the stick in the middle: that <b>holds the pitch</b>.</li><li>Light bounce: press <b>Idle</b>. High bounce: press <b>TOGA</b> and pull gently only at V<sub>APP</sub>.</li></ul>`,
    acts: [['hop:any', 'Surprise me'], ['hop:light', 'Light bounce'], ['hop:high', 'High bounce'], ['view:side', 'From the side'], ['view:pilot', 'Pilot’s view'], ['tab:fly', 'Result']],
    x: 'In both cases the first action is the same: hold the pitch. Only the thrust differs.',
    q: { q: 'What is the same after a light and a high bounce?', a: ['You hold the pitch', 'You set idle', 'You set TOGA', 'You push the nose down'], c: 0, why: 'A constant pitch protects tail and nose gear. Then idle to land, or TOGA to go around.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'tail-strike', open: setupLesson, act, isActive }); }
function loadSet(s) { Object.assign(S, STD); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; S.rate = 1; }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; loadSet(s); setScene(s.scene, s.view); S.play = true; syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Szene wechseln und die Ansicht behalten, wenn es sie dort gibt
function toScene(sc) { setScene(sc, VLIST[sc].includes(S.view) ? S.view : VLIST[sc][0]); }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'rate') { S.rate = S.rate === n ? 1 : n; if (running()) { const e = S.scene === 'to' ? RUN.e('lift') : EV('td2') || EV('td'); if (S.t >= RUN.T - 0.1 || (e && S.t > e.t + 3)) setTime(startT()); S.play = true; } syncUi(); return; }
  if (k === 'view') {
    if (!viewList().includes(v)) { const l = curLes >= 0 ? lessonItems[curLes].set : null, sc = l && VLIST[l.scene].includes(v) ? l.scene : Object.keys(VLIST).find(q => VLIST[q].includes(v)); if (l && l.scene === sc) loadSet(l); else if (sc === 'geo') S.pitch = 9.7; setScene(sc, v); }
    else { go(v); if (running()) { const e = S.scene === 'to' ? RUN.e('lift') : EV('td2') || EV('td'); if (S.t >= RUN.T - 0.1 || (e && S.t > e.t + 4)) setTime(startT()); } }
    if (S.scene !== 'fly' || !FLY.res) S.play = true; syncUi(); return;
  }
  if (k === 'pitch' || k === 'ext') { S[k] = n; if (S.scene !== 'geo') setScene('geo', 'gside'); else if (k === 'ext' && S.view === 'fleet') go('gside'); syncUi(); return; }
  if (k === 'mode' || k === 'hop' || k === 'new') { if (k === 'mode') S.mode = v; if (k === 'hop') { S.mode = 'bounce'; S.hop = v; } if (S.scene !== 'fly') toScene('fly'); else { flyReset(); placeAll(0); go(S.view, true); } syncUi(); return; }
  if (k === 'to') { S.to = v; } else if (k === 'ld') { S.ld = v; if (LDC[v].a) S.after = LDC[v].a[0]; } else if (k === 'after') { S.after = v; if (!LDC[S.ld].a || !LDC[S.ld].a.includes(v)) S.ld = v === 'gapull' ? 'roll' : 'light'; } else if (k === 'roll') { S.ld = 'roll'; S.after = v; } else if (k === 'pullhigh') { S.ld = 'high'; S.after = 'pull'; } else return;
  const sc = k === 'to' ? 'to' : 'land'; if (S.scene !== sc) toScene(sc); else { recompute(); setTime(startT()); placeAll(0); go(S.view, true); } S.play = true; syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'rate') return running() && S.rate === +v; if (k === 'pitch') return S.scene === 'geo' && S.pitch === +v; if (k === 'ext') return S.scene === 'geo' && S.ext === +v;
  if (k === 'mode') return S.scene === 'fly' && S.mode === v; if (k === 'hop') return S.scene === 'fly' && S.mode === 'bounce' && S.hop === v; if (k === 'to') return S.scene === 'to' && S.to === v; if (S.scene !== 'land') return false;
  if (k === 'ld') return S.ld === v; if (k === 'after') return !!LDC[S.ld].a && S.after === v; if (k === 'roll') return S.ld === 'roll' && S.after === v; if (k === 'pullhigh') return S.ld === 'high' && S.after === 'pull'; return false;
}
