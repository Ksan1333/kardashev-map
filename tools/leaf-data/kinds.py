# 2. 書き出しの文から、「〜は、…の映画である」のような定義文と、最後の名詞（種類）を取り出す
import gzip,json,re,collections
C=collections.Counter();ex={}
def strip_par(s):
    # 入れ子の括弧を外す
    o=[];d=0
    for ch in s:
        if ch in '((（':d+=1
        elif ch in '))）':
            if d:d-=1
        elif d==0:o.append(ch)
    return ''.join(o)
n=0;nd=0
out=gzip.open('def.jsonl.gz','wt',compresslevel=3,encoding='utf8')
for line in gzip.open('lead.jsonl.gz','rt',encoding='utf8'):
    i,t,l,o,m=json.loads(line);n+=1
    s=strip_par(l[:600]);s=re.sub(r'\s+',' ',s)
    k=s.find('。');q=s[:k] if k>0 else s[:160]
    # 「は、」「とは、」の後ろ
    p=re.search(r'(?:とは|は)[、,]?\s*',q)
    if not p: continue
    body=q[p.end():]
    body=re.sub(r'(のこと|のひとつ|の一つ|の1つ|の一種|の一)?(である|です|であり|であった|だった|をいう|を指す|のこと|とされる)*$','',body)
    # 最後の名詞句（最後の「の」「た」「する」「、」以降）
    w=re.split(r'(?:の|、|た|する|な|る|いる|ある|による|ない|・|,|であり|で|び)',body)[-1]
    nd+=1
    C[w]+=1;ex.setdefault(w,t)
    out.write(json.dumps([i,t,w,body[:120],l[:420],o[:260],m],ensure_ascii=False)+'\n')
out.close()
print(n,nd,len(C))
open('kinds.txt','w').write('\n'.join(f'{c}\t{w}\t{ex[w]}' for w,c in C.most_common(6000)))
print(' '.join(f'{w}:{c}' for w,c in C.most_common(420)))
