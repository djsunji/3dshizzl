/* ====================== TRIEBWERKE GE9X (aus dem GE9X-Schnittmodell übernommen) ======================
   Die Geometrie kommt aus ge9x-geo.js (window.buildGE9X), dem Schnittmodell der Seite ge9x/: Einlauf, Fanhauben, Schubumkehrer
   mit Kaskaden und Kernverkleidung, innen Fan mit 16 CFK-Schaufeln, Booster, 11-stufiger Hochdruckverdichter, Brennkammer,
   2 + 6 Turbinenstufen, Wellen, Lager und Anbaugeräte.
   Örtliche Achse x ab der Einlauflippe (XE); im Bausatz liegt die Lippe bei s = -1,42, darum sitzt er bei XE + 1,42.
   Gondel nach der Boeing-Seitenansicht: grösster Durchmesser 4,67 m, Unterkante 0,85 m über Grund. */
const ENG = [];
const ENG_URL = '../ge9x/', ENG_NAME = 'The Largest Turbofan (GE9X)';
const GE_LIP = 1.42;
const eTr = (g, side) => { g.translate(XE, YE, ZE * side); return g; };
/* Radien über x ab der Lippe: Gondel aussen und Kernverkleidung (für Pylon, Logo und Wirbelbleche); werden vom Bausatz überschrieben */
let NAC_R = x => 2.33, CORE_R = x => 1.14;
const KIT = (function () {
  if (typeof window === 'undefined' || !window.buildGE9X) return null;
  return () => window.buildGE9X(DPR);
})();
/* Teile des Bausatzes nach Bauteil der Liste: Gondelhaut zur Gondel, Aufhängungen zum Pylon, alles andere zum Triebwerk */
const MAPE = { inlet: 'gondel', fancowl: 'gondel', reverser: 'gondel', corecowl: 'gondel', mounts: 'pylone' };
const ENG_SHADOW = ['inlet', 'fancowl', 'reverser', 'corecowl'];
const ENG_KIT = [];
SIDES.forEach(side => {
  const E = { no: side > 0 ? 1 : 2, side, SPIN: [], setReverser: () => {} };
  if (KIT) {
    const K = KIT(); E.kit = K; E.SPIN = K.SPIN; E.setReverser = k => K.setReverser(k);
    NAC_R = x => K.fNaO(x - GE_LIP); CORE_R = x => K.fByI(Math.min(x - GE_LIP, 5.6));
    /* Flügelanschluss des Schnittmodells entfällt, der Pylon des Flugzeugs ersetzt ihn */
    const pl = K.byId.pylon; if (pl) { K.root.remove(pl.g); K.comps.splice(K.comps.indexOf(pl), 1); delete K.byId.pylon; }
    /* Fanhauben und Umkehrer in der Lackierung (Nachtblau), Lippe und Kernverkleidung bleiben, wie sie sind */
    ['inlet', 'fancowl', 'reverser'].forEach(id => { const ec = K.byId[id]; if (!ec) return; const c0 = new T.Color(ec.color).convertSRGBToLinear();
      ec.mats.forEach(m => { if (Math.abs(m.color.r - c0.r) + Math.abs(m.color.g - c0.g) + Math.abs(m.color.b - c0.b) < 1e-4) { m.color.copy(lin(NIGHT)); m.metalness = 0.1; m.roughness = 0.36; } }); });
  }
  ENG.push(E); ENG_KIT.push(E);
});
c = comp({
  id: 'gondel', name: 'Engine nacelle', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [XE + 2.4, YE + 1.2, ZE + 2.0],
  text: 'With an outer diameter of about 4.7 m, the GE9X nacelle is wider than the fuselage of a Boeing 737 (3.76 m). At the front the inlet with heated lip, then the fan cowls, which hinge up for maintenance, at the rear the thrust reverser: a translating sleeve moves aft and uncovers cascades, blocker doors close the bypass duct and turn the air forward at an angle. Inside, the core cowl runs to the core nozzle.',
  facts: [['Outer diameter', 'approx. 4.7 m'], ['Length', 'approx. 6.5 m'], ['Fan diameter', '3.40 m (134 in)'], ['Thrust reverser', 'Translating sleeve with cascades, bypass flow only'], ['Ground clearance', 'approx. 0.85 m']],
  parts: ['Intake', 'Fan cowls', 'Thrust reverser translating sleeve', 'Cascades', 'Core cowl', 'Core nozzle']
});
(function () {
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.75, S = 2.0, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.012, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  const mCh = c.m(0xc8ccd0, { metal: 0.9, rough: 0.22 });
  ENG.forEach(E => {
    const side = E.side;
    [false, true].forEach(far => c.add(eTr(logoGeo(far), side), mLogo, null, 'Logo ATPLReady', { cast: false }));
    /* Wirbelblech (Chine) oben an der Fanhaube, nur auf der Rumpfseite (auf Fotos der N779XW ist die Aussenseite glatt):
       hält bei grossem Anstellwinkel die Strömung über dem Flügel an */
    [side > 0 ? PI - 0.62 : 0.62].forEach(a => { const g = gridGeo([0, 0.5, 1], [0, 1], (u, v) => { const x = lerp(1.9, 3.6, u), r = NAC_R(x) - 0.012 + v * 0.32 * Math.sin(PI * Math.pow(u, 0.6)); return [x, r * Math.sin(a), r * Math.cos(a)]; }); c.add(eTr(g, side), mCh, null, 'Vortex strake (chine)'); });
  });
})();

c = comp({
  id: 'triebwerk', name: 'GE9X engine', short: 'GE9X', cat: 'Engines', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [XE + 1.6, YE - 0.8, ZE - 1.3],
  text: 'The GE9X from GE Aerospace is the largest airliner engine in the world; in testing it reached over 134,000 lbf (597 kN) of thrust. For the 777-9 it is rated at about 105,000 lbf. The fan has only 16 wide CFRP blades with steel leading edges, followed by 3 booster stages, an 11-stage high-pressure compressor with a pressure ratio of 27:1, a combustor with ceramic matrix composite (CMC) parts, 2 high-pressure and 6 low-pressure turbine stages. Overall pressure ratio above 60:1, more than any other airliner engine. GE quotes up to 10% lower fuel burn than the GE90-115B.',
  facts: [['Thrust', 'approx. 105,000 lbf (467 kN) rated; certified up to 134,300 lbf'], ['Fan', '3.40 m, 16 CFRP blades, 4th generation'], ['Compressor', '3 booster + 11 HP stages'], ['Turbine', '2 HD + 6 ND'], ['Overall pressure ratio', 'above 60:1'], ['Bypass ratio', 'approx. 10:1'], ['Special feature', 'over 100 CMC parts, 3D-printed parts']],
  parts: ['Fan and spinner', 'Guide vanes', 'Booster', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Exhaust cone']
});

c = comp({
  id: 'pylone', name: 'Engine mount (pylon)', short: 'Pylon', cat: 'Engines', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [XE + 5.4, YE + 2.7, ZE + 0.4],
  text: 'The pylon carries the engine of about 9 t under the wing and transfers thrust, weight and gyroscopic forces into the wing box. Fuel, hydraulic and bleed air lines as well as cables run inside it. So that the large fan has enough ground clearance, the GE9X sits far forward and high, closely coupled to the wing.',
  facts: [['Attachment', 'forward and aft fitting on the wing box'], ['Lines', 'Fuel, hydraulics, bleed air, electricity'], ['Firewall', 'separates engine and wing']], parts: ['Pylon box', 'Aerodynamic fairing', 'Firewall']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase: das GE9X sitzt so weit vorn und oben, dass der Gondelscheitel
     etwa auf Höhe der Flügeloberseite liegt. Unten folgt er der Kernverkleidung und läuft unter dem Flügel aus. */
  const xLE = W.le(ZE), fW = x => clamp((x - xLE) / W.ch(ZE), 0, 1), yTop = foilPt(W, ZE, 0.07, 1)[1] + 0.03, X0 = XE + 1.5, X1 = XE + 11.2;
  const yLow = x => x < XE + 6.45 ? YE + NAC_R(x - XE) - 0.3 : x < XE + 7.6 ? YE + CORE_R(x - XE) - 0.06 : lerp(YE + CORE_R(7.6) - 0.06, foilPt(W, ZE, fW(X1), -1)[1] + 0.02, sstep(XE + 7.6, X1, x));
  const yUp = x => x < xLE + 0.65 ? lerp(YE + NAC_R(x - XE) + 0.05, yTop, sstep(XE + 3.2, xLE + 0.65, x)) : foilPt(W, ZE, fW(x), -1)[1] + 0.22;
  const xs = uniq(stepsBy(X0, X1, 0.2).concat([xLE + 0.64, xLE + 0.66])), secs = xs.map(x => { const u = (x - X0) / (X1 - X0), yl = yLow(x); return { x, y0: yl - 0.05, y1: Math.max(yl + 0.1, yUp(x)), w: 0.36 * Math.sin(PI * clamp(u * 3.2, 0.12, 1) / 2) * (1 - 0.7 * sstep(0.8, 1, u)) + 0.035 }; });
  const g = loft(secs, 3.2, 20);
  c.add(merge([g.clone().translate(0, 0, ZE), g.clone().translate(0, 0, -ZE)]), c.m(0xe6e9ec, paint()), null, 'Pylon');
})();
/* Bausatz in die Bauteile der Liste hängen */
ENG_KIT.forEach(E => {
  const K = E.kit; if (!K) return;
  const hold = {};
  ['gondel', 'triebwerk', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE + GE_LIP, YE, ZE * E.side); byId[id].g.add(h); hold[id] = h; });
  K.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk', sh = ENG_SHADOW.indexOf(ec.id) >= 0;
    hold[id].add(ec.g); ec.g.visible = true;
    const nm = ec.name + ' · Engine ' + E.no + (E.side > 0 ? ' (left)' : ' (right)');
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh;
      /* Schraffur der Schnittflächen gibt es hier nicht (kein Schnitt durchs Triebwerk); sonst wären durchsichtige Teile innen gestreift */
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.userData && m.userData.u) m.userData.u.uHatch.value = 0; }); } });
  });
});

/* ====================== FLÜGELBIEGUNG IM FLUG ======================
   Der lange CFK-Flügel hängt am Boden durch (so ist er gebaut, nach der Boeing-Vorderansicht) und biegt sich im Flug unter dem Auftrieb
   nach oben. Die Biegung rechnet der Vertex-Shader aller Werkstoffe im Bezugssystem des Flugzeugs (root): y += FLEX.u.value * flexAt(x, z).
   So folgen Flügel, Klappen, Spitzen, Gondeln und alles im Flügel gemeinsam, ohne dass eine Geometrie neu gebaut wird.
   FLEX.u.value: 0 = Boden (Vorgabe, Bild unverändert), 1 = Reiseflug mit 1 g; Durchbiegung an der Spitze FLEX.tip (geschätzt, rund 3 m).
   Andere Seiten stellen sie über ANIM.flex.value. flexPatch() nach dem Bau weiterer Teile noch einmal aufrufen. */
const FLEX = { u: { value: 0 }, mat: { value: new T.Matrix4() }, inv: { value: new T.Matrix4() }, tip: 2.9, s0: 4.0, frame: -1 };
const flexAt = (x, z) => { const k = clamp((Math.abs(z) - FLEX.s0) / (TIP - FLEX.s0), 0, 1); return FLEX.tip * k * k * (1 - sstep(56, 61, x)); };
ANIM.flex = FLEX.u;
function flexPatch() {
  const sync = function (renderer) {
    if (FLEX.u.value > 0 && renderer && FLEX.frame !== renderer.info.render.frame) { FLEX.frame = renderer.info.render.frame; FLEX.mat.value.copy(root.matrixWorld); FLEX.inv.value.copy(root.matrixWorld).invert(); }
  };
  root.traverse(o => {
    if (!o.isMesh || o.userData.flex) return; o.userData.flex = true;
    const before = o.onBeforeRender; o.onBeforeRender = function (renderer) { sync(renderer); return before.apply(this, arguments); };
    (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
      if (!m || m.userData.flex) return; m.userData.flex = true;
      const prev = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
      m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r);
        if (sh.vertexShader.indexOf('#include <project_vertex>') < 0) return;
        sh.uniforms.uFx = FLEX.u; sh.uniforms.uFxMat = FLEX.mat; sh.uniforms.uFxInv = FLEX.inv;
        sh.vertexShader = 'uniform float uFx;\nuniform mat4 uFxMat;\nuniform mat4 uFxInv;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' +
          'if (uFx > 0.0) {\n  vec4 fxW = modelMatrix * vec4(transformed, 1.0);\n  vec3 fxR = (uFxInv * fxW).xyz;\n  float fxK = clamp((abs(fxR.z) - ' + FLEX.s0.toFixed(3) + ') / ' + (TIP - FLEX.s0).toFixed(3) + ', 0.0, 1.0);\n' +
          '  fxW.xyz += (uFxMat * vec4(0.0, uFx * ' + FLEX.tip.toFixed(3) + ' * fxK * fxK * (1.0 - smoothstep(56.0, 61.0, fxR.x)), 0.0, 0.0)).xyz;\n  mvPosition = viewMatrix * fxW;\n  gl_Position = projectionMatrix * mvPosition;\n}\n');
      };
      m.customProgramCacheKey = function () { return key + '|flex|' + (prev ? prev.toString().length : 0); };
      m.needsUpdate = true;
    });
  });
}
flexPatch();
