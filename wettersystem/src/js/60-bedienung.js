/* ---------- UI ---------- */
function setLayer(k,on){if(!L[k])return;const ch=L[k].on!==on;L[k].on=on;L[k].g.visible=on;const cb=$('#ly-'+k);if(cb)cb.checked=on;save();if(ch&&sec.mode!=='off'&&['jet','tropo','fzl','foehn','wfc','cfc','cb','high'].includes(k))drawSection();if(ch&&VCL.includes(k))VOL.dirty=true;}
$('#layerlist').innerHTML=LAYERS.map(([gname,items])=>`<h3 class="grp">${gname}</h3>`+items.map(([k,n,d,t,c])=>`<div class="row"><input type="checkbox" class="sw" id="ly-${k}" ${L[k].on?'checked':''}><label for="ly-${k}"><b><span class="dot" style="--c:${c}"></span>${n}</b><small>${d}</small></label>${t?`<button class="ib" data-t="${t}" aria-label="${EN?'Explanation':'Erklärung'}: ${n}">i</button>`:'<span></span>'}</div>`).join('')).join('');
$('#layerlist').addEventListener('change',e=>{const k=e.target.id.slice(3);if(L[k])setLayer(k,e.target.checked);});
$('#layerlist').addEventListener('click',e=>{const b=e.target.closest('.ib');if(b)openTopic(b.dataset.t,true);});
$('#all-on').onclick=()=>LK.forEach(k=>setLayer(k,true));
$('#all-off').onclick=()=>LK.forEach(k=>setLayer(k,k==='terrain'||k==='labels'));
$('#views').innerHTML=Object.entries(VIEWS).map(([k,o])=>`<button class="chip" data-v="${k}" aria-pressed="false">${o.t}</button>`).join('');
$('#views').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;applyView(b.dataset.v);try{history.replaceState(null,'','#'+LANG+','+b.dataset.v);}catch(_){}});
$('#tchips').innerHTML=Object.entries(TOP).map(([k,t])=>`<button class="tchip" data-k="${k}" aria-pressed="false">${t.s}</button>`).join('');
$('#tchips').addEventListener('click',e=>{const b=e.target.closest('.tchip');if(b)openTopic(b.dataset.k,false);});
function setTab(id){document.querySelectorAll('.tab').forEach(t=>{const on=t.dataset.p===id;t.setAttribute('aria-selected',on?'true':'false');$('#p-'+t.dataset.p).hidden=!on;});}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>setTab(t.dataset.p)));
const narrow=()=>window.matchMedia('(max-width:820px)').matches;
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
  o.innerHTML=rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');updFoehnLabels();}
art.addEventListener('input',e=>{const id=e.target.id;if(!id.startsWith('f-'))return;const val=parseFloat(e.target.value);if(!isFinite(val))return;
  const key={'f-t':'t','f-td':'td','f-zs':'zs','f-zc':'zc','f-zl':'zl'}[id];if(!key)return;F[key]=key==='t'||key==='td'?clamp(val,-30,45):clamp(val,0,5000);
  if(F.td>F.t)F.td=F.t;calcOut();});
function openTopic(k,user){
  const T=TOP[k];if(!T)return;cur=k;if(user&&big)setBig(false);const N=nums();
  let h=`<span class="tag" style="--c:${T.c}">${T.s}</span><h2>${T.t}</h2><p class="lead">${typeof T.lead==='function'?T.lead(N):T.lead}</p><div class="btns"><button class="btn pri" id="show">${EN?'Show in the model':'Im Modell zeigen'}</button></div>`;
  if(T.calc)h+=calcHTML();
  for(const [hd,items] of T.sec)h+=`<h3>${hd}</h3><ul>${items.map(i=>`<li>${typeof i==='function'?i(N):i}</li>`).join('')}</ul>`;
  art.innerHTML=h;
  $('#show').onclick=()=>{applyView(T.view);(T.layers||[]).forEach(l=>setLayer(l,true));if(narrow())stage.scrollIntoView({behavior:RM?'auto':'smooth'});};
  if(T.calc)calcOut();
  document.querySelectorAll('.tchip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k?'true':'false'));
  setTab('info');
  if(user&&narrow())$('.side').scrollIntoView({behavior:RM?'auto':'smooth'});
}
const exI=$('#ex');exI.value=Math.round(EX*100);
const exOut=()=>{const n=Math.round(EX*100);$('#ex-o').textContent=EN?n+'×':n+'-fach';$('#sub').textContent=EN?`Aviation weather model · heights exaggerated ${n}× · not to scale`:`Flugwetter-Modell · Höhe ${n}-fach überhöht · nicht massstabsgetreu`;};exOut();
function setEX(x){const old=EX;EX=clamp(x,0.2,1);if(EX===old)return;world.scale.y=EX;controls.target.y*=EX/old;exI.value=Math.round(EX*100);exOut();save();VOL.ldirty=true;VOL.lt=performance.now()+200;}
exI.addEventListener('input',()=>setEX(exI.value/100));
$('#sec').addEventListener('change',e=>{const m=e.target.value;setSection(m,secDef(m));});
$('#secpos').addEventListener('input',e=>setSection(sec.mode,parseFloat(e.target.value)));
const animI=$('#anim');animI.checked=anim;
function setAnim(on){anim=on;animI.checked=on;bolts.forEach((b,i)=>b.visible=!on&&i===0);if(cbLight)cbLight.intensity=0;save();}
animI.addEventListener('change',()=>setAnim(animI.checked));
const volI=$('#vol'),VOLTXT=$('#vol-n').textContent;
volI.addEventListener('change',()=>{volWant=volI.checked;if(VOL.ok){VOL.note='';$('#vol-n').textContent=VOLTXT;}setVol(volWant);save();});
$('#reset').onclick=()=>applyView('over');
const bigB=$('#bigbtn'),BIGP=['M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6','M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6'];
function setBig(on){big=on;document.body.classList.toggle('big',on);bigB.setAttribute('aria-pressed',on?'true':'false');
  bigB.querySelector('span').textContent=EN?(on?'Normal view':'Large view'):(on?'Normale Ansicht':'Grosse Ansicht');bigB.querySelector('path').setAttribute('d',BIGP[on?1:0]);
  bigB.title=EN?(on?'Back to the view with the side panel (Esc)':'Show only the 3D model, across the full width'):(on?'Zurück zur Ansicht mit Seitenleiste (Esc)':'Nur das 3D-Modell zeigen, über die ganze Breite');
  if(on&&narrow())stage.scrollIntoView({behavior:'auto',block:'start'});save();if(booted){resize();refit(false);}}
bigB.addEventListener('click',()=>setBig(!big));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&big&&!e.defaultPrevented)setBig(false);});
if(big)setBig(true);
/* language switch: remember the choice, keep the view in the address and reload, so every text is built in the new language */
function setLang(l){if(l===LANG)return;lgSave=l;save();try{history.replaceState(null,'','#'+l+','+curView);}catch(_){}
  const ld=document.createElement('div');ld.className='load';ld.textContent=l==='en'?'Loading 3D model …':'3D-Modell wird geladen …';stage.appendChild(ld);setTimeout(()=>location.reload(),40);}
document.querySelectorAll('.langsw button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.l===LANG?'true':'false');b.addEventListener('click',()=>setLang(b.dataset.l));});
$('#isa tbody').innerHTML=[0,50,100,150,180,240,300,340,390,450].map(f=>{const m=f*30.48;return `<tr><td>${f?'FL'+String(f).padStart(3,'0'):'MSL'}</td><td class="n">${Math.round(m).toLocaleString(EN?'en-GB':'de-CH')} m</td><td class="n">${Math.round(isaP(m))} hPa</td><td class="n">${fmt(isaT(m))} °C</td></tr>`;}).join('');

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
  UIR=[...document.querySelectorAll('.brand h1,.brand p,.hint,#tbar,#views')].map(el=>{const r=el.getBoundingClientRect();return r.width?[r.left-s.left,r.top-s.top,r.right-s.left,r.bottom-s.top]:null;}).filter(Boolean);vResize();}
let rsT=0;const ro=new ResizeObserver(()=>{resize();if(booted){clearTimeout(rsT);rsT=setTimeout(()=>refit(true),120);}});ro.observe(stage);resize();
let last=performance.now(),nextFlash=0,flashEnd=0,flashBolt=0;
function frame(now){
  const raw=now-last,dt=clamp(raw/1000,0,0.05);last=now;
  if(fl)stepFly(now);
  controls.update();
  if(anim){for(const s of SYS)if(L[s.layer].on)s.update(dt);
    if(L.cb.on&&bolts.length){if(now>nextFlash){flashBolt=Math.floor(rnd()*bolts.length);flashEnd=now+230;nextFlash=now+1500+rnd()*3000;}
      const left=flashEnd-now,on=left>0&&(left>140||left<70);bolts.forEach((b,i)=>b.visible=on&&i===flashBolt);if(cbLight)cbLight.intensity=on?2.4:0;}}
  if(hoverXY&&!fl&&now-hoverAt>120){hoverAt=now;doHover();}
  updLabels();
  renderAll(now);vPerf(raw);
  requestAnimationFrame(frame);
}
assignLayers();setVol(volWant);
/*TEST*/
const h0=location.hash.slice(1).split(',').find(t=>VIEWS[t])||'';
applyView(VIEWS[h0]?h0:'over',true,!VIEWS[h0]);booted=true;
setTab('layers');
$('#load').remove();
requestAnimationFrame(frame);
}

if(typeof THREE!=='undefined'&&THREE.OrbitControls){try{init();}catch(e){console.error(e);const l=$('#load');if(l)l.textContent=(EN?'The 3D model could not be started: ':'Das 3D-Modell konnte nicht gestartet werden: ')+e.message;}}
else{const l=$('#load');if(l)l.textContent=EN?'The 3D library could not be loaded. Please reload the page.':'Die 3D-Bibliothek konnte nicht geladen werden. Bitte Seite neu laden.';}
}
