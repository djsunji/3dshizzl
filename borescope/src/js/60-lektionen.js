// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Zustand und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 021 (Triebwerk, Überwachung). Gerissene Fan-Schaufel: blade-off/. Kriechen und Kühlung: turbinenschaufeln/. Asche: vulkanasche/.
const LESSONS = [
  { g: 'Why look inside?' },
  { t: 'No fixed date', s: 'Maintenance on condition', labels: ['Probe', 'Compressor', 'HP turbine'],
    set: { mode: 'eng', view: 'all', fl: 0 },
    b: `<p>Taking this engine apart costs millions. So nobody does it just because a date has come.</p>
<ul><li>The engine stays on the wing as long as its <b>condition</b> is good. This is called <b>on-condition maintenance</b>.</li><li>But the parts that wear most are deep inside.</li><li>A <b>borescope</b> solves this: a camera on a thin hose goes in through a small hole. Nothing has to be taken apart.</li><li>A few parts do have a fixed life. Discs, for example, are replaced after a set number of flights.</li></ul>`,
    acts: [['view:all', 'Whole core'], ['view:hot', 'Hot section'], ['view:cold', 'Compressor']],
    x: 'On-condition maintenance: a part stays in service as long as inspections and monitoring show that it is within limits. Life-limited parts such as discs are removed after a fixed number of cycles.',
    q: { q: 'What does on-condition maintenance of an engine mean?', a: ['It stays on the wing as long as checks show that it is within limits', 'It is overhauled after a fixed number of flying hours', 'It is only looked at after a failure', 'The crew decides before each flight if it needs an overhaul'], c: 0, why: 'Regular checks and data replace the fixed overhaul date.' } },
  { t: 'Small doors in the casing', s: 'Borescope ports', labels: ['Port', 'Compressor', 'Combustor'],
    set: { mode: 'eng', view: 'cold', fl: 0 },
    b: `<p>The turquoise plugs are <b>borescope ports</b>. For an inspection the mechanic unscrews one and pushes the probe in.</p>
<ul><li>A modern engine has <b>one port for each stage</b> of the compressor and of the low-pressure turbine.</li><li>For the combustor and the first turbine stage the hole of an <b>igniter</b> or a <b>fuel nozzle</b> can be used.</li><li>Here all ports are in one line, so that you can see them in the cut.</li><li>Every plug must go back in. A missing one lets hot gas or air blow out.</li></ul>`,
    acts: [['view:cold', 'Compressor'], ['view:hot', 'Hot section'], ['view:all', 'Whole core']],
    x: 'Borescope ports are openings in the engine casings, closed by plugs in service. They allow a visual inspection of compressor, combustion chamber and turbine without dismantling the engine.',
    q: { q: 'What are borescope ports for?', a: ['For looking inside the engine without taking it apart', 'For draining oil from the bearings', 'For bleeding air during the start', 'For measuring the fuel flow'], c: 0, why: 'The probe with the camera goes in through these holes.' } },
  { t: 'Once around the engine', s: 'What the crew can see', labels: ['Nick', 'Spinner'],
    set: { mode: 'fan', view: 'nick', wd: 1 },
    b: `<p>No tools are needed for the first look. On the walk-around you see the <b>fan</b> from the front.</p>
<ul><li>Look at the <b>leading edges</b>. Here one blade has a <b>nick</b>.</li><li>Small nicks are hard to see from the ground. A torch helps.</li><li>A stone, a screw or ice can do this. Such damage is called <b>FOD</b>, foreign object damage.</li><li>You do not decide if it is allowed. You report it, and a mechanic measures it.</li></ul>`,
    acts: [['view:front', 'From the front'], ['view:nick', 'Close to the nick'], ['wd:0', 'Clean fan'], ['wd:1', 'With the nick']],
    x: 'On the pre-flight walk-around check the intake and the fan for foreign objects, damage and ice. Any damage found must be reported and assessed by maintenance before the flight.',
    q: { q: 'You find a nick in a fan blade on the walk-around. What do you do?', a: ['Report it and let maintenance assess it before the flight', 'File the edge smooth yourself', 'Fly, and write it down after landing', 'Ignore it if the engine started normally yesterday'], c: 0, why: 'Only maintenance can compare the damage with the limits in the manual.' } },
  { t: 'Oil and metal', s: 'Under the cowl and in the tailpipe', labels: ['Oil streak', 'Metal specks'],
    set: { mode: 'fan', view: 'tail', wd: 1 },
    b: `<p>Now look into the back of the engine. There are shiny <b>metal specks</b> in the tailpipe.</p>
<ul><li>They come from inside. Something has <b>broken or rubbed</b> further forward. This engine must not fly.</li><li>Go under the cowl: a fresh <b>oil streak</b> with drops. A little fluid at the drain can be normal, a trail like this is not.</li><li>A fan that turns freely in the wind is normal. If it does not turn, or scrapes, report it.</li></ul>`,
    acts: [['view:tail', 'Tailpipe'], ['view:under', 'Under the cowl'], ['view:front', 'From the front'], ['wd:0', 'Clean engine']],
    x: 'Metal particles in the exhaust are a sign of internal damage. They call for an internal inspection before the next flight.',
    q: { q: 'What do metal particles in the tailpipe point to?', a: ['Damage inside the engine', 'Normal wear of the paint', 'Too much oil in the tank', 'Dust from the runway'], c: 0, why: 'Pieces of blades or seals leave the engine at the back.' } },
  { g: 'The borescope' },
  { t: 'A camera on a hose', s: 'The tip, cut open', labels: ['Lens', 'Camera chip', 'Lights'],
    set: { mode: 'tip', view: 'head', tp: 'fwd', bend: 0 },
    b: `<p>This is the tip of a borescope, very large. The real one is about <b>6 mm</b> thick.</p>
<ul><li>In front are the <b>lens</b> and small <b>lights</b>. It is completely dark in the engine.</li><li>Behind the lens sits a <b>camera chip</b>. It sends the picture through the hose to a screen.</li><li>The hose is a few metres long and covered with a tough metal <b>braid</b>, because it slides over sharp blades.</li><li>The tip stands only about <b>100 °C</b>. So the engine must cool down first.</li></ul>`,
    acts: [['view:head', 'Head'], ['view:all', 'Whole tip'], ['view:joint', 'Joint']],
    x: 'A borescope is an optical instrument for inspecting the inside of an engine through small openings. The engine must be shut down and cooled.',
    q: { q: 'Why must an engine cool down before a borescope inspection?', a: ['The heat would destroy the probe', 'The blades are invisible when they are hot', 'The oil would run out of the ports', 'The fan cannot be stopped before'], c: 0, why: 'The camera at the tip stands only about 100 °C.' } },
  { t: 'Four wires', s: 'How the tip bends', labels: ['Pull wires', 'Joint rings'],
    set: { mode: 'tip', view: 'all', tp: 'fwd', bend: 100 },
    b: `<p>Behind the head is a joint of many small rings. <b>Four wires</b> run through it.</p>
<ul><li>Pull the upper wire and the tip bends <b>up</b>. Pull the lower one and it bends <b>down</b>. The other two do left and right.</li><li>The tip can bend by about <b>160°</b>. It can almost look back at itself.</li><li>Never pull the probe out while it is bent. It can hook onto a blade and get stuck.</li></ul>`,
    acts: [['bend:0', 'Straight'], ['bend:90', '90°'], ['bend:160', '160°'], ['view:joint', 'Joint']],
    x: 'Flexible borescopes have a steerable tip. Before the probe is withdrawn, or the rotor is turned, its position must be checked so that it does not get caught.',
    q: { q: 'What must you do before pulling the probe out?', a: ['Straighten the tip', 'Bend the tip fully', 'Turn the rotor faster', 'Start the engine'], c: 0, why: 'A bent tip can hook onto blades and get stuck.' } },
  { t: 'Forward or sideways', s: 'Heads you can change', labels: ['Mirror', 'Lens'],
    set: { mode: 'tip', view: 'head', tp: 'side', bend: 0 },
    b: `<p>This head looks <b>sideways</b>. A mirror turns the view by 90°.</p>
<ul><li>With the <b>forward</b> head you find your way and look at the row ahead.</li><li>With the <b>side</b> head you look at a wall or a blade right next to the probe.</li><li>The heads are screwed on. The mechanic counts them before and after. A lost head in the engine would itself be a foreign object.</li></ul>`,
    acts: [['tp:fwd', 'Forward'], ['tp:side', 'Sideways'], ['tp:stereo', 'Two lenses'], ['view:head', 'Head']],
    x: 'Tools and parts left in an engine are a source of foreign object damage. All tools are counted before and after the work.',
    q: { q: 'Why does the mechanic count tools and probe heads after an inspection?', a: ['A forgotten part would damage the engine', 'To work out the price of the job', 'To balance the rotor', 'Because the heads become radioactive'], c: 0, why: 'A lost part is a foreign object in the air stream.' } },
  { t: 'Into the engine', s: 'Push the probe in', labels: ['Probe', 'Port', 'Tip'],
    set: { mode: 'ins', view: 'where', zone: 'hpc', dep: 30, turn: 3 },
    b: `<p>The probe goes into the high-pressure compressor. The large picture shows <b>where</b> it is, the small one what the <b>camera</b> sees.</p>
<ul><li>Push it in with the slider. First you see only the walls of the port.</li><li>Then the tip comes out between two <b>stator vanes</b>. Behind them stands a row of <b>rotor blades</b>.</li><li>Tap the small picture to swap the two.</li></ul>`,
    acts: [['dep:0', 'Outside'], ['dep:86', 'In the port'], ['dep:100', 'All the way in'], ['view:cam', 'Camera picture'], ['view:where', 'Where it is']],
    x: 'A borescope inspection shows the condition of blades, vanes and the combustion chamber with the engine installed on the aircraft.',
    q: { q: 'What is the great advantage of a borescope inspection?', a: ['The engine can stay on the wing and in one piece', 'It repairs cracks by itself', 'It can be done during the flight', 'It replaces all engine instruments'], c: 0, why: 'The probe needs only a small opening.' } },
  { t: 'Turn the core', s: 'One port sees the whole row', labels: ['Turning tool', 'Accessory gearbox'],
    set: { mode: 'ins', view: 'turn', zone: 'hpc', dep: 100, turn: 3, run: 1 },
    b: `<p>The probe stays still. The <b>rotor</b> is turned past it, blade after blade.</p>
<ul><li>The high-pressure rotor cannot be reached from outside. It is turned through the <b>accessory gearbox</b>, which is connected to it by shafts.</li><li>There is a small socket on the gearbox for a <b>turning tool</b>, by hand or with a motor.</li><li>The low-pressure rotor is easier: just turn the <b>fan</b> by hand.</li><li>Before turning, both people make sure that the probe is not in the way.</li></ul>`,
    acts: [['run:1', 'Turn slowly'], ['run:0', 'Stop'], ['view:turn', 'Turning tool'], ['view:cam', 'Camera picture']],
    x: 'The accessory gearbox is driven by the high-pressure spool (N2). For inspections the high-pressure rotor can be turned by hand through a drive pad on the accessory gearbox. The low-pressure rotor is turned at the fan.',
    q: { q: 'How is the high-pressure rotor turned for an inspection?', a: ['Through a drive on the accessory gearbox', 'By turning the fan by hand', 'By blowing into the tailpipe', 'By running the engine at idle'], c: 0, why: 'The gearbox is mechanically connected to the N2 shaft. The fan belongs to N1.' } },
  { t: 'Count the blades', s: 'So that none is missed', labels: ['Rotor blade', 'Stator vane'],
    set: { mode: 'ins', view: 'cam', zone: 'hpc', dep: 100, turn: 0, run: 1 },
    b: `<p>This stage has <b>50 blades</b>. They all look the same, and every one must be looked at.</p>
<ul><li>The mechanic starts at a known blade and <b>counts</b>. The ring in the chart fills up with the blades you have seen.</li><li>Each finding gets the number of its blade. Next time the same blade can be found again.</li><li>Look at the edge, the tip and the root.</li></ul>
<canvas class="chart" data-ch width="640" height="400"></canvas>`,
    acts: [['run:1', 'Turn slowly'], ['run:0', 'Stop'], ['turn:11', 'Blade 12'], ['turn:20', 'Blade 21']],
    x: 'Findings are recorded with the stage and the blade number, so that the damage can be compared at the next inspection.',
    q: { q: 'Why is the number of a damaged blade written down?', a: ['To find it again and see if the damage grows', 'To order all blades of this number', 'To calculate the thrust', 'Because odd numbers are allowed to be damaged'], c: 0, why: 'Damage within limits may stay, but it must be checked again.' } },
  { g: 'What the camera finds' },
  { t: 'A nick in the compressor', s: 'Something hard flew through', labels: ['Nick'],
    set: { mode: 'ins', view: 'cam', zone: 'hpc', dep: 100, turn: 11, tell: 1 },
    b: `<p>Blade 12. The shiny notch in the leading edge is a <b>nick</b>. Bare metal shines, so it is fresh.</p>
<ul><li>A stone or a small part hit the edge here.</li><li>The air flow suffers a little. The real danger is a <b>crack</b> that starts in the sharp notch.</li><li>If a piece breaks off, it hits all the stages behind it.</li><li>Look at the neighbours too. A foreign object rarely hits only one blade.</li></ul>`,
    acts: [['turn:11', 'Blade 12'], ['turn:12', 'Next blade'], ['turn:36', 'Bent tip'], ['view:where', 'Where it is']],
    x: 'FOD: foreign object damage. DOD: domestic object damage, caused by parts of the engine itself. Nicks on compressor blades raise the stress locally and can start fatigue cracks.',
    q: { q: 'Why is a small nick in a compressor blade dangerous?', a: ['A fatigue crack can start there', 'It makes the blade much heavier', 'It lets fuel into the compressor', 'It cools the blade too much'], c: 0, why: 'Stress is concentrated in the sharp notch, and each cycle strains it again.' } },
  { t: 'A bent tip', s: 'Blade 37', labels: ['Bent tip'],
    set: { mode: 'ins', view: 'cam', zone: 'hpc', dep: 100, turn: 36, tell: 1, pit: 14 },
    b: `<p>The corner of this blade is <b>bent over</b>. Compare it with the straight blades next to it.</p>
<ul><li>A soft object such as a <b>bird</b> or a lump of ice bends metal. A hard one cuts it.</li><li>A bent tip disturbs the flow. The compressor comes closer to a <b>stall</b>.</li><li>The kink may already hide a crack.</li></ul>`,
    acts: [['turn:36', 'Blade 37'], ['turn:35', 'Healthy blade'], ['pit:14', 'Look at the tip'], ['pit:-14', 'Look at the root']],
    x: 'Damaged compressor blades disturb the flow and reduce the surge margin. Signs in the cockpit can be vibration, a higher EGT or a compressor stall.',
    q: { q: 'What can bent compressor blades lead to?', a: ['A compressor stall', 'A lower fuel temperature', 'A higher surge margin', 'More oil pressure'], c: 0, why: 'The flow separates earlier on damaged blades.' } },
  { t: 'Dirt or damage?', s: 'Blade 24', labels: ['Dirt', 'Nick'],
    set: { mode: 'ins', view: 'cam', zone: 'hpc', dep: 100, turn: 23, tell: 1 },
    b: `<p>A dark patch on blade 24. Is it a hole?</p>
<ul><li>No. The <b>edge is smooth</b>, and the patch does not shine. It is only dirt.</li><li>Move the light and the camera. A real notch changes its shadow, a stain does not.</li><li>Compare with blade 12. There the edge itself is missing.</li></ul>`,
    acts: [['turn:23', 'Dirt'], ['turn:11', 'Real nick'], ['lit:40', 'Less light'], ['lit:100', 'Normal light']],
    x: 'Dirt on compressor blades reduces efficiency and raises the EGT. A compressor wash can win back a part of the EGT margin.',
    q: { q: 'What does a dirty compressor do to the engine?', a: ['For the same thrust the EGT is higher', 'For the same thrust the EGT is lower', 'The N1 can no longer be read', 'The fuel freezes earlier'], c: 0, why: 'The compressor works less well, so the engine needs more fuel for the same thrust.' } },
  { t: 'Cracks in the combustor', s: 'Heating and cooling, flight after flight', labels: ['Crack', 'Burner'],
    set: { mode: 'ins', view: 'cam', zone: 'comb', dep: 100, yaw: 78, pit: 14, tell: 1 },
    b: `<p>You are in the combustion chamber. The wall is full of holes for cooling air. Between two large holes runs a <b>crack</b>.</p>
<ul><li>Here the rotor does not help, because nothing turns. You steer the <b>tip</b> all the way round.</li><li>The wall heats up and cools down on every flight. This strains the metal. It is called <b>thermal fatigue</b>.</li><li>Short cracks are often <b>allowed</b>. They are measured and checked again later.</li><li>It gets serious when cracks meet. Then a piece can fall out and hit the turbine.</li></ul>`,
    acts: [['yaw:78', 'Crack'], ['yaw:0', 'Burners'], ['yaw:180', 'Towards the turbine'], ['view:where', 'Where it is']],
    x: 'The combustion chamber suffers from thermal stress. Typical findings are cracks, distortion and burnt areas. Cracks within the limits of the maintenance manual can stay in service.',
    q: { q: 'What mainly causes cracks in the liner of a combustor?', a: ['Repeated heating and cooling', 'Bird strikes', 'High oil pressure', 'Low outside temperature in cruise'], c: 0, why: 'With each cycle the hot wall expands and shrinks again.' } },
  { t: 'A hole burnt through', s: 'When the flame touches the wall', labels: ['Burn-through', 'Soot'],
    set: { mode: 'ins', view: 'cam', zone: 'comb', dep: 100, yaw: -100, pit: -12, tell: 1 },
    b: `<p>The flame has <b>burnt a hole</b> in the wall. The edge is dark and eaten away.</p>
<ul><li>Often a <b>fuel nozzle</b> is to blame. If it sprays badly, the flame leans against the wall.</li><li>Look at the burners. One is black with <b>soot</b>. A little soot is normal, a thick crust is a reason to test the nozzle.</li><li>Behind the hole is the outer casing. Hot gas must never reach it.</li><li>This engine comes off the wing.</li></ul>`,
    acts: [['yaw:-100', 'Hole'], ['yaw:0', 'Sooty burner'], ['yaw:78', 'Crack']],
    x: 'A blocked or worn fuel nozzle gives a bad spray pattern. This causes hot streaks that can burn the liner and the turbine blades behind it.',
    q: { q: 'What can a fuel nozzle with a bad spray pattern cause?', a: ['Hot spots on the liner and on the turbine', 'Ice in the combustor', 'A higher bypass ratio', 'Lower oil consumption'], c: 0, why: 'The flame is no longer in the middle of the chamber.' } },
  { t: 'Lost ceramic', s: 'High-pressure turbine, blade 9', labels: ['Lost ceramic'],
    set: { mode: 'ins', view: 'cam', zone: 'hpt', dep: 100, turn: 8, tell: 1 },
    b: `<p>The probe has gone through the whole combustor and looks between two guide vanes at the <b>first turbine stage</b>.</p>
<ul><li>The small holes let out cooling air. The pale surface is a <b>ceramic coat</b> that keeps heat away.</li><li>On blade 9 a flake has broken off. You see dark metal.</li><li>The metal gets hotter there. The blade ages faster, but it does not break at once.</li><li>So the inspector measures the area and shortens the <b>interval</b> to the next look.</li></ul>`,
    acts: [['turn:8', 'Blade 9'], ['turn:9', 'Healthy blade'], ['turn:26', 'Burnt tip'], ['view:where', 'Where it is']],
    x: 'The first stage of the high-pressure turbine and its nozzle guide vanes meet the hottest gas. They are the first place to look in a hot section inspection.',
    q: { q: 'Which parts are looked at first in a hot section inspection?', a: ['Combustor, guide vanes and first turbine stage', 'Fan and spinner', 'Oil tank and gearbox', 'Low-pressure compressor'], c: 0, why: 'Heat does the most damage there.' } },
  { t: 'A burnt tip', s: 'Blade 27', labels: ['Burnt tip'],
    set: { mode: 'ins', view: 'cam', zone: 'hpt', dep: 100, turn: 26, tell: 1, pit: 10 },
    b: `<p>The tip of blade 27 is <b>gone</b>. The rest is dark and rough.</p>
<ul><li>Too much heat has eaten the metal away. This happens after an <b>overtemperature</b> or when cooling fails.</li><li>Now there is a large gap above the blade. Gas slips through without doing any work.</li><li>The engine burns more fuel for the same thrust, and the <b>EGT rises</b>.</li><li>This blade is beyond the limits.</li></ul>`,
    acts: [['turn:26', 'Blade 27'], ['turn:27', 'Healthy blade'], ['pit:10', 'Look at the tip'], ['yaw:0', 'Straight ahead']],
    x: 'If the EGT limit is exceeded, the event, the highest temperature and the time above the limit must be reported. Maintenance then decides on an inspection of the hot section.',
    q: { q: 'The EGT limit was exceeded during the start. What must be recorded?', a: ['The highest temperature and how long it lasted', 'Only the outside temperature', 'The fuel remaining after landing', 'Nothing, if the engine runs normally afterwards'], c: 0, why: 'Damage by heat depends on both temperature and time.' } },
  { t: 'Glass in the holes', s: 'Blade 45', labels: ['Blocked holes'],
    set: { mode: 'ins', view: 'cam', zone: 'hpt', dep: 100, turn: 44, tell: 1 },
    b: `<p>Blade 45 has a dark, <b>glassy crust</b>. The cooling holes underneath are closed.</p>
<ul><li>Sand, dust or <b>volcanic ash</b> melts in the hot gas, sticks to the blade and turns into glass.</li><li>Without cooling air this place overheats.</li><li>The crew may notice nothing. Only the camera shows it.</li><li>Engines that fly in dusty regions are inspected more often.</li></ul>`,
    acts: [['turn:44', 'Blade 45'], ['turn:43', 'Healthy blade'], ['zone:hpt', 'HP turbine'], ['view:where', 'Where it is']],
    x: 'Volcanic ash melts in the combustor and solidifies as glass on the turbine guide vanes and blades. After an ash encounter an internal inspection is required.',
    q: { q: 'What does volcanic ash do in the high-pressure turbine?', a: ['It melts, sticks and blocks cooling holes', 'It cleans the blades', 'It cools the gas', 'It passes through without a trace'], c: 0, why: 'The gas is hot enough to melt the ash.' } },
  { t: 'Metal from upstream', s: 'Low-pressure turbine, blade 20', labels: ['Metal splashes', 'Dented edge'],
    set: { mode: 'ins', view: 'cam', zone: 'lpt', dep: 100, turn: 19, tell: 1 },
    b: `<p>Silver <b>splashes</b> on a blade of the low-pressure turbine. The blade itself is fine.</p>
<ul><li>The metal is not from here. It melted <b>further forward</b> and froze on this blade.</li><li>So the search goes back upstream: which part is missing there?</li><li>Blade 58 has a <b>dented edge</b>. A solid piece of the engine hit it. This is <b>DOD</b>, domestic object damage.</li></ul>`,
    acts: [['turn:19', 'Splashes'], ['turn:57', 'Dented edge'], ['turn:18', 'Healthy blade'], ['view:where', 'Where it is']],
    x: 'Metal deposits on turbine parts show that something upstream has melted, rubbed or broken. The source must be found before the engine flies again.',
    q: { q: 'What do metal splashes on low-pressure turbine blades tell you?', a: ['There is damage further forward in the engine', 'The low-pressure turbine is too cold', 'The blades were painted', 'The fuel contained water'], c: 0, why: 'The gas carries molten metal backwards.' } },
  { g: 'How bad is it?' },
  { t: 'One picture cannot measure', s: 'Near and small, or far and big?', labels: ['Nick'],
    set: { mode: 'tip', view: 'meas', tp: 'fwd', ms: 1, dist: 15 },
    b: `<p>You have found a nick. Now the limit counts in <b>tenths of a millimetre</b>. How wide is it?</p>
<ul><li>Move the blade away. In the picture the nick gets smaller, but it is always <b>2.0 mm</b> wide.</li><li>One picture does not show the distance. A small nick close by looks like a big one far away.</li><li>So you cannot simply measure on the screen.</li></ul>
<canvas class="chart" data-ch width="640" height="400"></canvas>`,
    acts: [['dist:10', '10 mm away'], ['dist:20', '20 mm'], ['dist:40', '40 mm'], ['tp:stereo', 'Two lenses']],
    x: 'Damage is compared with the limits in the maintenance manual. This needs its size and its exact position, not an impression from the picture.',
    q: { q: 'Why can the size of a nick not be read from a single picture?', a: ['The distance to the camera is unknown', 'The camera shows only black and white', 'The nick changes its size in the light', 'The blade turns too fast'], c: 0, why: 'The same picture can come from a small nick nearby or from a big one far away.' } },
  { t: 'Two lenses can', s: 'Stereo, like your eyes', labels: ['Nick', 'Lens'],
    set: { mode: 'tip', view: 'meas', tp: 'stereo', ms: 1, dist: 15 },
    b: `<p>This head has <b>two lenses</b>. Each one sees the nick from a slightly different place.</p>
<ul><li>In the two pictures the nick is <b>shifted</b>. The closer it is, the bigger the shift.</li><li>From this the computer works out the distance, and then the true size.</li><li>Close up it is very exact. Further away the shift gets tiny and the <b>error grows</b>. So go close.</li></ul>
<canvas class="chart" data-ch width="640" height="400"></canvas>`,
    acts: [['dist:10', '10 mm away'], ['dist:20', '20 mm'], ['dist:40', '40 mm'], ['tp:fwd', 'One lens']],
    x: 'Modern borescopes can measure damage in three dimensions, for example with stereo optics or projected line patterns.',
    q: { q: 'How does a stereo head find the true size of a nick?', a: ['It compares two pictures from slightly different places', 'It weighs the blade', 'It listens to the echo of a sound', 'It touches the nick with a needle'], c: 0, why: 'The shift between the two pictures gives the distance.' } },
  { t: 'Where is it?', s: 'The place decides', labels: ['Nick', 'Root', 'Tip'],
    set: { mode: 'bld', view: 'all', kd: 'nick', d: 8, at: 85, look: 'real' },
    b: `<p>The same nick, <b>0.8 mm</b> deep. Move it up and down the blade and read the verdict.</p>
<ul><li><b>Outer third (green):</b> most is allowed here.</li><li><b>Middle (yellow):</b> only small nicks may stay.</li><li><b>Inner third (red):</b> nothing is allowed. The whole blade pulls on this part.</li><li>The numbers here are teaching values. The real limits are in the manual of each engine.</li></ul>`,
    acts: [['at:85', 'Near the tip'], ['at:50', 'In the middle'], ['at:12', 'Near the root'], ['look:stress', 'Stress'], ['look:real', 'Real look']],
    x: 'Damage limits depend on the position on the blade. They are strictest near the root, because the centrifugal load is highest there. A crack is not accepted anywhere on a compressor blade.',
    q: { q: 'Where on a rotor blade are damage limits strictest?', a: ['Near the root', 'At the outer corner of the tip', 'At the trailing edge of the tip', 'They are the same everywhere'], c: 0, why: 'The root carries the pull of the whole blade.' } },
  { t: 'Why a nick is so bad', s: 'Stress gathers in the notch', labels: ['Nick', 'Root'],
    set: { mode: 'bld', view: 'nick', kd: 'nick', d: 15, at: 45, look: 'stress', ch: 'str' },
    b: `<p>The colours show the <b>stress</b>: blue is low, red is high. The nick glows.</p>
<ul><li>The pull has to flow around the notch. At its sharp bottom it crowds together, here to <b>almost five times</b> the normal value.</li><li>It is not the missing metal that hurts. It is the <b>sharp corner</b>.</li><li>A dent with a round bottom is less dangerous than a sharp nick of the same depth.</li></ul>
<canvas class="chart" data-ch width="640" height="400"></canvas>`,
    acts: [['kd:nick', 'Sharp nick'], ['kd:dent', 'Round dent'], ['d:5', '0.5 mm deep'], ['d:30', '3 mm deep']],
    x: 'Sharp notches and scratches cause stress concentration. Fatigue cracks start at such places, although the mean stress in the blade is low.',
    q: { q: 'Two notches are equally deep. Which one is more dangerous?', a: ['The one with the sharp bottom', 'The one with the round bottom', 'Both are the same', 'Neither, as depth does not matter'], c: 0, why: 'The sharper the bottom, the higher the local stress.' } },
  { t: 'Grind it smooth', s: 'Blending', labels: ['Smooth edge', 'Nick'],
    set: { mode: 'bld', view: 'nick', kd: 'nick', d: 15, at: 45, fix: 1, look: 'real', ch: 'str' },
    b: `<p>The nick has been ground into a <b>long, shallow curve</b>. This is called <b>blending</b>.</p>
<ul><li>Now more metal is missing than before. Still the blade is safer, because the sharp corner is gone. Look at the stress.</li><li>It can be done through the borescope port with a tiny grinder. The engine stays <b>on the wing</b>.</li><li>There is a limit to the depth. Near the root it is not allowed.</li><li>Afterwards the place is measured again. No trace of a crack may be left.</li></ul>`,
    acts: [['fix:1', 'Blended'], ['fix:0', 'Before'], ['look:stress', 'Stress'], ['look:real', 'Real look'], ['at:15', 'Near the root']],
    x: 'Blending removes nicks and dents by grinding a smooth contour. It reduces the stress concentration. The maintenance manual says how deep and where it is permitted.',
    q: { q: 'Why does blending make a damaged blade safer, although it removes metal?', a: ['It removes the sharp notch where cracks start', 'It makes the blade heavier', 'It closes the crack with new metal', 'It hardens the whole blade'], c: 0, why: 'In a smooth curve the stress no longer crowds together.' } },
  { t: 'Look again in time', s: 'A crack grows slowly, then fast', labels: ['Crack', 'Nick'],
    set: { mode: 'bld', view: 'nick', kd: 'nick', d: 15, at: 45, look: 'real', ch: 'crk', fly: 1 },
    b: `<p>What if nobody touches this nick? Let the blade <b>fly</b>.</p>
<ul><li>For a long time you see nothing. Then a <b>crack</b> starts in the notch and grows with every flight.</li><li>In the end it goes very fast, and the blade breaks.</li><li>Damage that may stay gets a <b>repeat inspection</b>. The interval must be so short that a crack is found long before the break.</li></ul>
<canvas class="chart" data-ch width="640" height="400"></canvas>`,
    acts: [['fly:1', 'Let it fly'], ['N:0', 'Back to zero'], ['fix:1', 'Blend it first'], ['at:85', 'Nick near the tip']],
    x: 'Repeat inspection intervals are chosen so that a crack is detected before it reaches a critical length.',
    q: { q: 'What decides the interval for a repeat inspection of a damaged blade?', a: ['A crack must be found well before it becomes critical', 'The number of seats in the cabin', 'The date of the next paint job', 'The colour of the damage'], c: 0, why: 'There must be at least one look between the first visible crack and the break.' } },
  { g: 'When to look' },
  { t: 'After a bird strike', s: 'Wellington, 2012', labels: ['Fan', 'Booster', 'Compressor'],
    set: { mode: 'eng', view: 'all', ev: 'bird' },
    b: `<p>Orange shows where to look after a <b>bird strike</b>: the way the bird took, from the front to the back.</p>
<ul><li>In 2012 a gull went into the core of an A320 engine on landing in Wellington. A check with <b>mirror and torch</b> found nothing. There was no borescope at that airport.</li><li>The manual allowed a few more flights before the borescope inspection. The aircraft flew on.</li><li>On the approach at the end of that flight, the compressor <b>stalled</b>. One blade in the third stage had cracked and broken off.</li><li>The crew set the engine to idle and landed normally.</li></ul>`,
    acts: [['view:all', 'Whole core'], ['view:cold', 'Compressor'], ['ev:bird', 'Bird strike'], ['zone:hpc', 'Look inside']],
    x: 'After a bird strike the engine must be inspected as the maintenance manual says, even if all indications are normal. Damage in the core is not visible from outside.',
    q: { q: 'After a bird strike all engine indications are normal. What applies?', a: ['It must still be reported and inspected', 'No action is needed', 'Only the windscreen must be checked', 'The engine must run at full thrust for ten minutes'], c: 0, why: 'A damaged blade can break many minutes or flights later.' } },
  { t: 'After heat, speed or ash', s: 'Each event has its places', labels: ['Combustor', 'HP turbine', 'LP turbine'],
    set: { mode: 'eng', view: 'hot', ev: 'egt' },
    b: `<p>Different events hurt different parts. Go through them and watch what lights up.</p>
<ul><li><b>EGT too high:</b> the hot parts.</li><li><b>Overspeed:</b> everything that turns. The pull on the blades grows with the square of the speed.</li><li><b>Surge:</b> the compressor for the cause, the turbine for the heat.</li><li><b>Volcanic ash:</b> worn edges in front, glass at the back.</li></ul>`,
    acts: [['ev:egt', 'EGT too high'], ['ev:over', 'Overspeed'], ['ev:surge', 'Surge'], ['ev:ash', 'Volcanic ash'], ['view:all', 'Whole core']],
    x: 'Exceeding an engine limit (N1, N2, EGT) must be reported, even if it was short and the engine runs normally afterwards. The maintenance manual lists the inspection for each event.',
    q: { q: 'N2 went above its red line for a few seconds. What follows?', a: ['A report in the technical log and an inspection', 'Nothing, because it was only a few seconds', 'The limit is raised for the next flight', 'Only an oil change'], c: 0, why: 'Overspeed can stretch blades and discs, and you cannot see this from the cockpit.' } },
  { t: 'The trend gives it away', s: 'Data from every flight', labels: ['Compressor'],
    set: { mode: 'eng', view: 'cold', fl: 700, ch: 'trend' },
    b: `<p>Engine data are recorded on every flight and compared with the flights before. This is <b>trend monitoring</b>.</p>
<ul><li>The <b>EGT margin</b> slowly shrinks as the engine ages. That is normal.</li><li>At flight 600 it suddenly <b>drops</b>, and the vibration jumps. Something has happened.</li><li>All values are still within limits. The crew sees no warning. But the <b>step</b> is a reason to look inside.</li></ul>
<canvas class="chart" data-ch width="640" height="400"></canvas>`,
    acts: [['fl:500', 'Flight 500'], ['fl:600', 'Flight 600'], ['fl:900', 'Flight 900'], ['zone:hpc', 'Look inside']],
    x: 'Engine condition trend monitoring compares N1, N2, EGT, fuel flow, oil data and vibration with a reference over many flights. A sudden change points to a fault before a limit is reached.',
    q: { q: 'What is the use of engine trend monitoring?', a: ['It shows a developing fault before a limit is reached', 'It increases the maximum thrust', 'It replaces the engine instruments', 'It shows the fuel price over time'], c: 0, why: 'A sudden step against the usual line is an early warning.' } },
  { t: 'Your part as a pilot', s: 'Report, and do not guess', labels: ['Probe'],
    set: { mode: 'eng', view: 'all', fl: 0 },
    b: `<p>You will hardly ever hold a borescope. But whether someone looks at the right moment often depends on <b>you</b>.</p>
<ul><li>Write every bird strike, exceedance, surge and strange vibration in the <b>technical log</b>.</li><li>Write what you saw, how high and how long. Do not write what you suspect as a fact.</li><li>The aircraft flies again only when <b>maintenance</b> has released it.</li><li>«Within limits, inspect again after 50 flights» is a normal result. The engine is safe to fly.</li></ul>`,
    acts: [['ev:bird', 'Bird strike'], ['ev:egt', 'EGT too high'], ['ev:none', 'Nothing'], ['mode:fan', 'Walk-around']],
    x: 'The commander reports all known or suspected defects in the technical log. The aircraft may only fly again after the release to service or when the defect is deferred correctly.',
    q: { q: 'Who decides if an engine with a damaged blade may fly?', a: ['Authorised maintenance staff, using the approved limits', 'The first officer', 'The refuelling crew', 'The tower'], c: 0, why: 'The limits are in the approved maintenance data, and only authorised staff may release the aircraft.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'borescope', open: openLesson, act, isActive, after: () => { lastPanel = 0; } }); }
function openLesson(k) {
  const s = LESSONS.filter(x => x.t)[k].set; S.play = true; reset(); for (const n in START) if (s[n] !== undefined) S[n] = typeof START[n] === 'boolean' ? !!s[n] : s[n];
  S.ch = s.ch || ''; S.tell = !!s.tell; S.flying = !!s.fly; setMode(s.mode, s.view); syncUi();
}
