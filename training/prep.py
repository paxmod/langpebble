# usage: python prep.py <data dir> [output name]
# Train: SMOL, Tatoeba, phrases.txt. Dev: FLORES dev + everyday dev. Test: FLORES devtest + everyday test.
# "Everyday" text is short whole sentences from Tatoeba and SmolDoc that are kept out of training.
import json, bz2, unicodedata as U, re, random, sys, os, hashlib
D = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else 'prep.json'
SM = 'ha yo ig so sw zu xh sn rw lg wo om ln ny tn ak ee bm mg qu ay gn'.split()
FL = 'hau yor ibo som swh zul xho sna kin lug wol gaz lin nya tsn twi ewe bam plt quy ayr grn eng fra spa por ind deu ita nld tur vie tgl pol swe ron ces hun fin dan hrv lit cat'.split()
L = SM + 'en fr es pt id de it nl tr vi tl pl sv ro cs hu fi da hr lt ca'.split(); MAXW = 14; PER = 16000; PHRASES = .03  # share of training samples that start with a phrase

def norm(s):
    s = U.normalize('NFC', s).lower(); s = re.sub('[’‘ʼ`]', "'", s)
    return ' '.join(''.join(c if c == "'" or U.category(c)[0] in 'LM' else ' ' for c in s).split())
def strip(s): return U.normalize('NFC', ''.join(c for c in U.normalize('NFD', s) if U.category(c) != 'Mn'))
def fold(key):  # stable 0-99 bucket: 0-2 everyday dev, 3-6 everyday test, the rest training
    return int(hashlib.md5(key.encode()).hexdigest(), 16) % 100
def tatoeba(a):  # at most about 200,000 sentences, evenly spread
    x = bz2.open(f'{D}/tatoeba/{a}.tsv.bz2', 'rt').read().splitlines(); return [t.split('\t')[2] for t in x[::max(1, round(len(x) / 200000))]]
def lines(p): return [json.loads(x) for x in open(p)] if os.path.exists(p) else []

phrases = {}
for x in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'phrases.txt')):
    if x[0] != '#': l, p = x.split(':', 1); phrases[l] = [norm(q) for q in p.split(',')]

CHAT = {norm(q) for x in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../benchmark/chat.txt')) if x[0] != '#' for q in x.split(':', 1)[1].split('|')}  # test only

def load():  # language -> (list of training sources, dev, test)
    R = {}
    for l, f in zip(L, FL):
        src = []; held = [set(), set()]
        def add(texts, key=None):
            out = []
            for t in texts:
                if not isinstance(t, str): continue
                t = norm(t)
                if not t: continue
                h = fold(key or t)
                if h < 7: held[h > 2].add(t)
                else: out.append(t)
            return out
        if l in SM:
            src.append([norm(j['trg']) for j in lines(f'{D}/smolsent/{l}.jsonl')])
            for j in lines(f'{D}/smoldoc/{l}.jsonl'): src[0] += add(j['trgs'], j['id'])
        elif l == 'en':
            src.append([norm(j['src']) for k in ('ha', 'sw', 'qu') for j in lines(f'{D}/smolsent/{k}.jsonl')[::3]])
            for j in lines(f'{D}/smoldoc/ha.jsonl'): src[0] += [norm(t) for t in j['srcs'] if isinstance(t, str)]
            src.append(add(tatoeba(f)))
        else: src.append(add(tatoeba(f)))
        both = (held[0] | held[1]) - set(phrases[l]) | CHAT
        src = [[t for t in s if t and t not in both] for s in src]
        if l in SM:  # SmolDoc sentences are long, so also use their opening words
            for h in held:
                for t in sorted(h):
                    o = ''; c = (10, 20, 40)[fold(t + '#') % 3]
                    for w in t.split():
                        if len(o) + len(w) > c: break
                        o = (o + ' ' + w).strip()
                    h.add(o)
        ok = lambda s: sorted(t for t in s - set(phrases[l]) if 2 <= len(t) <= 40)
        R[l] = (src, ok(held[0]), ok(held[1] - held[0]))
    return R

def windows(src, n, r):
    o = []
    while len(o) < n:
        w = r.choice(src); x = r.choice(w).split()
        while len(x) < MAXW and r.random() < .5: x += r.choice(w).split()
        k = min(len(x), 1 + int(MAXW * r.random() ** 1.3)); i = r.randint(0, len(x) - k); o.append(' '.join(x[i:i + k]))
    return o
def flores(split): return {l: open(f'{D}/flores/flores200_dataset/{split}/{f}_Latn.{split}').read().splitlines() for l, f in zip(L, FL)}
def cut(s, c, r):  # contiguous words totalling about c characters
    w = norm(s).split(); i = r.randint(0, max(0, len(w) - 2)); o = w[i]
    for x in w[i + 1:]:
        if len(o) + 1 + len(x) > c: break
        o += ' ' + x
    return o
def band(t): return 0 if len(t) <= 10 else 1 if len(t) <= 20 else 2
def everyday(R, k, n, r):  # up to n per language and length band
    o = []
    for l in L:
        for b in range(3):
            c = [t for t in R[l][k] if band(t) == b]; r.shuffle(c); o += [(l, b, t) for t in c[:n]]
    return o

if __name__ == '__main__':
    r = random.Random(1); R = load(); X, y = [], []
    for i, l in enumerate(L):
        src = R[l][0]; pool = sorted({t for s in src for t in s if len(t.split()) <= 4 and len(t) > 1})
        c = int(PER * PHRASES); S = windows(src, PER - c, r)
        S += [p + ' ' + r.choice(pool or phrases[l]) if r.random() < .4 else p for p in r.choices(phrases[l], k=c)]
        X += [strip(s) if r.random() < .3 else s for s in S]; y += [i] * len(S)
    r = random.Random(1); d = flores('dev'); DX, dy, dc = [], [], []
    for i, l in enumerate(L):
        for s in d[l][:500]:
            for c, (n, st) in enumerate([(20, 0), (40, 0), (20, 1)]):
                t = cut(s, n, r); DX.append(strip(t) if st else t); dy.append(i); dc.append(c)
    for l, b, t in everyday(R, 1, 150, random.Random(3)): DX.append(t); dy.append(L.index(l)); dc.append(3 + b)
    json.dump(dict(X=X, y=y, DX=DX, dy=dy, dc=dc, L=L), open(f'{D}/{OUT}', 'w'))
    r = random.Random(2); d = flores('devtest'); te = []
    for l in L:
        for s in d[l]:
            te.append([l, 'full', s])
            for n in (20, 40): t = cut(s, n, r); te.append([l, str(n), t]); te.append([l, f'{n} no accents', strip(t)])
    json.dump(te, open(f'{D}/test.json', 'w'), ensure_ascii=False)
    ev = [[l, 'everyday ' + ('up to 10', '11 to 20', '21 to 40')[b], t] for l, b, t in everyday(R, 2, 300, random.Random(4))]
    json.dump(ev, open(f'{D}/everyday.json', 'w'), ensure_ascii=False)
    n = {}
    for l, b, t in ev: n[l] = n.get(l, 0) + 1
    print('everyday test', len(ev), n)
