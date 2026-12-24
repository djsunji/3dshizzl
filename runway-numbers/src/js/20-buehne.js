// Bühne: Renderer, Kamera, zwei Szenen. Linien, Sterne, Lichthof und Beschriftungen kommen beim Bauen aus polar-grid/ dazu (21-geliehen).
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), field3 = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, 0.1, 3000);   // scene: Erde, field3: Flughafen
const controls = new T.OrbitControls(camera, cv); controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.9;
let tw = null; controls.addEventListener('start', () => { tw = null; });
const sunDir = V(1, 0.4, 0).normalize();
const texL = new T.TextureLoader(); let toLoad = 6; const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); };
const aniso = tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return tx; };
const cnvT = (w, h, f, lin) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = aniso(new T.CanvasTexture(c)); if (!lin) t.encoding = T.sRGBEncoding; return t; };
