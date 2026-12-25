# 5'. add.txt（人が選んだ「外せないもの」：枝の id: 題名=年 …）の記事を lead.jsonl.gz から拾って add.json にする
import re,gzip,json,os,collections
HERE=os.path.dirname(os.path.abspath(__file__));A=collections.OrderedDict()
for l in open(os.path.join(HERE,'add.txt'),encoding='utf8'):
    m=re.match(r'(\w+): ',l)
    if not m: continue
    for w in l[m.end():].split():
        if '=' in w:
            k,v=w.rsplit('=',1);A.setdefault(k.replace('_',' '),(m.group(1),v))
T={}
for l in gzip.open('lead.jsonl.gz','rt',encoding='utf8'):
    j=json.loads(l)
    if j[1] in A: T[j[1]]=j
json.dump([A,T],open('add.json','w'),ensure_ascii=False);print('手で足す',len(A),'本文あり',len(T))
