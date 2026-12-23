// Fragen: [Thema, Frage, [richtig, falsch …], Begründung, Kartenzeichen dazu]. «find» sind Aufgaben zum Antippen auf der Karte.
const QBANK = [
  ['head', 'The chart is titled «ILS or LOC RWY 14». What does «or LOC» mean?', ['The approach can also be flown without glide path', 'Two runways are available', 'The localizer replaces the DME', 'The chart is for training only'], 'Without glide path you fly the localizer with the LOC minima.', 'title'],
  ['head', 'Final approach course 137° M, variation 3° E. What is the true track?', ['140°', '134°', '137°', '143°'], 'Variation east, magnetic least: true = 137 + 3 = 140°.', 'course'],
  ['head', 'The strip shows 4500\' (2840\'). What is the number in brackets?', ['Height above the threshold', 'Height above the highest obstacle', 'Height in metres', 'Altitude for the missed approach'], '4,500 − 1,660 = 2,840 ft. In brackets you find heights (QFE), outside altitudes (QNH).', 'gpint'],
  ['head', 'What obstacle clearance does an MSA give in non-mountainous areas?', ['At least 984 ft within 25 NM', 'At least 492 ft within 25 NM', 'At least 1,969 ft within 10 NM', 'At least 984 ft within 10 NM'], '300 m (984 ft) within 25 NM of the facility the MSA is based on.', 'msa'],
  ['head', 'The bearings on the MSA circle are …', ['magnetic, towards the station', 'true, towards the station', 'magnetic radials from the station', 'true headings'], 'You read them like your track to the station: magnetic bearing TO.', 'msa'],
  ['head', 'You are south-east of the station and your magnetic bearing to it is 300°. Which MSA applies on this chart?', ['14,300 ft', '6,400 ft', '9,900 ft', '4,500 ft'], '300° lies between 250° and 005°: the sector with the high Alps.', 'msa'],
  ['head', 'Which elevation do the heights of the straight-in minima refer to on this chart?', ['Threshold RWY 14', 'Highest point of the MSA', 'Mean sea level', 'The DME antenna'], 'DA 1,950 − threshold 1,660 = 290 ft.', 'elev'],
  ['plan', 'You fly a DME arc in still air. Where is the station?', ['About 90° to the side', 'Straight ahead', 'Behind you', '45° ahead'], 'On a circle the centre is at the wing tip.', 'arc'],
  ['plan', 'At 12 NM from the station, 1 NM along the arc equals about how many radials?', ['5', '1', '12', '10'], '60 ÷ 12 = 5 (1 in 60 rule).', 'lead'],
  ['plan', 'What is a lead radial for?', ['It tells you when to begin the turn to final', 'It is the course of the holding pattern', 'It limits the MSA sector', 'It marks the missed approach point'], 'If you waited for the final course itself, you would overshoot it.', 'lead'],
  ['plan', 'The holding pattern has no arrow for the direction of turn other than the drawing. Standard turns are …', ['to the right', 'to the left', 'towards the station', 'towards the lower terrain'], 'Right turns are standard. Always check the drawing.', 'hold'],
  ['plan', 'Where does the intermediate segment begin and end?', ['From the IF to the FAF or FAP', 'From the IAF to the IF', 'From the FAF to the MAPt', 'From the MAPt to the hold'], 'It is there to slow down, configure and settle on the final course.', 'nebar'],
  ['plan', 'What minimum obstacle clearance is used in the initial segment?', ['984 ft', '492 ft', '246 ft', '98 ft'], 'Initial 984 ft, intermediate 492 ft, final of a LOC with FAF 246 ft.', 'arc'],
  ['plan', 'What does the thick arrow in the plan view mark?', ['The highest spot height shown', 'The wind direction', 'The entry to the hold', 'The missed approach'], 'It marks the highest point within the plan view, not within the MSA.', 'spot'],
  ['prof', 'A 3° glide path loses about how much height per NM?', ['318 ft', '100 ft', '500 ft', '600 ft'], 'tan 3° × 6,076 ft = 318 ft. In your head: 300 ft and a bit.', 'gp'],
  ['prof', 'Ground speed 140 kt, glide path 3°. Rate of descent?', ['About 740 ft/min', 'About 420 ft/min', 'About 1,400 ft/min', 'About 300 ft/min'], 'Ground speed × 5 = 700 ft/min, exactly 743.', 'gstab'],
  ['prof', 'LOC approach: FAF to MAPt 7.8 NM, ground speed 130 kt. Time?', ['3 min 36 s', '2 min 45 s', '4 min 40 s', '3 min 00 s'], '7.8 ÷ 130 × 60 = 3.6 min = 3 min 36 s.', 'gstab'],
  ['prof', 'Where is the missed approach point of an ILS?', ['At the DA on the glide path', 'At the FAF', 'At the threshold', 'At the outer marker'], 'The ILS has no MAPt fix: you decide at the DA. The LOC has a fix or a time.', 'mapt'],
  ['prof', 'What does a step-down fix allow?', ['Descending further after passing it', 'Turning to the runway earlier', 'Flying below the MDA', 'Skipping the FAF'], 'An obstacle before the fix no longer matters once you have passed it.', 'sdf'],
  ['prof', 'RDH 50 ft means the glide path …', ['crosses the threshold at 50 ft', 'ends 50 ft before the threshold', 'begins 50 ft above the FAF', 'is 50 ft wide'], 'Reference datum height, also called threshold crossing height.', 'rdh'],
  ['prof', 'What does CDFA mean?', ['A continuous descent on final without level-off', 'A descent in steps to the MDA', 'A circling approach', 'An approach with two pilots'], 'Continuous descent final approach: one stable descent, like an ILS.', 'dmetab'],
  ['min', 'VAT is 131 kt. Which approach category?', ['C', 'B', 'D', 'A'], 'C covers 121 to 140 kt.', 'cat'],
  ['min', 'What is VAT based on?', ['1.3 × VS0 or 1.23 × VS1g at maximum landing mass', '1.1 × VMCA', 'The actual ground speed', 'The final approach time'], 'The category comes from the certified maximum landing mass and does not change with the actual mass on the day.', 'cat'],
  ['min', 'What is the difference between DA and MDA?', ['DA: decide and may sink slightly below. MDA: not below without visual reference', 'DA is for circling, MDA for ILS', 'DA is a height, MDA a flight level', 'There is none'], 'The DA of a precision approach allows for the height loss in the go-around. The MDA does not.', 'da'],
  ['min', 'The approach lights fail. What happens to the minima?', ['The required RVR increases', 'The DA becomes lower', 'Nothing', 'The approach is always closed'], 'Column «ALS out»: you must be closer to see the runway.', 'rvr'],
  ['min', 'Why is the circling MDA for category D higher than for category A?', ['Its area is larger and contains higher obstacles', 'It is heavier', 'It has weaker brakes', 'Its altimeter is less accurate'], 'Faster aircraft turn wider. The area and the obstacle clearance grow.', 'circ'],
  ['min', 'Circling heights (H) in brackets refer to …', ['the aerodrome elevation', 'the threshold elevation', 'the highest obstacle', 'the FAF'], 'You may land on another runway, so the aerodrome elevation counts.', 'circ'],
  ['min', 'What obstacle clearance is used in the final segment of a LOC approach with FAF?', ['246 ft', '984 ft', '492 ft', '100 ft'], '75 m = 246 ft. Add the obstacle height to get the OCA.', 'mda'],
  ['miss', 'The chart asks for a climb gradient of 4.0 %. How many ft per NM is that?', ['243 ft', '152 ft', '400 ft', '318 ft'], '4 % × 6,076 ft = 243 ft per NM.', 'notes'],
  ['miss', 'Ground speed 160 kt, gradient 4.0 %. Required rate of climb?', ['About 650 ft/min', 'About 400 ft/min', 'About 1,600 ft/min', 'About 250 ft/min'], '243 ft per NM × 160 ÷ 60 = 648 ft/min.', 'notes'],
  ['miss', 'No gradient is printed on a chart. Which one is assumed for the missed approach?', ['2.5 %', '3.3 %', '5.0 %', '0.8 %'], '2.5 % is the standard for the missed approach, 3.3 % for departures.', 'notes'],
  ['miss', 'LOC approach: you decide to go around before the MAPt. What do you do about the turn?', ['Climb, but turn only after the MAPt', 'Turn at once', 'Descend to the MDA first', 'Turn towards the station'], 'The turn is protected only from the MAPt onwards.', 'matext'],
  ['miss', 'Aerodrome 1,674 ft, very cold day. You fly the published altitudes on QNH. Your true altitude is …', ['lower than indicated', 'higher than indicated', 'as indicated', 'unknown'], 'Cold air is denser, pressure levels lie closer together: about 4 % of the height per 10 °C below ISA.', 'dmetab'],
];
// Zum Antippen: [Zeichen, Frage]
const FIND = [
  ['freq', 'the localizer frequency'], ['course', 'the final approach course for your course selector'], ['msa', 'the minimum sector altitudes'], ['notes', 'the climb gradient you need in the missed approach'], ['matext', 'the missed approach instructions in words'],
  ['elev', 'the aerodrome elevation'], ['sorux', 'the IAF at the beginning of the arc'], ['nebar', 'the intermediate fix'], ['hold', 'the holding pattern'], ['lead', 'the lead radial'], ['spot', 'the highest spot height in the plan view'], ['north', 'the variation'],
  ['faf', 'the final approach fix in the profile'], ['sdf', 'the step-down fix'], ['mapt', 'the missed approach point in the profile'], ['rdh', 'the height over the threshold'], ['dmetab', 'your altitude at 6 DME'], ['gstab', 'the rate of descent for 140 kt'], ['lights', 'the type of approach lights'], ['cat', 'the aircraft categories'], ['da', 'the ILS decision altitude for category C'],
  ['rvr', 'the RVR with approach lights out (ILS)'], ['mda', 'the minima when the glide path is out'], ['circ', 'the minima for landing on another runway'],
];
function makeQuestion(R, type, last) {
  const t = type || (R() < 0.4 ? 'find' : null);
  if (t === 'find') { const p = FIND.filter(f => f[0] !== last), f = p[Math.floor(R() * p.length)]; return { type: 'find', find: f[0], q: `Tap on the chart: <b>${f[1]}</b>.`, id: f[0], item: f[0] }; }
  const pool = QBANK.filter(q => (!t || q[0] === t) && q[1] !== last), q = pool[Math.floor(R() * pool.length)], a = q[2].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return { type: q[0], q: q[1], id: q[1], a, c: a.indexOf(q[2][0]), why: q[3], item: q[4] };
}
