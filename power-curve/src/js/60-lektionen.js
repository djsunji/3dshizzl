// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Tal, Vorführung oder Handflug, Ansicht und Zusätze im Bild ein.
// Inhalt nach EASA-Lernzielen 081 und 032, dem FAA Airplane Flying Handbook (Kapitel 4 und 5) und dem Bericht NTSB AAR-14/01 (Asiana 214).
const LESSONS = [
  { g: 'The curve' },
  { t: 'Slower costs more', s: 'A valley made of thrust',
    set: { sweep: 'c172,108,54', view: 'wall' },
    b: `<p>The Cessna flies through a valley. Its height is the <b>thrust needed for level flight</b>, and to the right it gets faster. Watch the throttle while it slows down:</p>
<ul><li>108 kt: 86 % throttle.</li><li>70 kt: 56 %, the bottom.</li><li>54 kt: back up to <b>72 %</b>.</li></ul>
<p>Blue is the <b>front side</b>: slower needs less. Red is the <b>back side</b>: slower needs more. At the cliff the wing stalls.</p>`,
    acts: [['sweep:c172,108,54', 'Slow down'], ['sweep:c172,54,108', 'Speed up'], ['sweep:a321,310,165', 'A321neo'], ['tab:curve', 'Set the speed yourself']],
    x: 'Back side of the power curve = region of reversed command: below the speed for minimum drag (or power), flying slower requires more thrust (or power).',
    q: { q: 'On the back side of the curve, level flight at a lower speed needs', a: ['more thrust', 'less thrust', 'the same thrust', 'no thrust'], c: 0, why: 'The drag rises again below the bottom of the valley.' } },
  { t: 'Two kinds of drag', s: 'One falls, the other rises',
    set: { bal: 'ac=c172;kt=70', view: 'wall', show: 'split' },
    b: `<p>The front face shows what the valley is made of:</p>
<ul><li><b>Parasite drag</b> (blue): friction and shape. It grows with the <b>square</b> of the speed.</li><li><b>Induced drag</b> (violet): the price of lift. Slow flight needs a high angle of attack, so it <b>falls</b> with the square of the speed.</li></ul>
<p>From the side you see both as arrows, and the stronger wingtip vortices at low speed.</p>`,
    acts: [['bal:kt=56', '56 kt'], ['bal:kt=70', '70 kt'], ['bal:kt=105', '105 kt'], ['view:side', 'From the side']],
    x: 'Twice the speed: parasite drag × 4, induced drag × ¼ (level flight, same mass).',
    q: { q: 'In level flight the speed is halved. The induced drag', a: ['becomes four times as large', 'becomes twice as large', 'is halved', 'stays the same'], c: 0, why: 'Induced drag varies with 1/V² at constant lift.' } },
  { t: 'VMD, the bottom', s: 'Where both are equal',
    set: { bal: 'ac=c172;kt=70', view: 'wall', show: 'split' },
    b: `<p>At <b>VMD</b>, the speed for minimum drag, parasite and induced drag are <b>equal</b>.</p>
<ul><li>Best <b>lift to drag ratio</b>.</li><li>Best glide in still air.</li><li>Near the bottom the valley is flat: 5 kt more or less hardly shows on the throttle. That is why pilots do not notice the crossing.</li></ul>
<p>Cessna 172 at 1,157 kg: about 70 kt. A321neo at 75 t, clean: about 226 kt.</p>`,
    acts: [['bal:ac=c172;kt=70', 'Cessna, VMD'], ['bal:ac=c172;kt=64', '6 kt slower'], ['bal:ac=a321;kt=226', 'A321neo, VMD'], ['tab:practice', 'Find VMD yourself']],
    x: 'VMD: total drag minimum, induced = parasite, L/D maximum, best glide angle.',
    q: { q: 'At VMD', a: ['induced drag equals parasite drag', 'induced drag is zero', 'the lift coefficient is at its maximum', 'the power needed is at its minimum'], c: 0, why: 'The sum of one falling and one rising part is smallest where both are equal. Minimum power lies at a lower speed.' } },
  { t: 'Thrust or power?', s: 'VMP lies further left',
    set: { bal: 'ac=c172;kt=63;y=P', view: 'wall', show: 'vmp' },
    b: `<p><b>Power</b> is drag times true airspeed. Drawn as power, the valley has its bottom at a lower speed, <b>VMP</b>.</p>
<ul><li>At VMD the drag is least, but a slightly slower flight still needs less energy per second.</li><li>In theory VMP = <b>0.76 VMD</b>.</li><li>Below VMP the power needed rises as well.</li></ul>
<p>Here VMP is 63 kt, somewhat closer to VMD, because a real wing gets extra drag near the stall.</p>`,
    acts: [['bal:y=P;kt=63', 'Power'], ['bal:y=D;kt=70', 'Thrust'], ['bal:ac=a321;y=P;kt=186', 'A321neo, power'], ['bal:ac=a321;y=D;kt=226', 'A321neo, thrust']],
    x: 'VMP < VMD, always. VMD = 1.32 VMP in theory. Between VMP and VMD an aircraft is on the back side of the thrust curve but not yet of the power curve.',
    q: { q: 'Which order is right, from slow to fast?', a: ['Stall speed, VMP, VMD', 'VMD, VMP, stall speed', 'VMP, stall speed, VMD', 'Stall speed, VMD, VMP'], c: 0, why: 'VMP is about 0.76 VMD, and both lie above the stall speed.' } },
  { t: 'Jet and propeller', s: 'Which bottom matters to whom',
    set: { bal: 'ac=a321;kt=226', view: 'wall', show: 'vmp' },
    b: `<p>A <b>jet</b> burns fuel for thrust, a <b>piston engine</b> for power. So each one saves fuel at another point:</p>
<ul><li><b>Longest time</b> in the air: jet at <b>VMD</b>, propeller at <b>VMP</b>.</li><li><b>Longest distance</b>: propeller at <b>VMD</b>, jet faster, at <b>1.32 VMD</b> in theory.</li></ul>
<p>Holding exactly at VMD needs constant work on the thrust, because the speed is not stable there. Jets therefore hold a little faster.</p>`,
    acts: [['bal:ac=a321;kt=226', 'Jet, endurance'], ['bal:ac=a321;kt=298', 'Jet, range'], ['bal:ac=c172;kt=63', 'Propeller, endurance'], ['bal:ac=c172;kt=70', 'Propeller, range']],
    x: 'Maximum endurance: jet VMD, propeller VMP. Maximum range: jet 1.32 VMD, propeller VMD (still air).',
    q: { q: 'A jet should stay airborne as long as possible with its fuel. Which speed is right in theory?', a: ['VMD', '1.32 VMD', 'VMP', 'VMO'], c: 0, why: 'Its fuel flow follows the thrust, and the thrust is least at VMD.' } },

  { g: 'Speed stability' },
  { t: 'The front side forgives', s: 'A gust comes and goes',
    set: { scn: 'gust', tech: 'front', view: 'wall' },
    b: `<p>95 kt, throttle fixed. A gust takes 10 kt away. Look at the green sheet, the <b>thrust set</b>:</p>
<ul><li>Slower means <b>less drag</b> here.</li><li>The aircraft sits below the sheet: thrust is <b>left over</b>.</li><li>It accelerates back to 95 kt. Nobody touched the throttle.</li></ul>
<p>This is <b>speed stability</b>.</p>`,
    acts: [['scn:gust,front', 'Gust at 95 kt'], ['scn:gust,back', 'Gust at 58 kt'], ['view:side', 'From the side'], ['view:wall', 'On the curve']],
    x: 'Above VMD (thrust constant) an aircraft is speed-stable: a speed loss creates a thrust surplus, a speed gain a thrust deficit.',
    q: { q: 'Above VMD the speed drops by 10 kt, thrust unchanged. What happens in level flight?', a: ['The aircraft accelerates back', 'It slows down further', 'It stays 10 kt slower', 'It stalls'], c: 0, why: 'Less drag than thrust, so the difference accelerates it.' } },
  { t: 'The back side does not', s: '3 kt are enough',
    set: { scn: 'gust', tech: 'back', view: 'wall' },
    b: `<p>58 kt, throttle fixed, height held. The gust takes only <b>3 kt</b>.</p>
<ul><li>Slower means <b>more drag</b> here.</li><li>The aircraft climbs up the red slope through the green sheet: thrust is <b>missing</b>.</li><li>It slows down more, and the gap grows. In the end it stalls.</li></ul>
<p>It runs away upwards too: 3 kt more, and it accelerates away from 58 kt until it finds its place on the blue side.</p>`,
    acts: [['scn:gust,back', '3 kt slower'], ['scn:gust,up', '3 kt faster'], ['scn:gust,front', 'Front side'], ['view:side', 'From the side']],
    x: 'Below VMD the aircraft is speed-unstable when thrust is fixed and the flight path is held with the elevator. In trimmed flight, stick free, it would descend instead of slowing down.',
    q: { q: 'Below VMD, thrust fixed, height held. The speed drops a little. What follows?', a: ['The speed drops further', 'The speed returns', 'The drag decreases', 'The aircraft climbs'], c: 0, why: 'Each lost knot adds drag, so the deficit grows.' } },
  { t: 'One throttle, two speeds', s: 'The watershed',
    set: { bal: 'ac=c172;kt=88;lv=0.65', view: 'wall' },
    b: `<p>With 65 % throttle the green sheet cuts the valley <b>twice</b>: at 56 kt and at 88 kt. Level flight is possible at both.</p>
<ul><li><b>88 kt</b> is stable, like a ball in a bowl.</li><li><b>56 kt</b> is unstable, like a ball on a hilltop.</li><li>Release the aircraft a little above 56 kt: it runs to 88 kt. A little below: it runs to the stall.</li></ul>`,
    acts: [['go:ac=c172;kt=110;lv=0.65', 'Release at 110 kt'], ['go:ac=c172;kt=58;lv=0.65', 'Release at 58 kt'], ['go:ac=c172;kt=55;lv=0.65', 'Release at 55 kt'], ['bal:ac=c172;kt=88;lv=0.65', 'Hold 88 kt']],
    x: 'Thrust available = thrust required at two speeds. Only the higher one is speed-stable. More thrust moves them apart, less thrust brings them together at VMD.',
    q: { q: 'The thrust is reduced until only one speed is left for level flight. Which one is it?', a: ['VMD', 'VMP', 'The stall speed', 'VMO'], c: 0, why: 'The sheet touches the valley only at its lowest point.' } },
  { t: 'Slow flight', s: 'More throttle to fly slower',
    set: { scn: 'slow', view: 'side', show: 'force' },
    b: `<p>Flaps 30°, 3,000 ft held. The pilot slows from 75 to 50 kt.</p>
<ul><li>First the throttle goes <b>back</b>.</li><li>At about 57 kt it must stop going back.</li><li>Below that it goes <b>forward</b> again: slower, nose higher, more throttle.</li></ul>
<p>This is the classic training exercise. On the back side the hands swap jobs: the <b>throttle holds the height</b>, the <b>elevator holds the speed</b>.</p>`,
    acts: [['scn:slow,ok', 'Watch from the side'], ['view:wall', 'On the curve'], ['view:behind', 'From behind'], ['hand:hold', 'Try it yourself']],
    x: 'Region of reversed command: throttle for altitude or glide path, elevator for airspeed.',
    q: { q: 'You fly level on the back side and want to fly 5 kt slower. After slowing down, the thrust must be', a: ['higher than before', 'lower than before', 'the same as before', 'at idle'], c: 0, why: 'At the lower speed the drag is higher.' } },
  { t: 'The big jet', s: 'The same, only slower',
    set: { scn: 'gust', tech: 'jb', view: 'wall' },
    b: `<p>The A321neo weighs 75 t, so everything happens slowly. The time runs <b>15 times faster</b> here.</p>
<ul><li>190 kt, clean, is far below VMD (226 kt). After a gust the speed creeps away.</li><li>From the gust to the stall it takes more than a minute. At first that is easy to miss.</li><li><b>Autothrust</b> hides the problem: it adds thrust without a word. Switched off or in the wrong mode, nobody does it.</li></ul>`,
    acts: [['scn:gust,jb', 'Gust at 190 kt'], ['scn:gust,jf', 'Gust at 285 kt'], ['view:seat', "Captain's seat"], ['view:wall', 'On the curve']],
    x: 'Speed instability below VMD matters for holding, approach and high altitude. Autothrust removes it only as long as it is engaged in a speed mode.',
    q: { q: 'Why does the back side stay unnoticed with autothrust engaged?', a: ['It sets the extra thrust by itself', 'It lowers VMD', 'It removes the induced drag', 'It increases the mass'], c: 0, why: 'The drag still rises. Autothrust only answers it with more thrust.' } },

  { g: 'What moves the curve' },
  { t: 'Mass', s: 'Up and to the right',
    set: { bal: 'ac=a321;m=93500;kt=252', view: 'wall', show: 'split' },
    b: `<p>More weight needs more lift. Only the <b>induced</b> part grows, so the valley rises on its left side.</p>
<ul><li>55 t: VMD 194 kt.</li><li>93.5 t: VMD 252 kt.</li><li>VMD grows with the <b>square root of the mass</b>, the least drag in step with the mass.</li></ul>
<p>The speed that was safe with the light aircraft can be on the back side with the heavy one.</p>`,
    acts: [['bal:ac=a321;m=55000;kt=210', '55 t at 210 kt'], ['bal:ac=a321;m=93500;kt=210', '93.5 t at 210 kt'], ['bal:ac=c172;m=850;kt=65', 'Cessna, light'], ['bal:ac=c172;m=1157;kt=65', 'Cessna, heavy']],
    x: 'Mass + 10 %: VMD + 5 %, minimum drag + 10 %. L/D max does not change.',
    q: { q: 'The mass increases by 20 %. VMD increases by about', a: ['10 %', '20 %', '40 %', '0 %'], c: 0, why: '√1.2 = 1.095.' } },
  { t: 'Flaps and gear', s: 'Up and to the left',
    set: { bal: 'ac=a321;cf=1;kt=152', view: 'wall', show: 'split' },
    b: `<p>Flaps and gear add <b>parasite</b> drag. The valley rises on its right side and the bottom moves left.</p>
<ul><li>A321neo: VMD falls from 226 to 152 kt.</li><li>The least drag more than doubles.</li><li>The stall speed falls too, from 160 to 113 kt.</li></ul>
<p>Drag can be useful on approach. The engines run at a higher thrust and answer faster.</p>`,
    acts: [['bal:ac=a321;cf=0;kt=226', 'Clean'], ['bal:ac=a321;cf=1;kt=152', 'Flaps full, gear down'], ['bal:ac=c172;cf=1;kt=58', 'Cessna, flaps 30°'], ['view:side', 'From the side']],
    x: 'Extending gear or flaps: total drag up, VMD down. More parasite drag improves speed stability at a given speed.',
    q: { q: 'The gear is extended. What happens to VMD?', a: ['It decreases', 'It increases', 'It stays the same', 'It equals the stall speed'], c: 0, why: 'With more parasite drag the balance with induced drag is reached at a lower speed.' } },
  { t: 'The approach lives here', s: 'Jets land on the back side',
    set: { bal: 'ac=a321;cf=1;kt=140', view: 'wall' },
    b: `<p>75 t, flaps full: the stall speed is 113 kt, the approach speed 1.23 times that, <b>140 kt</b>. VMD is 152 kt.</p>
<ul><li>A normal approach is already slightly on the <b>back side</b>.</li><li>At 140 kt the slope is gentle. At 120 kt it is steep.</li><li>So the speed must be watched all the time, and thrust corrections come <b>early and small</b>.</li></ul>`,
    acts: [['bal:ac=a321;cf=1;kt=140', '140 kt'], ['bal:ac=a321;cf=1;kt=120', '120 kt'], ['sweep:a321,170,116,1', 'Slow down'], ['view:seat', "Captain's seat"]],
    x: 'VREF is at least 1.23 VSR0. For many jets this is near or below VMD in landing configuration, so the approach is close to neutral or unstable in speed.',
    q: { q: 'Why does an approach at VREF need constant attention to thrust?', a: ['VREF may lie below VMD, where speed is unstable', 'VREF is below the stall speed', 'The elevator does not work at VREF', 'Induced drag is zero there'], c: 0, why: 'A small speed loss does not correct itself.' } },
  { t: 'Altitude', s: 'The thrust shrinks, not the valley',
    set: { bal: 'ac=c172;lv=1;h=1000;kt=70', view: 'wall' },
    b: `<p>Over the <b>indicated</b> airspeed the valley does not move. But the green sheet, here at full throttle, sinks.</p>
<ul><li>At 1,000 ft the Cessna can hold anything from the stall to 119 kt.</li><li>At 12,000 ft only 55 to 90 kt remain.</li><li>At the <b>ceiling</b> the sheet touches the bottom: one speed is left.</li></ul>
<p>High and hot, the back side becomes a trap: full throttle may not be enough to leave it level.</p>`,
    acts: [['bal:ac=c172;lv=1;h=1000;kt=70', '1,000 ft'], ['bal:ac=c172;lv=1;h=12000;kt=70', '12,000 ft'], ['bal:ac=c172;lv=1;h=15000;kt=70', '15,000 ft'], ['bal:ac=c172;lv=-1;h=12000;y=P;kt=63', 'Power at 12,000 ft']],
    x: 'With altitude: VMD as IAS constant, as TAS higher. Minimum drag constant, minimum power higher. Thrust and power available lower.',
    q: { q: 'An aircraft climbs at the IAS for VMD. The drag', a: ['stays about the same', 'halves', 'doubles', 'falls with the density'], c: 0, why: 'Same dynamic pressure, same mass, same drag (compressibility left aside).' } },
  { t: 'Turns', s: 'Bank makes you heavy',
    set: { bal: 'ac=c172;bank=45;kt=65', view: 'wall' },
    b: `<p>In a level turn with 45° bank the wing carries <b>1.41</b> times the weight.</p>
<ul><li>VMD moves from 70 to <b>83 kt</b>.</li><li>The stall speed rises from 52 to 62 kt.</li><li>65 kt was close to the bottom. In the turn it is high on the red slope, just above the stall.</li></ul>
<p>So a slow, tight turn onto final needs a lot more thrust, or it costs height.</p>`,
    acts: [['bal:ac=c172;bank=0;kt=65', 'Level'], ['bal:ac=c172;bank=30;kt=65', '30° bank'], ['bal:ac=c172;bank=45;kt=65', '45° bank'], ['view:behind', 'From behind']],
    x: 'VMD and VS in a turn grow with √n. n = 1/cos φ: 1.15 at 30°, 1.41 at 45°, 2 at 60°.',
    q: { q: 'What does a level turn do to the curve of thrust required?', a: ['It moves it up and to higher speeds', 'It moves it down', 'It moves it to lower speeds', 'Nothing'], c: 0, why: 'More lift means more induced drag, as with a heavier aircraft.' } },
  { t: 'One engine out', s: 'Half the sheet',
    set: { bal: 'ac=a321;eng=1;lv=1;h=25000;kt=226', view: 'wall' },
    b: `<p>A321neo at 25,000 ft, full thrust. One engine fails: the green sheet drops to <b>half</b>.</p>
<ul><li>Level flight remains possible only between about 175 and 265 kt.</li><li>Too slow, and the thrust is not enough. The aircraft must <b>descend to accelerate</b>.</li><li>For the driftdown the pilots keep the speed near VMD, the best lift to drag ratio. Airbus calls it <b>green dot</b>.</li></ul>`,
    acts: [['bal:ac=a321;eng=2;lv=1;h=25000;kt=226', 'Both engines'], ['bal:ac=a321;eng=1;lv=1;h=25000;kt=226', 'One engine'], ['go:ac=a321;eng=1;lv=1;h=25000;kt=170', 'One engine, 170 kt'], ['bal:ac=a321;eng=1;lv=1;h=25000;kt=300', '300 kt']],
    x: 'Driftdown speed: close to VMD (best L/D), so the ceiling is highest and the descent flattest.',
    q: { q: 'After an engine failure in cruise the aircraft drifts down. Which speed gives the highest level-off altitude?', a: ['About VMD', 'VMO', 'The stall speed', 'About 1.32 VMD'], c: 0, why: 'There the drag is least, so the remaining thrust carries the aircraft highest.' } },

  { g: 'Close to the ground' },
  { t: 'Pull up and sink more', s: 'Low, slow and the wrong reflex',
    set: { scn: 'sink', tech: 'pull', view: 'path' },
    b: `<p>Cessna, flaps 30°, 55 kt, below the glide path (yellow). The reflex: <b>pull</b>.</p>
<ul><li>For a few seconds it works. Speed turns into height.</li><li>Then the speed is lower and the drag higher.</li><li>With unchanged throttle the aircraft now sinks <b>faster than before</b> and touches down before the runway.</li></ul>
<p>The nose points at the runway all the time. That makes the trap so convincing.</p>`,
    acts: [['scn:sink,pull', 'Only pull'], ['scn:sink,ok', 'Throttle first'], ['view:wall', 'On the curve'], ['view:side', 'From the side']],
    x: 'Raising the nose on the back side: first a short climb, then a higher rate of descent. Low and slow on final: power first.',
    q: { q: 'You raise the nose on the back side and leave the thrust. The final effect is', a: ['a higher rate of descent', 'a lower rate of descent', 'a steady climb', 'no change'], c: 0, why: 'The lower speed has the higher drag, and nothing pays for it but height.' } },
  { t: 'Throttle for the path', s: 'Pitch for the speed',
    set: { scn: 'sink', tech: 'ok', view: 'path' },
    b: `<p>The same situation, solved in two ways:</p>
<ul><li><b>Throttle up first</b>, then regain the path and 65 kt. Now the aircraft is on the front side.</li><li>Throttle up, but <b>stay at 56 kt</b>. The path is regained as well, with more throttle and no reserve.</li></ul>
<p>Whoever stays slow needs the throttle for the path. If full throttle is not enough, only speed helps, and speed then costs height.</p>`,
    acts: [['scn:sink,ok', 'Up to 65 kt'], ['scn:sink,thr', 'Stay at 56 kt'], ['view:wall', 'On the curve'], ['hand:sink', 'Try it yourself']],
    x: 'Both controls act together. On the back side the thrust determines the flight path, the elevator the speed.',
    q: { q: 'You are below the glide path at 55 kt, on the back side. What comes first?', a: ['Increase the thrust', 'Raise the nose', 'Extend more flaps', 'Reduce the thrust'], c: 0, why: 'Only more thrust can pay for the higher drag. The nose follows.' } },
  { t: 'Full throttle and sinking', s: 'Behind the curve',
    set: { scn: 'mush', tech: 'flap', view: 'path' },
    b: `<p>High field, hot day, heavy, flaps 30°, 47 kt. The throttle is at the stop, the nose is high, and the Cessna still <b>sinks</b>.</p>
<ul><li>No more thrust is left. Only the <b>drag</b> can be reduced.</li><li><b>Lower the nose</b>, accept about 70 ft of height loss, gain speed.</li><li>Then raise the flaps <b>in steps</b>, and climb.</li></ul>
<p>It feels wrong to push close to the ground. Holding the nose up ends on the ground for certain.</p>`,
    acts: [['scn:mush,flap', 'Nose down, flaps up'], ['scn:mush,pull', 'Nose stays up'], ['scn:mush,nose', 'Only nose down'], ['hand:mush', 'Try it yourself']],
    x: 'Recovery from the back side with maximum thrust: reduce the angle of attack and accelerate. It costs height, so it must begin early.',
    q: { q: 'Full throttle, nose high, sinking on the back side. How do you get out?', a: ['Lower the nose and gain speed', 'Raise the nose further', 'Extend more flaps', 'Close the throttle'], c: 0, why: 'More speed means less drag there, and then thrust is left over for a climb.' } },
  { t: 'Lifted off too early', s: 'Trapped in ground effect',
    set: { scn: 'lift', tech: 'pull', view: 'side', show: 'force' },
    b: `<p>Hot day at 6,200 ft, heavy. The Cessna is pulled into the air at 50 kt. That works, because <b>ground effect</b> reduces the induced drag.</p>
<ul><li>A few metres higher the induced drag returns, and the climb ends.</li><li>The aircraft hangs there at full throttle, high on the back side, with obstacles ahead.</li><li>Right: stay low, let it <b>accelerate</b>, then climb.</li></ul>`,
    acts: [['scn:lift,pull', 'Climb at once'], ['scn:lift,acc', 'Accelerate first'], ['view:path', 'Flight path'], ['view:wall', 'On the curve']],
    x: 'Leaving ground effect: induced drag and thrust required increase, a higher angle of attack is needed for the same lift.',
    q: { q: 'An aircraft leaves ground effect at a low speed. The thrust required', a: ['increases', 'decreases', 'stays the same', 'becomes zero'], c: 0, why: 'The downwash is no longer held back by the ground, so induced drag grows.' } },
  { t: 'When the speed decays', s: 'Asiana 214, San Francisco 2013',
    set: { scn: 'decay', tech: 'late', view: 'path' },
    b: `<p>A321neo, autothrust off, thrust at <b>idle</b> to slow down. The path is held with the nose, and nobody adds thrust at 140 kt.</p>
<ul><li>Every second the drag grows, and so does the loss of speed.</li><li>From idle the engines need <b>several seconds</b> to deliver.</li><li>Asiana 214, a Boeing 777, fell from its target of 137 kt to about <b>103 kt</b> and hit the seawall. The crew believed that the autothrottle would hold the speed.</li></ul>
<p>Here there is still enough height for a late go-around. Close to the ground there is not.</p>`,
    acts: [['scn:decay,late', 'Thrust too late'], ['scn:decay,early', 'Go-around in time'], ['scn:decay,ok', 'By the book'], ['view:seat', "Captain's seat"]],
    x: 'Stabilised approach: speed on target and thrust above idle by the gate height, otherwise go around. Call out the speed deviation.',
    q: { q: 'Idle thrust, speed falling below VREF. Why is time so short in a jet?', a: ['Drag rises while the engines still spool up', 'The flaps retract', 'VMD falls with the speed', 'The glide path becomes shallower'], c: 0, why: 'The deficit grows from both sides: more drag now, more thrust only later.' } },
  { t: 'Your turn', s: 'Fly on the back side',
    set: { hand: 'hold', view: 'behind' },
    b: `<p>Flaps 30°, 3,000 ft. Slow down to <b>52 kt</b> and hold it for 12 seconds, within 100 ft.</p>
<ul><li><b>Stick</b>: drag it or use the arrow keys (down pulls). It sets the speed.</li><li><b>Throttle</b>: lever, or W and S. It sets the height.</li><li>Take the throttle back a little, raise the nose slowly, and then <b>add throttle</b> before the height goes.</li></ul>
<p>The coach at the top left helps you.</p>`,
    acts: [['hand:hold', 'Slow flight'], ['hand:sink', 'Low on the approach'], ['hand:mush', 'Behind the curve'], ['hand:decay', 'A321neo approach']],
    x: 'Slow and level: anticipate with thrust. Slow and sinking: thrust first. Slow, sinking and full thrust: nose down.',
    q: { q: 'Which sentence describes the back side of the power curve best?', a: ['Slower needs more thrust, and the speed is not stable', 'Faster needs more thrust, and the speed is stable', 'It begins below the stall speed', 'It exists only for jets'], c: 0, why: 'Both follow from the same red slope of the valley.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'power-curve', open: setupLesson, act, isActive: lesActive }); }
let lastCode = '';
// Fahrt durch das Tal: «flugzeug,von,bis,klappen»
function sweepCode(v) { const [ac, a, b, cf] = v.split(','); balStd(ac); BAL.cf = +cf || 0; BAL.y = 'D'; sweep(+a, +b); }
function setupLesson(k) {
  const s = lessonItems[k].set; S.slow = 1; S.show = s.show || ''; PR.on = false; BAL.y = 'D'; if (s.view) S.view = s.view; lastCode = '';
  if (s.bal) { const o = balStr(s.bal); balStd(o.ac); BS.v = null; balShow(o); lastCode = 'bal'; } else if (s.sweep) { BS.v = null; sweepCode(s.sweep); lastCode = 'sweep:' + s.sweep; } else if (s.hand) hand(s.hand); else demo(s.scn, s.tech); viewsFor(s.view);
}
// Knöpfe: «bal:ac=…;kt=…» (mit ac: alles übrige auf Normalwerte), «sweep:…», «go:…» (loslassen), «scn:lage,technik», «hand:…», «view:…», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(VIEWS().some(x => x[0] === v) ? v : 'side'); return; } lastCode = c;
  if (k === 'bal' || k === 'go') { const o = balStr(v), y = BAL.y; if (o.ac) { balStd(o.ac); BAL.y = y; } if (k === 'go') { BAL.kt = +o.kt; if (BS.v) BS.v.kt = BAL.kt; } balShow(o); if (k === 'go') letGo(); } else if (k === 'sweep') sweepCode(v); else if (k === 'hand') hand(v); else demo(...v.split(',')); viewsFor(k === 'hand' && S.view === 'wall' ? 'behind' : '');
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'hand') return userFly() && S.scn === v; if (k === 'sweep' || k === 'go') return S.mode === 'bal' && lastCode === c;
  if (k === 'bal') { if (S.mode !== 'bal' || !lastCode.startsWith('bal')) return false; const o = balStr(v); return Object.keys(o).every(q => q === 'ac' || q === 'y' ? BAL[q] === o[q] : Math.abs(BAL[q] - +o[q]) < 1e-3); }
  if (k === 'scn') { const [a, b] = v.split(','); return S.mode === 'fly' && S.who === 'demo' && S.scn === a && S.tech === (b || 'ok'); } return false;
}
