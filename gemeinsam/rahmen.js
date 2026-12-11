// Gemeinsamer Rahmen «A · Panel rechts»: Reiter, «Hide menu» (M), «Full screen» (F, Vollbild des Browsers; der Knopf fehlt, wo der Browser es nicht erlaubt).
// Rahmen.init({ onTab(name), onLayout() }) einmal aufrufen; Rahmen.show('lessons') wählt einen Reiter.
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
    });
    var first = document.querySelector('.ar-tab[aria-selected=true]') || document.querySelector('.ar-tab:not([hidden])');
    if (first) show(first.dataset.tab);
  }
  return { init: init, show: show, setMenu: setMenu, setFull: setFull };
})();
