// Die Fälle im Cockpit: Threat and Error Management (TEM), Autoritätsgefälle, Ansprechen (PACE), Entscheiden (FOR-DEC),
// Erregung und Leistung, Stufen der Automation. Jeder Fall liefert: was die Besatzung sagt, wohin sie schaut, was die
// Anzeigen zeigen und was markiert ist. Alles erfunden für den Unterricht, nach den EASA-Lernzielen 040.03.

/* ---------- TEM: ein Anflug mit Gewitter, Pistenwechsel, falsch gesetzter Höhe und instabilem Anflug ---------- */
const TEM_STEPS = [
  { k: 'th', n: 'Threat', s: 'Storm and a late runway change', choose: [['brief', 'Brief again', 'Slow down, set up together'], ['rush', 'Rush it', '“Just load it, we’ll manage”']] },
  { k: 'er', n: 'Error', s: 'Wrong altitude in the FCU', choose: [['trap', 'Cross-check', 'PF checks what PM set'], ['miss', 'No check', 'Nobody looks again']] },
  { k: 'uas', n: 'Undesired state', s: 'Fast at 1,000 ft', choose: [['ga', 'Go around', 'Not stable: go around'], ['cont', 'Continue', '“We’ll make it”']] },
  { k: 'out', n: 'Outcome', s: 'What it led to' },
];
// unstabiler Anflug nur, wenn die Bedrohung nicht bewältigt wurde
const temUnstable = () => S.th === 'rush';
function temOutcome() {
  if (!S.th || !S.er || (temUnstable() && !S.uas)) return null;
  const L = [];
  if (S.er === 'miss') L.push(['amber', 'Altitude deviation', 'The aircraft descended below the cleared 3,000 ft until ATC called. An external defence caught it: reportable occurrence.']);
  if (temUnstable() && S.uas === 'cont') L.push(['red', 'Incident', 'Fast and long landing on a wet runway: risk of a runway excursion. The undesired aircraft state was mismanaged.']);
  else if (temUnstable()) L.push(['green', 'Go-around, then a safe landing', 'The undesired aircraft state was recognised and managed. A go-around is a normal manoeuvre, not a failure.']);
  if (!L.length || (S.er === 'trap' && S.th === 'brief')) L.push(['green', 'Safe landing', 'Threat managed, error trapped: inconsequential. This is what most flights look like.']);
  return L;
}
// Zustand der Szene im TEM-Fall
function temScene() {
  const st = S.tStep, unst = temUnstable();
  const pfd = { spd: 250, spdT: 250, alt: 9000, altSel: 5000, pitch: -2, fma: [['SPEED'], ['DES'], ['NAV'], [''], ['AP1', DWHT]] };
  const nd = { hdg: 270, wx: [[-60, 330, 70], [90, 380, 54], [-150, 220, 40]], route: [[0, 0], [0, 200, 'D270'], [-40, 400, 'RWY09']], rwy: 'RWY 09' };
  const fcu = { f: { spd: null, hdg: null, alt: 5000, altMan: false, vs: null }, ap: 1, athr: 1, fd: 1, appr: 0 };
  let talk = [], mark = null, look = [['fwd'], ['fwd']], ewd = [['LDG MEMO', DGRN]], warn = null, call = null;
  if (st === 0) {
    mark = 'ndL';
    talk = [['ATC', 'Expect runway 09. Thunderstorm overhead the field, wind gusting 30 knots.']];
    if (S.th === 'brief') { talk.push(['CPT', 'Let’s ask for more track miles and brief runway 09 properly.'], ['FO', 'Agreed. I’ll set it up, you check it.']); look = [['other'], ['other']]; call = { k: 'green', s: 'Threat', b: 'Anticipated and briefed' }; }
    else if (S.th === 'rush') { talk.push(['CPT', 'No time. Just load it, we’ll manage.'], ['FO', '…OK.']); look = [['mcdu'], ['mcdu']]; call = { k: 'amber', s: 'Threat', b: 'Not managed: workload rises' }; }
    else { look = [['nd'], ['nd']]; call = { k: 'blue', s: 'Threat', b: 'Outside the crew’s control' }; }
  }
  if (st === 1) {
    mark = 'fcu'; pfd.alt = 4600; nd.wx = nd.wx.slice(1); fcu.f.altMan = true;
    const set = S.er === 'trap' ? 3000 : 2000; fcu.f.alt = set; pfd.altSel = set; pfd.fma = [['SPEED'], ['OP DES'], ['NAV'], [''], ['AP1', DWHT]];
    talk = [['ATC', 'Descend to altitude 3,000 feet.'], ['FO', 'Descend 3,000 feet.']];
    look = [['fwd'], ['fcu', 1]];
    if (S.er === 'trap') { talk.push(['CPT', 'Check: cleared 3,000, you set 2,000.'], ['FO', 'Correct, 3,000 set. Thanks.']); look = [['fcu', 1], ['fcu']]; call = { k: 'green', s: 'Error', b: 'Trapped by the cross-check' }; }
    else if (S.er === 'miss') { talk.push(['ATC', 'Check your altitude, you were cleared 3,000 feet!']); pfd.alt = 2700; pfd.warn = null; look = [['pfd'], ['pfd']]; call = { k: 'red', s: 'Undesired aircraft state', b: 'Below the cleared altitude' }; }
    else call = { k: 'amber', s: 'Error', b: 'A slip: 2,000 set instead of 3,000' };
  }
  if (st === 2) {
    mark = 'pfdL'; pfd.alt = 1000; pfd.altSel = 3000; pfd.pitch = -3; nd.wx = []; fcu.f = { spd: null, hdg: null, alt: 3000, altMan: false, vs: null }; fcu.appr = 1;
    pfd.fma = [['SPEED'], ['G/S'], ['LOC'], ['CAT 1'], ['AP1', DWHT]];
    if (unst) {
      pfd.spd = 162; pfd.spdT = 137; pfd.warn = ['NOT STABLE', DAMB]; ewd = [['LDG MEMO', DGRN], ['GEAR DN  FLAPS FULL', DGRN]];
      talk = [['FO', '1,000. Speed plus 25, sink rate 1,400. Not stable!']];
      if (S.uas === 'ga') { talk.push(['CPT', 'Go around, flaps!']); pfd.pitch = 12; pfd.fma = [['MAN TOGA', DWHT], ['SRS'], ['GA TRK'], [''], ['AP1', DWHT]]; look = [['pfd'], ['pfd']]; call = { k: 'green', s: 'Undesired state', b: 'Managed: go-around' }; }
      else if (S.uas === 'cont') { talk.push(['CPT', 'We’ll make it, it’ll settle.']); look = [['fwd'], ['other']]; call = { k: 'red', s: 'Undesired state', b: 'Continued: plan continuation bias' }; }
      else { look = [['pfd'], ['other']]; call = { k: 'amber', s: 'Undesired aircraft state', b: 'Fast and high on final' }; }
    } else {
      pfd.spd = 138; pfd.spdT = 137; talk = [['FO', '1,000, stable.'], ['CPT', 'Continue.']]; look = [['fwd'], ['pfd']]; call = { k: 'green', s: 'Approach', b: 'Stable at 1,000 ft' };
    }
  }
  if (st === 3) {
    mark = null; pfd.alt = S.th === 'rush' && S.uas === 'ga' ? 2400 : 0; pfd.altSel = 3000; pfd.spd = S.th === 'rush' && S.uas === 'ga' ? 150 : 40; pfd.spdT = 137; nd.wx = [];
    pfd.fma = [[''], [''], [''], [''], [''] ];
    const o = temOutcome(); call = o ? { k: o[o.length - 1][0] === 'red' || o[0][0] === 'red' ? 'red' : o.some(x => x[0] === 'amber') ? 'amber' : 'green', s: 'Outcome', b: o.map(x => x[1]).join(' · ') } : { k: 'blue', s: 'Outcome', b: 'Choose what the crew does first' };
    look = [['other'], ['other']];
    talk = o ? [['CPT', o.some(x => x[0] !== 'green') ? 'Let’s talk about what happened: debrief.' : 'Good teamwork. Quick debrief?'], ['FO', 'Yes, and we file a report.']].slice(0, o.some(x => x[0] !== 'green') ? 2 : 1) : [];
  }
  return { pfd, nd, fcu, talk, mark, look, ewd, warn, call, alt: pfd.alt };
}

/* ---------- CRM: Autoritätsgefälle, Ansprechen (PACE), Entscheiden (FOR-DEC) ---------- */
const GRAD = g => g < 0.3 ? { k: 'flat', n: 'Laissez-faire', c: '#f2a516', s: 'Too flat: nobody leads' } : g > 0.7 ? { k: 'steep', n: 'Autocratic', c: '#e0364b', s: 'Too steep: the FO keeps quiet' } : { k: 'syn', n: 'Synergistic', c: '#16a34a', s: 'Balanced: leads and listens' };
const PACE = [
  { n: 'Probe', s: 'Ask a question', fo: 'We’re 20 knots fast. Can we still be stable by 1,000 feet?', cp: 'Sure, no problem.' },
  { n: 'Alert', s: 'State the facts and the risk', fo: 'Speed plus 20, sink rate 1,500. We are not stable.', cp: 'Just a little more.' },
  { n: 'Challenge', s: 'Demand an action', fo: 'Captain, you must go around now.', cp: null },
  { n: 'Emergency', s: 'Act', fo: 'Go around!', cp: 'Go around, flaps!' },
];
const FORDEC = [
  { n: 'Facts', s: 'What is the situation?', l: [['CPT', 'What do we have?'], ['FO', 'Thunderstorm at destination, gusts 35 knots. Fuel for one approach and the alternate.']], look: ['nd', 'other'], mark: 'ndL' },
  { n: 'Options', s: 'What can we do?', l: [['FO', 'Hold and wait, try one approach, or divert now.'], ['CPT', 'Anything else?']], look: ['other', 'other'], mark: null },
  { n: 'Risks & benefits', s: 'Weigh each option', l: [['CPT', 'Holding eats our reserve. An approach in these gusts is risky.'], ['FO', 'The alternate is clear and close.']], look: ['other', 'other'], mark: null },
  { n: 'Decision', s: 'Decide, then say it', l: [['CPT', 'We divert now. Do you agree?'], ['FO', 'Agreed.']], look: ['other', 'other'], mark: null },
  { n: 'Execution', s: 'Who does what', l: [['CPT', 'I fly. You tell ATC and set up the FMS.'], ['FO', 'Copied.']], look: ['fwd', 'mcdu'], mark: 'mcdu' },
  { n: 'Check', s: 'Is it still right?', l: [['FO', 'Fuel at the alternate as planned, weather still good.'], ['CPT', 'Then we continue. Good.']], look: ['nd', 'ewd'], mark: 'ewd' },
];
function crewScene() {
  const pfd = { spd: 250, spdT: 250, alt: 12000, altSel: 12000, pitch: 2, fma: [['SPEED'], ['ALT'], ['NAV'], [''], ['AP1', DWHT]] };
  const nd = { hdg: 270, wx: [], route: [[0, 0], [0, 300, 'TESTA'], [80, 520]], rwy: '' };
  const fcu = { f: { spd: null, hdg: null, alt: 12000, altMan: false, vs: null }, ap: 1, athr: 1, fd: 1, appr: 0 };
  let talk = [], mark = null, look = [['fwd'], ['fwd']], call = null;
  if (S.crew === 'grad') {
    const g = GRAD(S.grad);
    call = { k: g.k === 'syn' ? 'green' : g.k === 'steep' ? 'red' : 'amber', s: 'Authority gradient', b: g.n + ' · ' + g.s };
    if (g.k === 'steep') { talk = [['CPT', 'We continue. I’ve done this a hundred times.'], ['FO', '(thinks the fuel is low, says nothing)']]; look = [['fwd'], ['down']]; }
    else if (g.k === 'flat') { talk = [['FO', 'Should we divert?'], ['CPT', 'Whatever you think. Your call.']]; look = [['side'], ['other']]; }
    else { talk = [['CPT', 'I would continue. What do you think?'], ['FO', 'Fuel is getting low. I’d divert.'], ['CPT', 'Good point. Let’s divert.']]; look = [['other'], ['other']]; }
    nd.wx = [[-40, 380, 60]];
  }
  if (S.crew === 'pace') {
    const p = PACE[S.pace]; pfd.alt = 1100 - S.pace * 60; pfd.altSel = 3000; pfd.spd = 158; pfd.spdT = 137; pfd.pitch = -3; pfd.fma = [['SPEED'], ['G/S'], ['LOC'], ['CAT 1'], ['AP1', DWHT]];
    fcu.f = { spd: null, hdg: null, alt: 3000, altMan: false, vs: null }; fcu.appr = 1;
    talk = [['FO', p.fo]]; if (p.cp) talk.push(['CPT', p.cp]);
    if (S.pace === 3) { pfd.pitch = 12; pfd.alt = 1050; pfd.spd = 150; pfd.fma = [['MAN TOGA', DWHT], ['SRS'], ['GA TRK'], [''], ['AP1', DWHT]]; }
    look = [S.pace >= 2 ? ['other'] : ['fwd'], S.pace >= 1 ? ['other'] : ['pfd']]; mark = 'pfdL';
    call = { k: ['blue', 'amber', 'red', 'red'][S.pace], s: 'Speaking up · ' + (S.pace + 1) + ' of 4', b: p.n + ': ' + p.s };
  }
  if (S.crew === 'fordec') {
    const f = FORDEC[S.fd]; talk = f.l.slice(); look = [[f.look[0]], [f.look[1]]]; mark = f.mark;
    nd.wx = [[-30, 470, 70], [40, 520, 50]]; nd.rwy = S.fd >= 4 ? 'ALTN' : '';
    if (S.fd >= 4) { nd.route = [[0, 0], [-120, 260, 'ALTN']]; nd.hdg = 230; }
    call = { k: 'blue', s: 'FOR-DEC · ' + (S.fd + 1) + ' of 6', b: f.n + ': ' + f.s };
  }
  return { pfd, nd, fcu, talk, mark, look, ewd: [['', DGRN]], call, alt: pfd.alt };
}

/* ---------- Belastung: Erregung und Leistung (Yerkes-Dodson), Stufen der Automation ---------- */
const AR_OPT = () => S.task === 'complex' ? 0.42 : 0.6;
const perf = (a, opt) => Math.exp(-Math.pow((a - opt) / 0.27, 2));
const AR_STATE = a => a < 0.22 ? { k: 'low', n: 'Underload, hypovigilance', c: '#1d6fe0' } : a > 0.78 ? { k: 'high', n: 'Overload: tunnel vision', c: '#e0364b' } : Math.abs(a - AR_OPT()) < 0.16 ? { k: 'opt', n: 'Optimal arousal', c: '#16a34a' } : a < AR_OPT() ? { k: 'mid', n: 'A little bored', c: '#1d6fe0' } : { k: 'mid', n: 'Rising stress', c: '#f2a516' };
const AUTO = [
  { n: 'Manual flight', s: 'No autopilot, no flight director', fma: [['', ''], [''], [''], [''], ['', '']], f: { spd: 250, hdg: 270, alt: 12000, altMan: true, vs: null }, ap: 0, fd: 0, athr: 0, mark: 'stick',
    v: { hands: 'flying all the time', head: 'out and on the PFD', work: 'high, all the time', skill: 'kept fresh', watch: 'what the aircraft does' } },
  { n: 'Flight director', s: 'Hand flying with guidance', fma: [['SPEED'], ['V/S'], ['HDG'], [''], ['1FD2', DWHT]], f: { spd: 250, hdg: 270, alt: 12000, altMan: true, vs: 0 }, ap: 0, fd: 1, athr: 1, mark: 'pfdL',
    v: { hands: 'flying, follows the bars', head: 'mostly on the PFD', work: 'medium', skill: 'kept fresh', watch: 'bars and modes' } },
  { n: 'Autopilot, selected', s: 'Targets set on the FCU', fma: [['SPEED'], ['ALT'], ['HDG'], [''], ['AP1', DWHT]], f: { spd: 250, hdg: 270, alt: 12000, altMan: true, vs: null }, ap: 1, fd: 1, athr: 1, mark: 'fcu',
    v: { hands: 'off, on the FCU', head: 'short look at the FCU', work: 'low', skill: 'fades if always used', watch: 'FCU and FMA after each change' } },
  { n: 'Autopilot, managed', s: 'FMS flies the flight plan', fma: [['SPEED'], ['ALT CRZ'], ['NAV'], [''], ['AP1', DWHT]], f: { spd: null, hdg: null, alt: 12000, altMan: false, vs: null }, ap: 1, fd: 1, athr: 1, mark: 'mcdu',
    v: { hands: 'off, on the MCDU', head: 'long typing in the MCDU', work: 'very low in cruise, high when re-planning', skill: 'fades if always used', watch: 'FMA, the route, the mode changes' } },
];
function loadScene() {
  const pfd = { spd: 250, spdT: 250, alt: 12000, altSel: 12000, pitch: 2, fma: [['SPEED'], ['ALT'], ['NAV'], [''], ['AP1', DWHT]] };
  const nd = { hdg: 270, wx: [], route: [[0, 0], [0, 300, 'TESTA'], [80, 520]], rwy: '' };
  let fcu = { f: { spd: null, hdg: null, alt: 12000, altMan: false, vs: null }, ap: 1, athr: 1, fd: 1, appr: 0 };
  let talk = [], mark = null, look = [['fwd'], ['fwd']], call = null;
  if (S.load === 'ar') {
    const st = AR_STATE(S.ar); call = { k: st.k === 'opt' ? 'green' : st.k === 'high' ? 'red' : st.k === 'low' ? 'blue' : 'amber', s: 'Arousal ' + Math.round(S.ar * 100) + ' %', b: st.n + ' · performance ' + Math.round(perf(S.ar, AR_OPT()) * 100) + ' %' };
    if (st.k === 'low') { look = [['down'], ['side']]; talk = [['CPT', '(yawns) …what did ATC just say?']]; }
    else if (st.k === 'high') { look = [['pfd'], ['other']]; talk = [['FO', 'Captain, the fuel warning…'], ['CPT', '(stares at the speed, does not hear)']]; pfd.warn = ['ENG 1 FIRE', DRED]; mark = 'pfdL'; }
    else { look = [['fwd'], ['nd']]; talk = st.k === 'opt' ? [['CPT', 'Fuel checked, weather checked. What’s next?']] : []; }
    if (S.ar > 0.78) pfd.warn = ['MASTER WARN', DRED];
  }
  if (S.load === 'auto') {
    const a = AUTO[S.auto]; pfd.fma = a.fma; fcu = { f: a.f, ap: a.ap, athr: a.athr, fd: a.fd, appr: 0 }; mark = a.mark;
    look = [[['stick', 'pfd', 'fcu', 'mcdu'][S.auto], S.auto === 2 ? 1 : 0], ['pfd']];
    call = { k: 'blue', s: 'Level ' + (S.auto + 1) + ' of 4', b: a.n + ' · ' + a.s };
    if (S.auto === 3) talk = [['CPT', 'What’s it doing now?'], ['FO', 'FMA: ALT CRZ, NAV. It levels off at 12,000.']];
    if (S.auto === 0) talk = [['CPT', 'I have control, autopilot off.'], ['FO', 'You have control.']];
  }
  return { pfd, nd, fcu, talk, mark, look, ewd: [['', DGRN]], call, alt: pfd.alt };
}

/* ---------- Bilder im Bild: Brett des Autoritätsgefälles, Blickkegel, Sprechen ---------- */
// Brett über den Köpfen: links (Kapitän) hoch, rechts (FO) tief = steiles Gefälle
const PLANK = (function () {
  const m = mStd('#16a34a', { roughness: 0.4, emissive: '#16a34a', emissiveIntensity: 0.3 });
  const g = new T.Group(); ACF.add(g);
  const bar = mesh(new T.CylinderGeometry(0.009, 0.009, 1, 12).rotateX(Math.PI / 2), m, g);
  const ends = [-1, 1].map(s => mesh(new T.SphereGeometry(0.022, 16, 12), m, g));
  const posts = [-1, 1].map(s => mesh(new T.CylinderGeometry(0.008, 0.008, 1, 8), mStd('#8796ab', { roughness: 0.5 }), g));
  return { g, bar, ends, posts, m };
})();
function placePlank(on, grad) {
  PLANK.g.visible = on; if (!on) return;
  // hinter den Köpfen, unter der Decke: Kapitän links, FO rechts; Höhenunterschied = Gefälle
  const X = CK.X - 0.5, h0 = CK.y + 0.98, d = -0.06 + grad * 0.3;
  const a = P(X, h0 + d / 2, -CK.z), b = P(X, h0 - d / 2, CK.z);
  const mid = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b);
  PLANK.bar.position.copy(mid); PLANK.bar.scale.set(1, 1, L); PLANK.bar.quaternion.setFromUnitVectors(V(0, 0, 1), b.clone().sub(a).normalize());
  PLANK.ends[0].position.copy(a); PLANK.ends[1].position.copy(b);
  PLANK.posts.forEach(p => p.visible = false);
  PLANK.m.color.copy(lin(GRAD(grad).c)); PLANK.m.emissive.copy(lin(GRAD(grad).c));
}
// Blickkegel des PF: breit und schwach bei Langeweile, breit und hell beim Optimum, eng bei Überlastung
const CONE = (function () {
  const m = new T.MeshBasicMaterial({ color: lin('#16a34a'), transparent: true, opacity: 0.2, toneMapped: false, depthWrite: false, side: T.DoubleSide });
  const c = new T.Mesh(new T.ConeGeometry(1, 1, 40, 1, true), m); c.renderOrder = 8; ACF.add(c);
  return { c, m };
})();
function placeCone(on, a) {
  CONE.c.visible = on; if (!on) return;
  const st = AR_STATE(a), half = (a > 0.6 ? lerp(34, 7, smooth(a, 0.6, 0.95)) : 40) * DEG, L = 1.15;
  const e = EYE(0), tgt = a > 0.75 ? ANK.pfdL.p.clone() : P(1.2, 4.75, -0.56);
  const dir = tgt.clone().sub(e).normalize();
  CONE.c.scale.set(Math.tan(half) * L, L, Math.tan(half) * L);
  CONE.c.position.copy(e).addScaledVector(dir, L / 2 + 0.06); CONE.c.quaternion.setFromUnitVectors(V(0, -1, 0), dir);
  CONE.m.color.copy(lin(st.c)); CONE.m.opacity = a < 0.22 ? 0.07 + a * 0.4 : 0.22;
}
// Sprechen: Wellen über dem Kopf dessen, der gerade spricht
const SPK = CREW.map((g, i) => { const m = new T.MeshBasicMaterial({ color: lin('#1d6fe0'), transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: T.DoubleSide }); const r = new T.Mesh(new T.TorusGeometry(0.1, 0.004, 6, 40), m); r.rotation.x = Math.PI / 2; ACF.add(r); return { r, m }; });
function placeSpeak(who, t) {
  SPK.forEach((k, i) => { const on = who === (i ? 'FO' : 'CPT'); const u = (t * 1.2) % 1; k.r.position.copy(EYE(i)).add(V(0.03, 0.2 + u * 0.12, 0)); k.r.scale.setScalar(0.6 + u * 0.9); k.m.opacity = on ? 0.8 * (1 - u) : 0; });
}
