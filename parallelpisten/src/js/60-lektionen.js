// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Betriebsart, Startpunkt (Phase + Sekunden), Pistenabstand und Ansicht
// ein. Inhalt nach EASA-Lernzielen 010 Air Law, ICAO Doc 9643 (SOIR), Doc 4444 Kap. 6.7 und EASA ATS.TR.255.
// Zahlen aus dem Flug stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Two runways' },
  { t: 'Why build two?', s: 'Parallel and near-parallel runways',
    set: { mode: 'mix', mixed: true, from: ['gs', 40], view: 'over', sp: 1525 },
    labels: ['27L', '27R'],
    b: `<p>Waldau, an invented aerodrome, has two runways side by side: <b>27L</b> in the south and <b>27R</b> in the north, <b><span data-v="sp"></span></b> apart. An A321neo and an A350-900 use them at the same time.</p>
<ul><li>L, C and R stand for left, centre and right, as seen by the pilot on approach.</li><li><b>Near-parallel</b>: the runways do not cross and their extended centre lines converge or diverge by <b>15° or less</b>.</li><li>Two runways carry more traffic. How much more depends on the distance between them.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:top', 'Map'], ['view:pair', 'Pair'], ['view:pilot', 'Pilot']],
    x: 'Near-parallel: non-intersecting runways whose extended centre lines have an angle of convergence or divergence of 15° or less.',
    q: { q: 'The extended centre lines of two runways that do not cross converge by 12°. What are they called?', a: ['Near-parallel runways', 'Parallel runways', 'Converging runways without any special rule', 'Intersecting runways'], c: 0, why: '15° or less counts as near-parallel, and the rules for parallel runways apply.' } },
  { t: 'Four ways to use them', s: 'Independent, dependent, departures, segregated',
    set: { mode: 'ind', from: ['gs', 0], view: 'over', sp: 1035 },
    labels: ['A321neo', 'A350-900'],
    b: `<p>ICAO names four basic modes for parallel runways. Now you see: <b><span data-v="mode"></span></b>.</p>
<ul><li><b>Independent approaches</b> (mode 1): no radar minimum between the two streams.</li><li><b>Dependent approaches</b> (mode 2): a diagonal minimum between the two streams.</li><li><b>Independent departures</b> (mode 3): simultaneous take-offs in the same direction.</li><li><b>Segregated operations</b> (mode 4): one runway only for approaches, the other only for departures.</li></ul>`,
    acts: [['mode:ind', 'Independent'], ['mode:dep', 'Dependent'], ['mode:to', 'Departures'], ['mode:seg', 'Segregated']],
    x: 'Mode 1 independent approaches, mode 2 dependent approaches, mode 3 independent departures, mode 4 segregated operations.',
    q: { q: 'Radar separation minima are prescribed between aircraft on adjacent extended centre lines. Which mode is this?', a: ['Dependent parallel approaches', 'Independent parallel approaches', 'Segregated operations', 'Independent departures'], c: 0, why: 'A minimum between the two streams makes them depend on each other.' } },
  { t: 'How far apart?', s: '1,035 · 915 · 760 metres',
    set: { mode: 'ind', from: ['gs', 20], view: 'top', sp: 1035 },
    labels: ['27L', '27R'],
    b: `<p>The distance between the <b>centre lines</b> decides which mode is allowed. Here it is <b><span data-v="sp"></span></b>: <b><span data-v="allow"></span></b>.</p>
<ul><li><b>1,035 m</b> (3,400 ft): independent approaches.</li><li><b>915 m</b> (3,000 ft): dependent approaches.</li><li><b>760 m</b> (2,500 ft): independent departures and segregated operations.</li></ul>`,
    acts: [['sp:1035', '1,035 m'], ['sp:915', '915 m'], ['sp:760', '760 m'], ['sp:1525', '1,525 m'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'Learn the three numbers: 1,035 m independent approaches, 915 m dependent approaches, 760 m departures and segregated. They apply to instrument runways.',
    q: { q: 'Two instrument runways are 950 m apart. Which approaches are possible at the same time?', a: ['Dependent approaches only', 'Independent approaches only', 'Both independent and dependent approaches', 'None'], c: 0, why: '950 m is more than 915 m but less than 1,035 m.' } },
  { g: 'Independent approaches' },
  { t: 'Vectors to final', s: 'At most 30°, straight and level',
    set: { mode: 'ind', from: ['vec', 0], view: 'pair', sp: 1035 },
    labels: ['A321neo', 'A350-900'],
    b: `<p>Radar vectors bring both aircraft to their ILS from outside. The A321neo flies heading <b><span data-v="hdg"></span></b>.</p>
<ul><li>The intercept angle is <b>30° or less</b>.</li><li>Before the localizer at least <b>1 NM</b> straight and level flight.</li><li>Then at least <b>2 NM</b> established and level before the glide path.</li><li>The aircraft are told that independent approaches are in use, for example by ATIS.</li></ul>`,
    acts: [['from:vec,0', 'Watch again'], ['view:pilot', 'Pilot'], ['view:pair', 'Pair'], ['view:top', 'Map']],
    x: 'Final vector: 30° or less, 1.0 NM straight and level before the localizer, 2.0 NM level on the localizer before the glide path.',
    q: { q: 'Independent parallel approaches: what is the largest angle between the final vector and the localizer?', a: ['30°', '45°', '20°', '60°'], c: 0, why: 'A small angle keeps the overshoot small.' } },
  { t: '1,000 ft or 3 NM', s: 'Until both are established',
    set: { mode: 'ind', from: ['vec', 10], view: 'pair', sp: 1035 },
    labels: ['A321neo', 'A350-900'],
    b: `<p>While they turn in, the two aircraft point at each other. So one of the two minima must hold until <b>both are established</b>: <b>1,000 ft</b> vertically or <b>3 NM</b> horizontally.</p>
<ul><li>Now: <b><span data-v="v"></span></b> and <b><span data-v="h"></span></b>.</li><li>The A350 comes in on the high side at 5,400 ft, the A321neo on the low side at 4,400 ft.</li><li>The A350 starts down first. From there on height no longer protects them.</li></ul>`,
    acts: [['from:vec,10', 'Turning in'], ['from:est,0', 'Both established'], ['from:gs,30', 'A350 descends'], ['view:side', 'Side'], ['view:pair', 'Pair']],
    x: '300 m (1,000 ft) vertical or 5.6 km (3.0 NM) horizontal separation until both aircraft are inbound and established on the final approach courses.',
    q: { q: 'Two aircraft are vectored to independent parallel approaches at the same altitude, 2 NM apart. Neither is established. Is this enough?', a: ['No, 1,000 ft or 3 NM is required', 'Yes, 2 NM is enough', 'Yes, because the runways are 1,035 m apart', 'Only in IMC'], c: 0, why: 'Until both are established, 1,000 ft vertically or 3 NM horizontally is required.' } },
  { t: 'Through the localizer', s: 'What the 1,000 ft are for',
    set: { mode: 'ind', over: true, from: ['vec', 20], view: 'pair', sp: 1035 },
    labels: ['A321neo', 'A350-900'],
    b: `<p>Here the A321neo intercepts at <b>45°</b> and turns too late. It flies through its localizer towards the other approach.</p>
<ul><li>The A350 is still <b><span data-v="v"></span></b> above it. That is why the height is kept until both are established.</li><li>Typical reasons: intercept too steep, too fast, strong tailwind on base, localizer mode not armed.</li></ul>`,
    acts: [['from:vec,20', 'Watch again'], ['over:0', 'With 30°'], ['over:1', 'With 45°'], ['view:top', 'Map'], ['view:pilot', 'Pilot']],
    x: 'If you see that you will overshoot, tell ATC at once. The other aircraft may be right next to you.',
    q: { q: 'Why is 1,000 ft kept between the two aircraft until both are established?', a: ['Because one of them may overshoot its localizer', 'Because of the glide path angle', 'Because of the transition level', 'Because the ILS signals disturb each other'], c: 0, why: 'The turn onto the localizer is the moment with the largest lateral errors.' } },
  { t: 'NOZ and NTZ', s: 'Green to fly in, red to stay out of',
    set: { mode: 'ind', from: ['gs', 45], view: 'pair', sp: 1035 },
    labels: ['NTZ', 'NOZ'],
    b: `<p>Between the approaches lies the <b>no transgression zone (NTZ)</b>, at least <b>610 m</b> (2,000 ft) wide and exactly in the middle. No aircraft may enter it.</p>
<ul><li>Around each ILS course lies the <b>normal operating zone (NOZ)</b>. Its inner half reaches to the NTZ, here <b><span data-v="noz"></span></b> wide.</li><li>The NTZ starts at the nearer <b>threshold</b> and reaches out to the point where the <b>1,000 ft</b> are given up.</li><li>Now the lateral distance needs no minimum any more, but both tracks are watched.</li></ul>`,
    acts: [['sp:1035', '1,035 m'], ['sp:1525', '1,525 m'], ['view:over', 'Overview'], ['view:pair', 'Pair'], ['view:look', 'Traffic']],
    x: 'NTZ: at least 610 m wide, centred between the extended centre lines, from the nearer threshold to where 1,000 ft vertical separation is reduced. (1,035 − 610) / 2 = 212 m is left for each inner NOZ.',
    q: { q: 'Runways 1,310 m apart, NTZ 610 m wide. How wide is each inner half of the NOZ?', a: ['350 m', '700 m', '610 m', '175 m'], c: 0, why: '(1,310 − 610) / 2 = 350 m.' } },
  { t: 'Someone is watching', s: 'Monitoring controllers and their radar',
    set: { mode: 'ind', from: ['gs', 60], view: 'chase', sp: 1035 },
    labels: ['A321neo', 'A350-900'],
    b: `<p>Each approach has its own <b>monitoring controller</b> and frequency. The dark screen shows what they see: both courses, the NTZ and the aircraft.</p>
<ul><li>The picture jumps with every radar update. Here it comes every <b><span data-v="upd"></span></b>.</li><li>Under 1,310 m spacing the surveillance must be better: <b>0.06°</b> azimuth accuracy and an update every <b>2.5 s</b> or faster.</li><li>From 1,310 m on 0.3° and 5 s are enough.</li></ul>`,
    acts: [['sp:1035', '1,035 m'], ['sp:1310', '1,310 m'], ['view:chase', 'Behind'], ['view:pair', 'Pair'], ['view:pilot', 'Pilot']],
    x: 'Both approaches are monitored, whatever the weather. One controller may watch both only after an approved safety assessment. The closer the runways, the better the surveillance has to be.',
    q: { q: 'Why does a small runway spacing need a faster radar update?', a: ['A deviation reaches the other approach within seconds', 'The aircraft fly faster', 'The runway is shorter', 'The NTZ becomes wider'], c: 0, why: 'With 1,035 m the A350 needs only seconds from the NTZ to the other centre line.' } },
  { g: 'Break-out' },
  { t: 'The A350 drifts away', s: 'Warning first, then alarm',
    set: { mode: 'ind', dev: 20, from: ['dev', -8], view: 'pair', sp: 1035, rate: 1 },
    labels: ['NTZ', 'A350-900'],
    b: `<p>The A350 leaves its localizer to the left by 20°. It is now <b><span data-v="cross"></span></b> off its centre line.</p>
<ul><li>First ATC warns the aircraft that deviates: <b>"Radar indicates you are deviating left of the final approach path."</b></li><li>When it enters the <b>NTZ</b>, the other aircraft has to leave. The A321neo did nothing wrong and still gets the <b>break-out</b>.</li></ul>`,
    acts: [['from:dev,-8', 'Watch again'], ['from:ntz,-3', 'NTZ entry'], ['view:chase', 'Behind'], ['view:look', 'Traffic'], ['view:top', 'Map'], ['view:pair', 'Pair']],
    x: 'NTZ entered: the threatened aircraft on the adjacent course is instructed to climb and turn immediately to the assigned altitude and heading.',
    q: { q: 'Aircraft X enters the NTZ. Aircraft Y is established on the other ILS. Who gets the break-out instruction?', a: ['Aircraft Y, the threatened one', 'Only aircraft X', 'Nobody, both are on radar', 'The aircraft that is higher'], c: 0, why: 'ATC cannot rely on X to react, so Y is moved out of the way.' } },
  { t: 'Seconds count', s: 'Reaction time and distance',
    set: { mode: 'ind', dev: 30, react: 8, from: ['dev', -5], view: 'top', sp: 1035, rate: 1 },
    labels: ['NTZ'],
    b: `<p>The A350 turns off by 30°. The break-out turn of the A321neo starts <b><span data-v="react"></span></b> after NTZ entry. The closest distance will be <b><span data-v="cpa"></span></b>.</p>
<ul><li>Radar update, controller, radio, crew and aircraft all take time.</li><li>For independent approaches the manual reckons with <b>8 seconds</b> for the monitoring controller to react.</li><li>Try it: a longer reaction costs distance, more space between the runways gives it back.</li></ul>`,
    acts: [['react:4', '4 s'], ['react:8', '8 s'], ['react:16', '16 s'], ['react:0', 'Never'], ['sp:1035', '1,035 m'], ['sp:1525', '1,525 m']],
    x: 'The minimum spacing of 1,035 m follows from surveillance accuracy, update rate, reaction times and the turn of the threatened aircraft.',
    q: { q: 'What gives more distance when an aircraft deviates towards the other approach?', a: ['A faster radar update and larger runway spacing', 'A narrower NTZ', 'A steeper intercept angle', 'A higher approach speed'], c: 0, why: 'Earlier detection and more room both increase the closest distance.' } },
  { t: 'Flying the break-out', s: 'By hand, at once, up and away',
    set: { mode: 'ind', dev: 20, react: 8, from: ['brk', -4], view: 'chase', sp: 1035, rate: 1 },
    labels: ['A321neo', 'A350-900'],
    b: `<p><b>"Break-out alert, turn left immediately heading 225, climb to 5,400 ft."</b> The A321neo turns with <b><span data-v="bank"></span></b> bank at <b><span data-v="ft"></span></b>.</p>
<ul><li>A break-out is <b>hand flown</b>. It is not the published missed approach.</li><li>The track change is at most <b>45°</b>, and no heading is given below <b>400 ft</b> above the threshold. The obstacles there are checked with special surfaces (<b>PAOAS</b>).</li><li><b>TCAS RA</b> against the ATC climb? Follow the RA vertically and keep the turn.</li></ul>`,
    acts: [['from:brk,-4', 'Watch again'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:look', 'Traffic'], ['view:pair', 'Pair']],
    x: 'PAOAS: parallel approach obstacle assessment surfaces. Where they are used, heading instructions do not exceed 45° and are not given below 120 m (400 ft) above the threshold elevation.',
    q: { q: 'You get a break-out "turn right, climb" and at the same time the TCAS RA "descend, descend". What is correct?', a: ['Descend with the RA and turn right', 'Climb and turn right', 'Descend and stay on the localizer', 'Continue the approach'], c: 0, why: 'The RA has priority in the vertical, the ATC turn still helps. Report the RA.' } },
  { t: 'Both go around', s: 'Missed approach tracks 30° apart',
    set: { mode: 'ind', gaBoth: true, from: ['ga', -6], view: 'pair', sp: 1035 },
    labels: ['30°'],
    b: `<p>Two aircraft next to each other may also go around together. So the published <b>missed approach tracks diverge by at least 30°</b>. Here the A350 turns right.</p>
<ul><li>The monitoring does not stop at the runway. It ends when <b>visual separation</b> is applied or the aircraft has <b>landed</b>.</li><li>After a missed approach it ends when the aircraft is at least <b>1 NM</b> beyond the departure end of the runway and separated.</li></ul>`,
    acts: [['from:ga,-6', 'Watch again'], ['view:top', 'Map'], ['view:pair', 'Pair'], ['view:chase', 'Behind']],
    x: 'Missed approach tracks: at least 30° divergence, for independent and for dependent approaches.',
    q: { q: 'What is the minimum divergence between the missed approach tracks of two parallel approaches?', a: ['30°', '15°', '45°', '10°'], c: 0, why: '15° is the value for independent departures.' } },
  { t: 'When to stop it', s: 'Weather against close runways',
    set: { mode: 'ind', from: ['gsA', 28], view: 'chase', sp: 1035, low: true, ceil: 1500 },
    labels: ['A321neo', 'A350-900'],
    b: `<p>Independent approaches also run in cloud, with nobody seeing the other. But for runways less than <b>1,525 m</b> apart, weather can end them.</p>
<ul><li>ATC sets limits for <b>windshear, turbulence, downdrafts, crosswind</b> and <b>thunderstorms</b>.</li><li>All of these push aircraft off the localizer and lead to false alarms.</li><li>ATC then changes to dependent or segregated operations.</li></ul>`,
    acts: [['view:pilot', 'Pilot'], ['view:look', 'Traffic'], ['view:chase', 'Behind'], ['view:pair', 'Pair']],
    x: 'Closely spaced means less than 1,525 m (5,000 ft) but not less than 1,035 m (3,400 ft).',
    q: { q: 'Which weather may lead to suspending independent approaches to closely spaced runways?', a: ['Windshear and strong crosswind', 'High temperature', 'High QNH', 'Good visibility'], c: 0, why: 'Everything that makes it hard to hold the localizer.' } },
  { g: 'Dependent approaches' },
  { t: 'Zigzag to the runway', s: 'Diagonal separation',
    set: { mode: 'dep', from: ['loc', 20], view: 'pair', sp: 915 },
    labels: ['A321neo', 'A350-900'],
    b: `<p>The runways are only <b><span data-v="sp"></span></b> apart, too close for independent approaches. Now the aircraft fly <b>staggered</b>: left, right, left, right.</p>
<ul><li>The minimum counts <b>diagonally</b> between neighbours on the two courses. Now: <b><span data-v="diag"></span></b>.</li><li>There is no NTZ. The distance itself gives the protection.</li><li>Before both are established, 1,000 ft or 3 NM apply here as well.</li></ul>`,
    acts: [['view:pair', 'Pair'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:look', 'Traffic'], ['tight:1', 'Too close'], ['tight:0', 'Well spaced']],
    x: 'Dependent approaches: centre lines 915 m (3,000 ft) or more apart, diagonal surveillance separation between successive aircraft on adjacent courses.',
    q: { q: 'Which distance is prescribed between successive aircraft on adjacent localizers in dependent approaches?', a: ['A diagonal distance', 'Only the distance along the centre line', '1,000 ft vertical until touchdown', 'None'], c: 0, why: 'The minimum is measured straight from aircraft to aircraft across the two courses.' } },
  { t: '1, 1.5 or 2 NM', s: 'The diagonal grows with the spacing',
    set: { mode: 'dep', from: ['loc', 40], view: 'top', sp: 1200 },
    labels: ['A321neo', 'A350-900'],
    b: `<p>With <b><span data-v="sp"></span></b> between the centre lines the diagonal minimum is <b><span data-v="dmin"></span></b>.</p>
<ul><li>More than 915 m, up to 1,097 m: <b>1.0 NM</b></li><li>More than 1,097 m, up to 2,529 m: <b>1.5 NM</b></li><li>More than 2,529 m: <b>2.0 NM</b></li><li>On the <b>same</b> localizer: 3 NM, or 2.5 NM where prescribed, more for wake turbulence.</li></ul>`,
    acts: [['sp:950', '950 m'], ['sp:1200', '1,200 m'], ['sp:2000', '2,000 m'], ['view:top', 'Map'], ['view:pair', 'Pair']],
    x: 'The three steps are the current ICAO and EASA values. Older books and questions give 2.0 NM (3.7 km) for every spacing.',
    q: { q: 'Runways 1,400 m apart, dependent approaches. Which diagonal minimum applies under the current rules?', a: ['1.5 NM', '1.0 NM', '2.0 NM', '3.0 NM'], c: 0, why: '1,400 m lies between 1,097 m and 2,529 m.' } },
  { g: 'Departures and mixed use' },
  { t: 'Off together', s: 'Independent parallel departures',
    set: { mode: 'to', from: ['roll', 18], view: 'pair', sp: 760, div: 15 },
    labels: ['15', 'A321neo', 'A350-900'],
    b: `<p>Both aircraft take off at the same time in the same direction, <b><span data-v="sp"></span></b> apart. Now they are <b><span data-v="h"></span></b> from each other.</p>
<ul><li>Centre lines at least <b>760 m</b> (2,500 ft) apart.</li><li>Tracks diverge by at least <b>15°</b> right after take-off. For two RNAV or RNP departures <b>10°</b> can be enough.</li><li>Radar must identify the aircraft within <b>1 NM</b> of the end of the runway.</li></ul>`,
    acts: [['from:roll,18', 'Watch again'], ['div:15', '15°'], ['div:10', '10°'], ['div:0', '0°'], ['view:top', 'Map'], ['view:pair', 'Pair']],
    x: '760 m and 15° belong together: independent departures. 30° is for missed approach tracks and segregated operations.',
    q: { q: 'Independent parallel departures: which pair of values is right?', a: ['760 m and 15°', '1,035 m and 30°', '915 m and 15°', '610 m and 45°'], c: 0, why: '760 m between the centre lines and at least 15° divergence.' } },
  { t: 'One in, one out', s: 'Segregated operations',
    set: { mode: 'seg', from: ['roll', -4], view: 'pair', sp: 760, ga: false },
    labels: ['30', 'A321neo', 'A350-900'],
    b: `<p>Runway 27R only takes arrivals, 27L only departures. The A321neo may roll while the A350 is on short final.</p>
<ul><li>Centre lines at least <b>760 m</b> apart.</li><li>The A350 could go around at any moment. So the departure track turns at least <b>30°</b> away from the <b>missed approach track</b>, right after take-off.</li></ul>`,
    acts: [['sega:0', 'A350 lands'], ['sega:1', 'A350 goes around'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:pair', 'Pair']],
    x: 'Segregated: 760 m between the centre lines, 30° between departure track and missed approach track of the adjacent approach.',
    q: { q: 'Why must the departure in segregated operations turn away by 30°?', a: ['Because the arriving aircraft may go around', 'Because of noise', 'Because of the NTZ', 'Because of the wind'], c: 0, why: 'Without a turn, a go-around and a departure would climb side by side.' } },
  { t: 'Staggered thresholds', s: '30 m for every 150 m',
    set: { mode: 'seg', from: ['gs', 20], view: 'top', sp: 700, stg: 300 },
    labels: ['27L', '27R'],
    b: `<p>Runway 27R lies <b><span data-v="stg"></span></b>. For segregated operations the centre lines must then be at least <b><span data-v="segmin"></span></b> apart. Here they are <span data-v="sp"></span>.</p>
<ul><li>Arrival runway shifted <b>towards</b> the arriving aircraft: <b>30 m less</b> for every 150 m, down to <b>300 m</b>. The landing aircraft is lower and further behind when the other one lifts off.</li><li>Shifted <b>away</b> from them: <b>30 m more</b> for every 150 m.</li></ul>`,
    acts: [['stg:300', '300 m towards'], ['stg:0', 'No stagger'], ['stg:-300', '300 m away'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Towards the arriving aircraft: minus. Away: plus. 30 m per 150 m, lowest value 300 m. Only for segregated operations.',
    q: { q: 'The arrival runway is staggered 600 m towards the arriving aircraft. Minimum spacing for segregated operations?', a: ['640 m', '760 m', '880 m', '300 m'], c: 0, why: '600 / 150 = 4 steps, 4 × 30 = 120 m, 760 − 120 = 640 m.' } },
  { t: 'Semi-mixed and mixed', s: 'Fill the gaps with departures',
    set: { mode: 'mix', mixed: false, from: ['roll', -30], view: 'over', sp: 1035 },
    labels: ['27L', '27R'],
    b: `<p>Between two landings there is room for a take-off. Now: <b><span data-v="mode"></span></b>.</p>
<ul><li><b>Semi-mixed</b>: one runway has a single task (here 27R, arrivals), the other handles arrivals and departures.</li><li><b>Mixed</b>: both runways handle arrivals and departures. This gives the most movements.</li><li>Each pair of aircraft follows the rules of its own case: approaches, departures or segregated.</li></ul>`,
    acts: [['mixed:0', 'Semi-mixed'], ['mixed:1', 'Mixed'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:pair', 'Pair']],
    x: 'Semi-mixed: one runway exclusively approaches or exclusively departures, the other mixed. Mixed: both on both runways.',
    q: { q: 'Runway 27R: departures only. Runway 27L: arrivals and departures. What is this called?', a: ['Semi-mixed operations', 'Mixed operations', 'Segregated operations', 'Dependent operations'], c: 0, why: 'One runway has a single task, the other one is mixed.' } },
  { g: 'In the cockpit' },
  { t: 'Is it the right one?', s: 'L, R and the other ILS',
    set: { mode: 'ind', from: ['gsA', 90], view: 'pilot', sp: 1035 },
    labels: ['27L', '27R'],
    b: `<p>From the A321neo you see two runways that look alike. Yours is <b>27L</b>, the left one. The A350 flies next to you to the other.</p>
<ul><li>Before the approach: compare chart, FMS, ILS <b>frequency</b> and <b>identifier</b>, course and the letter L or R.</li><li>Late change to the parallel runway? Do the whole check again.</li><li>Lining up with the wrong runway means flying through the <b>NTZ</b> into the other approach.</li></ul>`,
    acts: [['view:pilot', 'Pilot'], ['view:look', 'Traffic'], ['view:pair', 'Pair'], ['view:over', 'Overview']],
    x: 'Read back the runway with its letter, and identify the ILS. Report a doubt at once and be ready to go around.',
    q: { q: 'You are cleared for the ILS 27L and see that the identifier of 27R is tuned. You are not yet established. What do you do?', a: ['Tell ATC and correct it before you intercept', 'Continue, the courses are the same', 'Switch the transponder off', 'Fly the 27R and land there'], c: 0, why: 'The wrong localizer leads you into the other approach.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'parallelpisten', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const hTxt = h => (h < 0.9 ? fmt(h * 1852) + ' m' : h.toFixed(1) + ' NM');
const cpaTxt = () => (FL.cpa ? fmt(Math.round(FL.cpa.d / 10) * 10) + ' m' : '');
const stgTxt = () => (S.stg > 0 ? fmt(S.stg) + ' m towards the arriving aircraft' : S.stg < 0 ? fmt(-S.stg) + ' m away from the arriving aircraft' : 'level with 27L, not staggered');
function lesVal(k) {
  const A = acById('A'), B = acById('B') || S.ac[1], s = A && B ? sepOf(A, B) : { h: 0, v: 0 };
  switch (k) {
    case 'sp': return fmt(S.sp) + ' m';
    case 'mode': return modeName().toLowerCase();
    case 'allow': { const a = allowed(S.sp, 0); return a.ind ? 'every mode is possible' : a.dep ? 'no independent approaches' : a.seg ? 'only departures and segregated operations' : 'no simultaneous instrument operations'; }
    case 'hdg': return r3(A.trk) + '°';
    case 'v': return fmt(s.v) + ' ft';
    case 'h': return hTxt(s.h);
    case 'noz': return fmt(innerNoz(S.sp)) + ' m';
    case 'upd': return (surv(S.sp) || { upd: 5 }).upd + ' s';
    case 'cross': return fmt(Math.abs(B.z + S.sp / 1000) * 1000) + ' m';
    case 'react': return S.brk ? S.react + ' s' : 'never';
    case 'cpa': return cpaTxt();
    case 'bank': return Math.round(Math.abs(A.bank)) + '°';
    case 'ft': return fmt(A.ft) + ' ft';
    case 'diag': { for (let i = 0; i < 3; i++) { const d = S.mode === 'dep' ? diagOf(FL, i, S.t) : null; if (d !== null) return d.toFixed(1) + ' NM'; } return 'landed'; }
    case 'dmin': return diagMin(S.sp) ? diagMin(S.sp).toFixed(1) + ' NM' : 'not allowed';
    case 'stg': return stgTxt();
    case 'segmin': return segNeed(S.stg) + ' m';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { mode: 'ind', sp: 1035, stg: 0, dev: 0, devNm: 7, react: 8, brk: true, brkT: null, wob: false, over: false, gaBoth: false, tight: false, ga: false, div: 15, mixed: false, ntz: true, noz: true, sepL: true, trail: true, radar: true, clouds: true, low: false, ceil: 900, foc: 'A', rate: 3, play: true };
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; quizOff(); gameOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  startAt(...(s.from || ['vec', 0])); go(s.view || 'pair'); syncUi();
}
// Startpunkt: Phase plus Sekunden
function startAt(ph, dt) { flight(); const p = FL.P[ph] === undefined ? 0 : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.from = [ph, dt || 0]; S.evT = S.t; callT = 0; acUpdate(); placeAc(-1); }
const FROM0 = { ind: ['vec', 0], dep: ['loc', 0], to: ['roll', 0], seg: ['gs', 0], mix: ['gs', 0] };
// Knöpfe: «view:…», «mode:…», «sp:m», «stg:m», «react:s», «over|tight|mixed|sega:0|1», «div:Grad», «from:Phase,s»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, re = () => { startAt(...S.from); go(S.view); };
  if (k === 'view') { go(v); return; }
  if (k === 'from') { const [p, d] = v.split(','); startAt(p, +d); go(S.view); }
  else if (k === 'mode') { S.mode = v; startAt(...(v === 'ind' ? ['gs', 0] : FROM0[v])); go(S.view); }
  else if (k === 'sp') { const t = S.t; S.sp = n; if (S.dev || S.mode !== 'ind') re(); else { flight(); S.t = Math.min(t, flEnd() - 1); acUpdate(); go(S.view); } }
  else if (k === 'stg') { S.stg = n; re(); } else if (k === 'react') { S.brk = n > 0; if (n) S.react = n; re(); }
  else if (k === 'over') { S.over = n === 1; re(); } else if (k === 'tight') { S.tight = n === 1; re(); } else if (k === 'mixed') { S.mixed = n === 1; re(); }
  else if (k === 'sega') { S.ga = n === 1; re(); } else if (k === 'div') { S.div = n; re(); }
  S.play = true; syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) {
    case 'view': return S.view === v; case 'mode': return S.mode === v; case 'sp': return S.sp === n; case 'stg': return S.stg === n; case 'react': return n ? S.brk && S.react === n : !S.brk;
    case 'over': return S.over === (n === 1); case 'tight': return S.tight === (n === 1); case 'mixed': return S.mixed === (n === 1); case 'sega': return S.ga === (n === 1); case 'div': return S.div === n;
  }
  return false;
}
