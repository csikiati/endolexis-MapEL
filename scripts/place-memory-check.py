"""Does the memory of a place forecast how the next arrival there feels,
beyond how Olvasó felt just before arriving?

    python3 scripts/place-memory-check.py <dir>    (needs numpy)

<dir> is the DUMP of scripts/observe-runs.test.ts. The place memory is rebuilt
with the body's own rule (PLACE_RATE). Looked at after the test, not predicted.
"""
import collections, glob, json, sys
import numpy as np
g=collections.defaultdict(list)
for f in glob.glob(sys.argv[1] + '/*.json'):
    d=json.load(open(f))
    if d['policy']not in('wanting','place-chance'):continue
    s=d['s'];m={};A=[];B=[];Y=[]
    for i in range(1,len(s)):
        p=s[i][0]
        if p==s[i-1][0]:continue
        y=s[i][5]
        if p in m: A.append(s[i-1][5]);B.append(m[p][0]);Y.append(y)
        v,n=m.get(p,(0,0));n+=1;m[p]=(v+max(1/n,.1)*(y-v),n)
    A,B,Y=map(np.array,(A,B,Y));o=np.ones_like(A)
    r2=lambda X:1-((Y-X@np.linalg.lstsq(X,Y,rcond=None)[0])**2).sum()/((Y-Y.mean())**2).sum()
    a=r2(np.c_[o,A]);b=r2(np.c_[o,A,B]);g[d['corpus'],d['policy']].append((a,b-a,np.corrcoef(B,Y)[0,1],len(Y)))
for k,v in sorted(g.items()):print(k,'R2 feeling just before %.3f, added by place memory %.4f, corr memory-arrival %.2f, n %d'%tuple(np.mean(v,0)))
