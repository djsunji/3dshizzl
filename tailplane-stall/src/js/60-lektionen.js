// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Regler, Vorführung, Ablauf oder Vergleich, Ansicht und Zusatz im Bild ein.
// Inhalt nach EASA-Lernzielen 081 (Stabilität, Höhenleitwerk, Vereisung), NASA/FAA Tailplane Icing Program, FAA AC 91-74B und Unfallberichten.
const LESSONS = [
  { g: 'Why the tail pushes down' },
  { t: 'The tail pushes down', s: 'A seesaw around the centre of gravity',
    set: { lab: { kt: 85, f: 0 }, view: 'side', show: 'forces' }, labels: ['Tail', 'Lift', 'Weight'],
    b: `<p>This is a DHC-6 <b>Twin Otter</b>, the aircraft NASA used to study tailplane stall. Its wing lift acts <b>behind</b> the centre of gravity and turns the nose down. The tail pushes <b>down</b> and holds the nose up.</p>
<ul><li>Think of a seesaw: the centre of gravity is the pivot, the tail has the long arm.</li><li>A small force at the tail is enough. Its arrow is drawn <b>four times longer</b> than the others.</li><li>If the tail lets go, the nose drops.</li></ul>`,
    acts: [['lab:f=0', 'Flaps up'], ['lab:f=20', 'Flaps 20'], ['lab:f=40', 'Flaps 40'], ['view:behind', 'From behind']],
    x: 'On a conventional aircraft the horizontal stabiliser usually produces a download. It balances the nose-down moment of the wing. Losing that download pitches the nose down.',
    q: { q: 'The tail of a conventional aircraft suddenly loses its download. What happens?', a: ['The nose drops', 'The nose rises', 'The aircraft rolls', 'Only the speed changes'], c: 0, why: 'The download held the nose up against the nose-down moment of the wing. Without it the nose falls.' } },
  { t: 'A wing upside down', s: 'Its suction side is below',
    set: { lab: { kt: 85, f: 20 }, view: 'tail' }, labels: ['Tail load', 'Airflow', 'Limit'],
    b: `<p>The dark window shows a <b>cut through the tail</b>. The nose of the aircraft points to the right, so the air comes from the right. The green part is the elevator.</p>
<ul><li>The profile is curved <b>downwards</b>, like a wing upside down. The low pressure is on its <b>lower side</b>.</li><li>The air meets it <b>from above</b>: a <b>negative angle of attack</b>.</li><li>So a tail stalls when the air comes too steeply from <b>above</b>, and the flow leaves the <b>lower</b> side.</li></ul>`,
    acts: [['lab:f=0', 'Flaps up'], ['lab:f=20', 'Flaps 20'], ['lab:f=40', 'Flaps 40'], ['view:tuft', 'From below']],
    x: 'The tailplane stalls at a large negative angle of attack. The separation starts on the lower surface, because that is the suction side.',
    q: { q: 'On which side of the tailplane does the flow separate in a tailplane stall?', a: ['On the lower side', 'On the upper side', 'On both sides together', 'Only on the elevator hinge'], c: 0, why: 'The tail makes a download, so its suction side is below. That is where the flow separates.' } },
  { t: 'Air from above', s: 'The downwash of the wing',
    set: { lab: { kt: 85, f: 20 }, view: 'air' }, labels: ['Air from above', 'Downwash'],
    b: `<p>The wing makes lift by pushing air <b>down</b>. The tail flies in this <b>downwash</b>, so the air reaches it from above.</p>
<ul><li>Flaps up: little downwash at the tail, about +1°.</li><li>Flaps 20: about −9°.</li><li>Flaps 40: about −13°.</li><li>The <b>pitch attitude</b> matters too. With flaps down the aircraft flies nose low, and this turns the tail even more against the air.</li></ul>`,
    acts: [['lab:f=0', 'Flaps up'], ['lab:f=20', 'Flaps 20'], ['lab:f=40', 'Flaps 40'], ['view:tail', 'Cut through the tail']],
    x: 'Tail angle of attack = aircraft angle of attack + stabiliser setting − downwash angle. More flap means more downwash and a more negative tail angle of attack.',
    q: { q: 'Which change makes the tail angle of attack more negative?', a: ['Extending the flaps', 'Retracting the flaps', 'Flying slower at the same flap setting', 'Moving the centre of gravity aft'], c: 0, why: 'Flaps increase the downwash and lower the nose. Both move the tail towards its negative limit.' } },
  { t: 'When the tail works hard', s: 'Flaps and centre of gravity',
    set: { lab: { kt: 85, f: 20, cg: 15 }, view: 'side', show: 'forces' }, labels: ['Tail', 'Lift', 'Weight'],
    b: `<p>Compare the pink arrow. The tail pushes hardest with a <b>forward centre of gravity</b> and with <b>flaps</b>.</p>
<ul><li>Flaps move the lift of the wing <b>back</b>, so the nose-down moment grows.</li><li>A forward centre of gravity gives the lift a longer arm.</li><li>The elevator then has to be <b>further up</b>. That is not the stall yet, but the tail has less left in reserve.</li></ul>`,
    acts: [['lab:f=20,cg=15', 'Forward, flaps 20'], ['lab:f=20,cg=36', 'Aft, flaps 20'], ['lab:f=40,cg=15', 'Forward, flaps 40'], ['tab:lab', 'All sliders']],
    x: 'Largest tail download: forward centre of gravity, flaps fully extended. This is the most critical loading for a contaminated tailplane.',
    q: { q: 'Which loading and configuration demands the largest tail download?', a: ['Forward centre of gravity, flaps extended', 'Aft centre of gravity, flaps up', 'Aft centre of gravity, flaps extended', 'Forward centre of gravity, flaps up'], c: 0, why: 'Both increase the nose-down moment that the tail has to balance.' } },

  { g: 'Ice on the tail' },
  { t: 'The tail ices first', s: 'And you cannot see it',
    set: { lab: { kt: 85, f: 10, ice: 'boot' }, view: 'tuft' }, labels: ['Ice'],
    b: `<p>Look at the leading edge of the stabiliser. A <b>thin</b> profile with a <b>small nose radius</b> collects ice better than a thick one: small droplets cannot get out of its way.</p>
<ul><li>The tail can carry ice while the wing still looks <b>clean</b>.</li><li>Its ice can be thicker too, compared with its size.</li><li>From the cockpit you usually <b>cannot see</b> the tail. If there is ice on the wing, on a wiper or on a probe, expect ice on the tail.</li></ul>`,
    acts: [['lab:f=10,ice=clean', 'No ice'], ['lab:f=10,ice=inter', 'Inter-cycle ice'], ['lab:f=10,ice=boot', 'Failed-boot ice'], ['lab:f=10,ice=horn', 'Horn ice']],
    x: 'Collection efficiency is highest on thin surfaces with a small leading-edge radius. The tailplane therefore ices earlier and more than the wing.',
    q: { q: 'Why does the tailplane often collect ice before the wing?', a: ['It is thinner and has a smaller leading-edge radius', 'It is colder because of the altitude', 'It flies slower than the wing', 'It has no fuel inside'], c: 0, why: 'A small radius disturbs the air only a little ahead of it, so more droplets hit it.' } },
  { t: 'Ice moves the limit', s: 'The red line comes closer',
    set: { lab: { kt: 85, f: 20, ice: 'boot' }, view: 'tail' }, labels: ['Airflow', 'Limit', 'Ice'],
    b: `<p>Blue is the air that meets the tail. Red is the <b>limit</b>. Change only the ice and watch the red zone, not the blue arrow.</p>
<ul><li>Clean tail: limit near <b>−22°</b>. Far away.</li><li>Ice left between two boot cycles: about −19°.</li><li>22 minutes with failed boots: about <b>−13°</b>.</li><li>Glaze ice with horns: about −10°.</li></ul><p>NASA measured up to 50 % less maximum tail lift in the wind tunnel.</p>`,
    acts: [['lab:f=20,ice=clean', 'No ice'], ['lab:f=20,ice=inter', 'Inter-cycle'], ['lab:f=20,ice=boot', 'Failed boot'], ['lab:f=20,ice=horn', 'Horn ice']],
    x: 'Ice on the tailplane leading edge reduces the maximum (negative) lift coefficient and the critical angle of attack. The shape and roughness count more than the weight.',
    q: { q: 'What does leading-edge ice change on the tailplane?', a: ['It stalls at a smaller negative angle of attack', 'It stalls at a larger negative angle of attack', 'It only adds weight', 'It increases the download'], c: 0, why: 'The flow separates earlier behind the ice. The limit moves towards zero.' } },
  { t: 'The bubble below', s: 'Before the stall',
    set: { lab: { kt: 85, f: 30, ice: 'boot' }, view: 'tail' }, labels: ['Separated air', 'Ice'],
    b: `<p>Behind the ice the air cannot follow the surface. It forms a <b>separation bubble</b> on the lower side and touches down again further back.</p>
<ul><li>NASA saw the bubble reach about a <b>quarter of the chord</b> in flight.</li><li>It <b>pulses</b>. The pilot feels this in the yoke.</li><li>The tail still works. A few degrees more and the bubble <b>bursts</b>: the whole lower side separates.</li></ul>`,
    acts: [['lab:f=20,ice=boot', 'Flaps 20'], ['lab:f=30,ice=boot', 'Flaps 30: bubble'], ['lab:f=40,ice=horn', 'Flaps 40, horns: stalled'], ['view:tuft', 'Wool tufts from below']],
    x: 'A separation bubble behind ice is a warning stage: vibration of the controls, lighter or irregular control forces, trim changes.',
    q: { q: 'What does a pulsing yoke with flaps extended in icing suggest?', a: ['Separated flow at the tailplane and elevator', 'Propeller ice only', 'A normal effect of flaps', 'Low hydraulic pressure'], c: 0, why: 'The pulsing bubble acts on the elevator, and cables bring it to the yoke.' } },

  { g: 'Four ways to the limit' },
  { t: '1. More flap', s: 'The strongest effect',
    set: { run: 'flapice', view: 'tail' }, labels: ['Airflow', 'Limit', 'Tail load'],
    b: `<p>Same speed, same ice. The flaps come out in steps from 0 to 40. With every step the blue arrow turns towards the red zone.</p>
<ul><li>In the NASA flights, flaps 0 to 40 moved the tail by about <b>14°</b>. Nothing else has such an effect.</li><li>Here a little <b>inter-cycle ice</b> still leaves some room at flaps 40. With a failed boot there is none.</li><li>That is why most of these accidents begin <b>while or just after flaps are extended</b>.</li></ul>`,
    acts: [['run:flapice', 'With a little ice'], ['run:flapseq', 'Without ice'], ['view:air', 'See the downwash'], ['cmp:flaps', 'Flaps 10, 20, 40']],
    x: 'Typical moment of a tailplane stall: on approach, at or shortly after flap extension, near the maximum flap speed.',
    q: { q: 'When is a tailplane stall most likely?', a: ['During or just after flap extension on approach', 'In cruise with flaps up', 'During the take-off roll', 'While the flaps are retracted in climb'], c: 0, why: 'Flap extension changes the tail angle of attack more than anything else.' } },
  { t: '2. More speed', s: 'The opposite of the wing',
    set: { lab: { kt: 70, f: 20, ice: 'horn' }, view: 'tail' }, labels: ['Airflow', 'Limit'],
    b: `<p>Change only the <b>speed</b>. The wing likes speed, the iced tail does not.</p>
<ul><li>Faster means a <b>smaller angle of attack</b> of the aircraft. The nose is lower, and the air meets the tail more from above.</li><li>So an aircraft with an iced tail has <b>two stall limits</b>: a low speed for the wing and a <b>high speed for the tail</b>.</li><li>“A few knots extra for the ice” protects the wing. With full flap it takes margin from the tail.</li></ul>`,
    acts: [['lab:kt=70,f=20,ice=horn', '70 kt'], ['lab:kt=90,f=20,ice=horn', '90 kt'], ['lab:kt=110,f=20,ice=horn', '110 kt'], ['scn:speed', 'See it happen']],
    x: 'With flaps extended, higher speed makes the tail angle of attack more negative. A wing stalls when slow, a contaminated tailplane when fast.',
    q: { q: 'Flaps are extended and the tail is iced. What does a higher airspeed do?', a: ['It brings the tailplane closer to its stall', 'It moves the tailplane away from its stall', 'It has no effect on the tail', 'It stalls the wing'], c: 0, why: 'The angle of attack of the aircraft becomes smaller, so the tail meets the air from further above.' } },
  { t: '3. More power', s: 'Slipstream and downwash',
    set: { lab: { kt: 80, f: 40, ice: 'boot', CT: 0 }, view: 'tail' }, labels: ['Airflow', 'Limit', 'Separated air'],
    b: `<p>Now the <b>power</b>. The propellers blow air over the flapped wing. It makes more downwash, and the tail feels it.</p>
<ul><li>On NASA’s Twin Otter with flaps 40, going from idle to approach power moved the tail by about 3°. At flaps 10 it was even more.</li><li>So full power, right in a wing stall, can finish off an <b>iced tail</b>.</li><li>This depends on the <b>aircraft type</b>: propeller position, tail height, thrust line. Your flight manual decides.</li></ul>`,
    acts: [['lab:kt=80,f=40,ice=boot,CT=0', 'Idle'], ['lab:kt=80,f=40,ice=boot,CT=0.1', 'Approach power'], ['lab:kt=80,f=40,ice=boot,CT=0.2', 'High power'], ['view:air', 'See the downwash']],
    x: 'On many propeller aircraft more power increases the downwash at the tail. The effect of power on a tailplane stall is type specific.',
    q: { q: 'Why can added power make a tailplane stall worse on a propeller aircraft?', a: ['Slipstream over the flaps increases the downwash', 'It makes the ice heavier', 'It lowers the centre of gravity', 'It cools the tail'], c: 0, why: 'More downwash means a more negative angle of attack at the tail.' } },
  { t: '4. Pushing the yoke', s: 'The nose-down push',
    set: { run: 'push', view: 'tail' }, labels: ['Airflow', 'Limit', 'Suction'],
    b: `<p>First a shallow dive, then a pull, then the pilot <b>pushes</b> towards zero g. The tail swings <b>up</b> and meets even more air from above.</p>
<ul><li>Clean tail: you push, and you have to <b>keep pushing</b>.</li><li>Iced tail: the force <b>reverses</b>. The yoke goes forward by itself and the pilot must <b>pull</b> to stop it.</li><li>This test is a <b>pushover</b>. Large aeroplanes must show it without such a reversal.</li></ul>`,
    acts: [['run:push', 'Iced tail'], ['run:pushclean', 'Clean tail'], ['view:side', 'From the side'], ['slow:0.5', 'Slow motion']],
    x: 'The zero-g pushover checks a design for tailplane stall in icing. There must be no control force reversal.',
    q: { q: 'Which flight test shows if a tailplane is prone to ice-contaminated stall?', a: ['A pushover towards zero g', 'A steep turn', 'A maximum climb', 'A sideslip to landing'], c: 0, why: 'Pushing gives the tail its largest negative angle of attack.' } },

  { g: 'Recognise it' },
  { t: 'Signs before the stall', s: 'Feel the yoke',
    set: { scn: 'power,none', view: 'tail' }, labels: ['Separated air', 'Airflow', 'Limit'],
    b: `<p>Watch the yoke at the bottom left and its force on the right while the power comes up. The signs are in the <b>controls</b>, not in the aircraft:</p>
<ul><li>The yoke <b>pulses</b>, the airframe stays calm.</li><li>The aircraft is <b>hard to trim</b>. The pull grows, or the yoke feels strangely light.</li><li>The nose <b>wanders</b> and you start to chase it.</li><li>The yoke wants to move <b>forward</b>.</li></ul><p>There is <b>no stall warning</b>. It only watches the wing.</p>`,
    acts: [['scn:power,none', 'Play again'], ['view:behind', 'From behind'], ['view:tuft', 'Wool tufts'], ['slow:0.5', 'Slow motion']],
    x: 'Cues of an incipient tailplane stall: vibration in the controls, trim problems, pitch oscillations, lightening or reversal of the control force, sudden nose-down pitch.',
    q: { q: 'Which cue fits a tailplane stall rather than a wing stall?', a: ['Vibration in the yoke, but not in the airframe', 'Stick shaker and airframe buffet', 'A wing drop at low speed', 'A high nose attitude and falling speed'], c: 0, why: 'The separated flow is at the elevator. Cables carry it to the yoke.' } },
  { t: 'The yoke tears forward', s: 'Why your hands get a surprise',
    set: { scn: 'power,late', view: 'tail' }, labels: ['Suction', 'Elevator', 'Separated air'],
    b: `<p>Look at the orange arrow. When the lower side separates, <b>low pressure sucks the elevator down</b>. The elevator is joined to the yoke by cables.</p>
<ul><li>So the yoke is <b>snatched forward</b> out of your hands, and the elevator adds to the dive.</li><li>NASA measured a pull of about <b>170 lb</b> (750 N) to get it back.</li><li>With <b>powered controls</b> you do not feel this force. The nose still drops.</li></ul>`,
    acts: [['scn:power,late', 'Play again'], ['view:behind', 'From behind'], ['view:tuft', 'Wool tufts'], ['slow:0.5', 'Slow motion']],
    x: 'With reversible (cable) controls the elevator hinge moment changes in a tailplane stall and pulls the yoke forward. Irreversible powered elevators do not transmit this.',
    q: { q: 'Why does the yoke move forward by itself on an aircraft with cable controls?', a: ['Low pressure below the elevator pulls it down', 'The trim motor runs away', 'The pilot relaxes the pull', 'The stick pusher works'], c: 0, why: 'Separated flow puts suction on the lower side of the elevator. The hinge moment drives the elevator down and the yoke forward.' } },
  { t: 'The autopilot hides it', s: 'Hand on the yoke in icing',
    set: { scn: 'ap', view: 'behind' }, labels: ['Tail'],
    b: `<p>The autopilot flies the approach. It holds the growing force and tells <b>nobody</b>. When it can no longer hold, it disconnects, and the nose drops at low height.</p>
<ul><li>All signs from the last two lessons are in the yoke. With the autopilot on you miss them.</li><li>So in icing many manuals want you to <b>hand fly</b> from time to time, or before and during flap extension.</li><li>Watch the <b>trim</b>: unusual trimming is a sign too.</li></ul>`,
    acts: [['scn:ap', 'Right recovery'], ['scn:ap,none', 'Nobody reacts'], ['view:tail', 'Cut through the tail'], ['view:path', 'Flight path']],
    x: 'The autopilot can mask tactile cues and trim changes. Follow the flight manual limits for autopilot use in icing.',
    q: { q: 'Why is long autopilot use in severe icing a risk?', a: ['It hides changes in control force and trim', 'It melts the ice on one side only', 'It increases the stall speed', 'It retracts the flaps'], c: 0, why: 'The autopilot holds against the change until it reaches its limit. Then the pilot gets the aircraft suddenly and out of trim.' } },

  { g: 'The recovery' },
  { t: 'The NASA flight', s: 'Undo what you just did',
    set: { scn: 'power', view: 'path' },
    b: `<p>A real test flight, recalculated: failed-boot ice, <b>flaps 40, 85 kt</b>. The crew raised the power slowly. The nose fell to about <b>−37°</b> within three seconds.</p>
<ul><li>They were ready and reacted in little more than a second. They still lost about 300 ft.</li><li>Their rule: <b>undo what you just did</b>. Power back, pull the yoke, flaps back.</li><li>The whole event began with one small change.</li></ul>`,
    acts: [['scn:power', 'Play again'], ['view:behind', 'From behind'], ['view:tail', 'Cut through the tail'], ['slow:0.5', 'Slow motion']],
    x: 'First rule after a sudden pitch-down with flaps: go back to the last good configuration.',
    q: { q: 'The flaps have just been extended to landing in icing, and the nose suddenly drops. What was probably the trigger?', a: ['The flap extension', 'The landing gear warning', 'The lower outside temperature', 'The radio altimeter'], c: 0, why: 'The last change moved the tail over its limit. So the first idea is to undo it.' } },
  { t: 'Pull, flaps back', s: 'The reverse of a wing stall',
    set: { scn: 'flap', view: 'tail' }, labels: ['Airflow', 'Limit', 'Suction'],
    b: `<p>Flaps go from 20 to 40 on approach, and the tail stalls. The message at the top left follows the pilot:</p>
<ul><li><b>Pull</b> the yoke back, hard if needed. Elevator up helps the tail to push down again.</li><li><b>Flaps back</b> to the last setting. This removes the cause, but it takes seconds.</li><li><b>Power</b>: as your flight manual says. Here it is reduced, because more power loads this tail.</li><li>Then <b>ease the pull</b>, or the wing stalls next.</li></ul>`,
    acts: [['scn:flap', 'Play again'], ['view:behind', 'From behind'], ['view:path', 'Flight path'], ['hand:flap', 'Try it yourself']],
    x: 'Tailplane stall: pull back, retract the flaps to the previous setting, power according to the flight manual, no abrupt changes.',
    q: { q: 'What is the right first action in a confirmed tailplane stall after flap extension?', a: ['Pull back and return the flaps to the previous setting', 'Push forward and add full power', 'Extend the flaps further', 'Lower the nose to gain speed'], c: 0, why: 'Pulling restores the download, less flap brings the tail angle back below its limit.' } },
  { t: 'The wrong recovery', s: 'Push and power',
    set: { cmp: 'swap', view: 'path' },
    b: `<p>Two aircraft, the same tailplane stall. Green pulls and takes the flaps back. Orange does what every pilot has practised for the <b>wing</b>: push and full power.</p>
<ul><li>Pushing turns the tail <b>further</b> over its limit.</li><li>Speed and power do the same.</li><li>The dive gets steeper. On approach there is no height for that.</li></ul>`,
    acts: [['cmp:swap', 'Compare again'], ['cmp:tail', 'Early, late, never'], ['view:side', 'Side by side'], ['scn:power,wrong', 'Only the wrong one']],
    x: 'Applying the wing stall recovery to a tailplane stall makes it worse, and the other way round. Identification comes first.',
    q: { q: 'Why does pushing the yoke make a tailplane stall worse?', a: ['It makes the tail angle of attack even more negative', 'It retracts the flaps', 'It increases the angle of attack of the wing', 'It stops the de-icing boots'], c: 0, why: 'The nose goes down, the tail swings up and meets the air from further above.' } },
  { t: 'The wing stall', s: 'Everything the other way round',
    set: { cmp: 'wing', view: 'path' },
    b: `<p>Now the <b>wing</b> has ice, and the speed is low. The signs are different: the whole <b>airframe shakes</b>, the <b>stall warning</b> sounds, the speed is near the stall.</p>
<ul><li>Green: <b>push</b>, then power, flaps stay. The wing flies again.</li><li>Orange: pulls and raises the flaps, as if it were the tail. The wing stays stalled.</li><li>Wing stalls are <b>far more common</b> than tail stalls.</li></ul>`,
    acts: [['cmp:wing', 'Compare again'], ['scn:wing', 'Only the right one'], ['scn:wing,wrong', 'Only the wrong one'], ['view:side', 'Side by side']],
    x: 'Stall warning, stick shaker or airframe buffet at low speed: treat it as a wing stall. Lower the angle of attack first.',
    q: { q: 'The stick shaker works at low speed in icing. What do you do first?', a: ['Reduce the angle of attack: push', 'Pull back firmly', 'Retract the flaps', 'Reduce power'], c: 0, why: 'The stall warning measures the wing. A wing stall needs a smaller angle of attack.' } },
  { t: 'Which one is it?', s: 'Four questions in one second',
    set: { scn: 'wing,none', view: 'side' },
    b: `<p>You have little time, so decide before the approach what you would look for:</p>
<ul><li><b>What did I just change?</b> Flaps down: think of the tail. Speed lost: think of the wing.</li><li><b>Where do I feel it?</b> Yoke: tail. Airframe: wing.</li><li><b>Is there a stall warning?</b> It belongs to the wing.</li><li><b>How fast?</b> Near the flap limit: tail. Near the stall speed: wing.</li></ul>`,
    acts: [['scn:wing,none', 'The wing stalls'], ['scn:flap,none', 'The tail stalls'], ['view:tail', 'Look at the tail'], ['tab:practice', 'Practise it']],
    x: 'Tail: after flap extension, higher speed, yoke moves forward, no warning. Wing: low speed, airframe buffet, warning. When in doubt, a stall warning means wing.',
    q: { q: 'Speed near the maximum for the flaps, flaps just extended, yoke snatched forward, no stall warning. What is it?', a: ['A tailplane stall', 'A wing stall', 'A spin', 'An engine failure'], c: 0, why: 'All four facts fit the tail: configuration change, high speed, force in the yoke and a silent warning.' } },

  { g: 'Prevention and real accidents' },
  { t: 'Less flap, more margin', s: 'The best recovery is none',
    set: { cmp: 'flaps', view: 'path' },
    b: `<p>Three aircraft with the <b>same ice</b> at 85 kt. One lands with flaps 10, one with 20, one with 40. Compare the angles on the right.</p>
<ul><li>For flights in icing the manual may limit the flaps. For NASA’s Twin Otter that was <b>10°</b>.</li><li>Less flap means a <b>higher approach speed</b> and a longer landing. Check the distance.</li><li>Extend flaps <b>step by step</b>, high enough, and wait after each step.</li></ul>`,
    acts: [['cmp:flaps', 'Compare again'], ['run:safe', 'Flaps 10 all the way'], ['cmp:ice', 'Three kinds of ice'], ['tab:lab', 'Try all sliders']],
    x: 'With known or suspected tail ice: reduced flap setting as the flight manual says, speed not above the recommended value, smooth changes, no abrupt nose-down inputs.',
    q: { q: 'You suspect ice on the tail. How do you plan the landing?', a: ['With a reduced flap setting as the flight manual says', 'With full flaps to land slowly', 'With full flaps and extra speed', 'With flaps extended late at 200 ft'], c: 0, why: 'Less flap keeps the tail angle small. Late full flap would leave no height to recover.' } },
  { t: 'Use the boots', s: 'And what the rules demand',
    set: { lab: { kt: 85, f: 40, ice: 'inter' }, view: 'tail' }, labels: ['Ice', 'Airflow', 'Limit'],
    b: `<p>Ice left <b>between</b> two boot cycles costs only a little. After <b>22 minutes</b> without boots most of the reserve was gone.</p>
<ul><li>Switch ice protection on <b>early</b>, as the manual says, and also before extending flaps.</li><li>Newer aeroplanes certified for icing had to show <b>no force reversal</b> in the pushover, even with ice on the tail.</li><li>FAA guidance: stay within the flight manual limits, and a certified aeroplane should not get there. <b>Severe icing</b> is outside those limits.</li></ul>`,
    acts: [['lab:f=40,ice=inter', 'Boots working'], ['lab:f=40,ice=boot', 'Boots failed'], ['run:pushclean', 'Pushover, clean tail'], ['run:push', 'Pushover, iced tail']],
    x: 'Tail ice protection on in icing, including before flap extension. Leave severe icing immediately: no aircraft is certified for unlimited flight in it.',
    q: { q: 'What do the ice protection systems of the tail achieve?', a: ['They keep the critical angle of the tail close to its clean value', 'They remove the downwash', 'They make full flaps safe in severe icing', 'They warn of a tailplane stall'], c: 0, why: 'Less ice means the limit stays far away. Severe icing can still be more than the system can handle.' } },
  { t: 'Stockholm 1977', s: 'Full flaps with a cool tail heater',
    set: { scn: 'flap,none', view: 'path' },
    b: `<p>15 January 1977, <b>Linjeflyg 618</b>, a Vickers Viscount on approach to Stockholm Bromma. Two engines had run at low power for a long time, so the <b>tail anti-icing was too cool</b>.</p>
<ul><li>The flaps went to <b>full</b>. The nose dropped at about 1,150 ft.</li><li>The aircraft crashed 4.5 km before the runway. All <b>22</b> on board died.</li><li>The model shows the pattern with the Twin Otter, not a copy of the flight.</li></ul>`,
    acts: [['scn:flap,none', 'No recovery'], ['scn:flap', 'With recovery'], ['cmp:tail', 'Early, late, never'], ['view:behind', 'From behind']],
    x: 'NASA counted 16 accidents with 139 deaths linked to tailplane icing. Common pattern: ice, approach, flap extension, sudden pitch-down with little height.',
    q: { q: 'What do most tailplane icing accidents have in common?', a: ['Flap extension on approach at low height', 'Cruise at high altitude', 'Take-off with contaminated wings', 'Engine failure in climb'], c: 0, why: 'The flaps move the tail over its limit, and there is not enough height left.' } },
  { t: 'The trap', s: 'Colgan Air 3407, 2009',
    set: { scn: 'wing,wrong', view: 'side' },
    b: `<p>A Q400 near Buffalo got too slow. The <b>stick shaker</b> worked, and the captain <b>pulled</b>. It was a wing stall. 50 people died.</p>
<ul><li>The flaps were raised as well. It looked like the recovery for the tail, but the investigators thought this <b>unlikely</b> to be the intention.</li><li>They found no sign that the Q400 can have a tailplane stall, and warned: training it for such types may teach the <b>wrong reflex</b>.</li><li>So learn the type first. A stall warning means <b>wing</b>.</li></ul>`,
    acts: [['scn:wing,wrong', 'Pull at the warning'], ['scn:wing', 'Push at the warning'], ['cmp:wing', 'Compare'], ['view:path', 'Flight path']],
    x: 'Do not use the tailplane recovery on a stall warning. Know from the flight manual whether your type is affected at all.',
    q: { q: 'What is the main lesson of Colgan Air 3407 for this topic?', a: ['A stall warning means wing stall: reduce the angle of attack', 'Pull whenever there is ice', 'The Q400 often has tailplane stalls', 'Flaps should be raised at every stall warning'], c: 0, why: 'The warning watches the wing. Pulling keeps the wing stalled.' } },
  { t: 'Your turn', s: 'Grab, pull, flaps back',
    set: { hand: 'flap', view: 'behind' },
    b: `<p>Your colleague flies until it happens. Then the yoke tears forward and the aircraft is <b>yours</b>. The message at the top left tells you the next step.</p>
<ul><li><b>Grab</b> the yoke and drag it down to pull, or use the arrow keys.</li><li>Tap <b>flaps 20</b>, move the power lever down.</li><li>Ease the pull when the nose comes up.</li></ul><p>“Surprise” hides which stall comes. Decide first.</p>`,
    acts: [['hand:flap', 'Tail stall'], ['hand:wing', 'Wing stall'], ['hand:rnd', 'Surprise'], ['tab:fly', 'More to fly']],
    x: 'Say it aloud. Tail: pull, flaps back, power as the manual says. Wing: push, power, flaps stay.',
    q: { q: 'Which pair is right?', a: ['Tail stall: pull and flaps back. Wing stall: push', 'Tail stall: push. Wing stall: pull', 'Both: push and full power', 'Both: pull and flaps back'], c: 0, why: 'The tail works upside down, so its recovery is the reverse of the wing.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'tailplane-stall', open: setupLesson, act, isActive: lesActive }); }
const labArg = v => Object.fromEntries(v.split(',').map(p => { const [k, x] = p.split('='); return [k, k === 'ice' ? x : +x]; }));
function setupLesson(k) {
  const s = lessonItems[k].set; S.slow = 1; S.show = s.show || ''; PR.on = false;
  if (s.lab) lab(s.lab); else if (s.run) runScr(s.run); else if (s.cmp) compare(s.cmp); else if (s.hand) hand(s.hand); else demo(...s.scn.split(',')); viewsFor(s.view);
}
// Knöpfe: «scn:vorführung,technik», «cmp:…», «run:…», «lab:kt=…,f=…,CT=…,ice=…,cg=…», «hand:…» (selbst fliegen), «view:…», «slow:0.5», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), L = LES && LES.current >= 0 ? lessonItems[LES.current].set : {};
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { if (S.mode === 'cmp' && !['path', 'behind', 'side'].includes(v)) demo(CMP[S.cmp].scn, 'ok'); if (S.mode === 'lab' && v === 'path') demo('flap'); viewsFor(v); return; } if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; syncUi(); return; }
  S.show = L.show || ''; const o = S.mode;
  if (k === 'lab') { const q = Object.assign({}, LAB0, L.lab || {}, labArg(v)); if (S.mode === 'lab') { labSet(q); syncUi(); } else { lab(q); viewsFor(''); } return; }
  if (k === 'scn') { const [a, b] = v.split(','); demo(a, b); } else if (k === 'cmp') compare(v); else if (k === 'run') runScr(v); else if (k === 'hand') hand(v);
  viewsFor(k === 'hand' && S.view === 'path' ? 'behind' : k === 'cmp' ? 'path' : o === 'cmp' && S.view === 'path' && k !== 'scn' ? 'behind' : '');
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), [a, b] = v.split(','), L = LES && LES.current >= 0 ? lessonItems[LES.current].set : {};
  if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'run') return S.mode === 'fly' && S.who === 'run' && S.run === v; if (k === 'cmp') return S.mode === 'cmp' && S.cmp === v;
  if (k === 'lab') { const o = Object.assign({}, LAB0, L.lab || {}, labArg(v)); return S.mode === 'lab' && Object.keys(LAB0).every(q => LAB[q] === o[q]); }
  if (k === 'hand') return S.mode === 'fly' && S.who === 'user' && S.pick === v; if (k === 'scn') return S.mode === 'fly' && S.who === 'demo' && S.scn === a && S.tech === (b || 'ok'); return false;
}
