/* ---------- Arctic map: sea ice, cold-air outbreaks and polar lows through the year (scene 'ark' of the polar low app) ---------- */
/* Polar stereographic map of the northern hemisphere from the pole to about 55° N, in the corners to 35° N (data in 57-arktisdaten.js,
   written by gemeinsam/wetter/daten/arktis.py): true to scale at 70° N, the meridian 20° E points down (+z), 1 unit = 350 km,
   heights in km, exaggerated with EX. Sea ice: share of the years 1991–2020 with at least 15 % ice in the month (NOAA/NSIDC CDR
   G02202 v4); 0.5 is the median ice edge. Sea surface temperature: NOAA OISST v2.1, monthly means 1991–2018. Regions and seasons
   of polar lows after Stoll et al. (2022, Weather and Climate Dynamics 3, 483–504) and Noer et al. (2011); the cold-air outbreaks,
   the typical tracks, the currents and the cloud pattern are schematic. Time t: months since 1 January (0.5 = mid-January). */
{
Object.assign(LBL_EN,{'Nordpol':'North Pole','Grönland':'Greenland','Island':'Iceland','Spitzbergen':'Svalbard','Nowaja Semlja':'Novaya Zemlya',
 'Skandinavien':'Scandinavia','Sibirien':'Siberia','Alaska':'Alaska','Kanada':'Canada','Japan':'Japan','Kamtschatka':'Kamchatka',
 'Arktischer Ozean':'Arctic Ocean','Nordatlantik':'North Atlantic','Nordpazifik':'North Pacific','Polarkreis':'Arctic Circle',
 'Mittlere Eiskante':'Median ice edge','Nordmeer und Barentssee':'Nordic Seas and Barents Sea','Irmingersee':'Irminger Sea','Labradorsee':'Labrador Sea',
 'Golf von Alaska':'Gulf of Alaska','Beringmeer':'Bering Sea','Ochotskisches Meer':'Sea of Okhotsk','Japanisches Meer':'Sea of Japan',
 'Wintermonsun':'Winter monsoon','Typische Zugbahn':'Typical track','Nordatlantikstrom':'North Atlantic Current','Norwegenstrom (warm)':'Norwegian Atlantic Current (warm)',
 'Westspitzbergenstrom':'West Spitsbergen Current','Ostgrönlandstrom (kalt)':'East Greenland Current (cold)','Labradorstrom (kalt)':'Labrador Current (cold)',
 'Kuroshio (warm)':'Kuroshio (warm)','Oyashio (kalt)':'Oyashio (cold)','Eisfrei: Atlantikwasser':'Ice-free: Atlantic water','Modell Barentssee':'Barents Sea model',
 'Petropawlowsk · UHPP':'Petropavlovsk · UHPP'});
const AK=ARK.km,DEG=Math.PI/180,RK=2*ARK.R*ARK.k0,TAU=6.2832,TP='polartiefwelt';
/* projection: [lon, lat] to [x, z] and back */
const prj=(lo,la)=>{const r=RK*Math.tan((90-la)*DEG/2),t=(lo-ARK.lond)*DEG;return [(r*Math.sin(t)-ARK.x0)/AK,r*Math.cos(t)/AK];};
const unprj=(x,z)=>{const xk=x*AK+ARK.x0,zk=z*AK,lo=ARK.lond+Math.atan2(xk,zk)/DEG;return [((lo+180)%360+360)%360-180,90-2*Math.atan(Math.hypot(xk,zk)/RK)/DEG];};
const MON=EN?['January','February','March','April','May','June','July','August','September','October','November','December']
  :['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const MD=[31,28,31,30,31,30,31,31,30,31,30,31];
const dayOf=t=>{const m=Math.min(11,Math.floor(t)),d=Math.min(MD[m],1+Math.floor((t-m)*MD[m]));return [d,m];};
const dateT=t=>{const [d,m]=dayOf(t);return EN?`${d} ${MON[m]}`:`${d}. ${MON[m]}`;};
/* a value per month (mid-month), at time t, the year wrapping round */
const monV=(A,t)=>{const m=t-0.5,i=((Math.floor(m)%12)+12)%12,f=m-Math.floor(m);return A[i]*(1-f)+A[(i+1)%12]*f;};

/* ---------- data: varints in the alphabet of land.js, run lengths, base64 ---------- */
const A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',AI={};for(let i=0;i<64;i++)AI[A64[i]]=i;
const vints=s=>{const o=[];let v=0,k=0;for(let p=0;p<s.length;p++){const b=AI[s[p]];v+=(b&31)*Math.pow(2,k);k+=5;if(!(b&32)){o.push(v);v=0;k=0;}}return o;};
const unrle=(s,n)=>{const a=new Uint8Array(n),q=vints(s);let p=0;for(let i=0;i+1<q.length;i+=2){a.fill(q[i],p,p+q[i+1]);p+=q[i+1];}return a;};
const NXS=ARK.nxs,NZS=ARK.nzs,NXI=ARK.nxi,NZI=ARK.nzi;
const SST=new Float32Array(NXS*NZS),ICEM=new Float32Array(NXI*NZI),ICEL=new Uint8Array(NXI*NZI);
let SEAB=null,ICE=null,REL=null;
const decode=()=>{if(SEAB)return;const b=atob(ARK.sea);SEAB=new Uint8Array(b.length);for(let i=0;i<b.length;i++)SEAB[i]=b.charCodeAt(i);
  ICE=ARK.ice.map(s=>unrle(s,NXI*NZI));REL=unrle(ARK.relief,NXI*NZI);};
/* bilinear value of a grid of nx × nz cells over the map (cell centres) */
const bil=(F,nx,nz,x,z)=>{const fx=clamp((x+XW)/(2*XW)*nx-0.5,0,nx-1.001),fz=clamp((z+ZW)/(2*ZW)*nz-0.5,0,nz-1.001),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,o=j*nx+i;
  return (F[o]*(1-u)+F[o+1]*u)*(1-v)+(F[o+nx]*(1-u)+F[o+nx+1]*u)*v;};
const sstAt=(x,z)=>bil(SST,NXS,NZS,x,z),iceAt=(x,z)=>bil(ICEM,NXI,NZI,x,z);
/* land fraction on a 0.05-unit raster from the coast rings, relief (km) */
const LMW=672,LMH=448,LM=new Float32Array(LMW*LMH);
const landF=(x,z)=>bil(LM,LMW,LMH,x,z);
const hgt=(x,z)=>REL?bil(REL,NXI,NZI,x,z)*0.02*smooth(0.3,0.75,landF(x,z)):0;
const RINGS=[];{const q=vints(ARK.coast),unz=v=>v&1?-((v+1)/2):v/2;let p=0,x=0,z=0;
  while(p<q.length){const n=q[p++],r=[];for(let i=0;i<n;i++){x+=unz(q[p++]);z+=unz(q[p++]);r.push([x/100,z/100]);}RINGS.push(r);}}
/* sea temperature and sea ice of the moment, between the mid-month values; the ice is carried a few cells onto the land, so that
   the ice edge does not follow every coast (the land covers it) */
const month=t=>{const a=t/12*TAU,c1=Math.cos(a),s1=Math.sin(a),c2=Math.cos(2*a),s2=Math.sin(2*a);
  for(let i=0;i<NXS*NZS;i++){const o=i*5;SST[i]=SEAB[o]*0.15-2+((SEAB[o+1]-128)*c1+(SEAB[o+2]-128)*s1+(SEAB[o+3]-128)*c2+(SEAB[o+4]-128)*s2)*0.08;}
  const m=t-0.5,i0=((Math.floor(m)%12)+12)%12,i1=(i0+1)%12,f=m-Math.floor(m),A=ICE[i0],B=ICE[i1];
  for(let i=0;i<NXI*NZI;i++)ICEM[i]=(A[i]*(1-f)+B[i]*f)/15;
  for(let n=0;n<3;n++)for(let j=0;j<NZI;j++)for(let i=0;i<NXI;i++){const o=j*NXI+i;if(!ICEL[o])continue;let v=ICEM[o];
    if(i>0)v=Math.max(v,ICEM[o-1]);if(i<NXI-1)v=Math.max(v,ICEM[o+1]);if(j>0)v=Math.max(v,ICEM[o-NXI]);if(j<NZI-1)v=Math.max(v,ICEM[o+NXI]);ICEM[o]=v;}};

/* ---------- polar low regions: outline, relative activity per month (1 = peak of the region), weight (density of polar lows) ---------- */
/* Stoll et al. 2022 (1979–2020): the Nordic Seas have the most polar lows and the longest season with a plateau from December to March;
   Irminger Sea next, then the western Bering Sea; Sea of Okhotsk, Labrador Sea, Gulf of Alaska and Sea of Japan fewer.
   Peak in January in the North Atlantic and the Sea of Japan, in December in the other North Pacific regions. */
const REG=[
 {n:'Nordmeer und Barentssee',w:1,lab:[13,72.6],act:[1,0.95,0.95,0.45,0.12,0,0,0,0.05,0.3,0.7,0.95],
  poly:[[-8,63],[-12,67.5],[-9,71.5],[-4,75],[2,78.5],[12,79.5],[25,78.5],[40,77.5],[55,76],[58,72],[52,69.5],[42,69],[33,70.3],[25,71.2],[18,70.3],[13,68.3],[10,65],[5,62.5],[-2,62]],
  pl:[[6,70.3],[33,73.2]]},
 {n:'Irmingersee',w:0.75,lab:[-33,61.4],act:[1,0.85,0.6,0.2,0.03,0,0,0,0,0.15,0.5,0.85],
  poly:[[-44,59],[-40,62.5],[-34,66],[-27,68],[-22,66],[-24,63],[-30,59.5],[-37,57.5]],pl:[[-32,63]]},
 {n:'Labradorsee',w:0.4,lab:[-54,58.2],act:[1,0.85,0.45,0.1,0,0,0,0,0,0.05,0.35,0.8],
  poly:[[-62,55],[-61,59.5],[-57,63.5],[-52,65],[-48,62],[-47,57.5],[-51,53],[-57,52]],pl:[[-54,60]]},
 {n:'Golf von Alaska',w:0.4,lab:[-146,55.6],act:[0.85,0.7,0.45,0.15,0,0,0,0,0,0.15,0.6,1],
  poly:[[-160,55.5],[-152,59.5],[-143,60],[-136,58],[-133,54.5],[-141,52.5],[-152,52.5],[-158,54]],pl:[[-147,56.8]]},
 {n:'Beringmeer',w:0.5,lab:[-178,58.8],act:[0.9,0.75,0.4,0.1,0,0,0,0,0,0.05,0.45,1],
  poly:[[165,57],[174,62],[-177,63],[-169,61],[-165,57.5],[-168,55],[-177,53],[170,54.5]],pl:[[-177,56.5]]},
 {n:'Ochotskisches Meer',w:0.4,lab:[148,55.6],act:[0.9,0.7,0.3,0.05,0,0,0,0,0,0,0.35,1],
  poly:[[137,54],[140,58],[146,59.5],[153,59.5],[156,57],[155,52],[151,48],[146,46],[142,47.5]],pl:[[150.5,52]]},
 {n:'Japanisches Meer',w:0.4,lab:[134.5,40.6],act:[1,0.8,0.3,0.05,0,0,0,0,0,0,0.3,0.8],
  poly:[[129,37.5],[130.5,42],[135,44.5],[139.5,46.5],[141,44.5],[139.5,41],[137,37.5],[132,35.5]],pl:[[135.5,40.2]]}];
const regA=(R,t)=>monV(R.act,t)*R.w;
/* polar low activity in the northern hemisphere per month: activity days, summed over all polar lows (after Stoll et al. 2022) */
const NHD=[39,32,23,7,1,0,0,0,1,7,21,37];
/* cold-air outbreaks [region, points lon/lat], typical tracks [region, points] (schematic) */
const CAO=[[0,[[-2,79.5],[0,75.5],[4,71.5]]],[0,[[35,78.5],[32,75.5],[28,72.5]]],[0,[[56,77],[51,74],[46,71.2]]],[1,[[-24,70.5],[-29,66.5],[-33,63]]],
  [2,[[-64,63.5],[-59,60.2],[-54.5,57]]],[3,[[-151,62.5],[-149,59.5],[-147,57]]],[4,[[-172,66],[-174,62.5],[-176,58.5]]],[5,[[137.5,60.5],[143,56.5],[148.5,53.5]]],
  [6,[[127,46],[131,42.5],[135,39.5]]]];
const TRK=[[0,[[16,75.2],[15.6,72.6],[16.3,70]]],[0,[[2.5,71.3],[7.5,68.6],[11.5,66.6]]],[0,[[37.5,74.3],[38.6,71.8],[39.5,69.7]]],[1,[[-29,65.6],[-32,62.6],[-36,60.2]]],
  [2,[[-58,61.6],[-54,58.6],[-50,56.2]]],[3,[[-151,57.6],[-145,56.6],[-137.5,56.9]]],[4,[[-177.5,61],[-176.5,58.5],[-174.5,55.8]]],[5,[[146,57],[149,54.5],[152,52.2]]],
  [6,[[132.8,43.6],[135.4,41],[137.6,38.6]]]];
/* ocean currents [warm?, points] */
const CUR=[[1,[[-45,45.5],[-35,49],[-24,53.5],[-14,58],[-5,61.5],[4,64.5],[11,67.5],[15,70.3]]],[1,[[15.5,70.8],[22,71.9],[30,72.4],[38.5,72.6]]],
  [1,[[12.5,72],[12,75],[10,77.5],[8.5,79.6]]],[0,[[-5,80.6],[-12,76.2],[-18,72.2],[-24,68.6],[-31,65.6],[-38,62.6],[-43,60]]],
  [0,[[-62,66],[-60,62],[-57,57.5],[-53,53.2],[-49.5,49]]],[1,[[131,30.5],[136,33],[141,35.5],[147.5,37.2]]],[0,[[163,56],[158,51],[152,46.2],[146.5,42.6]]]];

/* ---------- textures ---------- */
const TW=2048,TH=1366,CW=1536,CH=1024,px=x=>(x+XW)/(2*XW)*TW,pz=z=>(z+ZW)/(2*ZW)*TH,PPU=TW/(2*XW);
const S0={t:-1,aN:0,strP:null,celP:null};
let G=null,base=null,bctx,baseTex,land,grid,sstC,sstX,sstI,iceC,iceX,iceI,cl,clx,clTex,SPR=null,lastSt='',lastPT=0,lastC='',lastCT=0;
const LB={},ARW=[],TRW=[];
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const hex3=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
/* rings of the coast on a canvas of w × h; a straight stretch along 180° (where Natural Earth cuts Chukotka) is not drawn as coast */
const ringPath=(c,w,h,stroke)=>{const cut=(a,b)=>Math.abs(unprj(a[0],a[1])[0])>179.7&&Math.abs(unprj(b[0],b[1])[0])>179.7;
  c.beginPath();for(const r of RINGS){const n=r.length;for(let i=0;i<=(stroke?n:n-1);i++){const q=r[i%n],X=(q[0]+XW)/(2*XW)*w,Y=(q[1]+ZW)/(2*ZW)*h;
    if(!i||(stroke&&cut(r[i-1],q)))c.moveTo(X,Y);else c.lineTo(X,Y);}if(!stroke)c.closePath();}};
const SSTC=[[-1.8,'#1d2f5f'],[0,'#23477f'],[3,'#2a5f9c'],[6,'#3079b0'],[9,'#3b94be'],[12,'#56acc4'],[15,'#7dc1bd'],[18,'#acd3a8'],[21,'#dcd88f'],[24,'#f3c070'],[27,'#f29a55']].map(([t,c])=>[t,hex3(c)]);
const sstRGB=(T,o)=>{if(T<=SSTC[0][0]){const e=SSTC[0][1];o[0]=e[0];o[1]=e[1];o[2]=e[2];return o;}
  for(let i=1;i<SSTC.length;i++)if(T<=SSTC[i][0]){const a=SSTC[i-1],b=SSTC[i],f=(T-a[0])/(b[0]-a[0]);for(let k=0;k<3;k++)o[k]=a[1][k]+(b[1][k]-a[1][k])*f;return o;}
  const e=SSTC[SSTC.length-1][1];o[0]=e[0];o[1]=e[1];o[2]=e[2];return o;};
/* land: forest in the south, tundra in the north, rock in the mountains, ice on Greenland, the ice caps of Iceland and the Arctic islands */
const LCOL={tmp:hex3('#6f8452'),bor:hex3('#55704a'),tun:hex3('#87866c'),rock:hex3('#8f8678'),ice:hex3('#eef4f8')};
const landRGB=(lo,la,h,o)=>{const f1=smooth(52,60,la),f2=smooth(64,71,la);for(let k=0;k<3;k++){let v=LCOL.tmp[k]+(LCOL.bor[k]-LCOL.tmp[k])*f1;v+=(LCOL.tun[k]-v)*f2;v+=(LCOL.rock[k]-v)*smooth(0.9,2.2,h)*0.8;o[k]=v;}
  const gl=lo>-74&&lo<-10&&la>59.5,is=lo>-25&&lo<-13&&la>63&&la<67;
  const ic=Math.max(gl?smooth(0.8,1.5,h):0,is?smooth(0.8,1.3,h)*0.9:0,la>76?smooth(0.25,0.7,h):0,la>79.5?0.65:0,smooth(4.2,5.2,h)*0.45);if(ic>0)for(let k=0;k<3;k++)o[k]+=(LCOL.ice[k]-o[k])*ic;return o;};
const buildTextures=()=>{
  decode();
  /* land fraction raster from the coast rings, cells of the ice grid that lie on land */
  {const c=canvas(LMW,LMH),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,LMW,LMH);x.fillStyle='#fff';ringPath(x,LMW,LMH);x.fill('evenodd');
   const d=x.getImageData(0,0,LMW,LMH).data;for(let i=0;i<LMW*LMH;i++)LM[i]=d[i*4]/255;
   for(let j=0;j<NZI;j++)for(let i=0;i<NXI;i++)ICEL[j*NXI+i]=landF(-XW+(i+0.5)*2*XW/NXI,-ZW+(j+0.5)*2*ZW/NZI)>0.5?1:0;}
  /* land colours, cut out along the coast, coastline on top */
  {const s=canvas(LMW,LMH),x=s.getContext('2d'),im=x.createImageData(LMW,LMH),d=im.data,o=[0,0,0];
   for(let j=0;j<LMH;j++)for(let i=0;i<LMW;i++){const X=-XW+(i+0.5)*2*XW/LMW,Z=-ZW+(j+0.5)*2*ZW/LMH,ll=unprj(X,Z);landRGB(ll[0],ll[1],bil(REL,NXI,NZI,X,Z)*0.02,o);
     const k=(j*LMW+i)*4;d[k]=o[0];d[k+1]=o[1];d[k+2]=o[2];d[k+3]=255;}
   x.putImageData(im,0,0);
   land=canvas(TW,TH);const c=land.getContext('2d');c.imageSmoothingEnabled=true;c.drawImage(s,0,0,TW,TH);
   c.globalCompositeOperation='destination-in';c.fillStyle='#000';ringPath(c,TW,TH);c.fill('evenodd');c.globalCompositeOperation='source-over';
   c.strokeStyle='rgba(26,36,30,0.9)';c.lineWidth=1.3;ringPath(c,TW,TH,true);c.stroke();}
  /* graticule: parallels every 10° from 40° N, meridians every 30°, the Arctic Circle dashed; the pole */
  {grid=canvas(TW,TH);const c=grid.getContext('2d'),P=prj(0,90),cx=px(P[0]),cy=pz(P[1]),rad=la=>RK*Math.tan((90-la)*DEG/2)/AK*PPU;
   c.strokeStyle='rgba(255,255,255,0.2)';c.lineWidth=1.2;c.beginPath();for(const la of [40,50,60,70,80]){c.moveTo(cx+rad(la),cy);c.arc(cx,cy,rad(la),0,TAU);}
   for(let lo=-180;lo<180;lo+=30){const q=prj(lo,35);c.moveTo(cx,cy);c.lineTo(px(q[0]),pz(q[1]));}c.stroke();
   c.setLineDash([12,9]);c.strokeStyle='rgba(255,230,160,0.62)';c.lineWidth=1.8;c.beginPath();c.arc(cx,cy,rad(66.56),0,TAU);c.stroke();c.setLineDash([]);
   c.fillStyle='rgba(255,255,255,0.85)';c.beginPath();c.arc(cx,cy,4,0,TAU);c.fill();}
  base=canvas(TW,TH);bctx=base.getContext('2d');baseTex=new THREE.CanvasTexture(base);baseTex.minFilter=THREE.LinearFilter;baseTex.generateMipmaps=false;baseTex.anisotropy=4;
  sstC=canvas(336,224);sstX=sstC.getContext('2d');sstI=sstX.createImageData(336,224);
  iceC=canvas(336,224);iceX=iceC.getContext('2d');iceI=iceX.createImageData(336,224);
  cl=canvas(CW,CH);clx=cl.getContext('2d');clTex=new THREE.CanvasTexture(cl);clTex.minFilter=THREE.LinearFilter;clTex.generateMipmaps=false;
  /* a soft puff for the clouds */
  SPR=canvas(64,64);{const c=SPR.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.45,'rgba(255,255,255,0.75)');
   g.addColorStop(0.8,'rgba(255,255,255,0.18)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);}
};
/* outline of the Barents Sea model (scene 'pol': sinusoidal projection round 19.5° E 72.4° N, 32 km per unit) on the map */
const polBox=()=>{const out=[],ll=(x,z)=>{const la=72.4-z*32/111.5;return prj(19.5+x*32/(111.32*Math.cos(la*DEG)),la);};
  for(let i=0;i<=40;i++)out.push(ll(-XW+2*XW*i/40,-ZW));for(let i=1;i<=24;i++)out.push(ll(XW,-ZW+2*ZW*i/24));
  for(let i=1;i<=40;i++)out.push(ll(XW-2*XW*i/40,ZW));for(let i=1;i<24;i++)out.push(ll(-XW,ZW-2*ZW*i/24));return out;};
const polyPath=(c,P)=>{c.beginPath();P.forEach((q,i)=>{const p=prj(q[0],q[1]),X=px(p[0]),Y=pz(p[1]);if(i)c.lineTo(X,Y);else c.moveTo(X,Y);});c.closePath();};
/* the map of the month: sea (temperature or plain), polar low regions, sea ice with the median edge, land, grid, model area */
const paintBase=()=>{
  const c=bctx,o=[0,0,0];
  if(L.aksst.on){const d=sstI.data;for(let j=0;j<224;j++)for(let i=0;i<336;i++){sstRGB(sstAt(-XW+(i+0.5)*0.1,-ZW+(j+0.5)*0.1),o);const k=(j*336+i)*4;d[k]=o[0];d[k+1]=o[1];d[k+2]=o[2];d[k+3]=255;}
    sstX.putImageData(sstI,0,0);c.imageSmoothingEnabled=true;c.drawImage(sstC,0,0,TW,TH);}
  else{const g=c.createRadialGradient(px(prj(0,90)[0]),pz(0),50,px(prj(0,90)[0]),pz(0),TW*0.7);g.addColorStop(0,'#1d3f6c');g.addColorStop(1,'#1f5688');c.fillStyle=g;c.fillRect(0,0,TW,TH);}
  if(L.akpl.on)for(const R of REG){const a=regA(R,S0.t);polyPath(c,R.poly);
    c.fillStyle=`rgba(255,95,160,${(0.05+0.5*a).toFixed(3)})`;c.fill();c.setLineDash([10,7]);c.lineWidth=2.2;c.strokeStyle=`rgba(255,140,190,${(0.35+0.6*Math.min(1,a*1.4)).toFixed(3)})`;c.stroke();c.setLineDash([]);}
  if(L.akeis.on){const d=iceI.data,V=new Float32Array(336*224);
    for(let j=0;j<224;j++)for(let i=0;i<336;i++){const f=iceAt(-XW+(i+0.5)*0.1,-ZW+(j+0.5)*0.1),k=(j*336+i)*4;V[j*336+i]=f;
      d[k]=236;d[k+1]=246;d[k+2]=252;d[k+3]=Math.round(255*(0.3*smooth(0.04,0.5,f)+0.64*smooth(0.42,0.62,f)));}
    iceX.putImageData(iceI,0,0);c.imageSmoothingEnabled=true;c.drawImage(iceC,0,0,TW,TH);
    /* median ice edge: marching squares at 0.5, not along the land */
    const P=new Path2D(),sx=TW/336,sy=TH/224;
    for(let j=0;j<223;j++)for(let i=0;i<335;i++){const a=V[j*336+i]-0.5,b=V[j*336+i+1]-0.5,e=V[(j+1)*336+i]-0.5,f=V[(j+1)*336+i+1]-0.5,ci=(a>0?8:0)|(b>0?4:0)|(f>0?2:0)|(e>0?1:0);
      if(!ci||ci===15)continue;if(landF(-XW+(i+1)*0.1,-ZW+(j+1)*0.1)>0.45)continue;
      const Q=[],ed=(p,q,x0,y0,x1,y1)=>{if((p>0)!==(q>0)){const u=p/(p-q);Q.push([(x0+(x1-x0)*u+0.5)*sx,(y0+(y1-y0)*u+0.5)*sy]);}};
      ed(a,b,i,j,i+1,j);ed(b,f,i+1,j,i+1,j+1);ed(e,f,i,j+1,i+1,j+1);ed(a,e,i,j,i,j+1);
      if(Q.length>=2){P.moveTo(Q[0][0],Q[0][1]);P.lineTo(Q[1][0],Q[1][1]);}if(Q.length===4){P.moveTo(Q[2][0],Q[2][1]);P.lineTo(Q[3][0],Q[3][1]);}}
    c.strokeStyle='rgba(150,225,255,0.95)';c.lineWidth=2.6;c.stroke(P);}
  c.drawImage(land,0,0);c.drawImage(grid,0,0);
  if(L.akmod.on){const B=polBox();c.beginPath();B.forEach((q,i)=>{if(i)c.lineTo(px(q[0]),pz(q[1]));else c.moveTo(px(q[0]),pz(q[1]));});c.closePath();
    c.fillStyle='rgba(255,224,138,0.08)';c.fill();c.setLineDash([9,6]);c.lineWidth=2.6;c.strokeStyle='rgba(255,224,138,0.95)';c.stroke();c.setLineDash([]);}
  baseTex.needsUpdate=true;
};
/* the cloud pattern of the month: cloud streets and open cells in the cold-air outbreaks, polar lows in the active regions */
const cu=x=>(x+XW)/(2*XW)*CW,cv=z=>(z+ZW)/(2*ZW)*CH,CPU=CW/(2*XW);
const puff=(x,z,r,a)=>{if(a<0.01)return;clx.globalAlpha=Math.min(1,a);const R=r*CPU;clx.drawImage(SPR,cu(x)-R,cv(z)-R,2*R,2*R);};
const openW=(x,z)=>Math.abs(x)<XW-0.1&&Math.abs(z)<ZW-0.1&&iceAt(x,z)<0.35&&landF(x,z)<0.35;
const paintClouds=()=>{
  const c=clx;c.globalAlpha=1;c.clearRect(0,0,CW,CH);seed=7919;S0.strP=S0.celP=null;
  CAO.forEach(([ri,P],ci)=>{const a=smooth(0.08,0.55,regA(REG[ri],S0.t));if(a<0.02)return;
    const p0=prj(P[0][0],P[0][1]),p2=prj(P[2][0],P[2][1]);let dx=p2[0]-p0[0],dz=p2[1]-p0[1];const len=Math.hypot(dx,dz);dx/=len;dz/=len;
    const nx=-dz,nz=dx,Lb=len*1.5,W=ri===0?0.95:0.7,Ls=Lb*0.45;
    /* cloud streets: lines along the wind from the ice edge or the coast, sea smoke right at the edge */
    for(let n=-W;n<=W+1e-6;n+=0.15){let s0=-1,ok=false;const wob=rnd()*TAU;
      for(let s=0;s<Lb;s+=0.045){const x=p0[0]+dx*s+nx*(n+0.03*Math.sin(s*3+wob)),z=p0[1]+dz*s+nz*(n+0.03*Math.sin(s*3+wob));
        if(!openW(x,z)){if(ok&&landF(x,z)>0.35)break;continue;}
        if(s0<0)s0=s;ok=true;const f=s-s0,edge=1-smooth(W*0.7,W,Math.abs(n));
        if(f<0.12)puff(x,z,0.05,0.22*a*edge);
        else if(f<Ls){puff(x,z,0.03+0.025*f/Ls,a*edge*(0.45+0.4*rnd())*(1-smooth(Ls*0.75,Ls,f)));
          if(ci===1&&!S0.strP&&f>Ls*0.4&&Math.abs(n)<0.2)S0.strP=[x,z];}}}
    /* open cells farther downwind: rings of shower clouds round clear centres */
    for(let s=Ls*0.8;s<Lb;s+=0.2)for(let n=-W;n<=W;n+=0.2){const j=Math.round(s/0.2)&1,sx=s+rr(-0.04,0.04),nn=n+(j?0.1:0)+rr(-0.04,0.04);
      const x=p0[0]+dx*sx+nx*nn,z=p0[1]+dz*sx+nz*nn;if(!openW(x,z))continue;
      const k=a*(1-smooth(Lb*0.82,Lb,s))*(1-smooth(W*0.75,W,Math.abs(nn)))*smooth(Ls*0.8,Ls*1.1,s);if(k<0.03)continue;
      if(ci===1&&!S0.celP&&s>Ls*1.3&&Math.abs(nn)<0.25)S0.celP=[x,z];
      for(let q=0;q<9;q++){const an=q/9*TAU+rnd()*0.4,r=0.075+0.015*rnd();puff(x+Math.cos(an)*r,z+Math.sin(an)*r,0.035,k*(0.5+0.35*rnd()));}}});
  /* polar lows: a clear eye, a ring of showers and spiral bands turning inwards anticlockwise */
  REG.forEach(R=>{const ar=regA(R,S0.t);for(const q of R.pl){const p=prj(q[0],q[1]),a=smooth(0.15,0.55,ar)*(1-smooth(0.3,0.7,iceAt(p[0],p[1])));if(a<0.03)continue;
    const Rm=0.55,rot=rnd()*TAU;
    for(let k=0;k<14;k++){const an=k/14*TAU;puff(p[0]+Math.cos(an)*0.085,p[1]+Math.sin(an)*0.085,0.04,0.95*a);}
    for(let arm=0;arm<3;arm++){const th0=rot+arm*TAU/3;for(let r=0.11;r<Rm*(arm===2?0.7:1);r+=0.016){const th=th0+2.3*Math.log(r/0.11),x=p[0]+Math.cos(th)*r,z=p[1]+Math.sin(th)*r;
      if(landF(x,z)>0.6)continue;puff(x,z,0.035+0.03*(1-r/Rm),a*(0.95-0.6*r/Rm));}}}});
  c.globalAlpha=1;clTex.needsUpdate=true;
};

/* ---------- arrows, labels, airports ---------- */
const lonlatPts=(P,n)=>{const C=new THREE.CatmullRomCurve3(P.map(q=>{const p=prj(q[0],q[1]);return V3(p[0],0,p[1]);}));return C.getPoints(n).map(v=>[v.x,v.z]);};
const arrowGroup=(P,w,col,parent,topic,y)=>{const g=new THREE.Group();parent.add(g);flatArrow(lonlatPts(P,24),w,col,g,topic,y,null,hgt);
  g.children.forEach(m=>{m.material.transparent=true;m.material.depthWrite=false;});return g;};
const fade=(g,a)=>{g.visible=a>0.02;g.children.forEach(m=>{m.material.opacity=a;});};
const arrowsUp=()=>{for(const [g,ri] of ARW)fade(g,0.95*smooth(0.05,0.45,regA(REG[ri],S0.t)));for(const [g,ri] of TRW)fade(g,0.95*smooth(0.05,0.45,regA(REG[ri],S0.t)));};
const labelsUp=()=>{
  S0.aN=regA(REG[0],S0.t);
  /* median ice edge in the northern Barents Sea along 55° E (right of the region label), else along 35° E or 0° */
  {let p=null;for(const lo of [55,52,35,0,-150]){for(let la=88;la>55;la-=0.25){const q=prj(lo,la);if(iceAt(q[0],q[1])<0.5){if(landF(q[0],q[1])<0.4&&la<86)p=q;break;}}if(p)break;}
   LB.edge.ok=!!p;if(p)LB.edge.p.set(p[0],1.2,p[1]);}
  if(S0.strP)LB.str.p.set(S0.strP[0],2,S0.strP[1]);if(S0.celP)LB.cel.p.set(S0.celP[0],2,S0.celP[1]);
};

const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
const STAGES=[
 st(0.5,'Höhepunkt','Peak','Höhepunkt der Saison: Über Eis und Schnee ist die Luft am kältesten. Das Atlantikwasser hält das Europäische Nordmeer bis über 75° N eisfrei und +2 bis +8 °C warm. Kaltluftausbrüche vom Eis und von den kalten Küsten treffen auf das offene Meer, in ihnen entstehen die meisten Polartiefe.',
  'Peak of the season: over ice and snow the air is at its coldest. Atlantic water keeps the Norwegian Sea free of ice beyond 75° N and +2 to +8 °C warm. Cold-air outbreaks from the ice and the cold coasts meet the open sea, and most polar lows form in them.'),
 st(1.5,'Hochsaison','Peak season','Noch Hochsaison. Im Europäischen Nordmeer und in der Barentssee bleibt die Saison von Dezember bis März fast gleich stark, länger als in jedem anderen Gebiet.',
  'Still peak season. In the Nordic Seas and the Barents Sea the season stays almost equally strong from December to March, longer than in any other region.'),
 st(2.5,'Meereis am grössten','Sea ice at its largest','Das Meereis erreicht seine grösste Ausdehnung, im Mittel 1991–2020 rund 15 Mio. km². Im Nordmeer und in der Barentssee gibt es noch viele Polartiefe, im Pazifik werden sie seltener.',
  'The sea ice reaches its largest extent, about 15 million km² on average in 1991–2020. The Nordic Seas and the Barents Sea still have many polar lows; in the Pacific they become rarer.'),
 st(3.5,'Saisonende','End of the season','Die Saison geht zu Ende: Über dem Eis wird die Luft wärmer, die Kaltluftausbrüche werden schwächer. Das Meer ist noch kalt, der Unterschied zur Luft wird kleiner.',
  'The season comes to an end: the air over the ice gets warmer and the cold-air outbreaks weaken. The sea is still cold, and its contrast with the air shrinks.'),
 st(4.5,'Vereinzelt','Occasional','Nur noch ganz vereinzelt Polartiefe. Das Eis zieht sich zurück, an Land schmilzt der Schnee.',
  'Only the odd polar low now. The ice retreats and the snow melts on land.'),
 st(6.5,'Keine Polartiefe','No polar lows','Sommer: Über dem schmelzenden Eis bleibt die Luft um 0 °C, das Meer ist am wärmsten. Ohne Kaltluftausbrüche fehlt der Antrieb: Polartiefe gibt es keine.',
  'Summer: over the melting ice the air stays near 0 °C and the sea is at its warmest. Without cold-air outbreaks there is no drive: no polar lows.'),
 st(8.5,'Meereis am kleinsten','Sea ice at its smallest','Das Meereis ist am kleinsten, im Mittel 1991–2020 rund 5,6 Mio. km², in den letzten Jahren meist weniger. Ganz vereinzelt die ersten Polartiefe.',
  'The sea ice is at its smallest, about 5.6 million km² on average in 1991–2020, mostly less in recent years. The first polar lows are very rare.'),
 st(9.5,'Beginn der Saison','Start of the season','Die Saison beginnt: Über Eis und Schnee kühlt die Luft rasch ab, das Meer ist noch warm. Erste Kaltluftausbrüche, erste Polartiefe.',
  'The season begins: over ice and snow the air cools quickly while the sea is still warm. The first cold-air outbreaks and the first polar lows.'),
 st(10.5,'Polartiefe häufig','Polar lows frequent','Polartiefe werden häufig. Das Eis wächst schnell, das Meer ist noch warm: Der Unterschied zur Kaltluft ist gross.',
  'Polar lows become frequent. The ice grows quickly and the sea is still warm: the contrast with the cold air is large.'),
 st(11.5,'Höhepunkt im Pazifik','Peak in the Pacific','Im Beringmeer, im Ochotskischen Meer und im Golf von Alaska ist der Dezember der Höhepunkt, im Nordatlantik und im Japanischen Meer der Januar.',
  'December is the peak in the Bering Sea, the Sea of Okhotsk and the Gulf of Alaska; in the North Atlantic and the Sea of Japan it is January.')];
const catD=d=>d>=30?tt('Hochsaison','peak season'):d>=15?tt('häufig','frequent'):d>=4?tt('seltener','less frequent'):d>=0.5?tt('vereinzelt','occasional'):tt('keine','none');
const box=(w,e,s,n)=>{let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let i=0;i<=12;i++)for(let j=0;j<=12;j++){const p=prj(w+(e-w)*i/12,s+(n-s)*j/12);
  x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);}return [Math.max(-XW,x0),Math.max(-ZW,z0),Math.min(XW,x1),Math.min(ZW,z1)];};
const VSHOW=['akland','aksst','akeis','akpl','akwolk','akcao','akmod','labels'];
const bN=box(-25,60,62,82),bA=box(-65,20,50,80),bP=box(130,212,41,64),mid=b=>[(b[0]+b[2])/2,0,(b[1]+b[3])/2];
const ARKS={id:'ark',sky:['#16345a','#5f84a8','#d9e3ec'],t:tt('Arktiskarte','Arctic map'),km:AK,top:6,fib:[5,8],exr:[0.03,0.25],ex:0.1,exStep:1,v0:'ark',noVol:true,fitB:[XW,ZW],dbg:{akS:S0,akPrj:prj,akUnprj:unprj,akIce:(lo,la)=>{const p=prj(lo,la);return iceAt(p[0],p[1]);},akSst:(lo,la)=>{const p=prj(lo,la);return sstAt(p[0],p[1]);}},
 vq:['ark','ark-nordmeer','ark-atlantik','ark-pazifik','ark-oben'],
 layers:[[tt('Polartiefe','Polar lows'),[['akpl',tt('Polartief-Gebiete','Polar low regions'),tt('Heller in der Hochsaison des Gebiets','Brighter in the peak season of the region'),TP,'#ff7fb0',true],
   ['akwolk',tt('Wolkenbild','Cloud pattern'),tt('Wolkenstrassen, offene Zellen, Polartiefe; schematisch','Cloud streets, open cells, polar lows; schematic'),TP,'#e4e9ee',true],
   ['akcao',tt('Kaltluftausbrüche','Cold-air outbreaks'),tt('Vom Eis und vom kalten Land aufs offene Meer','From the ice and the cold land onto the open sea'),'kaltluftausbruch','#8fd3ff',true],
   ['aktrk',tt('Typische Zugbahnen','Typical tracks'),tt('Schematisch, mit der Höhenströmung','Schematic, with the steering flow'),TP,'#ffffff',false],
   ['akmod',tt('Modellgebiet Barentssee','Barents Sea model area'),tt('Ein Klick auf das Schild öffnet das Modell','Click the label to open the model'),'polartief','#ffe08a',true]]],
  [tt('Meer und Eis','Sea and ice'),[['akeis',tt('Meereis','Sea ice'),tt('Anteil der Jahre 1991–2020 mit Eis; Linie: mittlere Eiskante','Share of the years 1991–2020 with ice; line: median ice edge'),TP,'#9ee4ff',true],
   ['aksst',tt('Meerestemperatur','Sea surface temperature'),tt('Monatsmittel 1991–2018','Monthly mean 1991–2018'),TP,'#3b94be',true],
   ['akstrom',tt('Meeresströmungen','Ocean currents'),tt('Rot warm, blau kalt; schematisch','Red warm, blue cold; schematic'),TP,'#ff7a45',false]]],
  [tt('Grundlage','Basics'),[['akland',tt('Land und Meer','Land and sea'),tt('Relief überhöht, Breitenkreise alle 10°, Polarkreis','Relief exaggerated, parallels every 10°, Arctic Circle'),TP,'#87866c',true],
   ['akflug',tt('Flugplätze','Airports'),tt('Mit ICAO-Code','With ICAO code'),'polarfliegen','#ffffff',false],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  ark:{t:tt('Arktiskarte','Arctic map'),c:[0,0,0.6],o:[0,25*K,10*K],fit:6,box:[-XW,-ZW,XW,ZW],topic:TP,show:VSHOW},
  'ark-nordmeer':{t:tt('Nordmeer und Barentssee','Nordic Seas and Barents Sea'),c:mid(bN),o:[0,24,9],fit:6,box:bN,topic:TP,show:VSHOW},
  'ark-atlantik':{t:tt('Nordatlantik','North Atlantic'),c:mid(bA),o:[0,24,9],fit:6,box:bA,topic:TP,show:VSHOW},
  'ark-pazifik':{t:tt('Nordpazifik','North Pacific'),c:mid(bP),o:[0,24,-9],fit:6,box:bP,topic:TP,show:VSHOW},
  'ark-oben':{t:tt('Karte von oben','Map from above'),c:[0,0,0],o:[0,29*K,0.01],fit:6,box:[-XW,-ZW,XW,ZW],topic:TP,show:VSHOW}},
 secs:[],secC:()=>0,shadow:()=>[],
 tl:{t0:0,t1:12,def:0.5,rate:0.9,lbl:tt('Jahreslauf','Through the year'),lbli:tt('Wähle einen Monat oder spiele die Zeitleiste unten im Modell ab.','Choose a month, or play the timeline at the bottom of the model.'),stages:STAGES,
  apply(t){S0.t=t;if(!G)return;month(t);arrowsUp();labelsUp();},
  cap(t,i){const e=Math.round(monV(ARK.ext,t)),d=monV(NHD,t);return `<b>${dateT(t)} · ${STAGES[i].h}</b> ${EN?`Sea ice about ${e} million km²`:`Meereis rund ${e} Mio. km²`} · ${EN?'Polar lows':'Polartiefe'}: ${catD(d)}`;},
  when:t=>{const [d,m]=dayOf(t);return EN?`${d} ${MON[m].slice(0,3)}`:`${d}. ${MON[m].slice(0,3)}`;}},
 build(){
  buildTextures();const gw=L.akland.g;
  /* map: a grid with the relief, the texture of the month on it, a dark base below (pushed back in depth so that sea and base do not fight) */
  {const geo=new THREE.PlaneGeometry(2*XW,2*ZW,336,224).rotateX(-Math.PI/2),P=geo.attributes.position;
   for(let i=0;i<P.count;i++)P.setY(i,hgt(P.getX(i),P.getZ(i)));geo.computeVertexNormals();
   const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:baseTex}));gw.add(m);tag(m,TP);G={map:m};
   const b=new THREE.Mesh(new THREE.BoxGeometry(2*XW,6,2*ZW),mBasic('#0b2236',1,{polygonOffset:true,polygonOffsetFactor:4,polygonOffsetUnits:4}));b.position.y=-3.1;gw.add(b);
   /* clouds 1.5 km above the ground, on the same grid */
   const g2=geo.clone(),Q=g2.attributes.position;for(let i=0;i<Q.count;i++)Q.setY(i,Q.getY(i)+1.5);g2.computeVertexNormals();
   const c=new THREE.Mesh(g2,new THREE.MeshLambertMaterial({map:clTex,transparent:true,depthWrite:false,opacity:0.97}));c.renderOrder=2;L.akwolk.g.add(c);tag(c,TP);}
  /* cold-air outbreaks, typical tracks, currents */
  CAO.forEach(([ri,P])=>ARW.push([arrowGroup(P,0.15,'#8fd3ff',L.akcao.g,'kaltluftausbruch',2.6),ri]));
  TRK.forEach(([ri,P])=>TRW.push([arrowGroup(P,0.07,'#ffffff',L.aktrk.g,TP,3.2),ri]));
  CUR.forEach(([w,P])=>arrowGroup(P,0.09,w?'#ff7a45':'#5ab0ff',L.akstrom.g,TP,0.6));
  /* labels */
  const lab=(k,t,lo,la,y,l,pri,vf,cls,col)=>{const p=prj(lo,la),o=addLabel(t,[p[0],y,p[1]],l,TP,pri,cls||'',col||null,999);o.vf=vf||null;LB[k]=o;return o;};
  for(const [n,lo,la,y,pri] of [['Nordpol',0,90,1,2],['Grönland',-41,74.5,4.5,2],['Island',-18.5,64.9,2.5,3],['Spitzbergen',17,78.8,2.2,2],['Nowaja Semlja',56.5,74.2,2,3],
    ['Skandinavien',16,64.5,2.5,3],['Sibirien',100,66,2.5,2],['Alaska',-152,64.6,2.5,2],['Kanada',-100,62,2.5,2],['Japan',139.5,37.6,2.5,3],['Kamtschatka',159,56.5,2.5,3],
    ['Arktischer Ozean',-170,84,1,2],['Nordatlantik',-32,52,1,2],['Nordpazifik',151,41,1,3]])lab('n'+n,n,lo,la,y,'akland',pri);
  {const p=prj(-95,66.56);LB.pk=addLabel('Polarkreis',[p[0],1,p[1]],'akland',TP,3,'',null,999);}
  lab('ice','Meereis',150,82,1,'akeis',2,null,null,'#bfefff');
  {const o=addLabel('Mittlere Eiskante',[0,1,0],'akeis',TP,1,'',null,999);o.vf=()=>!!o.ok;LB.edge=o;o.an='l';}
  REG.forEach((R,i)=>lab('r'+i,R.n,R.lab[0],R.lab[1],2.5,'akpl',1,null,null,'#ff8cbe'));
  lab('cao','Kaltluftausbruch',1,75.6,3,'akcao',1,()=>S0.aN>0.25,null,'#8fd3ff');
  lab('wmon','Wintermonsun',130.5,43.4,3,'akcao',2,()=>regA(REG[6],S0.t)>0.12,null,'#8fd3ff');
  lab('trk','Typische Zugbahn',4.5,70.4,3.5,'aktrk',2,()=>S0.aN>0.25);
  {const o=addLabel('Wolkenstrassen',[0,2,0],'akwolk',TP,2,'',null,999);o.vf=()=>S0.aN>0.3&&!!S0.strP;LB.str=o;}
  {const o=addLabel('Offene Zellen',[0,2,0],'akwolk',TP,2,'',null,999);o.vf=()=>S0.aN>0.3&&!!S0.celP;LB.cel=o;}
  lab('pl','Polartief',6,71.6,3,'akwolk',2,()=>S0.aN>0.35);
  for(const [n,lo,la,pri] of [['Nordatlantikstrom',-30,51,2],['Norwegenstrom (warm)',3,65.5,1],['Westspitzbergenstrom',9,77.2,2],['Ostgrönlandstrom (kalt)',-21,70.5,1],
    ['Labradorstrom (kalt)',-58,58.2,2],['Kuroshio (warm)',138,33.5,2],['Oyashio (kalt)',155,48,2],['Eisfrei: Atlantikwasser',22,73.6,2]])lab('c'+n,n,lo,la,1.5,'akstrom',pri,null,null,n.includes('kalt')?'#7cc4ff':'#ffa07a');
  /* model area: the label opens the Barents Sea model */
  {const B=polBox(),q=B[20],o=addLabel('Modell Barentssee',[q[0],1,q[1]],'akmod','polartief',1,'',null,999);o.an='b';LB.mod=o;
   o.el.addEventListener('click',()=>{applyView('pol');setHL([]);owner='';hashSet('pol');});}
  /* airports */
  {const AP=[['Tromsø · ENTC',18.918,69.683],['Bodø · ENBO',14.365,67.269],['Longyearbyen · ENSB',15.465,78.246],['Keflavík · BIKF',-22.606,63.985],['Nuuk · BGGH',-51.678,64.19],
     ['Anchorage · PANC',-149.996,61.174],['Kodiak · PADQ',-152.494,57.75],['Nome · PAOM',-165.445,64.512],['Petropawlowsk · UHPP',158.454,53.168],['Sapporo · RJCC',141.692,42.775],['Niigata · RJSN',139.121,37.956]];
   const m=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06,0.06,3,10),mLam('#ffffff'),AP.length),M4=new THREE.Matrix4();
   AP.forEach(([n,lo,la],i)=>{const p=prj(lo,la),h=hgt(p[0],p[1]);M4.makeTranslation(p[0],h+1.5,p[1]);m.setMatrixAt(i,M4);addLabel(n,[p[0],h+3.6,p[1]],'akflug','polarfliegen',2,'v',null,999);});
   m.frustumCulled=false;L.akflug.g.add(m);tag(m,'polarfliegen');}
  this.tl.apply(TL.t);
 },
 frame(dt,now){
  if(!G||S0.t<0)return;
  if(typeof lkMBox!=='undefined')lkMBox.hide();
  const sig=[S0.t,L.aksst.on,L.akeis.on,L.akpl.on,L.akmod.on].join();
  if(sig!==lastSt&&(!TL.play||now-lastPT>220)){paintBase();lastSt=sig;lastPT=now;}
  const cs=S0.t+','+L.akwolk.on;if(L.akwolk.on&&cs!==lastC&&(!TL.play||now-lastCT>260)){paintClouds();labelsUp();lastC=cs;lastCT=now;}
 }};
regScene(ARKS);
}
