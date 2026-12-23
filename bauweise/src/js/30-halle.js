// Montagehalle für Flugzeug, Rumpf und Flügel, dazu Hilfen: Netze zusammenfassen, Bögen, Streifen, Haut mit Nieten, Lastpfeile.
const HALL = group(scene), HM = {}, rnd0 = rng(4711);
{
  const W = 60, D = 40, H = 14, c = canvasTex(1024, 1024), g = c.g; g.fillStyle = '#868d95'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 6000; i++) { const v = 118 + rnd0() * 45 | 0; g.fillStyle = `rgba(${v},${v + 5},${v + 10},.16)`; g.fillRect(rnd0() * 1024, rnd0() * 1024, 3 + rnd0() * 8, 2); }
  g.strokeStyle = 'rgba(62,70,80,.45)'; g.lineWidth = 2; for (let i = 0; i <= 1024; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(W / 8, D / 8);
  HM.floor = new T.MeshStandardMaterial({ map: c.t, roughness: 0.66, metalness: 0.02, envMapIntensity: 0.45 }); mesh(new T.PlaneGeometry(W, D), HM.floor, HALL, [0, 0, 0], [-Math.PI / 2, 0, 0]).receiveShadow = true;
  const y = mStd('#e9b51e', { roughness: 0.7 }); for (const z of [-5.2, 5.2]) mesh(new T.PlaneGeometry(34, 0.1), y, HALL, [0, 0.004, z], [-Math.PI / 2, 0, 0]); for (const x of [-17, 17]) mesh(new T.PlaneGeometry(0.1, 10.5), y, HALL, [x, 0.004, 0], [-Math.PI / 2, 0, 0]);
  // Wände: nur von innen sichtbar, die Kamera darf draussen stehen
  const wc = canvasTex(512, 512), w = wc.g, gr = w.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#dfe5ec'); gr.addColorStop(0.7, '#c3ccd6'); gr.addColorStop(0.701, '#5b6b80'); gr.addColorStop(0.72, '#5b6b80'); gr.addColorStop(0.721, '#9fabb9'); gr.addColorStop(1, '#8b98a8'); w.fillStyle = gr; w.fillRect(0, 0, 512, 512); for (let i = 0; i < 512; i += 16) { w.fillStyle = 'rgba(20,30,45,.08)'; w.fillRect(i, 0, 3, 512); w.fillStyle = 'rgba(255,255,255,.12)'; w.fillRect(i + 4, 0, 3, 512); }
  // Fensterband
  w.fillStyle = '#eef6fd'; w.fillRect(0, 70, 512, 74); w.fillStyle = '#7f8da0'; for (let i = 0; i <= 512; i += 64) w.fillRect(i - 3, 70, 6, 74); w.fillRect(0, 66, 512, 5); w.fillRect(0, 142, 512, 5);
  wc.t.wrapS = T.RepeatWrapping; wc.t.repeat.set(6, 1); HM.wall = new T.MeshStandardMaterial({ map: wc.t, roughness: 0.85, envMapIntensity: 0.45 });
  mesh(new T.PlaneGeometry(W, H), HM.wall, HALL, [0, H / 2, -D / 2]); mesh(new T.PlaneGeometry(W, H), HM.wall, HALL, [0, H / 2, D / 2], [0, Math.PI, 0]); mesh(new T.PlaneGeometry(D, H), HM.wall, HALL, [-W / 2, H / 2, 0], [0, Math.PI / 2, 0]); mesh(new T.PlaneGeometry(D, H), HM.wall, HALL, [W / 2, H / 2, 0], [0, -Math.PI / 2, 0]);
  HM.roof = mStd('#aab4c0', { roughness: 0.9, envMapIntensity: 0.4 }); mesh(new T.PlaneGeometry(W, D), HM.roof, HALL, [0, H, 0], [Math.PI / 2, 0, 0]);
  const st = mStd('#5c6a7b', { roughness: 0.6, metalness: 0.4 }), beam = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), st, 11 * 24), post = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), st, 11), m4 = new T.Matrix4(), q = new T.Quaternion(), p = V(0, 0, 0), s = V(1, 1, 1); let k = 0;
  const put = (x, yy, z, a, b, cc, rx, col) => { p.set(x, yy, z); s.set(a, b, cc); q.setFromAxisAngle(V(1, 0, 0), rx || 0); m4.compose(p, q, s); if (col === undefined) beam.setMatrixAt(k++, m4); else post.setMatrixAt(col, m4); };
  for (let i = 0; i < 11; i++) { const x = -W / 2 + 0.3 + i * (W - 0.6) / 10; put(x, H / 2, -D / 2 + 0.2, 0.3, H, 0.35, 0, i); put(x, H - 0.35, 0, 0.18, 0.18, D); put(x, H - 1.35, 0, 0.18, 0.18, D); for (let j = 0; j < 20; j++) put(x, H - 0.85, -D / 2 + (j + 0.5) * D / 20, 0.09, 0.09, 2.2, (j % 2 ? 1 : -1) * 0.46); }
  beam.count = k; beam.frustumCulled = false; post.frustumCulled = false; HALL.add(post); HM.top = group(HALL); HM.top.add(beam);       // Dachbinder und Lampen: weg, sobald die Kamera darüber steht
  HM.lamp = new T.MeshBasicMaterial({ color: new T.Color(2.2, 2.3, 2.5) }); for (const x of [-24, -12, 0, 12, 24]) for (const z of [-11, 0, 11]) mesh(new T.BoxGeometry(6, 0.08, 0.45), HM.lamp, HM.top, [x, H - 1.5, z]);
  themeHooks.push(d => { HM.wall.color.setScalar(d ? 0.26 : 1); HM.floor.color.setScalar(d ? 0.36 : 1); HM.roof.color.copy(lin('#aab4c0')).multiplyScalar(d ? 0.22 : 1); });
}
// Kleinigkeiten am Rand (Schränke, Leitern): nur bei Rumpf und Flügel, wo sie den richtigen Massstab haben
const YELL = mStd('#e0a81c', { roughness: 0.55 });

/* ---------- Netze ---------- */
function mergeG(L) {                                                       // gleiche Attribute, Ergebnis ohne Index; col: Farbe je Netz
  const names = ['position', 'normal', 'uv'].filter(n => L.every(g => g.attributes[n])), nn = L.map(g => g.index ? g.toNonIndexed() : g), g = new T.BufferGeometry();
  for (const n of names) { const it = nn[0].attributes[n].itemSize, a = new Float32Array(nn.reduce((s, q) => s + q.attributes[n].count * it, 0)); let o = 0; for (const q of nn) { a.set(q.attributes[n].array.subarray ? q.attributes[n].array.subarray(0, q.attributes[n].count * it) : q.attributes[n].array, o); o += q.attributes[n].count * it; } g.setAttribute(n, new T.BufferAttribute(a, it)); } return g;
}
const boxG = (a, b, c, x, y, z, rx, ry, rz) => { const g = new T.BoxGeometry(a, b, c); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x || 0, y || 0, z || 0); return g; };
const solid = (g, mat, parent) => { const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m; };
/* Netz aus einer Funktion f(i, j) → [x, y, z]; uv(i, j) → [u, v] */
function gridG(nu, nv, f, uv, flip) {
  const p = [], t = [], ix = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...f(i / nu, j / nv)); if (uv) t.push(...uv(i / nu, j / nv)); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; if (flip) ix.push(a, b, a + 1, b, b + 1, a + 1); else ix.push(a, a + 1, b, b, a + 1, b + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (uv) { g.setAttribute('uv', new T.Float32BufferAttribute(t, 2)); g.setAttribute('aU', new T.Float32BufferAttribute(t, 2)); } g.setIndex(ix); g.computeVertexNormals(); return g;
}
/* Ring um die x-Achse: geschlossenes Profil [[r, x], …], Winkel ab oben (0) zur Kameraseite (+z) */
function arcG(prof, a0, a1, n) {
  const pos = [], ix = []; const m = prof.length; for (let k = 0; k < m; k++) { const A = prof[k], B = prof[(k + 1) % m], b = pos.length / 3; for (let i = 0; i <= n; i++) { const t = lerp(a0, a1, i / n), c = Math.cos(t), s = Math.sin(t); pos.push(A[1], A[0] * c, A[0] * s, B[1], B[0] * c, B[0] * s); if (i < n) { const q = b + i * 2; ix.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/* Verbiegen im Schattierer: code ändert vec3 p (Lage in der Gruppe, Netz ohne eigene Verschiebung) */
function flexM(m, key, uni, decl, code, col, fdecl) {
  m.onBeforeCompile = s => { s.uniforms.uT = UT; Object.assign(s.uniforms, uni); s.vertexShader = decl + '\nattribute vec2 aU; varying vec2 vU; varying vec3 vWp;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 p = position; ${code} vec3 transformed = p; vU = aU; vWp = (modelMatrix * vec4(p, 1.0)).xyz;`); s.fragmentShader = decl + '\nvarying vec2 vU; varying vec3 vWp; uniform float uT;\n' + NOISE + (fdecl || '') + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + (col || '')); };
  m.customProgramCacheKey = () => key; return m;
}
const RIV = 'float rv(vec2 q, float pitch, float r){ float a = (fract(q.x / pitch + 0.5) - 0.5) * pitch; float d = length(vec2(a, q.y)); float w = fwidth(q.x) + fwidth(q.y); return smoothstep(r + w * 0.7, r - w * 0.3, d) * clamp(1.4 - w / pitch * 2.2, 0.25, 1.0); }\n';
/* Farben der Bauteile: gleich in Rumpf und Flügel */
const PC = { skin: '#cdd4db', frame: '#7fa3cc', str: '#a9b45a', cut: '#e8791e', floor: '#9aa6b3', seal: '#e2c23a', clip: '#d9dee4', spar: '#4f7fb8', rib: '#d49a3a' };
const pm = (c, o) => mStd(c, Object.assign({ roughness: 0.46, metalness: 0.3, side: T.DoubleSide }, o));
