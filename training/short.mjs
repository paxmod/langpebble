// usage: node short.mjs <data dir> <module>. Reliability of .sure by text length on FLORES devtest, from one word up.
import fs from 'fs';import {pathToFileURL as U} from 'url';
const [,,D,m]=process.argv,detect=(await import(U(fs.realpathSync(m)).href)).default,sp='devtest',F=`${D}/flores/flores200_dataset/${sp}/`;
const K='hau yor ibo som swh zul xho sna kin lug wol gaz lin nya tsn twi ewe bam plt quy ayr grn eng fra spa por ind deu ita nld tur vie tgl pol swe ron ces hun fin dan hrv lit cat'.split(' '),C=detect('a').map(x=>x[0]);
const code=Object.fromEntries(K.map((k,i)=>[k,'ha yo ig so sw zu xh sn rw lg wo om ln ny tn ak ee bm mg qu ay gn en fr es pt id de it nl tr vi tl pl sv ro cs hu fi da hr lt ca'.split(' ')[i]]));
let sd=5;const rnd=()=>(sd=Math.imul(sd,1103515245)+12345>>>0)/2**32;
const B=[5,10,15,25,45,1e9],nm=['1-5','6-10','11-15','16-25','26-45','46+'],R=[];
for(const f of fs.readdirSync(F).filter(f=>f.includes('_Latn')&&!f.startsWith('aka'))){const l=code[f.slice(0,3)];
 fs.readFileSync(F+f,'utf8').trim().split('\n').forEach((s,i)=>{if(i%(l?6:14))return;const w=s.split(/\s+/);
  for(const k of[1,1,2,3,4,6,99]){const j=rnd()*Math.max(1,w.length-k+1)|0,t=w.slice(j,j+k).join(' '),d=detect(t);if(!d.length)continue;
   const n=t.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}'’]+/gu,' ').trim().length;R.push({l,ok:d[0][0]==l,v:2*d[0][1]-d[1][1],n,b:B.findIndex(x=>n<=x),sure:d.sure})}})}
const rep=g=>nm.map((x,b)=>{const k=R.filter(r=>r.b==b&&r.l),u=R.filter(r=>r.b==b&&!r.l),s=k.filter(g);return{x,answers:s.length/k.length,right:s.filter(r=>r.ok).length/(s.length||1),unk:1-u.filter(g).length/u.length}});
const show=(t,r)=>{console.log(t);for(const q of r)console.log(`  ${q.x.padEnd(6)} answers ${(100*q.answers).toFixed(0)}% of known, right ${(100*q.right).toFixed(0)}% when it answers, declines ${(100*q.unk).toFixed(0)}% of unknown`)};
show('current rule on '+sp,rep(r=>r.sure));
