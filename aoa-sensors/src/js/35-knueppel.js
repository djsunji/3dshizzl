// Unten links: Sidestick (Airbus) oder Steuersäule (737) als kleines 3D-Bild, nur längs. Nach unten ziehen = Nase hoch.
// Die Hand kann loslassen: der Sidestick federt zurück, die Säule bleibt stehen, damit ein Finger für den Trimmschalter frei wird.
const ST = { y: 0, hy: 0, drag: false, keys: {} }, stickPad = $('#stickPad'), stickDot = $('#stickDot'), sgn_ = v => v < 0 ? -1 : 1;
const toY = h => sgn_(h) * Math.pow(Math.abs(h), 1.5), toH = y => sgn_(y) * Math.pow(Math.abs(y), 1 / 1.5);
const STK = (() => {
  let r; try { r = new T.WebGLRenderer({ canvas: $('#stickCv'), antialias: true, alpha: true }); } catch (e) { return null; }
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); const sc = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, 0.1, 40); cam.position.set(0, 4.6, 8.8); cam.lookAt(0, 1.25, 0);
  sc.add(new T.HemisphereLight(0xffffff, 0x4a5668, 0.9)); const k = new T.DirectionalLight(0xffffff, 0.9); k.position.set(-3, 7, 4); sc.add(k); const b = new T.DirectionalLight(0x9fc0ff, 0.5); b.position.set(4, 3, -5); sc.add(b);
  const st = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.1 }, o)), dark = st('#2b323c'), grip = st('#3e4652', { roughness: 0.45 }), col = st('#77828a', { metalness: 0.3 }), org = st('#ff9f1c'), cream = st('#d6cdb2'), add = (g, m, p, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
  const G = new T.Group(); G.position.y = -0.9; sc.add(G); add(new T.CylinderGeometry(0.8, 0.95, 0.16, 32), dark, sc, 0, -0.95, 0); add(new T.CylinderGeometry(0.16, 0.22, 3, 20), col, G, 0, 1.5, 0); add(new T.BoxGeometry(0.55, 0.5, 0.36), cream, G, 0, 3, 0.05);
  for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3([[0.1, 2.95, 0.12], [0.75, 2.88, 0.14], [1.12, 3.0, 0.14], [1.24, 3.4, 0.14], [1.14, 3.85, 0.14]].map(p => new T.Vector3(p[0] * s, p[1], p[2]))); add(new T.TubeGeometry(c, 30, 0.13, 12), grip, G, 0, 0, 0); add(new T.SphereGeometry(0.14, 16, 12), grip, G, 1.14 * s, 3.86, 0.14); }
  const th = add(new T.BoxGeometry(0.13, 0.22, 0.1), org, G, -1.1, 3.82, 0.3), A = new T.Group(); A.position.y = -0.8; sc.add(A); add(new T.CylinderGeometry(0.2, 0.42, 0.8, 20), dark, A, 0, 0.4, 0); add(new T.CylinderGeometry(0.4, 0.3, 1.9, 24), grip, A, 0, 1.75, 0); add(new T.SphereGeometry(0.4, 24, 16), grip, A, 0, 2.7, 0); add(new T.CylinderGeometry(0.12, 0.12, 0.12, 18), st('#e02a35'), A, -0.08, 3.08, 0.12);
  let sz = 0, key = '';
  return { draw(h, tr, bus) { const s = $('#stickCv').clientWidth; if (!s) return; if (s !== sz) { r.setSize(s, s, false); sz = s; key = ''; } const q = h.toFixed(2) + tr + bus; if (q === key) return; key = q; G.visible = !bus; A.visible = bus; (bus ? A : G).rotation.x = h * 0.42; th.position.y = 3.82 + tr * 0.06; org.emissive.set(tr ? '#a04a00' : '#000000'); r.render(sc, cam); } };
})();
const canFly = () => S.mode === 'fly' && !!SIMS[0] && !cur().done, busNow = () => cur().C.ac === 'a321';
stickPad.addEventListener('pointerdown', e => { if (!canFly()) return; takeOver(); S.play = true; ST.drag = true; ST.oy = e.clientY; ST.h0 = ST.hy = toH(HAND.y); try { stickPad.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
stickPad.addEventListener('pointermove', e => { if (!ST.drag) return; const R = stickPad.getBoundingClientRect().height * 0.4; ST.hy = clamp(ST.h0 + (e.clientY - ST.oy) / R, -1, 1); if (Math.abs(ST.hy) < 0.04) ST.hy = 0; });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stickPad.addEventListener(n, () => { if (!ST.drag) return; ST.drag = false; if (SIMS[0] && busNow()) ST.hy = 0; });
document.addEventListener('keydown', e => { if (!['ArrowUp', 'ArrowDown'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey || !canFly() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.id === 'levPad' || !(e.target === document.body || e.target.closest && e.target.closest('.ar-stage'))) return; ST.keys[e.key] = true; takeOver(); e.preventDefault(); });
document.addEventListener('keyup', e => { ST.keys[e.key] = false; }); window.addEventListener('blur', () => { ST.keys = {}; ST.drag = false; HAND.trim = 0; });
$$('#lev [data-t]').forEach(b => {
  const off = () => { HAND.trim = 0; b.classList.remove('hold'); }, on = () => { if (!canFly()) return; takeOver(); HAND.trim = +b.dataset.t; b.classList.add('hold'); };
  b.addEventListener('pointerdown', e => { on(); try { b.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }); ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(n => b.addEventListener(n, off)); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { on(); e.preventDefault(); } }); b.addEventListener('keyup', off);
});
function stickStep(dt) { if (!userFly()) { ST.hy = toH(cur().y); return; } const bus = busNow(), d = (ST.keys.ArrowDown ? 1 : 0) - (ST.keys.ArrowUp ? 1 : 0); if (d) ST.hy = clamp(ST.hy + d * 0.7 * dt, -1, 1); else if (bus && !ST.drag) ST.hy = 0; const y = toY(ST.hy); HAND.y += (y - HAND.y) * (1 - Math.exp(-dt / 0.06)); if (Math.abs(HAND.y) < 0.004) HAND.y = 0; }
function stickUi(s) { const h = toH(clamp(userFly() ? HAND.y : s.y, -1, 1)); if (STK) STK.draw(h, s.tsw || 0, busNow()); stickDot.style.transform = `translateY(${(h * 40).toFixed(1)}%)`; }
