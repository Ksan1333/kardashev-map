# 3. 定義文の最後の名詞を cats.py の規則に当てて、枝（種類）に分ける。個人・性的な内容・犯罪や自殺の記事は除く
import gzip,json,re,collections,sys
from cats import CR
KATA=re.compile(r'[ァ-ヶー]');KAN=re.compile(r'^[一-龥々]+$')
NG=re.compile(r'アダルト|18禁|成人向け|成年向け|ポルノ|ピンク映画|日活ロマン|性風俗|官能|AV女優|アダルトビデオ|エロティック|R18|R-18|ボーイズラブ|美少女ゲーム|エロゲ|性的|わいせつ|売春|ストリップ|殺人|強姦|誘拐|レイプ|監禁|死体|通り魔|死刑囚|虐待|心中|自殺|リンチ|人質|殺害|強盗|暴行|不審死|変死|いじめ|遺体|行方不明|ひき逃げ|逮捕|容疑|冤罪|事故死|餓死|人身|児童|失踪|中毒死|放火|銃撃|立てこもり|通称.{0,6}組$')
NGT=re.compile(r'一覧|登場人物|曖昧さ|^\d+年|年表|の歴史$|^Category|年の[ァ-ヶ]|系統の|番台|バス停|選挙区')
def ok(m,w):
    g=m.group(0);s=m.start()
    if s==0: return True
    if len(g)==1: return False
    if len(g)==2: return bool(KAN.match(g)) and not KATA.match(g[0])
    if KATA.match(g[0]) and KATA.match(w[s-1]): return w[s-1]=='・' 
    return True
def cls(w):
    best=None
    for k,(f,i,n,p,rx,cap,yr) in enumerate(CR):
        m=rx.search(w)
        if m and ok(m,w):
            q=(m.start()==0,len(m.group(0)))
            if best is None or q>best[0]: best=(q,k)
    return None if best is None else best[1]
if __name__=='__main__':
    memo={};cnt=collections.Counter();un=collections.Counter()
    out=gzip.open('cand.jsonl.gz','wt',compresslevel=3,encoding='utf8')
    for line in gzip.open('def.jsonl.gz','rt',encoding='utf8'):
        i,t,w,body,l,o,m=json.loads(line)
        w=w.strip()
        if not w: continue
        if w not in memo: memo[w]=cls(w)
        k=memo[w]
        if k is None: un[w]+=1;continue
        if NGT.search(t) or NG.search(t) or NG.search(l[:220]): continue
        cnt[k]+=1
        out.write(json.dumps([i,t,k,w,body,l,o,m],ensure_ascii=False)+'\n')
    out.close()
    print(sum(cnt.values()))
    print(' '.join(f"{CR[k][1]}:{c}" for k,c in sorted(cnt.items())))
    json.dump(un.most_common(3000),open('un.json','w'),ensure_ascii=False)
