// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 070 (Operational Procedures, RVSM), 010 (Air Law: Annex 2 Reiseflughöhen, Doc 7030, Doc 4444),
// 022 (Instrumentation: Höhenmesser, Fehler der statischen Druckabnahme) und 033 (Flight Planning: Feld 10 «W»).
const LESSONS = [
  { g: 'Why RVSM' },
  { t: '1000 ft instead of 2000 ft', s: 'Six more levels',
    set: { mode: 'levels', sep: 'cvsm', trk: 90, fl: 330, t: 10, view: 'side' },
    b: `<p>Vertical separation keeps aircraft apart by height. Below FL290 the minimum has always been <b>1000 ft</b>. Above FL290 altimeters used to be too inaccurate, so the minimum was <b>2000 ft</b>.</p>
<ul><li>Without RVSM (CVSM, conventional) there are only <b>7 levels</b> from FL290 to FL410: 290, 310, 330, 350, 370, 390, 410.</li><li><b>RVSM</b> (Reduced Vertical Separation Minimum) allows <b>1000 ft between FL290 and FL410</b> inclusive. Six levels are added: FL300, 320, 340, 360, 380 and 400, giving <b>13 levels</b>.</li><li>More levels mean more aircraft on the best routes, more often at their optimum altitude: less fuel, fewer delays.</li></ul>`,
    acts: [['sep:cvsm', 'Before RVSM'], ['sep:rvsm', 'With RVSM'], ['view:along', 'Along the airway']],
    x: 'RVSM: 1000 ft vertical separation between FL290 and FL410 inclusive. It adds 6 flight levels (FL300–FL400 even) to the 7 conventional ones: 13 levels in total.',
    q: { q: 'How many additional flight levels does RVSM create between FL290 and FL410?', a: ['6', '7', '13', '12'], c: 0, why: 'FL300, 320, 340, 360, 380 and 400 are added to the 7 conventional levels, 13 in all.' } },
  { t: 'Where RVSM applies', s: 'FL290 to FL410',
    set: { mode: 'levels', sep: 'rvsm', trk: 90, fl: 350, t: 20, view: 'side' },
    b: `<p>The pink ruler marks the <b>RVSM airspace</b>: from FL290 up to and including FL410.</p>
<ul><li>In the ICAO European region (EUR RVSM) it started on <b>24 January 2002</b>, after the North Atlantic (1997). Today RVSM is used almost everywhere in the world.</li><li>Inside it, only aircraft and operators with an <b>RVSM approval</b> may fly (exceptions, such as State aircraft, get 2000 ft).</li><li><b>Above FL410</b> the minimum is again <b>2000 ft</b>. Below FL290 it is 1000 ft for everybody, approved or not.</li></ul>`,
    acts: [['fl:410', 'FL410: top of RVSM'], ['fl:430', 'FL430: above'], ['fl:290', 'FL290: bottom']],
    x: 'RVSM airspace: FL290 to FL410 inclusive. Above FL410 the vertical separation minimum is 2000 ft again. EUR RVSM since 24 January 2002.',
    q: { q: 'What is the vertical separation minimum between two IFR flights at FL410 and FL430?', a: ['2000 ft', '1000 ft', '500 ft', '4000 ft'], c: 0, why: 'RVSM ends at FL410. Above it 2000 ft applies, so FL430 is the next level for the opposite direction.' } },
  { t: 'Cruising levels: odd and even', s: 'The semicircular rule',
    set: { mode: 'levels', sep: 'rvsm', trk: 90, fl: 350, t: 30, view: 'side', tab: 'levels' },
    b: `<p>Which level you may cruise at depends on your <b>magnetic track</b> (ICAO Annex 2, Appendix 3).</p>
<ul><li>Track <b>000° to 179°</b> (eastbound, blue): <b>odd</b> levels: FL290, 310, 330 … 410.</li><li>Track <b>180° to 359°</b> (westbound, orange): <b>even</b> levels: FL300, 320, 340 … 400.</li><li>So traffic 1000 ft above and below you comes the other way. Same-direction traffic is 2000 ft away.</li></ul><p>Move the track slider in Levels and watch your level jump between the columns of the table.</p>`,
    acts: [['trk:90', 'Track 090°'], ['trk:179', 'Track 179°'], ['trk:180', 'Track 180°'], ['trk:270', 'Track 270°']],
    x: 'Magnetic track 000°–179°: odd flight levels (FL290, 310 … 410). Track 180°–359°: even levels (FL300, 320 … 400). In RVSM, opposite-direction traffic is 1000 ft away, same-direction 2000 ft.',
    q: { q: 'An IFR flight in RVSM airspace has a magnetic track of 185°. Which level is correct?', a: ['FL360', 'FL350', 'FL370', 'FL390'], c: 0, why: 'Tracks from 180° to 359° use even levels: FL300, 320, 340, 360, 380, 400.' } },
  { t: 'Above FL410', s: 'Back to 2000 ft',
    set: { mode: 'levels', sep: 'rvsm', trk: 270, fl: 430, t: 40, view: 'side', tab: 'levels' },
    b: `<p>Above the RVSM band each direction gets every fourth thousand again:</p>
<ul><li>Eastbound (000–179°): FL410, then <b>FL450, 490, 530</b>.</li><li>Westbound (180–359°): FL400, then <b>FL430, 470, 510</b>.</li><li>So FL410 (east) and FL430 (west) are 2000 ft apart. A westbound jet that wants to go above FL400 must take FL430.</li></ul>`,
    acts: [['fl:430', 'Westbound FL430'], ['trk:90', 'Turn eastbound'], ['fl:450', 'Eastbound FL450']],
    x: 'Above FL410: eastbound FL450, 490, 530 … ; westbound FL430, 470, 510 … (2000 ft between opposite directions).',
    q: { q: 'Which is a correct cruising level for a westbound IFR flight above the RVSM band?', a: ['FL430', 'FL420', 'FL450', 'FL440'], c: 0, why: 'Westbound above FL400 continues with FL430, 470, 510. FL450 is eastbound; FL420 and FL440 are not cruising levels.' } },

  { g: 'Approval and equipment' },
  { t: 'RVSM approval', s: 'Aircraft and operator',
    set: { mode: 'levels', sep: 'rvsm', trk: 90, fl: 350, app: false, t: 20, view: 'side' },
    b: `<p>To fly in RVSM airspace, <b>both</b> are needed: the aircraft meets the RVSM airworthiness standard, and the <b>operator</b> holds an RVSM approval from its authority (EASA Part-SPA.RVSM), with crew training and procedures.</p>
<ul><li>In the ICAO flight plan the operator shows the approval with the letter <b>«W»</b> in item 10 (equipment).</li><li>A non-approved aircraft says <b>«NEGATIVE RVSM»</b> on first contact, an approved one <b>«AFFIRM RVSM»</b> when asked.</li><li>ATC keeps <b>2000 ft</b> between a non-RVSM aircraft and all others. Here: the red zone. The levels 1000 ft above and below are lost for everybody.</li></ul>`,
    acts: [['app:0', 'Not approved'], ['app:1', 'Approved'], ['view:own', 'Traffic around you']],
    x: 'RVSM approval is needed for the aircraft and the operator. Flight plan item 10: «W». Non-RVSM aircraft («NEGATIVE RVSM») are separated by 2000 ft.',
    q: { q: 'Which letter in item 10 of the ICAO flight plan shows RVSM approval?', a: ['W', 'R', 'S', 'Y'], c: 0, why: '«W» = RVSM approved. «R» is PBN approval, «S» standard equipment, «Y» 8.33 kHz radio.' } },
  { t: 'Equipment on board', s: 'What must work',
    set: { mode: 'alt', ase: -30, ase2: 20, ap: true, turb: false, t: 6, view: 'behind' },
    b: `<p>Minimum equipment for entering RVSM airspace:</p>
<ul><li><b>Two independent altitude measuring systems</b> (two air data computers with their own static sources).</li><li>An <b>automatic altitude control system</b>: autopilot altitude hold that keeps <b>±65 ft</b> in level flight.</li><li>An <b>altitude alerting system</b>: warns at a deviation from the selected altitude of <b>±200 ft</b> (±300 ft on older types).</li><li>An <b>SSR transponder</b> with altitude reporting, connected to the altimetry system used to fly.</li></ul><p>If any of these fails before entering, the crew requests a new clearance to avoid RVSM airspace.</p>`,
    acts: [['ap:1', 'Autopilot on'], ['ap:0', 'Hand-flown'], ['view:pair', 'Both aircraft']],
    x: 'RVSM minimum equipment: two independent altimetry systems, autopilot altitude hold (±65 ft), altitude alert (±200 ft, ±300 ft for older aircraft), altitude-reporting transponder.',
    q: { q: 'Within what tolerance must the automatic altitude control system hold the cleared level in RVSM airspace?', a: ['±65 ft', '±200 ft', '±300 ft', '±130 ft'], c: 0, why: 'The autopilot must hold ±65 ft in level, non-turbulent flight. ±200 ft is the altitude alert.' } },
  { t: 'Total vertical error', s: 'ASE + FTE',
    set: { mode: 'alt', ase: -120, ase2: 110, ap: true, turb: false, t: 28, view: 'pair', tab: 'alt' },
    b: `<p>Both aircraft fly exactly what their altimeters show. Their <b>real</b> heights differ from the level by the <b>total vertical error</b>:</p>
<ul><li><b>ASE</b>, altimetry system error: the altimeter is wrong (static source, air data computer, display).</li><li><b>FTE</b>, flight technical error: the aircraft is not exactly at the indicated level (autopilot wander, turbulence).</li><li><b>TVE = ASE + FTE</b>: the distance between the real height and the flight level.</li></ul><p>Here your altimeter reads 120 ft low, so you fly 120 ft too high. The 777's reads 110 ft high, so it flies 110 ft too low. The real gap is only about 770 ft.</p>`,
    acts: [['ase:0', 'Perfect altimeters'], ['ase:-120', 'Errors as above'], ['ase:-250', 'Worse'], ['view:pair', 'Both aircraft']],
    x: 'TVE (total vertical error) = ASE (altimetry system error) + FTE (flight technical error). RVSM altimetry: mean ASE ≤ 80 ft, mean + 3 SD ≤ 200 ft.',
    q: { q: 'What does the total vertical error (TVE) consist of?', a: ['Altimetry system error plus flight technical error', 'Altimeter setting error plus temperature error', 'Static source error plus position error', 'Assigned altitude deviation plus ASE'], c: 0, why: 'TVE = ASE + FTE: the difference between the geometric height actually flown and the assigned level.' } },
  { t: 'Why altimetry is hard up there', s: 'Feet per hectopascal',
    set: { mode: 'alt', ase: -40, ase2: 30, ap: true, turb: false, t: 28, view: 'pair', tab: 'alt' },
    b: `<p>An altimeter measures static pressure. High up the air is thin: the pressure changes much more slowly with height.</p>
<ul><li>At sea level <b>1 hPa ≈ 27 ft</b>. At FL350 (238 hPa) <b>1 hPa ≈ 88 ft</b>, at FL410 about 116 ft.</li><li>The same small pressure error therefore gives a three to four times bigger height error at cruise level.</li><li>That is why the old minimum above FL290 was 2000 ft, and why RVSM needs carefully built, calibrated and maintained altimetry.</li></ul>`,
    acts: [['tab:alt', 'See the curve']],
    x: 'The pressure lapse rate decreases with height: about 27 ft/hPa at MSL, about 88 ft/hPa at FL350. A given pressure error causes a larger altitude error at high levels.',
    q: { q: 'Why is altimeter accuracy more critical at FL350 than near sea level?', a: ['A pressure error of 1 hPa corresponds to a much larger height difference', 'The temperature error is larger', 'The altimeter setting is QNH', 'Static ports ice up at high levels'], c: 0, why: 'At FL350 one hectopascal is about 88 ft, at sea level about 27 ft.' } },
  { t: 'Static source error', s: 'The critical area',
    set: { mode: 'alt', ase: -40, ase2: 30, ap: true, turb: false, t: 10, view: 'ports' },
    b: `<p>Each altimetry system takes its static pressure from small flush ports on the fuselage side. The air flowing past the fuselage changes the pressure there a little: the <b>static source error</b>, which depends on speed (Mach) and angle of attack.</p>
<ul><li>The air data computer corrects it: <b>SSEC</b>, static source error correction.</li><li>The skin around the ports is an <b>RVSM critical area</b> (red frame): dents, steps, waviness or a badly fitted panel change the pressure and must be within tight limits.</li><li>Damage or repairs there must be checked before the next RVSM flight.</li></ul>`,
    acts: [['view:ports', 'Static ports'], ['view:pair', 'Both aircraft']],
    x: 'Static source error depends on Mach and angle of attack and is corrected by the air data computer (SSEC). Skin condition around the static ports (RVSM critical area) must be maintained.',
    q: { q: 'What is the purpose of the static source error correction (SSEC)?', a: ['To compensate for pressure errors caused by the airflow at the static ports', 'To correct for non-standard temperature', 'To set the altimeter to 1013.25 hPa', 'To heat the static ports'], c: 0, why: 'SSEC corrects the measured static pressure for the local airflow at the ports as a function of Mach and angle of attack.' } },
  { t: 'Height monitoring', s: 'Is the fleet good enough?',
    set: { mode: 'alt', ase: -260, ase2: 30, ap: true, turb: false, t: 28, view: 'pair', tab: 'alt' },
    b: `<p>RVSM is designed to a <b>target level of safety</b> of 2.5 × 10<sup>−9</sup> fatal accidents per flight hour from height-keeping errors (5 × 10<sup>−9</sup> for all causes). To prove it, aircraft are measured:</p>
<ul><li><b>Height monitoring units (HMU)</b> on the ground and portable <b>GPS monitoring units (GMU)</b> compare the geometric height with the transponder level.</li><li>Every operator must take part in the regional <b>monitoring programme</b>.</li><li><b>Reportable</b> height-keeping errors: TVE ≥ 300 ft, ASE ≥ 245 ft, assigned altitude deviation (AAD) ≥ 300 ft. Here your ASE of 260 ft must be reported and corrected.</li></ul>`,
    acts: [['ase:-260', 'ASE 260 ft'], ['ase:-60', 'ASE 60 ft']],
    x: 'Reportable errors: TVE ≥ ±300 ft, ASE ≥ ±245 ft, AAD ≥ ±300 ft. Height monitoring by HMU and GMU. Technical TLS 2.5 × 10⁻⁹ fatal accidents per flight hour.',
    q: { q: 'From which altimetry system error (ASE) must a height-keeping error be reported?', a: ['245 ft', '65 ft', '200 ft', '500 ft'], c: 0, why: 'Reportable: ASE ≥ 245 ft, TVE ≥ 300 ft, AAD ≥ 300 ft.' } },

  { g: 'Flying in RVSM airspace' },
  { t: 'Checks before and in flight', s: '75 ft and 200 ft',
    set: { mode: 'cont', cont: 'equip', t: 2, view: 'chase' },
    b: `<p>RVSM procedures for the crew:</p>
<ul><li><b>Before flight</b>: check the altimeters against the known field elevation. The difference must not exceed <b>75 ft</b>. Check the RVSM equipment and the technical log.</li><li><b>Before entering</b>: two primary altimeters agree within <b>200 ft</b>. Recheck roughly every hour, and note it.</li><li>Fly <b>level with the autopilot</b> engaged and use altitude capture for level changes. Overshoot or undershoot of the cleared level: at most <b>150 ft</b>.</li><li>The transponder reports from the altimetry system that is used to fly.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['t:2', 'Both altimeters agree']],
    x: 'Pre-flight: altimeters within 75 ft of field elevation. In flight: the two primary altimeters within 200 ft. Level changes: overshoot/undershoot not more than 150 ft.',
    q: { q: 'In RVSM airspace, what is the maximum permitted difference between the two primary altimeters?', a: ['200 ft', '75 ft', '65 ft', '300 ft'], c: 0, why: '200 ft between the primary altimeters in flight. 75 ft is the ground check against field elevation, 65 ft the autopilot height-keeping.' } },
  { t: 'Altimeter failure', s: 'Unable RVSM due equipment',
    set: { mode: 'cont', cont: 'equip', t: 8, view: 'chase', tab: 'cont' },
    b: `<p>Now the right air data computer drifts. After about 25 s the two altimeters differ by more than 200 ft. The crew cannot know which one is right.</p>
<ul><li>Tell ATC at once: <b>«UNABLE RVSM DUE EQUIPMENT»</b>. Also for: loss of autopilot altitude hold, loss of one altimetry system, failure of the altitude alert or transponder reporting.</li><li>ATC then keeps <b>2000 ft</b> from other traffic (red zone) or clears the aircraft <b>out of RVSM airspace</b>, here down to FL280.</li><li>Report again when RVSM can be resumed.</li></ul>`,
    acts: [['t:20', 'Drift starts'], ['t:30', 'Unable RVSM'], ['t:55', 'Descend FL280']],
    x: 'When equipment fails below the RVSM minimum: «UNABLE RVSM DUE EQUIPMENT». ATC applies 2000 ft separation or reroutes/re-clears the flight out of RVSM airspace.',
    q: { q: 'In RVSM airspace one primary altimeter fails. What is the correct phraseology?', a: ['UNABLE RVSM DUE EQUIPMENT', 'NEGATIVE RVSM', 'PAN PAN, ALTIMETER FAILURE', 'REQUEST 2000 FT SEPARATION'], c: 0, why: '«UNABLE RVSM DUE EQUIPMENT» reports degraded equipment in flight. «NEGATIVE RVSM» says the aircraft is not approved at all.' } },
  { t: 'Turbulence', s: 'Unable RVSM due turbulence',
    set: { mode: 'alt', ase: -40, ase2: 30, ap: true, turb: true, t: 28, view: 'pair' },
    b: `<p>In strong turbulence even the autopilot cannot hold ±65 ft. The aircraft rides up and down by 100 ft or more; the real gap to the traffic above shrinks.</p>
<ul><li>When turbulence affects height keeping, tell ATC: <b>«UNABLE RVSM DUE TURBULENCE»</b>.</li><li>ATC can then apply 2000 ft, give another level or route.</li><li>Also report <b>moderate or greater turbulence</b> and wake encounters to ATC.</li></ul>`,
    acts: [['turb:1', 'Severe turbulence'], ['turb:0', 'Smooth air'], ['ap:0', 'Hand-flown in turbulence']],
    x: 'If turbulence prevents keeping the cleared level within RVSM tolerances: «UNABLE RVSM DUE TURBULENCE».',
    q: { q: 'Severe turbulence in RVSM airspace makes it impossible to hold the cleared level. What does the pilot report?', a: ['UNABLE RVSM DUE TURBULENCE', 'NEGATIVE RVSM', 'UNABLE RVSM DUE EQUIPMENT', 'Nothing, the altitude alert will inform ATC'], c: 0, why: 'Height keeping is degraded by weather, not equipment: «UNABLE RVSM DUE TURBULENCE».' } },
  { t: 'Level changes and TCAS', s: '1500 ft/min in the last 1000 ft',
    set: { mode: 'cont', cont: 'tcas', slow: false, t: 0, view: 'chase', tab: 'cont' },
    b: `<p>With only 1000 ft to the next aircraft, a fast climb or descent towards a level next to traffic looks to TCAS like a collision course.</p>
<ul><li>Climbing at 3000 ft/min to FL330 with traffic at FL340: TCAS gives a TA and then an RA <b>«LEVEL OFF»</b>, although the clearance was safe.</li><li>Rule: reduce the vertical speed to <b>1500 ft/min or less in the last 1000 ft</b> before the cleared level (when traffic is known to be near).</li><li>A TA may still come; the needless RA, which disturbs the traffic too, does not.</li></ul>`,
    acts: [['slow:0', '3000 ft/min'], ['slow:1', '1500 ft/min in the last 1000 ft'], ['t:39', 'At the RA']],
    x: 'To avoid unnecessary TCAS RAs in RVSM airspace: vertical speed not more than 1500 ft/min in the last 1000 ft before the cleared level.',
    q: { q: 'In RVSM airspace, what vertical speed is recommended in the last 1000 ft before levelling off?', a: ['1500 ft/min or less', '500 ft/min or less', '3000 ft/min or less', '1000 ft/min exactly'], c: 0, why: 'Reducing to 1500 ft/min or less in the last 1000 ft prevents unnecessary TCAS RAs against traffic 1000 ft away.' } },
  { t: 'Wake turbulence and SLOP', s: 'Offset up to 2 NM right',
    set: { mode: 'cont', cont: 'wake', slop: false, t: 30, view: 'chase', tab: 'cont' },
    b: `<p>Wake vortices sink about 2–2.5 m/s (400–500 ft/min). At cruise level they can reach <b>1000 ft below</b> the aircraft that made them, exactly at the next RVSM level, a minute or two later.</p>
<ul><li>Here an Airbus A380 passes 1000 ft above, opposite direction. About one minute later your A321neo flies into its wake.</li><li>This really happens: in January 2017, over the Arabian Sea, a Challenger 604 business jet passed 1000 ft below an A380 going the other way. In its wake the jet rolled over several times and lost thousands of feet before the crew recovered.</li><li>In oceanic and remote airspace pilots may fly a <b>strategic lateral offset (SLOP)</b>: 0.1 to <b>2 NM right</b> of the centre line, in 0.1 NM steps, without asking ATC. It reduces the collision risk if a height error happens and keeps aircraft out of each other's wake.</li></ul>`,
    acts: [['slop:0', 'On the centre line'], ['slop:1', 'Offset 1.5 NM right'], ['view:side', 'From the side']],
    x: 'SLOP: up to 2 NM right of the centre line (0.1 NM steps), in oceanic/remote airspace, also used to avoid wake turbulence. Wake vortices can descend 1000 ft and hit traffic at the next RVSM level.',
    q: { q: 'A strategic lateral offset (SLOP) may be flown…', a: ['up to 2 NM to the right of the centre line', 'up to 2 NM to the left of the centre line', 'exactly 5 NM to the right', 'up to 15 NM to either side'], c: 0, why: 'SLOP offsets are only to the right, from 0.1 to 2 NM, in 0.1 NM steps.' } },
  { t: 'Contingency without a clearance', s: '30°, 5 NM, 500 ft',
    set: { mode: 'cont', cont: 'offset', t: 0, view: 'top', tab: 'cont' },
    b: `<p>Over the ocean a problem forces you off your level or track and ATC cannot clear you in time (ICAO Doc 4444, 15.2). Then:</p>
<ul><li>Leave the track by turning <b>at least 30°</b> left or right, to a parallel track <b>5 NM</b> offset. Choose the side by traffic, other tracks and the alternate.</li><li>Switch on <b>all exterior lights</b>, keep a lookout and watch TCAS, broadcast on 121.5 MHz, squawk 7700 if needed.</li><li>Once established on the offset, climb or descend <b>500 ft</b> (1000 ft above FL410), so you are between the normal levels, or descend below FL290.</li></ul>`,
    acts: [['view:top', 'From above'], ['view:chase', 'Behind'], ['t:105', 'Established']],
    x: 'Oceanic contingency (since 2019): turn at least 30°, offset 5 NM, then 500 ft vertical offset (1000 ft above FL410). Older material: 15 NM offset.',
    q: { q: 'Without ATC clearance, an aircraft leaves its oceanic track. Once established on the offset, what vertical change is made at FL350?', a: ['500 ft', '1000 ft', '2000 ft', '300 ft'], c: 0, why: 'Below FL410 a 500 ft vertical offset puts the aircraft midway between the normal levels. Above FL410 it is 1000 ft.' } },
];

const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1;
let LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'rvsm', open: setupLesson, act, isActive });
}
// stellt das Modell für Lektion k ein (die Anzeige macht Rahmen.lessons)
function setupLesson(k) {
  curLes = k;
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of ['sep', 'trk', 'fl', 'ase', 'ase2', 'cont']) if (s[n] !== undefined) S[n] = s[n];
  for (const n of ['app', 'ap', 'turb', 'slop', 'slow']) if (s[n] !== undefined) S[n] = !!s[n];
  if (s.app === undefined) S.app = true;
  if (s.fl !== undefined && s.trk !== undefined) S.fl = R.nearest(S.sep, S.trk, s.fl);
  setMode(s.mode, s.t || 0, s.view);
  S.play = true; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Welche Knöpfe der Lektion gerade gelten
function isActive(code) {
  const [k, v] = code.split(':');
  if (k === 'view') return S.view === v;
  if (k === 'sep') return S.mode === 'levels' && S.sep === v;
  if (k === 'trk') return S.mode === 'levels' && Math.round(S.trk) === +v;
  if (k === 'fl') return S.mode === 'levels' && S.fl === +v;
  if (k === 'app') return S.app === (v === '1');
  if (k === 'ap') return S.ap === (v === '1');
  if (k === 'turb') return S.turb === (v === '1');
  if (k === 'slop') return S.slop === (v === '1');
  if (k === 'slow') return S.slow === (v === '1');
  if (k === 'ase') return S.ase === +v;
  if (k === 'cont') return S.mode === 'cont' && S.cont === v;
  return false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'sep') { S.sep = v; S.fl = R.nearest(S.sep, S.trk, S.fl); ensure('levels'); }
  else if (k === 'trk') { S.trk = +v; S.fl = R.nearest(S.sep, S.trk, S.fl); ensure('levels'); }
  else if (k === 'fl') { const f = +v, d = R.dirOf(f, S.sep); if (d && R.isEast(S.trk) !== (d === 'E')) S.trk = d === 'E' ? 90 : 270; S.fl = f; ensure('levels'); }
  else if (k === 'app') { S.app = v === '1'; ensure('levels'); }
  else if (k === 'ase') { S.ase = +v; if (+v === -120) S.ase2 = 110; ensure('alt'); }
  else if (k === 'ap') { S.ap = v === '1'; ensure('alt'); }
  else if (k === 'turb') { S.turb = v === '1'; ensure('alt'); }
  else if (k === 'cont') { S.cont = v; setMode('cont', 0, S.mode === 'cont' ? S.view : defView('cont')); }
  else if (k === 'slop') { S.slop = v === '1'; S.cont = 'wake'; setMode('cont', S.mode === 'cont' ? S.t : 30, S.mode === 'cont' ? S.view : 'chase'); }
  else if (k === 'slow') { S.slow = v === '1'; S.cont = 'tcas'; setMode('cont', 0, S.mode === 'cont' ? S.view : 'chase'); }
  changed(); S.play = true; syncUi();
}
// in den passenden Teil wechseln, ohne die Zeit zurückzusetzen, wenn man schon dort ist
function ensure(m) { if (S.mode !== m) setMode(m, 0, defView(m)); }
