// Übung: zehn Arten von Aufgaben mit immer neuen Zahlen. Blatt und Flugzeug zeigen die Lage, die gesuchten Werte sind verdeckt.
const PQ = { k: 0, q: null, pick: -1, right: 0, done: 0 }, KALL = new Set([0, 1, 2]);
function prNew(k, same) { PQ.k = k; PQ.pick = -1; if (!same || !PQ.q) PQ.q = LS.task(k, Math.random); const q = PQ.q; Object.assign(S, DEFS(), { pre: '', base: q.L, ops: q.ops || [], err: q.err, quizOpen: KALL.has(k) ? 'all' : 'part' }); setMode(q.ops && q.ops.length ? 'lmc' : 'sheet', 0, k === 4 || k === 5 ? 'all' : 'board', false); }
function prPick(i) { const q = PQ.q; if (PQ.pick >= 0) return; PQ.pick = i; PQ.done++; if (i === q.c) PQ.right++; S.quizOpen = null; if (q.err) S.hl = Object.keys(q.err)[0]; refresh(); }
function prHtml() {
  const q = PQ.q, a = PQ.pick; if (!q) return '';
  return `<div class="card qz"><b>${PQ.k + 1} of ${LS.KIND.length} · ${q.n}</b><p class="cs">${q.q}</p></div><div class="evs">${q.a.map((x, i) => `<div class="pick one"><button type="button" data-pq="${i}" ${a >= 0 ? 'disabled' : ''} class="${a >= 0 && i === q.c ? 'ok' : a === i ? 'no' : ''}">${x}</button></div>`).join('')}</div>` + (a >= 0 ? note(a === q.c ? 'Right' : 'Not quite', q.w, a === q.c ? C.green : C.red) + `<div class="pick"><button type="button" data-pq="again">Same kind, new numbers</button><button type="button" data-pq="next">Next kind</button></div>` : '') + `<p class="scrcap">${PQ.right} of ${PQ.done} right</p>`;
}
