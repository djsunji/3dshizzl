// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Wetter und Ansicht ein (alles andere fällt auf DEF zurück).
// Fakten: Wolkenatlas der WMO, Benson 1965 (Fairbanks), Bericht zu Eisnebel auf Flugplätzen 1966, UAF Geophysical Institute.
const LESSONS = [
  { g: 'Ice in the air' },
  { t: 'Two kinds of ice', s: 'Same cold, very different view', labels: ['22° halo', 'Sun dog'],
    set: { mode: 'field', k: 'dust', view: 'sun' },
    b: `<p>In deep cold the air near the ground can be full of ice, even without a cloud. There are <b>two kinds</b>.</p>
<p><b>Diamond dust</b> glitters and lets you see for kilometres. <b>Ice fog</b> is grey and can hide the runway.</p>
<ul><li>Switch between the two and look towards the sun.</li></ul>`,
    acts: [['k:dust', 'Diamond dust'], ['k:ice', 'Ice fog'], ['view:sun', 'Towards the sun'], ['view:tower', 'From the tower']],
    x: 'Diamond dust is falling ice. Ice fog is suspended ice.',
    q: { q: 'Which one is dangerous for your take-off visibility?', a: ['Ice fog', 'Diamond dust', 'Both in the same way', 'Neither'], c: 0, why: 'Ice fog can bring the visibility below 50 m. In diamond dust it is usually above 1 km.' } },
  { t: 'Diamond dust', s: 'Ice crystals from a clear sky', labels: ['Sun pillar', '22° halo'],
    set: { mode: 'field', k: 'dust', view: 'sun' },
    b: `<p>Small, flat ice crystals fall slowly <b>out of a clear sky</b>. They grow directly from water vapour.</p>
<ul><li>Size: about <b>100 µm</b>, like a grain of fine sand.</li><li>Typical below about <b>−10 °C</b>.</li><li>Halo, sun dogs and pillar show that the crystals are well formed.</li></ul>`,
    acts: [['view:sun', 'Towards the sun'], ['night:1', 'At night'], ['night:0', 'By day'], ['view:over', 'Overview']],
    x: 'Diamond dust counts as precipitation, although there is no cloud above.',
    q: { q: 'What is diamond dust?', a: ['Small ice crystals falling from a clear sky', 'Frozen drizzle from stratus', 'Snow lifted by the wind', 'Frozen exhaust droplets'], c: 0, why: 'The crystals grow from vapour in the cold air itself.' } },
  { t: 'Ice fog', s: 'Fog that people make', labels: ['Power plant', 'Chena River'],
    set: { mode: 'field', k: 'ice', view: 'town' },
    b: `<p>Ice fog is a dense suspension of <b>very small ice particles</b>, only 2 to 30 µm. They hang in the air and hardly fall.</p>
<p>Most of its water comes from <b>towns and airports</b>: exhaust, heating, open cooling water.</p>
<ul><li>Clear, calm, below about −30 °C.</li><li>Here: Fairbanks in Alaska at −42 °C.</li></ul>`,
    acts: [['view:town', 'Over the town'], ['view:over', 'Overview'], ['view:eye', 'On the runway']],
    x: 'Ice fog: tiny ice particles, high latitudes, clear and calm, below about −30 °C.',
    q: { q: 'Where is ice fog most likely?', a: ['In a cold valley with a town, clear and calm at −40 °C', 'Over a warm sea at +10 °C', 'On a windy coast at −5 °C', 'In front of a warm front at 0 °C'], c: 0, why: 'It needs deep cold, calm air and a source of water vapour.' } },
  { t: 'Why ice fog has no halo', s: 'Shape decides', labels: ['Ice fog particle', 'Diamond dust plate', '22°'],
    set: { mode: 'lab', lab: 'light' },
    b: `<p>Two pieces of ice in the same sunlight.</p>
<ul><li><b>Left:</b> a droplet that froze in seconds. It is rounded and sends light everywhere: grey.</li><li><b>Right:</b> a crystal that grew slowly. Its flat sides bend light by <b>22°</b>: a halo.</li></ul>`,
    acts: [['lab:light', 'Light and halo'], ['tab:field', 'See it at the airport']],
    x: 'Halo in clear cold air: diamond dust. No halo: ice fog.',
    q: { q: 'You see sun dogs, visibility is 7 km at −30 °C. What is in the air?', a: ['Diamond dust', 'Ice fog', 'Freezing fog', 'Smoke'], c: 0, why: 'Sun dogs need well-formed plates.' } },
  { t: 'Many small or few large', s: 'Why size rules visibility', labels: ['1,125 particles', '1 plate'],
    set: { mode: 'lab', lab: 'size', r: 5 },
    b: `<p>This cube holds 27 cm³ of air with <b>always the same mass of ice</b>.</p>
<ul><li>At 5 µm there are over 1,000 particles. Visibility: about 600 m.</li><li>At 50 µm there is one plate. Visibility: about 6 km.</li></ul>
<p>Ten times larger particles mean ten times more visibility.</p>`,
    acts: [['r:5', '5 µm'], ['r:15', '15 µm'], ['r:50', '50 µm'], ['view:tilt', 'At an angle']],
    x: 'For the same water content, smaller particles give lower visibility.',
    q: { q: 'Same ice content, but particles ten times smaller. What happens to visibility?', a: ['It becomes about ten times worse', 'It stays the same', 'It becomes ten times better', 'It becomes a little better'], c: 0, why: 'Many small particles block much more light than a few large ones.' } },
  { g: 'How ice fog forms' },
  { t: 'Cold air holds almost nothing', s: 'A tiny amount is enough', labels: ['Engines'],
    set: { mode: 'lab', lab: 'mix', t: -42 },
    b: `<p>Air at 20 °C can hold about 17 g of vapour in a cubic metre. At −40 °C it is only <b>about 0.1 g</b>.</p>
<p>So even a little extra water is too much: it must turn into droplets or ice.</p>
<ul><li>Change the temperature and watch the value “can hold”.</li></ul>`,
    acts: [['deg:-42', '−42 °C'], ['deg:-30', '−30 °C'], ['deg:-10', '−10 °C'], ['deg:0', '0 °C']],
    x: 'The colder the air, the less vapour it needs for saturation.',
    q: { q: 'Why is a small source of vapour enough at −40 °C?', a: ['The air can hold only about 0.1 g/m³', 'Water boils more easily', 'The air is always dry', 'Ice absorbs heat'], c: 0, why: 'The air is saturated almost at once.' } },
  { t: 'Warm exhaust meets cold air', s: 'Mixing makes the cloud', labels: ['Engines', 'APU'],
    set: { mode: 'lab', lab: 'mix', t: -42, view: 'tilt' },
    b: `<p>Burning <b>1 kg of jet fuel makes about 1.25 kg of water</b>. It leaves the engine as warm, invisible vapour.</p>
<p>While the exhaust mixes with the cold air, it cools. For a moment the mixture holds <b>more vapour than air can</b>: droplets form.</p>
<ul><li>Graph: the orange line is the exhaust cooling down. In the violet area there is too much vapour.</li><li>It is the same physics as a contrail, but on the ground.</li></ul>`,
    acts: [['deg:-42', '−42 °C'], ['deg:-34', '−34 °C'], ['deg:-20', '−20 °C']],
    x: 'Mixing of warm moist and cold air can cause saturation, as with contrails and steam fog.',
    q: { q: 'Which process turns the exhaust into fog?', a: ['Mixing with very cold air', 'Rising over a mountain', 'Cooling by the ground at night', 'Heating by the sun'], c: 0, why: 'The mixture reaches saturation although the cold air alone does not.' } },
  { t: 'The droplets freeze', s: 'Between −30 °C and −40 °C', labels: ['Engines'],
    set: { mode: 'lab', lab: 'mix', t: -34 },
    b: `<p>First come <b>water droplets</b>. What happens next depends on the temperature.</p>
<ul><li>Above about <b>−30 °C</b>: most evaporate again.</li><li>Around <b>−35 °C</b>: many freeze.</li><li>Near <b>−40 °C</b>: they freeze by themselves, without a nucleus.</li></ul>
<p>Ice evaporates more slowly than water. Frozen droplets stay in the air.</p>`,
    acts: [['deg:-25', '−25 °C'], ['deg:-34', '−34 °C'], ['deg:-42', '−42 °C']],
    x: 'Supercooled droplets freeze spontaneously near −40 °C.',
    q: { q: 'What happens to small droplets near −40 °C?', a: ['They freeze without any nucleus', 'They stay liquid', 'They evaporate at once', 'They grow to raindrops'], c: 0, why: 'This is spontaneous freezing.' } },
  { t: 'Where the water comes from', s: 'Fairbanks in numbers', labels: ['Power plant', 'Chena River'],
    set: { mode: 'field', k: 'ice', view: 'town' },
    b: `<p>In the 1960s Fairbanks released about <b>4,000 tonnes of water a day</b> into the air.</p>
<ul><li>The largest part was <b>warm cooling water</b> in the open river.</li><li>Next came heating and the power plant. Cars came later, but they work at street level.</li></ul>
<p>Switch sources off and watch the visibility.</p>`,
    acts: [['src:cool', 'Open river'], ['src:heat', 'Heating'], ['src:cars', 'Cars'], ['src:life', 'Leaks, people']],
    x: 'Ice fog is mostly man-made: combustion and warm water.',
    q: { q: 'Which is a typical water source for ice fog?', a: ['Combustion exhaust and warm open water', 'A dry glacier', 'High cirrus', 'Volcanic ash'], c: 0, why: 'Both release vapour into very cold air.' } },
  { t: 'The lid', s: 'A strong inversion', labels: ['Power plant'],
    set: { mode: 'field', k: 'ice', view: 'town' },
    b: `<p>On long clear winter nights the ground loses heat. The coldest air lies <b>at the bottom</b>, warmer air above.</p>
<ul><li>In Fairbanks it can be up to <b>9 °C warmer only 30 m higher</b>.</li><li>Cold air cannot rise through this lid. The fog stays in the lowest metres.</li></ul>`,
    acts: [['inv:1', 'Inversion'], ['inv:0', 'No inversion'], ['view:over', 'Overview']],
    x: 'Radiation cooling makes a surface inversion: very stable, little mixing, poor visibility.',
    q: { q: 'What does the inversion do?', a: ['It traps vapour and fog near the ground', 'It lifts the fog', 'It warms the runway', 'It brings strong wind'], c: 0, why: 'Stable air prevents vertical mixing.' } },
  { t: 'Calm air', s: 'Wind is the best cleaner', labels: ['Runway 02L'],
    set: { mode: 'field', k: 'ice', view: 'tower', wind: 0 },
    b: `<p>Ice fog needs <b>calm or nearly calm</b> air. In midwinter it is calm in Fairbanks more than half of the time.</p>
<ul><li>Raise the wind and watch the airport.</li><li>Wind mixes in dry air from outside and warmer air from above.</li></ul>`,
    acts: [['wind:0', 'Calm'], ['wind:3', '3 kt'], ['wind:6', '6 kt'], ['wind:10', '10 kt']],
    x: 'Ice fog ends with wind, or with warmer and drier air.',
    q: { q: 'What clears ice fog fastest?', a: ['More wind', 'More traffic', 'A clear calm night', 'A lower temperature'], c: 0, why: 'Wind mixes the thin cold layer away.' } },
  { t: 'Town and airport', s: 'Dense here, thinner there', labels: ['Fairbanks Airport', 'Downtown'],
    set: { mode: 'field', k: 'ice', view: 'over' },
    b: `<p>Ice fog stays <b>close to its sources</b>. In the centre of Fairbanks it was about three times as dense as at the edge of town.</p>
<ul><li>The layer is thin: usually about <b>10 m</b>, rarely more than 30 m.</li><li>A light drift can still push it over the runway.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:town', 'Over the town'], ['view:eye', 'On the runway']],
    x: 'Ice fog is a local problem. The next airport may be clear.',
    q: { q: 'How deep is typical ice fog?', a: ['About 10 m', 'About 1 km', 'About 3 km', 'Up to the tropopause'], c: 0, why: 'It lies in the coldest air right above the ground.' } },
  { t: 'How cold must it be?', s: 'The step at −30 °C', labels: ['Runway 02L'],
    set: { mode: 'field', k: 'ice', view: 'tower', t: -35 },
    b: `<p>Same town, same sources. Only the temperature changes.</p>
<ul><li><b>−25 °C</b>: the droplets evaporate, good visibility.</li><li><b>−30 °C</b>: first haze.</li><li><b>−35 °C</b>: ice fog.</li><li><b>−45 °C</b>: dense ice fog.</li></ul>`,
    acts: [['deg:-25', '−25 °C'], ['deg:-30', '−30 °C'], ['deg:-35', '−35 °C'], ['deg:-45', '−45 °C']],
    x: 'Remember −30 °C as the limit below which ice fog is likely.',
    q: { q: 'Below which temperature do you plan for ice fog?', a: ['About −30 °C', 'About 0 °C', 'About −10 °C', 'About −70 °C'], c: 0, why: 'Dense ice fog mostly occurs at −30 °C to −40 °C and colder.' } },
  { g: 'At the aerodrome' },
  { t: 'A take-off makes its own fog', s: 'Two engines, one white trail', labels: ['Departing A321neo'],
    set: { mode: 'takeoff', view: 'front', base: 'none', st: 50 },
    b: `<p>The air is clear, −42 °C and calm. An A321neo takes off and leaves <b>tonnes of moist exhaust air</b> behind.</p>
<ul><li>Within seconds the vapour freezes.</li><li>The trail stays on the runway, because there is no wind to move it.</li></ul>`,
    acts: [['st:50', 'Again from the start'], ['view:front', 'Looking back'], ['view:trail', 'From above'], ['view:eye', 'Next crew’s eyes']],
    x: 'Below about −30 °C expect ice fog from your own and other engines.',
    q: { q: 'The runway is clear at −42 °C. Why can it be foggy two minutes later?', a: ['The exhaust of the last take-off froze', 'A warm front arrived', 'The runway lights melted snow', 'Cirrus came down'], c: 0, why: 'Take-off thrust brings a lot of water vapour into very cold air.' } },
  { t: 'Wait for the runway', s: 'Usually 5 to 15 minutes', labels: ['TDZ', 'MID'],
    set: { mode: 'takeoff', view: 'trail', base: 'none', min: 550, st: 90 },
    b: `<p>Three sensors measure the runway visual range: touchdown zone (<b>TDZ</b>), middle (<b>MID</b>) and <b>END</b>.</p>
<p>The trail is densest where the aircraft was still slow. Reports from Alaska: the visibility can fall close to zero and is usually back after <b>5 to 15 minutes</b>.</p>`,
    acts: [['wind:0', 'Calm'], ['wind:3', '3 kt'], ['st:90', 'Again'], ['view:eye', 'Next crew’s eyes']],
    x: 'RVR is reported when visibility or RVR is below 1,500 m.',
    q: { q: 'What is the sensible reaction to a fresh exhaust trail on the runway?', a: ['Wait and check the RVR again', 'Take off quickly before it gets thicker', 'Switch on engine anti-ice and go', 'Ask for a longer runway'], c: 0, why: 'The trail thins out by itself, usually within minutes.' } },
  { t: 'Your take-off minimum', s: 'How long do you wait?', labels: [],
    set: { mode: 'takeoff', view: 'eye', base: 'thin', min: 400, st: 90 },
    b: `<p>You sit in the next aircraft. As long as one RVR value is below your <b>minimum</b>, you wait.</p>
<ul><li>The red dashed line in the graph is your minimum.</li><li>A take-off with an RVR <b>below 550 m</b> counts as a low visibility take-off (LVTO).</li><li>It needs approval, trained crews and low visibility procedures at the aerodrome.</li></ul>`,
    acts: [['min:550', '550 m'], ['min:400', '400 m'], ['min:125', '125 m'], ['st:90', 'Again']],
    x: 'LVTO in the EASA rules: take-off with an RVR less than 550 m.',
    q: { q: 'From which RVR downwards is a take-off an LVTO under EASA rules?', a: ['Below 550 m', 'Below 1,500 m', 'Below 800 m', 'Below 75 m'], c: 0, why: 'Below 550 m the rules for low visibility operations apply.' } },
  { t: 'When fog is already there', s: 'Every take-off adds to it', labels: ['TDZ', 'MID'],
    set: { mode: 'takeoff', view: 'tower', base: 'thick', min: 400, st: 80 },
    b: `<p>Now the ice fog lies over the runway before the take-off. The trail comes on top.</p>
<ul><li>With thin ice fog the wait becomes longer.</li><li>With dense ice fog you do not reach your minimum at all. Then only wind or warmer air helps.</li></ul>`,
    acts: [['base:none', 'Clear air'], ['base:thin', 'Thin ice fog'], ['base:thick', 'Dense ice fog']],
    x: 'Plan fuel and alternates. The nearest airport in the same valley may have the same fog.',
    q: { q: 'Dense ice fog, calm, −42 °C, no change in the forecast. What do you expect?', a: ['The fog can stay for days', 'It clears at sunrise for sure', 'It turns to rain', 'It clears after one take-off'], c: 0, why: 'It lasts as long as cold, calm and sources last. More than 100 hours have been recorded.' } },
  { t: 'Engines and APU on the ramp', s: 'Fog at the stand', labels: ['Engines', 'APU'],
    set: { mode: 'lab', lab: 'mix', t: -42 },
    b: `<p>Running engines, APUs, heaters and tugs also release water. On a calm stand it stays between the aircraft.</p>
<ul><li>Run engines and APU <b>only as long as needed</b>.</li><li>Watch for people and vehicles. They disappear in the fog.</li><li>Taxi slowly. The aircraft in front makes fog too.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:tilt', 'At an angle'], ['deg:-20', '−20 °C'], ['deg:-42', '−42 °C']],
    x: 'Long engine warm-ups on the ground can cover large parts of an aerodrome.',
    q: { q: 'How do you keep the ramp clear at −42 °C?', a: ['Keep engine and APU running times short', 'Let all engines warm up together', 'Park closer together', 'Run the APU at the runway'], c: 0, why: 'Less burnt fuel means less water vapour.' } },
  { t: 'From above it looks harmless', s: 'Vertical and horizontal', labels: [],
    set: { mode: 'field', k: 'ice', view: 'app' },
    b: `<p>On final you look <b>down through 10 m</b> of fog and see the runway lights. In the flare you look <b>along it</b>, and they disappear.</p>
<ul><li>Compare “On final approach” with “On the runway”.</li><li>Rely on the reported RVR, not on the view from above.</li></ul>`,
    acts: [['view:app', 'On final approach'], ['view:eye', 'On the runway'], ['view:tower', 'From the tower']],
    x: 'Shallow fog: good vertical visibility, poor slant and horizontal visibility near the ground.',
    q: { q: 'You see the runway well from 60 m. What can happen in the flare?', a: ['You lose the lights when you enter the thin layer', 'Nothing, visibility stays the same', 'Visibility becomes better', 'The lights become brighter'], c: 0, why: 'The path of your view through the fog becomes much longer.' } },
  { t: 'Night and light pillars', s: 'Crystals as mirrors', labels: ['Light pillars'],
    set: { mode: 'field', k: 'dust', view: 'tower', night: true },
    b: `<p>At night flat crystals reflect lamps. A <b>pillar of light</b> stands over every bright lamp.</p>
<ul><li>That tells you: diamond dust, plates that float level.</li><li>In ice fog you only see a dull glow around the lamps.</li></ul>`,
    acts: [['k:dust', 'Diamond dust'], ['k:ice', 'Ice fog'], ['view:town', 'Over the town'], ['view:tower', 'From the tower']],
    x: 'Pillars are reflections. They are not searchlights and not a cloud base.',
    q: { q: 'Pillars of light stand over the ramp lamps. What does it mean?', a: ['Diamond dust with flat crystals', 'Dense ice fog', 'Freezing rain', 'Aurora'], c: 0, why: 'Only flat crystals that float level act as mirrors.' } },
  { g: 'Tell them apart' },
  { t: 'Freezing fog is not ice fog', s: 'Water or ice', labels: [],
    set: { mode: 'field', k: 'frz', view: 'tower' },
    b: `<p><b>Freezing fog</b> consists of <b>supercooled water droplets</b>. They freeze when they touch something: rime on wings, fan and probes.</p>
<ul><li>Freezing fog: 0 °C to about −30 °C.</li><li>Ice fog: the particles are already frozen. They hardly stick.</li></ul>`,
    acts: [['k:frz', 'Freezing fog'], ['k:ice', 'Ice fog'], ['k:mist', 'Mist'], ['view:eye', 'On the runway']],
    x: 'FZFG: supercooled droplets. It is an icing condition on the ground.',
    q: { q: 'Which fog puts rime on your aircraft?', a: ['Freezing fog', 'Ice fog', 'Diamond dust', 'Dry haze'], c: 0, why: 'Only liquid, supercooled droplets freeze on contact.' } },
  { t: 'In the report', s: 'FG, FZFG, BR and IC', labels: [],
    set: { mode: 'field', k: 'ice', view: 'eye' },
    b: `<ul><li><b>FG</b>: fog, visibility below 1,000 m. Ice fog has <b>no code of its own</b>.</li><li><b>FZFG</b>: freezing fog. Some stations use it for ice fog too, so read the temperature.</li><li><b>BR</b>: mist, 1,000 to 5,000 m.</li><li><b>IC</b>: ice crystals, diamond dust. ICAO has removed it, but US reports still use it.</li></ul>`,
    acts: [['k:ice', 'Ice fog'], ['k:frz', 'Freezing fog'], ['k:mist', 'Mist'], ['k:dust', 'Diamond dust']],
    x: 'FG means visibility below 1,000 m. BR means 1,000 to 5,000 m.',
    q: { q: 'METAR: 00000KT 0200 FG, M42/M46. What do you expect?', a: ['Ice fog', 'Rain fog', 'Fog with rime from supercooled drops', 'Sea fog'], c: 0, why: 'At −42 °C the droplets are frozen.' } },
  { t: 'Name what is in the air', s: 'Your turn', labels: [],
    set: { mode: 'identify', view: 'sun' },
    b: `<p>Look around, read the values and decide.</p>
<ul><li><b>Temperature</b>: below −30 °C, or only just below zero?</li><li><b>Sun</b>: halo or grey?</li><li><b>Visibility</b>: metres or kilometres?</li></ul>
<ul><li>The Identify tab counts your score.</li></ul>`,
    acts: [['tab:identify', 'Start the test']],
    x: 'Ice fog: tiny, grey, below −30 °C. Diamond dust: large, glitter, halo. Freezing fog: water and rime.',
    q: { q: 'Which set fits ice fog?', a: ['−40 °C, calm, 150 m, no halo', '−25 °C, 3 kt, 8 km, halo', '−5 °C, 3 kt, 300 m, rime', '+3 °C, calm, 2,000 m'], c: 0, why: 'Deep cold, calm air, low visibility and no halo.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'ice-fog', open: openLesson, act, isActive }); }
function openLesson(k) { const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF, { src: ALL.slice(), k: 'ice', play: true, st: 0 }); if (s.k) { S.k = s.k; S.t = KT[s.k]; } for (const n of ['t', 'wind', 'inv', 'night', 'lab', 'r', 'min', 'st']) if (s[n] !== undefined) S[n] = s[n]; if (s.base) S.base = BASE[s.base]; if (s.mode === 'identify') frage(); setMode(s.mode, s.view); }
// Knöpfe: «k:Wetter», «deg» (Temperatur; «t» heisst im Rahmen «von vorn»), «wind», «inv», «night», «src:Quelle» (an und aus), «base», «min», «st:Zeit» (läuft ab dort), «lab», «r», «view», «tab»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'k') { S.k = v; S.t = KT[v]; S.wind = v === 'ice' ? 0 : 2; S.inv = true; S.src = ALL.slice(); if (S.mode !== 'field') { setMode('field', 'tower'); return; } } else if (k === 'src') S.src = S.src.includes(v) ? S.src.filter(x => x !== v) : ALL.filter(x => x === v || S.src.includes(x)); else if (k === 'inv' || k === 'night') S[k] = v === '1'; else if (k === 'base') { S.base = BASE[v]; }
  else if (k === 'lab') { S.lab = v; if (v === 'mix' && S.t > 0) S.t = -42; if (S.mode !== 'lab') setMode('lab'); else go(S.view, true); } else if (k === 'st') { S.st = +v; S.play = true; if (S.view === 'front') go('front', true); } else if (k === 'deg') S.t = +v; else S[k] = +v; syncUi();
}
function isActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'k') return S.mode === 'field' && S.k === v; if (k === 'src') return S.src.includes(v); if (k === 'inv' || k === 'night') return S[k] === (v === '1'); if (k === 'base') return S.base === BASE[v]; if (k === 'lab') return S.mode === 'lab' && S.lab === v; if (k === 'tab' || k === 'st') return false; if (k === 'deg') return S.t === +v; return S[k] === +v; }
