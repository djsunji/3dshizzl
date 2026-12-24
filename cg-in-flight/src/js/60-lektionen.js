// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Flug, Uhrzeit, Schwerpunkt und Ansicht ein.
// flight: load heavy (13 h) oder medium (10 h 20), prog fwd | aft | none | hand, fail = Ausfall der Automatik ab Minute, log = Handgriffe. bal: p in % MAC, m in t.
const LESSONS = [
  { g: 'Why the CG moves' },
  { v: 0, t: 'Eleven tanks', s: 'Where the A380 carries its fuel', labels: ['Inner', 'Feed 2/3', 'Mid', 'Feed 1/4', 'Outer', 'Trim tank', 'CG'],
    set: { mode: 'flight', view: 'tanks', load: 'heavy', prog: 'fwd', t: 0 },
    b: `<p>This Airbus A380 holds up to <b>259 t</b> of fuel: five tanks in each wing and a <b>trim tank</b> (pink) in the horizontal tail.</p>
<p>The wing is swept. So the inner tanks sit far <b>forward</b> and the outer tanks far <b>aft</b>.</p>
<ul><li>The yellow and black disc is the <b>centre of gravity</b> (CG).</li><li>Which tank empties decides where the CG goes.</li></ul>`,
    acts: [['view:tanks', 'All tanks'], ['view:top', 'From above'], ['view:tail', 'Trim tank'], ['view:out', 'From outside']],
    x: 'Fuel is the only large load that disappears in flight. With swept wings it moves the CG a long way.',
    q: { q: 'Why does fuel burn move the CG of a swept-wing airliner so much?', a: ['The tanks lie at very different distances from the nose', 'Fuel gets denser as it cools', 'The engines pull the CG forward', 'The wing bends less when it is empty'], c: 0, why: 'Inner tanks lie ahead of the CG, outer tanks behind it. Emptying one after the other shifts the CG.' } },
  { t: 'CG in % MAC', s: 'The ruler under the belly', labels: ['CG', 'MAC', '0 % MAC', '100 % MAC', 'Aft limit', 'Forward limit'],
    set: { mode: 'bal', view: 'cg', p: 40, m: 480, mac: 1, force: 0 },
    b: `<p>The blue line on the wing is the <b>mean aerodynamic chord</b> (MAC), here 12.7 m long. Its front end is 0 %, its rear end 100 %.</p>
<p>The CG is given as a distance on this ruler: <b>40 % MAC</b> means 5.1 m behind the front end.</p>
<ul><li>Green is the allowed range at this mass, about 1.4 m long. The aircraft is 73 m long.</li></ul>`,
    acts: [['p:33.5', 'Forward limit'], ['p:40', '40 %'], ['p:44', 'Aft limit'], ['view:side', 'Whole aircraft']],
    x: '% MAC = (CG arm − arm of the leading edge of the MAC) ÷ MAC × 100.',
    q: { q: 'MAC 12.7 m, its leading edge at 28.2 m. The CG is at 33.3 m. What is the CG in % MAC?', a: ['40 %', '26 %', '46 %', '51 %'], c: 0, why: '(33.3 − 28.2) ÷ 12.7 = 5.1 ÷ 12.7 = 40 %.' } },
  { t: 'Ahead of the CG or behind it', s: 'Blue pulls forward, orange aft', labels: ['Inner', 'Mid', 'Feed 1/4', 'Outer', 'Trim tank', 'CG'],
    set: { mode: 'flight', view: 'top', load: 'medium', prog: 'fwd', t: 30, arm: 1 },
    b: `<p>Now the fuel is coloured by its place. <b>Blue</b> tanks lie ahead of the CG, <b>orange</b> tanks behind it.</p>
<ul><li>Burn blue fuel: the nose gets lighter, the CG moves <b>aft</b>.</li><li>Burn orange fuel: the tail gets lighter, the CG moves <b>forward</b>.</li></ul>
<p>The further a tank is from the CG, the stronger the effect of each tonne.</p>`,
    acts: [['t:0', 'Departure'], ['t:120', '2 hours'], ['t:360', '6 hours'], ['t:600', '10 hours']],
    x: 'Mass removed ahead of the CG: CG moves aft. Mass removed behind the CG: CG moves forward.',
    q: { q: 'Fuel is burned from a tank that lies ahead of the CG. What happens to the CG?', a: ['It moves aft', 'It moves forward', 'It stays where it is', 'It moves up'], c: 0, why: 'The nose side loses mass, so the balance point moves towards the tail.' } },
  { t: 'The inner tanks empty', s: 'No trim fuel, CG goes aft', labels: ['CG', 'Inner', 'Aft limit', 'Forward limit'],
    set: { mode: 'flight', view: 'side', load: 'medium', prog: 'none', t: 0, play: 1, stop: 200 },
    b: `<p>Same aircraft, trim tank <b>empty</b> the whole flight. Watch the disc and the needle on the ruler.</p>
<p>The inner tanks feed the engines first. In three hours the CG runs from <b>34 % to almost 40 % MAC</b>.</p>
<ul><li>Then the mid tanks follow. They lie close to the CG, so it hardly moves.</li></ul>`,
    acts: [['t:0', 'Departure'], ['t:90', '1 h 30'], ['t:180', '3 hours'], ['t:420', '7 hours'], ['view:tanks', 'Tanks']],
    x: 'The CG at landing can be very different from the CG at take-off, although nobody has moved.',
    q: { q: 'The CG of this aircraft moves aft in the first hours. Why?', a: ['The inner tanks ahead of the CG empty first', 'The outer tanks behind the CG empty first', 'The passengers walk aft', 'The landing gear has been retracted'], c: 0, why: 'The inner tanks sit at the wing root, well ahead of the CG.' } },
  { t: 'The fuel vector', s: 'A path inside the envelope', labels: ['CG', 'Aft limit', 'Forward limit'],
    set: { mode: 'flight', view: 'cg', load: 'medium', prog: 'none', t: 0, play: 1, card: 'env' },
    b: `<p>The small chart shows mass against CG. Red lines are the <b>limits</b>. The flight draws a line from top (take-off) to bottom (landing).</p>
<p>This line is the <b>fuel vector</b>. Every point of it must lie inside, not only the two ends.</p>
<ul><li>Heavy aircraft have a narrower range than light ones.</li></ul>`,
    acts: [['t:0', 'Take-off'], ['t:200', 'After 3 h 20'], ['t:480', 'After 8 hours'], ['t:620', 'Landing']],
    x: 'CG must be within limits at zero fuel mass, at take-off, at landing and at every point in between.',
    q: { q: 'Take-off CG and landing CG are inside the limits. Is the CG safe for the whole flight?', a: ['No, the path between them can leave the envelope', 'Yes, it lies on a straight line between them', 'Yes, the limits widen in cruise', 'No, because the landing mass is unknown'], c: 0, why: 'The path bends when the tank in use changes, so it has to be checked as well.' } },
  { g: 'Why aft is cheaper' },
  { t: 'The tail pushes down', s: 'CG forward', labels: ['Weight', 'Wing lift', 'Tail force'],
    set: { mode: 'bal', view: 'side', p: 30, m: 480 },
    b: `<p>The CG is at <b>30 % MAC</b>. Weight pulls down at the CG, the wing lifts ahead of it, and the wing profile pitches the nose <b>down</b>.</p>
<p>So the tail must push <b>down</b>, here with about <b>17 t</b>. The wing has to carry that as extra weight.</p>
<ul><li>The pink arrow is drawn 15 times larger than the others.</li></ul>`,
    acts: [['p:30', 'CG 30 %'], ['p:36', '36 %'], ['p:42', '42 %'], ['view:tail', 'At the tail']],
    x: 'Forward CG: more tail download, so more wing lift, more induced drag and more fuel.',
    q: { q: 'What does a forward CG do to the lift the wing must produce in level flight?', a: ['It must be greater than the weight', 'It must be less than the weight', 'It is always equal to the weight', 'It does not depend on the tail'], c: 0, why: 'Wing lift = weight + tail download.' } },
  { t: 'CG aft', s: 'The tail stops working against the wing', labels: ['Weight', 'Wing lift', 'Tail force'],
    set: { mode: 'bal', view: 'side', p: 42, m: 480 },
    b: `<p>Now the CG is at <b>42 % MAC</b>. The weight itself holds the nose up, and the tail download is gone. Here the tail even lifts a little.</p>
<p>The wing carries less, needs a smaller angle of attack and makes <b>less drag</b>.</p>
<ul><li>This is why airliners fly with the CG as far aft as is safe.</li></ul>`,
    acts: [['p:30', 'CG 30 %'], ['p:39', 'Tail force near zero'], ['p:42', '42 %'], ['tab:balance', 'Open Balance']],
    x: 'Aft CG: less tail download, less drag, more range.',
    q: { q: 'The CG moves aft within the limits, mass and speed unchanged. What happens to drag and range?', a: ['Drag falls, range rises', 'Drag rises, range falls', 'Both rise', 'Neither changes'], c: 0, why: 'Less tail download means less lift from the wing and less induced drag.' } },
  { t: 'What it is worth', s: 'About 1 % for each 10 % MAC', labels: ['CG', 'Tail force', 'Aft limit'],
    set: { mode: 'bal', view: 'side', p: 33.5, m: 480, card: 'pen' },
    b: `<p>The curve shows the extra fuel compared with the <b>target CG</b> of 42.5 %. At the forward limit it is about <b>1.2 %</b>.</p>
<p>That sounds small. On a 13-hour flight with 165 t burned it is about <b>2 t of fuel</b>.</p>
<ul><li>The last few percent bring little. Nobody needs to fly right at the limit.</li></ul>`,
    acts: [['p:33.5', 'Forward limit'], ['p:38', '38 %'], ['p:42.5', 'Target'], ['mass:380', 'Lighter, 380 t']],
    x: 'Range is greatest with the CG at the aft limit, smallest at the forward limit.',
    q: { q: 'With which CG position is the fuel consumption in cruise highest?', a: ['At the forward limit', 'At the aft limit', 'In the middle of the range', 'It is the same everywhere'], c: 0, why: 'There the tail pushes down hardest and the wing makes the most drag.' } },
  { t: 'Stall speed', s: 'The tail load counts too', labels: ['Weight', 'Wing lift', 'Tail force'],
    set: { mode: 'bal', view: 'side', p: 30, m: 386, card: 'num' },
    b: `<p>The wing stalls when it can give no more lift. With a forward CG it carries the weight <b>plus the tail download</b>, so it reaches this point earlier.</p>
<p>At maximum landing mass the stall speed is about <b>3 kt</b> higher at 30 % than at 42 %.</p>
<ul><li>Approach speeds and take-off performance are based on a forward CG for this reason.</li></ul>`,
    acts: [['p:30', 'CG 30 %'], ['p:42', '42 %'], ['mass:480', 'Heavier'], ['mass:386', 'Landing mass']],
    x: 'Forward CG: higher stall speed. Aft CG: lower stall speed.',
    q: { q: 'At which combination is the stall speed highest?', a: ['High mass, forward CG', 'High mass, aft CG', 'Low mass, forward CG', 'Low mass, aft CG'], c: 0, why: 'Both raise the lift the wing has to deliver.' } },
  { g: 'Why there is a limit' },
  { t: 'A gust lifts the nose', s: 'CG forward: it settles', labels: ['CG', 'Neutral point'],
    set: { mode: 'bal', view: 'side', p: 32, m: 480, np: 1, force: 0, card: 'gust', gust: 0.01 },
    b: `<p>A gust pushes the nose up by 4°. The tail brings it back. The purple marker is the <b>neutral point</b>, here at 52 %.</p>
<p>The distance from the CG to the neutral point is the <b>static margin</b>. A long distance gives a strong, quick return.</p>
<ul><li>Stable also means stiff: the elevator needs more force and travel.</li></ul>`,
    acts: [['gust:1', 'Gust'], ['p:32', 'CG 32 %'], ['p:43', 'CG 43 %'], ['view:cg', 'Ruler']],
    x: 'CG ahead of the neutral point: statically stable. Greater distance: more stable, heavier controls.',
    q: { q: 'What is the static margin?', a: ['The distance between CG and neutral point', 'The distance between CG and forward limit', 'The distance between wing and tail', 'The length of the MAC'], c: 0, why: 'It tells how strongly the aircraft returns after a disturbance.' } },
  { t: 'Further aft', s: 'It comes back slowly, or not at all', labels: ['CG', 'Neutral point', 'Aft limit'],
    set: { mode: 'bal', view: 'side', p: 44, m: 480, np: 1, force: 0, card: 'gust', gust: 0.01 },
    b: `<p>At the aft limit the same gust fades <b>more slowly</b> and the elevator feels light. A small input already gives a strong response.</p>
<p>Now try 53 %, behind the neutral point. The nose does not come back. It <b>keeps rising</b>.</p>
<ul><li>The aft limit keeps a safe distance from this point.</li></ul>`,
    acts: [['p:44', 'Aft limit'], ['p:53', 'Behind neutral point'], ['p:32', 'Forward'], ['gust:1', 'Gust again']],
    x: 'Aft limit: set by stability. The CG must stay ahead of the neutral point.',
    q: { q: 'What sets the aft CG limit?', a: ['Longitudinal stability', 'Elevator power for the flare', 'The strength of the nose gear', 'The cruise speed'], c: 0, why: 'Too far aft, the aircraft loses its tendency to return after a disturbance.' } },
  { v: 0, t: 'The forward limit', s: 'Enough elevator to lift the nose', labels: ['CG', 'Forward limit', 'Aft limit'],
    set: { mode: 'bal', view: 'cg', p: 36.8, m: 540, card: 'env' },
    b: `<p>With the CG far forward, the elevator must lift a heavy nose. It has to manage that at low speed: when <b>rotating</b> and when <b>flaring</b>.</p>
<p>Compare the green range: at 540 t the forward limit is about 37 %, at 400 t it is 29 %.</p>
<ul><li>At high mass the nose gear and the structure also set the limit.</li></ul>`,
    acts: [['mass:540', '540 t'], ['mass:480', '480 t'], ['mass:400', '400 t'], ['view:side', 'Whole aircraft']],
    x: 'Forward limit: set by control (elevator authority), above all at low speed.',
    q: { q: 'What typically sets the forward CG limit?', a: ['Elevator authority for rotation and flare', 'Loss of static stability', 'The position of the neutral point', 'The range in cruise'], c: 0, why: 'Ahead of the limit, full elevator would not be enough to raise the nose at low speed.' } },
  { g: 'The trim tank' },
  { t: 'A long lever', s: 'Five tonnes do a lot', labels: ['CG', 'Trim tank', 'Inner', 'Pumping'],
    set: { mode: 'flight', view: 'tanks', load: 'medium', prog: 'hand', t: 60, log: [[60, 'xf', 1]], play: 1, stop: 72 },
    b: `<p>Pumps push fuel through one long pipe between wing and tail. The trim tank is <b>37 m</b> behind the inner tanks.</p>
<p>Moving 5 t over 37 m at a mass of 480 t shifts the CG by</p>
<p><b>5 × 37 ÷ 480 = 0.39 m</b>, or 3 % MAC.</p>
<ul><li>No mass is lost: only the place changes.</li></ul>`,
    acts: [['xf:1', 'Pump forward'], ['xf:-1', 'Pump aft'], ['xf:0', 'Stop'], ['view:side', 'From the side']],
    x: 'CG shift = mass moved × distance moved ÷ total mass.',
    q: { q: 'Total mass 480 t. 4 t of fuel are pumped 36 m aft. How far does the CG move?', a: ['0.30 m aft', '0.30 m forward', '3.3 m aft', '0.13 m aft'], c: 0, why: '4 × 36 ÷ 480 = 0.30 m, in the direction the fuel moved.' } },
  { t: 'Fuel in the tail for take-off', s: 'The heavy A380 needs it', labels: ['CG', 'Trim tank', 'Forward limit', 'Aft limit'],
    set: { mode: 'flight', view: 'side', load: 'heavy', prog: 'fwd', t: 0, play: 0 },
    b: `<p>532 t at take-off. The full inner tanks pull the CG far forward. With <b>12 t in the tail</b> it lies at 37.7 %, inside the range.</p>
<p>Now empty the trim tank: the same load ends up at about 32 %, well <b>ahead of the forward limit</b>.</p>
<ul><li>So the trim tank also makes long flights possible, not only cheaper ones.</li></ul>`,
    acts: [['prog:fwd', '12 t in the tail'], ['prog:none', 'Trim tank empty'], ['view:tail', 'Look at the tail'], ['view:cg', 'Ruler']],
    x: 'Trim fuel counts in the take-off mass and CG calculation like any other load.',
    q: { q: 'Why can a heavy long-haul aircraft need fuel in the tail before take-off?', a: ['To bring the CG behind the forward limit', 'To bring the CG ahead of the aft limit', 'To make the tail stronger', 'To cool the fuel'], c: 0, why: 'Full inner tanks make it nose-heavy. Fuel in the tail balances this.' } },
  { t: 'Pumping aft in the climb', s: 'As on the A330 and A340', labels: ['CG', 'Pumping', 'Target', 'Trim tank'],
    set: { mode: 'flight', view: 'side', load: 'medium', prog: 'aft', t: 6, play: 1, stop: 60, slow: 1 },
    b: `<p>Many types take off with little fuel in the tail and pump it <b>aft</b> in the climb. The A330 and A340 start when passing <b>FL 255</b>.</p>
<p>The pumps run until the CG is just ahead of the blue <b>target</b>, about 1.5 % in front of the aft limit.</p>
<ul><li>Shown here on the A380. Its own system starts with fuel already in the tail.</li></ul>`,
    acts: [['t:6', 'Climbing'], ['t:13', 'FL 255'], ['t:20', 'Pumping'], ['t:40', 'Target reached']],
    x: 'Aft transfer after take-off moves the CG to its best cruise position. Low altitude flight keeps the more forward CG.',
    q: { q: 'Why is fuel pumped into the trim tank after take-off?', a: ['To move the CG aft and reduce trim drag', 'To make the aircraft lighter', 'To move the CG forward for more stability', 'To keep the tail from icing'], c: 0, why: 'With the CG aft, the tail pushes down less and the drag falls.' } },
  { t: 'Forward in small steps', s: 'Holding the target for hours', labels: ['CG', 'Target', 'Aft limit', 'Pumping'],
    set: { mode: 'flight', view: 'cg', load: 'heavy', prog: 'fwd', t: 60, play: 1, card: 'time' },
    b: `<p>The wing keeps burning fuel from the front, so the CG creeps aft. When it touches the <b>target</b>, the pumps bring a little trim fuel <b>forward</b>.</p>
<p>Look at the saw-tooth in the chart: aft slowly, forward quickly.</p>
<ul><li>The computer does it all. The crew only watches CG and trim fuel at each check.</li></ul>`,
    acts: [['t:100', 'Before the step'], ['t:113', 'Pumping'], ['t:240', '4 hours'], ['view:tanks', 'Tanks']],
    x: 'In cruise the CG computer transfers forward whenever fuel burn has moved the CG to the target.',
    q: { q: 'In cruise the CG reaches its aft target. What does the system do?', a: ['It pumps fuel from the tail to the wing', 'It pumps fuel from the wing to the tail', 'It lowers the flaps', 'It empties the outer tanks'], c: 0, why: 'Moving fuel forward brings the CG back ahead of the target.' } },
  { t: 'Relieving the wing', s: 'The outer tanks fill first and empty last', labels: ['Outer', 'Mid', 'CG'],
    set: { mode: 'flight', view: 'tanks', load: 'heavy', prog: 'fwd', t: 0, play: 1, stop: 40, slow: 1 },
    b: `<p>Green dots: right after take-off, fuel moves <b>outwards</b> into the outer tanks. Its weight holds the wing down where lift bends it up. That relieves the wing root.</p>
<p>The outer tanks lie behind the CG, so this too moves the CG <b>aft</b>.</p>
<ul><li>On the ground the outer tanks are only partly filled. There, no lift holds the wing up.</li></ul>`,
    acts: [['t:0', 'Take-off'], ['t:15', '15 minutes'], ['t:35', '35 minutes'], ['view:top', 'From above']],
    x: 'Fuel in the outer wing reduces wing bending in flight. It is kept there as long as possible.',
    q: { q: 'Why is fuel kept in the outer wing tanks for most of the flight?', a: ['Its weight reduces the bending at the wing root', 'It keeps the CG at the forward limit', 'It cools the engines', 'It cannot be pumped at high altitude'], c: 0, why: 'Weight far out acts against the lift that bends the wing upwards.' } },
  { t: 'Forward before landing', s: 'The tail is emptied', labels: ['CG', 'Trim tank', 'Pumping', 'Target'],
    set: { mode: 'flight', view: 'side', load: 'heavy', prog: 'fwd', t: 690, play: 1, stop: 725, slow: 1 },
    b: `<p>Near the end of the flight the rest of the trim fuel goes <b>forward</b>. The CG moves ahead by about 3 % MAC.</p>
<p>Two reasons: the engines can only use it from the wing, and near the ground you want <b>more stability</b>.</p>
<ul><li>The A330 does it in descent through FL 245, or with less than 35 minutes to go.</li></ul>`,
    acts: [['t:690', 'Before'], ['t:705', 'Pumping'], ['t:722', 'Tail empty'], ['t:780', 'Landing']],
    x: 'Trim fuel is transferred forward for approach and landing: usable fuel and a more stable aircraft.',
    q: { q: 'What does the forward transfer before landing do?', a: ['It gives a more stable aircraft for the approach', 'It lowers the stall speed', 'It reduces the landing mass', 'It moves the CG to the neutral point'], c: 0, why: 'A more forward CG increases the static margin. The stall speed rises slightly.' } },
  { t: 'Three ways to fly it', s: 'Same load, same route', labels: ['CG', 'Target', 'Aft limit'],
    set: { mode: 'flight', view: 'cg', load: 'medium', prog: 'none', t: 120, play: 0, card: 'time' },
    b: `<p>Compare the same 10-hour flight: tail <b>empty</b>, fuel pumped <b>aft</b> in the climb, or tail <b>filled</b> at departure.</p>
<p>The table in the Flight tab shows the fuel used. The gain here is only 100 to 200 kg, because the CG lies fairly well aft without help.</p>
<ul><li>The more forward the load, the more the trim tank earns.</li></ul>`,
    acts: [['prog:none', 'Tail empty'], ['prog:aft', 'Pump aft'], ['prog:fwd', 'Filled at departure'], ['tab:flight', 'Open Flight']],
    x: 'The benefit of a trim tank depends on how far aft the CG already is without it.',
    q: { q: 'When does a trim tank save the most fuel?', a: ['With a forward zero fuel CG on a long flight', 'With an aft zero fuel CG on a short flight', 'With an empty cabin only', 'Always the same amount'], c: 0, why: 'Then the CG has the longest way to its target, and the gain lasts for many hours.' } },
  { g: 'When it goes wrong' },
  { t: 'Trim fuel stuck in the tail', s: 'The CG keeps creeping aft', labels: ['CG', 'Aft limit', 'Trim tank'],
    set: { mode: 'flight', view: 'side', load: 'heavy', prog: 'fwd', fail: 60, t: 100, play: 1, stop: 300 },
    b: `<p>After one hour the transfer fails with <b>9.4 t</b> in the tail. The wing goes on emptying at the front.</p>
<p>After about <b>4 h 15</b> the CG passes the aft limit. Nobody has moved a switch, and nothing feels different at first.</p>
<ul><li>This fuel is also lost for the engines, if it cannot come forward.</li></ul>`,
    acts: [['t:60', 'The failure'], ['t:180', '3 hours'], ['t:270', '4 h 30'], ['t:600', '10 hours']],
    x: 'Trapped trim fuel: the CG moves aft with fuel burn, and the usable fuel is smaller.',
    q: { q: 'Trim tank transfer has failed in cruise with fuel in the tail. What are the two problems?', a: ['CG drifts aft and less fuel is usable', 'CG drifts forward and drag falls', 'The wing bends less and mass rises', 'Stall speed and mass rise'], c: 0, why: 'The wing empties ahead of the CG while the tail stays heavy, and the tail fuel cannot reach the engines.' } },
  { t: 'Bringing it forward by hand', s: 'The crew takes over', labels: ['CG', 'Pumping', 'Aft limit', 'Trim tank'],
    set: { mode: 'flight', view: 'side', load: 'heavy', prog: 'fwd', fail: 60, t: 258, play: 1, stop: 285, log: [[260, 'xf', 1], [276, 'xf', 0]], slow: 1 },
    b: `<p>The warning <b>excessive aft CG</b> appears. The crew selects the transfer by <b>hand</b>. Within minutes the CG is back.</p>
<p>If the pumps are dead, a valve can be opened so that the fuel runs forward by <b>gravity</b>. That only works in certain pitch attitudes.</p>
<ul><li>Empty the tail: with the trim tank dry, this fault can no longer hurt you.</li></ul>`,
    acts: [['t:258', 'Before'], ['t:268', 'Pumping'], ['t:285', 'After'], ['view:tanks', 'Tanks']],
    x: 'Excessive aft CG: transfer trim fuel forward, automatically, by hand or by gravity.',
    q: { q: 'The CG is behind the aft limit in cruise. What is the right action?', a: ['Transfer trim fuel forward', 'Transfer wing fuel to the trim tank', 'Ask the passengers to sit further aft', 'Burn the outer tanks first and wait'], c: 0, why: 'Only moving mass forward cures the cause. Follow the checklist of your type.' } },
  { v: 0, t: 'Life without a trim tank', s: 'A380 and A350-900', labels: ['A380', 'A350-900', 'Trim tank'],
    set: { mode: 'flight', view: 'duo', load: 'medium', prog: 'fwd', t: 120, duo: 1 },
    b: `<p>The A350-900 next to it has <b>no trim tank</b>. Loading keeps its CG well aft, and small flap movements in cruise trim the wing for low drag.</p>
<ul><li>Trim tank for CG control: A380, A330, A340, A300-600, MD-11, Concorde.</li><li>None: A350 and the A320 family.</li></ul>
<p>Concorde shifted fuel for another reason: at supersonic speed the lift itself moves aft.</p>`,
    acts: [['view:duo', 'Both'], ['view:tail', 'A380 tail'], ['view:tanks', 'A380 tanks']],
    x: 'Without a trim tank, the CG in flight is fixed by loading and the order in which the tanks empty.',
    q: { q: 'An aircraft has no trim tank. How is a good cruise CG achieved?', a: ['By loading cargo and passengers further aft within the limits', 'By filling the centre tank last', 'By flying at a lower level', 'It cannot be influenced'], c: 0, why: 'The load decides the zero fuel CG, and from there the fuel burn does the rest.' } },
  { t: 'Now you hold the CG', s: '13 hours in two minutes', labels: ['CG', 'Target', 'Aft limit', 'Pumping', 'Trim tank'],
    set: { mode: 'flight', view: 'cg', load: 'heavy', prog: 'hand', t: 0, play: 0 },
    b: `<p>The automatic system is off. <b>You</b> decide when to pump forward or aft.</p>
<p>Keep the CG close to the blue target, never behind the aft limit, and have the tail empty for landing.</p>
<ul><li>The Practice tab counts your minutes outside the limits and compares you with the computer.</li><li>There you also find calculations with new numbers.</li></ul>`,
    acts: [['t:0', 'Start'], ['xf:1', 'Pump forward'], ['xf:0', 'Stop'], ['tab:practice', 'Open Practice']],
    x: 'Fuel burn moves the CG slowly. A transfer moves it quickly. Stop in time.',
    q: { q: 'Which order is right for a long flight?', a: ['Cruise CG aft, then forward for landing', 'Cruise CG forward, then aft for landing', 'CG at the aft limit for take-off and landing', 'CG at the neutral point in cruise'], c: 0, why: 'Aft in cruise saves fuel, forward for the approach gives stability.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'cg-in-flight', open: openLesson, act, isActive, after: (k, st) => { const b = $('[data-fk=vals]'); if (st === 'Watch' && b && LESSONS.filter(l => l.t)[k].v !== 0 && b.getAttribute('aria-pressed') !== 'true') b.click(); } }); }
function openLesson(k) {
  const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF, { game: 0, stop: s.stop || 0, play: !!s.play, slow: !!s.slow, np: s.np || 0, arm: s.arm || 0, mac: s.mac || 0, duo: s.duo || 0, card: s.card || (s.mode === 'bal' ? 'num' : 'env'), les: s });
  if (s.mode === 'bal') { Object.assign(S, { p: s.p, m: s.m, force: s.force === undefined ? 1 : s.force, gust: s.gust || 0 }); S.play = true; } else { setFlight({ load: s.load, prog: s.prog, fail: s.fail, log: s.log }); S.t = s.t || 0; }
  setMode(s.mode, s.view); syncUi();
}
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'p' || k === 'mass' || k === 'gust' || k === 'force') { if (S.mode !== 'bal') setMode('bal'); if (k === 'p') { S.p = +v; if (S.np) S.gust = 0.01; } else if (k === 'mass') S.m = +v; else if (k === 'force') { S.force = +v; } else { S.gust = 0.01; if (S.card !== 'gust') { S.card = 'gust'; } } S.play = true; syncUi(); return; }
  if (S.mode !== 'flight') setMode('flight');
  if (k === 't') { S.t = clamp(+v, 0, CFG.dur); S.stop = 0; S.play = false; }
  else if (k === 'xf') { if (S.t >= CFG.dur) S.t = 0; if (CFG.prog !== 'hand' && CFG.fail === undefined) setFlight({ load: CFG.load, prog: 'hand', log: [] }); command(+v); S.stop = 0; S.play = true; }
  else if (k === 'prog') setFlight({ load: CFG.load, prog: v, log: [] });
  else if (k === 'load') { const f = CFG.fail; setFlight({ load: v, prog: CFG.prog, log: [], fail: f }); }
  else if (k === 'fail') setFlight({ load: CFG.load, prog: CFG.prog === 'hand' || CFG.prog === 'none' ? 'fwd' : CFG.prog, log: [], fail: +v ? 60 : undefined });
  syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'view') return S.view === v; if (k === 't') return S.mode === 'flight' && !S.play && Math.abs(S.t - v) < 0.01; if (k === 'p') return S.mode === 'bal' && Math.abs(S.p - v) < 0.01; if (k === 'mass') return S.mode === 'bal' && S.m === +v; if (k === 'force') return S.force === +v;
  if (k === 'prog') return CFG.prog === v; if (k === 'load') return CFG.load === v; if (k === 'fail') return (CFG.fail !== undefined ? 1 : 0) === +v; if (k === 'xf') return S.mode === 'flight' && (CFG.prog === 'hand' || CFG.fail !== undefined) && at(S.t).xf === +v; return false;
}
