// Lektionen: jede setzt Flug, Last, Seillänge, Luft und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const LESSONS = [
  { g: 'The job' },
  { t: 'A crane that flies', s: 'What this model is about', labels: ['Drop point'], set: { kind: 'job', load: 'skip', L: 20, view: 'over', path: true, from: ['@tens', -4] },
    b: `<p>No road leads to this mountain hut. An <b>H125</b> brings concrete, timber and roof panels on a <b>long line</b>. The load is not a part of the helicopter: it <b>swings</b>, it catches the wind and it can get caught.</p><ul><li>Watch one trip: pick up, fly, set down.</li><li>Then look at it as the crew on the ground and as the pilot.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:crew', 'Ground crew'], ['view:pilot', 'Pilot'], ['view:down', 'Look down']],
    x: 'EASA calls cargo on a hook <b>HESLO</b>: helicopter external sling load operations. People on a hook are <b>HEC</b>, human external cargo, with much stricter rules. Both belong to <b>specialised operations (SPO)</b>.',
    q: { q: 'What does HESLO stand for?', a: ['Helicopter external sling load operations', 'Helicopter emergency search and landing operations', 'High-energy slope landing operations', 'Helicopter equipment safety lift-off'], c: 0, why: 'HESLO is the EASA term for cargo carried under the helicopter on a hook. HEC is the term for people carried outside.' } },
  { t: 'Hook, line, sling, load', s: 'The chain under the helicopter', labels: ['Cargo hook', 'Lower hook'], set: { kind: 'park', load: 'timber', L: 15, view: 'side' },
    b: `<p>From top to bottom:</p><ul><li><b>Cargo hook</b> under the belly, close to the centre of gravity. On the H125 it holds up to <b>1,400 kg</b>.</li><li><b>Long line</b>, usually light synthetic rope.</li><li><b>Lower hook</b>, which the pilot can open from the cockpit.</li><li><b>Sling</b>: ropes to the load. The <b>weakest part</b> sets the limit.</li></ul>`,
    acts: [['view:side', 'Whole chain'], ['view:crew', 'From the ground'], ['view:over', 'Overview']],
    x: 'The hook has a <b>primary release</b> on a flight control, so the pilot can open it without letting go, and an independent <b>backup release</b>. Both are tested before the first load.',
    q: { q: 'Where must the control of the primary quick release of a cargo hook be?', a: ['On one of the primary flight controls', 'On the overhead panel', 'Only at the hook, for the ground crew', 'In the cabin, for a passenger'], c: 0, why: 'CS 27.865 wants the primary release on a primary flight control. In an emergency the hands stay where they are.' } },
  { t: 'Why use a long line?', s: 'Wind from the rotor', labels: ['Downwash'], set: { kind: 'job', load: 'roof', L: 10, view: 'side', wash: true, zoom: 1.25, from: ['@tens', -5] },
    b: `<p>The rotor holds the helicopter up by pushing air down. At the ground this wind is now <b><span data-v="wash"></span></b>. It blows dust, sheets and people around.</p>${CV('wash', 'Wind on the ground against rotor height')}<ul><li>Take a longer line: the wind at the load gets weaker.</li><li>The helicopter also stays clear of trees and cables.</li></ul>`,
    acts: [['L:10', '10 m line'], ['L:20', '20 m line'], ['L:40', '40 m line']],
    x: 'EASA sorts HESLO into types. <b>HESLO 1</b>: line up to <b>20 m</b>. <b>HESLO 2</b>: longer than <b>20 m</b>. <b>HESLO 3</b>: specialised loads such as logging. <b>HESLO 4</b>: advanced work such as building towers.',
    q: { q: 'A load is flown on a 30 m line. Which type of operation is this?', a: ['HESLO 2', 'HESLO 1', 'HESLO 4', 'HEC 1'], c: 0, why: 'HESLO 1 covers short lines up to 20 m. A longer line needs vertical reference flying and is HESLO 2.' } },
  { t: 'Nobody under the load', s: 'Danger area and briefing', labels: ['Nobody in here'], set: { kind: 'job', load: 'timber', L: 20, view: 'over', zone: true, path: true, zoom: 1.9, from: ['@go', -2] },
    b: `<p>A load can fall at any moment: by mistake, by a broken sling or because the pilot must drop it. The red strip is where it could land.</p><ul><li>The path must not lead over people, houses or roads.</li><li>The ground crew stays <b>to the side</b> and never under the load.</li><li>Before the first flight, everybody is <b>briefed</b>: signals, radio, escape side.</li></ul>`,
    acts: [['zone:on', 'Show the strip'], ['zone:off', 'Hide it'], ['view:crew', 'Ground crew'], ['view:top', 'From above']],
    x: 'EASA calls the trained people on the ground <b>task specialists</b>. They hook up, guide and watch. They wear helmet, eye protection, gloves and high-visibility clothing.',
    q: { q: 'Which flight path is right with an external load?', a: ['One that avoids people and buildings below', 'The shortest one in every case', 'One that follows the main road', 'One directly over the ground crew'], c: 0, why: 'The load may be lost or jettisoned at any time. Nobody may be endangered below.' } },
  { g: 'Picking up' },
  { t: 'What may I lift?', s: 'Three limits', labels: [], set: { kind: 'job', load: 'skip', m: 1100, L: 20, pa: 4000, oat: 15, view: 'side', from: ['@tens', -2] },
    b: `<p>Three limits count, and the <b>smallest</b> one wins. Now it is <b><span data-v="maxl"></span></b>.</p>${CV('lift', 'Highest load against pressure altitude')}<ul><li><b>Hook</b>: 1,400 kg.</li><li><b>Maximum mass</b>: helicopter, fuel and load, 2,800 kg.</li><li><b>Hover power</b>: gets less when the air is high and hot.</li></ul><p>Try the same 1,100 kg high up on a hot day.</p>`,
    acts: [['air:4000,15', '4,000 ft, 15 °C'], ['air:9000,25', '9,000 ft, 25 °C'], ['fuel:150', '150 kg fuel'], ['fuel:350', '350 kg fuel']],
    x: 'With a load on a long line the helicopter hovers <b>out of ground effect</b>. Use the <b>HOGE</b> chart, never HIGE. The higher maximum mass applies only with the extra load <b>on the hook</b>, because it can be dropped.',
    q: { q: 'Which performance chart decides whether a load on a 30 m line can be lifted?', a: ['Hover out of ground effect (HOGE)', 'Hover in ground effect (HIGE)', 'Height-velocity diagram', 'Autorotation chart'], c: 0, why: 'The rotor is more than 30 m above the ground. There is no help from the ground cushion.' } },
  { t: 'A spark at the hook', s: 'Static electricity', labels: ['Ground tool'], set: { kind: 'job', load: 'skip', L: 20, view: 'crew', from: ['@hook', -4] },
    b: `<p>The turning rotor charges the helicopter with <b>static electricity</b>, most of all in dry air, dust and snow. The first thing that touches the hook takes the shock.</p><ul><li>The hook touches the ground or an <b>earthed tool</b> first.</li><li>Only then does the task specialist take it.</li><li>Rubber gloves help, but the charge comes back while the helicopter hovers.</li></ul>`,
    acts: [['view:crew', 'Ground crew'], ['from:hook', 'Again'], ['view:down', 'Look down']],
    x: 'A shock rarely kills by itself. The danger is the reaction: a person <b>falls or jumps</b>, and right beside them hangs a load. That is why the crew must know about it before the flight.',
    q: { q: 'Why should a cargo hook touch the ground before a person takes it?', a: ['To discharge static electricity', 'To test the strength of the line', 'To cool the hook', 'To show the wind direction'], c: 0, why: 'The helicopter builds up a charge in flight. It flows off through the first contact with the ground.' } },
  { t: 'Straight above the load', s: 'Tension the line first', labels: ['Line angle'], set: { kind: 'job', load: 'skip', L: 20, react: 'slant', view: 'side', from: ['@tens', 0] },
    b: `<p>Here the pilot pulls up from the side. As soon as the load leaves the ground it <b>swings</b>, now at <b><span data-v="ang"></span></b>.</p><ul><li>Climb slowly until the line is <b>tight and vertical</b>.</li><li>Stop, check above and beside you.</li><li>Then lift the load straight up.</li></ul>`,
    acts: [['react:slant', 'From the side'], ['react:norm', 'Straight above'], ['view:down', 'Look down']],
    x: 'A slanted pull also pushes the hook against its <b>angle limit</b> and pulls the helicopter to the side. While the load is still on the ground this can end in a <b>rollover</b>.',
    q: { q: 'When may the load be lifted off the ground?', a: ['When the line is tight and vertical', 'As soon as the hook is closed', 'When the helicopter moves forward', 'When the line forms an angle of 20°'], c: 0, why: 'Only with a vertical line does the load come up without swinging and without dragging over the ground.' } },
  { t: 'The load does not come up', s: 'Caught on the ground', labels: ['Still tied down'], set: { kind: 'job', load: 'skip', L: 20, react: 'snag', view: 'side', from: ['@snag', -5] },
    b: `<p>One strap was forgotten. The pull on the line rises above the weight of the load: <b><span data-v="ten"></span></b>. Now the helicopter is <b>tied to the ground</b>.</p>${CV('ten', 'Line pull over time')}<ul><li>Do not pull harder.</li><li>Lower the collective, take the pull off the line.</li><li>If the helicopter is dragged down or to the side: <b>release</b>.</li></ul>`,
    acts: [['react:snag', 'Caught'], ['react:norm', 'Free'], ['view:crew', 'Ground crew']],
    x: 'Watch the <b>load indicator</b> while you lift. More pull than the known weight means: something holds the load.',
    q: { q: 'The line pull rises well above the weight of the load, but the load stays on the ground. What do you do?', a: ['Reduce the pull and find the cause', 'Apply full power', 'Fly forward to tear it free', 'Climb with a turn'], c: 0, why: 'The load is caught. Pulling harder can overload the hook or tip the helicopter.' } },
  { g: 'The load swings' },
  { t: 'One swing takes its time', s: 'Length decides, not mass', labels: ['Line angle'], set: { kind: 'swing', load: 'skip', react: 'still', L: 20, view: 'side' },
    b: `<p>A load on a line is a <b>pendulum</b>. With this line one full swing takes <b><span data-v="per"></span></b>.</p>${CV('period', 'Time of one swing against line length')}<ul><li>Make the line longer: it swings slower.</li><li>Change the load: the time stays almost the same.</li></ul>`,
    acts: [['L:10', '10 m line'], ['L:20', '20 m line'], ['L:40', '40 m line'], ['load:skip', 'Heavy load, 900 kg'], ['load:roof', 'Light load, 300 kg']],
    x: '<b>T = 2π √(L / g)</b>. A line four times as long swings only <b>twice</b> as slowly. The helicopter moves a little with a heavy load, so a real swing is somewhat quicker than the formula.',
    q: { q: 'A line is replaced by one four times as long. How does the time of one swing change?', a: ['It doubles', 'It stays the same', 'It becomes four times as long', 'It halves'], c: 0, why: 'The time grows with the square root of the length: √4 = 2.' } },
  { t: 'How a swing begins', s: 'The hard stop', labels: ['Line angle'], set: { kind: 'stop', load: 'skip', react: 'hard', L: 20, view: 'side', from: ['@brake', -4] },
    b: `<p>The helicopter stops. The load does not: it flies on and swings forward, now <b><span data-v="ang"></span></b>.</p>${CV('ang', 'Line angle over time for a hard and a gentle stop')}<ul><li>Every quick change of speed or bank starts a swing.</li><li>Begin to slow down early and gently: the load stays below you.</li></ul>`,
    acts: [['react:hard', 'Hard stop'], ['react:soft', 'Gentle stop'], ['view:down', 'Look down']],
    x: 'Most swings are made by the <b>pilot</b>, not by the wind. Small, slow inputs and a long approach are the best cure.',
    q: { q: 'What is the most common reason for a swinging load near the hover?', a: ['Abrupt control inputs by the pilot', 'A load that is too heavy', 'High air pressure', 'A line that is too long'], c: 0, why: 'Fast stops, fast turns and jerky corrections set the load in motion.' } },
  { t: 'Chasing makes it worse', s: 'Always one step late', labels: ['Line angle'], set: { kind: 'swing', load: 'skip', react: 'chase', L: 20, view: 'side', from: 3 },
    b: `<p>The load swings. This pilot sees it, thinks, and moves the stick. That takes about a second. By then the load is somewhere else, and the correction <b>pushes the swing</b>.</p>${CV('ang', 'Line angle over time with three pilot reactions')}<p>The swing grows until the load must be dropped.</p>`,
    acts: [['react:chase', 'Chase'], ['react:still', 'Hold the hover'], ['view:down', 'Look down']],
    x: 'This is a <b>pilot-induced oscillation</b>. If you no longer know what to do: hold a steady attitude, do <b>nothing abrupt</b>. The swing dies out slowly by itself.',
    q: { q: 'Late corrections make a load swing more and more. What is this called?', a: ['Pilot-induced oscillation', 'Ground resonance', 'Vortex ring state', 'Mast bumping'], c: 0, why: 'The inputs come late and in time with the swing. They add energy with every swing.' } },
  { t: 'Follow the load', s: 'Be above it when it turns', labels: ['Line angle'], set: { kind: 'swing', load: 'skip', react: 'follow', L: 20, view: 'side', from: 3 },
    b: `<p>To calm the load, move <b>with</b> it. When it swings forward, move forward. At the end of its swing the helicopter stands <b>straight above</b>: the line is vertical and nothing pulls the load back.</p>${CV('ang', 'Line angle over time with three pilot reactions')}<ul><li>Do it gently, one or two swings are enough.</li><li>Then return to your place slowly.</li></ul>`,
    acts: [['react:follow', 'Follow'], ['react:chase', 'Chase'], ['react:still', 'Hold the hover'], ['view:down', 'Look down']],
    x: 'Say it like this: <b>"Fly over the load."</b> Never move against the swing: that increases the angle and the energy.',
    q: { q: 'A load swings forward in the hover. What calms it?', a: ['Move forward with it and be above it at the end of the swing', 'Move backwards at once', 'Climb quickly', 'Lower the collective quickly'], c: 0, why: 'If the helicopter is above the load when it stops, the line is vertical. There is no force left to swing it back.' } },
  { t: 'Round and round', s: 'The circular swing', labels: ['Line angle'], set: { kind: 'swing', load: 'skip', react: 'follow', L: 20, dir: 'circ', amp: 18, view: 'top', zoom: 0.8, from: 2 },
    b: `<p>A load can also swing sideways or in a <b>circle</b>. The blue trace shows it from above.</p>${CV('plan', 'Track of the load seen from above')}<ul><li>Follow it with small moves of the stick, never against it.</li><li>First take out one direction, then the other.</li></ul>`,
    acts: [['dir:circ', 'Circle'], ['dir:lat', 'Sideways'], ['dir:fa', 'Forward and back'], ['view:top', 'From above'], ['view:chase', 'Behind']],
    x: 'In a circular swing the line pulls <b>more than the weight</b> all the time, like in a turn. The helicopter is pulled around in a circle too.',
    q: { q: 'Which statement about a circular swing is right?', a: ['The line pull stays above the weight of the load', 'The line pull is zero', 'The load becomes lighter', 'It can only occur in fast flight'], c: 0, why: 'The line must carry the weight and also hold the load on its circle.' } },
  { t: 'Turning with a load', s: 'More on the hook', labels: ['Line pull', 'Weight'], set: { kind: 'turn', load: 'skip', L: 20, bank: 30, view: 'chase', force: true, from: 3 },
    b: `<p>In a level turn the lift must also bend the flight path. The line pulls with <b><span data-v="ten"></span></b>, the load weighs 900 kg.</p>${CV('bank', 'Load on the hook against bank angle')}<p>Find the bank at which the hook is overloaded.</p>`,
    acts: [['bank:15', '15° bank'], ['bank:30', '30° bank'], ['bank:45', '45° bank'], ['bank:55', '55° bank']],
    x: 'Load factor = <b>1 / cos(bank)</b>: 1.15 at 30°, 1.41 at 45°, 2.0 at 60°. In a steady, balanced turn the load hangs in line with the helicopter. <b>Roll in and out slowly.</b>',
    q: { q: 'A load of 900 kg hangs on the hook. What does the hook carry in a level turn with 45° of bank?', a: ['About 1,270 kg', '900 kg', 'About 1,040 kg', '1,800 kg'], c: 0, why: '900 ÷ cos 45° = 900 × 1.41 = 1,270 kg.' } },
  { g: 'Speed' },
  { t: 'The load hangs back', s: 'Drag against weight', labels: ['Drag', 'Weight', 'Line pull'], set: { kind: 'cruise', load: 'timber', react: 'ok', L: 20, view: 'side', force: true },
    b: `<p>In forward flight the air pushes the load back. The line hangs at <b><span data-v="ang"></span></b>. A large, light load hangs far behind, a small, heavy one hardly at all.</p>${CV('trail', 'Trail angle against airspeed for four loads')}`,
    acts: [['load:skip', 'Concrete, 900 kg'], ['load:timber', 'Timber, 650 kg'], ['load:box', 'Empty container, 350 kg'], ['load:roof', 'Roof panels, 300 kg']],
    x: 'tan(angle) = <b>drag ÷ weight</b>. Drag grows with the <b>square of the airspeed</b>. The backward pull on the hook also changes trim: watch how much cyclic you have left.',
    q: { q: 'Which load hangs farthest back at the same airspeed?', a: ['A large, light load', 'A small, heavy load', 'All loads hang at the same angle', 'A heavy load on a short line'], c: 0, why: 'The angle depends on drag compared with weight. Large and light means much drag and little weight.' } },
  { t: 'The load starts to fly', s: 'Light and bulky', labels: [], set: { kind: 'cruise', load: 'box', react: 'fast', L: 20, view: 'chase', from: 4 },
    b: `<p>An empty container is a bad wing. Above a certain airspeed it turns, swings from side to side and <b>gets worse by itself</b>, without any mistake by the pilot. Airspeed now: <b><span data-v="spd"></span></b>.</p>${CV('plan', 'Track of the load seen from above')}<p>This pilot keeps the speed. In the end the load must go.</p>`,
    acts: [['react:fast', 'Keep the speed'], ['react:slow', 'Slow down'], ['load:box', 'Empty container'], ['load:roof', 'Roof panels']],
    x: 'Tests by NASA with an empty container showed a limit near <b>60 kt</b>, far below the speed limit of the helicopter. Each load has its <b>own</b> limit. Increase the speed in small steps and watch the load.',
    q: { q: 'Which load is most likely to become unstable in cruise?', a: ['An empty container', 'A bucket full of concrete', 'A bundle of steel bars', 'A water tank that is full'], c: 0, why: 'Low weight and large flat sides: the air can move it easily.' } },
  { t: 'Slow down first', s: 'Curing a swing in cruise', labels: [], set: { kind: 'cruise', load: 'box', react: 'slow', L: 20, view: 'chase', from: ['@slow', -7] },
    b: `<p>The load begins to swing. The pilot <b>reduces the airspeed</b> gently, and the load calms down. Airspeed now: <b><span data-v="spd"></span></b>.</p>${CV('plan', 'Track of the load seen from above')}<ul><li>Slow down below the speed at which it started.</li><li>Do not descend quickly and do not turn hard.</li><li>Fly on with a margin.</li></ul>`,
    acts: [['react:slow', 'Slow down'], ['react:fast', 'Keep the speed'], ['view:top', 'From above']],
    x: 'If slowing down is not enough, a <b>gentle, balanced turn</b> can steady the load. If the swing threatens the helicopter: <b>jettison</b>, over an empty area.',
    q: { q: 'In cruise the load begins to swing more and more. What is the first action?', a: ['Reduce the airspeed gently', 'Increase the airspeed', 'Jettison at once', 'Enter autorotation'], c: 0, why: 'The air drives this swing. Less airspeed means less energy. Jettison is the last resort.' } },
  { t: 'The limit with a load', s: '80 knots, or less', labels: [], set: { kind: 'cruise', load: 'skip', react: 'ok', L: 20, view: 'side', from: 0 },
    b: `<p>Even with a calm load the speed is limited. For the H125 with a load on the hook, <b>VNE is 80 kt</b>. Without a load it is about <b>155 kt</b> at sea level.</p>${CV('trail', 'Trail angle against airspeed for four loads')}<p>Dense concrete reaches the 80 kt. The other loads need less.</p>`,
    acts: [['load:skip', 'Concrete'], ['load:timber', 'Timber'], ['load:box', 'Empty container']],
    x: 'Two limits: the <b>flight manual supplement</b> of the hook gives VNE with a load. The <b>behaviour of the load</b> often gives a lower speed. The lower one counts.',
    q: { q: 'Where do you find the speed limit for flight with a load on the hook?', a: ['In the flight manual supplement for the cargo hook', 'On the aeronautical chart', 'In the technical log', 'In the ATIS'], c: 0, why: 'Optional equipment has its own supplement to the flight manual, with its own limits.' } },
  { g: 'Without a load, and up and down' },
  { t: 'An empty line is dangerous', s: 'Tail rotor in reach', labels: ['Tail rotor', 'Empty hook'], set: { kind: 'bare', load: 'skip', react: 'light', L: 7, view: 'side', from: ['@desc', -3] },
    b: `<p>The way back, without a load. A light line has almost no weight. The air lifts it up and back, and in a <b>fast descent</b> it reaches the <b>tail rotor</b>.</p>${CV('gap', 'Distance of the line from the tail rotor')}<ul><li>Fasten <b>ballast</b> at the end of the line.</li><li>Fly slowly and descend gently.</li><li>Or put the line in the cabin.</li></ul>`,
    acts: [['react:light', 'Light line, fast'], ['react:gentle', 'Light line, gently'], ['react:bal', 'With ballast']],
    x: 'An AS350 B3 was lost in Japan in 2011: a <b>7 m line</b> without enough ballast hit the tail rotor. Airbus asks for ballast on <b>every unloaded line</b>, a mirror to see it, and no flight with an empty net or bag.',
    q: { q: 'Why does an unloaded long line need ballast?', a: ['So that it cannot fly up into the tail rotor', 'To improve the climb rate', 'To discharge static electricity', 'So that the hook opens more easily'], c: 0, why: 'Without weight the airflow lifts the line. A short or medium line can then reach the tail rotor.' } },
  { t: 'Bouncing up and down', s: 'Loosen your grip', labels: [], set: { kind: 'bounce', load: 'skip', react: 'grip', L: 20, view: 'side', from: 2 },
    b: `<p>Line and sling are springs. The load can start to <b>bounce</b> two to three times a second. The hand on the collective is shaken with it and makes it stronger. Line pull: <b><span data-v="ten"></span></b>.</p>${CV('ten', 'Line pull over time')}<ul><li><b>Loosen the grip</b>, above all on the collective.</li><li>Reduce speed and power gently.</li><li>If it grows: release the load.</li></ul>`,
    acts: [['react:grip', 'Hold tight'], ['react:loose', 'Loosen the grip'], ['view:pilot', 'Pilot']],
    x: 'Airbus calls the slow kind <b>pilot-induced</b> (up to about 2 Hz) and the fast kind <b>pilot-assisted</b> oscillation (2 to 8 Hz). In the fast kind the body only passes on the shaking. The first remedy is the same: <b>loosen the grip</b>.',
    q: { q: 'Helicopter and load bounce vertically, faster and faster. What is the first action?', a: ['Loosen the grip on the controls', 'Hold the collective as firmly as possible', 'Pull more collective', 'Increase the airspeed'], c: 0, why: 'A firm hand passes the shaking on to the collective. Loosening the grip breaks this loop.' } },
  { g: 'Setting down' },
  { t: 'Eyes on the load', s: 'Vertical reference', labels: [], set: { kind: 'job', load: 'timber', L: 40, view: 'down', from: ['@lower', -6] },
    b: `<p>With a long line the pilot leans out and looks <b>straight down</b>. The load is the point to fly, not the helicopter.</p><ul><li>Here you see what the pilot sees.</li><li>The ground crew gives <b>height and distance</b> over the radio.</li><li>The horizon is missing, so the attitude is hard to feel. This needs training.</li></ul>`,
    acts: [['view:down', 'Look down'], ['view:crew', 'Ground crew'], ['view:side', 'Side'], ['from:lower', 'Again']],
    x: 'Flying by looking down at the load is called <b>vertical reference</b>. EASA asks for extra training for <b>HESLO 2</b>, because the line is longer than 20 m.',
    q: { q: 'What is vertical reference flying?', a: ['Controlling the helicopter by looking down at the load', 'Flying by the attitude indicator only', 'Climbing vertically out of ground effect', 'Flying along a plumb line on the map'], c: 0, why: 'The pilot looks down beside the helicopter and judges position and movement from the load and the ground below.' } },
  { t: 'Touch, slack, release', s: 'The last metre', labels: ['Drop point'], set: { kind: 'job', load: 'skip', L: 20, view: 'crew', from: ['@lower', 4] },
    b: `<p>Three steps, never in another order:</p><ul><li><b>Touch</b>: lower the load slowly, without swing.</li><li><b>Slack</b>: go down a little more until the line is loose.</li><li><b>Release</b>: open the hook, then climb straight up.</li></ul><p>Line pull now: <b><span data-v="ten"></span></b>.</p>${CV('ten2', 'Line pull while setting down')}`,
    acts: [['from:lower', 'Again'], ['view:crew', 'Ground crew'], ['view:down', 'Look down']],
    x: 'Check that the hook is <b>really free</b> before you move away. If the sling is still caught, you are tied to the ground again.',
    q: { q: 'What must you check before you fly away from the drop point?', a: ['That the load is released and the line is free', 'That the rotor speed is low', 'That the ground crew stands under the helicopter', 'That the doors are open'], c: 0, why: 'A sling still caught on the load holds the helicopter. Mirror, load indicator and ground crew confirm that it is free.' } },
  { g: 'When it goes wrong' },
  { t: 'The engine stops', s: 'Load away, then land', labels: [], set: { kind: 'drop', load: 'skip', react: 'drop', L: 20, view: 'side', from: ['Fail', -4] },
    b: `<p>Single engine, single chance. Two things at almost the same time:</p><ul><li><b>Lower the collective</b>: autorotation, keep the rotor turning.</li><li><b>Release the load</b> at once.</li></ul>${CV('auto', 'Height over time after the engine failure')}<p>Compare what happens with the load still on the line.</p>`,
    acts: [['react:drop', 'Load released'], ['react:keep', 'Load kept'], ['view:crew', 'From the ground'], ['view:pilot', 'Pilot']],
    x: 'With the load on, the helicopter sinks faster, and the load reaches the ground first and <b>pulls it down</b>. This is why the flight path avoids people from the start.',
    q: { q: 'Engine failure in a single-engine helicopter with a load on a long line. What is right?', a: ['Enter autorotation and release the load', 'Set the load down gently first', 'Climb to gain time', 'Increase the airspeed to 100 kt'], c: 0, why: 'Rotor speed comes first, and the load must go before the flare: it would pull the helicopter down.' } },
  { t: 'When to let go', s: 'Jettison is a normal tool', labels: [], set: { kind: 'swing', load: 'box', react: 'chase', L: 20, view: 'side', from: ['@chase', 2] },
    b: `<p>The load belongs to the customer. The helicopter carries people. Release the load when it threatens the helicopter:</p><ul><li>it swings more and more and nothing helps</li><li>it is caught and pulls you down</li><li>it comes near the rotor</li><li>the engine fails or power is missing</li></ul><p>Decide this <b>before</b> the flight.</p>`,
    acts: [['view:side', 'Side'], ['view:crew', 'From the ground'], ['view:down', 'Look down']],
    x: 'If the normal release does not work, use the <b>backup release</b>. Certified for cargo: the attachment must hold <b>2.5 times</b> the maximum external load, also up to <b>30°</b> from the vertical.',
    q: { q: 'Which limit load factor must the attachment of cargo on the hook withstand (CS 27.865, no people)?', a: ['2.5', '1.0', '1.5', '6.0'], c: 0, why: 'For cargo it is 2.5 times the maximum external load. For people outside the helicopter the factor is 3.5.' } },
  { t: 'People are not cargo', s: 'HEC, human external cargo', labels: ['Cargo hook'], set: { kind: 'park', load: 'timber', L: 20, view: 'crew' },
    b: `<p>A mountain rescuer on a line looks similar, but the rules are different.</p><table class="res"><tr><td>HESLO, cargo</td><td>one hook with primary and backup release, jettison is allowed</td></tr><tr><td>HEC, people</td><td>release needs <b>two separate actions</b>, so nobody is dropped by mistake</td></tr></table><p>This simple cargo hook is <b>not approved for people</b>.</p>`,
    acts: [['view:crew', 'From the ground'], ['view:side', 'Side']],
    x: 'HEC types by line length: <b>HEC 1</b> up to <b>25 m</b>, <b>HEC 2</b> longer. Do not mix them up with HESLO, where the border is at <b>20 m</b>. A rescue hoist is a third case: <b>HHO</b>.',
    q: { q: 'Why does the release for people on a line need two separate actions?', a: ['So that a single mistake cannot drop them', 'So that it works faster', 'To save weight', 'To test the battery'], c: 0, why: 'For cargo a fast release is safer. For people an unintended release is fatal, so one wrong switch must not be enough.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Richtige Antwort nicht immer an derselben Stelle
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'external-loads', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }

/* ---------- Werte in den Texten ---------- */
const kgv = x => fmt(Math.round(x / 10) * 10) + ' kg', LIMN = { hook: 'hook', mass: 'maximum mass', hover: 'hover power' };
function lesVal(k) {
  const h = S.h; switch (k) {
    case 'ang': return h.b === '' ? '0°' : Math.round(h.ang) + '°'; case 'per': return period(S.L + LD().leg).toFixed(1) + ' s'; case 'ten': return kgv(h.b === '' ? 0 : h.ten / G); case 'spd': return Math.round(h.as / KTM) + ' kt';
    case 'wash': return Math.round(groundWash() / KTM) + ' kt'; case 'maxl': { const l = liftM(atmo(S.pa, S.oat), S.fuel, 0); return kgv(l.m) + ', set by the ' + LIMN[l.k]; }
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
let curSet = {};
function setupLesson(k) { if (k < 0) return; const s = curSet = lessonItems[k].set || {}; quizOff(); setKind(s.kind, s); S.play = true; curFlight(); startAt(t0Of()); go(S.view); syncUi(); }
// Beginn je Reaktion, damit der wichtige Augenblick bald kommt
const FROMR = { job: { norm: 0, slant: ['@tens', 0], snag: ['@snag', -5] }, stop: { hard: ['@brake', -4], soft: ['@brake', -4] }, swing: { still: 0, chase: 3, follow: 3 }, cruise: { ok: 0, fast: 4, slow: ['@slow', -7] }, bare: { light: ['@desc', -3], bal: ['@desc', -3], gentle: ['@desc', -3] }, bounce: { grip: 2, loose: 2 }, drop: { drop: ['Fail', -4], keep: ['Fail', -4] } };
// Knöpfe: «react:…», «view:…», «load:…», «L:m», «m:kg», «air:ft,°C», «fuel:kg», «bank:°», «dir:…», «zone|wash|force:on|off», «from:Abschnitt»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, again = () => { curFlight(); startAt(t0Of()); S.play = true; syncUi(); };
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'zone' || k === 'wash' || k === 'force') { S[k] = v === 'on'; syncUi(); return; }
  if (k === 'react') { S.react = v; S.from = S.kind === 'job' && v === 'norm' ? ['@tens', -2] : FROMR[S.kind][v]; } else if (k === 'load') { S.load = v; S.m = null; if (S.kind === 'cruise') S.from = S.react === 'slow' ? ['@slow', -7] : S.from; } else if (k === 'L') S.L = n; else if (k === 'm') S.m = n; else if (k === 'air') [S.pa, S.oat] = v.split(',').map(Number); else if (k === 'fuel') S.fuel = n; else if (k === 'bank') S.bank = n; else if (k === 'dir') S.dir = v; else if (k === 'from') S.from = ['@' + v, v === 'hook' ? -4 : -1];
  again(); if (k === 'L' || k === 'react' || k === 'load') go(S.view);
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) { case 'view': return S.view === v; case 'react': return S.react === v; case 'load': return S.load === v; case 'L': return S.L === n; case 'm': return S.m === n; case 'air': return S.pa + ',' + S.oat === v; case 'fuel': return S.fuel === n; case 'bank': return S.bank === n; case 'dir': return S.dir === v; case 'zone': case 'wash': case 'force': return S[k] === (v === 'on'); }
  return false;
}
