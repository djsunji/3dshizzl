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
