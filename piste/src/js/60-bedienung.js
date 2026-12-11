/* Ebenen-Panel: die Beschreibungen folgen der gewählten Kategorie und Bauart */
function DESC(){const K=RC(),c=st.cat;
 return Object.assign({},ALS[ALSK()].d,{
  m_cl:'Stripe 30 m, gap 20 m, '+(K.P?'0.9 m wide (CAT II/III)':'0.45 m wide (CAT I and non-precision)'),
  l_cl:K.cl===15?'Inset lights every 15 m: red/white from 900 m before the end, red on the last 300 m':K.cl?'Every 30 m; recommended for CAT I because the edge lights are more than 50 m apart':c==='cat1'?'Only recommended for CAT I, mainly when the edge lights are more than 50 m apart (60 m runway)':'Not provided for a non-precision approach',
  l_tdz:K.tdz?`Inset, barrettes of 3 lights every ${K.tdz} m from 60 to 900 m, runway 09 only`:'Required from CAT II',
  l_wing:K.wing?'Elevated, green, 5 lights beside each threshold':'For a non-precision approach only with a displaced threshold',
  a_rlls:st.rlls?'5 groups of 3 flashing lights every 1300 m lead along a curved path to the approach lighting':'Only where a specific approach path is needed (terrain, noise); switch on above',
  t_surf:`Yellow centreline, holding position pattern A at ${K.hold} m`,
  t_cl:K.tcl?'Inset, green; green/yellow from the exit point to the holding position':'Required below 350 m RVR (CAT II/III)',
  t_stop:K.stop?'Red: inset every 3 m, plus one elevated light on each side':'Required below 550 m RVR (CAT II/III)',
  t_sign:`Mandatory sign ${K.sign.replace(/\s+/g,' ')}, location sign A`,
  w_loc:'90 Hz left, 150 Hz right of the course line (seen on approach); course sector ±1.8°, 210 m wide at the threshold. Close to the antenna real waves (2.74 m)',
  n_gs:c==='npa'?'No glide path for a non-precision approach: localizer only (LOC approach)':`Null-reference antenna 120 m from the centreline: lower ${f1(GSH1)} m carrier and sidebands, upper ${f1(GSH2)} m sidebands only; 332.60 MHz, DME 32X`,
  w_gs:c==='npa'?'No glide path for a non-precision approach':'90 Hz above, 150 Hz below the glide path; no signal at 6° and 12°, false glide paths at 9° (reversed indication) and 15°. Close to the mast real waves (0.90 m) with ground reflection',
  n_ilsp:c==='npa'?'Precision approach only':c==='cat1'?'Points A, B, C and T; guidance down to 200 ft. Decision height 200 ft, RVR from 550 m':c==='cat2'?'Points A, B, C and T; guidance down to 50 ft. Decision height 100 ft, RVR from 300 m':'Points A to E: guidance onto and along the runway. Decision height below 100 ft or none, RVR below 300 m',
  n_crit:(c==='cat3'?'LOC 2750 m × ±90 m':c==='cat2'?'LOC 1220 m × ±90 m':'LOC 600 m × ±60 m')+(c==='npa'?'':c==='cat1'?', GS 915 × 60 m':', GS 975 × 90 m')+'; must be kept clear during low-visibility approaches (B747 example per ICAO Annex 10)'})}
/* Menü: Gruppen zum Aufklappen, je mit Schalter; Erklärungen nur auf Wunsch; Schnellwahl */
let OPEN=new Set(['Runway lighting','Approach lighting']);
try{const o=JSON.parse(localStorage.getItem('rwy3d-open-en')||'null');if(Array.isArray(o))OPEN=new Set(o)}catch(e){}
const PRE={std:id=>DEF[id],light:id=>KIND[id]==='l',mark:id=>KIND[id]==='m',none:()=>false};
/* Gruppe einschalten: ihre Grundeinstellung; bei der Funknavigation alle Anlagen, LOC- und GS-Signal (VOR- und NDB-Signal einzeln) */
const GON=id=>DEF[id]||(KIND[id]==='r'&&id!=='w_vor'&&id!=='w_ndb');
function renderPanel(){const D=DESC();
 $('#layers').innerHTML=MENU.map(gi=>{const [gn,ls,sub]=GROUPS[gi],op=OPEN.has(gn);
  return `<section class="lg${op?' open':''}" data-gi="${gi}"><div class="gh"><button type="button" class="gx" aria-expanded="${op}" aria-controls="gl${gi}"><span>${gn}${sub?` <small>${sub}</small>`:''}</span><span class="gd" aria-hidden="true">${ls.map(l=>`<i data-d="${l[0]}" style="--c:${l[3]}"></i>`).join('')}</span></button>`+
   `<input type="checkbox" class="sw" data-g="${gi}" aria-label="${gn} on or off"></div><div class="gl" id="gl${gi}">`+
   ls.map(([id,n,d,c,,v])=>`<label class="row" data-id="${id}"><span class="dot" style="--c:${c}"></span><span class="nm"><b>${n}</b><small id="d-${id}">${D[id]||d}</small></span><span class="cn"><em id="n-${id}"></em>${v?`<button type="button" class="goto" data-go="${v}">Look</button>`:''}</span><input type="checkbox" class="sw" data-id="${id}"></label>`).join('')+'</div></section>'}).join('');
 ALL.forEach(([id])=>syncRow(id));syncGroups()}
function refreshCounts(){let tot=0;const D=DESC();
 for(const [id,,d,,kind] of ALL){const el=document.getElementById('n-'+id);if(!el)continue;const n=CNT[id]||0,ds=document.getElementById('d-'+id);if(ds)ds.textContent=D[id]||d;
  el.closest('.row').classList.toggle('na',(kind==='l'&&!n)||(st.cat==='npa'&&(id==='n_gs'||id==='w_gs'||id==='n_ilsp')));
  if(kind==='l'){el.textContent=n?fmt(n)+' '+(UNIT[id]||'lights'):'none';tot+=n}else el.textContent=id==='n_veg'&&VEGN?fmt(VEGN)+' '+UNIT[id]:''}
 $('#total').textContent=`${fmt(tot)}`}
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
 sc.classList.toggle('open',op);gx.setAttribute('aria-expanded',op);if(op)OPEN.add(gn);else OPEN.delete(gn);try{localStorage.setItem('rwy3d-open-en',JSON.stringify([...OPEN]))}catch(e){}});
$('#real').addEventListener('change',e=>setReal(e.target.checked));
/* Schnellwahl; die Landschaft bleibt bei «Befeuerung» und «Markierungen», wie sie ist */
document.querySelectorAll('.pre .btn').forEach(b=>b.addEventListener('click',()=>{const p=b.dataset.p;ALL.forEach(([id])=>{if(id==='n_veg'&&(p==='light'||p==='mark'))return;setVis(id,PRE[p](id))});save()}));
function setExpl(v){$('#panel').classList.toggle('expl',v);const b=$('#expl');b.classList.toggle('on',v);b.setAttribute('aria-pressed',v);try{localStorage.setItem('rwy3d-expl',v?'1':'0')}catch(e){}}
$('#expl').addEventListener('click',()=>setExpl(!$('#panel').classList.contains('expl')));

/* Befeuerungssystem: Kategorie, Bauart der Anflugbefeuerung, Lead-in-Feuer */
function renderSys(){document.querySelectorAll('#csel .btn').forEach(b=>{const on=b.dataset.c===st.cat;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 $('#ver').innerHTML=CATS[st.cat].v.map(k=>`<option value="${k}"${k===ALSK()?' selected':''}>${ALS[k].n}</option>`).join('');
 const r=$('#rlls');r.classList.toggle('on',st.rlls);r.setAttribute('aria-pressed',st.rlls);r.textContent=st.rlls?'On':'Off'}
function sysChanged(){try{localStorage.setItem('rwy3d-sys',JSON.stringify({cat:st.cat,ver:st.ver,rlls:st.rlls}))}catch(e){}renderSys();build();updTitle()}
$('#csel').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b||b.dataset.c===st.cat)return;st.cat=b.dataset.c;sysChanged()});
$('#ver').addEventListener('change',e=>{if(!ALS[e.target.value])return;st.ver[st.cat]=e.target.value;sysChanged()});
$('#rlls').addEventListener('click',()=>{st.rlls=!st.rlls;if(st.rlls)setVis('a_rlls',true);save();sysChanged();if(curV===0||curV===2)go(curV);else if(st.rlls)go(0)});

/* Drei Ansichten. Mit Lead-in-Feuern rücken Übersicht und Draufsicht weiter hinaus; auf hohen Bildschirmen steht die Piste in der Draufsicht senkrecht */
const TALL=()=>cv.clientWidth<cv.clientHeight;
const VIEWS=[
 ['Overview',()=>{const tl=TALL();return st.rlls?(tl?[[-7600,5200,5400],[-2500,0,1000],55]:[[-7000,2600,4300],[-2200,0,300],45]):(tl?[[-1500,520,-260],[900,0,0],55]:[[-1400,420,-700],[400,0,0],36])}],
 ["Pilot's view",()=>[[GSX-58/TAN3,61,0],[800,0,0],TALL()?44:36]],
 ['Top view',()=>{const tall=TALL();
  if(st.rlls)return tall?[[-2651,7000,1360],[-2650,0,1360],50]:[[-2700,6800,1301],[-2700,0,1300],50];
  return tall?[[-201,2100,0],[-200,0,0],50]:[[-250,1250,1],[-250,0,0],50]}]];
let curV=0;
for(const el of[$('#views'),$('#vlist')]){el.innerHTML=VIEWS.map((v,i)=>`<button type="button" data-v="${i}" aria-pressed="false">${v[0]}</button>`).join('');
 el.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)go(+b.dataset.v)})}
function markV(){document.querySelectorAll('#views [data-v],#vlist [data-v]').forEach(b=>{const on=+b.dataset.v===curV;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
function updTitle(){$('#dim').textContent=` ${fmt(RL)} × ${st.W} m`;$('#sub').textContent=`${CATS[st.cat].n} · ${ALS[ALSK()].n}${st.rlls?' · lead-in lights':''} · ${st.W} m runway + 2 × 7.5 m shoulders`}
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
 curV=-1;markV();tw={p0:cam.position.clone(),g0:ctl.target.clone(),p1:new T.Vector3(...p),g1:new T.Vector3(...g),f0:cam.fov,f1:45,k:RM?1:0};}
function where(x,z){let s=x<-.5?`${fmt(-x)} m before threshold 09`:x>RL+.5?`${fmt(x-RL)} m beyond the runway end`:`${fmt(x)} m after threshold 09`;
 if(Math.abs(z)>.7)s+=`, ${fmt(Math.abs(z))} m ${z>0?'right':'left'} of the runway centreline`;return s}
function showTip(b,cx,cy){if(!b){tip.style.display='none';return}
 if(b.inf)tip.innerHTML=`<b>${b.inf.n}</b>${b.inf.d}<br>${where(b.x,b.z)}`;else{
 const u=b.o.userData;let name=u.nm[b.i]||NAME[b.id],col=CN[u.cols[b.i]]||'',extra='';
 if(b.o===papiPts){const n=Math.floor(b.i/3);name=`PAPI unit ${n+1}`;col=papiState[n]?'white':'red';extra=`<br>Setting angle ${ang(PA[n])}, counted from the runway`}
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
 $('#papiT').textContent=behind?'Camera is behind the PAPI':['Far too low','Slightly low','On the glide path','Slightly high','Far too high'][w];
 $('#ang').textContent=behind?'–':el.toFixed(1)+'°';
 $('#pos').textContent=`Height ${p.y<10?p.y.toFixed(1):fmt(p.y)} m (${fmt(p.y*3.281)} ft) · `+(p.x<0?`${fmt(-p.x)} m before the threshold`:p.x<=RL?`${fmt(p.x)} m after the threshold`:`${fmt(p.x-RL)} m beyond the runway end`)}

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
/* Bildgrösse folgt der Bühne links (Rahmen A); OCC: Flächen unter PAPI-Anzeige, Hinweis und Ansichten, dort keine Beschriftungen */
function size(){const w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight);
 R.setSize(w,h,false);cam.aspect=w/h;cam.clearViewOffset();cam.updateProjectionMatrix();
 const c=cv.getBoundingClientRect(),rb=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).display!=='none'?[r.left-c.left,r.top-c.top,r.right-c.left,r.bottom-c.top]:null};
 OCC=[rb($('#hud')),rb($('#hint')),rb($('#views'))].filter(Boolean)}
addEventListener('resize',size);

/* Lessons: jede Lektion stellt die Szene ein (Kategorie, Tageszeit, Ebenen, Kamera) und erklärt, worauf man achten soll */
const BASE=['n_veg','n_lab','n_sh','n_strip','m_thr','m_num','m_cl','m_side','m_aim','m_tdz'];
const RWYL=['l_edge','l_cl','l_tdz','l_thr','l_wing'],APPL=['a_cl','a_bar','a_side','a_sfl'];
const LESSONS=[
 {t:'Runway markings',p:'Markings tell you where you are on the runway by day. On a precision runway they are white and laid out by ICAO Annex 14.',
  pts:['Threshold stripes: their number shows the runway width (12 stripes for 45 m, 16 for 60 m).','Designator 09 or 27: the magnetic direction divided by ten, rounded.','Aiming point: two large blocks at 400 m, where the glide path meets the runway.','Touchdown zone: pairs of stripes every 150 m up to 900 m.','Centreline: 30 m stripe, 20 m gap.'],
  look:'Switch the width to 60 m in View and count the threshold stripes again.',cat:'cat3',mode:'day',only:BASE.concat(['t_surf']),view:2},
 {t:'Runway lights at night',p:'At night the colours of the runway lights tell you how much runway is left.',
  pts:['Edge lights: white, yellow on the last 600 m (caution zone).','Centreline lights: white, red/white alternating from 900 m before the end, red on the last 300 m.','Threshold: green towards the approach. Runway end: red towards the runway.','Touchdown zone lights: white barrettes on the first 900 m (CAT II/III).'],
  look:'Tap single lights: the label tells you colour, type and position.',cat:'cat3',ver:'icao23',mode:'night',only:BASE.concat(RWYL),view:0},
 {t:'Approach lighting: CAT I and CAT III',p:'Approach lights lead the eye from the approach to the threshold, out to 900 m. The more precise the approach category, the more lights there are near the threshold.',
  pts:['CAT I: centreline barrettes every 30 m and one crossbar at 300 m.','CAT II/III: extra crossbar at 150 m and red side rows on the inner 270 m.','Sequenced flashing lights run towards the runway twice per second.'],
  look:"In Parts, switch between CAT I and CAT III and watch the inner 300 m from the pilot's view.",cat:'cat1',ver:'icao1',mode:'night',only:BASE.concat(RWYL,APPL),view:1},
 {t:'PAPI: reading the glide path',p:'The PAPI stands on the left of the runway, about 330 m after the threshold. Each of its 4 units shows white above its setting angle and red below it.',
  pts:['2 white, 2 red: on the 3° glide path.','More white: too high. More red: too low.','The units are set to 2°30′, 2°50′, 3°10′ and 3°30′.'],
  look:'Zoom and move the camera up and down: the box at the bottom right shows what the pilot sees.',cat:'cat1',ver:'icao1',mode:'night',only:BASE.concat(RWYL,APPL,['a_papi']),view:1},
 {t:'ILS localizer',p:'The localizer gives lateral guidance along the extended centreline. Its antenna array stands about 300 m beyond the far end of the runway.',
  pts:['VHF 108.10–111.95 MHz.','Seen on approach: 90 Hz dominates on the left, 150 Hz on the right; on the course line both are equal.','The ident is sent in Morse code.'],
  look:'Tap the antennas and the equipment shelter for details.',cat:'cat3',ver:'icao23',mode:'night',only:BASE.concat(RWYL,['n_loc','w_loc']),fly:'loc'},
 {t:'ILS glide path',p:'The glide path gives vertical guidance, usually 3°. Its antenna stands beside the runway, about 300 m after the threshold.',
  pts:['UHF 329.15–335.00 MHz, paired with the localizer frequency.','90 Hz dominates above the glide path, 150 Hz below.','False glide paths appear at steeper angles above the real one: always intercept the glide path from below.'],
  look:'Switch on «Glide path, ILS points, DH» in Parts to see the decision heights per category.',cat:'cat3',ver:'icao23',mode:'night',only:BASE.concat(RWYL,['n_gs','w_gs','n_ilsp']),fly:'gs'},
 {t:'VOR',p:'A VOR tells you on which radial you are, measured from magnetic north. This one is a Doppler VOR (DVOR) with a DME.',
  pts:['VHF 108.00–117.95 MHz.','Reference signal: the same in all directions.','Variable signal: rotates 30 times per second; the phase difference between the two is the radial.'],
  look:'Watch the flash when the rotating signal passes north.',cat:'cat3',mode:'night',only:BASE.concat(['n_vor','w_vor']),fly:'vor'},
 {t:'NDB',p:'An NDB transmits the same signal in all directions. The ADF in the aircraft shows the relative bearing to the beacon.',
  pts:['LF/MF 190–1750 kHz, here 375 kHz.','Vertically polarised ground wave, 800 m wavelength at this frequency.','Errors to know: night effect, thunderstorms, coastal refraction and mountain effect.'],
  look:'Tap the T antenna, the tuning unit and the ground system.',cat:'cat3',mode:'night',only:BASE.concat(['n_ndb','w_ndb']),fly:'ndb'},
 {t:'Taxiway lights and stop bar',p:'Taxiway lights guide you between runway and apron. At the holding position they protect the runway in low visibility.',
  pts:['Centreline: green; green/yellow on an exit taxiway up to the holding position.','Edge: blue, visible all round.','Stop bar: red lights across the taxiway. Never cross a lit stop bar.','Runway guard lights: yellow, flashing alternately.'],
  look:'Tap a red stop bar light and a yellow runway guard light.',cat:'cat3',ver:'icao23',mode:'night',only:BASE.concat(RWYL,['t_surf','t_cl','t_edge','t_stop','t_rgl','t_sign']),cam:[[TX-170,55,300],[TX,0,60],45]}];
let curL=-1;
function renderLessons(){$('#lessons').innerHTML=LESSONS.map((l,i)=>`<button type="button" class="lc${i===curL?' on':''}" data-l="${i}" aria-expanded="${i===curL}"><span class="n">${i+1}</span><b>${l.t}</b><p>${l.p}</p><ul>${l.pts.map(x=>`<li>${x}</li>`).join('')}</ul><span class="look">Try it: ${l.look}</span></button>`).join('')}
function lesson(i){const l=LESSONS[i];curL=i;renderLessons();
 let ch=false;if(l.cat&&st.cat!==l.cat){st.cat=l.cat;ch=true}if(l.ver&&st.ver[st.cat]!==l.ver){st.ver[st.cat]=l.ver;ch=true}if(st.rlls){st.rlls=false;ch=true}if(ch)sysChanged();
 if(l.mode&&st.mode!==l.mode){setMode(l.mode);try{localStorage.setItem('rwy3d-t',l.mode)}catch(e){}}
 ALL.forEach(([id])=>setVis(id,l.only.includes(id)));save();
 if(l.fly)flyTo(l.fly);else if(l.cam){curV=-1;markV();const [p,g,f]=l.cam;tw={p0:cam.position.clone(),g0:ctl.target.clone(),p1:new T.Vector3(...p),g1:new T.Vector3(...g),f0:cam.fov,f1:f,k:RM?1:0}}else go(l.view)}
$('#lessons').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b&&+b.dataset.l!==curL)lesson(+b.dataset.l)});

/* Start */
try{const w=+localStorage.getItem('rwy3d-w');if(w===60)st.W=60;const m=localStorage.getItem('rwy3d-t');if(MODES[m])st.mode=m;
 const y=JSON.parse(localStorage.getItem('rwy3d-sys')||'null');if(y){if(CATS[y.cat])st.cat=y.cat;if(y.ver)for(const c in CATS)if(CATS[c].v.includes(y.ver[c]))st.ver[c]=y.ver[c];st.rlls=!!y.rlls}
 if(localStorage.getItem('rwy3d-real')==='0')st.real=false}catch(e){}
document.querySelectorAll('#wsel .btn').forEach(x=>x.classList.toggle('on',+x.dataset.w===st.W));
renderPanel();renderLessons();renderSys();setReal(st.real);updTitle();setMode(st.mode);
try{setExpl(localStorage.getItem('rwy3d-expl')==='1')}catch(e){}
Rahmen.init({onLayout:size});
size();
{const [p,g,f]=VIEWS[0][1]();cam.position.set(...p);ctl.target.set(...g);cam.fov=f;ctl.update();markV()}
/*TEST*/
const ready=document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))]):Promise.resolve();
ready.then(()=>{buildVeg();build();$('#load').remove();size();loop()}).catch(e=>{fail('The scene could not be built: '+e.message);console.error(e)});
}catch(e){fail('The scene could not be built: '+e.message);console.error(e)}
}
