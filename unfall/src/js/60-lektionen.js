// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'Flight recorders' },
  { t: 'Two orange boxes', s: 'FDR and CVR in the tail', labels: ['Flight data recorder', 'Cockpit voice recorder'],
    set: { mode: 'ac', view: 'tail', show: 'both', phase: 'flight' },
    b: `<p>The "black box" is <b>orange</b>, so it is easy to find in the wreckage. An airliner like this A321neo has two: the <b>flight data recorder</b> (FDR) and the <b>cockpit voice recorder</b> (CVR).</p><p>Both sit in the rear fuselage, because the tail usually takes the least damage.</p>
<ul><li>The <b>FDR</b> shows <b>what</b> the aircraft did.</li><li>The <b>CVR</b> helps to understand <b>why</b>.</li><li>Reflective stripes and an underwater locator beacon help the search.</li></ul>`,
    acts: [['view:tail', 'The recorders'], ['view:all', 'The whole aircraft'], ['rec:box', 'On the table']],
    x: 'Recorders are painted <b>orange or yellow</b>, carry reflective material and have an underwater locating device. They are installed as far aft as practicable.',
    q: { q: 'Why are the flight recorders usually installed in the rear of the aircraft?', a: ['The tail normally suffers the least damage in an accident', 'The electrical supply is located there', 'The crew can reach them there in flight', 'The aft position improves the centre of gravity'], c: 0, why: 'In most accidents the front takes the impact first and absorbs energy before it reaches the tail.' } },
  { t: 'The flight data recorder', s: 'From the sensor to the memory', labels: ['Pitot tube', 'Engine sensors', 'Landing gear', 'Control surfaces', 'Data unit', 'Flight data recorder'],
    set: { mode: 'ac', view: 'all', show: 'fdr', phase: 'flight' },
    b: `<p>Follow the blue lines. Sensors all over the aircraft send their values to a <b>data acquisition unit</b> in the avionics bay. It brings them into one digital format and sends the stream to the FDR in the tail.</p>
<ul><li>Flight path and speed, attitude, engine power, configuration.</li><li>Position of the controls <b>and</b> of the surfaces: what was ordered and what happened.</li><li>A modern airliner records many hundreds of values. The FDR keeps at least the last <b>25 hours</b>.</li></ul>`,
    acts: [['view:nose', 'Data unit'], ['view:eng', 'Engine sensors'], ['view:tail', 'Recorder'], ['view:all', 'All']],
    x: 'FDR for aeroplanes: at least the last <b>25 hours</b>. Parameters must be enough to determine flight path, speed, attitude, engine power, configuration and operation.',
    q: { q: 'For how long must the flight data recorder of a large aeroplane keep its data, as a minimum?', a: ['25 hours', '2 hours', '30 minutes', '10 hours'], c: 0, why: 'At least the last 25 hours of operation. The 2 hours belong to the cockpit voice recorder of older aircraft.' } },
  { t: 'The cockpit voice recorder', s: 'Four channels from the flight deck', labels: ['Boom microphone', 'Area microphone', 'Cockpit voice recorder'],
    set: { mode: 'ac', view: 'deck', show: 'cvr', phase: 'flight' },
    b: `<p>The CVR stores <b>four separate channels</b>: the headset of each pilot, the third seat with the public address, and the <b>area microphone</b> in the overhead panel.</p>
<ul><li>Radio and interphone, speech on the flight deck, voice and audio signals in the headsets.</li><li>The area microphone also hears sounds: switches, warnings, engines, rain, an impact.</li><li>From the sound of the fan alone, analysts can calculate the engine speed.</li></ul>`,
    acts: [['view:deck', 'Flight deck'], ['view:all', 'To the tail'], ['view:tail', 'Recorder']],
    x: 'The CVR records radio, interphone, aural environment of the flight crew compartment (including boom microphones) and navigation aid identifications in the headset.',
    q: { q: 'Which of these is recorded by the cockpit voice recorder?', a: ['Warnings and other sounds heard on the flight deck', 'Conversations of passengers in the cabin', 'Control surface positions', 'The vertical acceleration'], c: 0, why: 'The cockpit area microphone picks up the aural environment of the flight deck. The other values belong to the FDR or are not recorded.' } },
  { t: 'When they record', s: 'Start and stop without the crew', labels: ['Flight data recorder', 'Cockpit voice recorder'],
    set: { mode: 'ac', view: 'tail', show: 'both', phase: 'start' },
    b: `<p>Nobody has to switch the recorders on. They must start <b>before the aircraft can move under its own power</b> and stop only when it can no longer do so.</p>
<ul><li>A320 family: on for 5 minutes after electrical power, then from the <b>first engine start</b> until 5 minutes after the last engine shutdown.</li><li>In flight they always run.</li><li>The crew cannot delete the FDR. CVR ERASE works only on the ground with the parking brake set.</li></ul>`,
    acts: [['phase:power', 'Power on'], ['phase:start', 'First engine'], ['phase:flight', 'In flight'], ['phase:down', 'Engines off'], ['phase:off', '5 min later']],
    x: 'The FDR starts to record <b>before</b> the aeroplane is capable of moving under its own power and stops <b>after</b> it is no longer capable of doing so. The CVR should also cover the checks before engine start, if power is available.',
    q: { q: 'When must the flight data recorder start to record automatically?', a: ['Before the aeroplane is capable of moving under its own power', 'When the aircraft becomes airborne', 'When take-off power is set', 'When the crew switches it on before taxiing'], c: 0, why: 'Start and stop are automatic: before moving under own power until no longer able to do so.' } },
  { t: 'An endless loop', s: '30 minutes, 2 hours or 25 hours', labels: ['Accident', 'Write head'],
    set: { mode: 'rec', rec: 'loop', view: 'front', cap: 2, after: 1 },
    b: `<p>The memory is a <b>ring</b>. When it is full, the newest data overwrite the oldest. The red part is the event, and it moves towards the write head with every hour that the recorder keeps running.</p>
<ul><li>Old CVRs kept only 30 minutes, later ones 2 hours.</li><li>Aeroplanes above 27,000 kg with a first certificate of airworthiness from <b>1 January 2021</b> need <b>25 hours</b>.</li><li>Try it: the event happens in the cruise and the aircraft flies on for 4 hours.</li></ul>`,
    acts: [['cap:0.5', '30 minutes'], ['cap:2', '2 hours'], ['cap:25', '25 hours'], ['after:1', 'Stops after 1 h'], ['after:4', 'Runs 4 h more']],
    x: 'CVR: <b>25 h</b> for MCTOM above 27,000 kg and first CofA on or after 1 January 2021, otherwise 2 h (older rules: 30 min).',
    q: { q: 'A serious incident happens in the cruise and the flight continues for 4 hours. The CVR stores 2 hours. What is on it at the gate?', a: ['Only the last 2 hours, the event is overwritten', 'The event, because warnings are protected', 'The complete flight', 'Only the event and the landing'], c: 0, why: 'The memory is an endless loop. Everything older than its capacity is overwritten.' } },
  { t: 'After the event: keep the data', s: 'What the crew and the operator do', labels: ['Flight data recorder', 'Cockpit voice recorder'],
    set: { mode: 'ac', view: 'tail', show: 'both', phase: 'down' },
    b: `<p>The aircraft is on stand after a serious incident. The recorders still run and overwrite the oldest data. The crew must <b>deactivate them immediately after the flight</b>, normally with the circuit breakers and the help of maintenance.</p>
<ul><li>Do not switch them on again before the investigators agree.</li><li>Never erase on purpose.</li><li>The operator keeps the original recordings for <b>60 days</b>, or longer if the authority says so.</li></ul>`,
    acts: [['phase:down', 'Still recording'], ['phase:off', 'Deactivated'], ['cap:2', 'Look at the loop']],
    x: 'After an accident or serious incident: preserve the recordings for <b>60 days</b>. Recorders are deactivated after the flight and not reactivated before the authority agrees.',
    q: { q: 'For how long must the operator preserve the original recordings after an accident, unless the authority directs otherwise?', a: ['60 days', '30 days', '24 hours', '12 months'], c: 0, why: 'CAT.GEN.MPA.195: 60 days, or longer if the investigating authority directs it.' } },
  { g: 'Built to survive' },
  { t: 'Inside the box', s: 'Armour, insulation, memory', labels: ['Memory boards', 'Heat insulation', 'Steel armour', 'Locator beacon', 'Electronics'],
    set: { mode: 'rec', rec: 'box', view: 'front', ex: 1 },
    b: `<p>Only one part has to survive: the round <b>crash-protected memory</b>. It has steel armour outside, a thick layer of heat insulation, and the memory chips in the middle.</p>
<ul><li>The electronics in front may be destroyed. The chips can be read without them.</li><li>The cylinder at the end is the <b>underwater locator beacon</b>.</li><li>"DO NOT OPEN" is written in English and French.</li></ul>`,
    acts: [['ex:0', 'Closed'], ['ex:0.5', 'Half open'], ['ex:1', 'Exploded'], ['view:mem', 'The memory']],
    x: 'Modern recorders are <b>solid state</b>: no tape, no moving parts. Only the memory module is crash-protected.',
    q: { q: 'Which part of a modern flight recorder is protected against impact and fire?', a: ['The memory module', 'The whole housing', 'The interface electronics', 'The connector and its cables'], c: 0, why: 'The data are in the memory module. The rest may be lost.' } },
  { t: 'Impact', s: '3,400 g, a steel point and a press', labels: ['Memory unit', '227 kg', 'Honeycomb'],
    set: { mode: 'rec', rec: 'test', test: 'shock', view: 'front', t: 0, play: true },
    b: `<p>Before a recorder is approved, its memory unit has to pass a series of tests, one after the other. First it is fired against a target: <b>3,400 g</b> for 6.5 milliseconds.</p>
<ul><li><b>Penetration:</b> 227 kg fall from 3 m onto a point of 6 mm.</li><li><b>Static crush:</b> 22.7 kN, the weight of a car and a half, for 5 minutes on every axis.</li></ul>`,
    acts: [['test:shock', 'Impact shock'], ['test:pin', 'Penetration'], ['test:crush', 'Static crush'], ['t:0', 'Run it again']],
    x: 'You do not need all the numbers. Remember the kinds of protection: <b>impact, penetration, crush, fire, deep sea pressure, sea water</b>.',
    q: { q: 'Against which loads is the memory of a flight recorder tested?', a: ['Impact, penetration, crush, fire and deep sea pressure', 'Impact only', 'Fire and lightning only', 'Vibration and cosmic radiation only'], c: 0, why: 'The tests follow each other on the same unit, as in a real accident.' } },
  { t: 'Fire', s: '1,100 °C for one hour', labels: ['Memory unit'],
    set: { mode: 'rec', rec: 'test', test: 'fire', view: 'front', t: 0, play: true },
    b: `<p>After a crash fuel burns. The memory unit stands in flames of <b>1,100 °C for 60 minutes</b>, all around. The steel glows, but the insulation keeps the chips cool enough.</p>
<ul><li>A second test copies a smouldering fire: <b>260 °C for 10 hours</b>.</li><li>Long fires at medium heat can be worse than a short hot one, because the heat has time to reach the inside.</li></ul>`,
    acts: [['t:0', 'From the start'], ['t:8', 'After 30 minutes'], ['t:13', 'Fire out']],
    x: 'High temperature fire: <b>1,100 °C for 60 minutes</b>. Low temperature fire: 260 °C for 10 hours.',
    q: { q: 'Which high temperature fire must the memory of a modern flight recorder survive?', a: ['1,100 °C for 60 minutes', '500 °C for 10 minutes', '260 °C for 10 minutes', '2,000 °C for 5 hours'], c: 0, why: 'It covers the burning of the fuel after an impact. 260 °C for 10 hours is the separate low temperature test.' } },
  { t: 'Deep sea', s: '6,000 m of water', labels: ['Memory unit', 'Pressure tank'],
    set: { mode: 'rec', rec: 'test', test: 'deep', view: 'front', t: 0, play: true },
    b: `<p>In the pressure tank the water presses as strongly as at a depth of <b>6,000 m</b>, about 600 times the pressure at the surface. That covers almost every ocean floor.</p>
<ul><li>The unit also lies in sea water for 30 days.</li><li>The recorders of the A330 lost over the South Atlantic in 2009 lay at about 3,900 m for almost <b>two years</b>. Both could be read.</li></ul>`,
    acts: [['t:0', 'From the start'], ['t:10', 'Full pressure'], ['tab:search', 'To the search']],
    x: 'A recorder that lies in water stays <b>in water</b> until the laboratory opens it: drying in air starts corrosion.',
    q: { q: 'A recorder is recovered from the sea. How is it brought to the laboratory?', a: ['In a container filled with water', 'Dried with hot air', 'Opened on the ship to save the chips', 'Rinsed with alcohol and wrapped in foil'], c: 0, why: 'Kept under fresh water, it is protected from the oxygen that would start corrosion and salt deposits.' } },
  { g: 'Search under water' },
  { t: 'The pinger', s: '37.5 kHz, one ping a second', labels: ['Recorder', 'Range', 'Search ship'],
    set: { mode: 'sea', view: 'all', f: 37.5, dep: 0, day: 5, bat: 90, t: 6.5, play: true },
    b: `<p>Water switches the <b>underwater locator beacon</b> on. It sends one ping per second at <b>37.5 kHz</b>. The orange sphere shows how far this sound carries: only about 2 km here, and the sea is 3,900 m deep.</p><p>The ship listens at the surface and passes right above the wreck. It hears <b>nothing</b>.</p>
<ul><li>The range is typically 2 to 4 km, depending on noise and temperature layers.</li><li>Radio waves do not help: sea water swallows them. This is why an ELT does not work under water.</li></ul>`,
    acts: [['dep:0', 'Listen at the surface'], ['dep:3000', 'Tow the sensor deep'], ['view:wreck', 'At the wreck']],
    x: 'Underwater locating device of the recorders: <b>37.5 kHz</b>, activated by water, audible over a few kilometres.',
    q: { q: 'What activates the underwater locator beacon on a flight recorder?', a: ['Contact with water', 'A deceleration of more than 5 g', 'The crew, before ditching', 'A satellite signal'], c: 0, why: 'A water switch closes the circuit. The g switch belongs to an automatic ELT.' } },
  { t: 'Go deep and listen', s: 'The towed hydrophone', labels: ['Recorder', 'Listening device', 'Search ship'],
    set: { mode: 'sea', view: 'all', f: 37.5, dep: 3000, day: 5, bat: 90, t: 4.4, play: true },
    b: `<p>So the ship tows a listening device on a cable, close to the bottom. Now it passes through the sphere and hears the pinger. A green line appears.</p>
<ul><li>The lines of the track must be closer together than twice the horizontal range.</li><li>The search is slow: about 3 knots, because the cable is several kilometres long.</li><li>First narrow down the area: last position, drift of the debris, radar and satellite data.</li></ul>`,
    acts: [['dep:0', 'Surface'], ['dep:1500', '1,500 m'], ['dep:3000', '3,000 m'], ['t:0', 'From the start'], ['view:wreck', 'At the wreck']],
    x: 'The deeper the water, the closer the receiver has to come. A detection gives an <b>area</b>, not the exact place.',
    q: { q: 'Why is a hydrophone towed at great depth to find a flight recorder on the ocean floor?', a: ['The sound of the beacon carries only a few kilometres', 'The beacon only works below 1,000 m', 'Radio signals are stronger at depth', 'The ship can then sail faster'], c: 0, why: 'At 37.5 kHz the water absorbs the sound quickly. In deep water the surface can be out of range.' } },
  { t: '90 days of battery', s: 'The race against time', labels: ['Recorder', 'Listening device'],
    set: { mode: 'sea', view: 'all', f: 37.5, dep: 3000, day: 60, bat: 30, t: 4.4, play: true },
    b: `<p>The search ship arrives on day 60. The beacon has an old battery for <b>30 days</b>. The ship does everything right and still finds nothing: the sea is silent.</p>
<ul><li>After the South Atlantic accident of 2009 the required time was raised to <b>90 days</b>.</li><li>There, the wreck was found only in 2011, by sonar from underwater vehicles.</li></ul>`,
    acts: [['bat:30', '30 days'], ['bat:90', '90 days'], ['day:5', 'Arrive on day 5'], ['day:60', 'Arrive on day 60']],
    x: 'Underwater locating devices of the recorders must transmit for at least <b>90 days</b>.',
    q: { q: 'What is the minimum transmission time of the underwater locating device on a flight recorder today?', a: ['90 days', '30 days', '48 hours', '24 months'], c: 0, why: 'It used to be 30 days and was raised to 90 days after the long search in the South Atlantic.' } },
  { t: 'A deeper voice carries further', s: 'The 8.8 kHz beacon on the airframe', labels: ['Recorder', 'Range', 'Search ship'],
    set: { mode: 'sea', view: 'all', f: 8.8, dep: 0, day: 5, bat: 90, t: 0, play: true },
    b: `<p>Low sound is absorbed much less. A second beacon at <b>8.8 kHz</b> is fixed to the airframe. Its sphere is larger than the whole block of sea, and the ship hears it even at the surface.</p>
<ul><li>It finds the <b>wreck</b>. Then the 37.5 kHz pinger leads to the recorder.</li><li>Required for large aeroplanes on routes more than <b>180 NM</b> from the shore, unless the aircraft has another robust means to locate the accident.</li></ul>`,
    acts: [['f:37.5', '37.5 kHz'], ['f:8.8', '8.8 kHz'], ['dep:0', 'Surface'], ['dep:3000', '3,000 m']],
    x: '<b>37.5 kHz</b>: on the recorders. <b>8.8 kHz</b>: on the airframe, for large aeroplanes flying more than 180 NM from the shore.',
    q: { q: 'What is the advantage of an underwater locator beacon at 8.8 kHz over one at 37.5 kHz?', a: ['A much greater detection range', 'A more exact position', 'It also works on land', 'It needs no battery'], c: 0, why: 'Sound absorption in sea water rises steeply with the frequency.' } },
  { g: 'The rules: Annex 13' },
  { t: 'Prevention, not blame', s: 'The purpose of an investigation', labels: ['Laser scanner', 'Flight data recorder', 'Tyre marks', 'Site office'],
    set: { mode: 'run', site: true, view: 'site' },
    b: `<p>The day after a runway overrun. The team measures, photographs and secures traces. ICAO Annex 13 says why they are here: the <b>sole objective is the prevention</b> of accidents and incidents. It is <b>not</b> to apportion blame or liability.</p>
<ul><li>In the EU, Regulation (EU) No 996/2010 puts Annex 13 into law.</li><li>Any judicial investigation is <b>separate</b>.</li><li>The authority is independent of everybody whose interests could conflict.</li></ul>`,
    acts: [['view:site', 'The site'], ['view:rec', 'The recorders'], ['view:marks', 'The tracks'], ['view:high', 'From above']],
    x: 'Sole objective of the investigation: <b>prevention of accidents and incidents</b>, not to apportion blame or liability.',
    q: { q: 'What is the sole objective of an accident investigation under ICAO Annex 13?', a: ['The prevention of accidents and incidents', 'To find out who is to blame', 'To settle the insurance claims', 'To prepare the criminal proceedings'], c: 0, why: 'Annex 13 says so in its first chapter on the investigation. Blame and liability are left to the courts.' } },
  { t: 'Accident, serious incident or incident', s: 'Who, when and how badly', labels: ['Nose gear'],
    set: { mode: 'run', site: true, view: 'nose' },
    b: `<p>Nobody is hurt and the aircraft can be repaired. It is still an <b>accident</b>: the nose gear has collapsed and the structure needs a major repair.</p>
<ul><li><b>Accident:</b> between boarding and disembarking a person is fatally or <b>seriously injured</b>, or the aircraft has major structural damage, or it is missing.</li><li><b>Fatal:</b> death within <b>30 days</b>. <b>Serious:</b> for example more than 48 hours in hospital, beginning within 7 days, or a fracture (not simple ones of fingers, toes or nose).</li><li><b>Serious incident:</b> there was a <b>high probability</b> of an accident.</li></ul><div data-quiz></div>`,
    x: 'The difference between an accident and a serious incident lies <b>only in the result</b>. Not an accident: damage limited to a single engine, tyres, brakes, small dents.',
    q: { q: 'A passenger breaks a leg in turbulence during the cruise. The aircraft is not damaged. This is:', a: ['an accident', 'a serious incident', 'an incident', 'not reportable'], c: 0, why: 'A fracture is a serious injury, and the person was on board with the intention of flight.' } },
  { t: 'Five states, one investigation', s: 'Who leads, who takes part', labels: ['Portugal', 'Spain', 'Switzerland', 'France', 'Germany'],
    set: { mode: 'map', view: 'all', cas: 'abroad' },
    b: `<p>An aircraft of a Swiss operator, registered in Spain, designed in France and assembled in Germany, runs off a runway in Portugal. All five states have a right to take part, but the <b>State of Occurrence</b> opens and leads the investigation.</p>
<ul><li>The other states each appoint an <b>accredited representative</b>, who may bring advisers, for example from the manufacturer.</li><li>Tap a role to see its state.</li></ul>`,
    acts: [['role:occ', 'Occurrence'], ['role:reg', 'Registry'], ['role:op', 'Operator'], ['role:des', 'Design'], ['role:man', 'Manufacture'], ['role:', 'All']],
    x: 'The <b>State of Occurrence</b> institutes the investigation. Registry, Operator, Design and Manufacture may each appoint an accredited representative.',
    q: { q: 'An aircraft registered in state A and operated from state B has an accident in state C. Which state institutes the investigation?', a: ['State C', 'State A', 'State B', 'The state of the manufacturer'], c: 0, why: 'State C is the State of Occurrence. It may delegate the investigation to another state.' } },
  { t: 'On the high seas', s: 'And who gets the message', labels: ['Spain', 'Switzerland', 'France', 'Germany', 'ICAO', 'Accident'],
    set: { mode: 'map', view: 'all', cas: 'sea' },
    b: `<p>Now the accident happens outside the territory of any state. There is no State of Occurrence, so the <b>State of Registry</b> leads. Here that is Spain.</p>
<ul><li><b>Notification</b> goes out without delay to the other states, and to <b>ICAO</b> for aircraft above 2,250 kg or with turbojet engines.</li><li>The nearest states help as far as they can.</li><li>The leading state can <b>delegate</b> all or part of the investigation by agreement.</li></ul>`,
    acts: [['cas:sea', 'High seas'], ['cas:abroad', 'Accident abroad'], ['cas:home', 'Accident at home'], ['role:reg', 'State of Registry']],
    x: 'Accident outside the territory of any state: the <b>State of Registry</b> institutes the investigation.',
    q: { q: 'An aircraft crashes in international waters. Which state is responsible for the investigation?', a: ['The State of Registry', 'The State of the Operator', 'The nearest coastal state', 'ICAO itself'], c: 0, why: 'Without a State of Occurrence the State of Registry steps in. ICAO never investigates in place of a state.' } },
  { t: 'Do not touch the wreckage', s: 'Protect the evidence', labels: ['Laser scanner', 'Evidence marker', 'Cordon', 'Tyre marks'],
    set: { mode: 'run', site: true, view: 'high' },
    b: `<p>Tyre marks, switch positions, broken parts: evidence disappears quickly. Until the investigators arrive, <b>nobody may change the state of the site</b>, take samples or move the aircraft and its contents.</p>
<ul><li>Exceptions: to <b>rescue people</b>, put out fire, prevent danger, or with permission of the authority.</li><li>If something must be moved, photograph it and note its position first.</li><li>Scanner and drone turn the site into a 3D model within hours.</li></ul>`,
    acts: [['view:high', 'From above'], ['view:marks', 'The tracks'], ['view:nose', 'The nose'], ['view:rec', 'The recorders']],
    x: 'The wreckage may be moved only for <b>safety or rescue reasons</b>, to extinguish fire, or with permission of the investigating authority.',
    q: { q: 'When may the wreckage be moved before the investigators arrive?', a: ['To rescue people or remove an immediate danger', 'To reopen the runway for scheduled flights', 'To let the operator recover the baggage', 'Whenever the captain agrees'], c: 0, why: 'Saving life and preventing danger come first. Everything else needs permission.' } },
  { t: 'From day 0 to the final report', s: 'Deadlines and recommendations', labels: ['Portugal'],
    set: { mode: 'map', view: 'lead', cas: 'abroad' },
    b: `<p>The investigation has a fixed rhythm. A <b>preliminary report</b> with the first facts goes out within <b>30 days</b>. The <b>final report</b> should follow within <b>12 months</b>. If it takes longer, an interim statement is due on every anniversary.</p><p><canvas class="scr chart" data-cv="time" aria-label="Deadlines after the accident"></canvas></p>
<ul><li>The other states may comment on the draft final report.</li><li><b>Safety recommendations</b> can be sent at any time. The addressee has to answer within <b>90 days</b>.</li><li>A recommendation never creates a presumption of blame.</li><li>Voice recordings and statements are <b>protected</b>. They are used for safety only.</li></ul>`,
    x: 'Preliminary report <b>30 days</b> · final report if possible <b>12 months</b> · reply to safety recommendations <b>90 days</b>.',
    q: { q: 'Within which time should the final report be published, if possible?', a: ['12 months', '30 days', '90 days', '60 days'], c: 0, why: 'If that is not possible, an interim statement is made on each anniversary of the accident.' } },
  { g: 'Solve the case' },
  { t: 'Read the data', s: 'The landing from the FDR', labels: ['Aircraft'],
    set: { mode: 'run', view: 'chase', t: 60, play: true },
    b: `<p>This invented flight, Ready 731, lands on a wet runway and does not stop in time. Look at the aircraft and the FDR traces together.</p><p><canvas class="scr chart" data-cv="fdr" aria-label="Traces of the flight data recorder"></canvas></p>
<ul><li>Speed over the threshold: 152 kt instead of 138 kt.</li><li>Touchdown far down the runway, after a long flare.</li><li>The <b>spoilers</b> come out 7 seconds after touchdown, and the <b>brakes</b> only after them.</li></ul><p>Drag across the traces to move the aircraft.</p>`,
    acts: [['t:66', 'Threshold'], ['t:78', 'Touchdown'], ['t:86', 'Spoilers'], ['t:102', 'Runway end'], ['view:side', 'From the side'], ['view:end', 'From the end']],
    x: 'The FDR answers: <b>what happened, when and how much</b>. A trace without a change can be as important as one with a change.',
    q: { q: 'Which question can the FDR alone usually not answer?', a: ['Why the crew decided to continue', 'When the spoilers were deployed', 'How fast the aircraft was at touchdown', 'How long the flare took'], c: 0, why: 'Data show actions, not reasons. For those the CVR and interviews are needed.' } },
  { t: 'Listen to the crew', s: 'The CVR adds the reasons', labels: ['Aircraft'],
    set: { mode: 'run', view: 'deck', t: 37, play: true },
    b: `<p>Now the same flight with sound. The lines of the transcript appear in the picture. At 500 ft the first officer says that the speed is still high and asks for the <b>landing checklist</b>. The captain postpones it.</p>
<ul><li>So the spoilers were never armed, and nobody noticed.</li><li>The approach was <b>not stabilised</b>. A go-around was the right answer.</li></ul><div class="evs tr" data-trans></div>`,
    acts: [['t:37', '500 ft'], ['t:65', 'Flare'], ['t:79', 'Touchdown'], ['view:chase', 'From behind'], ['view:deck', 'From the nose']],
    x: 'CVR recordings are used <b>only for safety</b> purposes. A transcript is published only if it is needed to understand the event.',
    q: { q: 'For what purpose may a cockpit voice recording normally be used?', a: ['For safety investigation and maintaining flight safety', 'For disciplinary action by the operator', 'For publication in the press', 'For the yearly pilot assessment'], c: 0, why: 'Recordings are protected. Otherwise crews would no longer talk openly.' } },
  { t: 'Two clocks, one event', s: 'Synchronise FDR and CVR', labels: ['Aircraft'],
    set: { mode: 'run', view: 'chase', t: 76, play: true, off: 0 },
    b: `<p>Something is wrong here: "No spoilers!" is heard <b>before</b> the aircraft touches down. The two recorders have their own clocks. Before you draw conclusions, bring them together.</p><p>Each time a pilot transmits, the FDR stores the position of the <b>transmit key</b> and the CVR stores the voice.</p><div><canvas class="scr chart" data-cv="sync" aria-label="FDR and CVR on one time axis"></canvas></div><div data-off></div><div data-syn></div><p>Move the CVR until the radio call covers the key and the bang covers the touchdown.</p>`,
    acts: [['off:0', 'No shift'], ['off:6.4', 'Solution'], ['t:76', 'Listen again']],
    x: 'FDR and CVR are correlated with <b>VHF transmitter keying</b>, a common time signal and warnings that appear on both.',
    q: { q: 'How can the CVR and the FDR be synchronised?', a: ['With the VHF transmitter keying that both of them show', 'With the serial numbers of the recorders', 'With the length of the memory', 'With the underwater locator beacon'], c: 0, why: 'The key is a parameter of the FDR. The transmitted voice is on the CVR, and also on the tape of ATC.' } },
  { t: 'Take one factor away', s: 'There is never only one cause', labels: ['Aircraft'],
    set: { mode: 'run', view: 'end', t: 78, play: true },
    b: `<p>Four things came together: too fast, a tailwind, a long flare and spoilers that were not armed. With all four, the aircraft runs <b>165 m</b> past the end.</p><p>Take <b>any one</b> of them away and it stops on the runway.</p><div><canvas class="scr chart" data-cv="stop" aria-label="Runway with touchdown and stop"></canvas></div>
<ul><li>This is why investigators look for <b>contributing factors</b> at every level: crew, procedures, ATC, runway, manufacturer.</li><li>Every factor gives one chance for a safety recommendation.</li></ul>`,
    acts: [['fac:fast', 'Right speed'], ['fac:tail', 'No tailwind'], ['fac:long', 'Normal flare'], ['fac:arm', 'Spoilers armed'], ['fac:all', 'All four factors'], ['view:side', 'From the side']],
    x: 'Accidents are a <b>chain of events</b>. Break one link and the accident does not happen.',
    q: { q: 'What do the causes in a final report normally show?', a: ['Several contributing factors that came together', 'Exactly one cause, namely the last action of the crew', 'The person who has to pay for the damage', 'Only the technical failures'], c: 0, why: 'Reports list causes and contributing factors, including those of the organisation, without apportioning blame.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'unfall', open: setupLesson, act, isActive, after: () => { fillQz(); changed(); } }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set, d = DEF(); d.fac = { ...UN.ACC }; Object.assign(S, d, s); S.fac = d.fac; S.t = s.t || 0; setMode(s.mode, S.t, s.view, !!s.play); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'fac') return v === 'all' ? accNow() : !S.fac[v]; if (k === 'view') return S.view === v; if (k === 'rec') return S.mode === 'rec' && S.rec === v; if (k === 'role' || k === 'cas' || k === 'phase' || k === 'test' || k === 'show') return S[k] === v;
  if (k === 'off') return Math.abs(S.off - +v) < 0.05; if (['cap', 'after', 'ex', 'f', 'dep', 'day', 'bat'].includes(k)) return S[k] === +v; return false;
}
// Knöpfe in den Lektionen und im Menü
let exTo = null;
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), stay = () => { applyMode(); changed(); syncUi(); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (!VIEWS[vKey()].some(q => q[0] === v) && !EXTRA[v]) return; go(v); return; }
  if (k === 't') { S.t = clamp(+v, 0, TMAX()); SPR.clear(); S.play = S.t < TMAX() - 0.5; shadowT = 0; changed(); syncUi(); return; }
  if (k === 'phase' || k === 'show') { const fl = S.phase === 'flight', other = S.mode !== 'ac'; S[k] = v; if (other) { setMode('ac', 0, 'tail', false); return; } stay(); if (fl !== (S.phase === 'flight')) go(S.view, true); return; }
  if (k === 'rec') { S.rec = v; if (v === 'box') S.ex = 0; setMode('rec', 0, 'front', v === 'test'); return; }
  if (k === 'ex') { exTo = +v; S.play = false; if (S.view === 'mem' && exTo < 0.9) go('front'); changed(); syncUi(); return; }
  if (k === 'test') { S.test = v; S.rec = 'test'; setMode('rec', 0, 'front', true); return; }
  if (k === 'cap' || k === 'after') { S[k] = +v; if (S.mode !== 'rec' || S.rec !== 'loop') { S.rec = 'loop'; setMode('rec', 0, 'front', false); } else stay(); return; }
  if (k === 'f' || k === 'dep' || k === 'day' || k === 'bat') { S[k] = +v; const h = UN.firstHeard({ f: S.f, dep: S.dep, day: 0, bat: 90 }); S.t = h === null ? 6.5 : Math.max(0, h - 1.6); S.play = true; stay(); return; }
  if (k === 'cas') { S.cas = v; S.role = ''; stay(); return; }
  if (k === 'role') { S.role = v; stay(); return; }
  if (k === 'off') { S.off = +v; S.t = 76; S.play = true; stay(); return; }
  if (k === 'fac') { if (v === 'all') S.fac = { ...UN.ACC }; else { S.fac = { ...UN.ACC, [v]: false }; } facChanged(); return; }
  if (k === 'site') { S.site = v === '1'; setMode('run', S.site ? 0 : 60, S.site ? 'site' : 'chase', !S.site); }
}
function facChanged() { recompute(); S.site = false; S.t = Math.max(0, R.tTd - 3); S.play = true; applyMode(); runAll(S.t, 0); go(S.view, true); changed(); syncUi(); }
