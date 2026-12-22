// Der Sidestick unten links: eigenes kleines 3D-Bild (Griff auf der Konsole), mit Maus, Finger oder Pfeiltasten zu ziehen.
// Nach hinten ziehen = Nase hoch. Losgelassen springt er in die Mitte, wie im Flugzeug.
const ST = { x: 0, y: 0, ux: 0, uy: 0, drag: false, keys: {}, trim: 0, ped: 0 };
const stickEl = $('#stick'), stickPad = $('#stickPad'), stickDot = $('#stickDot');
const STK = (() => {
  let r; try { r = new T.WebGLRenderer({ canvas: $('#stickCv'), antialias: true, alpha: true }); } catch (e) { return null; }
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 40); cam.position.set(0, 6.6, 8.4); cam.lookAt(0, 0.95, 0);
  sc.add(new T.HemisphereLight(0xffffff, 0x4a5668, 0.85)); const k = new T.DirectionalLight(0xffffff, 0.9); k.position.set(-3, 7, 4); sc.add(k); const b = new T.DirectionalLight(0x9fc0ff, 0.5); b.position.set(4, 3, -5); sc.add(b);
  const st = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.1 }, o));
  const rubber = st('#20262f', { roughness: 0.8 }), dark = st('#2f3744', { roughness: 0.6 }), grip = st('#3d4757', { roughness: 0.5 });
  // Konsole mit Rahmen, Faltenbalg
  const sh = new T.Shape(), w = 1.62, c = 0.35; sh.moveTo(-w + c, -w); sh.lineTo(w - c, -w); sh.quadraticCurveTo(w, -w, w, -w + c); sh.lineTo(w, w - c); sh.quadraticCurveTo(w, w, w - c, w); sh.lineTo(-w + c, w); sh.quadraticCurveTo(-w, w, -w, w - c); sh.lineTo(-w, -w + c); sh.quadraticCurveTo(-w, -w, -w + c, -w);
  const pl = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 10 }), dark); pl.rotation.x = -Math.PI / 2; pl.position.y = -0.2; sc.add(pl);
  const lathe = (p, m, n) => new T.Mesh(new T.LatheGeometry(p.map(q => new T.Vector2(q[0], q[1])), n || 40), m);
  const bel = []; for (let i = 0; i < 6; i++) { const u = i / 6, l = lathe([[1.12 - u * 0.75, 0], [1.16 - u * 0.75, 0.05], [1.04 - u * 0.75, 0.13]], rubber); l.material.side = T.DoubleSide; bel.push(l); sc.add(l); }
  // Griff: ergonomische Säule mit Auflage, Funktaste und rotem Vorrangknopf
  const G = new T.Group(); sc.add(G);
  const shaft = new T.Mesh(new T.CylinderGeometry(0.17, 0.2, 0.7, 20), rubber); shaft.position.y = 0.75; G.add(shaft);
  const col = lathe([[0.0001, 1.0], [0.42, 1.0], [0.47, 1.06], [0.44, 1.14], [0.31, 1.26], [0.3, 1.45], [0.335, 1.65], [0.32, 1.85], [0.35, 2.05], [0.42, 2.22], [0.44, 2.4], [0.38, 2.55], [0.22, 2.64], [0.0001, 2.66]], grip, 36); col.scale.set(0.92, 1, 1.12); G.add(col);
  for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.TorusGeometry(0.315, 0.035, 8, 30, Math.PI), rubber); f.rotation.x = Math.PI / 2; f.position.set(0, 1.38 + i * 0.16, -0.02); f.rotation.z = Math.PI; f.scale.set(0.95, 1.12, 1); G.add(f); }
  const red = new T.Mesh(new T.CylinderGeometry(0.105, 0.115, 0.1, 24), st('#e02a35', { roughness: 0.35, emissive: new T.Color('#5a0a10') })); red.position.set(-0.1, 2.67, 0.1); red.rotation.x = 0.25; G.add(red);
  const trig = new T.Mesh(new T.BoxGeometry(0.2, 0.34, 0.16), rubber); trig.position.set(0, 2.2, -0.45); G.add(trig);
  let sz = 0, lx = 9, ly = 9;
  return { draw() {
    const s = $('#stickCv').clientWidth; if (!s) return; if (s !== sz) { r.setSize(s, s, false); sz = s; lx = 9; }
    if (Math.abs(ST.x - lx) + Math.abs(ST.y - ly) < 0.002) return; lx = ST.x; ly = ST.y;
    G.rotation.set(ST.y * 0.33, 0, -ST.x * 0.36);
    bel.forEach((l, i) => { const u = i / 6; l.position.set(Math.sin(ST.x * 0.36) * u * 0.75, u * 0.72, Math.sin(ST.y * 0.33) * u * 0.75); l.rotation.set(ST.y * 0.33 * u, 0, -ST.x * 0.36 * u); });
    r.render(sc, cam);
  } };
})();
function stickFrom(e) {
  const b = stickPad.getBoundingClientRect(), R = b.width * 0.40; let x = (e.clientX - ST.ox) / R, y = (e.clientY - ST.oy) / R;
  ST.ux = clamp(x, -1, 1); ST.uy = clamp(y, -1, 1); if (Math.abs(ST.ux) < 0.06) ST.ux = 0; if (Math.abs(ST.uy) < 0.06) ST.uy = 0;
}
stickPad.addEventListener('pointerdown', e => { ST.drag = true; ST.ox = e.clientX; ST.oy = e.clientY; try { stickPad.setPointerCapture(e.pointerId); } catch (x) {} takeOver(); stickFrom(e); e.preventDefault(); });
stickPad.addEventListener('pointermove', e => { if (ST.drag) stickFrom(e); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stickPad.addEventListener(n, () => { ST.drag = false; ST.ux = ST.uy = 0; });
const KEY = { ArrowDown: ['y', 1], ArrowUp: ['y', -1], ArrowLeft: ['x', -1], ArrowRight: ['x', 1] };
document.addEventListener('keydown', e => {
  if (!KEY[e.key] || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || (e.target.classList && e.target.classList.contains('ar-tab'))) return;
  ST.keys[e.key] = true; takeOver(); e.preventDefault();
});
document.addEventListener('keyup', e => { if (KEY[e.key]) ST.keys[e.key] = false; });
window.addEventListener('blur', () => { ST.keys = {}; ST.drag = false; ST.ux = ST.uy = 0; ST.trim = 0; ST.ped = 0; });
// Trimmrad und Pedale: gedrückt halten
$$('#trim [data-t]').forEach(b => {
  const [k, v] = b.dataset.t.split(':'), off = () => { ST[k] = 0; b.classList.remove('on'); };
  b.addEventListener('pointerdown', e => { takeOver(); ST[k] = +v; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
  ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(n => b.addEventListener(n, off));
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { takeOver(); ST[k] = +v; e.preventDefault(); } }); b.addEventListener('keyup', off);
});
// Knüppelweg des Bildes: folgt der Hand schnell, dem Skript genau
function stickStep(dt, scr) {
  let tx, ty;
  if (scr) { tx = scr.x; ty = scr.y; } else if (ST.drag) { tx = ST.ux; ty = ST.uy; }
  else { tx = (ST.keys.ArrowRight ? 1 : 0) - (ST.keys.ArrowLeft ? 1 : 0); ty = (ST.keys.ArrowDown ? 1 : 0) - (ST.keys.ArrowUp ? 1 : 0); }
  const k = 1 - Math.exp(-dt / (ST.drag ? 0.03 : 0.07)); ST.x += (tx - ST.x) * k; ST.y += (ty - ST.y) * k;
  if (Math.abs(ST.x) < 0.004 && !tx) ST.x = 0; if (Math.abs(ST.y) < 0.004 && !ty) ST.y = 0;
}
function stickUi() {
  if (STK) STK.draw();
  stickDot.style.transform = `translate(${(ST.x * 40).toFixed(1)}%,${(ST.y * 40).toFixed(1)}%)`;
}
