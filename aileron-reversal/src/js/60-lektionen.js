// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Ansicht und Zustand ein. Werte aus dem Bild: <span data-v="…">.
// Inhalt nach EASA-Lernzielen 081 (aeroelastic effects, aileron reversal, wing twist, roll control). Lehrwerte gerundet.
const LESSONS = [
  { g: 'The wing is a spring' },
  { t: 'Bending and twisting', s: 'Two ways a wing gives way', set: { place: 'tun', view: 'all', kt: 100, ail: 0, al: 4 }, labels: ['Clamped root', 'Twist axis', 'Tip twist'],
    b: `<p>No wing is rigid. The air load <b>bends</b> it upwards, and it can also <b>twist</b> it. This test wing is clamped at the root. The striped tube along the <b>twist axis</b> shows the twisting.</p><ul><li>The dashed outline is the wing without load.</li><li>The pink needle at the tip shows the twist, drawn <b>twice as large</b>. Real value now: <b><span data-v="tw"></span></b>.</li><li>Raise the speed. The load grows with the <b>square of the speed</b>.</li></ul>`,
    acts: [['kt:60', '60 kt'], ['kt:100', '100 kt'], ['kt:140', '140 kt'], ['view:tip', 'From the tip'], ['view:all', 'Whole wing']],
    x: 'Aeroelasticity: air loads deform the structure, and the deformation changes the air loads again.',
    q: { q: 'Aeroelastic effects come from the interaction of…', a: ['aerodynamic forces and the elasticity of the structure', 'compressibility and friction', 'engine thrust and weight', 'fuel weight and cabin pressure'], c: 0, why: 'The air bends and twists the wing, and the new shape changes the air forces.' } },
  { t: 'Lift in front of the twist axis', s: 'Nose up, and even more lift', set: { place: 'tun', view: 'tip', kt: 120, ail: 0, al: 4 }, labels: ['Lift', 'Twist axis', 'Tip twist'],
    b: `<p>Lift from the angle of attack acts at about <b>25 % of the chord</b>. The twist axis of this wing lies further back, at <b><span data-v="ea"></span></b>. So the lift twists the leading edge <b>up</b>.</p><ul><li>Blue skin means nose up. Tip twist: <b><span data-v="tw"></span></b>.</li><li>Nose up means a larger angle of attack, so more lift, so more twist.</li><li>The stiffness of the wing must stop this. Move the axis to 25 % and the wing only bends.</li></ul>`,
    acts: [['ea:0.25', 'Axis at 25 %'], ['ea:0.38', 'Axis at 38 %'], ['ea:0.45', 'Axis at 45 %'], ['view:all', 'Whole wing'], ['view:tip', 'From the tip']],
    x: 'The aerodynamic centre lies at about 25 % of the chord. If it is ahead of the elastic (twist) axis, extra lift twists the wing nose up.',
    q: { q: 'Lift acts ahead of the twist axis of a straight wing. An increase in lift twists the leading edge…', a: ['up', 'down', 'neither up nor down', 'only at the root'], c: 0, why: 'A force in front of the axis turns the nose of the section upwards.' } },
  { t: 'What an aileron does to the wing', s: 'It lifts and it twists', set: { place: 'tun', view: 'tip', kt: 110, ail: 15 }, labels: ['Aileron lift', 'Twist takes lift away', 'Tip twist'],
    b: `<p>The aileron goes <b>down</b>. It adds lift, but this lift acts <b>far back</b>, behind the twist axis. So it twists the leading edge <b>down</b>.</p><ul><li>Orange arrow: lift from the aileron. Red arrow: lift lost because the wing turned its nose down.</li><li>Red skin means nose down. Tip twist: <b><span data-v="tw"></span></b>.</li><li>Only the difference between the two arrows is left to roll the aircraft.</li></ul>`,
    acts: [['ail:15', 'Aileron down'], ['ail:0', 'Neutral'], ['ail:-15', 'Aileron up'], ['view:tip', 'From the tip'], ['view:all', 'Whole wing'], ['view:rear', 'From behind']],
    x: 'Down-going aileron: the wing twists nose down, its angle of attack falls. Up-going aileron: the wing twists nose up.',
    q: { q: 'At high speed the aileron on a wing moves down. The wing tends to…', a: ['twist the leading edge down', 'twist the leading edge up', 'bend down only', 'keep its shape'], c: 0, why: 'The aileron lift acts behind the twist axis and lifts the trailing edge.' } },
  { g: 'Losing the roll' },
  { t: 'The aileron gets weaker', s: 'Effect against speed', set: { place: 'tun', view: 'all', kt: 80, ail: 15 }, labels: ['Aileron lift', 'Twist takes lift away', 'This wing goes up'],
    b: `<p>The aileron stays at 15°. Raise the speed step by step and watch the <b>red arrow</b> catch up with the orange one.</p><ul><li>Effect left, compared with a rigid wing: <b><span data-v="eff"></span></b>.</li><li>The stiffness of the wing does not depend on speed. The twisting load does. So the aileron gets <b>weaker</b> the faster you fly.</li><li>The curve at the top right shows the same thing.</li></ul>`,
    acts: [['kt:50', '50 kt'], ['kt:80', '80 kt'], ['kt:110', '110 kt'], ['kt:135', '135 kt'], ['view:all', 'Whole wing'], ['view:rear', 'From behind']],
    x: 'Aileron effectiveness decreases with increasing dynamic pressure because the wing twists against the aileron.',
    q: { q: 'With increasing airspeed, twisting of the wing makes the aileron effectiveness…', a: ['smaller', 'larger', 'constant', 'larger on the down-going wing only'], c: 0, why: 'The twisting moment grows with speed, the stiffness of the structure does not.' } },
  { t: 'The reversal speed', s: 'The stick does nothing', set: { place: 'tun', view: 'all', kt: 154, ail: 15 }, labels: ['Aileron lift', 'Twist takes lift away', 'Tip twist'],
    b: `<p>At one speed the wing twists so far that it loses <b>exactly</b> what the aileron adds. This is the <b>aileron reversal speed</b>.</p><ul><li>Reversal speed of this wing: <b><span data-v="vr"></span></b>. Effect left: <b><span data-v="eff"></span></b>.</li><li>Both arrows are the same size. The aileron moves, but there is <b>no rolling moment</b>.</li><li>The wing does not have to break. It just gives way.</li></ul>`,
    acts: [['kt:130', '130 kt'], ['kt:154', '154 kt'], ['ail:15', 'Aileron down'], ['ail:-15', 'Aileron up'], ['view:tip', 'From the tip'], ['view:all', 'Whole wing']],
    x: 'Aileron reversal speed: the speed at which the rolling moment of the aileron is zero. The maximum speed of the aircraft must stay well below it.',
    q: { q: 'At the aileron reversal speed, an aileron deflection produces…', a: ['no rolling moment', 'the largest rolling moment', 'only a yawing moment to the inside', 'an immediate structural failure'], c: 0, why: 'The twist of the wing cancels the lift of the aileron.' } },
  { t: 'Above the reversal speed', s: 'The roll goes the wrong way', set: { place: 'tun', view: 'all', kt: 168, ail: 15 }, labels: ['Aileron lift', 'Twist takes lift away', 'This wing goes down'],
    b: `<p>Faster than the reversal speed the twist <b>wins</b>. The aileron points down, but the whole wing makes <b>less</b> lift than before.</p><ul><li>Effect now: <b><span data-v="eff"></span></b>. Minus means the wrong direction.</li><li>The down-going aileron works like a <b>trim tab</b>: it steers the wing, and the wing does the opposite.</li><li>A pilot who moves the stick to the left would roll to the <b>right</b>.</li></ul>`,
    acts: [['kt:140', '140 kt'], ['kt:154', '154 kt'], ['kt:168', '168 kt'], ['view:rear', 'From behind'], ['view:tip', 'From the tip']],
    x: 'Above the reversal speed the aircraft rolls opposite to the control input. Cause: elastic twist of the wing.',
    q: { q: 'A pilot applies left aileron above the reversal speed. The aircraft…', a: ['rolls to the right', 'rolls to the left more quickly', 'pitches up', 'does not react at all'], c: 0, why: 'The twist of the wings makes more lift than the ailerons and in the wrong direction.' } },
  { t: 'More aileron does not help', s: 'Both arrows grow together', set: { place: 'tun', view: 'tip', kt: 154, ail: 8 }, labels: ['Aileron lift', 'Twist takes lift away', 'Tip twist'],
    b: `<p>A larger deflection makes more lift, but also more twist. <b>Both grow in the same way.</b></p><ul><li>Try 4° and 20° at the reversal speed. The effect left stays at <b><span data-v="eff"></span></b>.</li><li>The reversal speed depends on the <b>wing</b>, not on how far you move the stick.</li><li>What helps: <b>slow down</b>, or use a control that twists the wing less.</li></ul>`,
    acts: [['ail:4', '4°'], ['ail:8', '8°'], ['ail:20', '20°'], ['kt:154', '154 kt'], ['kt:110', '110 kt']],
    x: 'The reversal speed does not depend on the size of the aileron deflection. Reducing the speed restores the roll control.',
    q: { q: 'Near the aileron reversal speed the best way to get roll control back is to…', a: ['reduce the airspeed', 'use full aileron', 'increase the load factor', 'extend the landing gear at any speed'], c: 0, why: 'Less dynamic pressure means less twist.' } },
  { t: 'Dynamic pressure decides', s: 'Same true airspeed, three heights', set: { place: 'sky', view: 'rear', ac: 'fa18', akt: 600, ft: 0 }, labels: ['Lift of the aileron', 'Lost by twist', 'Rigid wing'],
    b: `<p>The air load depends on the <b>dynamic pressure</b>, so on the indicated airspeed. Here the F/A-18C flies 600 kt true airspeed at three heights. Only the outer ailerons roll it.</p><ul><li>Indicated airspeed: <b><span data-v="ias"></span></b>. Effect left: <b><span data-v="eff2"></span></b>.</li><li>In thin air the same true airspeed twists the wing much less.</li><li>So reversal is a danger at <b>high speed and low level</b>.</li></ul>`,
    acts: [['hgt:0', 'Sea level'], ['hgt:20000', '20 000 ft'], ['hgt:35000', '35 000 ft'], ['view:rear', 'From behind'], ['view:all', 'Whole aircraft']],
    x: 'Aeroelastic twist depends on dynamic pressure, ½ ρ V². At constant TAS it falls with altitude. Compressibility at high Mach number changes the picture further and is left out here.',
    q: { q: 'At a constant true airspeed, the risk of aileron reversal is greatest…', a: ['at low altitude', 'at high altitude', 'at the tropopause', 'equally at all altitudes'], c: 0, why: 'The air is denser, so the dynamic pressure is highest.' } },
  { g: 'What sets the reversal speed' },
  { t: 'Torsional stiffness', s: 'How hard the wing is to twist', set: { place: 'tun', view: 'all', kt: 130, ail: 15, k: 1 }, labels: ['Aileron lift', 'Twist takes lift away', 'Tip twist'],
    b: `<p>The <b>torsional stiffness</b> tells how much moment the wing needs for one degree of twist. A closed box of spars and skin gives most of it.</p><ul><li>Stiffness <b><span data-v="k"></span></b>, reversal speed <b><span data-v="vr"></span></b>.</li><li>Twice the stiffness gives only about <b>1.4 times</b> the speed. The load grows with the speed squared.</li><li>The price is <b>weight</b>. This wing: <b><span data-v="mass"></span></b>.</li></ul>`,
    acts: [['k:0.5', 'Half'], ['k:1', 'Normal'], ['k:1.5', '1.5 times'], ['k:2', 'Double'], ['view:all', 'Whole wing'], ['view:tip', 'From the tip']],
    x: 'The reversal speed rises with the square root of the torsional stiffness. More stiffness means more structural weight.',
    q: { q: 'Which design change raises the aileron reversal speed?', a: ['A wing that is stiffer in torsion', 'A thinner wing skin', 'A longer and more slender wing', 'A larger maximum aileron deflection'], c: 0, why: 'A stiffer wing twists less under the same load.' } },
  { t: 'Narrow or wide aileron', s: 'Where the aileron lift acts', set: { place: 'tun', view: 'tip', kt: 130, ail: 15, E: 0.15 }, labels: ['Aileron lift', 'Twist takes lift away', 'Twist axis'],
    b: `<p>An aileron bends the airflow around the whole section. With a <b>narrow</b> aileron little lift comes with a lot of twisting. A <b>wide</b> aileron makes more lift further forward.</p><ul><li>Aileron chord now: <b><span data-v="E"></span></b> of the wing chord. Reversal speed: <b><span data-v="vr"></span></b>.</li><li>The gain is real but smaller than many expect.</li><li>A wide aileron needs more <b>force</b> to move. So it is a compromise.</li></ul>`,
    acts: [['E:0.15', '15 %'], ['E:0.25', '25 %'], ['E:0.4', '40 %'], ['view:tip', 'From the tip'], ['view:top', 'From above']],
    x: 'The aileron makes lift and a nose-down moment. The larger the moment compared with the lift, the lower the reversal speed.',
    q: { q: 'Why does an aileron twist the wing nose down when it moves down?', a: ['Its extra lift acts well aft of the twist axis', 'Its weight pulls the trailing edge down', 'It moves the fuel outboard', 'It reduces the drag of the tip'], c: 0, why: 'Lift behind the axis raises the rear of the section and lowers the nose.' } },
  { t: 'The twist axis and divergence', s: 'The other limit', set: { place: 'tun', view: 'tip', kt: 120, ail: 0, al: 2, ea: 0.5 }, labels: ['Lift', 'Twist axis', 'Tip twist'],
    b: `<p>Put the twist axis far back, at 50 %. Now the lift has a long lever and twists the nose <b>up</b>. At the <b>divergence speed</b> the wing can no longer hold it: the twist grows by itself until the wing breaks.</p><ul><li>Divergence speed: <b><span data-v="vd"></span></b>.</li><li>Tip twist now: <b><span data-v="tw"></span></b>, although the angle of attack is only 2°.</li><li>Divergence needs <b>no aileron</b>. Axis near the front: no divergence.</li></ul>`,
    acts: [['ea:0.25', 'Axis at 25 %'], ['ea:0.38', 'Axis at 38 %'], ['ea:0.5', 'Axis at 50 %'], ['kt:80', '80 kt'], ['kt:120', '120 kt'], ['kt:135', '135 kt']],
    x: 'Torsional divergence: lift twists the wing nose up, which adds lift, until the structure fails. Remedies: stiffer wing, twist axis further forward.',
    q: { q: 'Torsional divergence of a wing is…', a: ['a growing nose-up twist without vibration', 'a fast vibration in bending and torsion', 'the loss of roll control by the stall', 'the shift of the shock wave'], c: 0, why: 'It is a static effect: the twist grows in one direction.' } },
  { t: 'Sweepback', s: 'Bending turns the nose down too', set: { place: 'tun', view: 'top', kt: 100, ail: 15, sw: 35 }, labels: ['Aileron lift', 'Twist takes lift away', 'Tip twist'],
    b: `<p>When a <b>swept</b> wing bends up, its sections also turn <b>nose down</b> to the airflow. The <b>rear end</b> of each section lies further out along the bent wing than its front end, so it rises more.</p><ul><li>So the aileron loses twice: by <b>twisting</b> and by <b>bending</b>.</li><li>Reversal speed at a sweep of <b><span data-v="sw"></span></b>: <b><span data-v="vr"></span></b>.</li><li>The good side: a sweptback wing does <b>not diverge</b> easily.</li></ul>`,
    acts: [['sw:0', 'Straight'], ['sw:20', '20°'], ['sw:35', '35°'], ['view:top', 'From above'], ['view:rear', 'From behind'], ['view:all', 'Whole wing']],
    x: 'Upward bending of a sweptback wing reduces the angle of attack of the outer wing. This lowers the reversal speed and raises the divergence speed.',
    q: { q: 'A sweptback wing bends upwards. The angle of attack at the tip…', a: ['decreases', 'increases', 'stays the same', 'becomes equal to the root angle in every case'], c: 0, why: 'The rear end of each tip section has moved up more than its front end.' } },
  { t: 'Forward sweep', s: 'Ailerons work, but divergence waits', set: { place: 'tun', view: 'top', kt: 75, ail: 0, al: 3, sw: -20 }, labels: ['Lift', 'Tip twist'],
    b: `<p>With <b>forward sweep</b> it is the other way round. When the wing bends up, the tip turns <b>nose up</b> and makes more lift, so it bends more.</p><ul><li>Divergence speed at this sweep: <b><span data-v="vd"></span></b>. The straight wing: 186 kt.</li><li>Tip twist now: <b><span data-v="tw"></span></b>.</li><li>The <b>X-29A</b> solved it with carbon fibre layers that turn the nose down when the wing bends.</li></ul>`,
    acts: [['sw:0', 'Straight'], ['sw:-20', '20° forward'], ['sw:-30', '30° forward'], ['kt:75', '75 kt'], ['kt:95', '95 kt'], ['view:rear', 'From behind']],
    x: 'Forward-swept wings have a low divergence speed. Tailored composite structures can raise it.',
    q: { q: 'The main structural problem of a forward-swept wing is…', a: ['aeroelastic divergence', 'aileron reversal at low speed', 'too much washout in bending', 'a tip stall at small angles'], c: 0, why: 'Bending raises the angle of attack at the tip, which increases the load again.' } },
  { g: 'Real aircraft' },
  { t: 'Spitfire: the roll fades', s: 'Faster, but slower in roll', set: { place: 'sky', view: 'rear', ac: 'spit', akt: 300 }, labels: ['Lift of the aileron', 'Lost by twist', 'Rigid wing'],
    b: `<p>The thin wing of the Spitfire made it fast, but it was soft in torsion. Its aileron reversal speed was calculated at about <b>580 mph</b>, or 504 kt.</p><ul><li>Roll rate with 5° aileron: <b><span data-v="roll"></span></b>. A rigid wing would reach <b><span data-v="rollr"></span></b>, shown by the white bar.</li><li>First the roll gets faster with speed. From about 290 kt it gets <b>slower</b> again.</li><li>At 480 kt only a tenth is left.</li></ul>`,
    acts: [['akt:200', '200 kt'], ['akt:300', '300 kt'], ['akt:400', '400 kt'], ['akt:480', '480 kt'], ['view:rear', 'From behind'], ['view:all', 'Whole aircraft']],
    x: 'Long before reversal, the roll rate of a flexible wing falls. Test: high speed, small roll rate, wing twisted against the aileron.',
    q: { q: 'Below the reversal speed, but close to it, a flexible aircraft rolls…', a: ['slowly in the correct direction', 'fast in the wrong direction', 'fast in the correct direction', 'only with the rudder'], c: 0, why: 'A small part of the aileron effect is left.' } },
  { t: 'A stiffer wing', s: 'From the Mark V to the Mark 21', set: { place: 'sky', view: 'rear', ac: 'spit', akt: 480, ak: 1 }, labels: ['Lift of the aileron', 'Lost by twist', 'Rigid wing'],
    b: `<p>The later <b>Spitfire Mark 21</b> got a new wing, reported as 47 % stiffer in torsion, and new ailerons. You see the effect of the stiffness alone, on the Mark V shape.</p><ul><li>Reversal speed of this wing: <b><span data-v="vrac"></span></b>.</li><li>Roll rate at <b><span data-v="ias"></span></b>: <b><span data-v="roll"></span></b>.</li><li>47 % more stiffness gives 21 % more reversal speed. The rest of the gain on the real aircraft came from its new shape.</li></ul>`,
    acts: [['ak:1', 'Mark V wing'], ['ak:1.47', '47 % stiffer'], ['akt:400', '400 kt'], ['akt:480', '480 kt'], ['view:rear', 'From behind']],
    x: 'Reversal speed is proportional to the square root of the stiffness: √1.47 = 1.21.',
    q: { q: 'The torsional stiffness of a wing is raised by a factor of 4. The reversal speed becomes about…', a: ['2 times as high', '4 times as high', '16 times as high', 'the same'], c: 0, why: 'The dynamic pressure at reversal rises by 4, so the speed rises by the square root of 4.' } },
  { t: 'The 777-9 in level flight', s: 'Washout made by the air', set: { place: 'sky', view: 'rear', ac: 'b779', mode: 'load', akt: 310, n: 1 }, labels: ['Tip bends up', 'Lift now', 'Rigid wing'],
    b: `<p>A long sweptback wing bends in normal flight. As it bends, the outer wing turns <b>nose down</b>. This is <b>washout</b> made by the load itself.</p><ul><li>Tip moves up by <b><span data-v="tipw"></span></b>, twist at the tip <b><span data-v="twac"></span></b> (drawn twice as large).</li><li>White line: lift of a rigid wing. Blue arrows: lift of the real, soft wing. The <b>outer wing carries less</b>.</li><li>Engineers build the wing with another twist on the ground, so that it is right in cruise.</li></ul>`,
    acts: [['n:0', 'No load'], ['n:1', '1 g'], ['view:rear', 'From behind'], ['view:all', 'Whole aircraft'], ['view:wing', 'Left wing']],
    x: 'Bending of a sweptback wing causes washout: less angle of attack at the tips, and the centre of pressure moves inboard and forward.',
    q: { q: 'When a sweptback wing bends up under load, the centre of pressure moves…', a: ['inboard and forward', 'outboard and aft', 'only aft', 'below the wing'], c: 0, why: 'The outer wing loses lift, and it lies behind the inner wing.' } },
  { t: 'Load relief', s: 'A soft wing protects its root', set: { place: 'sky', view: 'rear', ac: 'b779', mode: 'load', akt: 310, n: 2.5 }, labels: ['Tip bends up', 'Lift now', 'Rigid wing'],
    b: `<p>At <b>2.5 g</b>, the limit load factor of large transport aircraft, the wing must carry 2.5 times the weight. It bends and twists more, so the lift moves <b>inboard</b>.</p><ul><li>Middle of the lift: <b><span data-v="xb"></span></b> from the centre line. On a rigid wing: <b><span data-v="xr"></span></b>.</li><li>A shorter lever means a smaller <b>bending moment</b> at the root.</li><li>The same twist that weakens the ailerons <b>saves structure</b> here.</li></ul>`,
    acts: [['n:1', '1 g'], ['n:1.5', '1.5 g'], ['n:2.5', '2.5 g'], ['view:rear', 'From behind'], ['view:wing', 'Left wing']],
    x: 'The nose-down twist of a bent sweptback wing moves lift inboard and reduces the root bending moment (passive load alleviation).',
    q: { q: 'The elastic washout of a sweptback wing at high load factor…', a: ['reduces the bending moment at the root', 'increases the bending moment at the root', 'has no effect on the lift distribution', 'moves the lift to the tips'], c: 0, why: 'The lift moves inboard, closer to the root.' } },
  { t: 'Outboard aileron at high speed', s: 'Strong when slow, weak when fast', set: { place: 'sky', view: 'rear', ac: 'b779', akt: 160, inn: false, sp: false, lock: 'off' }, labels: ['Outboard aileron', 'Lost by twist', 'Rigid wing'],
    b: `<p>The outboard aileron sits where the wing is <b>thin and soft</b>. At low speed its long lever is perfect. At high speed it only twists the wing.</p><ul><li>Roll rate with the outboard ailerons only: <b><span data-v="roll"></span></b>.</li><li>Effect left compared with a rigid wing: <b><span data-v="eff2"></span></b>.</li><li>This is a teaching calculation for a wing of this size, not data from Boeing.</li></ul>`,
    acts: [['akt:160', '160 kt'], ['akt:250', '250 kt'], ['akt:340', '340 kt'], ['view:rear', 'From behind'], ['view:wing', 'Left wing']],
    x: 'Outboard ailerons are used at low speed only on many large aircraft. At high speed they would twist the wing.',
    q: { q: 'Why are the outboard ailerons of many large jets locked at high speed?', a: ['To avoid wing twist and aileron reversal', 'To reduce the hinge moment on the ground', 'To raise the critical Mach number of the tail', 'To save hydraulic fluid'], c: 0, why: 'The outer wing twists easily and would cancel or reverse the roll.' } },
  { t: 'Flaperons and spoilers', s: 'Roll control for high speed', set: { place: 'sky', view: 'rear', ac: 'b779', akt: 330, lock: 'auto', rigid: false }, labels: ['Outboard aileron', 'Flaperon', 'Spoilers'],
    b: `<p>At high speed the <b>outboard ailerons are locked</b> in neutral. The <b>flaperons</b> near the fuselage and the <b>spoilers</b> roll the aircraft.</p><ul><li>The inner wing is thick and stiff. It hardly twists.</li><li>A spoiler destroys lift further <b>forward</b> on the chord, close to the twist axis. So it twists the wing only a little.</li><li>Roll rate at <b><span data-v="ias"></span></b>: <b><span data-v="roll"></span></b>. In this model the lock works above 270 kt.</li></ul>`,
    acts: [['akt:160', '160 kt, all'], ['akt:330', '330 kt, locked'], ['sp:t', 'Spoilers on or off'], ['inn:t', 'Flaperons on or off'], ['view:rear', 'From behind'], ['view:all', 'Whole aircraft']],
    x: 'High speed: inboard ailerons (or flaperons) and roll spoilers. Low speed: also the outboard ailerons.',
    q: { q: 'Which controls normally roll a large swept-wing jet at high speed?', a: ['Inboard ailerons and spoilers', 'Outboard ailerons only', 'Outboard ailerons and slats', 'Elevators only'], c: 0, why: 'They act on the stiff inner wing and near the twist axis.' } },
  { g: 'Twist as a friend' },
  { t: 'The soft wing of the F/A-18', s: 'Ailerons that fail at low level', set: { place: 'sky', view: 'rear', ac: 'fa18', akt: 500, lef: 0 }, labels: ['Lift of the aileron', 'Lost by twist', 'Rigid wing'],
    b: `<p>The thin wing of the first F/A-18 twisted too much for its ailerons at high speed and low level. Later aircraft got a <b>stiffer wing</b>, and the tail helps to roll.</p><ul><li>Roll rate with the ailerons only: <b><span data-v="roll"></span></b>. With a rigid wing: <b><span data-v="rollr"></span></b>.</li><li>At 650 kt the ailerons do almost nothing. At 700 kt they roll the <b>wrong way</b>.</li><li>In this model the horizontal tail does not help, so you see the wing alone.</li></ul>`,
    acts: [['akt:350', '350 kt'], ['akt:500', '500 kt'], ['akt:650', '650 kt'], ['akt:700', '700 kt'], ['view:rear', 'From behind']],
    x: 'Other ways to roll when ailerons lose effect: differential tailplane, spoilers, inboard ailerons, or a stiffer wing.',
    q: { q: 'A fighter uses its left and right tailplanes in opposite directions at high speed. One reason is that…', a: ['the ailerons lose effect because the wing twists', 'the tailplane makes no drag', 'the rudder is locked', 'the ailerons are needed as flaps'], c: 0, why: 'The tail is not affected by the twist of the wing.' } },
  { t: 'Leading-edge flap: twist that helps', s: 'The idea of the X-53', set: { place: 'sky', view: 'rear', ac: 'fa18', akt: 650, lef: 1 }, labels: ['Leading-edge flap', 'Gained by twist', 'Lift of the aileron'],
    b: `<p>NASA turned the problem around. A control at the <b>front</b> of the wing pushes the leading edge the right way. Now the air <b>twists the wing into the roll</b>.</p><ul><li>Roll rate with the outer leading-edge flaps: <b><span data-v="roll"></span></b>.</li><li>The blue arrow is lift <b>gained</b> by the twist.</li><li>The research aircraft was a changed F/A-18A, later called <b>X-53</b>. You see the F/A-18C in its place.</li></ul>`,
    acts: [['lef:0', 'Ailerons only'], ['lef:1', 'With leading-edge flaps'], ['akt:500', '500 kt'], ['akt:650', '650 kt'], ['view:rear', 'From behind'], ['view:all', 'Whole aircraft']],
    x: 'Lift ahead of the twist axis twists the wing in the wanted direction. The Active Aeroelastic Wing programme used this for roll control.',
    q: { q: 'A control surface ahead of the twist axis makes extra lift. The wing twists…', a: ['nose up, which adds more lift', 'nose down, which cancels the lift', 'not at all', 'only below the reversal speed'], c: 0, why: 'The force acts in front of the axis, so the leading edge goes up.' } },
  { g: 'Do not mix them up' },
  { t: 'Reversal at low speed', s: 'The other cause: a stalled tip', set: { place: 'tun', view: 'all', kt: 60, al: 16, ail: 15, stall: true }, labels: ['Stalled at the aileron', 'This wing goes down'],
    b: `<p>Ailerons can also work the wrong way when you fly <b>slowly</b>. The down-going aileron raises the lift demand of its part of the wing. Near the <b>stall</b> this part <b>separates</b>.</p><ul><li>Angle of attack <b><span data-v="al"></span></b>, speed <b><span data-v="kt"></span></b>. Red streaks show separated flow.</li><li>The wing that should rise <b>drops</b>. The twist has nothing to do with it.</li><li>Cure: <b>lower the nose</b> first, then roll.</li></ul>`,
    acts: [['al:10', '10°'], ['al:14', '14°'], ['al:16', '16°'], ['ail:0', 'Aileron neutral'], ['ail:15', 'Aileron down'], ['view:rear', 'From behind']],
    x: 'Low-speed reversal: the down-going aileron stalls its wing section. High-speed reversal: the wing twists. Read the speed in the question first.',
    q: { q: 'Aileron reversal at low speed is caused by…', a: ['a stall of the wing with the down-going aileron', 'elastic twist of the wing', 'a shock wave on the aileron', 'flutter of the tailplane'], c: 0, why: 'The larger camber at the aileron passes the critical angle of attack.' } },
  { t: 'Reversal, divergence, flutter', s: 'Three names, three effects', set: { place: 'tun', view: 'all', kt: 165, ail: 15 }, labels: ['Aileron lift', 'Twist takes lift away', 'Lift', 'Tip twist'],
    b: `<p>All three come from a soft wing in fast air. Compare them.</p><ul><li><b>Reversal</b>: needs the aileron. The control works the wrong way, the wing stays in one piece.</li><li><b>Divergence</b>: needs only lift. The twist grows in <b>one direction</b> until the wing breaks.</li><li><b>Flutter</b>: bending and twisting <b>swing</b> together and feed on the airflow. It is a vibration, so mass and balance count too. See the model Flight Controls & Flutter.</li></ul>`,
    acts: [['case:rev', 'Reversal'], ['case:div', 'Divergence'], ['case:ok', 'Safe speed'], ['view:tip', 'From the tip'], ['view:all', 'Whole wing']],
    x: 'Reversal and divergence are static, flutter is dynamic. All three limits must lie above the design diving speed, V<sub>D</sub>.',
    q: { q: 'Which of these is a dynamic aeroelastic effect?', a: ['Flutter', 'Aileron reversal', 'Torsional divergence', 'Elastic washout'], c: 0, why: 'Flutter is a vibration. The others are steady deformations.' } },
];
for (const l of LESSONS) for (const k of ['b', 'x']) if (l[k]) l[k] = l[k].replace(/(\d) %/g, '$1\u00a0%');   // Zahl und Prozent bleiben in einer Zeile
const lessonItems = LESSONS.filter(l => !l.g); let LES = null;
const buildLessons = () => { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'aileron-reversal', open: setupLesson, act, isActive: lesActive, after: lesAfter }); };

/* ---------- Werte im Text ---------- */
const pct = v => Math.round(v * 100).toString().replace(/^-0$/, '0').replace('-', '−') + PCT, dg = v => f1(v) + '°', kn = v => f0(v) + ' kt', vr = v => isFinite(v) ? kn(v) : 'none, it diverges first';
const effAc = () => { const r = R.roll(rollIn(S.akt, 1)); return Math.abs(r.pr) < 1e-6 ? 0 : r.p / r.pr; };
function lesVal(k) {
  const L = SK.lv, r = SK.r;
  switch (k) {
    case 'kt': return kn(S.kt); case 'al': return dg(S.al); case 'ail': return dg(S.ail); case 'tw': return dg(TN.tw || 0); case 'eff': return pct(R.eff(R.test(S), Math.min(S.kt, vMax()))); case 'vr': return vr(R.testVr(S)); case 'vd': { const d = R.testVd(S); return isFinite(d) ? kn(d) : 'none'; }
    case 'k': return pct(S.k); case 'E': return pct(S.E); case 'ea': return pct(S.ea); case 'sw': return Math.abs(S.sw) + '°' + (S.sw < 0 ? ' forward' : ''); case 'mass': return f0(R.testMass(S)) + ' kg';
    case 'ias': return kn(S.akt); case 'tas': return kn(R.tas(S.akt, S.ft)); case 'roll': return r ? f0(r.p) + '°/s' : ''; case 'rollr': return r ? f0(r.pr) + '°/s' : ''; case 'eff2': return pct(effAc()); case 'vrac': return kn(R.acVr(S.ac, S.ak)); case 'twac': return dg(S.mode === 'load' ? SK.tw || 0 : SK.full || 0);
    case 'tipw': return L ? f1(L.tip) + ' m' : ''; case 'xb': return L && S.n > 0.05 ? f1(L.xb) + ' m' : 'no lift'; case 'xr': return L && S.n > 0.05 ? f1(L.xr) + ' m' : 'no lift';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const fresh = () => { SK.ph = SK.phr = SK.p = SK.pr = SK.a = SK.t = 0; };
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; Object.assign(S, DEF()); for (const n in s) if (n !== 'place' && n !== 'view') S[n] = s[n]; fresh(); setPlace(s.place, s.view); syncUi(); }

/* ---------- Aufgaben ---------- */
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const CASES = { rev: { kt: 168, ail: 15 }, tip: { kt: 60, al: 16, ail: 15, stall: true }, div: { kt: 126, ail: 0, al: 2.5, ea: 0.5 } }, DIAG = { rev: 'Aileron reversal', tip: 'Stalled tip', div: 'Divergence' };
const WHY = { rev: 'Fast flight, aileron down, and the wing twists nose down.', tip: 'Slow flight, a large angle of attack and separated flow at the aileron.', div: 'No aileron at all. The lift alone twists the wing nose up.' };
const TS = { id: '', ok: false, hold: 0, seq: [], i: 0, msg: '', done: {} };
const TASKS = {
  find: { t: 'Find the reversal speed', s: 'Unknown wing, aileron at 12°', d: 'Move the airspeed until the aileron has no effect. Keep it within 3 kt for a moment.', set: () => ({ place: 'tun', view: 'all', kt: 70, ail: 12, ...[{ k: 0.72, E: 0.3 }, { k: 1.25, E: 0.2 }, { k: 0.9, E: 0.35 }, { k: 0.6, E: 0.25 }][Math.floor(Math.random() * 4)] }), box: ['kt'], test: () => Math.abs(S.kt - R.testVr(S)) <= 3, now: () => TN.eff > 0.03 ? 'The wing still goes up.' : TN.eff < -0.03 ? 'The wing goes down. Too fast.' : 'No rolling moment.', win: () => 'Reversal speed: ' + kn(R.testVr(S)) + '.' },
  build: { t: 'Build a fast wing', s: 'Reversal at 200 kt or more', d: 'Choose stiffness and aileron width. The reversal speed must reach 200 kt, and the wing may weigh at most 66 kg.', set: () => ({ place: 'tun', view: 'all', kt: 140, ail: 15, k: 1, E: 0.2 }), box: ['k', 'E'], test: () => R.testVr(S) >= 200 && R.testMass(S) <= 66, now: () => 'Reversal speed ' + vr(R.testVr(S)) + ', weight ' + f0(R.testMass(S)) + ' kg.', win: () => 'Light and fast enough: ' + kn(R.testVr(S)) + ' with ' + f0(R.testMass(S)) + ' kg.' },
  jet: { t: 'Roll the 777-9 at 330 kt', s: 'At least 15°/s', d: 'The outboard ailerons must stay locked. Choose the controls that give 15° per second.', set: () => ({ place: 'sky', view: 'rear', ac: 'b779', akt: 330, out: true, inn: false, sp: false, lock: 'off' }), box: ['lock', 'inn', 'sp'], test: () => R.locked(rollIn(S.akt, 1)) && SK.r && SK.r.p >= 15, now: () => 'Roll rate ' + lesVal('roll') + ', outboard ailerons ' + (R.locked(rollIn(S.akt, 1)) ? 'locked.' : 'not locked.'), win: () => 'Flaperons and spoilers give ' + lesVal('roll') + '.' },
  soft: { t: 'Save the soft wing', s: 'F/A-18C at 650 kt', d: 'The ailerons do almost nothing. Reach 60° per second without slowing down.', set: () => ({ place: 'sky', view: 'rear', ac: 'fa18', akt: 650, lef: 0 }), box: ['lef'], test: () => SK.r && SK.r.p >= 60, now: () => 'Roll rate ' + lesVal('roll') + '.', win: () => 'The leading-edge flaps twist the wing the right way: ' + lesVal('roll') + '.' },
  diag: { t: 'Name the problem', s: 'Three wings, three causes', d: 'Look at speed, aileron, skin colour and air. What is wrong with this wing?', set: () => { TS.seq = shuffle(['rev', 'tip', 'div']); TS.i = 0; return { place: 'tun', view: 'all', ...CASES[TS.seq[0]] }; }, box: ['diag'], test: () => TS.i >= 3, now: () => TS.msg || 'Wing 1 of 3.', win: () => TS.msg + ' All three named.' },
};
function startTask(id) { const t = TASKS[id], s = t.set(); Object.assign(S, DEF()); for (const n in s) if (n !== 'place' && n !== 'view') S[n] = s[n]; S.task = id; Object.assign(TS, { id, ok: false, hold: 0, msg: '' }); fresh(); setPlace(s.place, s.view); if (s.place === 'tun') { TN.kt = Math.min(S.kt, 60); } syncUi(); }
function answer(v) { if (S.task !== 'diag' || TS.i >= 3) return; const c = TS.seq[TS.i]; if (v !== c) { TS.msg = 'No. Look again: ' + (c === 'tip' ? 'how fast does the wing fly?' : c === 'div' ? 'is the aileron used?' : 'which way does the wing twist?'); return; } TS.i++; TS.msg = 'Right. ' + WHY[c]; if (TS.i < 3) { Object.assign(S, DEF(), CASES[TS.seq[TS.i]], { task: 'diag' }); TS.msg += ' Now wing ' + (TS.i + 1) + ' of 3.'; } }
function taskState(dt) { const t = TASKS[S.task]; if (!t) return null; if (!TS.ok) { if (t.test()) { TS.hold += dt || 0; if (S.task === 'diag' || TS.hold > 0.9) { TS.ok = true; TS.done[S.task] = 1; } } else TS.hold = 0; } return { ok: TS.ok, txt: TS.ok ? t.win() : t.now() }; }

/* ---------- Knöpfe der Lektionen und im Menü ---------- */
const TNUM = ['kt', 'ail', 'al', 'k', 'E', 'sw', 'ea'], ANUM = ['akt', 'ak', 'n', 'lef'], NUM = [...TNUM, ...ANUM], TOG = ['skin', 'air', 'tint', 'arrows', 'rigid', 'inn', 'sp'];
const CASE3 = { rev: { kt: 168, ail: 15, al: 0, ea: 0.38 }, div: CASES.div, ok: { kt: 90, ail: 15, al: 0, ea: 0.38 } };
const toTun = v => { if (S.place !== 'tun') { Object.assign(S, DEF()); setPlace('tun', v || 'all'); } };
const speedOf = { spit: 300, b779: 330, fa18: 500 };
function toSky(ac, v) { if (S.place === 'sky' && S.ac === ac) return; Object.assign(S, DEF()); S.ac = ac; S.akt = speedOf[ac]; fresh(); setPlace('sky', v || 'rear'); }
function setNum(k, v) {
  if (TNUM.includes(k)) { toTun(); if (S.stall && (k === 'kt' && v > 90)) { S.stall = false; S.al = 0; } if (S.stall && ['k', 'E', 'sw', 'ea'].includes(k)) { S.stall = false; S.al = 0; S.kt = 110; } }
  S[k] = v; if (k === 'akt' && S.ft) S.ft = 0;
}
function act(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); return; }
  if (k === 'task') { startTask(v); taskUi(); if (phone()) $('#tCard').scrollIntoView({ block: 'start', behavior: 'smooth' }); return; } if (k === 'diag') answer(v);
  else if (NUM.includes(k)) setNum(k, n);
  else if (k === 'ac') toSky(v); else if (k === 'mode') { S.mode = v; fresh(); if (v === 'load') { if (S.ac !== 'b779') toSky('b779'); S.mode = 'load'; } go(S.view); }
  else if (k === 'hgt') { S.ft = n; S.akt = Math.round(600 * Math.sqrt(R.sigma(n))); }
  else if (k === 'a') { S.demo = false; S.a = n; } else if (k === 'demo') { S.demo = true; S.a = 0; SK.t = 0; }
  else if (k === 'lock') S.lock = v; else if (k === 'case') { Object.assign(S, CASE3[v]); S.stall = false; }
  else if (k === 'stall') { toTun(); Object.assign(S, DEF()); if (v === '1') Object.assign(S, CASES.tip); }
  else if (TOG.includes(k)) S[k] = !S[k];
  changed(); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') return S.view === v; if (k === 'task') return S.task === v; if (k === 'ac') return S.place === 'sky' && S.ac === v; if (k === 'mode') return S.place === 'sky' && S.mode === v; if (k === 'hgt') return S.place === 'sky' && S.ft === n && S.akt === Math.round(600 * Math.sqrt(R.sigma(n)));
  if (k === 'a') return !S.demo && S.a === n; if (k === 'demo') return S.demo; if (k === 'lock') return S.lock === v; if (k === 'case') return S.place === 'tun' && Object.entries(CASE3[v]).every(([a, b]) => S[a] === b); if (k === 'stall') return S.place === 'tun' && S.stall === (v === '1');
  if (NUM.includes(k)) return S.place === (TNUM.includes(k) ? 'tun' : 'sky') && Math.abs(S[k] - n) < 0.001; if (TOG.includes(k)) return !!S[k]; return false;
}
