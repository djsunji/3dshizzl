// «Train»: selbst die Besatzung sein. Leck, Ort und Schaden sind zufällig, die Uhr läuft in Echtzeit bis der Sinkflug läuft.
// Der Rechenkern bekommt die Befehle aus dem Menü; am Ende steht, was gut war und was nicht.
const GAME = { st: null, c: null, run: false, over: false, n: 0, rnd: rng((Date.now() & 0xffff) + 13), log: {}, res: null };
const pick1 = a => a[Math.floor(GAME.rnd() * a.length)];
function newGame(o) {
  o = GAME.o = { ...DEFO, ...(o || { leak: pick1(['seal', 'valve', 'valve', 'window', 'door']), at: pick1(['north', 'mid', 'mid', 'south']), fl: pick1([330, 350, 370, 390]), oxy: pick1([12, 15]) }) };
  GAME.st = newState(o); GAME.st.g = Math.max(0, gFt(GAME.st.x, GAME.st.z)); GAME.st.mora = moraAt(GAME.st.x, GAME.st.z); GAME.c = { mask: 0, desc: 0, idle: 0, spd: '', sb: 0, gear: 0, alt: 'mora', lat: 'on' }; GAME.log = {}; GAME.over = GAME.run = false; GAME.res = null; GAME.n++; callMsg = null;
  FL = newSeries(o); push(FL, GAME.st); push(FL, GAME.st); FL.r = null; FL_KEY = 'game' + GAME.n; S.t = 0; S.said = {}; flHooks.forEach(f => f(FL)); acUpdate();
}
function gameStep() {
  const G = GAME, R = FL, st = G.st; if (R.first === undefined) { R.first = 1; R.n = 1; for (const k of KEEP) R.A[k].length = 1; R.PH.length = 1; }
  while (!G.over && R.n - 1 < S.t + 1) {
    for (let i = 0; i < 4 && !st.done; i++) step(st, { ...G.c, spd: G.c.spd || 'hold' }, G.o); push(R, st);
    if (st.out && !G.outT) G.outT = st.t; if (st.done || st.t > 1500 || st.out && st.t > st.out + 12 || st.div && st.t > st.div + 20 || !G.c.desc && st.t > TEV + 700) { G.over = true; marks(R); G.res = gameRes(); G.n++; FL_KEY = 'game' + G.n; }
  }
}
function gameCmd(k, v) {
  const G = GAME, c = G.c, t = G.st.t; if (k === 'go') { if (G.over) { startGame(); return; } G.run = true; S.play = true; syncUi(); return; } if (!G.run || G.over || G.st.out) return;
  const L = G.log; if (k === 'mask') { c.mask = 1; if (!L.mask) { L.mask = t; say('green', 'Oxygen', 'Masks on, 100 %'); } } else if (k === 'com') { L.com = L.com || t; } else if (k === 'desc') { if (!c.desc) { c.desc = 1; c.idle = 1; L.desc = t; if (!c.spd) c.spd = 'max'; say('green', 'Descent', 'Thrust idle'); } }
  else if (k === 'sb' || k === 'gear') c[k] = c[k] ? 0 : 1; else if (k === 'spd') c.spd = v; else if (k === 'alt') c.alt = v; else if (k === 'lat') c.lat = v; else if (k === 'atc') { L.atc = L.atc || t; say('green', 'ATC', 'MAYDAY sent, squawk 7700'); } else if (k === 'pa') { L.pa = L.pa || t; say('blue', 'Cabin', '«Emergency descent»'); }
  if (k === 'spd') L.spd = v; if (k === 'sb') L.sb = 1; S.play = true; syncUi();
}
function gameRes() {
  const G = GAME, st = G.st, L = G.log, o = G.o, r = FL.r, K = LEAK[o.leak], P = [], t0 = r.warn > 0 ? Math.min(r.warn, K.bang ? TEV : 9999) : TEV, a = (ok, t) => P.push([ok, t]);
  if (st.out) { a(0, `No mask in time. The crew was unconscious ${Math.round(st.out - t0)} s after the ${K.bang ? 'bang' : 'warning'}.`); return { ok: false, P, h: 'The crew lost consciousness.' }; }
  a(1, `Masks on after ${Math.max(0, Math.round(L.mask - t0))} s.`); if (L.desc && L.mask > L.desc) a(0, 'Masks first, then everything else.'); if (!L.com) a(0, 'Communication between the pilots was not checked.');
  if (!L.desc) { a(0, 'No descent.'); return { ok: false, P, h: 'You stayed at altitude.' }; }
  const want = K.bang ? 'dam' : 'max', sp = G.c.spd === 'dam' ? 'dam' : 'max'; a(sp === want, K.bang ? (sp === 'dam' ? 'Loud bang: speed not increased. Good.' : 'Loud bang: damage is likely. Do not accelerate.') : sp === 'max' ? 'No sign of damage: high speed. Good.' : 'No sign of damage: a high speed would bring you down faster.');
  a(!!L.sb, L.sb ? 'Speedbrakes used.' : 'Speedbrakes forgotten. They almost double the rate.'); if (st.low > 3) a(0, `${Math.round(st.low)} s below the minimum altitude.`); if (st.crash) a(0, 'Terrain. The minimum altitude was not respected.'); if (r.noO2) a(0, `Passengers without oxygen for ${mmss(r.noO2)} min above 14,000 ft.`);
  const bk = fly({ ...o, react: 5, spd: want, lat: 'back' }).r, on = fly({ ...o, react: 5, spd: want, lat: 'on' }).r, best = bk.b14 > 0 && (on.b14 < 0 || bk.b14 < on.b14 - 60) ? 'back' : on.b14 > 0 && on.b14 < bk.b14 - 60 ? 'on' : ''; if (best && !st.crash) { const g = G.c.lat === 'off' ? 'on' : G.c.lat; a(g === best, g === best ? 'Quickest way out of the mountains. Good.' : `Quicker way to 14,000 ft: ${best === 'back' ? 'turn back to the north' : 'continue to the south'}.`); }
  a(!!L.atc, L.atc ? 'MAYDAY and 7700 sent.' : 'ATC does not know: MAYDAY and 7700 are missing.'); a(!!L.pa, L.pa ? 'Cabin informed.' : 'Cabin not informed.');
  return { ok: !st.crash && st.low <= 3 && !r.noO2 && sp === want && !!L.atc, P, h: st.crash ? 'Flight into terrain.' : st.low > 3 ? 'Too low over the mountains. This was luck.' : r.noO2 ? 'The passengers ran out of oxygen.' : r.t10 > 0 ? 'Safe level reached.' : 'The descent took too long.' };
}
