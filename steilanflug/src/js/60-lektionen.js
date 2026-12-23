// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'London City' },
  { t: 'A runway between two docks', s: 'Short, narrow, water on both sides', set: { scene: 'calc', view: 'field', paths: 'none', zone: true },
    b: `<p>London City (EGLC) lies about 5 km east of Canary Wharf, on the strip of land between two old harbour docks. Its only runway is <b>1,508 m long and 30 m wide</b>.</p>
<ul><li>For landing you get even less: the threshold is displaced, <b>1,319 m</b> are left (LDA).</li><li>Four very bright white lights, two on each side of the centreline, stand <b>360 m</b> behind the threshold. They mark the end of the touchdown zone (green).</li><li>EMAS at both ends: a bed of light blocks that crumbles under the wheels and stops an aircraft that overruns.</li></ul>`,
    acts: [['view:field', 'Airport'], ['view:map', 'Map'], ['view:tdz', 'Double lights'], ['view:city', 'Canary Wharf']],
    x: 'LDA = landing distance available. A displaced threshold shortens the LDA, not the pavement.',
    q: { q: 'Why is the landing distance at London City shorter than the runway?', a: ['The threshold is displaced', 'The last part is a taxiway', 'The EMAS counts as runway', 'The runway is wet most of the year'], c: 0, why: 'You may only land behind the displaced threshold. 1,319 m remain of 1,508 m.' } },
  { t: 'Why so steep?', s: 'Towers under the final approach', set: { scene: 'calc', view: 'city', paths: 'two', tower: true, cg: 5.5 },
    b: `<p>The approach to runway 09 leads over Canary Wharf. Compare two paths that both cross the threshold at 50 ft: <b>3°</b> (orange) and <b>5.5°</b> (pink).</p>
<ul><li>At One Canada Square a 3° path would pass only about <b>20 m</b> above the roof level.</li><li>At 5.5° there are more than <b>200 m</b>.</li><li>A steep path also keeps the noise higher above the houses.</li></ul>`,
    acts: [['paths:two', 'Both paths'], ['ang:3', 'Only 3°'], ['ang:5.5', 'Only 5.5°'], ['view:end', 'Along the path'], ['view:calc', 'From the side']],
    x: 'Steep approaches are used for obstacle clearance and noise. The steeper path is higher at the same distance.',
    q: { q: 'Two aircraft fly 2 NM before the same threshold, one on a 3° path, one on 5.5°. Which statement is correct?', a: ['The aircraft on 5.5° is almost twice as high', 'Both are at the same height', 'The aircraft on 3° is higher', 'The aircraft on 5.5° is four times as high'], c: 0, why: 'The height grows with the tangent of the angle: tan 5.5° is 1.84 times tan 3°.' } },
  { t: 'What counts as steep', s: '4.5° or more', set: { scene: 'calc', view: 'calc', cg: 4.5 },
    b: `<p>The air operations rules draw the line at <b>4.5°</b>. From this angle on it is a <b>steep approach operation</b> and needs approval (CAT.POL.A.245).</p>
<ul><li>The usual glide path is 3°. Up to 3.5° is routine.</li><li>For a steep approach the screen height at the threshold may be lower than 60 ft, but <b>not lower than 35 ft</b>.</li><li>London City uses 5.5°. In the first years, with a shorter runway, it was even 7.5°.</li></ul>`,
    acts: [['ang:3', '3°'], ['ang:4', '4°'], ['ang:4.5', '4.5°'], ['ang:5.5', '5.5°'], ['ang:7.5', '7.5°']],
    x: 'Steep approach: glide slope angle of 4.5° or more, screen height below 60 ft but at least 35 ft, prior approval by the authority.',
    q: { q: 'From which glide path angle is an approach a steep approach operation under CAT.POL.A.245?', a: ['4.5°', '3.5°', '5.5°', '3.0°'], c: 0, why: 'The rule applies to glide slope angles of 4.5° or more.' } },
  { t: 'Which aircraft may land', s: 'Certified for steep approaches', set: { scene: 'calc', view: 'apron' },
    b: `<p>The aircraft here is an <b>Embraer E195-E2</b>, the largest type allowed at London City. A normal type certificate is not enough: the flight manual needs a <b>steep approach supplement</b>.</p>
<ul><li>Approved, among others: E190, E190-E2, E195-E2, A220-100, ATR 42 and 72, Dash 8-400.</li><li>Not approved: A320neo, A220-300, Boeing 737.</li><li>The manufacturer must show in tests (CS-25, Appendix Q) that the aircraft can also fly a path <b>2° steeper</b> than the normal one, and with 5 kt less speed.</li></ul>`,
    acts: [['view:apron', 'Apron'], ['view:field', 'Airport'], ['tab:info', 'All the numbers']],
    x: 'Two things are needed: the aircraft certified for steep approaches (AFM), and the operator approved.',
    q: { q: 'Where do you find the largest approved glide path angle of your aircraft type?', a: ['In the aeroplane flight manual', 'In the NOTAM of the aerodrome', 'In the loadsheet', 'In the technical log'], c: 0, why: 'The AFM states the maximum approved angle, other limits, procedures and landing distance data for steep approaches.' } },
  { t: 'Operator and crew', s: 'Approval, visual aid, training', set: { scene: 'app', view: 'pilot', from: 'start', h0: 500 },
    b: `<p>Before the first flight the operator has to prove a lot to its authority:</p>
<ul><li>For each aerodrome a glide path reference with at least a <b>visual indicator</b> such as a PAPI.</li><li>Weather minima, the obstacles and the missed approach are looked at one by one.</li><li>Crews are qualified and know the aerodrome. London City is a special aerodrome: pilots train the approach first, usually in a simulator.</li></ul>
<p>Without the approval nobody flies this path, not even in good weather.</p>`,
    acts: [['view:pilot', 'Pilot’s view'], ['view:chase', 'Behind'], ['view:side', 'From the side']],
    x: 'Approval for steep approaches is given to the operator, for each aerodrome and aircraft type.',
    q: { q: 'What must a runway have at least for steep approach operations?', a: ['A visual glide path indicating system', 'An ILS category III', 'A length of 1,800 m', 'Centreline lights'], c: 0, why: 'A glide path reference with at least a visual indicator is required. An ILS can come in addition.' } },
  { g: 'On the glide path' },
  { t: 'Sink rate', s: 'Almost twice as fast down', set: { scene: 'calc', view: 'calc', cg: 5.5, cgs: 125 },
    b: `<p>The sink rate depends on two things: the <b>angle</b> and the <b>ground speed</b>.</p>
<ul><li>Rule of thumb for 3°: ground speed × 5. With 125 kt that is about 630 ft/min.</li><li>For 5.5°: ground speed × 9 plus a little. With 125 kt about <b>1,200 ft/min</b>.</li><li>From 500 ft above the runway only 25 seconds remain.</li></ul>`,
    acts: [['ang:3', '3°'], ['ang:5.5', '5.5°'], ['gs:110', '110 kt'], ['gs:125', '125 kt'], ['gs:140', '140 kt'], ['tab:calc', 'Set it yourself']],
    x: 'Sink rate (ft/min) ≈ ground speed (kt) × gradient (%). 3° ≈ 5 %, 5.5° ≈ 9.6 %.',
    q: { q: 'Ground speed 120 kt, glide path 5.5° (gradient about 9.6 %). Which sink rate do you need?', a: ['About 1,150 ft/min', 'About 600 ft/min', 'About 850 ft/min', 'About 1,700 ft/min'], c: 0, why: '120 × 9.6 = 1,152 ft/min.' } },
  { t: 'Drag from the spoilers', s: 'Steep approach mode', set: { scene: 'app', view: 'wing', from: 'gs', h0: 1500, level: 900 },
    b: `<p>On the steep path the weight itself pulls the aircraft forward, almost twice as strongly as at 3°. Full flaps and gear alone do not brake enough. When the descent starts, look at the wing: the <b>spoiler panels come out part way</b>.</p>
<ul><li>The E-Jet has a steep approach mode for this. It needs full flaps and the gear down.</li><li>Pulling the control column retracts the panels a little and gives lift at once.</li><li>With more drag the engines run at a higher power. That helps in a go-around.</li></ul>`,
    acts: [['ev:gs', 'Descent starts'], ['steep:1', 'With steep mode'], ['steep:0', 'Without'], ['view:wing', 'Wing'], ['view:chase', 'Behind']],
    x: 'More drag on the approach means more thrust, and engines that accelerate faster.',
    q: { q: 'Why do some aircraft extend spoilers partly on a steep approach?', a: ['To add drag so that speed and thrust stay in a good range', 'To reduce the stall speed', 'To warm up the brakes', 'To raise the nose'], c: 0, why: 'On 5.5° the component of the weight along the path is large. Extra drag keeps the speed and lets the engines run faster.' } },
  { t: 'Tailwind', s: 'Steeper than it looks', set: { scene: 'app', view: 'side', from: 'start', head: -5, h0: 700 },
    b: `<p>5 kt from behind. The ground speed rises, so the same path needs a <b>higher sink rate</b> and <b>less thrust</b>.</p>
<ul><li>The certification assumes <b>5 kt of tailwind</b> on a steep approach, unless more has been tested. On a normal approach 10 kt are usual.</li><li>Try 10 kt without spoilers: the engines are at idle and the speed still creeps up. Nothing is left to brake with.</li></ul>`,
    acts: [['wind:5_1', '5 kt headwind'], ['wind:-5_1', '5 kt tailwind'], ['wind:-10_1', '10 kt tailwind'], ['wind:-10_0', '10 kt, no spoilers'], ['view:side', 'From the side'], ['view:pilot', 'Pilot’s view']],
    x: 'Tailwind raises the ground speed: higher sink rate, less thrust, longer landing distance.',
    q: { q: 'On a 5.5° glide path the wind changes from 10 kt headwind to 5 kt tailwind. The airspeed stays the same. What happens to the sink rate?', a: ['It has to increase', 'It has to decrease', 'It stays the same', 'It becomes zero'], c: 0, why: 'The ground speed grows by 15 kt. To stay on the path you must sink faster, here by about 145 ft/min.' } },
  { t: 'Nose attitude', s: 'The runway looks different', set: { scene: 'app', view: 'pilot', from: 'start', h0: 500 },
    b: `<p>At 3° this aircraft approaches with the nose about 2° up. On 5.5° the nose is <b>lower</b>, although the angle of attack is nearly the same. You look down on the runway more steeply.</p>
<ul><li>Pitch = path angle + angle of attack. When the path gets 2.5° steeper, the pitch falls by about as much.</li><li>The spoilers take away lift, so the angle of attack grows a little. That lifts the nose again: about 1° up in the model, 1° down without spoilers.</li><li>In the flare the nose has further to go than usual.</li></ul>`,
    acts: [['path:5.5', '5.5°'], ['path:3', '3°'], ['steep:0', '5.5°, no spoilers'], ['view:pilot', 'Pilot’s view'], ['view:side', 'From the side']],
    x: 'Pitch angle = flight path angle + angle of attack. A descending path counts as negative.',
    q: { q: 'Flight path −5.5°, angle of attack 6°. What is the pitch attitude?', a: ['0.5° nose up', '0.5° nose down', '11.5° nose up', '5.5° nose down'], c: 0, why: '−5.5° + 6° = +0.5°.' } },
  { t: 'PAPI at 5.5°', s: 'Two white, two red', set: { scene: 'calc', view: 'eye', eye: 5.5, paths: 'none' },
    b: `<p>You look at the runway from the glide path. The PAPI stands beside the aiming point and is set to <b>5.5°</b>.</p>
<ul><li>Two white, two red: on the path. More white: too high. More red: too low.</li><li>Fly a normal 3° path here and you see <b>four red</b> lights. At a 3° PAPI your 5.5° path would show four white.</li><li>So the colours only say something about the angle this PAPI is set to. It stands in the AIP and on the chart.</li></ul>`,
    acts: [['eye:3', '3°'], ['eye:5', '5.0°'], ['eye:5.5', '5.5°'], ['eye:6', '6.0°'], ['eye:6.5', '6.5°'], ['view:map', 'Map']],
    x: 'PAPI: two white and two red lights = on the set approach slope. The slope is not always 3°.',
    q: { q: 'You approach London City on a 3° path. What does the PAPI show?', a: ['Four red lights', 'Two white, two red', 'Four white lights', 'Three white, one red'], c: 0, why: 'You are far below the 5.5° path: all four lights are red.' } },
  { t: 'Sink rate warning', s: 'Why the steep mode calms it', set: { scene: 'app', view: 'side', from: 'start', h0: 700 },
    b: `<p>The terrain warning system (GPWS mode 1) compares the sink rate with the height. Its limits are made for 3° paths. Close to the ground more than 1,000 ft/min is suspicious, but on this path it is <b>normal</b>.</p>
<ul><li>Therefore the steep approach mode makes the warning less sensitive.</li><li>If a crew forgets to select it, «Sink rate» may sound on a good approach.</li><li>A real warning is still a warning: react at once.</li></ul>`,
    acts: [['path:5.5', '5.5°'], ['path:3', '3°'], ['view:pilot', 'Pilot’s view'], ['view:side', 'From the side']],
    x: 'GPWS mode 1: excessive descent rate. The callouts are «Sink rate» and then «Pull up».',
    q: { q: 'Which GPWS mode reacts to a high sink rate close to the ground?', a: ['Mode 1', 'Mode 2', 'Mode 4', 'Mode 5'], c: 0, why: 'Mode 1 watches the barometric descent rate. Mode 2 is the closure rate with the terrain.' } },
  { t: 'Stable on a steep path', s: 'The usual limits do not fit', set: { scene: 'app', view: 'chase', from: 'start', h0: 1000 },
    b: `<p>The usual limit of 1,000 ft/min would make every approach here unstable. For special approaches it is replaced by a value from the <b>briefing</b>.</p>
<ul><li>All the rest stays: landing configuration, speed, path, centreline, thrust.</li><li>Everything must fit early. On a steep path you cannot descend <b>and</b> slow down.</li><li>If you are too high, do not dive for the path. Go around.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:pilot', 'Pilot’s view'], ['view:side', 'From the side'], ['ev:dh', '200 ft'], ['rate:2', 'Twice as fast']],
    x: 'An approach that needs a sink rate above 1,000 ft/min requires a special briefing.',
    q: { q: 'You are fast and above the 5.5° glide path at 600 ft. What is the right decision?', a: ['Go around', 'Idle thrust and a steeper descent', 'Land further down the runway', 'Pull up the gear to gain drag'], c: 0, why: 'On a steep path there is no reserve of drag. Speed and height cannot both be corrected in time.' } },
  { g: 'Flare and landing' },
  { t: 'Aiming point', s: 'Steeper means closer', set: { scene: 'calc', view: 'tdz', paths: 'all', zone: true },
    b: `<p>All three paths cross the threshold at <b>50 ft</b>. Where they would meet the runway without a flare depends on the angle:</p>
<ul><li>3°: about 290 m behind the threshold.</li><li>4.49°: about 195 m. 5.5°: about <b>160 m</b>.</li><li>So a steep approach gives you a shorter air distance. On 1,319 m that is worth a lot.</li></ul>`,
    acts: [['paths:all', 'All three'], ['ang:3', '3°'], ['ang:5.5', '5.5°'], ['view:tdz', 'Touchdown zone'], ['view:field', 'Airport']],
    x: 'Distance from the threshold to the aiming point = threshold crossing height ÷ tan of the path angle.',
    q: { q: 'Threshold crossing height 50 ft, glide path 5.5°. How far behind the threshold is the aiming point?', a: ['About 160 m', 'About 290 m', 'About 360 m', 'About 50 m'], c: 0, why: '15.2 m ÷ tan 5.5° (0.096) = 158 m.' } },
  { t: 'The flare', s: 'Earlier and with more pitch', set: { scene: 'app', view: 'gear', from: 'flare' },
    b: `<p>At 50 ft the aircraft still sinks at about 1,200 ft/min. The pilot starts the flare <b>right over the threshold</b>, earlier than on a 3° approach.</p>
<ul><li>The nose rises by about 5°. The spoilers retract at the same time and give lift.</li><li>Then idle thrust, and a <b>firm touchdown</b> in the right place. Do not hold the aircraft off.</li><li>Certification asks for a touchdown at 6 ft/s (360 ft/min) or less.</li></ul>`,
    acts: [['ev:flare', 'Flare'], ['ev:td', 'Touchdown'], ['rate:0.5', 'Slow motion'], ['view:gear', 'At the wheels'], ['view:wing', 'Wing'], ['view:pilot', 'Pilot’s view']],
    x: 'The steeper the path, the earlier the flare must begin and the larger the change of pitch.',
    q: { q: 'Compared with a 3° approach, the flare from a 5.5° approach', a: ['starts earlier and needs a larger change of pitch', 'starts later because the aircraft is slower', 'is not needed', 'needs more thrust'], c: 0, why: 'The sink rate is almost twice as high. More of it has to be stopped, so you need more height and more pitch.' } },
  { t: 'Flare too late', s: 'No time left', set: { scene: 'app', view: 'gear', from: 'flare', flare: 'late' },
    b: `<p>The pilot reacts at 20 ft, as if from a 3° path at a normal airport. At 20 ft per second <b>one second</b> is left.</p>
<ul><li>The wheels hit at about 1,000 ft/min. The landing gear is designed for 600 ft/min.</li><li>From 3° the same delay would have been much milder.</li></ul>`,
    acts: [['flare:late', 'Too late'], ['flare:ok', 'Normal'], ['view:tail', 'At the tail'], ['view:pilot', 'Pilot’s view'], ['rate:0.5', 'Slow motion']],
    x: 'Sink rate in ft/s = ft/min ÷ 60. 1,200 ft/min are 20 ft every second.',
    q: { q: 'You descend at 1,200 ft/min. How long does it take from 50 ft to the runway without a flare?', a: ['2.5 seconds', '5 seconds', '10 seconds', '1 second'], c: 0, why: '1,200 ft/min = 20 ft/s, and 50 ÷ 20 = 2.5 s.' } },
  { t: 'Past the double lights', s: 'Down by 360 m or go around', set: { scene: 'app', view: 'tdz', from: 'flare', flare: 'early' },
    b: `<p>The flare began at 95 ft and was too strong. The aircraft floats, and the <b>four white lights</b> at 360 m pass below the wheels.</p>
<ul><li>The rule at London City: wheels not on the ground before the double lights means <b>go around</b>.</li><li>Look at the second button: the crew sets TOGA in time.</li><li>The third button shows a landing in the right place.</li></ul>`,
    acts: [['flare:early', 'Floats and lands'], ['ga:tdz', 'Goes around'], ['flare:ok', 'Normal'], ['view:tdz', 'Double lights'], ['view:side', 'From the side'], ['rate:0.5', 'Slow motion']],
    x: 'A long flare costs runway. Decide before the flight where you go around at the latest.',
    q: { q: 'You float over the double white lights at London City. What do you do?', a: ['Go around', 'Push the nose down', 'Use maximum reverse in the air', 'Continue, the EMAS will stop you'], c: 0, why: 'The lights mark the end of the touchdown zone. Behind them the remaining distance is no longer assured.' } },
  { t: 'Watch the tail', s: 'Do not hold it off', set: { scene: 'app', view: 'tail', from: 'td' },
    b: `<p>The large pitch change brings the tail close to the runway. The line shows how much room is left.</p>
<ul><li>In this model the tail touches at about <b>9°</b> with the wheels on the ground. A normal landing uses 4 to 5°.</li><li>If you hold off for a soft landing, the speed falls and the pitch climbs.</li><li>After a touchdown lower the nose without delay.</li></ul>`,
    acts: [['flare:ok', 'Normal'], ['flare:early', 'Held off'], ['view:tail', 'At the tail'], ['view:gear', 'At the wheels'], ['rate:0.5', 'Slow motion']],
    x: 'Tail strike in the landing: too slow, held off too long, or a bounce answered with back pressure.',
    q: { q: 'What raises the risk of a tail strike in the flare?', a: ['Holding off for a smooth touchdown', 'Lowering the nose after touchdown', 'A headwind of 5 kt', 'Landing on the aiming point'], c: 0, why: 'While you hold off, the speed drops and more and more pitch is needed for the same lift.' } },
  { t: 'Stopping on 1,319 m', s: 'The 60 % rule', set: { scene: 'app', view: 'over', from: 'td', zone: true },
    b: `<p>Before the flight the calculated landing distance must fit into a part of the LDA:</p>
<ul><li>Turbojet: <b>60 %</b> of 1,319 m = 791 m. Turboprop: 70 % = 923 m.</li><li>Wet runway: 15 % more distance needed, so only 688 m for the jet.</li><li>That margin is the reason why the landing weight is often limited here.</li></ul>`,
    acts: [['surf:dry', 'Dry'], ['surf:wet', 'Wet'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['ev:td', 'Touchdown'], ['tab:calc', 'Numbers']],
    x: 'Dispatch: turbojet LDA × 0.6, turboprop LDA × 0.7. Wet: required distance × 1.15.',
    q: { q: 'LDA 1,319 m, dry runway, turbojet. Up to which landing distance may you dispatch?', a: ['791 m', '923 m', '1,319 m', '688 m'], c: 0, why: '1,319 m × 0.6 = 791 m.' } },
  { g: 'Go-around' },
  { t: 'Height loss', s: 'It keeps sinking first', set: { scene: 'app', view: 'side', from: 'ga', ga: 'dh' },
    b: `<p>The crew goes around at 200 ft. The engines need time to accelerate, and the sink rate has to be stopped first. So the aircraft <b>loses more height</b> than from a 3° path.</p>
<ul><li>In the model it is about twice as much. The flight manual states the value for the type.</li><li>TOGA retracts the spoilers at once.</li><li>Without steep mode the engines start from a lower speed and need longer.</li></ul>`,
    acts: [['path:5.5', '5.5°'], ['path:3', '3°'], ['steep:1', 'With steep mode'], ['steep:0', 'Without'], ['rate:0.5', 'Slow motion'], ['view:chase', 'Behind']],
    x: 'For steep approaches the AFM gives the height loss in a go-around. It counts for the decision height.',
    q: { q: 'Why does a go-around from a steep approach lose more height?', a: ['The sink rate that must be stopped is higher', 'The aircraft is heavier', 'The flaps have to be extended first', 'The PAPI is switched off'], c: 0, why: 'About 1,200 instead of 630 ft/min have to be stopped before the aircraft climbs.' } },
  { t: 'With one engine', s: 'At least 2.1 %', set: { scene: 'app', view: 'chase', from: 'ga', ga: 'eng' },
    b: `<p>At 200 ft one engine fails, and the crew goes around with the other one.</p>
<ul><li>A twin must still climb with at least <b>2.1 %</b> in the approach configuration.</li><li>Three engines 2.4 %, four engines 2.7 %.</li><li>A steep approach is only started with everything working. If something fails high up, the crew diverts to a longer runway.</li></ul>`,
    acts: [['ga:eng', 'One engine'], ['ga:dh', 'Both engines'], ['view:chase', 'Behind'], ['view:side', 'From the side'], ['rate:2', 'Twice as fast']],
    x: 'Approach climb, one engine out: 2.1 % (twin), 2.4 % (three engines), 2.7 % (four engines).',
    q: { q: 'Which gross climb gradient must a twin reach in the approach climb with one engine out?', a: ['2.1 %', '3.2 %', '2.4 %', '1.2 %'], c: 0, why: '2.1 % applies to twins. 3.2 % is the landing climb with all engines.' } },
  { g: 'Outlook' },
  { t: 'The 4.49° plan', s: 'Just below the limit', set: { scene: 'calc', view: 'city', paths: 'all', tower: true, cg: 4.49 },
    b: `<p>London City wants larger aircraft such as the A320neo. They are not certified for steep approaches. The airport therefore proposes a satellite approach (RNP AR) with <b>4.49°</b>, just below the steep limit.</p>
<ul><li>The height above the towers would shrink: at One Canada Square about 135 m instead of 217 m.</li><li>The ILS and the PAPI would stay at 5.5°.</li><li>In summer 2026 the airport sent its proposal to the CAA. No decision was known in December 2026.</li></ul>`,
    acts: [['paths:all', 'All three'], ['ang:4.49', 'Only 4.49°'], ['ang:5.5', 'Only 5.5°'], ['view:calc', 'From the side'], ['view:end', 'Along the path']],
    x: 'RNP AR = authorisation required: aircraft, operator and crew need a specific approval for the approach.',
    q: { q: 'Why 4.49° and not 4.5°?', a: ['From 4.5° on the steep approach rules apply', 'The PAPI cannot show 4.5°', 'Satellites only allow smaller angles', '4.5° is not possible for turboprops'], c: 0, why: 'Below 4.5° it is no steep approach operation, so the aircraft does not need the steep approach certification.' } },
  { t: 'Land it yourself', s: 'Pull at 50 ft, Idle at 30 ft', set: { scene: 'fly', view: 'pilot', lvl: 1 },
    b: `<p>You start at 300 ft on the path, steep mode on. Hold the path, then pull at <b>50 ft</b>, press <b>Idle</b> at 30 ft and be down before the double lights.</p>
<ul><li>On the keyboard: arrow down pulls, I for Idle, space for pause or a new try.</li><li>Not down at 360 m? Press TOGA.</li><li>The model keeps the centreline and the speed for you.</li></ul>`,
    acts: [['lvl:1', 'From 300 ft'], ['lvl:2', 'From 1,000 ft'], ['lvl:3', 'With turbulence'], ['new:1', 'Again'], ['view:chase', 'Behind'], ['view:side', 'From the side'], ['view:pilot', 'Pilot’s view']],
    x: 'Look at the far end of the runway in the flare. Firm and in the right place beats soft and long.',
    q: { q: 'What is the priority on a very short runway?', a: ['Touchdown at the right point and speed', 'The softest possible touchdown', 'A long flare to lose speed', 'Early use of the parking brake'], c: 0, why: 'Every second of floating costs about 60 m. The brakes only work on the ground.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'steilanflug', open: setupLesson, act, isActive }); }
function loadSet(s) { Object.assign(S, STD); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; if (S.scene === 'app' && !(S.g >= 4.5)) S.steep = false; S.rate = 1; }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; loadSet(s); setScene(s.scene, s.view); S.play = true; syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const SCV = { calc: /^(calc|city|end|map|field|tdz|eye|apron)$/, app: /^(chase|pilot|side|wing|gear|tail|tdz|over)$/, fly: /^(chase|pilot|side)$/ };
const APPK = /^(path|steep|wind|flare|ga|surf|turb|rwy)$/;
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'rate') { S.rate = n; if (S.scene === 'app' && (S.t >= RUN.T - 0.1 || (n < 1 && S.t > (EV('td') || EV('ga') || { t: 0 }).t + 6))) setTime(startT()); S.play = true; syncUi(); return; }
  if (k === 'view') {
    if (!SCV[S.scene].test(v)) { const l = curLes >= 0 ? lessonItems[curLes].set : null, sc = l && SCV[l.scene].test(v) ? l.scene : Object.keys(SCV).find(q => SCV[q].test(v)), r = S.rwy; if (l && l.scene === sc) loadSet(l); S.rwy = r; setScene(sc, v); S.play = true; syncUi(); return; }
    go(v); if (S.scene === 'app') { const e = EV('td'); if (S.t >= RUN.T - 0.1 || (e && /^(tail|gear|tdz)$/.test(v) && S.t > e.t + 5)) setTime(startT()); if (/^(tail|gear|tdz)$/.test(v) && e && S.t < e.t - 12) setTime(e.t - 7); S.play = true; } syncUi(); return; }
  if (k === 'ev') { if (S.scene !== 'app') act('view:side'); const e = EV(v); if (e) { setTime(Math.max(0, e.t - 2)); S.play = true; } syncUi(); return; }
  if (k === 'ang' || k === 'gs' || k === 'eye') { if (k === 'ang') { S.cg = n; if (S.paths !== 'none' || S.view !== 'field') S.paths = 'own'; } else if (k === 'gs') S.cgs = n; else S.eye = n; if (S.scene !== 'calc') setScene('calc', k === 'eye' ? 'eye' : 'calc'); else if (k === 'eye') go('eye'); else if (/^(map|field|apron|eye)$/.test(S.view)) go('calc'); syncUi(); return; }
  if (k === 'paths') { S.paths = v; if (S.scene !== 'calc') setScene('calc', 'city'); else if (/^(map|apron|eye|field)$/.test(S.view)) go('city'); syncUi(); return; }
  if (k === 'lvl' || k === 'new') { if (k === 'lvl') S.lvl = n; if (S.scene !== 'fly') setScene('fly', 'pilot'); else flyReset(); syncUi(); return; }
  if (k === 'rwy' && S.scene === 'calc') { S.rwy = v; go(S.view, true); syncUi(); return; }
  if (S.scene === 'fly' && /^(rwy|surf)$/.test(k)) { S[k] = v; flyReset(); go(S.view, true); syncUi(); return; }
  if (APPK.test(k)) {
    if (S.scene !== 'app') { const l = curLes >= 0 && lessonItems[curLes].set, r = S.rwy; loadSet(l && l.scene === 'app' ? l : { from: 'start' }); S.rwy = r; }
    if (k === 'path') { S.g = n; S.steep = n >= 4.5; } else if (k === 'steep') { S.steep = v === '1'; if (S.g < 4.5) S.g = 5.5; } else if (k === 'wind') { const [a, b] = v.split('_'); S.head = +a; if (b !== undefined) S.steep = b === '1'; } else if (k === 'turb') S.turb = n;
    else if (k === 'ga') { S.ga = v; S.flare = v === 'tdz' ? 'early' : 'ok'; S.from = v === 'tdz' ? 'flare' : v ? 'ga' : 'start'; } else { S[k] = v; if (k === 'flare') { S.ga = ''; if (!/^(td|flare)$/.test(S.from)) S.from = 'flare'; } }
    if (S.scene !== 'app') setScene('app', 'chase'); else { recompute(); setTime(startT()); if (k === 'rwy') go(S.view, true); else if (/^(tail|gear)$/.test(S.view) || S.view === 'tdz') go(S.view, true); } S.play = true; syncUi(); }
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), a = S.scene === 'app', c = S.scene === 'calc';
  if (k === 'view') return S.view === v; if (k === 'rwy') return S.rwy === v; if (k === 'rate') return a && S.rate === +v; if (k === 'eye') return S.view === 'eye' && S.eye === +v; if (k === 'gs') return c && S.cgs === +v; if (k === 'ang') return c && S.paths === 'own' && S.cg === +v; if (k === 'paths') return c && S.paths === v;
  if (k === 'lvl') return S.scene === 'fly' && S.lvl === +v; if (k === 'surf') return (a || S.scene === 'fly') && S.surf === v; if (!a) return false; if (k === 'path') return S.g === +v; if (k === 'steep') return S.steep === (v === '1'); if (k === 'turb') return S.turb === +v;
  if (k === 'wind') { const [h, s] = v.split('_'); return S.head === +h && (s === undefined || S.steep === (s === '1')); } if (k === 'flare') return !S.ga && S.flare === v; return S[k] === v;
}
