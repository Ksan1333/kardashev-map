# 入口の地球（src/globe.js）で使うデータ src/globedata.json を作る。
#   python3 -I make_globe.py <land-50m.json> <earth-blue-marble.jpg> <cities.pbf> <出力>
# 海岸線：Natural Earth 1:50m（パブリックドメイン。npm の world-atlas 2.0.2 の land-50m.json）
# 陸の色：NASA Blue Marble（パブリックドメイン）を、図鑑の色 10 段階に置きかえたもの
# 街の灯り：GeoNames（CC BY 4.0）の人口の多い順。npm の all-the-cities 3.1.0 の cities.pbf
import sys,json,math,struct
import numpy as np
from PIL import Image,ImageFilter
LAND,BM,CIT,OUT=sys.argv[1:5]
A="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_"
def enc(v):                                   # 符号つきの整数 → 可変長（1文字6ビット、上の1ビットが「続く」）
    v=(v<<1)^(v>>31) if v>=0 else ((-v)<<1)-1
    s=""
    while True:
        d=v&31;v>>=5
        if v:s+=A[d|32]
        else:return s+A[d]
# ---- 海岸線 ----
t=json.load(open(LAND));sx,sy=t["transform"]["scale"];tx,ty=t["transform"]["translate"];arcs=[]
for a in t["arcs"]:
    x=y=0;o=[]
    for dx,dy in a:x+=dx;y+=dy;o.append((x*sx+tx,y*sy+ty))
    arcs.append(o)
def ring(ix):
    o=[]
    for i in ix:
        a=arcs[i] if i>=0 else arcs[~i][::-1];o+=a if not o else a[1:]
    return o
rings=[]
for g in t["objects"]["land"]["geometries"]:
    for poly in (g["arcs"] if g["type"]=="MultiPolygon" else [g["arcs"]]):
        for h,r in enumerate(poly):rings.append((h>0,ring(r)))

def unwrap(r):                                # 日付変更線をまたいでも経度が続くようにする
    if r[0]==r[-1]:r=r[:-1]
    o=[r[0]]
    for x,y in r[1:]:
        px=o[-1][0]
        while x-px>180:x-=360
        while x-px<-180:x+=360
        o.append((x,y))
    return o
def closed(r):                                # 極を囲む輪（南極大陸）は、極を通って閉じる
    d=r[0][0]-r[-1][0]
    if abs(d)<180:return r
    p=90 if sum(y for _,y in r)>0 else -90;e=r[0][0]+(360 if r[-1][0]>r[0][0] else -360);return r+[(e,r[0][1]),(e,p),(r[0][0],p)]
def area(r):
    s=0;r=closed(r)
    for (x0,y0),(x1,y1) in zip(r,r[1:]+r[:1]):s+=math.radians(x1-x0)*(math.sin(math.radians(y0))+math.sin(math.radians(y1)))/2
    return s*(180/math.pi)**2                 # 平方度（球面）
def dp(p,eps):                                # Douglas-Peucker（経度は緯度で縮める）
    keep=[False]*len(p);keep[0]=keep[-1]=True;st=[(0,len(p)-1)]
    while st:
        a,b=st.pop()
        if b-a<2:continue
        k=math.cos(math.radians(min(80,abs((p[a][1]+p[b][1])/2))));ax,ay=p[a][0]*k,p[a][1];bx,by=p[b][0]*k,p[b][1];L=math.hypot(bx-ax,by-ay);m,mi=0,0
        for i in range(a+1,b):
            x,y=p[i][0]*k,p[i][1];d=math.hypot(x-ax,y-ay) if L<1e-9 else abs((bx-ax)*(ay-y)-(ax-x)*(by-ay))/L
            if d>m:m,mi=d,i
        if m>eps:keep[mi]=True;st+=[(a,mi),(mi,b)]
    return [q for q,k in zip(p,keep) if k]
Q=20;out=[];n=0
for hole,r in rings:
    r=unwrap(r);ar=area(r)
    if abs(ar)<(.35 if hole else .06):continue
    j=len(r)//2;s=dp(r[:j+1],.09)[:-1]+dp(r[j:]+r[:1],.09)[:-1]
    if len(s)<3:continue
    # 向きをそろえる：陸は外から見て反時計回り、湖（穴）は時計回り
    if (area(s)>0)!=hole:s=s[::-1]
    q=[(round(x*Q),round(y*Q)) for x,y in s];q=[p for i,p in enumerate(q) if i==0 or p!=q[i-1]]
    if len(q)<3:continue
    out.append((hole,q));n+=len(q)
out.sort(key=lambda o:-len(o[1]))
coast=[]
for hole,q in out:
    s="!" if hole else "";px=py=0
    for x,y in q:s+=enc(x-px)+enc(y-py);px,py=x,y
    coast.append(s)
coast=" ".join(coast);print("rings",len(out),"points",n,"bytes",len(coast))
# ---- 街 ----
def rv(b,i):
    s=v=0
    while True:
        c=b[i];i+=1;v|=(c&127)<<s;s+=7
        if c<128:return v,i
def msg(b):
    i=0
    while i<len(b):
        k,i=rv(b,i);f,w=k>>3,k&7
        if w==0:v,i=rv(b,i)
        elif w==1:v=struct.unpack("<d",b[i:i+8])[0];i+=8
        elif w==2:l,i=rv(b,i);v=b[i:i+l];i+=l
        elif w==5:v=struct.unpack("<f",b[i:i+4])[0];i+=4
        else:raise SystemExit("wire")
        yield f,w,v
raw=open(CIT,"rb").read();i=0;C=[];lo=la=0
sg=lambda v:(v>>1)^-(v&1)
while i<len(raw):
    l,i=rv(raw,i);c={"p":0,"f":"","n":""}
    for f,w,v in msg(raw[i:i+l]):
        if f==2:c["n"]=v.decode()
        elif f==7:c["f"]=v.decode()
        elif f==9:c["p"]=v
        elif f==10:lo+=sg(v)
        elif f==11:la+=sg(v)
    i+=l;c["lo"]=lo/1e5;c["la"]=la/1e5;C.append(c)
C=[c for c in C if c["f"]!="PPLX"];C.sort(key=lambda c:-c["p"])
pick=[]
for c in C:                                   # 近すぎる街（同じ都市圏）は、いちばん大きいものだけ
    k=math.cos(math.radians(c["la"]))
    if any(abs(c["la"]-d["la"])<.35 and abs(c["lo"]-d["lo"])*k<.35 for d in pick):continue
    pick.append(c)
    if len(pick)>=1100:break
print("cities",len(pick),[c["n"] for c in pick[:12]],pick[399]["n"],pick[399]["p"],pick[-1]["p"])
city="".join(enc(round(c["lo"]*10))+enc(round(c["la"]*10)) for c in pick)
# ---- 陸の色：Blue Marble の色を、近い「図鑑の色」に置きかえる ----
REF=[ # (Blue Marble での色, 図鑑での色)
 ((24,38,10),(58,142,82)),((35,41,23),(80,158,90)),((47,51,28),(98,172,92)),((55,62,47),(86,154,96)),((62,64,36),(124,186,94)),
 ((73,72,38),(150,194,98)),((84,78,45),(178,198,100)),((97,80,50),(206,196,106)),((108,86,55),(220,194,110)),((115,74,48),(224,162,96)),
 ((127,107,75),(230,198,122)),((142,118,84),(224,186,118)),((152,124,87),(240,202,124)),((165,138,100),(246,210,136)),((192,160,121),(249,218,148)),((212,180,134),(251,226,164))]
ICE=(246,251,253);TUND=(178,188,138)
TW,TH=720,360
im=Image.open(BM).convert("RGB")
# 陸だけの平均（海の色を混ぜない）
from PIL import ImageDraw
mk=Image.new("L",im.size,0);d=ImageDraw.Draw(mk);W,H=im.size
def paint(d,R):                               # 経度がはみ出す分は、±360°ずらして描く
    for hole,r in sorted(R,key=lambda x:x[0]):
        q=closed(unwrap(r))
        for o in(-360,0,360):d.polygon([((x+o+180)/360*W,(90-y)/180*H) for x,y in q],fill=0 if hole else 255)
paint(d,rings)
mk2=Image.new("L",im.size,0);paint(ImageDraw.Draw(mk2),[(h,[(x/Q,y/Q) for x,y in q]) for h,q in out])
a=np.asarray(im).astype(np.float32);m=(np.asarray(mk)>0).astype(np.float32)[...,None]
def box(x):
    k=W//TW if W%TW==0 else None
    return np.asarray(Image.fromarray(x).resize((TW,TH),Image.BOX)) if k is None else x.reshape(TH,k,TW,k).mean((1,3))
num=np.stack([box((a[...,c]*m[...,0])) for c in range(3)],-1);den=box(m[...,0])[...,None]
col=num/np.maximum(den,1e-4);ok=den[...,0]>.12
# 海の画素は、いちばん近い陸の色で埋める（海岸線で切り抜くときに海の色が出ないように）
f=np.where(ok[...,None],col,0);w=ok.astype(np.float32)
for it in range(60):
    if w.min()>0:break
    nf=np.zeros_like(f);nw=np.zeros_like(w)
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):
        q=np.roll(w,(dy,dx),(0,1));nf+=np.roll(f*w[...,None],(dy,dx),(0,1));nw+=q
    e=(w==0)&(nw>0);f[e]=nf[e]/nw[e][:,None];w[e]=1
f[w==0]=(225,230,235)
f=np.asarray(Image.fromarray(np.clip(f,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32)
R=np.array([r for r,_ in REF],np.float32);x=f.reshape(-1,1,3)-R[None];ix=(x*x).sum(-1).argmin(1).reshape(TH,TW).astype(np.uint8)
lat=90-(np.arange(TH)+.5)/TH*180;lon=(np.arange(TW)+.5)/TW*360-180;LO,LA=np.meshgrid(lon,lat)
white=f.min(-1)>128;gray=(f.max(-1)-f.min(-1)<26)&(f.min(-1)>95)
# 氷床だけを白に。冬の雪で白い北の陸は、ツンドラの色にする
ice=(LA<-60)|((LO>-73)&(LO<-11)&(LA>59.6)&(f.min(-1)>150))|((LA>75.5)&white)
# 樹木限界：シベリアは北緯 68°前後（東の端は 63°）、カナダはハドソン湾のまわりで 58°まで下がる
tree=np.interp(LO,[-180,-165,-150,-135,-115,-95,-80,-65,-55,-40,5,30,60,110,150,165,180],[62,63,68,69,66,60,57,57,55,60,69,69,67,70,69,65,62])
ix[(white|gray)&(np.abs(LA)>45)]=3
ix[(white|gray)&(LA>tree)]=len(REF)+1
ix[(LA>tree+1)&(ix<len(REF))]=len(REF)+1
ix[ice]=len(REF)
ix[(white|gray)&(np.abs(LA)<=50)]=11
pal=[c for _,c in REF]+[ICE,TUND]
g=Image.fromarray(ix,"L")
for k in(5,7,5):                              # まわりの多数決で、細かい点をまとめる
    a3=np.pad(np.asarray(g),((k//2,)*2,(0,0)),"edge");a3=np.concatenate([a3[:,-(k//2):],a3,a3[:,:k//2]],1)
    cnt=np.zeros((len(pal),TH,TW),np.int16)
    for q in range(len(pal)):
        b=(a3==q).astype(np.int32).cumsum(0).cumsum(1);b=np.pad(b,((1,0),(1,0)));cnt[q]=(b[k:,k:]-b[:-k,k:]-b[k:,:-k]+b[:-k,:-k])[:TH,:TW]
    g=Image.fromarray(cnt.argmax(0).astype(np.uint8),"L")
g=Image.fromarray(np.asarray(g),"P");g.putpalette(sum((list(c) for c in pal),[]))
# ---- 浅い海：岸からの近さで 3 段に分ける ----
den2=np.asarray(mk2.resize((TW,TH),Image.BOX))/255;wide=np.concatenate([(den2>.05)]*3,1);se=np.zeros((TH,TW),np.uint8)
yy=np.arange(TH);cs=np.maximum(.14,np.cos(np.radians(90-(yy+.5)/2)))
acc=[np.zeros((TH,TW),bool),np.zeros((TH,TW),bool)]
cum=np.pad(wide.astype(np.int32),((0,0),(1,0))).cumsum(1)
for k,deg in enumerate((1.15,2.5)):
    rr=int(round(deg*2))
    for dy in range(-rr,rr+1):
        hw=np.sqrt(max(0,(deg*2)**2-dy*dy))/cs
        src=np.clip(yy+dy,0,TH-1);w=np.minimum(hw,TW-1).astype(int)
        for y in range(TH):
            c0=cum[src[y]];x0=np.arange(TW)+TW;acc[k][y]|=(c0[x0+w[y]+1]-c0[x0-w[y]])>0
se[acc[1]]=1;se[acc[0]]=2
import io,base64
b=io.BytesIO();g.save(b,"PNG",optimize=True,bits=5);print("tex",len(b.getvalue()))
g.convert("RGB").save(OUT+".png")
q=Image.fromarray(se,"P");q.putpalette([47,138,214, 86,168,228, 122,194,238]);b2=io.BytesIO();q.save(b2,"PNG",optimize=True,bits=2);print("sea",len(b2.getvalue()))
json.dump({"coast":coast,"city":city,"sea":"data:image/png;base64,"+base64.b64encode(b2.getvalue()).decode(),"tex":"data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()},open(OUT,"w"),separators=(",",":"));print("out",len(open(OUT).read()))
