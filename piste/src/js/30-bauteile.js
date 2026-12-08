/* Geometrie-Helfer: q = flache Liste von Vierecken [x0,z0, x1,z1, x2,z2, x3,z3] am Boden */
const rc=(q,x0,x1,z0,z1)=>q.push(x0,z0,x1,z0,x1,z1,x0,z1);
const sg=(q,x0,z0,x1,z1,w)=>{const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;q.push(x0+nx,z0+nz,x1+nx,z1+nz,x1-nx,z1-nz,x0-nx,z0-nz)};
const tri=(q,a,b,c)=>q.push(a[0],a[1],b[0],b[1],c[0],c[1],c[0],c[1]);
const poly=(q,P,w)=>{for(let i=1;i<P.length;i++)sg(q,P[i-1][0],P[i-1][1],P[i][0],P[i][1],w)};
const arc=(cx,cz,r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*D2R;return[cx+r*Math.cos(a),cz+r*Math.sin(a)]});
let OWN=[];
function mesh(q,mat,s=.025,y=0){const p=[],u=[];
 const t=(a,b,c)=>{if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0)[b,c]=[c,b];for(const v of[a,b,c]){p.push(v[0],y,v[1]);u.push(v[0]*s,v[1]*s)}};
 for(let i=0;i<q.length;i+=8){const v=[[q[i],q[i+1]],[q[i+2],q[i+3]],[q[i+4],q[i+5]],[q[i+6],q[i+7]]];t(v[0],v[1],v[2]);if(v[3][0]!==v[2][0]||v[3][1]!==v[2][1])t(v[0],v[2],v[3])}
 const g=new T.BufferGeometry(),n=new Float32Array(p.length);for(let i=1;i<n.length;i+=3)n[i]=1;
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
 return new T.Mesh(g,mat)}
const G={};
/* Leuchtpunkte: list = [x,y,z,Farbe,Name?,Richtung?]; o = {m:0 rundum|1 einseitig|2 beidseitig, b:[bx,bz], c0,c1: Öffnung, fl: Grundhelligkeit, ps: Grösse, d27: für Landungen auf 27, fx: Leuchtenart, dt: Abstrahlung} */
function lights(id,list,o={},mat=LM){const n=list.length,p=new Float32Array(n*3),c=new Float32Array(n*3),bm=new Float32Array(n*4),bq=new Float32Array(n*4);
 const m=o.m||0,b0=o.b||[-1,0],c0='c0' in o?o.c0:-.2,c1='c1' in o?o.c1:.7,d=o.d27?1:0;
 list.forEach((l,i)=>{p.set([l[0],l[1],l[2]],i*3);KC.setHex(l[3]);c.set([KC.r,KC.g,KC.b],i*3);const b=l[5]||b0;bm.set([b[0],b[1],m,d],i*4);bq.set([c0,c1,o.fl||0,o.ps||1],i*4)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));
 g.setAttribute('beam',new T.BufferAttribute(bm,4));g.setAttribute('bp',new T.BufferAttribute(bq,4));
 const pt=new T.Points(g,mat);pt.renderOrder=5;pt.frustumCulled=false;pt.visible=!d||st.real;
 pt.userData={id,cols:list.map(l=>l[3]),nm:list.map(l=>l[4]),fx:o.fx||'',dt:o.dt||'',d27:!!d,base:c.slice()};G[id].add(pt);return pt}
function box(id,w,h,d,x,y,z,mat){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);G[id].add(m);return m}
function own(t){OWN.push(t);return t}
const NUM={};
function numTex(s){return NUM[s]||(NUM[s]=cnv(500,600,(x,w,h)=>{x.font='700 400px "Barlow Condensed","Arial Narrow",Arial,sans-serif';const m=x.measureText(s),a=m.actualBoundingBoxAscent||300,d=m.actualBoundingBoxDescent||0;
 x.fillStyle='#fff';x.translate(w/2,h/2);x.scale(w*.94/m.width,h*.96/(a+d));x.textAlign='center';x.fillText(s,0,(a-d)/2)}))}
const LBH=.023;let LABELS=[];
const LINE=new T.LineBasicMaterial({color:0xcfd8ea,transparent:true,opacity:.55,depthTest:false});
/* o.lay: nur sichtbar, wenn diese Ebene an ist; o.max: nur bis zu dieser Kameradistanz (m) */
function label(txt,x,y,z,o={}){const f='600 30px Barlow,sans-serif';const ctx=document.createElement('canvas').getContext('2d');ctx.font=f;const tw=Math.ceil(ctx.measureText(txt).width)+28,th=46;
 const t=own(cnv(tw,th,(c)=>{c.fillStyle='rgba(5,9,18,.82)';c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.beginPath();if(c.roundRect)c.roundRect(1,1,tw-2,th-2,9);else c.rect(1,1,tw-2,th-2);c.fill();c.stroke();c.font=f;c.fillStyle='#e9eef8';c.textBaseline='middle';c.fillText(txt,14,th/2+1)}));
 const m=own(new T.SpriteMaterial({map:t,depthTest:false,depthWrite:false,sizeAttenuation:false,transparent:true}));const s=new T.Sprite(m);
 s.scale.set(LBH*tw/th,LBH,1);s.center.set(.5,0);s.position.set(x,y,z);s.renderOrder=20;G.n_lab.add(s);
 const lg=new T.BufferGeometry().setFromPoints([new T.Vector3(x,0,z),new T.Vector3(x,y,z)]);const ln=new T.Line(lg,LINE);ln.renderOrder=19;G.n_lab.add(ln);LABELS.push({s,ln,a:tw/th,x,y,z,lay:o.lay,max:o.max})}
/* Beschriftungen entflechten: die nächsten zuerst, überlappende werden ausgeblendet */
const v3=new T.Vector3();
const TF=Math.tan(25*D2R);
/* OCC: Bildschirmflächen unter Kopfzeile, Panel und PAPI-Anzeige; dort erscheinen keine Beschriftungen */
let OCC=[];
function declutter(){const Hp=cv.clientHeight,Wp=cv.clientWidth,kf=Math.tan(cam.fov*D2R/2)/TF,hp=LBH*kf/(2*Math.tan(cam.fov*D2R/2))*Hp,placed=[...OCC];
 for(const l of LABELS)l.d=cam.position.distanceToSquared(l.s.position);
 for(const l of [...LABELS].sort((a,b)=>a.d-b.d)){if((l.lay&&!st.vis[l.lay])||(l.max&&l.d>l.max*l.max)){l.s.visible=l.ln.visible=false;continue}
  v3.set(l.x,l.y,l.z).applyMatrix4(cam.matrixWorldInverse);let ok=v3.z<-cam.near;
  if(ok){v3.applyMatrix4(cam.projectionMatrix);const sx=(v3.x+1)/2*Wp,sy=(1-v3.y)/2*Hp,w=hp*l.a,r=[sx-w/2-6,sy-hp-6,sx+w/2+6,sy+6];
   ok=r[2]>0&&r[0]<Wp&&r[3]>0&&r[1]<Hp&&!placed.some(p=>p[0]<r[2]&&p[2]>r[0]&&p[1]<r[3]&&p[3]>r[1]);if(ok)placed.push(r)}
  l.s.visible=l.ln.visible=ok;if(ok)l.s.scale.set(LBH*kf*l.a,LBH*kf,1)}}

/* Leuchtenkörper in echten Massen (m). Jede Bauart ist eine InstancedMesh je Ebene: tausende Leuchten, wenige Draw Calls */
const cyl=(a,b,h,s=14)=>new T.CylinderGeometry(a,b,h,s);
const bxg=(w,h,d)=>new T.BoxGeometry(w,h,d);
const TILT=6*D2R;
const PG={
 in_body:[cyl(.15,.155,.028,20).translate(0,.013,0),MAT.alu],
 in_lens:[bxg(.03,.016,.085).translate(0,.03,0),MAT.lens],
 el_base:[cyl(.09,.1,.05,12).translate(0,.025,0),MAT.dkm],
 el_stem:[cyl(.026,.026,.2,8).translate(0,.15,0),MAT.alu],
 el_ring:[cyl(.038,.038,.035,10).translate(0,.085,0),MAT.ylw],
 el_head:[cyl(.07,.065,.05,14).translate(0,.275,0),MAT.ylw],
 el_lens:[cyl(.058,.062,.1,14).translate(0,.35,0),MAT.lens],
 el_cap:[cyl(.045,.066,.03,14).translate(0,.415,0),MAT.dkm],
 tw_dome:[new T.SphereGeometry(.068,14,8,0,Math.PI*2,0,Math.PI/2).translate(0,.3,0),MAT.lens],
 als_mast:[cyl(.045,.055,1,10).translate(0,.5,0),MAT.mast],
 als_foot:[bxg(.45,.06,.45).translate(0,.03,0),MAT.conc],
 als_arm:[bxg(.07,.07,1),MAT.alu],
 als_can:[cyl(.1,.085,.2,16).rotateZ(Math.PI/2),MAT.dkm],
 als_lens:[cyl(.088,.088,.012,16).rotateZ(Math.PI/2),MAT.lens],
 fl_box:[bxg(.3,.26,.3),MAT.dkm],
 fl_lens:[cyl(.1,.1,.014,16).rotateZ(Math.PI/2),MAT.clear],
 od_body:[cyl(.11,.12,.22,14).translate(0,.11,0),MAT.dkm],
 od_dome:[cyl(.085,.1,.12,14).translate(0,.28,0),MAT.clear],
 rl_stand:[bxg(.08,.56,.08).translate(0,.28,0),MAT.alu],
 pp_box:[bxg(1.1,.5,1.9),MAT.papi],
 pp_leg:[bxg(.08,.42,.08).translate(0,.21,0),MAT.alu],
 pp_lens:[cyl(.12,.12,.02,18).rotateZ(Math.PI/2),MAT.lensP],
 pp_hood:[bxg(.22,.03,.38),MAT.papi],
 rg_post:[cyl(.035,.045,.8,10).translate(0,.4,0),MAT.ylw],
 rg_box:[bxg(.9,.32,.24),MAT.ylw],
 rg_lens:[cyl(.12,.12,.02,16).rotateX(Math.PI/2),MAT.lens],
 rg_hood:[bxg(.3,.03,.16),MAT.ylw],
 ob:[new T.SphereGeometry(.09,10,8),MAT.obst]};
let FX={},CNT={};const QT=new T.Quaternion(),EU=new T.Euler(),VP=new T.Vector3(),SV=new T.Vector3();
const cnt=(id,n=1)=>{CNT[id]=(CNT[id]||0)+n};
function put(id,part,x,y,z,ry=0,rz=0,sx=1,sy=1,sz=1,col){const F=FX[id]||(FX[id]={}),L=F[part]||(F[part]=[]);
 QT.setFromEuler(EU.set(0,ry,rz,'YZX'));L.push([new T.Matrix4().compose(VP.set(x,y,z),QT,SV.set(sx,sy,sz)),col])}
function flushFx(){for(const id in FX)for(const part in FX[id]){const L=FX[id][part],[g,m]=PG[part],im=new T.InstancedMesh(g,m,L.length);
  /* Materialien mit Instanzfarbe dürfen nie ohne Farbe gezeichnet werden, sonst passt das Shaderprogramm nicht */
  const tint=m===MAT.lens||m===MAT.lensP||m===MAT.clear;L.forEach(([mx,col],i)=>{im.setMatrixAt(i,mx);if(col!=null||tint)im.setColorAt(i,KC.setHex(col!=null?col:0xffffff))});
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=false;im.userData.part=part;G[id].add(im)}FX={}}
/* Unterflurfeuer: flacher Deckel, das Licht tritt aus kleinen Prismenfenstern in Strahlrichtung aus */
function inset(id,x,z,dirs){put(id,'in_body',x,0,z);for(const [bx,bz,c] of dirs)put(id,'in_lens',x+bx*.1,0,z+bz*.1,Math.atan2(-bz,bx),0,1,1,1,c);cnt(id)}
/* Überflurfeuer: Sockel, gelbe Sollbruchstelle, Kopf mit Glaszylinder oder Glaskuppel */
function elev(id,x,z,c,dome){for(const p of['el_base','el_stem','el_ring','el_head'])put(id,p,x,0,z);
 if(dome)put(id,'tw_dome',x,0,z,0,0,1,1,1,c);else{put(id,'el_lens',x,0,z,0,0,1,1,1,c);put(id,'el_cap',x,0,z)}cnt(id)}
function mast(id,x,z,h){put(id,'als_mast',x,0,z,0,0,1,h,1);put(id,'als_foot',x,0,z)}
/* Anflug-Barrette: Querträger auf bruchsicheren Masten, darauf PAR-Scheinwerfer, 6° nach oben gerichtet */
function barrette(id,x,zs,c){const z0=Math.min(...zs),z1=Math.max(...zs),zc=(z0+z1)/2,sp=z1-z0,n=sp<=5?1:Math.ceil(sp/3)+1;
 put(id,'als_arm',x,HA-.04,zc,0,0,1,1,sp+.34);
 for(let i=0;i<n;i++)mast(id,x,n===1?zc:z0+sp*i/(n-1),HA-.075);
 for(const z of zs){put(id,'als_can',x,HA+.1,z,0,-TILT);put(id,'als_lens',x-.104,HA+.111,z,0,-TILT,1,1,1,c)}
 cnt(id,zs.length);return zs.map(z=>[x-.12,HA+.112,z,c])}
/* Blitzfeuer-Kopf (Kondensatorentladung) mit klarer Linse, ry dreht ihn aus der Anflugachse */
function flashHead(id,x,y,z,ry=0){put(id,'fl_box',x,y,z,ry);put(id,'fl_lens',x-.157*Math.cos(ry),y,z+.157*Math.sin(ry),ry,0,1,1,1,C.f);return[x-.17*Math.cos(ry),y,z+.17*Math.sin(ry),C.f]}
/* PAPI-Einheit: Gehäuse auf vier Füssen, drei Linsen mit Blende, Farbwechsel rot/weiss am Einstellwinkel */
function papiUnit(x,z){put('a_papi','pp_box',x,.67,z);for(const dx of[-.45,.45])for(const dz of[-.8,.8])put('a_papi','pp_leg',x+dx,0,z+dz);
 for(const dz of[-.6,0,.6]){put('a_papi','pp_lens',x-.56,.67,z+dz,0,0,1,1,1,C.r);put('a_papi','pp_hood',x-.66,.83,z+dz)}}
/* Runway Guard Light: gelbes Gehäuse mit zwei Scheinwerfern, zum Rollweg gerichtet */
function rglUnit(x,z){put('t_rgl','rg_post',x,0,z);put('t_rgl','rg_box',x,.95,z);for(const dx of[-.25,.25]){put('t_rgl','rg_lens',x+dx,.95,z+.13,0,0,1,1,1,C.y);put('t_rgl','rg_hood',x+dx,1.12,z+.2)}cnt('t_rgl',2)}

