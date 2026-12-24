// Reiter Decide: acht Lagen auf der Polstrecke. at: Ort, ap: Plätze, zu denen Linien gezeichnet werden, o: Antworten, c: richtige, w: Begründung.
const wie = (d, k) => mins(PO.dist(PO.RT.pol.at(d), PO.AP[k].ll) / PO.V1 * 60);
const CASES = [
  { t: 'Engine failure past the pole', at: PO.RT.pol.at(1900), to: [80, -168.5], ap: ['THU', 'FAI', 'LYR'], ov: '',
    d: `Just past the pole one engine fails. Pituffik was agreed as an en-route alternate and its weather is good: ${wie(1900, 'THU')}. Fairbanks: ${wie(1900, 'FAI')}. Longyearbyen: ${wie(1900, 'LYR')}.`,
    o: ['Pituffik', 'Fairbanks', 'Continue to Tokyo'], c: 0, w: 'It is the nearest suitable airport: agreed in advance, with a long runway. Longyearbyen is just as near but was never planned. Fairbanks is more than an hour further on one engine.' },
  { t: 'Smoke that will not stop', at: PO.RT.pol.at(1180), to: [84, 15], ap: ['LYR', 'RVN', 'THU'], ov: '',
    d: `Smoke in the cabin, the checklist does not stop it. Longyearbyen is ${wie(1180, 'LYR')} away. In normal planning it may not be used.`,
    o: ['Longyearbyen, now', 'Rovaniemi, ' + wie(1180, 'RVN'), 'Pituffik, ' + wie(1180, 'THU')], c: 0, w: 'A fire on board cannot wait. In an emergency the commander may use any runway, even one that no plan may contain.' },
  { t: 'Fuel close to the limit', at: PO.RT.pol.at(2100), to: [80, -168.5], ov: 'cold',
    d: 'The tanks hold Jet A. The outer tank shows −35 °C and is falling, the limit is −37 °C. The coldest air is still ahead.',
    o: ['Descend, or turn towards warmer air', 'Climb, thin air cools less', 'Wait, it will warm up in the end'], c: 0, w: 'Lower down the air is warmer, and a detour avoids the cold core. The fuel reacts 15 minutes to 1 hour later, so act early.' },
  { t: 'Silence at 84° North', at: PO.RT.pol.at(1440), to: [88, 15], ov: 'geo,hf',
    d: 'The geostationary SATCOM drops out as planned north of 82°. VHF ended long ago.',
    o: ['Report on HF', 'Squawk 7600 and turn back', 'Climb until SATCOM returns'], c: 0, w: 'The loss of the satellite was expected. HF is the planned link here. Turning back would only make sense if all long-range links were gone.' },
  { t: 'Solar storm before departure', at: [60.32, 24.96], to: [70, 20], ov: 'geo,storm', line: true,
    d: 'Polar cap absorption is forecast for the next 24 hours: no HF over the pole. The aircraft has only geostationary SATCOM.',
    o: ['Plan a route south of 82°', 'Go, the storm may weaken', 'Go, VHF is enough'], c: 0, w: 'Without HF and without a satellite nobody could reach the crew over the pole. The route must keep one long-range link all the way.' },
  { t: 'The APU does not start', at: [60.32, 24.96], to: [70, 20], ov: '', line: true,
    d: 'Two hours before departure the APU fails its test. Both engines and generators are fine. The operator’s MEL demands a working APU for polar flights.',
    o: ['No polar route until it is repaired', 'Go, the APU is only for the ground', 'Go, but carry more blankets'], c: 0, w: 'After a diversion the APU is what keeps the cabin warm. In flight it is a third generator. The polar entries in the MEL ask for it.' },
  { t: 'A passenger collapses', at: PO.RT.pol.at(3080), to: [62, -172], ap: ['FAI', 'BRW', 'CDB'], ov: '',
    d: `Suspected heart attack north of the Bering Strait. Utqiagvik: ${wie(3080, 'BRW')}, runway of 2,164 m, small hospital. Fairbanks: ${wie(3080, 'FAI')}, 3,597 m, large hospital. Cold Bay: ${wie(3080, 'CDB')}, hardly any medical help.`,
    o: ['Fairbanks', 'Cold Bay', 'Continue to Tokyo, 6 h'], c: 0, w: 'The patient needs a hospital, not just a runway. Fairbanks offers both, and its runway suits an A350. The medical service on the ground helps with the choice.' },
  { t: 'Night at −25 °C', at: PO.AP.LYR.ll, to: [80, 15], ap: [], ov: '', line: false,
    d: 'Landed in Longyearbyen with 280 people on board. The APU runs and there is fuel for two days. The rescue aircraft needs 8 hours. The hall is not ready yet.',
    o: ['Stay on board, keep the APU running', 'Everybody walks to town, 5 km', 'Shut the APU down to save fuel'], c: 0, w: 'A warm cabin with seats, toilets and water is the best shelter. Move people only when a heated building is ready for them.' },
];
const CSN = CASES.map(() => null);
