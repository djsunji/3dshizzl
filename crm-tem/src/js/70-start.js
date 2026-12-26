// Start: Teil wählen, Zeit, Kameras, Werte oben rechts, Gespräch im Cockpit, Bilder im Menü, Bedienung, Bildschleife.

let uiDirty = true, lastPanel = 0, cur = null;
const runT = () => S.mode === 'cheese' ? CHEESE.T + 4 : 0;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  const ck = S.mode !== 'cheese';
  CHEESE.g.visible = !ck; CREW.forEach(g => g.visible = true);
  cockpitOpen(ck);
  buildViews(); setTime(t || 0); go(view || (ck ? 'ck' : 'all'));
  changed();
}
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
const VIEWS = {
  cheese: [['all', 'Whole picture', 'All'], ['side', 'From the side', 'Side'], ['hazard', 'Along the hazard', 'Hazard'], ['aircraft', 'From the aircraft', 'Aircraft']],
  ck: [['ck', 'Behind the crew', 'Crew'], ['faces', 'Faces', 'Faces'], ['panel', 'Instruments', 'Panel'], ['fcu', 'FCU', 'FCU'], ['nd', 'Navigation display', 'ND']],
};
function buildViews() {
  const key = S.mode === 'cheese' ? 'cheese' : 'ck', L = VIEWS[key];
  const seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = phone() ? 1.25 : Math.max(1, 1.25 / Math.max(0.5, camera.aspect)), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) });
  if (S.mode === 'cheese') {
    const Y = CHEESE.Y;
    if (id === 'side') return far(P(-24, Y - 0.4, 0), P(-24, Y + 6, -44));
    if (id === 'hazard') return far(P(-40, Y, 0), P(-66, Y + 2.2, -5.5));
    if (id === 'aircraft') return far(P(-26, Y - 1.1, 0), P(8, Y + 11, -40));
    return far(P(-26, Y - 1.3, 3), P(-82, Y + 12, -34));
  }
  if (id === 'faces') return far(P(2.85, phone() ? 4.4 : 4.5, 0), P(2.05, 4.84, 0.01), 1);
  if (id === 'panel') return far(P(1.95, 4.3, -0.15), P(3.25, 4.88, 0.32), 1);
  if (id === 'fcu') return far(ANK.fcu.p.clone(), ANK.fcu.p.clone().addScaledVector(ANK.fcu.n, 0.55).add(V(0, 0.22, 0)), 1);
  if (id === 'nd') return far(ANK.ndL.p.clone(), ANK.ndL.p.clone().addScaledVector(ANK.ndL.n, 0.62).add(V(0, 0.05, 0.1)), 1);
  return far(P(2.1, 4.5, 0), P(4.3, 5.2, 0), phone() ? 1.08 : 1);
}
let tw = null;
function go(id, instant) {
  const L = VIEWS[S.mode === 'cheese' ? 'cheese' : 'ck']; if (!L.some(x => x[0] === id)) id = L[0][0];
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  camera.fov = id === 'faces' ? (phone() ? 84 : 74) : 34; camera.updateProjectionMatrix();
  controls.minDistance = S.mode === 'cheese' ? 1 : 0.12; controls.maxDistance = S.mode === 'cheese' ? 140 : 6;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen im Bild ---------- */
const inCheese = () => S.mode === 'cheese';
CHEESE.layers.forEach((L, i) => label(L.n, '', '#e0a800', () => P(L.X, CHEESE.Y + SH / 2 + 0.25, L.sl.position.z), inCheese, 2 + i * 0.1));
const HOLE_LB = CHEESE.layers.map((L, i) => label('', '', '#e0364b', () => P(L.X, CHEESE.Y - 0.55, 0), () => inCheese() && S.view !== 'all', 4));
label('Hazard', '', '#e0364b', () => HAZ.src.position.clone().add(V(0, 0.9, 0)), inCheese, 1);
const ACC_LB = label('Accident', 'all the holes lined up', '#e0364b', () => P(NOSE_X + 1, CHEESE.Y + 1.6, 0), () => inCheese() && cheeseStop(S.t) === 5 && S.t > 2.5, 0);
label('Captain · PF', 'pilot flying', '#1d6fe0', () => EYE(0).clone().add(V(-0.05, 0.3, 0)), () => !inCheese() && S.view === 'ck', 3);
label('First officer · PM', 'pilot monitoring', '#1d6fe0', () => EYE(1).clone().add(V(-0.05, 0.3, 0)), () => !inCheese() && S.view === 'ck', 3);
const GR_LB = label('', '', '#16a34a', () => PLANK.bar.position.clone().add(V(0, 0.06, 0)), () => S.mode === 'crew' && S.crew === 'grad', 1);
const CN_LB = label('', '', '#16a34a', () => CONE.c.position.clone().add(V(0.2, 0.25, 0)), () => S.mode === 'load' && S.load === 'ar' && S.view !== 'faces', 2);

/* ---------- Zustand der Szene ---------- */
function scene3() { return S.mode === 'tem' ? temScene() : S.mode === 'crew' ? crewScene() : S.mode === 'load' ? loadScene() : null; }
// Blickziele: fwd (aus dem Fenster), other (zum anderen Piloten), down, side, pfd, nd, fcu, mcdu, ewd, stick
function lookTarget(i, k) {
  const sd = i ? 1 : -1;
  if (k === 'other') return EYE(1 - i).clone();
  if (k === 'down') return P(2.2, 3.9, sd * 0.56);
  if (k === 'side') return P(2.6, 4.7, sd * 2.5);
  if (k === 'pfd') return ANK[i ? 'pfdR' : 'pfdL'].p.clone();
  if (k === 'nd') return ANK[i ? 'ndR' : 'ndL'].p.clone();
  if (k === 'fcu') return ANK.fcu.p.clone();
  if (k === 'mcdu') return ANK.mcdu.p.clone();
  if (k === 'ewd') return ANK.ewd.p.clone();
  if (k === 'stick') return P(2.45, 4.0, sd * 0.98);
  return P(0.2, 4.95, sd * 0.56);
}
let scnKey = '';
function placeScene(dt, time) {
  if (S.mode === 'cheese') {
    placeSky(6000); placeLand(true, 6000, false); setSkin(1);
    const stopI = placeCheese(S.t, time);
    CHEESE.layers.forEach((L, i) => setLabel(HOLE_LB[i], S.plugs[i] ? LAYERS[i].plug : L.hole, S.plugs[i] ? 'hole plugged' : i < 3 ? 'latent condition' : i === 3 ? 'active failure' : 'defence failed'));
    HOLE_LB.forEach((o, i) => o.d.style.setProperty('--c', S.plugs[i] ? '#16a34a' : '#e0364b'));
    cur = { k: 'cheese', stopI };
    placeMark(null); placePlank(false); placeCone(false); placeSpeak(null, time);
    CREW.forEach(g => g.visible = false);
    return;
  }
  CREW.forEach(g => g.visible = true);
  const sc = scene3(); cur = Object.assign({ k: S.mode }, sc);
  placeSky(sc.alt || 0); placeLand(true, sc.alt || 0, sc.nd && sc.nd.wx && sc.nd.wx.length > 0);
  sc.look.forEach(([k, pt], i) => lookAt(i, lookTarget(i, k), pt || 0));
  placeCrew(dt);
  placeMark(sc.mark, time);
  const key = JSON.stringify([sc.pfd, sc.nd, sc.ewd]);
  if (key !== scnKey) { scnKey = key; drawPFD(sc.pfd); drawND(sc.nd); drawEWD(sc.ewd); drawSD(); }
  setFCU(sc.fcu);
  const warn = S.mode === 'load' && S.load === 'ar' && S.ar > 0.78, blink = Math.floor(time * 2.5) % 2 === 0;
  MW.forEach(m => { m.opacity = warn && blink ? 0.92 : 0; }); MC.forEach(m => { m.opacity = S.mode === 'tem' && S.tStep === 2 && temUnstable() && blink ? 0.9 : 0; });
  placePlank(S.mode === 'crew' && S.crew === 'grad', S.grad);
  if (S.mode === 'crew' && S.crew === 'grad') { const g = GRAD(S.grad); setLabel(GR_LB, g.n, 'authority gradient'); GR_LB.d.style.setProperty('--c', g.c); }
  placeCone(S.mode === 'load' && S.load === 'ar', S.ar);
  if (S.mode === 'load' && S.load === 'ar') { const st = AR_STATE(S.ar); setLabel(CN_LB, 'Field of attention', st.n); CN_LB.d.style.setProperty('--c', st.c); }
  // wer gerade spricht: die letzte Zeile der Besatzung
  const last = sc.talk.filter(x => x[0] !== 'ATC').pop();
  placeSpeak(last ? last[0] : null, time);
}

/* ---------- Gespräch im Cockpit (oben links) ---------- */
const talkEl = $('#talk');
const WHO = { CPT: 'Captain', FO: 'First officer', ATC: 'ATC' };
function updTalk() {
  const sc = cur && cur.talk ? cur.talk : [];
  const h = sc.map(([w, s]) => `<p class="${w.toLowerCase()}"><b>${WHO[w]}</b>${s}</p>`).join('');
  if (talkEl._h === h) return; talkEl._h = h; talkEl.innerHTML = h; talkEl.hidden = !h;
}
/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (cur && cur.k === 'cheese') {
    const i = cur.stopI;
    if (S.t < 2.5) c = { k: 'blue', s: 'Hazard', b: 'On its way through the defences' };
    else if (i === 5) c = { k: 'red', s: 'Accident', b: 'All the holes lined up' };
    else c = { k: 'green', s: 'Stopped by', b: LAYERS[i].n + (S.plugs[i] ? ' · hole plugged' : '') };
  } else if (cur && cur.call) c = cur.call;
  const key = c ? c.k + c.s + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<b>${c.s}: ${c.b}</b>` : '';
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
function hudHtml() {
  if (S.mode === 'cheese') {
    const i = cheeseStop(S.t);
    return LAYERS.map((L, k) => row(L.n, S.plugs[k] ? 'plugged' : k === i ? 'stops it' : k < i || i === 5 ? 'hole' : '—', k < i || i === 5, k !== i && k !== 4 ? 1 : 0)).join('') + row('Result', i === 5 ? 'accident' : 'safe', i === 5);
  }
  if (S.mode === 'tem') return TEM_STEPS.slice(0, 3).map((s, k) => { const v = S[s.k], good = v === 'brief' || v === 'trap' || v === 'ga'; const na = k === 2 && S.th === 'brief'; return row(s.n, na ? 'none' : v ? (good ? 'managed' : 'mismanaged') : '—', v && !good && !na); }).join('');
  if (S.mode === 'crew' && S.crew === 'grad') { const g = GRAD(S.grad); return row('Gradient', g.n, g.k !== 'syn') + row('Captain', g.k === 'steep' ? 'decides alone' : g.k === 'flat' ? 'does not lead' : 'leads, listens', g.k !== 'syn', 1) + row('First officer', g.k === 'steep' ? 'keeps quiet' : g.k === 'flat' ? 'unsure who decides' : 'speaks up', g.k !== 'syn', 1); }
  if (S.mode === 'crew' && S.crew === 'pace') return PACE.map((p, k) => row((k + 1) + ' ' + p.n, k < S.pace ? 'said' : k === S.pace ? 'now' : '—', 0, k !== S.pace)).join('');
  if (S.mode === 'crew') return FORDEC.map((p, k) => row(p.n, k < S.fd ? 'done' : k === S.fd ? 'now' : '—', 0, k !== S.fd)).join('');
  if (S.load === 'ar') { const st = AR_STATE(S.ar); return row('Arousal', Math.round(S.ar * 100) + ' %') + row('Performance', Math.round(perf(S.ar, AR_OPT()) * 100) + ' %', perf(S.ar, AR_OPT()) < 0.6) + row('State', st.n, st.k === 'high' || st.k === 'low', 1) + row('Task', S.task === 'complex' ? 'complex' : 'simple', 0, 1); }
  const a = AUTO[S.auto].v; return row('Hands', a.hands) + row('Head', a.head, 0, 1) + row('Workload', a.work, 0, 1) + row('Manual skill', a.skill, S.auto >= 2, 1) + row('Watch', a.watch);
}

/* ---------- Bilder im Menü ---------- */
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: TH.grid, surf: cs.getPropertyValue('--ar-surface').trim() || '#fff' }; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function wrap(g, s, x, y, w, lh) { const ws = s.split(' '); let l = '', n = 0; for (const t of ws) { const tt = l ? l + ' ' + t : t; if (g.measureText(tt).width > w && l) { g.fillText(l, x, y + n * lh); l = t; n++; } else l = tt; } if (l) g.fillText(l, x, y + n * lh); return n + 1; }
// TEM: Bedrohung → Fehler → unerwünschter Zustand → Ergebnis, mit «bewältigt» (grün) und «nicht bewältigt» (rot)
function drawTem() {
  const cvs = $('#temCv'), { g, ink, muted, surf } = chartBase(cvs), W = cvs.width, H = cvs.height;
  const cols = [['Threat', S.th, 'brief'], ['Error', S.er, 'trap'], ['Undesired state', S.th === 'brief' ? 'none' : S.uas, 'ga'], ['Outcome', null, null]];
  const bw = 132, gap = (W - 4 * bw - 20) / 3, y = 40, bh = 118;
  const o = temOutcome();
  cols.forEach(([n, v, good], i) => {
    const x = 10 + i * (bw + gap); let c = '#8796ab', t = 'not decided';
    if (i < 3 && v) { c = v === 'none' ? '#8796ab' : v === good ? '#16a34a' : '#e0364b'; t = v === 'none' ? 'none' : v === good ? 'managed' : 'mismanaged'; }
    if (i === 3 && o) { c = o.some(z => z[0] === 'red') ? '#e0364b' : o.some(z => z[0] === 'amber') ? '#f2a516' : '#16a34a'; t = o[o.length - 1][1]; }
    rr(g, x, y, bw, bh, 14); g.fillStyle = surf; g.fill(); g.lineWidth = i === S.tStep ? 4 : 2; g.strokeStyle = c; g.stroke();
    g.fillStyle = c; rr(g, x, y, bw, 8, 4); g.fill();
    g.fillStyle = ink; g.font = `700 15px ${FONT}`; g.textAlign = 'center'; wrap(g, n, x + bw / 2, y + 34, bw - 16, 18);
    g.fillStyle = c; g.font = `700 13px ${FONT}`; wrap(g, t, x + bw / 2, y + 78, bw - 14, 16);
    if (i < 3) { const ax = x + bw + 4, bx = x + bw + gap - 4, yy = y + bh / 2; g.strokeStyle = muted; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, yy); g.lineTo(bx, yy); g.stroke(); g.fillStyle = muted; g.beginPath(); g.moveTo(bx, yy); g.lineTo(bx - 9, yy - 6); g.lineTo(bx - 9, yy + 6); g.fill(); }
  });
  g.fillStyle = muted; g.font = `500 12px ${FONT}`; g.textAlign = 'left';
  g.fillText('Countermeasures:', 10, y + bh + 30);
  ['briefing, planning', 'monitoring, cross-check', 'call-outs, go-around', 'debrief, report'].forEach((s, i) => { g.textAlign = 'center'; g.fillText(s, 10 + i * (bw + gap) + bw / 2, y + bh + 50); });
  g.textAlign = 'left'; g.fillStyle = ink; g.font = `700 12px ${FONT}`; g.fillText('TEM model (ICAO)', 10, 22);
}
// Erregung und Leistung: umgekehrtes U, einfache und schwierige Aufgabe
function drawAr() {
  const cvs = $('#arCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 46, R = 14, top = 16, bot = H - 40;
  const X = a => L + a * (W - L - R), Y = p => bot - p * (bot - top);
  g.strokeStyle = grid; g.lineWidth = 1; g.font = `500 11px ${FONT}`; g.fillStyle = muted;
  for (let p = 0; p <= 1.001; p += 0.25) { g.beginPath(); g.moveTo(L, Y(p)); g.lineTo(W - R, Y(p)); g.stroke(); g.textAlign = 'right'; g.fillText(Math.round(p * 100) + ' %', L - 6, Y(p) + 4); }
  [[0, 0.22, 'rgba(29,111,224,.08)'], [0.78, 1, 'rgba(224,54,75,.08)']].forEach(([a, b, c]) => { g.fillStyle = c; g.fillRect(X(a), top, X(b) - X(a), bot - top); });
  for (const [k, c] of [['simple', '#8796ab'], ['complex', '#d6246e']]) {
    const opt = k === 'complex' ? 0.42 : 0.6, on = S.task === k;
    g.strokeStyle = on ? c : '#b6c1cf'; g.lineWidth = on ? 3 : 1.6; g.setLineDash(on ? [] : [5, 4]); g.beginPath();
    for (let a = 0; a <= 1.0001; a += 0.01) { const y = Y(perf(a, opt)); a ? g.lineTo(X(a), y) : g.moveTo(X(a), y); } g.stroke(); g.setLineDash([]);
  }
  const p = perf(S.ar, AR_OPT()); g.fillStyle = ink; g.beginPath(); g.arc(X(S.ar), Y(p), 7, 0, TAU); g.fill();
  g.strokeStyle = ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(S.ar), top); g.lineTo(X(S.ar), bot); g.stroke();
  g.fillStyle = muted; g.textAlign = 'center';
  g.fillText('Underload', X(0.11), H - 22); g.fillText('Optimum', X(AR_OPT()), H - 22); g.fillText('Overload', X(0.89), H - 22);
  g.fillText('Arousal →', X(0.5), H - 6);
}

/* ---------- Bedienung ---------- */
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels');
$$('#plugs [data-p]').forEach(b => b.addEventListener('click', () => act('plug:' + b.dataset.p)));
$('#unplugBtn').addEventListener('click', () => act('unplug'));
$('#lineupBtn').addEventListener('click', () => { if (S.mode !== 'cheese') setMode('cheese', 0, 'all'); setTime(0); S.play = true; syncUi(); });
// TEM-Schritte und Wahl
const temSteps = $('#temSteps');
temSteps.innerHTML = TEM_STEPS.map((s, i) => `<button type="button" data-i="${i}"><b>${i + 1} · ${s.n}</b><small>${s.s}</small></button>`).join('');
temSteps.querySelectorAll('button').forEach(b => b.addEventListener('click', () => act('step:' + b.dataset.i)));
function temChoices() {
  const st = TEM_STEPS[S.tStep], el = $('#temChoose');
  let h = '';
  if (st.choose) {
    const na = st.k === 'uas' && S.th === 'brief';
    h = na ? '<p class="scrcap">The threat was managed: the approach is stable at 1,000 ft. No undesired state, nothing to choose. Pick “Rush it” in step 1 to see one.</p>'
      : `<div class="pick">${st.choose.map(([v, n, s]) => `<button type="button" data-c="${st.k}:${v}" aria-pressed="${S[st.k] === v}">${n}<small>${s}</small></button>`).join('')}</div>`;
  } else { const o = temOutcome(); h = o ? o.map(([c, n, s]) => `<div class="stg" style="--c:${c === 'red' ? '#e0364b' : c === 'amber' ? '#f2a516' : '#16a34a'}"><b>${n}</b><span>${s}</span></div>`).join('') : '<p class="scrcap">Choose what the crew does in steps 1 to 3 first.</p>'; }
  if (el._h === h) return; el._h = h; el.innerHTML = h;
  el.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => act(b.dataset.c)));
}
$('#temNext').addEventListener('click', () => act('step:' + Math.min(3, S.tStep + 1)));
$('#temReset').addEventListener('click', () => { S.th = S.er = S.uas = null; act('step:0'); });
// CRM
$$('#crewSeg [data-c]').forEach(b => b.addEventListener('click', () => act('crew:' + b.dataset.c)));
$('#gradSl').addEventListener('input', e => act('grad:' + e.target.value));
$('#paceSteps').innerHTML = PACE.map((p, i) => `<button type="button" data-i="${i}"><b>${p.n[0]}</b>${p.n}<small>${p.s}</small></button>`).join('');
$$('#paceSteps button').forEach(b => b.addEventListener('click', () => act('pace:' + b.dataset.i)));
$('#fdSteps').innerHTML = FORDEC.map((p, i) => `<button type="button" data-i="${i}"><b>${p.n[0]}</b>${p.n}<small>${p.s}</small></button>`).join('');
$$('#fdSteps button').forEach(b => b.addEventListener('click', () => act('fd:' + b.dataset.i)));
// Belastung
$$('#loadSeg [data-l]').forEach(b => b.addEventListener('click', () => act('load:' + b.dataset.l)));
$('#arSl').addEventListener('input', e => act('ar:' + e.target.value));
$$('#taskSeg [data-t]').forEach(b => b.addEventListener('click', () => act('task:' + b.dataset.t)));
$('#autoSteps').innerHTML = AUTO.map((a, i) => `<button type="button" data-i="${i}"><b>${i + 1}</b>${a.n}<small>${a.s}</small></button>`).join('');
$$('#autoSteps button').forEach(b => b.addEventListener('click', () => act('auto:' + b.dataset.i)));

const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && S.mode === 'cheese' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function syncUi() {
  $('#lblBtn').checked = S.labels;
  $$('#plugs [data-p]').forEach(b => b.setAttribute('aria-pressed', !!S.plugs[+b.dataset.p]));
  $$('#temSteps [data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === S.tStep));
  $('#temNext').disabled = S.tStep >= 3; temChoices();
  $$('#crewSeg [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.crew));
  $('#gradBox').hidden = S.crew !== 'grad'; $('#paceBox').hidden = S.crew !== 'pace'; $('#fdBox').hidden = S.crew !== 'fordec';
  $('#gradSl').value = S.grad; setOut('#gradOut', GRAD(S.grad).n);
  $$('#paceSteps [data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === S.pace));
  $$('#fdSteps [data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === S.fd));
  $$('#loadSeg [data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.load));
  $('#arBox').hidden = S.load !== 'ar'; $('#autoBox').hidden = S.load !== 'auto';
  $('#arSl').value = S.ar; setOut('#arOut', Math.round(S.ar * 100) + ' % · ' + AR_STATE(S.ar).n);
  $$('#taskSeg [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === S.task));
  $$('#autoSteps [data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === S.auto));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#timebar').hidden = S.mode !== 'cheese'; stage.classList.toggle('ar-has-time', S.mode === 'cheese');
  tSl.max = runT() || 1; tSl.value = S.t; setOut('#tOut', mmss(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', { cheese: 'Swiss cheese model', tem: 'Threat and error management', crew: S.crew === 'grad' ? 'Authority gradient' : S.crew === 'pace' ? 'Speaking up: PACE' : 'Deciding: FOR-DEC', load: S.load === 'ar' ? 'Arousal and performance' : 'Levels of automation' }[S.mode]);
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Swiss cheese model', 'James Reason, 1990'], ['TEM', 'threats · errors · undesired states'], ['Error types (EASA)', 'slip · lapse · mistake · violation'], ['Stable approach gate', '1,000 ft IMC · 500 ft VMC'],
    ['Speaking up (PACE)', 'probe · alert · challenge · emergency'], ['Decision model', 'FOR-DEC, 6 steps'], ['Leadership styles', 'autocratic · synergistic · laissez-faire'], ['Arousal and performance', 'Yerkes–Dodson, 1908'],
    ['Stress, chronic (Selye)', 'alarm · resistance · exhaustion'], ['Hazardous attitudes', '5 + complacency'], ['Levels of automation', 'manual · FD · selected · managed'], ['When confused', 'drop one level of automation']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}
/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); SKY.h = -1; scnKey = ''; changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); SKY.h = -1; changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, simT = 0;
function drawPanels(now) {
  if (now - lastPanel < 400) return; lastPanel = now;
  const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('tem')) drawTem();
  if (vis('load') && S.load === 'ar') drawAr();
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; simT += dt;
  if (S.play && runT() > 0) { S.t = Math.min(runT(), S.t + dt); if (S.t >= runT()) { S.play = false; syncUi(); } }
  placeScene(dt, simT);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t;
    updTalk(); updCall();
  }
  renderer.render(scene, camera); updLabels();
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}
/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { cheese: 'cheese', tem: 'tem', crew: 'crew', load: 'load' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], 0); S.play = true; } syncUi(); }, onLayout: resize });
setMode('cheese', 0, 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.CRM = { S, go, act, openLesson, setMode, setTime, syncUi, camera, controls, E, CHEESE, cheeseStop, ANK, P };
