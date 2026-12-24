// Gemeinsamer Rahmen «A · Panel rechts»: Reiter, «Hide menu» (M), «Full screen» (F, Vollbild des Browsers; der Knopf fehlt, wo der Browser es nicht erlaubt).
// Rahmen.init({ onTab(name), onLayout() }) einmal aufrufen; Rahmen.show('lessons') wählt einen Reiter.
// Rahmen.lessons({ el, items, key, open(k), act(code), isActive(code)?, after(k, schritt)? }) baut die Lektionen «Schritt für Schritt» (siehe unten).
window.Rahmen = (function () {
  var opts = {}, body = document.body;
  function layout() { window.dispatchEvent(new Event('resize')); requestAnimationFrame(function () { window.dispatchEvent(new Event('resize')); if (opts.onLayout) opts.onLayout(); }); }
  function show(name, scroll) {
    var tabs = document.querySelectorAll('.ar-tab'), panels = document.querySelectorAll('.ar-panel');
    tabs.forEach(function (t) { var on = t.dataset.tab === name; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    panels.forEach(function (p) { p.hidden = p.dataset.panel !== name; });
    if (body.classList.contains('ar-bare')) setMenu(true);
    if (scroll && matchMedia('(max-width:820px)').matches) {
      var side = document.querySelector('.ar-side'); if (side) window.scrollTo({ top: Math.max(0, side.offsetTop - document.querySelector('.ar-head').offsetHeight - document.querySelector('.ar-stage').offsetHeight), behavior: 'smooth' });
    }
    lesTab(name);
    if (LS && LS.away) LS.away(name);
    if (opts.onTab) opts.onTab(name);
  }
  function setMenu(on) {
    body.classList.toggle('ar-bare', !on);
    document.querySelectorAll('[data-ar=menu]').forEach(function (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); var l = b.querySelector('.ar-lbl'); if (l) l.textContent = on ? 'Hide menu' : 'Show menu'; b.title = (on ? 'Hide menu' : 'Show menu') + ' (M)'; });
    layout();
  }
  var fsOk = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function setFull(on) {
    var el = document.documentElement;
    try {
      if (on && fsOk && !isFs()) { var r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el); if (r && r.catch) r.catch(function () {}); }
      else if (!on && isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } catch (e) {}
    layout();
  }
  function syncFs() {
    var on = isFs();
    document.querySelectorAll('[data-ar=fs]').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); var l = b.querySelector('.ar-lbl'); if (l) l.textContent = on ? 'Exit full screen' : 'Full screen'; b.title = (on ? 'Exit full screen' : 'Full screen') + ' (F)'; });
    layout();
  }
  function init(o) {
    opts = o || {};
    body.classList.add('ar-body');
    document.querySelectorAll('.ar-tab').forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.tab, true); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var all = Array.prototype.filter.call(document.querySelectorAll('.ar-tab'), function (x) { return !x.hidden; }), i = all.indexOf(t);
        var n = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; n.focus(); show(n.dataset.tab); e.preventDefault();
      });
    });
    document.querySelectorAll('[data-ar=menu]').forEach(function (b) { b.addEventListener('click', function () { setMenu(body.classList.contains('ar-bare')); }); });
    document.querySelectorAll('[data-ar=fs]').forEach(function (b) { b.hidden = !fsOk; b.addEventListener('click', function () { setFull(!isFs()); }); });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { document.addEventListener(n, syncFs); });
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === 'INPUT' && !/^(checkbox|radio|range|button)$/.test(t.type) || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      if (e.key === 'm' || e.key === 'M') { setMenu(body.classList.contains('ar-bare')); e.preventDefault(); }
      else if ((e.key === 'f' || e.key === 'F') && fsOk) { setFull(!isFs()); e.preventDefault(); }
      else if ((e.key === 'l' || e.key === 'L') && FK.el && FK.el.querySelector('[data-fk=labels]')) { fkCycle(); e.preventDefault(); }
    });
    if (document.getElementById('timebar')) { var stg = document.querySelector('.ar-stage'); if (stg) stg.classList.add('ar-has-time'); }
    fkInit();
    var first = document.querySelector('.ar-tab[aria-selected=true]') || document.querySelector('.ar-tab:not([hidden])');
    if (first) show(first.dataset.tab);
  }


  // ---- Weniger Beschriftung im Bild (Dejan, Vorschlag B, 15.12.2026): «Nur was die Übung braucht» ----
  // Schalter «Labels: Few · All · Off» (Taste L, gespeichert) und «Values» oben rechts im Bild.
  // Few: im Lektionsschritt bleiben die Schilder (#labels .lbl) ganz, deren Name im Text des Schritts vorkommt (höchstens 3);
  // die anderen werden Punkte, die man antippen kann, Schilder ohne Wort (Gradnetz «60°W») verschwinden. Nennt der Text kein
  // Schild, und ausserhalb der Lektionen, zeigen die Schilder nur den Namen (ohne zweite Zeile). data-ar-keep am Schild: nie anfassen.
  // Eine Lektion kann die Schilder selbst nennen: labels:['Air parcel', …] (Anfang des Namens genügt).
  // <body data-ar-fk="off"> schaltet das Ganze ab (Seiten mit eigenem Schalter für die Schilder).
  // Wertekarte (#hud) und Legende (#legend) bei Few und Off: im Schritt «Try it» und ausserhalb der Lektionen da, sonst hinter «Values».
  var FK = { mode: 'few', ctx: null, les: null, away: false, vals: null, peek: [], el: null };
  var FK_STOP = ' the and for with from into our your this that are was has have not new all one two out off its also than then ';
  function fkWords(t) { return String(t || '').toLowerCase().replace(/<[^>]*>/g, ' ').split(/[^0-9a-zà-ž]+/).filter(function (w) { return w.length > 2 && !/^\d+$/.test(w) && FK_STOP.indexOf(' ' + w + ' ') < 0; }); }
  function fkName(l) { var t = l.textContent || ''; l.querySelectorAll('small').forEach(function (x) { t = t.replace(x.textContent, ' '); }); return t.replace(/\s+/g, ' ').trim(); }
  function fkKeys(ls) {
    var c = FK.ctx; if (!c) return null;
    var keep = [];
    if (c.labels && c.labels.length) {
      ls.forEach(function (l) { var nm = fkName(l).toLowerCase(); if (c.labels.some(function (x) { return nm.indexOf(String(x).toLowerCase()) === 0; })) keep.push(l); });
      return keep;
    }
    var sc = ls.map(function (l) {
      var ws = fkWords(fkName(l)), s = 0, at = 1e9;
      ws.forEach(function (w) { if (c.bold[w]) s += 2; if (c.words[w] !== undefined) { s += 1; at = Math.min(at, c.words[w]); } });
      return { l: l, s: s, at: at };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s || a.at - b.at; });
    return sc.length ? sc.slice(0, 3).map(function (x) { return x.l; }) : null;
  }
  function fkSet(l, v) { if (v) { if (l.getAttribute('data-ar-f') !== v) l.setAttribute('data-ar-f', v); } else if (l.hasAttribute('data-ar-f')) l.removeAttribute('data-ar-f'); }
  function fkApply() {
    var box = document.getElementById('labels'), now = Date.now();
    FK.peek = FK.peek.filter(function (p) { return p[1] > now; });
    if (box) {
      var ls = Array.prototype.slice.call(box.querySelectorAll('.lbl'));
      var keys = FK.mode === 'few' ? fkKeys(ls) : null;
      ls.forEach(function (l) {
        if (l.hasAttribute('data-ar-keep')) return fkSet(l, null);
        var pk = FK.peek.some(function (p) { return p[0] === l; });
        if (FK.mode === 'all' || pk) return fkSet(l, null);
        if (FK.mode === 'off') return fkSet(l, 'hide');
        if (!keys) return fkSet(l, 'name');
        if (keys.indexOf(l) >= 0) return fkSet(l, null);
        fkSet(l, fkWords(fkName(l)).length ? 'dot' : 'hide');
      });
    }
    var showV = FK.vals !== null ? FK.vals : FK.mode === 'all' || !FK.ctx || FK.ctx.step === 'Try it';
    body.classList.toggle('ar-fk-nov', !showV);
    body.classList.toggle('ar-fk-few', FK.mode === 'few'); body.classList.toggle('ar-fk-off', FK.mode === 'off');
    if (FK.el) {
      var lb = FK.el.querySelector('[data-fk=labels] b'); if (lb) lb.textContent = { few: 'Few', all: 'All', off: 'Off' }[FK.mode];
      var vb = FK.el.querySelector('[data-fk=vals]'); if (vb) vb.setAttribute('aria-pressed', showV ? 'true' : 'false');
    }
  }
  function fkMode(m) { FK.mode = m; FK.vals = null; try { localStorage.setItem('ar-labels', m); } catch (e) {} fkApply(); }
  function fkCycle() { fkMode({ few: 'all', all: 'off', off: 'few' }[FK.mode]); }
  // Lektionen melden hier den Text des aktuellen Schritts (null = keine Lektion offen).
  function fkCtx(c) {
    if (c) {
      var words = {}, bold = {}, i = 0;
      fkWords(c.text).forEach(function (w) { if (words[w] === undefined) words[w] = i++; });
      (String(c.text).match(/<(b|strong)>[\s\S]*?<\/\1>/g) || []).forEach(function (b) { fkWords(b).forEach(function (w) { bold[w] = 1; }); });
      c = { step: c.step, labels: c.labels, words: words, bold: bold };
    }
    FK.les = c; FK.ctx = FK.away ? null : c; FK.vals = null; FK.peek = []; fkApply();
  }
  function fkInit() {
    var stg = document.querySelector('.ar-stage'), box = document.getElementById('labels');
    if (!stg || (!box && !document.getElementById('hud')) || body.getAttribute('data-ar-fk') === 'off') return;
    try { var m = localStorage.getItem('ar-labels'); if (/^(few|all|off)$/.test(m)) FK.mode = m; } catch (e) {}
    var hasV = !!(document.getElementById('hud') || document.getElementById('legend'));
    var d = document.createElement('div'); d.className = 'ar-fk';
    d.innerHTML = (box ? '<button type="button" data-fk="labels" title="Labels: few, all or off (L)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/></svg>Labels: <b>Few</b></button>' : '') +
      (hasV ? '<button type="button" data-fk="vals" aria-pressed="false" title="Show or hide the values"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>Values</button>' : '');
    stg.appendChild(d); FK.el = d; body.classList.add('ar-fk-on');
    var lb = d.querySelector('[data-fk=labels]'); if (lb) lb.addEventListener('click', fkCycle);
    var vb = d.querySelector('[data-fk=vals]'); if (vb) vb.addEventListener('click', function () { FK.vals = !body.classList.contains('ar-fk-nov') ? false : true; fkApply(); });
    if (box) box.addEventListener('click', function (e) {
      var l = e.target.closest && e.target.closest('.lbl[data-ar-f=dot]'); if (!l) return;
      FK.peek.push([l, Date.now() + 4000]); fkApply(); e.stopPropagation(); e.preventDefault();
    }, true);
    fkApply(); setInterval(fkApply, 250);
  }

  // ---- Lektionen «Schritt für Schritt» (Dejan, Vorschlag A, 13.12.2026) ----
  // o.el: Behälter im Panel der Lektionen; o.items: Liste wie LESSONS ({ g } = Kapitel, sonst Lektion
  // { t, s, b, acts:[[code, Name]], x, q:{ q, a:[…], c, why } }); o.key: Name für den gespeicherten Fortschritt;
  // o.open(k): stellt das Modell für Lektion k ein; o.act(code): führt einen Knopf aus.
  // Schritte: Watch (Absätze am Anfang von b, oder w), Try it (Rest von b und die Knöpfe), Exam tip (x), Question (q).
  // o.after(k, Schrittname) läuft nach jedem Zeichnen eines Schritts (z. B. um eigene Anzeigen im Text zu füllen), nach der Liste mit (-1, null).
  // Knöpfe «t:Sekunden» werden Marken auf der Zeitleiste (#timebar mit dem Regler #tSl).
  var LS = null;
  function lesTab(name) { if (!LS) return; var on = name === LS.tab; body.classList.toggle('rl-tab', on); if (!on) LS.clearMarks(); FK.away = !on; FK.ctx = on ? FK.les : null; FK.vals = null; fkApply(); }
  // Fuss zu schmal (schmales Panel): «Step 2 of 4» weglassen, damit «Back» und «Next» ganz bleiben
  function fitFoot(el) { var f = el.querySelector('.rl-foot'); if (!f) return; f.classList.remove('tight'); var m = f.querySelector('.mid'); if (m && m.scrollWidth > m.clientWidth + 1) f.classList.add('tight'); }
  var ICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function lessons(o) {
    var host = typeof o.el === 'string' ? document.querySelector(o.el) : o.el;
    var panel = host.closest('.ar-panel');
    host.classList.add('rl-host');
    if (window.ArTon) window.ArTon.beobachte(host);
    var items = [], groups = [], g = null;
    o.items.forEach(function (l) {
      if (l.g) { g = { g: l.g, ks: [] }; groups.push(g); return; }
      if (!g) { g = { g: '', ks: [] }; groups.push(g); }
      g.ks.push(items.length); items.push(l);
    });
    var store = 'ar-lessons:' + (o.key || location.pathname), st = { done: {}, cur: null };
    try { var r = JSON.parse(localStorage.getItem(store) || 'null'); if (r && r.done) st = r; } catch (e) {}
    function save() { try { localStorage.setItem(store, JSON.stringify(st)); } catch (e) {} }
    function id(k) { return items[k].id || items[k].t; }
    function isDone(k) { return !!st.done[id(k)]; }
    function narrow() { return matchMedia('(max-width:820px)').matches; }
    var cur = -1, step = 0, steps = [], open = {}, sel = {};
    // Knöpfe der Lektion zeigen, welche Wahl gerade gilt (Dejan: Knöpfe «tun nichts», wenn der Zustand schon zu sehen ist).
    // o.isActive(code) fragt das Modell; sonst gilt pro Schlüssel «key:wert» der zuletzt gewählte Wert, am Anfang der aus items[k].set.
    function plain(c) { return !/^(tab|t):/.test(c); }
    function keyOf(c) { var i = c.indexOf(':'); return i < 0 ? ['', c] : [c.slice(0, i), c.slice(i + 1)]; }
    function syncActs() {
      host.querySelectorAll('.rl-acts [data-go]').forEach(function (b) {
        var c = b.dataset.go; if (!plain(c)) return;
        var kv = keyOf(c), on = o.isActive ? !!o.isActive(c) : sel[kv[0]] === kv[1];
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    function stepsOf(l) {
      var d = document.createElement('div'); d.innerHTML = l.b || '';
      var kids = Array.prototype.slice.call(d.children), lead = [];
      if (l.w) lead = [l.w];
      else while (kids.length && kids[0].tagName === 'P') lead.push(kids.shift().outerHTML);
      // endet der letzte Absatz mit «:», gehört die Liste danach auch zu Watch (sonst steht dort ein Satz ohne Ende)
      if (!l.w && lead.length && kids.length && /^(UL|OL)$/.test(kids[0].tagName) && /:\s*<\/p>$/.test(lead[lead.length - 1])) lead.push(kids.shift().outerHTML);
      var rest = kids.map(function (e) { return e.outerHTML; }).join('');
      if (!lead.length) { lead = [rest]; rest = ''; }
      var out = [], acts = (l.acts || []);
      if (lead.join('')) out.push({ n: 'Watch', html: lead.join(''), replay: acts.some(function (a) { return /^t:/.test(a[0]); }) });
      if (rest || acts.length) out.push({ n: 'Try it', html: rest, acts: acts });
      if (l.x) out.push({ n: 'Exam tip', exam: l.x });
      if (l.q) out.push({ n: 'Question', q: l.q });
      return out;
    }
    function cnt(ks) { return ks.filter(isDone).length; }
    function list() {
      cur = -1; panel.classList.remove('rl-on'); body.classList.remove('rl-open'); quizMode(false); clearMarks(); fkCtx(null);
      var n = items.length, d = cnt(items.map(function (_, k) { return k; }));
      var h = '<div class="rl"><div class="rl-sum">' + d + ' of ' + n + ' lessons done<span>' + Math.round(d / n * 100) + ' %</span></div><div class="rl-bar"><i style="width:' + (d / n * 100) + '%"></i></div>';
      var c = st.cur && items.findIndex(function (l, k) { return id(k) === st.cur.id; });
      if (c >= 0 && c !== null && !isDone(c)) {
        var ss = stepsOf(items[c]), sp = Math.min(st.cur.step || 0, ss.length - 1);
        h += '<button type="button" class="rl-cont" data-k="' + c + '" data-s="' + sp + '"><span class="tx"><small>Continue</small><b>' + (c + 1) + ' · ' + items[c].t + '</b><em>Step ' + (sp + 1) + ' of ' + ss.length + ' · ' + ss[sp].n + '</em></span><span class="go">Continue ›</span></button>';
      } else if (d < n) {
        var nx = items.findIndex(function (_, k) { return !isDone(k); });
        h += '<button type="button" class="rl-cont" data-k="' + nx + '" data-s="0"><span class="tx"><small>' + (d ? 'Next lesson' : 'Start here') + '</small><b>' + (nx + 1) + ' · ' + items[nx].t + '</b><em>' + (items[nx].s || '') + '</em></span><span class="go">Start ›</span></button>';
      }
      groups.forEach(function (gr, gi) {
        var dn = cnt(gr.ks), all = dn === gr.ks.length;
        if (all && !open[gi] && gr.g) { h += '<button type="button" class="rl-gdone" data-g="' + gi + '" aria-expanded="false">' + gr.g + '<span class="ok">' + ICK + dn + ' of ' + gr.ks.length + '</span></button>'; return; }
        if (gr.g) h += '<div class="rl-gh"><p>' + gr.g + '</p><span' + (all ? ' class="ok"' : '') + '>' + dn + ' of ' + gr.ks.length + '</span></div>';
        gr.ks.forEach(function (k) {
          var l = items[k], dk = isDone(k), ck = !dk && st.cur && st.cur.id === id(k);
          h += '<button type="button" class="rl-li' + (dk ? ' done' : '') + (ck ? ' cur' : '') + '" data-k="' + k + '"><span class="n">' + (dk ? ICK : k + 1) + '</span><span class="tx"><b>' + l.t + '</b>' + (l.s ? '<small>' + l.s + '</small>' : '') + '</span>' + (ck ? '<span class="st">Step ' + ((st.cur.step || 0) + 1) + '/' + stepsOf(l).length + '</span>' : '') + '</button>';
        });
      });
      host.innerHTML = h + '</div>';
      host.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.k, +(b.dataset.s || 0)); }); });
      host.querySelectorAll('[data-g]').forEach(function (b) { b.addEventListener('click', function () { open[+b.dataset.g] = true; list(); }); });
      if (o.after) o.after(-1, null);
    }
    function nextLbl() { return step < steps.length - 1 ? 'Next: ' + steps[step + 1].n + ' ›' : cur + 1 < items.length ? 'Next lesson ›' : 'Finish ✓'; }
    function doNext() {
      if (step < steps.length - 1) { step++; render(); return; }
      st.done[id(cur)] = 1; st.cur = null; save();
      if (cur + 1 < items.length) go(cur + 1, 0); else list();
    }
    // Der Weiter-Knopf ist immer da (Dejan 16.12.2026): in den anderen Reitern liegt unten im Panel eine Leiste mit der laufenden
    // Lektion und «Next» (springt zurück in die Lektion und geht einen Schritt weiter), ohne offene Lektion «Continue» zur nächsten
    // offenen Lektion. Am Handy liegt sie über der Reiterleiste. Nur «Hide menu» blendet sie aus, wie das ganze Menü.
    var away = document.createElement('div');
    away.className = 'rl-away'; away.hidden = true; (host.closest('.ar-side') || document.body).appendChild(away);
    function resumeAt() {
      var c = st.cur ? items.findIndex(function (l, k) { return id(k) === st.cur.id; }) : -1;
      if (c >= 0 && !isDone(c)) return [c, Math.min(st.cur.step || 0, stepsOf(items[c]).length - 1), 'Continue'];
      var nx = items.findIndex(function (_, k) { return !isDone(k); });
      return nx >= 0 ? [nx, 0, cnt(items.map(function (_, k) { return k; })) ? 'Next lesson' : 'Start here'] : null;
    }
    function awayBar(name) {
      var on = name !== LS.tab;
      body.classList.toggle('rl-away-on', on); away.hidden = !on;
      if (!on) return;
      var r = cur < 0 ? resumeAt() : null, h;
      if (cur >= 0) h = '<button type="button" class="rl-aw-l" data-aw="back"><small>‹ Lesson ' + (cur + 1) + ' · Step ' + (step + 1) + ' of ' + steps.length + '</small><b>' + items[cur].t + '</b></button><button type="button" class="rl-btn p" data-aw="next">' + nextLbl() + '</button>';
      else if (r) h = '<button type="button" class="rl-aw-l" data-aw="go"><small>' + r[2] + '</small><b>' + (r[0] + 1) + ' · ' + items[r[0]].t + '</b></button><button type="button" class="rl-btn p" data-aw="go">' + (r[2] === 'Continue' ? 'Continue ›' : 'Start ›') + '</button>';
      else h = '<span class="rl-aw-l"><small>Lessons</small><b>All ' + items.length + ' done</b></span><button type="button" class="rl-btn p" data-aw="back">Lessons ›</button>';
      away.innerHTML = h;
      away.querySelectorAll('[data-aw]').forEach(function (b) { b.addEventListener('click', function () {
        var a = b.dataset.aw;
        show(LS.tab, false);
        if (a === 'next' && cur >= 0) doNext();
        else if (a === 'go' && r) go(r[0], r[1]);
        else if (cur >= 0) render(true);
      }); });
    }
    function go(k, s) {
      cur = k; steps = stepsOf(items[k]); step = Math.max(0, Math.min(s || 0, steps.length - 1));
      sel = {}; var set0 = items[k].set || {}; for (var sk in set0) sel[sk] = String(set0[sk]);
      panel.classList.add('rl-on'); body.classList.add('rl-open');
      o.open(k);
      var at = document.querySelector('.ar-tab[aria-selected=true]');
      if (at && at.dataset.tab !== LS.tab) show(LS.tab, false);
      render(true);
      setTimeout(function () { marks(k); }, 120);
    }
    // Question step: on the phone the 3D picture gets smaller, so the question and all answers fit (Dejan 14.12.2026:
    // «das Quiz so, dass man schön alles anschauen kann»).
    function quizMode(on) { if (body.classList.contains('rl-quiz') === on) return; body.classList.toggle('rl-quiz', on); layout(); }
    function grpName(k) { for (var i = 0; i < groups.length; i++) if (groups[i].ks.indexOf(k) >= 0) return groups[i].g; return ''; }
    function render(first) {
      var l = items[cur], S = steps[step];
      st.cur = { id: id(cur), step: step }; save();
      quizMode(!!S.q);
      var h = '<div class="rl-scroll"><div class="rl-top"><button type="button" class="rl-back" data-x="list">‹ All lessons</button><span>Lesson ' + (cur + 1) + ' of ' + items.length + '</span></div>' +
        (grpName(cur) ? '<p class="rl-grp">' + grpName(cur) + '</p>' : '') + '<h2 class="rl-t">' + l.t + '</h2>' +
        '<nav class="rl-steps" aria-label="Steps">' + steps.map(function (x, i) { return '<button type="button" data-st="' + i + '" class="' + (i < step ? 'done' : '') + '"' + (i === step ? ' aria-current="step"' : '') + '><i></i>' + (i < step ? '✓ ' : '') + x.n + '</button>'; }).join('') + '</nav><div class="rl-body">';
      if (S.html) h += S.html;
      if (S.replay) h += '<div class="rl-acts"><button type="button" class="rl-btn p wide" data-go="t:0">▶ Watch from the start</button></div>';
      if (S.acts && S.acts.length) h += '<div class="rl-acts">' + S.acts.map(function (a, i) { return '<button type="button" class="rl-btn' + (S.acts.length % 2 && i === S.acts.length - 1 ? ' wide' : '') + '" data-go="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div>';
      if (S.exam) h += '<div class="rl-exam"><b>Exam tip</b>' + S.exam + '</div>';
      if (S.q) {
        var n = S.q.a.length, rot = (cur * 3 + 1) % n, ord = [];
        for (var i = 0; i < n; i++) ord.push((i + rot) % n);
        h += '<div class="rl-q"><p>' + S.q.q + '</p>' + ord.map(function (j, i) { return '<button type="button" data-j="' + j + '"><span class="oc">' + 'ABCDEF'[i] + '</span><span>' + S.q.a[j] + '</span></button>'; }).join('') + '<div class="rl-why" hidden></div></div>';
      }
      h += '</div></div>';
      h += '<div class="rl-foot"><button type="button" class="rl-btn" data-x="back"' + (step === 0 ? ' disabled' : '') + '>‹ Back</button><span class="mid">Step ' + (step + 1) + ' of ' + steps.length + '</span>' +
        '<button type="button" class="rl-btn p" data-x="next">' + nextLbl() + '</button></div>';
      host.innerHTML = h;
      host.querySelector('[data-x=list]').addEventListener('click', list);
      host.querySelector('[data-x=back]').addEventListener('click', function () { if (step > 0) { step--; render(); } });
      host.querySelector('[data-x=next]').addEventListener('click', doNext);
      host.querySelectorAll('.rl-steps [data-st]').forEach(function (b) { b.addEventListener('click', function () { step = +b.dataset.st; render(); }); });
      host.querySelectorAll('.rl-acts [data-go]').forEach(function (b) { b.addEventListener('click', function () {
        var c = b.dataset.go; o.act(c);
        if (plain(c)) { var kv = keyOf(c); sel[kv[0]] = kv[1]; }
        syncActs();
      }); });
      syncActs();
      var q = host.querySelector('.rl-q');
      if (q) q.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () {
        var j = +b.dataset.j, ok = j === S.q.c, why = q.querySelector('.rl-why');
        q.querySelectorAll('button').forEach(function (x) { x.disabled = true; var jj = +x.dataset.j; if (jj === S.q.c) x.classList.add('ok'); else if (jj === j) x.classList.add('bad'); });
        why.hidden = false; why.className = 'rl-why ' + (ok ? 'ok' : 'bad'); why.innerHTML = '<b>' + (ok ? 'Right.' : 'Not quite.') + '</b> ' + (S.q.why || '');
        st.done[id(cur)] = 1; save();
        if (narrow()) why.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }); });
      fitFoot(host);
      fkCtx({ step: S.n, labels: l.labels, text: (S.html || '') + ' ' + (S.exam || '') + (S.q ? ' ' + S.q.q : '') + ' ' + (S.acts || []).map(function (a) { return a[1]; }).join(' ') + ' ' + l.t });
      if (o.after) o.after(cur, S.n);
      var sc = host.querySelector('.rl-scroll');
      if (narrow()) {
        var head = document.querySelector('.ar-head'), stg = document.querySelector('.ar-stage');
        var y = host.getBoundingClientRect().top + window.scrollY - (head ? head.offsetHeight : 0) - (stg && !body.classList.contains('ar-bare') ? stg.offsetHeight : 0);
        if (first || window.scrollY > y) window.scrollTo({ top: Math.max(0, y), behavior: first ? 'auto' : 'smooth' });
      } else sc.scrollTop = 0;
    }
    var mk = [];
    function clearMarks() { mk.forEach(function (e) { e.remove(); }); mk = []; }
    function marks(k) {
      clearMarks();
      var ev = (items[k].acts || []).filter(function (a) { return /^t:/.test(a[0]); }).map(function (a) { return [+a[0].slice(2), a[1]]; }).sort(function (a, b) { return a[0] - b[0]; });
      var sl = document.getElementById('tSl'), tb = document.getElementById('timebar');
      if (!ev.length || !sl || !tb || tb.hidden || !tb.offsetWidth) return;
      var min = +sl.min || 0, max = +sl.max || 0; if (max <= min) return;
      var rs = sl.getBoundingClientRect(), rb = tb.getBoundingClientRect(), th = 8, rows = [];
      ev.forEach(function (e) {
        if (e[0] < min || e[0] > max) return;
        var x = rs.left - rb.left + th + (rs.width - 2 * th) * (e[0] - min) / (max - min);
        var t = document.createElement('i'); t.className = 'rl-mk'; t.style.left = x + 'px'; tb.appendChild(t); mk.push(t);
        var lb = document.createElement('span'); lb.className = 'rl-ml'; lb.textContent = e[1]; lb.style.left = x + 'px'; tb.appendChild(lb); mk.push(lb);
        var w = lb.offsetWidth, stg = tb.closest('.ar-stage'), sr = stg ? stg.getBoundingClientRect().right : innerWidth, ax = rb.left + x;
        if (ax + w / 2 > sr - 6) lb.classList.add('r'); else if (ax - w / 2 < (stg ? stg.getBoundingClientRect().left : 0) + 6) lb.classList.add('l');
        var lx = lb.classList.contains('r') ? x - w + 10 : lb.classList.contains('l') ? x - 10 : x - w / 2, row = 0;
        while (row < rows.length && lx < rows[row] + 6) row++;
        rows[row] = lx + w; lb.style.zIndex = 20 - row; if (row) { lb.style.marginBottom = (6 + 26 * row) + 'px'; lb.style.setProperty('--rl-up', (10 + 26 * row) + 'px'); }
      });
    }
    LS = { tab: panel ? panel.dataset.panel : 'lessons', clearMarks: clearMarks };
    LS.away = awayBar;
    var act = document.querySelector('.ar-tab[aria-selected=true]');
    body.classList.toggle('rl-tab', !act || act.dataset.tab === LS.tab);
    window.addEventListener('resize', function () { if (cur >= 0) fitFoot(host); if (cur >= 0 && mk.length) marks(cur); });
    list();
    awayBar(act ? act.dataset.tab : LS.tab);
    return { open: go, list: list, refresh: syncActs, get current() { return cur; } };
  }
  return { init: init, show: show, setMenu: setMenu, setFull: setFull, lessons: lessons, fitFoot: fitFoot };
})();

// ==== Ton und Vorlesen (Dejan, 24.12.2026: «bei allen Ton haben, und die Funktion zum Vorlesen») ====
// Läuft auf jeder Seite von selbst. Die Wetter-Apps haben kein Rahmen-Objekt und setzen nur diesen Teil ein (gemeinsam/wetter/build.js schneidet ab der Zeile «==== Ton»).
// Ton: <body data-ar-ton="jet rain"> nennt die Geräuschkulisse der Seite (Namen in KULISSE unten; «rotor:17» = 17 Blätter pro Sekunde, «piston:80» = 80 Zündungen).
//   Alle Klänge sind gerechnet, es gibt keine Tondateien. Die Kulisse hält mit #playBtn an, wird beim Vorlesen leiser und folgt der Drehzahl, wenn die Seite #n1Out, #gN1 oder #thrOut hat.
//   Einzelne Geräusche (EREIGNIS) kommen, wenn die Ansage #call wechselt oder ein Knopf mit passender Aufschrift gedrückt wird, dazu richtig und falsch bei den Fragen.
//   Eigene Geräusche einer Seite: ArTon.spiele('thunder').
// Vorlesen: Knopf «Read aloud» in jedem Lektionsschritt und bei den Erklärungen der Flugzeugseiten, mit der Stimme des Geräts (speechSynthesis). Einmal an, liest es nach «Next» gleich weiter, bis man «Stop» drückt.
//   ArTon.beobachte(el) gibt einem Behälter den Knopf, ArTon.sprich(text) macht aus Einheiten und Abkürzungen gesprochene Wörter.
window.ArTon = (function () {
  var body = document.body, de = function () { return /^de/.test(document.documentElement.lang); };
  function lies(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function merke(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // ---------------- Klang ----------------
  var AC = null, haupt = null, bett = null, rausch = null, an = lies('ar-sound') !== 'off', knopf = null, liest = null;
  function rauschen(c) {
    var n = c.sampleRate * 4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), a = 0, e = 0, f = 0, i, w, r = Math.round(c.sampleRate * 0.1);
    // rosa Rauschen (Paul Kellet, vereinfacht), Anfang und Ende überblendet, damit die Schleife nicht knackt
    for (i = 0; i < n; i++) { w = Math.random() * 2 - 1; a = 0.99765 * a + w * 0.099046; e = 0.963 * e + w * 0.2965164; f = 0.57 * f + w * 1.0526913; d[i] = (a + e + f + w * 0.1848) * 0.2; }
    for (i = 0; i < r; i++) { w = i / r; d[i] = d[i] * Math.sqrt(w) + d[n - r + i] * Math.sqrt(1 - w); }
    var out = c.createBuffer(1, n - r, c.sampleRate); out.getChannelData(0).set(d.subarray(0, n - r)); return out;
  }
  // Baukasten für eine Kulisse: Rauschen, Töne und Wellen, die Filter und Lautstärken bewegen; stufe(p) folgt der Drehzahl
  function kasten(c, ziel) {
    var folgt = [];
    function g(v, zu) { var x = c.createGain(); x.gain.value = v; x.connect(zu || ziel); return x; }
    return {
      c: c, gain: g,
      rausch: function (typ, hz, Q, v, zu) { var s = c.createBufferSource(), f = c.createBiquadFilter(), a = g(v, zu); s.buffer = rausch; s.loop = true; f.type = typ; f.frequency.value = hz; f.Q.value = Q; s.connect(f); f.connect(a); s.start(0, Math.random() * 3); return { f: f.frequency, g: a.gain, a: a }; },
      osz: function (typ, hz, v, zu) { var o = c.createOscillator(), a = g(v, zu); o.type = typ; o.frequency.value = hz; o.connect(a); o.start(); return { f: o.frequency, g: a.gain, a: a, o: o }; },
      filter: function (typ, hz, Q, zu) { var f = c.createBiquadFilter(); f.type = typ; f.frequency.value = hz; f.Q.value = Q; f.connect(zu || ziel); return f; },
      welle: function (hz, hub, param) { var o = c.createOscillator(), a = c.createGain(); o.frequency.value = hz; a.gain.value = hub; o.connect(a); a.connect(param); o.start(); },
      // Schläge: aus einem Sinus werden kurze Pulse (Rotorblätter, Zündungen)
      puls: function (hz, hub, param, eng) { var o = c.createOscillator(), w = c.createWaveShaper(), a = c.createGain(), k = new Float32Array(257); for (var i = 0; i < 257; i++) k[i] = Math.pow(i / 256, eng); w.curve = k; o.frequency.value = hz; a.gain.value = hub; o.connect(w); w.connect(a); a.connect(param); o.start(); return o.frequency; },
      folge: function (f) { folgt.push(f); },
      immer: function (von, bis, f) { (function w() { setTimeout(function () { if (an && AC && AC.state === 'running' && laeuft() && !document.hidden) f(); w(); }, (von + Math.random() * (bis - von)) * 1000); })(); },
      stufe: function (p) { var t = c.currentTime; folgt.forEach(function (f) { f(p, function (param, v) { param.setTargetAtTime(v, t, 0.5); }); }); },
    };
  }
  function turbine(k, leise, hoch, heul) {
    var a = k.rausch('lowpass', 700, 0.4, 0.55 * leise), b = k.rausch('bandpass', 1500, 0.6, 0.35 * leise), h1 = k.osz('sine', hoch, heul), h2 = k.osz('sine', hoch * 1.503, heul * 0.45);
    k.folge(function (p, s) { s(a.g, 0.55 * leise * p); s(a.f, 350 + 500 * p); s(b.g, 0.35 * leise * p * p); s(h1.f, hoch * (0.35 + 0.7 * p)); s(h2.f, hoch * 1.503 * (0.35 + 0.7 * p)); s(h1.g, heul * Math.min(1, p * 1.6)); s(h2.g, heul * 0.45 * p); });
  }
  var KULISSE = {
    jet: function (k) { turbine(k, 1, 900, 0.008); },
    turbine: function (k) { turbine(k, 0.9, 1250, 0.03); },
    fighter: function (k) { turbine(k, 1.25, 1700, 0.012); var r = k.rausch('bandpass', 260, 0.5, 0.5); k.folge(function (p, s) { s(r.g, 0.5 * p * p); }); },
    turboprop: function (k, hz) { hz = hz || 102; var f = k.filter('lowpass', 900, 0.5), o = k.osz('sawtooth', hz, 0.09, f), n = k.rausch('bandpass', 600, 0.4, 0.45); k.folge(function (p, s) { s(o.f, hz * (0.6 + 0.4 * Math.min(1, p))); s(o.g, 0.09 * p); s(n.g, 0.45 * p); }); },
    piston: function (k, hz) { hz = hz || 80; var f = k.filter('lowpass', 1100, 0.6), am = k.gain(0.7, f), o = k.osz('sawtooth', hz, 0.13, am), n = k.rausch('bandpass', 500, 0.5, 0.3, am); k.welle(hz / 4, 0.25, am.gain); k.folge(function (p, s) { var r = 0.32 + 0.68 * Math.min(1, p), da = p > 0.02 ? 1 : 0; s(o.f, hz * r); s(o.g, 0.13 * da * (0.5 + 0.5 * p)); s(n.g, 0.3 * p); }); },
    rotor: function (k, hz) { hz = hz || 20; var am = k.gain(0.12), n = k.rausch('bandpass', 420, 0.5, 1.6, am), f = k.puls(hz, 1, am.gain, 5), h = k.osz('sine', 1900, 0.005); k.folge(function (p, s) { s(f, hz * (0.3 + 0.7 * Math.min(1, p))); s(n.g, 1.6 * Math.min(1, p)); s(h.g, 0.005 * p); s(h.f, 1900 * (0.4 + 0.6 * p)); }); },
    wind: function (k) { var n = k.rausch('bandpass', 520, 0.9, 0.75), m = k.rausch('bandpass', 1150, 2.2, 0.12); k.welle(0.07, 190, n.f); k.welle(0.19, 90, n.f); k.welle(0.11, 0.3, n.g); k.welle(0.13, 420, m.f); k.welle(0.08, 0.08, m.g); },
    storm: function (k) { KULISSE.wind(k); k.rausch('lowpass', 260, 0.4, 0.5); k.immer(14, 38, function () { spiele('thunder', 0.5); }); },
    rain: function (k) { var n = k.rausch('highpass', 1900, 0.4, 0.5); k.rausch('bandpass', 850, 0.5, 0.25); k.welle(0.09, 0.1, n.g); },
    snow: function (k) { var n = k.rausch('bandpass', 380, 0.7, 0.5); k.welle(0.06, 130, n.f); k.welle(0.1, 0.2, n.g); },
    sea: function (k) { var n = k.rausch('lowpass', 750, 0.4, 0.5), m = k.rausch('highpass', 1600, 0.4, 0.1); k.welle(0.11, 0.3, n.g); k.welle(0.11, 0.08, m.g); k.welle(0.073, 260, n.f); },
    fire: function (k) { k.rausch('lowpass', 480, 0.4, 0.6); k.immer(0.08, 0.5, function () { schlag(k.c, haupt, 1400 + Math.random() * 1800, 0.012, 0.05); }); },
    water: function (k) { var n = k.rausch('bandpass', 1100, 0.7, 0.35), m = k.rausch('bandpass', 420, 1.5, 0.35); k.welle(0.9, 130, m.f); k.welle(0.31, 260, n.f); },
    flow: function (k) { var n = k.rausch('bandpass', 850, 0.7, 0.45); k.welle(0.12, 160, n.f); },
    cockpit: function (k) { k.rausch('lowpass', 620, 0.3, 0.42); k.rausch('bandpass', 1900, 0.6, 0.1); k.osz('sine', 400, 0.0035); },
    apron: function (k) { k.rausch('lowpass', 700, 0.3, 0.28); k.osz('sine', 620, 0.004); var n = k.rausch('bandpass', 1400, 1.2, 0.1); k.welle(0.05, 0.05, n.g); },
    field: function (k) { var n = k.rausch('bandpass', 430, 0.6, 0.25); k.welle(0.08, 0.1, n.g); k.immer(3, 11, function () { vogel(k.c, haupt); }); },
    night: function (k) { k.rausch('bandpass', 380, 0.6, 0.2); k.immer(0.7, 1.8, function () { grille(k.c, haupt); }); },
    room: function (k) { k.rausch('lowpass', 520, 0.3, 0.24); },
    electric: function (k) { k.rausch('lowpass', 520, 0.3, 0.2); k.osz('sine', 400, 0.016); k.osz('sine', 800, 0.006); k.osz('sine', 1200, 0.003); },
    radio: function (k) { var n = k.rausch('bandpass', 1500, 0.8, 0.13); k.rausch('lowpass', 520, 0.3, 0.2); k.welle(0.17, 0.06, n.g); k.immer(9, 24, function () { spiele('squelch', 0.5); }); },
    space: function (k) { [[196, 0.012], [294.6, 0.009], [392.7, 0.006], [589, 0.003]].forEach(function (x, i) { var o = k.osz('sine', x[0], x[1]); k.welle(0.05 + 0.03 * i, x[1] * 0.7, o.g); }); k.rausch('lowpass', 300, 0.3, 0.2); }
  };
  // Lautstärke je Kulisse, aus der gemessenen Stärke: Maschinen etwa −27 dB, Wetter −30, Cockpit −35, Räume −43 (gemessen am Ausgang, Stimme und Ereignisse liegen darüber)
  var LAUT = { jet: 0.55, turbine: 0.66, fighter: 0.54, turboprop: 1.12, piston: 1.58, rotor: 0.78, wind: 0.56, storm: 0.41, rain: 0.42, snow: 0.59, sea: 0.30, fire: 0.32, water: 0.73, flow: 0.64, cockpit: 0.27, apron: 0.39, field: 0.57, night: 0.72, room: 0.19, electric: 0.65, radio: 0.49, space: 0.58 };
  // einzelne Töne: Hüllkurve mit Anstieg an und Abfall ab
  function ton(c, zu, typ, f0, f1, t, an1, ab, v) { var o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + t; o.type = typ; o.frequency.setValueAtTime(f0, t0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + an1 + ab); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + an1); g.gain.exponentialRampToValueAtTime(0.0001, t0 + an1 + ab); o.connect(g); g.connect(zu); o.start(t0); o.stop(t0 + an1 + ab + 0.05); }
  function zisch(c, zu, typ, f0, f1, Q, t, an1, ab, v) { var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t0 = c.currentTime + t; s.buffer = rausch; s.loop = true; f.type = typ; f.Q.value = Q; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + an1 + ab); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + an1); g.gain.exponentialRampToValueAtTime(0.0001, t0 + an1 + ab); s.connect(f); f.connect(g); g.connect(zu); s.start(t0, Math.random() * 3); s.stop(t0 + an1 + ab + 0.05); }
  function schlag(c, zu, hz, d, v) { zisch(c, zu, 'bandpass', hz, hz, 2, 0, 0.001, d, v); }
  function vogel(c, zu) { var f = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4), v = 0.012 + Math.random() * 0.012; for (var i = 0; i < n; i++) ton(c, zu, 'sine', f * (1 + 0.15 * Math.random()), f * (0.8 + 0.5 * Math.random()), i * 0.13, 0.02, 0.08, v); }
  function grille(c, zu) { for (var i = 0; i < 4; i++) ton(c, zu, 'sine', 4300, 4300, i * 0.045, 0.008, 0.028, 0.009); }
  var EREIGNIS = {
    right: function (c, z) { ton(c, z, 'triangle', 660, 660, 0, 0.01, 0.22, 0.16); ton(c, z, 'triangle', 990, 990, 0.11, 0.01, 0.4, 0.16); },
    wrong: function (c, z) { ton(c, z, 'triangle', 300, 290, 0, 0.01, 0.2, 0.18); ton(c, z, 'triangle', 225, 215, 0.16, 0.01, 0.35, 0.18); },
    caution: function (c, z) { ton(c, z, 'sine', 780, 780, 0, 0.01, 0.55, 0.14); ton(c, z, 'sine', 1560, 1560, 0, 0.01, 0.3, 0.04); },
    alarm: function (c, z) { for (var i = 0; i < 3; i++) { ton(c, z, 'square', 800, 800, i * 0.32, 0.01, 0.12, 0.045); ton(c, z, 'square', 640, 640, i * 0.32 + 0.14, 0.01, 0.12, 0.045); } },
    bell: function (c, z) { for (var i = 0; i < 14; i++) { ton(c, z, 'sine', 1480, 1480, i * 0.075, 0.003, 0.16, 0.07); ton(c, z, 'sine', 2390, 2390, i * 0.075, 0.003, 0.09, 0.035); } },
    stall: function (c, z) { for (var i = 0; i < 7; i++) ton(c, z, 'square', 415, 415, i * 0.14, 0.008, 0.09, 0.05); },
    shaker: function (c, z) { for (var i = 0; i < 22; i++) zisch(c, z, 'bandpass', 420, 300, 2.5, i * 0.05, 0.004, 0.035, 0.55); },
    thunder: function (c, z) { zisch(c, z, 'lowpass', 900, 90, 0.4, 0, 0.05, 1.1, 0.9); zisch(c, z, 'lowpass', 320, 70, 0.4, 0.35, 0.4, 3.2, 1.1); zisch(c, z, 'lowpass', 420, 90, 0.4, 1.3, 0.3, 2.2, 0.5); },
    bang: function (c, z) { zisch(c, z, 'lowpass', 3200, 140, 0.5, 0, 0.003, 0.6, 1.3); ton(c, z, 'sine', 150, 45, 0, 0.004, 0.35, 0.4); },
    boom: function (c, z) { [0, 0.16].forEach(function (t) { zisch(c, z, 'lowpass', 900, 110, 0.5, t, 0.003, 0.35, 1.4); ton(c, z, 'sine', 120, 50, t, 0.004, 0.28, 0.4); }); },
    gear: function (c, z) { zisch(c, z, 'bandpass', 380, 520, 1.4, 0, 0.25, 1.5, 0.5); ton(c, z, 'sawtooth', 145, 172, 0, 0.3, 1.3, 0.035); zisch(c, z, 'lowpass', 600, 160, 0.7, 1.7, 0.004, 0.25, 0.9); },
    motor: function (c, z) { ton(c, z, 'sawtooth', 235, 262, 0, 0.12, 1.1, 0.035); zisch(c, z, 'bandpass', 900, 1050, 2, 0, 0.12, 1.1, 0.2); },
    clunk: function (c, z) { zisch(c, z, 'lowpass', 900, 180, 0.8, 0, 0.003, 0.18, 1); ton(c, z, 'sine', 210, 110, 0, 0.003, 0.12, 0.2); },
    tyres: function (c, z) { zisch(c, z, 'bandpass', 1750, 1150, 7, 0, 0.02, 0.4, 0.7); zisch(c, z, 'lowpass', 500, 150, 0.5, 0.02, 0.01, 0.7, 0.8); },
    brakes: function (c, z) { zisch(c, z, 'bandpass', 700, 380, 0.8, 0, 0.2, 1.8, 0.55); },
    whoosh: function (c, z) { zisch(c, z, 'bandpass', 380, 1250, 0.8, 0, 0.35, 0.7, 0.6); },
    spool: function (c, z) { ton(c, z, 'sine', 240, 1250, 0, 2, 1.3, 0.05); zisch(c, z, 'bandpass', 260, 1100, 0.6, 0, 1.9, 1.5, 0.4); },
    down: function (c, z) { ton(c, z, 'sine', 1150, 170, 0, 0.05, 2.6, 0.05); zisch(c, z, 'bandpass', 900, 180, 0.6, 0, 0.05, 2.4, 0.4); },
    splash: function (c, z) { zisch(c, z, 'bandpass', 700, 2200, 0.5, 0, 0.03, 1.1, 0.8); zisch(c, z, 'highpass', 1500, 2600, 0.4, 0.1, 0.1, 1.3, 0.3); },
    spray: function (c, z) { zisch(c, z, 'highpass', 1700, 1900, 0.5, 0, 0.15, 1.6, 0.35); },
    hail: function (c, z) { for (var i = 0; i < 26; i++) zisch(c, z, 'bandpass', 1500 + Math.random() * 2500, 1500, 4, Math.random() * 1.5, 0.001, 0.03, 0.55); },
    squelch: function (c, z) { zisch(c, z, 'bandpass', 1900, 1700, 0.9, 0, 0.004, 0.09, 0.35); ton(c, z, 'sine', 1050, 1050, 0.12, 0.005, 0.03, 0.03); },
    horn: function (c, z) { for (var i = 0; i < 2; i++) { ton(c, z, 'sawtooth', 311, 311, i * 0.5, 0.02, 0.36, 0.05); ton(c, z, 'sawtooth', 392, 392, i * 0.5, 0.02, 0.36, 0.05); } },
    click: function (c, z) { schlag(c, z, 1900, 0.02, 0.35); }
  };
  var STARK = { alarm: 2, stall: 2, shaker: 1.6, horn: 1.8, motor: 2, hail: 1.6, bell: 1.4, bang: 0.8, boom: 0.8, thunder: 0.7, squelch: 1.5 };
  // Wörter in der Ansage (#call) oder auf einem Knopf → Geräusch. Die erste passende Zeile gilt.
  var WORTE = [
    [/thunder|lightning|\bstrike\b.*(aircraft|wing|nose)|\bflash\b/i, 'thunder'], [/sonic boom|\bboom\b/i, 'boom'], [/stick shaker/i, 'shaker'], [/stall warning|stall horn/i, 'stall'],
    [/engine fire|fire warning|fire bell|cargo fire|apu fire|\bon fire\b/i, 'bell'], [/\bbangs?\b|burst|explo|ruptur|blade (off|breaks|lost)|surge|bird (hit|strike|ingest)|collision|\bimpact\b|\bcrash/i, 'bang'],
    [/flame ?out|spool(s|ing)? down|shut ?down|engine (fail|stop|out|cut|off)|power loss/i, 'down'], [/engine start|start (the )?engine|spool(s|ing)? up|light-?off|ignition on|relight|take-?off thrust|toga/i, 'spool'],
    [/touch ?down|touches down|bounce/i, 'tyres'], [/\bditch|splash|hits the water|into the water|water drop/i, 'splash'], [/gear (up|down|retract|extend)|(retract|extend|lower|raise) (the )?gear|landing gear (up|down)/i, 'gear'],
    [/(flap|slat)s? ?(\d|up|down|full|extend|retract|out|in\b)|(extend|retract) (the )?(flap|slat)/i, 'motor'], [/spoilers? (up|out|extend|deploy)|speed ?brakes? (out|extend|full)|extend ground spoiler/i, 'whoosh'],
    [/revers(e|er)s? (on|out|open|deploy|max|full)|full reverse/i, 'brakes'], [/\bbrak(e|es|ing)\b.*(on|max|full|hard|apply)|max(imum)? brak|\brto\b|reject(ed|ing)? (the )?take-?off/i, 'brakes'],
    [/(open|close) (the )?(door|bin|hatch|valve|cargo)|door(s)? (open|close|shut)/i, 'clunk'], [/\bhail\b/i, 'hail'], [/de-?ic(e|ing) (spray|fluid|truck)|\bspray|foam|discharge|extinguish/i, 'spray'],
    [/warning|mayday|pull up|terrain ahead|traffic alert|windshear|red flag/i, 'alarm'], [/readback|cleared|transmit|squawk|contact (the )?(tower|approach|ground)|call (the )?(tower|atc)/i, 'squelch']
  ];
  // Ansagen, die das Wort nur nennen («No boom on the ground», «Surge gone», «Vortices burst»), bleiben still
  var STILL = /\bno (\w+ )?(boom|warning|fire|thunder|bang|smell)|\bnot |false warning|before (touch|shut)|until |cut-off mach|close to|surge gone|too late|from the first|\bchart\b|vortex|vortices|in front of|bounce off|merge|collision course|discharger|surge tank|microburst|tail boom|boom bends|of the boom|\btab\b|or shut|silent|goes out|unlocked|foam level|zone\b/i;
  function wort(t) { if (STILL.test(t)) return null; for (var i = 0; i < WORTE.length; i++) if (WORTE[i][0].test(t)) return WORTE[i][1]; return null; }
  function spricht() { return !!(liest && !liest.fertig); }
  var zuletzt = {};
  function spiele(name, v) {
    if (!an || !AC || AC.state !== 'running' || !EREIGNIS[name]) return false;
    if (fremdLaut()) return false;
    var t = Date.now(); if (t - (zuletzt[name] || 0) < 250) return false; zuletzt[name] = t;
    var g = AC.createGain(); g.gain.value = (v || 1) * (STARK[name] || 1) * (spricht() ? 0.35 : 1); g.connect(haupt); EREIGNIS[name](AC, g);
    setTimeout(function () { g.disconnect(); }, 6000); return true;
  }
  // Läuft die Animation? Der Knopf #playBtn heisst «Pause», solange sie läuft
  function laeuft() { var b = document.getElementById('playBtn'); if (!b || b.hidden || !b.offsetWidth) return true; return !/^(play|start|again|replay|resume)/i.test(b.getAttribute('aria-label') || ''); }
  // Drehzahl 0 … 1.2 aus der Anzeige der Seite, ohne Anzeige 0.8
  function drehzahl() {
    if (body.dataset.mode === 'pof') return 0.75;
    var e = document.getElementById('n1Out') || document.getElementById('gN1') || document.getElementById('thrOut'); if (!e || !e.textContent.trim()) return 0.8;
    var t = e.textContent.replace(/N1/g, ''), z = (t.match(/\d+(\.\d+)?/g) || []).map(Number);
    if (/afterburner|reheat/i.test(t)) return 1.2; if (/\bMIL\b|full|take-?off|max/i.test(t)) return 1;
    if (/governor/i.test(t)) return 0.9; if (/\boff\b/i.test(t)) return 0; if (/idle/i.test(t)) return e.id === 'thrOut' && document.getElementById('n1Out') ? 0 : 0.25;
    return z.length ? Math.min(1.2, Math.max.apply(null, z) / 100) : 0.8;
  }
  function bettAn(c, ziel) {
    var namen = (body.getAttribute('data-ar-ton') || 'room').trim().split(/\s+/), g = c.createGain(); g.gain.value = 0; g.connect(ziel);
    var ks = [];
    namen.forEach(function (x) { var p = x.split(':'), l; if (!KULISSE[p[0]]) return; l = c.createGain(); l.gain.value = (LAUT[p[0]] || 0.3) * (namen.length > 1 ? 0.8 : 1); l.connect(g); l = kasten(c, l); KULISSE[p[0]](l, +p[1] || 0); ks.push(l); });
    return { g: g, stufe: function (p) { ks.forEach(function (k) { k.stufe(p); }); } };
  }
  function start() {
    if (!an) return;
    try {
      if (!AC) {
        AC = new (window.AudioContext || window.webkitAudioContext)(); rausch = rauschen(AC);
        var komp = AC.createDynamicsCompressor(); komp.threshold.value = -14; komp.ratio.value = 8; komp.connect(AC.destination); haupt = AC.createGain(); haupt.gain.value = 0.55; haupt.connect(komp);
      }
      if (AC.state !== 'running' && AC.resume) { var r = AC.resume(); if (r && r.catch) r.catch(function () {}); }
      if (!bett) bett = bettAn(AC, haupt);
    } catch (e) { AC = null; an = false; zeige(); }
  }
  // Eigener Ton einer Seite (Morsekennung, Rotorknall, Warnungen …): Er läuft über einen Messer, damit die Kulisse leise wird, solange er klingt.
  // Der Lautsprecher in der Kopfzeile trennt den Messer vom Ausgang (ein Regler auf 0 griffe erst, wenn der Ton schon klingt).
  var fremde = [], fremdBis = 0, Seite = window.AudioContext || window.webkitAudioContext;
  if (Seite && window.AudioNode) { var verbinde = AudioNode.prototype.connect; AudioNode.prototype.connect = function (z) {
    var c = this.context; if (c === AC || !(c instanceof Seite) || z !== c.destination) return verbinde.apply(this, arguments);
    var F = fremde.filter(function (x) { return x.c === c; })[0];
    if (!F) { F = { c: c, m: c.createAnalyser(), d: new Uint8Array(2048), offen: false }; F.m.fftSize = 2048; fremde.push(F); fremdAn(); }
    verbinde.call(this, F.m); return z;
  }; }
  function fremdAn() { fremde.forEach(function (F) { if (F.offen === an) return; F.offen = an; if (an) verbinde.call(F.m, F.c.destination); else F.m.disconnect(); }); }
  function fremdLaut() {
    fremde.forEach(function (F) { if (F.c.state !== 'running') return; F.m.getByteTimeDomainData(F.d); for (var i = 0; i < 2048; i++) if (Math.abs(F.d[i] - 128) > 2) { fremdBis = Date.now() + 1500; break; } });
    return Date.now() < fremdBis;
  }
  function takt() {
    fremdAn();
    if (!AC || !bett) return;
    bett.g.gain.setTargetAtTime(!an || document.hidden ? 0 : (laeuft() ? 1 : 0.12) * (spricht() || fremdLaut() ? 0.25 : 1), AC.currentTime, 0.35); bett.stufe(drehzahl());
  }
  var AN_I = '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>', AUS_I = '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>';
  function zeige() {
    if (!knopf) return; var t = de() ? (an ? 'Ton ist an' : 'Ton ist aus') : an ? 'Sound is on' : 'Sound is off';
    knopf.setAttribute('aria-pressed', an ? 'true' : 'false'); knopf.setAttribute('aria-label', de() ? 'Ton' : 'Sound'); knopf.title = t; knopf.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (an ? AN_I : AUS_I) + '</svg>';
  }
  function schalte(x) { an = x; merke('ar-sound', an ? 'on' : 'off'); zeige(); takt(); if (an) { start(); takt(); setTimeout(function () { spiele('click'); }, 60); } else if (AC) { takt(); setTimeout(function () { if (!an && AC) AC.suspend(); }, 900); } }

  // ---------------- Vorlesen ----------------
  var syn = window.speechSynthesis, kann = !!(syn && window.SpeechSynthesisUtterance), TEMPO = [1, 1.2, 1.4, 0.8], tempo = TEMPO.indexOf(+lies('ar-read-rate')) >= 0 ? +lies('ar-read-rate') : 1, orte = [], satz = null;
  var ZAHL = { ft: ['foot', 'feet'], kt: ['knot', 'knots'], KT: ['knot', 'knots'], kts: ['knot', 'knots'], NM: ['nautical mile', 'nautical miles'], km: ['kilometre', 'kilometres'], m: ['metre', 'metres'], cm: ['centimetre', 'centimetres'], mm: ['millimetre', 'millimetres'], kg: ['kilogram', 'kilograms'], t: ['tonne', 'tonnes'], lb: ['pound', 'pounds'], hPa: ['hectopascal', 'hectopascals'], min: ['minute', 'minutes'], h: ['hour', 'hours'], s: ['second', 'seconds'], psi: ['P S I', 'P S I'], bar: ['bar', 'bar'], kN: ['kilonewton', 'kilonewtons'], kW: ['kilowatt', 'kilowatts'], MW: ['megawatt', 'megawatts'], kVA: ['K V A', 'K V A'], V: ['volt', 'volts'], Hz: ['hertz', 'hertz'], kHz: ['kilohertz', 'kilohertz'], MHz: ['megahertz', 'megahertz'], GHz: ['gigahertz', 'gigahertz'], dB: ['decibel', 'decibels'], ms: ['millisecond', 'milliseconds'], 'µs': ['microsecond', 'microseconds'], 'µm': ['micrometre', 'micrometres'], Wh: ['watt-hour', 'watt-hours'], kWh: ['kilowatt-hour', 'kilowatt-hours'], mAh: ['milliampere-hour', 'milliampere-hours'], Ah: ['ampere-hour', 'ampere-hours'], rpm: ['R P M', 'R P M'], mSv: ['millisievert', 'millisieverts'], 'µSv': ['microsievert', 'microsieverts'], Nm: ['newton metre', 'newton metres'], l: ['litre', 'litres'], L: ['litre', 'litres'] };
  var EINHEIT = Object.keys(ZAHL).sort(function (a, b) { return b.length - a.length; }).join('|');
  var BUCHST = ' TAS CAS IAS EAS ILS IRS IRU INS APU MEL EDTO AOC AOA EPR EGT ITT IMC VMC UTC OFP IFR VFR ADF NDB VOR DME RMI HSI CDI RA TA DA DH MDA MDH SID ATS AIS AIP ATIS AFM POH CP PNR ETP ISO MTOM CG AC DC RVR LVP GPU PIO IDG CSD FMA FMS AIC ASI VSI OAT TAT SAT OEI AEO ';
  function sprich(t) {
    t = String(t).replace(/[\u00a0\u2009\u202f]/g, ' ').replace(/[‐‑]/g, '-').replace(/\s+/g, ' ').trim();
    t = t.replace(/(\d)[ ’'](?=\d{3}(?!\d))/g, '$1').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/₀/g, '0').replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3');
    t = t.replace(/(\d) ?([⁻]?)([⁴⁵⁶⁷⁸⁹])/g, function (_, z, m, h) { return z + ' to the power of ' + (m ? 'minus ' : '') + '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(h); }).replace(/⅓/g, 'a third').replace(/⅔/g, 'two thirds').replace(/η/g, ' eta ');
    t = t.replace(/\bFL ?(\d{2,3})\b/g, function (_, d) { return 'flight level ' + d.split('').join(' '); });
    t = t.replace(/\b(runway|rwy) (\d\d?)([LRC]?)\b/gi, function (_, r, d, s) { return 'runway ' + d.split('').join(' ') + ({ L: ' left', R: ' right', C: ' centre' }[s] || ''); }).replace(/\b(\d{3})\.(\d{1,3}) ?MHz/g, '$1 decimal $2 megahertz');
    t = t.replace(/ft\/min\b|\bfpm\b/g, 'feet per minute').replace(/\bft\/s\b/g, 'feet per second').replace(/\bm\/s²/g, 'metres per second squared').replace(/\bm\/s\b/g, 'metres per second').replace(/\bkm\/h\b/g, 'kilometres per hour').replace(/\bkm\/s\b/g, 'kilometres per second').replace(/€\/t\b/g, 'euros per tonne').replace(/kg\/m³/g, 'kilograms per cubic metre').replace(/kg\/m²/g, 'kilograms per square metre').replace(/\bg\/kg\b/g, 'grams per kilogram').replace(/\b(kg|t|l|lb)\/h\b/g, function (_, u) { return ZAHL[u][1] + ' per hour'; }).replace(/°\/s\b/g, ' degrees per second').replace(/°C\/(\d)/g, ' degrees Celsius per $1').replace(/\/min\b/g, ' per minute').replace(/\bm²/g, 'square metres').replace(/\bm³/g, 'cubic metres');
    t = t.replace(new RegExp('(\\d|½|¼|¾)( ?)(' + EINHEIT + ')(?![A-Za-z0-9µ²³])', 'g'), function (alles, z, l, u, pos, ganz) { if (!l && /^(m|t|s|h|l|L|V)$/.test(u) && /[A-Za-z-]\d*$/.test(ganz.slice(Math.max(0, pos - 6), pos + 1).replace(/\d+$/, ''))) return alles; return z + ' ' + ZAHL[u][/(^|[^\d.,])$/.test(ganz.slice(Math.max(0, pos - 1), pos)) && z === '1' ? 0 : 1]; });
    t = t.replace(/ ?°C\b/g, ' degrees Celsius').replace(/ ?°F\b/g, ' degrees Fahrenheit').replace(/(\d) ?°([NSEW])\b/g, function (_, z, r) { return z + ' degrees ' + { N: 'north', S: 'south', E: 'east', W: 'west' }[r]; }).replace(/ ?°/g, ' degrees').replace(/(^|[^\d])1 degrees/g, '$11 degree');
    t = t.replace(/(^|[\s(=≈<>≤≥×])[−–-] ?(?=\d)/g, '$1minus ').replace(/(\d)\s?[–−]\s?(?=\d)/g, '$1 to ').replace(/(\S) − (?=\S)/g, '$1 minus ').replace(/−/g, ' minus ').replace(/±/g, ' plus or minus ').replace(/(^|[\s(])\+ ?(?=\d)/g, '$1plus ').replace(/ \+ /g, ' plus ');
    t = t.replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/≈|~(?=\d)/g, ' about ').replace(/√/g, ' the square root of ').replace(/²/g, ' squared').replace(/³/g, ' cubed').replace(/(\d)½/g, '$1 and a half').replace(/½/g, 'half').replace(/¼/g, 'a quarter').replace(/¾/g, 'three quarters').replace(/‰/g, ' per mille').replace(/≥/g, ' at least ').replace(/≤/g, ' at most ').replace(/=/g, ' equals ').replace(/ > /g, ' is more than ').replace(/ < /g, ' is less than ').replace(/(^|\s)[<](?=\s?\d)/g, '$1less than ').replace(/(^|\s)[>](?=\s?\d)/g, '$1more than ').replace(/∝/g, ' is proportional to ').replace(/€ ?(\d+)/g, '$1 euros').replace(/ ?&/g, ' and');
    t = t.replace(/α/g, ' alpha ').replace(/β/g, ' beta ').replace(/γ/g, ' gamma ').replace(/[Δ∆]/g, ' delta ').replace(/θ/g, ' theta ').replace(/λ/g, ' lambda ').replace(/[μµ]/g, ' micro ').replace(/π/g, ' pi ').replace(/ρ/g, ' rho ').replace(/σ/g, ' sigma ').replace(/φ/g, ' phi ').replace(/ω/g, ' omega ').replace(/Ω/g, ' ohms').replace(/ø/g, ' diameter ').replace(/[Γ]/g, ' gamma ').replace(/Λ/g, ' lambda ');
    t = t.replace(/\bCAT ?(III|II|I)\b/g, function (_, r) { return 'cat ' + { I: 'one', II: 'two', III: 'three' }[r]; }).replace(/\bV(REF|APP)\b/g, function (_, r) { return 'V ' + r.toLowerCase(); }).replace(/\bV([A-Z]{1,4})(\d?)\b/g, function (a, b, d) { return /^(OR|HF|FR|MC|SI|NAV|TOL|OLMET|ASI)$/.test(b) && !d ? a : 'V ' + b.split('').join(' ') + (d ? ' ' + d : ''); }).replace(/\bC(L|D|M)(max|MAX)?\b(?! ?\d)/g, function (_, b, m) { return 'C ' + b + (m ? ' max' : ''); }).replace(/\bN([12])\b/g, 'N $1');
    t = t.replace(/\b[A-Z]{2,5}\b/g, function (w) { return BUCHST.indexOf(' ' + w + ' ') >= 0 ? w.split('').join(' ') : w; });
    return t.replace(/\s*(→|⇒|▶|►)\s*/g, ', ').replace(/ [·•|] /g, ', ').replace(/…/g, '. ').replace(/[«»“”"„›‹✓✕◀↑↓↔]/g, '').replace(/\s+([.,;:!?)])/g, '$1').replace(/\s+/g, ' ').trim();
  }
  var WAHL = 'h2,h3,h4,p,li,dt,dd,tr,.goals>b,.rl-exam,.rl-q button,.rl-why', WEG = '.rl-acts,.rl-foot,.rl-top,.rl-steps,.rl-grp,.pn,.sub,nav,canvas,svg,[aria-hidden=true],.rel,.src,.fine';
  function sichtbar(e) { return !!(e.offsetWidth || e.offsetHeight) && getComputedStyle(e).visibility !== 'hidden'; }
  // Text eines Blocks: Zellen einer Tabelle und Zeilenumbrüche mit Komma getrennt, der Buchstabe einer Antwort mit Doppelpunkt
  function textVon(e) {
    var k = e.cloneNode(true); k.querySelectorAll('svg,canvas,button.x,[aria-hidden=true],input,select,.ar-lies').forEach(function (x) { x.remove(); });
    k.querySelectorAll('td,th,br,small,output,.rl-exam>b:first-child').forEach(function (x) { x.appendChild(document.createTextNode(x.matches('.rl-exam>b:first-child') ? '. ' : ', ')); if (x.tagName === 'BR') x.replaceWith(', '); });
    var oc = k.querySelector('.oc'); if (oc) oc.textContent = oc.textContent + ': ';
    return k.textContent.replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '').replace(/([.:!?]) ?,/g, '$1').replace(/(, )+/g, ', ');
  }
  function bloecke(el) {
    var alle = Array.prototype.filter.call(el.querySelectorAll(WAHL), function (e) { return !e.closest(WEG) && sichtbar(e); });
    // ein Block mit eigenen Blöcken darin (Liste in einer Karte) zählt nur über seine Teile
    alle = alle.filter(function (e) { return !alle.some(function (x) { return x !== e && e.contains(x); }) || (e.matches('.rl-exam') && !e.querySelector('p,li')); });
    alle = alle.filter(function (e) { var ex = e.closest('.rl-exam'); return !ex || ex === e || ex.querySelector('p,li'); });
    var schritt = el.querySelector('.rl-steps [aria-current=step]');
    if (schritt && schritt !== schritt.parentNode.querySelector('button')) alle = alle.filter(function (e) { return !e.matches('.rl-t'); });
    alle = alle.map(function (e) { return { e: e, t: textVon(e) }; }).filter(function (b) { return /[A-Za-zÄÖÜäöü0-9]/.test(b.t); });
    // ein Schritt nur mit Knöpfen («Try it» ohne Text): die Knöpfe nennen
    var kn = el.querySelector('.rl-acts'); if (!alle.length && kn && sichtbar(kn)) alle.push({ e: kn, t: (de() ? 'Zum Ausprobieren: ' : 'Try it: ') + Array.prototype.map.call(kn.querySelectorAll('button'), function (b) { return b.textContent.trim(); }).join(', ') });
    return alle;
  }
  // in Sätze teilen (lange Texte bricht Chrome nach etwa 15 Sekunden ab)
  function saetze(t) {
    var r = [], s = ''; t.split(/([.!?;:]\s+)/).forEach(function (x, i) { s += x; if (i % 2 && s.length > 40) { r.push(s.trim()); s = ''; } }); if (s.trim()) r.push(s.trim());
    var out = []; r.forEach(function (x) { while (x.length > 240) { var i = x.lastIndexOf(', ', 240); if (i < 60) i = x.lastIndexOf(' ', 240); if (i < 60) break; out.push(x.slice(0, i + 1)); x = x.slice(i + 1).trim(); } out.push(x); }); return out;
  }
  function stimme() {
    var l = de() ? /^de/i : /^en/i, best = null, bp = -1e9;
    syn.getVoices().forEach(function (v) {
      if (!l.test(v.lang)) return; var n = v.name + ' ' + (v.voiceURI || ''), p = 0;
      if (/siri|premium|natural/i.test(n)) p += 60; else if (/enhanced|neural/i.test(n)) p += 45; else if (/google/i.test(n)) p += 25;
      if (/en[-_]GB|de[-_](CH|DE)/i.test(v.lang)) p += 20; else if (/en[-_](US|AU|IE)/i.test(v.lang)) p += 12;
      if (/samantha|daniel|serena|kate|karen|moira|anna/i.test(n)) p += 8; if (v.default) p += 4;
      if (/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|espeak|eloquence/i.test(n)) p -= 80;
      if (p > bp) { bp = p; best = v; }
    });
    return best;
  }
  function stopp() { var l = liest; liest = null; satz = null; if (l) { clearTimeout(l.uhr); if (l.mark) l.mark.classList.remove('ar-liest'); } if (kann) syn.cancel(); orte.forEach(knoepfe); takt(); }
  function lesen(ort, nur) {
    var war = !!liest; if (liest) { clearTimeout(liest.uhr); if (liest.mark) liest.mark.classList.remove('ar-liest'); }
    var bl = nur || bloecke(ort.el), teile = []; if (!bl.length) { if (war) stopp(); return; }
    bl.forEach(function (b) { saetze(de() ? b.t : sprich(b.t)).forEach(function (s) { teile.push([b.e, s]); }); });
    var L = liest = { ort: ort, i: 0, mark: null, teile: teile, inhalt: inhalt(ort.el), sagte: false };
    if (syn.speaking || syn.pending) syn.cancel();
    orte.forEach(knoepfe); takt(); weiter(L);
  }
  function weiter(L) {
    if (liest !== L) return;
    if (L.mark) L.mark.classList.remove('ar-liest');
    if (L.i >= L.teile.length) { L.mark = null; L.fertig = true; satz = null; takt(); knoepfe(L.ort); return; }
    var x = L.teile[L.i++], u = satz = new SpeechSynthesisUtterance(x[1]), v = stimme(), ende = false;
    if (v) u.voice = v; u.lang = v ? v.lang.replace('_', '-') : de() ? 'de-CH' : 'en-GB'; u.rate = tempo;
    L.mark = x[0]; x[0].classList.add('ar-liest'); zeigeBlock(x[0]);
    var dann = function () { if (ende || liest !== L || satz !== u) return; ende = true; clearTimeout(L.uhr); weiter(L); };
    u.onstart = function () { L.sagte = true; };
    u.onend = dann; u.onerror = function (e) { if (satz !== u || liest !== L) return; if (/cancel|interrupt/.test(e.error || '')) { stopp(); return; } if (!L.sagte) stumm(L); else dann(); };
    // Geräte ohne Stimme melden manchmal gar nichts: nach 5 Sekunden Bescheid geben
    if (!L.sagte) L.uhr = setTimeout(function () { if (liest === L && !L.sagte && !syn.speaking) stumm(L); }, 5000);
    syn.speak(u);
  }
  function stumm(L) { var o = L.ort; stopp(); o.stumm = true; knoepfe(o); setTimeout(function () { o.stumm = false; knoepfe(o); }, 5000); }
  // nur scrollen, wenn der Block ganz ausserhalb liegt (am Handy steht das 3D-Bild oben fest)
  function zeigeBlock(e) {
    var r = e.getBoundingClientRect(), sc = e.closest('.rl-scroll,.ar-panel'), schmal = matchMedia('(max-width:820px)').matches, st = document.querySelector('.ar-stage'), oben = schmal ? (st ? st.getBoundingClientRect().bottom : 60) : sc ? sc.getBoundingClientRect().top : 0, unten = schmal ? innerHeight - 90 : sc ? sc.getBoundingClientRect().bottom : innerHeight;
    if (r.top >= oben && r.bottom <= unten) return; var d = r.top - oben - 12, ziel = schmal || !sc || sc.scrollHeight <= sc.clientHeight + 1 ? window : sc; if (r.top >= oben && r.height > unten - oben) return;
    ziel.scrollBy({ top: d, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  function inhalt(el) { var k = el.cloneNode(true); k.querySelectorAll('.ar-lies,.rl-why,.rl-foot').forEach(function (x) { x.remove(); }); var s = k.querySelector('.rl-steps [aria-current=step]'); return (s ? s.textContent : '') + '|' + k.textContent.replace(/[\d.,−-]+/g, '').slice(0, 1500); }
  var LIES_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>', STOPP_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10H7z"/></svg>';
  function knoepfe(ort) {
    if (!kann) return; var el = ort.el, d = el.querySelector('.ar-lies'), auf = spricht() && liest.ort === ort, nochmal = !auf && !!(liest && liest.ort === ort);
    var top = el.querySelector('.rl-top'), h = el.querySelector('h2');
    if (!top && !h) { if (d) d.remove(); return; }
    if (!d) {
      d = document.createElement('div'); d.className = 'ar-lies'; d.innerHTML = '<button type="button" class="ar-lies-t"></button><button type="button" class="ar-lies-b"></button>';
      if (top) top.appendChild(d); else { var kopf = h.parentNode === el ? h : h.parentNode; kopf.parentNode.insertBefore(d, kopf.nextSibling); d.classList.add('frei'); }
      d.querySelector('.ar-lies-b').addEventListener('click', function (e) { e.stopPropagation(); if (spricht() && liest.ort === ort) stopp(); else { start(); lesen(ort); } });
      d.querySelector('.ar-lies-t').addEventListener('click', function (e) { e.stopPropagation(); tempo = TEMPO[(TEMPO.indexOf(tempo) + 1) % TEMPO.length]; merke('ar-read-rate', tempo); if (liest && !liest.fertig) { var L = liest; satz = null; clearTimeout(L.uhr); syn.cancel(); L.i = Math.max(0, L.i - 1); weiter(L); } orte.forEach(knoepfe); });
    }
    var b = d.querySelector('.ar-lies-b'), t = d.querySelector('.ar-lies-t'), D = de(), txt = ort.stumm ? (D ? 'Keine Stimme gefunden' : 'No voice found') : auf ? 'Stop' : D ? (nochmal ? 'Nochmal' : 'Vorlesen') : nochmal ? 'Read again' : 'Read aloud';
    if (b.dataset.z !== txt) { b.dataset.z = txt; b.innerHTML = (auf ? STOPP_I : LIES_I) + '<span>' + txt + '</span>'; b.setAttribute('aria-pressed', auf ? 'true' : 'false'); }
    t.hidden = !auf; t.textContent = tempo + '×'; t.setAttribute('aria-label', (D ? 'Tempo ' : 'Reading speed ') + tempo);
  }
  function neu(ort) {
    knoepfe(ort); if (!liest || liest.ort !== ort) return;
    if (!ort.el.querySelector('.rl-top') && !ort.el.querySelector('h2')) { stopp(); return; }
    if (inhalt(ort.el) === liest.inhalt) return;
    // neuer Schritt: gleich weiterlesen, kurz warten, bis die Seite ihre Werte in den Text gesetzt hat
    clearTimeout(ort.uhr); var L = liest; satz = null; clearTimeout(L.uhr); syn.cancel(); ort.uhr = setTimeout(function () { if (liest === L) lesen(ort); }, 200);
  }
  function beobachte(el) {
    if (!el || orte.some(function (o) { return o.el === el; })) return; var ort = { el: el }; orte.push(ort);
    new MutationObserver(function () { neu(ort); }).observe(el, { childList: true }); knoepfe(ort);
  }

  // ---------------- Anschluss an die Seite ----------------
  var AB = /^(look|see|show|view|side|front|top|from|overview|whole|close-? ?up|behind|inside|outside|compare)\b/i;
  function klick(e) {
    start(); var b = e.target.closest && e.target.closest('button,label'); if (!b) return;
    if (b.closest('.rl-q')) { var warZu = b.disabled; setTimeout(function () {
      if (warZu) return; var ok = b.classList.contains('ok'); if (!ok && !b.classList.contains('bad')) return; spiele(ok ? 'right' : 'wrong');
      var why = b.closest('.rl-q').querySelector('.rl-why'); if (liest && why && !why.hidden) { var ort = liest.ort; lesen(ort, [{ e: why, t: textVon(why) }]); }
    }, 0); return; }
    if (!b.closest('.ar-panel,.ar-stage') || b.closest('.ar-views,.rl-foot,.rl-top,.rl-steps,.ar-lies,.ar-fk,.rl-li,.rl-cont')) return;
    var t = (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 60); if (AB.test(t) || /^(v|view|cam):/.test(b.dataset.go || '')) return;
    var w = wort(t); if (w && w !== 'alarm') spiele(w, 0.8);
  }
  function anschluss() {
    var act = document.querySelector('.ar-act');
    if (act) { knopf = document.createElement('button'); knopf.type = 'button'; knopf.className = 'ar-btn ar-ton'; act.insertBefore(knopf, act.firstChild); knopf.addEventListener('click', function (e) { e.stopPropagation(); schalte(!an); }); zeige(); }
    // der erste Tipp irgendwo auf der Seite startet den Ton (vorher erlaubt es der Browser nicht)
    document.addEventListener('click', klick, true); document.addEventListener('pointerup', start, true); document.addEventListener('keyup', start, true);
    var call = document.getElementById('call'), alt = '', gesagt = {};
    if (call) new MutationObserver(function () {
      var t = call.textContent.replace(/[\d.,]+/g, '').trim(); if (t === alt) return; alt = t; if (!t || !laeuft()) return;
      var w = wort(call.textContent) || (/\bred\b/.test(call.className) ? 'caution' : null), jetzt = Date.now();
      if (w && jetzt - (gesagt[t] || 0) > 20000) { gesagt[t] = jetzt; spiele(w, 0.8); }
    }).observe(call, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    ['les-view', 'lesText', 'doc', 'info', 'art'].forEach(function (i) { beobachte(document.getElementById(i)); });
    if (kann) { try { syn.getVoices(); syn.cancel(); } catch (e) {} }
    window.addEventListener('pagehide', function () { stopp(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && liest) stopp(); takt(); if (AC && an) { if (document.hidden) setTimeout(function () { if (document.hidden && AC) AC.suspend(); }, 900); else AC.resume(); } });
    setInterval(takt, 400);
  }
  anschluss();
  return { spiele: spiele, beobachte: beobachte, sprich: sprich, schalte: schalte, stopp: stopp, KULISSE: KULISSE, EREIGNIS: EREIGNIS, wort: wort,
    // für Tests: Kulisse oder Geräusch in einen OfflineAudioContext rechnen, Zustand, Blöcke eines Behälters
    probe: function (c, name) { rausch = rauschen(c); if (EREIGNIS[name]) { EREIGNIS[name](c, c.destination); return; } var p = name.split(':'), g = c.createGain(); g.gain.value = 0.55 * LAUT[p[0]]; g.connect(c.destination); var k = kasten(c, g); k.immer = function () {}; KULISSE[p[0]](k, +p[1] || 0); k.stufe(0.8); rausch = AC ? rauschen(AC) : null; },
    zustand: function () { return { an: an, ac: AC && AC.state, pegel: bett ? bett.g.gain.value : 0, laeuft: laeuft(), drehzahl: drehzahl(), liest: !!liest, orte: orte.length, fremd: fremde.map(function (F) { return F.offen; }) }; }, bloecke: bloecke };
})();
