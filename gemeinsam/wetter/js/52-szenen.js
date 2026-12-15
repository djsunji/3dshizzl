/* ---------- scenes ---------- */
/* A scene has its own scale (km per world unit), layers, views, ground and puff pools; the app registers one or more.
   A timeline (tl) runs from formation to dissipation; the cloud volume follows in time slices.
   The first scene is the app's default (DEF). Hooks of a scene: build, frame(dt,now), shadow, flash [x,y,z,strength], secDraw, scalePlace,
   volExtra (more density for the cloud volume), volMeshes, onAnim(on), onCalc (foehn calculator), secLayers (redraw the section panel). */
const SCE={};
let SCN=null,DEF=null;
/* layers of a scene: [k, name, description, topic, colour, on by default, part of the cloud volume] */
function regScene(S){
  SCE[S.id]=S;if(!DEF)DEF=S.id;S.root=new THREE.Group();S.root.visible=false;world.add(S.root);S.keys=[];S.built=false;S.tlT=S.tl?S.tl.def:0;
  S.layers.forEach(([,items])=>items.forEach(it=>{const k=it[0];S.keys.push(k);if(L[k])return;
    const g=new THREE.Group();(k==='labels'?world:S.root).add(g);const on=saved.l&&k in saved.l?!!saved.l[k]:it[5]!==false;g.visible=on;
    L[k]={g,n:it[1],t:it[3],c:it[4],on,s:k==='labels'?'*':S.id,vol:!!it[6]};}));
  for(const id in S.views)VIEWS[id]=Object.assign({s:S.id},S.views[id]);
}
function setScene(id){
  if(!SCE[id])id=DEF;if(id===SCN)return;
  const S=SCE[id],O=SCN?SCE[SCN]:null;
  if(O){if(O.tl)O.tlT=TL.t;tlPlay(false);}VJ.on=false;
  if(sec.mode!=='off')setSection('off');
  if(O)O.root.visible=false;SCN=id;S.root.visible=true;
  if(!S.built){S.built=true;try{S.build();}catch(e){console.error('Szene '+id,e);}assignLayers();setVol(VOL.on);}
  vdy=S.top/VY;if(mU){mU.uTop.value=S.top;mU.uFib.value.set(S.fib[0],S.fib[1]);}
  if(S.tl){TL.t=S.tlT;S.tl.apply(TL.t);}
  VOL.dirty=true;if(!VOL.on)vNoShadow();
  document.body.dataset.scene=id;
  layerUI();secOptions();exRange();cycUI();scnUI();viewsUI();calcUIR();
}

/* ---------- timeline ---------- */
/* tl = {t0, t1, def, rate (units per second), stages:[{t,h,d}], apply(t), cap(t,i) caption, when(t) short time,
   still: the clouds do not change with the time, so the cloud volume is not recomputed} */
const TL={t:0,play:false};
function tlStage(){const Z=SCE[SCN].tl;if(!Z)return 0;let i=0;Z.stages.forEach((q,k)=>{if(q.t<=TL.t+1e-6)i=k;});return i;}
function tlSet(t){const S=SCE[SCN],Z=S.tl;if(!Z)return;TL.t=clamp(t,Z.t0,Z.t1);S.tlT=TL.t;Z.apply(TL.t);if(!Z.still)VOL.dirty=true;cycUI();}
function tlPlay(on){const Z=SCE[SCN].tl;if(!Z)on=false;if(on&&TL.t>=Z.t1-1e-6)tlSet(Z.t0);TL.play=!!on;VOL.live=!!on;if(Z)cycUI();}
function tlFrame(dt){if(!TL.play)return;const Z=SCE[SCN].tl;if(!Z){TL.play=false;return;}const n=TL.t+dt*Z.rate;if(n>=Z.t1){tlSet(Z.t1);tlPlay(false);}else tlSet(n);}
/* value of a keyframe list [[t,v],...] at t, eased between the keys */
function kf(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i],u=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*u*u*(3-2*u);}return K[K.length-1][1];}
/* the same, but straight lines between the keys */
function kl(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]);}return K[K.length-1][1];}

/* ---------- timeline bar on the stage ---------- */
const cyc=$('#cyc'),cycR=$('#cyc-r'),cycP=$('#cyc-play'),cycC=$('#cyc-cap'),cycK=$('#cyc-tk');
const ICO_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',ICO_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5h3.6v13H7zM13.4 5.5H17v13h-3.6z"/></svg>';
function cycUI(){
  const S=SCE[SCN],Z=S.tl,on=!!Z;if(cyc.hidden===on){cyc.hidden=!on;stage.classList.toggle('hascyc',on);if(booted)calcUIR();}
  if(!on)return;
  if(cycK.dataset.s!==SCN){cycK.dataset.s=SCN;cycK.innerHTML=Z.stages.map(q=>`<i style="left:${((q.t-Z.t0)/(Z.t1-Z.t0)*100).toFixed(2)}%"></i>`).join('');cycR.setAttribute('aria-label',Z.lbl?`${Z.lbl}: ${S.t}`:EN?`Time in the life cycle: ${S.t}`:`Zeitpunkt im Lebenslauf: ${S.t}`);}
  const v=Math.round((TL.t-Z.t0)/(Z.t1-Z.t0)*1000);if(+cycR.value!==v)cycR.value=v;
  /* a long caption first gets a smaller font (13, 12, 11 px) before the end is cut off */
  const i=tlStage(),c=Z.cap(TL.t,i);if(cycC.innerHTML!==c){cycC.innerHTML=c;cycC.style.fontSize='';for(const f of [12,11])if(cycC.scrollWidth>cycC.clientWidth+1)cycC.style.fontSize=f+'px';}
  cycR.setAttribute('aria-valuetext',cycC.textContent);
  const pl=TL.play?'1':'0';if(cycP.dataset.p!==pl){cycP.dataset.p=pl;cycP.innerHTML=TL.play?ICO_PAUSE:ICO_PLAY;cycP.setAttribute('aria-label',TL.play?(EN?'Pause':'Anhalten'):(EN?'Play the life cycle':'Lebenslauf abspielen'));}
  if(!art.hidden)art.querySelectorAll('.stg button').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));
}
cycP.addEventListener('click',()=>tlPlay(!TL.play));
cycR.addEventListener('pointerdown',()=>{if(TL.play)tlPlay(false);VOL.live=true;});
cycR.addEventListener('input',()=>{const Z=SCE[SCN].tl;if(!Z)return;if(TL.play)tlPlay(false);VOL.live=true;tlSet(Z.t0+(Z.t1-Z.t0)*cycR.value/1000);});
cycR.addEventListener('change',()=>{VOL.live=TL.play;});
/* scene buttons in the layer panel */
function scnUI(){const el=$('#scn');$('#scn-w').hidden=Object.keys(SCE).length<2;el.innerHTML=Object.keys(SCE).map(id=>`<button type="button" data-s="${id}" aria-pressed="${id===SCN}">${SCE[id].t}</button>`).join('');}
$('#scn').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.s===SCN)return;const v=SCE[b.dataset.s].v0;applyView(v);setHL([]);owner='';hashSet(v);});

/* ---------- building blocks of the special scenes ---------- */
/* a pool of puffs whose places follow the timeline; unused puffs get size 0 and are skipped */
/* in a cross-section a scene can show only a slab behind the cut (secD units deep, or secD(mode)), so that what lies far behind does not hide it */
function slabOut(x,z){let D=sec.mode!=='off'&&SCE[SCN].secD;if(typeof D==='function')D=D(sec.mode);return D?x*sec.e[0]+z*sec.e[1]<sec.c-D:false;}
function cutOne(m){const a=m.instanceMatrix.array,b=m.userData.m0;
  if(sec.mode==='off')a.set(b);
  else{const e=sec.e,c=sec.c;for(let i=0,n=m.count;i<n;i++){const o=i*16;if(!b[o+15]){a.fill(0,o,o+16);continue;}
    const r=Math.max(Math.hypot(b[o],b[o+1],b[o+2]),Math.hypot(b[o+8],b[o+9],b[o+10]));
    if(Math.abs(b[o+12]*e[0]+b[o+14]*e[1]-c)<r||slabOut(b[o+12],b[o+14]))a.fill(0,o,o+16);else for(let k=0;k<16;k++)a[o+k]=b[o+k];}}
  m.instanceMatrix.needsUpdate=true;}
function pool(n,parent,topic,kind,op,color){
  const m=new THREE.InstancedMesh(puffGeo,mLam(0xffffff,op==null?1:op),n);m.frustumCulled=false;
  const M0=new Float32Array(n*16);m.userData.m0=M0;m.userData.kind=kind||null;m.userData.op=op==null?1:op;m.instanceMatrix.array.fill(0);
  const base=new THREE.Color(color||0xffffff);for(let i=0;i<n;i++)m.setColorAt(i,base);
  PUFF.push(m);parent.add(m);tag(m,topic);
  const C=m.instanceColor.array,br=[base.r,base.g,base.b];
  return {m,n,i:0,
    begin(){this.i=0;},
    add(x,y,z,a,b,c,sh,rot){const i=this.i;if(i>=n||a<0.01||b<0.01||c<0.01)return;this.i=i+1;
      const o=i*16,cs=Math.cos(rot||0),sn=Math.sin(rot||0);
      M0[o]=a*cs;M0[o+1]=0;M0[o+2]=-a*sn;M0[o+3]=0;M0[o+4]=0;M0[o+5]=b;M0[o+6]=0;M0[o+7]=0;M0[o+8]=c*sn;M0[o+9]=0;M0[o+10]=c*cs;M0[o+11]=0;M0[o+12]=x;M0[o+13]=y;M0[o+14]=z;M0[o+15]=1;
      const k=sh==null?1:sh;C[i*3]=br[0]*k;C[i*3+1]=br[1]*k;C[i*3+2]=br[2]*k;},
    end(){M0.fill(0,this.i*16);cutOne(m);m.instanceColor.needsUpdate=true;}};
}
/* ground of a special scene: a sea plane and a land mesh with vertex colours that take the cloud shadows */
function sceneGround(parent,nx,nz){
  const mk=mat=>{const g=new THREE.PlaneGeometry(2*XW,2*ZW,nx,nz).rotateX(-Math.PI/2),c=new Float32Array(g.attributes.position.count*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));const m=new THREE.Mesh(g,mat);parent.add(m);return m;};
  const sea=mk(new THREE.MeshPhongMaterial({vertexColors:true,shininess:40,specular:0x335577})),land=mk(new THREE.MeshLambertMaterial({vertexColors:true}));
  const G={sea,land,sb:new Float32Array(sea.geometry.attributes.position.count*3),lb:new Float32Array(land.geometry.attributes.position.count*3)};
  const cc=[0,0,0];
  /* fl(x,z,c): height of the land in km, or null for sea, and its colour in c; fs(x,z,c): colour of the sea */
  G.paint=(fs,fl)=>{
    const p=land.geometry.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=fl(x,z,cc);p.setY(i,h==null?-0.12:h);G.lb[i*3]=cc[0];G.lb[i*3+1]=cc[1];G.lb[i*3+2]=cc[2];}
    p.needsUpdate=true;land.geometry.computeVertexNormals();
    const q=sea.geometry.attributes.position;
    for(let i=0;i<q.count;i++){fs(q.getX(i),q.getZ(i),cc);G.sb[i*3]=cc[0];G.sb[i*3+1]=cc[1];G.sb[i*3+2]=cc[2];}
    reshade(land,G.lb);reshade(sea,G.sb);};
  return G;
}
/* dark sides under the ground of a special scene */
function sceneBase(parent,color){const m=new THREE.Mesh(new THREE.BoxGeometry(2*XW,1,2*ZW),mBasic(color));m.position.y=-0.52;parent.add(m);return m;}
/* new base colours with the cloud shadows of the last volume update, until the next one is done */
function reshade(M,B){const c=M.geometry.attributes.color,s=M.userData.sh;
  if(!VOL.on||!s||s.length!==B.length/3)c.array.set(B);else for(let i=0;i<s.length;i++){c.array[i*3]=B[i*3]*s[i];c.array[i*3+1]=B[i*3+1]*s[i];c.array[i*3+2]=B[i*3+2]*s[i];}
  c.needsUpdate=true;}
/* height scale with flight levels at one corner of a special scene */
/* in a cross-section the scale moves to the left edge of the visible part of the cut (see placeScale) */
function sceneScale(layer,fls,top,x,z){
  const g=new THREE.Group(),mat=mLam('#f3f6fa'),lab=[];L[layer].g.add(g);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,top,8),mat);pole.position.set(x,top/2,z);g.add(pole);
  const tk=[];for(let km=1;km<top;km++)tk.push(x,km,z,x+0.18,km,z);
  fls.forEach(f=>{const m=f*30.48,km=m/1000;tk.push(x,km,z,x+0.45,km,z,x,km,z,x,km,z+0.4);
    const o=addLabel(`FL${String(f).padStart(3,'0')} · ${Math.round(isaP(m))} hPa`,[x+0.5,km,z],layer,'isa',[100,300,450].includes(f)?1:2,'',null,99);o.an='l';o.p0=o.p.clone();lab.push(o);});
  g.add(new THREE.LineSegments(geoFrom(tk),mLine('#ffffff',0.9)));
  return {place(px,pz,G){const dx=px==null?0:px-x,dz=pz==null?0:pz-z;g.position.set(dx,0,dz);for(const o of lab){if(G)o.p.set(px+G.r[0]*0.45,o.p0.y,pz+G.r[1]*0.45);else o.p.set(o.p0.x+dx,o.p0.y,o.p0.z+dz);}}};
}
/* colour helper: mix of two hex colours into c */
const hexA=h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b];};
function mixC(c,a,b,t){c[0]=a[0]+(b[0]-a[0])*t;c[1]=a[1]+(b[1]-a[1])*t;c[2]=a[2]+(b[2]-a[2])*t;return c;}
