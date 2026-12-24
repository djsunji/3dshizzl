// Lektionen: jede setzt Fahrt, Höhe, Bauteile, Anzeigen und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const LESSONS = [
  { g: 'The craft' },
  { t: 'A ship that flies', s: 'What this model is about', labels: ['–'], set: { kind: 'hold', h: 2.5, view: 'over' },
    b: `<p>This is the <b>Lun</b>, an <b>ekranoplan</b>. It weighs up to 380 tonnes and moves at <b>450 km/h</b>, only a few metres above the water. It never climbs like an airliner: it lives in <b>ground effect</b>.</p><ul><li>Look at it from all sides.</li><li>Then fly along at the wing tip.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:front', 'Front'], ['view:tip', 'Wing tip'], ['view:bridge', 'On board']],
    x: 'Such craft are called <b>WIG craft</b>, wing in ground. They use the effect every pilot feels in the flare, but all the time. Ground effect itself belongs to <b>081</b> and is asked often.',
    q: { q: 'What does an ekranoplan use to carry its weight in cruise?', a: ['Wing lift, increased by ground effect', 'Buoyancy of the hull', 'A cushion blown by fans under a skirt', 'Downward engine thrust'], c: 0, why: 'It is an aircraft wing flying very low. Buoyancy carries it only at rest, a skirt with fans belongs to a hovercraft.' } },
  { t: 'How low is low?', s: 'Height compared with the wing', labels: ['Height', 'Chord'], set: { kind: 'hold', h: 2.5, dim: 'hc', view: 'side' },
    b: `<p>What counts is not the height in metres, but the height <b>compared with the wing</b>. The Lun's wing has a mean chord of <b>12.5 m</b> and a span of <b>44 m</b>.</p><ul><li>Height now: <b><span data-v="h"></span></b></li><li>That is <b><span data-v="hc"></span></b> of the chord and <b><span data-v="hb"></span></b> of the span.</li></ul>`,
    acts: [['h:1', '1 m'], ['h:2.5', '2.5 m'], ['h:5', '5 m'], ['h:14', '14 m']],
    x: 'For normal aircraft, ground effect is felt below about <b>one wingspan</b> and becomes strong below <b>half a wingspan</b>. An ekranoplan flies below about <b>half a chord</b>, so the effect is many times stronger.',
    q: { q: 'Below which height does ground effect begin to be noticeable?', a: ['About one wingspan', 'About ten wingspans', 'About one metre for every aircraft', 'About the height of the tail'], c: 0, why: 'The size of the wing sets the scale. Below one span the effect starts, and it grows quickly as the wing comes closer.' } },
  { t: 'Parts with a purpose', s: 'Engines, end plates, tail and ski', labels: ['Eight engines', 'End plate', 'High tailplane', 'Boat hull'], set: { kind: 'hold', h: 2.5, view: 'over', zoom: 0.85 },
    b: `<p>Every odd shape has a job:</p><ul><li><b>Eight engines in front</b>: they blow under the wing for take-off.</li><li><b>End plates</b>: they keep the high pressure under the wing and float.</li><li><b>Huge high tail</b>: it keeps the height stable.</li><li><b>Boat hull with a step</b>: it starts and lands on water.</li></ul>`,
    acts: [['view:front', 'Front'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:top', 'Top']],
    x: 'You will not be asked about the Lun. But the reasons behind its shape are exam topics: <b>induced drag</b>, <b>downwash at the tail</b>, <b>aspect ratio</b> and <b>stability</b>.',
    q: { q: 'Why do the engines of the Lun sit in front of the wing?', a: ['Their jets can be turned under the wing for take-off', 'They cool the wing', 'They must stay above the tail', 'They steer the craft on the water'], c: 0, why: 'With the nozzles turned down, the jets fill the space under the wing with air at higher pressure.' } },
  { g: 'Why it saves drag' },
  { t: 'Less downwash', s: 'The water stops the air going down', labels: ['Downwash', 'Tip vortex'], set: { kind: 'hold', h: 200, flow: 2, view: 'chase', zoom: 1.2 },
    b: `<p>High up, the wing pushes air <b>down</b>. The lines turn blue, sink behind it and roll up at the tips. That tilts the lift backwards: <b>induced drag</b>.</p><p>Close to the water the air <b>cannot</b> go down. The lines stay almost flat.</p><ul><li>Induced drag now: <b><span data-v="di"></span></b></li></ul>`,
    acts: [['h:200', '200 m'], ['h:14', '14 m'], ['h:2.5', '2.5 m'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'In ground effect: <b>downwash decreases</b>, the <b>effective angle of attack</b> increases, <b>induced drag decreases</b>. Parasite drag stays about the same.',
    q: { q: 'What happens to downwash and induced drag when a wing enters ground effect?', a: ['Both decrease', 'Both increase', 'Downwash increases, induced drag decreases', 'Downwash decreases, induced drag increases'], c: 0, why: 'The surface blocks the downward movement of the air. Less downwash means less backward tilt of the lift.' } },
  { t: 'The air cushion', s: 'Pressure under the wing', labels: ['Slow air'], set: { kind: 'hold', h: 1, flow: 1, press: 1, view: 'tip' },
    b: `<p>Very close to the water the air can hardly escape under the trailing edge. It <b>slows down</b>, and slow air has a <b>higher pressure</b>. The wing rides on a cushion made only by its own speed.</p><ul><li><b>Red lines</b>: slow air, high pressure.</li><li><b>Blue lines</b>: fast air, low pressure.</li></ul>`,
    acts: [['h:1', '1 m'], ['h:2.5', '2.5 m'], ['h:14', '14 m'], ['view:tip', 'Wing tip'], ['view:top', 'Load on the wing']],
    x: 'Two effects work together. Less downwash depends on the <b>span</b>. The cushion, called <b>ram pressure</b>, depends on the <b>chord</b> and works only very low.',
    q: { q: 'Why does the pressure under a wing very close to the surface rise?', a: ['The air is slowed down under the wing', 'The air is accelerated under the wing', 'The air gets colder', 'The water pushes the air up'], c: 0, why: 'Bernoulli: where the flow is slower, the static pressure is higher. The narrow gap at the trailing edge holds the air back.' } },
  { t: 'Closing the sides', s: 'End plates', labels: ['End plate', 'Tip vortex'], set: { kind: 'hold', h: 1, flow: 3, view: 'chase', plate: 1, zoom: 0.8 },
    b: `<p>High pressure under the wing wants to escape at the <b>wing tips</b>. The end plates reach down almost to the water and close the side.</p><ul><li>Take them off and look at the tips.</li><li>Induced drag at this height without plates: <b><span data-v="plate"></span></b> more.</li></ul>`,
    acts: [['plate:1', 'With end plates'], ['plate:0', 'Without'], ['h:1', '1 m'], ['h:5', '5 m'], ['view:front', 'Front'], ['view:chase', 'Behind']],
    x: 'Winglets and end plates do the same thing: they reduce the flow around the tip. The <b>effective aspect ratio</b> grows without more span.',
    q: { q: 'What do end plates at the wing tips do?', a: ['They reduce the pressure loss around the tips', 'They increase the downwash', 'They move the stall to the wing tips', 'They increase the wing area for the brakes'], c: 0, why: 'Less air flows from below to above around the tip. The tip vortices are weaker and the induced drag is smaller.' } },
  { t: 'Short wing, good glide', s: 'Lift to drag ratio over height', labels: ['Drag', 'Thrust'], set: { kind: 'hold', h: 2.5, force: 1, view: 'side' },
    b: `<p>The wing is <b>short and wide</b>: span² ÷ area gives an aspect ratio of only <b>3.5</b>. High up such a wing is poor. Near the water it becomes good.</p>${CV('ld', 'Lift to drag ratio against height')}<ul><li>Lift ÷ drag now: <b><span data-v="ld"></span></b>, drag <b><span data-v="drag"></span></b>.</li></ul>`,
    acts: [['h:1', '1 m'], ['h:2.5', '2.5 m'], ['h:14', '14 m'], ['h:60', '60 m'], ['h:200', '200 m']],
    x: 'Aspect ratio = <b>span ÷ mean chord</b> = <b>span² ÷ wing area</b>. A low aspect ratio means much induced drag, so ground effect helps such a wing the most.',
    q: { q: 'A wing has a span of 44 m and an area of 550 m². What is its aspect ratio?', a: ['3.5', '12.5', '7.0', '0.08'], c: 0, why: '44² ÷ 550 = 1,936 ÷ 550 = 3.5. The same comes out with 44 ÷ 12.5.' } },
  { t: 'More lift for free', s: 'Lift at the same angle', labels: ['Wing lift', 'Weight'], set: { kind: 'hold', h: 14, force: 1, view: 'over' },
    b: `<p>Keep speed and angle of attack and come closer to the water: the <b>lift grows</b>. So in cruise the Lun lowers its nose when it goes lower.</p>${CV('cl', 'Lift at constant angle of attack against height')}<ul><li>Angle of attack needed now: <b><span data-v="al"></span></b></li></ul>`,
    acts: [['h:200', '200 m'], ['h:14', '14 m'], ['h:5', '5 m'], ['h:1', '1 m']],
    x: 'This is why aircraft <b>float</b> in the flare: at the same angle of attack C<sub>L</sub> increases while drag falls. For the same C<sub>L</sub> you need a <b>smaller angle of attack</b>.',
    q: { q: 'At constant speed and angle of attack an aircraft enters ground effect. What happens to the lift coefficient?', a: ['It increases', 'It decreases', 'It does not change', 'It becomes zero'], c: 0, why: 'Less downwash means a larger effective angle of attack, so the wing makes more lift.' } },
  { g: 'Stability in height' },
  { t: 'Height holds itself', s: 'A gust lifts the craft', labels: ['–'], set: { kind: 'gust', h: 2.5, view: 'side', from: 1 },
    b: `<p>Nobody touches the controls. A gust pushes the Lun <b>up</b>. Higher up there is <b>less lift</b>, so it sinks back. Too low, there is <b>more lift</b>, so it rises.</p>${CV('hist', 'Height over time after a gust')}<ul><li>This is <b>height stability</b>. An aircraft high in the air does not have it.</li></ul>`,
    acts: [['down:0', 'Gust from below'], ['down:1', 'Gust from above'], ['view:side', 'Side'], ['view:bridge', 'On board']],
    x: 'Static stability means: after a disturbance, the first tendency is <b>back to the start</b>. Here the disturbance is a change of height. Normal aircraft are stable in angle of attack, but <b>neutral in height</b>.',
    q: { q: 'A body returns by itself towards its old state after a disturbance. This is called …', a: ['positive static stability', 'negative static stability', 'neutral stability', 'dynamic instability'], c: 0, why: 'The first tendency decides about static stability. Whether the oscillation then dies out is dynamic stability.' } },
  { t: 'Two centres', s: 'Where the extra lift acts', labels: ['Centre in height', 'Centre in pitch', 'Centre of gravity'], set: { kind: 'hold', h: 2.5, foc: 1, view: 'side' },
    b: `<p>Extra lift from a larger <b>angle of attack</b> acts at one point: the <b>centre in pitch</b>. Extra lift from a lower <b>height</b> acts at another: the <b>centre in height</b>.</p>${CV('foci', 'Position of both centres against height')}<ul><li>Stable only if the <b>centre in height is in front</b> of the centre in pitch.</li><li>Now: <b><span data-v="foc"></span></b></li></ul>`,
    acts: [['h:1', '1 m'], ['h:2.5', '2.5 m'], ['h:5', '5 m'], ['h:9', '9 m']],
    x: 'The centre in pitch is what 081 calls the <b>neutral point</b> of the aircraft. The CG must be <b>ahead of the neutral point</b>. The second condition exists only for craft in ground effect.',
    q: { q: 'For static longitudinal stability the centre of gravity must be …', a: ['ahead of the neutral point', 'behind the neutral point', 'exactly at the neutral point', 'behind the centre of the tail'], c: 0, why: 'Then more angle of attack gives a nose-down moment. This holds for airliners and for ekranoplans.' } },
  { t: 'Why the tail is so big', s: 'The same gust without it', labels: ['High tailplane'], set: { kind: 'gust', h: 2.5, tail: 0, view: 'side', from: 1 },
    b: `<p>Now the high tailplane is <b>missing</b>. The same gust comes. The nose rises, the wing gets more angle of attack and the craft <b>climbs away</b> until it stalls.</p>${CV('hist', 'Height over time with and without tail')}<ul><li>The tail moves the centre in pitch <b>backwards</b>.</li><li>It sits <b>high</b>, where height above the water changes almost nothing.</li></ul>`,
    acts: [['tail:0', 'Without tail'], ['tail:1', 'With tail'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'A tailplane is a stabiliser because it lies far behind the CG: <b>tail area × lever arm</b> counts. A high tail also leaves the <b>downwash</b> of the wing.',
    q: { q: 'What does a tailplane far behind the centre of gravity do?', a: ['It moves the neutral point backwards', 'It moves the neutral point forwards', 'It moves the centre of gravity backwards', 'It has no effect on stability'], c: 0, why: 'More angle of attack also gives the tail more lift, far behind the CG. This pushes the nose back down.' } },
  { t: 'Leaving ground effect', s: 'Pulled up too far', labels: ['–'], set: { kind: 'rise', h: 2.5, view: 'side', zoom: 1.2, from: 1, flow: 0 },
    b: `<p>The pilot pulls a little and holds it. At first the Lun just settles higher. Then it <b>leaves the zone</b> where height holds itself. The centre in height moves <b>behind</b>, and nothing brings it back.</p>${CV('hist', 'Height over time after pulling')}<ul><li>Drag now: <b><span data-v="drag"></span></b>, angle of attack <b><span data-v="al"></span></b>.</li></ul>`,
    acts: [['pull:0.3', 'Pull a little'], ['pull:0.7', 'Pull more'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'When an aircraft leaves ground effect after take-off: <b>induced drag increases</b>, <b>more angle of attack</b> is needed for the same lift. Lifting off too early can leave you unable to climb.',
    q: { q: 'What does a pilot need after leaving ground effect to keep the same lift at the same speed?', a: ['A larger angle of attack', 'A smaller angle of attack', 'Less thrust', 'More flap travel upwards'], c: 0, why: 'Downwash grows again and reduces the effective angle of attack. Induced drag grows too, so more thrust is needed.' } },
  { g: 'On and off the water' },
  { t: 'The hump', s: 'Water holds the hull', labels: ['Boat hull'], set: { kind: 'off', blow: 0, view: 'side', from: 6, rate: 2 },
    b: `<p>Water is about <b>800 times denser</b> than air. Between <b>60 and 100 km/h</b> the hull climbs its own bow wave. Drag has a peak there: the <b>hump</b>.</p>${CV('off', 'Drag and thrust against speed')}<ul><li>Drag now: <b><span data-v="drag"></span></b> at <b><span data-v="v"></span></b>.</li><li>Without blowing, thrust is hardly enough.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:front', 'Front'], ['rate:1', 'Speed ×1'], ['rate:4', 'Speed ×4']],
    x: 'Seaplanes know the same hump. After it the hull rises onto its <b>step</b> and planes, and the drag falls. A step breaks the suction of the water at the rear hull.',
    q: { q: 'An aircraft can only accelerate as long as …', a: ['thrust is greater than total drag', 'lift is greater than weight', 'drag is greater than thrust', 'thrust is greater than weight'], c: 0, why: 'The surplus of thrust over drag accelerates the mass. At the hump this surplus is almost gone.' } },
  { t: 'Blowing under the wing', s: 'Power augmented ram', labels: ['Nozzles', 'Flaps', 'Blowing'], set: { kind: 'off', blow: 1, view: 'over', from: 6, force: 1 },
    b: `<p>Now the eight nozzles turn <b>down</b> and blow under the wing. The flaps close the rear, the end plates close the sides. Pressure lifts the hull <b>before</b> the wing can fly.</p>${CV('off', 'Drag and thrust against speed')}<ul><li>Carried by the blown air: <b><span data-v="blow"></span></b> of the weight.</li><li>Lift-off after <b><span data-v="tl"></span></b>, without blowing <b><span data-v="tl0"></span></b>.</li></ul>`,
    acts: [['blow:1', 'With blowing'], ['blow:0', 'Without'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'The idea is called <b>PAR</b>, power augmented ram. The price: eight engines are needed for take-off, but only a part of their thrust in cruise.',
    q: { q: 'Why does the Lun blow its engine jets under the wing at take-off?', a: ['To lift the hull out of the water early and cut water drag', 'To cool the flaps', 'To reduce noise', 'To steer without a rudder'], c: 0, why: 'Less hull in the water means less water drag, so the hump becomes smaller and the take-off shorter.' } },
  { t: 'Lift-off', s: 'From water to air', labels: ['–'], set: { kind: 'off', blow: 1, view: 'chase', from: ['lift', -8] },
    b: `<p>At about <b><span data-v="vl"></span></b> the wing carries everything. The keel leaves the water, the nozzles turn back and the flaps go up. Then it accelerates in ground effect.</p><ul><li>A <b>lighter</b> craft lifts off earlier.</li><li>Small waves help a little: they break the suction of the hull.</li></ul>${CV('hist', 'Height over time during take-off')}`,
    acts: [['m:380000', '380 t'], ['m:330000', '330 t'], ['view:chase', 'Behind'], ['view:front', 'Front'], ['view:bridge', 'On board']],
    x: 'Lift grows with the <b>square of the speed</b>. So the lift-off speed grows with the <b>square root of the mass</b>: 15% less mass gives about 7% less speed.',
    q: { q: 'By how much does the lift-off speed change if the mass is 10% lower?', a: ['About 5% lower', 'About 10% lower', 'About 20% lower', 'It does not change'], c: 0, why: '√0.9 = 0.95. Speed follows the square root of the mass at the same lift coefficient.' } },
  { t: 'Landing on a ski', s: 'The hydro-ski takes the shock', labels: ['Hydro-ski'], set: { kind: 'land', view: 'side', from: 0 },
    b: `<p>At <b>250 km/h</b> water is almost as hard as concrete. The Lun closes its thrust, lowers the flaps and swings down a <b>hydro-ski</b> under the hull. The ski touches first and slows the craft softly.</p>${CV('hist', 'Height over time during the landing')}<ul><li>Speed now: <b><span data-v="v"></span></b></li></ul>`,
    acts: [['from:0', 'From cruise'], ['from:touch', 'The touchdown'], ['view:side', 'Side'], ['view:front', 'Front']],
    x: 'Ground effect makes an aircraft <b>float</b>: with power off it slows only gradually. A speed that is too high in the flare costs a lot of runway.',
    q: { q: 'An aircraft crosses the threshold too fast. What does ground effect do in the flare?', a: ['It floats longer and lands farther down the runway', 'It touches down earlier', 'It stalls at once', 'It has no influence on the distance'], c: 0, why: 'Less induced drag means it slows down slowly, and the lift stays higher. The landing distance grows.' } },
  { g: 'Life at three metres' },
  { t: 'Waves', s: 'How much sea can it take?', labels: ['–'], set: { kind: 'wave', h: 2.5, hs: 2, view: 'side', zoom: 0.95, from: 0 },
    b: `<p>The wing feels the <b>average</b> water level, so the Lun does not follow every wave. But the crests must stay below the keel.</p>${CV('wave', 'Height of the craft and of the waves')}<ul><li>Smallest gap so far: <b><span data-v="gap"></span></b></li><li>Waves up to <b>3 m</b> were the limit of the Lun.</li></ul>`,
    acts: [['hs:1', 'Waves 1 m'], ['hs:3', 'Waves 3 m'], ['h:1', 'Fly at 1 m'], ['h:2.5', '2.5 m'], ['h:4', '4 m']],
    x: 'Bigger waves force you <b>higher</b>, and higher means <b>less ground effect</b> and more drag. A small ekranoplan can only use calm water: size is an advantage.',
    q: { q: 'Why does rough sea make an ekranoplan less economical?', a: ['It must fly higher and loses part of the ground effect', 'Waves reduce the air density', 'The water becomes warmer', 'The wing area becomes smaller'], c: 0, why: 'The height must grow with the waves. With more height the induced drag rises again.' } },
  { t: 'Turning without getting wet', s: 'Bank angle and height', labels: ['Wing tip'], set: { kind: 'turn', h: 2.5, bank: 6, dim: 'tip', view: 'chase', from: 2 },
    b: `<p>The wing reaches <b>22 m</b> to each side. Even a small bank brings the tip to the water. At 2.5 m the limit is <b>7.6°</b>.</p>${CV('bank', 'Largest bank angle against height')}<ul><li>Radius now: <b><span data-v="rad"></span></b></li><li>So climb a little first, or turn very wide.</li></ul>`,
    acts: [['bk:6,2.5', '6° at 2.5 m'], ['bk:12,2.5', '12° at 2.5 m'], ['bk:12,6', '12° at 6 m'], ['view:tip', 'Wing tip'], ['view:front', 'Front']],
    x: 'Turn radius = <b>V² ÷ (g × tan bank)</b>. Double speed gives <b>four times</b> the radius. The mass does not appear in the formula.',
    q: { q: 'An aircraft doubles its speed and keeps the bank angle. What happens to the turn radius?', a: ['It becomes four times as large', 'It doubles', 'It stays the same', 'It is halved'], c: 0, why: 'The speed enters the formula squared: 2² = 4.' } },
  { t: 'Hop over a ship', s: 'Out of ground effect for seconds', labels: ['Cargo ship'], set: { kind: 'hop', h: 2.5, view: 'side', zoom: 1.5, from: 4 },
    b: `<p>With power in reserve, a craft like this can <b>hop</b>: the speed and the engines carry it over an obstacle and back down.</p>${CV('hist', 'Height over time during the hop')}<ul><li>Drag now: <b><span data-v="drag"></span></b></li><li>The Lun itself worked at 1 to 5 m. The hop shows what a <b>type B</b> craft may do.</li></ul>`,
    acts: [['from:4', 'Start again'], ['view:side', 'Side'], ['view:bridge', 'On board'], ['view:chase', 'Behind']],
    x: 'Leaving ground effect needs <b>more thrust and more angle of attack</b>. Coming back, the aircraft seems to gain lift and the nose tends to <b>drop</b>, because the downwash at the tail gets smaller.',
    q: { q: 'What happens to the drag when the craft climbs out of ground effect at constant speed?', a: ['Induced drag increases', 'Induced drag decreases', 'Only parasite drag increases', 'Drag does not change'], c: 0, why: 'The downwash is free again, so the lift tilts backwards again. In this model the total drag rises by about 40%.' } },
  { t: 'Which altimeter?', s: 'One hectopascal is eight metres', labels: ['Height'], set: { kind: 'hold', h: 2.5, dim: 'h', view: 'side', dq: -2 },
    b: `<p>A pressure altimeter thinks in <b>hectopascals</b>. Near sea level <b>1 hPa is about 8 m</b>. The Lun flies at 2.5 m: a tiny pressure change would hide the water.</p>${CV('alt', 'Reading of the pressure altimeter against pressure change')}<ul><li>Pressure altimeter shows: <b><span data-v="palt"></span></b></li><li>Radio altimeter shows: <b><span data-v="h"></span></b></li></ul>`,
    acts: [['dq:-2', '2 hPa lower'], ['dq:-1', '1 hPa lower'], ['dq:0', 'Same pressure'], ['dq:2', '2 hPa higher']],
    x: 'If the pressure falls and you do not reset the QNH, the altimeter reads <b>too high</b>: you are lower than you think. "From high to low, look out below." Near sea level: <b>27 ft per hPa</b>.',
    q: { q: 'The QNH falls by 3 hPa and the altimeter is not reset. What does it show near sea level?', a: ['About 80 ft too much', 'About 80 ft too little', 'About 9 ft too much', 'The correct altitude'], c: 0, why: '3 × 27 ft = 81 ft. Lower pressure looks like a greater height to the altimeter.' } },
  { t: 'So why so few of them?', s: 'Thick air costs speed', labels: ['Drag', 'Thrust', 'Eight engines'], set: { kind: 'hold', h: 2.5, force: 1, view: 'front', zoom: 1.3 },
    b: `<p>The Lun saves induced drag, but it always flies in the <b>thickest air</b>. An airliner climbs instead. With the same dynamic pressure it is much faster up there.</p><table class="res"><tr><td>Lun, sea level</td><td><b>450 km/h</b></td></tr><tr><td>same dynamic pressure at 11 km</td><td><b>825 km/h</b></td></tr></table><ul><li>Add waves, salt water, ships and eight thirsty engines.</li><li>Only one Lun ever flew. It was launched in 1986.</li></ul>`,
    acts: [['view:front', 'Front'], ['view:over', 'Overview'], ['view:bridge', 'On board']],
    x: 'At the same <b>EAS</b> the drag is the same at every altitude. But <b>TAS</b> is higher where the air is thin: TAS = EAS ÷ √σ. At 11 km σ is about <b>0.30</b>.',
    q: { q: 'Two flights at the same EAS, one at sea level, one at FL 360. What is true?', a: ['TAS is higher at FL 360', 'TAS is higher at sea level', 'TAS is the same', 'Dynamic pressure is higher at FL 360'], c: 0, why: 'Same EAS means same dynamic pressure. In thinner air this needs a higher true airspeed.' } },
  { g: 'Rules and exam' },
  { t: 'Ship or aircraft?', s: 'Types A, B and C', labels: ['Height'], set: { kind: 'hold', h: 2.5, dim: 'h', view: 'side', chk: 'A' },
    b: `<p>The International Maritime Organization (<b>IMO</b>) sorts WIG craft into <b>three types</b>. What counts is how high they may go.</p><table class="res"><tr><td>Type A</td><td>only in ground effect</td></tr><tr><td>Type B</td><td>may rise for a short time, at most <b>150 m</b></td></tr><tr><td>Type C</td><td>may fly outside ground effect above 150 m</td></tr></table><ul><li>Choose a type and see its height.</li></ul>`,
    acts: [['chk:A', 'Type A'], ['chk:B', 'Type B'], ['chk:C', 'Type C']],
    x: 'Up to 150 m the craft is treated like a <b>ship</b> under IMO guidance. A type C craft above 150 m must follow <b>ICAO</b> rules like an aircraft. 150 m is about <b>500 ft</b>.',
    q: { q: 'Which rules apply to a type C WIG craft that flies above 150 m?', a: ['ICAO rules, like an aircraft', 'Only the harbour rules', 'No rules over the high seas', 'Only the IMO rules'], c: 0, why: 'IMO and ICAO agreed: at low height it is a maritime craft, above 150 m the aviation rules apply.' } },
  { t: 'Keep clear of ships', s: 'Right of way and lights', labels: ['Flashing red light', 'Cargo ship'], set: { kind: 'hold', h: 2.5, night: true, ship: 1, view: 'chase', zoom: 1.15 },
    b: `<p>A WIG craft is three times faster than any ship around it. So <b>it gives way</b>: while taking off, landing and flying low it keeps clear of <b>all other vessels</b>.</p><ul><li>By night it carries ship lights and, in flight, a strong <b>flashing red light</b> visible all around.</li><li>On the water it follows the rules for a power-driven vessel.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:side', 'Side'], ['view:front', 'Front'], ['night:0', 'Day'], ['night:1', 'Night']],
    x: 'COLREG <b>Rule 18</b> for WIG craft, <b>Rule 23</b> for the light. Aviation has the same idea: on the water, SERA tells aircraft to keep clear of vessels and not to hinder them. <b>Red is on the left</b>, green on the right.',
    q: { q: 'Which navigation light sits on the left wing tip of an aircraft?', a: ['Red', 'Green', 'White', 'Yellow'], c: 0, why: 'Red left, green right, white at the tail. Ships use the same sides: port is red, starboard is green.' } },
  { t: 'Ground effect in the exam', s: 'All points together', labels: ['Downwash', 'Wing lift', 'Drag'], set: { kind: 'hold', h: 2.5, flow: 2, force: 1, view: 'over' },
    b: `<p>The Lun shows in the extreme what <b>every aircraft</b> feels near the runway.</p><table class="res"><tr><td>Downwash</td><td>smaller</td></tr><tr><td>Lift at the same angle</td><td>larger</td></tr><tr><td>Induced drag</td><td>smaller</td></tr><tr><td>Angle of attack for the same lift</td><td>smaller</td></tr><tr><td>Landing</td><td>floating, longer distance</td></tr><tr><td>Leaving it after take-off</td><td>more drag, more angle needed</td></tr></table>`,
    acts: [['h:200', 'Free air'], ['h:14', '14 m'], ['h:2.5', '2.5 m'], ['view:chase', 'Behind']],
    x: 'The ekranoplan itself is <b>not a learning objective</b> of the ATPL syllabus. <b>Ground effect</b> is: drag, lift, downwash and the influence on take-off and landing.',
    q: { q: 'Which statement about an aircraft entering ground effect is correct?', a: ['Induced drag decreases and lift at the same angle of attack increases', 'Induced drag increases and lift decreases', 'Parasite drag disappears', 'The stall speed doubles'], c: 0, why: 'Less downwash: the lift vector tilts forward again, and the effective angle of attack becomes larger.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Richtige Antwort nicht immer an derselben Stelle
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'ekranoplan', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }

/* ---------- Werte in den Texten ---------- */
const liftT = b => { const e = doFlight(flOpt({ kind: 'off', blow: b })).ev; return e.lift ? Math.round(e.lift) + ' s' : 'never'; };
function lesVal(k) {
  const s = S.s, q = R.Q(s.V) * LUN.S; switch (k) {
    case 'h': return Math.max(0, s.hw).toFixed(1) + ' m'; case 'hc': return pct(s.hw / LUN.c); case 'hb': return pct(s.hw / LUN.b); case 'di': return Math.round(s.CDi * q / 1000) + ' kN'; case 'ld': return s.LD.toFixed(1); case 'drag': return Math.round((s.D + s.Dw) / 5000) * 5 + ' kN'; case 'al': return f1(s.al) + '°'; case 'v': return kmh(s.V);
    case 'plate': { const al = R.trim(S.h, S.V).al; return merk('pl' + S.h, () => { const a = R.solve({ h: S.h, al, plate: 1 }), b = R.solve({ h: S.h, al, plate: 0 }); return Math.round((b.CDi / b.CL ** 2 / (a.CDi / a.CL ** 2) - 1) * 100) + '%'; }); }
    case 'foc': { const f = focNow(); return f.xh === null ? 'no height effect' : f.xh < f.xa ? 'stable, ' + (f.xa - f.xh).toFixed(1) + ' m in front' : 'not stable, ' + (f.xh - f.xa).toFixed(1) + ' m behind'; } case 'blow': return Math.round(s.Pk / (S.m * R.G) * 100) + '%'; case 'tl': return liftT(1); case 'tl0': return liftT(0);
    case 'vl': { const F = doFlight(flOpt({ kind: 'off' })); return kmh(R.at(F, F.ev.lift || F.last).V); } case 'gap': { if (!FL || !FL.hw) return ''; let m = 99; for (let i = 0; i < FL.n && FL.T[i] <= S.t; i++) m = Math.min(m, FL.hw[i]); return m <= 0 ? 'none, the hull hit a crest' : m.toFixed(1) + ' m'; }
    case 'rad': return (R.radius(S.V, S.bank) / 1000).toFixed(1) + ' km'; case 'palt': return f1(2.5 - S.dq * 8.3) + ' m';
  } return '';
}
const pct = v => Math.round(v * 100) + '%';
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
let curSet = {};
function setupLesson(k) { if (k < 0) return; const s = curSet = lessonItems[k].set || {}; quizOff(); setKind(s.kind, s); startAt(t0Of()); if (s.chk) act('chk:' + s.chk); go(S.view); syncUi(); }
const TYPS = { A: [2.5, 'Type A', 'Only in ground effect'], B: [60, 'Type B', 'A short climb, at most 150 m'], C: [200, 'Type C', 'Above 150 m the rules of the air apply'] };
// Knöpfe: «view:…», «h:m», «tail|plate|blow|down|night:0/1», «pull:°», «bk:°,m», «hs:m», «m:kg», «dq:hPa», «from:s | Punkt», «rate:×», «chk:Typ»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, again = () => { curFlight(); startAt(t0Of()); S.play = true; syncUi(); };
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'rate') { S.rate = n; syncUi(); return; } if (k === 'night') { setNight(!!n); syncUi(); return; } if (k === 'chk') { const a = TYPS[v]; S.chk = v; S.gleit = a[0]; say('blue', a[1], a[2], 6000); syncUi(); return; }
  if (k === 'dq') { S.dq = n; const e = 2.5 - n * 8.3; say(n ? 'amber' : 'green', 'Altimeter shows ' + f1(e) + ' m', n ? 'True height 2.5 m' : 'Correct, but only today', 6000); syncUi(); return; }
  if (k === 'h' && S.kind === 'hold') { S.gleit = n; syncUi(); return; } if (k === 'plate') { S.plate = n; syncUi(); return; }
  if (k === 'h') S.h = n; else if (k === 'bk') [S.bank, S.h] = v.split(',').map(Number); else if (k === 'from') S.from = v === 'touch' ? ['touch', -5] : n; else S[k] = n; again();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) { case 'view': return S.view === v; case 'h': return (S.gleit === null ? S.h : S.gleit) === n; case 'bk': return S.bank + ',' + S.h === v; case 'night': return S.night === !!n; case 'chk': return S.chk === v; case 'from': return v === 'touch' ? Array.isArray(S.from) : S.from === n; default: return S[k] === n; }
}
