// Lektionen: jede setzt Flug, Seillänge, Luft und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const LESSONS = [
  { g: 'The job' },
  { t: 'Water from the air', s: 'What this model is about', labels: ['Lake', 'Fire'], set: { kind: 'trip', view: 'over', path: true, from: ['@go', -6] },
    b: `<p>A forest burns above a mountain lake. An <b>H125</b> carries water in a <b>bucket</b> on a long line: 1,000 litres each time.</p><ul><li>Fill the bucket in the lake.</li><li>Fly around the smoke.</li><li>Drop along the edge of the fire, then go back.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:fire', 'The fire']],
    x: 'Every part of this trip is known from other lessons: <b>external load</b>, <b>hover out of ground effect</b>, <b>vortex ring</b>, <b>turbulence</b>. Firefighting puts all of them into two minutes.',
    q: { q: 'Which hover performance counts when a helicopter lifts a bucket on a 20 m line?', a: ['Out of ground effect (HOGE)', 'In ground effect (HIGE)', 'Performance with a running take-off', 'Autorotation performance'], c: 0, why: 'The rotor is far above the water. There is no ground cushion to help.' } },
  { t: 'What the water does', s: 'It buys time', labels: [], set: { kind: 'drop', react: 'norm', view: 'side', from: ['Drop', -4] },
    b: `<p>Water <b>cools</b> the burning edge and wets what has not burnt yet. The flames get small. But it dries again after some minutes.</p><ul><li>This drop cools about <b><span data-v="held"></span></b> of the fire edge.</li><li>Then the <b>ground crew</b> can walk up to it and really put it out.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:top', 'From above'], ['view:crew', 'From the ground']],
    x: 'Aircraft alone seldom put out a forest fire. They <b>slow it down</b> and protect the people on the ground, who dig, soak and check every hot spot.',
    q: { q: 'What is the main effect of a water drop on a forest fire?', a: ['It slows the fire so that the ground crew can work', 'It puts out the whole fire for good', 'It pushes the smoke to the ground', 'It protects the forest for several days'], c: 0, why: 'Water evaporates. Without people on the ground the edge starts to burn again.' } },
  { t: 'Parts of a fire', s: 'Head, flanks, rear', labels: ['Head', 'Flank', 'Anchor point'], set: { kind: 'trip', view: 'fire', parts: true, from: ['@run', -8] },
    b: `<p>Wind and slope give a fire its shape. Everybody uses the same words on the radio:</p><ul><li><b>Head</b>: runs with the wind and uphill. Fast, hot, high flames.</li><li><b>Flanks</b>: the two sides.</li><li><b>Rear</b>: burns slowly against the wind.</li><li><b>Anchor point</b>: a safe place, such as a road, where the work starts.</li></ul>`,
    acts: [['view:fire', 'The fire'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'A <b>spot fire</b> starts ahead of the head, where sparks land. It can trap crews between two fires. Report it at once.',
    q: { q: 'Which part of a wildfire spreads fastest?', a: ['The head', 'The rear', 'The left flank', 'The anchor point'], c: 0, why: 'The head runs with the wind. Uphill it is faster still, because the flames heat the fuel above them.' } },
  { t: 'The bucket', s: 'From the hook to the valve', labels: ['Cargo hook', 'Control head', 'Bucket'], set: { kind: 'park', L: 15, view: 'side' },
    b: `<ul><li><b>Cargo hook</b> under the belly: 1,400 kg on the H125.</li><li><b>Long line</b>: 15 m (50 ft) or more.</li><li><b>Control head</b>: the pilot presses a button, it opens the valve.</li><li><b>Bucket</b>: strong fabric, folds up for transport. A weight on one side makes it <b>tip over</b> in the water.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:crew', 'Close to the bucket'], ['view:down', 'Look down']],
    x: 'There are two buttons, and they must never be mixed up: one opens the <b>valve</b> (the water goes), the other opens the <b>cargo hook</b> (everything goes).',
    q: { q: 'What happens when the pilot opens the cargo hook instead of the valve?', a: ['Bucket and line fall off', 'Only the water leaves the bucket', 'The bucket fills faster', 'Nothing, the hook is locked in flight'], c: 0, why: 'The hook holds the whole system. Anyone below would be in great danger.' } },
  { t: 'Direct or indirect?', s: 'The flames decide', labels: [], set: { kind: 'trip', view: 'fire', from: ['@run', -12] },
    b: `<p>The height of the flames at the edge decides who can work there:</p><table class="res"><tr><td>up to 1.2 m</td><td>people with hand tools can work at the edge</td></tr><tr><td>to 2.4 m</td><td>too hot for hand tools: machines, engines, aircraft</td></tr><tr><td>to 3.4 m</td><td>very hard to hold, trees start to burn at the top</td></tr><tr><td>more</td><td>the head cannot be stopped directly</td></tr></table><ul><li><b>Direct attack</b>: water on the burning edge.</li><li><b>Indirect attack</b>: a line well ahead of the fire.</li></ul>`,
    acts: [['view:fire', 'The fire'], ['view:top', 'From above']],
    x: 'Flame height stands for <b>intensity</b>, the heat per metre of fire edge. About 350 kW per metre is the limit for hand tools, about 3,500 kW per metre the limit for any attack at the head.',
    q: { q: 'The flames at the head are 6 m high. What is sensible?', a: ['Work at the flanks and prepare a line further ahead', 'Send a crew with hand tools to the head', 'Drop from a hover right above the flames', 'Wait below the fire at the head'], c: 0, why: 'At this height a direct attack on the head fails. Start at the rear and the flanks, where the fire is weaker.' } },
  { g: 'Taking water' },
  { t: 'Into the wind, straight down', s: 'Filling the bucket', labels: [], set: { kind: 'dip', react: 'norm', view: 'side', from: 13 },
    b: `<ul><li>Look first: poles, cables, trees, boats, swimmers.</li><li>Approach <b>into the wind</b>, slowly, with the bucket well above the water.</li><li>Stop, then go straight down. The bucket tips and sinks.</li><li>Lift <b>vertically</b> until the bucket is clear. Only then fly forward.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:down', 'Look down'], ['view:crew', 'From the shore']],
    x: 'Still water gives no picture of height: the surface looks like glass. Use the <b>shore</b>, the ripples and the line. The pilot looks out of the side window, called <b>vertical reference</b>.',
    q: { q: 'Why is glassy water a trap for the pilot?', a: ['Height above it is hard to judge', 'It makes the air thinner', 'The bucket floats on it', 'It increases the wind'], c: 0, why: 'Without ripples the eye finds nothing to hold on to. The bucket, the shore and the radio altimeter help.' } },
  { t: 'How much water?', s: 'High, hot and heavy', labels: [], set: { kind: 'dip', react: 'norm', view: 'side', from: ['@lift', -3] },
    b: `<p>Lifting out of the lake is the hardest moment. Now the limit is <b><span data-v="maxw"></span></b>.</p>${CV('lift', 'Highest amount of water against pressure altitude')}<ul><li>Try the same bucket high up on a hot day.</li><li>A <b>strap</b> makes the bucket smaller, often down to 70%.</li><li>Later there is less fuel on board: the bucket may be fuller.</li></ul>`,
    acts: [['air:5000,28', '5,000 ft, 28 °C'], ['air:8000,32', '8,000 ft, 32 °C'], ['fill:1', 'Full, 1,000 L'], ['fill:0.7', 'Strap, 700 L']],
    x: '1 litre of water weighs <b>1 kg</b>. Pull the bucket out quickly and it stays fuller, slowly and more water runs over the edge. If it is too heavy: <b>open the valve</b>, do not pull harder.',
    q: { q: 'The bucket hangs half out of the water, torque is at the limit, the climb has stopped. What do you do?', a: ['Open the valve and let water out', 'Pull more collective for a few seconds', 'Fly forward with the bucket in the water', 'Turn with the wind'], c: 0, why: 'More pull costs rotor speed. Less water is the only quick way to less mass.' } },
  { t: 'Caught under water', s: 'An anchor below you', labels: ['Tree trunk'], set: { kind: 'dip', react: 'snag', view: 'side', from: ['@lift', -2] },
    b: `<p>The bucket hangs on a tree trunk below the surface. The pull rises above the weight of bucket and water: <b><span data-v="ten"></span></b>.</p>${CV('ten', 'Line pull over time')}<ul><li>Lower the collective, take the pull off.</li><li>Not free? <b>Release the hook.</b></li></ul><p>Flowing water does the same: it pulls at a full bucket like at an anchor.</p>`,
    acts: [['react:snag', 'Caught'], ['react:norm', 'Free'], ['view:crew', 'From the shore']],
    x: 'In 2009 a Bell 212 was pulled into a Canadian river: approach with a tailwind, full bucket in the current, and the hook release was <b>switched off</b>. Arm the release before every trip and wear a life jacket.',
    q: { q: 'Why must the cargo hook release be armed before you dip the bucket?', a: ['So that you can let go at once if the bucket is caught', 'So that the bucket fills', 'So that the valve opens by itself', 'So that the line gets longer'], c: 0, why: 'A caught bucket ties the helicopter to the water. There is no time to search for a switch.' } },
  { t: 'Shorter every time', s: 'Vortex ring above the lake', labels: [], set: { kind: 'dip', react: 'steep', view: 'side', from: 1 },
    b: `<p>Trip number twenty. The pilot wants to save time: steep, fast, and with the wind from behind. The rotor sinks into its <b>own downwash</b>.</p>${CV('vrs', 'Rate of descent against airspeed')}<ul><li>Keep the approach long and flat, into the wind.</li><li>Below 30 kt: not more than <b>500 ft/min</b> down.</li><li>Caught? <b>Forward or sideways</b> out of it, not more collective.</li></ul>`,
    acts: [['react:steep', 'Steep, tailwind'], ['react:recover', 'Fly out of it'], ['react:norm', 'Long and flat']],
    x: 'Australia, 2019: an S-64 hit the water of a dam in just this way. The approaches had become <b>shorter and steeper each time</b>. The crew got out because they were trained to escape under water.',
    q: { q: 'A helicopter descends at 1,000 ft/min with almost no airspeed and power on. Which danger is this?', a: ['Vortex ring state', 'Retreating blade stall', 'Mast bumping', 'Ground resonance'], c: 0, why: 'Low airspeed, high rate of descent and power: the three conditions for the vortex ring state.' } },
  { g: 'On the way' },
  { t: 'Bucket and tail rotor', s: '80 kt and 15 m', labels: ['Tail rotor'], set: { kind: 'bare', react: 'short', view: 'side', from: 3 },
    b: `<p>The empty bucket is light and has a lot of drag. If it <b>collapses</b>, it flies like a rag. On a short line it reaches the tail rotor.</p>${CV('gap', 'Distance from the line to the tail rotor')}<ul><li>H125 with a bucket: never faster than <b>80 kt</b>.</li><li>Long line: at least <b>15 m (50 ft)</b>.</li></ul>`,
    acts: [['react:short', '5.6 m line, collapsed'], ['react:ok', '15 m line'], ['view:chase', 'Behind']],
    x: 'New Zealand, 2019: this happened to an AS350 at about 70 kt with an 8.5 m line. Without a long line the whole system must be so <b>short</b> that it cannot reach the tail rotor, at least 15 cm shorter.',
    q: { q: 'Which line is safe with a bucket on an H125?', a: ['A long line of 15 m or more', 'A line of 8 m', 'A line exactly as long as the tail boom', 'Any length, below 100 kt'], c: 0, why: 'Either too short to reach the tail rotor or at least 15 m. Everything between is dangerous.' } },
  { t: 'One after the other', s: 'Traffic at the fire', labels: [], set: { kind: 'trip', view: 'over', path: true, from: ['@go', -2] },
    b: `<p>Helicopters, water bombers and drones all want to go to the same place. This is why the airspace has <b>rings</b>. This picture shows the system used in the USA:</p>${CV('fta', 'Rings around a fire at 12, 7 and 5 nautical miles')}<ul><li>Call the aircraft in charge <b>before</b> you enter.</li><li>No answer: wait outside.</li><li>Fly the same circuit as everybody, in the same direction.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:top', 'From above'], ['view:pilot', 'Pilot']],
    x: 'In Europe the state often sets up a <b>temporary restricted area</b>, published by NOTAM. A private <b>drone</b> near a fire stops all aircraft: nobody can see it in the smoke.',
    q: { q: 'You arrive at a fire and nobody answers your call. What do you do?', a: ['Stay outside and keep calling', 'Fly in below the smoke', 'Make one drop and leave', 'Circle above the head of the fire'], c: 0, why: 'Without contact nobody knows about you: neither the other aircraft nor the people on the ground.' } },
  { t: 'Smoke and hot air', s: 'Stay on the wind side', labels: [], set: { kind: 'smoke', react: 'into', view: 'chase', from: 3 },
    b: `<p>In the smoke you see nothing: no ground, no cables, no other aircraft. The air is <b>rough</b>, and it is <b>hot</b>, so the rotor lifts less.</p><ul><li>Fly <b>around</b> it on the side the wind comes from.</li><li>Always keep a <b>way out</b>, downhill and into clear air.</li><li>Expect strong gusts at the edge of the column.</li></ul>`,
    acts: [['react:into', 'Into the smoke'], ['react:around', 'Around it'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Firefighting is flown under <b>VFR</b>. Smoke is no cloud, but it takes the visibility in the same way. If you do get in: <b>instruments</b>, wings level, turn towards the way out.',
    q: { q: 'On which side do you fly past a smoke column?', a: ['On the side the wind comes from', 'On the side the wind blows to', 'Straight through the top', 'Close below the smoke'], c: 0, why: 'The wind carries smoke, heat and turbulence away from this side.' } },
  { g: 'The drop' },
  { t: 'How high?', s: 'Too low, too high', labels: ['Bucket'], set: { kind: 'drop', react: 'high', view: 'side', from: ['Drop', -4] },
    b: `<p>From high up the water turns into <b>rain</b>: wide, thin, and the wind takes a part of it.</p>${CV('pat', 'Water on the ground along the drop')}<ul><li>Too low: the bucket hits trees, and the <b>downwash</b> feeds the flames.</li><li>Good here: about <b>80 ft</b> below the bucket.</li></ul>`,
    acts: [['react:low', '20 ft'], ['react:norm', '80 ft'], ['react:high', '250 ft'], ['view:top', 'From above']],
    x: 'Water on the ground is measured as <b>coverage level</b>: gallons per 100 square feet. Level 1 is 0.4 L/m². Grass needs about level 1, conifer forest 2 to 4, thick brush 6.',
    q: { q: 'What happens to the water when the drop height is doubled?', a: ['It covers a wider area with less water per square metre', 'It hits harder and deeper', 'Nothing changes in calm air', 'It covers a shorter line'], c: 0, why: 'The falling water spreads out and small drops get lost on the way.' } },
  { t: 'How fast?', s: 'Speed draws the line', labels: [], set: { kind: 'drop', react: 'norm', v: 30, view: 'top', from: ['Drop', -3] },
    b: `<p>The bucket is empty after about 4 seconds. The speed decides how long the wet line becomes.</p>${CV('pat', 'Water on the ground along the drop')}<ul><li><b>Slow</b>: short and very wet, good for one hot spot.</li><li><b>Medium</b>: a line along the edge.</li><li><b>Fast</b>: long, but too thin to stop a forest fire.</li></ul>`,
    acts: [['v:15', '15 kt'], ['v:30', '30 kt'], ['v:45', '45 kt'], ['v:70', '70 kt'], ['view:side', 'Side']],
    x: 'US test drops with a 2,500 L bucket show it: the longest thin line was 160 m, the longest line with enough water for <b>thick brush</b> only 66 m.',
    q: { q: 'The same bucket is dropped at twice the speed. The wet line becomes …', a: ['longer and thinner', 'shorter and wetter', 'wider and wetter', 'the same'], c: 0, why: 'The same water is spread over more metres.' } },
  { t: 'Wind moves the water', s: 'Aim upwind', labels: ['Bucket'], set: { kind: 'drop', react: 'norm', H: 40, ws: 20, view: 'side', from: ['Drop', -4] },
    b: `<p>The water falls for <b><span data-v="fall"></span></b>. In this time the wind carries it <b><span data-v="drift"></span></b>.</p>${CV('drift', 'Path of the water with different winds')}<ul><li>Fly <b>into the wind</b>: slow over the ground and good control.</li><li>The water first flies on with the helicopter, then the wind pushes it back.</li><li>Across the wind: aim beside the target, on the side the wind comes from.</li></ul>`,
    acts: [['ws:0', 'No wind'], ['ws:12', '12 kt'], ['ws:20', '20 kt'], ['H:15', 'From 50 ft'], ['H:40', 'From 130 ft']],
    x: 'In strong wind a drop from high up is wasted. And the fire runs faster just then. The decision to <b>stop flying</b> belongs to the pilot in command.',
    q: { q: 'The wind blows from the left across your drop line. Where do you aim?', a: ['Left of the target', 'Right of the target', 'Straight at the target', 'Behind the target'], c: 0, why: 'The wind moves the falling water to the right. Start on the side the wind comes from.' } },
  { t: 'Where first?', s: 'From the anchor to the head', labels: ['Anchor point', '1', '3'], set: { kind: 'trip', view: 'fire', order: true, from: ['@run', -8] },
    b: `<p>Everybody wants to hit the high flames at the head. But then the fire simply goes <b>around</b> the wet place.</p><ul><li>Start at the <b>anchor point</b>, where the crew stands.</li><li>Go along the <b>flanks</b>, each drop <b>overlaps</b> the last one.</li><li>Close the <b>head</b> at the end, when it is narrow.</li></ul><p>Try it yourself in the tab <b>Attack</b>.</p>`,
    acts: [['view:fire', 'The fire'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'There is one exception: if a <b>house</b> or people are in the way of the head, protect them first.',
    q: { q: 'Why does a drop overlap the one before?', a: ['So that no gap stays open for the fire', 'So that the helicopter can fly slower', 'To save water', 'To cool the bucket'], c: 0, why: 'A gap of a few metres is enough. The fire runs through and is behind the line.' } },
  { t: 'People below', s: 'A tonne from the sky', labels: ['Firefighters', 'Lie down'], set: { kind: 'drop', react: 'hold', people: true, view: 'crew', from: ['@run', 0] },
    b: `<p>1,000 litres are a <b>tonne</b>. They break branches, roll stones and knock people over. Here somebody is still on the line, so the pilot <b>does not open</b> the valve.</p><ul><li>Drop only when the ground says: <b>line clear</b>.</li><li>Never fly with a load over people.</li></ul>`,
    acts: [['react:hold', 'No drop'], ['react:norm', 'Caught in a drop'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'If you cannot get away: <b>lie face down, helmet on, head towards the aircraft</b>, tools away to the side, hold on to something firm. Do not run, except when you will surely make it.',
    q: { q: 'You are ready to drop and lose radio contact with the ground crew. Your action?', a: ['Do not drop, go around and find contact again', 'Drop, they have seen you', 'Drop a little higher', 'Drop beside them as a signal'], c: 0, why: 'Without contact you do not know if the line is clear. In 2009 six firefighters in the USA were hit after the contact was lost.' } },
  { t: 'Downhill, never up', s: 'Keep the way out open', labels: [], set: { kind: 'drop', react: 'uphill', view: 'side', from: ['Drop', -6] },
    b: `<p>Here the pilot flies <b>uphill</b>. The slope climbs faster than the heavy helicopter can. Torque: <b><span data-v="trq"></span></b>.</p><ul><li>Fly drops <b>downhill</b> or along the slope.</li><li>Then the way out is free, even if the valve does not open.</li><li>Uphill also means: with the wind, into smoke and heat.</li></ul>`,
    acts: [['react:uphill', 'Uphill'], ['react:norm', 'Downhill'], ['view:pilot', 'Pilot']],
    x: 'Ask before every run: <b>what if the water does not go?</b> If the answer is "then I cannot clear the ridge", it is the wrong direction.',
    q: { q: 'Why is a drop run flown downhill?', a: ['The helicopter can always get away, even with a full bucket', 'The water falls faster', 'The bucket opens only downhill', 'The rotor makes less noise'], c: 0, why: 'Down the slope the ground falls away. No extra power is needed to escape.' } },
  { t: 'Suddenly lighter', s: 'The moment of the drop', labels: ['Bucket'], set: { kind: 'drop', react: 'norm', view: 'chase', from: ['Drop', -4] },
    b: `<p>In 4 seconds the rotor loses more than a <b>third</b> of the mass it carries. The helicopter wants to climb.</p>${CV('mass', 'Mass and torque during the drop')}<ul><li><b>Lower the collective</b> smoothly with the water.</li><li>Do not climb into other traffic above you.</li><li>Now the bucket is light again: watch the speed.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'If the engine fails, the same thing helps: <b>open the valve or the hook</b>, and the glide begins with a light helicopter.',
    q: { q: 'What does the pilot do with the collective while the water leaves the bucket?', a: ['Lower it smoothly', 'Raise it', 'Hold it firmly', 'Move it to full down'], c: 0, why: 'Less mass needs less thrust. Without a correction the helicopter shoots upwards.' } },
  { g: 'The whole picture' },
  { t: 'Litres per hour', s: 'The nearest water wins', labels: ['Lake', 'Fire'], set: { kind: 'trip', view: 'over', path: true, src: 'lake', from: ['@go', -2] },
    b: `<p>Not the size of the bucket alone decides, but the time for one trip: <b><span data-v="turn"></span></b>.</p>${CV('turn', 'Litres per hour against distance to the water')}<ul><li>Look for a pond, a pool, or set up a <b>water tank</b> close to the fire.</li><li>A small helicopter next to a lake beats a large one far away.</li></ul>`,
    acts: [['src:lake', '0.6 km'], ['src:river', '4 km'], ['src:far', '9 km']],
    x: '<b>Trips per hour = 60 ÷ minutes per trip.</b> Add the breaks for fuel, and rest for the pilot: many short trips are very tiring.',
    q: { q: 'One trip takes 6 minutes with 1,000 L. How much water arrives in one hour?', a: ['10,000 L', '6,000 L', '1,000 L', '60,000 L'], c: 0, why: '60 ÷ 6 = 10 trips. 10 × 1,000 L = 10,000 L.' } },
  { t: 'Water, foam, retardant', s: 'What is in the bucket?', labels: [], set: { kind: 'drop', react: 'norm', view: 'side', from: ['Drop', -4] },
    b: `<table class="res"><tr><td>Water</td><td>cools, dries within minutes: on the flames</td></tr><tr><td>Foam</td><td>a small part of soap, below 1%: the water sticks and soaks in better</td></tr><tr><td>Retardant</td><td>salts in water, coloured red: works even when dry, as a line <b>ahead of</b> the fire</td></tr></table>`,
    acts: [['view:side', 'Side'], ['view:top', 'From above']],
    x: 'Foam and retardant harm fish. They are kept away from <b>lakes and streams</b>, and a bucket with foam must not be dipped into open water.',
    q: { q: 'Which agent still works after the water in it has dried?', a: ['Retardant', 'Water', 'Foam', 'Sea water'], c: 0, why: 'The salts stay on the plants and make them burn badly. This is why it is dropped ahead of the fire.' } },
  { t: 'Tanks and water bombers', s: 'Who carries how much?', labels: [], set: { kind: 'drop', react: 'norm', view: 'crew', from: ['Drop', -5] },
    b: `<table class="res"><tr><td>H125 with bucket</td><td>up to 1,000 L</td></tr><tr><td>CL-415, scoops from a lake</td><td>about 6,000 L</td></tr><tr><td>S-64 helicopter with tank</td><td>about 10,000 L</td></tr></table><ul><li>The <b>CL-415</b> takes water in 12 s while it skims over the lake. It needs a long, clear lake.</li><li>A <b>bucket</b> fits into a small mountain lake or a pool.</li></ul>`,
    acts: [['view:crew', 'From the ground'], ['view:chase', 'Behind']],
    x: 'A fixed <b>tank with a snorkel</b> has no line that can catch the tail rotor, and the helicopter may fly faster. The bucket is cheaper and is ready in minutes.',
    q: { q: 'What is the advantage of a bucket over a flying boat that scoops?', a: ['It can be filled in a very small lake', 'It holds more water', 'It flies faster', 'It needs no pilot training'], c: 0, why: 'The helicopter goes down vertically. The flying boat needs a long run over open water.' } },
  { t: 'Which rules apply?', s: 'EASA or the state?', labels: [], set: { kind: 'trip', view: 'chase', from: ['@go', 2] },
    b: `<p>Firefighting ordered by a public authority is a job of the <b>state</b>, like police or customs. The EASA Basic Regulation <b>does not cover</b> such flights.</p><ul><li>The country sets its own rules. It may choose to use the EASA rules.</li><li>Other lifting work with the same helicopter is <b>SPO</b>, specialised operations.</li><li>Rules of the air and airspace concern everybody.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Regulation (EU) <b>2018/1139</b>, Article 2(3)(a): military, customs, police, search and rescue, <b>firefighting</b>, border control, coastguard. This lesson is not a separate exam topic: it uses 070 knowledge in one real job.',
    q: { q: 'Which flight is outside the EASA Basic Regulation, unless the state decides otherwise?', a: ['Firefighting for a public authority', 'Carrying concrete to a building site', 'A sightseeing flight', 'Spraying a vineyard'], c: 0, why: 'State tasks such as firefighting are excluded in Article 2(3)(a). The other three are commercial or specialised operations.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Richtige Antwort nicht immer an derselben Stelle
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'aerial-firefighting', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }

/* ---------- Werte in den Texten ---------- */
const kgv = x => fmt(Math.round(x / 10) * 10) + ' kg', LIMN = { hook: 'hook', mass: 'maximum mass', hover: 'hover power' };
const driftNow = () => { const o = FL.o, tf = fallT(o.H); return o.ws * KTM * Math.max(0, tf - TAUV * (1 - Math.exp(-tf / TAUV))); };
function lesVal(k) {
  const h = S.h; switch (k) {
    case 'held': return FL.held ? Math.max(0, FL.held.m) + ' m' : ''; case 'ten': return kgv(h.b === '' ? 0 : h.ten / G); case 'trq': return Math.round(clamp(h.P / FL.pa, 0, 1.02) * 100) + '%';
    case 'maxw': { const l = maxWater(atmo(S.pa, S.oat), S.fuel); return l.L >= BK.vol ? '1,000 L, the bucket is full' : fmt(Math.floor(l.L / 10) * 10) + ' L, set by the ' + LIMN[l.k]; }
    case 'fall': return fallT(FL.o.H).toFixed(1) + ' s'; case 'drift': return Math.round(driftNow()) + ' m'; case 'turn': return turnMin(SRC[S.src].d).toFixed(1) + ' min, ' + rund(lPerH(SRC[S.src].d), 100) + ' L per hour';
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
let curSet = {};
function setupLesson(k) { if (k < 0) return; const s = curSet = lessonItems[k].set || {}; quizOff(); setKind(s.kind, s); S.play = true; curFlight(); startAt(t0Of()); go(S.view); syncUi(); }
// Beginn je Reaktion, damit der wichtige Augenblick bald kommt
const FROMR = { trip: { norm: ['@go', -4] }, dip: { norm: 13, heavy: ['@lift', -3], snag: ['@lift', -2], steep: 1, recover: 1 }, drop: { norm: ['Drop', -4], low: ['Drop', -4], high: ['Drop', -4], fast: ['Drop', -3], uphill: ['Drop', -6], hold: ['@run', 0] }, smoke: { around: 0, into: 3 }, bare: { ok: 3, short: 3 } };
// Knöpfe: «react:…», «view:…», «L:m», «fill:0…1», «air:ft,°C», «fuel:kg», «ws:kt», «H:m», «v:kt», «src:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, again = () => { curFlight(); startAt(t0Of()); S.play = true; syncUi(); };
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'src') { S.src = v; syncUi(); return; }
  if (k === 'react') { S.react = v; S.from = FROMR[S.kind][v]; heavyAir(v); } else if (k === 'air') [S.pa, S.oat] = v.split(',').map(Number); else S[k] = n;
  again(); go(S.view);
}
// «Zu schwer» braucht dünne Luft
function heavyAir(v) { if (S.kind === 'dip' && v === 'heavy') { S.pa = 8000; S.oat = 32; S.fill = 1; } }
function lesActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); return k === 'air' ? S.pa + ',' + S.oat === v : k === 'view' || k === 'react' || k === 'src' ? S[k] === v : S[k] === +v; }
