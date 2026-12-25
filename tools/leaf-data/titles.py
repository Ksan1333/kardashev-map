# 5. 候補の題名の一覧（scan に渡す）。後ろに、分類できなかった長い記事（un2.json）も足して、どれくらい話題になるかを数える
import gzip,json
n=0
with open('titles.tsv','w',encoding='utf8') as o:
    for f in ('cand.jsonl.gz','cand2.jsonl.gz'):
        for l in gzip.open(f,'rt',encoding='utf8'):
            j=json.loads(l);o.write(f"{j[0]}\t{j[1]}\n");n+=1
    u=json.load(open('un2.json'))
    for x in u: o.write(f"0\t{x[1]}\n")
print(n,len(u))
