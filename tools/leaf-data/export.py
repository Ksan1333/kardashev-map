# 7. 枝ごとに、よく話題になる順に選んで data/leaf-*.js（題名と年）と data/note-*.js（短い説明）を書き出す
import pickle,math,re,json,collections,os,sys,subprocess
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from cats import CR
D=pickle.load(open('years.pkl','rb'))
CAP=dict(anime=2041,animov=900,manga=6500,lnovel=853,game=4800,arcade=509,online=500,console=140,board=333,tcg=47,tv=3600,tokusatsu=233,chara=600,toy=257,park=700,sportevent=1900,sport=1000,stadium=600,horse=1100,sportgame=190,idol=900,comic=500,enmoku=220,pachi=200,fest=1100,yokai=117,
film=8200,drama=4200,song=7600,album=5400,band=2000,classic=1900,opera=950,novel=4300,poem=766,book=1700,paint=1450,temple=1300,shrine=900,church=700,build=2000,museum=1600,theatre=500,font=350,fashion=430,award=800,
theorem=582,algo=116,law=1000,element=96,chem=773,mineral=240,quake=650,mammal=94,birdsp=56,reptile=79,fishsp=172,insect=312,plantsp=444,fossil=110,micro=63,gene=66,univ=2200,ruins=800,
asteroid=1487,comet=167,moon=325,exo=239,star=646,galaxy=212,sat=507,rocket=298,crewed=559,
car=1885,engine=362,race=550,moto=402,train=2200,line=1300,ship=700,plane=780,airline=700,bridge=1200,
soft=1259,lang=527,pc=584,phone=480,web=1200,mag=1300,news=1300,radio=1100,
battle=2700,warship=1600,warplane=950,gun=900,tank=450,missile=430,castle=800,spy=320,
lawact=1100,treaty=1400,party=1100,election=650,incident=1300,system=650,dynasty=950,flag=79,
company=2800,brand=1000,shop=1100,bank=850,job=700,disaster=650,farm=900)
# 年がわからないもの（落ち葉）
FALL=dict(plantsp=2200,insect=1000,birdsp=1500,mammal=520,reptile=520,fishsp=800,fossil=180,micro=260,dish=1250,sweet=560,drink=420,ingred=430,disease=800,drug=350,therapy=500,theorem=750,law=1100,chem=1700,gene=420,element=60,mineral=280,tool=900,machine=600,material=330,instr=280,tech=500,yokai=420,star=600,galaxy=80,job=500,font=700,sportgame=200,animal=300,breed=320,lawact=0,system=300,fashion=200,toy=100,board=80,quake=0,algo=120)
NGT=re.compile(r'セックス|SEX|淫|巨乳|おっぱい|痴漢|風俗|童貞|陰茎|膣|自慰|オナニ|緊縛|ヘンタイ|変態|性行為|売春|援助交際|強姦|殺し屋1|エロ|ヌード|全裸|愛人|不倫|処女|ソープ|自殺|首吊|心中')
QUOTE={'anime','animov','manga','lnovel','game','arcade','online','tv','film','drama','song','album','novel','poem','book','paint','opera','radio','board','mag','chara'}
def score(c,m,t,cid):
    c,cq=c
    if cid in QUOTE:
        # 題名がふつうの言葉のことがあるので、『』「」に入って出てくる数を主に見る
        c=cq*1.6+(min(c,cq*3+4)*.4 if len(t)>4 else 0)
    if re.search(r' ?[\((（].*[\))）]$',t): c=min(c,6)
    if len(t)<=2: c=min(c,30)
    return math.log(1+c)+.55*math.log(max(m,60)/400)
def phrase(b):
    b=re.sub(r'\s+',' ',b).strip().strip('、,')
    b=re.sub(r'^(?:.*?、)?(?=\d{4}年)','',b) if len(b)>46 and re.search(r'\d{4}年',b) else b
    while len(b)>46:
        i=b.find('、')
        if 0<=i<len(b)-14: b=b[i+1:]
        else: break
    if len(b)>46: b='…'+b[-45:]
    return b.replace('\n',' ').strip()
by=collections.defaultdict(list);no=collections.defaultdict(list);seen=set()
# 人が見て直した年（fix.txt）。「-」は載せない、「?」は年なし
from fixes import FIX,MES,ELE
def fixed(t,cid,r):
    b=re.sub(r' ?[\((（].*?[\))）]$','',t)
    if cid=='element' and b in ELE: return (ELE[b],0)
    m=re.match(r'M(\d+) \(天体\)$',t)
    if m and int(m.group(1)) in MES: return (MES[int(m.group(1))],0)
    v=FIX.get(t)
    if v is None: return r
    if v=='-': return '-'
    if v=='?': return None
    return (int(v.rstrip('~')),1 if v.endswith('~') else 0)
used=set()
# 親の節（いまの系統樹にある名前）を id に直す
js=r'''
const fs=require("fs"),vm=require("vm");const c={window:{},console};vm.createContext(c);
for(const f of ["treedata.js","treeadd.js","treeadd2.js","treeadd3.js"])vm.runInContext(fs.readFileSync(process.argv[1]+"/src/"+f,"utf8")+";this.TREE=typeof TREE!==\"undefined\"?TREE:this.TREE",c);
console.log(JSON.stringify(c.TREE.map(f=>[f.key,f.nodes.map(n=>[n[0],n[1].replace(/（.*?）/g,""),n[3]])])));'''
T={k:v for k,v in json.loads(subprocess.run(['node','-e',js,REPO],capture_output=True,text=True).stdout)}
NODE={n[1] for v in T.values() for n in v}
# 枝ごとの置き場所（分野、親の節の id。""＝幹から直接、"~x"＝別の枝の下）。葉の年が親より古いときは、画面側で先祖へさかのぼる
HOST={k:v for k,v in (x.split('=') for x in '''anime=ent:x_film animov=ent:x_film manga=ent:manga lnovel=ent:lightnovel game=ent:videogame arcade=ent:videogame online=ent:videogame console=ent:videogame board=ent:board tcg=ent:cards tv=ent:x_film tokusatsu=ent:x_film chara=ent: toy=ent: park=ent:themepark sportevent=ent:olympics sport=ent:football stadium=ent:oldoly horse=ent:horserace sportgame=ent:oldoly idol=ent:idol comic=ent:rakugo enmoku=ent:kabuki pachi=ent:pachinko fest=ent: yokai=culture:animism
film=culture:film drama=culture:tvdrama song=culture:pop album=culture:record band=culture:rock classic=culture:classical opera=culture:theater novel=culture:novel poem=culture:epic book=culture:lit paint=culture:art temple=culture:buddhism shrine=culture:shinto church=culture:christian build=culture:art museum=culture:museum theatre=culture:theater font=culture:lang fashion=culture:fashion award=culture: instr=culture:music
theorem=academia:math algo=academia:cs law=academia:physics element=academia:periodic chem=academia:chemistry mineral=academia:geology quake=academia:geology mammal=academia:biology birdsp=academia:biology reptile=academia:biology fishsp=academia:biology insect=academia:biology plantsp=academia:biology fossil=academia:evolution micro=academia:biology gene=academia:molbio univ=academia:university ruins=academia:history_s
asteroid=space:telescope comet=space:sky moon=space:x_galilean exo=space:exoplanet star=space:sky galaxy=space:telescope sat=space:sat rocket=space:rocket crewed=space:human
car=transport:car engine=transport:car race=transport:car moto=transport:motorbike train=transport:rail line=transport:rail ship=transport:boat plane=transport:plane airline=transport:airline bridge=transport:road
soft=info:~pc lang=info:~pc pc=info: phone=info:telephone web=info:internet mag=info:magazine news=info:news radio=info:radio
tool=tools:stone machine=tools:machinetool material=tools:plastic tech=tools:massprod
dam=energy:bigdam plant=energy:grid nuke=energy:nuclear
battle=war:spear warship=war:battleship warplane=war:warplane gun=war:musket tank=war:tank missile=war:missile castle=war:fort spy=war:guerrilla
lawact=politics:law treaty=politics:nation party=politics:moddem election=politics:suffrage incident=politics:king system=politics:bureau
dynasty=nations: flag=nations:
company=economy:company brand=economy:capitalism shop=economy:market bank=economy:bank
job=work:potter disaster=work:miner
disease=medicine:germ drug=medicine:pharma therapy=medicine:hospital
dish=food:cook sweet=food:sweets drink=food:beer ingred=food:ferment rest=food:restaurant
breed=agri:x_mendel animal=agri:dog farm=agri:farm'''.split())}
CR=[(HOST[c[1]].split(':')[0],)+tuple(c[1:3])+(HOST[c[1]].split(':')[1],)+tuple(c[4:]) for c in CR]
for c in CR: assert c[3]=='' or c[3][0]=='~' or any(n[0]==c[3] for n in T[c[0]]),c[:4]
# 手で足した「外せないもの」（add.txt）：枝と年は人が決める
ADD,AT=json.load(open('add.json'))
CI={c[1]:k for k,c in enumerate(CR)}
un=json.load(open('un2.json'));cc=[tuple(map(int,x.split())) for x in open('cnt4.txt')][-len(un):]
UC={x[1]:c for x,c in zip(un,cc)}
DUPN=set('お月見 CG 3D映画 コーラン 超高層建築物 トポロジー 手品 辞書 バレエ フリスビー 龍 日本円 ナチス ナチ党 YMO globe 二月革命 リボルバー Lisp Zoom 5G LTE NFC JSON PDF MPEG LED TR-808 ポリオ がん エイズ SARS アスピリン 炒飯 即席麺 スコップ のり マッハ 零戦 ノースフェイス 大英帝国 満州国 満州事変 星条旗 日章旗 新撰組 モサド 昆布 コーヒーハウス ガム お灸 そば 犬 タイム ELLE non-no anan ガロ 白樺 KISS アバ セイコー ダイソー 丸善 コピー機 弁慶号 天宮 髪 禅 教師 ガスト 龍'.split())
CNT={}
def add_items(D):
    out=[];seen=set()
    for d in D:
        if d[1] in ADD: CNT[d[1]]=(d[5],d[6],d[4]);continue
        out.append(d)
    for t,(cid,v) in ADD.items():
        if cid not in CI or v=='-': continue
        r=None if v=='?' else (int(v.rstrip('~')),1 if v.endswith('~') else 0)
        if t in AT:
            i,_,l,o,m=AT[t];c,mm,b=CNT.get(t) or (UC.get(t,(200,40)),m,None)
            if not b:
                q=re.sub(r'\([^()]*\)','',re.sub(r'\([^()]*\)','',l));q=q.split('。')[0];p=re.search(r'(?:とは|は)[、,]?\s*',q);b=q[p.end():] if p else q
            out.append((i,t,CI[cid],'',b[:120],c,m,r,2))
        elif r and '(' not in t and t not in DUPN: out.append((0,t,CI[cid],'','',(120,20),3000,r,2))
    return out
D=[d if len(d)>8 else d+(0,) for d in add_items(D)]
LOW=set('10億円 大好物 キュウ ダブルネーム 女と男 オアシズ 我が家 Machine Remote UNITED 1349 スウィート ガムラン アソシエイツ ガールズバンド ヴィジュアル系 じゅん ワード 最先端 アップダウン ブラザース 三遊派 千羽鶴 花野 誘惑 秘密 約束 未来 希望 青春 奇跡 運命 永遠 太陽 月光 風 海 空 夢 愛 心 命 光 影 道 旅 鏡 扉 翼 鍵 罠 嘘 涙 雪 雨 桜 花 春 夏 秋 冬 家族 友達 日記 手紙 物語 時代 世界 地球 大地 人間 母 父 子供 天使 悪魔'.split())
SPEC={'mammal','birdsp','reptile','fishsp','insect','plantsp','fossil','micro'}
for pid,t,k,w,body,c,m,r,hand in D:
    if NGT.search(t) or len(t)>44: continue
    cid=CR[k][1]
    if cid=='incident' and w.endswith('事件') and r and r[0]>1965 and c[0]<14: continue
    if cid in SPEC and r and r[0]>1965: r=None
    if t in FIX and not hand: used.add(t)
    if not hand: r=fixed(t,cid,r)
    if not hand and re.sub(r' ?\(.*\)$','',t) in NODE: continue
    if r=='-': continue
    x=(score(c,m,t,cid)+(1.3 if hand else 0)-(2.5 if t in LOW else 0),pid,t,phrase(body),r)
    (by if r else no)[cid].append(x)
S={};F={}
for f,cid,nm,p,rx,cap,yr in CR:
    S[cid]=sorted(by[cid],key=lambda x:-x[0])[:CAP.get(cid,cap)]
    F[cid]=sorted(no[cid],key=lambda x:-x[0])[:FALL.get(cid,0)]
if __name__=='__main__':
    print('直した',len(used),'手で足した',sum(1 for d in D if d[8]))
    n=sum(map(len,S.values()));m=sum(map(len,F.values()));print('葉',n,'落ち葉',m,'計',n+m)
    out=REPO+'/data';os.makedirs(out,exist_ok=True)
    B64='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
    al=[x[0] for v in list(S.values())+list(F.values()) for x in v];hi=max(al);lo=min(al)
    q=lambda s:B64[max(0,min(63,int((s-lo)/(hi-lo)*63.99)))]
    tot=0
    for fk in dict.fromkeys(c[0] for c in CR):
        L=[];N={}
        for f,cid,nm,p,rx,cap,yr in CR:
            if f!=fk or not(S[cid] or F[cid]): continue
            enc=lambda x:(f"{x[4][0]}{'~' if x[4][1] else ''}" if x[4] else '')+'\t'+q(x[0])+x[2]
            L.append([cid,nm,p,"\n".join(enc(x) for x in S[cid]),"\n".join(enc(x) for x in F[cid]),yr])
            N[cid]="\n".join(x[3] for x in S[cid]+F[cid])
        a='LEAFD('+json.dumps(fk)+','+json.dumps(L,ensure_ascii=False,separators=(',',':'))+');\n'
        b='LEAFN('+json.dumps(fk)+','+json.dumps(N,ensure_ascii=False,separators=(',',':'))+');\n'
        open(f'{out}/leaf-{fk}.js','w',encoding='utf8').write(a);open(f'{out}/note-{fk}.js','w',encoding='utf8').write(b)
        import gzip as gz
        cnt=sum(len(S[c[1]])+len(F[c[1]]) for c in CR if c[0]==fk);tot+=cnt
        print(fk,cnt,len(L),'枝','葉',len(a.encode())//1024,'KB gz',len(gz.compress(a.encode()))//1024,'説明',len(b.encode())//1024,'KB gz',len(gz.compress(b.encode()))//1024)
    print(tot)
