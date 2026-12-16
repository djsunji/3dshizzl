// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Lage, Uhrzeit, Ansicht, Kategorie und Zeitleiste ein.
// Inhalt nach EASA-Lernzielen 050.04.03 (Nebel, Dunst), 050.10.01 (Sichtmeldungen, RVR), 070 / 010 (Allwetterflugbetrieb, LVP),
// EASA Air OPS (CAT.OP.MPA.305 Anflugverbot, SPA.LVO), ICAO Annex 3 und Annex 14. Werte für Flugzeuge der Kategorie C.
const LESSONS = [
  { g: 'Fog over the Swiss Plateau' },
  { t: 'Reading the model', s: 'A sea of fog over the Plateau',
    set: { sc: 'rad', h: '09:30', view: 'above' },
    b: `<p>A December morning after a clear night: the Swiss Plateau lies under a sea of fog, the Alps shine in the sun. Zürich airport is down in the fog, on real terrain. The time line at the bottom right runs from 16:00 to 16:00 the next day: press play and watch the fog form in the evening and lift the next morning.</p>
<ul><li>The <b>Fog</b> tab switches between three kinds of fog and shows temperature, dew point and visibility over 24 hours.</li><li>The <b>Approach</b> tab flies an A321neo down the ILS to runway 14 in the fog you set.</li><li>The values top right are what the airport measures: visibility, RVR, ceiling and whether low visibility procedures are in force.</li></ul>`,
    acts: [['view:above', 'Swiss Plateau'], ['view:over', 'Overview'], ['view:rwy', 'On the runway'], ['tab:fog', 'Fog tab']],
    x: 'Fog is a cloud touching the ground. It forms when air is cooled to its dew point (or moisture is added) and the water vapour condenses on small particles.',
    q: { q: 'What has to happen for fog to form?', a: ['The air near the ground reaches its dew point', 'The dew point rises above 10 °C', 'The pressure falls quickly', 'The wind backs to the south'], c: 0, why: 'Fog forms when the air is saturated: its temperature falls to the dew point (or moisture is added).' } },
  { t: 'Fog, mist and visibility', s: 'FG below 1,000 m, BR from 1,000 to 5,000 m',
    set: { sc: 'rad', h: '20:00', view: 'rwy' },
    b: `<p>The same water droplets give mist or fog. Only the visibility decides:</p>
<ul><li><b>Mist (BR)</b>: visibility 1,000 to 5,000 m, relative humidity high (usually above 95 %).</li><li><b>Fog (FG)</b>: visibility below 1,000 m. Below 0 °C it is <b>freezing fog (FZFG)</b>: supercooled droplets freeze on the aircraft.</li><li><b>MIFG</b> shallow fog (less than 2 m deep), <b>BCFG</b> patches, <b>PRFG</b> part of the aerodrome.</li><li>Haze (HZ) is dry: dust or smoke, low humidity.</li></ul>`,
    acts: [['h:18:00', '18:00 clear'], ['h:20:00', '20:00 mist'], ['h:22:00', '22:00 fog'], ['h:04:00', '04:00 freezing fog']],
    x: 'BR: visibility 1,000–5,000 m with water droplets. FG: < 1,000 m. FZFG: fog with temperature below 0 °C. MIFG: below 2 m above ground. HZ: dry particles, visibility ≤ 5,000 m.',
    q: { q: 'The visibility is 800 m in water droplets at −2 °C. What does the METAR say?', a: ['FZFG', 'BR', 'FG', 'FZBR'], c: 0, why: 'Below 1,000 m it is fog; below 0 °C freezing fog. FZ is only used with FG, DZ and RA.' } },
  { t: 'Radiation fog forms', s: 'Clear sky, light wind, long night',
    set: { sc: 'rad', opt: { sky: 'clear', wind: 5, sp: 5 }, h: '21:00', view: 'over', play: true },
    b: `<p>On a clear night the ground radiates its heat into space. It cools the air above it: a <b>ground inversion</b> forms. When the temperature reaches the dew point, the water vapour condenses: first mist, then fog.</p>
<ul><li>It needs <b>clear sky</b>, <b>light wind</b> (about 2 to 8 kt), <b>moist air</b> (small spread) and a <b>long night</b>: autumn and winter.</li><li>It forms first in low ground: the Glatt valley, the rivers and lakes. Hills like the Lägern stay above it.</li><li>In the chart in the Fog tab the temperature falls to the dew point around 21:00. From then the fog grows deeper.</li></ul>`,
    acts: [['h:19:00', '19:00'], ['h:21:00', '21:00'], ['h:02:00', '02:00'], ['h:07:30', '07:30'], ['tab:fog', 'Chart']],
    x: 'Radiation fog: clear sky, light wind (2–8 kt), high humidity, long night. Forms over land at night, mostly autumn and winter, first in valleys and over wet ground. Never over the sea.',
    q: { q: 'Which conditions favour radiation fog?', a: ['Clear sky, wind 2–8 kt, small spread in the evening', 'Overcast, calm, large spread', 'Clear sky, wind 20 kt, dry air', 'Warm air flowing over a cold sea'], c: 0, why: 'The ground must cool strongly (clear sky), the air must be moist, and a little wind spreads the cooling upwards.' } },
  { t: 'Wind and cloud decide', s: 'Try it: no fog, shallow fog or stratus',
    set: { sc: 'rad', opt: { sky: 'clear', wind: 5, sp: 5 }, h: '09:00', view: 'over' },
    b: `<p>Change one condition at a time and look at the result at 09:00, after the long night. The chart in the Fog tab shows the whole night.</p>
<ul><li><b>Calm</b>: the cooling stays at the bottom. Only dew, hoar frost and <b>shallow fog</b> a few metres deep.</li><li><b>Light wind</b>: weak mixing spreads the cooling upwards: fog 100 to 200 m deep.</li><li><b>Strong wind</b>: the mixing is too strong, the ground air does not get cold enough. No fog; at most low stratus.</li><li><b>Cloudy</b>: the cloud sends heat back to the ground. The temperature hardly falls.</li><li>A <b>small spread</b> at sunset (2 °C) means early, thick fog; a large one (9 °C) at most mist.</li></ul>`,
    acts: [['o:wind:0', 'Calm'], ['o:wind:5', 'Wind 5 kt'], ['o:wind:12', 'Wind 12 kt'], ['o:sky:cloud', 'Cloudy'], ['o:sky:clear', 'Clear'], ['o:sp:2', 'Spread 2 °C'], ['o:sp:9', 'Spread 9 °C'], ['o:sp:5', 'Spread 5 °C']],
    x: 'Calm: dew, frost, shallow fog. 2–8 kt: radiation fog. Above about 10 kt: turbulent mixing, no fog, possibly low stratus. Cloud cover reduces the night cooling.',
    q: { q: 'A clear night, dew point close to the temperature, but the wind is 15 kt. What is most likely?', a: ['No fog; low stratus may form', 'Thick radiation fog', 'Shallow fog only', 'Advection fog'], c: 0, why: 'Strong wind mixes the cooled air with warmer air above. The air near the ground does not reach its dew point, but low stratus can form higher up.' } },
  { t: 'The fog lifts', s: 'After sunrise: stratus, then clear',
    set: { sc: 'rad', opt: { sky: 'clear', wind: 5, sp: 5 }, h: '10:00', view: 'side' },
    b: `<p>After sunrise the sun warms the ground through the fog. The air at the bottom becomes warmer than its dew point and the droplets evaporate <b>from below</b>.</p>
<ul><li>The fog <b>lifts</b>: it becomes a layer of low stratus with a rising base. Under it the visibility improves quickly.</li><li>Then the stratus thins and dissolves, here around noon.</li><li>With very moist air (spread 2 °C) the fog is so deep that the winter sun is not strong enough: it only lifts into stratus that stays all day.</li></ul>`,
    acts: [['h:09:00', '09:00'], ['h:10:30', '10:30'], ['h:11:15', '11:15'], ['h:11:45', '11:45'], ['h:13:00', '13:00'], ['o:sp:2', 'Moist: spread 2 °C'], ['o:sp:5', 'Spread 5 °C']],
    x: 'Radiation fog dissipates from below when the sun heats the ground: it lifts into low stratus, then evaporates. Stronger wind (mixing) also helps. In winter thick fog may persist all day.',
    q: { q: 'How does radiation fog usually clear in the morning?', a: ['It lifts into low stratus, which then dissolves', 'It drifts away with the wind', 'It turns into rain', 'It sinks to the ground as dew'], c: 0, why: 'The sun warms the ground, the lowest air becomes unsaturated first: the fog base rises and the fog becomes stratus.' } },
  { t: 'Hochnebel: low stratus', s: 'Grey below, sun above',
    set: { sc: 'hoch', h: '10:00', view: 'above' },
    b: `<p>In winter high pressure, cold air collects on the Swiss Plateau between the Jura and the Alps. Above it, sinking air is warm and dry: a <b>subsidence inversion</b>. Under the inversion a layer of stratus forms, often for days or weeks.</p>
<ul><li>Base here 600 to 1,100 ft above Zürich, top about 3,800 ft above sea level. Above it the sky is blue and the Alps shine in the sun.</li><li>The <b>Bise</b>, a north-east wind, often blows under it and keeps it going.</li><li>It is not fog at Zürich, but the hills reach into it: on the Uetliberg it is fog.</li><li>It ends when a front or the föhn mixes out the cold air.</li></ul>`,
    acts: [['view:above', 'From above'], ['view:over', 'Overview'], ['view:rwy', 'On the runway'], ['tab:fog', 'Temperature profile']],
    x: 'Hochnebel: stratus under a subsidence inversion in an anticyclone, typical October to February on the Swiss Plateau, tops usually 800–1,500 m above sea level. Little diurnal change in winter.',
    q: { q: 'What keeps the stratus layer under the inversion?', a: ['Warm, dry air above the inversion stops the moist air from rising', 'Strong solar heating at the top of the cloud', 'Rain falling from the stratus', 'A cold front passing every day'], c: 0, why: 'In the inversion the temperature rises with height. The air below cannot rise through it, so moisture and cloud stay trapped underneath.' } },
  { t: 'Advection fog', s: 'Mild moist air over a cold surface',
    set: { sc: 'adv', h: '22:00', view: 'over' },
    b: `<p><b>Advection fog</b> forms when warm, moist air moves over a cold surface and is cooled from below to its dew point. Here mild air from the south-west flows over the snow-covered Swiss Plateau.</p>
<ul><li>It needs wind to bring the air (often 5 to 15 kt), unlike radiation fog.</li><li>It can form <b>at any time of day</b>, and the winter sun does not clear it. Here it lasts until the wind turns north-west and brings drier air.</li><li>At sea it is the classic fog over cold currents: sea fog.</li></ul>`,
    acts: [['h:16:30', '16:30'], ['h:22:00', '22:00'], ['h:10:00', '10:00 still fog'], ['h:12:30', '12:30 wind turns'], ['h:14:00', '14:00']],
    x: 'Advection fog: warm moist air over a colder surface (sea, snow, cold ground). Can form day or night, with winds up to about 15 kt, and covers large areas. Ends with a change of air mass.',
    q: { q: 'Which statement about advection fog is correct?', a: ['It can form by day and with moderate wind', 'It needs calm wind and a clear night', 'It always clears after sunrise', 'It forms only over mountains'], c: 0, why: 'The cooling comes from the cold surface under the moving air, not from the night sky. So it forms in wind and at any time of day.' } },

  { g: 'Low visibility operations' },
  { t: 'Runway visual range', s: 'TDZ, MID and END',
    set: { sc: 'rad', opt: { sky: 'clear', wind: 5, sp: 5 }, h: '06:00', view: 'rwy' },
    b: `<p>The <b>runway visual range (RVR)</b> is the distance over which a pilot on the centreline can see the runway lights or markings. Instruments beside the runway measure it at three points: <b>touchdown zone (TDZ)</b>, <b>mid-point (MID)</b> and <b>stop end (END)</b>.</p>
<ul><li>Fog is patchy: the three values often differ. ATC passes all three, the METAR only the touchdown zone: <b>R14/0275N</b>.</li><li>Bright lights are seen farther than objects, so the RVR is usually higher than the visibility, at night even more.</li><li>Reported in steps: 25 m below 400 m, 50 m up to 800 m, 100 m above. <b>M0050</b> below 50 m, <b>P2000</b> above 2,000 m.</li></ul>`,
    acts: [['view:rwy', 'On the runway'], ['view:over', 'Overview'], ['h:22:00', '22:00'], ['h:06:00', '06:00'], ['h:10:15', '10:15']],
    labels: ['RVR'],
    x: 'RVR is measured by transmissometers or forward-scatter meters at TDZ, MID and END. It is reported when the visibility or the RVR is below 1,500 m. METAR: TDZ only; tendency U/D/N over the last 10 minutes.',
    q: { q: 'Why is the RVR often higher than the reported visibility?', a: ['Runway lights are bright and can be seen farther than unlit objects', 'RVR is measured higher above the ground', 'RVR is always rounded up', 'RVR is measured only at night'], c: 0, why: 'The RVR is based on seeing the high-intensity runway lights; the visibility on seeing dark objects against the sky.' } },
  { t: 'Low visibility procedures', s: 'Protecting the ILS',
    set: { sc: 'rad', opt: { sky: 'clear', wind: 5, sp: 5 }, h: '02:00', view: 'over', areas: true },
    b: `<p>When the RVR falls below about <b>550 m</b> or the ceiling below <b>200 ft</b>, the airport puts <b>low visibility procedures (LVP)</b> in force. They are needed for CAT II and III approaches and for take-offs in low visibility.</p>
<ul><li>The <b>ILS critical and sensitive areas</b> are kept clear: an aircraft or vehicle there can bend the localizer or glide path beam.</li><li>Aircraft hold at the CAT II/III holding points, farther from the runway, and vehicle traffic is limited.</li><li>Arrivals are spaced farther apart: Zürich's capacity drops sharply.</li><li>Preparation starts earlier, at about 800 m RVR or 300 ft ceiling.</li></ul>`,
    acts: [['areas:1', 'Show the ILS areas'], ['areas:0', 'Hide them'], ['h:20:30', '20:30 no LVP'], ['h:22:00', '22:00 preparing'], ['h:02:00', '02:00 in force']],
    labels: ['ILS critical'],
    x: 'LVP: aerodrome procedures for CAT II/III and LVTO, typically from RVR < 550 m and/or ceiling < 200 ft. Critical area: no vehicles or aircraft during ILS operations. Sensitive area: controlled during LVP.',
    q: { q: 'Why are the ILS critical and sensitive areas protected under LVP?', a: ['Vehicles and aircraft there can disturb the localizer and glide path signals', 'They are where the RVR instruments stand', 'The fog is thickest there', 'Aircraft must hold there before take-off'], c: 0, why: 'Metal objects reflect the ILS signals. In an automatic approach to low minima even a small beam bend is dangerous.' } },
  { t: 'Approach ban', s: 'The RVR decides at 1,000 ft',
    set: { sc: 'rad', opt: { sky: 'clear', wind: 5, sp: 5 }, h: '06:00', view: 'side', cat: 1, mode: 'app', play: true },
    b: `<p>Before the approach the crew compares the reported RVR with the minimum. If it is below, the approach must not be continued <b>below 1,000 ft above the aerodrome</b> (or into the final approach segment): the <b>approach ban</b>.</p>
<ul><li>Here CAT I needs 550 m, the TDZ RVR is lower: the A321neo goes around at 1,000 ft.</li><li>Once below 1,000 ft, the approach may be continued to the minimum even if the RVR then drops.</li><li>For CAT II and III the TDZ RVR is controlling; the MID and END RVR must also be at least 125 m and 75 m.</li></ul>`,
    acts: [['cat:1', 'CAT I'], ['cat:2', 'CAT II'], ['cat:3', 'CAT IIIA'], ['fly:1', 'Fly again'], ['tab:approach', 'Approach tab']],
    x: 'Approach ban (EASA CAT.OP.MPA.305): if the reported RVR/visibility is below the minimum, do not continue below 1,000 ft AAL. If it drops after passing 1,000 ft, the approach may be continued to DA/DH.',
    q: { q: 'At 1,500 ft the tower reports TDZ RVR 250 m. You plan a CAT II approach. What do you do?', a: ['Do not descend below 1,000 ft above the aerodrome', 'Continue to the DH and look', 'Continue: CAT II needs 200 m', 'Ask for the MID RVR and continue if it is higher'], c: 0, why: 'CAT II needs 300 m. With 250 m the approach ban applies: no further than 1,000 ft above the aerodrome.' } },
  { t: 'CAT II', s: 'DH 100 ft on the radio altimeter',
    set: { sc: 'rad', opt: { sky: 'clear', wind: 5, sp: 5 }, h: '04:00', view: 'cock', cat: 2, mode: 'app', play: true },
    b: `<p><b>CAT II</b>: decision height (DH) <b>100 ft</b>, RVR at least <b>300 m</b>. The DH is read on the <b>radio altimeter</b>, so the terrain before the threshold must be flat and surveyed.</p>
<ul><li>At the DH the pilots need a segment of at least <b>three consecutive lights</b>: approach lights, touchdown zone or centreline. Otherwise go around.</li><li>The crew, the aircraft, the operator and the runway must be approved for CAT II.</li><li>Watch from the cockpit: the lights appear out of the fog only in the last seconds.</li></ul>`,
    acts: [['fly:1', 'Fly again'], ['view:cock', 'Cockpit'], ['view:side', 'From the side'], ['h:04:00', 'RVR 300 m'], ['h:22:00', 'RVR 700 m']],
    x: 'CAT II (EASA): DH below 200 ft but not below 100 ft, RVR ≥ 300 m. DH by radio altimeter. Visual reference: a segment of at least 3 consecutive lights of the approach, TDZ or centreline lights, or a combination.',
    q: { q: 'What is the minimum RVR for a CAT II approach?', a: ['300 m', '550 m', '200 m', '175 m'], c: 0, why: 'CAT II: DH 100 ft and RVR 300 m.' } },
  { t: 'CAT III and autoland', s: 'IIIA with DH, IIIB without',
    set: { sc: 'rad', opt: { sky: 'clear', wind: 5, sp: 5 }, h: '08:00', view: 'cock', cat: 3, mode: 'app', play: true },
    b: `<p>In <b>CAT III</b> the autopilot lands the aircraft (<b>autoland</b>). The pilots only check that the landing will be safe.</p>
<ul><li><b>CAT IIIA</b>: DH below 100 ft (here 50 ft), RVR at least <b>175 m</b>. Needs a <b>fail-passive</b> autoland: after a failure it disconnects without disturbing the flight path, and the pilots go around.</li><li><b>CAT IIIB</b>: DH below 50 ft or <b>no DH</b>, RVR at least <b>75 m</b>. Needs a <b>fail-operational</b> system that still lands after one failure, and guidance on the rollout. The <b>alert height</b> (AH, here 100 ft) is the last point where a failure leads to a go-around.</li></ul>`,
    acts: [['cat:3', 'CAT IIIA'], ['cat:4', 'CAT IIIB'], ['fly:1', 'Fly again'], ['h:08:00', 'RVR 200 m'], ['view:side', 'From the side']],
    x: 'CAT IIIA: DH < 100 ft, RVR ≥ 175 m (older texts and question banks: 200 m), fail-passive. CAT IIIB: DH < 50 ft or no DH, RVR ≥ 75 m, fail-operational, rollout guidance. AH: alert height, usually 100 ft.',
    q: { q: 'What does "fail-operational" mean for an autoland system?', a: ['After one failure it can still complete the approach, flare and landing', 'After a failure it disconnects without moving the controls', 'It only works with two pilots', 'It can land without an ILS'], c: 0, why: 'Fail-operational: after a single failure the remaining system still lands. Fail-passive: a failure causes no significant out-of-trim, but the system no longer lands.' } },
  { t: 'The visual segment', s: 'What you see over the nose',
    set: { sc: 'rad', opt: { sky: 'clear', wind: 5, sp: 5 }, h: '10:15', view: 'side', cat: 2, seg: true },
    b: `<p>At the DH the pilot looks <b>down over the nose</b>. The cockpit cuts off the view about 20° below the aircraft axis: the ground close in front is hidden. Farther away the fog hides it.</p>
<ul><li>What is left between the two is the <b>visual segment</b>: the part of the ground (with its lights) the pilot can see.</li><li>Higher up the hidden part in front grows, so a low DH helps. Less RVR shortens the far end.</li><li>Here at 100 ft with RVR 400 m the segment is about 290 m. With RVR 300 m it shrinks to about 190 m: still enough for a few rows of lights.</li></ul>`,
    acts: [['seg:1', 'Show the segment'], ['cat:1', 'CAT I 200 ft'], ['cat:2', 'CAT II 100 ft'], ['cat:3', 'CAT IIIA 50 ft'], ['h:10:15', 'RVR 400 m'], ['h:04:00', 'RVR 300 m']],
    labels: ['Visual segment', 'DH'],
    x: 'Visual segment: ground length visible from the cockpit cut-off angle to the limit of the slant visual range. It depends on DH, RVR, cockpit cut-off angle and pitch attitude.',
    q: { q: 'What reduces the visual segment at the DH?', a: ['A higher DH and a lower RVR', 'A lower DH and a higher RVR', 'Brighter runway lights', 'A smaller cockpit cut-off angle'], c: 0, why: 'A higher eye hides more ground in front (cut-off), and a lower RVR shortens how far you see.' } },
  { t: 'Low visibility take-off', s: 'LVTO below 400 m',
    set: { sc: 'adv', h: '22:00', view: 'rwy' },
    b: `<p>A take-off with an RVR below <b>400 m</b> is a <b>low visibility take-off (LVTO)</b>. It needs LVP and an approval.</p>
<ul><li>The pilot must see enough runway centreline lights to keep straight: with approval down to <b>125 m</b>, with a guidance system down to <b>75 m</b>.</li><li>A <b>take-off alternate</b> is needed when the weather would not allow a return to the departure airport, within one hour (two engines) at one-engine-inoperative cruise speed.</li><li>Look from the runway: in this advection fog you see only a few centreline lights.</li></ul>`,
    acts: [['view:rwy', 'On the runway'], ['h:18:00', 'RVR 400 m'], ['h:02:00', 'RVR 325 m']],
    x: 'LVTO: take-off with RVR < 400 m, requires LVP. Minimum RVR typically 125 m (approval, centreline lights), 75 m with a guidance system. Take-off alternate within 1 h (twin) at single-engine cruise speed.',
    q: { q: 'When is a take-off a "low visibility take-off"?', a: ['When the RVR is below 400 m', 'When the visibility is below 1,500 m', 'When the ceiling is below 200 ft', 'When it is at night in fog'], c: 0, why: 'EASA: a take-off with an RVR below 400 m is an LVTO and requires LVP and approval.' } },
];
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'nebel', open: setupLesson, act, isActive: lesActive }); }
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = LESSONS.filter(l => !l.g)[k].set || {};
  if (s.sc) S.sc = s.sc;
  S.opt = Object.assign({}, FOG.DEF, s.opt || {});
  if (s.cat) S.cat = s.cat;
  S.areas = !!s.areas; S.seg = !!s.seg; updAreas();
  S.mode = 'day'; setMode(s.mode || 'day');
  if (s.h) setH(FOG.hOf(s.h)); else setH(S.h);
  if (S.mode === 'app') setTime(0);
  go(s.view || 'over'); S.play = !!s.play; syncUi();
}
// Knöpfe: «h:hh:mm», «sc:…», «o:wind:5», «view:…», «cat:n», «fly:1», «areas:0/1», «seg:0/1», «tab:…»
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'h') { if (S.mode === 'app') { setH(FOG.hOf(v)); setTime(0); S.play = true; } else { S.play = false; setH(FOG.hOf(v)); } syncUi(); return; }
  if (k === 'sc') { S.sc = v; setH(S.h); syncUi(); return; }
  if (k === 'o') { const [a, b] = v.split(':'); S.opt[a] = a === 'sky' ? b : +b; S.sc = 'rad'; setH(S.h); syncUi(); return; }
  if (k === 'cat') { S.cat = +v; DEC = decide(); updSegment(); if (S.mode === 'app') { setTime(0); S.play = true; } syncUi(); panels(); return; }
  if (k === 'fly') { setMode('app'); setTime(0); S.play = true; syncUi(); return; }
  if (k === 'areas') { S.areas = v === '1'; updAreas(); syncUi(); changed(); return; }
  if (k === 'seg') { S.seg = v === '1'; syncUi(); changed(); return; }
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v;
  if (k === 'h') return Math.abs(S.h - FOG.hOf(v)) < 0.01;
  if (k === 'cat') return S.cat === +v;
  if (k === 'o') { const [a, b] = v.split(':'); return String(S.opt[a]) === b && S.sc === 'rad'; }
  if (k === 'areas') return S.areas === (v === '1');
  if (k === 'seg') return S.seg === (v === '1');
  return false;
}
