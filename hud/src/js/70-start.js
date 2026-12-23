// Start: Lage und Ablauf, Kameras, Blick des Piloten, Bildaufbau (Aussenwelt, Sensorbild, Cockpit, Symbole), Werte, Menü, Bedienung.

/* ---------- Ablauf ---------- */
const TERRSTART = (() => { const x = -7.9, n = 6.1, dx = x - R14.x, dn = n - R14.n, tx = -11.4, tn = 2.53, tr = Math.atan2(tx - x, tn - n) / DEG; return { d: -(dx * R14.ux + dn * R14.un) * 1000, y: (dx * R14.un - dn * R14.ux) * 1000, h: 762 - R14.e * 1000, psi: ((tr - R14.qfu + 540) % 360) - 180 }; })();
const COND = () => ({ sc: S.sc, wy: S.wy !== null ? S.wy : S.sc === 'xw' ? 25 : S.sc === 'to' ? 0 : 6, wh: 5, rvr: VIS.clear ? 9000 : S.rvr, top: S.top, op: S.op, led: S.led, evs: S.vis === 'evs', ground: groundM, terr: TERRSTART, tPull: 24 });
const noIls = () => S.sc === 'vis' || S.sc === 'terr' || S.sc === 'ua';
let REC = null, ST = null, SIM = null;
function rerun() { REC = HZ.run(COND()); SIM = null; tSl.max = REC.end.toFixed(1); ST = HZ.sample(REC, S.t); changed(); }
function setLage(o) {          // o: Teil des Zustands; rechnet den Ablauf neu
  Object.assign(S, o); VIS.clear = S.rvr >= 5000; if (S.mode === 'man' && !o.keep) S.mode = 'rec';
  rerun(); applyLage(); other.visible = S.sc === 'block';
  if (S.sc === 'block') { const p = posOf(-30, -4, groundM(-30, -4)); other.rotation.set(0, Math.PI / 2 - (R14.qfu + 62) * DEG, 0); _off.copy(MW).multiplyScalar(-0.001).applyEuler(other.rotation); other.position.copy(p).add(_off); other.updateMatrixWorld(true); }
  GL = null; syncUi();
}
const tRa = ft => HZ.tAtRa(REC, ft);

/* ---------- Kameras ---------- */
const VIEWS = [['hud', 'Through the HUD', 'HUD'], ['down', 'Head down', 'Down'], ['optics', 'Optics', 'Optics'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side']];
const inCab = () => S.view === 'hud' || S.view === 'down' || S.view === 'optics';
const phone = () => matchMedia('(max-width:820px)').matches;
const ctl2 = new T.OrbitControls(cabCam, cv); ctl2.enableDamping = true; ctl2.dampingFactor = 0.1; ctl2.enablePan = false; ctl2.minDistance = 0.45; ctl2.maxDistance = 1.25; ctl2.zoomSpeed = 0.7; ctl2.enabled = false; controls.enabled = false;
ctl2.minPolarAngle = 0.9; ctl2.maxPolarAngle = 1.9;
const LOOK = { az: 0, el: 0, z: 1 };                                  // Umschauen mit Ziehen
let optSet = false;
const aspect = () => stage.clientWidth / Math.max(1, stage.clientHeight);
const cabFov = () => clamp(2 * Math.atan(Math.tan(25.5 * DEG) / Math.max(0.5, aspect())) / DEG, 43, 78);
function camCab() {
  if (S.view === 'optics') {
    if (!optSet) { optSet = true; cabCam.up.set(0, 1, 0); const k = Math.max(1, 1.15 / aspect()), t = EYE.clone().add(V(0.13, 0.06, 0)); ctl2.target.copy(t); cabCam.position.copy(t).add(V(0.16, 0.05, 0.82 * Math.min(k, 1.35))); }
    cabCam.fov = 46; ctl2.enabled = true; ctl2.update(); cabCam.updateProjectionMatrix(); cabCam.updateMatrixWorld(true); return;
  }
  ctl2.enabled = false; optSet = false;
  const k = smooth(S.look, 0, 1), f = cabFov();
  cabCam.position.copy(EYE).add(V(0, S.ey, S.ex)); if (S.view === 'down') cabCam.position.add(V(0.12 * k, -0.12 * k, -0.2 * k));
  const t = PFDP.clone().add(V(0, 0, clamp(aspect() - 0.7, 0, 1) * 0.16)).sub(cabCam.position), pAz = Math.atan2(t.z, t.x) / DEG, pEl = Math.atan2(t.y, Math.hypot(t.x, t.z)) / DEG;
  const z = LOOK.z > 1 && ST ? 1 - 1 / LOOK.z : 0;       // vergrössert: der Blick geht zum Flugweg
  const az = lerp(z * clamp(ST ? ST.trk - ST.psi : 0, -12, 12), pAz, k) + LOOK.az, el = lerp(lerp(-7.5, ST ? clamp(ST.fpa - ST.th, -14, 4) : -7.5, z), pEl + 4, k) + LOOK.el;
  cabCam.lookAt(cabCam.position.clone().add(DIR(az, clamp(el, -70, 50)))); cabCam.fov = lerp(f, 2 * Math.atan(0.35 / Math.max(0.6, Math.min(1.15, aspect()))) / DEG, S.view === 'down' ? k : 0); cabCam.fov = 2 * Math.atan(Math.tan(cabCam.fov * DEG / 2) / LOOK.z) / DEG; cabCam.updateProjectionMatrix(); cabCam.updateMatrixWorld(true);
}
const ORB = { chase: { az: 180, el: 9, r: 0.13 }, side: { az: -90, el: 3, r: 0.135 } };
const orb = { az: 180, el: 9, r: 0.13 };
function camOut(st) {
  const k = Math.max(1, 1.25 / aspect()), h = (R14.qfu + (S.view === 'side' ? st.psi : st.trk) + orb.az) * DEG, e = orb.el * DEG, r = orb.r * k, c = own.position.clone().addScaledVector(wdir(st.psi, 0), S.view === 'side' ? -0.008 : -0.03);
  camera.fov = 40; camera.position.copy(c).add(V(Math.sin(h) * Math.cos(e) * r, Math.sin(e) * r, -Math.cos(h) * Math.cos(e) * r));
  const g = terrKm(camera.position.x, -camera.position.z) + 0.0035; if (camera.position.y < g) camera.position.y = g;
  camera.lookAt(S.view === 'chase' ? c.clone().addScaledVector(wdir(st.trk, st.fpa), 0.12) : c); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
}
function go(id) {
  S.view = id; if (ORB[id]) Object.assign(orb, ORB[id]); LOOK.az = LOOK.el = 0; LOOK.z = 1; optSet = false; GL = null; S.look = id === 'down' ? S.look : 0;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (id === 'optics' && !headG) buildHead(); changed();
}
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
/* Ziehen: im Cockpit umschauen, aussen um das Flugzeug drehen; kurzes Tippen wählt ein Symbol */
const ptr = new Map(); let pd = 0, moved = 0;
cv.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (S.view !== 'optics') try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
cv.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p || S.view === 'optics') return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 1) { if (inCab()) { const k = cabCam.fov / stage.clientHeight; LOOK.az = clamp(LOOK.az - dx * k, -95, 120); LOOK.el = clamp(LOOK.el + dy * k, -50, 45); } else { orb.az -= dx * 0.35; orb.el = clamp(orb.el + dy * 0.25, -8, 80); } }
  p[0] = e.clientX; p[1] = e.clientY;
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) { if (inCab()) LOOK.z = clamp(LOOK.z * q / pd, 0.7, 5); else orb.r = clamp(orb.r * pd / q, 0.05, 2.5); } pd = q; }
  dirty = true;
});
const up = e => { if (ptr.has(e.pointerId) && ptr.size === 1 && moved < 6 && S.view === 'hud') pickSym(e); ptr.delete(e.pointerId); pd = 0; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); pd = 0; });
cv.addEventListener('wheel', e => { if (S.view === 'optics') return; if (inCab()) LOOK.z = clamp(LOOK.z * Math.exp(-e.deltaY * 0.001), 0.7, 5); else orb.r = clamp(orb.r * Math.exp(e.deltaY * 0.001), 0.05, 2.5); e.preventDefault(); dirty = true; }, { passive: false });
function pickSym(e) {
  const r = symC.getBoundingClientRect(), x = (e.clientX - r.left) * symC.width / r.width, y = (e.clientY - r.top) * symC.height / r.height; let best = null, bd = PPD * 2.2;
  for (const k in SPOS) { const d = Math.hypot(SPOS[k][0] - x, SPOS[k][1] - y); if (d < bd) { bd = d; best = k; } }
  setHl(best && best !== S.hl ? best : null);
}
function setHl(k) { S.hl = k; symInfo(); syncUi(); }
/* Blick nach unten und wieder hinauf: Zeit und Flugweg, bis die Augen wieder auf «fern» eingestellt sind */
let GL = null;
function glance() { go('hud'); GL = { t: 0, m: 0 }; if (!S.play) S.play = true; if (S.mode === 'rec' && ST && ST.ra / HZ.FT < 250) S.t = tRa(600); syncUi(); }

/* ---------- Handsteuerung ---------- */
const STICK = { p: 0, r: 0, on: false }, KEY = {};
const stickEl = $('#stick'), knob = $('#stick i');
function stickAt(e) { const r = stickEl.getBoundingClientRect(), R = r.width / 2, x = (e.clientX - r.left - R) / (R * 0.75), y = (e.clientY - r.top - R) / (R * 0.75), l = Math.max(1, Math.hypot(x, y)); STICK.r = x / l; STICK.p = y / l; }
stickEl.addEventListener('pointerdown', e => { STICK.on = true; stickEl.setPointerCapture(e.pointerId); stickAt(e); e.preventDefault(); });
stickEl.addEventListener('pointermove', e => { if (STICK.on) stickAt(e); });
for (const n of ['pointerup', 'pointercancel']) stickEl.addEventListener(n, () => { STICK.on = false; STICK.p = STICK.r = 0; });
document.addEventListener('keydown', e => { if (/^Arrow/.test(e.key) && S.mode === 'man' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && !(e.target.getAttribute && e.target.getAttribute('role') === 'tab')) { KEY[e.key] = 1; e.preventDefault(); } });
document.addEventListener('keyup', e => { KEY[e.key] = 0; });
window.addEventListener('blur', () => { for (const k in KEY) KEY[k] = 0; });
function input(dt) {
  if (!STICK.on) { const p = (KEY.ArrowDown ? 1 : 0) - (KEY.ArrowUp ? 1 : 0), r = (KEY.ArrowRight ? 1 : 0) - (KEY.ArrowLeft ? 1 : 0), k = Math.min(1, dt * 6); STICK.p += (p * 0.8 - STICK.p) * k; STICK.r += (r * 0.8 - STICK.r) * k; if (!p && Math.abs(STICK.p) < 0.05) STICK.p = 0; if (!r && Math.abs(STICK.r) < 0.05) STICK.r = 0; }
  knob.style.transform = `translate(${(STICK.r * 34).toFixed(1)}px,${(STICK.p * 34).toFixed(1)}px)`;
  return { p: STICK.p, r: STICK.r, at: S.at };
}
let RES = null;
function flyStart(ra, off) { S.mode = 'man'; if (S.sc !== 'man') { S.sc = 'man'; } S.op = 'none'; S.hl = S.fail = null; RES = null; applyLage(); other.visible = false; SIM = HZ.start(Object.assign(COND(), { ra0: ra || 700 })); SIM.y = off === undefined ? 35 : off; SIM.h += off === undefined ? 10 : 0; ST = HZ.snap(SIM); S.play = true; go('hud'); syncUi(); }
function verdict(s) {
  const t = s.td; if (s.ph === 'ga') return { ok: true, h: 'Go-around', b: 'A go-around is always a good decision when the picture is not right.' };
  if (!t) return null; const fpm = Math.round(t.fpm / 10) * 10, x = Math.round(t.d / 10) * 10, y = Math.round(Math.abs(t.y)), onR = t.d > 0 && t.d < HZ.RWY_L && Math.abs(t.y) < 28, L = [];
  if (!onR) return { ok: false, h: 'Not on the runway', b: t.d < 0 ? `Touchdown ${-x} m before the threshold.` : `Touchdown ${y} m beside the centreline.` };
  L.push(`${fmt(x)} m past the threshold`, `${y} m from the centreline`, `${fmt(fpm)} ft/min`);
  const ok = x > 150 && x < 900 && y < 9 && fpm < 400; return { ok, h: ok ? 'Good landing' : fpm >= 700 ? 'Hard landing' : x >= 900 ? 'Too long' : x <= 150 ? 'Too short' : fpm >= 400 ? 'Firm landing' : 'Off the centreline', b: L.join(' · ') };
}

/* ---------- Werte und Ansage ---------- */
const hudTab = $('#hudTab'), callEl = $('#call');
const setOut = (id, v) => { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; };
const row = (n, a, c) => `<tr><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, sgn = (v, k) => (v < -0.049 ? '−' : v > 0.049 ? '+' : '') + Math.abs(v).toFixed(k === undefined ? 1 : k);
function hudHtml(s) {
  // Durch das HUD stehen Fahrt und Höhe schon auf dem Glas: dort nur, was die Symbole nicht als Zahl zeigen
  const onGlass = S.view === 'hud' && S.hud && !!HZ.window(S.ex, S.ey);
  let h = onGlass ? '' : row('Speed', Math.round(s.v) + ' kt', Math.abs(s.v - HZ.VREF) > 10 && s.ph === 'app' ? 'bad' : 'ok') + row('Radio height', fmt(Math.max(0, s.ra / HZ.FT)) + ' ft') + row('Pitch angle', sgn(s.th) + '°') + row('Flight path', sgn(s.fpa) + '°'); h += row('Drift', Math.abs(s.drift) < 0.05 ? '0°' : Math.abs(s.drift).toFixed(1) + '° ' + (s.drift > 0 ? 'right' : 'left'));
  h += row('RVR', VIS.clear ? 'over 2,000 m' : fmt(S.rvr) + ' m', S.rvr < 550 ? 'bad' : 'ok');
  if (S.vis === 'evs' || S.vis === 'cvs') h += row('Sensor range', VIS.clear ? 'over 8 km' : fmt(Math.round(HZ.evsRange(S.rvr) / 50) * 50) + ' m'); return h;
}
const OPN = () => HZ.OPS[S.op];
function callOf(s) {
  if (GL) return GL.done ? { k: 'amber', s: 'Eyes back on the runway', b: `${GL.t0.toFixed(1)} s · ${Math.round(GL.m)} m flown` } : { k: 'amber', s: S.focus === 'near' && S.look < 0.1 ? 'Looking up, refocusing' : 'Eyes inside', b: `${Math.round(GL.m)} m flown` };
  if (S.mode === 'man' && RES) return { k: RES.ok ? 'green' : 'red', s: RES.h, b: RES.b };
  if (s.ph === 'ga') return { k: 'red', s: 'Go around', b: s.why || 'Go around' };
  if (s.warn && s.ph === 'app') return { k: 'red', s: 'APCH WARN', b: 'Tolerance exceeded' };
  if (s.ph === 'roll') return { k: 'green', s: 'Rollout', b: Math.round(s.v) + ' kt' };
  if (s.ph === 'to') return { k: 'blue', s: 'Take-off roll', b: Math.round(s.v) + ' kt' };
  if (s.ph === 'climb' && S.sc === 'terr') return { k: 'green', s: 'Climb', b: s.fpa > 5 ? 'FPV above the ridge' : 'Pull up' };
  if (s.ph === 'lvl' && S.sc === 'terr') return { k: 'amber', s: 'Level at 2,500 ft', b: 'FPV on the ridge' };
  if (s.ph === 'ua') return { k: 'red', s: 'Unusual attitude', b: Math.abs(s.phi) > 8 ? 'Level the wings first' : 'Now raise the nose' };
  const ft = s.ra / HZ.FT, o = OPN();
  if (s.ph === 'app' && o && s.dec) {
    const D = s.dec, nat = S.op === 'efvs';
    if (ft > o.dh + 60) return { k: 'blue', s: o.n, b: (S.op === 'cat1' || nat ? 'DA ' : 'DH ') + o.dh + ' ft · ' + fmt(Math.round(ft / 10) * 10) + ' ft' };
    if (nat && ft > 100 && D.dhOk) return ft <= 200 ? { k: 'green', s: 'EVS: lights in sight', b: 'Continue to 100 ft' } : { k: 'amber', s: 'DA 200 ft', b: 'Lights on the EVS?' };
    if (ft > (nat ? 100 : o.dh)) return { k: 'amber', s: 'DH ' + o.dh + ' ft', b: 'Looking for the lights' };
    if (D.go && ft > 40) return { k: 'green', s: nat ? '100 ft: natural vision' : 'Visual reference', b: 'Land' };
  }
  if (s.ph === 'app' && ft <= 50) return { k: 'green', s: 'Flare', b: 'Follow the cue up' };
  if (S.mode === 'man') return { k: 'blue', s: 'You fly', b: fmt(Math.round(ft / 10) * 10) + ' ft' };
  return null;
}
function updCall(s) {
  const c = callOf(s), key = c ? c.k + c.s + c.b : ''; if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Menü ---------- */
$('#symList').innerHTML = Object.entries(SYM).map(([k, v]) => `<button type="button" data-h="${k}">${v[0]}</button>`).join('');
// Szene, in der das Symbol zu sehen ist
const SHOWAT = { edge: ['ils', 200], flare: ['ils', 30], warn: ['warn', 'w'], gnd: ['to', 't12'], ra: ['ils', 400], spd: ['slow', 420], acc: ['slow', 500] };
$$('#symList button').forEach(b => b.addEventListener('click', () => { const k = b.dataset.h; if (S.hl === k) { setHl(null); return; } showSym(k); }));
function showSym(k) {
  const a = SHOWAT[k] || ['ils', 500], sm = k === 'num' ? 'pri' : 'app'; S.sym = sm; S.hud = true; S.fail = null; S.vis = 'none'; S.ex = S.ey = 0; S.optic = 'coll';
  setLage({ sc: a[0], op: 'none', rvr: 9000, tod: 'day', wy: null }); S.play = false;
  S.t = a[1] === 'w' ? Math.max(0, REC.a.findIndex(s => s.warn) * REC.dt + 0.6) : a[1] === 't12' ? 9 : tRa(a[1]); go('hud'); S.hl = k; symInfo(); syncUi();
}
function symInfo() { const e = $('#symInfo'), v = S.hl && SYM[S.hl]; setOut('#symInfo', v ? `<b>${v[0]}</b>${v[1]}` : 'Pick a symbol, or tap one in the picture.'); $$('#symList button').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === S.hl)); }
const seg = (id, get, set) => $$(id + ' button').forEach(b => { b.addEventListener('click', () => { set(b.dataset.k); syncUi(); }); (seg.l = seg.l || []).push([b, get]); });
seg('#symSeg', () => S.sym, v => { S.sym = v; }); seg('#visSeg', () => S.vis, v => { S.vis = v; S.hl = null; if (S.view !== 'hud') go('hud'); });
seg('#opticSeg', () => S.optic, v => { S.optic = v; updRays(); }); seg('#failSeg', () => S.fail || 'no', v => { S.fail = v === 'no' ? null : v; S.hl = null; });
seg('#rvrSeg', () => String(S.rvr), v => relage({ rvr: +v })); seg('#todSeg', () => S.tod, v => relage({ tod: v }));
seg('#rvrSeg2', () => String(S.rvr), v => relage({ rvr: +v })); seg('#wySeg', () => String(COND().wy), v => relage({ wy: +v })); seg('#opSeg', () => S.op, v => { S.hl = S.fail = null; S.hud = true; if (v === 'efvs') S.vis = 'evs'; if (S.view !== 'hud') go('hud'); setLage({ sc: 'ils', op: v, rvr: { cat1: 550, sa1: 400, cat2: 300, efvs: 350 }[v] }); S.t = tRa(420); S.play = true; });
seg('#ledSeg', () => S.led ? '1' : '0', v => relage({ led: v === '1' }));
function relage(o) { if (S.mode === 'man') { Object.assign(S, o); VIS.clear = S.rvr >= 5000; if (SIM) { const c = COND(); Object.assign(SIM.c, { wy: c.wy, wh: c.wh, rvr: c.rvr }); } applyLage(); } else { const ra = ST ? ST.ra / HZ.FT : 500, ap = ST && ST.ph === 'app'; setLage(o); if (ap) S.t = tRa(ra); } }
const chk = (id, k, f) => $(id).addEventListener('change', e => { S[k] = e.target.checked; if (f) f(); syncUi(); });
chk('#hudBtn', 'hud'); chk('#svsBtn', 'pfdSvs', () => { if (S.pfdSvs) go('down'); }); chk('#atBtn', 'at'); chk('#lblBtn', 'labels');
$('#exSl').addEventListener('input', e => { S.ex = e.target.value / 100; updRays(); syncUi(); }); $('#eySl').addEventListener('input', e => { S.ey = e.target.value / 100; updRays(); syncUi(); }); $('#brSl').addEventListener('input', e => { S.bright = +e.target.value; changed(); });
$('#exMid').addEventListener('click', () => { S.ex = S.ey = 0; updRays(); syncUi(); });
$('#fly700').addEventListener('click', () => flyStart(700)); $('#fly300').addEventListener('click', () => flyStart(300, 0));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (S.mode === 'rec' && !S.play && S.t >= REC.end - 0.05) S.t = 0; if (S.mode === 'man' && RES && !S.play) { flyStart(700); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (S.mode === 'man') { flyStart(700); return; } S.t = 0; GL = null; S.play = true; syncUi(); });
tSl.addEventListener('input', () => { S.play = false; GL = null; S.t = +tSl.value; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  (seg.l || []).forEach(([b, g]) => b.setAttribute('aria-pressed', b.dataset.k === g())); $('#hudBtn').checked = S.hud; $('#svsBtn').checked = S.pfdSvs; $('#atBtn').checked = S.at; $('#lblBtn').checked = S.labels;
  $('#exSl').value = Math.round(S.ex * 100); $('#eySl').value = Math.round(S.ey * 100); setOut('#exOut', Math.abs(S.ex) < 0.005 ? 'centre' : Math.abs(Math.round(S.ex * 100)) + ' cm ' + (S.ex > 0 ? 'right' : 'left')); setOut('#eyOut', Math.abs(S.ey) < 0.005 ? 'centre' : Math.abs(Math.round(S.ey * 100)) + ' cm ' + (S.ey > 0 ? 'up' : 'down'));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  stickEl.hidden = S.mode !== 'man'; tSl.disabled = S.mode === 'man'; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); setOut('#hudT', S.mode === 'man' ? 'You fly' : HZ.SCEN[S.sc].n); symInfo();
  setOut('#visCap', { none: 'Only the symbols. The outside world is what your eyes see.', evs: 'Infrared camera in the nose: a live picture of heat. It sees warm lamps and the runway through thin fog.', svs: 'Computer picture from the terrain database and the aircraft position. It looks the same in any weather and does not know what is really there.', cvs: 'Combined: synthetic terrain with the live infrared picture on top.' }[S.vis]);
  setOut('#flyRes', RES ? `<b>${RES.h}.</b> ${RES.b}` : 'Put the flight path vector (circle with wings) around the filled guidance cue and keep it there. In the flare follow the + upwards.');
  if (typeof LES !== 'undefined' && LES) LES.refresh(); changed();
}
let uiDirty = true; function changed() { uiDirty = true; dirty = true; }

/* ---------- Beschriftungen ---------- */
const symAt = k => () => { const p = SPOS[k]; if (!p || S.view !== 'hud') return null; const q = [p[0] / symDpr, p[1] / symDpr]; return q[0] < 4 || q[1] < 4 || q[0] > stage.clientWidth - 4 || q[1] > stage.clientHeight - 4 ? null : q; };
const LNAME = { hor: 'Horizon line', bore: 'Boresight', fpv: 'Flight path vector', cue: 'Guidance cue', acc: 'Acceleration caret', spd: 'Speed error tape', gsl: 'Glide path reference line', edge: 'Runway edge lines', dev: 'ILS deviation', flare: 'Flare cue', gnd: 'Ground roll guidance', warn: 'Approach warning' };
// Versatz der Schilder in Punkten, damit sie das Symbol nicht verdecken; eine feine Linie führt zum Symbol
const LOFF = { warn: [10, -24], hor: [-10, -14], fpv: [84, -26], cue: [-86, 62], acc: [-86, 44], spd: [-60, 84], edge: [92, 64], gnd: [96, 40], bore: [70, -8], flare: [84, 40], gsl: [20, 40] };
for (const k in LNAME) { const L = label(LNAME[k], '', '#ffd640', () => V(0, 0, 0), () => S.view === 'hud' && (S.hl ? S.hl === k : !!L_on[k]), 2); L.scr = symAt(k); L.off = LOFF[k]; }
{ const L = label('Aircraft', '', '#ff8a5c', () => V(0, 0, 0), () => S.view === 'hud' && other.visible && (S.vis === 'evs' || S.vis === 'cvs' || VIS.clear) && ST.ph === 'app' && ST.ra / HZ.FT < 330, 1); L.off = [104, 34]; L.scr = () => { _v.copy(other.position).project(camera); return [(_v.x + 1) / 2 * stage.clientWidth + 8, (1 - _v.y) / 2 * stage.clientHeight]; }; }
const L_on = {};                                          // welche Symbole die Lektion beschriftet
const cabL = (t, c, get, show) => { const L = label(t, '', c, get, () => S.view === 'optics' && (!show || show()), 2); L.cam = () => cabCam; return L; };
cabL('Projector', '#8fa3bd', () => APER.clone().add(V(-0.12, 0.1, 0))); cabL('Combiner', '#43ff86', () => COMB.c.clone().addScaledVector(COMB.u, -COMB.h / 2)); cabL('Eyebox', '#ffd640', () => EYE.clone().add(V(0.0, -0.03, 0.05)));
for (const [n, c, k, y] of [['Aircraft axis', '#ffb020', 'axis', -14], ['Flight path', '#1fd866', 'path', 56], ['Horizon', '#8fa3bd', 'hor', 21]]) {   // drei Pfeilspitzen dicht beieinander: Schilder links daneben, untereinander
  const L = label(n, '', c, () => VE[k], () => S.view === 'side', k === 'hor' ? 3 : 1); L.off = [k === 'hor' ? -62 : -20, y];
  L.scr = () => { _v.copy(VE[k]).project(camera); return [(_v.x + 1) / 2 * stage.clientWidth, (1 - _v.y) / 2 * stage.clientHeight]; };
}
label('Flight path meets the ground', '', '#1fd866', () => VE.aim, () => S.view === 'chase' && VE.hit, 2);

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = cabCam.aspect = w / h; camera.updateProjectionMatrix(); cabCam.updateProjectionMatrix();
  symDpr = Math.min(LOWGPU ? 2 : 2, devicePixelRatio || 1); symC.width = Math.round(w * symDpr); symC.height = Math.round(h * symDpr); lightU.uPR.value = renderer.getPixelRatio(); changed();
}
window.addEventListener('resize', resize);

/* ---------- Ein Bild ---------- */
let lastUi = 0, lastPfd = 0;
function advance(dt) {
  if (S.play) {
    if (S.mode === 'man' && SIM) { const u = input(dt); for (let k = Math.max(1, Math.round(dt / 0.02)), i = 0; i < k; i++) HZ.step(SIM, dt / k, u); if (SIM.td && !RES && SIM.t > 0) { RES = verdict(SIM); syncUi(); } if (SIM.ph === 'roll' && SIM.v < 25 || SIM.ra > 1200 || SIM.d < -3400) { S.play = false; if (!RES) RES = { ok: false, h: 'Flown past the runway', b: 'Start again.' }; syncUi(); } ST = HZ.snap(SIM); }
    else { S.t = Math.min(REC.end, S.t + dt); if (S.t >= REC.end) { S.play = false; syncUi(); } }
  }
  if (S.mode === 'rec') ST = HZ.sample(REC, S.t);
  if (GL && !GL.done) { GL.t += dt; GL.m += ST.gs * dt; const t = GL.t; S.look = t < 0.5 ? t / 0.5 : t < 1.5 ? 1 : Math.max(0, 1 - (t - 1.5) / 0.5); S.focus = t > 0.3 && t < 2.7 ? 'near' : 'far'; if (t > 3) { GL.done = true; GL.t0 = 2.7; GL.m *= 2.7 / t; S.look = 0; S.focus = 'far'; } }
  else if (!GL) { const w = S.view === 'down' ? 1 : 0; S.look += (w - S.look) * Math.min(1, dt * 5); if (Math.abs(w - S.look) < 0.002) S.look = w; S.focus = S.look > 0.5 && S.view === 'down' ? 'near' : S.fnear ? 'near' : 'far'; }
}
function frame(now, dt) {
  advance(dt); if (!ST) return; const st = ST;
  U.uT.value = now / 1000; placeOwn(st); windsockTick(dt, now);
  const cabv = inCab(); own.visible = !cabv; VEC.visible = !cabv; PATH.visible = !cabv && !noIls() && S.sc !== 'to'; OPTG.visible = S.view === 'optics'; OVERHEAD.forEach(o => { o.visible = S.view !== 'optics'; }); TILLER.forEach(o => { o.visible = S.view !== 'down' && !(GL && S.look > 0.1); }); COMB.glass.visible = true;
  if (cabv) { camCab(); worldFromCab(); } else { camOut(st); updVectors(st); }
  const fov = (cabv ? cabCam : camera).fov, pk = 2 * Math.tan(fov * DEG / 2) / Math.max(1, stage.clientHeight); lineMats.forEach(m => { m.uniforms.uPx.value = pk; });
  /* Aussen: liegt die Kamera im Nebel, wird er dünner gezeichnet, damit man das Flugzeug sieht. Aus dem Cockpit gilt die gemessene Sicht. */
  let kV = 1; if (!cabv && !VIS.clear) kV = Math.min(1, (S.view === 'side' ? 0.9 : 1.1) / (VIS.sigma * (S.view === 'side' ? 0.35 : 1.1)));
  U.uObsS.value = VIS.sigma * kV; U.uLowS.value = VIS.sigma * kV; lightU.uLtTau.value = VIS.clear ? 30 : 4.5;
  if (DECK) { const v = !VIS.clear && camera.position.y > DECK.top - 0.001; for (const m of DECK.slices) m.visible = v; } sortSlices();
  const eyeV = S.view === 'hud' || S.view === 'down', wantV = S.vis !== 'none' && S.hud && eyeV && S.look < 0.6 && S.optic === 'coll' && !!HZ.window(S.ex, S.ey);
  RWYM.visible = true;
  if (wantV) {
    if (S.vis !== 'svs') { rtE = sized(rtE, LOWGPU ? 0.45 : 0.6); pass(1, rtE, camera); }
    if (S.vis !== 'evs') { rtS = sized(rtS, LOWGPU ? 0.45 : 0.6); pass(2, rtS, camera, { haz: false }); }
    combU.tEvs.value = (S.vis === 'svs' ? rtS : rtE).texture; combU.tSvs.value = rtS ? rtS.texture : null; combU.uRes.value.set(renderer.domElement.width, renderer.domElement.height);
  }
  combU.uVis.value = wantV ? { evs: 1, svs: 2, cvs: 3 }[S.vis] : 0; combU.uBr.value = Math.max(0.8, S.bright); combU.uTr.value = VIS.night > 0.5 ? 0.88 : 0.66;
  if (S.pfdSvs && cabv && S.look > 0.02) {
    if (!rtP) rtP = RT(740, 540, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); pfdCam.position.copy(own.position); pfdCam.quaternion.copy(own.quaternion).multiply(PFQ); pfdCam.updateMatrixWorld(true); pass(2, rtP, pfdCam, { haz: noIls() }); pfdU.tS.value = rtP.texture; pfdU.uS.value = 1;
  } else pfdU.uS.value = 0;
  if (cabv && now - lastPfd > 90) { lastPfd = now; drawPFD(st); drawND(st); drawEng(st); }
  renderer.clear();
  if (S.focus === 'near' && cabv) drawBlurred(); else renderer.render(scene, camera);
  if (cabv) { renderer.clearDepth(); renderer.render(cabScene, cabCam); }
  drawSym(st, now); symC.style.filter = S.optic === 'paint' && S.focus === 'far' ? 'blur(1.6px)' : S.focus === 'near' && S.optic === 'coll' ? 'blur(2px)' : 'none';
  updLabels(); updCall(st);
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const h = hudHtml(st); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } setOut('#tOut', (S.mode === 'man' ? SIM ? SIM.t : 0 : S.t).toFixed(0) + ' s'); if (document.activeElement !== tSl || S.play) tSl.value = S.t; }
}
// Kamera für das synthetische Bild im PFD: Blick entlang der Längsachse; Mitte der Fluglageanzeige in der Bildmitte, 11 px je Grad
const pfdCam = new T.PerspectiveCamera(2 * Math.atan(270 / (11 / DEG)) / DEG, 740 / 540, 0.003, 400), PFQ = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0));

/* ---------- Los ---------- */
buildLessons();
setLage({}); resize(); go('hud');
S.t = tRa(480); S.play = true;
Rahmen.init({ onTab: () => { syncUi(); }, onLayout: resize });
$('#specs').innerHTML = [['Picture size (737 HGS)', '32° × 26°'], ['Combiner to eye', 'about 30 cm'], ['Glide path line', '3° below the horizon'], ['Runway edge lines', '300 to 60 ft'], ['CAT I', 'DA 200 ft · RVR 550 m'], ['SA CAT I (with HUD)', 'DH 150 ft · RVR 400 m'], ['CAT II', 'DH 100 ft · RVR 300 m'], ['EFVS: 550 m becomes', 'RVR 350 m'], ['EFVS: natural vision by', '100 ft'], ['SVS', 'no credit, awareness only']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
syncUi(); setTimeout(() => $('#hint').classList.add('gone'), 6000);
let last = 0; function tick(now) { requestAnimationFrame(tick); if (window.HUDX_STOP || document.hidden) { last = now; return; } const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }
requestAnimationFrame(t => { last = t; tick(t); });
