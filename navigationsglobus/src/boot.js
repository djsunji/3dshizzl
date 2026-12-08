// ---------- start ----------
function start(data) {
  let stored = null, sq = null;
  try { stored = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { stored = null; }
  try { sq = JSON.parse(localStorage.getItem(QKEY) || 'null'); } catch (e) { sq = null; }
  restore(data && data.S ? data.S : stored); quizRestore(data && data.Q ? data.Q : sq);
  if (data && data.view && isFinite(data.view.lon) && isFinite(data.view.lat) && isFinite(data.view.zoom)) Object.assign(view, { lon: +data.view.lon, lat: clamp(+data.view.lat, -90, 90), zoom: clamp(+data.view.zoom, .45, 7) });
  applyLook(); applySolo(); applyOpen(); readColours(); initGL(); if (S.real) loadEarth(); applyReal();
  $('snap').checked = S.snap; $('kca').checked = S.ca; $('kcone').checked = S.cone; $('kcaps').checked = S.caps;
  $('wmmdate').textContent = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  if (S.mode === 'quiz') quizEnter(); else quizMark();
  fields(); timeFields(); render();
  const figObs = new ResizeObserver(resize); figObs.observe(fig);
  resize(); if (!(data && data.view)) { if (S.mode === 'quiz') quizFrame(0); else frame(0); }
  const themeObs = new MutationObserver(() => { applyLook(); readColours(); redraw(); }); themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
  darkMQ.addEventListener('change', () => { applyLook(); readColours(); redraw(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); redraw(); });   // legend and bar change width with the web font
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ S: snapshot(), view: { ...view }, Q: quizSnap() }));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data ? hot.data : {});
