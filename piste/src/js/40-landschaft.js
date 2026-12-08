/* Landschaft rund um den Flugplatz: Felder, Strassen, ein Fluss, Wälder, Hecken, Einzelbäume, Weiler und Hügel am Horizont.
   Fester Startwert: sieht bei jedem Laden gleich aus. Wird einmal erzeugt und bleibt bei jedem Umbau der Piste bestehen.
   Hindernisfrei bleiben das Flugplatzgelände, die Anflug- und Abflugsektoren und der Weg der Lead-in-Feuer. */
let SEED=20261208;
const RNG=()=>{let t=SEED=SEED+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+RNG()*(b-a);
const UMAC={value:1};let VEGN=0;
const AP={x0:-450,x1:RL+750,z0:-470,z1:520};
const MX0=-8500,MZ0=-10000,MS=20000,MN=2048;
const LIP=[];for(let s=-300;s<=6000;s+=40){const p=liAt(s);LIP.push(p[0],p[1])}
const ROADS=[
 {w:9,p:[[-8600,1500],[-5200,1250],[-2600,900],[-600,760],[1500,800],[3600,760],[5200,980],[8000,1400],[11600,1900]]},
 {w:8,p:[[-3000,-9900],[-2750,-5200],[-2500,-2300],[-2350,-300],[-2500,700],[-2600,900],[-3150,4200],[-3600,9900]]},
 {w:8,p:[[5200,980],[5650,-1500],[6400,-5200],[7100,-9900]]},
 {w:6,p:[[1500,800],[1400,2600],[1650,5200],[1500,9900]]},
 {w:6,p:[[-2500,-2300],[200,-2700],[2600,-2500],[5650,-1500]]}];
const RIVER=[];for(let x=-9600;x<=12600;x+=120)RIVER.push([x,4300+650*Math.sin(x/1900+.6)+260*Math.sin(x/640+1.7)]);
const VIL=[[-3050,1320,170],[5500,1260,190],[6200,-3700,160],[-2700,-3150,140],[1600,3000,150]],FARM=[];
const sd2=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/l)):0,ex=ax+dx*t-px,ez=az+dz*t-pz;return ex*ex+ez*ez};
function nearLine(P,x,z,d){for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];
 if(Math.min(a[0],b[0])-d>x||Math.max(a[0],b[0])+d<x||Math.min(a[1],b[1])-d>z||Math.max(a[1],b[1])+d<z)continue;if(sd2(x,z,a[0],a[1],b[0],b[1])<d*d)return true}return false}
/* Darf hier etwas Hohes stehen? m = Sicherheitsabstand in m */
function vClear(x,z,m){
 if(x>AP.x0-m&&x<AP.x1+m&&z>AP.z0-m&&z<AP.z1+m)return false;
 const d=x<0?-x-60:x-RL-60;if(d>-60&&d<3200&&Math.abs(z)<160+.15*Math.max(d,0)+m)return false;
 if(x<-900&&x>-6400&&z>-350&&z<3500)for(let i=0;i<LIP.length;i+=2){const ex=LIP[i]-x,ez=LIP[i+1]-z;if(ex*ex+ez*ez<(140+m)**2)return false}
 for(const r of ROADS)if(nearLine(r.p,x,z,r.w/2+m))return false;
 if(z>3000&&z<5600&&nearLine(RIVER,x,z,16+m))return false;
 for(const v of VIL)if((x-v[0])**2+(z-v[1])**2<(v[2]+m)**2)return false;
 for(const f of FARM)if((x-f[0])**2+(z-f[1])**2<(f[2]+m)**2)return false;
 /* Funkfeuer brauchen freies Gelände: DVOR 300 m ohne Bäume und Häuser, NDB 90 m */
 if((x-NAV.vor.x)**2+(z-NAV.vor.z)**2<(300+m)**2||(x-NAV.ndb.x)**2+(z-NAV.ndb.z)**2<(90+m)**2)return false;
 return true}
/* Waldstücke: unregelmässige Flecken. x, z, Halbachsen, Drehung, Nadelholzanteil, weit entfernt */
const blob=(cx,cz,rx,rz,ro,cs,far)=>{const a=rr(0,6.3),b=rr(0,6.3),c=rr(0,6.3);return{cx,cz,rx,rz,ro,cs,far,R:t=>1+.2*Math.sin(2*t+a)+.13*Math.sin(3*t+b)+.07*Math.sin(5*t+c)}};
const inBlob=(B,x,z)=>{const dx=x-B.cx,dz=z-B.cz,cs=Math.cos(B.ro),sn=Math.sin(B.ro),u=(dx*cs+dz*sn)/B.rx,v=(-dx*sn+dz*cs)/B.rz;return Math.hypot(u,v)<B.R(Math.atan2(v,u))};
const FOR=[[650,1200,560,230,.15,.55],[2450,1400,640,260,-.25,.45],[-1450,-1250,480,260,.35,.6],[1850,-1300,560,240,.1,.4],[4350,-1000,420,330,.6,.5],[4150,1400,420,380,-.3,.6],[-2250,1700,600,330,.3,.7],[-3650,-2050,560,300,-.4,.6]].map(f=>blob(...f,0))
 .concat([[-5600,3400,1200,600,.3,.75],[7600,-3900,1300,650,-.2,.6],[700,4700,1300,500,.1,.6],[2600,-4800,1200,600,.2,.65],[-4800,-4900,1000,700,.5,.7],[7800,3300,1100,650,.4,.6],[-6500,-800,650,1000,.1,.8],[3900,6300,1400,450,.2,.5]].map(f=>blob(...f,1)));
const inForest=(x,z)=>FOR.some(B=>inBlob(B,x,z));

/* Baumformen: Fichte aus drei Kegeln, Laubkrone als unregelmässige Kugel; unten dunkler */
function mergeIdx(gs){const P=[],N=[],I=[];let o=0;for(const g of gs){const p=g.attributes.position.array,n=g.attributes.normal.array;P.push(...p);N.push(...n);
 const ix=g.index?g.index.array:Array.from({length:p.length/3},(_,i)=>i);
 for(let t=0;t<ix.length;t+=3){const [a,b,c]=[ix[t],ix[t+1],ix[t+2]].map(i=>new T.Vector3(p[i*3],p[i*3+1],p[i*3+2]));if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-10)I.push(ix[t]+o,ix[t+1]+o,ix[t+2]+o)}o+=p.length/3}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g}
function shade(g,lo){const p=g.attributes.position,c=new Float32Array(p.count*3);let y0=1e9,y1=-1e9;
 for(let i=0;i<p.count;i++){y0=Math.min(y0,p.getY(i));y1=Math.max(y1,p.getY(i))}
 for(let i=0;i<p.count;i++){const k=lo+(1-lo)*(p.getY(i)-y0)/(y1-y0);c[i*3]=c[i*3+1]=c[i*3+2]=k}g.setAttribute('color',new T.BufferAttribute(c,3));return g}
function crownBall(seed,det){const s=new T.IcosahedronGeometry(1,det),p=s.attributes.position,key={},P=[],I=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=x.toFixed(3)+','+y.toFixed(3)+','+z.toFixed(3);
  if(!(k in key)){key[k]=P.length/3;const f=1+.13*Math.sin(3.1*x+seed)*Math.sin(2.7*y+2*seed)+.09*Math.sin(4.3*z+3*seed);P.push(x*f,y*f,z*f)}I.push(key[k])}
 const g=new T.BufferGeometry(),pa=new Float32Array(P);g.setAttribute('position',new T.BufferAttribute(pa,3));g.setIndex(I);g.computeVertexNormals();
 const n=g.attributes.normal;for(let i=0;i<n.count;i++){const l=Math.hypot(pa[i*3],pa[i*3+1],pa[i*3+2]);n.setXYZ(i,(n.getX(i)+pa[i*3]/l)/2,(n.getY(i)+pa[i*3+1]/l)/2,(n.getZ(i)+pa[i*3+2]/l)/2)}g.normalizeNormals();
 return shade(g,.5)}
const GCON=shade(mergeIdx([new T.ConeGeometry(1,.6,7,1,true).translate(0,.3,0),new T.ConeGeometry(.72,.5,7,1,true).translate(0,.63,0),new T.ConeGeometry(.45,.38,7,1,true).translate(0,.81,0)]),.45);
const GDEC=crownBall(1.3,0),GCLUMP=crownBall(2.1,0),GTRUNK=new T.CylinderGeometry(.5,.65,1,5,1,true).translate(0,.5,0);
/* Hausform: Wände als Quader, Satteldach als Prisma (First in Längsrichtung) */
const GWALL=new T.BoxGeometry(1,1,1).translate(0,.5,0);
const GROOF=(()=>{const A=[-.5,0,-.5],B=[.5,0,-.5],Cc=[0,1,-.5],D=[-.5,0,.5],E=[.5,0,.5],F=[0,1,.5],g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([A,Cc,B,D,E,F,A,D,F,A,F,Cc,B,Cc,F,B,F,E].flat(),3));g.computeVertexNormals();return g})();

function buildVeg(){
 const VEG=new T.Group();VEG.visible=st.vis.n_veg;G.n_veg=VEG;S.add(VEG);
 const TR=[],DOTS=[],HOUSE=[],HEDGE=[];
 const tree=(k,x,z,h,r)=>{TR.push([k,x,z,h,r])};
 /* Weiler: Häuser mit Gärten, dazu einzelne Höfe */
 const house=(x,z,ry,w,d,h,rh,wc,rc)=>HOUSE.push([x,z,ry,w,d,h,rh,wc,rc]);
 const WC=['#e3dccd','#d9cdb6','#efe9dc','#cbbfa6','#d8d2c6','#e8d9bd'],RCl=['#8c3f2b','#7a3424','#9b4a32','#5e5c5a','#6a3a2c','#7f4a36'];
 const one=a=>a[Math.floor(RNG()*a.length)];
 const VR=VIL.map(([vx,vz,vr])=>{let best=null,bd=1e18;
  for(const r of ROADS)for(let i=1;i<r.p.length;i++){const [ax,az]=r.p[i-1],[bx,bz]=r.p[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((vx-ax)*dx+(vz-az)*dz)/(dx*dx+dz*dz))),px=ax+dx*t,pz=az+dz*t,d=(px-vx)**2+(pz-vz)**2;if(d<bd){bd=d;best=[px,pz]}}
  const d=Math.sqrt(bd),ux=(best[0]-vx)/d,uz=(best[1]-vz)/d;return{w:6,p:[[vx-ux*vr*.95,vz-uz*vr*.95],[vx,vz],d>vr?best:[vx+ux*vr*.95,vz+uz*vr*.95]],a:Math.atan2(-uz,ux)}});
 ROADS.push(...VR);
 /* Zufahrten zu DVOR und NDB */
 ROADS.push({w:4,p:[[NAV.vor.x,NAV.vor.z+36],[NAV.vor.x,AP.z0+12]]},{w:4,p:[[NAV.ndb.x+22,NAV.ndb.z],[-2395,0]]});
 VIL.forEach(([vx,vz,vr],vi)=>{const base=VR[vi].a,n=Math.round(vr*vr/1250),pl=[];let tries=0;
  while(pl.length<n&&tries++<900){const a=rr(0,6.283),d=Math.sqrt(RNG())*vr*.9,x=vx+Math.cos(a)*d,z=vz+Math.sin(a)*d;if(pl.some(p=>(p[0]-x)**2+(p[1]-z)**2<24*24)||nearLine(VR[vi].p,x,z,11))continue;
   pl.push([x,z]);const big=RNG()<.15;house(x,z,base+(RNG()<.5?0:Math.PI/2)+rr(-.08,.08),big?rr(16,24):rr(9,13),big?rr(11,14):rr(8,10),big?rr(5.5,7):rr(4.5,6),big?rr(3.5,5):rr(3,4.5),one(WC),one(RCl))}
  for(let i=0,k=0;i<n&&k<200;k++){const a=rr(0,6.283),d=Math.sqrt(RNG())*vr*1.05,x=vx+Math.cos(a)*d,z=vz+Math.sin(a)*d;if(pl.some(p=>(p[0]-x)**2+(p[1]-z)**2<14*14)||nearLine(VR[vi].p,x,z,6))continue;tree(1,x,z,rr(7,13),rr(2.6,4.2));i++}});
 for(let k=0;k<400&&FARM.length<14;k++){const a=rr(0,6.283),d=rr(2300,7200),x=1500+Math.cos(a)*d*1.15,z=Math.sin(a)*d;
  if(!vClear(x,z,70)||inForest(x,z))continue;const ry=rr(0,Math.PI);FARM.push([x,z,45]);
  house(x,z,ry,rr(10,13),rr(8,10),rr(5,6.5),rr(3.5,4.5),one(WC),one(RCl));
  house(x+Math.cos(ry)*24,z-Math.sin(ry)*24,ry,rr(24,34),rr(13,16),rr(6,8),rr(4,5.5),one(['#8a6b4c','#9c9488','#7c5c40']),one(['#6b6b6b','#8c3f2b','#5a4a3c']));
  for(let i=0;i<6;i++){const b=rr(0,6.283),e=rr(26,40);tree(1,x+Math.cos(b)*e,z+Math.sin(b)*e,rr(9,16),rr(3.4,5.2))}}
 /* Wälder: nahe als Einzelbäume, ferne als gröbere Baumgruppen */
 for(const B of FOR){const sp=B.far?60:22,R=1.45*Math.max(B.rx,B.rz),mg=B.far?14:6;
  for(let gx=B.cx-R;gx<B.cx+R;gx+=sp)for(let gz=B.cz-R;gz<B.cz+R;gz+=sp){const x=gx+rr(-.45,.45)*sp,z=gz+rr(-.45,.45)*sp;
   if(!inBlob(B,x,z)||!vClear(x,z,mg))continue;const con=RNG()<B.cs+.3*Math.sin(x/210+B.cx)*Math.cos(z/170);
   if(B.far)tree(con?3:2,x,z,rr(18,27),con?rr(10,13):rr(16,21));else tree(con?0:1,x,z,con?rr(15,27):rr(13,23),con?rr(3,4.2):rr(4.4,6.4));
   DOTS.push(x,z,B.far?34:14)}}
 /* Felder im leicht gedrehten Raster, mit Streifenparzellen; einzelne Feldränder tragen Hecken */
 const AR=.21,ca=Math.cos(AR),sa=Math.sin(AR),W2=(u,v)=>[1500+u*ca-v*sa,u*sa+v*ca],FIELDS=[];
 const FC=[['#5b7639',5],['#657f42',4],['#516c37',4],['#738b4d',2.5],['#9a9060',2],['#aa9d67',1.5],['#867c53',1.5],['#665542',1.5],['#715f4b',1],['#44602e',2],['#b3a447',.25]],FW=FC.reduce((s,c)=>s+c[1],0);
 const fcol=()=>{let r=RNG()*FW;for(const c of FC)if((r-=c[1])<0)return c[0];return FC[0][0]};
 for(let u=-15000;u<15000;){const w=rr(120,400);for(let v=-15000;v<15000;){const h=rr(100,480),ns=RNG()<.25?2+Math.floor(RNG()*3):1;
   for(let s=0;s<ns;s++){const u0=u+w*s/ns+2.5,w0=w/ns-5;FIELDS.push([u0,v+2.5,w0,h-5,fcol(),...W2(u0+w0/2,v+h/2)])}
   if(RNG()<.04)HEDGE.push([...W2(u,v),...W2(u+w,v)]);if(RNG()<.03)HEDGE.push([...W2(u,v),...W2(u,v+h)]);v+=h}u+=w}
 /* Parzellen unter und neben den Weilern sind Wiesen und Gärten */
 FIELDS.forEach((f,i)=>{for(const [vx,vz,vr] of VIL){const x=vx-1500,uc=x*ca+vz*sa,vc=-x*sa+vz*ca,du=Math.max(f[0]-uc,0,uc-f[0]-f[2]),dv=Math.max(f[1]-vc,0,vc-f[1]-f[3]);if(du*du+dv*dv<(vr*1.05)**2){f[4]=['#5b7639','#627e40','#567137','#5f7a3c'][i%4];break}}});
 for(const [x0,z0,x1,z1] of HEDGE){const l=Math.hypot(x1-x0,z1-z0),mx=(x0+x1)/2-1500,mz=(z0+z1)/2;if(mx*mx/1.3+mz*mz>5800*5800)continue;
  for(let s=rr(0,8);s<l;s+=rr(6,10)){if(RNG()<.12){s+=rr(10,30);continue}const x=x0+(x1-x0)*s/l+rr(-1.5,1.5),z=z0+(z1-z0)*s/l+rr(-1.5,1.5);if(!vClear(x,z,4))continue;
   tree(RNG()<.12?0:1,x,z,rr(7,15),rr(2.6,4.4));DOTS.push(x,z,5)}}
 for(let i=0,n=0;i<6000&&n<380;i++){const a=rr(0,6.283),d=Math.sqrt(rr(.02,1))*6500,x=1500+Math.cos(a)*d*1.2,z=Math.sin(a)*d;
  if(!vClear(x,z,12)||inForest(x,z))continue;tree(1,x,z,rr(11,20),rr(4.5,7));DOTS.push(x,z,5);n++}
 for(let i=1;i<RIVER.length;i++){const [x0,z0]=RIVER[i-1],[x1,z1]=RIVER[i];if(x0<-5500||x0>8500)continue;const l=Math.hypot(x1-x0,z1-z0),nx=-(z1-z0)/l,nz=(x1-x0)/l;
  for(let s=0;s<l;s+=16)for(const sd of[-1,1]){if(RNG()<.5)continue;const o=sd*rr(22,30),x=x0+(x1-x0)*s/l+nx*o,z=z0+(z1-z0)*s/l+nz*o;if(vClear(x,z,3)&&!inForest(x,z)){tree(1,x,z,rr(9,17),rr(3.2,5));DOTS.push(x,z,5)}}}

 /* Bodentextur: Felder, Fluss, Waldboden, Hecken, Strassen, Weiler, Flugplatzgelände. Grob für 20 km, fein für die inneren 7 km */
 function paint(N,ox,oz,size,edge,fine){const cv2=document.createElement('canvas');cv2.width=cv2.height=N;const g=cv2.getContext('2d'),k=N/size,mg=size*.55+400,cx=ox+size/2,cz=oz+size/2;
  const path=(P,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
  g.fillStyle='#56693a';g.fillRect(0,0,N,N);g.setTransform(k,0,0,k,-ox*k,-oz*k);
  g.save();g.translate(1500,0);g.rotate(AR);for(const f of FIELDS)if(Math.abs(f[5]-cx)<mg&&Math.abs(f[6]-cz)<mg){g.fillStyle=f[4];g.fillRect(f[0],f[1],f[2],f[3])}g.restore();
  path(RIVER,64,'#5e733d');path(RIVER,28,'#2f4651');
  g.fillStyle='#2c3f23';g.beginPath();for(let i=0;i<DOTS.length;i+=3)if(fine||DOTS[i+2]>8){g.moveTo(DOTS[i]+DOTS[i+2],DOTS[i+1]);g.arc(DOTS[i],DOTS[i+1],DOTS[i+2],0,6.2832)}g.fill();
  if(fine)for(const [x0,z0,x1,z1] of HEDGE)path([[x0,z0],[x1,z1]],5,'#3a4e2c');
  /* Funkfeuer-Gelände: gemähte Wiese, Kiesplätze */
  g.fillStyle='#5f7c3e';g.beginPath();g.arc(NAV.vor.x,NAV.vor.z,175,0,6.2832);g.fill();g.fillRect(NAV.ndb.x-45,NAV.ndb.z-60,90,120);
  g.fillStyle='#4f6a34';g.beginPath();g.arc(NAV.ndb.x,NAV.ndb.z,42,0,6.2832);g.fill();
  g.fillStyle='#8f8c80';g.fillRect(NAV.vor.x-17,NAV.vor.z-17,34,34);g.fillRect(NAV.ndb.x+14,NAV.ndb.z+22,16,12);
  for(const r of ROADS)path(r.p,r.w,'#8b887e');
  for(const [x,z,ry,w,d] of HOUSE){g.save();g.translate(x,z);g.rotate(-ry);g.fillStyle='#8f8c78';g.fillRect(-w/2-4,-d/2-4,w+8,d+8);g.fillStyle='#6a8443';g.fillRect(-w/2-4,d/2+4,w+8,12);g.restore()}
  g.fillStyle='#587338';g.fillRect(AP.x0,AP.z0,AP.x1-AP.x0,AP.z1-AP.z0);g.fillStyle='#5e7a3c';g.fillRect(-1150,-75,1150+AP.x0,150);
  g.strokeStyle='#77766e';g.lineWidth=6;g.strokeRect(AP.x0+10,AP.z0+10,AP.x1-AP.x0-20,AP.z1-AP.z0-20);
  if(edge){g.setTransform(1,0,0,1,0,0);g.strokeStyle='#56693a';g.lineWidth=60;g.strokeRect(0,0,N,N)}
  const ft=new T.CanvasTexture(cv2);ft.flipY=false;ft.anisotropy=ANI;ft.wrapS=ft.wrapT=T.ClampToEdgeWrapping;return ft}
 const HX0=-3500,HZ0=-4500,HS=9000,ft=paint(MN,MX0,MZ0,MS,1,0),fh=paint(MN,HX0,HZ0,HS,0,1);
 MAT.grass.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uMacro:{value:ft},uMacHi:{value:fh},uMacK:UMAC});
  sh.vertexShader='varying vec2 vMac;\nvarying vec2 vHi;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n\tvec2 wxz = ( modelMatrix * vec4( transformed, 1. ) ).xz;\n\tvMac = ( wxz - vec2( ${MX0}., ${MZ0}. ) ) / ${MS}.;\n\tvHi = ( wxz - vec2( ${HX0}., ${HZ0}. ) ) / ${HS}.;`);
  sh.fragmentShader='uniform sampler2D uMacro;\nuniform sampler2D uMacHi;\nuniform float uMacK;\nvarying vec2 vMac;\nvarying vec2 vHi;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
	vec2 eh = min( vHi, 1. - vHi );
	vec3 mc = mix( texture2D( uMacro, vMac ).rgb, texture2D( uMacHi, vHi ).rgb, smoothstep( 0., .04, min( eh.x, eh.y ) ) );
	diffuseColor.rgb = mix( diffuseColor.rgb, mc * texelColor.g * 2.6, uMacK );`)};
 MAT.grass.needsUpdate=true;

 /* Bäume als wenige InstancedMeshes: Kronen mit eigener Farbe, Stämme nur in der Nähe */
 const Q=new T.Quaternion(),EU2=new T.Euler(),M=new T.Matrix4(),P=new T.Vector3(),SC=new T.Vector3(),KC2=new T.Color();
 const kinds=[[GCON,[.30,.37],[.30,.42],[.11,.17]],[GDEC,[.2,.28],[.35,.5],[.18,.28]],[GCLUMP,[.21,.28],[.3,.42],[.16,.23]],[GCON,[.3,.36],[.28,.38],[.11,.16]]];
 const near=t=>t[0]===1&&(t[1]-1500)**2/1.6+t[2]**2<2800*2800;
 const IMs=kinds.map((K,i)=>{const n=TR.filter(t=>t[0]===i).length;if(!n)return null;const im=new T.InstancedMesh(K[0],MAT.leaf,n);im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);im.frustumCulled=false;im.userData.i=0;VEG.add(im);return im});
 const nT=TR.filter(near).length,trunk=new T.InstancedMesh(GTRUNK,MAT.bark,Math.max(1,nT));trunk.frustumCulled=false;trunk.count=0;VEG.add(trunk);
 for(const t of TR){const [kd,x,z,h,r]=t,im=IMs[kd],K=kinds[kd],ry=rr(0,6.283);let cy;
  if(kd===0||kd===3){cy=h*.1;Q.setFromEuler(EU2.set(0,ry,0));M.compose(P.set(x,cy,z),Q,SC.set(r,h*.92,r))}
  else{const fl=kd===2?.55:.82;cy=h-fl*r;Q.setFromEuler(EU2.set(rr(-.12,.12),ry,rr(-.12,.12)));M.compose(P.set(x,cy,z),Q,SC.set(r,fl*r,r*rr(.85,1.1)))}
  const i=im.userData.i++;im.setMatrixAt(i,M);KC2.setHSL(rr(...K[1]),rr(...K[2]),rr(...K[3]));im.setColorAt(i,KC2);
  if(near(t)){Q.setFromEuler(EU2.set(0,ry,0));M.compose(P.set(x,0,z),Q,SC.set(r*.13,cy+r*.2,r*.13));trunk.setMatrixAt(trunk.count++,M)}}
 IMs.forEach(im=>{if(im){im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}});trunk.instanceMatrix.needsUpdate=true;
 VEGN=TR.length;
 if(HOUSE.length){const wl=new T.InstancedMesh(GWALL,MAT.wall,HOUSE.length),rf=new T.InstancedMesh(GROOF,MAT.roof,HOUSE.length);
  HOUSE.forEach(([x,z,ry,w,d,h,rh,wc,rc],i)=>{Q.setFromEuler(EU2.set(0,ry,0));M.compose(P.set(x,0,z),Q,SC.set(w,h,d));wl.setMatrixAt(i,M);wl.setColorAt(i,KC2.set(wc));
   M.compose(P.set(x,h,z),Q,SC.set(w*1.08,rh,d*1.1));rf.setMatrixAt(i,M);rf.setColorAt(i,KC2.set(rc))});
  for(const m of[wl,rf]){m.frustumCulled=false;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;VEG.add(m)}}

 /* Hügel am Horizont: Ring ab 8,6 km, Höhe bis etwa 700 m, im Dunst bläulich */
 {const NA=200,NR=18,R0=8600,R1=34000,cx=1500,P2=[],Cl=[],I=[];
  const hn=t=>.5+.2*Math.sin(3*t+1.3)+.14*Math.sin(7*t+.4)+.09*Math.sin(13*t+2.1)+.05*Math.sin(29*t+.7);
  for(let i=0;i<=NR;i++){const f=i/NR,r=R0+(R1-R0)*f*f;for(let j=0;j<=NA;j++){const t=j/NA*2*Math.PI,n=Math.max(0,hn(t)+.12*Math.sin(r/1700+5*t)),
    h=-4+sstep(R0,R0+8000,r)*(40+700*Math.pow(n,1.7))*(1-.25*sstep(26000,R1,r));
   P2.push(cx+r*Math.cos(t),h,r*Math.sin(t));const q=Math.min(1,Math.max(0,h/600)),v=.9+.2*RNG();Cl.push((.2+.05*q)*v,(.27+.03*q)*v,(.16+.06*q)*v)}}
  for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;I.push(a,a+1,b,b,a+1,b+1)}
  const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(P2,3));hg.setAttribute('color',new T.Float32BufferAttribute(Cl,3));hg.setIndex(I);hg.computeVertexNormals();
  const hm=new T.Mesh(hg,MAT.hill);hm.frustumCulled=false;VEG.add(hm)}
 UMAC.value=st.vis.n_veg?1:0}
