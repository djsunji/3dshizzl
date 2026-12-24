// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Lage, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'Dust devils' },
  { t: 'A whirl without a cloud', s: 'What a dust devil is', labels: ['Dust devil', 'Clear sky'],
    set: { mode: 'dd', view: 'far', t: 50, play: true },
    b: `<p>It is early afternoon at a hot, dry airfield. The sky is clear, and still a whirl of dust stands next to the taxiway. This is a <b>dust devil</b>.</p>
<ul><li>It grows <b>from the ground upwards</b>. There is no cloud above it.</li><li>Usually up to 15 m wide and 100 to 300 ft high.</li><li>Wind about 20 to 50 kt.</li><li>Most of them are gone after <b>a few minutes</b>.</li></ul>`,
    acts: [['view:eye', 'Stand next to it'], ['size:small', 'Small'], ['size:typ', 'Typical'], ['size:big', 'Large']],
    x: 'A dust devil forms in <b>clear air</b> over hot ground. It is not a tornado and needs <b>no cumulonimbus</b>.',
    q: { q: 'What do you find above a typical dust devil?', a: ['Clear sky or a few small clouds', 'A cumulonimbus with a wall cloud', 'A warm front', 'A layer of stratus'], c: 0, why: 'It is driven by the hot ground, not by a cloud.' } },
  { t: 'Hot ground, light air', s: 'The superadiabatic layer', labels: ['Dust devil'],
    set: { mode: 'da', view: 'air', h: 13.5, wind: 5, surf: 'sand' },
    b: `<p>The ground is far hotter than the air at eye level. The temperature curve in the tab Dust shows how thin this hot layer is.</p>
<ul><li>Near the ground the temperature falls <b>much faster than 3 °C per 1,000 ft</b>. This is called <b>superadiabatic</b>.</li><li>The lowest air is lighter than the air above it. That is absolutely unstable.</li><li>Sooner or later the hot air breaks away and rises as a thermal.</li></ul>
<p>Compare the ground.</p>`,
    acts: [['surf:sand', 'Dry bare soil'], ['surf:grass', 'Dry grass'], ['surf:wet', 'Wet ground'], ['tab:dd', 'All settings']],
    x: 'Dust devils need a <b>superadiabatic lapse rate</b> close to the ground: strong sunshine on dry, bare soil.',
    q: { q: 'Which lapse rate near the ground favours dust devils?', a: ['Steeper than the dry adiabatic lapse rate', 'An inversion', 'Equal to the saturated adiabatic lapse rate', 'Isothermal'], c: 0, why: 'Only a very steep lapse rate makes the lowest air so buoyant that it shoots up.' } },
  { t: 'The best hour', s: 'Time of day, wind and cloud', labels: ['Dust devil'],
    set: { mode: 'da', view: 'air', h: 10, wind: 5, surf: 'sand' },
    b: `<p>Run through the day and count the whirls on the plain.</p>
<ul><li>In the morning the ground is still cool.</li><li>The peak is around <b>1300 to 1400 local time</b>, when the sun has heated the ground most.</li><li><b>Light wind</b> is ideal, about 1 to 10 kt. Strong wind mixes the hot layer away.</li><li>Clouds switch off the heating. Even a few of them cut the number clearly.</li></ul>`,
    acts: [['h:9', '0900'], ['h:13.5', '1330'], ['h:18.5', '1830'], ['wind:20', 'Wind 20 kt'], ['wind:5', 'Wind 5 kt'], ['cloud:6', 'Cloudy'], ['cloud:0', 'Clear']],
    x: 'Clear sky, light wind, dry ground, <b>early afternoon</b>. Typical for deserts, but they also occur over dry fields in Europe.',
    q: { q: 'When are dust devils most likely?', a: ['On a clear day with light wind, in the early afternoon', 'On a clear night with light wind', 'In strong wind behind a cold front', 'Under an overcast sky in the morning'], c: 0, why: 'Strong heating is needed, and too much wind destroys the hot layer.' } },
  { t: 'The pirouette', s: 'Why the whirl spins so fast', labels: ['Stretched upwards', 'Air flows in'],
    set: { mode: 'sp', view: 'col', str: 1 },
    b: `<p>This is a wide column of air that turns slowly, only 5 kt at its edge. Now let warm air pull it upwards.</p>
<ul><li>The same air becomes <b>taller and narrower</b>.</li><li>A skater who pulls in the arms spins faster. The air does the same: <b>half the radius, twice the wind</b>.</li><li>One turn takes 49 seconds at first and 3 seconds at the end.</li></ul>
<p>The rotation is drawn six times faster than it is.</p>`,
    acts: [['str:1', 'Not stretched'], ['str:4', 'Stretched 4 times'], ['str:9', '9 times'], ['str:16', '16 times']],
    x: 'Angular momentum is conserved: radius times wind stays the same. <b>Vertical stretching</b> makes dust devils, waterspouts and tornadoes.',
    q: { q: 'A rotating column of air shrinks to half its radius. What happens to the wind at its edge?', a: ['It doubles', 'It halves', 'It stays the same', 'It becomes zero'], c: 0, why: 'Radius times speed stays constant, so half the radius means twice the speed.' } },
  { t: 'Air in, air up', s: 'The flow in the whirl', labels: ['Air spirals in', 'Hot air rises', 'Air sinks around it'],
    set: { mode: 'dd', view: 'flow', t: 70, play: true },
    b: `<p>Follow the dots. Blue air flows in along the hot ground, red air turns and rises.</p>
<ul><li>The strongest wind blows <b>near the ground</b>, at the edge of the core.</li><li>The air rises with up to about <b>2,000 ft/min</b>.</li><li>Around the whirl the air sinks (violet).</li><li>The whirl is too small for the Coriolis force. It can turn <b>either way</b>.</li></ul>`,
    acts: [['rot:ccw', 'Anticlockwise'], ['rot:cw', 'Clockwise'], ['view:eye', 'Stand next to it']],
    x: 'Direction of rotation: a dust devil turns <b>either way</b> in both hemispheres. Large depressions follow the Coriolis force, dust devils do not.',
    q: { q: 'Which way does a dust devil turn in the northern hemisphere?', a: ['Either way', 'Always anticlockwise', 'Always clockwise', 'It does not rotate'], c: 0, why: 'It is far too small and too short-lived for the Coriolis force to matter.' } },
  { t: 'The invisible whirl', s: 'No dust, same wind', labels: ['Air spirals in', 'Hot air rises'],
    set: { mode: 'dd', view: 'eye', t: 70, dust: false, play: true },
    b: `<p>Here is a whirl over ground without loose dust. You can hardly see it, but the wind is the same.</p>
<ul><li>Dust only makes the whirl visible. It is not part of the cause.</li><li>Over asphalt, grass or a concrete apron there may be <b>nothing to see</b>.</li><li>Look for other signs: moving grass, leaves or paper in the air, a windsock that suddenly turns.</li></ul>`,
    acts: [['dust:1', 'With dust'], ['dust:0', 'Without dust'], ['view:flow', 'Show the flow']],
    x: 'No dust does <b>not</b> mean no whirl. The US accident investigators (NTSB) warn about exactly this.',
    q: { q: 'You see dust devils over the field, but none over the paved runway. What does that mean?', a: ['There may be whirls over the runway that you cannot see', 'The runway is safe', 'Whirls cannot cross asphalt', 'The wind is calm over the runway'], c: 0, why: 'Asphalt gets very hot but has no dust, so a whirl stays invisible there.' } },
  { g: 'Waterspouts' },
  { t: 'A funnel over the lake', s: 'What a waterspout is', labels: ['Waterspout', 'Spray ring', 'Towering cumulus'],
    set: { mode: 'ws', view: 'lake', t: 560, play: true },
    b: `<p>You look across a lake in late summer. Under a dark, flat cloud base hangs a thin tube that reaches down to the water: a <b>waterspout</b>.</p>
<ul><li>This is the common, <b>fair-weather</b> type. It needs no supercell and often no thunderstorm.</li><li>It hangs under a row of growing cumulus, often <b>towering cumulus</b>.</li><li>Average width in the Florida Keys: about 40 m.</li><li>Most last <b>5 to 15 minutes</b>.</li></ul>`,
    acts: [['view:near', 'Close up'], ['view:lake', 'From a boat'], ['view:air', 'From the air']],
    x: 'A fair-weather waterspout forms under <b>towering cumulus</b> over warm water. A <b>tornadic</b> waterspout is a tornado over water.',
    q: { q: 'Under which cloud does a fair-weather waterspout usually form?', a: ['Towering cumulus', 'Cirrostratus', 'Nimbostratus', 'Altocumulus'], c: 0, why: 'The strong updraught of the growing cumulus stretches the whirl.' } },
  { t: 'Five stages', s: 'From dark spot to decay', labels: ['Dark spot', 'Spiral bands', 'Spray ring'],
    set: { mode: 'ws', view: 'air', t: 40, play: true },
    b: `<p>From the air you can see a waterspout before the funnel is there. Go through the stages one by one.</p>
<ul><li><b>1 Dark spot</b>: a light disc with a dark patch around it.</li><li><b>2 Spiral pattern</b>: dark and light bands wind around the spot.</li><li><b>3 Spray ring</b>: the wind reaches about 40 kt and tears up spray.</li><li><b>4 Mature</b>: longest funnel, strongest spray.</li><li><b>5 Decay</b>: cool air from a shower cuts off the warm air.</li></ul>`,
    acts: [['t:60', '1 Dark spot'], ['t:270', '2 Spiral pattern'], ['t:430', '3 Spray ring'], ['t:640', '4 Mature'], ['t:850', '5 Decay']],
    x: 'A <b>dark spot</b> on the water means that the whirl already reaches the surface, long before you see a complete funnel.',
    q: { q: 'From 1,500 ft you see a dark round spot on the lake under a cumulus line. What is it?', a: ['The first stage of a waterspout', 'The shadow of your aircraft', 'An oil spill', 'A shallow area without any risk'], c: 0, why: 'The dark spot shows where the whirl touches the water.' } },
  { t: 'Forty knots of spray', s: 'Wind at the surface', labels: ['Spray ring', 'Waterspout'],
    set: { mode: 'ws', view: 'near', t: 600, play: true },
    b: `<p>Stay close to the water. The white ring is spray that the wind tears off and throws outwards.</p>
<ul><li>A spray ring means more than about <b>40 kt</b>.</li><li>Large waterspouts reach 50 to 80 kt, single ones much more.</li><li>The whirl moves slowly, mostly 10 to 15 kt.</li></ul>
<p>The blue curve in the tab Water shows the wind during its life.</p>`,
    acts: [['t:300', 'Before the ring'], ['t:420', 'Ring forms'], ['t:640', 'Strongest'], ['t:880', 'Decay']],
    x: 'Spray ring = <b>over 40 kt</b>. "Fair weather" describes how it forms. It does not mean harmless.',
    q: { q: 'What does a visible spray ring tell you about the wind?', a: ['It is stronger than about 40 kt', 'It is weaker than 10 kt', 'It is exactly 100 kt', 'Nothing'], c: 0, why: 'Below about 40 kt the wind cannot lift a ring of spray.' } },
  { t: 'What is in the tube?', s: 'Droplets, not lake water', labels: ['Cloud droplets', 'Spray ring', 'Air spirals in', 'Moist air rises'],
    set: { mode: 'ws', view: 'flow', t: 600, play: true },
    b: `<p>A waterspout does not suck up the lake. The tube is a <b>cloud</b>.</p>
<ul><li>In the whirl the pressure is lower. Air that flows in expands and <b>cools</b>.</li><li>When it reaches its dew point, droplets form: the tube becomes visible.</li><li>Only the spray at the bottom is lake water.</li><li>The whirl often reaches the water <b>before</b> the visible tube does.</li></ul>`,
    acts: [['t:430', 'Tube still short'], ['t:640', 'Tube complete'], ['view:near', 'Close up']],
    x: 'The funnel is <b>condensation caused by the pressure drop</b>. Danger does not end where the visible tube ends.',
    q: { q: 'What does the visible funnel of a waterspout consist of?', a: ['Water droplets that condensed from the air', 'Lake water that is sucked up to the cloud', 'Ice crystals', 'Dust'], c: 0, why: 'The lower pressure cools the air to its dew point, and droplets form.' } },
  { t: 'Cold air over warm water', s: 'When the lakes make waterspouts', labels: ['Winds meet', 'Waterspout'],
    set: { mode: 'lk', view: 'air', tw: 20, ta: 2, w8: 10, conv: true },
    b: `<p>On Swiss lakes the season is mainly <b>late summer and early autumn</b>. Three things must come together:</p>
<ul><li><b>Warm water and cold air above</b>: the lake is still warm when the first cold air arrives. Here the difference to 850 hPa is 18 °C.</li><li><b>Winds that meet</b> over the lake. They give the first slow rotation.</li><li><b>Light wind aloft</b>. The forecast method of Szilagyi needs less than 40 kt at 850 hPa.</li></ul>`,
    acts: [['ta:2', 'Cold air aloft'], ['ta:12', 'Warm air aloft'], ['conv:0', 'Winds do not meet'], ['conv:1', 'Winds meet'], ['w8:45', '45 kt aloft'], ['w8:10', '10 kt aloft'], ['tab:lk', 'All settings']],
    x: 'Waterspout weather: <b>cold unstable air over warm water, convergence and light wind</b>. In Europe that means mostly late summer and autumn.',
    q: { q: 'Which situation favours waterspouts on Lake Constance?', a: ['Cold air over warm water in early autumn, light wind', 'Warm air over cold water in spring', 'A strong inversion in winter', 'A gale with 60 kt at 850 hPa'], c: 0, why: 'The large temperature difference makes deep clouds, and light wind leaves the whirl intact.' } },
  { t: 'Never alone', s: 'The cloud line', labels: ['Under the cloud line', 'Around it, on the clear side', 'Waterspout'],
    set: { mode: 'ws', view: 'over', t: 560, route: true, play: true },
    b: `<p>Your route leads along the lake. The red line stays under the cloud base, the green one goes around on the clear side.</p>
<ul><li>Waterspouts often come in <b>families</b> under the same line of cumulus.</li><li>The next one can form where nothing is visible yet.</li><li>Strong updraughts, showers and wind shifts wait under the line as well.</li></ul>`,
    acts: [['view:over', 'From above'], ['view:lake', 'From a boat'], ['t:850', 'Shower arrives']],
    x: 'Do not fly <b>below the base</b> of a line of towering cumulus with waterspouts. Go around in clear air, several miles away, or turn back.',
    q: { q: 'One waterspout stands under a line of towering cumulus on your route. What is the best choice?', a: ['Go around the whole line in clear air', 'Pass just beside the funnel under the cloud', 'Climb through the cloud above it', 'Fly lower to stay out of the cloud'], c: 0, why: 'More whirls can form anywhere under the line, and the cloud itself is turbulent.' } },
  { g: 'Not a tornado' },
  { t: 'Side by side', s: 'Three whirls to the same scale', labels: ['Dust devil', 'Waterspout', 'Tornado'],
    set: { mode: 'cm', view: 'all' },
    b: `<p>In nature you never see this picture. Here all three stand next to each other, drawn to the same scale.</p>
<ul><li><b>Dust devil</b>: 10 m wide, 30 kt, clear sky.</li><li><b>Waterspout</b>: 40 m wide, 60 kt, towering cumulus.</li><li><b>Tornado</b>: 260 m wide here, 140 kt, supercell. The strongest exceed 200 kt.</li></ul>`,
    acts: [['view:all', 'All three'], ['view:dd', 'Dust devil'], ['view:ws', 'Waterspout'], ['view:to', 'Tornado']],
    x: 'Order by strength: dust devil, fair-weather waterspout, <b>tornado</b>.',
    q: { q: 'Which whirl needs a severe thunderstorm with a rotating updraught?', a: ['A strong tornado', 'A dust devil', 'A fair-weather waterspout', 'All three'], c: 0, why: 'Strong tornadoes come from supercells. The other two start with weak rotation near the surface.' } },
  { t: 'From above or from below', s: 'Where the rotation comes from', labels: ['Waterspout', 'Tornado', 'Dust devil'],
    set: { mode: 'cm', view: 'to' },
    b: `<p>All three are stretched columns of air. The difference is where the spin starts.</p>
<ul><li><b>Supercell tornado</b>: the whole updraught of the storm rotates first (mesocyclone). A <b>wall cloud</b> hangs below the base.</li><li><b>Waterspout</b>: slow whirls exist already near the water. The cumulus above only stretches them.</li><li><b>Landspout</b>: the same process over land.</li><li><b>Dust devil</b>: near the ground too, but without a cloud.</li></ul>
<p>A tornado that moves over water is called a <b>tornadic waterspout</b> and keeps its full strength.</p>`,
    acts: [['view:to', 'Tornado'], ['view:ws', 'Waterspout'], ['view:dd', 'Dust devil'], ['view:all', 'All three']],
    x: '<b>Tornadic waterspout</b>: from a severe thunderstorm, strong. <b>Fair-weather waterspout</b>: from towering cumulus, usually weaker.',
    q: { q: 'What is a tornadic waterspout?', a: ['A tornado from a severe thunderstorm over water', 'Any whirl over a lake', 'A dust devil that crosses a beach', 'A shower seen from far away'], c: 0, why: 'It comes from a rotating thunderstorm and is as dangerous as a tornado on land.' } },
  { t: 'Wind and pressure', s: 'The profile across the core', labels: ['Dust devil', 'Waterspout', 'Tornado'],
    set: { mode: 'cm', view: 'all' },
    b: `<p>The curves in the tab Compare show the wind across each whirl.</p>
<ul><li>In the centre it is almost calm. The wind rises to its peak at the <b>edge of the core</b>.</li><li>Outside it falls again: twice as far away, half the wind.</li><li>The pressure is lowest in the centre. Drop in this model: dust devil about 3 hPa, waterspout 11 hPa, tornado 57 hPa.</li></ul>
<p>The tab has the whole table as well.</p>`,
    acts: [['tab:cm', 'Open the table'], ['view:ws', 'Waterspout'], ['view:to', 'Tornado']],
    x: 'In such small whirls the <b>pressure gradient balances the centrifugal force</b>: cyclostrophic wind. Coriolis plays no part.',
    q: { q: 'Which forces are in balance in a small, fast whirl?', a: ['Pressure gradient and centrifugal force', 'Pressure gradient and Coriolis force', 'Friction and gravity', 'Coriolis and centrifugal force'], c: 0, why: 'The wind is called cyclostrophic. The Coriolis force only matters for large systems.' } },
  { t: 'FC, +FC and PO', s: 'Whirls in the METAR', labels: ['Dust devil', 'Waterspout', 'Tornado'],
    set: { mode: 'cm', view: 'all' },
    b: `<p>The weather group tells you which whirl the observer sees.</p>
<ul><li><b>PO</b>: dust or sand whirls, so dust devils.</li><li><b>FC</b>: funnel cloud that does <b>not</b> reach the surface.</li><li><b>+FC</b>: tornado <b>or waterspout</b>.</li><li><b>VCPO</b>, <b>VCFC</b>: in the vicinity, about 8 to 16 km from the aerodrome reference point.</li></ul>
<p>Look for <b>TCU</b> and <b>CB</b> in the cloud group too.</p>`,
    acts: [['tab:cm', 'Decode examples'], ['view:dd', 'PO'], ['view:ws', '+FC on the lake'], ['view:to', '+FC on land']],
    x: 'FC without a sign: <b>aloft</b>. +FC: <b>touches ground or water</b>. The plus does not tell you which of the two it is.',
    q: { q: 'A coastal METAR contains +FC. What was observed?', a: ['A tornado or waterspout', 'A heavy freezing shower', 'A funnel cloud that stays aloft', 'Dust devils'], c: 0, why: 'The plus sign turns the funnel cloud into a tornado or waterspout, which reaches the surface.' } },
  { g: 'Flying' },
  { t: 'Landing through a dust devil', s: 'Five seconds near the ground', labels: ['Dust devil', 'Cessna 172'],
    set: { mode: 'fl', view: 'chase', meet: 'flare', fsz: 'big', t: 28, play: true },
    b: `<p>A Cessna 172 flares on runway 09. A large dust devil crosses the runway at the same moment. Watch the bank angle.</p>
<ul><li>One wing meets rising air, the other does not: the aircraft <b>rolls</b>, here by about 30°.</li><li>The headwind side adds airspeed: it <b>balloons</b>.</li><li>Seconds later both are gone, and the aircraft is slow, banked and off the centre line.</li></ul>`,
    acts: [['t:28', 'Watch again'], ['fsz:small', 'Small'], ['fsz:typ', 'Typical'], ['fsz:big', 'Large'], ['view:rwy', 'From the runway']],
    x: 'The danger is the sudden <b>roll, yaw and loss of lift close to the ground</b>. The NTSB has investigated more than 170 such accidents since 1982.',
    q: { q: 'What is the main danger of a dust devil during the flare?', a: ['An uncommanded roll with no height to recover', 'Engine failure from low pressure', 'Icing', 'Loss of radio contact'], c: 0, why: 'The up-going air on one side rolls the aircraft within a second or two.' } },
  { t: 'Go around, upwind side', s: 'The better decision', labels: ['Dust devil', 'Cessna 172', 'It drifts with the wind'],
    set: { mode: 'fl', view: 'side', meet: 'flare', fsz: 'big', t: 8, play: true },
    b: `<p>Same landing, but now you see the whirl early. Try both decisions.</p>
<ul><li>A dust devil <b>drifts with the wind</b>. The wind comes from the south, so the whirl moves north.</li><li><b>Go around early</b> and pass on the <b>upwind side</b>, here south of it.</li><li>Then wait. A few minutes later it is gone.</li></ul>`,
    acts: [['dec:ga', 'Go around now'], ['dec:none', 'Continue'], ['view:chase', 'Behind the aircraft'], ['tab:fl', 'All settings']],
    x: 'See it, avoid it: <b>delay the landing or take-off</b>, or go around early. Pass on the upwind side.',
    q: { q: 'A dust devil crosses the final approach track from left to right. You go around. Which side do you choose?', a: ['Left, the side it comes from', 'Right, the side it moves to', 'Straight through the middle', 'Below it'], c: 0, why: 'It moves with the wind, to the right. On the left you are upwind and get away from it.' } },
  { t: 'On short final', s: 'A little height helps', labels: ['Dust devil', 'Cessna 172'],
    set: { mode: 'fl', view: 'side', meet: 'final', fsz: 'typ', t: 10, play: true },
    b: `<p>Now the aircraft meets the whirl at about 100 ft. Compare the places.</p>
<ul><li>At 100 ft the pilot has a few seconds to level the wings.</li><li>In the <b>flare</b> there are none.</li><li>During the <b>landing roll</b> the whirl can lift a wing or the tail again. Fly the aircraft until it stands still.</li></ul>
<p>The older US advice: do not fly through dust devils below 500 ft.</p>`,
    acts: [['meet:final', 'Short final'], ['meet:flare', 'Flare'], ['meet:roll', 'Landing roll'], ['meet:none', 'No dust devil']],
    x: 'Before landing on a hot day look <b>upwind of the runway</b> for dust, because whirls drift from there towards you.',
    q: { q: 'Where do you look for dust devils before landing?', a: ['Around the runway, and above all upwind of it', 'Only above 5,000 ft', 'Only behind the aircraft', 'Only inside clouds'], c: 0, why: 'They drift with the wind, so those upwind can reach the runway when you do.' } },
  { t: 'Parked and forgotten', s: 'Tie it down', labels: ['Cessna 172', 'Dust devil'],
    set: { mode: 'pk', view: 'all', t: 6, tie: false, play: true },
    b: `<p>The Cessna stands on the apron without ropes. The whirl passes right over it.</p>
<ul><li>The wind changes direction within a second or two. It lifts a wing and turns the aircraft.</li><li>With <b>ropes on both wings and the tail</b> it only shakes.</li><li>Close doors, windows and hangar gates. Put control locks in. Hold on to paper, covers and headsets.</li></ul>`,
    acts: [['tie:0', 'Without ropes'], ['tie:1', 'Tied down']],
    x: 'Light aircraft are tied down <b>also on calm, sunny days</b>. After a dust devil, have the aircraft inspected before the next flight.',
    q: { q: 'It is a calm, hot day. Why do you still tie down your aircraft?', a: ['A dust devil can lift or turn it without warning', 'The heat makes it roll away', 'Tyres lose pressure', 'It is only necessary in winter'], c: 0, why: 'Dust devils form exactly on calm, clear and hot days.' } },
];
const lessonItems = LESSONS.filter(l => l.t);
let LES = null, curLes = -1;
// Knöpfe in den Lektionen ändern eine Grösse und lassen den Rest im günstigen Fall, sonst sieht man den Unterschied nicht
function lesAct(g) {
  const k = g.split(':')[0]; if (S.mode === 'da' && (k === 'wind' || k === 'cloud')) Object.assign(S, { h: 13.5, wind: 5, cloud: 0 }); if (S.mode === 'da' && k === 'h') Object.assign(S, { wind: 5, cloud: 0 });
  if (S.mode === 'lk' && ['ta', 'conv', 'w8'].includes(k)) Object.assign(S, { tw: 20, ta: 2, w8: 10, conv: true }); act(g);
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'waterspouts', open: setupLesson, act: lesAct, isActive }); }
const DEF = { size: 'typ', dust: true, rot: 'ccw', h: 13.5, wind: 5, surf: 'sand', cloud: 0, str: 1, route: false, tw: 20, ta: 2, w8: 10, conv: true, meet: 'flare', fsz: 'typ', dec: 'none', tie: false };
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; for (const n in DEF) S[n] = s[n] !== undefined ? s[n] : DEF[n]; FDEC = null; if (s.mode === 'sp') colS = S.str; setMode(s.mode, s.t || 0, s.view, timedM(s.mode) ? !!s.play : true); }
const timedM = m => m === 'dd' || m === 'ws' || m === 'fl' || m === 'pk';
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const valOf = (k, v) => typeof DEF[k] === 'number' ? +v : typeof DEF[k] === 'boolean' ? v === '1' : v;
function isActive(c) { const [k, v] = c.split(':'); return k === 'view' ? S.view === v : k in DEF ? S[k] === valOf(k, v) : false; }
const ENC0 = () => Math.max(0, (S.meet === 'none' ? 20 : WD.tEnc(WD.MEET[S.meet].x)) - 12);
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':'); if (k === 'tab') { Rahmen.show(v === 'lk' ? 'ws' : v, true); if (v === 'lk' && S.mode !== 'lk') setMode('lk', 0, 'air', true); return; } if (k === 'view') { go(v); if (LES) LES.refresh(); return; }
  // «Watch from the start» heisst: an den Anfang dieser Lektion, nicht an den Anfang der Lage
  if (k === 't') { const s = curLes >= 0 ? lessonItems[curLes].set : null; if (S.mode === 'fl') { FDEC = null; S.dec = 'none'; newFlight(); } S.t = clamp(v === '0' && s && s.mode === S.mode ? s.t || 0 : +v, 0, endT()); S.play = true; shadowT = 0; if (anchor()) go(S.view, true); changed(); syncUi(); if (LES) LES.refresh(); return; }
  if (!(k in DEF)) return;
  if (k === 'dec') { if (S.mode !== 'fl') return; const p = FLT.at(S.t); if (v === 'none') { FDEC = null; S.t = Math.min(S.t, 8); } else { if (p.mode !== 'app' || p.y < 14) S.t = 14; FDEC = { t: S.t, k: v }; } S.dec = v; newFlight(); S.play = true; if (anchor()) go(S.view, true); changed(); syncUi(); if (LES) LES.refresh(); return; }
  S[k] = valOf(k, v);
  if (k === 'meet' || k === 'fsz') { FDEC = null; S.dec = 'none'; newFlight(); S.t = ENC0(); S.play = true; }
  if (k === 'size' && S.mode === 'dd') { if (S.t < 50 || S.t > 170) S.t = 60; S.play = true; } if (k === 'tie') { S.t = 6; S.play = true; }
  if (k === 'route') { if (S.route && S.view !== 'over') { go('over'); return; } }
  restart();
}
