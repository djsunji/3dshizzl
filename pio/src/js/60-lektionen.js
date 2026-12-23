// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'What PIO is' },
  { t: 'The pilot swings it', s: 'One gust, one eager pilot', set: { cs: 'tight', view: 'side' },
    b: `<p>A gust lifts the nose a little. The pilot wants it back on the green line at once and corrects hard. Every correction overshoots, so the next one is bigger. This is a <b>pilot-induced oscillation</b>, PIO.</p>
<ul><li><b>Green</b>: the pitch the pilot wants. <b>Blue</b>: where the nose points.</li><li><b>Orange arrow</b>: the stick. It works harder and harder.</li><li>The gust is long gone. The swing lives on the pilot’s own inputs.</li></ul>`,
    acts: [['cs:tight', 'Very tight pilot'], ['cs:ok', 'Calm pilot'], ['view:chase', 'From behind'], ['view:pilot', 'Pilot’s view'], ['rate:0.5', 'Slow motion']],
    x: 'PIO: sustained or growing oscillations that result from the pilot’s own efforts to control the aircraft.',
    q: { q: 'What keeps a pilot-induced oscillation going?', a: ['The control inputs of the pilot', 'Continuous turbulence', 'Too much fuel in the wings', 'The autopilot'], c: 0, why: 'Take the inputs away and the swing dies out. The gust only started it.' } },
  { t: 'Half a cycle late', s: 'Why each push makes it worse', set: { cs: 'tight', view: 'seq' },
    b: `<p>One picture for each full movement of the stick. The label shows the stick and where the nose is.</p>
<ul><li>The pilot pushes when the nose is high and pulls when it is low. That looks correct.</li><li>But the nose answers about <b>half a cycle later</b>. When the push finally works, the nose is already falling, and the push drives it on down.</li><li>The clock in the card shows this delay. At <b>180°</b>, half a turn, each correction feeds the swing.</li></ul>`,
    acts: [['view:seq', 'Sequence'], ['view:side', 'From the side'], ['rate:0.25', 'Very slow'], ['tab:lab', 'Diagram']],
    x: 'In a PIO aircraft response and pilot input are about 180° out of phase.',
    q: { q: 'What is the typical phase relation in a PIO?', a: ['Aircraft and stick are about 180° out of phase', 'Aircraft and stick move exactly together', 'The aircraft is always ahead of the stick', 'There is no fixed relation'], c: 0, why: 'The response comes about half a cycle after the input, so the correction arrives at the wrong moment.' } },
  { t: 'Hands off, and it stops', s: 'Proof that the pilot is part of it', set: { cs: 'tight', view: 'side', react: 'free' },
    b: `<p>Same gust, same pilot. After a few swings the pilot <b>lets go of the stick</b>.</p>
<ul><li>The aircraft settles by itself within a few seconds. It was stable all the time.</li><li>Compare with the pilot who keeps fighting.</li><li>A swing that continues with the stick released is something else, for example a phugoid or a Dutch roll.</li></ul>`,
    acts: [['react:free', 'Releases the stick'], ['react:fight', 'Keeps fighting'], ['tab:lab', 'Diagram'], ['rate:0.5', 'Slow motion']],
    x: 'PIO needs a pilot in the loop. A stable aircraft damps the swing as soon as the inputs stop.',
    q: { q: 'The oscillation stops when the pilot releases the controls. What was it?', a: ['A pilot-induced oscillation', 'A phugoid', 'Flutter', 'A Dutch roll'], c: 0, why: 'Phugoid, Dutch roll and flutter do not need a pilot.' } },
  { t: 'Bobble or PIO?', s: 'Not every wobble is dangerous', set: { cs: 'bobble', view: 'side' },
    b: `<p>This pilot is tight, but not too tight. The nose <b>bobbles</b> two or three times and settles.</p>
<ul><li>Small bobbles are common after a trim change or while learning a new type.</li><li>Dangerous is a swing that <b>stays or grows</b>.</li><li>Take a bobble as a warning. A little more effort on the stick, and it becomes a PIO.</li></ul>`,
    acts: [['cs:bobble', 'Bobble'], ['cs:tight', 'PIO'], ['cs:ok', 'Calm pilot'], ['view:seq', 'Sequence']],
    x: 'A bobble dies out. A severe PIO keeps its size or diverges.',
    q: { q: 'What separates a harmless bobble from a severe PIO?', a: ['The bobble dies out by itself', 'The bobble only occurs in roll', 'The PIO is always slower', 'The PIO needs an engine failure'], c: 0, why: 'What matters is whether the swing gets smaller, stays or grows.' } },
  { g: 'What makes it likely' },
  { t: 'Pilot gain', s: 'How hard you try', set: { cs: 'tight', view: 'side', o: { K: 1 } },
    b: `<p><b>Gain</b> is how much stick you use for a given error. Raise it step by step.</p>
<ul><li>×1: calm. ×2.2: bobble. ×3: PIO.</li><li>In this model the limit is ×2.6. Above it each swing is larger than the last.</li><li>Gain rises with stress and with precision: short final, formation flying, refuelling in the air, a runway that comes closer.</li></ul>`,
    acts: [['K:1', 'Gain ×1'], ['K:2.2', 'Gain ×2.2'], ['K:3', 'Gain ×3'], ['K:3.6', 'Gain ×3.6'], ['tab:lab', 'Open the lab']],
    x: 'High pilot gain is the most common human factor behind PIO. Tight tasks near the ground raise it.',
    q: { q: 'What is meant by high pilot gain?', a: ['Large and quick inputs for a small error', 'Long flying experience', 'A heavy grip on the thrust levers', 'Slow and small inputs'], c: 0, why: 'Gain is output divided by input: stick movement per degree of error.' } },
  { t: 'Delay', s: 'Tenths of a second count', set: { cs: 'delay', view: 'side' },
    b: `<p>Now a pilot with little gain, ×1.4. But every input reaches the elevator <b>0.3 s late</b>: filters, computers, actuators.</p>
<ul><li>The pilot sees no answer, adds more, and then everything arrives at once.</li><li>The swing gets slow and large.</li><li>In this model <b>0.1 s</b> of extra delay takes away a third of the gain the pilot may use.</li></ul>`,
    acts: [['Td:0', 'No delay'], ['Td:0.1', '0.1 s'], ['Td:0.2', '0.2 s'], ['Td:0.3', '0.3 s'], ['view:tail', 'At the tail']],
    x: 'Time delay between input and response lowers the limit for PIO.',
    q: { q: 'Why does a time delay in the flight controls promote PIO?', a: ['The response comes later, so the phase lag grows', 'The control surfaces become smaller', 'The stick forces rise', 'The aircraft gets heavier'], c: 0, why: 'The extra lag brings the loop to 180° at a lower gain.' } },
  { t: 'Sensitive stick', s: 'Small hand, large effect', set: { cs: 'sens', view: 'side' },
    b: `<p>The pilot is as calm as before, ×1.4. Now the stick works <b>2.3 times as strongly</b>.</p>
<ul><li>For the loop it makes no difference who adds the gain. Pilot × aircraft counts: 1.4 × 2.3 = 3.2.</li><li>Light aircraft with little pitch damping, an aft centre of gravity and light stick forces have the same effect.</li></ul>`,
    acts: [['G:1', 'Normal stick'], ['G:1.6', '1.6 times'], ['G:2.3', '2.3 times'], ['cs:tight', 'Tight pilot instead']],
    x: 'An aft centre of gravity reduces stability and stick force per g. The pilot over-controls easily.',
    q: { q: 'Which loading makes over-controlling in pitch more likely?', a: ['Centre of gravity near the aft limit', 'Centre of gravity near the forward limit', 'Empty rear hold', 'More fuel in the outer wings'], c: 0, why: 'Near the aft limit the aircraft is less stable, and less stick force is needed.' } },
  { t: 'The trigger', s: 'Something starts the swing', set: { cs: 'tight', view: 'side', o: { gust: 0 } },
    b: `<p>The very tight pilot again, but no gust. Nothing happens. An aircraft can be prone to PIO for years without anyone noticing.</p>
<p>Then comes a <b>trigger</b>:</p>
<ul><li>a gust or wake turbulence</li><li>a change of flaps, gear, thrust or control law</li><li>a sudden correction by the pilot, for example a late flare</li></ul>`,
    acts: [['gust:0', 'No gust'], ['gust:3', 'Small gust'], ['gust:6', 'Larger gust'], ['tab:lab', 'Diagram']],
    x: 'Three things come together in severe PIO: aircraft, pilot and a trigger.',
    q: { q: 'Which of these can trigger a PIO?', a: ['A gust in the flare', 'A constant headwind', 'Steady cruise in smooth air', 'A long final with the autopilot on'], c: 0, why: 'The trigger is a sudden disturbance or change that makes the pilot react.' } },
  { t: 'The stability map', s: 'Gain and delay together', set: { cs: 'delay', view: 'chase' },
    b: `<p>The lab shows a map. Tap a point and the aircraft flies with that <b>gain</b> and <b>delay</b>.</p>
<ul><li><b>Green</b>: a disturbance dies out.</li><li><b>Amber</b>: it bobbles first.</li><li><b>Red</b>: every disturbance grows.</li></ul>
<p>The more delay, the lower the red line. A new, quick aircraft forgives a lot. A slow one does not.</p>`,
    acts: [['tab:lab', 'Open the map'], ['cs:ok', 'Green'], ['cs:bobble', 'Amber'], ['cs:delay', 'Red by delay'], ['cs:tight', 'Red by gain']],
    x: 'Gain and delay add up. Lower gain is the part the pilot can change at once.',
    q: { q: 'What can the pilot reduce immediately when an aircraft starts to swing?', a: ['Their own gain', 'The delay of the computers', 'The rate limit of the actuators', 'The moment of inertia'], c: 0, why: 'Delay and rate limits are built in. The pilot controls only the own inputs.' } },
  { g: 'Three categories' },
  { t: 'Category I', s: 'Everything still works in proportion', set: { cs: 'tight', view: 'tail' },
    b: `<p>We look at the elevator. Orange shows the <b>commanded</b> position, the real elevator follows it closely.</p>
<ul><li>Category I is <b>linear</b>: twice the stick gives twice the response.</li><li>Causes are high gain, delay and a sensitive stick.</li><li>It usually builds up over several swings. The way out is simple: relax.</li></ul>`,
    acts: [['cs:tight', 'High gain'], ['cs:delay', 'Delay'], ['cs:sens', 'Sensitive stick'], ['view:tail', 'At the tail'], ['view:side', 'From the side']],
    x: 'Category I: essentially linear pilot and aircraft behaviour, for example too much gain or too much delay.',
    q: { q: 'Which cause belongs to a Category I PIO?', a: ['Too much gain with a linear response', 'Rate-limited actuators', 'A sudden change of control law', 'Structural flutter'], c: 0, why: 'Rate limiting is Category II, sudden changes are Category III.' } },
  { t: 'Category II: rate limit', s: 'The elevator cannot keep up', set: { cs: 'big', view: 'tail' },
    b: `<p>An actuator moves only so fast. The stick jumps from stop to stop, and the real elevator falls behind the orange command.</p>
<ul><li>Watch it: the stick already says <i>push</i>, but the elevator still moves in the <i>pull</i> direction.</li><li>So <b>rate limiting</b> adds delay just when the pilot needs a quick answer.</li><li>This is the most common pattern in severe PIO.</li></ul>`,
    acts: [['view:tail', 'At the tail'], ['R:0.5', 'Slow actuator'], ['R:4', 'Fast actuator'], ['view:side', 'From the side'], ['rate:0.5', 'Slow motion']],
    x: 'Category II: rate or position limiting of the control surfaces adds phase lag.',
    q: { q: 'What does rate limiting of a control surface mean?', a: ['The surface cannot move faster than a certain speed', 'The surface is limited to small angles', 'The pilot may use the controls only for a certain time', 'The airspeed is limited'], c: 0, why: 'The actuator is at its maximum speed, so the surface lags behind the command.' } },
  { t: 'The cliff', s: 'Fine until suddenly not', set: { cs: 'small', view: 'side' },
    b: `<p>Same aircraft, same pilot, same slow elevator. Only the gust differs.</p>
<ul><li><b>Small gust</b>: small inputs, the elevator keeps up, all is calm.</li><li><b>Gust twice as strong</b>: the elevator reaches its rate limit and the aircraft goes over the edge.</li><li>Nothing warned the pilot. Engineers call this a <b>flying qualities cliff</b>. Gentle test flights do not find it.</li></ul>`,
    acts: [['cs:small', 'Small gust'], ['cs:big', 'Larger gust'], ['view:tail', 'At the tail'], ['tab:lab', 'Diagram']],
    x: 'With rate limiting good handling can turn into PIO without warning when inputs become larger.',
    q: { q: 'Why is a Category II PIO so treacherous?', a: ['It appears suddenly once inputs become large', 'It only occurs with small inputs', 'It cannot be stopped', 'It occurs only at night'], c: 0, why: 'Below the rate limit the aircraft feels normal. Beyond it the phase lag jumps.' } },
  { t: 'Category III: sudden change', s: 'A different aircraft from one moment to the next', set: { cs: 'mode', view: 'side' },
    b: `<p>After 6 s the gear goes up and the control system switches to another law. The stick is now much more sensitive.</p>
<ul><li>The pilot still flies the old aircraft. The hand has learned the old response.</li><li>The same small corrections are suddenly far too big.</li><li>Changes like this: control law, flaps or gear, thrust vectoring, autopilot off with a large trim change.</li></ul>`,
    acts: [['cs:mode', 'With the change'], ['cs:ok', 'Without'], ['react:soft', 'Pilot eases off'], ['view:tail', 'At the tail']],
    x: 'Category III: nonlinear, with a sudden change in the aircraft or in the pilot’s behaviour.',
    q: { q: 'The control law changes in the go-around and a PIO starts. Which category?', a: ['Category III', 'Category I', 'Category II', 'None, this is a Dutch roll'], c: 0, why: 'A transition to other dynamics is the mark of Category III.' } },
  { g: 'Where it happens' },
  { t: 'In the flare', s: 'Gain rises near the ground', set: { cs: 'landpio', view: 'side' },
    b: `<p>The closer the runway, the harder this pilot tries. The gain rises on the last 150 ft, and the flare ends in a PIO.</p>
<ul><li>Where the wheels meet the runway is now a matter of luck. Here it is a <b>hard landing</b>, almost on the nose gear.</li><li>If the nose gear touches first, the aircraft can start to <b>porpoise</b>: bounce, push, nose gear, bounce. The pilot’s late corrections make it worse.</li></ul>`,
    acts: [['cs:landpio', 'PIO in the flare'], ['cs:land', 'Normal flare'], ['view:chase', 'From behind'], ['view:pilot', 'Pilot’s view'], ['rate:0.5', 'Slow motion']],
    x: 'Porpoising after a bounced landing: do not chase it with the stick. Go around.',
    q: { q: 'Why do many PIO occur in the landing flare?', a: ['The pilot works with high gain on a precise task', 'The engines are at idle', 'Air density is highest', 'The landing gear adds stability'], c: 0, why: 'A tight task with a runway close below raises the gain.' } },
  { t: 'Roll: Toronto 2002', s: 'An A321 with ice on the flaps', set: { cs: 'toronto', view: 'chase' },
    b: `<p>7 December 2002: an A321 with full flaps and ice on them. From about 140 ft it began to roll left and right. The sidestick went from stop to stop, about every two seconds.</p>
<ul><li>The crew landed firmly, without damage.</li><li>Later that day a second A321 had the same. Its crew <b>went around</b> at about 50 ft and landed with less flap.</li><li>Afterwards the operator used a smaller flap setting in icing, and Airbus changed the software of the roll computers.</li></ul>`,
    acts: [['cs:toronto', 'Rebuilt'], ['react:ga', 'Go around'], ['cs:roll', 'Normal approach'], ['view:seq', 'Sequence'], ['view:pilot', 'Pilot’s view']],
    x: 'PIO also occurs in roll. A wing tip or engine can hit the runway.',
    q: { q: 'What is the safest reaction to a roll oscillation at 50 ft on approach?', a: ['Go around', 'Full stick against each roll', 'Retard the thrust levers to idle at once', 'Extend the speed brakes'], c: 0, why: 'Height gives time to relax the inputs. The second crew did exactly this.' } },
  { t: 'YF-22, 1992', s: 'Ground contact after a go-around', set: { cs: 'yf22', view: 'side' },
    b: `<p>25 April 1992, Edwards. The prototype of the F-22 flies along the runway at about 40 ft. The gear goes up, thrust vectoring is active, and the stick now works differently.</p>
<ul><li>Four to five swings, tail at its <b>rate limit</b>, then the aircraft hits the runway.</li><li>It slides for about 8,000 ft and burns in part. The pilot gets away without serious injuries.</li><li>Category II and III in one accident.</li></ul>
<p>We show it with an F-22A. The prototype looked slightly different, and the slide here is shorter.</p>`,
    acts: [['cs:yf22', 'Rebuilt'], ['view:tail', 'At the tail'], ['view:chase', 'From behind'], ['view:seq', 'Sequence'], ['rate:0.5', 'Slow motion']],
    x: 'Fly-by-wire does not prevent PIO by itself. Delays, rate limits and law changes can even cause it.',
    q: { q: 'What helped to cause the YF-22 accident?', a: ['A change in the control response and rate limiting', 'An engine failure', 'Wake turbulence behind an airliner', 'A stall at high altitude'], c: 0, why: 'The response to the stick changed in the go-around, and the tail surfaces reached their rate limit.' } },
  { t: 'Shuttle, Gripen, 777', s: 'It happens to test pilots too', set: { cs: 'delay', view: 'chase', o: { Td: 0.25, K: 1.7 } },
    b: `<ul><li><b>Space Shuttle, 26 October 1977</b>: landing test of the <i>Enterprise</i>. Long delays and rate-limited surfaces led to a PIO in pitch, then in roll, just above the runway. A filter for the stick followed.</li><li><b>JAS 39 Gripen, 1989 and 1993</b>: two crashes. In 1993, over Stockholm, rate limiting stretched the delay from 0.1 s to about 0.8 s. The pilot ejected.</li><li><b>Boeing 777, 1994</b>: on a test flight a swing at about 0.4 Hz while lowering the nose after touchdown. The control laws were retuned before service.</li></ul>
<p>The aircraft in the picture shows a slow, large swing of this kind.</p>`,
    acts: [['cs:delay', 'Large delay'], ['cs:big', 'Rate limiting'], ['cs:landpio', 'Near the ground'], ['view:side', 'From the side']],
    x: 'Severe PIO is rare but hits new designs, test flights and fly-by-wire aircraft in particular.',
    q: { q: 'What did engineers add to the Space Shuttle against PIO?', a: ['A filter that reduces large, quick stick inputs', 'A second pilot’s stick', 'Larger wheels', 'A longer nose'], c: 0, why: 'The PIO suppression filter lowered the gain when the inputs became quick and large.' } },
  { g: 'Getting out' },
  { t: 'Release or freeze', s: 'Leave the loop', set: { cs: 'big', view: 'side', react: 'free' },
    b: `<p>With height below you, the surest way out is to <b>leave the loop</b>.</p>
<ul><li><b>Release</b> the stick, or hold it still in the neutral position.</li><li>Give the aircraft two or three seconds.</li><li>Then return to the target with <b>small, slow</b> inputs.</li></ul>
<p>It feels wrong to do nothing while the nose moves. That is why it has to be trained.</p>`,
    acts: [['react:free', 'Releases the stick'], ['react:fight', 'Keeps fighting'], ['view:tail', 'At the tail'], ['tab:fly', 'Try it yourself']],
    x: 'First action in a PIO away from the ground: release the controls or freeze them near neutral.',
    q: { q: 'You notice a growing pitch oscillation at 5,000 ft. What do you do first?', a: ['Release the stick or hold it still', 'Counter each swing more firmly', 'Extend the landing gear', 'Reduce thrust to idle'], c: 0, why: 'Without inputs the loop is open, and a stable aircraft damps itself.' } },
  { t: 'Reduce the gain', s: 'Close enough is good enough', set: { cs: 'tight', view: 'side', react: 'soft' },
    b: `<p>Sometimes you cannot let go completely. Then <b>halve the inputs</b>, at least.</p>
<ul><li>Accept a small error for a few seconds.</li><li>Look at the far end of the runway or the horizon instead of one point.</li><li>Relax hand and arm.</li></ul>
<p>It works, but it is harder than letting go. Under stress the hand does not want to do less.</p>`,
    acts: [['react:soft', 'Small inputs'], ['react:free', 'Releases the stick'], ['react:fight', 'Keeps fighting'], ['tab:lab', 'Diagram']],
    x: 'Lower gain: smaller and slower inputs, less precise target, wider view outside.',
    q: { q: 'What lowers your gain as a pilot?', a: ['Accepting a small error for a moment', 'Gripping the stick more firmly', 'Staring at the touchdown point', 'Correcting every deviation at once'], c: 0, why: 'Gain falls when you no longer correct each small error in full.' } },
  { t: 'Near the ground', s: 'Go around', set: { cs: 'landpio', view: 'side', react: 'ga' },
    b: `<p>Release the stick in the flare and the aircraft comes down as it likes. So near the ground there is one safe way:</p>
<ul><li><b>Go around.</b> Thrust up, stop the swinging inputs, then raise the nose gently.</li><li>Every metre of height gives time.</li><li>Compare the buttons and the touchdown values in the lab.</li></ul>`,
    acts: [['react:ga', 'Goes around'], ['react:free', 'Only releases'], ['react:fight', 'Keeps fighting'], ['tab:lab', 'Touchdown values'], ['view:chase', 'From behind']],
    x: 'PIO in the flare or after a bounce: go around. Do not try to save the landing.',
    q: { q: 'A PIO starts at 30 ft in the flare. What is usually the only safe option?', a: ['Go around', 'Release the stick and wait', 'Push to get down quickly', 'Continue with larger inputs'], c: 0, why: 'There is no height to wait for the swing to die out.' } },
  { t: 'The pilot monitoring', s: 'Often sees it first', set: { cs: 'toronto', view: 'pilot', react: 'ga' },
    b: `<p>The pilot flying often does not notice being the cause. It feels like turbulence or a fault. From the other seat it is easier to see.</p>
<ul><li>Signs: the stick moves regularly from side to side, and the aircraft moves <b>against</b> it.</li><li>Say it clearly: <b>“You are over-controlling, relax”</b>, or call “Go around”.</li><li>Take over if nothing changes. Never put a second hand on the controls without a clear handover.</li></ul>`,
    acts: [['react:ga', 'Go around'], ['react:fight', 'Nobody says anything'], ['view:chase', 'From behind'], ['view:seq', 'Sequence']],
    x: 'The pilot flying may not recognise the PIO. The pilot monitoring calls it out and intervenes if needed.',
    q: { q: 'Why does the pilot flying often fail to recognise a PIO?', a: ['It feels like an outside disturbance', 'The instruments switch off', 'PIO has no visible motion', 'The stick shaker is too loud'], c: 0, why: 'The pilot sees only errors to be corrected, not that the own corrections cause them.' } },
  { t: 'Prevention', s: 'Before and in the design', set: { cs: 'land', view: 'side' },
    b: `<p>What you can do <b>in the cockpit</b>:</p>
<ul><li>Fly a stabilised approach and trim well. Then there is little to correct.</li><li>Keep the centre of gravity within limits.</li><li>Expect a different feel after changes of flaps, gear or control law.</li></ul>
<p>What engineers do <b>in the design</b>:</p>
<ul><li>Short delays, fast actuators, smooth transitions between control laws.</li><li>Filters that reduce rapid stick movements.</li><li>Flight tests with demanding tasks, because only high gain reveals the cliff.</li></ul>`,
    acts: [['cs:land', 'Normal flare'], ['cs:landpio', 'PIO in the flare'], ['view:pilot', 'Pilot’s view'], ['tab:lab', 'Diagram']],
    x: 'Certification requires that the aircraft is free of adverse pilot coupling in normal operation.',
    q: { q: 'Which habit helps most to avoid PIO on landing?', a: ['A stabilised, trimmed approach', 'Quick full stick inputs', 'A late, rapid flare', 'Extra speed of 30 kt'], c: 0, why: 'With few deviations there is no reason for high gain.' } },
  { g: 'Your turn' },
  { t: 'Fly it yourself', s: 'Your hand in the loop', set: { scene: 'fly', view: 'pilot', fly: 'pitch', ap: 'ok' },
    b: `<p>Drag the stick. Bring the blue <b>W</b> to the green line. Pulling raises the nose.</p>
<ul><li>First with the good aircraft, then with the slow computer. Your hand is the same, the result is not.</li><li>When it swings: <b>let go</b>, count to two, begin again with small inputs.</li></ul>`,
    acts: [['ap:ok', 'Good aircraft'], ['ap:delay', 'Slow computer'], ['ap:sens', 'Sensitive stick'], ['ap:rate', 'Weak hydraulics'], ['fly:roll', 'Wings level'], ['fly:land', 'Land it']],
    x: 'Correct once, wait for the response, then correct again. Do not chase the needle.',
    q: { q: 'Which technique fits an aircraft that answers slowly?', a: ['A small input, wait, then the next one', 'Large inputs until something happens', 'Fast alternating inputs', 'Full deflection and hold'], c: 0, why: 'If you wait for the response, you stay out of the 180° trap.' } },
  { t: 'Which category is it?', s: 'Read the trace', set: { cs: 'big', view: 'tail', pr: 1 },
    b: `<p>In <b>Practice</b> you get a random case. The status is hidden. The card with the values tells you enough.</p>
<ul><li>Does the swing <b>grow or stay</b>? If not, it is no PIO.</li><li>Does the blue bar trail far behind the orange mark? <b>Category II</b>.</li><li>Did something change, and then it began? <b>Category III</b>.</li><li>Otherwise it is <b>Category I</b>.</li></ul>`,
    acts: [['tab:practice', 'Open practice'], ['new:1', 'New case'], ['rate:0.5', 'Slow motion'], ['view:side', 'From the side']],
    x: 'I linear, II rate or position limiting, III sudden change.',
    q: { q: 'Stick and elevator command run far ahead of the real elevator. Which category is likely?', a: ['Category II', 'Category I', 'Category III', 'No PIO at all'], c: 0, why: 'The surface moves at its maximum rate and falls behind the command.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'pio', open: setupLesson, act, isActive }); }
function loadSet(s) { Object.assign(S, STD, { o: Object.assign({}, s.o || {}), rate: 1, pr: false }); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; loadSet(s); if (s.pr) { setScene('run', s.view); prNew(); } else setScene(s.scene || 'run', s.view); S.play = true; syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const VKEEP = v => viewList().includes(v) ? v : viewList()[0];
// Knöpfe in den Lektionen und im Menü
function replay() { recompute(); const v = VKEEP(S.view); S.t = startT(); placeAll(0); buildViews(); go(v, true); S.play = true; syncUi(); }
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v, over = () => S.t >= RUN.T - 0.1 || (RUN.td[0] && S.t > RUN.td[0].t + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'rate') { S.rate = S.rate === n ? 1 : n; if (running() && over()) setTime(startT()); S.play = true; syncUi(); return; }
  if (k === 'view') { if (!viewList().includes(v)) setScene('run', v); else { if (running() && v === 'seq') setTime(startT()); else if (running() && over()) setTime(startT()); go(v); } if (S.scene !== 'fly' || !FLY.res) S.play = true; syncUi(); return; }
  if (k === 'new') { if (v === '1' && S.scene !== 'fly') { prNew(); return; } setScene('fly', S.view); S.play = true; syncUi(); return; }
  if (k === 'fly' || k === 'ap') { S[k] = v; if (S.scene !== 'fly') setScene('fly', 'pilot'); else { flyReset(); placeAll(0); go(S.view, true); } syncUi(); return; }
  S.pr = false; if (k === 'cs') { S.cs = v; S.o = {}; S.react = 'fight'; } else if (k === 'react') S.react = v; else if (/^(K|Td|G|R|gust)$/.test(k)) { S.o = Object.assign({}, S.o, { [k]: n }); } else return;
  if (S.scene !== 'run') { S.scene = 'run'; setScene('run', viewList().includes(S.view) ? S.view : 'side'); S.play = true; syncUi(); } else replay();
}
const near = (a, b) => Math.abs(a - b) < 1e-6;
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'rate') return S.rate === +v; if (k === 'fly' || k === 'ap') return S.scene === 'fly' && S[k] === v; if (S.scene !== 'run' || S.pr) return false;
  if (k === 'cs') return S.cs === v && !Object.keys(S.o).length; if (k === 'react') return S.react === v; if (/^(K|Td|G|R|gust)$/.test(k)) { const c = baseCfg(), d = { K: 1, Td: 0, G: 1, R: LW.FAST, gust: 5 }; return near(c[k] === undefined ? d[k] : c[k], +v); } return false;
}
