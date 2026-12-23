// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Ausrüstung, Ansicht und den Ablauf ein, «run» schickt gleich
// etwas los. Laufende Werte über <span data-v="…">, die Nachricht mit ihren Antworttasten über <div data-m="ans">.
// Quellen: README.md.
const UP = t => `<b class="c-up">${t}</b>`, DN = t => `<b class="c-dn">${t}</b>`, ANS = '<div data-m="ans"></div>';
const LESSONS = [
  { g: 'Text instead of voice' },
  { t: 'A clearance as text', s: 'What CPDLC does',
    set: { view: 'route', lon: -21, on: true, auto: 12, rate: 4, run: 'up:climb' }, labels: ['A321neo', 'EGGX'],
    b: `<p>Controller and crew exchange written messages: <b>Controller-Pilot Data Link Communications</b>. Follow the light over the Atlantic. ${UP('Orange')} is an uplink from the controller, ${DN('blue')} a downlink from the crew.</p>
<ul><li>No misheard callsign, no wrong readback, no crowded frequency.</li><li>The message stays on the screen and can be read again.</li><li>But one exchange takes <b>one to three minutes</b>. Voice takes seconds.</li></ul><p>The diagram in the picture shows who sent what and when. Time runs down.</p>`,
    acts: [['run:up:climb', 'Climb clearance'], ['run:ask:lvl', 'Crew asks for a level'], ['view:near', 'Close to the aircraft'], ['view:dcdu', 'Cockpit display'], ['view:atc', 'Controller’s screen'], ['view:route', 'Whole route']],
    x: 'CPDLC is for messages that are not urgent. If something is urgent or unclear, use voice.',
    q: { q: 'What is CPDLC?', a: ['Written clearances and requests between controller and pilot', 'Position reports broadcast to everyone', 'A voice channel over satellite', 'Messages between the crew and the airline'], c: 0, why: 'Position reports by broadcast are ADS-B. Messages with the airline are AOC messages over ACARS.' } },
  { t: 'ACARS: out, off, on, in', s: 'The aircraft writes to its airline',
    set: { view: 'near', nm: 0, fl: 0, kt: 0, on: false, rate: 4, run: 'aoc:out' }, labels: ['A321neo', 'Airline operations'],
    b: `<p>Data link began with the airlines. Since <b>1978</b> ACARS sends short texts between aircraft and company. The first messages are sent <b>without the crew</b>:</p>
<ul><li><b>OUT</b>: doors closed, parking brake released.</li><li><b>OFF</b>: the wheels leave the runway.</li><li><b>ON</b>: touchdown.</li><li><b>IN</b>: parked, first door open.</li></ul><p>Sensors on doors, brake and landing gear trigger them. The airline knows block time and flight time to the minute.</p>`,
    acts: [['run:aoc:out', 'OUT'], ['run:aoc:off', 'OFF'], ['jfk:aoc:on', 'ON (New York)'], ['jfk:aoc:in', 'IN (New York)'], ['view:mcdu', 'On the MCDU']],
    x: 'ACARS: Aircraft Communications Addressing and Reporting System. OOOI reports are automatic.',
    q: { q: 'What triggers an OFF message?', a: ['The landing gear struts extend at lift-off', 'The pilot presses a key', 'The controller asks for it', 'The transponder passes 1,000 ft'], c: 0, why: 'OOOI times come from sensors. Off is the moment the aircraft leaves the ground.' } },
  { t: 'What travels over ACARS', s: 'ATIS, clearance, weather, loadsheet',
    set: { view: 'mcdu', nm: 0, fl: 0, kt: 0, on: false, rate: 4, mp: 'aoc', run: 'aoc:atis' },
    b: `<p>Ask for a service and read the answer on the MCDU. Nobody has to write anything down.</p>
<ul><li><b>D-ATIS</b>: the ATIS as text. You can fetch the one at destination long before you are in VHF range.</li><li><b>DCL</b>: departure clearance as text. Compare it with the flight plan and <b>accept it in time</b>, otherwise it expires.</li><li><b>Weather, loadsheet, engine reports</b>: from and to the airline.</li></ul>`,
    acts: [['run:aoc:atis', 'D-ATIS'], ['run:aoc:dcl', 'Departure clearance'], ['run:aoc:wx', 'Weather New York'], ['run:aoc:load', 'Loadsheet'], ['run:aoc:eng', 'Engine report'], ['view:near', 'Way of the message']],
    x: 'AOC is airline traffic. D-ATIS and DCL are air traffic services that also use data link.',
    q: { q: 'Which message is NOT an air traffic service?', a: ['Loadsheet', 'Departure clearance (DCL)', 'D-ATIS', 'CPDLC climb clearance'], c: 0, why: 'The loadsheet comes from the airline or its handling agent: AOC.' } },
  { t: 'On board', s: 'One computer, three radios',
    set: { view: 'board', lon: -21, on: true, auto: 0, rate: 4 }, labels: ['Data link computer', 'SATCOM antenna', 'VHF antenna', 'HF antenna', 'DCDU'],
    b: `<p>The skin is transparent. The <b>data link computer</b> (Airbus: ATSU) picks a radio and passes messages on. The thick moving line is the radio in use now: <b><span data-v="med"></span></b>.</p>
<ul><li><b>VHF 3</b> with the antenna under the belly. VHF 1 and 2 stay free for voice.</li><li><b>SATCOM</b> with the antenna on top.</li><li><b>HF</b> with the antenna in the front edge of the fin.</li></ul><p>In the cockpit: the DCDU for messages with the controller and the MCDU for logon, requests and airline messages. Boeing shows both on its large screens.</p>`,
    acts: [['lon:-4', 'Over England: VHF'], ['lon:-21', 'Over the ocean: SATCOM'], ['sat:', 'SATCOM fails'], ['sat:geo', 'SATCOM works'], ['view:seat', 'Cockpit']],
    x: 'VHF 3 is normally the data radio. Data link uses its own computer and does not disturb voice on VHF 1.',
    q: { q: 'Which radio normally carries data link over land in an airliner?', a: ['VHF 3', 'VHF 1', 'HF 1', 'The transponder'], c: 0, why: 'VHF 1 is for ATC voice, VHF 2 for the guard frequency or the company, VHF 3 for data.' } },
  { g: 'Four ways to the ground' },
  { t: 'VHF: old and new', s: '2,400 or 31,500 bits per second',
    set: { view: 'route', lon: -4, on: false, cov: 'vhf', rate: 4 }, labels: ['Shannon', 'Gander', 'Keflavik'],
    b: `<p>Blue is covered by VHF ground stations at FL350, red stripes are not. VHF needs a line of sight: about <b><span data-v="vhfr"></span></b> at this level.</p>
<table class="res"><tr><td><b>VHF ACARS</b> (Plain Old ACARS)</td><td>2,400 bit/s</td></tr><tr><td><b>VDL Mode 2</b></td><td>31,500 bit/s</td></tr><tr><td>220 characters, ACARS</td><td>0.73 s</td></tr><tr><td>220 characters, VDL Mode 2</td><td>0.06 s</td></tr></table><p>Many aircraft share one frequency. The radio listens first and sends only when the channel is free (<b>CSMA</b>). VDL Mode 2 uses 136.700 to 136.975 MHz.</p>`,
    acts: [['cov:vhf', 'Show coverage'], ['cov:', 'Hide coverage'], ['view:near', 'Close'], ['view:route', 'Whole route']],
    x: 'VDL Mode 2 has about 13 times the bit rate of VHF ACARS. ATN CPDLC in Europe uses VDL Mode 2.',
    q: { q: 'Why is there no VHF data link in the middle of the Atlantic?', a: ['No line of sight to a ground station', 'VHF is forbidden there', 'The bit rate is too low', 'The satellites block the frequency'], c: 0, why: 'VHF travels in a straight line. At FL350 the range is about 240 NM.' } },
  { t: 'Satellites, high and low', s: 'Geostationary or Iridium',
    set: { view: 'earth', lon: -30, on: true, auto: 10, cov: 'geo', sat: 'geo', rate: 4 }, labels: ['A321neo', 'Geostationary satellite'],
    b: `<p><b>Geostationary</b>: 35,786 km above the equator. A few satellites cover almost everything, but they do not see the poles. Beyond about <b>80°</b> latitude they are too low on the horizon.</p><p><b>Iridium</b>: 66 satellites at 780 km on polar orbits. They cover the <b>whole Earth</b> and move on quickly, so the connection jumps from one to the next.</p>`,
    acts: [['cov:geo', 'Geostationary'], ['view:pole', 'Look at the pole'], ['cov:iri', 'Iridium'], ['view:earth', 'Whole Earth'], ['run:ask:lvl', 'Send a request']],
    x: 'Polar flight: a geostationary satellite does not help north of about 80° N. Iridium or HF does.',
    q: { q: 'Which system still works over the North Pole?', a: ['Iridium satellites', 'Geostationary satellites', 'VHF ground stations', 'VDL Mode 2'], c: 0, why: 'Iridium orbits pass close to the poles. Geostationary satellites stand over the equator.' } },
  { t: 'HF data link', s: 'Far, but slow',
    set: { view: 'route', lon: -38, on: true, auto: 10, cov: 'hf', sat: '', rate: 10, run: 'ask:lvl' }, labels: ['A321neo', 'Shannon', 'Reykjavik', 'Riverhead'],
    b: `<p>This aircraft has no SATCOM. <b>HFDL</b> uses the ionosphere: the wave bends back to Earth far beyond the horizon. About 14 stations serve the world, the poles too.</p>
<ul><li>300 to 1,800 bit/s and long waiting times. One way takes about a minute here.</li><li>The computer looks for the best frequency itself. Nobody has to listen to HF noise.</li></ul><p>Last message: <b><span data-v="lat"></span></b> on the way.</p>`,
    acts: [['run:ask:lvl', 'Request over HF'], ['sat2:ask:lvl', 'Same over SATCOM'], ['cov:hf', 'Show coverage'], ['cov:', 'Hide coverage']],
    x: 'HFDL covers the poles, but is slower than SATCOM. How HF waves travel is in <a href="../funk/">Radio Propagation</a>.',
    q: { q: 'What is the main weakness of HF data link?', a: ['Slow and with long delays', 'It needs a line of sight', 'It works only over land', 'It cannot be used at night'], c: 0, why: 'HFDL reaches far, but has a low bit rate and long waiting times.' } },
  { t: 'The way through the network', s: 'The computer chooses',
    set: { view: 'route', lon: -13.6, on: true, auto: 10, rate: 4, run: 'ask:lvl' }, labels: ['A321neo', 'Network computer', 'EISN', 'EGGX', 'Shannon', 'Burum'],
    b: `<p>Typical order: <b>VHF</b> if there is one, then <b>SATCOM</b>, then <b>HF</b>. The crew does not notice the change. Now: <b><span data-v="med"></span></b>.</p>
<ul><li>A radio station or a satellite ground station receives the message.</li><li>The computer of the provider passes it on to the right centre. Follow the light: the detour can cross an ocean.</li><li>The reply finds its own way back.</li></ul><p>Fly west and watch the dotted line change from blue to yellow.</p>`,
    acts: [['lon2:-13.6:ask:lvl', 'In VHF range'], ['lon2:-21:ask:lvl', 'Mid-ocean'], ['hfo:ask:lvl', 'Without SATCOM'], ['view:earth', 'Whole Earth'], ['view:route', 'Route']],
    x: 'The crew chooses the centre with the logon. The box chooses the radio.',
    q: { q: 'An aircraft with VHF, SATCOM and HF data link leaves VHF coverage. What happens?', a: ['The system changes to SATCOM by itself', 'CPDLC ends', 'The crew must log on again', 'The controller must change the frequency'], c: 0, why: 'The data link computer changes the medium automatically. The CPDLC connection stays.' } },
  { g: 'Connecting' },
  { t: 'FANS or ATN', s: 'Two systems with one name',
    set: { view: 'route', lon: -11, on: true, auto: 10, cov: 'rule', rate: 4 }, labels: ['Europe', 'North Atlantic'],
    b: `<p>Both are called CPDLC, but they are two different systems. An aircraft may have one or both.</p>
<table class="res three"><tr><th></th><th>FANS 1/A</th><th>ATN B1</th></tr><tr><td>Where</td><td>Oceans, remote areas, USA</td><td>Europe</td></tr><tr><td>Way</td><td>ACARS over VHF, SATCOM, HF</td><td>VDL Mode 2 only</td></tr><tr><td>Position reports</td><td>with ADS-C</td><td>radar and ADS-B do it</td></tr><tr><td>Unanswered uplink</td><td>stays open</td><td>closes after 100 s</td></tr></table>`,
    acts: [['cov:rule', 'Show the areas'], ['cov:', 'Hide the areas'], ['lon2:0:up:climb', 'ATN over France'], ['lon2:-25:up:climb', 'FANS over the ocean']],
    x: 'FANS 1/A: ACARS based, ocean, with ADS-C. ATN B1: own network, continental Europe, VDL Mode 2.',
    q: { q: 'Which equipment is needed for CPDLC on the North Atlantic?', a: ['FANS 1/A', 'ATN B1', 'VDL Mode 2 only', 'ADS-B Out only'], c: 0, why: 'The oceanic centres use FANS 1/A CPDLC together with ADS-C.' } },
  { t: 'The logon', s: 'Introduce yourself to the computer',
    set: { view: 'mcdu', lon: 5.8, on: false, auto: 10, rate: 4, mp: 'notif' }, labels: [],
    b: `<p>The controller cannot write to an unknown aircraft. The crew enters the <b>four-letter code</b> of the centre and sends <b>NOTIFY</b>. Tap it on the screen or below.</p>
<ul><li>The ground compares flight number, registration and flight plan.</li><li>If everything fits, the <b>ground</b> opens the connection, not the crew.</li><li>Logon accepted does not mean connected. Wait for the active centre: <b><span data-v="unit"></span></b>.</li></ul><p>Now type two digits the wrong way round.</p>`,
    acts: [['run:logon:', 'Log on correctly'], ['run:logon:bad', 'RDY312 instead of RDY321'], ['view:route', 'Way of the logon'], ['view:dcdu', 'DCDU']],
    x: 'Oceanic first logon: 15 to 45 minutes before the boundary. Europe: 10 to 30 minutes. The flight number must be the same as in the flight plan.',
    q: { q: 'The logon is rejected. What do you check first?', a: ['Flight number as in the flight plan', 'The squawk', 'The altimeter setting', 'The VHF 1 frequency'], c: 0, why: 'The ground compares the logon with the flight plan. One wrong character is enough for a rejection.' } },
  { t: 'Who may give clearances', s: 'Current and next data authority',
    set: { view: 'route', lon: -14.2, on: true, auto: 10, rate: 4, run: 'xfer:' }, labels: ['EISN', 'EGGX', 'A321neo'],
    b: `<p>Only <b>one</b> centre may send clearances: the <b>Current Data Authority</b>. A second one can already be connected, but inactive: the <b>Next Data Authority</b>.</p>
<ul><li>Shannon announces Shanwick (NEXT DATA AUTHORITY).</li><li>The aircraft logs on there by itself.</li><li>Shannon sends <b>END SERVICE</b>. In the same moment Shanwick becomes active.</li></ul><p>Current: <b><span data-v="unit"></span></b>. Next: <b><span data-v="next"></span></b>.</p>`,
    acts: [['run:xfer:', 'Transfer from the start'], ['cut:end:', 'Cut the connection too early'], ['view:mcdu', 'Connection page'], ['view:route', 'Route'], ['rate:10', 'Faster']],
    x: 'Always check after the boundary that the right centre is active. If not, end the connection and log on again.',
    q: { q: 'How many centres can be the current data authority at the same time?', a: ['One', 'Two', 'Every connected centre', 'Two, one per pilot'], c: 0, why: 'One active connection. The next centre may be connected, but stays inactive.' } },
  { t: 'CONTACT or MONITOR', s: 'The frequency change',
    set: { view: 'dcdu', lon: -14.2, on: true, auto: 0, rate: 4, run: 'xfer:,wait:' }, labels: [],
    b: `<p>With the change of the data link comes the change of the voice frequency. Read carefully and answer:</p>
<ul><li>${UP('CONTACT')}: change the frequency and <b>call</b>.</li><li>${UP('MONITOR')}: change the frequency and <b>listen</b>. Do not call.</li></ul>${ANS}<p>On HF a SELCAL check on first contact is part of it. In Europe crews normally check in by voice.</p>`,
    acts: [['run:xfer:,wait:', 'MONITOR'], ['run:xfer:contact,wait:', 'CONTACT'], ['ans:WILCO', 'Answer WILCO'], ['view:route', 'Route'], ['view:dcdu', 'DCDU']],
    x: 'CPDLC does not replace the voice frequency. You always keep a listening watch.',
    q: { q: 'The uplink says MONITOR EGGX SHANWICK HF 5598. What do you do?', a: ['Tune and listen, do not call', 'Tune and call at once', 'Log on again', 'Answer ROGER and stay on the frequency'], c: 0, why: 'MONITOR means listening watch. CONTACT means call. Both are answered with WILCO.' } },
  { g: 'Reading and answering' },
  { t: 'Take an uplink apart', s: 'Elements, numbers, answer',
    set: { view: 'dcdu', lon: -21, on: true, auto: 0, rate: 1, run: 'up:climb' }, labels: [],
    b: `<p>Every line is a fixed message element with a number. Only the blue values change. That is why it cannot be mistyped or misheard.</p>${ANS}<ul><li>At the top: centre, time and status. <b>OPEN</b> means: not answered yet.</li><li>Below: the possible answers. Tap a key on the display, then <b>SEND</b>.</li><li>Both pilots read it <b>silently and separately</b>. Then they compare. Only then does one of them answer.</li></ul>`,
    acts: [['run:up:climb', 'Climb and report'], ['run:up:dct', 'Direct'], ['run:up:two', 'Two clearances in one'], ['view:seat', 'Seat'], ['view:dcdu', 'Display']],
    x: 'UM: uplink message, DM: downlink message. UM20 is a climb clearance, DM0 is WILCO.',
    q: { q: 'What do both pilots do before they answer a clearance?', a: ['Each reads it alone, then they compare', 'Only the pilot flying reads it', 'They read it back by voice', 'They print it and file it'], c: 0, why: 'If one pilot reads aloud, the other hears what the first believes to read. Independent reading finds errors.' } },
  { t: 'Which answer fits?', s: 'WILCO, AFFIRM, ROGER',
    set: { view: 'dcdu', lon: -21, on: true, auto: 0, rate: 1, run: 'up:climb' }, labels: [],
    b: `<p>The display offers only the answers that fit the message. Read, decide, answer.</p><table class="res"><tr><td>Clearance or instruction</td><td>WILCO / UNABLE</td></tr><tr><td>Question</td><td>AFFIRM / NEGATIVE</td></tr><tr><td>Information</td><td>ROGER / UNABLE</td></tr><tr><td>WHEN CAN YOU, CONFIRM</td><td>a report</td></tr></table>${ANS}<p><b>Careful</b>: CAN YOU, WHEN CAN YOU and EXPECT are <b>not clearances</b>. The level stays the same.</p>`,
    acts: [['run:up:climb', 'Clearance'], ['run:up:can', 'Can you …?'], ['run:up:exp', 'Expect …'], ['run:up:when', 'When can you …?'], ['run:up:conf', 'Confirm level']],
    x: 'WILCO: I will comply. AFFIRM: yes. ROGER: I have received it. Do not climb after answering a question.',
    q: { q: 'Uplink: WHEN CAN YOU ACCEPT FL390. What does it mean?', a: ['A question. Stay at the present level', 'Climb to FL390 when able', 'Expect a descent', 'FL390 is assigned at pilot’s discretion'], c: 0, why: 'WHEN CAN YOU ACCEPT is a question for planning, no clearance.' } },
  { t: 'One message, one answer', s: 'UNABLE applies to everything',
    set: { view: 'dcdu', lon: -21, on: true, auto: 0, rate: 1, run: 'up:two' }, labels: [],
    b: `<p>This uplink holds two clearances: a climb with a time limit <b>and</b> a direct. You can do the direct, but you are too heavy for the climb.</p>${ANS}<ul><li>There is only <b>one</b> answer for the whole message.</li><li>One part does not work: <b>UNABLE</b> for all of it. Then ask for the part you can do.</li><li>Studies: crews overlook a part of long messages more often than with short ones. Controllers should send few elements.</li></ul>`,
    acts: [['run:up:two', 'Send it again'], ['ans:WILCO', 'WILCO'], ['ans:UNABLE', 'UNABLE'], ['ask:dct', 'Then: request direct']],
    x: 'You cannot accept half a message. UNABLE refuses all its elements.',
    q: { q: 'You can comply with one of two clearances in a single uplink. Correct answer?', a: ['UNABLE, then request what is possible', 'WILCO and fly only one part', 'ROGER', 'No answer until both are possible'], c: 0, why: 'The answer always applies to the complete message.' } },
  { t: 'The word AT', s: 'Conditional clearances',
    set: { view: 'near', lon: -28.6, on: true, auto: 8, rate: 20, ins: 'prof', run: 'cond:' }, labels: ['30° West', 'A321neo'],
    b: `<p>${UP('MAINTAIN FL350. AT 30W CLIMB TO AND MAINTAIN FL370.')} The climb begins <b>at 30° West</b>, not now. Orange in the diagram is what is cleared, blue what is flown.</p>
<ul><li>In one real case a crew left its level about <b>half an hour too early</b>. The AT was overlooked.</li><li>In a study about one pilot in five misread such a clearance.</li><li>That is why MAINTAIN comes first. Read the whole message, then repeat it to the other pilot in your own words.</li></ul>`,
    acts: [['run:cond:', 'Flown correctly'], ['run:cond:trap', 'AT overlooked'], ['view:dcdu', 'Read the message'], ['view:near', 'Outside']],
    x: 'AT: only from this point or time. BY: finished before this point or time.',
    q: { q: 'AT 30W CLIMB TO AND MAINTAIN FL370. You are at 27° W. What do you do?', a: ['Stay at the level until 30° W', 'Climb now to be level at 30° W', 'Climb now, slowly', 'Ask by CPDLC for FL370'], c: 0, why: 'AT starts the climb at the position. To be level there, the clearance would say BY.' } },
  { t: 'Asking the controller', s: 'Requests by the crew',
    set: { view: 'near', lon: -35, on: true, auto: 10, rate: 4, run: 'ask:wx' }, labels: ['A321neo', 'CZQX'],
    b: `<p>Weather ahead: ${DN('REQUEST WEATHER DEVIATION')}. The request is not a clearance. Wait for the answer, then turn. When you are back on track: BACK ON ROUTE.</p>
<ul><li><b>One</b> request per message. With two, the controller would have to refuse both if one is not possible.</li><li>Do not send the same request twice. If nothing comes, ask by voice.</li></ul>`,
    acts: [['run:ask:wx', 'Weather deviation'], ['run:ask:lvl', 'Higher level'], ['run:ask:dct', 'Direct'], ['refuse:ask:lvl', 'Controller refuses'], ['view:mcdu', 'Request page'], ['view:near', 'Outside']],
    x: 'Send one request per message and keep it short. Free text only if no fixed element fits.',
    q: { q: 'You want a higher level and a direct. How do you ask by CPDLC?', a: ['Two separate messages', 'One message with both', 'Free text with both', 'Level by CPDLC only after landing'], c: 0, why: 'One request per message, so that the controller can answer each one alone.' } },
  { t: 'The clock is running', s: '100 seconds in Europe',
    set: { view: 'dcdu', lon: 1, on: true, auto: 0, rate: 1, run: 'up:climb' }, labels: [],
    b: `<p>ATN CPDLC over Europe has a hard limit: the crew has <b>100 seconds</b>. After that the message closes and cannot be answered any more.</p>${ANS}<ul><li>Need more time? <b>STANDBY</b> starts the clock again. The message stays open and needs a real answer later.</li><li>After a time-out: <b>voice</b>.</li><li>In the background the aircraft confirms every message within 40 seconds (LACK). That is not a WILCO.</li></ul>`,
    acts: [['run:up:climb', 'New clearance'], ['ans:STANDBY', 'STANDBY'], ['late:up:climb', 'Do nothing for 100 s'], ['ans:WILCO', 'WILCO']],
    x: 'STANDBY is not an answer to the clearance. It only buys time.',
    q: { q: 'An ATN uplink closes with a time-out. What do you do?', a: ['Clarify by voice', 'Comply anyway', 'Wait for the next message', 'Log on again'], c: 0, why: 'The controller does not know what you do. A time-out is always solved by voice.' } },
  { t: 'RCP 240', s: 'Four minutes for one exchange',
    set: { view: 'route', lon: -36, on: true, auto: 15, rate: 4, run: 'up:climb' }, labels: ['A321neo', 'CZQX'],
    b: `<p>Aircraft may fly closer together only if the controller can intervene quickly. <b>RCP 240</b>: the complete exchange has to be finished in <b>240 s</b> (99.9 %), and in <b>210 s</b> in 95 % of cases.</p><div data-m="rcp"></div><p>The largest part that you control is your own answer: about <b>60 seconds</b>. RSP 180 is the matching requirement for position reports: 180 s.</p>`,
    acts: [['rcp:ok', 'SATCOM, quick crew'], ['rcp:slow', 'SATCOM, slow crew'], ['rcp:hf', 'HF data link'], ['run:up:climb', 'Fly it']],
    x: 'PBCS: RCP 240 for communication and RSP 180 for surveillance. Both are needed for the reduced separation on the North Atlantic.',
    q: { q: 'What does RCP 240 describe?', a: ['Time for a complete communication exchange', 'Distance to the next aircraft in NM', 'Frequency of the data radio', 'Interval between position reports'], c: 0, why: 'RCP: Required Communication Performance, in seconds, from the controller’s message to the answer.' } },
  { t: 'The message from yesterday', s: 'Delayed uplinks',
    set: { view: 'near', lon: -36, on: true, auto: 0, rate: 20, run: 'up:max,ans:auto,slow:climb' }, labels: ['A321neo'],
    b: `<p>A clearance gets stuck in the network and arrives minutes later. By then other traffic may be at this level.</p>
<ul><li>That is why the centre sends at the start: SET MAX UPLINK DELAY VALUE TO 300 SEC. Answer <b>ROGER</b> and enter the value.</li><li>If a message is older than this, the avionics warns or rejects it.</li><li>Then: do <b>not comply</b>. Ask by voice.</li></ul>`,
    acts: [['run:up:max,ans:auto,slow:climb', 'With the limit set'], ['run:slow:climb', 'Without the limit'], ['view:dcdu', 'DCDU'], ['view:near', 'Outside']],
    x: 'Compare the time in the message with the clock. An old clearance is no clearance.',
    q: { q: 'A climb clearance is marked as a delayed uplink. What do you do?', a: ['Do not comply, contact ATC by voice', 'Comply at once', 'Answer WILCO and wait', 'Delete it and say nothing'], c: 0, why: 'The traffic situation may have changed. The controller has to confirm it by voice.' } },
  { g: 'Limits and rules' },
  { t: 'When voice is better', s: 'Text is slow',
    set: { view: 'atc', lon: 0, on: true, auto: 25, rate: 4, run: 'up:climb' }, labels: [],
    b: `<p>You are the controller. Send a message with the buttons in the picture and count how long the answer takes. Two aircraft closing at 900 kt cover <b>15 NM</b> in one minute. That is why some things belong on the radio.</p>
<ul><li><b>Urgent</b>: conflict, avoiding action, emergency.</li><li>Something is <b>unclear</b>.</li><li>A clearance must be <b>corrected</b>.</li><li>A dialogue has <b>timed out</b>.</li></ul><p>If voice corrects a message that is still open: answer the message <b>UNABLE</b>, fly what was said.</p>`,
    acts: [['run:up:climb', 'Clearance'], ['run:up:mic', 'Check stuck microphone'], ['xfer:', 'Transfer'], ['view:dcdu', 'In the cockpit'], ['view:atc', 'Controller']],
    x: 'Radio blocked by a stuck microphone? The controller can reach everybody by CPDLC: CHECK STUCK MICROPHONE.',
    q: { q: 'Which message belongs on the radio and not on CPDLC?', a: ['Turn right immediately', 'Squawk change', 'Direct to a waypoint in 200 NM', 'Expect FL370'], c: 0, why: 'Time-critical instructions are given by voice.' } },
  { t: 'Data link fails', s: 'Back to the radio',
    set: { view: 'near', lon: -4, on: true, auto: 10, rate: 4, run: 'vhf:0,up:climb' }, labels: ['A321neo'],
    b: `<p>Over Europe ATN has only one way: VDL Mode 2. If the VHF data radio fails, no message gets through, although SATCOM still works.</p>
<ul><li>One message fails: <b>CPDLC MESSAGE FAILURE</b>, then the request by voice.</li><li>The whole system fails: <b>CPDLC FAILURE</b>. From then on, everything by voice.</li><li>The centre fails: <b>ALL STATIONS CPDLC FAILURE</b>.</li><li>Open messages: treat them as not sent and clarify them by voice.</li></ul>`,
    acts: [['run:vhf:0,up:climb', 'Radio fails in Europe'], ['ocean:vhf:0,up:climb', 'Same over the ocean'], ['run:vhf:1,up:climb', 'Everything works'], ['view:atc', 'Controller']],
    x: 'FANS over the ocean has several ways and changes by itself. ATN over Europe has one.',
    q: { q: 'Your CPDLC fails in flight. What comes first?', a: ['Tell ATC by voice: CPDLC FAILURE', 'Squawk 7600', 'Land at the nearest aerodrome', 'Log on to the next centre'], c: 0, why: 'Voice still works, so 7600 (radio failure) would be wrong.' } },
  { t: 'Emergency', s: 'One key, two systems',
    set: { view: 'route', lon: -42, on: true, auto: 10, rate: 4 }, labels: ['A321neo', 'CZQX'],
    b: `<p>Cabin pressure is lost over the ocean. HF voice can take a while. ${DN('MAYDAY MAYDAY MAYDAY')} by CPDLC reaches the controller in seconds.</p>
<ul><li>First fly the aircraft, then navigate, then communicate.</li><li>The CPDLC emergency message can also switch <a href="../adsb/">ADS-C</a> to emergency mode: more reports.</li><li><b>Then voice</b> as soon as possible. Set 7700 as well.</li></ul>`,
    acts: [['run:may:', 'Send MAYDAY'], ['view:dcdu', 'DCDU'], ['view:atc', 'Controller'], ['view:route', 'Route']],
    x: 'In an emergency use whatever reaches ATC quickest. Voice stays the first choice as soon as there is contact.',
    q: { q: 'Emergency over the ocean, no voice contact yet. Is CPDLC allowed?', a: ['Yes, with the emergency message', 'No, only 121.5 MHz', 'No, only by satellite telephone', 'Only after landing'], c: 0, why: 'CPDLC has emergency elements such as MAYDAY. It is a permitted and quick way.' } },
  { t: 'Where you need it', s: 'Airspace and flight plan',
    set: { view: 'route', lon: -21, on: true, auto: 10, cov: 'rule', rate: 4 }, labels: ['North Atlantic', 'Europe'],
    b: `<p>Two areas ask for data link, each with its own system. They are coloured on the globe.</p><table class="res"><tr><td><b>Europe</b></td><td>above FL285: ATN B1</td></tr><tr><td><b>North Atlantic</b></td><td>FL290 to FL410:<br>FANS 1/A and ADS&#8209;C</td></tr><tr><td>Closest tracks (PBCS)</td><td>RCP 240 and RSP 180</td></tr></table>
<p>Exceptions exist for old, small and some other aircraft, and for a few North Atlantic areas with radar or north of 80° N. Item 10a of the flight plan says what you have:</p>
<table class="res"><tr><td><b>J1</b></td><td>ATN, VDL Mode 2</td></tr><tr><td><b>J2</b></td><td>FANS 1/A, HFDL</td></tr><tr><td><b>J4</b></td><td>FANS 1/A, VDL Mode 2</td></tr><tr><td><b>J5</b></td><td>FANS 1/A, SATCOM Inmarsat</td></tr><tr><td><b>J7</b></td><td>FANS 1/A, SATCOM Iridium</td></tr></table>`,
    acts: [['cov:rule', 'Show the areas'], ['cov:', 'Hide'], ['view:earth', 'Whole Earth'], ['view:route', 'Route']],
    x: 'Europe FL285, North Atlantic FL290 to FL410. J codes in item 10a are for CPDLC, D1 for ADS-C.',
    q: { q: 'From which level is CPDLC required in European airspace?', a: ['Above FL285', 'Above FL195', 'Above FL245', 'Above FL410'], c: 0, why: 'EU rule: IFR flights above FL285, with some exceptions. North Atlantic: FL290 to FL410.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'datalink', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }

/* ---------- Laufende Werte und Bausteine ---------- */
function lesVal(k) {
  const p = se.pm; if (k === 'med') return p ? MED[p.k].n : 'no way to the ground'; if (k === 'unit') return se.act ? se.act + ' ' + unitOf(se.act).n : 'none'; if (k === 'next') return se.nxt ? se.nxt + ' ' + unitOf(se.nxt).n + (se.inact ? ', connected' : ', not yet connected') : 'none';
  if (k === 'vhfr') return Math.round(horizonNm(100, se.fl * 100)) + ' NM'; if (k === 'lat') { const m = [...se.M].reverse().find(q => q.lat && !q.svc); return m ? Math.round(Math.min(m.lat, se.t - m.t0)) + ' s' : '–'; } return '';
}
function ansHtml() {
  const m = curM(); if (!m) return `<div class="msgc empty">${se.act ? 'Waiting for a message …' : 'Not connected'}</div>`;
  const op = m.dir === 'up' && (m.stat === 'open' || m.stat === 'standby'), l = m.stat === 'open' ? leftS(se, m) : null, st = STATT(m);
  return `<div class="msgc ${m.dir}"><small>${m.dir === 'up' ? 'From' : 'To'} ${m.unit} · ${utcS(m.t0)}<i class="${/OUT|LATE|FAIL/.test(st) ? 'bad' : ''}">${l === null ? st : Math.ceil(l) + ' s left'}</i></small>${m.els.map(e => `<p>${e.t}<em>${e.c}</em></p>`).join('')}${op ? `<div class="ansb">${OPT[m.need].filter(o => !(m.stat === 'standby' && o === 'STANDBY')).map(o => `<button type="button" data-ans="${o}">${o === 'REPORT' ? 'Send report' : o}</button>`).join('')}</div>` : ''}</div>`;
}
const RCPS = { ok: [12, 25, 12, 'SATCOM, crew answers in 25 s'], slow: [12, 190, 12, 'SATCOM, crew needs 190 s'], hf: [90, 50, 90, 'HF data link, crew answers in 50 s'] };
function rcpHtml() { const c = RCPS[S.rcp], r = rcp(c[0], c[1], c[2]), P_ = [['ATC writes', 15, '#9b7bd8'], ['Uplink', c[0], COL.up], ['Crew', c[1], '#e0508a'], ['Downlink', c[2], COL.dn]], w = v => (v / 260 * 100).toFixed(1); return `<div class="rcp"><div class="bar">${P_.map(p => `<i style="width:${w(p[1])}%;background:${p[2]}"></i>`).join('')}<u style="left:${w(210)}%"></u><u style="left:${w(240)}%"></u><s style="left:${w(210)}%">210</s><s class="r" style="left:${w(240)}%">240 s</s></div><ul>${P_.map(p => `<li><i style="background:${p[2]}"></i>${p[0]} ${p[1]} s</li>`).join('')}</ul><b class="${r.ok95 ? 'ok' : 'bad'}">${r.T} s: ${r.ok95 ? 'well inside' : r.ok ? 'over 210 s, may happen in 5 % of cases only' : 'over 240 s, not acceptable'}</b></div>`; }
function logHtml() { const L = se.M.slice(-7).reverse(); if (!L.length) return '<p class="scrcap">No messages yet.</p>'; return L.map(m => `<div class="logr ${m.net === 'AOC' ? 'aoc' : m.svc ? 'svc' : m.dir}"><b>${m.els.map(e => e.t).join(' · ')}</b><small>${m.dir === 'up' ? 'Uplink' : 'Downlink'} · ${m.med ? MED[m.med].s + ', ' + Math.round(m.lat) + ' s' : 'no link'} · ${m.stat === 'way' ? 'on the way' : m.stat === 'fail' ? 'not sent' : m.stat === 'reject' ? 'rejected' : m.stat === 'late' ? 'too old' : m.stat === 'out' ? 'time-out' : m.stat === 'open' && m.dir === 'up' ? 'open' : m.stat === 'standby' ? 'STANDBY' : m.rsp && m.dir === 'up' ? m.rsp : 'delivered'}</small></div>`).join(''); }
function lnkHtml() { const L = se.lk; if (!L) return ''; const p = se.pm, r = (k, n, x) => `<tr class="${p && (p.k === k || k === 'vhf' && p.k === 'vdl') ? 'on' : ''}"><td><i class="dot" style="background:${MED[k].c}"></i>${n}</td><td>${x}</td></tr>`; return `<table class="res lnk">${r('vhf', 'VHF', !se.eq.vhf ? 'radio off' : L.vhf ? L.vhf.g.n + ', ' + Math.round(L.vhf.d) + ' NM' : 'no station in sight')}${r('geo', 'Geostationary', L.geo ? Math.round(L.geo.e) + '° above horizon' : 'not visible')}${r('iri', 'Iridium', L.iri ? 'visible' : 'not visible')}${r('hf', 'HF', !se.eq.hf ? 'radio off' : L.hf ? L.hf.g.n + ', ' + Math.round(L.hf.d) + ' NM' : 'none')}</table>`; }
const MH = { ans: ansHtml, rcp: rcpHtml, log: logHtml, lnk: lnkHtml };
function fillM() { $$('[data-m]').forEach(e => { if (!e.offsetParent && e._h !== undefined) return; const h = MH[e.dataset.m](); if (e._h !== h) { e._h = h; e.innerHTML = h; } }); $$('[data-v]').forEach(e => { if (!e.dataset.v || e.closest('#camSeg')) return; const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); }
function lesAfter() { fillM(); }

/* ---------- Ablauf einstellen ---------- */
const DEF = { view: 'route', lon: -21, nm: -1, fl: 350, kt: 450, on: true, auto: 12, vhf: 1, sat: 'geo', hf: 1, cov: '', ins: 'lad', mp: 'notif', rate: 4 };
let CFG = Object.assign({}, DEF);
// neuer Dialog mit den Vorgaben aus CFG, «over» ändert sie für diesen einen Lauf
function restart(over) {
  const c = Object.assign({}, CFG, over), nm = c.nm >= 0 ? c.nm : nmAtLon(c.lon); se = S.sesO = newSes({ nm, fl: c.fl, kt: c.kt, on: c.on, auto: c.auto, eq: { vhf: c.vhf, sat: c.sat, hf: c.hf }, seed: 4711 });
  se.path = []; S.pf = c.fl; S.pl0 = lonAt(nm); S.pl1 = S.pl0 - 2.6; S.mi = 0; S.pre = null; S.end = 0; pwK = lkK = 'x'; lW = 45; callT = 0; dcK = mcK = '';
}
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); CFG = Object.assign({}, DEF, s); S.cov = CFG.cov; S.ins = CFG.ins; S.mp = CFG.mp; S.rate = CFG.rate; S.play = true; S.rcp = 'ok'; S.last = s.run ? 'run:' + s.run : ''; restart(); go(CFG.view); if (s.run) { runL(s.run); skip(); } syncUi();
}
// Bei Zeit ×1 im Cockpit nicht auf den Funkweg warten: bis kurz vor die Ankunft der Nachricht springen
function waitUp() { for (let i = 0; i < 400 && !se.M.some(m => m.dir === 'up' && !isVoice(m) && (m.stat === 'open' || m.stat === 'way' && m.t1 - se.t < 6)); i++) step(se, 1); }
function skip() { if (S.rate !== 1 || S.view !== 'dcdu') return; const m = se.M.find(q => q.dir === 'up' && q.stat === 'way'); if (m) step(se, Math.max(0, m.t1 - se.t - 1.5)); }
const runL = l => l.split(',').forEach(c => one(c));
function one(c) {   // einzelne Handlung im laufenden Dialog
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1); S.mi = 0;
  if (k === 'wait') waitUp(); else if (k === 'up') { if (!uplink(se, v)) say('red', 'No connection', 'The controller cannot send', 3500); } else if (k === 'ask') ask(se, v, S.ref ? { no: 1 } : {}); else if (k === 'logon') { if (se.act && !v && !se.nxt) { say('blue', 'Connected to ' + se.act, 'The next logon follows by itself', 4000); return; } if (se.nxt && !v) return; logon(se, v && v !== 'bad' ? v : unitAt(nmOf(se)).id, { bad: v === 'bad' }); }
  else if (k === 'xfer') { if (!se.act) { say('red', 'No connection', 'Log on first', 3500); return; } if (se.nxt) { say('blue', 'Transfer is running', 'Next: ' + se.nxt, 3000); return; } transfer(se, { contact: v === 'contact' }); } else if (k === 'end') { if (se.act) endService(se); } else if (k === 'cond') condUp(se, v === 'trap', -30); else if (k === 'may') mayday(se); else if (k === 'aoc') acars(se, v);
  else if (k === 'ans') { if (v === 'auto') se.auto = 6; else if (!answerM(v)) say('blue', 'Nothing to answer', 'Send a message first', 3000); } else if (k === 'slow') { const t = se.t; at(se, 60, () => { const m = uplink(se, v, { delay: 420 }); if (m) m.want = 'UNABLE'; }); }
  else if (k === 'vhf' || k === 'hf') { se.eq[k] = +v; CFG[k] = +v; } else if (k === 'sat') { se.eq.sat = v; CFG.sat = v; }
}
// Vorspann eines Knopfs: von vorn beginnen («run»), mit anderer Ausrüstung oder an einem anderen Ort
const PRE = { run: () => ({}), jfk: () => ({ nm: O.nm - 1 }), sat2: () => ({ sat: 'geo' }), hfo: () => ({ sat: '', lon: -30 }), cut: () => ({}), refuse: () => ({}), late: () => ({}), ocean: () => ({ lon: -30 }) };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); stage.dataset.act = c;
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'mp' || k === 'cov' || k === 'ins' || k === 'rcp') { S[k] = v; if (k === 'cov' && (inAc() || S.view === 'atc')) go('route'); syncUi(); return; } if (k === 'rate') { S.rate = +v; syncUi(); return; }
  S.play = true; if (k === 'lon') { CFG.lon = +v; CFG.nm = -1; restart(); S.last = c; if (!inAc()) go(S.view); syncUi(); return; }
  if (k === 'lon2') { const j = v.indexOf(':'); restart({ lon: +v.slice(0, j), nm: -1 }); runL(v.slice(j + 1)); S.last = c; if (!inAc()) go(S.view); syncUi(); return; }
  if (PRE[k]) { if (k === 'run') CFG.vhf = 1; restart(PRE[k]()); S.ref = k === 'refuse'; if (k === 'late') { se.auto = 0; S.rate = 10; } else S.rate = CFG.rate; runL(v); S.ref = false; skip(); S.last = c; if (!inAc() && S.view !== 'atc') go(S.view); syncUi(); return; }
  if (k === 'ans' && !openUp(se).length && /^run:/.test(S.last)) { act(S.last); for (let i = 0; i < 60 && !openUp(se).length; i++) step(se, 1); }   // schon beantwortet: dieselbe Nachricht noch einmal
  one(c); syncUi();
}
function lesActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); return k === 'view' ? S.view === v : k === 'cov' || k === 'ins' || k === 'mp' || k === 'rcp' ? S[k] === v : k === 'rate' ? S.rate === +v : k === 'sat' ? se.eq.sat === v : k === 'vhf' || k === 'hf' ? !!se.eq[k] === (v === '1') : PRE[k] || k === 'lon' || k === 'lon2' ? S.last === c : false; }
