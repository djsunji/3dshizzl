// Start: Beschriftungen, Ansichten, Antippen, Anzeigen, Bedienung, Grösse, Bildschleife.
const phone = () => matchMedia('(max-width:820px)').matches, hid = () => !!S.quiz && !QZ.answered, live = f => { const d = SW.at(f, S.t); return [d[0], d[1]]; };

/* ---------- Beschriftungen ---------- */
const kA = s => s.replace('FL000', 'SFC'), lvT = f => kA(`FL${SW.fl3(f.base)}–${SW.fl3(f.top)}`), upY = fl => YF(fl) * S.lift;
const NAME = f => f.k === 'cb' ? f.cov + (f.emb ? ' EMBD' : '') + ' CB' : f.k === 'turb' ? f.sev + ' TURB' : f.k === 'ice' ? (f.fz ? 'SEV ICE (FZRA)' : f.sev + ' ICE') : f.k === 'mtw' ? 'SEV MTW' : f.k === 'ash' ? 'Volcanic ash' : f.k === 'sand' ? 'Sandstorm' : f.k === 'st' ? { BR: 'Mist', FG: 'Fog', DZ: 'Drizzle' }[f.wx] : f.k === 'wind' ? 'Strong wind' : 'Mountains in cloud';
for (const s in SW.SCN) for (const f of SW.SCN[s].F) {
  if (f.k === 'cld') continue; const own = () => S.scn === s && S.lift > 0.5 && !hid() && (S.mode === 'chart' ? S.view !== 'jet' || f.k === 'jet' : S.mode === 'route');
  if (f.k === 'jet') { let i = 0; f.P.forEach((p, j) => { if (p[2] > f.P[i][2] + 0.5) i = j; }); const at = () => { const d = live(f), p = f.P[i]; return V(X3(p[0] + d[0]), upY(p[3] + 25), Z3(p[1] + d[1])); }; label('Jet ' + f.max + ' kt', 'core FL' + Math.round(f.P[i][3] / 10) * 10, '#f08a24', at, () => own() && S.jet && (S.mode === 'chart' ? !S.sel || S.sel === f.id : S.view !== 'air'), 1); continue; }
  const c = f.id === 'd4' ? [f.c[0], f.c[1] - 120] : f.c; label(NAME(f), ['st', 'wind', 'mt'].includes(f.k) ? (f.k === 'st' ? fmt(f.vis) + ' m' : f.k === 'wind' ? f.kt + ' kt' : '') : lvT(f), colOf(f), () => { const d = live(f); return V(X3(c[0] + d[0]), upY(f.top) + 0.4, Z3(c[1] + d[1])); }, () => own() && (S.mode === 'route' ? S.view !== 'air' && FLY && FLY.near.some(h => h.f === f) : S.sel ? S.sel === f.id : showOf(f) > 0.4), 2);
}
for (const s in SW.SCN) for (const p of SW.SCN[s].spots) label({ tc: 'MARLA', va: 'Etna', ss: 'Sandstorm' }[p.k], { tc: 'tropical cyclone', va: 'eruption', ss: 'up to FL120' }[p.k], { tc: '#d6246e', va: HCOL.ash, ss: HCOL.sand }[p.k], () => { const d = live(p); return V(X3(p.xy[0] + d[0]), p.k === 'tc' ? upY(480) : p.k === 'ss' ? upY(120) : upY(250), Z3(p.xy[1] + d[1])); }, () => S.mode === 'chart' && S.scn === s && S.lift > 0.5 && !hid() && (S.sel ? S.sel === p.id : p.k !== 'ss' || S.chart !== 'swh') && S.view !== 'jet', p.k === 'tc' ? 1 : 3);
for (const [rx, rz] of RP) RFL.forEach(v => { const o = label('FL' + v, '', '#5a6b80', () => V(rx, upY(v), rz), () => S.lift > 0.5 && !hid() && S.view !== 'air' && S.view !== 'chart', 6); o.d.classList.add('ax'); o.d.setAttribute('data-ar-keep', ''); });
const lbSg = label('Area', '', HCOL.sig, () => { const m = sigOf(), P = m ? SW.msgPoly(m, clamp(S.t, m.a, m.b)) : [[0, 0]], c = SW.mid(P); return V(X3(c[0]), upY(m && m.lv ? m.lv[1] : 40) + 0.4, Z3(c[1])); }, () => S.mode === 'sigmet' && SIGB.on && !hid(), 0); lbSg.d.setAttribute('data-ar-keep', '');
const lbFr = label('FIR', '', '#1d6fe0', () => { const F = SW.FIR[(sigOf() || SW.MSG[0]).fir]; let b = F.P[0]; for (const p of F.P) if (p[0] + p[1] * 0.4 > b[0] + b[1] * 0.4) b = p; return V(X3(b[0]), 0.3, Z3(b[1])); }, () => S.mode === 'sigmet' && !!sigOf() && !hid() && S.lift > 0.5, 3);
for (const e of [0, 1]) { const o = label('', '', '#0f9d58', () => { const p = FLY.r.P[e ? SW.NS : 0]; return V(X3(p[0]), 0.4, Z3(p[1])); }, () => S.mode === 'route' && !!FLY && S.view !== 'air', 1); o.ap = e; }
const lbPl = label('A321neo', '', '#d6246e', () => PLG.position.clone().add(V(0, S.view === 'air' ? 1.6 : 2, 0)), () => S.mode === 'route' && PLG.visible, 0); lbPl.d.setAttribute('data-ar-keep', '');
function updTexts() {
  if (S.mode === 'sigmet') { const m = sigOf(); if (m) { setLabel(lbSg, m.ph || '', m.lv ? (m.lv[0] === 'TOP' ? 'top FL' + SW.fl3(m.lv[1]) : (m.lv[0] ? 'FL' + SW.fl3(m.lv[0]) : 'SFC') + '–' + SW.fl3(m.lv[1])) : ''); setLabel(lbFr, m.fir, SW.FIR[m.fir].n.replace(/ (FIR|OCEANIC).*/, '').toLowerCase().replace(/(^|\s)\w/g, q => q.toUpperCase())); } }
  if (S.mode === 'route' && FLY) { for (const o of LB) if (o.ap !== undefined) setLabel(o, SW.AP[o.ap ? FLY.r.b : FLY.r.a][0], ''); const i = idxAt(S.t), a = Math.min(SW.NS - 1, Math.floor(i)); setLabel(lbPl, 'FL' + Math.round(lerp(FLY.K[a], FLY.K[a + 1], i - a)), 'A321neo'); }
}

/* ---------- Ansichten ---------- */
const MV = {
  chart: [['chart', 'Flat chart', 'Chart'], ['sky', '3D sky', 'Sky'], ['side', 'From the side', 'Side'], ['spot', 'Selected', 'Select']],
  sigmet: [['chart', 'Map', 'Map'], ['sky', '3D sky', 'Sky'], ['spot', 'Area', 'Area']],
  route: [['sky', '3D sky', 'Sky'], ['chart', 'Map', 'Map'], ['side', 'From the side', 'Side'], ['air', 'Behind the aircraft', 'Aircraft']],
};
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); }
const ext = P => { const xs = P.map(p => p[0]), ns = P.map(p => p[1]); return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ns) - Math.min(...ns)) / UK; };
// Ziel der Ansicht «spot»: Mitte, Höhe und Grösse des gewählten Gebiets
function aim() {
  if (S.mode === 'sigmet') { const m = sigOf(); if (!m) return null; const P = SW.msgPoly(m, clamp(S.t, m.a, m.b)), c = SW.mid(P), h = m.lv ? YF(m.lv[1]) : 1.5; return { c: V(X3(c[0]), h * 0.45, Z3(c[1])), r: Math.max(ext(P), h * 1.3, 12) }; }
  const f = SW.SCN[S.scn].by[S.sel]; if (!f) return null; const d = live(f);
  if (f.xy) { const h = f.k === 'tc' ? YF(300) : YF(140); return { c: V(X3(f.xy[0] + d[0]) + (f.k === 'va' ? 6 : 0), h * 0.5, Z3(f.xy[1] + d[1]) + (f.k === 'va' ? 3 : 0)), r: f.k === 'tc' ? 34 : 24 }; }
  if (f.k === 'jet') { let i = 0; f.P.forEach((p, j) => { if (p[2] > f.P[i][2] + 0.5) i = j; }); const p = f.P[i]; return { c: V(X3(p[0] + d[0]), YF(p[3]), Z3(p[1] + d[1])), r: 40 }; }
  return { c: V(X3(f.c[0] + d[0]), YF((f.base + f.top) / 2) * 0.9, Z3(f.c[1] + d[1])), r: clamp(ext(f.P) * 0.85, 16, 52) };
}
function camPose(id) {
  const asp = Math.max(0.45, camera.aspect), f = Math.max(1, 1.42 / asp), tn = Math.tan(camera.fov * DEG / 2), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) });
  if (id === 'chart') { const d = Math.max(81 / tn, 101 / (tn * asp)) * 1.03, sh = phone() ? 0 : Math.max(0, 81 - 101 / asp) * 0; return { t: V(0, 0, sh + 0.4), p: V(0, d, sh + 1) }; }
  if (id === 'air' && S.mode === 'route') { const d = V(1, 0, 0).applyQuaternion(PLG.quaternion), p = PLG.position.clone(); return { t: p.clone().addScaledVector(d, 7), p: p.clone().addScaledVector(d, -15 * Math.max(1, 1.1 / asp)).add(V(-d.z * -4.5, 5, d.x * -4.5)) }; }
  if (id === 'jet') { const F = SW.SCN[S.scn].by[S.sel] && SW.SCN[S.scn].by[S.sel].k === 'jet' ? SW.SCN[S.scn].by[S.sel] : SW.SCN[S.scn].F.find(q => q.k === 'jet'), dd = live(F); let i = 0; F.P.forEach((p, j) => { if (p[2] > F.P[i][2] + 0.5) i = j; }); const a = F.P[Math.max(0, i - 6)], p = F.P[i], b = F.P[Math.min(F.P.length - 1, i + 6)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = V((b[0] - a[0]) / l, 0, -(b[1] - a[1]) / l), c = V(X3(p[0] + dd[0]), YF(p[3]) - 1, Z3(p[1] + dd[1])); return far(c, c.clone().addScaledVector(u, -36).add(V(-u.z, 0, u.x).multiplyScalar(26)).add(V(0, 13, 0)), Math.max(1, 1.2 / asp)); }
  if (id === 'spot') { const a = aim(); if (a) return far(a.c, a.c.clone().add(V(-0.4, 0.78, 1.75).multiplyScalar(a.r)), Math.max(1, 1.45 / asp)); }
  if (S.mode === 'sigmet') { const a = aim(); if (a) return far(a.c, a.c.clone().add(V(-0.35, 0.95, 1.5).multiplyScalar(Math.max(58, a.r * 1.5))), Math.max(1, 1.3 / asp)); }
  if (S.mode === 'route' && FLY) { const P = FLY.r.P, a = P[0], b = P[SW.NS], c = V(X3((a[0] + b[0]) / 2), 5, Z3((a[1] + b[1]) / 2)), L = Math.max(34, Math.hypot(a[0] - b[0], a[1] - b[1]) / UK); let u = V((b[0] - a[0]) / UK / L, 0, -(b[1] - a[1]) / UK / L), s = V(-u.z, 0, u.x); if (s.z < 0) s.negate(); return id === 'side' ? far(c, c.clone().addScaledVector(s, L * 1.35).add(V(0, L * 0.2, 0)), f * 1.05) : far(c, c.clone().addScaledVector(s, L * 0.95).add(V(0, L * 0.82, 0)), f * 1.05); }
  if (id === 'side') return far(V(0, 3, 10), V(-6, 20, 160), Math.max(1, 1.45 / asp)); return far(V(0, 2, 6), V(-26, 80, 160), Math.max(1, 1.62 / asp));
}
let tw = null, liftT = 0;
function go(id, instant) {
  if (id === 'spot' && !aim()) id = 'sky'; if (id === 'jet' && S.mode !== 'chart') id = 'sky'; S.view = id; liftT = id === 'chart' ? 0 : 1; if (id === 'air') { const l = S.lift; S.lift = 1; plan(); updRoute(); S.lift = l; }
  controls.minDistance = id === 'air' ? 3 : 8; const c = camPose(id);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; S.lift = liftT; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, l0: S.lift, s: performance.now(), d: 1500 };
  refresh(); if (LES) LES.refresh();
}
function settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; S.lift = liftT; controls.update(); } refresh(); }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { drawPlate(); updRaum(); updRoute(); }
function refresh() { updAll(); legend(); updTexts(); changed(); }
function setMode(m, view) {
  if (S.mode !== m) { Object.assign(S, DEF, { mode: m, scn: S.scn, chart: S.chart, style: S.style }); if (m === 'sigmet') { S.sig = S.scn === 'jan' ? 'S1' : 'S5'; S.t = sigOf().a + 0.5; } if (m === 'route') { S.rt = S.scn === 'jan' ? 'r1' : 'r4'; S.t = S.dep + 1; plan(); } }
  buildViews(); go(view || (m === 'chart' ? 'chart' : 'sky')); syncUi();
}
function select(id) { if (S.mode !== 'chart') setMode('chart', 'chart'); S.sel = id; refresh(); const f = SW.SCN[S.scn].by[id]; if (S.view === 'spot' || S.view === 'jet') go(f && f.k === 'jet' ? 'jet' : 'spot'); syncUi(); }
function pickSig(id) { const m = SW.MSG.find(q => q.id === id); S.mode = 'sigmet'; S.sig = id; S.scn = m.scn; S.tok = -1; S.play = false; S.t = clamp(S.t, m.a + 0.25, m.b - 0.25); buildViews(); refresh(); go(m.k === 'GAMET' ? 'chart' : S.view === 'chart' ? 'chart' : S.view === 'spot' ? 'spot' : 'sky'); syncUi(); }
function legend() {
  const el = $('#legend'); let h = ''; const bx = (c, t) => `<span><i class="bx" style="--c:${c}"></i>${t}</span>`;
  if (S.mode === 'chart' && S.lift > 0.5) { if (S.jet) h += '<span class="rg">80 kt <i class="rb" style="background:linear-gradient(90deg,#38a5ee,#22b8a0,#f2c516,#f08a24,#d6246e)"></i> 170 kt</span>'; }
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const HN = f => ({ cb: 'CB', turb: f.sev + ' TURB', ice: f.sev + ' ICE', mtw: 'SEV MTW', ash: 'Volcanic ash', sand: 'Sandstorm' })[f.k];
const hitNames = () => [...new Set(FLY.hits.map(h => HN(h.f)))];
function hud() {
  let t = '', h = '', c = '';
  if (!hid()) {
    if (S.mode === 'chart') { const f = SW.SCN[S.scn].by[S.sel]; if (f) { const d = decode(f); t = d.t; h = d.r.map((r, i) => row(r[0], r[1], '', i > 1)).join(''); } }
    else if (S.mode === 'sigmet') { const m = sigOf(); if (m) { const on = S.t >= m.a && S.t <= m.b; t = m.k + (m.ph ? ' · ' + m.ph : ''); h = row('Valid', `${SW.hh(m.a)}–${SW.hh(m.b)} UTC`) + row('Now', on ? 'valid' : S.t < m.a ? 'not yet valid' : 'expired', on ? '' : 'bad'); } }
    else if (FLY) { const n = hitNames(); t = SW.AP[FLY.r.a][0] + ' to ' + SW.AP[FLY.r.b][0]; h = row('Level', 'FL' + S.fl) + row('On the way', n.length ? n.join(', ') : 'clear', n.length ? 'bad' : '') + row('Flight time', hmD(FLY.end - FLY.dep), 0, 1) + row('Wind', wT(FLY.wc), 0, 1); }
  }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', c); $('#hud').classList.toggle('empty', !h); $('#hud').classList.toggle('low', S.view === 'chart' && S.mode === 'chart');
}
const hmD = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; }, wT = w => Math.abs(w) < 3 ? 'light' : Math.round(Math.abs(w)) + ' kt ' + (w > 0 ? 'tail' : 'head');

/* ---------- Menü ---------- */
const r2 = (a, b, k) => `<tr><td>${a}</td><td${k ? ' class="bad"' : ''}>${b}</td></tr>`, CLR = {};
const clearOf = () => { const k = S.rt + S.dep; return CLR[k] || (CLR[k] = SW.clear(S.rt, S.dep)); };
const rng3 = L => { const R = []; for (const v of L) { const q = R[R.length - 1]; if (q && v === q[1] + 10) q[1] = v; else R.push([v, v]); } return R.map(q => q[0] === q[1] ? 'FL' + q[0] : `FL${q[0]}–${q[1]}`).join(', '); };
let panKey = '';
function drawPanels(now) {
  if (now - lastPanel < 300) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [S.mode, S.scn, S.chart, S.style, S.sel, S.sig, S.tok, S.rt, S.fl, S.dep, S.t.toFixed(S.play ? 1 : 2), isDark(), !!HG, hid(), vis('chart'), vis('sigmet'), vis('route')].join(); if (key === panKey) return; panKey = key;
  if (vis('chart')) {
    const f = SW.SCN[S.scn].by[S.sel], e = $('#dec'); if (f && S.mode === 'chart') { const d = decode(f); e.style.setProperty('--c', d.c); setOut('#dec', `<b class="h">${d.t}</b><code>${d.code}</code><p>${d.w}</p>`); } else { e.style.setProperty('--c', 'var(--ar-border)'); setOut('#dec', `<b class="h">${SW.CHART[S.chart].n} chart</b><p>Tap a symbol, or pick one below.</p>`); }
    const L = itemsOf(), h = L.map(q => `<button type="button" data-k="${q.id}" aria-pressed="${q.id === S.sel}" style="--c:${q.k === 'jet' ? '#f08a24' : q.k === 'tc' ? '#d6246e' : q.k === 'va' ? HCOL.ash : q.k === 'ss' ? HCOL.sand : colOf(q)}">${q.k === 'mt' ? 'MT OBSC' : short(q)}</button>`).join(''); setOut('#items', h);
  }
  if (vis('sigmet')) {
    const m = sigOf(); if (m) {
      setOut('#msgBox', SW.tokens(m).map((k, i) => (i ? (k.nl ? '<br>' : ' ') : '') + `<button type="button" data-i="${i}" class="${i === S.tok ? 'on' : ''}">${k.t}</button>`).join('') + '=');
      setOut('#msgWhy', S.tok >= 0 ? SW.tokens(m)[S.tok].w : 'Tap a word group to see what it means.'); const on = S.t >= m.a && S.t <= m.b, e = $('#msgRes'); e.style.setProperty('--c', on ? 'var(--ar-good)' : 'var(--ar-bad)');
      setOut('#msgRes', `<b>${on ? 'Valid at ' : S.t < m.a ? 'Not yet valid at ' : 'Expired at '}${hm(S.t)} UTC</b>${m.k === 'GAMET' ? 'The forecast covers the whole FIR.' : on ? 'The pink area shows where the danger is now.' : 'Look for a newer message.'}`);
      setOut('#msgList', SW.MSG.map(q => `<button type="button" class="ev${q.id === S.sig ? ' now' : ''}" data-k="${q.id}"><span>${q.k}</span><b>${q.ph || 'Low-level forecast'}</b><small>${SW.FIR[q.fir].n.replace(/ (FIR|OCEANIC).*/, '').toLowerCase().replace(/(^|\s)\w/g, x => x.toUpperCase())} · ${SW.SCN[q.scn].n}</small></button>`).join(''));
    }
  }
  if (vis('route') && FLY && S.mode === 'route') {
    const n = hitNames(), L = clearOf(), e = $('#rtRes'); e.style.setProperty('--c', n.length ? 'var(--ar-bad)' : 'var(--ar-good)');
    setOut('#rtRes', `<b>FL${S.fl}: ${n.length ? n.join(', ') : 'nothing in the way'}</b>${L.length ? 'Clear in the cruise: ' + rng3(L) + '.' : 'No clear level up to FL410. Plan a route around it.'}`); drawSect($('#rtCv'));
    setOut('#rtTbl', r2('Distance', Math.round(FLY.r.km / SW.NM).toLocaleString('en-US') + ' NM') + r2('Flight time', hmD(FLY.end - FLY.dep)) + r2('Average wind', wT(FLY.wc)) + FLY.near.map(h => r2(HN(h.f) + ' ' + lvT(h.f), FLY.hits.some(q => q.f === h.f) ? 'on your path' : h.f.top < S.fl ? 'below you' : h.f.base > S.fl ? 'above you' : 'missed', FLY.hits.some(q => q.f === h.f))).join(''));
  }
}

/* ---------- Bedienung ---------- */
const pickB = (id, L, k) => { $(id).innerHTML = L.map(([v, n, s]) => `<button type="button" data-k="${v}">${n}${s ? `<small>${s}</small>` : ''}</button>`).join(''); $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { k(b.dataset.k); syncUi(); })); };
const need = m => { if (S.mode !== m) setMode(m); };
$$('#chartSeg [data-k]').forEach(b => b.addEventListener('click', () => { need('chart'); act('chart:' + b.dataset.k); })); $$('#styleSeg [data-k]').forEach(b => b.addEventListener('click', () => { need('chart'); act('style:' + b.dataset.k); }));
pickB('#scnPick', Object.entries(SW.SCN).map(([k, s]) => [k, s.n, s.s]), k => { need('chart'); act('scn:' + k); if (S.view === 'spot' || S.view === 'jet') go('sky'); });
pickB('#rtPick', Object.entries(SW.RT).map(([k, r]) => [k, SW.AP[r.a][0] + '–' + SW.AP[r.b][0], SW.SCN[r.scn].n]), k => { need('route'); act('rt:' + k); });
$('#items').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) select(b.dataset.k === S.sel ? '' : b.dataset.k); });
$('#msgBox').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { S.tok = +b.dataset.i; changed(); } }); $('#msgList').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) pickSig(b.dataset.k); });
for (const [id, k] of [['#cloudBtn', 'cloud'], ['#jetBtn', 'jet'], ['#turbBtn', 'turb'], ['#iceBtn', 'ice'], ['#tropBtn', 'trop'], ['#slabBtn', 'slab']]) $(id).addEventListener('change', e => { need('chart'); S[k] = e.target.checked; if (S.view === 'chart') go('sky'); refresh(); syncUi(); });
$('#liftSl').addEventListener('input', e => { need('chart'); const u = +e.target.value, a = camPose('chart'), b = camPose('sky'); tw = null; S.lift = liftT = u; S.view = u < 0.02 ? 'chart' : 'sky'; const q = u * u * (3 - 2 * u); camera.position.lerpVectors(a.p, b.p, q); controls.target.lerpVectors(a.t, b.t, q); controls.update(); refresh(); syncUi(); });
$('#flSl').addEventListener('input', e => { need('route'); S.fl = +e.target.value; refresh(); syncUi(); }); $('#depSl').addEventListener('input', e => { need('route'); S.dep = +e.target.value; S.t = S.dep + 1; refresh(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const span = () => { if (S.mode === 'route' && FLY) return [S.dep, Math.min(18, Math.ceil(FLY.end * 20) / 20)]; return [6, 18]; }, barOn = () => !(S.mode === 'chart' && S.view === 'chart') && !hid();
function togglePlay() { if (!barOn()) return; const [a, b] = span(); if (!S.play && S.t >= b - 0.02) S.t = a; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = span()[0]; S.play = true; refresh(); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; refresh(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Antippen: auf der flachen Karte das Gebiet unter dem Finger, im Himmel den vordersten Körper
const RC = new T.Raycaster(); let dn = null;
function pickAt(cx, cy) {
  const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), camera); const p = RC.ray.intersectPlane(new T.Plane(V(0, 1, 0), 0), V(0, 0, 0)), x = p ? p.x * UK : 1e9, n = p ? -p.z * UK : 1e9;
  if (S.mode === 'sigmet') { const L = SW.MSG.filter(m => m.scn === S.scn && SW.inPoly(SW.FIR[m.fir].P, x, n)); if (L.length) { const i = L.findIndex(m => m.id === S.sig); return L[(i + 1) % L.length].id; } return ''; }
  const L = itemsOf(), c = []; const tol = phone() ? 110 : 75;
  if (S.lift < 0.3) for (const f of L) {
    if (f.xy) { if (Math.hypot(f.xy[0] - x, f.xy[1] - n) < 130) c.push([0, f.id]); continue; } if (f.k === 'jet') { const d = SW.nearJet(f, x, n).d; if (d < tol) c.push([2, f.id]); continue; } if (Math.hypot(f.L[0] - x, f.L[1] - n) < 130) c.push([1, f.id]); if (SW.inPoly(f.P, x, n)) c.push([3 + ext(f.P) / 1000, f.id]);
  } else { const G = BODY[S.scn]; for (const f of L) { const b = G && G.by[f.id]; if (f.xy) { const d = live(f); if (Math.hypot(f.xy[0] + d[0] - x, f.xy[1] + d[1] - n) < 160) c.push([0, f.id]); } else if (b && b.visible) { const h = RC.intersectObjects(b.children.filter(m => m.isMesh && m !== b.line && m !== b.flow), false)[0]; if (h) c.push([h.distance, f.id]); } } }
  c.sort((a, b) => a[0] - b[0]); return c.length ? c[0][1] : '';
}
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; }, true);
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 500 || hid() || S.mode === 'route') return; dn = null; const k = pickAt(e.clientX, e.clientY); if (S.mode === 'sigmet') { if (k) pickSig(k); } else { const v = S.view; S.view = v === 'spot' || v === 'jet' ? 'sky' : v; select(k === S.sel ? '' : k); S.view = S.sel || v === 'chart' || v === 'side' ? v : 'sky'; syncUi(); } });
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#chartSeg', S.mode === 'chart' ? S.chart : ''); pr('#styleSeg', S.style); pr('#scnPick', S.scn); pr('#rtPick', S.mode === 'route' ? S.rt : '');
  setOut('#chartCap', { swh: 'FL250 to ' + (S.style === 'new' ? 'FL600' : 'FL630') + '. Jets, turbulence, CB, tropopause.', swm: 'FL100 to FL450, some regions only. ' + (S.style === 'new' ? 'Colours separate the hazards.' : 'Icing as well.'), low: 'Surface to FL100. National charts, style differs by country.' }[S.chart]);
  $('#cloudBtn').checked = S.cloud; $('#jetBtn').checked = S.jet; $('#turbBtn').checked = S.turb; $('#iceBtn').checked = S.ice; $('#tropBtn').checked = S.trop; $('#slabBtn').checked = S.slab; $('#liftSl').value = liftT;
  $('#flSl').value = S.fl; setOut('#flOut', 'FL' + S.fl); $('#depSl').value = S.dep; setOut('#depOut', hm(S.dep) + ' UTC');
  $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === S.view); if (S.mode === 'chart' && b.dataset.v === 'spot') b.hidden = !S.sel; });
  $('#timebar').hidden = !barOn(); const [a, b] = span(); tSl.min = a; tSl.max = b; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#tOut', hm(S.t) + 'Z');
  if (LES) LES.refresh(); changed();
}
function buildInfo() {
  const sp = [['High level chart', 'FL250–FL630'], ['Medium level chart', 'FL100–FL450'], ['Low level chart', 'SFC–FL100'], ['Jet stream drawn', 'from 80 kt'], ['Depth of the jet given', 'from 120 kt'], ['ISOL · OCNL · FRQ', '< 50 · 50–75 · > 75 %'], ['SIGMET', 'up to 4 h'], ['SIGMET for VA and TC', 'up to 6 h'], ['Charts', '00, 06, 12, 18 UTC']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); volSize();
  if (Math.abs(a0 - camera.aspect) > 0.08 && booted) go(S.view, true); changed();
}
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); paintKey(); refresh(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);
texLoad.push(() => { if (LES) { panKey = ''; refresh(); } });

/* ---------- Bildschleife ---------- */
// Das Flugzeug wird nach den Wolken gezeichnet (eigene Ebene 1), sonst läge jede Wolke davor.
[hemiL, keyL, rimL].forEach(l => l.layers.enable(1));
let last = performance.now(), lastUi = 0, slow = 0;
function frame(now, dt) {
  clock.value = (clock.value + dt) % 1000; lineMats.forEach(m => { if (m.uniforms.uT) { m.uniforms.uT.value = clock.value; if (m.uniforms.uPx.value !== PX.k) m.uniforms.uPx.value = PX.k; } });
  if (S.play) { const b = span()[1]; S.t = Math.min(b, S.t + dt * (S.mode === 'route' ? 0.28 : 0.7)); if (S.t >= b) { S.play = false; syncUi(); } updRaum(); updRoute(); uiDirty = true; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (S.lift !== liftT) { S.lift = lerp(tw.l0, liftT, e); updRaum(); updRoute(); } if (u >= 1) { tw = null; legend(); } camera.lookAt(controls.target); }
  else { if (S.view === 'air' && S.play) { const c = camPose('air'), k = 1 - Math.exp(-dt * 6); camera.position.lerp(c.p, k); controls.target.lerp(c.t, k); } controls.update(); }
  const vol = S.lift > 0.03 && S.cloud; volQuad.visible = vol; if (S.lift > 0.03) drawFields(); if (vol) drawVol();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; updTexts(); hud(); setOut('#tOut', hm(S.t) + 'Z'); if (document.activeElement !== tSl) tSl.value = S.t; if (LES && LES.current >= 0) lesAfter(); call(); }
  drawPanels(now); render(); updLabels(); dirty = false;
}
function render() { renderer.render(scene, camera); if (PLG.visible) { PLG.traverse(o => o.layers.set(1)); camera.layers.set(1); const a = renderer.autoClear; renderer.autoClear = false; renderer.clearDepth(); renderer.render(scene, camera); renderer.autoClear = a; camera.layers.set(0); } }
function tick(now) {
  requestAnimationFrame(tick); const raw = (now - last) / 1000, dt = clamp(raw, 0, 0.1); last = now; if (S.halt) return;
  // langsame Geräte: Wolken gröber rechnen
  if (volQuad.visible && raw > 0.045 && raw < 1) slow++; else if (slow > 0) slow -= 0.5; if (slow > 40 && volScale > 0.25) { volScale *= 0.75; slow = 0; volSize(); }
  frame(now, dt);
}
const callEl = $('#call');
function call() {
  let k = null; if (S.view !== 'chart' && !hid()) k = { s: hm(S.t) + ' UTC', b: S.mode === 'chart' ? { swh: 'High level chart', swm: 'Medium level chart', low: 'Low level chart' }[S.chart] : S.mode === 'sigmet' ? (sigOf() ? sigOf().k + ' ' + sigOf().fir : '') : 'FL' + S.fl };
  const key = k ? k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on blue' : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
const TAB_MODE = { chart: 'chart', sigmet: 'sigmet', route: 'route' };
let booted = false; buildLessons(); buildInfo(); buildKey(); applyTheme(); themeHooks.push(() => { inkKey = ''; panKey = ''; });
Rahmen.init({ onTab: n => { if (booted) { if (n !== 'practice' && S.quiz) { quizOff(); refresh(); } if (n === 'practice') newQuestion(); else if (TAB_MODE[n] && TAB_MODE[n] !== S.mode) setMode(TAB_MODE[n]); } syncUi(); changed(); }, onLayout: resize });
resize(); refresh(); buildViews(); go('chart', true); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
