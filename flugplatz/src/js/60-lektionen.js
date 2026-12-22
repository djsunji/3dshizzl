// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Pistenart, Code, Flächen, Schutzflächen, Hindernis, Fahrt und
// Ansicht ein (Grundstellung DEF). Inhalt nach ICAO Annex 14 Band I (Kapitel 1, 3, 4, 6) und EASA CS-ADR-DSN, für 010 Air Law.
// Laufende Zahlen stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const ALLS = ['app', 'tr', 'ihs', 'con', 'toc'];
const LESSONS = [
  { g: 'Reference code' },
  { t: 'The aerodrome reference code', s: 'A number and a letter, both from the aeroplane',
    set: { line: true, show: [], view: 'over', foc: 'line', fl: 'none' }, labels: ['Cessna', 'Dash', 'A321', '777', 'A380'],
    b: `<p>Five real aeroplanes stand on the runway of Waldau, an invented aerodrome. The yellow bars show their <b>wingspan</b>. The reference code tells which aeroplanes a runway or taxiway is designed for.</p>
<ul><li><b>Number 1 to 4</b>: the <b>aeroplane reference field length</b>. Limits 800, 1,200 and 1,800 m.</li><li><b>Letter A to F</b>: the <b>wingspan</b>. Limits 15, 24, 36, 52, 65 and 80 m.</li><li>Waldau is <b>4C</b>: made for the A321neo.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:top', 'From above'], ['view:side', 'Side']],
    x: 'Number: under 800 m = 1, 800 to under 1,200 m = 2, 1,200 to under 1,800 m = 3, 1,800 m and over = 4. The limit itself belongs to the next group («up to but not including»).',
    q: { q: 'Reference field length 1,800 m, wingspan 36 m. Which code?', a: ['4D', '3C', '4C', '3D'], c: 0, why: '1,800 m is already number 4, and 36 m is already letter D.' } },
  { t: 'Reference field length', s: 'A standard value, not your runway',
    set: { show: [], view: 'over', foc: 'rwy', fl: 'to' }, labels: ['RWY 09', 'RWY 27'],
    b: `<p>The A321neo takes off from runway 27. The reference field length is the minimum field length at <b>maximum certificated take-off mass, sea level, ISA, still air and zero slope</b>.</p>
<ul><li>It comes from the flight manual and lets you compare aeroplanes.</li><li>A <b>long runway does not give a high number</b>: a 2,600 m runway used only by small aeroplanes can be code 2.</li><li>The most demanding aeroplane that the runway serves is the <b>critical aeroplane</b>.</li></ul>`,
    acts: [['fl:to', 'Take off again'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'The code number comes from the aeroplane, not from the declared distances of the runway. This is a favourite trap.',
    q: { q: 'Which conditions apply to the aeroplane reference field length?', a: ['Maximum take-off mass, sea level, ISA, still air, zero slope', 'Actual mass, actual weather', 'Maximum landing mass, wet runway', 'Sea level, ISA + 15 °C, 10 kt headwind'], c: 0, why: 'All standard conditions, so the values can be compared.' } },
  { t: 'Letter, wheels and width', s: 'Why a 777-9 folds its wing tips',
    set: { line: true, show: [], view: 'top', foc: 'big', fl: 'none' }, labels: ['777', 'A380', 'A321'],
    b: `<p>The 777-9 has a wingspan of <b>71.8 m</b>: code <b>F</b>. On the ground it folds its tips to <b>64.8 m</b>: code <b>E</b>, so it fits stands and taxiways built for a 777-300ER.</p>
<ul><li>The wing hangs far outside the 45 m runway. The <b>wheels</b> decide the width.</li><li>Since 2018 the <b>runway width</b> follows the code number and the <b>outer main gear wheel span (OMGWS)</b>, not the letter.</li><li>Code 4: <b>45 m</b> for an OMGWS from 6 m to under 15 m. Code 1: 18 m or 23 m.</li></ul>`,
    acts: [['view:top', 'From above'], ['view:over', 'Overview'], ['view:side', 'Side']],
    x: 'Old question banks combine the letter with the larger of wingspan and OMGWS. In the current Annex 14 and CS-ADR-DSN the letter is wingspan only, and OMGWS is used separately for widths.',
    q: { q: 'A 777-9 with folded wing tips has a wingspan of 64.8 m. Which code letter?', a: ['E', 'F', 'D', 'C'], c: 0, why: 'E goes from 52 m up to but not including 65 m.' } },

  { g: 'Around the runway' },
  { t: 'The runway strip', s: 'A clear area around the runway',
    set: { area: ['strip'], show: [], view: 'over', foc: 'rwy', fl: 'park' }, labels: ['Strip', 'RWY'],
    b: `<p>The green rectangle is the <b>runway strip</b>. It protects aircraft that fly over it during take-off and landing, and it reduces the damage if one runs off the runway.</p>
<ul><li>Length: <b>60 m</b> beyond each runway end (or stopway). Only a non-instrument runway of code 1 needs 30 m.</li><li>Width now: <b><span data-v="strip"></span></b> on each side of the centre line.</li><li>On it only <b>frangible</b> equipment that air navigation needs, such as the PAPI or the glide path antenna.</li></ul>`,
    acts: [['type:P1', 'Precision'], ['type:NI', 'Non-instrument'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Instrument runway, code 3 or 4: 140 m each side. Code 1 or 2: 70 m. Non-instrument: 75 m (EASA, code 3 and 4), 40 m (code 2), 30 m (code 1). Annex 14 has 55 m for code 3 non-instrument.',
    q: { q: 'How wide is the whole strip of an instrument runway with code number 4?', a: ['280 m', '140 m', '150 m', '300 m'], c: 0, why: '140 m on each side of the centre line.' } },
  { t: 'Leaving the runway sideways', s: 'The graded portion of the strip',
    set: { area: ['strip', 'grade'], show: [], view: 'chase', foc: 'rwy', fl: 'veer' }, labels: ['Strip', 'Graded'],
    b: `<p>The A321neo drifts off the runway after landing. It comes to rest <b><span data-v="lat"></span></b> from the centre line, on the <b>graded portion</b> of the strip.</p>
<ul><li>Graded: <b>75 m</b> on each side for an instrument runway of code 3 or 4. For precision runways 105 m is recommended.</li><li>It is level and firm enough to carry the aeroplane without serious damage.</li><li>The rest of the strip must be free of obstacles, but it may be softer.</li></ul>`,
    acts: [['fl:veer', 'Again'], ['view:chase', 'Behind'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Two numbers for code 3 and 4 instrument: strip 140 m, graded portion 75 m, always from the centre line.',
    q: { q: 'Why is part of the runway strip graded?', a: ['To limit the damage when an aeroplane runs off the runway', 'To taxi on it', 'To make the runway look wider', 'To count it as ASDA'], c: 0, why: 'It is a safety area and counts for no declared distance.' } },
  { t: 'The runway end safety area', s: 'Overrun into the RESA',
    set: { area: ['strip', 'resa'], show: [], view: 'over', foc: 'west', fl: 'over', kt: 60 }, labels: ['RESA', 'Strip', 'RWY 09'],
    b: `<p>The aeroplane leaves the end of the runway at <b><span data-v="kt"></span></b> and stops <b><span data-v="over"></span></b> after the end: <b><span data-v="zone"></span></b>.</p>
<ul><li>The <b>RESA</b> (orange) starts at the <b>end of the strip</b>, 60 m after the runway end.</li><li>Length: at least <b>90 m</b>, recommended <b>240 m</b> for code 3 and 4.</li><li>Width: at least <b>twice the runway width</b>, better that of the graded strip.</li></ul>`,
    acts: [['kt:40', '40 kt'], ['kt:60', '60 kt'], ['kt:70', '70 kt'], ['view:chase', 'Behind'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Count from the runway end: 60 m strip + 240 m RESA = 300 m. The RESA is measured from the end of the strip, not from the runway end.',
    q: { q: 'A code 4 runway has the recommended RESA. How far after the runway end does it finish?', a: ['300 m', '240 m', '150 m', '90 m'], c: 0, why: '60 m strip plus 240 m RESA.' } },
  { t: 'When there is no space', s: '90 m RESA and the arresting system',
    set: { area: ['strip', 'resa'], show: [], view: 'over', foc: 'west', fl: 'over', kt: 60, resa: 90 }, labels: ['RESA', 'Strip', 'Arresting'],
    b: `<p>Now the RESA has only the minimum of <b>90 m</b>. At <b><span data-v="kt"></span></b> the aeroplane stops <b><span data-v="over"></span></b> after the runway end: <b><span data-v="zone"></span></b>.</p>
<ul><li>Press <b>Arresting bed</b>: the wheels sink into crushable blocks (<b>EMAS</b>) and the aeroplane stops sooner.</li><li>Such beds are typically designed for up to 70 kt at the runway end.</li><li>With an arresting system the RESA may be shorter. The other way is to shorten the declared distances.</li></ul>`,
    acts: [['emas:0', 'Grass only'], ['emas:1', 'Arresting bed'], ['resa:90', 'RESA 90 m'], ['resa:240', 'RESA 240 m'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'If the full RESA does not fit, the aerodrome can install an arresting system or reduce TORA, TODA, ASDA or LDA so that the strip and RESA fit inside the space.',
    q: { q: 'What allows a shorter RESA?', a: ['An engineered arresting system', 'A longer clearway', 'High-intensity edge lights', 'A wider runway'], c: 0, why: 'It gives the same protection on a shorter distance.' } },
  { t: 'Landing too short', s: 'The RESA in front of the threshold',
    set: { area: ['strip', 'resa'], show: [], view: 'chase', foc: 'east', fl: 'under' }, labels: ['RESA', 'Strip', 'RWY 27'],
    b: `<p>This approach is too low. The wheels touch the grass <b>190 m before the threshold</b>, inside the RESA of the approach side.</p>
<ul><li>A RESA lies at <b>both ends</b>: for overruns and for <b>undershoots</b>.</li><li>It is cleared and graded, but <b>not</b> a landing surface.</li><li>It is not part of the LDA. Neither is a stopway or a clearway.</li></ul>`,
    acts: [['fl:under', 'Again'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'RESA: an area symmetrical about the extended centre line, adjacent to the end of the strip, primarily intended to reduce the risk of damage to an aeroplane undershooting or overrunning the runway.',
    q: { q: 'For which events is the RESA made?', a: ['Undershoot and overrun', 'Engine failure after V1', 'Runway incursion', 'Crosswind landing'], c: 0, why: 'It protects both ends of the runway.' } },
  { t: 'Clearway and stopway', s: 'Two areas that count, but not as runway',
    set: { area: ['strip', 'resa'], show: ['toc'], view: 'over', foc: 'west', fl: 'none', cwy: 300, swy: 100 }, labels: ['Clearway', 'Stopway', 'Strip'],
    b: `<p>Behind the end of runway 27 Waldau now has a <b>stopway</b> of <b><span data-v="swy"></span></b> (yellow) and a <b>clearway</b> of <b><span data-v="cwy"></span></b> (blue).</p>
<ul><li><b>Stopway</b>: as wide as the runway, carries an aeroplane in a rejected take-off. ASDA = <b><span data-v="asda"></span></b>.</li><li><b>Clearway</b>: at least 75 m to each side, free of obstacles, may even be water. TODA = <b><span data-v="toda"></span></b>.</li><li>The strip and the RESA move out behind the stopway, and the take-off climb surface starts at the end of the clearway.</li></ul>`,
    acts: [['swy:100', 'Stopway 100 m'], ['swy:0', 'No stopway'], ['cwy:300', 'Clearway 300 m'], ['cwy:0', 'No clearway'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Clearway: not longer than half the TORA, ground may not rise above a slope of 1.25 %. TODA = TORA + clearway, ASDA = TORA + stopway.',
    q: { q: 'TORA 2,600 m, stopway 100 m, clearway 300 m. What is the ASDA?', a: ['2,700 m', '2,900 m', '3,000 m', '2,600 m'], c: 0, why: 'Only the stopway can carry the aeroplane when it brakes: 2,600 + 100 m.' } },

  { g: 'Obstacle limitation surfaces' },
  { t: 'A bowl around the aerodrome', s: 'The five surfaces together',
    set: { view: 'over', foc: 'bowl', fl: 'app' }, labels: ['Approach', 'Inner horizontal', 'Conical', 'Take-off climb'],
    b: `<p>Invisible surfaces rise from the runway in all directions. What stays <b>below</b> them does not disturb the flights. Heights are drawn <b>five times too high</b>, because the real surfaces are very flat.</p>
<ul><li>Orange <b>approach</b>, yellow <b>transitional</b>, blue <b>inner horizontal</b>, violet <b>conical</b>, green <b>take-off climb</b>.</li><li>Surfaces are drawn for landing and take-off on <b>27</b>. The same set exists for 09.</li><li>Red ground: the Chapel Hill in the south pierces the blue surface.</li></ul>`,
    acts: [['ex:1', 'True heights'], ['ex:5', 'Heights ×5'], ['foc:long', 'All 15 km'], ['foc:bowl', 'Aerodrome'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Annex 14, Chapter 4: obstacle limitation surfaces (OLS) limit how far objects may project into the airspace. They are not the PANS-OPS surfaces used to calculate the OCA/H.',
    q: { q: 'What are the obstacle limitation surfaces for?', a: ['They define how high objects around an aerodrome may be', 'They give the pilot the minimum descent altitude', 'They separate IFR from VFR traffic', 'They show the noise zones'], c: 0, why: 'The minima come from the PANS-OPS procedure design, a different set of surfaces.' } },
  { t: 'Approach surface', s: '2 %, then 2.5 %, then level',
    set: { view: 'over', foc: 'app', hi: 'app', fl: 'app' }, labels: ['Approach', '60 m', '150 m'],
    b: `<p>The A321neo flies the 3° path far above the approach surface: now <b><span data-v="clr"></span></b>.</p>
<ul><li>Inner edge: <b>60 m before the threshold</b>, as wide as the strip (280 m).</li><li>It widens by <b>15 %</b> on each side.</li><li>First 3,000 m at <b>2 %</b>, next 3,600 m at <b>2.5 %</b>, then level at 150 m. Total <b>15,000 m</b>.</li></ul>`,
    acts: [['foc:app', 'First part'], ['foc:long', 'All 15 km'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: '2 % is 1:50. After 3,000 m the surface is 60 m high, after 6,600 m it is 150 m high. A 3° glide path climbs at 5.2 %.',
    q: { q: 'How high is the approach surface (precision, code 4) 1,500 m from its inner edge?', a: ['30 m', '15 m', '45 m', '75 m'], c: 0, why: '2 % of 1,500 m = 30 m.' } },
  { t: 'Transitional surface', s: 'How high may the hangars be?',
    set: { view: 'west', foc: 'apron', hi: 'tr', show: ['app', 'tr', 'ihs'], area: ['strip'], fl: 'park', ex: 1, ob: { k: 'building', x: -560, z: -280, h: 18 }, hud: 'obst' }, labels: ['Transitional', 'Building'],
    b: `<p>The yellow surface starts at the <b>edge of the strip</b>, 140 m from the centre line, and rises with <b>14.3 %</b> (1:7) up to 45 m.</p>
<ul><li>The new building stands <b><span data-v="obz"></span></b> from the centre line. Allowed there: <b><span data-v="lim"></span></b>. It has <b><span data-v="obh"></span></b>: <b><span data-v="verd"></span></b>.</li><li>It limits terminals, hangars and parked aircraft beside the runway.</li></ul>`,
    acts: [['obh:18', '18 m high'], ['obh:30', '30 m high'], ['obz:-280', '280 m away'], ['obz:-400', '400 m away'], ['view:west', 'Along the runway'], ['view:over', 'Overview']],
    x: 'Slope 14.3 % for all code 3 and 4 runways and for precision runways. For code 1 and 2 without precision approach: 20 % (1:5).',
    q: { q: 'A hangar will be 350 m from the centre line (precision, code 4). How high may it be?', a: ['30 m', '50 m', '45 m', '18 m'], c: 0, why: '350 − 140 = 210 m from the strip edge; 210 ÷ 7 = 30 m.' } },
  { t: 'Inner horizontal and conical', s: 'The area for circuits and circling',
    set: { view: 'over', foc: 'bowl', hi: 'ihs', fl: 'none' }, labels: ['Inner horizontal', 'Conical', 'Chapel Hill'],
    b: `<p>The blue surface lies <b>45 m</b> above the aerodrome. For code 4 it reaches <b>4,000 m</b>. From its edge the violet cone rises at <b>5 %</b> by another <b>100 m</b>.</p>
<ul><li>They protect aircraft that fly <b>visually</b> around the aerodrome before landing.</li><li>Outside the cone, 6 km from the runway, no surface is left at the sides.</li><li>The Chapel Hill is higher than 45 m: existing terrain, so it is charted, marked and considered in the procedures.</li></ul>`,
    acts: [['hi:ihs', 'Inner horizontal'], ['hi:con', 'Conical'], ['view:top', 'Map'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Code 4: 45 m + 100 m = 145 m at the outer edge of the cone, 2,000 m after its start (100 m ÷ 5 %). Code 3: cone 75 m high.',
    q: { q: 'How high above the aerodrome is the outer edge of the conical surface, code 4?', a: ['145 m', '100 m', '45 m', '150 m'], c: 0, why: '45 m inner horizontal + 100 m cone.' } },
  { t: 'Take-off climb surface', s: '2 % over 15 km',
    set: { view: 'over', foc: 'toc', hi: 'toc', fl: 'to', from: 45 }, labels: ['Take-off climb'],
    b: `<p>With both engines the A321neo climbs far above the green surface: now <b><span data-v="clr"></span></b>.</p>
<ul><li>It starts <b>60 m after the runway end</b>, or at the end of the clearway if that is farther.</li><li>Inner edge 180 m, widening by 12.5 % on each side to 1,200 m.</li><li>Slope <b>2 %</b> for code 3 and 4, length 15,000 m. Code 2: 4 %, code 1: 5 %.</li></ul>`,
    acts: [['fl:to', 'Take off again'], ['cwy:300', 'Clearway 300 m'], ['cwy:0', 'No clearway'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Final width 1,800 m instead of 1,200 m if the departure track turns more than 15° in IMC or at night. The surface does not replace the net take-off flight path of your performance calculation.',
    q: { q: 'What is the slope of the take-off climb surface for code 4?', a: ['2 %', '2.5 %', '3.3 %', '1.6 %'], c: 0, why: '2 % for code 3 and 4. 2.5 % is the slope of the PANS-OPS departure surface.' } },
  { t: 'The obstacle free zone', s: 'Go-around close to the ground',
    set: { view: 'over', foc: 'ofz', show: [], area: ['strip', 'ofz'], fl: 'balk', type: 'P2' }, labels: ['Inner approach', 'Balked landing', 'Inner transitional'],
    b: `<p>The aeroplane breaks off the landing just above the runway. Three inner surfaces protect it. The airspace above them is the <b>obstacle free zone (OFZ)</b>.</p>
<ul><li><b>Inner approach</b>: 120 m wide, 900 m long, 2 %.</li><li><b>Inner transitional</b>: 33.3 % at the sides.</li><li><b>Balked landing</b>: begins 1,800 m after the threshold (or at the runway end), 3.33 %.</li></ul>`,
    acts: [['fl:balk', 'Go around again'], ['fl:hold', 'Aircraft at the holding point'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Required for CAT II and III, recommended for CAT I. Nothing fixed may project into the OFZ except frangible navigation equipment, and nothing mobile during a landing. That is why the CAT II/III holding point is farther back.',
    q: { q: 'Which objects may project into the obstacle free zone?', a: ['Only frangible equipment needed for air navigation', 'Aircraft waiting for take-off', 'Lit cranes', 'Fire engines at any time'], c: 0, why: 'They must be light, break easily and stand there because of their function.' } },
  { t: 'Other runways, other surfaces', s: 'Type of approach and code number',
    set: { view: 'over', foc: 'bowl', type: 'NI', num: 2, fl: 'none' }, labels: ['Approach', 'Inner horizontal', 'Conical', 'Take-off climb'],
    b: `<p>The surfaces now belong to a <b><span data-v="type"></span></b> runway with code number <b><span data-v="num"></span></b>. (Waldau's long runway stays in the picture.)</p>
<table class="res"><tr><td>Approach surface</td><td><span data-v="dapp"></span></td></tr><tr><td>Inner horizontal, radius</td><td><span data-v="dihs"></span></td></tr><tr><td>Conical, height</td><td><span data-v="dcon"></span></td></tr><tr><td>Transitional</td><td><span data-v="dtr"></span></td></tr></table>
<ul><li>A small visual runway needs small, steep surfaces.</li><li>An instrument runway needs long, flat ones: the crew descends without seeing the obstacles.</li></ul>`,
    acts: [['num:1', 'Code 1'], ['num:2', 'Code 2'], ['num:3', 'Code 3'], ['num:4', 'Code 4'], ['type:NI', 'Non-instrument'], ['type:NP', 'Non-precision'], ['type:P1', 'CAT I'], ['type:P2', 'CAT II/III']],
    x: 'Memorise code 4 instrument first (2 %, 2.5 %, 15,000 m, 4,000 m, 100 m, 14.3 %). Then the trend: smaller code = steeper and shorter.',
    q: { q: 'How long is the approach surface of a non-instrument runway, code 4?', a: ['3,000 m', '15,000 m', '6,600 m', '1,600 m'], c: 0, why: '3,000 m at 2.5 %. Only instrument runways have 15,000 m.' } },

  { g: 'Obstacles' },
  { t: 'A crane in the approach', s: 'The lowest surface governs',
    set: { view: 'obst', foc: 'app', fl: 'app', ob: { k: 'crane', x: 3000, z: 150, h: 60 }, hud: 'obst' }, labels: ['Crane'],
    b: `<p>A crane <b><span data-v="obh"></span></b> high stands <b><span data-v="obx"></span></b> before the threshold. The lowest surface above it is the <b><span data-v="gov"></span></b> at <b><span data-v="lim"></span></b>. Result: <b><span data-v="verd"></span></b>.</p>
<ul><li>Where surfaces overlap, the <b>lower one</b> counts.</li><li>Move the crane outwards: near the runway the approach surface limits it, farther out the inner horizontal surface does.</li><li>In the tab <b>Obstacles</b> you can tap anywhere on the ground.</li></ul>`,
    acts: [['obx:2000', '700 m out'], ['obx:3000', '1.7 km out'], ['obx:4500', '3.2 km out'], ['obx:8000', '6.7 km out'], ['obh:30', '30 m high'], ['obh:60', '60 m high'], ['view:obst', 'Obstacle'], ['view:over', 'Overview']],
    x: 'Three steps: which surfaces lie above the point, which is the lowest there, is the top (ground elevation + height) above it? Heights of the surfaces refer to the threshold or aerodrome elevation, not to the ground at the object.',
    q: { q: 'An object 2,500 m from the inner edge, on the extended centre line: which surface limits it (precision, code 4)?', a: ['The inner horizontal surface, 45 m', 'The approach surface, 50 m', 'The conical surface, 100 m', 'None'], c: 0, why: 'The approach surface is at 50 m there, the inner horizontal surface at 45 m. The lower one governs.' } },
  { t: 'What may be built?', s: 'Forbidden, or after a study',
    set: { view: 'obst', foc: 'bowl', fl: 'none', ob: { k: 'mast', x: -1500, z: -4600, h: 90 }, hud: 'obst' }, labels: ['Radio mast', 'Lorry', 'Building'],
    b: `<p>Penetrating a surface does not always mean the same. Result here: <b><span data-v="verd"></span></b>.</p>
<ul><li><b>Approach</b>, <b>transitional</b> and <b>take-off climb</b> surface: no new object above them, unless an existing immovable object already <b>shields</b> it.</li><li><b>Inner horizontal</b> and <b>conical</b>: also possible after an <b>aeronautical study</b> shows no harm to safety and regularity.</li><li><b>OFZ</b>: no exceptions apart from frangible navigation equipment.</li></ul>`,
    acts: [['ob:mast,-1500,-4600,90', 'Mast under the cone'], ['ob:building,-560,-300,40', 'Building at the apron'], ['ob:lorry,1610,0,4', 'Lorry on the road'], ['ob:lorry,1500,0,4', 'Lorry in the RESA'], ['ob:turbine,-3000,-8000,150', 'Wind turbine outside'], ['view:over', 'Overview']],
    x: 'Outside all surfaces, objects of 150 m or more above ground are still treated as obstacles unless a study shows they are no hazard.',
    q: { q: 'A planned tower penetrates the inner horizontal surface. What can the authority accept?', a: ['An aeronautical study that shows no harm to safety', 'Nothing, never', 'A NOTAM for each flight', 'A lower speed in the circuit'], c: 0, why: 'For the inner horizontal and conical surfaces a study, or shielding, can allow it.' } },
  { t: 'Marking and lighting', s: 'Low, medium and high intensity',
    set: { view: 'obst', foc: 'bowl', fl: 'none', night: true, clouds: false, show: [], ob: { k: 'mast', x: 1200, z: -3200, h: 90 }, hud: 'obst' }, labels: ['Radio mast'],
    b: `<p>The mast is <b><span data-v="obh"></span></b> high. Usual lights: <b><span data-v="light"></span></b>.</p>
<ul><li>Below <b>45 m</b>: low intensity, <b>steady red</b>.</li><li>45 m to below <b>150 m</b>: medium intensity, white flashing, red flashing or steady red (types A, B, C).</li><li>150 m or more: high intensity, <b>white flashing</b>, if needed by day as well.</li><li>Marking by day: red and white (or orange and white) bands or squares.</li></ul>`,
    acts: [['obh:30', '30 m'], ['obh:90', '90 m'], ['obh:200', '200 m'], ['night:1', 'Night'], ['night:0', 'Day'], ['view:obst', 'Obstacle']],
    x: 'The heights are above the surrounding ground. The lights must mark the top, on tall objects also levels in between.',
    q: { q: 'Which lights fit an obstacle 30 m high?', a: ['Low intensity, steady red', 'High intensity, flashing white', 'Medium intensity, flashing green', 'Low intensity, flashing blue'], c: 0, why: 'Below 45 m low-intensity obstacle lights, types A and B, are steady red.' } },
  { t: 'What it means for you', s: 'Displaced threshold, minima, distances',
    set: { view: 'over', foc: 'east', fl: 'none', show: ['app'], hi: 'app', ob: { k: 'mast', x: 1800, z: 60, h: 24 }, hud: 'obst', ex: 1 }, labels: ['Radio mast', 'RWY 27', 'Approach'],
    b: `<p>This mast is <b><span data-v="pen"></span></b> too high for the approach surface. If it cannot be removed, the consequences reach the cockpit.</p>
<ul><li><b>Displaced threshold</b>: the surface moves with it. For every metre too high the threshold moves <b>50 m</b> (1 m ÷ 2 %), and the <b>LDA</b> gets shorter.</li><li><b>Higher minima</b>, a steeper PAPI or approach, or no circling in one sector.</li><li><b>Shorter TODA</b> or a steeper climb gradient for departures.</li><li>Look in the AIP (AD 2.10 obstacles), on the charts and in the NOTAM for cranes.</li></ul>`,
    acts: [['obh:24', '24 m high'], ['obh:12', '12 m high'], ['obh:8', '8 m high'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'A displaced threshold shortens the LDA only. The runway in front of it can still be used for the take-off run and for the roll-out from the other side.',
    q: { q: 'An object is 6 m above the 2 % approach surface and cannot be removed. By how much must the threshold move?', a: ['300 m', '60 m', '120 m', '6 m'], c: 0, why: '6 m ÷ 0.02 = 300 m.' } },
  { t: 'New surfaces from 2030', s: 'Annex 14, Amendment 18',
    set: { view: 'over', foc: 'new', show: [], neu: true, fl: 'app' }, labels: ['Horizontal', 'New approach', 'New transitional'],
    b: `<p>ICAO has replaced the old surfaces. The new ones apply from <b>21 November 2030</b>. The picture shows a simplified set for the design group of the A321neo.</p>
<ul><li><b>Obstacle free surfaces (OFS)</b>: approach (here 3.33 %, 4,500 m), transitional (20 %, up to 60 m) and the inner surfaces. Nothing may penetrate them.</li><li><b>Obstacle evaluation surfaces (OES)</b>: such as the horizontal surface, here at <b>90 m</b> with 10.75 km radius. An object above it triggers a study.</li><li>The <b>aeroplane design group</b> (speed at threshold and wingspan) replaces the code number for these surfaces.</li></ul>`,
    acts: [['neu:0', 'Today'], ['neu:1', 'From 2030'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'For the exam learn the present surfaces. Until 2030 they stay the rule at most aerodromes. Check which edition your question bank uses.',
    q: { q: 'What happens under the new rules if a building penetrates an obstacle evaluation surface?', a: ['An aeronautical study decides', 'It must be removed at once', 'Nothing', 'The runway closes'], c: 0, why: 'OES trigger an evaluation. OFS must stay free.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'flugplatz', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
// Abstand des Flugzeugs zur An- oder Abflugfläche darunter
function clrTxt() { const a = S.ac, L = olsAt(a.x, a.z, cfg()).find(q => q.id === (S.fl === 'to' ? 'toc' : 'app')); return a.h < 0.5 ? 'on the runway' : L ? m0(a.h - L.h) + ' above it' : 'over the strip'; }
const slopeTxt = d => d.app.sec.map(q => (q[1] * 100).toFixed(q[1] === 0.0333 ? 2 : 1).replace(/\.0$/, '') + ' %').filter(q => q !== '0 %').join(', then ');
const ZT = { strip: 'still on the strip', resa: 'inside the RESA', beyond: 'beyond the RESA' };
function lesVal(k) {
  const d = dims(S.type, S.num), D = declared(cfg()), o = S.ob, R = overResult(S.kt, S.emas, S.resa, cfg());
  switch (k) {
    case 'strip': return m0(d.strip.half); case 'lat': return m0(FL.last.z); case 'kt': return S.kt + ' kt'; case 'over': return m0(R.d); case 'zone': return ZT[R.zone];
    case 'swy': return S.swy ? m0(S.swy) : 'none'; case 'cwy': return S.cwy ? m0(S.cwy) : 'none'; case 'asda': return m0(D.ASDA); case 'toda': return m0(D.TODA); case 'clr': return clrTxt();
    case 'type': return RT[S.type].replace(/^[NP]/, c => c.toLowerCase()); case 'num': return S.num; case 'dapp': return m0(d.app.len) + ', ' + slopeTxt(d); case 'dihs': return m0(d.ihs.r); case 'dcon': return m0(d.con.h); case 'dtr': return (d.tr * 100).toFixed(1).replace('.0', '') + ' %';
    case 'obh': return o ? m0(o.h) : ''; case 'obz': return o ? m0(Math.abs(o.z)) : ''; case 'obx': return o ? m0(o.x - EH) : '';
    case 'lim': return A && A.g ? m1(A.g.h) : 'no limit'; case 'gov': return A && A.g ? SURF[A.g.id].n.toLowerCase() : 'none'; case 'verd': return A ? (S.fl !== 'x' ? A.verdict.charAt(0).toLowerCase() + A.verdict.slice(1) : '') : ''; case 'pen': return A && A.pen > 0 ? m1(A.pen) : 'not'; case 'light': return o ? lightFor(o.h).toLowerCase() : '';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { type: 'P1', num: 4, cwy: 0, swy: 0, resa: 240, emas: false, kt: 50, show: ALLS, hi: null, area: [], pen: true, neu: false, line: false, clouds: true, night: false, ob: null, hud: 'dims', fl: 'app', ex: 'auto', play: true, rate: 2, foc: 'bowl' };
const KEEP = Object.keys(DEF);
function setS(s) { const nt = S.night; for (const k of KEEP) { const v = s[k] !== undefined ? s[k] : DEF[k]; S[k] = Array.isArray(v) ? v.slice() : v && typeof v === 'object' ? Object.assign({}, v) : v; } if (S.ob) S.obK = S.ob.k; if (nt !== S.night) applyTheme(); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); setS(s);
  if (s.hud === undefined) S.hud = GROUND(S.fl) && S.fl !== 'park' && S.fl !== 'hold' || ['app', 'to', 'balk', 'under'].includes(S.fl) && !S.neu ? 'ac' : S.line ? 'line' : 'dims';
  startFl(S.fl, s.from); obst(); go(s.view || 'over'); syncUi();
}
function startFl(f, t) { S.fl = f; flight(); S.t = t !== undefined ? t : f === 'app' ? 25 : 0; S.hold = 0; S.play = true; acUpdate(); }
// Knöpfe: «view», «foc», «ex», «type», «num», «cwy», «swy», «resa», «emas», «kt», «hi», «fl», «neu», «night», «obx», «obz», «obh», «ob:Art,x,z,h», «again»
function act(c) {
  if (c === 'again') { if (LES && LES.current >= 0) setupLesson(LES.current); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'foc') { S.foc = v; go(['over', 'side', 'top'].includes(S.view) ? S.view : 'over'); }
  else if (k === 'ex') { S.ex = n; go(S.view); }
  else if (k === 'type') { S.type = v; if (v === 'P2' && S.num < 3) S.num = 4; } else if (k === 'num') { S.num = n; if (n < 3 && S.type === 'P2') S.type = 'P1'; }
  else if (k === 'cwy' || k === 'swy' || k === 'resa') { S[k] = n; } else if (k === 'emas') { S.emas = n === 1; startFl('over'); go(S.view); } else if (k === 'kt') { S.kt = n; startFl('over'); go(S.view); }
  else if (k === 'hi') S.hi = v; else if (k === 'fl') { startFl(v); if (S.hud !== 'obst') S.hud = 'ac'; go(S.view); } else if (k === 'neu') { S.neu = n === 1; S.show = S.neu ? [] : ALLS.slice(); } else if (k === 'night') { S.night = n === 1; S.clouds = !S.night; applyTheme(); }
  else if (k === 'obx') { setOb({ x: n }); obst(); go(S.view); } else if (k === 'obz') { setOb({ z: n }); obst(); go(S.view); } else if (k === 'obh') setOb({ h: n });
  else if (k === 'ob') { const [a, x, z, h] = v.split(','); S.obK = a; setOb({ k: a, x: +x, z: +z, h: +h }); obst(); go('obst'); }
  obst(); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, o = S.ob;
  switch (k) {
    case 'view': return S.view === v; case 'foc': return S.foc === v; case 'ex': return EX.to === n; case 'type': return S.type === v; case 'num': return S.num === n; case 'cwy': case 'swy': case 'resa': case 'kt': return S[k] === n;
    case 'emas': return S.emas === (n === 1); case 'hi': return S.hi === v; case 'fl': return S.fl === v; case 'neu': return S.neu === (n === 1); case 'night': return S.night === (n === 1);
    case 'obx': return !!o && o.x === n; case 'obz': return !!o && o.z === n; case 'obh': return !!o && o.h === n; case 'ob': return !!o && [o.k, o.x, o.z, o.h].join() === v;
  }
  return false;
}
