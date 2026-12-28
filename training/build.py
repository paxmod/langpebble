# usage: python build.py <data dir> <small|large> <output.js>. Then run calibrate.mjs on the output.
import sys, os, json, numpy as np
from model import fit

CONFIG = {'small': dict(N=3, chars=18450, epochs=10, mix=.8), 'large': dict(N=4, chars=98300, epochs=8, mix=.5)}

def greetings():
    o = ';'
    for x in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'greetings.txt')):
        if x[0] != '#': l, q = x.strip().split(':', 1); o += ''.join(f'{w} {l};' for w in q.split(','))
    return o

def js(A, Cq, N, B, d, L, rule='66*n,30*n+800'):
    enc=lambda v:chr(121 if v==52 else v+40)
    t=(A.ravel()+1).astype(int);t=np.concatenate([t,np.zeros(-len(t)%4,int)]).reshape(-1,4)
    w=''.join(map(enc,(t@np.array([1,3,9,27])).tolist()));c=''.join(enc(int(x)+40) for x in Cq.ravel())
    return f'''/*! langpebble (c) 2026 paxmod, Apache-2.0, github.com/paxmod/langpebble */let G="{greetings()}",C="{c}",L="{' '.join(L)}".split(" "),g=(s,i)=>(i=s.charCodeAt(i)-40)>80?52:i,W="{w}",A=Int8Array.from({{length:{B*d}}},(_,i)=>(g(W,i>>2)/3**(i&3)|0)%3-1);export default(t,o=L)=>{{let H=Array({d}).fill(0),h,i,n,j,a=b=>{{for(b=b%{B}*{d},j=0;j<{d};)H[j++]+=A[b++]}},s=` ${{t.normalize("NFC").toLowerCase().replace(/[’‘ʼ`]/g,"'").replace(/[^\\p{{L}}\\p{{M}}']+/gu," ").trim()}} `;if(!/\\p{{Script=Latin}}/u.test(s))return[];for(i=0;i<s.length;i++)for(h=n=0;n<{N}&&i+n<s.length;n++)h=Math.imul(h^s.charCodeAt(i+n),16777619),a((h^h>>>15)>>>0),a(((h^h>>>13)>>>0)*40503);o=L.map((l,i)=>[l,H.reduce((x,v,j)=>x+v*(g(C,j*{len(L)}+i)-40),G.includes(";"+s+l+";")*1e4)]).filter(x=>o.includes(x[0])).sort((a,b)=>b[1]-a[1]);n=s.length-2;o.sure=2*o[0]?.[1]-(o[1]?.[1]||0)>Math.max({rule});return o}}'''

if __name__ == '__main__':
    J = json.load(open(f'{sys.argv[1]}/prep.json')); c = CONFIG[sys.argv[2]]
    A, C, B = fit(J, **c); s = js(A, C, c['N'], B, 36, J['L']); open(sys.argv[3], 'w').write(s); print(sys.argv[2], len(s.encode()), 'bytes')
