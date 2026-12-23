// Unten links: die Steuersäule der 737 als eigenes kleines 3D-Bild (beim Airbus der Sidestick), nur für die Längssteuerung.
// Ziehen nach unten = ziehen = Nase hoch. Die Säule bleibt, wo die Hand sie hält, auch wenn der Finger einen Schalter drückt; «Let go» lässt sie los.
const ST = { y: 0, hy: 0, drag: false, keys: {}, sw: 0, crank: 0, grab: false, lever: null };
const stickPad = $('#stickPad'), stickDot = $('#stickDot'), GAMMA = 1.6;
const toY = h => sgn_(h) * Math.pow(Math.abs(h), GAMMA), toH = y => sgn_(y) * Math.pow(Math.abs(y), 1 / GAMMA);     // um die Mitte feiner
const STK = (() => {
  let r; try { r = new T.WebGLRenderer({ canvas: $('#stickCv'), antialias: true, alpha: true }); } catch (e) { return null; }
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, 0.1, 40); cam.position.set(0, 4.6, 8.8); cam.lookAt(0, 1.25, 0);
  sc.add(new T.HemisphereLight(0xffffff, 0x4a5668, 0.9)); const k = new T.DirectionalLight(0xffffff, 0.9); k.position.set(-3, 7, 4); sc.add(k); const b = new T.DirectionalLight(0x9fc0ff, 0.5); b.position.set(4, 3, -5); sc.add(b);
  const st = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.1 }, o)), dark = st('#2b323c'), grip = st('#3e4652', { roughness: 0.45 }), col = st('#77828a', { metalness: 0.3 }), org = st('#ff9f1c'), cream = st('#d6cdb2');
  const add = (g, m, p, x, y, z, rx, ry, rz) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); p.add(o); return o; };
  // Boeing: Säule mit Steuerhorn, oben am linken Horn der Trimmschalter
  const G = new T.Group(); G.position.y = -0.9; sc.add(G); add(new T.CylinderGeometry(0.8, 0.95, 0.16, 32), dark, sc, 0, -0.95, 0); add(new T.CylinderGeometry(0.16, 0.22, 3, 20), col, G, 0, 1.5, 0); add(new T.BoxGeometry(0.55, 0.5, 0.36), cream, G, 0, 3, 0.05);
  const pts = s => new T.CatmullRomCurve3([[0.1, 2.95, 0.12], [0.75, 2.88, 0.14], [1.12, 3.0, 0.14], [1.24, 3.4, 0.14], [1.14, 3.85, 0.14]].map(p => new T.Vector3(p[0] * s, p[1], p[2]))); for (const s of [-1, 1]) { add(new T.TubeGeometry(pts(s), 30, 0.13, 12), grip, G, 0, 0, 0); add(new T.SphereGeometry(0.14, 16, 12), grip, G, 1.14 * s, 3.86, 0.14); }
  const th = add(new T.BoxGeometry(0.13, 0.22, 0.1), org, G, -1.1, 3.82, 0.3);
  // Airbus: Sidestick
  const A = new T.Group(); A.position.y = -0.8; sc.add(A); add(new T.CylinderGeometry(0.2, 0.42, 0.8, 20), dark, A, 0, 0.4, 0); add(new T.CylinderGeometry(0.4, 0.3, 1.9, 24), grip, A, 0, 1.75, 0); add(new T.SphereGeometry(0.4, 24, 16), grip, A, 0, 2.7, 0); add(new T.CylinderGeometry(0.12, 0.12, 0.12, 18), st('#e02a35'), A, -0.08, 3.08, 0.12);
  let sz = 0, ly = 9, lt = 9, lb = null;
  return { draw(y, tr, bus) {
    const s = $('#stickCv').clientWidth; if (!s) return; if (s !== sz) { r.setSize(s, s, false); sz = s; ly = 9; } if (Math.abs(y - ly) < 0.002 && tr === lt && bus === lb) return; ly = y; lt = tr; lb = bus;
    G.visible = !bus; A.visible = bus; (bus ? A : G).rotation.x = y * 0.42; th.position.y = 3.82 + tr * -0.06; org.emissive.set(tr ? '#a04a00' : '#000000'); r.render(sc, cam);
  } };
})();
function stickFrom(e) { const R = stickPad.getBoundingClientRect().height * 0.4; ST.hy = clamp(ST.h0 + (e.clientY - ST.oy) / R, -1, 1); if (Math.abs(ST.hy) < 0.03) ST.hy = 0; }
stickPad.addEventListener('pointerdown', e => { if (!canFly()) return; takeOver(); ST.drag = true; ST.oy = e.clientY; ST.h0 = ST.hy = toH(ST.y); try { stickPad.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
stickPad.addEventListener('pointermove', e => { if (ST.drag) stickFrom(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stickPad.addEventListener(n, () => { ST.drag = false; });
document.addEventListener('keydown', e => {
  if (!['ArrowUp', 'ArrowDown'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey || !canFly() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || (e.target.classList && e.target.classList.contains('ar-tab')) || e.target.id === 'levPad') return;
  if (S.who !== 'user' && !document.activeElement.closest('.ar-stage, body')) return; ST.keys[e.key] = true; takeOver(); e.preventDefault();
});
document.addEventListener('keyup', e => { ST.keys[e.key] = false; });
window.addEventListener('blur', () => { ST.keys = {}; ST.drag = false; ST.sw = 0; });
$('#relBtn').addEventListener('click', () => { ST.hy = 0; ST.drag = false; });
// Trimmschalter am Horn: gedrückt halten. Rad von Hand: ein Druck schaltet ein, der nächste aus
$$('#lev [data-t]').forEach(b => {
  const off = () => { ST.sw = 0; }; b.addEventListener('pointerdown', e => { if (!canFly()) return; takeOver(); ST.sw = +b.dataset.t; try { b.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
  ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(n => b.addEventListener(n, off)); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { takeOver(); ST.sw = +b.dataset.t; e.preventDefault(); } }); b.addEventListener('keyup', off);
});
$$('#lev [data-c]').forEach(b => b.addEventListener('click', () => { if (!canFly()) return; takeOver(); const v = +b.dataset.c; if (!v) { ST.grab = !(ST.grab || ST.crank); ST.crank = 0; } else { ST.crank = ST.crank === v ? 0 : v; ST.grab = false; } uiDirty = true; }));
$('#cutBtn').addEventListener('click', () => { if (!canFly()) return; takeOver(); const s = cur(), v = !(s.cutMain && s.cutAp); s.cutMain = s.cutAp = v; uiDirty = true; });
$('#apBtn').addEventListener('click', () => { if (!canFly()) return; takeOver(); const s = cur(); if (s.ap) { dropAp(s, 'pilot'); ST.y = s.y; ST.hy = toH(s.y); } uiDirty = true; });
// Säulenweg des Bildes: folgt der Hand schnell, dem Skript genau
function stickStep(dt, y) {
  if (y !== null) { ST.y = y; ST.hy = toH(y); return; } const d = (ST.keys.ArrowDown ? 1 : 0) - (ST.keys.ArrowUp ? 1 : 0); if (d) ST.hy = clamp(ST.hy + d * 0.45 * dt, -1, 1); ST.y += (toY(ST.hy) - ST.y) * (1 - Math.exp(-dt / 0.05));
}
function stickUi(s) { const h = toH(clamp(ST.y, -1, 1)); if (STK) STK.draw(h, userFly() ? ST.sw : PIL[0] && PIL[0].o ? PIL[0].o.sw || 0 : 0, s.id === 'a321'); stickDot.style.transform = `translateY(${(h * 40).toFixed(1)}%)`; stickDot.style.setProperty('--c', Math.abs(s.F) > 334 ? SC.warn : Math.abs(s.F) > 222 ? SC.up : '#ff9f1c'); }
