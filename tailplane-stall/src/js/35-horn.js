// Unten links: das Steuerhorn als eigenes kleines 3D-Bild, nur für die Längssteuerung. Ziehen nach unten = ziehen = Nase hoch.
// Das Horn bleibt, wo die Hand es hält. Reisst das Leitwerk ab, wird es aus der Hand gerissen: neu fassen und ziehen.
const ST = { y: 0, hy: 0, h0: 0, oy: 0, py: 0, drag: false, keys: {}, lever: null, f: null, touched: false, snatch: 0, free: false };
const stickPad = $('#stickPad'), stickDot = $('#stickDot'), GAMMA = 1.4;
const toY = h => sgn_(h) * Math.pow(Math.abs(h), GAMMA), toH = y => sgn_(y) * Math.pow(Math.abs(y), 1 / GAMMA);
const yOf = de => clamp(de > 0 ? de / AC.UP : de / AC.DN, -1, 1), deOf = y => y > 0 ? y * AC.UP : y * AC.DN;
const STK = (() => {
  let r; try { r = new T.WebGLRenderer({ canvas: $('#stickCv'), antialias: true, alpha: true }); } catch (e) { return null; }
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, 0.1, 40); cam.position.set(0, 4.6, 8.8); cam.lookAt(0, 1.25, 0);
  sc.add(new T.HemisphereLight(0xffffff, 0x4a5668, 0.9)); const k = new T.DirectionalLight(0xffffff, 0.9); k.position.set(-3, 7, 4); sc.add(k); const b = new T.DirectionalLight(0x9fc0ff, 0.5); b.position.set(4, 3, -5); sc.add(b);
  const st = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.1 }, o)), dark = st('#2b323c'), grip = st('#3e4652', { roughness: 0.45 }), col = st('#77828a', { metalness: 0.3 });
  const add = (g, m, p, x, y, z, rx, ry, rz) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); p.add(o); return o; };
  // Twin Otter: eine Säule in der Mitte des Fussraums, oben der Ausleger mit dem Horn
  const G = new T.Group(); G.position.y = -0.9; sc.add(G); add(new T.CylinderGeometry(0.8, 0.95, 0.16, 32), dark, sc, 0, -0.95, 0); add(new T.CylinderGeometry(0.15, 0.2, 3, 20), col, G, 0, 1.5, 0); add(new T.CylinderGeometry(0.3, 0.3, 0.3, 28), col, G, 0, 3.05, 0.08, Math.PI / 2); add(new T.BoxGeometry(1.9, 0.16, 0.14), grip, G, 0, 3.02, 0.14);
  const pts = s => new T.CatmullRomCurve3([[0.85, 3.02, 0.14], [1.12, 3.05, 0.14], [1.25, 3.4, 0.14], [1.2, 3.85, 0.14]].map(p => new T.Vector3(p[0] * s, p[1], p[2]))); for (const s of [-1, 1]) { add(new T.TubeGeometry(pts(s), 30, 0.13, 12), grip, G, 0, 0, 0); add(new T.SphereGeometry(0.14, 16, 12), grip, G, 1.2 * s, 3.86, 0.14); }
  let sz = 0, ly = 9; return { draw(y) { const s = $('#stickCv').clientWidth; if (!s) return; if (s !== sz) { r.setSize(s, s, false); sz = s; ly = 9; } if (Math.abs(y - ly) < 0.002) return; ly = y; G.rotation.x = y * 0.42; r.render(sc, cam); } };
})();
function stickFrom(e) { ST.py = e.clientY; const R = stickPad.getBoundingClientRect().height * 0.4; ST.hy = clamp(ST.h0 + (e.clientY - ST.oy) / R, -1, 1); }
const grabYoke = () => { ST.free = false; ST.snatch = 0; ST.touched = true; };
stickPad.addEventListener('pointerdown', e => { if (!canFly()) return; takeOver(); grabYoke(); ST.drag = true; ST.oy = ST.py = e.clientY; ST.h0 = ST.hy = toH(ST.y); try { stickPad.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
stickPad.addEventListener('pointermove', e => { if (ST.drag) { if (ST.snatch > 0) ST.py = e.clientY; else stickFrom(e); } });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stickPad.addEventListener(n, () => { ST.drag = false; });
document.addEventListener('keydown', e => {
  if (!['ArrowUp', 'ArrowDown'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey || !canFly() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || (e.target.classList && e.target.classList.contains('ar-tab')) || e.target.id === 'levPad') return;
  if (S.who !== 'user' && !document.activeElement.closest('.ar-stage, body')) return; if (!ST.keys[e.key]) { takeOver(); grabYoke(); ST.hy = toH(ST.y); } ST.keys[e.key] = true; e.preventDefault();
});
document.addEventListener('keyup', e => { ST.keys[e.key] = false; });
window.addEventListener('blur', () => { ST.keys = {}; ST.drag = false; });
$('#relBtn').addEventListener('click', () => { ST.free = true; ST.drag = false; uiDirty = true; });
$$('#ctl [data-f]').forEach(b => b.addEventListener('click', () => { if (!canFly()) return; takeOver(); ST.f = +b.dataset.f; uiDirty = true; }));
// Säulenweg des Bildes: folgt der Hand, dem Skript oder (losgelassen, weggerissen) dem Ruder
function stickStep(dt, y) {
  if (y !== null) { ST.y = y; ST.hy = toH(y); return; } const d = (ST.keys.ArrowDown ? 1 : 0) - (ST.keys.ArrowUp ? 1 : 0); if (d) ST.hy = clamp(ST.hy + d * 0.9 * dt, -1, 1); ST.y += (toY(ST.hy) - ST.y) * (1 - Math.exp(-dt / 0.05));
}
function stickUi(s) { const h = toH(clamp(yOf(s.de) + (S.play && !calmMotion.matches ? s.buf * 0.0011 : 0), -1, 1)); if (STK) STK.draw(h); stickDot.style.transform = `translateY(${(h * 40).toFixed(1)}%)`; const F = Math.abs(s.F); stickDot.style.setProperty('--c', F > 445 ? SC.warn : F > 200 ? SC.up : '#ff9f1c'); }
