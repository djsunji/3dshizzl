// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Situation, Startpunkt (Marke + Sekunden), Durchstarten und Ansicht ein.
// Inhalt nach EASA-Lernzielen 070 Operational Procedures und 010 (Fehlanflug), Quellen im README.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Stabilised approach' },
  { t: 'What stable means', s: 'Eight points, one picture',
    set: { scn: 'good', from: ['h1000', -22], view: 'chase', rate: 2 }, labels: ['± 1 dot', '1,000 ft', '500 ft'],
    b: `<p>A stabilised approach is boring on purpose. The A321neo follows the 3° path at a steady speed, with everything set. The panel at the top right checks <b>eight points</b> all the time. Now <b><span data-v="ok"></span></b> of them fit.</p>
<ul><li><b>Path</b>: localizer and glide path within one dot.</li><li><b>Energy</b>: VREF to VREF + 20 kt, sink rate up to 1,000 ft/min, thrust well above idle.</li><li><b>Aircraft</b>: gear down, landing flaps, checklist complete, only small corrections.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:over', 'Overview'], ['view:side', 'Side'], ['scn:good|from:h1000,-22', 'From 1,200 ft again']],
    x: 'Elements of a stabilised approach: correct path, small changes of heading and pitch, speed VREF to VREF + 20 kt, landing configuration, sink rate not above 1,000 ft/min, suitable thrust, briefings and checklists done.',
    q: { q: 'Which of these does NOT fit a stabilised approach?', a: ['Speed 10 kt below VREF', 'Speed VREF + 5 kt', 'Sink rate 750 ft/min', 'Half a dot above the glide path'], c: 0, why: 'The speed may be up to 20 kt above VREF, but never below it.' } },
  { t: 'Two gates: 1,000 and 500 ft', s: 'Checked at a fixed height',
    set: { scn: 'late', from: ['h1000', -7], view: 'gate', gt: 1000, rate: 1 }, labels: ['1,000 ft', '500 ft'],
    b: `<p>Stable by when? The crew checks at a fixed height above the aerodrome: <b>1,000 ft in IMC</b>, <b>500 ft in VMC</b>. The frame in the air turns green or red as the A321neo flies through it.</p>
<ul><li>This crew set the flaps late. At 1,000 ft: <b><span data-v="g1000"></span></b>.</li><li>At 500 ft: <b><span data-v="g500"></span></b>.</li><li>Same flight, two answers: in VMC it may continue, in IMC it must go around at 1,000 ft.</li></ul>`,
    acts: [['imc:0', 'VMC'], ['imc:1', 'IMC'], ['gt:1000|view:gate|from:h1000,-7', '1,000 ft gate'], ['gt:500|view:gate|from:h500,-7', '500 ft gate'], ['view:chase', 'Behind']],
    x: 'Gates: 1,000 ft above aerodrome elevation in IMC, 500 ft in VMC. Heights count above the aerodrome, not above sea level.',
    q: { q: 'Aerodrome elevation 1,400 ft, IMC. By which altitude must the approach be stabilised?', a: ['2,400 ft', '1,000 ft', '1,900 ft', '1,400 ft'], c: 0, why: 'The gate is 1,000 ft above the aerodrome: 1,400 + 1,000 = 2,400 ft.' } },
  { t: 'One dot each way', s: 'The channel to the runway',
    set: { scn: 'offs', from: ['h1000', -4], view: 'top', rate: 2 }, labels: ['± 1 dot', '500 ft'],
    b: `<p>The green channel is <b>one dot</b> wide to each side of the localizer and the glide path. This crew is <b><span data-v="lcd"></span></b> and swings back with a steep S-turn close to the ground.</p>
<ul><li>The channel narrows towards the runway. The same error in metres becomes more dots.</li><li>Bank now: <b><span data-v="bank"></span></b>. More than 7° on short final deserves a call from the other pilot.</li><li>After a circling approach the wings must be level on final by <b>300 ft</b>.</li></ul>`,
    acts: [['view:top', 'Map'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['scn:good|from:h1000,-4', 'On the line'], ['scn:offs|from:h1000,-4', 'S-turn']],
    x: 'ILS approaches: within one dot of glide path and localizer. Circling: wings level on final at 300 ft above aerodrome elevation.',
    q: { q: 'Why does a sideways error of 60 m matter more at 200 ft than at 1,000 ft?', a: ['The course narrows and there is less room to correct', 'The localizer is weaker near the runway', 'The wind is stronger near the ground', 'The aircraft is heavier'], c: 0, why: 'At 1,000 ft it is well below one dot, near the threshold it is more than one dot.' } },
  { t: 'Speed and sink rate', s: 'Five times the groundspeed',
    set: { scn: 'tail', from: ['h1000', 2], view: 'pilot', rate: 1 }, labels: [],
    b: `<p>On a 3° path the sink rate follows from the <b>groundspeed</b>: groundspeed × 5. Here the tailwind is 15 kt, groundspeed <b><span data-v="gs"></span></b>, sink rate <b><span data-v="vs"></span></b>.</p>
<ul><li>Compare with 5 kt headwind: the same airspeed, but a lower sink rate.</li><li>Above 1,000 ft/min something is wrong: too steep, too fast or both. Only a special briefing, for example for a steep approach, allows more.</li></ul>`,
    acts: [['scn:tail|from:h1000,2', '15 kt tailwind'], ['scn:good|from:h1000,2', '5 kt headwind'], ['scn:rush|from:h1000,2', 'Too fast'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'Rule of thumb for 3°: sink rate (ft/min) = groundspeed × 5. At 140 kt that is 700 ft/min.',
    q: { q: 'Approach speed 145 kt, headwind 15 kt, 3° glide path. Which sink rate do you expect?', a: ['650 ft/min', '725 ft/min', '800 ft/min', '1,000 ft/min'], c: 0, why: 'Groundspeed 130 kt × 5 = 650 ft/min.' } },
  { t: 'Thrust above idle', s: 'Why the engines must be awake',
    set: { scn: 'slow', from: ['h1000', 6], view: 'pilot', rate: 1 }, labels: [],
    b: `<p>Here nobody noticed that the thrust stays too low. The aircraft holds the glide path and pays with speed: now <b><span data-v="spd"></span></b>, N1 <b><span data-v="n1"></span></b>. VREF is 139 kt.</p>
<ul><li>A jet engine needs several seconds from idle to full thrust, but far less from approach thrust.</li><li>Less than about 47 % N1 is not stable for this aircraft, even when both needles are centred.</li><li>San Francisco 2013: a Boeing 777 passed 500 ft with idle thrust. The go-around began below 100 ft, too late.</li></ul>`,
    acts: [['ga:0|from:h1000,6', 'Do nothing'], ['ga:500|from:ga,-4', 'Go around at 500 ft'], ['ga:200|from:ga,-4', 'Go around at 200 ft'], ['view:pilot', 'Pilot'], ['view:side', 'Side'], ['view:lev', 'Levers']],
    x: 'Thrust must fit the configuration and not be below the minimum for the approach. Engines at idle are slow to accelerate.',
    q: { q: 'The path is correct, the speed drops slowly and the thrust is at idle. What is most dangerous about it?', a: ['The energy is falling and the engines need time to recover', 'The glide path signal is lost', 'The flaps retract', 'The sink rate is too low'], c: 0, why: 'Low speed plus slow engines leaves no reserve for a go-around.' } },
  { t: 'High and fast', s: 'Too much energy ends far down the runway',
    set: { scn: 'rush', from: ['h1000', -8], view: 'side', rate: 2 }, labels: ['1,000 ft', '500 ft', 'Touchdown'],
    b: `<p>This crew started high and fast and dives after the glide path. The red line shows where the approach is not stable. At 500 ft: <b><span data-v="g500"></span></b>.</p>
<ul><li>Continued, it touches down at <b><span data-v="ldkt"></span></b>, <b><span data-v="td"></span></b> behind the threshold. Runway left at the stop: <b><span data-v="left"></span></b>. By the book it is <b><span data-v="leftgood"></span></b>.</li><li>Yogyakarta 2007: a Boeing 737 touched down 87 kt too fast after an unstable approach and ran off the runway. The first officer had called for a go-around.</li></ul>`,
    acts: [['scn:rush|ga:0|from:h1000,-8', 'High and fast'], ['scn:rush|ga:0|from:td,-9|view:over', 'The landing'], ['scn:good|ga:0|from:td,-9|view:over', 'By the book'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'High and fast approaches lead to long landings and runway excursions. Low and slow approaches lead to hard landings and touchdown short of the runway.',
    q: { q: 'What is the typical result of continuing a high and fast approach?', a: ['A long landing with too little runway left', 'A landing short of the threshold', 'A tail strike at the gate', 'An early flare'], c: 0, why: 'The extra energy makes the aircraft float and lengthens the ground roll.' } },
  { t: 'Stable once is not enough', s: 'The criteria count down to the flare',
    set: { scn: 'sink', from: ['h1000', -2], view: 'side', rate: 1 }, labels: ['1,000 ft', '500 ft'],
    b: `<p>This approach was fine at 1,000 ft: <b><span data-v="g1000"></span></b>. Then it drifted above the path, and the crew dives back. At 500 ft: <b><span data-v="g500"></span></b>.</p>
<ul><li>A gate that has been passed is not a permit for the rest of the approach.</li><li>If a point leaves its limit below the gate and does not come back at once, the crew goes around.</li><li>The other pilot calls the deviation: "Sink rate", "Speed", "Glide slope".</li></ul>`,
    acts: [['scn:sink|from:h1000,-2', 'Again'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['scn:good|from:h1000,-2', 'By the book']],
    x: 'An approach that becomes unstabilised below 1,000 ft (IMC) or 500 ft (VMC) requires an immediate go-around.',
    q: { q: 'You passed 1,000 ft stable in IMC. At 400 ft the sink rate is 1,300 ft/min and rising. What do you do?', a: ['Go around', 'Continue, the gate was passed', 'Decide at the decision altitude', 'Reduce thrust to catch the speed'], c: 0, why: 'The criteria apply all the way down.' } },

  { g: 'The decision' },
  { t: 'Not stable? Go around', s: 'One rule, no debate',
    set: { scn: 'rush', ga: 500, cmp: 'cont', from: ['h500', -9], view: 'side', rate: 1.5 }, labels: ['Goes around', 'Continues'],
    b: `<p>Two crews, the same unstable approach. The white A321neo goes around at 500 ft. The blue one continues.</p>
<ul><li>Going around costs about ten minutes and some fuel.</li><li>Continuing means solving speed, sink rate, flaps, checklist and landing at the same time, close to the ground.</li><li>The rule is decided <b>before</b> the flight, so that nobody has to argue at 500 ft.</li></ul>`,
    acts: [['ga:1000|from:ga,-9', 'At 1,000 ft'], ['ga:500|from:ga,-9', 'At 500 ft'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'Unstabilised at the gate: go around at once. The operator defines the criteria in the Operations Manual, and the go-around must be free of blame.',
    q: { q: 'At 500 ft in VMC the speed is VREF + 35 kt and falling. The commander says: "It will be fine at 200 ft." What is right?', a: ['Go around now', 'Wait until 200 ft', 'Extend the gear earlier next time and land', 'Ask for a longer runway'], c: 0, why: 'At the gate the approach must be stable, not on its way to being stable.' } },
  { t: 'Why crews continue', s: 'The trap in the mind',
    set: { scn: 'rush', from: ['h500', -4], view: 'pilot', rate: 1 }, labels: [],
    b: `<p>The runway is right there. It grows in the window, and the closer it comes, the easier landing seems. This is <b>plan continuation bias</b>.</p>
<ul><li>About 3 to 4 % of approaches are unstable. Of those only about <b>3 %</b> end in a go-around, the other <b>97 %</b> are flown to a landing.</li><li>The Flight Safety Foundation estimates that 83 % of runway excursions could have been avoided by the decision to go around.</li><li>What helps: brief the go-around, call deviations early, and both pilots may call "go around".</li></ul>`,
    acts: [['ga:0|from:h500,-4', 'Watch it grow'], ['ga:300|from:ga,-6', 'Break off at 300 ft'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'Either pilot may call for a go-around, and the call is followed first and discussed later. Fatigue, delay and the visible runway make continuing attractive.',
    q: { q: 'The first officer calls "go around". The commander, who is flying, feels able to land. What should happen?', a: ['The go-around is flown', 'The commander decides after touchdown', 'The first officer takes the controls at once', 'They continue to 200 ft and compare'], c: 0, why: 'The call is always followed. In Yogyakarta in 2007 it was ignored.' } },
  { t: 'Nothing in sight at minimums', s: 'Stable, and still a go-around',
    set: { scn: 'fog', ga: 200, da: true, from: ['ga', -14], view: 'pilot', rate: 1 }, labels: ['DA 1,600 ft'],
    b: `<p>Everything is stable, but the cloud base is only 120 ft above the runway. The decision altitude is 1,600 ft, 200 ft above the threshold. No visual reference there means: <b>go around at once</b>.</p>
<ul><li>The aircraft sinks a little below the DA while it changes to a climb. Lowest height here: <b><span data-v="gamin"></span></b>.</li><li>That is planned for. The height loss is part of the minimum of a precision approach.</li><li>An <b>MDA</b> is different: you must not sink below it at all.</li></ul>`,
    acts: [['ga:200|from:ga,-14', 'At the DA'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'DA/DH: the go-around starts there, and a small sink below it is accounted for. MDA/MDH: no descent below it without visual reference.',
    q: { q: 'ILS CAT I with DA 1,600 ft. When does the go-around start if nothing is in sight?', a: ['At 1,600 ft at the latest', '50 ft above 1,600 ft in every case', 'At the threshold', 'At 1,550 ft'], c: 0, why: 'The decision is made at the DA. The minimum already contains the height loss of the manoeuvre.' } },
  { t: 'How late can you still go?', s: 'Until the thrust reversers',
    set: { scn: 'block', ga: 20, from: ['ga', -7], view: 'chase', rate: 1 }, labels: ['On the runway'],
    b: `<p>An aircraft is still on the runway. A go-around is possible from any height, even in the flare. From 20 ft the lowest point is <b><span data-v="gamin"></span></b> above the runway. From 5 ft: the wheels touch briefly.</p>
<ul><li>A short touch is no accident. Keep TOGA, keep the pitch and fly.</li><li>The end of all go-arounds is the selection of <b>reverse thrust</b>. After that the aircraft must stop.</li></ul>`,
    acts: [['ga:100|from:ga,-6', '100 ft'], ['ga:50|from:ga,-6', '50 ft'], ['ga:20|from:ga,-7', '20 ft'], ['ga:5|from:ga,-8', '5 ft'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Go-around or rejected landing is possible until the thrust reversers are selected. Below the DA the published obstacle clearance is no longer assured, so an escape route belongs in the briefing.',
    q: { q: 'After touchdown the reversers are open. A vehicle appears at the far end. What now?', a: ['Stop with full braking', 'Stow the reversers and go around', 'Take off again without flaps', 'Set TOGA with one engine'], c: 0, why: 'Once reverse thrust has been selected, a full stop is mandatory.' } },

  { g: 'Going around' },
  { t: 'The first ten seconds', s: 'Thrust, pitch, flaps, gear',
    set: { scn: 'good', ga: 200, from: ['ga', -4], view: 'chase', rate: 0.5 }, labels: [],
    b: `<p>Watch at half speed. The order is always the same, and every step has its reason.</p>
<ul><li><b>TOGA and rotate</b> to about 15°: from sinking to climbing.</li><li><b>Flaps one step up</b>: less drag, nearly the same lift.</li><li><b>Positive climb, gear up</b>: only when the aircraft surely climbs.</li><li>The display must read <b>MAN TOGA, SRS, GA TRK</b> or <b>NAV</b>.</li><li>Time to 400 ft above the start: <b><span data-v="t400"></span></b>.</li></ul>`,
    acts: [['from:ga,-4', 'Again'], ['rate:0.5', 'Half speed'], ['rate:1', 'Real time'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:lev', 'Levers'], ['view:side', 'Side']],
    x: 'Order: go-around thrust and pitch at the same time, flaps one step, positive climb, gear up. Then check the flight modes and follow the missed approach track.',
    q: { q: 'In which order does the crew act in a go-around?', a: ['Thrust and pitch, flaps one step, positive climb, gear up', 'Gear up, flaps to 0, thrust, pitch', 'Flaps one step, gear up, then thrust', 'Turn, thrust, gear up, pitch'], c: 0, why: 'First energy and attitude, then drag.' } },
  { t: 'All the way forward', s: 'A lever that stops short',
    set: { scn: 'good', ga: 200, stop: true, cmp: 'norm', from: ['ga', -4], view: 'lev', rate: 1 }, labels: ['TOGA at once', 'Lever stopped short'],
    b: `<p>In an Airbus the go-around modes engage only when the levers reach the <b>TOGA</b> stop. Here the pilot pushes, but not far enough. The display still reads SPEED, G/S, LOC, and the aircraft keeps following the glide path down.</p>
<ul><li>This crew notices it after 8 seconds and loses <b><span data-v="loss"></span></b>.</li><li>Done right it is <b><span data-v="lossn"></span></b>.</li><li>Is so much thrust too much? First TOGA, then back to the climb detent.</li></ul>`,
    acts: [['stop:1|from:ga,-4', 'Stops short'], ['stop:0|from:ga,-4', 'Full forward'], ['view:lev', 'Levers'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'Read the flight mode annunciator aloud after every mode change. The lever position alone proves nothing.',
    q: { q: 'After "go around" the display still shows SPEED, G/S, LOC. What does it mean?', a: ['The go-around modes are not engaged, the aircraft still follows the ILS', 'The go-around is complete', 'The localizer has failed', 'The autopilot will climb at the threshold'], c: 0, why: 'The levers did not reach TOGA. Push them to the stop.' } },
  { t: 'Height loss', s: 'An aircraft cannot turn around on the spot',
    set: { scn: 'good', ga: 100, from: ['ga', -4], view: 'side', rate: 0.5 }, labels: [],
    b: `<p>At the call the A321neo sinks at more than 700 ft/min and weighs 75 tonnes. Until thrust and lift build up it keeps sinking. Now it loses <b><span data-v="loss"></span></b>.</p>
<ul><li>Four seconds of hesitation: <b>Late thrust</b> shows how much that adds.</li><li>From an approach with idle thrust and low speed it takes far more height: compare <b>Slow, idle</b>.</li></ul>`,
    acts: [['scn:good|late:0|ga:100|from:ga,-4', 'Normal'], ['scn:good|late:4|ga:200|from:ga,-4', 'Late thrust'], ['scn:slow|late:0|ga:500|from:ga,-4', 'Slow, idle'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Height loss depends on sink rate, thrust at the start, speed and reaction time. A stabilised approach keeps all four small.',
    q: { q: 'What makes the height loss in a go-around larger?', a: ['Idle thrust and a high sink rate at the start', 'A headwind', 'A long runway', 'A higher decision altitude'], c: 0, why: 'The engines spool up slowly and more downward motion must be stopped.' } },
  { t: 'Pitch: about 15 degrees', s: 'Not 25 and not 7',
    set: { scn: 'good', ga: 200, pit: 25, cmp: 'norm', from: ['ga', -3], view: 'side', rate: 1 }, labels: ['15° and SRS', 'Other pitch'],
    b: `<p>Thrust alone is not enough, the nose sets the climb. The white aircraft holds <b><span data-v="pit"></span></b>, the blue one 15° and then follows the flight director (SRS).</p>
<ul><li><b>25°</b>: climbs steeply, but the speed falls to <b><span data-v="v25"></span></b>.</li><li><b>7°</b>: the speed runs away towards the flap limit and the climb comes late.</li><li>Passengers and pilots feel strong thrust and low weight. Trust the attitude indicator.</li></ul>`,
    acts: [['pit:25|from:ga,-3', '25°'], ['pit:7|from:ga,-3', '7°'], ['pit:0|from:ga,-3', '15° and SRS'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'A320 family: about 15° with all engines, about 12.5° with one engine out. Then follow the flight director.',
    q: { q: 'What happens if you hold a far too high pitch in a go-around?', a: ['The speed falls towards the stall', 'The flaps retract by themselves', 'The climb stays constant', 'The gear cannot retract'], c: 0, why: 'The aircraft trades speed for height until nothing is left to trade.' } },
  { t: 'Flaps: one step only', s: 'Drag goes, lift must stay',
    set: { scn: 'good', ga: 200, flp: 'zero', cmp: 'norm', from: ['ga', -3], view: 'side', rate: 1 }, labels: ['One step', 'Other flaps'],
    b: `<p>Landing flaps make a lot of drag. One step up frees climb performance and costs little lift. Here a hurried hand puts the lever to <b>zero</b>: at approach speed the clean wing has no reserve left.</p>
<ul><li>Climb now: <b><span data-v="grad"></span></b>, by the book <b><span data-v="g2e"></span></b>. The wing <b><span data-v="prot"></span></b>.</li><li>Clean minimum speed is about 196 kt, the aircraft flies at about 145 kt.</li><li>Climb gradient settled: FULL <b><span data-v="gF"></span></b>, one step up <b><span data-v="g3"></span></b> (both engines, gear down).</li></ul>`,
    acts: [['flp:zero|from:ga,-3', 'Straight to 0'], ['flp:one|from:ga,-3', 'One step'], ['flp:none|from:ga,-3', 'Left at FULL'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:lev', 'Levers']],
    x: 'Retract one step at once, the rest later on speed: each further step needs its own minimum speed.',
    q: { q: 'Why are the flaps not retracted fully at the start of a go-around?', a: ['The minimum speed of the clean wing is above the present speed', 'The hydraulics are too weak', 'The gear must come first', 'The flight director needs flaps'], c: 0, why: 'Without flaps the wing would stall at approach speed.' } },
  { t: 'One engine less', s: 'Half the thrust, a quarter of the climb',
    set: { scn: 'good', eng: 1, ga: 200, cmp: 'two', from: ['ga', -3], view: 'side', rate: 2 }, labels: ['Two engines', 'One engine'],
    b: `<p>With one engine out half of the thrust is gone, but the drag stays. The climb falls from about <b><span data-v="g2e"></span></b> to <b><span data-v="grad"></span></b>.</p>
<ul><li>Pitch only about <b>12.5°</b>, and rudder against the live engine.</li><li>Now drag counts: with FULL flaps and gear down only <b><span data-v="g1F"></span></b> would remain, one step up and gear up <b><span data-v="g1U"></span></b>.</li><li>Large aircraft must reach at least <b>2.1 %</b> with one of two engines out in the approach climb.</li></ul>`,
    acts: [['eng:1|gr:1|from:ga,-3', 'One engine'], ['eng:1|gr:0|from:ga,-3', 'Gear left down'], ['eng:2|gr:1|from:ga,-3', 'Two engines'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'Approach climb, one engine out: 2.1 % (two engines), 2.4 % (three), 2.7 % (four). Landing climb, all engines, landing configuration: 3.2 %.',
    q: { q: 'Which gradient must a twin reach in the approach climb with one engine inoperative?', a: ['2.1 %', '3.2 %', '2.4 %', '1.2 %'], c: 0, why: '2.1 % for two, 2.4 % for three and 2.7 % for four engines.' } },
  { t: 'The false climb', s: 'When the body says "too steep"',
    set: { scn: 'good', ga: 400, pit: 9, push: 9, felt: true, cmp: 'norm', night: true, from: ['ga', 1], view: 'chase', rate: 1 }, labels: ['Follows the display', 'Follows the feeling'],
    b: `<p>TOGA with a light aircraft pushes you into the seat back. In the dark or in cloud the body cannot tell this from a nose that points far up. The red arrow is the force you feel. It suggests <b><span data-v="felt"></span></b>, the real pitch is <b><span data-v="pitch"></span></b>.</p>
<ul><li>The wrong reaction is to push. The aircraft accelerates more, and the illusion becomes stronger.</li><li>Lowest height after the push: <b><span data-v="low"></span></b>. This crew looks at the attitude indicator in time.</li><li>The name in the exam: <b>somatogravic illusion</b>.</li></ul>`,
    acts: [['pit:9|push:9|from:ga,1', 'Push'], ['pit:0|push:0|from:ga,1', 'Follow the display'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Linear acceleration feels like pitching up. Remedy: attitude indicator and flight director, and if there is excess thrust, bring the levers from TOGA to the climb detent.',
    q: { q: 'Night go-around without outside references. The nose feels far too high. What do you do?', a: ['Fly the pitch shown on the attitude indicator', 'Push until it feels level', 'Reduce to idle', 'Extend the flaps'], c: 0, why: 'The feeling comes from the acceleration. Only the instruments show the attitude.' } },

  { g: 'Missed approach' },
  { t: 'Three phases', s: 'Initial, intermediate, final',
    set: { scn: 'good', ga: 200, ois: true, tube: false, da: true, from: ['ga', -6], view: 'side', rate: 4 }, labels: ['Initial', 'Intermediate', 'Final', 'SOC'],
    b: `<p>The missed approach is a drawn procedure with a protected surface below it. The coloured band shows this surface. Aircraft height now: <b><span data-v="agl"></span></b>.</p>
<ul><li><b>Initial</b> (amber): from the missed approach point to the <b>SOC</b>, the start of climb. The crew is busy, no turns.</li><li><b>Intermediate</b> (orange): climbs straight on, turns of up to 15° at most, obstacle clearance 30 m.</li><li><b>Final</b> (violet): clearance 50 m, turns allowed, until the next approach, hold or route.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:top', 'Map'], ['from:ga,-6', 'Again']],
    x: 'Initial phase ends at the SOC. Intermediate phase: MOC 30 m (98 ft). Final phase: MOC 50 m (164 ft).',
    q: { q: 'In which phase of the missed approach are no turns planned?', a: ['Initial', 'Intermediate', 'Final', 'In none of them'], c: 0, why: 'Until the start of climb the crew needs its attention for thrust, pitch and configuration.' } },
  { t: '2.5 percent', s: 'What the chart takes for granted',
    set: { scn: 'good', eng: 1, ga: 200, ois: true, tube: false, from: ['ga', 4], view: 'side', rate: 4 }, labels: ['2.5 % surface', 'Final'],
    b: `<p>The surface rises with <b>2.5 %</b> unless the chart demands more. With two engines this is easy. With one engine this A321neo climbs at <b><span data-v="grad"></span></b> after the go-around.</p>
<ul><li>2.5 % is about 150 ft per NM. At 150 kt groundspeed: 2.5 × 150 ≈ <b>375 ft/min</b>.</li><li>In the mountains charts ask for 4 or 5 %. If the aircraft cannot do that, a higher minimum applies.</li><li>Hot day, high aerodrome, heavy aircraft: check <b>before</b> the approach.</li></ul>`,
    acts: [['eng:1|from:ga,4', 'One engine'], ['eng:2|from:ga,4', 'Two engines'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Standard missed approach gradient: 2.5 %. Rate of climb (ft/min) ≈ gradient (%) × groundspeed (kt). A higher gradient is stated on the chart.',
    q: { q: 'The chart asks for 4 % in the missed approach. Groundspeed 160 kt. Which rate of climb do you need?', a: ['About 650 ft/min', 'About 400 ft/min', 'About 1,300 ft/min', 'About 160 ft/min'], c: 0, why: '4 × 160 = 640 ft/min.' } },
  { t: 'Going early, turning late', s: 'Only the drawn track is protected',
    set: { scn: 'rush', ga: 1000, turn: true, ois: true, tube: false, from: ['ga', -5], view: 'top', rate: 4 }, labels: ['Missed approach track', 'MAPt'],
    b: `<p>This crew goes around early, at 1,000 ft, and turns right at once. The dashed line is the published missed approach. The protected area begins at the missed approach point (<b>MAPt</b>), not where the crew happens to break off.</p>
<ul><li>Climb straight away, but fly on <b>over the MAPt</b> before the turn, unless ATC says otherwise.</li><li>Watch the level-off: from a high start the missed approach altitude of 4,000 ft comes quickly.</li></ul>`,
    acts: [['turn:1|from:ga,-5', 'Turns early'], ['turn:0|from:ga,-5', 'Flies to the MAPt'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Missed approach started before the MAPt: proceed to the MAPt first, then follow the procedure. This does not stop you from climbing at once.',
    q: { q: 'You go around 3 NM before the MAPt. The procedure has a right turn at the MAPt. What do you do?', a: ['Climb and turn right only after the MAPt', 'Turn right at once', 'Hold the height until the MAPt', 'Turn left to stay clear'], c: 0, why: 'Obstacle protection for the turn starts at the MAPt.' } },
  { t: 'After the go-around', s: 'Clean up, think, then try again',
    set: { scn: 'good', ga: 200, ois: true, tube: false, from: ['clb', -8], view: 'chase', rate: 2 }, labels: [],
    b: `<p>At 1,500 ft above the aerodrome the levers come back to climb, the nose goes down a little and the speed rises: now <b><span data-v="spd"></span></b>. Flaps follow step by step, and the aircraft levels at 4,000 ft.</p>
<ul><li>Why did we go around? Only try again if the reason is gone.</li><li>Is there fuel for a second approach <b>and</b> the alternate?</li><li>Many operators allow two attempts. After that the crew diverts unless the weather has clearly improved.</li><li>Report it. A go-around is normal flying, never a failure.</li></ul>`,
    acts: [['from:clb,-8', 'Acceleration'], ['from:alt,-10', 'Level-off'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Brief the go-around before every approach: who does what, pitch, thrust, track, altitude and the plan afterwards.',
    q: { q: 'When does the crew prepare a go-around?', a: ['In the approach briefing, before every approach', 'After the go-around call', 'Only in IMC', 'Only when the runway is short'], c: 0, why: 'Go-arounds are rare, so nobody has much routine. The briefing makes up for it.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'stabilised', open: setupLesson, act, isActive: lesActive, after: (k, st) => { lesAfter(); if (st === 'Watch' && k < 7 && document.body.classList.contains('ar-fk-nov')) { const b = $('[data-fk=vals]'); if (b) b.click(); } } }); }
const gtxt = (F, h) => { const f = gate(F, h); return f === null ? 'not reached' : f.length ? 'not stable (' + f.map(c => c.n.toLowerCase()).join(', ') + ')' : 'stable'; };
const pct = v => v.toFixed(v < 10 ? 1 : 0) + ' %';
let contK = '', contF = null;
const contFlight = () => { const o = oOf(), k = JSON.stringify(o); if (k !== contK) { contK = k; contF = fly(o, null); } return contF; };   // dieselbe Situation ohne Durchstarten
const V25 = Math.round(goRes(fly({}, { agl: 200, pitch: 25 })).vmin), GOODL = landing(fly({}, null));
function lesVal(k) {
  const a = S.ac, o = FL.o, r = FL.P.ga !== undefined ? goRes(FL) : null;
  switch (k) {
    case 'ok': return a.ga ? 'none' : checks(a, o).filter(c => c.ok).length + '';
    case 'g1000': return gtxt(contFlight(), 1000); case 'g500': return gtxt(contFlight(), 500);
    case 'lcd': return checks(a, o)[1].v + (Math.abs(locDots(a)) < 0.05 ? '' : ' of course'); case 'bank': return Math.round(Math.abs(a.bank)) + '°';
    case 'gs': return Math.round(a.gs) + ' kt'; case 'vs': return fmt(Math.round(-a.vs / 10) * 10) + ' ft/min'; case 'spd': return Math.round(a.kt) + ' kt'; case 'n1': return Math.round(a.n1 * 100) + ' %';
    case 'ldkt': return landing(contFlight()).kt + ' kt'; case 'td': return fmt(landing(contFlight()).td) + ' m'; case 'left': return leftTxt(landing(contFlight()).left); case 'leftgood': return fmt(GOODL.left) + ' m';
    case 'gamin': return r ? (r.touch ? '0 ft, the wheels touch' : fmt(r.min) + ' ft') : 'not flown'; case 'loss': return r ? fmt(r.loss) + ' ft' : 'nothing'; case 'lossn': return FG && FG.P.ga !== undefined ? fmt(goRes(FG).loss) + ' ft' : fmt(goRes(REF).loss) + ' ft';
    case 't400': return r && r.t400 ? Math.round(r.t400) + ' s' : 'not reached'; case 'pit': return S.pit ? S.pit + '°' : '15° too'; case 'v25': return V25 + ' kt'; case 'vmin': return r ? Math.round(r.vmin) + ' kt' : ''; case 'amax': return r ? Math.round(r.amax) + '°' : '';
    case 'prot': return FL.P.prot !== undefined ? 'reaches its largest angle of attack' : 'keeps a reserve'; case 'grad': return r ? pct(r.grad) : ''; case 'g2e': return pct(goRes(REF).grad);
    case 'gF': return pct(gradient(5, 1, 2, 145)); case 'g3': return pct(gradient(4, 1, 2, 145)); case 'g1F': return pct(gradient(5, 1, 1, 145)); case 'g1U': return pct(gradient(4, 0, 1, 145));
    case 'felt': return Math.max(-20, Math.round(a.pitch - a.gam + feltPitch())) + '°'; case 'pitch': return Math.round(a.pitch) + '°'; case 'low': return S.push && r ? fmt(Math.max(0, lowAfter())) + ' ft' : 'no push, no dive';
    case 'agl': return fmt(Math.round((a.ft - THR_FT) / 10) * 10) + ' ft';
  }
  return '';
}
const leftTxt = v => (v >= 0 ? fmt(v) + ' m' : 'none, ' + fmt(-v) + ' m over');
function lowAfter() { const t = FL.P.push; return t === undefined ? 0 : Math.min(...FL.S.filter(r => r.t > t + 4).map(r => r.ft)) - THR_FT; }
function lesAfter() { if (!FL || !S.ac) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; quizOff(); trainOff(); Object.assign(S, DEF); const nt = !!s.night;
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  setNight(nt); startAt(...(s.from || ['go', 0])); go(s.view || 'over'); syncUi();
}
function setNight(n) { if (S.night === n) return; S.night = n; applyTheme(); }
// Startpunkt: Marke plus Sekunden. Marken stehen in FL.P
function startAt(ph, dt) {
  S.from = [ph, dt || 0]; callT = 0; S.hold = 0; if (S.mode === 'drill') return;
  flight(); const p = FL.P[ph] === undefined ? 0 : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t; acUpdate(); placeAc(-1);
}
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view und from haben eigene Regeln, ga:0 heisst kein Durchstarten
const NUM = { eng: 1, pit: 1, late: 1, push: 1, gt: 1, rate: 1 }, BOOL = { gr: 1, stop: 1, turn: 1, imc: 1, ois: 1, tube: 1, felt: 1, da: 1 };
const valOf = (k, v) => (k === 'ga' ? (+v || null) : NUM[k] ? +v : BOOL[k] ? v === '1' : v);
const REFLY = ['scn', 'eng', 'ga', 'pit', 'flp', 'gr', 'late', 'stop', 'push', 'turn', 'cmp'];
function act(code) {
  let re = false, vw = null, fr = null;
  for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; } else { S[k] = valOf(k, v); if (k === 'scn') S.cu = null; if (REFLY.includes(k)) re = true; } }
  if (vw && !fr && !re && !code.includes('|')) { go(vw); S.play = true; syncUi(); return; }
  if (fr) startAt(...fr); else if (re) startAt(...S.from); if (vw || fr || re) go(vw || S.view); S.play = true; syncUi();
}
function lesActive(code) { const L = code.split('|'); return L.every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'from') return L.length > 1; return S[k] === valOf(k, v); }); }
