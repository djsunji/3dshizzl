// Oberflächen: Flüssigkeit mit Tiefe, gefräste Schnittflächen mit Fase und Kante, Gusshaut, Werkbank.
const UT = { value: 0 };
const NOISE = `
float oH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float oN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(oH(i), oH(i + vec3(1,0,0)), f.x), mix(oH(i + vec3(0,1,0)), oH(i + vec3(1,1,0)), f.x), f.y), mix(mix(oH(i + vec3(0,0,1)), oH(i + vec3(1,0,1)), f.x), mix(oH(i + vec3(0,1,1)), oH(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
const VHEAD = 'attribute vec2 aU; varying vec2 vU; varying vec3 vAx; varying vec3 vAy; varying vec3 vOp; varying vec3 vWp;\n';
const VBODY = '#include <begin_vertex>\n vU = aU; vAx = normalize(normalMatrix * vec3(1.0, 0.0, 0.0)); vAy = normalize(normalMatrix * vec3(0.0, 1.0, 0.0)); vOp = position; vWp = (modelMatrix * vec4(position, 1.0)).xyz;';
const FHEAD = 'varying vec2 vU; varying vec3 vAx; varying vec3 vAy; varying vec3 vOp; varying vec3 vWp; uniform float uT;\n' + NOISE;
function look(m, key, col, nor, extra, head) {
  m.onBeforeCompile = s => {
    s.uniforms.uT = UT; Object.assign(s.uniforms, extra || {});
    s.vertexShader = VHEAD + s.vertexShader.replace('#include <begin_vertex>', VBODY);
    s.fragmentShader = FHEAD + (head || '') + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + col).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + nor);
  };
  m.customProgramCacheKey = () => key; return m;
}
/* Flüssigkeit: Auf der Schnittfläche rechnet der Shader den halbrunden Kanal nach (aU.x = Lage quer, −1 bis 1). So wirkt der Ölraum tief und nicht flach */
const oilLook = m => look(m, 'oil', `
  if (vU.y > 0.5) {
    float ou = clamp(abs(vU.x), 0.0, 1.0), od = sqrt(1.0 - ou * ou);
    float oc = oN(vec3(vWp.xy * 2.6, uT * 0.35)) * 0.6 + oN(vec3(vWp.xy * 6.0 + 9.0, uT * 0.5)) * 0.4;
    diffuseColor.rgb *= mix(0.62, 1.12, od) * (0.86 + 0.28 * oc);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * diffuseColor.rgb * 1.6, 0.35 * od);
    diffuseColor.rgb *= mix(0.4, 1.0, smoothstep(1.0, 0.84, ou));
  }`, `
  if (vU.y > 0.5) { float ou = clamp(vU.x, -1.0, 1.0); normal = normalize(mix(normal, normalize(-vAx * ou + normal * max(sqrt(1.0 - ou * ou), 0.22)), 0.72)); }`);
/* Gusshaut: feines Korn */
const castLook = (m, k) => look(m, 'cast' + (k || 1), '', `
  { vec3 q = vWp * 34.0; float e = 0.35, n0 = oN(q); vec3 g = vec3(oN(q + vec3(e,0,0)) - n0, oN(q + vec3(0,e,0)) - n0, oN(q + vec3(0,0,e)) - n0); normal = normalize(normal - (viewMatrix * vec4(g, 0.0)).xyz * ${(0.24 * (k || 1)).toFixed(2)}); }`);
/* Gefräste Schnittfläche: feine Schleifspuren */
const BRUSH = `
  { vec2 q = vWp.xy; float s = (q.x + q.y) * 0.7071, t = (q.x - q.y) * 0.7071; float b = oN(vec3(s * 46.0, t * 1.6, 3.0)) * 0.6 + oN(vec3(s * 110.0, t * 3.0, 7.0)) * 0.4; diffuseColor.rgb *= 0.9 + 0.2 * b; }`;
const CUTC = { color: lin('#c3b79f'), roughness: 0.44, metalness: 0.5, side: T.DoubleSide, envMapIntensity: 0.9 };
CUT2.setValues(CUTC); look(CUT2, 'cut', BRUSH, '');
const HOUSE = castLook(mStd('#4d6078', { metalness: 0.55, roughness: 0.46 }));
const EDGE = new T.LineBasicMaterial({ color: 0x1b2230, transparent: true, opacity: 0.6 });

/* ---------- Werkbank ---------- */
const BENCH = (function () {
  const c = canvasTex(1024, 1024), draw = d => {
    const x = c.g; x.clearRect(0, 0, 1024, 1024); const g = x.createRadialGradient(512, 512, 20, 512, 512, 505); const rgb = d ? '70,92,128' : '178,194,214'; g.addColorStop(0, `rgba(${rgb},.62)`); g.addColorStop(0.5, `rgba(${rgb},.34)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
    x.globalCompositeOperation = 'source-atop'; x.strokeStyle = d ? 'rgba(160,190,235,.13)' : 'rgba(235,244,255,.2)'; x.lineWidth = 1.5; for (let i = 0; i <= 32; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 1024); x.moveTo(0, i * 32); x.lineTo(1024, i * 32); x.stroke(); } x.globalCompositeOperation = 'source-over'; c.t.needsUpdate = true;
  }; draw(false); themeHooks.push(draw);
  const m = new T.Mesh(new T.PlaneGeometry(44, 44), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -3; scene.add(m); return m;
})();
/* Drehkörper auf der Achse x: halb (vordere Hälfte weg) oder ganz */
function halfRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ a0: Math.PI / 2, len: Math.PI, seg: 44 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
function fullRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ seg: 36 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
