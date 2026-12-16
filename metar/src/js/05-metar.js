// METAR, SPECI und TAF lesen (ICAO Annex 3 / EASA, wie in den Prüfungen 050.10): jede Gruppe wird erkannt und erklärt,
// daraus entsteht ein Wetterzustand, den die Szene zeigt. Dazu Ableitungen (Hauptwolkenuntergrenze, CAVOK-Prüfung, Wind auf
// der Piste, VFR in der Kontrollzone) und ein Zufallsgenerator für die Übung. Ohne Browser prüfbar: node metar/src/pruefen.js
const MET = (function () {
  const KT_MPS = 1.943844, KT_KMH = 0.539957;
  const DESC = { MI: 'shallow', BC: 'patches', PR: 'partial', DR: 'low drifting', BL: 'blowing', SH: 'showers', TS: 'thunderstorm', FZ: 'freezing' };
  const PREC = { DZ: 'drizzle', RA: 'rain', SN: 'snow', SG: 'snow grains', IC: 'ice crystals', PL: 'ice pellets', GR: 'hail', GS: 'small hail', UP: 'unknown precipitation' };
  const OBSC = { BR: 'mist', FG: 'fog', FU: 'smoke', VA: 'volcanic ash', DU: 'widespread dust', SA: 'sand', HZ: 'haze', PY: 'spray' };
  const OTHR = { PO: 'dust or sand whirls', SQ: 'squalls', FC: 'funnel cloud', SS: 'sandstorm', DS: 'duststorm' };
  const PH = Object.assign({}, PREC, OBSC, OTHR);
  const COV = { SKC: 0, FEW: 1.5, SCT: 3.5, BKN: 6, OVC: 8 };
  const COVTXT = { FEW: 'few (1–2 oktas)', SCT: 'scattered (3–4 oktas)', BKN: 'broken (5–7 oktas)', OVC: 'overcast (8 oktas)' };
  const DIRS = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const pad = (n, k) => String(n).padStart(k || 2, '0');
  const tNum = s => s === '//' ? null : (s[0] === 'M' ? -1 : 1) * +s.replace('M', '');
  const tTxt = v => v === null ? 'not available' : (v < 0 ? '−' : '') + Math.abs(v) + ' °C';

  /* ---------- Wetter (z. B. +SHRA, VCTS, FZFG, -RADZ) ---------- */
  const WX_RE = /^(\+|-|VC)?(MI|BC|PR|DR|BL|SH|TS|FZ)?((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS)*)$/;
  function wxOf(g) {
    if (g === '//') return { int: '', vc: false, desc: '', ph: [], unk: true };
    const m = WX_RE.exec(g); if (!m || (!m[2] && !m[3])) return null;
    const ph = (m[3].match(/../g) || []);
    if (m[2] && m[2] !== 'TS' && m[2] !== 'SH' && !ph.length) return null;
    if (m[3] && m[3].length % 2) return null;
    return { int: m[1] === '+' || m[1] === '-' ? m[1] : '', vc: m[1] === 'VC', desc: m[2] || '', ph };
  }
  function wxText(w) {
    if (w.unk) return 'weather not observed (automatic station)';
    if (w.ph.includes('FC') && w.int === '+') return 'tornado or waterspout';
    let s = w.ph.map(p => PH[p]).join(' and ');
    if (w.desc === 'TS') s = 'thunderstorm' + (s ? ' with ' + s : '');
    else if (w.desc === 'SH') s = s + ' showers';
    else if (w.desc) s = DESC[w.desc] + ' ' + s;
    const prec = w.ph.some(p => PREC[p]) || w.desc === 'TS';
    if (w.int === '-') s = (prec ? 'light ' : '') + s; else if (w.int === '+') s = (prec ? 'heavy ' : 'well-developed ') + s; else if (prec && !w.vc) s = 'moderate ' + s;
    if (w.vc) s += ' in the vicinity (8 to 16 km)';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* ---------- Gruppen der Wettermeldung (METAR, SPECI, Trend und Wetter im TAF) ---------- */
  // Gibt { k, t, set(W) } oder null zurück. k = Art (für Farbe und Übung), t = Erklärung.
  function weatherGroup(g, W, ctx) {
    let m;
    if ((m = /^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS|KMH)$/.exec(g))) {
      const f = m[4] === 'MPS' ? KT_MPS : m[4] === 'KMH' ? KT_KMH : 1, spd = Math.round(+m[2] * f), gust = m[3] ? Math.round(+m[3] * f) : null;
      const vrb = m[1] === 'VRB', dir = vrb ? null : +m[1];
      if (!vrb && (dir > 360 || dir % 10)) return null;
      const calm = !vrb && dir === 0 && spd === 0;
      const unit = m[4] === 'MPS' ? ' (given in m/s, ' + m[2] + ' m/s)' : m[4] === 'KMH' ? ' (given in km/h)' : '';
      const t = calm ? 'Wind calm' : (vrb ? 'Wind variable in direction' : 'Wind from ' + pad(dir, 3) + '° true') + ', ' + spd + ' kt' + (gust ? ', gusts ' + gust + ' kt' : '') + unit;
      return { k: 'wind', t, set: W => { W.wind = { dir, spd, gust, vrb, calm, from: null, to: null }; } };
    }
    if ((m = /^(\d{3})V(\d{3})$/.exec(g)) && ctx.after === 'wind') {
      return { k: 'wind', t: 'Direction varies between ' + m[1] + '° and ' + m[2] + '°', set: W => { if (W.wind) { W.wind.from = +m[1]; W.wind.to = +m[2]; } } };
    }
    if (g === 'CAVOK') return { k: 'vis', t: 'Ceiling and visibility OK: visibility 10 km or more, no cloud below 5,000 ft (or the highest MSA), no CB or TCU, no significant weather', set: (W, c) => { c.wxReset = c.cldReset = true; W.cavok = true; W.vis = 10000; W.visMin = null; W.clouds = []; W.nsc = false; W.vv = undefined; W.wx = []; } };
    if ((m = /^(\d{4})(NDV)?$/.exec(g)) && !ctx.sawVis) {
      const v = +m[1], vv = v === 9999 ? 10000 : v;
      return { k: 'vis', t: v === 9999 ? 'Visibility 10 km or more' : 'Visibility ' + (v >= 5000 ? v / 1000 + ' km' : fmt(v) + ' m') + (v < 800 ? '' : ''), vis: true,
        set: W => { W.vis = vv; W.cavok = false; W.visMin = null; } };
    }
    if ((m = /^(\d{4})(N|NE|E|SE|S|SW|W|NW)$/.exec(g))) return { k: 'vis', t: 'Lowest visibility ' + fmt(+m[1]) + ' m, towards the ' + m[2], set: W => { W.visMin = { m: +m[1], dir: DIRS[m[2]], d: m[2] }; } };
    if ((m = /^(?:(\d{1,2})\s)?(\d{1,2})(?:\/(\d))?SM$/.exec(g))) {
      const sm = (m[1] ? +m[1] : 0) + (m[3] ? +m[2] / +m[3] : +m[2]), v = Math.min(10000, Math.round(sm * 1609));
      return { k: 'vis', t: 'Visibility ' + g.replace('SM', '') + ' statute miles (≈ ' + fmt(v) + ' m, US format)', vis: true, set: W => { W.vis = v; W.cavok = false; } };
    }
    if ((m = /^R(\d{2}[LCR]?)\/([PM])?(\d{4})(?:V([PM])?(\d{4}))?(FT)?([UDN])?$/.exec(g))) {
      const f = m[6] ? 0.3048 : 1, a = Math.round(+m[3] * f), b = m[5] ? Math.round(+m[5] * f) : null;
      const pre = p => p === 'P' ? 'more than ' : p === 'M' ? 'less than ' : '';
      const tend = { U: ', getting better', D: ', getting worse', N: ', no change' }[m[7]] || '';
      const t = 'RVR runway ' + m[1] + ': ' + (b !== null ? 'varies from ' + pre(m[2]) + fmt(a) + ' to ' + pre(m[4]) + fmt(b) + ' m' : pre(m[2]) + fmt(a) + ' m') + tend;
      return { k: 'rvr', t, set: W => { W.rvr.push({ rwy: m[1], m: a, pre: m[2] || '', m2: b, pre2: m[4] || '', tend: m[7] || '' }); } };
    }
    if (g === 'NSW') return { k: 'wx', t: 'No significant weather any more (TAF and trend only)', set: W => { W.wx = []; } };
    const w = wxOf(g);
    if (w) return { k: 'wx', t: wxText(w), set: (W, c) => { if (!c.wxReset) { W.wx = []; c.wxReset = true; } W.wx.push(Object.assign({ g }, w)); } };
    if ((m = /^(FEW|SCT|BKN|OVC)(\d{3}|\/\/\/)(CB|TCU|\/\/\/)?$/.exec(g))) {
      const ft = m[2] === '///' ? null : +m[2] * 100, ty = m[3] === '///' ? null : m[3] || null;
      const t = COVTXT[m[1]].replace(/^./, c => c.toUpperCase()) + (ft === null ? ', base not measured' : ' at ' + fmt(ft) + ' ft above the aerodrome') + (ty === 'CB' ? ', cumulonimbus' : ty === 'TCU' ? ', towering cumulus' : '');
      return { k: 'cloud', t, set: (W, c) => { if (!c.cldReset) { W.clouds = []; W.vv = undefined; W.nsc = false; W.cavok = false; c.cldReset = true; } W.clouds.push({ cov: m[1], ft, type: ty }); } };
    }
    if ((m = /^VV(\d{3}|\/\/\/)$/.exec(g))) {
      const ft = m[1] === '///' ? null : +m[1] * 100;
      return { k: 'cloud', t: 'Sky obscured, vertical visibility ' + (ft === null ? 'not measured' : fmt(ft) + ' ft'), set: (W, c) => { W.clouds = []; W.vv = ft; W.nsc = false; W.cavok = false; c.cldReset = true; } };
    }
    if (g === 'NSC') return { k: 'cloud', t: 'No significant cloud: none below 5,000 ft or the highest MSA, no CB or TCU', set: (W, c) => { W.clouds = []; W.vv = undefined; W.nsc = true; W.cavok = false; c.cldReset = true; } };
    if (g === 'NCD') return { k: 'cloud', t: 'No cloud detected (automatic station)', set: (W, c) => { W.clouds = []; W.vv = undefined; W.nsc = true; W.ncd = true; c.cldReset = true; } };
    if (g === 'SKC' || g === 'CLR') return { k: 'cloud', t: 'Sky clear (not used in Europe: NSC or CAVOK)', set: (W, c) => { W.clouds = []; W.nsc = true; c.cldReset = true; } };
    return null;
  }

  // Gruppen einer Änderung (TAF, Trend) auf eine Kopie anwenden: Wetter und Wolken ersetzen die alten beim ersten Element
  function applyGroups(B, gr) { const X = cloneW(B), cx = {}; for (const r of gr) r.set(X, cx); return X; }
  function emptyW() { return { wind: null, vis: null, visMin: null, cavok: false, rvr: [], wx: [], clouds: [], vv: undefined, nsc: false, ncd: false, t: null, td: null, qnh: null, recent: [], ws: [], trend: [], rmk: '' }; }
  const cloneW = W => JSON.parse(JSON.stringify(W));

  /* ---------- Zeiten ---------- */
  function timeGroup(g) { const m = /^(\d{2})(\d{2})(\d{2})Z$/.exec(g); if (!m || +m[1] > 31 || +m[2] > 23 || +m[3] > 59) return null; return { d: +m[1], h: +m[2], mi: +m[3] }; }

  /* ---------- METAR und SPECI ---------- */
  function tokens(s) { return String(s || '').toUpperCase().replace(/=/g, ' ').replace(/(\d)\s+(\d\/\dSM)/g, '$1_$2').split(/\s+/).filter(Boolean).map(x => x.replace('_', ' ')); }
  function parseMetar(txt) {
    const T = tokens(txt), out = [], W = emptyW(); W.kind = 'METAR';
    let i = 0, ctx = { after: '' }, mode = 'main', tr = null;
    const add = (g, k, t, bad) => out.push({ g, k, t, bad: !!bad, sec: tr ? 'trend' : mode });
    if (T[i] === 'METAR' || T[i] === 'SPECI') { W.kind = T[i]; add(T[i], 'type', T[i] === 'SPECI' ? 'Special report: issued because the weather changed significantly' : 'Routine report, every 30 minutes (every hour at some aerodromes)'); i++; }
    if (T[i] === 'COR') { add(T[i], 'type', 'Corrected report'); i++; }
    if (T[i] && /^[A-Z]{4}$/.test(T[i]) && !/^(AUTO|CAVOK|NOSIG|TEMPO|BECMG)$/.test(T[i])) { W.icao = T[i]; add(T[i], 'id', T[i] === 'LSZH' ? 'Zürich airport (ICAO location indicator)' : 'Aerodrome ' + T[i] + ' (ICAO location indicator)'); i++; }
    else add(T[i] || '?', 'id', 'Expected the aerodrome (four letters), e.g. LSZH', true);
    const tm = T[i] && timeGroup(T[i]);
    if (tm) { W.time = tm; add(T[i], 'time', 'Observed on day ' + tm.d + ' at ' + pad(tm.h) + ':' + pad(tm.mi) + ' UTC'); i++; }
    for (; i < T.length; i++) {
      const g = T[i];
      if (mode === 'rmk') { W.rmk += (W.rmk ? ' ' : '') + g; continue; }
      if (g === 'RMK') { mode = 'rmk'; tr = null; add(g, 'rmk', 'Remarks follow (national, not decoded here)'); continue; }
      if (g === 'NIL') { add(g, 'type', 'Missing report'); W.nil = true; continue; }
      if (g === 'AUTO') { W.auto = true; add(g, 'type', 'Fully automatic report, no observer'); continue; }
      if (g === 'COR') { add(g, 'type', 'Corrected report'); continue; }
      if (g === 'NOSIG') { W.trend.push({ type: 'NOSIG' }); add(g, 'trend', 'Trend: no significant change expected in the next 2 hours'); tr = null; continue; }
      if (g === 'BECMG' || g === 'TEMPO') {
        tr = { type: g, from: null, to: null, at: null, gr: [], W: null }; W.trend.push(tr); ctx = { after: '', sawVis: false };
        add(g, 'trend', g === 'BECMG' ? 'Trend: becoming (a lasting change within the next 2 hours)' : 'Trend: temporarily (fluctuations of less than 1 hour each, together less than half the time)'); continue;
      }
      if (tr && /^(FM|TL|AT)\d{4}$/.test(g)) {
        const w = g.slice(0, 2), hm = g.slice(2, 4) + ':' + g.slice(4); tr[{ FM: 'from', TL: 'to', AT: 'at' }[w]] = +g.slice(2);
        add(g, 'trend', { FM: 'From ', TL: 'Until ', AT: 'At ' }[w] + hm + ' UTC'); continue;
      }
      if (tr) { const r = weatherGroup(g, W, ctx); if (r) { tr.gr.push(r); ctx.after = r.k; if (r.vis) ctx.sawVis = true; add(g, r.k, r.t); } else add(g, '?', 'Not recognised', true); continue; }
      let m;
      if ((m = /^(M?\d{2}|\/\/)\/(M?\d{2}|\/\/)?$/.exec(g))) {
        W.t = tNum(m[1]); W.td = m[2] ? tNum(m[2]) : null;
        add(g, 'temp', 'Temperature ' + tTxt(W.t) + ', dew point ' + tTxt(W.td) + (W.t !== null && W.td !== null ? ' (spread ' + (W.t - W.td) + ' °C)' : '')); ctx.after = 'temp'; continue;
      }
      if ((m = /^Q(\d{4})$/.exec(g))) { W.qnh = +m[1]; add(g, 'qnh', 'QNH ' + +m[1] + ' hPa'); continue; }
      if ((m = /^A(\d{4})$/.exec(g))) { W.qnh = Math.floor(+m[1] / 100 * 33.8639); W.qnhIn = +m[1] / 100; add(g, 'qnh', 'Altimeter ' + (+m[1] / 100).toFixed(2) + ' inHg (≈ ' + W.qnh + ' hPa, US format)'); continue; }
      if ((m = /^RE(.+)$/.exec(g)) && wxOf(m[1])) { W.recent.push(m[1]); add(g, 'sup', 'Recent weather (since the last report, not now): ' + wxText(wxOf(m[1])).toLowerCase()); continue; }
      if (g === 'WS') {
        let r = T[i + 1] === 'ALL' && T[i + 2] === 'RWY' ? 'ALL RWY' : T[i + 1] && /^R(WY)?\d{2}[LCR]?$/.test(T[i + 1]) ? T[i + 1] : null;
        if (r) { W.ws.push(r); add('WS ' + r, 'sup', 'Wind shear reported ' + (r === 'ALL RWY' ? 'on all runways' : 'on runway ' + r.replace(/^RWY|^R/, '')) + ' (in the take-off or approach path below 1,600 ft)'); i += r === 'ALL RWY' ? 2 : 1; continue; }
      }
      if ((m = /^R(\d{2}[LCR]?)\/([0-9\/]{6}|CLRD\/\/|SNOCLO)$/.exec(g)) || g === 'R/SNOCLO') { add(g, 'sup', 'Runway state group (contamination and braking action)'); continue; }
      if ((m = /^W(M?\d{2}|\/\/)\/(S\d|H\d{1,3})$/.exec(g))) { add(g, 'sup', 'Sea surface temperature and state of the sea'); continue; }
      const r = weatherGroup(g, W, ctx);
      if (r) { r.set(W, ctx); ctx.after = r.k; if (r.vis) ctx.sawVis = true; add(g, r.k, r.t); continue; }
      add(g, '?', 'Not recognised: check the order and the spelling', true);
    }
    for (const t of W.trend) if (t.gr) t.W = applyGroups(W, t.gr);
    return { W, groups: out, errors: out.filter(o => o.bad).length };
  }

  /* ---------- TAF ---------- */
  // Zeiten im TAF: Tag und Stunde → Stunden ab Beginn der Gültigkeit (Monatswechsel mit 31 Tagen genähert, bei 30 Tagen
  // wird der 31. erkannt, wenn er nach dem Beginn kommt)
  function hoursFrom(d0, h0, d, h, dim) { let dd = d - d0; if (dd < -2) dd += dim; return dd * 24 + h - h0; }
  function parseTaf(txt) {
    const T = tokens(txt), out = [], W = emptyW(); W.kind = 'TAF';
    let i = 0;
    const add = (g, k, t, bad, sec) => out.push({ g, k, t, bad: !!bad, sec: sec || 'main' });
    if (T[i] === 'TAF') { add('TAF', 'type', 'Terminal aerodrome forecast'); i++; }
    if (T[i] === 'AMD' || T[i] === 'COR') { add(T[i], 'type', T[i] === 'AMD' ? 'Amended forecast (replaces the earlier TAF)' : 'Corrected forecast'); i++; }
    if (T[i] && /^[A-Z]{4}$/.test(T[i])) { W.icao = T[i]; add(T[i], 'id', T[i] === 'LSZH' ? 'Zürich airport' : 'Aerodrome ' + T[i]); i++; } else add(T[i] || '?', 'id', 'Expected the aerodrome (four letters)', true);
    const tm = T[i] && timeGroup(T[i]); if (tm) { W.time = tm; add(T[i], 'time', 'Issued on day ' + tm.d + ' at ' + pad(tm.h) + ':' + pad(tm.mi) + ' UTC'); i++; }
    let m = T[i] && /^(\d{2})(\d{2})\/(\d{2})(\d{2})$/.exec(T[i]), v = null;
    if (m) { v = { d0: +m[1], h0: +m[2], d1: +m[3], h1: +m[4] }; i++; }
    const dim = 31;
    if (v) { v.len = hoursFrom(v.d0, v.h0, v.d1, v.h1, dim); add(m[0], 'time', 'Valid from day ' + v.d0 + ' ' + pad(v.h0) + ':00 to day ' + v.d1 + ' ' + pad(v.h1) + ':00 UTC (' + v.len + ' hours)'); }
    else add(T[i] || '?', 'time', 'Expected the validity, e.g. 1512/1618', true);
    const H = (d, h) => v ? hoursFrom(v.d0, v.h0, d, h, dim) : 0;
    const changes = []; let cur = null, ctx = { after: '' }, rmk = false;
    for (; i < T.length; i++) {
      const g = T[i];
      if (rmk) continue;
      if (g === 'RMK') { rmk = true; add(g, 'rmk', 'Remarks'); continue; }
      if (g === 'NIL' || g === 'CNL') { add(g, 'type', g === 'NIL' ? 'Missing forecast' : 'Forecast cancelled'); continue; }
      let pm;
      if ((pm = /^PROB(30|40)$/.exec(g))) {
        cur = { type: 'PROB', p: +pm[1], tempo: false, a: 0, b: 0, gr: [] }; changes.push(cur); ctx = { after: '' };
        add(g, 'change', 'Probability ' + pm[1] + ' %' + (+pm[1] === 30 ? ' (30 or 40 % are the only values used)' : ''), false, 'chg'); continue;
      }
      if (g === 'TEMPO' || g === 'BECMG') {
        if (cur && cur.type === 'PROB' && !cur.gr.length && g === 'TEMPO' && !cur.tempo) { cur.tempo = true; add(g, 'change', 'Temporary fluctuations, with this probability', false, 'chg'); continue; }
        cur = { type: g, a: 0, b: 0, gr: [] }; changes.push(cur); ctx = { after: '' };
        add(g, 'change', g === 'BECMG' ? 'Becoming: the change happens at some time in the period and then lasts' : 'Temporarily: fluctuations, each less than 1 hour, together less than half the period', false, 'chg'); continue;
      }
      if ((pm = /^FM(\d{2})(\d{2})(\d{2})$/.exec(g))) {
        cur = { type: 'FM', a: H(+pm[1], +pm[2]) + +pm[3] / 60, b: v ? v.len : 0, gr: [] }; changes.push(cur); ctx = { after: '' };
        add(g, 'change', 'From day ' + +pm[1] + ' ' + pm[2] + ':' + pm[3] + ' UTC: all conditions change to the following', false, 'chg'); continue;
      }
      if (cur && !cur.gr.length && (pm = /^(\d{2})(\d{2})\/(\d{2})(\d{2})$/.exec(g))) {
        cur.a = H(+pm[1], +pm[2]); cur.b = H(+pm[3], +pm[4]);
        add(g, 'change', 'Between day ' + +pm[1] + ' ' + pm[2] + ':00 and day ' + +pm[3] + ' ' + pm[4] + ':00 UTC', false, 'chg'); continue;
      }
      if ((pm = /^(TX|TN)(M?\d{2})\/(\d{2})(\d{2})Z$/.exec(g))) {
        const val = tNum(pm[2]); (W.tx = W.tx || []).push({ k: pm[1], v: val, at: H(+pm[3], +pm[4]) });
        add(g, 'temp', (pm[1] === 'TX' ? 'Maximum' : 'Minimum') + ' temperature ' + tTxt(val) + ' on day ' + +pm[3] + ' at ' + pm[4] + ':00 UTC', false, cur ? 'chg' : 'main'); continue;
      }
      const r = weatherGroup(g, cur ? null : W, ctx);
      if (r) { if (cur) cur.gr.push(r); else r.set(W, ctx); ctx.after = r.k; if (r.vis) ctx.sawVis = true; add(g, r.k, r.t, false, cur ? 'chg' : 'main'); continue; }
      add(g, '?', 'Not recognised', true, cur ? 'chg' : 'main');
    }
    // Jede Änderungsgruppe: Wetter nach dem Anwenden ihrer Gruppen auf einen Zustand
    for (const c of changes) c.apply = B => applyGroups(B, c.gr);
    return { W, v, changes, groups: out, errors: out.filter(o => o.bad).length };
  }
  // Wetter im TAF zur Stunde h (ab Beginn der Gültigkeit). opt.tempo: TEMPO und PROB mit anzeigen.
  // Ergebnis: { W, active: [Gruppen, die gerade gelten], becoming: [laufende BECMG] }
  function tafAt(F, h, opt) {
    opt = opt || {};
    let W = cloneW(F.W); const active = [], becoming = [];
    // FM und BECMG der Reihe nach: FM ersetzt alles, BECMG gilt nach dem Ende seiner Zeit
    for (const c of F.changes) {
      if (c.type === 'FM' && h >= c.a) { const X = emptyW(); X.kind = 'TAF'; W = c.apply(X); active.push(c); }
      if (c.type === 'BECMG') { if (h >= c.b) { W = c.apply(W); active.push(c); } else if (h >= c.a) becoming.push(c); }
    }
    if (opt.tempo) for (const c of F.changes) if ((c.type === 'TEMPO' || c.type === 'PROB') && h >= c.a && h < c.b) { W = c.apply(W); active.push(c); }
    return { W, active, becoming };
  }

  /* ---------- Ableitungen ---------- */
  // Hauptwolkenuntergrenze (ceiling, EASA): Untergrenze der tiefsten Schicht unter 20,000 ft, die mehr als die Hälfte bedeckt (BKN, OVC) – oder VV
  function ceiling(W) {
    if (W.vv !== undefined && W.vv !== null) return { ft: W.vv, by: 'VV' };
    if (W.vv === null) return { ft: 0, by: 'VV' };
    let c = null; for (const l of W.clouds) if ((l.cov === 'BKN' || l.cov === 'OVC') && l.ft !== null && l.ft < 20000 && (!c || l.ft < c.ft)) c = { ft: l.ft, by: l.cov };
    return c;
  }
  // Wäre CAVOK erlaubt? (Sicht ≥ 10 km, keine Wolke unter 5,000 ft bzw. MSA, kein CB/TCU, kein Wetter)
  function cavokOk(W, msa) {
    const lim = Math.max(5000, msa || 0), why = [];
    if ((W.vis || 0) < 10000) why.push('visibility below 10 km');
    if (W.clouds.some(l => l.ft !== null && l.ft < lim)) why.push('cloud below ' + fmt(lim) + ' ft');
    if (W.clouds.some(l => l.type)) why.push('CB or TCU');
    if (W.vv !== undefined) why.push('sky obscured');
    if (W.wx.length) why.push('significant weather');
    return { ok: !why.length, why };
  }
  // Wind auf eine Piste: Gegen- und Seitenwind (Richtung im METAR ist rechtweisend, also mit der rechtweisenden Pistenrichtung rechnen)
  function rwyWind(W, qfu) {
    if (!W.wind || W.wind.calm) return { head: 0, cross: 0, side: '', gHead: 0, gCross: 0 };
    if (W.wind.vrb) return { head: null, cross: W.wind.spd, side: 'any', gCross: W.wind.gust || W.wind.spd };
    const a = (W.wind.dir - qfu) * Math.PI / 180, s = W.wind.spd, g = W.wind.gust || s;
    return { head: s * Math.cos(a), cross: Math.abs(s * Math.sin(a)), side: Math.sin(a) >= 0 ? 'right' : 'left', gHead: g * Math.cos(a), gCross: Math.abs(g * Math.sin(a)) };
  }
  // VFR in der Kontrollzone (SERA.5005 b): Bodensicht 5 km, Hauptwolkenuntergrenze 1,500 ft – sonst nur mit Sonderbewilligung (SVFR)
  function ctrVfr(W) {
    const c = ceiling(W), v = W.cavok ? 10000 : W.vis === null ? 10000 : W.vis, why = [];
    if (v < 5000) why.push('ground visibility below 5 km');
    if (c && c.ft < 1500) why.push('ceiling below 1,500 ft');
    return { ok: !why.length, why, svfr: v >= 1500 && (!c || c.ft >= 600) };
  }
  // Dunst oder Nebel? BR 1,000–5,000 m, FG unter 1,000 m
  function obscKind(W) { const ph = W.wx.flatMap(w => w.vc ? [] : w.ph); return ph.includes('FG') ? 'FG' : ph.includes('BR') ? 'BR' : ph.includes('HZ') ? 'HZ' : ph.includes('FU') ? 'FU' : ph.some(p => /DU|SA|VA/.test(p)) ? 'DU' : ''; }
  function precip(W) {
    let r = null;
    for (const w of W.wx) { if (w.vc) continue; for (const p of w.ph) if (PREC[p]) { const k = /SN|SG|IC|PL/.test(p) ? 'snow' : p === 'GR' || p === 'GS' ? 'hail' : p === 'DZ' ? 'drizzle' : 'rain'; const int = w.int === '+' ? 2 : w.int === '-' ? 0.5 : 1; if (!r || int > r.int || (k === 'snow' && r.k !== 'snow')) r = { k, int, sh: w.desc === 'SH', fz: w.desc === 'FZ', mix: w.ph.length > 1 }; } }
    return r;
  }
  const hasTS = W => W.wx.some(w => w.desc === 'TS' && !w.vc);
  // RVR für eine Piste (sonst null)
  function rvrFor(W, rwy) { return W.rvr.find(r => r.rwy === rwy) || null; }

  /* ---------- METAR schreiben (für die Übung und die Knöpfe) ---------- */
  function wxCode(w) { return (w.vc ? 'VC' : w.int) + w.desc + w.ph.join(''); }
  function write(W, o) {
    o = o || {};
    const p = [o.kind || 'METAR', W.icao || 'LSZH', pad(W.time.d) + pad(W.time.h) + pad(W.time.mi) + 'Z'];
    if (W.auto) p.push('AUTO');
    const w = W.wind;
    if (w) p.push(w.calm ? '00000KT' : (w.vrb ? 'VRB' : pad(w.dir, 3)) + pad(w.spd) + (w.gust ? 'G' + pad(w.gust) : '') + 'KT');
    if (w && w.from !== null && w.from !== undefined) p.push(pad(w.from, 3) + 'V' + pad(w.to, 3));
    if (W.cavok) p.push('CAVOK');
    else {
      p.push(W.vis >= 10000 ? '9999' : pad(W.vis, 4));
      if (W.visMin) p.push(pad(W.visMin.m, 4) + W.visMin.d);
      for (const r of W.rvr) p.push('R' + r.rwy + '/' + r.pre + pad(r.m, 4) + (r.m2 ? 'V' + r.pre2 + pad(r.m2, 4) : '') + r.tend);
      for (const x of W.wx) p.push(wxCode(x));
      if (W.vv !== undefined) p.push('VV' + (W.vv === null ? '///' : pad(W.vv / 100, 3)));
      else if (!W.clouds.length) p.push(W.ncd ? 'NCD' : 'NSC');
      for (const l of W.clouds) p.push(l.cov + pad(l.ft / 100, 3) + (l.type || ''));
    }
    const tt = v => (v < 0 ? 'M' : '') + pad(Math.abs(v));
    if (W.t !== null) p.push(tt(W.t) + '/' + tt(W.td));
    if (W.qnh) p.push('Q' + pad(W.qnh, 4));
    for (const r of W.recent || []) p.push('RE' + r);
    for (const r of W.ws || []) p.push('WS ' + r);
    if (o.trend) p.push(o.trend);
    return p.join(' ');
  }

  /* ---------- Zufallswetter für Zürich (Übung) ---------- */
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const KINDS = ['cavok', 'hochnebel', 'fog', 'rain', 'showers', 'ts', 'snow', 'bise', 'foehn', 'haze', 'drizzle', 'fair'];
  function random(seed, kind) {
    const R = rng(seed * 2654435761 + 7), pick = a => a[Math.floor(R() * a.length)], int = (a, b) => a + Math.floor(R() * (b - a + 1)), r10 = (a, b) => Math.round(int(a, b) / 10) * 10;
    kind = kind || pick(KINDS);
    const W = emptyW(); W.icao = 'LSZH'; W.time = { d: int(1, 28), h: int(0, 23), mi: R() < 0.5 ? 20 : 50 };
    const wind = (d0, d1, s0, s1, g) => { const dir = r10(d0, d1) % 360 || 360, spd = int(s0, s1); W.wind = { dir, spd, gust: g && spd >= 10 ? spd + int(10, 18) : null, vrb: false, calm: false, from: null, to: null }; };
    const lay = (cov, ft, type) => W.clouds.push({ cov, ft: Math.max(100, Math.round(ft / 100) * 100), type: type || null });
    const tt = (a, b, sp0, sp1) => { W.t = int(a, b); W.td = W.t - int(sp0, sp1); };
    const wx = g => W.wx.push(Object.assign({ g }, wxOf(g)));
    W.qnh = int(1004, 1034);
    switch (kind) {
      case 'cavok': wind(200, 280, 2, 8); if (R() < 0.3) W.wind = { dir: null, spd: int(1, 2), gust: null, vrb: true, calm: false, from: null, to: null }; W.cavok = true; W.vis = 10000; tt(-2, 28, 6, 14); W.qnh = int(1020, 1036); break;
      case 'fair': wind(220, 290, 4, 12); W.vis = 10000; lay('FEW', int(30, 50) * 100); lay(pick(['SCT', 'BKN']), int(60, 120) * 100); tt(8, 26, 5, 12); break;
      case 'hochnebel': wind(30, 80, 2, 7); W.vis = pick([4000, 5000, 6000, 7000, 8000, 10000]); if (W.vis < 6000) wx('BR'); lay(pick(['BKN', 'OVC', 'OVC']), int(6, 25) * 100); tt(-4, 4, 1, 3); W.qnh = int(1025, 1038); break;
      case 'fog': { W.wind = R() < 0.5 ? { dir: 0, spd: 0, gust: null, vrb: false, calm: true, from: null, to: null } : { dir: null, spd: int(1, 2), gust: null, vrb: true, calm: false, from: null, to: null };
        tt(-3, 6, 0, 1); W.qnh = int(1022, 1036);
        if (R() < 0.25) { W.vis = pick([1500, 2000, 3000, 4000]); wx(pick(['BCFG', 'MIFG', 'PRFG'])); lay('FEW', int(1, 3) * 100); break; }
        W.vis = pick([100, 150, 200, 300, 400, 500, 700]); const rv = Math.max(50, Math.min(2000, Math.round(W.vis * (1.3 + R()) / 25) * 25));
        W.rvr.push({ rwy: '14', m: rv, pre: '', m2: null, pre2: '', tend: pick(['N', 'U', 'D', '']) }); W.rvr.push({ rwy: '16', m: Math.max(50, rv + int(-4, 4) * 25), pre: '', m2: null, pre2: '', tend: '' });
        wx(W.t < 0 ? 'FZFG' : 'FG');
        if (R() < 0.6) W.vv = int(1, 3) * 100; else lay('OVC', int(1, 3) * 100); break; }
      case 'rain': wind(200, 270, 8, 20, R() < 0.4); W.vis = pick([3000, 4000, 5000, 6000, 8000, 10000]); wx(pick(['-RA', 'RA', 'RA', '+RA'])); if (W.vis <= 5000) wx('BR');
        lay('FEW', int(5, 9) * 100); { const c = pick(['BKN', 'OVC']); lay(c, int(10, 25) * 100); if (c === 'BKN' && R() < 0.6) lay('OVC', int(40, 70) * 100); } tt(4, 14, 0, 2); W.qnh = int(998, 1012); break;
      case 'drizzle': wind(240, 290, 4, 10); W.vis = pick([2500, 3500, 4500, 6000]); wx(pick(['-DZ', 'DZ'])); if (W.vis <= 5000) wx('BR'); lay('OVC', int(4, 9) * 100); tt(3, 10, 0, 1); break;
      case 'showers': wind(240, 300, 10, 20, true); W.vis = pick([6000, 8000, 10000]); wx(pick(['-SHRA', 'SHRA', '+SHRA', 'VCSH'])); lay('FEW', int(20, 30) * 100, 'TCU'); lay('SCT', int(30, 45) * 100); tt(8, 18, 2, 6); break;
      case 'ts': wind(220, 290, 8, 18, true); W.vis = pick([3000, 5000, 7000, 10000]); wx(pick(['TSRA', '-TSRA', '+TSRA', 'TS', 'VCTS'])); lay(pick(['FEW', 'SCT', 'BKN']), int(30, 50) * 100, 'CB'); lay('BKN', int(70, 100) * 100);
        tt(18, 28, 3, 9); W.qnh = int(1006, 1016); if (R() < 0.5) W.recent.push('TSRA'); break;
      case 'snow': wind(40, 330, 3, 12); W.vis = pick([600, 900, 1200, 1500, 2000, 3000, 4000]); wx(W.vis < 1000 ? '+SN' : pick(['-SN', 'SN'])); if (W.vis < 1500) { W.rvr.push({ rwy: '14', m: Math.min(2000, Math.round(W.vis * 1.4 / 50) * 50), pre: '', m2: null, pre2: '', tend: '' }); }
        lay('BKN', int(5, 12) * 100); lay('OVC', int(20, 35) * 100); tt(-5, 1, 0, 2); break;
      case 'bise': wind(50, 70, 14, 24, true); W.vis = 10000; lay(pick(['SCT', 'BKN']), int(25, 45) * 100); tt(-2, 8, 4, 8); W.qnh = int(1025, 1035); break;
      case 'foehn': wind(170, 220, 12, 25, true); if (R() < 0.5) { W.wind.from = (W.wind.dir + 330) % 360 || 360; W.wind.to = (W.wind.dir + 40) % 360; } W.vis = 10000; lay('FEW', int(70, 90) * 100); lay('BKN', int(150, 220) * 100); tt(12, 22, 12, 22); W.qnh = int(1000, 1010); break;
      case 'haze': wind(0, 350, 1, 5); W.vis = pick([3000, 4000, 5000]); wx('HZ'); W.nsc = true; tt(24, 32, 10, 16); W.qnh = int(1015, 1025); break;
    }
    if (W.clouds.length && !W.nsc) W.clouds.sort((a, b) => a.ft - b.ft);
    if (!W.clouds.length && W.vv === undefined && !W.cavok) W.nsc = true;
    return { W, kind };
  }

  return { parseMetar, parseTaf, tafAt, ceiling, cavokOk, rwyWind, ctrVfr, obscKind, precip, hasTS, rvrFor, write, random, wxOf, wxText, KINDS, COV, PREC, OBSC, emptyW, cloneW, applyGroups };
})();
if (typeof module !== 'undefined') module.exports = MET;
