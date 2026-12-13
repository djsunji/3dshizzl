// Anzeigen: Beschriftungen im Bild, Anzeige oben rechts, Himmelskarte, DOP, RAIM, gewählter Satellit, Systeme, Info.

/* ---------- Beschriftungen ---------- */
const labels = $('#labels'), LB = [];
function mkLabel(html, cls, get, o) { const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labels.appendChild(d); const l = Object.assign({ d, get, pr: 5, show: () => true }, o); LB.push(l); return l; }
const satName = s => s.sys === 'sbas' ? 'EGNOS ' + s.id : s.id;
SATS.forEach(s => { s.lbl = mkLabel(satName(s), 'sat', () => s.p, { sat: s, pr: 3, show: () => S.sys[s.sys] && (s.id === S.sel || s.id === S.fault && s.vis || SHOW.labels && (s.vis && (S.view === 'eu' || S.view === 'rx') || s.geo !== undefined && S.view === 'all')) }); });
const planeL = PLANES.map(p => mkLabel(p.sys === 'gps' ? String.fromCharCode(65 + p.pl) : SYS[p.sys].n, 'pl', () => planeTop(p, G.th), { pl: p, pr: 6,
  show: () => SHOW.labels && SHOW.orbits && S.sys[p.sys] && (S.view === 'all' || S.view === 'pole') && (onlyGps() ? p.sys === 'gps' : p.pl === 0) }));
const rxL = mkLabel('Aircraft over Zurich<small>FL350 · GNSS receiver</small>', 'rx', () => R0, { pr: 0, show: () => SHOW.labels || S.view === 'rx' });
STATIONS.forEach(st => { st.lbl = mkLabel(`${st.n}<small>${st.s}</small>`, 'st', () => st.p, { pr: st.big ? 2 : 4, show: () => SHOW.labels && (st.g === 'ctrl' ? S.ctrl : S.sys.sbas) }); st.lbl.d.style.setProperty('--c', st.c); });
const rimsL = mkLabel('Reference stations (RIMS)<small>about 40, places approximate</small>', 'st', () => rimsPins[6].p, { pr: 4, show: () => SHOW.labels && S.sys.sbas }); rimsL.d.style.setProperty('--c', '#9b8af0');
const geoL = mkLabel('Geostationary orbit<small>35,786 km above the equator</small>', 'note', () => new T.Vector3(Math.cos(-60 * DEG), 0, -Math.sin(-60 * DEG)).multiplyScalar(R_GEO), { pr: 5, show: () => SHOW.labels && SHOW.orbits && (S.sys.sbas || S.sys.bds) && S.view === 'all' }); geoL.d.style.setProperty('--c', '#8b7fd0');
const horL = mkLabel('Horizon of the aircraft', 'free', () => R0.clone().addScaledVector(dirAE(325, 0), HOR_R * 0.97), { pr: 5, show: () => SHOW.horizon && S.view === 'rx' && S.camId !== 'gbas' }); horL.d.style.setProperty('--c', '#5a6b80');
const maskL = mkLabel('', 'free', () => R0.clone().addScaledVector(dirAE(30, S.mask), HOR_R * 0.97), { pr: 4, show: () => SHOW.horizon && S.view === 'rx' && S.camId !== 'gbas' }); maskL.d.style.setProperty('--c', '#c07400');
const ionoL = mkLabel('Ionosphere<small>about 50 to 1000 km above the Earth</small>', 'note', () => R0.clone().addScaledVector(UP, IONO[1] - RE).addScaledVector(dirAE(150, 0), 1.6), { pr: 2, show: () => S.iono && SHOW.labels }); ionoL.d.style.setProperty('--c', '#9b5cf6');
const gbasL = mkLabel('GBAS at Zurich airport<small>corrections by VHF, about 23 NM around the airport</small>', 'note up', () => APT.clone().addScaledVector(EAST, GB_R * 1.05), { pr: 1, show: () => S.gbas }); gbasL.d.style.setProperty('--c', '#0fa37f');
const capL = [0, 1, 2, 3].map(k => mkLabel('', 'note', () => G.capC[k] || R0, { pr: 2, cap: k, show: () => S.caps && G.capC.length === 4 && S.view === 'rx' }));
capL.forEach((l, k) => l.d.style.setProperty('--c', CAPC[k]));
const fixL = mkLabel('', 'bad', () => G.capFix || R0, { pr: 1, show: () => S.caps && !!G.capFix });
const v3 = new T.Vector3(), _d = new T.Vector3();
function behind(p) { // liegt der Punkt von der Kamera aus hinter der Erde?
  _d.subVectors(p, camera.position); const L = _d.length(); _d.divideScalar(L);
  const b = camera.position.dot(_d), disc = b * b - camera.position.lengthSq() + RE * RE;
  if (disc <= 0) return false; const t1 = -b - Math.sqrt(disc); return t1 > 0 && t1 < L - 0.02;
}
function updLabelText() {
  maskL.d.textContent = 'Mask angle ' + S.mask + '°';
  G.capSats.forEach((s, k) => { capL[k].d.innerHTML = `Sphere around ${satName(s)}<small>radius ${fmt(s.pr * 1000)} km</small>`; });
  if (G.capFix) fixL.d.innerHTML = `Fix from 3 satellites<small>${fmt(G.capFix.distanceTo(R0) * 1000)} km wrong: the clock error is not solved</small>`;
  SATS.forEach(s => { const l = s.lbl, bad = s.id === S.fault && s.use && !s.excl;
    l.d.style.setProperty('--c', colOf(s)); l.d.style.setProperty('--ink', inkOn(colOf(s)));
    l.d.className = 'lbl sat' + (S.off.has(s.id) ? ' off' : s.excl ? ' ex' : bad ? ' bad' : s.vis && !s.inMask ? ' lo' : '') + (s.id === S.sel ? ' sel' : ''); });
  planeL.forEach(l => { l.d.style.setProperty('--c', colOf(l.pl.s)); l.d.style.setProperty('--ink', inkOn(colOf(l.pl.s))); });
}
// Schilder nicht unter die Anzeigen im Bild (Zeit, Zustand oben rechts, Ansichten): ein Stück daneben schieben, sonst ausblenden
const PANELS = ['#hud', '#timebar', '#camSeg'].map(s => $(s)).filter(Boolean);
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
    v3.copy(o.get());
    if (behind(v3)) { o.d.style.visibility = 'hidden'; continue; }
    v3.project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => (a.sat && a.sat.id === S.sel ? 1 : a.pr) - (b.sat && b.sat.id === S.sel ? 1 : b.pr)), kept = [], sr = stage.getBoundingClientRect(), obs = PANELS.map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) {
    let r = o.d.getBoundingClientRect();
    // Schilder am Rand ganz ins Bild schieben
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx && r.width < sr.width - 8) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top, bottom: r.bottom }; }
    r = besidePanels(o, r, sr, obs);
    if (!r || kept.some(k => r.left < k.right + 3 && r.right > k.left - 3 && r.top < k.bottom + 2 && r.bottom > k.top - 2)) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- RAIM ---------- */
const RAIM_ST = {
  ok: { s: 'RAIM: FDE available', l: 'Fault detection and exclusion available', d: () => `${G.nEff} measurements. With 6 or more, RAIM can find a faulty satellite and leave it out.`, k: 'good' },
  fd: { s: 'RAIM: detection only', l: 'Fault detection only (FD)', d: () => `${G.nEff} measurements. A faulty satellite would be noticed, but RAIM could not tell which one: an alert, no exclusion.`, k: 'warn' },
  na: { s: 'RAIM not available', l: 'RAIM not available', d: () => G.nUse >= 4 ? `${G.nEff} measurements: still a position, but no check of the satellites.` : 'Fewer than 4 satellites: no 3D position.', k: 'bad' },
  excl: { s: 'RAIM: fault excluded', l: `Faulty satellite detected and excluded`, d: () => `${satName(SAT[S.fault])} is left out. Navigation continues with ${G.nUse} satellites.`, k: 'good' },
  alert: { s: 'RAIM alert', l: 'Fault detected, cannot be excluded', d: () => 'Only 5 measurements: RAIM sees that something is wrong, but not which satellite. Warning to the crew: do not use GNSS for navigation.', k: 'bad' },
  undet: { s: 'Fault not detected!', l: 'Faulty satellite not detected', d: () => G.err ? `The position is about ${fmt(G.err.h)} m wrong sideways and ${fmt(G.err.v)} m in height, and nobody is warned.` : 'Too few satellites to check anything.', k: 'bad' },
};
const KC = k => `--bg:var(--ar-${k}-bg);--fg:var(--ar-${k})`;

/* ---------- Anzeige oben rechts ---------- */
const hudEl = $('#hud');
function hud() {
  const d = G.dop, q = d ? DOPQ(d.p) : null, r = RAIM_ST[G.raim], sel = S.sel && SAT[S.sel];
  hudEl.innerHTML = `<div class="top"><span class="clk">${hhmm(S.t)}<small>UTC</small></span><span class="nv">in use <b>${G.nUse}</b></span></div>`
    + `<div class="tiles"><div class="k" style="--q:${q ? q.c : 'var(--ar-muted)'}"><b>${d ? f1(d.p) : '–'}</b><span>PDOP</span></div><div><b>${d ? f1(d.h) : '–'}</b><span>HDOP</span></div><div><b>${d ? f1(d.v) : '–'}</b><span>VDOP</span></div></div>`
    + `<div class="sum">${G.nUse} satellites · PDOP ${d ? f1(d.p) : '–'}</div>`
    + `<div class="rm" style="${KC(r.k)}"><i></i>${r.s}</div>`
    + (sel ? `<div class="sum" style="display:block;margin-top:7px">${satName(sel)}: ${sel.vis ? `elevation ${Math.round(sel.el)}° · ${fmt(sel.rho * 1000)} km · ${f1(sel.rho / C_KM * 1e6)} ms` : 'below the horizon'}</div>` : '');
}

/* ---------- Himmelskarte ---------- */
const skyEl = $('#sky'), SC = 160, SR = 140, rEl = el => SR * (90 - el) / 90;
const xy = (az, el) => [SC + rEl(el) * Math.sin(az * DEG), SC - rEl(el) * Math.cos(az * DEG)];
function skyPlot() {
  const rm = rEl(S.mask);
  let h = `<circle class="bgc" cx="${SC}" cy="${SC}" r="${SR}"/>`
    + `<path class="maskf" fill-rule="evenodd" d="M${SC - SR} ${SC}a${SR} ${SR} 0 1 0 ${2 * SR} 0a${SR} ${SR} 0 1 0 ${-2 * SR} 0ZM${SC - rm} ${SC}a${rm} ${rm} 0 1 0 ${2 * rm} 0a${rm} ${rm} 0 1 0 ${-2 * rm} 0Z"/>`
    + [30, 60].map(e => `<circle class="ring" cx="${SC}" cy="${SC}" r="${rEl(e)}"/>`).join('')
    + `<path class="ax" d="M${SC} ${SC - SR}V${SC + SR}M${SC - SR} ${SC}H${SC + SR}"/>`
    + (S.mask > 0 ? `<circle class="mask" cx="${SC}" cy="${SC}" r="${rm}"/>` : '')
    + `<text class="c" x="${SC}" y="${SC - SR - 6}" text-anchor="middle">N</text><text class="c" x="${SC + SR + 8}" y="${SC + 4}" text-anchor="middle">E</text><text class="c" x="${SC}" y="${SC + SR + 15}" text-anchor="middle">S</text><text class="c" x="${SC - SR - 8}" y="${SC + 4}" text-anchor="middle">W</text>`
    + [30, 60].map(e => `<text x="${SC + 4}" y="${SC - rEl(e) - 3}">${e}°</text>`).join('') + `<text x="${SC + 4}" y="${SC - 3}">90°</text>`;
  // Spuren der nächsten Stunde
  const th1 = [];
  for (const s of SATS) { if (!s.vis || s.geo !== undefined) continue; const pts = []; for (let m = 0; m <= 60; m += 6) { const p = satPos(s, S.t + m * 60, theta(S.t + m * 60), new T.Vector3()); const d = p.sub(R0).normalize(); const el = Math.asin(d.dot(UP)) / DEG; if (el < 0) break; pts.push(xy((Math.atan2(d.dot(EAST), d.dot(NORTH)) / DEG + 360) % 360, el)); } if (pts.length > 1) th1.push(`<path class="trk" stroke="${colOf(s)}" d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}"/>`); }
  h += th1.join('');
  const list = SATS.filter(s => s.vis).sort((a, b) => (a.id === S.sel) - (b.id === S.sel) || (a.id === S.fault) - (b.id === S.fault));
  for (const s of list) {
    const [x, y] = xy(s.az, s.el), off = S.off.has(s.id), bad = s.id === S.fault && s.use && !s.excl;
    const c = bad ? '#e0364b' : s.excl ? '#5a6b80' : colOf(s), cls = 's' + (off ? ' off' : !s.inMask ? ' lo' : '');
    h += `<g class="${cls}" data-id="${s.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" role="button" aria-label="${satName(s)}">${s.id === S.sel ? '<circle class="selr" r="15"/>' : ''}`
      + (s.sys === 'sbas' ? `<rect x="-12" y="-9" width="24" height="18" rx="5" fill="${c}"/>` : `<circle r="11" fill="${c}" stroke="#fff" stroke-width="1.5"/>`)
      + `<text text-anchor="middle" dy="3">${s.excl ? '✕' : bad ? '!' : s.id}</text></g>`;
  }
  skyEl.innerHTML = h;
}
function skyLegend() {
  const on = SYS_KEYS.filter(k => S.sys[k]);
  $('#skyLegend').innerHTML = (onlyGps() && !S.sys.sbas ? PLANES.filter(p => p.sys === 'gps').map(p => `<span><i class="dot" style="--c:${PLC[p.pl]}"></i>Plane ${String.fromCharCode(65 + p.pl)}</span>`).join('') : on.map(k => `<span><i class="dot" style="--c:${SYS[k].c}"></i>${SYS[k].n}</span>`).join(''))
    + `<span><i class="dot" style="--c:#8c9cab;opacity:.5"></i>Below the mask</span><span><i class="dot" style="--c:#e0364b"></i>Faulty</span>`;
}

/* ---------- DOP, RAIM, gewählter Satellit ---------- */
function dopPanel() {
  const d = G.dop, q = d ? DOPQ(d.p) : null;
  $('#dops').innerHTML = [['g', 'GDOP'], ['p', 'PDOP'], ['h', 'HDOP'], ['v', 'VDOP'], ['t', 'TDOP']].map(([k, n]) => `<div${k === 'p' ? ` class="k" style="--q:${q ? q.c : 'var(--ar-muted)'}"` : ''}><b>${d ? f1(d[k]) : '–'}</b><span>${n}</span></div>`).join('');
  $('#dopNote').innerHTML = d ? `PDOP ${f1(d.p)}: <b style="color:${q.c}">${q.n}</b> geometry with ${G.nUse} satellites. Position error ≈ DOP × range error.` : `Only ${G.nUse} satellite${G.nUse === 1 ? '' : 's'} in use: no 3D position, no DOP.`;
  const r = RAIM_ST[G.raim];
  $('#raim').setAttribute('style', KC(r.k)); $('#raim').innerHTML = `<b>${r.l}</b><span>${r.d()}</span>`;
  $('#faultBtn').textContent = S.fault ? 'Repair the satellite' : 'Make a satellite faulty';
  $('#baroBtn').checked = S.baro;
}
function selDetail() {
  const s = S.sel && SAT[S.sel], el = $('#selDet');
  if (!s) { el.innerHTML = ''; return; }
  const st = !S.sys[s.sys] ? 'system switched off' : S.off.has(s.id) ? 'switched off' : !s.vis ? 'below the horizon' : !s.inMask ? 'below the mask angle, not used' : s.sys === 'sbas' ? 'sends corrections and integrity data' : s.excl ? 'excluded by RAIM' : s.id === S.fault ? 'faulty, still used' : 'in use';
  const pl = s.geo !== undefined ? 'geostationary, ' + Math.abs(s.geo) + '° ' + (s.geo < 0 ? 'W' : 'E') : s.sys === 'gps' ? 'plane ' + String.fromCharCode(65 + s.pl) : 'plane ' + (s.pl + 1);
  el.style.setProperty('--c', colOf(s));
  el.innerHTML = `<h4><i></i>${satName(s)} · ${SYS[s.sys].n}, ${pl}</h4><dl><dt>Status</dt><dd>${st}</dd>`
    + (s.vis ? `<dt>Elevation · azimuth</dt><dd>${Math.round(s.el)}° · ${String(Math.round(s.az) % 360).padStart(3, '0')}°</dd><dt>Distance</dt><dd>${fmt(s.rho * 1000)} km</dd><dt>Signal travel time</dt><dd>${(s.rho / C_KM * 1e6).toFixed(1)} ms</dd>` : '')
    + `<dt>Height above the Earth</dt><dd>${fmt((s.a - RE) * 1000)} km</dd></dl>`
    + (s.sys !== 'sbas' && S.sys[s.sys] ? `<div class="btns"><button type="button" class="btn" data-sa="off">${S.off.has(s.id) ? 'Switch on' : 'Switch off'}</button><button type="button" class="btn" data-sa="bad">${S.fault === s.id ? 'Repair' : 'Make faulty'}</button></div>` : '');
}

/* ---------- Systeme und Info ---------- */
function buildSystems() {
  $('#sysList').innerHTML = SYS_KEYS.map(k => { const y = SYS[k]; return `<div class="sysc" style="--c:${y.c}"><label class="hd"><i></i><span><b>${y.n}</b><small>${y.who}</small></span><input type="checkbox" class="ar-sw" data-sys="${k}"${S.sys[k] ? ' checked' : ''} aria-label="${y.n}"></label><dl class="facts">${y.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>${y.p}</p></div>`; }).join('');
}
function syncSystems() { $$('#sysList [data-sys]').forEach(i => { i.checked = !!S.sys[i.dataset.sys]; }); }
function buildInfo() {
  $('#specs').innerHTML = ['gps', 'gal', 'glo', 'bds'].map(k => { const y = SYS[k]; return `<li><b class="sysw"><i style="background:${y.c}"></i>${y.n}</b><span>${y.rows[1][1].split(',')[0]} · ${y.rows[2][1].replace(' (MEO)', '')} · ${y.rows[3][1].replace('about ', '')}</span></li>`; }).join('');
}
