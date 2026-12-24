// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Regler, Vorführung oder Vergleich, Ansicht und Zusatz im Bild ein.
// Inhalt nach EASA-Lernzielen 081 (Strömungsabriss, Pfeilflügel, Super Stall, Stick Shaker, Stick Pusher), NASA TM X-56882, TN D-3370,
// Cunningham u. a. 2018 (NASA), FAA AC 120-109A und Unfallberichten.
const LESSONS = [
  { g: 'Why build a T-tail?' },
  { t: 'Tail on top of the fin', s: 'Clean air in normal flight',
    set: { lab: { a: 5 }, view: 'wake' }, labels: ['Tailplane'],
    b: `<p>This is a Bombardier <b>CRJ900</b>. Its engines sit at the rear fuselage, so the tailplane had to move <b>up</b>, to the top of the fin. That shape is called a <b>T-tail</b>.</p>
<ul><li>Up there it flies in clean air, above the downwash of the wing and the jet of the engines.</li><li>It is far back on the swept fin, so it has a long arm.</li><li>It also works like an <b>end plate</b>: the fin loses less air over its tip and works better.</li></ul>`,
    acts: [['lab:a=5', 'CRJ900, T-tail'], ['lab:a=5,pl=L', 'A321neo, low tail'], ['view:behind', 'From behind']],
    x: 'T-tail advantages: little downwash at the tailplane, an end-plate effect on the fin, and room for engines at the rear fuselage.',
    q: { q: 'Which is an advantage of a T-tail in normal flight?', a: ['The tailplane works outside most of the downwash of the wing', 'The fin can be lighter because it carries no tailplane', 'The wing stalls later', 'The elevator needs no trim'], c: 0, why: 'High up the air is hardly disturbed by the wing. The fin becomes heavier, because it must carry the tailplane.' } },
  { t: 'The price', s: 'It works well, up to one point',
    set: { lab: { a: 5 }, view: 'side' }, labels: ['α', 'Airflow'],
    b: `<p>The dashed line shows where the <b>nose</b> points. The blue line shows the <b>flight path</b>. The angle between them is the <b>angle of attack</b>, α.</p>
<ul><li>At 5° the air flows cleanly along the wing.</li><li>At 14° it starts to separate at the trailing edge. Red is separated air.</li><li>At 30° the whole upper side is red, and the tail sits in the middle of the wake.</li></ul><p>Step through the angles and watch the tail.</p>`,
    acts: [['lab:a=5', 'α 5°'], ['lab:a=14', 'α 14°'], ['lab:a=20', 'α 20°'], ['lab:a=30', 'α 30°']],
    x: 'The angle of attack is measured between the chord line and the airflow. It is not the pitch attitude.',
    q: { q: 'What is the angle of attack?', a: ['The angle between the wing chord and the airflow', 'The angle between the nose and the horizon', 'The angle between the flight path and the horizon', 'The angle between the wing and the fuselage'], c: 0, why: 'Attitude and angle of attack can be completely different. In a deep stall this becomes deadly.' } },
  { g: 'How a swept wing stalls' },
  { t: 'The tips let go first', s: 'And the nose wants to rise',
    set: { lab: { a: 15 }, view: 'behind' }, labels: [],
    b: `<p>On a swept wing the boundary layer drifts <b>outwards</b>. So the outer wing tends to stall first.</p>
<ul><li>The outer wing lies <b>behind</b> the centre of gravity.</li><li>When its lift goes, the lift that is left acts further <b>forward</b>.</li><li>The result is a <b>pitch-up</b>: the nose rises by itself, just when it should drop.</li></ul><p>Designers fight this with twist, fences, vortilons and slats, so that the inner wing stalls first. Pitch-up can still return deeper in the stall.</p>`,
    acts: [['lab:a=12', 'α 12°'], ['lab:a=15', 'α 15°'], ['lab:a=18', 'α 18°'], ['view:side', 'From the side']],
    x: 'Swept wing: tip stall first, centre of pressure moves forward and inwards, pitch-up tendency.',
    q: { q: 'Why does a tip stall on a swept wing cause a pitch-up?', a: ['The centre of pressure moves forward', 'The centre of pressure moves aft', 'The tailplane stalls first', 'The drag of the tips falls'], c: 0, why: 'The tips are behind the centre of gravity. Without their lift, the rest pulls the nose up.' } },
  { t: 'Weight, thrust and speed', s: 'How the aircraft gets there',
    set: { scn: 'shaker,ok', view: 'side' }, labels: ['α'],
    b: `<p>The pilot holds the height with the thrust at idle. The speed falls, so he must raise the nose more and more.</p>
<ul><li>Lift must stay equal to weight. Less speed needs <b>more angle of attack</b>.</li><li>Watch the yellow and red band at the top right: that is the angle of attack.</li><li>At about 12.5° the warning comes. He pushes at once and loses about <b>650 ft</b> with idle thrust at first.</li></ul>`,
    acts: [['scn:shaker,ok', 'Reacts at once'], ['scn:shaker,late', 'Waits 6 s'], ['view:path', 'Flight path'], ['view:behind', 'From behind']],
    x: 'A wing stalls at its critical angle of attack, at any speed, weight or attitude.',
    q: { q: 'What decides whether a wing stalls?', a: ['The angle of attack', 'The indicated airspeed only', 'The pitch attitude', 'The thrust setting'], c: 0, why: 'The stall speed changes with weight and load factor. The critical angle stays.' } },
  { g: 'The tail in the shadow' },
  { t: 'Into the wake', s: 'The deep stall in one picture',
    set: { lab: { a: 35 }, view: 'wake' }, labels: ['Wake of the wing', 'Tailplane'],
    b: `<p>At a large angle of attack the wing leaves a wide band of <b>slow, turbulent air</b>. The T-tail sinks right into it.</p>
<ul><li>The tailplane needs fast air to make a force. In the wake it finds little.</li><li>At 35° the tail has only about <b>30 %</b> of its power left. The elevator moves and almost nothing happens.</li><li>So the nose cannot be brought down. This is the <b>deep stall</b>, also called <b>super stall</b>.</li></ul>`,
    acts: [['lab:a=10', 'α 10°'], ['lab:a=20', 'α 20°'], ['lab:a=35', 'α 35°'], ['lab:a=55', 'α 55°'], ['view:tail', 'Close to the tail']],
    x: 'Deep stall: the wing is stalled, the T-tail lies in its wake, and the elevator loses its effect. The aircraft stays stalled.',
    q: { q: 'What is typical of a deep stall?', a: ['The tailplane lies in the turbulent wake of the stalled wing', 'The tailplane stalls because of ice', 'The wing stalls at very high Mach number', 'Only one wing stalls'], c: 0, why: 'The wake robs the tail of its dynamic pressure. The elevator can no longer lower the nose.' } },
  { t: 'Engines make it worse', s: 'Two more wakes',
    set: { lab: { a: 32 }, view: 'behind' }, labels: ['Wake of the nacelles', 'Wake of the wing'],
    b: `<p>The engine <b>nacelles</b> of the CRJ900 stand just ahead of the tail. At large angles of attack they leave their own wake, drawn in orange.</p>
<ul><li>Both wakes together hide the <b>inner part</b> of the tailplane.</li><li>A NASA wind tunnel study in 1965 found about <b>30 %</b> tail efficiency for a T-tail at 35°, and about <b>70 %</b> for a low tail.</li><li>The tips of the tailplane may still reach clean air. The DC-9 got a <b>wider tailplane</b> for this reason.</li></ul>`,
    acts: [['lab:a=20', 'α 20°'], ['lab:a=32', 'α 32°'], ['view:wake', 'From the side'], ['view:tail', 'Close to the tail']],
    x: 'Rear engines and a T-tail go together, and the nacelle wake adds to the wing wake at high angles of attack.',
    q: { q: 'Which layout is most prone to deep stall?', a: ['Swept wing, T-tail, engines at the rear fuselage', 'Straight wing, low tail, engines on the wing', 'Swept wing, low tail, engines on the wing', 'Canard with a rear wing'], c: 0, why: 'Pitch-up from the swept wing and a tail in the wake of wing and nacelles come together.' } },
  { t: 'Why a low tail is safer', s: 'The A321neo at the same angle',
    set: { lab: { a: 35, pl: 'L' }, view: 'wake' }, labels: ['Tailplane'],
    b: `<p>The tailplane of the <b>A321neo</b> sits low on the fuselage. When the nose goes up, the tail goes <b>down</b>, out of the wake.</p>
<ul><li>At 35° it still has about <b>70 %</b> of its power.</li><li>The push therefore works at any angle.</li><li>Its nose also wants to drop by itself after the stall. That is the behaviour everybody hopes for.</li></ul>`,
    acts: [['lab:a=35,pl=L', 'A321neo, 35°'], ['lab:a=35', 'CRJ900, 35°'], ['cmp:tail', 'Fly both']],
    x: 'A low tailplane moves below the wing wake as the angle of attack grows. It stays effective and gives a nose-down moment.',
    q: { q: 'Why is a low-tail aircraft less likely to get locked in a stall?', a: ['Its tailplane is below the wake at high angles of attack', 'Its wing cannot stall', 'Its elevator is always larger', 'Its engines blow the wake away'], c: 0, why: 'The tail sinks out of the wake when the nose rises, so the elevator keeps its bite.' } },
  { g: 'Locked in' },
  { t: 'The moment curve', s: 'Who wins: nose up or nose down?',
    set: { lab: { a: 35, de: -20, cg: 40 }, view: 'side' }, labels: ['Weak', 'Strong', 'Nose-', 'α'],
    b: `<p>The coloured arc at the tail shows the <b>pitching moment</b>. Green turns the nose down, red turns it up. In the Tunnel tab you see it as a curve.</p>
<ul><li>At 10° a full push gives a strong green arc.</li><li>At 35° the same push gives only a <b>thin</b> one.</li><li>Released controls give almost nothing. The aircraft feels no need to leave.</li></ul>`,
    acts: [['lab:a=10,de=-20,cg=40', 'Push at 10°'], ['lab:a=35,de=-20,cg=40', 'Push at 35°'], ['lab:a=35,de=0,cg=40', 'Released at 35°'], ['tab:lab', 'Show the curve']],
    x: 'Recovery is possible as long as full nose-down elevator still gives a nose-down moment at every angle of attack.',
    q: { q: 'What must a designer guarantee for recovery from high angles of attack?', a: ['Full nose-down elevator gives a nose-down moment at every angle', 'The elevator never needs more than half its travel', 'The nose rises when the wing stalls', 'The tailplane stays in the wake'], c: 0, why: 'If the curve for full push crosses zero, there is an angle from which the aircraft cannot leave.' } },
  { t: 'Trapped', s: 'Nose level, falling like a stone',
    set: { scn: 'deep,none', view: 'side' }, labels: ['α', 'Nose', 'Flight path'],
    b: `<p>A test flight with the pusher switched off. The pilot pulls past the stall and then <b>lets go</b>.</p>
<ul><li>The aircraft settles at about <b>40°</b> angle of attack.</li><li>Look at the horizon: the nose is <b>nearly level</b>. It looks harmless.</li><li>But the aircraft falls at about <b>10,000 ft per minute</b>, with little speed.</li></ul><p>The view out of the window does not tell you. Altimeter and vertical speed do.</p>`,
    acts: [['scn:deep,none', 'Let go'], ['scn:deep,wrong', 'Keep pulling'], ['view:path', 'Flight path'], ['view:wake', 'The wake']],
    x: 'Signs of a deep stall: nearly level attitude, low airspeed, very high rate of descent, elevator without effect.',
    q: { q: 'Which picture fits an established deep stall?', a: ['Nose nearly level, low speed, very high rate of descent', 'Nose steeply down, speed rising fast', 'Nose level, speed normal, height constant', 'Steep bank, high load factor'], c: 0, why: 'The flight path points steeply down while the nose stays near the horizon. The difference is the angle of attack.' } },
  { t: 'The centre of gravity', s: 'Aft loading closes the door',
    set: { cmp: 'cg', view: 'path' }, labels: ['CG'],
    b: `<p>Two CRJ900 do the same: past the stall, then release. Only the <b>loading</b> is different.</p>
<ul><li>CG <b>25 %</b>: the weight is ahead of the lift. The nose falls and the wing flies again.</li><li>CG <b>40 %</b>: the nose stays up. The aircraft is trapped.</li></ul><p>25 % and 40 % are the two ends of the NASA wind tunnel tests, not limits of the CRJ900.</p>`,
    acts: [['cmp:cg', 'Both together'], ['lab:a=35,cg=25', '35° with CG 25 %'], ['lab:a=35,cg=40', '35° with CG 40 %'], ['tab:lab', 'Move the CG']],
    x: 'An aft centre of gravity reduces the nose-down moment. It makes entry easier and recovery harder.',
    q: { q: 'How does an aft centre of gravity influence a deep stall?', a: ['It makes recovery harder', 'It makes recovery easier', 'It has no influence', 'It prevents the pitch-up'], c: 0, why: 'The lift acts closer to, or even ahead of, the centre of gravity. Less moment is left to lower the nose.' } },
  { t: 'The trim trap', s: 'The stabiliser fights the elevator',
    set: { cmp: 'trim', view: 'path' }, labels: ['Push'],
    b: `<p>While the speed fell, the <b>stabiliser</b> trimmed fully nose-up. An autopilot that holds the height does this quietly.</p>
<ul><li>Both pilots notice it late, then push fully.</li><li>One also trims <b>nose-down</b>. His aircraft recovers.</li><li>The other one does not trim. The stabiliser is much larger than the elevator, and it <b>wins</b>.</li></ul>`,
    acts: [['cmp:trim', 'Both together'], ['scn:trim,ok', 'Push and trim'], ['lab:a=35,de=-20,cg=40,st=10', 'Full push, trim up'], ['lab:a=35,de=-20,cg=40,st=0', 'Full push, trim neutral']],
    x: 'If the elevator alone is not enough, trim nose-down as needed. It is part of the FAA stall recovery template.',
    q: { q: 'Full nose-down elevator does not lower the nose, the stabiliser is trimmed far nose-up. What helps?', a: ['Trim nose-down while holding the push', 'Release the elevator', 'Trim further nose-up', 'Extend the speed brakes'], c: 0, why: 'The stabiliser works against the elevator. Trimming it back gives the push its effect.' } },
  { t: 'Help from the servo tab', s: 'Why early jets were caught',
    set: { cmp: 'drive', view: 'path' }, labels: ['Hydraulic', 'Tab-driven'],
    b: `<p>Some early T-tail jets had no hydraulic elevator. The column moved a small <b>tab</b>, and the airflow moved the elevator.</p>
<ul><li>No fast air at the tail means <b>no force</b> from the tab.</li><li>In the wake the air from below holds the elevator <b>up</b>, although the pilot pushes fully.</li><li>The DC-9 got a <b>hydraulic</b> push for the elevator in the nose-down direction.</li></ul>`,
    acts: [['cmp:drive', 'Both together'], ['scn:tab,late', 'Tab-driven'], ['lab:a=35,de=-20,drv=tab', 'Look at the elevator'], ['view:tail', 'Close to the tail']],
    x: 'A powered elevator keeps its travel in the wake. A tab-driven one may float up when the airflow at the tail collapses.',
    q: { q: 'Why can a tab-driven elevator fail in a deep stall?', a: ['The tab needs airflow to move the elevator', 'The tab freezes at high angles of attack', 'The hydraulic pressure is too low', 'The tab only works at high altitude'], c: 0, why: 'The tab is a small wing. In the slow wake it has no force, and the elevator follows the air instead of the pilot.' } },
  { g: 'Stick shaker and stick pusher' },
  { t: 'The vane and the shaker', s: 'A warning that you can feel',
    set: { scn: 'shaker,late', view: 'nose' }, labels: ['Angle-of-attack vane'],
    b: `<p>The pink <b>vane</b> at the nose turns with the airflow. It is drawn larger here. It tells the stall protection computer the angle of attack.</p>
<ul><li>At about 12.5° in this model a motor <b>shakes</b> the control column.</li><li>The shaker comes <b>before</b> the stall, so there is still time.</li><li>It works through the vane, not through the airspeed.</li></ul><p>Slow motion helps here.</p>`,
    acts: [['scn:shaker,late', 'Wait 6 s'], ['scn:shaker,ok', 'React at once'], ['slow:0.5', 'Slow motion'], ['view:side', 'From the side']],
    x: 'The stick shaker is an artificial stall warning. It is needed where natural buffet comes too late or not clearly.',
    q: { q: 'What does the stick shaker use to decide?', a: ['Mainly the measured angle of attack', 'The vertical speed', 'The pitch attitude', 'The thrust lever position'], c: 0, why: 'Vanes on the nose measure the angle of attack. Many systems also use flap position and how fast the angle grows.' } },
  { t: 'The pusher', s: 'It lowers the nose for you',
    set: { scn: 'pusher,ok', view: 'side' }, labels: ['α'],
    b: `<p>The pilot ignores the shaker and keeps pulling. Just before the stall the <b>stick pusher</b> pushes the column <b>forward</b>.</p>
<ul><li>It makes sure that a T-tail aircraft never reaches the dangerous angles.</li><li>It replaces the <b>natural</b> nose drop, which this type does not have.</li><li>If the angle grows quickly, it fires earlier.</li><li>Here it saves the day with about <b>600 ft</b> of height lost.</li></ul>`,
    acts: [['scn:pusher,ok', 'Let it push'], ['view:nose', 'Watch the vane'], ['view:path', 'Flight path'], ['slow:0.5', 'Slow motion']],
    x: 'Shaker: warns. Pusher: acts. A pusher is fitted when the aircraft cannot show acceptable natural stall behaviour.',
    q: { q: 'What is the job of a stick pusher?', a: ['It moves the column forward to stop the angle of attack from growing', 'It shakes the column as a warning', 'It trims the stabiliser in cruise', 'It adds thrust near the stall'], c: 0, why: 'It works against the pilot on purpose, before the wing stalls and the tail reaches the wake.' } },
  { t: 'Never fight it', s: 'Three seconds are enough',
    set: { cmp: 'push', view: 'path' }, labels: ['push', 'fight'],
    b: `<p>When the column jumps forward, the first reflex is to <b>pull back</b>. Three pilots, three answers.</p>
<ul><li>One lets it push: small loss.</li><li>One fights it for <b>3 seconds</b>: the angle shoots beyond 40° and he loses thousands of feet.</li><li>One keeps fighting: he never gets out.</li></ul><p>The pusher is stronger than a surprised hand, but a pilot who wants to can overpower it.</p>`,
    acts: [['cmp:push', 'All three'], ['scn:pusher,late', 'Fight for 3 s'], ['scn:pusher,wrong', 'Keep fighting'], ['scn:pusher,ok', 'Let it push']],
    x: 'If the pusher fires, let it. Pulling against it brings you into exactly the stall it was built to prevent.',
    q: { q: 'The stick pusher fires close to the ground during a go-around. What is right?', a: ['Allow it to act and recover from the stall', 'Hold the column back to save height', 'Switch it off immediately and pull', 'Lower the flaps fully'], c: 0, why: 'A stalled aircraft loses far more height than the pusher takes. The FAA guidance: do not resist it.' } },
  { t: 'Built to stay out', s: 'What designers changed',
    set: { lab: { a: 22 }, view: 'tail' }, labels: ['Tailplane'],
    b: `<p>After the first accidents makers looked for ways out. A DC-9 example:</p>
<ul><li><b>Vortilons</b> below the leading edge send a vortex over the wing and limit the pitch-up.</li><li>A <b>wider tailplane</b>, so that its tips reach clean air.</li><li><b>Hydraulic</b> nose-down elevator power.</li><li>Shaker, and on many types a <b>pusher</b>.</li></ul><p>The green wool tufts turn red when the wake reaches them.</p>`,
    acts: [['lab:a=12', 'α 12°'], ['lab:a=22', 'α 22°'], ['lab:a=35', 'α 35°'], ['view:wake', 'From the side']],
    x: 'Protection comes in layers: wing design, tail size, powered elevator, shaker, pusher.',
    q: { q: 'Why did the DC-9 get a tailplane with a larger span?', a: ['Its tips stay outside the wake at high angles of attack', 'To reduce the noise of the engines', 'To carry more fuel', 'To allow a shorter fuselage'], c: 0, why: 'The part outside the wake keeps its force and can lower the nose.' } },
  { g: 'Getting out' },
  { t: 'The recovery', s: 'Push first, push fully, be patient',
    set: { scn: 'deep,ok', view: 'side' }, labels: ['α'],
    b: `<p>The pusher is off. The pilot pushes as soon as the wing stalls. Even so the angle first overshoots, because the nose is already moving up.</p>
<ul><li><b>Nose down</b>: full push, trim nose-down as needed. Hold it until the warning is gone.</li><li><b>Wings level</b>.</li><li><b>Thrust</b> as needed, <b>speed brakes</b> in.</li><li>Then return to the flight path <b>gently</b>.</li></ul><p>Below about 25° the way back is short. Every second counts.</p>`,
    acts: [['scn:deep,ok', 'At once'], ['scn:deep,late', 'After 15 s'], ['cmp:when', 'Compare three'], ['view:path', 'Flight path']],
    x: 'FAA template: autopilot and autothrust off, nose down, wings level, thrust as needed, speed brakes in, return to the path.',
    q: { q: 'What comes first in a stall recovery?', a: ['Reduce the angle of attack', 'Set full thrust', 'Level the wings with full aileron', 'Hold the height'], c: 0, why: 'Only a smaller angle of attack ends the stall. Height comes back later.' } },
  { t: 'Thrust is no way out', s: 'The engines are in the wake too',
    set: { scn: 'deep,wrong', view: 'behind' }, labels: ['Wake of the nacelles', 'Wake of the wing'],
    b: `<p>The pilot keeps pulling and sets <b>full power</b>. It does not help.</p>
<ul><li>The rear engines breathe the disturbed air of the wing. They can <b>surge</b> or flame out.</li><li>The thrust of a small jet cannot beat this huge drag.</li><li>The drag is now about as large as the lift, near 45°.</li></ul><p>In this model the engines lose up to 80 % of their thrust in the wake. That is a teaching value.</p>`,
    acts: [['scn:deep,wrong', 'Pull and power'], ['scn:deep,ok', 'Push'], ['view:side', 'From the side'], ['view:path', 'Flight path']],
    x: 'Never try to power out of a stall. Rear engines may fail in the disturbed airflow, and height is the only way to regain energy.',
    q: { q: 'What threatens rear engines in a deep stall?', a: ['Disturbed intake air: surge or flame-out', 'Overspeed of the fan by ram air', 'Too much oil pressure', 'Reverse thrust deploys by itself'], c: 0, why: 'The wake of the wing flows into the intakes. The compressor blades can stall as well.' } },
  { t: 'The tail parachute', s: 'Only for test flights',
    set: { scn: 'chute,ok', view: 'side' }, labels: ['Tail parachute'],
    b: `<p>The elevator is tab-driven and floats up. Full push does nothing. Test aircraft carry a <b>parachute</b> at the tail for this moment.</p>
<ul><li>It pulls the tail <b>up and back</b>, so the nose falls.</li><li>The wing flies again. Then the parachute must be <b>cut away</b>.</li><li>If it stays on, its drag brings the aircraft down.</li></ul>`,
    acts: [['scn:chute,ok', 'Parachute'], ['scn:tab,late', 'Without it'], ['view:path', 'Flight path'], ['slow:0.5', 'Slow motion']],
    x: 'An anti-stall parachute belongs to flight testing. Airliners in service do not have one: they must stay out of the deep stall.',
    q: { q: 'Which moment does the tail parachute create?', a: ['Nose-down, because it pulls the tail up and back', 'Nose-up, because it slows the tail', 'A yawing moment', 'No moment, only drag'], c: 0, why: 'The air comes from below and ahead. The parachute drags the tail along with it, upwards relative to the aircraft.' } },
  { g: 'Real accidents' },
  { t: 'BAC One-Eleven, 1963', s: 'The day the deep stall got known',
    set: { scn: 'tab,late', view: 'path' }, labels: ['Start'],
    b: `<p>22 October 1963, prototype <b>G-ASHG</b> in England. The crew tested stalls with the centre of gravity far aft, from about 16,000 ft.</p>
<ul><li>The aircraft entered a stable stall and fell with a <b>level attitude</b>.</li><li>It hit the ground almost flat. All <b>7</b> on board died.</li><li>The world learned of the trap. Shakers and pushers for T-tail jets followed.</li></ul><p>The model shows the pattern with a CRJ900 and a tab-driven elevator, not a copy of that flight.</p>`,
    acts: [['scn:tab,late', 'The pattern'], ['scn:pusher,ok', 'With a pusher'], ['view:side', 'From the side'], ['view:tail', 'Close to the tail']],
    x: 'The One-Eleven accident led to stick shaker and stick pusher on T-tail airliners.',
    q: { q: 'Which protection became common after the One-Eleven accident?', a: ['Stick shaker and stick pusher', 'Ground proximity warning', 'Mach trim', 'Weather radar'], c: 0, why: 'The aircraft should never reach the angle at which the tail is lost.' } },
  { t: 'Trident, Staines 1972', s: 'The pusher was right',
    set: { scn: 'pusher,wrong', view: 'path' }, labels: ['Start'],
    b: `<p>18 June 1972, <b>Trident G-ARPI</b> after take-off from London. The leading-edge droops were retracted at <b>1,770 ft</b>, more than 60 kt too slow.</p>
<ul><li>The shaker worked, the pusher fired <b>three times</b>.</li><li>The crew switched it <b>off</b>.</li><li>The aircraft went into a deep stall and crashed. All <b>118</b> on board died.</li></ul><p>There was never enough height. The model starts much higher, so that you can see it.</p>`,
    acts: [['scn:pusher,wrong', 'Against the pusher'], ['scn:pusher,ok', 'With the pusher'], ['cmp:push', 'Compare'], ['view:side', 'From the side']],
    x: 'Believe the stall protection. Retracting high-lift devices too early raises the stall speed at once.',
    q: { q: 'What triggered the stall at Staines?', a: ['High-lift devices retracted far too early', 'An engine failure', 'Ice on the tailplane', 'A blocked elevator'], c: 0, why: 'Without the droops the wing stalls at a smaller angle, and the speed was far too low for it.' } },
  { t: 'Pinnacle 3701, 2004', s: 'Fighting the pusher at 41,000 ft',
    set: { scn: 'pusher,late', view: 'side' }, labels: ['α'],
    b: `<p>14 October 2004, an empty <b>CRJ200</b> at 41,000 ft. The crew wanted to see its highest altitude. The speed bled away.</p>
<ul><li>The pusher fired <b>four times</b>. Each time the pilots pulled back.</li><li>The angle of attack went off the scale, above 27°. <b>Both engines flamed out</b>.</li><li>They got out of the stall, but the engines did not restart. Both pilots died.</li></ul><p>The model flies at 12,000 ft and shows the same fight.</p>`,
    acts: [['scn:pusher,late', 'Fight for 3 s'], ['scn:pusher,ok', 'Let it push'], ['view:behind', 'From behind'], ['view:path', 'Flight path']],
    x: 'High up, the margin to the stall is small and the engines have little thrust. Descend early to regain speed.',
    q: { q: 'What did the crew of Pinnacle 3701 do when the pusher fired?', a: ['They pulled back each time', 'They let it lower the nose', 'They extended the flaps', 'They dumped fuel'], c: 0, why: 'The stall became deeper with each pull, until both engines lost their airflow.' } },
  { g: 'Your turn' },
  { t: 'Fly it', s: 'Feel the shaker, the pusher and the trap',
    set: { hand: 'shaker', view: 'side' }, labels: ['α'],
    b: `<p>Your colleague slows down. When the column shakes, it is <b>yours</b>. The message at the top left tells you the next step.</p>
<ul><li>Drag the column <b>up to push</b>, down to pull. Arrow keys work too.</li><li>Thrust with the lever, trim with the two buttons.</li><li>In the deep stall: full push, hold it, trim nose-down.</li></ul><p>“Surprise” hides the angle of attack, as in most cockpits.</p>`,
    acts: [['hand:shaker', 'Shaker'], ['hand:pusher', 'Pusher'], ['hand:deep', 'Deep stall'], ['hand:rnd', 'Surprise']],
    x: 'Shaker: push. Pusher: let it work. Deep stall: full push, trim nose-down, be patient.',
    q: { q: 'Which order is right?', a: ['Shaker, pusher, stall, deep stall', 'Pusher, shaker, stall, deep stall', 'Stall, shaker, pusher, deep stall', 'Shaker, deep stall, pusher, stall'], c: 0, why: 'With growing angle of attack: warning first, then the push, then the stall that both should prevent.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'deep-stall', open: setupLesson, act, isActive: lesActive }); }
const labArg = v => Object.fromEntries(v.split(',').map(p => { const [k, x] = p.split('='); return [k, k === 'pl' || k === 'drv' ? x : +x]; }));
function setupLesson(k) {
  const s = lessonItems[k].set; S.slow = 1; S.show = s.show || ''; PR.on = false; if (s.lab) lab(s.lab); else if (s.cmp) compare(s.cmp); else if (s.hand) hand(s.hand); else demo(...s.scn.split(',')); viewsFor(s.view);
}
// Knöpfe: «scn:vorführung,technik», «cmp:…», «lab:a=…,de=…,st=…,cg=…,pl=L,drv=tab», «hand:…» (selbst fliegen), «view:…», «slow:0.5», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; syncUi(); return; }
  if (k === 'view') { if (S.mode === 'cmp' && !['path', 'behind', 'side'].includes(v)) demo(CMP[S.cmp].scn[0], CMP[S.cmp].t[0]); if (S.mode === 'lab' && v === 'path') demo('deep', 'none'); viewsFor(v); return; }
  const o = S.mode, w = S.view; if (k === 'lab') { const q = Object.assign({}, LAB0, labArg(v)); if (S.mode === 'lab') { labSet(q); syncUi(); } else lab(q); viewsFor(o === 'lab' ? w : w === 'path' ? 'side' : w); return; }
  if (k === 'scn') demo(...v.split(',')); else if (k === 'cmp') compare(v); else if (k === 'hand') hand(v); viewsFor(k === 'cmp' ? 'path' : k === 'hand' && w === 'path' ? 'side' : o === 'cmp' && w !== 'path' ? 'side' : w);
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), [a, b] = v.split(','); if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'cmp') return S.mode === 'cmp' && S.cmp === v;
  if (k === 'lab') { const o = Object.assign({}, LAB0, labArg(v)); return S.mode === 'lab' && Object.keys(LAB0).every(q => LAB[q] === o[q]); } if (k === 'hand') return S.mode === 'fly' && S.who === 'user' && S.pick === v; if (k === 'scn') return S.mode === 'fly' && S.who === 'demo' && S.scn === a && S.tech === (b || 'ok'); return false;
}
