// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Szene, Ereignis, Monat, Flug und Ansicht ein.
// Inhalt nach EASA-Lernzielen 022 (Flugdatenaufzeichnung) und 070 (Flight data monitoring), Quellen im README.
// Zahlen aus den Daten stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'The idea' },
  { t: 'Learning from normal flights', s: 'One year on one runway',
    set: { view: 'over', ev: 'any', yr: 0, rate: 2 }, labels: ['Runway 27'],
    b: `<p>Every line is one approach of an A321neo. Watch a whole year go by: <b><span data-v="nfl"></span></b> landings, and not a single accident. Most lines stay blue. A few turn yellow, orange or red.</p>
<ul><li><b>Flight data monitoring</b> (FDM) looks at the recorded data of <b>all</b> flights, also the uneventful ones.</li><li>Aim: see a danger while it is still small, and correct it before something happens.</li><li>So far <b><span data-v="sof"></span></b> flights have landed.</li></ul>`,
    acts: [['yr:0|view:over', 'Play the year'], ['only:1|yr:12', 'Only the events'], ['only:0|yr:12', 'All flights'], ['view:side', 'Side'], ['view:top', 'Map']],
    x: 'FDM is the proactive use of recorded data from routine flights to improve safety. It does not wait for an accident or incident.',
    q: { q: 'Which flights does an FDM programme analyse?', a: ['Routine flights, as many as possible', 'Only flights with an accident', 'Only flights reported by the crew', 'Only training flights'], c: 0, why: 'The value lies in the comparison of all normal flights.' } },
  { t: 'From sensor to recorder', s: 'Hundreds of values, all the time',
    set: { view: 'ac', hi: 'all' }, labels: ['Data unit', 'QAR', 'FDR', 'Engine data', 'Radio altimeter'],
    b: `<p>Look through the skin of the A321neo. Sensors all over the aircraft send their values to a <b>data unit</b> near the cockpit. It puts them in order and passes them on to the recorders.</p>
<ul><li>Speed, altitude, attitude, acceleration, engines, flaps, gear, controls, autopilot modes.</li><li>A modern airliner records hundreds of values, some of them several times a second.</li><li>The pilots do nothing. Recording runs by itself.</li></ul>`,
    acts: [['view:ac|hi:all', 'All lines'], ['view:ac|hi:qar', 'To the QAR'], ['view:ac|hi:fdr', 'To the FDR']],
    x: 'The data acquisition unit collects signals from sensors and systems, converts them and sends the same data stream to the recorders.',
    q: { q: 'What does the data acquisition unit do?', a: ['It collects and orders the signals for the recorders', 'It stores data in a crash-protected case', 'It records the voices in the cockpit', 'It judges the pilots'], c: 0, why: 'It stands between the sensors and the recorders.' } },
  { t: 'FDR and QAR', s: 'Two recorders, two jobs',
    set: { view: 'ac', hi: 'qar' }, labels: ['QAR', 'FDR'],
    b: `<p>Both can store the same values, but they serve different purposes.</p>
<ul><li><b>FDR</b> (orange, in the tail): protected against impact, fire and water. It is required by the rules and serves the accident investigation.</li><li><b>QAR</b> (blue, near the cockpit): the quick access recorder. It has no crash protection, but its data are easy to take out or are sent by mobile network after landing.</li><li>FDM normally uses the QAR. Older aircraft without one can use data read from the FDR.</li></ul>`,
    acts: [['view:ac|hi:qar', 'QAR'], ['view:ac|hi:fdr', 'FDR'], ['view:ac|hi:all', 'Both']],
    x: 'QAR: easy access, not crash-protected, not mandatory equipment. FDR: crash-protected, mandatory on large aeroplanes. Using the FDR for FDM must not harm its availability for an investigation.',
    q: { q: 'What is the main difference between a QAR and an FDR?', a: ['The QAR is not crash-protected but easy to read out', 'The QAR records only voices', 'The FDR stores only engine data', 'The QAR must survive fire and impact'], c: 0, why: 'The QAR is made for quick access, the FDR for survival.' } },
  { t: 'Who must do it', s: 'The line at 27 tonnes',
    set: { view: 'rule' }, labels: ['27,000 kg', 'Dash 8-400', 'Pilatus PC-24'],
    b: `<p>The red plane is the limit: an operator must have an FDM programme for its aeroplanes with a maximum take-off mass of <b>more than 27,000 kg</b>.</p>
<ul><li>The Dash 8-400 with 29.6 t is just above it. The PC-24 is far below.</li><li>The programme belongs to the operator's <b>management system</b>, next to reports, audits and risk assessment.</li><li>Below the limit FDM is voluntary, and many operators do it anyway.</li></ul>`,
    acts: [['view:rule', 'Mass limit'], ['view:ac|hi:all', 'A321neo'], ['view:office', 'Office']],
    x: 'ORO.AOC.130: FDM programme for aeroplanes with a maximum certificated take-off mass above 27,000 kg, integrated in the management system, non-punitive and with safeguards for the source of the data.',
    q: { q: 'For which aeroplanes must an EASA operator run an FDM programme?', a: ['Above 27,000 kg maximum take-off mass', 'Above 5,700 kg maximum take-off mass', 'Only above 100,000 kg', 'All aeroplanes with a turbine engine'], c: 0, why: 'The limit is 27,000 kg MCTOM.' } },
  { t: 'The way to the analyst', s: 'Old data help nobody',
    set: { view: 'office', hi: 'qar' }, labels: ['Analyst', 'Server'],
    b: `<p>After landing the data go to a server. Software checks every flight against a list of limits, and the <b>analyst</b> looks at what it finds.</p>
<ul><li>Data must come from most flights, and soon. A flight that is missing cannot warn.</li><li>New European guidance for 2028: large fleets should capture valid data from <b>80 %</b> of flights, fleets under 20 aeroplanes from 60 %.</li><li>80 % of the collected flights should be processed within <b>22 days</b>, and 80 % of significant events checked within <b>15 days</b>.</li></ul>`,
    acts: [['view:office', 'Office'], ['view:ac|hi:qar', 'Aircraft'], ['view:over|yr:0', 'What the software sees']],
    x: 'An FDM programme needs a data recovery strategy: enough flights and timely access. Gaps and broken sensors must be noticed.',
    q: { q: 'Why does it matter that data from most flights arrive?', a: ['Missing flights hide events and distort the rates', 'The FDR would otherwise stop', 'The crew needs them for the next flight', 'ATC checks them'], c: 0, why: 'You can only monitor what you receive.' } },

  { g: 'Finding events' },
  { t: 'Crossing a line', s: 'Exceedance detection',
    set: { view: 'graph', sel: 'fast', par: 'spd', from: ['h1000', -22], rate: 2 }, labels: ['Level 1', 'Level 3', 'Speed'],
    b: `<p>The wall behind the A321neo shows the recorded <b>speed</b>. The three lines are limits. The software searches each flight for values beyond a limit. That is <b>exceedance detection</b>.</p>
<ul><li>VAPP is 144 kt. Now the recording shows <b><span data-v="now"></span></b>.</li><li>Highest speed held for 3 s below 1,000 ft: <b><span data-v="pk"></span></b>. Result: <b><span data-v="lev"></span></b>.</li><li>Limits come from the flight manual, the operating procedures and good airmanship.</li></ul>`,
    acts: [['sel:fast|from:h1000,-22', 'Fast approach'], ['sel:good|from:h1000,-22', 'By the book'], ['view:graph', 'Graph'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'Exceedance (event) detection: software looks for deviations from flight manual limits, standard operating procedures and good airmanship.',
    q: { q: 'What is an exceedance in FDM?', a: ['A recorded value beyond a set limit', 'A flight with more passengers than planned', 'A missing recording', 'A delay of more than 15 minutes'], c: 0, why: 'The limit is set by the operator, the software finds the crossing.' } },
  { t: 'Three levels', s: 'Small, medium, large',
    set: { view: 'graph', sel: 'sink', par: 'vs', from: ['h1000', -12], rate: 2 }, labels: ['Level 1', 'Level 2', 'Level 3'],
    b: `<p>This crew dives back to the glide path. The wall shows the <b>sink rate</b>. Highest value held for 3 s: <b><span data-v="pk"></span></b>, <b><span data-v="lev"></span></b>.</p>
<ul><li><b>Level 1</b>, 1,100 ft/min here: a small deviation. It only goes into the statistics.</li><li><b>Level 2</b>, 1,200 ft/min: worth a look.</li><li><b>Level 3</b>, 1,500 ft/min: a serious deviation. It is examined, and the crew is asked in confidence.</li></ul>`,
    acts: [['sel:sink|par:vs|from:h1000,-12', 'Dive'], ['sel:fast|par:spd|from:h1000,-12', 'Fast'], ['sel:offs|par:loc|from:h1000,-12', 'Beside the line'], ['sel:thr|par:n1|from:h1000,0', 'Low thrust'], ['view:chase', 'Behind']],
    x: 'Severity levels are defined by the operator. A single level 1 event is no drama, but many of them are a message.',
    q: { q: 'What usually happens with one single level 1 event?', a: ['It is counted in the statistics', 'The crew loses its licence', 'The aircraft is grounded', 'The authority opens an investigation'], c: 0, why: 'Only the number of such events over time is interesting.' } },
  { t: 'Where the limit applies', s: 'The same speed, high and low',
    set: { view: 'graph', sel: 'good', par: 'spd', win: true, from: ['go', 8], rate: 4 }, labels: ['1,000 ft', 'Level 1', 'Level 3'],
    b: `<p>A flight by the book. At 6 NM it flies faster than any of the three limits, and that is normal there. The limits only apply <b>below 1,000 ft</b>.</p>
<ul><li>Choose <b>Everywhere</b>: now the same good flight is an event.</li><li>An event always has conditions: height, flap position, phase of flight.</li></ul>`,
    acts: [['win:1|from:go,8', 'Below 1,000 ft'], ['win:0|from:go,8', 'Everywhere'], ['view:graph', 'Graph'], ['view:chase', 'Behind']],
    x: 'An event definition consists of the value, the limit, the condition (phase, height, configuration) and the duration.',
    q: { q: 'A sink rate of 1,800 ft/min is recorded at 9,000 ft. Why is it no event "High rate of descent on approach"?', a: ['The event only applies close to the ground', 'The recorder is off at 9,000 ft', '1,800 ft/min is never allowed', 'The value is too short'], c: 0, why: 'In the descent such a rate is normal. The condition is missing.' } },
  { t: 'Long enough to count', s: 'Duration keeps out noise',
    set: { view: 'graph', sel: 'good', par: 'spd', gl: 'spike', dur: 3, from: ['h1000', -8], rate: 1 }, labels: ['Level 1', 'Level 3', 'Speed'],
    b: `<p>Two sharp peaks in the speed. An aircraft of 70 tonnes cannot gain 40 kt in half a second. It is a fault in the data. Result now: <b><span data-v="lev"></span></b>.</p>
<ul><li>With the condition <b>at least 3 seconds</b> the software ignores the peaks.</li><li>With <b>every sample</b> it reports an event that never happened.</li><li>Too long a duration would miss real but short events.</li></ul>`,
    acts: [['dur:3|from:h1000,-8', 'At least 3 s'], ['dur:0|from:h1000,-8', 'Every sample'], ['view:graph', 'Graph'], ['view:pilot', 'Pilot']],
    x: 'A minimum duration filters spikes and short gusts. It is part of the event definition.',
    q: { q: 'Why do many events need a minimum duration?', a: ['To filter out spikes and short disturbances', 'To save memory in the FDR', 'To give the crew time to react', 'Because the QAR records only every 3 s'], c: 0, why: 'A single wrong sample must not become an event.' } },
  { t: 'Where to set the limit', s: 'Too tight and too loose',
    set: { view: 'over', ev: 'spd', sh: 0, corr: false }, labels: ['Runway 27'],
    b: `<p>All flights of the year, checked for high approach speed. Level 1 begins at VAPP <b><span data-v="lim"></span></b>. Flights with an event: <b><span data-v="evn"></span></b> of <span data-v="nfl"></span>.</p>
<ul><li><b>Tight</b>: hundreds of events. Nobody can examine them, and the serious ones get lost.</li><li><b>Loose</b>: almost silence. Real problems stay hidden.</li><li>Limits are reviewed with experience.</li></ul>`,
    acts: [['sh:-9', 'Tight, +6 kt'], ['sh:0', 'Set, +15 kt'], ['sh:20', 'Loose, +35 kt'], ['only:1', 'Only the events'], ['only:0', 'All flights'], ['view:side', 'Side']],
    x: 'Limits set too tight create many nuisance events, limits set too loose hide risks. The operator adapts them to its operation.',
    q: { q: 'What is the drawback of very tight limits?', a: ['So many events that important ones are overlooked', 'No event is ever found', 'The recorder is damaged', 'The approach becomes unstable'], c: 0, why: 'The analyst drowns in events without meaning.' } },
  { t: 'Real or false?', s: 'The analyst validates',
    set: { view: 'graph', sel: 'good', par: 'spd', gl: 'freeze', dur: 3, from: ['h1000', -32], rate: 2 }, labels: ['Speed', 'Level 1', 'Level 3'],
    b: `<p>The software reports a high speed, <b><span data-v="lev"></span></b>. Look closely: the curve is <b>perfectly flat</b> for a long time and then jumps. The value was frozen, the aircraft had slowed down long before.</p>
<ul><li>Compare with other values: thrust, attitude, groundspeed.</li><li><b>Localizer bend</b>: another aircraft disturbs the beam. The needle swings, but the A321neo flies straight on.</li><li>False events are removed, and the cause is repaired.</li></ul>`,
    acts: [['gl:freeze|par:spd|sel:good|from:h1000,-32', 'Frozen value'], ['gl:bend|par:loc|sel:good|from:h500,-6', 'Localizer bend'], ['gl:|par:spd|sel:fast|from:h1000,-22', 'Real event'], ['view:graph', 'Graph'], ['view:chase', 'Behind']],
    x: 'Every significant event is validated before anyone draws conclusions: is it real, or a fault of sensor, recording or programming?',
    q: { q: 'A recorded value stays exactly the same for 25 s and then jumps. What is most likely?', a: ['Frozen data, a false event', 'Very precise flying', 'Severe turbulence', 'A change of runway'], c: 0, why: 'In flight every value moves a little. Perfectly flat lines are suspicious.' } },

  { g: 'Measuring all flights' },
  { t: 'What is normal?', s: 'The corridor of 90 percent',
    set: { view: 'side', ev: 'path', corr: true, ex: 8 }, labels: ['90 % of flights'],
    b: `<p>Events show only the edge. <b>All-flights measurement</b> takes a value from every flight, event or not. The light blue corridor holds 90 % of all flights, drawn with eight times the real deviation.</p>
<ul><li>This is how the airline really flies on this runway. No manual can tell you that.</li><li>What is normal can differ from what is written. That is worth a question.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:over', 'Overview'], ['ex:8', 'Deviation × 8'], ['ex:1', 'True size'], ['corr:1', 'Corridor on'], ['corr:0', 'Corridor off']],
    x: 'Three techniques: exceedance detection, all-flights measurement and statistics. All-flights measurement defines normal practice.',
    q: { q: 'What does all-flights measurement show that events do not?', a: ['The normal practice of the operation', 'The names of the crews', 'The cause of an accident', 'The weather forecast'], c: 0, why: 'It uses data from every flight, not only from those beyond a limit.' } },
  { t: 'Through one window', s: 'Every flight at 500 ft',
    set: { view: 'gate', ev: 'loc' }, labels: ['± 1 dot'],
    b: `<p>Every dot is one flight passing <b>500 ft</b>. The green frame is one dot of glide slope and localizer. Most hit the middle. In colour: flights with a localizer event higher up.</p>
<ul><li>A wide cloud: crews or autopilots fly less exactly.</li><li>A cloud beside the centre: something systematic, such as a wrong signal or a misleading procedure.</li></ul>`,
    acts: [['ev:loc', 'Localizer'], ['ev:path', 'Glide slope'], ['ev:any', 'Any event'], ['mon:0', 'Whole year'], ['mon:4', 'April'], ['mon:7', 'July']],
    x: 'Snapshots at fixed points (for example 1,000 ft, 500 ft, 50 ft, touchdown) make flights comparable.',
    q: { q: 'At 500 ft all flights to one runway lie a little left of the centre line. What does it suggest?', a: ['A systematic cause, for example the signal', 'That every pilot makes the same personal mistake', 'Pure chance', 'That the FDR is broken'], c: 0, why: 'A shift of all flights points to a common cause.' } },
  { t: 'Where do we touch down?', s: 'A pile of landings',
    set: { view: 'td', ev: 'td', yr: 0, rate: 2 }, labels: ['Level 1', 'Level 2', 'Level 3'],
    b: `<p>Every landing leaves a small block where the wheels touched. In the middle of the year the pile grows down the runway. Median: <b><span data-v="tmed"></span></b>. Only 5 % land beyond <b><span data-v="t95"></span></b>.</p>
<ul><li>The highest point shows the usual place.</li><li>The <b>tail</b> to the right side of the pile is the interesting part. There lie the long landings.</li><li>Tap a block to see its flight.</li></ul>`,
    acts: [['yr:0', 'Play the year'], ['mon:0|yr:12', 'Whole year'], ['mon:4|yr:12', 'April'], ['mon:7|yr:12', 'July'], ['mon:11|yr:12', 'November']],
    x: 'A distribution shows more than an average: the width and the tail tell how close the operation comes to the edge.',
    q: { q: 'Two airlines have the same average touchdown point. Airline B has a wider distribution. Which has more long landings?', a: ['Airline B', 'Airline A', 'Both the same', 'It cannot be answered'], c: 0, why: 'With the same middle, a wider spread puts more flights into the tail.' } },
  { t: 'Number or rate?', s: 'More flights, more events',
    set: { view: 'ridge', ev: 'any', base: 'num' }, labels: ['Jan', 'Jul', 'Dec'],
    b: `<p>The orange columns count flights with an event in each month. July has far more than January. But July also has <b>130</b> landings, January only <b>84</b>.</p>
<ul><li>Fair is the <b>rate</b>: events per 100 landings. January <b><span data-v="r1"></span></b>, July <b><span data-v="r7"></span></b>.</li><li>Here the rate rises as well. So the growth is real.</li></ul>`,
    acts: [['base:num', 'Number'], ['base:rate', 'Rate per 100'], ['ev:any', 'Any event'], ['ev:td', 'Long landings'], ['ev:loc', 'Localizer']],
    x: 'Rate = events ÷ flights, often per 100 or per 1,000 landings. Only rates can be compared between months, fleets and airports.',
    q: { q: 'Base X: 12 hard landings in 4,000 landings. Base Y: 6 in 1,000. Which has the higher rate?', a: ['Base Y, 6 per 1,000', 'Base X, 12 per 1,000', 'Both the same', 'Base X, 3 per 1,000'], c: 0, why: 'X has 3 per 1,000, Y has 6 per 1,000.' } },

  { g: 'Act and check' },
  { t: 'The slow drift', s: 'No alarm, and still a message',
    set: { view: 'ridge', ev: 'td', yr: 0, base: 'rate', rate: 2 }, labels: ['Apr', 'Jul', 'Median', 'Level 1', 'Level 2', 'Level 3'],
    b: `<p>Every hill is one month of touchdown points. From May the hills move down the runway. Median in April <b><span data-v="m4"></span></b>, in July <b><span data-v="m7"></span></b>.</p>
<ul><li>Long landings of <b>level 3</b> in the whole year: <b><span data-v="l3"></span></b>. No single flight raised the alarm.</li><li>Level 1 rose from <b><span data-v="t4"></span></b> to <b><span data-v="t7"></span></b> per 100 landings.</li><li>The hills also show it: the usual landing has changed.</li></ul>`,
    acts: [['yr:0', 'Play the year'], ['yr:12', 'Whole year'], ['view:ridge', 'Months'], ['view:td|mon:4|yr:12', 'April on the runway'], ['view:td|mon:7|yr:12', 'July on the runway']],
    x: 'Trends show a problem before serious events happen. Watch the median and the tail, not only the red events.',
    q: { q: 'The median touchdown point moves 150 m down the runway within three months, without any level 3 event. What is right?', a: ['Look for the cause now', 'Wait for the first level 3 event', 'Ignore it, all landings were legal', 'Raise the limits'], c: 0, why: 'The margin is shrinking for every flight. FDM is there to act early.' } },
  { t: 'Small things together', s: 'Precursors of an accident',
    set: { view: 'over', ev: 'comb', only: true }, labels: ['Runway 27', 'Level 1', 'Level 2', 'Level 3'],
    b: `<p>Accidents rarely have one cause. These lines are flights that were fast, steep or late with the flaps, <b>and then</b> landed long: <b><span data-v="evn"></span></b> in the year. Add a wet runway and a tailwind, and the runway ends too early.</p>
<ul><li>Such signs are called <b>precursors</b>.</li><li>FDM watches four areas above all: runway excursion, aircraft upset, collision with terrain, collision in the air.</li><li>Risk = how often × how serious.</li></ul>`,
    acts: [['ev:comb', 'Both together'], ['ev:td', 'Long landing'], ['ev:spd', 'Fast'], ['mon:0', 'Whole year'], ['mon:4', 'April'], ['mon:7', 'July'], ['view:td', 'Runway']],
    x: 'FDM events feed the risk assessment of the management system. Frequent small events can carry more risk than one large one.',
    q: { q: 'What is a precursor in FDM?', a: ['A small deviation that can be part of the chain to an accident', 'The first flight of the day', 'A warning by the authority', 'The recording before take-off'], c: 0, why: 'Finding precursors early allows the chain to be broken.' } },
  { t: 'Find the cause, not the culprit', s: 'Why did everyone land longer?',
    set: { view: 'side', ev: 'flap', mon: 7, only: false }, labels: ['Runway 27', 'Level 1', 'Level 2', 'Level 3'],
    b: `<p>Many crews on one runway changed at the same time. So it cannot be one bad pilot. The analyst compares the months: landing flaps were reached at <b><span data-v="f4"></span></b> in April and at <b><span data-v="f7"></span></b> in July.</p>
<ul><li>Answer: from May approach control asked for <b>160 kt until 4 NM</b>. The time to slow down became short.</li><li>Extra speed near the ground: <b><span data-v="s4"></span></b> in April, <b><span data-v="s7"></span></b> in July. The aircraft float further.</li></ul>`,
    acts: [['mon:4', 'April'], ['mon:7', 'July'], ['ev:flap', 'Late flaps'], ['ev:spd', 'Speed'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:td', 'Runway']],
    x: 'When many crews show the same deviation, look at procedures, training, ATC, airport and aircraft before you look at people.',
    q: { q: 'Many crews exceed the same limit on one runway, but nowhere else. Where do you look first?', a: ['At the procedure and conditions of that runway', 'At the pilot with the most events', 'At the FDR of one aircraft', 'At the passengers'], c: 0, why: 'A local cluster has a local cause.' } },
  { t: 'Did it work?', s: 'Measure after the change',
    set: { view: 'ridge', ev: 'td', yr: 12, base: 'rate' }, labels: ['Jul', 'Oct', 'Dec', 'Level 1', 'Level 2', 'Level 3'],
    b: `<p>The airline talked with approach control. Since October 160 kt has only been required until <b>5 NM</b>, and the crews were informed. The hills move back.</p>
<ul><li>Long landings: July <b><span data-v="t7"></span></b>, October <b><span data-v="t10"></span></b>, December <b><span data-v="t12"></span></b> per 100 landings.</li><li>The loop: <b>find</b>, assess, act, and <b>check</b> with the same data.</li><li>Without the last step nobody knows whether the action helped.</li></ul>`,
    acts: [['yr:0', 'Play the year'], ['yr:12', 'Whole year'], ['view:td|mon:7|yr:12', 'July'], ['view:td|mon:12|yr:12', 'December'], ['view:ridge|mon:0|yr:12', 'Months']],
    x: 'Steps of the programme: identify and quantify risks, assess them, act if they are unacceptable, and confirm by continued monitoring that the action works.',
    q: { q: 'What comes after a corrective action?', a: ['Continued monitoring to confirm the effect', 'Deleting all data', 'Publishing the names', 'Ending the programme'], c: 0, why: 'Only the next months of data show the effect.' } },

  { g: 'People and trust' },
  { t: 'No names', s: 'Protected data',
    set: { view: 'people', who: 0 }, labels: ['Analyst', 'Gatekeeper', 'Crew'],
    b: `<p>The analyst sees the flight, but not who flew it. The name is removed. Data are <b>de-identified</b>.</p>
<ul><li>Only a trusted person, often a pilot chosen with the crews, can connect the flight with the names. Many airlines call this person the <b>gatekeeper</b>.</li><li>A signed procedure says who may see what, and for how long data are kept.</li></ul>`,
    acts: [['view:people|who:0', 'Case arrives'], ['view:people|who:1', 'Gatekeeper asks the crew'], ['view:people|who:2', 'Crew answers']],
    x: 'The procedure for the protection of crew identity is signed by the management and the crew representatives. It covers access, retention, and when confidentiality may end.',
    q: { q: 'Who may normally connect an FDM event with the names of the crew?', a: ['Only the authorised persons named in the procedure', 'Every analyst and manager', 'The aerodrome operator', 'All pilots of the fleet'], c: 0, why: 'Access is limited to protect the source of the data.' } },
  { t: 'Not a punishment', s: 'Just culture',
    set: { view: 'people', who: 1 }, labels: ['Gatekeeper', 'Crew'],
    b: `<p>The gatekeeper talks to the crew in confidence. FDM is <b>non-punitive</b>: the aim is to learn, for example with extra training.</p>
<ul><li>If people fear punishment, they switch off, hide and keep quiet. Then the airline is blind.</li><li>There is a limit. For <b>gross negligence</b> or a significant continuing safety concern, the procedure may allow the protection to be lifted.</li></ul>`,
    acts: [['view:people|who:0', 'Case arrives'], ['view:people|who:1', 'Gatekeeper asks the crew'], ['view:people|who:2', 'Crew answers'], ['view:office', 'Office']],
    x: 'Just culture: honest errors are not punished, but gross negligence and wilful violations are not accepted.',
    q: { q: 'An FDM event shows an honest mistake in a landing. What fits the programme?', a: ['A confidential talk and training if useful', 'Immediate dismissal', 'Publishing the flight with names', 'A fine for the crew'], c: 0, why: 'The programme is non-punitive.' } },
  { t: 'What and why', s: 'Data and reports belong together',
    set: { view: 'people', who: 2 }, labels: ['Crew', 'Analyst'],
    b: `<p>The data show <b>what</b> happened: speed, height, touchdown. Only the crew can say <b>why</b>: ATC, workload, fatigue, a wasp in the cockpit.</p>
<ul><li>In our case the crews mentioned the 160 kt. That was the missing piece.</li><li>If FDM finds a serious incident that must be reported, the report has to follow. The recording does not replace it.</li><li>Feedback matters too: crews want to know what their data changed.</li></ul>`,
    acts: [['view:people|who:2', 'Crew answers'], ['view:people|who:1', 'Gatekeeper asks'], ['view:ridge|ev:td|mon:0|yr:12', 'What it changed']],
    x: 'FDM complements occurrence reporting. A detected event that must be reported under the mandatory system still needs a report.',
    q: { q: 'What can FDM data NOT tell the analyst?', a: ['Why the crew acted as it did', 'How fast the aircraft flew', 'Where it touched down', 'When the flaps were set'], c: 0, why: 'The reasons come from the crew report or the talk.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'fdm', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); syncCard(); } }); }
const mPk = (m, k) => FD.pk.slice(M0[m - 1], M0[m]).map(p => p[EI[k]]), pc1 = v => (Math.round(v * 10) / 10).toString();
// Spitzenwert und Stufe des gezeigten Flugs für die gewählte Messgrösse
function peakNow() { const P = PAR[S.par], h = RUNS.filter(q => q.hit), l = h.reduce((a, q) => Math.max(a, q.l), 0), e = EVT[EI[P.ev]], v = peaks(FL, GLX, S.dur)[EI[P.ev]]; return { l, v: P.ev === 'spd' ? Math.round(VAPP + v) + ' kt, VAPP + ' + Math.round(v) : P.sym ? v.toFixed(1) + ' dot' : fmt(e.k === 'vs' ? Math.round(v / 10) * 10 : v) + e.u }; }
function lesVal(k) {
  const med = (m, q) => fmt(pctl(mPk(m, q), 0.5)); let r;
  switch (k) {
    case 'nfl': return fmt(NFL); case 'sof': return fmt(yrN()); case 'evn': { let n = 0; for (let i = 0; i < NFL; i++) if (shown(i) && inEv(i, S.ev, S.sh)) n++; return fmt(n); }
    case 'now': return FL ? (S.ac.ph === 'roll' ? 'touchdown' : PAR[S.par].f(recV(S.ac, S.par))) : ''; case 'pk': return FL ? peakNow().v : ''; case 'lev': r = FL ? peakNow().l : 0; return r ? 'event, level ' + r : 'no event';
    case 'lim': return '+ ' + (EVT[0].lim[0] + S.sh) + ' kt'; case 'tmed': case 't95': { const v = []; for (let i = 0; i < NFL; i++) if (shown(i)) v.push(FD.pk[i][EI.td]); return v.length ? fmt(pctl(v, k === 'tmed' ? 0.5 : 0.95)) + ' m' : 'no landing yet'; }
    case 'r1': return pc1(monStat(0, 'any').r); case 'r7': return pc1(monStat(6, 'any').r); case 'm4': return med(4, 'td') + ' m'; case 'm7': return med(7, 'td') + ' m'; case 'l3': { const n = FD.pk.filter(p => p[EI.td] > EVT[EI.td].lim[2]).length; return n ? '' + n : 'none'; }
    case 't4': return pc1(monStat(3, 'td').r); case 't7': return pc1(monStat(6, 'td').r); case 't10': return pc1(monStat(9, 'td').r); case 't12': return pc1(monStat(11, 'td').r);
    case 'f4': return fmt(Math.round(pctl(mPk(4, 'flap'), 0.5) / 10) * 10) + ' ft'; case 'f7': return fmt(Math.round(pctl(mPk(7, 'flap'), 0.5) / 10) * 10) + ' ft'; case 's4': return '+' + Math.round(pctl(mPk(4, 'spd'), 0.5)) + ' kt'; case 's7': return '+' + Math.round(pctl(mPk(7, 'spd'), 0.5)) + ' kt';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; callT = 0; hitSaid = ''; const s = lessonItems[k].set || {}; quizOff(); trainOff(); Object.assign(S, DEF); S.pick = -1; for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  setView(s.view); if (S.sc === 'flight') startAt(...S.from); go(s.view); syncUi();
}
function setNight(n) { if (S.night === n) return; S.night = n; applyTheme(); }
function startAt(ph, dt) { S.from = [ph, dt || 0]; callT = 0; S.hold = 0; flight(); const p = FL.P[ph] === undefined ? 0 : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t; acUpdate(); placeAc(-1); }
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt
const NUM = { sh: 1, mon: 1, yr: 1, ex: 1, rate: 1, dur: 1, who: 1 }, BOOL = { corr: 1, only: 1, win: 1 }, valOf = (k, v) => (NUM[k] ? +v : BOOL[k] ? v === '1' : v);
function act(code) {
  callT = 0; hitSaid = '';
  let vw = null, fr = null; for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; } else { S[k] = valOf(k, v); if (k === 'ev') S.sh = 0; if (k === 'yr') S.hold = 0; } }
  if (vw && FLV[vw] === 'fleet' && !code.includes('mon:') && FLV[S.view] !== 'fleet') S.mon = 0;
  if (vw) setView(vw); if (S.sc === 'flight') { if (fr) startAt(...fr); else if (code.includes('sel:') || code.includes('gl:')) startAt(...S.from); } if (vw || fr) go(vw || S.view); S.play = true; syncUi();
}
function lesActive(code) { const L = code.split('|'); return L.every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'from') return L.length > 1; if (k === 'yr') return v === '0' ? S.yr < 12 : L.length > 1 ? true : S.yr >= 12; return S[k] === valOf(k, v); }); }
