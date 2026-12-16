/* ---------- UI ---------- */
function setLayer(k,on){if(!L[k])return;const ch=L[k].on!==on;L[k].on=on;L[k].g.visible=on;const cb=$('#ly-'+k);if(cb)cb.checked=on;save();if(ch&&sec.mode!=='off'&&(SCE[SCN].secLayers||[]).includes(k))drawSection();if(ch&&L[k].vol)VOL.dirty=true;}
/* the layer list shows the layers of the current scene */
function layerUI(){$('#layerlist').innerHTML=SCE[SCN].layers.map(([gname,items])=>`<h3 class="grp">${gname}</h3>`+items.map(([k,n,d,t,c])=>`<div class="row"><input type="checkbox" class="sw" id="ly-${k}" ${L[k].on?'checked':''}><label for="ly-${k}"><b><span class="dot" style="--c:${c}"></span>${n}</b><small>${d}</small></label>${t?`<button class="ib" data-t="${t}" aria-label="${EN?'Explanation':'Erklärung'}: ${n}">i</button>`:'<span></span>'}</div>`).join('')).join('');}
$('#layerlist').addEventListener('change',e=>{const k=e.target.id.slice(3);if(L[k])setLayer(k,e.target.checked);});
$('#layerlist').addEventListener('click',e=>{const b=e.target.closest('.ib');if(b)openTopic(b.dataset.t,true);});
$('#all-on').onclick=()=>SCE[SCN].keys.forEach(k=>setLayer(k,true));
$('#all-off').onclick=()=>SCE[SCN].keys.forEach(k=>setLayer(k,k==='labels'||(SCE[SCN].keep||['terrain']).includes(k)));
/* ---------- menu: tabs ---------- */
const TOUCH=window.matchMedia('(pointer:coarse)').matches;
const narrow=()=>window.matchMedia('(max-width:820px)').matches;
const TABS=['les','layers','view','info'],tabB=[...document.querySelectorAll('.tab')];
function setTab(id,user){if(id==='top'||id==='legend')id='info';if(!TABS.includes(id))id='les';
  tabB.forEach(t=>{const on=t.dataset.p===id;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;$('#p-'+t.dataset.p).hidden=!on;});
  document.body.classList.toggle('rl-tab',id==='les');
  if(user){tabSave=id;save();if(id==='les'&&LS.id&&owner!=='les')sceneOf(LS.l,LS.p);}}
tabB.forEach(t=>t.addEventListener('click',()=>setTab(t.dataset.p,true)));
$('.tabs').addEventListener('keydown',e=>{const i=tabB.indexOf(document.activeElement);if(i<0)return;let j=-1;
  if(e.key==='ArrowRight')j=(i+1)%tabB.length;else if(e.key==='ArrowLeft')j=(i+tabB.length-1)%tabB.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabB.length-1;
  if(j<0)return;e.preventDefault();tabB[j].focus();setTab(tabB[j].dataset.p,true);});
/* show the beginning of the current panel: on phones the menu lies under the sticky stage */
function panelTop(){if(narrow()){if(!bare&&window.scrollY>0)window.scrollTo({top:0,behavior:RM?'auto':'smooth'});}else{const p=$('#p-'+tabB.find(t=>t.getAttribute('aria-selected')==='true').dataset.p);if(p)p.scrollTop=0;}}
/* address: #lang,state with state = view id, t-topic or l-lesson.step */
let stateTok='over';
function hashSet(t){stateTok=t;try{history.replaceState(null,'','#'+LANG+','+t);}catch(_){}}
/* labels a lesson step points at */
function setHL(keys){for(const o of LBL){const h=keys.includes(o.key);if(h!==o.hl){o.hl=h;o.el.classList.toggle('hl',h);}}}
let owner='';/* who set the current scene: 'les' for a lesson step, 'top' for a topic, '' otherwise */
const tx=(v,N)=>typeof v==='function'?v(N):v;

/* ---------- topics ---------- */
/* topic groups of the app (TOPG in its topics), otherwise one group */
const TGR=(typeof TOPG!=='undefined'?TOPG:[[tt('Themen','Topics'),Object.keys(TOP)]]).map(([g,ks])=>[g,ks.filter(k=>TOP[k])]).filter(([,ks])=>ks.length);
$('#tiles').innerHTML=TGR.map(([g,ks])=>`<h3 class="grp">${g}</h3><div class="tgrid">${ks.map(k=>`<button class="tile" data-k="${k}" style="--c:${TOP[k].c}"><b>${TOP[k].s}</b><small>${TOP[k].d}</small></button>`).join('')}</div>`).join('');
$('#tiles').addEventListener('click',e=>{const b=e.target.closest('.tile');if(b)showTopic(b.dataset.k,true);});
let cur=null;
function calcHTML(){return `<div class="calc"><h3>${EN?'Foehn calculator':'Föhn-Rechner'}</h3><div class="cg">
<div><label for="f-t">${EN?'Temperature south (°C)':'Temperatur Süd (°C)'}</label><input id="f-t" type="number" step="0.5" value="${F.t}"></div>
<div><label for="f-td">${EN?'Dew point south (°C)':'Taupunkt Süd (°C)'}</label><input id="f-td" type="number" step="0.5" value="${F.td}"></div>
<div><label for="f-zs">${EN?'Elevation south (m)':'Höhe Süd (m)'}</label><input id="f-zs" type="number" step="50" value="${F.zs}"></div>
<div><label for="f-zc">${EN?'Ridge height (m)':'Kammhöhe (m)'}</label><input id="f-zc" type="number" step="100" value="${F.zc}"></div>
<div><label for="f-zl">${EN?'Elevation north (m)':'Höhe Nord (m)'}</label><input id="f-zl" type="number" step="50" value="${F.zl}"></div>
</div><dl class="prof" id="f-out"></dl><p class="note">${EN?'Dry adiabatic about 1 °C per 100 m, saturated adiabatic here 0.65 °C per 100 m, condensation level about 125 m × (T − Td). The values also appear in the model. Example: Locarno on the south side, Altdorf on the north side.':'Trockenadiabatisch rund 1 °C pro 100 m, feuchtadiabatisch hier 0,65 °C pro 100 m, Kondensationsniveau rund 125 m × (T − Td). Die Werte erscheinen auch im Modell. Beispiel: Locarno auf der Süd-, Altdorf auf der Nordseite.'}</p></div>`;}
function calcOut(){const o=$('#f-out');if(!o)return;const r=fcalc();
  const RL=EN?['Condensation level','above the ridge','Temperature there','Temperature at the ridge','Temperature on the north side','Dew point on the north side','Warmer than on the south side','Foehn effect from condensation']:['Kondensationsniveau','über dem Kamm','Temperatur dort','Temperatur am Kamm','Temperatur Nordseite','Taupunkt Nordseite','Wärmer als auf der Südseite','Föhneffekt durch Kondensation'];
  const rows=[[RL[0],r.cloud?`${Math.round(r.lcl)} m`:RL[1]],[RL[2],r.cloud?`${fmt(r.tl)} °C`:'–'],[RL[3],`${fmt(r.tc)} °C`],[RL[4],`${fmt(r.tn)} °C`],[RL[5],`≈ ${fmt(r.tdn)} °C`],[RL[6],`${r.tn-F.t>=0?'+':''}${fmt(r.tn-F.t)} °C`],[RL[7],`+${fmt(Math.max(0,r.eff))} °C`]];
  o.innerHTML=rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');const S=SCE[SCN];if(S.onCalc)S.onCalc();}
art.addEventListener('input',e=>{const id=e.target.id;if(!id.startsWith('f-'))return;const val=parseFloat(e.target.value);if(!isFinite(val))return;
  const key={'f-t':'t','f-td':'td','f-zs':'zs','f-zc':'zc','f-zl':'zl'}[id];if(!key)return;F[key]=key==='t'||key==='td'?clamp(val,-30,45):clamp(val,0,5000);
  if(F.td>F.t)F.td=F.t;calcOut();});
/* fly: also move the camera to the view of the topic (tile, link); without it only the text changes (click in the model) */
function showTopic(k,fly,instant){
  const T=TOP[k];if(!T)return;cur=k;const N=nums();
  if(fly){applyView(T.view,instant);(T.layers||[]).forEach(l=>setLayer(l,true));setHL([]);owner='top';hashSet('t-'+k);}
  const rel=LES.filter(l=>l.k===k||(l.also||[]).includes(k));
  let h=`<button class="back" id="t-back">‹ ${EN?'All topics':'Alle Themen'}</button><br><span class="tag" style="--c:${T.c}">${T.s}</span><h2>${T.t}</h2><p class="lead">${tx(T.lead,N)}</p><div class="btns"><button class="btn pri" id="show">${EN?'Show in the model':'Im Modell zeigen'}</button></div>`;
  if(T.calc)h+=calcHTML();
  if(T.scene&&SCE[T.scene]&&SCE[T.scene].tl){const Z=SCE[T.scene].tl;
    h+=`<h3>${Z.lbl||(EN?'Life cycle':'Lebenslauf')}</h3><p class="stgi">${Z.lbli||(EN?'Choose a stage, or play the timeline at the bottom of the model.':'Wähle ein Stadium oder spiele die Zeitleiste unten im Modell ab.')}</p><ol class="stg">${Z.stages.map((q,i)=>`<li><button data-tl="${q.t}" data-i="${i}"><b>${Z.when(q.t)} · ${q.h}</b><span>${q.d}</span></button></li>`).join('')}</ol>`;}
  for(const [hd,items] of T.sec)h+=`<h3>${hd}</h3><ul>${items.map(i=>`<li>${tx(i,N)}</li>`).join('')}</ul>`;
  if(rel.length)h+=`<div class="rel"><h3>${rel.length>1?(EN?'Lessons on this':'Lektionen dazu'):(EN?'Lesson on this':'Lektion dazu')}</h3>${rel.map(l=>`<button class="lnk" data-les="${l.id}"><span>${EN?'Lesson':'Lektion'} ${LES.indexOf(l)+1} · ${l.t}</span><span aria-hidden="true">›</span></button>`).join('')}</div>`;
  art.innerHTML=h;$('#top-list').hidden=true;art.hidden=false;
  $('#show').onclick=()=>showTopic(k,true);
  if(T.calc)calcOut();
  $('#legend-wrap').hidden=true;setTab('info');panelTop();cycUI();
}
function topList(){cur=null;art.hidden=true;art.innerHTML='';$('#top-list').hidden=false;$('#legend-wrap').hidden=false;panelTop();if(owner==='top')hashSet(curView);}
art.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='t-back')topList();else if(b.dataset.les)openLesson(b.dataset.les,0);
  else if(b.dataset.tl!=null){const T=TOP[cur];if(T&&T.scene&&SCN!==T.scene)showTopic(cur,true);tlPlay(false);tlSet(+b.dataset.tl);}});
/* click in the model, on a label or on i in the layer list: show the text, keep the camera */
function openTopic(k,user){if(user&&bare)setBare(false);showTopic(k,false);}

/* ---------- lessons ---------- */
const lesV=$('#les-view'),lesL=$('#les-list'),lbar=$('#lbar');
const LS={id:null,l:null,p:0,qi:0,ok:0,ans:[],ord:[]};/* p: step index; p equal to the number of steps: quiz or result */
const passed=id=>{const r=PROG[id];return !!(r&&r.n&&r.b/r.n>=0.75);};
/* Aussehen wie die Lektionen aller 3D-Modelle (gemeinsam/rahmen.css, «Schritt für Schritt», Dejan 13.12.2026):
   Liste mit Fortschritt und «Continue», in der Lektion Schrittbalken und «Back»/«Next» fest unten (am Handy anstelle der Reiter). */
const lesP=$('#p-les'),ICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function lesMode(on){lesP.classList.toggle('rl-on',on);lesV.classList.toggle('rl-host',on);document.body.classList.toggle('rl-open',on);}
function lesList(){
  const N=LES.length,n=LES.filter(l=>passed(l.id)).length,inP=l=>{const r=PROG[l.id];return !!(r&&!r.n&&r.p);};
  let h=`<div class="rl-sum">${EN?`${n} of ${N} lessons passed`:`${n} von ${N} Lektionen bestanden`}<span>${Math.round(n/N*100)} %</span></div><div class="rl-bar"><i style="width:${n/N*100}%"></i></div>`;
  const c=LES.find(l=>inP(l)&&!passed(l.id)),nx=c||LES.find(l=>!passed(l.id));
  if(nx){const i=LES.indexOf(nx),p=c?Math.min(PROG[c.id].p,c.st.length-1):0;
    h+=`<button type="button" class="rl-cont" data-id="${nx.id}"><span class="tx"><small>${c?(EN?'Continue':'Weiter'):n?(EN?'Next lesson':'Nächste Lektion'):(EN?'Start here':'Hier beginnen')}</small><b>${i+1} · ${nx.t}</b><em>${c?`${EN?'Step':'Schritt'} ${p+1} ${EN?'of':'von'} ${nx.st.length} · ${nx.st[p].h}`:nx.d}</em></span><span class="go">${c?(EN?'Continue':'Weiter'):(EN?'Start':'Los')} ›</span></button>`;}
  h+=LES.map((l,i)=>{const r=PROG[l.id]||{},ok=passed(l.id),cu=inP(l)&&!ok;
    const st=r.n?`<span class="st${ok?' ok':''}">${r.b}/${r.n}</span>`:cu?`<span class="st">${EN?'Step':'Schritt'} ${Math.min(r.p,l.st.length-1)+1}/${l.st.length}</span>`:'';
    return `<button type="button" class="rl-li${ok?' done':''}${cu?' cur':''}" data-id="${l.id}"><span class="n">${ok?ICK:i+1}</span><span class="tx"><b>${l.t}</b><small>${l.a} · ${l.min} ${EN?'min':'Min.'} · ${l.q.length} ${EN?'questions':'Fragen'}</small></span>${st}</button>`;}).join('');
  $('#les-cards').innerHTML=`<div class="rl">${h}</div>`;}
$('#les-cards').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)openLesson(b.dataset.id);});
function sceneOf(l,p,instant){const S=l.st[Math.min(p,l.st.length-1)];applyView(S.v||SCE[DEF].v0,instant,false,{on:S.on,off:S.off,ex:S.ex,sec:S.sec});if(SCE[SCN].tl){tlPlay(false);if(S.tl!=null)tlSet(S.tl);}setHL(S.look||[]);owner='les';}
function lesHead(l){const n=l.st.length;
  return `<div class="rl-top"><button type="button" class="rl-back" data-back="1">‹ ${EN?'All lessons':'Alle Lektionen'}</button><span>${EN?'Lesson':'Lektion'} ${LES.indexOf(l)+1} ${EN?'of':'von'} ${LES.length}</span></div><div class="rl-grp">${l.a}</div><h2 class="rl-t">${l.t}</h2>`+
   `<nav class="rl-steps" aria-label="${EN?'Steps':'Schritte'}">${l.st.map((S,j)=>`<button type="button" data-go="${j}" class="${j<LS.p?'done':''}" title="${S.h}" aria-label="${EN?'Step':'Schritt'} ${j+1}: ${S.h}"${j===LS.p?' aria-current="step"':''}><i></i>${j<LS.p?'✓ ':''}${j+1}</button>`).join('')}<button type="button" data-go="${n}" class="${LS.p>n?'done':''}"${LS.p>=n?' aria-current="step"':''}><i></i>${LS.p>n?'✓ ':''}Quiz</button></nav>`;}
function lesFoot(l,m,b){return `<div class="rl-foot">${l}<span class="mid">${m}</span>${b}</div>`;}
function lesFit(){const f=lesV.querySelector('.rl-foot');if(!f)return;f.classList.remove('tight');const m=f.querySelector('.mid');if(m&&m.scrollWidth>m.clientWidth+1)f.classList.add('tight');}
addEventListener('resize',()=>{if(LS.l)lesFit();});
function openLesson(id,p,instant){const l=LES.find(x=>x.id===id);if(!l)return false;
  LS.id=id;LS.l=l;lesL.hidden=true;lesV.hidden=false;lesMode(true);setTab('les');
  if(p==null){const r=PROG[id];p=r&&!r.n&&r.p?r.p:0;}
  if(p>=l.st.length)quizStart(instant);else step(p,instant);
  return true;}
function leaveLesson(){quizView(false);LS.id=null;LS.l=null;lesMode(false);lesV.hidden=true;lesV.innerHTML='';lesL.hidden=false;if(owner==='les'){setHL([]);owner='';hashSet(curView);}lesList();lbarUpd();panelTop();}
function step(p,instant){quizView(false);const l=LS.l,n=l.st.length;p=clamp(p,0,n-1);LS.p=p;const S=l.st[p];
  sceneOf(l,p,instant);const N=nums();
  let h='<div class="rl-scroll">'+lesHead(l)+'<div class="rl-body">';
  if(p===0)h+=`<div class="goals"><b>${EN?'Learning goals':'Lernziele'}</b><ul>${l.z.map(z=>`<li>${z}</li>`).join('')}</ul></div>`;
  h+=`<h3 class="sth">${S.h}</h3>`;
  (S.p||[]).forEach(x=>h+=`<p>${tx(x,N)}</p>`);
  if(S.li)h+=`<ul>${S.li.map(x=>`<li>${tx(x,N)}</li>`).join('')}</ul>`;
  if(S.m)h+=`<div class="rl-exam"><b>${EN?'Remember':'Merke'}</b>${tx(S.m,N)}</div>`;
  if(p===n-1){const ks=[l.k].concat(l.also||[]).filter(k=>k!=='uebersicht'||l.id==='modell');
    if(ks.length)h+=`<div class="rel"><h3>${EN?'More on this':'Mehr dazu'}</h3>${ks.map(k=>`<button class="lnk" data-t="${k}"><span>${EN?'Topic':'Thema'}: ${TOP[k].t}</span><span aria-hidden="true">›</span></button>`).join('')}</div>`;}
  h+='</div></div>'+lesFoot(`<button type="button" class="rl-btn" data-go="${p-1}"${p?'':' disabled'}>‹ ${EN?'Back':'Zurück'}</button>`,`${EN?'Step':'Schritt'} ${p+1} ${EN?'of':'von'} ${n}`,
    `<button type="button" class="rl-btn p" data-go="${p+1}">${p===n-1?(EN?'To the quiz ›':'Zum Quiz ›'):(EN?'Next ›':'Weiter ›')}</button>`);
  lesV.innerHTML=h;lesFit();
  const r=PROG[l.id]||(PROG[l.id]={});r.p=p;save();
  hashSet('l-'+l.id+'.'+(p+1));panelTop();lbarUpd();}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function quizStart(instant){const l=LS.l;LS.p=l.st.length;LS.qi=0;LS.ok=0;LS.ans=[];
  if(owner!=='les'||instant)sceneOf(l,l.st.length-1,instant);
  LS.ord=l.q.map(q=>shuffle(q.o.map((_,i)=>i)));quizQ();}
/* Quiz: on the phone the 3D picture gets smaller, so the question and all answers fit (Dejan 14.12.2026). */
function quizView(on){if(document.body.classList.contains('rl-quiz')===on)return;document.body.classList.toggle('rl-quiz',on);resize();}
function quizQ(){quizView(true);const l=LS.l,i=LS.qi,Q=l.q[i],N=nums(),n=l.q.length;
  lesV.innerHTML='<div class="rl-scroll">'+lesHead(l)+`<div class="rl-body"><div class="rl-q"><p>${tx(Q.q,N)}</p>`+
   `<div role="group" aria-label="${EN?'Answers':'Antworten'}">${LS.ord[i].map((oi,j)=>`<button type="button" data-o="${oi}"><span class="oc">${'ABCD'[j]}</span><span>${tx(Q.o[oi],N)}</span></button>`).join('')}</div>`+
   `<div class="rl-why" id="q-fb" aria-live="polite" hidden></div></div></div></div>`+
   lesFoot(`<button type="button" class="rl-btn" data-go="${l.st.length-1}">‹ ${EN?'Steps':'Schritte'}</button>`,`${EN?'Question':'Frage'} ${i+1} ${EN?'of':'von'} ${n}`,
    `<button type="button" class="rl-btn p" id="q-next" disabled>${i===n-1?(EN?'Result ›':'Ergebnis ›'):(EN?'Next question ›':'Nächste Frage ›')}</button>`);
  lesFit();hashSet('l-'+l.id+'.'+(l.st.length+1));panelTop();lbarUpd();}
function answer(oi){const Q=LS.l.q[LS.qi];if(LS.ans[LS.qi]!=null)return;LS.ans[LS.qi]=oi;const ok=oi===0;if(ok)LS.ok++;
  lesV.querySelectorAll('.rl-q button').forEach(b=>{const o=+b.dataset.o;b.disabled=true;if(o===0)b.classList.add('ok');else if(o===oi)b.classList.add('bad');});
  const fb=$('#q-fb');fb.hidden=false;fb.className='rl-why '+(ok?'ok':'bad');fb.innerHTML=`<b>${ok?(EN?'Correct.':'Richtig.'):(EN?'Not quite.':'Leider falsch.')}</b> ${tx(Q.e,nums())}`;
  const nb=$('#q-next');nb.disabled=false;nb.focus({preventScroll:true});
  if(narrow())fb.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'});}
function result(){quizView(true);const l=LS.l,n=l.q.length,k=LS.ok,pass=k/n>=0.75,r=PROG[l.id]||(PROG[l.id]={});
  r.b=Math.max(k,r.b||0);r.n=n;r.p=0;save();LS.p=l.st.length+1;
  const nx=LES[LES.indexOf(l)+1];
  lesV.innerHTML='<div class="rl-scroll">'+lesHead(l)+`<div class="rl-body"><h3 class="sth">${k} ${EN?'of':'von'} ${n} ${EN?'correct':'richtig'} (${Math.round(k/n*100)} %)</h3>`+
   `<p>${pass?`<span class="res ok">${EN?'Passed.':'Bestanden.'}</span> ${EN?'The exam requires 75 %.':'In der Prüfung braucht es 75 %.'}`:`<span class="res no">${EN?'Not passed yet.':'Noch nicht bestanden.'}</span> ${EN?'The exam requires 75 %. Go through the steps again and then try once more.':'In der Prüfung braucht es 75 %. Geh die Schritte nochmals durch und versuche es dann noch einmal.'}`}</p>`+
   (nx?`<p>${EN?'Next lesson':'Nächste Lektion'}: <b>${nx.t}</b></p>`:'')+'</div></div>'+
   lesFoot(`<button type="button" class="rl-btn" id="q-again">${EN?'Repeat quiz':'Quiz wiederholen'}</button>`,'',
    nx?`<button type="button" class="rl-btn p" data-les="${nx.id}">${EN?'Next lesson ›':'Nächste Lektion ›'}</button>`:`<button type="button" class="rl-btn p" data-back="1">${EN?'All lessons':'Alle Lektionen'} ✓</button>`);
  lesFit();panelTop();lbarUpd();}
lesV.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||!LS.l)return;
  if(b.dataset.back)leaveLesson();
  else if(b.dataset.go!=null){const g=+b.dataset.go;if(g>=LS.l.st.length)quizStart();else step(g);}
  else if(b.dataset.o!=null)answer(+b.dataset.o);
  else if(b.id==='q-next'){if(LS.qi<LS.l.q.length-1){LS.qi++;quizQ();}else result();}
  else if(b.id==='q-again')quizStart();
  else if(b.dataset.les)openLesson(b.dataset.les,0);
  else if(b.dataset.t)showTopic(b.dataset.t,true);});
/* bar on the stage while the menu is hidden */
function lbarUpd(){const on=!!(LS.l&&bare);lbar.hidden=!on;
  if(on){const l=LS.l,n=l.st.length,q=LS.p>=n;
    $('#lb-t').innerHTML=q?`${l.t} · Quiz`:`<b>${LS.p+1}/${n}</b> ${l.st[LS.p].h}`;
    $('#lb-t').title=EN?'Show the menu with the text':'Menü mit dem Text einblenden';
    $('#lb-prev').disabled=!q&&LS.p===0;$('#lb-next').disabled=q;
    $('#lb-next').setAttribute('aria-label',LS.p===n-1?(EN?'To the quiz':'Zum Quiz'):(EN?'Next step':'Nächster Schritt'));$('#lb-prev').setAttribute('aria-label',EN?'Previous step':'Vorheriger Schritt');}
  calcUIR();}
$('#lb-prev').onclick=()=>{if(!LS.l)return;if(LS.p>=LS.l.st.length)step(LS.l.st.length-1);else step(LS.p-1);};
$('#lb-next').onclick=()=>{if(!LS.l)return;if(LS.p<LS.l.st.length-1)step(LS.p+1);else{setBare(false);quizStart();}};
$('#lb-t').onclick=()=>setBare(false);
/* the title sits in the header above the stage: nothing reaches into the stage from the top except the hint */
function topInset(){return 8;}
/* --vtop: height of the views row above the stage bottom; the timeline and the lesson bar sit above it, also when it wraps */
function calcUIR(){const s=stage.getBoundingClientRect(),vr=$('#views').getBoundingClientRect();stage.style.setProperty('--vtop',(vr.height?Math.round(s.bottom-vr.top):6)+'px');UIR=[...document.querySelectorAll('.hint,#lbar,#views,#cyc,.metar')].map(el=>{const r=el.getBoundingClientRect();return r.width?[r.left-s.left,r.top-s.top,r.right-s.left,r.bottom-s.top]:null;}).filter(Boolean);}
new ResizeObserver(()=>calcUIR()).observe($('#views'));

/* ---------- display settings ---------- */
const exI=$('#ex');exI.value=Math.round(EX*100);
/* exaggeration = world units per km of height times km per world unit of the scene */
const exN=()=>EX*SCE[SCN].km,exT=()=>{const n=exN();return n<1.05?'1:1':n<9.5?fmt(n,1).replace(/[.,]0$/,''):String(Math.round(n));};
const exOut=()=>{const n=exN(),t=exT(),S=SCE[SCN],nm=S.nm||S.t;$('#ex-o').textContent=n<1.05?t:EN?t+'×':t+'-fach';
  $('#sub').innerHTML=n<1.05?(EN?`<span class="sl">${nm} · </span>heights to scale`:`<span class="sl">${nm} · </span>Höhe massstabsgetreu`):EN?`<span class="sl">${nm} · </span>heights exaggerated ${t}× · not to scale`:`<span class="sl">${nm} · </span>Höhe ${t}-fach überhöht · nicht massstabsgetreu`;};
function exRange(){const r=SCE[SCN].exr;exI.min=Math.round(r[0]*100);exI.max=Math.round(r[1]*100);exI.step=SCE[SCN].exStep||1;if(EX<r[0]||EX>r[1])setEX(clamp(EX,r[0],r[1]));exI.value=Math.round(EX*100);exOut();}
function setEX(x){const old=EX,r=SCE[SCN].exr;EX=clamp(x,r[0],r[1]);if(EX===old)return;world.scale.y=EX;controls.target.y*=EX/old;exI.value=Math.round(EX*100);exOut();save();VOL.ldirty=true;VOL.lt=performance.now()+200;}
exI.addEventListener('input',()=>setEX(exI.value/100));
function secOptions(){const S=SCE[SCN];$('#sec').innerHTML=`<option value="off">${EN?'No cross-section':'Kein Schnitt'}</option>`+(S.secs||[]).map(([m,t])=>`<option value="${m}">${t}</option>`).join('');$('#sec').closest('.ctl').hidden=!(S.secs||[]).length;$('#sec').value=sec.mode;}
$('#sec').addEventListener('change',e=>{const m=e.target.value;setSection(m,secAt(m));});
$('#secpos').addEventListener('input',e=>setSection(sec.mode,parseFloat(e.target.value)));
const animI=$('#anim');animI.checked=anim;
function setAnim(on){anim=on;animI.checked=on;for(const id in SCE)if(SCE[id].built&&SCE[id].onAnim)SCE[id].onAnim(on);save();}
animI.addEventListener('change',()=>setAnim(animI.checked));
const volI=$('#vol'),VOLTXT=$('#vol-n').textContent;
volI.addEventListener('change',()=>{volWant=volI.checked;if(VOL.ok){VOL.note='';$('#vol-n').textContent=VOLTXT;}setVol(volWant);save();});
$('#reset').onclick=()=>goView(SCE[SCN].v0);
/* views: a short row in the stage with the views of the current scene, all views of all scenes in the View tab */
const vqOf=s=>SCE[s].vq||Object.keys(VIEWS).filter(k=>VIEWS[k].s===s);
const vName=(k,short)=>{let t=VIEWS[k].t;if(short){t=t.replace(/ cross-section$/,'');t=t.replace(/^[^:]*: /,'');t=t.charAt(0).toUpperCase()+t.slice(1);}return t;};
function goView(k){applyView(k);setHL([]);owner='';hashSet(k);markView(k);}
function markView(k){document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k?'true':'false'));}
function viewsUI(){$('#views').innerHTML=vqOf(SCN).map(k=>`<button type="button" data-v="${k}" aria-pressed="${k===curView}">${vName(k,true)}</button>`).join('');
  $('#vlist').innerHTML=vqOf(SCN).concat(Object.keys(VIEWS).filter(k=>VIEWS[k].s===SCN&&!vqOf(SCN).includes(k))).map(k=>`<button type="button" class="btn" data-v="${k}" aria-pressed="${k===curView}">${vName(k,false)}</button>`).join('');}
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b&&VIEWS[b.dataset.v])goView(b.dataset.v);});

/* ---------- hide the menu (M), full screen (F) ---------- */
const menuB=$('#menubtn'),fsB=$('#fsbtn');
function setBare(on){bare=on;document.body.classList.toggle('bare',on);document.body.classList.toggle('ar-bare',on);menuB.setAttribute('aria-expanded',on?'false':'true');
  const t=EN?(on?'Show menu':'Hide menu'):(on?'Menü einblenden':'Menü ausblenden');menuB.querySelector('span').textContent=t;menuB.setAttribute('aria-label',t);
  menuB.title=(EN?(on?'Show the menu again':'Hide the menu, the model then fills the whole width'):(on?'Menü wieder einblenden':'Menü ausblenden, das Modell füllt dann die ganze Breite'))+(TOUCH?'':EN?' (key M)':' (Taste M)');
  if(on&&narrow())window.scrollTo({top:0,behavior:'auto'});save();lbarUpd();if(booted){resize();refit(false);}}
menuB.addEventListener('click',()=>setBare(!bare));
const FS_OK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),FSP=['M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6','M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6'];
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
function syncFs(){const on=!!fsEl();fsB.setAttribute('aria-pressed',on?'true':'false');fsB.querySelector('path').setAttribute('d',FSP[on?1:0]);
  const t=EN?(on?'Exit full screen':'Full screen'):(on?'Vollbild beenden':'Vollbild');fsB.setAttribute('aria-label',t);fsB.title=t+(TOUCH?'':EN?' (key F)':' (Taste F)');}
/* the frame around the page may refuse full screen: then the button disappears */
function toggleFs(){const no=()=>{fsB.hidden=true;calcUIR();};
  try{if(fsEl()){const q=(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(q&&q.then)q.then(syncFs,syncFs);return;}
    const el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;if(!rq)return no();
    const q=rq.call(el);if(q&&q.then)q.then(syncFs,no);}catch(err){no();}}
fsB.hidden=!FS_OK;if(FS_OK)syncFs();
fsB.addEventListener('click',toggleFs);
['fullscreenchange','webkitfullscreenchange'].forEach(t=>document.addEventListener(t,syncFs));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(bare&&!fsEl()&&!e.defaultPrevented)setBare(false);return;}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target;if(t&&(t.isContentEditable||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||(t.tagName==='INPUT'&&t.type!=='checkbox')||t.closest('[role=tablist]')))return;
  const k=(e.key||'').toLowerCase();
  const Z=SCE[SCN].tl;
  if(k===' '&&Z&&!e.repeat&&!(t&&t.closest('button,a,input,select'))){e.preventDefault();tlPlay(!TL.play);return;}
  if(Z&&!LS.l&&(k==='arrowright'||k==='arrowleft')&&!(t&&t.closest('input'))){e.preventDefault();tlPlay(false);const st=Z.stages,i=tlStage();tlSet(st[clamp(i+(k==='arrowright'?1:(TL.t>st[i].t+1e-6?0:-1)),0,st.length-1)].t);return;}
  if(k==='m'&&!e.repeat){e.preventDefault();setBare(!bare);}
  else if(k==='f'&&!e.repeat&&FS_OK&&!fsB.hidden){e.preventDefault();toggleFs();}
  else if(LS.l&&(k==='arrowright'||k==='arrowleft')){const n=LS.l.st.length;
    if(LS.p<n){e.preventDefault();if(k==='arrowright'){if(LS.p<n-1)step(LS.p+1);else quizStart();}else if(LS.p>0)step(LS.p-1);}}
  else if(LS.l&&LS.p>=LS.l.st.length&&/^[1-4a-d]$/.test(k)){const b=lesV.querySelectorAll('.rl-q button')[('1234'.indexOf(k)+1||'abcd'.indexOf(k)+1)-1];if(b&&!b.disabled){e.preventDefault();b.click();}}});
setBare(bare);
/* language switch: remember the choice, keep the state in the address and reload, so every text is built in the new language */
function setLang(l){if(l===LANG)return;lgSave=l;save();try{history.replaceState(null,'','#'+l+','+stateTok);}catch(_){}
  const ld=document.createElement('div');ld.className='load';ld.textContent=l==='en'?'Loading 3D model …':'3D-Modell wird geladen …';stage.appendChild(ld);setTimeout(()=>location.reload(),40);}
document.querySelectorAll('.langsw button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.l===LANG?'true':'false');b.addEventListener('click',()=>setLang(b.dataset.l));});
if($('#isa tbody'))$('#isa tbody').innerHTML=[0,50,100,150,180,240,300,340,390,450].map(f=>{const m=f*30.48;return `<tr><td>${f?'FL'+String(f).padStart(3,'0'):'MSL'}</td><td class="n">${Math.round(m).toLocaleString(EN?'en-GB':'de-CH')} m</td><td class="n">${Math.round(isaP(m))} hPa</td><td class="n">${fmt(isaT(m))} °C</td></tr>`;}).join('');


/* ---------- picking ---------- */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();ray.layers.enableAll();
const isVis=o=>{while(o){if(!o.visible)return false;o=o.parent;}return true;};
function hit(cx,cy){
  const r=cv.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);ray.setFromCamera(ndc,camera);
  const hs=ray.intersectObjects(pick.filter(isVis),false);let sh=null;
  for(const h of hs){if(clipOut(h.point)||Math.abs(h.point.x)>XW+0.02||Math.abs(h.point.z)>ZW+0.02)continue;if(h.object.userData.sheet){if(!sh)sh=h.object.userData.topic;continue;}return h.object.userData.topic;}
  return sh;
}
let down=null,hoverXY=null,hoverAt=0;
cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now()};fl=null;tip.hidden=true;});
cv.addEventListener('pointerup',e=>{if(!down)return;const mv=Math.hypot(e.clientX-down.x,e.clientY-down.y),dt=performance.now()-down.t;down=null;if(mv<6&&dt<600){const k=hit(e.clientX,e.clientY);if(k)openTopic(k,true);}});
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons){hoverXY=null;tip.hidden=true;return;}hoverXY=[e.clientX,e.clientY];});
cv.addEventListener('pointerleave',()=>{hoverXY=null;tip.hidden=true;});
function doHover(){const k=hit(hoverXY[0],hoverXY[1]);if(!k){tip.hidden=true;cv.style.cursor='';return;}
  const r=stage.getBoundingClientRect();tip.innerHTML=`<b>${TOP[k].t}</b>${EN?'Click for the explanation':'Klicken für die Erklärung'}`;tip.hidden=false;cv.style.cursor='pointer';
  const x=clamp(hoverXY[0]-r.left+14,4,r.width-tip.offsetWidth-4),y=clamp(hoverXY[1]-r.top+16,4,r.height-tip.offsetHeight-4);tip.style.transform=`translate(${x}px,${y}px)`;}

/* ---------- loop ---------- */
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();
  const s=stage.getBoundingClientRect();stage.classList.toggle('compact',w<860);stage.classList.toggle('tiny',w<700);
  calcUIR();vResize();}
let rsT=0;const ro=new ResizeObserver(()=>{resize();if(booted){clearTimeout(rsT);rsT=setTimeout(()=>refit(true),120);}});ro.observe(stage);resize();
let last=performance.now();
function frame(now){
  const raw=now-last,dt=clamp(raw/1000,0,0.05);last=now;
  if(fl)stepFly(now);
  controls.update();
  if(anim)WAT.t.value=(WAT.t.value+dt)%1e4;
  tlFrame(dt);const SC=SCE[SCN];if(SC.frame)SC.frame(dt,now);
  if(anim){for(const s of SYS){const Ls=L[s.layer];if(Ls.on&&(Ls.s===SCN||Ls.s==='*'))s.update(dt);}}
  if(hoverXY&&!fl&&now-hoverAt>120){hoverAt=now;doHover();}
  updLabels();
  renderAll(now);vPerf(raw);
  requestAnimationFrame(frame);
}
setScene(DEF);assignLayers();setVol(volWant);
/*TEST*/
scnUI();secOptions();exRange();cycUI();
lesList();
/* the other weather models, as tiles under the topics; the link keeps the language */
{const A=(APP.apps||[]).filter(a=>a.id!==APP.id);if(A.length)$('#apps').innerHTML=`<h3 class="grp">${EN?'More weather models':'Weitere Wettermodelle'}</h3><div class="tgrid">${A.map(a=>`<a class="tile" href="../${a.id}/${EN?'':'#de'}" style="--c:${a.c}"><b>${EN?a.n[1]:a.n[0]}</b><small>${EN?a.d[1]:a.d[0]}</small></a>`).join('')}</div>`;}
/* old links to parts that now have their own app (APP.moved: view prefix, lesson or topic -> app) */
{const M=APP.moved||{},tk=location.hash.slice(1).split(',').filter(Boolean);
  for(const t of tk){if(t==='de'||t==='en'||VIEWS[t]||TOP[t.slice(2)]||LES.some(l=>t.startsWith('l-'+l.id+'.')))continue;const b=t.replace(/^[lt]-/,'').replace(/\..*$/,'').split('-')[0];
    if(M[b]){location.replace('../'+M[b]+'/'+location.hash);return;}}}
{const tk=location.hash.slice(1).split(','),lt=tk.find(t=>/^l-[\w]+\.\d+$/.test(t)),tt=tk.find(t=>/^t-\w+$/.test(t)&&TOP[t.slice(2)]),vt=tk.find(t=>VIEWS[t]);
  let ok=false;if(lt){const m=lt.match(/^l-(\w+)\.(\d+)$/);ok=openLesson(m[1],+m[2]-1,true);}
  if(!ok&&tt){showTopic(tt.slice(2),true,true);ok=true;}
  if(!ok){applyView(vt||SCE[DEF].v0,true,!vt);if(vt)hashSet(vt);setTab(tabSave);markView(vt||SCE[DEF].v0);}}
booted=true;
/* the web fonts change the width of the title: place it again once they are loaded */
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{const a=topInset();calcUIR();if(Math.abs(topInset()-a)>4)refit(true);});
$('#load').remove();
requestAnimationFrame(frame);
}

if(typeof THREE!=='undefined'&&THREE.OrbitControls){try{init();}catch(e){console.error(e);const l=$('#load');if(l)l.textContent=(EN?'The 3D model could not be started: ':'Das 3D-Modell konnte nicht gestartet werden: ')+e.message;}}
else{const l=$('#load');if(l)l.textContent=EN?'The 3D library could not be loaded. Please reload the page.':'Die 3D-Bibliothek konnte nicht geladen werden. Bitte Seite neu laden.';}
}
