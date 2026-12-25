# 系統樹の葉のデータの作り方

作業用の空のフォルダーで、順に動かす（元のデータは約1.5GB、途中のファイルを合わせて約4GB。全部で30分ほど）。`T` はこのフォルダー。

```
# 元のデータ：github.com/singletongue/wikipedia-utils の Release 2023-04-03 にある paragraphs-jawiki-20230403.json.gz を para.json.gz という名前で置く
python T/lead.py < para.json.gz      # 1. 記事ごとの書き出し → lead.jsonl.gz
python T/kinds.py                    # 2. 定義文と種類の言葉 → def.jsonl.gz
python T/classify.py                 # 3. cats.py の規則で枝に分ける → cand.jsonl.gz
python T/rescue.py                   # 4. 落ちた記事を拾い直す → cand2.jsonl.gz、un2.json
python T/titles.py && gcc -O3 -march=native -o scan T/scan.c
gzip -dc para.json.gz | ./scan titles.tsv years.tsv cnt4.txt   # 5. 題名がいくつの記事に出るかを数え、年のある段落を書き出す
python T/pickadd.py                  # 5'. add.txt の記事を拾う → add.json
python T/leaves.py                   # 6. 年を決める → years.pkl
python T/export.py                   # 7. 選んで data/ に書き出す（節目の名前は src/tree*.js から読む）
```

| 直したいこと | 直す所 |
|---|---|
| 年のまちがい・載せたくないもの | `fix.txt`（`題名=年`、`-`＝載せない、`?`＝年なし、`~`＝およそ。空白は `_`） |
| 足りない大事なもの | `add.txt`（`枝のid: 題名=年 …`） |
| 枝の種類・数・置き場所 | `cats.py`（規則）、`export.py` の `CAP`・`FALL`・`HOST` |

`cats.py` の行の順番を変えたときは、3 からやり直す（途中のファイルが行の番号を持っている）。`fix.txt` と `add.txt` だけなら 5' と 7 でよい。終わったら `node build.js`。
