// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Vorführung oder Gleichgewicht, Ansicht und Zusätze im Bild ein.
// Inhalt nach EASA-Lernzielen 081 und 032, CS 23.2135/25.149, CS 25.107, CS 25.111 und dem FAA Airplane Flying Handbook, Kapitel 13.
const LESSONS = [
  { g: 'One engine, one-sided thrust' },
  { t: 'Thrust on one side', s: 'Where the yaw comes from', id: 'yaw',
    set: { scn: 'cut', view: 'top', show: 'mom arm wind' }, labels: ['Thrust', 'Engines yaw'],
    b: `<p>The <b>left engine</b> of the DA42 fails. The right one still pulls, but it sits beside the centre of gravity. Thrust times its arm is a <b>yawing moment</b> towards the dead engine (orange arc).</p>
<ul><li>The dead engine adds <b>drag</b> (red) on its own arm. It yaws the same way.</li><li>More thrust or a longer arm: more yaw.</li><li>The rudder answers with a side force far behind the centre of gravity (blue).</li></ul>`,
    acts: [['scn:cut,ok,0', 'Left engine fails'], ['scn:cut,ok,1', 'Right engine fails'], ['view:behind', 'From behind'], ['view:top', 'From above']],
    x: 'Asymmetric yawing moment = thrust of the live engine × arm + drag of the dead engine × arm. The nose yaws towards the dead engine.',
    q: { q: 'The left engine fails. Which way does the aircraft yaw?', a: ['To the left, towards the dead engine', 'To the right, towards the live engine', 'It only pitches down', 'It does not yaw with the wings level'], c: 0, why: 'The live right engine pushes the right side forward, and the dead one drags the left side back.' } },
  { t: 'Hands and feet off', s: 'Yaw, sideslip, roll, spiral',
    set: { scn: 'cut', tech: 'none', view: 'behind', show: 'mom' }, labels: [],
    b: `<p>Nobody reacts. One thing leads to the next:</p>
<ul><li>The nose <b>yaws</b> to the dead engine.</li><li>The air now comes from the side of the live engine: <b>sideslip</b>.</li><li>Dihedral <b>rolls</b> the aircraft to the dead engine. The live propeller also adds lift on its wing.</li><li>It ends in a <b>spiral</b> towards the dead engine.</li></ul>
<p>This takes only a few seconds, so the feet must be quick.</p>`,
    acts: [['scn:cut,none,0', 'Hands off'], ['scn:cut,ok,0', 'With rudder'], ['slow:0.5', 'Slow motion'], ['view:top', 'From above']],
    x: 'Sequence without correction: yaw, sideslip, roll towards the dead engine, spiral dive. Yaw is the cause, so the rudder is the first control. Aileron alone treats only the roll.',
    q: { q: 'Why does the aircraft also roll after an engine failure?', a: ['Sideslip on the dihedral, and lost slipstream lift', 'The fuel moves to one side', 'The rudder is above the centre of gravity', 'The dead engine is lighter'], c: 0, why: 'The yaw creates sideslip. The wing towards the wind lifts more, and the propeller slipstream over the live wing adds to it.' } },
  { t: 'Dead foot, dead engine', s: 'Which pedal, which engine',
    set: { scn: 'cut', view: 'behind', show: 'mom' }, labels: ['Rudder force'],
    b: `<p>Stop the yaw with the <b>rudder towards the live engine</b>. Watch the pedals at the bottom: one foot works, the other rests.</p>
<ul><li>The resting foot is on the side of the dead engine: <b>dead foot, dead engine</b>.</li><li>The wrong pedal adds to the yaw. Control is lost within seconds.</li><li>Identify with the feet, then <b>verify</b> by closing the throttle of the engine you think is dead. Nothing changes? You are right.</li></ul>`,
    acts: [['scn:cut,ok,0', 'Left fails'], ['scn:cut,ok,1', 'Right fails'], ['scn:cut,wrong,0', 'Wrong foot'], ['hand:cut', 'Try it yourself']],
    x: 'Rudder towards the live engine. Order: control (yaw, attitude, speed), power, drag, identify, verify, feather. In light twins, feather only after verifying.',
    q: { q: 'To fly straight you need full pressure on the right pedal. Which engine has failed?', a: ['The left one', 'The right one', 'Both', 'It cannot be told'], c: 0, why: 'The right foot works, the left foot is dead: left engine dead.' } },
  { t: 'Wings level still slips', s: 'Ball centred, and yet not clean',
    set: { bal: 'ac=da42;kt=90;bank=0', view: 'top', show: 'mom wind slip' }, labels: ['Sideslip', 'Flight path'],
    b: `<p>Wings level, ball in the middle, heading constant. It looks perfect, but the nose (white) does not point along the flight path (pink).</p>
<ul><li>The rudder pushes the tail sideways. That side force moves the aircraft <b>towards the dead engine</b>.</li><li>It slips until the air on fuselage and fin balances the force.</li><li>The result: more <b>drag</b>, and the fin works <b>against</b> the rudder.</li></ul>`,
    acts: [['bal:bank=0', 'Wings level'], ['bal:bank=3', '3° to the live engine'], ['view:top', 'From above'], ['view:ahead', 'From ahead']],
    x: 'With one engine out a centred ball does not mean zero sideslip. Wings level: sideslip towards the dead engine, more drag, more rudder and a higher VMCA.',
    q: { q: 'One engine out, wings level, ball centred. The aircraft', a: ['sideslips towards the dead engine', 'flies without sideslip', 'sideslips towards the live engine', 'must turn to the live engine'], c: 0, why: 'The side force of the rudder moves the aircraft towards the dead engine until the sideslip balances it.' } },
  { t: 'Bank to the live engine', s: 'The weight helps',
    set: { bal: 'ac=da42;kt=90;bank=5', view: 'behind', show: 'mom wgt slip' }, labels: ['Part of the weight', 'Rudder force'],
    b: `<p>Bank a few degrees <b>towards the live engine</b>. Part of the weight now acts sideways (violet) and balances the rudder force.</p>
<ul><li>The sideslip towards the dead engine disappears.</li><li><b>Less rudder</b> is needed: look at the bar under the PFD.</li><li>“Raise the dead”: the wing of the dead engine is up.</li><li>Bank to the wrong side makes everything worse.</li></ul>`,
    acts: [['bal:bank=0', 'Wings level'], ['bal:bank=5', '5° live side'], ['bal:bank=-3', '3° dead side'], ['view:top', 'From above']],
    x: 'Bank towards the live engine, up to 5° for the certification of VMCA. The effect on VMCA is several knots: here 10 kt between 0° and 5°.',
    q: { q: 'Why is a small bank towards the live engine useful?', a: ['The weight component balances the rudder side force', 'It increases thrust', 'It lowers the stall speed', 'It moves the centre of gravity forward'], c: 0, why: 'The side component of the weight replaces the sideslip that would otherwise balance the rudder force.' } },
  { t: 'Where is the ball?', s: 'Zero sideslip',
    set: { bal: 'ac=da42;kt=90;bank=3', view: 'top', show: 'mom wind slip' }, labels: ['Sideslip'],
    b: `<p>For the best climb you want <b>zero sideslip</b>, so the least drag. That happens at about <b>2–3° of bank</b>.</p>
<ul><li>The ball is then <b>not centred</b>. It sits about a third to a half out, towards the live engine.</li><li>With 5° the aircraft already slips a little towards the live engine. That gives the lowest VMCA, but not the least drag.</li></ul>`,
    acts: [['bal:bank=0', 'Ball centred'], ['bal:bank=3', '3°: nearly no slip'], ['bal:bank=5', '5°: slips the other way'], ['view:behind', 'From behind']],
    x: 'Best single-engine climb: zero sideslip, 2–3° bank to the live engine, ball ⅓ to ½ out towards the live engine. Lowest VMCA: 5° bank.',
    q: { q: 'Where is the ball when the aircraft flies without sideslip on one engine?', a: ['Displaced towards the live engine', 'Exactly centred', 'Displaced towards the dead engine', 'At the stop on the dead side'], c: 0, why: 'The aircraft is banked to the live engine. The ball rolls to the lower side.' } },

  { g: 'Minimum control speed VMCA' },
  { t: 'What VMCA is', s: 'Full rudder is just enough',
    set: { bal: 'ac=da42;kt=76;bank=5', view: 'top', show: 'mom slip' }, labels: ['Engines yaw', 'Fin yaws back'],
    b: `<p>The rudder force grows with the <b>square of the speed</b>. The thrust of the live engine hardly changes. So there is one speed at which full rudder is just enough: <b>VMCA</b>, minimum control speed in the air.</p>
<ul><li>At VMCA both arcs are equally long and the rudder is at its stop.</li><li>Faster: rudder in reserve.</li><li>Slower: the orange arc wins and the nose runs away.</li></ul>
<p>On the DA42 it is a <b>red line</b> on the airspeed scale, here at 76 kt.</p>`,
    acts: [['bal:kt=100', '100 kt'], ['bal:kt=76', '76 kt: VMCA'], ['bal:kt=68', '68 kt: too slow'], ['tab:vmca', 'Use the sliders']],
    x: 'VMCA: the lowest calibrated airspeed at which, after sudden failure of the critical engine, control can be kept and straight flight held with not more than 5° bank.',
    q: { q: 'What limits VMCA?', a: ['The yawing moment the rudder can produce', 'The strength of the wing', 'The maximum lift of the wing', 'The power of the brakes'], c: 0, why: 'Below VMCA the full rudder moment is smaller than the moment of the asymmetric thrust.' } },
  { t: 'How it is certified', s: 'The worst case on purpose',
    set: { bal: 'ac=a321;kt=112;bank=5', view: 'top', show: 'mom' }, labels: [],
    b: `<p>The published value is measured under fixed conditions. Most of them are bad on purpose:</p>
<ul><li>Critical engine fails <b>suddenly</b>, the others at <b>maximum take-off thrust</b>.</li><li>Centre of gravity <b>most unfavourable</b> (aft).</li><li>Trimmed for take-off, landing gear <b>up</b>, out of ground effect.</li><li>Propeller in the position it takes by itself.</li></ul>
<p>Allowed: at most <b>5° of bank</b>, <b>20° of heading change</b> and <b>667 N (150 lb)</b> of pedal force. VMCA may not exceed 1.13 V<sub>SR</sub>.</p>`,
    acts: [['bal:ac=a321;kt=112;bank=5', 'A321neo: 112 kt'], ['bal:ac=a321;kt=112;bank=0', 'Same speed, wings level'], ['bal:ac=da42;kt=76;bank=5', 'DA42: 76 kt']],
    x: 'CS 25.149: bank ≤ 5°, heading change ≤ 20°, rudder force ≤ 667 N, VMC ≤ 1.13 VSR. With wings level the real minimum speed is higher than the published one.',
    q: { q: 'What bank angle may be used to determine VMCA?', a: ['Up to 5°', '0° only', 'Up to 15°', 'Up to 20°'], c: 0, why: '5° is the bank limit. 20° is the limit for the heading change.' } },
  { t: 'Rudder at the stop', s: 'Slowing down, knot by knot',
    set: { scn: 'slow', view: 'top', show: 'mom' }, labels: [],
    b: `<p>Left engine dead, right one at full power. The pilot loses one knot per second. Watch the rudder bar and the pedal:</p>
<ul><li>Every knot less needs <b>more rudder</b>.</li><li>At the <b>stop</b> there is nothing left. This is VMCA for today.</li><li>A little slower and the <b>heading runs away</b>.</li></ul>
<p>In training you stop at the first sign: rudder at the stop, heading change, or stall warning.</p>`,
    acts: [['scn:slow,ok,0', '5° bank'], ['scn:slow,level,0', 'Wings level'], ['view:behind', 'From behind'], ['tab:fly', 'Fly it yourself']],
    x: 'Signs of VMCA: full rudder, heading change towards the dead engine, roll towards the dead engine. With wings level they come at a higher speed.',
    q: { q: 'Speed drops while the live engine stays at full power. The rudder needed', a: ['increases', 'decreases', 'stays the same', 'changes sign'], c: 0, why: 'Less dynamic pressure means less force per degree of rudder, so more deflection is needed.' } },
  { t: 'Below VMCA', s: 'What happens if you hold on',
    set: { scn: 'slow', tech: 'hold', view: 'behind', show: 'mom' }, labels: [],
    b: `<p>The pilot keeps full power and keeps pulling. Full rudder no longer holds the nose:</p>
<ul><li>The nose <b>yaws</b> to the dead engine, although the pedal is at the stop.</li><li>Sideslip <b>rolls</b> the aircraft over the dead engine.</li><li>If the wing stalls at the same moment, it can enter a <b>spin</b>.</li></ul>
<p>Close to the ground there is no height to recover.</p>`,
    acts: [['scn:slow,hold,0', 'Hold on'], ['scn:slow,ok,0', 'Recover in time'], ['slow:0.5', 'Slow motion'], ['view:top', 'From above']],
    x: 'Below VMCA with high asymmetric thrust: loss of directional control, then roll towards the dead engine. Ailerons cannot stop it, down aileron can even stall that wing.',
    q: { q: 'Below VMCA at full power the aircraft', a: ['yaws and rolls towards the dead engine', 'yaws towards the live engine', 'only descends', 'pitches up and recovers alone'], c: 0, why: 'The thrust moment is larger than the full rudder moment, and the sideslip produces the roll.' } },
  { t: 'Getting control back', s: 'Thrust back, nose down',
    set: { scn: 'slow', view: 'behind', show: 'mom' }, labels: [],
    b: `<p>Two things restore control, best done together:</p>
<ul><li><b>Reduce thrust</b> on the live engine: the cause of the yaw goes away at once.</li><li><b>Lower the nose</b>: the speed rises and the rudder becomes effective again.</li><li>Above VMCA, with rudder and bank: <b>slowly</b> back to full power.</li></ul>
<p>It feels wrong to take away your only thrust. But without control it is worth nothing.</p>`,
    acts: [['scn:slow,ok,0', 'Thrust and nose'], ['scn:slow,nose,0', 'Nose down only'], ['scn:slow,hold,0', 'No recovery'], ['hand:slow', 'Try it yourself']],
    x: 'Recovery from VMCA: reduce power on the live engine as needed and lower the nose. Regain speed, then restore power gradually with rudder.',
    q: { q: 'You lose directional control just below VMCA. What is the correct reaction?', a: ['Reduce thrust and lower the nose', 'Add thrust and pull', 'Full aileron against the roll', 'Lower the landing gear'], c: 0, why: 'Less thrust removes the yaw, more speed gives the rudder its force back.' } },
  { t: 'VMCA or stall first?', s: 'High up and heavy',
    set: { scn: 'high', view: 'behind', show: 'mom' }, labels: [],
    b: `<p>The DA42 at 17,000 ft, dead propeller feathered. The live engine gives <b>less power</b>, so VMCA falls. The indicated stall speed stays. Now the <b>stall comes first</b>.</p>
<ul><li>A stall with much asymmetric thrust can lead straight into a spin.</li><li>The A321neo at 85 t also stalls before it reaches VMCA: the stall speed grows with mass.</li></ul>
<p>The red line alone does not protect you. Treat the stall warning exactly like full rudder: thrust back, nose down.</p>`,
    acts: [['scn:high,ok,0', 'DA42, 17,000 ft'], ['scn:slow,ok,0', 'DA42, 4,000 ft'], ['scn:heavy,ok,0', 'A321neo, 85 t']],
    x: 'With altitude VMCA decreases (normally aspirated engines from sea level, turbocharged above the critical altitude). The indicated stall speed stays about constant. Where both meet, the risk of a spin is greatest.',
    q: { q: 'Why can a twin stall before VMCA at high altitude?', a: ['VMCA falls with thrust, the stall speed (IAS) does not', 'The stall speed (IAS) falls faster', 'The rudder gets heavier', 'VMCA rises with altitude'], c: 0, why: 'Less thrust means less yaw, so VMCA falls below the stall speed.' } },

  { g: 'What changes VMCA' },
  { t: 'Thrust and air density', s: 'Cold and low is the hard case',
    set: { bal: 'ac=da42;kt=80;bank=5;x=h;h=0', view: 'top', show: 'mom' }, labels: ['Thrust'],
    b: `<p>Less thrust means less yaw, so a <b>lower VMCA</b>.</p>
<ul><li><b>High altitude</b> or <b>hot</b> air: less thrust, VMCA falls.</li><li><b>Cold, dense air</b> at sea level: most thrust, highest VMCA.</li><li><b>Thrust lever back</b>: VMCA falls at once. That is why it works in the recovery.</li></ul>
<p>The turbo diesels of the DA42 keep their power up to about 10,000 ft in this model. Only above that does VMCA fall.</p>`,
    acts: [['bal:h=0;lv=1', 'Sea level'], ['bal:h=18000;lv=1', '18,000 ft'], ['bal:h=0;lv=0.6', '60 % thrust'], ['tab:vmca', 'See the chart']],
    x: 'VMCA decreases when temperature or pressure altitude increases, because thrust decreases. A take-off with derated thrust may use the lower VMC of that rating, with the assumed temperature method it may not.',
    q: { q: 'How does VMCA change with increasing density altitude?', a: ['It decreases', 'It increases', 'It stays constant in IAS', 'It increases only for jets'], c: 0, why: 'The live engine produces less thrust, so a lower speed is enough to control the yaw.' } },
  { t: 'Centre of gravity', s: 'The arm of the rudder',
    set: { bal: 'ac=da42;kt=80;bank=5;cg=1;x=cg', view: 'top', show: 'mom arm' }, labels: ['Rudder arm'],
    b: `<p>The aircraft rotates about its centre of gravity. The distance from there to the fin is the <b>arm of the rudder</b> (blue bar).</p>
<ul><li>Centre of gravity <b>aft</b>: short arm, less moment, <b>higher VMCA</b>.</li><li>Centre of gravity <b>forward</b>: long arm, <b>lower VMCA</b>.</li></ul>
<p>The thrust arm does not change, because the engines sit to the side. The bar exaggerates the shift.</p>`,
    acts: [['bal:cg=1', 'Aft'], ['bal:cg=0', 'Middle'], ['bal:cg=-1', 'Forward'], ['tab:vmca', 'See the chart']],
    x: 'Aft CG is the most unfavourable position for VMCA, and also for stability. Forward CG lowers VMCA.',
    q: { q: 'Which centre of gravity gives the highest VMCA?', a: ['Aft limit', 'Forward limit', 'Middle', 'It has no effect'], c: 0, why: 'At the aft limit the rudder arm is shortest.' } },
  { t: 'Bank and mass', s: 'Weight only helps when banked',
    set: { bal: 'ac=da42;kt=86;bank=0;x=bank', view: 'behind', show: 'mom wgt slip' }, labels: ['Part of the weight'],
    b: `<p>The side component of the weight is weight times the sine of the bank angle.</p>
<ul><li>From 5° to wings level, VMCA of the DA42 rises from 76 to 86 kt.</li><li>Bank to the <b>dead</b> side: higher still.</li><li>With bank, a <b>heavy</b> aircraft gets more help and has a slightly <b>lower</b> VMCA. With wings level the mass has no effect.</li></ul>
<p>So certification uses the low mass. The margin to the stall, however, shrinks with a high mass.</p>`,
    acts: [['bal:bank=5', '5° live side'], ['bal:bank=0', 'Wings level'], ['bal:bank=-3', '3° dead side'], ['bal:bank=5;m=1550', 'Light, 5°'], ['tab:vmca', 'See the chart']],
    x: 'Published VMCA is only valid with the bank used in certification. Wings level it is higher: 6–10 kt for a light twin, more for large jets. Greater mass lowers VMCA with favourable bank.',
    q: { q: 'You fly at the published VMCA with full thrust and level the wings. What happens?', a: ['Directional control is lost', 'Nothing, it is certified', 'The rudder force falls', 'The aircraft stalls at once'], c: 0, why: 'The real minimum control speed rises above your speed as soon as the bank is gone.' } },
  { t: 'The critical engine', s: 'Both propellers turn clockwise',
    set: { bal: 'ac=da42;kt=80;bank=5;side=0', view: 'top', show: 'mom arm' }, labels: ['Thrust', 'Engines yaw'],
    b: `<p>Seen from behind, both propellers of the DA42 turn <b>clockwise</b>. In a climb the downgoing blade on the right side pulls harder, so the thrust moves to the right on <b>both</b> engines.</p>
<ul><li>Left engine dead: the right one pulls on the <b>longer</b> arm. The <b>left engine is critical</b>.</li><li>Four reasons: <b>P</b>-factor, <b>A</b>ccelerated slipstream, <b>S</b>piralling slipstream, <b>T</b>orque.</li><li>Counter-rotating propellers, and most jets: no critical engine from the propeller effects.</li></ul>`,
    acts: [['bal:side=0', 'Left dead: critical'], ['bal:side=1', 'Right dead'], ['view:behind', 'From behind'], ['bal:ac=a321;kt=120;side=0', 'A321neo: no difference']],
    x: 'Critical engine: the one whose failure most adversely affects performance or handling. Two clockwise propellers: the left. For jets crosswind decides: the upwind engine is critical, because the aircraft also yaws into the wind.',
    q: { q: 'Both propellers turn clockwise seen from behind. Which engine is critical?', a: ['The left', 'The right', 'Neither', 'The one with less fuel'], c: 0, why: 'The live right engine then has the longer thrust arm.' } },
  { t: 'Windmill or feather', s: 'Drag of the dead propeller',
    set: { scn: 'feath', view: 'ahead', show: 'mom' }, labels: ['Drag'],
    b: `<p>The air drives the dead propeller round: it <b>windmills</b>. It takes energy from the air and causes a lot of drag, on the worst side.</p>
<ul><li><b>Feathering</b> turns the blades edge-on to the wind. The propeller stops.</li><li>Less drag: less yaw, <b>lower VMCA</b>, much better climb.</li><li>In this model the climb rises from about 150 to almost 400 ft/min.</li></ul>`,
    acts: [['scn:feath,ok,0', 'Feather it'], ['scn:feath,none,0', 'Leave it windmilling'], ['view:tail', 'From the tail'], ['view:top', 'From above']],
    x: 'Drag from high to low: windmilling in fine pitch, stationary in fine pitch, feathered. With autofeather, VMCA is determined with the propeller feathered. Without it, windmilling.',
    q: { q: 'What does feathering the dead propeller do to VMCA?', a: ['It lowers it', 'It raises it', 'It has no effect', 'It makes the other engine critical'], c: 0, why: 'Less drag on the dead side means a smaller yawing moment.' } },
  { t: 'Higher or lower?', s: 'The whole list',
    set: { bal: 'ac=da42;kt=90;bank=5;x=bank', view: 'top', show: 'mom' }, labels: [],
    b: `<p>Two groups to remember:</p>
<ul><li><b>Raises VMCA</b>: more thrust, dense air, aft centre of gravity, wings level or bank to the dead engine, windmilling propeller, failure of the critical engine.</li><li><b>Lowers VMCA</b>: less thrust, high or hot, forward centre of gravity, bank to the live engine, feathered propeller.</li></ul>
<p>In the menu under Practice you can test yourself. The picture then shows the answer.</p>`,
    acts: [['bal:h=0;cg=1;bank=0;feath=0;lv=1', 'Everything bad'], ['bal:h=0;cg=-1;bank=5;feath=1;lv=1', 'Everything good'], ['tab:vmca', 'Use the sliders'], ['tab:practice', 'Practise']],
    x: 'Rule: anything that increases the yaw or weakens the rudder raises VMCA. Anything that reduces the yaw or strengthens the rudder lowers it.',
    q: { q: 'Which combination gives the highest VMCA?', a: ['Sea level, cold, aft CG', 'High altitude, hot, forward CG', 'Sea level, hot, forward CG', 'High altitude, cold, forward CG'], c: 0, why: 'Dense air gives the most thrust, and the aft CG gives the shortest rudder arm.' } },

  { g: 'On the ground and on approach' },
  { t: 'VMCG', s: 'On the runway, with rudder only',
    set: { scn: 'gnd', view: 'behind', show: 'mom' }, labels: ['30 ft limit'],
    b: `<p>During the take-off roll the wings cannot be banked. <b>VMCG</b> is the lowest speed at which the <b>rudder alone</b> keeps the aircraft within <b>30 ft (9.1 m)</b> of the centreline (yellow lines).</p>
<ul><li>Nosewheel steering does <b>not</b> count, because it may not grip on a wet runway.</li><li>Below VMCG only one thing helps: <b>thrust off</b>.</li><li>So V<sub>1</sub> must never be lower than VMCG.</li></ul>`,
    acts: [['scn:gnd,ok,0', 'Failure at 124 kt'], ['scn:gnd,lo,0', 'At 90 kt, thrust stays'], ['scn:gnd,stop,0', 'At 90 kt, rejected'], ['hand:gnd', 'Try it yourself']],
    x: 'VMCG: primary aerodynamic controls only, no nosewheel steering, deviation ≤ 30 ft. VEF ≥ VMCG, therefore V1 > VMCG. Crosswind from the live engine side reduces the deviation in reality, the opposite increases it.',
    q: { q: 'Which control may be used to determine VMCG?', a: ['Rudder only', 'Rudder and nosewheel steering', 'Differential brakes', 'Rudder and 5° bank'], c: 0, why: 'Only the primary aerodynamic controls count. The nosewheel could lose its grip.' } },
  { t: 'VMCL and go-around', s: 'From low thrust to full thrust',
    set: { scn: 'ga', view: 'behind', show: 'mom' }, labels: [],
    b: `<p>Approach on one engine. For the go-around the thrust goes from low to <b>TOGA</b>, and the yaw comes with it. Rudder must go in <b>together with the thrust</b>.</p>
<ul><li><b>VMCL</b>: minimum control speed in the <b>landing</b> configuration, with go-around thrust. 5° of bank is allowed, and 20° of roll must be possible within 5 s.</li><li><b>VMCL-2</b>: for three or four engines, when a second one fails on approach.</li><li>V<sub>REF</sub> may not be lower than VMCL.</li></ul>`,
    acts: [['scn:ga,ok,0', 'With rudder'], ['scn:ga,none,0', 'Rudder too late'], ['scn:ga,slow,0', 'Below VMCL'], ['view:top', 'From above']],
    x: 'VMCL applies in approach and landing configuration. VREF is not less than the greater of 1.23 VSR0 and VMCL. VMCL-2 exists only for aeroplanes with three or more engines.',
    q: { q: 'For which aircraft is VMCL-2 determined?', a: ['Those with three or more engines', 'All twins', 'Only propeller aircraft', 'Single-engine aircraft'], c: 0, why: 'VMCL-2 assumes that one critical engine is already out and a second one fails.' } },
  { t: 'Speeds that rest on VMC', s: 'V₁, VR, V₂ and the blue line',
    set: { scn: 'to', view: 'behind', show: 'mom' }, labels: [],
    b: `<p>You never plan to fly at VMCA. The take-off speeds keep a margin:</p>
<ul><li><b>V<sub>EF</sub></b> not below VMCG, so V<sub>1</sub> above it.</li><li><b>V<sub>R</sub></b> at least <b>1.05 VMCA</b>.</li><li><b>V<sub>2min</sub></b> at least <b>1.10 VMCA</b>, and at least 1.13 V<sub>SR</sub>.</li><li>Light twins: <b>VYSE</b>, the blue line. Best climb on one engine. DA42: 85 kt.</li></ul>
<p>At low mass the VMC values decide, at high mass the stall speed.</p>`,
    acts: [['scn:to,ok,0', 'A321neo at V₂'], ['scn:tod,ok,0', 'DA42 at the blue line'], ['view:seat', "Captain's seat"], ['view:top', 'From above']],
    x: 'CS 25.107: VEF ≥ VMCG, VR ≥ 1.05 VMC, V2MIN ≥ 1.10 VMC and ≥ 1.13 VSR for twin jets. Red radial line = VMCA, blue radial line = VYSE.',
    q: { q: 'By how much must V₂ exceed VMCA at least?', a: ['10 %', '5 %', '13 %', '20 %'], c: 0, why: 'V₂ ≥ 1.10 VMCA. 1.05 applies to VR, 1.13 to the stall speed VSR.' } },

  { g: 'Engine failure after take-off' },
  { t: 'The A321neo after V₁', s: 'Rudder, pitch, gear',
    set: { scn: 'to', view: 'behind', show: 'mom' }, labels: [],
    b: `<p>The left engine fails just after lift-off. The pilots fly first:</p>
<ul><li><b>Rudder</b> towards the live engine until the yaw stops.</li><li><b>Pitch</b> so that V<sub>2</sub> stays. A little bank to the live engine.</li><li>Positive climb: <b>gear up</b>.</li><li>No hurry with the checklist: first a safe path.</li></ul>
<p>Normal law helps to hold the bank. But without rudder the aircraft slips, turns away and stops climbing. Fly-by-wire does not replace the foot.</p>`,
    acts: [['scn:to,ok,0', 'By the book'], ['scn:to,none,0', 'Rudder too late'], ['view:seat', "Captain's seat"], ['view:top', 'From above']],
    x: 'After V1 the take-off continues. Maintain V2 to V2 + 10, gear up with positive climb, no thrust change needed below 400 ft. Turns usually with at most 15° of bank.',
    q: { q: 'An engine fails just after lift-off. What is the first action?', a: ['Control the yaw with rudder', 'Shut down the engine', 'Read the checklist', 'Retract the flaps'], c: 0, why: 'Fly the aircraft first: yaw, attitude and speed. Everything else follows at a safe height.' } },
  { t: 'The DA42 after lift-off', s: 'Half the power, a fifth of the climb',
    set: { scn: 'tod', view: 'behind', show: 'mom' }, labels: ['Drag'],
    b: `<p>Half the engines are gone, but <b>80–90 %</b> of the climb. Climb needs <b>excess</b> power, and almost all of it came from the second engine.</p>
<ul><li>Rudder, 3–5° bank, <b>nose down to the blue line</b>.</li><li>Power full, gear up.</li><li><b>Identify, verify, feather</b>.</li><li>No climb possible? Then hold the blue line and land ahead. Never pull towards VMCA.</li></ul>`,
    acts: [['scn:tod,ok,0', 'By the book'], ['scn:tod,slow,0', 'Speed falls'], ['scn:tod,none,0', 'No rudder'], ['view:top', 'From above']],
    x: 'Light twins lose about 80–90 % of their climb rate with one engine out. Speed has priority: VYSE. Order: control, power, drag (gear, flaps), identify, verify, feather.',
    q: { q: 'A twin loses one engine. About how much of its climb rate is lost?', a: ['80–90 %', '50 %', '20 %', '10 %'], c: 0, why: 'Climb depends on the excess power. After the power for level flight is taken away, little remains.' } },
  { t: 'Your turn', s: 'You do not know which engine',
    set: { hand: 'tod', view: 'behind', show: 'mom' }, labels: [],
    b: `<p>The take-off is flown for you. Then one engine fails, <b>left or right by chance</b>, and you have control.</p>
<ul><li><b>Pedals</b>: drag the bar or hold A and D. They stay where you put them.</li><li><b>Stick</b>: drag it or use the arrow keys (down pulls).</li><li><b>Thrust</b>: lever, or W and S.</li></ul>
<p>The coach at the top left tells you the next step. At the end you see what was good.</p>`,
    acts: [['hand:tod', 'DA42 after lift-off'], ['hand:to', 'A321neo after lift-off'], ['hand:gnd', 'On the runway'], ['hand:ga', 'Go-around']],
    x: 'Priority in every engine failure: aviate, navigate, communicate. Control the yaw, hold the speed, then identify the engine.',
    q: { q: 'After an engine failure in a light twin the aircraft does not climb at the blue line. What do you do?', a: ['Hold the blue line and accept the descent', 'Pull until it climbs', 'Slow down to VMCA', 'Turn steeply back to the runway'], c: 0, why: 'Pulling costs speed and leads towards VMCA and the stall. A controlled descent is survivable.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'vmca', open: setupLesson, act, isActive: lesActive }); }
function setupLesson(k) {
  const s = lessonItems[k].set; S.slow = 1; S.show = s.show || 'mom'; PR.on = false; if (s.view) S.view = s.view;
  if (s.bal) { const o = balStr(s.bal); balStd(o.ac); BS.v = null; balShow(o); } else if (s.hand) hand(s.hand); else demo(s.scn, s.tech, 0); viewsFor(s.view);
}
// Knöpfe: «scn:lage,technik,seite», «bal:bank=0;kt=90», «hand:…» (selbst fliegen), «view:…», «slow:0.5», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(VIEWS().some(x => x[0] === v) ? v : 'behind'); return; } if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; syncUi(); return; }
  if (k === 'bal') balShow(balStr(v)); else if (k === 'hand') hand(v); else { const [a, b, d] = v.split(','); demo(a, b, +d || 0); } viewsFor();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'hand') return userFly() && S.scn === v;
  if (k === 'bal') { const o = balStr(v); return S.mode === 'bal' && Object.keys(o).every(q => q === 'ac' ? BAL.ac === o.ac : Math.abs(BAL[q] - +o[q]) < 1e-3); }
  if (k === 'scn') { const [a, b, d] = v.split(','); return S.mode === 'fly' && S.who === 'demo' && S.scn === a && S.tech === (b || 'ok') && S.side === (+d || 0); } return false;
}
