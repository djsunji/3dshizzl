// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 040.03.03 (Decision making) und 040.03.06 (Arousal, stress, coping). Fehlerarten, TEM und Teamarbeit
// stehen in crm-tem/, Aufmerksamkeit und Reaktion in informationsverarbeitung/, Müdigkeit in muedigkeit/. Watch verrät bei den
// Versuchen nie, worauf es ankommt.
const ch = (k, h) => `<canvas class="scr chart" data-ch="${k}" width="640" height="${h || 330}"></canvas>`, lr = k => `<li class="lr" data-r="${k}"></li>`;
const LESSONS = [
  { g: 'What stress does' },
  { t: 'Stress is a comparison', s: 'What is asked of you, what you think you can do', labels: ['Your limit'],
    set: { mode: 'load', on: 'storm' },
    b: `<p>The glass holds everything that is asked of you right now. The ring shows what you feel able to do. Add blocks and watch the ring: green, amber, red.</p>
<ul><li>Stress starts in the <b>comparison</b>: demand against your own estimate of your ability. The same storm is routine for one pilot and too much for another.</li><li>Try <b>experience</b>: the flying blocks shrink. The storm is the same.</li><li>Some stress is good and keeps you awake (<b>eustress</b>). Beyond the ring it harms you (<b>distress</b>). An almost empty glass is not good either: boredom.</li></ul>`,
    acts: [['pre:quiet', 'Quiet flight'], ['pre:busy', 'Busy day'], ['pre:bad', 'Bad day'], ['exp:1', 'With experience'], ['exp:0', 'Without']],
    x: 'Stress is the result of perceived demand against perceived ability. Stressors: environmental or physical (heat, noise, vibration), physiological (fatigue, hunger, illness), psychological (worry, conflict) and operational or organisational.',
    q: { q: 'Two pilots fly the same approach. One is stressed, the other is not. Why?', a: ['They judge demand and own ability differently', 'Stress depends only on the weather', 'Only one of them has adrenaline', 'Stress is always inherited'], c: 0, why: 'Not the situation alone counts, but how you see it and how able you feel.' } },
  { t: 'The first minute', s: 'Fight or flight', labels: ['Adrenal gland', 'Heart', 'Pupils', 'Stomach'],
    set: { mode: 'acute', view: 'body', t: 0.5 },
    b: `<p>At minute 2 something frightens the pilot. Watch the <b>yellow nerves</b>: the sympathetic system fires, and the adrenal glands on top of the kidneys release <b>adrenaline</b>.</p>
<ul><li>Heart rate, blood pressure and breathing go up. The pupils open. Sugar and fat get into the blood as fuel.</li><li>Digestion pauses, the skin gets pale, the hands sweat.</li><li>All this helps to <b>fight or run</b>. It does not help to read a checklist.</li></ul>`,
    acts: [['t:0.5', 'Before'], ['t:3', 'Alarm'], ['t:9', 'After the threat'], ['view:head', 'Pupils'], ['view:adr', 'Adrenal glands']],
    x: 'The autonomic nervous system has two parts: the sympathetic one mobilises (fight or flight, adrenaline), the parasympathetic one calms down and lets the body recover.',
    q: { q: 'Which system raises heart rate and opens the pupils in an alarm?', a: ['The sympathetic nervous system', 'The parasympathetic nervous system', 'The vestibular system', 'The central visual system'], c: 0, why: 'The sympathetic system mobilises energy. The parasympathetic one brings the body back to rest.' } },
  { t: 'The slow wave', s: 'Cortisol comes late and stays long', labels: ['Pituitary gland', 'Adrenal gland'],
    set: { mode: 'acute', view: 'body', t: 18 },
    b: `<p>Behind the fast yellow wave comes a second one. The brain sends a messenger (<b>blue</b>) to the adrenal glands, and they answer with <b>cortisol</b> (violet). Run through the 90 minutes.</p>
${ch('acute')}
<ul><li>Adrenaline: seconds to come, minutes to go. Cortisol: peaks after about <b>half an hour</b>, stays for more than an hour.</li><li>So you are <b>not back to normal</b> when your pulse is. Debrief, eat, and do not drive home in a rush.</li></ul>`,
    acts: [['t:3', '1 min after'], ['t:12', '10 min'], ['t:29', '27 min'], ['t:80', '78 min'], ['view:head', 'Pituitary gland']],
    x: 'Two ways: nerves to the adrenal medulla (adrenaline, seconds) and hypothalamus, pituitary gland, adrenal cortex (cortisol, minutes to hours). Cortisol keeps blood sugar up; over weeks it weakens the immune system.',
    q: { q: 'Which hormone keeps the body on alert long after the scare?', a: ['Cortisol', 'Adrenaline', 'Insulin', 'Melatonin'], c: 0, why: 'Adrenaline is gone after minutes. Cortisol peaks after about half an hour and fades slowly.' } },
  { t: 'Weeks of stress', s: 'Alarm, resistance, exhaustion',
    set: { mode: 'gas', view: 'all', t: 0.3 },
    b: `<p>Now the clock runs in <b>weeks</b>. The column shows how much the body can resist. The ring marks its normal level. The stress never stops.</p>
${ch('gas')}
<ul><li><b>Alarm</b>: a short dip, then everything is mobilised.</li><li><b>Resistance</b>: you cope, above normal. You feel fine and think it can go on like this.</li><li><b>Exhaustion</b>: reserves are used up. Sleep, mood, stomach, heart and immune system suffer.</li><li>Now take a <b>real rest</b> in week 6 and compare.</li></ul>`,
    acts: [['t:0.4', 'Alarm'], ['t:4', 'Resistance'], ['t:11.5', 'Exhaustion'], ['rest:1', 'Rest in week 6'], ['rest:0', 'No rest']],
    x: 'General adaptation syndrome (Selye): alarm, resistance, exhaustion. Acute stress is short and reversible. Chronic stress harms health, and the person often notices it last.',
    q: { q: 'In which phase does a person feel able to cope although the stress goes on?', a: ['Resistance', 'Alarm', 'Exhaustion', 'Recovery'], c: 0, why: 'In the resistance phase the body holds a raised level, but it uses up its reserves.' } },
  { t: 'Stress adds up', s: 'Home comes along to work', labels: ['Your limit', 'Argument at home', 'Short night'],
    set: { mode: 'load', on: 'storm,slot,sleep,home,noise' },
    b: `<p>No block here is large. Together they push the last one through the ring. The body does not sort them: <b>private and professional stress go into the same glass</b>.</p>
<ul><li>Take blocks away with the first four buttons. Which one do you usually not tell your colleague about?</li><li>Big changes in life load you for months. <b>Good ones count too</b>, such as a wedding. Add some with the last four.</li>${lr('life')}</ul>`,
    acts: [['tog:home', 'Argument at home'], ['tog:sleep', 'Short night'], ['tog:slot', 'Slot'], ['tog:noise', 'Heat and noise'], ...[0, 2, 5, 6].map(i => ['life:' + i, R.LIFE[i][0]])],
    x: 'Stress is cumulative. Life event scale (Holmes and Rahe): divorce 73, injury or illness 53, marriage 50, loss of the job 47. From 150 points the risk of illness rises, from 300 it is high. The scale shows a tendency, not the fate of one person.',
    q: { q: 'What is true about several small stressors?', a: ['Their effects add up', 'Only the largest one counts', 'They cancel each other', 'Private ones stay at home'], c: 0, why: 'A small extra load can be too much when the glass is already full.' } },
  { t: 'Getting it down', s: 'Three ways to cope', labels: ['Your limit'],
    set: { mode: 'load', on: 'storm,slot,sleep,home,noise,check' },
    b: `<p>The glass is over the limit. Switch on the three ways to cope, one after the other, and watch what each one changes.</p>
<ul><li><b>Action</b>: remove the cause. Give up the slot, ask for a route around the storm. The strongest way, if you can.</li><li><b>Cognitive</b>: see it differently. "The check is tomorrow, not today."</li><li><b>Symptoms</b>: breathe, move, talk. The blocks stay, but the ring rises a little. Alcohol, cigarettes or tablets only hide the signal.</li></ul>`,
    acts: [['act:1', 'Act: slot and storm'], ['cog:1', 'Think: home and check'], ['sym:1', 'Breathe and move'], ['pre:cope0', 'None']],
    x: 'Coping strategies: action coping (change the situation), cognitive coping (change how you see it), symptom-directed coping (reduce the signs). Short term: breathing, sharing tasks, slowing down. Long term: sleep, exercise, healthy life, time management.',
    q: { q: 'You ask for a later slot because you are not ready. What is this?', a: ['Action coping', 'Symptom-directed coping', 'Cognitive coping', 'Denial'], c: 0, why: 'You remove the cause itself. That is action coping.' } },

  { g: 'Under pressure in the cockpit' },
  { t: 'The spotlight gets narrow', s: 'Arousal and performance', labels: ['Speed', 'Fault message', 'Gear lever', 'Aircraft on the runway', "Colleague's display", 'System page', 'Selected altitude', 'Thunderstorm on the ND'],
    set: { mode: 'tunnel', ar: 0.45 },
    b: `<p>You look at your speed. Eight things matter at this moment. Raise the arousal with the buttons and watch which of them you lose first.</p>
${ch('yerkes')}
<ul><li>Too little: everything is in view, but you hardly check it. Too much: the edge disappears, <b>tunnel vision</b> for the eyes and for thoughts.</li><li>The best point depends on the task: for a <b>difficult</b> one it lies lower than for a simple one.</li><li>Way out: say it aloud, sit back, scan on purpose, share the work.</li></ul>`,
    acts: [['ar:0.1', 'Half asleep'], ['ar:0.45', 'Awake'], ['ar:0.7', 'Tense'], ['ar:0.95', 'Close to panic']],
    x: 'Yerkes and Dodson: performance over arousal is an inverted U. With high arousal attention narrows to what seems most important, and learned habits come through.',
    q: { q: 'A pilot under very high arousal misses a caution light at the edge of view. Why?', a: ['Attention narrows', 'The eye goes blind', 'The light is too weak', 'Arousal widens the scan'], c: 0, why: 'Under high arousal the spotlight of attention shrinks around the main task.' } },
  { t: 'Quick decisions', s: 'You are the test person',
    set: { mode: 'quick', press: false },
    b: `<p>You must divert. Each time you see two airports, and only one is within <b>all four limits</b>. Press <b>Start</b> in the picture. First with time, then in a hurry.</p>
<ul>${lr('quick')}<li>In a hurry most people look at one or two values and take the airport that is better <b>there</b>. The value that forbids it stays unseen.</li><li>What lies outside the task, such as a caution light, goes unnoticed.</li><li>So make time first: a hold, a longer route, a share of the work. Then decide.</li></ul>`,
    acts: [['press:0', 'With time'], ['press:1', 'In a hurry']],
    x: 'Time pressure: fewer options are looked at, fewer facts are used, the first acceptable solution wins, errors go up. Speed is bought with accuracy. Commitment to a first choice gets stronger.',
    q: { q: 'What typically happens to a decision under strong time pressure?', a: ['Fewer facts and options are used', 'More options are compared', 'Accuracy goes up', 'The decision gets more creative'], c: 0, why: 'The search is cut short. A quick first solution is taken, and what speaks against it is easily missed.' } },
  { t: 'Startle and surprise', s: 'Two different things, often together',
    set: { mode: 'startle', how: 'act', t: 4 },
    b: `<p>Quiet approach. At second 6 the aircraft hits the wake of another one. Watch the wings and the field of view, first with a pilot who acts at once, then with one who <b>relaxes, observes and confirms</b>.</p>
${ch('startle')}
<ul><li><b>Startle</b> is a reflex to a sudden stimulus: tense muscles, about a second. Fine movements are disturbed for a few seconds more.</li><li><b>Surprise</b> comes when the world does not fit your picture. It lasts as long as you search for an explanation.</li><li>Aircraft give you almost always a few seconds. Use the first breath for looking, not for pulling.</li></ul>`,
    acts: [['how:act', 'Act at once'], ['how:roc', 'Relax, observe, confirm'], ['t:5', 'Again']],
    x: 'Startle: involuntary reflex to a sudden, intense stimulus. Surprise: mismatch between expectation and reality. After a startle, first secure the flight path, then observe, then decide.',
    q: { q: 'What makes surprise different from startle?', a: ['It comes from a mismatch with what you expected', 'It is a pure muscle reflex', 'It needs a loud noise', 'It lasts less than a second'], c: 0, why: 'You can be surprised without any bang, for example by a mode you did not expect.' } },
  { t: 'Decide on the ground', s: 'The briefing saves your seconds',
    set: { mode: 'startle', how: 'brief', t: 4 },
    b: `<p>Same wake, same aircraft. This time the crew has said before: "Heavy one ahead. If it rolls us: level the wings, go around." Compare the bank and the time the head needs.</p>
<ul>${lr('startle')}<li>Whoever expects something is less surprised. The rule is ready and only has to be <b>recognised</b>, not invented.</li><li>That is why there is a take-off briefing: up to V1 clear reasons to stop, after V1 you go. At 80 knots nobody has time to discuss.</li></ul>`,
    acts: [['how:brief', 'Briefed'], ['how:act', 'Not briefed'], ['t:5', 'Again']],
    x: 'Decisions made in advance (SOPs, briefings, memory items) turn a knowledge-based problem into a rule-based one. They work under stress. "What if" thinking and simulator training reduce surprise.',
    q: { q: 'Why does a briefing before take-off help in an emergency?', a: ['The decision is already made and only has to be applied', 'It removes adrenaline', 'It extends the runway', 'It replaces the checklist'], c: 0, why: 'Thinking is slow under stress. A rule that is ready can be used at once.' } },

  { g: 'Traps of the mind' },
  { t: 'The first number sticks', s: 'Anchoring',
    set: { mode: 'anchor' },
    b: `<p>Four views of the Gotthard, with a pink pole on the pass. Answer the two questions each time. Press <b>Start</b>, and do not think for long.</p>
<ul>${lr('anchor')}<li>The first number had nothing to do with the view. Still it becomes the <b>starting point</b> of your estimate.</li><li>On board: "It is only a few minutes", the old weather report, the fuel figure from the last leg.</li><li>Make your own estimate <b>before</b> you hear the other one.</li></ul>`,
    x: 'Anchoring: the first piece of information weighs too much, later facts correct it too little. Protection: own estimate first, then compare, and check with an independent source.',
    q: { q: 'A colleague says "about ten minutes to go". You check and arrive at eleven, but the right figure is 18. Which trap?', a: ['Anchoring', 'Framing', 'Startle', 'Boredom'], c: 0, why: 'The first number pulled your own estimate towards it.' } },
  { t: 'Looking for a yes', s: 'Confirmation bias',
    set: { mode: 'rule' },
    b: `<p>A rule for three numbers is hidden, and <b>2 4 6</b> fits it. Test other numbers. The big display answers. Say the rule when you are sure.</p>
<ul>${lr('rule')}<li>Most people test what <b>fits</b> their idea. Every yes makes them surer, and none proves anything.</li><li>Only a test that <b>could</b> go wrong teaches you something. In the air: "What would I see if I were on the wrong runway?" Then look for exactly that.</li></ul>`,
    x: 'Confirmation bias: people look for facts that support their idea and overlook or explain away the rest. Under stress it gets stronger. Protection: ask what speaks against it, let the colleague disagree.',
    q: { q: 'You believe that you see the right airport. What is the best check?', a: ['Look for something that would prove you wrong', 'Look for more things that fit', 'Trust the first impression', 'Ask nobody, to stay calm'], c: 0, why: 'A river, a road and a town fit many airports. One mismatch, such as the runway direction, settles it.' } },
  { t: 'Gain or loss?', s: 'Framing',
    set: { mode: 'frame' },
    b: `<p>Your flight is four hours late. You get two offers, and each time you choose between something sure and a gamble. Press <b>Start</b> and decide by feeling.</p>
<ul>${lr('frame')}<li>Gains make people <b>careful</b>: better the sure thing. Losses make them <b>ready to gamble</b>.</li><li>A diversion feels like a loss: time, money, face. So the gamble "we try it once more" looks attractive.</li><li>Turn the question around: "We gain a safe landing with fuel for an hour." Does the choice stay the same?</li></ul>`,
    acts: [['fr:g', 'Won back'], ['fr:l', 'Still late'], ['fr:b', 'Side by side']],
    x: 'Framing: the same facts, told as a gain or as a loss, lead to different decisions. People avoid risk with gains and seek risk to avoid a sure loss.',
    q: { q: 'Why do crews tend to press on when a diversion is seen as a loss?', a: ['People take more risk to avoid a sure loss', 'Losses make people careful', 'Diversions are forbidden', 'A loss reduces arousal'], c: 0, why: 'Faced with a sure loss, a gamble with a small chance to avoid it looks better than it is.' } },

  { g: 'Pressing on: the pass' },
  { t: 'Fly to Ambrì', s: 'When do you turn back?',
    set: { mode: 'pass', view: 'pilot', fly: 1 },
    b: `<p>You are in a Cessna 172 on the way over the Gotthard. The time runs faster than in reality. There is only one button: <b>Turn back</b>. Use it when you think it is right.</p>
<ul>${lr('pass')}<li>Do it once honestly, without trying to be clever. The next lessons work with your result.</li><li>Fly again if you like and turn back at another moment.</li></ul>`,
    acts: [['view:pilot', 'Your view'], ['view:chase', 'From behind'], ['view:over', 'From above']],
    x: 'VFR into cloud (IMC) is one of the deadliest accidents in general aviation. In the mountains add rising ground, narrow valleys and no way out.',
    q: { q: 'What is most dangerous when a VFR pilot flies on under a sinking cloud base in a valley?', a: ['The way back closes too', 'The engine gets too warm', 'The radio range drops', 'The runway gets longer'], c: 0, why: 'The clouds sink behind you as well, and the ground rises. In the end there is neither room to turn nor to climb.' } },
  { t: 'Fresh eyes', s: 'The same place without the history',
    set: { mode: 'eyes' },
    b: `<p>Now six single pictures from the same place, in mixed order. You have not flown there, you just arrive. Go on or turn back? Press <b>Start</b>.</p>
<ul>${lr('eyes')}<li>In flight you compare with <b>one minute ago</b>: only a little worse. In a single picture you compare with what is <b>safe</b>.</li><li>So ask yourself on the way: "If I saw this for the first time, would I fly into it?"</li></ul>`,
    x: 'A good check against plan continuation: look at the situation as if you had just arrived. Would you start this approach now, with this weather and this fuel?',
    q: { q: 'Which question helps best against pressing on?', a: ['Would I begin this now, if I came fresh to it?', 'How far have I come already?', 'What will the passengers say?', 'How often did it work before?'], c: 0, why: 'It cuts off the history. What you have already invested must not count.' } },
  { t: 'The slope of small steps', s: 'Plan continuation',
    set: { mode: 'pass', view: 'chase', t: 20 },
    b: `<p>The whole flight once more, without a turn. Watch the cloud base at the top left and compare one minute with the next. No single step is alarming.</p>
${ch('base')}
<ul><li><b>Plan continuation</b>: the wish to finish the original plan grows, although the signs against it grow too.</li><li>It is strongest <b>near the goal</b>, when you have the least time left to think.</li><li>What pushes: people who wait, the way already flown, success on earlier days, others who got through.</li></ul>`,
    acts: [['t:20', 'Göschenen'], ['t:110', 'Half way'], ['t:190', 'Near the pass'], ['view:over', 'From above'], ['view:pilot', 'Your view']],
    x: 'Plan continuation bias, also "press-on-itis" or get-home-itis: an unconscious tendency to continue the original plan in spite of changing conditions. It becomes stronger as the goal gets closer.',
    q: { q: 'When is plan continuation bias strongest?', a: ['Close to the destination', 'During flight planning', 'Right after take-off', 'In the hangar'], c: 0, why: 'The nearer the goal, the harder it is to let go of the plan.' } },
  { t: 'A limit you cannot bargain with', s: 'Gates set on the ground',
    set: { mode: 'pass', view: 'chase', gate: 1, fly: 1 },
    b: `<p>The same flight with a <b>gate</b>. The green line across the valley lies 2,000 ft above the pass. You decided at breakfast: is the cloud lower than this line when I get there, I turn back.</p>
<ul>${lr('gate')}<li>A gate is a <b>place or time</b> with a <b>number</b> and a <b>consequence</b>. "Let us see how it looks" is not a gate.</li><li>Set it before the flight and tell somebody. Then it is not you who gives up, it is the plan that works.</li><li>Airlines do the same: minima, bingo fuel, stabilised approach at 1,000 ft.</li></ul>`,
    acts: [['gate:1', 'With the gate'], ['gate:0', 'Without'], ['view:chase', 'From behind'], ['view:over', 'From above']],
    x: 'Personal minimums and decision gates are set in advance, when there is no pressure. At a gate only one question remains: inside the limit or not?',
    q: { q: 'What makes a good personal limit?', a: ['A number with a consequence, set before the flight', 'A feeling during the flight', 'A limit that you change on the way', 'The decision of the aircraft ahead'], c: 0, why: 'Under pressure limits become flexible. A number set in advance does not negotiate.' } },

  { g: 'Deciding well' },
  { t: 'Waiting closes doors', s: 'Holding near Zürich', labels: ['Zürich', 'Basel', 'Friedrichshafen', 'Milan Malpensa'],
    set: { mode: 'divert', view: 'map', t: 0 },
    b: `<p>Your A321neo holds south-east of Zürich, where a thunderstorm sits over the airport. <b>Green</b> columns are airports you can still use. The amber ring comes in later: so far your fuel above the reserve would take you. Let the time run.</p>
${ch('doors', 260)}
<ul><li>Doors close for two reasons: fuel and weather. <b>Not deciding is a decision</b> too, the clock makes it for you.</li><li>In minute 0 you have three alternates. How many are left in minute 30, how many in minute 50?</li></ul>`,
    acts: [['t:0', 'Minute 0'], ['t:30', 'Minute 30'], ['t:46', 'Minute 46'], ['t:58', 'Minute 58']],
    x: 'Decision making needs time, and time costs options. Know the last moment for each option (fuel, weather, daylight) before it comes. Holding is only useful if you know until when.',
    q: { q: 'What is wrong with "we wait and see" in a hold?', a: ['Options disappear while you wait', 'Holding is forbidden', 'The fuel increases', 'ATC decides for you'], c: 0, why: 'Fuel goes down and weather moves. Without a time limit you give away good alternates.' } },
  { t: 'FOR-DEC', s: 'Six letters against a jump', labels: ['Zürich', 'Basel', 'Friedrichshafen', 'Milan Malpensa'],
    set: { mode: 'divert', view: 'map', t: 15, fd: 0, play: 0 },
    b: `<p>Minute 15. The controller says once more: 15 minutes. The clock stands still, go through the six steps and look at the map each time.</p>
<div class="out" id="fdOut"></div>
<ul><li>The dash in the middle is a <b>pause</b>: is anything missing? Then decide.</li><li>With little time you do it in ten seconds. In a real emergency you fly the memory items first.</li></ul>`,
    acts: [['fd:0', 'F  Facts'], ['fd:1', 'O  Options'], ['fd:2', 'R  Risks'], ['fd:3', 'D  Decision'], ['fd:4', 'E  Execution'], ['fd:5', 'C  Check']],
    x: 'FOR-DEC: Facts, Options, Risks and benefits, Decision, Execution, Check. Another model is DECIDE. They keep you from jumping from the first fact to the first idea, and they bring the whole crew in.',
    q: { q: 'What does the C in FOR-DEC stand for?', a: ['Check: does it work, has anything changed?', 'Captain: the captain decides alone', 'Clearance: ask ATC', 'Continue: carry on with the plan'], c: 0, why: 'After acting you look at the result. If the facts have changed, you start again with F.' } },
  { t: 'Another fifteen minutes', s: 'You decide when to leave', labels: ['Zürich', 'Basel', 'Friedrichshafen', 'Milan Malpensa'],
    set: { mode: 'divert', view: 'map', t: 0 },
    b: `<p>The time runs. Leave the hold when you want, to the airport you want. The storm keeps its promises just as badly as in real life.</p>
<ul>${lr('div')}<li>"We have waited 30 minutes, now we do not leave." The fuel you have burnt is gone in <b>every</b> case. It must not count: <b>sunk cost</b>.</li><li>Ask only: which choice is best <b>from now on</b>?</li></ul>`,
    acts: [['div:bsl', 'To Basel'], ['div:fdh', 'To Friedrichshafen'], ['div:mxp', 'To Milan'], ['div:zrh', 'To Zürich'], ['t:0', 'Start again']],
    x: 'Escalation of commitment: the more has been invested, the harder it is to let go. Set "until minute …" and "then to …" at the beginning of the hold.',
    q: { q: 'A crew keeps holding "because we have already waited so long". What is this?', a: ['The sunk cost trap', 'Good situational awareness', 'Action coping', 'Anchoring to the slot'], c: 0, why: 'What is already spent does not come back. Only the future counts for the decision.' } },
  { t: 'Good decision, bad luck', s: 'Judge the plan, not the result',
    set: { mode: 'divert', view: 'map', t: 58, day: 45, play: 0 },
    b: `<p>Today Zürich opened in minute 57. Whoever waited looks clever. Now play the same plan on <b>100 days</b>, with storms that last shorter or longer. Move the limit.</p>
${ch('hundred', 300)}
<ul>${lr('day')}<li>A good decision can end badly, a poor one can go well. If you only learn from the result, you learn the wrong thing: <b>outcome bias</b>.</li><li>"It worked last time" is the most dangerous sentence in the debriefing.</li></ul>`,
    acts: [['day:15', 'Until minute 15'], ['day:27', 'Minute 27'], ['day:45', 'Minute 45'], ['day:60', 'Minute 60']],
    x: 'Risk = probability × severity. Judge a decision by what was known at that moment and by the way it was made. Outcome bias rewards luck.',
    q: { q: 'A crew pressed on and landed safely with very little fuel. How do you judge the decision?', a: ['By what they knew and how they decided', 'By the safe landing', 'By the time saved', 'By the opinion of the passengers'], c: 0, why: 'The result contains luck. The same choice on 100 days shows what it is worth.' } },
  { t: 'Before you go', s: 'Am I fit to decide?', labels: ['Your limit', 'Short night', 'No lunch', 'Argument at home'],
    set: { mode: 'load', on: 'sleep,hunger,home,storm' },
    b: `<p>The storm will come on the way. The blocks under it are already there <b>before you start the engine</b>. Take away what you can still change now.</p>
<ul><li><b>I</b>llness, <b>M</b>edication, <b>S</b>tress, <b>A</b>lcohol, <b>F</b>atigue, <b>E</b>ating: IMSAFE takes half a minute.</li><li>Eating is easy. Sleep is not: then plan a simpler flight, share it, or do not go.</li><li>The gap up to the ring is your <b>reserve for surprises</b>. Take off with a gap.</li></ul>`,
    acts: [['tog:hunger', 'No lunch'], ['tog:sleep', 'Short night'], ['tog:home', 'Argument at home'], ['tog:storm', 'Thunderstorms']],
    x: 'IMSAFE: illness, medication, stress, alcohol, fatigue, eating (some lists add emotion). The licence holder must not fly when unfit (Part-MED, MED.A.020).',
    q: { q: 'What does the S in IMSAFE stand for?', a: ['Stress', 'Speed', 'Sleepiness of the crew', 'Slot'], c: 0, why: 'Stress is a point of its own, next to illness, medication, alcohol, fatigue and eating.' } },
];
const lessonItems = LESSONS.filter(l => l.t); let LES = null;
const PRE = { quiet: '', busy: 'storm,slot,noise', bad: 'storm,slot,noise,sleep,hunger,home' }, onOf = s => { const o = {}; s.split(',').filter(Boolean).forEach(k => { o[k] = 1; }); return o; }, onKey = () => Object.keys(S.on).filter(k => S.on[k]).sort().join();
const DEF = () => ({ act: false, cog: false, sym: false, exp: false, life: {}, rest: false, ar: 0.45, how: 'act', press: false, gate: false, fly: false, fd: -1, day: 45, div: null, fr: 'b' });
function openLesson(k) {
  const s = lessonItems[k].set; Object.assign(S, DEF()); S.on = onOf(s.on === undefined ? 'storm' : s.on); for (const n of ['press', 'gate', 'fly']) if (n in s) S[n] = !!s[n]; for (const n of ['ar', 'how', 'fd', 'day']) if (n in s) S[n] = s[n];
  S.play = s.play !== 0; setMode(s.mode, s.t, s.view); syncUi();
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'stress-entscheidung', open: openLesson, act, isActive, after: () => { liveRes(); changed(); } }); }
const FD = [
  ['Facts', () => `Zürich is closed. Fuel ${fmt(R.fob(S.t))} kg, reserve ${fmt(R.RES)} kg. Fog is forming near Basel, a second storm moves to Friedrichshafen. The first forecast of 15 minutes was wrong.`],
  ['Options', () => `Hold on for Zürich, or leave for Basel (until minute ${Math.floor(R.lastT('bsl'))}), Friedrichshafen (${Math.floor(R.lastT('fdh'))}) or Milan (${Math.floor(R.lastT('mxp'))}). All three are green now.`],
  ['Risks and benefits', () => `Holding: home, if the storm goes. Basel: ${fmt(R.LANDK('bsl', S.t))} kg left after landing, but only for ${Math.floor(R.lastT('bsl') - S.t)} more minutes. Milan: far, good weather, open longest.`],
  ['Decision', () => `Hold until minute ${Math.floor(R.lastT('bsl')) - 2}. If Zürich is still closed then, go to Basel. Both pilots agree and say it aloud.`],
  ['Execution', () => 'One flies, the other gets the weather, prepares the approach to Basel and tells cabin, ATC and company.'],
  ['Check', () => 'Every five minutes: does the storm move, does the fog come sooner? If a fact changes, start again with F.'],
];
// eigene Ergebnisse im Text («Try it»)
function liveRes() {
  setHtml($('#fdOut'), S.fd >= 0 ? `<b>${FD[S.fd][0]}.</b> ${FD[S.fd][1]()}` : 'Choose a step below.');
  $$('#lessons .lr').forEach(e => {
    const k = e.dataset.r, q = RES.quick, p = RES.pass; let h = 'Your result appears here afterwards.';
    const pr = r => r.tb === null ? 'You flew <b>into the cloud</b>.' : `You turned back at a cloud base of <b>${ft100(r.b)}</b>, ${fmt(Math.round(r.g / 50) * 50)} ft above the pass and ${f1(r.km)} km before it.`;
    if (k === 'life') { const s = lifeSum(); h = `Life events in one year: <b>${s} points</b>, ${s >= 300 ? 'high risk of illness' : s >= 150 ? 'raised risk of illness' : 'low risk'}.`; }
    if (k === 'quick' && (q.calm || q.press)) h = ['calm', 'press'].filter(x => q[x]).map(x => `${x === 'calm' ? 'With time' : 'In a hurry'}: <b>${q[x].ok} of 8</b> right`).join('. ') + '.';
    if (k === 'startle') h = `Largest bank: <b>${R.maxBank('brief')}°</b> briefed, ${R.maxBank('act')}° when acting at once. Head back after <b>${f1(R.recover('brief'))} s</b> against ${f1(R.recover('act'))} s.`;
    if (k === 'anchor' && RES.anchor) h = `After “2 km” you guessed <b>${pc(RES.anchor.lo)}</b> of the true distance, after “20 km” <b>${pc(RES.anchor.hi)}</b>.`;
    if (k === 'rule' && RES.rule) h = `${RES.rule.ok ? 'You found it' : 'Not found yet'}. Tests that could have gone wrong: <b>${RES.rule.k} of ${RES.rule.n}</b>.`;
    if (k === 'frame' && RES.frame.l) h = `You took ${RES.frame.g === 's' ? 'the sure offer' : 'the gamble'} with the gain and ${RES.frame.l === 's' ? 'the sure offer' : 'the gamble'} with the loss.`;
    if (k === 'pass' && p.free) h = pr(p.free); if (k === 'gate' && p.gate) h = pr(p.gate) + (p.free ? ` Without the gate: ${p.free.tb === null ? 'into the cloud' : ft100(p.free.b)}.` : '');
    if (k === 'eyes' && RES.eyes) h = (RES.eyes.lo === null ? 'You never went on.' : `Lowest base you accepted: <b>${ft100(RES.eyes.lo)}</b>.`) + (p.free ? ` In flight: ${p.free.tb === null ? 'into the cloud' : ft100(p.free.b)}.` : '');
    if (k === 'div') h = S.div ? divText() : 'You are still holding.';
    if (k === 'day') { const o = R.hundred(S.day); h = `Limit minute ${S.day}: <b>${o.home}</b> days in Zürich, <b>${o.div}</b> at an alternate, <b>${o.low + o.crit}</b> days with less than the reserve.`; }
    setHtml(e, h);
  });
}
const lifeSum = () => R.LIFE.reduce((a, [, v], i) => a + (S.life[i] ? v : 0), 0);
function divText() { const d = S.div, n = R.AP[d.k].n, kg = R.LANDK(d.k, d.t); return `Left in minute <b>${Math.floor(d.t)}</b> for ${n}: landing with <b>${fmt(Math.max(0, kg))} kg</b>${kg < R.RES ? ', less than the reserve' : ''}.`; }
function isActive(c) {
  const [k, v] = c.split(':'); if (k === 'view') return S.view === v; if (k === 'life') return !!S.life[v]; if (k === 'tog') return !!S.on[v]; if (k === 'pre') return v === 'cope0' ? !S.act && !S.cog && !S.sym : onKey() === Object.keys(onOf(PRE[v])).sort().join();
  if (k === 'div') return !!S.div && S.div.k === v; if (k === 'fr') return S.fr === v && S.mode === 'frame' && X.ph !== 'run'; if (typeof S[k] === 'boolean') return S[k] === (v === '1'); return String(S[k]) === v;
}
// Knöpfe in den Lektionen und im Menü
const MODEOF = { on: 'load', tog: 'load', pre: 'load', act: 'load', cog: 'load', sym: 'load', exp: 'load', rest: 'gas', ar: 'tunnel', how: 'startle', press: 'quick', gate: 'pass', fd: 'divert', div: 'divert', day: 'divert', fr: 'frame' };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), m = MODEOF[k];
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 't') { S.play = true; if (isX()) { S.fly = false; X.ph = 'idle'; X.F = null; xDraw(); } if (S.mode === 'divert') S.div = null; setTime(+v); syncUi(); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'mode') { S.play = true; S.fd = -1; S.div = null; S.fly = false; S.gate = false; setMode(v); syncUi(); return; }
  if (k === 'go') { S.play = true; S.gate = false; S.fly = v === 'fly'; setMode('pass'); syncUi(); return; }
  if (k === 'life') { S.life[v] = !S.life[v]; changed(); syncUi(); return; }
  if (m && S.mode !== m) { S.play = true; if (k === 'gate') S.fly = true; setMode(m); }
  if (k === 'tog') S.on[v] = !S.on[v]; else if (k === 'pre') { if (v === 'cope0') S.act = S.cog = S.sym = false; else S.on = onOf(PRE[v]); }
  else if (k === 'div') { if (S.t >= runT() - 0.5) S.t = 0; if (R.option(v, S.t) === 'open') { S.div = { k: v, t: S.t }; S.fd = -1; S.play = true; } else note(`${R.AP[v].n}: ${{ closed: 'closed by the storm', wx: 'the weather is too bad by the time you arrive', fuel: 'too far for your fuel' }[R.option(v, S.t)]}`); }
  else if (typeof S[k] === 'boolean') S[k] = v === '1'; else S[k] = /^-?[\d.]+$/.test(v) ? +v : v;
  if (k === 'fd') { S.play = false; S.div = null; S.t = 15; } if (k === 'day') { S.play = false; }
  if (k === 'how') { S.t = 4; S.play = true; } if (k === 'rest') { S.t = S.t > R.REST ? R.REST - 0.5 : S.t; S.play = true; } if (k === 'press' || k === 'gate' || k === 'fr') xReset(); if (k === 'gate') { S.t = 0; } changed(); syncUi();
}
