// Start: Szenen abspielen, Ansagen, Kameras, Werte oben rechts, Reiter «Fly» und «U-space», hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const evAt = t => { evI = EV.findIndex(e => e[0] >= t); if (evI < 0) evI = EV.length; };
flHooks.push(() => { EV = FL.ev.slice().sort((a, b) => a[0] - b[0]); evAt(S.t); });
function startAt(t) { scene0(); S.t = clamp(t, 0, FL.dur); S.hold = 0; callT = 0; evAt(S.t); const last = EV.filter(e => e[0] <= S.t).pop(); if (last && S.t - last[0] < 1) { evAt(S.t + 0.01); say(last[1], last[2], last[3]); } for (const a of FL.act) if (a.M) a.M.a = null; }
function advance(dt) {
  if (S.t >= FL.dur - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 2.5) startAt(S.from || 0); return; }
  S.hold = 0; S.t = Math.min(FL.dur, S.t + dt * S.rate); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; say(e[1], e[2], e[3]); }
}

/* ---------- Kameras: Ziel, Blickrichtung und Ausschnitt (Radius in m) je Szene ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Drone', 'Drone'], ['eye', 'Remote pilot', 'Pilot'], ['cock', 'Cockpit', 'Cockpit'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, hasEye = () => LEUTE.pilot.visible && S.sc !== 'line' && S.sc !== 'all';
const F1 = FELD;
function cam0() {                                                       // { t: Ziel, d: Richtung der Übersicht, r }
  const op = S.op, o = (x, y, z, r, d, rs) => ({ t: V(x, y, z), r, d: V(...d).normalize(), rs: rs || r });
  switch (S.sc) {
    case 'all': return S.near ? o(440, 60, 260, 600, [0.3, 0.45, 0.84]) : o(250, 60, 560, 900, [-0.3, 0.36, 0.88]);
    case 'line': return o(F1.x - 0.25, 1.2, F1.z, 3.75, [0.28, 0.14, 0.95]);
    case 'sub': if (op === 'a3') return o(3760, 15, 2750, 290, [-0.35, 0.5, 0.85]); return o(FL.B[0], op === 'a3' ? 10 : 3 + ({ a1: 14, a2: 8, a2s: 1 }[op]), FL.B[1], { a1: 44, a2: 48, a2s: 11, a3: 180 }[op], [0.25, op === 'a3' ? 0.55 : 0.36, 0.85]);
    case 'agl': return o(HUEGEL.x - 540, 105, HUEGEL.z, 470, [-0.35, 0.3, 0.88], 600);
    case 'mast': return o(MAST.x, hAt(MAST.x, MAST.z) + 88, MAST.z, 98, [0.55, 0.22, 0.8]);
    case 'vlos': return o(F1.x + 320, 35, F1.z - 60, 330, [-0.2, 0.4, 0.9]);
    case 'yield': return o(F1.x + 60, 48, F1.z, 95, [-0.45, 0.16, 0.88]);
    case 'zones': return o(-300, 0, 1700, 6500, [0.12, 0.8, 0.6]);
    case 'final': return o(FL.xd, FL.hd + (op === '4' ? 38 : 2), RW.z, op === '4' ? 95 : 62, [0.5, 0.18, 0.84], op === '4' ? 420 : 330);
    case 'sight': return o(-3520, 80, 1800, 540, [0.42, 0.34, 0.84]);
    case 'geo': return o(120, 60, -170, 640, [0.18, 0.75, 0.62]);
    case 'auth': return o(430, 45, -120, 640, [0.5, 0.52, 0.7]);
    case 'traffic': return o(720, 62, 0, 330, [0.12, 0.3, 0.95]);
    case 'conf': return o(430, 70, -110, 330, [0.3, 0.6, 0.76]);
    case 'dar': return o(300, 60, -20, 980, [0.15, 0.62, 0.78]);
    case 'lost': return S.op === 'chute' ? o(40, 55, -170, 260, [0.4, 0.4, 0.82]) : o(120, 60, -150, 420, [0.35, 0.5, 0.8]);
  }
}
const chId = () => (S.sc === 'line' ? 'mini' : mainId()), mainP = () => { const p = at(chId()); return V(p.x, p.h, p.z); };
function anchor(v) { if (v === 'chase') return mainP(); if (v === 'eye') return PILOT.clone(); return cam0().t; }
function frame(c) {                                                     // Bildmitte neben die Werte oben rechts rücken
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth + 10 : 0; if (!hw || S.sc === 'line') return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.38, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
const FOV = 38, FOVS = { eye: 34, cock: 52 }, tanF = Math.tan(FOV * DEG / 2);
function camPose(id) {
  const c = cam0(), as = Math.max(0.45, camera.aspect), D = r => r * 1.04 / (tanF * Math.min(as, 1.6));
  if (id === 'chase') { const a = actor(chId()), M = akt(a), w = UA[M.ty].w, yaw = (90 - M.hd) * DEG, t = mainP().add(V(0, w * 0.25, 0)), l = (w * 4.4 + 0.5) * (as < 1 ? 1.35 : 1), an = S.sc === 'line' ? yaw + 2.5 : yaw + 0.35; return { t, p: t.clone().add(V(-Math.cos(an) * l, l * 0.36, Math.sin(an) * l)) }; }
  if (id === 'eye') { const m = mainP(), d = m.clone().sub(PILOT); if (d.length() < 1) d.set(1, 0, 0); const u = d.clone().normalize(), s = V(-u.z, 0, u.x); return { p: PILOT.clone().addScaledVector(s, -0.55).addScaledVector(V(u.x, 0, u.z), -0.3), t: m }; }
  if (id === 'cock') { const M = akt(actor(cabId())); M.g.updateWorldMatrix(true, true); const h = M.ty === 'h145', O = h ? M.M.ROOT : M.k, e = h ? [1.62, 1.84, 0.42] : [20.2, 4.9, -0.45], p = O.localToWorld(V(...e)), yaw = (90 - M.hd) * DEG, dn = (h ? 7 : 3.2) * DEG; return { p, t: p.clone().add(V(Math.cos(yaw) * 60, -60 * Math.tan(dn), -Math.sin(yaw) * 60)) }; }
  if (id === 'top') return frame({ t: c.t, p: c.t.clone().add(V(0, D(c.r) * 0.98, 0.01)) });
  if (id === 'side') return frame({ t: c.t, p: c.t.clone().add(V(0, S.sc === 'line' ? 0.09 : 0.1, 1).multiplyScalar(D(c.rs))) });
  return frame({ t: c.t, p: c.t.clone().addScaledVector(c.d, D(c.r)) });
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const starr = v => v === 'eye' || v === 'cock';
function go(id, instant) {
  scene0(); leute(); if (id === 'cock' && !cabId() || id === 'eye' && !hasEye()) id = 'over'; S.view = id; placeAll(0); leute(); controls.enabled = !starr(id); zonen();
  const f = FOVS[id] || FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); } const c = camPose(id); $('#cab').toggleAttribute('hidden', !(id === 'cock' && cabId() === 'a321'));
  $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === id); b.hidden = b.dataset.v === 'cock' && !cabId() || b.dataset.v === 'eye' && !hasEye(); }); showBtn(id); lastAnchor = anchor(id);
  if (instant || starr(id) || camera.position.distanceTo(c.p) > 30 * Math.max(60, c.p.distanceTo(c.t)) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!starr(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1000 }; dirty = true;
}
function followCam() {
  const an = anchor(S.view); if (tw) { lastAnchor = an; return; }
  if (starr(S.view)) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (S.view === 'chase' && d.length() > 40) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); return; } camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const spd = p => Math.round(Math.hypot(p.vx, p.vz)) + ' m/s', r5 = d => d < 100 ? Math.round(d) + ' m' : d < 1000 ? Math.round(d / 10) * 10 + ' m' : km(d);
function hudHtml() {
  const id = mainId(), p = at(id), a = actor(id), g = gnd(p), u = UA[a.ty === 'me' ? S.me.ty : a.ty], o = [], t = S.t, H = () => row('Above ground', mtr(p.dead && g < 1 ? 0 : g), g > 120.5 && !(S.sc === 'mast' && S.op === 'near') ? 'bad' : 'ok');
  switch (S.sc) {
    case 'all': { const q = at('a321'); o.push(row('M2 height', mtr(g)), row('M2 speed', spd(p)), row('A321neo height', ftm(q.h)), row('H145', t < 48 ? 'on the roof' : 'departing', 0, 1)); break; }
    case 'line': o.push(['mini', 'air3', 'm3e', 'm350', 'm2'].map(k => row(UA[k].s, UA[k].g >= 1000 ? (UA[k].g / 1000).toFixed(1) + ' kg' : UA[k].g + ' g')).join('')); break;
    case 'sub': { const d = S.op === 'a3' ? dorfD(p.x, p.z) : Math.hypot(p.x - FL.B[0], p.z - FL.B[1]); o.push(row('Subcategory', { a1: 'A1', a2: 'A2', a2s: 'A2, low speed', a3: 'A3' }[S.op]), row('Class, mass', u.cls + ', ' + (u.g >= 1000 ? (u.g / 1000).toFixed(1) + ' kg' : u.g + ' g')), row(S.op === 'a3' ? 'To the houses' : 'To the group', mtr(d)), H()); break; }
    case 'agl': o.push(H(), row('Above the pilot', mtr(p.h - PILOT.y + 1.66)), row('Limit', '120 m')); break;
    case 'mast': o.push(row('Above ground', mtr(p.h - hAt(MAST.x, MAST.z)), S.op === 'far' && p.h - hAt(MAST.x, MAST.z) > 120 ? 'bad' : 'ok'), row('From the mast', mtr(Math.hypot(p.x - MAST.x, p.z - MAST.z))), row('Limit here', S.op === 'near' ? '155 m' : '120 m')); break;
    case 'vlos': { const d = Math.hypot(p.x - PILOT.x, p.h - PILOT.y, p.z - PILOT.z); o.push(row('Distance', r5(d)), row('Apparent size', arcmin(u.w, d).toFixed(1) + '′'), H()); break; }
    case 'yield': case 'traffic': { const h = at('h145'), d = abst(p, h); o.push(row('To the helicopter', r5(d), d < 150 && !(g < 1 || p.h < LABOR.h + 1) ? 'bad' : 'ok'), row('Drone height', mtr(g < 1 ? 0 : g)), row('H145 height', mtr(Math.max(0, h.h - (S.sc === 'yield' ? hAt(h.x, h.z) : 0)))), row('Seen by USSP', S.sc === 'yield' ? '' : S.op === 'dark' ? 'no' : 'yes', S.op === 'dark' ? 'bad' : 'ok')); if (S.sc === 'yield') o.pop(); break; }
    case 'zones': { const c = check(S.me.ty, S.me.x, S.me.z, S.me.h); o.push(row('Verdict', { ok: 'Allowed', ask: 'Permission', no: 'Not open' }[c.res], c.res === 'ok' ? 'good' : c.res === 'ask' ? 'warn' : 'bad'), row('Runway', km(c.rd)), row('Height', mtr(S.me.h))); break; }
    case 'final': { const q = at('a321'), s = FL.tm - t; o.push(row('Meeting', s > 0 ? 'in ' + s.toFixed(s < 10 ? 1 : 0) + ' s' : 'passed', s > 0 && s < 5 ? 'bad' : 'ok'), row('Glide path here', mtr(gpH(FL.xd))), row('Drone', mtr(p.h)), row('A321neo', q.gnd ? 'landed' : '140 kt, ' + mtr(q.h))); break; }
    case 'sight': { const op = t < 12 || t >= 125; o.push(row('Runway 27', op ? 'open' : 'closed', op ? 'good' : 'bad'), row('Closed for', op && t < 12 ? '' : 'see lesson', 0, 1), row('Drone height', mtr(g)), row('A321neo', ftm(at('a321').h))); o.splice(1, 1); break; }
    case 'geo': { const d = Math.min(...GEO.map(z => Math.hypot(p.x - z.x, p.z - z.z) - z.r)); o.push(row('Next zone', d < 0 ? 'inside' : 'in ' + mtr(d), d < 60 ? 'bad' : 'ok'), H(), row('Speed', spd(p))); break; }
    case 'auth': { const A = FL.A; o.push(row('Request', A.prio ? 'Priority' : A.ok ? 'Authorised' : 'Rejected', A.ok ? 'good' : 'bad'), row('Its height', mtr(A.KB[1][2])), row('Starts after', Math.round(A.KB[0][0] - 2) + ' s'), row('Delivery', A.prio && A.c ? 'waits' : 'authorised')); break; }
    case 'conf': { const d = p.dev || 0, q = at('m2'), dd = q.dev || 0; o.length = 0; o.push(row('Deviation', mtr(dd), dd > HALB ? 'bad' : 'ok'), row('Volume', dd > HALB ? 'outside' : 'inside', dd > HALB ? 'bad' : 'good'), row('M2 height', mtr(gnd(q))), row('To the Air 3', r5(abst(q, at('d'))))); break; }
    case 'dar': { const z = zu(), h = at('h145'); o.push(row('West', z ? 'closed' : 'open', z ? 'bad' : 'good'), row('East', 'open', 'good'), row('H145 to roof', r5(Math.hypot(h.x, h.z, h.h - 32))), row('Mavic height', mtr(g))); break; }
    case 'lost': o.push(row('C2 link', p.nolink ? 'lost' : 'connected', p.nolink ? 'bad' : 'good'), row('Mode', p.chute ? 'parachute' : p.nolink ? 'contingency' : 'mission'), H(), row('Speed', spd(p))); break;
  }
  return '<table>' + o.join('') + '</table>';
}
const HT = { all: 'Town and airport', line: 'Mass', sub: 'Open category', agl: 'Air 3 on the hill', mast: 'Mast inspection', vlos: 'Line of sight', yield: 'Mavic and H145', zones: 'Your drone', final: 'Final, runway 27', sight: 'Aerodrome', geo: 'Geo-awareness', auth: 'Photo flight', traffic: 'Matrice and H145', conf: 'Conformance', dar: 'U-space airspace', lost: 'Matternet M2' };
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Reiter «Fly»: eigene Drohne auf der Karte ---------- */
const ORTE = [['Field, 6 km', 3600, 2900], ['Meadow, 4 km', 900, 2700], ['Town centre', 520, 330], ['Hospital', 90, 90], ['On the airport', -3900, 1950], ['Outside the CTR', 7600, 600]];
const ME_KEY = () => { FL_KEY = ''; scene0(); dirty = true; };
$('#uaPick').innerHTML = ['mini', 'air3', 'm3e', 'm350'].map(k => `<button type="button" data-u="${k}">${UA[k].s}<small>${UA[k].cls} · ${UA[k].g >= 1000 ? (UA[k].g / 1000).toFixed(1) + ' kg' : UA[k].g + ' g'} · ${UA[k].sub}</small></button>`).join('');
$('#ortPick').innerHTML = ORTE.map(([n], i) => `<button type="button" data-o="${i}">${n}</button>`).join('');
$$('#uaPick [data-u]').forEach(b => b.addEventListener('click', () => { S.me.ty = b.dataset.u; ME_KEY(); syncUi(); }));
$$('#ortPick [data-o]').forEach(b => b.addEventListener('click', () => { const o = ORTE[+b.dataset.o]; S.me.x = o[1]; S.me.z = o[2]; ME_KEY(); if (S.view !== 'top' && S.view !== 'over') go(S.view); syncUi(); }));
$('#hSl').addEventListener('input', e => { S.me.h = +e.target.value; syncUi(); });
for (const [id, k] of [['#usBtn', 'us'], ['#ctrBtn', 'ctr'], ['#geoBtn', 'geo'], ['#idBtn', 'ids'], ['#volBtn', 'vol'], ['#us2Btn', 'us']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; syncUi(); });
// Tippen auf den Boden setzt die Drohne dorthin
{ let dn = null; cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; }); cv.addEventListener('pointerup', e => { if (!dn || S.sc !== 'zones' || S.tab !== 'fly' || starr(S.view) || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 500) return; const p = bodenPunkt(e.clientX, e.clientY); if (p) { S.me.x = clamp(p.x, -11000, 9000); S.me.z = clamp(p.z, -6000, 9000); ME_KEY(); syncUi(); } }); }
function bodenPunkt(cx, cy) { const r = cv.getBoundingClientRect(), d = V((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2, 0.5).unproject(camera).sub(camera.position).normalize(), p = camera.position.clone(); let s = 0; for (let i = 0; i < 400; i++) { const h = p.y - hAt(p.x, p.z); if (h < 0.5) return p; const k = Math.max(0.5, h * 0.45); s += k; if (s > 40000) return null; p.addScaledVector(d, k); } return null; }
const AI = { ok: '✓', ask: '!', no: '✕' };
function flyTable() { const c = check(S.me.ty, S.me.x, S.me.z, S.me.h); return `<div class="ver ${c.res}">${{ ok: 'Allowed in the open category', ask: 'Only with permission', no: 'Not in the open category' }[c.res]}</div>` + c.L.map(l => `<div class="vr ${l.a}"><i>${AI[l.a]}</i><span><b>${l.k}</b>${l.t}</span></div>`).join(''); }

/* ---------- Reiter «U-space» ---------- */
const USC = [['auth', '', 'Flight authorisation', 'Your request against a delivery', { vol: true, us: false, rate: 4 }], ['traffic', 'act', 'Traffic information', 'Rescue helicopter inbound', { rate: 2 }], ['conf', 'gust', 'Conformance', 'A gust pushes the drone', { vol: true, us: false, rate: 2 }], ['dar', 'closed', 'Reconfiguration', 'ATC closes the west', { rate: 2 }], ['geo', 'around', 'Geo-awareness', 'Around the zones', { geo: true, rate: 2 }], ['lost', 'cont', 'Lost C2 link', 'Contingency procedure', { us: false, rate: 2 }]];
$('#uscPick').innerHTML = USC.map(([k, , n, s]) => `<button type="button" data-k="${k}">${n}<small>${s}</small></button>`).join('');
let REQ = [0, 90, false];
const openUsc = k => { const u = USC.find(q => q[0] === k); setScene(Object.assign({ sc: k, op: u[1], us: true, view: 'over', free: k === 'auth' ? REQ.slice() : null }, u[4])); };
$$('#uscPick [data-k]').forEach(b => b.addEventListener('click', () => openUsc(b.dataset.k)));
const reReq = () => { S.free = REQ.slice(); FL_KEY = ''; startAt(0); go(S.view); syncUi(); };
$('#dtSl').addEventListener('input', e => { REQ[0] = +e.target.value; reReq(); }); $('#fhSl').addEventListener('input', e => { REQ[1] = +e.target.value; reReq(); }); $('#prBtn').addEventListener('change', e => { REQ[2] = e.target.checked; reReq(); });

/* ---------- Zeit ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.5, 1, 2, 4, 8]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; startAt(+e.target.value); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  scene0(); zonen(); const press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === String(v)));
  press('#camSeg [data-v]', 'v', S.view); press('#uaPick [data-u]', 'u', S.me.ty); press('#uscPick [data-k]', 'k', S.sc); $$('#ortPick [data-o]').forEach(b => { const o = ORTE[+b.dataset.o]; b.setAttribute('aria-pressed', o[1] === S.me.x && o[2] === S.me.z); });
  $('#hSl').value = S.me.h; setOut('#hOut', S.me.h + ' m'); setOut('#flyTbl', flyTable()); for (const [id, k] of [['#usBtn', 'us'], ['#ctrBtn', 'ctr'], ['#geoBtn', 'geo'], ['#idBtn', 'ids'], ['#volBtn', 'vol'], ['#us2Btn', 'us']]) $(id).checked = !!S[k];
  $('#reqBox').hidden = S.sc !== 'auth'; $('#dtSl').value = REQ[0]; setOut('#dtOut', REQ[0] ? REQ[0] + ' s after the delivery' : 'same time'); $('#fhSl').value = REQ[1]; setOut('#fhOut', REQ[1] + ' m'); $('#prBtn').checked = REQ[2];
  if (S.sc === 'auth') setOut('#reqRes', `<div class="ver ${FL.A.ok ? 'ok' : 'no'}">${FL.A.prio && FL.A.c ? 'Authorised, the delivery must wait' : FL.A.ok ? 'Authorised, no conflict' : 'Rejected, volumes overlap'}</div>`);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); $('#tSl').max = FL.dur; setOut('#hudT', HT[S.sc]);
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Open category, maximum height', '120 m above ground'], ['Tall obstacle over 105 m', '+15 m, within 50 m'], ['A2 distance to people', '30 m · slow 5 m'], ['A3 distance to residential areas', '150 m'], ['Swiss aerodromes, from 250 g', '5 km around the runway'], ['3° glide path at 120 m', '2.3 km before touchdown'], ['Mandatory U-space services', '4']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); if (Math.abs(a - camera.aspect) > 0.12 && FL) go(S.view, true); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  zonen(); placeAll(dt || 0); leute(); if (S.view === 'eye') LEUTE.pilot.visible = false;
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, c.p, e); controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); lastAnchor = anchor(S.view); if (u >= 1) tw = null; } else { followCam(); if (!starr(S.view)) controls.update(); }
  const cp = camera.position, gy = hAt(cp.x, cp.z) + (S.view === 'chase' || S.sc === 'line' ? 0.4 : 1.5); if (!starr(S.view) && cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); }
  const cab = S.view === 'cock', d = cp.distanceTo(controls.target), nr = cab ? cabId() === 'h145' ? 0.12 : 1 : S.view === 'eye' ? 0.3 : clamp(d * 0.12, 0.25, 40); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  const R = S.view === 'chase' || S.sc === 'line' ? 24 : starr(S.view) ? 130 : clamp(cam0().r * 1.5, 24, 900); sunAt(S.view === 'eye' ? PILOT : cab ? cp : controls.target, R);
  HILF.visible = ZL.over.visible = ZL.dash.visible = !cab || S.sc !== 'final'; zonenLive(); actorLabels(); sky.position.copy(cp); scene.fog.density = 0.00006 * (1 - 0.8 * sstep(1200, 6000, cp.y)); CU.G.visible = cp.y < 1600; windStep(now / 1000); CU.step(); if (S.play && dt) VERKEHR.forEach(f => f(dt));
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.UAS_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); render(now, S.play ? dt : 0); ui(now); }
const zeit = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; setOut('#tOut', zeit(S.t)); if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
scene0(); placeAll(0); leute(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => {
  const v = S.tab; S.tab = n; if (n !== 'practice' && S.quiz) quizOff(); if (n === v) return;
  if (n === 'practice') newQuestion(); else if (n === 'fly') setScene({ sc: 'zones', view: 'over', ctr: true, us: true, geo: true, me: S.me }); else if (n === 'uspace') { if (!USC.some(u => u[0] === S.sc)) openUsc('auth'); else openUsc(S.sc); } else if (LES && LES.current >= 0) setupLesson(LES.current); else setScene({ sc: 'all', rate: 2 });
}, onLayout: resize });
if (LES.current < 0) setScene({ sc: 'all', rate: 2 });
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
