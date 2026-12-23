// Lektionen: jede setzt Flug, Handlung, Masse, Wetter und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const VAL = k => `<b><span data-v="${k}"></span></b>`;
const LESSONS = [
  { g: 'What keeps the rotor turning' },
  { t: 'Engine failure to touchdown', s: 'The whole flight in 40 seconds', labels: ['Engine fails', 'Flare', 'Cushion', 'R44', 'Aiming point'], set: { kind: 'full', view: 'path', rate: 2 },
    b: `<p>An R44 cruises at 700 ft and the <b>engine stops</b>. It does not fall: air from below keeps the rotor turning. It glides at 70 kt, flares and lands softly on the asphalt.</p><ul><li><b>Path</b> shows the whole way down, <b>Side</b> and <b>Pilot</b> follow the helicopter.</li><li>The colours of the line are the phases: entry, glide, flare, cushion.</li></ul>`,
    acts: [['view:path', 'Whole path'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: '<b>Autorotation</b>: the main rotor is driven only by the air that flows up through it, not by the engine. It is the emergency landing of every helicopter, also after a tail rotor failure in some cases.',
    q: { q: 'What drives the main rotor in autorotation?', a: ['Air flowing up through the disc', 'The engine at idle', 'The tail rotor', 'The starter motor'], c: 0, why: 'In the descent the air comes from below. It gives the rotor the energy that the engine no longer delivers.' } },
  { t: 'The freewheel lets the rotor run on', s: 'Two needles split apart', labels: [], set: { kind: 'full', view: 'pilot', from: ['F', -2], rate: 0.5 },
    b: `<p>Between engine and gearbox sits a <b>freewheel</b>. When the engine becomes slower than the rotor, it lets go. The rotor turns on, without dragging the engine along.</p>${CV('nr', 'Engine and rotor speed over time')}<ul><li>Watch the double tachometer: <b>the needles split</b>. Engine ${VAL('ne')}, rotor ${VAL('nr')}.</li><li>The tail rotor stays connected to the main rotor, so you keep yaw control.</li></ul>`,
    acts: [['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'Other names: <b>freewheeling unit</b>, overrunning clutch, sprag clutch. It works without any action by the pilot. The gearbox still drives the tail rotor, the hydraulic pump and often other accessories.',
    q: { q: 'What does the freewheeling unit do after an engine failure?', a: ['It disconnects the engine, main and tail rotor turn on together', 'It disconnects the tail rotor', 'It stops the main rotor', 'It connects the starter'], c: 0, why: 'The engine is released, but main rotor and tail rotor remain connected through the gearbox.' } },
  { t: 'Air from below', s: 'With engine and without', labels: ['Downwash', 'Air from below'], set: { kind: 'hold', pw: true, kt: 0, air: true },
    b: `<p>With the engine the rotor <b>pushes air down</b>. In autorotation the helicopter sinks into the air, so the flow turns round: air streams <b>up through the disc</b>. Vertical speed: ${VAL('vs')}.</p><ul><li>The rotor still makes the full thrust: it carries the weight in both cases.</li></ul>`,
    acts: [['pw:1,0', 'Hover, engine on'], ['pw:0,0', 'Autorotation, 0 kt'], ['pw:0,60', 'Autorotation, 60 kt'], ['slice:0', 'All round'], ['slice:1', 'Slice']],
    x: 'The energy comes from <b>height</b>. In a steady autorotation the potential energy lost each second equals the power that the rotor and the fuselage drag need.',
    q: { q: 'Steady autorotation at constant speed. How large is the total rotor thrust?', a: ['About equal to the weight', 'Zero', 'Half the weight', 'Much larger than the weight'], c: 0, why: 'The rate of descent is constant, so there is no acceleration. The rotor carries the helicopter as in level flight.' } },
  { t: 'Three regions of the disc', s: 'Who drives, who brakes', labels: ['Driven region', 'Driving region', 'Stall region'], set: { kind: 'hold', kt: 0, disc: true, view: 'rotor' },
    b: `<p>Vertical autorotation. The <b>green ring drives</b> the rotor. The <b>blue tips</b> and the <b>red centre</b> slow it down. At a constant RPM both are in balance.</p><ul><li>Arrows with the rotation help, arrows against it brake.</li></ul>`,
    acts: [['view:rotor', 'Rotor'], ['view:top', 'Top'], ['view:side', 'Side']],
    x: 'FAA figures: <b>driven region</b> (propeller region) about the outer 30%, <b>driving region</b> (autorotative region) about 25 to 70% of the radius, <b>stall region</b> the inner 25%.',
    q: { q: 'Which part of the blade drives the rotor in vertical autorotation?', a: ['The middle part, about 25 to 70% of the radius', 'The blade tips', 'The inner 25%', 'All parts equally'], c: 0, why: 'In the driving region the total force leans forward of the rotor axis. Tips and centre give drag.' } },
  { t: 'Why the middle part drives', s: 'Lift that leans forward', labels: ['Driven region', 'Driving region', 'Stall region'], set: { kind: 'hold', kt: 0, disc: true, view: 'rotor', blatt: 0.5 },
    b: `<p>Lift stands at right angles to the airflow. Air from below <b>tilts it forward</b>. If the total force then leans ahead of the rotor axis, it <b>pulls the blade round</b>.</p>${CV('sect', 'Forces at one section of the blade')}<ul><li>At the <b>tip</b> the blade is fast, the airflow is flat: the force leans back.</li><li>Near the <b>hub</b> the blade is stalled: too much drag.</li></ul>`,
    acts: [['blatt:0.95', 'Tip'], ['blatt:0.5', 'Middle'], ['blatt:0.13', 'Near the hub']],
    x: 'Between driven and driving region, and between driving and stall region, lies a <b>point of equilibrium</b>: there the total force is parallel to the axis. The angles are drawn larger than in reality.',
    q: { q: 'In the driving region, how does the total aerodynamic force act?', a: ['It is inclined forward of the axis of rotation', 'It is inclined behind the axis of rotation', 'It is zero', 'It points down'], c: 0, why: 'The forward part of the force accelerates the blade in the direction of rotation.' } },
  { t: 'The regions in forward flight', s: 'Shifted to the retreating side', labels: ['Driven region', 'Driving region', 'Stall region'], set: { kind: 'hold', kt: 70, disc: true, view: 'top' },
    b: `<p>At 70 kt the picture is no longer round. On the <b>retreating side</b> (left) the blade is slower: stall and driving region move <b>outwards</b>. On the advancing side they shrink towards the hub.</p><ul><li>Compare with the vertical descent.</li><li>More collective: the green region gets smaller and the rotor slows down.</li></ul>`,
    acts: [['kt:0', '0 kt'], ['kt:40', '40 kt'], ['kt:70', '70 kt'], ['nrh:100', '100% RPM'], ['nrh:90', '90%, more collective']],
    x: 'The grey spot near the hub on the retreating side is the <b>reverse flow region</b>. It grows with airspeed and with a lower rotor RPM.',
    q: { q: 'Autorotation with forward speed: where does the driving region move?', a: ['Outboard on the retreating side', 'Outboard on the advancing side', 'To the front of the disc only', 'It does not move'], c: 0, why: 'The retreating blade has less airspeed and a larger angle of attack, so its stall and driving regions extend further out.' } },
  { g: 'The first two seconds' },
  { t: 'Collective down, at once', s: 'Every second costs RPM', labels: [], set: { kind: 'full', delay: 1, from: ['F', -1.5], rate: 0.5 },
    b: `<p>With the blades still at a high angle the drag brakes the rotor hard. <b>Lower the collective immediately</b>. Lowest rotor speed here: ${VAL('nrMin')}.</p>${CV('nr', 'Rotor speed over time with different reaction times')}<ul><li>Try a slower reaction and watch the blue line.</li></ul>`,
    acts: [['delay:0.5', 'After 0.5 s'], ['delay:1', 'After 1 s'], ['delay:1.5', 'After 1.5 s'], ['delay:2.5', 'After 2.5 s']],
    x: 'R44: the <b>low RPM horn</b> and light come on below 97%. Power-off limits are 90 to 108%. A light rotor with low inertia loses RPM faster than a heavy one, and high power or high mass make it worse.',
    q: { q: 'What is the first action after an engine failure in cruise?', a: ['Lower the collective', 'Raise the collective', 'Forward cyclic', 'Full left pedal'], c: 0, why: 'A smaller blade angle means less drag. The rotor keeps the RPM and the air can drive it.' } },
  { t: 'If the collective stays up', s: 'Rotor stall', labels: ['Rotor thrust', 'Weight'], set: { kind: 'full', act: 'keep', from: ['F', -1], rate: 0.5, force: true, trace: false },
    b: `<p>The pilot does nothing. The rotor slows, the angle of attack grows, and <b>all blades stall</b>. Lift disappears and the RPM <b>cannot come back</b>. Rotor speed: ${VAL('nr')}.</p>${CV('nr', 'Rotor speed falls into the stall')}`,
    acts: [['act:keep', 'Collective stays up'], ['act:ok', 'Collective down'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Robinson: a catastrophic rotor stall could occur if the RPM ever drops below <b>80% plus 1% per 1,000 ft</b> of altitude. At 4,000 ft that is 84%.',
    q: { q: 'Below which rotor RPM must an R44 never fall at 3,000 ft?', a: ['83%', '80%', '77%', '97%'], c: 0, why: '80% + 1% per 1,000 ft: 80 + 3 = 83%.' } },
  { t: 'The nose swings left', s: 'Right pedal', labels: ['Tail rotor thrust'], set: { kind: 'full', view: 'chase', from: ['F', -1.5], rate: 0.5, force: true, trace: false },
    b: `<p>In powered flight the tail rotor balances the torque of the engine. The torque is gone, but the tail rotor <b>still pushes</b>: the nose goes <b>left</b>. The pilot answers with <b>right pedal</b>.</p><ul><li>Pedal now: ${VAL('ped')}. The yellow arrow almost vanishes.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:top', 'Top'], ['view:pilot', 'Pilot']],
    x: 'Valid for a rotor that turns <b>counter-clockwise</b> seen from above. With a clockwise rotor (many French types) the nose swings right and needs left pedal. In the glide the freewheel leaves no engine torque, only a little friction.',
    q: { q: 'Counter-clockwise rotor, sudden engine failure. How does the nose move and what do you do?', a: ['Left, apply right pedal', 'Right, apply left pedal', 'Left, apply left pedal', 'It does not move'], c: 0, why: 'Without torque, the anti-torque thrust is too large. It turns the nose left until you reduce it with right pedal.' } },
  { g: 'The glide' },
  { t: 'Collective controls the RPM', s: 'The green band', labels: ['Driving region', 'Driven region', 'Stall region'], set: { kind: 'hold', kt: 70, nr: 100, view: 'rotor', disc: true },
    b: `<p>In the glide the collective is the <b>throttle of the rotor</b>. Raise it a little: more drag, RPM goes down. Lower it: RPM goes up. Keep it between <b>90 and 108%</b>.</p><table class="res"><tr><td>Rotor speed</td><td>${VAL('nr')}</td></tr><tr><td>Collective</td><td>${VAL('coll')}</td></tr><tr><td>Rate of descent</td><td>${VAL('sink')}</td></tr></table>`,
    acts: [['nrh:108', '108%'], ['nrh:100', '100%'], ['nrh:90', '90%']],
    x: 'Make small corrections and wait. Large collective movements lead to "chasing the RPM". <b>Aft cyclic</b> and <b>turns</b> also raise the RPM, because more air flows up through the disc.',
    q: { q: 'Rotor RPM climbs towards the upper limit in autorotation. What do you do?', a: ['Raise the collective slightly', 'Lower the collective', 'Apply aft cyclic', 'Open the throttle'], c: 0, why: 'A slightly larger blade angle increases the drag and slows the rotor.' } },
  { t: 'Cyclic controls the speed', s: 'Slow, medium, fast', labels: ['Air from below'], set: { kind: 'hold', kt: 55, nr: 90, air: true },
    b: `<p>Airspeed decides how fast you sink. Straight down is the <b>worst</b>. Around 55 kt the descent is slowest, faster than that it grows again.</p>${CV('polar', 'Vertical speed against airspeed in autorotation')}<ul><li>Now: ${VAL('sink')} at ${VAL('ias')}.</li></ul>`,
    acts: [['kt:0', '0 kt'], ['kt:30', '30 kt'], ['kt:55', '55 kt'], ['kt:90', '90 kt']],
    x: 'R44 II at 90% RPM: slowest descent at <b>55 kt</b> with about 1,350 ft/min, longest glide at <b>90 kt</b>. The curve has the shape of the power curve, because the power now comes from the lost height.',
    q: { q: 'At which airspeed is the rate of descent in autorotation highest?', a: ['At zero airspeed', 'At about 55 kt', 'At the speed for minimum power', 'It does not depend on airspeed'], c: 0, why: 'Without forward speed the rotor meets little fresh air. The induced drag is highest and so is the rate of descent.' } },
  { t: 'Longest time or longest way', s: 'Two different speeds', labels: ['30 kt', '55 kt', '90 kt', 'Engine fails', 'R44'], set: { kind: 'full', view: 'path', cmp: 'speed', h0: 2500, kt: 90, nr: 90, rate: 2 },
    b: `<p>Same height, same failure, three speeds. <b>55 kt</b> keeps you in the air longest. <b>90 kt</b> takes you farthest.</p><table class="res"><tr><td>Glide now</td><td>${VAL('gr')}</td></tr><tr><td>Flight time</td><td>${VAL('zeit')}</td></tr><tr><td>Distance</td><td>${VAL('dist')}</td></tr></table>`,
    acts: [['cv:30,90', '30 kt'], ['cv:55,90', '55 kt'], ['cv:90,90', '90 kt'], ['view:path', 'Whole path'], ['view:side', 'Side']],
    x: 'R44 II: longest glide with <b>90 kt and 90%</b>, about 4.7 : 1 or 1 NM per 1,300 ft. The model reaches a little more, and its curve is flat between 75 and 95 kt. Below 500 ft bring the RPM back to at least 97%. The <b>tangent</b> from the origin to the curve in the previous lesson marks this speed.',
    q: { q: 'You need to glide as far as possible. Which speed is right?', a: ['A speed above the one for the lowest rate of descent', 'The speed for the lowest rate of descent', 'Zero airspeed', 'As slow as the horn allows'], c: 0, why: 'The best glide angle is at the tangent to the curve. It lies at a higher speed than the minimum rate of descent.' } },
  { t: 'Wind moves the landing point', s: 'Head wind, tail wind', labels: ['15 kt headwind', 'Calm', '15 kt tailwind', 'Engine fails', 'R44'], set: { kind: 'full', view: 'path', cmp: 'wind', h0: 1500, rate: 2 },
    b: `<p>The rate of descent stays the same, but the air carries you along. With a headwind the glide is <b>shorter and steeper</b> over the ground.</p><table class="res"><tr><td>Distance now</td><td>${VAL('dist')}</td></tr><tr><td>Speed over the ground at touchdown</td><td>${VAL('gTD')}</td></tr></table>`,
    acts: [['cw:15,0', '15 kt headwind'], ['cw:0,0', 'Calm'], ['cw:15,180', '15 kt tailwind'], ['view:path', 'Whole path'], ['view:side', 'Side']],
    x: 'Land <b>into the wind</b>, even if the field behind you looks better. The flare then ends with little ground speed. With a tailwind you touch down fast, and the skids slide a long way.',
    q: { q: 'What does a headwind change in autorotation at constant airspeed?', a: ['The glide angle over the ground gets steeper', 'The rate of descent gets higher', 'The rotor RPM drops', 'The glide distance gets longer'], c: 0, why: 'Airspeed and rate of descent stay the same. The ground speed is lower, so the distance is shorter.' } },
  { t: 'Mass and density altitude', s: 'Heavy: high RPM, light: low RPM', labels: [], set: { kind: 'hold', kt: 70, nr: 100, mass: 1134, pa: 0, oat: 15 },
    b: `<p>With the collective <b>fully down</b>, a heavy R44 spins its rotor up beyond the limit, a light one stays below the band. Thin air raises the RPM and the rate of descent.</p><table class="res"><tr><td>RPM, collective fully down</td><td>${VAL('nrf')}</td></tr><tr><td>Rate of descent like this</td><td>${VAL('sinkf')}</td></tr><tr><td>Collective to hold 100%</td><td>${VAL('coll')}</td></tr></table>`,
    acts: [['atm:1134,0,15', '1,134 kg'], ['atm:850,0,15', '850 kg'], ['atm:1134,8000,15', '1,134 kg, 8,000 ft'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'If a light R44 cannot hold 97% with the collective fully down, the POH says: <b>keep it fully down</b>. A high <b>density altitude</b> increases the rate of descent: RPM and true airspeed are higher.',
    q: { q: 'Collective fully down, same airspeed. Which helicopter has the higher rotor RPM?', a: ['The heavy one at a high density altitude', 'The light one at sea level', 'The light one in cold air', 'All have the same RPM'], c: 0, why: 'More weight and thinner air both need a faster rotor to carry the helicopter at the same blade angle.' } },
  { t: 'Turns speed up the rotor', s: 'More load, more RPM', labels: ['Rotor thrust', 'Weight'], set: { kind: 'hold', kt: 65, nr: 100, bank: 45, view: 'side', force: true, h0: 2000 },
    b: `<p>In a turn the rotor must carry <b>more than the weight</b>. More air flows up through the disc and the <b>RPM rises</b>. Raise the collective to hold it, and expect a faster descent.</p><table class="res"><tr><td>Load factor</td><td>${VAL('g')}</td></tr><tr><td>RPM without correction</td><td>${VAL('nrt')}</td></tr><tr><td>Rate of descent</td><td>${VAL('sink')}</td></tr></table>`,
    acts: [['bank:0', 'Straight'], ['bank:30', '30° bank'], ['bank:45', '45° bank'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'When you <b>roll out</b>, the load drops and the RPM with it: lower the collective again. Finish the turn early enough, so that you flare straight ahead.',
    q: { q: 'What happens to the rotor RPM when you enter a turn in autorotation?', a: ['It rises, raise the collective slightly', 'It drops, lower the collective', 'It stays exactly constant', 'The freewheel engages the engine'], c: 0, why: 'The higher load factor increases the flow through the disc and drives the rotor faster.' } },
  { g: 'The landing' },
  { t: 'The flare', s: 'One pull, three effects', labels: [], set: { kind: 'full', from: ['flare', -2], rate: 0.5 },
    b: `<p>At about 40 ft the pilot moves the <b>cyclic aft</b>. Speed is turned into thrust, and three things happen at once.</p><table class="res"><tr><td>Airspeed</td><td>${VAL('ias')}, going down</td></tr><tr><td>Rate of descent</td><td>${VAL('sink')}, going down</td></tr><tr><td>Rotor speed</td><td>${VAL('nr')}, going up</td></tr></table>${CV('nr', 'Rotor speed during the flare')}`,
    acts: [['view:side', 'Side'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'R44 POH: begin the flare at about <b>40 ft</b>, level the helicopter at about <b>8 ft</b>. A strong flare can overspeed the rotor. Hold it with a little collective.',
    q: { q: 'Which effect does the flare have in autorotation?', a: ['Speed and rate of descent decrease, rotor RPM increases', 'Speed increases, rotor RPM decreases', 'Only the rotor RPM decreases', 'Rate of descent and RPM both increase'], c: 0, why: 'Tilting the disc back slows the helicopter, increases the thrust and sends more air up through the disc.' } },
  { t: 'Too high, too late, not at all', s: 'The flare needs the right height', labels: [], set: { kind: 'full', act: 'high', from: ['flare', -2], rate: 0.5 },
    b: `<p>A flare <b>too high</b> leaves you slow in the air: the helicopter drops the rest. <b>Too late</b>, and the tail hits first. <b>Without</b> a flare you arrive with the full speed.</p>${CV('land', 'Height over distance for four flares')}<ul><li>Result: ${VAL('ende')}.</li></ul>`,
    acts: [['act:ok', 'Correct'], ['act:high', 'Too high'], ['act:late', 'Too late'], ['act:noflare', 'No flare']],
    x: 'The right height depends on mass, wind and speed. A heavy helicopter in thin air has to flare <b>earlier</b>. Watch the horizon and the ground rush, not the altimeter.',
    q: { q: 'What is the main danger of a flare that is much too high?', a: ['No speed and RPM left, hard touchdown from height', 'The engine restarts', 'The nose hits the ground first', 'The rotor cannot slow down'], c: 0, why: 'The energy is used up while you are still high. The collective cushion is not enough for the remaining height.' } },
  { t: 'Level, then cushion', s: 'The last energy of the rotor', labels: ['Rotor thrust'], set: { kind: 'full', from: ['level', -1.5], rate: 0.25, trace: false, force: true },
    b: `<p>At about 8 ft push the cyclic forward: <b>skids level</b>. Then <b>raise the collective</b>. The blades use up the energy of the rotor and brake the fall. You can do this <b>once</b>. Rotor speed: ${VAL('nr')}.</p><ul><li>Touchdown: ${VAL('vTD')}.</li></ul>`,
    acts: [['act:ok', 'Correct'], ['act:early', 'Collective too early'], ['act:nopull', 'No collective'], ['act:noseup', 'Not levelled']],
    x: 'After touchdown keep the collective where it is until the skids stop, then lower it gently. Aft cyclic on the ground can let the blades <b>hit the tail boom</b>.',
    q: { q: 'Why must you not raise the collective already at 60 ft?', a: ['The rotor RPM is used up before you reach the ground', 'The tail rotor would stop', 'The helicopter would climb away', 'The freewheel would lock'], c: 0, why: 'The rotor stores energy for about one pull. Without RPM there is no lift left for the last metres.' } },
  { t: 'Three stores of energy', s: 'Height, airspeed, rotor speed', labels: [], set: { kind: 'full', from: 0, rate: 2, view: 'side' },
    b: `<p>Without an engine you only spend what you have. <b>Height</b> feeds the rotor during the glide, <b>airspeed</b> does it in the flare, and the <b>rotor</b> itself pays for the cushion.</p>${CV('energy', 'Energy stores over time')}<ul><li>Low and slow, two stores are empty. That is the danger of the next lessons.</li></ul>`,
    acts: [['jump:F', 'Failure'], ['jump:flare', 'Flare'], ['jump:cushion', 'Cushion']],
    x: 'The rotor energy grows with <b>RPM²</b>: from 100 to 90% it loses 19%. Heavy blades store more. That is why some light helicopters have weights in the blade tips.',
    q: { q: 'Which energy does the pilot use for the final collective pull?', a: ['The kinetic energy of the rotor', 'The potential energy of the height', 'The energy of the engine', 'The energy of the tail rotor'], c: 0, why: 'Height and airspeed are used up at that moment. Only the spinning rotor is left.' } },
  { t: 'Turn into the wind', s: '180° autorotation', labels: ['Wind', 'Engine fails', 'Flare', 'R44', 'Aiming point'], set: { kind: 'full', turn: 180, wind: 12, wdir: 180, h0: 900, view: 'path', rate: 2 },
    b: `<p>The engine fails with a <b>tailwind</b>. There is enough height for a 180° turn: the R44 rolls out into the wind and lands slowly. Straight ahead, the tailwind stays. Ground speed at touchdown: ${VAL('gTD')}.</p><ul><li>Watch the RPM in the turn: ${VAL('nr')}.</li></ul>`,
    acts: [['tu:180', '180° turn'], ['tu:0', 'Straight ahead'], ['view:path', 'Whole path'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Always know <b>where the wind comes from</b>. A turn costs height, so with little height you land straight ahead or with a small turn.',
    q: { q: 'Engine failure at 900 ft with 12 kt tailwind and good fields all around. What is best?', a: ['Autorotate and turn into the wind', 'Land with the tailwind to save time', 'Hover and wait', 'Raise the collective to stretch the glide'], c: 0, why: 'Into the wind the ground speed at touchdown is much lower.' } },
  { t: 'Engine failure in the hover', s: 'Collective stays, then up', labels: ['Rotor thrust', 'Weight', 'Tail rotor thrust'], set: { kind: 'hover', h0: 5, kt0: 0, rate: 0.5, force: true, from: ['F', -1] },
    b: `<p>In a 5 ft hover there is no time to glide. <b>Do not lower the collective</b>. Right pedal to stop the yaw, let the helicopter settle, and raise the collective just before touchdown.</p><ul><li>Touchdown: ${VAL('vTD')}.</li></ul>`,
    acts: [['act:ok', 'Correct'], ['act:dump', 'Collective down'], ['act:nopull', 'No cushion'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'R44 POH, power failure below 8 ft: <b>right pedal</b> as required, let the helicopter <b>settle</b>, raise the collective just before touchdown. Above this height you need the full collective-down reaction.',
    q: { q: 'Engine failure in a 4 ft hover. What do you do with the collective?', a: ['Hold it, then raise it just before touchdown', 'Lower it fully at once', 'Raise it fully at once', 'Move it up and down quickly'], c: 0, why: 'The rotor still has its energy. Lowering the collective would throw the helicopter onto the ground.' } },
  { t: 'The height-velocity diagram', s: 'Where a safe landing fails', labels: [], set: { kind: 'hover', h0: 200, kt0: 0, mass: 1134, trace: true, hv: true },
    b: `<p>In the red areas even a good pilot has little chance after an engine failure. <b>Tap the diagram</b>: the engine fails right there.</p>${CV('hv', 'Height-velocity diagram')}<ul><li>Result: ${VAL('ende')}.</li></ul>`,
    acts: [['hv:200,0', '200 ft, 0 kt'], ['hv:600,0', '600 ft, 0 kt'], ['hv:200,60', '200 ft, 60 kt'], ['hv:15,95', '15 ft, 95 kt'], ['hw:900,0,15', '900 kg'], ['hw:1134,0,15', '1,134 kg']],
    x: 'Also called <b>dead man’s curve</b> or avoid area. High mass and high density altitude make the areas larger, headwind makes them smaller. The curve here is <b>calculated by this model</b>. For real flying only the diagram in the flight manual counts.',
    q: { q: 'What is missing in a hover at 200 ft for a safe autorotation?', a: ['Height and airspeed to rebuild RPM and to flare', 'Tail rotor thrust', 'Weight', 'Density altitude'], c: 0, why: 'There is no speed for a flare and not enough height to gain it.' } },
  { t: 'Take-off along the diagram', s: 'First speed, then height', labels: [], set: { kind: 'hover', h0: 50, kt0: 60, mass: 1134, trace: true, hv: true },
    b: `<p>A normal take-off passes <b>between</b> the red areas: accelerate close to the ground, then climb. Here the engine fails on this path at 50 ft and 60 kt.</p>${CV('hv', 'Height-velocity diagram with the take-off path')}<ul><li>Compare with a climb straight up. Result now: ${VAL('ende')}.</li></ul>`,
    acts: [['hv:50,60', 'Normal take-off'], ['hv:100,10', 'Straight up'], ['view:side', 'Side'], ['view:path', 'Whole path']],
    x: 'The area at the lower right means <b>fast and too low</b>: no height to flare without a tail strike and no time to react. In CAT operations performance class 1 needs an engine failure at any point to be safe, which only works with two engines.',
    q: { q: 'How do you stay clear of the height-velocity area after lift-off?', a: ['Accelerate low, then climb with speed', 'Climb vertically to 300 ft, then accelerate', 'Fly backwards', 'Accelerate to VNE at 5 ft'], c: 0, why: 'The path leads through the gap: enough speed for a flare before you gain height.' } },
  { t: 'Now you', s: 'Fly it with your own hands', labels: ['Aiming point'], set: { kind: 'full', view: 'chase', from: 0 },
    b: `<p>Take the controls. The engine stops when you press <b>Fail the engine</b>, or by <b>surprise</b>. Begin with the collective only, then fly everything.</p><table class="res"><tr><td><b>1</b></td><td>Collective down, right pedal</td></tr><tr><td><b>2</b></td><td>70 kt, RPM 90 to 108%</td></tr><tr><td><b>3</b></td><td>40 ft: aft cyclic</td></tr><tr><td><b>4</b></td><td>8 ft: level, collective up</td></tr></table>`,
    acts: [['hand:coll', 'Collective only'], ['hand:full', 'All controls'], ['tab:practice', 'Practice questions']],
    x: 'Keys: <b>W S</b> collective, <b>arrows</b> cyclic, <b>A D</b> pedals. On a phone use the sticks. The tab <b>Fly</b> has more situations and settings.',
    q: { q: 'Which order is correct after an engine failure in cruise?', a: ['Collective down, glide, flare, level, cushion', 'Flare, collective down, glide, cushion, level', 'Cushion, glide, flare, collective down, level', 'Glide, level, cushion, flare, collective down'], c: 0, why: 'First save the RPM, then use height, airspeed and rotor energy one after the other.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'autorotation', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const fpmT = v => fmt(rund(v, 10)) + ' ft/min';
const ENDT = { ok: 'safe landing', hard: 'hard landing, damage', crash: 'crash', tail: 'tail strike', fast: 'touchdown too fast', stall: 'rotor stall' };
const NRF = {}; const nrFx = (n) => { const k = [S.mass, S.pa, S.oat, S.kt, n].join(); return NRF[k] || (NRF[k] = nrFree(siteAt(), S.mass, S.kt / Math.sqrt(siteAt().sig), n)); };
function lesVal(k) {
  const h = S.h, R = FL;
  switch (k) {
    case 'nr': return Math.round(h.nr) + '%'; case 'ne': return Math.round(h.ne) + '%'; case 'coll': return Math.round(h.coll * 100) + '%'; case 'vs': return (Math.abs(h.vy) < 0.1 ? '0' : fmt(rund(h.vy * FPM, 10))) + ' ft/min'; case 'sink': return fpmT(Math.max(0, -h.vy * FPM)); case 'ias': return Math.round(iasKt(h)) + ' kt';
    case 'nrMin': return Math.round(R.nrMin) + '%' + (R.stall ? ', rotor stall' : ''); case 'ped': return h.ped > 0.02 ? Math.round(h.ped * 100) + '% left' : h.ped < -0.02 ? Math.round(-h.ped * 100) + '% right' : 'neutral'; case 'g': return h.g.toFixed(2) + ' g';
    case 'gr': { const a = polar(S.mass, S.pa, S.oat, S.nr).P.reduce((p, q) => Math.abs(q[0] - S.kt) < Math.abs(p[0] - S.kt) ? q : p); return a[2].toFixed(1) + ' : 1'; } case 'zeit': return Math.round(R.tTD - R.tF) + ' s'; case 'dist': return fmt(rund(R.dist, 10)) + ' m'; case 'gTD': return Math.round(R.gTD || 0) + ' kt'; case 'vTD': return R.vTD === undefined ? '' : fpmT(R.vTD) + (R.tail ? ', tail first' : '') + ', ' + ENDT[R.end];
    case 'nrf': { const n = nrFx(1); return Math.round(n) + '%' + (n > 108 ? ', too high' : n < 97 ? ', horn' : ''); } case 'sinkf': return fpmT(auto(siteAt(), S.mass, S.kt / Math.sqrt(siteAt().sig), nrFx(1), 1).fpm); case 'nrt': return S.bank ? Math.round(nrAt(1 / Math.cos(S.bank * DEG))) + '%' : '100%'; case 'ende': return ENDT[R.end] || '';
  } return '';
}
// Drehzahl in der Kurve, wenn der Blatthebel für 100 % im Geradeausflug stehen bleibt
const NRT = {}; function nrAt(n) { const k = [S.mass, S.pa, S.oat, S.kt, n].join(); if (!NRT[k]) { const at = siteAt(), c0 = auto(at, S.mass, S.kt, 100, 1).coll; let a = 90, b = 140; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (auto(at, S.mass, S.kt, c, n).coll > c0) a = c; else b = c; } NRT[k] = (a + b) / 2; } return NRT[k]; }
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
let curSet = {};
function setupLesson(k) {
  if (k < 0) return; const s = curSet = lessonItems[k].set || {}; quizOff(); setKind(s.kind, s); if (s.hv) hvPlanSet(); S.rate = s.rate || 1; S.play = true; curFlight(); startAt(t0Of()); go(S.view); syncUi();
}
// Sperrkurve: den besten Weg von diesem Punkt fliegen; gibt es keinen, zeigt der gewöhnliche Plan, wie es ausgeht
const HVP = {};
function hvPlanSet() { const k = [S.mass, S.pa, S.oat, S.h0, S.kt0].join(); if (!(k in HVP)) HVP[k] = hvPlan(S.mass, S.pa, S.oat, S.h0, S.kt0); const p = HVP[k] || { delay: 1, kt: 60, nr: 100, plan: { hF: Math.min(55, S.h0 * 0.9) } }; Object.assign(S, { delay: p.delay === undefined ? 1 : p.delay, kt: p.kt || 60, nr: 100, plan: p.plan, tF: 2, act: 'ok' }); }
function hvStart(h, kt) { if (S.hand) handOff(); S.kind = 'hover'; S.cmp = null; S.turn = 0; S.wind = 0; S.h0 = h; S.kt0 = kt; hvPlanSet(); curFlight(); startAt(0); S.play = true; go(S.view === 'rotor' || S.view === 'top' ? 'side' : S.view); syncUi(); }
// Knöpfe: «view:…», «act:…», «delay:s», «pw:0|1,kt», «kt:kt», «nrh:%», «blatt:Anteil», «slice:0|1», «cv:kt,%», «cw:kt,°», «atm:kg,ft,°C», «bank:°», «tu:°», «jump:…», «hv:ft,kt», «hw:kg,ft,°C», «hand:…», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',').map(Number), again = () => { curFlight(); startAt(t0Of()); S.play = true; if (S.view === 'path') go('path', true); syncUi(); };
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'slice') { S.slice = v === '1'; if (!S.slice && S.view === 'side') go('chase'); else if (S.slice) go('side'); syncUi(); return; } if (k === 'hand') { handOn(v, 'cruise'); return; } if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'blatt') { S.blatt = n; syncUi(); return; }
  if (k === 'jump') { S.rate = v === 'F' ? 1 : 0.5; S.from = [v, -1.5]; again(); return; } if (k === 'hv') { hvStart(L[0], L[1]); return; } if (k === 'hw') { [S.mass, S.pa, S.oat] = L; hvStart(S.h0, S.kt0); return; }
  if (k === 'act') S.act = v; else if (k === 'delay') S.delay = n; else if (k === 'pw') { S.pw = !!L[0]; S.kt = L[1]; } else if (k === 'kt') S.kt = n; else if (k === 'nrh') S.nr = n; else if (k === 'cv') [S.kt, S.nr] = L; else if (k === 'cw') { S.wind = L[0]; S.wdir = L[1]; } else if (k === 'atm') [S.mass, S.pa, S.oat] = L; else if (k === 'bank') S.bank = n; else if (k === 'tu') S.turn = n;
  again();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',').map(Number);
  switch (k) {
    case 'view': return S.view === v; case 'act': return S.act === v; case 'delay': return S.delay === n; case 'pw': return S.pw === !!L[0] && S.kt === L[1]; case 'kt': return S.kt === n; case 'nrh': return S.nr === n; case 'blatt': return Math.abs(S.blatt - n) < 0.04; case 'slice': return S.slice === (v === '1');
    case 'cv': return S.kt === L[0]; case 'cw': return S.wind === L[0] && (!S.wind || S.wdir === L[1]); case 'atm': case 'hw': return S.mass === L[0] && S.pa === L[1]; case 'bank': return S.bank === n; case 'tu': return S.turn === n; case 'hv': return S.h0 === L[0] && S.kt0 === L[1]; case 'jump': return Array.isArray(S.from) && S.from[0] === v; case 'hand': return S.hand === v;
  } return false;
}
