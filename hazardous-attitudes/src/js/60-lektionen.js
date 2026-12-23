// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Menschen, Startpunkt (Marke + Sekunden) und Ansicht ein.
// Inhalt nach EASA-Lernzielen 040 Human Performance, Quellen im README.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const VIEWS = [['crew', 'Crew', 'Crew'], ['behind', 'Jump seat', 'Jump'], ['pilot', 'Co-pilot', 'Co-pilot'], ['body', 'Captain', 'Captain'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['above', 'Above', 'Above'], ['cols', 'Profile', 'Profile']];
const VW = (...k) => k.map(v => ['view:' + v, VIEWS.find(q => q[0] === v)[1]]);
const HA = (a, b) => [['how:haz|from:dec,-5', a || 'With the attitude'], ['how:anti|from:dec,-5', b || 'With the antidote']];
const LESSONS = [
  { g: 'Five hazardous attitudes' },
  { t: 'What is a hazardous attitude?', s: 'The thought before the mistake',
    set: { sc: 'anti', how: 'haz', from: ['dec', -5], view: 'crew' }, labels: ['Captain', 'Co-pilot'],
    b: `<p>Watch the captain. The aircraft is healthy, the weather is good. The danger begins with a <b>thought</b>.</p>
<ul><li>An <b>attitude</b> is a learned readiness to react to people and situations in a certain way.</li><li>Personality is stable. Attitudes can be <b>recognised and changed</b>.</li><li>Five attitudes are called hazardous: anti-authority, impulsivity, invulnerability, macho and resignation.</li><li>Everybody has them now and then. Not only bad pilots.</li></ul>`,
    acts: [...HA('Hazardous thought', 'Antidote'), ...VW('crew', 'behind')],
    x: 'Hazardous attitudes: anti-authority, impulsivity, invulnerability, macho, resignation. Attitudes are learned and can be changed, personality hardly.',
    q: { q: 'What is the difference between personality and attitude?', a: ['Attitudes can be changed more easily', 'Personality changes with every flight', 'Attitudes are inborn', 'There is none'], c: 0, why: 'That is why training on attitudes makes sense at all.' } },
  { t: 'Anti-authority', s: '“Don’t tell me what to do.”',
    set: { sc: 'anti', how: 'haz', from: ['dec', -5], view: 'behind', rate: 2 }, labels: ['Captain', 'Co-pilot'],
    b: `<p>1,000 ft above the runway: too high and too fast. The procedure says go around, the co-pilot says it too. The captain feels patronised and continues.</p>
<ul><li>Speed over the last mile: about <b>171 kt</b> instead of 144 kt.</li><li>Touchdown <b><span data-v="td"></span></b> behind the threshold. Result: <b><span data-v="out"></span></b>.</li><li>It can look harmless: “Rules are for others.”</li><li>Antidote: <b>“Follow the rules. They are usually right.”</b></li></ul>`,
    acts: [...HA(), ...VW('behind', 'side', 'chase')],
    x: 'Anti-authority: resents rules and advice. Antidote: “Follow the rules. They are usually right.”',
    q: { q: 'Which thought shows anti-authority?', a: ['“Nobody tells me when to go around.”', '“It will work out, it always has.”', '“What can I do about it?”', '“Quick, do anything!”'], c: 0, why: 'The rule itself is the problem for this pilot, not the risk.' } },
  { t: 'Impulsivity', s: '“Do something, quickly!”',
    set: { sc: 'imp', how: 'haz', from: ['dec', -4], view: 'crew' }, labels: ['Captain', 'Co-pilot'],
    b: `<p>Engine 2 fails just after take-off. The captain wants to do something at once and shuts down an engine after <b><span data-v="off"></span></b>. It is the <b>wrong one</b>.</p>
<ul><li>The aircraft would have climbed on one engine. Now it has none.</li><li>The first idea is not automatically the best one.</li><li>Result: <b><span data-v="out"></span></b>.</li><li>Antidote: <b>“Not so fast. Think first.”</b></li></ul>`,
    acts: [...HA(), ...VW('crew', 'behind', 'side')],
    x: 'Impulsivity: does the first thing that comes to mind. Antidote: “Not so fast. Think first.”',
    q: { q: 'An engine fails at 400 ft after take-off. What fits the antidote for impulsivity?', a: ['Fly first, then identify and confirm the engine together', 'Shut down an engine within two seconds', 'Return to the runway immediately', 'Wait until the other engine fails too'], c: 0, why: 'A healthy engine holds the aircraft in the air. There is time to check.' } },
  { t: 'Invulnerability', s: '“It won’t happen to me.”',
    set: { sc: 'inv', how: 'haz', from: ['in', -12], view: 'side', rate: 2 }, labels: ['Thunderstorm', 'A321neo'],
    b: `<p>A thunderstorm stands on the final approach. The captain knows that storms are dangerous, but for others. Under the cloud the headwind turns into a tailwind and cold air falls to the ground.</p>
<ul><li>Lowest height after the windshear: <b><span data-v="min"></span></b>.</li><li>Pilots who feel invulnerable take more risks.</li><li>Antidote: <b>“It could happen to me.”</b> The crew holds outside and waits.</li></ul>`,
    acts: [['how:haz|from:in,-12', 'With the attitude'], ['how:anti|from:dec,-4', 'With the antidote'], ...VW('side', 'behind', 'chase')],
    x: 'Invulnerability: believes that accidents happen to others. Antidote: “It could happen to me.”',
    q: { q: 'A pilot says: “I’ve never had ice on this route.” Which attitude may be behind it?', a: ['Invulnerability', 'Resignation', 'Impulsivity', 'Anti-authority'], c: 0, why: 'Luck in the past is taken as protection for the future.' } },
  { t: 'Macho', s: '“I can do it. Watch this!”',
    set: { sc: 'macho', how: 'haz', from: ['flare', -24], view: 'chase' }, labels: ['Crosswind'],
    b: `<p>The wind blows across the runway, with gusts above the limit of this operator. Others would divert. This captain wants to show that it can be done.</p>
<ul><li>Wind 38 kt with gusts of 48 kt, limit 38 kt with gusts.</li><li>Result: <b><span data-v="out"></span></b>.</li><li>Macho has nothing to do with gender. It is about proving something, to others or to oneself.</li><li>Antidote: <b>“Taking chances is foolish.”</b></li></ul>`,
    acts: [['how:haz|from:flare,-24', 'With the attitude'], ['how:anti|from:dec,-4', 'With the antidote'], ...VW('chase', 'above', 'crew')],
    x: 'Macho: takes risks to impress and to prove something. Antidote: “Taking chances is foolish.”',
    q: { q: 'Passengers praise a pilot for a landing that other crews refused. Which attitude is fed by that?', a: ['Macho', 'Resignation', 'Impulsivity', 'Anti-authority'], c: 0, why: 'Applause for a risk is the fuel of this attitude.' } },
  { t: 'Resignation', s: '“What’s the use?”',
    set: { sc: 'res', how: 'haz', from: ['dec', -6], view: 'crew', rate: 2 }, labels: ['Captain', 'Co-pilot'],
    b: `<p>Holding with little fuel. ATC announces another 30 minutes. The captain shrugs: they decide. Nobody says how much fuel is left.</p>
<ul><li>With the attitude: <b><span data-v="outH"></span></b>.</li><li>With the antidote: MAYDAY FUEL, first in the sequence, <b><span data-v="outA"></span></b>.</li><li>Resignation also means giving in to unreasonable requests just to be nice.</li><li>Antidote: <b>“I’m not helpless. I can make a difference.”</b></li></ul>`,
    acts: [['how:haz|from:dec,-6|rate:2', 'With the attitude'], ['how:haz|from:flame,-4|rate:2', 'Jump to the end'], ['how:anti|from:dec,-6|rate:4', 'With the antidote'], ...VW('crew', 'side', 'above')],
    x: 'Resignation: does not see that own action matters, leaves it to others or to luck. Antidote: “I’m not helpless. I can make a difference.”',
    q: { q: 'The planned landing would be with less than final reserve fuel. What must the crew do?', a: ['Declare MAYDAY FUEL', 'Wait for ATC to ask', 'Say nothing and hope', 'Fly another holding pattern'], c: 0, why: 'Nobody outside knows your fuel state unless you say it.' } },

  { g: 'Working with attitudes' },
  { t: 'The antidote in three steps', s: 'Recognise, name, answer',
    set: { sc: 'imp', how: 'anti', from: ['dec', -4], view: 'crew' }, labels: ['Captain', 'Co-pilot'],
    b: `<p>Same engine failure, same first impulse. This time the captain notices the thought.</p>
<ul><li><b>Recognise</b> the thought as hazardous.</li><li><b>Name</b> it: “That is impulsivity.”</li><li><b>Answer</b> with the antidote, aloud if you like. It buys a few seconds.</li><li>Only then act. Engine 2 is off after <b><span data-v="off"></span></b>, confirmed by both pilots.</li></ul>`,
    acts: [['sc:anti|how:anti|from:dec,-4', 'Anti-authority'], ['sc:imp|how:anti|from:dec,-4', 'Impulsivity'], ['sc:inv|how:anti|from:dec,-4', 'Invulnerability'], ['sc:macho|how:anti|from:dec,-4', 'Macho'], ['sc:res|how:anti|from:dec,-6', 'Resignation']],
    x: 'Recognise the hazardous thought, name it, state the antidote. The antidotes should be known by heart.',
    q: { q: 'In which order do you deal with a hazardous attitude?', a: ['Recognise, name, state the antidote', 'State the antidote, act, recognise', 'Act, name, report', 'Name, ignore, continue'], c: 0, why: 'Without recognising the thought there is nothing to answer.' } },
  { t: 'Getting away with it', s: 'Why luck is a bad teacher',
    set: { sc: 'inv', how: 'haz', from: ['ws', -5], view: 'behind' }, labels: ['Captain', 'Co-pilot'],
    b: `<p>The aircraft escapes from the windshear with <b><span data-v="min"></span></b> to spare. The captain says: “See? Nothing happened.”</p>
<ul><li>A good <b>outcome</b> does not make it a good <b>decision</b>.</li><li>Every lucky escape makes the attitude stronger. Next time the storm may stand a little closer.</li><li>After the flight ask: would I decide the same way again?</li><li>Routine without trouble also leads to <b>complacency</b>: feeling safe while attention fades.</li></ul>`,
    acts: [['how:haz|from:ws,-5', 'The escape'], ['how:anti|from:dec,-4', 'The good decision'], ...VW('behind', 'side')],
    x: 'Success after a risky decision reinforces the hazardous attitude. Judge the decision, not the outcome.',
    q: { q: 'Why is a lucky outcome dangerous after a bad decision?', a: ['It rewards the bad decision', 'It is reported to the authority', 'It makes pilots too careful', 'It lowers the minimum'], c: 0, why: 'The brain learns: that worked. The risk was the same.' } },
  { t: 'When the other pilot has it', s: 'Say it, say it clearly, act',
    set: { sc: 'macho', how: 'haz', from: ['dec', -4], view: 'pilot' }, labels: ['Captain'],
    b: `<p>You sit on the right. The captain wants to land above the limit. If you only think your part, your own attitude is <b>resignation</b>.</p>
<ul><li>State the fact: “Wind is above our limit.”</li><li>State the action: “Go around.”</li><li>No reaction and the flight is in danger: “I have control.”</li><li>Talk about the limit, not about the person. A captain who feels attacked becomes defiant.</li></ul>`,
    acts: [['how:haz|from:dec,-4', 'Captain continues'], ['how:anti|from:dec,-4', 'Captain listens'], ...VW('pilot', 'crew', 'above')],
    x: 'Speaking up against a hazardous attitude is part of the job of the pilot monitoring. Silence is resignation.',
    q: { q: 'Which sentence works best against a macho captain?', a: ['“Gusts 48, limit 38. Go around.”', '“You always overdo it.”', '“Maybe it is a bit windy?”', '“You are the captain.”'], c: 0, why: 'Fact plus action, short and without judging the person.' } },
  { t: 'Two real flights', s: 'Yogyakarta 2007, Taipei 2015',
    set: { sc: 'anti', how: 'haz', from: ['flare', -14], view: 'side' }, labels: ['A321neo', 'Decision'],
    b: `<p>Both flights here show the principle with an A321neo. They are not reconstructions, and the investigators did not judge the characters of the pilots.</p>
<ul><li><b>Yogyakarta, 7 March 2007:</b> a Boeing 737 landed at 221 kt with flaps 5. The co-pilot had advised a go-around. It overran the runway, 21 people died.</li><li><b>Taipei, 4 February 2015:</b> engine 2 of an ATR 72 stopped delivering power after take-off. Five seconds later the pilot flying announced to pull back lever 1. The healthy engine was shut down, 43 people died.</li></ul>`,
    acts: [['sc:anti|how:haz|from:flare,-14', 'Too fast, no go-around'], ['sc:imp|how:haz|from:dec,-3', 'Wrong engine'], ...VW('side', 'behind')],
    x: 'Typical chain: warning ignored or action too fast, other pilot not heard, margin gone.',
    q: { q: 'What do both accidents have in common?', a: ['The co-ordination between the pilots failed at the decisive moment', 'Bad weather at the airport', 'Both engines failed', 'Too little fuel'], c: 0, why: 'In both cases the second pair of eyes could have broken the chain.' } },

  { g: 'The startle reflex' },
  { t: 'A bang in slow motion', s: 'The body is faster than you',
    set: { mode: 'ms', amp: 'calm', from: ['go', 0], view: 'body' }, labels: ['Eyelids', 'Neck', 'Shoulders'],
    b: `<p>A loud bang, slowed down. The orange signal runs from the ear to the brainstem and straight on to the muscles, without asking the thinking brain.</p>
<ul><li>First the <b>eyelids</b> close, after 20 to 40 ms.</li><li>Then neck, shoulders, arms and legs follow, from top to bottom.</li><li>The body curls up to protect itself. Hands on the controls may move with it.</li><li>Now: <b><span data-v="ms"></span></b> after the bang.</li></ul>`,
    acts: [['ms:-60', 'Sound arrives'], ['ms:35', 'Eyelids'], ['ms:115', 'Shoulders'], ['ms:200', 'Arms'], ['ms:300', 'Legs'], ['ms:600', 'Thinking starts']],
    x: 'Startle: involuntary reflex to a sudden, intense stimulus. Eye blink first (20 to 40 ms), whole reflex up to about 1.5 s.',
    q: { q: 'Which part of the startle reflex comes first?', a: ['Eye blink', 'Bending the arms', 'Raising the shoulders', 'Bending the legs'], c: 0, why: 'The reaction starts at the eyes and runs down the body.' } },
  { t: 'Two roads in the brain', s: 'Reflex and thinking',
    set: { mode: 'ms', amp: 'calm', from: ['go', 5], view: 'body' }, labels: ['Thinking', 'Eyelids'],
    b: `<p>Follow the two colours. <b>Orange</b> is the short road through the brainstem. <b>Blue</b> is the long road through the cortex, where you understand what you heard.</p>
<ul><li>Conscious processing of something new takes more than <b>500 ms</b>.</li><li>By then eyes, shoulders and arms have already reacted.</li><li>So nobody can prevent the reflex by willpower, not even an experienced pilot.</li><li>What you can train is what happens <b>afterwards</b>.</li></ul>`,
    acts: [['ms:60', 'Short road'], ['ms:250', 'Both roads'], ['ms:560', 'Long road arrives'], ...VW('body', 'crew')],
    x: 'The startle reflex runs through the brainstem and cannot be suppressed at will. Conscious thought follows after about half a second.',
    q: { q: 'Why can a pilot not suppress the startle reflex?', a: ['It runs before conscious thought', 'It is caused by fatigue', 'It needs strong muscles', 'It is trained in the simulator'], c: 0, why: 'The signal reaches the muscles long before the cortex has understood it.' } },
  { t: 'Startle and surprise', s: 'Loud, or simply unexpected',
    set: { sc: 'crz', mode: 'jolt', how: 'anti', from: ['dec', -4], view: 'crew' }, labels: ['Captain', 'Co-pilot'],
    b: `<p>Bang, and the autopilot drops out. Two things happen at the same time:</p>
<ul><li><b>Startle:</b> the short, involuntary reaction of the body to a sudden, strong stimulus.</li><li><b>Surprise:</b> the feeling that reality does not match what you expected. It needs no noise. Something that does <b>not</b> happen can surprise you as well.</li><li>Surprise usually lasts longer than startle, because the picture in your head has to be rebuilt.</li></ul>`,
    acts: [['how:anti|from:dec,-4', 'Both together'], ...VW('crew', 'body', 'behind')],
    x: 'Startle: reflex to an intense stimulus. Surprise: mismatch between expectation and reality, also without any stimulus.',
    q: { q: 'The landing gear lever is moved, but no green light appears. What does the crew experience?', a: ['Surprise without startle', 'Startle without surprise', 'Neither', 'A startle reflex'], c: 0, why: 'There is no sudden stimulus. Something expected is missing.' } },
  { t: 'Tense crews jump higher', s: 'Fear-potentiated startle',
    set: { mode: 'ms', amp: 'tense', from: ['go', 1], view: 'body' }, labels: ['Shoulders', 'Arms'],
    b: `<p>Same bang, different pilot. Compare how far the head and shoulders move.</p>
<ul><li>Whoever already feels threatened reacts more strongly: <b>fear-potentiated startle</b>. Night, storm and a bad feeling are enough.</li><li>If the threat continues, reflex turns into a stress reaction.</li><li>Whoever expects the bang reacts less. The blink remains.</li><li>In the model the reaction now lasts <b><span data-v="last"></span></b>.</li></ul>`,
    acts: [['amp:ready|ms:180', 'Expected'], ['amp:calm|ms:180', 'Relaxed'], ['amp:tense|ms:180', 'Tense']],
    x: 'Fear-potentiated startle: the reflex is stronger and lasts longer if the person is already anxious.',
    q: { q: 'In which situation is the startle reaction likely to be strongest?', a: ['Night approach in a thunderstorm, bang without warning', 'Announced engine test on the ground', 'Third repetition of the same noise', 'Quiet cruise, chime heard daily'], c: 0, why: 'Threat and surprise together amplify the reflex.' } },
  { t: 'The next 30 seconds', s: 'Why clear thinking takes time',
    set: { mode: 'cool', from: ['bang', 0], view: 'behind' }, labels: ['Captain', 'Co-pilot'],
    b: `<p>The reflex is over after about a second. Clear thinking is not back yet. In the model it is now at <b><span data-v="cog"></span></b>.</p>
<ul><li>After a severe startle, thinking and fine movements can be impaired for <b>up to 30 seconds</b>.</li><li>In a study with 18 airline pilots, a bang came 40 ft above decision altitude. Seven flew the go-around very poorly, six were slightly delayed, five were normal.</li><li>So for half a minute: simple, practised actions only.</li></ul>`,
    acts: [['from:bang,0', 'The bang'], ['from:bang,3', '3 s later'], ['from:bang,20', '20 s later'], ...VW('behind', 'body')],
    x: 'Reflex up to about 1.5 s, impaired thinking and motor skills up to about 30 s after a severe startle.',
    q: { q: 'What is a good plan for the first seconds after a severe startle?', a: ['Simple, practised actions that keep the flight path', 'A complex fault analysis', 'A new route in the FMS', 'A long radio call'], c: 0, why: 'Little capacity is left. Pitch and thrust must work without much thought.' } },

  { g: 'Startled in flight' },
  { t: 'A bang after V1', s: 'The hands want to stop',
    set: { sc: 'v1', mode: 'jolt', how: 'haz', from: ['dec', -4], view: 'behind' }, labels: ['Captain', 'Co-pilot'],
    b: `<p>A tyre bursts just above V1. The startled captain brakes, although the decision has already been made.</p>
<ul><li>Rejected: <b><span data-v="outH"></span></b>.</li><li>Continued: <b><span data-v="outA"></span></b>.</li><li>At V1 the hand leaves the thrust levers. That way it cannot pull them back in fright.</li><li>The decision was made in the briefing, when the head was clear.</li></ul>`,
    acts: [['how:haz|from:dec,-4', 'Startled'], ['how:anti|from:dec,-4', 'Trained'], ...VW('behind', 'side', 'chase')],
    x: 'Above V1 continue. Taking the hand off the thrust levers at V1 protects against a startled rejection.',
    q: { q: 'Why does the pilot take the hand off the thrust levers at V1?', a: ['So that a startle does not lead to a rejected take-off', 'To rest the arm', 'To retract the gear', 'Because the autothrust needs it'], c: 0, why: 'A reflex or a hasty decision can no longer pull the levers back.' } },
  { t: 'The pull on the stick', s: 'Autopilot off at 35,000 ft',
    set: { sc: 'crz', mode: 'jolt', how: 'haz', from: ['dec', -3], view: 'side', rate: 2 }, labels: ['A321neo', 'Decision'],
    b: `<p>The startled captain pulls and keeps pulling. There was nothing wrong with the flight path before.</p>
<ul><li>Result: <b><span data-v="outH"></span></b>.</li><li>With a small, known correction: <b><span data-v="outA"></span></b>.</li><li><b>Air France 447, 2009:</b> after the autopilot disconnected, the pilot flying raised the nose to 11° within 10 seconds. The BEA explains the strong inputs by the startle effect and the emotional shock.</li></ul>`,
    acts: [['how:haz|from:dec,-3|rate:2', 'Startled'], ['how:anti|from:dec,-3|rate:2', 'Trained'], ...VW('side', 'behind', 'body')],
    x: 'After an autopilot disconnection: known pitch and thrust, wings level, small inputs.',
    q: { q: 'The autopilot disconnects in level cruise with a bang. What is the best first action?', a: ['Hold the pitch and thrust that worked before', 'Pull to gain height', 'Push to gain speed', 'Thrust levers to idle'], c: 0, why: 'The aircraft was in balance one second ago. Keep it there.' } },

  { g: 'Getting the head back' },
  { t: 'Fly first', s: 'No procedure before the flight path',
    set: { mode: 'cool', from: ['bang', 0], view: 'crew' }, labels: ['Captain', 'Co-pilot'],
    b: `<p>The autopilot is off, the aircraft starts to roll. Before anything else the captain takes the stick: pitch, thrust, wings level.</p>
<ul><li>Bank now: <b><span data-v="bank"></span></b>.</li><li>Calming techniques help, but not while the aircraft is leaving its flight path.</li><li>In a study with 24 airline pilots the trained group <b>decided better</b> (60 % against 34 %). But their first flying reaction was <b>worse</b> (60 % against 80 %), because some began the procedure too early.</li></ul>`,
    acts: [['from:bang,0', 'From the bang'], ['from:calm,0', 'Then breathe'], ...VW('crew', 'behind')],
    x: 'Aviate comes before every startle procedure.',
    q: { q: 'When do you begin a procedure such as COOL?', a: ['When the flight path is secured', 'Immediately after the bang', 'After landing', 'Only when ATC asks'], c: 0, why: 'Fly first. The calm comes second.' } },
  { t: 'COOL', s: 'Calm down, Observe, Outline, Lead',
    set: { mode: 'cool', from: ['calm', -1], view: 'crew' }, labels: ['Captain', 'Co-pilot'],
    b: `<p>Four letters bring the head back. Watch shoulders and breathing.</p>
<ul><li><b>C</b>alm down: deep breath, sit upright, relax shoulders and hands.</li><li><b>O</b>bserve: say what you see. Pitch, speed, bank, altitude, then the rest.</li><li><b>O</b>utline: what fits together, what does not? What is it probably?</li><li><b>L</b>ead: make a plan and carry it out.</li><li>Clear thinking in the model: <b><span data-v="cog"></span></b>.</li></ul>`,
    acts: [['from:calm,0', 'Calm down'], ['from:obs,0', 'Observe'], ['from:out,0', 'Outline'], ['from:lead,0', 'Lead']],
    x: 'COOL: Calm down, Observe, Outline, Lead. A similar scheme is ROC: Relax, Observe, Confirm.',
    q: { q: 'What happens in the first O of COOL?', a: ['Say the basic readings without explaining them yet', 'Find the cause', 'Order the checklist', 'Operate the engine levers'], c: 0, why: 'First see, then interpret. This prevents a hasty diagnosis.' } },
  { t: 'Startle meets attitude', s: 'Impulsivity has an easy game',
    set: { sc: 'imp', how: 'haz', from: ['dec', -3], view: 'body' }, labels: ['Captain'],
    b: `<p>Look closely: first the reflex, then the thought “do something, quickly!”. Fright gives the hazardous attitude a push.</p>
<ul><li>Impulsivity turns the fright into a hasty action.</li><li>Resignation turns it into freezing.</li><li>Invulnerability means that nobody was prepared.</li><li>A sentence helps against both: <b>“Not so fast. Fly first.”</b></li></ul>`,
    acts: [['how:haz|from:dec,-3', 'Hasty'], ['how:anti|from:dec,-3', 'Fly first'], ...VW('body', 'crew', 'side')],
    x: 'Under startle, impulsive actions and freezing are both typical. Irreversible actions need a confirmation by the other pilot.',
    q: { q: 'Which action should never follow directly after a startle?', a: ['Shutting down an engine without confirmation', 'Levelling the wings', 'Keeping the pitch', 'Taking a deep breath'], c: 0, why: 'It cannot be undone quickly, and the picture is not clear yet.' } },
  { t: 'Prepare for the unexpected', s: 'What helps before the bang',
    set: { mode: 'ms', amp: 'ready', from: ['go', 3], view: 'crew' }, labels: ['Captain', 'Co-pilot'],
    b: `<p>You cannot switch the reflex off. You can make the surprise smaller.</p>
<ul><li><b>Briefing:</b> “If an engine fails after V1, we continue. No action before 400 ft except the gear.”</li><li><b>What if?</b> In quiet cruise, play through one failure per hour.</li><li><b>Simulator:</b> exercises that are not announced and vary. Always the same failure at the same point trains no surprise.</li><li>Known pitch and thrust values for each phase of flight, by heart.</li></ul>`,
    acts: [['amp:ready|ms:180', 'Prepared'], ['amp:tense|ms:180', 'Tense, unprepared'], ...VW('crew', 'body')],
    x: 'Expectation reduces surprise: briefing, “what if” thinking, unpredictable and varied simulator training.',
    q: { q: 'Which simulator training prepares best for surprise?', a: ['Varied failures at unexpected moments', 'The same engine failure at V1 every time', 'Announced failures only', 'Reading the accident report'], c: 0, why: 'Only what comes unexpectedly trains dealing with the unexpected.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'hazardous-attitudes', open: setupLesson, act, isActive: lesActive, after: () => lesAfter() }); }
const pcT = v => Math.round(v * 100) + ' %';
function lesVal(k) {
  const a = S.ac, P = FL.P;
  switch (k) {
    case 'td': { const r = result(flyC('anti', 'haz')); return fmt(Math.round(r.td / 10) * 10) + ' m'; } case 'out': return result(isFl() ? FL : flyC('anti', 'haz')).tx; case 'outH': return result(flyC(S.sc, 'haz')).tx; case 'outA': return result(flyC(S.sc, 'anti')).tx;
    case 'off': return P.off === undefined ? 'no engine' : Math.round(P.off - P.dec) + ' s'; case 'min': return fmt(Math.round(result(flyC('inv', 'haz')).min / 10) * 10) + ' ft';
    case 'ms': { const m = msOf(S.t); return S.mode !== 'ms' ? '' : m < 0 ? 'not yet' : fmt(m < 1000 ? m : Math.round(m / 100) * 100) + ' ms'; } case 'last': return 'about ' + (LAST[S.amp] / 1000).toFixed(1) + ' s'; case 'cog': return pcT(S.mode === 'cool' ? coolCog(S.t) : 1); case 'bank': return Math.round(Math.abs(a.bank)) + '°';
  }
  return '';
}
function lesAfter() { if (!FL || !S.ac) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n]; H.start = {}; H.order = []; startAt(...(s.from || ['go', 0])); go(s.view || 'crew', true); syncUi(); }
// Startpunkt: Marke plus Sekunden (Marken in FL.P; bei den Handlungen bang, fly, calm …)
function startAt(ph, dt) {
  S.from = [ph, dt || 0]; callT = 0; S.hold = 0; let p = 0; if (isFl()) { flight(); p = ph === 'go' ? 0 : FL.P[ph] === undefined ? FL.P.dec : FL.P[ph]; } else if (S.mode === 'cool' && ph !== 'go') p = ph === 'bang' ? BANG - 0.8 : hSt(ph) || 0;
  S.t = clamp(p + (dt || 0), 0, Math.max(0, flEnd() - 1)); S.evT = S.t; acUpdate(); placeAc(-1);
}
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. ms springt auf eine Zeit nach dem Knall und hält an
function act(code) {
  let vw = null, fr = null, ms = null, ch = false; const kv = code.split('|').map(c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; });
  if (kv.some(([k]) => k === 'how' || k === 'sc') && !kv.some(([k]) => k === 'rate')) S.rate = 1;
  for (const [k, v] of kv) { if (k === 'view') vw = v; else if (k === 'ms') ms = +v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; } else { S[k] = k === 'rate' ? +v : v; if (k !== 'rate') ch = true; } }
  if (fr) startAt(...fr); else if (ms !== null) { S.from = ['go', 0]; S.t = tOfMs(ms); S.evT = S.t; acUpdate(); } else if (ch) startAt(...S.from); if (vw || fr) go(vw || S.view); S.play = ms === null; S.msAt = ms; syncUi();
}
function lesActive(code) { const L = code.split('|').filter(c => !c.startsWith('rate:')), P = L.filter(c => !c.startsWith('from:')), f = L.find(c => c.startsWith('from:')); if (f && f !== 'from:' + S.from.join(',')) return false; return P.every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); return k === 'view' ? S.view === v : k === 'ms' ? S.msAt === +v && !S.play : S[k] === v; }); }
