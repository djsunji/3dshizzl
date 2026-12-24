// Das Bild des Simulators: die Aussenwelt wird im Schattierer für jede Blickrichtung gerechnet (Piste, Felder, Berge, Dunst).
// Der Spiegel zeigt jedem Auge die Richtung ins Unendliche (kollimiert), der gewöhnliche Schirm nur dem Kapitän die richtige.
const WU = { uEye: { value: V(...R.EYES[0]) }, uPos: { value: V(-900, 50, 0) }, uAtt: { value: V(0, 0, 0) }, uOn: { value: 1 }, uFov: { value: new T.Vector4(200, 60, 0, 0) }, uDim: { value: 1 }, uRows: { value: new T.Vector4(0, 0, 0, 0) } };
const WGLSL = `uniform vec3 uEye, uPos, uAtt; uniform float uOn, uDim; uniform vec4 uFov, uRows;
#define P 3.14159265
float h1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
vec3 turn(vec3 d){ float c = cos(uAtt.x), s = sin(uAtt.x); d.yz = vec2(d.y * c - d.z * s, d.y * s + d.z * c); c = cos(uAtt.y); s = sin(uAtt.y); d.xy = vec2(d.x * c - d.y * s, d.x * s + d.y * c); c = cos(uAtt.z); s = sin(uAtt.z); d.xz = vec2(d.x * c - d.z * s, d.x * s + d.z * c); return d; }
float band(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }
vec3 world(vec3 d){
  vec3 hz = vec3(.76, .84, .92), c; float az = atan(d.z, d.x), e = d.y;
  if (e >= 0.) {
    c = mix(hz, vec3(.2, .45, .82), 1. - exp(-e * 4.2));
    for (int k = 0; k < 2; k++) { float q = float(k), f = az * (9. + 5. * q) + 31. * q, r = 0.; float a = 1.; for (int o = 0; o < 4; o++) { r += a * (1. - abs(2. * n1(f) - 1.)); f = f * 2.1 + 3.7; a *= .5; } float top = (.058 - .024 * q) * r * .62 - .004; vec3 m = mix(vec3(.45, .55, .68), vec3(.36, .47, .5), q); m = mix(m, vec3(.93, .96, 1.), (1. - q) * smoothstep(.036, .062, e + .008 * n1(az * 90.))); c = mix(c, mix(m, hz, .35 - .1 * q), 1. - smoothstep(top - .0012, top + .0012, e)); }
  } else {
    float t = uPos.y / max(-e, 1e-4), dist = t; vec2 p = vec2(uPos.x, uPos.z) + d.xz * t; float w = clamp(max(fwidth(p.x), fwidth(p.y)), .02, 4000.), wx = clamp(fwidth(p.x), .02, 4000.), wz = clamp(fwidth(p.y), .02, 4000.);
    vec2 g = mat2(.97, .24, -.24, .97) * p; vec2 id = floor(g / vec2(260., 170.)), fr = fract(g / vec2(260., 170.)); float hh = h2(id + 3.);
    vec3 f = hh < .3 ? vec3(.47, .6, .3) : hh < .55 ? vec3(.62, .66, .36) : hh < .75 ? vec3(.76, .7, .42) : hh < .9 ? vec3(.4, .53, .28) : vec3(.6, .5, .36); f *= .92 + .16 * h2(id); f = mix(f, vec3(.54, .61, .35), smoothstep(60., 500., w));
    f *= 1. - .25 * (1. - smoothstep(0., .012 + w / 260., min(min(fr.x, 1. - fr.x), min(fr.y, 1. - fr.y)))) * (1. - smoothstep(20., 160., w)); float wood = smoothstep(.62, .7, n2(p / 420. + 7.)); f = mix(f, vec3(.17, .3, .17) * (.8 + .4 * n2(p / 9.)), wood * smoothstep(210., 330., abs(p.y)));
    float af = band(p.x, -420., 3420., 8. + wx) * band(p.y, -260., 330., 8. + wz); f = mix(f, vec3(.45, .6, .31) * (.94 + .12 * n2(p / 14.)), af);
    float az2 = abs(p.y); f = mix(f, vec3(.45, .47, .5), band(p.x, -5., 3005., wx) * band(p.y, 188., 211., wz)); f = mix(f, vec3(.85, .72, .1), .9 * band(p.x, 0., 3000., wx) * band(p.y, 199., 200., wz)); for (int k = 0; k < 4; k++) { float X = k == 0 ? 12. : k == 1 ? 1100. : k == 2 ? 2000. : 2988.; f = mix(f, vec3(.45, .47, .5), band(p.x, X - 12., X + 12., wx) * band(p.y, 20., 200., wz)); }
    float rw = band(p.x, -60., 3060., wx) * (1. - smoothstep(29. - wz, 29. + wz, az2)); f = mix(f, vec3(.36, .38, .4), rw); rw = band(p.x, 0., 3000., wx) * (1. - smoothstep(22.5 - wz, 22.5 + wz, az2)); f = mix(f, vec3(.27, .285, .305) * (.95 + .1 * n2(p / vec2(9., 2.))) , rw);
    f = mix(f, vec3(.12), rw * .55 * band(az2, -1., 7., 3.) * smoothstep(150., 380., p.x) * (1. - smoothstep(500., 1000., p.x)));
    float wm = band(az2, 20.6, 21.6, wz); float cy = mod(p.x - 20., 50.); wm = max(wm, band(az2, -1., .5, wz) * mix(band(cy, 0., 30., wx), .6, smoothstep(12., 40., wx)) * step(110., p.x) * step(p.x, 2890.));
    float bars = mix(step(.5, fract((az2 - 1.8) / 3.4)), .5, smoothstep(.8, 3., wz)); wm = max(wm, bars * band(p.x, 6., 36., wx) * band(az2, 2., 21., wz)); wm = max(wm, band(p.x, 400., 455., wx) * band(az2, 9., 17., wz)); for (int k = 1; k < 5; k++) { float X = 150. * float(k) + (k > 2 ? 150. : 0.); wm = max(wm, band(p.x, X, X + 22.5, wx) * band(az2, 9., 9. + 3. * float(5 - k), wz)); }
    f = mix(f, vec3(.95), wm * rw);
    // Pistenlichter als kleine helle Flecken
    float lx = abs(fract(p.x / 60. + .5) - .5) * 60., lz = abs(az2 - 24.), s0 = .35 + .6 * w; f += vec3(1., .93, .75) * exp(-(lx * lx / (s0 * s0 + wx * wx) + lz * lz / (s0 * s0 + wz * wz * .3))) * step(-1., p.x) * step(p.x, 3001.) * (1. - smoothstep(20., 60., wx)) * .9;
    c = mix(f, hz, 1. - exp(-dist / 9000.)); c = mix(c, hz, smoothstep(.012, 0., -e) * .8);
  }
  return c;
}`;
function worldMat(kind) {
  return new T.ShaderMaterial({ uniforms: WU, clipping: true, side: kind === 'mirror' ? T.BackSide : T.FrontSide, extensions: { derivatives: true },
    vertexShader: 'varying vec3 vL;\n#include <common>\n#include <clipping_planes_pars_vertex>\nvoid main(){ vL = position;\n#include <begin_vertex>\n#include <project_vertex>\n#include <clipping_planes_vertex>\n}',
    fragmentShader: `varying vec3 vL;\n#include <common>\n#include <clipping_planes_pars_fragment>\n${WGLSL}
void main(){
#include <clipping_planes_fragment>
  vec3 C = vec3(${R.MIR.c.map(v => v.toFixed(3)).join(',')}), d;
  ${kind === 'mirror' ? 'd = normalize(vL - uEye);' : 'vec3 q = normalize(vL - C); float az0 = atan(q.z, q.x), el0 = asin(q.y) + .0; float el1 = (el0 + .309) * .99 - .349; d = vec3(cos(el1) * cos(az0), sin(el1), cos(el1) * sin(az0));'}
  float az = degrees(atan(d.z, d.x)), el = degrees(asin(clamp(d.y, -1., 1.))); vec3 c = world(turn(d));
  float a = uFov.x * .5, b = uFov.y * .5, m = 1. - max(smoothstep(a - .6, a + .6, abs(az)), smoothstep(b - .6, b + .6, abs(el + 1.)));
  c = mix(vec3(.018, .022, .03), c, m * uOn) * uDim;
  gl_FragColor = vec4(c, 1.);
}` });
}
