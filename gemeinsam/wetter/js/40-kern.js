function init(){
const stage=$('#stage'),cv=$('#gl'),labelsEl=$('#labels'),tip=$('#tip'),art=$('#art');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.localClippingEnabled=true;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(42,1,0.1,400);
camera.position.set(7,15,20);
const controls=new THREE.OrbitControls(camera,cv);
Object.assign(controls,{enableDamping:true,dampingFactor:0.08,maxPolarAngle:Math.PI*0.49,minDistance:2.5,maxDistance:75*K,screenSpacePanning:true,rotateSpeed:0.7});
controls.target.set(0,1.5,0);
controls.addEventListener('start',()=>{userMoved=true;});
scene.add(new THREE.HemisphereLight(0xe8f3ff,0x5a4b3b,0.72));
const sun=new THREE.DirectionalLight(0xfff4e2,0.62);sun.position.set(-8,20,14);scene.add(sun);
const world=new THREE.Group();scene.add(world);
let EX=0.5,anim=!RM;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const DOMAIN=[new THREE.Plane(V3(1,0,0),XW+0.01),new THREE.Plane(V3(-1,0,0),XW+0.01),new THREE.Plane(V3(0,0,1),ZW+0.01),new THREE.Plane(V3(0,0,-1),ZW+0.01)];
const mBasic=(c,o=1,x={})=>new THREE.MeshBasicMaterial(Object.assign({color:c,transparent:o<1,opacity:o,depthWrite:o>=1,side:THREE.DoubleSide,clippingPlanes:DOMAIN},x));
const mLam=(c,o=1,x={})=>new THREE.MeshLambertMaterial(Object.assign({color:c,transparent:o<1,opacity:o,depthWrite:o>=1,clippingPlanes:DOMAIN},x));
/* rain curtain: the map gives the streaks (alpha), RGBA vertex colours fade the curtain, and the surface thins out where it turns away
   from the view (|n·v|^k), so a cylinder or lathe of rain shows no hard rim. The colour is the emissive one: rain does not need light. */
const mRain=(map,c,o,k=1)=>{const m=new THREE.MeshLambertMaterial({map,color:'#000',emissive:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,vertexColors:true,clippingPlanes:DOMAIN});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>\n\t{float nv=clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.0,1.0);gl_FragColor.a*=pow(nv,${k.toFixed(2)});}`);};
  m.customProgramCacheKey=()=>'rain'+k.toFixed(2);return m;};
const mLine=(c,o=1)=>new THREE.LineBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o>=1,clippingPlanes:DOMAIN});
function geoFrom(pos,idx,col,cs){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(col,cs||3));if(idx)g.setIndex(idx);return g;}
const pick=[];
const tag=(o,topic,sheet)=>{o.userData.topic=topic;if(sheet)o.userData.sheet=true;pick.push(o);return o;};


/* saved state: one entry per app in localStorage (APP.store); a new app takes the shared settings and its lessons' progress from the first weather model */
let saved={};try{saved=JSON.parse(localStorage.getItem(APP.store)||'null');}catch(e){saved=null;}
if(!saved||typeof saved!=='object'){saved={};try{const o=JSON.parse(localStorage.getItem('wetter3d-v1')||'{}')||{};if(APP.store!=='wetter3d-v1'){for(const k of ['vo','bg','an'])if(k in o)saved[k]=o[k];if(o.lp&&typeof o.lp==='object'){saved.lp={};for(const id in o.lp)if(LES.some(l=>l.id===id))saved.lp[id]=o.lp[id];}}}catch(e){}}
const L={};
if(typeof saved.ex==='number')EX=clamp(saved.ex,0.05,3);
if(typeof saved.an==='boolean')anim=saved.an;
let volWant=saved.vo!==false,bare=saved.bg===true,booted=false,lgSave=LANG,tabSave=typeof saved.tb==='string'?saved.tb:'les',PROG=saved.lp&&typeof saved.lp==='object'?saved.lp:{};
world.scale.y=EX;
/* the start page (index.html in the main folder) reads the progress of every model from 'ar-lessons:<folder>': lessons passed here
   (best quiz at least 75 %, as passed() in the menu) go there too */
const lesSync=()=>{try{const d={};for(const l of LES){const r=PROG[l.id];if(r&&r.n&&r.b/r.n>=0.75)d[l.id]=true;}localStorage.setItem('ar-lessons:'+APP.id,JSON.stringify({done:d,cur:null}));}catch(e){}};
function save(){try{const l={};for(const k in L)if(L[k].s&&k!=='secp')l[k]=L[k].on;localStorage.setItem(APP.store,JSON.stringify({l,ex:EX,an:anim,vo:volWant,bg:bare,lg:lgSave,tb:tabSave,lp:PROG}));}catch(e){}lesSync();}
lesSync();

/* ---------- polylines and fields ---------- */
function dens(P,step){const c=new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],0,p[1])),false,'centripetal');const n=Math.max(2,Math.ceil(c.getLength()/step));return c.getSpacedPoints(n).map(v=>[v.x,v.z]);}
function samples(P,y,n){const c=new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],0,p[1])),false,'centripetal');const pts=c.getSpacedPoints(n);return pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const t=i/n;return {x:p.x,y:typeof y==='function'?y(t):y,z:p.z,nx:tz,nz:-tx,tx,tz,t};});}
function pinfo(x,z,P){let best=1e9,side=1,s=0,acc=0,over=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],ex=P[i+1][0]-ax,ez=P[i+1][1]-az,L2=ex*ex+ez*ez,Ln=Math.sqrt(L2);if(Ln<1e-6)continue;const tu=((x-ax)*ex+(z-az)*ez)/L2,t=clamp(tu,0,1),dx=x-(ax+ex*t),dz=z-(az+ez*t),d=Math.hypot(dx,dz);if(d<best){best=d;s=acc+t*Ln;side=(dx*ez-dz*ex)>=0?1:-1;over=(i===P.length-2&&tu>1)?(tu-1)*Ln:0;}acc+=Ln;}return {d:best,s,side,over,len:acc};}
function plen(P){let a=0;for(let i=0;i<P.length-1;i++)a+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);return a;}
function along(P,s){let acc=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],ex=P[i+1][0]-ax,ez=P[i+1][1]-az,Ln=Math.hypot(ex,ez)||1e-6;if(s<=acc+Ln||i===P.length-2){const t=clamp((s-acc)/Ln,0,1);return {x:ax+ex*t,z:az+ez*t,tx:ex/Ln,tz:ez/Ln};}acc+=Ln;}return {x:P[0][0],z:P[0][1],tx:1,tz:0};}

/* ---------- labels ---------- */
const LBL=[];
function addLabel(text,p,layer,topic,pri,cls,color,far){
  const key=text;if(EN&&LBL_EN[text]!=null)text=LBL_EN[text];
  const el=document.createElement('button');el.type='button';el.className='lb'+(cls?' '+cls:'');
  if(cls==='big'){el.textContent=text[0];const sm=document.createElement('small');sm.textContent=text.slice(1);el.appendChild(sm);}else el.textContent=text;
  el.style.setProperty('--c',color||(topic&&TOP[topic]?TOP[topic].c:'#fff'));
  el.style.display='none';if(pri>1)el.tabIndex=-1;
  el.addEventListener('click',e=>{e.stopPropagation();if(topic)openTopic(topic,true);});
  labelsEl.appendChild(el);
  const o={el,key,p:V3(p[0],p[1],p[2]),layer,topic,pri:pri||1,w:0,h:0,vis:false,hl:false,far:far||(pri>1?24*K:999)};LBL.push(o);return o;
}


/* ---------- puff clouds ---------- */
const puffGeo=new THREE.IcosahedronGeometry(1,1),PUFF=[];
function puffSet(topic,op,color,kind){
  const list=[];
  return {list,add(x,y,z,a,b,c,sh,rot){list.push([x,y,z,a,b,c,sh==null?1:sh,rot||0]);},
  build(parent){if(!list.length)return null;const o=op==null?1:op;
    const m=new THREE.InstancedMesh(puffGeo,mLam(0xffffff,o),list.length);m.frustumCulled=false;
    const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=V3(0,0,0),p=V3(0,0,0),c=new THREE.Color(),base=new THREE.Color(color||0xffffff);
    list.forEach((a,i)=>{p.set(a[0],a[1],a[2]);s.set(a[3],a[4],a[5]);q.setFromEuler(e.set(0,a[7],0));M.compose(p,q,s);m.setMatrixAt(i,M);c.copy(base).multiplyScalar(a[6]);m.setColorAt(i,c);});
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.userData.m0=m.instanceMatrix.array.slice();m.userData.kind=kind||null;m.userData.op=o;PUFF.push(m);
    parent.add(m);tag(m,topic);return m;}};
}
const shadeY=(y,b,t,lo)=>(lo==null?0.62:lo)+(1-(lo==null?0.62:lo))*clamp((y-b)/Math.max(0.1,t-b),0,1);
function tower(S,x,z,base,top,R,dx,dz,step){
  for(let y=base+0.3;y<=top-0.2;y+=(step||0.8)){const f=(y-base)/(top-base),cx=x+(dx||0)*f,cz=z+(dz||0)*f,r=R*(1-0.18*f),sh=shadeY(y,base,top);
    const j=rr(0.88,1.12);S.add(cx,y,cz,r*0.82*j,0.72,r*0.82*j,sh);
    for(let k=0;k<3;k++){const a=k/3*6.283+rr(0,1.5);S.add(cx+Math.cos(a)*r*0.55,y+rr(-0.25,0.25),cz+Math.sin(a)*r*0.55,r*0.58*j,0.62,r*0.58*j,sh);}}
}
function anvil(S,x,z,y,len,ux,uz,w0,w1,lo){
  const px=-uz,pz=ux;
  for(let t=0;t<=len;t+=0.24){const w=lerp(w0,w1,t/len),n=Math.max(2,Math.round(w*2.6));
    for(let k=0;k<n;k++){const o=rr(-w,w);S.add(x+ux*t+px*o,y+rr(-0.25,0.2)-t*0.05,z+uz*t+pz*o,rr(0.32,0.48),rr(0.26,0.38),rr(0.32,0.48),rr(lo||0.88,1));}}
}
/* rain streaks: arr from the scene, [x0,y0,z0,x1,y1,z1,...] */
function rainMesh(arr,parent,topic,col){if(!arr.length)return;const m=new THREE.LineSegments(geoFrom(arr),mLine(col||'#7fa6d4',0.6));parent.add(m);}

/* ---------- arrows ---------- */
function flatArrow(pts,w,col,parent,topic,yOff,yFix,hf){
  const Y=(x,z)=>yFix!=null?yFix:(hf?hf(x,z):0)+yOff,pos=[],n=pts.length,Lp=[],Rp=[];
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const x=pts[i][0],z=pts[i][1],y=Y(x,z);Lp.push([x+tz*w/2,y,z-tx*w/2]);Rp.push([x-tz*w/2,y,z+tx*w/2]);}
  const tri=(a,b,c)=>pos.push(...a,...b,...c);
  for(let i=0;i<n-1;i++){tri(Lp[i],Rp[i],Lp[i+1]);tri(Rp[i],Rp[i+1],Lp[i+1]);}
  const e=pts[n-1],p=pts[n-2];let tx=e[0]-p[0],tz=e[1]-p[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const hw=w*1.7,hl=w*2.8,y=Y(e[0],e[1]);
  tri([e[0]+tz*hw,y,e[1]-tx*hw],[e[0]-tz*hw,y,e[1]+tx*hw],[e[0]+tx*hl,y,e[1]+tz*hl]);
  const m=new THREE.Mesh(geoFrom(pos),mBasic(col,1,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));parent.add(m);tag(m,topic);
}
function vArrow(x,z,y0,y1,col,parent,topic,r){
  r=r||0.05;const up=y1>y0,hl=Math.min(1.1,Math.abs(y1-y0)*0.25),len=Math.abs(y1-y0)-hl,mat=mLam(col);
  const cyl=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,10),mat);cyl.position.set(x,up?y0+len/2:y0-len/2,z);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(r*2.8,hl,14),mat);cone.position.set(x,up?y1-hl/2:y1+hl/2,z);if(!up)cone.rotation.x=Math.PI;
  parent.add(cyl,cone);tag(cyl,topic);tag(cone,topic);
}
function tubeArrow(pts,r,col,parent,topic){
  const c=new THREE.CatmullRomCurve3(pts.map(p=>V3(p[0],p[1],p[2])));const mat=mLam(col);
  const t=new THREE.Mesh(new THREE.TubeGeometry(c,pts.length*8,r,6,false),mat);parent.add(t);tag(t,topic);
  const e=c.getPoint(1),d=c.getTangent(1).normalize();const cone=new THREE.Mesh(new THREE.ConeGeometry(r*2.8,r*7,12),mat);
  cone.position.copy(e).addScaledVector(d,r*3);cone.quaternion.setFromUnitVectors(V3(0,1,0),d);parent.add(cone);tag(cone,topic);
}

/* ---------- particle systems ---------- */
/* round, soft heads of the particles (a square dot of 2–3 px looked like noise) */
let DOTT=null;function dotTex(){if(DOTT)return DOTT;const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.45,'rgba(255,255,255,0.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return DOTT=new THREE.CanvasTexture(c);}
const SYS=[];
function psys(layer,n,parent,initF,stepF){
  const pos=new Float32Array(n*6),col=new Float32Array(n*8),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,4));
  const ls=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,clippingPlanes:DOMAIN}));
  const pt=new THREE.Points(g,new THREE.PointsMaterial({size:3.4,map:dotTex(),alphaTest:0.02,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,clippingPlanes:DOMAIN}));
  ls.frustumCulled=pt.frustumCulled=false;parent.add(ls,pt);
  const S=[];for(let i=0;i<n;i++){const s={x:0,y:0,z:0,tx:0,ty:0,tz:0,a:0,r:1,g:1,b:1};initF(s,true);S.push(s);}
  const o={layer,update(dt){for(let i=0;i<n;i++){const s=S[i];stepF(s,dt);const b=i*6,c=i*8;pos[b]=s.x;pos[b+1]=s.y;pos[b+2]=s.z;pos[b+3]=s.tx;pos[b+4]=s.ty;pos[b+5]=s.tz;col[c]=col[c+4]=s.r;col[c+1]=col[c+5]=s.g;col[c+2]=col[c+6]=s.b;col[c+3]=s.a;col[c+7]=0;}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;}};
  o.update(0.0001);SYS.push(o);return o;
}


/* ---------- shapes ---------- */
function ring(parent,x,z,r,y,col,op){const pts=[];for(let k=0;k<=64;k++){const a=k/64*6.2832;pts.push(V3(x+Math.cos(a)*r,y,z+Math.sin(a)*r));}const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),mLine(col,op));parent.add(l);}
function ellTube(S,rh,rv,col,op,parent,topic,ro){
  const seg=20,pos=[],idx=[];
  S.forEach((s,i)=>{const a=rh(s,i),b=rv(s,i);for(let j=0;j<=seg;j++){const t=j/seg*6.2832;pos.push(s.x+s.nx*Math.cos(t)*a,s.y+Math.sin(t)*b,s.z+s.nz*Math.cos(t)*a);}});
  for(let i=0;i<S.length-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1);}
  const g=geoFrom(pos,idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mLam(col,op,{side:THREE.DoubleSide}));m.renderOrder=ro;parent.add(m);tag(m,topic);return m;
}
function sheet(fn,nx,nz,colA,colB,lo,hi,op,layer,topic,gridStep,lineCol){
  const geo=new THREE.PlaneGeometry(2*XW,2*ZW,Math.round(nx*K),Math.round(nz*K));geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,col=new Float32Array(p.count*3),ca=new THREE.Color(colA),cb=new THREE.Color(colB),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const y=fn(p.getX(i),p.getZ(i));p.setY(i,y);c.copy(ca).lerp(cb,clamp((y-lo)/(hi-lo),0,1));col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,clippingPlanes:DOMAIN}));m.renderOrder=5;L[layer].g.add(m);tag(m,topic,true);
  const ln=[];
  for(let x=-XW;x<=XW+0.001;x+=gridStep)for(let z=-ZW;z<ZW-0.001;z+=0.2)ln.push(x,fn(x,z)+0.01,z,x,fn(x,z+0.2)+0.01,z+0.2);
  for(let z=-ZW;z<=ZW+0.001;z+=gridStep)for(let x=-XW;x<XW-0.001;x+=0.2)ln.push(x,fn(x,z)+0.01,z,x+0.2,fn(x+0.2,z)+0.01,z);
  const l=new THREE.LineSegments(geoFrom(ln),mLine(lineCol,0.32));l.renderOrder=5;L[layer].g.add(l);
}

/* ---------- foehn calculator (topics with calc): south side, ridge, north side ---------- */
const F={t:14,td:6,zs:200,zc:3000,zl:450};
function fcalc(){const {t,td,zs,zc,zl}=F,lcl=zs+125*Math.max(0,t-td),cloud=lcl<zc;let tl=null,tc;
  if(cloud){tl=t-(lcl-zs)/100;tc=tl-(zc-lcl)*0.0065;}else tc=t-(zc-zs)/100;
  const tn=tc+(zc-zl)/100,tdn=cloud?tc+0.18*(zc-zl)/100:td-0.18*(zc-zs)/100+0.18*(zc-zl)/100;
  return {lcl,tl,tc,tn,tdn,cloud,eff:tn-(t-(zl-zs)/100)};}
/* numbers for the lesson and topic texts: the scenes add theirs */
const NUM={};
const nums=()=>Object.assign({ex:Math.round(EX*SCE[SCN].km)},NUM);

/* ---------- cross-sections ---------- */
/* section geometry: keep the side where p·e <= c, look from +e; r = left-to-right along the cut. A scene can add its own directions to SECM. */
const SECM={ns:[0,1],we:[1,0]};
const sec={mode:'off',c:0,e:null,sl:null},secPlane=new THREE.Plane();
function secSeg(){const e=sec.e,r=[e[1],-e[0]],ox=sec.c*e[0],oz=sec.c*e[1];let s0=-1e9,s1=1e9;
  for(const [o,d,M] of [[ox,r[0],XW],[oz,r[1],ZW]]){if(Math.abs(d)<1e-9)continue;let p=(-M-o)/d,q=(M-o)/d;if(p>q){const t=p;p=q;q=t;}s0=Math.max(s0,p);s1=Math.min(s1,q);}
  return {e,r,s0,s1,ox,oz};}
const clipOut=p=>sec.mode!=='off'&&p.x*sec.e[0]+p.z*sec.e[1]>sec.c+0.02;
function cutPuffs(){const on=sec.mode!=='off',e=sec.e,c=sec.c;
  for(const m of PUFF){const a=m.instanceMatrix.array,b=m.userData.m0;let ch=false;
    for(let i=0,n=m.count;i<n;i++){const o=i*16;let hide=false;
      if(on){const r=Math.max(Math.hypot(b[o],b[o+1],b[o+2]),Math.hypot(b[o+8],b[o+9],b[o+10]));hide=Math.abs(b[o+12]*e[0]+b[o+14]*e[1]-c)<r||slabOut(b[o+12],b[o+14]);}
      if(hide){if(a[o+15]!==0){a.fill(0,o,o+16);ch=true;}}else if(a[o+15]===0){for(let k=0;k<16;k++)a[o+k]=b[o+k];ch=true;}}
    if(ch)m.instanceMatrix.needsUpdate=true;}}
/* the height scale moves to the left edge of the visible part of the cut; a scene can place it itself (scalePlace) */
function placeScale(){const S=SCE[SCN];if(S.scalePlace)return S.scalePlace();const o=S.scaleObj;if(!o)return;
  if(sec.mode==='off')o.place();else{const G=secSeg(),s0=sec.sl!=null?clamp(sec.sl,G.s0,G.s1-1):G.s0+0.4;o.place(G.ox+s0*G.r[0]-G.e[0]*0.03,G.oz+s0*G.r[1]-G.e[1]*0.03,G);}}
/* a scene can draw its own section panel (secDraw); otherwise the 3D model itself is cut */
function drawSection(){const S=SCE[SCN];if(S.secDraw)S.secDraw();else placeScale();}
/* default position of a section of the current scene */
const secAt=m=>(SCE[SCN].secC||(()=>0))(m);
/* ---------- section, flight, labels ---------- */
function secOut(){const m=sec.mode,v=Math.round(Math.abs(sec.c)*SCE[SCN].km),o=$('#secpos-o'),n=sec.c<0;
  o.textContent=EN?(v===0?'Centre':`${v} km ${m==='ns'?(n?'north':'south'):m==='we'?(n?'west':'east'):(n?'north-west':'south-east')} of centre`):(v===0?'Mitte':`${v} km ${m==='ns'?(n?'nördlich':'südlich'):m==='we'?(n?'westlich':'östlich'):(n?'nordwestlich':'südöstlich')} der Mitte`);}
function setSection(mode,c){
  if(mode!=='off'&&!SECM[mode])mode='off';
  if(mode!==sec.mode)sec.sl=null;sec.mode=mode;if(c!=null)sec.c=c;const w=$('#secpos-w'),r=$('#secpos');
  if(mode==='off'){renderer.clippingPlanes=[];w.hidden=true;sec.e=null;}
  else{const e=sec.e=SECM[mode];let lo=1e9,hi=-1e9;for(const [x,z] of [[-XW,-ZW],[XW,-ZW],[-XW,ZW],[XW,ZW]]){const d=x*e[0]+z*e[1];lo=Math.min(lo,d);hi=Math.max(hi,d);}
    lo+=0.25;hi-=0.25;r.min=lo.toFixed(2);r.max=hi.toFixed(2);sec.c=clamp(sec.c,lo,hi);r.value=sec.c;w.hidden=false;
    secPlane.set(V3(-e[0],0,-e[1]),sec.c);renderer.clippingPlanes=[secPlane];secOut();}
  if(SCE[SCN].secD)VOL.dirty=true;
  $('#sec').value=mode;cutPuffs();drawSection();
}
let fl=null;
function fly(p,t,instant){if(instant){camera.position.copy(p);controls.target.copy(t);controls.update();fl=null;return;}fl={p0:camera.position.clone(),p1:p,t0:controls.target.clone(),t1:t,s:performance.now(),d:1100};}
function stepFly(now){const k=clamp((now-fl.s)/fl.d,0,1),e=k<0.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;camera.position.lerpVectors(fl.p0,fl.p1,e);controls.target.lerpVectors(fl.t0,fl.t1,e);if(k>=1)fl=null;}
let curView='over',userMoved=false,viewOv={};
const FC=new THREE.PerspectiveCamera(),fv=V3(0,0,0);
/* box [x0,z0,x1,z1]: the part of the ground to fit (a view's box, else the scene's fitB [half width, half depth], else the whole slab) */
function fitDist(t,dir,top,box){
  FC.fov=camera.fov;FC.aspect=camera.aspect;FC.near=0.1;FC.far=2000;FC.updateProjectionMatrix();
  const fb=SCE[SCN]&&SCE[SCN].fitB,B=box||(fb?[-fb[0],-fb[1],fb[0],fb[1]]:[-XW,-ZW,XW,ZW]);
  const P=[];for(const x of [B[0],B[2]])for(const z of [B[1],B[3]])for(const y of [-0.3,top*EX])P.push(V3(x,y,z));
  const W=Math.max(1,stage.clientWidth),H=Math.max(1,stage.clientHeight),mx=1-2*14/W,yt=1-2*Math.min(84,H*0.16)/H,yb=-1+2*Math.min(70,H*0.14)/H;
  let lo=2,hi=400;
  for(let i=0;i<26;i++){const d=(lo+hi)/2;FC.position.copy(t).addScaledVector(dir,d);FC.lookAt(t);FC.updateMatrixWorld();
    let ok=true;for(const q of P){fv.copy(q).project(FC);if(fv.z>1||fv.z<-1||Math.abs(fv.x)>mx||fv.y>yt||fv.y<yb){ok=false;break;}}
    if(ok)hi=d;else lo=d;}
  return Math.min(hi,controls.maxDistance);
}
/* height in px of the controls at the bottom of the stage (views row, timeline, lesson bar) */
function botInset(){const sr=stage.getBoundingClientRect();if(!sr.height)return 0;let top=sr.bottom;
  for(const id of ['#views','#cyc','#lbar']){const el=$(id);if(!el||el.hidden)continue;const r=el.getBoundingClientRect();if(r.height&&r.bottom>sr.bottom-0.5*sr.height&&r.top<top)top=r.top;}
  return Math.max(0,sr.bottom-top);}
function viewCam(V){
  let t,p;
  if(V.sec){/* on small stages the title block covers a good part of the top: keep the section below it */
    const H=stage.clientHeight,fi=H?clamp(topInset()/H,0,0.3):0,f=fi<0.12?0:fi;
    const S=secSeg(),len=S.s1-S.s0,tn=Math.tan(camera.fov*Math.PI/360),ph=(V.secTop||SCE[SCN].top)*EX,dH=ph*(f?1.12:camera.aspect<1?1.6:1.3)/(2*tn*(1-f)),dW=(len/2+1.2)/(tn*camera.aspect);
    let d=Math.max(dH,dW),sm=(S.s0+S.s1)/2;
    sec.sl=null;if(dW>dH*(f?1.2:1.7)){d=dH*(f?1:1.15)*(V.zoom||1);const hw=tn*camera.aspect*d;sm=clamp((V.c[0]-S.ox)*S.r[0]+(V.c[2]-S.oz)*S.r[1]+(V.sh||0),S.s0+hw-0.6,S.s1-hw+0.6);sec.sl=Math.max(S.s0,sm-hw*0.86);}placeScale();
    /* the timeline, the lesson bar and the views row cover the bottom of the stage: centre the section in the band above them, the ground always visible */
    const bi=H?clamp(botInset()/H,0,0.45):0,ty=Math.min(ph*0.47+(f-bi)*d*tn,(1-2*bi)*d*tn-0.03*ph);
    t=V3(S.ox+sm*S.r[0],ty,S.oz+sm*S.r[1]);p=t.clone().add(V3(S.e[0]*d,d*0.16,S.e[1]*d));}
  else{const k=camera.aspect<0.8?1.6:camera.aspect<1.25?1.25:1;t=V3(V.c[0],V.c[1]*EX,V.c[2]);
    if(V.fit){const dir=V3(V.o[0],V.o[1],V.o[2]).normalize();p=t.clone().addScaledVector(dir,fitDist(t,dir,V.fit,V.box));}
    else p=t.clone().add(V3(V.o[0]*k,V.o[1]*k,V.o[2]*k));}
  return [p,t];
}
/* re-frame the current preset after the stage changes size, unless the user has moved the camera since */
function refit(instant){if(!curView||userMoved||!VIEWS[curView])return;const V0=VIEWS[curView],V=viewOv.sec!==undefined?Object.assign({},V0,{sec:viewOv.sec==='off'?null:viewOv.sec}):V0;const [p,t]=viewCam(V);fly(p,t,instant||RM);}
/* ov: changes for a lesson step: on/off extra layers, ex height factor, sec cross-section ('off' or [mode,c]) */
function applyView(id,instant,keep,ov){
  const V0=VIEWS[id];if(!V0)return;if(V0.s!==SCN)setScene(V0.s);curView=id;markView(id);ov=ov||{};
  const V=ov.sec!==undefined?Object.assign({},V0,{sec:ov.sec==='off'?null:ov.sec}):V0;
  if(!keep&&V.show){const on=new Set(V.show.concat(ov.on||[]));(ov.off||[]).forEach(k=>on.delete(k));SCE[SCN].keys.forEach(k=>setLayer(k,on.has(k)));}
  if(!keep)setEX(ov.ex||V.ex||SCE[SCN].ex||0.5);
  if(V.sec)setSection(V.sec[0],V.sec[1]!=null?V.sec[1]:secAt(V.sec[0]));else setSection('off');
  const [p,t]=viewCam(V);
  fly(p,t,instant||RM);userMoved=false;viewOv=ov;
}
const v=V3(0,0,0),placed=[];let UIR=[];
function updLabels(){
  const W=stage.clientWidth,Hh=stage.clientHeight,list=[];placed.length=0;for(const q of UIR)placed.push(q);
  const cc=sec.mode!=='off'&&camera.position.x*sec.e[0]+camera.position.z*sec.e[1]>sec.c;
  for(const o of LBL){
    const Lo=L[o.layer];let ok=L.labels.on&&Lo.on&&(Lo.s===SCN||Lo.s==='*')&&(!o.vf||o.vf());
    if(ok){v.copy(o.p);v.y*=EX;if(clipOut(v)||(sec.mode!=='off'&&o.nosec)||(cc&&o.layer!=='secp'&&o.layer!=='scale'&&v.x*sec.e[0]+v.z*sec.e[1]<sec.c-2.2))ok=false;else{o.d=v.distanceTo(camera.position);if(o.d>o.far&&!o.hl)ok=false;else{v.project(camera);if(v.z>1||Math.abs(v.x)>1.05||Math.abs(v.y)>1.05)ok=false;else{o.sx=(v.x+1)/2*W;o.sy=(1-v.y)/2*Hh;}}}}
    if(ok)list.push(o);else if(o.vis){o.el.style.display='none';o.vis=false;}
  }
  list.sort((a,b)=>(a.hl?0:a.pri)-(b.hl?0:b.pri)||a.d-b.d);
  for(const o of list){
    if(!o.vis){o.el.style.display='';o.vis=true;}
    if(!o.w){o.w=o.el.offsetWidth;o.h=o.el.offsetHeight;}
    const x=clamp(o.an==='l'?o.sx+4:o.sx-o.w/2,4,W-o.w-4);let y=o.an==='l'?o.sy-o.h/2:o.an==='b'?o.sy+4:o.sy-o.h-4;
    /* a label that would stick out above or below the stage moves to the other side of its point; if it still does not fit, it is hidden rather than cut */
    if(y<2)y=o.an==='l'?2:o.sy+4;else if(y+o.h>Hh-2)y=o.an==='l'?Hh-2-o.h:o.sy-o.h-4;
    let hit=y<2||y+o.h>Hh-2;if(!hit)for(const q of placed)if(x<q[2]+3&&x+o.w>q[0]-3&&y<q[3]+2&&y+o.h>q[1]-2){hit=true;break;}
    if(hit){o.el.style.display='none';o.vis=false;continue;}
    placed.push([x,y,x+o.w,y+o.h]);o.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  }
}

