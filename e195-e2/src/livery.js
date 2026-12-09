
/* ---------------- livery: ATPLReady as on the A350 picture, white aircraft, titles behind the forward doors, navy tail with AR roundel ---------------- */
const TITLE={X0:6.20,X1:10.85,y0:4.31,y1:5.08};          // decal box on the fuselage: station X and height (drawing frame)
const LOGO={X:38.81,y:7.25,R:1.05};                       // roundel centre and radius on the fin side
const decals=[],rudDecals=[],decalMats=[];
const maxAniso=(renderer.capabilities&&renderer.capabilities.getMaxAnisotropy)?Math.min(8,renderer.capabilities.getMaxAnisotropy()):1;
function canvasTex(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=maxAniso;return t;}
const titleTex=canvasTex(2048,341),logoTex=canvasTex(1024,1024);
const LFONT='Montserrat,"Avenir Next","Segoe UI",Arial,sans-serif';
function drawTitle(){const c=titleTex.image,g=c.getContext('2d'),W=c.width,H=c.height;g.clearRect(0,0,W,H);
 let fs=Math.round(H*0.96);g.font='600 '+fs+'px '+LFONT;const w0=(g.measureText('ATPL').width||0)+(g.measureText('Ready').width||0);
 if(w0>W*0.97){fs=Math.floor(fs*W*0.97/w0);g.font='600 '+fs+'px '+LFONT;}
 const a=g.measureText('ATPL'),asc=a.actualBoundingBoxAscent||fs*0.7,base=Math.round(H*0.03+asc);
 g.textBaseline='alphabetic';g.fillStyle='#0b1f5e';g.fillText('ATPL',W*0.01,base);g.fillStyle='#1f86f2';g.fillText('Ready',W*0.01+(a.width||0),base);titleTex.needsUpdate=true;}
function drawLogo(){const c=logoTex.image,g=c.getContext('2d'),S=c.width,R=S/2;g.clearRect(0,0,S,S);
 const lw=S*0.04;g.strokeStyle='#ffffff';g.lineWidth=lw;g.beginPath();g.arc(R,R,R-lw/2-3,0,TAU);g.stroke();
 const fs=Math.round(S*0.57);g.font='500 '+fs+'px '+LFONT;g.fillStyle='#ffffff';g.textBaseline='alphabetic';
 const wa=g.measureText('A').width||fs*0.7,wr=g.measureText('R').width||fs*0.68,ov=fs*0.09,asc=g.measureText('A').actualBoundingBoxAscent||fs*0.7,tw=wa+wr-ov;
 g.save();g.translate(R,R+asc/2);g.scale(0.86,1);g.fillText('A',-tw/2,0);g.fillText('R',-tw/2+wa-ov,0);g.restore();logoTex.needsUpdate=true;}
drawTitle();drawLogo();
if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('600 120px Montserrat'),document.fonts.load('500 120px Montserrat')]).then(()=>{drawTitle();drawLogo();}).catch(()=>{});
const decalMat=tex=>{const m=new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:0.32,metalness:0.02,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});allMats.push(m);decalMats.push(m);return m;};
const LIV={title:decalMat(titleTex),logo:decalMat(logoTex)};
// fuselage decal: box in station X and height y mapped onto side sd. u runs nose to tail on the left and tail to nose on the right, so the titles read on both sides
function fusDecal(X0,X1,y0,y1,sd,off,nu,nv){const pos=[],nor=[],uv=[],idx=[];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu,b=j/nv,X=lerp(X0,X1,a),y=lerp(y0,y1,b),t=tAtY(X,y,sd),n=fnorm(X,t),p=fpt(X,t).addScaledVector(n,off);pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);uv.push(sd<0?a:1-a,b);}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);faceOut(g);return g;}
// fin decal: square around the roundel on side sd, split at the rudder hinge line (68 % chord) so the rudder part can move with the rudder
function finDecal(sd,rud){const m=0.03,X0=LOGO.X-LOGO.R-m,X1=LOGO.X+LOGO.R+m,y0=LOGO.y-LOGO.R-m,y1=LOGO.y+LOGO.R+m,nu=36,nv=36,pos=[],nor=[],uv=[],idx=[];
 for(let j=0;j<=nv;j++){const y=lerp(y0,y1,j/nv),s=y-VY0,q=VS.pl(s),xh=q.xle+0.68*q.c,a0=rud?Math.max(X0,xh):X0,a1=Math.max(a0,rud?X1:Math.min(X1,xh));
  for(let i=0;i<=nu;i++){const X=lerp(a0,a1,i/nu),f=clamp((X-q.xle)/q.c,0.002,0.998),zz=Math.abs(VS.pt(s,f,1).z)+0.004;
   pos.push(OX-X,y,sd*zz);nor.push(0,0,sd);uv.push(0.5-sd*(X-LOGO.X)/(2*LOGO.R),0.5+(y-LOGO.y)/(2*LOGO.R));}}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);faceOut(g);return g;}
