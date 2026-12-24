// Windkanal: gemeinsame Halle für das Flügelstück und den Pfeilflügel. TUN liegt 2.9 m über dem Boden.
const TUN = group(scene, [0, 2.9, 0]); TUN.visible = false;
const secM = panelMat('#dbe2ea', 'k *= 1.0 - 0.45 * (ln(p.x - 0.18, 0.0026) + ln(p.x + 0.648, 0.0026) + ln(abs(p.z) - 0.5, 0.0026)); k *= 1.0 - 0.42 * (rv(abs(p.x - 0.18) - 0.018, p.z, 0.05, 0.0027) + rv(abs(p.x + 0.648) - 0.018, p.z, 0.05, 0.0027) + rv(abs(abs(p.z) - 0.5) - 0.018, p.x, 0.05, 0.0027)); k *= 0.97 + 0.05 * tn(p.xz * 4.0);');
const SWU = { uW: { value: new T.Vector4(0, 1, 0, 1) }, uH: { value: new T.Vector4(1, 0, 0, 0) } };   // Vorderkante und Tiefe innen und aussen, halbe Spannweite
const skinM = panelMat('#dbe2ea', 'float s = abs(p.z), h = s / uH.x, q = (-p.x - mix(uW.x, uW.z, h)) / mix(uW.y, uW.w, h); k *= 1.0 - 0.45 * (ln(q - 0.16, 0.0034) + ln(q - 0.70, 0.0034) + ln(abs(h - 0.5) - 0.17, 0.0014) + ln(s, 0.0034)); k *= 1.0 - 0.45 * step(0.70, q) * (ln(h - 0.62, 0.0026) + ln(h - 0.94, 0.0026)); k *= 1.0 - 0.40 * (rv(abs(q - 0.16) - 0.02, s, 0.04, 0.0027) + rv(abs(q - 0.70) - 0.02, s, 0.04, 0.0027)); k *= 0.97 + 0.05 * tn(p.xz * 4.0);', {}, SWU);
const devM = new T.MeshPhysicalMaterial({ color: lin('#d6246e'), metalness: 0.05, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, side: T.DoubleSide, emissive: lin('#d6246e'), emissiveIntensity: 0.14 }), cutM = mStd('#ffffff', { roughness: 0.55, metalness: 0.1 });
const TM = { post: mStd('#8996a5', { metalness: 0.75, roughness: 0.34 }), ring: mStd('#1d57a8', { metalness: 0.25, roughness: 0.45, side: T.DoubleSide }), in: mStd('#dde4ec', { roughness: 0.6, side: T.DoubleSide }) };
/*WINGLETS-TEILE*/
honeycomb(TUN, 9.0, 9.7, 5.5);
/*ARCPFEIL*/
