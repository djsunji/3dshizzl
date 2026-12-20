// Start: Ansichten, Beschriftungen, Anzeigen (oben rechts, Ansage), Reiter Labels · Loading · NOTOC · Incidents, Fälle mit Zeitleiste,
// hell/dunkel, Grösse, Bildschleife.

/* ---------- Zustand der Prüfung ---------- */
let cur = null, uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
const SC_T = 90;                                   // Dauer des Falls «Smoke in the forward hold» (s, gerafft)
const SC_EV = [
  [0, 'Cruise at FL 350', 'Lisbon in 1 h 40 min. The corrected loading plan is on board and the NOTOC is signed.', 'green'],
  [8, 'CARGO SMOKE FWD', 'The smoke detectors in the forward hold trigger the warning on the flight deck.', 'red'],
  [14, 'Oxygen masks on', 'Crew on oxygen, communication established, procedure started.', 'amber'],
  [22, 'Agent discharged', 'FWD DISCH: the extinguishing agent fills the forward hold. Ventilation of the hold is off.', 'amber'],
  [34, 'Diversion', 'Land at the nearest suitable airport: Bordeaux, 25 minutes.', 'amber'],
  [40, 'ATC informed', 'MAYDAY. Dangerous goods on board: from the NOTOC, class, UN number, quantity and position, for the information of the airport.', 'red'],
  [70, 'Landing', 'Fire services wait at the runway. They know the dangerous goods and the drill codes before the hold is opened.', 'blue'],
  [84, 'Hold opened', 'The NOTOC copy goes to the fire services. The incident is reported to the authority.', 'green'],
];
const air = () => S.sc === 'smoke' ? 1 - smooth(S.t, 60, 70) : 0;
const smokeAmt = () => S.sc === 'smoke' ? smooth(S.t, 8, 14) * (1 - 0.8 * smooth(S.t, 22, 34)) : 0;
const agentAmt = () => S.sc === 'smoke' ? smooth(S.t, 22, 26) * (1 - 0.5 * smooth(S.t, 84, 90)) : 0;
function evAt(t) { let e = SC_EV[0]; for (const x of SC_EV) if (t >= x[0] - 1e-6) e = x; return e; }
function setScenario(sc, t) {
  const was = S.sc; S.sc = sc; S.t = t || 0; S.play = sc === 'smoke' && S.t < SC_T - 0.5 && was !== 'smoke' ? false : S.play && sc === 'smoke';
  BAG.g.visible = sc === 'bag';
  if (sc === 'smoke') { S.fire = true; if (S.plan !== 'good') { loadPlan('good'); S.signed = true; } }
  if (S.P) applyLayout(S.P, false);
  const tb = $('#timebar'); tb.hidden = sc !== 'smoke';
}

/* ---------- Kameras ---------- */
const VIEW_NAMES = { all: ['Aircraft', 'All'], fwd: ['Forward hold', 'Fwd'], aft: ['Aft & bulk', 'Aft'], labels: ['Labels', 'Labels'], lab: ['Label', 'Label'], ram: ['Radioactive', 'RAM'], fire: ['Fire protection', 'Fire'], leak: ['Leak', 'Leak'], bag: ['Bag', 'Bag'], cabin: ['Cabin', 'Cabin'] };
function viewList() {
  const l = ['all', 'fwd', 'aft', 'labels'];
  if (S.sel && S.view === 'lab') l.push('lab');
  if (S.ramZone || S.view === 'ram') l.push('ram');
  if (S.fire || S.sc === 'smoke') l.push('fire');
  if (S.sc === 'leak') l.push('leak');
  if (S.sc === 'bag') l.push('bag');
  if (S.view === 'cabin') l.push('cabin');
  return l;
}
function buildViews() {
  const L = viewList(), key = L.join(), seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(v => `<button type="button" data-v="${v}"><span class="w">${VIEW_NAMES[v][0]}</span><span class="s">${VIEW_NAMES[v][1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const CF = () => CFLY - ACF.position.y;   // Frachtraumboden im Rahmen des Flugzeugs (ACF hebt sich im Flug)
function camPose(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect)), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  const up = V(0, ACF.position.y, 0), W = (X, y, z) => P(X, y, z).add(up), c = CFLY;
  if (id === 'fwd') return far(W(10.9, c + 0.6, 0), W(10.6, c + 1.25, -8.2));
  if (id === 'aft') return far(W(27.9, c + 0.6, 0), W(27.5, c + 1.5, -13.8));
  if (id === 'ram') { const u = R.ULDK[(S.P && S.P.pos.ram !== 'off' && S.P.pos.ram) || '31']; const X = u.X + 0.75; return far(W(X, c + 0.6, 0), W(X - 0.5, c + 0.95, -4.7)); }
  if (id === 'fire') return far(W(14.5, c + 0.4, 0), W(8.5, c + 3.4, -15.5));
  if (id === 'cabin') return far(W(22, 2.6, 0), W(23.5, 22, -14));
  if (id === 'leak' || id === 'bag') { const o = id === 'bag' ? BAG.g : PK.acid.g; const p = o.getWorldPosition(V(0, 0, 0)); return far(p.clone().add(V(0, 0.35, 0)), p.clone().add(V(1.0, 1.9, -3.6))); }
  if (id === 'labels') { const c0 = V(wx(-18.5 + 5.5 * 1.05), 1.45, WALL.Z); return far(c0, c0.clone().add(V(-0.6, 1.6, -20))); }
  if (id === 'lab' && S.sel && WALL.boxes[S.sel]) { const p = WALL.boxes[S.sel].m.position.clone(); return far(p, p.clone().add(V(-0.35, 0.35, -2.9))); }
  return far(W(21, 2.8, 0), W(3, 23, -51));
}
let tw = null;
function go(id, instant) {
  if (!VIEW_NAMES[id]) id = 'all';
  S.view = id; const c = camPose(id);
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen im Bild ---------- */
const inHold = () => ['fwd', 'aft', 'fire', 'ram', 'leak', 'bag'].includes(S.view);
const ULB = {};
for (const u of R.ULDS) ULB[u.id] = label(u.n, '', '#7f8ea3', () => ACF.localToWorld(P(u.X + (u.bulk ? 1.2 : 0.75), CFLY + (u.bulk ? 1.0 : 1.22), u.bulk ? -0.3 : -0.9)), () => ['fwd', 'aft'].includes(S.view) && !(u.bulk && S.view === 'fwd') && !(u.hold === 'fwd' && S.view === 'aft'), 4);
const HOLDLB = [['Forward hold', 10.85], ['Aft hold', 27.6], ['Bulk hold', 32.9]].map(([n, X]) => label(n, 'Class C', '#1d6fe0', () => ACF.localToWorld(P(X, CFLY - 0.1, -1.6)), () => S.view === 'all' || S.view === 'fire', 3));
const ITLB = label('', '', '#d6246e', () => { const o = S.item && PK[S.item]; return o ? o.g.getWorldPosition(V(0, 0, 0)).add(V(0, o.h + 0.08, -0.1)) : V(); }, () => !!S.item && PK[S.item] && PK[S.item].g.visible && S.view !== 'labels' && S.view !== 'lab' && S.view !== 'all', 1);
const BADLB = [0, 1, 2, 3, 4, 5].map(() => label('', '', '#e0364b', () => V(), () => false, 2));
const FISHLB = label('Fresh fish', 'Perishables (PES)', '#16a34a', () => FISH.g.getWorldPosition(V(0, 0, 0)).add(V(-0.37, 0.45, -0.2)), () => FISH.g.visible && ['fwd', 'aft'].includes(S.view), 3);
const DOGLB = label('Dog in a kennel', 'Live animal (AVI)', '#16a34a', () => DOG.g.getWorldPosition(V(0, 0, 0)).add(V(0, 0.62, -0.2)), () => DOG.g.visible && (S.view === 'aft' || S.view === 'bag'), 3);
const DOLLYLB = label('Offloaded', 'for the next freighter', '#f28c1c', () => DOLLY.g.position.clone().add(V(0, 1.4, 0)), () => R.ITEMS.some(i => S.P && (S.P.pos[i.id] === 'off' || (S.sc === 'leak' && i.id === 'acid'))) && ['fwd', 'all'].includes(S.view), 3);
const RAMLB = label('', '', '#f2a516', () => RAMZ.bar.getWorldPosition(V(0, 0, 0)).add(V(0.25, 0, -0.1)), () => RAMZ.g.visible && (S.view === 'ram' || S.view === 'aft'), 1);
const PAXLB = label('Passengers', 'cabin floor above the hold', '#5f7fa8', () => ACF.localToWorld(P((R.ULDK[(S.P && S.P.pos.ram !== 'off' && S.P.pos.ram) || '31'].X) + 0.7, FLY + 1.45, -0.9)), () => S.view === 'ram', 2);
const WALLLB = label('', '', '#16a34a', () => { const b = S.sel && WALL.boxes[S.sel]; return b ? b.m.position.clone().add(V(0, 0.62, 0)) : V(); }, () => !!S.sel && (S.view === 'labels' || S.view === 'lab'), 1);
const WALLT = label('Hazard labels', 'classes 1 to 9 · handling labels on top', '#0e1b2c', () => V(wx(-18.5 - 1.2), 3.1, WALL.Z), () => S.view === 'labels', 3);
const FIRELB = [['Smoke detectors', 11.5, 0], ['Fire bottle and agent lines', 22.7, -0.9]].map(([n, X, z]) => label(n, '', '#e0364b', () => ACF.localToWorld(P(X, FLY - 0.28, z)), () => S.fire && (S.view === 'fire' || S.view === 'fwd'), 2));
const LEAKLB = label('Leaking package', 'not to be loaded', '#e0364b', () => LEAK.m.position.clone().add(V(0, 0.75, 0)), () => S.sc === 'leak' && (S.view === 'leak' || S.view === 'fwd'), 1);
const BAGLB = label('Checked bag', 'butane gas cartridge inside', '#e0364b', () => BAG.g.getWorldPosition(V(0, 0, 0)).add(V(0, 0.6, -0.1)), () => S.sc === 'bag' && (S.view === 'bag' || S.view === 'aft'), 1);
const SMOKELB = label('Smoke', 'from ULD 13', '#4b4f56', () => ACF.localToWorld(P(R.ULDK['13'].X + 0.75, FLY - 0.4, -0.6)), () => S.sc === 'smoke' && smokeAmt() > 0.2 && (S.view === 'fire' || S.view === 'fwd'), 1);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), callEl = $('#call');
function row(n, a, bad) { return `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
const RULEN = { cao: 'Cargo aircraft only', seg: 'Segregation', food: 'Toxic with food', avi: 'Live animal', ram: 'Radioactive distance', ti: 'TI limit' };
function hudHtml(o) {
  if (S.sc === 'smoke') { const e = evAt(S.t); return row('Event', e[1], e[3] === 'red') + row('Smoke', Math.round(smokeAmt() * 100) + ' %', smokeAmt() > 0.3) + row('Agent', agentAmt() > 0.05 ? 'discharged' : 'armed') + row('Dangerous goods', o.on.length + ' consignments'); }
  if (S.view === 'labels' || S.view === 'lab') { const h = S.sel && R.HAZK[S.sel]; return h ? row('Label', h.n) + (h.cl ? row('Class', h.cl === '7' ? '7' : S.sel) : '') : row('Labels', '19 hazard · 4 handling'); }
  let h = row('Plan', S.plan ? R.PLANS[S.plan].n : 'Edited') + row('Consignments', o.on.length + ' loaded');
  if (o.tiSum) h += row('TI sum', o.tiSum.toFixed(1) + ' · ' + o.need.toFixed(2) + ' m');
  h += o.bad.length ? row('Problems', o.bad.length + ' ✕', 1) : row('Rules', 'all met ✓');
  return h;
}
function updCall(o) {
  let c = null;
  if (S.sc === 'smoke') { const e = evAt(S.t); c = { k: e[3], s: 'Flight AR 421', b: e[1] }; }
  else if (S.sc === 'leak') c = { k: 'red', s: 'Acceptance', b: 'Leaking package: do not load' };
  else if (S.sc === 'bag') c = { k: 'red', s: 'Baggage', b: 'Undeclared gas cartridge: remove and report' };
  else if (o && o.bad.length && ['fwd', 'aft', 'all', 'ram'].includes(S.view)) c = { k: 'red', s: 'Loading plan', b: o.bad.length + (o.bad.length > 1 ? ' problems' : ' problem') + ' to fix' };
  else if (o && !o.bad.length && ['fwd', 'aft', 'all', 'ram'].includes(S.view)) c = { k: 'green', s: 'Loading plan', b: 'All rules met' };
  const h = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
  if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; }
  callEl.className = c ? 'on ' + c.k : '';
}

/* ---------- Reiter Labels ---------- */
function buildLabelsTab() {
  const btn = h => `<button type="button" class="lb" data-lab="${h.k}" title="${h.n}"><img src="${LBL.url(h.k, 120)}" alt=""><span>${h.k === '7I' ? '7 I' : h.k === '7II' ? '7 II' : h.k === '7III' ? '7 III' : h.k === 'CAO' ? 'CAO' : h.k === 'LIB' ? 'Mark' : h.k === 'UP' ? 'Arrows' : h.k === 'HEAT' ? 'Heat' : h.k}</span></button>`;
  $('#labGrid').innerHTML = R.HAZ.map(btn).join('');
  $('#handGrid').innerHTML = R.HANDLING.map(btn).join('');
  $$('#labGrid [data-lab], #handGrid [data-lab]').forEach(b => b.addEventListener('click', () => act('lab:' + b.dataset.lab)));
}
function labDetail() {
  const h = S.sel && R.HAZK[S.sel];
  if (!h) return '<p class="scrcap">Tap a label to see it on the shelf and read what it means.</p>';
  const items = R.ITEMS.filter(i => i.lab.includes(S.sel));
  return `<div class="labd"><img src="${LBL.url(S.sel, 240)}" alt=""><div><b>${h.n}</b>${h.cl ? `<small>Class ${h.cl}${S.sel.length > 1 && /^\d\./.test(S.sel) ? ' · division ' + S.sel.replace('S', '') : ''}</small>` : '<small>Handling label</small>'}</div></div>
  <p class="scrcap" style="color:var(--ar-text)">${h.d}</p>${h.ex ? `<p class="scrcap"><b>Examples:</b> ${h.ex}</p>` : ''}${items.length ? `<p class="scrcap"><b>On this flight:</b> ${items.map(i => i.un + ' ' + i.psn).join(', ')}</p>` : ''}`;
}

/* ---------- Reiter Loading ---------- */
const POSOPT = R.ULDS.map(u => [u.id, u.n]).concat([['off', 'Offload']]);
function buildLoading() {
  $('#cons').innerHTML = R.ITEMS.map(i => `<div class="con" data-it="${i.id}"><button type="button" class="ci" data-item="${i.id}" title="Show the line of the dangerous goods list"><img src="${LBL.url(i.lab[0], 80)}" alt=""><span><b>${i.un} · ${i.psn.replace(/, Type A.*$/, '')}</b><small>Class ${i.cl}${i.pg !== '–' ? ' · PG ' + i.pg : ''} · ${i.q}${i.ram ? ' · TI ' + i.ti : ''}${i.cao ? ' · CAO' : ''}</small></span></button>` +
    `<select data-pos="${i.id}" aria-label="Position of ${i.un}">${POSOPT.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>` +
    (i.ram ? `<div class="ar-seg lv" role="group" aria-label="Level in the container"><button type="button" data-lvl="f">On the floor</button><button type="button" data-lvl="t">On top</button></div>` : '') + `</div>`).join('');
  $$('#cons [data-pos]').forEach(s => s.addEventListener('change', () => act('mv:' + s.dataset.pos + ':' + s.value)));
  $$('#cons [data-lvl]').forEach(b => b.addEventListener('click', () => act('lvl:' + b.dataset.lvl)));
  $$('#cons [data-item]').forEach(b => b.addEventListener('click', () => { act('item:' + b.dataset.item); const p = S.P.pos[b.dataset.item]; if (p && p !== 'off') { const h = R.ULDK[p].hold; go(h === 'fwd' ? 'fwd' : 'aft'); } else go('fwd'); }));
  $$('#planSeg [data-plan]').forEach(b => b.addEventListener('click', () => act('plan:' + b.dataset.plan)));
}
function checkHtml(o) {
  if (!o.bad.length) return `<div class="chk ok"><b>All rules met</b><span>${o.on.length} consignments loaded${o.tiSum ? ', TI sum ' + o.tiSum.toFixed(1) : ''}. The NOTOC can be issued.</span></div>`;
  return `<div class="chk bad"><b>${o.bad.length} problem${o.bad.length > 1 ? 's' : ''}</b></div>` + o.bad.map(b => `<div class="prob"><b>${RULEN[b.rule]}</b><span>${b.t}</span><small>${b.fix}</small></div>`).join('');
}
function dglHtml() {
  const i = S.item && R.ITEMK[S.item]; if (!i) return '<p class="scrcap">Tap a consignment above to see its line.</p>';
  return `<table class="tbl dgl"><tr><th>UN</th><th>Proper shipping name</th><th>Class</th><th>PG</th></tr><tr><td>${i.un.replace('UN ', '')}</td><td>${i.psn}</td><td>${i.cl}</td><td>${i.pg}</td></tr></table>
  <table class="tbl dgl"><tr><th>Labels</th><th>Passenger aircraft<br>PI · max. per package</th><th>Cargo aircraft<br>PI · max. per package</th></tr><tr><td>${i.lab.map(k => R.HAZK[k].n).join(', ')}</td><td${/Forbidden/.test(i.pi[0]) ? ' class="bad"' : ''}>${i.pi[0]}</td><td>${i.pi[1]}</td></tr></table>`;
}

/* ---------- Reiter NOTOC ---------- */
function notocHtml(o) {
  const head = `<div class="nt-h"><b>NOTOC</b><span>Flight AR 421 · Zurich → Lisbon · A321neo · ${new Date().getFullYear()}</span></div>`;
  if (o.bad.length) return head + `<div class="chk bad"><b>Not ready</b><span>The loading plan breaks ${o.bad.length} rule${o.bad.length > 1 ? 's' : ''}. Fix it in the tab Loading before the NOTOC is issued.</span></div>`;
  const rows = R.notoc(S.P).map(r => `<tr><td><b>${r.i.un}</b><small>${r.i.psn}</small><small>AWB ${r.i.awb}</small></td><td>${r.i.cl}</td><td>${r.i.pg}</td><td>${r.i.n}<small>${r.i.qty}</small></td><td>${r.i.ram ? r.i.cat + '<small>TI ' + r.i.ti + '</small>' : '–'}</td><td>${r.i.erg}</td><td><b>${r.pos.id}</b></td></tr>`).join('');
  return head + `<table class="tbl nt"><tr><th>UN · name</th><th>Class</th><th>PG</th><th>Pcs</th><th>RAM</th><th>Drill</th><th>Pos.</th></tr>${rows}</table>
  <h3 class="ar-h3">Other special load</h3><table class="tbl nt"><tr><td>Fresh fish (PES)<small>Perishables</small></td><td><b>${S.P.fish}</b></td></tr><tr><td>Dog in a kennel (AVI)<small>Live animal, 1 kennel</small></td><td><b>${S.P.dog}</b></td></tr></table>
  <div class="nt-s"><span>No damaged or leaking packages have been loaded.</span><b>Loading supervisor: A. Keller</b></div>
  <div class="nt-s ${S.signed ? 'ok' : ''}"><span>Received by the commander${S.signed ? ' · copy kept at Zurich' : ''}.</span><button type="button" class="btn${S.signed ? '' : ' pri'}" id="signBtn">${S.signed ? 'Signed ✓' : 'Sign as commander'}</button></div>`;
}

/* ---------- Reiter Incidents ---------- */
const SC_STEPS = {
  leak: ['Do not load the package.', 'Keep people away, avoid contact. Corrosive: protective gloves.', 'Check the other packages, the dolly and the hold for contamination.', 'Inform the operator; report the dangerous goods incident to the authority.', 'Shipper and packaging are checked: why did it leak?'],
  bag: ['Remove the bag from the hold. Do not open it near the aircraft.', 'Inform the passenger: camping gas is forbidden in baggage.', 'Report the undeclared dangerous goods to the authority.', 'If found in flight: inform the commander, who can take it into account.'],
};
function incHtml() {
  if (S.sc === 'smoke') return `<div class="evs">${SC_EV.map(e => `<button type="button" class="ev${evAt(S.t) === e ? ' now' : ''}" data-go="t:${e[0]}"><span>${e[0]} s</span><b>${e[1]}</b><small>${e[2]}</small></button>`).join('')}</div>`;
  if (S.sc === 'leak' || S.sc === 'bag') return `<ol class="steps">${SC_STEPS[S.sc].map(s => `<li>${s}</li>`).join('')}</ol>`;
  return '<p class="scrcap">Pick a case above.</p>';
}

/* ---------- Bedienung ---------- */
$$('#scSeg [data-sc]').forEach(b => b.addEventListener('click', () => act('sc:' + b.dataset.sc)));
$$('#skinSeg [data-skin]').forEach(b => b.addEventListener('click', () => { S.skin = b.dataset.skin; setSkin(S.skin); changed(); syncUi(); }));
$('#ramBtn').addEventListener('change', e => { S.ramZone = e.target.checked; if (S.ramZone) go('ram'); changed(); syncUi(); });
$('#fireBtn').addEventListener('change', e => { S.fire = e.target.checked; if (S.fire) go('fire'); changed(); syncUi(); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#signBtn'); if (b) act('sign:' + (S.signed ? 0 : 1)); const g = e.target.closest && e.target.closest('#incList [data-go]'); if (g) act(g.dataset.go); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.sc !== 'smoke') { setScenario('smoke', 0); go('fire'); } if (!S.play && S.t >= SC_T - 0.05) S.t = 0; S.play = !S.play; changed(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = false; changed(); syncUi(); });
const tSl = $('#tSl'); tSl.max = SC_T;
tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; changed(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && S.sc === 'smoke' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
function setHtml(el, h) { if (typeof el === 'string') el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function syncUi() {
  $$('#planSeg [data-plan]').forEach(b => b.setAttribute('aria-pressed', b.dataset.plan === S.plan));
  $$('#skinSeg [data-skin]').forEach(b => { const on = b.dataset.skin === S.skin; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('#scSeg [data-sc]').forEach(b => b.setAttribute('aria-pressed', (S.sc || '0') === b.dataset.sc));
  $$('#labGrid [data-lab], #handGrid [data-lab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lab === S.sel));
  if (S.P) {
    $$('#cons [data-pos]').forEach(s => { if (s.value !== S.P.pos[s.dataset.pos]) s.value = S.P.pos[s.dataset.pos]; });
    $$('#cons [data-lvl]').forEach(b => { const on = b.dataset.lvl === S.P.ramLvl; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('#cons [data-item]').forEach(b => b.setAttribute('aria-pressed', b.dataset.item === S.item));
  }
  $('#ramBtn').checked = S.ramZone; $('#fireBtn').checked = S.fire;
  buildViews(); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#timebar').hidden = S.sc !== 'smoke';
  tSl.value = S.t; setOut('#tOut', mmss(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.sc === 'smoke' ? 'In flight' : S.view === 'labels' || S.view === 'lab' ? 'Labels' : 'Loading plan');
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Aircraft', 'A321neo with 190 passengers'], ['Lower holds', 'forward, aft and bulk · Class C'], ['Containers', '10 × LD3-45'], ['Consignments', R.ITEMS.length + ' of dangerous goods'], ['Classes', '1.4S, 2.1, 3, 5.1, 6.1, 7, 8, 9'], ['TI limit', '50 passenger · 200 cargo aircraft']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
  $('#clsList').innerHTML = R.CLASSES.map(c => `<div class="stg" style="--c:${c.k === 'C' ? '#1d6fe0' : '#7f8ea3'}"><b>Class ${c.k}${c.k === 'C' ? ' · the A321neo lower holds' : ''}</b><span>${c.d}</span><span><i>${c.ex}</i></span></div>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bild einstellen ---------- */
function placeAll(dt, now) {
  const o = R.check(S.P); cur = o;
  const a = air();
  park(9 * a, a);
  setDoors(S.sc === 'smoke' ? 0 : 1.35);
  // Container und Packstücke einfärben
  const badIds = new Set(); o.bad.forEach(b => b.ids.forEach(i => badIds.add(i)));
  const badULD = new Set(o.bad.filter(b => b.rule !== 'cao').flatMap(b => b.ids.map(i => i === 'fish' ? S.P.fish : i === 'dog' ? S.P.dog : S.P.pos[i])).filter(Boolean));
  for (const id in ULD3) { const hasDG = R.ITEMS.some(i => S.P.pos[i.id] === id); tintULD(id, badULD.has(id) ? 'bad' : S.item && S.P.pos[S.item] === id ? 'sel' : hasDG ? 'dg' : null); }
  for (const it of R.ITEMS) { const pk = PK[it.id]; const bad = badIds.has(it.id) || (S.sc === 'leak' && it.id === 'acid'); pk.ring.visible = bad || it.id === S.item; pk.ring.material.color.copy(lin(bad ? '#e0364b' : '#16a34a')); }
  // Beschriftungen der Container
  for (const u of R.ULDS) {
    const its = R.ITEMS.filter(i => S.P.pos[i.id] === u.id), sp = [S.P.fish === u.id ? 'fish' : '', S.P.dog === u.id ? 'dog' : ''].filter(Boolean);
    setLabel(ULB[u.id], u.n, its.length ? its.map(i => i.cl).join(' · ') + (sp.length ? ' · ' + sp.join(' · ') : '') : sp.length ? sp.join(' · ') : 'general cargo');
    ULB[u.id].d.style.setProperty('--c', badULD.has(u.id) ? '#e0364b' : its.length ? '#f28c1c' : '#7f8ea3');
  }
  if (S.item) { const i = R.ITEMK[S.item]; setLabel(ITLB, i.un + ' · ' + i.psn.replace(/, Type A.*$/, '').replace(/ \(.*\)$/, ''), 'Class ' + i.cl + (i.cao ? ' · CAO' : '') + (i.ram ? ' · TI ' + i.ti : '')); ITLB.d.style.setProperty('--c', badIds.has(S.item) ? '#e0364b' : '#16a34a'); }
  // Verstösse als Schilder über den Packstücken (ausser dem gewählten)
  BADLB.forEach((lb, k) => {
    const b = o.bad[k]; if (!b || S.sc) { lb.show = () => false; return; }
    const id = b.ids[0], obj = id === 'fish' ? FISH : id === 'dog' ? DOG : PK[id];
    setLabel(lb, RULEN[b.rule], b.rule === 'seg' ? 'Class ' + R.ITEMK[b.ids[0]].cl + ' / ' + R.ITEMK[b.ids[1]].cl : b.rule === 'ram' ? 'too close to the cabin' : b.rule === 'cao' ? 'not on a passenger aircraft' : b.rule === 'food' ? 'with fresh fish' : 'next to the dog');
    lb.get = () => obj.g.getWorldPosition(V(0, 0, 0)).add(V(0.1, obj.h + 0.3, -0.25));
    lb.show = () => obj.g.visible && id !== S.item && ['fwd', 'aft', 'ram'].includes(S.view) && !(b.rule === 'ram' && S.view === 'ram');
  });
  // Radioaktiv: Abstand
  placeRamZone(S.ramZone || S.view === 'ram', S.P, o);
  setLabel(RAMLB, o.gap.toFixed(2) + ' m to the cabin floor', 'required ' + o.need.toFixed(2) + ' m (TI sum ' + o.tiSum.toFixed(1) + ')');
  RAMLB.d.style.setProperty('--c', o.gap < o.need ? '#e0364b' : '#16a34a');
  // Etikettenwand
  for (const k in WALL.boxes) WALL.boxes[k].ring.visible = k === S.sel;
  if (S.sel) { const h = R.HAZK[S.sel]; setLabel(WALLLB, h.n, h.cl ? 'Class ' + h.cl : 'Handling label'); }
  // Brandschutz, Rauch, Löschmittel, Leck, Koffer
  showFire(S.fire || S.sc === 'smoke');
  placeClouds(smokeAmt(), agentAmt(), now / 1000);
  const leak = S.sc === 'leak' && PK.acid.g.visible;
  LEAK.m.visible = leak; LEAK.drops.forEach(d => { d.visible = leak; });
  if (leak) { const p = PK.acid.g.getWorldPosition(V(0, 0, 0)); LEAK.m.position.set(p.x + 0.1, p.y + 0.006, p.z - 0.05); LEAK.m.scale.setScalar(0.7 + 0.25 * Math.sin(now / 900)); LEAK.drops.forEach((d, i) => { const u = ((now / 900) + i / 3) % 1; d.position.set(p.x + 0.22, p.y + 0.12 * (1 - u), p.z - 0.29); }); }
  BAG.can.rotation.z = Math.sin(now / 700) * 0.08;
}
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 500)) return; lastPanel = now;
  const o = cur, vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('labels')) setHtml('#labDet', labDetail());
  if (vis('loading')) { setHtml('#chkBox', checkHtml(o)); setHtml('#dgl', dglHtml()); }
  if (vis('notoc')) setHtml('#notoc', notocHtml(o));
  if (vis('incidents')) setHtml('#incList', incHtml());
}

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { S.t = Math.min(SC_T, S.t + dt * 1.0); if (S.t >= SC_T) { S.play = false; syncUi(); } uiDirty = true; }
  const y0 = ACF.position.y;
  movePackages(now);
  placeAll(dt, now);
  const dy = ACF.position.y - y0; if (dy && !tw) { camera.position.y += dy; controls.target.y += dy; }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(cur); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    setOut('#hudCap', S.sc === 'smoke' ? evAt(S.t)[2] : cur.bad.length && !S.sc ? cur.bad[0].fix : '');
    setOut('#tOut', mmss(S.t));
    if (document.activeElement !== tSl) tSl.value = S.t;
    const pb = $('#playBtn'); const ph = S.play ? PAUSE_I : PLAY_I; if (pb._h !== ph) { pb._h = ph; pb.innerHTML = ph; }
  }
  renderer.render(scene, camera); updLabels();
  updCall(cur);
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLabelsTab(); buildLoading(); buildLessons(); buildInfo(); applyTheme();
loadPlan('draft'); applyLayout(S.P, true); setScenario(null, 0);
Rahmen.init({ onTab: n => { S.tab = n; if (n === 'labels' && S.view !== 'lab') go('labels'); if (n === 'loading' && !['fwd', 'aft', 'ram'].includes(S.view)) go('fwd'); if (n === 'incidents' && !S.sc) { setScenario('smoke', 0); go('fire'); } changed(); syncUi(); }, onLayout: resize });
placeAll(-1, performance.now()); resize(); syncUi(); go('all', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.DG = { S, R, E, go, act, openLesson, syncUi, camera, controls, PK, ULD3, WALL, LESSONS, LBL, setScenario };
