// Küstenlinien für die Monsun- und die Polartief-Szene: schneidet die Landflächen aus navigationsglobus/land.js (Natural Earth 1:50 Mio.)
// auf die Ausschnitte der Monsun-Szene (40–114° O, 10° S – 42° N) und der Polartief-Szene (0–36° O, 67,5–76,5° N) zu,
// vereinfacht sie und schreibt js/54-kueste.js.
// Aufruf: node wettersystem/src/daten/kueste.js
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../../../navigationsglobus/land.js'),'utf8').match(/"([^"]+)"/)[1];
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',Q=50;
let p=0;const num=()=>{let v=0,s=0,b;do{b=A.indexOf(src[p++]);v|=(b&31)<<s;s+=5;}while(b&32);return v;},unz=v=>v&1?-((v+1)>>1):v>>1;
const rings=[];let x=0,y=0;
while(p<src.length){const n=num(),r=[];for(let i=0;i<n;i++){x+=unz(num());y+=unz(num());r.push([x/Q,y/Q]);}rings.push(r);}
function extract(B,tol,minA){
// Sutherland–Hodgman gegen das Rechteck
const clip=(r,edge)=>{const out=[],inside=q=>edge(q)>=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],ia=inside(a),ib=inside(b);
  if(ia)out.push(a);if(ia!==ib){const t=edge(a)/(edge(a)-edge(b));out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return out;};
const edges=[q=>q[0]-B[0],q=>B[2]-q[0],q=>q[1]-B[1],q=>B[3]-q[1]];
function dp(pts,tol){const n=pts.length;if(n<5)return pts;const keep=new Uint8Array(n);keep[0]=keep[n-1]=1;const st=[[0,n-1]];
 while(st.length){const [a,b]=st.pop();let md=0,mi=-1;const ax=pts[a][0],ay=pts[a][1],bx=pts[b][0],by=pts[b][1],c=Math.cos((ay+by)/2*Math.PI/180),dx=(bx-ax)*c,dy=by-ay,L=Math.hypot(dx,dy);
  for(let i=a+1;i<b;i++){const px=(pts[i][0]-ax)*c,py=pts[i][1]-ay,d=L<1e-12?Math.hypot(px,py):Math.abs(px*dy-py*dx)/L;if(d>md){md=d;mi=i;}}
  if(md>tol){keep[mi]=1;st.push([a,mi],[mi,b]);}}
 return pts.filter((_,i)=>keep[i]);}
const area=r=>{let s=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];s+=a[0]*b[1]-b[0]*a[1];}return Math.abs(s/2);};
const out=[];
for(const r0 of rings){let lo=1e9,hi=-1e9,la=1e9,ha=-1e9;for(const q of r0){lo=Math.min(lo,q[0]);hi=Math.max(hi,q[0]);la=Math.min(la,q[1]);ha=Math.max(ha,q[1]);}
  let sh=0;if(hi<B[0])sh=360;else if(lo>B[2])sh=-360;/* rings that cross the date line are stored shifted by 360° */
  if(hi+sh<B[0]||lo+sh>B[2]||ha<B[1]||la>B[3])continue;
  let r=sh?r0.map(q=>[q[0]+sh,q[1]]):r0;for(const e of edges){r=clip(r,e);if(r.length<3)break;}if(r.length<3||area(r)<minA)continue;
  let fi=0,fd=0;for(let i=1;i<r.length;i++){const d=Math.hypot(r[i][0]-r[0][0],r[i][1]-r[0][1]);if(d>fd){fd=d;fi=i;}}
  const s=dp(r.slice(0,fi+1),tol).concat(dp(r.slice(fi).concat([r[0]]),tol).slice(1,-1));if(s.length>=3)out.push(s);}
let str='',np=0,cx=0,cy=0;const put=v=>{do{let b=v&31;v>>>=5;if(v)b|=32;str+=A[b];}while(v);},zz=v=>put(v<0?((-v)<<1)-1:v<<1);
for(const r of out){const pts=r.map(([a,b])=>[Math.round(a*Q),Math.round(b*Q)]).filter((q,i,a)=>i===0||q[0]!==a[i-1][0]||q[1]!==a[i-1][1]);
  put(pts.length);for(const [a,b] of pts){zz(a-cx);zz(b-cy);cx=a;cy=b;np++;}}
console.log('Ringe',out.length,'Punkte',np,'Zeichen',str.length);return str;}
const file=path.join(__dirname,'../js/54-kueste.js');
const mon=extract([40,-10,114,42],0.03,0.04),nord=extract([0,67.5,36,76.5],0.012,0.0015);
fs.writeFileSync(file,'/* coastlines for the special scenes: Natural Earth 1:50m, built by daten/kueste.js from navigationsglobus/land.js */\n'+
  '/* monsoon: 40–114° E, 10° S – 42° N */\nconst KUESTE="'+mon+'";\n/* polar low: 0–36° E, 67.5–76.5° N */\nconst KUESTE_N="'+nord+'";\n');
console.log(file);
