/* realism pass: materials for the engine, the landing gear and small details */
Object.assign(M,{
 inl:mat('#b4bcc3',{roughness:0.72,metalness:0.2,side:T.DoubleSide}),      // acoustic liner of the intake
 duct:mat('#23272c',{roughness:0.85,metalness:0.2,side:T.DoubleSide}),     // bypass duct, wheel wells
 blade:mat('#9aa3ab',{roughness:0.3,metalness:0.85,side:T.DoubleSide}),    // fan blades
 vane:mat('#7b858e',{roughness:0.45,metalness:0.7,side:T.DoubleSide}),     // fan exit guide vanes
 hot:mat('#8f8a82',{roughness:0.36,metalness:0.9,side:T.DoubleSide}),      // core cowl and nozzle
 plug:mat('#5d5247',{roughness:0.42,metalness:0.85}),                      // exhaust plug, heat-tinted
 gearP:mat('#e6e9eb',{roughness:0.38,metalness:0.25}),                     // painted gear legs
 rim:mat('#c9ced2',{roughness:0.34,metalness:0.75,side:T.DoubleSide}),
 seal:mat('#3a3f45',{roughness:0.7,metalness:0.1}),                        // window frames, seals, wipers
 trim:mat('#d5d9dc',{roughness:0.3,metalness:0.6}),                        // handles, gutters, small bare-metal parts
 wick:mat('#15171a',{roughness:0.8})                                       // static dischargers
});
M.paint.roughness=0.24;M.tail.roughness=0.24;M.fair.roughness=0.28;M.nac.roughness=0.24;M.glass.roughness=0.04;M.glass.metalness=0.85;
// cabin and cockpit: the outer skin shades them completely, so their surfaces get a small share of own light; the cabin lights are in real_details.js
for(const [k,e] of [['cabinWall',0.15],['bin',0.14],['bulk',0.14],['floor',0.08],['galley',0.12],['seat',0.16],['seat2',0.12],['ckWall',0.3],['panel',0.2]]){M[k].emissive=M[k].color.clone();M[k].emissiveIntensity=e;}
M.seat.color.copy(col('#3b4658'));M.seat.emissive.copy(col('#3b4658'));M.seat.envMapIntensity=0.15;M.floor.color.copy(col('#474c56'));M.floor.emissive.copy(col('#474c56'));
M.ckTrim=mat('#565e66',{roughness:0.7,side:T.DoubleSide});M.ckTrim.emissive=col('#565e66');M.ckTrim.emissiveIntensity=0.3;
