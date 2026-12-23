// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Ansicht und Zeit ein (alles andere fällt auf DEF zurück).
// Inhalt nach den EASA-Lernzielen 050 (Vereisung, Gewitter), 021 (Triebwerk) und 070, dazu Boeing Aero, SKYbrary, FAA, JTSB und NASA (Quellen im README).
const LESSONS = [
  { g: 'The cloud' },
  { t: 'Two kinds of icing', s: 'Drops freeze on, crystals bounce off', labels: ['Towers', 'Anvil', '0 °C'],
    set: { mode: 'storm', view: 'wide', x: -70 },
    b: `<p>Normal icing needs <b>supercooled water drops</b>. They freeze when they hit the wing. Here you see the other kind: a tropical storm whose upper part is full of <b>ice crystals</b>.</p>
<p>A crystal is already frozen. It <b>bounces off</b> a cold wing, and the airframe stays clean. The problem starts where the crystal meets a <b>warm</b> surface: inside the engine and in the heated probes.</p>
<ul><li>Freezing level here: about 16,000 ft. Tops: 51,000 ft.</li><li>Move the slider to fly through the storm.</li></ul>`,
    acts: [['view:wide', 'The storm'], ['view:section', 'Cut it open'], ['view:inside', 'Fly inside'], ['view:above', 'From above']],
    x: 'Airframe icing comes from supercooled water. High-altitude engine power loss comes from ice crystals.',
    q: { q: 'Why does the wing stay clean in a cloud of ice crystals?', a: ['The crystals are already frozen and bounce off the cold skin', 'The crystals melt before they reach the wing', 'The wing is too warm at high altitude', 'Ice crystals are invisible and have no mass'], c: 0, why: 'To stick to a cold surface, water must arrive as a liquid.' } },
  { t: 'Where the ice comes from', s: 'A pump from the sea to the tropopause', labels: ['Towers', 'Anvil', '0 °C', 'Your level'],
    set: { mode: 'storm', view: 'section', sec: 0, x: -60 },
    b: `<p>Strong updraughts lift warm, moist air. Above the red line the temperature is below 0 °C, and higher up the water turns to <b>ice</b>.</p>
<p>At the tropopause the air spreads out and forms the <b>anvil</b>. The wind carries it far away from the towers.</p>
<ul><li>In this section the heights are <b>stretched five times</b>.</li></ul>`,
    acts: [['sec:0', 'Cloud'], ['sec:1', 'Ice content'], ['sec:2', 'Radar echo'], ['view:wide', 'True scale']],
    x: 'Large tropical storm systems carry the most ice. Most events happen in warmer than standard air near deep convection.',
    q: { q: 'What brings so much ice to 35,000 ft?', a: ['Updraughts in deep convection lift moist air', 'Evaporation from the wing tanks', 'Radiation cooling at night in a high', 'Warm air sliding slowly over a cold front'], c: 0, why: 'The towers work like a pump.' } },
  { t: 'How much ice', s: 'Grams in every cubic metre', labels: ['Towers', 'Anvil', 'Your level'],
    set: { mode: 'storm', view: 'section', sec: 1, x: 0 },
    b: `<p>Dark blue and violet show the most ice. <b>Total water content</b> is the mass of ice and water in one cubic metre of air.</p>
<p>Near the towers research flights measured <b>2 to 3 g/m³</b> over 17 NM, with short peaks around 4 g/m³. That is more than the 2 g/m³ of supercooled water used in the classic engine design standard.</p>
<ul><li>The ice continues far <b>downwind</b> of the towers.</li><li>Compare flight levels: the ice does not end at FL 390.</li></ul>`,
    acts: [['fl:310', 'FL 310'], ['fl:350', 'FL 350'], ['fl:390', 'FL 390'], ['x:0', 'Above the core'], ['x:90', '90 km downwind']],
    x: 'High ice water content (HIWC) means a lot of ice mass per cubic metre, not large hailstones.',
    q: { q: 'Where do you find the highest ice content at cruise level?', a: ['Above and next to the towers', 'At the far end of the anvil', 'In the clear air upwind', 'Below the freezing level'], c: 0, why: 'The updraught feeds this part all the time.' } },
  { t: 'The radar hardly sees it', s: 'Black does not mean clear', labels: ['Towers', 'Your level'],
    set: { mode: 'storm', view: 'section', sec: 2, x: 0 },
    b: `<p>Now the section shows the <b>radar echo</b>. Rain below the freezing level is red. At your level the same cloud is mostly green or black.</p>
<p>Ice reflects only about <b>5 %</b> of what rain of average drop size reflects.</p>
<ul><li>Compare the three strips: a lot of ice, a weak echo at your level, a strong echo below.</li></ul>`,
    acts: [['sec:2', 'Radar echo'], ['sec:1', 'Ice content'], ['fl:390', 'FL 390'], ['fl:310', 'FL 310']],
    x: 'No return at your altitude does not mean no ice crystals. Strong returns below the freezing level are the warning.',
    q: { q: 'At FL 350 your radar shows green only. What do you know?', a: ['There can still be a lot of ice at your level', 'The cloud contains no water or ice', 'Only light turbulence is possible', 'You are outside the storm'], c: 0, why: 'Dry ice crystals are poor reflectors.' } },
  { t: 'Seen from above', s: 'Ice and echo do not match', labels: ['Towers'],
    set: { mode: 'storm', view: 'above', map: 'ice', x: 60 },
    b: `<p>Switch between the three maps. The <b>ice</b> covers a much larger area than any echo at your level.</p>
<p>The echo <b>below</b> the freezing level shows where the engine of the storm is. The ice lies above it and downwind of it.</p>
<ul><li>Wind from the left, so the right side is downwind.</li></ul>`,
    acts: [['map:ice', 'Ice at your level'], ['map:fl', 'Echo at your level'], ['map:low', 'Echo below'], ['map:none', 'Clouds']],
    x: 'Look below you: heavy rain below the freezing level under your track means a risk of ice crystals at your level.',
    q: { q: 'Which radar picture warns you best?', a: ['Amber and red below the freezing level', 'Green at your own level', 'Black at your own level', 'The ground returns'], c: 0, why: 'The rain below marks the towers that lift the ice.' } },
  { t: 'Not the classic storm core', s: 'Moderate rain and light bumps', labels: ['A321neo'],
    set: { mode: 'storm', view: 'inside', x: 45 },
    b: `<p>You are inside the anvil. It is white, quite smooth, and there is <b>no hail and no lightning around you</b>. Many crews reported only light to moderate turbulence.</p>
<p>Boeing linked about <b>80 %</b> of the cases to storm systems without the classic single violent tower.</p>
<ul><li>The streaks are crystals, drawn much larger than real. Most are far smaller than a millimetre.</li></ul>`,
    acts: [['x:-70', 'Clear air upwind'], ['x:0', 'Above the core'], ['x:45', 'In the anvil'], ['x:150', 'Far downwind']],
    x: 'Smooth air and weak returns do not prove that the cloud is harmless for the engines.',
    q: { q: 'What do crews often notice in high ice water content?', a: ['Light to moderate turbulence and no strong return', 'Large hail and severe turbulence every time', 'Thick ice on the wing leading edge', 'Clear air with a blue sky'], c: 0, why: 'The missing drama is what makes it dangerous.' } },
  { t: 'Where and when', s: 'The numbers from real events', labels: ['Towers', 'Anvil'],
    set: { mode: 'storm', view: 'wide', x: 20 },
    b: `<p>Since 1990 more than 100 engine power losses have been linked to ice crystals. About 60 % of them happened in <b>Asia</b>, but no region is excluded.</p>
<ul><li>Altitude: 9,000 to 39,000 ft, typical <b>27,000 ft</b></li><li>Temperature: −5 to −55 °C, typical <b>−27 °C</b></li><li>Mostly warmer than the standard atmosphere</li><li>Most often in the <b>descent</b></li></ul>`,
    acts: [['fl:270', 'FL 270'], ['fl:350', 'FL 350'], ['view:wide', 'The storm'], ['view:section', 'Section']],
    x: 'Typical event: near 27,000 ft, −27 °C, in visible moisture near tropical convection, engines at low power.',
    q: { q: 'In which phase did most of the events happen?', a: ['In the descent, with the engines near idle', 'During the take-off roll', 'In the climb at full power below 5,000 ft', 'On the ground with the engines off'], c: 0, why: 'At low power the engine has the least margin.' } },
  { g: 'Inside the engine' },
  { t: 'Bounce or stick', s: 'Cold blade, warm vane', labels: ['Cold blade', 'Warm vane', 'Water film', 'Ice'],
    set: { mode: 'engine', view: 'vane', wall: 'cold', t: 5 },
    b: `<p>First look at a <b>cold</b> blade. The crystals hit it and bounce off.</p>
<p>Now switch to the <b>warm</b> vane. Some crystals melt and make a <b>water film</b>. The film catches the next crystals. They take heat away until the metal is at 0 °C, and <b>ice grows</b> on a surface that was warm.</p>`,
    acts: [['wall:cold', 'Cold blade'], ['wall:warm', 'Warm vane'], ['min:2.6', 'Water film'], ['min:7.6', 'Thick ice']],
    x: 'Ice crystal icing needs a mixture of ice and water on a surface that is warmer than freezing at first.',
    q: { q: 'What lets crystals stick inside the engine?', a: ['A film of melted water on a warm surface', 'The very cold fan blades', 'Engine oil on the vanes', 'Static electricity only'], c: 0, why: 'The wet surface catches the crystals and is cooled to 0 °C.' } },
  { t: 'The way through the engine', s: 'Fan, booster, compressor', labels: ['Fan', 'Booster', 'HP compressor', 'Combustor'],
    set: { mode: 'engine', view: 'engine', pwr: 'cruise', t: 5, kind: 'none' },
    b: `<p>The white dots are crystals. They bounce off the spinner and the fan. Some leave through the <b>bypass</b>, the rest enters the <b>core</b>.</p>
<p>The air gets warmer as it is compressed. White dots turn <b>blue</b> where they melt, and orange where the water is vapour.</p>
<ul><li>Air at the inlet: about −13 °C. In the combustor: far above 1,000 °C.</li></ul>`,
    acts: [['view:engine', 'Whole engine'], ['view:core', 'Core'], ['view:vane', 'One vane'], ['lev:thin', 'Thin cirrus'], ['lev:high', 'Near the towers']],
    x: 'The inlet, spinner and fan stay clean. The ice builds up in the core, behind the fan.',
    q: { q: 'Where does ice crystal icing build up?', a: ['In the compression system behind the fan', 'On the spinner and the inlet lip', 'In the turbine', 'On the outside of the nacelle'], c: 0, why: 'Only there the air is warm enough to melt a part of the crystals.' } },
  { t: 'The dangerous zone moves', s: 'Cruise power and idle', labels: ['First melting', 'Water only', 'Booster', 'HP compressor'],
    set: { mode: 'engine', view: 'core', pwr: 'cruise', t: 6.5, pause: true },
    b: `<p>The two rings mark the zone where crystals melt <b>partly</b>. At the blue ring melting starts, at the orange ring everything is water.</p>
<p>At <b>cruise power</b> the air heats up quickly: the zone is short and lies at the front of the booster. At <b>idle</b> there is less compression, so the zone moves <b>back</b> and becomes longer.</p>`,
    acts: [['pwr:cruise', 'Cruise power'], ['pwr:idle', 'Flight idle'], ['view:engine', 'Whole engine']],
    x: 'Lower power means cooler air in the compressor. Ice can then form further back, near the HP compressor.',
    q: { q: 'What happens to the melting zone when you reduce to idle?', a: ['It moves back towards the HP compressor', 'It moves forward to the spinner', 'It moves into the turbine', 'It disappears'], c: 0, why: 'With less compression the air reaches the same temperature later.' } },
  { t: 'Why the descent is critical', s: 'Little fuel, little margin', labels: ['Ice', 'HP compressor', 'Combustor'],
    set: { mode: 'engine', view: 'core', pwr: 'idle', t: 4, kind: 'none' },
    b: `<p>At idle the airflow is small, the flame is small, and the compressor works with <b>less margin</b>. The same piece of ice does much more harm than at cruise power.</p>
<p>A little more thrust at the start of the descent can help, <b>if your manufacturer's procedure</b> says so.</p>
<ul><li>Here you leave the cloud early. The ice melts and nothing happens.</li></ul>`,
    acts: [['kind:none', 'Leave in time'], ['kind:surge', 'Stay in the cloud'], ['pwr:cruise', 'Cruise power'], ['pwr:idle', 'Flight idle']],
    x: 'Engines tolerate ice least at idle. Follow the type procedure for engine anti-ice and minimum thrust.',
    q: { q: 'Why are engines most sensitive at idle?', a: ['Small airflow and flame leave little margin', 'The fan stops at idle', 'The igniters are locked at idle', 'The crystals are larger in the descent'], c: 0, why: 'Shed ice then has a much greater effect.' } },
  { t: 'Surge and stall', s: 'The ice breaks loose', labels: ['Ice', 'HP compressor', 'Combustor'],
    set: { mode: 'engine', view: 'engine', pwr: 'idle', kind: 'surge', t: 7.2 },
    b: `<p>At minute 8 the ice breaks off and passes the compressor. The airflow breaks down: the engine <b>surges</b>, then it can stay <b>stalled</b>.</p>
<p>Look at the traces: <b>N1 falls and EGT rises</b>. The engine does not follow the thrust lever.</p>
<ul><li>Thrust lever to idle. Some types also ask for a restart with the fuel switch.</li></ul>`,
    acts: [['min:7.8', 'Before the ice breaks off'], ['min:8.05', 'Surge'], ['min:9', 'Stalled'], ['min:11.6', 'Recovered']],
    x: 'Stall: thrust lost, N1 low, EGT high. High EGT is the difference from a flameout.',
    q: { q: 'Thrust is lost and the EGT rises. What is it?', a: ['Surge with a stall', 'Flameout', 'Normal idle', 'A failed EGT sensor in every case'], c: 0, why: 'The fuel still burns, but the airflow is too small.' } },
  { t: 'Flameout', s: 'The fire goes out', labels: ['Combustor', 'Ice', 'HP compressor'],
    set: { mode: 'engine', view: 'engine', pwr: 'idle', kind: 'flame', t: 7.2 },
    b: `<p>This time the ice and water reach the <b>combustor</b> and put out the flame. N1, N2 and <b>EGT all fall</b>.</p>
<p>The engine control sees it and switches on the <b>igniters</b>. The engine relights within a short time here.</p>
<ul><li>Several engines can be affected at the same time, because all fly through the same cloud.</li></ul>`,
    acts: [['min:7.8', 'Before'], ['min:8.4', 'Flame out'], ['min:8.9', 'Relight'], ['min:11.6', 'Normal']],
    x: 'Flameout: N1, N2 and EGT fall. In the large-transport events studied by Boeing all engines that stalled or flamed out were restarted.',
    q: { q: 'Which readings show a flameout?', a: ['N1, N2 and EGT all fall', 'N1 falls and EGT rises', 'N1 rises and EGT falls', 'Only the vibration rises'], c: 0, why: 'Without a flame there is no heat and no power.' } },
  { t: 'Rollback and damage', s: 'Two quieter problems', labels: ['Ice', 'Booster', 'HP compressor'],
    set: { mode: 'engine', view: 'core', pwr: 'cruise', kind: 'roll', t: 4 },
    b: `<p><b>Rollback:</b> ice blocks part of the airflow. The speed falls <b>slowly</b>, the EGT creeps up, and the thrust lever has no effect.</p>
<p><b>Damage:</b> a piece of ice bends compressor blades. The engine runs on, but the <b>vibration</b> stays high. Sometimes this is found only after landing.</p>
<ul><li>Report the flight: the engine needs an inspection.</li></ul>`,
    acts: [['kind:roll', 'Rollback'], ['min:8', 'Lowest speed'], ['kind:damage', 'Blade damage'], ['kind:surge', 'Compare: surge']],
    x: 'Rollback is gradual. Surge and flameout are sudden.',
    q: { q: 'N1 falls slowly, EGT rises slowly and the lever has no effect. What is it?', a: ['Rollback', 'Flameout', 'Bird strike', 'Fuel jettison'], c: 0, why: 'The slow change is the typical sign.' } },
  { t: 'Engine anti-ice', s: 'Helpful, but not everywhere', labels: ['Inlet lip', 'Fan', 'Booster'],
    set: { mode: 'engine', view: 'engine', pwr: 'idle', kind: 'none', t: 3 },
    b: `<p>Engine anti-ice heats the <b>inlet lip</b>. It does <b>not</b> heat the core. Still, many types want it on, because it can also select ignition, a higher idle or other bleed settings.</p>
<p>The usual rule: on in <b>visible moisture</b> when the <b>TAT is 10 °C or less</b>. Many types make an exception below −40 °C SAT in climb and cruise.</p>
<ul><li>Switch it on <b>before</b> you reduce thrust for the descent.</li></ul>`,
    acts: [['view:engine', 'Whole engine'], ['view:core', 'The core is not heated'], ['kind:none', 'Leave the cloud']],
    x: 'Visible moisture includes ice crystal clouds. For the descent do not rely on the −40 °C exception. Check your manual.',
    q: { q: 'What does engine anti-ice heat?', a: ['The inlet lip', 'The booster vanes', 'The combustor', 'The whole nacelle'], c: 0, why: 'The rest of the engine benefits only indirectly.' } },
  { g: 'Signs in the cockpit' },
  { t: 'TAT stuck at zero', s: 'A classic warning', labels: ['Air inlet', 'Sensor', 'Heater', 'Ice and water'],
    set: { mode: 'signs', view: 'tat', t: 1 },
    b: `<p>This is a <b>total air temperature</b> probe, cut open. Air turns down to the sensor. Crystals collect in the heated housing and melt.</p>
<p>A mix of ice and water has exactly <b>0 °C</b>. The sensor now measures the mix and not the air. The real TAT here is −13 °C.</p>
<ul><li>A wrong TAT also gives wrong SAT, TAS and thrust limits.</li></ul>`,
    acts: [['min:1', 'Before the cloud'], ['min:5', 'In the ice'], ['min:10.5', 'Afterwards'], ['view:nose', 'Where it sits']],
    x: 'TAT at or near 0 °C when it should be well below: suspect ice crystals. It is a sign, but not always present.',
    q: { q: 'Why does the TAT show 0 °C in ice crystals?', a: ['Ice and water in the probe are at 0 °C', 'The outside air has warmed to 0 °C', 'The probe heater has failed', 'The display shows zero for no data'], c: 0, why: 'Melting ice keeps this temperature until all the ice is gone.' } },
  { t: 'Rain at −41 °C?', s: 'What you see and hear', labels: [],
    set: { mode: 'signs', view: 'pilot', t: 1.2 },
    b: `<p>Water runs over the <b>heated windshield</b> and it sounds like rain. But at −41 °C there is no rain. It is <b>melted ice</b>.</p>
<ul><li>"Rain" at a temperature far below freezing</li><li>TAT near 0 °C on the lower screen</li><li>Little or no radar return at your level</li><li>Light to moderate turbulence</li><li>No ice on the airframe, the ice detector stays silent</li></ul>`,
    acts: [['min:0.6', 'Before the cloud'], ['min:5', 'In the ice'], ['view:nose', 'From outside'], ['view:tat', 'In the probe']],
    x: 'Rain on the windshield at very low temperatures is a sign of ice crystals.',
    q: { q: 'At FL 350 and −41 °C you hear and see rain on the windshield. What is it?', a: ['Ice crystals that melt on the heated glass', 'Supercooled rain from below', 'Fuel from another aircraft', 'Condensation inside the cockpit'], c: 0, why: 'At this temperature practically everything is frozen.' } },
  { t: 'At night: St Elmo’s fire', s: 'Light on the windshield', labels: [],
    set: { mode: 'signs', view: 'pilot', t: 5, night: true },
    b: `<p>The crystals charge the aircraft with <b>static electricity</b>. At night you can see thin violet discharges on the windshield. This is <b>St Elmo's fire</b>.</p>
<p>It does no harm by itself. It tells you that you fly through many ice particles.</p>
<ul><li>You may also hear noise on the radio.</li></ul>`,
    acts: [['night:1', 'Night'], ['night:0', 'Day'], ['min:5', 'In the ice'], ['min:10.5', 'Afterwards']],
    x: 'St Elmo’s fire can also appear in volcanic ash. Smell, dust and temperature help to tell them apart.',
    q: { q: 'What does St Elmo’s fire tell you here?', a: ['The aircraft is charged by many particles', 'An engine is on fire', 'Lightning has hit the wing', 'The windshield heating is broken'], c: 0, why: 'Friction between crystals and skin builds up the charge.' } },
  { t: 'The probes together', s: 'Speed can fail too', labels: ['TAT probe', 'Pitot probe'],
    set: { mode: 'signs', view: 'nose', t: 4 },
    b: `<p>The nose carries several heated probes. Crystals can fill a <b>pitot tube</b> faster than the heater can melt them. Then the <b>speed indication</b> is wrong, often on several systems.</p>
<p>In 2016 an A320 near Japan lost both speeds at FL 370 and −44 °C. The crew saw only <b>green</b> returns and heard a sound like rain.</p>
<ul><li>Fly pitch and thrust. <a href="../unreliable-airspeed/">Unreliable Airspeed</a> shows how.</li></ul>`,
    acts: [['view:nose', 'The nose'], ['view:tat', 'TAT probe'], ['view:pilot', 'Pilot’s view'], ['min:5', 'In the ice']],
    x: 'Ice crystals can disturb TAT, airspeed and engines in the same cloud.',
    q: { q: 'Which indication can fail in the same cloud as the engines?', a: ['Airspeed, because pitot tubes fill with ice', 'The standby compass', 'The fuel quantity', 'The cabin altitude'], c: 0, why: 'The pitot heating can be too weak for very high ice content.' } },
  { g: 'Keep away' },
  { t: 'Tilt down, look below', s: 'Use the radar the right way', labels: ['Towers'],
    set: { mode: 'avoid', view: 'map', rt: 'direct', p: 24, pause: true },
    b: `<p>Your route leads through the system. At <b>0° tilt</b> the beam looks into dry ice, and the picture is weak.</p>
<p>Tilt the antenna <b>down</b>. The beam reaches the rain below the freezing level, and the red cores appear.</p>
<ul><li>Maximum <b>gain</b> also makes weak returns visible. Use it for a short look, then go back.</li><li>Automatic radars may hide returns far below you. Know your system.</li></ul>`,
    acts: [['tilt:0', 'Tilt 0°'], ['tilt:-4', 'Tilt −4°'], ['gain:1', 'Gain max'], ['gain:0', 'Gain calibrated']],
    x: 'Analyse the storm below the freezing level. Amber or red under your track at high level: avoid the area.',
    q: { q: 'How do you find the storm under the ice cloud?', a: ['Tilt the antenna down below the freezing level', 'Tilt the antenna up to the tops', 'Reduce the gain to minimum', 'Switch the radar to map mode'], c: 0, why: 'Rain reflects much better than dry ice.' } },
  { t: 'Straight on or over the top', s: 'Two bad ideas', labels: ['Towers', 'Anvil'],
    set: { mode: 'avoid', view: 'wide', rt: 'over', p: 18 },
    b: `<p><b>Straight on</b> leads through the densest ice. The radar at your level does not stop you, so the decision must come from the picture <b>below</b>.</p>
<p><b>Climbing</b> 4,000 ft does not help. The tops are 12,000 ft higher, and ice fills the whole upper cloud.</p>
<ul><li>Do not fly over the anvil or through its edge either.</li></ul>`,
    acts: [['rt:direct', 'Straight on'], ['rt:over', 'Climb'], ['view:chase', 'Behind the aircraft'], ['view:map', 'Map']],
    x: 'Do not fly over amber or red returns in cloud, even if your own level is black.',
    q: { q: 'Why does a climb to FL 390 not help here?', a: ['The ice cloud reaches far above FL 390', 'The radar does not work above FL 370', 'Crystals exist only above FL 390', 'The engines have less thrust in clear air'], c: 0, why: 'The tops here are at 51,000 ft.' } },
  { t: 'Upwind or downwind', s: 'Same distance, different air', labels: ['Towers'],
    set: { mode: 'avoid', view: 'map', rt: 'luv', p: 18 },
    b: `<p>Both routes keep about <b>20 NM</b> from the towers. <b>Upwind</b> you stay in clear air. <b>Downwind</b> the wind brings the ice to you, and you fly in it for several minutes.</p>
<p>So 20 NM is a minimum and <b>not a guarantee</b>. Far downwind, at 50 NM, the cloud is thin.</p>`,
    acts: [['rt:luv', '20 NM upwind'], ['rt:lee', '20 NM downwind'], ['rt:lee50', '50 NM downwind'], ['map:ice', 'Show the ice'], ['map:none', 'Clouds']],
    x: 'Pass storms on the upwind side, at least 20 NM away. For some engine types airworthiness directives demanded 50 NM.',
    q: { q: 'Which side do you choose?', a: ['Upwind', 'Downwind under the anvil', 'Directly over the top', 'It makes no difference'], c: 0, why: 'The wind carries ice, hail and turbulence downwind.' } },
  { t: 'You are already in it', s: 'Leave by the shortest way', labels: ['Towers', 'A321neo'],
    set: { mode: 'avoid', view: 'map', rt: 'turn', p: 40 },
    b: `<p>TAT jumps to 0 °C and "rain" hits the glass. Act now, before the engines do.</p>
<ul><li><b>Leave the cloud</b>: turn away from the red returns below, tell ATC.</li><li><b>Engine anti-ice</b> on, ignition as your manual says.</li><li><b>Watch</b> N1, EGT, vibration and airspeed.</li><li>If you lose thrust: checklist, and <b>restart</b> the engine. It normally works again in warmer or drier air.</li></ul>`,
    acts: [['rt:turn', 'Turn out'], ['view:chase', 'Behind the aircraft'], ['rt:direct', 'Compare: straight on'], ['map:ice', 'Show the ice']],
    x: 'Recognise, leave, protect, monitor. After landing write a report, so that the engines are inspected.',
    q: { q: 'You recognise ice crystals in cruise. What is the first aim?', a: ['Leave the area of ice crystals', 'Reduce to idle and descend through it', 'Switch off the engine anti-ice', 'Climb over the tops'], c: 0, why: 'The less time in the ice, the less can build up.' } },
  { t: 'Your decision', s: 'Compare all six ways', labels: ['Towers'],
    set: { mode: 'avoid', view: 'map', rt: 'lee', p: 14 },
    b: `<p>You know the cloud, the engine and the signs. Now try each route and read the result in the <b>Avoid</b> tab: distance, time in ice and detour.</p>
<ul><li><b>Where</b> is the red below the freezing level?</li><li>From where does the <b>wind</b> blow?</li><li>How early can you <b>turn</b>? A small turn at 100 NM costs almost nothing.</li></ul>`,
    acts: [['tab:avoid', 'All six routes'], ['tab:engine', 'Engine'], ['tab:signs', 'Signs'], ['tab:storm', 'Storm']],
    x: 'Plan early, look below, pass upwind, keep more than 20 NM.',
    q: { q: 'What is the best plan for a large tropical storm system ahead?', a: ['Early turn, pass upwind with more than 20 NM', 'Continue and wait for the first red return at your level', 'Pass downwind just outside the towers', 'Climb and pass over the highest top'], c: 0, why: 'This way you never enter the ice cloud.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'ice-crystals', open: openLesson, act, isActive }); }
const TAB = { storm: 'wide', engine: 'engine', signs: 'nose', avoid: 'map' };
function openLesson(k) { const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; if (s.x !== undefined) S.x = s.x; S.t = s.t || 0; S.p = s.p || 0; S.play = s.mode !== 'storm' && !s.pause; setMode(s.mode, s.view); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (!viewsOf().some(x => x[0] === v)) return; go(v); }
  else if (k === 'x') { S.x = +v; S.play = false; go(S.view); } else if (k === 'fl') { S.fl = +v; go(S.view); }
  else if (k === 'min') { S.t = +v; S.play = S.t < IC.END - 0.5; } else if (k === 'sec') { S.sec = +v; if (!isCut()) go('section'); }
  else if (k === 'map') { S.map = v === 'none' ? '' : v; const z = S.mode === 'avoid' ? 'map' : 'above'; if (S.view !== z) go(z); }
  else if (k === 'kind') { S.kind = v; S.t = v === 'none' ? 2.6 : v === 'roll' ? 4 : 7.4; S.play = true; } else if (k === 'wall') { S.wall = v; if (v === 'warm') { S.t = 2; S.play = true; } if (S.view !== 'vane') go('vane'); }
  else if (k === 'pwr' || k === 'lev') S[k] = v; else if (k === 'rt') { S.rt = v; S.p = v === 'turn' ? 40 : 18; S.play = true; if (S.mode !== 'avoid') setMode('avoid', 'map'); else go(S.view); }
  else if (k === 'tilt') S.tilt = +v; else if (k === 'gain' || k === 'night') { S[k] = v === '1'; if (k === 'night' && S.view !== 'pilot') go('pilot'); } syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'x') return Math.abs(S.x - v) < 2; if (k === 'min') return Math.abs(S.t - v) < 0.12; if (k === 'fl' || k === 'sec' || k === 'tilt') return S[k] === +v;
  if (k === 'map') return S.map === (v === 'none' ? '' : v); if (k === 'gain' || k === 'night') return S[k] === (v === '1'); return S[k] === v;
}
