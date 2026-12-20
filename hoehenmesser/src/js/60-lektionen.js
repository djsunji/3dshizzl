// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Höhe, Einstellung, Wetter und Ansicht ein.
// Inhalt nach EASA-Lernzielen 010 (Höhenmessereinstellung, Übergangshöhe und -fläche, ICAO Doc 8168 / SERA),
// 050 (Höhenmessung: QFE, QNH, QFF, Standard, Fehler durch Druck und Temperatur) und 022 (barometrischer Höhenmesser).
// Zahlen, die von den Reglern abhängen, stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Three settings' },
  { t: 'Reading the model', s: 'One aircraft, three altimeter readings',
    set: { mode: 'dat', alt: 5000, qnh: 1013, set: 'qnh', view: 'side' },
    labels: ['Mean sea level', '1013.25 hPa', 'Zürich'],
    b: `<p>Our A321neo flies <b>5,000 ft above sea level</b> just after take-off from <b>Zürich</b>. The ground is cut open along the track, so you see what lies under the aircraft.</p>
<ul><li>Green line: <b>Zürich aerodrome</b>, 1,416 ft. Reference for <b>QFE</b>.</li><li>Blue line: <b>mean sea level</b>. Reference for <b>QNH</b>.</li><li>Violet dashed line: where the air pressure is <b>1013.25 hPa</b>. Reference for the <b>standard setting</b> and flight levels.</li></ul>
<p>The three bars are what the altimeter shows with each setting. Heights are drawn three times as high, the aircraft much larger.</p>`,
    acts: [['set:qfe', 'QFE'], ['set:qnh', 'QNH'], ['set:std', 'Standard'], ['view:all', '3D view']],
    x: 'Height = vertical distance from a specified datum (e.g. the aerodrome). Altitude = from mean sea level. Flight level = surface of constant pressure related to 1013.25 hPa. Elevation = altitude of a point on the ground.',
    q: { q: 'The vertical distance of a level, a point or an object considered as a point, measured from mean sea level, is called:', a: ['Altitude', 'Height', 'Elevation', 'Flight level'], c: 0, why: 'Altitude is measured from MSL. Height is measured from a specified datum, elevation is the altitude of a point on the earth’s surface, and a flight level is a pressure surface related to 1013.25 hPa.' } },
  { t: 'QFE: height above the aerodrome', s: 'Zero on the runway',
    set: { mode: 'dat', alt: 1416, qnh: 1013, set: 'qfe', view: 'close' },
    labels: ['Zürich', 'QFE'],
    b: `<p><b>QFE</b> is the air pressure at the aerodrome elevation (or at the runway threshold). Set it in the window and the altimeter reads <b>zero on the runway</b>.</p>
<p>In the air it shows the <b>height above the aerodrome</b>. Today at Zürich QFE is <b><span data-v="qfe"></span></b>, about 52 hPa below the QNH, because the aerodrome is 1,416 ft above the sea and 1 hPa is about 27 ft.</p>
<p>QFE is used by some military and light-aircraft circuits. Airlines in Europe fly approaches with QNH.</p>`,
    acts: [['alt:1416', 'On the runway'], ['alt:3000', '3,000 ft'], ['alt:5000', '5,000 ft'], ['set:qfe', 'QFE']],
    x: 'QFE → the altimeter reads 0 at the aerodrome (threshold) and height above it in flight. Near sea level 1 hPa ≈ 27 ft (often rounded to 30 ft).',
    q: { q: 'An aircraft lands with the aerodrome QFE set. What does the altimeter read after touchdown?', a: ['Zero', 'The aerodrome elevation', 'The pressure altitude of the aerodrome', 'The elevation minus 1013.25 hPa'], c: 0, why: 'QFE is the pressure at aerodrome level, so an altimeter set to QFE reads zero on the aerodrome.' } },
  { t: 'QNH: altitude above sea level', s: 'The elevation on the runway',
    set: { mode: 'dat', alt: 1416, qnh: 1013, set: 'qnh', view: 'close' },
    labels: ['Zürich', 'QNH', 'Mean sea level'],
    b: `<p><b>QNH</b> is the QFE converted down to mean sea level with the standard atmosphere. With QNH set, the altimeter reads the <b>aerodrome elevation on the ground</b> (here <b>1,416 ft</b>) and the <b>altitude</b> in flight.</p>
<p>That is why QNH is used below the transition altitude: minimum altitudes, approach charts and the terrain on maps are all <b>above mean sea level</b>. Change the QNH: the reading on the runway stays 1,416 ft, only the window changes.</p>`,
    acts: [['qnh:1030', 'QNH 1030'], ['qnh:1013', 'QNH 1013'], ['qnh:990', 'QNH 990'], ['alt:5000', 'Climb to 5,000 ft']],
    x: 'QNH: QFE reduced to MSL with ISA values → altimeter reads aerodrome elevation on the ground. QFF: reduced with the actual temperature, used for surface weather charts, not for altimeters.',
    q: { q: 'An aircraft stands at an aerodrome with an elevation of 1,416 ft. The QNH is set. What does the altimeter read?', a: ['About 1,416 ft', 'About 0 ft', 'The pressure altitude', 'About 1,416 ft minus the QFE'], c: 0, why: 'With QNH set the altimeter shows altitude: on the ground that is the aerodrome elevation.' } },
  { t: 'Standard 1013.25 and flight levels', s: 'Pressure altitude',
    set: { mode: 'dat', alt: 8000, qnh: 1030, set: 'std', view: 'side' },
    labels: ['1013.25 hPa', 'Standard', 'QNH'],
    b: `<p>With <b>1013.25 hPa</b> in the window the altimeter shows <b>pressure altitude</b>: the height above the surface where the pressure is 1013.25 hPa. Divided by 100 it is the <b>flight level</b>.</p>
<p>That surface moves with the weather. Today the QNH is 1030 hPa, so the 1013.25 surface lies about <b><span data-v="dstd"></span></b> above the sea. At 8,000 ft the aircraft is only at <b><span data-v="fl"></span></b>.</p>
<ul><li>High QNH: the flight level reads <b>less</b> than the altitude.</li><li>Low QNH: the flight level reads <b>more</b> than the altitude.</li></ul>`,
    acts: [['qnh:1030', 'QNH 1030'], ['qnh:1013', 'QNH 1013'], ['qnh:990', 'QNH 990'], ['set:std', 'Standard']],
    x: 'Pressure altitude = altitude + (1013 − QNH) × 27 ft. Flight levels are pressure surfaces, so all aircraft on standard share the same error and keep their vertical separation.',
    q: { q: 'QNH is 1030 hPa. An aircraft flies at 8,000 ft altitude. About what does its altimeter read with 1013 hPa set (1 hPa = 27 ft)?', a: ['7,540 ft', '8,460 ft', '8,000 ft', '7,000 ft'], c: 0, why: '(1013 − 1030) × 27 = −459 ft, so pressure altitude ≈ 8,000 − 460 = 7,540 ft (FL075).' } },
  { t: 'The setting window', s: '1 hPa is about 27 ft',
    set: { mode: 'dat', alt: 5000, qnh: 1013, set: 'qnh', view: 'all', tab: 'dat' },
    labels: ['QFE', 'QNH', 'Standard'],
    b: `<p>Turning the knob moves the whole scale. A <b>higher</b> setting makes the altimeter read <b>higher</b>, a lower one lower, about <b>27 ft per hPa</b> near the ground.</p>
<p>Compare the three altimeters in the menu: QFE and QNH differ by the elevation of Zürich (<span data-v="dqfe"></span>), QNH and standard by (1013 − QNH) × 27 ft.</p>
<p>A wrong setting is dangerous: set 1023 instead of 1013 and the altimeter reads about 270 ft <b>too high</b>, so the aircraft is lower than shown.</p>`,
    acts: [['qnh:1023', 'QNH 1023'], ['qnh:1003', 'QNH 1003'], ['qnh:1013', 'QNH 1013'], ['tab:dat', 'Open Settings']],
    x: 'Setting increased → indication increases (and vice versa). Error = setting difference × 27 ft. Too high a setting → altimeter over-reads → aircraft lower than indicated.',
    q: { q: 'The correct QNH is 1013 hPa but the pilot sets 1003 hPa. The altimeter reads:', a: ['About 270 ft less than the correct altitude', 'About 270 ft more than the correct altitude', 'The correct altitude', 'About 30 ft less than the correct altitude'], c: 0, why: 'A lower setting lowers the indication: 10 hPa × 27 ft = 270 ft too low. The aircraft is higher than shown.' } },
  { g: 'Transition' },
  { t: 'Transition altitude', s: 'Climbing: set standard',
    set: { mode: 'trans', dir: 'climb', tq: 1013, view: 'side', t: 0, play: true },
    labels: ['Transition altitude', 'Transition level'],
    b: `<p>Below the <b>transition altitude</b> the vertical position is an <b>altitude</b> on QNH. In Switzerland, and so out of Zürich, it is <b>7,000 ft</b>. Other countries publish their own value.</p>
<p>The A321neo climbs out of Zürich on QNH. <b>Passing 7,000 ft</b> the crew sets <b>1013.25 hPa</b> and from then on flies flight levels.</p>`,
    acts: [['at:start', 'From take-off'], ['at:switch', 'Passing 7,000 ft'], ['view:follow', 'Follow the A321'], ['view:all', '3D view']],
    x: 'At or below the transition altitude: altitude (QNH). Climbing through the transition altitude: change to 1013.25 hPa.',
    q: { q: 'During the climb the altimeter is changed from QNH to 1013.25 hPa when passing the:', a: ['Transition altitude', 'Transition level', 'Lowest usable flight level', 'Minimum sector altitude'], c: 0, why: 'Climbing, the change to standard is made at the transition altitude; descending, the change to QNH is made at the transition level.' } },
  { t: 'Transition level and layer', s: 'The gap between altitudes and flight levels',
    set: { mode: 'trans', dir: 'climb', tq: 1013, view: 'side', tab: 'trans', t: 'switch', play: false },
    labels: ['Transition level', 'Transition layer'],
    b: `<p>The <b>transition level</b> is the <b>lowest flight level available above the transition altitude</b>. ATC gives it with the ATIS. Today it is <b><span data-v="tl"></span></b>.</p>
<p>Between the two lies the <b>transition layer</b> (yellow), here <b><span data-v="layer"></span></b> thick. No one is cleared to cruise in it: below fly aircraft on QNH, above aircraft on standard. The layer keeps the two groups apart.</p>
<p>In this model the transition level is the lowest flight level about 1,000 ft above the transition altitude.</p>`,
    acts: [['view:side', 'From the side'], ['view:all', '3D view'], ['tab:trans', 'Open Transition']],
    x: 'Transition level = lowest flight level available for use above the transition altitude. Transition layer = airspace between the transition altitude and the transition level.',
    q: { q: 'What is the transition layer?', a: ['The airspace between the transition altitude and the transition level', 'The airspace between the transition level and FL100', 'The airspace between the aerodrome and the transition altitude', 'The 1,000 ft above the transition level'], c: 0, why: 'By definition the transition layer lies between the transition altitude (below) and the transition level (above).' } },
  { t: 'Descending into Zürich', s: 'Set QNH at the transition level',
    set: { mode: 'trans', dir: 'desc', tq: 1013, view: 'side', t: 0, play: true },
    labels: ['Transition level', 'Transition altitude'],
    b: `<p>Coming back from the south the A321neo descends on standard. Once cleared to an altitude, the crew sets <b>QNH when passing the transition level</b>, here <b><span data-v="tl"></span></b>.</p>
<p>So in the transition layer the vertical position is given as:</p>
<ul><li><b>Flight level</b> when <b>climbing</b>,</li><li><b>altitude</b> when <b>descending</b>.</li></ul>`,
    acts: [['at:start', 'From the start'], ['at:switch', 'At the transition level'], ['dir:climb', 'Climb'], ['dir:desc', 'Descent']],
    x: 'Descending: change from 1013.25 to QNH at the transition level. In the transition layer: flight levels when climbing, altitudes when descending.',
    q: { q: 'An aircraft descends through the transition layer. Its vertical position is expressed as:', a: ['Altitude', 'Flight level', 'Height above the aerodrome', 'Pressure altitude'], c: 0, why: 'Having passed the transition level on the way down, the crew has set QNH, so the position is given as altitude.' } },
  { t: 'Low QNH lifts the transition level', s: 'Flight levels sink with the pressure',
    set: { mode: 'trans', dir: 'climb', tq: 965, view: 'side', tab: 'trans', t: 'switch', play: false },
    labels: ['Transition level', 'Transition layer'],
    b: `<p>Flight levels are pressure surfaces. When the QNH is low they lie <b>lower above the ground</b>: at QNH 965 hPa FL80 is only about <b><span data-v="fl80"></span></b> above the sea, below the transition altitude.</p>
<p>So ATC raises the transition level, here to <b><span data-v="tl"></span></b>, and the lowest usable flight level goes up. Move the QNH in the menu and watch the yellow layer.</p>`,
    acts: [['tq:1030', 'QNH 1030'], ['tq:1013', 'QNH 1013'], ['tq:965', 'QNH 965'], ['tab:trans', 'Open Transition']],
    x: 'Low pressure → flight levels closer to the ground → transition level (and lowest usable flight level) raised. High pressure → flight levels higher above the ground.',
    q: { q: 'The QNH falls by 20 hPa. What happens to the true altitude of FL80?', a: ['It drops by about 540 ft', 'It rises by about 540 ft', 'It does not change', 'It drops by about 54 ft'], c: 0, why: 'A flight level is a pressure surface: with 20 hPa less at the sea it lies 20 × 27 ≈ 540 ft lower.' } },
  { g: 'Altimeter errors' },
  { t: 'High to low, look out below', s: 'Flying into lower pressure',
    set: { mode: 'err', sit: 'low', eset: 'qzh', lvl: 15000, view: 'peak', t: 0, play: true },
    labels: ['True altitude', 'Indicated'],
    b: `<p>The A321neo leaves Zürich with <b>QNH 1030</b> set and flies south over the Alps at an indicated 15,000 ft. In the south the QNH is only <b>990 hPa</b>, but the crew does not update the setting.</p>
<p>The aircraft follows its <b>pressure surface</b> (violet), which sinks towards the low. The altimeter still shows 15,000 ft, but the true altitude drops by about <b>(1030 − 990) × 27 ≈ 1,100 ft</b>.</p>`,
    acts: [['at:start', 'From the start'], ['at:end', 'In the south'], ['view:side', 'Whole flight'], ['eset:loc', 'Update the QNH']],
    x: 'Flying from high to low pressure with an unchanged setting, the altimeter over-reads: the aircraft is lower than indicated. “From high to low, look out below.”',
    q: { q: 'An aircraft flies from an area of high pressure into an area of low pressure without changing the altimeter setting. The altimeter:', a: ['Over-reads: the aircraft is lower than indicated', 'Under-reads: the aircraft is higher than indicated', 'Reads correctly', 'Over-reads only if the temperature is below ISA'], c: 0, why: 'The aircraft holds a pressure surface that sinks towards the low, while the indication stays the same.' } },
  { t: 'Flight levels sink too', s: 'Separation stays, terrain clearance not',
    set: { mode: 'err', sit: 'low', eset: 'std', lvl: 15000, view: 'side', t: 'end', play: false },
    labels: ['True altitude', '1013.25 hPa'],
    b: `<p>On <b>standard</b> the A321neo flies FL150. It follows the same kind of pressure surface and also comes down towards the low: in the south FL150 is only about <b><span data-v="truS"></span></b> above the sea.</p>
<p>Other aircraft on standard sink in the same way, so <b>vertical separation between flight levels stays</b>. The danger is the ground: the margin to the terrain gets smaller. That is why ATC raises the lowest usable flight level when the QNH is low.</p>`,
    acts: [['eset:std', 'Standard'], ['eset:qzh', 'QNH Zürich'], ['view:side', 'From the side'], ['tab:err', 'Open Errors']],
    x: 'All aircraft on 1013.25 share the same pressure error → separation between flight levels is kept. Terrain clearance is not: low QNH means flight levels are lower above the ground.',
    q: { q: 'Two aircraft fly at FL150 and FL160 into an area of low pressure. What happens to the vertical distance between them?', a: ['It stays about 1,000 ft', 'It becomes smaller', 'It becomes larger', 'It becomes zero at the centre of the low'], c: 0, why: 'Both follow pressure surfaces that sink by about the same amount, so the distance between them stays about the same.' } },
  { t: 'Cold air: the altimeter over-reads', s: '4 % per 10 °C below ISA',
    set: { mode: 'err', sit: 'icy', eset: 'loc', lvl: 15000, view: 'peak', t: 'end', play: false },
    labels: ['True altitude', 'Indicated'],
    b: `<p>The altimeter is calibrated for the <b>standard atmosphere</b>. Cold air is denser, the pressure falls faster with height, and the pressure surfaces lie <b>closer together</b>.</p>
<p>So in cold air the aircraft is <b>lower than indicated</b>, about <b>4 % of the height for every 10 °C below ISA</b>. At 15,000 ft and ISA −20 °C that is about <b><span data-v="cold"></span></b>, even with the correct local QNH.</p>`,
    acts: [['dev:-20', 'ISA −20'], ['dev:-10', 'ISA −10'], ['dev:0', 'ISA'], ['dev:15', 'ISA +15']],
    x: 'Colder than ISA → altimeter over-reads → true altitude lower than indicated. Warmer than ISA → true altitude higher. Rule of thumb: 4 % per 10 °C (4 ft per 1,000 ft per °C), counted from the height of the altimeter setting source.',
    q: { q: 'An aircraft flies at an indicated 10,000 ft with the QNH of a sea-level aerodrome set. The temperature is ISA −10 °C. The true altitude is about:', a: ['9,600 ft', '10,400 ft', '10,000 ft', '9,000 ft'], c: 0, why: '4 % per 10 °C: 10,000 ft × 4 % = 400 ft lower, so about 9,600 ft.' } },
  { t: 'Low and cold over the Alps', s: 'Both errors together',
    set: { mode: 'err', sit: 'cold', eset: 'std', lvl: 15000, view: 'peak', t: 0, play: true },
    labels: ['True altitude', 'Indicated'],
    b: `<p>Now both errors add up: a low in the south <b>and</b> cold air, ISA −20 °C. The A321neo holds FL150 over the Alps, where the highest peaks near the track reach about 13,400 ft.</p>
<p>The altimeter never changes, yet the aircraft sinks to <b><span data-v="minTrue"></span></b> and <b><span data-v="clr"></span></b>. This is how aircraft have flown into mountains with everything “normal” on the instruments.</p>`,
    acts: [['at:start', 'From the start'], ['at:low', 'Lowest point'], ['view:all', '3D view'], ['sit:isa', 'Standard day']],
    x: '“From high to low or from hot to cold, look out below.” Both errors add up and grow with height above the reference.',
    q: { q: 'In which situation is the true altitude lowest for the same indicated altitude?', a: ['Flying into low pressure in air colder than ISA', 'Flying into high pressure in air warmer than ISA', 'Flying into low pressure in air warmer than ISA', 'Flying into high pressure in air colder than ISA'], c: 0, why: 'Lower pressure and colder air both make the altimeter over-read, so together the aircraft is lowest.' } },
  { t: 'Updating the QNH', s: 'Removes the pressure error only',
    set: { mode: 'err', sit: 'cold', eset: 'loc', lvl: 15000, view: 'side', t: 'end', play: false },
    labels: ['True altitude', 'Indicated'],
    b: `<p>Below the transition altitude the crew sets the <b>local or regional QNH</b> given by ATC. That removes the error from the pressure change.</p>
<p>The <b>temperature error stays</b>: with ISA −20 °C the aircraft is still about <b><span data-v="cold"></span></b> below the indicated altitude. Compare the three settings in the menu.</p>`,
    acts: [['eset:loc', 'Local QNH'], ['eset:qzh', 'QNH Zürich'], ['eset:std', 'Standard'], ['tab:err', 'Open Errors']],
    x: 'An up-to-date QNH removes the pressure error. The temperature error remains and must be corrected for minimum altitudes in cold weather.',
    q: { q: 'An aircraft flies with the correct local QNH in air 20 °C colder than ISA. Which statement is correct?', a: ['The altimeter over-reads because of the temperature', 'The altimeter reads correctly because the QNH is correct', 'The altimeter under-reads because of the temperature', 'The error is the same as with QFE set'], c: 0, why: 'QNH removes the pressure error only. Cold air still makes the altimeter over-read.' } },
  { t: 'Warm air and high pressure', s: 'Higher than indicated',
    set: { mode: 'err', sit: 'warm', eset: 'qzh', lvl: 15000, view: 'side', t: 'end', play: false },
    labels: ['True altitude', 'Indicated'],
    b: `<p>The other way round: from <b>low to high pressure</b> in <b>warm air</b> (ISA +15 °C), the pressure surface rises. The altimeter under-reads and the aircraft is <b>higher than indicated</b>, here about <b><span data-v="truS"></span></b> in the south.</p>
<p>This is the safe side for terrain, but it still matters: the aircraft is not where the altimeter says, for example on an approach.</p>`,
    acts: [['sit:warm', 'Warm, high'], ['sit:low', 'High to low'], ['view:side', 'From the side']],
    x: 'From low to high pressure or into warmer air: altimeter under-reads, true altitude higher than indicated.',
    q: { q: 'An aircraft flies at constant indicated altitude from warm into cold air. The true altitude:', a: ['Decreases', 'Increases', 'Stays the same', 'Increases only on standard setting'], c: 0, why: 'Colder air means the pressure surfaces are closer together, so the aircraft at the same indication is lower.' } },
  { t: 'Cold-temperature correction', s: 'Add it to minimum altitudes',
    set: { mode: 'err', sit: 'icy', eset: 'loc', lvl: 12000, view: 'side', tab: 'err', t: 'end', play: false },
    labels: ['True altitude', 'Indicated'],
    b: `<p>Minimum altitudes are calculated for the standard atmosphere. In cold weather the crew <b>adds a correction</b> to them, roughly <b>4 % of the height above the aerodrome for every 10 °C below ISA</b>:</p>
<ul><li>to the decision altitude or minimum descent altitude, step-down fixes and other minimum altitudes of the approach,</li><li>usually when the aerodrome temperature is 0 °C or below, or as the chart says,</li><li>ATC is told when corrected altitudes are flown. The altimeter setting itself is <b>not changed</b>.</li></ul>
<p>For 12,000 ft at ISA −20 °C the correction is about <b><span data-v="corr"></span></b>.</p>`,
    acts: [['dev:-20', 'ISA −20'], ['dev:-30', 'ISA −30'], ['tab:err', 'Open Errors']],
    x: 'Correction ≈ 4 % of the height above the altimeter setting source per 10 °C below ISA; added to minimum altitudes, DA/MDA. The QNH setting stays unchanged.',
    q: { q: 'Minimum altitude 12,000 ft, aerodrome elevation 1,000 ft, temperature ISA −20 °C. Using 4 % per 10 °C, the corrected minimum altitude is about:', a: ['12,900 ft', '12,000 ft', '11,100 ft', '13,900 ft'], c: 0, why: 'Height above the aerodrome 11,000 ft × 8 % = 880 ft, so about 12,900 ft.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'hoehenmesser', open: setupLesson, act, isActive: lesActive, after: lesAfter });
}
// Zahlen im Text
function lesAfter() {
  const qfe = qfeOf(S.qnh, ZRH.elev);
  $$('#lessons [data-v]').forEach(e => {
    const k = e.dataset.v; let v = '';
    if (k === 'qfe') v = hpaS(qfe);
    else if (k === 'dqfe') v = Math.round(S.qnh - qfe) + ' hPa';
    else if (k === 'dstd') v = ftS(-paOf(S.qnh));
    else if (k === 'fl') v = flS((S.alt + paOf(S.qnh)) / 100);
    else if (k === 'tl' && TR) v = flS(TR.tl);
    else if (k === 'layer' && TR) v = ftS(TR.tlAlt - TA);
    else if (k === 'fl80') v = ftS(altOfFL(80, S.tq));
    else if (ER) {
      const e2 = ER.pts[ER.pts.length - 1];
      if (k === 'truS') v = ftS(e2.tru);
      else if (k === 'cold') v = ftS(S.lvl * 0.004 * -S.dev) ;
      else if (k === 'minTrue') { const a = ER.hit != null ? errAt(ER.hit) : errAt(ER.minAt); v = ftS(a.tru) + ' true altitude'; }
      else if (k === 'clr') v = ER.hit != null ? 'flies into the mountain ' + nmS(ER.hit) + ' from Zürich' : 'passes the peaks with only ' + ftS(ER.minClr);
      else if (k === 'corr') v = ftS(coldCorr(S.lvl, S.dev, ZRH.elev)) + ' (above Zürich, 1,416 ft)';
    }
    if (e.textContent !== v) e.textContent = v;
  });
}
function applySit(k) { const s = SITS[k]; if (!s) return; for (const n of ['qN', 'qS', 'dev']) S[n] = s[n]; S.sit = k; }
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  if (s.sit) applySit(s.sit);
  for (const n of ['alt', 'qnh', 'set', 'dir', 'tq', 'eset', 'lvl']) if (s[n] !== undefined) S[n] = s[n];
  setMode(s.mode || 'dat', s.view);
  if (S.mode !== 'dat') { setTime(typeof s.t === 'string' ? tAt(s.t) : s.t || 0); S.play = s.play !== false && S.t < RUN - 0.05; }
  if (s.tab) Rahmen.show(s.tab);
  syncUi();
}
// Knöpfe: «tab:…», «view:…», «at:start|switch|low|end», «set:qfe|qnh|std», «alt:ft», «qnh:hPa», «dir:climb|desc»,
// «tq:hPa», «sit:…», «eset:std|qzh|loc», «lvl:ft», «dev:°C»
const NUMK = ['alt', 'qnh', 'tq', 'lvl', 'dev', 'qN', 'qS'];
const MODE_OF = { set: 'dat', alt: 'dat', qnh: 'dat', dir: 'trans', tq: 'trans', eset: 'err', lvl: 'err', dev: 'err', qN: 'err', qS: 'err' };
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'at') { if (S.mode === 'dat') return; setTime(v === 'start' ? 0 : v === 'switch' ? Math.max(0, tAt('switch') - 2) : tAt(v)); S.play = v === 'start' || v === 'switch'; syncUi(); return; }
  if (k === 'sit') { applySit(v); if (S.mode !== 'err') setMode('err'); else refresh(); setTime(0); S.play = true; syncUi(); return; }
  S[k] = NUMK.includes(k) ? +v : v;
  if (k === 'dev' || k === 'qN' || k === 'qS') S.sit = null;
  const m = MODE_OF[k] || S.mode;
  if (m !== S.mode) setMode(m); else refresh();
  if (m !== 'dat' && (k === 'dir' || k === 'tq')) { setTime(0); S.play = true; }
  if (m === 'err') { setTime(0); S.play = true; }
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v;
  if (k === 'at' || k === 'tab') return false;
  if (k === 'sit') return S.sit === v;
  if (NUMK.includes(k)) return Math.abs(S[k] - +v) < 1e-6 && S.mode === (MODE_OF[k] || S.mode);
  return S[k] === v;
}
