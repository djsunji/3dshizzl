// Anzeige: Beschriftungen im Bild, Bildschirm oben rechts, Listen und Erklärungen im Menü.

/* ---------- Beschriftungen ---------- */
const labels = $('#labels'), LB = [];
function mkLabel(html, cls, get, o) { const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labels.appendChild(d); const l = Object.assign({ d, get, pr: 5, show: () => S.labels }, o); LB.push(l); return l; }
const scOf = o => o.scale.x;
// In den Wetter-Ansichten nur das eigene Flugzeug und die Gewitter beschriften, sonst wird es zu voll
const wxView = () => S.view === 'ac' || S.view === 'storm' || S.view === 'shadow';
const stL = mkLabel('Ground radar<small>PSR and SSR · example position</small>', 'st', () => station.position.clone().add(new T.Vector3(0, 0.034 * scOf(station), 0)), { pr: 1, show: () => S.labels && !wxView() });
stL.d.style.setProperty('--c', '#0aa36b');
const aptL = mkLabel('Zurich airport', 'st', () => P3(0.3, -0.4, 0.44), { pr: 6, show: () => S.labels && !wxView() }); aptL.d.style.setProperty('--c', '#5a6b80');
TRAFFIC.forEach(a => { a.lbl = mkLabel('', 'ac' + (a.own ? ' own' : ''), () => MODELS[a.id].position.clone().add(new T.Vector3(0, 0.006 * scOf(MODELS[a.id]), 0)), { pr: a.own ? 0 : 2, ac: a, show: () => (S.labels && (a.own || !wxView())) || S.sel === a.id }); });
CELLS.forEach(c => { c.lbl = mkLabel(c.id, 'cell', () => P3(c.x, c.n, c.top + 0.4), { pr: 3, show: () => S.labels && S.clouds }); c.lbl.d.style.setProperty('--c', c.z >= 50 ? '#d61ec8' : c.z >= 45 ? '#e3262b' : '#c99a06'); if (c.z < 45) c.lbl.d.style.setProperty('--ink', '#1a1406'); });
const frzL = mkLabel('Freezing level<small>0 °C at about 13,000 ft</small>', 'note', () => P3(-40, -20, FRZ), { pr: 4, show: () => S.frz }); frzL.d.style.setProperty('--c', '#2f6fe4');
const linthL = mkLabel('Linth valley<small>hidden behind the hills</small>', 'note up', () => P3(39.8, -41, 1.6), { pr: 4, show: () => !!S.notes.linth }); linthL.d.style.setProperty('--c', '#e0364b');
const shadL = mkLabel('Radar shadow<small>cell B hides behind cell A</small>', 'note up', () => P3(CELL.B.x, CELL.B.n, 6.5), { pr: 2, show: () => !!S.notes.shad && S.trk === 'c' }); shadL.d.style.setProperty('--c', '#e0364b');
const gndL = mkLabel('Ground returns<small>the beam hits the ground here</small>', 'note up', () => G.gnd || P3(0, 0, 0), { pr: 2, show: () => !!G.gnd && S.mode === 'wx' && S.beams });
gndL.d.style.setProperty('--c', '#c99a06');
const echoL = mkLabel('', 'note up', () => { const s = S.echo && cur[S.echo.id]; return s ? P3(s.x, s.n, s.h) : P3(0, 0, 0); }, { pr: 0, show: () => !!S.echo && tSim - S.echo.t < ROT * 1.5 && !!S.pulse });
echoL.d.style.setProperty('--c', '#0aa36b');
const G = { gnd: null };
const v3 = new T.Vector3();
function updLabelText() {
  for (const a of TRAFFIC) {
    const s = cur[a.id]; if (!s) continue;
    const sq = sqOf(a), emg = a.id === 'c172' && SQ_TXT[sq];
    let t;
    if (a.own) t = `Our A321neo<small>${lvl(s.h)} · weather radar</small>`;
    else if (a.kind === 'jet') t = `${a.cs}<small>${lvl(s.h)} · Mode S</small>`;
    else if (a.kind === 'cessna') t = `Cessna ${a.cs}<small>${lvl(s.h)} · squawk ${sq}${emg ? ' · ' + emg.toLowerCase() : ''}</small>`;
    else if (a.kind === 'glider') t = `Glider<small>${lvl(s.h)} · no transponder</small>`;
    else t = `Helicopter<small>${fmt(S.heliAgl)} ft above the ground${s.vis ? '' : ' · hidden from the radar'}</small>`;
    if (a.lbl.d.innerHTML !== t) a.lbl.d.innerHTML = t;
    a.lbl.d.className = 'lbl ac' + (a.own ? ' own' : '') + (emg ? ' emg' : '') + (!s.vis && a.heli ? ' hid' : '');
  }
  if (S.echo) echoL.d.innerHTML = `Echo after ${fmt(S.echo.us)} µs<small>${fmt(S.echo.us)} ÷ 12.36 µs = ${f1(S.echo.d / NM)} NM</small>`;
}
// Schilder nicht unter die Anzeigen im Bild (Bildschirm oben rechts, Zeit, Ansichten): ein Stück daneben schieben, sonst ausblenden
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
    v3.copy(o.get()).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => (a.ac && a.ac.id === S.sel ? -1 : a.pr) - (b.ac && b.ac.id === S.sel ? -1 : b.pr)), kept = [], sr = stage.getBoundingClientRect(), obs = PANELS.map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) {
    let r = o.d.getBoundingClientRect();
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx && r.width < sr.width - 8) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top, bottom: r.bottom }; }
    r = besidePanels(o, r, sr, obs);
    if (!r || kept.some(k => r.left < k.right + 3 && r.right > k.left - 3 && r.top < k.bottom + 2 && r.bottom > k.top - 2)) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- Bildschirm oben rechts ---------- */
const hudCv = $('#hudCv');
function hudSize() {
  const ph = matchMedia('(max-width:820px)').matches, w = ph ? 140 : 236, h = S.hud === 'gnd' ? w : Math.round(w * 0.64), d = Math.min(2, devicePixelRatio || 1);
  if (hudCv.width !== w * d || hudCv.height !== h * d) { hudCv.width = w * d; hudCv.height = h * d; }
}
function hudCaption() {
  if (S.hud === 'gnd') return `${S.psr && S.ssr ? 'PSR + SSR' : S.psr ? 'PSR only' : S.ssr ? 'SSR only' : 'Radar off'} · ${S.ppiR} NM · MTI ${S.mti ? 'on' : 'off'}`;
  return `${S.mode === 'map' ? 'MAP' : 'WX'} · tilt ${S.tilt > 0 ? '+' : ''}${S.tilt}° · gain ${S.gain === 0 ? 'CAL' : S.gain + ' dB'} · ${S.wxR} NM`;
}
function drawHud() { hudSize(); if (S.hud === 'gnd') drawPPI(hudCv, true); else drawND(hudCv, true); }

/* ---------- Menü: Bodenradar ---------- */
function ppiKeys() {
  $('#ppiKeys').innerHTML = [['#9dffbf', 'x', 'Primary echo only'], ['#ffffff', 'sq', 'Primary + secondary'], ['#ffffff', 'sq op', 'Secondary only'], ['#4f86e8', '', 'Rain'], ['#969e78', '', 'Ground clutter'], ['#ffaa3c', '', 'Max. range of the PRF']]
    .map(([c, k, t]) => `<span><i class="${k}" style="--c:${c}"></i>${t}</span>`).join('');
}
function tgtList() {
  const rows = TRAFFIC.map(a => {
    const s = cur[a.id]; if (!s) return '';
    const L = paints[a.id], p = L[L.length - 1];
    let st, k;
    if (!s.vis) { st = 'Hidden by terrain'; k = 'bad'; }
    else if (p && p.psr && p.ssr) { st = 'PSR + SSR'; k = 'good'; }
    else if (p && p.ssr) { st = 'SSR only'; k = 'good'; }
    else if (p && p.psr) { st = 'PSR only'; k = 'warn'; }
    else { st = 'Not shown'; k = 'warn'; }
    const sub = a.own ? `${lvl(s.h)} · Mode S ${a.cs}` : a.kind === 'glider' ? `${lvl(s.h)} · no transponder` : a.kind === 'cessna' ? `${lvl(s.h)} · Mode A/C, squawk ${sqOf(a)}` : a.heli ? `${fmt(S.heliAgl)} ft above the ground · Mode S` : `${lvl(s.h)} · Mode S`;
    return `<div class="row" data-id="${a.id}" style="--c:${a.own ? '#d6246e' : a.tail || '#5a6b80'}"><i></i><div><b>${a.own ? 'Our A321neo' : a.kind === 'glider' ? 'Glider' : a.heli ? 'Helicopter' : a.cs + ' · ' + a.type}</b><small>${sub} · ${f1(s.d / NM)} NM</small></div><em style="--bg:var(--ar-${k}-bg);--fg:var(--ar-${k})">${st}</em></div>`;
  }).join('');
  const el = $('#tgtList'); if (el.innerHTML !== rows) el.innerHTML = rows;
}

/* ---------- Menü: Wetterradar ---------- */
function drawWxKey() {
  const rows = S.mode === 'map'
    ? [['#2ec4d6', 'Weak', 'fields, forest'], ['#f2d21b', 'Medium', 'towns, slopes'], ['#d61ec8', 'Strong', 'cities, steep hills'], ['#05080f', 'Black', 'lakes, shadow']]
    : [['#26b14a', 'Green', '20–30 dBZ · 1–4 mm/h'], ['#f2d21b', 'Yellow', '30–40 dBZ · 4–12 mm/h'], ['#e3262b', 'Red', '40–50 dBZ · 12–50 mm/h'], ['#d61ec8', 'Magenta', 'over 50 dBZ · hail']];
  $('#wxKey').innerHTML = rows.map(([c, a, b]) => `<div style="--c:${c}"><b></b><span>${a}</span>${b}</div>`).join('');
}
function sideCap() {
  const a = ownState(), R = S.wxR * NM, t = S.tilt * DEG, bw = BW * DEG, hAt = e => a.h + R * Math.tan(e) + curv(R);
  const fl = h => h < 0.3 ? 'the ground' : h * 1000 / 0.3048 >= 6000 ? 'FL' + String(Math.round(h / FT / 100)).padStart(3, '0') : fmt(Math.round(h / FT / 100) * 100) + ' ft';
  $('#sideCap').innerHTML = `At ${S.wxR} NM the middle of the beam is at <b>${fl(hAt(t))}</b>; the beam reaches from ${fl(hAt(t - bw / 2))} to ${fl(hAt(t + bw / 2))}. Rule of thumb: 1° of tilt moves the beam about 100 ft per NM. Heights in the picture are stretched.`;
}

/* ---------- Info ---------- */
function buildInfo() {
  $('#specs').innerHTML = [
    ['12.36 µs', 'radar mile: 1 NM out and back'], ['c ÷ (2 × PRF)', 'maximum unambiguous range'], ['1.23 (√h₁ + √h₂)', 'radar horizon in NM, heights in ft'], ['c × τ ÷ 2', 'range resolution (pulse length τ)'],
    ['1030 / 1090 MHz', 'SSR interrogation / reply'], ['4096', 'Mode A codes (0000 to 7777)'], ['100 ft', 'Mode C steps, 1013.25 hPa'], ['24 bit', 'Mode S address'],
    ['9.3 GHz', 'weather radar (X band, 3.2 cm)'], ['1° ≈ 100 ft / NM', 'tilt rule of thumb'], ['7500 · 7600 · 7700', 'hijack · radio failure · emergency'], ['about 18 s', 'Ident (SPI) after the pilot presses IDENT'],
  ].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
}
