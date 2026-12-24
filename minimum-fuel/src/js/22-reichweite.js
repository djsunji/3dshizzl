// Reichweite im Bild: beide Karten werden ausserhalb des Kreises dunkel. uR = Mitte x, Mitte z, Radius in km, an/aus
const reachU = { uR: { value: new T.Vector4(0, 0, 0, 0) } };
const REACH = 'if (uR.w > 0.5) { float dd = distance(vP.xz, uR.xy), ou = smoothstep(uR.z, uR.z + 1.2, dd); c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.40, 0.43, 0.52), ou * 0.88); }';
