/* ---------- scene: the Scirocco ahead of a Saharan low, with the Ghibli, Saharan dust and the foehn at Palermo ---------- */
/* 1 unit = 60 km, centre 14° E 36.8° N, real terrain (54-gelaende.js): from Algeria to Crete and from Sardinia to the Libyan desert.
   72 hours from day 18 (spring), 00 UTC. A low forms in the lee of the Atlas over the Sahara and moves north-east across southern Tunisia,
   the Gulf of Gabès, the Strait of Sicily and Sicily into the southern Tyrrhenian Sea and on towards the Balkans. Ahead of it hot, dry and
   dusty desert air flows north: the Chili in Tunisia, the Ghibli in Libya. Over the cooler sea the lowest air is cooled from below and takes
   up moisture, so the Scirocco reaches Malta and Sicily warm, humid and hazy, with low stratus far out over the sea; the hot desert air rides
   above this marine layer as a dusty layer. On the north coast of Sicily it comes down the mountains as a foehn, hot and dry at Palermo.
   The cold front behind the low raises a wall of dust over Libya, the temperature falls by 15 K, and over Sicily and Calabria thunderstorms
   bring mud rain. Values after SKYbrary (Sirocco: gales most common in spring, a low moving into the Gulf of Gabès, up to 20 °C between the
   air ahead of and behind the cold front, cloud, fog and rain after a long sea track; Ghibli: 10 to 20 °C warmer, 40 to 50 °C, relative humidity
   about 10 %, visibility near zero), Alpert and Ziv 1989 (Sharav cyclones: spring, lee of the Atlas, moving east faster than 10 m/s, shallow,
   10 to 20 hPa, dust storms with the cold front) and ilMeteo (foehn at Palermo with the Scirocco: relative humidity often below 30 %).
   The wind follows the pressure field (geostrophic, with friction and terrain); dust and the warm desert air are carried by the wind aloft.
   A kinematic model, not a forecast. */
{
Object.assign(LBL_EN,{'Scirocco':'Scirocco','Ghibli':'Ghibli','Chili':'Chili','Saharatief':'Saharan low','Hoch':'High','Kaltfront':'Cold front','Warmfront':'Warm front',
 'Saharastaub':'Saharan dust','Staubwand':'Wall of dust','Scirocco: feucht und dunstig':'Scirocco: humid and hazy','Hochnebel über dem Meer':'Low stratus over the sea',
 'Föhn: heiss und trocken':'Foehn: hot and dry','Stau: Wolken an der Südseite':'Cloud on the windward side','Blutregen':'Mud rain',
 'Gewitter an der Kaltfront':'Thunderstorms on the cold front','Leewellen':'Lee waves','Düse von Messina':'Strait of Messina: gap wind',
 'Khamsin: weiter östlich in Ägypten':'Khamsin: further east, in Egypt','Saharaluftschicht mit Staub':'Saharan air layer with dust','Kühle, feuchte Meeresschicht':'Cool, moist marine layer',
 'Inversion':'Inversion','Absinken: Föhn':'Descent: foehn','Kaltluft':'Cold air','Heisse Saharaluft':'Hot Saharan air','Böenfront: Windscherung':'Gust front: wind shear',
 'Hitze: grosse Dichtehöhe':'Heat: high density altitude','Turbulenz im Lee':'Turbulence in the lee','Sicht unter 1000 m':'Visibility below 1000 m',
 'Sizilien':'Sicily','Tunesien':'Tunisia','Libyen':'Libya','Algerien':'Algeria','Sahara':'Sahara','Malta':'Malta','Ätna':'Etna','Sardinien':'Sardinia','Kalabrien':'Calabria',
 'Ionisches Meer':'Ionian Sea','Tyrrhenisches Meer':'Tyrrhenian Sea','Strasse von Sizilien':'Strait of Sicily','Golf von Gabès':'Gulf of Gabès','Golf von Sirte':'Gulf of Sirte',
 'Griechenland':'Greece','Kreta':'Crete','Atlas':'Atlas','Dschebel Nafusa':'Jebel Nafusa','Apulien':'Apulia',
 'Tunis':'Tunis','Tozeur':'Tozeur','Djerba':'Djerba','Tripolis':'Tripoli','Bengasi':'Benghazi','Lampedusa':'Lampedusa','Palermo':'Palermo','Catania':'Catania',
 'Agrigent':'Agrigento','Messina':'Messina'});
const geo=geoOf(DEM),M=demOf(DEM),gx=geo.x,gz=geo.z,KM=DEM.km,DEG=Math.PI/180;
/* ---- static fields on a coarse grid (one cell about 18 km) ---- */
const NG=[112,75],NW=NG[0]+1,NN=NW*(NG[1]+1);
const gridOf=f=>{const A=new Float32Array(NN);for(let k=0;k<=NG[1];k++)for(let i=0;i<=NG[0];i++)A[k*NW+i]=f(-XW+2*XW*i/NG[0],-ZW+2*ZW*k/NG[1]);return A;};
const grd=(A,x,z)=>{const fi=clamp((x+XW)/(2*XW)*NG[0],0,NG[0]-0.001),fk=clamp((z+ZW)/(2*ZW)*NG[1],0,NG[1]-0.001),i=Math.floor(fi),k=Math.floor(fk),o=k*NW+i,u=fi-i,v=fk-k;
  return lerp(lerp(A[o],A[o+1],u),lerp(A[o+NW],A[o+NW+1],u),v);};
/* Africa: the land south of the Strait of Sicily, without Sicily, Malta, Greece and Crete */
const isAf=(lo,la)=>la<37.45&&!(la>36.55&&lo>12.25)&&!(la>34.75&&lo>13.9);
const LAND=gridOf((x,z)=>{let n=0;for(const [a,b] of [[0,0],[0.12,0],[-0.12,0],[0,0.12],[0,-0.12]])n+=M.kAt(x+a,z+b)===0?0:1;return n/5;});
const AFR=gridOf((x,z)=>M.kAt(x,z)!==0&&isAf(geo.lon(x),geo.lat(z))?1:0);
/* share of African land within about 40 km: the coastal waters off Africa where the dust raised on land still reaches the sea */
const AFN=gridOf((x,z)=>{let n=0,c=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){c++;const u=x+0.33*a,w=z+0.33*b;if(M.kAt(u,w)!==0&&isAf(geo.lon(u),geo.lat(w)))n++;}return n/c;});
/* sources of dust: the desert and the steppe south of the Atlas, low ground away from the coast */
const DES=gridOf((x,z)=>{if(M.kAt(x,z)===0||!isAf(geo.lon(x),geo.lat(z)))return 0;return smooth(34.8,33.6,geo.lat(z))*(1-smooth(0.8,1.25,M.hAt(x,z)))*smooth(4,35,M.cdAt(x,z));});
const Es=M.sm(2);
/* sea surface temperature in spring (°C): coolest in the Tyrrhenian Sea, warmest off Libya */
const sst=(x,z)=>{const la=geo.lat(z),lo=geo.lon(x);return 15.2+2.1*smooth(39,33,la)+0.6*smooth(15,22,lo)*smooth(38.5,34,la);};
/* ---- the course of the event (hours from day 18, 00 UTC) ---- */
const K_LX=[[0,5.0],[6,6.4],[12,7.9],[18,9.4],[22,10.2],[27,10.6],[32,10.7],[38,10.9],[44,11.6],[50,12.9],[56,14.7],[62,16.8],[68,18.8],[72,20.0]],
  K_LY=[[0,33.0],[6,33.3],[12,33.6],[18,33.95],[22,34.15],[27,35.1],[32,36.3],[38,37.5],[44,38.7],[50,39.7],[56,40.4],[62,41.0],[68,41.5],[72,41.8]],
  K_LD=[[0,4],[8,6.5],[18,9.5],[26,13],[34,15.5],[46,15.5],[54,13],[62,10],[72,6.5]],K_LR=[[0,280],[24,320],[48,360],[72,400]],
  K_HA=[[0,7],[18,9.5],[36,11],[54,10],[72,7.5]],K_RW=[[0,0],[36,0],[48,3],[60,5],[72,6]],K_RX=[[36,4],[72,9]],
  K_FR=[[0,0],[6,0.3],[12,1],[60,1],[70,0.45],[72,0.35]],K_BC=[[0,210],[12,205],[22,196],[30,180],[38,157],[46,150],[56,146],[72,142]],
  K_BW=[[0,80],[18,84],[30,92],[42,100],[56,106],[72,112]],K_UT=[[0,1],[48,1],[60,0.6],[72,0.3]];
const S={t:-1};
const pstate=t=>{const s=S;s.t=t;s.lx=kl(K_LX,t);s.ly=kl(K_LY,t);s.LD=kf(K_LD,t);s.LR=kl(K_LR,t);s.HA=kf(K_HA,t);s.RW=kf(K_RW,t);s.rx=kl(K_RX,t);
  s.FR=kf(K_FR,t);s.bc=kl(K_BC,t);s.bw=kl(K_BW,t);s.UT=kf(K_UT,t);s.hour=t%24;s.day=18+Math.floor(t/24);return s;};
/* daylight at the ground: 0 at night, 1 in the early afternoon (local time from the longitude) */
const dayc=(x,dh)=>{const h=((S.t-(dh||0)+geo.lon(x)/15)%24+24)%24;return smooth(7,14,h)*(1-smooth(15.5,21,h));};
/* ---- the low and its fronts ---- */
/* r: distance from the centre of the low (km), b: bearing from it (degrees, clockwise from north) */
const RR={r:0,b:0},RS={r:0,b:0};
const rel=(x,z,o)=>{const lo=geo.lon(x),la=geo.lat(z),e=(lo-S.lx)*Math.cos(la*DEG)*111.32,n=(la-S.ly)*110.57;o.r=Math.hypot(e,n);o.b=(Math.atan2(e,n)/DEG+360)%360;return o;};
const wrap=a=>((a%360)+540)%360-180;
/* the sectors around the low: ws warm sector (between the warm and the cold front), bc behind the cold front (the cold air, it wraps round
   to the north-west), aw ahead of the warm front; cf: distance from the cold front in km, positive behind it; wf: from the warm front,
   positive on its warm side; 9999 far away from a front */
const SQ={ws:0,bc:0,aw:0,cf:9999,wf:9999},SQ2={ws:0,bc:0,aw:0,cf:9999,wf:9999};
const sectors=(R,o)=>{const wid=clamp(45/(R.r+1)/DEG,1.5,30),uc=(R.b-S.bc+360)%360,uw=(R.b-S.bw+360)%360,span=(S.bc-S.bw+360)%360,ac=wrap(uc),aw=wrap(uw);
  o.bc=smooth(-wid,wid,ac)*(1-smooth(150,190,uc));o.ws=smooth(-wid,wid,aw)*(1-smooth(span-wid,span+wid,uw));o.aw=Math.max(0,1-o.bc-o.ws);
  o.cf=Math.abs(ac)<90?R.r*Math.sin(ac*DEG):9999;o.wf=Math.abs(aw)<90?R.r*Math.sin(aw*DEG):9999;return o;};
/* a point of a front: r km from the low on the bearing b */
const frPt=(r,b,o)=>{const la=S.ly+r*Math.cos(b*DEG)/110.57,lo=S.lx+r*Math.sin(b*DEG)/(111.32*Math.cos(la*DEG));o[0]=gx(lo);o[1]=gz(la);return o;};
/* surface pressure (QNH, hPa): the low, the high over the eastern Mediterranean, troughs along the fronts, rising pressure behind the cold front */
const G2=(dx,dy,r)=>Math.exp(-(dx*dx+dy*dy)/(r*r));
const pres=(x,z)=>{const s=S,lo=geo.lon(x),la=geo.lat(z),cs=Math.cos(la*DEG)*111.32;rel(x,z,RS);
  let p=1013+s.HA*G2((lo-25.5)*cs,(la-34.2)*110.57,950)+s.RW*G2((lo-s.rx)*cs,(la-38.2)*110.57,750)-s.LD/(1+(RS.r/s.LR)**2);
  if(s.FR>0.01){sectors(RS,SQ2);const c=SQ2.cf,w=SQ2.wf;
    if(c<9000)p-=s.FR*1.0*Math.exp(-((c/120)**2))*Math.exp(-RS.r/1000);
    if(w<9000)p-=s.FR*0.5*Math.exp(-((w/150)**2))*Math.exp(-RS.r/700);
    p+=s.FR*2.0*SQ2.bc*smooth(0,300,c<9000?c:300)*Math.exp(-RS.r/1300);}
  return p;};
/* ---- wind ---- */
const vg=[0,0],gr=[0,0];
/* geostrophic wind (m/s; o[0] to the east, o[1] to the south) from the pressure gradient */
/* round the low the wind is weaker than geostrophic (gradient wind): the closer to the centre, the more */
const RV={r:0,b:0};
const vGeo=(x,z,o)=>{const e=0.2,px=(pres(x+e,z)-pres(x-e,z))/(2*e),pz=(pres(x,z+e)-pres(x,z-e))/(2*e),f=1.458e-4*Math.sin(geo.lat(z)*DEG),k=100/(KM*1000)/(1.2*f);
  o[0]=pz*k;o[1]=-px*k;rel(x,z,RV);const vgs=Math.hypot(o[0],o[1]),q=4*vgs/(f*Math.max(40,RV.r)*1000),c=lerp(2/(1+Math.sqrt(1+q)),1,smooth(900,1500,RV.r));o[0]*=c;o[1]*=c;return o;};
/* the terrain: stable air flows round the mountains rather than over them, and speeds up down the lee slopes */
const terr=(x,z,u,v,o)=>{M.grad(2,x,z,gr);const gl=Math.hypot(gr[0],gr[1]),s0=Math.hypot(u,v);if(gl<1e-4||s0<0.3){o[0]=u;o[1]=v;return o;}
  const nx=gr[0]/gl,nz=gr[1]/gl,dp=u*nx+v*nz,dn=dp/s0,st=smooth(0.004,0.03,gl),k=0.45*st*smooth(-0.2,0.4,dn);
  let a=u-k*dp*nx,b=v-k*dp*nz;const up=1+0.6*st*smooth(0.1,0.7,-dn),s1=Math.hypot(a,b)||1;o[0]=a*s0*up/s1;o[1]=b*s0*up/s1;return o;};
/* wind near the ground: weaker than the geostrophic wind and turned towards low pressure, more on land; over the desert stronger by day */
const vSurf=(x,z,o)=>{vGeo(x,z,vg);const la=grd(LAND,x,z),a=(17+15*la)*DEG,f=0.74-0.22*la,u=vg[0],vn=-vg[1],ca=Math.cos(a),sa=Math.sin(a);
  let U=(u*ca-vn*sa)*f,V=-(u*sa+vn*ca)*f;const af=grd(AFR,x,z);
  /* over the desert by day the deep, well mixed layer brings the strong wind from aloft down to the ground: the Ghibli is strongest in the afternoon */
  if(af>0.05){const dm=0.6*af*dayc(x);if(dm>0.01){const s9=9*S.UT;U=lerp(U,0.65*(1.05*vg[0]+0.707*s9),dm);V=lerp(V,0.65*(1.05*vg[1]-0.707*s9),dm);}}
  if(la>0.05)return terr(x,z,U,V,o);o[0]=U;o[1]=V;return o;};
/* wind aloft (about 2.5 km): the flow that carries the desert air and the dust, south-westerly ahead of the upper trough */
const vAl=(x,z,o)=>{vGeo(x,z,o);const s=9*S.UT;o[0]=1.05*o[0]+0.707*s;o[1]=1.05*o[1]-0.707*s;return o;};
/* ---- warm desert air and dust: carried by the wind aloft, computed once for every hour ---- */
const NT=[84,56],TW=NT[0]+1,TN=TW*(NT[1]+1),TH=73,SAh=new Float32Array(TH*TN),DUh=new Float32Array(TH*TN);
const tX=i=>-XW+2*XW*i/NT[0],tZ=k=>-ZW+2*ZW*k/NT[1];
const trc=(A,h,x,z)=>{const fi=clamp((x+XW)/(2*XW)*NT[0],0,NT[0]-0.001),fk=clamp((z+ZW)/(2*ZW)*NT[1],0,NT[1]-0.001),i=Math.floor(fi),k=Math.floor(fk),o=h*TN+k*TW+i,u=fi-i,v=fk-k;
  return lerp(lerp(A[o],A[o+1],u),lerp(A[o+TW],A[o+TW+1],u),v);};
const trAt=(A,x,z)=>{const t=clamp(S.t,0,72),h=Math.min(71,Math.floor(t));return lerp(trc(A,h,x,z),trc(A,h+1,x,z),t-h);};
/* sa: share of hot desert air at about 1.5 km (0..1, it sets the temperature there: 7 °C without, 23 °C with); du: dust in the column (about 0..1.5) */
/* behind the cold front the cooler air: the front is a boundary the tracer cannot see (the wind aloft would carry it ahead of the front) */
const RT={r:0,b:0},QT={ws:0,bc:0,aw:0,cf:9999,wf:9999};
const saAt=(x,z)=>{const a=trAt(SAh,x,z);if(S.FR<0.02)return a;rel(x,z,RT);sectors(RT,QT);const cm=Math.min(1,2*S.FR)*QT.bc*smooth(-5,45,QT.cf<9000?QT.cf:400);return cm>0.01?lerp(a,Math.min(a,0.2),cm):a;},
  duAt=(x,z)=>trAt(DUh,x,z),t850=sa=>7+16*sa;
let trOK=false;
const tracers=()=>{if(trOK)return;trOK=true;const t0=S.t;
  const U=new Float32Array(TH*TN),V=new Float32Array(TH*TN),W=new Float32Array(TH*TN),RN=new Float32Array(TH*TN),WS=new Float32Array(TH*TN),BC=new Float32Array(TH*TN),P=new Float32Array(TN),R={r:0,b:0},Q={};
  const AF=new Float32Array(TN),DS=new Float32Array(TN),LA=new Float32Array(TN),LT=new Float32Array(TN);
  for(let k=0;k<=NT[1];k++)for(let i=0;i<=NT[0];i++){const n=k*TW+i,x=tX(i),z=tZ(k);AF[n]=grd(AFR,x,z);DS[n]=grd(DES,x,z);LA[n]=grd(LAND,x,z);LT[n]=geo.lat(z);}
  for(let h=0;h<TH;h++){pstate(h);
    for(let n=0;n<TN;n++)P[n]=pres(tX(n%TW),tZ((n-n%TW)/TW));
    for(let k=0;k<=NT[1];k++)for(let i=0;i<=NT[0];i++){const n=k*TW+i,x=tX(i),z=tZ(k),i0=Math.max(0,i-1),i1=Math.min(NT[0],i+1),k0=Math.max(0,k-1),k1=Math.min(NT[1],k+1),
      px=(P[k*TW+i1]-P[k*TW+i0])/(tX(i1)-tX(i0)),pz=(P[k1*TW+i]-P[k0*TW+i])/(tZ(k1)-tZ(k0)),f=1.458e-4*Math.sin(LT[n]*DEG),kk=100/(KM*1000)/(1.2*f),ug=pz*kk,vq=-px*kk,o=h*TN+n;
      U[o]=1.05*ug+0.707*9*S.UT;V[o]=1.05*vq-0.707*9*S.UT;W[o]=lerp(Math.hypot(ug,vq)*(0.74-0.22*LA[n]),0.65*Math.hypot(U[o],V[o]),0.6*AF[n]*dayc(x));
      rel(x,z,R);sectors(R,Q);WS[o]=Q.ws;BC[o]=Q.bc*smooth(-20,40,Q.cf<9000?Q.cf:400);
      /* rain washes the dust out: the band of the cold front north of the desert, the rain near the low */
      RN[o]=S.FR*((Q.cf<9000?Math.exp(-(((Q.cf-15)/55)**2)):0)*smooth(34,35.2,LT[n])+0.7*Q.aw*(1-smooth(150,450,R.r)));}}
  let A=new Float32Array(TN),B=new Float32Array(TN);
  for(let n=0;n<TN;n++){A[n]=DS[n]>0.05||(AF[n]>0.5&&LT[n]<34)?0.65:0.06*smooth(36,33,LT[n]);B[n]=DS[n]*0.3;}
  SAh.set(A,0);DUh.set(B,0);
  /* semi-Lagrangian steps of half an hour: each point takes the value from where the air came from */
  const smp=(X,x,z,bs)=>{if(x<-XW||x>XW||z<-ZW)return bs?0:0;if(z>ZW)return bs;const fi=(x+XW)/(2*XW)*NT[0],fk=(z+ZW)/(2*ZW)*NT[1],i=Math.min(NT[0]-1,Math.floor(fi)),k=Math.min(NT[1]-1,Math.floor(fk)),o=k*TW+i,u=fi-i,v=fk-k;
    return lerp(lerp(X[o],X[o+1],u),lerp(X[o+TW],X[o+TW+1],u),v);};
  const dt=0.5,cv=dt*3.6/KM;
  for(let h=0;h<TH-1;h++)for(let st=0;st<2;st++){const f=(st+0.5)/2,nA=new Float32Array(TN),nB=new Float32Array(TN);
    for(let n=0;n<TN;n++){const o0=h*TN+n,o1=o0+TN,u=lerp(U[o0],U[o1],f),v=lerp(V[o0],V[o1],f),x=tX(n%TW),z=tZ((n-n%TW)/TW),xd=x-u*cv,zd=z-v*cv;
      let a=smp(A,xd,zd,0.9),b=smp(B,xd,zd,0.2);const ws=lerp(WS[o0],WS[o1],f),bc=lerp(BC[o0],BC[o1],f),w=lerp(W[o0],W[o1],f),rn=lerp(RN[o0],RN[o1],f);
      if(AF[n]>0.5){const tg=0.8+0.2*ws;a+=(tg-a)*dt/3;}else a*=1-dt/120;
      b=b*(1-dt/48)*(1-Math.min(0.9,dt*0.25*rn))+dt*0.3*DS[n]*smooth(5,12,w)+dt*0.12*AF[n]*bc*smooth(7,13,w)*smooth(36.2,35.2,LT[n]);
      nA[n]=clamp(a,0,1);nB[n]=Math.min(1.6,b);}
    A=nA;B=nB;if(st===1){SAh.set(A,(h+1)*TN);DUh.set(B,(h+1)*TN);}}
  if(t0>=0)pstate(t0);};
/* ---- the air at a place: where it comes from, its temperature and dew point, the marine layer, the foehn ---- */
/* follows the wind back in steps of 25 km, up to 1000 km: where the air left Africa, how far it came over the sea, the highest ground it crossed */
const UP={f:0,af:0,hx:0,dl:0,ax:0,az:0};
const upw=(x,z,u,v)=>{const o=UP,sp=Math.hypot(u,v),inA=grd(AFR,x,z)>0.5;o.f=0;o.af=0;o.hx=0;o.dl=0;o.ax=x;o.az=z;if(sp<0.3){if(inA&&geo.lat(z)<35.8)o.af=1;return o;}
  const dx=-u/sp*25/KM,dz=-v/sp*25/KM;let px=x,pz=z,sea=false;
  for(let i=1;i<=40;i++){px+=dx;pz+=dz;if(Math.abs(px)>XW||Math.abs(pz)>ZW)break;
    if(M.kAt(px,pz)===0){o.f+=25;sea=true;continue;}
    /* back on African land: the air came from the desert once the path reaches the hot steppe and desert south of about 35.6° N
       (for a place in Africa only after two steps or after crossing the sea; the green north of Tunisia does not count) */
    if(grd(AFR,px,pz)>0.5){if((geo.lat(pz)<35.6||grd(DES,px,pz)>0.2)&&(!inA||sea||i>=2)){o.af=1;o.ax=px;o.az=pz;break;}continue;}
    const h=M.gAt(px,pz);if(h>o.hx){o.hx=h;o.dl=i*25;}}
  return o;};
const tDes=(sa,g,dy)=>t850(sa)+9.8*(1.5-g)-10*(1-dy),tdDes=sa=>8-7*sa;
const AIR={T:0,Td:0,hm:0,fo:0,af:0,f:0,sa:0,ws:0,gp:0};
const air=(x,z,w,o)=>{const g=Math.max(0,M.gAt(x,z)),k=M.kAt(x,z),afr=grd(AFR,x,z),sa=saAt(x,z),dy=dayc(x),sp=Math.hypot(w[0],w[1]);
  upw(x,z,w[0],w[1]);const U=UP;o.sa=sa;o.f=U.f;o.af=U.af;o.fo=0;let T,Td,hm;
  /* the foehn gap: downwind of high ground the descending desert air dissolves the cloud, over the land and some way out over the sea */
  o.gp=smooth(0.35,0.8,U.hx)*smooth(0.1,0.35,U.hx-g)*(1-smooth(110,240,U.dl))*smooth(4,9,sp)*smooth(0.2,0.5,sa);
  if(afr>0.5&&U.af&&U.f<1){T=tDes(sa,g,dy);Td=tdDes(sa);hm=0;}
  else{const ss=sst(x,z);
    if(U.af){const Ts=tDes(sa,0.1,dayc(U.ax,U.f/(3.6*Math.max(3,sp)))),Tds=tdDes(sa);T=ss+1.5+(Ts-ss-1.5)*Math.exp(-U.f/240);Td=Tds+(ss-1.5-Tds)*(1-Math.exp(-U.f/230));hm=0.12+0.8*(1-Math.exp(-U.f/240));}
    else{T=ss+0.8+0.25*(t850(sa)-7);Td=ss-5;hm=0.7;}
    if(k!==0){const li=smooth(0,25,M.cdAt(x,z));T+=dy*(2+4*li)-(1-dy)*1.5*li-7*g;Td-=1.5*dy*li;
      /* in the lee of high ground the air from above the marine layer comes down and warms by 1 °C per 100 m: the crest must reach
         above the marine layer, the place must lie well below it, close behind it */
      const fo=smooth(0.3,0.75,U.hx)*smooth(0.08,0.35,U.hx-g)*smooth(4,9,sp)*smooth(0.2,0.5,sa)*(1-smooth(70,180,U.dl));
      if(fo>0.01){T=lerp(T,t850(sa)+9.8*(1.5-g)-1.5+2*dy,fo);Td=lerp(Td,tdDes(sa)-1,fo);hm=lerp(hm,0,fo);}o.fo=fo;}}
  o.T=T;o.Td=Math.min(Td,T-0.3);o.hm=hm;o.hx=U.hx;o.dl=U.dl;o.gp=Math.max(o.gp,o.fo);return o;};
/* ---- clouds at a place: cover (0..1), base and top (km) of each kind ---- */
const CL={kS:0,bS:0,tS:0,kN:0,bN:0,tN:0,kF:0,bF:0,tF:0,kC:0,tC:0,kI:0,rain:0,ts:0};
const cloudAt=(x,z,g,land,afr,A,R,Q,o)=>{const s=S,la=geo.lat(z);o.kS=o.kN=o.kF=o.kC=o.kI=0;o.rain=0;o.ts=0;
  if(s.FR>0.05){
    /* the cloud shield of the warm front and round the low: altostratus and nimbostratus, lower and thicker near the low */
    o.kN=s.FR*(0.85*Q.aw*(1-smooth(150,650,R.r))+0.75*Q.ws*(1-smooth(60,220,R.r)))*(1-0.9*A.gp);o.bN=1.6+1.6*smooth(100,800,R.r);o.tN=3.4+2.3*(1-smooth(150,700,R.r));
    /* over the desert the air is so dry that the cloud stays high: broken altocumulus and altostratus with virga */
    {const dz=smooth(0.3,0.8,afr);if(dz>0){o.bN=lerp(o.bN,Math.max(o.bN,3.2),dz);o.kN*=1-0.35*dz;}}
    if(o.kN>0.55&&R.r<450&&A.gp<0.3&&o.bN<2.6)o.rain=R.r<250?2:1;
    /* cirrus far ahead of the warm front and in the south-westerly flow over the warm sector */
    o.kI=s.FR*(0.6*Q.aw*smooth(450,750,R.r)*(1-smooth(950,1350,R.r))+0.4*Q.ws*smooth(250,500,R.r)*(1-smooth(900,1300,R.r)));
    /* the cold front: cumulonimbus over the sea and Italy, only a shallow, dry front over the desert */
    if(Q.cf<9000){const band=Math.exp(-(((Q.cf-20)/45)**2))*(1-smooth(800,1300,R.r)),sea=smooth(33.8,35.2,la);
      o.kF=s.FR*band*(0.25+0.6*sea);o.bF=sea>0.5?0.9:2.2;o.tF=sea>0.5?5+4.5*(1-smooth(100,700,R.r)):3;if(sea>0.5&&o.kF>0.4){o.rain=Math.max(o.rain,2);if(o.tF>7.5)o.ts=1;}
      /* behind it showers of cumulus in the cooler air over the sea */
      if(afr<0.5)o.kC=0.42*s.FR*Q.bc*smooth(70,130,Q.cf)*(1-smooth(320,520,Q.cf));o.tC=2.0+1.2*(1-smooth(150,450,Q.cf));}}
  /* low stratus: where the marine layer is cooled to its dew point, the cloud base (LCL, 125 m per °C of spread) lies below its top */
  if(A.hm>0.08&&afr<0.5){const lcl=0.125*(A.T-A.Td)+g,top=A.hm+(land?0.25*smooth(0,0.6,g):0);
    if(lcl<top-0.06&&g<top-0.05){o.kS=smooth(0,0.25,top-0.06-lcl)*(1-A.gp);o.bS=Math.max(g+0.02,lcl);o.tS=top;}}
  return o;};

let G=null,PF,PN,PS,PO,PC,PI,PL2,DH1,DH2,DH3,isoL,frontL,cur,secL,invL,salL,fill,STA=[],LB={},zones={},lastDust=-1,lastFT=-9,lastCT=-9;
const SRC=[],FLW=[],ST={},MET=[];
const vv=[0,0],RC={r:0,b:0},QC={ws:0,bc:0,aw:0,cf:9999,wf:9999},AC={T:0,Td:0,hm:0,fo:0,af:0,f:0,sa:0,gp:0},CC={};
const cn=(x,z)=>0.62*vn(x*0.55+11.3,z*0.55-4.1)+0.38*vn(x*1.5-3.3,z*1.5+8.8);
const strat=(P,x,z,base,top,sh,rad)=>{const n=Math.max(1,Math.round((top-base)/1.4));for(let i=0;i<n;i++){const y=base+(top-base)*(i+0.5)/n;P.add(x,y,z,rad||0.58,(top-base)/(2*n)+0.16,rad||0.58,0.74+0.26*(i+1)/n,sh);}};
/* the flow over the mountains of Sicily: strength of the lee waves */
let waveK=0;
/* the foehn window: the gap factor of the cloud sites on a regular grid (spacing 0.5 by 0.435 units); the cloud volume is cleared there */
const GPN=[Math.round(2*XW/0.5),Math.round(2*ZW/0.435)],GPW=GPN[0]+1,GPA=new Float32Array(GPW*(GPN[1]+1)),GPB=new Float32Array(GPA.length),LNS=[];
const gpAt=(x,z)=>{const fi=clamp((x+XW)/(2*XW)*GPN[0],0,GPN[0]-0.001),fk=clamp((z+ZW)/(2*ZW)*GPN[1],0,GPN[1]-0.001),i=Math.floor(fi),k=Math.floor(fk),o=k*GPW+i,u=fi-i,v=fk-k;
  return lerp(lerp(GPA[o],GPA[o+1],u),lerp(GPA[o+GPW],GPA[o+GPW+1],u),v);};
const clouds=s=>{
  PF.begin();PN.begin();PS.begin();PO.begin();PC.begin();PI.begin();PL2.begin();SRC.length=0;LNS.length=0;GPB.fill(0);let nst=0,sx=0,sz=0;
  for(const q of ST.cf){const x=q[0],z=q[1],g=q[3],land=q[8]!==0,afr=q[9];if(slabOut(x,z))continue;
    vSurf(x,z,vv);air(x,z,vv,AC);rel(x,z,RC);sectors(RC,QC);cloudAt(x,z,g,land,afr,AC,RC,QC,CC);
    if(AC.gp>0.02){const gi=Math.round((x+XW)/(2*XW)*GPN[0]),gk=Math.round((z+ZW)/(2*ZW)*GPN[1]),go=gk*GPW+gi;if(AC.gp>GPB[go])GPB[go]=AC.gp;}
    const c0=cn(x,z),cv=0.8*c0+0.2*q[4],sh=q[6]*3;
    /* cover from coherent noise with ragged edges: 0.46 covers about 40 % of the sites, 0.53 about 60 %, 0.62 about 80 % */
    if(CC.kF>0.05&&cv<CC.kF*0.75){lkTower(PF,x,z,CC.bF,CC.tF+0.8*(c0-0.5),0.27,0,0);if(CC.rain&&q[5]<0.6)SRC.push([x,z,0.42,Math.min(CC.tF,4)]);continue;}
    if(CC.kN>0.05&&cv<CC.kN*0.8){strat(PN,x,z,CC.bN+0.3*(q[5]-0.5),CC.tN+0.7*(c0-0.5),sh);if(CC.rain&&q[5]<(CC.rain>1?0.55:0.3))SRC.push([x,z,0.42,Math.min(CC.bN+0.6,3.2)]);}
    if(CC.kI>0.05&&cv<CC.kI*0.75)PI.add(x,8.4+0.9*q[5],z,0.62,0.13,0.34,0.9+0.1*q[4],-0.785+0.4*(q[6]-0.5));
    if(CC.kC>0.05&&cv<CC.kC){lkTower(PC,x,z,0.8,CC.tC+0.6*(c0-0.5),0.32,0,0);if(CC.tC>2.6&&q[5]<0.35)SRC.push([x,z,0.3,1.6]);}
    if(CC.kS>0.05&&cv<CC.kS*0.95){const b=CC.bS,t=Math.max(CC.tS,b+0.08);PS.add(x,(b+t)/2,z,0.44,(t-b)/2+0.04,0.44,0.86+0.14*q[4],sh);if(!land){nst++;sx+=x;sz+=z;}}
  }
  ST.stc=nst>20?[sx/nst,sz/nst]:null;
  /* smooth the gap map a little (3 by 3) */
  for(let k=0;k<=GPN[1];k++)for(let i=0;i<=GPN[0];i++){let m=0,w=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const ii=i+a,kk=k+b;if(ii<0||kk<0||ii>GPN[0]||kk>GPN[1])continue;const f=a||b?0.5:1;m+=GPB[kk*GPW+ii]*f;w+=f;}GPA[k*GPW+i]=Math.min(1,1.6*m/w);}
  /* cloud on the windward slopes of the mountains outside Africa; the lee side stays clear */
  for(const q of ST.or){const x=q[0],z=q[1],g=q[2];if(slabOut(x,z))continue;vSurf(x,z,vv);const sp=Math.hypot(vv[0],vv[1]);if(sp<4.5)continue;
    M.grad(2,x,z,gr);const gl=Math.hypot(gr[0],gr[1]);if(gl<0.004)continue;const dn=(vv[0]*gr[0]+vv[1]*gr[1])/(sp*gl);if(dn<0.15)continue;
    air(x,z,vv,AC);const spr=AC.T-AC.Td,lcl=0.125*spr+g*0.4;if(spr>8.5)continue;
    const k=smooth(0.15,0.5,dn)*smooth(4.5,9,sp)*smooth(8.5,4,spr);if(q[3]>k)continue;
    const base=Math.max(g+0.05,lcl),top=clamp(Math.max(AC.hm,0.6)+0.45+0.6*smooth(0.4,1.4,g),base+0.25,2.8);PO.add(x,(base+top)/2,z,0.2,(top-base)/2+0.05,0.2,0.82+0.18*q[4],q[5]*3);}
  /* lee waves north of Sicily when a strong southerly flow crosses the mountains under the warm, stable desert air */
  {vSurf(gx(14.0),gz(37.55),vv);const sp=Math.hypot(vv[0],vv[1]),dir=(Math.atan2(-vv[0],vv[1])/DEG+360)%360,sa=saAt(gx(14),gz(38));
   waveK=smooth(6,11,sp)*smooth(0.35,0.6,sa)*(dir>100&&dir<230?1:0);
   if(waveK>0.05)for(const q of ST.lens){if(q[3]>waveK*1.2)continue;lkLens(PL2,q[0],q[1],q[2],0.36+0.3*q[4],0.1+0.04*q[5],q[4]>0.5?2:1,q[6],0.2);LNS.push(q);}}
  PF.end();PN.end();PS.end();PO.end();PC.end();PI.end();PL2.end();
  dust(s);
};
/* ---- dust: the Saharan air layer above the marine layer, dust raised over the desert, the wall of dust behind the cold front ---- */
const dust=s=>{DH1.begin();DH2.begin();DH3.begin();if(!L.sstaub.on){DH1.end();DH2.end();DH3.end();return;}
  for(const q of ST.du){const x=q[0],z=q[1],g=q[2],afr=q[3];if(slabOut(x,z))continue;const du=duAt(x,z),sa=saAt(x,z);
    vSurf(x,z,vv);const sp=Math.hypot(vv[0],vv[1]);rel(x,z,RC);sectors(RC,QC);
    /* dust raised near the ground: by strong wind over the desert, and in the gust front behind the cold front */
    const wall=s.FR*QC.bc*(QC.cf<9000?smooth(-10,25,QC.cf)*(1-smooth(90,260,QC.cf)):0)*smooth(0.12,0.45,grd(AFN,x,z))*smooth(7,12,sp)*smooth(36.4,35.4,geo.lat(z));
    const lo=grd(DES,x,z)*smooth(8,15,sp)+1.4*wall;
    if(lo>0.18){const top=g+0.5+1.3*Math.min(1,lo)+0.4*wall,n=2;for(let i=0;i<n;i++){const y=g+(top-g)*(i+0.5)/n;(lo>0.5?DH3:DH2).add(x+0.15*(q[5]-0.5),y,z,0.85,(top-g)/(2*n)+0.15,0.85,q[6]*3);}}
    if(du<0.14)continue;
    /* the dust aloft: over the desert from the ground up, over the sea above the marine layer */
    const base=afr>0.5?g+0.15:Math.max(g+0.25,0.75+0.25*q[4]),top=Math.max(base+0.6,2.8+2.4*sa+0.4*(q[5]-0.5)),n=2;
    for(let i=0;i<n;i++){const y=base+(top-base)*(i+0.5)/n,P=du>0.7?DH2:DH1;P.add(x+0.12*(q[4]-0.5),y,z,1.0,(top-base)/(2*n)+0.18,1.0,q[6]*3+i);}}
  DH1.end();DH2.end();DH3.end();};
/* ---------- the scene ---------- */
const SCI={id:'sci',sky:['#3a6795','#9fb3c2','#ead7b8'],wave:[1,0.9],t:tt('Scirocco','Scirocco'),km:KM,dbg:{sciGx:gx,sciGz:gz,sciS:S,sciPres:pres,sciField:(f,lo,la)=>{const x=gx(lo),z=gz(la);if(f==='sa')return Math.round(100*saAt(x,z));if(f==='du')return Math.round(100*duAt(x,z));if(f==='p')return Math.round(pres(x,z));if(f==='des')return Math.round(100*grd(DES,x,z));if(f==='h')return Math.round(100*M.gAt(x,z));if(f==='cd')return Math.round(M.cdAt(x,z));
  const o=[0,0];if(f==='al'||f==='sw'){(f==='al'?vAl:vSurf)(x,z,o);return Math.round((Math.atan2(-o[0],o[1])/DEG+360)%360/10)+'/'+Math.round(Math.hypot(o[0],o[1])*1.944);}
  if(f==='T'){vSurf(x,z,o);air(x,z,o,AC);return Math.round(AC.T);}if(f==='fo'){vSurf(x,z,o);air(x,z,o,AC);return Math.round(100*AC.fo);}
  if(f==='sec'){rel(x,z,RC);sectors(RC,QC);return QC.ws>0.5?'W':QC.bc>0.5?'K':'v';}return 0;},sciCloud:(lo,la)=>{const x=gx(lo),z=gz(la),g=Math.max(0,M.gAt(x,z));vSurf(x,z,vv);air(x,z,vv,AC);rel(x,z,RC);sectors(RC,QC);cloudAt(x,z,g,M.kAt(x,z)!==0,grd(AFR,x,z),AC,RC,QC,CC);return Object.assign({gp:AC.gp,fo:AC.fo,hx:AC.hx,dl:AC.dl,r:RC.r,b:RC.b,ws:QC.ws,aw:QC.aw,bc:QC.bc},CC);},sciAir:(lo,la)=>{const x=gx(lo),z=gz(la);vSurf(x,z,vv);air(x,z,vv,AC);return Object.assign({w:[vv[0],vv[1]],du:duAt(x,z)},AC);}},
 top:10,fib:[6.5,9.5],exr:[0.12,1.2],ex:0.25,v0:'sci',keep:['sgel'],
 layers:[[tt('Scirocco und Staub','Scirocco and dust'),[['swolk',tt('Wolken','Clouds'),tt('Warmfront, Kaltfront, Hochnebel, Stau an den Bergen, Leewellen','Warm front, cold front, low stratus, cloud on the windward slopes, lee waves'),'scirocco','#e4e9ee',true,true],
   ['sstaub',tt('Saharastaub','Saharan dust'),tt('Staub in der Saharaluftschicht, Staubwand hinter der Kaltfront','Dust in the Saharan air layer, the wall of dust behind the cold front'),'saharastaub','#d3a064'],
   ['snied',tt('Niederschlag','Precipitation'),tt('Regen, Schauer und Gewitter, mit Staub als Blutregen','Rain, showers and thunderstorms, with dust as mud rain'),'scirocco','#9fc3f0'],
   ['swind',tt('Wind am Boden','Surface wind'),tt('Farbe nach Stärke in Knoten','Colour by speed in knots'),'scirocco','#ffd23f'],
   ['sstrom',tt('Strömung in der Höhe','Flow aloft'),tt('Der Wind auf rund 2,5 km, der Staub und heisse Luft trägt; im Schnitt Meeresschicht und Saharaluft','The wind at about 2.5 km that carries dust and hot air; in the cross-section the marine layer and the Saharan air'),'saharastaub','#ffe9a8'],
   ['sflug',tt('Gefahren für die Fliegerei','Hazards to flying'),tt('Böenfront, Gewitter, Turbulenz im Lee','Gust front, thunderstorms, turbulence in the lee'),'sciroccofliegen','#ff6b5a'],
   ['smeer',tt('Seegang','Sea state'),tt('Schaumkronen ab rund 20 kt','Whitecaps from about 20 kt'),'scirocco','#e6eef5',true],
   ['siso',tt('Isobaren und Fronten','Isobars and fronts'),tt('Druck auf Meereshöhe (QNH) alle 2 hPa, Kalt- und Warmfront','Pressure at sea level (QNH) every 2 hPa, cold and warm front'),'sciroccodiagnose','#16223c',false]]],
  [tt('Grundlage','Basics'),[['sgel',tt('Gelände und Meer','Terrain and sea'),tt('Echte Höhen (SRTM), Wüste und Mittelmeer','Real heights (SRTM), desert and Mediterranean'),'scirocco','#c49f6c'],
   ['sst',tt('Stationen und Wind','Stations and wind'),tt('Flugplätze und Orte, Pfeil zeigt den Wind','Airports and places, the arrow shows the wind'),'sciroccodiagnose','#ffffff'],
   ['smetar',tt('METAR-Meldungen','METAR reports'),tt('Die Flugplatzmeldungen zur gewählten Zeit','The airport reports at the chosen time'),'sciroccodiagnose','#ffd23f'],
   ['ssc',tt('Höhenskala FL und hPa','Altitude scale FL and hPa'),tt('ISA-Flugflächen bis FL300','ISA flight levels up to FL300'),'isa','#e9eef5'],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  sci:{t:tt('Übersicht','Overview'),c:[0,0.8,0.8],o:[-8,13,16],fit:6,topic:'scirocco',show:['swolk','sstaub','snied','swind','smeer','sgel','sst','smetar','ssc','labels']},
  'sci-sizilien':{t:tt('Sizilien und Malta','Sicily and Malta'),ex:0.32,c:[gx(14.1),0.6,gz(37.2)],o:[-3.2,3.6,5.6],topic:'scirocco',show:['swolk','sstaub','snied','swind','smeer','sflug','sgel','sst','labels']},
  'sci-libyen':{t:tt('Libyen und Tunesien','Libya and Tunisia'),ex:0.32,c:[gx(12.3),0.6,gz(33.2)],o:[-3.4,3.8,6.2],topic:'ghibli',show:['swolk','sstaub','swind','sflug','sgel','sst','labels']},
  'sci-schnitt':{t:tt('Schnitt Tripolis–Palermo','Section Tripoli–Palermo'),ex:0.8,zoom:1.0,c:[gx(13.6),2,gz(35.6)],o:[13,1.4,0],sec:['we',gx(13.6)],topic:'saharastaub',show:['swolk','sstaub','sstrom','snied','sgel','ssc','labels']},
  'sci-front':{t:tt('Schnitt an der Küste Libyens','Section along the Libyan coast'),ex:0.8,zoom:1.0,c:[gx(13.4),2,gz(32.75)],o:[0,1.4,13],sec:['ns',gz(32.75)],topic:'ghibli',show:['swolk','sstaub','sstrom','sgel','ssc','labels']},
  'sci-wueste':{t:tt('Wüste und Salzseen','Desert and salt lakes'),ex:0.32,c:[gx(9.3),0.5,gz(33.4)],o:[-2.8,3.4,5.2],topic:'saharastaub',show:['swolk','sstaub','swind','sflug','sgel','sst','labels']},
  'sci-karte':{t:tt('Bodenkarte','Surface chart'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'sciroccodiagnose',show:['siso','swind','sgel','sst','smetar','labels']},
  'sci-sat':{t:tt('Satellitenbild','Satellite view'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'sciroccodiagnose',show:['swolk','sstaub','smeer','sgel','labels']}},
 vq:['sci','sci-sizilien','sci-libyen','sci-schnitt','sci-front','sci-karte','sci-sat'],
 secs:[['we',tt('Süd–Nord-Schnitt Tripolis–Sizilien–Palermo, Blick nach Westen','South–north section Tripoli–Sicily–Palermo, looking west')],['ns',tt('West–Ost-Schnitt entlang der Küste Libyens, Blick nach Norden','West–east section along the Libyan coast, looking north')]],
 secC:m=>m==='ns'?gz(32.75):gx(13.6),secD:()=>1.1,secLayers:['sstrom'],
 secDraw(){if(cur)cur.update();if(secL){profUp();secL.update();invL.update();salL.update();fill.update();secLab();}if(PF)clouds(S);placeScale();},
 shadow:()=>G?[[G.land,G.lb],[G.sea,G.sb]]:[],
 /* the foehn window: the descending desert air clears the cloud downwind of the mountains (the puffs nearby would fill it); the lee wave clouds stay */
 volExtra(){if(!PF||!L.swolk.on)return;const y0=Math.floor(0.25/vdy),y1=Math.min(VY-1,Math.ceil(7.5/vdy));
  for(let iz=0;iz<VZ;iz++){const z=(iz+0.5)*vdz-ZW;for(let ix=0;ix<VX;ix++){const g=gpAt((ix+0.5)*vdx-XW,z);if(g<0.04)continue;
    for(let iy=y0;iy<=y1;iy++){const v=ix+iy*VX+iz*VZS;vD[v]*=1-0.95*g*smooth(0.15,0.6,(iy+0.5)*vdy);}}}
  const op=PL2.m.userData.op*((PL2.m.userData.kind||[])[3]||1);
  for(const q of LNS){const len=0.36+0.3*q[4],wid=0.1+0.04*q[5],n=q[4]>0.5?2:1;for(let i=0;i<n;i++){const k=1-0.2*i;vSplat(q[0]+0.04*i,q[2]+i*0.2,q[1],len*k,0.07,wid*k,Math.cos(q[6]),-Math.sin(q[6]),op,0.05);}}},
 tl:{t0:0,t1:72,def:38,rate:2.4,
  stages:[],
  apply(t){if(!PF)return;tracers();const s=pstate(t),full=!TL.play||Math.abs(t-lastCT)>=0.2;if(sec.mode!=='off')profUp();lines(s);if(full){lastCT=t;clouds(s);labs(s);stations(s);}if(secL&&sec.mode!=='off'){secL.update();invL.update();salL.update();fill.update();secLab();}
    const ds=Math.round(clamp(duAt(gx(15.0),gz(37.75))*1.4,0,1)*10)/10;if(ds!==lastDust){lastDust=ds;G.recolour(colF(ds));}
    if(Math.abs(t-lastFT)>=0.75){lastFT=t;foamUp();}
    if(!anim)for(const p of FLW)p.update(0.0001);},
  cap(t,i){const s=S,hh=String(Math.floor(s.hour)).padStart(2,'0'),T=(lo,la)=>{const x=gx(lo),z=gz(la);vSurf(x,z,vv);return Math.round(air(x,z,vv,AC).T);};
   return `<b>${EN?'Hour':'Stunde'} ${Math.round(t)} · ${SCI.tl.stages[i].h}</b> ${EN?'Day':'Tag'} ${s.day}, ${hh} UTC · ${EN?'Low':'Tief'} ${Math.round(pres(gx(s.lx),gz(s.ly)))} hPa · ${EN?'Tripoli':'Tripolis'} ${T(13.28,32.89)} °C · Palermo ${T(13.1,38.18)} °C`;},
  when:t=>`${Math.round(t)} h`},
 build(){
  seed=7321;tracers();pstate(this.tlT!=null?this.tlT:38);
  G=demGround(L.sgel.g,M,{topic:'scirocco',col:colF(0)});lastDust=0;
  cur=lkCurtain(L.sgel.g,M,'saharastaub');
  ST.cf=[];{const d=0.5;for(let z=-ZW+0.25;z<ZW;z+=d*0.87)for(let x=-XW+0.25;x<XW;x+=d){const px=x+rr(-0.16,0.16)+(Math.round(z/d)&1)*d/2,pz=z+rr(-0.14,0.14);
    if(Math.abs(px)>XW-0.25||Math.abs(pz)>ZW-0.25)continue;ST.cf.push([px,pz,geo.lat(pz),Math.max(0,M.gAt(px,pz)),rnd(),rnd(),rnd(),geo.lon(px),M.kAt(px,pz),grd(AFR,px,pz)]);}}
  /* sites of the cloud on the slopes: a finer grid on the land outside Africa */
  ST.or=[];{const d=0.2;for(let z=-ZW+0.2;z<ZW-0.2;z+=d*0.87)for(let x=-XW+0.2;x<XW-0.2;x+=d){const px=x+rr(-0.06,0.06)+(Math.round(z/d)&1)*d/2,pz=z+rr(-0.05,0.05);
    if(M.kAt(px,pz)===0||grd(AFR,px,pz)>0.3)continue;const g=M.gAt(px,pz);if(g<0.15)continue;ST.or.push([px,pz,g,rnd(),rnd(),rnd()]);}}
  /* sites of the dust */
  ST.du=[];{const d=0.7;for(let z=-ZW+0.35;z<ZW;z+=d*0.87)for(let x=-XW+0.35;x<XW;x+=d){const px=x+rr(-0.2,0.2)+(Math.round(z/d)&1)*d/2,pz=z+rr(-0.18,0.18);
    if(Math.abs(px)>XW-0.3||Math.abs(pz)>ZW-0.3)continue;ST.du.push([px,pz,Math.max(0,M.gAt(px,pz)),grd(AFR,px,pz),rnd(),rnd(),rnd()]);}}
  /* lee waves: rows along the north coast of Sicily, 25 to 80 km out */
  ST.lens=[];{const P=[[12.4,38.2],[13.0,38.25],[13.6,38.15],[14.2,38.08],[14.8,38.1],[15.4,38.25]].map(([lo,la])=>[gx(lo),gz(la)]),len=plen(P);
    for(const dk of [25,50,78])for(let s=0.2;s<len-0.2;s+=0.42){const a=along(P,s+rr(-0.1,0.1)),x=a.x+a.tz*dk/KM,z=a.z-a.tx*dk/KM;ST.lens.push([x,z,3.6+0.8*rnd(),rnd(),rnd(),rnd(),Math.atan2(-a.tz,a.tx)]);}}
  const g=L.swolk.g;
  PF=pool(3000,g,'scirocco',[0.5,0,1],1);PN=pool(7000,g,'scirocco',[0.12,0],1);PS=pool(3000,g,'scirocco',[0.08,0],1);PO=pool(3000,g,'scirocco',[0.3,0],1);
  PC=pool(2400,g,'scirocco',[0.6,0],1);PI=pool(1600,g,'scirocco',[0.1,0,0,0.5],1);PL2=pool(600,g,'sciroccofliegen',[0.05,0],1);
  DH1=lkHaze(5000,L.sstaub.g,'#c99a62',0.05,'saharastaub');DH2=lkHaze(4000,L.sstaub.g,'#b8834d',0.09,'saharastaub');DH3=lkHaze(2400,L.sstaub.g,'#956236',0.3,'saharastaub');
  /* hazards: the gust front behind the cold front over Libya, thunderstorms on the cold front near the low, turbulence in the lee of Sicily */
  {const red=mBasic('#ff5a4a',0.2,{depthWrite:false}),ora=mBasic('#ffb03a',0.16,{depthWrite:false});
   const zone=(k,mat,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,14),mat);m.scale.set(sx,sy,sz);L.sflug.g.add(m);tag(m,'sciroccofliegen',true);zones[k]=m;};
   zone('gust',red,0.9,0.9,2.6);zone('ts',red,1.1,3.6,1.6);zone('lee',ora,2.2,0.8,0.7);zones.lee.position.set(gx(13.75),0.9,gz(38.18));}
  isoL=lkIso(L.siso.g,[112,75],'#16223c',0.95);frontL=mkFronts();
  secL=lkSecLines(L.sstrom.g,LVS,yIs,'#ffe9a8',0.9);
  invL=lkSecLines(L.sstrom.g,[0],(x,z)=>{if(!PR.ok)return -1;const h=prAt(PR.hm,x,z),g=prAt(PR.g,x,z);return h>g+0.02?h+0.02:g-0.4;},'#ff8c42',1);
  salL=lkSecLines(L.sstrom.g,[0],(x,z)=>{if(!PR.ok)return -1;return prAt(PR.sa,x,z)>0.22?prAt(PR.tp,x,z):prAt(PR.g,x,z)-0.4;},'#e0a060',1);fill=mkFill();
  FLW.length=0;
  FLW.push(flowSys('swind',2600,L.swind.g,{s:'sci',k:6,slab:0.9,init:p=>{p.lv=0;},vel:(p,o)=>vSurf(p.x,p.z,o),y:p=>Math.max(M.gAt(p.x,p.z),0)+0.08}));
  FLW.push(flowSys('sstrom',1400,L.sstrom.g,{s:'sci',k:6,slab:0.9,init:p=>{p.lv=sec.mode!=='off'?LVS[Math.floor(rnd()*LVS.length)]+rr(-0.1,0.1):2.6;},
    vel:(p,o)=>sec.mode!=='off'?vSurf(p.x,p.z,o):vAl(p.x,p.z,o),y:p=>sec.mode!=='off'?yIs(p.x,p.z,p.lv):2.6+0.6*Math.max(0,Es(p.x,p.z)),a:p=>sec.mode!=='off'?1:0.7}));
  lkPrecip('snied',2000,L.snied.g,SRC,(x,z)=>Math.max(M.gAt(x,z),0),()=>3.2,(x,z,o)=>vSurf(x,z,o),1.5);
  STA=lkStations('sst','sciroccodiagnose',STN,geo,M);STA.forEach((st,i)=>{st.ex=STN[i][5]||1;st.gf=STN[i][6]||1.5;});
  this.scaleObj=sceneScale('ssc',[50,100,150,200,300],10,-XW+0.6,-ZW+0.6);
  const nm=(t,lo,la,y,pri,top)=>addLabel(t,[gx(lo),y,gz(la)],'sgel',top||'scirocco',pri||2,'',null,60*K);
  nm('Sizilien',14.2,37.6,1.6,1);nm('Tunesien',9.4,35.3,1.0,1);nm('Libyen',16.5,31.3,0.8,1);nm('Algerien',4.3,35.6,1.4);nm('Sahara',9.0,32.0,0.6);nm('Malta',14.45,35.75,0.5);
  nm('Ätna',14.99,37.75,2.7);nm('Sardinien',9.1,40.1,1.4);nm('Kalabrien',16.4,39.0,1.6);nm('Ionisches Meer',18.6,37.0,0.4,1);nm('Tyrrhenisches Meer',12.6,39.8,0.4,1);
  nm('Strasse von Sizilien',11.9,36.7,0.4);nm('Golf von Gabès',11.0,33.9,0.3);nm('Golf von Sirte',18.2,31.6,0.3);nm('Griechenland',21.6,39.0,1.6);nm('Kreta',24.6,35.3,1.0);
  nm('Atlas',6.4,35.3,1.6);nm('Dschebel Nafusa',12.6,31.95,0.9);nm('Apulien',17.0,40.9,0.7);
  /* in a section a label of the map shows only near the cut; the labels of the section itself (cs) always */
  const inSl=o=>{if(sec.mode==='off')return true;const d=o.p.x*sec.e[0]+o.p.z*sec.e[1];return d<=sec.c+0.05&&d>=sec.c-1.6;};
  const lab=(k,t,l,top,pri,vf,cs)=>{const o=addLabel(t,[0,0,0],l,top,pri,'');o.vf=cs?vf:()=>inSl(o)&&vf();LB[k]=o;return o;};
  lab('low','Saharatief','labels','scirocco',1,()=>S.LD>3.5);lab('high','Hoch','labels','scirocco',1,()=>true);
  lab('front','Kaltfront','labels','scirocco',1,()=>S.FR>0.4&&LB.front.on);lab('wfront','Warmfront','labels','scirocco',2,()=>S.FR>0.4&&LB.wfront.on);
  lab('scir','Scirocco','swind','scirocco',1,()=>LB.scir.on);lab('ghibli','Ghibli','swind','ghibli',1,()=>LB.ghibli.on);lab('chili','Chili','swind','ghibli',2,()=>LB.chili.on);
  lab('dust','Saharastaub','sstaub','saharastaub',1,()=>LB.dust.on);lab('wall','Staubwand','sstaub','ghibli',1,()=>LB.wall.on);
  lab('humid','Scirocco: feucht und dunstig','swind','scirocco',2,()=>LB.humid.on);lab('fog','Hochnebel über dem Meer','swolk','scirocco',2,()=>!!ST.stc);
  lab('foehn','Föhn: heiss und trocken','swind','scirocco',1,()=>LB.foehn.on);lab('stau','Stau: Wolken an der Südseite','swolk','scirocco',2,()=>LB.foehn.on);
  lab('mud','Blutregen','snied','saharastaub',1,()=>LB.mud.on);lab('ts','Gewitter an der Kaltfront','swolk','sciroccofliegen',2,()=>LB.ts.on);lab('lens','Leewellen','swolk','sciroccofliegen',2,()=>waveK>0.3);
  lab('strait','Düse von Messina','swind','scirocco',2,()=>LB.strait.on);lab('khamsin','Khamsin: weiter östlich in Ägypten','labels','ghibli',2,()=>true);
  lab('gust','Böenfront: Windscherung','sflug','sciroccofliegen',1,()=>zones.gust.visible);lab('dens','Hitze: grosse Dichtehöhe','sflug','sciroccofliegen',2,()=>LB.dens.on);
  lab('turb','Turbulenz im Lee','sflug','sciroccofliegen',2,()=>zones.lee.visible);lab('vis','Sicht unter 1000 m','sflug','sciroccofliegen',2,()=>zones.gust.visible);
  lab('sal','Saharaluftschicht mit Staub','sstrom','saharastaub',1,()=>sec.mode!=='off'&&LB.sal.on,1);lab('mar','Kühle, feuchte Meeresschicht','sstrom','saharastaub',1,()=>sec.mode==='we'&&LB.mar.on,1);
  lab('inv','Inversion','sstrom','saharastaub',2,()=>sec.mode==='we'&&LB.mar.on,1);lab('lee','Absinken: Föhn','sstrom','saharastaub',1,()=>sec.mode==='we'&&LB.foehn.on,1);
  lab('cold','Kaltluft','sstrom','ghibli',1,()=>sec.mode==='ns'&&LB.cold.on,1);lab('hot','Heisse Saharaluft','sstrom','ghibli',1,()=>sec.mode==='ns'&&LB.hot.on,1);
  LB.khamsin.p.set(gx(24.55),0.9,gz(31.35));LB.dens.p.set(gx(13.0),0.6,gz(32.55));LB.strait.p.set(gx(15.75),0.7,gz(38.3));LB.turb.p.set(gx(13.75),1.5,gz(38.35));
  for(const k of ['front','wfront','scir','ghibli','chili','dust','wall','humid','foehn','mud','ts','strait','dens','sal','mar','cold','hot'])LB[k].on=false;
 },
 frame(dt,now){if(!G||S.t<0)return;isoUp();lkMBox.set(MET,L.smetar.on&&SCN==='sci');if(L.smeer.on!==foamOn){foamOn=L.smeer.on;lastFT=-9;foamUp();}
  if(L.sstaub.on!==dustOn){dustOn=L.sstaub.on;dust(S);}}
};
let dustOn=true;
/* ---------- the cross-section: a profile along the cut, the layers and the lines of the flow ---------- */
const PRN=320,PR={ok:false,s0:0,s1:1,ox:0,oz:0,r:[1,0],g:new Float32Array(PRN+1),hm:new Float32Array(PRN+1),b:new Float32Array(PRN+1),tp:new Float32Array(PRN+1),cw:new Float32Array(PRN+1),du:new Float32Array(PRN+1),sa:new Float32Array(PRN+1)};
const profUp=()=>{if(sec.mode==='off'){PR.ok=false;return;}const G2s=secSeg();PR.s0=G2s.s0;PR.s1=G2s.s1;PR.ox=G2s.ox;PR.oz=G2s.oz;PR.r=G2s.r;
  for(let i=0;i<=PRN;i++){const s=G2s.s0+(G2s.s1-G2s.s0)*i/PRN,x=G2s.ox+s*G2s.r[0],z=G2s.oz+s*G2s.r[1],g=Math.max(0,M.gAt(x,z));vSurf(x,z,vv);air(x,z,vv,AC);rel(x,z,RC);sectors(RC,QC);
    /* the cold air behind the cold front: a wedge, deepest some 150 km behind the front */
    const cw=S.FR*QC.bc*(QC.cf<9000?(0.25+1.5*smooth(0,150,QC.cf))*(1-smooth(300,700,QC.cf)):0);
    const hm=AC.hm>0.03&&grd(AFR,x,z)<0.5?Math.max(g,AC.hm):g,b=Math.max(hm,g+cw),sa=AC.sa;
    PR.g[i]=g;PR.hm[i]=hm;PR.cw[i]=g+cw;PR.b[i]=b;PR.tp[i]=Math.max(b+0.3,2.8+2.4*sa);PR.du[i]=duAt(x,z);PR.sa[i]=sa;}
  PR.ok=true;};
const prAt=(A,x,z)=>{const s=(x-PR.ox)*PR.r[0]+(z-PR.oz)*PR.r[1],f=clamp((s-PR.s0)/(PR.s1-PR.s0)*PRN,0,PRN-0.001),i=Math.floor(f);return lerp(A[i],A[i+1],f-i);};
/* lines of the flow on the cut: below 0.9 in the marine layer or the cold air, from 0.9 to 5.2 across the Saharan air layer, above it the free air */
const LVS=[0.3,0.65,1.2,1.9,2.7,3.6,4.5,5.6,7.0];
const yIs=(x,z,lv)=>{if(!PR.ok)return lv;const g=prAt(PR.g,x,z),lo=Math.max(prAt(PR.hm,x,z),prAt(PR.cw,x,z),g+0.12),b=prAt(PR.b,x,z),tp=prAt(PR.tp,x,z);let y;
  if(lv<0.9)y=g+(lv/0.9)*(lo-g);else if(lv<=5.2)y=Math.max(b,g+0.12)+(lv-0.9)/4.3*(tp-Math.max(b,g+0.12));else y=lv+0.3*(tp-5.2);
  return Math.max(y+0.35*Math.max(0,Es(x,z))*clamp(1.2-lv/6,0,1)*(lv>=0.9?1:0),g+0.04+0.01*lv);};
/* the layers on the cut: marine layer (blue), cold air (grey-blue), Saharan air with dust (ochre, the stronger the more dust) */
const mkFill=()=>{const N=PRN,idx=[];for(let j=0;j<3;j++)for(let i=0;i<N;i++){const a=j*(N+1)*2+i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
  const pos=new Float32Array(3*(N+1)*6),col=new Float32Array(3*(N+1)*8),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,4));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.visible=false;m.frustumCulled=false;m.renderOrder=2;L.sstrom.g.add(m);tag(m,'saharastaub',true);
  const CM=hexA('#8fc3ec'),CK=hexA('#6f8fc4'),CS=hexA('#d99a52');
  return {m,update(){if(sec.mode==='off'||!PR.ok){m.visible=false;return;}m.visible=true;const G2s=secSeg();
    for(let i=0;i<=N;i++){const s=PR.s0+(PR.s1-PR.s0)*i/N,x=PR.ox+s*PR.r[0]-G2s.e[0]*0.008,z=PR.oz+s*PR.r[1]-G2s.e[1]*0.008,gg=PR.g[i],
      L3=[[gg,Math.max(PR.hm[i],gg),CM,PR.hm[i]>gg+0.02?0.42:0],[gg,Math.max(PR.cw[i],gg),CK,PR.cw[i]>gg+0.02?0.38:0],[PR.b[i],PR.tp[i],CS,PR.sa[i]>0.22?clamp(0.08+0.32*PR.du[i],0.08,0.45):0]];
      L3.forEach(([y0,y1,c,a],j)=>{const k=(j*(N+1)+i)*2,p=k*3,q=k*4;pos[p]=x;pos[p+1]=y0;pos[p+2]=z;pos[p+3]=x;pos[p+4]=y1;pos[p+5]=z;
        col[q]=c[0];col[q+1]=c[1];col[q+2]=c[2];col[q+3]=a;col[q+4]=c[0];col[q+5]=c[1];col[q+6]=c[2];col[q+7]=a*0.8;});}
    g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;g.computeBoundingSphere();}};};
/* ---------- ground colours: desert and steppe in Africa, Mediterranean elsewhere; dust tints the snow on Etna ---------- */
const c1=[0,0,0],c2=[0,0,0],DSN=hexA('#e2c9a6');
const colF=ds=>(c,h,sl,x,z,n)=>{const la=geo.lat(z),af=grd(AFR,x,z);lkColMed(c1,h,sl,n,2.15);lkColDes(c2,h,sl,n);
  mixC(c,c1,c2,af*smooth(35.4,33.8,la)*(0.6+0.4*smooth(8,60,M.cdAt(x,z))));if(ds>0&&h>2.0)mixC(c,c,DSN,ds*0.6*smooth(2.0,2.15,h));return c;};
let foamOn=true;
const foamUp=()=>{if(!G)return;if(!L.smeer.on){G.foam(()=>0,0);return;}vSurf(gx(14.5),gz(35.6),vv);G.foam((x,z)=>{vSurf(x,z,vv2);return smooth(9,17,Math.hypot(vv2[0],vv2[1]));},Math.atan2(vv[1],vv[0]));};
const vv2=[0,0];
const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
SCI.tl.stages=[
 st(0,'Ein Tief entsteht über der Sahara','A low forms over the Sahara','Ein Höhentrog liegt über Spanien und Marokko. Im Lee des Atlas bildet sich über der algerischen Sahara ein flaches Tief. Über dem Mittelmeer ist es noch ruhig, die Wüste heizt sich am Tag stark auf.',
  'An upper trough lies over Spain and Morocco. In the lee of the Atlas a shallow low forms over the Algerian Sahara. The Mediterranean is still quiet, the desert heats up strongly by day.'),
 st(11,'Chili in Tunesien','Chili in Tunisia','Das Tief zieht nach Osten. Vor ihm weht heisser, trockener Wind aus Süd bis Südwest: in Tunesien der Chili. Über der Wüste wirbelt er Staub auf, der Wind in der Höhe trägt ihn nach Nordosten.',
  'The low moves east. Ahead of it a hot, dry wind blows from the south to south-west: the Chili in Tunisia. Over the desert it raises dust, and the wind aloft carries it to the north-east.'),
 st(15,'Ghibli in Libyen','Ghibli in Libya','In Tripolis weht der Ghibli aus Süd: rund 37 °C, sehr trocken und staubig. Über das Meer erreicht der Scirocco Malta und Sizilien, dort ist er feucht und dunstig.',
  'At Tripoli the Ghibli blows from the south: about 37 °C, very dry and dusty. Across the sea the Scirocco reaches Malta and Sicily, where it is humid and hazy.'),
 st(29,'Scirocco-Sturm über der Strasse von Sizilien','Scirocco gale over the Strait of Sicily','Das Tief zieht vom Golf von Gabès nach Norden über Tunesien und vertieft sich auf rund 1000 hPa. Zwischen ihm und dem Hoch im Osten weht der Scirocco kräftig aus Süd bis Südost über die Strasse von Sizilien, mit Böen um 40 Knoten.',
  'The low moves north from the Gulf of Gabès across Tunisia and deepens to about 1000 hPa. Between it and the high in the east the Scirocco blows strongly from the south to south-east across the Strait of Sicily, with gusts of about 40 knots.'),
 st(37,'Föhn in Palermo','Foehn at Palermo','Über dem kühlen Meer liegt eine feuchte Schicht, darüber die heisse, staubige Saharaluft. An der Südseite Siziliens stauen sich Wolken. Auf der Nordseite steigt die heisse Luft von den Bergen herab: In Palermo wird es über 30 °C heiss und sehr trocken.',
  'A moist layer lies over the cool sea, with the hot, dusty Saharan air above it. Cloud builds up on the south side of Sicily. On the north side the hot air comes down from the mountains: at Palermo it turns hot, above 30 °C, and very dry.'),
 st(41,'Kaltfront mit Staubwand','Cold front with a wall of dust','Die Kaltfront erreicht Tripolis. Der Wind dreht auf West, eine Wand aus Staub zieht durch. Die Temperatur fällt in wenigen Stunden um rund 15 °C.',
  'The cold front reaches Tripoli. The wind veers to west, and a wall of dust passes. The temperature falls by about 15 °C within a few hours.'),
 st(47,'Blutregen über Sizilien','Mud rain over Sicily','Das Tief zieht nördlich von Sizilien über das Tyrrhenische Meer. An der Kaltfront bilden sich Schauer und Gewitter. Der Regen fällt durch die Staubschicht und bringt den Saharastaub als Blutregen zu Boden.',
  'The low moves across the Tyrrhenian Sea north of Sicily. Showers and thunderstorms form on the cold front. The rain falls through the dust layer and brings the Saharan dust down as mud rain.'),
 st(56,'Der Scirocco zieht nach Osten','The Scirocco moves east','Das Tief liegt über Süditalien. Der Scirocco weht jetzt über dem Ionischen Meer bis nach Griechenland. Hinter der Kaltfront ist die Luft kühler und klarer, in Sizilien weht Westwind.',
  'The low lies over southern Italy. The Scirocco now blows over the Ionian Sea as far as Greece. Behind the cold front the air is cooler and clearer, and a westerly blows over Sicily.'),
 st(66,'Abzug','Moving away','Das Tief zieht zum Balkan und füllt sich auf. Der Staub liegt noch über dem Ionischen Meer und Griechenland. Über Tunesien und Sizilien weht kühlerer Nordwestwind, in Libyen ist es ruhig.',
  'The low moves on towards the Balkans and fills. The dust still lies over the Ionian Sea and Greece. A cooler north-westerly blows over Tunisia and Sicily, and Libya is calm.')];
let isoT=-1;
const isoUp=()=>{if(L.siso.on&&isoT!==S.t){isoT=S.t;isoL.update(pres,980,1030,2,(x,z)=>Math.max(M.gAt(x,z),0)+0.06);frontL.update();}};
/* the fronts on the chart: the cold front blue with triangles, the warm front red with half circles, both on the side they move to */
const mkFronts=()=>{const N=160,NP=30,b=(N+1)*2,mk=(col)=>{const pos=new Float32Array((b+NP*3*6)*3),idx=[];for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
    for(let j=0;j<NP*6;j++)idx.push(b+j*3,b+j*3+1,b+j*3+2);const g=geoFrom(pos,idx),m=new THREE.Mesh(g,mBasic(col,1,{polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));
    m.frustumCulled=false;m.visible=false;L.siso.g.add(m);tag(m,'sciroccodiagnose');return {m,g};};
  const C=mk('#2f6fd6'),W=mk('#d63a2f'),p0=[0,0],p1=[0,0],yAt=(x,z)=>Math.max(M.gAt(x,z),0)+0.1,Wd=0.1;
  const draw=(F,bear,r0,r1,ahead,semi)=>{const p=F.g.attributes.position.array;p.fill(0);
    for(let i=0;i<=N;i++){const r=lerp(r0,r1,i/N);frPt(r,bear,p0);frPt(r+5,bear,p1);let tx=p1[0]-p0[0],tz=p1[1]-p0[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const k=i*6,y=yAt(p0[0],p0[1]);
      p[k]=p0[0]+tz*Wd;p[k+1]=y;p[k+2]=p0[1]-tx*Wd;p[k+3]=p0[0]-tz*Wd;p[k+4]=y;p[k+5]=p0[1]+tx*Wd;}
    for(let j=0;j<NP;j++){const r=lerp(r0,r1,(j+0.5)/NP);frPt(r,bear,p0);frPt(r+5,bear,p1);let tx=p1[0]-p0[0],tz=p1[1]-p0[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
      /* the side the front moves to: towards smaller bearings (anticlockwise round the low) */
      const nx=tz*ahead,nz=-tx*ahead,y=yAt(p0[0],p0[1]),hb=0.32,ah=0.42;
      for(let q=0;q<6;q++){const k=(b+(j*6+q)*3)*3;if(!semi&&q>0){p.fill(0,k,k+9);continue;}
        if(!semi){p[k]=p0[0]-tx*hb;p[k+1]=y;p[k+2]=p0[1]-tz*hb;p[k+3]=p0[0]+tx*hb;p[k+4]=y;p[k+5]=p0[1]+tz*hb;p[k+6]=p0[0]+nx*ah;p[k+7]=y;p[k+8]=p0[1]+nz*ah;}
        else{const a0=Math.PI*q/6,a1=Math.PI*(q+1)/6,ca=Math.cos(a0),sa=Math.sin(a0),cb=Math.cos(a1),sb=Math.sin(a1),R0=0.3;
          p[k]=p0[0];p[k+1]=y;p[k+2]=p0[1];p[k+3]=p0[0]+(tx*ca+nx*sa)*R0;p[k+4]=y;p[k+5]=p0[1]+(tz*ca+nz*sa)*R0;p[k+6]=p0[0]+(tx*cb+nx*sb)*R0;p[k+7]=y;p[k+8]=p0[1]+(tz*cb+nz*sb)*R0;}}}
    F.g.attributes.position.needsUpdate=true;F.g.computeBoundingSphere();};
  return {update(){const on=S.FR>0.3;C.m.visible=W.m.visible=on;if(!on)return;
    /* the cold front moves east (its side towards the warm sector), the warm front north (its cold side) */
    draw(C,S.bc,40,1300,1,false);draw(W,S.bw,40,650,-1,true);}};};
/* ---------- lines, labels and stations at a time ---------- */
const lines=s=>{isoUp();
  /* the gust front: where the cold front crosses the Libyan coast */
  {let best=null;for(let r=200;r<1300;r+=25){frPt(r,s.bc,vv);const la=geo.lat(vv[1]);if(Math.abs(la-32.75)<0.25&&Math.abs(vv[0])<XW-0.5&&Math.abs(vv[1])<ZW-0.5){best=[vv[0],vv[1],r];break;}}
   const zg=zones.gust;zg.visible=!!best&&s.FR>0.6;if(best){const x=best[0]-0.35,z=best[1];zg.position.set(x,0.7,z);frPt(best[2]+20,s.bc,vv2);zg.rotation.y=-Math.atan2(vv2[1]-best[1],vv2[0]-best[0])+Math.PI/2;}}
  {frPt(170,s.bc,vv);const zt=zones.ts;zt.visible=s.t>34&&s.t<58&&s.FR>0.6&&geo.lat(vv[1])>35;zt.position.set(vv[0]-0.2,4,vv[1]);}
  {vSurf(gx(13.1),gz(38.18),vv);air(gx(13.1),gz(38.18),vv,AC);zones.lee.visible=AC.fo>0.35;}
};
const labs=s=>{
  const set=(o,t)=>{if(o.el.textContent!==t){o.el.textContent=t;o.w=0;}},T=(lo,la)=>{const x=gx(lo),z=gz(la);vSurf(x,z,vv);return air(x,z,vv,AC);};
  {const lo=clamp(s.lx,3.5,24.6),la=clamp(s.ly,31.2,42.4);LB.low.p.set(gx(lo),2.2,gz(la));set(LB.low,`${EN?'Saharan low':'Saharatief'} · ${Math.round(pres(gx(s.lx),gz(s.ly)))} hPa`);}
  {LB.high.p.set(gx(24.4),2.2,gz(34.4));set(LB.high,`${EN?'High':'Hoch'} · ${Math.round(pres(gx(24.4),gz(34.4)))} hPa`);}
  /* the fronts: the cold front where it is near Malta's latitude or inside the area, the warm front 250 km from the low */
  {let ok=false;for(const r of [300,420,220,560,160]){frPt(r,s.bc,vv);if(Math.abs(vv[0])<XW-1.2&&Math.abs(vv[1])<ZW-1){LB.front.p.set(vv[0],2.8,vv[1]);ok=true;break;}}LB.front.on=ok;}
  {let ok=false;for(const r of [260,180,360]){frPt(r,s.bw,vv);if(Math.abs(vv[0])<XW-1.2&&Math.abs(vv[1])<ZW-1){LB.wfront.p.set(vv[0],3.4,vv[1]);ok=true;break;}}LB.wfront.on=ok;}
  /* the Scirocco: the strongest south-easterly to southerly wind over the sea between Africa and Italy */
  {let mx=0,mp=null;for(const [lo,la] of [[13.2,35.0],[14.6,35.4],[15.8,35.9],[17.2,36.6],[18.4,37.8],[12.0,37.0],[19.4,39.0],[16.0,38.6]]){vSurf(gx(lo),gz(la),vv);const sp=Math.hypot(vv[0],vv[1]),d=(Math.atan2(-vv[0],vv[1])/DEG+360)%360;
     if(d>95&&d<205&&sp>mx){mx=sp;mp=[lo,la];}}
   LB.scir.on=mx*1.944>16;if(mp){LB.scir.p.set(gx(mp[0]),1.1,gz(mp[1]));set(LB.scir,`Scirocco · ${Math.round(mx*1.944)} kt`);}}
  /* the Ghibli: hot southerly wind on the Libyan coast; the Chili in southern Tunisia */
  {let best=null;for(const [lo,la] of [[13.3,32.6],[15.2,32.1],[17.6,30.95],[20.3,31.9],[22.4,32.6]]){const A=T(lo,la),d=(Math.atan2(-vv[0],vv[1])/DEG+360)%360;if(A.T>29&&d>120&&d<260&&(!best||A.T>best[2]))best=[lo,la,A.T];}
   LB.ghibli.on=!!best;if(best){LB.ghibli.p.set(gx(best[0]),1.0,gz(best[1]-0.6));set(LB.ghibli,`Ghibli · ${Math.round(best[2])} °C`);}}
  {const A=T(9.6,33.4),d=(Math.atan2(-vv[0],vv[1])/DEG+360)%360;LB.chili.on=A.T>28&&d>140&&d<280&&Math.hypot(vv[0],vv[1])>6&&s.t<30;LB.chili.p.set(gx(9.6),1.2,gz(32.7));}
  /* the dust: over the sea where there is most of it */
  {let mx=0,mp=null;for(const q of ST.du){if(q[3]>0.3)continue;const la=geo.lat(q[1]);if(la<34.5||Math.abs(q[0])>XW-2||Math.abs(q[1])>ZW-1.5)continue;const d=duAt(q[0],q[1]);if(d>mx){mx=d;mp=q;}}
   LB.dust.on=mx>0.35;if(mp)LB.dust.p.set(mp[0],4.4,mp[1]);}
  {const zg=zones.gust;LB.wall.on=zg.visible;if(zg.visible){LB.wall.p.set(zg.position.x-0.7,1.9,zg.position.z+0.6);LB.gust.p.set(zg.position.x+0.2,1.0,zg.position.z-0.9);LB.vis.p.set(zg.position.x-1.2,0.6,zg.position.z+1.4);}}
  {const A=T(14.48,35.86),d=(Math.atan2(-vv[0],vv[1])/DEG+360)%360;LB.humid.on=d>90&&d<210&&A.Td>11&&Math.hypot(vv[0],vv[1])>5;LB.humid.p.set(gx(14.7),1.0,gz(35.2));}
  if(ST.stc)LB.fog.p.set(ST.stc[0],1.4,ST.stc[1]);
  {const A=T(13.1,38.18);LB.foehn.on=A.fo>0.35;LB.foehn.p.set(gx(13.3),1.6,gz(38.3));LB.stau.p.set(gx(14.3),1.4,gz(37.3));}
  /* mud rain: the cold front over Sicily, Calabria or the Ionian Sea while there is dust aloft */
  {let ok=false;for(const r of [160,240,320,420,520]){frPt(r,s.bc,vv);const la=geo.lat(vv[1]);if(la>35.3&&Math.abs(vv[0])<XW-1&&Math.abs(vv[1])<ZW-1&&duAt(vv[0],vv[1])>0.15){LB.mud.p.set(vv[0]+0.4,2.6,vv[1]);ok=true;break;}}LB.mud.on=ok&&s.FR>0.6;}
  {LB.ts.on=zones.ts.visible;LB.ts.p.set(zones.ts.position.x,7.2,zones.ts.position.z);}
  {vSurf(gx(15.6),gz(38.2),vv);LB.strait.on=Math.hypot(vv[0],vv[1])*1.944*1.5>24;}
  {const A=T(13.28,32.89);LB.dens.on=A.T>32;}
};
/* labels on the cut */
const secLab=()=>{if(sec.mode==='off'||!PR.ok)return;const c=sec.c-0.06;
  if(sec.mode==='we'){const at=(o,la,y)=>{const x=c,z=gz(la);o.p.set(x,y(x,z),z);};
    at(LB.sal,35.2,(x,z)=>(prAt(PR.b,x,z)+prAt(PR.tp,x,z))/2);LB.sal.on=prAt(PR.sa,c,gz(35.2))>0.3;
    at(LB.mar,36.4,(x,z)=>Math.max(prAt(PR.g,x,z),prAt(PR.hm,x,z)/2));LB.mar.on=prAt(PR.hm,c,gz(36.4))>0.25;
    at(LB.inv,35.9,(x,z)=>prAt(PR.hm,x,z)+0.18);at(LB.lee,38.05,(x,z)=>prAt(PR.g,x,z)+0.9);}
  else{/* along the coast: the cold air behind the front, the hot air ahead of it */
    let cx=null;for(let i=0;i<=PRN;i+=4)if(PR.cw[i]>PR.g[i]+0.3){const s=PR.s0+(PR.s1-PR.s0)*i/PRN;cx=PR.ox+s*PR.r[0];}
    LB.cold.on=cx!=null;if(cx!=null)LB.cold.p.set(cx-1.0,Math.max(0,M.gAt(cx-1,c))+0.6,c);
    const hx=cx!=null?cx+2.2:gx(14);LB.hot.on=prAt(PR.sa,hx,c)>0.5;LB.hot.p.set(hx,2.4,c);
    LB.sal.on=false;}};
/* ---------- stations ---------- */
/* [code, name, lon, lat, m, exposure, gust factor] */
const STN=[['DTTA','Tunis',10.227,36.851,7,1,1.4],['DTTZ','Tozeur',8.111,33.94,87,1,1.6],['DTTJ','Djerba',10.775,33.875,6,1,1.5],['HLLM','Tripolis',13.276,32.894,11,1,1.6],
  ['HLLB','Bengasi',20.269,32.097,132,1,1.6],['LMML','Malta',14.478,35.857,91,1.05,1.45],['LICD','Lampedusa',12.618,35.498,21,1.1,1.35],['LICJ','Palermo',13.104,38.182,20,1,1.6],
  ['LICC','Catania',15.066,37.467,12,0.9,1.5],['','Agrigent',13.58,37.31,100,0.9,1.5],['','Messina',15.555,38.19,50,1.5,1.5]];
const oct=k=>k<0.12?'':k<0.3?'FEW':k<0.55?'SCT':k<0.88?'BKN':'OVC';
const stWx=(st,s)=>{vSurf(st.x,st.z,vv);const u=vv[0]*st.ex,v=vv[1]*st.ex,kt=Math.hypot(u,v)*1.944,dir=(Math.atan2(-u,v)/DEG+360)%360;
  air(st.x,st.z,[u,v],AC);rel(st.x,st.z,RC);sectors(RC,QC);const g=Math.max(0,st.el/1000),afr=grd(AFR,st.x,st.z);cloudAt(st.x,st.z,g,true,afr,AC,RC,QC,CC);
  const du=duAt(st.x,st.z),rh=100*Math.exp(17.62*AC.Td/(243.12+AC.Td))/Math.exp(17.62*AC.T/(243.12+AC.T)),near=QC.cf<9000&&QC.cf>-30&&QC.cf<60;
  /* dust near the ground: raised by the wind over the desert and in the gust front; from aloft it reaches the ground in the desert air and in the foehn */
  const arid=smooth(36.4,35.4,geo.lat(st.z)),wall=s.FR*QC.bc*(QC.cf<9000?smooth(-10,25,QC.cf)*(1-smooth(90,260,QC.cf)):0)*smooth(0.12,0.45,grd(AFN,st.x,st.z))*smooth(6,11,kt/1.944)*arid;
  const raised=grd(DES,st.x,st.z)*smooth(8,15,kt/1.944)+(afr>0.5?0.35*arid*smooth(8,14,kt/1.944):0)+1.6*wall,dsf=du*(afr>0.5&&AC.af?0.75:AC.fo>0.3?0.6:0.3*Math.exp(-AC.f/500)+0.12)+raised;
  /* the visibility in the steps of the METAR first, so that a reported 5000 always comes with the weather that causes it */
  const qv=v=>v>=9999?9999:v<800?Math.round(v/50)*50:v<5000?Math.round(v/100)*100:Math.round(v/1000)*1000;
  let vis=qv(Math.min(9999,10000/(1+2.4*dsf+3*raised*raised+(rh>80?(rh-80)/6:0))));let wx=[],cl=[];
  const fog=CC.kS>0.4&&CC.bS<g+0.06;if(fog){vis=qv(Math.min(vis,lerp(900,250,smooth(0.4,1,CC.kS))));}
  if(CC.rain&&CC.kF>0.4&&QC.cf>-25&&QC.cf<55)wx.push(CC.ts?'TSRA':'SHRA');else if(CC.rain&&CC.kN>0.6&&RC.r<400)wx.push(RC.r<230?'RA':'-RA');else if(CC.kC>0.3&&CC.tC>2.6)wx.push('-SHRA');
  if(fog)wx.push('FG');
  else if(vis<1000&&raised>0.4)wx.push(afr>0.5?'DS':'BLDU');
  else if(vis<=5000&&raised>0.35)wx.push('BLDU');
  else if(vis<=5000&&dsf>0.25)wx.push(rh>70?'HZ':'DU');
  else if(vis<=5000)wx.push(rh>80?'BR':'HZ');
  if(near&&s.FR>0.6&&!wx.length&&kt>12)vis=Math.min(vis,6000);
  const ft=km=>Math.max(1,(km-g)*3281);
  if(CC.kS>0.12)cl.push([oct(CC.kS),fog?0:ft(CC.bS)]);
  if(CC.kF>0.15&&QC.cf>-40&&QC.cf<80)cl.push([oct(CC.kF),ft(CC.bF),CC.tF>7.5?'CB':CC.tF>4.5?'TCU':'']);
  if(CC.kC>0.15)cl.push([oct(CC.kC*1.2),ft(0.8),CC.tC>2.8?'TCU':'']);
  if(CC.kN>0.15)cl.push([oct(CC.kN),ft(CC.bN)]);
  if(CC.kI>0.2&&cl.length<3)cl.push([oct(CC.kI*0.8),ft(8.4)]);
  cl=cl.filter(c=>c[0]).sort((a,b)=>a[1]-b[1]).slice(0,3);
  const gf=st.gf*(AC.fo>0.3?1.12:1)*(near&&s.FR>0.6?1.25:1)*(afr>0.5?1+0.1*dayc(st.x):1);
  return {dir,kt,g:kt>10?kt*gf:0,T:AC.T,Td:AC.Td,rh,cl,wx:wx.join(' '),vis,Q:pres(st.x,st.z)};};
const stations=s=>{MET.length=0;
  STA.forEach((st,i)=>{const w=stWx(st,s);STA.wind(i,w.dir,w.kt);
    const wt=w.kt<2?(EN?'calm':'still'):`${String(Math.round(w.dir/10)*10||360).padStart(3,'0')}° ${Math.round(w.kt)} kt${w.g&&w.g-w.kt>=10?' G'+Math.round(w.g):''}`;
    const tx=`${st.id?st.nm+' · '+st.id:st.nm} · ${wt} · ${fmt(w.T,0)} °C · ${Math.round(w.rh)} %`;if(st.lab.el.textContent!==tx){st.lab.el.textContent=tx;st.lab.w=0;}
    if(st.id)MET.push(lkMetar({id:st.id,day:18,h:s.t,dir:w.dir,kt:w.kt,g:w.g,vis:w.vis,wx:w.wx,cl:w.cl,T:w.T,Td:w.Td,Q:w.Q}));});
  lkMBox.set(MET,L.smetar.on&&SCN==='sci');
};
regScene(SCI);
}
