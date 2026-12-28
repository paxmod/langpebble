import fs from 'fs';import {pathToFileURL as U} from 'url';
// usage: node score.mjs <out dir> [module]. Accuracy at 20 characters / 40 characters / full sentence.
const [,,B,mod='../index.js']=process.argv;const ours=(await import(U(fs.realpathSync(mod)).href)).default;
const I=JSON.parse(fs.readFileSync(B+'/items.json')),O=JSON.parse(fs.readFileSync(B+'/langpebble.json')),C=['20','40','full'],pc=x=>(100*x).toFixed(1);
const acc=(p,c,s)=>{let n=0,k=0;I.forEach((x,i)=>{if(x[1]!=c||s&&!s.has(x[0]))return;n++;k+=p[i]==x[0]});return k/n};
for(const t of['langpebble','fasttext','lingua','cld3','eld','tinyld','langid','lande','franc']){let d;try{d=JSON.parse(fs.readFileSync(`${B}/${t}.json`))}catch{console.log(t,'NO RESULT');continue}
 const s=new Set(d.sup),line=[t.padEnd(10),`${d.sup.length}/43 langs`,`${d.ms.toFixed(2)}ms`,'all43 '+C.map(c=>pc(acc(d.open,c))).join('/'),'shared,open: them '+C.map(c=>pc(acc(d.open,c,s))).join('/')+' us '+C.map(c=>pc(acc(O.open,c,s))).join('/')];
 if(d.res&&t!='langpebble'){const u=I.map(x=>s.has(x[0])?ours(x[2],d.sup)[0]?.[0]:'');line.push('LIMITED them '+C.map(c=>pc(acc(d.res,c,s))).join('/')+' us '+C.map(c=>pc(acc(u,c,s))).join('/'))}
 console.log(line.join(' | '));console.log('    missing:',I.map(x=>x[0]).filter((l,i,a)=>a.indexOf(l)==i&&!s.has(l)).join(' '))}
