/* ---------- world map: the tropics through the year (shared part 58-welt, used by the hurricane and monsoon apps) ---------- */
/* Equirectangular map from 180° W to 180° E and from 60° S to 75° N; 1° = XW/180 units (1 unit ≈ 1190 km), heights in km
   like the other scenes, exaggerated with EX. Sea surface temperature and precipitation are climate means per month from
   57-weltdaten.js (NOAA OISST 1991–2018, GPCP 1991–2020); relief from AWS Terrain Tiles, coasts from Natural Earth.
   The ITCZ line, the winds, the pressure centres, the tropical cyclone basins and their typical tracks are schematic, after
   climatology (seasons and numbers per basin: NOAA Hurricane Research Division, 1981–2016).
   Time t: months since 1 January (0.5 = mid-January). An app can set WELTCFG in a part before this one:
   {t: start, on: {layer: true…}, tc: cyclone basins and tracks, mon: monsoon regions, topic, views: [ids], row: [ids in the views row,
   default all views], stages, cap(t, act, basins, monsoons), marks: [[key, label, lon, lat, layer]]}. */
{
const CF=typeof WELTCFG!=='undefined'?WELTCFG:{};
Object.assign(LBL_EN,{'ITCZ':'ITCZ','ITCZ im Januar':'ITCZ in January','ITCZ im Juli':'ITCZ in July','26,5 °C':'26.5 °C',
 'Äquator':'Equator','Wendekreis des Krebses':'Tropic of Cancer','Wendekreis des Steinbocks':'Tropic of Capricorn',
 'H Azorenhoch':'H Azores high','H Pazifikhoch':'H Pacific high','H Südatlantikhoch':'H South Atlantic high','H Südindikhoch':'H South Indian Ocean high',
 'H Südpazifikhoch':'H South Pacific high','H Sibirisches Hoch':'H Siberian high','H Australisches Hoch':'H Australian high',
 'T Hitzetief':'L Heat low','T Islandtief':'L Icelandic low','T Aleutentief':'L Aleutian low',
 'Hurrikane · Nordatlantik':'Hurricanes · North Atlantic','Hurrikane · Nordostpazifik':'Hurricanes · North-east Pacific',
 'Taifune · Nordwestpazifik':'Typhoons · North-west Pacific','Zyklone · Nordindik':'Cyclones · North Indian Ocean',
 'Zyklone · Südwestindik':'Cyclones · South-west Indian Ocean','Zyklone · Australien':'Cyclones · Australia','Zyklone · Südpazifik':'Cyclones · South Pacific',
 'Keine Wirbelstürme: kühles Meer':'No tropical cyclones: cool sea','±5°: zu wenig Corioliskraft':'±5°: too little Coriolis force',
 'Rückkrümmung':'Recurvature','Passat':'Trade wind','Nordostpassat':'North-east trade wind','Südostpassat':'South-east trade wind',
 'Westwinde':'Westerlies','Südwestmonsun':'South-west monsoon','Nordostmonsun':'North-east monsoon','Nordwestmonsun':'North-west monsoon',
 'Monsun Südasien':'South Asian monsoon','Monsun Ostasien':'East Asian monsoon','Monsun Westafrika':'West African monsoon',
 'Monsun Australien':'Australian monsoon','Monsun Nordamerika':'North American monsoon','Monsun Südamerika':'South American monsoon',
 'Afrika':'Africa','Asien':'Asia','Europa':'Europe','Nordamerika':'North America','Südamerika':'South America','Australien':'Australia',
 'Atlantik':'Atlantic','Pazifik':'Pacific','Indischer Ozean':'Indian Ocean','Kalter Auftrieb':'Cold upwelling',
 'Harmattan':'Harmattan','Sommermonsun':'Summer monsoon','Wintermonsun':'Winter monsoon'});
const SX=XW/180,LATN=75,LATS=-60,LATC=(LATN+LATS)/2,ZM=(LATN-LATC)*SX,TAU=6.2832,KMU=111.32/SX;
const wx=lo=>lo*SX,wz=la=>-(la-LATC)*SX,lonOf=x=>x/SX,latOf=z=>LATC-z/SX;
const box=(w,s,e,n)=>[wx(w),wz(n),wx(e),wz(s)];
const MON=EN?['January','February','March','April','May','June','July','August','September','October','November','December']
  :['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const MD=[31,28,31,30,31,30,31,31,30,31,30,31];
const dayOf=t=>{const m=Math.min(11,Math.floor(t)),d=Math.min(MD[m],1+Math.floor((t-m)*MD[m]));return [d,m];};
const dateT=t=>{const [d,m]=dayOf(t);return EN?`${d} ${MON[m]}`:`${d}. ${MON[m]}`;};

/* ---------- climate data: sea temperature and rain of the month from the mean and the harmonics ---------- */
const NXc=WD.nx,NYc=WD.ny,NC=NXc*NYc,SST=new Float32Array(NC),RAIN=new Float32Array(NC),RAINY=new Float32Array(NC);
let SEA=null,RA=null,REL=null;
const b64u=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;};
function decode(){if(SEA)return;SEA=b64u(WD.sea);RA=b64u(WD.rain);REL=b64u(WD.relief);for(let i=0;i<NC;i++)RAINY[i]=RA[i*7]*0.1;}
function monthFields(t){const a=t/12*TAU,c1=Math.cos(a),s1=Math.sin(a),c2=Math.cos(2*a),s2=Math.sin(2*a),c3=Math.cos(3*a),s3=Math.sin(3*a);
  for(let i=0;i<NC;i++){const o=i*5,q=i*7;
    SST[i]=SEA[o]*0.15-2+((SEA[o+1]-128)*c1+(SEA[o+2]-128)*s1+(SEA[o+3]-128)*c2+(SEA[o+4]-128)*s2)*0.08;
    RAIN[i]=Math.max(0,RA[q]*0.1+((RA[q+1]-128)*c1+(RA[q+2]-128)*s1+(RA[q+3]-128)*c2+(RA[q+4]-128)*s2+(RA[q+5]-128)*c3+(RA[q+6]-128)*s3)*0.1);}}
/* bilinear value of a 2.5° field at a place; the grid wraps around in longitude */
function samp(F,lo,la){let fx=(lo-WD.lon0)/WD.g;const fy=clamp((la-WD.lat0)/WD.g,0,NYc-1.0001),j=Math.floor(fy),v=fy-j;fx=((fx%NXc)+NXc)%NXc;
  const i=Math.floor(fx),u=fx-i,i1=(i+1)%NXc,r0=j*NXc,r1=r0+NXc;return (F[r0+i]*(1-u)+F[r0+i1]*u)*(1-v)+(F[r1+i]*(1-u)+F[r1+i1]*u)*v;}
/* relief: mean height of the land in 2° cells (km) */
function relief(lo,la){let fx=(lo-WD.rlon0)/WD.rg;const fy=clamp((la-WD.rlat0)/WD.rg,0,WD.ry-1.0001),j=Math.floor(fy),v=fy-j;fx=((fx%WD.rx)+WD.rx)%WD.rx;
  const i=Math.floor(fx),u=fx-i,i1=(i+1)%WD.rx,r0=j*WD.rx,r1=r0+WD.rx;return ((REL[r0+i]*(1-u)+REL[r0+i1]*u)*(1-v)+(REL[r1+i]*(1-u)+REL[r1+i1]*u)*v)*0.025;}
/* coasts: rings of [lon, lat], coded like 54-kueste.js */
const RINGS=[];
{const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',s=WD.coast;let p=0,x=0,y=0;
 const num=()=>{let v=0,k=0,b;do{b=A.indexOf(s[p++]);v|=(b&31)<<k;k+=5;}while(b&32);return v;},unz=v=>v&1?-((v+1)>>1):v>>1;
 while(p<s.length){const n=num(),r=[];for(let i=0;i<n;i++){x+=unz(num());y+=unz(num());r.push([x/50,y/50]);}RINGS.push(r);}}
/* land fraction on a 0.5° raster from the coast rings */
const LMW=720,LMH=270,LM=new Float32Array(LMW*LMH);
function landF(lo,la){const fx=clamp((lo+180)*2-0.5,0,LMW-1.0001),fy=clamp((LATN-la)*2-0.5,0,LMH-1.0001),i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,o=j*LMW+i;
  return (LM[o]*(1-u)+LM[o+1]*u)*(1-v)+(LM[o+LMW]*(1-u)+LM[o+LMW+1]*u)*v;}
const hgt=(lo,la)=>relief(lo,la)*smooth(0.3,0.75,landF(lo,la));

/* ---------- ITCZ: schematic position (latitude) at 32 longitudes in mid-January, mid-April, mid-July and mid-October ---------- */
/* Over the sea it follows the main rain belt of GPCP; over West Africa and South Asia the surface convergence, which in summer lies
   north of the heaviest rain (Sahel about 20° N, monsoon trough and heat low over Pakistan and northern India 25–28° N). */
const IZL=[-180,-160,-140,-120,-100,-85,-75,-60,-50,-40,-30,-20,-10,0,10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,170,180];
const IZ=[[-7,-3,4,5,5,4,-2,-10,-10,-4,2,3,4,6,2,-8,-14,-15,-15,-12,-10,-9,-8,-9,-11,-13,-15,-13,-11,-9,-8,-7],
  [3,5,5,5,6,5,0,-3,-2,0,2,3,4,6,5,2,-2,-4,-5,-3,-1,0,2,0,-2,-3,-5,-4,0,2,3,3],
  [7,7,9,10,13,12,10,8,7,8,9,10,14,19,19,18,17,15,17,22,28,27,25,20,18,17,15,12,10,8,7,7],
  [6,8,9,10,12,10,5,2,2,6,8,8,10,12,10,7,5,4,3,4,6,8,10,12,12,11,10,8,7,6,6,6]];
const cr=(a,b,c,d,f)=>0.5*(2*b+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f*f*f);
function izAt(t){const u=(((t-0.5)/3)%4+4)%4,k=Math.floor(u),f=u-k,p0=IZ[(k+3)%4],p1=IZ[k],p2=IZ[(k+1)%4],p3=IZ[(k+2)%4];return IZL.map((_,i)=>cr(p0[i],p1[i],p2[i],p3[i],f));}
function izLat(lo,Z){let i=0;while(i<IZL.length-2&&lo>IZL[i+1])i++;const f=clamp((lo-IZL[i])/(IZL[i+1]-IZL[i]),0,1);
  return cr(Z[Math.max(0,i-1)],Z[i],Z[i+1],Z[Math.min(IZL.length-1,i+2)],f);}

/* ---------- winds: schematic trade winds, monsoons and westerlies, steered by the ITCZ and the subtropical ridges ---------- */
const S0={t:-1,sN:0.5,Z:IZ[0],pk:1};
/* o = [east, north (m/s), kind]: 0 trade wind, 1 monsoon (a trade wind that crossed the equator), 2 westerlies, 3 north-east monsoon */
function windAt(lo,la,o){const zi=izLat(lo,S0.Z),sN=S0.sN,rN=27+8*sN,rS=-(27+8*(1-sN));let u=0,v=0,k=0;
  if(la>rN){const f=smooth(rN,rN+6,la)*(1-smooth(56,66,la));u=1+9*f;v=2.5*f;k=2;}
  else if(la<rS){const f=smooth(-rS,-rS+6,-la)*(1-smooth(56,66,-la));u=1+9*f;v=-2.5*f;k=2;}
  else if(la>=zi){if(la>0){const f=smooth(0,4,la-zi)*smooth(0,5,rN-la);u=-7*f;v=-3.2*f;k=0;}
    else{const f=smooth(0,3,la-zi);u=(-3+9*smooth(0,7,-la))*f;v=-4.5*f;k=1;}}
  else{if(la<0){const f=smooth(0,4,zi-la)*smooth(0,5,la-rS);u=-7*f;v=3.2*f;k=0;}
    else{const f=smooth(0,3,zi-la);u=(-3+10*smooth(0,7,la))*f;v=4.5*f;k=1;}}
  if(k===1&&lo>35&&lo<100&&la>-8&&la<26){const b=1+0.9*smooth(0.3,0.8,sN)*(1-0.4*smooth(70,100,lo));u*=b;v*=b;}
  if(k===0&&la>0&&la<28&&lo>55&&lo<125&&sN<0.35)k=3;
  /* East Asia: in summer south to south-west wind from the sea up to the Meiyu-Baiu front (about 35° N), in winter the north-west to
     north wind of the winter monsoon out of the Siberian high; Mexico and the south-west of the USA: summer monsoon from the south */
  {const fx=smooth(98,108,lo)*(1-smooth(138,148,lo)),fs=fx*smooth(0.5,0.75,sN)*smooth(zi-1,zi+2,la)*(1-smooth(33,39,la));
   if(fs>0){u+=(2.5-u)*fs;v+=(5.5-v)*fs;if(fs>0.5)k=1;}
   const fw=fx*(1-smooth(0.15,0.4,sN))*smooth(17,23,la)*(1-smooth(44,50,la));
   if(fw>0){u+=(-1+4.5*smooth(26,42,la)-u)*fw;v+=(-7.5-v)*fw;if(fw>0.5)k=3;}
   const fa=smooth(0.6,0.85,sN)*smooth(-117,-112,lo)*(1-smooth(-102,-97,lo))*smooth(15,20,la)*(1-smooth(32,37,la));
   if(fa>0){u+=(-1.5-u)*fa;v+=(5-v)*fa;if(fa>0.5)k=1;}}
  o[0]=u;o[1]=v;o[2]=k;return o;}

/* ---------- tropical cyclone basins: outline, relative activity per month (1 = peak), place of the name ---------- */
/* seasons after NOAA HRD: Atlantic 1 June – 30 November, peak in early to mid September; north-east Pacific 15 May – 30 November,
   peak late August / early September; north-west Pacific all year, July to November; north Indian Ocean April to December
   with peaks in May and November; southern hemisphere late October to May, peaks January to March. */
const BAS=[
 {n:'Hurrikane · Nordatlantik',c:'#ff5a5f',lab:[-52,27],poly:[[-98,17],[-97,29],[-90,31],[-81,33],[-76,38],[-64,44],[-45,45],[-25,38],[-16,26],[-17,10],[-35,7],[-60,8],[-78,9],[-84,11]],
  act:[0,0,0,0,0.03,0.1,0.15,0.6,1,0.5,0.12,0.02]},
 {n:'Hurrikane · Nordostpazifik',c:'#ff5a5f',lab:[-122,14],poly:[[-180,8],[-180,22],[-150,24],[-125,26],[-110,27],[-104,21],[-92,14],[-84,9],[-100,7],[-140,7]],
  act:[0,0,0,0,0.1,0.45,0.8,1,0.85,0.45,0.08,0]},
 {n:'Taifune · Nordwestpazifik',c:'#c77dff',lab:[150,19],poly:[[105,8],[106,22],[118,25],[124,33],[138,42],[160,40],[180,32],[180,5],[150,3],[125,4]],
  act:[0.12,0.05,0.06,0.12,0.2,0.3,0.7,1,0.9,0.7,0.45,0.25]},
 {n:'Zyklone · Nordindik',c:'#ffb000',lab:[64,13],poly:[[47,6],[52,15],[57,24],[68,26],[80,22],[92,24],[97,17],[99,8],[90,4],[70,3],[55,3]],
  act:[0.1,0.03,0.05,0.25,0.9,0.45,0.25,0.25,0.35,0.8,1,0.5]},
 {n:'Zyklone · Südwestindik',c:'#ffb000',lab:[64,-17],poly:[[32,-6],[32,-30],[45,-36],[70,-36],[90,-32],[90,-6],[60,-4]],
  act:[1,0.95,0.75,0.35,0.1,0.02,0,0,0.02,0.08,0.3,0.7]},
 {n:'Zyklone · Australien',c:'#ffb000',lab:[110,-16],poly:[[90,-6],[90,-32],[112,-36],[150,-36],[160,-28],[160,-8],[142,-5],[120,-6]],
  act:[0.9,1,0.85,0.4,0.1,0.02,0,0,0,0.05,0.2,0.6]},
 {n:'Zyklone · Südpazifik',c:'#ffb000',lab:[175,-21],poly:[[160,-8],[160,-28],[175,-36],[200,-36],[225,-28],[232,-12],[215,-5],[185,-4]],
  act:[0.85,1,0.9,0.4,0.08,0,0,0,0,0.02,0.15,0.55]}];
const actAt=(B,t)=>{const m=t-0.5,i=((Math.floor(m)%12)+12)%12,f=m-Math.floor(m);return B.act[i]*(1-f)+B.act[(i+1)%12]*f;};
/* typical tracks: west with the trade winds, then poleward round the subtropical high, some recurve into the westerlies */
const TRK=[[[-24,12],[-38,14],[-52,16.5],[-64,20.5],[-71,26],[-72,31],[-67,36],[-58,40.5],[-44,45]],[[-60,14],[-70,16],[-79,19],[-86,23],[-90,27],[-90,31],[-85,35]],
  [[-96,12],[-106,14],[-116,16.5],[-126,18.5],[-134,19.5]],[[158,10],[146,12.5],[135,14.5],[125,16],[117,19],[111,21]],
  [[152,13],[141,16.5],[133,22],[131,28],[135,33],[143,38],[154,42]],[[89,11],[87.5,15],[87.5,19],[89.5,22]],[[69,11],[66,14.5],[62.5,18],[59,21]],
  [[78,-10],[68,-13],[59,-16],[52,-20],[51,-25],[56,-30],[64,-34]],[[121,-12],[116,-15],[112.5,-19],[114,-24],[120,-29]],[[155,-12],[152,-16],[154,-21],[160,-26]],
  [[-176,-11],[-174,-15.5],[-170,-20],[-164,-26],[-156,-32]]];
/* monsoon regions: outline, place of the name, monsoon rain in the middle of each month (1 = most), after the normal onset and
   withdrawal dates: South Asia June–September (IMD), East Asia May–August (Meiyu-Baiu from mid-June to mid-July), West Africa
   June–September (Sahel July–September), Mexico and the south-west of the USA July–September, northern Australia December–March,
   central South America October–April with the most rain December–February */
const MONS=[
 {n:'Monsun Südasien',lab:[78,22],poly:[[66,6],[66,25],[70,31],[78,33],[92,29],[98,27],[102,19],[100,8],[80,4]],act:[0,0,0,0.03,0.12,0.7,1,0.95,0.6,0.2,0.1,0.03]},
 {n:'Monsun Ostasien',lab:[118,35],poly:[[102,22],[106,32],[118,40],[132,44],[142,40],[136,30],[122,22],[110,18]],act:[0,0,0.03,0.12,0.4,0.85,1,0.8,0.35,0.08,0,0]},
 {n:'Monsun Westafrika',lab:[-2,12],poly:[[-17,8],[-17,16],[-5,19],[10,19],[25,17],[30,12],[20,5],[5,4],[-8,4]],act:[0,0,0.08,0.2,0.4,0.65,0.9,1,0.8,0.35,0.05,0]},
 {n:'Monsun Nordamerika',lab:[-106,25],poly:[[-112,18],[-114,31],[-108,35],[-102,32],[-98,22],[-104,16]],act:[0,0,0,0,0.05,0.5,1,1,0.6,0.12,0,0]},
 {n:'Monsun Australien',lab:[133,-14],poly:[[110,-2],[112,-12],[122,-20],[136,-20],[150,-18],[152,-8],[135,-3]],act:[1,1,0.7,0.2,0.02,0,0,0,0,0.02,0.15,0.4]},
 {n:'Monsun Südamerika',lab:[-55,-14],poly:[[-75,-2],[-72,-15],[-62,-25],[-47,-26],[-38,-14],[-45,-3],[-62,2]],act:[1,0.95,0.75,0.35,0.08,0,0,0,0.08,0.35,0.65,0.9]}];

/* ---------- pressure centres: [label, lon/lat in January, lon/lat in July, season shown (0 January … 1 July), colour] ---------- */
const PC=[['H Azorenhoch',[-28,33],[-38,36],[0,1]],['H Pazifikhoch',[-138,30],[-150,37],[0,1]],['H Südatlantikhoch',[-8,-31],[-12,-27],[0,1]],
 ['H Südindikhoch',[78,-33],[70,-29],[0,1]],['H Südpazifikhoch',[-100,-33],[-95,-28],[0,1]],['H Sibirisches Hoch',[100,50],[100,50],[0,0.3]],
 ['H Australisches Hoch',[132,-28],[132,-28],[0.65,1]],['T Islandtief',[-28,61],[-28,61],[0,0.45]],['T Aleutentief',[-172,52],[-172,52],[0,0.45]],
 ['T Hitzetief',[68,29],[68,29],[0.6,1]],['T Hitzetief',[-112,32],[-112,32],[0.62,1]],['T Hitzetief',[130,-21],[130,-21],[0,0.35]],['T Hitzetief',[24,-22],[24,-22],[0,0.3]]];

/* ---------- textures ---------- */
const TW=2048,TH=768,px=lo=>(lo+180)/360*TW,py=la=>(LATN-la)/(LATN-LATS)*TH;
let base=null,bctx,baseTex,land,grid,ocs,octx,ocImg,cl,clx,clImg,clTex,NZ=null,G=null,lastP=-9,lastPT=0,lastC=-9,lastCT=0,lastSt='',izR,jjR,PW;
const LB={},MK=[];
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function ringPath(c,sx,sy,dx){c.beginPath();for(const r of RINGS){r.forEach((q,i)=>{const x=(q[0]+180+(dx||0))/360*sx,y=(LATN-q[1])/(LATN-LATS)*sy;if(i)c.lineTo(x,y);else c.moveTo(x,y);});c.closePath();}}
const hex3=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const SSTC=[[-2,'#16325e'],[6,'#1e4f8c'],[14,'#2a72b5'],[20,'#3b98cc'],[24,'#5fbfd2'],[26.4,'#9edfd0'],[26.6,'#ffe08a'],[28,'#ffb24d'],[29,'#ff8a3a'],[30,'#e8552d'],[31.5,'#b8322a']].map(([t,c])=>[t,hex3(c)]);
function sstRGB(T,o){if(T<=SSTC[0][0]){o[0]=SSTC[0][1][0];o[1]=SSTC[0][1][1];o[2]=SSTC[0][1][2];return o;}
  for(let i=1;i<SSTC.length;i++)if(T<=SSTC[i][0]){const a=SSTC[i-1],b=SSTC[i],f=(T-a[0])/(b[0]-a[0]);for(let k=0;k<3;k++)o[k]=a[1][k]+(b[1][k]-a[1][k])*f;return o;}
  const e=SSTC[SSTC.length-1][1];o[0]=e[0];o[1]=e[1];o[2]=e[2];return o;}
/* land colour from the yearly rain, the latitude and the height */
const LC=[[0,'#d8c294'],[0.6,'#cdb983'],[1.3,'#b9ae78'],[2.2,'#99a35f'],[3.5,'#6f9148'],[5,'#4c7d3b'],[7,'#336b33']].map(([t,c])=>[t,hex3(c)]);
function landRGB(P,la,h,o){let i=1;while(i<LC.length-1&&P>LC[i][0])i++;const a=LC[i-1],b=LC[i],f=clamp((P-a[0])/(b[0]-a[0]),0,1);for(let k=0;k<3;k++)o[k]=a[1][k]+(b[1][k]-a[1][k])*f;
  const bo=smooth(50,64,Math.abs(la));if(bo>0){const tc=[110,122,92];for(let k=0;k<3;k++)o[k]+=(tc[k]-o[k])*bo*0.8;}
  const ic=Math.max(la>59&&h>1.3?smooth(1.3,2.2,h):0,smooth(4.6,5.3,h)*0.6);if(ic>0)for(let k=0;k<3;k++)o[k]+=(238-o[k]+(k===2?8:0))*ic;
  return o;}
function buildTextures(){
  decode();
  /* land fraction raster */
  {const c=canvas(LMW,LMH),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,LMW,LMH);x.fillStyle='#fff';ringPath(x,LMW,LMH);x.fill('nonzero');
   const d=x.getImageData(0,0,LMW,LMH).data;for(let i=0;i<LMW*LMH;i++)LM[i]=d[i*4]/255;}
  /* land colours, cut out along the coast, coastline on top */
  {const s=canvas(LMW,LMH),x=s.getContext('2d'),im=x.createImageData(LMW,LMH),d=im.data,o=[0,0,0];
   for(let j=0;j<LMH;j++){const la=LATN-(j+0.5)/2;for(let i=0;i<LMW;i++){const lo=-180+(i+0.5)/2;landRGB(samp(RAINY,lo,la),la,relief(lo,la),o);const k=(j*LMW+i)*4;d[k]=o[0];d[k+1]=o[1];d[k+2]=o[2];d[k+3]=255;}}
   x.putImageData(im,0,0);
   land=canvas(TW,TH);const c=land.getContext('2d');c.imageSmoothingEnabled=true;c.drawImage(s,0,0,TW,TH);
   c.globalCompositeOperation='destination-in';c.fillStyle='#000';ringPath(c,TW,TH);c.fill('nonzero');c.globalCompositeOperation='source-over';
   c.strokeStyle='rgba(28,40,30,0.85)';c.lineWidth=1.1;ringPath(c,TW,TH);c.stroke();}
  /* graticule: every 30° of longitude and 15° of latitude, the equator and the tropics */
  {grid=canvas(TW,TH);const c=grid.getContext('2d');c.strokeStyle='rgba(255,255,255,0.16)';c.lineWidth=1;c.beginPath();
   for(let lo=-150;lo<180;lo+=30){c.moveTo(px(lo),0);c.lineTo(px(lo),TH);}for(let la=-45;la<=60;la+=15){if(!la)continue;c.moveTo(0,py(la));c.lineTo(TW,py(la));}c.stroke();
   c.strokeStyle='rgba(255,255,255,0.55)';c.lineWidth=1.6;c.beginPath();c.moveTo(0,py(0));c.lineTo(TW,py(0));c.stroke();
   c.setLineDash([10,8]);c.strokeStyle='rgba(255,230,160,0.5)';c.lineWidth=1.2;c.beginPath();for(const la of [23.44,-23.44]){c.moveTo(0,py(la));c.lineTo(TW,py(la));}c.stroke();c.setLineDash([]);}
  base=canvas(TW,TH);bctx=base.getContext('2d');baseTex=new THREE.CanvasTexture(base);baseTex.minFilter=THREE.LinearFilter;baseTex.generateMipmaps=false;baseTex.anisotropy=4;
  ocs=canvas(LMW,LMH);octx=ocs.getContext('2d');ocImg=octx.createImageData(LMW,LMH);
  /* clouds: noise on a 1024 × 384 raster, shaped each month by the rain */
  cl=canvas(1024,384);clx=cl.getContext('2d');clImg=clx.createImageData(1024,384);clTex=new THREE.CanvasTexture(cl);clTex.minFilter=THREE.LinearFilter;clTex.generateMipmaps=false;
  NZ=new Float32Array(1024*384);for(let j=0;j<384;j++)for(let i=0;i<1024;i++){const x=i/1024*96,y=j/384*36;
    NZ[j*1024+i]=0.5*vn(x,y)+0.3*vn(x*2.3+7,y*2.3+3)+0.2*vn(x*5.1+1,y*5.1+9);}
}
/* value noise that wraps around in x every 96 units */
function vn(x,y){const hs=(i,j)=>{i=((i%96)+96)%96;let h=(Math.imul(i,374761393)+Math.imul(j,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,su=u*u*(3-2*u),sv=v*v*(3-2*v);
  return (hs(i,j)*(1-su)+hs(i+1,j)*su)*(1-sv)+(hs(i,j+1)*(1-su)+hs(i+1,j+1)*su)*sv;}
/* the map texture of the month: sea (temperature or plain), cyclone basins and the equatorial band below the land, then land and grid */
function paintBase(){
  const c=bctx,o=[0,0,0];let iso=null;
  if(L.wsst.on){const d=ocImg.data;
    for(let j=0;j<LMH;j++){const la=LATN-(j+0.5)/2;for(let i=0;i<LMW;i++){const k=(j*LMW+i)*4;sstRGB(samp(SST,-180+(i+0.5)/2,la),o);d[k]=o[0];d[k+1]=o[1];d[k+2]=o[2];d[k+3]=255;}}
    octx.putImageData(ocImg,0,0);c.imageSmoothingEnabled=true;c.drawImage(ocs,0,0,TW,TH);
    /* isotherm 26.5 °C (marching squares on the 0.5° raster), only over the sea */
    iso=new Path2D();const V=(i,j)=>samp(SST,-180+(i+0.5)/2,LATN-(j+0.5)/2)-26.5,sx=TW/LMW,sy=TH/LMH;
    let prev=new Float32Array(LMW+1),cur=new Float32Array(LMW+1);for(let i=0;i<=LMW;i++)prev[i]=V(i%LMW,0);
    for(let j=0;j<LMH-1;j++){for(let i=0;i<=LMW;i++)cur[i]=V(i%LMW,j+1);
      for(let i=0;i<LMW;i++){const a=prev[i],b=prev[i+1],d2=cur[i+1],e=cur[i];const ci=(a>0?8:0)|(b>0?4:0)|(d2>0?2:0)|(e>0?1:0);if(!ci||ci===15)continue;
        if(LM[j*LMW+i]>0.5&&LM[(j+1)*LMW+Math.min(LMW-1,i+1)]>0.5)continue;
        const P=[];const ed=(p,q,x0,y0,x1,y1)=>{if((p>0)!==(q>0)){const f=p/(p-q);P.push([(x0+(x1-x0)*f+0.5)*sx,(y0+(y1-y0)*f+0.5)*sy]);}};
        ed(a,b,i,j,i+1,j);ed(b,d2,i+1,j,i+1,j+1);ed(e,d2,i,j+1,i+1,j+1);ed(a,e,i,j,i,j+1);
        if(P.length>=2){iso.moveTo(P[0][0],P[0][1]);iso.lineTo(P[1][0],P[1][1]);}if(P.length===4){iso.moveTo(P[2][0],P[2][1]);iso.lineTo(P[3][0],P[3][1]);}}
      const tmp=prev;prev=cur;cur=tmp;}}
  else{const g=c.createLinearGradient(0,0,0,TH);g.addColorStop(0,'#21497a');g.addColorStop(py(0)/TH,'#1d6aa0');g.addColorStop(1,'#1f4a7c');c.fillStyle=g;c.fillRect(0,0,TW,TH);}
  if(L.wcor&&L.wcor.on){c.save();c.beginPath();c.rect(0,py(5),TW,py(-5)-py(5));c.clip();c.fillStyle='rgba(255,255,255,0.12)';c.fillRect(0,py(5),TW,py(-5)-py(5));
    c.strokeStyle='rgba(255,255,255,0.32)';c.lineWidth=2;c.beginPath();for(let x=-TH;x<TW+TH;x+=14){c.moveTo(x,py(5));c.lineTo(x+(py(-5)-py(5)),py(-5));}c.stroke();c.restore();
    c.strokeStyle='rgba(255,255,255,0.6)';c.setLineDash([6,5]);c.lineWidth=1.4;c.beginPath();for(const la of [5,-5]){c.moveTo(0,py(la));c.lineTo(TW,py(la));}c.stroke();c.setLineDash([]);}
  if(CF.tc&&L.wtc.on)for(const B of BAS){const a=actAt(B,S0.t),rgb=hex3(B.c);
    for(const dx of [0,-360]){c.beginPath();B.poly.forEach((q,i)=>{const x=px(q[0]+dx),y=py(q[1]);if(i)c.lineTo(x,y);else c.moveTo(x,y);});c.closePath();
      c.fillStyle=`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.05+0.42*a).toFixed(3)})`;c.fill();c.setLineDash([9,6]);c.lineWidth=2;c.strokeStyle=`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.45+0.5*a).toFixed(3)})`;c.stroke();c.setLineDash([]);}}
  if(iso){c.strokeStyle='rgba(255,255,255,0.95)';c.lineWidth=2.4;c.stroke(iso);}
  c.drawImage(land,0,0);
  if(CF.mon&&L.wmon.on)for(const M of MONS){const a=actAt(M,S0.t);
    c.beginPath();M.poly.forEach((q,i)=>{const x=px(q[0]),y=py(q[1]);if(i)c.lineTo(x,y);else c.moveTo(x,y);});c.closePath();
    c.fillStyle=`rgba(40,120,255,${(0.06+0.34*a).toFixed(3)})`;c.fill();c.setLineDash([8,5]);c.lineWidth=2;c.strokeStyle=`rgba(120,190,255,${(0.4+0.55*a).toFixed(3)})`;c.stroke();c.setLineDash([]);}
  c.drawImage(grid,0,0);
  baseTex.needsUpdate=true;
}
/* clouds of the month: the rain decides how much of the noise becomes cloud (ITCZ, monsoons, storm tracks) */
function paintClouds(){const d=clImg.data;
  for(let j=0;j<384;j++){const la=LATN-(j+0.5)/384*(LATN-LATS);for(let i=0;i<1024;i++){const lo=-180+(i+0.5)/1024*360,P=samp(RAIN,lo,la);
    const cv=Math.pow(smooth(0.6,11,P),0.75),n=NZ[j*1024+i],a=smooth(1-cv-0.1,1-cv+0.16,n)*(0.35+0.6*smooth(1,9,P)),k=(j*1024+i)*4,w=235+Math.round(18*n);
    d[k]=w;d[k+1]=w;d[k+2]=Math.min(255,w+6);d[k+3]=Math.round(255*clamp(a,0,0.94));}}
  clx.putImageData(clImg,0,0);clTex.needsUpdate=true;}

/* ---------- ribbons on the map (ITCZ) ---------- */
function ribbon(n,col,op,parent){const pos=new Float32Array(n*2*3),idx=[];for(let i=0;i<n-1;i++){const a=2*i;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
  const m=new THREE.Mesh(geoFrom(pos,idx),mBasic(col,op==null?1:op,{side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.frustumCulled=false;parent.add(m);return m;}
function ribbonSet(m,pts,w,y0,dash){const a=m.geometry.attributes.position.array,n=pts.length;
  for(let i=0;i<n;i++){const p0=pts[Math.max(0,i-1)],p1=pts[Math.min(n-1,i+1)];let tx=p1[0]-p0[0],tz=p1[1]-p0[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
    const x=pts[i][0],z=pts[i][1],y=hgt(lonOf(x),latOf(z))+y0,hw=dash&&(i>>1)%2?0:w/2;a.set([x+tz*hw,y,z-tx*hw,x-tz*hw,y,z+tx*hw],i*6);}
  m.geometry.attributes.position.needsUpdate=true;m.geometry.computeBoundingSphere();}
const izPts=Z=>{const P=[];for(let lo=-180;lo<=180.01;lo+=2.5)P.push([wx(lo),wz(izLat(lo,Z))]);return P;};

const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
const DEF_ST=[[0.5,'Januar','January','Südsommer: Die ITCZ liegt weit im Süden, über Südamerika, dem südlichen Afrika und Nordaustralien.','Southern summer: the ITCZ lies far south, over South America, southern Africa and northern Australia.'],
 [3.5,'April','April','Die ITCZ wandert nach Norden, über dem Meer liegt sie knapp nördlich des Äquators.','The ITCZ moves north; over the sea it lies just north of the equator.'],
 [6.5,'Juli','July','Nordsommer: Über Westafrika liegt die ITCZ bei 20° N, über Südasien bei 25° N.','Northern summer: the ITCZ lies at 20° N over West Africa and at 25° N over South Asia.'],
 [9.5,'Oktober','October','Die ITCZ zieht sich nach Süden zurück.','The ITCZ retreats southwards.']];
const STAGES=(CF.stages||DEF_ST).map(q=>st(...q));
const TOPIC=CF.topic||null,ON=Object.assign({wland:true,wcl:true,witcz:true,wsst:false,wjj:false,wwind:false,wdruck:false,wcor:false,wtc:false,wtrk:false,wmon:false},CF.on||{});
const showOf=extra=>Object.keys(ON).filter(k=>ON[k]).concat(['labels'],extra||[]);
const ALLV={
 welt:{t:tt('Weltkarte','World map'),c:[0,0,0.9],o:[0,25*K,10*K],fit:6,box:[-XW,-ZM,XW,ZM]},
 'welt-oben':{t:tt('Karte von oben','Map from above'),c:[0,0,0],o:[0,29*K,0.01],fit:6,box:[-XW,-ZM,XW,ZM]},
 'welt-atl':{t:tt('Atlantik','Atlantic'),c:[wx(-55),0,wz(20)],o:[0,24,9],fit:6,box:box(-100,0,-10,45)},
 'welt-pac':{t:tt('Westpazifik','Western Pacific'),c:[wx(140),0,wz(20)],o:[0,24,9],fit:6,box:box(100,-2,180,45)},
 'welt-ind':{t:tt('Indischer Ozean','Indian Ocean'),c:[wx(72),0,wz(-3)],o:[0,24,9],fit:6,box:box(30,-38,110,30)},
 'welt-aus':{t:tt('Australien','Australia'),c:[wx(135),0,wz(-18)],o:[0,24,9],fit:6,box:box(88,-40,180,0)},
 'welt-asien':{t:tt('Asien','Asia'),c:[wx(95),0,wz(20)],o:[0,22,10],fit:6,box:box(40,-12,150,45)},
 'welt-afrika':{t:tt('Afrika und Atlantik','Africa and Atlantic'),c:[wx(-5),0,wz(5)],o:[0,22,10],fit:6,box:box(-60,-35,55,38)},
 'welt-amerika':{t:tt('Amerika','Americas'),c:[wx(-80),0,wz(3)],o:[0,22,10],fit:6,box:box(-125,-35,-32,40)},
 'welt-3d':{t:tt('Himalaya und Tibet','Himalayas and Tibet'),c:[wx(85),2,wz(28)],o:[-0.5,5,7.5]}};
const VW={};for(const k of (CF.views||Object.keys(ALLV))){const V=Object.assign({},ALLV[k]);V.topic=TOPIC;V.show=showOf((CF.show||{})[k]);if(CF.hide&&CF.hide[k])V.show=V.show.filter(l=>!CF.hide[k].includes(l));VW[k]=V;}

const WELT={id:'welt',sky:['#0d2e5c','#3b74b0','#b9d6ee'],t:tt('Weltkarte','World map'),km:KMU,top:6,fib:[5,8],exr:[0.02,0.12],ex:0.05,exStep:1,v0:CF.v0||'welt',noVol:true,fitB:[XW,ZM],dbg:{wS0:S0},vq:CF.row||CF.views,
 layers:[[tt('Klima','Climate'),[['wsst',tt('Meerestemperatur','Sea surface temperature'),tt('Monatsmittel, weiss die 26,5 °C','Monthly mean, white line 26.5 °C'),TOPIC,'#ff8c42',ON.wsst],
   ['wcl',tt('Wolken und Regen','Cloud and rain'),tt('Aus dem mittleren Niederschlag des Monats','From the mean rainfall of the month'),TOPIC,'#e4e9ee',ON.wcl],
   ['witcz',tt('ITCZ','ITCZ'),tt('Innertropische Konvergenzzone des Monats','Intertropical convergence zone of the month'),TOPIC,'#ff5a36',ON.witcz],
   ['wjj',tt('ITCZ im Januar und Juli','ITCZ in January and July'),tt('Die beiden Extremlagen','The two extreme positions'),TOPIC,'#5ab0ff',ON.wjj],
   ['wwind',tt('Passate, Monsun, Westwinde','Trade winds, monsoon, westerlies'),tt('Bodenwind, schematisch','Surface wind, schematic'),TOPIC,'#ffd23f',ON.wwind],
   ['wdruck',tt('Hochs und Tiefs','Highs and lows'),tt('Subtropenhochs, Hitzetiefs','Subtropical highs, heat lows'),TOPIC,'#7fb0ff',ON.wdruck]]]]
  .concat(CF.tc?[[tt('Tropische Wirbelstürme','Tropical cyclones'),[['wtc',tt('Entstehungsgebiete','Basins'),tt('Hurrikan, Taifun, Zyklon; Farbe nach Saison','Hurricane, typhoon, cyclone; colour by season'),TOPIC,'#ff5a5f',ON.wtc],
   ['wtrk',tt('Typische Zugbahnen','Typical tracks'),tt('Nach Westen, dann polwärts','West, then poleward'),TOPIC,'#ffffff',ON.wtrk],
   ['wcor',tt('±5° um den Äquator','±5° around the equator'),tt('Zu wenig Corioliskraft','Too little Coriolis force'),TOPIC,'#dfe9f2',ON.wcor]]]]:[])
  .concat(CF.mon?[[tt('Monsun','Monsoon'),[['wmon',tt('Monsungebiete','Monsoon regions'),tt('Hell während der Regenzeit','Bright during the rainy season'),TOPIC,'#5ab0ff',ON.wmon]]]]:[])
  .concat([[tt('Grundlage','Basics'),[['wland',tt('Land und Meer','Land and sea'),tt('Relief überhöht, Äquator und Wendekreise','Relief exaggerated, equator and tropics'),TOPIC,'#6f9148',true],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]]),
 views:VW,secs:[],secC:()=>0,shadow:()=>[],
 tl:{t0:0,t1:12,def:CF.t!=null?CF.t:6.5,rate:0.9,lbl:tt('Jahreslauf','Through the year'),lbli:tt('Wähle einen Monat oder spiele die Zeitleiste unten im Modell ab.','Choose a month, or play the timeline at the bottom of the model.'),stages:STAGES,
  apply(t){S0.t=t;S0.sN=0.5+0.5*Math.cos((t-6.7)/12*TAU);S0.Z=izAt(t);if(!G)return;monthFields(t);ribbonSet(izR,izPts(S0.Z),0.1,1.6);labels();},
  cap(t,i){return `<b>${dateT(t)} · ${STAGES[i].h}</b> ${CF.cap?CF.cap(t,actAt,BAS,MONS):''}`;},
  when:t=>{const [d,m]=dayOf(t);return EN?`${d} ${MON[m].slice(0,3)}`:`${d}. ${MON[m].slice(0,3)}`;}},
 build(){
  buildTextures();const gw=L.wland.g;
  /* map: a 1° grid with the relief, the texture of the month on it, a dark base below (pushed back in depth: at 60× the sea and the top of the base would fight) */
  {const geo=new THREE.PlaneGeometry(2*XW,2*ZM,360,135).rotateX(-Math.PI/2),P=geo.attributes.position;
   for(let i=0;i<P.count;i++)P.setY(i,hgt(lonOf(P.getX(i)),latOf(P.getZ(i))));geo.computeVertexNormals();
   const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:baseTex}));gw.add(m);tag(m,TOPIC);G={map:m};
   const b=new THREE.Mesh(new THREE.BoxGeometry(2*XW,6,2*ZM),mBasic('#0c2440',1,{polygonOffset:true,polygonOffsetFactor:4,polygonOffsetUnits:4}));b.position.y=-3.1;gw.add(b);
   /* clouds a little above the ground, on the same grid */
   const g2=geo.clone(),Q=g2.attributes.position;for(let i=0;i<Q.count;i++)Q.setY(i,Q.getY(i)+0.9);g2.computeVertexNormals();
   const c=new THREE.Mesh(g2,new THREE.MeshLambertMaterial({map:clTex,transparent:true,depthWrite:false,opacity:0.96}));c.renderOrder=2;L.wcl.g.add(c);tag(c,TOPIC);}
  /* ITCZ of the month, and dashed in January and July */
  izR=ribbon(145,'#ff5a36',1,L.witcz.g);
  jjR=[ribbon(145,'#5ab0ff',1,L.wjj.g),ribbon(145,'#ffb000',1,L.wjj.g)];ribbonSet(jjR[0],izPts(IZ[0]),0.085,1.2,true);ribbonSet(jjR[1],izPts(IZ[2]),0.085,1.2,true);
  const lab=(k,t,p,l,pri,vf,cls,col)=>{const o=addLabel(t,p,l,TOPIC,pri,cls,col,999);o.vf=vf||null;LB[k]=o;return o;};
  lab('iz','ITCZ',[0,0,0],'witcz',1);lab('iz2','ITCZ',[0,0,0],'witcz',2);
  {const lo=-128,la=izLat(lo,IZ[0]);lab('izj','ITCZ im Januar',[wx(lo),1.5,wz(la)],'wjj',1,null,null,'#5ab0ff');}
  {const lo=-48,la=izLat(lo,IZ[2]);lab('izu','ITCZ im Juli',[wx(lo),1.5,wz(la)],'wjj',1,null,null,'#ffb000');}
  lab('eq','Äquator',[wx(-168),0.5,wz(0)],'wland',2);lab('tn','Wendekreis des Krebses',[wx(-160),0.5,wz(23.44)],'wland',2);lab('ts','Wendekreis des Steinbocks',[wx(-160),0.5,wz(-23.44)],'wland',2);
  for(const [n,lo,la] of [['Afrika',20,3],['Asien',95,47],['Europa',15,52],['Nordamerika',-102,45],['Südamerika',-60,-12],['Australien',134,-26],
    ['Atlantik',-36,-30],['Pazifik',-150,-12],['Indischer Ozean',78,-26]])lab('n'+n,n,[wx(lo),2.5,wz(la)],'wland',3);
  lab('sst','26,5 °C',[0,0,0],'wsst',1,()=>LB.sst.ok);lab('sst2','26,5 °C',[0,0,0],'wsst',2,()=>LB.sst2.ok);
  lab('up','Kalter Auftrieb',[wx(-88),0.5,wz(-12)],'wsst',2);
  /* pressure centres */
  LB.pc=PC.map(q=>{const big=q[0][0]==='H'?'#7fb0ff':'#ff7b6e',o=addLabel(q[0],[0,0,0],'wdruck',TOPIC,2,'big',big,999);o.q=q;o.vf=()=>{const s=S0.sN;return s>=q[3][0]-1e-6&&s<=q[3][1]+1e-6;};return o;});
  /* winds */
  const WCOL=[[1,0.84,0.25],[1,0.52,0.22],[0.62,0.8,1],[0.5,0.9,1]],wv=[0,0,0];
  PW=psys('wwind',1700,L.wwind.g,(p,init)=>{p.lo=rr(-180,180);p.la=rr(-52,58);p.age=init?rr(0,3):0;p.life=rr(2,3.6);},
    (p,dt)=>{p.age+=dt;windAt(p.lo,p.la,wv);const sp=Math.hypot(wv[0],wv[1]);
      if(p.age>p.life||sp<0.6){p.lo=rr(-180,180);p.la=rr(-52,58);p.age=0;p.life=rr(2,3.6);windAt(p.lo,p.la,wv);}
      p.lo+=wv[0]*0.8*dt;p.la+=wv[1]*0.8*dt;if(p.lo>180){p.lo-=360;p.age=0;}if(p.lo<-180){p.lo+=360;p.age=0;}
      const x=wx(p.lo),z=wz(p.la),y=hgt(p.lo,p.la)+2.4;p.x=x;p.y=y;p.z=z;p.tx=x-wv[0]*0.42*SX;p.ty=y;p.tz=z+wv[1]*0.42*SX;
      const C=WCOL[wv[2]];p.r=C[0];p.g=C[1];p.b=C[2];p.a=0.95*smooth(0,0.4,p.age)*smooth(0,0.5,p.life-p.age)*smooth(0.6,3,sp)*S0.pk;});
  lab('wtn','Nordostpassat',[wx(-48),2.5,wz(22)],'wwind',2);lab('wts','Südostpassat',[wx(-20),2.5,wz(-14)],'wwind',2);
  lab('wwn','Westwinde',[wx(-40),2.5,wz(46)],'wwind',2);lab('wws','Westwinde',[wx(60),2.5,wz(-44)],'wwind',2);
  lab('wsw','Südwestmonsun',[wx(66),2.5,wz(12)],'wwind',1,()=>S0.sN>0.55);lab('wne','Nordostmonsun',[wx(86),2.5,wz(14)],'wwind',1,()=>S0.sN<0.35);
  lab('wnw','Nordwestmonsun',[wx(128),2.5,wz(-8)],'wwind',1,()=>S0.sN<0.3);
  lab('wsw2','Südwestmonsun',[wx(-4),2.5,wz(2)],'wwind',2,()=>S0.sN>0.6);lab('wha','Harmattan',[wx(3),2.5,wz(17)],'wwind',1,()=>S0.sN<0.3);
  lab('wwm','Wintermonsun',[wx(124),2.5,wz(28)],'wwind',1,()=>S0.sN<0.3);lab('wsm','Sommermonsun',[wx(113),2.5,wz(24)],'wwind',1,()=>S0.sN>0.6);
  /* places the app marks on the map (an event, not climate): a flat ring above the clouds and a label, shown only while a lesson step points to them */
  for(const [k,t,lo,la,l] of (CF.marks||[])){const y=hgt(lo,la)+1.1,r=new THREE.Mesh(new THREE.RingGeometry(0.07,0.12,32).rotateX(-Math.PI/2),
      mBasic('#ffe08a',1,{side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
    r.position.set(wx(lo),y,wz(la));r.renderOrder=3;r.visible=false;L[l||'wland'].g.add(r);
    const o=lab('m'+k,t,[wx(lo),y+0.6,wz(la)],l||'wland',1,()=>o.hl,null,'#ffe08a');MK.push([r,o]);}
  /* cyclone basins and tracks */
  if(CF.tc){LB.bas=BAS.map(B=>{const o=addLabel(B.n,[wx(B.lab[0]>180?B.lab[0]-360:B.lab[0]),1,wz(B.lab[1])],'wtc',TOPIC,1,null,B.c,999);o.B=B;return o;});
    for(const T of TRK){const C=new THREE.CatmullRomCurve3(T.map(q=>V3(wx(q[0]),0,wz(q[1])))),pts=C.getPoints(T.length*6).map(v=>[v.x,v.z]);
      flatArrow(pts,0.055,'#ffffff',L.wtrk.g,TOPIC,1.3,null,(x,z)=>hgt(lonOf(x),latOf(z)));}
    lab('rk','Rückkrümmung',[wx(-72),1,wz(31)],'wtrk',1);lab('rk2','Rückkrümmung',[wx(131),1,wz(28)],'wtrk',2);
    lab('noA','Keine Wirbelstürme: kühles Meer',[wx(-18),1,wz(-20)],'wtc',1);lab('noP','Keine Wirbelstürme: kühles Meer',[wx(-110),1,wz(-18)],'wtc',2);
    lab('cor','±5°: zu wenig Corioliskraft',[wx(-125),1,wz(0)],'wcor',1);}
  if(CF.mon)LB.mon=MONS.map(M=>{const o=addLabel(M.n,[wx(M.lab[0]),3,wz(M.lab[1])],'wmon',TOPIC,1,null,'#7fc0ff',999);return o;});
  this.tl.apply(TL.t);
 },
 frame(dt,now){
  if(!G||S0.t<0)return;
  for(const [r,o] of MK)r.visible=o.hl;
  /* wind particles fade when the map is small on the screen (whole world on a phone), where they would only be dots */
  {const d=camera.position.distanceTo(controls.target),h=renderer.domElement.clientHeight||1;S0.ppu=h/(2*d*Math.tan(camera.fov*Math.PI/360));S0.pk=0.35+0.65*smooth(9,24,S0.ppu);}
  const sig=[S0.t,L.wsst.on,L.wtc&&L.wtc.on,L.wcor&&L.wcor.on,L.wmon&&L.wmon.on].join();
  if(sig!==lastSt&&(!TL.play||now-lastPT>220)){paintBase();lastSt=sig;lastPT=now;}
  if(L.wcl.on&&S0.t!==lastC&&(!TL.play||now-lastCT>260)){paintClouds();lastC=S0.t;lastCT=now;}
 }};
/* labels that move with the month */
function labels(){
  {const lo=-30,la=izLat(lo,S0.Z);LB.iz.p.set(wx(lo),1.6,wz(la));const l2=88,b2=izLat(l2,S0.Z);LB.iz2.p.set(wx(l2),hgt(l2,b2)+1.6,wz(b2));}
  /* 26.5 °C: where the isotherm crosses 40° W and 150° W (searching from the equator poleward on the summer side) */
  for(const [o,lo] of [[LB.sst,-40],[LB.sst2,-150]]){o.ok=false;const sgn=S0.sN>=0.5?1:-1;for(let la=0;Math.abs(la)<40;la+=sgn*0.5){if(samp(SST,lo,la)<26.5){o.p.set(wx(lo),0.5,wz(la));o.ok=landF(lo,la)<0.5;break;}}}
  for(const o of LB.pc){const q=o.q,f=smooth(0,1,S0.sN);o.p.set(wx(lerp(q[1][0],q[2][0],f)),hgt(lerp(q[1][0],q[2][0],f),lerp(q[1][1],q[2][1],f))+1.5,wz(lerp(q[1][1],q[2][1],f)));}
}
regScene(WELT);
}
