/* ====================== TRIEBWERKE (aus dem LEAP-1A-Schnittmodell übernommen) ====================== */
/* Triebwerksbezug (Fan-Ebene) nach dem Airbus-Bild: Einlauflippe bei x 14,3 m, die Gondel liegt ganz vor der Flügelvorderkante.
   PYD = Länge, um die der Pylon zwischen Gondel und Flügelanschluss gestreckt ist (der Flügelanschluss liegt bei XE + PYD + 2,77) */
const XE = 15.15, YE = -2.05, ZE = 5.75, PYD = 1.10;
const ENG_URL = 'https://claude.ai/artifact/Cnitzuwnu4fzAGr5SPVmML';
comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '71', color: 0xc8cfd6, anchor: [XE - 0.5, YE + 1.35, ZE + 0.7], engine: true,
  text: 'The nacelle wraps the engine: at the front the air intake, anti-iced with bleed air, then two fan cowls that swing up, behind them the thrust reverser with translating sleeves and blocker doors, inside the core cowl. Hide the nacelle or make it transparent and the LEAP-1A is exposed with all its stages.',
  facts: [['Intake', 'Aluminium lip, anti-iced with bleed air'], ['Thrust reverser', 'Cascades with translating sleeves, bypass flow only'], ['Access', 'Fan cowls hinged on the pylon'], ['Ground clearance', 'approx. 0.45 m']],
  parts: ['Air intake', 'Fan cowls', 'Thrust reverser', 'Core cowl']
});
comp({
  id: 'triebwerk', name: 'CFM LEAP-1A engine', short: 'LEAP-1A', cat: 'Engines', ata: '72', color: 0x9fb4c8, anchor: [XE + 1.6, YE - 0.15, ZE + 1.2], engine: true,
  text: 'Two twin-spool turbofan engines CFM LEAP-1A with a 3D-woven CFRP fan, 3-stage booster, 10-stage high-pressure compressor, lean annular combustor, 2-stage high-pressure and 7-stage low-pressure turbine. It is the complete cutaway model from the engine page; there it can be cut open and pulled apart on its own. With the nacelle closed, the model hides the inner stages so it runs smoothly.',
  facts: [['Take-off thrust', 'up to approx. 143 kN (LEAP-1A32/33)'], ['Bypass ratio', 'approx. 11 : 1'], ['Fan diameter', '1.98 m'], ['Stages', '1 + 3 + 10 | 2 + 7'], ['Alternative', 'Pratt & Whitney PW1100G-JM']],
  parts: ['Fan', 'Booster', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Shafts and bearings']
});
comp({
  id: 'anbau', name: 'Engine accessories', short: 'Accessories', cat: 'Engines', ata: '73–80', color: 0xd9a54a, label: false, anchor: [XE + 1.0, YE - 1.0, ZE + 0.6], engine: true,
  text: 'The units that supply and control the engine sit on the fan case and the core: accessory gearbox with generator (IDG), hydraulic pump and fuel pump, air starter, control computer (FADEC/EEC), oil tank, ignition, bleed valves, clearance control and fire detection loops.',
  facts: [['Generator', 'IDG 90 kVA per engine'], ['Hydraulic pump', 'Engine 1 green, engine 2 yellow'], ['Control', 'FADEC with 2 channels'], ['Starting', 'Air starter, bleed air from the APU or the other engine']],
  parts: ['Accessory gearbox', 'Starter', 'EEC', 'Oil tank', 'Ignition', 'Bleed valves', 'Fire detection']
});
c = comp({
  id: 'pylone', name: 'Engine pylons', short: 'Pylon', cat: 'Engines', ata: '54', color: 0xc3cad1, label: false, cast: true, recv: true, anchor: [XE + 2.6, YE + 1.5, ZE + 0.3], engine: true,
  text: 'The pylons hang the engines ahead of and below the wing and carry thrust and weight into the wing box through forward and aft mounts. Fuel, bleed air, hydraulics and cables run through them; the bleed air precooler sits in the pylon. Under the wing the pylon continues as the aft fairing with a heat shield above the hot core exhaust.',
  facts: [['Attachment', 'forward and aft mounts, thrust links'], ['Lines', 'Fuel, bleed air, hydraulics, electrics'], ['In the pylon', 'Precooler, firewall'], ['Aft fairing', 'with heat shield above the core exhaust']],
  parts: ['Primary structure', 'Mounts', 'Aft pylon fairing', 'Heat shield']
});
(function () {
  /* Pylon von der Gondeloberseite bis in den Flügel, dahinter die hintere Verkleidung unter dem Flügel */
  const NAO = pchip([[-0.853, 1.030], [-0.65, 1.200], [-0.13, 1.292], [0.3, 1.300], [0.9, 1.300], [1.4, 1.272], [1.9, 1.172], [2.2, 1.072], [2.45, 0.975]]);
  const BYI = pchip([[1.5, 0.675], [2.0, 0.705], [2.45, 0.700], [2.8, 0.668], [3.0, 0.648], [3.2, 0.598]]);
  const top = s => s < 2.77 + PYD ? 1.30 + 0.035 * sstep(0.3, 1.1, s) : lerp(1.335, 1.20, sstep(2.77 + PYD, 3.4 + PYD, s));
  const bot = s => s <= 2.45 ? NAO(s) - 0.07 : s <= 3.0 ? BYI(s) - 0.01 : s <= 3.6 ? lerp(0.648, 0.70, (s - 3.0) / 0.6) : lerp(0.70, 1.18, Math.pow(sstep(3.6, 5.8 + PYD, s), 1.6));
  const wid = s => s < 1.4 ? lerp(0.02, 0.19, sstep(0.3, 1.2, s)) : s < 3.4 + PYD ? 0.19 : lerp(0.21, 0.015, Math.pow(sstep(3.4 + PYD, 5.8 + PYD, s), 1.3));
  const secs = uniq(stepsBy(0.3, 5.8 + PYD, 0.08).concat([2.45, 2.46])).map(s => ({ x: XE + s, y0: YE + bot(s), y1: YE + Math.max(top(s), bot(s) + 0.02), w: wid(s), z: ZE }));
  const g = loft(secs, 3, 24), m = c.m(0xc6ccd2, paint({ rough: 0.45 }));
  c.add(both(g), m, null, 'Pylon and aft fairing');
  const hs = loft(stepsBy(3.0, 5.2 + PYD, 0.1).map(s => ({ x: XE + s, y0: YE + bot(s) - 0.012, y1: YE + bot(s) + 0.05, w: wid(s) * 0.92, z: ZE })), 2.4, 16);
  c.add(both(hs), c.m(0x8b8478, { metal: 0.85, rough: 0.4 }), null, 'Heat shield', { cast: false });
})();
const MAPE = { inlet: 'gondel', fancowl: 'gondel', reverser: 'gondel', corecowl: 'gondel', pylon: 'pylone', mounts: 'pylone', agb: 'anbau', start: 'anbau', eec: 'anbau', oil: 'anbau', fuel: 'anbau', ign: 'anbau', bleed: 'anbau', acc: 'anbau', sens: 'anbau', fire: 'anbau' };
/* Innere Baugruppen, die bei geschlossener Gondel unsichtbar sind */
const ENG_INNER = ['booster', 'fanhub', 'hpc', 'comb', 'hpt', 'tcf', 'lpt', 'n1', 'n2', 'brg', 'agb', 'start', 'eec', 'oil', 'fuel', 'ign', 'bleed', 'acc', 'sens', 'fire', 'mounts'];
const ENG_SHADOW = ['inlet', 'fancowl', 'reverser', 'corecowl', 'nozzle'];
const ENG = [];
SIDES.forEach((side, k) => {
  const E = window.buildLEAP1A(DPR); E.no = side > 0 ? 1 : 2; E.side = side; ENG.push(E);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  const pl = E.byId.pylon; if (pl && pl.stat.children.length) pl.stat.remove(pl.stat.children[0]);      // eigener Pylon ersetzt den Stummel
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g); ec.g.visible = true; ec.inner = ENG_INNER.indexOf(ec.id) >= 0;
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)');
    const sh = ENG_SHADOW.indexOf(ec.id) >= 0;
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
});
/* Lackierung der Gondeln: Aussenhaut von Einlauf, Fan-Verkleidung und Schubumkehrer umfärbbar (die Einlauflippe bleibt blank) */
ENG.forEach(E => ['inlet', 'fancowl', 'reverser'].forEach(id => { const ec = E.byId[id], c0 = lin(ec.color); ec.mats.forEach(m => { if (Math.abs(m.color.r - c0.r) + Math.abs(m.color.g - c0.g) + Math.abs(m.color.b - c0.b) < 1e-4) LIVM.nac.push({ m, c0: m.color.clone(), a0: m.userData.u.uCutA.value.clone(), b0: m.userData.u.uCutB.value.clone() }); }); }));
/* Logo auf den Gondeln (bei Lackierungen mit Gondellogo): Ring mit AR-Monogramm beidseits auf der Fan-Verkleidung, als Folie knapp über der Haut */
(function () {
  const N = 512, cvs = document.createElement('canvas'); cvs.width = cvs.height = N; const q = cvs.getContext('2d');
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const Rn = pchip([[-0.40, 1.262], [-0.13, 1.292], [0.3, 1.300], [0.9, 1.300], [1.4, 1.272]]), sc = 0.46, hw = 0.50, gm = byId.gondel, L = [];
  const m = gm.m(0xffffff, { map: tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 }); m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
  SIDES.forEach(side => [1, -1].forEach(dir => {
    const g = gridGeo(range(sc - hw, sc + hw, 10), range(-hw, hw, 14), (s, a) => { const r = Rn(s) + 0.005, ph = a / 1.3; return [XE + s, YE + r * Math.sin(ph), ZE * side + dir * r * Math.cos(ph)]; },
      { flip: dir < 0, uv: (s, a) => [0.5 + dir * (s - sc) / (2 * hw), 0.5 + a / (2 * hw)] });
    L.push(gm.add(g, m, null, 'Logo on the nacelle', { cast: false, recv: false }));
  }));
  LIVP.logo = Lv => { q.clearRect(0, 0, N, N); if (Lv.logo) livMono(q, N / 2, N / 2, N * 0.43, Lv.logo); tex.needsUpdate = true; L.forEach(me => { me.visible = !!Lv.logo; }); };
  LIVP.logo(LIVS[LIVI]);
})();
