// usage: node calibrate.mjs <data dir> <module> [prep file]. Uses FLORES dev and everyday dev only. Fits "2*top - second > max(T1*n, T2*n+U)".
import fs from 'fs';import {pathToFileURL as P} from 'url';
const D=process.argv[2],F=D+'/flores/flores200_dataset/dev/',f=process.argv[3],det=(await import(P(fs.realpathSync(f)).href)).default;
const K='hau yor ibo som swh zul xho sna kin lug wol gaz lin nya tsn twi ewe bam plt quy ayr grn eng fra spa por ind deu ita nld tur vie tgl pol swe ron ces hun fin dan hrv lit cat'.split(' '),C='ha yo ig so sw zu xh sn rw lg wo om ln ny tn ak ee bm mg qu ay gn en fr es pt id de it nl tr vi tl pl sv ro cs hu fi da hr lt ca'.split(' ');
const J=JSON.parse(fs.readFileSync(D+'/'+(process.argv[4]||'prep.json'))),NC=Math.max(...J.dc)+1,ok=Array(NC).fill(0),n=Array(NC).fill(0),EV=[];const t0=performance.now();J.DX.forEach((t,i)=>{const c=J.dc[i],d=det(t),k=+(d[0]?.[0]==J.L[J.dy[i]]);n[c]++;ok[c]+=k;if(c>2&&d.length)EV.push([1,k,2*d[0][1]-d[1][1],t.length,c+3])});console.log(f,'JS dev',ok.map((x,i)=>(x/n[i]).toFixed(4)).join(' '),((performance.now()-t0)/J.DX.length).toFixed(3),'ms/text');
let sd=5;const rnd=()=>(sd=Math.imul(sd,1103515245)+12345>>>0)/2**32,B=[5,10,15,25,45,1e9],R=[];
for(const q of fs.readdirSync(F).filter(q=>q.includes('_Latn')&&!q.startsWith('aka'))){const l=C[K.indexOf(q.slice(0,3))];fs.readFileSync(F+q,'utf8').trim().split('\n').forEach((s,i)=>{if(i%(l?6:14))return;const w=s.split(/\s+/);for(const k of[1,1,2,3,4,6,99]){const j=rnd()*Math.max(1,w.length-k+1)|0,t=w.slice(j,j+k).join(' '),d=det(t);if(!d.length)continue;const m=t.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}'’]+/gu,' ').trim().length;R.push([l?1:0,d[0][0]==l?1:0,2*d[0][1]-d[1][1],m,B.findIndex(x=>m<=x)])}})}
const per=R.filter(r=>r[1]&&r[4]>=3).map(r=>r[2]/r[3]).sort((a,b)=>a-b),q=x=>per[per.length*x|0];
R.push(...EV); // groups 6 to 8 are everyday text of 2-10, 11-20 and 21-40 characters
let best;const med=q(.5);
for(const x of[.02,.05,.08,.1,.12])for(let a=0;a<=.8;a+=.1){const T1=q(x),T2=T1*a;for(let U=0;U<=med*22;U+=med*.4){const s=Array.from({length:NC+3},()=>[0,0,0,0,0]);for(const r of R){const v=r[2]>Math.max(T1*r[3],T2*r[3]+U),z=s[r[4]];if(r[0]){z[0]++;z[1]+=v;z[2]+=v&&r[1]}else{z[3]++;z[4]+=!v}}
 if(s.some(z=>z[1]/z[0]>.004&&z[2]/z[1]<.95))continue;const u=s.reduce((p,z)=>p+(z[3]?z[2]/z[0]+0.9*z[4]/z[3]:.3*z[2]/z[0]),0);if(!best||u>best.u)best={u,T1,T2,U,s}}}
const r=[best.T1,best.T2,best.U].map(Math.round),rule=`${r[0]}*n,${r[1]}*n+${r[2]}`;
console.log('rule',rule,'|',best.s.map((z,i)=>`${['1-5','6-10','11-15','16-25','26-45','46+','everyday 2-10','everyday 11-20','everyday 21-40'][i]}: answers ${(100*z[1]/z[0]).toFixed(0)} right ${(100*z[2]/z[1]).toFixed(0)} ${z[3]?'rejects '+(100*z[4]/z[3]).toFixed(0):''}`).join(' | '));
fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/Math\.max\([^)]*\)/,`Math.max(${rule})`));
