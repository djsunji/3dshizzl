// Fragen der Übung: [Thema, Frage, [richtig, falsch, falsch, falsch], Begründung], dazu gerechnete Fragen. Ohne Browser prüfbar.
const QBANK = [
  ['sep', 'An A321neo (Medium) follows a 777 (Heavy) on final. Wake turbulence radar minimum?', ['5 NM', '3 NM', '4 NM', '6 NM'], 'Heavy ahead of Medium: 5 NM.'],
  ['sep', 'A light twin follows a Heavy on final. Wake turbulence radar minimum?', ['6 NM', '5 NM', '4 NM', '8 NM'], 'Heavy ahead of Light: 6 NM. Behind a Super it would be 8 NM.'],
  ['sep', 'A Heavy follows a Heavy on the same final. Wake turbulence radar minimum?', ['4 NM', '3 NM', '5 NM', '6 NM'], 'Heavy ahead of Heavy: 4 NM.'],
  ['sep', 'A Medium follows an A380 (Super). Wake turbulence radar minimum?', ['7 NM', '5 NM', '6 NM', '8 NM'], 'Super ahead of Medium: 7 NM, ahead of Light: 8 NM.'],
  ['sep', 'A Medium follows a Light. Which minimum applies on final?', ['The normal radar minimum', '5 NM', '4 NM', '6 NM'], 'No wake turbulence minimum is needed behind a lighter aircraft. The radar minimum remains.'],
  ['sep', 'On final, the radar minimum may be reduced to 2.5 NM within which distance from the threshold?', ['10 NM', '4 NM', '15 NM', '20 NM'], 'Between succeeding aircraft on the same final track within 10 NM of the threshold, if all conditions are met.'],
  ['sep', 'Which is a condition for 2.5 NM on final?', ['Average runway occupancy of 50 seconds or less', 'A headwind of more than 20 kt', 'Only Heavy aircraft', 'CAT III operations'], 'Also needed: good braking action, a fast radar update, and no wake turbulence minimum that applies.'],
  ['spd', 'Up to which point on final may ATC apply speed control?', ['4 NM from the threshold', '1 NM from the threshold', 'The outer marker', '10 NM from the threshold'], 'After 4 NM the crew needs the time to set the landing speed and stabilise.'],
  ['spd', 'Speed adjustments on intermediate and final approach should not be more than…', ['20 kt', '10 kt', '40 kt', '50 kt'], 'Only minor adjustments, not more than plus or minus 20 kt IAS.'],
  ['spd', 'Speed control is not used for aircraft…', ['in a holding pattern', 'under radar control', 'below FL250', 'in the descent'], 'Changing the speed would change the size of the holding pattern.'],
  ['spd', 'Below FL250 speed instructions are given in steps of…', ['10 kt IAS', '5 kt IAS', '0.01 Mach', '20 kt TAS'], 'At and above FL250 steps of 0.01 Mach, below in 10 kt IAS.'],
  ['spd', 'The crew cannot keep the speed that ATC has assigned. What do they do?', ['Tell ATC', 'Fly another speed and say nothing', 'Squawk 7600', 'Enter a hold'], 'The controller builds the spacing on this speed and must know.'],
  ['spd', 'The leader slows to landing speed at 4 NM, the follower still flies 160 kt. What happens to the spacing?', ['It shrinks', 'It grows', 'It stays the same', 'It becomes zero'], 'This is compression. The controller adds it to the spacing before.'],
  ['hold', 'An expected approach time is given when the expected delay is at least…', ['10 minutes', '5 minutes', '20 minutes', '30 minutes'], 'From a delay of 10 minutes on, if possible before the start of descent.'],
  ['hold', 'A new expected approach time is sent when it differs from the old one by…', ['5 minutes or more', '1 minute or more', '10 minutes or more', '15 minutes or more'], 'Smaller changes are not worth a new message.'],
  ['hold', 'Vertical distance between two aircraft in the same hold below FL290?', ['1,000 ft', '500 ft', '2,000 ft', '3,000 ft'], 'Every aircraft in the stack has its own level, 1,000 ft apart.'],
  ['hold', 'Who normally leaves a holding stack first?', ['The lowest aircraft', 'The highest aircraft', 'The heaviest aircraft', 'The fastest aircraft'], 'The lowest leaves, the others step down one level each.'],
  ['hold', 'In a standard holding pattern the turns are to the…', ['right', 'left', 'side with the wind', 'side of the airport'], 'Right turns are standard. The chart shows it if turns are to the left.'],
  ['hold', 'Outbound time in a standard hold at 14,000 ft or below, in still air?', ['1 minute', '1.5 minutes', '2 minutes', '30 seconds'], '1 minute up to 14,000 ft, 1.5 minutes above.'],
  ['ord', 'Which aircraft gets priority in the approach sequence?', ['One with an engine failure', 'One that is late', 'The heaviest one', 'The one with most passengers'], 'Aircraft that must land for safety reasons come first.'],
  ['ord', 'Which flight comes next after aircraft with a safety problem?', ['A hospital or medical flight', 'A cargo flight', 'A sightseeing flight', 'A training flight'], 'Hospital aircraft and flights with sick or seriously injured people who need urgent care.'],
  ['ord', 'On an arrival manager, «L4» beside a flight means…', ['It has to lose 4 minutes', 'Landing in 4 minutes', 'Level 4,000 ft', 'Fourth in the sequence'], 'L is time to lose, G is time to gain.'],
  ['ord', 'Heavy and Medium aircraft arrive mixed. Which order needs the least time?', ['Heavies together, Mediums together', 'Always one Heavy, one Medium', 'By registration', 'The order makes no difference'], 'Every change from Heavy to Medium costs 5 NM. Fewer changes cost less.'],
  ['ord', 'What does point merge do with the arriving aircraft?', ['It leads them along an arc, then direct to a merge point', 'It holds them in a stack', 'It sends them to two runways', 'It lets them fly side by side to the runway'], 'All points of the arc are equally far from the merge point, so the turn time sets the spacing.'],
  ['ord', 'Where does waiting cost the least fuel?', ['At the gate, before departure', 'In a low holding stack', 'On a long low downwind', 'On final'], 'That is why flow management gives departure slots when the arrival airport is full.'],
];
const F0 = n => Math.round(n).toLocaleString('en-US');
const shuffle = (R, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function calcQ(R) {
  const pick = a => a[Math.floor(R() * a.length)], mk = (q, ok, alt, u, why, dg) => { const f = x => (dg ? x.toFixed(dg) : F0(x)) + u, a = [f(ok)]; for (const x of alt) if (!a.includes(f(x)) && a.length < 4) a.push(f(x)); for (let i = 1; a.length < 4; i++) { const x = f(ok * (1 + i * 0.35)); if (!a.includes(x)) a.push(x); } return { q, a, why }; }, k = Math.floor(R() * 6);
  if (k === 0) { const v = pick([120, 135, 150]), d = pick([3, 5]), r = v / d; return mk(`Ground speed ${v} kt, spacing ${d} NM. How many landings per hour are possible?`, r, [r * 0.6, r * 1.4, v / (d + 1.5)], '', `${v} ÷ ${d} = ${F0(r)} per hour.`); }
  if (k === 1) { const v = pick([120, 150, 180]), d = pick([3, 4, 5, 6]), t = d / v * 3600; return mk(`Ground speed ${v} kt, spacing ${d} NM. Time between two landings?`, t, [t * 0.7, t * 1.35, t * 1.7], ' s', `${d} ÷ ${v} × 3,600 = ${F0(t)} s.`); }
  if (k === 2) { const a = pick([140, 150]), w = pick([20, 30, 40]), d = pick([3, 5]), r = (a - w) / d; return mk(`TAS ${a} kt on final, headwind ${w} kt, spacing ${d} NM. Landings per hour?`, r, [a / d, (a + w) / d, r * 0.75], '', `Ground speed ${a - w} kt ÷ ${d} = ${F0(r)} per hour.`); }
  if (k === 3) { const dv = pick([20, 30, 60]), m = pick([3, 4, 6]), d = dv * m / 60; return mk(`The follower is ${dv} kt faster for ${m} minutes. How much closer does it come?`, d, [d * 2, d / 2, d * 3], ' NM', `${dv} ÷ 60 × ${m} = ${d.toFixed(1)} NM.`, 1); }
  if (k === 4) { const v = pick([180, 210, 240]), e = pick([3, 4, 5]), t = 2 * e / v * 60; return mk(`The base turn comes ${e} NM later than planned, at ${v} kt ground speed. How much time is lost, out and back?`, t, [t / 2, t * 1.5, t * 2.5], ' min', `2 × ${e} NM ÷ ${v} kt × 60 = ${t.toFixed(1)} min.`, 1); }
  const n = pick([6, 8, 10]), i = pick([90, 100, 120]), t = n * i / 60; return mk(`${n} aircraft are ahead of you, one lands every ${i} seconds. About how long until your turn?`, t, [t * 0.6, t * 1.5, t * 2], ' min', `${n} × ${i} s = ${F0(n * i)} s = ${t.toFixed(0)} min.`);
}
function makeQuestion(R, type, last) {
  if (type === 'calc' || (!type && R() < 0.25)) { let c = calcQ(R); if (c.q === last) c = calcQ(R); const ok = c.a[0], a = shuffle(R, c.a.slice()); return { type: 'calc', q: c.q, a, c: a.indexOf(ok), why: c.why }; }
  const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)], a = shuffle(R, q[2].slice()); return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) Object.assign(module.exports, { QBANK, makeQuestion, calcQ });
