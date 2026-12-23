// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Lage, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'Water in the air' },
  { t: 'Water you cannot see', s: 'Vapour is an invisible gas', labels: ['Water vapour'],
    set: { mode: 'box', view: 'in', T: 20, w: 7.5 },
    b: `<p>The glass box holds <b>1 kg of air</b>. Between the pale air particles fly water molecules: <b>water vapour</b>, an invisible gas. Each drawn molecule stands for 0.05 g of water.</p>
<ul><li>Air holds between almost 0 and about 4 % water vapour.</li><li>Nearly all of it sits in the <b>troposphere</b>, most of it near the ground.</li><li>Fog, cloud and steam from a kettle are <b>not</b> vapour. They are tiny drops of liquid water.</li></ul>`,
    acts: [['w:2', 'Dry air, 2 g'], ['w:7.5', '7.5 g'], ['w:14', 'Humid air, 14 g'], ['view:all', 'Whole setup']],
    x: 'Water vapour is a <b>colourless, invisible gas</b>. If you can see it, it is already liquid or ice.',
    q: { q: 'Which of these is water vapour?', a: ['An invisible gas between the other gases of the air', 'The white plume above a kettle', 'A cloud', 'Mist over a lake'], c: 0, why: 'Vapour cannot be seen. Plumes, clouds and mist consist of small water drops.' } },
  { t: 'Evaporation and saturation', s: 'Two flows that find a balance', labels: ['Leaving the water', 'Returning'],
    set: { mode: 'box', view: 'in', T: 20, w: 2, pan: true, play: true },
    b: `<p>Water evaporates from the dish. The orange arrow shows molecules that <b>leave</b> the water, the blue arrow those that <b>return</b>. The air gets more humid and the blue arrow grows.</p>
<ul><li>When both arrows are equal, the air is <b>saturated</b>. The amount of vapour no longer changes.</li><li>Warmer water sends out more molecules, so the balance lies higher.</li><li>Here about 15 g are needed at 20 °C.</li></ul>`,
    acts: [['w:2', 'Start again, dry'], ['T:30', 'Warm, 30 °C'], ['T:20', '20 °C'], ['T:5', 'Cold, 5 °C']],
    x: 'Air is saturated when <b>evaporation and condensation are in balance</b>. Relative humidity is then 100 %.',
    q: { q: 'What is true for saturated air over a water surface?', a: ['As many molecules return to the water as leave it', 'No molecule leaves the water any more', 'The air contains no more dry air', 'All vapour has condensed'], c: 0, why: 'Evaporation never stops. In saturated air condensation is just as strong, so the amount of vapour stays the same.' } },
  { t: 'Warm air, more vapour', s: 'The red ring climbs with temperature', labels: ['Maximum', 'Vapour'],
    set: { mode: 'box', view: 'glass', T: 20, w: 7.5 },
    b: `<p>The measuring glass shows the vapour in the box. The <b>red ring</b> marks the most vapour possible at this temperature. Warm the air and the ring climbs, faster and faster.</p>
<ul><li>0 °C: 3.8 g per kg.</li><li>10 °C: 7.6 g per kg.</li><li>20 °C: 14.7 g per kg.</li><li>30 °C: 27 g per kg.</li></ul>`,
    acts: [['T:0', '0 °C'], ['T:10', '10 °C'], ['T:20', '20 °C'], ['T:30', '30 °C']],
    x: 'Per <b>10 °C</b> of warming the maximum <b>roughly doubles</b>. The maximum depends mainly on <b>temperature</b>.',
    q: { q: 'Air at 20 °C can contain about 15 g of vapour per kg. How much at 30 °C?', a: ['About 27 g', 'About 15 g', 'About 18 g', 'About 60 g'], c: 0, why: 'The maximum nearly doubles for each 10 °C.' } },
  { t: 'Mixing ratio', s: 'Grams of vapour per kilogram of dry air', labels: ['Vapour'],
    set: { mode: 'box', view: 'glass', T: 20, w: 10 },
    b: `<p>The mixing ratio is the simplest measure: <b>grams of water vapour per kilogram of dry air</b>. Warm and cool the unsaturated air. The blue column does not move.</p>
<ul><li>It changes only when water is <b>added or removed</b>.</li><li><b>Specific humidity</b> uses the kilogram of moist air instead. The two numbers are almost equal.</li><li><b>Absolute humidity</b> is grams per cubic metre. It changes when the air expands.</li></ul>`,
    acts: [['T:16', '16 °C'], ['T:20', '20 °C'], ['T:30', '30 °C'], ['w:14', 'Add 4 g of water']],
    x: 'Heating or cooling <b>without condensation</b> leaves the mixing ratio <b>unchanged</b>.',
    q: { q: 'Unsaturated air is warmed at constant pressure. No water is added. What happens to the mixing ratio?', a: ['It stays the same', 'It increases', 'It decreases', 'It becomes 100 %'], c: 0, why: 'The number of grams of vapour in each kilogram does not change.' } },
  { t: 'Relative humidity', s: 'How full is the glass?', labels: ['Maximum', 'Vapour'],
    set: { mode: 'box', view: 'glass', T: 20, w: 7.5 },
    b: `<p>Relative humidity compares the vapour in the air with the most possible at that temperature: the <b>blue column</b> against the <b>red ring</b>. At 20 °C with 7.5 g the glass is half full, about 50 %.</p>
<ul><li>Cool the air: the ring falls, the column stays, relative humidity <b>rises</b>.</li><li>Warm the air: relative humidity <b>falls</b>.</li><li>Not a gram of water has moved.</li></ul>`,
    acts: [['T:10', 'Cool to 10 °C'], ['T:20', '20 °C'], ['T:32', 'Warm to 32 °C'], ['w:12', 'More vapour, 12 g']],
    x: 'RH = mixing ratio ÷ saturation mixing ratio × 100 %. With constant vapour, RH <b>rises when temperature falls</b>.',
    q: { q: 'The air holds 6 g/kg. The saturation mixing ratio is 10 g/kg. What is the relative humidity?', a: ['60 %', '6 %', '40 %', '167 %'], c: 0, why: '6 ÷ 10 = 0.6, so 60 %.' } },
  { g: 'The dew point' },
  { t: 'Cool to the dew point', s: 'The moment the ring meets the column', labels: ['Temperature', 'Dew point', 'Maximum'],
    set: { mode: 'box', view: 'all', T: 20, w: 7.6 },
    b: `<p>Cool the air in the next step and watch three things together. The red column of the thermometer sinks to the blue mark, the ring meets the water column, and the air in the box turns <b>milky</b>.</p>
<ul><li>The <b>dew point</b> is the temperature to which air must be cooled, at <b>constant pressure</b> and constant vapour, to become saturated.</li><li>Below it the surplus condenses, dark blue in the glass.</li><li>From then on temperature and dew point fall together.</li></ul>`,
    acts: [['T:20', 'Back to 20 °C'], ['T:10', 'Cool to 10 °C'], ['T:3', 'Cool to 3 °C'], ['T:28', 'Warm to 28 °C']],
    x: 'Dew point: cool at <b>constant pressure</b> until saturated. The dew point is <b>never higher</b> than the temperature.',
    q: { q: 'Saturated air is cooled further. What happens to the dew point?', a: ['It falls with the temperature, because water condenses', 'It stays the same', 'It rises above the temperature', 'It becomes 0 °C'], c: 0, why: 'Condensation removes vapour. With less vapour the dew point is lower, equal to the temperature.' } },
  { t: 'Same percentage, different water', s: 'Why relative humidity misleads', labels: ['Vapour', 'Dew point'],
    set: { mode: 'box', view: 'all', T: 5, w: 2.7 },
    b: `<p>50 % on a cold day and 50 % on a hot day sound alike. Compare the blue column.</p>
<ul><li>5 °C, 50 %: 2.7 g per kg, dew point −4 °C.</li><li>30 °C, 50 %: 13 g per kg, dew point 18 °C.</li><li>Only the <b>dew point</b> or the mixing ratio tells how much water is there.</li></ul>`,
    acts: [['pre:cold', '5 °C, 50 %'], ['pre:hot', '30 °C, 50 %'], ['pre:arctic', '−10 °C, 100 %'], ['pre:desert', '35 °C, 20 %']],
    x: 'The <b>dew point</b> measures the <b>amount</b> of vapour. Relative humidity only tells <b>how close</b> the air is to saturation.',
    q: { q: 'Air A: 30 °C, dew point 10 °C. Air B: 12 °C, dew point 10 °C. Same pressure. Which holds more vapour per kg?', a: ['Both the same', 'A', 'B', 'It cannot be known'], c: 0, why: 'Equal dew point and equal pressure mean equal mixing ratio. B only has the higher relative humidity.' } },
  { t: 'The spread', s: 'Temperature minus dew point', labels: ['Temperature', 'Dew point'],
    set: { mode: 'box', view: 'temp', T: 18, w: 7.2 },
    b: `<p>The gap between the red column and the blue mark is the <b>spread</b>. A small spread means the air is close to saturation.</p>
<ul><li>Spread 0: saturated, 100 %.</li><li>Spread 2 or 3 °C and falling in the evening: expect mist or fog.</li><li>Spread 10 °C or more: dry air near the ground, a high cloud base.</li></ul>
<p>The METAR gives both numbers: <b>18/09</b> means temperature 18 °C, dew point 9 °C.</p>`,
    acts: [['T:18', 'Spread 9'], ['T:12', 'Spread 3'], ['T:9', 'Spread 0'], ['T:30', 'Spread 21']],
    x: 'METAR <b>12/10</b>: spread 2 °C. <b>M02/M05</b>: temperature −2 °C, dew point −5 °C.',
    q: { q: 'Which METAR shows the air closest to saturation?', a: ['07/06', '25/18', '15/08', 'M02/M08'], c: 0, why: 'The spread is only 1 °C. The others have 7, 7 and 6 °C.' } },
  { t: 'Cold surface, warm air', s: 'Dew on bottle, wing and windscreen', labels: ['Cold bottle'],
    set: { mode: 'box', view: 'can', T: 25, w: 11, can: true, play: true },
    b: `<p>The air in the box is far from saturated, about 55 %. The bottle is at 5 °C, colder than the dew point of 15 °C. So the thin layer of air on the metal cools below its dew point and <b>water drops grow on it</b>.</p>
<ul><li>The same happens to a cold-soaked wing after a flight at high level.</li><li>Landing in warm, humid air can mist up the windscreen in seconds.</li><li>Dry the air until its dew point is below 5 °C and the bottle dries.</li></ul>`,
    acts: [['w:11', 'Humid, 11 g'], ['w:18', 'Tropical, 18 g'], ['w:4', 'Dry, 4 g'], ['view:all', 'Whole setup']],
    x: 'Water condenses on a surface when the <b>surface is colder than the dew point</b> of the air. The air itself need not be saturated. With a surface below 0 °C this gives <b>frost</b>.',
    q: { q: 'Air 25 °C, dew point 15 °C. On which surface does dew form?', a: ['On metal at 12 °C', 'On metal at 18 °C', 'On metal at 25 °C', 'On none, the air is not saturated'], c: 0, why: 'Only the surface at 12 °C is below the dew point.' } },
  { t: 'Pressure counts too', s: 'The same air at 10,000 ft', labels: ['Maximum', 'Dew point'],
    set: { mode: 'box', view: 'all', T: 10, w: 6.5 },
    b: `<p>Lower the pressure at constant temperature. The lid rises, because the air expands. The molecules are farther apart, the red ring climbs and the <b>dew point falls</b> a little.</p>
<ul><li>At 700 hPa, about 10,000 ft, air can carry about 45 % more vapour per kg than at sea level at the same temperature.</li><li>In rising air the temperature falls by 3 °C per 1,000 ft, the dew point only by <b>0.5 °C per 1,000 ft</b>.</li><li>Cooling wins, so rising air becomes saturated.</li></ul>`,
    acts: [['p:1013', '1013 hPa'], ['p:850', '850 hPa, 5,000 ft'], ['p:700', '700 hPa, 10,000 ft']],
    x: 'The saturation mixing ratio rises with <b>higher temperature</b> and with <b>lower pressure</b>.',
    q: { q: 'Unsaturated air rises. How does its dew point change?', a: ['It falls by about 0.5 °C per 1,000 ft', 'It stays the same', 'It falls by 3 °C per 1,000 ft', 'It rises by 0.5 °C per 1,000 ft'], c: 0, why: 'The air expands, the vapour pressure falls and with it the dew point, but much more slowly than the temperature.' } },
  { t: 'Why cabin air is so dry', s: 'From −54 °C to 22 °C', labels: ['Vapour', 'Maximum'],
    set: { mode: 'box', view: 'all', T: 22, w: 0.09, p: 800 },
    b: `<p>Outside at FL350 it is −54 °C. Even saturated, this air holds only about <b>0.1 g of water per kg</b>. The air conditioning compresses and warms it for the cabin. The water does not increase, but the red ring climbs to 21 g.</p>
<ul><li>Fresh outside air alone would have less than <b>1 %</b> relative humidity.</li><li>Passengers breathe out water. In practice cabins reach about <b>10 to 20 %</b>.</li><li>The same effect dries heated rooms in winter. Drink enough water.</li></ul>`,
    acts: [['pre:cabin', 'Outside air in the cabin'], ['pre:cabin2', 'With passengers, 15 %'], ['pre:office', 'Office, 45 %']],
    x: 'Heating air <b>without adding water</b> lowers its relative humidity sharply.',
    q: { q: 'Why is cabin air at cruise so dry?', a: ['Cold outside air holds almost no water and is then heated', 'The cabin pressure removes the water', 'The engines burn the water', 'The passengers absorb the water'], c: 0, why: 'The mixing ratio of the outside air is tiny. Heating raises the maximum, not the amount.' } },
  { t: 'Humid air is lighter', s: 'Water molecules weigh less', labels: ['Water vapour'],
    set: { mode: 'box', view: 'in', T: 30, w: 0.5 },
    b: `<p>A water molecule weighs 18 units, an average air molecule 29. In the same volume, at the same pressure and temperature, vapour takes the place of heavier molecules. Watch <b>Air density</b> in the values.</p>
<ul><li>30 °C, dry: 1.16 kg/m³.</li><li>30 °C, saturated: 1.14 kg/m³, almost 2 % less.</li><li>Lower density means less lift and less engine power. The effect is small, high temperature matters more.</li></ul>`,
    acts: [['w:0.5', 'Dry, 30 °C'], ['w:27', 'Saturated, 30 °C'], ['view:all', 'Whole setup']],
    x: 'At the same temperature and pressure, <b>humid air is less dense than dry air</b>. High humidity raises density altitude a little.',
    q: { q: 'Same temperature and pressure: which air is densest?', a: ['Dry air', 'Air with 50 % relative humidity', 'Saturated air', 'All are equal'], c: 0, why: 'Water vapour is lighter than dry air, so any vapour lowers the density.' } },
  { g: 'Measuring humidity' },
  { t: 'Dry bulb and wet bulb', s: 'The psychrometer', labels: ['Dry bulb', 'Wet bulb', 'Fan'],
    set: { mode: 'meas', view: 'psy', t: 0, mT: 25, mrh: 40, play: true },
    b: `<p>Two equal thermometers. One bulb wears a <b>wet cloth</b>. After 5 seconds the fan starts and draws air past both. Water evaporates from the cloth, that takes heat, and the wet bulb sinks. After a while it stays steady: this is the <b>wet-bulb temperature</b>.</p>
<ul><li>The difference between dry and wet bulb gives the humidity, from a table or by calculation.</li><li>The fan matters: in still air the cloth sits in its own damp air and reads too high.</li></ul>`,
    acts: [['t:0', 'Fan off'], ['t:5', 'Fan on'], ['t:35', 'Steady reading'], ['view:both', 'Both instruments']],
    x: 'The <b>psychrometer</b> has a dry-bulb and a wet-bulb thermometer. The wet bulb shows the lowest temperature reached by <b>evaporating water</b> into the air at constant pressure.',
    q: { q: 'Why does the wet bulb read lower than the dry bulb?', a: ['Evaporation takes latent heat from it', 'Water is always colder than air', 'The cloth keeps the sun off', 'The fan cools both bulbs equally'], c: 0, why: 'Each gram that evaporates takes about 2,500 J with it. Moving air alone does not cool a dry thermometer.' } },
  { t: 'The drier, the colder', s: 'Reading the difference', labels: ['Dry bulb', 'Wet bulb'],
    set: { mode: 'meas', view: 'psy', t: 40, mT: 25, mrh: 40 },
    b: `<p>Change the humidity and compare the two red columns. Dry air takes up water quickly, so the wet bulb gets cold. In saturated air nothing evaporates on balance and both read the same.</p>
<ul><li>20 %: large difference.</li><li>40 %: about 9 °C.</li><li>100 %: <b>no difference</b>. Temperature, wet bulb and dew point are equal.</li></ul>`,
    acts: [['mrh:20', '20 %'], ['mrh:40', '40 %'], ['mrh:80', '80 %'], ['mrh:100', '100 %']],
    x: 'Dry bulb = wet bulb: relative humidity <b>100 %</b>. The <b>greater</b> the difference, the <b>drier</b> the air.',
    q: { q: 'A psychrometer shows 15 °C on both thermometers. What does it mean?', a: ['The air is saturated', 'The air is completely dry', 'The dew point is 0 °C', 'The fan is too fast'], c: 0, why: 'Nothing evaporates on balance, so the relative humidity is 100 % and the dew point is also 15 °C.' } },
  { t: 'Three temperatures in order', s: 'Temperature, wet bulb, dew point', labels: ['Dry bulb', 'Wet bulb', 'Mirror'],
    set: { mode: 'meas', view: 'both', t: 42, mT: 25, mrh: 40 },
    b: `<p>Left the psychrometer, right a mirror at the dew point. In unsaturated air the order is always the same: <b>temperature</b> highest, <b>wet bulb</b> in between, <b>dew point</b> lowest.</p>
<ul><li>Dew point: cooling only, the vapour stays the same.</li><li>Wet bulb: cooling <b>and</b> added water, so saturation comes earlier, at a higher temperature.</li><li>At 100 % all three meet.</li></ul>`,
    acts: [['mrh:20', '20 %'], ['mrh:40', '40 %'], ['mrh:70', '70 %'], ['mrh:100', '100 %']],
    x: 'Unsaturated: <b>T &gt; T<sub>w</sub> &gt; T<sub>d</sub></b>. Saturated: all three equal.',
    q: { q: 'Which order is right in unsaturated air?', a: ['Temperature, wet bulb, dew point, from high to low', 'Dew point, wet bulb, temperature, from high to low', 'Wet bulb, temperature, dew point, from high to low', 'All three are equal'], c: 0, why: 'The wet bulb lies between temperature and dew point.' } },
  { t: 'The chilled mirror', s: 'Dew point measured directly', labels: ['Mirror', 'Light', 'Detector'],
    set: { mode: 'meas', view: 'mir', t: 0, mT: 25, mrh: 40, play: true },
    b: `<p>A small mirror is cooled electrically. A light shines on it and a detector catches the reflection. At the dew point drops form, the mirror goes dull and the reflected light fades. A controller then holds the mirror exactly at this limit.</p>
<ul><li>The temperature of the mirror <b>is</b> the dew point.</li><li>If it lies below 0 °C, ice can form instead: that is the <b>frost point</b>.</li><li>Your car windscreen works the same way, without the display.</li></ul>`,
    acts: [['t:0', 'Clear mirror'], ['t:14', 'Near the dew point'], ['t:42', 'Held steady'], ['pre:frostair', 'Cold, dry air']],
    x: 'Dew forms on a surface <b>at the dew point</b>, frost on a surface at the <b>frost point</b>. Over ice the saturation vapour pressure is <b>lower</b> than over supercooled water.',
    q: { q: 'What does the chilled mirror measure when it just begins to mist up?', a: ['The dew point', 'The wet-bulb temperature', 'The relative humidity', 'The freezing point'], c: 0, why: 'Drops form when the surface reaches the dew point of the air.' } },
  { g: 'Changes of state' },
  { t: 'Six changes of state', s: 'Ice, water, vapour', labels: ['Ice', 'Water', 'Vapour'],
    set: { mode: 'ice', view: 'all', proc: 'evap', play: true },
    b: `<p>In ice the molecules sit in a lattice, in water they slide past each other, in vapour they fly freely. Choose a change and follow the molecules.</p>
<ul><li><b>Melting</b> and <b>freezing</b>: ice and water.</li><li><b>Evaporation</b> and <b>condensation</b>: water and vapour.</li><li><b>Sublimation</b>: ice straight to vapour. <b>Deposition</b>: vapour straight to ice. Older books call both sublimation.</li></ul>`,
    acts: [['proc:melt', 'Melting'], ['proc:freeze', 'Freezing'], ['proc:evap', 'Evaporation'], ['proc:cond', 'Condensation'], ['proc:subl', 'Sublimation'], ['proc:depo', 'Deposition']],
    x: '<b>Hoar frost</b> forms by deposition: vapour turns to ice without a liquid stage.',
    q: { q: 'What is the change from water vapour directly to ice called?', a: ['Deposition', 'Freezing', 'Condensation', 'Evaporation'], c: 0, why: 'Deposition skips the liquid state. Many older question banks say sublimation for both directions.' } },
  { t: 'Latent heat', s: 'Heat that hides in the vapour', labels: ['Heat in', 'Heat out'],
    set: { mode: 'ice', view: 'all', proc: 'cond', play: true },
    b: `<p>Red arrows: heat goes <b>into</b> the water. Orange arrows: heat comes <b>out</b>. The temperature of the water does not change during the change of state, therefore the name <b>latent</b>, hidden.</p>
<ul><li>Melting 1 kg takes 334 kJ, evaporating 2,501 kJ.</li><li>Condensing gives the 2,501 kJ back to the air. That is the fuel of thunderstorms.</li><li>This heat is the reason why saturated air cools more slowly when it rises.</li></ul>`,
    acts: [['proc:evap', 'Evaporation'], ['proc:cond', 'Condensation'], ['proc:melt', 'Melting'], ['proc:freeze', 'Freezing']],
    x: 'Heat <b>absorbed</b>: melting, evaporation, sublimation. Heat <b>released</b>: freezing, condensation, deposition.',
    q: { q: 'During which change is latent heat released to the air?', a: ['Condensation', 'Evaporation', 'Melting', 'Sublimation from ice to vapour'], c: 0, why: 'Going to a more ordered state gives heat away.' } },
  { t: 'Evaporation cools', s: 'From wet bulb to rain shaft', labels: ['Heat in', 'Water'],
    set: { mode: 'ice', view: 'water', proc: 'evap', play: true },
    b: `<p>The fastest molecules leave the water and take their energy with them. What stays behind is colder, and so is the air around it.</p>
<ul><li>The wet bulb of the psychrometer uses it.</li><li>Fuel that evaporates in a <b>carburettor</b> cools the mixture and can cause icing on a mild, humid day.</li><li>Rain that evaporates below a cloud cools the air. The heavy cold air sinks: a source of <b>downbursts</b>.</li></ul>`,
    acts: [['proc:evap', 'Evaporation'], ['proc:subl', 'Sublimation'], ['view:all', 'All three states']],
    x: 'Evaporation of 1 g of water cools <b>1 kg of air by about 2.5 °C</b>.',
    q: { q: 'Rain falls through dry air below a cloud and partly evaporates. The air there', a: ['gets colder and more humid', 'gets warmer and drier', 'gets colder and drier', 'does not change'], c: 0, why: 'Evaporation takes heat from the air and adds vapour to it.' } },
  { g: 'A day at the aerodrome' },
  { t: 'Relative humidity over a day', s: 'Highest at sunrise, lowest in the afternoon', labels: [],
    set: { mode: 'day', view: 'field', day: 'fair', t: 0, play: true },
    b: `<p>24 hours from 18:00, on a clear summer day. Open <b>Values</b> and compare the curves. Temperature swings by 16 °C, the dew point by only about 2 °C. So relative humidity goes the <b>opposite way</b> to the temperature.</p>
<ul><li>Around sunrise: coldest, close to 100 %.</li><li>Around 15:00: warmest, about 40 %.</li><li>The amount of water hardly changes. It is the same air.</li></ul>`,
    acts: [['t:6', 'Midnight'], ['t:11.5', 'Sunrise'], ['t:21', '15:00'], ['tab:day', 'See the curves']],
    x: 'On a normal day relative humidity is <b>highest around sunrise</b> and <b>lowest in the early afternoon</b>.',
    q: { q: 'When is relative humidity normally lowest?', a: ['In the early to mid afternoon', 'At sunrise', 'At midnight', 'It stays constant all day'], c: 0, why: 'Temperature is highest then and the vapour amount is almost constant.' } },
  { t: 'Dew on the wing', s: 'The wing gets colder than the air', labels: ['Dew'],
    set: { mode: 'day', view: 'wing', day: 'fair', t: 3, play: true },
    b: `<p>On a clear night the top of the wing radiates heat to the sky and becomes a few degrees <b>colder than the air</b>. It reaches the dew point first. Watch the drops grow before midnight, although the air is still at about 85 %.</p>
<ul><li>Good for dew: clear sky, almost no wind, small spread in the evening.</li><li>Cloud sends heat back and prevents it.</li><li>After sunrise the drops evaporate again.</li></ul>`,
    acts: [['t:3', '21:00'], ['t:6', 'Midnight'], ['t:12', '06:00'], ['t:14.5', '08:30']],
    x: 'Dew: <b>surface</b> temperature below the dew point and <b>above 0 °C</b>.',
    q: { q: 'Why does dew form on a wing before the air is saturated?', a: ['The wing radiates heat and is colder than the air', 'The wing attracts water vapour', 'The fuel in the wing evaporates', 'The wing is warmer than the air'], c: 0, why: 'What counts is the temperature of the surface. It falls below the dew point first.' } },
  { t: 'Hoar frost', s: 'White before the first flight', labels: ['Hoar frost'],
    set: { mode: 'day', view: 'wing', day: 'frost', t: 3, play: true },
    b: `<p>The same night in winter. The wing cools well <b>below 0 °C</b>, so vapour turns straight into ice crystals. They feel like sandpaper.</p>
<ul><li>Frost makes the surface rough. The airflow separates earlier: <b>less lift, higher stall speed</b>, more drag.</li><li>Clean aircraft concept: take off only with <b>clean</b> wings and control surfaces.</li><li>The air does not have to be below 0 °C. The surface decides.</li></ul>`,
    acts: [['t:3', '21:00'], ['t:8', '02:00'], ['t:14', '08:00'], ['view:field', 'Whole aircraft']],
    x: 'Hoar frost: vapour deposits on a surface <b>below 0 °C</b> and below the <b>frost point</b>. It can also form in clear air in flight on a cold-soaked aircraft.',
    q: { q: 'What is needed for hoar frost on a parked aircraft?', a: ['A surface below 0 °C and colder than the frost point', 'Rain at 0 °C', 'Strong wind and cloud', 'An air temperature above 10 °C'], c: 0, why: 'The vapour deposits as ice directly on the cold surface. No rain and no cloud are needed.' } },
  { t: 'When the spread closes', s: 'Mist and fog in humid air', labels: [],
    set: { mode: 'day', view: 'field', day: 'moist', t: 2, play: true },
    b: `<p>This evening the air is more humid: 21/15 at 18:00. After sunset the spread shrinks hour by hour. Around midnight it is zero and the air near the ground fills with drops.</p>
<ul><li><b>Mist</b> (BR): visibility 1,000 to 5,000 m.</li><li><b>Fog</b> (FG): visibility <b>below 1,000 m</b>.</li><li>A little wind mixes the cooling upwards. No wind gives only dew, more wind gives low stratus.</li></ul>`,
    acts: [['t:3', '21:00'], ['t:6', 'Midnight'], ['t:10', '04:00'], ['t:15', '09:00']],
    x: 'Evening forecast for radiation fog: <b>clear sky, light wind, small spread, long night</b>.',
    q: { q: 'At 20:00 the METAR reads 12/05, at 04:00 the sky is still clear and the temperature has fallen by 7 °C. What do you expect?', a: ['Saturation, so dew, mist or fog', 'Relative humidity of 50 %', 'A higher dew point than temperature', 'Cumulus clouds'], c: 0, why: '12 − 7 = 5 °C. The air has reached its dew point.' } },
  { g: 'From dew point to cloud base' },
  { t: 'Rising air', s: 'Two lines that meet', labels: ['Temperature', 'Dew point', 'Cloud base'],
    set: { mode: 'up', view: 'side', uT: 22, uTd: 12, t: 0, play: true },
    b: `<p>Warm air rises from the aerodrome. The <b>red line</b> is its temperature, the <b>blue line</b> its dew point, drawn at true height. Where they meet, the air is saturated and the <b>cloud base</b> begins.</p>
<ul><li>Temperature: −3 °C per 1,000 ft.</li><li>Dew point: −0.5 °C per 1,000 ft.</li><li>So the spread shrinks by <b>2.5 °C per 1,000 ft</b>.</li><li>Above the base the air cools more slowly, because condensation gives off heat.</li></ul>`,
    acts: [['t:0', 'On the ground'], ['t:11', 'Halfway'], ['t:22', 'Cloud base'], ['t:30', 'In the cloud']],
    x: 'Cumulus base in ft above the ground = <b>spread × 400</b>. In metres: about 125 m for each °C.',
    q: { q: 'Surface temperature 22 °C, dew point 12 °C. At what height is the base of cumulus?', a: ['About 4,000 ft above the ground', 'About 1,000 ft above the ground', 'About 10,000 ft above the ground', 'About 2,500 ft above the ground'], c: 0, why: 'Spread 10 °C × 400 ft = 4,000 ft.' } },
  { t: 'Dry day, high base', s: 'Change the spread', labels: ['Cloud base'],
    set: { mode: 'up', view: 'side', uT: 34, uTd: 10, t: 24 },
    b: `<p>The same rule on different days. The more humid the air, the lower the cloud.</p>
<ul><li>Spread 3 °C: base 1,200 ft, a problem for a VFR flight.</li><li>Spread 10 °C: base 4,000 ft.</li><li>Spread 24 °C: base 9,600 ft, typical for hot, dry days.</li><li>The rule holds for clouds from <b>heated air near the ground</b>, not for layers of a front.</li></ul>`,
    acts: [['air:16/13', '16/13'], ['air:22/12', '22/12'], ['air:34/10', '34/10'], ['view:ac', 'Below the base']],
    x: 'The rule gives the height <b>above the ground</b>. Add the aerodrome elevation to get the height above mean sea level.',
    q: { q: 'METAR 18/14, elevation 1,400 ft. Where is the base of cumulus above mean sea level?', a: ['About 3,000 ft', 'About 1,600 ft', 'About 5,600 ft', 'About 7,200 ft'], c: 0, why: 'Spread 4 °C × 400 = 1,600 ft above the ground, plus 1,400 ft elevation is 3,000 ft.' } },
  { t: 'The base climbs through the day', s: 'From dew to cumulus', labels: [],
    set: { mode: 'day', view: 'sky', day: 'fair', t: 15.5, play: true },
    b: `<p>Morning at the same aerodrome. The sun warms the ground, the spread opens and thermals rise. The first small cumulus appear late in the morning. Until the afternoon the base climbs with the spread.</p>
<ul><li>12:00: spread 11 °C, base about 4,500 ft.</li><li>15:00: spread 14 °C, base about 5,800 ft.</li><li>In the evening the ground cools, the thermals die and the clouds dissolve.</li></ul>`,
    acts: [['t:17', '11:00'], ['t:18', '12:00'], ['t:21', '15:00'], ['day:dry', 'Hot, dry day']],
    x: 'More heating with the same dew point: <b>larger spread, higher base</b>.',
    q: { q: 'During the day the temperature rises and the dew point stays the same. The base of cumulus', a: ['rises', 'falls', 'stays the same', 'reaches the ground'], c: 0, why: 'The spread grows, and each degree lifts the base by about 400 ft.' } },
];
const lessonItems = LESSONS.filter(l => l.t);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'luftfeuchte', open: setupLesson, act, isActive }); }
const DEF = { T: 20, w: 7.5, p: 1013, pan: false, can: false, proc: 'evap', mT: 25, mrh: 40, day: 'fair', uT: 22, uTd: 12 };
const wOf = (t, rh, p) => { const e = HM.es(t) * rh / 100; return Math.round(HM.mix(e, p || 1013) * 100) / 100; };
// Fertige Lagen: mehrere Regler auf einmal
const PRE = {
  cold: { T: 5, w: wOf(5, 50) }, hot: { T: 30, w: wOf(30, 50) }, arctic: { T: -10, w: wOf(-10, 100) }, desert: { T: 35, w: wOf(35, 20) },
  cabin: { T: 22, w: 0.09, p: 800 }, cabin2: { T: 22, w: wOf(22, 15, 800), p: 800 }, office: { T: 22, w: wOf(22, 45), p: 1013 }, frostair: { mT: 2, mrh: 45 },
};
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; for (const n in DEF) S[n] = s[n] !== undefined ? s[n] : DEF[n]; setMode(s.mode, s.t || 0, s.view, s.play !== undefined ? s.play : true); boxStep(0, true); if (S.can) A.can = 0; }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const valOf = (k, v) => typeof DEF[k] === 'number' ? +v : typeof DEF[k] === 'boolean' ? v === '1' : v;
function isActive(c) { const [k, v] = c.split(':'); if (k === 'view') return S.view === v; if (k === 'pre') return Object.keys(PRE[v]).every(q => S[q] === PRE[v][q]); if (k === 'air') { const [a, b] = v.split('/'); return S.uT === +a && S.uTd === +b; } return k in DEF ? S[k] === valOf(k, v) : false; }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); return; }
  // «Watch from the start» heisst: an den Anfang dieser Lektion
  if (k === 't') { S.t = clamp(v === '0' && curLes >= 0 ? lessonItems[curLes].set.t || 0 : +v, 0, endT()); S.play = v === '0' || !(S.mode === 'up' && +v >= 11) && !(S.mode === 'meas' && +v > 30); shadowT = 0; changed(); syncUi(); return; }
  if (k === 'pre') Object.assign(S, PRE[v]); else if (k === 'air') { const [a, b] = v.split('/'); S.uT = +a; S.uTd = +b; } else if (k in DEF) S[k] = valOf(k, v); else return;
  if (k === 'proc') { clk = 0; S.play = true; } if (k === 'pre' && v === 'frostair') { S.t = 0; S.play = true; } if (k === 'can' && S.can) A.can = 0; if (k === 'w' && S.pan) { A.w = S.w; S.play = true; }
  restart();
}
