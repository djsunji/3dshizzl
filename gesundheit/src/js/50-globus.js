// Weltkugel mit den Ländern, in denen Malaria oder Gelbfieber übertragen wird (LAND aus 49-laender.js).
const GLB = group(scene); GLB.visible = false; const GRAD = 2, GT = canvasTex(4096, 2048);
const GCOL = { mal: '#e8590c', yf: '#f2b705' };
function paintGlobe() {
  const g = GT.g, W = 4096, H = 2048, d = isDark(), bit = S.map === 'mal' ? 1 : 2, X = l => (l / 10 + 180) / 360 * W, Y = a => (90 - a / 10) / 180 * H, sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, d ? '#16304f' : '#a9cfe6'); sea.addColorStop(0.5, d ? '#0d2a52' : '#4f9fd0'); sea.addColorStop(1, d ? '#16304f' : '#a9cfe6'); g.fillStyle = sea; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; for (let l = -180; l < 180; l += 30) { g.beginPath(); g.moveTo(X(l * 10), 0); g.lineTo(X(l * 10), H); g.stroke(); } for (let a = -60; a <= 60; a += 30) { g.beginPath(); g.moveTo(0, Y(a * 10)); g.lineTo(W, Y(a * 10)); g.stroke(); } g.setLineDash([16, 14]); g.strokeStyle = 'rgba(255,255,255,.55)'; for (const a of [23.4, -23.4]) { g.beginPath(); g.moveTo(0, Y(a * 10)); g.lineTo(W, Y(a * 10)); g.stroke(); } g.setLineDash([]);
  for (const [n, f, R0] of LAND) { const on = f & bit, ice = n === 'Antarctica' || n === 'Greenland'; g.fillStyle = on ? GCOL[S.map] : ice ? (d ? '#7f8ea3' : '#f4f8fb') : d ? '#3d4d5e' : '#d9d8cb'; g.strokeStyle = on ? 'rgba(80,25,0,.6)' : d ? 'rgba(10,18,30,.8)' : 'rgba(110,115,105,.7)'; g.lineWidth = 2; g.lineJoin = 'round'; for (const r of R0) { g.beginPath(); for (let i = 0; i < r.length; i += 2) g[i ? 'lineTo' : 'moveTo'](X(r[i]), Y(r[i + 1])); g.closePath(); g.fill(); g.stroke(); } }
  GT.t.needsUpdate = true;
}
mesh(new T.SphereGeometry(GRAD, 128, 80), new T.MeshStandardMaterial({ map: GT.t, roughness: 0.7 }), GLB);
const RIM = mesh(new T.SphereGeometry(GRAD * 1.045, 80, 50), new T.ShaderMaterial({ transparent: true, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 vN, vP; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 vN, vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(-vP))); gl_FragColor = vec4(0.45, 0.72, 1.0, pow(1.0 - f, 1.6) * 0.9); }' }), GLB); void RIM;
const geo = (lat, lon, r) => { const a = lat * DEG, b = lon * DEG; return V(Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b)).multiplyScalar(r || GRAD); };
themeHooks.push(() => { if (GLB.visible) paintGlobe(); });
