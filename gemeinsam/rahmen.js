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
    // Schilder, die unter die Knöpfe oben rechts rutschen, ausblenden (Bug-Check 25.12.2026); nur durchsichtig, damit das Mass gleich bleibt
    if (box && FK.el) {
      var fr = FK.el.getBoundingClientRect();
      ls.forEach(function (l) {
        var r = l.getBoundingClientRect(), u = r.width > 0 && r.right > fr.left - 2 && r.left < fr.right + 2 && r.bottom > fr.top - 2 && r.top < fr.bottom + 2;
        if (u !== l.hasAttribute('data-ar-u')) l.toggleAttribute('data-ar-u', u);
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
    if (window.ArLesen) window.ArLesen.beobachte(host);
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
      if (!ev.length || !sl || !tb || tb.hidden || !tb.offsetWidth || !sl.offsetWidth) return;
      var min = +sl.min || 0, max = +sl.max || 0; if (max <= min) return;
      var rs = sl.getBoundingClientRect(), rb = tb.getBoundingClientRect(), th = 8, rows = [];
      ev.forEach(function (e) {
        if (!(e[0] >= min && e[0] <= max)) return;   // auch NaN: Knöpfe wie «t:first»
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

// ==== Vorlesen (Dejan, 24.12.2026: «die Funktion zum Vorlesen» in allen Apps, ohne Ton) ====
// Läuft auf jeder Seite von selbst. Die Wetter-Apps haben kein Rahmen-Objekt und setzen nur diesen Teil ein (gemeinsam/wetter/build.js schneidet ab der Zeile «==== Vorlesen»).
// Knopf «Read aloud» in jedem Lektionsschritt und bei den Erklärungen der Flugzeugseiten, mit der Stimme des Geräts (speechSynthesis). Einmal an, liest es nach «Next» gleich weiter, bis man «Stop» drückt.
//   ArLesen.beobachte(el) gibt einem Behälter den Knopf, ArLesen.sprich(text) macht aus Einheiten und Abkürzungen gesprochene Wörter.
window.ArLesen = (function () {
  var de = function () { return /^de/.test(document.documentElement.lang); };
  function lies(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function merke(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var syn = window.speechSynthesis, kann = !!(syn && window.SpeechSynthesisUtterance), TEMPO = [1, 1.2, 1.4, 0.8], tempo = TEMPO.indexOf(+lies('ar-read-rate')) >= 0 ? +lies('ar-read-rate') : 1, orte = [], satz = null, liest = null;
  function spricht() { return !!(liest && !liest.fertig); }
  var ZAHL = { ft: ['foot', 'feet'], kt: ['knot', 'knots'], KT: ['knot', 'knots'], kts: ['knot', 'knots'], NM: ['nautical mile', 'nautical miles'], km: ['kilometre', 'kilometres'], m: ['metre', 'metres'], cm: ['centimetre', 'centimetres'], mm: ['millimetre', 'millimetres'], kg: ['kilogram', 'kilograms'], t: ['tonne', 'tonnes'], lb: ['pound', 'pounds'], hPa: ['hectopascal', 'hectopascals'], min: ['minute', 'minutes'], h: ['hour', 'hours'], s: ['second', 'seconds'], psi: ['P S I', 'P S I'], bar: ['bar', 'bar'], kN: ['kilonewton', 'kilonewtons'], kW: ['kilowatt', 'kilowatts'], MW: ['megawatt', 'megawatts'], kVA: ['K V A', 'K V A'], V: ['volt', 'volts'], Hz: ['hertz', 'hertz'], kHz: ['kilohertz', 'kilohertz'], MHz: ['megahertz', 'megahertz'], GHz: ['gigahertz', 'gigahertz'], dB: ['decibel', 'decibels'], ms: ['millisecond', 'milliseconds'], 'µs': ['microsecond', 'microseconds'], 'µm': ['micrometre', 'micrometres'], Wh: ['watt-hour', 'watt-hours'], kWh: ['kilowatt-hour', 'kilowatt-hours'], mAh: ['milliampere-hour', 'milliampere-hours'], Ah: ['ampere-hour', 'ampere-hours'], rpm: ['R P M', 'R P M'], mSv: ['millisievert', 'millisieverts'], 'µSv': ['microsievert', 'microsieverts'], Nm: ['newton metre', 'newton metres'], l: ['litre', 'litres'], L: ['litre', 'litres'] };
  var EINHEIT = Object.keys(ZAHL).sort(function (a, b) { return b.length - a.length; }).join('|');
  var BUCHST = ' TAS CAS IAS EAS ILS IRS IRU INS APU MEL EDTO AOC AOA EPR EGT ITT IMC VMC UTC OFP IFR VFR ADF NDB VOR DME RMI HSI CDI RA TA DA DH MDA MDH SID ATS AIS AIP ATIS AFM POH CP PNR ETP ISO MTOM CG AC DC RVR LVP GPU PIO IDG CSD FMA FMS AIC ASI VSI OAT TAT SAT OEI AEO ';
  var PISTE = { L: ' left', R: ' right', C: ' centre', '': '' };
  function sprich(t) {
    t = String(t).replace(/[\u00a0\u2009\u202f]/g, ' ').replace(/[‐‑]/g, '-').replace(/\s+/g, ' ').trim();
    t = t.replace(/(\d)[ ’'](?=\d{3}(?!\d))/g, '$1').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/₀/g, '0').replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3');
    t = t.replace(/(\d) ?([⁻]?)([⁴⁵⁶⁷⁸⁹])/g, function (_, z, m, h) { return z + ' to the power of ' + (m ? 'minus ' : '') + '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(h); }).replace(/⅓/g, 'a third').replace(/⅔/g, 'two thirds').replace(/η/g, ' eta ');
    t = t.replace(/\bFL ?(\d{2,3})\b/g, function (_, d) { return 'flight level ' + d.split('').join(' '); });
    // Pistennummern, Ziffer für Ziffer: «09/27» (Gegenrichtung = 18 Unterschied), «runway 28», «runways 14, 28 and 16», «06L», «27R». «14C» nur, wenn es um Pisten geht (sonst Sitz, Zone …). Türen: «door 1L»
    t = t.replace(/\b(\d\d)([LRC]?)\/(\d\d)([LRC]?)(?![\d/])/g, function (alles, a, x, b, y) { return +a && +b && Math.abs(a - b) === 18 && Math.max(a, b) <= 36 ? a.split('').join(' ') + PISTE[x] + ', ' + b.split('').join(' ') + PISTE[y] : alles; });
    var zf = function (d, s) { return d.split('').join(' ') + PISTE[s || '']; }, piste = /\b(runways?|rwys?|parallels?)\b/i.test(t);
    t = t.replace(new RegExp('\\b(runway|rwy)(s?) ((?:0?[1-9]|[12]\\d|3[0-6])[LRC]?(?:(?:, | and | or |, and |\\/)(?:0[1-9]|[12]\\d|3[0-6])[LRC]?(?!\\d|\\.\\d))*)(?![A-Za-z\\d]|[.,]\\d| ?(?:' + EINHEIT + '|%|°)(?![A-Za-z]))', 'gi'), function (_, r, mz, l) { return 'runway' + mz.toLowerCase() + ' ' + l.replace(/(\d\d?)([LRC]?)/gi, function (_, d, s) { return zf(d, s.toUpperCase()); }).replace(/\//g, ', '); });
    t = t.replace(/(^|[\s(,/])(0[1-9]|[12]\d|3[0-6])([LRC])(?![A-Za-z\d-])/g, function (alles, v, d, s, pos, ganz) { return s === 'C' && (/\b(seat|row|zone|passenger|in) ?$/i.test(ganz.slice(0, pos)) || !(piste || (alles === ganz && /runway/i.test(document.title)) || new RegExp('\\b' + d + '[LR]\\b').test(ganz) || new RegExp('\\b' + zf(d) + ' (left|right)').test(ganz))) ? alles : (v === '/' ? ', ' : v) + zf(d, s); });
    if (/\b(doors?|stairs|catering)\b/i.test(t)) t = t.replace(/(^|[\s(,/])([1-5])([LR])\b/g, function (_, v, d, s) { return (v === '/' ? ', ' : v) + d + PISTE[s]; });
    t = t.replace(/\b(\d{3})\.(\d{1,3}) ?MHz/g, '$1 decimal $2 megahertz');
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
  function stopp() { var l = liest; liest = null; satz = null; if (l) { clearTimeout(l.uhr); if (l.mark) l.mark.classList.remove('ar-liest'); } if (kann) syn.cancel(); orte.forEach(knoepfe); }
  function lesen(ort, nur) {
    var war = !!liest; if (liest) { clearTimeout(liest.uhr); if (liest.mark) liest.mark.classList.remove('ar-liest'); }
    var bl = nur || bloecke(ort.el), teile = []; if (!bl.length) { if (war) stopp(); return; }
    bl.forEach(function (b) { saetze(de() ? b.t : sprich(b.t)).forEach(function (s) { teile.push([b.e, s]); }); });
    var L = liest = { ort: ort, i: 0, mark: null, teile: teile, inhalt: inhalt(ort.el), sagte: false };
    if (syn.speaking || syn.pending) syn.cancel();
    orte.forEach(knoepfe); weiter(L);
  }
  function weiter(L) {
    if (liest !== L) return;
    if (L.mark) L.mark.classList.remove('ar-liest');
    if (L.i >= L.teile.length) { L.mark = null; L.fertig = true; satz = null; knoepfe(L.ort); return; }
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
      d.querySelector('.ar-lies-b').addEventListener('click', function (e) { e.stopPropagation(); if (spricht() && liest.ort === ort) stopp(); else lesen(ort); });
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
  // nach einer Antwort die Erklärung lesen, wenn gerade vorgelesen wird
  function klick(e) {
    var b = e.target.closest && e.target.closest('.rl-q button'); if (!b || b.disabled) return;
    setTimeout(function () {
      if (!b.classList.contains('ok') && !b.classList.contains('bad')) return;
      var why = b.closest('.rl-q').querySelector('.rl-why'); if (liest && why && !why.hidden) lesen(liest.ort, [{ e: why, t: textVon(why) }]);
    }, 0);
  }
  function anschluss() {
    document.addEventListener('click', klick, true);
    ['les-view', 'lesText', 'doc', 'info', 'art'].forEach(function (i) { beobachte(document.getElementById(i)); });
    if (kann) { try { syn.getVoices(); syn.cancel(); } catch (e) {} }
    window.addEventListener('pagehide', function () { stopp(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && liest) stopp(); });
  }
  anschluss();
  return { beobachte: beobachte, sprich: sprich, stopp: stopp, bloecke: bloecke, zustand: function () { return { liest: !!liest, spricht: spricht(), orte: orte.length }; } };
})();
