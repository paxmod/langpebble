# usage: python run.py <fasttext|langid|lingua> <out dir>
import json,sys,time,os
B=sys.argv[2];I=json.load(open(B+'/items.json'));T=[x[2].replace('\n',' ') for x in I];L=json.load(open(B+'/langs.json'));t=sys.argv[1]
def out(sup,op,re,ms):json.dump(dict(sup=sup,open=op,res=re,ms=ms),open(f'{B}/{t}.json','w'))
if t=='fasttext':
    import fast_langdetect,fasttext
    m=fasttext.load_model(os.path.join(os.path.dirname(fast_langdetect.__file__),'resources','lid.176.ftz'))
    ls={z.replace('__label__','') for x in T[::7] for z in m.predict(x,k=176,threshold=-1)[0]};sup=[l for l in L if l in ls];s=set(sup)
    t0=time.time();P=[m.predict(x,k=176) for x in T];ms=(time.time()-t0)/len(T)*1e3
    c=[[z.replace('__label__','') for z in p[0]] for p in P];out(sup,[x[0] if x else '' for x in c],[next((z for z in x if z in s),'') for x in c],ms)
if t=='langid':
    import py3langid as p
    p.classify('x');ls={str(x[0]) for x in p.rank('hello')};sup=[l for l in L if l in ls]
    t0=time.time();o=[str(p.classify(x)[0]) for x in T];ms=(time.time()-t0)/len(T)*1e3;p.set_languages(sup);out(sup,o,[str(p.classify(x)[0]) for x in T],ms)
if t=='lingua':
    from lingua import Language as G,LanguageDetectorBuilder as D
    c=lambda g:g.iso_code_639_1.name.lower() if g else ''
    A=[g for g in G.all()];sup=[l for l in L if l in {c(g) for g in A}]
    a=D.from_all_languages().with_preloaded_language_models().build();b=D.from_languages(*[g for g in A if c(g) in sup]).build()
    t0=time.time();[a.detect_language_of(x) for x in T[::40]];ms=(time.time()-t0)/len(T[::40])*1e3
    out(sup,[c(g) for g in a.detect_languages_in_parallel_of(T)],[c(g) for g in b.detect_languages_in_parallel_of(T)],ms)
