// Grundlagen: Hilfen, Zustand, Farben der Phasen.
// Mikroskop (Reiter Growth, Types): jede Szene hat ihren eigenen Massstab (Balken unten links). Wolke: 1 Einheit = 1 km. Winterfront: waagrecht 12 km, senkrecht 0.625 km je Einheit.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.0003048;
const clamp = cl, lerp = (a, b, u) => a + (b - a) * u, V = (x, y, z) => new T.Vector3(x, y, z);
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), f2 = n => (Math.round(n * 100) / 100).toFixed(2);
const tC = t => { const r = Math.round(t); return (r < 0 ? '−' + -r : r) + ' °C'; };
const len = mm => mm < 0.01 ? f1(mm * 1000) + ' µm' : mm < 0.1 ? Math.round(mm * 1000) + ' µm' : mm < 1 ? f2(mm) + ' mm' : mm < 10 ? f1(mm) + ' mm' : f1(mm / 10) + ' cm';
const spd = v => v < 0.01 ? f1(v * 1000) + ' mm/s' : v < 1 ? Math.round(v * 100) + ' cm/s' : f1(v) + ' m/s';
const ftOf = km => { const f = km / FT; return f < 100 ? 'Ground' : fmt(Math.round(f / 100) * 100) + ' ft'; };
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const COARSE = matchMedia('(pointer: coarse)').matches;

/* ---------- Zustand ---------- */
const S = {
  mode: 'growth', ms: 'size', view: 'all', play: true, t: 0, labels: true,
  coal: 'large', bt: -15, hab: 'dendrite', dia: 0, type: 'RA',
  cloud: 'ns', w: 35, warm: 10, cold: -6, dist: 90,
};
const inMicro = () => S.mode === 'growth' || S.mode === 'types', msNow = () => S.mode === 'types' ? 'types' : S.ms;

/* ---------- Farben der Phasen ---------- */
const PH = { cloud: '#9fd0ff', drizzle: '#6db6ff', rain: '#2f8bff', crystal: '#ffffff', snow: '#ffffff', flake: '#ffffff', graupel: '#ffd9a0', hail: '#ff9d3c', melting: '#7fe0d8', super: '#e05cff', pellet: '#43e0a0' };
const PN = { cloud: 'Cloud droplet', drizzle: 'Drizzle drop', rain: 'Raindrop', crystal: 'Ice crystal', snow: 'Snowflake', flake: 'Snowflake', graupel: 'Graupel', hail: 'Hailstone', melting: 'Melting snow', super: 'Supercooled drop', pellet: 'Ice pellet' };
