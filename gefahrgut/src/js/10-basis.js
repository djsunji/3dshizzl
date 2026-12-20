// Grundlagen: Hilfen und Zustand. Daten und Regeln stehen in 05-daten.js. Masse im Bild in Metern, y nach oben, x zur Nase.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const kg = n => fmt(n) + ' kg';
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const sg1 = n => (n > 0.05 ? '+' : '') + f1(n);
const hmm = m => { m = Math.max(0, Math.round(m)); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  plan: null, P: null,          // aktueller Ladeplan (Kopie aus R.PLANS) und sein Name
  pax: true,                    // Fluggastflugzeug (A321neo mit Fluggästen)
  tab: 'lessons', view: 'all',
  sel: null,                    // gewähltes Kennzeichen (Reiter Labels)
  item: null,                   // hervorgehobene Sendung
  labels: true, skin: 'cut', ramZone: false,  // Beschriftungen; Abstand zum Kabinenboden zeigen
  sc: null, t: 0, play: false,  // Fall im Reiter Incidents und Zeit darin (s)
  signed: false,                // NOTOC vom Kommandanten unterschrieben
  fire: false,                  // Brandschutz (Rauchmelder, Löschmittel) zeigen
};
