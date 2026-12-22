// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Fall, Muster, Zeichen und Ansicht ein.
// Inhalt nach EASA-Lernzielen 010 Air Law (Search and Rescue, ICAO Annex 12; Alerting Service, Annex 11) und IAMSAR (Doc 9731).
// Zahlen, die vom Zustand abhängen, stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Alerting' },
  { t: 'Who helps whom', s: 'SRR, RCC and rescue units',
    set: { view: 'over', mode: 'sar' }, labels: ['RCC', 'ACC / FIC', 'Search and rescue region', 'Ship'],
    b: `<p>Every state provides <b>search and rescue</b> around the clock in its <b>search and rescue region</b> (SRR, violet), and it helps everybody, whatever their nationality.</p>
<ul><li>The <b>ACC / FIC</b> (air traffic services) collects all information about an aircraft in trouble. This is the <b>alerting service</b>.</li><li>It informs the <b>RCC</b>, the rescue coordination centre, which plans and leads the operation (blue line).</li><li>The RCC calls on rescue units: aircraft, helicopters, lifeboats, and any <b>ship</b> nearby (red lines).</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:map', 'Map']],
    x: 'RCC = rescue coordination centre, responsible for a search and rescue region (SRR). RSC = rescue subcentre, under an RCC. The alerting service belongs to ATS; for a flight in an FIR the ACC or FIC is the central point. ICAO Annex 12 covers search and rescue, Annex 11 the alerting service.',
    q: { q: 'Which unit coordinates the search and rescue operation in a region?', a: ['The rescue coordination centre (RCC)', 'The aerodrome control tower', 'The aircraft operator', 'The accident investigation authority'], c: 0, why: 'The RCC organises SAR services in its SRR. ATS units pass information to it.' } },
  { t: 'INCERFA', s: 'Uncertainty phase: 30 minutes',
    set: { view: 'over', mode: 'alert', sc: 'overdue', t: 0 }, labels: ['Last contact', 'Skarholm', 'Norvik'],
    b: `<p>A Cessna 172 flies from <b>Norvik</b> to <b>Skarholm</b>. After the <b>last contact</b> at 10:10 nobody hears from it again. It should land at <b>10:25</b>.</p>
<ul><li>Thirty minutes later, at <b>10:55</b>, the <b>uncertainty phase</b> begins: INCERFA.</li><li>The same applies 30 minutes after a report was due, or after the first unsuccessful call.</li><li>Now ATS asks around: other stations, aerodromes, the operator. Often the pilot has just forgotten to close the flight plan.</li></ul>`,
    acts: [['t:10', 'Last contact'], ['t:25', 'ETA'], ['t:55', 'INCERFA']],
    x: 'INCERFA: (1) no communication within 30 minutes after it should have been received, or after the first unsuccessful attempt, whichever is earlier; (2) no arrival within 30 minutes of the ETA last notified or estimated, whichever is later. Not declared if there is no doubt about the safety of the aircraft.',
    q: { q: 'An aircraft was expected at 14:20. When does the uncertainty phase begin if nothing is heard?', a: ['14:50', '14:25', '15:20', '14:35'], c: 0, why: 'INCERFA begins 30 minutes after the estimated time of arrival: 14:50.' } },
  { t: 'ALERFA', s: 'Alert phase: 5 minutes',
    set: { view: 'over', mode: 'alert', sc: 'landing', t: 20 }, labels: ['Skarholm', 'Last seen'],
    b: `<p>This time the Cessna is <b>cleared to land</b>, estimated at 10:25, but it does not land and does not answer. Five minutes later the <b>alert phase</b> begins.</p>
<ul><li>ALERFA also follows an uncertainty phase when calls and inquiries bring no result.</li><li>It applies when the aircraft is <b>impaired</b>, but a forced landing is not likely. Try the rough engine.</li><li>It applies to <b>unlawful interference</b>, transponder code 7500.</li></ul>`,
    acts: [['t:23', 'Cleared to land'], ['t:30', 'ALERFA'], ['sc:rough', 'Rough engine'], ['sc:hijack', 'Squawk 7500'], ['sc:landing', 'Cleared to land case']],
    x: 'ALERFA: after INCERFA without result; cleared to land and not landed within 5 minutes of the estimated time of landing, with no communication; operating efficiency impaired but a forced landing not likely; unlawful interference. The numbers: 30 minutes = INCERFA, 5 minutes = ALERFA.',
    q: { q: 'Which phase applies to an aircraft known to be hijacked?', a: ['ALERFA', 'INCERFA', 'DETRESFA', 'None until it lands'], c: 0, why: 'Unlawful interference, known or believed, puts the aircraft into the alert phase.' } },
  { t: 'DETRESFA', s: 'Distress phase: immediate help',
    set: { view: 'over', mode: 'alert', sc: 'mayday', t: 5 }, labels: ['Last contact', 'RCC'],
    b: `<p>The pilot calls <b>MAYDAY</b>: engine failure, ditching. There is reasonable certainty of <b>grave and imminent danger</b>, so the <b>distress phase</b> begins at once, without INCERFA or ALERFA first.</p>
<ul><li>It also follows ALERFA when wider inquiries point to an accident.</li><li>It applies when the <b>fuel is exhausted</b> or not enough to reach safety. Try that case: endurance until 11:10.</li><li>It applies when a forced landing is <b>likely</b>, about to happen, or has happened.</li></ul>`,
    acts: [['sc:mayday', 'MAYDAY'], ['sc:fuel', 'Fuel exhausted'], ['sc:overdue', 'Overdue'], ['tab:alert', 'All cases']],
    x: 'DETRESFA: further inquiries after ALERFA indicate distress; fuel exhausted or insufficient to reach safety; efficiency impaired so that a forced landing is likely; information, or reasonable certainty, that a forced landing is about to be or has been made. The phases need not follow each other: any phase can be declared directly.',
    q: { q: 'An engine problem makes a forced landing likely. Which phase?', a: ['DETRESFA', 'ALERFA', 'INCERFA', 'No phase before the landing'], c: 0, why: 'Forced landing likely = distress phase. Forced landing not likely = alert phase.' } },
  { g: 'The beacon' },
  { t: 'The ELT', s: '406 MHz to alert, 121.5 to home',
    set: { view: 'wreck', elt: 'af' }, labels: ['ELT'],
    b: `<p>The <b>emergency locator transmitter</b> (orange box, drawn through the skin) sits in the tail and starts by itself in a crash. A switch in the cockpit starts it by hand.</p>
<ul><li><b>406 MHz</b>: a digital message to satellites, about every 50 seconds, with the identity of the beacon and, if fitted, its GNSS position.</li><li><b>121.5 MHz</b>: a weak tone that leads the search aircraft over the last miles.</li><li>Letters tell the type. Try them: now <b><span data-v="elt"></span></b>.</li></ul>`,
    acts: [['elt:af', 'AF fixed'], ['elt:ap', 'AP portable'], ['elt:ad', 'AD deployable'], ['elt:s', 'S survival'], ['elt:dt', 'DT tracking']],
    x: 'ELT types: AF automatic fixed, AP automatic portable, AD automatic deployable, S survival (started by survivors), DT distress tracking (starts in flight, before the accident). Satellites have listened to 406 MHz only since 1 February 2009. A beacon must be registered, so that the RCC knows whom to call.',
    q: { q: 'What is the 121.5 MHz signal of an ELT used for today?', a: ['Homing by search aircraft', 'Alerting satellites', 'Sending the GNSS position', 'Talking to survivors'], c: 0, why: 'Satellites use 406 MHz. The 121.5 MHz tone is for homing.' } },
  { t: 'From the beacon to the RCC', s: 'Satellite, ground station, rescue centre',
    set: { view: 'sat', sys: 'meo', gnss: true }, labels: ['Beacon', 'Ground station', 'MCC', 'RCC'],
    b: `<p>Follow one message of the <b>beacon</b> in the Norwegian Sea through the <b>Cospas-Sarsat</b> system:</p>
<ul><li>Red: the burst on 406 MHz reaches every satellite in view.</li><li>Blue: the satellites relay it to a <b>ground station</b> (LUT), which works out the position.</li><li>White: the <b>MCC</b>, mission control centre, sorts the alerts and passes them on.</li><li>Green: the <b>RCC</b> responsible for the area starts the rescue.</li></ul>`,
    acts: [['rls:0', 'Alert only'], ['rls:1', 'With return link'], ['view:satback', 'From far away']],
    x: 'Chain: beacon → satellite → LUT (local user terminal) → MCC (mission control centre) → RCC. Return link service: Galileo sends an acknowledgement to a suitable beacon, so the person knows that the alert has been received.',
    q: { q: 'In which order does a 406 MHz alert travel?', a: ['Satellite, LUT, MCC, RCC', 'Satellite, RCC, MCC, LUT', 'MCC, satellite, RCC, LUT', 'LUT, satellite, RCC, MCC'], c: 0, why: 'The LUT receives the satellite signal, the MCC distributes the alert, the RCC acts.' } },
  { t: 'Low, medium or geostationary', s: 'LEOSAR, MEOSAR, GEOSAR',
    set: { view: 'satleo', sys: 'leo', gnss: false }, labels: ['LEO satellite', 'Mirror position', 'GEO satellite'],
    b: `<p>Three kinds of orbit carry the receivers. Now: <b><span data-v="sys"></span></b>. Position: <b><span data-v="syspos"></span></b>.</p>
<ul><li><b>LEOSAR</b> (850 km): sees only the circle below it. The <b>Doppler shift</b> during the pass gives two possible positions, the true one and a mirror position.</li><li><b>GEOSAR</b> (35,800 km): always there, but no Doppler. It needs the GNSS position in the message, and it does not see the poles.</li><li><b>MEOSAR</b> (GNSS satellites): several satellites hear the same burst. Time and frequency of arrival give the position within minutes.</li></ul>`,
    acts: [['sys:leo', 'LEOSAR'], ['sys:geo', 'GEOSAR'], ['sys:meo', 'MEOSAR']],
    x: 'LEOSAR: polar orbits, worldwide but with waiting time, Doppler position. GEOSAR: immediate alert, no independent position, no polar coverage. MEOSAR: payloads on Galileo, GPS and GLONASS satellites, worldwide, alert and position nearly at once.',
    q: { q: 'Why can a geostationary satellite not locate a beacon by Doppler shift?', a: ['It does not move relative to the Earth', 'It is too low', 'It receives only 121.5 MHz', 'It sees only the poles'], c: 0, why: 'Doppler shift needs relative motion. The position must come from GNSS data in the message.' } },
  { t: 'The last miles', s: 'Accuracy and homing',
    set: { view: 'plan', mode: 'rings' }, labels: ['Satellite position', 'GNSS position'],
    b: `<p>How large is the area that remains? The rings show the typical error around the raft:</p>
<ul><li>Orange, about <b>5 km</b>: the <b>satellite position</b> without GNSS.</li><li>Green, about <b>100 m</b>: the <b>GNSS position</b> sent by the beacon itself. Zoom in to see it.</li><li>For the rest the aircraft homes on <b>121.5 MHz</b>. It receives the tone only in line of sight: about 39 NM at 1,000 ft in theory, much less in practice.</li></ul>`,
    acts: [['mode:rings', 'Error rings'], ['pat:home', 'Homing'], ['view:chase', 'Behind the aircraft'], ['view:plan', 'Search area']],
    x: 'Order of size: 406 MHz without GNSS about 5 km, with encoded GNSS position about 100 m. VHF line of sight: range (NM) ≈ 1.23 × √height (ft).',
    q: { q: 'A search aircraft at 2,500 ft homes on 121.5 MHz. What is the theoretical range to a beacon at sea level?', a: ['About 60 NM', 'About 25 NM', 'About 125 NM', 'About 12 NM'], c: 0, why: '1.23 × √2,500 = 1.23 × 50 ≈ 62 NM.' } },
  { t: 'You hear a distress call', s: 'What the pilot has to do',
    set: { view: 'chase', mode: 'search', pat: 'home', d: 14, sel: 0 }, labels: ['Raft'],
    b: `<p>You are the crew of this aircraft and hear a <b>MAYDAY</b> or the tone of a beacon on <b>121.5 MHz</b>. The pilot-in-command, if feasible:</p>
<ul><li><b>acknowledges</b> the distress call and <b>records</b> the position, if it is given,</li><li>takes a <b>bearing</b> on the signal,</li><li><b>informs</b> the RCC or the ATS unit with everything known,</li><li>proceeds to the position while waiting for instructions.</li></ul><p>Beacon tone only: report where you first hear it, leave the squelch as it is, and listen until it stops.</p>`,
    acts: [['view:chase', 'Behind the aircraft'], ['view:plan', 'Search area'], ['again', 'Start again']],
    x: 'Emergency frequencies: 121.5 MHz (civil), 243.0 MHz (military), 123.1 MHz (auxiliary, on scene), 406 MHz (beacons), 2182 kHz and VHF channel 16 = 156.8 MHz (maritime). Transponder: 7700 emergency, 7600 radio failure, 7500 unlawful interference.',
    q: { q: 'You pick up a beacon tone on 121.5 MHz in cruise. What do you report?', a: ['Where you first heard it and where it stopped', 'Only the callsign of the beacon', 'Nothing, the satellites do that', 'Your fuel on board'], c: 0, why: 'The positions of first and last reception narrow the area. Keep listening, do not change the squelch.' } },
  { g: 'The search' },
  { t: 'Datum and drift', s: 'Where to look after three hours',
    set: { view: 'plan', mode: 'datum', hours: 3 }, labels: ['Last contact', 'Datum'],
    b: `<p>The raft does not wait. From the last known position it drifts with the <b>current</b> (blue) and the <b>wind</b> (orange, leeway). The most probable position now is the <b>datum</b>.</p>
<ul><li>Now <b><span data-v="hours"></span></b> after the ditching: drift <b><span data-v="drift"></span></b>.</li><li>Red circle: the search radius, <b><span data-v="radius"></span></b>. It grows, because the drift is only an estimate.</li><li>The yellow square around it is the first <b>search area</b>.</li></ul>`,
    acts: [['h:1', '1 hour'], ['h:3', '3 hours'], ['h:6', '6 hours'], ['view:map', 'Map']],
    x: 'Datum = last known position corrected for drift (current plus leeway). The probable error combines the first position, the drift and the navigation of the search aircraft. The search area is centred on the datum. The longer the wait, the larger the area.',
    q: { q: 'A raft drifts at 1.5 kt towards 090. Where is the datum 4 hours after the ditching?', a: ['6 NM east of the last known position', '6 NM west of it', '4 NM east of it', 'At the last known position'], c: 0, why: '1.5 kt × 4 h = 6 NM in the direction of the drift.' } },
  { t: 'Expanding square', s: 'Position known fairly well',
    set: { view: 'plan', mode: 'search', pat: 'expand', sp: 1, sw: 1.5, tgt: [4.4, 3.4] }, labels: ['Datum', 'Raft'],
    b: `<p>The aircraft starts at the <b>datum</b> and flies squares that grow outwards. The yellow strip has been searched.</p>
<ul><li>All turns are 90° in the same direction, normally to the right.</li><li>Leg lengths: <b>1S, 1S, 2S, 2S, 3S, 3S</b> and so on, with S = <b><span data-v="sp"></span></b>.</li><li>The first leg points <b>into the wind</b>, here 270.</li></ul>`,
    acts: [['sp:1', 'S = 1 NM'], ['sp:2', 'S = 2 NM'], ['again', 'Start again'], ['view:chase', 'Behind the aircraft']],
    x: 'Expanding square (SS): starts at the datum, small area, position known with fair accuracy. First two legs equal the track spacing S; every second leg grows by S. First leg usually into the wind. A repeated search is turned by 45°. Precise navigation is needed.',
    q: { q: 'Track spacing 2 NM. How long is the sixth leg of an expanding square?', a: ['6 NM', '12 NM', '4 NM', '8 NM'], c: 0, why: 'Legs 1S 1S 2S 2S 3S 3S: the sixth leg is 3 × 2 = 6 NM.' } },
  { t: 'Sector search', s: 'Position known exactly',
    set: { view: 'plan', mode: 'search', pat: 'sector', sw: 1, tgt: [-1.6, 2.6] }, labels: ['Datum', 'Raft'],
    b: `<p>If the position is known exactly, the aircraft crosses the <b>datum</b> again and again, like the spokes of a wheel.</p>
<ul><li>Nine legs of equal length, here 5 NM. All turns are <b>120° to the right</b>: three triangles.</li><li>The first leg runs with the drift. A smoke float or buoy marks the datum and drifts with the target.</li><li>Close to the datum the coverage is densest, exactly where the target is most likely.</li></ul>`,
    acts: [['again', 'Start again'], ['view:chase', 'Behind the aircraft'], ['view:map', 'Map']],
    x: 'Sector search (VS): position accurate, small circular area, target hard to see. Radius for aircraft usually 5 to 20 NM. Not suited to several aircraft at similar heights, because all of them cross at the datum. For a second search the pattern is turned.',
    q: { q: 'Which search pattern crosses the datum several times?', a: ['Sector search', 'Parallel track', 'Creeping line', 'Track line'], c: 0, why: 'In the sector search every third leg leads back to the datum.' } },
  { t: 'Parallel track and creeping line', s: 'Large areas',
    set: { view: 'plan', mode: 'search', pat: 'parallel', sp: 2, sw: 2, tgt: [9, 5.5] }, labels: ['Start', 'Raft'],
    b: `<p>With a large uncertainty the area must be covered evenly. The aircraft <b>starts</b> half a track spacing inside a corner.</p>
<ul><li><b>Parallel track</b>: legs along the <b>long</b> side. Few turns, even coverage.</li><li><b>Creeping line</b>: legs along the <b>short</b> side. The search moves slowly from one end to the other: good if one end is more likely.</li><li>Covered so far: <b><span data-v="cov"></span></b> of the area.</li></ul>`,
    acts: [['pat:parallel', 'Parallel track'], ['pat:creep', 'Creeping line'], ['again', 'Start again'], ['view:map', 'Map']],
    x: 'Parallel track (PS) and creeping line (CS): rectangle, start point (CSP) ½ S inside the corner. PS: legs parallel to the long side. CS: legs parallel to the short side. A large area can be divided among several aircraft.',
    q: { q: 'In a parallel track search, where is the commence search point?', a: ['Half a track spacing inside a corner', 'In the centre of the area', 'One track spacing outside a corner', 'At the last known position'], c: 0, why: 'Half a track spacing from both sides: the strip then just reaches the edge.' } },
  { t: 'Track line and contour search', s: 'Along the route, around the mountain',
    set: { view: 'plan', mode: 'search', pat: 'track', sp: 3, sw: 3, sel: 0 }, labels: ['Skarholm', 'Start'],
    b: `<p>If an aircraft disappears without a trace, the <b>first</b> search follows its planned route (magenta): the <b>track line search</b>, out on one side and back on the other.</p>
<ul><li>By day aircraft usually search at 1,000 to 2,000 ft, at night at 2,000 to 3,000 ft.</li><li>In the mountains: <b>contour search</b>. The aircraft starts above the summit and circles down, 500 to 1,000 ft per round.</li><li>Always from the <b>top down</b>, never up, and only one aircraft at a time.</li></ul>`,
    acts: [['pat:track', 'Track line'], ['pat:contour', 'Contour search'], ['view:chase', 'Behind the aircraft']],
    x: 'Track line (TS): normally the first search for a missing aircraft, because it is assumed to be on or near its route. Contour (OS): mountains and valleys, from top to bottom, one experienced crew, good weather, wind below about 30 kt.',
    q: { q: 'Why is a contour search flown from the top down?', a: ['The aircraft never has to climb towards rising terrain', 'The survivors are always at the top', 'The radio range is better', 'To save fuel on the first leg'], c: 0, why: 'From above the crew knows the terrain and always has an escape downhill.' } },
  { t: 'Track spacing and probability', s: 'Coverage factor C = W / S',
    set: { view: 'map', mode: 'search', pat: 'parallel', sp: 4, sw: 2, tgt: [3, 4.2], full: true }, labels: ['Raft'],
    b: `<p>The crew can see the raft only within a certain strip, the <b>sweep width</b> W, here <b><span data-v="sw"></span></b>. The legs are <b>S = <span data-v="sp"></span></b> apart. The <b>coverage factor</b> is C = W / S = <b><span data-v="C"></span></b>.</p>
<ul><li>S larger than W leaves gaps. Is the raft in one of them?</li><li>Probability of detection in ideal conditions: <b><span data-v="pod"></span></b>.</li><li>Smaller S means a better chance, but more time: now <b><span data-v="time"></span></b> for the area.</li></ul>`,
    acts: [['sp:4', 'S = 4 NM'], ['sp:2', 'S = 2 NM'], ['sp:1', 'S = 1 NM'], ['tgt:show', 'Show the raft']],
    x: 'Coverage factor C = W / S. C = 1 gives a probability of detection of about 79 % in ideal conditions, about 63 % in normal ones. Search time = area / (speed × track spacing). Sweep width depends on target size, visibility, sea state and height.',
    q: { q: 'Sweep width 3 NM, track spacing 2 NM. What is the coverage factor?', a: ['1.5', '0.67', '6', '1'], c: 0, why: 'C = W / S = 3 / 2 = 1.5.' } },
  { g: 'Signals and rescue' },
  { t: 'First on the scene', s: 'Duties of the pilot-in-command',
    set: { view: 'site', sig: 'V', heli: 'off' }, labels: ['Smoke', 'Survivors', 'Aircraft'],
    b: `<p>You are the first to find the <b>aircraft</b>. The pilot-in-command, if possible:</p>
<ul><li>keeps the scene <b>in sight</b> until released or forced to leave,</li><li>determines the <b>position</b>,</li><li>reports to the RCC or ATS: type and identification, condition, position, <b>time in UTC</b>, number of <b>survivors</b>, who has left the aircraft, weather, and the best way over the ground,</li><li>acts as instructed.</li></ul>`,
    acts: [['view:site', 'Overview'], ['view:above', 'From above'], ['view:wreck', 'The aircraft']],
    x: 'The first aircraft on the scene takes charge of the others until the first dedicated search and rescue aircraft arrives. If it cannot contact the RCC or ATS, it hands over to an aircraft that can.',
    q: { q: 'A private aircraft is first at the scene of an accident. Who coordinates the other aircraft there?', a: ['The private aircraft, until a SAR aircraft arrives', 'Nobody, everyone leaves', 'The largest aircraft', 'The aircraft that arrives last'], c: 0, why: 'The first aircraft takes charge until the first dedicated SAR aircraft arrives.' } },
  { t: 'Signals of the survivors', s: 'V, X, N, Y and an arrow',
    set: { view: 'above', sig: 'V', size: 8, ft: 500 }, labels: [],
    b: `<p>The survivors lay out <b><span data-v="sig"></span></b>: <b><span data-v="sigm"></span></b>. There are five signals:</p>
<ul><li><b>V</b>: require assistance. <b>X</b>: require medical assistance.</li><li><b>N</b>: no. <b>Y</b>: yes. <b>→</b>: proceeding in this direction.</li><li>At least <b>2.5 m</b> (8 ft) long, and in strong contrast to the ground. See for yourself how small 2.5 m looks from 500 ft.</li></ul>`,
    acts: [['sig:V', 'V'], ['sig:X', 'X'], ['sig:N', 'N'], ['sig:Y', 'Y'], ['sig:go', '→'], ['size:2.5', '2.5 m'], ['size:8', '8 m']],
    x: 'V = require assistance (Victor), X = require medical assistance, N = no, Y = yes, → = proceeding in this direction. Symbols at least 2.5 m (8 ft) long. Materials: fabric, parachute, wood, stones, tracks in snow.',
    q: { q: 'Survivors have laid out an X. What does it mean?', a: ['Require medical assistance', 'Require assistance', 'Do not land here', 'Nothing found'], c: 0, why: 'X = require medical assistance. V = require assistance in general.' } },
  { t: 'Signals of the rescue units', s: 'LLL, LL, ++, XX, NN and arrows',
    set: { view: 'above', sig: 'LLL', size: 6, ft: 500 }, labels: [],
    b: `<p>Now a rescue party on the ground signals to the aircraft: <b><span data-v="sig"></span></b> means <b><span data-v="sigm"></span></b>.</p>
<ul><li><b>LLL</b>: operation completed. <b>LL</b>: all personnel found. <b>+ +</b>: only some found.</li><li><b>XX</b>: not able to continue, returning to base. <b>NN</b>: nothing found, search continues.</li><li>Two arrows apart: divided into two groups. <b>→ →</b>: information that the aircraft is in this direction.</li></ul>`,
    acts: [['sig:LLL', 'LLL'], ['sig:LL', 'LL'], ['sig:PP', '+ +'], ['sig:XX', 'XX'], ['sig:NN', 'NN'], ['sig:split', 'Two groups'], ['sig:info', '→ →']],
    x: 'Double or triple symbols come from the rescue units, single ones from the survivors. Do not confuse: X medical assistance, XX not able to continue; N no, NN nothing found; → proceeding, → → information received.',
    q: { q: 'A rescue party lays out LL. What does it mean?', a: ['All personnel found', 'Operation completed', 'Only some personnel found', 'Landing possible here'], c: 0, why: 'LL = found all personnel. LLL = operation completed.' } },
  { t: 'The aircraft answers', s: 'Wings by day, lights by night',
    set: { view: 'reply', sig: 'V', reply: 'rock', night: false }, labels: ['Search aircraft'],
    b: `<p>How do the survivors know that their signal has been <b>understood</b>?</p>
<ul><li>By <b>day</b>: the <b>search aircraft</b> rocks its wings.</li><li>By <b>night</b>: it switches its landing lights on and off <b>twice</b>, or the navigation lights if it has no landing lights.</li><li>No such reply: the signal has <b>not</b> been understood.</li></ul>`,
    acts: [['reply:rock', 'Day: rock the wings'], ['reply:lights', 'Night: lights twice'], ['reply:none', 'No reply']],
    x: 'Air-to-ground signals, "ground signals understood": day = rocking the wings; night = landing lights on and off twice, or navigation lights. Absence of the signal = not understood.',
    q: { q: 'At night an aircraft switches its landing lights on and off twice above you. What does it mean?', a: ['Your ground signal has been understood', 'It is going to land', 'It has not seen you', 'Move away from here'], c: 0, why: 'Landing lights on and off twice is the night signal for "understood".' } },
  { t: 'Signals to a ship', s: 'Follow me, or no longer needed',
    set: { view: 'ship', mode: 'ship', ship: 'direct' }, labels: ['Ship', 'Follow me', 'Not needed', 'Raft'],
    b: `<p>The aircraft cannot land on the sea, but a <b>ship</b> can help. To direct it, the aircraft does this in order:</p>
<ul><li><b>circles</b> the ship at least once,</li><li><b>crosses ahead</b> of the bow, low and close, rocking its wings,</li><li><b>flies off</b> in the direction the ship is to follow.</li></ul><p>Crossing the wake <b>astern</b> while rocking the wings means: your help is no longer required.</p>`,
    acts: [['ship:direct', 'Follow me'], ['ship:cancel', 'No longer needed']],
    x: 'Ahead of the bow = follow me. Astern, across the wake = assistance no longer required. Instead of rocking the wings, the aircraft may open and close the throttle or change the propeller pitch.',
    q: { q: 'An aircraft crosses the wake of a ship close astern, rocking its wings. What does it mean?', a: ['The help of the ship is no longer required', 'The ship is to follow the aircraft', 'The ship is to stop', 'The aircraft is going to ditch'], c: 0, why: 'Astern = no longer required. Ahead of the bow = follow in the direction shown.' } },
  { t: 'Picked up', s: 'Yes and no to the helicopter',
    set: { view: 'site', sig: 'V', heli: 'winch', pose: 'Y', smoke: true }, labels: ['Helicopter', 'Survivors'],
    b: `<p>The <b>helicopter</b> arrives and lowers a rescuer on the winch. The <b>survivors</b> can answer its crew with their arms:</p>
<ul><li>Both arms up, like a <b>Y</b>: <b>yes</b>, we need help.</li><li>One arm up, one down, like the stroke of an <b>N</b>: <b>no</b>, no help needed.</li><li>Smoke shows the wind. Secure loose things, stay in place, and wait until the crew waves you closer.</li></ul>`,
    acts: [['pose:Y', 'Yes'], ['pose:N', 'No'], ['night:0', 'Day'], ['night:1', 'Night'], ['view:site', 'Overview']],
    x: 'The arm signals Y and N are common practice in mountain rescue. They are not part of the ICAO table of ground signals. In the exam only the signals of Annex 12 count.',
    q: { q: 'A person on the ground raises both arms like a Y towards a helicopter. What does it mean?', a: ['Yes, we need help', 'No help needed', 'Do not land', 'Nothing found'], c: 0, why: 'Both arms up = Y = yes. One arm up and one down = N = no.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
const ELTN = { af: ['ELT(AF)', 'automatic fixed'], ap: ['ELT(AP)', 'automatic portable'], ad: ['ELT(AD)', 'automatic deployable'], s: ['ELT(S)', 'survival ELT'], dt: ['ELT(DT)', 'distress tracking'] };
const covC = () => S.sw / S.sp, boxTime = () => searchHours(BOX.w * BOX.h, S.sp, SRCH_KT), hmS = h => { const m = Math.round(h * 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; };
function lesVal(k) {
  switch (k) {
    case 'elt': return ELTN[S.elt].join(', '); case 'sys': return SYS[S.sys].n; case 'syspos': return SYS[S.sys].pos;
    case 'hours': return S.hours + (S.hours === 1 ? ' hour' : ' hours'); case 'drift': return nm1(DRIFT_KT * S.hours) + ' towards ' + r3(DRIFT_TO); case 'radius': return nm1(radiusAt(S.hours));
    case 'sp': return nm1(S.sp); case 'sw': return nm1(S.sw); case 'C': return String(+covC().toFixed(2)); case 'pod': return pct(podIdeal(covC())); case 'time': return hmS(boxTime());
    case 'cov': return SR.cov ? Math.round(coverAt(SR.cov, S.d) * 100) + ' %' : '–';
    case 'sig': return SIGNALS[S.sig].t; case 'sigm': return SIGNALS[S.sig].m.charAt(0).toLowerCase() + SIGNALS[S.sig].m.slice(1);
  } return '–';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'suche-rettung', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const BASE = { mode: 'search', sc: 'overdue', t: 0, pat: 'expand', sp: 2, sw: 2, d: 0, rate: 1, tgt: null, hours: 3, ship: 'direct', shipT: 0, sys: 'meo', gnss: true, rls: false, elt: 'af', sig: 'V', size: 8, ft: 500, reply: 'none', heli: 'off', pose: 'wave', smoke: true, night: false, play: true, showT: true, stopF: true, found: false, satT: 0 };
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff();
  Object.assign(S, BASE, s, { tgt: s.tgt ? { x: s.tgt[0], z: s.tgt[1] } : null });
  if (s.mode === undefined && PLACE_OF[s.view] === 'area') S.mode = 'search';
  if (s.full) { S.showT = false; S.rate = 2; }
  RP.t = 0; RP.w = 0; SR.key = ''; applyState(); go(s.view, true); syncUi();
}
// Knöpfe: «view:…», «t:min», «sc:…», «elt:…», «sys:…», «rls:0|1», «pat:…», «sp:n», «h:n», «sig:…», «size:n», «reply:…», «ship:…», «pose:…», «night:0|1», «mode:…», «tgt:show», «again», «tab:…»
function act(c) {
  if (c === 'again') { S.d = 0; S.found = false; S.shipT = 0; S.play = true; if (S.mode === 'search') { SR.key = ''; } changed(); syncUi(); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { S.mode = 'alert'; S.t = n; S.play = n === 0; }
  else if (k === 'sc') { S.mode = 'alert'; S.sc = v; S.t = Math.min(5, S.t); S.play = true; }
  else if (k === 'elt') { S.elt = v; go('wreck'); }
  else if (k === 'sys') { S.sys = v; S.satT = 0; S.gnss = v !== 'leo'; go(v === 'leo' ? 'satleo' : v === 'geo' ? 'satback' : 'sat'); }
  else if (k === 'rls') { S.rls = !!n; S.sys = 'meo'; go('sat'); }
  else if (k === 'mode') { S.mode = v; }
  else if (k === 'pat') { startSearch(v); }
  else if (k === 'sp') { S.sp = n; S.d = 0; S.found = false; S.play = true; if (S.mode === 'search') SR.key = ''; if (S.pat === 'expand' && S.view === 'plan') go('plan'); }
  else if (k === 'h') { S.hours = n; go(S.view === 'map' ? 'map' : 'plan'); }
  else if (k === 'sig') { S.sig = v; if (PLACE_OF[S.view] !== 'site') go('above'); }
  else if (k === 'size') S.size = n;
  else if (k === 'reply') { S.reply = v; S.night = v === 'lights'; RP.t = 0; S.play = true; go('reply'); }
  else if (k === 'ship') { S.mode = 'ship'; S.ship = v; S.shipT = 0; S.night = false; S.play = true; go('ship'); }
  else if (k === 'pose') S.pose = v;
  else if (k === 'night') S.night = !!n;
  else if (k === 'tgt') S.showT = !S.showT;
  applyState(); changed(); syncUi();
}
function startSearch(p) {
  S.mode = 'search'; S.pat = p; S.d = 0; S.found = false; S.play = true; SR.key = '';
  if (p === 'track') { S.sp = S.sw = 3; } if (p === 'home') { S.tgt = null; }
  go(p === 'contour' ? 'island' : S.view === 'map' && p !== 'home' ? 'map' : 'plan');
}
function lesActive(c) {
  if (c === 'again') return false; const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) { case 'view': return S.view === v; case 'sc': return S.mode === 'alert' && S.sc === v; case 'elt': return S.elt === v; case 'sys': return S.sys === v; case 'rls': return S.rls === !!n; case 'mode': return S.mode === v; case 'pat': return S.mode === 'search' && S.pat === v; case 'sp': return S.sp === n; case 'h': return S.hours === n; case 'sig': return S.sig === v; case 'size': return S.size === n; case 'reply': return S.reply === v; case 'ship': return S.ship === v; case 'pose': return S.pose === v; case 'night': return S.night === !!n; case 'tgt': return S.showT; }
  return false;
}
