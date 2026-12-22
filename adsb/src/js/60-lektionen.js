// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Schauplatz, Sensoren, Luftfahrzeug, Zeit und Ansicht ein. Laufende
// Werte über <span data-v="…">, die Bits einer Nachricht über <div data-m="…">. Quellen: ICAO Annex 10 IV und Doc 4444, (EU) 2023/1770,
// Eurocontrol «Wide Area Multilateration», ICAO-Kurse zu ADS-B und ADS-C, EASA SIB 2022-02.
const cw = (k, t) => `<b class="c-${k}">${t}</b>`, PSRw = cw('psr', 'primary radar'), SSRw = cw('ssr', 'SSR'), MLw = cw('mlat', 'multilateration'), ADw = cw('ads', 'ADS-B');
const see4 = 'psr ssr mlat ads';
const LESSONS = [
  { g: 'What the controller sees' },
  { t: 'Four ways to see an aircraft', s: 'Two questions sort them all',
    set: { view: 'over', src: see4, rx: 'peaks', radN: true, from: 330 }, labels: ['A321neo', '777-9', 'Radar Lägern'],
    b: `<p>Six aircraft over the Alps, four kinds of sensor. Two questions sort them. Does the aircraft have to <b>help</b> (cooperative)? And who finds the position: the <b>ground</b> (independent) or the <b>aircraft itself</b> (dependent)?</p>
<ul class="src4"><li>${cw('psr', 'Primary radar')}: no help needed, ground measures.</li><li>${cw('ssr', 'SSR, Mode S')}: transponder answers, ground measures.</li><li>${cw('mlat', 'Multilateration')}: transponder sends, ground measures.</li><li>${cw('ads', 'ADS-B')}: the aircraft reports its own position.</li></ul><p>Tap an aircraft. The values show which sensor has it, and why not.</p>`,
    acts: [['foc:a321', 'A321neo'], ['foc:c172', 'Cessna 172'], ['foc:h145', 'H145 in the valley'], ['foc:ask21', 'ASK 21 glider'], ['view:scope', 'Controller’s screen'], ['view:over', 'Overview']],
    x: 'PSR: independent, non-cooperative. SSR and multilateration: independent, cooperative. ADS-B and ADS-C: dependent, cooperative.',
    q: { q: 'Which system is dependent and cooperative?', a: ['ADS-B', 'Primary radar', 'SSR Mode S', 'Multilateration'], c: 0, why: 'With ADS-B the ground depends on the position that the aircraft works out itself. SSR and multilateration measure it on the ground.' } },
  { t: 'Reality and screen', s: 'The glider has no name',
    set: { view: 'scope', src: 'psr', rx: 'peaks', truth: true, foc: 'ask21', from: 330 },
    b: `<p>This is the controller’s screen, with only ${PSRw} switched on. The grey shapes show what is <b>really</b> there. A yellow cross is an echo: a place, but <b>no callsign and no level</b>.</p>
<ul><li>Add ${SSRw}: now the targets have names and levels. The ASK 21 glider has no transponder and stays a cross.</li><li>The crosses reach only <b>60 NM</b> from the radar. An echo weakens with the fourth power of the distance.</li><li>Letters under each label show the sources: P, S, M, A.</li></ul>`,
    acts: [['src:psr', 'Primary only'], ['src:psr ssr', '+ SSR'], ['src:psr ssr mlat ads', 'All sources'], ['truth:0', 'Hide reality'], ['truth:1', 'Show reality'], ['view:over', 'See it in 3D']],
    x: 'Many countries no longer have primary radar for en-route control. An aircraft without a transponder can then be invisible to the controller.',
    q: { q: 'A glider without transponder flies near a TMA. Which sensor can show it?', a: ['Primary radar only', 'SSR Mode S', 'ADS-B ground station', 'Multilateration'], c: 0, why: 'All other systems need a signal from the aircraft.' } },
  { t: 'Behind the mountain', s: 'Every sensor needs a line of sight',
    set: { view: 'over', src: 'ssr', cov: 'ssr', covFt: 10000, foc: 'c172', rx: 'none', from: 560 }, labels: ['Radar Lägern', 'Cessna 172'],
    b: `<p>1030 and 1090 MHz travel in a straight line. The sheet lies at <b><span data-v="covft"></span></b>. Pink: the radar on the Lägern can see an aircraft there. Red stripes: it cannot. Covered: <b><span data-v="pct"></span></b>.</p>
<ul><li>Move the sheet up. How high must it be before the south is covered?</li><li>The Cessna is in a valley at 5,000 ft. A ridge cuts the beam.</li><li>Over flat land: range in NM ≈ <b>1.23 × (√h₁ + √h₂)</b>, heights in ft.</li></ul>`,
    acts: [['covFt:5000', '5,000 ft'], ['covFt:10000', '10,000 ft'], ['covFt:18000', '18,000 ft'], ['covFt:30000', '30,000 ft'], ['cov:', 'Sheet off'], ['view:side', 'Look at the Cessna']],
    x: 'Range question: FL250 and an antenna at 100 ft: 1.23 × (158 + 10) ≈ 207 NM. The formula knows no mountains.',
    q: { q: 'An aircraft is at 10,000 ft, the antenna at sea level. Theoretical range over flat land?', a: ['About 123 NM', 'About 100 NM', 'About 175 NM', 'About 250 NM'], c: 0, why: '1.23 × √10,000 = 1.23 × 100 = 123 NM.' } },
  { g: 'ADS-B' },
  { t: 'Automatic, dependent, broadcast', s: 'Four words, one system',
    set: { view: 'chase', foc: 'a321', src: 'ads', rx: 'peaks', radN: false, from: 200, rate: 1 }, labels: ['A321neo'],
    b: `<p>Nobody asks this A321neo anything. Its transponder calls out its own position again and again on <b>1090 MHz</b>.</p>
<ul><li><b>Automatic</b>: no pilot action and no interrogation.</li><li><b>Dependent</b>: the position comes from the navigation system on board, normally GNSS.</li><li><b>Surveillance</b>: position, level, speed and callsign for ATC.</li><li><b>Broadcast</b>: to everyone. The sender does not know who listens.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:side', 'Close-up'], ['view:over', 'Who receives it?'], ['view:scope', 'Controller']],
    x: 'ADS-B Out = transmitting. ADS-B In = receiving other aircraft. The two are separate functions; the European rule requires only Out.',
    q: { q: 'What does «dependent» mean in ADS-B?', a: ['The ground relies on position data from the aircraft', 'The aircraft relies on radar interrogation', 'It works only together with TCAS', 'It needs a contract with the ATS unit'], c: 0, why: 'The position comes from the aircraft’s own navigation source. If that is wrong, ADS-B is wrong.' } },
  { t: 'Inside the message', s: '112 bits, 120 microseconds',
    set: { view: 'side', foc: 'a321', src: 'ads', rx: 'peaks', radN: false, from: 200, rate: 1, m: 'pos' }, labels: ['A321neo', 'H145'],
    b: `<p>One message is called an <b>extended squitter</b> (1090ES). These are the real bits for the aircraft in the picture, worked out live:</p><div data-m="cur"></div>
<ul><li>Every message carries the <b>24-bit address</b> of the aircraft and an error check.</li><li>A position does not fit completely. Two kinds of message, <b>even and odd</b>, together give the exact place.</li><li>Level is <b>pressure altitude</b> in steps of 25 ft.</li></ul>`,
    acts: [['m:pos', 'Position'], ['m:vel', 'Velocity'], ['m:id', 'Identification'], ['m:st', 'Status'], ['foc:a321', 'A321neo'], ['foc:h145', 'H145']],
    x: 'Airborne: position and velocity twice per second each, identification every 5 seconds. A normal Mode S reply has 56 bits, the extended squitter 112.',
    q: { q: 'Which altitude does the normal airborne position message carry?', a: ['Pressure altitude', 'QNH altitude', 'Radio altitude', 'Height above the destination'], c: 0, why: 'The same pressure altitude as Mode C and Mode S, referenced to 1013.25 hPa. The controller’s system corrects it for QNH where needed.' } },
  { t: 'Every second, not every turn', s: 'Update rate',
    set: { view: 'scope', foc: 'a321', src: 'ssr ads', rx: 'peaks', from: 60, rate: 1, truth: true, zoom: 3 },
    b: `<p>The green line is the radar antenna. This one needs <b>5 seconds</b> for a turn, so each ${SSRw} circle stands still for 5 seconds. The ${ADw} triangle moves every second.</p>
<ul><li>At 430 kt the aircraft flies <b>0.6 NM</b> during one turn of the antenna.</li><li>En-route radars turn more slowly, 8 to 12 seconds are common.</li><li>ADS-B accuracy does not fall with distance. A radar measures an <b>angle</b>, so its error grows with range.</li></ul>`,
    acts: [['src:ssr', 'Radar only'], ['src:ads', 'ADS-B only'], ['src:ssr ads', 'Both'], ['rate:1', 'Real time'], ['rate:4', 'Time × 4'], ['view:over', 'See it in 3D']],
    x: 'Advantages of ADS-B: high update rate, accuracy independent of range, more data, cheap ground stations. Weak point: it depends on GNSS and on the equipment of every aircraft.',
    q: { q: 'Why does the position error of a radar grow with distance?', a: ['It measures bearing as an angle', 'The transponder answers later', 'The pulses become longer', 'GNSS is weaker there'], c: 0, why: '0.1° is 0.1 NM at about 60 NM, and twice as much at 120 NM. ADS-B sends the GNSS position, so distance does not matter.' } },
  { t: 'A receiver instead of a radar', s: 'Fill the gaps',
    set: { view: 'over', foc: 'h145', src: 'ads', cov: 'ads', covFt: 8000, rx: 'one', radN: false, from: 120 }, labels: ['H145', 'Zurich', 'Titlis', 'Rigi', 'Altdorf'],
    b: `<p>An ADS-B ground station is an antenna on a mast and a box. It has no moving parts and does not transmit interrogations, so it can stand where a radar cannot. Now: <b><span data-v="nrx"></span></b>, coverage at <span data-v="covft"></span> <b><span data-v="pct"></span></b>.</p>
<ul><li>Start with one receiver in Zurich. Then put receivers on four summits.</li><li>The H145 flies 900 ft above the Reuss valley. Which set of stations hears it?</li><li>Low flying needs stations <b>inside</b> the valley.</li></ul>`,
    acts: [['rx:one', '1 in Zurich'], ['rx:peaks', '4 on summits'], ['rx:all', 'All 8'], ['rx:val', '7 in the valley'], ['covFt:8000', '8,000 ft'], ['covFt:15000', '15,000 ft']],
    x: 'ADS-B is line of sight like radar. It is not «everywhere»: coverage depends on where the receivers are.',
    q: { q: 'Why can ADS-B cover a mountain valley more cheaply than radar?', a: ['Small receivers can be placed in the valley', '1090 MHz bends around mountains', 'ADS-B needs no line of sight', 'The aircraft transmits with more power in valleys'], c: 0, why: 'The physics is the same. But a simple receiver costs much less than a radar, so more of them can be installed.' } },
  { t: 'How good is the position?', s: 'NIC, NACp and SIL',
    set: { view: 'side', foc: 'a321', src: 'ads', rx: 'peaks', radN: false, from: 260, rate: 1, m: 'st' }, labels: ['A321neo'],
    b: `<p>The aircraft also says how far its position can be trusted. The controller’s system uses only targets that are good enough.</p><div data-m="cur"></div>
<ul><li><b>NIC</b>, integrity category: a circle that contains the true position. NIC 8 = 0.1 NM.</li><li><b>NACp</b>, accuracy category: the 95 % error. NACp 9 = less than 30 m.</li><li><b>SIL</b>: how likely the true position is <b>outside</b> the NIC circle. SIL 3 = 1 in 10 million per hour.</li></ul>`,
    acts: [['m:st', 'Status message'], ['m:pos', 'Position message'], ['view:side', 'Close-up'], ['view:chase', 'Behind']],
    x: 'Accuracy asks «how precise?», integrity asks «can I trust it?». A higher number is always better.',
    q: { q: 'What does the NIC value describe?', a: ['The size of the circle that contains the true position', 'The strength of the 1090 MHz signal', 'The number of satellites in view', 'The time since the last message'], c: 0, why: 'NIC = navigation integrity category. NACp describes the accuracy, SIL the probability of being outside the circle.' } },
  { t: 'GNSS jammed', s: 'The ADS-B target disappears',
    set: { view: 'over', foc: 'a321', src: 'ads', gnss: 'jam', rx: 'peaks', radS: true, from: 430 }, labels: ['A321neo', 'GNSS jammed'],
    b: `<p>South of the Alps a jammer drowns the weak satellite signals. The A321neo flies into the red area. Its transponder still works, but it has <b>no position to send</b>.</p>
<ul><li>ADS-B now: <b><span data-v="why:ads"></span></b>.</li><li>Switch on ${SSRw} and ${MLw}. Both measure the position on the ground and keep the target.</li><li>This is why ATC needs an <b>independent</b> second source.</li></ul>`,
    acts: [['src:ads', 'ADS-B only'], ['src:ssr ads', '+ SSR'], ['src:ssr mlat ads', '+ Multilateration'], ['gnss:ok', 'GNSS normal'], ['gnss:jam', 'GNSS jammed'], ['view:scope', 'Controller']],
    x: 'Jamming is usually noticed at once: position lost, warnings appear. Some aircraft can use another position source, but the quality values are then lower.',
    q: { q: 'GNSS fails in a region. Which sensor is hit directly?', a: ['ADS-B', 'Primary radar', 'SSR Mode S', 'Multilateration of Mode S replies'], c: 0, why: 'ADS-B needs the position from on board. The others measure on the ground. Their clocks may use GNSS time, so good systems have a backup for timing.' } },
  { t: 'GNSS spoofed', s: 'A wrong position that looks right',
    set: { view: 'over', foc: 'a321', src: 'ssr ads', gnss: 'spoof', rx: 'peaks', radN: true, radS: true, from: 640 }, labels: ['A321neo', 'Reported position'],
    b: `<p>Spoofing is worse than jamming. False satellite signals pull the aircraft’s position slowly away. The red aircraft is where ADS-B <b>says</b> it is: now <b><span data-v="off"></span></b> wrong.</p>
<ul><li>The message looks perfect. NIC and SIL can still be high.</li><li>Only a comparison with radar or multilateration shows the difference.</li><li>Open the controller’s screen: the system rejects the ADS-B target. This model does so from <b>0.5 NM</b>.</li></ul>`,
    acts: [['src:ads', 'ADS-B only'], ['src:ssr ads', 'With SSR'], ['view:scope', 'Controller'], ['view:over', 'Overview'], ['gnss:ok', 'GNSS normal'], ['gnss:spoof', 'Spoofed']],
    x: 'Jamming takes the signal away. Spoofing replaces it with a false one and is harder to detect. Crew: compare with VOR/DME and IRS, check the GNSS time, report it to ATC.',
    q: { q: 'What is the best protection of ATC against spoofed ADS-B positions?', a: ['Comparison with an independent sensor', 'A higher ADS-B update rate', 'More ADS-B receivers of the same kind', 'A stronger transponder'], c: 0, why: 'Radar and multilateration do not use the position in the message, so they show the true place.' } },
  { t: 'Who must have it?', s: 'The European rule',
    set: { view: 'top', foc: 'a321', src: 'ads', rx: 'all', radN: false, from: 330 }, labels: ['A321neo', '777-9', 'Dash 8-400', 'H145', 'Cessna 172', 'ASK 21'],
    b: `<p>In the EU, aircraft flying <b>IFR as general air traffic</b> need equipment by mass and speed. The limits are <b>5,700 kg</b> or <b>250 kt</b> cruising TAS: one of the two is enough.</p>
<div class="tblw"><table class="res" id="mustTbl"></table></div>
<ul><li><b>ELS</b>: elementary Mode S. <b>EHS</b>: enhanced Mode S, fixed-wing only.</li><li>The H145 sends ADS-B voluntarily. The Cessna does not have to.</li></ul>`,
    acts: [['foc:a321', 'A321neo'], ['foc:dash', 'Dash 8-400'], ['foc:h145', 'H145'], ['foc:c172', 'Cessna 172'], ['foc:ask21', 'ASK 21'], ['foc:b779', '777-9']],
    x: '(EU) 2023/1770, before that (EU) 1207/2011. ADS-B Out: maximum certified take-off mass above 5,700 kg or maximum cruising TAS above 250 kt, 1090ES. Transition ended on 7 June 2023, with some exceptions.',
    q: { q: 'Business jet, 4,800 kg, maximum cruising TAS 380 kt, IFR in the EU. ADS-B Out?', a: ['Required, because of the speed', 'Not required, below 5,700 kg', 'Only above FL285', 'Only for commercial flights'], c: 0, why: 'One limit is enough: above 5,700 kg or above 250 kt TAS.' } },
  { t: 'ADS-B In', s: 'Traffic in the cockpit',
    set: { view: 'cdti', foc: 'a321', src: 'ssr ads', rx: 'peaks', from: 120, rate: 1 },
    b: `<p>The A321neo can also <b>listen</b>. ADS-B In shows other aircraft with callsign, speed and direction. TCAS alone shows a diamond without a name.</p>
<ul><li>The Cessna has no ADS-B Out: only TCAS sees it. The ASK 21 is missing completely.</li><li><b>TIS-B</b>: the ground sends radar traffic up to the aircraft. Try it.</li><li><b>FIS-B</b>: weather and NOTAM, in the USA on <b>978 MHz</b> (UAT). <b>ADS-R</b> repeats messages from one frequency on the other.</li></ul>`,
    acts: [['tisb:0', 'ADS-B In only'], ['tisb:1', 'With TIS-B'], ['from:120', 'After departure'], ['from:330', 'Below the 777-9'], ['view:cdti', 'Cockpit'], ['view:over', 'Outside']],
    x: 'ADS-B In gives traffic awareness. It is no separation and no RA: only TCAS II gives resolution advisories. An empty display does not mean an empty sky.',
    q: { q: 'What is TIS-B?', a: ['Traffic data sent from the ground to aircraft', 'Traffic data sent between two aircraft', 'Weather radar pictures for ATC', 'A contract with the ATS unit'], c: 0, why: 'Traffic information service – broadcast: ground stations send radar targets to aircraft with ADS-B In.' } },
  { g: 'Multilateration' },
  { t: 'One pulse, four clocks', s: 'Time difference of arrival',
    set: { view: 'side', foc: 'a321', src: 'mlat', rx: 'wam', radN: false, wave: true, from: 330, play: false }, labels: ['Rigi', 'Titlis', 'Säntis', 'Gütsch', 'A321neo'],
    b: `<p>The transponder sends one pulse. It spreads at the speed of light, <b>300 m in one microsecond</b>, and reaches each station at a different time. Watch in slow motion:</p><div data-m="toa"></div>
<ul><li>The ground does not know <b>when</b> the pulse was sent. So only the <b>differences</b> count: TDOA.</li><li>All clocks must agree to some <b>nanoseconds</b>. 10 ns are 3 m.</li><li>Any reply works: Mode A/C, Mode S or ADS-B. No new equipment on board.</li></ul>`,
    acts: [['view:side', 'Close-up'], ['view:over', 'Overview'], ['view:top', 'From above'], ['play:1', 'Let it fly'], ['play:0', 'Stop the aircraft']],
    x: 'Multilateration is cooperative and independent. Passive systems only listen; active ones also interrogate the transponder.',
    q: { q: 'What does multilateration measure?', a: ['Differences in arrival time at several stations', 'The Doppler shift of the reply', 'The direction of a rotating antenna', 'The GNSS position in the message'], c: 0, why: 'TDOA = time difference of arrival. Each pair of stations gives one hyperbola.' } },
  { t: 'Lines that cross', s: 'Each pair of stations gives a hyperbola',
    set: { view: 'top', foc: 'a321', src: 'mlat', rx: 'wam', radN: false, hyp: 1, from: 330, play: false }, labels: ['Rigi', 'Titlis', 'Säntis', 'Gütsch', 'A321neo'],
    b: `<p>Station 1 hears the pulse some microseconds before station 2. All places with exactly this difference lie on a <b>hyperbola</b>. The aircraft is somewhere on it.</p>
<ul><li>A third station gives a second line. They cross <b>at the aircraft</b>.</li><li>In space each line is a curved surface, a <b>hyperboloid</b>.</li><li>Level known from Mode C: <b>3</b> stations are enough. Full 3D position: <b>4</b> stations.</li></ul>`,
    acts: [['hyp:1', '2 stations'], ['hyp:2', '3 stations'], ['hyp:3', '4 stations'], ['surf:1', 'Show the surface'], ['surf:0', 'Line only'], ['view:over', 'Overview'], ['view:top', 'From above']],
    x: 'At least four stations for a 3D position, three if the altitude is already known.',
    q: { q: 'How many stations does multilateration need for a 3D position without altitude data?', a: ['4', '2', '3', '1'], c: 0, why: 'Three unknown coordinates plus the unknown time of transmission: four stations.' } },
  { t: 'Inside is good, outside is bad', s: 'Geometry decides the accuracy',
    set: { view: 'top', foc: 'a321', src: 'mlat', rx: 'wam', radN: false, hyp: 3, from: 330, play: true, rate: 10 }, labels: ['Rigi', 'Titlis', 'Säntis', 'Gütsch', 'A321neo'],
    b: `<p>The white ellipse is the uncertainty for a time error of 10 ns, drawn <b>60 times larger</b>. Between the stations the lines cross at a good angle: now <b><span data-v="ell"></span></b>.</p>
<ul><li>Watch the A321neo leave the group of stations to the south. The lines become almost parallel and the ellipse grows long.</li><li>The factor is the <b>DOP</b>, just like with GNSS satellites. Now: <b><span data-v="dop"></span></b>.</li><li>More stations around the area bring it back.</li></ul>`,
    acts: [['from:200', 'Inside'], ['from:640', 'Outside'], ['rx:all', 'All 8 stations'], ['rx:wam', 'Only 4'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'Position error ≈ DOP × timing error × speed of light. Best inside the area enclosed by the stations, quickly worse outside.',
    q: { q: 'Where is a multilateration system most accurate?', a: ['Inside the area enclosed by its stations', 'Far outside its stations', 'Directly behind one single station', 'Everywhere the same'], c: 0, why: 'There the hyperbolas cross at large angles. Outside they run nearly parallel.' } },
  { t: 'Into the valley', s: 'Wide area multilateration',
    set: { view: 'side', foc: 'h145', src: 'ssr mlat', rx: 'peaks', radN: true, from: 380, hyp: 0 }, labels: ['H145'],
    b: `<p>The H145 is in the Reuss valley. No radar sees it, and from the four summits too few stations hear it: <b><span data-v="why:mlat"></span></b>.</p>
<ul><li>Switch to <b>seven stations in the valley</b>. Now three or more hear the transponder most of the time.</li><li>Innsbruck did this for real: <b>9 stations</b> in the Inn valley instead of a radar.</li><li>At airports the same method follows aircraft and vehicles <b>on the ground</b>, also in fog.</li></ul>`,
    acts: [['rx:peaks', '4 on summits'], ['rx:val', '7 in the valley'], ['view:side', 'Close-up'], ['view:scope', 'Controller'], ['view:chase', 'Behind'], ['from:380', 'Again']],
    x: 'WAM = wide area multilateration for approach and en-route. On the airport: multilateration as part of A-SMGCS, so keep the transponder on while taxiing.',
    q: { q: 'Why is the Mode S transponder switched on while taxiing at large airports?', a: ['So that surface multilateration can locate and identify the aircraft', 'So that primary radar sees it', 'To warm it up for the flight', 'To send ADS-C contracts'], c: 0, why: 'The surface system uses the transponder signals to show position and callsign to the tower.' } },
  { g: 'Over the ocean' },
  { t: 'Out of range', s: 'No radar in the middle of the Atlantic',
    set: { sc: 'ocean', view: 'globe', ot: 2.0, grd: true, per: false, ev: false, truth: true }, labels: ['777-9', 'Shannon', 'St John’s'],
    b: `<p>A 777-9 flies from Zurich to New York at FL350. The blue circles are ADS-B stations on the coasts. At this level each reaches about <b>240 NM</b>. In between there is <b>nothing</b>.</p>
<ul><li>For about two and a half hours no ground station hears the aircraft.</li><li>Radar would have the same limit: the curved Earth.</li><li>Two ways out: the aircraft reports over satellite (<b>ADS-C</b>), or the receivers fly in space.</li></ul>`,
    acts: [['ot:1.2', 'Leaving Europe'], ['ot:3.1', 'Mid-ocean'], ['ot:4.85', 'Reaching Canada'], ['view:globe', 'Globe'], ['view:close', 'Close-up'], ['view:scope', 'Controller']],
    x: 'FL350 and an antenna at 100 ft: 1.23 × (187 + 10) ≈ 242 NM.',
    q: { q: 'Why can a coastal radar not follow an airliner to the middle of the Atlantic?', a: ['The aircraft goes below the horizon', 'Sea water absorbs the signal', 'The transponder is switched off', 'The aircraft flies too fast'], c: 0, why: 'Line of sight ends at about 240 NM for FL350.' } },
  { t: 'ADS-C: a contract', s: 'Periodic reports',
    set: { sc: 'ocean', view: 'close', ot: 2.0, per: true, ev: false, iv: 14, truth: true }, labels: ['777-9', 'Controller’s estimate'],
    b: `<p><b>C</b> stands for <b>contract</b>. After the logon, the ground system of the centre tells the aircraft system what to report and when. The pilots do nothing. Each blue ring is one <b>periodic</b> report.</p>
<ul><li>Between two reports the controller sees only a <b>calculated</b> position. Last report: <b><span data-v="age"></span></b> ago.</li><li>Shorter interval: better picture, more data traffic.</li><li>Reports go <b>only to the unit</b> that set the contract, over satellite or VHF data link. Up to four units can have contracts at the same time.</li></ul>`,
    acts: [['iv:30', 'Every 30 min'], ['iv:14', 'Every 14 min'], ['iv:5', 'Every 5 min'], ['view:close', 'Close-up'], ['view:scope', 'Controller'], ['view:globe', 'Globe']],
    x: 'ADS-C needs a data link logon, for example with FANS 1/A. ATC sets up the contract; the crew does not have to accept it, but can switch ADS-C off.',
    q: { q: 'Who decides how often a periodic ADS-C report is sent?', a: ['The ATS unit, in the contract', 'The pilot, on the transponder panel', 'The satellite operator', 'It is always twice per second'], c: 0, why: 'The ground system requests the contract with its interval, the aircraft system answers automatically.' } },
  { t: 'Event contract', s: 'Tell me if something changes',
    set: { sc: 'ocean', view: 'close', ot: 2.85, per: true, ev: true, iv: 30, dev: 'alt', truth: true, orate: 1 }, labels: ['777-9'],
    b: `<p>With a 30-minute interval much can happen between two reports. An <b>event contract</b> makes the aircraft report at once. Here it climbs without a clearance; the limit is set to 300 ft.</p>
<ul><li><b>Level range deviation</b>: leaves the agreed band.</li><li><b>Lateral deviation</b>: too far from the route, here 5 NM. Try the thunderstorm.</li><li><b>Waypoint change</b>: a new next waypoint.</li><li><b>Vertical rate change</b>: climbs or descends too fast.</li></ul>`,
    acts: [['dev:alt', 'Climbs 600 ft'], ['dev:lat', 'Avoids a storm'], ['dev:', 'Normal flight'], ['ev:0', 'Events off'], ['ev:1', 'Events on'], ['view:scope', 'Controller']],
    x: 'Contracts: periodic, event, demand. The four events: vertical rate change, lateral deviation, level range deviation, waypoint change.',
    q: { q: 'Which of these triggers an ADS-C event report?', a: ['Lateral deviation from the route', 'A change of the QNH', 'A new transponder code', 'A radio frequency change'], c: 0, why: 'Events: lateral deviation, level range deviation, vertical rate change and waypoint change.' } },
  { t: 'Demand and emergency', s: 'One report now, or many',
    set: { sc: 'ocean', view: 'close', ot: 2.5, per: true, ev: false, iv: 30, truth: true, orate: 1 }, labels: ['777-9'],
    b: `<p>A <b>demand contract</b> asks for a single report, for example if one is overdue. Press the button and watch the violet ring. The periodic contract goes on as before.</p>
<ul><li>In an <b>emergency</b> the crew activates the emergency mode. The reports then carry an emergency flag.</li><li>If ATC sets no other interval, they come about <b>every minute</b>.</li><li>If the aircraft goes down, the last report shows where to search.</li></ul>`,
    acts: [['demand:1', 'Ask for a report'], ['emg:1', 'Emergency on'], ['emg:0', 'Emergency off'], ['view:close', 'Close-up'], ['view:scope', 'Controller'], ['view:globe', 'Globe']],
    x: 'Demand: one report, other contracts continue. Emergency mode is started by the crew, not by ATC.',
    q: { q: 'A demand contract gives the controller…', a: ['one single report', 'reports at a fixed interval', 'reports only after a deviation', 'a continuous broadcast'], c: 0, why: 'One request, one report. Periodic and event contracts are not changed.' } },
  { t: 'Receivers in space', s: 'Space-based ADS-B',
    set: { sc: 'ocean', view: 'sats', ot: 3.0, per: false, ev: false, sb: true, truth: false }, labels: ['777-9'],
    b: `<p>The aircraft sends its normal ADS-B messages. Now <b>66 satellites</b> carry the receivers, about <b>780 km</b> high. At this moment <b><span data-v="nsat"></span></b> hear the 777-9.</p>
<ul><li>The rings show the area each satellite can hear. Together they cover the whole Earth, poles included.</li><li>The picture is fresh within <b>8 seconds</b> or better, not after 14 minutes.</li><li>It works best with an antenna on <b>top</b> of the fuselage.</li></ul>`,
    acts: [['view:sats', 'All satellites'], ['view:globe', 'Globe'], ['view:close', 'Close-up'], ['view:scope', 'Controller'], ['sb:1', 'With satellites'], ['sb:0', 'Without']],
    x: 'Space-based ADS-B uses the same 1090ES message as on land. It is still ADS-B: dependent on GNSS, broadcast, no contract.',
    q: { q: 'What must an airliner with 1090ES ADS-B Out add for space-based ADS-B?', a: ['Normally nothing', 'A SATCOM telephone', 'An ADS-C contract', 'A second GNSS'], c: 0, why: 'The satellites listen to the normal broadcast. An antenna on top of the fuselage helps, and airliners with TCAS have one.' } },
  { t: 'B or C?', s: 'The two are easily mixed up',
    set: { sc: 'ocean', view: 'scope', ot: 3.0, per: true, ev: true, iv: 14, truth: true, orate: 3 },
    b: `<p>The same flight on the controller’s chart. Yellow square: calculated from the last ADS-C report. Blue triangle: live ADS-B. Switch between them.</p>
<div class="tblw"><table class="plan cmp"><tr><th></th><th>ADS-B</th><th>ADS-C</th></tr><tr><td>To whom</td><td>everyone</td><td>units with a contract</td></tr><tr><td>Agreement</td><td>none</td><td>contract</td></tr><tr><td>Way</td><td>1090 MHz, direct</td><td>data link, often satellite</td></tr><tr><td>How often</td><td>about 2 per second</td><td>minutes, or events</td></tr><tr><td>Use</td><td>like radar</td><td>procedural control</td></tr></table></div>`,
    acts: [['sys:c', 'ADS-C'], ['sys:b', 'ADS-B, space'], ['iv:14', '14 min'], ['iv:30', '30 min'], ['view:scope', 'Controller'], ['view:close', 'Close-up']],
    x: 'Both are dependent and cooperative. B = broadcast to all, no contract. C = contract between the aircraft and an ATS unit.',
    q: { q: 'Which statement about ADS-C is correct?', a: ['Reports go only to ATS units that have a contract', 'It is broadcast to all aircraft nearby', 'It needs a radar interrogation', 'It works on 1090 MHz twice per second'], c: 0, why: 'Broadcast on 1090 MHz is ADS-B. ADS-C is an agreement between two partners over a data link.' } },
  { g: 'All together' },
  { t: 'One target from many sensors', s: 'Take the sensors away',
    set: { view: 'scope', src: see4, rx: 'peaks', radN: true, radS: true, foc: 'a321', from: 240, rate: 1, truth: true },
    b: `<p>The controller does not see four pictures. A computer combines all sources into <b>one track</b> per aircraft. Now remove one after the other and see who is lost.</p>
<ul><li>Which aircraft disappears without primary radar?</li><li>Which ones stay if both radars fail?</li><li>What is left of the A321neo if its <b>transponder</b> fails? SSR, multilateration and ADS-B all use it.</li></ul>`,
    acts: [['src:psr ssr mlat ads', 'Everything on'], ['src:ssr mlat ads', 'No primary'], ['src:mlat ads', 'No radar'], ['src:ads', 'ADS-B only'], ['xp:a321', 'Transponder fails'], ['xp:', 'Transponder works']],
    x: 'With an ATS surveillance system the usual minimum is 5 NM, 3 NM if the authority has approved it. This is the same for radar, ADS-B and multilateration.',
    q: { q: 'The transponder of an airliner fails completely. What can still show it?', a: ['Primary radar', 'ADS-B', 'Multilateration', 'SSR Mode S'], c: 0, why: 'The other three all need the 1090 MHz signal of the transponder.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'adsb', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesVal(k) {
  const a = acAt(S.foc, S.t); if (k.slice(0, 4) === 'why:') { const w = WAY[k.slice(4)]; return !w ? '' : w.ok ? 'received' : w.why; }
  switch (k) {
    case 'covft': return fmt(S.covFt) + ' ft'; case 'pct': return S.cov ? Math.round(covPct) + ' %' : 'sheet is off'; case 'nrx': { const n = rxIds().length; return n + (n === 1 ? ' station' : ' stations'); }
    case 'off': { const r = reported('a321', S.t, S.gnss); return f1(r.off / NMK) + ' NM'; }
    case 'dop': return HY.D ? HY.D.h.toFixed(1) : '–'; case 'ell': return HY.e ? (HY.e.a * 1000 < 100 ? f1(HY.e.a * 1000) : fmt(HY.e.a * 1000)) + ' m' : '–';
    case 'age': return OI.seen ? (OI.seen.age < 60 ? Math.round(OI.seen.age) + ' s' : Math.floor(OI.seen.age / 60) + ' min') : '–'; case 'nsat': return String(OI.sats.length);
  }
  return '';
}
/* Bits der Nachricht: farbige Felder, darunter die Bedeutung */
function msgOf(m) { const k = AC[S.foc].ads ? S.foc : 'a321', a = acAt(k, S.t), i = AC[k].icao, ok = S.gnss !== 'jam' || !inJam(a), r = reported(k, S.t, S.gnss); return m === 'id' ? MSG.id(i, AC[k].cs) : m === 'vel' ? MSG.vel(i, a.kt, a.hdg, a.vs) : m === 'st' ? MSG.st(i, ok ? 9 : 0, ok ? 3 : 0) : MSG.pos(i, latOf(r.z), lonOf(r.x), a.ft, Math.floor(S.t * 2) % 2, ok); }
const MC = ['#5b8def', '#8f7ae6', '#e08a2e', '#2f9e6b', '#c84f8a', '#2a94b8', '#b0563a', '#7a8b2f', '#6a7690'];
function msgHtml(m) { const M = msgOf(m), f = M.f.filter(q => q.n !== 'Other' && q.n !== 'Equipment'); return `<div class="bits" aria-label="112 bits">${M.f.map((q, i) => `<span style="--c:${MC[i % MC.length]}">${q.b}</span>`).join('')}</div><div class="hex">${M.hex.replace(/(..)/g, '$1 ')}</div><div class="flds">${f.map(q => `<span style="--c:${MC[M.f.indexOf(q) % MC.length]}"><small>${q.n}</small><b>${q.t}</b></span>`).join('')}</div>`; }
function toaHtml() { const a = acAt(S.foc, S.t), h = (WV.h || heard(S.foc, S.t, cfg())).map(r => ({ r, us: dist3(r, a.x, a.z, a.ft) / CUS })).sort((p, q) => p.us - q.us); if (!h.length) return ''; const t0 = h[0].us, sn = WV.seen || {}; return `<table class="res toa">${h.map((o, i) => `<tr class="${sn[o.r.id] ? 'on' : ''}"><td>${o.r.n}</td><td>${!sn[o.r.id] ? 'waiting …' : i ? '+ ' + (o.us - t0).toFixed(1) + ' µs' : 'first'}</td></tr>`).join('')}</table>`; }
function fillMsg() { $$('[data-m]').forEach(e => { if (!e.offsetParent) return; const h = e.dataset.m === 'toa' ? toaHtml() : msgHtml(e.dataset.m === 'cur' ? S.m : e.dataset.m); if (e._h !== h) { e._h = h; e.innerHTML = h; } }); const t = $('#mustTbl'); if (t && !t.innerHTML) t.innerHTML = mustHtml(); }
const YN = b => b ? '<b class="y">yes</b>' : '<span class="n">no</span>';
function mustHtml() { return '<tr><th>IFR in the EU</th><th>Mass</th><th>TAS</th><th>EHS</th><th>ADS-B</th></tr>' + ['b779', 'a321', 'dash', 'h145', 'c172'].map(k => { const a = AC[k], m = must(a.kg, a.tas, k === 'h145'); return `<tr><td>${a.n}</td><td>${a.kg >= 10000 ? fmt(a.kg / 1000) + ' t' : (a.kg / 1000).toFixed(1) + ' t'}</td><td>${a.tas} kt</td><td>${YN(m.ehs)}</td><td>${YN(m.ads)}</td></tr>`; }).join(''); }
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); fillMsg(); }

const DEF = { sc: 'alps', foc: 'a321', rx: 'peaks', src: see4, radN: true, radS: false, cov: '', covFt: 10000, gnss: 'ok', xpOff: '', hyp: 0, surf: false, wave: false, truth: false, cloud: false, tisb: false, m: 'pos', rate: 4, play: true, zoom: 0, ot: 2, iv: 14, per: true, ev: true, dev: '', dem: [], emg: 0, sb: false, grd: false, orate: 3 };
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF, { dem: [] }); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  S.from = s.from || 0; S.t = S.from; S.ofrom = S.ot; WV.u = 0; WV.seen = {}; callT = 0; oSaid = ''; warnK = ''; go(s.view || 'over'); syncUi();
}
const NUM = ['covFt', 'hyp', 'rate', 'iv', 'ot', 'orate'], BOOL = ['surf', 'wave', 'truth', 'cloud', 'tisb', 'sb', 'grd', 'per', 'ev', 'radN', 'radS', 'play'];
function setFoc(k) { S.foc = k; WV.u = 0; if (['side', 'chase'].includes(S.view)) go(S.view); syncUi(); }
// Knöpfe: «view:…», «foc:…», «src:…», «rx:…», «cov:…», «covFt:…», «hyp:n», «from:s», «gnss:…», «xp:…», «m:…», Atlantik: «ot», «iv», «dev», «demand», «emg», «sys:b|c»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v; stage.dataset.act = c;
  if (k === 'view') go(v); else if (k === 'foc') { setFoc(v); return; } else if (k === 'from') { S.from = S.t = n; S.play = true; callT = 0; go(S.view); }
  else if (k === 'xp') { S.xpOff = v; if (v) S.src = see4; } else if (k === 'demand') { S.dem = S.dem.concat(S.ot); say('blue', 'Demand contract', 'One report', 3000); } else if (k === 'emg') { S.emg = n ? S.ot : 0; if (n) say('red', 'ADS-C emergency mode', 'Report every 64 s', 4000); }
  else if (k === 'sys') { S.sb = v === 'b'; } else if (k === 'dev') { S.dev = v; S.ot = S.ofrom = 2.85; S.dem = []; S.emg = 0; oSaid = ''; } else if (k === 'ot') { S.ot = S.ofrom = n; go(S.view); }
  else if (NUM.includes(k)) S[k] = n; else if (BOOL.includes(k)) S[k] = n === 1; else S[k] = v;
  if (k === 'hyp' && !n) S.surf = false; if (k === 'surf' && n && S.view === 'top') go('over'); if (k === 'ev') { S.ot = S.ofrom = 2.85; oSaid = ''; } if (k === 'gnss' && v !== 'ok' && S.t < 480) S.t = S.from = v === 'spoof' ? 640 : 480; if (k === 'gnss' && S.view === 'over') go('over'); if (k === 'rx' && S.cov === '' && S.foc === 'h145' && S.view === 'over') go('side');
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v; if (k === 'xp') return S.xpOff === v; if (k === 'demand' || k === 'ot') return false; if (k === 'emg') return !!S.emg === (n === 1); if (k === 'sys') return S.sb === (v === 'b'); if (k === 'from') return S.from === n;
  if (NUM.includes(k)) return S[k] === n; if (BOOL.includes(k)) return S[k] === (n === 1); return S[k] === v;
}
