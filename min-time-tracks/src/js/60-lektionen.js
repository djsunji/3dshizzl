// Lektionen. set: Lage beim Öffnen, acts: Knöpfe in «Try it», x: Exam tip, q: Frage (c = richtige Antwort).
// <span data-v="tag.strecke.richtung.was;zusatz"> wird beim Öffnen gerechnet (val), damit Text und Bild immer dasselbe zeigen.
const vs = (k, t) => `<b data-v="${k}">${t || '…'}</b>`;
const LESSONS = [
  { g: 'The idea' },
  { t: 'Shortest is not fastest', s: 'New York to London, 9 February 2020',
    set: { day: 'storm', rt: 'atl', dir: 0, play: 1, view: 'all' }, labels: ['Great circle', 'Fastest track'],
    b: `<p>Two Boeing 787-9 leave New York at the same moment. One follows the <b>great circle</b>, the shortest line. The other flies a detour through the jet stream.</p>
<ul><li>Great circle: ${vs('storm.atl.0.gc.nm')}, ${vs('storm.atl.0.gc.h')}</li><li>Fastest track: ${vs('storm.atl.0.mtt.nm')}, ${vs('storm.atl.0.mtt.h')}</li></ul>
<p>The longer way wins. This is the <b>minimum time track</b>. The wind is real: storm Ciara. In that night a Boeing 747-400 needed 4 h 56 min from New York to London, a record for subsonic airliners. The model is a little faster because it leaves out climb and descent.</p>`,
    acts: [['h0:0', 'From the start'], ['view:near', 'Beside the aircraft'], ['view:all', 'Whole route'], ['wind:0', 'Hide the wind'], ['wind:1', 'Show the wind']],
    x: 'The great circle is the shortest distance. The minimum time track is the track with the shortest flight time in the wind of the day.',
    q: { q: 'What is a minimum time track?', a: ['The track with the shortest flight time in the forecast wind', 'The shortest distance over the ground', 'The track with the fewest waypoints', 'The track with a constant true course'], c: 0, why: 'It accepts extra distance when the wind gives back more time than the detour costs.' } },
  { t: 'Ground speed decides', s: 'The wind triangle on the way',
    set: { day: 'storm', rt: 'atl', dir: 0, gc: false, tri: true, h0: 1.8, view: 'near' }, labels: ['TAS', 'Wind', 'Ground speed'],
    b: `<p>The aircraft flies at 480 kt through the air. The wind carries the air along. Added together they give the <b>ground speed</b>.</p>
<ul><li><b style="color:#2b7de0">Blue:</b> true airspeed in the direction of the nose</li><li><b style="color:#d97706">Orange:</b> wind</li><li><b style="color:#0f9d58">Green:</b> ground speed along the track</li></ul>
<p>Only the ground speed counts for the time. The mean ground speed on the fastest track is ${vs('storm.atl.0.mtt.gs')}, on the great circle ${vs('storm.atl.0.gc.gs')}.</p>`,
    acts: [['h0:0.6', 'After 0:36'], ['h0:1.8', 'After 1:48'], ['h0:3', 'After 3:00'], ['set:view=all,gc=1', 'Compare the tracks']],
    x: 'GS = TAS ± wind component. Time = ground distance ÷ GS.',
    q: { q: 'TAS 480 kt, tailwind component 120 kt. How long does the aircraft need for 1,500 NM?', a: ['2 h 30 min', '3 h 08 min', '4 h 10 min', '2 h 00 min'], c: 0, why: 'GS = 480 + 120 = 600 kt. 1,500 ÷ 600 = 2.5 h.' } },
  { t: 'Air distance', s: 'The distance the engines feel',
    set: { day: 'storm', rt: 'atl', dir: 0, h0: 2.4, view: 'all' }, labels: ['Great circle', 'Fastest track'],
    b: `<p>The engines push the aircraft through the air, not over the ground. <b>Air distance</b> is TAS times flight time, in nautical air miles (NAM).</p>
<p>Eastbound with real wind:</p>
<ul><li>Great circle: ${vs('storm.atl.0.gc.nm')} over the ground, ${vs('storm.atl.0.gc.air')} through the air</li><li>Fastest track: ${vs('storm.atl.0.mtt.nm')} over the ground, ${vs('storm.atl.0.mtt.air')} through the air</li></ul>
<p>At a constant TAS the track with the least time is also the track with the <b>least air distance</b>. At the same level it burns the least fuel, too.</p>`,
    acts: [['dir:0', 'Eastbound'], ['dir:1', 'Westbound'], ['wk:0', 'No wind'], ['wk:1', 'Real wind']],
    x: 'NAM = NGM × TAS ÷ GS. With a tailwind the air distance is shorter than the ground distance, with a headwind longer.',
    q: { q: 'Ground distance 1,000 NM, TAS 450 kt, headwind 50 kt. What is the air distance?', a: ['1,125 NAM', '889 NAM', '1,000 NAM', '1,050 NAM'], c: 0, why: 'GS = 400 kt. 1,000 × 450 ÷ 400 = 1,125 NAM.' } },
  { t: 'How strong is the wind?', s: 'From calm to one and a half times',
    set: { day: 'storm', rt: 'atl', dir: 1, view: 'all' }, labels: ['Great circle', 'Fastest track'],
    b: `<p>London to New York, against the storm. The buttons change the strength of the same wind field:</p>
<ul><li>No wind: the fastest track <b>is</b> the great circle.</li><li>Half: ${vs('storm.atl.1.save;wk=0.5')} saved, up to ${vs('storm.atl.1.off;wk=0.5')} of the great circle.</li><li>Real wind: ${vs('storm.atl.1.save')} saved, up to ${vs('storm.atl.1.off')}.</li><li>One and a half times: ${vs('storm.atl.1.save;wk=1.5')} saved.</li></ul>
<p>The stronger the wind and its differences across the route, the more a detour pays.</p>`,
    acts: [['wk:0', 'No wind'], ['wk:0.5', 'Half'], ['wk:1', 'Real wind'], ['wk:1.5', '1.5 times']],
    x: 'In still air the minimum time track and the great circle are the same line. The same holds when the wind is identical everywhere on the route.',
    q: { q: 'When does the minimum time track coincide with the great circle?', a: ['In still air', 'With a strong jet beside the route', 'Always on eastbound flights', 'Always below FL300'], c: 0, why: 'Without wind only the distance counts, and the great circle is the shortest.' } },

  { g: 'Time fronts' },
  { t: 'One hour in every direction', s: 'A circle pushed by the wind',
    set: { day: 'head', rt: 'atl', dir: 0, fronts: true, gc: false, mtt: false, h0: 1, view: 'dep' }, labels: ['New York', '1 hour'],
    b: `<p>Imagine many aircraft leaving New York at once, one in every direction. After one hour they lie on a closed line, the <b>time front</b>.</p>
<ul><li>In still air it is a circle with a radius of 480 NM.</li><li>In wind the whole circle is pushed downwind and bent.</li></ul>
<p>Along the route the front reaches ${vs('head.atl.0.f1')} after one hour. In still air it would be 480 NM.</p>`,
    acts: [['wk:0', 'Still air'], ['wk:1', 'Real wind'], ['h0:0.5', '30 minutes'], ['h0:1', '1 hour'], ['h0:1.5', '1.5 hours']],
    x: 'A time front joins all points that can be reached in the same time. In uniform wind it is a circle with radius TAS × time, moved downwind by wind × time.',
    q: { q: 'What does a time front show?', a: ['All points that can be reached in the same time', 'All points with the same wind', 'The boundary between two air masses', 'The daily limit of the crew duty'], c: 0, why: 'It is the line of equal flight time from the departure point.' } },
  { t: 'Hour after hour', s: 'The front runs to London',
    set: { day: 'storm', rt: 'atl', dir: 0, fronts: true, gc: false, mtt: false, play: 1, view: 'all' }, labels: ['New York', 'London'],
    b: `<p>Every point of a front is a new start for the next hour. This way the front moves across the ocean. The bright lines are full hours.</p>
<ul><li>In the jet the front runs ahead: the lines lie far apart.</li><li>Against the wind and in calm air it lags: the lines lie close together.</li></ul>
<p>The moment the front touches London is the shortest possible flight time: ${vs('storm.atl.0.mtt.h')}. Dispatchers once drew these fronts by hand, today a computer does it.</p>`,
    acts: [['h0:1', '1 hour'], ['h0:2', '2 hours'], ['h0:3', '3 hours'], ['h0:4', '4 hours'], ['h0:9', 'Arrival'], ['dir:1', 'From London']],
    x: 'Wide spacing between time fronts means a high ground speed. Narrow spacing means a low ground speed.',
    q: { q: 'The time fronts lie far apart in one area. What does this mean?', a: ['The ground speed is high there', 'The TAS is low there', 'There is a headwind there', 'The tropopause is low there'], c: 0, why: 'The aircraft covers more distance in the same time.' } },
  { t: 'Read the track backwards', s: 'From London back to New York',
    set: { day: 'storm', rt: 'atl', dir: 0, fronts: true, gc: false, mtt: true, h0: 2.5, tri: true, view: 'all' }, labels: ['Fastest track', 'TAS', 'Ground speed'],
    b: `<p>When the front touches the destination, you follow the way back from front to front. That line is the minimum time track.</p>
<p>The <b>nose</b> of the aircraft always points at a right angle to the time front. The <b>track</b> can differ from it, because the wind drifts the aircraft sideways. Look beside the aircraft: blue is the nose, green the track.</p>`,
    acts: [['view:all', 'Whole route'], ['view:near', 'Beside the aircraft'], ['h0:1.2', 'After 1:12'], ['h0:2.5', 'After 2:30'], ['h0:4', 'After 4:00']],
    x: 'On a minimum time track the heading is perpendicular to the time fronts. The track equals the heading plus or minus the drift.',
    q: { q: 'What is perpendicular to the time front on a minimum time track?', a: ['The heading', 'The wind', 'The meridian', 'The isobar'], c: 0, why: 'The aircraft pushes the front forward along its nose. The wind then carries front and aircraft together.' } },
  { t: 'The valley of time', s: 'What every detour costs',
    set: { mode: 'val', day: 'storm', rt: 'atl', dir: 0, view: 'all' }, labels: ['Great circle', 'Fastest track'],
    b: `<p>The computer runs the fronts from both ends. For every point it then knows the time of the best flight <b>via this point</b>. The height of the landscape is the extra time.</p>
<ul><li>The fastest track is the river at the bottom of the valley.</li><li>The great circle climbs over the slope. It costs ${vs('storm.atl.0.save')} more.</li><li>White lines: 2, 5, 10, 20, 40 and 60 minutes extra.</li></ul>`,
    acts: [['view:all', 'Over the valley'], ['view:floor', 'Through the valley'], ['view:top', 'From above'], ['dir:1', 'Westbound'], ['dir:0', 'Eastbound']],
    x: 'Flight planning systems compare very many tracks with the forecast wind and temperature of every level. The crew receives the result in the operational flight plan.',
    q: { q: 'Which data does the system need above all to find the minimum time track?', a: ['Forecast wind along all possible tracks and the TAS', 'Only the QNH of both aerodromes', 'Only the great circle distance', 'The magnetic variation at the destination'], c: 0, why: 'The time follows from distance and ground speed, and the ground speed from TAS and wind.' } },

  { g: 'There and back' },
  { t: 'Against the jet', s: 'London to New York, 14 February 2020',
    set: { day: 'head', rt: 'atl', dir: 1, play: 1, view: 'all' }, labels: ['Great circle', 'Fastest track'],
    b: `<p>The jet lies right across the direct way. On the great circle the 787 meets a mean headwind of ${vs('head.atl.1.gc.hw')}.</p>
<ul><li>Great circle: ${vs('head.atl.1.gc.h')}</li><li>Fastest track: ${vs('head.atl.1.mtt.h')}, up to ${vs('head.atl.1.off')}</li></ul>
<p>${vs('head.atl.1.extra')} of extra distance save ${vs('head.atl.1.save')}. Going west, avoiding the headwind usually brings more than finding a tailwind.</p>`,
    acts: [['h0:0', 'From the start'], ['view:near', 'Beside the aircraft'], ['view:all', 'Whole route'], ['set:mode=val,view=all', 'Valley of time'], ['set:mode=trk,view=all', 'Back to the map']],
    x: 'Eastbound tracks use the jet stream. Westbound tracks avoid its core and pass to one side of it.',
    q: { q: 'How should a westbound flight in the mid-latitudes be planned when a strong jet lies on the great circle?', a: ['Beside the jet, even if the way is longer', 'In the core of the jet', 'Always on the great circle', 'Always on a rhumb line'], c: 0, why: 'A lower headwind gives a higher ground speed, which outweighs the extra miles.' } },
  { t: 'Two different tracks', s: 'The same day in both directions',
    set: { day: 'storm', rt: 'atl', dir: 0, ret: true, play: 1, view: 'all' }, labels: ['Fastest track', 'Way back'],
    b: `<p>Green goes east, blue goes west, both on 9 February. The two tracks lie far apart because the wind helps one and hinders the other.</p>
<ul><li>On the <b>great circle</b> both ways take ${vs('storm.atl.0.rgc')}. In still air it would be ${vs('storm.atl.0.rcalm')}. On one and the same track a steady wind always costs time in total.</li><li>On the <b>two fastest tracks</b> it is ${vs('storm.atl.0.rmtt')}. That is even faster than without wind.</li></ul>`,
    acts: [['h0:0', 'From the start'], ['day:storm', '9 Feb 2020'], ['day:head', '14 Feb 2020'], ['day:split', '16 Jul 2020']],
    x: 'With a constant wind, a return flight on the same track always takes longer than in still air, because the headwind acts for a longer time than the tailwind.',
    q: { q: 'TAS 400 kt, 1,200 NM out with 80 kt headwind and back with 80 kt tailwind. What is the total time?', a: ['6 h 15 min', '6 h 00 min', '5 h 45 min', '7 h 30 min'], c: 0, why: '1,200 ÷ 320 = 3 h 45 min and 1,200 ÷ 480 = 2 h 30 min. In still air it would be 6 h.' } },
  { t: 'Two ways round', s: 'London to New York, 16 July 2020',
    set: { mode: 'val', day: 'split', rt: 'atl', dir: 1, alt: true, view: 'all' }, labels: ['Fastest track', 'Second valley', 'Great circle'],
    b: `<p>On this summer day a band of headwind lies in the middle. There are two valleys, one north and one south of it:</p>
<ul><li>Fastest track: ${vs('split.atl.1.mtt.h')}, up to ${vs('split.atl.1.off')}</li><li>Second valley: ${vs('split.atl.1.alt.h')}, up to ${vs('split.atl.1.alt.off')}</li><li>Great circle over the ridge between them: ${vs('split.atl.1.gc.h')}</li></ul>
<p>A small change in the forecast can move the fastest track from one valley to the other.</p>`,
    acts: [['view:all', 'Over the valleys'], ['view:floor', 'Through the valley'], ['set:mode=trk,view=all', 'Wind map'], ['set:mode=val,view=all', 'Valley of time']],
    x: 'The best track can jump by hundreds of miles from one day to the next. It has to be calculated again for every flight with the latest forecast.',
    q: { q: 'Why can the best track jump from north to south between two forecasts?', a: ['Two separate tracks have almost the same flight time', 'The great circle moves with the season', 'The Earth rotates below the aircraft', 'The magnetic pole moves'], c: 0, why: 'If both valleys are equally deep, a few knots of wind decide.' } },
  { t: 'A wide valley floor', s: 'Room for other wishes',
    set: { mode: 'val', day: 'storm', rt: 'atl', dir: 0, view: 'top' }, labels: ['Fastest track'],
    b: `<p>The dark green floor costs less than two minutes. In the middle of the Atlantic it is more than 100 NM wide.</p>
<p>So a flight can leave the exact minimum time track without losing much: to pass a thunderstorm, to avoid turbulence, to keep separation or to use an organised track nearby. Further out the slope becomes steep, and every mile costs more than the one before.</p>`,
    acts: [['view:top', 'From above'], ['view:floor', 'Through the valley'], ['tab:val', 'Section in the menu'], ['tab:fly', 'Draw your own track']],
    x: 'Close to the minimum time track a small deviation costs almost nothing. The loss grows roughly with the square of the distance from it.',
    q: { q: 'What does a small deviation from the minimum time track cost?', a: ['Almost no time', 'Time in proportion to the TAS squared', 'At least 30 minutes', 'It always saves time'], c: 0, why: 'At the bottom of the valley the ground is flat. Only further out does the time rise quickly.' } },

  { g: 'What moves the track' },
  { t: 'Slow and fast aircraft', s: 'The influence of the TAS',
    set: { day: 'head', rt: 'atl', dir: 1, view: 'all' }, labels: ['Great circle', 'Fastest track'],
    b: `<p>The same wind matters more to a slow aircraft. London to New York against the jet:</p>
<table class="res"><tr><td>TAS</td><td>Great circle</td><td>Fastest</td></tr><tr><td>520 kt</td><td>${vs('head.atl.1.gc.hs;tas=520')}</td><td>${vs('head.atl.1.mtt.hs;tas=520')}</td></tr><tr><td>480 kt</td><td>${vs('head.atl.1.gc.hs')}</td><td>${vs('head.atl.1.mtt.hs')}</td></tr><tr><td>360 kt</td><td>${vs('head.atl.1.gc.hs;tas=360')}</td><td>${vs('head.atl.1.mtt.hs;tas=360')}</td></tr></table>
<p>At 360 kt the track bends up to ${vs('head.atl.1.off;tas=360')}. The values are for the comparison only, at the same level and in the same wind.</p>`,
    acts: [['tas:520', '520 kt'], ['tas:480', '480 kt'], ['tas:420', '420 kt'], ['tas:360', '360 kt']],
    x: 'The lower the TAS, the larger the influence of the wind on time, fuel and best track.',
    q: { q: 'Two aircraft fly the same route in the same wind. Which one gains more from a minimum time track?', a: ['The slower one', 'The faster one', 'Both gain exactly the same', 'Neither, only the level counts'], c: 0, why: 'The wind is a larger share of its TAS, so its ground speed changes more.' } },
  { t: 'Another level, another track', s: 'FL300, FL340 and FL390',
    set: { day: 'head', rt: 'atl', dir: 1, view: 'all' }, labels: ['Great circle', 'Fastest track'],
    b: `<p>The jet core lies just below the tropopause. Above and below it the wind is weaker. So each level has its own fastest track:</p>
<ul><li>FL300: ${vs('head.atl.1.mtt.h;fl=300')}</li><li>FL340: ${vs('head.atl.1.mtt.h;fl=340')}</li><li>FL390: ${vs('head.atl.1.mtt.h;fl=390')}</li></ul>
<p>On the great circle FL390 is the quickest of the three. A complete calculation searches track <b>and</b> level together, with the fuel for each level.</p>`,
    acts: [['fl:300', 'FL300'], ['fl:340', 'FL340'], ['fl:390', 'FL390'], ['dir:0', 'Eastbound'], ['dir:1', 'Westbound']],
    x: 'The wind changes with height. A level with less headwind can be better than the optimum level for the mass.',
    q: { q: 'Where is the core of the polar front jet normally found?', a: ['Just below the tropopause in the warm air', 'At the surface front', 'At 700 hPa', 'In the middle of the stratosphere'], c: 0, why: 'There the horizontal temperature difference below has added up to the strongest wind.' } },
  { t: 'Closed airspace', s: 'The best way round an obstacle',
    set: { day: 'storm', rt: 'atl', dir: 0, zone: true, view: 'all' }, labels: ['Closed area', 'Fastest track', 'Great circle'],
    b: `<p>A closed area lies right on the best track, for example because of volcanic ash or a military exercise. The calculation blocks these points and searches again.</p>
<ul><li>Eastbound without the closure: ${vs('storm.atl.0.mtt.h')}</li><li>Eastbound with the closure: ${vs('storm.atl.0.mtt.h;zone=1')}</li></ul>
<p>The new track touches the edge of the area. The great circle cuts through its northern part, so this flight is not allowed today.</p>`,
    acts: [['zone:1', 'Closed'], ['zone:0', 'Open'], ['dir:1', 'Westbound'], ['dir:0', 'Eastbound']],
    x: 'The usable track also depends on closed or restricted airspace, ETOPS limits, SIGWX, routes and NOTAM. The minimum time track is only the starting point.',
    q: { q: 'What usually prevents a flight from using the pure minimum time track?', a: ['Closed airspace, weather, ETOPS limits and route structure', 'The compass deviation', 'The colour of the tracks on the chart', 'The transition altitude'], c: 0, why: 'The calculation has to respect these limits and finds the best track that is left.' } },

  { g: 'Around the world' },
  { t: 'The Pacific', s: 'Tokyo to Los Angeles, 13 January 2019',
    set: { day: 'pac', rt: 'pac', dir: 0, play: 1, view: 'all' }, labels: ['Great circle', 'Fastest track', 'Way back'],
    b: `<p>The great circle runs close to the Aleutian Islands. The winter jet lies much further south.</p>
<ul><li>Great circle: ${vs('pac.pac.0.gc.nm')}, ${vs('pac.pac.0.gc.h')}</li><li>Fastest track: ${vs('pac.pac.0.mtt.nm')}, ${vs('pac.pac.0.mtt.h')}, up to ${vs('pac.pac.0.off')}</li></ul>
<p>${vs('pac.pac.0.extra')} more, and still ${vs('pac.pac.0.save')} faster. The mean tailwind rises from ${vs('pac.pac.0.gc.tw')} to ${vs('pac.pac.0.mtt.tw')}.</p>`,
    acts: [['h0:0', 'From the start'], ['dir:0', 'To Los Angeles'], ['dir:1', 'To Tokyo'], ['ret:1', 'Both directions'], ['ret:0', 'One direction']],
    x: 'The winter jet over the western Pacific is one of the strongest in the world. Tracks to the east can lie far south of the great circle.',
    q: { q: 'Why does the winter track from Tokyo to Los Angeles often lie south of the great circle?', a: ['The jet stream with its tailwind lies there', 'The Earth is flatter there', 'The trade winds blow from the west there', 'The great circle runs over the equator'], c: 0, why: 'The great circle bends to the north. The strongest westerly wind is found further south.' } },
  { t: 'The southern hemisphere', s: 'Santiago to Sydney, 26 July 2019',
    set: { day: 'south', rt: 'sou', dir: 1, play: 1, view: 'all' }, labels: ['Great circle', 'Fastest track', 'Way back'],
    b: `<p>In the south the jet also blows from the <b>west</b>. The great circle bends towards Antarctica here.</p>
<ul><li>Great circle: ${vs('south.sou.1.gc.h')}</li><li>Fastest track: ${vs('south.sou.1.mtt.h')}, up to ${vs('south.sou.1.off')}</li></ul>
<p>The saving is ${vs('south.sou.1.save')}. In practice ETOPS and the cold also limit how far south a twin may fly.</p>`,
    acts: [['dir:1', 'To Sydney'], ['dir:0', 'To Santiago'], ['ret:1', 'Both directions'], ['ret:0', 'One direction']],
    x: 'The jet streams of the mid-latitudes are westerly in both hemispheres. Eastbound flights are faster in the north and in the south.',
    q: { q: 'From which direction does the subtropical jet of the southern hemisphere blow?', a: ['From the west', 'From the east', 'From the south', 'It changes direction every day'], c: 0, why: 'In both hemispheres the temperature falls towards the pole, which gives westerly wind aloft.' } },

  { g: 'One heading' },
  { t: 'Let the wind drift you', s: 'Pressure pattern flying',
    set: { day: 'pac', rt: 'pac', dir: 0, one: true, h0: 4, view: 'all' }, labels: ['One heading', 'Great circle', 'Fastest track'],
    b: `<p>Before computers, navigators used a trick over the ocean. This is Tokyo to Los Angeles on 13 January 2019. They did not correct the drift all the time. They flew <b>one heading</b>, measured from the great circle, and let the wind push them left and right. Over the whole way the drifts cancelled out except for a small rest.</p>
<ul><li>Great circle: ${vs('pac.pac.0.gc.h')}</li><li>One heading: ${vs('pac.pac.0.one.h')}</li><li>Fastest track: ${vs('pac.pac.0.mtt.h')}</li></ul>
<p>It is simple and usually beats the great circle, but it does not find the jet.</p>`,
    acts: [['set:rt=pac,day=pac', 'Pacific'], ['set:rt=atl,day=head', 'Atlantic'], ['dir:0', 'Eastbound'], ['dir:1', 'Westbound']],
    x: 'Single heading flight corrects only the net drift of the whole leg. It is history, but it shows that constant drift correction costs time.',
    q: { q: 'What does a pilot correct when flying a single heading across an ocean?', a: ['Only the net drift of the whole crossing', 'The drift every ten minutes', 'Only the magnetic deviation', 'Nothing, the aircraft arrives anywhere'], c: 0, why: 'Drift to the left and to the right on the way cancels out. Only the rest is corrected once.' } },
  { t: 'Drift from two heights', s: 'Bellamy’s formula',
    set: { day: 'pac', rt: 'pac', dir: 0, one: true, mtt: false, h0: 9, view: 'all' }, labels: ['One heading', 'Great circle'],
    b: `<p>The geostrophic wind follows the slope of the pressure surface. So two heights are enough to know the net drift:</p>
<p style="text-align:center"><b>Z = 21.5 × (D₂ − D₁) ÷ (TAS × sin φ)</b></p>
<p>Z is in NM, the heights D in feet, TAS in kt, φ is the mean latitude. The 250 hPa surface lies at ${vs('pac.pac.0.z1')} over Tokyo and at ${vs('pac.pac.0.z2')} over Los Angeles. That gives <b data-v="pac.pac.0.bel">…</b>. The model with the real wind finds ${vs('pac.pac.0.net')}. The formula is an estimate: it works best when the flow is steady and the wind follows the height lines.</p>
<p>In flight the heights came from the radio altimeter minus the pressure altimeter.</p>`,
    acts: [['dir:0', 'Eastbound'], ['dir:1', 'Westbound'], ['one:0', 'Hide one heading'], ['one:1', 'Show one heading']],
    x: 'Northern hemisphere: flying towards lower pressure aloft the drift is to the right (starboard), towards higher pressure to the left (port). In the southern hemisphere it is reversed.',
    q: { q: 'Northern hemisphere: you fly from a high towards a low at constant pressure altitude. What is the drift, and what happens to the true altitude?', a: ['Drift to the right, true altitude decreases', 'Drift to the left, true altitude decreases', 'Drift to the right, true altitude increases', 'No drift, true altitude is constant'], c: 0, why: 'The wind has the low on its left, so it blows from the left. The pressure surface slopes down towards the low.' } },

  { g: 'In practice' },
  { t: 'Forecasts grow old', s: 'Yesterday’s track in today’s wind',
    set: { day: 'head', rt: 'atl', dir: 0, old: 'storm', play: 1, view: 'all' }, labels: ['Old track', 'Fastest track', 'Great circle'],
    b: `<p>The dashed yellow line was the fastest track on 9 February. Now fly it in the wind of 14 February:</p>
<ul><li>Fastest track today: ${vs('head.atl.0.mtt.h')}</li><li>Great circle: ${vs('head.atl.0.gc.h')}</li><li>Old track: ${vs('head.atl.0.old=storm')}</li></ul>
<p>The old track has lost its advantage: it is no longer faster than the great circle. A minimum time track is only as good as its wind forecast.</p>`,
    acts: [['dir:0', 'Eastbound'], ['dir:1', 'Westbound'], ['old:storm', 'Track of 9 Feb'], ['old:pac', 'Track of 13 Jan 2019'], ['old:', 'Hide']],
    x: 'Compare the actual wind, time and fuel with the operational flight plan at every waypoint. A trend shows early that the forecast was wrong.',
    q: { q: 'At three waypoints in a row you are later than planned. What is the most likely reason?', a: ['The headwind is stronger than forecast', 'The great circle has moved', 'The QNH has changed', 'The aircraft is lighter than planned'], c: 0, why: 'A steady trend in time points to a wrong wind. Check the fuel at the destination.' } },
  { t: 'From track to flight plan', s: 'Tracks for hundreds of flights',
    set: { day: 'head', rt: 'atl', dir: 1, view: 'all' }, labels: ['Fastest track', 'Way back'],
    b: `<p>Airlines with similar routes get similar minimum time tracks. Over the North Atlantic the traffic therefore flows west by day and east by night, close to these lines.</p>
<ul><li>Shanwick and Gander lay out the <b>organised tracks</b> new every day near the minimum time tracks, with safe spacing.</li><li>In <b>free route airspace</b> the flight can follow the best line from entry to exit point.</li><li>In the flight plan the line becomes a chain of waypoints, over the ocean often every 10° of longitude.</li></ul>
<p>A study of 35,000 flights between New York and London in winter 2019–20 found possible fuel savings of 1.7 % westbound and 2.5 % eastbound with ideal tracks.</p>`,
    acts: [['dir:1', 'By day, westbound'], ['dir:0', 'By night, eastbound'], ['ret:1', 'Both together'], ['ret:0', 'One only']],
    x: 'The organised track system of the North Atlantic is placed according to the minimum time tracks of the day. It therefore changes daily.',
    q: { q: 'Why does the position of the North Atlantic organised tracks change every day?', a: ['Because they follow the wind and the minimum time tracks', 'Because of the magnetic variation', 'Because of the tides', 'Because each airline has its own day'], c: 0, why: 'They are placed to use the jet eastbound and to avoid it westbound.' } },
  { t: 'Fastest is not always cheapest', s: 'Fuel, charges and turbulence',
    set: { day: 'storm', rt: 'atl', dir: 0, h0: 2.6, view: 'all' }, labels: ['Fastest track', 'Great circle'],
    b: `<p>Airlines look for the track with the <b>lowest total cost</b>. It consists of several parts:</p>
<ul><li><b>Fuel and time:</b> with 5 t per hour the fastest track saves about ${vs('storm.atl.0.fuel')} compared with the great circle.</li><li><b>En-route charges:</b> they differ from country to country. A longer way can be cheaper.</li><li><b>Turbulence:</b> the best tailwind lies next to the strongest wind shear. A calmer track beside the jet can be the better choice.</li></ul>
<p>The cost index tells the FMS how much time is worth compared with fuel.</p>`,
    acts: [['view:near', 'Beside the aircraft'], ['view:all', 'Whole route'], ['tab:trk', 'Compare in the menu']],
    x: 'Minimum time track, minimum fuel track and minimum cost track can be three different tracks.',
    q: { q: 'Why can the cheapest track differ from the fastest one?', a: ['En-route charges and fuel also count', 'The cheapest track is always the great circle', 'Fast tracks need more crew', 'Time never costs money'], c: 0, why: 'Total cost is the sum of time, fuel and charges.' } },
  { t: 'Beat the computer', s: 'Draw your own track',
    set: { mode: 'fly', day: 'pac', rt: 'pac', dir: 0, view: 'all' }, labels: ['Your track', 'Great circle'],
    b: `<p>Now you are the dispatcher. <b>Drag the four pink handles</b> and look for the fastest way from Tokyo to Los Angeles.</p>
<ul><li>Look for tailwind, but keep the detour smooth.</li><li>The time at the top changes while you drag.</li><li>Then show the best track and compare.</li></ul>
<p>A difference of less than two minutes is excellent.</p>`,
    acts: [['rev:1', 'Show the best track'], ['rev:0', 'Hide it'], ['H:0', 'Back to the great circle'], ['tab:fly', 'Other days and routes']],
    x: 'Rule of thumb: go into the jet eastbound, stay beside it westbound, and turn gently.',
    q: { q: 'What makes a detour worthwhile?', a: ['The higher ground speed saves more time than the extra miles cost', 'The detour is longer than 500 NM', 'It crosses as many meridians as possible', 'It stays exactly on a parallel of latitude'], c: 0, why: 'Only the sum of distance divided by ground speed counts.' } },
];

/* ---------- Werte in den Texten ---------- */
const rem = new Map(), nmS = n => fmt(n) + ' NM';
function val(c) {
  if (rem.has(c)) return rem.get(c); const [a, x] = c.split(';'), [day, rt, dir, w, w2] = a.split('.'), o = { day, rt, dir: +dir, fl: 340, tas: 480, wk: 1, zone: false }; if (x) for (const p of x.split(',')) { const [k, v] = p.split('='); o[k] = k === 'zone' ? v === '1' : +v; }
  const r = MT.solve(o), F = { gc: r.gc, mtt: r.mtt }[w], z = p => Math.round(MT.zAt(r.o, p) / 0.3048 / 10) * 10; let v = '';
  if (w === 'alt') v = w2 === 'h' ? hm(r.alt.fl.h) : offS2(r, r.alt.b); else if (w === 'one') v = hm(MT.solveOne(o).fl.h);
  else if (F) v = { h: () => hm(F.h), hs: () => hs(F.h), nm: () => nmS(F.nm), gs: () => mi(F.gs) + ' kt', air: () => fmt(F.air) + ' NAM', hw: () => mi(-F.wc) + ' kt', tw: () => mi(F.wc) + ' kt' }[w2]();
  else if (w === 'save') v = `${mins(r.gc.h) - mins(r.mtt.h)} min`; else if (w === 'off') v = offS2(r, r.b); else if (w === 'extra') v = nmS(r.mtt.nm - r.gc.nm); else if (w === 'fuel') v = ((r.gc.h - r.mtt.h) * FF).toFixed(1) + ' t';
  else if (w === 'f1') { let d = 0; while (d < r.f.L && MT.gAt(r.G, d, 0) < 1) d += 0.0005; v = nmS(d * MT.NM); }
  else if (w === 'rgc' || w === 'rmtt' || w === 'rcalm') { const q = MT.solve(Object.assign({}, o, { dir: 1 - o.dir })); v = hm(w === 'rgc' ? r.gc.h + q.gc.h : w === 'rmtt' ? r.mtt.h + q.mtt.h : 2 * r.gc.nm / o.tas); }
  else if (w === 'z1' || w === 'z2') v = fmt(z(w === 'z1' ? r.f.A : r.f.B)) + ' ft'; else if (w === 'bel') { const n = MT.bellamy(z(r.f.A), z(r.f.B), o.tas, (MT.ll(r.f.A)[1] + MT.ll(r.f.B)[1]) / 2); v = `${Math.round(Math.abs(n))} NM to the ${n < 0 ? 'right' : 'left'}`; }
  else if (w === 'net') { const s = MT.solveOne(o), n = Math.sin(s.g * DEG) * s.h * o.tas; v = `${Math.round(Math.abs(n))} NM to the ${n > 0 ? 'right' : 'left'}`; }
  else if (w.startsWith('old=')) v = hm(MT.fly(r.o, r.f, MT.solve(Object.assign({}, o, { day: w.slice(4) })).b).h);
  rem.set(c, v); return v;
}
const offS2 = (r, b) => { const m = b.reduce((a, c) => Math.abs(c) > Math.abs(a) ? c : a, 0); return `${fmt(Math.round(Math.abs(m) * MT.NM / 10) * 10)} NM ${(m > 0) === (r.f.n[1] >= 0) ? 'north' : 'south'}`; };
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const t = val(e.dataset.v); if (e.textContent !== t) e.textContent = t; }); }

/* ---------- Knöpfe ---------- */
let LES = null;
const FLAG = ['gc', 'mtt', 'ret', 'alt', 'one', 'zone', 'wind', 'fronts', 'tri', 'play', 'rev'], NUM = ['dir', 'fl', 'tas', 'wk', 'h0'];
function openLesson(k) {
  const l = LESSONS.filter(x => !x.g)[k], o = Object.assign({}, DEF, l.set); quizOff(); for (const m in DEF) S[m] = o[m]; S.H = [0, 0, 0, 0]; S.rev = false; S.t = o.h0; S.play = !!l.set.play;
  refresh(); buildViews(); go(o.view); syncUi(); setTimeout(lesAfter, 0);
}
function put(k, v) { if (k === 'h0') { S.h0 = +v; S.t = +v; S.play = v === '0'; } else if (k === 'H') S.H = [0, 0, 0, 0]; else S[k] = FLAG.includes(k) ? v === '1' : NUM.includes(k) ? +v : v; }
const pairs = (k, v) => k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]];
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); refresh(); syncUi(); return; }
  let vw = null; const m0 = S.mode; for (const [a, b] of pairs(k, v)) { if (a === 'view') vw = b; else put(a, b); }
  refresh(); buildViews(); if (vw && (vw !== S.view || S.mode !== m0)) go(vw); syncUi(); lesAfter();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab' || k === 'H') return false;
  return pairs(k, v).every(([a, b]) => a === 'h0' ? !S.play && b !== '0' && Math.abs(S.t - Math.min(+b, longest())) < 0.02 : String(FLAG.includes(a) ? +S[a] : S[a]) === b);
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'min-time-tracks', open: openLesson, act, isActive: lesActive, after: lesAfter }); }
