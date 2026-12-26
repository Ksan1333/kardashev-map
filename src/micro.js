/* ---------- ミクロの世界（生き物→細胞→分子→原子→クオーク→…→描けない底） ----------
   絵はすべて2Dの図案（plate*.js）。ここでは段階の移動・一覧・説明・拡大だけを受けもつ。 */
// それぞれの見出しと説明
const MXT={
 bodyall:["人の体（主な器官）", "体は約37兆個の細胞からできている（2013年の推定）。脳は体重の約2%なのに、エネルギーの約20%を使う。腸の長さは小腸だけで約6〜7m。"],
 heart:["心臓", "握りこぶしほどの大きさ（約250〜350g）。1分間に約60〜80回、1日に約10万回拍動し、1回に約70mlの血液を送り出す。4つの部屋（右心房・右心室・左心房・左心室）がある。冠動脈は心臓自身に血を送る血管。"],
 brain:["脳", "重さ約1.3〜1.4kg。大脳の表面のしわ（大脳皮質）を広げると新聞紙1枚ほど。神経細胞は約860億個、それぞれが数千個の神経細胞とつながっている。色分けは役割の目安。"],
 lung:["肺", "気管は約23回枝分かれして、先端は直径約0.2mmの肺胞というふくろになる。肺胞は約3〜5億個、広げた表面積はテニスコートの1/3ほど（約70m²）。ここで酸素と二酸化炭素を交換する。"],
 eye:["目", "直径約24mm。角膜と水晶体がレンズ、網膜がカメラのセンサーにあたる。網膜には光を感じる細胞が約1億2000万個（明暗用の桿体）と約600万個（色用の錐体）ある。"],
 skin:["皮膚の断面", "皮膚は体で最大の器官で、大人で面積約1.6m²、重さは体重の約16%（皮下脂肪を除く）。表皮は約4週間で入れ替わる。真皮には血管・神経・汗腺・毛の根元がある。"],
 bone:["骨の中（輪切り）", "骨の外側は硬い緻密骨で、年輪のような「骨単位」が並ぶ。内側の骨髄では、赤血球などの血液の細胞が1秒間に約200万〜300万個作られている。骨は約10年で全部入れ替わるといわれる。"],
 onuc:["核", "細胞の設計図であるDNAを守る部屋。人の細胞1個のDNAは伸ばすと約2m。それが直径約6μmの核に収まっている。核膜孔は約2000〜3000個あり、RNAやタンパク質が出入りする。"],
 mito:["ミトコンドリア", "長さ約1〜10μm。食べ物から取り出したエネルギーでATP（細胞のエネルギー通貨）を作る。人は1日に体重と同じくらいの量のATPを作っては使っている。もとは別の細菌が細胞に住み着いたものと考えられている（自前のDNAを持つ）。"],
 chloro:["葉緑体", "植物や藻類の細胞にある。光のエネルギーで水と二酸化炭素から糖を作る（光合成）。地球の酸素のほとんどは、葉緑体（とその祖先のシアノバクテリア）が作った。"],
 er:["小胞体とゴルジ体", "小胞体の表面のリボソームでタンパク質が作られ、小さな袋（小胞）に包まれてゴルジ体へ運ばれる。ゴルジ体は糖をつけて仕上げ、行き先ごとに仕分けて出荷する。"],
 lyso:["リソソーム", "中は酸性（pH約4.5〜5）で、約60種類の分解酵素が入っている。古くなった細胞小器官や取り込んだ細菌を分解してリサイクルする（オートファジー：2016年ノーベル賞・大隅良典）。"],
 cytosk:["細胞骨格", "細胞の形を保つ骨組みで、物を運ぶ線路でもある。微小管は直径約25nmの管で、キネシンなどのモータータンパク質がその上を歩いて荷物を運ぶ（生体分子の段階で拡大できる）。"],
 chromatin:["DNAとヒストン", "DNAは「ヒストン」というタンパク質の糸巻きに約1.65周ずつ巻きつき（ヌクレオソーム）、それがさらに折りたたまれて染色体になる。こうして約2mのDNAが直径約6μmの核に収まる。巻き方の強さで、どの遺伝子が使われるかも変わる。"],
 hemo:["ヘモグロビン", "赤血球の中に1個あたり約2億7000万個ある。4本の鎖それぞれに鉄を含む「ヘム」があり、酸素を1個ずつ、合計4個つかむ。1個つかむと形が変わり、残りもつかみやすくなる（協同性）。血が赤いのはヘムの色。"],
 atpsyn:["ATP合成酵素", "水素イオン（H⁺）が膜を通り抜ける流れで、軸が水車のように回る、本物の回転モーター。1回転でATPを3個作り、毎秒100回転以上する。回転していることは1997年に日本の研究チームが顕微鏡で直接見せた。"],
 ribo:["リボソーム", "mRNAの暗号を3文字ずつ読み、tRNAが運んできたアミノ酸を1秒に約5〜20個つなげてタンパク質を作る。人の細胞1個に約1000万個ある。中心で反応を起こしているのはタンパク質ではなくRNA（リボザイム）。"],
 membrane:["細胞膜", "厚さ約5nmの脂質の二重膜。水が好きな頭を外に、水が苦手なしっぽを内側に向けて自然に並ぶ。膜には通り道（チャネル）やポンプのタンパク質が埋まっていて、何を通すかを選んでいる。"],
 kinesin:["キネシン", "2本の足で微小管の上を1歩8nmずつ歩き、荷物を運ぶモータータンパク質。1歩ごとにATPを1個使い、1秒に約100歩（約0.8μm/秒）。神経細胞の長い軸索（最長約1m）でも、これで荷物を届けている。"],
 antibody:["抗体", "Y字形のタンパク質。2本の腕の先の形が、それぞれ特定の抗原（ウイルスや細菌の目印）にぴったり合う。体は遺伝子の組み合わせを変えて、1億種類以上の違う抗体を作れる。"],
 ice:["氷（六方晶の氷 Ih）", "水分子が水素結合で4方向とつながり、六角形のすき間の多い形で並ぶ。そのため氷は液体の水より約9%軽く、水に浮く。雪の結晶が六角形なのもこの並び方のため。"],
 water:["液体の水", "水分子はたがいに水素結合でつながるが、1兆分の1秒ほどで切れてはつなぎ直している。この結びつきのおかげで、水は分子の小ささのわりに沸点が高く（100℃）、生き物に欠かせない溶媒になっている。"],
 graphene:["黒鉛とグラフェン", "炭素原子が六角形の網目に並んだシートが重なったのが黒鉛（鉛筆の芯）。層どうしは弱くしかつながっていないので、はがれて紙に残る。1枚だけはがしたものがグラフェン（2010年ノーベル賞）で、厚さ約0.34nmなのに鋼鉄の約200倍強い。"],
 metal:["金属（銅）", "金属では、原子の外側の電子が特定の原子から離れて、全体を自由に動き回る（自由電子）。これが電気や熱をよく通し、金属特有の光沢や、たたくと伸びる性質の理由になる。"],
 salt:["食塩の結晶", "プラスのナトリウムイオンとマイナスの塩化物イオンが交互に並んだ立方体。だから食塩の粒は顕微鏡で見ると小さな立方体の形をしている。水に入れると、水分子がイオンを1個ずつ引きはがして溶ける。"],
 glass:["ガラス", "主な成分は二酸化ケイ素（SiO₂）。同じ成分の水晶は原子が規則正しく並ぶが、ガラスは液体のように乱れた並びのまま固まっている（アモルファス）。並びに向きがないので、光がまっすぐ通り抜ける。"],
 spinnet:["スピンネットワーク（ループ量子重力）", "ループ量子重力理論の考え方。空間はなめらかではなく、点（体積の最小単位）と線（面積の最小単位）でできた網目だとする。線の数字（スピン）が面積の大きさを決める。網目が時間とともに組み変わることで、時空ができる。仮説で、実験的な証拠はまだない。"],
 causal:["因果集合", "時空は、ばらまかれた「点（出来事）」と「どれがどれより先か（原因→結果の順番）」だけでできている、という仮説（1987年ごろ、ソーキンらが提案）。点の数が体積を、順番の網目が時空の形を決める。線は、原因から結果へのつながり。黄色は、赤い点の出来事が影響できる未来。"],
 holo:["ホログラフィー原理", "ブラックホールに入る情報の量は、体積ではなく表面の面積で決まる（ベッケンシュタイン＝ホーキング）。そこから「3次元の世界の情報は、すべて2次元の表面に書けるのでは」という考えが生まれた。超ひも理論の一部（AdS/CFT対応）では数学的に成り立つが、私たちの宇宙で成り立つかは未確認。"],
 pstring:["超ひも（理論の分岐へ）", "素粒子を振動するひもと考える仮説。この先は「理論（仮説）」の分岐で、ひもの振動・ブレーン・余剰次元・M理論を見られる。ここでズームインすると移動する。"],
 itbit:["It from bit（すべては情報から）", "物理学者ジョン・ホイーラーが1989年に唱えた考え。粒子や場（It）の正体は、「はい／いいえ」の答え＝情報（bit）の集まりだという。りんごが0と1にほどけていく絵は空想。思想としては有名だが、検証できる理論にはなっていない。"],
 simul:["計算する宇宙", "「宇宙そのものが、単純な規則で一歩ずつ更新される巨大な計算機（セル・オートマトン）では」という考え。コンラート・ツーゼ（1969年）やスティーブン・ウルフラムらが提案した。図は「ライフゲーム」という規則で動くマス目。まわりの8マスの数だけで次のコマが決まり、この形は15コマで元に戻る。"],
 pixel:["ピクセルの時空", "「長さにも時間にも最小の単位があり、世界はマス目の上をコマ送りで動いている」という空想の図。プランク長とプランク時間は、物理定数から計算できる「量子重力が効くスケール」の目安で、本当にそれが最小単位かどうかはわかっていない。"],
 uroboros:["宇宙のウロボロス", "物理学者シェルドン・グラショーが描いた図。自分の尾をくわえた蛇（ウロボロス）の体に、いちばん小さなスケールから、いちばん大きなスケールまでを並べたもの。頭と尾が出会うところでは、宇宙の始まり（インフレーション）を理解するのに素粒子の理論が必要になるように、最小と最大がつながっている。"],
 abyss:["底のない底", "どこまで拡大しても、また同じ絵が出てくる。物理学では、プランク長より小さな長さに意味があるのかどうかもわかっていない。この地図ではここを底とし、さらに進むと宇宙マップのいちばん外側「無」につながる（空想）。"],
 o1s:["水素原子の電子（1s軌道）", "電子は決まった軌道を回っているのではなく、このような「確率の雲」として存在する。点が濃いところほど、測ったときに電子が見つかりやすい。"],
 o2p:["2p軌道", "ダンベルのような形。真ん中（原子核の位置）には電子がほとんど見つからない。化学結合の向きを決める。"],
 o3d:["3d軌道", "四つ葉のような形。鉄や銅などの遷移金属の性質に関わる。"],
 slit:["二重スリット実験", "電子を1個ずつ飛ばしても、スクリーンには縞模様（干渉じま）ができる。1個の電子が「波として両方のスリットを同時に通った」ように見える。どちらを通ったか観測すると、縞は消える。"],
 ent:["量子もつれ", "2つの粒子の状態がペアとして決まっていて、片方を測って「上向き」なら、どれだけ離れていてももう片方は必ず「下向き」になる。ただし、これを使って光より速く情報を送ることはできない。量子コンピュータや量子通信の基礎。"],
 vac:["真空のゆらぎ", "何もない真空でも、粒子と反粒子のペアがほんの一瞬生まれては消えている（量子ゆらぎ）。2枚の金属板が引き合う「カシミール効果」で、その影響が実際に測られている。"],
 foam:["時空の泡（プランク長）", "約1.6×10⁻³⁵m。これより小さな長さは意味を持たないかもしれない、とされる最小のスケール。ここでは重力と量子論が同時に効き、時空そのものが泡立つように揺らいでいるという仮説（ホイーラーの「量子の泡」）。確かめる方法はまだない。"],
 modes:["ひもの振動と粒子", "同じ「ひも」でも、振動のしかた（節の数・速さ）が違うと、別の粒子に見える。ギターの弦が押さえる位置で違う音を出すのと似ている。重力子（重力を伝える粒子）が自然に出てくることが、この理論が注目される大きな理由。"],
 openclosed:["開いたひも・閉じたひも", "両端がある「開いたひも」と、輪になった「閉じたひも」がある。開いたひもは光子やクオークなど、閉じたひもは重力子に対応する。ひもの長さはプランク長（約10⁻³⁵m）ほどで、陽子の10²⁰分の1よりさらに小さい。"],
 brane:["ブレーン（膜）と重力", "私たちの宇宙は、高次元空間に浮かぶ「膜（ブレーン）」かもしれないという考え。物質や光（開いたひも）は端が膜にくっついて離れられないが、重力子（閉じたひも）だけは膜の外へ出られる。そのため重力だけが他の力よりずっと弱く見える、という説明がある。"],
 cy:["余剰次元（カラビ–ヤウ空間）", "超ひも理論では空間は9次元あり、私たちに見える3次元以外の6次元は、このような複雑な形に小さく丸まっていると考える。その形によって、どんな素粒子や力が現れるかが決まる。図は6次元の形の断面を平面に写した、有名な描き方（5次の式で決まる形）。"],
 compact:["次元が丸まるとは", "遠くから見たホースは1本の線（1次元）に見えるが、近づくと表面をぐるりと回る方向（もう1つの次元）がある。アリはその小さな方向にも動ける。余剰次元もこのように、小さすぎて私たちには見えないだけだと考える。"],
 m:["M理論と11次元", "1990年代、5種類あった超ひも理論と11次元超重力理論は、じつは1つの理論（M理論）の別の見え方だと分かってきた（ウィッテン、1995年）。M理論では空間10次元＋時間1次元の11次元。M理論そのものの完全な形はまだ分かっていない。"],
 pfoam:["時空の泡（プランク長）", "ホイーラーが1955年に提案した仮説。空の上から見た海はなめらかでも、近づくと波が立ち、水面は泡だらけ。それと同じように、空間もプランク長（約1.6×10⁻³⁵m）まで拡大すると、泡立つように揺らいでいるという。重力と量子論が同時に効く世界で、確かめる方法はまだない。"],
 d1:["1次元：線の世界", "動ける方向は「前・後ろ」の1つだけ。線の上に住む生き物は、となりの相手を追い越すことも、よけることもできない。位置は数1つ（x）で決まる。"],
 d2:["2次元：面の世界", "動ける方向は「たて・よこ」の2つ。上下という方向は存在しない。小説『フラットランド』（1884年）の住人のように、3次元の球が平面を通り抜けると、彼らには点→大きな円→点→消える、という不思議な現象に見える。"],
 d3:["3次元：私たちの空間", "動ける方向は「たて・よこ・奥行き」の3つ。どんな場所も3つの数（x, y, z）で表せる。2次元の住人にとっての球と同じように、私たちも「もっと高い次元の物体」は断面しか見られないのかもしれない。"],
 d4:["4次元：時間（時空）", "相対性理論では、時間は空間と組み合わさって4次元の「時空」になる。図は空間を2次元に省いて、上向きを時間にしたもの。止まっている物はまっすぐな線、太陽のまわりを回る地球はらせんの「世界線」を描く。黄色い円すい（光円錐）の外へは、光より速くないと行けないので、原因と結果はこの中だけでつながる。"],
 d5:["5次元：丸まった次元（カルツァ＝クライン）", "1921〜26年、カルツァとクラインは「空間にもう1つ、小さな円の形に丸まった次元がある」と考えると、重力と電磁気力を同じ式で書けることを見つけた。図の線が見える空間で、どの点にも小さな輪がついている。輪は小さすぎて（プランク長ほど）、私たちには見えない。"],
 d6:["6次元：2つ目の丸まった次元", "丸まった次元が2つあると、各点についている小さな空間は「ドーナツ面（トーラス）」になる。ドーナツの表面は、ぐるっと回る方向が2つある2次元の世界。"],
 d7:["7次元：3つの丸まった次元", "丸まった次元が3つになると、各点の小さな空間は「3次元トーラス」。描くのは難しいが、「右の面から出ると左の面から戻ってくる箱」と同じもの。テレビゲームで画面の端から出ると反対側から出てくるしくみを、3方向にしたもの。"],
 d8:["8次元：4つの丸まった次元", "丸まった次元が4つになると、各点の小さな空間は「4次元トーラス」。これは4次元立方体（超立方体・テッセラクト）の向かい合う面どうしを貼り合わせたもの。図は超立方体を平面に写した「影」で、回転すると内側と外側の立方体が入れかわる。黄色い辺が、4つ目の方向。"],
 d9:["9次元：5つの丸まった次元", "丸まった次元が5つ。5次元立方体は頂点32個・辺80本で、各頂点から5方向に辺がのびる。黄と緑の辺が、4つ目と5つ目の方向。私たちの目には影しか見えないが、数学では何次元でも同じように扱える。"],
 d10:["10次元：超ひも理論の時空", "超ひも理論が矛盾なく成り立つには、空間9次元＋時間1次元＝10次元が必要。私たちに見える3次元以外の6次元は、図のような「カラビ–ヤウ空間」に小さく丸まっていると考える。丸まり方の違いで、どんな素粒子や力が現れるかが変わる（候補は10⁵⁰⁰通り以上とも）。"],
 d11:["11次元：M理論", "1995年にウィッテンが提案したM理論では、空間10次元＋時間1次元の11次元。ホジャヴァとウィッテンのモデルでは、11次元目は2枚の「膜（ブレーン）」にはさまれた短い区間で、私たちの宇宙はその片方の膜だと考える。物質や光は膜から離れられないが、重力子は膜のあいだを行き来できる。M理論の完全な形はまだ分かっていない。"]};
const MICRO=(function(){
  const host=document.getElementById("mcscene");if(!host||!window.PLATE)return null;
  const info=document.getElementById("mcinfo"),lvBox=document.getElementById("mclevels"),list=document.getElementById("mclist"),fade=document.getElementById("mcfade");
  const XLV=[
   {id:"body",ln:"main",name:"体と器官",scale:"約1mm〜2m",desc:"人の体は約37兆個の細胞が集まって「組織」になり、組織が集まって「器官」（心臓・脳・肺など）になる。器官を選んでさらにズームインすると、その器官を作る細胞へ。",
    items:()=>[["bodyall","人の体（主な器官）","全身の器官の配置"],["heart","心臓","1日約10万回の拍動"],["brain","脳","約860億個の神経細胞"],["lung","肺","約3〜5億個の肺胞"],["eye","目","カメラのような構造"],["skin","皮膚の断面","体で最大の器官"],["bone","骨の中","硬い骨と骨髄"]].map(([id,name,sub])=>({id,name,sub}))},
   {id:"inc",ln:"inc",name:"細胞の中（細胞小器官）",scale:"約0.1〜10μm",desc:"細胞の中には、役割の決まった小さな部屋（細胞小器官）がある。工場にたとえると、核が設計図の保管庫、ミトコンドリアが発電所、小胞体とゴルジ体が製造と出荷。選んでズームインすると、そこで働く分子（タンパク質やDNA）へ。",
    items:()=>[["onuc","核","設計図（DNA）の保管庫"],["mito","ミトコンドリア","エネルギー（ATP）の発電所"],["chloro","葉緑体","光で糖を作る（植物）"],["er","小胞体とゴルジ体","タンパク質の製造と出荷"],["lyso","リソソーム","古くなった部品の分解"],["cytosk","細胞骨格","細胞の骨組みと線路"]].map(([id,name,sub])=>({id,name,sub}))},
   {id:"biomol",ln:"main",name:"生体分子（命の機械）",scale:"約2〜100nm",desc:"細胞の中で働く巨大な分子。タンパク質は20種類のアミノ酸が数百個つながって折りたたまれたもので、形がそのまま働き（はたらき）を決める。モーターのように回るもの、歩くものまである。",
    items:()=>[["chromatin","DNAとヒストン（染色体）","2mのDNAを核に詰める"],["hemo","ヘモグロビン","酸素を運ぶ"],["atpsyn","ATP合成酵素","回転するモーター"],["ribo","リボソーム","タンパク質の製造機"],["membrane","細胞膜","脂質の二重の膜"],["kinesin","キネシン","線路を歩くタンパク質"],["antibody","抗体","Y字の見張り役"]].map(([id,name,sub])=>({id,name,sub}))},
   {id:"matter",ln:"main",name:"物質（原子の並び方）",scale:"約0.1〜5nm",desc:"同じ原子でも、並び方で性質がまったく変わる。炭素はダイヤモンドにも鉛筆の芯（黒鉛）にもなり、水は並び方しだいで氷にも液体にもなる。選んでズームインすると、その中心の原子へ。",
    items:()=>[["ice","氷","すき間の多い六角形"],["water","液体の水","水素結合がつながっては切れる"],["graphene","黒鉛とグラフェン","炭素の六角形のシート"],["metal","金属（銅）","自由電子の海"],["salt","食塩の結晶","Na⁺とCl⁻の立方体"],["glass","ガラス","並びに規則がない固体"]].map(([id,name,sub])=>({id,name,sub}))},
   {id:"planck",ln:"deep",name:"プランク長の世界（仮説）",scale:"約10⁻³⁵m・10⁻⁴⁴秒",fic:1,desc:"ここから先は仮説。重力と量子力学をまとめる理論（量子重力）はまだ完成していない。プランク長（約1.6×10⁻³⁵m）では時空そのものが粒のようになっている、という考えがいくつも提案されている。どれも実験では確かめられていない。",
    items:()=>[["pfoam","時空の泡","ホイーラーの考え"],["spinnet","スピンネットワーク","ループ量子重力"],["causal","因果集合","時空は「点と順番」"],["holo","ホログラフィー原理","情報は表面に書ける"],["pstring","超ひも","→ 理論の分岐へ"]].map(([id,name,sub])=>({id,name,sub}))},
   {id:"bit",ln:"deep",name:"情報の最小単位（仮説＋空想）",scale:"プランク長より下？",fic:1,desc:"「物質のいちばん底は、粒でもひもでもなく『情報』なのでは」という考え。物理学者ホイーラーの「It from bit（すべては情報から）」などの思想がもとになっているが、科学的に確かめる方法はまだない。ここからは空想の色が濃い。",
    items:()=>[["itbit","It from bit","粒子は情報からできている？"],["simul","計算する宇宙","宇宙はマス目の計算？"],["pixel","ピクセルの時空","最小の長さと最小の時間"]].map(([id,name,sub])=>({id,name,sub}))},
   {id:"bottom",ln:"deep",name:"描けない底（空想）",scale:"—",fic:1,desc:"ミクロの地図のいちばん底。ここより小さな世界は、今の物理学では言葉にも図にもできない。宇宙マップの「いちばん外側」と同じく、ここも一周してつながっている…という空想で閉じた。さらにズームインすると、宇宙マップのいちばん外側「無」へ。",
    items:()=>[["uroboros","宇宙のウロボロス","最小と最大がつながる"],["abyss","底のない底","さらにズームインすると「無」へ"]].map(([id,name,sub])=>({id,name,sub}))},
  ];
  const LEVELS=[
   {id:"life",name:"生き物",scale:"約1cm〜30m",desc:"地球の生き物は、名前がついているだけで約200万種。まだ知られていない種を含めると数百万〜1億種ともいわれる。",items:()=>ORGS.map(o=>({id:o[0],name:o[1],sub:o[2]}))},
   {id:"cell",name:"細胞",scale:"約1〜100μm",desc:"生き物の体を作る単位。大きさは髪の毛の太さ（約80μm）の数分の1ほど。",items:()=>MICROS.filter(m=>m[2]==="細胞").map(m=>({id:m[0],name:m[1],sub:m[3]}))},
   {id:"microbe",name:"微生物",scale:"約1μm〜1mm",desc:"顕微鏡でないと見えない生き物。地球の生物の重さの多くを細菌が占めるともいわれる。",items:()=>MICROS.filter(m=>["細菌","菌類","原生生物","原生生物（藻類）","動物（緩歩動物）"].includes(m[2])).map(m=>({id:m[0],name:m[1],sub:m[3]}))},
   {id:"virus",name:"ウイルス",scale:"約20〜300nm",desc:"細胞を持たず、ほかの生き物の細胞の中でしか増えられない。生物か非生物か、意見が分かれる。",items:()=>MICROS.filter(m=>m[2]==="ウイルス").map(m=>({id:m[0],name:m[1],sub:m[3]}))},
   {id:"mol",name:"分子",scale:"約0.1〜10nm",desc:"原子が結びついたもの。色：白＝水素、灰＝炭素、青＝窒素、赤＝酸素。",items:()=>MOLS.map(m=>({id:m[0],name:m[1],sub:m[2]}))},
   {id:"atom",name:"原子",scale:"約0.1nm（1000万分の1mm）",desc:"中心の原子核のまわりを電子が取り巻く。原子核は原子全体の約10万分の1の大きさしかない（ここでは見やすく拡大）。実際の電子は決まった軌道ではなく「確率の雲」として存在する。",items:()=>ELEMENTS.map(e=>({id:String(e.Z),name:e.Z+" "+e.ja,sub:e.sym}))},
   {id:"nucleus",name:"原子核",scale:"約1〜15fm（1兆分の1mm）",desc:"陽子（赤）と中性子（灰）が強い力で固まったもの。陽子どうしは電気で反発するが、強い力がそれに勝つ。",items:()=>ELEMENTS.filter(e=>[1,2,3,6,7,8,14,20,26,29,47,79,82,92,94,118].includes(e.Z)).map(e=>({id:String(e.Z),name:e.ja,sub:e.sym}))},
   {id:"quark",name:"陽子とクオーク",scale:"約1.7fm（陽子の直径）",desc:"陽子と中性子はそれぞれ3つのクオークでできている。クオークどうしはグルーオンでつながれ、単独では取り出せない（閉じ込め）。色は「色荷」という性質の表現で、実際の色ではない。",items:()=>[{id:"p",name:"陽子（uud）",sub:"+1"},{id:"n",name:"中性子（udd）",sub:"0"}]},
   {id:"particle",name:"素粒子",scale:"大きさが見つかっていない「点」（10⁻¹⁸m未満）",desc:"これ以上分けられないと考えられている粒子。場の理論では、素粒子は宇宙全体に広がる「場」のさざ波（励起）として表される。絵は、その粒子に会える場所や性質を表したもの。",items:()=>PARTICLES.map(p=>({id:p[0],name:p[1],sub:PCAT[p[2]][0]}))},
   {id:"quantum",name:"量子の世界",scale:"原子の中〜プランク長（1.6×10⁻³⁵m）",desc:"ミクロの世界では、粒子は波のようにふるまい、位置は確率でしか決まらない。いちばん小さなスケール（プランク長）では、時空そのものが揺らいでいると考えられている（仮説）。",items:()=>[{id:"o1s",name:"電子の雲（1s軌道）",sub:"水素原子"},{id:"o2p",name:"電子の雲（2p軌道）",sub:"ダンベル形"},{id:"o3d",name:"電子の雲（3d軌道）",sub:"四つ葉形"},{id:"slit",name:"二重スリット実験",sub:"粒子なのに干渉する"},{id:"ent",name:"量子もつれ",sub:"離れても相関する"},{id:"vac",name:"真空のゆらぎ",sub:"粒子が生まれては消える"},{id:"foam",name:"時空の泡（プランク長）",sub:"仮説"}]},
   {id:"string",name:"超ひも理論（仮説）",scale:"プランク長（約10⁻³⁵m）",desc:"すべての素粒子は「点」ではなく、とても小さな振動する「ひも」だという仮説。ひもの振動のしかた（音の高さのようなもの）の違いが、電子・クオーク・光子・重力子などの違いになる。理論が成り立つには空間が9次元（時間を合わせて10次元、M理論では11次元）必要で、余分な次元は小さく丸まっていると考える。実験的な証拠はまだない。",items:()=>[{id:"modes",name:"ひもの振動と粒子",sub:"振動の違い＝粒子の違い"},{id:"openclosed",name:"開いたひも・閉じたひも",sub:"端があるか輪か"},{id:"brane",name:"ブレーン（膜）と重力",sub:"なぜ重力だけ弱い？"},{id:"cy",name:"余剰次元（カラビ–ヤウ空間）",sub:"丸まった6次元"},{id:"compact",name:"次元が丸まるとは",sub:"ホースのたとえ"},{id:"m",name:"M理論と11次元",sub:"5つの理論をつなぐ"}]},
   {id:"dims",name:"次元（1〜11次元）",scale:"線（1次元）〜M理論（11次元）",desc:"次元とは「独立に動ける方向の数」。1〜3次元は空間、4次元目は時間。5次元目より先は、超ひも理論・M理論が考える「小さく丸まった余剰次元」で、まだ実験で確かめられていない仮説。",items:()=>[["d1","1次元：線","前と後ろだけ"],["d2","2次元：面","平面の世界"],["d3","3次元：空間","たて・よこ・奥行き"],["d4","4次元：時間","時空・世界線・光円錐"],["d5","5次元","丸まった次元（カルツァ＝クライン）"],["d6","6次元","小さなドーナツ面"],["d7","7次元","出ると反対側から戻る箱"],["d8","8次元","超立方体の影"],["d9","9次元","5次元立方体の影"],["d10","10次元","超ひも理論・カラビ–ヤウ空間"],["d11","11次元","M理論・膜の宇宙"]].map(([id,name,sub])=>({id,name,sub}))},
  ];
  {const at=(id,after)=>{const i=LEVELS.findIndex(L=>L.id===after);LEVELS.splice(i+1,0,XLV.find(x=>x.id===id));};
   at("body","life");at("inc","cell");at("biomol","virus");at("matter","mol");at("planck","quantum");at("bit","planck");at("bottom","bit");
   const LN={life:"main",cell:"main",microbe:"org",virus:"org",mol:"main",atom:"main",nucleus:"main",quark:"main",particle:"main",quantum:"main",string:"th",dims:"th"};LEVELS.forEach(L=>{if(!L.ln)L.ln=LN[L.id];});}
  const MAINS=LEVELS.filter(L=>L.ln==="main").map(L=>L.id),DEEP=LEVELS.filter(L=>L.ln==="deep").map(L=>L.id);
  const LANEN={org:"微生物・ウイルス",inc:"細胞の中",th:"理論（仮説）",deep:"プランク長より下（仮説→空想）"};
  const lvNo=L=>{const m=MAINS.indexOf(L.id);if(m>=0)return `本線 ${m+1} / ${MAINS.length}`;const d=DEEP.indexOf(L.id);if(d>=0)return `本線の先 ${MAINS.length+d+1}（${LANEN.deep}）`;return `分岐：${LANEN[L.ln]||""}`;};
  const DEFIN={life:"body",body:"cell",cell:"biomol",inc:"biomol",microbe:"virus",virus:"biomol",biomol:"mol",mol:"matter",matter:"atom",atom:"nucleus",nucleus:"quark",quark:"particle",particle:"quantum",quantum:"planck",planck:"bit",bit:"bottom",string:"dims",dims:"planck"};
  const DEFOUT={body:"life",cell:"body",inc:"cell",microbe:"cell",virus:"microbe",biomol:"cell",mol:"biomol",matter:"mol",atom:"matter",nucleus:"atom",quark:"nucleus",particle:"quark",quantum:"particle",planck:"quantum",bit:"planck",bottom:"bit",string:"quantum",dims:"string"};
  const back={};const lvI=id=>LEVELS.findIndex(L=>L.id===id);
  function zin(){const L=LEVELS[LV];if(L.id==="bottom"){window.dispatchEvent(new CustomEvent("micro-loop"));return;}const t=INTO(L.id,cur)||[DEFIN[L.id],null];const i=lvI(t[0]);if(i<0)return;back[t[0]]={lv:LV,item:cur};go(i,t[1],"in");}
  function zout(){const L=LEVELS[LV];const b=back[L.id];if(b){delete back[L.id];go(b.lv,b.item,"out");return;}const o=DEFOUT[L.id];if(o){go(lvI(o),null,"out");return;}if(window.toMapFromMicro)window.toMapFromMicro();}
  // ズームインの行き先（選んでいるものに合わせて「中」へ）
  const SYMZ=s=>{const e=ELEMENTS.find(x=>x.sym===s);return e?e.Z:1;};
  function INTO(lv,id){const P=["sakura","sunflower","cactus","sequoia"];switch(lv){
    case "life":return P.includes(id)?["cell","plantcell"]:id==="mushroom"?["microbe","yeast"]:["body",id==="human"?"bodyall":"bodyall"];
    case "body":return ["cell",{brain:"neuron",eye:"neuron",heart:"rbc",bone:"rbc"}[id]||"animalcell"];
    case "cell":return id==="animalcell"?["inc","onuc"]:id==="plantcell"?["inc","chloro"]:id==="rbc"?["biomol","hemo"]:id==="neuron"?["biomol","kinesin"]:null;
    case "inc":return ["biomol",{onuc:"chromatin",mito:"atpsyn",chloro:"atpsyn",er:"ribo",lyso:"membrane",cytosk:"kinesin"}[id]];
    case "virus":return ["biomol","antibody"];
    case "biomol":return ["mol",{chromatin:"dna",hemo:"o2",atpsyn:"h2o",ribo:"gly",membrane:"etoh",kinesin:"glu",antibody:"gly"}[id]||"h2o"];
    case "mol":{if(id==="h2o")return ["matter","ice"];if(id==="diam")return ["matter","graphene"];if(id==="nacl")return ["matter","salt"];const m=MOLS.find(x=>x[0]===id);if(!m)return null;const zs=m[4].map(a=>SYMZ(a[0]));return ["atom",String(Math.max(...zs))];}
    case "matter":return ["atom",String({ice:8,water:8,graphene:6,metal:29,salt:11,glass:14}[id]||8)];
    case "atom":return ["nucleus",String(id)];
    case "nucleus":return ["quark","p"];
    case "quark":return ["particle",id==="n"?"d":"u"];
    case "particle":return ["quantum",id==="e"?"o1s":id==="γ"?"slit":"vac"];
    case "quantum":return ["planck",id==="foam"?"pfoam":"pfoam"];
    case "planck":return id==="pstring"?["string","modes"]:["bit","itbit"];
    case "bit":return ["bottom","uroboros"];
    case "string":return ["dims","d10"];
  }return null;}
  let LV=0,cur=null,inited=false,running=false;
  // ---- 段階ごとの、図案の名前・額面（大きさ）・消印 ----
  const KEY={mol:"mol|",matter:"mt|",atom:"at|",nucleus:"nu|",quark:"qk|",particle:"pt|",quantum:"qu|",string:"st|",dims:"dm|",planck:"pk|",bit:"bi|",bottom:"bo|"};
  const PLV={life:"",body:"器官",cell:"細胞",inc:"細胞小器官",biomol:"生体分子",microbe:"",virus:"ウイルス",mol:"分子"};
  const PSZ={bodyall:"身長 約1.7m",heart:"約12cm",brain:"約15cm",lung:"約25cm",eye:"約24mm",skin:"厚さ 約2mm",bone:"太さ 約3cm",onuc:"約6μm",mito:"約1〜2μm",chloro:"約5μm",er:"約数μm",lyso:"約0.5μm",cytosk:"太さ 7〜25nm",chromatin:"太さ 2nm",hemo:"約6nm",atpsyn:"高さ 約20nm",ribo:"約25〜30nm",membrane:"厚さ 約7nm",kinesin:"長さ 約80nm",antibody:"約12nm",
   h2:"約0.3nm",o2:"約0.3nm",n2:"約0.4nm",h2o:"約0.3nm",co2:"約0.3nm",ch4:"約0.4nm",nh3:"約0.3nm",o3:"約0.4nm",co:"約0.4nm",nacl:"1辺 約0.6nm",c2h4:"約0.4nm",etoh:"約0.5nm",benz:"約0.6nm",glu:"約0.9nm",gly:"約0.5nm",diam:"1辺 約0.36nm",c60:"約0.7nm",dna:"太さ 約2nm",
   ice:"約1nm",water:"約1nm",graphene:"間かく 約0.34nm",metal:"約1nm",salt:"約1nm",glass:"約2nm",p:"約1.7fm",n:"約1.7fm",o1s:"約0.1nm",o2p:"約0.5nm",o3d:"約1nm",foam:"約10⁻³⁵m",uroboros:""};
  const szOf=(l,id)=>{if(l==="atom")return"原子量 "+ELEMENTS[id-1].m;if(l==="nucleus"){const e=ELEMENTS[id-1];return`約${Math.max(2,Math.round(2.4*Math.cbrt(parseFloat(String(e.m).replace(/[\[\]]/g,"")))))}fm`;}if(l==="particle"){const m=PARTICLES.find(p=>p[0]===id);return id==="e"?"重さ "+m[4]:/なし|^電子/.test(m[7])?m[7]:"電子の"+m[7];}if(l==="string"||l==="planck")return"約10⁻³⁵m";if(l==="dims")return id.slice(1)+"次元";return PSZ[id]||"";};
  const TAG={string:"仮説",planck:"仮説",bit:"仮説と空想",bottom:"空想"};
  const plb=document.createElement("div");plb.className="mcplate";host.appendChild(plb);host.classList.add("plate");
  const key=(l,id)=>(KEY[l]||"")+id;
  function drawPl(){const L=LEVELS[LV],id=cur,o=L.id==="life"?ORGS.find(x=>x[0]===id):MICROS.find(x=>x[0]===id),it=L.items().find(x=>x.id===id),name=L.id==="atom"||L.id==="nucleus"?ELEMENTS[id-1].ja+(L.id==="nucleus"?"の原子核":""):it.name;
    plb.innerHTML=PLATE.stamp(key(L.id,id),{name,size:o?o[3]:szOf(L.id,id),kind:PLV[L.id]||(o?o[2].replace(/（.*/,""):""),tag:TAG[L.id]||(L.id==="dims"&&+id.slice(1)>4?"仮説":""),fs:host.clientWidth<480?12.8:10.5});PLATE.play(plb);}
  let plW=0;new ResizeObserver(()=>{const w=host.clientWidth<480;if(cur&&w!==plW){plW=w;drawPl();}}).observe(host);
  // ---- 拡大・移動 ----
  const Z={s:1,goal:1,x:0,y:0,drag:0,raf:0};
  function paint(){Z.raf=0;Z.s+=(Z.goal-Z.s)*.2;const mx=host.clientWidth*Math.max(0,Z.s-.5)*.5,my=host.clientHeight*Math.max(0,Z.s-.5)*.5;Z.x=Math.max(-mx,Math.min(mx,Z.x));Z.y=Math.max(-my,Math.min(my,Z.y));if(Z.s<=1.02&&!Z.drag){Z.x*=.8;Z.y*=.8;}
    plb.style.transform=`translate(${Z.x.toFixed(1)}px,${Z.y.toFixed(1)}px) scale(${Z.s.toFixed(4)})`;if(running&&(Math.abs(Z.goal-Z.s)>.002||(Z.s<=1.02&&!Z.drag&&Math.abs(Z.x)+Math.abs(Z.y)>.5)))ask();}
  const ask=()=>{if(!Z.raf)Z.raf=requestAnimationFrame(paint);};
  function init(){if(inited)return;inited=true;
    host.addEventListener("pointerdown",e=>{Z.drag=1;host.setPointerCapture(e.pointerId);});
    host.addEventListener("pointermove",e=>{if(!Z.drag||!e.buttons)return;Z.x+=e.movementX||0;Z.y+=e.movementY||0;ask();});
    const up=()=>{Z.drag=0;ask();};host.addEventListener("pointerup",up);host.addEventListener("pointercancel",up);
    let acc=0;host.addEventListener("wheel",e=>{e.preventDefault();const f=Math.exp(-e.deltaY*.0012),g=Z.goal*f;if(g>2.86&&f>1){acc+=f-1;Z.goal=2.86;if(acc>.5){acc=0;zin();}ask();return;}if(g<.42&&f<1){acc+=1-f;Z.goal=.42;if(acc>.5){acc=0;zout();}ask();return;}acc=0;Z.goal=g;ask();},{passive:false});
    drawNav();list.addEventListener("click",e=>{const b=e.target.closest("button[data-it]");if(b)build(b.dataset.it);});
    document.getElementById("mc-in").onclick=zin;document.getElementById("mc-out").onclick=zout;}
  const MSHORT={life:"生き物",cell:"細胞",microbe:"微生物",virus:"ウイルス",mol:"分子",atom:"原子",nucleus:"原子核",quark:"クオーク",particle:"素粒子",quantum:"量子",string:"超ひも",dims:"次元"};
  function drawNav(){if(!window.GITNAV)return;const SH={...MSHORT,body:"体と器官",inc:"細胞の中",biomol:"生体分子",matter:"物質",planck:"プランク長",bit:"情報",bottom:"描けない底"};
    const nodes=[];MAINS.forEach((id,i)=>nodes.push({id,lane:"main",label:SH[id],num:i+1,col:i}));DEEP.forEach((id,i)=>nodes.push({id,lane:"deep",label:SH[id],num:MAINS.length+i+1,col:MAINS.length+i,fic:1}));
    const col=id=>MAINS.indexOf(id);nodes.push({id:"inc",lane:"inc",label:SH.inc,col:col("cell")+.8});nodes.push({id:"microbe",lane:"org",label:SH.microbe,col:col("cell")+.8},{id:"virus",lane:"org",label:SH.virus,col:col("cell")+1.7});
    nodes.push({id:"string",lane:"th",label:SH.string,col:col("quantum")+.8,fic:1},{id:"dims",lane:"th",label:SH.dims,col:col("quantum")+1.7,fic:1});
    GITNAV.render(lvBox,{cw:74,lanes:[{id:"main",name:"本線",color:"#7ee0b0"},{id:"deep",name:"プランク長より下（仮説→空想）",color:"#c99cf2",from:"quantum",dash:1,inline:1},{id:"inc",name:"細胞の中",color:"#ff9ad0",from:"cell",merge:"biomol"},{id:"org",name:"微生物・ウイルス",color:"#ffb36a",from:"cell",merge:"biomol"},{id:"th",name:"理論（仮説）",color:"#c99cf2",from:"quantum",dash:1}],nodes},
      LEVELS[LV]&&LEVELS[LV].id,id=>{const i=LEVELS.findIndex(L=>L.id===id);if(i>=0)go(i);});}
  // 一覧の小さい絵。原子と原子核は元素の札にする
  const tile=(l,x)=>{const e=ELEMENTS[x.id-1];return`<span class="eltile" style="--ec:${ECAT[e.cat][1]}"><i>${e.Z}</i>${e.sym}</span>`;};
  const thumb=(l,x)=>l==="atom"||l==="nucleus"?tile(l,x):KEY[l]?`<img src="${PLATE.img(key(l,x.id),"15 15 370 290")}" alt="" loading="lazy" decoding="async">`:PLATE.thumb(x.id);
  let goTok=0;function go(i,item,dir){LV=i;const L=LEVELS[i];fade.classList.add("on");const tok=++goTok;
    setTimeout(()=>{if(tok!==goTok)return;drawNav();const its=L.items();list.classList.add("stamps");list.scrollLeft=0;
      list.innerHTML=its.map(x=>`<button data-it="${x.id}">${thumb(L.id,x)}<b>${L.id==="atom"?x.name.replace(/^\d+ /,""):x.name}</b><small>${x.sub||""}</small></button>`).join("");
      build(item||its[0].id,dir);fade.classList.remove("on");},cur?200:0);}
  const nOf=Z=>SCI.nOf(Z);
  function build(id,dir){const L=LEVELS[LV];cur=id;Z.x=Z.y=0;Z.goal=1;Z.s=dir==="in"?.45:dir==="out"?2.4:1;plW=host.clientWidth<480;drawPl();ask();
    let title="",desc="",meta="";const T=MXT[id];
    if(L.id==="life"){const o=ORGS.find(x=>x[0]===id);title=o[1];meta=`<dl class="kdl"><dt>分類</dt><dd>${o[2]}</dd><dt>大きさ</dt><dd>${o[3]}</dd><dt>すみか</dt><dd>${o[4]}</dd></dl>`;desc=o[5];}
    else if(L.id==="cell"||L.id==="microbe"||L.id==="virus"){const o=MICROS.find(x=>x[0]===id);title=o[1];meta=`<dl class="kdl"><dt>なかま</dt><dd>${o[2]}</dd><dt>大きさ</dt><dd>${o[3]}</dd></dl>`;desc=o[4];}
    else if(L.id==="mol"){const o=MOLS.find(x=>x[0]===id);title=o[1];meta=`<div class="num" style="font-size:18px;color:var(--accent)">${o[2]}</div>`;desc=o[3];}
    else if(L.id==="atom"){const z=+id,el=ELEMENTS[z-1];title=`${el.ja}（${el.sym}）`;meta=`<dl class="kdl"><dt>陽子</dt><dd>${z}</dd><dt>電子</dt><dd>${z}（内側から ${SCI.shells(z).join("・")}）</dd></dl>`;desc=ENOTE[z]+" 外側の電子（黄色）の数が、その元素の化学的な性質を決める。";}
    else if(L.id==="nucleus"){const z=+id,el=ELEMENTS[z-1];title=`${el.ja}の原子核`;meta=`<dl class="kdl"><dt>陽子（赤）</dt><dd>${z}</dd><dt>中性子（灰）</dt><dd>${nOf(z)}</dd></dl>`;desc=z>82?"陽子が多すぎると反発が強くなり、原子核は不安定になって壊れる（放射性）。":z===26?"鉄の原子核は最も安定なものの一つ。恒星の核融合は鉄で止まる。":z===1?"いちばん軽い原子核。陽子が1個あるだけ。":"玉の数は、本物の陽子と中性子の数と同じ。";}
    else if(L.id==="particle"){const P=PARTICLES.find(x=>x[0]===id);title=`${P[1]}（${P[0]}）`;meta=`<dl class="kdl"><dt>種類</dt><dd>${PCAT[P[2]][0]}</dd><dt>質量</dt><dd>${P[4]}${P[4]==="0"?"":"（"+P[7]+"）"}</dd><dt>電荷</dt><dd>${P[3]}</dd><dt>発見</dt><dd>${P[5]?P[5]+"年":"未発見"}</dd><dt>会える場所</dt><dd>${P[8]}</dd></dl>`;desc=P[6];}
    else if(L.id==="quark"){title=id==="p"?"陽子":"中性子";meta=`<dl class="kdl"><dt>クオーク</dt><dd>${id==="p"?"アップ2個＋ダウン1個":"アップ1個＋ダウン2個"}</dd><dt>電荷</dt><dd>${id==="p"?"+2/3+2/3−1/3 ＝ +1":"+2/3−1/3−1/3 ＝ 0"}</dd></dl>`;desc="陽子の質量のうち、クオーク自体の質量はわずか約1%。残りはクオークとグルーオンの運動と結合のエネルギー（E=mc²）から生まれている。";}
    else{title=T[0];desc=T[1];if(L.id==="string")meta=`<p class="clim">※超ひも理論は数学的には有力だが、実験で確かめられていない仮説です。</p>`;if(L.id==="dims"&&+id.slice(1)>=5)meta=`<p class="clim">※5次元目より先（余剰次元）は、超ひも理論・M理論の仮説です。実験ではまだ見つかっていません。</p>`;if(L.fic)meta=`<p class="clim">※仮説・空想を含む段階です。</p>`;}
    list.querySelectorAll("button").forEach(b=>{const on=b.dataset.it===String(id);b.setAttribute("aria-pressed",on);if(on)list.scrollTo({left:b.offsetLeft-list.clientWidth/2+b.offsetWidth/2,behavior:dir===undefined?"smooth":"auto"});});
    info.innerHTML=`<div class="splv">${lvNo(L)}　${L.scale}</div><h3>${L.name}</h3><p>${L.desc}</p>${window.lvMore?window.lvMore(L.id):""}<div class="spobj"><h4>${title}</h4>${meta}<p>${desc}</p></div><p class="sphint">ドラッグで移動、ホイールで拡大縮小。さらに拡大すると、選んでいるものの「中」（次の小さな世界）へ、縮小すると来た場所へ戻ります。</p>`;}
  let started=false;
  function start(){init();running=true;if(!started){started=true;go(LV);}ask();}
  function stop(){running=false;}
  function open(kind,v){const i=LEVELS.findIndex(L=>L.id===kind);if(i<0)return;started=true;start();go(i,v);}
  window.addEventListener("hashchange",()=>{location.hash==="#micro"?start():stop();});if(location.hash==="#micro")start();
  return {open,go,start,stop,LEVELS,pic:key,zin,zout,get item(){return cur;},get level(){return LV;}};
})();
window.MICRO=MICRO;
// 世界地図 ⇄ ミクロ
window.toMicro=()=>{const v=document.getElementById("veil");v.textContent="ミクロの世界へ…";v.classList.add("on");setTimeout(()=>{location.hash="micro";MICRO&&MICRO.open("life");setTimeout(()=>v.classList.remove("on"),350);},450);};
window.addEventListener("micro-loop",()=>{const v=document.getElementById("veil");v.textContent="一周して、宇宙のいちばん外側「無」へ…";v.classList.add("on");setTimeout(()=>{location.hash="space-map";setTimeout(()=>{if(typeof SPZ!=="undefined"&&SPZ)SPZ.goBr("void");setTimeout(()=>v.classList.remove("on"),700);},300);},1100);});
window.toMapFromMicro=()=>{const v=document.getElementById("veil");v.textContent="世界地図へ…";v.classList.add("on");setTimeout(()=>{location.hash="world-map";setTimeout(()=>v.classList.remove("on"),350);},450);};
