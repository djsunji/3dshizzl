// Reiter Practice: zufällige Fälle. Die Antwort rechnet der Kern (VM.check, VM.zone), dazu Merkfragen zum Höhenband und zur Hauptwolkenuntergrenze.
const PR = { k: '', n: 0, ok: 0, pick: -1, a: [], c: 0, why: '', q: '' }, pickR = L => L[Math.floor(Math.random() * L.length)];
function newCase() {
  Object.assign(S, DEF); S.t = 0; TRF.t = 0; PR.pick = -1; let k; do k = pickR(['min', 'min', 'zone', 'zone', 'metar', 'band']); while (k === PR.k && k !== 'min' && k !== 'zone'); PR.k = k;
  if (k === 'min') {
    S.mode = 'min'; S.cls = pickR(['C', 'D', 'E', 'E', 'G', 'G', 'G']); S.alt = pickR([2500, 2700, 2900, 3500, 5500, 7500, 9500, 10500, 11500]); S.cl = pickR(['side', 'above', 'below']); if (S.alt < 3200 && S.cl === 'below') S.cl = 'above'; S.dh = pickR([600, 1000, 1400, 1500, 1800, 2500]); S.dv = pickR([300, 600, 900, 1000, 1400, 2000]); S.vis = pickR([3000, 4500, 5000, 6000, 8000, 10000]); S.view = 'side';
    const r = minNow(), bad = r.L.filter(l => !l.ok), W = { vis: 'No, the visibility is too low', hor: 'No, the cloud is too close sideways', ver: 'No, the cloud is too close above or below' }, two = 'No, visibility and distance from cloud are too small', c = !bad.length ? 'Yes, all minima are met' : bad.length > 1 ? two : W[bad[0].k];
    PR.a = ['Yes, all minima are met', W.vis, S.cl === 'side' ? W.hor : W.ver, two]; PR.c = PR.a.indexOf(c); PR.q = `Class <b>${S.cls}</b>, <b>${fmt(S.alt)} ft</b> AMSL, ground at ${fmt(GND)} ft. Flight visibility <b>${visT(S.vis)}</b>. Cloud ${S.cl === 'side' ? `<b>${fmt(S.dh)} m</b> to the side` : `<b>${fmt(S.dv)} ft</b> ${S.cl} you`}. The surface is ${S.cl === 'below' ? 'hidden' : 'in sight'}. Is VFR legal? No reduced visibility is permitted.`;
    PR.why = `Required here: ${visT(r.m.vis)} and ${r.m.coc ? 'clear of cloud with the surface in sight' : '1,500 m horizontally, 1,000 ft vertically'}. ` + (r.m.band === 'low' ? `The low band ends at ${fmt(VM.bandTop(GND))} ft. ${r.m.coc ? '' : 'In class ' + S.cls + ' it brings no relief.'}` : r.m.band === 'high' ? 'At and above 10,000 ft the visibility rises to 8 km.' : '');
  } else if (k === 'zone') {
    S.mode = 'ctr'; S.view = 'slot'; S.gv = pickR([800, 1200, 1500, 2500, 4000, 5000, 7000, 10000]); S.ceil = pickR([400, 500, 600, 900, 1300, 1500, 2000, 3000]); S.cov = pickR(['BKN', 'OVC', 'OVC', 'SCT']); S.ac = pickR(['c172', 'c172', 'h145']); S.night = Math.random() < 0.15; const z = VM.zone(ctrCase());
    PR.a = ['Yes, as a normal VFR flight', 'Only with a special VFR clearance', 'No, not even with special VFR']; PR.c = { vfr: 0, svfr: 1, no: 2 }[z.r]; PR.q = `Control zone, ${S.night ? '<b>night</b>, no special VFR permission from the authority' : 'day'}. Ground visibility <b>${visT(S.gv)}</b>, <b>${S.cov}</b> at <b>${fmt(S.ceil)} ft</b>. May the <b>${S.ac === 'h145' ? 'helicopter' : 'Cessna 172'}</b> land?`;
    PR.why = z.W.join('. ') + '.' + (S.cov === 'SCT' ? ' SCT is no ceiling.' : '');
  } else if (k === 'metar') {
    S.mode = 'ctr'; S.view = 'slot'; const h = [pickR([6, 8, 9]), pickR([12, 14, 18]), pickR([24, 30, 38])], t = [pickR(['FEW', 'SCT', 'BKN']), pickR(['SCT', 'BKN']), pickR(['BKN', 'OVC'])], L = h.map((f, i) => ({ c: t[i], ft: f * 100 })), c = VM.ceiling(L), i = L.findIndex(l => l.ft === c); S.ceil = c; S.cov = t[i]; S.gv = 6000; PR.a = [...L.map(l => fmt(l.ft) + ' ft'), 'There is no ceiling']; PR.c = i;
    PR.q = `METAR: <b>${L.map(l => l.c + String(l.ft / 100).padStart(3, '0')).join(' ')}</b>. How high is the ceiling?`; PR.why = `${L[i].c} is the first layer that covers more than half of the sky. ${c < 1500 ? 'Below 1,500 ft a VFR flight needs a special clearance in the control zone.' : 'That is enough for VFR in the control zone.'}`;
  } else {
    S.mode = 'min'; S.view = 'band'; S.band = true; S.cl = 'none'; S.alt = 4000; const g = pickR([300, 900, 1500, 2300, 3100, 4200, 5600]), v = VM.bandTop(g); PR.a = [...new Set([v, g + 1000, 3000, g + 3000, g + 500, 5000])].slice(0, 4).sort((a, b) => a - b).map(n => fmt(n) + ' ft AMSL'); PR.c = PR.a.indexOf(fmt(v) + ' ft AMSL');
    PR.q = `The terrain is at <b>${fmt(g)} ft</b> AMSL. Up to which altitude does the low band of the VMC table reach?`; PR.why = `The higher of 3,000 ft AMSL and terrain plus 1,000 ft (${fmt(g + 1000)} ft).`;
  }
}
function drawCase() {
  setOut('#qzS', `<b>${PR.ok}</b> of ${PR.n} right`); setOut('#qzQ', PR.q); const d = PR.pick >= 0; setOut('#qzO', PR.a.map((a, i) => `<button type="button" data-o="${i}" class="${d ? i === PR.c ? 'ok' : i === PR.pick ? 'bad' : '' : ''}"${d ? ' disabled' : ''}>${a}</button>`).join(''));
  const w = $('#qzW'); w.hidden = !d; if (d) { w.className = 'verdict ' + (PR.pick === PR.c ? 'good' : 'bad'); setOut(w, `<b>${PR.pick === PR.c ? 'Right.' : 'Not quite.'}</b> ${PR.why}`); } setOut('#qzN', d ? 'Next case ›' : 'Skip this one ›');
}
$('#qzO').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b || PR.pick >= 0) return; PR.pick = +b.dataset.o; PR.n++; if (PR.pick === PR.c) PR.ok++; syncUi(); });
$('#qzN').addEventListener('click', () => { newCase(); setMode('test', S.view); });
