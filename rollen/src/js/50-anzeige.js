// Anzeigen: Flugplatzkarte im Bild (Norden oben, eigene Position, Freigabe, Hot Spots, Haltebalken), Funkverlauf, Werte, Ansage.
const setOut = (id, h) => { const e = $(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const MAP = (() => {
  const c = $('#mapCv'), g = c.getContext('2d'); let W = 0, Hh = 0, dpr = 1;
  const X0 = -260, X1 = 2960, Z0 = -960, Z1 = 560;                              // Ausschnitt in m
  let k = 1, ox = 0, oy = 0;
  const px = x => ox + (X1 - x) * k, py = z => oy + (Z1 - z) * k;                // Westen links, Norden oben
  function size() { const w = c.clientWidth || 260, h = Math.round(w * 0.56); dpr = Math.min(2, devicePixelRatio || 1); W = w; Hh = h; c.width = w * dpr; c.height = h * dpr; c.style.height = h + 'px'; }
  let zoom = matchMedia('(max-width:820px)').matches ? 1 : 0;                     // am Handy ist die Karte klein: gleich nah
  function draw() {
    if (!W) size(); const d = isDark(), p = cur; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // nah am Flugzeug: Ausschnitt von 1100 m, sonst der ganze Platz
    if (zoom && p) { k = W / 1300; ox = W / 2 - (X1 - p.nx) * k; oy = Hh * 0.5 - (Z1 - p.nz) * k; } else { k = Math.min(W / (X1 - X0), Hh / (Z1 - Z0)); ox = (W - (X1 - X0) * k) / 2; oy = (Hh - (Z1 - Z0) * k) / 2; }
    g.fillStyle = d ? '#101a2b' : '#f4f7fa'; g.fillRect(0, 0, W, Hh);
    const line = (a, b, w, col) => { g.strokeStyle = col; g.lineWidth = Math.max(1, w * k); g.beginPath(); g.moveTo(px(a[0]), py(a[1])); g.lineTo(px(b[0]), py(b[1])); g.stroke(); };
    const tw = d ? '#4a5870' : '#b9c3cf', rw = d ? '#c9d3e2' : '#2a313b';
    g.fillStyle = tw; g.fillRect(px(1660), py(APZ), 880 * k, 187 * k); const w = zoom ? 23 : 34;
    line([14, X.AZ], [2786, X.AZ], w, tw); for (const x of [14, 900, 1650, 2786]) line([x, X.AZ], [x, 0], w, tw); for (const x of [900, 1400]) line([x, APZ], [x, X.AZ], w, tw);
    g.fillStyle = d ? '#75839a' : '#8d98a5'; g.fillRect(px(1470), py(-437), 640 * k, 40 * k); g.beginPath(); g.arc(px(TOWER.x), py(TOWER.z), Math.max(2.5, 14 * k), 0, TAU); g.fill();
    line(X.N.XS, X.N.XN, zoom ? 30 : 42, rw); line([0, 0], [2800, 0], zoom ? 45 : 56, rw);
    // Freigabe: grüner Weg
    if (S.mode === 'taxi') { const e = wayEnd(); g.strokeStyle = '#19b45a'; g.lineWidth = zoom ? 4 : 3; g.lineCap = 'round'; g.beginPath(); for (let s = S.s, i = 0; s <= e; s += 10, i++) { const q = X.poseAt(PATH, s); i ? g.lineTo(px(q.nx), py(q.nz)) : g.moveTo(px(q.nx), py(q.nz)); } if (!S.free || S.goal) g.stroke(); g.lineCap = 'butt'; }
    for (const h of X.HOLDS) if (h.pat === 'A' || (h.pat === 'B' && S.tod === 'lvp')) { const on = BARS[h.id].lit, q = zoom ? 20 : 34; g.strokeStyle = on ? '#e0364b' : '#19b45a'; g.lineWidth = zoom ? 3.5 : 2.5; g.beginPath(); g.moveTo(px(h.x - h.uz * q), py(h.z + h.ux * q)); g.lineTo(px(h.x + h.uz * q), py(h.z - h.ux * q)); g.stroke(); }
    g.strokeStyle = '#e8730c'; g.lineWidth = 2; for (const h of X.HOT) { g.beginPath(); g.arc(px(h.x), py(h.z), (h.r + 25) * k, 0, TAU); g.stroke(); }
    const txt = (t, x, z, col, s, bg) => { g.font = `700 ${s || 10}px ${'Inter, system-ui, sans-serif'}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const m = g.measureText(t).width; if (bg) { g.fillStyle = bg; g.fillRect(px(x) - m / 2 - 2, py(z) - (s || 10) * 0.62, m + 4, (s || 10) * 1.24); } g.fillStyle = col; g.fillText(t, px(x), py(z)); };
    const y1 = '#ffd21f', bk = '#111214', f = zoom ? 10 : 9;
    if (zoom) { txt('A', 1180, X.AZ, y1, f, bk); txt('A', 180, X.AZ, y1, f, bk); } txt('A', 2250, X.AZ, y1, f, bk);
    txt('A1', 14 - (zoom ? 40 : 130), -105, y1, f, bk); txt('B', 900, zoom ? -45 : -85, y1, f, bk); txt('C', 1650, zoom ? -110 : -85, y1, f, bk); txt('D', 2786 + (zoom ? 30 : 95), -110, y1, f, bk);
    txt('N1', 900, zoom ? -225 : -262, y1, f, bk); txt('N2', 1400, zoom ? -225 : -262, y1, f, bk);
    const ink = d ? '#eaf1fb' : '#0e1b2c'; txt('27', -130, 0, ink, f + 1); txt('09', 2800 + 95, 60, ink, f + 1); txt('33', X.N.XS[0] - 30, X.N.XS[1] + 5, ink, f + 1, d ? '#101a2b' : '#f4f7fa'); txt('15', X.N.XN[0] + 10, X.N.XN[1] + 35, ink, f + 1);
    txt('HS 1', 900 + (zoom ? 150 : 0), zoom ? -130 : 115, '#e8730c', f); txt('HS 2', 350 + (zoom ? -150 : 90), zoom ? -130 : -345, '#e8730c', f);
    const ac = (q, col, s) => { const a = Math.atan2(q.dx, q.dz); g.save(); g.translate(px(q.nx === undefined ? q.x : q.x), py(q.z)); g.rotate(-a); g.scale(s, s); g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); for (const [i, v] of [[0, -8], [1.6, -4], [1.6, -1.5], [8, 3], [8, 4.6], [1.5, 2.6], [1.2, 6], [3.4, 8], [3.4, 9], [0, 8.4], [-3.4, 9], [-3.4, 8], [-1.2, 6], [-1.5, 2.6], [-8, 4.6], [-8, 3], [-1.6, -1.5], [-1.6, -4]].entries()) i ? g.lineTo(...v) : g.moveTo(...v); g.closePath(); g.fill(); g.stroke(); g.restore(); };
    if (S.traffic && trP && trP.x > X0) { if (S.traffic === 'car') { g.fillStyle = '#e8a10c'; g.fillRect(px(trP.x) - 3, py(trP.z) - 3, 6, 6); } else ac(trP, '#7c3aed', 0.85); }
    if (p) ac(p, C.own, 1);
    g.fillStyle = ink; g.font = '700 9px Inter, system-ui'; g.textAlign = 'center'; g.fillText('N', W - 11, 9); g.beginPath(); g.moveTo(W - 11, 14); g.lineTo(W - 14.5, 24); g.lineTo(W - 7.5, 24); g.fill();
  }
  c.addEventListener('click', () => { zoom = zoom ? 0 : 1; draw(); });
  return { draw, size: () => { W = 0; }, set zoom(v) { zoom = v ? 1 : 0; } };
})();

/* ---------- Werte ---------- */
const row = (a, b, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${a}</td><td class="${c || 'ok'}">${b}</td></tr>`;
function whereAmI() {
  const p = cur; if (!p) return '';
  if (S.air && S.mode === 'gun') return 'Final 27'; if (S.mode === 'stand' || S.mode === 'push') return p.nz > X.TLZ - 6 && p.dx < -0.8 ? 'Apron' : 'Stand 21';
  if (p.y > 1) return 'Airborne'; if (Math.abs(p.nz) < RW.H) return 'Runway 27'; if (X.distX2(p.nx, p.nz) < 17) return 'Runway 15-33';
  if (p.nz < APZ) return 'Apron'; if (p.nz < X.AZ - 14) return 'Taxiway ' + (p.nx > 1100 ? 'N2' : 'N1'); if (p.nz < X.AZ + 14) return 'Taxiway A';
  return 'Taxiway ' + (p.nx < 200 ? 'A1' : p.nx < 1200 ? 'B' : p.nx < 2000 ? 'C' : 'D');
}
function hudHtml() {
  const L = X.LIGHTS.find(l => l.id === S.sig);
  if (S.mode === 'gun') return row('Aircraft', S.air ? 'in flight' : 'on the ground') + row('Signal', S.quiz && !QZ.answered ? '?' : L.n);
  if (S.mode === 'stand') return row('Speed', Math.round(S.v / KT) + ' kt') + row('To go', Math.max(0, Math.round(pushPath.len - 2 - S.s)) + ' m');
  if (S.mode === 'push') return row('Position', whereAmI()) + row('Heading', hdgS(cur.h)) + row('Beacon', 'on') + row('Moved by', 'tug');
  if (S.mode === 'sev') return row('Severity', S.sev) + (S.sev === 'D' ? row('Traffic', 'none') : S.traffic ? row('Traffic', trP && trP.x < 0 ? (-trP.x / 1852).toFixed(1) + ' NM final' : trP && trP.ph === 'go-around' ? 'go-around' : 'passing') : '');
  const h = nextHold(), d = h ? h.s - S.s : null;
  return row('Position', whereAmI()) + row('Heading', hdgS(cur.h)) + row('Speed', Math.round(S.v / KT) + ' kt', turnFast ? 'bad' : 'ok') + (h ? row(S.free ? 'Next hold line' : 'Clearance limit', h.h.name.replace(', runway', '')) + row('To the line', d < 1000 ? Math.max(0, Math.round(d)) + ' m' : (d / 1000).toFixed(1) + ' km', d < 60 && S.v > 5 ? 'bad' : 'ok') : '') + row('Stopping distance', Math.round(X.stopDist(S.v)) + ' m', 0, 1);
}
const callEl = $('#call');
function updCall() {
  let k = null; const quiz = S.quiz && !QZ.answered;
  if (S.inc) k = ['red', 'Runway incursion', S.inc.why === 'cond' ? 'Runway incursion: the A321 has not passed yet' : 'Runway incursion: holding position ' + S.inc.hold.rwy + ' passed'];
  else if (S.done) k = ['green', 'Airborne', G.err ? `Runway incursions: ${G.err}` : 'No runway incursion'];
  else if (S.mode === 'gun' && !quiz) { const L = X.LIGHTS.find(l => l.id === S.sig), m = L.f === 2 ? 'Do not land for the time being' : S.air ? L.air : L.gnd; k = [L.c === 'white' ? 'blue' : L.c === 'green' ? 'green' : 'red', L.n, m]; if (S.t - S.ack > 0 && S.t - S.ack < 4) k = ['green', 'Acknowledged', U.uDark.value > 0.5 ? 'Landing lights flash twice' : S.air ? 'Rocking the wings' : 'Ailerons and rudder move']; }
  else if (S.mode === 'stand' && !quiz) k = ['amber', 'Marshaller', X.MARSH.find(m => m.id === S.marsh).n];
  else if (S.mode === 'sev') { const v = X.SEV.find(q => q.k === S.sev); k = [S.sev === 'A' || S.sev === 'B' ? 'red' : S.sev === 'C' ? 'amber' : 'blue', 'Severity', v.k + ': ' + v.n]; }
  else if (S.to) k = ['green', 'Runway 27', 'Cleared for take-off'];
  else if (S.mode === 'taxi' && !S.quiz) {
    const h = nextHold();
    if (turnFast) k = ['amber', 'Speed', 'Too fast for the turn'];
    else if (h && h.s - S.s < 45) k = ['red', 'Hold short', 'Hold short of runway ' + (h.h.rwy === '33' ? '15-33' : '27') + (h.h.pat === 'B' ? ', CAT II/III' : '')];
    else if (S.cond && G.ph === 'lineup' && !landPassed()) k = ['amber', 'Hold position', 'Wait for the landing A321'];
    else if (onRunway(cur)) k = ['amber', 'Strobes on', 'On runway ' + (Math.abs(cur.nz) < 30 ? '27' : '15-33')];
  }
  const key = k ? k.join() : ''; if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : '';
}

/* ---------- Funkverlauf und Knöpfe im Reiter Taxi ---------- */
function gamePanel() {
  setOut('#rtLog', G.log.slice(-3).map(([w, t]) => `<p class="${w === 'You' ? 'me' : 'atc'}"><b>${w}</b>${t}</p>`).join('') || '<p class="atc">Pushback is complete. Call Ground.</p>');
  const q = G.ask, r = radio(), i = S.inc; let h = '';
  if (i) h = `<div class="incBox"><b>Runway incursion</b><p>${i.why === 'cond' ? 'The clearance was conditional. You moved before the landing A321 had passed.' : i.hold.id === 'HB' ? 'You went straight on into B. The route was a right turn on A. This is hot spot HS 1.' : `You passed the holding position of runway ${i.hold.rwy} without a clearance.`} ${i.sev === 'D' ? 'No traffic was near: category D.' : `Traffic was near: category ${i.sev}.`}</p><button type="button" class="btn prim wide" data-act="back">Go back and try again</button></div>`;
  else if (S.done) h = `<div class="doneBox"><b>Airborne</b><p>Runway incursions: ${G.err} · wrong read-backs: ${G.rb}</p><button type="button" class="btn prim wide" data-act="reset">Taxi again</button></div>`;
  else if (q) h = `<p class="ask">Read back:</p>` + q.ord.map((j, n) => `<button type="button" class="rb${q.bad === n ? ' bad' : ''}" data-rb="${n}">${ASK[q.k].a[j]}</button>`).join('') + (q.bad >= 0 ? `<p class="why">${ASK[q.k].why}</p>` : '');
  else if (r) h = `<button type="button" class="btn prim wide" data-radio="${r[0]}">${r[1]}</button>`;
  else h = `<p class="ask">${{ toX: 'Taxi via N1 and A to the holding position of runway 15-33, then stop.', waitX: 'Hold position. A Dash 8 takes off on runway 33.', crossing: 'Cross runway 33 and keep moving until the tail is clear.', toA1: 'Taxi on A and A1 to the holding position of runway 27, then stop.', lineup: landPassed() ? 'The A321 has passed. Line up on runway 27.' : 'Wait until the landing A321 has passed.', takeoff: 'Cleared for take-off.' }[G.ph] || ''}</p>`;
  if (hAct._h !== h) { hAct._h = h; hAct.innerHTML = h; }
}
const hAct = $('#rtAct');
hAct.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.rb) readback(+b.dataset.rb); else if (b.dataset.radio) doRadio(b.dataset.radio); else if (b.dataset.act === 'back') backToHold(); else if (b.dataset.act === 'reset') { gameReset(); go('chase'); } });
