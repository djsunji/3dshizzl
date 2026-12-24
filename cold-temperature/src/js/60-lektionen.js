// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» wählt Temperatur (oat), Anflug, Korrektur, Ansicht und Gruppen.
// Zahlen aus dem Modell: <span data-v="…">, siehe lesVal. Regeln: ICAO Doc 8168 und 4444, EASA GM8 CAT.OP.MPA.110 und CAT.OP.MPA.126.
const A30 = f => fmt(addFor(FXK[f].ft, -30)), C30 = f => fmt(FXK[f].ft + addFor(FXK[f].ft, -30));
const MSA30 = addFor(PR.msa, -30), DA30 = addFor(PR.da, -30), vv = k => `<b><span data-v="${k}"></span></b>`;
const LESSONS = [
  { g: 'Why cold air fools you' },
  { t: 'Lower than you think', s: 'One hill, one winter day', set: { oat: -30, view: 'hill', at: 7.35, play: true, rate: 1, show: ['pub', 'real', 'hill'] }, labels: ['True altitude', 'Indicated', 'Hill'],
    b: `<p>Bardufoss in northern Norway, <b>−30 °C</b>. The chart says: not below <b>1,600 ft</b> until TINDE. The altimeter shows 1,600 ft, the QNH is right. The blue aircraft is where you think you are. The real one flies ${vv('low')} lower.</p>
<ul><li>The hill is <b>${fmt(near10(HILL.ft))} ft</b> high. The chart gives you ${fmt(near10(PR.sdfAlt - HILL.ft))} ft above it.</li><li>Left over today: ${vv('hillc')}.</li><li>No instrument is broken. Nothing warns you on the altimeter.</li></ul>`,
    acts: [['oat:15', '+15 °C'], ['oat:-10', '−10 °C'], ['oat:-30', '−30 °C'], ['oat:-45', '−45 °C'], ['view:side', 'Whole approach'], ['view:chase', 'Behind the aircraft']],
    x: '«From warm to cold, look out below»: in air colder than ISA your true altitude is lower than the altimeter shows.',
    q: { q: 'The air is much colder than ISA and the QNH is correct. You fly level at 3,000 ft indicated. Your true altitude is …', a: ['below 3,000 ft', 'above 3,000 ft', 'exactly 3,000 ft', 'below 3,000 ft only over mountains'], c: 0, why: 'The altimeter shows too much in cold air.' } },
  { t: 'The altimeter weighs air', s: 'Same pressure, less height', set: { oat: -30, view: 'col', H: 5000 }, labels: ['Standard air', 'Air today', '5,000 ft'],
    b: `<p>An altimeter measures only <b>pressure</b> and turns it into feet as if the air were ISA. Both columns hold the <b>same number of air particles</b>. In the cold they move less and pack closer together, so the column is shorter.</p>
<ul><li>At the top of both columns the pressure is the same, so both altimeters show <b>5,000 ft</b> above the aerodrome.</li><li>In the cold column that is really ${vv('truH')}.</li></ul>`,
    acts: [['oat:15', '+15 °C'], ['oat:0', '0 °C'], ['oat:-15', '−15 °C'], ['oat:-30', '−30 °C'], ['oat:-50', '−50 °C']],
    x: 'Cold air: pressure levels lie close together. Warm air: they lie far apart. The altimeter knows nothing about it.',
    q: { q: 'Why does the altimeter read too much in cold air?', a: ['The pressure drops faster with height than in ISA', 'The capsule freezes and gets stiff', 'The QNH is measured wrongly', 'The static port is covered by ice'], c: 0, why: 'You reach the pressure that belongs to 5,000 ft already at a lower height.' } },
  { t: 'Right on the ground', s: 'The error grows with height', set: { oat: -30, view: 'col', H: 1000 }, labels: ['Standard air', 'Air today', '1,000 ft'],
    b: `<p>On the runway the altimeter is <b>correct</b>: the QNH is made exactly for that. Every layer of cold air above adds a little error. At ${vv('H')} on the altimeter you are ${vv('lowH')} low.</p>
<ul><li>Twice as high above the aerodrome means nearly twice the error.</li><li>So a check on the ground does not show the problem.</li></ul>`,
    acts: [['H:500', '500 ft'], ['H:1000', '1,000 ft'], ['H:2000', '2,000 ft'], ['H:3000', '3,000 ft'], ['H:5000', '5,000 ft']],
    x: 'The height that counts is the height above the station that gives the QNH, because there the error is zero.',
    q: { q: 'Where is the cold temperature error largest?', a: ['High above the altimeter setting source', 'On the runway', 'At the decision altitude', 'At the transition level only'], c: 0, why: 'The error is proportional to the height above the station.' } },
  { t: 'What about warm air?', s: 'You are higher', set: { oat: 35, view: 'col', H: 5000 }, labels: ['Standard air', 'Air today', '5,000 ft'],
    b: `<p>On a hot day the column is <b>taller</b>. At +35 °C and 5,000 ft on the altimeter you are ${vv('lowH')}.</p>
<ul><li>That is good for terrain clearance, so nobody subtracts anything from a minimum altitude.</li><li>But a barometric approach path becomes steeper. Charts can therefore also name a highest temperature.</li></ul>`,
    acts: [['oat:35', '+35 °C'], ['oat:15', '+15 °C'], ['oat:0', '0 °C'], ['oat:-30', '−30 °C']],
    x: 'Corrections for temperature go in one direction only: up. You never lower a published minimum altitude.',
    q: { q: 'ISA +20 °C. What do you do with the published minimum altitudes?', a: ['Use them as published', 'Reduce them by 8 %', 'Increase them by 8 %', 'Reduce only the MDA'], c: 0, why: 'You are higher than indicated, which is on the safe side.' } },
  { t: 'The rule: 4 % per 10 °C', s: 'Quick in the head', set: { oat: -25, view: 'col', H: 2000 }, labels: ['Standard air', 'Air today', '2,000 ft'],
    b: `<p>For each <b>10 °C below ISA</b> add <b>4 %</b> of the height above the aerodrome. Three steps: how much colder than ISA, times 4 % per 10 °C, times the height.</p>
<ul><li>Bardufoss (250 ft): ISA is 14.5 °C. At ${vv('t')} that is ${vv('dev')} below ISA.</li><li>${vv('pct')} of 2,000 ft = ${vv('rule')}.</li><li>The exact formula gives ${vv('exact')}.</li></ul>`,
    acts: [['oat:-5', '−5 °C'], ['oat:-15', '−15 °C'], ['oat:-25', '−25 °C'], ['oat:-35', '−35 °C']],
    x: 'Use the deviation from ISA at the aerodrome, not the temperature itself. At a high aerodrome ISA is colder: 5,000 ft has 5 °C.',
    q: { q: 'Aerodrome at sea level, −15 °C. How much do you add to 2,000 ft by the 4 % rule?', a: ['240 ft', '120 ft', '80 ft', '300 ft'], c: 0, why: '30 °C below ISA: 12 % of 2,000 ft = 240 ft.' } },
  { t: 'The table', s: 'Temperature down, height across', set: { oat: -30, view: 'col', H: 1000 }, labels: ['Standard air', 'Air today', '1,000 ft'],
    b: `<p>ICAO, EASA and the FAA use the same table. Find the <b>aerodrome temperature</b> on the left and the <b>height above the altimeter setting source</b> at the top. Where they meet is the number you <b>add</b>.</p>
${'<table class="res ctab"><tr><td></td><td>500</td><td>1,000</td><td>2,000</td><td>3,000</td><td>5,000 ft</td></tr>' + [-10, -20, -30, -40].map(t => `<tr><td>${mi(t)}°</td>${[500, 1000, 2000, 3000, 5000].map(h => `<td>${fmt(tabAdd(h, t))}</td>`).join('')}</tr>`).join('') + '</table>'}`,
    acts: [['cell:-10,1000', '−10 °C, 1,000 ft'], ['cell:-20,3000', '−20 °C, 3,000 ft'], ['cell:-30,1000', '−30 °C, 1,000 ft'], ['cell:-30,5000', '−30 °C, 5,000 ft']],
    x: 'The table is calculated for an aerodrome at sea level. At a high aerodrome it gives a little too much, which is on the safe side. The whole table is in the tab Table.',
    q: { q: 'Aerodrome −30 °C, height above the station 1,000 ft. What does the table give?', a: ['190 ft', '100 ft', '140 ft', '300 ft'], c: 0, why: 'Row −30 °C, column 1,000 ft: 190 ft.' } },
  { t: 'Rule or table?', s: 'The rule gets weak in deep cold', set: { oat: -50, view: 'col', H: 5000 }, labels: ['Standard air', 'Air today', '5,000 ft'],
    b: `<p>The rule is a straight line, the real error bends upwards. At ${vv('t')} and 5,000 ft the rule gives ${vv('rule')}, the table ${vv('tab')}.</p>
<ul><li>Mild cold (−10 °C): the rule is slightly too high. That does no harm.</li><li>About −20 °C: nearly equal.</li><li>From about −30 °C down: the rule gives <b>too little</b>. Take the table.</li></ul>`,
    acts: [['oat:-10', '−10 °C'], ['oat:-20', '−20 °C'], ['oat:-30', '−30 °C'], ['oat:-40', '−40 °C'], ['oat:-50', '−50 °C']],
    x: 'If a question gives you a table, use the table. If it gives you only a temperature, it wants 4 % per 10 °C.',
    q: { q: 'In very deep cold the 4 % rule gives a correction that is …', a: ['too small', 'too large', 'exact', 'negative'], c: 0, why: 'At −50 °C and 5,000 ft: rule 1,300 ft, table 1,500 ft.' } },
  { g: 'What you correct' },
  { t: 'The step-down fix', s: 'Add, then fly', set: { oat: -30, corr: true, view: 'hill', at: 7.35, play: true, rate: 1, show: ['pub', 'real', 'hill'] }, labels: ['True altitude', 'Indicated', 'Hill'],
    b: `<p>Published: <b>1,600 ft</b>. Height above the aerodrome: 1,600 − 250 = <b>1,350 ft</b>. Correction at −30 °C: <b>${A30('sdf')} ft</b>. You fly <b>${C30('sdf')} ft</b> on the altimeter and are really at 1,600 ft. The hill has its full distance again.</p>
<ul><li>Without the correction: ${fmt(near10(trueFt(1600, -30) - HILL.ft))} ft above the hill.</li><li>With it: ${fmt(near10(PR.sdfAlt - HILL.ft))} ft, just as the chart promises.</li></ul>`,
    acts: [['corr:0', 'Not corrected'], ['corr:1', 'Corrected'], ['view:side', 'Whole approach'], ['view:chase', 'Behind the aircraft']],
    x: `Uncorrected you are ${fmt(near10(1600 - trueFt(1600, -30)))} ft low, but you have to add ${A30('sdf')} ft: on the way up the extra layer is cold too. The table already contains this.`,
    q: { q: 'Step-down fix 2,400 ft, aerodrome elevation 400 ft, −20 °C. The table gives 280 ft for 2,000 ft. You fly …', a: ['2,680 ft', '2,120 ft', '2,400 ft', '2,735 ft'], c: 0, why: 'Height above the station is 2,000 ft. 2,400 + 280 = 2,680 ft.' } },
  { t: 'Which height goes in?', s: 'The classic mistake', set: { oat: -30, view: 'hill', corr: true, at: 6.85, play: false, show: ['pub', 'real', 'hill'] }, labels: ['True altitude', 'Hill'],
    b: `<p>Three heights are on offer: 1,600 ft above the <b>sea</b>, ${fmt(near10(1600 - HILL.ft))} ft above the <b>hill</b>, 1,350 ft above the <b>aerodrome</b>. Only the last one is right, because the QNH comes from there.</p>
<ul><li>With the height above the hill you would add only ${fmt(up10(coldAdd(1600 - HILL.ft, 250, -30)))} ft: far too little.</li><li>With the altitude above the sea you add too much. At 250 ft it hardly matters, at an aerodrome at 5,000 ft it does.</li></ul>`,
    acts: [['try:50', `Add ${fmt(up10(coldAdd(1600 - HILL.ft, 250, -30)))} ft`], ['try:250', `Add ${A30('sdf')} ft`], ['view:side', 'Whole approach']],
    x: 'If the QNH comes from another station, use the height above that station. Obstacles between do not matter for the calculation.',
    q: { q: 'Aerodrome elevation 3,000 ft, FAF at 5,000 ft. With which height do you enter the table?', a: ['2,000 ft', '5,000 ft', '3,000 ft', '8,000 ft'], c: 0, why: '5,000 − 3,000 = 2,000 ft above the altimeter setting source.' } },
  { t: 'All the way in', s: 'Every altitude its own number', set: { oat: -30, corr: true, view: 'side', at: 13.5, play: true, rate: 8, show: ['pub', 'real'] }, labels: ['KULDE', 'NORDA', 'TINDE'],
    b: `<p>You correct <b>each</b> published altitude for itself. The higher it lies, the larger the number.</p>
<table class="res"><tr><td>FROST to KULDE, 4,000 ft</td><td>+${A30('ini')} = ${C30('ini')}</td></tr><tr><td>FAF NORDA, 2,500 ft</td><td>+${A30('faf')} = ${C30('faf')}</td></tr><tr><td>TINDE, 1,600 ft</td><td>+${A30('sdf')} = ${C30('sdf')}</td></tr><tr><td>MDA, 1,070 ft</td><td>+${A30('mda')} = ${C30('mda')}</td></tr><tr><td>Missed approach, 4,500 ft</td><td>+${A30('ma')} = ${C30('ma')}</td></tr></table>`,
    acts: [['corr:0', 'Not corrected'], ['corr:1', 'Corrected'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:chase', 'Behind the aircraft']],
    x: 'Write the corrected altitudes down before the approach and brief them. In descent there is no time for a table.',
    q: { q: 'Why is the correction at the FAF larger than at the MDA?', a: ['The FAF is higher above the aerodrome', 'The FAF is further from the runway', 'The aircraft is faster there', 'The terrain is higher there'], c: 0, why: 'Only height above the station and temperature count, not distance.' } },
  { t: 'The minimum', s: 'MDA and DA too', set: { oat: -30, corr: true, view: 'low', at: 3.6, play: true, rate: 1, show: ['pub', 'real'], end: 'ga' }, labels: ['MDA', 'True altitude'],
    b: `<p>The MDA is a barometric altitude like all the others: 1,070 + ${A30('mda')} = <b>${C30('mda')} ft</b>. Now the altimeter shows ${vv('ind')} and you are at ${vv('tru')}.</p>
<ul><li>The <b>visibility</b> on the chart stays the same: in truth you look down from the published height.</li><li>A calculated ${fmt(coldAdd(PR.mda - PR.el, PR.el, -30))} ft becomes ${A30('mda')} ft. At the minimum you round <b>up</b>, never down.</li><li>EASA lets the operator fix a temperature below which its crews correct the DA and MDA.</li></ul>`,
    acts: [['corr:0', 'Not corrected'], ['corr:1', 'Corrected'], ['at:3.6', 'Again'], ['view:side', 'Whole approach'], ['view:pilot', 'Cockpit']],
    x: 'The EASA table is written for DH and MDH: the height above the station is then almost the number in brackets on the chart.',
    q: { q: 'MDA 900 ft, aerodrome elevation 400 ft, −30 °C. The table gives 100 ft for 500 ft. Your minimum on the altimeter is …', a: ['1,000 ft', '900 ft', '800 ft', '1,090 ft'], c: 0, why: '900 + 100 = 1,000 ft.' } },
  { t: 'The missed approach', s: 'The largest number of all', set: { oat: -30, corr: true, view: 'miss', at: 1.2, play: true, rate: 4, end: 'ga', show: ['pub', 'real'] }, labels: ['True altitude', 'Missed approach altitude'],
    b: `<p>You see nothing at the minimum and climb. The missed approach altitude is <b>4,500 ft</b>. Without a correction you level off at only ${fmt(near10(trueFt(4500, -30)))} ft. With it you climb to <b>${C30('ma')} ft</b> on the altimeter.</p>
<ul><li>4,250 ft above the aerodrome: +${A30('ma')} ft.</li><li>Tell ATC <b>before</b> the approach. After the go-around there is no quiet moment for it.</li></ul>`,
    acts: [['corr:0', 'Not corrected'], ['corr:1', 'Corrected'], ['at:1.2', 'Again'], ['view:chase', 'Behind the aircraft']],
    x: 'The corrected altitudes run from the initial approach to the holding altitude of the missed approach.',
    q: { q: 'Why is the missed approach altitude often forgotten?', a: ['It comes last, but needs one of the largest corrections', 'It needs no correction', 'It is always given by radar', 'It is a flight level'], c: 0, why: 'High above the station means a large correction.' } },
  { t: 'Sector altitude', s: '25 NM of mountains', set: { oat: -30, view: 'msa', corr: false }, labels: ['MSA', 'True', 'Highest peak'],
    b: `<p>The MSA here is <b>6,600 ft</b>, about 1,000 ft above the highest peak (${fmt(near10(MSAP.ft))} ft). At −30 °C an altimeter reading of 6,600 ft is really ${vv('msat')}: ${vv('msac')} above the peak.</p>
<ul><li>Correction: <b>${fmt(MSA30)} ft</b>. You fly ${fmt(PR.msa + MSA30)} ft.</li><li>The table ends at 5,000 ft. Above that, add up: 5,000 ft (950) plus the rest, or use the formula.</li><li>A strong wind over mountains lowers you further. That margin comes on top.</li></ul>`,
    acts: [['oat:0', '0 °C'], ['oat:-15', '−15 °C'], ['oat:-30', '−30 °C'], ['oat:-45', '−45 °C'], ['corr:1', 'Corrected'], ['corr:0', 'Not corrected']],
    x: 'MSA, minimum en-route altitudes and grid altitudes are also flown with a barometric altimeter. The colder and higher, the more is missing.',
    q: { q: 'MSA 6,000 ft, aerodrome at sea level, ISA −30 °C. How much is missing by the 4 % rule?', a: ['720 ft', '240 ft', '180 ft', '1,800 ft'], c: 0, why: '12 % of 6,000 ft = 720 ft.' } },
  { t: 'Leave the QNH alone', s: 'A trick that does not work', set: { oat: -30, view: 'side', at: 7, play: false, qnh: true, corr: false, show: ['pub', 'real'] }, labels: ['TINDE', 'NORDA', 'KULDE'],
    b: `<p>Could you turn the QNH down by 9 hPa, so that the altimeter shows 250 ft less? At TINDE that fits. But the error is different at <b>every</b> height.</p>
<table class="res"><tr><td>KULDE, 4,000 ft</td><td>${A30('ini')} needed, 250 given</td></tr><tr><td>TINDE, 1,600 ft</td><td>${A30('sdf')} needed, 250 given</td></tr><tr><td>Runway</td><td>0 needed, 250 given</td></tr></table>`,
    acts: [['qnh:1', 'QNH trick'], ['corr:1', 'Correct way'], ['corr:0', 'No correction'], ['view:side', 'Side'], ['view:hill', 'At the hill']],
    x: 'The altimeter setting is never changed to correct for temperature. You add to the altitudes and keep the QNH.',
    q: { q: 'How do you correct for cold air?', a: ['Add to the published altitudes, keep the QNH', 'Reduce the QNH', 'Set 1013 hPa', 'Add to the QNH and reduce the altitudes'], c: 0, why: 'One QNH value cannot fit all heights.' } },
  { g: 'Which approach do you fly?' },
  { t: 'ILS: the beam stays', s: 'But the check altitude does not', set: { oat: -30, app: 'ils', corr: true, view: 'side', at: 8.4, play: true, rate: 2, show: ['gp'], end: 'land' }, labels: ['Glide path', 'Indicated', 'E195-E2'],
    b: `<p>A glide path is a <b>radio beam</b>. Cold does not bend it. If you are on it at the final approach point, you are truly at 2,500 ft, and the altimeter shows about <b>${fmt(near10(indFt(2500, -30)))} ft</b>.</p>
<ul><li>So the altitude check at the FAP must be corrected as well. ${C30('faf')} ft on the altimeter is right, 2,500 ft would be suspicious.</li><li>If you stay at 2,500 ft indicated before the FAP, you are too low and meet the beam later: closer to the runway.</li></ul>`,
    acts: [['corr:0', 'Not corrected'], ['corr:1', 'Corrected'], ['at:8.4', 'Again'], ['view:side', 'Side'], ['view:chase', 'Behind the aircraft']],
    x: 'The same holds for GLS and for LPV: the path comes from geometry, not from the altimeter.',
    q: { q: 'ILS at −30 °C, on the glide path at the FAP. The altimeter shows 420 ft more than the chart. What is it?', a: ['The normal cold temperature error', 'A false glide path', 'A blocked static port', 'A wrong DME'], c: 0, why: 'Calculate the correction before the approach. If it matches, all is well.' } },
  { t: 'ILS: the DA', s: 'The last number is barometric', set: { oat: -30, app: 'ils', corr: true, view: 'low', at: 2.0, play: true, rate: 1, show: ['gp'], end: 'ga' }, labels: ['DA', 'Glide path'],
    b: `<p>You read the DA on the <b>barometric</b> altimeter, so it needs the correction: 500 ft + ${fmt(DA30)} ft = <b>${fmt(PR.da + DA30)} ft</b>. Without it you decide at ${fmt(near10(trueFt(500, -30)))} ft true instead of 500.</p>
<ul><li>CAT II and III use a decision height on the <b>radio altimeter</b>. It measures the real distance to the ground: no correction.</li></ul>`,
    acts: [['corr:0', 'Not corrected'], ['corr:1', 'Corrected'], ['at:2', 'Again'], ['view:pilot', 'Cockpit'], ['view:side', 'Whole approach']],
    x: 'Ask two questions. Where does the path come from? What do I read the minimum on? Correct whatever is barometric.',
    q: { q: 'ILS CAT I in very cold air. What do you correct?', a: ['The DA and the altitude at the FAP', 'Only the glide path angle', 'Nothing, the ILS is not affected', 'The radio altimeter'], c: 0, why: 'The beam is right, but both altitudes are read on the barometric altimeter.' } },
  { t: 'Baro-VNAV bends', s: 'A path made of pressure', set: { oat: -30, app: 'vnav', view: 'side', at: 8, play: true, rate: 2, show: ['gp', 'bent'], end: 'land' }, labels: ['3° path', 'Baro-VNAV path'],
    b: `<p>With <b>LNAV/VNAV</b> the FMS builds the path from altimeter readings. In the cold the whole path sinks and gets <b>flatter</b>: instead of 3.0° you fly ${vv('vpa')}.</p>
<ul><li>The vertical pointer stays in the middle all the time.</li><li>The PAPI sees the truth: more and more red.</li><li>In hot air the path becomes steeper.</li></ul>`,
    acts: [['oat:35', '+35 °C'], ['oat:15', '+15 °C'], ['oat:-15', '−15 °C'], ['oat:-30', '−30 °C'], ['oat:-45', '−45 °C'], ['view:low', 'Last miles'], ['view:side', 'Side']],
    x: 'Cold: lower and flatter. Hot: higher and steeper. ILS, GLS and LPV: no change.',
    q: { q: 'Which approach has a vertical path that depends on air temperature?', a: ['LNAV/VNAV with baro-VNAV', 'ILS', 'LPV', 'GLS'], c: 0, why: 'Only baro-VNAV is built from the barometric altimeter.' } },
  { t: 'The limit on the chart', s: 'Inside it, hands off the FAF', set: { oat: -20, app: 'vnav', view: 'side', at: 8, play: true, rate: 2, show: ['gp', 'bent'], end: 'land' }, labels: ['3° path', 'Baro-VNAV path'],
    b: `<p>LNAV/VNAV charts print a <b>lowest temperature</b>, on this invented chart <b>−25 °C</b>. It is now ${vv('t')}: ${vv('lim')}.</p>
<ul><li><b>Inside the limit</b>: the designers have included the flatter path. Do <b>not</b> correct the altitude at the FAF. The segments before and the missed approach are not covered: think about them yourself.</li><li><b>Colder</b>: LNAV/VNAV is not allowed, unless the aircraft has an approved <b>temperature compensation</b>. Then the FMS lifts the path back to 3°.</li><li>Otherwise fly LNAV minima, with corrected altitudes.</li></ul>`,
    acts: [['oat:-20', '−20 °C'], ['oat:-35', '−35 °C'], ['comp:1', 'With compensation'], ['comp:0', 'Without'], ['view:side', 'Side']],
    x: 'If the FMS compensates, do not add the correction by hand as well. Twice is wrong too.',
    q: { q: 'LNAV/VNAV, −32 °C, chart limit −25 °C, no temperature compensation. What is allowed?', a: ['LNAV minima with corrected altitudes', 'LNAV/VNAV with a higher DA', 'LNAV/VNAV with another QNH', 'LNAV/VNAV without autopilot'], c: 0, why: 'Below the limit the final approach is no longer protected for baro-VNAV.' } },
  { g: 'Who does what?' },
  { t: 'Radar vectors', s: 'The controller’s altitude', set: { oat: -30, view: 'over', at: 13.5, play: true, rate: 8, corr: false, show: ['pub', 'real'] }, labels: ['TINDE', 'E195-E2', 'Bardufoss'],
    b: `<p><b>Published</b> altitudes: the <b>pilot</b> corrects them. An altitude <b>assigned under radar vectors</b>: you fly it as assigned. ICAO asks the ATS authority to include low temperatures in the minimum vectoring altitude.</p>
<ul><li>Not every country does so. The UK, for example, has told pilots that its controllers do not add a correction.</li><li>So check the AIP. If the clearance looks low to you, say so and <b>ask for a higher altitude</b>.</li></ul>`,
    acts: [['corr:0', 'Published altitudes, not corrected'], ['corr:1', 'Corrected by the pilot'], ['view:over', 'Overview'], ['view:chase', 'Behind the aircraft']],
    x: 'Exam answer after ICAO: under radar vectors the controller takes care of the temperature, on a published procedure the pilot does.',
    q: { q: '«Turn left heading 270, descend to 3,000 ft» at −25 °C. You set …', a: ['3,000 ft', '3,300 ft without a word', '2,700 ft', 'FL30'], c: 0, why: 'Never change an assigned altitude on your own. If in doubt, ask.' } },
  { t: 'Tell ATC', s: 'Your 2,500 is their 2,920', set: { oat: -30, corr: true, view: 'over', at: 12, play: true, rate: 4, show: ['pub', 'real'] }, labels: ['NORDA', 'E195-E2'],
    b: `<p>ATC sees the altitude from your transponder: ${vv('ind')}. The chart says 2,500 ft at NORDA. If you do not say why, the controller has to assume a mistake, and somebody else may be at 3,000 ft.</p>
<ul><li>Say it early: «Due to temperature, request ${C30('faf')} feet at NORDA.»</li><li>Include the altitude of the missed approach.</li><li>The MDA or DA is your own business. You do not report it.</li></ul>`,
    acts: [['at:12', 'From KULDE'], ['corr:0', 'Not corrected'], ['corr:1', 'Corrected'], ['view:chase', 'Behind the aircraft']],
    x: 'Report corrected altitudes for the initial, intermediate and missed approach segments. Not for the final segment.',
    q: { q: 'Which corrected altitude need not be reported to ATC?', a: ['The MDA', 'The altitude at the IF', 'The missed approach altitude', 'The holding altitude'], c: 0, why: 'In the final segment nobody else is assigned to that airspace below you.' } },
  { t: 'Cold pool in the valley', s: 'When the table is too careful', set: { oat: -30, view: 'col', H: 5000, inv: true }, labels: ['Standard air', 'Air today', '5,000 ft'],
    b: `<p>On calm winter nights the cold lies in the valley like water in a bath. At the aerodrome it is −30 °C, at 1,500 ft above it only −15 °C. The table assumes that the air above is <b>just as far below ISA</b>. Here you are ${vv('lowH')} low instead of ${fmt(near10(5000 - trueH(5000, 250, -30)))} ft.</p>
<ul><li>The table asks for more than you need. That is the safe side.</li><li>You normally do not know the temperature profile, so you use the table as it is.</li></ul>`,
    acts: [['inv:1', 'Inversion'], ['inv:0', 'Cold at all heights'], ['oat:-20', '−20 °C'], ['oat:-30', '−30 °C'], ['oat:-45', '−45 °C']],
    x: 'You always enter the table with the temperature reported at the aerodrome, never with the temperature outside the aircraft.',
    q: { q: 'Strong inversion over a cold aerodrome. The table correction is then usually …', a: ['larger than necessary', 'too small', 'exact', 'not allowed'], c: 0, why: 'The air above is warmer than the table assumes.' } },
  { t: 'Put it together', s: 'Fly your own numbers', set: { oat: -30, corr: true, view: 'chase', at: 9.6, play: true, rate: 2, show: [], end: 'ga' }, labels: [],
    b: `<p>A cold approach in four sentences: Take the <b>temperature of the aerodrome</b>. For each published altitude take the <b>height above the station</b>. Look up the number, <b>add</b> it, round up. Tell <b>ATC</b>.</p>
<ul><li>Altimeter ${vv('ind')}, true ${vv('tru')}.</li><li>In the tab <b>Fly</b> you choose the temperature, enter your own corrections and see whether they hold.</li></ul>`,
    acts: [['corr:1', 'Corrected'], ['corr:0', 'Not corrected'], ['view:chase', 'Behind the aircraft'], ['view:pilot', 'Cockpit'], ['view:side', 'Side']],
    x: 'Not corrected: assigned vectors, altitudes with FMS compensation, radio height, and the FAF of LNAV/VNAV inside the limits.',
    q: { q: 'Which list is complete for an LNAV approach at −30 °C?', a: ['Initial, FAF, step-down fix, MDA, missed approach', 'FAF and MDA', 'Only the MDA', 'Only altitudes below 2,000 ft'], c: 0, why: 'Every published minimum altitude you fly on the barometric altimeter.' } },
];
function mi(t) { return ('' + t).replace('-', '−'); }
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'cold-temperature', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const tC = t => mi(Math.round(t)) + ' °C';
function lesVal(k) {
  const a = S.ac, t = S.oat, dev = isaT(PR.el) - t, th = trueH(S.H, PR.el, t, S.inv), d = near10(S.H - th);
  switch (k) {
    case 'low': return fmt(near10(Math.max(0, PR.sdfAlt - trueFt(PR.sdfAlt, t)))) + ' ft'; case 'hillc': { const c = trueFt(PR.sdfAlt + addOf(FXK.sdf), t) - HILL.ft; return c > 0 ? fmt(near10(c)) + ' ft' : 'nothing'; }
    case 'H': return fmt(S.H) + ' ft'; case 'truH': return fmt(near10(th)) + ' ft'; case 'lowH': return Math.abs(d) < 5 ? 'exactly right' : d > 0 ? fmt(d) + ' ft' : fmt(-d) + ' ft too high';
    case 't': return tC(t); case 'dev': return Math.round(dev) + ' °C'; case 'pct': return (Math.round(dev) * 0.4).toFixed(1) + ' %'; case 'rule': return fmt(near10(S.H * 0.004 * Math.round(dev))) + ' ft'; case 'exact': return fmt(near10(coldAdd(S.H, PR.el, t))) + ' ft'; case 'tab': return fmt(tabAdd(S.H, t)) + ' ft';
    case 'ind': return fmt(near10(a.ind)) + ' ft'; case 'tru': return fmt(near10(a.ft)) + ' ft'; case 'vpa': return (S.comp ? 3 : vpa(t)).toFixed(1) + '°'; case 'lim': return t >= PR.minT ? 'inside the limit' : S.comp ? 'outside, but compensated' : 'too cold for LNAV/VNAV';
    case 'msat': return fmt(near10(trueFt(PR.msa + (S.corr ? addFor(PR.msa, t) : 0), t))) + ' ft'; case 'msac': { const c = near10(trueFt(PR.msa + (S.corr ? addFor(PR.msa, t) : 0), t) - MSAP.ft); return c > 0 ? 'only ' + fmt(c) + ' ft' : fmt(-c) + ' ft too little, not'; }
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { app: 'lnav', corr: false, comp: false, inv: false, end: 'ga', oat: -30, H: 5000, adds: null, qnh: false, tryN: 0, zoom: false, rate: 4, play: true };
const QNHA = Object.fromEntries(FX.map(f => [f.k, 250]));
function startAt(s) { flight(); S.from = s; S.t = tOfS(s); S.hold = 0; S.said = {}; callT = 0; acUpdate(); }
function applySet(s) {
  quizOff(); Object.assign(S, DEF, { show: (s.show || []).slice() }); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n]; if (S.qnh) S.adds = QNHA; S.tv = S.oat; S.zoom = s.view === 'hill'; const v = s.view || 'side'; chartFor(v);
  startAt(s.at !== undefined ? s.at : 13.5); go(v); syncUi();
}
function chartFor(v) { const off = v === 'col' || v === 'msa' || S.wantOff; if ((S.chart === 'off') !== off) KARTE.mode(off ? 'off' : 'card'); $('#kopen').hidden = !(S.chart === 'off' && v !== 'col' && v !== 'msa'); }
function setupLesson(k) { if (k >= 0) applySet(lessonItems[k].set || {}); }
// Knöpfe: oat:°C, H:ft, cell:°C,ft, corr:0|1, comp:0|1, inv:0|1, qnh:1, try:ft (nur am Step-down fix), at:NM, view:…
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { S.zoom = v === 'hill'; near(v); go(v); } else if (k === 'oat') { S.oat = n; } else if (k === 'H') S.H = n; else if (k === 'cell') { const [t, h] = v.split(',').map(Number); S.oat = t; S.H = h; }
  else if (k === 'at') { startAt(n); S.play = true; go(S.view); } else if (k === 'corr') { S.corr = !!n; S.adds = null; S.qnh = false; S.tryN = 0; replay(); } else if (k === 'qnh') { S.qnh = true; S.corr = false; S.adds = QNHA; } else if (k === 'try') { S.tryN = n; S.adds = Object.assign({}, Object.fromEntries(FX.map(f => [f.k, addFor(f.ft, S.oat)])), { sdf: n }); }
  else if (k === 'comp' || k === 'inv') { S[k] = !!n; if (k === 'comp') replay(); }
  syncUi();
}
// Nahansichten: das Flugzeug kurz davor hinstellen, wenn es woanders ist
function near(v) { const [a, b, s] = { hill: [7.75, 5.1, 7.35], low: [3.7, 0.2, 3.6] }[v] || []; if (a && (S.ac.s > a || S.ac.s < b)) startAt(s); }
function replay() { if (S.view !== 'col' && S.view !== 'msa' && S.play) { startAt(S.from === undefined ? 13.5 : S.from); if (follows(S.view)) go(S.view, true); } }
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') return S.view === v; if (k === 'cell') return v === S.oat + ',' + S.H; if (k === 'at') return false; if (k === 'try') return S.tryN === n || (!S.tryN && S.corr && n === addFor(PR.sdfAlt, S.oat)); if (k === 'qnh') return S.qnh; if (k === 'corr') return !S.adds && S.corr === !!n; if (k === 'comp' || k === 'inv') return S[k] === !!n; return S[k] === n;
}
