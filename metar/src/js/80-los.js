// Los: Menü, Lektionen, erster Bericht, Bildschleife.
const TAB_SRC = {
  metar: () => { if (S.src !== 'metar') showMetar(S.metar || $('#mIn').value); },
  taf: () => { if (S.src !== 'taf') showTaf($('#tIn').value); },
  practice: () => { if (!QZ.q) newQuestion(); else if (S.src !== 'quiz') { S.src = 'quiz'; applyWeather(MET.parseMetar(QZ.q.code).W); syncUi(); } },
};
$('#mIn').value = EX_METAR[0].c; $('#tIn').value = EX_TAF[0].c; TAFP = MET.parseTaf(EX_TAF[0].c);
$$('#qSeg [data-q]').forEach(x => x.setAttribute('aria-pressed', x.dataset.q === QZ.mode));
buildLessons();
Rahmen.init({ onTab: n => { if (TAB_SRC[n]) TAB_SRC[n](); syncUi(); changed(); }, onLayout: resize });
showMetar(EX_METAR[0].c); resize(); go('over', true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
