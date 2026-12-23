// Werkstoffe: Glas wie im Röntgenbild, nasse Oberfläche (aus informationsverarbeitung/)
// Glas wie im Röntgenbild: am Rand hell, in der Mitte fast durchsichtig
function glassMat(c, k, a) {
  return new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uK: { value: k || 0.6 }, uA: { value: a === undefined ? 0.05 : a } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 uC; uniform float uK, uA; varying vec3 vN; varying vec3 vP; void main(){ vec3 v = normalize(-vP); float f = 1.0 - abs(dot(normalize(vN), v)); float s = pow(max(dot(normalize(vN), normalize(vec3(-0.4, 0.8, 0.5))), 0.0), 18.0); gl_FragColor = vec4(uC + s * 0.35, clamp(uA + uK * pow(f, 2.2) + s * 0.25, 0.0, 1.0)); }' });
}
// Nasse, organische Oberfläche mit Farben an den Ecken
const wetMat = o => new T.MeshPhysicalMaterial(Object.assign({ color: 0xffffff, vertexColors: true, roughness: 0.42, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.28, envMapIntensity: 0.9 }, o));
const curveOf = p => new T.CatmullRomCurve3(p.map(q => q.isVector3 ? q : V(q[0], q[1], q[2])), false, 'catmullrom', 0.5);
