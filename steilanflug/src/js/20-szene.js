// Bühne: Renderer, Kamera, Licht, Rauschen (aus seitenwind/src/js/20-szene.js).
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(38, 1, 1, 260000);
camera.position.set(-300, 120, 260);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.target.set(0, 0, 0);
controls.maxDistance = 70000; controls.minDistance = 6; controls.maxPolarAngle = Math.PI * 0.495; controls.zoomSpeed = 1.1;
const SUN = new T.Vector3(-0.5, 0.6, 0.62).normalize(); // Nachmittagssonne aus Südwesten, wie die gemalten Schatten in den Bodenbildern (src/daten/boden.py)
const hemiL = new T.HemisphereLight(0xdfeaff, 0x5d6a48, 0.9); scene.add(hemiL);
const sunL = new T.DirectionalLight(0xfff2dd, 2.1); sunL.position.copy(SUN).multiplyScalar(400); scene.add(sunL); scene.add(sunL.target);
sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = -0.0004; sunL.shadow.normalBias = 0.04;
{ const c = sunL.shadow.camera; c.left = -40; c.right = 40; c.top = 40; c.bottom = -40; c.near = 1; c.far = 900; }
// world: alles am Boden; im Steigflug werden die Höhen gestreckt (world.scale.y), das Flugzeug selbst nicht
const world = new T.Group(); scene.add(world);
const EXH = { v: 1, to: 1 };

/* ---------- Rauschen (gleich in JS und für Bäume, Wald und Höhen) ---------- */
function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(ix, iy), hash2(ix + 1, iy), u), lerp(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), u), v); }
function fbm(x, y, o) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < (o || 5); i++) { s += a * vnoise(x * f + i * 17.3, y * f - i * 9.1); f *= 2.03; a *= 0.5; } return s / (1 - Math.pow(0.5, o || 5)); }
let seed = 27027; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

