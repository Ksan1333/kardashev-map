# 6. 記事ごとに年を決める（定義文の年 → 「設立」「公開」などの言葉が付いた年の順。範囲外・人物・廃止や改称の年は使わない）
# 記事ごとに「年」と「重要さ」を決め、枝ごとに重要な順に選ぶ
import gzip,json,re,collections,math,sys,pickle
from cats import CR
NOW=2023
# 年：紀元前・世紀も読む。返すのは (位置, 年, おおよそか)
RY=re.compile(r'(紀元前|BC ?|B\.C\. ?|前)?(?<![\d.,])(\d{1,4})(?:年(?!代|間|後|以上|前|生|制|ぶり|齢|目|連続|型|度版)|年代)|(紀元前|前)?(\d{1,2})世紀')
def years(t):
    o=[]
    for m in RY.finditer(t):
        if m.group(2):
            y=int(m.group(2));ap=t[m.end()-2:m.end()]=='年代'
            if m.group(1):
                y=-y
            elif y<100: continue   # 「3年」「15年」は年数や元号
            o.append((m.start(),y+(5 if ap else 0),ap,m.end()))
        else:
            c=int(m.group(4));y=-(c*100-50) if m.group(3) else c*100-50
            o.append((m.start(),y,True,m.end()))
    return o
VW=re.compile(r'公開|発売|放送|放映|発表|連載|リリース|刊行|出版|配信|稼働|製作|制作|製造|登場|発行|初演|作曲|完成|作られ|描かれ|デビュー|開発|封切|掲載|開始|執筆|書かれ|打ち上げ|就役|進水|竣工|初飛行|導入|運行|販売|制定|採用|設計|成立|録音|建造|投入|サービス|正式|創業|誕生|結成|創刊|生産|編纂|撰|著|収録|催|行われ|始')
VF=re.compile(r'設立|創立|創業|創建|開業|開設|開園|開館|開校|開学|開通|竣工|完成|結成|設置|建立|建設|建て|築城|築か|築造|築い|造営|発足|創刊|開始|制定|公布|施行|成立|建国|創設|開場|開港|開局|始ま|始め|締結|生まれ|開基|創始|誕生|オープン|開山|勧請|鎮座|供用|築|建造|採用|発布|結党|開かれ|起源|創部|できた|設けられ|開催|整備|発行|独立|登録|開宗|起こ|旗揚')
VD=re.compile(r'発見|提唱|発表|命名|証明|提案|導入|開発|合成|単離|発明|報告|定義|記載|考案|見つか|観測|同定|承認|登録|発掘|示し|予想|予言|確認|出版|論文|作出|育成|品種|選抜|交配|発売|分離|特定|記述|初めて|名付け|実用化|調査|指定|認定|打ち上げ|始')
VE=re.compile(r'発生|起き|起こ|行われ|開催|勃発|締結|採択|始ま|戦|墜落|衝突|公布|成立|実施|調印|開か|発効|開始|襲|上陸|発足|組閣|判決|発覚')
VO=re.compile(r'考案|発売|誕生|始ま|始め|作られ|生まれ|登場|発明|開発|商品化|起源|伝わ|伝来|記録|文献に|記述が|初見|創業|売り出|広まっ|成立|編み出|創作|創始|製造|特許|発行|制作|製作|販売')
NO=re.compile(r'登録|選定|認定|選ばれ|指定|時点|調査|統計|放送|公開|ブーム|無形|受賞|消費|生産量|輸入|発生|廃止|まで|現在|農林水産省|文化庁|百選')
VB={'w':VW,'f':VF,'d':VD,'e':VE,'n':VD,'o':VO}
MIN={'anime':1907,'animov':1908,'manga':1830,'lnovel':1975,'game':1958,'arcade':1966,'online':1980,'console':1972,'tcg':1990,'tv':1936,'tokusatsu':1930,'chara':1700,'park':1500,'sportevent':-776,'sport':1820,'stadium':-600,'horse':1700,'idol':1960,'comic':1900,'pachi':1970,'film':1888,'drama':1937,'song':900,'album':1900,'band':1900,'opera':1590,'museum':1500,'quake':-2000,'asteroid':1801,'exo':1988,'sat':1957,'rocket':1926,'crewed':1951,'car':1769,'engine':1860,'race':1894,'moto':1817,'train':1804,'line':1800,'plane':1780,'airline':1900,'soft':1950,'lang':1840,'pc':1830,'phone':1973,'web':1980,'mag':1660,'news':1600,'radio':1920,'warplane':1909,'gun':1300,'tank':1903,'missile':1860,'party':1750,'theorem':-600,'algo':-300,'chem':1500,'element':1650,'gene':1650,'micro':1670,'fossil':1750,'nuke':1945,'drug':1500,'brand':1300,'award':1700,'font':-3300,'dam':-2000,'plant':600,'shop':700,'bank':-700,'company':500,'disaster':1500,'comet':-300,'moon':1610,'galaxy':900,'star':-300,'toy':-3000,'breed':1000,'orchestra':1500,'theatre':1500,'therapy':-500,'job':-1000,'animal':1000,'warship':1400}
CENT=re.compile(r'世紀')
STRICT={'f':re.compile(r'設立|創立|創業|創建|開業|開設|開園|開館|開校|開学|開通|竣工|完成|結成|建立|築城|築かれ|築造|発足|創刊|創設|開場|開港|開局|開基|創始|開山|鎮座|勧請|成立|建国|公布|制定|発布|結党|オープン|誕生|供用|運行を開始|運行開始|放送を開始|営業を開始|建てられ|建設され|造られ|造営|設置|始まっ|始まり|開催され|発行を開始|創部|旗揚げ|施行'),
 'p':re.compile(r'発売|製造|生産|販売|登場|デビュー|投入|公開|リリース|開発|就役|進水|竣工|初飛行|打ち上げ|採用|配備|運用|導入|制定|発表|サービス|開始|設計|建造|起工|制式')}
CORE=re.compile(r'創業|創立|設立され|設立し|開業|創刊|開局|開港|開場|開園|開館|結成|創建|発足|誕生|第1回|第一回|始ま')
LONG=re.compile('company|news|airline|line|shop|bank|sport|stadium|museum|univ|mag|award|horse|park|fest|build')
EVENT=re.compile(r'第1回|第一回|創設|始ま|初めて|開始|創始|設立|誕生|前身|初開催|発足|創立|スタート')
CUR={'w':''}
NEG=re.compile(r'廃止|閉鎖|解散|合併|閉店|閉館|閉園|閉校|廃線|休止|終了|統合|移転|改称|破綻|倒産|消滅|廃業|引退|退役|沈没|除籍|撤退|焼失|解体|滅亡|閉局|休刊|廃刊|売却|買収|譲渡|民営化|改組|再編|改名|改築|再建|復元|指定|登録|続編|前作|原作|受賞|現在|まで|時点')
PROD={'car','engine','race','moto','train','ship','plane','warship','warplane','gun','tank','missile','soft','lang','pc','phone','web','machine','sat','rocket','console','brand','tool','instr','material','tech','drug'}
def body_year(def_,mn,yr,centok):
    """定義文（最初の文）の年。範囲（AからBまで）は始まりを取る"""
    ys=[y for y in years(def_) if mn<=y[1]<=NOW and (centok or not (y[2] and '世紀' in def_[y[0]:y[3]]))]
    if not ys: return None
    def neg(y):
        q=def_[y[3]:y[3]+26];n=NEG.search(q)
        if not n: return False
        v=(STRICT['f'] if yr=='f' else VB[yr]).search(q);return not v or n.start()<v.start()
    for i,y in enumerate(ys[:-1]):
        gap=def_[y[3]:ys[i+1][0]]
        if re.search(r'から|より|〜|～|-|ー|–',gap) and len(gap)<30: return y[1],y[2]
    ys=[y for y in ys if not neg(y)]
    if not ys: return None
    y=ys[-1]
    if yr=='f' and not STRICT['f'].search(def_[y[3]:]) and not re.match(r'(?:\d+月|\d+日)*の',def_[y[3]:]): return None
    return y[1],y[2]
def pick(k,lead,ov,paras):
    f,cid,nm,p,rx,cap,yr=CR[k];mn=MIN.get(cid,-5000);V=VB[yr];centok=yr in('f','e','d') or cid in('novel','book','paint','poem','song','opera','classic','tool','dish','sweet','drink','ingred','instr','material','fashion','toy','sportgame','enmoku','yokai')
    e=lead.find('。');d0=lead[:e] if 0<e<260 else lead[:200]
    if yr not in('n','o'):
        r=body_year(d0,mn,yr,centok)
        if r: return r
    def scan(t,lim):
        t=t[:lim];ys=[y for y in years(t) if mn<=y[1]<=NOW]
        if not centok: ys=[y for y in ys if not (y[2] and '世紀' in t[y[0]:y[3]])]
        return t,ys
    def hits(t,ys,V):
        o=[]
        for s,y,a,e in ys:
            q=t[e:e+45];d=q.find('。');q=q[:d] if d>=0 else q
            v=V.search(q)
            if not v: continue
            n=NEG.search(q)
            if n and n.start()<v.start(): continue
            o.append((y,a))
        return o
    hist=[x for s,x in paras if re.search('概要|歴史|沿革|由来|発見|開発|創|経緯|起源|来歴|特徴|誕生|背景|略歴|年表',s)]
    if yr=='f' or cid in('sportevent',) or (cid=='horse' and re.search('競走$|レース$',CUR['w'])):
        # 作られた・始まった年：はっきりした動詞の付いた年のうち、いちばん古いもの
        C1=STRICT['f'] if yr=='f' else EVENT
        o=[];o2=[]
        for q,lim in [(lead,520)]+[(x,900) for x in ([ov] if ov else [])+hist[:3]]:
            t,ys=scan(q,lim);h=hits(t,ys,C1)
            if q is lead: o=h
            else: o2+=hits(t,ys,CORE) if o else h
        if o:
            r=min(o);z=[x for x in o2 if x[0]<r[0]-3 and not x[1]]
            return min(z) if z and LONG.search(cid) else r
        if o2: return min(o2)
        if yr=='f': return None
    if cid in PROD:
        for q,lim in [(lead,420)]+[(x,700) for x in ([ov] if ov else [])+hist[:2]]:
            t,ys=scan(q,lim);h=hits(t,ys,STRICT['p'])
            if h: return min(h)
        t,ys=scan(lead,300)
        return None if not ys or NEG.search(lead[ys[0][3]:ys[0][3]+20]) else (ys[0][1],ys[0][2])
    if yr=='o':
        # 食べ物・道具など：できた・広まった・記録に出た、とはっきり書かれた年だけを使う
        o=[]
        for q,lim in [(lead,420)]+[(x,800) for x in ([ov] if ov else [])+hist[:3]]:
            t,ys=scan(q,lim)
            for s,y,a,e in ys:
                z=t[e:e+34];d=z.find('。');z=z[:d] if d>=0 else z;v=VO.search(z);n=NO.search(z)
                if v and not(n and n.start()<v.start()+6): o.append((y,a))
            if o: return min(o)
        return None
    t,ys=scan(lead,420);h=hits(t,ys,V)
    if h: return h[0]
    if ys and yr in('w','e'): return ys[0][1],ys[0][2]
    if yr=='n': return None
    for q in ([ov] if ov else [])+hist:
        t,ys=scan(q,900);h=hits(t,ys,V)
        if h: return min(h) if yr=='d' else h[0]
    if yr=='d':
        t,ys=scan(lead,420)
        if ys: return ys[0][1],ys[0][2]
    return None
PER=re.compile(r'\d{3,4}年(?:\([^)]{1,12}\))? ?\d{1,2}月\d{1,2}日(?:\([^)]{1,24}\))? ?[-–—〜~]')
PW=re.compile(r'選手|ライダー|レーサー|出身|俳優|歌手|監督|政治家|軍人|学者|作家|画家|武将|大名|公家|皇族|王族|女優|タレント|声優|漫画家|実業家|棋士|力士|僧侶|僧|騎手|貴族|伯爵|公爵|国王|君主|弁護士|医師|教授|アイドル|芸人|モデル|アナウンサー')
MATH=re.compile(r'数学|数論|幾何|代数|解析|論理|計算|確率|統計|位相|集合|定理|数列|整数|素数|多面体|図形|曲線|行列|微分|積分|関数|方程式|グラフ理論|パラドックス|公理|級数|力学|物理|測度|多項式')
SP=re.compile(r'[A-Z][A-Za-zéüöäçøåßñíáóè\.\-]+(?:(?: ?(?:&|et|in|,)? ?)[A-Z][A-Za-zéüöäçøåßñíáóè\.\-]+)*(?: et al\.?)?,? \(?((?:1[78]|19|20)\d\d)\)?')
NAME=re.compile(r'((?:1[78]|19|20)\d\d)年[^。]{0,60}(?:新種|記載され|命名|学名)')
CID={c[1]:k for k,c in enumerate(CR)}
DAY=re.compile(r'\d{3,4}年(?:\([^)]{1,12}\))? ?\d{1,2}月\d{1,2}日(?:\([^)]{1,24}\))? ?[-–—〜~]')
YR=re.compile(r'\d{3,4}年(?:\([^)]{1,12}\))? ?[-–—〜~] ?(?:\d{3,4}年|没年|\?)')
def refine(pid,t,k,w,body,lead):
    """2回目に拾った記事のうち、枝がちがうものを直す・落とす（None）"""
    c=CR[k][1];b=body+' '+lead[:200]
    if DAY.search(lead[:190]) and c not in('ship','warship'): return None
    if YR.search(lead[:110]) and re.match(r'^[一-龥々]{2,5}$|^[ァ-ヶー]+(?:・[ァ-ヶー]+)+$',t) and c not in('ship','dynasty','news','mag','band','war','battle','incident','company'): return None
    if re.match(r'^[\d.,]+$',t): return None
    if c=='idol' and 'アイドル' not in b: return None
    if c=='star' and not re.search('星|銀河|天体',b): return None
    if c=='star' and re.search(r'座$',t) and not re.search('星座|天の',b): return None
    if c=='classic' and not re.search('曲|音楽|演奏|作曲|舞曲',b): return None
    if c=='classic' and re.search('漫画|ゲーム|小説|文学|映画',body[:60]): return None
    if c=='board' and re.search('ゲーム',b) and not re.search('ボード|カード|盤|遊び|卓上|テーブル|サイコロ|駒|トランプ|将棋|囲碁|遊戯',b): return CID['game']
    if c=='anime' and not re.search('アニメ',b): return None
    if c=='film' and not re.search('映画',b): return None
    if c=='galaxy' and not re.search('銀河|クエーサー|天体',b): return None
    if c=='moon' and not re.search('衛星|惑星|クレーター|環',body): return None
    if c=='crewed' and not re.search('宇宙|軌道|月',b): return None
    if c=='rocket' and not re.search('ロケット|打ち上げ|宇宙',b): return None
    if c=='car' and (re.search('サウンドトラック|レースウェイ|スピードウェイ|サーキット|アルバム|楽曲|収録|シングル',t+body) or not re.search('自動車|車|バス|トラック',b)): return None
    if c=='mineral' and (re.search(r'(山|岳|島|高原)( \(.*\))?$',t) or re.search(r'(山|岳|島|高原|火山)$',body)): return None
    if c=='airline' and not re.search('航空|空港|飛行場|ヘリポート',body): return None
    if c=='plane' and not re.search('機|航空|飛行',body): return None
    if c=='ship' and not re.search('船|舶|艇|丸|艦',body): return None
    if c=='insect' and re.search('哺乳|げっ歯|爬虫|伝説|神',b): return None
    if c=='mammal' and not re.search('哺乳|動物|獣|属|科',b): return None
    if c=='quake' and not re.search('地震|台風|津波|噴火|雨|嵐|水害|ハリケーン|竜巻|災害',body+t): return None
    if c=='opera' and not re.search('オペラ|ミュージカル|戯曲|舞台|歌劇|バレエ|演劇|喜劇|悲劇',b): return None
    if c=='bridge' and not re.search('橋|道|トンネル|運河|港|バイパス|街道',body): return None
    if c=='comic' and not re.search('お笑い|漫才|コント|コンビ|トリオ',b): return None
    if c=='horse' and not re.search('馬|競走',b): return None
    if c=='toy' and not re.search('玩具|おもちゃ|人形|模型|遊び|フィギュア|ミニカー|プラモデル|ドール|ぬいぐるみ|ロボット',b): return None
    if c=='band' and not re.search('バンド|ユニット|グループ|音楽|デュオ|ボーカル',b): return None
    if c=='award' and not re.search('賞|勲章|褒章|メダル|コンクール|コンテスト',b): return None
    if c=='theorem' and re.search('遊び|ゲーム|駅|選手',body): return None
    if c=='soft' and re.search('楽曲|曲|アルバム',body): return None
    if c=='web' and re.search('レコード|バス|市$',body[-30:]): return None
    return k
if __name__=='__main__':
    cnt=[tuple(map(int,x.split())) for x in open('cnt4.txt')]
    cand=[json.loads(l) for f in ('cand.jsonl.gz','cand2.jsonl.gz') for l in gzip.open(f,'rt',encoding='utf8')]
    n1=sum(1 for _ in gzip.open('cand.jsonl.gz','rt',encoding='utf8'))
    assert len(cnt)>=len(cand)
    want={d[0] for d in cand};P=collections.defaultdict(list)
    for l in open('years.tsv',encoding='utf8',errors='replace'):
        p,s,t=l.rstrip('\n').split('\t',2);p=int(p)
        if p in want and len(P[p])<12: P[p].append((s,t[:900]))
    out=[];st=collections.Counter()
    for i,(pid,t,k,w,body,lead,ov,m) in enumerate(cand):
        if i>=n1:
            k=refine(pid,t,k,w,body,lead)
            if k is None: continue
        if PER.search(lead[:170]) and PW.search(lead[:260]): continue
        if CR[k][1]=='theorem' and not MATH.search(body+lead[:180]): continue
        yr=CR[k][6];r=None
        if yr=='n':
            for s,x in P.get(pid,[]):
                q=NAME.search(x)
                if q: r=(int(q.group(1)),False);break
                q=SP.search(x)
                if q and not re.search('文献|脚注|出典|参考',s): r=(int(q.group(1)),False);break
        else: CUR['w']=w;r=pick(k,lead,ov,P.get(pid,[]))
        st[(CR[k][1],r is not None)]+=1
        out.append((pid,t,k,w,body,cnt[i],m,r))
    pickle.dump(out,open('years.pkl','wb'))
    print(' '.join(f"{c}:{st[(c,True)]}/{st[(c,True)]+st[(c,False)]}" for c in [x[1] for x in CR]))
