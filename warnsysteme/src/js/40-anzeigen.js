// Bildschirme im Cockpit (PFD, ND, E/WD, SD), die Warntafel oben rechts, der Verlauf des Tons und die Töne selbst.
const DC = { g: '#3ce46c', c: '#33d3ff', a: '#ff9d1e', r: '#ff3a33', m: '#ff55ee', w: '#f1f3f5', y: '#ffdf1f' }, dtx = AK.tx, dseg = AK.seg;
const tasOf = s => s.v / Math.sqrt(rhoAt(s.h) / RHO0), limV = s => s.conf ? CF[s.conf].vfe : vmoAt(s.h);
function fmaOf(s) {
  const W = DC.w, G = DC.g, B = DC.c, to = s.gnd && s.thrC > 0.8;
  const c0 = s.afl ? [['A.FLOOR', G, 1]] : to || !s.vT && s.thrC > 0.85 ? [['MAN', W, 1], ['TOGA', W, 1]] : s.vT ? [[s.v > 0 ? 'SPEED' : '', G]] : s.thrC < 0.3 && !s.gnd ? [['THR IDLE', G]] : [['', W]];
  const lvl = Math.abs(s.vs) < 200 && !s.gnd, c1 = s.gnd ? (to ? [['SRS', G]] : []) : s.mode === 'climbout' ? [['SRS', G]] : s.scn === 'gear' ? [['G/S', G]] : lvl ? [['ALT', G]] : [['V/S', G]];
  return [c0, c1, s.gnd ? (to ? [['RWY', G]] : []) : s.scn === 'gear' ? [['LOC', G]] : [['HDG', G]], [], [[s.ap && !s.gnd ? 'AP1' : '', W], ['1FD2', W], ['A/THR', s.vT || to ? W : B]]];
}
const PFD_TXT = { stall: 'STALL', wind: 'WINDSHEAR', terr: 'PULL UP' };
function pfdState(s) {
  const cf = CF[s.conf], M_ = machOfCas(s.v, s.h);
  return { pwr: s.eng[0] || s.eng[1] || !S.dark ? 1 : 0, roll: (s.roll || 0) * DEG, pitch: s.pitch, slip: 0, fd: 0, ias: s.v, iasT: s.vT || (s.gnd ? 147 : null), spdMan: true, vmax: s.gnd ? cf.vfe : limV(s), vls: s.gnd ? 0 : speeds(cf).vls, trend: s.gnd ? 0 : (s.acc || 0) * 10, mach: M_, alt: s.h, altT: s.sel, altMan: true, gnd: s.h < 700, vs: s.vs, hdg: 270, trk: 270, fma: fmaOf(s), std: s.h > 6000, gs: tasOf(s), tas: tasOf(s), air: !s.gnd, rng: 20 };
}
function drawPfdAll(s, now) {
  const d = AK.DU.pfd[0]; AK.drawPFD(d, pfdState(s)); const x = d.x, bl = now % 700 < 470, on = shown(FW), tp = on.find(k => PFD_TXT[k]); x.textBaseline = 'middle';
  if (tp && bl) { const w = tp === 'wind' ? 176 : tp === 'terr' ? 140 : 110; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(238 - w / 2, 172, w, 36); dtx(x, PFD_TXT[tp], 238, 191, DC.r, 28, 'center', 700); }
  // TCAS RA: roter und grüner Bereich auf der Steigratenskala
  if (on.includes('tcas')) { x.fillStyle = DC.r; x.fillRect(471, 226, 9, 124); x.fillStyle = DC.g; x.fillRect(471, 192, 13, 34); }
  // Höhenwarnung: Fenster der gewählten Höhe blinkt gelb
  if (['near', 'dev', 'lost'].includes(FW.alt.st) && (FW.alt.st === 'near' || bl)) { x.strokeStyle = FW.alt.st === 'near' ? DC.y : DC.a; x.lineWidth = 3; x.strokeRect(368, 230, 105, 40); }
  AK.duEnd(d);
}
const EWC = { r: DC.r, a: DC.a, g: DC.g, c: DC.c, m: DC.m, w: DC.w };
function drawEwdAll(s) {
  const d = AK.DU.ewd, cf = CF[s.conf], n = i => s.eng[i] ? clamp(s.thr, 0.2, 1) * 0.95 : 0.03, q = [[0, 0], [18, 0], [18, 10], [22, 14], [22, 21], [27, 25]][s.conf] || [0, 0];
  AK.drawEWD(d, { pwr: 1, n1: [n(0), n(1)], n2: [s.eng[0] ? 0.62 + s.thr * 0.36 : 0.1, s.eng[1] ? 0.62 + s.thr * 0.36 : 0.1], thr: clamp((s.thrC - 0.2) / 0.8, 0, 1), lim: s.thrC > 0.8 || s.gnd ? ['TOGA', '92.4%'] : ['CLB', '86.1%'], fob: 11200, slat: q[0] / 27, flap: q[1] / 25, conf: s.conf ? cf.n : '0', memo: [] });
  const x = d.x, L = ewdLines(FW, s); x.textBaseline = 'middle';
  L.L.forEach((l, i) => { const y = 400 + i * 15.8; dtx(x, l[0], 12, y, EWC[l[1]], 15.5, 'left', 600); if (l[1] !== 'g' && l[1] !== 'c' && !/^ /.test(l[0]) || /^ /.test(l[0]) && l[1] === 'r') { x.font = '600 15.5px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace'; } });
  L.R.forEach((l, i) => dtx(x, l[0], 338, 400 + i * 17, EWC[l[1]], 16, 'left', 600));
  if (L.over) { x.fillStyle = DC.g; x.fillRect(323, 488, 4, 10); x.beginPath(); x.moveTo(318, 498); x.lineTo(332, 498); x.lineTo(325, 508); x.fill(); }
  if (L.sts && !FW.sts) { x.strokeStyle = DC.w; x.lineWidth = 2; x.strokeRect(302, 492, 44, 18); x.fillStyle = '#000'; x.fillRect(303, 493, 42, 16); dtx(x, 'STS', 324, 502, DC.w, 15, 'center', 600); }
  AK.duEnd(d);
}
const SDT = { sts: 'STATUS', wheel: 'WHEEL', eng: 'ENGINE', elec: 'ELEC', bleed: 'BLEED', press: 'CAB PRESS', cruise: 'CRUISE' };
function drawSdAll(s) {
  const d = AK.DU.sd, pg = sdPage(FW, s), f = s.f;
  if (pg === 'hyd') { AK.drawSD(d, { pwr: 1, page: 'hyd', hyd: [f.hyd ? 0 : 3000, 3000, 3000], ptu: 0, rat: 0, eng: s.eng, bluePump: 1, yelec: 0, tat: 12, sat: 5, gw: 72000 }); if (f.hyd) { const x = d.x; x.textBaseline = 'middle'; dtx(x, 'LO', 74, 398, DC.a, 15, 'center', 600); dtx(x, 'LVL', 74, 416, DC.a, 15, 'center', 600); AK.duEnd(d); } return; }
  const x = AK.duBegin(d), t = (a, X, Y, c, z, al) => dtx(x, a, X, Y, DC[c || 'w'], z || 18, al || 'left', 600), box = (X, Y, w, h, c) => { x.strokeStyle = DC[c]; x.lineWidth = 2.5; x.strokeRect(X, Y, w, h); };
  t(SDT[pg], 20, 26, 'w', 22); dseg(x, [[20, 40], [20 + SDT[pg].length * 13.4, 40]], DC.w, 2);
  if (pg === 'sts') { const L = stsLines(FW); if (!L.length) t('NORMAL', 40, 90, 'g', 22); L.forEach((l, i) => t(l, 24, 80 + i * 30, /^INOP/.test(l) ? 'a' : 'c', 19)); if (L.some(l => /INOP/.test(l))) dseg(x, [[300, 60], [300, 60]], DC.w, 1); }
  else if (pg === 'wheel') {
    const dn = s.gp > 0.98, mv = s.gp > 0.02 && !dn; [[256, 96], [112, 170], [400, 170]].forEach(([X, Y]) => { [-22, 22].forEach(o => { x.lineWidth = 2.5; if (dn) AK.tri(x, X + o - 14, Y, X + o + 14, Y, X + o, Y + 24, DC.g, true); else if (mv) AK.tri(x, X + o - 14, Y, X + o + 14, Y, X + o, Y + 24, DC.r, true); }); if (!dn && !mv) t('UP', X, Y + 12, 'w', 18, 'center'); });
    t(f.hyd ? 'N/W STRG' : '', 256, 60, 'a', 17, 'center'); [[70, '1'], [154, '2'], [358, '3'], [442, '4']].forEach(([X, n]) => { box(X - 24, 250, 48, 56, 'w'); t('120', X, 268, 'g', 18, 'center'); t('°C', X, 292, 'c', 14, 'center'); t(n, X, 324, 'w', 16, 'center'); }); t('AUTO BRK', 256, 372, 'g', 19, 'center'); t(s.gnd ? 'MAX' : 'MED', 256, 398, 'g', 19, 'center');
  } else if (pg === 'eng') {
    [[130, 0], [382, 1]].forEach(([X, i]) => { const on = s.eng[i]; t(on ? '10.5' : '10.4', X, 90, 'g', 22, 'center'); t(on ? '48' : '0', X, 150, on ? 'g' : 'a', 22, 'center'); t(on ? '86' : '71', X, 210, 'g', 22, 'center'); t(on ? '0.3' : '0.0', X, 270, 'g', 22, 'center'); t(on ? '' : 'OFF', X, 330, 'a', 20, 'center'); }); [['OIL QT', 90], ['OIL PSI', 150], ['OIL °C', 210], ['VIB N1', 270]].forEach(([n, Y]) => t(n, 256, Y, 'w', 17, 'center')); if (f.fire) t('FIRE', 130, 360, 'r', 24, 'center');
  } else if (pg === 'elec') {
    const ok = !f.gen; [[96, 'GEN 1', ok], [416, 'GEN 2', true]].forEach(([X, n, k]) => { box(X - 48, 320, 96, 92, k ? 'w' : 'a'); t(n, X, 338, k ? 'w' : 'a', 17, 'center'); if (k) { t('45 %', X, 362, 'g', 18, 'center'); t('115 V', X, 384, 'g', 18, 'center'); t('400 HZ', X, 404, 'g', 17, 'center'); } else t('OFF', X, 372, 'w', 20, 'center'); });
    [[96, 'AC 1'], [416, 'AC 2']].forEach(([X, n]) => { x.fillStyle = '#3a4048'; x.fillRect(X - 62, 210, 124, 30); t(n, X, 226, 'g', 20, 'center'); }); x.fillStyle = '#3a4048'; x.fillRect(196, 210, 120, 30); t('AC ESS', 256, 226, 'g', 20, 'center'); [[96, 'DC 1'], [416, 'DC 2'], [256, 'DC BAT']].forEach(([X, n]) => { x.fillStyle = '#3a4048'; x.fillRect(X - 58, 82, 116, 28); t(n, X, 97, 'g', 19, 'center'); dseg(x, [[X, 110], [X, 210]], DC.g, 3); });
    if (ok) dseg(x, [[96, 320], [96, 240]], DC.g, 3); else dseg(x, [[416, 280], [96, 280], [96, 240]], DC.g, 3); dseg(x, [[416, 320], [416, 240]], DC.g, 3); dseg(x, [[158, 226], [196, 226]], DC.g, 3);
  } else if (pg === 'bleed') {
    [[110, 0], [402, 1]].forEach(([X, i]) => { const k = !(f.bleed && i === 0); box(X - 44, 210, 88, 54, 'w'); t(k ? '44 PSI' : '0 PSI', X, 226, k ? 'g' : 'a', 18, 'center'); t(k ? '180 °C' : '60 °C', X, 250, k ? 'g' : 'a', 18, 'center'); x.lineWidth = 2.5; x.strokeStyle = k ? DC.g : DC.a; x.beginPath(); x.arc(X, 330, 16, 0, TAU); x.stroke(); dseg(x, k ? [[X, 314], [X, 346]] : [[X - 16, 330], [X + 16, 330]], k ? DC.g : DC.a, 3); if (k) { dseg(x, [[X, 264], [X, 314]], DC.g, 3); dseg(x, [[X, 346], [X, 400]], DC.g, 3); } t(String(i + 1), X, 420, 'w', 22, 'center'); dseg(x, [[X, 210], [X, 120]], DC.g, 3); box(X - 40, 90, 80, 30, 'w'); t('PACK', X, 106, 'w', 17, 'center'); });
    dseg(x, [[110, 170], [402, 170]], f.bleed ? DC.g : DC.w, 3); t('X BLEED', 256, 150, 'w', 16, 'center');
  } else if (pg === 'press') {
    const ca = Math.round((s.cabA || 7200) / 50) * 50, bad = ca > 9550; [[110, 'ΔP PSI', '2.1', 'g'], [256, 'V/S FT/MIN', bad ? '1800' : '0', bad ? 'a' : 'g'], [402, 'CAB ALT FT', String(ca), bad ? 'r' : 'g']].forEach(([X, n, v, c]) => { x.strokeStyle = DC.w; x.lineWidth = 3; x.beginPath(); x.arc(X, 190, 54, 2.6, TAU - 0.2); x.stroke(); t(n, X, 110, 'w', 15, 'center'); t(v, X, 230, c, 24, 'center'); });
    if (bad) t('SAFETY', 60, 330, 'w', 17);
  } else { t('F.USED', 256, 90, 'w', 17, 'center'); [130, 382].forEach(X => { t('1530', X, 90, 'g', 22, 'center'); t('10.5', X, 150, 'g', 22, 'center'); t('0.3', X, 210, 'g', 22, 'center'); }); t('OIL QT', 256, 150, 'w', 17, 'center'); t('VIB N1', 256, 210, 'w', 17, 'center'); t('CAB ALT', 60, 330, 'w', 17); t(String(Math.round(Math.min(7200, s.h * 0.2) / 50) * 50), 200, 330, 'g', 21, 'right'); t('FT', 208, 330, 'c', 15); t('22', 330, 330, 'g', 21); t('24', 400, 330, 'g', 21); }
  dseg(x, [[0, 452], [512, 452]], DC.w, 2); t('TAT +12 °C', 10, 484, 'w', 17); t('10 H 42', 256, 484, 'g', 19, 'center'); t('GW 72000 KG', 500, 484, 'w', 17, 'right'); AK.duEnd(d);
}
let lastScr = 0, lastSlow = 0;
function drawScreens(now) {
  if (now - lastScr < 110) return; lastScr = now; drawPfdAll(st, now); if (now - lastSlow < 330) return; lastSlow = now; const ps = pfdState(st);
  AK.drawPFD(AK.DU.pfd[1], ps); AK.drawND(AK.DU.nd[0], ps); AK.drawND(AK.DU.nd[1], ps); drawEwdAll(st); drawSdAll(st); AK.drawISIS(AK.DU.isis, ps);
}

/* ---------- Warntafel oben rechts: Lampen, Ton, Meldungen, Tasten ---------- */
const alEl = $('#alert'), sCv = $('#sndCv'), sg_ = sCv.getContext('2d'), HIST = [];
const SCOL = { crc: '#ff5a5a', stall: '#ff5a5a', wind: '#ff5a5a', terr: '#ff5a5a', tcas: '#ff5a5a', cav: '#ff5a5a', sc: '#ffb020', cch: '#ffd84a', horn: '#ff5a5a', shk: '#ff5a5a' };
const benchSnd = () => S.mode !== 'bench' ? '' : S.view === 'flapper' ? (S.al >= BSW ? 'horn' : '') : S.al >= BSH ? 'shk' : '';
const curSnd = () => S.mode === 'bench' ? benchSnd() : FW.snd;
SND.horn = { n: 'Warning horn', per: 0.5, env: t => 0.72 + 0.1 * Math.sin(t * 60) }; SND.shk = { n: 'Stick shaker rattle', per: 1, env: t => 0.35 + 0.55 * Math.abs(Math.sin(t * 40)) };
function sndTick(dtSim) { if (!dtSim) return; const id = curSnd(); HIST.push([dtSim, id ? sndEnv(id, S.mode === 'bench' ? S.t : FW.sndT) : 0, id]); let sum = 0; for (let i = HIST.length - 1; i >= 0; i--) { sum += HIST[i][0]; if (sum > 4) { HIST.splice(0, i); break; } } }
function drawSnd() {
  const r = Math.min(2, devicePixelRatio || 1), w = Math.round(sCv.clientWidth * r), h = Math.round(sCv.clientHeight * r); if (!w || !h) return; if (sCv.width !== w || sCv.height !== h) { sCv.width = w; sCv.height = h; }
  sg_.clearRect(0, 0, w, h); let X = w; for (let i = HIST.length - 1; i >= 0 && X > 0; i--) { const q = HIST[i], dw = q[0] / 4 * w, a = Math.max(0.03, q[1]) * h * 0.94; sg_.fillStyle = q[2] ? SCOL[q[2]] : '#4a5a70'; sg_.fillRect(X - dw, (h - a) / 2, Math.max(1, dw * 0.86), a); X -= dw; }
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function updAlert(now) {
  const bench = S.mode === 'bench', inE = !bench && S.view === 'ewd', L = bench ? { L: [], R: [] } : ewdLines(FW, st), id = curSnd();
  $('#mwB').classList.toggle('on', !bench && !!FW.mw && now % 560 < 300); $('#mcB').classList.toggle('on', !bench && !!FW.mc); alEl.classList.toggle('bench', bench); alEl.classList.toggle('ine', inE);
  const mute = !S.sound ? ' · sound is off' : ''; setOut('#sndN', id ? SND[id].n : 'No sound'); $('#sndN').className = id ? 'on' : ''; $('#sndN').title = id ? SND[id].n + mute : '';
  const inh = L.R.filter(l => l[1] === 'm').concat(L.R.filter(l => l[1] !== 'm'));
  setOut('#ewL', (FW.sts && !bench ? [['STATUS', 'w']].concat(stsLines(FW).map(t => [t, /^INOP/.test(t) ? 'a' : 'c'])) : L.L).map(l => `<i class="${l[1]}">${esc(l[0])}</i>`).join('')); setOut('#ewR', inh.map(l => `<i class="${l[1]}">${esc(l[0])}</i>`).join(''));
}
['mw', 'mc', 'to', 'emer', 'clr', 'sts', 'rcl'].forEach(k => $$('[data-key=' + k + ']').forEach(b => {
  let tm = 0, held = false; if (k === 'rcl') { b.addEventListener('pointerdown', () => { held = false; tm = setTimeout(() => { held = true; key('rclh'); }, 1200); }); b.addEventListener('pointerup', () => clearTimeout(tm)); b.addEventListener('pointerleave', () => clearTimeout(tm)); }
  b.addEventListener('click', () => { if (held) { held = false; return; } key(k); });
}));

/* ---------- Töne (Web Audio) und Stimmen (Sprachausgabe des Browsers): nachgebildet, nicht die Originale ---------- */
const AUD = (() => {
  let ac = null, out = null, cur = '', next = 0, n = 0, noiseB = null;
  const on = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state === 'suspended') ac.resume(); return true; };
  const tone = (t, f, dur, type, vol, dec) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); if (dec) g.gain.exponentialRampToValueAtTime(0.0008, t + dur); else { g.gain.setValueAtTime(vol, t + dur - 0.01); g.gain.linearRampToValueAtTime(0, t + dur); } o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); };
  const ding = (t, f, v) => { tone(t, f, 0.3, 'sine', v, 1); tone(t, f * 2.76, 0.16, 'sine', v * 0.35, 1); };
  const say = w => { try { const q = window.speechSynthesis; if (!q) return; q.cancel(); const u = new SpeechSynthesisUtterance(w); u.lang = 'en-GB'; u.rate = 1.15; u.pitch = 0.7; q.speak(u); } catch (e) {} };
  const PL = {
    crc: [0.31, t => ding(t, 1050, 0.28)], sc: [0, t => ding(t, 780, 0.34)], cch: [1.0, t => [523, 659, 784].forEach(f => tone(t, f, 1.0, 'sine', 0.09))],
    cav: [1.5, t => [523, 523, 659, 784, 659, 784].forEach((f, i) => tone(t + i * 0.17, f, 0.15, 'square', 0.07))], horn: [0.5, t => { tone(t, 440, 0.5, 'sawtooth', 0.08); tone(t, 447, 0.5, 'square', 0.05); }],
    stall: [2.0, t => { for (let i = 0; i < 10; i++) { tone(t + i * 0.104, 2700, 0.055, 'square', 0.05); tone(t + i * 0.104 + 0.02, 3400, 0.03, 'square', 0.03); } setTimeout(() => cur === 'stall' && say('Stall'), 1120); }],
    shk: [0.25, t => { for (let i = 0; i < 6; i++) { const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = noiseB; f.type = 'bandpass'; f.frequency.value = 340; g.gain.setValueAtTime(0.5, t + i * 0.0415); g.gain.exponentialRampToValueAtTime(0.01, t + i * 0.0415 + 0.035); s.connect(f); f.connect(g); g.connect(out); s.start(t + i * 0.0415, Math.random() * 0.5, 0.04); } }],
    wind: [1.3, () => say('Windshear')], terr: [1.3, () => say('Pull up')], tcas: [2.6, () => say('Climb, climb')],
  };
  const stop = () => { if (out) { try { out.gain.setTargetAtTime(0, ac.currentTime, 0.015); } catch (e) {} out = null; } if (/stall|wind|terr|tcas/.test(cur)) try { speechSynthesis.cancel(); } catch (e) {} cur = ''; };
  return { on, stop, tick(id) { if (!S.sound || !ac) id = ''; if (id !== cur) { stop(); cur = id; if (id) { out = ac.createGain(); out.gain.value = 0.8; out.connect(ac.destination); next = ac.currentTime + 0.02; n = 0; } } if (!id) return; const p = PL[id]; while (next < ac.currentTime + 0.12) { if (!p[0] && n) return; p[1](Math.max(next, ac.currentTime)); n++; next += p[0] || 1e6; } } };
})();
