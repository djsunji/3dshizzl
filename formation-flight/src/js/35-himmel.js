// Hintergrund: Atlantik tief unten und eine lockere Wolkendecke als echtes Volumen (layer aus 40-volumen.js).
const seaU = { tN: { value: NOISE3 }, uSun: skyU.uSun, uHor: skyU.uHor, uFlow: { value: 0 }, uH: { value: 10600 } };
/*SEA*/
sea.frustumCulled = false; sea.renderOrder = -5; sea.layers.set(1); sky.layers.set(1); scene.add(sea);
const CLOUD = layer({ uY: -8900, uH: 1500, uSz: 9500, uCov: 0.53, uExt: 0.0042, uSoft: 4.6, uFar: 230000 });
let flowX = 0; const LOWH = 700;
// Gänse fliegen tief über dem Meer, darum liegt dort die Wasserfläche näher
function placeBg(dt, low) { flowX -= dt * (low ? 18 : 250); const h = low ? LOWH : 10600; sea.position.y = -h; seaU.uH.value = h; seaU.uFlow.value = flowX; CLOUD.U.uFlow.value = flowX; CLOUD.m.visible = !low && inAir(); CLOUD.U.uCov.value += ((S.hum ? 0.43 : 0.53) - CLOUD.U.uCov.value) * (dt ? 1 - Math.exp(-dt * 3) : 1);   // hinter Kondensstreifen weniger Wolken, sonst sieht man Weiss auf Weiss nicht
 }
// Linien, Pfeile und Luftbilder liegen in einer eigenen Szene über Flugzeug und Wolken (gleiche Tiefe, Flugzeuge verdecken sie also)
const ovS = new T.Scene(); ovS.add(new T.HemisphereLight(0xffffff, 0xb8c4d4, 0.95));
