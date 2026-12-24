// Lektionen: Watch · Try it · Exam tip · Question. «set» überschreibt BASE. Jahre und Winkel kommen aus 05-rechnen.js.
const BASE = { view: 'over', year: NOW, play: false, rw: '16', num: 'old', paint: 0, ring: true, norths: true, par: false, map: 'var', track: true, sites: true, site: 'ZRH' };
const mN = id => Math.round(magOf(RWS.find(r => r.id === id), NOW)), tN = id => Math.round(RWS.find(r => r.id === id).tt), vN = vT(varAt(ZRH, NOW));
const past = (id, lim) => { const r = RWS.find(q => q.id === id); return Math.ceil(yearPast(r.tt, ZRH, r.old, lim)); };
const vy = y => vT(varAt(ZRH, y)), kmA = y => Math.round(distKm(poleAt(y - 1), poleAt(y + 1)) / 2);
const Y16 = past('16', 5), Y14 = past('14', 5), Y10 = past('10', 5), OLDY = Math.max(Y0, 1950), wrap3 = a => String(a).padStart(3, '0') + '°';
const LIMY = { 16: Y16, 14: Y14, 10: Y10 };
const LESSONS = [
  { g: 'What the number says' },
  { t: 'Two digits from the compass', s: 'Magnetic direction, divided by ten', labels: ['Magnetic north'],
    set: { rw: '16', num: 'new' },
    b: `<p>A runway number is a <b>direction</b>. Take the magnetic direction of the runway, divide by ten and round.</p>
<p>The ring shows all 36 numbers. The white line is the runway. It points at <b>${wrap3(mN('16'))}</b> magnetic, so the number that fits is <b>${p2(numOf(magOf(RWS[2], NOW)))}</b>.</p>
<ul><li>Pick another runway and read its number on the ring.</li><li>Each number covers 10°, from 5° below to 5° above.</li></ul>`,
    acts: [['rw:10', 'Runway 09/27'], ['rw:14', 'Runway 13/31'], ['rw:16', 'Runway 15/33']],
    x: 'Runway designator = magnetic direction ÷ 10, rounded to the nearest whole number. 001° to 004° gives 36, not 00.',
    q: { q: 'A runway points at 273° magnetic. Its number is:', a: ['27', '28', '09', '273'], c: 0, why: '273 ÷ 10 = 27.3, rounded to 27.' } },
  { t: 'One runway, two numbers', s: 'The other end differs by 18', labels: ['A321neo'],
    set: { view: 'thr', rw: '10', num: 'new' },
    b: `<p>Every runway can be used from both ends. The directions differ by 180°, so the numbers differ by <b>18</b>: 09 at one end, 27 at the other.</p>
<ul><li>Look at the red sign beside the runway: it shows both ends.</li><li>ICAO writes two digits, so 9 becomes <b>09</b>. In the USA single digits are painted without the zero.</li></ul>`,
    acts: [['view:thr', 'Number on the runway'], ['view:sign', 'Sign'], ['view:over', 'From above']],
    x: 'Reciprocal designator: add or subtract 18. Runway 04 has 22 at the other end.',
    q: { q: 'Which number stands at the far end of runway 33?', a: ['15', '13', '51', '23'], c: 0, why: '33 − 18 = 15.' } },
  { t: 'Letters for parallel runways', s: 'L, C, R and a trick for four', labels: [],
    set: { rw: '14', num: 'new', par: true, ring: false, norths: false },
    b: `<p>Parallel runways have the same direction, so they get letters as seen by the landing pilot: <b>L</b>eft, <b>C</b>entre, <b>R</b>ight.</p>
<p>With four or more parallels, one group takes the nearest number and the other group the <b>next nearest</b>. So two different numbers can stand on parallel runways.</p>
<ul><li>The two outer runways are only imagined here. The real Zürich has three runways in three directions and needs no letters.</li><li>Berlin has 06L/24R and 06R/24L.</li></ul>`,
    acts: [['view:over', 'From above'], ['view:side', 'From the side'], ['par:0', 'The real runway'], ['par:1', 'Three parallels']],
    x: 'Seen from the other end, left and right swap: 06L is 24R.',
    q: { q: 'The other end of runway 06L is:', a: ['24R', '24L', '24C', '06R'], c: 0, why: 'The number changes by 18. Left becomes right, because the pilot now looks the other way.' } },
  { t: 'You fly the direction, not the number', s: 'The number is rounded', labels: ['A321neo'],
    set: { view: 'thr', rw: '14' },
    b: `<p>The number is only a name. On runway 14 the compass system shows about <b>${wrap3(mN('14'))}</b>, not 140°.</p>
<p>On line-up pilots compare the heading with the <b>published runway track</b> and the sign. That way they notice a wrong runway.</p>
<ul><li>Watch the dial at the top right: the runway points at the real magnetic direction.</li></ul>`,
    acts: [['rw:10', 'Runway 10'], ['rw:14', 'Runway 14'], ['rw:16', 'Runway 16']],
    x: 'Use the runway track (QFU) from the chart for heading checks and crosswind. The number can be several degrees off.',
    q: { q: 'On line-up you check the heading against:', a: ['The runway track on the chart', 'The runway number times ten', 'The true direction of the runway', 'The wind direction'], c: 0, why: 'The number is rounded and may also be out of date. The chart gives the exact magnetic track.' } },
  { g: 'Two norths' },
  { t: 'True north and magnetic north', s: 'Variation is the angle between them', labels: ['Variation'],
    set: { rw: '16' },
    b: `<p><b>Green</b> points to the geographic pole and never moves. <b>Orange</b> points where a compass points. The yellow angle between them is the <b>variation</b>, now ${vN} at Zürich.</p>
<p>The concrete lies still at <b>${wrap3(tN('16'))}</b> true. Magnetic = true minus easterly variation, so <b>${wrap3(mN('16'))}</b>.</p>
<ul><li>Move the year and watch the ring turn under the fixed runway.</li></ul>`,
    acts: [['year:' + OLDY, String(OLDY)], ['year:1990', '1990'], ['year:' + NOW, String(NOW)], ['play:1', 'Let the years run']],
    x: '«Variation east, magnetic least. Variation west, magnetic best.»',
    q: { q: 'Runway 155° true, variation 4° east. The magnetic direction is:', a: ['151°', '159°', '155°', '335°'], c: 0, why: 'East is least: 155° − 4° = 151°.' } },
  { t: 'Iron that flows', s: 'Where the magnetic field comes from', labels: ['Outer core', 'Mantle', 'Inner core'],
    set: { view: 'core' },
    b: `<p>Below 2,900 km the Earth is <b>liquid iron</b>. It is hot, conducts electricity and flows. This works like a dynamo and makes the magnetic field.</p>
<p>The flow changes, so the field changes too. Nobody can stop it or predict it for long.</p>
<ul><li>The solid inner core sits in the middle.</li><li>The blue lines sketch the field outside.</li></ul>`,
    acts: [['view:core', 'Inside'], ['view:world', 'From outside']],
    x: 'The slow change of variation over the years is called secular change. Charts print the variation with its year and its annual change.',
    q: { q: 'What causes the slow change of variation?', a: ['Flow in the liquid outer core', 'Movement of the continents', 'The seasons', 'Iron in the runway'], c: 0, why: 'The field is made in the liquid outer core. Its flow changes over years.' } },
  { t: 'The pole that walks', s: 'From Canada towards Siberia', labels: ['Magnetic pole', 'Geographic pole'],
    set: { view: 'pole', year: Y0, play: true },
    b: `<p>At the <b>magnetic pole</b> the field points straight down. In 1831 James Clark Ross found it in northern Canada. Since then it has crossed the Arctic Ocean.</p>
<ul><li>Around 1950 it moved about <b>${kmA(1950)} km</b> a year, around 2005 about <b>${kmA(2005)} km</b>.</li><li>Now it has slowed to about <b>${kmA(2026)} km</b> a year. Scientists have never observed this before.</li></ul>`,
    acts: [['year:' + Y0, String(Y0)], ['year:1980', '1980'], ['year:2005', '2005'], ['play:1', 'Let it walk']],
    x: 'The magnetic poles are not the geographic poles and not opposite each other. Their position changes every year.',
    q: { q: 'In which direction has the northern magnetic pole moved in recent decades?', a: ['From Canada towards Siberia', 'From Siberia towards Canada', 'Towards the equator', 'It has not moved'], c: 0, why: 'It left Arctic Canada, passed close to the geographic pole and moves on towards Siberia.' } },
  { t: 'Lines that sweep over Europe', s: 'Isogonals and the agonic line', labels: ['Zürich', 'Shannon', 'Berlin'],
    set: { view: 'europe', year: OLDY, play: true },
    b: `<p>Each line joins places with the same variation: an <b>isogonal</b>. Blue is west, orange is east. The white line has variation zero: the <b>agonic line</b>.</p>
<p>In ${OLDY} Zürich had <b>${vy(OLDY)}</b>. The lines have moved west across Europe, and now it has <b>${vN}</b>.</p>
<ul><li>Stop the years when the white line crosses Zürich.</li></ul>`,
    acts: [['year:' + OLDY, String(OLDY)], ['year:' + Math.round(yearZero()), 'Zero at Zürich'], ['year:' + NOW, String(NOW)], ['play:1', 'Let the years run']],
    x: 'Isogonal: line of equal variation. Agonic line: line of zero variation.',
    q: { q: 'What is the agonic line?', a: ['The line of zero variation', 'The line of zero dip', 'The line of equal field strength', 'The shortest line to the pole'], c: 0, why: 'On the agonic line true north and magnetic north have the same direction.' } },
  { t: 'Not the same everywhere', s: 'Some airports drift faster', labels: [],
    set: { view: 'world', site: 'LGB' },
    b: `<p>The field does not turn as one piece. Each place has its own variation and its own speed of change.</p>
<ul><li>Tap a place and look at its value at the top right.</li><li>At Zürich the variation grows to the east. At Long Beach it is easterly and <b>shrinks</b>, so there the runway number went <b>up</b>, from 07/25 to 08/26.</li></ul>`,
    acts: [['site:ZRH', 'Zürich'], ['site:SNN', 'Shannon'], ['site:LGB', 'Long Beach'], ['tab:world', 'See the curves']],
    x: 'Variation moving east lowers the magnetic direction. Variation moving west raises it.',
    q: { q: 'Easterly variation at an airport gets smaller. The magnetic direction of its runway:', a: ['Increases', 'Decreases', 'Stays the same', 'Turns by 180°'], c: 0, why: 'Magnetic = true − easterly variation. A smaller value to subtract leaves a larger direction.' } },
  { g: 'The numbers at Zürich' },
  { t: 'When the numbers fitted', s: 'Runway 16 in ' + OLDY, labels: ['Variation'],
    set: { rw: '16', year: OLDY },
    b: `<p>In ${OLDY} the variation at Zürich was <b>${vy(OLDY)}</b>. The runway pointed at <b>${m1(magOf(RWS[2], OLDY))}</b> magnetic, and <b>16</b> was right.</p>
<p>Nobody has moved the concrete since. Only the ring has turned.</p>
<ul><li>Let the years run: the line leaves field 16 and enters field 15.</li><li>Red marks the painted number, green the number that fits.</li></ul>`,
    acts: [['year:' + OLDY, String(OLDY)], ['play:1', 'Let the years run'], ['rw:14', 'Runway 14'], ['rw:10', 'Runway 10']],
    x: 'The runway keeps its true direction. Its magnetic direction changes with the variation.',
    q: { q: 'Variation changes by 6° to the east. What happens to the true direction of a runway?', a: ['Nothing', 'It grows by 6°', 'It falls by 6°', 'It falls by 12°'], c: 0, why: 'True direction refers to the geographic pole, which stays where it is.' } },
  { t: 'More than five degrees off', s: 'All three numbers are out of date', labels: [],
    set: { rw: '14', year: Math.min(NOW, Y14) },
    b: `<p>A number fits up to <b>5°</b> either side. In this model runway 16 passed that limit around <b>${Y16}</b>, runway 10 around <b>${Y10}</b> and runway 14 around <b>${Y14}</b>.</p>
<p>An airport does not repaint on that day. It may ask the authority for time. Zürich got such an exception, with the duty to rename all three.</p>
<ul><li>Open the curves: the red band starts at 5°.</li></ul>`,
    acts: [['lim:16', '16 passes 5°'], ['lim:10', '10 passes 5°'], ['lim:14', '14 passes 5°'], ['tab:runway', 'See the curves']],
    x: 'EU rule: the number is the whole number nearest to one tenth of the magnetic direction. That allows a difference of up to 5°.',
    q: { q: 'Runway 14 has a magnetic direction of 134°. What is true?', a: ['The number 13 would fit', 'The number 14 still fits', 'The number 15 would fit', 'The runway must be rebuilt'], c: 0, why: '134 ÷ 10 = 13.4, rounded to 13.' } },
  { t: 'New paint', s: 'From 16 to 15', labels: ['Painting crew'],
    set: { view: 'thr', rw: '16' },
    b: `<p>In January 2024 the Swiss authority approved the new names: <b>09/27, 13/31 and 15/33</b>. The change was planned for 2026. Newspapers now report 2027 at the earliest.</p>
<ul><li>Start the crew: first the old number is ground off, then the new one is painted.</li><li>A pale trace of an old number can stay visible for years.</li></ul>`,
    acts: [['paint:run', 'Start the crew'], ['num:old', 'Before'], ['num:new', 'After'], ['view:sign', 'The sign']],
    x: 'After a change, use the current chart and check NOTAM. The old name disappears from ATC, charts and databases on the same day.',
    q: { q: 'Which new names were approved for Zürich?', a: ['09/27, 13/31, 15/33', '11/29, 15/33, 17/35', '10/28, 13/31, 16/34', '09/27, 14/32, 15/33'], c: 0, why: 'The variation moved east, so each magnetic direction became smaller and each number falls by one.' } },
  { t: 'Not just a tin of paint', s: 'About 170 signs and every chart', labels: [],
    set: { view: 'sign', rw: '10' },
    b: `<p>At Zürich the approval lists about <b>170 taxiway signs</b>, 68 mandatory markings and some 4,000 m² of paint.</p>
<p>Charts, databases, ATC systems and checklists must change on the <b>same day</b>. This is why airports often wait for the next runway renovation.</p>
<ul><li>Switch the sign between today and the approved name.</li></ul>`,
    acts: [['num:old', 'Today'], ['num:new', 'Approved'], ['view:over', 'All runways']],
    x: 'Such changes take effect on an AIRAC date, so that charts and navigation databases change together.',
    q: { q: 'Why is a new runway name introduced on an AIRAC date?', a: ['Charts and databases change on the same day', 'The pole stands still on that day', 'Paint dries better', 'The runway is closed for a year'], c: 0, why: 'AIRAC gives fixed dates, 28 days apart, so that all users switch together.' } },
  { t: 'Others have done it', s: 'Berlin, Shannon, Cork, Long Beach', labels: ['Berlin', 'Shannon', 'Cork'],
    set: { view: 'europe', site: 'BER' },
    b: `<p>Berlin changed 07/25 to <b>06/24</b> in October 2024, Shannon 06/24 to <b>05/23</b> in April 2026, Cork 17/35 to <b>16/34</b> in April 2018.</p>
<p>Amsterdam Schiphol went another way: its authority allows it to wait until <b>2030</b>.</p>
<ul><li>Tap an airport to see its variation.</li></ul>`,
    acts: [['site:BER', 'Berlin'], ['site:SNN', 'Shannon'], ['site:ORK', 'Cork'], ['site:LGB', 'Long Beach']],
    x: 'In Europe variation moves to the east, so runway numbers usually go down.',
    q: { q: 'Why did the numbers at Berlin, Shannon and Cork all go down?', a: ['Variation there moved to the east', 'Variation there moved to the west', 'The runways were rebuilt', 'The geographic pole moved'], c: 0, why: 'More easterly (or less westerly) variation makes the magnetic direction smaller.' } },
  { g: 'What it means for you' },
  { t: 'The ILS does not turn', s: 'The beam stays, the printed course changes', labels: ['A321neo'],
    set: { view: 'thr', rw: '14', num: 'new' },
    b: `<p>The localizer antenna stands on the runway centreline. Its beam follows the <b>concrete</b>, so it never drifts. Only the magnetic course printed on the chart must be updated.</p>
<p>A <b>VOR</b> is different: its radial 360 is set to magnetic north when it is adjusted. With the years its radials no longer match, and it must be realigned.</p>
<ul><li>In the USA the stored variation of an airport is changed when it is more than 3° out, that of a VOR at more than 5°.</li></ul>`,
    acts: [['view:thr', 'Along the runway'], ['view:over', 'From above']],
    x: 'ILS: fixed to the runway. VOR radials: magnetic, valid for the variation at the last alignment.',
    q: { q: 'Variation changes by 3°. What happens to the localizer beam?', a: ['It stays on the centreline', 'It turns by 3°', 'It turns by 6°', 'It switches off'], c: 0, why: 'The antenna stands still. Only the published magnetic course changes.' } },
  { t: 'Wind and runway in the same north', s: 'Printed is true, spoken is magnetic', labels: ['Variation'],
    set: { rw: '16' },
    b: `<p>METAR and TAF give the wind in degrees <b>true</b>. Tower and ATIS give it <b>magnetic</b>, just like the runway.</p>
<ul><li>At Zürich the difference is only ${vN}. In Alaska or northern Canada it can be 15° or more and change the crosswind noticeably.</li><li>Convert the METAR wind first, then compare it with the runway track.</li></ul>`,
    acts: [['norths:1', 'Show both norths'], ['norths:0', 'Hide them']],
    x: '«If you read it, it’s true. If you hear it, it’s magnetic.»',
    q: { q: 'METAR wind 180° at 20 kt, variation 10° east. The magnetic wind direction is:', a: ['170°', '190°', '180°', '010°'], c: 0, why: 'East is least: 180° − 10° = 170° magnetic.' } },
  { t: 'Where the compass gives up', s: 'Runways in degrees true', labels: ['Magnetic pole', 'Geographic pole'],
    set: { view: 'pole', year: NOW },
    b: `<p>Close to the magnetic pole the isogonals crowd together. A runway there would need a new number every few years, and compasses hardly work.</p>
<p>In Canada's <b>Northern Domestic Airspace</b> runway directions therefore refer to <b>true north</b>.</p>
<ul><li>Follow the lines: they run into both poles.</li></ul>`,
    acts: [['year:1980', '1980'], ['year:' + NOW, String(NOW)], ['view:world', 'Whole globe']],
    x: 'Northern Domestic Airspace (Canada): runway directions, tracks and headings in degrees true.',
    q: { q: 'Runway numbers in Canada’s far north refer to:', a: ['True north', 'Magnetic north', 'Grid north of Greenwich', 'The prevailing wind'], c: 0, why: 'The compass is unreliable there and variation changes quickly.' } },
  { t: 'An end to repainting?', s: 'The idea of true north for all', labels: ['Variation'],
    set: { rw: '16', norths: true },
    b: `<p>Modern aircraft find true north by themselves and only <b>calculate</b> the magnetic heading. So ICAO studies a change of all aviation to true north.</p>
<p>Runway 16 at Zürich lies at <b>${wrap3(tN('16'))}</b> true, right between 15 and 16. Numbers based on true north would never need new paint.</p>
<ul><li>No date is fixed. The change will take several years.</li><li>Until then the magnetic number counts.</li></ul>`,
    acts: [['play:1', 'Let the years run'], ['year:' + NOW, String(NOW)]],
    x: 'Runway designators are magnetic, except in areas that officially use true directions.',
    q: { q: 'What would be the advantage of true north for runway numbers?', a: ['They would never go out of date', 'Runways would become shorter', 'Compasses would become exact', 'The wind would be easier to measure'], c: 0, why: 'The true direction of a runway does not change.' } },
];
function yearZero() { let a = Y0; for (let y = Y0; y < Y1; y++) if (varAt(ZRH, y) < 0 && varAt(ZRH, y + 1) >= 0) a = y + 0.5; return a; }
let LES = null;
function openLesson(k) { const s = Object.assign({}, BASE, LESSONS.filter(x => x.t)[k].set), v = s.view; delete s.view; crew = false; Object.assign(S, s); go(v); syncUi(); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'lim') { S.rw = v; go(S.view); S.year = LIMY[v]; S.play = false; } else if (k === 'view') go(v); else if (k === 'year') { S.year = clamp(+v, Y0, Y1); S.play = false; } else if (k === 'play') { S.year = Y0 < OLDY && S.view !== 'pole' ? OLDY : Y0; S.play = true; }
  else if (k === 'paint') { S.num = 'old'; S.paint = 0.001; crew = true; if (S.view !== 'thr') go('thr'); } else if (k === 'num') { crew = false; S.paint = 0; S.num = v; } else if (k === 'norths' || k === 'par') S[k] = v === '1';
  else if (k === 'rw') { S.rw = v; go(S.view, S.view === 'thr' || S.view === 'sign'); } else if (k === 'site') { S.site = v; if (S.mode === 'globe') { if (v === 'LGB') go('world'); else if (S.view !== 'europe') go('europe'); } } else S[k] = v;
  syncUi();
}
function isActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'year') return !S.play && Math.abs(S.year - v) < 0.3; if (k === 'lim') return !S.play && S.rw === v && Math.abs(S.year - LIMY[v]) < 0.3; if (k === 'play') return S.play; if (k === 'paint') return crew; if (k === 'norths' || k === 'par') return S[k] === (v === '1'); if (k === 'num') return !crew && S.num === v; return String(S[k]) === v; }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'runway-numbers', open: openLesson, act, isActive }); }
