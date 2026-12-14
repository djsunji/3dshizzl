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
const mLine=(c,o=1)=>new THREE.LineBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o>=1,clippingPlanes:DOMAIN});
function geoFrom(pos,idx,col,cs){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(col,cs||3));if(idx)g.setIndex(idx);return g;}
const pick=[];
const tag=(o,topic,sheet)=>{o.userData.topic=topic;if(sheet)o.userData.sheet=true;pick.push(o);return o;};

/* saved state */
let saved={};try{saved=JSON.parse(localStorage.getItem('wetter3d-v1')||'{}')||{};}catch(e){saved={};}
const L={};
/* everything of the Central Europe scene hangs in euRoot; the special weather systems have their own roots */
const euRoot=new THREE.Group();world.add(euRoot);
LAYERS.forEach(([,items])=>items.forEach(([k,n,d,t,c])=>{const g=new THREE.Group();euRoot.add(g);const on=saved.l&&k in saved.l?!!saved.l[k]:!(k==='fzl'||k==='surf');g.visible=on;L[k]={g,n,t,c,on,s:k==='labels'?'*':'eu'};}));
if(typeof saved.ex==='number')EX=clamp(saved.ex,0.2,1);
if(typeof saved.an==='boolean')anim=saved.an;
let volWant=saved.vo!==false,bare=saved.bg===true,booted=false,lgSave=LANG,tabSave=typeof saved.tb==='string'?saved.tb:'les',PROG=saved.lp&&typeof saved.lp==='object'?saved.lp:{};
world.scale.y=EX;
function save(){try{const l={};for(const k in L)if(L[k].s&&k!=='secp')l[k]=L[k].on;localStorage.setItem('wetter3d-v1',JSON.stringify({l,ex:EX,an:anim,vo:volWant,bg:bare,lg:lgSave,tb:tabSave,lp:PROG}));}catch(e){}}

/* ---------- polylines and fields ---------- */
function dens(P,step){const c=new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],0,p[1])),false,'centripetal');const n=Math.max(2,Math.ceil(c.getLength()/step));return c.getSpacedPoints(n).map(v=>[v.x,v.z]);}
function samples(P,y,n){const c=new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],0,p[1])),false,'centripetal');const pts=c.getSpacedPoints(n);return pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const t=i/n;return {x:p.x,y:typeof y==='function'?y(t):y,z:p.z,nx:tz,nz:-tx,tx,tz,t};});}
function pinfo(x,z,P){let best=1e9,side=1,s=0,acc=0,over=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],ex=P[i+1][0]-ax,ez=P[i+1][1]-az,L2=ex*ex+ez*ez,Ln=Math.sqrt(L2);if(Ln<1e-6)continue;const tu=((x-ax)*ex+(z-az)*ez)/L2,t=clamp(tu,0,1),dx=x-(ax+ex*t),dz=z-(az+ez*t),d=Math.hypot(dx,dz);if(d<best){best=d;s=acc+t*Ln;side=(dx*ez-dz*ex)>=0?1:-1;over=(i===P.length-2&&tu>1)?(tu-1)*Ln:0;}acc+=Ln;}return {d:best,s,side,over,len:acc};}
function plen(P){let a=0;for(let i=0;i<P.length-1;i++)a+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);return a;}
function along(P,s){let acc=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],ex=P[i+1][0]-ax,ez=P[i+1][1]-az,Ln=Math.hypot(ex,ez)||1e-6;if(s<=acc+Ln||i===P.length-2){const t=clamp((s-acc)/Ln,0,1);return {x:ax+ex*t,z:az+ez*t,tx:ex/Ln,tz:ez/Ln};}acc+=Ln;}return {x:P[0][0],z:P[0][1],tx:1,tz:0};}

const LOW={x:-4.3*K,z:-5.2*K},HA={x:-10.4*K,z:6.6*K},HE={x:10.6*K,z:-4.6*K},TP=kk([-2.1,-4.3]);
const OCd=dens([[-4.3,-5.2],[-3.4,-5.45],[-2.6,-5.05]].map(kk).concat([TP]),0.2);
const WFd=dens([TP].concat([[-0.2,-4.0],[1.8,-3.4],[3.6,-2.4],[5.2,-1.1],[6.4,0.4]].map(kk)),0.2);
const CFd=dens([TP].concat([[-2.5,-2.6],[-3.3,-0.8],[-4.5,1.2],[-5.9,3.2],[-7.2,5.2],[-8.1,7.4]].map(kk)),0.2);
const JS=samples([[-12.6,6.6],[-9.6,3.9],[-6.9,1.2],[-4.3,-1.4],[-1.6,-3.5],[1.6,-5.3],[5.2,-6.5],[9,-7.1],[12.6,-7.5]].map(kk),t=>9.2+0.25*Math.sin(Math.PI*t),180);
const STs=samples([[1.2,7.9],[4.5,7.1],[8.2,6.6],[12.6,6.3]].map(kk),11.6,80);
const JETd=JS.map(s=>[s.x,s.z]),STJd=STs.map(s=>[s.x,s.z]);
const sk=t=>Math.exp(-(((t-0.47)/0.15)**2));
const SW=100/150,SC=100/80,WK=0.8,WB=[3.0*WK,5.6*WK,8.0*WK,10.6*WK];
function dome(x,z){const w=pinfo(x,z,WFd),c=pinfo(x,z,CFd);const dw=w.side>0?w.d*SW*Math.exp(-(w.over*w.over)/2):0;const dc=c.side<0?c.d*SC:0;return Math.max(dw,dc);}
function P(x,z){
  const X=x/K,Z=z/K,q=(a,b)=>((X-a/K)**2+(Z-b/K)**2);
  let p=1012+0.35*Z;
  p-=34/(1+q(LOW.x,LOW.z)/5.5);
  p+=20*Math.exp(-q(HA.x,HA.z)/22);
  p+=11*Math.exp(-q(HE.x,HE.z)/14);
  const ax=Math.exp(-(((X-3.2)/4.2)**2)),zr=ridgeZ(x);
  p+=2.6*ax*Math.exp(-(((z-(zr+1.5))/1.1)**2))-2.4*ax*Math.exp(-(((z-(zr-1.4))/1.1)**2));
  const d=Math.min(pinfo(x,z,WFd).d,pinfo(x,z,CFd).d,pinfo(x,z,OCd).d);
  return p-2.2*Math.exp(-d*d/0.25);
}
function tropo(x,z){
  const j=pinfo(x,z,JETd),s=j.side>0?-j.d:j.d;
  let t=9.5+1.6*Math.tanh(s/0.55)-0.8*Math.exp(-(((s+0.5)/0.35)**2));
  t-=0.7*Math.exp(-((x+5.2*K)**2+(z+5.4*K)**2)/7);
  t+=0.35*Math.exp(-((x+10*K)**2+(z-6.4*K)**2)/12);
  const st=pinfo(x,z,STJd),ss=st.side>0?-st.d:st.d;
  t+=1.5/(1+Math.exp(-ss/0.35))*smooth(-1.5*K,2.5*K,x);
  return t+0.12*Math.sin(x*0.9+1)*Math.cos(z*0.7);
}
const FZW=3.05,FZC=1.22;
const fzl=(x,z,D)=>lerp(FZW,FZC,smooth(1.0,1.8,D))+0.06*Math.sin(x*1.3)*Math.cos(z*1.1);

const NX=Math.round(XW*20)+1,NZ=Math.round(ZW*20)+1,GX=i=>-XW+i*0.1,GZ=j=>-ZW+j*0.1;
const Hg=new Float32Array(NX*NZ),Pg=new Float32Array(NX*NZ);
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=GX(i),z=GZ(j);Hg[j*NX+i]=Math.max(0,H(x,z));Pg[j*NX+i]=P(x,z);}
const Hy=(x,z)=>Hg[clamp(Math.round((z+ZW)*10),0,NZ-1)*NX+clamp(Math.round((x+XW)*10),0,NX-1)];
const LUG=[3.4*K,ridgeZ(3.4*K)+1.3],ZRH=[2.6*K,ridgeZ(2.6*K)-1.7];
const NUM={pLow:Math.round(P(LOW.x,LOW.z)),pHA:Math.round(P(HA.x,HA.z)),pHE:Math.round(P(HE.x,HE.z)),dp:fmt(P(LUG[0],LUG[1])-P(ZRH[0],ZRH[1])),trC:FLs(tropo(-9*K,-5*K)),trW:FLs(tropo(2*K,-1*K)),trS:FLs(tropo(6*K,7.8*K)),fzW:FLs(FZW),fzC:FLs(FZC)};
const nums=()=>Object.assign({ex:Math.round(EX*SCE[SCN].km)},NUM);
const LK=[];LAYERS.forEach(([,items])=>items.forEach(it=>LK.push(it[0])));
const lcF=plen(CFd);
const cfTop=s=>lerp(4.8,9.4,Math.sin(Math.PI*clamp(s/lcF*1.15,0,1)));
const FX=3.2*K,FZc=ridgeZ(FX);
const LENS=[[FZc-1.15,5.7,1.4,0.97],[FZc-1.15,6.45,1.1,0.95],[FZc-2.3,5.6,1.2,0.9],[FZc-3.45,5.5,0.9,0.75]];
function foehnTop(x,z,h){const zr=ridgeZ(x),dz=z-zr;if(dz<-0.4||dz>2.2)return null;const ex=smooth(FX-1.8,FX-0.9,x)*(1-smooth(FX+1.0,FX+1.8,x)),base=Math.max(h+0.15,1.2),t0=dz<0?lerp(4.8,3.4,-dz/0.4):lerp(4.9,3.3,dz/2.2),top=base+(t0-base)*(0.25+0.75*ex)*(0.82+0.36*fbm(x*2.3,z*2.3));return top>base+0.3?[base,top]:null;}
const fy=(x,z,y0)=>{const zr=ridgeZ(x),dz=zr-z,crest=Math.max(0,H(x,zr));let y=y0+crest*0.8*Math.exp(-(((z-zr)/1.0)**2))*Math.exp(-Math.max(0,y0-2)/5);
  if(dz>0){const A=0.7*Math.exp(-(((y0-5)/3)**2));y+=A*Math.cos(2*Math.PI*dz/1.15)*smooth(0,0.35,dz)*Math.exp(-dz/4.5);}return Math.max(y,Hy(x,z)+0.28);};
const CBc={x:-0.9*K,z:1.0*K},U={x:0.8,z:-0.6},Rt={x:0.6,z:0.8};
const Yc={x:CBc.x-U.x*1.2+Rt.x*1.2,z:CBc.z-U.z*1.2+Rt.z*1.2},Oc={x:CBc.x+U.x*0.6-Rt.x*1.8,z:CBc.z+U.z*0.6-Rt.z*1.8};
const STB=[-3.4*K,1.4*K,-3.5*K,0.4*K];
function cloudsAt(x,z,h,w,c){
  /* cloud intervals in a vertical column: [base km, top km, layer, opacity, shade at base, roughness] */
  const cl=[],hy=(a,b)=>Math.hypot(a,b);
  if(w.side>0&&w.over===0&&w.s>0.4&&w.s<w.len-0.3){const d=w.d,e=smooth(0.4,0.9,w.s)*(1-smooth(w.len-0.8,w.len-0.3,w.s));
    if(d<WB[3]){const k=smooth(WB[0],WB[3],d),b=d<WB[0]?0.7+0.55*d:0.7+0.55*WB[0]+(d-WB[0]),t=d<WB[0]?5.0+0.5*d:5.0+0.5*WB[0]+(d-WB[0])*0.56;
      cl.push([b,t,'wfc',e*smooth(0,0.3,d)*(1-0.45*k)*(1-smooth(WB[3]-0.8,WB[3],d)),0.66+0.26*k,0.3]);}}
  if(c.s>0.5&&c.s<c.len-0.4){const sd=c.side>0?c.d:-c.d,ad=Math.abs(sd-0.22),tp=cfTop(c.s);
    if(ad<0.95){const q=ad/0.95;cl.push([0.9,tp+0.45*(1-q*q),'cfc',1-smooth(0.55,0.95,ad),0.7,0.9]);}
    if(tp>7.4&&sd>0.2&&sd<2.8)cl.push([tp-1.5+0.35*(sd-0.2),tp+0.25,'cfc',0.95*(1-smooth(1.9,2.8,sd)),0.88,0.35]);
    if(sd>-1.6&&sd<0)cl.push([1.0,3.2+sd*0.6,'cfc',0.62*smooth(-1.6,-1.0,sd),0.72,0.6]);
    if(sd<-1.1&&sd>-4.6){const n=fbm(x*2.4+3.1,z*2.4-1.7);if(n>0.6)cl.push([1.1,1.1+Math.min(2.6,(n-0.6)*14),'cfc',smooth(0.6,0.66,n),0.74,1]);}}
  const rl=hy(x-LOW.x,z-LOW.z);if(rl<2.3)cl.push([1.0,lerp(3,6,rl/2.3),'wfc',1-smooth(1.8,2.3,rl),0.68,0.6]);
  if(x>STB[0]&&x<STB[1]&&z>STB[2]&&z<STB[3]&&hy(x-CBc.x,z-CBc.z)>=2.0&&dome(x,z)<0.05)cl.push([0.6,1.1,'wfc',0.9*smooth(STB[0],STB[0]+0.4,x)*(1-smooth(STB[1]-0.4,STB[1],x))*smooth(STB[2],STB[2]+0.4,z)*(1-smooth(STB[3]-0.4,STB[3],z)),0.85,0.3]);
  const ra=hy(x-HA.x,z-HA.z);if(ra<3.9&&ra>0.9)cl.push([1.0,1.35,'high',smooth(0.9,1.3,ra)*(1-smooth(3.4,3.9,ra)),0.8,0.4]);
  const rh=hy(x-HE.x,z-HE.z);if(rh<3.1)cl.push([0.5,0.85,'high',1-smooth(2.6,3.1,rh),0.9,0.15]);
  if(x>=FX-1.7&&x<=FX+1.75){const f=foehnTop(x,z,h);if(f)cl.push([f[0],f[1],'foehn',1,0.74,0.7]);}
  for(const [zl,yl,a] of LENS){const q=1-((x-(FX-0.2))/a)**2-((z-zl)/0.4)**2;if(q>0){const hh=0.14*Math.sqrt(q);cl.push([yl-hh,yl+hh,'foehn',1,0.86,0.05]);}}
  const r0=hy(x-(CBc.x+U.x*0.25),z-(CBc.z+U.z*0.25));if(r0<0.85)cl.push([1.4,10.6,'cb',1-smooth(0.7,0.85,r0),0.58]);
  const r1=hy(x-(CBc.x+U.x*0.5),z-(CBc.z+U.z*0.5));if(r1<0.35)cl.push([10.6,12.2,'cb',1-smooth(0.25,0.35,r1),0.9]);
  {const rx=x-(CBc.x+U.x*0.4),rz=z-(CBc.z+U.z*0.4),t=rx*U.x+rz*U.z,pp=Math.abs(rx*U.z-rz*U.x),wd=t<0?0.7:lerp(0.8,2.4,t/3.9);if(t>-0.8&&t<3.9&&pp<wd)cl.push([10.3,11.2,'cb',(1-smooth(wd*0.8,wd,pp))*(1-smooth(3.4,3.9,t)),0.86]);}
  const ry=hy(x-Yc.x,z-Yc.z);if(ry<0.5)cl.push([1.6,6.3,'cb',1-smooth(0.38,0.5,ry),0.68]);
  const ro=hy(x-(Oc.x+U.x*0.4),z-(Oc.z+U.z*0.4));if(ro<1.25)cl.push([9.2,10.3,'cb',0.85*(1-smooth(1.0,1.25,ro)),0.86]);
  return cl;
}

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
const puffGeo=new THREE.IcosahedronGeometry(1,1),PUFF=[],LENSM=[];
let TER=null,TBASE=null,SEA=null,SBASE=null;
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
function rain(arr,x,z,yTop,r,n){for(let k=0;k<n;k++){const a=rnd()*6.283,d=Math.sqrt(rnd())*r,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,yt=yTop-rr(0,0.3),yb=Hy(px,pz)+0.02;if(yt>yb)arr.push(px,yt,pz,px+0.05,yb,pz+0.03);}}
function rainMesh(arr,parent,topic,col){if(!arr.length)return;const m=new THREE.LineSegments(geoFrom(arr),mLine(col||'#7fa6d4',0.6));parent.add(m);}

/* ---------- arrows ---------- */
function flatArrow(pts,w,col,parent,topic,yOff,yFix){
  const Y=(x,z)=>yFix!=null?yFix:Hy(x,z)+yOff,pos=[],n=pts.length,Lp=[],Rp=[];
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
const SYS=[];
function psys(layer,n,parent,initF,stepF){
  const pos=new Float32Array(n*6),col=new Float32Array(n*8),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,4));
  const ls=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,clippingPlanes:DOMAIN}));
  const pt=new THREE.Points(g,new THREE.PointsMaterial({size:2.6,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,clippingPlanes:DOMAIN}));
  ls.frustumCulled=pt.frustumCulled=false;parent.add(ls,pt);
  const S=[];for(let i=0;i<n;i++){const s={x:0,y:0,z:0,tx:0,ty:0,tz:0,a:0,r:1,g:1,b:1};initF(s,true);S.push(s);}
  const o={layer,update(dt){for(let i=0;i<n;i++){const s=S[i];stepF(s,dt);const b=i*6,c=i*8;pos[b]=s.x;pos[b+1]=s.y;pos[b+2]=s.z;pos[b+3]=s.tx;pos[b+4]=s.ty;pos[b+5]=s.tz;col[c]=col[c+4]=s.r;col[c+1]=col[c+5]=s.g;col[c+2]=col[c+6]=s.b;col[c+3]=s.a;col[c+7]=0;}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;}};
  o.update(0.0001);SYS.push(o);return o;
}

/* ---------- builders ---------- */
function buildTerrain(){
  const g=L.terrain.g,geo=new THREE.PlaneGeometry(2*XW,2*ZW,Math.round(240*K),Math.round(160*K));geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
  const C1=new THREE.Color('#6f9a52'),C2=new THREE.Color('#8fb167'),C3=new THREE.Color('#a39a64'),C4=new THREE.Color('#8a7c6c'),C5=new THREE.Color('#f2f5f8'),C6=new THREE.Color('#d8c99a');
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=H(x,z);p.setY(i,h);
    if(h<=0.02)c.copy(C6);else{c.copy(C1).lerp(C2,fbm(x*1.3,z*1.3));c.lerp(C3,smooth(0.45,1.1,h));c.lerp(C4,smooth(1.2,2.0,h));c.lerp(C5,smooth(2.25,2.7,h));}
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
  TER=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true}));TBASE=col.slice();g.add(TER);
  const sg=new THREE.PlaneGeometry(2*XW,2*ZW,Math.round(96*K),Math.round(64*K)).rotateX(-Math.PI/2),sc=new Float32Array(sg.attributes.position.count*3),c0=new THREE.Color(0x2b6cab);for(let i=0;i<sc.length;i+=3){sc[i]=c0.r;sc[i+1]=c0.g;sc[i+2]=c0.b;}sg.setAttribute('color',new THREE.BufferAttribute(sc,3));SBASE=sc.slice();
  SEA=new THREE.Mesh(sg,new THREE.MeshPhongMaterial({vertexColors:true,shininess:40,specular:0x335577}));g.add(SEA);
  const pos=[],idx=[];
  for(const [a,b] of [[[-XW,-ZW],[XW,-ZW]],[[XW,-ZW],[XW,ZW]],[[XW,ZW],[-XW,ZW]],[[-XW,ZW],[-XW,-ZW]]]){const n=Math.round(160*K),base=pos.length/3;
    for(let k=0;k<=n;k++){const t=k/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);pos.push(x,Math.max(0,H(x,z)),z,x,-0.02,z);}
    for(let k=0;k<n;k++){const i=base+k*2;idx.push(i,i+1,i+2,i+1,i+3,i+2);}}
  g.add(new THREE.Mesh(geoFrom(pos,idx),new THREE.MeshLambertMaterial({color:0x6b5848,side:THREE.DoubleSide})));
  addLabel('Alpen',[5.4*K,3.9,ridgeZ(5.4*K)],'terrain','foehn',2,'',null,40*K);
  addLabel('Atlantik',[-10.6*K,0.3,-2.5*K],'terrain','uebersicht',2,'',null,40*K);
  addLabel('Mittelmeer',[2.6*K,0.3,7.6*K],'terrain','uebersicht',2,'',null,40*K);
  addLabel('Mittelland',[FX,0.9,ridgeZ(FX)-2.1],'terrain','foehn',2);
}
function buildIsobars(){
  const g=L.isobars.g,pos=[],w=0.024,cand={};
  const dx=HA.x-LOW.x,dz=HA.z-LOW.z,dl=Math.hypot(dx,dz),ux=dx/dl,uz=dz/dl;
  const seg=(a,b,lv)=>{let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz);if(l<1e-6)return;tx/=l;tz/=l;const nx=-tz*w,nz=tx*w,ya=Hy(a[0],a[1])+0.07,yb=Hy(b[0],b[1])+0.07;
    pos.push(a[0]+nx,ya,a[1]+nz,a[0]-nx,ya,a[1]-nz,b[0]+nx,yb,b[1]+nz,a[0]-nx,ya,a[1]-nz,b[0]-nx,yb,b[1]-nz,b[0]+nx,yb,b[1]+nz);
    const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,u=(mx-LOW.x)*ux+(mz-LOW.z)*uz,pd=Math.abs((mx-LOW.x)*uz-(mz-LOW.z)*ux);
    if(u>0.5&&u<dl-0.4&&(!cand[lv]||pd<cand[lv][2]))cand[lv]=[mx,mz,pd];};
  for(let lv=972;lv<=1036;lv+=4){
    for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){
      const v0=Pg[j*NX+i]-lv,v1=Pg[j*NX+i+1]-lv,v2=Pg[(j+1)*NX+i+1]-lv,v3=Pg[(j+1)*NX+i]-lv;
      if((v0>0)===(v1>0)&&(v1>0)===(v2>0)&&(v2>0)===(v3>0))continue;
      const x0=GX(i),z0=GZ(j),x1=GX(i+1),z1=GZ(j+1),pts=[];
      if((v0>0)!==(v1>0))pts.push([lerp(x0,x1,v0/(v0-v1)),z0]);
      if((v1>0)!==(v2>0))pts.push([x1,lerp(z0,z1,v1/(v1-v2))]);
      if((v2>0)!==(v3>0))pts.push([lerp(x1,x0,v2/(v2-v3)),z1]);
      if((v3>0)!==(v0>0))pts.push([x0,lerp(z1,z0,v3/(v3-v0))]);
      if(pts.length===2)seg(pts[0],pts[1],lv);else if(pts.length===4){seg(pts[0],pts[1],lv);seg(pts[2],pts[3],lv);}
    }
  }
  g.add(new THREE.Mesh(geoFrom(pos),mBasic('#f4f8ff',1,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));
  for(const lv in cand){const c=cand[lv];if(c[2]<0.6)addLabel(lv,[c[0],Hy(c[0],c[1])+0.1,c[1]],'isobars','wind',2,'v',null,30*K);}
  addLabel((EN?'L':'T')+NUM.pLow,[LOW.x,0.5,LOW.z],'isobars','tief',1,'big','#ff7b6e').key='T';
  addLabel('H'+NUM.pHA,[HA.x,0.4,HA.z],'isobars','hoch',1,'big','#7fb0ff').key='HA';
  addLabel('H'+NUM.pHE,[HE.x,0.6,HE.z],'isobars','hoch',1,'big','#7fb0ff').key='HE';
}
function frontLine(P,col,type,topic){
  const g=L.fronts.g,pos=[],w=0.045,n=P.length;
  for(let i=0;i<n-1;i++){const a=P[i],b=P[i+1];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const nx=tz*w,nz=-tx*w,ya=Hy(a[0],a[1])+0.09,yb=Hy(b[0],b[1])+0.09;
    pos.push(a[0]+nx,ya,a[1]+nz,a[0]-nx,ya,a[1]-nz,b[0]+nx,yb,b[1]+nz,a[0]-nx,ya,a[1]-nz,b[0]-nx,yb,b[1]-nz,b[0]+nx,yb,b[1]+nz);}
  const len=plen(P);let k=0;
  for(let s=0.35;s<len-0.15;s+=0.62,k++){
    const a=along(P,s),nx=a.tz,nz=-a.tx,y=Hy(a.x,a.z)+0.1,kind=type==='occl'?(k%2?'semi':'tri'):type==='cold'?'tri':'semi';
    if(kind==='tri'){pos.push(a.x-a.tx*0.14,y,a.z-a.tz*0.14,a.x+a.tx*0.14,y,a.z+a.tz*0.14,a.x+nx*0.22,y,a.z+nz*0.22);}
    else{for(let j=0;j<8;j++){const t0=j/8*Math.PI,t1=(j+1)/8*Math.PI,r=0.13;const p0=[a.x+(-a.tx*Math.cos(t0)+nx*Math.sin(t0))*r,a.z+(-a.tz*Math.cos(t0)+nz*Math.sin(t0))*r],p1=[a.x+(-a.tx*Math.cos(t1)+nx*Math.sin(t1))*r,a.z+(-a.tz*Math.cos(t1)+nz*Math.sin(t1))*r];pos.push(a.x,y,a.z,p0[0],y,p0[1],p1[0],y,p1[1]);}}
  }
  const m=new THREE.Mesh(geoFrom(pos),mBasic(col,1,{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));g.add(m);tag(m,topic);
}
function buildFronts(){
  frontLine(WFd,'#e3342f','warm','warmfront');frontLine(CFd,'#2259d6','cold','kaltfront');frontLine(OCd,'#8f3fbf','occl','okklusion');
  const w=along(WFd,plen(WFd)*0.55),c=along(CFd,plen(CFd)*0.42),o=along(OCd,plen(OCd)*0.45);
  addLabel('Warmfront',[w.x,Hy(w.x,w.z)+0.5,w.z],'fronts','warmfront',1);
  addLabel('Kaltfront',[c.x,Hy(c.x,c.z)+0.5,c.z],'fronts','kaltfront',1);
  addLabel('Okklusion',[o.x,Hy(o.x,o.z)+0.5,o.z],'fronts','okklusion',1);
  addLabel('Okklusionspunkt',[TP[0],0.6,TP[1]],'fronts','okklusion',2);
  addLabel('Warmsektor',[-1.5*K,1.6,-1.5*K],'fronts','warmsektor',1);
}
function frontSurface(P,slope,dmax,side,colA,colB,topic,lbl,lz){
  const g=L.surf.g,n=P.length,rows=22,pos=[],col=[],idx=[],ca=new THREE.Color(colA),cb=new THREE.Color(colB),c=new THREE.Color(),lines=[];
  const nrm=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;return [tz/l*side,-tx/l*side];});
  const hb=P.map(p=>Hy(p[0],p[1]));
  for(let i=0;i<n;i++)for(let r=0;r<=rows;r++){const d=dmax*r/rows,x=P[i][0]+nrm[i][0]*d,z=P[i][1]+nrm[i][1]*d;pos.push(x,hb[i]+d*slope,z);c.copy(ca).lerp(cb,r/rows);col.push(c.r,c.g,c.b);}
  for(let i=0;i<n-1;i++)for(let r=0;r<rows;r++){const a=i*(rows+1)+r,b=a+rows+1;idx.push(a,b,a+1,b,b+1,a+1);}
  const m=new THREE.Mesh(geoFrom(pos,idx,col),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.3,depthWrite:false,side:THREE.DoubleSide,clippingPlanes:DOMAIN}));m.renderOrder=3;g.add(m);tag(m,topic,true);
  for(let h=1;h<=7;h++){const d=h/slope;if(d>dmax)break;for(let i=0;i<n-1;i++)lines.push(P[i][0]+nrm[i][0]*d,hb[i]+h,P[i][1]+nrm[i][1]*d,P[i+1][0]+nrm[i+1][0]*d,hb[i+1]+h,P[i+1][1]+nrm[i+1][1]*d);}
  const ln=new THREE.LineSegments(geoFrom(lines),mLine('#ffffff',0.45));ln.renderOrder=4;g.add(ln);
  const d=dmax*0.55,at=i=>[P[i][0]+nrm[i][0]*d,hb[i]+d*slope+0.3,P[i][1]+nrm[i][1]*d];let lp=at(Math.floor(n*0.5));
  if(lz!=null)for(let i=0;i<n-1;i++){const a=at(i),b=at(i+1);if((a[2]-lz)*(b[2]-lz)<=0&&a[2]!==b[2]){const t=(lz-a[2])/(b[2]-a[2]);lp=a.map((v,j)=>v+(b[j]-v)*t);break;}}
  addLabel(lbl,lp,'surf',topic,1);
}
function buildSurfaces(){
  frontSurface(WFd,SW,10.5,1,'#ff5b4f','#ffb08a','warmfront','Warmfrontfläche 1:150');
  frontSurface(CFd,SC,5.6,-1,'#2f6bff','#9cc2ff','kaltfront','Kaltluftkeil 1:80',0);
}
function buildFrontClouds(){
  const g=L.wfc.g,g2=L.cfc.g,R2=[],NS=puffSet('warmfront',1,null,[0.25,0]),AS=puffSet('warmfront',1,null,[0.12,0]),CS=puffSet('warmfront',0.55,null,[0,0.55,0,0.8]),CI=puffSet('warmfront',0.42,null,[0,1,0,0.9]),CB=puffSet('kaltfront',1,null,[1,0,1]),CU=puffSet('kaltfront',1,null,[1,0]),OC=puffSet('okklusion',1,null,[0.45,0]),ST=puffSet('warmsektor',1,0xe6ebf0,[0,0]),R=[];
  const lw=plen(WFd);
  for(let s=0.4;s<lw-0.3;s+=0.36){
    const a=along(WFd,s),nx=a.tz,nz=-a.tx,ang=Math.atan2(-a.tz,a.tx);
    for(let d=0.1;d<WB[0];d+=0.38){const x=a.x+nx*d+rr(-0.12,0.12),z=a.z+nz*d+rr(-0.12,0.12),base=0.7+0.55*d,top=5.0+0.5*d;
      for(let k=0;k<3;k++){const y=lerp(base+0.5,top-0.6,k/2)+rr(-0.2,0.2);NS.add(x,y,z,rr(0.3,0.42),rr(0.75,1.0),rr(0.3,0.42),shadeY(y,base,top,0.55));}
      if(rnd()<0.8)rain(R,x,z,base,0.3,2);}
    for(let d=WB[0];d<WB[1];d+=0.42){const x=a.x+nx*d+rr(-0.12,0.12),z=a.z+nz*d+rr(-0.12,0.12),base=2.0+(d-WB[0]),top=6.2+0.56*(d-WB[0]);
      for(let k=0;k<2;k++){const y=lerp(base+0.3,top-0.4,k);AS.add(x,y,z,rr(0.36,0.46),0.45,rr(0.36,0.46),shadeY(y,base,top,0.75));}}
    for(let d=WB[1];d<WB[2];d+=0.46)CS.add(a.x+nx*d+rr(-0.15,0.15),rr(6.1,7.8),a.z+nz*d+rr(-0.15,0.15),0.55,0.3,0.55,1);
    for(let d=WB[2];d<WB[3];d+=0.55)CI.add(a.x+nx*d+rr(-0.2,0.2),rr(8.4,9.6),a.z+nz*d+rr(-0.2,0.2),rr(0.6,0.9),0.12,0.09,1,ang+rr(-0.4,0.4));
  }
  const lc=lcF,Ud=[U.x,U.z];
  for(let s=0.5;s<lc-0.4;s+=0.9){
    const a=along(CFd,s),nx=a.tz,nz=-a.tx,cx=a.x+nx*0.25,cz=a.z+nz*0.25,top=cfTop(s)*rr(0.85,1.05);
    tower(CB,cx,cz,0.9,top,0.42,Ud[0]*0.2,Ud[1]*0.2,0.9);
    if(top>7.4)anvil(CB,cx+Ud[0]*0.2,cz+Ud[1]*0.2,top-0.2,1.3,Ud[0],Ud[1],0.3,0.7);
    rain(R2,cx,cz,1.0,0.35,8);
  }
  for(let k=0;k<Math.round(55*K*K);k++){const x=rr(-XW+0.4,-2.5*K),z=rr(-6.5*K,ZW-0.4),c=pinfo(x,z,CFd);if(c.side>=0||c.d<0.8||c.d>4.5)continue;
    const big=rnd()<0.12,top=big?rr(5,6.5):rr(1.9,3.2);tower(CU,x,z,1.1,top,big?0.32:0.24,0,0,0.75);if(big){anvil(CU,x,z,top-0.1,0.6,Ud[0],Ud[1],0.15,0.35);rain(R2,x,z,1.1,0.22,5);}}
  for(let th=0.3;th<6.9;th+=0.1){const r=0.3+0.3*th,al=6.51-th;for(let k=0;k<2;k++){const rj=r+rr(-0.22,0.22),x=LOW.x+rj*Math.cos(al),z=LOW.z-rj*Math.sin(al),top=lerp(3,6.5,th/6.9);const y=rr(1.0,top);OC.add(x,y,z,rr(0.28,0.4),rr(0.6,0.9),rr(0.28,0.4),shadeY(y,1,top,0.6));}}
  for(let x=STB[0];x<=STB[1];x+=0.32)for(let z=STB[2];z<=STB[3];z+=0.32){const px=x+rr(-0.1,0.1),pz=z+rr(-0.1,0.1);if(dome(px,pz)>0.05||rnd()>0.75)continue;if(Math.hypot(px-CBc.x,pz-CBc.z)<2.0||Math.hypot(px+1.5*K,pz+0.8*K)<1.2)continue;ST.add(px,rr(0.6,1.1),pz,0.42,0.22,0.42,rr(0.82,0.95));}
  [NS,AS,CS,CI,OC,ST].forEach(S=>S.build(g));[CB,CU].forEach(S=>S.build(g2));rainMesh(R,g,'warmfront');rainMesh(R2,g2,'kaltfront');
  const m=along(WFd,lw*0.78),nx=m.tz,nz=-m.tx;
  [['Ns, Landregen',1.1,3.4],['As',3.4,5.6],['Cs',5.4,8.1],['Ci',7.4,9.9]].forEach(([t,d,y])=>addLabel(t,[m.x+nx*d,y,m.z+nz*d],'wfc','warmfront',2));
  const c=along(CFd,lc*0.62);addLabel('Cb-Linie',[c.x,9.6,c.z],'cfc','kaltfront',2);
  addLabel('Rückseite: Cu, Schauer',[-8.6*K,3.8,-1.2*K],'cfc','kaltfront',2);
  addLabel('Kommawolke',[LOW.x-0.8,6.8,LOW.z-0.9],'wfc','okklusion',2);
  addLabel('St und Niesel',[-2.2*K,1.3,-2.8*K],'wfc','warmsektor',2);
}
function ring(parent,x,z,r,y,col,op){const pts=[];for(let k=0;k<=64;k++){const a=k/64*6.2832;pts.push(V3(x+Math.cos(a)*r,y,z+Math.sin(a)*r));}const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),mLine(col,op));parent.add(l);}
function buildPressure(){
  const gl=L.low.g,gh=L.high.g,up='#ff6b35',dn='#3a86ff',yel='#ffd23f';
  for(let k=0;k<6;k++){const a0=k/6*6.2832,pts=[];for(let t=0;t<=1.0001;t+=0.1){const al=a0+t*0.9,r=lerp(3.0,2.1,t);pts.push([LOW.x+r*Math.cos(al),LOW.z-r*Math.sin(al)]);}flatArrow(pts,0.09,yel,gl,'tief',0.3);}
  [[0,0],[0.7,0.2],[-0.6,0.4],[0.2,-0.7],[-0.3,-0.5]].forEach(([dx,dz],i)=>vArrow(LOW.x+dx,LOW.z+dz,1.2+i*0.2,8.0-i*0.3,up,gl,'tief',0.055));
  for(let k=0;k<6;k++){const a0=k/6*6.2832+0.4,pts=[];for(let t=0;t<=1.0001;t+=0.1){const al=a0-t*0.35,r=lerp(1.0,2.7,t);pts.push([LOW.x+r*Math.cos(al),LOW.z-r*Math.sin(al)]);}flatArrow(pts,0.08,up,gl,'tief',0,9.0);}
  addLabel('Aufsteigende Luft',[LOW.x,8.9,LOW.z],'low','tief',1);
  addLabel('Konvergenz am Boden',[LOW.x+2.6,0.6,LOW.z+0.6],'low','tief',2);
  addLabel('Divergenz in der Höhe',[LOW.x-2.2,9.4,LOW.z],'low','tief',2);
  const high=(C,inv,rad,deck)=>{
    for(let k=0;k<6;k++){const a0=k/6*6.2832,pts=[];for(let t=0;t<=1.0001;t+=0.1){const al=a0-t*0.9,r=lerp(0.9,2.5,t);pts.push([C.x+r*Math.cos(al),C.z-r*Math.sin(al)]);}flatArrow(pts,0.09,yel,gh,'hoch',0.3);}
    [[0,0],[0.7,0.3],[-0.6,0.5],[0.3,-0.7],[-0.5,-0.5]].forEach(([dx,dz],i)=>vArrow(C.x+dx,C.z+dz,8.6-i*0.3,inv+0.5,dn,gh,'hoch',0.055));
    for(let k=0;k<5;k++){const a0=k/5*6.2832,pts=[];for(let t=0;t<=1.0001;t+=0.1){const al=a0+t*0.3,r=lerp(2.8,1.1,t);pts.push([C.x+r*Math.cos(al),C.z-r*Math.sin(al)]);}flatArrow(pts,0.08,dn,gh,'hoch',0,10.0);}
    const disc=new THREE.Mesh(new THREE.CircleGeometry(rad,64).rotateX(-Math.PI/2),mBasic('#ffb86b',0.17));disc.position.set(C.x,inv,C.z);disc.renderOrder=2;gh.add(disc);tag(disc,'hoch',true);
    ring(gh,C.x,C.z,rad,inv,'#ffcf9a',0.9);
    const haze=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,inv,64,1,true),mBasic('#d4cbb8',0.08));haze.position.set(C.x,inv/2,C.z);haze.renderOrder=2;gh.add(haze);
    const S=puffSet('hoch',1,0xe9edf2,[0.35,0]);
    for(let k=0;k<deck.n;k++){const a=rnd()*6.2832,r=Math.sqrt(rnd())*(rad-0.3);if(r<deck.r0)continue;const x=C.x+Math.cos(a)*r,z=C.z+Math.sin(a)*r;if(Math.abs(x)>XW-0.2||Math.abs(z)>ZW-0.2)continue;S.add(x,rr(deck.y0,deck.y1),z,rr(0.3,0.42),0.2,rr(0.3,0.42),rr(0.8,0.95));}
    S.build(gh);
  };
  high(HA,1.6,4.2,{n:230,r0:0.9,y0:1.0,y1:1.35});
  high(HE,1.1,3.4,{n:260,r0:0,y0:0.5,y1:0.85});
  addLabel('Absinkende Luft',[HA.x,9.0,HA.z],'high','hoch',1);
  addLabel('Inversion',[HA.x+3.1,1.8,HA.z-2.4],'high','hoch',2);
  addLabel('Sc-Decke und Dunst',[HA.x+1.6,1.4,HA.z-0.4],'high','hoch',2);
  addLabel('Absinkende Luft',[HE.x,9.0,HE.z],'high','hoch',2);
  addLabel('Hochnebel unter Inversion',[HE.x-1.4,1.3,HE.z+1.0],'high','hoch',1);
}
let bolts=[],cbLight=null;
function buildCb(){
  const g=L.cb.g,C=CBc,T=puffSet('gewitter',1,null,[1,0,1]),A=puffSet('gewitter',1,null,[0.35,0.35]),Y=puffSet('gewitter',1,null,[1,0]),O=puffSet('gewitter',0.85,null,[0.3,0.45]),R=[],hail=[];
  const UP={x:C.x+Rt.x*0.25-U.x*0.1,z:C.z+Rt.z*0.25-U.z*0.1},DW={x:C.x+U.x*0.45,z:C.z+U.z*0.45};
  for(let y=1.6;y<=10.4;y+=0.5){const f=(y-1.5)/9,cx=C.x+U.x*f*0.5,cz=C.z+U.z*f*0.5,R0=0.8+0.1*Math.sin(f*3),sh=shadeY(y,1.4,10.4,0.5);
    T.add(cx,y,cz,R0*0.75,0.7,R0*0.75,sh);
    for(let k=0;k<6;k++){const a=k/6*6.2832+rr(0,0.5);T.add(cx+Math.cos(a)*R0*0.62,y+rr(-0.15,0.15),cz+Math.sin(a)*R0*0.62,R0*0.48,0.62,R0*0.48,sh);}}
  for(let k=0;k<10;k++)T.add(C.x+rr(-0.7,0.7),rr(1.4,1.7),C.z+rr(-0.7,0.7),rr(0.4,0.55),0.25,rr(0.4,0.55),0.45);
  for(let k=0;k<9;k++)T.add(C.x+U.x*0.5+rr(-0.25,0.25),rr(11.2,12.2),C.z+U.z*0.5+rr(-0.25,0.25),0.3,0.55,0.3,1);
  anvil(A,C.x+U.x*0.4,C.z+U.z*0.4,10.75,3.9,U.x,U.z,0.8,2.4,0.9);
  anvil(A,C.x+U.x*0.4,C.z+U.z*0.4,10.6,0.8,-U.x,-U.z,0.6,0.7,0.9);
  for(let k=0;k<26;k++){const t=rr(1.0,2.8),o=rr(-0.8,0.8);A.add(C.x+U.x*(0.4+t)-U.z*o,9.75,C.z+U.z*(0.4+t)+U.x*o,0.17,0.22,0.17,0.78);}
  tower(Y,Yc.x,Yc.z,1.6,6.3,0.42,0,0,0.55);
  for(let k=0;k<40;k++){const a=rnd()*6.2832,r=Math.sqrt(rnd())*1.2;O.add(Oc.x+Math.cos(a)*r+U.x*0.4,rr(9.2,10.3),Oc.z+Math.sin(a)*r+U.z*0.4,rr(0.3,0.45),0.3,rr(0.3,0.45),rr(0.8,0.95));}
  for(let k=0;k<12;k++)O.add(Oc.x+rr(-0.3,0.3),rr(3,8.5),Oc.z+rr(-0.3,0.3),0.28,0.7,0.28,0.85);
  for(let k=0;k<22;k++){const px=Oc.x+rr(-0.7,0.7),pz=Oc.z+rr(-0.7,0.7),yt=rr(8.6,9.2);R.push(px,yt,pz,px+0.03,yt-rr(2.5,4.5),pz);}
  const ca=Math.atan2(U.z+Rt.z*0.6,U.x+Rt.x*0.6);
  for(let k=0;k<26;k++){const a=ca+rr(-1.25,1.25),r=1.9+rr(-0.12,0.12),x=DW.x+Math.cos(a)*r,z=DW.z+Math.sin(a)*r;Y.add(x,rr(0.75,1.15)+Hy(x,z)*0.3,z,0.42,0.28,0.16,0.62,-a);}
  rain(R,DW.x,DW.z,1.5,0.5,150);
  for(let k=0;k<70;k++){const a=rnd()*6.2832,r=Math.sqrt(rnd())*0.35;hail.push(DW.x+Math.cos(a)*r,rr(0.3,8.5),DW.z+Math.sin(a)*r);}
  for(let k=0;k<26;k++){const t=rr(1.4,2.2);hail.push(C.x+U.x*t+rr(-0.3,0.3),rr(0.3,9.4),C.z+U.z*t+rr(-0.3,0.3));}
  [T,A,Y,O].forEach(S=>S.build(g));rainMesh(R,g,'gewitter');
  const hp=new THREE.Points(geoFrom(hail),new THREE.PointsMaterial({color:0xffffff,size:3.2,sizeAttenuation:false,clippingPlanes:DOMAIN}));g.add(hp);
  [[0,0],[0.25,0.1],[-0.15,0.22]].forEach(([dx,dz])=>vArrow(UP.x+dx,UP.z+dz,0.9,9.4,'#ff6b35',g,'gewitter',0.05));
  [[0,0],[0.22,-0.12]].forEach(([dx,dz])=>vArrow(DW.x+dx,DW.z+dz,7.2,0.45,'#3a86ff',g,'gewitter',0.05));
  for(let k=0;k<9;k++){const a=ca+(k-4)*0.36,pts=[];for(let t=0;t<=1.0001;t+=0.2){const r=lerp(0.45,1.75,t);pts.push([DW.x+Math.cos(a)*r,DW.z+Math.sin(a)*r]);}flatArrow(pts,0.07,'#3a86ff',g,'gewitter',0.15);}
  const ice=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.02,FZW*1.017,48,1,true),mBasic('#31c4e0',0.16));ice.position.set(C.x+U.x*0.2,FZW+FZW*1.017/2,C.z+U.z*0.2);ice.renderOrder=2;g.add(ice);
  ring(g,C.x+U.x*0.2,C.z+U.z*0.2,1.02,FZW,'#7fe3f5',0.9);ring(g,C.x+U.x*0.2,C.z+U.z*0.2,1.02,FZW*2.017,'#7fe3f5',0.9);
  const bolt=(a,b,n,j)=>{const pts=[];for(let k=0;k<=n;k++){const t=k/n,jj=(k>0&&k<n)?j:0;pts.push(V3(lerp(a[0],b[0],t)+rr(-jj,jj),lerp(a[1],b[1],t)+rr(-jj,jj)*2,lerp(a[2],b[2],t)+rr(-jj,jj)));}
    const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',0),n*6,0.022,5,false),mBasic('#fff6b8'));g.add(m);return m;};
  bolts=[bolt([DW.x-0.1,5.6,DW.z],[DW.x+0.5,Hy(DW.x+0.5,DW.z+0.3),DW.z+0.3],12,0.12),bolt([C.x-0.2,6.8,C.z+0.1],[C.x+U.x*0.9,8.4,C.z+U.z*0.9],9,0.14),bolt([C.x+U.x*1.3,10.5,C.z+U.z*1.3],[C.x+U.x*3.0,10.3,C.z+U.z*3.0],10,0.16),bolt([C.x+U.x*1.8,9.6,C.z+U.z*1.8],[C.x+U.x*2.1,Hy(C.x+U.x*2.1,C.z+U.z*2.1),C.z+U.z*2.1],12,0.1)];
  bolts.forEach((b,i)=>b.visible=!anim&&i===0);
  cbLight=new THREE.PointLight(0xd8e6ff,0,7);cbLight.position.set(C.x+U.x*0.3,5.5,C.z+U.z*0.3);g.add(cbLight);
  psys('cb',260,g,(s,first)=>{s.up=rnd()<0.6;s.ph=0;if(s.up){s.x=UP.x+rr(-0.28,0.28);s.z=UP.z+rr(-0.28,0.28);s.y=first?rr(1,9.5):rr(0.9,1.4);s.r=1;s.g=0.55;s.b=0.28;}else{s.x=DW.x+rr(-0.25,0.25);s.z=DW.z+rr(-0.25,0.25);s.y=first?rr(0.5,8):rr(6.5,8);s.r=0.5;s.g=0.72;s.b=1;}s.a=0;s.k=0;},
    (s,dt)=>{s.k=Math.min(1,s.k+dt*2);
      if(s.up){if(s.ph===0){s.y+=dt*2.4;s.tx=s.x;s.ty=s.y-0.7;s.tz=s.z;if(s.y>9.9){s.ph=1;s.d=0;}}else{s.x+=U.x*dt*1.0;s.z+=U.z*dt*1.0;s.d+=dt*1.0;s.tx=s.x-U.x*0.3;s.ty=s.y;s.tz=s.z-U.z*0.3;if(s.d>2.4){s.ph=0;s.x=UP.x+rr(-0.28,0.28);s.z=UP.z+rr(-0.28,0.28);s.y=rr(0.9,1.4);s.k=0;}}}
      else{if(s.ph===0){s.y-=dt*2.1;s.tx=s.x;s.ty=s.y+0.7;s.tz=s.z;if(s.y<0.45){s.ph=1;const a=ca+rr(-1.6,1.6);s.vx=Math.cos(a);s.vz=Math.sin(a);}}else{s.x+=s.vx*dt*0.9;s.z+=s.vz*dt*0.9;s.y=Hy(s.x,s.z)+0.25;s.tx=s.x-s.vx*0.3;s.ty=s.y;s.tz=s.z-s.vz*0.3;if(Math.hypot(s.x-DW.x,s.z-DW.z)>1.9){s.ph=0;s.x=DW.x+rr(-0.25,0.25);s.z=DW.z+rr(-0.25,0.25);s.y=rr(6.5,8);s.k=0;}}}
      s.a=0.95*s.k;});
  addLabel('Gewitterzelle (Cb)',[C.x+U.x*0.5,12.9,C.z+U.z*0.5],'cb','gewitter',1);
  addLabel('Amboss',[C.x+U.x*2.6,11.7,C.z+U.z*2.6],'cb','gewitter',2);
  addLabel('Overshooting Top',[C.x+U.x*0.5-0.8,12.2,C.z+U.z*0.5],'cb','gewitter',2);
  addLabel('Cumulusstadium (TCU)',[Yc.x,7.0,Yc.z],'cb','gewitter',2);
  addLabel('Auflösungsstadium',[Oc.x,11.0,Oc.z],'cb','gewitter',2);
  addLabel('Böenfront',[DW.x+Math.cos(ca)*2.1,1.6,DW.z+Math.sin(ca)*2.1],'cb','gewitter',2);
  addLabel('Downburst',[DW.x,0.6,DW.z],'cb','gewitter',2);
  addLabel('Aufwind',[UP.x+0.5,5,UP.z+0.5],'cb','gewitter',2);
  addLabel('Hagel unter dem Amboss',[C.x+U.x*1.8,5.0,C.z+U.z*1.8],'cb','gewitter',2);
  addLabel('Vereisung 0 bis −20 °C',[C.x-1.1,4.6,C.z+0.2],'cb','nullgrad',2);
}
const F={t:14,td:6,zs:200,zc:3000,zl:450};
let fl0=[];
function fcalc(){const {t,td,zs,zc,zl}=F,lcl=zs+125*Math.max(0,t-td),cloud=lcl<zc;let tl=null,tc;
  if(cloud){tl=t-(lcl-zs)/100;tc=tl-(zc-lcl)*0.0065;}else tc=t-(zc-zs)/100;
  const tn=tc+(zc-zl)/100,tdn=cloud?tc+0.18*(zc-zl)/100:td-0.18*(zc-zs)/100+0.18*(zc-zl)/100;
  return {lcl,tl,tc,tn,tdn,cloud,eff:tn-(t-(zl-zs)/100)};}
let flabels=[];
function buildFoehn(){
  const g=L.foehn.g,S=puffSet('foehn',1,null,[0.6,0]),Ro=puffSet('foehn',1,0xd5dbe2,[1,0]),Rn=[];
  for(let x=FX-1.7;x<=FX+1.75;x+=0.3){const zr=ridgeZ(x);
    for(let dz=2.2;dz>=-0.4;dz-=0.22){const z=zr+dz+rr(-0.06,0.06),hg=Hy(x,z),ft=foehnTop(x,z,hg);if(!ft||rnd()<0.12)continue;const base=ft[0],top=ft[1];
      for(let k=0;k<3;k++){const y=lerp(base+0.3,top-0.4,k/2);S.add(x+rr(-0.1,0.1),y,z,rr(0.22,0.32),rr(0.45,0.65),rr(0.2,0.3),shadeY(y,base,top,0.6));}
      if(dz>0.3&&rnd()<0.7)rain(Rn,x,z,base,0.12,2);}}
  S.build(g);rainMesh(Rn,g,'foehn');
  const lens=(z,y,a,op)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),mLam(0xffffff,op));m.scale.set(a,0.2,0.27);m.position.set(FX-0.2,y,z);g.add(m);tag(m,'foehn');LENSM.push({m,x:FX-0.2,y,z,a,op});};
  const zc=FZc;
  LENS.forEach(l=>lens(l[0],l[1],l[2],l[3]));
  for(const k of [1,2])for(let i=0;i<9;i++)Ro.add(FX+rr(-0.9,0.4),rr(1.9,2.8),zc-1.15*k+rr(-0.2,0.2),rr(0.12,0.2),rr(0.25,0.4),rr(0.12,0.2),rr(0.75,0.9));
  Ro.build(g);
  const rp=[];for(let k=0;k<=24;k++){const th=0.5+k/24*(6.2832-0.9);rp.push([FX-0.1,1.75+0.7*Math.sin(th),zc-1.15+0.42*Math.cos(th)]);}tubeArrow(rp,0.025,'#ffffff',g,'foehn');
  const lines=[],cB=new THREE.Color('#5aa0ff'),cW=new THREE.Color('#ffffff'),cO=new THREE.Color('#ff8a2a'),c=new THREE.Color();
  for(const x of [FX-1.0,FX-0.5,FX-0.1])for(const y0 of [0.9,2.4,3.6,4.8,6.0,7.3]){const zr=ridgeZ(x),pts=[];for(let z=zr+2.6;z>=zr-4.6;z-=0.05)pts.push([x,fy(x,z,y0),z]);lines.push(pts);}
  const lp=[],lc=[];
  for(const pts of lines)for(let i=0;i<pts.length-1;i++)for(const p of [pts[i],pts[i+1]]){lp.push(p[0],p[1],p[2]);const dz=ridgeZ(p[0])-p[2];if(dz<0)c.copy(cB).lerp(cW,smooth(-1.5,0,dz));else c.copy(cW).lerp(cO,smooth(0,1.0,dz));lc.push(c.r,c.g,c.b);}
  g.add(new THREE.LineSegments(geoFrom(lp,null,lc),new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:0.6,clippingPlanes:DOMAIN})));
  fl0=lines;
  psys('foehn',380,g,(s,first)=>{s.li=Math.floor(rnd()*lines.length);s.k=first?rnd()*(lines[s.li].length-1):0;},(s,dt)=>{const ln=lines[s.li];s.k+=dt*30;if(s.k>=ln.length-1){s.li=Math.floor(rnd()*lines.length);s.k=0;}const i=Math.floor(s.k),p=ln[i],tq=ln[Math.max(0,i-6)];s.x=p[0];s.y=p[1];s.z=p[2];s.tx=tq[0];s.ty=tq[1];s.tz=tq[2];const dz=ridgeZ(p[0])-p[2];if(dz<0)c.copy(cB).lerp(cW,smooth(-1.5,0,dz));else c.copy(cW).lerp(cO,smooth(0,1.0,dz));s.r=c.r;s.g=c.g;s.b=c.b;const n=ln.length;s.a=Math.min(1,s.k/12,(n-1-s.k)/12);});
  addLabel('Südföhn über den Alpen',[FX,8.3,zc+0.4],'foehn','foehn',1);
  addLabel('Stau und Niederschlag',[FX-0.3,5.6,zc+1.6],'foehn','foehn',2);
  addLabel('Föhnmauer',[FX-0.3,5.4,zc-0.15],'foehn','foehn',2);
  addLabel('Föhnfenster',[FX-0.3,4.0,zc-1.9],'foehn','foehn',2);
  addLabel('Lenticularis',[FX-0.3,7.0,zc-1.15],'foehn','foehn',2);
  addLabel('Rotor',[FX-0.3,1.0,zc-1.15],'foehn','foehn',2);
  const xs=FX-0.15;
  flabels=[addLabel('',[xs,Hy(xs,zc+1.7)+0.15,zc+1.7],'foehn','foehn',2,'',null,30*K),addLabel('',[xs,1.2,zc+1.15],'foehn','foehn',2,'',null,30*K),addLabel('',[xs,Hy(xs,zc)+0.45,zc],'foehn','foehn',2,'',null,30*K),addLabel('',[xs,Hy(xs,zc-1.6)+0.15,zc-1.6],'foehn','foehn',2,'',null,30*K)];
  updFoehnLabels();
}
function updFoehnLabels(){const r=fcalc();const W=EN?['South','Condensation','No condensation','Ridge','North']:['Süd','Kondensation','Keine Kondensation','Kamm','Nord'],t=[`${W[0]} ${F.zs} m: ${fmt(F.t)} °C`,r.cloud?`${W[1]} ${Math.round(r.lcl)} m: ${fmt(r.tl)} °C`:W[2],`${W[3]} ${F.zc} m: ${fmt(r.tc)} °C`,`${W[4]} ${F.zl} m: ${fmt(r.tn)} °C`];flabels.forEach((o,i)=>{o.el.textContent=t[i];o.w=0;});}
function ellTube(S,rh,rv,col,op,parent,topic,ro){
  const seg=20,pos=[],idx=[];
  S.forEach((s,i)=>{const a=rh(s,i),b=rv(s,i);for(let j=0;j<=seg;j++){const t=j/seg*6.2832;pos.push(s.x+s.nx*Math.cos(t)*a,s.y+Math.sin(t)*b,s.z+s.nz*Math.cos(t)*a);}});
  for(let i=0;i<S.length-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1);}
  const g=geoFrom(pos,idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mLam(col,op,{side:THREE.DoubleSide}));m.renderOrder=ro;parent.add(m);tag(m,topic);return m;
}
function buildJet(){
  const g=L.jet.g;
  ellTube(JS,()=>1.45,()=>1.9,'#ffd166',0.12,g,'jet',6);
  ellTube(JS,s=>0.75+0.25*sk(s.t),s=>1.0+0.3*sk(s.t),'#ff9f1c',0.22,g,'jet',7);
  const core=JS.filter(s=>sk(s.t)>0.12),f=s=>Math.sqrt(Math.max(0,(sk(s.t)-0.12)/0.88));
  ellTube(core,s=>0.5*f(s),s=>0.65*f(s),'#ff3b1f',0.55,g,'jet',8);
  ellTube(STs,()=>0.95,()=>1.2,'#ffd166',0.1,g,'jet',6);
  ellTube(STs,()=>0.5,()=>0.7,'#ff9f1c',0.2,g,'jet',7);
  const cat=(t,off,y,a,b,c)=>{const s=JS[Math.round(t*180)],ang=Math.atan2(-s.tz,s.tx),geo=new THREE.SphereGeometry(1,16,12);
    const m=new THREE.Mesh(geo,mBasic('#e0479e',0.2));m.scale.set(a,b,c);m.rotation.y=ang;m.position.set(s.x+s.nx*off,y,s.z+s.nz*off);m.renderOrder=9;g.add(m);tag(m,'jet');
    const w=new THREE.Mesh(new THREE.SphereGeometry(1,10,6),new THREE.MeshBasicMaterial({color:'#ff86c8',wireframe:true,transparent:true,opacity:0.45,clippingPlanes:DOMAIN}));w.scale.copy(m.scale);w.rotation.copy(m.rotation);w.position.copy(m.position);g.add(w);return m.position;};
  const c1=cat(0.42,1.1,10.3,1.1,0.6,0.55),c2=cat(0.6,1.2,10.2,0.9,0.55,0.5),c3=cat(0.53,0.55,8.0,0.9,0.45,0.45);
  const n=JS.length-1;
  psys('jet',520,g,(s,first)=>{s.t=first?rnd():0;const a=rnd()*6.2832,r=Math.sqrt(rnd())*0.85;s.u=Math.cos(a)*r;s.v=Math.sin(a)*r;s.st=rnd()<0.22;},(s,dt)=>{
    const S=s.st?STs:JS,m=S.length-1,k=s.st?0.7:sk(s.t);s.t+=dt*(0.03+0.05*k);if(s.t>=1){s.t=0;const a=rnd()*6.2832,r=Math.sqrt(rnd())*0.85;s.u=Math.cos(a)*r;s.v=Math.sin(a)*r;}
    const at=t=>{const f=clamp(t,0,1)*m,i=Math.min(m-1,Math.floor(f)),q=f-i,A=S[i],B=S[i+1],rh=s.st?0.5:0.75+0.25*sk(t),rv=s.st?0.7:1.0+0.3*sk(t);return [lerp(A.x,B.x,q)+A.nx*s.u*rh,lerp(A.y,B.y,q)+s.v*rv,lerp(A.z,B.z,q)+A.nz*s.u*rh];};
    const p=at(s.t),q=at(s.t-0.012*(1+1.5*k));s.x=p[0];s.y=p[1];s.z=p[2];s.tx=q[0];s.ty=q[1];s.tz=q[2];s.r=1;s.g=0.93-0.25*k;s.b=0.75-0.45*k;s.a=Math.min(1,s.t*25,(1-s.t)*25);});
  const top=JS[Math.round(0.47*n)];
  addLabel('Polarfrontjet · FL300 · 160 kt',[top.x,top.y+2.2,top.z],'jet','jet',1);
  addLabel('CAT',[c1.x,c1.y+0.8,c1.z],'jet','jet',2);
  addLabel('CAT',[c3.x,c3.y-0.4,c3.z],'jet','jet',2);
  const st=STs[40];addLabel('Subtropenjet · FL380',[st.x,st.y+1.4,st.z],'jet','jet',2);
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
function buildTropo(){
  sheet(tropo,96,64,'#6d4fd0','#d4c6ff',7.6,12.8,0.24,'tropo','tropo',1,'#efe8ff');
  const lab=(x,z,txt,pri)=>addLabel(txt,[x,tropo(x,z)+0.35,z],'tropo','tropo',pri);
  lab(-9*K,-5*K,'Tropopause '+NUM.trC+(EN?' (polar air)':' (Polarluft)'),1);lab(2*K,-1*K,'Tropopause '+NUM.trW,1);lab(6*K,7.8*K,'Tropopause '+NUM.trS+(EN?' (subtropical)':' (subtropisch)'),2);
  const s=JS[60];addLabel('Tropopausenbruch',[s.x,tropo(s.x,s.z)+1.6,s.z],'tropo','tropo',2);
  addLabel('Stratosphäre',[7*K,13.4,-5.5*K],'tropo','tropo',2).nosec=1;
  addLabel('Troposphäre',[7*K,6.2,-5.5*K],'tropo','tropo',2).nosec=1;
}
function buildFzl(){
  const GW=Math.round(XW*10)+1,GH=Math.round(ZW*10)+1,Dg=new Float32Array(GW*GH);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)Dg[j*GW+i]=dome(-XW+i*0.2,-ZW+j*0.2);
  const Dat=(x,z)=>{const fi=clamp((x+XW)/0.2,0,GW-1.001),fj=clamp((z+ZW)/0.2,0,GH-1.001),i=Math.floor(fi),j=Math.floor(fj),u=fi-i,v=fj-j,a=Dg[j*GW+i],b=Dg[j*GW+i+1],c=Dg[(j+1)*GW+i],d=Dg[(j+1)*GW+i+1];return lerp(lerp(a,b,u),lerp(c,d,u),v);};
  const f0=(x,z)=>fzl(x,z,Dat(x,z));
  sheet(f0,120,80,'#0f8fb0','#58dcf5',FZC,FZW,0.24,'fzl','nullgrad',1,'#c9f4ff');
  const g=L.fzl.g,ln=[];
  for(let x=-XW;x<=XW+0.001;x+=1.5)for(let z=-ZW;z<ZW-0.001;z+=0.25)ln.push(x,f0(x,z)+3.08,z,x,f0(x,z+0.25)+3.08,z+0.25);
  for(let z=-ZW;z<=ZW+0.001;z+=1.5)for(let x=-XW;x<XW-0.001;x+=0.25)ln.push(x,f0(x,z)+3.08,z,x+0.25,f0(x+0.25,z)+3.08,z);
  g.add(new THREE.LineSegments(geoFrom(ln),mLine('#9be6f7',0.35)));
  const n=WFd.length,d1=FZC/SW,d2=FZW/SW,rows=6,pos=[],idx=[];
  const nrm=WFd.map((p,i)=>{const a=WFd[Math.max(0,i-1)],b=WFd[Math.min(n-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;return [tz/l,-tx/l];});
  const i0=Math.floor(n*0.12),i1=Math.floor(n*0.88);
  const vtx=(i,d,y)=>{pos.push(WFd[i][0]+nrm[i][0]*d,y,WFd[i][1]+nrm[i][1]*d);return pos.length/3-1;};
  for(let i=i0;i<i1;i++){const hb=Hy(WFd[i][0],WFd[i][1]),hb2=Hy(WFd[i+1][0],WFd[i+1][1]);
    for(let r=0;r<rows;r++){const da=lerp(d1,d2,r/rows),db=lerp(d1,d2,(r+1)/rows);
      const a=vtx(i,da,hb+da*SW),b=vtx(i,db,hb+db*SW),c=vtx(i+1,da,hb2+da*SW),d=vtx(i+1,db,hb2+db*SW);idx.push(a,c,b,b,c,d);
      const e=vtx(i,da,FZC),f=vtx(i,db,FZC),h=vtx(i+1,da,FZC),k=vtx(i+1,db,FZC);idx.push(e,h,f,f,h,k);}
    const a=vtx(i,d2,FZC),b=vtx(i,d2,hb+d2*SW),c=vtx(i+1,d2,FZC),d=vtx(i+1,d2,hb2+d2*SW);idx.push(a,c,b,b,c,d);}
  const wm=new THREE.Mesh(geoFrom(pos,idx),mBasic('#ff8a3d',0.36));wm.renderOrder=4;g.add(wm);tag(wm,'nullgrad');
  addLabel('0 °C · '+NUM.fzW+(EN?' (warm sector)':' (Warmsektor)'),[1.5*K,FZW+0.3,-0.8*K],'fzl','nullgrad',1).key='fzW';
  addLabel('0 °C · '+NUM.fzC+(EN?' (cold air)':' (Kaltluft)'),[-9.5*K,FZC+0.3,-2.5*K],'fzl','nullgrad',1).key='fzC';
  addLabel('−20 °C',[-9.5*K,FZC+3.4,-2.5*K],'fzl','nullgrad',2);
  const m=Math.floor(n*0.5),dm=(d1+d2)/2;addLabel('Gefrierender Regen (FZRA)',[WFd[m][0]+nrm[m][0]*dm,FZW+0.3,WFd[m][1]+nrm[m][1]*dm],'fzl','nullgrad',1);
}
let SCG=null;const SCL=[];
function buildScale(){
  const g=L.scale.g,mat=mLam('#f3f6fa');SCG=new THREE.Group();g.add(SCG);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,13.7,8),mat);pole.position.set(-XW,13.7/2,-ZW);SCG.add(pole);
  const tk=[];for(let km=1;km<=13;km++)tk.push(-XW,km,-ZW,-XW+0.18,km,-ZW);
  const fls=[50,100,180,240,300,340,390,450];
  fls.forEach(f=>{const m=f*30.48,km=m/1000;tk.push(-XW,km,-ZW,-XW+0.45,km,-ZW,-XW,km,-ZW,-XW,km,-ZW+0.4);const fl='FL'+String(f).padStart(3,'0'),t0=`${fl} · ${Math.round(isaP(m))} hPa · ${fmt(isaT(m),0)} °C`,o=addLabel(t0,[-XW+0.5,km,-ZW],'scale','isa',[100,180,300,390].includes(f)?1:2,'',null,60*K);o.an='l';o.p0=o.p.clone();o.t0=t0;o.ts=fl;SCL.push(o);});
  SCG.add(new THREE.LineSegments(geoFrom(tk),mLine('#ffffff',0.9)));
  const fr=[];for(const [x,z] of [[XW,-ZW],[XW,ZW],[-XW,ZW]])fr.push(x,0,z,x,13.7,z);g.add(new THREE.LineSegments(geoFrom(fr),mLine('#ffffff',0.25)));
}
function buildWind(){
  const g=L.wind.g;
  const wAt=(x,z)=>{const i=clamp(Math.round((x+XW)*10),1,NX-2),j=clamp(Math.round((z+ZW)*10),1,NZ-2);const px=(Pg[j*NX+i+1]-Pg[j*NX+i-1])/0.2,pz=(Pg[(j+1)*NX+i]-Pg[(j-1)*NX+i])/0.2;let vx=(0.15*pz-0.07*px)*K,vz=(-0.15*px-0.07*pz)*K;const sp=Math.hypot(vx,vz);if(sp>1.3){vx*=1.3/sp;vz*=1.3/sp;}return [vx,vz];};
  psys('wind',Math.round(1500*K),g,(s,first)=>{s.x=rr(-XW+0.1,XW-0.1);s.z=rr(-ZW+0.1,ZW-0.1);s.life=rr(2.5,6);s.age=first?rr(0,s.life):0;},(s,dt)=>{
    const [vx,vz]=wAt(s.x,s.z);s.x+=vx*dt;s.z+=vz*dt;s.age+=dt;
    if(s.age>s.life||Math.abs(s.x)>XW-0.05||Math.abs(s.z)>ZW-0.05){s.x=rr(-XW+0.1,XW-0.1);s.z=rr(-ZW+0.1,ZW-0.1);s.life=rr(2.5,6);s.age=0;}
    s.y=Hy(s.x,s.z)+0.35;s.tx=s.x-vx*0.45;s.ty=s.y;s.tz=s.z-vz*0.45;const sp=Math.min(1,Math.hypot(vx,vz)/1.1);
    s.r=lerp(0.78,1,sp);s.g=lerp(0.9,0.84,sp);s.b=lerp(1,0.25,sp);s.a=0.95*Math.min(1,s.age/0.5,(s.life-s.age)/0.6);});
}
const slab=new THREE.Mesh(new THREE.BoxGeometry(2*XW,0.5,2*ZW),new THREE.MeshLambertMaterial({color:0x4e4034,side:THREE.DoubleSide}));slab.position.y=-0.26;scene.add(slab);
[buildTerrain,buildIsobars,buildFronts,buildSurfaces,buildFrontClouds,buildPressure,buildCb,buildFoehn,buildJet,buildTropo,buildFzl,buildScale,buildWind].forEach(f=>{try{f();}catch(e){console.error(f.name,e);}});

/* ---------- section panel ---------- */
const SPW=Math.round(768*K/16)*16,SPH=320,secCv=document.createElement('canvas');secCv.width=SPW;secCv.height=SPH;const sctx=secCv.getContext('2d');
const secTex=new THREE.CanvasTexture(secCv);secTex.minFilter=THREE.LinearFilter;secTex.generateMipmaps=false;
const secMat=new THREE.MeshBasicMaterial({map:secTex,transparent:true,depthWrite:false,side:THREE.DoubleSide});
const pan=new THREE.Mesh(new THREE.PlaneGeometry(1,14),secMat);pan.position.y=7;pan.renderOrder=12;pan.visible=false;euRoot.add(pan);
L.secp={g:new THREE.Group(),on:false,s:'eu'};
const secL=[addLabel('Kaltluft',[0,0,0],'secp','kaltfront',1),addLabel('Warmluft',[0,0,0],'secp','warmsektor',1),addLabel('Stratosphäre',[0,0,0],'secp','tropo',1),addLabel('Jetstream',[0,0,0],'secp','jet',1),addLabel('0 °C',[0,0,0],'secp','nullgrad',2),addLabel('Gefrierender Regen',[0,0,0],'secp','nullgrad',1)];
secL.forEach(o=>o.far=-1);
/* section geometry: keep the side where p·e <= c, look from +e; r = left-to-right along the cut */
const WFA=(()=>{const l=plen(WFd),a=along(WFd,l*0.78),b=along(WFd,l*0.78-0.6),c=along(WFd,l*0.78+0.6),n=Math.hypot(c.x-b.x,c.z-b.z);return {x:a.x,z:a.z,e:[(c.x-b.x)/n,(c.z-b.z)/n]};})();
const WFC=WFA.x*WFA.e[0]+WFA.z*WFA.e[1];
const SECM={ns:[0,1],we:[1,0],wf:WFA.e},secDef=m=>m==='ns'?0:m==='we'?FX:m==='wf'?WFC:0;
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
function placeScale(){
  if(SCN!=='eu'){const o=SCE[SCN].scaleObj;if(!o)return;if(sec.mode==='off')o.place();else{const S=secSeg(),s0=sec.sl!=null?clamp(sec.sl,S.s0,S.s1-1):S.s0+0.4;o.place(S.ox+s0*S.r[0]-S.e[0]*0.03,S.oz+s0*S.r[1]-S.e[1]*0.03);}return;}
  if(!SCG)return;const on=sec.mode!=='off';
  if(on){const S=secSeg(),th=Math.atan2(-S.r[1],S.r[0]),cs=Math.cos(th),sn=Math.sin(th),s0=sec.sl!=null?clamp(sec.sl,S.s0,S.s1-1):S.s0,px=S.ox+s0*S.r[0]-S.e[0]*0.03,pz=S.oz+s0*S.r[1]-S.e[1]*0.03;
    SCG.rotation.set(0,th,0);SCG.position.set(px-(-XW*cs-ZW*sn),0,pz-(XW*sn-ZW*cs));}
  else{SCG.rotation.set(0,0,0);SCG.position.set(0,0,0);}
  SCG.updateMatrix();
  SCL.forEach(o=>{o.p.copy(o.p0).applyMatrix4(SCG.matrix);const t=on?o.ts:o.t0;if(o.el.textContent!==t){o.el.textContent=t;o.w=0;}});}
function drawSection(){
  if(SCN!=='eu'){pan.visible=false;L.secp.on=false;placeScale();return;}
  const on=sec.mode!=='off';pan.visible=on;L.secp.on=on;placeScale();if(!on)return;
  const S=secSeg(),{e,r}=S,len=S.s1-S.s0,W=SPW,Hc=SPH,dy=14/Hc,img=sctx.createImageData(W,Hc),px=img.data,cols=[],showJ=L.jet.on,showT=L.tropo.on,showF=L.fzl.on;let iz=-1,bz=0;
  pan.scale.x=len;pan.rotation.y=Math.atan2(-r[1],r[0]);{const sm=(S.s0+S.s1)/2;pan.position.set(S.ox+sm*r[0]-e[0]*0.003,7,S.oz+sm*r[1]-e[1]*0.003);}
  for(let i=0;i<W;i++){const u=(i+0.5)/W,sv=S.s0+len*u,x=S.ox+sv*r[0],z=S.oz+sv*r[1],h=Math.max(0,H(x,z)),w=pinfo(x,z,WFd),c=pinfo(x,z,CFd);
    const Dw=w.side>0?w.d*SW*Math.exp(-(w.over*w.over)/2):0,D=Math.max(Dw,c.side<0?c.d*SC:0),T=tropo(x,z),j=pinfo(x,z,JETd),js=JS[Math.round(clamp(j.s/j.len,0,1)*180)],st=pinfo(x,z,STJd),ss=STs[Math.round(clamp(st.s/st.len,0,1)*80)];
    const cl=cloudsAt(x,z,h,w,c).filter(q=>L[q[2]].on&&q[3]>0.02).map(q=>{const th=q[1]-q[0],rg=q[5]==null?0.7:q[5],a=rg*Math.min(1.1,0.25+th*0.14),b=rg*Math.min(0.55,0.15+th*0.06),fq=0.6+1.5*rg;return [q[0]+(fbm(sv*fq*1.1+q[0]*3.7,q[1]*1.3)-0.5)*2.2*b,q[1]+(fbm(sv*fq*1.4+9.1,q[1]*2.9+q[0])-0.5)*2.2*a,q[3],Math.min(0.32,0.1+th*0.05),th,q[4]];});
    const F=fzl(x,z,D),fr=showF&&Dw>=D-0.01&&D>F+0.08&&D<FZW-0.05&&D>h+0.1;if(fr&&D-F>bz&&i>W*0.1&&i<W*0.9){bz=D-F;iz=i;}
    cols.push({x,z,h,D,T,F,fr,jd:j.d,jy:js.y,jk:sk(js.t),sd:st.d,sy:ss.y,cl,sv});}
  const M=new Float32Array(W*Hc),SH=new Float32Array(W*Hc).fill(1);
  for(let i=0;i<W;i++){const o=cols[i];if(!o.cl.length)continue;
    for(let rw=0;rw<Hc;rw++){const y=14*(1-(rw+0.5)/Hc);if(y<o.h)continue;let m=0,sh=1;
      for(const q of o.cl){if(y<q[0]-q[3]||y>q[1]+q[3])continue;const a=q[2]*smooth(q[0]-q[3],q[0]+q[3],y)*(1-smooth(q[1]-q[3],q[1]+q[3],y));if(a>m){m=a;sh=q[5]+(1-q[5])*clamp((y-q[0])/Math.max(0.3,q[4]),0,1);}}
      M[rw*W+i]=m;SH[rw*W+i]=sh;}}
  const M2=new Float32Array(W*Hc);
  for(let rw=0;rw<Hc;rw++){const o=rw*W;for(let i=0;i<W;i++){let a=0,wt=0;for(let k=-3;k<=3;k++){const j=i+k;if(j<0||j>=W)continue;const ww=4-Math.abs(k);a+=M[o+j]*ww;wt+=ww;}M2[o+i]=a/wt;}}
  const FLK=[3.048,6.096,9.144,12.192];
  for(let rw=0;rw<Hc;rw++){const y=14*(1-(rw+0.5)/Hc);
    for(let i=0;i<W;i++){const o=cols[i],k=(rw*W+i)*4;let R,G,Bc,A;
      if(y<o.h){R=112;G=92;Bc=74;A=252;}
      else{
        if(y>o.T){R=184;G=168;Bc=242;A=250;}else if(y<o.D){R=128;G=176;Bc=255;A=250;if(o.fr&&y>o.F){if((i+rw)%9<3){R=255;G=128;Bc=50;}else{R=214;G=178;Bc=210;}}}else{R=255;G=181;Bc=134;A=250;}
        for(const f of FLK)if(Math.abs(y-f)<dy*0.6&&(i%6)<3){R+=(255-R)*0.35;G+=(255-G)*0.35;Bc+=(255-Bc)*0.35;}
        if(showJ){const e60=(o.jd/1.45)**2+((y-o.jy)/1.9)**2;
          if(e60<1){R=255;G=220;Bc=120;A=232;const a=0.75+0.25*o.jk,b=1.0+0.3*o.jk;if((o.jd/a)**2+((y-o.jy)/b)**2<1){R=255;G=160;Bc=40;A=240;if(o.jk>0.12){const f=Math.sqrt((o.jk-0.12)/0.88);if((o.jd/(0.5*f))**2+((y-o.jy)/(0.65*f))**2<1){R=232;G=52;Bc=28;A=248;}}}}
          if((o.sd/0.95)**2+((y-o.sy)/1.2)**2<1){R=255;G=220;Bc=120;A=228;if((o.sd/0.5)**2+((y-o.sy)/0.7)**2<1){R=255;G=160;Bc=40;A=238;}}}
        const m=M2[rw*W+i];if(m>0.004){const c=252*SH[rw*W+i]*(0.95+0.1*fbm(o.sv*2.6,y*2.2));R+=(c-R)*m;G+=(c-G)*m;Bc+=(c+3-Bc)*m;A+=(248-A)*m;}
        if(showT&&Math.abs(y-o.T)<dy*1.3){R=120;G=86;Bc=220;A=255;}
        else if(showF&&(Math.abs(y-o.F)<dy*1.1||(o.D>o.F+0.08&&o.D<FZW&&y>o.D&&Math.abs(y-FZW)<dy*1.1))&&(i%12)<7){R=0;G=170;Bc=215;A=255;}
        else if(o.D>0.05&&o.D<o.T&&Math.abs(y-o.D)<dy*1.1){R=255;G=255;Bc=255;A=255;}
      }
      px[k]=R;px[k+1]=G;px[k+2]=Bc;px[k+3]=A;}}
  sctx.putImageData(img,0,0);
  if(sec.mode==='we'&&Math.abs(sec.c-FX)<1.7&&L.foehn.on){const zr=ridgeZ(sec.c),uz=z=>(ZW-z)/(2*ZW)*W,gr=sctx.createLinearGradient(uz(zr+1.5),0,uz(zr-1.2),0);gr.addColorStop(0,'#2f7ff0');gr.addColorStop(0.55,'#ffffff');gr.addColorStop(1,'#ff7a1a');
    sctx.strokeStyle=gr;sctx.lineWidth=2.5;for(const y0 of [0.9,2.4,3.6,4.8,6.0,7.3]){sctx.beginPath();let f=true;for(let z=zr+2.6;z>=Math.max(-ZW,zr-4.6);z-=0.05){const X=uz(z),Y=(1-fy(sec.c,z,y0)/14)*Hc;if(f){sctx.moveTo(X,Y);f=false;}else sctx.lineTo(X,Y);}sctx.stroke();}}
  secTex.needsUpdate=true;
  const put=(o,i,y,t)=>{if(i<0){o.far=-1;return;}const c=cols[i];o.p.set(c.x-e[0]*0.012,y,c.z-e[1]*0.012);o.far=999;if(t&&o.el.textContent!==t){o.el.textContent=t;o.w=0;}};
  let ic=-1,bc=1e9,iw=-1,bw=1e9,ij=-1,bj=0.45;
  cols.forEach((c,i)=>{if(c.D>1.2&&c.D<c.T&&c.h<1&&i>W*0.1&&i<W*0.92){const b=Math.abs(c.D-4.2);if(b<bc){bc=b;ic=i;}}if(c.D<0.05&&c.h<0.8){const b=Math.abs(i-W*0.5);if(b<bw){bw=b;iw=i;}}if(showJ&&c.jd<bj){bj=c.jd;ij=i;}});
  put(secL[0],ic,ic>=0?Math.min(cols[ic].D*0.62,2.8):0);put(secL[1],iw,iw>=0?Math.min(cols[iw].T-1.2,6.5):0);put(secL[2],Math.floor(W*0.5),cols[Math.floor(W*0.5)].T+1.1);
  put(secL[3],ij,ij>=0?cols[ij].jy+2.1:0);
  put(secL[5],iz,iz>=0?(cols[iz].F+cols[iz].D)/2-0.25:0);
  {let i=-1,F=99;if(showF){if(ic>=0&&cols[ic].F<cols[ic].D){i=ic;F=cols[ic].F;}else for(let k=Math.floor(W*0.1);k<W*0.9;k++)if(cols[k].F<F-0.02&&cols[k].F>cols[k].h+0.2&&!cols[k].fr){F=cols[k].F;i=k;}}put(secL[4],i,F+0.1,`0 °C · FL${String(Math.round(F*3.28084*10/5)*5).padStart(3,'0')}`);}
}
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
  if(SCN!=='eu'&&SCE[SCN].secD)VOL.dirty=true;
  $('#sec').value=mode;cutPuffs();drawSection();
}
let fl=null;
function fly(p,t,instant){if(instant){camera.position.copy(p);controls.target.copy(t);controls.update();fl=null;return;}fl={p0:camera.position.clone(),p1:p,t0:controls.target.clone(),t1:t,s:performance.now(),d:1100};}
function stepFly(now){const k=clamp((now-fl.s)/fl.d,0,1),e=k<0.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;camera.position.lerpVectors(fl.p0,fl.p1,e);controls.target.lerpVectors(fl.t0,fl.t1,e);if(k>=1)fl=null;}
let curView='over',userMoved=false,viewOv={};
const FC=new THREE.PerspectiveCamera(),fv=V3(0,0,0);
function fitDist(t,dir,top){
  FC.fov=camera.fov;FC.aspect=camera.aspect;FC.near=0.1;FC.far=2000;FC.updateProjectionMatrix();
  const P=[];for(const x of [-XW,XW])for(const z of [-ZW,ZW])for(const y of [-0.3,top*EX])P.push(V3(x,y,z));
  const W=Math.max(1,stage.clientWidth),H=Math.max(1,stage.clientHeight),mx=1-2*14/W,yt=1-2*Math.min(84,H*0.16)/H,yb=-1+2*Math.min(70,H*0.14)/H;
  let lo=2,hi=400;
  for(let i=0;i<26;i++){const d=(lo+hi)/2;FC.position.copy(t).addScaledVector(dir,d);FC.lookAt(t);FC.updateMatrixWorld();
    let ok=true;for(const q of P){fv.copy(q).project(FC);if(fv.z>1||fv.z<-1||Math.abs(fv.x)>mx||fv.y>yt||fv.y<yb){ok=false;break;}}
    if(ok)hi=d;else lo=d;}
  return Math.min(hi,controls.maxDistance);
}
function viewCam(V){
  let t,p;
  if(V.sec){/* on small stages the title block covers a good part of the top: keep the section below it */
    const H=stage.clientHeight,fi=H?clamp(topInset()/H,0,0.3):0,f=fi<0.12?0:fi;
    const S=secSeg(),len=S.s1-S.s0,tn=Math.tan(camera.fov*Math.PI/360),ph=SCE[SCN].top*EX,dH=ph*(f?1.12:camera.aspect<1?1.6:1.3)/(2*tn*(1-f)),dW=(len/2+1.2)/(tn*camera.aspect);
    let d=Math.max(dH,dW),sm=(S.s0+S.s1)/2;
    sec.sl=null;if(dW>dH*(f?1.2:1.7)){d=dH*(f?1:1.15)*(V.zoom||1);const hw=tn*camera.aspect*d;sm=clamp((V.c[0]-S.ox)*S.r[0]+(V.c[2]-S.oz)*S.r[1]+(V.sh||0),S.s0+hw-0.6,S.s1-hw+0.6);sec.sl=Math.max(S.s0,sm-hw*0.86);}placeScale();
    t=V3(S.ox+sm*S.r[0],ph*0.47+f*d*tn,S.oz+sm*S.r[1]);p=t.clone().add(V3(S.e[0]*d,d*0.16,S.e[1]*d));}
  else{const k=camera.aspect<0.8?1.6:camera.aspect<1.25?1.25:1;t=V3(V.c[0],V.c[1]*EX,V.c[2]);
    if(V.fit){const dir=V3(V.o[0],V.o[1],V.o[2]).normalize();p=t.clone().addScaledVector(dir,fitDist(t,dir,V.fit));}
    else p=t.clone().add(V3(V.o[0]*k,V.o[1]*k,V.o[2]*k));}
  return [p,t];
}
/* re-frame the current preset after the stage changes size, unless the user has moved the camera since */
function refit(instant){if(!curView||userMoved||!VIEWS[curView])return;const V0=VIEWS[curView],V=viewOv.sec!==undefined?Object.assign({},V0,{sec:viewOv.sec==='off'?null:viewOv.sec}):V0;const [p,t]=viewCam(V);fly(p,t,instant||RM);}
/* ov: changes for a lesson step: on/off extra layers, ex height factor, sec cross-section ('off' or [mode,c]) */
function applyView(id,instant,keep,ov){
  const V0=VIEWS[id];if(!V0)return;if((V0.s||'eu')!==SCN)setScene(V0.s||'eu');curView=id;ov=ov||{};
  const V=ov.sec!==undefined?Object.assign({},V0,{sec:ov.sec==='off'?null:ov.sec}):V0;
  if(!keep&&V.show){const on=new Set(V.show.concat(ov.on||[]));(ov.off||[]).forEach(k=>on.delete(k));SCE[SCN].keys.forEach(k=>setLayer(k,on.has(k)));}
  if(!keep)setEX(ov.ex||V.ex||SCE[SCN].ex||0.5);
  if(V.sec)setSection(V.sec[0],V.sec[1]!=null?V.sec[1]:secDef(V.sec[0]));else setSection('off');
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
    const x=clamp(o.an==='l'?o.sx+4:o.sx-o.w/2,4,W-o.w-4),y=o.an==='l'?o.sy-o.h/2:o.sy-o.h-4;
    let hit=false;for(const q of placed)if(x<q[2]+3&&x+o.w>q[0]-3&&y<q[3]+2&&y+o.h>q[1]-2){hit=true;break;}
    if(hit){o.el.style.display='none';o.vis=false;continue;}
    placed.push([x,y,x+o.w,y+o.h]);o.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  }
}

