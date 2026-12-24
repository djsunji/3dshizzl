// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Reiter, Lage, Zeit und Ansicht ein (Rest = DEF).
// Zahlen mit data-v kommen aus den Läufen des ECMWF (lesNums), damit Text und Bild immer zusammenpassen.
const LESSONS = [
  { g: 'The start' },
  { t: 'One storm, 50 forecasts', s: 'What this app shows', set: { view: 'maps', ld: 6, tru: true },
    b: `<p>These are real forecasts for <b>2 November 2023</b>, the day storm Ciarán hit Brittany. The European centre ECMWF calculated the same day <b>50 times</b>, six days ahead. Each map is one run. The deep blue hole is the storm.</p><p>All runs see a storm. No two put it in the same place. The map at the bottom shows what really happened.</p>
<ul><li>Press play. The forecasts get younger, from 8 days to 1 day before. Watch the maps become alike.</li><li>Tap one map to pick a run.</li></ul>`,
    acts: [['ld:8', '8 days before'], ['ld:4', '4 days'], ['ld:1', '1 day'], ['play:1', 'Play']],
    x: 'A modern forecast is not one calculation. It is a group of runs, called an ensemble.',
    q: { q: 'Why does a weather centre calculate the same day 50 times?', a: ['To see how certain the forecast is', 'To find the run with the best weather', 'Because each country needs its own run', 'To replace the observations'], c: 0, why: 'If the runs agree, the forecast is reliable. If they differ, it is uncertain.' } },
  { t: 'The first guess', s: 'Every forecast starts with an old one', set: { mode: 'obs' },
    b: `<p>A computer must know the weather <b>now</b>, everywhere, before it can calculate tomorrow. Nobody can measure everywhere. So it begins with the last short forecast. This is the <b>first guess</b>.</p><p>The landscape shows its errors. Red hills: the 500 hPa surface is too high. Blue holes: it is too low. White is right.</p>
<ul><li>Find the largest error.</li><li>Compare first guess and truth on the chart.</li></ul><p>The errors here are enlarged for teaching. A real first guess is only a few hours old and much better.</p>`,
    acts: [['view:err', 'Error landscape'], ['view:chart', 'As a chart']],
    x: 'The first guess is a short-range forecast from the run before. It gives values where there are no observations.',
    q: { q: 'What is the first guess of a forecast model?', a: ['A short forecast from the previous run', 'The opinion of the forecaster', 'The average weather of the season', 'The last METAR of each airport'], c: 0, why: 'The last run already knows a lot about the present. Observations then correct it.' } },
  { t: 'Observations correct it', s: 'The analysis', set: { mode: 'obs', net: 'b' },
    b: `<p>Now the observations come in. Where a report differs from the first guess, the computer pulls the field towards the report. The result is the <b>analysis</b>: the best picture of the weather now.</p>
<ul><li>Add one network after the other. Watch the hills and holes shrink.</li><li>Which regions stay wrong with balloons only? Look at the ocean.</li></ul><p>ECMWF receives about 800 million observations a day and uses about 60 million of them. Most come from satellites.</p>`,
    acts: [['net:', 'None'], ['net:b', 'Balloons'], ['net:ba', '+ aircraft'], ['net:bag', '+ ground'], ['net:bags', '+ satellites']],
    x: 'Analysis = first guess corrected with observations. This step is called data assimilation.',
    q: { q: 'What is the analysis?', a: ['The best estimate of the present weather on the grid', 'A forecast for the next day', 'A list of all METARs', 'A check of yesterday’s forecast'], c: 0, why: 'It combines the first guess with the observations. The forecast then starts from it.' } },
  { t: 'Your aircraft reports too', s: 'Wind and temperature from airliners', set: { mode: 'obs', net: 'a' },
    b: `<p>Many airliners send wind and temperature automatically. They measure at cruising level, and also during climb and descent at airports.</p><p>In spring 2020 there was little traffic. Over Europe, about 65 % of these reports were missing. Tests showed: without any aircraft reports, short forecasts of wind and temperature near cruising level get up to 15 % worse.</p>
<ul><li>See where the aircraft help. The errors vanish along the routes.</li><li>Far from the routes nothing changes.</li></ul>`,
    acts: [['net:', 'No reports'], ['net:a', 'Aircraft'], ['net:b', 'Balloons'], ['net:ba', 'Both']],
    x: 'Aircraft reports (AMDAR, AIREP) matter most near the jet stream level, where few other instruments measure the wind directly.',
    q: { q: 'At which height do automatic aircraft reports help the forecast most?', a: ['Near cruising level', 'In the lowest 100 ft', 'Above 60,000 ft', 'Only inside clouds'], c: 0, why: 'Most reports come from airliners in cruise, roughly between 250 and 200 hPa.' } },
  { t: 'Never perfect', s: 'What is left over', set: { mode: 'obs', net: 'bags', cas: 'darragh' },
    b: `<p>All networks are on. The error is small, but it is <b>not zero</b>. Every instrument has its own error, and between the stations nobody measures.</p><p>Nobody knows where the remaining errors are. So the centre starts many runs. Each one begins with a slightly different analysis, inside this small uncertainty.</p>
<ul><li>Switch a network off and on again.</li><li>Then see what the small errors do in 50 runs.</li></ul>`,
    acts: [['net:bags', 'All networks'], ['net:bag', 'No satellites'], ['mode:ens|view:tree|cas:ciaran|h:144', 'What the errors do']],
    x: 'Main sources of forecast error: errors in the analysis, and simplifications in the model.',
    q: { q: 'Why are the 50 runs started with small differences?', a: ['Because the real state is known only approximately', 'Because the computers make random mistakes', 'To cover 50 different regions', 'To get 50 different valid times'], c: 0, why: 'Each start is a possible truth. The spread shows what the uncertainty can become.' } },

  { g: 'The grid' },
  { t: 'The world in boxes', s: 'Grid cells', set: { mode: 'grid', cell: 31 },
    b: `<p>A computer cannot calculate every point of the air. It cuts the atmosphere into <b>cells</b>. Each cell has one temperature, one wind, one humidity, and one height of the ground.</p><p>You see the Alps from Lake Constance to the Po plain. The cells are 31 km wide.</p>
<ul><li>Go through the sizes. When do you see a valley for the first time?</li><li>Go back to the real terrain to compare.</li></ul>`,
    acts: [['cell:100', '100 km'], ['cell:31', '31 km'], ['cell:9', '9 km'], ['cell:2.1', '2.1 km'], ['cell:0', 'Real']],
    x: 'Numerical weather prediction solves the equations of motion, heat and moisture on a grid, step by step in time.',
    q: { q: 'What does a model know about the weather inside one grid cell?', a: ['Only one mean value for each quantity', 'Every shower', 'The weather at each village', 'Nothing at all'], c: 0, why: 'Everything smaller than the cell is averaged or estimated.' } },
  { t: 'Your valley is missing', s: 'Wrong height, wrong temperature', set: { mode: 'grid', cell: 9, pl: 'Sion' },
    b: `<p>Sion lies in the deep Rhone valley, at <b>482 m</b>. In a grid of 9 km the cell also contains the slopes. The model ground there is at <b><span data-v="hSion"></span> m</b>.</p><p>Higher means colder. Without a correction the model is <b><span data-v="tSion"></span> °C</b> too cold in Sion. On the Jungfraujoch it is the other way round: the summit is cut off, and the model is too warm.</p>
<ul><li>Make the cells smaller and read the label.</li><li>Tap other places.</li></ul>`,
    acts: [['cell:31|pl:Sion', 'Sion, 31 km'], ['cell:9|pl:Sion', '9 km'], ['cell:1|pl:Sion', '1 km'], ['cell:9|pl:Jungfraujoch', 'Jungfraujoch'], ['cell:9|pl:Samedan', 'Samedan']],
    x: 'In the mountains compare the model height with the real height. The TAF is written by a forecaster who knows this. Raw model values in an app are not.',
    q: { q: 'A weather app takes raw values from a coarse model. What do you expect at an airport in a deep Alpine valley?', a: ['The model ground is too high, so its temperature is too low', 'The model ground is too low, so its temperature is too low', 'The temperature is always right', 'The pressure is always wrong by 100 hPa'], c: 0, why: 'The cell mixes valley and slopes. Its ground lies higher than the airport.' } },
  { t: 'Half the size, eight times the work', s: 'Why not simply use 100 m?', set: { mode: 'grid', cell: 2.1 },
    b: `<p>Halve the cell size. You need two times more cells to the east and two times more to the north. The time step must be half as long too. That is <b>2 × 2 × 2 = 8</b> times the work.</p><p><canvas class="scr chart" id="lesCv" data-f="cost" width="720" height="250" aria-label="One large cell with one step becomes four small cells with two steps, eight times the work"></canvas></p>
<ul><li>MeteoSwiss calculates the Alps with cells of 1 km, but only for 33 hours.</li><li>With 2.1 km it reaches 5 days.</li><li>ECMWF covers the whole Earth with about 9 km for 15 days.</li></ul>`,
    acts: [['cell:9', '9 km, whole Earth'], ['cell:2.1', '2.1 km, 5 days'], ['cell:1', '1 km, 33 hours'], ['tab:grid', 'Compare the work']],
    x: 'Global model: large area, long range, coarse grid. Local model: small area, short range, fine grid.',
    q: { q: 'The cell size of a model is halved, with the same levels. How does the work change?', a: ['About eight times more', 'About twice more', 'It stays the same', 'About half'], c: 0, why: 'Twice the cells in two directions, and twice the time steps.' } },
  { t: 'Clouds smaller than a cell', s: 'Estimated, not calculated', set: { mode: 'grid', cell: 0, sky: 'cu' },
    b: `<p>A summer afternoon over the Alps: many cumulus clouds and one thunderstorm. Most clouds are only a few kilometres wide.</p><p>In a 9 km grid they fall through. A cell only knows “30 % cloud”. The effect of the hidden clouds and showers is <b>estimated</b> with a rule. This is called <b>parameterisation</b>.</p>
<ul><li>Switch to 9 km. Can you still see single clouds?</li><li>With 1 or 2 km cells the thunderstorm appears as a tower of its own.</li></ul>`,
    acts: [['cell:0|sky:cu', 'Real clouds'], ['cell:9|sky:cu', '9 km'], ['cell:2.1|sky:cu', '2.1 km'], ['cell:1|sky:cu', '1 km']],
    x: 'Showers, thunderstorms, turbulence and fog patches are smaller than the cells of a global model. It gives their likely area, not the exact place.',
    q: { q: 'What does parameterisation mean in a weather model?', a: ['The effect of small processes is estimated from the values of the cell', 'The grid is made finer where a storm is', 'The forecaster draws the clouds by hand', 'The model leaves out all clouds'], c: 0, why: 'Single showers are too small for the grid. Their mean effect on the cell is still needed.' } },
  { t: 'Fog in the wrong place', s: 'The Swiss Plateau in winter', set: { mode: 'grid', cell: 0, sky: 'fog' },
    b: `<p>A winter morning. Fog fills the Swiss Plateau and the Po plain up to 850 m. The mountains are in sunshine.</p><p>In the model a cell is full of fog or free. Look at the edges: valleys with fog disappear, because the model ground there is above the fog.</p>
<ul><li>Compare 9 km with 2.1 km.</li><li>Imagine your airport in one of the narrow valleys.</li></ul>`,
    acts: [['cell:0|sky:fog', 'Real fog'], ['cell:31|sky:fog', '31 km'], ['cell:9|sky:fog', '9 km'], ['cell:2.1|sky:fog', '2.1 km']],
    x: 'Fog and low stratus are among the hardest things to forecast. Use the TAF, the latest METARs and webcams, not only a model.',
    q: { q: 'Why can a coarse model miss fog in a narrow valley?', a: ['Its ground there lies higher than the top of the fog', 'Fog is always calculated exactly', 'Fog exists only over the sea', 'The model has no humidity'], c: 0, why: 'The cell mixes valley and slopes. The low valley floor does not exist in the model.' } },
  { t: 'Many thin layers', s: 'Levels that follow the ground', set: { mode: 'grid', view: 'side', cell: 9, lev: true },
    b: `<p>The cells are also stacked. Near the ground the <b>levels</b> follow the terrain and lie close together. Higher up they become flat and lie further apart.</p><p>The drawing has 26 levels. ECMWF uses 137 up to about 80 km, the ICON model of MeteoSwiss uses 80.</p>
<ul><li>Why are they so close at the bottom? Inversions, fog and wind shear are thin.</li></ul>`,
    acts: [['cell:31', '31 km'], ['cell:9', '9 km'], ['cell:1', '1 km'], ['cell:0', 'Real terrain']],
    x: 'A thin inversion or a narrow wind shear layer can lie between two levels. Then the model shows it too weak.',
    q: { q: 'Where are the levels of a weather model closest together?', a: ['Near the ground', 'At 30 km', 'Exactly at FL340 only', 'Above the mountains only'], c: 0, why: 'Near the ground the values change quickly with height, and most of our weather happens there.' } },

  { g: 'Many runs' },
  { t: '50 balloons from one place', s: 'Small differences grow', set: { view: 'tree', t: 0, play: true },
    b: `<p>In every run a balloon starts at <b>Shannon</b> and drifts at 18,000 ft. Up in the picture means later. Each line is one run.</p><p>For two days all balloons stay close together. Then the lines fan out. After six days some are over Greenland and others over Russia.</p>
<ul><li>Stop at day 2, 4 and 6 and read the distance.</li><li>Show what happened. Does the pink line stay inside the bundle?</li></ul>`,
    acts: [['h:48', 'Day 2'], ['h:96', 'Day 4'], ['h:144', 'Day 6'], ['h:144|tru:1', 'What happened'], ['play:1', 'Play']],
    x: 'The spread of an ensemble grows with the length of the forecast.',
    q: { q: 'How does the spread between the runs change with time?', a: ['It grows', 'It shrinks', 'It stays the same', 'It is largest at the start'], c: 0, why: 'Small differences at the start get larger with every day.' } },
  { t: 'The spaghetti chart', s: 'Two lines from every run', set: { view: 'lines', t: 24 },
    b: `<p>Each run draws the same two contour lines of the 500 hPa chart. Blue is the lower one, orange the higher one. The strong westerly wind blows between them.</p><p>Lines on top of each other: all runs agree. A tangle: nobody knows yet.</p>
<ul><li>Go from day 1 to day 8.</li><li>At day 6 the runs agree on the large trough near Ireland. North of it they do not.</li></ul>`,
    acts: [['h:24', 'Day 1'], ['h:96', 'Day 4'], ['h:144', 'Day 6'], ['h:192', 'Day 8'], ['h:144|tru:1', 'What happened']],
    x: 'Spaghetti chart: tight lines mean high confidence, wide lines mean low confidence.',
    q: { q: 'On a spaghetti chart the lines lie close together over Spain and far apart over Norway. What does it mean?', a: ['The forecast is more certain over Spain', 'The wind is stronger over Norway', 'It will rain in Norway', 'The pressure is higher in Spain'], c: 0, why: 'The distance between the lines shows how much the runs disagree. It says nothing about the wind in one run.' } },
  { t: 'The mean and the spread', s: 'A smooth chart can hide a storm', set: { cas: 'ciaran', view: 'lines', map: 'mean', t: 144 },
    b: `<p>The black lines are the <b>mean</b> of all 50 runs. The colours show the <b>spread</b>: yellow is small, red is large.</p><p>In the mean the low has <b><span data-v="lowMean"></span> hPa</b>. In the single runs it is much deeper, about <b><span data-v="lowRun"></span> hPa</b>. The lows lie in different places, so the mean smears them out.</p>
<ul><li>Show what happened. The real lines are closer together, so the real wind was stronger.</li></ul>`,
    acts: [['h:48', 'Day 2'], ['h:144', 'Day 6'], ['h:144|tru:1', 'What happened'], ['view:maps|ld:6', 'The single runs']],
    x: 'The ensemble mean is on average the best single chart, but it smooths out storms. Never read the maximum wind from it.',
    q: { q: 'Why is the low in the ensemble mean weaker than in the single runs?', a: ['The lows are in different places and the mean smears them', 'The mean uses fewer observations', 'The runs always exaggerate', 'The mean is made for a higher level'], c: 0, why: 'One run has the low here, another there. The average is a wide and shallow low.' } },
  { t: 'When the runs do not agree', s: 'Storm Darragh', set: { cas: 'darragh', view: 'prob', q: 's', ld: 6, tru: true },
    b: `<p>December 2024. Each blue dot is the centre of the low in one run. Higher dots are deeper lows. The pink dot is storm Darragh as it really was.</p><p>Six days before, only <b><span data-v="d6"></span> of 50</b> runs had the low within 300 km of the real place. Three days before it was still only <b><span data-v="d3"></span></b>. Then the picture became clear: <b><span data-v="d2"></span></b> two days before.</p>
<ul><li>Go through the days.</li><li>Compare with Ciarán.</li></ul>`,
    acts: [['cas:darragh|q:s|ld:6', '6 days'], ['cas:darragh|q:s|ld:3', '3 days'], ['cas:darragh|q:s|ld:2', '2 days'], ['cas:darragh|q:s|ld:1', '1 day'], ['cas:ciaran|q:s|ld:3', 'Ciarán, 3 days']],
    x: 'How far ahead a forecast is good depends on the situation. The spread of the runs tells you which kind of day it is.',
    q: { q: 'Two storms are forecast, both three days ahead. For one, the runs agree. For the other, they are spread over 1,000 km. What do you do?', a: ['Trust the first forecast more and watch the updates of the second', 'Trust both the same, both are three days ahead', 'Ignore both', 'Use the deepest run for both'], c: 0, why: 'The number of days alone does not tell you how good a forecast is.' } },
  { t: 'From runs to a chance', s: 'Counting', set: { view: 'prob', q: 'w', ld: 6 },
    b: `<p>Count the runs with a mean wind of <b>30 kt</b> or more. 10 of 50 runs is a chance of 20 %. The hills show this chance on the map.</p><p>In Brest it was <b><span data-v="b6"></span> %</b> six days before, <b><span data-v="b3"></span> %</b> three days before and <b><span data-v="b1"></span> %</b> on the day before. The storm came with <b><span data-v="bw"></span> kt</b>.</p><canvas class="scr chart" id="lesCv" data-f="days" width="720" height="300" aria-label="Chance of 30 kt or more in Brest for forecasts made 8 to 1 days before"></canvas>
<ul><li>Press play. The hill gets higher and narrower.</li></ul>`,
    acts: [['ld:7', '7 days'], ['ld:4', '4 days'], ['ld:1', '1 day'], ['tru:1', 'What happened'], ['play:1|tru:0', 'Play']],
    x: 'Probability = share of the runs in which the event happens. A small chance of a dangerous event is still important.',
    q: { q: 'In 15 of 50 runs the visibility falls below your minimum. What is the chance?', a: ['30 %', '15 %', '50 %', '70 %'], c: 0, why: '15 divided by 50 is 0.30, so 30 %.' } },
  { t: 'One place, all runs', s: 'The fan', set: { view: 'lines', t: 144, at: 'Brest', pv: 'p' },
    b: `<p>This is the forecast for one place, <b>Brest</b>. Every thin line is a run. The dark band holds half of the runs, the light band 8 of 10.</p><p><canvas class="scr chart" id="lesCv" data-f="plume" width="720" height="420" aria-label="Pressure in Brest in all 50 runs over ten days"></canvas></p><canvas class="scr chart" id="lesCv" data-f="plume" width="720" height="420" aria-label="Pressure in Brest in all 50 runs over ten days"></canvas>
<ul><li>Until day 5 the fan is narrow. Then it opens.</li><li>Show what happened. The pressure fell to <b><span data-v="bpT"></span> hPa</b>, lower than in all 50 runs. Rare, but possible.</li></ul>`,
    acts: [['pv:p', 'Pressure'], ['pv:w', 'Wind'], ['pv:r', 'Rain'], ['tru:1', 'What happened'], ['tru:0', 'Hide it']],
    x: 'Reality can lie outside the fan. The runs do not cover everything that is possible.',
    q: { q: 'The pressure at your destination turns out lower than in any run of the ensemble. What does it mean?', a: ['Rare, but it happens: 50 runs do not cover everything', 'The altimeter must be wrong', 'The forecast had no value', 'It is impossible'], c: 0, why: 'The runs are samples. With only 50 of them, reality sometimes lies outside.' } },
  { t: 'Read the latest one', s: 'Heat in Paris, and in Berlin', set: { cas: 'heat', view: 'prob', q: 'h', ld: 6, at: 'Berlin' },
    b: `<p>1 July 2025. How likely are <b>32 °C</b> or more at 12 UTC?</p><p><b>Paris:</b> <span data-v="hp6"></span> % six days before, <span data-v="hp1"></span> % the day before. It got <span data-v="hpT"></span> °C.</p><p><b>Berlin:</b> <span data-v="hb6"></span> % six days before. Three days before it was only <span data-v="hb3"></span> %. It got <span data-v="hbT"></span> °C.</p><canvas class="scr chart" id="lesCv" data-f="days" width="720" height="300" aria-label="Chance of 32 °C or more for forecasts made 8 to 1 days before"></canvas>
<ul><li>Even a high chance can change. Look at the bars for both cities.</li></ul>`,
    acts: [['at:Paris|ld:6', 'Paris'], ['at:Berlin|ld:6', 'Berlin'], ['at:Berlin|ld:3', 'Berlin, 3 days'], ['at:Berlin|ld:1', 'Berlin, 1 day']],
    x: 'Always use the most recent forecast. A new TAF replaces the old one completely.',
    q: { q: 'Your briefing from yesterday evening says one thing, the new TAF another. Which one counts?', a: ['The new TAF', 'The older one, because it was calm to prepare', 'The mean of both', 'The one with the better weather'], c: 0, why: 'The newer forecast knows more observations. At any time only one TAF is valid for an aerodrome.' } },

  { g: 'The limits' },
  { t: 'The butterfly', s: 'A tiny weather model', set: { mode: 'chaos', p0: 'calm', ct: 0, play: true },
    b: `<p>In 1963 Edward Lorenz reduced the weather to three numbers. You see them as a point in space. It runs around the two wings and never repeats itself.</p><p>Here 300 runs start almost at the same point. This start is a calm one: they stay together for a long time.</p>
<ul><li>Watch the group on its way.</li><li>When does it break up?</li></ul>`,
    acts: [['ct:0', 'Start'], ['ct:4', 'Time 4'], ['p0:calm|ct:0|play:1', 'Play again'], ['view:front', 'From the front']],
    x: 'The atmosphere is chaotic: it follows exact laws, but tiny differences at the start become large.',
    q: { q: 'What does it mean that the atmosphere is chaotic?', a: ['Tiny differences at the start grow into large ones', 'It follows no physical laws', 'Forecasts are never useful', 'The weather is the same every year'], c: 0, why: 'The laws are exact, but we never know the start exactly.' } },
  { t: 'It depends on the start', s: 'Good days and bad days', set: { mode: 'chaos', p0: 'later', ct: 0, play: true },
    b: `<p>Same model, same error at the start, but a different place on the butterfly. The group comes to the crossing between the wings. Some runs turn left, some turn right.</p><p>Suddenly there are <b>two possible kinds of weather</b>. The mean lies between them, where hardly any run is.</p>
<ul><li>Compare the three starts.</li><li>Read the share of the runs in each wing. This is a probability forecast.</li></ul>`,
    acts: [['p0:calm|ct:0|play:1', 'Calm region'], ['p0:later|ct:0|play:1', 'Splits later'], ['p0:soon|ct:0|play:1', 'Splits early'], ['p0:later|ct:4', 'Stop at time 4']],
    x: 'Two groups of runs mean two scenarios, for example “front has passed” or “front still here”. The average of both is no real scenario.',
    q: { q: 'Half of the runs bring a front before your arrival, half after it. What do you plan?', a: ['For both scenarios, with fuel and an alternate', 'For the average of both', 'For the better one', 'For no weather at all'], c: 0, why: 'The average, a weak front exactly at your arrival, may not happen in any run.' } },
  { t: 'A better start helps only a little', s: 'The wall', set: { mode: 'chaos', p0: 'soon', eps: 0.1, ct: 0, play: true },
    b: `<p>What if we measure ten times better? The bars show how long two runs of the small model stay close together.</p><p><canvas class="scr chart" id="lesCv" data-f="hor" width="720" height="330" aria-label="Useful time for five start errors from 1 to 0.0001"></canvas></p><p>Ten times better adds about <b>2.5</b> time units, every time the same small step. The forecast never becomes endless.</p>
<ul><li>Change the error at the start. When does the group split now?</li></ul>`,
    acts: [['eps:0.1|ct:0|play:1', 'Error 0.1'], ['eps:0.6|ct:0|play:1', 'Error 0.6'], ['eps:2|ct:0|play:1', 'Error 2']],
    x: 'Scientists estimate the limit for daily weather at two to three weeks. Climate and seasonal averages are a different question.',
    q: { q: 'What happens if all measurements become ten times better?', a: ['Useful forecasts get longer by a fixed step', 'Forecasts become ten times longer', 'Forecasts become perfect', 'Nothing at all'], c: 0, why: 'Errors grow faster and faster, so a much better start wins only a limited time.' } },
  { t: 'How good are forecasts?', s: 'Measured over a whole year', set: { view: 'lines', t: 240, tru: true },
    b: `<p>The curves show the mean error of the 500 hPa height over Europe in 2020. The dashed line is the error if you only use the <b>average for the season</b>.</p><p><canvas class="scr chart" id="lesCv" data-f="skill" width="720" height="420" aria-label="Error in metres against forecast days for no change, one run and the mean of 50 runs"></canvas></p>
<ul><li>“Tomorrow like today” is worse than the season average after two to three days.</li><li>One run is worse after about ten days.</li><li>The mean of 50 runs stays better for two weeks, because it leaves out what is uncertain.</li></ul>`,
    acts: [['h:72', 'Day 3'], ['h:144', 'Day 6'], ['h:240', 'Day 10']],
    x: 'Rule of thumb: details such as fog, showers and gusts for hours to a day or two, fronts for some days, the general pattern for a week or more.',
    q: { q: 'What can a ten-day forecast tell you at best?', a: ['The general pattern, with a probability', 'The visibility at your landing time', 'The exact time of a front', 'The place of a thunderstorm'], c: 0, why: 'Details are lost after a few days. The large pattern lasts longer.' } },

  { g: 'Using it as a pilot' },
  { t: 'How old is my forecast?', s: 'Four times a day', set: { view: 'maps', ld: 1, tru: true },
    b: `<p>ECMWF starts new runs four times a day, from the weather at <b>00, 06, 12 and 18 UTC</b>.</p><p><canvas class="scr chart" id="lesCv" data-f="runs" width="720" height="330" aria-label="Runs of 00 and 12 UTC reach 15 days, 06 and 18 UTC reach 6 days"></canvas></p><p>Collecting the observations and calculating takes hours. When you see a chart, the observations behind it are already some hours old.</p>
<ul><li>On a chart look for two times: the time of the data, and the time for which the chart is valid.</li></ul>`,
    acts: [['ld:1', '1 day before'], ['ld:2', '2 days'], ['ld:3', '3 days']],
    x: 'Check the validity of every chart. A fixed-time chart (such as SIGWX) shows one moment, not a period.',
    q: { q: 'A chart was calculated from the 00 UTC data and is valid at 12 UTC. What does it show?', a: ['The forecast for 12 UTC', 'The weather at 00 UTC', 'The mean from 00 to 12 UTC', 'The observations of 12 UTC'], c: 0, why: 'The valid time tells you for which moment the chart is made. The data time tells you how old it is.' } },
  { t: 'PROB30 in a TAF', s: 'A chance in the code', set: { view: 'prob', q: 'w', ld: 4 },
    b: `<p>You already know this idea. Four days before storm Ciarán, <b><span data-v="b4"></span> %</b> of the runs had 30 kt or more in Brest.</p><p><code>PROB30 0306/0309 0800 FG</code> means: a chance of 30 % that fog reduces the visibility to 800 m between 06 and 09 UTC on the 3rd.</p>
<ul><li>In a TAF you only find <b>PROB30</b> and <b>PROB40</b>.</li><li>Less than 30 % is not written.</li><li>From 50 % the change goes into the forecast itself: BECMG, TEMPO or FM.</li></ul>`,
    acts: [['ld:4|tru:0', 'Chance, 4 days'], ['ld:1|tru:0', '1 day'], ['tru:1', 'What happened']],
    x: 'PROB30 and PROB40 describe a chance, TEMPO describes short changes. PROB30 TEMPO combines both.',
    q: { q: 'What does PROB40 in a TAF mean?', a: ['A chance of 40 % that the change happens', 'The change lasts 40 minutes', 'The change covers 40 % of the sky', '40 % of forecasters agree'], c: 0, why: 'It is the probability of the conditions that follow, in the given period.' } },
  { t: 'Wind and weather for your route', s: 'World area forecasts', set: { cas: 'ciaran', view: 'sky', tru: true },
    b: `<p>Two centres make the forecasts for international aviation: <b>London</b> and <b>Washington</b>. They are the World Area Forecast Centres (WAFC).</p><ul><li>They send wind, temperature, tropopause, icing, turbulence and CB data on a global grid, <b>four times a day</b>.</li><li>Your flight plan uses this wind and temperature.</li><li>The SIGWX chart shows significant weather at a fixed time.</li></ul><p>For the aerodrome you use the TAF. It is valid for 9 to 30 hours. The TREND after a METAR covers 2 hours.</p>
<ul><li>Compare one run with the real sky. Which clouds would matter for your route?</li></ul>`,
    acts: [['tru:1', 'Real sky'], ['tru:0|mem:0', 'Run 1'], ['tru:0|mem:19', 'Run 20'], ['tru:0|mem:39', 'Run 40']],
    x: 'WAFCs: London and Washington. TREND: 2 hours. TAF: 9 to 30 hours.',
    q: { q: 'Which centres produce the global wind and temperature forecasts for aviation?', a: ['WAFC London and WAFC Washington', 'VAAC Toulouse and VAAC Darwin', 'Each airline for itself', 'The tower of the destination'], c: 0, why: 'The World Area Forecast System has two centres that can replace each other. A VAAC is for volcanic ash.' } },
  { t: 'Forecasts from AI', s: 'Trained on old weather', set: { view: 'maps', ld: 5, tru: true },
    b: `<p>Since 2025 ECMWF also runs an ensemble with <b>artificial intelligence</b>. It does not solve the equations. It learned from decades of past weather.</p><p><canvas class="scr chart" id="lesCv" data-f="skill" data-ai="1" width="720" height="420" aria-label="Error of an AI forecast compared with the mean of 50 runs"></canvas></p>
<ul><li>It is more than ten times faster and needs about 1,000 times less energy.</li><li>On many measures it is as good or better.</li><li>Its cells are 31 km wide, and it still needs the analysis from the normal system to start.</li></ul>`,
    acts: [['ld:5', '5 days before'], ['ld:3', '3 days'], ['ld:1', '1 day']],
    x: 'You will not find AI models in the exam yet. The rules stay the same: check the valid time, the grid and the uncertainty.',
    q: { q: 'What does an AI forecast of ECMWF still need?', a: ['An analysis of the present weather', 'A supercomputer that solves all equations', 'A pilot report every minute', 'A grid of 100 m'], c: 0, why: 'It must know where to start. The analysis comes from observations and the normal model.' } },
  { t: 'Your checklist', s: 'Everything together', set: { cas: 'darragh', view: 'tree', bal: 'Azores', t: 0, play: true },
    b: `<ol><li><b>How old</b> is the forecast? Take the newest.</li><li><b>How far ahead?</b> Details for a day, the pattern for a week.</li><li><b>How sure?</b> Look for PROB, TEMPO and large changes from one forecast to the next.</li><li><b>How small</b> is the phenomenon? Fog, showers and valley winds slip through the grid.</li><li><b>What if</b> it is worse? Plan fuel, an alternate and a time for the decision.</li></ol>
<ul><li>See once more how 50 balloons part.</li></ul>`,
    acts: [['cas:darragh|bal:Azores|h:0|play:1', 'Darragh'], ['cas:heat|bal:Azores|h:0|play:1', 'Heatwave'], ['cas:ciaran|bal:Shannon|h:0|play:1', 'Ciarán'], ['tab:practice', 'To the quiz']],
    x: 'A forecast is a probability, even when it is written as one line. Plan for the forecast and be ready for the rest.',
    q: { q: 'The TAF for your arrival gives good weather with PROB30 0600 FG. What is the best plan?', a: ['Go, with enough fuel and a suitable alternate', 'Ignore it, 30 % is almost zero', 'Cancel the flight in every case', 'Wait until PROB30 becomes PROB100'], c: 0, why: 'In about three of ten such cases the fog comes. Planning makes it harmless.' } },
];
// Zahl und % bleiben zusammen
for (const l of LESSONS) if (l.b) l.b = l.b.replace(/(\d|<\/span>) (%|kt|m|hPa|°C)(?![a-z])/g, '$1\u00a0$2');
let LES = null, curL = -1;
const freshS = s => { Object.assign(S, DEF, s); if (s.mode === 'chaos' && s.play === undefined) S.play = !s.ct; };
function openLesson(k) { curL = k; quizOff(); const s = LESSONS.filter(x => !x.g)[k].set; freshS(s); if (needRun()) loadRun(S.cas); buildViews(); go(S.mode === 'ens' || s.view ? S.view : MV[S.mode][0][0]); syncUi(); lesAfter(); }
let NV = {};                                                               // Zahlen im Text aus den Läufen, sobald die Lage geladen ist
function lesNums() {
  const has = k => !!FC.RUN[k], set = (k, f) => { if (NV[k] === undefined) NV[k] = f(); };
  if (has('ciaran')) { const R = FC.RUN.ciaran, pc = (d, n) => R.pc.w[FC.lead(R, d)][R.city.find(c => c.n === n).i]; for (const d of [6, 4, 3, 1]) set('b' + d, () => pc(d, 'Brest')); set('bw', () => Math.round(FC.plume(R, 'Brest', 'w', 50)[24])); set('bpT', () => Math.round(FC.plume(R, 'Brest', 'p', 50)[24])); set('lowMean', () => Math.round(Math.min(...FC.stats(FC.runsAt(R, 'pm', 144)).m))); set('lowRun', () => Math.round(FC.pct(FC.lows(R, 6).L.map(l => l.p), 0.5))); }
  if (has('darragh')) for (const d of [6, 3, 2]) set('d' + d, () => FC.lows(FC.RUN.darragh, d).near);
  if (has('heat')) { const R = FC.RUN.heat, i = n => R.city.find(c => c.n === n).i; for (const [k, n] of [['hp', 'Paris'], ['hb', 'Berlin']]) { for (const d of [6, 3, 1]) set(k + d, () => R.pc.h[FC.lead(R, d)][i(n)]); set(k + 'T', () => Math.round(FC.plume(R, n, 't', 50)[24])); } }
  if (typeof HG !== 'undefined' && HG.al) { const p = FC.PLACES.find(q => q.n === 'Sion'), h = FC.cellAt(cellsOf(9), p.x, p.y) * 1000; set('hSion', () => fmt(h)); set('tSion', () => ((h - p.h) / 100 * 0.65).toFixed(1)); }
  return NV;
}
function drawLes() { const c = $('#lesCv'); if (c && FIG[c.dataset.f]) FIG[c.dataset.f](c); }
let lesK = '';
function lesAfter() { const e = $$('#lessons [data-v]'); if (e.length) { const o = lesNums(); e.forEach(x => { const v = o[x.dataset.v] === undefined ? '…' : String(o[x.dataset.v]); if (x.textContent !== v) x.textContent = v; }); } const c = $('#lesCv'); if (!c) { lesK = ''; return; } if (c.dataset.c || c.dataset.f === 'dots') loadRun(c.dataset.c || 'ciaran'); const k = [curL, c.dataset.f, S.cas, Object.keys(FC.RUN).length, tq(), S.at, S.pv, S.tru, S.hi, S.ld, S.q, S.p0, S.eps, S.ct.toFixed(1), S.view, isDark()].join(); if (k === lesK && c._d) return; lesK = k; c._d = 1; drawLes(); }
const NUMK = ['ld', 'mem', 'hi', 'cell', 'eps', 'ct'], BOOLK = ['tru', 'lev'];
function act(code) {
  let view = '', play = null, m = ''; const L = code.split('|'); if (/(^|\|)(h|ct|ld|p0|eps):/.test(code)) play = false; for (const c of L) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v); return; }
    if (k === 'view') view = v; else if (k === 'play') play = v === '1'; else if (k === 'mode') m = v; else if (k === 'cas') { S.cas = v; S.at = S.bal = S.q = ''; S.hi = -1; loadRun(v); } else if (k === 'h') S.t = +v; else S[k] = NUMK.includes(k) ? +v : BOOLK.includes(k) ? v === '1' : v;
  }
  if (m && m !== S.mode) { const k = Object.assign({}, S); S.mode = m; if (needRun()) loadRun(k.cas); buildViews(); go(view || MV[m][0][0], true); } else if (view) go(view); else if (/pl:|tru:/.test(code) && (S.mode === 'grid' || S.view === 'maps') || /q:|cas:/.test(code) && S.view === 'prob') go(S.view); if (play !== null) S.play = play; if (play) { if (S.mode === 'chaos' && !/ct:/.test(code) && S.ct >= CT - 0.01) S.ct = 0; } refresh(); syncUi();
}
const isActive = code => code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') return false; if (k === 'h') return S.play ? /play:1/.test(code) : Math.abs(S.t - v) < 0.05; if (k === 'ct') return S.play ? /play:1/.test(code) : Math.abs(S.ct - v) < 0.02; if (k === 'play') return S.play === (v === '1'); if (k === 'at') return AT() === v; if (k === 'q') return QK() === v; if (k === 'bal') return BL() === v; return BOOLK.includes(k) ? S[k] === (v === '1') : String(S[k]) === v; });
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'forecasts', open: openLesson, act, isActive, after: () => { lesK = ''; lesAfter(); } }); }
if (typeof module !== 'undefined') module.exports = LESSONS;
