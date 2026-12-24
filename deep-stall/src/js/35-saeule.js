// Unten links: die Steuersäule als eigenes kleines 3D-Bild, nur für die Längssteuerung. Ziehen nach unten = ziehen = Nase hoch.
// Die Säule bleibt, wo die Hand sie hält. Der Drücker (Stick Pusher) schiebt sie nach vorn, der Rüttler lässt sie zittern.
const ST = { y: 0, hy: 0, h0: 0, oy: 0, drag: false, keys: {}, lever: null, st: 0, pus: null, chute: '', touched: false, free: false };
const stickPad = $('#stickPad'), stickDot = $('#stickDot'), GAMMA = 1.4;
const toY = h => sgn_(h) * Math.pow(Math.abs(h), GAMMA), toH = y => sgn_(y) * Math.pow(Math.abs(y), 1 / GAMMA);
const yOf = de => clamp(de / 20, -1, 1), deOf = y => y * 20;
const STK = (() => {
  let r; try { r = new T.WebGLRenderer({ canvas: $('#stickCv'), antialias: true, alpha: true }); } catch (e) { return null; }
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, 0.1, 40); cam.position.set(0, 4.6, 8.8); cam.lookAt(0, 1.25, 0);
  sc.add(new T.HemisphereLight(0xffffff, 0x4a5668, 0.9)); const k = new T.DirectionalLight(0xffffff, 0.9); k.position.set(-3, 7, 4); sc.add(k); const b = new T.DirectionalLight(0x9fc0ff, 0.5); b.position.set(4, 3, -5); sc.add(b);
  const st = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.1 }, o)), dark = st('#2b323c'), grip = st('#3e4652', { roughness: 0.45 }), col = st('#77828a', { metalness: 0.3 });
  const add = (g, m, p, x, y, z, rx, ry, rz) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); p.add(o); return o; };
  // Säule mit Horn, vereinfacht
  const G = new T.Group(); G.position.y = -0.9; sc.add(G); add(new T.CylinderGeometry(0.8, 0.95, 0.16, 32), dark, sc, 0, -0.95, 0); add(new T.CylinderGeometry(0.15, 0.2, 3, 20), col, G, 0, 1.5, 0); add(new T.CylinderGeometry(0.3, 0.3, 0.3, 28), col, G, 0, 3.05, 0.08, Math.PI / 2); add(new T.BoxGeometry(1.9, 0.16, 0.14), grip, G, 0, 3.02, 0.14);
  const pts = s => new T.CatmullRomCurve3([[0.85, 3.02, 0.14], [1.12, 3.05, 0.14], [1.25, 3.4, 0.14], [1.2, 3.85, 0.14]].map(p => new T.Vector3(p[0] * s, p[1], p[2]))); for (const s of [-1, 1]) { add(new T.TubeGeometry(pts(s), 30, 0.13, 12), grip, G, 0, 0, 0); add(new T.SphereGeometry(0.14, 16, 12), grip, G, 1.2 * s, 3.86, 0.14); }
  let sz = 0, ly = 9; return { draw(y) { const s = $('#stickCv').clientWidth; if (!s) return; if (s !== sz) { r.setSize(s, s, false); sz = s; ly = 9; } if (Math.abs(y - ly) < 0.002) return; ly = y; G.rotation.x = y * 0.42; r.render(sc, cam); } };
})();
function stickFrom(e) { const R = stickPad.getBoundingClientRect().height * 0.4; ST.hy = clamp(ST.h0 + (e.clientY - ST.oy) / R, -1, 1); }
const grabCol = () => { ST.free = false; ST.touched = true; };
stickPad.addEventListener('pointerdown', e => { if (!canFly()) return; takeOver(); grabCol(); ST.drag = true; ST.oy = e.clientY; ST.h0 = ST.hy = toH(ST.y); try { stickPad.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
stickPad.addEventListener('pointermove', e => { if (ST.drag) stickFrom(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stickPad.addEventListener(n, () => { ST.drag = false; });
document.addEventListener('keydown', e => {
  if (!['ArrowUp', 'ArrowDown'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey || !canFly() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || (e.target.classList && e.target.classList.contains('ar-tab')) || e.target.id === 'levPad') return;
  if (S.who !== 'user' && !document.activeElement.closest('.ar-stage, body')) return; if (!ST.keys[e.key]) { takeOver(); grabCol(); ST.hy = toH(ST.y); } ST.keys[e.key] = true; e.preventDefault();
});
document.addEventListener('keyup', e => { ST.keys[e.key] = false; });
window.addEventListener('blur', () => { ST.keys = {}; ST.drag = false; ST.st = 0; });
// Trimmtasten (halten), Drücker, Schirm
$$('#ctl [data-t]').forEach(b => { b.addEventListener('pointerdown', e => { if (!canFly()) return; takeOver(); ST.st = +b.dataset.t; try { b.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { ST.st = 0; }); b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && canFly()) { takeOver(); ST.st = +b.dataset.t; e.preventDefault(); e.stopPropagation(); } }); b.addEventListener('keyup', () => { ST.st = 0; }); });
$('#pusBtn').addEventListener('click', () => { if (!canFly()) return; takeOver(); cur().pus = !cur().pus; uiDirty = true; });
$('#chuBtn').addEventListener('click', () => { if (!canFly()) return; takeOver(); ST.chute = cur().chute ? 'cut' : 'out'; uiDirty = true; });
// Säulenweg des Bildes: folgt der Hand oder (Vorführung, Drücker) dem verlangten Ruder
function stickStep(dt, y) {
  if (y !== null) { ST.y = y; if (!ST.drag) ST.hy = toH(y); return; } const d = (ST.keys.ArrowDown ? 1 : 0) - (ST.keys.ArrowUp ? 1 : 0); if (d) ST.hy = clamp(ST.hy + d * 1.2 * dt, -1, 1); ST.y += (toY(ST.hy) - ST.y) * (1 - Math.exp(-dt / 0.05));
}
function stickUi(s, now) { const sk = s.sh && S.play && !calmMotion.matches ? Math.sin(now * 0.13) * 0.045 : 0, h = toH(clamp(yOf(S.mode === 'lab' ? s.de : s.want === undefined ? s.de : s.want), -1, 1)) + sk; if (STK) STK.draw(h); stickDot.style.transform = `translateY(${(clamp(h, -1, 1) * 40).toFixed(1)}%)`; stickDot.style.setProperty('--c', s.pu ? SC.warn : '#ff9f1c'); }
