// Start: Beschriftungen, Ansichten, Anzeigen, Bedienung, Grösse, Bildschleife.
const mapOn = () => S.mode === 'map' && !(S.quiz && !QZ.answered), visOn = () => S.mode === 'vis' && !(S.quiz && !QZ.answered);

/* ---------- Beschriftungen ---------- */
const allV = () => S.view === 'all' || S.view === 'regions';
const REGN = { mA: ['Arctic maritime', 'mA'], mP: ['Polar maritime', 'mP'], cP: ['Polar continental', 'cP'], mT: ['Tropical maritime', 'mT'], cT: ['Tropical continental', 'cT'] };
for (const k in REGN) { const o = label(REGN[k][0], REGN[k][1], AM.MASS[k].c, () => { const p = TRKS[k][0].v.clone(); p.y = groundY(TRKS[k][0].x, TRKS[k][0].n) + 1; if (k === 'mP') p.x += 3; return p; }, () => mapOn() && allV(), 1); o.d.setAttribute('data-ar-keep', ''); }
label('Returning', 'polar maritime', AM.MASS.rP.c, () => pos3('rP', 0.42), () => mapOn() && S.view === 'all', 2).d.setAttribute('data-ar-keep', '');
const lbC = label('Air column', '', '#d6246e', () => V(COL.position.x, CH * YK + 1, COL.position.z), () => mapOn() && !allV(), 0); lbC.d.setAttribute('data-ar-keep', '');
label('Zürich', '', '#0b2350', () => V(zP.x, 9.3, zP.z), () => mapOn() && S.view !== 'follow', 1);
const lbS = label('Source', '', '#5a6b80', () => { const p = pos3(S.mass, 0); p.y += 1; return p; }, () => mapOn() && !allV() && S.u > 0.12 && S.view !== 'follow', 2);
const lb0 = label('0 °C level', 'dashed line', '#1d6fe0', () => { const s = AM.col(S.mass, S.mon, 0.55); let z = 0; for (let i = 0; i < AM.NZ; i++) if (s.T[i] < 0) { z = AM.Z[i]; break; } return pos3(S.mass, 0.55, z); }, () => mapOn() && S.view === 'cut' && AM.col(S.mass, S.mon, 0.55).T[0] > 0, 3);
BOARDS.forEach(m => { const o = label(m.userData.km + ' km', '', '#0b2350', () => m.position.clone().setY(m.position.y - m.scale.x * 0.62), () => visOn() && S.view === 'boards', 1); o.d.setAttribute('data-ar-keep', ''); o.d.style.transform = 'translate(-50%,4px)'; m.userData.lb = o; });
label('Alps', '60 km away', '#64748b', () => V(2500, 3300, -58000), () => visOn() && ['side', 'cruise', 'tower'].includes(S.view) && !S.cmp && extOf(S.cause, true) < 0.13, 3);
label('Lake', '', '#1d6fe0', () => V(250, 20, 7400), () => visOn() && S.view === 'sector', 4);
const lbR = label('Runway', '', '#d6246e', () => V(S.view === 'over' ? 1250 : 1250, 30, 0), () => visOn() && !!OWN.visible && S.view !== 'sun', 1); lbR.d.setAttribute('data-ar-keep', '');
label('Observer', '', '#0b2350', () => V(OBS.x, 340, OBS.z), () => visOn() && S.view === 'sector', 1);
for (const k of [5, 10]) label(k + ' km', '', '#5a6b80', () => V(OBS.x + k * 707, 340, OBS.z - k * 707), () => visOn() && S.view === 'sector', 2).d.setAttribute('data-ar-keep', '');
const pct = c => c < 0.01 ? 'under 1 %' : Math.round(c * 100) + ' %';
const runwayC = () => S.view === 'over' ? V(1250, 0, 0) : RWP;
function updTexts() {
  if (S.mode === 'map') { const s = AM.col(S.mass, S.mon, S.u); setLabel(lbC, 'Air column', degC(s.T[0]) + ', surface ' + degC(s.Ts)); setLabel(lbS, AM.MASS[S.mass].from.split(',')[0], 'source'); }
  else { BOARDS.forEach(m => { const c = Math.exp(-boardTau(m.userData.km)); setLabel(m.userData.lb, m.userData.km + ' km', c >= 0.05 ? pct(c) : 'gone'); m.userData.lb.d.style.opacity = c >= 0.05 ? 1 : 0.75; m.visible = S.view === 'boards' && (!!S.cmp || c >= 0.045); }); if (OWN.visible) { const q = sight(runwayC()); setLabel(lbR, 'Runway', q.c >= 0.05 ? pct(q.c) + ' contrast' : 'out of sight, ' + q.L.toFixed(1) + ' km'); } }
}

/* ---------- Ansichten ---------- */
const MV = {
  map: [['all', 'All tracks', 'All'], ['track', 'Track', 'Track'], ['follow', 'Air column', 'Column'], ['cut', 'Section', 'Section'], ['arrive', 'Arrival', 'Arrival']],
  vis: [['boards', 'Boards', 'Boards'], ['side', 'From above', 'Above'], ['cruise', 'In flight', 'Flight'], ['over', 'Overhead', 'Over'], ['final', 'Final', 'Final'], ['tower', 'Tower', 'Tower']],
  sec: [['sector', 'Sectors', 'Sectors'], ['tower', 'From the tower', 'Tower']],
};
const HOME = { map: 'track', vis: 'boards' };
function buildViews() { const seg = $('#camSeg'), k = S.sec ? 'sec' : S.mode; if (seg._k === k) return; seg._k = k; seg.innerHTML = MV[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.dataset.v === 'arrive') { S.play = false; S.u = 1; } go(b.dataset.v); syncUi(); lesAfter(); })); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const w = stage.clientWidth, asp = Math.max(0.45, S.mode === 'map' && !allV() && id !== 'cut' && w > 480 ? (w - 250) / stage.clientHeight : camera.aspect), f = Math.max(1, 1.45 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) });
  if (S.mode === 'map') {
    if (id === 'all' || id === 'regions') return far(V(-2, 0, 4), V(-6, 148, 118), Math.max(1, 1.5 / asp));
    if (id === 'follow') { const c = COL.position; return far(V(c.x + 1, 7.5, c.z), V(c.x + 10, 17, c.z + 44), Math.max(stage.clientHeight < 420 ? 1.4 : 1.12, 1.15 / asp)); }
    if (id === 'arrive') return far(V(zP.x - 3, 5, zP.z), V(zP.x - 26, 24, zP.z + 46), Math.max(stage.clientHeight < 420 ? 1.35 : 1.1, 1.2 / asp));
    const P = TRKS[S.mass], bx = new T.Box3(); P.forEach(p => bx.expandByPoint(p.v)); const c = bx.getCenter(V(0, 0, 0)), s = bx.getSize(V(0, 0, 0)), A = P[0].v, B = P[NP].v, d = B.clone().sub(A).setY(0), L = d.length(); d.normalize();
    if (id === 'cut') { const n = V(-d.z, 0, d.x); if (n.z < 0) n.negate(); if (Math.abs(n.z) < 0.35) n.copy(V(d.z > 0 ? -1 : 1, 0, 0).multiplyScalar(d.z > 0 ? 1 : 1)); if (S.mass === 'cT') n.set(1, 0, 0.15); if (S.mass === 'mA') n.set(-1, 0, 0.1); n.normalize(); const t = c.clone().setY(9), D = (L * 0.5 + 8) / (Math.tan(17 * DEG) * asp); return { t, p: t.clone().addScaledVector(n, D * 0.96).setY(9 + D * 0.26) }; }
    const t = V(c.x, 3, c.z + 3), R = Math.max((s.x / 2 + 11) / asp, s.z * 0.38 + 15) / Math.tan(17 * DEG); return { t, p: t.clone().add(V(-0.08, 0.72, 0.69).multiplyScalar(R)) };
  }
  const p = ownPose();
  if (p.top) { const h = 12500 / (Math.tan(17 * DEG) * Math.min(1, asp)); return { t: V(OBS.x, 0, OBS.z - 900), p: V(OBS.x, h, OBS.z - 900 - h * 0.02) }; }
  if (p.ac) { const a = p.ac.clone(), t = p.tgt || a.clone().addScaledVector(p.dir.clone().normalize(), 6000).setY(a.y - 500), u = t.clone().sub(a).normalize(), side = V(-u.z, 0, u.x).normalize(), k = Math.max(1, 1.25 / asp);
    if (id === 'over') { const e = a.clone().addScaledVector(u, -23 * k).addScaledVector(side, 5); return { t: e.clone().add(t.clone().sub(e).normalize().multiplyScalar(30)), p: e }; }
    const e = a.clone().addScaledVector(u, -21 * k).addScaledVector(side, id === 'final' || id === 'short' ? 3.2 : 6.5).add(V(0, 3.4, 0)); return { t: e.clone().add(t.clone().add(V(0, id === 'cruise' || id === 'sun' ? 250 : 0, 0)).sub(e).normalize().multiplyScalar(30)), p: e }; }
  const e = p.eye, d = p.look.clone().sub(e).normalize(); if (id === 'boards' && asp < 1) d.y += 0.0; return { t: e.clone().addScaledVector(d, 30), p: e };
}
let tw = null;
const FOV = id => S.mode === 'map' ? 34 : { boards: Math.max(38, 2 * Math.atan(Math.tan(20.5 * DEG) / Math.max(0.4, camera.aspect)) / DEG), tower: 46, side: 42, over: 40, final: 34, short: 38, cruise: 44, sun: 44, sector: 34 }[id] || 40;
function go(id, instant) {
  const m0 = go.m; go.m = S.mode; if (S.mode === 'map' && id === 'track' && S.view === 'regions') S.regions = false; S.view = id; updAll(); const c = camPose(id), up = S.mode === 'vis' && id === 'sector';
  camera.near = S.mode === 'map' ? 0.4 : 1.5; camera.far = S.mode === 'map' ? 2600 : 420000; camera.fov = FOV(id); camera.updateProjectionMatrix(); setPx();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  controls.minDistance = S.mode === 'map' ? 8 : up ? 6000 : 8; controls.maxDistance = S.mode === 'map' ? 520 : up ? 90000 : id === 'side' || id === 'boards' || id === 'tower' ? 32 : 160; controls.maxPolarAngle = S.mode === 'map' ? Math.PI * 0.49 : Math.PI * 0.97; controls.enableZoom = true; controls.enablePan = S.mode === 'map';
  if (instant || S.mode === 'vis' || m0 !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
  legend(); changed(); if (LES) LES.refresh();
}
function settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; controls.update(); } }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { updMap(); updEye(); wipe(); }
function refresh() { updAll(); legend(); updTexts(); changed(); }
function setMode(m, view) { if (S.mode !== m || S.sec || S.cmp) { const k = { mass: S.mass, mon: S.mon, u: S.u, cause: S.cause }; Object.assign(S, DEF, k, { mode: m }); setCause(S.cause); } refresh(); buildViews(); go(view || HOME[m], true); }
function wipe() { const on = S.mode === 'vis' && !!S.cmp, w = stage.clientWidth; $('#wipe').hidden = $('#sideA').hidden = $('#sideB').hidden = !on; AU.uCutX.value = on ? S.split * w * renderer.getPixelRatio() : 1e6; if (!on) return; $('#wipe').style.left = S.split * 100 + '%'; const t = (k, own) => `${CAUSE[k].n}<small>${kmS(3 / extOf(k, own))}</small>`; setOut('#sideA', t(S.cause, true)); setOut('#sideB', t(S.cmp)); $('#sideA').style.left = S.split * 50 + '%'; $('#sideB').style.left = 50 + S.split * 50 + '%'; $('#sideA').hidden = S.split < 0.18; $('#sideB').hidden = S.split > 0.82; }
function legend() {
  const el = $('#legend'); let h = ''; if (S.mode === 'map') h = S.view === 'all' || S.view === 'regions' ? '' : `<span class="tb">−40° <i style="background:linear-gradient(90deg,${[-40, -25, -10, 0, 10, 20, 35].map(t => '#' + tCol(t).getHexString()).join(',')})"></i> +35 °C</span>`; else if (S.view === 'sector') h = '<span><i class="bx" style="--c:#16a34a;opacity:1"></i>5 km or more</span><span><i class="bx" style="--c:#f2a516;opacity:1"></i>1.5 to 5 km</span><span><i class="bx" style="--c:#e0364b;opacity:1"></i>below 1.5 km</span>';
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts, Ansage oben links ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const wx = s => AM.KIND[s.kind] + (s.kind === 'cb' || s.kind === 'tcu' || s.kind === 'cu' ? ', top ' + ftK(s.top) : '');
let hudKey = '';
function hud() {
  let t = '', h = '', c = ''; const hid = S.quiz && !QZ.answered, cvs = $('#hudCv'); let snd = false;
  if (S.mode === 'map' && !allV() && !hid) { const s = AM.col(S.mass, S.mon, S.u), m = AM.MASS[S.mass]; t = m.n; h = row('On the way', Math.round(S.u * m.hours) + ' of ' + Math.round(m.hours) + ' h') + row('Air / surface', degC(s.T[0]) + ' / ' + degC(s.Ts)) + row('Clouds', wx(s)) + row('Visibility', kmS(s.vis) + (s.pcp > 0.4 ? ', less in showers' : '')); snd = true; }
  else if (S.mode === 'vis' && !hid) {
    if (S.sec) { const p = AM.prevailing(SECT[S.sec].v); t = 'Visibility in the METAR'; h = row('Prevailing', p.p === 9999 ? '10 km or more' : fmt(p.p) + ' m') + row('Lowest', fmt(p.m === 9999 ? 10000 : p.m) + ' m, ' + p.dir) + row('Report', p.txt); }
    else if (!S.cmp) { const b = extOf(S.cause, true), v = 3 / b; t = S.cause === 'mist' && S.rh < 95 ? 'Humid haze' : CAUSE[S.cause].n; h = row('Visibility', kmS(v), v <= 1.5 ? 'bad' : '') + (S.visSet ? '' : row('Humidity', S.rh + ' %')) + (CAUSE[S.cause].R ? row('Rate', S.rate + ' mm/h') : row('Top of layer', ftK(S.zi / 1000))); if (OWN.visible) { const q = sight(runwayC()); if (S.view !== 'sun') h += row('To the runway', q.L.toFixed(1) + ' km, ' + (q.c >= 0.05 ? 'visible' : 'not visible'), q.c >= 0.05 ? '' : 'bad'); } } }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', c); $('#hud').classList.toggle('empty', !h); cvs.hidden = !snd || S.hc === 'sound' || S.view === 'cut'; if (snd && !cvs.hidden) { const k = [S.mass, S.mon, S.u.toFixed(2), isDark()].join(); if (hudKey !== k) { hudKey = k; drawSound(cvs); } }
}
const callEl = $('#call');
function call() {
  let k = null; const hid = S.quiz && !QZ.answered; if (S.mode === 'map' && !allV() && !hid) { const s = AM.col(S.mass, S.mon, S.u), st = s.lapse > 8 ? 'unstable' : s.lapse > 6 ? 'conditionally unstable' : 'stable'; k = s.dT > -0.5 ? { c: { unstable: 'red', stable: 'blue' }[st] || 'amber', s: s.dT > 0.5 ? 'Heated from below' : 'Air and surface equal', b: st === 'conditionally unstable' ? 'Conditionally unstable' : 'Lowest 5,000 ft ' + st } : { c: 'blue', s: 'Cooled from below', b: 'Lowest layer ' + (s.T[5] > s.T[0] - 1 ? 'very stable' : 'stable') }; }
  else if (S.mode === 'vis' && !hid && !S.cmp && !S.sec) { const v = 3 / extOf(S.cause, true), cd = CAUSE[S.cause].R ? { rain: 'RA', snow: 'SN', drizzle: 'DZ' }[S.cause] : S.visSet ? '' : AM.code(v, S.rh / 100, S.cause); k = { c: v > 5 ? 'green' : v > 1.5 ? 'amber' : 'red', s: 'Visibility ' + kmS(v), b: cd ? cd + ', ' + { BR: 'mist', FG: 'fog', HZ: 'haze', DU: 'dust', FU: 'smoke', RA: 'rain', SN: 'snow', DZ: 'drizzle' }[cd] : v > 5 ? 'Nothing to report' : 'Haze' }; }
  const key = k ? k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.c : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Menü ---------- */
const r2 = (a, b, c) => `<tr><td>${a}</td><td>${b}</td>${c === undefined ? '' : `<td>${c}</td>`}</tr>`; let panKey = '';
function drawPanels(now) {
  if (now - lastPanel < 250) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = JSON.stringify([S, isDark(), $('.ar-tab[aria-selected=true]').dataset.tab], (k, v) => k === 'quiz' ? undefined : v) + (S.sec ? SECT[S.sec].v.join() : ''); if (key === panKey) return; panKey = key;
  if (vis('journey')) { drawTrack($('#jTrack')); drawSound($('#jSound'), 1); const R = AM.run(S.mass, S.mon), a = R.steps[0], b = R.steps[R.n]; setOut('#jTbl', r2('', 'Source', 'Zürich') + r2('Air at the surface', degC(a.T[0]), degC(b.T[0])) + r2('Dew point', degC(a.td), degC(b.td)) + r2('At 5,000 ft', degC(a.T[15]), degC(b.T[15])) + r2('Clouds', AM.KIND[a.kind], wx(b)) + r2('Visibility', kmS(a.vis), kmS(b.vis))); }
  if (vis('sight')) { const c = CAUSE[S.cause], R = c.R; $('#rhCv').hidden = $('#rhCap').hidden = !!R; if (!R) drawRh($('#rhCv')); const v = 3 / extOf(S.cause, true), cd = AM.code(v, S.rh / 100, S.cause); $('#sRes').style.setProperty('--c', v > 5 ? 'var(--ar-good)' : v > 1.5 ? '#c98a00' : 'var(--ar-bad)'); setOut('#sRes', `<b>${kmS(v)}</b>${R ? c.n + ' at ' + S.rate + ' mm/h.' : cd ? 'Reported as ' + cd + '.' : 'Above 5 km: no haze or mist is reported.'}`);
    const L = [[1, 'Straight down'], [Math.sin(20 * DEG), '20° below the horizon'], [Math.sin(5 * DEG), '5° below the horizon']], y = S.alt * FT, b = extOf(S.cause, true); setOut('#sTbl', r2('Looking to the ground', 'Distance', 'Contrast left') + L.map(([s, n]) => { const l = y / s, q = Math.exp(-AM.tau(y, 0, l, S.zi, b, AM.B0 * 1.15)); return r2(n, (l / 1000).toFixed(1) + ' km', `<span${q < 0.05 ? ' style="color:var(--ar-bad)"' : ''}>${pct(q)}</span>`); }).join('')); }
  if (vis('observe')) { drawRose($('#roseCv')); const p = AM.prevailing(SECT[S.sec || 'lake'].v); setOut('#oRes', `<b>${p.txt}</b>Prevailing ${p.p === 9999 ? '10 km or more' : fmt(p.p) + ' m'}. ${p.show ? `The lowest value, ${fmt(p.m)} m to the ${{ N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' }[p.dir]}, is added.` : 'The lowest value is not low enough to be added.'}`); }
}

/* ---------- Bedienung ---------- */
const pickB = (id, L, k) => { $(id).innerHTML = L.map(([v, n, s, c]) => `<button type="button" data-k="${v}"${c ? ` style="--c:${c}"` : ''}>${n}${s ? `<small>${s}</small>` : ''}</button>`).join(''); $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { k(b.dataset.k); syncUi(); })); };
const need = (m, v) => { if (S.mode !== m || (m === 'vis' && S.sec)) setMode(m, v); };
pickB('#massPick', Object.values(AM.MASS).map(m => [m.k, m.n, (m.k === 'rP' ? 'mP' : m.k) + ' · ' + m.from.split(',')[0], m.c]), k => { need('map'); act('mass:' + k); });
$$('#monSeg [data-k]').forEach(b => b.addEventListener('click', () => { need('map'); act('mon:' + b.dataset.k); }));
pickB('#causePick', Object.entries(CAUSE).map(([k, c]) => [k, c.n, c.s]), k => { const cmp = S.cmp; need('vis'); act('cause:' + k); S.cmp = cmp && cmp !== k ? cmp : ''; refresh(); });
pickB('#cmpPick', [['', 'Nothing'], ['polar', 'Polar air'], ['tropical', 'Tropical air'], ['haze', 'Haze'], ['dust', 'Dust'], ['mist', 'Mist']], k => { need('vis'); act('cmp:' + (k === S.cause ? '' : k)); });
pickB('#secPick', Object.entries(SECT).map(([k, s]) => [k, s.n]), k => { if (!S.sec) toSec(); act('sec:' + k); });
function toSec() { if (S.mode !== 'vis') setMode('vis'); setCause('mist'); S.cmp = ''; S.sec = 'lake'; refresh(); buildViews(); go('sector', true); }
const SV = [400, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 15000];
$('#secSl').innerHTML = AM.DIR.map((d, i) => `<div class="slrow"><span>${d}</span><output id="svO${i}"></output></div><input type="range" id="svS${i}" min="0" max="${SV.length - 1}" step="1" aria-label="Visibility to the ${d}">`).join('');
AM.DIR.forEach((d, i) => $('#svS' + i).addEventListener('input', e => { if (!S.sec) toSec(); SECT[S.sec].v[i] = SV[+e.target.value]; refresh(); syncUi(); }));
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); refresh(); syncUi(); });
sl('#rhSl', v => { need('vis'); S.visSet = 0; S.rh = v; }); sl('#ziSl', v => { need('vis'); S.zi = v; }); sl('#rateSl', v => { need('vis'); const R = CAUSE[S.cause].R; if (R) S.rate = +(R[0] * Math.pow(R[1] / R[0], v)).toPrecision(2); }); sl('#altSl', v => { need('vis', 'cruise'); S.alt = v; if (!['cruise', 'over', 'sun'].includes(S.view)) S.view = 'cruise'; go(S.view, true); });
$('#clBtn').addEventListener('change', e => { need('map'); S.clouds = e.target.checked; if (allV()) go('track'); refresh(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode !== 'map' || allV()) return; if (!S.play && S.u >= 0.998) S.u = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.u = 0; S.play = true; if (S.view === 'follow') go('follow', true); refresh(); syncUi(); });
const tSl = $('#tSl'), moveU = v => { const o = COL.position.clone(); S.u = v; updMap(); if (S.view === 'follow' && !tw) { const d = COL.position.clone().sub(o).setY(0); camera.position.add(d); controls.target.add(d); } }; tSl.addEventListener('input', () => { S.play = false; settle(); moveU(+tSl.value); updTexts(); changed(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
{ const w = $('#wipe'); let on = false; w.addEventListener('pointerdown', e => { on = true; w.setPointerCapture(e.pointerId); e.preventDefault(); }); w.addEventListener('pointermove', e => { if (!on) return; const r = stage.getBoundingClientRect(); S.split = clamp((e.clientX - r.left) / r.width, 0.04, 0.96); wipe(); changed(); if (LES) LES.refresh(); }); w.addEventListener('pointerup', () => { on = false; }); w.addEventListener('pointercancel', () => { on = false; }); }
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#massPick', S.mode === 'map' && !allV() ? S.mass : ''); pr('#monSeg', S.mon); pr('#causePick', S.mode === 'vis' && !S.sec ? S.cause : ''); pr('#cmpPick', S.cmp); pr('#secPick', S.sec); $('#clBtn').checked = S.clouds;
  const c = CAUSE[S.cause]; $('#rhBox').hidden = $('#ziBox').hidden = !!c.R; $('#rateBox').hidden = !c.R; $('#rhSl').value = S.rh; setOut('#rhOut', S.rh + ' %'); $('#ziSl').value = S.zi; setOut('#ziOut', ftK(S.zi / 1000)); if (c.R) { $('#rateSl').value = Math.log(S.rate / c.R[0]) / Math.log(c.R[1] / c.R[0]); setOut('#rateOut', S.rate + ' mm/h'); } $('#altSl').value = S.alt; setOut('#altOut', fmt(S.alt) + ' ft');
  if (S.sec) SECT[S.sec].v.forEach((v, i) => { let b = 0; SV.forEach((x, j) => { if (Math.abs(x - v) < Math.abs(SV[b] - v)) b = j; }); $('#svS' + i).value = b; setOut('#svO' + i, v >= 10000 ? '10 km or more' : fmt(v) + ' m'); });
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); $('#timebar').hidden = S.mode !== 'map' || allV(); tSl.value = S.u; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Contrast left at the limit', '5 %'], ['Light at night', 'about 1,000 cd'], ['Mist, haze, smoke, dust', 'reported at 5,000 m or less'], ['Fog', 'below 1,000 m'], ['Lowest value added', 'below 1,500 m or below half'], ['METAR 9999', '10 km or more'], ['VMC from 10,000 ft', '8 km'], ['VMC below', '5 km'], ['Baffin Island to Zürich', fmt(Math.round(AM.MASS.mP.len / 100) * 100) + ' km'], ['Purest air', 'over 200 km']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
// Karte: Bildmitte links neben die Wertetafel rücken
function shiftView() { const w = stage.clientWidth, h = stage.clientHeight; if (S.mode === 'map' && !allV() && S.view !== 'cut' && w > 480) camera.setViewOffset(w, h, 125, 0, w, h); else camera.clearViewOffset(); }
function setPx() { shiftView(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); volSize(); wipe(); if (Math.abs(a0 - camera.aspect) > 0.05 && LES) go(S.view, true); changed();
}
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); hudKey = panKey = ''; refresh(); lesAfter(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);
texLoad.push(() => { if (LES) refresh(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, slow = 0;
function frame(now, dt) {
  clock.value += dt;
  if (S.play && S.mode === 'map') { const v = Math.min(1, S.u + dt / 22); moveU(v); if (v >= 1) { S.play = false; syncUi(); } uiDirty = true; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (S.mode === 'map') { if (COL.visible) moveDots(dt); if (volQuad.visible) drawVol(); } else if (PROP && OWN.visible) PROP.rotation.x += dt * 40;
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; updTexts(); hud(); call(); if (S.mode === 'map') { setOut('#tOut', Math.round(S.u * AM.MASS[S.mass].hours) + ' h'); if (document.activeElement !== tSl) tSl.value = S.u; } if (LES && LES.current >= 0) lesAfter(); }
  drawPanels(now); renderer.render(S.mode === 'map' ? scene : eye, camera); updLabels(); dirty = false;
}
function tick(now) {
  requestAnimationFrame(tick); const raw = (now - last) / 1000, dt = clamp(raw, 0, 0.1); last = now; if (S.halt || window.AIRM_STOP) return;
  if (volQuad.visible && S.mode === 'map' && raw > 0.045 && raw < 1) slow++; else if (slow > 0) slow -= 0.5; if (slow > 40 && volScale > 0.25) { volScale *= 0.75; slow = 0; volSize(); }   // langsame Geräte: Wolken gröber
  frame(now, dt);
}

/* ---------- Los ---------- */
buildLessons(); buildInfo(); applyTheme(); let booted = false;
Rahmen.init({ onTab: n => { if (booted) { if (n !== 'practice' && S.quiz) quizOff(); if (n === 'practice') newQuestion(); else if (n === 'journey') { if (S.mode !== 'map') setMode('map'); else if (allV()) go('track'); } else if (n === 'sight') need('vis'); else if (n === 'observe' && !S.sec) toSec(); } syncUi(); changed(); }, onLayout: resize });
resize(); refresh(); buildViews(); go('all', true); syncUi(); showScore(); booted = true;
setTimeout(photos, 1500);                                               // Luftbilder schon holen, solange die Karte zu sehen ist
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
