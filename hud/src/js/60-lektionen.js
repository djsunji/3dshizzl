// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Lage, Ansicht und Zeitpunkt ein (ra: Höhe in ft, bei der es losgeht).
// Inhalt nach den EASA-Lernzielen 022 (elektronische Anzeigen: HUD, SVS, EVS). Symbole nach dem HGS Pilot Guide der 737, EVS, SVS, CVS und
// EFVS nach FAA AC 20-167A, Mindestwerte nach EASA Air OPS Part-SPA (SPA.LVO).
const LESSONS = [
  { g: 'Looking through the glass' },
  { t: 'What a head-up display does', s: 'Flight data in front of the runway',
    set: { sc: 'ils', rvr: 350, ra: 560, play: true }, lab: ['hor', 'fpv'],
    b: `<p>You sit in the captain's seat of a Boeing 787-9, on the ILS to runway 14 in Zürich. In front of you hangs a sheet of glass, the <b>combiner</b>. The <b>head-up display (HUD)</b> writes speed, height, attitude and guidance on it in green.</p><p>In this fog the runway stays hidden until the last seconds. You follow the symbols, and when the lights appear, they appear exactly behind the symbols.</p>
<ul><li>Fly the approach once with the HUD and once without it.</li><li>Then lift the fog and see how the <b>horizon line</b> lies on the real horizon.</li></ul>`,
    acts: [['ra:560', 'Fly from 560 ft'], ['hud:1', 'HUD on'], ['hud:0', 'HUD off'], ['rvr:9000', 'Lift the fog'], ['rvr:350', 'Fog, RVR 350 m']],
    x: 'A HUD shows flight information in the pilot\'s forward field of view. The pilot sees the instruments and the outside world at the same time. The 787 has two HUDs as standard.',
    q: { q: 'What is the main benefit of a head-up display?', a: ['Flight data and the outside world are seen at the same time', 'It replaces the primary flight display completely', 'It makes the fog transparent', 'It lets the pilot fly without instruments'], c: 0, why: 'The pilot does not have to look down and refocus. The symbols themselves do not improve the view through fog.' } },
  { t: 'Head down costs time', s: 'Look inside, look out, refocus',
    set: { sc: 'ils', rvr: 9000, ra: 600, hud: false, play: false },
    b: `<p>Without a HUD the eyes travel between the instruments and the runway. The panel is less than 1 m away, the runway is far away, so the eyes must also change their <b>focus</b>.</p>
<ul><li>Press «Look inside once» and watch the outside world go out of focus and the metres run in the message top left.</li><li>At 140 kt the aircraft covers about 70 m every second.</li><li>With the HUD the eyes stay outside and stay focused far away.</li></ul>`,
    acts: [['glance:1', 'Look inside once'], ['hud:1', 'HUD on'], ['hud:0', 'HUD off']],
    x: 'The HUD avoids the transition from instruments to outside references and the change of focus (accommodation). This matters most at decision height and in the flare.',
    q: { q: 'What must the eyes do when a pilot looks up from the PFD to the runway?', a: ['Move and refocus from near to far', 'Only move, the focus stays the same', 'Adapt to red light', 'Nothing, the PFD is focused at infinity'], c: 0, why: 'The PFD is less than a metre away. A HUD image is focused at infinity, so there is no refocusing.' } },
  { t: 'Projector and combiner', s: 'The parts of the system',
    set: { sc: 'ils', rvr: 9000, ra: 500, view: 'optics' }, labels: ['Projector', 'Combiner', 'Eyebox'],
    b: `<p>A look from the side. The <b>projector</b> above the pilot's head sends the picture forward and down. The <b>combiner</b> reflects it into the eyes and lets the light from outside pass: it combines both pictures.</p>
<ul><li>Drag to look around the pilot's head. The green, blue and pink rays are three points of the picture.</li><li>The combiner reflects mainly the green of the projector. Other colours pass almost without loss.</li><li>A computer builds the picture from air data, inertial reference, ILS, radio altimeter and flight guidance.</li><li>Not needed? The combiner folds away.</li></ul>`,
    acts: [['view:optics', 'From the side'], ['view:hud', 'From the seat']],
    x: 'HUD parts: computer, projector (overhead unit), combiner, control panel. The picture is monochrome (green), and the brightness follows an ambient light sensor or is set by hand.',
    q: { q: 'What does the combiner do?', a: ['It reflects the projected symbols and lets the outside light pass', 'It combines the data of two inertial systems', 'It magnifies the outside world', 'It filters out fog'], c: 0, why: 'It is a semi-transparent mirror that overlays the symbols on the outside view.' } },
  { t: 'Focused at infinity', s: 'Collimation: parallel rays',
    set: { sc: 'ils', rvr: 9000, ra: 500, view: 'optics' }, labels: ['Combiner'],
    b: `<p>Look at one colour. After the combiner its rays run <b>parallel</b>, like light from a very distant point. The HUD picture is <b>collimated</b>: the eye sees it at infinity, together with the runway.</p>
<ul><li>Switch to «Painted on the glass»: now the rays spread out from the glass 30 cm in front of the eye. That picture would be near and out of focus.</li><li>Look from the seat in both cases.</li></ul>`,
    acts: [['optic:coll', 'Collimated'], ['optic:paint', 'Painted on the glass'], ['view:optics', 'From the side'], ['view:hud', 'From the seat']],
    x: 'Collimated = the rays of each symbol are parallel, so the image appears at optical infinity. Runway and symbols are sharp at the same time.',
    q: { q: 'A HUD image is collimated. This means that:', a: ['It appears focused at infinity', 'It is shown in one colour', 'It is mirrored left to right', 'It is stabilised by gyros'], c: 0, why: 'Collimated light has parallel rays. The eye stays focused on the distant runway.' } },
  { t: 'Move your head', s: 'Why the symbols stay on the runway',
    set: { sc: 'vis', rvr: 9000, ra: 420, play: false }, lab: ['gsl'],
    b: `<p>Every pilot moves the head a little. With parallel rays only the <b>direction</b> counts, not where the head is. The symbols stay on the horizon and on the runway.</p>
<ul><li>Move the head 4 cm to the left and to the right. The glass moves in the view, the symbols do not.</li><li>Now paint the symbols on the glass and move again. 4 cm of head movement shifts them by almost 8°: at 1 km that is more than 100 m beside the runway.</li></ul>`,
    acts: [['ex:-4', 'Head 4 cm left'], ['ex:0', 'Centre'], ['ex:4', 'Head 4 cm right'], ['optic:coll', 'Collimated'], ['optic:paint', 'Painted on the glass']],
    x: 'Because of collimation there is no parallax: the symbols stay aligned with the outside world while the head moves inside the eyebox.',
    q: { q: 'The pilot moves the head slightly to the side. What happens to a conformal symbol on the runway threshold?', a: ['It stays on the threshold', 'It moves with the head', 'It moves twice as far as the head', 'It disappears at once'], c: 0, why: 'Parallel rays carry only a direction. Inside the eyebox the symbol stays on its real-world target.' } },
  { t: 'The eyebox', s: 'Design eye position',
    set: { sc: 'ils', rvr: 9000, ra: 500, play: false }, labels: ['Eyebox'],
    b: `<p>The parallel rays fill only a small space around the head: the <b>eyebox</b>. Inside it you see the whole picture. Leave it and the picture is cut off, then it is gone.</p>
<ul><li>Move the head 6 cm, then 9 cm to the right.</li><li>Look at the yellow box from the side. Its centre is the <b>design eye position</b>.</li><li>So before the flight, adjust the seat until all of the picture is in view.</li></ul>`,
    acts: [['ex:0', 'Centre'], ['ex:6', '6 cm right'], ['ex:9', '9 cm right'], ['ey:4', '4 cm up'], ['view:optics', 'From the side'], ['view:hud', 'From the seat']],
    x: 'The full HUD picture is visible only from the head motion box (eyebox) around the design eye position. Set the seat first, then the HUD.',
    q: { q: 'Part of the HUD picture is missing at the edge. What should the pilot check first?', a: ['Seat and head position', 'The ILS frequency', 'The altimeter setting', 'The weather radar tilt'], c: 0, why: 'Outside the eyebox part of the image is cut off. The seat position sets the eyes to the design eye position.' } },

  { g: 'Reading the symbols' },
  { t: 'Conformal symbols', s: 'One degree on the glass is one degree outside',
    set: { sc: 'vis', rvr: 9000, ra: 500, play: false }, lab: ['hor', 'gsl', 'bore'],
    b: `<p>Horizon, pitch scale, flight path vector and runway lines are <b>conformal</b>: drawn at the same scale as the outside world and in the right place on it. Speed, height and the roll scale are not, they just sit on the glass.</p>
<ul><li>Find the <b>horizon line</b> on the real horizon with the heading ticks.</li><li>The <b>boresight</b> marks where the nose points. Read the pitch angle from it: 2.5° above the horizon.</li><li>Drag to look around: conformal symbols end at the edge of the glass.</li></ul>`,
    acts: [['hl:hor', 'Horizon line'], ['hl:pit', 'Pitch scale'], ['hl:bore', 'Boresight'], ['hl:no', 'Show all']],
    x: 'Conformal = scaled and aligned with the outside world. The picture is about 30° wide, so in strong crosswind or bank a symbol can lie outside the field of view.',
    q: { q: 'Which HUD item is conformal?', a: ['The horizon line', 'The digital airspeed', 'The radio height', 'The selected altitude'], c: 0, why: 'The horizon line overlays the true horizon. Numbers have no place in the outside world.' } },
  { t: 'The flight path vector', s: 'Where you are really going',
    set: { sc: 'vis', rvr: 9000, ra: 450, play: true }, lab: ['fpv', 'bore'],
    b: `<p>The most important symbol is the circle with wings: the <b>flight path vector (FPV)</b>. It comes from the inertial system and shows the real direction of flight. The point it covers is the point you will reach.</p>
<ul><li>The boresight shows where the nose <b>points</b>, the FPV shows where the aircraft <b>goes</b>.</li><li>Look from behind: the green line runs from the aircraft to the ground, exactly to the place under the FPV.</li></ul>`,
    acts: [['ra:450', 'Fly from 450 ft'], ['hl:fpv', 'Flight path vector'], ['hl:bore', 'Boresight'], ['view:chase', 'From behind'], ['view:hud', 'HUD']],
    labels: ['Flight path vector', 'Boresight', 'Flight path meets the ground'],
    x: 'FPV = inertial velocity vector: flight path angle (vertical) and track (horizontal), relative to the ground. It includes angle of attack and wind.',
    q: { q: 'What does the flight path vector on a HUD show?', a: ['The actual flight path over the ground', 'The direction of the aircraft\'s nose', 'The flight director command', 'The wind direction'], c: 0, why: 'It is the direction of the inertial velocity. The nose direction is the aircraft reference symbol (boresight).' } },
  { t: 'Pitch is not flight path', s: 'The gap is the angle of attack',
    set: { sc: 'ils', rvr: 9000, ra: 450, view: 'side', play: true }, labels: ['Aircraft axis', 'Flight path', 'Horizon'],
    b: `<p>From the side: on final approach the nose points 2.5° <b>up</b>, but the aircraft goes 3° <b>down</b>. The angle between both lines is the <b>angle of attack</b>, here about 5.5° (in still air).</p>
<ul><li>Compare the side view with the HUD: the FPV lies the same 5.5° below the boresight.</li><li>In the flare the nose rises while the aircraft still sinks. A pilot who takes the boresight for the flight path is fooled.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:hud', 'HUD'], ['ra:450', 'Final approach'], ['ra:60', 'Flare']],
    x: 'Pitch attitude = flight path angle + angle of attack (wings level, no wind). Example: +2.5° = −3° + 5.5°.',
    q: { q: 'Pitch attitude +4°, flight path angle −3°, still air, wings level. What is the angle of attack?', a: ['7°', '1°', '−7°', '4°'], c: 0, why: 'Angle of attack = pitch − flight path angle = 4° − (−3°) = 7°.' } },
  { t: 'Speed and energy', s: 'Caret and speed error tape',
    set: { sc: 'slow', rvr: 9000, ra: 560, play: true }, lab: ['acc', 'spd'],
    b: `<p>Here the thrust stays at idle and the pilot holds the glide path by raising the nose. The FPV still looks perfect. Two small marks next to it tell the truth: the <b>acceleration caret</b> sinks below the wing, and the <b>speed error tape</b> grows downwards.</p>
<ul><li>Caret level with the wing: the speed stays constant. Above: accelerating. Below: slowing down.</li><li>The caret moves first, the tape follows seconds later. So react to the caret.</li></ul>`,
    acts: [['ra:560', 'Fly from 560 ft'], ['hl:acc', 'Acceleration caret'], ['hl:spd', 'Speed error tape'], ['hl:no', 'Show all'], ['view:side', 'From the side']],
    x: 'Acceleration caret above the FPV wing = energy increasing. Caret level with it = unaccelerated flight. The tape shows the difference from the selected speed.',
    q: { q: 'The acceleration caret is below the wing of the flight path vector. What does it tell you?', a: ['The aircraft is decelerating', 'The aircraft is below the glide path', 'The aircraft is accelerating', 'The nose is too low'], c: 0, why: 'Below the wing means negative acceleration along the flight path. Add thrust to bring it level.' } },
  { t: 'Crosswind', s: 'The nose points into the wind',
    set: { sc: 'xw', rvr: 9000, ra: 450, play: true }, lab: ['fpv', 'bore'],
    b: `<p>25 kt of wind from the left. The nose must point about 10° to the left to stay on the centreline. The runway is not in front of the nose, and neither is the <b>flight path vector</b>: it lies to the right, on the runway.</p>
<ul><li>The angle between boresight and FPV to the side is the <b>drift</b>.</li><li>The guidance follows the FPV. You never have to guess the wind correction.</li></ul>`,
    acts: [['wy:25', '25 kt from the left'], ['wy:0', 'No crosswind'], ['wy:-25', '25 kt from the right'], ['view:chase', 'From behind'], ['view:hud', 'HUD']],
    labels: ['Flight path vector', 'Boresight', 'Wind'],
    x: 'Horizontal distance between boresight and FPV = drift angle. In very strong crosswind the FPV can reach the edge of the picture. It is then held there and marked as limited (ghosted).',
    q: { q: 'On final the flight path vector lies 8° to the right of the boresight, on the runway. What does that mean?', a: ['8° of drift to the right, the track is correct', 'The aircraft will miss the runway to the right', 'The localizer has failed', 'The aircraft is banking right'], c: 0, why: 'The FPV shows the track. It lies on the runway, so the track is right and the nose is crabbed into the wind.' } },
  { t: 'The 3° line', s: 'A visual approach without ILS',
    set: { sc: 'vis', rvr: 9000, ra: 740, play: true }, lab: ['gsl', 'fpv'],
    b: `<p>No ILS today, and you are too high. The dashed <b>glide path reference line</b> lies 3° below the horizon. Where it crosses the runway, a 3° path from your eyes would end.</p>
<ul><li>Too high: the line lies <b>beyond</b> the touchdown zone. Put the FPV below the line and descend more steeply.</li><li>The line comes back to the touchdown zone. Now put the FPV on the line and hold both there.</li><li>This also works at night over dark ground, where the eyes are easily fooled (black hole).</li></ul>`,
    acts: [['ra:740', 'Too high'], ['ra:500', 'Correcting'], ['ra:250', 'On 3°'], ['tod:night', 'At night'], ['tod:day', 'By day']],
    x: 'Reference line beyond the touchdown zone = too high. Line short of the touchdown zone = too low. Line and FPV both on the touchdown zone = on a 3° path.',
    q: { q: 'The 3° reference line crosses the ground well before the threshold. Where are you?', a: ['Below the 3° path', 'Above the 3° path', 'Exactly on the 3° path', 'Left of the centreline'], c: 0, why: 'A 3° path from your position would end short of the runway, so you are too low.' } },
  { t: 'Less is more', s: 'Full and decluttered display',
    set: { sc: 'ils', rvr: 550, ra: 500, play: false, sym: 'pri' }, labels: ['Speed'],
    b: `<p>The full display shows tapes like the PFD. For the approach the HUD switches to a <b>decluttered</b> picture: digits instead of tapes, so that nothing hides the runway.</p>
<ul><li>Compare the three pictures. «Visual» has no guidance and no ILS.</li><li>Too bright or too full, and the symbols catch the eye. Pilots then miss what is behind them, for example an aircraft on the runway. This is called <b>cognitive capture</b> or attention tunnelling.</li><li>The brightness slider is in the HUD tab.</li></ul>`,
    acts: [['sym:pri', 'Full'], ['sym:app', 'Approach'], ['sym:vmc', 'Visual'], ['tab:hud', 'HUD tab']],
    x: 'Declutter modes remove symbols near the runway. Risk of the HUD: attention stays on the symbols although the eyes look outside.',
    q: { q: 'What is a known human factors risk of head-up displays?', a: ['Attention fixes on the symbols and outside events are missed', 'The eyes focus too near', 'The pilot becomes colour blind', 'The flight path vector causes hypoxia'], c: 0, why: 'Looking through the HUD does not guarantee seeing. Attention can stay on the symbology.' } },

  { g: 'Landing in the fog' },
  { t: 'Down to 200 ft', s: 'CAT I with the HUD',
    set: { sc: 'ils', rvr: 550, op: 'cat1', ra: 420, play: true }, lab: ['cue'],
    b: `<p>The classic ILS approach: decision altitude 200 ft, RVR 550 m. Keep the FPV around the <b>guidance cue</b>. At the decision altitude the approach lights come out of the fog, already in the right place.</p>
<ul><li>Fly it with RVR 550 m, then with 300 m: nothing in sight at 200 ft, so go around.</li><li>«SA CAT I» uses the HUD for lower minima on a CAT I runway: decision height 150 ft, RVR 400 m with full approach lights.</li></ul>`,
    acts: [['cat:cat1:550', 'CAT I, RVR 550 m'], ['cat:cat1:300', 'CAT I, RVR 300 m'], ['cat:sa1:400', 'SA CAT I, RVR 400 m']],
    x: 'With a HUD or autoland, EASA allows special authorisation (SA) CAT I: DH not below 150 ft, RVR down to 400 m, on a runway with CAT I lighting.',
    q: { q: 'What can an operator with approved head-up guidance use on some CAT I runways?', a: ['SA CAT I: DH 150 ft and RVR 400 m', 'CAT I without any RVR limit', 'CAT III without a radio altimeter', 'No decision height at all'], c: 0, why: 'SA CAT I is an operational credit that needs a HUD landing system or autoland, approval and trained crews.' } },
  { t: 'Runway edge lines', s: 'The runway before you see it',
    set: { sc: 'ils', rvr: 300, op: 'cat2', ra: 340, play: true }, lab: ['edge'],
    b: `<p>From 300 ft the HUD draws the outline of the runway: the <b>runway edge lines</b>. They are computed from the ILS signals and show where to look. Then the real lights fill the outline.</p>
<ul><li>At 60 ft the lines vanish. From here on only the real runway counts.</li><li>The lines are a computed picture, not a visual reference. At the decision height you need real lights.</li></ul>`,
    acts: [['ra:340', 'Fly from 340 ft'], ['hl:edge', 'Runway edge lines'], ['hl:no', 'Show all'], ['rvr:9000', 'Without fog']],
    x: 'Typical for one airline HUD: edge lines from 300 ft to 60 ft radio height. They help to find the runway but do not count as visual reference.',
    q: { q: 'At the decision height you see the computed runway outline on the HUD but no lights. What do you do?', a: ['Go around', 'Land, the outline is enough', 'Descend another 50 ft and look again', 'Switch off the HUD and land'], c: 0, why: 'The outline comes from a computer. The required visual reference must be seen for real.' } },
  { t: 'The flare', s: 'Follow the plus sign',
    set: { sc: 'ils', rvr: 200, op: 'cat3', ra: 130, play: true }, lab: ['flare', 'fpv'],
    b: `<p>RVR 200 m: a hand-flown landing with the HUD. At about 50 ft a <b>+</b> appears and moves upwards: the <b>flare cue</b>. Raise the FPV with it. The sink rate falls from about 750 to under 200 ft/min.</p>
<ul><li>IDLE near 25 ft: close the thrust levers.</li><li>After touchdown the cue steers along the centreline.</li><li>Compare with clear weather and watch where the FPV goes in the flare.</li></ul>`,
    acts: [['ra:130', 'Fly from 130 ft'], ['ra:40', 'At 40 ft'], ['rvr:9000', 'Without fog'], ['rvr:200', 'RVR 200 m'], ['view:side', 'From the side']],
    x: 'A HUD landing system (HUDLS) gives guidance to touchdown, with a flare cue. It can be approved for manual CAT II and CAT III landings without autoland.',
    q: { q: 'Which system allows a manually flown landing in CAT III conditions?', a: ['A HUD landing system with flare guidance', 'A standard flight director on the PFD', 'The weather radar', 'Synthetic vision on the navigation display'], c: 0, why: 'A certified HUDLS guides the pilot through approach, flare and, if approved, rollout.' } },
  { t: 'When the HUD says no', s: 'APCH WARN',
    set: { sc: 'warn', rvr: 300, ra: 560, play: true }, lab: ['dev', 'warn'],
    b: `<p>Below 500 ft the HUD computer watches the approach very closely. Here the aircraft drifts off the localizer. When the tolerance is exceeded, <b>APCH WARN</b> appears and the guidance cue disappears. Without visual contact there is only one answer: go around.</p>
<ul><li>Watch the diamond on the localizer scale move away from the centre before the warning comes.</li><li>In the HUD tab you can also fail the inertial data, the ILS or the flight director and see which symbols go.</li></ul>`,
    acts: [['ra:560', 'Fly from 560 ft'], ['hl:dev', 'ILS deviation'], ['hl:no', 'Show all'], ['tab:hud', 'HUD tab: failures']],
    x: 'Invalid or missing data is removed and flagged, never frozen. The HUD needs valid inertial data for the FPV: without it the most important symbol is gone.',
    q: { q: 'In fog at 250 ft APCH WARN appears and the guidance cue disappears. What is correct?', a: ['Go around', 'Continue on the flight path vector alone', 'Follow the runway edge lines', 'Wait until 50 ft'], c: 0, why: 'The approach is no longer within tolerance or the guidance has failed. Without visual reference: go around.' } },
  { t: 'Take-off in fog', s: 'Guidance on the ground',
    set: { sc: 'to', rvr: 125, ra: 0, play: true }, lab: ['gnd'],
    b: `<p>RVR 125 m on take-off: only a few centreline lights are in view. A HUD can steer with the localizer signal. Keep the <b>ground roll guidance</b> cue in the centre. At rotation the display changes to flight path and pitch guidance.</p>
<ul><li>The aircraft starts 2.5 m beside the centreline. Watch the cue bring it back.</li><li>Below RVR 125 m a take-off needs such a guidance system, down to 75 m.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:12', 'Rolling'], ['t:32', 'Rotation'], ['hl:gnd', 'Ground roll guidance'], ['hl:no', 'Show all']],
    x: 'Low visibility take-off below RVR 125 m: lateral guidance system (for example a HUD), approval, and not below 75 m.',
    q: { q: 'What helps to keep the centreline during a take-off with RVR 100 m?', a: ['Lateral guidance on the HUD from the localizer', 'Synthetic vision on the ND', 'The weather radar in map mode', 'The ground proximity warning system'], c: 0, why: 'Ground roll guidance steers left and right with the localizer signal while the pilot looks outside.' } },
  { t: 'Unusual attitude', s: 'The picture changes by itself',
    set: { sc: 'ua', rvr: 9000, ra: 99999, play: true }, labels: [],
    b: `<p>Nose low and 55° of bank. The normal conformal picture is hard to read here: the horizon has left the glass. The HUD switches by itself to a simple <b>unusual attitude</b> display: a big ball with one clear horizon.</p>
<ul><li>The shaded side is the ground. This picture is compressed and <b>not</b> conformal.</li><li>Nose low: level the wings first, then raise the nose. Watch the recovery.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:4', 'Level the wings'], ['t:8', 'Raise the nose']],
    x: 'In unusual attitudes the HUD removes clutter and shows a compressed, non-conformal attitude display with a horizon that is always in view.',
    q: { q: 'Why is the unusual attitude display of a HUD not conformal?', a: ['The horizon must stay in view although it is outside the field of view', 'The inertial system has failed', 'The combiner is folded away', 'The pilot is outside the eyebox'], c: 0, why: 'At large pitch angles the true horizon is outside the glass. A compressed scale keeps a horizon visible.' } },

  { g: 'Enhanced and synthetic vision' },
  { t: 'Enhanced vision: EVS', s: 'An infrared camera in the nose',
    set: { sc: 'ils', rvr: 400, ra: 420, vis: 'evs', play: true }, labels: [],
    b: `<p>An <b>enhanced vision system (EVS)</b> uses a sensor, mostly an infrared camera. It sees <b>heat</b>: warm lamps and warm concrete. The live picture lies behind the symbols on the HUD. In thin fog it reaches much further than the eye.</p>
<ul><li>Switch the sensor on and off at 400 ft.</li><li>Around the glass you see what the eye sees: grey.</li><li>In very dense fog the droplets block infrared as well: try RVR 125 m.</li></ul>`,
    acts: [['vis:none', 'Eyes only'], ['vis:evs', 'EVS'], ['rvr:400', 'RVR 400 m'], ['rvr:125', 'RVR 125 m'], ['tod:night', 'Night'], ['tod:day', 'Day']],
    x: 'EVS: real-time image from a sensor (infrared, millimetre wave radar). It shows what is really there, within the limits of the sensor.',
    q: { q: 'Where does the image of an enhanced vision system come from?', a: ['A sensor on the aircraft, usually infrared', 'A terrain database', 'A satellite photo', 'The ground radar of the airport'], c: 0, why: 'EVS is sensor based and live. The database picture is synthetic vision (SVS).' } },
  { t: 'What the sensor cannot see', s: 'LED lights are cold',
    set: { sc: 'block', rvr: 550, ra: 300, vis: 'evs', play: true, zoom: 4.2, bright: 0.4 }, labels: ['Aircraft'],
    b: `<p>The EVS shows something that no database knows: a warm <b>aircraft on the runway</b>. The crew goes around before the eye could see it. The picture is magnified and the symbols are dimmed.</p>
<ul><li>But modern approach lights are <b>LEDs</b>. They hardly give off heat, so many infrared cameras do not see them. Switch the lamps and compare.</li><li>Another trap is <b>thermal crossover</b>: around sunrise and sunset runway and grass can have the same temperature, and the contrast is gone.</li></ul>`,
    acts: [['ra:300', 'Fly from 300 ft'], ['ra:185', 'Stop at 185 ft'], ['led:0', 'Halogen lamps'], ['led:1', 'LED lamps'], ['vis:evs', 'EVS'], ['vis:none', 'Eyes only']],
    x: 'Limits of infrared EVS: dense fog and heavy rain, LED lights, low thermal contrast. The view is monochrome and narrow.',
    q: { q: 'Why may an infrared EVS fail to show the approach lights?', a: ['They are LEDs and give off little heat', 'They are too bright for the sensor', 'They are switched off when the RVR is low', 'They are not in the database'], c: 0, why: 'Infrared sensors were designed for hot incandescent lamps. LEDs are cold.' } },
  { t: 'EFVS: lower with the sensor', s: 'Natural vision at 100 ft',
    set: { sc: 'ils', rvr: 350, op: 'efvs', vis: 'evs', ra: 420, play: true }, lab: ['ra'],
    b: `<p>An <b>enhanced flight vision system (EFVS)</b> is an EVS on a HUD that is certified for more. At the decision altitude the crew may continue if the lights are in sight <b>on the sensor picture</b>. By 100 ft at the latest the pilot must see them <b>with the naked eye</b>.</p>
<ul><li>RVR 350 m: lights on the EVS at 200 ft, by eye at 100 ft: land.</li><li>RVR 200 m: on the EVS yes, by eye at 100 ft no: go around.</li><li>With LED lamps at 350 m there is nothing on the sensor at 200 ft: go around.</li></ul>`,
    acts: [['efvs:350:0', 'RVR 350 m'], ['efvs:200:0', 'RVR 200 m'], ['efvs:350:1', 'RVR 350 m, LED']],
    x: 'EFVS-A: approach credit, natural vision at 100 ft above the threshold (unless the AFM states another height). EFVS-L: certified to touchdown. EASA table: RVR 550 m becomes 350 m. Never for circling.',
    q: { q: 'EFVS approach (EFVS-A). What must be seen without the sensor at 100 ft above the threshold?', a: ['The required visual references of the runway', 'Nothing, the EVS picture is enough', 'The horizon', 'The synthetic runway'], c: 0, why: 'Down to 100 ft the sensor image may be used. Below that natural vision is required, otherwise go around.' } },
  { t: 'Synthetic vision: SVS', s: 'A picture from the database',
    set: { sc: 'ils', rvr: 200, ra: 560, vis: 'none', view: 'down', pfdSvs: true, play: true }, labels: [],
    b: `<p>Now look down at the PFD. <b>Synthetic vision (SVS)</b> draws the terrain and the runway behind the attitude display. There is no sensor: the computer takes the <b>position</b> and the <b>attitude</b> of the aircraft and draws the picture from a <b>database</b>.</p>
<ul><li>Clear day or thick fog: the picture is the same.</li><li>Head up, SVS can also lie behind the HUD symbols.</li><li>The real 787 has no SVS. It is common in business jets and light aircraft and is added here for teaching.</li></ul>`,
    acts: [['view:down', 'PFD'], ['svs:1', 'SVS on the PFD'], ['svs:0', 'SVS off'], ['view:hud', 'HUD'], ['vis:svs', 'SVS on the HUD'], ['vis:none', 'HUD without SVS']],
    x: 'SVS = computer-generated picture of the outside world from attitude, precise position and a terrain, obstacle and runway database. Independent of the weather.',
    q: { q: 'What does a synthetic vision system need to draw its picture?', a: ['Attitude, position and a terrain database', 'An infrared camera', 'A visibility of at least 1,500 m', 'A radar altimeter only'], c: 0, why: 'SVS uses no outside sensor. It computes the view from navigation data and the database.' } },
  { t: 'Night, and a hill ahead', s: 'What SVS is good for',
    set: { sc: 'terr', rvr: 9000, tod: 'night', ra: 99999, view: 'down', pfdSvs: true, play: true }, labels: [],
    b: `<p>A dark night, level at 2,500 ft towards the Lägern, a ridge west of Zürich airport. Outside there is nothing to see. On the PFD the ridge stands up in colour, and the <b>flight path vector lies on it</b>: on this path you will hit it.</p>
<ul><li>Look head up: only lights and black. Then switch on SVS.</li><li>Climb until the FPV lies above the ridge. Then the flight path is clear.</li><li>SVS shows the danger well before a terrain warning. It helps against controlled flight into terrain (CFIT).</li></ul>`,
    acts: [['t:0', 'Level flight'], ['t:26', 'Climb'], ['view:hud', 'Look outside'], ['view:down', 'PFD'], ['vis:svs', 'SVS on the HUD'], ['vis:none', 'HUD without SVS']],
    x: 'SVS improves terrain and situation awareness. It does not replace the terrain warning system (TAWS), and terrain below the aircraft can still be too close.',
    q: { q: 'On the SVS picture the flight path vector lies on a ridge. What does this mean?', a: ['On the present flight path the aircraft will hit the ridge', 'The ridge is lower than the aircraft', 'The ridge is more than 10 NM away', 'The database is out of date'], c: 0, why: 'The FPV marks the point the aircraft is flying to. It must lie above the terrain.' } },
  { t: 'The database does not know', s: 'SVS gives no lower minima',
    set: { sc: 'block', rvr: 550, ra: 185, vis: 'svs', play: false, zoom: 4.2, bright: 0.4 }, labels: ['Aircraft'],
    b: `<p>The same runway, with an aircraft standing on it. The synthetic runway is clean and <b>empty</b>: the database knows terrain and runways, not traffic. Only the sensor or the eye shows what is really there.</p>
<ul><li>Switch between the pictures and look for the aircraft.</li><li>«Combined» puts the live sensor over the synthetic picture: a <b>combined vision system (CVS)</b>.</li><li>A wrong position shifts the whole synthetic picture. So SVS alone gives <b>no credit</b> for lower minima and does not replace visual references.</li></ul>`,
    acts: [['vis:svs', 'SVS'], ['vis:evs', 'EVS'], ['vis:cvs', 'Combined'], ['vis:none', 'Eyes only'], ['ra:185', 'At 185 ft'], ['br:0.4', 'Dim the symbols'], ['br:1', 'Full brightness']],
    x: 'EVS: sensor, real, limited by weather. SVS: database, always clear, may be wrong. CVS: both together. SVS is for awareness only and gives no operational credit.',
    q: { q: 'Which statement about SVS is correct?', a: ['It cannot replace the required visual references', 'It shows vehicles on the runway', 'It allows a lower decision height', 'It works only in good visibility'], c: 0, why: 'The picture comes from a database and a computed position. It is an aid for situation awareness.' } },
  { t: 'Now you fly', s: 'Hand-flown landing in the fog',
    set: { sc: 'ils', rvr: 350, ra: 560, play: false }, labels: [],
    b: `<p>Your turn. You are hand-flying the 787-9 from 700 ft, a little off the centreline. Put the <b>flight path vector</b> around the <b>guidance cue</b> and keep it there. In the flare follow the <b>+</b> upwards.</p>
<ul><li>Use the stick in the picture or the arrow keys: down arrow raises the nose, as if you pull.</li><li>Small inputs, then let go: the fly-by-wire holds the flight path.</li><li>Then try it with the HUD off.</li></ul>`,
    acts: [['fly:700', 'Fly from 700 ft'], ['fly:300', 'Fly from 300 ft'], ['hud:1', 'HUD on'], ['hud:0', 'HUD off'], ['tab:fly', 'Fly tab: fog and wind']],
    x: 'Order of the eyes with a HUD: runway, flight path vector on the cue, speed, and again the runway. Look through the symbols, not at them.',
    q: { q: 'The flight path vector is above the guidance cue. What do you do?', a: ['Lower the nose a little', 'Raise the nose', 'Add thrust only', 'Bank left'], c: 0, why: 'Bring the FPV down to the cue with a small nose-down input. The speed is controlled with thrust.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'hud', open: setupLesson, act, isActive: lesActive }); }
function setLab(l) { for (const k in L_on) delete L_on[k]; (l || []).forEach(k => { L_on[k] = 1; }); }
function setupLesson(k) {
  curLes = k; if (k < 0) return; const l = lessonItems[k], s = l.set;
  Object.assign(S, { hud: true, sym: s.sym || 'app', vis: s.vis || 'none', optic: 'coll', ex: 0, ey: 0, hl: null, fail: null, pfdSvs: !!s.pfdSvs, bright: s.bright || 1, at: true, fnear: false }); $('#brSl').value = S.bright; RES = null;
  setLage({ sc: s.sc, rvr: s.rvr, tod: s.tod || 'day', op: s.op || 'none', led: false, wy: null }); if (s.hud === false) S.hud = false;
  S.t = s.ra ? s.ra >= 9999 ? 0 : tRa(s.ra) : 0; S.play = !!s.play; go(s.view || 'hud'); LOOK.z = s.zoom || 1; updRays(); setLab(l.lab); syncUi();
}
// Knöpfe: ra:ft, br (Helligkeit), t:s, view, hud, rvr, tod, wy, optic, ex, ey (cm), hl, sym, cat:op:rvr, efvs:rvr:led, vis, led, svs, glance, fly, tab
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); updRays(); }
  else if (k === 'ra') { GL = null; if (S.mode === 'man') setLage({ sc: 'ils' }); S.t = tRa(+v); S.play = true; if (S.sc === 'block' && +v < 250) S.play = false; }
  else if (k === 't') { GL = null; S.t = +v; S.play = true; }
  else if (k === 'hud') { S.hud = v === '1'; }
  else if (k === 'rvr') relage({ rvr: +v });
  else if (k === 'tod') relage({ tod: v });
  else if (k === 'wy') { relage({ wy: +v }); S.play = true; }
  else if (k === 'optic') { S.optic = v; updRays(); }
  else if (k === 'ex') { S.ex = +v / 100; S.ey = 0; updRays(); }
  else if (k === 'ey') { S.ey = +v / 100; S.ex = 0; updRays(); }
  else if (k === 'hl') { S.hl = v === 'no' ? null : v; if (S.hl && S.view !== 'hud') go('hud'); }
  else if (k === 'sym') S.sym = v;
  else if (k === 'cat') { const [o, r] = v.split(':'); setLage({ sc: 'ils', op: o, rvr: +r }); S.t = tRa(420); S.play = true; if (S.view !== 'hud') go('hud'); }
  else if (k === 'efvs') { const [r, l] = v.split(':'); setLage({ sc: 'ils', op: 'efvs', rvr: +r, led: l === '1' }); S.vis = 'evs'; S.t = tRa(420); S.play = true; if (S.view !== 'hud') go('hud'); }
  else if (k === 'vis') { S.vis = v; if (S.view !== 'hud') go('hud'); }
  else if (k === 'led') relage({ led: v === '1' });
  else if (k === 'svs') { S.pfdSvs = v === '1'; if (S.view !== 'down') go('down'); }
  else if (k === 'br') { S.bright = +v; $('#brSl').value = v; }
  else if (k === 'glance') glance();
  else if (k === 'fly') flyStart(+v, +v < 500 ? 0 : undefined);
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'hud') return S.hud === (v === '1'); if (k === 'rvr') return S.rvr === +v; if (k === 'tod') return S.tod === v; if (k === 'wy') return COND().wy === +v;
  if (k === 'optic') return S.optic === v; if (k === 'ex') return S.ey === 0 && Math.round(S.ex * 100) === +v; if (k === 'ey') return Math.round(S.ey * 100) === +v; if (k === 'hl') return (S.hl || 'no') === v; if (k === 'sym') return S.sym === v;
  if (k === 'br') return S.bright === +v;
  if (k === 'cat') return S.op + ':' + S.rvr === v; if (k === 'efvs') return S.op === 'efvs' && S.rvr + ':' + (S.led ? 1 : 0) === v; if (k === 'vis') return S.vis === v; if (k === 'led') return S.led === (v === '1'); if (k === 'svs') return S.pfdSvs === (v === '1');
  return false;
}
