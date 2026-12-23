// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−');
const fmt = n => neg(Math.round(n).toLocaleString('en-US'));
const degS = (r, d) => { const v = (r / DEG).toFixed(d || 0); return neg(+v === 0 ? '0' : v) + '°'; };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const isPhone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
// mode: 'fly' (gerechneter Flug) oder 'bal' (Gleichgewicht, mit den Reglern im Reiter VMCA eingestellt). who: 'demo' (Pilot) oder 'user' (Hand).
// phase: 'fly', 'done'. side: ausgefallenes Triebwerk (0 links, 1 rechts). show: Zusätze im Bild ('mom' Momente, 'wind' Anströmung, 'arm' Hebelarm).
const S = { mode: 'fly', view: 'top', scn: 'cut', tech: 'ok', side: 0, who: 'demo', phase: 'fly', show: 'mom wind', play: true, slow: 1, labels: true, coach: true, t: 0, q: 'kt', guess: '' };
const has = k => (' ' + S.show + ' ').includes(' ' + k + ' ');
// Einstellungen im Reiter VMCA; die Zielwerte, gezeichnet wird weich nachgeführt
const BAL = { ac: 'da42', side: 0, lv: 1, feath: 0, cg: 1, bank: 5, m: 1900, h: 0, kt: 90, conf: 'to', x: 'bank' };
const sideN = i => i ? 'right' : 'left', SideN = i => i ? 'Right' : 'Left';
