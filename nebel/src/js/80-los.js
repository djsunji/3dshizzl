// Los: Menü, Lektionen, erste Lage, Bildschleife.
buildLessons();
Rahmen.init({ onTab: n => { if (n === 'fog' && S.mode === 'app') setMode('day'); syncUi(); panels(); changed(); }, onLayout: resize });
setH(S.h); resize(); go('over', true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
