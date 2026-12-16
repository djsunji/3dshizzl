/* ---------- scene: Mistral and Tramontane behind a cold front, with the Genoa low ---------- */
/* 1 unit = 25 km, centre 4.6° E 43.6° N, real terrain (54-gelaende.js): from Toulouse to Genoa and from Mâcon to Sardinia.
   72 hours from day 3, 00 UTC. A cold front crosses France from north-west to south-east, the Alps hold it up and a low forms in the
   Gulf of Genoa (lee cyclogenesis). Between the Biscay high and the Genoa low cold air flows south: the Mistral down the Rhône valley,
   the Tramontane through the gap between the Pyrenees and the Massif Central (Carcassonne). Values after Météo-France (Tramontane:
   gusts above 100 km/h in the lower Aude valley and at Cap Béar, 183 km/h at Perpignan in storm Klaus 2009; gusts strongest in the
   afternoon), EUMETrain and the MAP campaign (Mistral up to about 3 km deep, strongest where the valley widens south of its narrowest
   part, hydraulic jumps and the wakes of the Alps and the Massif Central). The surface wind is a kinematic model, not a forecast. */
{
Object.assign(LBL_EN,{'Mistral':'Mistral','Tramontane':'Tramontane','Genuatief':'Genoa low','Biskaya-Hoch':'Biscay high','Kaltfront':'Cold front',
 'Wolkenstrassen':'Cloud streets','Klar und trocken':'Clear and dry','Kanalisierung im Rhonetal':'Channelled in the Rhône valley','Windschatten':'Sheltered',
 'Windschatten der Alpen':'Shelter of the Alps','Düse von Bonifacio':'Strait of Bonifacio: gap wind','Schneeschauer im Stau':'Snow showers on the windward side',
 'Hoher Seegang':'Rough sea','Turbulenz unter 3000 ft':'Turbulence below 3000 ft','Windscherung':'Wind shear','Leewellen':'Lee waves','Inversion':'Inversion',
 'Kalte Mistral-Schicht':'Cold Mistral layer','Hydraulischer Sprung':'Hydraulic jump','Turbulenz im Lee':'Turbulence in the lee',
 'Lyon':'Lyon','Valence':'Valence','Montélimar':'Montélimar','Avignon':'Avignon','Marseille':'Marseille','Montpellier':'Montpellier','Toulouse':'Toulouse',
 'Carcassonne':'Carcassonne','Perpignan':'Perpignan','Nizza':'Nice','Genua':'Genoa','Toulon':'Toulon','Hyères':'Hyères','Ajaccio':'Ajaccio','Bastia':'Bastia',
 'Cap Béar':'Cap Béar','Pertusato':'Pertusato','Korsika':'Corsica','Sardinien':'Sardinia','Pyrenäen':'Pyrenees','Zentralmassiv':'Massif Central','Cevennen':'Cévennes',
 'Alpen':'Alps','Mont Ventoux':'Mont Ventoux','Golfe du Lion':'Gulf of Lion','Ligurisches Meer':'Ligurian Sea','Rhonedelta':'Rhône delta','Rhonetal':'Rhône valley',
 'Poebene':'Po Valley','Mittelmeer':'Mediterranean','Seuil de Naurouze':'Seuil de Naurouze','Balearen-Meer':'Balearic Sea','Vercors':'Vercors','Montagne Noire':'Montagne Noire'});
const geo=geoOf(DEM),M=demOf(DEM),gx=geo.x,gz=geo.z,KM=DEM.km,DEG=Math.PI/180,TAU=6.2832;
const PL=a=>a.map(([lo,la])=>[gx(lo),gz(la)]);
/* ---- static fields on a coarse grid (one cell about 7.5 km) ---- */
const NG=[112,75],NW=NG[0]+1,NN=NW*(NG[1]+1);
const gridOf=f=>{const A=new Float32Array(NN);for(let k=0;k<=NG[1];k++)for(let i=0;i<=NG[0];i++)A[k*NW+i]=f(-XW+2*XW*i/NG[0],-ZW+2*ZW*k/NG[1]);return A;};
const grd=(A,x,z)=>{const fi=clamp((x+XW)/(2*XW)*NG[0],0,NG[0]-0.001),fk=clamp((z+ZW)/(2*ZW)*NG[1],0,NG[1]-0.001),i=Math.floor(fi),k=Math.floor(fk),o=k*NW+i,u=fi-i,v=fk-k;
  return lerp(lerp(A[o],A[o+1],u),lerp(A[o+NW],A[o+NW+1],u),v);};
/* axes of the jets (lon, lat), with the speed factor and the half width (km) along them (km from the first point) */
const RH=PL([[4.86,46.3],[4.84,45.76],[4.83,45.42],[4.86,44.93],[4.73,44.56],[4.78,44.14],[4.66,43.72],[4.8,43.33],[5.6,42.75],[6.9,42.05],[8.3,41.45],[9.3,41.3],[10.2,41.0]]);
const SPR=[[0,0.35],[60,0.5],[152,0.75],[194,0.92],[241,1.0],[289,1.08],[334,1.1],[425,1.05],[556,0.95],[687,0.85],[740,0.8],[770,0.95],[850,0.7]],
  WDR=[[0,35],[152,28],[194,24],[241,26],[289,34],[334,55],[425,110],[556,150],[687,130],[740,80],[770,40],[850,80]];
const TR=PL([[0.2,44.15],[1.0,43.75],[1.44,43.6],[1.85,43.38],[2.35,43.21],[2.85,43.13],[3.15,42.98],[3.6,42.7],[4.4,42.25],[5.8,41.5]]);
const SPT=[[0,0.3],[78,0.4],[118,0.55],[159,0.8],[203,0.95],[244,1.05],[273,1.12],[321,1.1],[403,1.0],[544,0.85]],
  WDT=[[0,45],[118,40],[159,26],[203,26],[244,34],[273,55],[321,75],[403,100],[544,120]];
const BF=PL([[8.4,41.45],[9.2,41.33],[9.9,41.2]]),SPB=[[0,0.25],[45,0.7],[67,1.0],[100,0.85],[127,0.5]],WDB=[[0,25],[67,18],[127,30]];
const jet=(P,SP,WD)=>{const U=new Float32Array(NN),V=new Float32Array(NN);
  for(let k=0;k<=NG[1];k++)for(let i=0;i<=NG[0];i++){const x=-XW+2*XW*i/NG[0],z=-ZW+2*ZW*k/NG[1],q=pinfo(x,z,P),s=q.s*KM,d=q.d*KM,
    f=kl(SP,s)*Math.exp(-((d/kl(WD,s))**2))*(1-smooth(0,80,q.over*KM)),a=along(P,q.s),o=k*NW+i;U[o]=a.tx*f;V[o]=a.tz*f;}
  return {U,V};};
const JM=jet(RH,SPR,WDR),JT=jet(TR,SPT,WDT),JB=jet(BF,SPB,WDB);
/* land (1) or sea (0), smoothed; shelter of the background flow behind the Alps (Riviera) and over the Po Valley */
const LAND=gridOf((x,z)=>{let n=0;for(const [a,b] of [[0,0],[0.25,0],[-0.25,0],[0,0.25],[0,-0.25]])n+=M.kAt(x+a,z+b)===0?0:1;return n/5;});
const SHL=gridOf((x,z)=>{const lo=geo.lon(x),la=geo.lat(z);
  return 1-0.85*Math.max(smooth(6.5,7.2,lo)*smooth(43.25,43.65,la)*(1-smooth(44.7,45.2,la)),smooth(7.2,7.8,lo)*smooth(44.2,44.7,la));});
/* mountains smoothed for the flow over them */
const Es=M.sm(3);
/* ---- the course of the event (hours from day 3, 00 UTC) ---- */
const K_AM=[[0,0],[5,3],[9,10],[13,14],[18,14],[24,13],[30,15],[36,17],[42,16.5],[48,13.5],[56,10.5],[62,8],[68,4.5],[72,2]],
  K_AT=[[0,0],[4,4.5],[8,11],[13,15],[24,14],[36,17],[42,16.5],[50,12.5],[58,8],[66,4.5],[72,2]],
  K_PF=[[0,7],[18,7],[26,0]],K_FR=[[0,-13],[6,-5],[12,2],[18,9],[24,16],[30,24]],
  K_HA=[[0,12],[24,17],[36,18],[60,15],[72,13]],K_HX=[[0,-5],[36,-2.5],[60,0],[72,1.5]],K_HY=[[0,46],[72,45.4]],
  K_GD=[[0,3],[6,6],[12,10],[24,14],[36,16],[48,12],[60,7],[72,4]],K_GX=[[0,8.1],[12,8.8],[24,9.1],[36,9.5],[48,10.4],[60,11.6],[72,12.6]],
  K_GY=[[0,44.6],[12,44.15],[24,43.95],[36,43.7],[48,43.3],[60,42.9],[72,42.6]],
  K_SN=[[0,1.7],[10,1.4],[20,1.0],[30,0.85],[48,0.8],[72,0.9]],K_FZ=[[0,2.0],[12,1.4],[24,1.0],[40,0.9],[72,1.1]],
  K_SH=[[0,0],[6,0.6],[14,1],[28,0.7],[40,0.35],[54,0.1],[72,0]],K_CI=[[0,0.9],[14,0.6],[24,0.1],[30,0]];
/* the cold front: a line from west-south-west to east-north-east that moves south-south-east; q < 0 behind it */
const FN=[0.6,0.8],frQ=(x,z)=>x*FN[0]+z*FN[1]-S.xf,post=(x,z)=>S.fr?smooth(-0.3,-2.6,frQ(x,z)):1;
/* ---- state at one moment ---- */
const S={t:-1};
const pstate=t=>{const s=S;s.t=t;s.AM=kf(K_AM,t);s.AT=kf(K_AT,t);s.PF=kf(K_PF,t);s.fr=t<30;s.xf=s.fr?kl(K_FR,t):99;
  s.HA=kf(K_HA,t);s.hx=kl(K_HX,t);s.hy=kl(K_HY,t);s.GD=kf(K_GD,t);s.lx=kl(K_GX,t);s.ly=kl(K_GY,t);
  s.sn=kf(K_SN,t);s.fzl=kf(K_FZ,t);s.sh=kf(K_SH,t);s.ci=kf(K_CI,t);s.mA=s.AM/17;s.tA=s.AT/17;
  /* the wind near the ground is strongest in the afternoon and weakest late at night (mixing) */
  s.dl=0.85+0.15*Math.cos(TAU*(t-14)/24);s.hour=t%24;s.day=3+Math.floor(t/24);return s;};
/* surface pressure (QNH, hPa): the Biscay high in the west, the Genoa low in the east, a trough along the cold front */
const pres=(x,z)=>{const s=S,lo=geo.lon(x),la=geo.lat(z),dh=Math.hypot((lo-s.hx)*80.6,(la-s.hy)*111),dl=Math.hypot((lo-s.lx)*80.6,(la-s.ly)*111);
  return 1012+s.HA*Math.exp(-((dh/650)**2))-s.GD*Math.exp(-((dl/170)**2))-(s.fr?1.5*Math.exp(-((frQ(x,z)/1.6)**2)):0);};
/* ---- wind ---- */
const gr=[0,0];
/* channelling: the part of the wind across a valley is turned along it, the speed stays */
const chan=(x,z,u,v,o)=>{M.grad(2,x,z,gr);const gl=Math.hypot(gr[0],gr[1]),s0=Math.hypot(u,v);if(gl<1e-4||s0<1e-3){o[0]=u;o[1]=v;return o;}
  const nx=gr[0]/gl,nz=gr[1]/gl,k=0.6*smooth(0.004,0.03,gl),dn=u*nx+v*nz;let a=u-k*dn*nx,b=v-k*dn*nz;const s1=Math.hypot(a,b);
  if(s1>1e-3){a*=s0/s1;b*=s0/s1;}o[0]=a;o[1]=b;return o;};
/* wind near the ground (m/s): o[0] to the east, o[1] to the south; dn false leaves out the change between day and night */
const vSurf=(x,z,o,dn)=>{const s=S,pf=post(x,z),la=grd(LAND,x,z);let u=0,v=0;
  if(pf>0.01){const a=s.AM*pf,b=s.AT*pf;u+=a*grd(JM.U,x,z)+b*grd(JT.U,x,z)+0.35*a*grd(JB.U,x,z);v+=a*grd(JM.V,x,z)+b*grd(JT.V,x,z)+0.35*a*grd(JB.V,x,z);
    /* the north-westerly flow everywhere behind the front, weaker over land and in the shelter of the Alps */
    const bg=0.22*Math.max(s.AM,s.AT)*pf*grd(SHL,x,z)*(1-0.4*la),d=(330+180)*DEG;u+=Math.sin(d)*bg;v+=-Math.cos(d)*bg;}
  /* ahead of the front: south-westerly */
  if(s.fr&&s.PF>0.1){const k=s.PF*smooth(-0.3,1.2,frQ(x,z)),d=(215+180)*DEG;u+=Math.sin(d)*k;v+=-Math.cos(d)*k;}
  /* the Genoa low: cyclonic (anticlockwise) circulation with some inflow */
  if(s.GD>1){const dx=(geo.lon(x)-s.lx)*80.6,dz=-(geo.lat(z)-s.ly)*111,r=Math.hypot(dx,dz)+1,V=0.6*s.GD*(r<80?r/80:Math.pow(80/r,0.7))*smooth(420,250,r);
    u+=V*(dz/r)-0.25*V*dx/r;v+=-V*(dx/r)-0.25*V*dz/r;}
  if(la>0.05){chan(x,z,u,v,o);u=o[0];v=o[1];if(dn!==false){const k=lerp(1,s.dl,la);u*=k;v*=k;}}
  o[0]=u;o[1]=v;return o;};
/* the top of the cold Mistral layer (km): it sinks down the valley, jumps up again offshore */
const HRH=[[0,2.8],[98,2.7],[152,2.4],[194,2.0],[241,1.6],[289,1.3],[334,1.15],[360,1.25],[385,1.9],[425,2.0],[556,2.1],[850,2.2]];
const hInv=(x,z)=>{const q=pinfo(x,z,RH),w=Math.exp(-(((q.d*KM)/160)**2));return lerp(2.8,lerp(2.6,kl(HRH,q.s*KM),w),clamp(S.mA,0,1));};
/* height of a line of the flow (isentrope) that starts at lv km upstream */
const yIs=(x,z,lv)=>{const g=Math.max(M.gAt(x,z),0),H=Math.max(hInv(x,z),g+0.2),E=Es(x,z);let y;
  if(lv<2.8)y=g+(lv/2.8)*(H-g);else y=lv+(H-2.8)*Math.exp(-(lv-2.8)/1.6)+0.7*Math.max(0,E)*clamp(1.1-lv/7,0.1,1);
  return Math.max(y,g+0.05+0.02*lv);};
/* wind along a line of the flow: the low-level jet in the cold layer, above it the north-westerly flow that grows with height */
const vLev=(x,z,lv,y,o)=>{vSurf(x,z,o,false);const g=Math.max(M.gAt(x,z),0),H=hInv(x,z),k=1.25*smooth(0,0.35,y-g),up=smooth(H-0.3,H+0.6,y),sp=8+3*Math.max(0,y-H),d=(320+180)*DEG;
  o[0]=lerp(o[0]*k,Math.sin(d)*sp,up);o[1]=lerp(o[1]*k,-Math.cos(d)*sp,up);return o;};
const LVS=[0.45,0.9,1.4,1.9,2.4,2.9,3.6,4.4,5.4,6.6,8.0];

/* ---- stations: METAR airports and automatic weather stations ---- */
/* [code, name, lon, lat, m, exposure of the site, gust factor where it differs (Bastia: in the lee of the mountains)] */
const STN=[['LFLL','Lyon',5.0811,45.7256,250,0.9],['LFMV','Avignon',4.9018,43.9073,38,1],['LFML','Marseille',5.2214,43.4367,21,1],['LFMT','Montpellier',3.9631,43.5763,5,1.6],
  ['LFMP','Perpignan',2.8707,42.7404,44,1.05],['LFTH','Hyères',6.146,43.0973,2,0.85],['LFMN','Nizza',7.2159,43.6584,4,0.6],['LFKJ','Ajaccio',8.8029,41.9236,5,0.85],
  ['LFKB','Bastia',9.4837,42.5527,8,1.1,1.9],['','Montélimar',4.733,44.581,73,1],['','Carcassonne',2.306,43.216,130,1],['','Toulouse',1.364,43.629,152,0.9],
  ['','Cap Béar',3.137,42.516,80,1.35],['','Genua',8.8375,44.4133,4,0.9],['','Pertusato',9.177,41.373,107,0.95]];
/* cloud cover of the Genoa low (0..1) at x, z: dense north and east of the centre, a dry slot on the south-west to north-west side */
const lowCov=(x,z)=>{const s=S;if(s.GD<4)return 0;const dlo=(geo.lon(x)-s.lx)*80.6,dla=(geo.lat(z)-s.ly)*111,dl=Math.hypot(dlo,dla);if(dl>270)return 0;
  const an=Math.atan2(dla,dlo)/DEG,dry=an>125||an<-75?0.1:an<-45?0.55:1;return (s.GD/16)*smooth(270,90,dl)*dry*(0.78+0.22*Math.sin(an*DEG+dl/55));};
/* weather at a station: wind from the model, temperature and humidity from the air masses, clouds and weather from the scene */
const stw=[0,0];
const stWx=(st,s)=>{vSurf(st.x,st.z,stw);const u=stw[0]*st.ex,v=stw[1]*st.ex,kt=Math.hypot(u,v)*1.944,dir=(Math.atan2(-u,v)/DEG+360)%360,la=grd(LAND,st.x,st.z);
  const g=kt>10?kt*(st.gf||(la>0.5?1.5:1.35)):0,lat=geo.lat(st.z),fq=s.fr?frQ(st.x,st.z):-99,pf=s.fr?smooth(0.5,-2.5,fq):1;
  const T0=15-1.2*(lat-43.3)-6.5*st.el/1000,Tp=T0-5-2*smooth(0,30,s.t)+2*smooth(48,72,s.t),Ta=lerp(T0,Tp,pf)+(la>0.5?3:1.5)*Math.cos(TAU*(s.t-14)/24);
  /* the Mistral air is dry in the south (it sinks and mixes); in the north, in the showers, it is moister */
  const Td=Math.min(lerp(T0-2.5,Tp-9+3*(1-s.mA)+5*smooth(44.6,45.6,lat)*s.sh,pf),Ta-0.8);
  /* clouds: front band, ahead of it, behind it (showers in the north and on Corsica, clear in the Mistral), the Genoa low */
  const dl=Math.hypot((geo.lon(st.x)-s.lx)*80.6,(geo.lat(st.z)-s.ly)*111);let cl=[],wx='',vis=9999;
  if(s.fr&&fq>-2.2&&fq<0.9){cl=[['BKN',fq>-1?800:1500],['OVC',fq>-1?1800:4000]];wx=fq>-1.4&&fq<0.3?'+RA':'RA';vis=fq>-1.4&&fq<0.3?3000:6000;}
  else if(s.fr&&fq>=0.9){cl=fq<5?[['BKN',4000],['OVC',9000]]:[['SCT',3000],['BKN',12000]];if(fq<1.6){wx='-RA';vis=8000;}}
  else if(lowCov(st.x,st.z)>0.45){cl=[['BKN',dl<120?1500:3000],['OVC',dl<120?4000:8000]];if(dl<140){wx='-RA';vis=7000;}}
  else if(lat>45.2&&s.sh>0.25){cl=[['SCT',2500],['BKN',4500]];if(s.sh>0.5){wx=la>0.5?'-SHRA':'';}}
  else if(st.id==='LFKJ'&&s.mA>0.5){cl=[['SCT',2500],['BKN',4500]];if(s.mA>0.8)wx='-SHRA';}
  else if(st.id==='LFKB'&&s.mA>0.4)cl=[['FEW',4500],['SCT',9000]];
  else if(st.id==='LFMN'&&s.GD>8)cl=[['SCT',4000],['BKN',9000]];
  else if(s.mA<0.3)cl=[['FEW',5000]];
  return {dir,kt,g,T:Ta,Td,cl,wx,vis,Q:pres(st.x,st.z)};};

let G=null,PF,PN,PS,PL2,PH,isoL,frontL,cur,secL,invL,fill,STA=[],LB={},zones=[],lastSn=-1,lastF=-1,lastFT=-9;
const SRC=[],FLW=[],ST={},MET=[];
/* ---------- clouds ---------- */
const vv=[0,0];
/* cloud streets: lines of cumulus that follow the wind from the coast out to sea; they start some 50 km offshore and grow with the fetch */
const streets=s=>{const A=Math.max(s.mA,s.tA);if(A<0.3)return;
  for(const sd of ST.seeds){let x=sd[0],z=sd[1],f=0;const pf=post(x,z);if(pf<0.5)continue;
    for(let k=0;k<95;k++){vSurf(x,z,vv,false);const sp=Math.hypot(vv[0],vv[1]);if(sp<5)break;const ux=vv[0]/sp,uz=vv[1]/sp;
      x+=ux*0.26+uz*0.03*(hsh(sd[2],k)-0.5);z+=uz*0.26-ux*0.03*(hsh(k,sd[2])-0.5);if(Math.abs(x)>XW-0.25||Math.abs(z)>ZW-0.25||M.kAt(x,z)!==0||post(x,z)<0.5)break;
      f+=0.26*KM;if(f<45)continue;const gw=smooth(45,320,f),h=hsh(sd[2]*13.1+k*0.37,k*1.7+sd[2]);if(h<0.12+0.4*(1-smooth(0.35,0.85,A))+0.2*(1-gw))continue;
      const top=0.95+0.95*gw*(0.75+0.5*hsh(k,sd[2]*3.3));PS.add(x,(0.75+top)/2,z,0.3,(top-0.75)/2+0.1,0.13+0.06*gw,0.8+0.2*h,-Math.atan2(uz,ux));}}};
/* layer cloud (nimbostratus, altostratus): flat puffs stacked about every km, so that the top stays smooth; cn is smooth noise for the cover */
const cn=(x,z)=>0.62*vn(x*0.7+11.3,z*0.7-4.1)+0.38*vn(x*1.9-3.3,z*1.9+8.8);
const strat=(x,z,base,top,sh)=>{const n=Math.max(1,Math.round((top-base)/1.05));for(let i=0;i<n;i++){const y=base+(top-base)*(i+0.5)/n;PN.add(x,y,z,0.72,(top-base)/(2*n)+0.16,0.72,0.74+0.26*(i+1)/n,sh);}};
const clouds=s=>{
  PF.begin();PN.begin();PS.begin();PL2.begin();PH.begin();SRC.length=0;
  for(const q of ST.cf){const x=q[0],z=q[1],g=Math.max(q[3],0),lat=q[2],r=q[4];
    const fq=s.fr?frQ(x,z):-99;
    /* the cold front: a band of nimbostratus with rain, altostratus ahead of it, cirrus further ahead */
    const c0=cn(x,z),cv=0.72*c0+0.28*r;
    if(s.fr&&fq>-2.2&&fq<0.9){const k=1.05*(1-smooth(-1.5,-2.2,fq))*(1-0.35*smooth(0.3,0.9,fq));if(cv>k)continue;const base=Math.max(g+0.15,0.7+0.3*q[5]),top=lerp(4.8,7.4,1-Math.abs(fq+0.6)/1.5)+1.1*(c0-0.5);
      strat(x,z,base,top,q[6]*3);if(q[5]<0.55)SRC.push([x,z,0.55,Math.min(top,3.5)]);continue;}
    if(s.fr&&fq>=0.9&&fq<5){if(cv>0.8*smooth(5,1.2,fq))continue;const base=Math.max(g+0.3,2.7+0.5*c0),top=base+0.8+1.3*smooth(5,1.2,fq);strat(x,z,base,top,q[6]*3);continue;}
    /* the Genoa low: a mass of cloud round the centre with a dry slot on the west side, where the Mistral blows */
    const dl=Math.hypot((geo.lon(x)-s.lx)*80.6,(geo.lat(z)-s.ly)*111);
    if(dl<270){const k=lowCov(x,z);
      if(cv<k){const base=Math.max(g+0.15,0.8+0.4*q[5]),top=lerp(3.4,6.8,smooth(240,60,dl))+1.0*(c0-0.5);strat(x,z,base,top,q[6]*3);
        if(dl<150&&q[5]<0.5)SRC.push([x,z,0.5,Math.min(top,3.2)]);continue;}}
    /* behind the front */
    const pf=s.fr?smooth(-0.3,-2.6,fq):1;if(pf<0.05)continue;
    /* showers on the windward side in the north: the Alps, Jura foothills, Burgundy, the north of the Massif Central */
    const lo=q[7],north=Math.max(smooth(44.9,45.5,lat),smooth(0.7,1.3,g)*smooth(5.6,6.2,lo)*smooth(44.2,44.8,lat),smooth(0.5,0.9,g)*(1-smooth(3.6,4.2,lo))*smooth(44.5,45.0,lat));
    if(north>0.05&&s.sh>0.05){if(r<0.38*north*s.sh*pf){const base=Math.max(g+0.2,1.0+0.4*q[5]),top=base+0.7+1.5*s.sh*q[6];lkTower(PF,x,z,base,top,0.24,0,0);
        if(q[6]>0.45)SRC.push([x,z,0.35,Math.min(top,3)]);}continue;}
    /* Corsica: cumulus on the windward (west) side */
    if(lo>8.5&&lo<9.6&&lat>41.35&&lat<43.05&&g>0.15){const k=s.mA*pf*smooth(0.15,0.6,g)*(1-smooth(9.05,9.3,lo));if(r<0.3*k){lkTower(PF,x,z,Math.max(g+0.2,0.9),1.9+1.1*q[6]*s.mA,0.22,0,0);if(q[6]>0.6)SRC.push([x,z,0.26,2.4]);}continue;}
  }
  streets(s);
  /* lenticulars over Provence, in the lee of Mont Ventoux and the Luberon */
  if(s.mA>0.45)for(const q of ST.lens){if(q[3]>(s.mA-0.4)*1.1)continue;lkLens(PL2,q[0],q[1],q[2],0.36+0.3*q[4],0.09+0.04*q[5],q[4]>0.6?2:1,q[6],0.22);}
  /* cirrus ahead of the front */
  if(s.fr&&s.ci>0.05)for(const q of ST.ci){const fq=frQ(q[0],q[1]);if(fq<2||fq>14||q[3]>s.ci*smooth(14,4,fq))continue;PH.add(q[0],8.2+0.8*q[4],q[1],1.6,0.08,0.4+0.2*q[5],1,0.6+0.4*q[5]);}
  PF.end();PN.end();PS.end();PL2.end();PH.end();
};
/* ---------- the scene ---------- */
const MIS={id:'mis',sky:['#0b4fa6','#4a9be0','#d3e9f7'],wave:[1.2,1.3],t:tt('Mistral','Mistral'),km:KM,dbg:{misGx:gx,misGz:gz},top:10,fib:[6,9],exr:[0.12,0.8],ex:0.32,v0:'mis',keep:['mgel'],
 layers:[[tt('Mistral und Tramontane','Mistral and Tramontane'),[['mwolk',tt('Wolken','Clouds'),tt('Kaltfront, Genuatief, Schauer, Wolkenstrassen, Lenticularis','Cold front, Genoa low, showers, cloud streets, lenticulars'),'mistral','#e4e9ee',true,true],
   ['mnied',tt('Niederschlag','Precipitation'),tt('Regen und Schnee, Schneefallgrenze','Rain and snow, snow line'),'mistral','#9fc3f0'],
   ['mwind',tt('Wind am Boden','Surface wind'),tt('Farbe nach Stärke in Knoten','Colour by speed in knots'),'mistral','#ffd23f'],
   ['mstrom',tt('Strömung in der Höhe','Flow aloft'),tt('Mistral-Schicht und Wind darüber, im Schnitt Isentropen','Mistral layer and the wind above it, isentropes in the cross-section'),'mistral','#ffe9a8'],
   ['mturb',tt('Turbulenz und Windscherung','Turbulence and wind shear'),tt('Zonen mit mässiger bis schwerer Turbulenz','Zones of moderate to severe turbulence'),'mistralfliegen','#ff6b5a'],
   ['mmeer',tt('Seegang','Sea state'),tt('Schaumkronen ab rund 20 kt','Whitecaps from about 20 kt'),'mistral','#e6eef5',true],
   ['miso',tt('Isobaren und Kaltfront','Isobars and cold front'),tt('Druck auf Meereshöhe (QNH) alle 2 hPa, die Kaltfront mit Dreiecken in Zugrichtung','Pressure at sea level (QNH) every 2 hPa, the cold front with triangles pointing the way it moves'),'mistraldiagnose','#16223c',false]]],
  [tt('Grundlage','Basics'),[['mgel',tt('Gelände und Meer','Terrain and sea'),tt('Echte Höhen (SRTM), Schneefallgrenze','Real heights (SRTM), snow line'),'mistral','#8a9a5c'],
   ['mst',tt('Stationen und Wind','Stations and wind'),tt('Flugplätze und Messstationen, Pfeil zeigt den Wind','Airports and weather stations, the arrow shows the wind'),'mistraldiagnose','#ffffff'],
   ['mmetar',tt('METAR-Meldungen','METAR reports'),tt('Die Flugplatzmeldungen zur gewählten Zeit','The airport reports at the chosen time'),'mistraldiagnose','#ffd23f'],
   ['msc',tt('Höhenskala FL und hPa','Altitude scale FL and hPa'),tt('ISA-Flugflächen bis FL300','ISA flight levels up to FL300'),'isa','#e9eef5'],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  mis:{t:tt('Übersicht','Overview'),c:[0,0.8,1.2],o:[-2,14,19],fit:6,topic:'mistral',show:['mwolk','mnied','mwind','mmeer','mgel','mst','mmetar','msc','labels']},
  'mis-rhone':{t:tt('Rhonetal von Süden','Rhône valley from the south'),ex:0.4,c:[gx(4.85),0.8,gz(44.15)],o:[2.2,3.6,8.2],topic:'mistral',show:['mwolk','mwind','mturb','mgel','mst','labels']},
  'mis-schnitt':{t:tt('Schnitt Lyon–Rhonetal–Meer','Section Lyon–Rhône valley–sea'),ex:0.7,zoom:1.35,c:[gx(4.82),3,0],o:[13,1.4,0],sec:['we',gx(4.82)],topic:'mistral',show:['mwolk','mstrom','mturb','mgel','msc','labels']},
  'mis-quer':{t:tt('Querschnitt bei Montélimar','Cross-section at Montélimar'),ex:0.7,zoom:1.35,c:[0,3,gz(44.56)],o:[0,1.4,13],sec:['ns',gz(44.56)],topic:'mistral',show:['mwolk','mstrom','mgel','msc','labels']},
  'mis-karte':{t:tt('Bodenkarte','Surface chart'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'mistraldiagnose',show:['miso','mwind','mgel','mst','mmetar','labels']},
  'mis-sat':{t:tt('Satellitenbild','Satellite view'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'mistral',show:['mwolk','mmeer','mgel','labels']},
  'mis-tram':{t:tt('Tramontane und Roussillon','Tramontane and Roussillon'),ex:0.4,c:[gx(2.75),0.6,gz(43.0)],o:[4.2,3.8,6.2],topic:'tramontane',show:['mwolk','mwind','mmeer','mgel','mst','labels']},
  'mis-korsika':{t:tt('Korsika und Bonifacio','Corsica and Bonifacio'),ex:0.4,c:[gx(9.05),0.6,gz(41.7)],o:[5.2,4.6,6.4],topic:'mistralfliegen',show:['mwolk','mnied','mwind','mmeer','mturb','mgel','mst','labels']}},
 vq:['mis','mis-rhone','mis-schnitt','mis-quer','mis-karte','mis-sat','mis-tram','mis-korsika'],
 secs:[['we',tt('Nord–Süd-Schnitt durchs Rhonetal, Blick nach Westen','North–south section through the Rhône valley, looking west')],['ns',tt('West–Ost-Schnitt, Blick nach Norden','West–east section, looking north')]],
 secC:m=>m==='we'?gx(4.82):gz(44.56),secD:()=>0.75,secLayers:['mstrom'],
 secDraw(){if(cur)cur.update();if(secL){secL.update();invL.update();fill.update();secLab();}placeScale();},
 shadow:()=>G?[[G.land,G.lb],[G.sea,G.sb]]:[],
 tl:{t0:0,t1:72,def:36,rate:2,
  stages:[],
  apply(t){if(!PF)return;const s=pstate(t);clouds(s);lines(s);labs(s);stations(s);if(secL&&sec.mode!=='off'){secL.update();invL.update();fill.update();secLab();}
    const sn=Math.round(s.sn*20)/20;if(sn!==lastSn){lastSn=sn;G.recolour(colF(sn));}
    if(Math.abs(t-lastFT)>=0.75){lastFT=t;foamUp();}
    if(!anim)for(const p of FLW)p.update(0.0001);},
  cap(t,i){const s=S,hh=String(Math.floor(s.hour)).padStart(2,'0');return `<b>${EN?'Hour':'Stunde'} ${Math.round(t)} · ${MIS.tl.stages[i].h}</b> ${EN?'Day':'Tag'} ${s.day}, ${hh} UTC · ${EN?'Genoa low':'Genuatief'} ${Math.round(pres(gx(clamp(s.lx,-0.5,9.7)),gz(clamp(s.ly,41.2,46)))) } hPa`;},
  when:t=>`${Math.round(t)} h`},
 build(){
  seed=4417;
  G=demGround(L.mgel.g,M,{topic:'mistral',col:colF(1.7)});lastSn=1.7;
  cur=lkCurtain(L.mgel.g,M,'mistral');
  /* cloud sites, each with its own random numbers: x, z, lat, ground, r, and more */
  ST.cf=[];{const d=0.56;for(let z=-ZW+0.25;z<ZW;z+=d*0.87)for(let x=-XW+0.25;x<XW;x+=d){const px=x+rr(-0.18,0.18)+(Math.round(z/d)&1)*d/2,pz=z+rr(-0.16,0.16);
    if(Math.abs(px)>XW-0.2||Math.abs(pz)>ZW-0.2)continue;ST.cf.push([px,pz,geo.lat(pz),M.gAt(px,pz),rnd(),rnd(),rnd(),geo.lon(px),M.kAt(px,pz)]);}}
  /* lenticular sites: rows across the wind over Provence, south of Mont Ventoux and the Luberon */
  ST.lens=[];{const rows=[[[4.95,44.0],[5.95,43.98]],[[5.0,43.74],[6.05,43.72]]];
   rows.forEach((r,j)=>{const P=PL(r),len=plen(P);for(let s=0;s<len;s+=0.85){const a=along(P,s+rr(-0.2,0.2));ST.lens.push([a.x,a.z,4.0+0.8*rnd(),rnd(),rnd(),rnd(),Math.atan2(-a.tz,a.tx)]);}});}
  /* seeds of the cloud streets, about 10 km off the coast from Cap Béar to Toulon */
  ST.seeds=[];{const P=PL([[3.25,42.4],[3.17,42.95],[3.6,43.36],[4.2,43.4],[4.75,43.28],[5.3,43.13],[5.9,42.97],[6.6,42.93]]),len=plen(P);for(let s=0.1;s<len;s+=0.8){const a=along(P,s);ST.seeds.push([a.x,a.z,rnd()*100]);}}
  ST.ci=[];for(let i=0;i<240;i++)ST.ci.push([rr(-XW+0.5,XW-0.5),rr(-ZW+0.5,ZW-0.5),0,rnd(),rnd(),rnd()]);
  const g=L.mwolk.g;
  PF=pool(3500,g,'mistral',[0.45,0],1);PN=pool(7000,g,'mistral',[0.12,0],1);PS=pool(3200,g,'mistral',[0.6,0],1);PL2=pool(600,g,'mistralfliegen',[0.05,0],1);PH=pool(240,g,'mistral',[0.1,0,0,0.3],0.45);
  /* turbulence zones: the lower Rhône valley, the Strait of Bonifacio, the lee of Corsica; wind shear on the approach to Marseille */
  {const red=mBasic('#ff5a4a',0.2,{depthWrite:false}),ora=mBasic('#ffb03a',0.16,{depthWrite:false});
   const zone=(lo,la,y,sx,sy,sz,rot,mat,k,top)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,14),mat);m.scale.set(sx,sy,sz);m.position.set(gx(lo),y,gz(la));m.rotation.y=rot||0;L.mturb.g.add(m);tag(m,top||'mistralfliegen',true);zones.push({m,k});};
   zone(4.78,44.35,0.55,1.1,0.55,3.2,0,ora,'rh');zone(4.72,43.75,0.5,1.4,0.5,1.8,0,ora,'rh');
   zone(9.2,41.33,0.4,1.6,0.45,0.6,0.15,red,'bf');zone(9.55,42.25,0.8,0.8,0.7,2.4,0,ora,'co');
   zone(5.3,43.38,0.3,0.45,0.28,0.45,0,red,'ws');zone(2.95,42.85,0.5,1.4,0.5,1.0,-0.5,ora,'tr','tramontane');}
  /* isobars */
  isoL=lkIso(L.miso.g,[112,75],'#16223c',0.95);frontL=mkFront();
  /* lines of the flow in a section */
  secL=lkSecLines(L.mstrom.g,LVS,yIs,'#ffe9a8',0.9);
  invL=lkSecLines(L.mstrom.g,[0],(x,z)=>Math.max(hInv(x,z),Math.max(M.gAt(x,z),0)+0.04),'#ff8c42',1);fill=mkFill();
  /* wind particles near the ground, and along the flow at several levels */
  FLW.length=0;
  FLW.push(flowSys('mwind',2300,L.mwind.g,{s:'mis',k:2.6,slab:0.75,init:p=>{p.lv=0;},vel:(p,o)=>vSurf(p.x,p.z,o),y:p=>Math.max(M.gAt(p.x,p.z),0)+0.12}));
  FLW.push(flowSys('mstrom',1200,L.mstrom.g,{s:'mis',k:2.6,slab:0.75,init:p=>{p.lv=sec.mode!=='off'?LVS[Math.floor(rnd()*LVS.length)]+rr(-0.2,0.2):rr(0.8,2.6);},
    vel:(p,o)=>vLev(p.x,p.z,p.lv,p.y||p.lv,o),y:p=>yIs(p.x,p.z,p.lv),a:p=>sec.mode!=='off'?1:0.7}));
  /* precipitation */
  lkPrecip('mnied',1600,L.mnied.g,SRC,(x,z)=>Math.max(M.gAt(x,z),0),()=>S.fzl-0.2,(x,z,o)=>vSurf(x,z,o,false),0.4);
  /* stations */
  STA=lkStations('mst','mistraldiagnose',STN,geo,M);STA.forEach((st,i)=>{st.ex=STN[i][5]||1;st.gf=STN[i][6]||0;});
  this.scaleObj=sceneScale('msc',[50,100,150,200,300],10,-XW+0.6,-ZW+0.6);
  /* names */
  const nm=(t,lo,la,y,pri,top)=>addLabel(t,[gx(lo),y,gz(la)],'mgel',top||'mistral',pri||2,'',null,60*K);
  nm('Zentralmassiv',3.1,45.15,2.0,1);nm('Cevennen',3.75,44.2,1.9);nm('Alpen',6.6,45.0,3.6,1);nm('Mont Ventoux',5.28,44.17,2.2);
  nm('Pyrenäen',1.6,42.75,3.2,1);nm('Seuil de Naurouze',1.85,43.36,0.9,2,'tramontane');
  nm('Golfe du Lion',4.0,42.85,0.5,1);nm('Ligurisches Meer',8.3,43.6,0.5);nm('Balearen-Meer',2.0,41.6,0.5);nm('Korsika',9.0,42.2,2.6,1);nm('Sardinien',9.2,41.12,1.2);
  nm('Rhonedelta',4.45,43.5,0.6);nm('Poebene',8.6,45.1,0.6);
  /* phenomena */
  const lab=(k,t,l,top,pri,vf)=>{const o=addLabel(t,[0,0,0],l,top,pri,'');o.vf=vf;LB[k]=o;return o;};
  lab('mis','Mistral','mwind','mistral',1,()=>S.mA>0.3);lab('tra','Tramontane','mwind','tramontane',1,()=>S.tA>0.3);
  /* high, low and front: on every view, also on the chart without clouds */
  lab('low','Genuatief','labels','genuatief',1,()=>S.GD>4&&S.lx<9.8);lab('high','Biskaya-Hoch','labels','mistral',1,()=>true);
  lab('front','Kaltfront','labels','mistral',1,()=>S.fr&&S.xf>-17&&S.xf<17);
  lab('streets','Wolkenstrassen','mwolk','mistral',2,()=>S.mA>0.55);lab('clear','Klar und trocken','mwolk','mistral',2,()=>S.mA>0.5&&!(S.fr&&S.xf<4));
  lab('chan','Kanalisierung im Rhonetal','mwind','mistral',1,()=>S.mA>0.4);lab('shel','Windschatten','mwind','tramontane',2,()=>S.mA>0.5);
  lab('shal','Windschatten der Alpen','mwind','mistral',2,()=>S.mA>0.5);lab('bonif','Düse von Bonifacio','mwind','mistral',2,()=>S.mA>0.5&&!(S.fr&&S.xf<18));
  lab('snow','Schneeschauer im Stau','mwolk','mistral',2,()=>S.sh>0.4&&!(S.fr&&S.xf<-6));lab('sea','Hoher Seegang','mmeer','mistral',2,()=>S.mA>0.6);
  lab('turb','Turbulenz unter 3000 ft','mturb','mistralfliegen',1,()=>S.mA>0.45);lab('ws','Windscherung','mturb','mistralfliegen',2,()=>S.mA>0.45);
  lab('lee','Turbulenz im Lee','mturb','mistralfliegen',2,()=>S.mA>0.5);lab('waves','Leewellen','mwolk','mistralfliegen',2,()=>S.mA>0.6);
  lab('inv','Inversion','mstrom','mistral',1,()=>S.mA>0.4&&secNear());lab('layer','Kalte Mistral-Schicht','mstrom','mistral',1,()=>S.mA>0.4&&secNear());
  lab('jump','Hydraulischer Sprung','mstrom','mistral',2,()=>S.mA>0.5&&sec.mode==='we');
  LB.chan.p.set(gx(4.83),1.5,gz(44.97));LB.shel.p.set(gx(3.75),0.9,gz(43.45));LB.shal.p.set(gx(7.35),1.3,gz(43.8));LB.bonif.p.set(gx(9.25),2.8,gz(41.3));
  LB.snow.p.set(gx(6.3),3.6,gz(45.6));LB.sea.p.set(gx(4.7),0.8,gz(42.55));LB.turb.p.set(gx(4.85),1.6,gz(44.3));LB.ws.p.set(gx(5.4),2.2,gz(43.4));
  LB.lee.p.set(gx(9.66),1.4,gz(41.95));LB.waves.p.set(gx(5.5),5.2,gz(43.85));LB.clear.p.set(gx(5.55),2.6,gz(44.0));LB.streets.p.set(gx(6.9),2.6,gz(41.85));
  LB.mis.p.set(gx(4.62),2.3,gz(44.27));LB.tra.p.set(gx(3.2),2.0,gz(42.9));

 },
 frame(dt,now){if(!G||S.t<0)return;isoUp();lkMBox.set(MET,L.mmetar.on&&SCN==='mis');if(L.mmeer.on!==foamOn){foamOn=L.mmeer.on;lastFT=-9;foamUp();}}
};
const secNear=()=>sec.mode!=='off';
/* the cold Mistral layer on the cut: from the ground to the inversion, coloured by the wind speed */
const mkFill=()=>{const N=320,idx=[];for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
  const g=geoFrom(new Float32Array((N+1)*6),idx,new Float32Array((N+1)*6)),pos=g.attributes.position.array,col=g.attributes.color.array,
    m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false}));
  m.visible=false;m.frustumCulled=false;m.renderOrder=2;L.mstrom.g.add(m);tag(m,'mistral',true);const c=[0,0,0],o=[0,0];
  return {m,update(){if(sec.mode==='off'){m.visible=false;return;}const G=secSeg();m.visible=true;
    for(let i=0;i<=N;i++){const s=G.s0+(G.s1-G.s0)*i/N,x=G.ox+s*G.r[0]-G.e[0]*0.008,z=G.oz+s*G.r[1]-G.e[1]*0.008,g0=Math.max(M.gAt(x,z),0),H=Math.max(hInv(x,z),g0+0.04),k=i*6;
      pos[k]=x;pos[k+1]=g0;pos[k+2]=z;pos[k+3]=x;pos[k+4]=H;pos[k+5]=z;vSurf(x,z,o,false);ktCol(Math.hypot(o[0],o[1])*1.944*1.15,c);
      col[k]=c[0];col[k+1]=c[1];col[k+2]=c[2];col[k+3]=c[0]*0.85+0.15;col[k+4]=c[1]*0.85+0.15;col[k+5]=c[2]*0.85+0.15;}
    g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;g.computeBoundingSphere();}};};
/* land colours: Alpine in the north and in the mountains, Mediterranean in the south */
const c1=[0,0,0],c2=[0,0,0];
/* the snow line rises towards the south: some 450 m per degree of latitude south of 45° N */
const colF=sn=>(c,h,sl,x,z,n)=>{const la=geo.lat(z),s2=sn+0.45*clamp(44.9-la,0,4);lkColAlp(c1,h,sl,n,s2);lkColMed(c2,h,sl,n,s2);mixC(c,c2,c1,Math.max(smooth(44.9,45.5,la),smooth(0.9,1.5,h)));return c;};
/* whitecaps on the sea where the wind is strong */
let foamOn=true;
const foamUp=()=>{if(!G)return;if(!L.mmeer.on){G.foam(()=>0,0);return;}G.foam((x,z)=>{vSurf(x,z,vv,false);return smooth(9,17,Math.hypot(vv[0],vv[1]));},Math.atan2(0.75,0.66));};
/* stages of the timeline */
const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
MIS.tl.stages=[
 st(0,'Kaltfront','Cold front','Eine Kaltfront zieht von Nordwesten über Frankreich. Vor ihr weht in der Provence schwacher Südwestwind, die Luft ist mild und feucht. Westlich von Frankreich baut sich das Biskaya-Hoch auf, im Golf von Genua beginnt der Druck zu fallen.',
  'A cold front crosses France from the north-west. Ahead of it a light south-westerly blows over Provence and the air is mild and moist. The Biscay high builds west of France and the pressure starts to fall in the Gulf of Genoa.'),
 st(8,'Mistral setzt ein','Mistral sets in','Hinter der Front dreht der Wind im Rhonetal auf Nord und frischt rasch auf, durch die Lücke bei Carcassonne weht die Tramontane. Die Alpen halten die Front auf, im Lee entsteht das Genuatief.',
  'Behind the front the wind in the Rhône valley veers to north and freshens quickly, and the Tramontane blows through the gap near Carcassonne. The Alps hold up the front and the Genoa low forms in their lee.'),
 st(14,'Erster Nachmittag','First afternoon','Der Mistral weht mit 35 bis 40 kt, Böen über 55 kt; der Himmel über der Provence ist wolkenlos. Über dem Golfe du Lion bilden sich weiter draussen Wolkenstrassen. Auf der Nordseite der Alpen fallen Schneeschauer.',
  'The Mistral blows at 35 to 40 kt with gusts above 55 kt, and the sky over Provence is cloudless. Cloud streets form further out over the Gulf of Lion. Snow showers fall on the north side of the Alps.'),
 st(26,'Nacht','Night','In der Nacht lässt der Wind am Boden über Land etwas nach, weil die kühle Luft am Boden die Durchmischung bremst. Über dem Meer und in einigen Hundert Metern Höhe weht er unvermindert weiter.',
  'At night the surface wind over land eases a little because the cool air near the ground slows down the mixing. Over the sea and a few hundred metres up it keeps blowing just as hard.'),
 st(36,'Höhepunkt','Peak','Das Genuatief ist am tiefsten, das Biskaya-Hoch am stärksten: Mistral und Tramontane erreichen den Höhepunkt, Böen über 60 kt, im Golfe du Lion hoher Seegang. Der Wind reicht bis nach Korsika und Sardinien, in der Strasse von Bonifacio wird er zusätzlich beschleunigt.',
  'The Genoa low is at its deepest and the Biscay high at its strongest: Mistral and Tramontane peak, with gusts above 60 kt and a rough sea in the Gulf of Lion. The wind reaches Corsica and Sardinia and speeds up further in the Strait of Bonifacio.'),
 st(52,'Abschwächung','Easing','Das Genuatief zieht nach Südosten ab, das Hoch rückt über Frankreich nach. Das Druckgefälle nimmt ab, der Mistral lässt von Norden her nach.',
  'The Genoa low moves away to the south-east and the high moves over France. The pressure gradient decreases and the Mistral eases from the north.'),
 st(66,'Ende','End','Schwacher Wind, klare und kalte Luft. Auf den Alpen und im Zentralmassiv liegt frischer Schnee, das Meer beruhigt sich nur langsam.',
  'Light winds and clear, cold air. Fresh snow lies on the Alps and the Massif Central, and the sea calms down only slowly.')];
/* lines and labels that follow the time */
let isoT=-1;
const isoUp=()=>{if(L.miso.on&&isoT!==S.t){isoT=S.t;isoL.update(pres,990,1032,2,(x,z)=>Math.max(M.gAt(x,z),0)+0.06);frontL.update();}};
/* the cold front on the chart: a blue line with triangles on the side it moves to, laid over the ground; the domain clips it */
const mkFront=()=>{const N=240,NP=40,b=(N+1)*2,pos=new Float32Array((b+NP*3)*3),idx=[];
  for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}for(let j=0;j<NP;j++)idx.push(b+j*3,b+j*3+1,b+j*3+2);
  const g=geoFrom(pos,idx),m=new THREE.Mesh(g,mBasic('#2f6fd6',1,{polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));
  m.frustumCulled=false;m.visible=false;L.miso.g.add(m);tag(m,'mistraldiagnose');
  const T=[-FN[1],FN[0]],W=0.07,L0=-40,L1=40,yAt=(x,z)=>Math.max(M.gAt(x,z),0)+0.1;
  return {m,update(){if(!S.fr){m.visible=false;return;}m.visible=true;const p=g.attributes.position.array,ox=S.xf*FN[0],oz=S.xf*FN[1];
    for(let i=0;i<=N;i++){const s=L0+(L1-L0)*i/N,x=ox+T[0]*s,z=oz+T[1]*s,y=yAt(x,z),k=i*6;
      p[k]=x-FN[0]*W;p[k+1]=y;p[k+2]=z-FN[1]*W;p[k+3]=x+FN[0]*W;p[k+4]=y;p[k+5]=z+FN[1]*W;}
    for(let j=0;j<NP;j++){const s=L0+(j+0.5)*(L1-L0)/NP,x=ox+T[0]*s,z=oz+T[1]*s,y=yAt(x,z),k=(b+j*3)*3,hb=0.22,ah=0.34;
      p[k]=x-T[0]*hb;p[k+1]=y;p[k+2]=z-T[1]*hb;p[k+3]=x+T[0]*hb;p[k+4]=y;p[k+5]=z+T[1]*hb;p[k+6]=x+FN[0]*ah;p[k+7]=y;p[k+8]=z+FN[1]*ah;}
    g.attributes.position.needsUpdate=true;g.computeBoundingSphere();}};};
const lines=s=>{
  isoUp();
  for(const zo of zones){const m=zo.m;
    if(zo.k==='rh'||zo.k==='ws')m.visible=s.mA>0.45;else if(zo.k==='bf'||zo.k==='co')m.visible=s.mA>0.5&&!(s.fr&&s.xf<18);else if(zo.k==='tr')m.visible=s.tA>0.45;}
};
const MXP=[[4.73,44.56],[4.78,44.14],[4.7,43.85],[4.72,43.6]];
const labs=s=>{
  const set=(o,t)=>{if(o.el.textContent!==t){o.el.textContent=t;o.w=0;}};
  {const lo=clamp(s.lx,-0.3,9.6),la=clamp(s.ly,41.3,45.9);LB.low.p.set(gx(lo),2.4,gz(la));const p=Math.round(pres(gx(lo),gz(la)));set(LB.low,`${EN?'Genoa low':'Genuatief'} · ${p} hPa`);}
  {const lo=clamp(s.hx,0.6,9),la=clamp(s.hy,41.5,44.9);LB.high.p.set(gx(lo),2.4,gz(la));const p=Math.round(pres(gx(lo),gz(la)));set(LB.high,`${EN?'High':'Hoch'} · ${p} hPa`);}
  if(s.fr){/* a point of the front inside the area */const z=gz(44.6),x=(s.xf-z*FN[1])/FN[0];const xx=clamp(x,-XW+1,XW-1),zz=(s.xf-xx*FN[0])/FN[1];LB.front.p.set(xx,4.6,clamp(zz,-ZW+1,ZW-1));}
  /* the strongest wind along the lower Rhône valley, from Montélimar to the delta */
  {const o=[0,0];let mx=0;for(const [lo,la] of MXP){vSurf(gx(lo),gz(la),o,false);mx=Math.max(mx,Math.hypot(o[0],o[1]));}set(LB.mis,`Mistral · ${Math.round(mx*1.944)} kt`);
   vSurf(gx(2.75),gz(43.17),o,false);set(LB.tra,`Tramontane · ${Math.round(Math.hypot(o[0],o[1])*1.944)} kt`);}
};
/* labels on the cut: the inversion, the cold layer, the jump offshore */
const secLab=()=>{if(sec.mode==='off')return;const we=sec.mode==='we',c=sec.c-0.06;
  const at=(o,a,b,dy)=>{const x=we?c:gx(a),z=we?gz(b):c;o.p.set(x,(dy<0?Math.max(M.gAt(x,z),0)+0.35:Math.max(hInv(x,z),0)+dy),z);};
  at(LB.inv,4.82,44.85,0.25);at(LB.layer,we?4.82:4.05,we?45.3:44.56,-1);if(we)at(LB.jump,4.82,42.95,0.35);};
/* stations: arrows, labels and METAR */
const stations=s=>{MET.length=0;
  STA.forEach((st,i)=>{const w=stWx(st,s);STA.wind(i,w.dir,w.kt);
    const rh=Math.round(100*Math.exp(17.62*w.Td/(243.12+w.Td))/Math.exp(17.62*w.T/(243.12+w.T)));
    const wt=w.kt<2?(EN?'calm':'still'):`${String(Math.round(w.dir/10)*10||360).padStart(3,'0')}° ${Math.round(w.kt)} kt${w.g&&w.g-w.kt>=10?' G'+Math.round(w.g):''}`;
    const tx=`${st.id?st.nm+' · '+st.id:st.nm} · ${wt} · ${fmt(w.T,0)} °C${st.id?'':' · '+rh+' %'}`;if(st.lab.el.textContent!==tx){st.lab.el.textContent=tx;st.lab.w=0;}
    if(st.id)MET.push(lkMetar({id:st.id,day:3,h:s.t,dir:w.dir,kt:w.kt,g:w.g,vis:w.vis,wx:w.wx,cl:w.cl,T:w.T,Td:w.Td,Q:w.Q}));});
  lkMBox.set(MET,L.mmetar.on&&SCN==='mis');
};
regScene(MIS);
}
