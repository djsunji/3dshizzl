/* ====================== MODI: MODELL, SYSTEMFÜHRER, FLUGPHYSIK ====================== */
Object.assign(VIEWS, {
  pside: { dir: [0.02, 0.10, 1], t: [R0.x - 4, 0, 0], span: 58 }, pmid: { dir: [0.03, 0.13, 1], t: [R0.x + 1, 0.4, 0], span: 30 }, pnose: { dir: [0.02, 0.06, 1], t: [0, 0.3, 0], span: 44 },
  p34: { dir: [-0.55, 0.32, 0.77], t: [R0.x - 2, 0, 0], span: 50 }, pfront: { dir: [-1, 0.14, 0.06], t: [R0.x, 0.5, 0], span: 46 },
  pwing: { dir: [-0.14, 0.95, 0.30], t: [21.5, -0.6, 9.5], span: 21 }, prear: { dir: [0.75, 0.35, 0.56], t: [30, 0, 4], span: 60 },
  ptop: { dir: [0.0001, 1, 0.012], t: [R0.x, 0, 0], span: 50 },
  pmach: { dir: [-0.5, 0.55, 0.68], t: [R0.x - 1, -0.3, 3], span: 38 }, pflap: { dir: [0.55, 0.6, 0.58], t: [23, -1.0, 9], span: 17 }
});
const MODE_TABS = { model: ['Parts', 'Info', 'Controls', 'View'], sys: ['Systems', 'Explanation', 'Controls', 'View'], pof: ['Lessons', 'Diagram', 'Controls', 'View'] };
function setMode(m) {
  if (m === S.mode || !MODE_TABS[m]) return;
  if (S.mode === 'pof') leavePof();
  if (S.mode === 'sys') leaveSys();
  S.mode = m; document.body.dataset.mode = m;
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS[m][i]; });
  if (m === 'model') { S.lblOnly = null; select(null); runPreset(PRESETS[0]); }
  if (m === 'sys') enterSys();
  if (m === 'pof') enterPof();
  setTab('teile'); lastLive = ''; syncLive(true); dirty = true;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS.model[i]; });

/* ====================== SYSTEMFÜHRER ====================== */
const sysListEl = $('sysList'), docEl = $('doc');
const SHELL = SKINS.concat(CTRL);
const SOLID_DOCS = ['licht', 'tueren', 'triebwerke', 'kabine'];      // System liegt aussen: Hülle bleibt deckend
const DOCX = { triebwerke: { ghost: ['gondel'] } };
SYSDOC.forEach((d, i) => {
  const li = document.createElement('li');
  li.innerHTML = '<button type="button" data-i="' + i + '"><span class="ata"><i style="--c:' + hex(d.col) + '"></i>' + esc(d.ata) + '</span><b>' + esc(d.name) + '</b></button>';
  sysListEl.appendChild(li); d.btn = li.firstChild;
});
sysListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; showSysDoc(SYSDOC[+b.dataset.i]); if (PHONE.matches) setTab('info'); });
function flyView(w, dur) {
  if (S.inside) { setInside(false); dur = 0; }
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const d = V(w.dir[0], w.dir[1], w.dir[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]);
  flyTo(t.clone().addScaledVector(d, distFor(w.span)), t, dur); S.view = null; syncBar();
}
function showSysDoc(d, keepView) {
  S.doc = d; S.hit = ''; DEMO.id = null;
  const on = new Set(d.comps.concat(d.ctx || [], GEARS)), solid = SOLID_DOCS.indexOf(d.id) >= 0, gh = DOCX[d.id] && DOCX[d.id].ghost || [];
  comps.forEach(c => {
    let vis = on.has(c.id), ghost = false;
    if (!vis && SHELL.indexOf(c.id) >= 0) { vis = true; ghost = !solid; }
    if (gh.indexOf(c.id) >= 0) { vis = true; ghost = true; }
    c.vis = vis; if (c.ghost !== ghost) { c.ghost = ghost; applyGhost(c); }
  });
  S.cut = d.cut || 'aus'; applyCut(); S.preset = null; applyVis();
  S.lblOnly = d.comps.concat(d.ctx || []);
  if (!keepView) { if (typeof d.view === 'string') goView(d.view); else if (d.view) flyView(d.view); else goView('home'); }
  SYSDOC.forEach(x => x.btn.setAttribute('aria-current', x === d));
  if (d.btn.scrollIntoView && !PHONE.matches) d.btn.scrollIntoView({ block: 'nearest' });
  renderDoc(); lastLive = ''; syncLive(true); dirty = true;
}
/* Vorführ-Schaltflächen je System */
const ACTS = {
  apu: { t: () => A.apu ? 'Stop APU' : 'Start APU', on: () => A.apu, run: () => { A.apu = !A.apu; } },
  ext: { t: () => A.ext ? 'Disconnect external power' : 'Connect external power', on: () => A.ext, run: () => { A.ext = !A.ext; } },
  eng: { t: () => A.eng[0] || A.eng[1] ? 'Shut down engines' : 'Start engines', on: () => A.eng[0] && A.eng[1], run: () => { const o = !(A.eng[0] || A.eng[1]); A.eng = [o, o]; if (!o) { A.thr = 0; A.revCmd = 0; } } },
  eng1: { t: () => 'Engine 1 only', on: () => A.eng[0] && !A.eng[1], run: () => { const o = !(A.eng[0] && !A.eng[1]); A.eng = [o, false]; if (!o) A.thr = 0; } },
  yelec: { t: () => 'Yellow electric pump', on: () => A.yelec, run: () => { A.yelec = !A.yelec; } },
  rat: { t: () => A.ratCmd ? 'Stow RAT' : 'Deploy RAT (in flight)', on: () => A.ratCmd, run: () => { A.ratCmd = !A.ratCmd; if (A.ratCmd) A.air = true; else if (!(run(0) || run(1) || A.apuN > 0.95 || A.ext)) A.air = false; } },
  gear: { t: () => A.gearCmd ? 'Retract gear' : 'Extend gear', on: () => !A.gearCmd, run: () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; A.doorCmd = 0; } } },
  door: { t: () => A.doorCmd ? 'Close doors' : 'Open doors', on: () => !!A.doorCmd, run: () => { A.doorCmd = A.doorCmd ? 0 : 1; } },
  light: { t: () => A.lights ? 'Lights off' : 'Lights on', on: () => A.lights, run: () => { A.lights = !A.lights; } },
  radar: { t: () => 'Weather radar', on: () => A.radar, run: () => { A.radar = !A.radar; } },
  ai: { t: () => A.ai ? 'Anti-ice off' : 'Anti-ice on', on: () => A.ai, run: () => { A.ai = !A.ai; } },
  ctl: { t: () => DEMO.id === 'ctl' ? 'Stop demonstration' : 'Demonstrate controls', on: () => DEMO.id === 'ctl', run: () => startDemo('ctl') },
  flaps: { t: () => DEMO.id === 'flaps' ? 'Stop demonstration' : 'Cycle the flaps', on: () => DEMO.id === 'flaps', run: () => startDemo('flaps') },
  rev: { t: () => 'Thrust reverser', on: () => !!A.revCmd, run: () => { if (!A.eng[0] && !A.eng[1]) A.eng = [true, true]; A.revCmd = A.revCmd ? 0 : 1; if (A.revCmd) A.thr = 0; } },
  ph_park: { t: () => 'Parked', on: () => phase === 'park', run: () => setPhase('park') },
  ph_to: { t: () => 'Take-off', on: () => phase === 'to', run: () => setPhase('to') },
  ph_cruise: { t: () => 'Cruise', on: () => phase === 'cruise', run: () => setPhase('cruise') },
  ph_ldg: { t: () => 'Approach', on: () => phase === 'ldg', run: () => setPhase('ldg') }
};
const DEMO = { id: null, t: 0, i: 0 };
const DEMOS = {
  ctl: [[0, { rollCmd: 0, pitchCmd: 0, yawCmd: 0, sbCmd: 0 }], [0.3, { rollCmd: -1 }], [2.3, { rollCmd: 1 }], [4.3, { rollCmd: 0, pitchCmd: 1 }], [6.1, { pitchCmd: -1 }], [7.9, { pitchCmd: 0, yawCmd: 1 }], [9.5, { yawCmd: -1 }], [11.1, { yawCmd: 0, sbCmd: 1 }], [13.0, { sbCmd: 0 }], [14.4, null]],
  flaps: [[0, { conf: 0 }], [0.4, { conf: 1 }], [3.4, { conf: 2 }], [6.0, { conf: 3 }], [8.6, { conf: 4 }], [11.2, { conf: 5 }], [15.0, { conf: 0 }], [20.0, null]]
};
function startDemo(id) { if (DEMO.id === id) { DEMO.id = null; return; } DEMO.id = id; DEMO.t = 0; DEMO.i = 0; }
function stepDemo(dt) {
  if (!DEMO.id) return false;
  DEMO.t += dt; const q = DEMOS[DEMO.id];
  while (DEMO.id && DEMO.i < q.length && q[DEMO.i][0] <= DEMO.t) {
    const o = q[DEMO.i][1]; DEMO.i++;
    if (!o) DEMO.id = null; else Object.assign(A, o);
    syncCtl(); lastLive = '';
  }
  return true;
}
/* Weiter-Leiste (Projektregel: der Weiter-Knopf ist immer sichtbar und bedienbar): liegt fest unten im Menü, am Handy über der
   Reiterleiste. Im Reiter Systems blättert sie die Kapitel, in Flight physics die Lektionen; in den anderen Reitern führt sie zu dem
   zurück, was zuletzt offen war. */
const NX = document.createElement('div'); NX.className = 'rl-away a321-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
let nxLast = '';                                                  // 'sys' oder 'pof': zuletzt gelesen
/* Handy: Anfang des Textes unter das stehende Bild rollen (scrollIntoView würde ihn dahinter verstecken) */
function showTop(el) { window.scrollBy({ top: el.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' }); }
function nextBar() {
  if (S.mode === 'sys' && S.doc) nxLast = 'sys'; else if (S.mode === 'pof') nxLast = 'pof';
  const at = document.querySelector('.ar-tab[aria-selected=true]'), tab = at ? at.dataset.tab : '';
  if (tab === 'controls' && S.mode === 'sys' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl';   // sonst bliebe der Reiter leer
  const sys = nxLast === 'sys', list = sys ? SYSDOC : LESSONS, i = sys ? SYSDOC.indexOf(S.doc) : PF.lesson, on = !!nxLast && i >= 0 && !(tab === 'systems' && !S.doc);
  NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === (sys ? 'systems' : 'physics'), p = list[i - 1], n = list[i + 1], no = k => sys ? 'Chapter ' + (k + 1) : 'Lesson ' + (k + 1);
  const l = here ? (p ? [i - 1, '‹ ' + no(i - 1), p.name] : null) : [i, '‹ Back to ' + no(i).toLowerCase(), list[i].name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>' + no(i) + ' of ' + list.length + '</small><b>' + esc(list[i].name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || list[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, sys = nxLast === 'sys', back = k === (sys ? SYSDOC.indexOf(S.doc) : PF.lesson), t = sys ? 'systems' : 'physics', at = document.querySelector('.ar-tab[aria-selected=true]');
  if (!at || at.dataset.tab !== t) Rahmen.show(t);
  if (!back) { if (sys) showSysDoc(SYSDOC[k]); else loadLesson(k); }
  nextBar();
  const pn = document.querySelector('[data-panel=' + t + ']'), el = sys ? docEl : lesTextEl;
  if (PHONE.matches) showTop(el); else if (pn) pn.scrollTop = sys ? 0 : Math.max(0, el.getBoundingClientRect().top - pn.getBoundingClientRect().top + pn.scrollTop - 12);
});
document.querySelectorAll('.ar-tab').forEach(b => new MutationObserver(nextBar).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
function renderDoc() {
  const d = S.doc; if (!d) { docEl.innerHTML = ''; nextBar(); return; }
  const i = SYSDOC.indexOf(d), pv = SYSDOC[i - 1], nx = SYSDOC[i + 1], acts = (d.act || []).filter(k => ACTS[k]);
  docEl.innerHTML =
    '<div class="dh"><div><span class="ata"><i style="background:' + hex(d.col) + '"></i>ATA ' + esc(d.ata) + '</span><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p>' + (S.hit ? '<p class="hit">Clicked: ' + esc(S.hit) + '</p>' : '') +
    (acts.length ? '<div class="demo">' + acts.map(k => '<button type="button" class="btn" data-a="' + k + '" aria-pressed="false"></button>').join('') + '</div>' : '') +
    '<p class="live" id="docLive"></p>' +
    '<h3>How it works</h3><ol class="steps">' + d.ablauf.map(t => '<li><span>' + esc(t) + '</span></li>').join('') + '</ol>' +
    '<h3>Im Cockpit</h3><p class="cock">' + esc(d.cockpit) + '</p>' +
    '<h3>ATPL exam knowledge</h3><ul class="exam">' + d.pruef.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<h3>In the model</h3><ul class="chips">' + d.comps.map(id => byId[id]).filter(Boolean).map(c => '<li><button type="button" data-c="' + c.id + '" title="Fly to"><i style="--c:' + hex(c.color) + '"></i>' + esc(c.name) + '</button></li>').join('') + '</ul>' +
    '<button type="button" class="btn rpopen" data-a="_ctl" style="width:100%;margin-top:16px">Open full control panel</button>' +
    '<div class="pn"><button type="button" data-n="' + (i - 1) + '"' + (pv ? '' : ' disabled') + '>' + (pv ? '<small>‹ ATA ' + esc(pv.ata) + '</small>' + esc(pv.name) : '') + '</button>' +
    '<button type="button" data-n="' + (i + 1) + '"' + (nx ? '' : ' disabled') + '>' + (nx ? '<small>ATA ' + esc(nx.ata) + ' ›</small>' + esc(nx.name) : '') + '</button></div>';
  docEl.scrollTop = 0; syncDoc(); nextBar();
}
function syncDoc(dl) {
  const d = S.doc; if (!d || S.mode !== 'sys') return;
  const el = $('docLive'); if (el) el.textContent = dl != null ? dl : sysLive(d);
  docEl.querySelectorAll('.demo [data-a]').forEach(b => { const a = ACTS[b.dataset.a], t = a.t(); if (b.textContent !== t) b.textContent = t; b.setAttribute('aria-pressed', !!a.on()); });
}
docEl.addEventListener('click', e => {
  const a = e.target.closest('[data-a]'), n = e.target.closest('[data-n]'), c = e.target.closest('[data-c]');
  if (a) {
    if (a.dataset.a === '_ctl') { document.body.dataset.rp = 'ctl'; return; }
    const k = a.dataset.a; ACTS[k].run(); if (k.indexOf('ph_') === 0) syncCtl(); else anyCmd();
    lastLive = ''; syncLive(true); return;
  }
  if (n) { const d = SYSDOC[+n.dataset.n]; if (d) showSysDoc(d); return; }
  if (c) { const cc = byId[c.dataset.c]; if (cc) { if (!cc.vis) { cc.vis = true; applyVis(); } focusComp(cc); } }
});
$('rpBack').addEventListener('click', () => { delete document.body.dataset.rp; });
function sysPick(c, sub) {
  const d = S.doc && S.doc.comps.indexOf(c.id) >= 0 ? S.doc : SYSDOC.filter(x => x.comps.indexOf(c.id) >= 0)[0];
  if (!d) return;
  if (d !== S.doc) showSysDoc(d, true);
  S.hit = sub || c.name; renderDoc(); delete document.body.dataset.rp;
  if (PHONE.matches) setTab('info');
}
function sysLive(d) {
  const hp = A.hp.map(p => Math.round(p / 50) * 50), eng = run(0) || run(1);
  switch (d.id) {
    case 'hydraulik': return 'Now: green ' + hp[0] + ' psi, blue ' + hp[1] + ' psi, yellow ' + hp[2] + ' psi' + (A.ptu ? ', the PTU is running' : '') + '.';
    case 'elektrik': return liveText('elektrik', hp);
    case 'klima': return liveText('klima', hp);
    case 'pneumatik': return liveText('zapfluft', hp);
    case 'kraftstoff': return liveText('kraftstoff', hp);
    case 'eis': return 'Now: ' + (FS.wai ? 'Wing and engine intakes are heated with bleed air' : A.ai ? 'Anti-ice selected, but without an engine running there is no hot air' : 'Wing and engine anti-ice off') + (eng || A.ai ? '; probes and windows are heated electrically.' : '; probes are heated only with an engine running.');
    case 'apu': return 'Now: ' + (A.apuN > 0.95 ? 'APU running at 100 % and supplying electricity and bleed air.' : A.apu ? 'APU starting, speed ' + Math.round(A.apuN * 100) + ' %.' : 'APU off' + (A.apuFlap > 0.02 ? ', the air inlet closes.' : '.'));
    case 'triebwerke': return 'Now: N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %, N2 ' + Math.round(A.n2[0] * 100) + ' | ' + Math.round(A.n2[1] * 100) + ' %' + (A.rev > 0.5 ? ', reverser open.' : '.');
    case 'fahrwerk': return 'Now: landing gear ' + (A.gear >= 0.999 ? 'down and locked' : A.gear <= 0.001 ? 'up, doors closed' : A.gearCmd ? 'extending' : 'retracting') + '.';
    case 'tueren': return 'Now: doors ' + (A.door >= 0.999 ? 'open' : A.door <= 0.001 ? 'closed' : A.doorCmd ? 'opening' : 'closing') + '.';
    case 'licht': return 'Now: exterior lights ' + (A.lights ? 'on, strobes and beacon flashing' : 'off') + (A.radar ? ', the weather radar is scanning' : '') + '.';
    case 'steuerung': return DEMO.id === 'ctl' ? 'Demonstration: ailerons with spoilers, elevators, rudder, then speed brakes.' : 'Now: CONF ' + CONF[A.conf][2] + ', slats ' + Math.round(A.slat) + '°, flaps ' + Math.round(A.flap) + '°, stabilizer ' + nf(A.ths, 1) + '°.';
    case 'feuer': return 'The red stripes show the path of the extinguishing agent from the bottles to the engines, APU and cargo hold.';
    case 'sauerstoff': return 'The stripes show the path of the oxygen to the cockpit and cabin.';
    case 'wasser': return 'The stripes show fresh water to galleys and toilets and waste water to the tank.';
    case 'autoflug': case 'anzeigen': return 'Now: ' + ({ park: 'Parked', to: 'Take-off', cruise: 'Cruise', ldg: 'Approach', roll: 'Roll-out' }[phase] || 'freely chosen state') + '. The cockpit screens show the matching state.';
    case 'navigation': return A.radar ? 'Now: the radar antenna in the nose sweeps, the picture appears on the ND.' : '';
    default: return '';
  }
}
function enterSys() { select(null); showSysDoc(S.doc || SYSDOC[0]); }
function leaveSys() { DEMO.id = null; S.lblOnly = null; S.hit = ''; delete document.body.dataset.rp; }

/* ====================== FLUGPHYSIK ====================== */
const lesListEl = $('lesList'), lesTextEl = $('lesText');
LESSONS.forEach((L, i) => {
  const li = document.createElement('li');
  li.innerHTML = '<button type="button" data-i="' + i + '"><span>' + (i + 1) + '</span>' + esc(L.name) + '</button>';
  lesListEl.appendChild(li); L.btn = li.firstChild;
});
lesListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; loadLesson(+b.dataset.i); if (PHONE.matches) lesTextEl.scrollIntoView({ block: 'start', behavior: REDUCED ? 'auto' : 'smooth' }); });
lesTextEl.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b && LESSONS[+b.dataset.l]) loadLesson(+b.dataset.l); });
const PF0 = { prim: 'ias', ias: 250, alpha: 2, alt: 10000, mass: 70, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, law: false, mtrim: true };
const STAB = { runs: [], cur: null };
const pnHtml = i => {
  const p = LESSONS[i - 1], n = LESSONS[i + 1];
  return '<div class="pn"><button type="button" data-l="' + (i - 1) + '"' + (p ? '' : ' disabled') + '>' + (p ? '<small>‹ Lesson ' + i + '</small>' + esc(p.name) : '') + '</button>' +
    '<button type="button" data-l="' + (i + 1) + '"' + (n ? '' : ' disabled') + '>' + (n ? '<small>Lesson ' + (i + 2) + ' ›</small>' + esc(n.name) : '') + '</button></div>';
};
function loadLesson(i, keepCam) {
  const L = LESSONS[i]; PF.lesson = i;
  Object.assign(PF, PF0, L.set, { dAl: 0, dAlV: 0, gust: 0, gustT: 0 });
  PF.show = Object.assign({ forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 0, shock: 1 }, L.show);
  PF.chart = L.chart; STAB.runs = []; STAB.cur = null;
  lesTextEl.innerHTML = '<h2>' + esc(L.name) + '</h2><p class="sub">Lesson ' + (i + 1) + ' of ' + LESSONS.length + ' · ' + esc(L.sub) + '</p>' + L.html + pnHtml(i);
  lesTextEl.scrollTop = 0;
  LESSONS.forEach((x, k) => x.btn.setAttribute('aria-current', k === i));
  PR = pfSolve(PF); pofSync();
  if (!keepCam) goView(L.view);
  nextBar();
}
/* Flugzeugzustand aus dem Rechenmodell: Klappen, Fahrwerk, Schub, Trimmung, Anzeigen */
function pofSync(skip) {
  const R = PR;
  A.conf = PF.conf; A.gearCmd = PF.gear ? 1 : 0; A.thr = R.thr; A.eng = [true, true]; A.air = true;
  A.thsCmd = clamp(1.5 + (-R.Lt / R.Wn) * 60 + (PF.mtrim ? 4 * R.sh : 0), -4, 13.5);
  A.pitchCmd = R.stall || R.lim ? 0.7 : 0;
  A.iasCmd = A.ias = R.ias; A.altCmd = A.alt = PF.alt;
  syncPofCtl(skip); pofHud(); drawChart(); dirty = true;
}
const SLD = [['pIas', v => { PF.prim = 'ias'; PF.ias = v; }], ['pAl', v => { PF.prim = 'alpha'; PF.alpha = v; }], ['pGam', v => { PF.gam = v; }], ['pPhi', v => { PF.phi = v; }],
  ['pAlt', v => { PF.alt = v; }], ['pMass', v => { PF.mass = v; }], ['pCg', v => { PF.cg = v; }]];
SLD.forEach(q => { const el = $(q[0]); el.addEventListener('input', () => { q[1](+el.value); PR = pfSolve(PF); pofSync(q[0]); }); el.addEventListener('change', () => pofSync()); });
const ftTxt = v => v >= 10000 ? 'FL ' + Math.round(v / 100) : String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ft';
function syncPofCtl(skip) {
  const R = PR, set = (id, v, t) => { if (id !== skip) $(id).value = v; $(id + 'O').textContent = t; };
  set('pIas', Math.round(R.ias), Math.round(R.ias) + ' kt'); set('pAl', Math.round(R.aI * 10) / 10, deg(R.aI));
  set('pGam', PF.gam, deg(PF.gam)); set('pPhi', PF.phi, nf(PF.phi, 0) + '°'); set('pAlt', PF.alt, ftTxt(PF.alt));
  set('pMass', PF.mass, nf(PF.mass, 1) + ' t'); set('pCg', PF.cg, nf(PF.cg, 0) + ' % MAC');
  document.querySelectorAll('#pConf button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === PF.conf));
  $('pConfO').textContent = 'CONF ' + AERO.name[PF.conf] + ' · ' + CONF[PF.conf][0] + '°/' + CONF[PF.conf][1] + '°';
  $('pGear').setAttribute('aria-pressed', !!PF.gear); $('pTrim').setAttribute('aria-pressed', !!PF.mtrim); $('pLaw').setAttribute('aria-pressed', !!PF.law);
  document.querySelectorAll('#pofShow [data-k]').forEach(b => b.setAttribute('aria-pressed', !!PF.show[b.dataset.k]));
}
$('pConf').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; PF.conf = +b.dataset.f; PR = pfSolve(PF); pofSync(); });
$('pGear').addEventListener('click', () => { PF.gear = !PF.gear; PR = pfSolve(PF); pofSync(); });
$('pTrim').addEventListener('click', () => { PF.mtrim = !PF.mtrim; PR = pfSolve(PF); pofSync(); });
$('pLaw').addEventListener('click', () => { PF.law = !PF.law; PR = pfSolve(PF); pofSync(); });
$('pofReset').addEventListener('click', () => loadLesson(PF.lesson, true));
$('pGust').addEventListener('click', () => {
  PF.gust = 1; PF.gustT = 0; PF.dAl = 3.5; PF.dAlV = 0;
  STAB.cur = { cg: PF.cg, sm: PR.sm, pts: [[0, 3.5]] }; STAB.runs.push(STAB.cur); if (STAB.runs.length > 4) STAB.runs.shift();
  PF.chart = 'stab'; PR = pfSolve(PF); pofSync();
});
function pofRec() { if (STAB.cur && PF.gust) STAB.cur.pts.push([PF.gustT, PF.dAl]); }
$('pofShow').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; PF.show[k] = PF.show[k] ? 0 : 1; syncPofCtl(); dirty = true; });
$('pofCam').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) goView(b.dataset.v === 'lesson' ? LESSONS[PF.lesson].view : b.dataset.v); });
$('chartSeg').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { PF.chart = b.dataset.c; CHT.hx = null; drawChart(); } });

/* ---------- Werte und Warnungen im Bild ---------- */
const hudEl = $('pofHud');
function pofHud() {
  const R = PR, tk = tuckOf(R), al = R.aI + tk, ga = R.gam * D2R, ph = R.phi * D2R;
  const th = Math.asin(clamp(Math.cos(al * D2R) * Math.sin(ga) + Math.sin(al * D2R) * Math.cos(ph) * Math.cos(ga), -1, 1)) / D2R;
  const cells = [['IAS', Math.round(R.ias) + ' kt'], ['Mach', nf(R.M, 2)], ['Height', ftTxt(PF.alt)], ['Mass', nf(PF.mass, 1) + ' t', 'x'],
    ['α angle of attack', deg(al), '', PCOL.alpha], ['θ attitude', deg(th), '', PCOL.axis], ['γ path', deg(R.gam), '', PCOL.path], ['φ bank', nf(R.phi, 0) + '°', 'x'],
    ['n load', nf(R.nz, 2) + ' g'], ['C<sub>L</sub>', nf(R.cl, 2)], ['L/D', nf(R.ld, 1), 'x'], ['V<sub>S</sub>', Math.round(R.vsn) + ' kt', 'x'],
    ['TAS', Math.round(R.tas / KT) + ' kt', 'x'], ['thrust needed', kN(R.Treq), 'x'], ['Centre of gravity', nf(PF.cg, 0) + ' % MAC', 'x'], ['Static margin', nf(R.sm * 100, 0) + ' % MAC', 'x']];
  const st = [];
  if (R.stall) st.push(['crit', '✕', 'Stall']);
  if (R.lim === 'vs') st.push(['crit', '✕', 'Slower than V_S: altitude cannot be held']);
  if (R.lim === 'amax') st.push(['warn', '!', 'α max: protection limits']);
  else if (PF.law && R.aI >= R.prot.floor) st.push(['warn', '!', 'Alpha Floor: TOGA']);
  else if (PF.law && R.aI >= R.prot.prot) st.push(['warn', '!', 'α prot reached']);
  if (R.buf) st.push(['ser', '!', R.buf === 'high' ? 'Buffet from shock' : 'Buffet before the stall']);
  if (tk < -0.3) st.push(['crit', '✕', 'Mach tuck: nose drops']);
  if (R.mmo) st.push(['ser', '!', 'Above M_MO 0.82']);
  if (R.vmo) st.push(['ser', '!', 'Above V_MO 350 kt']);
  if (PF.conf && R.ias > VFE[PF.conf] + 1) st.push(['ser', '!', 'Above V_FE ' + VFE[PF.conf] + ' kt']);
  if (PF.gear && R.ias > 281) st.push(['ser', '!', 'Landing gear: above V_LE 280 kt']);
  if (R.sm < -0.005) st.push(['crit', '✕', 'Unstable: CG behind NP']); else if (R.sm < 0.04) st.push(['warn', '!', 'Barely stable']);
  if (R.nz > 2.5) st.push(['crit', '✕', 'Above 2.5 g']); else if (R.phi > 67) st.push(['warn', '!', 'Bank above 67°']);
  if (R.Treq > R.Tmax) st.push(['warn', '!', 'Not enough thrust']);
  if (!st.length) st.push(['good', '✓', 'In balance · buffet margin ' + nf(R.nBuf, 2) + ' g']);
  if (R.shock > 0.25 && !R.buf) st.push(['info', 'i', 'Shock wave on the wing']);
  hudEl.innerHTML = '<dl>' + cells.map(c => '<div' + (c[2] ? ' class="x"' : '') + '><dt>' + (c[3] && PF.show.angles && LESSONS[PF.lesson].id !== 'turn' ? '<i style="--c:' + hex(c[3]) + '"></i>' : '') + c[0] + '</dt><dd>' + c[1] + '</dd></div>').join('') + '</dl>' +
    '<div class="st">' + st.map(s => '<span class="' + s[0] + '"><b aria-hidden="true">' + s[1] + '</b>' + esc(s[2]).replace(/_(MO|LE|FE|S)/g, '<sub>$1</sub>') + '</span>').join('') + '</div>';
}

/* ---------- Ein- und Ausstieg ---------- */
function enterPof() {
  select(null); S.lblOnly = null; DEMO.id = null;
  runPreset(PRESETS[0], 0); setAir(true); phase = null;
  Object.assign(A, { air: true, eng: [true, true], doorCmd: 0, door: 0, apu: false, apuN: 0, apuFlap: 0, ext: false, yelec: false, ratCmd: false, rat: 0, lights: false,
    revCmd: 0, rev: 0, sbCmd: 0, sb: 0, gsCmd: 0, gs: 0, rollCmd: 0, roll: 0, yawCmd: 0, yaw: 0, ai: false });
  PO.g.visible = PO.body.visible = true; setInside(false);
  loadLesson(PF.lesson || 0);
  A.gear = A.gearCmd; A.slat = CONF[A.conf][0]; A.flap = CONF[A.conf][1]; A.ths = A.thsCmd; A.pitch = A.pitchCmd;
  const n1 = 0.2 + 0.72 * A.thr; A.n1 = [n1, n1]; A.n2 = [0.6 + 0.4 * n1, 0.6 + 0.4 * n1];
  systems(0); applyAnim(); syncCtl(); shadowDirty = true; dirty = true;
}
function leavePof() {
  PO.g.visible = PO.body.visible = false; FLY.quaternion.identity(); FLY.updateMatrixWorld(true);
  PF.gust = 0; PF.dAl = 0; PF.dAlV = 0; CHT.hx = null;
  Object.keys(PO.L).forEach(k => { PO.L[k].on = false; PO.L[k].el.style.visibility = 'hidden'; });
  setAir(false); setPhase('park'); A.gear = 1; A.slat = 0; A.flap = 0; A.pitch = 0; A.ths = A.thsCmd;
  /* am Standplatz sofort im Ruhezustand: Triebwerke stehen, Hydraulik drucklos, Tür offen, APU läuft */
  A.n1 = [0, 0]; A.n2 = [0, 0]; A.hp = [0, 0, 0]; A.door = A.doorCmd; A.apuN = 1; A.apuFlap = 1; A.rev = 0; A.sb = 0; A.gs = 0;
  systems(0); applyAnim(); syncLive(true); shadowDirty = true; dirty = true;
}
function modeFrame(dt) {
  if (S.mode === 'sys') return stepDemo(dt);
  if (S.mode === 'pof') return pofFrame(dt);
  return false;
}

/* ====================== DIAGRAMME ====================== */
const KC = { grid: '#24323f', axis: '#3a4a5a', t1: '#e3eaf0', t2: '#8c9cab', surf: '#121b25', blue: '#338ced', orange: '#e76624', aqua: '#00a888', gray: '#465768', lift: '#44d07f' };
const CHT = { cv: $('pc'), tip: $('pcTip'), leg: $('pcLeg'), cap: $('pcCap'), sub: $('pcSub'), w: 0, h: 0, hx: null, hy: null, tipOn: false, env: {} };
const KF_T = '500 10.5px "IBM Plex Mono", ui-monospace, Menlo, monospace', KF_L = '500 11.5px "Barlow", "Segoe UI", Arial, sans-serif';
function cBegin() {
  const r = CHT.cv.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return null;
  const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
  if (CHT.cv.width !== w || CHT.cv.height !== h) { CHT.cv.width = w; CHT.cv.height = h; }
  const g = CHT.cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
  g.lineJoin = 'round'; g.lineCap = 'round'; CHT.w = r.width; CHT.h = r.height; return g;
}
function cAxes(g, o) {
  const P = { l: o.pl || 38, r: CHT.w - 8, t: 26, b: CHT.h - 34 };
  const X = v => P.l + (v - o.x0) / (o.x1 - o.x0) * (P.r - P.l), Y = v => P.b - (v - o.y0) / (o.y1 - o.y0) * (P.b - P.t);
  g.lineWidth = 1; g.strokeStyle = KC.grid; g.beginPath();
  o.yt.forEach(v => { const y = Math.round(Y(v)) + 0.5; g.moveTo(P.l, y); g.lineTo(P.r, y); });
  o.xt.forEach(v => { const x = Math.round(X(v)) + 0.5; g.moveTo(x, P.t); g.lineTo(x, P.b); });
  g.stroke();
  g.strokeStyle = KC.axis; g.beginPath(); g.moveTo(P.l + 0.5, P.t); g.lineTo(P.l + 0.5, P.b + 0.5); g.lineTo(P.r, P.b + 0.5); g.stroke();
  g.font = KF_T; g.fillStyle = KC.t2; g.textAlign = 'right'; g.textBaseline = 'middle';
  o.yt.forEach(v => g.fillText(o.fy(v), P.l - 5, Y(v)));
  g.textAlign = 'center'; g.textBaseline = 'top';
  /* Randbeschriftungen nach innen ausrichten, damit nichts abgeschnitten wird */
  o.xt.forEach(v => { const t = o.fx(v), x = X(v), hw = g.measureText(t).width / 2; g.textAlign = x + hw > CHT.w - 1 ? 'right' : 'center'; g.fillText(t, g.textAlign === 'right' ? CHT.w - 1 : x, P.b + 5); });
  g.font = KF_L; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText(o.yl, 2, 12);
  g.textAlign = 'right'; g.fillText(o.xl, P.r, CHT.h - 3);
  return { P, X, Y, Xi: px => o.x0 + (px - P.l) / (P.r - P.l) * (o.x1 - o.x0) };
}
function cClip(g, P) { g.save(); g.beginPath(); g.rect(P.l + 1, P.t - 3, P.r - P.l + 2, P.b - P.t + 3); g.clip(); }
function cLine(g, pts, col, w, dash) {
  if (pts.length < 2) return;
  g.save(); g.strokeStyle = col; g.lineWidth = w || 2; if (dash) g.setLineDash(dash);
  g.beginPath(); pts.forEach((p, i) => { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); g.restore();
}
function cDot(g, x, y, col, r) { r = r || 4.5; g.beginPath(); g.arc(x, y, r + 2, 0, TAU); g.fillStyle = KC.surf; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col; g.fill(); }
/* Beschriftung mit Flächenhintergrund, damit sie über Linien lesbar bleibt */
function cTag(g, s, x, y, al, col, font) {
  g.font = font || KF_T; const w = g.measureText(s).width, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x;
  g.fillStyle = 'rgba(18,27,37,.9)'; g.fillRect(x0 - 3, y - 7, w + 6, 14);
  g.fillStyle = col || KC.t2; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, x0, y + 0.5);
}
function cCross(g, P, x) { g.save(); g.strokeStyle = 'rgba(227,234,240,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(x) + 0.5, P.t); g.lineTo(Math.round(x) + 0.5, P.b); g.stroke(); g.restore(); }
function cTip(html, x, y) {
  const t = CHT.tip; t.innerHTML = html; t.hidden = false; CHT.tipOn = true;
  const w = t.offsetWidth, h = t.offsetHeight; let left = x + 14; if (left + w > CHT.w - 2) left = x - 14 - w;
  t.style.transform = 'translate(' + Math.round(Math.max(2, left)) + 'px,' + Math.round(clamp(y - h / 2, 2, CHT.h - h - 2)) + 'px)';
}
function cLegend(items) { CHT.leg.innerHTML = items.map(q => '<span><i class="' + (q[2] || '') + '" style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join(''); }
const nice = (v, n) => { const r = v / (n || 4), p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; };
const ticks = (a, b, s) => { const t = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) t.push(Math.round(v * 1e6) / 1e6); return t; };
const sub = s => s.replace(/_(\{([^}]*)\}|[A-Za-z]+)/g, (m, a, b) => '<sub>' + (b || a) + '</sub>');
const tipRow = (col, s) => '<div>' + (col ? '<i style="--c:' + col + '"></i>' : '') + s + '</div>';

const CHARTS = {
  /* Auftriebskurven: aktuelle Konfiguration blau, die übrigen grau bei kleiner Machzahl */
  cl(g) {
    const R = PR, M = R.M, k0 = R.conf;
    const A1 = cAxes(g, { x0: -4, x1: 24, y0: -0.4, y1: 3.0, xt: [0, 5, 10, 15, 20], yt: [0, 0.5, 1, 1.5, 2, 2.5, 3], fx: v => v + '°', fy: v => nf(v, 1), xl: 'Angle of attack α', yl: 'Lift coefficient CL' });
    const { P, X, Y } = A1, crv = (k, m) => { const pts = []; for (let a = -4; a <= 24.001; a += 0.25) pts.push([X(a), Y(pfCL(a, k, m).cl)]); return pts; };
    cClip(g, P);
    for (let k = 0; k < 6; k++) if (k !== k0 || M > 0.3) cLine(g, crv(k, 0.2), KC.gray, 1.5);
    const clr = R.Lreq / (R.q * AERO.S);
    cLine(g, [[P.l, Y(clr)], [P.r, Y(clr)]], KC.t2, 1, [4, 4]);
    const vl = [['α crit ' + nf(R.ac, 1) + '°', R.ac]];
    if (PF.law) vl.push(['α max', R.prot.max], ['α floor', R.prot.floor], ['α prot', R.prot.prot]);
    vl.forEach(q => cLine(g, [[X(q[1]), P.t], [X(q[1]), P.b]], KC.t2, 1, [4, 4]));
    cLine(g, crv(k0, M), KC.blue, 2);
    g.restore();
    /* Namen am rechten Ende der Kurven, die aktuelle Stellung zuerst; was sich überdecken würde, entfällt */
    const ends = [[AERO.name[k0], Y(pfCL(24, k0, M).cl), KC.t1]];
    for (let k = 5; k >= 0; k--) if (k !== k0 || M > 0.3) ends.push([AERO.name[k], Y(pfCL(24, k, 0.2).cl), KC.t2]);
    const used = [];
    ends.forEach(q => { const y = clamp(q[1], P.t + 6, P.b - 6); if (used.some(u => Math.abs(u - y) < 12)) return; used.push(y); cTag(g, q[0], P.r - 1, y, 'right', q[2]); });
    cTag(g, 'CL needed ' + nf(clr, 2), P.l + 5, Y(clr) + (Y(clr) > P.t + 16 ? -9 : 9), 'left');
    vl.forEach((q, i) => cTag(g, q[0], X(q[1]) + (i ? -3 : 3), P.b - 8 - i * 15, i ? 'right' : 'left'));
    cDot(g, X(R.aI), Y(R.cl), KC.blue, 5);
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const a = clamp(A1.Xi(CHT.hx), -4, 24), c = pfCL(a, k0, M); cCross(g, P, X(a)); cDot(g, X(a), Y(c.cl), KC.blue, 4);
      cTip(tipRow(KC.blue, 'α ' + nf(a, 1) + '° · CL ' + nf(c.cl, 2)) + (a > c.ac ? tipRow(null, 'Flow separated') : ''), X(a), Y(c.cl));
    }
    cLegend([['CONF ' + AERO.name[k0] + ' at M ' + nf(M, 2), KC.blue], ['other settings, M 0.2', KC.gray], ['CL needed', KC.t2, 'dash'], ['current', KC.blue, 'dot']]);
    CHT.cap.innerHTML = 'Critical angle of attack <b>' + nf(R.ac, 1) + '°</b>, C<sub>L,max</sub> <b>' + nf(R.cmax, 2) + '</b>' + (M > 0.4 ? ' (at low Mach number ' + nf(AERO.conf[k0][2], 2) + ')' : '') + '. For ' + nf(PF.mass, 0) + ' t and ' + Math.round(R.ias) + ' kt you need: C<sub>L</sub> <b>' + nf(clr, 2) + '</b>, so α <b>' + nf(R.al, 1) + '°</b>.';
  },
  /* Widerstand über der Fahrt: gesamt, parasitär, induziert */
  drag(g) {
    const R = PR, st = Object.assign({}, PF, { prim: 'ias', dAl: 0, gust: 0 }), vs = R.vsn;
    const vM = mToCas(0.86, R.at.p) / KT, x0 = Math.max(100, Math.floor((vs - 8) / 20) * 20), x1 = Math.min(380, Math.ceil(Math.max(vM, R.ias + 20) / 20) * 20);
    const pts = []; for (let i = 0; i <= 100; i++) { st.ias = lerp(Math.max(x0, vs), x1, i / 100); const r = pfSolve(st); if (r.lim) continue; pts.push({ v: st.ias, D: r.D / 1000, p: r.q * AERO.S * (r.cd0 + r.cdw) / 1000, i: r.q * AERO.S * r.cdi / 1000, ld: r.ld }); }
    if (pts.length < 3) return;
    const md = pts.reduce((m, s) => s.D < m.D ? s : m, pts[0]), dmax = Math.min(Math.max.apply(null, pts.map(s => s.D)), md.D * 2.6), ys = nice(dmax, 4), y1 = Math.ceil(dmax / ys) * ys;
    const xs = x1 - x0 > 200 ? 50 : 40, A1 = cAxes(g, { x0, x1, y0: 0, y1, xt: ticks(x0, x1, xs), yt: ticks(0, y1, ys), fx: v => String(v), fy: v => String(Math.round(v)), xl: 'Speed IAS (kt)', yl: 'Drag (kN)' });
    const { P, X, Y } = A1;
    g.fillStyle = 'rgba(140,156,171,.07)'; g.fillRect(P.l + 1, P.t, X(md.v) - P.l - 1, P.b - P.t);
    cClip(g, P);
    const refs = [['V_S ' + Math.round(vs), vs]]; if (350 < x1) refs.push(['V_MO', 350]); const mmo = mToCas(0.82, R.at.p) / KT; if (mmo < x1 && mmo < 350) refs.push(['M_MO', mmo]);
    refs.forEach(q => cLine(g, [[X(q[1]), P.t], [X(q[1]), P.b]], KC.t2, 1, [4, 4]));
    cLine(g, pts.map(s => [X(s.v), Y(s.p)]), KC.orange, 2); cLine(g, pts.map(s => [X(s.v), Y(s.i)]), KC.aqua, 2); cLine(g, pts.map(s => [X(s.v), Y(s.D)]), KC.blue, 2);
    g.restore();
    g.font = KF_L; g.fillStyle = KC.t2; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if (X(md.v) - P.l > 70) g.fillText('Back side', P.l + 6, P.t + 12);
    refs.forEach((q, i) => cTag(g, q[0].replace('_', ''), X(q[1]) + 3, P.b - 8 - i * 15, 'left'));
    cDot(g, X(md.v), Y(md.D), KC.blue, 4); cTag(g, 'VMD ' + Math.round(md.v), X(md.v), Y(md.D) + 14, 'center', KC.t1);
    const cd = R.D / 1000; if (!R.lim && R.ias >= x0 && R.ias <= x1) cDot(g, X(R.ias), Y(Math.min(cd, y1)), KC.t1, 5);
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const v = A1.Xi(CHT.hx), s = pts.reduce((m, q) => Math.abs(q.v - v) < Math.abs(m.v - v) ? q : m, pts[0]);
      cCross(g, P, X(s.v)); [[s.p, KC.orange], [s.i, KC.aqua], [s.D, KC.blue]].forEach(q => { if (q[0] <= y1) cDot(g, X(s.v), Y(q[0]), q[1], 3.5); });
      cTip(tipRow(null, Math.round(s.v) + ' kt · L/D ' + nf(s.ld, 1)) + tipRow(KC.blue, 'gesamt ' + nf(s.D, 0) + ' kN') + tipRow(KC.orange, 'parasite ' + nf(s.p, 0) + ' kN') + tipRow(KC.aqua, 'induziert ' + nf(s.i, 0) + ' kN'), X(s.v), Y(Math.min(s.D, y1)));
    }
    cLegend([['total', KC.blue], ['parasite', KC.orange], ['induced', KC.aqua], ['current', KC.t1, 'dot']]);
    CHT.cap.innerHTML = 'V<sub>MD</sub> ≈ <b>' + Math.round(md.v) + ' kt</b>, there L/D ≈ <b>' + nf(md.ld, 1) + '</b>. Now ' + Math.round(R.ias) + ' kt: L/D <b>' + nf(R.ld, 1) + '</b>, drag <b>' + kN(R.D) + '</b>' +
      (R.ias < md.v - 3 ? '. Back side of the curve: slower means more thrust.' : '.') + (R.cdw * R.q * AERO.S > 2000 ? ' Wave drag <b>' + kN(R.cdw * R.q * AERO.S) + '</b>.' : '');
  },
  /* Buffet-Grenzen über Machzahl und Höhe */
  mach(g) {
    const R = PR, key = PF.mass.toFixed(1);
    if (!CHT.env[key]) CHT.env = { [key]: { a: pfEnvelope(PF.mass, 1), b: pfEnvelope(PF.mass, 1.3) } };
    const E = CHT.env[key], A1 = cAxes(g, { x0: 0.3, x1: 0.9, y0: 100, y1: 450, xt: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], yt: [100, 150, 200, 250, 300, 350, 400, 450], fx: v => nf(v, 1), fy: v => String(v), xl: 'Mach number', yl: 'Flight level FL', pl: 34 });
    const { P, X, Y } = A1, top = e => e.filter(q => q.lo != null).pop();
    const loop = e => { const a = e.filter(q => q.lo != null); return a.map(q => [X(q.lo), Y(q.h / 100)]).concat(a.slice().reverse().map(q => [X(q.hi), Y(q.h / 100)])); };
    cClip(g, P);
    const vmo = []; for (let h = 10000; h <= 45000; h += 500) vmo.push([X(casToM(350 * KT, isa(h).p)), Y(h / 100)]);
    cLine(g, vmo, KC.t2, 1, [4, 4]); cLine(g, [[X(0.82), P.t], [X(0.82), P.b]], KC.t2, 1, [4, 4]);
    cLine(g, loop(E.b), KC.orange, 2); cLine(g, loop(E.a), KC.blue, 2);
    g.restore();
    cTag(g, 'MMO', X(0.82) + 3, P.t + 6, 'left'); cTag(g, 'VMO', X(casToM(350 * KT, isa(14000).p)) - 3, Y(140), 'right');
    const t1 = top(E.a), t2 = top(E.b);
    if (t1) cTag(g, 'FL ' + Math.round(t1.h / 100), X((t1.lo + t1.hi) / 2), Y(t1.h / 100) - 9, 'center', KC.t1);
    const ok = PF.alt >= 10000; if (ok) cDot(g, X(clamp(R.M, 0.3, 0.9)), Y(PF.alt / 100), KC.t1, 5);
    if (CHT.hx != null && CHT.hy != null && CHT.hy > P.t && CHT.hy < P.b) {
      const fl = clamp((P.b - CHT.hy) / (P.b - P.t) * 350 + 100, 100, 450), h = Math.round(fl * 100 / 500) * 500, q1 = E.a.filter(q => q.h === h)[0], q2 = E.b.filter(q => q.h === h)[0];
      g.save(); g.strokeStyle = 'rgba(227,234,240,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(P.l, Math.round(Y(h / 100)) + 0.5); g.lineTo(P.r, Math.round(Y(h / 100)) + 0.5); g.stroke(); g.restore();
      const f = q => q && q.lo != null ? 'M ' + nf(q.lo, 2) + '–' + nf(q.hi, 2) : 'no flight possible';
      cTip(tipRow(null, 'FL ' + Math.round(h / 100)) + tipRow(KC.blue, '1 g: ' + f(q1)) + tipRow(KC.orange, '1.3 g: ' + f(q2)), CHT.hx, Y(h / 100));
    }
    cLegend([['Buffet limits 1 g', KC.blue], ['with 0.3 g margin (1.3 g)', KC.orange], ['MMO, VMO', KC.t2, 'dash'], ['current', KC.t1, 'dot']]);
    CHT.cap.innerHTML = 'At <b>' + nf(PF.mass, 0) + ' t</b> the buffet limits meet at <b>FL ' + (t1 ? Math.round(t1.h / 100) : '–') + '</b>, with 0.3 g margin at <b>FL ' + (t2 ? Math.round(t2.h / 100) : '–') + '</b>.' +
      (ok ? ' Now M ' + nf(R.M, 2) + ' at ' + ftTxt(PF.alt) + ': buffet starts at <b>' + nf(R.nBuf, 2) + ' g</b>.' : ' Below FL 100 the point is not drawn.');
  },
  /* Kurvenflug: Lastvielfaches und Anstieg der Überziehgeschwindigkeit */
  turn(g) {
    const R = PR, A1 = cAxes(g, { x0: 0, x1: 80, y0: 1, y1: 5, xt: [0, 15, 30, 45, 60, 75], yt: [1, 2, 3, 4, 5], fx: v => v + '°', fy: v => String(v), xl: 'Bank φ', yl: 'Factor' });
    const { P, X, Y } = A1, n = p => 1 / Math.cos(p * D2R), pts = f => { const a = []; for (let p = 0; p <= 80; p += 1) a.push([X(p), Y(Math.min(5.3, f(p)))]); return a; };
    cClip(g, P);
    cLine(g, [[P.l, Y(2.5)], [P.r, Y(2.5)]], KC.t2, 1, [4, 4]); cLine(g, [[X(67), P.t], [X(67), P.b]], KC.t2, 1, [4, 4]);
    cLine(g, pts(p => Math.sqrt(n(p))), KC.orange, 2); cLine(g, pts(n), KC.blue, 2);
    g.restore();
    cTag(g, '2.5 g', P.l + 4, Y(2.5) - 9, 'left'); cTag(g, '67°', X(67) - 3, P.t + 6, 'right');
    const p0 = R.phi; cDot(g, X(p0), Y(Math.sqrt(n(p0))), KC.orange, 4.5); cDot(g, X(p0), Y(Math.min(5, n(p0))), KC.blue, 5);
    const tasK = R.tas / KT;
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const p = clamp(Math.round(A1.Xi(CHT.hx)), 0, 80), nn = n(p), rr = p > 0 ? R.tas * R.tas / (G0 * Math.tan(p * D2R)) : Infinity;
      cCross(g, P, X(p)); cDot(g, X(p), Y(Math.min(5, nn)), KC.blue, 3.5); cDot(g, X(p), Y(Math.sqrt(nn)), KC.orange, 3.5);
      cTip(tipRow(null, 'φ ' + p + '°') + tipRow(KC.blue, 'n ' + nf(nn, 2) + ' g') + tipRow(KC.orange, 'V_S × ' + nf(Math.sqrt(nn), 2)) + (p > 0 ? tipRow(null, 'Radius ' + nf(rr / 1000, 1) + ' km') : ''), X(p), Y(Math.min(5, nn)));
    }
    cLegend([['Load factor n = 1/cos φ', KC.blue], ['Factor on V_S = √n', KC.orange], ['Normal law limits', KC.t2, 'dash']].map(q => [sub(q[0]), q[1], q[2]]));
    CHT.cap.innerHTML = 'φ <b>' + nf(p0, 0) + '°</b>: n <b>' + nf(R.nz, 2) + ' g</b>, V<sub>S</sub> <b>' + Math.round(R.vsn) + ' kt</b> instead of ' + Math.round(R.vs1) + ' kt' +
      (p0 > 0.5 ? '. At ' + Math.round(tasK) + ' kt TAS: radius <b>' + nf(R.radius / 1000, 1) + ' km</b>, rate of turn <b>' + nf(R.rate, 1) + '°/s</b>.' : '. Set the bank to see radius and rate of turn.');
  },
  /* Antwort auf eine Böe: Störung des Anstellwinkels über der Zeit */
  stab(g) {
    const R = PR, runs = STAB.runs, big = runs.some(r => r.pts.some(p => Math.abs(p[1]) > 5.5)), ym = big ? 15 : 6;
    const A1 = cAxes(g, { x0: 0, x1: 12, y0: -ym, y1: ym, xt: [0, 2, 4, 6, 8, 10, 12], yt: big ? [-15, -10, -5, 0, 5, 10, 15] : [-6, -4, -2, 0, 2, 4, 6], fx: v => v + ' s', fy: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), xl: 'Time after the gust', yl: 'Change Δα (°)' });
    const { P, X, Y } = A1;
    g.strokeStyle = KC.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(P.l, Math.round(Y(0)) + 0.5); g.lineTo(P.r, Math.round(Y(0)) + 0.5); g.stroke();
    cClip(g, P);
    runs.forEach((r, i) => { if (r !== STAB.cur || i < runs.length - 1) cLine(g, r.pts.map(p => [X(p[0]), Y(p[1])]), KC.gray, 1.5); });
    const cur = runs[runs.length - 1]; if (cur) cLine(g, cur.pts.map(p => [X(p[0]), Y(p[1])]), KC.blue, 2);
    g.restore();
    runs.forEach((r, i) => { const p = r.pts[r.pts.length - 1]; if (p) cTag(g, 'CG ' + nf(r.cg, 0) + ' %', Math.min(X(p[0]) + 4, P.r - 52), clamp(Y(p[1]), P.t + 7, P.b - 7) + (i === runs.length - 1 ? 0 : -12 * (runs.length - 1 - i)), 'left', i === runs.length - 1 ? KC.t1 : KC.t2); });
    if (!runs.length) { g.font = KF_L; g.fillStyle = KC.t2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('«Trigger gust» starts a test.', (P.l + P.r) / 2, Y(ym * 0.55)); }
    if (cur && CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const t = A1.Xi(CHT.hx), p = cur.pts.reduce((m, q) => Math.abs(q[0] - t) < Math.abs(m[0] - t) ? q : m, cur.pts[0]);
      cCross(g, P, X(p[0])); cDot(g, X(p[0]), Y(p[1]), KC.blue, 3.5); cTip(tipRow(KC.blue, nf(p[0], 1) + ' s · Δα ' + deg(p[1])), X(p[0]), Y(p[1]));
    }
    cLegend(runs.length > 1 ? [['last test', KC.blue], ['earlier tests', KC.gray]] : runs.length ? [['Test', KC.blue]] : []);
    const sm = R.sm * 100;
    CHT.cap.innerHTML = 'Static margin now <b>' + nf(sm, 0) + ' % MAC</b> (CG ' + nf(PF.cg, 0) + ' %, NP ' + nf(R.npP, 0) + ' %): ' +
      (sm > 10 ? 'stable, the disturbance dies out quickly.' : sm > 2 ? 'weakly stable, slow and soft return.' : sm > -0.5 ? 'neutral, the disturbance remains.' : 'unstable, the angle of attack keeps growing.');
  },
  /* Profil mit Druckverteilung, Druckpunkt und Stoss */
  profil(g) {
    const R = PR, Wd = CHT.w, Hd = CHT.h, k = R.conf, cf = CONF[k], sl = cf[0] / 27, fl = cf[1] / 25;
    const c = Math.min(Wd - 70, 250), xo = (Wd - c) / 2 + 10, yo = Hd * 0.6, al = R.aI * D2R, ca = Math.cos(-al), sa = Math.sin(-al);
    const tc = 0.115, cam = x => x < 0.4 ? 0.02 / 0.16 * (0.8 * x - x * x) : 0.02 / 0.36 * (0.2 + 0.8 * x - x * x);
    const yt = x => 5 * tc * (0.2969 * Math.sqrt(Math.max(0, x)) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
    const rot = (p, o, a, t) => { const dx = p[0] - o[0], dy = p[1] - o[1], c1 = Math.cos(a), s1 = Math.sin(a); return [o[0] + dx * c1 - dy * s1 + t[0], o[1] + dx * s1 + dy * c1 + t[1]]; };
    const slatT = p => sl ? rot(p, [0.14, -0.01], -cf[0] * D2R * 0.8, [-0.03 * sl, -0.025 * sl]) : p, flapT = p => fl ? rot(p, [0.74, -0.03], -cf[1] * D2R, [0.07 * fl, -0.02 * fl]) : p;
    const el = x => sl && x < 0.13 ? slatT : fl && x > 0.76 ? flapT : (p => p);
    const pt = (x, s) => { const p = [x, cam(x) + s * yt(x)]; return el(x)(p); };
    const scr = p => { const dx = p[0] - 0.25, dy = p[1]; return [xo + (0.25 + dx * ca - dy * sa) * c, yo - (dx * sa + dy * ca) * c]; };
    const poly = (a, b, close) => { const P2 = []; for (let i = 0; i <= 40; i++) P2.push(scr(pt(lerp(a, b, i / 40), 1))); for (let i = 40; i >= 0; i--) P2.push(scr(pt(lerp(a, b, i / 40), -1))); return P2; };
    /* Druckbeiwerte: Anteil aus dem Anstellwinkel (Spitze an der Vorderkante) und aus der Wölbung, Dickenanteil auf beiden Seiten gleich */
    const cmac = AERO.conf[k][4] - 0.06 * sstep(R.mc, R.mc + 0.12, R.M), clc = 4 * Math.abs(cmac), cla = R.cl - clc;
    const sep = R.aI > R.ac - 2 ? clamp(1 - (R.aI - (R.ac - 2)) / 5, 0.08, 1) : 1, sepS = R.buf === 'high' ? R.xs : 1, xsep = Math.min(sep, sepS);
    const cpS = R.M > 0.3 ? (2 / (1.4 * R.M * R.M)) * (Math.pow((2 + 0.4 * R.M * R.M) / 2.4, 3.5) - 1) : -9;
    const Cp = x => {
      const xx = clamp(x, 0.015, 0.995), dcp = cla * (2 / PI) * Math.sqrt((1 - xx) / xx) + clc * (8 / PI) * Math.sqrt(xx * (1 - xx)), th = 0.22 * Math.sin(PI * xx) * (1 - 0.5 * xx);
      let u = -0.68 * dcp - th; const l = 0.32 * dcp - th;
      if (R.shock > 0.02) { const kk = R.shock; if (xx < R.xs) u = lerp(u, Math.min(u, cpS * 1.15), kk); else u = lerp(u, u * 0.55, kk); }
      if (xx > xsep) { const us = -0.68 * (cla * (2 / PI) * Math.sqrt((1 - xsep) / xsep) + clc * (8 / PI) * Math.sqrt(xsep * (1 - xsep))) - 0.1; u = lerp(u, Math.max(us, -0.6) * 0.5, 1); }
      return [u, l];
    };
    /* Anströmung */
    g.save(); g.strokeStyle = KC.t2; g.fillStyle = KC.t2; g.lineWidth = 1.5;
    [-28, 0, 28].forEach(dy => { const y = yo - 20 + dy, x1 = xo - 14; g.beginPath(); g.moveTo(6, y); g.lineTo(x1 - 6, y); g.stroke(); g.beginPath(); g.moveTo(x1, y); g.lineTo(x1 - 7, y - 3.5); g.lineTo(x1 - 7, y + 3.5); g.closePath(); g.fill(); });
    g.restore();
    /* Sehne und Winkel */
    const le = scr([0, 0]), te = scr([1, 0]);
    cLine(g, [[le[0] - (te[0] - le[0]) * 0.22, le[1] - (te[1] - le[1]) * 0.22], te], KC.t2, 1, [3, 4]);
    /* Druckpfeile */
    const ar = (p, n, L, out, col) => {
      if (L < 1.5) return; const a = out ? p : [p[0] + n[0] * L, p[1] + n[1] * L], b = out ? [p[0] + n[0] * L, p[1] + n[1] * L] : p, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], h = Math.min(5, L * 0.45);
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] - d[0] * h * 0.6, b[1] - d[1] * h * 0.6); g.stroke();
      g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - d[0] * h - d[1] * h * 0.5, b[1] - d[1] * h + d[0] * h * 0.5); g.lineTo(b[0] - d[0] * h + d[1] * h * 0.5, b[1] - d[1] * h - d[0] * h * 0.5); g.closePath(); g.fill();
    };
    const SC = 30, env = { u: [], l: [] };
    const XS = [0.02, 0.045, 0.08, 0.12, 0.17, 0.23, 0.29, 0.35, 0.41, 0.47, 0.53, 0.59, 0.65, 0.71, 0.79, 0.86, 0.93];
    XS.forEach(x => {
      const cp = Cp(x);
      [[1, cp[0]], [-1, cp[1]]].forEach(q => {
        const s = q[0], v = q[1], p = scr(pt(x, s)), p2 = scr(pt(x + 0.004, s)), t = [p2[0] - p[0], p2[1] - p[1]], tl = Math.hypot(t[0], t[1]) || 1;
        let n = [t[1] / tl, -t[0] / tl]; if (s < 0) n = [-n[0], -n[1]];
        const L = Math.min(78, Math.abs(v) * SC), suction = v < 0;
        ar(p, n, L, suction, suction ? KC.blue : KC.orange);
        (s > 0 ? env.u : env.l).push([p[0] + n[0] * L, p[1] + n[1] * L]);
      });
    });
    g.globalAlpha = 0.55; cLine(g, env.u, KC.blue, 1); cLine(g, env.l, KC.orange, 1); g.globalAlpha = 1;
    /* Profil zeichnen */
    const fillP = P2 => { g.beginPath(); P2.forEach((p, i) => { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = '#c9d3dc'; g.fill(); g.strokeStyle = '#0c131b'; g.lineWidth = 1; g.stroke(); };
    if (sl) fillP(poly(0, 0.13)); fillP(poly(sl ? 0.035 : 0, fl ? 0.76 : 1)); if (fl) fillP(poly(0.765, 1));
    /* Abgelöste Strömung */
    if (xsep < 0.97) {
      g.save(); g.strokeStyle = KC.t2; g.lineWidth = 1.2; g.beginPath();
      for (let i = 0; i <= 30; i++) { const x = lerp(xsep, 1, i / 30), p = scr(pt(x, 1)), h = 7 + 10 * (x - xsep) / (1 - xsep + 1e-6); g.lineTo(p[0] + Math.sin(i * 1.7) * 2.5, p[1] - h + Math.sin(i * 2.3) * 3); }
      g.stroke(); g.restore(); const p = scr(pt((xsep + 1) / 2, 1)); cTag(g, 'separated', p[0], p[1] - 26, 'center');
    }
    /* Stoss */
    if (R.shock > 0.05) { const p = scr(pt(R.xs, 1)), q = scr([R.xs, 0.32]); cLine(g, [p, [p[0] + (q[0] - p[0]) * 0.55, p[1] + (q[1] - p[1]) * 0.55]], KC.t1, 2.5); cTag(g, 'Shock', p[0] + 4, p[1] - 34, 'left', KC.t1); }
    /* Auftrieb im Druckpunkt, AC */
    const xcp = clamp(R.cpP / 100, -0.2, 1.2), cpp = scr([xcp, 0]), Ll = clamp(R.cl * 46, 14, 96);
    g.strokeStyle = KC.lift; g.fillStyle = KC.lift; g.lineWidth = 3; g.beginPath(); g.moveTo(cpp[0], cpp[1]); g.lineTo(cpp[0], cpp[1] - Ll + 7); g.stroke();
    g.beginPath(); g.moveTo(cpp[0], cpp[1] - Ll); g.lineTo(cpp[0] - 5.5, cpp[1] - Ll + 10); g.lineTo(cpp[0] + 5.5, cpp[1] - Ll + 10); g.closePath(); g.fill();
    cDot(g, cpp[0], cpp[1], KC.lift, 4); const acp = scr([R.acP / 100, 0]); cDot(g, acp[0], acp[1], KC.t2, 3);
    cTag(g, 'CP ' + nf(R.cpP, 0) + ' %', cpp[0] + 8, cpp[1] - Ll + 6, 'left', KC.t1);
    cTag(g, 'AC', acp[0], acp[1] + 14, 'center');
    cTag(g, 'α ' + deg(R.aI), 8, yo + 22, 'left', KC.t1); cTag(g, 'Airflow', 8, yo - 58, 'left');
    if (CHT.hx != null) {
      const x = clamp((CHT.hx - xo) / c, 0.02, 0.98), cp = Cp(x), p = scr(pt(x, 1));
      cCross(g, { t: 4, b: Hd - 4 }, p[0]);
      cTip(tipRow(null, 'x/c ' + nf(x * 100, 0) + ' %') + tipRow(KC.blue, 'Cp upper ' + (cp[0] < 0 ? '−' : '+') + nf(Math.abs(cp[0]), 2)) + tipRow(KC.orange, 'Cp lower ' + (cp[1] < 0 ? '−' : '+') + nf(Math.abs(cp[1]), 2)), p[0], 40);
    }
    cLegend([['Suction (low pressure)', KC.blue], ['Overpressure', KC.orange], ['Lift at the centre of pressure', KC.lift]]);
    CHT.cap.innerHTML = 'C<sub>L</sub> <b>' + nf(R.cl, 2) + '</b>, centre of pressure at <b>' + nf(R.cpP, 0) + ' %</b> of chord, AC at ' + nf(R.acP, 0) + ' %. ' +
      (R.shock > 0.05 ? 'Locally supersonic up to the shock at ' + nf(R.xs * 100, 0) + ' %; behind it the pressure jumps up.' : xsep < 0.97 ? 'The flow separates ' + nf(xsep * 100, 0) + ' % of chord.' : 'More angle of attack moves the centre of pressure forwards.');
  }
};
const CHART_SUB = { cl: 'Lift versus angle of attack', drag: 'Drag versus speed', mach: 'Buffet limits', turn: 'Turning flight', stab: 'Response to a gust', profil: 'Pressure distribution on the aerofoil' };
function drawChart() {
  if (S.mode !== 'pof') return;
  document.querySelectorAll('#chartSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === PF.chart));
  CHT.sub.textContent = CHART_SUB[PF.chart] || '';
  const g = cBegin(); if (!g) return;
  CHT.tipOn = false; (CHARTS[PF.chart] || CHARTS.drag)(g);
  if (!CHT.tipOn) CHT.tip.hidden = true;
}
CHT.cv.addEventListener('pointermove', e => { const r = CHT.cv.getBoundingClientRect(); CHT.hx = e.clientX - r.left; CHT.hy = e.clientY - r.top; drawChart(); });
CHT.cv.addEventListener('pointerleave', () => { CHT.hx = CHT.hy = null; drawChart(); });
new ResizeObserver(() => drawChart()).observe(CHT.cv);
