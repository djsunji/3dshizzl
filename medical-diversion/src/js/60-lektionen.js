// Lektionen: jede stellt Szene, Fall, Zeit und Kamera ein. Schritte macht der gemeinsame Rahmen (gemeinsam/rahmen.js).
const mTot = (k, m, cs, day) => Math.round(MD.divert(k, m, cs || 'arrest', day || 'clear').total), mFly = (k, m) => Math.round(MD.divert(k, m, 'arrest', 'clear').fly), mNm = (k, m) => Math.round(MD.divert(k, m, 'arrest', 'clear').d);
const LESSONS = [
  { g: 'The passenger' },
  { t: 'Who falls ill on board', s: 'Mostly harmless, rarely deadly', labels: ['Passenger 1C'],
    set: { mode: 'cab', cs: 'faint', view: 'help', t: 3, play: true },
    b: `<p>The passenger in 1C turns pale and slumps. A large study of 2022 and 2023 counted one medical event in about <b>212 flights</b>. Only <b>1.7 %</b> of the events led to a diversion.</p>
<p>The task is always the same: find the few cases where minutes count.</p>`,
    w: `<table class="tbl"><tr><th>Event</th><th>Share</th><th>Diverted</th></tr>${['faint', 'heart', 'stroke', 'arrest'].map(k => `<tr><td>${{ faint: 'Fainting', heart: 'Heart, chest pain', stroke: 'Suspected stroke', arrest: 'Cardiac arrest' }[k]}</td><td>${MD.CASE[k].share} %</td><td>${MD.CASE[k].div} %</td></tr>`).join('')}</table><p class="scrcap">Older study, 11,920 events, 2008 to 2010.</p>`,
    acts: [['t:5', 'Collapse'], ['t:22', 'Legs up'], ['t:44', 'Recovered'], ['view:all', 'Whole cabin']],
    x: 'The most common event is <b>fainting</b>. The rarest and most urgent one is <b>cardiac arrest</b>.',
    q: { q: 'Which statement about medical events on board is right?', a: ['Most end without a diversion', 'Most are cardiac arrests', 'Every one needs a landing', 'They happen on every second flight'], c: 0, why: 'About 1.7 % of the events lead to a diversion.' } },
  { t: 'Fainting', s: 'Too little blood in the brain', labels: ['Brain', 'Heart'],
    set: { mode: 'pat', cs: 'faint', fix: true, view: 'body', t: 0, play: true },
    b: `<p>Long sitting, warm air and little to drink: the blood stays in the legs and the brain runs short for a moment. The passenger loses consciousness but <b>keeps breathing</b>.</p>
<p>Lay them flat and <b>raise the legs</b>. The blood flows back and the brain lights up again.</p>`,
    acts: [['fix:0', 'Without help'], ['fix:1', 'Legs raised'], ['view:head', 'Brain'], ['view:body', 'Whole body']],
    x: 'Fainting (<b>syncope</b>): short loss of consciousness, normal breathing, quick recovery when lying down.',
    q: { q: 'Why do you raise the legs of a passenger who has fainted?', a: ['More blood flows back to the heart and brain', 'The heart stops for a moment', 'The lungs get more room', 'It lowers the blood pressure'], c: 0, why: 'The blood that has pooled in the legs returns to the circulation.' } },
  { t: 'Heart attack', s: 'A blocked artery', labels: ['Clot', 'Muscle without blood'],
    set: { mode: 'pat', cs: 'heart', fix: false, view: 'heart', t: 0, play: true },
    b: `<p>A clot closes an artery of the heart. Behind it the muscle gets no oxygen, and the dark area grows. The passenger is <b>awake</b> and complains of:</p>
<ul><li>pressure or pain in the chest, often into the arm or jaw</li><li>shortness of breath, cold sweat, nausea</li></ul>`,
    acts: [['t:6', 'At the start'], ['t:34', 'Later'], ['fix:1', 'Half upright, oxygen'], ['view:body', 'Whole body']],
    x: 'Heart attack: <b>awake, chest pain</b>. Let them rest half upright, fetch the AED just in case and call the ground doctor.',
    q: { q: 'What is the difference between a heart attack and cardiac arrest?', a: ['In a heart attack the heart still pumps', 'There is none', 'A heart attack is painless', 'In cardiac arrest the person is awake'], c: 0, why: 'A heart attack can turn into cardiac arrest at any time. That is why the AED is brought.' } },
  { t: 'Stroke', s: 'Face, arm, speech, time', labels: ['Dying area', 'Sinking arm'],
    set: { mode: 'pat', cs: 'stroke', fix: false, view: 'body', t: 0, play: true },
    b: `<p>A clot blocks an artery of the <b>brain</b>. One side of the body fails. Test it in a minute:</p>
<ul><li><b>Face:</b> smile, does one corner hang?</li><li><b>Arms:</b> lift both, does one sink?</li><li><b>Speech:</b> repeat a sentence, is it slurred?</li><li><b>Time:</b> when did it begin?</li></ul>`,
    acts: [['t:3', 'Arm test'], ['view:head', 'In the brain'], ['fix:1', 'Head raised, time noted'], ['view:body', 'Whole body']],
    x: '<b>FAST</b>: face, arm, speech, time. Nothing to eat or drink, because swallowing may fail.',
    q: { q: 'One arm of the passenger sinks and the speech is slurred. What do you write down first?', a: ['The time when it began', 'The booking number', 'The last meal', 'The cabin temperature'], c: 0, why: 'Treatment that dissolves or removes the clot depends on the time since the start.' } },
  { t: 'Cardiac arrest', s: 'The heart only quivers', labels: ['Quivering heart', 'Brain without oxygen'],
    set: { mode: 'pat', cs: 'arrest', fix: false, view: 'body', t: 0, play: true },
    b: `<p>In <b>ventricular fibrillation</b> the heart muscle quivers without order. No blood moves. After seconds the passenger is unconscious and does <b>not breathe normally</b>. Gasping is not breathing.</p>
<p>Compressions push blood to the brain. Compare the two buttons below.</p>`,
    acts: [['fix:0', 'Nobody helps'], ['fix:1', 'Compressions'], ['view:heart', 'The heart'], ['view:head', 'The brain']],
    x: '<b>Unresponsive and no normal breathing = cardiac arrest.</b> Start at once. Do not lose time looking for a pulse.',
    q: { q: 'A passenger is unresponsive and gasps now and then. What do you assume?', a: ['Cardiac arrest', 'Deep sleep', 'A faint', 'Hyperventilation'], c: 0, why: 'Gasping is common in the first minutes of cardiac arrest.' } },
  { t: 'Suspected infection', s: 'When fever is not alone', labels: ['Inflamed lungs'],
    set: { mode: 'pat', cs: 'infect', fix: false, view: 'heart', t: 0, play: true },
    b: `<p>Fever alone is common. It must be reported when another sign comes with it, for example:</p>
<ul><li>rash, stiff neck or confusion</li><li>difficult breathing or a persistent cough</li><li>persistent diarrhoea or vomiting</li><li>bleeding without an injury</li></ul>
<p>A <b>mask on the passenger</b> holds back the droplets.</p>`,
    acts: [['fix:0', 'Coughing'], ['fix:1', 'With a mask'], ['view:body', 'Whole body'], ['view:heart', 'Lungs']],
    x: '<b>Fever with a further sign</b> is a suspected communicable disease. The crew reports it before landing.',
    q: { q: 'Which passenger must be reported as a suspected case?', a: ['One with fever and a rash', 'One with a broken arm', 'One with fear of flying', 'One who sleeps'], c: 0, why: 'Fever together with a further sign points to a communicable disease.' } },
  { g: 'In the cabin' },
  { t: 'Three people, three jobs', s: 'Help, fetch, call', labels: ['First rescuer', 'Second crew member', 'Third crew member'],
    set: { mode: 'cab', cs: 'arrest', view: 'all', t: 5, play: true },
    b: `<p>The passenger in 1C collapses. Nobody works alone:</p>
<ul><li><b>First:</b> stays with the passenger, checks and starts.</li><li><b>Second:</b> brings AED, medical kit and oxygen.</li><li><b>Third:</b> calls the pilots, asks for a doctor, keeps the aisle free.</li></ul>
<p>The scene runs about four times as fast as reality. The clock shows the real time.</p>`,
    acts: [['at:check', 'Check'], ['at:help', 'Call for help'], ['at:cpr', 'Compressions'], ['at:tell', 'Call the pilots'], ['tab:cab', 'Do it yourself']],
    x: 'The first rescuer <b>never leaves the passenger</b>. All other tasks go to colleagues.',
    q: { q: 'What does the first cabin crew member do after calling for help?', a: ['Stays and starts resuscitation', 'Runs to the cockpit', 'Fetches the AED', 'Looks for a doctor in the cabin'], c: 0, why: 'Every task that can be done elsewhere is given to the others.' } },
  { t: 'Onto the floor', s: 'A seat is too soft', labels: ['Hard floor', 'First rescuer'],
    set: { mode: 'cab', cs: 'arrest', view: 'help', t: 17, play: true },
    b: `<p>On a seat the cushion gives way and the push is lost. The passenger must lie on the <b>floor</b>, within seconds.</p>
<p>Next to the door there is space on both sides. In the middle of the cabin the rescuer kneels in the leg space of the aisle seat, or from behind the head.</p>`,
    acts: [['at:floor', 'Lift down'], ['at:cpr', 'Kneel beside'], ['view:all', 'Where is space?'], ['view:help', 'Close']],
    x: 'Move to a place with space only if it takes <b>seconds</b>. Otherwise start in the aisle.',
    q: { q: 'Why is a passenger in cardiac arrest laid on the floor?', a: ['Compressions need a hard surface', 'It is warmer there', 'The oxygen is better there', 'Other passengers see less'], c: 0, why: 'A soft seat takes up the push, and the chest is not pressed deep enough.' } },
  { t: 'Compressions', s: '100 to 120 a minute, 5 to 6 cm', labels: ['Middle of the chest'],
    set: { mode: 'cab', cs: 'arrest', view: 'cpr', t: 28, play: true },
    b: `<p>Hands on the middle of the chest, arms straight, <b>5 to 6 cm deep</b>, 100 to 120 a minute. Let the chest come up fully after each push.</p>
<p>Trained rescuers give <b>30 compressions, then 2 breaths</b>. Change about every two minutes, because the pressure drops when you get tired.</p>`,
    acts: [['at:cpr', 'Start'], ['view:cpr', 'From the side'], ['view:top', 'From above'], ['view:help', 'The team']],
    x: '<b>30:2</b>, 100 to 120 per minute, at least 5 cm and not more than 6 cm. Keep pauses short.',
    q: { q: 'Which values are right for an adult?', a: ['100 to 120 per minute, 5 to 6 cm', '60 to 80 per minute, 3 cm', '150 per minute, 8 cm', '100 per minute, 2 cm'], c: 0, why: 'These are the values of the European Resuscitation Council.' } },
  { t: 'The AED', s: 'Pads on, hands off, shock', labels: ['AED', 'Pad'],
    set: { mode: 'cab', cs: 'arrest', view: 'cpr', t: 33, play: true },
    b: `<p>One pad goes below the right collarbone, the other on the left side below the armpit. The current must pass <b>through the heart</b>. The AED speaks and decides by itself:</p>
<ul><li><b>Analysis:</b> nobody touches the passenger.</li><li><b>Shock:</b> only if the heart quivers.</li><li><b>After that:</b> compressions at once.</li></ul>`,
    acts: [['at:aed', 'Attach pads'], ['shock:-3', 'Analysis'], ['shock:-0.5', 'Shock'], ['shock:4', 'Pulse is back']],
    x: 'EASA recommends an AED (<b>SIB 2018-03</b>) on aircraft with cabin crew that carry at least 30 passengers. It is not required by CAT.IDE.',
    q: { q: 'What do you do right after the shock?', a: ['Go on with compressions', 'Wait two minutes', 'Remove the pads', 'Sit the passenger up'], c: 0, why: 'The heart needs help until it beats on its own. The AED tells you when it analyses again.' } },
  { t: 'Every minute counts', s: 'Without help the chance falls fast', labels: ['Chance of survival'],
    set: { mode: 'cab', cs: 'arrest', late: 60, view: 'help', t: 20, play: true },
    b: `<p>Here everybody waits. Without compressions the chance of survival falls by roughly <b>5 to 10 % per minute</b>, with compressions only by about 3 to 4 %.</p>
<p>Watch the value next to the passenger. Compare it with a crew that starts at once, and with a crew without an AED.</p>`,
    acts: [['late:0', 'Start at once'], ['late:60', 'Start 4 min later'], ['skip:aed', 'Without an AED'], ['tab:cab', 'Do it yourself']],
    x: 'Compressions <b>buy time</b>. The shock <b>ends</b> the fibrillation. Both are needed.',
    q: { q: 'What do compressions alone achieve in ventricular fibrillation?', a: ['They keep some blood flowing to the brain', 'They end the fibrillation', 'They replace the hospital', 'They have no effect'], c: 0, why: 'Only the electric shock can restore the rhythm.' } },
  { t: 'Kits and oxygen', s: 'What is on board', labels: ['Emergency medical kit', 'Oxygen'],
    set: { mode: 'cab', cs: 'heart', view: 'help', t: 27, play: true },
    b: `<p>The passenger is awake with chest pain. The crew brings oxygen and the kits.</p>
<ul><li><b>First-aid kit:</b> every aeroplane, everybody may use it.</li><li><b>Emergency medical kit:</b> contains drugs, only for qualified persons.</li><li><b>First-aid oxygen:</b> for passengers who need it after a decompression.</li></ul>`,
    w: `<table class="tbl"><tr><th>Seats</th><th>First-aid kits</th></tr>${[['0 to 100', 1], ['101 to 200', 2], ['201 to 300', 3], ['301 to 400', 4], ['401 to 500', 5], ['501 or more', 6]].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`,
    acts: [['t:19', 'Bringing it'], ['t:27', 'Oxygen on'], ['t:40', 'Kit open'], ['view:all', 'Cabin']],
    x: 'Emergency medical kit: required with <b>more than 30 seats</b> if a point on the route is <b>more than 60 minutes</b> from qualified medical help (CAT.IDE.A.225).',
    q: { q: 'Who may use the drugs in the emergency medical kit?', a: ['Appropriately qualified persons', 'Every cabin crew member', 'Only the commander', 'The passenger alone'], c: 0, why: 'The commander ensures that only qualified persons administer them.' } },
  { t: 'Is there a doctor on board?', s: 'Helper, not commander', labels: ['Doctor'],
    set: { mode: 'cab', cs: 'heart', view: 'help', t: 30, play: true },
    b: `<p>In about half of the events of one study a doctor among the passengers helped. The crew asks for the <b>profession and an identity card</b> and offers the kit.</p>
<p>The doctor examines and advises. The crew keeps its tasks, and the decision about the flight stays with the commander.</p>`,
    acts: [['t:28', 'Announcement'], ['t:34', 'The doctor comes'], ['t:40', 'Examination'], ['view:all', 'Cabin']],
    x: 'Doctors on board and on the ground <b>advise</b>. The <b>commander decides</b>.',
    q: { q: 'A doctor among the passengers demands an immediate landing. Who decides?', a: ['The commander', 'The doctor', 'The purser', 'The passenger'], c: 0, why: 'The commander weighs the advice against fuel, weather, runway and the safety of all.' } },
  { t: 'Keep two metres', s: 'Mask, distance, one helper', labels: ['Mask', '2 m'],
    set: { mode: 'cab', cs: 'infect', view: 'all', t: 8, play: true },
    b: `<p>The passenger coughs and has a fever and a rash. The crew limits the contact:</p>
<ul><li>A mask for the passenger, one for the helper.</li><li><b>One</b> crew member looks after them.</li><li>If possible, about 2 m distance and a separate lavatory.</li><li>Note who sits nearby, for the health authority.</li></ul>`,
    acts: [['t:15', 'Masks'], ['t:23', 'Call the pilots'], ['t:32', 'Distance'], ['view:help', 'Close']],
    x: 'IATA and WHO: <b>one designated crew member</b>, a mask for the ill passenger, gloves and hand hygiene.',
    q: { q: 'How many crew members should care for a passenger with a suspected infection?', a: ['One designated member', 'All in turn', 'None', 'Only the pilots'], c: 0, why: 'Fewer contacts mean fewer people who can be infected.' } },
  { g: 'In the cockpit' },
  { t: 'The first call', s: 'Who, what, since when', labels: ['Captain'],
    set: { mode: 'deck', view: 'crew', t: 2, play: true },
    b: `<p>The interphone rings. A good report is short and answers four questions:</p>
<ul><li><b>Who?</b> Age, sex, seat.</li><li><b>What?</b> Conscious? Breathing? Pain?</li><li><b>Since when?</b></li><li><b>What is being done?</b></li></ul>`,
    acts: [['t:3', 'The call'], ['view:capt', 'Captain'], ['view:view', 'Between the pilots']],
    x: 'The same facts go on to the ground doctor and to ATC: <b>symptoms, age, sex, seat, action taken</b>.',
    q: { q: 'Which information helps the pilots most in the first report?', a: ['Conscious, breathing, since when, what is done', 'Name and nationality', 'Frequent flyer number', 'What was served'], c: 0, why: 'With these facts the pilots and the ground doctor can judge the urgency.' } },
  { t: 'One flies, one talks', s: 'Split the work', labels: ['Talks', 'Flies'],
    set: { mode: 'deck', view: 'crew', t: 16, play: true },
    b: `<p>Cabin, doctor, operator and ATC all want to talk at once. So the pilots split up: one <b>flies and works with ATC</b>, the other one deals with the <b>cabin and the doctor</b>.</p>
<p>Real diversions show the danger: a rushed descent, a fast approach, a heavy landing.</p>`,
    acts: [['t:17', 'Hand over control'], ['t:28', 'Ground doctor'], ['t:42', 'Compare aerodromes'], ['view:view', 'Between the pilots']],
    x: '<b>Fly, navigate, communicate.</b> A sick passenger is never a reason for an unstable approach.',
    q: { q: 'What is the first duty of the pilot flying during a medical event?', a: ['To fly the aircraft', 'To treat the passenger', 'To inform the press', 'To find a doctor'], c: 0, why: 'The safety of everybody on board comes first.' } },
  { t: 'The doctor on the ground', s: 'A second opinion by satellite', labels: ['Talks'],
    set: { mode: 'deck', view: 'capt', t: 27, play: true },
    b: `<p>Many operators have a contract with a medical service. It can be reached by <b>satellite phone, ACARS or HF</b>, day and night.</p>
<p>The doctors there know what is in the kit and which aerodrome has a suitable hospital. They recommend. They do not order.</p>`,
    acts: [['t:28', 'Call'], ['t:42', 'Compare aerodromes'], ['view:crew', 'Both pilots']],
    x: 'Ground medical service: <b>advice</b> on treatment, urgency and suitable aerodrome.',
    q: { q: 'What does a ground medical service do?', a: ['It advises the crew on treatment and diversion', 'It gives the landing clearance', 'It orders the diversion', 'It replaces the cabin crew'], c: 0, why: 'The commander remains responsible for the flight.' } },
  { t: 'PAN PAN, not MAYDAY', s: 'Urgency signal for a sick passenger', labels: ['Talks'],
    set: { mode: 'deck', view: 'capt', t: 52, play: true },
    b: `<p>The safety of <b>a person on board</b> is concerned, but the aircraft is not in danger. That is urgency: <b>PAN PAN</b>, three times.</p>
<p>Then the station called, the call sign, the nature of the problem, your intentions, position with level and heading, and other useful information.</p>
<p><b>PAN PAN MEDICAL</b> means something else: a medical transport protected by the Geneva Conventions.</p>`,
    acts: [['t:53', 'The call to ATC'], ['t:68', 'Order the ambulance'], ['view:crew', 'Both pilots'], ['tab:deck', 'Put the call in order']],
    x: '<b>Distress:</b> serious and imminent danger, immediate assistance. <b>Urgency:</b> safety of an aircraft or a person, no immediate assistance (SERA.14095).',
    q: { q: 'Which call fits a passenger with a suspected stroke?', a: ['PAN PAN, PAN PAN, PAN PAN', 'PAN PAN MEDICAL', 'MAYDAY, MAYDAY, MAYDAY', 'SECURITE, SECURITE, SECURITE'], c: 0, why: 'It is urgency. PAN PAN MEDICAL is kept for protected medical transports.' } },
  { t: 'Reporting an infection', s: 'The message goes ahead', labels: ['Lisbon'],
    set: { mode: 'map', cs: 'infect', m: 95, day: 'clear', sel: 'LPPT', view: 'all', t: 0, play: true },
    b: `<p>The passenger is stable, so the flight goes on. The pilots tell ATC as soon as possible, and ATC passes the report to Lisbon, where the <b>health authority</b> is informed. It contains:</p>
<ul><li>aircraft identification</li><li>departure, destination, estimated time of arrival</li><li>number of persons on board</li><li>number of suspected cases</li><li>nature of the risk, if known</li></ul>`,
    acts: [['view:all', 'Whole route'], ['view:near', 'The aircraft'], ['sel:LPPT', 'On to Lisbon']],
    x: 'PANS-ATM 16.6: the crew informs the <b>ATS unit</b> promptly. It forwards the report to the destination.',
    q: { q: 'Whom does the crew inform in flight about a suspected communicable disease?', a: ['The ATS unit they are in contact with', 'Only the hospital', 'The embassy', 'Nobody, only after landing'], c: 0, why: 'ATS forwards the message to the unit at the destination.' } },
  { g: 'Where to land' },
  { t: 'Near is not faster', s: 'First you must come down', labels: ['Toulouse', 'Reach of the descent'],
    set: { mode: 'map', cs: 'arrest', m: 60, day: 'clear', sel: 'LFBO', view: 'near', t: 0, play: true },
    b: `<p>From flight level 360 a fast descent takes about <b>120 NM and 22 minutes</b>. The white circle shows this distance.</p>
<p>Every aerodrome inside it is reached at nearly the same time. Toulouse is ${mNm('LFBO', 60)} NM away and Bordeaux ${mNm('LFBD', 60)} NM: ${mFly('LFBO', 60)} and ${mFly('LFBD', 60)} minutes. The closer one only needs a detour to lose height.</p>`,
    acts: [['sel:LFBO', 'Toulouse'], ['sel:LFBD', 'Bordeaux'], ['sel:LFBP', 'Pau'], ['view:all', 'Whole route']],
    x: 'Rule of thumb: height in thousands of feet × 3 gives the <b>descent distance in NM</b>. 36 × 3 = 108 NM.',
    q: { q: 'You cruise at FL 360 and pass directly over an aerodrome. How long does it take to land there?', a: ['About 20 minutes', 'About 5 minutes', 'About 1 hour', 'About 2 minutes'], c: 0, why: 'The height must be lost first. An aerodrome 100 NM ahead is just as fast.' } },
  { t: 'The right hospital', s: 'Count to the hospital door', labels: ['Bilbao', 'San Sebastian'],
    set: { mode: 'map', cs: 'heart', m: 75, day: 'clear', sel: 'LEBB', view: 'near', t: 0, play: true },
    b: `<p>Each column adds up the minutes: <b>blue</b> flight, <b>grey</b> hand-over, <b>orange</b> road. Dark orange is a second journey, because the small hospital cannot treat a heart attack.</p>
<p>Pau ends after ${mTot('LFBP', 75, 'heart')} minutes, Bilbao after ${mTot('LEBB', 75, 'heart')}. Hospitals and road times here are examples.</p>`,
    acts: [['sel:LEBB', 'Bilbao'], ['sel:LFBP', 'Pau'], ['sel:LFBO', 'Toulouse'], ['view:side', 'Compare columns']],
    x: 'What counts is the time to <b>definitive treatment</b>, not the time to the runway.',
    q: { q: 'Two aerodromes: A is reached 5 minutes earlier, B has a heart centre next to it. Which one for a heart attack?', a: ['B, the total time is shorter', 'A, the runway counts', 'Neither, continue', 'The one with the longer runway'], c: 0, why: 'The transfer from a small hospital costs far more than 5 minutes.' } },
  { t: 'Suitable or not', s: 'Weather, runway, opening hours', labels: ['Toulouse', 'Clermont-Ferrand'],
    set: { mode: 'map', cs: 'heart', m: 60, day: 'fog', sel: 'LFLC', view: 'near', t: 0, play: true },
    b: `<p>Now fog lies in the valley of the Garonne. Toulouse and Bordeaux are below minima. The best aerodrome is suddenly <b>behind</b> the aircraft.</p>
<ul><li>Is the weather above the minima?</li><li>Is the runway long enough?</li><li>Is it open, with stairs and an ambulance?</li></ul>`,
    acts: [['day:clear', 'Clear'], ['day:fog', 'Fog'], ['day:storm', 'Storms'], ['day:night', 'Night'], ['view:all', 'Whole route']],
    x: 'An urgent case does not change the <b>landing minima</b>. An aerodrome in fog or thunderstorms helps nobody.',
    q: { q: 'What makes an aerodrome unsuitable for the diversion?', a: ['Weather below minima', 'A long taxiway', 'A foreign language', 'A second runway'], c: 0, why: 'You must be able to land there safely.' } },
  { t: 'Too heavy to land?', s: 'Early in the flight', labels: ['Zurich', 'Geneva'],
    set: { mode: 'map', cs: 'arrest', m: 20, day: 'clear', sel: 'LSGG', view: 'near', t: 0, play: true },
    b: `<p>Twenty minutes after take-off the aircraft weighs ${MD.mass(20).toFixed(1)} t. The maximum landing weight is <b>${MD.MLW} t</b>, and the A321neo has no fuel dump system.</p>
<p>The commander may land <b>overweight</b> when time matters. Then: checklist, long runway, gentle touchdown, and an inspection by the engineers.</p>`,
    acts: [['sel:LSGG', 'Geneva'], ['sel:LSZH', 'Back to Zurich'], ['m:40', '40 min after take-off'], ['m:20', '20 min after take-off']],
    x: 'Overweight landing: allowed when the <b>commander</b> considers it the safer way. An inspection follows.',
    q: { q: 'What is required after an overweight landing?', a: ['An inspection of the aircraft', 'A new licence', 'Nothing', 'Draining all the fuel'], c: 0, why: 'Structure and landing gear are checked according to the maintenance manual.' } },
  { t: 'When you fly on', s: 'A diversion has risks too', labels: ['Lisbon'],
    set: { mode: 'map', cs: 'faint', m: 60, day: 'clear', sel: 'LPPT', view: 'all', t: 0, play: true },
    b: `<p>The passenger has recovered, and the ground doctor agrees: continue. An unfamiliar aerodrome, a rushed descent and a heavy landing are risks for everybody.</p>
<p>Also when a resuscitation has been <b>ended without success</b> there is no medical reason to divert. The operator says what to do.</p>`,
    acts: [['cs:faint', 'Recovered'], ['cs:dead', 'Resuscitation ended'], ['cs:arrest', 'Pulse is back'], ['tab:map', 'Decide yourself']],
    x: 'If the pulse <b>returns</b>, divert early. If the resuscitation has been <b>ended</b>, there is no medical need to divert (ERC 2025).',
    q: { q: 'The resuscitation was ended after 40 minutes without success. What about the diversion?', a: ['There is no medical reason for it', 'It is mandatory', 'Declare MAYDAY and land', 'Return to the departure aerodrome'], c: 0, why: 'The European Resuscitation Council says so. The rules of the operator apply.' } },
  { t: 'Hand over', s: 'Ready at the right door', labels: ['Paramedics', 'Ambulance'],
    set: { mode: 'cab', cs: 'arrest', view: 'stand', at: 'land', t: 0, play: true },
    b: `<p>The ambulance is at the stand because the pilots ordered it early and named the <b>door</b>. The passengers stay seated and the aisle is free.</p>
<p>The crew hands over: what happened, when it began, number of shocks, drugs given. Used kits are replaced before the next flight.</p>`,
    acts: [['at:prep', 'Before landing'], ['at:land', 'Door open'], ['view:help', 'In the cabin'], ['view:stand', 'From outside']],
    x: 'Tell ATC and the operator early: <b>ambulance, door, stairs</b>. Afterwards the report of the event.',
    q: { q: 'What shortens the time on the ground most?', a: ['Ambulance and stairs ordered early', 'Letting all passengers off first', 'Taxiing very fast', 'Parking at a remote stand'], c: 0, why: 'The paramedics are at the right door when it opens.' } },
];
for (const l of LESSONS) if (l.w) l.w = l.b + l.w;                             // Text und Tabelle zusammen im ersten Schritt
const LESSON_LIST = LESSONS.filter(l => l.t); let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: $('#lessons'), items: LESSONS, key: 'medical-diversion-lessons', open: k => { curLes = k; setupLesson(k); }, act, isActive }); }
function setupLesson(k) {
  const s = LESSON_LIST[k].set; trainOff(); Object.assign(S, DEF, { st: {} }); for (const p of ['cs', 'fix', 'skip', 'late', 'm', 'day', 'sel']) if (s[p] !== undefined) S[p] = s[p];
  const t = s.at ? MD.plan({ skip: S.skip, late: S.late })[s.at] : s.t; setMode(s.mode, t, s.view, !!s.play);
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  return k === 'view' ? S.view === v : k === 'fix' ? S.fix === (v === '1') : k === 'late' ? S.late === +v && !S.skip : k === 'skip' ? S.skip === v : k === 'day' ? S.day === v : k === 'sel' ? S.sel === v : k === 'cs' ? S.cs === v : k === 'm' ? S.m === +v : false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); if (LES) LES.refresh(); return; }
  if (k === 't') { seek(+v, true); return; }
  if (k === 'shock') { seek(R.shock + +v, true); return; }
  if (k === 'at') { if (S.st[v] === undefined) return; if (v === 'land' && S.view !== 'stand') go('stand'); else if (v !== 'land' && S.view === 'stand') go('help'); seek(S.st[v] - 0.2, true); return; }
  if (k === 'fix') { S.fix = v === '1'; restart(S.fix && S.cs !== 'faint' ? 4 : S.cs === 'faint' ? 2 : 0); return; }
  if (k === 'late') { S.late = +v; S.skip = ''; S.auto = true; restart(6); return; }
  if (k === 'skip') { S.skip = v; S.late = 0; S.auto = true; restart(20); return; }
  if (k === 'cs') { S.cs = v; S.st = {}; S.auto = true; if (S.mode === 'map') { S.sel = v === 'faint' || v === 'dead' || v === 'infect' ? S.sel && curLesMap() ? 'LPPT' : '' : curLesMap() ? 'LFBO' : ''; } restart(S.mode === 'cab' ? 4 : 0); if (S.mode === 'pat') go(PATV[v]); return; }
  if (k === 'm') { S.m = +v; restart(0); if (S.view === 'near') go('near'); return; }
  if (k === 'day') { S.day = v; if (curLesMap()) S.sel = MD.rank(S.m, S.cs, v)[0].k; restart(0); lightMode(); if (S.view === 'near') go('near'); return; }
  if (k === 'sel') { S.sel = v; restart(0); if (S.view === 'near') go('near'); mapVerdict(); }
}
const PATV = { faint: 'body', heart: 'heart', stroke: 'body', arrest: 'body', infect: 'heart' }, curLesMap = () => S.tab !== 'map';
