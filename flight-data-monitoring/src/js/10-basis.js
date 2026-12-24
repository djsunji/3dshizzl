// Grundlagen: Hilfen, Massstab, Zustand und die gepackten Flottendaten (FDMD, beim Bauen von flotte.js gerechnet).
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben. Das Flugzeug von innen («lab») hat eine eigene Szene in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;
const COK = '#22c55e', CBAD = '#ff3b5c', CGA = '#3d97ff', COWN = '#d6246e', CGO = '#8fc1ff';
const LC = ['#5b8fd6', '#eab308', '#f97316', '#e11d48'], LN_ = ['no event', 'level 1', 'level 2', 'level 3'];   // Stufen

/* ---------- Flottendaten ---------- */
const NP = FNM.length + 1;
const FD = (() => { const u = (s, C_) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new C_(a.buffer); }, D = window.FDMD; return { h: u(D.h, Int16Array), z: u(D.z, Int16Array), kt: u(D.kt, Uint8Array), vs: u(D.vs, Uint8Array), pk: D.pk, kinds: D.kinds }; })();
const MOF = [...Array(NFL).keys()].map(monOf);
const lev1 = (i, k, sh) => lvl(EVT[EI[k]], FD.pk[i][EI[k]], sh);
const CMB = i => (lev1(i, 'spd') || lev1(i, 'vs') || lev1(i, 'flap')) && lev1(i, 'td') ? Math.max(1, lev1(i, 'td')) : 0;
// Stufe eines Flugs für die gewählte Auswertung: any = höchste aller Ereignisse, comb = unruhiger Anflug und lange Landung zusammen
function levOf(i, ev, sh) { if (ev === 'none') return 0; if (ev === 'comb') return CMB(i); if (ev === 'any') { let m = 0; for (let k = 0; k < EVT.length; k++) m = Math.max(m, lvl(EVT[k], FD.pk[i][k])); return m; } return lev1(i, ev, sh); }

/* ---------- Zustand ---------- */
// sc: fleet (alle Flüge), flight (ein Flug), lab (Flugzeug von innen, Büro, Menschen); ev: Ereignis; sh: Verschiebung der Schwellen;
// mon: 0 = ganzes Jahr, 1 … 12; yr: so weit ist das Jahr gelaufen; ex: Abweichungen vergrössert; sel: Flug (Nummer oder Name aus CASE)
const DEF = {
  sc: 'fleet', ev: 'any', sh: 0, mon: 0, yr: 12, ex: 4, corr: false, only: false, base: 'rate', story: false,
  sel: 'fast', par: 'spd', dur: 3, gl: '', rate: 2, play: true, from: ['go', 0], clouds: true, inst: true, wall: true, win: true, who: 0, hi: 'all',
};
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, evT: 0, quiz: null, mode: 'show', ac: null, gh: null, low: false, ceil: 1500, cmp: 'none', felt: false, ois: false, pick: -1 }, DEF);
let FL = null, FG = null, FL_KEY = '', FL_N = 0, GLX = null;
const flHooks = [];
// Flüge für die Lektionen, aus den Daten gesucht
const best = (f, w) => { let b = -1, v = -1e18; for (let i = 0; i < NFL; i++) { if (w && !w(i)) continue; const q = f(i); if (q > v) { v = q; b = i; } } return b; };
const quiet = i => EVT.every((e, k) => (e.k === 'g' ? true : !lvl(e, FD.pk[i][k]))), only1 = (i, k) => EVT.every((e, q) => e.k === k || !lvl(e, FD.pk[i][q]));
const CASE = {
  good: best(i => -FD.pk[i][EI.path] * 3 - FD.pk[i][EI.loc] * 3 - Math.abs(FD.pk[i][EI.spd]) / 4 - Math.abs(FD.pk[i][EI.td] - 480) / 100, i => quiet(i) && FD.pk[i][EI.g] < 1.4),
  fast: best(i => (FD.kinds[i] === 'rush' ? 100 : 0) + lev1(i, 'spd') * 10 - Math.abs(FD.pk[i][EI.spd] - 31), i => lev1(i, 'spd') === 3),
  sink: best(i => FD.pk[i][EI.vs], i => FD.kinds[i] === 'sink'),
  offs: best(i => FD.pk[i][EI.loc]), late: best(i => -FD.pk[i][EI.flap], i => FD.kinds[i] === 'late'), thr: best(i => -FD.pk[i][EI.thr], i => FD.kinds[i] === 'slow'),
  long: best(i => FD.pk[i][EI.td]), hard: best(i => FD.pk[i][EI.g]),
};
CASE.l1 = best(i => -Math.abs(FD.pk[i][EI.td] - 800), i => only1(i, 'td') && lev1(i, 'td') === 1);
// Fehler in den Daten: p Messgrösse, a Ausschlag, h Höhe des Beginns (ft)
const GLK = { spike: { k: 'spike', p: 'spd', a: 42, h: 760 }, freeze: { k: 'freeze', p: 'spd', a: 0, h: 1700 }, bend: { k: 'bend', p: 'loc', a: 2.6, h: 420 } };
const selIx = () => (typeof S.sel === 'number' ? S.sel : CASE[S.sel] ?? 0);
function glOf(F, g) { const G = GLK[g]; if (!G) return null; const r = F.S.find(q => q.ft - THR_FT <= G.h); if (G.k === 'freeze') {   // hängt beim letzten Wert über der ersten Schwelle und springt erst bei 850 ft zurück
    const A = F.S.filter(q => q.ph === 'app' && q.ft - THR_FT > 1050 && q.kt >= VAPP + 18), a = A[A.length - 1] || r, e = F.S.find(q => q.ft - THR_FT <= 850); return Object.assign({ t0: a.t, d: e.t - a.t }, G); }
  return Object.assign({ t0: r ? r.t : 0 }, G); }
function flight() { const k = selIx() + '|' + S.gl + '|' + S.mode; if (k === FL_KEY) return FL; FL_KEY = k; const i = selIx(); FL = fly(flightOpt(i), null); FL.o.eng = 2; FL.i = i; GLX = glOf(FL, S.gl); FL_N++; flHooks.forEach(h => h()); dirty = true; return FL; }
const flEnd = () => FL.end;
const flNo = i => 'RA' + String(1000 + i * 7 % 9000);
