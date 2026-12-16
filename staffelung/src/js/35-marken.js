// Marken für die Staffelung: flache Bänder (Abstand zwischen zwei Flugzeugen, Tracks, Radiale), ein Tor beim verlangten Minimum,
// der Radar-«Puck» (Zylinder mit Radius des Minimums und ±1000 ft), Funkstationen mit dem 15-NM-Ring, eine Gewitterzelle und der
// geflogene Weg. Breiten von Bändern und Linien wachsen mit dem Abstand der Kamera, damit sie aus der Ferne sichtbar bleiben.

/* ---------- Bänder ---------- */
const dashTex = (() => { const c = canvasTex(64, 8), g = c.g; g.clearRect(0, 0, 64, 8); g.fillStyle = '#fff'; g.fillRect(0, 0, 40, 8); c.t.wrapS = T.RepeatWrapping; c.t.needsUpdate = true; return c.t; })();
// Band mit weichen Rändern, hellem Saum und Pfeilen, die in Flugrichtung wandern (offset in der Bildschleife)
const flowTex = (() => {
  const W = 128, H = 64, c = canvasTex(W, H), g = c.g, img = g.createImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = Math.abs((y + 0.5) / H - 0.5) * 2, u = x / W;
    const body = 0.42 * (1 - smooth(v, 0.78, 1)), rim = 0.55 * Math.exp(-Math.pow((v - 0.8) / 0.09, 2));
    const chev = (u + v * 0.22) % 1, arr = v < 0.62 ? 0.5 * smooth(chev, 0.5, 0.56) * (1 - smooth(chev, 0.64, 0.7)) : 0;
    const a = clamp(body + rim + arr, 0, 1), i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(a * 255);
  }
  g.putImageData(img, 0, 0); c.t.wrapS = T.RepeatWrapping; c.t.needsUpdate = true; return c.t;
})();
const FLOW = [];
// Band in der Waagrechten: Mitte, Richtung und Länge setzt setBand; dash = gestrichelt, sonst mit Pfeilen
function band(col, op, dash) {
  const g = group(WORLD), m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: dash ? op : Math.min(1, op * 1.6), depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }));
  m.material.map = (dash ? dashTex : flowTex).clone(); m.material.map.needsUpdate = true; if (!dash) FLOW.push(m.material.map);
  m.rotation.x = -Math.PI / 2; g.add(m); g.visible = false; g.userData = { m, dash }; return g;
}
// Breite eines Bandes, das aus dem aktuellen Blick etwa px Bildpunkte breit sein soll
function pxW(p, px) { const d = camera.position.distanceTo(p); return Math.max(0.5, d * 2 * Math.tan(camera.fov * DEG / 2) / Math.max(200, stage.clientHeight) * px); }
const _ba = V(), _bb = V();
function setBand(b, a, c, px, col) {
  _ba.copy(a); _bb.copy(c); const dx = _bb.x - _ba.x, dz = _bb.z - _ba.z, L = Math.hypot(dx, dz);
  if (L < 1) { b.visible = false; return; }
  b.position.set((_ba.x + _bb.x) / 2, (_ba.y + _bb.y) / 2, (_ba.z + _bb.z) / 2); b.rotation.y = -Math.atan2(dz, dx);
  // Breite nach dem Punkt des Bandes, der der Kamera am nächsten ist
  const cp = camera.position, u = clamp(((cp.x - _ba.x) * dx + (cp.z - _ba.z) * dz) / (L * L), 0, 1);
  const w = pxW(V(_ba.x + dx * u, b.position.y, _ba.z + dz * u), px || 6); b.scale.set(L, 1, w); b.visible = true;
  b.userData.m.material.map.repeat.set(L / Math.max(w * (b.userData.dash ? 6 : 4), b.userData.dash ? 400 : 20), 1);
  if (col) b.userData.m.material.color.copy(lin(col));
}

/* ---------- Tor beim Minimum: senkrechte, halbdurchsichtige Wand quer zur Strecke ---------- */
const gateTex = (() => { const c = canvasTex(64, 64), g = c.g, gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); c.t.needsUpdate = true; return c.t; })();
function gate(col) {
  const g = group(WORLD), m = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: lin(col), map: gateTex, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g);
  const fr = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(1, 1)), new T.LineBasicMaterial({ color: lin(col), transparent: true, opacity: 0.9, toneMapped: false, fog: false })); g.add(fr);
  g.visible = false; g.userData = { m, fr }; return g;
}
// Tor bei p, quer zur Richtung psi (Kurs in Grad), Breite w und Höhe h in Metern
function setGate(gt, p, psi, w, h, col) {
  gt.position.copy(p); gt.rotation.set(0, -psi * DEG, 0); gt.scale.set(w, h, 1); gt.visible = true;
  if (col) { gt.userData.m.material.color.copy(lin(col)); gt.userData.fr.material.color.copy(lin(col)); }
}

/* ---------- Radar-Puck: Radius = Minimum, Höhe ±1000 ft ---------- */
const PUCK = (() => {
  const g = group(WORLD);
  const side = mesh(new T.CylinderGeometry(1, 1, 1, 96, 1, true), new T.MeshBasicMaterial({ color: lin(COL.ok), map: gateTex, transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g);
  const disc = mesh(new T.CircleGeometry(1, 96), new T.MeshBasicMaterial({ color: lin(COL.ok), transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  const rims = [1, -1].map(sd => { const r = new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 128 }, (_, i) => V(Math.cos(i / 128 * TAU), sd * 0.5, Math.sin(i / 128 * TAU)))), new T.LineBasicMaterial({ color: lin(COL.ok), toneMapped: false, fog: false })); g.add(r); return r; });
  g.visible = false;
  return { g, side, disc, rims, set(p, rNm, col) { g.position.copy(p); g.scale.set(rNm * NM, 2000 * FT, rNm * NM); g.visible = true; for (const m of [side.material, disc.material, rims[0].material, rims[1].material]) m.color.copy(lin(col)); } };
})();

/* ---------- Funkstation (VOR, NDB) oder Fix: Zeichen auf der Wolkendecke, Lichtsäule bis FL350, Ring 15 NM ---------- */
const STATION = (() => {
  const g = group(WORLD);
  const sym = { vor: canvasTex(256, 256), ndb: canvasTex(256, 256), dr: canvasTex(256, 256) };
  // Zeichen wie auf der Karte: VOR Sechseck mit Punkt, NDB Punktkreis, Fix Dreieck
  for (const k in sym) {
    const { g: c, t } = sym[k]; c.translate(128, 128); c.strokeStyle = '#0b2350'; c.fillStyle = '#0b2350'; c.lineWidth = 14; c.lineJoin = 'round';
    c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.fill(); c.fillStyle = '#0b2350';
    if (k === 'vor') { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.lineTo(Math.cos(a) * 86, Math.sin(a) * 86); } c.closePath(); c.stroke(); c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); }
    else if (k === 'ndb') { for (let r = 30; r <= 100; r += 23) for (let i = 0; i < r / 4; i++) { const a = i / (r / 4) * TAU; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 5, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); }
    else { c.beginPath(); c.moveTo(0, -84); c.lineTo(76, 54); c.lineTo(-76, 54); c.closePath(); c.stroke(); }
    t.needsUpdate = true;
  }
  const plate = mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ map: sym.vor.t, transparent: true, depthWrite: false, toneMapped: false, fog: false }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  const beam = mesh(new T.CylinderGeometry(1, 1, 1, 16, 1, true), new T.MeshBasicMaterial({ color: lin('#9cc8ff'), map: gateTex, transparent: true, opacity: 0.45, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g);
  // Ring 15 NM auf FL350 und eine Scheibe darin
  const ring = mesh(new T.RingGeometry(0.985, 1, 160), new T.MeshBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.95, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  const inner = mesh(new T.CircleGeometry(1, 160), new T.MeshBasicMaterial({ color: lin(COL.amber), transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  g.visible = false;
  return {
    g, ring, inner, kind: 'vor',
    set(kind, x, z, rNm, est) {
      g.visible = true; this.kind = kind; plate.material.map = sym[kind].t;
      const w = pxW(V(x, YD, z), 34); plate.position.set(x, YD + 60, z); plate.scale.setScalar(w);
      beam.position.set(x, (YD + Y(35000)) / 2, z); beam.scale.set(w * 0.08, Y(35000) - YD, w * 0.08);
      for (const m of [ring, inner]) { m.position.set(x, Y(35000) - 15, z); m.scale.setScalar(rNm * NM); }
      ring.geometry.dispose(); const th = Math.min(0.06, pxW(V(x, 0, z), 3) / (rNm * NM)); ring.geometry = new T.RingGeometry(1 - th, 1, 160);
      ring.material.color.copy(lin(est ? COL.ok : '#ffffff')); inner.material.color.copy(lin(est ? COL.ok : COL.amber));
    },
  };
})();

// Gewitterzelle (Cumulonimbus) als Volumenwolke: Strahl durch einen Kasten, Dichte aus Form (Turm, Kuppen, Amboss,
// überschiessender Gipfel) mal 3D-Rauschen (Worley + Wertrauschen, 64³ Textur). Licht: kurzer Marsch zur Sonne (Beer),
// Himmelslicht nach Höhe. Schreibt die Tiefe der ersten dichten Stelle, damit Flugzeuge davor sichtbar bleiben.
// Blitze leuchten im Innern auf. Alles in km relativ zur Zelle (y = 0 auf FL350, Meereshöhe bei −10,668 km).
const CELL = (() => {
  const g = group(WORLD); g.visible = false;
  const N3 = 64;
  // kachelbares Rauschen: Worley (umgekehrt = Blumenkohl) in drei Oktaven plus Wertrauschen
  function noiseTex() {
    let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    const out = new Float32Array(N3 * N3 * N3);
    const worley = (c, w) => {
      const pts = new Float32Array(c * c * c * 3); for (let i = 0; i < pts.length; i++) pts[i] = rnd();
      const s = c / N3;
      for (let z = 0; z < N3; z++) for (let y = 0; y < N3; y++) for (let x = 0; x < N3; x++) {
        const fx = (x + 0.5) * s, fy = (y + 0.5) * s, fz = (z + 0.5) * s, ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
        let m = 9;
        for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const cx = ix + dx, cy = iy + dy, cz = iz + dz, k = ((((cz % c) + c) % c) * c * c + (((cy % c) + c) % c) * c + (((cx % c) + c) % c)) * 3;
          const px = cx + pts[k] - fx, py = cy + pts[k + 1] - fy, pz = cz + pts[k + 2] - fz, d = px * px + py * py + pz * pz;
          if (d < m) m = d;
        }
        out[(z * N3 + y) * N3 + x] += w * (1 - Math.min(1, Math.sqrt(m) * 1.1));
      }
    };
    const value = (c, w) => {
      const L = new Float32Array(c * c * c); for (let i = 0; i < L.length; i++) L[i] = rnd();
      const at = (x, y, z) => L[(((z % c) + c) % c) * c * c + (((y % c) + c) % c) * c + (((x % c) + c) % c)], sm = u => u * u * (3 - 2 * u);
      for (let z = 0; z < N3; z++) for (let y = 0; y < N3; y++) for (let x = 0; x < N3; x++) {
        const fx = x * c / N3, fy = y * c / N3, fz = z * c / N3, ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz), u = sm(fx - ix), v = sm(fy - iy), t = sm(fz - iz);
        const a = at(ix, iy, iz) + (at(ix + 1, iy, iz) - at(ix, iy, iz)) * u, b = at(ix, iy + 1, iz) + (at(ix + 1, iy + 1, iz) - at(ix, iy + 1, iz)) * u;
        const e = at(ix, iy, iz + 1) + (at(ix + 1, iy, iz + 1) - at(ix, iy, iz + 1)) * u, f = at(ix, iy + 1, iz + 1) + (at(ix + 1, iy + 1, iz + 1) - at(ix, iy + 1, iz + 1)) * u;
        out[(z * N3 + y) * N3 + x] += w * ((a + (b - a) * v) + ((e + (f - e) * v) - (a + (b - a) * v)) * t);
      }
    };
    worley(4, 0.34); worley(8, 0.17); worley(16, 0.09); value(4, 0.25); value(8, 0.1); value(16, 0.05);
    let lo = 9, hi = -9; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
    const d = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) d[i] = Math.round((out[i] - lo) / (hi - lo) * 255);
    const t = new T.Data3DTexture(d, N3, N3, N3); t.format = T.RedFormat; t.type = T.UnsignedByteType;
    t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
    return t;
  }
  // Kasten in km: x ±24, y (Höhe 5,8…14,8 km), z −16…+26 (Amboss nach Süden)
  const BMIN = V(-24, 5.8 - 10.668, -16), BMAX = V(24, 14.8 - 10.668, 26);
  const U = { uNoise: { value: null }, uSun: { value: SUN_DIR.clone() }, uDark: { value: 0 }, uFlash: { value: 0 }, uFP: { value: V() }, uT: { value: 0 },
    uC: { value: V() }, uMin: { value: BMIN }, uMax: { value: BMAX }, fogC: CLOUD_U.fogC, fogN: CLOUD_U.fogN, fogF: CLOUD_U.fogF };
  const mat = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: true, side: T.BackSide,
    vertexShader: `varying vec3 vW;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
#include <logdepthbuf_vertex>
}`,
    fragmentShader: `precision highp sampler3D;
uniform sampler3D uNoise; uniform vec3 uSun, uFP, uC, uMin, uMax, fogC; uniform float uDark, uFlash, uT, fogN, fogF; varying vec3 vW;
#include <common>
#include <logdepthbuf_pars_fragment>
float hk(vec3 q){ return q.y + 10.668; }
// Form 0…1: Turm mit gewölbten Kuppen, Amboss, Gipfel
float shape(vec3 q, bool warp){
  float h = hk(q);
  if (warp) { vec3 wq = q * 0.035; q.xz += (vec2(texture(uNoise, wq).r, texture(uNoise, wq.zxy + 0.37).r) - 0.5) * 8.0; }
  float d = length(q.xz);
  float rt = 8.6 * (1.0 + 0.22 * smoothstep(10.8, 12.9, h));
  float top = 12.5 + 1.3 * (1.0 - min(1.0, (d / rt) * (d / rt)));
  float tower = smoothstep(rt, rt * 0.6, d) * smoothstep(5.9, 6.9, h) * smoothstep(top + 0.2, top - 1.1, h);
  vec2 a = (q.xz - vec2(0.0, 5.0)) / vec2(19.0, 16.0); float ra = length(a);
  float th = mix(1.7, 0.45, min(ra, 1.0));
  float anvil = smoothstep(1.0, 0.72, ra) * smoothstep(th, th * 0.3, abs(h - 12.85 + 0.5 * ra * ra));
  float dome = smoothstep(4.2, 1.2, length(vec3(q.x + 0.8, (h - 13.5) * 1.3, q.z - 0.5)));
  return max(max(tower, anvil), dome);
}
float dens(vec3 q, float s, bool full){
  vec3 w = vec3(uT * 0.006, -uT * 0.012, 0.0);
  float n = texture(uNoise, q * 0.075 + w).r;
  float d = clamp((n - (1.0 - s) * 0.85) / max(s, 0.05), 0.0, 1.0);
  if (full) { float e = texture(uNoise, q * 0.27 - w * 2.0).r; d = clamp(d - (1.0 - e) * 0.3 * (1.0 - d), 0.0, 1.0); }
  return d;
}
vec2 box(vec3 ro, vec3 rd){ vec3 i = 1.0 / rd, a = (uMin - ro) * i, b = (uMax - ro) * i, lo = min(a, b), hi = max(a, b);
  return vec2(max(max(lo.x, lo.y), max(lo.z, 0.0)), min(min(hi.x, hi.y), hi.z)); }
void main(){
  vec3 ro = (cameraPosition - uC) / 1000.0, rd = normalize(vW - cameraPosition);
  vec2 tb = box(ro, rd); if (tb.y <= tb.x) discard;
  const int NS = 110; float ds = max((tb.y - tb.x) / 70.0, 0.12);
  vec2 bp = mod(floor(gl_FragCoord.xy), 4.0); float bay = (mod(bp.x * 2.0 + bp.y * 3.0, 4.0) * 4.0 + mod(bp.x + bp.y * 2.0, 4.0)) / 16.0;
  float t = tb.x + min(ds, 0.3) * bay;
  float tr = 1.0, hit = -1.0; vec3 col = vec3(0.0);
  float mu = dot(rd, uSun), ph = 0.75 + 0.9 * pow(max(mu, 0.0), 8.0);
  for (int i = 0; i < NS; i++) {
    if (t > tb.y || tr < 0.02) break;
    vec3 q = ro + rd * t; float s = shape(q, true);
    if (s > 0.01) {
      float d = dens(q, s, true);
      if (d > 0.0) {
        // Licht: drei Schritte Richtung Sonne
        float lsum = 0.0;
        for (int k = 1; k <= 3; k++) { vec3 lq = q + uSun * (float(k * k) * 0.45); float ls = shape(lq, false); if (ls > 0.01) lsum += dens(lq, ls, false) * float(k) * 0.45; }
        float h = hk(q), Ts = exp(-lsum * 2.3), pw = 1.0 - exp(-d * 4.0);
        vec3 sunC = vec3(1.1, 1.03, 0.94) * Ts * ph * (0.45 + 0.55 * pw) * 1.5;
        vec3 amb = mix(vec3(0.28, 0.32, 0.4), vec3(0.68, 0.74, 0.86), smoothstep(6.0, 12.5, h));
        vec3 c = sunC + amb * (0.55 + 0.45 * pw);
        vec3 fp = q - uFP; c += vec3(0.75, 0.8, 1.0) * uFlash * 2.6 * exp(-dot(fp, fp) / 10.0);
        float a = 1.0 - exp(-d * 4.0 * min(ds, 0.3));
        if (hit < 0.0 && tr < 0.92) hit = t;
        col += tr * a * c; tr *= 1.0 - a;
      }
    }
    t += s > 0.01 ? min(ds, 0.3) : ds;
  }
  float al = 1.0 - tr; if (al < 0.01) discard;
  if (hit < 0.0) hit = t;
  vec3 c = col / al;
  c = mix(c, c * vec3(0.3, 0.34, 0.5), uDark);
  vec3 wp = uC + (ro + rd * hit) * 1000.0;
  c = mix(c, fogC, smoothstep(fogN, fogF, distance(wp, cameraPosition)));
  gl_FragColor = vec4(c, al);
#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
  vec4 vp = viewMatrix * vec4(wp, 1.0);
  gl_FragDepthEXT = log2(1.0 - vp.z) * logDepthBufFC * 0.5;
#endif
}` });
  mat.extensions.fragDepth = true;
  const S3 = BMAX.clone().sub(BMIN).multiplyScalar(1000), C3 = BMAX.clone().add(BMIN).multiplyScalar(500);
  const box = mesh(new T.BoxGeometry(S3.x, S3.y, S3.z), mat, g, [C3.x, C3.y, C3.z]);
  box.frustumCulled = false; box.renderOrder = 3;
  // Wetterradar: rote Fläche auf FL350, darum gelb und grün (Kreise)
  const R1 = 8 * NM;
  for (const [r, c, op] of [[1, '#16a34a', 0.18], [0.72, '#f2c21a', 0.25], [0.45, '#e0364b', 0.35]]) mesh(new T.CircleGeometry(R1 * r * 1.05, 64), new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g, [0, Y(35000) - 30, 0], [-Math.PI / 2, 0, 0]).renderOrder = 2;
  themeHooks.push(d => { U.uDark.value = d ? 1 : 0; });
  // Blitze: alle paar Sekunden leuchtet ein Teil der Wolke zwei-, dreimal kurz auf
  let next = 0, end = 0;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(now) {
    if (!g.visible) { U.uFlash.value = 0; return; }
    if (!U.uNoise.value) U.uNoise.value = noiseTex();
    g.getWorldPosition(U.uC.value);
    U.uT.value = now / 1000;
    if (still()) { U.uFlash.value = 0; return; }
    if (now > next) { const a = Math.random() * TAU, q = Math.random() * 6; U.uFP.value.set(Math.cos(a) * q, 7.5 + Math.random() * 4.5 - 10.668, Math.sin(a) * q); end = now + 380; next = now + 1500 + Math.random() * 3500; }
    const u = now < end ? (end - now) / 380 : 0;
    U.uFlash.value = u > 0.7 ? 1 : u > 0.5 ? 0.1 : u > 0.3 ? 0.75 : u > 0.12 ? 0.05 : u > 0 ? 0.4 : 0;
  }
  return { g, tick };
})();

/* ---------- Geflogener Weg: Band entlang einer Folge von Punkten ---------- */
function trail2(col) {
  const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }));
  m.frustumCulled = false; WORLD.add(m); m.visible = false; return m;
}
// pts: [{x, y, z}], Breite nach Kamera
function setTrail(m, pts, px) {
  if (pts.length < 2) { m.visible = false; return; }
  let dm = 1e12; for (const q of pts) dm = Math.min(dm, camera.position.distanceToSquared(V(q.x, q.y, q.z)));
  const w = Math.max(10, Math.sqrt(dm) * 2 * Math.tan(camera.fov * DEG / 2) / Math.max(200, stage.clientHeight) * (px || 3)) / 2, pos = [], idx = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w, nz = dx / L * w;
    pos.push(p.x + nx, p.y, p.z + nz, p.x - nx, p.y, p.z - nz);
    if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  });
  m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.geometry.setIndex(idx); m.visible = true;
}

/* ---------- Die Marken der Seite ---------- */
const GAPB = band(COL.ok, 0.55), REQB = band('#ffffff', 0.9, true), REQG = gate(COL.ok), WINB = band(COL.bad, 0.4);
const TRK = []; for (let i = 0; i < 6; i++) TRK.push(band('#ffffff', 0.7, true));
const RAD = [band('#ffffff', 0.85, true), band('#ffffff', 0.85, true)];
const PATHS = [trail2(COL.own), trail2('#ffffff')];
function hideMarks() {
  for (const o of [GAPB, REQB, REQG, WINB, PUCK.g, STATION.g, CELL.g].concat(TRK, RAD, PATHS)) o.visible = false;
}
// Beschriftungen der Marken (Texte setzt der Ablauf)
const GLB = label('', '', COL.ok, () => GAPB.position.clone().add(V(0, 40, 0)), () => GAPB.visible, 2);
const QLB = label('', '', '#ffffff', () => REQG.position.clone().add(V(0, REQG.scale.y / 2, 0)), () => REQG.visible, 3);
const WLB = label('', '', COL.bad, () => WINB.position.clone().add(V(0, 40, 0)), () => WINB.visible, 3);
const PLB = label('', '', COL.ok, () => PUCK.g.position.clone().add(V(0, 0, -PUCK.g.scale.x)), () => PUCK.g.visible, 2);
const SLB = label('', '', '#9cc8ff', () => STATION.ring.position.clone().add(V(0, 0, STATION.ring.scale.x)), () => STATION.g.visible, 3);
const CLB = label('Thunderstorm', 'tops FL450', COL.bad, () => V(0, Y(43000), 0), () => CELL.g.visible, 3);
const TLB = TRK.map((b, i) => label('', '', '#ffffff', () => b.userData.lp || b.position, () => b.visible && !!b.userData.lt, 4));
