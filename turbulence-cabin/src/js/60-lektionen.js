// Lektionen: jede stellt Böe, Gurte, Besatzung und Kamera ein. Schritte macht der gemeinsame Rahmen (gemeinsam/rahmen.js).
const LESSONS = [
  { g: 'What the gust does' },
  { t: 'The load in your seat', s: '1 g is normal, 0 g is weightless', labels: ['Belt open', 'Belt tight'],
    set: { prof: 'moderate', view: 'seat', t: 2 },
    b: `<p>In smooth flight you feel your normal weight: the <b>load factor n is 1 g</b>. A gust changes it. At 1.5 g you are pressed into the seat, at 0.5 g you feel light.</p>
<p>As long as n stays <b>above zero</b>, you stay on your seat, even without a belt. Walking and pouring coffee is already hard.</p>`,
    acts: [['prof:light', 'Light'], ['prof:moderate', 'Moderate'], ['prof:severe', 'Severe'], ['tab:ride', 'Load chart']],
    x: 'n is <b>lift divided by weight</b>. Loose people and objects lift off when <b>n falls below 0</b>.',
    q: { q: 'At which load factor does a cup lift off the table?', a: ['Below 0 g', 'Below 0.9 g', 'Above 1.5 g', 'At exactly 1 g'], c: 0, why: 'Between 0 and 1 g the cup only gets lighter. Below zero the table falls away faster than the cup.' } },
  { t: 'The cabin falls away', s: 'Nobody is thrown upwards', labels: ['Crew in the galley', 'Floor before'],
    set: { prof: 'drop', view: 'fall', frame: 'air', t: 3.2 },
    b: `<p>From inside it looks as if people fly up. Watch it <b>from the air outside</b>: the blue lines stand still. The downdraft pushes the <b>cabin</b> down faster than a person can fall.</p>
<p>The crew member hardly changes height at first. The <b>ceiling comes down</b> to them.</p>`,
    acts: [['frame:air', 'Seen from the air'], ['frame:cabin', 'Seen in the cabin'], ['t:3.8', 'Once more']],
    x: 'Negative g means: the aircraft accelerates downwards with <b>more than 1 g</b>. The person only falls with 1 g.',
    q: { q: 'Why does an unbelted person hit the ceiling?', a: ['The aircraft accelerates down faster than free fall', 'Air streams up through the cabin', 'The cabin pressure rises suddenly', 'The person jumps by reflex'], c: 0, why: 'Only the belt can pull the person down together with the aircraft.' } },
  { t: 'Light, moderate, severe', s: 'What you see tells you the strength', labels: ['Trolley'],
    set: { prof: 'light', view: 'rear', t: 3 },
    b: '', w: `<p>Pilots and cabin crew use the same words. They describe what happens on board:</p>
<table class="res"><tr><td>Light</td><td>slight strain on the belt, service goes on</td></tr><tr><td>Moderate</td><td>definite strain, walking is difficult</td></tr><tr><td>Severe</td><td>thrown against the belt, walking impossible</td></tr></table>`,
    acts: [['prof:light', 'Light'], ['prof:moderate', 'Moderate'], ['prof:severe', 'Severe'], ['view:out', 'From outside']],
    x: 'Change of load at the centre of gravity: light <b>below 0.5 g</b>, moderate <b>0.5 to 1.0 g</b>, severe <b>above 1.0 g</b>. In severe turbulence the aircraft may be out of control for a moment.',
    q: { q: 'Unsecured objects are dislodged, walking and food service are difficult. Which intensity is this?', a: ['Moderate', 'Light', 'Severe', 'Extreme'], c: 0, why: 'Difficult is moderate, impossible is severe.' } },
  { t: 'Three belts in one row', s: 'Open, loose and tight', labels: ['Belt open', 'Belt loose', 'Belt tight'],
    set: { prof: 'severe', view: 'seat', t: 3.4 },
    b: `<p>Three passengers, the same gust. Red has the belt <b>open</b> and hits the bin, then falls back. Orange wears it <b>loose</b> and rises until the belt stops the body with a jerk. Green has it <b>tight</b> and stays seated.</p>
<p>Look at the laptop as well. It has no belt either.</p>`,
    acts: [['b:mix', 'Three different belts'], ['b:tight', 'All tight'], ['b:open', 'All open'], ['t:3.8', 'Once more']],
    x: 'Belt <b>low and tight across the hips, always while seated</b>, not only when the sign is on.',
    q: { q: 'A passenger keeps the belt loose because it is more comfortable. What is the drawback?', a: ['The body gains speed before the belt stops it', 'The belt can no longer be opened', 'The load factor increases', 'There is none'], c: 0, why: 'The slack is a run-up. The belt then stops the body with a jerk.' } },
  { t: 'Up, and down again', s: 'The second hit is the floor', labels: ['Crew in the galley'],
    set: { prof: 'severe', view: 'galley', t: 3.6 },
    b: `<p>The ceiling is only the first hit. When the gust ends, the aircraft is pushed <b>up</b>: n jumps to almost 2 g. The person falls while the <b>floor comes up</b>.</p>
<p>That is why cabin crew break <b>ankles and legs</b> more often than anything else. The menu shows how hard each hit is, compared with a fall.</p>`,
    acts: [['t:3.9', 'To the ceiling'], ['t:5.1', 'Back to the floor'], ['view:rear', 'Whole rear cabin'], ['tab:ride', 'How hard?']],
    x: 'Injured cabin crew: <b>legs and feet 58 %</b>, arms 14 %. Injured passengers: legs 40 %, <b>spine 30 %</b> (NTSB, 2009 to 2018).',
    q: { q: 'Which part of the body do cabin crew injure most often in turbulence?', a: ['Legs and feet', 'Head', 'Hands', 'Back'], c: 0, why: 'They land on their feet while the floor moves up towards them.' } },
  { t: 'Why the back is worse', s: 'Galley, queue and a long lever', labels: ['Crew in the galley', 'Passenger at the lavatory'],
    set: { prof: 'qf', view: 'rear', t: 3.6 },
    b: `<p>At the back there is no seat within reach. The crew stands in the <b>galley</b>, passengers queue at the <b>lavatory</b>, and hot drinks and trolleys are close by.</p>
<p>The fuselage also <b>pitches</b> around the centre of gravity. Far behind it the load can change more than the recorder shows. In this gust n just reaches zero over the wing, but falls below zero at the back.</p>`,
    acts: [['view:galley', 'Galley'], ['view:seat', 'Seats'], ['tab:num', 'Numbers']],
    x: 'NTSB: <b>74 of 84</b> injured crew members with a known place were in the aft cabin, <b>56</b> of them in the aft galley.',
    q: { q: 'Why can the aft galley feel more than the seats over the wing?', a: ['The aircraft pitches around its centre of gravity', 'The cabin pressure is lower there', 'The air is thinner at the tail', 'The floor is softer there'], c: 0, why: 'A pitching fuselage moves the tail up and down on a long lever.' } },
  { t: 'Everything flies', s: 'Trolley, coffee, laptop', labels: ['Trolley', 'Coffee pot'],
    set: { prof: 'severe', view: 'trolley', t: 3.6 },
    b: `<p>A heavy trolley flies as easily as a cup: below 0 g mass makes no difference. When it comes down, mass makes <b>all the difference</b>.</p>
<ul><li>The brakes hold the wheels on the floor. In the air they do nothing.</li><li>Hot coffee burns people several rows away.</li><li>Only a latch in the galley really holds a trolley.</li></ul>`,
    acts: [['view:trolley', 'Trolley'], ['view:galley', 'Coffee'], ['sit:1', 'All stowed'], ['sit:0', 'During service']],
    x: '<b>Stow and latch</b> everything that is not in use. Brakes alone are not enough in severe turbulence.',
    q: { q: 'Which item stays in place in negative g?', a: ['A trolley latched in the galley', 'A trolley with the brakes on', 'A heavy bag under the seat', 'A full coffee pot on the worktop'], c: 0, why: 'Weight does not hold anything down any more. Only a latch does.' } },
  { g: 'Who gets hurt, and when' },
  { t: 'Mostly the crew', s: '97 of 123', labels: ['Aft galley', 'Aft cabin', 'Rest'],
    set: { mode: 'num', view: 'side' },
    b: `<p>Each disc is one seriously injured crew member with a known place, on US airliners from 2009 to 2018. The red pile stands in the <b>aft galley</b>.</p>
<p>Cabin crew are few on board, yet they suffer <b>79 %</b> of the serious injuries: 97 of 123 people. They walk while others sit.</p>`,
    acts: [['view:side', 'From the side'], ['view:back', 'At the back'], ['tab:num', 'All numbers']],
    x: 'Serious turbulence injuries: <b>about 4 of 5 are cabin crew</b>. No pilot was seriously injured: they sit with the belt on.',
    q: { q: 'Which group has the highest risk of a serious turbulence injury?', a: ['Cabin crew', 'Pilots', 'Passengers in the first row', 'Children in their own seat'], c: 0, why: '97 of 123 seriously injured people were flight attendants.' } },
  { t: 'One belt out of 123', s: 'The simplest protection', labels: ['Passenger at the lavatory'],
    set: { prof: 'severe', view: 'aisle', share: 100, sit: true, belts: ['tight', 'tight', 'tight'], t: 3 },
    b: `<p>Of all 123 seriously injured people only <b>one</b> was documented as wearing a belt.</p>
<p>Change the share of belted passengers. The gust stays the same, the result does not.</p>`,
    acts: [['share:100', 'All belted'], ['share:60', '60 %'], ['share:0', 'Nobody'], ['view:rear', 'Rear cabin']],
    x: 'A fastened belt prevents almost all serious injuries in turbulence. That is why the announcement says: <b>belt on whenever you are seated</b>.',
    q: { q: 'What is the best protection in clear-air turbulence without warning?', a: ['A belt that is always fastened while seated', 'Watching the seat belt sign', 'A seat at the front', 'Holding the armrests'], c: 0, why: 'Without a warning only a belt that is already closed helps.' } },
  { t: 'The dangerous descent', s: 'Below 20,000 ft', labels: ['Trolley'],
    set: { prof: 'moderate', view: 'out', t: 2 },
    b: `<p>Half of the accidents happen in <b>descent and approach</b>. The aircraft passes through the clouds, and the crew is still collecting cups and checking the cabin.</p>
<p>Of the descent accidents with known altitude, <b>two thirds</b> were below 20,000 ft. Many operators therefore finish the cabin early and seat the crew before that.</p>`,
    acts: [['view:out', 'From outside'], ['view:rear', 'In the cabin'], ['prof:severe', 'Severe'], ['tab:num', 'Numbers']],
    x: 'Finish the service and secure the cabin <b>before the descent into cloud</b>. Main source: <b>convection</b> (58 %), then clear air (29 %).',
    q: { q: 'Which measure helps most against injuries in the descent?', a: ['Prepare the cabin early and seat the crew early', 'Descend faster', 'Serve cold drinks only', 'Dim the cabin lights'], c: 0, why: 'Whoever sits with the belt on before the cloud layer is safe.' } },
  { g: 'What the crew does' },
  { t: 'Expected: plan it', s: 'Briefing before the flight', labels: ['You', 'Colleague'],
    set: { mode: 'crew', warn: 'exp', plan: 'right', view: 'rear', t: 0 },
    b: `<p>The weather charts show turbulence ahead. The captain briefs the cabin crew <b>before the flight</b> or by interphone. Then the crew has time to do everything in order.</p>
<p>The briefing answers five questions:</p>
<ul><li>When does it start?</li><li>How strong will it be?</li><li>How long does it last?</li><li>What shall the crew do?</li><li>How will the all-clear be given?</li></ul>`,
    acts: [['plan:exp', 'Watch the crew'], ['gust', 'To the gust'], ['view:aisle', 'In the aisle'], ['tab:crew', 'Your turn']],
    x: 'Briefing: <b>time, intensity, duration, actions, all-clear</b>. The cabin crew reports when the cabin is secured.',
    q: { q: 'Which item is missing: start, strength, duration, tasks and … ?', a: ['the all-clear signal', 'the fuel on board', 'the name of the front', 'the cabin temperature'], c: 0, why: 'Without a clear end nobody knows when it is safe to stand up.' } },
  { t: 'Little warning', s: 'Two minutes', labels: ['You', 'Colleague'],
    set: { mode: 'crew', warn: 'lit', plan: 'right', view: 'rear', t: 0 },
    b: `<p>The aircraft ahead reports moderate turbulence. The sign goes on and the captain announces it. About two minutes are left:</p>
<ul><li>Stow hot drinks and the trolley.</li><li>Check belts and lavatories on the way.</li><li>Sit down, harness on, report «cabin secured».</li></ul>
<p>Now compare: what happens if the crew finishes the service first?</p>`,
    acts: [['plan:lit', 'Right order'], ['plan:serve', 'Finish the service first'], ['gust', 'To the gust'], ['tab:crew', 'Your turn']],
    x: 'Little warning: <b>stow, check, sit down, report</b>. Service stops at once.',
    q: { q: 'The captain announces turbulence in two minutes. What does the cabin crew stop first?', a: ['The service', 'The belt check', 'The report to the cockpit', 'Nothing'], c: 0, why: 'Trolleys and hot drinks need the most time to be stowed.' } },
  { t: 'It is here: sit down', s: 'No checks, nearest seat', labels: ['You', 'Trolley'],
    set: { mode: 'crew', warn: 'imm', plan: 'right', view: 'near', t: 0 },
    b: `<p>The first bump comes without warning. Now only one thing counts: <b>the nearest seat, belt on</b>. A passenger seat is fine. If no seat is free, sit down on the floor and hold on to a seat frame.</p>
<p>Walking back to the jump seat takes too long. Try it.</p>`,
    acts: [['plan:imm', 'Nearest seat'], ['plan:walk', 'Walk to the jump seat'], ['plan:lock', 'Save the trolley first'], ['gust', 'To the gust']],
    x: 'Imminent or occurring: <b>take the first available seat and secure yourself</b>. No compliance checks. Items only if it costs no time.',
    q: { q: 'Severe turbulence without warning. A passenger calls for help. What do you do?', a: ['Sit down and belt up first, help after the all-clear', 'Go to the passenger at once', 'Fetch the first-aid kit', 'Bring the trolley to the galley'], c: 0, why: 'An injured crew member cannot help anybody. Self-protection comes first.' } },
  { t: 'Sign and announcement', s: 'Two channels, one message', labels: ['Seat belt sign'],
    set: { prof: 'light', view: 'aisle', sign: true, t: 1 },
    b: `<p>A sign alone is easily missed, above all at night and after hours in the air. If it is always on, nobody takes it seriously any more.</p>
<p>So the pilots switch on the <b>sign</b> and <b>speak</b>: short, clear, with standard words. In the real accidents seconds counted.</p>`,
    acts: [['sign:1', 'Sign on'], ['sign:0', 'Sign off'], ['view:deck', 'Switch in the cockpit'], ['view:aisle', 'In the cabin']],
    x: 'Commander (CAT.OP.MPA.225): passengers must be seated with belts fastened for taxi, take-off, landing and <b>whenever necessary for safety</b>.',
    q: { q: 'Who decides that all passengers must fasten their belts during the flight?', a: ['The commander', 'The dispatcher', 'Air traffic control', 'Each passenger'], c: 0, why: 'The commander orders it whenever it is necessary for safety. Cabin crew may ask for it at any time.' } },
  { t: 'In the cockpit', s: 'Speed, autopilot, patience', labels: ['Captain', 'Co-pilot'],
    set: { prof: 'severe', view: 'deck', sign: true, t: 0.4 },
    b: `<p>The pilots protect the cabin with calm hands:</p>
<ul><li>Sign on, announcement, shoulder harness on.</li><li><b>Turbulence penetration speed</b> from the QRH.</li><li><b>Autopilot stays on</b> as long as it works properly.</li><li>Hold the attitude, do not chase the altitude, no rudder.</li></ul>`,
    acts: [['t:0.4', 'Once more'], ['view:out', 'From outside'], ['view:rear', 'In the cabin']],
    x: 'Severe turbulence (Airbus): <b>autopilot and autothrust on, QRH speed, smooth inputs</b>. Large corrections add load to the gust.',
    q: { q: 'The autopilot holds well in severe turbulence, but the altitude varies by 150 ft. What is right?', a: ['Leave it on and accept the variation', 'Disconnect and correct by hand', 'Pull the speed brakes and descend at VMO', 'Use the rudder against the gusts'], c: 0, why: 'Hard corrections by hand increase the loads in the cabin.' } },
  { t: 'Children on the lap', s: 'Arms are not a belt', labels: ['Child dummy'],
    set: { prof: 'sq', view: 'seat', kid: 'arms', belts: ['tight', 'tight', 'tight'], t: 3.6 },
    b: `<p>At −1.5 g a child of 10 kg pulls <b>upwards</b> with about 15 kg. At the same moment the adult's own arms are pulled up. Nobody can hold that reliably. The yellow figure is a <b>test dummy</b>.</p>
<p>In Europe an infant on the lap wears a <b>supplementary loop belt</b> or another restraint device. The best place is an own seat with a child seat.</p>`,
    acts: [['kid:arms', 'Held in the arms'], ['kid:loop', 'With a loop belt'], ['t:3.9', 'Once more']],
    x: 'Two people on one seat: only <b>one adult and one infant</b>, and the infant is secured by a <b>supplementary loop belt or other restraint device</b>.',
    q: { q: 'Who may share one passenger seat under EASA rules?', a: ['One adult and one infant with its own restraint', 'Two children under six', 'Two adults for a short time', 'Nobody, without exception'], c: 0, why: 'And only on seats that the operator has specified for it.' } },
  { t: 'After the shaking', s: 'All-clear, check, report', labels: ['Crew in the galley', 'Trolley'],
    set: { prof: 'severe', view: 'rear', t: 13 },
    b: `<p>Stay seated until the pilots give the <b>all-clear</b>. The next gust may follow. Then the crew works through a list:</p>
<ul><li>Look for injured people and give first aid.</li><li>Look for damage and loose items.</li><li>Report both to the cockpit.</li><li>The pilots report the turbulence and make an entry in the <b>technical log</b>.</li></ul>`,
    acts: [['t:13', 'After the gust'], ['view:galley', 'Galley'], ['view:trolley', 'Trolley'], ['t:3.6', 'The gust']],
    x: 'Severe turbulence: <b>special air-report</b> to ATC and <b>technical log</b> entry. The aircraft is inspected before the next flight.',
    q: { q: 'Nobody was hurt in severe turbulence. What is still required?', a: ['An entry in the technical log and an inspection', 'Nothing', 'Only a note to the caterer', 'A new flight plan'], c: 0, why: 'The loads may have damaged the structure, even if nothing can be seen.' } },
  { t: 'Words for the report', s: 'How often, how strong, where', labels: ['Trolley'],
    set: { prof: 'moderate', view: 'out', t: 3 },
    b: `<p><b>Chop</b> means fast, regular bumps without a real change of altitude or attitude.</p>`,
    w: `<p>A good report warns the next crew. It names position, time, level, aircraft type, <b>intensity</b> and <b>duration</b>:</p>
<table class="res"><tr><td>Occasional</td><td>less than ⅓ of the time</td></tr><tr><td>Intermittent</td><td>⅓ to ⅔</td></tr><tr><td>Continuous</td><td>more than ⅔</td></tr></table>`,
    acts: [['prof:light', 'Light'], ['prof:moderate', 'Moderate'], ['prof:severe', 'Severe'], ['view:rear', 'In the cabin']],
    x: 'Occasional <b>below ⅓</b>, intermittent <b>⅓ to ⅔</b>, continuous <b>above ⅔</b>. The same gust feels weaker in a heavier aircraft, so give the type.',
    q: { q: 'It shakes for 8 of 10 minutes. How do you report the duration?', a: ['Continuous', 'Intermittent', 'Occasional', 'Frequent'], c: 0, why: '80 % is more than two thirds.' } },
  { g: 'Two real flights' },
  { t: 'Singapore Airlines 321', s: '21 May 2024, 37,000 ft', labels: ['Belt open', 'Belt tight'],
    set: { prof: 'sq', view: 'seat', belts: ['open', 'loose', 'tight'], t: 3.4 },
    b: `<p>Over Myanmar, probably at a growing thunderstorm, the load fell from <b>+1.35 g to −1.5 g in 0.6 seconds</b>. Four seconds later it was back at +1.5 g.</p>
<p>Only 8 seconds before the drop a pilot had called that the seat belt sign was on. One passenger died and many were injured. The real aircraft was a Boeing 777-300ER, you see the loads in our A321neo.</p>`,
    acts: [['t:3.9', 'The drop'], ['view:rear', 'Rear cabin'], ['b:tight', 'All belted'], ['tab:ride', 'Load chart']],
    x: '−1.5 g means: people are pressed to the <b>ceiling</b> with 1.5 times their weight. Here it lasted about two seconds.',
    q: { q: 'What did the investigators name as the likely cause of the injuries?', a: ['The rapid change of g, which threw unbelted people up and down', 'The fall of 6,000 ft', 'A loss of cabin pressure', 'The emergency landing'], c: 0, why: 'The descent to 31,000 ft came later and was controlled. In the gust itself the aircraft lost only 178 ft.' } },
  { t: 'Qantas 520', s: '4 May 2024, on the descent', labels: ['Crew in the galley'],
    set: { prof: 'qf', view: 'galley', t: 3.6 },
    b: `<p>Descent to Brisbane, 11,100 ft. The sign had been on for <b>less than a minute</b>. The captain expected turbulence, but had not told the cabin crew.</p>
<p>The load went from +1.2 g to <b>−0.06 g</b>. In the aft galley one crew member hit the ceiling, landed on both feet and broke an <b>ankle and a leg</b>. The real aircraft was a Boeing 737-800.</p>`,
    acts: [['t:4.9', 'To the ceiling'], ['view:rear', 'Rear cabin'], ['plan:lit', 'With two minutes of warning'], ['tab:ride', 'Load chart']],
    x: 'Lesson from the ATSB: <b>tell the cabin crew what you expect</b>, and in time. The sign alone gives no reason and no urgency.',
    q: { q: 'What would have protected the crew of flight 520 best?', a: ['An early call from the cockpit: turbulence ahead, sit down', 'A higher approach speed', 'More trolleys in the galley', 'A second seat belt sign'], c: 0, why: 'The pilots expected turbulence. The cabin crew did not know.' } },
  { g: 'Your turn' },
  { t: 'You are the cabin crew', s: 'Choose in the right order', labels: ['You', 'Trolley', 'Colleague'],
    set: { mode: 'crew', warn: 'lit', view: 'rear', t: 0 },
    b: `<p>You stand at the trolley. Each task costs time, and the clock moves only while you work. Choose what you do until the gust comes.</p>
<p>Start with two minutes of warning, then try it with five seconds.</p>`,
    acts: [['new:lit', 'Two minutes'], ['new:imm', 'Five seconds'], ['new:exp', 'Ten minutes'], ['tab:crew', 'Open the tasks']],
    x: 'Time decides: <b>expected</b>, everything. <b>Little warning</b>, stow, check, sit. <b>Imminent</b>, only sit down.',
    q: { q: 'What is the common goal in all three cases?', a: ['The crew sits with the belt on before the gust', 'The service is finished', 'The captain leaves the seat belt sign off', 'All bins are empty'], c: 0, why: 'All other tasks are done only as far as the time allows.' } },
];
const lessonItems = LESSONS.filter(l => l.t); let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'turbulence-cabin', open: setupLesson, act, isActive }); }
const PLANS = { exp: ['exp', TC.RIGHT.exp], lit: ['lit', TC.RIGHT.lit], imm: ['imm', TC.RIGHT.imm], serve: ['lit', ['pa', 'serve', 'hot', 'stow']], walk: ['imm', ['jump']], lock: ['imm', ['lock', 'hot']] };
const reset = () => Object.assign(S, DEF, { list: [], belts: DEF.belts.slice() });
function setupLesson(k) {
  curLes = k; if (k < 0) return; quizOff(); const s = lessonItems[k].set; reset(); for (const n of ['prof', 'lo', 'hold', 'share', 'sit', 'frame', 'sign', 'kid', 'warn']) if (s[n] !== undefined) S[n] = s[n];
  if (s.belts) S.belts = s.belts.slice(); if (s.plan) { S.list = TC.RIGHT[S.warn].slice(); S.auto = true; } setMode(s.mode || 'ride', s.t || 0, s.view, true);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), BSET = { mix: ['open', 'loose', 'tight'], tight: ['tight', 'tight', 'tight'], loose: ['loose', 'loose', 'loose'], open: ['open', 'open', 'open'] };
function isActive(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = c.slice(i + 1);
  return k === 'view' ? S.view === v : k === 'prof' ? inR() && S.prof === v : k === 'b' ? inR() && same(S.belts, BSET[v]) : k === 'share' ? inR() && S.share === +v : k === 'sit' ? inR() && S.sit === (v === '1') : k === 'sign' ? inR() && S.sign === (v === '1') : k === 'frame' ? S.frame === v : k === 'kid' ? inR() && S.kid === v
    : k === 'plan' ? inC() && S.auto && S.warn === PLANS[v][0] && same(S.list, PLANS[v][1]) : k === 'new' ? inC() && !S.auto && S.warn === v : false;
}
// Knöpfe in den Lektionen und im Menü
const RV = { fall: 1, galley: 1, rear: 1, seat: 1, trolley: 1, aisle: 1, deck: 1, out: 1 };
function act(g) {
  const i = g.indexOf(':'), k = i < 0 ? g : g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (inC() && v === 'deck') return; go(v); return; }
  if (k === 't') { if (!inR()) setMode('ride', +v, RV[S.view] ? S.view : null, true); seek(+v, true); return; }
  if (k === 'gust') { if (R && R.tb !== null) seek(R.tb - 1.2, true); return; }
  if (k === 'prof') { S.frame = 'cabin'; if (S.view === 'fall') go('galley'); S.prof = v; restart(v === 'light' || v === 'moderate' ? 3.4 : 3.2); return; }
  if (k === 'frame') { S.frame = v; if (v === 'air') S.prof = 'drop'; if (S.view !== 'fall') go('fall'); restart(3.4); return; }
  if (k === 'b') { S.belts = BSET[v].slice(); restart(3.4); return; }
  if (k === 'kid') { S.kid = v; if (S.view !== 'seat') go('seat'); restart(3.6); return; }
  if (k === 'share') { S.share = +v; restart(3.2); return; }
  if (k === 'sit') { S.sit = v === '1'; restart(3.2); return; }
  if (k === 'sign') { S.sign = v === '1'; changed(); return; }
  if (k === 'plan') { reset(); S.warn = PLANS[v][0]; S.list = PLANS[v][1].slice(); S.auto = true; setMode('crew', 0, inC() ? S.view : v === 'imm' || v === 'walk' || v === 'lock' ? 'near' : 'rear', true); return; }
  if (k === 'new') { newCrew(v); }
}
