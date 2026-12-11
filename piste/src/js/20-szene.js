const GROUPS=[
['Markings',[
 ['m_thr','Threshold marking','Longitudinal stripes 30 × 1.8 m, starting 6 m after the threshold','#f4f4f4','m'],
 ['m_num','Runway designation','09 and 27, digits 9 m high, 12 m after the threshold stripes','#f4f4f4','m'],
 ['m_cl','Centreline','','#f4f4f4','m'],
 ['m_side','Side stripes','0.9 m wide along both runway edges','#f4f4f4','m'],
 ['m_aim','Aiming point marking','From 400 m: 60 × 10 m, inner spacing 18 m','#f4f4f4','m'],
 ['m_tdz','Touchdown zone marking','Pattern A: pairs 22.5 × 3 m at 150, 300, 600, 750 and 900 m','#f4f4f4','m']]],
['Runway lighting',[
 ['l_edge','Edge lights','Elevated lights every 60 m: white, yellow on the last 600 m',css(C.w),'l'],
 ['l_cl','Centreline lights','',css(C.w),'l'],
 ['l_tdz','Touchdown zone lights','',css(C.w),'l'],
 ['l_thr','Threshold and end lights','Inset every 3 m, one fitting for both: green towards the approach, red towards the runway',css(C.g),'l'],
 ['l_wing','Threshold wing bars','',css(C.g),'l']]],
['Approach lighting',[
 ['a_cl','Approach centreline','',css(C.w),'l'],
 ['a_bar','Crossbars','',css(C.w),'l'],
 ['a_side','Red side rows and bars','',css(C.r),'l'],
 ['a_sfl','Flashing lights','',css(C.f),'l'],
 ['a_rlls','Lead-in lights (RLLS)','',css(C.f),'l'],
 ['a_reil','REIL (runway end identifier lights)','Two synchronised flashing lights beside the threshold, aimed 15° outwards; typical where there is no or only simple approach lighting',css(C.f),'l'],
 ['a_papi','PAPI','4 units of 3 lamps on the left at 330 m, 2°30′ to 3°30′; colour follows the camera',css(C.r),'l']]],
['Radio navigation',[
 ['n_loc','Localizer (LOC)','20 LPDA antennas, 51 m wide, 300 m beyond the runway end; 109.50 MHz, ident IPS','#ffc94a','r','loc'],
 ['w_loc','LOC signal','','#ffc94a','r'],
 ['n_gs','Glide path (GS) and DME','','#ff7ac8','r','gs'],
 ['w_gs','GS signal','','#ff7ac8','r'],
 ['n_ilsp','Glide path, ILS points, DH','','#ff8fcb','r'],
 ['n_crit','ILS critical areas','','#ffa31a','r'],
 ['n_vor','DVOR/DME','48 sideband antennas on a 13.5 m circle, counterpoise 30 m; 115.35 MHz, ident PST, DME 100Y','#55f0b8','r','vor'],
 ['w_vor','VOR signal','Reference signal in all directions, rotating signal at 30 revolutions per second (slowed down here); radials every 30°','#55f0b8','r'],
 ['n_ndb','NDB','T antenna between two 20 m masts, 3.3 km before the threshold; 375 kHz, ident PT','#c78cff','r','ndb'],
 ['w_ndb','NDB signal','Vertically polarised ground wave, 800 m wavelength (to scale), the same in all directions','#c78cff','r']],'ILS, VOR, NDB'],
['Surroundings',[
 ['n_rvr','RVR sensors','Visibility measurement at touchdown zone, midpoint and end (TDZ, MID, END)','#9fd0ff','o'],
 ['n_wind','Windsock','Lit, beside threshold 09','#ff6a1a','o'],
 ['n_sh','Runway shoulders','7.5 m on each side','#8a8d92','o'],
 ['n_strip','Runway strip and RESA','Strip ± 140 m, RESA 240 m at each end','#86a05e','o'],
 ['n_veg','Landscape','Fields, hedges, woods, single trees and hamlets; approach sectors and the lead-in path stay free of obstacles','#4f7d36','o'],
 ['n_lab','Labels','Dimensions and names in the scene','#cfd8ea','o']]],
['Taxiways',[
 ['t_surf','Taxiways and markings','','#f2c230','m'],
 ['t_cl','Taxiway centreline lights','',css(C.g),'l'],
 ['t_edge','Taxiway edge lights','Elevated with a blue glass dome, visible all round',css(C.b),'l'],
 ['t_stop','Stop bar','',css(C.r),'l'],
 ['t_rgl','Runway guard lights','Yellow twin lights, flashing alternately',css(C.y),'l'],
 ['t_sign','Signs','','#e8213b','o']]]];
const ALL=GROUPS.flatMap(g=>g[1]);
const NAME=Object.fromEntries(ALL.map(l=>[l[0],l[1]]));
const UNIT={a_papi:'units',n_veg:'trees'};
const KIND=Object.fromEntries(ALL.map(l=>[l[0],l[4]]));
/* Reihenfolge im Menü: Befeuerung zuerst, Funknavigation zuletzt (die Szene behält die Reihenfolge von GROUPS) */
const MENU=[1,2,5,0,4,3];
/* Grundeinstellung: alles ausser REIL und Funknavigation. Aus älteren Versionen gespeicherte Werte gelten weiter, nur die Funknavigation startet aus */
const DEF=Object.fromEntries(ALL.map(l=>[l[0],l[4]!=='r'&&l[0]!=='a_reil']));
Object.assign(st.vis,DEF);
try{const s5=localStorage.getItem('rwy3d-vis5'),v=JSON.parse(s5||localStorage.getItem('rwy3d-vis')||'{}');for(const k in v)if(k in st.vis&&(s5||KIND[k]!=='r'))st.vis[k]=!!v[k]}catch(e){}

/* Renderer, Szene, Kamera */
const cv=$('#c');
const R=new T.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
const S=new T.Scene();
const cam=new T.PerspectiveCamera(50,1,1,90000);
const ctl=new T.OrbitControls(cam,cv);
Object.assign(ctl,{enableDamping:true,dampingFactor:.08,maxPolarAngle:Math.PI/2-.015,minDistance:.6,maxDistance:16000,screenSpacePanning:false,zoomSpeed:1.25});
const hemi=new T.HemisphereLight(0xffffff,0x333333,1);S.add(hemi);
const sun=new T.DirectionalLight(0xffffff,1);sun.position.set(-1500,2500,1500);S.add(sun);
S.fog=new T.Fog(0,2500,24000);
const ANI=R.capabilities.getMaxAnisotropy();
const rnd=(a,b)=>a+Math.random()*(b-a);
const KC=new T.Color();
function cnv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=ANI;return t}
const speck=(base,col,n)=>(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){x.fillStyle=col();x.fillRect(Math.random()*w,Math.random()*h,rnd(1,2.6),rnd(1,2.6))}};
/* Lichtpunkt: heller Kern, weicher Lichthof */
const glow=cnv(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);[[0,1],[.1,1],[.22,.72],[.4,.27],[.66,.08],[1,0]].forEach(([s,a])=>g.addColorStop(s,`rgba(255,255,255,${a})`));x.fillStyle=g;x.fillRect(0,0,128,128)});
const asph=cnv(256,256,speck('#3e4146',()=>{const v=rnd(44,86)|0;return `rgba(${v},${v},${v+4},.55)`},6500));
const grass=cnv(256,256,speck('#4a6334',()=>`rgba(${rnd(48,95)|0},${rnd(72,118)|0},${rnd(28,60)|0},.5)`,7000));
[asph,grass].forEach(t=>{t.wrapS=t.wrapT=T.RepeatWrapping});
const rubber=cnv(512,64,(x,w,h)=>{for(let i=0;i<1100;i++){const y=h/2+(Math.random()+Math.random()+Math.random()-1.5)*h*.45;x.fillStyle=`rgba(12,12,14,${rnd(.05,.16)})`;x.fillRect(Math.random()*w,y,rnd(20,140),rnd(1,3))}});
const sock=cnv(8,80,(x)=>{for(let i=0;i<5;i++){x.fillStyle=i%2?'#f4f4f4':'#ff5a14';x.fillRect(0,i*16,8,16)}});

/* Materialien: polygonOffset legt die flachen Schichten sauber übereinander */
const lam=(c,k,o={})=>new T.MeshLambertMaterial(Object.assign({color:c,polygonOffset:k>0,polygonOffsetFactor:-k,polygonOffsetUnits:-4*k},o));
const basic=c=>new T.MeshBasicMaterial({color:c});
const MAT={grass:lam(0xc4cfba,0,{map:grass}),strip:lam(0xffffff,1,{map:grass}),resa:lam(0xffffff,2,{map:grass}),sh:lam(0x5c5f65,2),
 rwy:lam(0xffffff,3,{map:asph}),taxi:lam(0xb4b8be,3,{map:asph}),rub:lam(0xffffff,4,{map:rubber,transparent:true,depthWrite:false}),
 white:lam(0xf2f2f2,5),yellow:lam(0xf2bf26,6),papi:lam(0xd8d2c0,0),grey:lam(0x9a9ea6,0),dark:lam(0x2b2f36,0),red:lam(0xd8262b,0),wsk:lam(0xffffff,0,{map:sock,side:T.DoubleSide}),
 alu:lam(0xa4abb4,0),dkm:lam(0x464c55,0),ylw:lam(0xe3b322,0),mast:lam(0xe6e3da,0),conc:lam(0xa9a69e,0),
 lens:basic(0xffffff),lensP:basic(0xffffff),clear:basic(0xdfe8f2),obst:basic(0xff3020),
 leaf:new T.MeshLambertMaterial({vertexColors:true}),bark:lam(0x4f3f30,0),wall:lam(0xffffff,0),roof:lam(0xffffff,0),hill:new T.MeshLambertMaterial({vertexColors:true})};

MAT.strip.color.setRGB(1.36,1.33,1.3);MAT.resa.color.setRGB(1.46,1.38,1.22);
/* Leuchtpunkte. Jeder Punkt kennt seine Abstrahlrichtung: rundum (0), einseitig (1) oder beidseitig (2).
   Die Helligkeit folgt dem Winkel zur Kamera wie bei echten gerichteten Feuern; Satz 27 nur, wenn die Abstrahlung eingeschaltet ist. */
const UREAL={value:1},UCORE={value:.55},UCAM={value:new T.Vector3()};/* PointsMaterial bekommt cameraPosition nicht: eigene Uniform */
const VPRE=`attribute vec4 beam;
attribute vec4 bp;
uniform float uMin;
uniform float uMax;
uniform float uReal;
uniform vec3 uCam;
varying float vI;
float beamI( vec3 wp ) {
	if ( beam.z < .5 ) return 1.;
	vec3 v = uCam - wp;
	float h = max( length( v.xz ), 1e-3 );
	float el = atan( v.y, h );
	float c = dot( v.xz / h, beam.xy );
	if ( beam.z > 1.5 ) c = abs( c );
	float I = max( bp.z, smoothstep( bp.x, bp.y, c ) * ( 1. - .4 * smoothstep( .35, 1.2, el ) ) );
	I = mix( I, ( 1. - beam.w ) * .9, smoothstep( .95, 1.22, el ) );
	return mix( 1., I, uReal );
}
`;
function glowMat(){const m=new T.PointsMaterial({size:2.6,map:glow,vertexColors:true,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,sizeAttenuation:true,fog:false});
 m.userData.u={uMin:{value:4},uMax:{value:15}};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,m.userData.u,{uReal:UREAL,uCore:UCORE,uCam:UCAM});
  sh.vertexShader=VPRE+sh.vertexShader.replace('gl_PointSize = size;','vI = beamI( ( modelMatrix * vec4( transformed, 1.0 ) ).xyz );\n\tgl_PointSize = size * bp.w;')
   .replace('if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );','if ( isPerspective ) gl_PointSize = clamp( gl_PointSize * ( scale / - mvPosition.z ), uMin * bp.w, uMax * bp.w );\n\t\tgl_PointSize *= mix( .45, 1., vI );\n\t\tif ( vI < .015 ) gl_PointSize = 0.;');
  sh.fragmentShader='uniform float uCore;\nvarying float vI;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n\tfloat pr = length( gl_PointCoord - vec2( .5 ) ) * 2.;\n\tdiffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1. ), uCore * ( 1. - smoothstep( 0., .3, pr ) ) );\n\tdiffuseColor.a *= vI;')};
 return m}
const LM=glowMat(),FM=glowMat(),PM=glowMat();
const sstep=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
/* Gleiche Rechnung wie im Shader, damit beim Antippen nur sichtbare Feuer gefunden werden */
function beamI(o,i){const B=o.geometry.attributes.beam,P=o.geometry.attributes.bp,X=o.geometry.attributes.position;if(!st.real||B.getZ(i)<.5)return 1;
 const vx=cam.position.x-X.getX(i),vy=cam.position.y-X.getY(i),vz=cam.position.z-X.getZ(i),h=Math.max(Math.hypot(vx,vz),1e-3),el=Math.atan2(vy,h);
 let c=(vx*B.getX(i)+vz*B.getY(i))/h;if(B.getZ(i)>1.5)c=Math.abs(c);
 const I=Math.max(P.getZ(i),sstep(P.getX(i),P.getY(i),c)*(1-.4*sstep(.35,1.2,el))),ov=sstep(.95,1.22,el);return I+((1-B.getW(i))*.9-I)*ov}

/* Himmel mit Verlauf und Sternen, folgt der Kamera */
const SKR=40000,skyG=new T.SphereGeometry(SKR,32,16);
skyG.setAttribute('color',new T.BufferAttribute(new Float32Array(skyG.attributes.position.count*3),3));
const sky=new T.Mesh(skyG,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));
sky.renderOrder=-2;S.add(sky);
const starG=new T.BufferGeometry(),sp=[],sc=[];
for(let i=0;i<1600;i++){const th=Math.random()*2*Math.PI,v=rnd(.04,1),s=Math.sqrt(1-v*v),r=SKR*.95,b=rnd(.25,1);sp.push(r*s*Math.cos(th),r*v,r*s*Math.sin(th));sc.push(b,b,b*1.05)}
starG.setAttribute('position',new T.Float32BufferAttribute(sp,3));starG.setAttribute('color',new T.Float32BufferAttribute(sc,3));
const starM=new T.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true,transparent:true,fog:false,depthWrite:false});
const stars=new T.Points(starG,starM);stars.renderOrder=-1;sky.add(stars);
function paintSky(fog,hor,zen){const f=new T.Color(fog),a=new T.Color(hor),b=new T.Color(zen),k=new T.Color(),P=skyG.attributes.position,A=skyG.attributes.color;
 for(let i=0;i<P.count;i++){const t=P.getY(i)/SKR;if(t<=0)k.copy(f);else if(t<.06)k.copy(f).lerp(a,t/.06);else k.copy(a).lerp(b,Math.pow((t-.06)/.94,.5));A.setXYZ(i,k.r,k.g,k.b)}A.needsUpdate=true}
const MODES={
 night:{fog:0x0a1226,hor:0x111d3b,zen:0x01030b,hs:0x5b6fa0,hg:0x0a0f08,hi:.34,sc:0x92a8dc,si:.12,L:[3.6,7,24],F:[9,14,42],P:[3.6,8,24],star:1,core:.55,lens:1},
 dusk:{fog:0x4a5274,hor:0xe39a6b,zen:0x1b2756,hs:0x8796c8,hg:0x2a3020,hi:.5,sc:0xffa36b,si:.45,L:[3.3,6.5,22],F:[8.5,13,38],P:[3.4,7.5,22],star:.35,core:.45,lens:.92},
 day:{fog:0xc4d6e6,hor:0xd6e4f0,zen:0x5a90cc,hs:0xdfeaff,hg:0x56653c,hi:.72,sc:0xfff3df,si:.8,L:[2.4,4.5,15],F:[6,9,26],P:[3,6,18],star:0,core:.3,lens:.82}};
function setMode(m){st.mode=m;const M=MODES[m];paintSky(M.fog,M.hor,M.zen);S.fog.color.setHex(M.fog);
 hemi.color.setHex(M.hs);hemi.groundColor.setHex(M.hg);hemi.intensity=M.hi;sun.color.setHex(M.sc);sun.intensity=M.si;
 sun.position.set(m==='day'?-1500:-4000,m==='day'?2500:600,1500);
 const pr=R.getPixelRatio();for(const [mt,v] of [[LM,M.L],[FM,M.F],[PM,M.P]]){mt.size=v[0];mt.userData.u.uMin.value=v[1]*pr;mt.userData.u.uMax.value=v[2]*pr}
 UCORE.value=M.core;MAT.lens.color.setScalar(M.lens);MAT.clear.color.setHex(0xdfe8f2).multiplyScalar(M.lens);
 starM.opacity=M.star;stars.visible=M.star>0;R.setClearColor(M.fog);
 document.querySelectorAll('#tsel .btn').forEach(b=>b.classList.toggle('on',b.dataset.t===m));navMode(m)}

