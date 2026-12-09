/* Ebenen-Panel: die Beschreibungen folgen der gewählten Kategorie und Bauart */
function DESC(){const K=RC(),c=st.cat;
 return Object.assign({},ALS[ALSK()].d,{
  m_cl:'Strich 30 m, Lücke 20 m, '+(K.P?'0,9 m breit (CAT II/III)':'0,45 m breit (CAT I und Nicht-Präzision)'),
  l_cl:K.cl===15?'Unterflurfeuer alle 15 m: ab 900 m vor dem Ende rot/weiss, letzte 300 m rot':K.cl?'Alle 30 m; bei CAT I empfohlen, weil die Randfeuer über 50 m auseinander liegen':c==='cat1'?'Bei CAT I nur empfohlen, vor allem wenn die Randfeuer über 50 m auseinander liegen (60-m-Piste)':'Bei Nicht-Präzisionsanflug nicht vorgesehen',
  l_tdz:K.tdz?`Unterflur, Barretten à 3 Feuer alle ${K.tdz} m von 60 bis 900 m, nur Piste 09`:'Erst ab CAT II vorgeschrieben',
  l_wing:K.wing?'Überflur, grün, je 5 Feuer neben beiden Schwellen':'Bei Nicht-Präzisionsanflug nur bei versetzter Schwelle',
  a_rlls:st.rlls?'5 Gruppen à 3 Blitzfeuer alle 1300 m führen auf gekrümmtem Weg zur Anflugbefeuerung':'Nur wo ein bestimmter Anflugweg nötig ist (Gelände, Lärm); oben zuschalten',
  t_surf:`Gelbe Mittellinie, Rollhalt Muster A bei ${K.hold} m`,
  t_cl:K.tcl?'Unterflur, grün; vom Abrollpunkt bis zum Rollhalt grün/gelb':'Erst unter 350 m Pistensichtweite vorgeschrieben (CAT II/III)',
  t_stop:K.stop?'Rot: Unterflur alle 3 m, dazu je ein Überflurfeuer seitlich':'Erst unter 550 m Pistensichtweite vorgeschrieben (CAT II/III)',
  t_sign:`Pflichtschild ${K.sign.replace(/\s+/g,' ')}, Standortschild A`,
  w_loc:'90 Hz links, 150 Hz rechts der Kurslinie (im Anflug gesehen); Kurssektor ±1,8°, an der Schwelle 210 m breit. Nah an der Antenne echte Wellen (2,74 m)',
  n_gs:c==='npa'?'Bei Nicht-Präzisionsanflug kein Gleitweg: nur Localizer (LOC-Anflug)':`Null-Referenz-Antenne 120 m neben der Achse: unten ${f1(GSH1)} m Träger und Seitenbänder, oben ${f1(GSH2)} m nur Seitenbänder; 332,60 MHz, DME 32X`,
  w_gs:c==='npa'?'Kein Gleitweg bei Nicht-Präzisionsanflug':'90 Hz über, 150 Hz unter dem Gleitweg; kein Signal bei 6° und 12°, falsche Gleitwege bei 9° (Anzeige verkehrt) und 15°. Nah am Mast echte Wellen (0,90 m) mit Bodenspiegelung',
  n_ilsp:c==='npa'?'Nur bei Präzisionsanflug':c==='cat1'?'Punkte A, B, C und T; Führung bis 200 ft. Entscheidungshöhe 200 ft, RVR ab 550 m':c==='cat2'?'Punkte A, B, C und T; Führung bis 50 ft. Entscheidungshöhe 100 ft, RVR ab 300 m':'Punkte A bis E: Führung bis auf die Piste und entlang. Entscheidungshöhe unter 100 ft oder keine, RVR unter 300 m',
  n_crit:(c==='cat3'?'LOC 2750 m × ±90 m':c==='cat2'?'LOC 1220 m × ±90 m':'LOC 600 m × ±60 m')+(c==='npa'?'':c==='cat1'?', GS 915 × 60 m':', GS 975 × 90 m')+'; bei Anflügen mit schlechter Sicht frei zu halten (Beispiel B747 nach ICAO Annex 10)'})}
/* Menü: Gruppen zum Aufklappen, je mit Schalter; Erklärungen nur auf Wunsch; Schnellwahl */
let OPEN=new Set(['Pistenbefeuerung','Anflugbefeuerung']);
try{const o=JSON.parse(localStorage.getItem('rwy3d-open')||'null');if(Array.isArray(o))OPEN=new Set(o)}catch(e){}
const PRE={std:id=>DEF[id],light:id=>KIND[id]==='l',mark:id=>KIND[id]==='m',none:()=>false};
/* Gruppe einschalten: ihre Grundeinstellung; bei der Funknavigation alle Anlagen, LOC- und GS-Signal (VOR- und NDB-Signal einzeln) */
const GON=id=>DEF[id]||(KIND[id]==='r'&&id!=='w_vor'&&id!=='w_ndb');
function renderPanel(){const D=DESC();
 $('#layers').innerHTML=MENU.map(gi=>{const [gn,ls,sub]=GROUPS[gi],op=OPEN.has(gn);
  return `<section class="lg${op?' open':''}" data-gi="${gi}"><div class="gh"><button type="button" class="gx" aria-expanded="${op}" aria-controls="gl${gi}"><span>${gn}${sub?` <small>${sub}</small>`:''}</span><span class="gd" aria-hidden="true">${ls.map(l=>`<i data-d="${l[0]}" style="--c:${l[3]}"></i>`).join('')}</span></button>`+
   `<input type="checkbox" class="sw" data-g="${gi}" aria-label="${gn} ein oder aus"></div><div class="gl" id="gl${gi}">`+
   ls.map(([id,n,d,c,,v])=>`<label class="row" data-id="${id}"><span class="dot" style="--c:${c}"></span><span class="nm"><b>${n}</b><small id="d-${id}">${D[id]||d}</small></span><span class="cn"><em id="n-${id}"></em>${v?`<button type="button" class="goto" data-go="${v}">Ansehen</button>`:''}</span><input type="checkbox" class="sw" data-id="${id}"></label>`).join('')+'</div></section>'}).join('');
 ALL.forEach(([id])=>syncRow(id));syncGroups()}
function refreshCounts(){let tot=0;const D=DESC();
 for(const [id,,d,,kind] of ALL){const el=document.getElementById('n-'+id);if(!el)continue;const n=CNT[id]||0,ds=document.getElementById('d-'+id);if(ds)ds.textContent=D[id]||d;
  el.closest('.row').classList.toggle('na',(kind==='l'&&!n)||(st.cat==='npa'&&(id==='n_gs'||id==='w_gs'||id==='n_ilsp')));
  if(kind==='l'){el.textContent=n?fmt(n)+' '+(UNIT[id]||'Feuer'):'keine';tot+=n}else el.textContent=id==='n_veg'&&VEGN?fmt(VEGN)+' '+UNIT[id]:''}
 $('#total').textContent=`${fmt(tot)} Leuchten`}
function syncRow(id){const v=st.vis[id],r=document.querySelector(`.row[data-id="${id}"]`);if(r){r.classList.toggle('off',!v);r.querySelector('.sw').checked=v}
 const d=document.querySelector(`.gd i[data-d="${id}"]`);if(d)d.classList.toggle('off',!v)}
/* Gruppenschalter: an, sobald eine Ebene der Gruppe an ist; dazu die passende Schnellwahl markieren */
function syncGroups(){for(const gi of MENU){const s=document.querySelector(`.sw[data-g="${gi}"]`);if(s)s.checked=GROUPS[gi][1].some(l=>st.vis[l[0]])}
 document.querySelectorAll('.pre .btn').forEach(b=>{const p=b.dataset.p,on=ALL.every(([id])=>(id==='n_veg'&&(p==='light'||p==='mark'))||st.vis[id]===PRE[p](id));b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
let sgq=0;
function setVis(id,v){st.vis[id]=v;if(G[id])G[id].visible=v;if(id==='n_veg')UMAC.value=v?1:0;syncRow(id);if(!sgq){sgq=1;Promise.resolve().then(()=>{sgq=0;syncGroups()})}}
function save(){try{localStorage.setItem('rwy3d-vis5',JSON.stringify(st.vis))}catch(e){}}
function setReal(v){st.real=v;UREAL.value=v?1:0;if(root)root.traverse(o=>{if(o.isPoints&&o.userData.d27)o.visible=v});$('#real').checked=v;try{localStorage.setItem('rwy3d-real',v?'1':'0')}catch(e){}}
$('#layers').addEventListener('change',e=>{const t=e.target,id=t.dataset.id,g=t.dataset.g;
 if(id){setVis(id,t.checked);save()}
 else if(g!==undefined){const ls=GROUPS[+g][1],on=!ls.some(l=>st.vis[l[0]]);ls.forEach(([i])=>setVis(i,on&&GON(i)));save()}});
$('#layers').addEventListener('click',e=>{const gt=e.target.closest('.goto');if(gt){e.preventDefault();flyTo(gt.dataset.go);return}
 const gx=e.target.closest('.gx');if(!gx)return;const sc=gx.closest('.lg'),gn=GROUPS[+sc.dataset.gi][0],op=!sc.classList.contains('open');
 sc.classList.toggle('open',op);gx.setAttribute('aria-expanded',op);if(op)OPEN.add(gn);else OPEN.delete(gn);try{localStorage.setItem('rwy3d-open',JSON.stringify([...OPEN]))}catch(e){}});
$('#real').addEventListener('change',e=>setReal(e.target.checked));
/* Schnellwahl; die Landschaft bleibt bei «Befeuerung» und «Markierungen», wie sie ist */
document.querySelectorAll('.pre .btn').forEach(b=>b.addEventListener('click',()=>{const p=b.dataset.p;ALL.forEach(([id])=>{if(id==='n_veg'&&(p==='light'||p==='mark'))return;setVis(id,PRE[p](id))});save()}));
function setExpl(v){$('#panel').classList.toggle('expl',v);const b=$('#expl');b.classList.toggle('on',v);b.setAttribute('aria-pressed',v);try{localStorage.setItem('rwy3d-expl',v?'1':'0')}catch(e){}}
$('#expl').addEventListener('click',()=>setExpl(!$('#panel').classList.contains('expl')));
$('#tog').addEventListener('click',()=>{const m=$('#panel').classList.toggle('min');$('#tog').setAttribute('aria-expanded',!m);size()});

/* Befeuerungssystem: Kategorie, Bauart der Anflugbefeuerung, Lead-in-Feuer */
function renderSys(){document.querySelectorAll('#csel .btn').forEach(b=>{const on=b.dataset.c===st.cat;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 $('#ver').innerHTML=CATS[st.cat].v.map(k=>`<option value="${k}"${k===ALSK()?' selected':''}>${ALS[k].n}</option>`).join('');
 const r=$('#rlls');r.classList.toggle('on',st.rlls);r.setAttribute('aria-pressed',st.rlls)}
function sysChanged(){try{localStorage.setItem('rwy3d-sys',JSON.stringify({cat:st.cat,ver:st.ver,rlls:st.rlls}))}catch(e){}renderSys();build();updTitle()}
$('#csel').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b||b.dataset.c===st.cat)return;st.cat=b.dataset.c;sysChanged()});
$('#ver').addEventListener('change',e=>{if(!ALS[e.target.value])return;st.ver[st.cat]=e.target.value;sysChanged()});
$('#rlls').addEventListener('click',()=>{st.rlls=!st.rlls;if(st.rlls)setVis('a_rlls',true);save();sysChanged();if(curV===0||curV===2)go(curV);else if(st.rlls)go(0)});

/* Drei Ansichten. Mit Lead-in-Feuern rücken Übersicht und Draufsicht weiter hinaus; auf hohen Bildschirmen steht die Piste in der Draufsicht senkrecht */
const TALL=()=>innerWidth<innerHeight;
const VIEWS=[
 ['Übersicht',()=>{const tl=TALL();return st.rlls?(tl?[[-7600,5200,5400],[-2500,0,1000],55]:[[-7000,2600,4300],[-2200,0,300],45]):(tl?[[-1500,520,-260],[900,0,0],55]:[[-1400,420,-700],[400,0,0],36])}],
 ['Pilotensicht',()=>[[GSX-58/TAN3,61,0],[800,0,0],TALL()?44:36]],
 ['Draufsicht',()=>{const tall=TALL();
  if(st.rlls)return tall?[[-2651,7000,1360],[-2650,0,1360],50]:[[-2700,6800,1301],[-2700,0,1300],50];
  return tall?[[-201,2100,0],[-200,0,0],50]:[[-250,1250,1],[-250,0,0],50]}]];
let curV=0;
$('#views').innerHTML=VIEWS.map((v,i)=>`<button class="btn" data-v="${i}" aria-pressed="false">${v[0]}</button>`).join('');
$('#views').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)go(+b.dataset.v)});
function markV(){document.querySelectorAll('#views .btn').forEach((b,i)=>{b.classList.toggle('on',i===curV);b.setAttribute('aria-pressed',i===curV)})}
function updTitle(){$('#dim').textContent=`${fmt(RL)} × ${st.W} m`;$('#sub').textContent=`${CATS[st.cat].n} · ${ALS[ALSK()].n}${st.rlls?' · Lead-in-Feuer':''} · ${st.W} m Piste + 2 × 7,5 m Schultern`}
$('#wsel').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b||+b.dataset.w===st.W)return;st.W=+b.dataset.w;
 document.querySelectorAll('#wsel .btn').forEach(x=>x.classList.toggle('on',x===b));build();updTitle();try{localStorage.setItem('rwy3d-w',st.W)}catch(e){}});
$('#tsel').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){setMode(b.dataset.t);try{localStorage.setItem('rwy3d-t',b.dataset.t)}catch(e){}}});

/* Lampen-Info beim Zeigen oder Antippen; nur Feuer, die aus der Kamera sichtbar leuchten */
const tip=$('#tip');
function pick(cx,cy){const r=cv.getBoundingClientRect();let best=null,bd=18*18;
 for(const [id] of ALL){if(!st.vis[id])continue;for(const o of G[id].children){if(!o.isPoints||!o.visible)continue;const P=o.geometry.attributes.position;
  for(let i=0;i<P.count;i++){v3.fromBufferAttribute(P,i).applyMatrix4(cam.matrixWorldInverse);if(v3.z>-cam.near)continue;v3.applyMatrix4(cam.projectionMatrix);
   const sx=(v3.x+1)/2*r.width,sy=(1-v3.y)/2*r.height,d=(sx-cx+r.left)**2+(sy-cy+r.top)**2;
   if(d<bd&&beamI(o,i)>.1){bd=d;best={id,o,i,x:P.getX(i),z:P.getZ(i)}}}}}
 return best||pickMesh(cx,cy)}
/* Anlagen der Funknavigation: Bauteil unter dem Zeiger suchen */
const RAY=new T.Raycaster(),NDC=new T.Vector2(),NAVL=['n_loc','n_gs','n_vor','n_ndb'];
function pickMesh(cx,cy){const o=NAVL.filter(id=>st.vis[id]&&G[id]).map(id=>G[id]);if(!o.length)return null;const r=cv.getBoundingClientRect();
 NDC.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);RAY.setFromCamera(NDC,cam);
 for(const h of RAY.intersectObjects(o,true)){if(!h.object.isMesh)continue;const u=h.object.userData,inf=PINFO[u.info]||PINFO[u.part];if(inf)return{inf,x:h.point.x,z:h.point.z}}
 return null}
/* Nahansicht einer Anlage: Anlage und ihre Abstrahlung einschalten, Kamera hinfahren */
/* je Anlage: Ebenen, Kamera und Ziel; auf hohen Bildschirmen weiter weg oder mit eigenen Werten (beim Gleitweg stünde die Kamera sonst auf der Piste) */
const NAVV={loc:['n_loc','w_loc',[NAV.loc.x-64,23,-50],[NAV.loc.x-18,1.5,0],[NAV.loc.x-100,40,-66],[NAV.loc.x-2,1.5,0]],gs:['n_gs','w_gs',[NAV.gs.x-60,12,NAV.gs.z-80],[NAV.gs.x-24,8,NAV.gs.z],[NAV.gs.x-32,14,NAV.gs.z-84],[NAV.gs.x-8,7,NAV.gs.z]],
 vor:['n_vor','w_vor',[NAV.vor.x-46,24,NAV.vor.z+42],[NAV.vor.x,3,NAV.vor.z]],ndb:['n_ndb','w_ndb',[NAV.ndb.x-82,26,NAV.ndb.z+56],[NAV.ndb.x,9,NAV.ndb.z]]};
function flyTo(k){let [a,b,p0,g,pt,gt]=NAVV[k],f=TALL()?1.6:1;if(TALL()&&pt){p0=pt;g=gt;f=1}const p=p0.map((v,i)=>g[i]+(v-g[i])*f);setVis(a,true);setVis(b,true);save();
 curV=-1;markV();tw={p0:cam.position.clone(),g0:ctl.target.clone(),p1:new T.Vector3(...p),g1:new T.Vector3(...g),f0:cam.fov,f1:45,k:RM?1:0};
 if(innerWidth<=760&&!$('#panel').classList.contains('min')){$('#panel').classList.add('min');$('#tog').setAttribute('aria-expanded',false);size()}}
function where(x,z){let s=x<-.5?`${fmt(-x)} m vor der Schwelle 09`:x>RL+.5?`${fmt(x-RL)} m hinter dem Pistenende`:`${fmt(x)} m nach der Schwelle 09`;
 if(Math.abs(z)>.7)s+=`, ${fmt(Math.abs(z))} m ${z>0?'rechts':'links'} der Pistenachse`;return s}
function showTip(b,cx,cy){if(!b){tip.style.display='none';return}
 if(b.inf)tip.innerHTML=`<b>${b.inf.n}</b>${b.inf.d}<br>${where(b.x,b.z)}`;else{
 const u=b.o.userData;let name=u.nm[b.i]||NAME[b.id],col=CN[u.cols[b.i]]||'',extra='';
 if(b.o===papiPts){const n=Math.floor(b.i/3);name=`PAPI-Einheit ${n+1}`;col=papiState[n]?'weiss':'rot';extra=`<br>Einstellwinkel ${ang(PA[n])}, gezählt von der Piste aus`}
 tip.innerHTML=`<b>${name}</b>${u.fx?u.fx+'<br>':''}${col?col+(u.dt?', '+u.dt:'')+'<br>':''}${where(b.x,b.z)}${extra}`}
 tip.style.display='block';
 tip.style.left=Math.max(8,Math.min(cx+14,innerWidth-tip.offsetWidth-8))+'px';tip.style.top=Math.max(8,cy-tip.offsetHeight-12)+'px'}
let mv=null,pd=null;
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons)mv=[e.clientX,e.clientY]});
cv.addEventListener('pointerleave',()=>{mv=null;tip.style.display='none'});
cv.addEventListener('pointerdown',e=>{pd=[e.clientX,e.clientY,performance.now()];tip.style.display='none'});
cv.addEventListener('pointerup',e=>{if(pd&&Math.hypot(e.clientX-pd[0],e.clientY-pd[1])<6&&performance.now()-pd[2]<500)showTip(pick(e.clientX,e.clientY),e.clientX,e.clientY);pd=null});

/* PAPI-Anzeige: jede Einheit zeigt weiss, wenn der Blickwinkel über ihrem Einstellwinkel liegt */
const papiState=[0,0,0,0],dots=[...document.querySelectorAll('#papi i')];let hudKey='',papiKey='';
function updPapi(){const p=cam.position,dx=PAPIX-p.x,behind=dx<15,el=Math.atan2(p.y-.6,Math.max(dx,.01))/D2R;let w=0;
 for(let i=0;i<4;i++){const wh=!behind&&el>PA[i];papiState[i]=wh;if(wh)w++}
 const pk=behind+papiState.join();
 if(pk!==papiKey&&papiPts){papiKey=pk;const A=papiPts.geometry.attributes.color;
  for(let i=0;i<4;i++){KC.setHex(behind?0x2a0a08:papiState[i]?C.w:C.r);for(let j=0;j<3;j++){A.setXYZ(i*3+j,KC.r,KC.g,KC.b);if(papiLens)papiLens.setColorAt(i*3+j,KC.setHex(behind?0x5a2620:papiState[i]?0xfff4e0:0xff4636))}}
  A.needsUpdate=true;if(papiLens&&papiLens.instanceColor)papiLens.instanceColor.needsUpdate=true}
 const key=[behind,papiState.join(),el.toFixed(1),Math.round(p.y),Math.round(p.x)].join('|');if(key===hudKey)return;hudKey=key;
 dots.forEach((d,j)=>{const u=3-j,c=behind?'#3a2424':papiState[u]?'#fff4d8':'#ff2b18';d.style.background=c;d.style.boxShadow=behind?'none':`0 0 10px ${c}`});
 $('#papiT').textContent=behind?'Kamera steht hinter dem PAPI':['Viel zu tief','Etwas zu tief','Auf dem Gleitweg','Etwas zu hoch','Viel zu hoch'][w];
 $('#ang').textContent=behind?'–':el.toFixed(1).replace('.',',')+'°';
 $('#pos').textContent=`Höhe ${p.y<10?p.y.toFixed(1).replace('.',','):fmt(p.y)} m (${fmt(p.y*3.281)} ft) · `+(p.x<0?`${fmt(-p.x)} m vor der Schwelle`:p.x<=RL?`${fmt(p.x)} m nach der Schwelle`:`${fmt(p.x-RL)} m hinter dem Pistenende`)}

/* Kamerafahrten */
const clock=new T.Clock(),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;let t=0,tw=null;
function go(i){curV=i;markV();const [p,g,f=50]=VIEWS[i][1]();tw={p0:cam.position.clone(),g0:ctl.target.clone(),p1:new T.Vector3(...p),g1:new T.Vector3(...g),f0:cam.fov,f1:f,k:RM?1:0}}
ctl.addEventListener('start',()=>{tw=null;if(curV>=0){curV=-1;markV()}});
if(ctl.listenToKeyEvents)ctl.listenToKeyEvents(cv);
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.1);t+=dt;
 if(tw){tw.k=Math.min(1,tw.k+dt/1.6);const k=tw.k,e=k<.5?4*k*k*k:1-Math.pow(2-2*k,3)/2;cam.position.lerpVectors(tw.p0,tw.p1,e);ctl.target.lerpVectors(tw.g0,tw.g1,e);if(tw.f0!==tw.f1){cam.fov=tw.f0+(tw.f1-tw.f0)*e;cam.updateProjectionMatrix()}if(k>=1)tw=null}
 ctl.update();
 const nn=Math.min(150,Math.max(.05,cam.position.y*.2));if(Math.abs(nn-cam.near)>cam.near*.15){cam.near=nn;cam.updateProjectionMatrix()}
 /* Blitzfeuer: Gruppen nacheinander, danach Pause bis zum nächsten Takt */
 for(const f of FLASH){const gi=Math.floor(((t%f.per)/f.per)/f.span*f.G.length);if(gi===f.cur)continue;f.cur=gi;
  const A=f.o.geometry.attributes.color,B=f.o.userData.base;A.array.fill(0);if(gi<f.G.length)for(const i of f.G[gi])A.array.set(B.subarray(i*3,i*3+3),i*3);A.needsUpdate=true}
 if(rglA){const on=(t%1.2)<.6;rglA.visible=on;rglB.visible=!on}
 updPapi();navTick();
 if(st.vis.n_lab)declutter();
 sky.position.copy(cam.position);UCAM.value.copy(cam.position);
 if(mv){showTip(pick(mv[0],mv[1]),mv[0],mv[1]);mv=null}
 R.render(S,cam)}
/* Auf dem Desktop verdeckt das Panel links einen Teil: Bildmitte um die halbe Panelbreite nach rechts schieben */
function size(){const w=innerWidth,h=innerHeight,pn=$('#panel'),top=Math.max(96,$('.bar').offsetHeight-10)+'px';
 pn.style.top=w>760?top:'';$('#hint').style.top=top;
 R.setSize(w,h,false);cam.aspect=w/h;
 const d=w>760?Math.round(pn.getBoundingClientRect().right/2):0,dy=w<=760&&!pn.classList.contains('min')?Math.round(pn.offsetHeight/2):0;
 if(d||dy)cam.setViewOffset(w,h,-d,dy,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();
 const rb=e=>{const r=e.getBoundingClientRect();return r.width?[r.left,r.top,r.right,r.bottom]:null},bar=$('.bar').offsetHeight-18;
 OCC=[[0,0,w,bar],rb($('#hud')),w>760?rb(pn):[0,h-(pn.classList.contains('min')?54:pn.offsetHeight),w,h]].filter(Boolean)}
addEventListener('resize',size);

/* Start */
try{const w=+localStorage.getItem('rwy3d-w');if(w===60)st.W=60;const m=localStorage.getItem('rwy3d-t');if(MODES[m])st.mode=m;
 const y=JSON.parse(localStorage.getItem('rwy3d-sys')||'null');if(y){if(CATS[y.cat])st.cat=y.cat;if(y.ver)for(const c in CATS)if(CATS[c].v.includes(y.ver[c]))st.ver[c]=y.ver[c];st.rlls=!!y.rlls}
 if(localStorage.getItem('rwy3d-real')==='0')st.real=false}catch(e){}
document.querySelectorAll('#wsel .btn').forEach(x=>x.classList.toggle('on',+x.dataset.w===st.W));
renderPanel();renderSys();setReal(st.real);updTitle();setMode(st.mode);
try{setExpl(localStorage.getItem('rwy3d-expl')==='1')}catch(e){}
if(innerWidth<=760)$('#panel').classList.add('min');$('#tog').setAttribute('aria-expanded',!$('#panel').classList.contains('min'));
size();
{const [p,g,f]=VIEWS[0][1]();cam.position.set(...p);ctl.target.set(...g);cam.fov=f;ctl.update();markV()}
/*TEST*/
const ready=document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))]):Promise.resolve();
ready.then(()=>{buildVeg();build();$('#load').remove();size();loop()}).catch(e=>{fail('Fehler beim Aufbau der 3D-Szene: '+e.message);console.error(e)});
}catch(e){fail('Fehler beim Aufbau der 3D-Szene: '+e.message);console.error(e)}
}
