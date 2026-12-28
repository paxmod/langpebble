// usage: node sure.mjs <data dir> <module>. How .sure treats known and unknown languages in FLORES devtest
import fs from 'fs';import {pathToFileURL as U} from 'url';
const [,,D,m]=process.argv,detect=(await import(U(fs.realpathSync(m)).href)).default;
const K='hau yor ibo som swh zul xho sna kin lug wol gaz lin nya tsn twi ewe bam plt quy ayr grn eng fra spa por ind deu ita nld tur vie tgl pol swe ron ces hun fin dan hrv lit cat'.split(' ');
const T=JSON.parse(fs.readFileSync(D+'/test.json')),L=[...new Set(T.map(x=>x[0]))],F=D+'/flores/flores200_dataset/devtest/',p=(a,b)=>(100*a/b).toFixed(1);
for(const[name,S]of[['original 27',L.slice(0,27)],['added 16',L.slice(27)]])for(const c of['20','40','full']){let n=0,s=0,w=0,r=0,top=0;for(const[l,k,t]of T)if(k==c&&S.includes(l)){const d=detect(t);n++;top+=d[0]?.[0]==l;if(d.sure)d[0][0]==l?r++:w++;else s++}console.log(name,c,`top guess ${p(top,n)} | right ${p(r,n)} wrong ${p(w,n)} not sure ${p(s,n)}`)}
let sd=11;const rnd=()=>(sd=Math.imul(sd,1103515245)+12345>>>0)/2**32;
const cut=(s,c)=>{const w=s.split(/\s+/);let i=rnd()*Math.max(1,w.length-2)|0,o=w[i++];while(i<w.length&&o.length+1+w[i].length<=c)o+=' '+w[i++];return o};
const fs_=fs.readdirSync(F).filter(f=>f.includes('_Latn')&&!K.includes(f.slice(0,3))&&!f.startsWith('aka'));
for(const c of[20,40,999]){let n=0,s=0;for(const f of fs_)fs.readFileSync(F+f,'utf8').trim().split('\n').forEach((x,i)=>{if(i%8)return;const d=detect(c>900?x:cut(x,c));n++;s+=!d.sure});console.log('unknown',fs_.length,'languages',c>900?'full':c,`not sure ${p(s,n)}`)}
for(const t of['wer bist du','Wo ist der Bahnhof?','come stai oggi','wie geht es dir','ik hou van jou','nasılsın','Ina kwana','Ina kwana, yaya aiki?','where are you','how are you','habari yako','como estas','hvor er du','jak se máš','Bawo ni, se daadaa ni?'])process.stdout.write(t+' => '+(d=>(d.sure?'':'not sure, maybe ')+d[0]?.[0])(detect(t))+'; ');console.log();
