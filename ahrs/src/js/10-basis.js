// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (AH).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, { clamp, sm } = AH;
const smooth = (x, a, b) => sm(x, a, b), lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−'), n0 = v => { const r = Math.round(v); return neg(r === 0 ? 0 : r); }, n1 = v => { const r = Math.round(v * 10) / 10; return neg((r === 0 ? 0 : r).toFixed(1)); };
const p3 = h => String(((Math.round(h) % 360) + 360) % 360 || 360).padStart(3, '0');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const isPhone = () => matchMedia('(max-width:820px)').matches, CALM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Zustand ---------- */
// mode: fly (gerechneter Flug oder Boden) | chip (Stimmgabel) | acce (zwei Beschleunigungsmesser) | disc (Drehteller) | gens (drei Kreisel) |
//       box (Gerät offen) | fan (viele Kreisel, eine Stunde) | north (Nordsuche)
const DEFS = () => ({ scn: 'weave', src: 'full', grade: 'ahrs', out: '', ali: 'still', dual: 0, xray: 0, up: 0, rate: 0, push: 0, sec: 0, w: 40, dk: 'free', ag: 0.2, ax: 'roll', fk: 'bias', lat: 47, q: 'ph' });
const S = Object.assign({ mode: 'fly', view: 'behind', tab: 'lessons', play: true, slow: 1, labels: true, t: 0 }, DEFS());
const KC = { real: '#ffffff', shown: '#ff4fa3', acc: '#ffb020', gyro: '#2f8bff', mag: '#1fbf5b', cor: '#ff7a1a', vel: '#2f8bff', gps: '#a06bff', air: '#22b8cf', bad: '#f0413c' };
const INN = { gps: 'GPS', air: 'Air data', mag: 'Magnetometer', ins: 'Inertial sensors' }, inpOf = () => { const i = { gps: 1, air: 1, mag: 1, ins: 1 }; S.out.split(',').filter(Boolean).forEach(k => { i[k] = 0; }); return i; };
