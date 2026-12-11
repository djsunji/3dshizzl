// Assembles the page index.html from page.html (HTML, CSS), caps.js (capitals), math.js (calculations), app.js (globe and
// controls), quiz.js (exercises) and boot.js (start). One script for both places the sources live:
//   repository 3dshizzl:  node navigationsglobus/src/build.js [target folder]   sources beside this script, page one level up
//   project folder:       node build.js [target folder]                         sources in src/ and build/caps.js, page in site/
// DEBUG=1 adds test hooks (window.__dbg) and writes debug.html instead of index.html; never publish that file.
const fs = require('fs'), path = require('path');
const here = __dirname, work = fs.existsSync(path.join(here, 'src', 'page.html'));
const src = work ? path.join(here, 'src') : here, capsFile = work ? path.join(here, 'build', 'caps.js') : path.join(here, 'caps.js');
const outDir = process.argv[2] ? path.resolve(process.argv[2]) : work ? path.join(here, 'site') : path.join(here, '..');
const rd = f => fs.readFileSync(path.join(src, f), 'utf8');
const page = rd('page.html'), parts = { CAPS: fs.readFileSync(capsFile, 'utf8').trim(), MATH: rd('math.js'), APP: rd('app.js'), QUIZ: rd('quiz.js'), BOOT: rd('boot.js') };
if (!/^window\.CAPS=\[\[/.test(parts.CAPS)) throw new Error(capsFile + ' is not the list of capitals; run build_caps.js first');
if (process.env.DEBUG) {
  parts.APP = parts.APP.replace('labels.sort((a, b) => b.pri - a.pri);', 'labels.sort((a, b) => b.pri - a.pri); window.__cap = labels.map(l => ({ t: l.t, x: Math.round(l.x), y: Math.round(l.y), pri: l.pri, al: l.al })); window.__blk = blocks.map(b => b.map(Math.round));');
  parts.QUIZ += '\nwindow.__dbg={get c(){return c},S,view,P,labels,blocks,lab,labAt,dest,dg,hit,capHit,unproject,frame,render,draw,fTrk,nav,V,LL,CAPS,QC,capSearch,capAt,QZ,GEN,MC,TOPICS,dice,quizBuild,quizJudge,quizHide,quizMode,quizTol,quizNew,quizCheck,quizFrame,quizOwn,quizSet(cur){QZ.cur=cur;QZ.done=false;QZ.res=null;QZ.q=quizBuild(cur);quizApply();quizSave();quizShow();fields();timeFields();render();quizFrame(0);},parseNum,parseHM,parseAng,magF,sunEvents,setMode,get miss(){return quizMiss},onImg,get earth(){return earthState},get earthTex(){return !!earthTex},get DERX(){return DERX},get W(){return W},get H(){return H},get Rpx(){return Rpx},get cx(){return cx},get cy(){return cy},get R0(){return R0},get userView(){return userView}};';
}
let out = page;
const light = (page.match(/^:root\{([^}]*)\}/m) || [])[1];   // the light palette, repeated for the person's own choice of "light"
if (!light || !out.includes('/*LIGHT*/')) throw new Error('light palette or its placeholder missing');
out = out.replace('/*LIGHT*/', () => light);
const rahmen = d => fs.readFileSync(path.join(here, '..', '..', 'gemeinsam', d), 'utf8').replace(/\n$/, '');
parts.RAHMEN = rahmen('rahmen.css'); parts.RAHMENJS = rahmen('rahmen.js');
for (const k in parts) { const m = '/*' + k + '*/'; if (!out.includes(m)) throw new Error('placeholder ' + m + ' missing'); out = out.replace(m, () => parts[k]); }
fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, process.env.DEBUG ? 'debug.html' : 'index.html');
fs.writeFileSync(file, out);
console.log(file, out.length, 'bytes,', out.split('\n').length, 'lines');
