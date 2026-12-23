// Reiter «Survive»: Ort und Verhalten wählen, dann läuft die Zeit bis zur Rettung oder bis die Kräfte zu Ende sind (Rechnung: planRun in 05-rechnen.js).
const JN = (a, b) => [[true, a], [false, b]];
const OPT = {
  desert: [['shel', 'Daytime', [['built', 'Shade roof'], ['cabin', 'Closed cabin'], ['none', 'In the sun']]], ['work', 'Work', [['night', 'At night'], ['day', 'By day'], ['none', 'None']]], ['w', 'Water per person', [[0, '0 l'], [2, '2 l'], [5, '5 l'], [10, '10 l']]]],
  arctic: [['shel', 'Shelter', [['built', 'Snow shelter'], ['cabin', 'Cabin'], ['none', 'None']]], ['mat', 'Lying on', JN('Cushions', 'Snow')], ['melt', 'Drinking water', JN('Melted snow', 'None')]],
  sea: [['canopy', 'Canopy', JN('Closed', 'Open')], ['floor', 'Floor', JN('Dry, inflated', 'Wet')], ['pill', 'Seasickness tablets', JN('Everybody', 'Nobody')], ['salt', 'Drinking', [[false, '½ l a day'], [true, 'Sea water']]]],
  jungle: [['shel', 'Sleeping', [['built', 'Platform, net'], ['none', 'On the ground']]], ['clean', 'River water', JN('Boiled', 'Untreated')]],
};
const ALLE = [['move', 'Group', [['stay', 'Stays'], ['walk', 'Walks away']]], ['elt', 'ELT(S)', JN('On', 'Off')], ['sig', 'Signals', JN('Prepared', 'None')]];
const optsOf = k => OPT[k].concat(k === 'sea' ? ALLE.slice(1) : ALLE);
const PL = { place: 'desert', o: Object.assign({}, PLAN0.desert), run: null, t: 0, end: 120, done: false };
const RAT = { shel: { desert: 'Build an open shade roof. Sun and the hot cabin cost much water.', arctic: 'Build a snow shelter. Metal walls or open air cool the body too fast.', jungle: 'Sleep on a platform with a net. Wet ground and insect bites take strength every night.' }, work: 'Work at night or not at all.', w: 'Two litres are gone within hours. More water gives more time.', mat: 'Insulate from the snow with seat cushions.', melt: 'Melt snow. Without water the body gets weak in the cold too.', canopy: 'Close the canopy. Wind and spray cool the group.', floor: 'Bail out the water and inflate the floor.', pill: 'Give tablets to everybody at once.', salt: 'Never drink sea water.', clean: 'Boil the water. Diarrhoea costs litres every day.', move: 'Stay with the aircraft. A walking group is much harder to find.', elt: 'Switch on the ELT(S). It brings help first.', sig: 'Prepare signals, so that the crew sees you at once.' };
const fehler = () => optsOf(PL.place).filter(([k]) => k !== 'w' && PL.o[k] !== PLANOK[PL.place][k] && !(k === 'work' && PL.o.work === 'none')).map(([k]) => (typeof RAT[k] === 'string' ? RAT[k] : RAT[k][PL.place]));
function buildPlan() {
  $('#plPlace').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; PL.place = b.dataset.x; PL.o = Object.assign({}, PLAN0[PL.place]); planShow(true); });
  $('#plOpts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const [k, , L] = optsOf(PL.place).find(q => q[0] === b.dataset.k); PL.o[k] = L[+b.dataset.i][0]; planShow(false, k); });
  $('#plRun').addEventListener('click', runPlan); $('#plGood').addEventListener('click', () => { PL.o = Object.assign({}, PLANOK[PL.place]); planShow(false); }); $('#plReset').addEventListener('click', () => { PL.o = Object.assign({}, PLAN0[PL.place]); planShow(false); });
}
// Zustand des Bildes aus dem Plan und der Stunde seit der Landung
function planBild() {
  const o = PL.o, k = PL.place, p = PLACES[k], h = (p.land + PL.t) % 24, day = isDay(p, h), sea = k === 'sea'; Object.assign(S, { place: k, hour: h, wind: p.wind, tair: k === 'arctic' ? airT(p, h) : S.tair, elt: o.elt, panel: !sea && o.sig, smoke: o.sig && day, fires: o.sig && !day, mirror: o.sig && day && k !== 'arctic' && !sea, cut: false });
  if (sea) Object.assign(S, { canopy: o.canopy, raft: true, swim: 'none', sink: clamp((PL.t - 0.5) / 3, S.plan ? 0 : 0, 1) }); else Object.assign(S, { shel: o.shel || 'none', mat: o.mat !== false, walk: o.move === 'walk' && PL.t > 0.5 && (k === 'desert' && o.work !== 'day' ? !day : day), act: o.move === 'walk' ? 'rest' : k === 'desert' ? (o.work === 'day' && h >= 9 && h < 17 || o.work === 'night' && h >= 19 && h < 23 ? 'work' : 'rest') : h >= 9 && h < 13 && (k === 'jungle' || h < 11.5) && o.sig ? 'work' : 'rest' });
}
function planShow(neu, k) { PL.run = planRun(PL.place, PL.o); PL.end = PL.run.ok ? PL.run.found : PL.run.end; PL.t = 0; PL.done = false; S.plan = false; const alt = S.place; Object.assign(S, DEF, EXTRA, { place: PL.place }); S.shown = []; S.foc = 'camp'; planBild(); licht(); leuteSync(S.t, 0, true); if (neu || alt !== PL.place) go('over'); else if (moved === false) go(S.view === 'under' ? 'over' : S.view); PL.run.shown = false; syncUi(); }
function runPlan() { planShow(false); S.plan = true; S.play = true; PL.run.shown = true; if (matchMedia('(max-width:820px)').matches) scrollTo({ top: 0, behavior: 'smooth' }); syncUi(); }
function planStep(dt) {
  if (!S.plan || PL.done) return; const h0 = Math.floor(PL.t / 2); PL.t = Math.min(PL.end, PL.t + dt * 3.2); planBild(); licht(); if (PL.t >= PL.end) { PL.done = true; syncUi(); } else if (Math.floor(PL.t / 2) !== h0) syncUi();
}
const tagZeit = t => `Day ${Math.floor((PLACES[PL.place].land + t) / 24) + 1}, ${clock(PLACES[PL.place].land + t)}`;
function planTexte() {
  const r = PL.run, e = $('#plRes'); if (!r) return; const an_ = S.plan; e.hidden = !an_; $('#plChart').hidden = !an_; $('#plTips').hidden = !(an_ && PL.done);
  if (an_) { e.className = 'verdict ' + (PL.done ? (r.ok && r.fit >= 5 ? 'green' : 'red') : 'info'); setOut('#plRes', !PL.done ? `${tagZeit(PL.t)}. ${f1(PL.t / 24)} days after the landing.` : r.ok ? `Rescue arrives after ${Math.round(r.found)} hours. ` + (r.fit < 5 ? 'It comes at the last moment: the group has almost no strength left.' : `The group still has ${Math.round(r.fit)}% of its strength.`) : `After ${r.end} hours the group has no strength left: ${r.why === 'cold' ? 'too much heat lost' : 'too much water lost'}. Help would have come after ${Math.round(r.found)} hours.`); }
  if (PL.done) { const f = fehler(); setOut('#plTips', f.length ? '<b>What would help</b><ul>' + f.map(q => `<li>${q}</li>`).join('') + '</ul>' : '<b>Good plan.</b> Protection, location and water are all covered.'); }
}
function planUi() {
  $$('#plPlace button').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === PL.place)); const h = optsOf(PL.place).map(([k, n, L]) => `<div class="slrow"><span>${n}</span></div><div class="ar-seg" role="group" aria-label="${n}">${L.map(([w, t], i) => `<button type="button" data-k="${k}" data-i="${i}" aria-pressed="${PL.o[k] === w}">${t}</button>`).join('')}</div>`).join(''); setOut('#plOpts', h); setOut('#plRun', S.plan ? 'Start again' : 'Start the clock'); planTexte();
}
