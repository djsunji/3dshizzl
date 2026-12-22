// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Startpunkt (Phase + Sekunden), Wetter und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 050 (Talwind, Berggebiete), 032 (Dichtehöhe, Steigen) und 081 (Kurvenradius), dazu die Regeln des
// BAZL (1,000/2,000 ft über dem Pass am Taleingang, 45°, eine Talseite). Zahlen aus dem Flug: <span data-v="…">, gefüllt in lesAfter.
const LESSONS = [
  { g: 'Thin air' },
  { t: 'Density altitude', s: 'How high the aircraft feels',
    set: { mode: 'ambri', from: ['to', 0], view: 'chase', dT: 20, rate: 1 }, labels: ['Ambrì'],
    b: `<p>A Cessna 172S stands at <b>Ambrì</b> in the Leventina, 3,214 ft. The air is <b><span data-v="oat"></span></b>, that is <b><span data-v="dev"></span></b>. The aircraft performs as if it were at <b><span data-v="da0"></span></b>.</p>
<ul><li>ISA temperature here: 15 − 2 × 3.2 = about <b>9 °C</b>.</li><li>Density altitude = pressure altitude + <b>120 ft for each °C</b> above ISA.</li><li>Humid air is thinner too: a little worse again.</li></ul>`,
    acts: [['dT:0', 'ISA'], ['dT:10', 'ISA +10'], ['dT:20', 'ISA +20'], ['dT:25', 'ISA +25'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'High, hot and humid is the worst case. Work in steps: ISA temperature at the pressure altitude, deviation, × 120 ft, add to the pressure altitude.',
    q: { q: 'Pressure altitude 4,000 ft, temperature 27 °C. What is the density altitude, about?', a: ['6,400 ft', '4,000 ft', '5,000 ft', '1,600 ft'], c: 0, why: 'ISA at 4,000 ft is 7 °C. 20 °C × 120 ft = 2,400 ft. 4,000 + 2,400 = 6,400 ft.' } },
  { t: 'Take-off hot and high', s: 'Longer run, flatter climb',
    set: { mode: 'ambri', from: ['to', 0], view: 'side', dT: 20, rate: 1 }, labels: ['Ambrì'],
    b: `<p>At this density altitude the ground run is about <b><span data-v="roll"></span></b>, and <b><span data-v="d50"></span></b> to a height of 50 ft. At sea level in ISA the handbook gives 960 ft and 1,630 ft.</p>
<ul><li>Less air: the engine gives less power, the propeller less thrust.</li><li>You lift off at the same <b>IAS</b>, but the <b>TAS</b> is higher, so you need more runway to reach it.</li><li>Rule used here: about <b>+10 %</b> for each 1,000 ft of density altitude.</li></ul>`,
    acts: [['dT:0', 'ISA'], ['dT:20', 'ISA +20'], ['again', 'Take off again'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Use the IAS from the handbook at every aerodrome. Do not rotate later because it «looks fast»: only TAS and ground speed are higher.',
    q: { q: 'Why is the take-off run longer at a high and hot aerodrome?', a: ['Less thrust, and a higher TAS at the same IAS', 'The lift-off IAS is higher', 'The aircraft is heavier', 'The wheels roll less easily'], c: 0, why: 'The lift-off IAS is unchanged. Thrust is lower and the TAS to be reached is higher.' } },
  { t: 'What is left to climb', s: 'Rate of climb against altitude',
    set: { mode: 'ambri', from: ['climb', 60], view: 'over', dT: 20, rate: 10 }, labels: ['Ambrì', 'Airolo', 'Gotthard Pass'],
    b: `<p>Now at <b><span data-v="ft"></span></b> the Cessna can climb <b><span data-v="roc"></span></b>. At sea level it was 730 ft/min.</p>
<ul><li>The rate falls steadily with density altitude. At the <b>service ceiling</b> (14,000 ft) only 100 ft/min remain.</li><li>To reach 1,000 ft above the pass, this flight circles in the wide valley: <b><span data-v="loops"></span></b>.</li><li>On a cold day the same height takes much less time.</li></ul>`,
    acts: [['dT:0', 'ISA'], ['dT:20', 'ISA +20'], ['dT:25', 'ISA +25'], ['view:over', 'Overview'], ['view:side', 'Side']],
    x: 'Service ceiling of a light aircraft: maximum rate of climb 100 ft/min. Absolute ceiling: zero. Both are density altitudes, so on a hot day you reach them earlier.',
    q: { q: 'How much rate of climb is left at the service ceiling of a light piston aircraft?', a: ['100 ft/min', '0 ft/min', '300 ft/min', '500 ft/min'], c: 0, why: 'By definition 100 ft/min. Zero is the absolute ceiling.' } },
  { g: 'Wind in the mountains' },
  { t: 'Valley wind by day', s: 'The sun pulls the air up the valley',
    set: { mode: 'leve', breeze: 'day', from: ['leve', 0], view: 'over', air: true, alt: 5500 }, labels: ['Airolo', 'Ambrì'],
    b: `<p>Clear summer afternoon in the Leventina, little general wind. The sun heats the slopes, the air rises along them (<b>anabatic</b> wind), and new air flows <b>up the valley</b>. Lines: <b style="color:#15a34a">green</b> rises, <b style="color:#e0364b">red</b> sinks.</p>
<ul><li><b>Valley wind</b>: comes <i>from</i> the valley, blows up, by day, strongest in the afternoon.</li><li>Often 10 to 15 kt on the valley floor: expect it on the windsock.</li><li>Over the middle of the valley the air sinks a little to replace it.</li></ul>`,
    acts: [['breeze:day', 'Day'], ['breeze:night', 'Night'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Local winds are named after where they come from: valley wind blows from the valley up, mountain wind from the mountains down.',
    q: { q: 'Clear summer day, weak general wind, 15:00. Which wind do you expect on the valley floor?', a: ['Up the valley', 'Down the valley', 'Across the valley', 'None'], c: 0, why: 'The heated slopes draw air from the lowland: valley wind, blowing up the valley.' } },
  { t: 'Mountain wind at night', s: 'Cold air drains down',
    set: { mode: 'leve', breeze: 'night', from: ['leve', 0], view: 'over', air: true, alt: 5500, night: true, cloud: 'none' }, labels: ['Airolo', 'Ambrì'],
    b: `<p>After sunset the slopes lose heat. The air next to them cools, gets denser and flows down: <b>katabatic</b> wind on the slope, <b>mountain wind</b> down the valley.</p>
<ul><li>Weaker and shallower than the valley wind, but it lasts until the morning.</li><li>Cold air collects on the valley floor: inversion, and often fog in the early morning.</li><li>Around sunrise and sunset the direction turns.</li></ul>`,
    acts: [['breeze:night', 'Night'], ['breeze:day', 'Day'], ['view:over', 'Overview'], ['view:side', 'Side']],
    x: 'Katabatic = down, by cooling, at night. Anabatic = up, by heating, by day. Over glaciers a katabatic wind can blow all day.',
    q: { q: 'What causes a katabatic wind?', a: ['Cooling of the air on a slope', 'Heating of a slope', 'A thunderstorm outflow', 'The wind above the summits'], c: 0, why: 'Cooled air is denser and drains down the slope.' } },
  { t: 'Which side of the valley?', s: 'Lift on one side, sink on the other',
    set: { mode: 'pass', wd: 270, ws: 25, side: 'right', angle: 90, alt: 8000, from: ['valley', 34], view: 'back', air: true, rate: 4 }, labels: ['Gotthard Pass', 'Cessna'],
    b: `<p>Flying south to the Gotthard, wind from the west across the valley. On the <b>right</b> side you are in the lee of the western ridge. Now the air there moves <b><span data-v="w"></span></b>.</p>
<ul><li>Never in the middle: you have only half the width to turn.</li><li>Usually keep <b>right</b>, because oncoming traffic does the same.</li><li>But not in the sink: with this wind the <b>left</b> slope lifts you. Compare the two.</li></ul>`,
    acts: [['side:right', 'Right side'], ['side:left', 'Left side'], ['view:back', 'Along the valley'], ['view:over', 'Overview']],
    x: 'Air rises where the wind blows against a slope (windward) and sinks behind a ridge (lee). With crosswind, the good side is the downwind side of the valley.',
    q: { q: 'You fly south in a valley, wind from the east. Which side has rising air?', a: ['The right (western) side', 'The left (eastern) side', 'The middle', 'Neither'], c: 0, why: 'The wind from the east meets the western slope and rises there. The eastern side lies in the lee.' } },
  { t: 'Lee and windward at the pass', s: 'Sink comes before or after',
    set: { mode: 'pass', wd: 180, ws: 30, alt: 9000, from: ['approach', 2], view: 'side', air: true, rate: 4 }, labels: ['Gotthard Pass'],
    b: `<p>South wind, 30 kt, against you. The air climbs the southern side and falls down on the <b>northern</b> side: exactly where you still need height. Air here: <b><span data-v="w"></span></b>, your best climb: <b><span data-v="roc"></span></b>.</p>
<ul><li><b>Headwind</b>: sink <b>before</b> the pass. Dangerous, and it takes longer.</li><li><b>Tailwind</b>: lift before, sink <b>after</b> the pass, and less time to decide.</li><li>From about 25 kt at pass height, downdraughts can be stronger than a light aircraft climbs.</li></ul>`,
    acts: [['wind:180,30', 'Wind from the south'], ['wind:360,30', 'Wind from the north'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'The lee side has downdraughts, turbulence and rotors, even without any cloud. Waves and rotors in detail: see the Foehn model.',
    q: { q: 'You fly towards a pass with a strong headwind. Where do you meet the downdraught?', a: ['Before the pass', 'After the pass', 'Only above the summits', 'Nowhere: headwind gives lift'], c: 0, why: 'With a headwind your side of the ridge is the lee side.' } },
  { t: 'Wind and altimeter in the pass', s: 'The Venturi effect',
    set: { mode: 'pass', wd: 180, ws: 25, alt: 8000, from: ['pass', 3], view: 'chase', air: true, rate: 1 }, labels: ['Gotthard Pass'],
    b: `<p>The mountains squeeze the wind through the pass. The general wind is <b><span data-v="wind"></span></b>, here it is <b><span data-v="wloc"></span></b>.</p>
<ul><li>Faster flow means <b>lower static pressure</b>. The altimeter takes it for height and reads <b>too high</b>.</li><li>Cold air does the same: about 4 % of the height for each 10 °C below ISA.</li><li>Both errors go the dangerous way: you are <b>lower</b> than you think.</li></ul>`,
    acts: [['wind:180,15', '15 kt'], ['wind:180,25', '25 kt'], ['wind:180,35', '35 kt'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'Strong wind over a ridge and cold air both make the altimeter over-read. Look outside: if more and more terrain appears behind the pass, you are high enough; if it disappears, you are too low.',
    q: { q: 'Strong wind over a mountain pass. How does the altimeter read there?', a: ['Too high', 'Too low', 'Correctly', 'It sticks'], c: 0, why: 'The static pressure is lower in the faster flow, so the altimeter indicates more than the true altitude.' } },
  { g: 'Crossing the pass' },
  { t: 'The height at the entrance', s: '1,000 ft above the pass, before you enter',
    set: { mode: 'pass', alt: 8000, from: ['basin', 60], view: 'over', gate: true }, labels: ['Gotthard Pass', 'Valley entrance', '+1,000 ft'],
    b: `<p>The Gotthard Pass lies at <b>6,909 ft</b>. The Swiss authority FOCA advises: be at least <b>1,000 ft above the pass</b> already at the <b>valley entrance</b>, here Hospental, so <b>7,900 ft</b>. With wind rather <b>2,000 ft</b>, so 8,900 ft.</p>
<ul><li>This flight: <b><span data-v="entry"></span></b> at the entrance, <b><span data-v="over"></span></b> over the pass.</li><li>«I will climb on the way» works only while nothing goes wrong.</li><li>Too low? Climb in the wide valley first, then enter.</li></ul>`,
    acts: [['alt:7000', '7,000 ft'], ['alt:8000', '8,000 ft'], ['alt:9000', '9,000 ft'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'The rule counts at the valley entrance, not at the pass. Other guidance also says at least 1,000 ft above the ridge, 2,000 ft in significant wind.',
    q: { q: 'A pass lies at 6,600 ft, light wind. How high should you be at the valley entrance?', a: ['At least 7,600 ft', 'At least 6,600 ft', 'At least 6,100 ft', 'It does not matter if you climb'], c: 0, why: '6,600 + 1,000 ft. With wind rather 8,600 ft.' } },
  { t: 'Climb first, then enter', s: 'Why the direct way fails',
    set: { mode: 'ambri', dT: 20, direct: true, from: ['approach', -60], view: 'side', gate: true, taws: true, rate: 4 }, labels: ['Gotthard Pass', 'Airolo'],
    b: `<p>From Ambrì straight to the pass: it is only 11 km, and the Cessna gains far too little on the way. Red terrain is <b>higher than you</b>, yellow is less than 1,000 ft below. Now: <b><span data-v="ft"></span></b>, climb <b><span data-v="roc"></span></b>.</p>
<ul><li>Needed: 4,700 ft. At 400 ft/min that is 12 minutes, or 17 NM at 85 kt.</li><li>The ground from Airolo to the pass rises 3,200 ft in about 6 km. No C172 can follow that.</li><li>Circle in the wide valley until the height is there.</li></ul>`,
    acts: [['direct:1', 'Direct'], ['direct:0', 'Climb first'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'Distance to climb = height ÷ rate of climb × ground speed. Example: 3,000 ft at 300 ft/min and 90 kt: 10 min × 1.5 NM = 15 NM. A tailwind makes the angle even flatter.',
    q: { q: 'You need 2,400 ft more. Rate of climb 400 ft/min, ground speed 90 kt. What distance do you need?', a: ['9 NM', '6 NM', '4 NM', '15 NM'], c: 0, why: '2,400 ÷ 400 = 6 min. 90 kt = 1.5 NM/min. 6 × 1.5 = 9 NM.' } },
  { t: 'Approach at 45°', s: 'Keep the way out open',
    set: { mode: 'pass', alt: 8000, angle: 45, from: ['approach', 0], view: 'top', rate: 2, ring: true, ias: 75 }, labels: ['Gotthard Pass'],
    b: `<p>Come from the side and cross the pass at about <b>45°</b>, not head-on. Then a small turn is enough to fly parallel to the ridge and back to the open valley.</p>
<ul><li>From <b>45°</b>: turn 45° and you are parallel to the ridge.</li><li><b>Head-on</b>: you need 90° just to be parallel, and 180° to go back.</li><li>You also see the far side earlier. Decide <b>before</b> the pass, and once across, fly away from the ridge at right angles.</li></ul>`,
    acts: [['angle:45', '45°'], ['angle:90', 'Head-on'], ['view:top', 'Map'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Cross at 45° to keep an escape route; leave the ridge at 90° to get out of the lee quickly.',
    q: { q: 'Why do you approach a ridge or pass at 45°?', a: ['A smaller turn takes you away from it', 'You climb better', 'The wind is weaker', 'The rules of the air require it'], c: 0, why: 'You keep an escape route: 45° of turn instead of 90° brings you parallel to the ridge.' } },
  { t: 'Sink before the pass', s: 'Turn back early',
    set: { mode: 'pass', alt: 7000, wd: 180, ws: 30, angle: 45, from: ['valley', 20], view: 'over', air: true, gate: true, rate: 4 }, labels: ['Gotthard Pass', 'Turn back'],
    b: `<p>Same flight, now south wind 30 kt and only 7,000 ft at the entrance. Full power, 75 kt, and still: <b><span data-v="vs"></span></b>. The air does <b><span data-v="w"></span></b>.</p>
<ul><li>The point to decide is <b>before</b> the pass, while there is room. Here the pilot turns back because less than 500 ft over the pass is left.</li><li>Do <b>not</b> raise the nose: speed drops, the climb gets worse, and a stall follows.</li><li>With 9,000 ft at the entrance the same wind leaves a safe margin.</li></ul>`,
    acts: [['alt:7000', 'Enter at 7,000 ft'], ['alt:9000', 'Enter at 9,000 ft'], ['wind:180,0', 'No wind'], ['wind:180,30', '30 kt'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Rate of climb seen on the VSI = climb of the aircraft + vertical wind. 300 ft/min climb in a 600 ft/min downdraught gives 300 ft/min down.',
    q: { q: 'Before the pass you sink although power is full and the speed is right. What do you do?', a: ['Turn back towards lower ground', 'Pull the nose up', 'Continue, the lift comes after the pass', 'Extend full flaps'], c: 0, why: 'The air sinks faster than you can climb. Leave it towards lower ground, gain height, or cancel.' } },
  { g: 'The wrong valley' },
  { t: 'Two valleys at Andermatt', s: 'They look alike from the cockpit',
    set: { mode: 'dead', alt: 6500, dT: 20, from: ['basin', 15], view: 'top', turn: 'none', rate: 4, both: true }, labels: ['Andermatt', 'Gotthard Pass', 'Unteralp'],
    b: `<p>From Andermatt two valleys lead south. The <b>right</b> one goes past Hospental to the Gotthard Pass. The <b>left</b> one, the <b>Unteralp</b>, ends at a wall of about 8,300 ft and more. This pilot takes the left one (pink); the blue line would be right.</p>
<ul><li>Side valleys look the same from inside. Navigate actively: map, heading, time, village, lake, road.</li><li>The Gotthard valley starts towards <b>south-west</b>, the Unteralp towards <b>south-east</b>.</li><li>No clear picture? Do not enter. Turn in the wide basin.</li></ul>`,
    acts: [['view:top', 'Map'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Never enter a valley without knowing where it leads, how high it ends, and where you can still turn. Fly down an unknown valley, not up.',
    q: { q: 'You are not sure that the valley ahead is the right one. What do you do?', a: ['Turn in the open area and identify it first', 'Enter and check on the way', 'Enter low to see the villages', 'Enter faster to lose less time'], c: 0, why: 'In the valley the room to turn shrinks. Decide while there is space.' } },
  { t: 'The ground climbs faster', s: 'Rising terrain against rate of climb',
    set: { mode: 'dead', alt: 6500, dT: 20, turn: 'none', ias: 100, from: ['trap', 0], view: 'side', taws: true, rate: 3 }, labels: ['Unteralp'],
    b: `<p>Up the Unteralp with 100 kt. The Cessna climbs, but the ground climbs faster: <b><span data-v="agl"></span></b> above ground now. Red terrain is higher than you.</p>
<ul><li>From inside, the rising ground looks flat. You feel you are sinking or «slow», and you pull: a trap.</li><li>Trust the instruments: IAS, VSI and the horizon behind the haze, not the slope.</li><li>The best <b>angle</b> of climb needs a low speed (V<sub>X</sub>); wind from behind makes it worse.</li></ul>`,
    acts: [['ias:100', '100 kt'], ['ias:70', '70 kt'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Climb gradient in % ≈ rate of climb (ft/min) ÷ ground speed (kt). 300 ft/min at 90 kt gives about 3.3 %. Many Alpine valleys rise 5 to 10 %.',
    q: { q: 'Rate of climb 300 ft/min, ground speed 90 kt. What is the climb gradient, about?', a: ['3.3 %', '30 %', '0.3 %', '9 %'], c: 0, why: '300 ÷ 90 ≈ 3.3 %. A valley that rises 5 % comes up to meet you.' } },
  { t: 'How much room a turn needs', s: 'Speed squared, bank and density',
    set: { mode: 'dead', alt: 6500, dT: 20, turn: 'early', ias: 100, bank: 30, from: ['trap', 25], view: 'top', ring: true, taws: true, rate: 1 }, labels: ['Turn room'],
    b: `<p>The half circle in the picture is a level turn from here: <b>green</b> is free, <b>red</b> hits terrain. With <b><span data-v="ias"></span></b> and <b><span data-v="bank"></span></b> of bank it is <b><span data-v="dia"></span></b> wide.</p>
<ul><li>Radius = TAS² ÷ (g × tan bank). <b>Slower</b> helps most, because speed counts squared.</li><li>At altitude the TAS is higher: the same IAS needs more room.</li><li>Steeper is tighter, but the stall speed rises: now <b><span data-v="vsb"></span></b> in this turn.</li></ul>`,
    acts: [['ias:100', '100 kt'], ['ias:70', '70 kt'], ['bank:30', '30° bank'], ['bank:45', '45° bank'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Load factor n = 1 ÷ cos(bank): 30° 1.15, 45° 1.41, 60° 2.0. The stall speed grows with √n: +7 %, +19 %, +41 %.',
    q: { q: 'You halve the TAS at the same bank. What happens to the turn radius?', a: ['It becomes a quarter', 'It becomes half', 'It stays the same', 'It doubles'], c: 0, why: 'The radius depends on TAS squared: (½)² = ¼.' } },
  { t: 'The reversal turn', s: 'From the side, slow, towards the valley',
    set: { mode: 'dead', alt: 6500, dT: 20, turn: 'mid', side: 'right', ias: 70, bank: 30, from: ['rev', -14], view: 'chase', ring: true, rate: 1 }, labels: ['Turn room'],
    b: `<p>The pilot flew on the <b>right</b> side, so the whole width is free to the left. Speed <b><span data-v="ias"></span></b>, bank <b><span data-v="bank"></span></b>: result <b><span data-v="res"></span></b>.</p>
<ul><li>Close to one slope, then turn <b>away</b> from it, towards the open valley.</li><li>Slow down first, full power in the turn, keep a margin above the stall.</li><li>Steep turn: look outside, the slopes hide the horizon. Do not pull harder and harder.</li></ul>`,
    acts: [['side:right', 'From the side'], ['side:mid', 'From the middle'], ['ias:100', '100 kt'], ['ias:70', '70 kt'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'In the middle of the valley you have only half the width in each direction. One stage of flap (within VFE) lowers the stall speed and helps a slow turn.',
    q: { q: 'Why do you fly on one side of a valley and not in the middle?', a: ['The full width is free for a turn back', 'The climb is always better there', 'The radio reception is better', 'The air is less dense'], c: 0, why: 'From one side you turn across the whole valley. From the middle only half is left.' } },
  { t: 'Too late', s: 'The point of no return in a valley',
    set: { mode: 'dead', alt: 6500, dT: 20, turn: 'late', side: 'mid', ias: 100, bank: 30, from: ['trap', 40], view: 'over', ring: true, taws: true, rate: 3 }, labels: ['Unteralp', 'Turn room'],
    b: `<p>The same turn at three places. Early the valley is about 2 km wide at your height; at the end it is half of that, and the floor is close. Result now: <b><span data-v="res"></span></b>.</p>
<ul><li>Every minute costs you twice: the valley gets narrower and the ground higher.</li><li>Fix a <b>turn-back point</b> on the map before you enter: a bridge, a hut, a time.</li><li>There, one question: high enough for the pass? If not, turn. No discussion.</li></ul>`,
    acts: [['turn:early', 'Turn early'], ['turn:mid', 'Halfway'], ['turn:late', 'Late'], ['ias:70', '70 kt'], ['ias:100', '100 kt'], ['view:top', 'Map']],
    x: 'Reviews of accidents in mountains name the same cause again and again: the crew did not turn back in time.',
    q: { q: 'When is the best moment to turn back in a rising valley?', a: ['At the planned point, while there is still room', 'When the ground is 200 ft below', 'When the stall warning sounds', 'At the end of the valley'], c: 0, why: 'A planned turn-back point takes the decision out of the stressful moment.' } },
  { g: 'Weather' },
  { t: 'Is the pass open?', s: 'Clear valleys, closed pass',
    set: { mode: 'pass', alt: 8000, wd: 180, ws: 20, cloud: 'shut', from: ['valley', 10], view: 'chase', rate: 3 }, labels: ['Gotthard Pass'],
    b: `<p>South wind pushes moist air against the Alps. In Andermatt the sky is blue, but on the pass the clouds lie on the ground. From the north you see only a white wall: this pilot turns back early.</p>
<ul><li>Good weather on both sides does not mean an open pass. Check webcams, the METARs on both sides and the <b>GAFOR</b> route forecast: open, difficult, marginal or closed.</li><li>Never fly into the gap between cloud and ground.</li><li>In summer fly in the <b>morning</b>: later come thermals, valley wind and thunderstorms.</li></ul>`,
    acts: [['cloud:shut', 'Pass in cloud'], ['cloud:cu', 'Pass open'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Moist air forced up a mountain range cools and forms cloud on the windward side (orographic cloud). The lee side can be clear and warm: foehn.',
    q: { q: 'South foehn: where do the clouds lie on the Alps?', a: ['On the southern side, up to the main ridge', 'On the northern side', 'On both sides equally', 'Only in the valleys in the north'], c: 0, why: 'The air rises and condenses on the windward side, here the south. The north, in the lee, is dry.' } },
  { t: 'The whole flight', s: 'All rules together',
    set: { mode: 'ambri', dT: 10, wd: 180, ws: 15, from: ['climb', 60], view: 'chase', gate: true, rate: 10 }, labels: ['Gotthard Pass', 'Ambrì', 'Airolo'],
    b: `<p>Ambrì to Andermatt, done properly: take off, climb in the wide valley (<b><span data-v="loops"></span></b>), and enter only with <b>7,900 ft</b>. Now: <b><span data-v="phase"></span></b> at <b><span data-v="ft"></span></b>.</p>
<ul><li><b>Before</b>: density altitude, take-off distance, wind at pass height, GAFOR, turn-back point.</li><li><b>On the way</b>: one side of the valley, speed low, always a way out.</li><li><b>At the pass</b>: 1,000 ft, with wind 2,000 ft; 45°; if you sink, turn back.</li></ul>`,
    acts: [['from:to,0', 'Take-off'], ['from:climb,60', 'Climb'], ['from:approach,0', 'To the pass'], ['from:pass,-10', 'Pass'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Three questions at every moment: Can I climb over it? Can I turn here? Where is lower ground?',
    q: { q: 'Windy day, pass at 6,900 ft. What do you want at the valley entrance?', a: ['About 8,900 ft', 'About 6,900 ft', 'About 7,200 ft', 'Any height with full power'], c: 0, why: 'In windy conditions rather 2,000 ft above the pass, already at the entrance.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'gebirgsflug', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const PHN = { basin: 'open basin', valley: 'in the valley', approach: 'before the pass', pass: 'over the pass', south: 'south side', north: 'north side', trap: 'Unteralp', rev: 'turning back', back: 'flying back', to: 'take-off', climb: 'climbing', leve: 'Leventina' };
const airTxt = f => Math.abs(f) < 25 ? 'calm' : f10(Math.abs(f)) + ' ft/min ' + (f > 0 ? 'up' : 'down');
const da = () => densAlt(S.ac.ft, S.dT);
function resTxt() { return FL.hit >= 0 ? (FL.rev >= 0 ? 'not enough room' : 'hits the ground') : FL.rev >= 0 ? 'turns back safely' : 'flies on'; }
function lesVal(k) {
  const a = S.ac;
  switch (k) {
    case 'phase': return PHN[a.ph] || '';
    case 'ft': return f10(a.ft) + ' ft';
    case 'agl': return f10(Math.max(0, a.ft - a.g)) + ' ft';
    case 'oat': return Math.round(isaT(RW.ft) + S.dT) + ' °C';
    case 'dev': return S.dT ? S.dT + ' °C warmer than ISA' : 'exactly ISA';
    case 'da0': return f10(densAlt(RW.ft, S.dT)) + ' ft';
    case 'roll': return f10(toRoll(densAlt(RW.ft, S.dT))) + ' ft';
    case 'd50': return f10(to50(densAlt(RW.ft, S.dT))) + ' ft';
    case 'roc': return f10(Math.max(0, rocMax(a.ft, S.dT))) + ' ft/min';
    case 'loops': return FL.loops ? FL.loops + (FL.loops > 1 ? ' extra rounds' : ' extra round') + ', ' + Math.round(phaseT('approach') / 60) + ' min to the turn north' : 'no extra round';
    case 'w': return airTxt(a.w);
    case 'vs': return Math.abs(a.vs) < 25 ? 'level' : f10(Math.abs(a.vs)) + ' ft/min ' + (a.vs > 0 ? 'up' : 'down');
    case 'wind': return S.ws ? r3(S.wd) + '° / ' + S.ws + ' kt' : 'calm';
    case 'wloc': return kt(Math.hypot(a.wu, a.wv));
    case 'entry': { const e = entryFt(FL); return e ? f10(e) + ' ft' : '–'; }
    case 'over': { const e = passFt(FL); return e ? f10(e) + ' ft' : 'not reached'; }
    case 'ias': return S.ias + ' kt';
    case 'bank': return S.bank + '°';
    case 'dia': return (2 * turnR(tasOf(S.ias, a.ft, S.dT), S.bank)).toFixed(1) + ' km';
    case 'vsb': return kt(vsBank(S.bank));
    case 'res': return resTxt();
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { mode: 'pass', alt: 8000, dT: 10, wd: 180, ws: 0, breeze: '', side: 'right', angle: 45, turn: 'early', ias: 70, bank: 30, direct: false, taws: false, ring: false, gate: false, air: false, trail: true, cloud: 'cu', both: false, night: false, rate: 6, play: true };
const FROM0 = { pass: ['basin', 30], dead: ['basin', 30], ambri: ['to', 0], leve: ['leve', 0] };
function nightSet() { if (S._n !== S.night) { S._n = S.night; applyTheme(); } }
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  nightSet(); startAt(...(s.from || FROM0[S.mode])); go(s.view || 'over'); syncUi();
}
// Startpunkt: Phase plus Sekunden
function startAt(ph, dt) { flight(); S.t = clamp(phaseT(ph) + (dt || 0), 0, flEnd() - 1); S.hold = 0; S.from = [ph, dt || 0]; S.said = {}; callT = 0; trailClear(); acUpdate(); }
// Ein Wert geändert: Flug neu rechnen und an derselben Stelle beginnen wie zuletzt
function re(k, v) { S[k] = v; flight(); const p = FL.PH.includes(S.from[0]) ? S.from : FROM0[S.mode]; startAt(...p); S.play = true; go(S.view); }
// Knöpfe: «view:…», «alt:ft», «dT:°C», «wind:d,s», «breeze:day|night», «side:…», «angle:45|90», «turn:…», «ias:kt», «bank:°», «direct:0|1», «cloud:…», «from:Phase,s», «again»
function act(c) {
  if (c === 'again') { startAt(...S.from); S.play = true; syncUi(); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { go(v); return; }
  if (k === 'from') { const [p, d] = v.split(','); startAt(p, +d); S.play = true; go(S.view); }
  else if (k === 'wind') { [S.wd, S.ws] = v.split(',').map(Number); re('ws', S.ws); }
  else if (k === 'breeze') { S.night = v === 'night'; S.cloud = S.night ? 'none' : 'cu'; nightSet(); re('breeze', v); }
  else if (k === 'cloud') re('cloud', v); else if (k === 'direct') { S.direct = n === 1; startAt('climb', n ? 60 : 200); S.play = true; S.from = ['climb', 60]; go(S.view); }
  else re(k, k === 'side' || k === 'turn' ? v : n);
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'wind') { const [d, s] = v.split(',').map(Number); return S.ws === s && (!s || S.wd === d); }
  if (k === 'from') return S.from.join() === v; if (k === 'direct') return S.direct === (n === 1); if (k === 'breeze') return (S.breeze || 'day') === v;
  if (['view', 'side', 'turn', 'cloud'].includes(k)) return S[k] === v; return S[k] === n;
}
