// Windkanal: gemeinsame Halle für das Flügelstück und den Pfeilflügel. TUN liegt 2.9 m über dem Boden.
const TUN = group(scene, [0, 2.9, 0]); TUN.visible = false;
const skinM = mStd('#cfd8e2', { metalness: 0.15, roughness: 0.4, side: T.DoubleSide }), devM = mStd('#d6246e', { metalness: 0.1, roughness: 0.36, side: T.DoubleSide, emissive: '#d6246e', emissiveIntensity: 0.18 }), cutM = mStd('#3d5878', { roughness: 0.7 });
const TM = { post: mStd('#3a4653', { metalness: 0.7, roughness: 0.35 }), ring: mStd('#1f4f8f', { metalness: 0.25, roughness: 0.45, side: T.DoubleSide }), in: mStd('#c8d1db', { roughness: 0.6, side: T.DoubleSide }) };
/*WINGLETS-TEILE*/
/*ARCPFEIL*/
