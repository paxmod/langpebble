// usage: node everyday.mjs <out dir> <module>... Scores casual text, after "node run.mjs casual" and the rival runs.
// "everyday" is short Tatoeba and SmolDoc text kept out of training, averaged over languages. "chat" is chat.txt.
import fs from 'fs';import {pathToFileURL as U} from 'url';
const [,,O,...mods]=process.argv,I=JSON.parse(fs.readFileSync(O+'/items.json')).filter(x=>x[1]!='full'),B=['everyday up to 10','everyday 11 to 20','everyday 21 to 40','chat'];
const SM=new Set('ha yo ig so sw zu xh sn rw lg wo om ln ny tn ak ee bm mg qu ay gn'.split(' ')),pc=x=>isNaN(x)?'-':(100*x).toFixed(1);
const acc=(p,b,f)=>{const n={},k={};I.forEach((x,i)=>{if(x[1]!=b||!f(x[0]))return;n[x[0]]=(n[x[0]]||0)+1;k[x[0]]=(k[x[0]]||0)+(p[i]==x[0])});const L=Object.keys(n).filter(l=>b=='chat'||n[l]>=15);return b=='chat'?L.reduce((a,l)=>a+k[l],0)/L.reduce((a,l)=>a+n[l],0):L.reduce((a,l)=>a+k[l]/n[l],0)/L.length};
const M=[];for(const m of mods)M.push([m.split('/').pop(),(await import(U(fs.realpathSync(m)).href)).default]);
for(const[name,d]of M){const r=I.map(x=>d(x[2])),p=r.map(x=>x[0]?.[0]);console.log(name);for(const b of B){let n=0,a=0,k=0;const bad=[];I.forEach((x,i)=>{if(x[1]!=b)return;n++;if(!r[i].sure)return;a++;p[i]==x[0]?k++:bad.push(x[2]+'='+p[i])});
 console.log(`  ${b}: all ${pc(acc(p,b,()=>1))} under-served ${pc(acc(p,b,l=>SM.has(l)))} major ${pc(acc(p,b,l=>!SM.has(l)))} | sure ${pc(a/n)}, right when sure ${pc(k/a)}${b=='chat'?' | sure but wrong: '+bad.join(', '):''}`)}}
for(const t of['langid','lingua','eld','fasttext','cld3','tinyld','lande','franc']){let d;try{d=JSON.parse(fs.readFileSync(`${O}/${t}.json`))}catch{continue}const s=new Set(d.sup),f=l=>s.has(l);
 console.log(t.padEnd(9),B.map(b=>`${b}: all ${pc(acc(d.open,b,()=>1))} major ${pc(acc(d.open,b,l=>!SM.has(l)))}`+(d.res?` LIMITED ${s.size} them ${pc(acc(d.res,b,f))} us ${M.map(([,m])=>pc(acc(I.map(x=>s.has(x[0])?m(x[2],d.sup)[0]?.[0]:''),b,f))).join('/')}`:'')).join(' | '))}
