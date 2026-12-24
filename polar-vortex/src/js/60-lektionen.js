// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Winter, Tag und Ansicht ein (alles andere fällt auf DEF zurück).
// Quellen stehen im README. Zahlen aus den Daten prüft pruefen.js.
const LESSONS = [
  { g: 'What the polar vortex is' },
  { t: 'A ring of wind above the pole', s: 'Far above the weather', labels: ['Polar vortex', 'Polar night jet'],
    set: { mode: 'vortex', view: 'side', y: 2020, at: 2, play: true },
    b: `<p>In winter a huge ring of <b>west wind</b> circles the North Pole, high in the <b>stratosphere</b>. This is the <b>polar vortex</b>. The coloured body is its edge, measured day by day from 12 to 40 km.</p>
<p>The white lines are air about 30 km up. The colour is the temperature: violet and blue are very cold, red is warmer.</p>
<ul><li>Look at it from above, then cut it open. Heights are stretched 45 times.</li></ul>`,
    acts: [['view:top', 'Above the pole'], ['view:side', 'From the side'], ['show:cut', 'Cut it open'], ['show:skin', 'Close it']],
    x: 'Polar vortex: a large cyclonic circulation in the winter stratosphere, westerly in both hemispheres, from about 15 km to above 50 km.',
    q: { q: 'Where is the stratospheric polar vortex?', a: ['In the stratosphere above the winter pole', 'In the troposphere over the tropics', 'At the ground around a deep low', 'In the stratosphere above the summer pole'], c: 0, why: 'It forms in the polar night, far above the clouds. In summer the wind there turns easterly and the vortex is gone.' } },
  { t: 'Who gets up there?', s: 'Aircraft, U-2 and balloon', labels: ['Weather balloon', 'A321neo', 'U-2', 'Vortex, strongest winds', 'Concorde'],
    set: { mode: 'vortex', view: 'mast', y: 2020, at: 16, mast: true, wind: 'off' },
    b: `<p>The mast has a long mark every 10 km. An airliner cruises at about <b>11 km</b>, just below or above the tropopause. Even Concorde and the U-2 stayed near the bottom of the vortex.</p>
<p>Only <b>weather balloons</b> climb right into it, to 30 or 35 km. Satellites see it from above.</p>
<ul><li>So you never fly through the vortex. You fly in the weather that it can steer.</li></ul>`,
    acts: [['view:mast', 'At the mast'], ['view:side', 'Whole vortex'], ['show:off', 'Hide the vortex'], ['show:skin', 'Show the vortex']],
    x: 'Airliners cruise at 9 to 13 km. The vortex is strongest at 30 to 50 km, where the pressure is 10 hPa and less.',
    q: { q: 'Which of these measures directly inside the vortex at 30 km?', a: ['A weather balloon', 'An airliner at FL 390', 'A METAR station', 'A weather radar'], c: 0, why: 'Radiosondes climb to about 30 to 35 km before the balloon bursts. Airliners stay below 13 km.' } },
  { t: 'Night makes it cold', s: 'Why there is a vortex', labels: ['Polar vortex', 'Polar night jet'],
    set: { mode: 'vortex', view: 'side', y: 2020, at: 38, show: 'cut', card: 'prof' },
    b: `<p>In the polar night no sun shines for weeks. Normally <b>ozone</b> absorbs sunlight and heats the stratosphere. Without sun the air cools to <b>−80 °C</b> about 20 km above the pole.</p>
<p>Further south the stratosphere stays warmer. This contrast between cold pole and warm south, together with the turning Earth, drives the <b>west wind</b>. It gets stronger with height.</p>
<ul><li>The cut shows the temperature. The white line is the edge of the vortex.</li></ul>`,
    acts: [['show:cut', 'Cut open'], ['view:euro', 'Over Europe'], ['show:skin', 'Close it'], ['view:side', 'From the side']],
    x: 'Thermal wind: cold pole, warmer mid latitudes, so westerlies increase with height. In the summer stratosphere the pole is warm and the wind is easterly.',
    q: { q: 'Why is the winter stratosphere over the pole so cold?', a: ['No sunlight reaches the ozone there', 'Clouds shade it', 'Snow on the ground cools it', 'The jet stream blows cold air up'], c: 0, why: 'Ozone heats the stratosphere by absorbing sunlight. In the polar night this heating is missing and the air only loses heat.' } },
  { t: 'Two different winds', s: 'Vortex and jet stream', labels: ['Polar night jet', 'Jet stream'],
    set: { mode: 'vortex', view: 'top', y: 2020, at: 29, wind: 'jet', play: true },
    b: `<p>In the news both are called «polar vortex», but they are two winds. The yellow lines are the <b>jet stream</b> at about <b>10 km</b>, where you fly. It bends and wanders south to 30 or 40° North.</p>
<p>The <b>polar night jet</b> blows about 30 km up around the edge of the vortex, near 60° North. It exists only in winter.</p>
<ul><li>Switch between the two and compare the shape.</li></ul>`,
    acts: [['wind:jet', 'Jet stream, 10 km'], ['wind:hi', 'Vortex, 30 km'], ['run:0', 'Stop'], ['run:1', 'Play']],
    x: 'Polar front jet: about 300 to 250 hPa, all year. Polar night jet: about 10 hPa and higher, winter only.',
    q: { q: 'Which statement is correct?', a: ['The jet stream is at about 10 km, the polar night jet at about 30 km and higher', 'Both are the same wind', 'The polar night jet is at 5 km', 'The jet stream exists only in winter'], c: 0, why: 'There are 20 km between them. They influence each other, but they are separate winds.' } },
  { t: 'How it is measured', s: '60° North and 10 hPa', labels: ['Polar night jet', 'Polar vortex'], vals: true,
    set: { mode: 'vortex', view: 'top', y: 2020, at: 38 },
    b: `<p>One number tells how strong the vortex is: the <b>average west wind around the circle of 60° North at 10 hPa</b>, about 30 km up.</p>
<p>The card shows it through the winter. Around Christmas about 35 m/s, or 70 kt, is normal. Later the average drops, because some winters have a warming. In the winter 2019/20 it reached 66 m/s, almost 130 kt. At 50 m/s the air needs only 4 to 5 days for one lap.</p>
<ul><li>Compare the four winters. Grey in the card: where 8 of 10 winters lie.</li></ul>`,
    acts: [['y:2020', '2019/20'], ['y:2018', '2017/18'], ['y:2019', '2018/19'], ['y:2021', '2020/21']],
    x: 'Strength of the vortex: zonal mean zonal wind at 60° N and 10 hPa. Positive: westerly. Negative: easterly.',
    q: { q: 'Which value describes the strength of the polar vortex?', a: ['The mean west wind at 60° N on 10 hPa', 'The QNH at the North Pole', 'The wind at 30° N on 250 hPa', 'The temperature at 2 m in Greenland'], c: 0, why: 'All definitions of sudden warmings use the mean wind around 60° N at 10 hPa.' } },

  { g: 'How it breaks' },
  { t: 'Waves come from below', s: 'Mountains, land and sea', labels: ['5 km', '16 km', '30 km', '37 km', 'Waves'],
    set: { mode: 'vortex', view: 'side', y: 2018, at: 17, rings: true, waves: true, wind: 'off', play: true },
    b: `<p>High mountains and the contrast between cold land and warm sea bend the west wind into huge waves. Only the longest reach the stratosphere, with one or two crests around the Earth. They are called <b>planetary waves</b> or <b>Rossby waves</b>.</p>
<p>The rings show the bent flow on six levels, green near 5 km, blue near 37 km. Orange dots rise when the waves carry energy up.</p>
<ul><li>The waves push against the vortex and slow it down.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:top', 'Above the pole'], ['show:off', 'Only the rings'], ['show:skin', 'With the vortex']],
    x: 'Planetary waves start in the troposphere at mountains, land and sea contrasts and blocking highs. They rise into the stratosphere in winter and brake the westerlies.',
    q: { q: 'What slows the polar vortex down?', a: ['Planetary waves that rise from the troposphere', 'Friction with the ground', 'Rain falling through it', 'The rotation of the Moon'], c: 0, why: 'The waves break in the stratosphere and give off their momentum, which is directed to the west. This brakes the west wind.' } },
  { t: 'Only west wind lets waves up', s: 'Why it happens in winter', labels: ['Waves', '30 km'],
    set: { mode: 'vortex', view: 'side', y: 2018, at: 22, rings: true, waves: true, wind: 'off' },
    b: `<p>Large waves climb only through <b>west wind</b>. In summer the stratosphere has east wind, and the waves cannot get up. So there is no sudden warming in summer.</p>
<p>When the vortex breaks, east wind starts at the top. Then the waves get stuck lower down, and the east wind works its way <b>down</b>, layer by layer.</p>
<ul><li>Many dots on 11 February 2018, few on 1 March: compare them.</li></ul>`,
    acts: [['day:22', '11 February'], ['day:40', '1 March'], ['view:side', 'From the side'], ['view:top', 'Above the pole']],
    x: 'Charney and Drazin: only long waves pass, and only through westerlies that are not too strong. Easterlies block them.',
    q: { q: 'Why are there no sudden warmings in summer?', a: ['Easterly wind in the stratosphere blocks the waves', 'There are no mountains in summer', 'The pole is too cold', 'The jet stream stops'], c: 0, why: 'Planetary waves need westerly wind to climb. In the summer stratosphere the wind is easterly.' } },
  { t: 'Sinking air gets warm', s: 'Where the heat comes from', labels: ['Sinking air', 'Warm air'], vals: true,
    set: { mode: 'vortex', view: 'side', y: 2018, at: 26, sink: true, wind: 'off', card: 't10' },
    b: `<p>When the wind slows, air streams towards the pole and has to go somewhere: it <b>sinks</b>. Sinking air is compressed and gets warm, like in a foehn, only much higher.</p>
<p>The card shows the average temperature 30 km above the polar region. From 9 to 17 February 2018 it rose from <b>−55 to −29 °C</b>. No sun and no warm wind from the ground was needed.</p>
<ul><li>Jump back and forth and watch the colour of the vortex.</li></ul>`,
    acts: [['day:16', '5 February'], ['day:22', '11 February'], ['day:26', '15 February'], ['show:cut', 'Cut it open'], ['show:skin', 'Close it']],
    x: 'The warming is adiabatic: air over the pole sinks and is compressed. The temperature can rise by 30 to 50 °C at one place within days.',
    q: { q: 'Where does the heat of a sudden stratospheric warming come from?', a: ['From sinking air that is compressed', 'From the sun in the polar night', 'From volcanoes', 'From warm sea water'], c: 0, why: 'It is adiabatic warming, the same process as in a foehn or in a subsidence inversion.' } },
  { t: 'The vortex splits', s: 'February 2018', labels: ['First half', 'Second half', 'Polar vortex', 'Warm air'],
    set: { mode: 'vortex', view: 'top', y: 2018, at: 12, play: true, wind: 'off' },
    b: `<p>Press play and watch the vortex in February 2018. It is stretched, gets a waist and <b>tears into two</b>. Between the halves lies warm air.</p>
<p>At 30 km it had split by 11 February. On <b>12 February</b> the average wind at 60° North turned easterly.</p>
<ul><li>A split needs a wave with two crests around the Earth.</li></ul>`,
    acts: [['day:12', '1 February'], ['day:20', '9 February'], ['day:24', '13 February'], ['day:28', '17 February'], ['run:1', 'Play']],
    x: 'Split type: wave number 2, the vortex breaks into two parts. Displacement type: wave number 1, it is pushed off the pole.',
    q: { q: 'What happened to the polar vortex in February 2018?', a: ['It split into two parts', 'It grew to twice its size', 'It sank to the ground', 'It moved to the South Pole'], c: 0, why: 'A strong wave with two crests stretched it until it broke in two.' } },
  { t: 'Or it is pushed aside', s: 'January 2021', labels: ['Polar vortex', 'Warm air'],
    set: { mode: 'vortex', view: 'top', y: 2021, at: 16, wind: 'off' },
    b: `<p>A vortex can also break in one piece. In early January 2021 it was <b>pushed off the pole</b> towards Europe and Siberia, and bent like a comma. Warm air moved over the pole from the other side.</p>
<p>The wind at 60° North turned easterly on <b>5 January 2021</b>.</p>
<ul><li>Compare it with the split of 2018 and with the strong vortex of 2020.</li></ul>`,
    acts: [['case:2021-16', 'Pushed aside, 2021'], ['case:2018-24', 'Split, 2018'], ['case:2020-38', 'Strong, 2020']],
    x: 'Both types can end in a reversal of the wind. For the weather on the ground you cannot tell from the type alone what follows.',
    q: { q: 'What is a «displacement» warming?', a: ['The vortex is pushed off the pole in one piece', 'The vortex splits into two', 'The vortex becomes stronger', 'The vortex moves into the troposphere'], c: 0, why: 'One large wave shifts the whole vortex away from the pole and warm air takes its place.' } },
  { t: 'When is it major?', s: 'The wind must turn', labels: ['Warm air', 'Polar vortex', 'First half', 'Second half'], vals: true,
    set: { mode: 'vortex', view: 'side', y: 2018, at: 23, wind: 'off' },
    b: `<p>Some warmings only shake the vortex. A warming is called <b>major</b> when the average wind at 60° North and 10 hPa <b>turns from west to east</b>. In the card that is the moment when the blue line drops below zero.</p>
<p>If the wind stays westerly, the warming is <b>minor</b>. In spring the vortex breaks for good. That is the <b>final warming</b>.</p>
<ul><li>In 2018 the easterly wind lasted 17 days.</li></ul>`,
    acts: [['case:2018-23', '12 Feb 2018'], ['case:2019-20', '4 Jan 2019'], ['case:2021-16', '5 Jan 2021'], ['case:2020-26', 'Minor, 5 Feb 2020']],
    x: 'Major warming: zonal mean wind at 60° N, 10 hPa becomes easterly between November and March. Minor: it warms but stays westerly. Final warming: spring, no return.',
    q: { q: 'What makes a stratospheric warming «major»?', a: ['The mean wind at 60° N, 10 hPa turns easterly', 'It snows in Europe', 'The temperature at the ground rises', 'The tropopause disappears'], c: 0, why: 'The definition looks only at the wind high up, not at the weather on the ground.' } },
  { t: 'About six winters in ten', s: 'North and south', labels: ['2018', '1985', '2019'],
    set: { mode: 'winter', view: 'front', src: 'events' },
    b: `<p>Between 1960 and 2021 there were <b>40 major warmings</b> in the north, about six in ten years. Some winters had two, and in the 1990s they were missing for almost a decade. Each column is one of them.</p>
<p>In the south there has been only <b>one, in 2002</b>. There are fewer mountains and coasts, so the waves are weaker, and the southern vortex is colder and stronger.</p>
<ul><li>What the columns say about the ground comes in a later lesson.</li></ul>`,
    acts: [['view:front', 'From the front'], ['view:slant', 'At an angle'], ['src:wall', 'One winter'], ['src:events', 'All 40']],
    x: 'North: on average a little more than one major warming every two winters. South: one in the whole record. The stable, cold southern vortex favours the ozone hole.',
    q: { q: 'Why is the southern polar vortex more stable?', a: ['Fewer mountains and coasts make weaker waves', 'The Earth turns faster there', 'There is no stratosphere in the south', 'It gets more sunlight in winter'], c: 0, why: 'The planetary waves that disturb the vortex come from mountains and from land and sea contrasts. The south is mostly ocean.' } },

  { g: 'What reaches the ground' },
  { t: 'It drips down', s: 'A winter as a wall', labels: ['Easterly wind', 'Westerly wind', 'Stratosphere', 'Troposphere'],
    set: { mode: 'winter', view: 'front', y: 2018, at: 23 },
    b: `<p>This wall is one winter: time runs to the right, height goes up. The colour is the wind at 60° North. Blue and violet are west wind, orange is <b>east wind</b>.</p>
<p>In February 2018 the orange starts at the top and <b>works its way down</b>. Two weeks later the wind near the ground is weak or easterly as well.</p>
<ul><li>The dark line is zero wind. The dashed line at 10 km marks the lower edge of the stratosphere.</li></ul>`,
    acts: [['day:20', '9 February'], ['day:24', '13 February'], ['day:38', '27 February'], ['view:slant', 'At an angle'], ['view:front', 'From the front']],
    x: 'The disturbance moves down from 50 km to the tropopause in days to about two weeks. In the lower stratosphere it can stay for up to two months.',
    q: { q: 'How does a major warming develop in height?', a: ['From the top downwards', 'From the ground upwards', 'At all heights at the same time', 'Only at 5 km'], c: 0, why: 'Easterlies begin high up. The waves then break lower and lower, and the disturbed layer sinks.' } },
  { t: 'The big freeze of 2018', s: 'Two weeks later', labels: ['Berlin', 'Zurich', 'Helsinki', 'London'], vals: true,
    set: { mode: 'vortex', view: 'euro', y: 2018, at: 38, ground: true, show: 'off', wind: 'off', card: 'city', pin: 'zrh' },
    b: `<p>Blue ground is colder than normal, red is warmer. On <b>27 February 2018</b>, 15 days after the wind turned, air from Siberia flooded Europe.</p>
<p>The daily mean in Zurich was <b>−12 °C</b>, about 14 °C below normal. Newspapers called it the «Beast from the East». At the same time it was far too warm in the Arctic.</p>
<ul><li>Pick a city and compare it with the day of the reversal.</li></ul>`,
    acts: [['day:23', '12 February'], ['day:38', '27 February'], ['pin:ber', 'Berlin'], ['pin:hel', 'Helsinki'], ['pin:lhr', 'London'], ['pin:zrh', 'Zurich']],
    x: 'Cold spells in Europe after a warming come from the east or north-east, with high pressure in the north. They often start one to three weeks after the reversal.',
    q: { q: 'From where did the cold air reach central Europe in late February 2018?', a: ['From the east, from Siberia', 'Straight down from the stratosphere', 'From the Sahara', 'From the Azores'], c: 0, why: 'The cold does not fall from the stratosphere. The weak vortex helps to change the winds below, and these bring cold air from Siberia.' } },
  { t: 'Pressure turns round', s: 'Why the cold can come', labels: ['Jet stream', 'Berlin'],
    set: { mode: 'vortex', view: 'top', y: 2018, at: 40, ground: true, show: 'off', wind: 'jet' },
    b: `<p>Normally there is low pressure near Iceland and high pressure near the Azores. The difference drives mild west wind to Europe. This is the positive <b>North Atlantic Oscillation, NAO</b>.</p>
<p>After a warming the pressure over the Arctic often <b>rises</b>. On 1 March 2018 it was turned round: about <b>1038 hPa near Iceland</b>, below 1000 near the Azores. The jet stream moved south and the door to the east was open.</p>
<ul><li>Compare the yellow jet with January.</li></ul>`,
    acts: [['day:3', '23 January'], ['day:40', '1 March'], ['view:euro', 'Over Europe'], ['view:top', 'Above the pole']],
    x: 'Weak vortex: more often negative NAO and AO, jet further south, cold in northern Europe, wet in the Mediterranean. Strong vortex: the opposite.',
    q: { q: 'Which pressure pattern is more likely after a major warming?', a: ['Negative NAO: weak or reversed pressure difference', 'Positive NAO: deep Icelandic low', 'A tropical cyclone over Iceland', 'No pressure differences at all'], c: 0, why: 'Pressure over the Arctic tends to rise. The west wind weakens and the storm track shifts south.' } },
  { t: 'Often, not always', s: '40 warmings compared', labels: ['2018', '1985', '2019', '2002'], vals: true,
    set: { mode: 'winter', view: 'front', src: 'events' },
    b: `<p>Each column shows how much colder (blue) or warmer (red) <b>northern Europe</b> was in the weeks after one warming, from day 8 to day 52.</p>
<p>It was colder than normal in <b>26 of 40</b> cases. That is 65 %, against 48 % for any winter day. The average is only <b>−0.8 °C</b>. The coldest case was 1985 with −6.7 °C, but after some warmings it was mild.</p>
<ul><li>A warming shifts the odds. It is not a forecast.</li></ul>`,
    acts: [['src:events', 'All 40'], ['src:mean', 'Average of the 40'], ['view:slant', 'At an angle'], ['view:front', 'From the front']],
    x: 'About two thirds of the major warmings are followed by a visible effect at the ground. Never expect cold with certainty.',
    q: { q: 'A major warming has started. What is correct for northern Europe?', a: ['Cold weeks are more likely, but not certain', 'Cold weeks are certain', 'It will be warmer because the stratosphere is warmer', 'Nothing can change at the ground'], c: 0, why: 'In the data 26 of 40 cases were colder than normal. The other 14 were not.' } },
  { t: 'When nothing follows', s: 'Winter 2018/19', labels: ['Easterly wind', 'Berlin', 'Stratosphere', 'Troposphere'],
    set: { mode: 'winter', view: 'front', y: 2019, at: 20 },
    b: `<p>In the first days of January 2019 the wind turned as well. But the easterlies <b>stayed high up</b>. Below 10 km the west wind blew on almost undisturbed.</p>
<p>There was no long cold spell in Berlin, only some cold days at the end of January. By February the vortex was strong again.</p>
<ul><li>Compare the wall with the winter before.</li></ul>`,
    acts: [['y:2019', '2018/19'], ['y:2018', '2017/18'], ['view:slant', 'At an angle'], ['view:front', 'From the front']],
    x: 'The state of the lower stratosphere and of the weather below decides whether the signal reaches the ground.',
    q: { q: 'Why did the warming of January 2019 bring no long cold spell to Europe?', a: ['The disturbance did not get down to the troposphere', 'It was a summer warming', 'The wind never turned', 'It happened over the South Pole'], c: 0, why: 'The reversal was real at 30 km, but it stayed in the stratosphere. This happens in about one of three cases.' } },
  { t: 'A strong vortex', s: 'Winter 2019/20', labels: ['Westerly wind', 'Berlin', 'Stratosphere', 'Troposphere', 'Helsinki'],
    set: { mode: 'winter', view: 'front', y: 2020, at: 29, pin: 'hel' },
    b: `<p>The opposite is just as important. In the winter 2019/20 the vortex stayed cold and strong until March. The violet reaches far down, and at the ground the west wind blew week after week.</p>
<p>Northern Europe was <b>very mild</b>: the columns for Helsinki are red almost all the time. Storms crossed the Atlantic one after the other, such as Ciara on 9 February.</p>
<ul><li>Try the other cities.</li></ul>`,
    acts: [['pin:hel', 'Helsinki'], ['pin:ber', 'Berlin'], ['pin:zrh', 'Zurich'], ['view:slant', 'At an angle'], ['view:front', 'From the front']],
    x: 'Strong vortex: positive NAO, strong jet further north, mild and stormy in northern Europe, dry in the Mediterranean.',
    q: { q: 'What goes with a strong polar vortex?', a: ['Mild, windy winters in northern Europe', 'Long frost in northern Europe', 'East wind at 60° N and 10 hPa', 'A split of the vortex'], c: 0, why: 'A strong vortex favours low pressure over the Arctic and strong west wind, which brings mild sea air.' } },
  { t: 'Weeks instead of days', s: 'What forecasters gain', labels: ['Day of the reversal', 'Weak vortex', 'Stratosphere', 'Troposphere'],
    set: { mode: 'winter', view: 'front', src: 'mean', at: 16 },
    b: `<p>Here you see the <b>average of all 40 warmings</b>. Red means high pressure over the pole, so a weak vortex. The pink frame is the day.</p>
<p>At 20 km the red lasts for <b>more than a month</b>. Near the ground it is weaker and comes in bursts. That is why forecasters watch the vortex: it changes the odds for the next <b>two to six weeks</b>, further than a normal weather forecast.</p>
<ul><li>The warming itself can be forecast about one to two weeks ahead.</li></ul>`,
    acts: [['day:16', 'Day 0'], ['day:32', 'Day 20'], ['day:48', 'Day 40'], ['src:events', 'All 40']],
    x: 'Use for extended-range forecasts of trends, never for a TAF or for the planning of a single flight.',
    q: { q: 'What is the polar vortex useful for in forecasting?', a: ['Trends for the coming weeks', 'The wind on final in two hours', 'The exact time of fog', 'Thunderstorms this afternoon'], c: 0, why: 'The disturbed stratosphere lasts for weeks and shifts the odds. Details of single days are not in it.' } },

  { g: 'What it means for you' },
  { t: 'Atlantic turned round', s: 'Flight times in 2018', labels: ['A321neo', 'Jet stream'], vals: true,
    set: { mode: 'flight', view: 'atl', y: 2018, at: 42 },
    b: `<p>Normally the flight from London <b>to New York</b> takes much longer, because the jet stream blows against you. In late January 2018 it was on average more than <b>two hours</b> longer than the way back.</p>
<p>On <b>3 March 2018</b> the west wind on the route had collapsed. The flight to New York took <b>6 h 22</b>, the flight to London 7 h 03. The usual order was turned round.</p>
<ul><li>In the card: red to New York, blue to London.</li></ul>`,
    acts: [['day:20', '9 February'], ['day:42', '3 March'], ['dir:west', 'To New York'], ['dir:east', 'To London']],
    x: 'Negative NAO: jet further south. On northern routes less headwind westbound and less tailwind eastbound. The best tracks move.',
    q: { q: 'The jet stream has moved far south after a warming. What changes for London to New York?', a: ['Less headwind, a shorter flight', 'More headwind, a longer flight', 'Nothing, the route is fixed', 'The cruise is flown in the vortex'], c: 0, why: 'The great circle passes north of the jet then. The headwind is weak or even becomes a tailwind.' } },
  { t: 'The fast winter of 2020', s: 'Record tailwinds', labels: ['A321neo', 'Jet stream'], vals: true,
    set: { mode: 'flight', view: 'atl', y: 2020, at: 29, dir: 'east' },
    b: `<p>A strong vortex goes with a strong jet. On <b>8 February 2020</b> the model gives only <b>5 h 08</b> from New York to London on the great circle. To New York it was more than <b>9 hours</b>.</p>
<p>That same night a Boeing 747 really made the trip in 4 h 56, a record for an airliner below the speed of sound.</p>
<ul><li>Plan more fuel and time to the west. Watch for turbulence at the edges of the jet and for storms at the destination.</li></ul>`,
    acts: [['dir:east', 'To London'], ['dir:west', 'To New York'], ['case:2020-29', '8 Feb 2020'], ['case:2018-42', '3 Mar 2018']],
    x: 'Strong jet: short eastbound, long westbound. The round trip gets longer in strong wind, because the headwind acts for a longer time.',
    q: { q: 'The jet over the Atlantic gets stronger. What happens to the time for a round trip?', a: ['It increases', 'It decreases', 'It stays exactly the same', 'It is halved'], c: 0, why: 'You spend more time in the headwind than in the tailwind. The time won is smaller than the time lost.' } },
  { t: 'Lower than you think', s: 'Altimeter in the cold', labels: ['Berlin', 'Zurich', 'Helsinki', 'Oslo'],
    set: { mode: 'flight', view: 'eu', y: 2018, at: 38, pin: 'zrh' },
    b: `<p>Cold air is dense, so the pressure levels move closer together. The altimeter then shows <b>too much</b>: you are <b>lower</b> than it says.</p>
<p>In Zurich on 27 February 2018, at −12 °C, the error 1,000 ft above the airport is about <b>95 ft</b>. As a rule of thumb: <b>4 % of the height above the airport for every 10 °C below ISA</b>.</p>
<ul><li>ISA at Zurich airport is +12 °C, so it was 24 °C too cold: 4 % × 2.4 = about 10 %.</li></ul>`,
    acts: [['pin:zrh', 'Zurich'], ['pin:osl', 'Oslo'], ['pin:hel', 'Helsinki'], ['pin:ber', 'Berlin'], ['tab:flight', 'All values in Flight']],
    x: 'From high to low, or from hot to cold, look out below. Correct minimum altitudes in the cold. ATC corrects radar vectoring altitudes, you correct the procedure heights.',
    q: { q: 'Airport at sea level, −25 °C, 2,000 ft above it. How wrong is the altimeter by the rule of thumb?', a: ['About 320 ft, you are lower', 'About 320 ft, you are higher', 'About 80 ft, you are lower', 'No error with the correct QNH'], c: 0, why: 'ISA is +15 °C, so it is 40 °C too cold. 4 × 4 % = 16 % of 2,000 ft = 320 ft. In cold air the true height is less than shown.' } },
  { t: 'East wind at the airport', s: 'Runway, snow, low cloud', labels: ['Berlin', 'Zurich', 'Helsinki', 'London'],
    set: { mode: 'vortex', view: 'euro', y: 2018, at: 37, ground: true, show: 'off', wind: 'jet', card: 'city', pin: 'ber' },
    b: `<p>When high pressure sits in the north, wind from the <b>east or north-east</b> blows over Europe for days. Airports change to the <b>other runway direction</b>, often with other approaches and other noise rules.</p>
<p>Over the warm North Sea the cold air picks up moisture: <b>snow showers</b> on the coast of England, low cloud inland. In Switzerland the <b>Bise</b> blows. De-icing takes time, so fuel and slots need a margin.</p>
<ul><li>Compare the ground with the start of February.</li></ul>`,
    acts: [['day:12', '1 February'], ['day:37', '26 February'], ['day:41', '2 March'], ['pin:lhr', 'London'], ['pin:ber', 'Berlin']],
    x: 'Easterly cold spell: runway change, de-icing, contaminated runways, holdover times, snow showers from the sea, low stratus.',
    q: { q: 'Why did it snow on the east coast of England in the cold spell?', a: ['Cold air took up moisture over the warm North Sea', 'Warm air came from the Azores', 'The vortex rained out', 'A tropical low moved in'], c: 0, why: 'Very cold air over warmer water becomes moist and unstable. The showers drift with the east wind to the coast.' } },
  { t: 'All in one winter', s: 'Look back', labels: ['Polar vortex', 'First half', 'Second half', 'Warm air', 'Berlin'],
    set: { mode: 'vortex', view: 'side', y: 2018, at: 10, ground: true, play: true, card: 'u10' },
    b: `<p>Watch the whole story once more. The vortex turns. Waves from below <b>brake</b> it. Air over the pole <b>sinks and warms</b>. The vortex <b>splits</b>, the wind turns to <b>east</b>. Two weeks later Europe is <b>blue</b>.</p>
<p>And remember what the news get wrong: the vortex is not a storm that visits a city. It is a ring of wind 30 km above the pole that changes the odds.</p>
<ul><li>Then try the quiz.</li></ul>`,
    acts: [['day:10', 'From the start'], ['day:24', 'The split'], ['day:38', 'The cold'], ['view:euro', 'Over Europe'], ['tab:quiz', 'Quiz']],
    x: 'Chain: planetary waves, wind slows, air sinks and warms, easterlies at 10 hPa, signal moves down, NAO negative more often, cold more likely in northern Europe.',
    q: { q: 'Put it in order. What comes first?', a: ['Strong planetary waves rise from the troposphere', 'Snow falls in Europe', 'The NAO becomes negative', 'The wind at 10 hPa turns easterly'], c: 0, why: 'The waves start it. Then the wind at 10 hPa turns, the pressure pattern changes, and cold may follow.' } },
];
let LES = null;
// Zahl und Einheit nicht trennen
const nb = s => s.replace(/(\d) (?=(?:%|°C|h|hPa|km|kt|ft|m\/s|\d\d)(?![A-Za-z\d]))/g, '$1\u00a0');
for (const l of LESSONS) if (l.t) { l.b = nb(l.b); l.x = nb(l.x); l.q.q = nb(l.q.q); l.q.why = nb(l.q.why); }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'polar-vortex', open: openLesson, act, isActive, after: (k, n) => { const l = k >= 0 && LESSONS.filter(x => x.t)[k], b = $('[data-fk=vals]'); if (l && l.vals && n === 'Watch' && b && b.getAttribute('aria-pressed') !== 'true') b.click(); } }); }   // vals: Der Text in Watch spricht von der Wertekarte
// Reiter, Winter, Tag und Ansicht nach einer Vorgabe einstellen; alles, was fehlt, fällt auf DEF zurück
function useSet(s) {
  Object.assign(S, JSON.parse(JSON.stringify(DEF))); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; S.t = s.at || 0; if (s.show) { S.skin = s.show !== 'off'; S.cut = s.show === 'cut'; } S.play = !!s.play; setMode(s.mode, s.view);
}
function openLesson(k) { S.quiz = null; useSet(LESSONS.filter(l => l.t)[k].set); }
const TAB1 = { show: 'vortex', wind: 'vortex', rings: 'vortex', waves: 'vortex', ground: 'vortex', sink: 'vortex', mast: 'vortex', src: 'winter', dir: 'flight' }, BOOL = ['rings', 'waves', 'ground', 'sink', 'mast'];
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'run') { if (S.t > 63.5) S.t = 0; S.play = v === '1'; syncUi(); return; } if (k === 'day') { S.t = +v; S.play = false; syncUi(); return; }
  if (TAB1[k] && S.mode !== TAB1[k]) setMode(TAB1[k]); if (BOOL.includes(k)) { S[k] = v === '1'; if (k === 'mast') { if (S.mast) go('mast'); else if (S.view === 'mast') go('side'); } syncUi(); return; }
  if (k === 'case') { const [y, d] = v.split('-'); S.y = +y; S.t = +d; S.play = false; } else if (k === 'y') S.y = +v; else if (k === 'show') { S.skin = v !== 'off'; S.cut = v === 'cut'; } else if (k === 'src') { S.src = v; if (v === 'mean' && S.t < 1) S.t = 16; go(S.view); } else S[k] = v;
  syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab') return false; if (k === 'view') return S.view === v; if (k === 'run') return S.play === (v === '1'); if (k === 'day') return !S.play && Math.abs(S.t - v) < 0.5;
  if (k === 'case') { const [y, d] = v.split('-'); return S.y === +y && Math.abs(S.t - d) < 0.5; } if (k === 'show') return v === (S.cut ? 'cut' : S.skin ? 'skin' : 'off'); if (BOOL.includes(k)) return S[k] === (v === '1'); return String(S[k]) === v;
}
