# 1. 記事ごとに、書き出し・「概要」「歴史」の最初の段落・本文の長さだけを残す（標準入力＝paragraphs-jawiki-20230403.json.gz）
import sys,gzip,json
src=gzip.GzipFile(fileobj=sys.stdin.buffer)
out=gzip.open('lead.jsonl.gz','wt',compresslevel=3,encoding='utf8')
cur=None;n=0;m=0
def flush():
    global n
    if cur and cur['l']:
        out.write(json.dumps([cur['id'],cur['t'],cur['l'][:700],cur['o'][:500],cur['n']],ensure_ascii=False)+'\n');n+=1
for line in src:
    m+=1
    d=json.loads(line)
    pid=d.get('pageid') or d.get('page_id')
    if cur is None or cur['id']!=pid:
        flush();cur={'id':pid,'t':d['title'],'l':'','o':'','n':0}
        if n%100000==0: print(n,m,d['title'],flush=True)
    t=d['text'];cur['n']+=len(t);s=d.get('section') or ''
    if d.get('html_tag') in ('table','li') : continue
    if s in ('__LEAD__','') or s is None:
        if len(cur['l'])<700: cur['l']+=t+' '
    elif any(k in s for k in ('概要','歴史','沿革','由来','発見','開発')) and len(cur['o'])<500: cur['o']+=t+' '
flush();out.close();print('done',n,m)
