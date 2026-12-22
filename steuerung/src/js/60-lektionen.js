// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Ansicht und Zustand ein. Werte aus dem Bild: <span data-v="…">.
// Inhalt nach EASA-Lernzielen 081 (Control, Aeroelasticity) und 021 (Flight controls). Lehrwerte gerundet.
const LESSONS = [
  { g: 'Three axes, three controls' },
  { t: 'Roll, pitch and yaw', s: 'Which control turns which axis', set: { place: 'c172', view: 'all', demo: 'roll', arrows: false }, labels: ['Aileron', 'Elevator', 'Rudder'],
    b: `<p>The Cessna 172 has three <b>primary controls</b>. Each one turns the aircraft about one axis through the centre of gravity.</p><ul><li><b>Ailerons</b> roll it about the <b>longitudinal</b> axis.</li><li>The <b>elevator</b> pitches it about the <b>lateral</b> axis.</li><li>The <b>rudder</b> yaws it about the <b>normal</b> (vertical) axis.</li></ul>`,
    acts: [['demo:roll', 'Ailerons'], ['demo:pitch', 'Elevator'], ['demo:yaw', 'Rudder'], ['demo:level', 'Wings level']],
    x: 'Ailerons: roll about the longitudinal axis. Elevator: pitch about the lateral axis. Rudder: yaw about the normal axis. Flaps, slats, spoilers and trim are secondary controls.',
    q: { q: 'The elevator turns the aircraft about the…', a: ['lateral axis', 'longitudinal axis', 'normal axis', 'hinge axis of the wing'], c: 0, why: 'Pitch is the movement about the lateral axis, which runs from wing tip to wing tip.' } },
  { t: 'Yaw makes roll, roll makes yaw', s: 'Secondary effects', set: { place: 'c172', view: 'rear', demo: 'yaw' }, labels: ['Rudder'],
    b: `<p>Only the <b>rudder</b> moves here. The nose yaws, and a moment later the aircraft also <b>rolls the same way</b>: the outer wing is faster, and the dihedral adds to the roll.</p><ul><li>The pilot stops the roll with the ailerons once the rudder is back in the middle.</li><li>It works the other way too: in a bank the aircraft slips to the low side, and the fin then yaws the nose <b>towards the low wing</b>.</li></ul>`,
    acts: [['demo:yaw', 'Rudder only'], ['demo:roll', 'Ailerons only'], ['demo:level', 'Wings level']],
    x: 'Primary effect of rudder: yaw. Secondary effect: roll in the same direction. Primary effect of aileron: roll. Secondary effect: sideslip, then yaw towards the lower wing.',
    q: { q: 'What is the secondary effect of applying left rudder?', a: ['Roll to the left', 'Roll to the right', 'Pitch up', 'Yaw to the right'], c: 0, why: 'The right wing moves faster and meets the air at a larger angle because of the dihedral, so it rises.' } },
  { t: 'More speed, more effect', s: 'Control effectiveness', set: { place: 'c172', view: 'all', demo: 'roll', ckt: 60 }, labels: ['Aileron'],
    b: `<p>The force on a control surface grows with the <b>square of the speed</b>. At 60 knots the controls feel soft and the aircraft answers slowly.</p><ul><li>Roll rate with full aileron: <b><span data-v="pm"></span></b>. Compare 60 and 120 knots.</li><li>In a propeller aircraft the <b>slipstream</b> blows over the tail. Elevator and rudder stay effective at low speed with power on. The ailerons sit outside the slipstream.</li></ul>`,
    acts: [['ckt:60', '60 kt'], ['ckt:90', '90 kt'], ['ckt:120', '120 kt']],
    x: 'Control force and control effect depend on dynamic pressure (½ρV²). With power, slipstream keeps rudder and elevator effective at low speed, but not the ailerons.',
    q: { q: 'At low speed with high power in a single-engine propeller aircraft, which controls stay the most effective?', a: ['Rudder and elevator', 'Ailerons', 'Ailerons and rudder', 'None of them'], c: 0, why: 'They sit in the slipstream of the propeller. The ailerons are too far outboard.' } },
  { g: 'Ailerons and adverse yaw' },
  { t: 'Adverse yaw', s: 'The nose swings the wrong way', set: { place: 'c172', view: 'top', demo: 'roll', type: 'equal', ckt: 65 }, labels: ['More drag', 'Aileron'],
    b: `<p>Here both ailerons move by the same angle. Watch the nose as the aircraft rolls: it first swings <b>away from the turn</b>. This is <b>adverse yaw</b>.</p><ul><li>The <b>down-going aileron</b> makes more lift, and so more <b>induced drag</b>. It sits on the wing that goes up.</li><li>This drag pulls the outer wing back. Nose now: <b><span data-v="yaw"></span></b>.</li><li>It is worst at <b>low speed</b>, where the lift coefficient is high.</li></ul>`,
    acts: [['ckt:65', '65 kt'], ['ckt:110', '110 kt'], ['type:equal', 'Equal ailerons'], ['type:diff', 'Differential ailerons']],
    x: 'Adverse yaw: rolling into a turn, the nose yaws away from it. Cause: more induced drag on the up-going wing (down-going aileron). Strongest at low speed and high angle of attack.',
    q: { q: 'Rolling to the right, adverse yaw turns the nose to the…', a: ['left, because the left wing has more induced drag', 'right, because the right wing has more induced drag', 'left, because the left wing has less lift', 'right, because of the rudder'], c: 0, why: 'The left aileron goes down, lift and induced drag of the left wing increase, and it is held back.' } },
  { t: 'Differential and Frise ailerons', s: 'Two cures built into the wing', set: { place: 'c172', view: 'rear', demo: 'roll', type: 'diff', ckt: 65 }, labels: ['Aileron', 'More drag'],
    b: `<p>With <b>differential ailerons</b> the up-going aileron moves further than the down-going one. On the Cessna 172 it is 20° up and only 15° down.</p><ul><li>Less aileron down means less extra induced drag on the rising wing.</li><li>A <b>Frise aileron</b> has a sharp nose that sticks out below the wing when the aileron goes <b>up</b>. That adds drag on the <b>down-going wing</b>.</li><li>Watch how much less the nose swings: <b><span data-v="yaw"></span></b>.</li></ul>`,
    acts: [['type:equal', 'Equal'], ['type:diff', 'Differential'], ['type:frise', 'Frise nose added'], ['view:ail', 'Look at the aileron']],
    x: 'Against adverse yaw: differential ailerons, Frise ailerons, roll spoilers and aileron-rudder coupling. All of them balance the drag of the two wings.',
    q: { q: 'With differential ailerons, …', a: ['the up-going aileron moves further than the down-going one', 'the down-going aileron moves further than the up-going one', 'both ailerons move up together', 'only one aileron moves'], c: 0, why: 'This limits the extra induced drag of the down-going aileron.' } },
  { t: 'Feet help: coordinated rolling', s: 'Rudder against adverse yaw', set: { place: 'c172', view: 'rear', demo: 'roll', type: 'equal', ckt: 65, co: true }, labels: ['Rudder', 'Aileron'],
    b: `<p>The pilot can cancel adverse yaw with <b>rudder in the direction of the roll</b>. Now the rudder moves together with the ailerons, and the ball stays in the middle.</p><ul><li>Rolling right: some <b>right rudder</b>. When the roll stops, the feet come back.</li><li>Take the rudder away and look at the ball at the top right.</li></ul>`,
    acts: [['co:1', 'With rudder'], ['co:0', 'Without rudder'], ['type:diff', 'Differential ailerons'], ['type:equal', 'Equal ailerons']],
    x: 'Use rudder in the same direction as the aileron to stay coordinated. Ball out to the right: press right rudder («step on the ball»).',
    q: { q: 'You roll to the left and the ball moves to the left. What do you do?', a: ['Apply left rudder', 'Apply right rudder', 'Apply more left aileron only', 'Push the control wheel forward'], c: 0, why: 'The aircraft slips to the left. Step on the ball: left rudder.' } },
  { g: 'Stick force' },
  { t: 'Hinge moment', s: 'The air pushes back', set: { place: 'bench', view: 'all', kind: 'plain', el: 10, kt: 100 }, labels: ['Hinge', 'Elevator'],
    b: `<p>This is a tail section in a wind tunnel. The stick holds the elevator up, and the air pushes it back towards neutral. Force times distance from the hinge is the <b>hinge moment</b>.</p><ul><li>The <b>orange arrows</b> show the pressure that the pilot must hold against. Stick force now: <b><span data-v="P"></span></b>.</li><li>Twice the speed means <b>four times</b> the force.</li><li>A larger deflection also needs more force.</li></ul>`,
    acts: [['kt:60', '60 kt'], ['kt:120', '120 kt'], ['el:5', 'Elevator 5°'], ['el:15', 'Elevator 15°']],
    x: 'Hinge moment = force on the surface × distance from the hinge. It grows with V², with the size of the surface and with the deflection.',
    q: { q: 'The speed doubles and the elevator stays at the same angle. With a simple manual control, the stick force becomes…', a: ['four times as large', 'twice as large', 'half as large', 'the same'], c: 0, why: 'The hinge moment is proportional to the dynamic pressure, so to V².' } },
  { t: 'Inset hinge and horn', s: 'Aerodynamic balance', set: { place: 'bench', view: 'sec', kind: 'inset', el: 10, kt: 100, back: 0.14 }, labels: ['Hinge', 'Helps the pilot', 'Horn'],
    b: `<p><b>Aerodynamic balance</b> uses the air to help the pilot. With an <b>inset hinge</b>, part of the surface sits <b>ahead of the hinge</b>. The air pushes this part the other way: <b>green arrows</b>.</p><ul><li>Stick force: <b><span data-v="P"></span></b>. The plain surface needs <b><span data-v="P0"></span></b>.</li><li>A <b>horn</b> does the same with a piece at the tip.</li><li>Move the hinge too far back and the surface is <b>overbalanced</b>. The air then pulls it further over, and the stick runs away.</li></ul>`,
    acts: [['kind:plain', 'Plain'], ['kind:inset', 'Inset hinge'], ['kind:horn', 'Horn'], ['back:0.25', 'Hinge too far back']],
    x: 'Aerodynamic balance (inset hinge, horn, internal balance, balance tab) reduces the stick force. It must not be mixed up with mass balance, which prevents flutter. Overbalance reverses the stick force.',
    q: { q: 'What is the purpose of a horn balance?', a: ['To reduce the control force', 'To prevent icing', 'To increase the stall speed', 'To trim the aircraft'], c: 0, why: 'The horn lies ahead of the hinge line, so the air on it helps to move the surface.' } },
  { t: 'Internal balance', s: 'A panel hidden in the wing', set: { place: 'bench', view: 'sec', kind: 'internal', el: 12, kt: 100 }, labels: ['Balance panel', 'Hinge'],
    b: `<p>The balance can also be hidden inside. The elevator carries a <b>panel</b> that reaches forward into a sealed chamber. The gaps at the hinge let in the pressure from above and below.</p><ul><li>With the elevator up, the pressure is higher above. It pushes the panel <b>down</b>, and that turns the elevator further <b>up</b>.</li><li>Nothing sticks out into the airflow, so there is little extra drag. The Boeing 737 uses such balance panels.</li><li>Stick force: <b><span data-v="P"></span></b> instead of <b><span data-v="P0"></span></b>.</li></ul>`,
    acts: [['kind:internal', 'With the panel'], ['kind:plain', 'Without'], ['el:-12', 'Elevator down'], ['el:12', 'Elevator up']],
    x: 'Internal balance: pressure difference between the upper and lower gap acts on a panel ahead of the hinge. It lowers the control force without disturbing the airflow outside.',
    q: { q: 'The internal balance works with…', a: ['the pressure difference on a panel ahead of the hinge', 'a lead weight in the nose of the surface', 'a spring at the control column', 'hydraulic pressure'], c: 0, why: 'The vents at the hinge line carry the outside pressures into the chamber above and below the panel.' } },
  { g: 'Tabs' },
  { t: 'Balance tab', s: 'Moves the other way and helps', set: { place: 'bench', view: 'sec', kind: 'balance', el: 10, kt: 100 }, labels: ['Tab', 'Link'],
    b: `<p>A <b>balance tab</b> is linked to the fixed tail. When the elevator goes up, the rod pushes the tab <b>down</b>. The small tab has a long arm to the hinge, so it helps a lot.</p><ul><li>Stick force: <b><span data-v="P"></span></b>. The plain surface needs <b><span data-v="P0"></span></b>.</li><li>The price: the tab works against the elevator, so the surface is slightly <b>less effective</b>.</li></ul>`,
    acts: [['el:12', 'Pull'], ['el:-12', 'Push'], ['kind:plain', 'Without tab'], ['kind:balance', 'Balance tab']],
    x: 'Balance tab: moves in the opposite direction to the control surface, reduces the stick force and slightly reduces the effectiveness.',
    q: { q: 'The elevator moves up. A balance tab moves…', a: ['down', 'up', 'not at all', 'first up, then down'], c: 0, why: 'It is linked so that it always moves opposite to the surface and helps to deflect it.' } },
  { t: 'Anti-balance tab', s: 'More force on purpose', set: { place: 'bench', view: 'sec', kind: 'anti', el: 8, kt: 100 }, labels: ['Tab', 'Link'],
    b: `<p>Now the rod is fixed on the other side of the tab. The tab moves the <b>same way</b> as the elevator, only further. The stick gets <b>heavier</b>.</p><ul><li>Stick force: <b><span data-v="P"></span></b> instead of <b><span data-v="P0"></span></b>.</li><li>This helps where the controls would be too light, for example on an all-moving tail (<b>stabilator</b>) like that of the Piper PA-28.</li><li>The surface also becomes a little more effective.</li></ul>`,
    acts: [['kind:anti', 'Anti-balance tab'], ['kind:balance', 'Balance tab'], ['kind:plain', 'Without tab'], ['el:8', 'Elevator 8°']],
    x: 'Anti-balance (anti-servo) tab: moves in the same direction as the surface, increases the stick force and the effectiveness. Typical for stabilators.',
    q: { q: 'Which tab increases the stick force?', a: ['Anti-balance tab', 'Balance tab', 'Servo tab', 'Spring tab'], c: 0, why: 'It moves in the same direction as the control surface, so the air pushes back harder.' } },
  { t: 'Servo tab', s: 'The pilot moves only the tab', set: { place: 'bench', view: 'sec', kind: 'servo', el: 14, kt: 100 }, labels: ['Tab', 'Free lever'],
    b: `<p>With a <b>servo tab</b> the stick is connected <b>only to the tab</b>. The elevator hangs free. Pull: the tab goes <b>down</b>, and the air lifts the whole elevator <b>up</b>.</p><ul><li>Stick force: only <b><span data-v="P"></span></b>. This is how large aircraft could be flown without hydraulics.</li><li>At <b>low speed</b> the air is weak and the controls feel sloppy. On the ground, the elevators do not follow the stick.</li><li>The DC-9 and MD-80 elevators work with control tabs.</li></ul>`,
    acts: [['el:14', 'Pull'], ['el:-14', 'Push'], ['kt:60', '60 kt'], ['kt:120', '120 kt']],
    x: 'Servo tab: the pilot moves the tab, the tab moves the surface. Tab and surface move in opposite directions. Weak point: poor control at low speed.',
    q: { q: 'An elevator has a servo tab. The pilot pulls. What happens first?', a: ['The tab moves down', 'The elevator moves up', 'The tab moves up', 'The stabiliser moves'], c: 0, why: 'The stick is connected only to the tab. Its lift then pushes the elevator up.' } },
  { t: 'Spring tab', s: 'Helps only when it gets heavy', set: { place: 'bench', view: 'sec', kind: 'spring', el: 10, kt: 60 }, labels: ['Tab', 'Springs'],
    b: `<p>A <b>spring tab</b> is a mix. The stick pulls the elevator through <b>springs</b>. When the force is small, the springs stay stiff and the tab does not move.</p><ul><li>When the force grows, the springs give way and the <b>tab moves</b>. Tab now: <b><span data-v="tab"></span></b>.</li><li>So the tab helps more and more as the <b>speed</b> rises. Stick force: <b><span data-v="P"></span></b>, plain surface: <b><span data-v="P0"></span></b>.</li></ul>`,
    acts: [['kt:60', '60 kt'], ['kt:100', '100 kt'], ['kt:140', '140 kt'], ['kind:plain', 'Without tab'], ['kind:spring', 'Spring tab']],
    x: 'Spring tab: a servo or balance tab with a spring. Its help increases with speed, and at low speed it stays in line with the surface.',
    q: { q: 'When does a spring tab help the most?', a: ['At high speed', 'At low speed', 'On the ground', 'At any speed equally'], c: 0, why: 'The spring only gives way when the control force is high, and that happens at high speed.' } },
  { g: 'Trimming' },
  { t: 'Trim tab', s: 'Taking the force to zero', set: { place: 'bench', view: 'sec', kind: 'trim', el: 10, kt: 100, tab: 0 }, labels: ['Tab', 'Screw jack'],
    b: `<p>Holding <b><span data-v="P"></span></b> for a whole flight would be tiring. The <b>trim wheel</b> turns a screw jack that sets the tab. To hold the elevator <b>up</b>, the tab must go <b>down</b>.</p><ul><li>Trim nose up until the stick force is <b>zero</b>. Now the elevator stays up by itself.</li><li>Trim too far and the stick pulls the other way.</li><li>Trimmed for one speed, it is right for this speed only.</li></ul>`,
    acts: [['ta:0', 'Tab neutral'], ['ta:5', 'Trim nose up, a bit'], ['tabz', 'Trim to zero'], ['ta:18', 'Trim too far']],
    x: 'Trim reduces the control force to zero. Nose-up trim: trim tab down, elevator up. The trim tab moves opposite to the elevator position that it holds.',
    q: { q: 'The aircraft is trimmed nose up with an elevator trim tab. Where is the tab?', a: ['Deflected down', 'Deflected up', 'In line with the elevator', 'It depends on the speed'], c: 0, why: 'The tab goes down, its lift holds the elevator up, the tail is pushed down and the nose goes up.' } },
  { t: 'Trim tab on the Cessna 172', s: 'One tab on the right elevator', set: { place: 'c172', view: 'tab', demo: '', trim: 0.78, e: 0.35, ckt: 80 }, labels: ['Trim tab', 'Elevator'],
    b: `<p>The Cessna 172 has one trim tab, on the <b>right elevator</b>. It is worked by the trim wheel in the cockpit.</p><ul><li>Slow flight needs elevator <b>up</b>, so the tab is <b>down</b>.</li><li>Fast flight needs elevator <b>down</b>, so the tab is <b>up</b>.</li><li>Stick force now: <b><span data-v="cP"></span></b>.</li></ul>`,
    acts: [['ct:slow', 'Slow, trimmed'], ['ct:off', 'Slow, not trimmed'], ['ct:fast', 'Fast, trimmed']],
    x: 'When you accelerate after trimming, the nose wants to rise and you need nose-down trim. A trim tab jammed nose up needs a constant push on the control wheel at higher speed.',
    q: { q: 'You are trimmed at 80 knots and accelerate to 110 knots. To stay level without force you must…', a: ['trim nose down', 'trim nose up', 'leave the trim alone', 'extend the flaps'], c: 0, why: 'More speed gives more lift and a nose-up tendency, so less up elevator is needed.' } },
  { t: 'Trimming the whole stabiliser', s: 'How the Boeing 747 does it', set: { place: 'jet', view: 'tail', jm: 'tail', tail: 'stab' }, labels: ['Stabiliser', 'Elevator'],
    b: `<p>Airliners fly over a wide range of speed and centre of gravity. Instead of a tab they move the <b>whole horizontal stabiliser</b>. Its <b>leading edge goes down</b> for nose-up trim.</p><ul><li>After trimming, the <b>elevator is in line</b> with the stabiliser: full travel is left in both directions and the drag is low.</li><li>With elevator alone, part of the travel is already used up.</li><li>A <b>forward</b> centre of gravity needs more nose-up trim. A wrong setting at take-off can be dangerous.</li></ul>`,
    acts: [['tail:stab', 'Stabiliser trimmed'], ['tail:elev', 'Elevator only'], ['tail:both', 'Trimmed and pulling']],
    x: 'Trimmable horizontal stabiliser: more powerful than a tab, less trim drag, full elevator travel remains. Nose-up trim moves the leading edge of the stabiliser down.',
    q: { q: 'What is an advantage of a trimmable stabiliser over a trim tab?', a: ['The full elevator travel stays available', 'It is lighter', 'It needs no actuator', 'It works only on the ground'], c: 0, why: 'After trimming, the elevator is again in line with the stabiliser.' } },
  { t: 'Powered controls', s: 'Hydraulics and artificial feel', set: { place: 'bench', view: 'all', kind: 'power', el: 10, kt: 100 }, labels: ['Hydraulic actuator', 'Artificial feel'],
    b: `<p>On a jet the hinge moments are too large for a pilot. A <b>hydraulic actuator</b> moves the surface, and the stick only opens its valve. The control is <b>irreversible</b>: the air cannot move the stick.</p><ul><li>So the pilot would feel nothing. An <b>artificial feel unit</b> makes the force, with a spring and with the dynamic pressure from a pitot tube (<b>q-feel</b>).</li><li>Stick force: <b><span data-v="P"></span></b>. By hand it would be <b><span data-v="P0"></span></b>.</li><li>Trimming shifts the neutral point of the feel unit. Trim tabs make no sense here.</li></ul>`,
    acts: [['kind:power', 'Powered'], ['kind:plain', 'By hand'], ['kt:60', '60 kt'], ['kt:140', '140 kt']],
    x: 'Fully powered controls are irreversible and need artificial feel. A q-feel system makes the stick heavier with speed and protects the structure from too much deflection.',
    q: { q: 'Why does an aircraft with irreversible powered controls need artificial feel?', a: ['The air loads are not felt at the stick', 'The actuators are too slow', 'The controls are too heavy', 'To prevent flutter'], c: 0, why: 'The actuator takes all the hinge moment. Without feel, the pilot could overstress the aircraft.' } },
  { g: 'Aeroelasticity: when the wing bends back' },
  { t: 'Aileron reversal', s: 'The wing twists and cancels the roll', set: { place: 'jet', view: 'rear', jm: 'roll', jkt: 200, lock: 'off', spo: false, inn: false }, labels: ['Outboard aileron', 'Lost by twist'],
    b: `<p>We let the Boeing 747 roll with its <b>outboard ailerons only</b>. An aileron that goes down pushes its trailing edge up. The long, soft wing <b>twists nose down</b> and loses lift.</p><ul><li>Yellow arrow: lift from the aileron. Red arrow: lift <b>lost by the twist</b>. It grows faster than the speed.</li><li>Aileron effect left: <b><span data-v="eta"></span></b>.</li><li>At the <b>reversal speed</b> both are equal and nothing happens. Faster still, the aircraft rolls the <b>wrong way</b>.</li></ul>`,
    acts: [['jkt:200', '200 kt'], ['jkt:320', '320 kt'], ['jkt:400', 'Reversal speed'], ['jkt:450', 'Above it']],
    x: 'Aileron reversal: at high dynamic pressure the down-going aileron twists the wing to a lower angle of attack. Above the reversal speed the aircraft rolls opposite to the command. A stiffer wing raises this speed.',
    q: { q: 'Aileron reversal at high speed is caused by…', a: ['twisting of the wing', 'stall of the wing tip', 'loss of hydraulic pressure', 'adverse yaw'], c: 0, why: 'The aileron twists the flexible wing in the opposite sense, and this cancels its own effect.' } },
  { t: 'Inboard ailerons and spoilers', s: 'How airliners roll at high speed', set: { place: 'jet', view: 'rear', jm: 'roll', jkt: 340, lock: 'auto', spo: true, inn: true }, labels: ['Outboard aileron', 'Inboard aileron', 'Spoilers'],
    b: `<p>The cure on the Boeing 747: at high speed the <b>outboard ailerons are locked</b> in neutral. The <b>inboard ailerons</b> sit where the wing is stiff, and the <b>spoilers</b> on the down-going wing help.</p><ul><li>At low speed the outboard ailerons join in, because then the controls are weak.</li><li>Roll rate with full control: <b><span data-v="jpm"></span></b>. Outboard ailerons: <b><span data-v="lock"></span></b>.</li><li>Roll spoilers cut lift on the down-going wing. Their drag also works <b>against adverse yaw</b>.</li></ul>`,
    acts: [['jkt:180', '180 kt'], ['jkt:340', '340 kt'], ['spo:0', 'No spoilers'], ['spo:1', 'With spoilers']],
    x: 'High speed: inboard ailerons and roll spoilers. Low speed: outboard ailerons as well. The outboard ailerons are locked out to avoid wing twist and aileron reversal.',
    q: { q: 'On a large jet with inboard and outboard ailerons, which ones work in high-speed cruise?', a: ['Only the inboard ailerons', 'Only the outboard ailerons', 'Both pairs', 'None, only the rudder'], c: 0, why: 'The outboard ailerons would twist the thin outer wing.' } },
  { t: 'Divergence', s: 'Twist that feeds itself', set: { place: 'c172', view: 'div', cm: 'div', dkt: 160 }, labels: ['Lift at 25 %', 'Twist axis'],
    b: `<p>The lift acts at about 25 % of the chord, <b>ahead</b> of the axis about which the wing twists. So lift twists the nose <b>up</b>, which makes more lift, which twists it more.</p><ul><li>The stiffness of the wing pushes back. Twist now: <b><span data-v="tw"></span></b>.</li><li>At the <b>divergence speed</b> the wing loses: it twists off without any oscillation. For this wing we use 420 knots, far above anything a Cessna can reach.</li><li>Swept-back wings are safe: bending up turns their tips <b>nose down</b>. Forward sweep makes it worse.</li></ul>`,
    acts: [['dkt:120', '120 kt'], ['dkt:300', '300 kt'], ['dkt:380', '380 kt'], ['dkt:410', '410 kt']],
    x: 'Divergence is static: no oscillation. Lift ahead of the elastic axis twists the wing up. Sweepback raises the divergence speed, forward sweep lowers it.',
    q: { q: 'How does divergence differ from flutter?', a: ['It is a steady twist without oscillation', 'It is a vibration of the ailerons', 'It happens only at low speed', 'It happens only in icing'], c: 0, why: 'Divergence is a static problem, flutter is a dynamic one.' } },
  { g: 'Flutter' },
  { t: 'What is flutter?', s: 'Bending and twisting feed each other', set: { place: 'jet', view: 'wing', jm: 'flut', wkt: 500, stiff: 0.5 }, labels: ['Lift'],
    b: `<p>A wing can bend and it can twist. In <b>flutter</b> both happen together, out of step. Watch the tip: as it moves <b>up</b>, it is twisted <b>nose up</b>, so the lift pushes it on.</p><ul><li>The wing takes <b>energy from the airflow</b> on every swing. The oscillation grows by itself.</li><li>A real 747 does not do this. Here we gave the wing only <b>half its stiffness against twist</b>. The movement is slowed down.</li><li>Real flutter can destroy a wing within <b>seconds</b>.</li></ul>`,
    acts: [['wkt:300', '300 kt: dies out'], ['wkt:500', '500 kt: flutter'], ['stiff:1', 'Full stiffness'], ['stiff:0.5', 'Half stiffness'], ['kick', 'Tap the wing']],
    x: 'Flutter is a self-excited, rapidly growing oscillation of the structure. Bending and torsion couple, and the energy comes from the airflow. It needs no gust to keep going.',
    q: { q: 'Where does the energy for flutter come from?', a: ['From the airflow', 'From the engines only', 'From the hydraulic system', 'From the pilot moving the stick'], c: 0, why: 'Bending and twisting are out of step, so the lift does work on the wing in every cycle.' } },
  { t: 'Flutter speed and margin', s: 'Why there is a speed limit', set: { place: 'jet', view: 'wing', jm: 'flut', wkt: 400, stiff: 0.5 }, labels: ['Lift'],
    b: `<p>Below the <b>flutter speed</b> the air damps the wing: each tap dies out. Above it, the damping is negative and any small disturbance grows.</p><ul><li>Flutter speed of this wing: <b><span data-v="vf"></span></b>. With full stiffness it is far higher.</li><li>A large aeroplane must be free of flutter up to <b>15 % above V<sub>D</sub>/M<sub>D</sub></b>, its design dive speed.</li><li>Engines hung <b>ahead</b> of the wing help: they move the centre of gravity forward. Mass further aft lowers the flutter speed.</li></ul>`,
    acts: [['wkt:400', '400 kt'], ['wkt:480', '480 kt'], ['cg:-0.1', 'Mass forward'], ['cg:0', 'Normal'], ['cg:0.1', 'Mass aft'], ['tab:aero', 'See the curve']],
    x: 'Flutter speed rises with torsional stiffness and with mass ahead of the elastic axis. CS-25: free from flutter up to 1.15 × VD/MD. Never exceed VNE or VMO/MMO.',
    q: { q: 'Which change raises the flutter speed of a wing?', a: ['Moving mass forward in the wing', 'Moving mass aft in the wing', 'Making the wing softer in torsion', 'More play in the controls'], c: 0, why: 'With the centre of gravity ahead of the twist axis, bending no longer drives the twist. Engine pylons ahead of the wing do this.' } },
  { t: 'Mass balance', s: 'Lead against aileron flutter', set: { place: 'c172', view: 'flut', cm: 'flut', bal: 0, fkt: 140 }, labels: ['Aileron', 'Mass balance'],
    b: `<p>Control surfaces can flutter too. Without weights, the centre of gravity of the aileron lies <b>behind its hinge</b>. When the wing jumps up, the heavy trailing edge <b>lags behind and hangs down</b>. That adds lift and throws the wing further up.</p><ul><li><b>Mass balance</b>: weights ahead of the hinge move the centre of gravity to the hinge line. The aileron no longer lags.</li><li>Flutter speed now: <b><span data-v="cvf"></span></b>.</li><li>Mass balance does <b>not</b> make the stick lighter. That is aerodynamic balance.</li></ul>`,
    acts: [['bal:0', 'No weights'], ['bal:0.5', 'Half the weights'], ['bal:1', 'Full mass balance'], ['kick', 'Tap the wing']],
    x: 'Mass balance moves the centre of gravity of the control surface to or ahead of the hinge line and prevents control surface flutter. Aerodynamic balance reduces the stick force.',
    q: { q: 'Why are control surfaces mass balanced?', a: ['To prevent flutter', 'To reduce the stick force', 'To move the centre of gravity of the aircraft', 'To make trimming easier'], c: 0, why: 'With its centre of gravity at the hinge line, the surface does not lag behind when the wing moves.' } },
  { t: 'What brings flutter back', s: 'Play, ice, water and paint', set: { place: 'c172', view: 'flut', cm: 'flut', bal: 1, play: true, fkt: 150 }, labels: ['Aileron', 'Mass balance'],
    b: `<p>A sound, balanced aileron is safe at this speed. Small things can change that: <b>play</b> in worn hinges, rods or loose cables, or a loose trim tab.</p><ul><li><b>Ice, trapped water</b> or a new coat of <b>paint</b> behind the hinge upset the mass balance. The surface must be rebalanced after a repair.</li><li>Flutter speed now: <b><span data-v="cvf"></span></b>.</li><li>If flutter starts: <b>reduce the speed at once</b>, power back, pull gently. Land and have the aircraft inspected.</li></ul>`,
    acts: [['cf:ok', 'Sound aileron'], ['cf:play', 'Play in the hinge'], ['cf:ice', 'Ice behind the hinge'], ['fkt:150', '150 kt'], ['fkt:190', '190 kt'], ['fkt:110', 'Slow to 110 kt']],
    x: 'Play in the controls, ice or water in the surface and missing balance weights lower the flutter speed. The first action in flutter is to reduce speed. Check for play in the pre-flight inspection.',
    q: { q: 'You feel a sudden strong vibration in the controls at high speed. The best first action is to…', a: ['reduce the speed', 'increase the speed', 'extend the flaps', 'trim nose down'], c: 0, why: 'Below the flutter speed the air damps the oscillation again. Pull gently, without high g.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'steuerung', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const dgs = v => f1(Math.abs(v)) + '°', nwt = v => Math.round(Math.abs(v)) + ' N';
const plainP = () => R.stick({ kind: 'plain', kt: S.kt, e: BS.r ? BS.r.e : S.el }).P, kts = v => v === Infinity || v > 700 ? 'above 700 kt' : Math.round(v / 5) * 5 + ' kt';
function lesVal(k) {
  switch (k) {
    case 'p': return Math.round(Math.abs(CS.s.p)) + '°/s';
    case 'pm': return Math.round(38 * S.ckt / 100) + '°/s'; case 'jpm': return Math.round(Math.abs(R.roll747({ kt: S.jkt, a: 1, lock: S.lock, spo: S.spo, inn: S.inn }).p)) + '°/s';
    case 'yaw': { const v = CS.s.ps; return Math.abs(v) < 0.4 ? 'straight' : dgs(v) + (v > 0 ? ' right' : ' left'); }
    case 'P': return BS.r ? nwt(BS.r.P) + (BS.r.P < -3 && S.el > 0 ? ' the wrong way' : '') : '';
    case 'P0': return nwt(plainP());
    case 'tab': return BS.r ? Math.abs(BS.r.tab) < 0.3 ? 'in line' : dgs(BS.r.tab) + (BS.r.tab > 0 ? ' down' : ' up') : '';
    case 'cP': { const v = R.c172P(S.e, S.trim, S.ckt); return Math.abs(v) < 3 ? 'none' : nwt(v) + (v > 0 ? ' pull' : ' push'); }
    case 'eta': return Math.round(R.eff(S.jkt, R.JET.vrOut) * 100).toString().replace('-', '−') + ' %';
    case 'jp': return Math.round(Math.abs(JS.p)) + '°/s'; case 'lock': return JS.r.locked ? 'locked' : 'working';
    case 'tw': return CS.tw > 13 ? 'out of control' : dgs(CS.tw);
    case 'vf': return kts(JS.vf); case 'cvf': return CS.vf === Infinity ? 'none up to 320 kt' : kts(CS.vf);
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function resetMotion() { Object.assign(CS.s, { ph: 0, p: 0, ps: 0, r: 0, th: 0 }); Object.assign(CS.f, { y: 0, v: 0, a: 0, w: 0 }); Object.assign(JS.f, { y: 0, v: 0, a: 0, w: 0 }); CS.t = 0; JS.t = 0; JS.ph = 0; JS.p = 0; JS.a = 0; CS.next = JS.next = 0.6; CS.dv = undefined; FTR.y.length = FTR.a.length = 0; }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; Object.assign(S, DEF()); for (const n in s) if (n !== 'place' && n !== 'view') S[n] = s[n]; resetMotion(); setPlace(s.place, s.view); syncUi(); }
// Knöpfe der Lektionen und im Menü
const NUM = ['ckt', 'kt', 'el', 'back', 'jkt', 'wkt', 'fkt', 'dkt', 'bal', 'stiff', 'cg'], BOOL = ['co', 'spo', 'inn'];
function act(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'kind') { S.kind = v; if (v === 'internal') S.el = clamp(S.el, -20, 20); if (v === 'inset' && S.back > 0.2) S.back = 0.14; if (v === 'trim') S.tab = 0; if (S.place === 'bench' && S.view === 'stick') go('sec'); }
  else if (k === 'back') { S.kind = 'inset'; S.back = n; }
  else if (NUM.includes(k)) { S[k] = n; if (k === 'wkt' || k === 'fkt') { JS.next = CS.next = 0.2; } }
  else if (BOOL.includes(k)) S[k] = !!n;
  else if (k === 'ta') S.tab = n; else if (k === 'tabz') S.tab = R.trimFor(S.el, R.coef('trim'));
  else if (k === 'demo') { S.demo = v; S.a = S.e = S.r = 0; CS.t = 0; } else if (k === 'type') S.type = v;
  else if (k === 'ct') { S.demo = ''; if (v === 'slow') { S.e = 0.35; S.trim = 0.78; S.ckt = 80; } else if (v === 'off') { S.e = 0.35; S.trim = 0; S.ckt = 80; } else { S.e = -0.2; S.trim = -0.44; S.ckt = 115; } }
  else if (k === 'tail') S.tail = v; else if (k === 'lock') S.lock = v;
  else if (k === 'kick') { CS.kick = JS.kick = 0.12; }
  else if (k === 'cf') { S.bal = 1; S.play = v === 'play'; S.ice = v === 'ice'; CS.next = 0.2; }
  changed(); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = c.slice(i + 1), n = +v, nr = (a, b, e) => Math.abs(a - b) < (e || 0.01);
  if (k === 'view') return S.view === v; if (k === 'back') return S.kind === 'inset' && nr(S.back, n); if (NUM.includes(k)) return nr(S[k], n); if (BOOL.includes(k)) return S[k] === !!n;
  if (k === 'kind') return S.kind === v && !(v === 'inset' && S.back > 0.2); if (k === 'demo' || k === 'type' || k === 'tail' || k === 'lock') return S[k] === v; if (k === 'ta') return nr(S.tab, n); if (k === 'tabz') return nr(S.tab, R.trimFor(S.el, R.coef('trim')));
  if (k === 'ct') return v === 'slow' ? S.trim > 0.5 : v === 'off' ? S.trim === 0 : S.trim < 0; if (k === 'cf') return v === 'ok' ? !S.play && !S.ice : v === 'play' ? S.play : S.ice;
  return false;
}
