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
