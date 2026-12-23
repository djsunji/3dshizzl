// Linien mit fester Breite, Beschriftungen, hell und dunkel (aus seitenwind/src/js/20-szene.js).
// themeHooks0 steht in 22-boden.js, weil die Wolken sie schon vorher brauchen
/* ---------- Linien mit fester Breite in Pixeln (wie im TCAS-Modell) ---------- */
const PX = { k: 0.001 };
const LINE_VS = 'attribute vec3 aN; attribute float aL; attribute vec4 aCol; uniform float uPx; uniform float uW; varying vec4 vCol; varying float vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(cameraPosition - w.xyz); w.xyz += normalize(mat3(modelMatrix) * aN) * (uW * 0.5 * uPx * d); vCol = aCol; vL = aL; gl_Position = projectionMatrix * viewMatrix * w; }';
const LINE_FS = 'varying vec4 vCol; varying float vL; void main(){ if (vL >= 0.0 && fract(vL) > 0.55) discard; gl_FragColor = vCol; }';
const lineMats = [];
function lineMat(w, o) { const m = new T.ShaderMaterial(Object.assign({ uniforms: { uPx: { value: PX.k }, uW: { value: w } }, vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false, toneMapped: false }, o)); lineMats.push(m); return m; }
const SIDES = 6, RING6 = [...Array(SIDES)].map((_, k) => [Math.cos(k / SIDES * 2 * Math.PI), Math.sin(k / SIDES * 2 * Math.PI)]);
const _t = new T.Vector3(), _n1 = new T.Vector3(), _n2 = new T.Vector3(), _h = new T.Vector3(), _col = new T.Color();
// lines: [{ p: [Vector3 …], c: Farbe, a: Deckkraft, dash: Anzahl Striche (0 = durchgezogen), closed }]
function tubeGeo(lines, geo) {
  let nv = 0, ni = 0;
  for (const l of lines) { const n = l.p.length + (l.closed ? 1 : 0); if (n < 2) continue; nv += n * SIDES; ni += (n - 1) * SIDES * 6; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), al = new Float32Array(nv), col = new Float32Array(nv * 4), idx = new Uint32Array(ni);
  let v = 0, ii = 0;
  for (const l of lines) {
    const Pp = l.closed ? [...l.p, l.p[0]] : l.p, n = Pp.length; if (n < 2) continue;
    let tot = 0; const cum = [0]; for (let i = 1; i < n; i++) { tot += Pp[i].distanceTo(Pp[i - 1]); cum.push(tot); }
    _col.set(l.c).convertSRGBToLinear(); _col.convertLinearToSRGB(); const a = l.a === undefined ? 1 : l.a, a1 = l.a1 === undefined ? a : l.a1, base = v;
    for (let i = 0; i < n; i++) {
      _t.subVectors(Pp[Math.min(n - 1, i + 1)], Pp[Math.max(0, i - 1)]).normalize();
      if (i === 0) { _h.set(0, 1, 0); if (Math.abs(_t.dot(_h)) > 0.9) _h.set(1, 0, 0); _n1.crossVectors(_t, _h).normalize(); }
      else _n1.addScaledVector(_t, -_n1.dot(_t)).normalize();
      _n2.crossVectors(_t, _n1);
      for (let k = 0; k < SIDES; k++) {
        const o = v * 3, c = RING6[k][0], s = RING6[k][1];
        pos[o] = Pp[i].x; pos[o + 1] = Pp[i].y; pos[o + 2] = Pp[i].z;
        nor[o] = _n1.x * c + _n2.x * s; nor[o + 1] = _n1.y * c + _n2.y * s; nor[o + 2] = _n1.z * c + _n2.z * s;
        al[v] = l.dash ? cum[i] / (tot || 1) * l.dash : -1;
        col[v * 4] = _col.r; col[v * 4 + 1] = _col.g; col[v * 4 + 2] = _col.b; col[v * 4 + 3] = a + (a1 - a) * cum[i] / (tot || 1); v++;
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < SIDES; k++) {
      const a0 = base + i * SIDES + k, a1 = base + i * SIDES + (k + 1) % SIDES;
      idx[ii++] = a0; idx[ii++] = a0 + SIDES; idx[ii++] = a1; idx[ii++] = a1; idx[ii++] = a0 + SIDES; idx[ii++] = a1 + SIDES;
    }
  }
  if (geo) geo.dispose(); else geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('aN', new T.BufferAttribute(nor, 3));
  geo.setAttribute('aL', new T.BufferAttribute(al, 1)); geo.setAttribute('aCol', new T.BufferAttribute(col, 4));
  geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere(); return geo;
}
function tubes(w, o) { const m = new T.Mesh(new T.BufferGeometry(), lineMat(w, o)); m.frustumCulled = false; return m; }
const seg = (a, b, n) => [...Array((n || 30) + 1)].map((_, k) => a.clone().lerp(b, k / (n || 30)));

/* ---------- Beschriftungen im Bild ---------- */
const LB = [];
const labelsEl = $('#labels');
// cls: 'v' (Geschwindigkeit, farbig), 'dim' (Strecke, weiss), 'tag' (Name)
function label(cls, get, show, pr) {
  const d = document.createElement('div'); d.className = 'lbl ' + cls; labelsEl.appendChild(d);
  const o = { d, get, show: show || (() => true), pr: pr || 5, html: '' }; LB.push(o); return o;
}
function setLabel(o, html, c, cls) { if (o.html !== html) { o.html = html; o.d.innerHTML = html; } if (c !== undefined && o.c !== c) { o.c = c; o.d.style.setProperty('--c', c); } if (cls !== undefined && o.cls !== cls) { o.cls = cls; o.d.className = 'lbl ' + cls; } }
const v3 = new T.Vector3();
const PANELS = () => ['#hud', '#timebar', '#camSeg', '#call', '#stick', '#levers', '.ar-fk', '#hint'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!S.labels || !o.show()) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr), kept = [], sr = stage.getBoundingClientRect();
  const obs = PANELS().filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) {
    let r = o.d.getBoundingClientRect();
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    const dy = r.top < sr.top + 2 ? sr.top + 2 - r.top : 0;
    if (dx || dy) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; o.d.style.top = (parseFloat(o.d.style.top) + dy).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy }; }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- Hell und dunkel ---------- */
const THEME = {
  light: { top: '#2f6fbd', hor: '#d3e1ea', bot: '#cad7e0', sunC: '#fff3d6', glow: '#140c04', fog: '#a9c3dd', fogD: 0.000017, hemi: 0.72, sun: 2.05, light: 0.55, exp: 0.88, ink: '#0e1b2c', muted: '#5a6b80', grid: '#dce5f0' },
  dusk: { top: '#2b4a80', hor: '#f3bd92', bot: '#8d7f86', sunC: '#ffb27a', glow: '#8a3a18', fog: '#a58f98', fogD: 0.00002, hemi: 0.62, sun: 0.9, light: 1.35, exp: 1.0, ink: '#0e1b2c', muted: '#5a6b80', grid: '#dce5f0' },
  dark: { top: '#050b1c', hor: '#3a3b58', bot: '#171b2c', sunC: '#ffb27a', glow: '#8a4220', fog: '#2a2f48', fogD: 0.00002, hemi: 0.32, sun: 0.55, light: 1.7, exp: 1.0, ink: '#eaf1fb', muted: '#8fa0bc', grid: '#22355a' },
};
let TH = THEME.light;
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
const themeHooks = [...themeHooks0];
let envRT = null;
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  terrU.uHor.value.set(TH.hor); terrU.uTop.value.set(TH.top); skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot); skyU.uSunC.value.set(TH.sunC); skyU.uGlow.value.set(TH.glow);
  U.uFogC.value.set(TH.fog); U.uFogD.value = TH.fogD; U.uDark.value = d ? (TH === THEME.dusk ? 0.5 : 1) : 0;
  hemiL.intensity = TH.hemi; sunL.intensity = TH.sun; sunL.color.set(d ? 0xffb68a : 0xfff2dd); hemiL.color.set(d ? 0x7f8ab8 : 0xdfeaff); hemiL.groundColor.set(d ? 0x1c2030 : 0x5d6a48);
  renderer.toneMappingExposure = TH.exp; LIGHTK.value = TH.light; scene.traverse(o => { if (o.userData && o.userData.night) o.visible = d; });
  // Spiegelungen aus demselben Himmel
  const es = new T.Scene(), g = new T.SphereGeometry(100, 32, 16), c = new Float32Array(g.attributes.position.count * 3), k = new T.Color();
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 100; k.set(TH.hor).lerp(new T.Color(y > 0 ? TH.top : TH.bot), Math.pow(Math.abs(y), 0.6)); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  if (!d) { const s = new T.Mesh(new T.SphereGeometry(6, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(6, 5.6, 5) })); s.position.copy(SUN).multiplyScalar(80); es.add(s); }
  const pm = new T.PMREMGenerator(renderer); if (envRT) envRT.dispose(); envRT = pm.fromScene(es, 0.02); scene.environment = envRT.texture; pm.dispose();
  themeHooks.forEach(f => f(d));
  dirty = true;
}
