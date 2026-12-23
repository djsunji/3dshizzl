// Grundlagen: Hilfen, Massstab und Zustand. Im Bild: 1 Einheit = 1 m, y = Höhe über Meer, +x Osten (mit dem Höhenwind), +z Süden.
// Triebwerk, Leitschaufel und Temperatursonde sind eigene Szenen im Ursprung, dort fliesst die Luft nach +x.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = IC.cl, smooth = IC.sm, lerp = IC.mix;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C', gm = w => w < 0.05 ? '0' : w.toFixed(1);
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand ---------- */
// x: Lage im Schnitt (km), sec: 0 Wolke, 1 Eisgehalt, 2 Radarecho, map: Karte von oben ('' Wolke, ice, fl Echo auf Flugfläche, low Echo unter der Nullgradgrenze)
// t: Minuten der Begegnung (Triebwerk, Anzeichen), pwr Leistung, lev Eisgehalt, kind Folge, wall kalte oder warme Fläche; rt Weg, p Weg in %, tilt, gain: Radar; night
const DEF = { fl: 350, sec: 1, map: '', pwr: 'idle', lev: 'high', kind: 'surge', wall: 'warm', rt: 'direct', tilt: 0, gain: false, night: false };
const S = Object.assign({ mode: 'storm', view: 'wide', play: true, labels: true, x: -90, t: 0, p: 0 }, DEF);
const ALT = () => S.fl * 100 * IC.FT, MACH = 0.78;
const encNow = () => IC.enc(S.t, { kind: S.kind, lev: S.lev, pwr: S.pwr }), SIGY = 350 * 100 * IC.FT;
