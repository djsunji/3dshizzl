// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'The clock is running' },
  { t: 'What the fire service is for', s: 'Save lives, not aircraft', labels: ['Fire', 'First truck', 'Assembly point'],
    set: { mode: 'resp', st: 'mid', px: 0, from: 0, view: 'over', t: 0, play: true, fast: true },
    b: `<p>An A321neo has stopped on the runway with burning fuel under the left wing. Watch both sides: the crew evacuate on the right while the fire service drives out.</p>
<ul><li>The first aim of <b>rescue and fire fighting (RFF)</b> is to <b>save lives</b>. Saving the aircraft comes after that.</li><li>To do that the trucks must create a survivable way out: they push the fire back from the fuselage and the exits.</li><li>The cabin crew do <b>not wait</b> for them. The aluminium skin can melt through after about a minute in a fuel fire.</li></ul>`,
    acts: [['t:0', 'Initial call'], ['t:40', 'Evacuation'], ['t:first', 'First foam'], ['t:ctrl', 'Under control']],
    x: 'Principal objective of the RFF service: <b>to save lives</b> in an accident or incident at, or close to, the aerodrome.',
    q: { q: 'What is the principal objective of the rescue and fire fighting service at an aerodrome?', a: ['To save lives', 'To keep the runway open', 'To save the aircraft', 'To protect the terminal buildings'], c: 0, why: 'Everything else follows from it: response time, amount of water and position of the station are chosen so that people can get out alive.' } },
  { t: 'Response time', s: 'Three minutes at most, two as the aim', labels: ['First truck', 'Fire'],
    set: { mode: 'resp', st: 'mid', px: 0, from: 0, view: 'truck', t: 25, play: true, fast: true },
    b: `<p>Ride behind the first truck. The clock started with the <b>initial call</b> to the fire service. It stops when the first vehicle is in position and applies foam at <b>at least 50 %</b> of the required discharge rate.</p>
<ul><li>Not more than <b>three minutes</b> to any point of each operational runway.</li><li>The operational objective is <b>two minutes</b>.</li><li>Both apply in <b>optimum visibility and surface conditions</b>.</li></ul>`,
    acts: [['t:0', 'Initial call'], ['t:turn', 'Truck rolls'], ['t:first', 'First foam'], ['view:high', 'From above']],
    x: 'Response time: from the <b>initial call</b> until the first responding vehicle(s) apply foam at <b>≥ 50 %</b> of the discharge rate. Maximum 3 min, objective 2 min.',
    q: { q: 'When does the response time end?', a: ['When the first vehicle(s) can apply foam at 50 % or more of the required discharge rate', 'When the first vehicle leaves the fire station', 'When all vehicles have arrived', 'When the fire is out'], c: 0, why: 'A truck that has only arrived does not help yet. The time counts until useful foam reaches the fire.' } },
  { t: 'Where the station stands', s: 'Midfield or at one end', labels: ['Fire station', 'Aircraft'],
    set: { mode: 'resp', st: 'end', px: -1350, from: 180, view: 'high', t: 0, play: true, fast: true },
    b: `<p>The accident is at the west end, the station near the east end. The magenta line is the way of the trucks: along the taxiway, then onto the runway. Follow the clock.</p>
<ul><li>From midfield both runway ends are reached in time.</li><li>From one end the far end takes too long, even on a dry, clear day.</li><li>Large airports therefore build a <b>second station</b> (satellite station).</li></ul>`,
    acts: [['st:end', 'Station at the east end'], ['st:mid', 'Station at midfield'], ['px:-1350', 'Accident at the west end'], ['px:1350', 'Accident at the east end']],
    x: 'The fire station is placed for direct, clear access to the runway with the fewest turns. If one station cannot meet the response time, satellite stations are added.',
    q: { q: 'The required response time cannot be met from the existing fire station. What is the usual solution?', a: ['An additional satellite fire station', 'A higher tower', 'More water in each vehicle', 'A lower aerodrome category'], c: 0, why: 'More water does not make the way shorter. A second station closer to the far part of the runway does.' } },
  { t: 'Fog and snow', s: 'When three minutes are not possible', labels: ['First truck'],
    set: { mode: 'resp', st: 'mid', px: 0, from: 0, vis: 'low', view: 'truck', t: 30, play: true, fast: true },
    b: `<p>Fog. The driver sees only the next few taxiway lights and drives slowly. The same way that took two minutes now takes much longer.</p>
<ul><li>The two and three minutes are defined for daylight, good visibility, no precipitation and a surface free of water, ice and snow.</li><li>For low visibility, vehicles need <b>guidance</b>: moving map, night vision, help from ground control.</li><li>Fewer runway crossings and known positions of all traffic help too.</li></ul>`,
    acts: [['vis:good', 'Clear day'], ['vis:low', 'Fog'], ['surf:dry', 'Dry'], ['surf:snow', 'Snow']],
    x: 'The response time is demonstrated in <b>optimum conditions</b>. In low visibility expect help later, so the crew must rely on themselves for longer.',
    q: { q: 'For which conditions are the two and three minute response times defined?', a: ['Optimum visibility and surface conditions', 'All weather conditions', 'Night and rain', 'Only when low visibility procedures are in force'], c: 0, why: 'Optimum means daytime, good visibility, no precipitation and a normal route free of surface contamination.' } },
  { t: 'Local standby and full emergency', s: 'What the tower announces', labels: ['Fire station', 'First truck'],
    set: { mode: 'resp', st: 'mid', px: 0, from: 0, view: 'station', t: 0, play: true, fast: false },
    b: `<p>The alarm rings and the crew run to the trucks. How many people move depends on the word the tower uses:</p>
<ul><li><b>Local standby</b>: an approaching aircraft has, or is thought to have, a defect, but it should land safely.</li><li><b>Full emergency</b>: an approaching aircraft is in such trouble that there is danger of an accident. The trucks wait at positions along the runway.</li><li><b>Aircraft accident</b>: it has happened on or near the aerodrome.</li></ul>
<ul><li>Tell ATC early: persons on board, fuel on board, dangerous goods, the problem and what you intend to do.</li><li>With a full emergency the trucks already stand next to the runway and the way is only a few hundred metres.</li></ul>`,
    acts: [['turn:55', 'Station asleep: 55 s'], ['turn:35', 'Ready: 35 s'], ['turn:15', 'In the trucks: 15 s'], ['t:0', 'Alarm again']],
    x: 'Local standby = known or suspected defect. Full emergency = danger of an accident. ATC wants <b>persons on board, fuel and dangerous goods</b> for the fire service.',
    q: { q: 'An aircraft approaches with a fault that may cause an accident on landing. Which alert is given?', a: ['Full emergency', 'Local standby', 'Aircraft accident', 'Uncertainty phase'], c: 0, why: 'Local standby is used if a safe landing is still expected. INCERFA, ALERFA and DETRESFA belong to the alerting service for search and rescue.' } },
  { g: 'The aerodrome category' },
  { t: 'From length to category', s: 'Ten categories', labels: ['Overall length', 'Fuselage width'],
    set: { mode: 'cat', ac: 'a321', lv: 'B', view: 'all' },
    b: `<p>The blue bar shows the <b>overall length</b> of the aeroplane, the magenta bar the <b>width of the fuselage</b>. These two numbers give the category for rescue and fire fighting, from 1 to 10.</p>
<ul><li>Start with the length: the A321neo with 44.5 m lies between 39 and 49 m, so category 7.</li><li>Then check the width: 3.95 m is below the 5 m allowed for category 7.</li><li>Wing span, mass and number of seats play no part.</li></ul>`,
    acts: [['ac:c172', 'Cessna 172'], ['ac:dh8d', 'Dash 8-400'], ['ac:a321', 'A321neo'], ['ac:b789', '787-9']],
    x: 'RFF category = <b>overall length first, then maximum fuselage width</b>. Do not mix it up with the reference code letter, which uses the wing span.',
    q: { q: 'Which dimensions decide the aerodrome category for rescue and fire fighting?', a: ['Overall length and maximum fuselage width', 'Wing span and wheel span', 'Maximum take-off mass and number of passengers', 'Overall length and wing span'], c: 0, why: 'The fire service protects the fuselage with the people inside. Its length and width give the size of the area to protect.' } },
  { t: 'One higher because of the width', s: 'The A380', labels: ['Overall length', 'Fuselage width'],
    set: { mode: 'cat', ac: 'a388', lv: 'B', view: 'nose' },
    b: `<p>The A380 is 72.7 m long. By length alone that is category 9, the same as a Boeing 787-9.</p>
<ul><li>But its fuselage is 7.14 m wide and category 9 allows only 7 m.</li><li>If the width is greater than the limit for that length, the category is <b>one higher</b>: 10.</li><li>The Boeing 747-8 reaches category 10 through its length of 76.3 m.</li></ul>`,
    acts: [['ac:b789', '787-9: 9'], ['ac:a388', 'A380: 9 + 1'], ['ac:b748', '747-8: 10'], ['view:nose', 'At the nose']],
    x: 'Fuselage wider than the maximum for its length category → <b>one category higher</b>. Never two.',
    q: { q: 'An aeroplane falls into category 7 by its length, but its fuselage is wider than the category 7 limit. Which category applies?', a: ['8', '7', '9', '6'], c: 0, why: 'The category for that aeroplane is one higher than the length would give.' } },
  { t: 'Fewer than 700 movements', s: 'One category lower is allowed', labels: ['Trucks'],
    set: { mode: 'cat', ac: 'b789', lv: 'B', mov: 500, view: 'tank' },
    b: `<p>This aerodrome sees a Boeing 787-9 only now and then. Count the movements of the highest category aeroplanes in the <b>busiest three consecutive months</b>. One landing or one take-off is one movement.</p>
<ul><li><b>700 or more</b>: the full category must be provided.</li><li><b>Fewer than 700</b>: the level may be one category lower, but not more than one.</li><li>Watch the water cubes when you change the number.</li></ul>`,
    acts: [['mov:2400', '2,400 movements'], ['mov:500', '500 movements'], ['view:tank', 'Trucks and water'], ['view:all', 'Whole aircraft']],
    x: '<b>Less than 700 movements</b> of the highest category in the busiest consecutive <b>three months</b> → level of protection may be <b>one</b> category below.',
    q: { q: 'The largest aeroplanes at an aerodrome are category 9, with 420 movements in the busiest consecutive three months. What is the lowest level of protection allowed for passenger flights?', a: ['Category 8', 'Category 9', 'Category 7', 'Category 6'], c: 0, why: '420 is below 700, so a reduction by one category is allowed: 9 − 1 = 8.' } },
  { t: 'All-cargo aeroplanes', s: 'Fewer people, smaller area', labels: ['Trucks'],
    set: { mode: 'cat', ac: 'b748', lv: 'B', cargo: true, view: 'all' },
    b: `<p>A Boeing 747-8 as a freighter carries only a few people, all of them near the flight deck. The fire service must protect only this area.</p>
<ul><li>Under the EASA rules the category may be reduced for all-cargo operations: <b>10 → 7, 9 → 7, 8 → 6, 7 → 6, 6 → 5</b>.</li><li>Categories 1 to 5 stay as they are.</li><li>Compare the trucks and the water with the passenger version.</li></ul>`,
    acts: [['cargo:0', 'Passengers'], ['cargo:1', 'All-cargo'], ['ac:b748', '747-8'], ['ac:a321', 'A321neo']],
    x: 'All-cargo: the critical area is only around the <b>flight deck</b>, so a lower level of protection can be accepted.',
    q: { q: 'Why may the level of protection be lower for an all-cargo aeroplane of the same size?', a: ['Only the area around the flight deck with its few occupants has to be protected', 'Cargo does not burn', 'Freighters carry less fuel', 'Freighters only fly at night'], c: 0, why: 'The aim is to save lives. In a freighter the people are in one small area.' } },
  { t: 'The critical area', s: 'Where the water figure comes from', labels: ['Critical area', 'Practical area'],
    set: { mode: 'cat', ac: 'a321', lv: 'B', view: 'top' },
    b: `<p>Look from above. The fire service does not have to put out every flame. It must hold back the fire in the <b>critical area</b> around the fuselage.</p>
<ul><li>Yellow, <b>theoretical</b> area: length × (fuselage width + 30 m) for aeroplanes of 24 m or longer.</li><li>Red, <b>practical</b> area: two thirds of it. Real fires cover less.</li><li><b>Q1</b> is the water to control the fire in this area within <b>one minute</b>.</li><li><b>Q2</b> is the water to keep control afterwards and to put out what is left. For category 7 it is 129 % of Q1.</li></ul>`,
    acts: [['ac:dh8d', 'Dash 8-400'], ['ac:a321', 'A321neo'], ['ac:a388', 'A380'], ['view:tank', 'The water for it']],
    x: 'Practical critical area = <b>2/3</b> of the theoretical one. Q = Q1 + Q2: control in <b>one minute</b>, then maintain control.',
    q: { q: 'What is the purpose of the practical critical area?', a: ['It gives the area in which the fire must be controlled so that the occupants can get out', 'It is the area where vehicles may park', 'It is the area that will be closed after an accident', 'It is the largest fire that a vehicle can put out'], c: 0, why: 'The amount of water, the discharge rate and the number of vehicles are all calculated from this area.' } },
  { t: 'Water, powder and vehicles', s: 'What each category needs', labels: ['Trucks', 'Water', 'Powder'],
    set: { mode: 'cat', ac: 'b789', lv: 'B', view: 'tank' },
    b: `<p>Next to the trucks stand cubes with the minimum amount of <b>water for foam production</b>, in true size. The people beside them give the scale. The better the foam, the less water is needed.</p>
<ul><li>Category 9 with foam of performance level B: 24,300 l of water, 9,000 l per minute and 450 kg of dry powder.</li><li>With level A foam 36,400 l, with level C only 17,100 l.</li><li>Vehicles: <b>1</b> for categories 1 to 5, <b>2</b> for 6 and 7, <b>3</b> for 8 to 10.</li></ul>`,
    acts: [['lv:A', 'Foam level A'], ['lv:B', 'Foam level B'], ['lv:C', 'Foam level C'], ['ac:c172', 'Cessna 172']],
    x: 'Minimum number of vehicles: cat 1–5 → <b>1</b>, cat 6–7 → <b>2</b>, cat 8–10 → <b>3</b>.',
    q: { q: 'How many rescue and fire fighting vehicles are the minimum at a category 7 aerodrome?', a: ['2', '1', '3', '4'], c: 0, why: 'One vehicle up to category 5, two for 6 and 7, three from category 8.' } },
  { g: 'Extinguishing agents' },
  { t: 'Foam: the principal agent', s: 'A blanket over the fuel', labels: ['Foam', 'Kerosene', 'Water'],
    set: { mode: 'pit', agent: 'foam', lv: 'B', view: 'pit', t: 4, play: true },
    b: `<p>A tray with kerosene on water, open at the front. The foam flows over the burning fuel from the right. Look at the layers: water below, kerosene above it, foam on top.</p>
<ul><li>Foam floats on fuel. It <b>shuts in the vapour</b>, keeps the air away and cools with its water.</li><li>The blanket stays closed. That gives <b>lasting control</b> and prevents re-ignition.</li><li>That is why foam is the <b>principal agent</b> for fuel fires.</li></ul>`,
    acts: [['t:4', 'Fuel burns'], ['t:30', 'Blanket grows'], ['t:80', 'Fire out'], ['view:cut', 'Look at the layers']],
    x: 'Principal agents give <b>permanent</b> control for several minutes or longer: foam. Complementary agents act fast but only <b>for the moment</b>: dry powder, CO₂.',
    q: { q: 'Why is foam the principal extinguishing agent for fuel fires?', a: ['It covers the fuel, shuts in the vapour and prevents re-ignition', 'It is the fastest way to knock down flames', 'It leaves no residue', 'It does not contain water'], c: 0, why: 'Powder is faster, but it leaves the fuel open. Only the foam blanket holds.' } },
  { t: 'Performance levels A, B and C', s: 'Better foam, less water', labels: ['Foam'],
    set: { mode: 'pit', agent: 'foam', lv: 'A', view: 'pit', t: 6, play: true },
    b: `<p>The same tray and the same flow of foam, but three qualities. Level A needs the longest time to cover the fuel, level C the shortest.</p>
<ul><li>Application rate for control within one minute: <b>A 8.2, B 5.5, C 3.75 l/min per m²</b>.</li><li>The level comes from a standard fire test, not from the manufacturer's advertising.</li><li>Many airports change to <b>fluorine-free foam (F3)</b>, because the fluorine chemicals in older foams stay in soil and water. If it passes the test at the same level, the amounts do not change.</li></ul>`,
    acts: [['lv:A', 'Level A'], ['lv:B', 'Level B'], ['lv:C', 'Level C'], ['t:8', 'Foam on']],
    x: 'Higher performance level (A → C) = <b>less water</b> for the same category.',
    q: { q: 'An aerodrome changes from foam of performance level A to level C. What happens to the minimum amount of water?', a: ['It becomes smaller', 'It stays the same', 'It becomes larger', 'Foam no longer needs water'], c: 0, why: 'Level C foam controls the same fire with a lower application rate, so less water is needed.' } },
  { t: 'Powder: fast, but the fire returns', s: 'Complementary agent', labels: ['Dry powder'],
    set: { mode: 'pit', agent: 'powder', view: 'pit', t: 5, play: true },
    b: `<p>Dry powder knocks the flames down in seconds. Wait a little longer and watch what happens then.</p>
<ul><li>Powder stops the chain reaction in the flame. It hardly cools and does not cover the fuel.</li><li>Hot metal lights the vapour again: <b>re-ignition</b>.</li><li>In practice both are used: powder for the quick knock-down and for burning fuel that flows, foam to secure the result.</li></ul>`,
    acts: [['agent:powder', 'Powder only'], ['agent:both', 'Powder, then foam'], ['agent:co2', 'CO₂'], ['t:28', 'Re-ignition']],
    x: 'Dry powder and CO₂ are <b>complementary</b> agents: quick, but no protection against re-ignition. Outdoors the wind blows CO₂ away.',
    q: { q: 'What is the main disadvantage of dry powder on a fuel fire?', a: ['It gives no lasting protection against re-ignition', 'It works too slowly', 'It conducts electricity', 'It makes the fuel spread'], c: 0, why: 'The fuel stays open and hot. As soon as the powder has settled it can burn again.' } },
  { t: 'Never a water jet on burning fuel', s: 'The fuel floats up', labels: ['Kerosene', 'Water'],
    set: { mode: 'pit', agent: 'water', view: 'cut', t: 6, play: true },
    b: `<p>Water without foam. It is heavier than kerosene, so it sinks and <b>lifts the burning fuel</b>. The tray runs over and the fire grows.</p>
<ul><li>A full jet also throws burning fuel around.</li><li>Fine water <b>spray</b> can cool a fuselage and protect people from the heat.</li><li>For class A fires such as seats or tyres that burn alone, water is a good agent.</li></ul>`,
    acts: [['agent:water', 'Water jet'], ['agent:foam', 'Foam'], ['t:10', 'Water on'], ['t:44', 'Result']],
    x: 'Water jet: <b>only class A</b>. On burning liquids (class B) use foam or powder.',
    q: { q: 'What happens when a water jet is aimed at a pool of burning kerosene?', a: ['The water sinks, the fuel floats up and the fire spreads', 'The fire goes out at once', 'The water mixes with the kerosene and it stops burning', 'Nothing, the water evaporates before it arrives'], c: 0, why: 'Kerosene is lighter than water and does not mix with it.' } },
  { g: 'Hot brakes' },
  { t: 'Brake temperature still rises', s: 'Heat after a hard stop', labels: ['Hot brake', 'Danger sector'],
    set: { mode: 'brake', bk: 'hot', view: 'gear', t: 0, play: true },
    b: `<p>A rejected take-off with heavy braking. The aircraft stands still, but the brakes glow and the wheel gets <b>hotter</b>. One second here is half a minute.</p>
<ul><li>The heat needs time to move from the brake discs into wheel and tyre. The highest temperature comes <b>several minutes after</b> the stop.</li><li><b>Fusible plugs</b> in the wheel melt and let the tyre go flat before it can burst.</li><li>Put chocks in, then release the parking brake, so that air reaches the discs.</li><li>No sudden cooling with a water jet or CO₂: the hot wheel can crack.</li></ul>`,
    acts: [['t:0', 'Stopped'], ['t:15', 'Hottest point'], ['t:50', '25 minutes'], ['view:zones', 'Danger sectors']],
    x: 'Peak temperature is reached <b>minutes after</b> the stop. Tell the fire service about hot brakes and ask people to stay clear.',
    q: { q: 'What do fusible plugs in the wheels do?', a: ['They release the tyre pressure when the wheel gets too hot', 'They cut off the hydraulic pressure to the brakes', 'They switch on the brake fans', 'They discharge the fire extinguisher'], c: 0, why: 'A controlled flat tyre is much less dangerous than a wheel that bursts.' } },
  { t: 'Approach from front or rear', s: 'Never along the axle', labels: ['Danger sector', 'Safe approach', 'Fire'],
    set: { mode: 'brake', bk: 'fire', way: 'front', view: 'zones', t: 2, play: true },
    b: `<p>The brake burns. Two firefighters walk up with dry powder along the green sector. If the wheel bursts, the fragments fly <b>along the axle</b> into the red sectors.</p>
<ul><li>Approach in line with the <b>tread</b>: from the front or the rear.</li><li>Never from the side.</li><li><b>Dry powder</b> puts the fire out without a sudden shock of cold. If the fire cannot be stopped that way, foam or water is used in spite of the risk.</li><li>Pilots: do not taxi away, keep passengers and ground crew out of the red sectors.</li></ul>`,
    acts: [['way:front', 'From the front'], ['way:rear', 'From the rear'], ['way:side', 'From the side'], ['view:gear', 'At the wheel']],
    x: 'Hot or burning wheel: approach from the <b>front or the rear</b>, never in line with the axle. Preferred agent in the exam: <b>dry powder</b>.',
    q: { q: 'From which direction should a wheel with an overheated brake be approached?', a: ['From the front or the rear', 'From the side, in line with the axle', 'From the outside of the wing', 'From any direction if a helmet is worn'], c: 0, why: 'Rim and tyre parts fly out sideways along the axle.' } },
  { g: 'For the crew' },
  { t: 'Hand signals of the fire service', s: 'If the radio does not work', labels: [],
    set: { mode: 'sig', sig: 'evac', view: 'pilot', t: 0, play: true },
    b: `<p>This is the view from the flight deck. The firefighter stands ahead on the left side and gives a signal. Which one is it?</p>
<ul><li><b>Evacuation recommended</b>: one arm level, hand at eye level, beckoning backwards. Other arm at the body.</li><li><b>Recommended stop</b>: arms in front of the head, crossed at the wrists.</li><li><b>Emergency contained</b>: arms out and down, moved in below the waist until the wrists cross.</li><li><b>Fire</b>: right hand fans from shoulder to knee, left hand points to the fire.</li></ul>`,
    acts: [['sig:evac', 'Evacuation'], ['sig:stop', 'Stop'], ['sig:cont', 'Contained'], ['sig:fire', 'Fire']],
    x: 'Arms crossed <b>in front of the head</b> = stop. Arms crossing <b>below the waist</b> = emergency contained. Beckoning with one hand at eye level = evacuate.',
    q: { q: 'A firefighter holds the arms in front of the head, crossed at the wrists. What does it mean?', a: ['Recommended stop', 'Emergency contained', 'Evacuation recommended', 'Fire in the engine'], c: 0, why: 'For “emergency contained” the arms also cross, but below the waist and moving.' } },
  { t: 'Talking to the fire service', s: 'What they see, you cannot', labels: ['Fire', 'First truck'],
    set: { mode: 'resp', st: 'mid', px: 0, from: 0, view: 'fire', t: 128, play: true, fast: true },
    b: `<p>From the flight deck you cannot see fire under the wing. The officer in front of it can. At many aerodromes the crew talk directly to the fire service on a <b>discrete frequency</b>, given by ATC or in the AIP.</p>
<ul><li>Tell them: persons on board, fuel, dangerous goods and whether you will evacuate.</li><li>Ask them: where is the fire, which side is clear?</li><li>The <b>decision to evacuate</b> stays with the commander. The fire service recommends.</li><li>Shut down the engines before anybody comes close.</li></ul>`,
    acts: [['view:fire', 'At the fire'], ['view:over', 'Overview'], ['t:first', 'First foam'], ['t:ctrl', 'Under control']],
    x: 'The fire service gives a <b>recommendation</b>. The commander, or the crew if the commander cannot act, decides on the evacuation.',
    q: { q: 'Who decides whether the passengers are evacuated after a landing with a brake fire?', a: ['The commander, using the information from the fire service', 'The tower controller', 'The chief fire officer alone', 'The operations centre of the airline'], c: 0, why: 'If the commander is incapacitated or the danger is obvious, other crew members start the evacuation.' } },
  { t: 'Upwind and out of the way', s: 'People, foam and trucks', labels: ['Assembly point', 'Fire', 'Wind'],
    set: { mode: 'resp', st: 'mid', px: 0, from: 180, view: 'over', t: 50, play: true, fast: true },
    b: `<p>The wind now comes from behind. The trucks attack from the upwind side and the passengers gather upwind as well, on the other side of the aircraft.</p>
<ul><li>Upwind there is no smoke, and foam reaches further.</li><li>Lead the passengers <b>away from the trucks</b>. The drivers see little through smoke and foam.</li><li>A person lying in foam is invisible. In 2013 at San Francisco a passenger covered with foam was run over by a fire truck.</li><li>Do not walk through foam or fuel.</li></ul>`,
    acts: [['from:0', 'Wind from ahead'], ['from:180', 'Wind from behind'], ['t:70', 'Passengers walk'], ['view:over', 'Overview']],
    x: 'Assembly: <b>upwind</b>, at a safe distance, clear of the vehicles. Keep the group together and count.',
    q: { q: 'Where should passengers be assembled after an evacuation with fire?', a: ['Upwind, away from the aircraft and from the fire vehicles', 'Downwind, so that the vehicles have space', 'Under the wing on the side without fire', 'Next to the fire vehicles'], c: 0, why: 'Upwind there is no smoke and no heat, and the fire vehicles can move without endangering anybody.' } },
  { g: 'Planning a flight' },
  { t: 'Which category do I need?', s: 'Destination, alternate and en-route', labels: ['Trucks'],
    set: { mode: 'cat', ac: 'b789', lv: 'B', role: 'dest', temp: false, ra: false, notice: true, ad: 7, view: 'all' },
    b: `<p>The operator decides in the operations manual which level of rescue and fire fighting is acceptable. EASA points to the guidance in <b>ICAO Annex 6</b>. The aeroplane category here comes from the 787-9: 9.</p>
<ul><li><b>Departure and destination</b>: equal to the aeroplane category. One lower with a risk assessment.</li><li><b>Take-off and destination alternate</b>: two lower.</li><li><b>En-route alternate</b>: category 4 is enough if the aerodrome gets at least 30 minutes' notice.</li><li>Never below category <b>4</b> for aeroplanes above 27,000 kg, or category 1 for smaller ones.</li></ul>`,
    acts: [['role:dest', 'Destination'], ['role:alt', 'Alternate'], ['role:era', 'En-route alternate'], ['tab:cat', 'Try your own case']],
    x: 'Alternate: normally <b>two categories below</b> the aeroplane is acceptable. En-route alternate with 30 min notice: at least <b>category 4</b> (above 27 t).',
    q: { q: 'Your aeroplane is category 9. Following the ICAO guidance, which is the lowest normal category for a destination alternate?', a: ['7', '9', '8', '4'], c: 0, why: 'For take-off and destination alternates two categories below the aeroplane category are accepted.' } },
  { t: 'Downgraded by NOTAM', s: 'One truck is missing', labels: ['Trucks'],
    set: { mode: 'cat', ac: 'a321', lv: 'B', role: 'dest', temp: true, ad: 5, view: 'tank' },
    b: `<p>One truck is in the workshop and the destination of your A321neo (category 7) reports <b>RFF category 5</b> for two days. May you go?</p>
<ul><li>Changes in the level of protection are given to <b>ATS and AIS</b> at once, so crews hear them by <b>NOTAM</b>, ATIS or from the tower.</li><li>For a temporary downgrade of <b>72 hours or less</b>, two categories below can be accepted for the destination and three for alternates.</li><li>For longer than 72 hours the normal limits apply again.</li><li>Already in flight: the commander may still land there if it is the safer choice.</li></ul>`,
    acts: [['temp:1', 'Downgraded, 72 h or less'], ['temp:0', 'Normal level'], ['ad:5', 'Aerodrome category 5'], ['ad:7', 'Aerodrome category 7']],
    x: 'Temporary downgrade means <b>not more than 72 hours</b>. Read the RFF category in the AIP and every change in the NOTAM.',
    q: { q: 'How do crews normally learn that the RFF category of an aerodrome is lower for a few days?', a: ['By NOTAM', 'From the approach chart', 'By SIGMET', 'From the load sheet'], c: 0, why: 'The aerodrome tells ATS and AIS about every significant change and AIS publishes it as a NOTAM.' } },
];
const lessonItems = LESSONS.filter(l => l.t);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'feuerwehr', open: setupLesson, act, isActive }); }
const DEF = { st: 'mid', px: 0, from: 0, vis: 'good', surf: 'dry', turn: 35, ac: 'a321', lv: 'B', cargo: false, mov: 2400, role: 'dest', temp: false, notice: true, ra: false, ad: 7, agent: 'foam', bk: 'fire', way: 'front', sig: 'evac', fast: true };
function setupLesson(k) {
  curLes = k; if (k < 0) return; const s = lessonItems[k].set; S.night = isDark();
  for (const n in DEF) S[n] = s[n] !== undefined ? s[n] : DEF[n];
  setMode(s.mode, s.t || 0, s.view, !!s.play);
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const NUM = { px: 1, from: 1, turn: 1, mov: 1, ad: 1 }, BOOL = { cargo: 1, temp: 1, notice: 1, ra: 1, fast: 1 };
const valOf = (k, v) => NUM[k] ? +v : BOOL[k] ? v === '1' : v;
function isActive(c) { const [k, v] = c.split(':'); return k === 'view' ? S.view === v : k in DEF ? S[k] === valOf(k, v) : false; }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { const keep = { ac: S.ac, role: S.role }; Rahmen.show(v, true); Object.assign(S, keep); restart(null); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { const x = v === 'first' ? R.first - 3 : v === 'ctrl' ? R.ctrl : v === 'turn' ? S.turn - 1 : +v; S.t = clamp(x, 0, R.T); S.play = S.t < R.T - 0.5; shadowT = 0; changed(); syncUi(); return; }
  if (!(k in DEF)) return; S[k] = valOf(k, v);
  if (S.mode === 'resp') restart(k === 'fast' ? null : k === 'from' ? 50 : k === 'vis' || k === 'surf' ? 30 : 0); else if (S.mode === 'pit') restart(5); else if (S.mode === 'brake') restart(k === 'way' ? 3 : 0); else if (S.mode === 'sig') restart(0); else restart(null);
}
