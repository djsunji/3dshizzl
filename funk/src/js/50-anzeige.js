// Beschriftungen im Bild, Anzeige oben rechts, Werte in den Reitern, CPDLC-Nachrichten.

/* ---------- Beschriftungen ---------- */
const labels = $('#labels'), LB = [];
function mkLabel(html, cls, get, o) { const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labels.appendChild(d); const l = Object.assign({ d, get, pr: 5, show: () => true }, o); LB.push(l); return l; }
const isHf = () => S.view === 'hf' || S.view === 'globe';
const balL = mkLabel('Shanwick Radio<small>HF and VHF, Ballygreen</small>', 'st', () => S.view === 'vhf' ? atV(0, S.hs * FT + 2) : at(0, 25), { pr: 1, show: () => S.view !== 'sat' }); balL.d.style.setProperty('--c', '#e6edf7');
const ganL = mkLabel('Gander', 'st', () => PLACES.gan.p, { pr: 3, show: () => S.view !== 'vhf' }); ganL.d.style.setProperty('--c', '#38bdf8');
const jfkL = mkLabel('New York', 'st', () => PLACES.jfk.p, { pr: 6, show: () => S.view === 'globe' || S.view === 'sat' }); jfkL.d.style.setProperty('--c', '#94a3b8');
const pikL = mkLabel('Shanwick OAC<small>Prestwick</small>', 'st', () => PLACES.pik.p, { pr: 2, show: () => S.view === 'sat' }); pikL.d.style.setProperty('--c', '#38bdf8');
const gesL = mkLabel('Ground earth station', 'st', () => PLACES.ges.p, { pr: 3, show: () => S.view === 'sat' }); gesL.d.style.setProperty('--c', '#f0abfc');
const w30L = mkLabel('30°W', 'free', () => at(S30W, 0), { pr: 7, show: () => S.view === 'hf' || S.view === 'sat' }); w30L.d.style.setProperty('--c', '#c7d2fe');
const LAYER_L = ['D', 'E', 'F1', 'F2'].map((k, i) => { const l = mkLabel(k + ' layer', 'lay', () => { const L = layers(S.dayK)[i]; return at(S1 - 560, (L.lo + L.hi) / 2); }, { pr: 2, show: () => isHf() && S.layers && (k === 'F2' || layers(S.dayK)[i].on > 0.45) }); l.d.style.setProperty('--c', COL[k]); return l; });
const HKM = [100, 200, 300, 400].map(h => mkLabel(h + ' km', 'free', () => at(S1 - 90, h), { pr: 9, show: () => S.view === 'hf' }));
const groundL = mkLabel('Ground wave', 'note', () => at(Math.min(G.P.ground, S1) * 0.5, 4), { pr: 3, show: () => S.view === 'hf' && S.rays }); groundL.d.style.setProperty('--c', COL.ground);
const deadL = mkLabel('Dead zone', 'note dn', () => at((G.P.dead[0] + Math.min(G.P.dead[1], S1)) / 2, 2), { pr: 2, show: () => S.view === 'hf' && S.rays && !!G.P.dead }); deadL.d.style.setProperty('--c', COL.dead);
const skipL = mkLabel('Skip distance', 'note dn', () => at(Math.min(G.P.skip, S1 - 60), 2), { pr: 2, show: () => S.view === 'hf' && S.rays && G.P.sky && G.P.skip > 60 && G.P.skip < S1 - 60 }); skipL.d.style.setProperty('--c', COL.crit);
const acL = mkLabel('Aircraft', 'ac', () => ACP, { pr: 0, data: 1 });
const losL = mkLabel('Line of sight', 'note', () => { const q = losPoint(S.d, S.hs * FT, S.alt * FT, 0.5); return atV(q.s, Math.max(q.h, 0) + 1); }, { pr: 2, show: () => S.view === 'vhf' });
const horL = mkLabel('Radio horizon', 'note dn', () => atV(HOR.ac, 0), { pr: 3, show: () => S.view === 'vhf' && S.alt > 0 && HOR.ac > S0 }); horL.d.style.setProperty('--c', '#e2e8f0'); losL.d.style.setProperty('--c', COL.vhf);
const rngL = mkLabel('', 'note', () => atV(G.vhfNm * NM, S.alt * FT), { pr: 3, show: () => S.view === 'vhf' && G.vhfNm * NM < S1 }); rngL.d.style.setProperty('--c', COL.vhf);
const geoL = mkLabel('Geostationary satellite<small>35,786 km above the equator</small>', 'st', () => geoSat.position, { pr: 1, show: () => S.geo && (S.view === 'sat' || S.view === 'globe') }); geoL.d.style.setProperty('--c', COL.sat);
const iriL = mkLabel('Iridium<small>66 satellites, 780 km</small>', 'st', () => { const r = G.iriNear; return r ? r.p : ACP; }, { pr: 2, show: () => S.iri && S.view === 'sat' && !!G.iriNear }); iriL.d.style.setProperty('--c', COL.iri);
const v3 = new T.Vector3(), _d = new T.Vector3();
function behind(p) { // liegt der Punkt von der Kamera aus hinter der Erde?
  _d.subVectors(p, camera.position); const L = _d.length(); _d.divideScalar(L);
  const b = camera.position.dot(_d), disc = b * b - camera.position.lengthSq() + RE * RE;
  if (disc <= 0) return false; const t1 = -b - Math.sqrt(disc); return t1 > 0 && t1 < L - 0.02;
}
function updLabelText() {
  LAYER_L[3].d.textContent = S.dayK < 0.5 ? 'F layer' : 'F2 layer';
  rngL.d.innerHTML = `VHF range at FL${Math.round(S.alt / 100).toString().padStart(3, '0')}<small>${fmt(G.vhfNm)} NM</small>`;
  const rc = G.rx, sub = S.view === 'vhf' ? (G.vhfOk ? 'VHF contact' : 'out of VHF range') : S.view === 'sat' ? (S.geo || S.iri ? 'SATCOM data link' : 'no satellite') : rc.how === 'ground' ? 'ground wave' : rc.how === 'sky' ? 'sky wave' : rc.how === 'dead' ? 'in the dead zone' : 'no signal';
  const bad = S.view === 'vhf' ? !G.vhfOk : S.view === 'sat' ? !(S.geo || S.iri) : !(rc.how === 'ground' || rc.how === 'sky');
  acL.d.innerHTML = `Aircraft<small>${sub}</small>`; acL.d.classList.toggle('bad', bad);
}
// Schilder nicht unter die Anzeigen im Bild: ein Stück daneben schieben, sonst ausblenden
const PANELS = ['#hud', '#timebar', '#camSeg', '.ar-fk'].map(s => () => $(s));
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
  const shown = LB.filter(o => o.d.style.visibility === 'visible' && o.d.getAttribute('data-ar-f') !== 'hide').sort((a, b) => a.pr - b.pr), kept = [], sr = stage.getBoundingClientRect();
  const obs = PANELS.map(f => f()).filter(Boolean).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) {
    let r = o.d.getBoundingClientRect();
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx && r.width < sr.width - 8) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top, bottom: r.bottom }; }
    r = besidePanels(o, r, sr, obs);
    if (!r || kept.some(k => r.left < k.right + 3 && r.right > k.left - 3 && r.top < k.bottom + 2 && r.bottom > k.top - 2)) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- Anzeige oben rechts ---------- */
const hudEl = $('#hud');
const KC = k => `--bg:var(--ar-${k}-bg);--fg:var(--ar-${k})`;
const posTxt = () => { const u = dirAt(S.d), la = latOf(u), lo = lonOf(u); return `${Math.round(Math.abs(la))}°${la >= 0 ? 'N' : 'S'} ${String(Math.round(Math.abs(lo))).padStart(3, '0')}°${lo >= 0 ? 'E' : 'W'}`; };
function rxText() {
  const rc = G.rx, P = G.P;
  if (rc.how === 'ground') return { k: 'good', s: 'Ground wave', l: 'The aircraft is inside the range of the ground wave.' };
  if (rc.how === 'sky') return { k: 'good', s: `Sky wave, ${rc.hops} hop${rc.hops > 1 ? 's' : ''} (${rc.layer === 'F2' && S.dayK < 0.5 ? 'F' : rc.layer} layer)`, l: `Reflected ${rc.hops > 1 ? rc.hops + ' times' : 'once'} by the ionosphere.` };
  if (rc.how === 'dead') return { k: 'bad', s: 'Dead zone: no signal', l: 'Too far for the ground wave, too close for the sky wave.' };
  if (!P.sky) return { k: 'bad', s: P.nAbs > P.nEsc ? 'Absorbed in the D layer' : 'Above the MUF: no sky wave', l: P.nAbs > P.nEsc ? 'By day the D layer swallows the low frequencies.' : 'Every ray goes through the ionosphere into space.' };
  return { k: 'warn', s: 'Beyond the sky wave', l: 'Farther than the hops reach.' };
}
function hud() {
  const P = G.P, d = S.d;
  if (S.view === 'vhf') {
    const ok = G.vhfOk;
    hudEl.innerHTML = `<div class="top"><span class="big">VHF ${fmt(G.vhfNm)}<small>NM</small></span><span class="nv">${S.dayK > 0.5 ? 'Day' : 'Night'}</span></div>`
      + `<div class="fx">1.23 × (√${fmt(S.alt)} + √${fmt(S.hs)})</div>`
      + `<div class="tiles"><div><b>FL${Math.round(S.alt / 100).toString().padStart(3, '0')}</b><span>Aircraft</span></div><div><b>${fmt(S.hs)}</b><span>ft station</span></div><div class="k" style="--q:${ok ? 'var(--ar-good)' : 'var(--ar-bad)'}"><b>${nm(d)}</b><span>NM away</span></div></div>`
      + `<div class="sum">${nm(d)} NM · range ${fmt(G.vhfNm)} NM</div>`
      + `<div class="rm" style="${KC(ok ? 'good' : 'bad')}"><i></i>${ok ? 'In line of sight: VHF contact' : 'Behind the curve of the Earth'}</div>`;
    return;
  }
  if (S.view === 'sat') {
    const atc = d > S30W ? 'Gander (CZQX)' : 'Shanwick (EGGX)', via = [S.geo && 'geostationary', S.iri && 'Iridium'].filter(Boolean).join(' + ');
    hudEl.innerHTML = `<div class="top"><span class="big">SATCOM</span><span class="nv">${posTxt()}</span></div>`
      + `<div class="tiles"><div><b>${via ? '1.6' : '–'}</b><span>GHz, L-band</span></div><div><b>FL${Math.round(S.alt / 100).toString().padStart(3, '0')}</b><span>Aircraft</span></div><div><b>${CP.logon || '–'}</b><span>Logged on</span></div></div>`
      + `<div class="sum">${posTxt()} · ${atc}</div>`
      + `<div class="rm" style="${KC(via ? 'good' : 'bad')}"><i></i>${via ? 'CPDLC via ' + via : 'No satellite: HF voice only'}</div>`;
    return;
  }
  const r = rxText();
  hudEl.innerHTML = `<div class="top"><span class="big">${fTxt(S.f)}</span><span class="nv">${bandOf(S.f)} · ${S.dayK > 0.5 ? 'Day' : 'Night'}</span></div>`
    + `<div class="tiles"><div><b>${P.sky ? nm(P.skip) : '–'}</b><span>Skip NM</span></div><div><b>${nm(P.ground)}</b><span>Ground NM</span></div><div class="k" style="--q:var(--ar-${r.k})"><b>${nm(d)}</b><span>Aircraft NM</span></div></div>`
    + `<div class="sum">Skip ${P.sky ? nm(P.skip) + ' NM' : '–'} · aircraft ${nm(d)} NM</div>`
    + `<div class="rm" style="${KC(r.k)}"><i></i>${r.s}</div>`
    + (G.muf ? `<div class="mf">MUF ${f1(G.muf)} MHz${G.luf ? ' · LUF ' + f1(G.luf) + ' MHz' : ''} <small>for ${nm(d)} NM</small></div>` : '');
}

/* ---------- Werte in den Reitern ---------- */
function hfPanel() {
  const P = G.P, r = rxText();
  $('#hfVals').innerHTML = `<div><dt>Band, wavelength</dt><dd>${bandOf(S.f)}, ${lambdaM(S.f) >= 10 ? fmt(lambdaM(S.f)) : f1(lambdaM(S.f))} m</dd></div>`
    + `<div><dt>Ground wave</dt><dd>${nm(P.ground)} NM</dd></div>`
    + `<div><dt>Skip distance</dt><dd>${P.sky ? (P.skip < 30 ? 'none (below fc)' : nm(P.skip) + ' NM') : 'no sky wave'}</dd></div>`
    + `<div><dt>Dead zone</dt><dd>${P.dead ? nm(P.dead[0]) + '–' + nm(P.dead[1]) + ' NM' : 'none'}</dd></div>`
    + `<div><dt>One hop reaches</dt><dd>${P.sky ? nm(P.far) + ' NM' : '–'}</dd></div>`
    + `<div><dt>MUF for the aircraft</dt><dd>${G.muf ? f1(G.muf) + ' MHz' : 'more than 1 hop'}</dd></div>`
    + `<div><dt>LUF for the aircraft</dt><dd>${S.dayK < 0.5 ? 'none at night' : G.luf ? f1(G.luf) + ' MHz' : '–'}</dd></div>`;
  $('#hfRx').innerHTML = `<b>${r.s}</b><span>${r.l}</span>`; $('#hfRx').setAttribute('style', KC(r.k));
}
function vhfPanel() {
  $('#vhfVals').innerHTML = `<div><dt>Aircraft</dt><dd>${fmt(S.alt)} ft → ${f1(1.23 * Math.sqrt(S.alt))} NM</dd></div>`
    + `<div><dt>Station</dt><dd>${fmt(S.hs)} ft → ${f1(1.23 * Math.sqrt(S.hs))} NM</dd></div>`
    + `<div><dt>Range (sum)</dt><dd>${fmt(G.vhfNm)} NM</dd></div>`
    + `<div><dt>Distance</dt><dd>${nm(S.d)} NM</dd></div>`;
  $('#vhfRx').innerHTML = G.vhfOk ? '<b>In line of sight</b><span>The aircraft can talk to the station.</span>' : '<b>Out of range</b><span>The straight line between them passes under the curve of the Earth.</span>';
  $('#vhfRx').setAttribute('style', KC(G.vhfOk ? 'good' : 'bad'));
}

/* ---------- CPDLC ---------- */
const CP = { logon: null, log: [], min: 14 * 60 + 2, busy: 0 };
function cpMsg(dir, t) { CP.min += 1 + Math.round(rnd() * 2); CP.log.push({ dir, t, at: String(Math.floor(CP.min / 60) % 24).padStart(2, '0') + String(CP.min % 60).padStart(2, '0') + 'Z' }); if (CP.log.length > 7) CP.log.shift(); G.pulse = performance.now(); }
function cpAct(a) {
  if (!S.geo && !S.iri) { cpMsg('sys', 'NO SATCOM: USE HF VOICE'); cpPanel(); return; }
  const centre = S.d > S30W ? 'CZQX' : 'EGGX', name = centre === 'CZQX' ? 'GANDER' : 'SHANWICK';
  if (a === 'logon') {
    if (CP.logon) { cpMsg('sys', 'ALREADY LOGGED ON TO ' + CP.logon); }
    else { cpMsg('dn', 'LOGON ' + centre); cpMsg('up', 'CONNECTED · CURRENT DATA AUTHORITY ' + name); cpMsg('up', 'ADS-C: POSITION REPORT EVERY 14 MIN'); CP.logon = centre; }
  } else if (!CP.logon) cpMsg('sys', 'LOG ON FIRST');
  else if (a === 'climb') { const to = S.alt >= 37000 ? 39000 : 37000; cpMsg('dn', `REQUEST CLIMB TO FL${to / 100}`); cpMsg('up', `CLIMB TO AND MAINTAIN FL${to / 100}`); cpMsg('dn', 'WILCO'); S.alt = to; }
  else if (a === 'pos') cpMsg('dn', `ADS-C ${posTxt().replace(/[° ]/g, '')} FL${Math.round(S.alt / 100)}`);
  else if (a === 'xfer') {
    if (CP.logon === 'CZQX') cpMsg('sys', 'ALREADY WITH GANDER');
    else { S.d = Math.max(S.d, S30W + 120); cpMsg('up', 'NEXT DATA AUTHORITY GANDER'); cpMsg('up', 'SHANWICK: END SERVICE'); cpMsg('up', 'CURRENT DATA AUTHORITY GANDER'); CP.logon = 'CZQX'; }
  }
  needCompute = true; syncUi(); cpPanel();
}
function cpPanel() {
  const html = CP.log.length ? CP.log.map(m => `<div class="${m.dir}"><time>${m.at}</time>${m.dir === 'up' ? '↓' : m.dir === 'dn' ? '↑' : '·'} ${m.t}</div>`).join('') : '<div class="sys">NO CONNECTION · LOG ON TO START</div>';
  $$('#cpdlc, .cplog').forEach(e => { e.innerHTML = html; e.scrollTop = e.scrollHeight; });
}

/* ---------- Info: Frequenzbänder ---------- */
const BAND_USE = [
  ['VLF', '3–30 kHz', '–'], ['LF', '30–300 kHz', 'NDB (from 190 kHz)'], ['MF', '300 kHz–3 MHz', 'NDB up to 1750 kHz, AM broadcast'],
  ['HF', '3–30 MHz', 'HF voice on oceanic routes (2.8–22 MHz), HF data link'], ['VHF', '30–300 MHz', 'Marker 75 MHz, VOR and ILS localiser 108–118 MHz, VHF COM 118–137 MHz'],
  ['UHF', '300 MHz–3 GHz', 'Glide path 329–335 MHz, DME 960–1215 MHz, SSR 1030/1090 MHz, GNSS, SATCOM L-band'], ['SHF', '3–30 GHz', 'Radio altimeter 4.3 GHz, weather radar 9.3 GHz'],
];
function buildInfo() {
  $('#bands').innerHTML = BAND_USE.map(([b, r, u]) => `<div><dt><b>${b}</b> ${r}</dt><dd>${u}</dd></div>`).join('');
}
