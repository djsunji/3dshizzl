// Lektionen: jede setzt Hubschrauber, Untergrund, Verfahren, Licht und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const LESSONS = [
  { g: 'The ground disappears' },
  { t: 'Lost in your own cloud', s: 'What this model is about', labels: ['Reference', 'Drift'], set: { k: 'h125', kind: 'low', react: 'stay', surf: 'powder', view: 'over', from: ['Lost', -7] },
    b: `<p>An H125 comes to a <b>low hover</b> over fresh snow. The rotor blows the snow up, the cloud closes around the cockpit and the pilot no longer sees the ground. A few seconds later the helicopter lies on its side.</p><ul><li>Watch it from outside.</li><li>Then sit in the cockpit: the visibility is <b><span data-v="vis"></span></b>.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'In snow this is a <b>white-out</b> caused by the helicopter itself, in dust or sand a <b>brown-out</b>. The danger is the same: loss of <b>visual reference</b> close to the ground.',
    q: { q: 'What is the main danger of a brown-out or white-out close to the ground?', a: ['Loss of visual reference and undetected drift', 'Engine overheating', 'Loss of radio contact', 'Rotor icing'], c: 0, why: 'Without the ground in sight the pilot does not notice that the helicopter moves sideways. A touchdown with drift can roll it over.' } },
  { t: 'Four ways to lose the ground', s: 'Learn the names', labels: [], set: { k: 'h125', kind: 'low', react: 'stay', surf: 'powder', view: 'pilot', from: ['Lost', -4] },
    w: `<p>Four situations look alike from the cockpit. The cause is different, so the way out is different too.</p>`,
    b: `<table class="res"><tr><td>Flat light</td><td>Overcast over snow: no shadows, no contrast. The air is clear.</td></tr><tr><td>White-out</td><td>Snow, cloud and sky melt into one white glow. No horizon.</td></tr><tr><td>Self-induced white-out</td><td>The rotor blows up loose snow.</td></tr><tr><td>Brown-out</td><td>The rotor blows up dust or sand.</td></tr></table>`,
    acts: [['show:flat', 'Flat light'], ['show:white', 'White-out'], ['show:snow', 'Snow from the rotor'], ['show:dust', 'Brown-out']],
    x: 'White-out does <b>not</b> need falling snow. An even layer of cloud above an even layer of snow is enough: light comes from all sides and shadows vanish.',
    q: { q: 'Which statement about flat light is correct?', a: ['The visibility may be good, but contrast and shadows are missing', 'It only happens in falling snow', 'It only happens at night', 'It is caused by the rotor downwash'], c: 0, why: 'You can see a distant tree, but not the slope in front of you. Depth and height above the snow cannot be judged.' } },
  { t: 'Flat light', s: 'A slope you cannot see', labels: ['Rising snow slope'], set: { k: 'h125', kind: 'flat', react: 'on', surf: 'settled', light: 'flat', view: 'pilot', from: 8 },
    b: `<p>Level flight at <b>90 ft</b> over a snowfield under an overcast. Ahead the snow rises. Can you see it?</p>${CV('slope', 'Flight path and rising ground')}<ul><li>Switch the sun on: the same slope with shadows.</li><li>Height above the snow now: <b><span data-v="agl"></span></b>.</li></ul>`,
    acts: [['light:flat', 'Overcast'], ['light:sun', 'Sun'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'In flat light you tend to feel <b>higher</b> than you are, because the featureless surface gives no scale. Trust the <b>radio altimeter</b>, and fly along features such as trees, rocks or a river.',
    q: { q: 'Over a snowfield in flat light, what is hardest to judge?', a: ['Height above the surface and the slope ahead', 'The magnetic heading', 'The rotor speed', 'The outside air temperature'], c: 0, why: 'Without texture and shadows there is no depth. Pilots have flown into rising snow in level flight with good visibility.' } },
  { t: 'White-out in flight', s: 'Turn back at once', labels: [], set: { k: 'h125', kind: 'flat', react: 'turn', surf: 'settled', light: 'white', view: 'pilot', from: 0 },
    b: `<p>Snowfall ahead, the horizon goes. The crew looks at the <b>instruments</b>, turns back <b>180°</b> and climbs, before the last reference is gone.</p><ul><li>Compare: turn back, or press on.</li></ul>${CV('slope', 'Flight path and rising ground')}`,
    acts: [['react:turn', 'Turn back'], ['react:on', 'Press on'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'FAA advice for a white-out: trust the instruments and make a <b>180° turn</b> to the area with good visibility. Never <b>take off</b> into a white-out.',
    q: { q: 'You enter white-out conditions on a VFR flight over snow. Best action?', a: ['Instruments, and a 180° turn to better visibility', 'Descend to find the ground', 'Slow down and hover', 'Continue and wait for it to clear'], c: 0, why: 'Behind you the visibility was good. A descent or a hover without reference ends in the snow.' } },
  { t: 'What the METAR tells you', s: 'Drifting, blowing, falling', labels: [], set: { k: 'h125', kind: 'hold', surf: 'powder', h0: 4, view: 'ground', from: 12 },
    w: `<p>The wind can lift snow and dust without any helicopter. The METAR shows how high it goes. What your rotor lifts, no METAR can tell you.</p>`,
    b: `<table class="res"><tr><td>DRSN, DRDU, DRSA</td><td>Low drifting: below 2 m</td></tr><tr><td>BLSN, BLDU, BLSA</td><td>Blowing: 2 m or more, the visibility drops</td></tr><tr><td>SN</td><td>Falling snow</td></tr><tr><td>DS, SS</td><td>Duststorm, sandstorm</td></tr></table><p>So look for <b>recent snow and frost</b>: cold, dry snow is loose.</p>`,
    acts: [['surf:powder', 'Fresh powder'], ['surf:settled', 'Settled snow'], ['view:ground', 'From the ground'], ['view:over', 'Overview']],
    x: 'The limit is <b>2 m (6 ft)</b> above the ground: below it is <b>DR</b>, from there on <b>BL</b>.',
    q: { q: 'A METAR reports BLSN. What does it mean?', a: ['Snow raised by the wind to 2 m or more', 'Snow raised by the wind below 2 m', 'Light snow showers', 'Snow that melts on the runway'], c: 0, why: 'BL means blowing, 2 m or more above the ground. Low drifting snow is DRSN.' } },
  { g: 'Where the cloud comes from' },
  { t: 'Downwash and ground jet', s: 'Wind along the surface', labels: ['Downwash', 'Ground jet'], set: { k: 'h125', kind: 'hold', surf: 'crust', h0: 3, view: 'side', air: true, cut: true, from: 10 },
    b: `<p>The rotor pushes air down. At the ground it turns and runs outwards as a thin, fast layer: the <b>ground jet</b>. Under this hover it reaches <b><span data-v="jet"></span></b>. If that is more than the surface can hold, loose particles fly.</p>${CV('jet', 'Wind at the ground against hover height')}<ul><li>Raise the hover and watch the jet weaken.</li></ul>`,
    acts: [['h0:2', '7 ft'], ['h0:8', '26 ft'], ['h0:15', '50 ft'], ['h0:30', '100 ft']],
    x: 'The jet is strongest <b>just outside the rotor disc</b>, not under the fuselage. In calm air a helicopter can move loose snow from about <b>100 ft</b> down.',
    q: { q: 'Where is the wind along the ground strongest below a hovering helicopter?', a: ['Just outside the edge of the rotor disc', 'Exactly under the rotor hub', 'Ten rotor diameters away', 'Above the rotor'], c: 0, why: 'Under the hub the air is almost still. The downwash turns outwards, and just outside the disc edge the layer is fastest.' } },
  { t: 'The snow comes back', s: 'Recirculation', labels: ['Air again through the rotor'], set: { k: 'h125', kind: 'hold', surf: 'powder', h0: 3, view: 'side', air: true, cut: true, from: 10 },
    b: `<p>In a low hover the jet curls up beside the helicopter. The rotor sucks the air in again, <b>with the snow in it</b>. So the cloud does not only stand around the helicopter: it falls onto the cockpit from above.</p><ul><li>Orange air goes through the rotor again.</li><li>Hide the air and look at the ring of snow, cut open.</li></ul>`,
    acts: [['air:1', 'Air'], ['air:0', 'Snow only'], ['h0:3', '10 ft'], ['h0:15', '50 ft'], ['cut:0', 'Not cut open']],
    x: 'Recirculating snow gets worse the <b>longer you hover low</b>. It is also a danger for the engine: snow or slush can collect at the intake and cause a <b>flame-out</b>.',
    q: { q: 'Why does the visibility keep getting worse in a low hover over loose snow?', a: ['The snow is sucked into the rotor again and recirculates', 'The engine produces water vapour', 'The snow melts under the rotor', 'The rotor makes new ice crystals'], c: 0, why: 'The air flows down, outwards, up and through the disc again. Each turn lifts more snow.' } },
  { t: 'Speed keeps you ahead', s: 'The cloud stays behind', labels: [], set: { k: 'h125', kind: 'hold', surf: 'powder', h0: 4, kt: 20, view: 'side', cut: false, from: 4 },
    b: `<p>At <b>20 kt</b> the downwash trails far behind and hardly touches the snow below you. The slower you fly, the farther forward the cloud creeps. Below about <b>10 kt</b> it catches you.</p><ul><li>Slow down step by step. Visibility now: <b><span data-v="vis"></span></b>.</li></ul>`,
    acts: [['kt:20', '20 kt'], ['kt:10', '10 kt'], ['kt:5', '5 kt'], ['kt:0', 'Hover'], ['view:pilot', 'Pilot']],
    x: 'This is the key to every snow and dust landing: arrive with <b>some forward speed</b> and touch down <b>before</b> the cloud reaches the cockpit.',
    q: { q: 'Which phase of an approach to loose snow is the most critical?', a: ['The last part, when the speed gets very low near the ground', 'The start of the descent at 60 kt', 'The base turn', 'The cruise descent'], c: 0, why: 'Only at low speed and low height does the cloud overtake the helicopter.' } },
  { t: 'Heavier, stronger, worse', s: 'Disc loading', labels: [], set: { k: 'uh60', kind: 'hold', surf: 'dust', h0: 5, mass: 9900, view: 'over', from: 10 },
    b: `<p><b>Disc loading</b> is the weight divided by the area of the rotor disc. The higher it is, the faster the downwash. This Black Hawk blows with <b><span data-v="dw"></span></b> under the rotor.</p>${CV('load', 'Disc loading of five aircraft')}<ul><li>Take fuel or load off, then change to the small H125.</li></ul>`,
    acts: [['km:uh60,9900', 'UH-60L, 9.9 t'], ['km:uh60,6200', 'UH-60L, 6.2 t'], ['km:h125,2300', 'H125, 2.3 t'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'Downwash speed grows with the <b>square root</b> of the disc loading: four times the loading gives twice the speed. A big, heavy helicopter also makes a <b>larger</b> cloud.',
    q: { q: 'Two helicopters have the same rotor. One is twice as heavy. How does its downwash speed compare in the hover?', a: ['About 1.4 times', 'The same', 'Twice', 'Four times'], c: 0, why: 'The speed goes with the square root of the disc loading. The square root of 2 is about 1.4.' } },
  { t: 'What lies on the ground?', s: 'Powder, crust, dust, sand', labels: [], set: { k: 'h125', kind: 'hold', surf: 'powder', h0: 4, view: 'over', from: 10 },
    b: `<p>The same hover over different ground. <b>Light, dry and loose</b> is bad: cold powder snow and fine dust. Heavy grains fall down again, wet or crusted snow stays where it is.</p><ul><li>Try all six. Visibility now: <b><span data-v="vis"></span></b>.</li></ul>`,
    acts: [['surf:powder', 'Fresh powder'], ['surf:settled', 'Settled snow'], ['surf:crust', 'Wet or icy snow'], ['surf:dust', 'Fine dust'], ['surf:sand', 'Coarse sand'], ['surf:gravel', 'Watered gravel']],
    x: 'Fine particles (about 1 to 10 µm) stay in the air longest. A <b>watered</b> landing site, matting or gravel binds the dust. Snow is worst when it is <b>cold and fresh</b>.',
    q: { q: 'Which surface gives the worst white-out risk?', a: ['Fresh, dry powder snow at low temperature', 'Wet snow near 0 °C', 'Old snow with an icy crust', 'Snow rolled by a snowcat'], c: 0, why: 'Dry powder does not stick together. Even weak downwash lifts it.' } },
  { t: 'Wind helps', s: 'If you use it', labels: ['Wind'], set: { k: 'h125', kind: 'hold', surf: 'powder', h0: 4, wk: 10, wd: 0, view: 'side', from: 10 },
    b: `<p>Wind from ahead works like forward speed: it carries the cloud <b>behind</b> the helicopter. With a tailwind the cloud drifts <b>ahead</b> of you, right where you want to look.</p><ul><li>Turn the wind and compare. Visibility ahead now: <b><span data-v="vis"></span></b>.</li></ul>`,
    acts: [['wind:10,0', 'Headwind 10 kt'], ['wind:10,90', 'From the right'], ['wind:10,180', 'Tailwind 10 kt'], ['wind:0,0', 'Calm'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'Land into wind if you can. If the wind is from the side, place yourself so that the cloud blows <b>away from the side with your reference</b>.',
    q: { q: 'Which wind is best for landing on loose snow?', a: ['A steady headwind', 'A light tailwind', 'Calm', 'Gusts from all directions'], c: 0, why: 'The headwind blows the snow behind the helicopter, and less power is needed.' } },
  { g: 'Before you land' },
  { t: 'Look before you leap', s: 'High reconnaissance', labels: ['Reference'], set: { k: 'h125', kind: 'high', surf: 'powder', hh: 15, view: 'over', zoom: 1.25, from: 0 },
    b: `<p>Decide while you still see everything. Fly over the site and check:</p><ul><li><b>Wind</b> and a clear <b>way out</b></li><li><b>Surface</b>: loose or firm, level, no hidden rocks, wires or people</li><li>A <b>reference</b> to look at during the landing</li><li><b>Power</b> for a hover out of ground effect</li></ul><p>Nothing suitable? Then this is not a landing site.</p>`,
    acts: [['view:over', 'Overview'], ['view:top', 'From above'], ['view:pilot', 'Pilot']],
    x: 'Power matters because a go-around or a high hover is flown <b>out of ground effect (HOGE)</b>. Without that reserve the way out is closed.',
    q: { q: 'Why should HOGE power be available for a landing on loose snow?', a: ['For a high hover and for a go-around straight from the cloud', 'To melt the snow', 'To make the skids sink in', 'It is only needed at sea level'], c: 0, why: 'Close to the ground you may need to climb vertically at any moment.' } },
  { t: 'A reference you can keep', s: 'Close, solid, in sight', labels: ['Reference'], set: { k: 'h125', kind: 'nohov', surf: 'powder', far: 0, view: 'pilot', from: ['TD', -8] },
    b: `<p>Snow without marks tells you nothing. You need <b>one solid thing</b> beside the landing point: a rock, a bush, a rucksack, kneeling people. It must be <b>close</b>: about as far away as the edge of the rotor disc. The view to it is <b><span data-v="ref"></span></b>.</p><ul><li>Move the reference far ahead and see when it vanishes.</li></ul>`,
    acts: [['far:0', 'Reference close'], ['far:1', 'Reference far ahead'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Place it at the <b>side of the pilot flying</b>, about 1 to 2 o\'clock. Loose items must be heavy or tied down: the downwash is as strong as a storm. No reference: <b>no landing</b>.',
    q: { q: 'Where should the visual reference be for a landing on loose snow?', a: ['Close to the pilot, about at the edge of the rotor disc', 'On the horizon', 'Directly under the tail', 'At least 100 m ahead'], c: 0, why: 'The shorter the line of sight through the cloud, the longer you see the object.' } },
  { g: 'Four ways to land' },
  { t: 'Straight to the ground', s: 'Landing without a hover', labels: ['Reference'], set: { k: 'h125', kind: 'nohov', surf: 'powder', view: 'over', path: true, from: ['TD', -9] },
    b: `<p>One steady approach, slower and slower, that ends <b>on the ground</b>, not in a hover. The cloud starts behind the cockpit and arrives when the skids are down.</p>${CV('vis', 'Visibility during the landing')}<ul><li>The cloud starts <b><span data-v="lead"></span></b> before touchdown.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['view:side', 'Side'], ['surf:dust', 'On dust'], ['surf:powder', 'On snow']],
    x: 'Also called <b>zero-speed</b> or <b>no-hover landing</b>. The rate of descent and the forward speed must reach zero together at the ground. Too fast is a hard landing, too slow is a hover in the cloud.',
    q: { q: 'What is the idea of the no-hover landing on loose snow?', a: ['Be on the ground before the cloud reaches the cockpit', 'Blow all the snow away first', 'Use less fuel', 'Avoid ground resonance'], c: 0, why: 'You keep the cloud behind you until the reference is no longer needed.' } },
  { t: 'Blow the snow away first', s: 'High hover', labels: ['Reference'], set: { k: 'h125', kind: 'high', surf: 'powder', hh: 15, view: 'over', path: true, from: ['@blow', -3] },
    b: `<p>Stop in a <b>high hover</b>, above the worst of the cloud. The downwash blows the loose snow away. When the ground below and the reference are clear, descend <b>slowly and vertically</b>.</p>${CV('vis', 'Visibility during the landing')}<ul><li>Clear after <b><span data-v="clr"></span></b> in the hover.</li><li>Too high, and the downwash is too weak to clear the ground. Then climb and go.</li></ul>`,
    acts: [['hh:10', '33 ft'], ['hh:15', '50 ft'], ['hh:20', '65 ft'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'This only works if the loose layer is <b>thin</b>, the ground below is firm, and there is <b>HOGE power</b>. The clear hole must be bigger than the rotor disc.',
    q: { q: 'What do you need for the high-hover technique on snow?', a: ['HOGE power and a thin loose layer', 'A long, deep layer of powder', 'A strong tailwind', 'A running take-off area'], c: 0, why: 'The hover is out of ground effect, and the snow must run out. In deep powder there is always more to blow up.' } },
  { t: 'Dust does not run out', s: 'High hover over the desert', labels: [], set: { k: 'uh60', kind: 'high', surf: 'dust', hh: 23, view: 'over', path: true, from: ['@blow', -3] },
    b: `<p>The same idea over dust: the Black Hawk hovers and waits. But under the dust lies <b>more dust</b>. The cloud grows, the reference stays hidden, and the crew has to <b>leave</b>.</p>${CV('vis', 'Visibility during the attempt')}<ul><li>Compare with gravel that was watered.</li></ul>`,
    acts: [['surf:dust', 'Fine dust'], ['surf:gravel', 'Watered gravel'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'After one or two failed attempts do not try again and again. Take <b>another site</b>. Repeating only makes the cloud bigger and the crew more tired.',
    q: { q: 'Your second approach to a dusty site also ends in a brown-out. What now?', a: ['Choose another landing site', 'Hover lower to blow the dust away', 'Try again with a tailwind', 'Descend through the dust by feel'], c: 0, why: 'Nothing about the site has changed. A better surface solves the problem.' } },
  { t: 'Rolling ahead of the dust', s: 'Run-on landing', labels: [], set: { k: 'uh60', kind: 'run', surf: 'dust', view: 'over', path: true, from: ['TD', -7] },
    b: `<p>With wheels and a firm, level surface the crew touches down <b>with forward speed</b>, here about <b>16 kt</b>. The dust is still behind the cockpit. Then a short roll and stop.</p>${CV('vis', 'Visibility during the landing')}<ul><li>When does the cloud catch up?</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Keeps the cloud farthest behind, but needs a <b>known surface</b>: a hidden ditch, rock or soft sand can tip the helicopter over. In unknown terrain and on snow it is rarely the choice.',
    q: { q: 'What is the main disadvantage of a run-on landing in dust?', a: ['Obstacles and holes in the surface can damage or overturn the helicopter', 'The cloud reaches the cockpit first', 'It needs more power than a high hover', 'It is only possible at night'], c: 0, why: 'The pilot must be sure that the ground is level and firm along the whole roll.' } },
  { t: 'The low hover trap', s: 'What not to do', labels: ['Reference', 'Drift'], set: { k: 'h125', kind: 'low', react: 'stay', surf: 'powder', view: 'side', path: true, from: ['Lost', -7] },
    b: `<p>Normal habit: approach to a <b>3 ft hover</b>, then set down. Over powder snow this is the worst place to be: low, slow, and the cloud is around you within seconds.</p>${CV('vis', 'Visibility in the low hover')}<ul><li>Reference lost at a height of <b><span data-v="lostH"></span></b>.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:pilot', 'Pilot'], ['surf:crust', 'On crusted snow'], ['surf:powder', 'On powder']],
    x: 'On firm ground a low hover is normal. On loose snow or dust: either <b>high enough</b> to stay above the cloud, or <b>straight to the ground</b>. Nothing in between.',
    q: { q: 'Which technique should be avoided on loose snow?', a: ['A long hover just above the surface', 'A no-hover landing', 'A high hover to clear the snow', 'A go-around'], c: 0, why: 'In the low hover the cloud is thickest and the reference disappears while there is still height to lose.' } },
  { t: 'Go around, now', s: 'The decision takes one second', labels: ['Reference'], set: { k: 'h125', kind: 'low', react: 'go', surf: 'powder', view: 'over', path: true, from: ['Lost', -5] },
    b: `<p>Reference gone? <b>Do not search for it.</b> Level the attitude on the instruments, add power, climb <b>vertically</b> out of the cloud, then accelerate.</p><ul><li>Out of the cloud after <b><span data-v="out"></span></b>.</li><li>Compare with the pilot who stays.</li></ul>${CV('path', 'Flight paths')}`,
    acts: [['react:go', 'Go around'], ['react:stay', 'Stay'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'Brief it <b>before</b> the approach: who looks at the reference, who watches the instruments, and the word that starts the go-around. Climb first: there may be obstacles ahead.',
    q: { q: 'You lose the visual reference at 10 ft over powder snow. What do you do?', a: ['Climb out on instruments at once', 'Hold the hover and wait', 'Move sideways out of the cloud', 'Lower the collective quickly'], c: 0, why: 'Waiting lets drift build up. Moving sideways close to the ground is exactly what leads to a rollover.' } },
  { t: 'Side by side', s: 'Which technique when?', labels: [], set: { k: 'h125', kind: 'nohov', surf: 'powder', view: 'side', path: true, from: ['TD', -9] },
    w: `<p>The four techniques, on the same snow and with the same helicopter. Look at the moment when the reference disappears.</p>`,
    b: `${CV('path', 'Flight paths of the four techniques')}<table class="res"><tr><td>No hover</td><td>Standard. Needs a good reference and practice.</td></tr><tr><td>High hover</td><td>Thin snow and HOGE power.</td></tr><tr><td>Run-on</td><td>Wheels, known and firm surface.</td></tr><tr><td>Low hover</td><td>Not on loose snow or dust.</td></tr></table>`,
    acts: [['kind:nohov', 'No hover'], ['kind:high', 'High hover'], ['kind:run', 'Run-on'], ['kind:low', 'Low hover']],
    x: 'There is no technique that always works. The <b>surface</b>, the <b>power</b> and the <b>reference</b> decide. The operations manual of the operator has the last word.',
    q: { q: 'Thin powder on a frozen lake, plenty of power, little to see. Which technique suits best?', a: ['High hover until the snow is blown away, then vertical descent', 'Low hover and wait', 'Run-on landing at 40 kt', 'Autorotation'], c: 0, why: 'The layer is thin, so it runs out, and the bare ice then gives a reference.' } },
  { g: 'What your body tells you' },
  { t: 'You think you are moving', s: 'False motion', labels: [], set: { k: 'h125', kind: 'hold', surf: 'powder', h0: 3, view: 'pilot', from: 8 },
    b: `<p>The helicopter stands <b>perfectly still</b>. But everything you see streams past. The brain takes this for your own movement, and you correct against a drift that is not there. This illusion is called <b>vection</b>.</p><ul><li>Switch on the hover display: the green dot stays in the centre.</li><li>Look from outside.</li></ul>`,
    acts: [['aid:1', 'Hover display on'], ['aid:0', 'Off'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'The balance organ is no help: it does not feel <b>slow or steady</b> motion. Dust layers can also look like a <b>tilted horizon</b>. Only a solid reference or the instruments count.',
    q: { q: 'Blowing snow streams past the cockpit in a hover. Which illusion is typical?', a: ['A feeling of moving although the helicopter stands still', 'A feeling of climbing during acceleration', 'Seeing the runway too short', 'Hearing the rotor slow down'], c: 0, why: 'Moving particles fill the field of view, and the brain reads them as own motion.' } },
  { t: 'You are moving and do not notice', s: 'Drift and rollover', labels: ['Drift'], set: { k: 'h125', kind: 'low', react: 'stay', surf: 'powder', view: 'chase', from: ['Lost', -2] },
    b: `<p>Without a reference the helicopter begins to <b>drift</b>, here to the right. The pilot feels nothing. Then a skid digs into the snow, becomes a <b>pivot</b>, and the thrust rolls the helicopter over.</p>${CV('drift', 'Sideways speed')}<ul><li>Sideways speed: <b><span data-v="side"></span></b>.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:ground', 'From the ground'], ['react:go', 'Go around instead']],
    x: 'This is <b>dynamic rollover</b>. It needs a pivot point, a rolling motion and rotor thrust greater than needed. The cure is <b>collective down</b>, gently, and at once. A touchdown with a little <b>forward</b> motion is much less dangerous than with sideways motion.',
    q: { q: 'Which movement at touchdown is the most dangerous in a white-out?', a: ['Sideways drift', 'Slow forward motion', 'A slightly nose-high attitude', 'A slow vertical descent'], c: 0, why: 'A skid or wheel that catches sideways becomes a pivot point for dynamic rollover.' } },
  { t: 'At night', s: 'The light shines back', labels: [], set: { k: 'h125', kind: 'hold', surf: 'powder', h0: 4, night: true, lamp: true, view: 'pilot', from: 9 },
    b: `<p>The landing light hits the cloud and the snow <b>throws it back</b> into your eyes. You see a bright, moving wall instead of the ground.</p><ul><li>Switch the light off and on.</li><li>Look at the beam from outside.</li></ul>`,
    acts: [['lamp:1', 'Light on'], ['lamp:0', 'Light off'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'Point the beam <b>down and to the side</b> at the reference, not into the cloud ahead. Be ready to dim it. In clear air by day the landing light helps: it brings back some <b>contrast</b> on snow.',
    q: { q: 'Why can the landing light make a white-out worse at night?', a: ['The particles scatter the light back into the pilot\'s eyes', 'It melts the snow', 'It uses too much electrical power', 'It makes the compass wrong'], c: 0, why: 'It is the same effect as high beam in fog when driving.' } },
  { g: 'Take-off and preparation' },
  { t: 'Take-off from snow', s: 'Through the cloud quickly', labels: [], set: { k: 'h125', kind: 'dep', react: 'max', surf: 'powder', view: 'over', path: true, from: 1 },
    b: `<p>Taking off has the same problem. A <b>low hover</b> to check everything puts you in the cloud. So make all checks on the ground, then climb <b>vertically with high power</b> until you are above it.</p>${CV('vis', 'Visibility during the take-off')}<ul><li>Compare the two take-offs on dust.</li></ul>`,
    acts: [['dep:max,h125,powder', 'High power, snow'], ['dep:max,uh60,dust', 'High power, dust'], ['dep:slow,uh60,dust', 'Low hover, dust'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Of the brown-out accidents counted by the US Army, about <b>80%</b> happened on landing and <b>20%</b> on take-off. Never take off <b>into a natural white-out</b>: there is no clear air to climb into.',
    q: { q: 'Which take-off is recommended from loose, dry snow?', a: ['Vertical climb with high power out of the cloud', 'A long low hover to check the power', 'A slow sideways hover-taxi', 'A tailwind take-off'], c: 0, why: 'You pass the cloud before it becomes thick, and you are above obstacles when the view is clear.' } },
  { t: 'Under the snow', s: 'After touchdown and before lift-off', labels: ['Reference'], set: { k: 'h125', kind: 'nohov', surf: 'powder', view: 'ground', from: ['TD', -2] },
    b: `<p>You do not see what carries you. Keep some <b>power on</b> and lower the collective slowly until the helicopter stands firmly.</p><ul><li><b>Tail sinks</b>: the tail rotor comes close to the snow.</li><li><b>One side sinks</b>: lift off again, do not force it.</li><li><b>Skids frozen</b>: loosen them gently with the pedals before lift-off. If one skid sticks, the helicopter can roll over.</li></ul>`,
    acts: [['view:ground', 'From the ground'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: '<b>Bear paws</b> are plates on the skids that spread the load on snow. Keep people away until the rotor has stopped: when a helicopter sinks in, the <b>blades are lower</b> above the ground.',
    q: { q: 'One skid is frozen to the ground. What is the risk at lift-off?', a: ['Dynamic rollover', 'Vortex ring state', 'Retreating blade stall', 'Loss of oil pressure'], c: 0, why: 'The stuck skid is a pivot point. Rising thrust turns the helicopter around it.' } },
  { t: 'Help from instruments and from below', s: 'Aids and preparation', labels: [], set: { k: 'uh60', kind: 'nohov', surf: 'dust', view: 'pilot', aid: true, from: ['TD', -8] },
    b: `<p>A <b>hover display</b> shows speed over the ground in every direction, even when you see nothing. The line points where the helicopter moves, the outer ring is 10 kt.</p><ul><li>Fly the landing with and without it.</li><li>Then prepare the site: watered gravel instead of dust.</li></ul>`,
    acts: [['aid:1', 'Hover display on'], ['aid:0', 'Off'], ['surf:dust', 'Fine dust'], ['surf:gravel', 'Watered gravel']],
    x: 'More help: <b>radio altimeter</b>, automatic hover, matting or water on the site, and crew members who call out height, drift and the cloud ("dust at the tail, at the door, at the cockpit"). None of them replaces the decision to <b>go around</b>.',
    q: { q: 'Which information does a hover display add in a brown-out?', a: ['Speed and direction of drift over the ground', 'Wind at 2,000 ft', 'The particle size of the dust', 'The distance to the next airfield'], c: 0, why: 'Slow drift is what the pilot cannot feel. The display shows it before touchdown.' } },
  { t: 'All in one approach', s: 'Summary', labels: ['Reference'], set: { k: 'uh60', kind: 'nohov', surf: 'dust', view: 'over', path: true, from: 0 },
    b: `<ul><li><b>Before</b>: surface, wind, power, reference, way out.</li><li><b>During</b>: no low hover. Straight to the ground, or high until it is clear.</li><li><b>Reference lost</b>: climb out at once.</li><li><b>Touchdown</b>: no sideways drift.</li></ul><p>Now fly it yourself: open <b>Fly</b> and press <b>Fly the landing yourself</b>.</p>`,
    acts: [['sum:uh60', 'Dust, UH-60L'], ['sum:h125', 'Snow, H125'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'Remember the pairs: <b>flat light</b> means no contrast, <b>white-out</b> means no horizon, <b>brown-out</b> means your own dust. In all of them slow drift is the killer.',
    q: { q: 'Which order is right for a landing in loose snow?', a: ['Reconnaissance, reference, no-hover landing, go around if the reference is lost', 'Low hover, reference, reconnaissance, landing', 'Landing, reconnaissance, reference, go-around', 'Go-around, low hover, reference, landing'], c: 0, why: 'Everything that can be decided is decided before the last 50 ft.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Richtige Antwort nicht immer an derselben Stelle
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'whiteout', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }

/* ---------- Werte in den Texten ---------- */
const visT = v => v > 150 ? 'clear' : v < 1.5 ? '1 m' : fmt(v) + ' m', kts = v => (Math.round(v / KTM * 10) / 10).toFixed(1) + ' kt';
function lesVal(k) {
  const h = S.h, R = FL; switch (k) {
    case 'vis': return S.light === 'white' ? '80 m' : visT(h.vis); case 'agl': return ftm(Math.max(0, h.h - gH(SITEOF(S.surf), h.x, h.z))); case 'jet': return fmt(curF.U / KTM) + ' kt'; case 'dw': return fmt(curF.w / KTM) + ' kt'; case 'ref': return h.tr < 0.05 ? 'lost' : fmt(h.tr * 100) + '% clear';
    case 'lead': return R.tTD === null || R.tCl === null ? 'not' : Math.max(0, R.tTD - R.tCl).toFixed(0) + ' s'; case 'clr': return R.tClr === null ? 'never: go around' : (R.tClr - tOf(['@blow', 0])).toFixed(0) + ' s'; case 'lostH': return R.tLost === null ? 'never lost' : ftm(stateAt(R, R.tLost).h); case 'side': return kts(Math.abs(h.vz));
    case 'out': { if (R.tGo === null) return 'never'; let i = Math.round(R.tGo / R.dt); while (i < R.n - 1 && R.vis[i] < 150) i++; return (i * R.dt - R.tLost).toFixed(0) + ' s'; }
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
let curSet = {}, showNow = '';
function setupLesson(k) { if (k < 0) return; const s = curSet = lessonItems[k].set || {}; quizOff(); setKind(s.kind, s); showNow = k === 1 ? 'snow' : ''; S.play = true; startAt(t0Of()); go(S.view); syncUi(); }
const SHOW = { flat: { k: 'h125', kind: 'flat', react: 'on', surf: 'settled', light: 'flat', from: 8 }, white: { k: 'h125', kind: 'flat', react: 'on', surf: 'settled', light: 'white', from: 8 }, snow: { k: 'h125', kind: 'low', react: 'stay', surf: 'powder', from: ['Lost', -4] }, dust: { k: 'uh60', kind: 'low', react: 'stay', surf: 'dust', from: ['Lost', -4] } };
const VON = { nohov: ['TD', -9], high: ['@blow', -3], run: ['TD', -7], low: ['Lost', -6], dep: 1, flat: 0, hold: 10 };
// Knöpfe: «view:…», «react:…», «kind:…», «surf:…», «km:Muster,kg», «kt», «h0:m», «hh:m», «wind:kt,°», «light», «air», «cut», «aid», «lamp», «far», «show:…», «dep:Art,Muster,Boden», «sum:Muster»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(','), again = f => { if (f !== undefined) S.from = f; startAt(t0Of()); S.play = true; go(S.view); syncUi(); }, V0 = S.view;
  switch (k) {
    case 'view': go(v); syncUi(); return; case 'air': S.air = !!n; syncUi(); return; case 'cut': S.cut = !!n; syncUi(); return; case 'aid': S.aid = !!n; syncUi(); return; case 'lamp': S.lamp = !!n; stageSync(); syncUi(); return; case 'light': S.light = v; stageSync(); syncUi(); return;
    case 'react': S.react = v; again(S.kind === 'low' ? ['Lost', -4] : undefined); return; case 'kind': { S.kind = v; S.react = KIND[v].react[0]; again(VON[v]); return; }
    case 'surf': { S.surf = v; if (S.kind === 'low' && getFlight(flOpt()).tLost === null) S.from = 5; else if (S.kind === 'low') S.from = curSet.from; stageSync(); again(); return; } case 'km': S.k = L[0]; S.mass = +L[1]; stageSync(); again(); return;
    case 'kt': S.kt = n; again(n ? 4 : 10); return; case 'h0': S.h0 = n; again(S.air && !CL.on ? 6 : 10); return; case 'hh': S.hh = n; again(); return; case 'wind': S.wk = +L[0]; S.wd = +L[1]; again(); return; case 'far': S.far = n; again(n ? ['Lost', -5] : curSet.from); return;
    case 'show': showNow = v; setKind(SHOW[v].kind, Object.assign({}, SHOW[v], { view: V0 })); again(); return; case 'dep': S.react = L[0]; S.k = L[1]; S.surf = L[2]; S.mass = HK().m; stageSync(); again(1); return; case 'sum': S.k = v; S.mass = HK().m; S.surf = v === 'h125' ? 'powder' : 'dust'; stageSync(); again(0); return;
  }
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',');
  switch (k) { case 'view': case 'react': case 'kind': case 'surf': case 'light': return S[k] === v; case 'air': case 'cut': case 'aid': case 'lamp': return S[k] === !!n; case 'km': return S.k === L[0] && S.mass === +L[1]; case 'kt': case 'h0': case 'hh': case 'far': return S[k] === n; case 'wind': return S.wk === +L[0] && (S.wd === +L[1] || !S.wk); case 'show': return showNow === v; case 'dep': return S.react === L[0] && S.k === L[1] && S.surf === L[2]; case 'sum': return S.k === v; }
  return false;
}
