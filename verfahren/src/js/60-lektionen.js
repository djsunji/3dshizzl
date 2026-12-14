// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Lage, Zeit, Ansicht und Anzeigen ein.
// Die Zahlen aus dem Gelände (Gradienten, Mindesthöhen) werden hier einmal gerechnet und in die Texte gesetzt.
approachAreas();
const DEPV = {};
for (const k of ['sid', 'straight']) { const s0 = S.dep, c0 = S.climb; S.dep = k; S.climb = 'min'; const R = depRun(); DEPV[k] = { pdg: (R.pdg * 100).toFixed(1) + ' %', until: altTxt(R.until) }; S.dep = s0; S.climb = c0; }
const MDH = fmt(Math.round(ftOf(APP.mda - R14.e) / 10) * 10), MSA_TXT = MSA.secs.map(s => `${String(Math.round(s.a / DEG)).padStart(3, '0')}–${String(Math.round(s.b / DEG)).padStart(3, '0')}°: <b>${altTxt(s.A)}</b>`).join(', ');
const LESSONS = [
  { g: 'Holding' },
  { t: 'The holding pattern', s: 'A racetrack over a fix, right turns as standard',
    set: { sc: 'hold', arr: 222, t: 0, view: 'all' },
    b: `<p>When ATC cannot take you yet, you wait in a holding pattern. Our E195-E2 holds over the RDY VOR/DME at 7,000 ft, inbound track 222°.</p>
<ul><li>The <b>holding fix</b> is at the end of the inbound leg. The pattern is a racetrack: turn, outbound leg, turn, inbound leg.</li><li><b>Right turns</b> are standard. Left turns are flown only when the chart or ATC says so.</li><li>The <b>inbound leg</b> lasts <b>1 minute</b> up to 14,000 ft and <b>1.5 minutes</b> above 14,000 ft.</li><li>The outbound timing starts <b>abeam the fix</b> or when the outbound turn is completed, whichever comes later.</li></ul>`,
    acts: [['t:0', 'Fly the hold'], ['view:above', 'View from above'], ['lvl:high', 'FL150: 1.5 min legs'], ['lvl:low', '7,000 ft: 1 min legs']],
    x: 'Standard holding pattern: right turns, inbound leg 1 min up to and including 14,000 ft, 1.5 min above. Outbound timing starts abeam the fix or on completion of the outbound turn, whichever is later.',
    q: { q: 'Up to which altitude is the inbound leg of a holding pattern 1 minute long?', a: ['14,000 ft', '10,000 ft', 'FL200', '6,000 ft'], c: 0, why: 'Up to and including 14,000 ft the inbound leg takes 1 minute, above 14,000 ft 1.5 minutes.' } },
  { t: 'Speeds and turns in the hold', s: 'Maximum speeds, 25° bank',
    set: { sc: 'hold', arr: 222, t: 0, view: 'above', tab: 'hold' },
    b: `<p>The holding area protects the aircraft only up to a maximum speed. Turns are flown at 25° bank or at 3°/s, whichever needs less bank.</p>
<ul><li>Up to 14,000 ft: <b>230 kt</b>. Up to FL200: <b>240 kt</b>. Up to FL340: <b>265 kt</b>. Above FL340: <b>M0.83</b> (ICAO).</li><li>At 220 kt and 7,000 ft our true airspeed is about 245 kt. 25° bank then gives only about 2.1°/s: half a circle takes almost 1.5 minutes.</li><li>At FL150 the true airspeed is higher: the turns get wider and the legs longer.</li></ul>`,
    acts: [['lvl:low', '7,000 ft'], ['lvl:high', 'FL150'], ['view:above', 'View from above'], ['tab:hold', 'Show the numbers']],
    x: 'ICAO holding speeds: 230 kt up to 14,000 ft, 240 kt above 14,000 ft up to FL200, 265 kt up to FL340, M0.83 above. Bank 25° or rate 3°/s, whichever requires the lesser bank.',
    q: { q: 'What is the maximum holding speed at FL150 (ICAO)?', a: ['240 kt', '230 kt', '265 kt', 'M0.83'], c: 0, why: 'Above 14,000 ft and up to FL200 the limit is 240 kt.' } },
  { t: 'Direct entry', s: 'Sector 3, the big 180° sector',
    set: { sc: 'hold', arr: 280, t: 0, view: 'above', tab: 'hold' },
    b: `<p>How you join the hold depends on your heading when you reach the fix. Three sectors around the fix give three entries; ±5° at the boundaries is allowed.</p>
<ul><li>Coming from the STAR we reach RDY on 280°. That is in <b>sector 3</b>, the 180° sector.</li><li><b>Direct entry</b>: over the fix, turn right and fly the pattern straight away.</li><li>Try other headings: the sector that lights up gives the entry.</li></ul>`,
    acts: [['arr:280', 'Arriving on 280°'], ['arr:222', 'On the inbound track'], ['arr:190', 'Arriving on 190°'], ['tab:hold', 'Choose any heading']],
    x: 'Sector 3 (180°): direct entry. On reaching the fix, turn in the direction of the hold and follow the pattern.',
    q: { q: 'You reach the fix on a heading close to the inbound track. Which entry do you fly?', a: ['Direct', 'Parallel', 'Offset (teardrop)', 'A procedure turn'], c: 0, why: 'A heading close to the inbound track is in sector 3: direct entry.' } },
  { t: 'Parallel entry', s: 'Sector 1, 110°',
    set: { sc: 'hold', arr: 100, t: 0, view: 'above' },
    b: `<p>Now we come in on 100°, from the west of the fix. That is <b>sector 1</b>, 110° wide.</p>
<ul><li>Over the fix turn <b>left</b> onto the outbound heading: you fly <b>parallel to the inbound track on the non-holding side</b>.</li><li>After 1 minute (1.5 above 14,000 ft) turn left, more than 180°, into the holding side to intercept the inbound track or return to the fix.</li><li>On the second arrival over the fix turn right into the pattern.</li></ul>`,
    acts: [['arr:100', 'Arriving on 100°'], ['arr:60', 'Arriving on 060°'], ['view:above', 'View from above'], ['view:own', 'Behind the E195']],
    x: 'Parallel entry (sector 1): at the fix turn onto the outbound heading on the non-holding side for 1 min, then turn into the holding side to intercept the inbound track or return to the fix.',
    q: { q: 'Right-hand hold, inbound track 270°. You reach the fix on heading 150°. Which entry?', a: ['Parallel', 'Offset (teardrop)', 'Direct', 'None: ask ATC'], c: 0, why: 'The outbound track is 090°. Headings from 090° to 200° (110° to the right of it) are in sector 1: parallel entry.' } },
  { t: 'Offset entry', s: 'Sector 2, 70°: the teardrop',
    set: { sc: 'hold', arr: 10, t: 0, view: 'above' },
    b: `<p>Now we come in on 010°, from the south. That is <b>sector 2</b>, 70° wide.</p>
<ul><li>Over the fix turn onto a track <b>30° from the outbound direction, into the holding side</b>.</li><li>Fly it for 1 minute (1.5 above 14,000 ft), then turn right to intercept the inbound track.</li><li>It is also called the teardrop entry. With left turns everything is mirrored.</li></ul>`,
    acts: [['arr:10', 'Arriving on 010°'], ['arr:340', 'Arriving on 340°'], ['turn:L', 'Left turns'], ['turn:R', 'Right turns']],
    x: 'Offset entry (sector 2): at the fix turn onto a track 30° from the inbound reciprocal on the holding side, fly 1 min (1.5 min above 14,000 ft), then turn in the direction of the hold to intercept the inbound track.',
    q: { q: 'Right-hand hold, inbound track 270°. You reach the fix on heading 060°. Which entry?', a: ['Offset (teardrop)', 'Parallel', 'Direct', 'A base turn'], c: 0, why: 'The outbound track is 090°. Headings from 020° to 090° (70° to the left of it) are in sector 2: offset entry.' } },
  { t: 'Wind in the hold', s: 'Three times the drift, shorter or longer outbound',
    set: { sc: 'hold', arr: 222, wkt: 40, wdir: 300, corr: 1, t: 0, view: 'above', tab: 'hold' },
    b: `<p>40 kt of wind from 300° push the hold sideways and lengthen or shorten the legs. The pilot corrects on the outbound leg:</p>
<ul><li><b>Heading</b>: correct for <b>three times the drift</b>, because the wind also drifts you in both turns.</li><li><b>Time</b>: shorter with a tailwind outbound, longer with a headwind outbound, so that the inbound leg still lasts 1 minute.</li><li>Switch the correction off: the pattern drifts away and the inbound leg is too short or too long.</li></ul>`,
    acts: [['corr:1', 'With wind correction'], ['corr:0', 'Without correction'], ['wind:300/40', 'Wind 300° / 40 kt'], ['wind:042/40', 'Tailwind inbound']],
    x: 'Wind in the hold: on the outbound leg apply three times the drift correction; adjust the outbound time so that the inbound leg keeps 1 min (1.5 min above 14,000 ft).',
    q: { q: 'Strong headwind on the inbound leg. How do you adjust the outbound time?', a: ['Shorter: outbound you have a tailwind', 'Longer', 'Keep exactly 1 minute', 'Fly the inbound leg faster instead'], c: 0, why: 'With a tailwind outbound you cover more ground per second; the outbound time must be shortened so that the inbound leg still takes 1 minute.' } },
  { t: 'The protected holding area', s: '984 ft above the highest terrain',
    set: { sc: 'hold', arr: 222, t: 0, view: 'side' },
    b: `<p>The holding area covers the pattern, all entries and the wind. Over it the obstacle clearance is <b>984 ft (300 m)</b>. Around it, a <b>buffer area of 5 NM</b> has a clearance that gets smaller towards the edge.</p>
<ul><li>The lowest holding altitude is the highest terrain plus 984 ft, rounded up: here <b>${altTxt(holdRun().area.mha)}</b>. We hold at 7,000 ft.</li><li>In the model the area is drawn simplified, as a rounded shape around the pattern. The real templates get larger with speed and altitude.</li></ul>`,
    acts: [['view:side', 'View from the side'], ['lvl:high', 'FL150: larger area'], ['lvl:low', '7,000 ft'], ['areas', 'Areas on or off']],
    x: 'Holding area: minimum obstacle clearance 300 m (984 ft), with a buffer area of 5 NM beyond it.',
    q: { q: 'What is the minimum obstacle clearance over the holding area?', a: ['984 ft (300 m)', '492 ft (150 m)', '1,000 ft above everything within 25 NM', '246 ft (75 m)'], c: 0, why: 'The holding area gives 300 m (984 ft). 492 ft is the intermediate approach, 246 ft the non-precision final approach.' } },
  { g: 'Departures and arrivals' },
  { t: 'The departure climb gradient', s: '3.3 % = 2.5 % surface + 0.8 %',
    set: { sc: 'dep', dep: 'sid', climb: 'min', t: 0, view: 'side', tab: 'dep' },
    b: `<p>A departure keeps the aircraft clear of obstacles with all engines working, as long as it climbs at least at the <b>procedure design gradient (PDG)</b>.</p>
<ul><li>The design starts at the <b>departure end of the runway (DER)</b>. The aircraft is assumed to cross it at <b>16 ft (5 m)</b>.</li><li>From there an <b>obstacle identification surface</b> rises at <b>2.5 %</b>. It starts 150 m on each side and splays out at 15°.</li><li>The aircraft stays <b>0.8 %</b> of the distance above it: <b>3.3 %</b> is the standard gradient.</li><li>An engine failure is not part of the PANS-OPS design: that is covered by the take-off performance of the operator.</li></ul>`,
    acts: [['t:0', 'Watch the take-off'], ['climb:min', 'Climb at the minimum'], ['climb:norm', 'Normal climb, about 7 %'], ['tab:dep', 'Open the profile']],
    x: 'PDG 3.3 % = obstacle identification surface 2.5 % + 0.8 % margin, starting 5 m (16 ft) above the DER. PANS-OPS departures assume all engines operating.',
    q: { q: 'What is the standard procedure design gradient of a departure?', a: ['3.3 %', '2.5 %', '0.8 %', '5 %'], c: 0, why: '2.5 % for the obstacle identification surface plus 0.8 % margin gives 3.3 %.' } },
  { t: 'Obstacles through the surface', s: 'A higher gradient, up to an altitude',
    set: { sc: 'dep', dep: 'straight', climb: 'min', t: 0, view: 'side', tab: 'dep' },
    b: `<p>If terrain or an obstacle reaches through the 2.5 % surface, the procedure publishes a <b>higher gradient, up to the altitude</b> from which 3.3 % is enough again.</p>
<ul><li>Straight out from runway 28 the <b>Lägern ridge</b>, about 5 NM ahead, stands through the surface. With a small hill close to the runway the model needs <b>${DEPV.straight.pdg} up to ${DEPV.straight.until}</b>.</li><li>Obstacles close to the runway that would need the higher gradient only up to <b>200 ft</b> above the DER do not count for it; they are shown on the chart.</li><li>The <b>SID turns left</b> early, away from the ridge: it needs <b>${DEPV.sid.pdg} only up to ${DEPV.sid.until}</b>.</li></ul>`,
    acts: [['dep:straight', 'Straight out'], ['dep:sid', 'SID with a left turn'], ['view:side', 'View from the side'], ['tab:dep', 'Compare the profiles']],
    x: 'If obstacles penetrate the obstacle identification surface, a PDG above 3.3 % is published together with the altitude or height up to which it applies. Close-in obstacles that would need it only up to 60 m (200 ft) above the DER are published, not used.',
    q: { q: `A SID shows "${DEPV.sid.pdg} up to ${DEPV.sid.until}". What does it mean?`, a: [`Climb at least ${DEPV.sid.pdg} until passing ${DEPV.sid.until}, then at least 3.3 %`, `Climb at ${DEPV.sid.pdg} until the end of the SID`, 'The gradient applies only with one engine inoperative', `Do not climb above ${DEPV.sid.until}`], c: 0, why: 'The published gradient applies up to the given altitude; above it the standard 3.3 % is enough.' } },
  { t: 'Turning departures', s: 'Not below 394 ft above the runway end',
    set: { sc: 'dep', dep: 'sid', climb: 'min', t: 0, view: 'above' },
    b: `<p>A departure may turn only when the aircraft is high enough above the runway.</p>
<ul><li>No turn before <b>394 ft (120 m) above the DER</b>. The runway end is at 1,391 ft, so 1,785 ft is the lowest turn altitude. Here the SID turns left at <b>1,800 ft</b>.</li><li>In the turn the obstacle clearance is at least <b>295 ft (90 m)</b>.</li><li>With a normal climb the E195 reaches 1,800 ft much earlier and turns closer to the runway.</li><li>The SID ends at TOLVA, at or above 4,000 ft: from there the aircraft is on its en-route clearance.</li></ul>`,
    acts: [['climb:min', 'Minimum climb'], ['climb:norm', 'Normal climb'], ['view:above', 'View from above'], ['t:0', 'Watch again']],
    x: 'Turning departures: no turn before 120 m (394 ft) above the DER elevation. Minimum obstacle clearance in the turn: 90 m (295 ft).',
    q: { q: 'The DER elevation is 1,391 ft. What is the lowest altitude at which a departure may turn?', a: ['1,785 ft', '1,407 ft', '1,891 ft', '2,391 ft'], c: 0, why: '1,391 ft + 394 ft (120 m) = 1,785 ft.' } },
  { t: 'STAR: from the airway to the approach', s: 'At, at or above, at or below',
    set: { sc: 'star', t: 0, view: 'all', tab: 'dep' },
    b: `<p>A <b>standard instrument arrival (STAR)</b> leads from the en-route structure to the initial approach fix. STAR LUNOR 1R ends at RDY.</p>
<ul><li>Altitude restrictions on the chart: a line <b>below</b> means at or above, a line <b>above</b> means at or below, lines above and below mean <b>at</b>. KOPIT: at or below FL100.</li><li>Speed restrictions belong to the STAR too: 250 kt at KOPIT, 220 kt at RDY.</li><li>Arrival routes have an obstacle clearance of <b>984 ft (300 m)</b> in the primary area.</li></ul>`,
    acts: [['t:0', 'Fly the STAR'], ['view:side', 'View from the side'], ['tab:dep', 'Open the profile'], ['view:above', 'View from above']],
    x: 'Chart notation: altitude with a line below = at or above, line above = at or below, lines above and below = at (mandatory). Arrival segment MOC 300 m (984 ft).',
    q: { q: 'On a STAR chart "FL100" has a line above it only. What does it mean?', a: ['At or below FL100', 'At or above FL100', 'Exactly FL100', 'Recommended level'], c: 0, why: 'A line above caps the level: at or below. A line below is a floor: at or above.' } },
  { t: 'Minimum sector altitude', s: '1,000 ft above everything within 25 NM',
    set: { sc: 'star', msa: 1, t: 0, view: 'above' },
    b: `<p>The <b>minimum sector altitude (MSA)</b> gives at least <b>1,000 ft (300 m)</b> above all obstacles within <b>25 NM</b> of the navaid or airport, with a <b>5 NM buffer</b>. It can be split into sectors.</p>
<ul><li>It is an emergency safe altitude. It gives no navigation guidance and no radio coverage.</li><li>From the terrain model around Zurich: ${MSA_TXT}. In the south the Alps begin.</li></ul>`,
    acts: [['msa:1', 'Show the MSA'], ['msa:0', 'Hide the MSA'], ['view:above', 'View from above'], ['view:all', 'Overview']],
    x: 'MSA: 300 m (1,000 ft) obstacle clearance within 25 NM of the reference point, with a 5 NM buffer into the neighbouring sectors.',
    q: { q: 'Within which radius does the minimum sector altitude give obstacle clearance?', a: ['25 NM', '10 NM', '30 NM', '50 NM'], c: 0, why: 'The MSA covers 25 NM; the 5 NM buffer around the sectors does not change the radius.' } },
  { g: 'Instrument approach' },
  { t: 'The segments of an approach', s: 'IAF, IF, FAF, MAPt',
    set: { sc: 'app', app: 'ils', vis: 'land', t: 0, view: 'all', tab: 'app' },
    b: `<p>An instrument approach has up to five segments, each with its own obstacle clearance (MOC). We leave the hold at RDY and fly the ILS to runway 14.</p>
<ul><li><b>Arrival</b> to the IAF, then the <b>initial approach</b> from the IAF (RDY) to the IF (ROSEL): <b>984 ft</b>.</li><li><b>Intermediate approach</b> from the IF to the FAF or FAP: <b>492 ft</b>. Here you slow down, line up and configure.</li><li><b>Final approach</b> to the runway or the missed approach point.</li><li><b>Missed approach</b> if you cannot land.</li></ul>`,
    acts: [['t:0', 'From RDY'], ['t:170', 'At ROSEL (IF)'], ['t:290', 'At the FAP'], ['view:side', 'View from the side']],
    x: 'Segment MOC: initial 300 m (984 ft), intermediate 150 m (492 ft), non-precision final with FAF 75 m (246 ft), without FAF 90 m (295 ft).',
    q: { q: 'What is the minimum obstacle clearance in the intermediate approach segment?', a: ['492 ft (150 m)', '984 ft (300 m)', '246 ft (75 m)', '295 ft (90 m)'], c: 0, why: 'The intermediate segment has 150 m (492 ft), half of the initial segment.' } },
  { t: 'Primary and secondary areas', s: 'Full clearance in the middle only',
    set: { sc: 'app', app: 'ils', vis: 'land', t: 60, play: 0, view: 'own' },
    b: `<p>Each segment has a <b>primary area</b> in the middle and a <b>secondary area</b> on each side.</p>
<ul><li>In the primary area the full MOC applies. In the secondary area it gets smaller and is <b>zero at the outer edge</b>.</li><li>The model draws it as a trough: flat at the lowest altitude minus the MOC, rising to the lowest altitude at the outer edge. Terrain must stay below it.</li><li>The highest terrain that touches the trough sets the lowest altitude of the segment, rounded up: here ${altTxt(APP.ini.A)} for the initial and ${altTxt(APP.int.A)} for the intermediate approach.</li></ul>`,
    acts: [['view:own', 'Look along the trough'], ['view:above', 'View from above'], ['areas', 'Areas on or off'], ['t:60', 'Back to the start']],
    x: 'In the secondary area the MOC reduces linearly from the full value at the inner edge to zero at the outer edge.',
    q: { q: 'An obstacle stands at the outer edge of a secondary area. How much clearance must the procedure give above it?', a: ['None: there the MOC is zero', 'The full MOC', 'Half the MOC', '1,000 ft'], c: 0, why: 'The MOC falls linearly across the secondary area to zero at its outer edge.' } },
  { t: 'Precision approach: the ILS', s: 'Glide path, DA and DH',
    set: { sc: 'app', app: 'ils', vis: 'land', t: 285, view: 'side', tab: 'app' },
    b: `<p>On the ILS the aircraft follows the <b>glide path</b> from the <b>final approach point (FAP)</b>, here 4,000 ft and 8.0 NM before the threshold.</p>
<ul><li>A precision approach has no fixed MOC in the final segment. Obstacles are checked against sloping surfaces below the glide path; from them comes the obstacle clearance height (OCH).</li><li>The pilot decides at the <b>decision altitude (DA)</b>: runway in sight, continue, otherwise go around.</li><li>DA is above mean sea level, DH above the threshold. For CAT I the DH is <b>not below 200 ft</b>: here DA ${ftTxt(APP.da)}.</li></ul>`,
    acts: [['vis:land', 'Runway in sight'], ['vis:ga', 'No visual reference'], ['t:455', 'Jump to the minimum'], ['view:own', 'Behind the E195']],
    x: 'Precision approach: the final segment starts at the FAP, where the glide path is intercepted. CAT I: DH not below 200 ft. DA refers to mean sea level, DH to the threshold elevation.',
    q: { q: `Threshold elevation ${ftTxt(R14.e)}, DH 200 ft. Where do you go around if you see nothing?`, a: [`At a DA of about ${ftTxt(APP.da)}`, 'At 200 ft on the altimeter', 'Over the threshold', 'At 1,000 ft above the runway'], c: 0, why: 'The altimeter shows altitude: DA = threshold elevation + DH.' } },
  { t: 'Non-precision approach with CDFA', s: 'MDA, step-down fix, continuous descent',
    set: { sc: 'app', app: 'loc', vis: 'land', t: 285, view: 'side', tab: 'app' },
    b: `<p>A <b>non-precision approach</b> (LOC, VOR, NDB, or RNP with LNAV minima) has no glide path signal. The final segment has a fixed MOC of <b>246 ft (75 m)</b> with a FAF, 295 ft without.</p>
<ul><li>The highest obstacle plus 246 ft gives the OCA. The <b>minimum descent altitude (MDA)</b> is not below it.</li><li>A <b>step-down fix (SDF)</b> lets you go lower after it: the terrain before it no longer counts. Here the MDA is <b>${ftTxt(APP.mda)}</b> instead of ${ftTxt(APP.sdf.A)}.</li><li>Fly it as a <b>continuous descent final approach (CDFA)</b> on a 3° profile, like an ILS, without levelling off. At the MDA you decide as at a DA.</li><li>MDH here ${MDH} ft, against DH 200 ft on the ILS.</li></ul>`,
    acts: [['app:loc', 'LOC approach'], ['app:ils', 'ILS approach'], ['vis:ga', 'No visual reference'], ['t:400', 'Jump to the minimum']],
    x: 'Non-precision final approach MOC: 75 m (246 ft) with a FAF, 90 m (295 ft) without. CDFA: continuous descent without levelling off; the MDA is used like a DA.',
    q: { q: 'What is the MOC in the final segment of a non-precision approach with a FAF?', a: ['246 ft (75 m)', '492 ft (150 m)', '295 ft (90 m)', '200 ft'], c: 0, why: '75 m (246 ft) with a FAF; without a FAF it is 90 m (295 ft).' } },
  { t: 'Missed approach', s: '2.5 % and three phases',
    set: { sc: 'app', app: 'ils', vis: 'ga', t: 455, view: 'side' },
    b: `<p>If the runway is not in sight at the minimum, go around and fly the <b>missed approach</b>: here straight ahead to 3,000 ft, then left direct RDY, climb to 7,000 ft and hold.</p>
<ul><li>It is designed for a climb gradient of <b>2.5 %</b>. If more is needed, the chart says so.</li><li><b>Initial phase</b>: from the MAPt to the start of climb, no turns. <b>Intermediate phase</b>: climb straight ahead, <b>98 ft (30 m)</b> MOC. <b>Final phase</b>: turns and on to the hold, <b>164 ft (50 m)</b> MOC.</li><li>If you start the missed approach early on a non-precision approach, first fly to the MAPt, then follow the procedure.</li></ul>`,
    acts: [['vis:ga', 'Go around'], ['t:465', 'Watch the go-around'], ['t:545', 'Watch the turn'], ['view:above', 'View from above']],
    x: 'Missed approach: nominal climb gradient 2.5 %; MOC 30 m (98 ft) in the intermediate phase, 50 m (164 ft) in the final phase. Started early: fly to the MAPt first.',
    q: { q: 'For which climb gradient is a missed approach normally designed?', a: ['2.5 %', '3.3 %', '2 %', '5 %'], c: 0, why: 'The nominal missed approach gradient is 2.5 %. 3.3 % is the standard departure gradient.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'verfahren', open: setupLesson, act, isActive });
}
const DEF = { sc: 'hold', arr: 280, turn: 'R', wdir: 300, wkt: 0, corr: true, lvl: 'low', dep: 'sid', climb: 'min', app: 'ils', vis: 'land', msa: false, areas: true };
// stellt das Modell für Lektion k ein (die Anzeige macht Rahmen.lessons)
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of Object.keys(DEF)) S[n] = s[n] !== undefined ? (typeof DEF[n] === 'boolean' ? !!s[n] : s[n]) : DEF[n];
  S.speed = s.speed || SPEED0[S.sc];
  recompute(); setTime(s.t || 0); S.play = s.play !== 0; syncUi(); go(s.view || 'all');
  if (s.tab) Rahmen.show(s.tab, false);
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'areas') { S.areas = !S.areas; areaVis(); changed(); syncUi(); return; }
  if (k === 'msa') { S.msa = v === '1'; areaVis(); changed(); syncUi(); return; }
  const t = S.t, sc0 = S.sc;
  if (k === 'arr') { S.arr = +v; S.sc = 'hold'; }
  else if (k === 'turn') { S.turn = v; S.sc = 'hold'; }
  else if (k === 'lvl') { S.lvl = v; S.sc = 'hold'; }
  else if (k === 'corr') { S.corr = v === '1'; S.sc = 'hold'; }
  else if (k === 'wind') { const [d, s] = v.split('/'); S.wdir = +d; S.wkt = +s; S.sc = 'hold'; }
  else if (k === 'dep' || k === 'climb') { S[k] = v; S.sc = 'dep'; }
  else if (k === 'sc') { S.sc = v; }
  else if (k === 'app' || k === 'vis') { S[k] = v; S.sc = 'app'; }
  if (S.sc !== sc0) S.speed = SPEED0[S.sc];
  recompute(); setTime(S.sc === sc0 && S.sc === 'app' ? Math.min(t, RUN.T) : 0); S.play = true; syncUi(); go(S.view);
}
function isActive(c) {
  const [k, v] = c.split(':');
  if (k === 'arr') return S.sc === 'hold' && S.arr === +v;
  if (k === 'turn' || k === 'lvl') return S.sc === 'hold' && S[k] === v;
  if (k === 'corr') return S.sc === 'hold' && S.corr === (v === '1');
  if (k === 'wind') { const [d, s] = v.split('/'); return S.sc === 'hold' && S.wdir === +d && S.wkt === +s; }
  if (k === 'dep' || k === 'climb') return S.sc === 'dep' && S[k] === v;
  if (k === 'app' || k === 'vis') return S.sc === 'app' && S[k] === v;
  if (k === 'msa') return S.msa === (v === '1');
  if (k === 'areas') return S.areas;
  if (k === 'view') return S.view === v;
  return false;
}
