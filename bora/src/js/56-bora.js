/* ---------- scene: the Bora on the eastern Adriatic coast, from the Jugo to the Bora scura and the Bora chiara ---------- */
/* 1 unit = 13 km, centre 14.8° E 44.75° N, real terrain (54-gelaende.js): from Venice to Split and from Ljubljana to Ancona.
   60 hours from day 11, 00 UTC. A low moves from northern Italy across the Adriatic to the south-east; ahead of it the Jugo blows from the
   south-east with rain. A cold front from the north-east brings the Bora: first the dark Bora (Bora scura) with cloud, rain and snow while the
   low is still near, then the clear Bora (Bora chiara) under a high over central Europe. The cold air spills over the Dinaric mountains and
   falls down to the coast as a shallow layer under an inversion, with jets behind the passes (Trieste, Senj, Karlobag, Maslenica) and weaker
   wind between them. Values after EUMETrain (Bora: synoptic types, the cap cloud on the Velebit, 69 m/s at Maslenica on 21 December 1998,
   strongest wind in the lowest 1 to 1.5 km), Belušić et al. 2004 (pulsations of 3 to 11 minutes at Senj) and the AIP of Rijeka (gusts, wind
   shear and turbulence on the final approaches in strong north-easterly wind). The wind is a kinematic model, not a forecast. */
{
Object.assign(LBL_EN,{'Bora':'Bora','Jugo':'Jugo','Adriatisches Tief':'Adriatic low','Hoch':'High','Kaltfront':'Cold front','Bora-Jet Senj':'Bora jet: Senj',
 'Bora-Jet Triest':'Bora jet: Trieste','Bora-Jet Maslenica':'Bora jet: Maslenica','Bora-Jet Karlobag':'Bora jet: Karlobag','Nachlauf: schwacher Wind':'Wake: lighter wind',
 'Bora-Kappe':'Bora cap cloud','Klar an der Küste':'Clear on the coast','Schnee im Stau':'Snow on the windward side','Regen und tiefe Wolken':'Rain and low cloud',
 'Gischt':'Sea spray','Wolkenstrassen':'Cloud streets','Leewellen':'Lee waves','Rotoren und schwere Turbulenz':'Rotors and severe turbulence',
 'Windscherung im Anflug':'Wind shear on the approach','Turbulenz im Lee':'Turbulence in the lee','Inversion':'Inversion','Kalte Bora-Schicht':'Cold Bora layer',
 'Hydraulischer Sprung':'Hydraulic jump','Wellenbrechen':'Wave breaking','Kalte Luft im Hinterland':'Cold air inland',
 'Velebit':'Velebit','Gorski kotar':'Gorski Kotar','Lika':'Lika','Karst':'Karst','Istrien':'Istria','Kvarner':'Kvarner','Krk':'Krk','Pag':'Pag','Adria':'Adriatic',
 'Dinarisches Gebirge':'Dinaric Alps','Golf von Triest':'Gulf of Trieste','Poebene':'Po Valley','Velebitkanal':'Velebit Channel',
 'Triest-Ronchi':'Trieste-Ronchi','Venedig':'Venice','Portorož':'Portorož','Rijeka':'Rijeka','Pula':'Pula','Lošinj':'Lošinj','Zadar':'Zadar','Split':'Split','Zagreb':'Zagreb',
 'Senj':'Senj','Maslenica':'Maslenica','Triest':'Trieste','Ajdovščina':'Ajdovščina','Gospić':'Gospić','Zavižan':'Zavižan'});
const geo=geoOf(DEM),M=demOf(DEM),gx=geo.x,gz=geo.z,KM=DEM.km,DEG=Math.PI/180,TAU=6.2832;
const PL=a=>a.map(([lo,la])=>[gx(lo),gz(la)]);
/* ---- static fields on a coarse grid (one cell about 2 km) ---- */
const NG=[168,112],NW=NG[0]+1,NN=NW*(NG[1]+1);
const gridOf=f=>{const A=new Float32Array(NN);for(let k=0;k<=NG[1];k++)for(let i=0;i<=NG[0];i++)A[k*NW+i]=f(-XW+2*XW*i/NG[0],-ZW+2*ZW*k/NG[1]);return A;};
const grd=(A,x,z)=>{const fi=clamp((x+XW)/(2*XW)*NG[0],0,NG[0]-0.001),fk=clamp((z+ZW)/(2*ZW)*NG[1],0,NG[1]-0.001),i=Math.floor(fi),k=Math.floor(fk),o=k*NW+i,u=fi-i,v=fk-k;
  return lerp(lerp(A[o],A[o+1],u),lerp(A[o+NW],A[o+NW+1],u),v);};
/* the Dinaric barrier from the Trnovo forest over Nanos, Snežnik, Risnjak, Vratnik and the Velebit to the Dinara and the Mosor (north-west to south-east) */
const BR=PL([[13.72,46.05],[14.05,45.8],[14.45,45.6],[14.62,45.43],[14.8,45.28],[15.0,45.02],[15.0,44.83],[15.17,44.58],[15.45,44.38],[15.75,44.22],[16.3,44.05],[16.6,43.75],[16.95,43.45]]);
/* signed distance from the barrier in km, positive on the lee side (south-west), and the direction of the flow across it (to the south-west) */
const bInfo=(x,z,o)=>{const q=pinfo(x,z,BR),a=along(BR,q.s);if(o){o[0]=-a.tz;o[1]=a.tx;}return -q.side*q.d*KM;};
/* jets behind the passes: vertices [lon, lat, speed factor, half width km] from the pass out to sea */
const JETS=[
 /* Vipava valley: Ajdovščina, then west over the Friulian plain */
 [[14.08,45.97,0.3,8],[13.92,45.9,0.62,7],[13.72,45.88,0.5,8],[13.47,45.83,0.32,12],[13.1,45.75,0.18,16],[12.7,45.65,0.08,20]],
 /* Karst and Trieste, over the Gulf of Trieste to the Venetian coast */
 [[14.22,45.78,0.25,9],[13.98,45.69,0.4,8],[13.79,45.66,0.62,7],[13.55,45.6,0.52,10],[13.2,45.5,0.38,14],[12.8,45.38,0.24,18],[12.4,45.25,0.12,22]],
 /* Bakar and Krk */
 [[14.88,45.45,0.2,8],[14.63,45.3,0.36,7],[14.55,45.2,0.36,8],[14.35,45.0,0.26,12],[14.0,44.75,0.14,16]],
 /* Senj: from the Vratnik pass down the Senjska Draga, between Krk and Rab far out to sea */
 [[15.15,45.03,0.25,6],[15.02,45.0,0.52,5],[14.9,44.99,0.78,6],[14.76,44.93,0.72,8],[14.55,44.82,0.6,11],[14.2,44.62,0.45,15],[13.7,44.32,0.3,20],[13.1,43.95,0.17,24],[12.6,43.65,0.08,26]],
 /* Karlobag and Pag */
 [[15.26,44.62,0.2,6],[15.12,44.55,0.45,6],[15.0,44.48,0.5,8],[14.8,44.36,0.38,11],[14.45,44.15,0.22,15],[14.1,43.95,0.1,18]],
 /* southern Velebit: Maslenica, the Novigrad Sea and the islands off Zadar */
 [[15.68,44.38,0.25,6],[15.56,44.26,0.6,6],[15.5,44.21,0.66,7],[15.36,44.13,0.45,10],[15.15,44.0,0.32,14],[14.8,43.8,0.18,18],[14.4,43.55,0.08,20]],
 /* Klis pass and Split */
 [[16.66,43.68,0.2,6],[16.52,43.57,0.42,6],[16.42,43.5,0.36,8],[16.25,43.4,0.22,12]]];
const jetField=J=>{const P=PL(J.map(v=>[v[0],v[1]])),cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const SP=J.map((v,i)=>[cum[i],v[2]]),WD=J.map((v,i)=>[cum[i],v[3]]),U=new Float32Array(NN),V=new Float32Array(NN);
  for(let k=0;k<=NG[1];k++)for(let i=0;i<=NG[0];i++){const x=-XW+2*XW*i/NG[0],z=-ZW+2*ZW*k/NG[1],q=pinfo(x,z,P),a=along(P,q.s),o=k*NW+i,
    before=q.s<=1e-4?Math.hypot(x-P[0][0],z-P[0][1]):0,f=kl(SP,q.s)*Math.exp(-(((q.d*KM)/kl(WD,q.s))**2))*(1-smooth(0,30,q.over*KM))*(1-smooth(0,12,before*KM));
    U[o]=a.tx*f;V[o]=a.tz*f;}
  return {U,V};};
const JF=JETS.map(jetField);
/* the lee band along the whole coast and the flow inland: speed factors and the direction across the barrier */
const LEE=new Float32Array(NN),LU=new Float32Array(NN),LV=new Float32Array(NN),DL=new Float32Array(NN);
{const o2=[0,0];for(let k=0;k<=NG[1];k++)for(let i=0;i<=NG[0];i++){const x=-XW+2*XW*i/NG[0],z=-ZW+2*ZW*k/NG[1],d=bInfo(x,z,o2),o=k*NW+i;DL[o]=d;
  /* upstream about a third, rising over the crest, strongest at the foot of the slope, then weaker over the open sea */
  LEE[o]=d<0?0.2+0.12*smooth(-25,0,d):0.32+0.22*smooth(0,8,d)-0.26*smooth(14,110,d);LU[o]=o2[0];LV[o]=o2[1];}}
/* land (1) or sea (0), smoothed */
const LAND=gridOf((x,z)=>{let n=0;for(const [a,b] of [[0,0],[0.2,0],[-0.2,0],[0,0.2],[0,-0.2]])n+=M.kAt(x+a,z+b)===0?0:1;return n/5;});
const Es=M.sm(3);
/* ---- the course of the event (hours from day 11, 00 UTC) ---- */
const K_JU=[[0,1],[8,1],[14,0.85],[18,0.6],[22,0.3],[26,0]],K_BA=[[0,0],[8,0.08],[11,0.38],[16,0.6],[22,0.72],[27,0.86],[31,0.96],[38,0.92],[45,0.86],[50,0.88],[54,0.72],[57,0.55],[60,0.42]],
  K_SC=[[0,0],[8,0.4],[12,0.95],[20,1],[25,0.6],[30,0.15],[34,0]],K_FR=[[0,-16],[4,-11.5],[8,-5],[10,-2.5],[14,2.5],[17,6],[22,11],[26,17.5]],
  K_LX=[[0,11.6],[6,12.6],[12,13.7],[18,14.8],[24,15.8],[36,17.0],[48,18.0],[60,18.8]],K_LY=[[0,44.4],[6,44.0],[12,43.4],[18,42.8],[24,42.2],[36,41.3],[48,40.6],[60,40.0]],
  K_LD=[[0,10],[6,12],[12,13],[18,12],[24,11],[36,9],[48,7],[60,5]],K_HA=[[0,4],[10,8],[20,12],[30,16],[42,17],[54,15],[60,13]],
  K_SN=[[0,1.6],[8,1.4],[14,0.75],[22,0.55],[40,0.5],[60,0.6]],K_FZ=[[0,1.9],[8,1.6],[14,0.8],[22,0.4],[40,0.3],[60,0.5]],K_CAP=[[0,0],[12,0.4],[20,0.7],[28,1],[50,0.9],[60,0.6]];
/* the cold front from the north-east; q < 0 behind it (on the cold side) */
const FN=[-0.42,0.91],frQ=(x,z)=>x*FN[0]+z*FN[1]-S.xf,post=(x,z)=>S.fr?smooth(0.3,-2.2,frQ(x,z)):1;
const S={t:-1};
const pstate=t=>{const s=S;s.t=t;s.JU=kf(K_JU,t);s.BA=kf(K_BA,t);s.SC=kf(K_SC,t);s.fr=t<26;s.xf=s.fr?kl(K_FR,t):99;
  s.lx=kl(K_LX,t);s.ly=kl(K_LY,t);s.LD=kf(K_LD,t);s.HA=kf(K_HA,t);s.sn=kf(K_SN,t);s.fzl=kf(K_FZ,t);s.cap=kf(K_CAP,t);
  /* the Bora is often strongest at night and in the morning, when the cold air inland is coldest */
  s.dn=1+0.1*Math.cos(TAU*(t-6)/24);s.A=s.BA*s.dn;s.hour=t%24;s.day=11+Math.floor(t/24);s.ch=smooth(22,30,t);return s;};
/* surface pressure (QNH, hPa): the high over central Europe, the low over the Adriatic, a trough along the front, lower pressure in the lee */
const pres=(x,z)=>{const s=S,lo=geo.lon(x),la=geo.lat(z),cs=78.7,dh=Math.hypot((lo-19.5)*cs,(la-47.8)*111),dl=Math.hypot((lo-s.lx)*cs,(la-s.ly)*111),d=grd(DL,x,z);
  return 1013+s.HA*Math.exp(-((dh/700)**2))-s.LD*Math.exp(-((dl/250)**2))-(s.fr?1.2*Math.exp(-((frQ(x,z)/1.6)**2)):0)-5*s.BA*smooth(-4,10,d)*Math.exp(-Math.max(0,d)/90);};
/* ---- wind ---- */
const gr=[0,0];
const chan=(x,z,u,v,o)=>{M.grad(2,x,z,gr);const gl=Math.hypot(gr[0],gr[1]),s0=Math.hypot(u,v);if(gl<1e-4||s0<1e-3){o[0]=u;o[1]=v;return o;}
  const nx=gr[0]/gl,nz=gr[1]/gl,k=0.5*smooth(0.004,0.03,gl),dn=u*nx+v*nz;let a=u-k*dn*nx,b=v-k*dn*nz;const s1=Math.hypot(a,b);
  if(s1>1e-3){a*=s0/s1;b*=s0/s1;}o[0]=a;o[1]=b;return o;};
const BS=19;
/* wind near the ground (m/s): o[0] to the east, o[1] to the south */
const vSurf=(x,z,o)=>{const s=S;let u=0,v=0;const la=grd(LAND,x,z);
  if(s.BA>0.01){const pf=post(x,z),a=s.A*pf*BS,l=grd(LEE,x,z)*a;u+=grd(LU,x,z)*l;v+=grd(LV,x,z)*l;
    for(const J of JF){u+=a*grd(J.U,x,z);v+=a*grd(J.V,x,z);}}
  /* the Jugo: south-easterly along the Adriatic, strongest over the open sea, weaker on land */
  if(s.JU>0.02){const k=s.JU*14*(1-0.55*la)*(s.fr?smooth(-0.6,1.6,frQ(x,z)):0),d=(135+180)*DEG;u+=Math.sin(d)*k;v+=-Math.cos(d)*k;}
  if(la>0.05){chan(x,z,u,v,o);u=o[0];v=o[1];}
  o[0]=u;o[1]=v;return o;};
/* the top of the cold Bora layer (km): flat inland, it plunges down the lee slope and jumps up again offshore */
const DJ=14;
const hInv=(x,z)=>{const d=grd(DL,x,z),A=clamp(S.BA,0,1);let H;
  if(d<0)H=1.75-0.12*smooth(-25,0,d);else if(d<DJ)H=lerp(1.63,0.42,smooth(0,0.75*DJ,d));else H=lerp(0.42,1.3,smooth(DJ,DJ+5,d))+0.2*smooth(DJ+5,DJ+80,d);
  return lerp(1.75,H,A);};
/* height of a line of the flow (isentrope) that starts upstream at lv km */
const yIs=(x,z,lv)=>{const g=Math.max(M.gAt(x,z),0),H=Math.max(hInv(x,z),g+0.12),d=grd(DL,x,z),A=clamp(S.BA,0,1);let y;
  if(lv<1.75)y=g+(lv/1.75)*(H-g);
  else{const pl=(H-1.75)*Math.exp(-(lv-1.75)/1.1),
    /* above the lee slope the lines plunge and steepen (wave breaking), behind the jump they swing in lee waves */
    br=-0.75*A*Math.exp(-(((d-3)/7)**2))*Math.exp(-(((lv-3)/0.9)**2)),wv=0.3*A*Math.sin(TAU*(d-DJ)/17)*smooth(DJ,DJ+8,d)*Math.exp(-Math.max(0,d-DJ)/90)*Math.exp(-(((lv-3)/1.6)**2));
    y=lv+pl+br+wv+0.5*Math.max(0,Es(x,z))*clamp(1.2-lv/6,0.1,1);}
  return Math.max(y,g+0.05+0.02*lv);};
/* wind along a line of the flow: fast in the cold layer, above it a weaker north-easterly */
const vLev=(x,z,lv,y,o)=>{vSurf(x,z,o);const g=Math.max(M.gAt(x,z),0),H=hInv(x,z),k=1.2*smooth(0,0.25,y-g),up=smooth(H-0.2,H+0.5,y),sp=6+2.5*Math.max(0,y-H),d=(45+180)*DEG;
  o[0]=lerp(o[0]*k,Math.sin(d)*sp,up);o[1]=lerp(o[1]*k,-Math.cos(d)*sp,up);return o;};
const LVS=[0.35,0.7,1.05,1.4,1.75,2.2,2.7,3.2,3.8,4.5,5.3,6.2];

/* ---- stations ---- */
/* [code, name, lon, lat, m, exposure, gust factor] */
const STN=[['LIPQ','Triest-Ronchi',13.4722,45.8275,12,1,1.7],['LIPZ','Venedig',12.352,45.505,2,0.8,1.45],['LJPZ','Portorož',13.615,45.4734,2,0.85,1.7],
  ['LDRI','Rijeka',14.5703,45.2169,85,1.05,1.8],['LDPL','Pula',13.9222,44.8935,83,1,1.6],['LDLO','Lošinj',14.3931,44.5658,46,1,1.6],['LDZD','Zadar',15.3467,44.1083,88,0.8,1.7],
  ['LDSP','Split',16.2981,43.5389,24,1,1.8],['LDZA','Zagreb',16.0688,45.7429,108,1,1.5],['','Senj',14.905,44.99,26,1,2.0],['','Maslenica',15.53,44.23,60,1.05,2.0],
  ['','Triest',13.757,45.648,2,0.85,1.75],['','Ajdovščina',13.909,45.887,106,1,1.9],['','Gospić',15.375,44.546,564,1,1.5],['','Zavižan',14.99,44.81,1594,1,1.5]];
/* distance from the low (km) and its cloud cover (0..1): the shield lies north and west of the centre while the low is near */
const lowD=(x,z)=>Math.hypot((geo.lon(x)-S.lx)*78.7,(geo.lat(z)-S.ly)*111);
const lowCov=(x,z)=>{const s=S,dl=lowD(x,z);if(dl>420)return 0;return clamp(s.LD/12,0,1)*smooth(420,160,dl);};
const stw=[0,0];
const stWx=(st,s)=>{vSurf(st.x,st.z,stw);let u=stw[0]*st.ex,v=stw[1]*st.ex;
  /* the summit station sits in the stream above the crest */
  if(st.n==='Zavižan'){const k=s.A*BS*1.05,d=(40+180)*DEG,w=lerp(1.3,0.3,clamp(s.A*2.5,0,1));u=Math.sin(d)*k+w*u;v=-Math.cos(d)*k+w*v;}
  const kt=Math.hypot(u,v)*1.944,dir=(Math.atan2(-u,v)/DEG+360)%360,la=grd(LAND,st.x,st.z),d=grd(DL,st.x,st.z);
  const g=kt>10?kt*(st.gf||1.5):0,lat=geo.lat(st.z),fq=s.fr?frQ(st.x,st.z):-99,pf=s.fr?smooth(0.3,-2.2,fq):1,up=1-smooth(-8,6,d);
  /* temperature: mild and moist in the Jugo, cold and dry in the Bora, colder inland and on the heights */
  let Tj=15-1.0*(lat-43.5)-6.5*st.el/1000-2*up,Tb=5-1.4*(lat-43.5)-6.5*st.el/1000-(2+3*smooth(8,30,s.t))*up-3*smooth(8,30,s.t)+2.5*smooth(44,60,s.t),
    Ta=lerp(Tj,Tb,pf)+(la>0.5?2.2:1.2)*Math.cos(TAU*(s.t-14)/24),
    Td=Math.min(lerp(Tj-1.5,Tb-lerp(3,lerp(11,4,up),s.ch),pf),Ta-0.6);
  const dl=lowD(st.x,st.z);let cl=[],wx='',vis=9999;
  if(s.fr&&fq>-2.2&&fq<0.8){cl=[['BKN',600],['OVC',1500]];wx=Ta<1.5?'+SNRA':'+RA';vis=3000;}
  else if(s.fr&&fq>=0.8&&s.JU>0.2){cl=[['BKN',800],['OVC',1600]];wx=la>0.5&&d>-5?'RA':'-RA';vis=la>0.5&&d>-5?5000:7000;}
  else if(st.n==='Zavižan'&&(s.cap>0.4||s.SC>0.4)){cl=[['OVC',0]];wx=Ta<0?'SN':'-RA';vis=150;Td=Ta-0.2;}
  else if(s.SC>0.35&&(lowCov(st.x,st.z)>0.3||up>0.5)){cl=up>0.5?[['BKN',1500],['OVC',3000]]:[['BKN',2500],['OVC',5000]];wx=up>0.5?(Ta<1?'-SN':'-RASN'):(Ta<1.5?'-SHSN':'-SHRA');vis=up>0.5?4000:8000;}
  else if(up>0.5&&s.ch>0.5)cl=[['SCT',2500],['BKN',4000]];
  else if(s.ch>0.5&&d<30)cl=[['FEW',4000]];
  else if(s.ch>0.5&&lat<44.3&&geo.lon(st.x)<15)cl=[['FEW',2500],['SCT',4000]];
  return {dir,kt,g,T:Ta,Td,cl,wx,vis,Q:pres(st.x,st.z)};};

let G=null,PF,PN,PS,PL2,PH,PC,PI,SPR,isoL,frontL,cur,secL,invL,fill,STA=[],LB={},zones=[],lastSn=-1,lastFT=-9;
const SRC=[],FLW=[],ST={},MET=[];
/* ---------- clouds ---------- */
const vv=[0,0];
const cn=(x,z)=>0.62*vn(x*0.55+11.3,z*0.55-4.1)+0.38*vn(x*1.5-3.3,z*1.5+8.8);
const strat=(x,z,base,top,sh)=>{const n=Math.max(1,Math.round((top-base)/1.45));for(let i=0;i<n;i++){const y=base+(top-base)*(i+0.5)/n;PN.add(x,y,z,0.62,(top-base)/(2*n)+0.17,0.62,0.74+0.26*(i+1)/n,sh);}};
/* cloud streets over the open sea in the cold Bora air, along the wind towards Italy */
const streets=s=>{if(s.ch<0.3||s.A<0.4)return;const on=smooth(0.3,0.8,s.ch)*smooth(0.4,0.8,s.A);
  for(const sd of ST.seeds){if(hsh(sd[2],7.7)>0.2+0.8*on)continue;let x=sd[0],z=sd[1],f=0;const w0=0.85+0.3*hsh(sd[2],2.2);
    for(let k=0;k<170;k++){vSurf(x,z,vv);const sp=Math.hypot(vv[0],vv[1]);if(sp<4)break;const ux=vv[0]/sp,uz=vv[1]/sp;
      x+=ux*0.3;z+=uz*0.3;if(Math.abs(x)>XW-0.4||Math.abs(z)>ZW-0.4||M.kAt(x,z)!==0)break;
      f+=0.3*KM;if(f<30)continue;const gw=smooth(30,150,f),h=hsh(sd[2]*13.1+k*0.37,k*1.7+sd[2]);if(h<0.12+0.4*(1-gw)+0.3*(1-on))continue;
      const top=0.95+0.75*gw*(0.7+0.6*hsh(k,sd[2]*3.3));PS.add(x,(0.6+top)/2,z,0.34,(top-0.6)/2+0.07,(0.19+0.06*gw)*w0,0.8+0.2*h,-Math.atan2(uz,ux));}}};
const clouds=s=>{
  PF.begin();PN.begin();PS.begin();PL2.begin();PH.begin();PC.begin();PI.begin();SPR.begin();SRC.length=0;
  for(const q of ST.cf){const x=q[0],z=q[1],g=Math.max(q[3],0),r=q[4],d=q[9];
    /* cover: coherent noise with ragged edges; 0.46 covers about 40 % of the sites, 0.53 about 60 %, 0.62 about 80 % */
    const fq=s.fr?frQ(x,z):-99,c0=cn(x,z),cv=0.8*c0+0.2*r;
    /* the cold front: a band of cloud with rain, snow on the heights */
    if(s.fr&&fq>-2.2&&fq<0.8){if(cv>0.64*(1-smooth(-1.4,-2.2,fq))*(1-smooth(0.3,0.8,fq)))continue;const base=Math.max(g+0.12,0.55+0.25*q[5]),top=lerp(3.4,5,1-Math.abs(fq+0.6)/1.4)+0.6*(c0-0.5);
      strat(x,z,base,top,q[6]*3);if(q[5]<0.5)SRC.push([x,z,0.5,Math.min(top,3)]);continue;}
    /* the Jugo ahead of the front: low, thick cloud with rain, heaviest on the slopes facing the sea */
    if(s.fr&&fq>=0.8&&s.JU>0.05){const k=s.JU*(0.46+0.16*smooth(-2,8,-d))*smooth(0.8,2,fq);if(cv>k)continue;const base=Math.max(g+0.08,0.35+0.25*q[5]),top=1.8+1.2*s.JU+(c0-0.5)+0.5*smooth(-2,8,-d);
      strat(x,z,base,top,q[6]*3);if(q[5]<0.45)SRC.push([x,z,0.45,Math.min(top,2.6)]);continue;}
    const pf=s.fr?smooth(0.3,-2.2,fq):1;if(pf<0.05)continue;
    /* Bora scura: snow cloud on the windward side of the mountains, and the cloud shield of the low over the sea; the air sinking down to the coast thins it */
    if(s.SC>0.05){const lc=lowCov(x,z),up=1-smooth(-15,2,d),ku=s.SC*pf*up*smooth(0.2,0.6,g+0.3)*(0.46+0.14*smooth(-90,-25,d)),kl=s.SC*pf*lc*0.56*(0.55+0.45*smooth(4,28,d));
      if(ku>0.36&&cv<ku){const base=Math.max(g+0.1,0.5+0.2*q[5]),top=Math.max(base+0.7,2.3+0.5*(c0-0.5));strat(x,z,base,top,q[6]*3);if(q[5]<0.5)SRC.push([x,z,0.45,Math.min(top,2.4)]);continue;}
      if(kl>0.36&&cv<kl){const base=Math.max(g+0.1,1.3+0.4*q[5]),top=lerp(2.8,4.6,lc)+0.6*(c0-0.5);strat(x,z,base,top,q[6]*3);if(q[5]<0.4)SRC.push([x,z,0.45,Math.min(top,2.6)]);continue;}}
    /* Bora chiara: patches of stratocumulus inland under the inversion */
    if(s.ch>0.2&&d<-14&&g<0.9){const k=s.ch*smooth(-14,-35,d),al=-0.71*x+0.71*z,ac=0.71*x+0.71*z,n=0.6*vn(al*0.22+5.1,ac*0.8-2.7)+0.4*vn(x*0.6-7.3,z*0.6+1.9);
      if(n+0.1*(r-0.5)>0.66-0.12*k)PI.add(x,1.3+0.08*q[5],z,0.5,0.085,0.3,0.84+0.16*q[4],-2.356+0.3*(q[6]-0.5));continue;}
  }
  /* the Bora cap: cloud trapped on the crest, from the windward side to just over the top, where it dissolves in the falling air */
  if(s.cap>0.05)for(const q of ST.cap){const d=q[2],k=s.cap*Math.max(s.ch,0.55)*(0.55+0.45*cn(q[0],q[1]))*smooth(-10,-5,d)*(1-smooth(1.5,4.5,d));if(q[3]>k)continue;const g=Math.max(q[4],0),base=Math.max(g+0.04,lerp(0.95,1.2,smooth(-10,0,d))),
    top=lerp(1.95,1.62,smooth(-3,4,d))+0.12*q[5];if(top<base+0.12)continue;const h=(top-base)/2;PC.add(q[0],(base+top)/2,q[1],0.23,h+0.05,0.23,0.86+0.14*q[6],q[6]*3);
    if(q[5]<0.25&&s.SC<0.3&&d<-2)SRC.push([q[0],q[1],0.25,top]);}
  streets(s);
  /* lee waves over the Kvarner and the Velebit Channel at the height of the strongest Bora */
  if(s.A>0.75&&s.ch>0.5)for(const q of ST.lens){if(q[3]>(s.A-0.7)*2.2)continue;lkLens(PL2,q[0],q[1],q[2],0.5+0.4*q[4],0.13+0.05*q[5],q[4]>0.55?2:1,q[6],0.22);}
  /* spray: streaks of sea water torn off in the jets close to the coast */
  if(s.A>0.45&&L.bmeer.on)for(const q of ST.spray){vSurf(q[0],q[1],vv);const sp=Math.hypot(vv[0],vv[1]);if(sp<17||q[2]>smooth(17,26,sp))continue;
    SPR.add(q[0],0.03+0.05*q[3],q[1],0.45+0.3*q[3],0.035+0.03*q[3],0.06,-Math.atan2(vv[1],vv[0]));}
  PF.end();PN.end();PS.end();PL2.end();PH.end();PC.end();PI.end();SPR.end();
};
/* ---------- the scene ---------- */
const BOR={id:'bor',sky:['#1b4f8f','#6a9bc9','#dbe7f1'],wave:[1.2,1.3],t:tt('Bora','Bora'),km:KM,dbg:{borGx:gx,borGz:gz},top:7.5,fib:[5.5,8],exr:[0.2,1.4],ex:0.38,v0:'bor',keep:['bgel'],
 layers:[[tt('Bora und Jugo','Bora and Jugo'),[['bwolk',tt('Wolken','Clouds'),tt('Jugo, Front, Bora scura, Bora-Kappe, Wolkenstrassen, Leewellen','Jugo, front, Bora scura, Bora cap cloud, cloud streets, lee waves'),'bora','#e4e9ee',true,true],
   ['bnied',tt('Niederschlag','Precipitation'),tt('Regen und Schnee, Schneefallgrenze','Rain and snow, snow line'),'bora','#9fc3f0'],
   ['bwind',tt('Wind am Boden','Surface wind'),tt('Farbe nach Stärke in Knoten','Colour by speed in knots'),'bora','#ffd23f'],
   ['bstrom',tt('Strömung in der Höhe','Flow aloft'),tt('Die kalte Bora-Schicht und der Wind darüber, im Schnitt Isentropen','The cold Bora layer and the wind above it, isentropes in the cross-section'),'borahydraulik','#ffe9a8'],
   ['bturb',tt('Turbulenz und Windscherung','Turbulence and wind shear'),tt('Zonen mit starker bis schwerer Turbulenz','Zones of severe turbulence'),'borafliegen','#ff6b5a'],
   ['bmeer',tt('Seegang und Gischt','Sea state and spray'),tt('Schaumkronen ab rund 20 kt, Gischt in den Jets','Whitecaps from about 20 kt, spray in the jets'),'bora','#e6eef5',true],
   ['biso',tt('Isobaren und Kaltfront','Isobars and cold front'),tt('Druck auf Meereshöhe (QNH) alle 2 hPa, die Kaltfront mit Dreiecken in Zugrichtung','Pressure at sea level (QNH) every 2 hPa, the cold front with triangles pointing the way it moves'),'boradiagnose','#16223c',false]]],
  [tt('Grundlage','Basics'),[['bgel',tt('Gelände und Meer','Terrain and sea'),tt('Echte Höhen (SRTM), Schneefallgrenze','Real heights (SRTM), snow line'),'bora','#8a9a5c'],
   ['bst',tt('Stationen und Wind','Stations and wind'),tt('Flugplätze und Messstationen, Pfeil zeigt den Wind','Airports and weather stations, the arrow shows the wind'),'boradiagnose','#ffffff'],
   ['bmetar',tt('METAR-Meldungen','METAR reports'),tt('Die Flugplatzmeldungen zur gewählten Zeit','The airport reports at the chosen time'),'boradiagnose','#ffd23f'],
   ['bsc',tt('Höhenskala FL und hPa','Altitude scale FL and hPa'),tt('ISA-Flugflächen bis FL300','ISA flight levels up to FL300'),'isa','#e9eef5'],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  bor:{t:tt('Übersicht','Overview'),c:[0,0.6,0.6],o:[-9,13,15],fit:6,topic:'bora',show:['bwolk','bnied','bwind','bmeer','bgel','bst','bmetar','bsc','labels']},
  'bor-kvarner':{t:tt('Kvarner: Rijeka, Krk, Senj','Kvarner: Rijeka, Krk, Senj'),ex:0.55,c:[gx(14.78),0.5,gz(45.08)],o:[-3.4,3.4,4.6],topic:'bora',show:['bwolk','bwind','bmeer','bturb','bgel','bst','labels']},
  'bor-velebit':{t:tt('Velebit von der See','Velebit from the sea'),ex:0.55,c:[gx(15.25),0.6,gz(44.42)],o:[-3.8,3.2,4.4],topic:'bora',show:['bwolk','bnied','bwind','bmeer','bgel','bst','labels']},
  'bor-triest':{t:tt('Triest und Karst','Trieste and the Karst'),ex:0.55,c:[gx(13.75),0.4,gz(45.72)],o:[-2.6,3.0,4.2],topic:'bora',show:['bwolk','bwind','bmeer','bturb','bgel','bst','labels']},
  'bor-schnitt':{t:tt('Schnitt bei Senj','Section at Senj'),ex:1.1,zoom:1.0,c:[gx(14.75),1.8,gz(44.99)],o:[0,1.4,13],sec:['ns',gz(44.99)],topic:'borahydraulik',show:['bwolk','bstrom','bturb','bgel','bsc','labels']},
  'bor-quer':{t:tt('Schnitt Lika–Maslenica','Section Lika–Maslenica'),ex:1.1,zoom:1.0,c:[gx(15.53),1.8,gz(44.32)],o:[13,1.4,0],sec:['we',gx(15.53)],topic:'borahydraulik',show:['bwolk','bstrom','bturb','bgel','bsc','labels']},
  'bor-karte':{t:tt('Bodenkarte','Surface chart'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'boradiagnose',show:['biso','bwind','bgel','bst','bmetar','labels']},
  'bor-sat':{t:tt('Satellitenbild','Satellite view'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'boradiagnose',show:['bwolk','bmeer','bgel','labels']}},
 vq:['bor','bor-kvarner','bor-velebit','bor-triest','bor-schnitt','bor-quer','bor-karte','bor-sat'],
 secs:[['ns',tt('West–Ost-Schnitt durch Senj, Blick nach Norden','West–east section through Senj, looking north')],['we',tt('Nord–Süd-Schnitt durch Maslenica, Blick nach Westen','North–south section through Maslenica, looking west')]],
 secC:m=>m==='ns'?gz(44.99):gx(15.53),secD:()=>0.7,secLayers:['bstrom'],
 secDraw(){if(cur)cur.update();if(secL){secL.update();invL.update();fill.update();secLab();}placeScale();},
 shadow:()=>G?[[G.land,G.lb],[G.sea,G.sb]]:[],
 tl:{t0:0,t1:60,def:30,rate:2,
  stages:[],
  apply(t){if(!PF)return;const s=pstate(t);clouds(s);lines(s);labs(s);stations(s);if(secL&&sec.mode!=='off'){secL.update();invL.update();fill.update();secLab();}
    const sn=Math.round(s.sn*20)/20;if(sn!==lastSn){lastSn=sn;G.recolour(colF(sn));}
    if(Math.abs(t-lastFT)>=0.75){lastFT=t;foamUp();}
    if(!anim)for(const p of FLW)p.update(0.0001);},
  cap(t,i){const s=S,hh=String(Math.floor(s.hour)).padStart(2,'0');return `<b>${EN?'Hour':'Stunde'} ${Math.round(t)} · ${BOR.tl.stages[i].h}</b> ${EN?'Day':'Tag'} ${s.day}, ${hh} UTC · Zagreb ${Math.round(pres(gx(16.07),gz(45.74)))} hPa, Senj ${Math.round(pres(gx(14.9),gz(44.99)))} hPa`;},
  when:t=>`${Math.round(t)} h`},
 build(){
  seed=5113;
  G=demGround(L.bgel.g,M,{topic:'bora',col:colF(1.6)});lastSn=1.6;
  cur=lkCurtain(L.bgel.g,M,'borahydraulik');
  ST.cf=[];{const d=0.5;for(let z=-ZW+0.25;z<ZW;z+=d*0.87)for(let x=-XW+0.25;x<XW;x+=d){const px=x+rr(-0.16,0.16)+(Math.round(z/d)&1)*d/2,pz=z+rr(-0.14,0.14);
    if(Math.abs(px)>XW-0.2||Math.abs(pz)>ZW-0.2)continue;ST.cf.push([px,pz,geo.lat(pz),M.gAt(px,pz),rnd(),rnd(),rnd(),geo.lon(px),M.kAt(px,pz),grd(DL,px,pz)]);}}
  /* sites of the cap cloud: a band along the barrier from 12 km on the windward side to 5 km beyond the crest */
  ST.cap=[];{const len=plen(BR);for(let s=0.15;s<len;s+=0.17)for(let j=0;j<6;j++){const a=along(BR,s+rr(-0.08,0.08)),dk=lerp(-10,5,(j+rnd())/6),x=a.x+a.tz*dk/KM,z=a.z-a.tx*dk/KM;
    if(Math.abs(x)>XW-0.5||Math.abs(z)>ZW-0.5)continue;const g=M.gAt(x,z);if(g<0.45)continue;ST.cap.push([x,z,bInfo(x,z),rnd(),g,rnd(),rnd()]);}}
  /* lee waves: rows along the coast, 15 to 35 km off the Velebit */
  ST.lens=[];{for(const dk of [17,34]){const len=plen(BR);for(let s=2.2;s<len-3;s+=0.75){const a=along(BR,s+rr(-0.2,0.2)),x=a.x-a.tz*dk/KM,z=a.z+a.tx*dk/KM;
    if(Math.abs(x)>XW-0.5||Math.abs(z)>ZW-0.5||geo.lat(z)>45.35)continue;ST.lens.push([x,z,3.3+0.9*rnd(),rnd(),rnd(),rnd(),Math.atan2(-a.tz,a.tx)]);}}}
  /* seeds of the cloud streets: a line about 25 km off the coast, from Istria to Split */
  ST.seeds=[];{const P=PL([[13.3,45.2],[13.6,44.75],[14.1,44.35],[14.6,44.0],[15.1,43.7],[15.7,43.5]]),len=plen(P);for(let s=0.1;s<len;s+=0.55){const a=along(P,s);ST.seeds.push([a.x,a.z,rnd()*100]);}}
  /* sites of the spray: over the sea within about 30 km of the coast */
  ST.spray=[];for(let i=0;i<5000&&ST.spray.length<1400;i++){const x=rr(-XW+0.3,XW-0.3),z=rr(-ZW+0.3,ZW-0.3);if(M.kAt(x,z)!==0||M.kAt(x+0.15,z)!==0||M.kAt(x-0.15,z)!==0||M.kAt(x,z+0.15)!==0||M.kAt(x,z-0.15)!==0)continue;const d=bInfo(x,z);if(d<0||d>45)continue;ST.spray.push([x,z,rnd(),rnd()]);}
  const g=L.bwolk.g;
  PF=pool(1500,g,'bora',[0.45,0],1);PN=pool(11000,g,'bora',[0.12,0],1);PS=pool(2600,g,'bora',[0.6,0],1);PL2=pool(500,g,'borafliegen',[0.05,0],1);PH=pool(10,g,'bora',[0.1,0,0,0.3],0.45);PC=pool(4200,g,'bora',[0.35,0],1);PI=pool(3000,g,'bora',[0.15,0,0,0.6],1);
  SPR=lkHaze(1400,L.bmeer.g,'#f2f7fb',0.32,'bora');
  /* turbulence zones: the lee slopes of the Velebit and the Karst, the approach to Rijeka, Maslenica; red: rotors and wave breaking */
  {const red=mBasic('#ff5a4a',0.2,{depthWrite:false}),ora=mBasic('#ffb03a',0.16,{depthWrite:false});
   const zone=(lo,la,y,sx,sy,sz,rot,mat,k,top)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,14),mat);m.scale.set(sx,sy,sz);m.position.set(gx(lo),y,gz(la));m.rotation.y=rot||0;L.bturb.g.add(m);tag(m,top||'borafliegen',true);zones.push({m,k});};
   zone(14.88,44.97,0.7,0.9,0.7,0.6,0.2,red,'senj');zone(15.05,44.7,0.8,2.6,0.75,0.7,-0.75,ora,'vel');zone(15.5,44.27,0.6,1.2,0.6,0.6,-0.4,red,'masl');
   zone(14.57,45.2,0.4,0.8,0.4,0.55,-0.7,ora,'ldri');zone(13.82,45.68,0.5,1.4,0.55,0.7,-0.6,ora,'tri');zone(13.92,45.88,0.55,0.9,0.55,0.6,0,red,'ajd');}
  isoL=lkIso(L.biso.g,[168,112],'#16223c',0.95);frontL=mkFront();
  secL=lkSecLines(L.bstrom.g,LVS,yIs,'#ffe9a8',0.9);
  invL=lkSecLines(L.bstrom.g,[0],(x,z)=>Math.max(hInv(x,z),Math.max(M.gAt(x,z),0)+0.04),'#ff8c42',1);fill=mkFill();
  FLW.length=0;
  FLW.push(flowSys('bwind',2600,L.bwind.g,{s:'bor',k:1.8,slab:0.7,init:p=>{p.lv=0;},vel:(p,o)=>vSurf(p.x,p.z,o),y:p=>Math.max(M.gAt(p.x,p.z),0)+0.08}));
  FLW.push(flowSys('bstrom',1300,L.bstrom.g,{s:'bor',k:1.8,slab:0.7,init:p=>{p.lv=sec.mode!=='off'?LVS[Math.floor(rnd()*LVS.length)]+rr(-0.15,0.15):rr(0.5,2.2);},
    vel:(p,o)=>vLev(p.x,p.z,p.lv,p.y||p.lv,o),y:p=>yIs(p.x,p.z,p.lv),a:p=>sec.mode!=='off'?1:0.7}));
  lkPrecip('bnied',1800,L.bnied.g,SRC,(x,z)=>Math.max(M.gAt(x,z),0),()=>S.fzl-0.2,(x,z,o)=>vSurf(x,z,o),0.5);
  STA=lkStations('bst','boradiagnose',STN,geo,M);STA.forEach((st,i)=>{st.ex=STN[i][5]||1;st.gf=STN[i][6]||1.5;});
  this.scaleObj=sceneScale('bsc',[25,50,75,100,150],10,-XW+0.6,-ZW+0.6);
  const nm=(t,lo,la,y,pri,top)=>addLabel(t,[gx(lo),y,gz(la)],'bgel',top||'bora',pri||2,'',null,60*K);
  nm('Velebit',15.3,44.5,2.3,1);nm('Gorski kotar',14.95,45.38,1.9);nm('Lika',15.6,44.7,1.3);nm('Karst',13.95,45.72,1.1);nm('Istrien',13.85,45.2,0.9,1);
  nm('Kvarner',14.3,44.95,0.4);nm('Adria',13.2,44.4,0.4,1);nm('Dinarisches Gebirge',16.6,44.4,2.0,1);nm('Golf von Triest',13.45,45.66,0.3);nm('Velebitkanal',14.98,44.68,0.3);
  const lab=(k,t,l,top,pri,vf)=>{const o=addLabel(t,[0,0,0],l,top,pri,'');o.vf=vf;LB[k]=o;return o;};
  lab('bora','Bora','bwind','bora',1,()=>S.A>0.25);lab('jugo','Jugo','bwind','jugo',1,()=>S.JU>0.35&&S.xf<5.5);
  lab('low','Adriatisches Tief','labels','jugo',1,()=>S.LD>5&&S.ly>42.2);lab('high','Hoch','labels','bora',1,()=>true);lab('front','Kaltfront','labels','bora',1,()=>S.fr&&S.xf>-14.5&&S.xf<14);
  lab('jsenj','Bora-Jet Senj','bwind','borahydraulik',1,()=>S.A>0.45);lab('jtri','Bora-Jet Triest','bwind','borahydraulik',2,()=>S.A>0.45);lab('jmas','Bora-Jet Maslenica','bwind','borahydraulik',2,()=>S.A>0.45);
  lab('jkar','Bora-Jet Karlobag','bwind','borahydraulik',2,()=>S.A>0.5);lab('wake','Nachlauf: schwacher Wind','bwind','borahydraulik',2,()=>S.A>0.5);
  lab('cap','Bora-Kappe','bwolk','bora',1,()=>S.cap>0.4&&S.SC<0.5);lab('clear','Klar an der Küste','bwolk','bora',2,()=>S.ch>0.6);
  lab('snow','Schnee im Stau','bwolk','bora',2,()=>S.SC>0.5&&!(S.fr&&S.xf<-6));lab('rain','Regen und tiefe Wolken','bwolk','jugo',1,()=>S.JU>0.4&&S.xf<1.8);
  lab('spray','Gischt','bmeer','bora',2,()=>S.A>0.55);lab('streets','Wolkenstrassen','bwolk','bora',2,()=>S.ch>0.6&&S.A>0.55);lab('waves','Leewellen','bwolk','borafliegen',2,()=>S.A>0.8&&S.ch>0.6);
  lab('rot','Rotoren und schwere Turbulenz','bturb','borafliegen',1,()=>S.A>0.45);lab('ws','Windscherung im Anflug','bturb','borafliegen',2,()=>S.A>0.45);
  lab('lee','Turbulenz im Lee','bturb','borafliegen',2,()=>S.A>0.45);lab('cold','Kalte Luft im Hinterland','bstrom','bora',2,()=>S.BA>0.4);
  lab('inv','Inversion','bstrom','borahydraulik',1,()=>S.BA>0.4&&sec.mode!=='off');lab('layer','Kalte Bora-Schicht','bstrom','borahydraulik',1,()=>S.BA>0.4&&sec.mode!=='off');
  lab('jump','Hydraulischer Sprung','bstrom','borahydraulik',1,()=>S.BA>0.5&&sec.mode!=='off');lab('brk','Wellenbrechen','bstrom','borahydraulik',2,()=>S.BA>0.6&&sec.mode!=='off');
  LB.bora.p.set(gx(14.75),1.0,gz(44.72));LB.jugo.p.set(gx(14.0),1.2,gz(44.2));LB.jsenj.p.set(gx(14.6),0.7,gz(44.88));LB.jtri.p.set(gx(13.45),0.9,gz(45.56));
  LB.jmas.p.set(gx(15.25),0.9,gz(44.05));LB.jkar.p.set(gx(14.85),0.8,gz(44.38));LB.wake.p.set(gx(14.95),0.5,gz(44.72));LB.cap.p.set(gx(15.12),2.6,gz(44.68));
  LB.clear.p.set(gx(15.0),1.6,gz(44.2));LB.snow.p.set(gx(15.55),2.4,gz(44.85));LB.rain.p.set(gx(14.3),2.6,gz(44.6));LB.spray.p.set(gx(14.7),0.4,gz(44.9));
  LB.streets.p.set(gx(13.4),2.2,gz(43.9));LB.waves.p.set(gx(14.6),4.8,gz(44.7));LB.rot.p.set(gx(14.95),1.6,gz(44.95));LB.ws.p.set(gx(14.45),1.1,gz(45.27));
  LB.lee.p.set(gx(15.45),1.5,gz(44.25));LB.cold.p.set(gx(15.9),1.6,gz(45.0));
 },
 frame(dt,now){if(!G||S.t<0)return;isoUp();lkMBox.set(MET,L.bmetar.on&&SCN==='bor');if(L.bmeer.on!==foamOn){foamOn=L.bmeer.on;lastFT=-9;foamUp();if(PF)clouds(S);}}
};
/* the cold Bora layer on the cut: from the ground to the inversion, coloured by the wind speed */
const mkFill=()=>{const N=320,idx=[];for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
  const g=geoFrom(new Float32Array((N+1)*6),idx,new Float32Array((N+1)*6)),pos=g.attributes.position.array,col=g.attributes.color.array,
    m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false}));
  m.visible=false;m.frustumCulled=false;m.renderOrder=2;L.bstrom.g.add(m);tag(m,'borahydraulik',true);const c=[0,0,0],o=[0,0];
  return {m,update(){if(sec.mode==='off'){m.visible=false;return;}const G=secSeg();m.visible=true;
    for(let i=0;i<=N;i++){const s=G.s0+(G.s1-G.s0)*i/N,x=G.ox+s*G.r[0]-G.e[0]*0.008,z=G.oz+s*G.r[1]-G.e[1]*0.008,g0=Math.max(M.gAt(x,z),0),H=Math.max(hInv(x,z),g0+0.04),k=i*6;
      pos[k]=x;pos[k+1]=g0;pos[k+2]=z;pos[k+3]=x;pos[k+4]=H;pos[k+5]=z;vSurf(x,z,o);ktCol(Math.hypot(o[0],o[1])*1.944*1.1,c);
      col[k]=c[0];col[k+1]=c[1];col[k+2]=c[2];col[k+3]=c[0]*0.85+0.15;col[k+4]=c[1]*0.85+0.15;col[k+5]=c[2]*0.85+0.15;}
    g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;g.computeBoundingSphere();}};};
/* land colours: continental inland and on the heights, Mediterranean karst on the coast and the islands; the snow line lies lower inland */
const c1=[0,0,0],c2=[0,0,0];
const colF=sn=>(c,h,sl,x,z,n)=>{const d=grd(DL,x,z),s2=sn+0.35*smooth(-5,15,d);lkColAlp(c1,h,sl,n,s2);lkColMed(c2,h,sl,n,s2);mixC(c,c2,c1,Math.max(1-smooth(-12,4,d),smooth(1.0,1.5,h)));return c;};
let foamOn=true;
const foamUp=()=>{if(!G)return;if(!L.bmeer.on){G.foam(()=>0,0);return;}G.foam((x,z)=>{vSurf(x,z,vv);return smooth(9,17,Math.hypot(vv[0],vv[1]));},Math.atan2(0.7,-0.7));};
const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
BOR.tl.stages=[
 st(0,'Jugo','Jugo','Ein Tief zieht von Norditalien über die Adria. Vor ihm weht der Jugo aus Südost: mild und feucht, mit tiefen Wolken und Regen, am stärksten an den Hängen zum Meer. Über dem offenen Meer baut sich ein langer Seegang auf.',
  'A low moves from northern Italy across the Adriatic. Ahead of it the Jugo blows from the south-east: mild and moist, with low cloud and rain, heaviest on the slopes facing the sea. A long swell builds over the open sea.'),
 st(10,'Kaltfront, Bora setzt ein','Cold front, Bora sets in','Eine Kaltfront erreicht die Küste von Nordosten. Der Wind dreht von Südost auf Nordost und frischt böig auf, zuerst in Triest und Senj. Die Temperatur fällt rasch.',
  'A cold front reaches the coast from the north-east. The wind veers from south-east to north-east and freshens in gusts, first at Trieste and Senj. The temperature falls quickly.'),
 st(15,'Bora scura','Bora scura','Das Tief liegt über der mittleren Adria: Die Bora weht unter einer dichten Wolkendecke. Auf der Luvseite der Berge fällt Schnee, an der Küste Regen und Schneeregen. Die Wolken ziehen von den Bergen aufs Meer hinaus.',
  'The low lies over the central Adriatic: the Bora blows under a thick cloud deck. Snow falls on the windward side of the mountains, rain and sleet on the coast. The cloud moves from the mountains out to sea.'),
 st(26,'Bora chiara','Bora chiara','Das Tief zieht nach Südosten ab, über Mitteleuropa baut sich ein kräftiges Hoch auf. Von Norden her klart es auf, auf dem Velebit bleibt die Bora-Kappe liegen. Die Luft ist kalt und sehr trocken.',
  'The low moves away to the south-east and a strong high builds over central Europe. The sky clears from the north, while the Bora cap cloud stays on the Velebit. The air is cold and very dry.'),
 st(30,'Höhepunkt am Morgen','Peak in the morning','Am frühen Morgen ist die Bora am stärksten: In Senj und an der Maslenica-Brücke Böen um 90 kt, in Triest um 60 kt. Hinter den Pässen schiessen Jets weit aufs Meer hinaus, dazwischen ist der Wind schwächer. Die Gischt verringert die Sicht über dem Wasser.',
  'In the early morning the Bora is at its strongest: gusts of about 90 kt at Senj and the Maslenica bridge, about 60 kt at Trieste. Behind the passes jets shoot far out to sea, with weaker wind between them. Spray reduces the visibility over the water.'),
 st(42,'Nachmittag','Afternoon','Am Nachmittag lässt die Bora etwas nach, bleibt aber stürmisch. Weit draussen über der Adria bilden sich Wolkenstrassen in der kalten Luft.',
  'In the afternoon the Bora eases a little but stays stormy. Far out over the Adriatic cloud streets form in the cold air.'),
 st(50,'Zweite Nacht','Second night','In der Nacht frischt die Bora wieder auf: Die kalte Luft im Hinterland kühlt weiter ab und fliesst noch kräftiger über die Pässe.',
  'At night the Bora freshens again: the cold air inland cools further and flows over the passes even more strongly.'),
 st(56,'Abschwächung','Easing','Das Hoch zieht nach Osten, das Druckgefälle über dem Gebirge nimmt ab. Die Bora lässt langsam nach, in den Jets bei Senj und Triest bleibt sie am längsten stürmisch.',
  'The high moves east and the pressure gradient across the mountains decreases. The Bora slowly eases, but stays stormy longest in the jets at Senj and Trieste.')];
let isoT=-1;
const isoUp=()=>{if(L.biso.on&&isoT!==S.t){isoT=S.t;isoL.update(pres,990,1032,2,(x,z)=>Math.max(M.gAt(x,z),0)+0.06);frontL.update();}};
/* the cold front on the chart: a blue line with triangles on the side it moves to */
const mkFront=()=>{const N=240,NP=40,b=(N+1)*2,pos=new Float32Array((b+NP*3)*3),idx=[];
  for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}for(let j=0;j<NP;j++)idx.push(b+j*3,b+j*3+1,b+j*3+2);
  const g=geoFrom(pos,idx),m=new THREE.Mesh(g,mBasic('#2f6fd6',1,{polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));
  m.frustumCulled=false;m.visible=false;L.biso.g.add(m);tag(m,'boradiagnose');
  const T=[-FN[1],FN[0]],W=0.12,L0=-40,L1=40,yAt=(x,z)=>Math.max(M.gAt(x,z),0)+0.1;
  return {m,update(){if(!S.fr){m.visible=false;return;}m.visible=true;const p=g.attributes.position.array,ox=S.xf*FN[0],oz=S.xf*FN[1];
    for(let i=0;i<=N;i++){const s=L0+(L1-L0)*i/N,x=ox+T[0]*s,z=oz+T[1]*s,y=yAt(x,z),k=i*6;
      p[k]=x-FN[0]*W;p[k+1]=y;p[k+2]=z-FN[1]*W;p[k+3]=x+FN[0]*W;p[k+4]=y;p[k+5]=z+FN[1]*W;}
    for(let j=0;j<NP;j++){const s=L0+(j+0.5)*(L1-L0)/NP,x=ox+T[0]*s,z=oz+T[1]*s,y=yAt(x,z),k=(b+j*3)*3,hb=0.4,ah=0.6;
      p[k]=x-T[0]*hb;p[k+1]=y;p[k+2]=z-T[1]*hb;p[k+3]=x+T[0]*hb;p[k+4]=y;p[k+5]=z+T[1]*hb;p[k+6]=x+FN[0]*ah;p[k+7]=y;p[k+8]=z+FN[1]*ah;}
    g.attributes.position.needsUpdate=true;g.computeBoundingSphere();}};};
const lines=s=>{isoUp();
  for(const zo of zones)zo.m.visible=s.A>0.45&&!(s.fr&&frQ(zo.m.position.x,zo.m.position.z)>-0.5);};
const MXP=[[14.9,44.99],[14.82,44.96],[15.52,44.23]];
const labs=s=>{
  const set=(o,t)=>{if(o.el.textContent!==t){o.el.textContent=t;o.w=0;}};
  {const lo=clamp(s.lx,12.3,17.3),la=clamp(s.ly,43.8,45.9);LB.low.p.set(gx(lo),2.4,gz(la));set(LB.low,`${EN?'Adriatic low':'Adriatisches Tief'} · ${Math.round(pres(gx(lo),gz(la)))} hPa`);}
  {LB.high.p.set(gx(17.25),2.4,gz(45.85));set(LB.high,`${EN?'High':'Hoch'} · ${Math.round(pres(gx(17.25),gz(45.85)))} hPa`);}
  /* the front label: the point of the front nearest to Senj, where the front meets the coast */
  if(s.fr){const rx=gx(14.9),rz=gz(44.99),d=rx*FN[0]+rz*FN[1]-s.xf;LB.front.p.set(clamp(rx-d*FN[0],-XW+1,XW-1),3.6,clamp(rz-d*FN[1],-ZW+1,ZW-1));}
  {const o=[0,0];let mx=0;for(const [lo,la] of MXP){vSurf(gx(lo),gz(la),o);mx=Math.max(mx,Math.hypot(o[0],o[1]));}set(LB.bora,`Bora · ${Math.round(mx*1.944)} kt`);
   vSurf(gx(14.0),gz(44.2),o);set(LB.jugo,`Jugo · ${Math.round(Math.hypot(o[0],o[1])*1.944)} kt`);}
};
/* labels on the cut */
const secLab=()=>{if(sec.mode==='off')return;const ns=sec.mode==='ns',c=sec.c-0.06;
  const at=(o,a,dy,y)=>{const x=ns?gx(a):c,z=ns?c:gz(a);o.p.set(x,y!=null?y:(dy<0?Math.max(M.gAt(x,z),0)+0.25:Math.max(hInv(x,z),0)+dy),z);};
  if(ns){at(LB.inv,15.45,0.22);at(LB.layer,15.6,-1);at(LB.jump,14.72,0.3);at(LB.brk,14.98,0,3.3);}else{at(LB.inv,44.62,0.22);at(LB.layer,44.75,-1);at(LB.jump,44.1,0.3);at(LB.brk,44.28,0,3.3);}};
const stations=s=>{MET.length=0;
  STA.forEach((st,i)=>{const w=stWx(st,s);STA.wind(i,w.dir,w.kt);
    const rh=Math.round(100*Math.exp(17.62*w.Td/(243.12+w.Td))/Math.exp(17.62*w.T/(243.12+w.T)));
    const wt=w.kt<2?(EN?'calm':'still'):`${String(Math.round(w.dir/10)*10||360).padStart(3,'0')}° ${Math.round(w.kt)} kt${w.g&&w.g-w.kt>=10?' G'+Math.round(w.g):''}`;
    const tx=`${st.id?st.nm+' · '+st.id:st.nm} · ${wt} · ${fmt(w.T,0)} °C${st.id?'':' · '+rh+' %'}`;if(st.lab.el.textContent!==tx){st.lab.el.textContent=tx;st.lab.w=0;}
    if(st.id)MET.push(lkMetar({id:st.id,day:11,h:s.t,dir:w.dir,kt:w.kt,g:w.g,vis:w.vis,wx:w.wx,cl:w.cl,T:w.T,Td:w.Td,Q:w.Q}));});
  lkMBox.set(MET,L.bmetar.on&&SCN==='bor');
};
regScene(BOR);
}
