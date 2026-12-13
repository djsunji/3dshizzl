// Anzeige: Beschriftungen im Bild, Ansage-Band, die Cockpit-Anzeigen (TCAS im Variometer, Geländeanzeige), Seitenansichten,
// Ereignislisten und Info.

/* ---------- Zustand zur Zeit S.t (zwischen den Rechenschritten weich) ---------- */
function sampleAt(arr, t) {
  if (!arr || !arr.length) return null;
  const f = clamp(t / DT, 0, arr.length - 1), i = Math.min(arr.length - 2, Math.floor(f)), u = f - i, a = arr[i], b = arr[i + 1] || a;
  const o = {}; for (const k in a) o[k] = typeof a[k] === 'number' && k !== 'hd' ? a[k] + (b[k] - a[k]) * u : a[k];
  return o;
}
const stAt = t => RUN.st[clamp(Math.round(t / DT), 0, RUN.st.length - 1)];
let cur = { own: null, it: null, st: null };
function updCur() { cur.own = sampleAt(RUN.own, S.t); cur.it = RUN.it ? sampleAt(RUN.it, S.t) : null; cur.st = stAt(S.t); }

/* ---------- Beschriftungen ---------- */
const labels = $('#labels'), LB = [];
function mkLabel(html, cls, get, o) { const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labels.appendChild(d); const l = Object.assign({ d, get, pr: 5, show: () => S.labels }, o); LB.push(l); return l; }
const v3 = new T.Vector3();
const above = (o, k) => o.position.clone().add(new T.Vector3(0, (k || 0.006) * o.scale.x, 0));
const ownL = mkLabel('', 'ac own', () => above(ownM), { pr: 0, show: () => S.labels && !(RUN.imp && S.t >= RUN.imp.t) });
const itL = mkLabel('', 'ac', () => above(itModel()), { pr: 1, show: () => S.labels && S.sc === 'tcas' });
const taL = mkLabel('', 'tag', () => volG.localToWorld(vols.TA.tip.clone()), { pr: 3, show: () => S.labels && S.sc === 'tcas' && S.vol });
const raL = mkLabel('', 'tag', () => volG.localToWorld(vols.RA.tip.clone()), { pr: 2, show: () => S.labels && S.sc === 'tcas' && S.vol });
taL.d.style.setProperty('--c', '#d18a00'); raL.d.style.setProperty('--c', '#e0364b');
const cpaLb = mkLabel('', 'note up', () => { const c = RUN.cpa; return c ? P3((c.own.x + c.it.x) / 2, (c.own.n + c.it.n) / 2, Math.max(c.own.h, c.it.h)) : P3(0, 0, 0); }, { pr: 0, show: () => S.sc === 'tcas' && !!RUN.cpa && S.t >= RUN.cpa.t - 0.05 });
const saeL = mkLabel('Säntis<small>2,502 m · 8,209 ft</small>', 'st', () => P3(SAENTIS.x, SAENTIS.n, 2.45), { pr: 4, show: () => S.labels && S.sc === 'mtn' });
saeL.d.style.setProperty('--c', '#7a5a3a');
const impL = mkLabel('Collision with the terrain<small>controlled flight into terrain (CFIT)</small>', 'note up', () => RUN.imp ? P3(RUN.imp.x, RUN.imp.n, RUN.imp.h) : P3(0, 0, 0), { pr: 0, show: () => S.sc === 'mtn' && !!RUN.imp && S.t >= RUN.imp.t });
impL.d.style.setProperty('--c', '#e0364b');
const m2L = mkLabel('Basic GPWS (radio altimeter only)<small>would warn only here: TERRAIN, TERRAIN</small>', 'note up', () => { const o = MTN_REF && sampleAt(MTN_REF.own, MTN_REF.m2); return o ? P3(o.x, o.n, o.h) : P3(0, 0, 0); }, { pr: 1, show: () => S.labels && S.sc === 'mtn' && S.notes.m2 && MTN_REF && MTN_REF.m2 > 0 });
m2L.d.style.setProperty('--c', '#7a8a99');
const cauL = mkLabel('Caution area<small>about 60 s ahead</small>', 'tag', () => envTip(60), { pr: 3, show: () => S.labels && S.sc === 'mtn' && S.env && envShown() });
const warL = mkLabel('Warning area<small>about 30 s ahead</small>', 'tag', () => envTip(30), { pr: 2, show: () => S.labels && S.sc === 'mtn' && S.env && envShown() });
cauL.d.style.setProperty('--c', '#d18a00'); warL.d.style.setProperty('--c', '#e0364b');
const rwyL = mkLabel('', 'st', () => { const W = RUN.rw; return W ? P3(W.x + W.ux * W.L * 0.5, W.n + W.un * W.L * 0.5, W.e + 0.05) : P3(0, 0, 0); }, { pr: 4, show: () => S.labels && S.sc === 'gpws' });
rwyL.d.style.setProperty('--c', '#5a6b80');
const gsL = mkLabel('Glide path 3°<small>GLIDESLOPE below 1,000 ft when 1.3 dots low</small>', 'tag', () => { const W = RUN.rw; if (!W) return P3(0, 0, 0); const q = -5.2; return P3(W.x + W.ux * q, W.n + W.un * q, W.e + ft(50) - q * Math.tan(GS_DEG * DEG)); }, { pr: 3, show: () => S.labels && S.sc === 'gpws' && S.gv === 'gs' });
gsL.d.style.setProperty('--c', '#16a34a');
function envShown() { return S.sc === 'mtn' && cur.own && !(RUN.imp && S.t >= RUN.imp.t); }
function envTip(tau) { const o = cur.own; if (!o) return P3(0, 0, 0); const d = o.gs * KT * tau; return P3(o.x + Math.sin(o.hd) * d, o.n + Math.cos(o.hd) * d, o.h + o.v * tau); }
function itModel() { const k = INTR[S.intr].kind; return ITM[k]; }
function relTxt(dh) { const f = Math.round(ftOf(dh) / 100) * 100; return f === 0 ? 'same altitude as us' : fmt(Math.abs(f)) + ' ft ' + (f > 0 ? 'above' : 'below') + ' us'; }
function relAlt(dh) { const h = Math.round(ftOf(dh) / 100); return (h > 0 ? '+' : h < 0 ? '−' : '') + String(Math.abs(h)).padStart(2, '0'); }
function updLabelText() {
  const o = cur.own, st = cur.st; if (!o) return;
  let t;
  if (S.sc === 'tcas') {
    const I = RUN.I, it = cur.it, ra = st.ra ? 'RA ' + raShort(st.ra).toLowerCase() : st.ta ? 'TA' : st.coc ? 'clear of conflict' : 'TCAS: TA/RA';
    t = `Our E195-E2<small>${lvl(o.h)} · ${ra}</small>`;
    const what = I.tcas ? 'TCAS, ' + I.xp : I.xp ? (I.alt ? 'no TCAS, ' + I.xp : 'Mode A only') : 'no transponder';
    const sub = I.tcas && st.ira ? 'RA ' + raShort(st.ira).toLowerCase() : I.alt ? relTxt(it.h - o.h) : I.xp ? 'TCAS cannot see its altitude' : 'invisible to TCAS';
    const it2 = `${I.short} · ${what}<small>${sub}</small>`;
    if (itL.d.innerHTML !== it2) itL.d.innerHTML = it2;
    itL.d.style.background = I.c;
    const L = slOf(ftOf(ENC.h), 5000);
    const ta = `TA area · ${L[1]} s<small>${f1(vols.TA.r / NM)} NM ahead at this closure</small>`, ra2 = `RA area · ${L[2]} s<small>${f1(vols.RA.r / NM)} NM ahead</small>`;
    if (taL.d.innerHTML !== ta) taL.d.innerHTML = ta; if (raL.d.innerHTML !== ra2) raL.d.innerHTML = ra2;
    const c = RUN.cpa;
    if (c) { const bad = c.dh < ft(300); const h = `Closest point<small>${fmt(Math.round(ftOf(c.dh) / 10) * 10)} ft and ${f1(c.dr / NM)} NM apart${bad ? ' · near collision' : ''}</small>`; if (cpaLb.d.innerHTML !== h) cpaLb.d.innerHTML = h; cpaLb.d.style.setProperty('--c', bad ? '#e0364b' : '#16a34a'); }
  } else if (S.sc === 'mtn') {
    const a = st.a === 2 ? 'TERRAIN, PULL UP' : st.a === 1 ? 'CAUTION TERRAIN' : 'no alert';
    t = `Our E195-E2<small>${lvl(o.h)} · ${fmt(st.ra)} ft above the ground · ${a}</small>`;
  } else {
    const g = o.g > 0.5 ? 'gear down' : 'gear up';
    t = `Our E195-E2<small>${fmt(st.ra)} ft above the ground · ${g}${st.a ? ' · ' + st.a : ''}</small>`;
    const r = `Zurich runway ${RUN.rw && S.gv === 'dontsink' ? '28' : '14'}`; if (rwyL.d.innerHTML !== r) rwyL.d.innerHTML = r;
  }
  if (ownL.d.innerHTML !== t) ownL.d.innerHTML = t;
}
// Schilder nicht unter die Anzeigen im Bild (Bildschirm oben rechts, Zeit, Ansichten, Ansage): ein Stück daneben schieben, sonst ausblenden
const PANELS = ['#hud', '#timebar', '#camSeg', '#call'].map(s => $(s)).filter(Boolean);
const hits = (r, b) => r.left < b.right + 4 && r.right > b.left - 4 && r.top < b.bottom + 3 && r.bottom > b.top - 3;
function besidePanels(o, r, sr, obs) {
  for (let i = 0; i < 2; i++) {
    const b = obs.find(b => hits(r, b));
    if (!b) return r;
    const w = r.right - r.left, h = r.bottom - r.top;
    let best = null;
    for (const [sx, sy] of [[b.left - 5 - r.right, 0], [b.right + 5 - r.left, 0], [0, b.top - 4 - r.bottom], [0, b.bottom + 4 - r.top]]) {
      if (Math.abs(sx) > w * 0.6 || Math.abs(sy) > h * 1.2) continue;
      if (r.left + sx < sr.left + 4 || r.right + sx > sr.right - 4 || r.top + sy < sr.top + 2 || r.bottom + sy > sr.bottom - 2) continue;
      if (!best || Math.abs(sx) + Math.abs(sy) < Math.abs(best[0]) + Math.abs(best[1])) best = [sx, sy];
    }
    if (!best) return null;
    o.d.style.left = (parseFloat(o.d.style.left) + best[0]).toFixed(1) + 'px';
    o.d.style.top = (parseFloat(o.d.style.top) + best[1]).toFixed(1) + 'px';
    r = { left: r.left + best[0], right: r.right + best[0], top: r.top + best[1], bottom: r.bottom + best[1] };
  }
  return obs.some(b => hits(r, b)) ? null : r;
}
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!o.show()) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr), kept = [], sr = stage.getBoundingClientRect();
  const obs = PANELS.map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) {
    let r = o.d.getBoundingClientRect();
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx && r.width < sr.width - 8) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top, bottom: r.bottom }; }
    r = besidePanels(o, r, sr, obs);
    if (!r || kept.some(k => r.left < k.right + 3 && r.right > k.left - 3 && r.top < k.bottom + 2 && r.bottom > k.top - 2)) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- Ansage-Band ---------- */
const callEl = $('#call');
let callShown = '';
function lastCall(t) {
  let e = null;
  for (const q of RUN.ev) { if (q.t > t + 1e-6) break; if (q.who === 'i' || q.k === 'cpa') continue; e = q; }
  if (!e) return null;
  const keep = e.c === 'atc' ? 5 : e.c === 'imp' ? 99 : e.c === 'esc' ? 3.5 : 3.2;
  return t - e.t <= keep ? e : null;
}
function updCall() {
  const e = lastCall(S.t), key = e ? e.t + e.k : '';
  if (key === callShown) return; callShown = key;
  if (!e) { callEl.className = ''; return; }
  const pre = e.c === 'atc' ? '<small>ATC to us</small>' : e.c === 'esc' || e.k === 'clr' ? '<small>Crew</small>' : e.c === 'imp' ? '' : '<small>' + (S.sc === 'tcas' ? 'TCAS' : S.sc === 'mtn' && /TERRAIN/.test(e.txt) ? 'EGPWS' : 'GPWS') + '</small>';
  callEl.innerHTML = pre + '<b>' + e.txt + '</b>';
  callEl.className = 'on ' + e.c;
}
// gesprochene Ansagen (auf Wunsch), nur beim Abspielen
function speakBetween(t0, t1) {
  if (!S.speak || !window.speechSynthesis || t1 <= t0) return;
  for (const q of RUN.ev) {
    if (q.t <= t0 || q.t > t1 || q.who === 'i' || !['red', 'amber', 'green'].includes(q.c)) continue;
    try { const u = new SpeechSynthesisUtterance(q.txt.toLowerCase()); u.rate = 1.05; u.lang = 'en-US'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* ohne Ton weiter */ }
  }
}

/* ---------- TCAS im Variometer (TCAS/VSI) ---------- */
const VS_PTS = [[0, 0], [500, 28], [1000, 52], [2000, 92], [4000, 140], [6000, 168]];
function vsAng(fpm) {
  const a = Math.min(6000, Math.abs(fpm)); let d = 168;
  for (let i = 1; i < VS_PTS.length; i++) if (a <= VS_PTS[i][0]) { const [x0, y0] = VS_PTS[i - 1], [x1, y1] = VS_PTS[i]; d = y0 + (y1 - y0) * (a - x0) / (x1 - x0); break; }
  return Math.PI + Math.sign(fpm) * d * DEG;
}
// rote und grüne Bögen der RA: [von, bis] in ft/min
function raArcs(q) {
  if (!q) return null;
  const v = q.kind === 'inc' ? 2500 : 1500, top = v + 500;
  return q.s > 0 ? { red: [-6000, v], green: [v, top] } : { red: [-v, 6000], green: [-top, -v] };
}
function drawVSI(c, small) {
  const g = c.getContext('2d'), W = c.width, H = c.height, u = Math.min(W, H) / 300, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 4 * u;
  g.clearRect(0, 0, W, H);
  if (!cur.own) return;
  const o = cur.own, st = cur.st, I = RUN.I, ofpm = fpmOf(o.v);
  // Gehäuse
  g.fillStyle = '#1d232b'; g.beginPath(); g.arc(cx, cy, R + 3 * u, 0, 2 * Math.PI); g.fill();
  g.fillStyle = '#05080c'; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.fill();
  // RA-Bögen am Rand
  const arcs = raArcs(st.ra);
  const band = (from, to, col) => { g.strokeStyle = col; g.lineWidth = 11 * u; g.beginPath(); const a0 = vsAng(from), a1 = vsAng(to); g.arc(cx, cy, R - 7 * u, Math.min(a0, a1), Math.max(a0, a1)); g.stroke(); };
  if (arcs) { band(arcs.red[0], arcs.red[1], '#ff2b2b'); band(arcs.green[0], arcs.green[1], '#1ee05a'); }
  // Skala
  g.strokeStyle = '#e8eef6'; g.fillStyle = '#e8eef6'; g.lineWidth = 1.6 * u;
  for (const v of [-6000, -4000, -2000, -1000, -500, 0, 500, 1000, 2000, 4000, 6000]) {
    const a = vsAng(v), big = v === 0 || Math.abs(v) >= 1000, r0 = R - (big ? 15 : 10) * u;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * (R - 1 * u), cy + Math.sin(a) * (R - 1 * u)); g.stroke();
    if (!small || Math.abs(v) >= 2000 || v === 0) {
      const t = v === 0 ? '0' : Math.abs(v) >= 1000 ? String(Math.abs(v) / 1000) : '.5', rr = R - 26 * u;
      g.font = `600 ${(small ? 15 : 13) * u}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(t, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
  }
  // Verkehr: eigenes Flugzeug in der Mitte, Kreis aus Punkten bei 2 NM, Bereich 8 NM
  const RN = 8, rin = R - 38 * u, k = rin / (RN * NM);
  g.fillStyle = '#e8eef6';
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI; g.beginPath(); g.arc(cx + Math.cos(a) * 2 * NM * k, cy + Math.sin(a) * 2 * NM * k, 1.6 * u, 0, 2 * Math.PI); g.fill(); }
  // eigenes Flugzeug
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx, cy - 9 * u); g.lineTo(cx + 2 * u, cy - 2 * u); g.lineTo(cx + 9 * u, cy + 2 * u); g.lineTo(cx + 2 * u, cy + 2 * u); g.lineTo(cx + 1.5 * u, cy + 7 * u); g.lineTo(cx + 4 * u, cy + 9 * u); g.lineTo(cx - 4 * u, cy + 9 * u); g.lineTo(cx - 1.5 * u, cy + 7 * u); g.lineTo(cx - 2 * u, cy + 2 * u); g.lineTo(cx - 9 * u, cy + 2 * u); g.lineTo(cx - 2 * u, cy - 2 * u); g.closePath(); g.fill();
  const it = cur.it;
  if (I.xp && it) {
    const dx = it.x - o.x, dn = it.n - o.n, f = dx * Math.sin(o.hd) + dn * Math.cos(o.hd), r = dx * Math.cos(o.hd) - dn * Math.sin(o.hd), dist = Math.hypot(dx, dn);
    if (dist <= RN * NM * 1.02) {
      const sx = cx + r * k, sy = cy - f * k, dh = it.h - o.h;
      const kind = st.ra ? 'ra' : st.ta ? 'ta' : dist < 6 * NM && (!I.alt || Math.abs(dh) < ft(1200)) ? 'prox' : 'other';
      const col = kind === 'ra' ? '#ff2b2b' : kind === 'ta' ? '#ffb000' : '#e8f4ff', z = (small ? 8 : 7) * u;
      g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1.8 * u;
      if (kind === 'ra') g.fillRect(sx - z, sy - z, 2 * z, 2 * z);
      else if (kind === 'ta') { g.beginPath(); g.arc(sx, sy, z, 0, 2 * Math.PI); g.fill(); }
      else { g.beginPath(); g.moveTo(sx, sy - z * 1.2); g.lineTo(sx + z, sy); g.lineTo(sx, sy + z * 1.2); g.lineTo(sx - z, sy); g.closePath(); kind === 'prox' ? g.fill() : g.stroke(); }
      if (I.alt) {
        const tag = relAlt(dh), up = Math.round(ftOf(dh) / 100) > 0;
        g.font = `700 ${(small ? 16 : 14) * u}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = up ? 'bottom' : 'top';
        g.fillText(tag, sx, up ? sy - z - 3 * u : sy + z + 3 * u);
        const ivs = fpmOf(it.v);
        if (Math.abs(ivs) >= 500) { const ax = sx + z + 7 * u, d = ivs > 0 ? -1 : 1; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(ax, sy + 6 * u * d); g.lineTo(ax, sy - 6 * u * d); g.moveTo(ax - 3.5 * u, sy + 2.5 * u * d); g.lineTo(ax, sy + 6 * u * d); g.lineTo(ax + 3.5 * u, sy + 2.5 * u * d); g.stroke(); }
      }
    }
  }
  // Zeiger der Steigrate
  const a = vsAng(clamp(ofpm, -6200, 6200));
  g.strokeStyle = '#ffffff'; g.lineWidth = 3.2 * u; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx + Math.cos(a) * (rin * 0.45), cy + Math.sin(a) * (rin * 0.45)); g.lineTo(cx + Math.cos(a) * (R - 6 * u), cy + Math.sin(a) * (R - 6 * u)); g.stroke(); g.lineCap = 'butt';
  // Schrift
  g.font = `700 ${(small ? 15 : 12) * u}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (st.ra) { g.fillStyle = '#ff2b2b'; g.fillText('RA', cx + R * 0.42, cy + R * 0.5); }
  else if (st.ta) { g.fillStyle = '#ffb000'; g.fillText('TA', cx + R * 0.42, cy + R * 0.5); }
  if (!small) { g.fillStyle = '#8fa3ba'; g.font = `600 ${11 * u}px Inter, system-ui, sans-serif`; g.fillText('UP', cx - R * 0.5, cy - R * 0.2); g.fillText('DN', cx - R * 0.5, cy + R * 0.2); g.fillText('×1000 ft/min', cx + R * 0.36, cy - R * 0.5); g.fillText('8 NM', cx, cy + rin - 11 * u); }
}

/* ---------- Geländeanzeige (EGPWS) auf dem Navigationsdisplay ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function terrBand(dft, gKm, low) {
  if (Math.abs(gKm - (RUN.rw ? RUN.rw.e : -9)) < ft(400) && dft < 0) return null;
  if (dft > 2000) return ['#ff2a2a', 8];
  if (dft > 1000) return ['#ffd21a', 8];
  if (dft > -low) return ['#ffd21a', 4];
  if (dft > -1000) return ['#1fd15a', 8];
  if (dft > -2000) return ['#1fd15a', 2.6];
  return null;
}
function drawTerr(c, small) {
  const g = c.getContext('2d'), W = c.width, H = c.height, u = W / 300;
  g.fillStyle = '#04070b'; g.fillRect(0, 0, W, H);
  const o = cur.own; if (!o) return;
  const RN = S.sc === 'gpws' ? 5 : 10, cx = W / 2, cy = H - 18 * u, k = (cy - 22 * u) / (RN * NM), cs = Math.max(2, Math.round((small ? 3 : 4) * u));
  const sh = Math.sin(o.hd), ch = Math.cos(o.hd), low = o.g > 0.5 ? 250 : 500, alert = S.sc === 'mtn' ? cur.st.a : 0, V = o.gs * KT;
  for (let j = 0, py = 0; py < cy; j++, py += cs) for (let i = 0, px = 0; px < W; i++, px += cs) {
    const rt = (px + cs / 2 - cx) / k, fw = (cy - py - cs / 2) / k, d = Math.hypot(rt, fw);
    if (d > RN * NM || Math.abs(Math.atan2(rt, fw)) > 62 * DEG) continue;
    const x = o.x + fw * sh + rt * ch, n = o.n + fw * ch - rt * sh, gk = terrKm(x, n), dft = ftOf(gk - o.h);
    if (alert && fw > 0) { // Gefahr im Vorausschau-Bereich: volle Farbe
      const tau = fw / V, w = 0.12 + fw * 0.05;
      if (tau <= 60 && Math.abs(rt) <= w * 1.6 && gk > o.h + o.v * tau - LA_MARGIN) { g.fillStyle = tau <= 30 && alert === 2 ? '#ff2a2a' : '#ffd21a'; g.fillRect(px, py, cs, cs); continue; }
    }
    const b = terrBand(dft, gk, low); if (!b) continue;
    if (BAYER[(j & 3) * 4 + (i & 3)] < b[1]) { g.fillStyle = b[0]; g.fillRect(px + 0.5, py + 0.5, cs - 1, cs - 1); }
  }
  // Ringe, Flugzeug, Schrift
  g.strokeStyle = 'rgba(235,242,250,.75)'; g.lineWidth = 1.2 * u; g.setLineDash([5 * u, 5 * u]);
  for (const f of [0.5, 1]) { g.beginPath(); g.arc(cx, cy, RN * NM * k * f, -Math.PI / 2 - 62 * DEG, -Math.PI / 2 + 62 * DEG); g.stroke(); }
  g.setLineDash([]);
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx, cy - 10 * u); g.lineTo(cx + 7 * u, cy + 8 * u); g.lineTo(cx, cy + 4 * u); g.lineTo(cx - 7 * u, cy + 8 * u); g.closePath(); g.fill();
  g.font = `700 ${12 * u}px Inter, system-ui, sans-serif`; g.textBaseline = 'top'; g.textAlign = 'left';
  g.fillStyle = '#35d3ff'; g.fillText('TERR', 8 * u, 7 * u);
  g.textAlign = 'center'; g.fillStyle = '#e8eef6'; g.fillText('HDG ' + String(Math.round(((o.hd / DEG) % 360 + 360) % 360)).padStart(3, '0') + '°', cx, 7 * u);
  g.textAlign = 'left'; g.font = `600 ${10.5 * u}px Inter, system-ui, sans-serif`; g.fillStyle = '#b9c6d6';
  g.fillText(String(RN / 2), cx + RN * NM * k * 0.5 * Math.sin(62 * DEG) + 3 * u, cy - RN * NM * k * 0.5 * Math.cos(62 * DEG) - 6 * u);
  g.fillText(String(RN) + ' NM', cx + RN * NM * k * Math.sin(62 * DEG) - 16 * u, cy - RN * NM * k * Math.cos(62 * DEG) - 16 * u);
  if (alert) { g.textAlign = 'right'; g.font = `800 ${(small ? 15 : 13) * u}px Inter, system-ui, sans-serif`; g.fillStyle = alert === 2 ? '#ff2a2a' : '#ffd21a'; g.fillText(alert === 2 ? 'PULL UP' : 'TERRAIN', W - 8 * u, 7 * u); }
}

/* ---------- Bildschirm oben rechts ---------- */
const hudCv = $('#hudCv');
function hudSize() {
  const ph = matchMedia('(max-width:820px)').matches, w = ph ? 140 : 224, h = S.sc === 'tcas' ? w : Math.round(w * 0.72), d = Math.min(2, devicePixelRatio || 1);
  if (hudCv.width !== w * d || hudCv.height !== h * d) { hudCv.width = w * d; hudCv.height = h * d; }
}
function drawHud() { hudSize(); if (S.sc === 'tcas') drawVSI(hudCv, true); else drawTerr(hudCv, true); }
function hudCaption() {
  const st = cur.st; if (!st) return '';
  if (S.sc === 'tcas') return st.ra ? 'RA: ' + raShort(st.ra) + ' · fly the green arc' : st.ta ? 'TA: traffic, look out' : st.coc ? 'Clear of conflict' : RUN.I.xp ? 'No alert yet' : 'TCAS sees nothing';
  if (S.sc === 'mtn') return st.a === 2 ? 'Warning: terrain within about 30 s' : st.a === 1 ? 'Caution: terrain within about 60 s' : 'Terrain colours relative to our altitude';
  return st.a ? st.a : fmt(st.ra) + ' ft above the ground';
}

/* ---------- Höhen über der Zeit (TCAS) ---------- */
function chartFrame(c) { const g = c.getContext('2d'), W = c.width, H = c.height, u = W / 640; g.clearRect(0, 0, W, H); return { g, W, H, u }; }
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#5a6b80';
function drawTL(c) {
  const { g, W, H, u } = chartFrame(c), L = 56 * u, Rr = W - 14 * u, Tp = 16 * u, B = H - 30 * u;
  const hs = RUN.own.concat(RUN.it).map(p => ftOf(p.h)), lo = Math.floor((Math.min(...hs) - 150) / 250) * 250, hi = Math.ceil((Math.max(...hs) + 150) / 250) * 250;
  const X = t => L + (Rr - L) * t / RUN.T, Yv = f => B - (B - Tp) * (f - lo) / (hi - lo), ink = css('--ar-text'), mut = css('--ar-muted'), bor = css('--ar-border');
  g.font = `500 ${11 * u}px Inter, system-ui, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'right'; g.lineWidth = 1 * u;
  for (let f = lo; f <= hi; f += 250) { const y = Yv(f); g.strokeStyle = bor; g.beginPath(); g.moveTo(L, y); g.lineTo(Rr, y); g.stroke(); if ((f % 500) === 0) { g.fillStyle = mut; g.fillText(fmt(f) + ' ft', L - 6 * u, y); } }
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (let t = 0; t <= RUN.T; t += 10) { g.fillStyle = mut; g.fillText(t + ' s', X(t), B + 7 * u); }
  // Ereignisse
  const mark = (t, col, txt, row) => { const x = X(t); g.strokeStyle = col; g.setLineDash([4 * u, 4 * u]); g.beginPath(); g.moveTo(x, Tp); g.lineTo(x, B); g.stroke(); g.setLineDash([]); g.fillStyle = col; g.font = `700 ${10.5 * u}px Inter, system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(txt, x + 3 * u, Tp + row * 13 * u); };
  for (const e of RUN.ev) {
    if (e.who === 'i') continue;
    if (e.k === 'ta') mark(e.t, '#d18a00', 'TA', 0);
    else if (e.k === 'ra') mark(e.t, '#e0364b', 'RA', 1);
    else if (e.k === 'rev') mark(e.t, '#e0364b', 'Reversal', 2);
    else if (e.k === 'inc') mark(e.t, '#e0364b', 'Increase', 2);
    else if (e.k === 'atc') mark(e.t, '#5a6b80', 'ATC', 3);
    else if (e.k === 'coc') mark(e.t, '#16a34a', 'Clear', 0);
  }
  // Wege
  const line = (arr, col, w) => { g.strokeStyle = col; g.lineWidth = w * u; g.beginPath(); arr.forEach((p, i) => { if (i % 5) return; const x = X(i * DT), y = Yv(ftOf(p.h)); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); };
  line(RUN.it, RUN.I.c, 2.6); line(RUN.own, C_OWN, 3);
  const c0 = RUN.cpa;
  if (c0) { const x = X(c0.t); g.strokeStyle = ink; g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(x, Yv(ftOf(c0.own.h))); g.lineTo(x, Yv(ftOf(c0.it.h))); g.stroke();
    g.fillStyle = ink; g.font = `700 ${11 * u}px Inter, system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(fmt(Math.round(ftOf(c0.dh) / 10) * 10) + ' ft', x + 5 * u, (Yv(ftOf(c0.own.h)) + Yv(ftOf(c0.it.h))) / 2); }
  // jetzt
  const xn = X(S.t); g.strokeStyle = ink; g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(xn, Tp - 6 * u); g.lineTo(xn, B); g.stroke();
  const o = cur.own, it = cur.it;
  for (const [p, col] of [[it, RUN.I.c], [o, C_OWN]]) { g.fillStyle = col; g.beginPath(); g.arc(xn, Yv(ftOf(p.h)), 4.5 * u, 0, 2 * Math.PI); g.fill(); }
}

/* ---------- Seitenansicht entlang des Wegs (Gelände) ---------- */
function alongOf(run) { const a = run.own[0], hd = a.hd; return p => (p.x - a.x) * Math.sin(hd) + (p.n - a.n) * Math.cos(hd); }
function drawSide(c) {
  const { g, W, H, u } = chartFrame(c), L = 56 * u, Rr = W - 12 * u, Tp = 14 * u, B = H - 28 * u;
  const run = RUN, a0 = run.own[0], hd = a0.hd, sh = Math.sin(hd), ch = Math.cos(hd), al = alongOf(run);
  const sEnd = al(run.own[run.own.length - 1]), s0 = -0.3, s1 = sEnd + (run.sc === 'mtn' ? 2.5 : 0.6);
  const ter = []; for (let i = 0; i <= 160; i++) { const s = s0 + (s1 - s0) * i / 160; ter.push([s, terrKm(a0.x + sh * s, a0.n + ch * s)]); }
  const hs = ter.map(p => p[1]).concat(run.own.map(p => p.h)).map(ftOf);
  const lo = Math.max(0, Math.floor((Math.min(...hs) - 300) / 500) * 500), hi = Math.ceil((Math.max(...hs) + 400) / 500) * 500;
  const X = s => L + (Rr - L) * (s - s0) / (s1 - s0), Yv = f => B - (B - Tp) * (f - lo) / (hi - lo), mut = css('--ar-muted'), bor = css('--ar-border'), ink = css('--ar-text');
  g.font = `500 ${11 * u}px Inter, system-ui, sans-serif`; g.lineWidth = 1 * u; g.textAlign = 'right'; g.textBaseline = 'middle';
  const stepF = hi - lo > 4000 ? 1000 : hi - lo > 1600 ? 500 : 250;
  for (let f = Math.ceil(lo / stepF) * stepF; f <= hi; f += stepF) { const y = Yv(f); g.strokeStyle = bor; g.beginPath(); g.moveTo(L, y); g.lineTo(Rr, y); g.stroke(); g.fillStyle = mut; g.fillText(fmt(f) + ' ft', L - 6 * u, y); }
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (let nm = 0; nm * NM <= s1; nm++) { if (nm * NM < s0) continue; g.fillStyle = mut; g.fillText(nm + ' NM', X(nm * NM), B + 7 * u); }
  // Gelände
  g.fillStyle = isDark() ? '#5b4a3a' : '#b79b78'; g.beginPath(); g.moveTo(X(s0), B); ter.forEach(([s, h]) => g.lineTo(X(s), Yv(ftOf(h)))); g.lineTo(X(s1), B); g.closePath(); g.fill();
  if (run.sc === 'gpws') {
    const W2 = run.rw, rs = q => q, e = ftOf(W2.e);
    g.strokeStyle = isDark() ? '#cfd8e3' : '#2a3442'; g.lineWidth = 4 * u; g.beginPath(); g.moveTo(X(0), Yv(e)); g.lineTo(X(Math.min(W2.L, s1)), Yv(e)); g.stroke();
    if (run.gv !== 'dontsink') { // Gleitweg und 1.3 Punkte darunter (Weg vom Start der Lage gemessen: Schwelle bei -s0 der Lage)
      const off = GPV[run.gv].s0;
      const gp = (q, deg) => e + 50 + Math.max(0, -q) * Math.tan(deg * DEG) / FT;
      for (const [deg, col, txt] of [[GS_DEG, '#16a34a', 'Glide path 3°'], [GS_DEG - 1.3 * DOT, '#d18a00', '1.3 dots low']]) {
        if (run.gv !== 'gs' && deg !== GS_DEG) continue;
        g.strokeStyle = col; g.lineWidth = 1.8 * u; g.setLineDash([6 * u, 5 * u]); g.beginPath();
        for (let i = 0; i <= 40; i++) { const q = off - 0.6 + (0 - off + 0.6) * i / 40, x = X(q - off); const y = Yv(gp(q, deg)); i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke(); g.setLineDash([]); g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.font = `700 ${10.5 * u}px Inter, system-ui, sans-serif`;
        g.fillText(txt, X(0.1), Yv(gp(off + 0.2, deg)) - 3 * u);
      }
    }
  }
  // Vergleichsweg ohne Reaktion
  if (run.sc === 'mtn' && run.resp !== 'none' && MTN_REF) { g.strokeStyle = mut; g.lineWidth = 1.6 * u; g.setLineDash([5 * u, 5 * u]); g.beginPath(); MTN_REF.own.forEach((p, i) => { if (i % 5) return; const x = X(al(p)), y = Yv(ftOf(p.h)); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); }
  // Vorausschau jetzt
  const o = cur.own;
  if (run.sc === 'mtn' && o && !(run.imp && S.t >= run.imp.t) && S.env) {
    for (const [t0, t1, col] of [[30, 60, 'rgba(245,180,0,.45)'], [0, 30, 'rgba(224,54,75,.5)']]) {
      g.fillStyle = col; g.beginPath();
      for (let i = 0; i <= 10; i++) { const tau = t0 + (t1 - t0) * i / 10; const x = X(al(o) + o.gs * KT * tau), y = Yv(ftOf(o.h + o.v * tau)); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      for (let i = 10; i >= 0; i--) { const tau = t0 + (t1 - t0) * i / 10; g.lineTo(X(al(o) + o.gs * KT * tau), Yv(ftOf(o.h + o.v * tau - LA_MARGIN))); }
      g.closePath(); g.fill();
    }
  }
  // Weg, farbig nach Warnung
  const colOf = i => { const s = run.st[i]; return run.sc === 'mtn' ? (s.a === 2 ? C_RA : s.a === 1 ? C_TA : C_OWN) : (s.a ? (/PULL|GEAR/.test(s.a) ? C_RA : C_TA) : C_OWN); };
  g.lineWidth = 3 * u; g.lineCap = 'round';
  const kNow = Math.round(S.t / DT);
  for (let i = 0; i + 2 < run.own.length; i += 2) {
    const p = run.own[i], q = run.own[i + 2]; if (run.st[i].imp) break;
    g.globalAlpha = i <= kNow ? 1 : 0.28; g.strokeStyle = colOf(i); g.beginPath(); g.moveTo(X(al(p)), Yv(ftOf(p.h))); g.lineTo(X(al(q)), Yv(ftOf(q.h))); g.stroke();
  }
  g.globalAlpha = 1; g.lineCap = 'butt';
  // Marken
  const pin = (t, txt, col, up) => { const p = sampleAt(run.own, t); if (!p) return; const x = X(al(p)), y = Yv(ftOf(p.h)); g.fillStyle = col; g.beginPath(); g.arc(x, y, 4 * u, 0, 2 * Math.PI); g.fill(); g.font = `700 ${10.5 * u}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = up ? 'bottom' : 'top'; g.fillText(txt, x, up ? y - 6 * u : y + 6 * u); };
  if (run.sc === 'mtn') {
    if (run.cauT) pin(run.cauT, 'Caution', '#d18a00', true);
    if (run.warnT > 0) pin(run.warnT, 'Warning', '#e0364b', false);
    if (MTN_REF && MTN_REF.m2 > 0 && (S.notes.m2 || run.resp === 'none')) { const p = sampleAt(MTN_REF.own, MTN_REF.m2); const x = X(al(p)), y = Yv(ftOf(p.h)); g.fillStyle = mut; g.beginPath(); g.arc(x, y, 4 * u, 0, 2 * Math.PI); g.fill(); g.font = `700 ${10.5 * u}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('Basic GPWS', x, y - 6 * u); }
    if (run.imp) { const x = X(al(run.imp)), y = Yv(ftOf(run.imp.h)); g.strokeStyle = '#e0364b'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(x - 6 * u, y - 6 * u); g.lineTo(x + 6 * u, y + 6 * u); g.moveTo(x + 6 * u, y - 6 * u); g.lineTo(x - 6 * u, y + 6 * u); g.stroke(); }
  } else {
    let lastK = '';
    for (const e of run.ev) { if (e.c === 'esc' || e.k === lastK) continue; lastK = e.k; pin(e.t, e.txt.split(',')[0], e.c === 'red' ? '#e0364b' : '#d18a00', true); }
  }
  if (o && !(run.imp && S.t >= run.imp.t)) { const x = X(al(o)), y = Yv(ftOf(o.h)); g.fillStyle = ink; g.beginPath(); g.arc(x, y, 5.5 * u, 0, 2 * Math.PI); g.fill(); g.fillStyle = C_OWN; g.beginPath(); g.arc(x, y, 3.5 * u, 0, 2 * Math.PI); g.fill(); }
}

/* ---------- Ereignislisten ---------- */
const EVC = { red: 'bad', amber: 'warn', green: 'good', atc: 'info', esc: 'info', imp: 'bad' };
function evList(el) {
  const seen = new Set(), rows = [];
  for (const e of RUN.ev) {
    const key = e.k + e.txt; if (seen.has(key) && (e.k === 'cau' || e.k === 'war' || e.k === 'gs' || e.k === 'tg' || e.k === 'ds' || e.k === 'sr' || e.k === 'pu')) continue; seen.add(key);
    const who = e.who === 'i' ? RUN.I.short : e.c === 'atc' ? 'ATC to us' : e.c === 'esc' || e.k === 'clr' ? 'Our crew' : e.c === 'imp' ? '' : S.sc === 'tcas' ? 'Our TCAS' : S.sc === 'mtn' && /TERRAIN/.test(e.txt) ? 'EGPWS' : 'GPWS';
    rows.push([e.t, `<button type="button" class="ev" data-t="${e.t.toFixed(1)}" style="--bg:var(--ar-${EVC[e.c] || 'info'}-bg,var(--ar-bg));--fg:var(--ar-${EVC[e.c] || 'info'},var(--ar-text))"><span>${e.t.toFixed(0)} s</span><b>${e.txt}</b><small>${who}</small></button>`]);
  }
  if (S.sc === 'tcas' && RUN.cpa) rows.push([RUN.cpa.t, `<button type="button" class="ev" data-t="${RUN.cpa.t.toFixed(1)}"><span>${RUN.cpa.t.toFixed(0)} s</span><b>Closest point: ${fmt(Math.round(ftOf(RUN.cpa.dh) / 10) * 10)} ft, ${f1(RUN.cpa.dr / NM)} NM</b><small>${RUN.cpa.dh < ft(300) ? 'near collision' : 'separated'}</small></button>`]);
  if (rows.length < 2 && S.sc === 'tcas') rows.unshift([0, '<p class="scrcap">No alert at all: TCAS cannot see this aircraft.</p>']);
  const h = rows.sort((a, b) => a[0] - b[0]).map(r => r[1]).join(''); if (el.innerHTML !== h) { el.innerHTML = h; el.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t - 0.6); S.play = true; syncUi(); })); }
}

/* ---------- Info ---------- */
function buildInfo() {
  $('#specs').innerHTML = [
    ['1030 / 1090 MHz', 'TCAS asks, the transponders answer'], ['TA · RA', 'traffic advisory · resolution advisory'], ['5 s · 0.25 g', 'response to the first RA'], ['2.5 s · 0.35 g', 'to a stronger or reversed RA'],
    ['1500 ft/min', 'climb or descend RA'], ['2500 ft/min', 'increase climb or descent'], ['below 1000 ft', 'above the ground: TA only, no RA'], ['14 NM', 'reliable surveillance range of TCAS II'],
    ['about 60 s', 'EGPWS caution: CAUTION TERRAIN'], ['about 30 s', 'EGPWS warning: TERRAIN, TERRAIN, PULL UP'], ['500 ft · 190 kt', 'Mode 4: TOO LOW, GEAR'], ['1.3 dots · 1000 ft', 'Mode 5: GLIDESLOPE (soft)'],
  ].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
  $('#slTab').innerHTML = '<thead><tr><th>Own altitude</th><th>Tau TA</th><th>Tau RA</th><th>ZTHR RA</th><th>ALIM</th></tr></thead><tbody>' + [
    ['below 1000 ft AGL', SLT[0]], ['1000–2350 ft AGL', SLT[1]], ['2350–5000 ft', SLT[2]], ['5000–10,000 ft', SLT[3]], ['10,000–20,000 ft', SLT[4]], ['20,000–42,000 ft', SLT[5]],
  ].map(([a, L]) => `<tr><td>${a}</td><td>${L[1]} s</td><td>${L[2] ? L[2] + ' s' : 'no RA'}</td><td>${L[6] ? L[6] + ' ft' : '–'}</td><td>${L[7] ? L[7] + ' ft' : '–'}</td></tr>`).join('') + '</tbody>';
}
