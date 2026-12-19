// Rechnen für das Bild: Sonne nach Tag und Nacht, Ausbreitung für die Frequenz, Empfang beim Flugzeug, VHF-Reichweite.
function setSun() { // Tag: Sonne über der Mitte des Atlantiks (Winter, 23° S); Nacht: auf der anderen Seite der Erde
  llh(-23, -30 + (1 - S.dayK) * 180, 1, sunDir); sunL.position.copy(sunDir).multiplyScalar(100);
}
function compute() {
  G.P = propagate(S.f, S.dayK, S.land);
  G.rx = reception(G.P, S.d);
  G.muf = muf(Math.max(S.d, 1), S.dayK); G.luf = luf(Math.max(S.d, 1), S.dayK);
  G.vhfNm = vhfNm(S.alt, S.hs); G.vhfOk = S.d <= G.vhfNm * NM;
  setSun(); setLayerUniforms();
  buildRays(); buildVhf(); buildMast(); buildLinks();
  uiDirty = true; dirty = true;
}
let needCompute = false, uiDirty = true;
