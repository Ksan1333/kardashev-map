/* 図案：世界史481件の絵。1行＝「番号|空の色[/地面の色@高さ];部品 x y 大きさ 引数…」。番号は WH の並び順（worldhist.js ほか）。
   部品は ev_parts.js・ev_parts2.js。どの行も主役がちがう絵にして、小さくしても見分けがつくようにする。 */
(()=>{
const S=`
0|Y-O/T@236;sun 330 96 1 R;acacia 82 238 1.3;hum 206 252 1.35 N wild f spear N;hum 276 250 1.1 N wild d . N;hum 142 252 .8 N wild d . N
1|N;ochre 200 160 1.15
2|B;africa 124 168 1.08 Y;asia 318 110 .95 T;dash 166 118 1 K 90 -28 9 -14;arr 252 92 1 R 28 -8 9;walk 236 258 1 N N wild spear
3|L~B@204;sun 60 90;raft 116 220 1.5;hum 100 210 .9 N wild f staff N;hum 138 212 .9 N wild d . N;hill 340 240 1 O 92 44;kangaroo 330 206 .95
4|C;rock 200 160 2.3 T 80 58;pig 222 196 1.8 A;hand 78 146 .95 R r-10;hand 330 120 .7 R r12;hand 120 96 .5 R
5|T;horse 112 158 1.08 K;horse 166 194 1.15 N;horse 222 232 1.22 K;torch 354 256 1.2
6|O-Y/N@246;pit 92 246 1.3;flame 206 256 .9;flame 268 256 .9;pot 238 240 1.45
7|L/W@232;cliff 34 240 1.4 L 120;cliff 372 240 1.3 L 130;mammoth 254 244 1.05;hum 112 252 1 N hood f spear;hum 72 256 .8 T hood
8|Y/G@236;sun 336 92 1 O;wheat 86 246 1.2;wheat 316 250 1.3;wheat 236 244 1;hum 162 254 1.25 R hair r sick
9|V/T@240;full 336 92 .9;tpil 88 242 1.05 bird;tpil 316 242 1.1 fox;tpil 200 250 1.45 fox
10|L/T@238;palm 52 240 1.1;tow 282 240 1.5 T 58 98;wall 160 244 1.2 T 190 44 0;mud 124 252 1.1 4 C
11|M/B@216;hill 96 216 1.1 G;shrine 306 216 .95;rice 120 244 1.2;rice 250 264 1.3;hum 190 240 1.2 B cone d basket
12|W/N@246;corn 74 246 .42 1;arr 108 206 1 K 38 0 8;corn 190 246 .85;arr 246 206 1 K 38 0 8;corn 328 246 1.4
13|Y/T@236;hut 96 238 1.35 N;bowl 254 236 1.45
14|O-Y/T@232;sun 60 92 1 R;zigg 226 232 1.25;river 330 262 1.1;palm 366 236 1;palm 46 240 1.1
15|C;tablet 176 258 1.75;ln 356 78 1 K -84 70 15;ln 356 78 1 T -82 68 9
16|Y~B@240;lotus 70 250 1.5;lotus 330 250 1.5;dcrown 202 238 1.5
17|V-O/G@230;disc 200 176 1 Y 40;henge 200 246 1.35
18|N;iseal 200 162 1.32
19|Y-O/T@226;mtn 70 226 .9 N 0;step 282 226 1.15 3 T 0;ring 118 248 1 N 74 9 20;ring 118 248 1 A 44 6 11
20|L/T@232;sun 58 90;pyr 246 232 1.4;crate 150 256 .8 . C;hum 92 258 .85 W hair b . N;hum 50 258 .85 W hair b . N;ln 104 236 1 K 26 6 3
21|N;face 200 196 1.4 O K;beard 200 196 1.4 K
22|B;bull 206 250 1.5 O;hum 176 56 .72 r168 R long u
23|Y/T@250;stele 200 258 1.36 K 1;hum 178 124 .46 T hood b . T 1;sit 216 124 .56 T turban
24|O/T@196;disc 334 92 1 Y 32;mud 100 198 1.1 3 N;ruin 292 198 .75 N;crack 120 228 1.3;crack 290 248 1.4
25|A;ding 200 246 1.8;smoke 200 100 .8 S 3
26|O-Y/T@244;cow 306 248 1.05;box 150 252 1 N 96 18;flame 150 236 1.5;sit 58 252 1.15 W bun
27|D;mask 200 226 1.32
28|Y/T@242;arrows 290 176 1.1 6 N;chariot 186 246 1.45
29|K-R~D@218;wall 292 224 1.1 T 150 60;flame 236 164 1.1;flame 296 150 1.4;flame 350 168 1;smoke 322 110 1;galley 102 238 1.05 N K
30|G/E@236;palm 46 240 1.3;palm 356 240 1.2;olmec 200 244 1.45
31|L~B@208;galley 152 232 1.35 N V;phoe 268 104 .95
32|C;zhong 200 240 1.65 5
33|M;africa 196 176 1.35 O;arr 162 158 1 K 52 14 9;arr 170 172 1 K 34 66 9;arr 226 176 1 K 8 56 9;hum 334 256 1.1 R hair b basket N
34|L~B@240;hill 226 240 1.7 T 104 52;temple 226 152 .8 W 6;casa 92 244 1 4 W R;galley 330 250 .5
35|K;amph 200 256 1.62 1
36|S/T@248;ban 48 252 1.35 R 斉;ban 120 252 1.35 B 晋;ban 192 252 1.35 G 楚;ban 264 252 1.35 Y 呉;ban 330 252 1.35 V 越
37|Y/G@248;wolf 186 250 1.55;sit 166 264 .55 C hair C;sit 216 264 .55 C hair C
38|D/T@242;wall 300 244 1.2 B 150 104 1;lion 256 196 .4 Y;lion 330 196 .4 Y;hum 50 256 1 T hood f . . 1;hum 104 256 1 S hood f . . 1;hum 158 256 1 C hood f . . 1
39|M/T@248;vscroll 340 250 1.3 仁 W;hum 120 256 1.6 N topk c scroll T 1;sit 212 256 1.1 B topk;sit 282 256 1.1 O topk
40|Y/T@246;pcol 70 246 1.2;pcol 150 246 1.2;pcol 250 246 1.2;pcol 330 246 1.2;lion 200 252 1.2 Y
41|A/N@252;aquila 200 262 1.45;hum 86 258 1.35 W hair d . C 1;hum -316 258 1.35 W hair d . C 1
42|L/T@252;temple 200 150 .62 W 6;hum 200 214 1.05 W laurel r . T 1;box 200 224 1 S 70 18;crowd 200 262 1.35 13 BRWG . 1
43|Y/G@246;tree 200 246 2.05 G 92;ring 200 164 1 Y 34 7;sit 200 250 1.65 O bun
44|O/G@252;hill 200 256 1.8 N 112 44;step 112 180 .8 3 S 1;step 210 178 .95 3 S 1;step 306 182 .7 3 S 1
45|L~D@204;galley 108 226 1.15 O W;galley -300 230 1.2 N R;boom 208 214 .7 W 44
46|S/T@248;wall 244 250 1.35 T 200 84;ladder 150 250 1.25 110;hum 84 256 1.15 A topk f spear;arrows 90 176 .9 4 K
47|V/N@250;hum 66 258 1.25 B hair k;sit 184 254 1.9 W bun;goblet 300 210 1.7
48|L/T@248;cloud 330 90;horse 190 256 1.36 K R greek spear
49|B/T@250;ashoka 200 258 1.22
50|O-Y/T@240;npyr 150 242 1.35 3;stone 338 246 1.2 N;flame 338 206 1;smoke 340 140 .9
51|L/W@246;mtn 96 246 1.4;mtn 296 246 1.5;elephant 128 258 .95 S 1;elephant 286 260 .95 S 1;snow 200 246 1 20
52|N/T@256;line 200 186 .95 6 T topk . 46;line 196 218 1.1 6 T topk . 46;line 200 264 1.35 5 T topk . 48
53|O-Y;gwall 200 220 1.15
54|C/T@248;cgate 262 250 1.15 R 2;ban 60 256 1.6 R 漢
55|O-Y/T@230;disc 320 104 1 R 34;dune 130 232 1;dune 340 240 .9;camel 84 256 1.05 1;camel 210 250 1.05 1;camel 334 256 1.05 1
56|B/T@238;step 268 238 1.5 5 N 0;step 82 238 .75 4 N 1
57|R;eidmar 200 160 1.08
58|L/T@248;aquad 262 248 1.2 4;hum 92 260 1.6 W laurel p . T 1
59|V-O/K@240;hill 200 244 1.3 K 130 66;cross 200 184 1.3 90;cross 112 206 .95 90;cross 288 206 .95 90
60|Y~B@206;sun 330 92 1 O;dhow 124 234 1.4 W;dhow 292 240 1.05 O;wav 206 254 .9
61|K-R/T@246;volc 226 246 1.25;ruin 78 254 1.05 W
62|M/N@250;box 158 256 1 N 130 46;hum 96 262 1.25 B topk c;box 168 214 1 W 70 7;box 288 200 1 W 50 74;box 350 212 1 W 50 74;ln 256 122 1 K 130 0 4
63|O/T@254;crowd 200 180 1.35 11 NHB scarf 1;crowd 200 246 1.8 9 NHB scarf 1
64|K~D@216;junk 98 240 1.05 N R 2;flame 78 170 1;flame 128 186 .8;ban 222 262 1.35 B 魏;ban 280 262 1.35 G 蜀;ban 338 262 1.35 R 呉
65|V/G@246;shrine 306 246 1.2;ring 142 124 1 Y 34 5;hum 126 260 1.7 W long r mir T 1
66|G/E@252;full 330 88 .9;tikal 200 252 1.08;palm 66 254 1.25;palm 338 254 1.1
67|D/T@248;arch 200 250 1.15 C;chirho 200 96 .72
68|O/N@252;q 230 156 1.1 0 170 W;stars 0 0 1 9;hum 92 260 1.5 W turban p . N 1
69|Y/T@248;obel 210 250 1.38 S;obel 300 250 .9 S;cross 110 250 .8 100;stone 110 250 1.3 N
70|E/N@250;mtn 200 250 1.7 G 0;pensive 200 254 1.55
71|S/G@236;cart 116 246 1.15;cart 262 238 .8;hum 340 256 1.15 N wild d round;hum 212 258 1.15 E wild f spear
72|A;box 300 330 1 V 200 330;hum 106 258 1.7 W laurel d . T 1;hum -294 258 1.7 Y crown d . T 1;bolt 200 256 3.1 K
73|O-R/T@246;ruin 132 248 1.45 W;crown 286 250 .9;disc 330 110 1 Y 30
74|V/N@250;books 108 254 1.35 7;scale 270 254 1.3
75|Y~B@216;galley 200 238 1.35 N O;buddha 200 224 1.25 Y
76|H~D@220;dome 300 222 1 S 66;ship 96 238 .85 N W 2;rat 206 264 1.35
77|N-O/T@248;step 246 250 1.4 4 H 1;flame 246 116 1.1;flame 196 168 .8;flame 300 180 .8;smoke 280 96 1.1 K;hum 70 258 1.1 N hair f basket
78|M/G@206;willow 44 214 1.25;willow 352 214 1.25;box 200 282 1 B 420 66;junk 196 252 1.2 N Y 3
79|D/N@252;stars 0 0 1 24;moon 334 88 1.1;mtn 200 254 1.75 H 0;cave 200 166 .8
80|G/N@252;camel 190 256 1.95 1;sit 176 146 .75 B topk;sit 210 146 .75 R topk
81|D/T@240;stars 0 0 1 20;moon 60 94 1.1;palm 344 244 1.25;palm 312 248 .9;camel 110 256 1.1 1;camel 214 254 1.1 1
82|L/T@244;rockd 200 246 1.5
83|C/N@248;roof 236 246 1.7 E R 76;hum 72 258 1.35 V hair b . . 1;vscroll 128 256 .95 詔
84|A;sillacr 200 196 1.28
85|M;grid 200 178 1.28;deer 344 262 .8;deer -54 262 .8
86|C;horsesh 200 180 1.25
87|T;rcity 200 160 1.18
88|Y/T@250;scale 200 256 1.45;pile 98 148 .8 Y 9;salt 302 148 .55;camel 200 262 .5
89|K-R/T@246;pagoda 316 246 1.15 4 N;flame 316 118 1.2;smoke 330 84 .7;horse 90 256 1.05 H A helm spear;horse 206 258 1.05 N K helm sword
90|M/G@246;sakura 334 250 1.5;oxcart 156 256 1.35
91|D/R@252;hum 126 260 1.55 W mitre b . C 1;hum -256 262 1.2 B no k . C 1;crown 216 146 .55
92|G/E@250;palm 46 254 1.4;palm 366 254 1.3;elephant 196 256 1.55 S 1
93|B/N@250;books 74 254 1 7;books 74 156 .7 3;astro 300 200 1.45;hum 184 260 1.5 W turban c book T 1
94|L~B@214;cloud 330 92;long 196 232 1.6
95|C;box 104 250 1 N 132 150;sit 104 226 1.35 T bun;arr 186 170 1 R 34 0 9;box 298 250 1 W 132 150;sit 298 226 1.35 K bun
96|L/G@226;fir 40 228 .9;fir 366 226 1;wall 230 228 1.2 N 190 56 1;onion 230 172 .6 NN;long 130 256 .85
97|E/G@252;tikal 200 252 1.05;tree 122 254 1.35 G 100;tree 280 254 1.4 G 104;tree 200 150 .8 E 80;tree 236 200 .6 E 80
98|Y~G@226;bridge 200 236 1.85 N 200;hum 112 172 .6 B topk f basket;hum 160 160 .6 R topk f staff;hum 214 158 .6 W topk d;hum 268 164 .6 O topk f box;junk 330 258 .5 N C 2
99|V;hrecr 200 240 1.32
100|S/G@220;turf 98 236 1.25;turf 200 226 .8;long 300 252 .85;hum 172 262 1.05 B vik d
101|Y~M@230;arch 290 232 1 C;dome 350 232 .6 C 60;palm 226 234 1.1;dhow 104 244 1.4 W
102|U;genji 196 246 1.45
103|O/T@244;yurt 336 246 1 R;horse 160 256 1.36 N B turban bow
104|S/T@248;church 88 250 1.25 C;onion 306 250 1.15 YYY;bolt 206 262 3 K
105|C/T@240;tow 60 244 1.7 A 26 116;tow 116 244 1.4 A 26 84;hum 292 212 1.05 R cap r book T 1;box 292 220 1 N 70 24;crowd 270 258 1.2 9 KNB cap
106|L/T@246;wall 300 248 1.2 T 180 96;horse 128 256 1.36 W W helm flag;shield 144 200 .46 W +
107|Y/G@246;gz 196 248 1.45;acacia 60 250 .9
108|V-P~D@212;angkor 200 214 1.42;lotus 90 254 1;lotus 310 258 1
109|C/G@248;horse 176 258 1.4 N R kabuto bow;fir 350 250 .9
110|L/G@232;yurt 70 236 .95;yurt 156 232 .75;horse 286 256 1.45 N B mong bow
111|G/N@254;doc 236 262 1.6 2 MAGNA;hum 92 260 1.6 R crown p . C 1;quill 172 190 .7
112|L/T@248;djenne 200 250 1.5
113|N-R/T@250;wall 296 246 1.25 T 180 86;flame 330 130 1;treb 96 254 1.35;disc 206 116 1 K 10
114|Y/G@248;sit 300 252 1.6 W mong;box 300 262 1 R 130 16;hum 92 260 1.4 B cap c book C;camel 190 256 .7 1
115|H~D@220;junk 76 236 .8 N C 2;junk 176 240 .85 N C 2;wall 340 246 1.1 S 130 44 0;hum -316 200 1.1 R kabuto b bow;bolt 126 116 1.4;rain 200 240 1 24
116|D/N@250;stars 0 0 1 22;moon 330 86 1.1;tree 214 252 2.1 E 96;sit 84 258 1 W turban
117|L/T@250;camp 306 252 1.25;hum 130 260 1.75 R laurel c book C 1
118|T/Y@252;sit 176 256 2.25 G crown N;coin 292 160 1 . Y 30;camel 346 256 .7 1
119|Y~B@226;stone 200 250 1.7 S;cactus 200 222 1.02;eagle 200 126 .74 N
120|S/G@246;line 110 258 1.15 3 G hood bow 54;arrows 236 176 1.15 7;horse -326 256 1 W R helm spear
121|P~B@216;pine 46 220 1.2;pine 360 220 1.1;gold 200 218 1.5
122|A/K@252;skel 66 258 1.4;hum 142 258 1.25 Y crown u;skel 214 258 1.4;hum 288 258 1.25 W veil u . . 1;skel -346 258 1.3
123|R;vase 200 260 1.7 W B
124|Y/T@246;dome 200 248 1.75 B 60;tow 74 248 1.2 B 24 130;tow 326 248 1.2 B 24 130
125|C~M@238;irwol 200 240 1.25;disc 320 84 1 R 22;disc 80 84 1 W 22
126|L~B@218;junk 196 238 1.62 N R 4;giraffe 116 212 .55
127|L;mtn 330 240 1.4 G 0;terr 170 256 1.25;llama 322 262 1.05
128|C/N@250;press 150 254 1.45;box 290 170 1 W 64 84;text 290 150 40 .;text 290 146 1 A 44;box 340 254 1 W 60 80;text 340 226 1 B 44
129|O/T@248;wall 296 250 1.25 C 200 104;cannon 100 254 1.6;ball 212 146 1.1 K 12;boom 268 150 .55 S 50
130|Y/T@232;askia 236 236 1.4;box 200 292 1 B 420 56;boat 92 262 1.5 N;hum 92 256 .8 W turban d staff N
131|K-R/N@248;pagoda 200 248 1.35 5 N;flame 140 246 1.6;flame 262 246 1.7;flame 200 110 1;ban 36 260 1.4 W 東;ban 318 260 1.4 K 西
132|O;shield 200 258 1.75 W q;crown 200 96 .75
133|H~D@214;tablemt 300 216 1;bigwave 380 262 .6 B;ship 126 238 1.2 N W 3 x;bolt 60 110 1.3;rain 200 240 1 20
134|L~B@212;palm 374 226 1.1;palm 342 230 .8;ship 84 226 .8 N W 3 x;ship 296 236 .75 N W 2 x;ship 190 246 1.05 N W 3 x
135|C;globe 200 160 1 B G 96;ln 190 54 1 R 0 212 7;fl2 86 236 1 RYR 90 60;fl2 262 236 1 |GR 90 60
136|O~B@216;ship 120 236 1.15 N W 3 x;palm 344 232 1.3;jarr 270 254 1 N;jarr 312 262 1.1 O;hum 226 262 1.1 W turban d . N
137|T;vitru 200 154 1.18
138|D;carp 200 252 1.6
139|S/N@252;door 226 254 1.35;doc 226 196 .72 0;hum 104 260 1.55 K cap r hammer C 1
140|P;amer 104 160 .98 T;dots 88 130 1 R 14 34;dots 108 214 .8 R 10 28;pox 284 160 1.12
141|K-O/T@246;step 292 248 1.35 4 S 1;flame 292 96 1.2;smoke 320 88 .8;horse 120 256 1.3 W H morion spear
142|D;stars 0 0 1 20;globe 200 164 1 B G 82;ring 200 164 1 Y 124 5 36;ship 92 150 .5 N W 3 x
143|P/G@248;dome 316 250 1.05 W 60;tow 250 250 .8 R 22 120;tow 380 250 .8 R 22 120;elephant 130 256 1.25 S 1
144|A/T@252;gsun 126 154 1.05;pile 126 258 1.3 Y 12;morion 290 236 1.15
145|L~B@226;ship 326 232 .7 N W 3 x;hill 96 230 1.2 G 90 34;gun 214 150 1.5
146|D;stars 0 0 1 14;helio 200 160 1.18
147|L~B@230;ship 316 234 .85 N W 3 x;hill 90 262 1.6 G 90 26;hum 128 256 1.7 K hair r cross C 1
148|B;amer 80 160 1.1 G;africa 320 186 1 Y;europe 306 74 .55 T;arr 272 82 1 W 0 76 6;arr 268 178 1 K -128 -22 9;arr 124 104 1 W 132 -26 6;chain 200 206 .8 5
149|O~D@208;galley 104 226 1.1 A R;moon 104 176 1 W;galley -296 230 1.1 N W;cross 298 206 .6 80;boom 202 200 .8 O 50
150|K~D@218;ship 96 236 .95 N Y 3 x;ship 298 240 1 N Y 3;flame 260 196 1.2;flame 312 176 1.5;flame 346 200 1;bolt 190 104 1.2
151|A/T@248;tenshu 262 250 1.2 K Y;gourd 96 262 1.3
152|L~B@216;cloud 70 92;turtle 186 236 1.45
153|M~B@204;ship 118 222 1.15 N W 3;crate 262 262 1.4 VOC;crate 344 262 1.2 茶;crate 302 194 1.1 丁子
154|S/G@236;kabutoB 104 196 1.2;kabutoB -296 196 1.2;ban 176 256 1 W 東;ban 222 256 1 K 西;text 104 262 1 東軍 26 W;text 304 262 1 西軍 26 W
155|L/G@240;fuji 100 240 1.05 B;tenshu 276 246 1.25 W H
156|M;palis 170 170 1.4;box 200 292 1 B 420 50;ship 336 256 .75 N W 3
157|C/G@254;tow 96 256 2.1 S 64 104;box 96 160 1 K 26 40;hum 176 128 1.25 r108 R hair u;dust 262 256 1.1 N 5
158|P~B@240;taj 200 238 1.4
159|B;dejima 200 142 1.45;ship 82 246 .8 N W 3;boat 312 236 .9
160|V;lobster 178 214 1.75
161|T/G@250;fl2 24 258 1.35 Y;fl2 116 258 1.35 W;fl2 208 258 1.35 R;fl2 300 258 1.35 B;fl2 66 180 .9 RYR;fl2 154 180 .9 RWR;fl2 242 180 .9 WRW;fl2 330 180 .9 RBR
162|B;doc 106 256 1.45 2;doc 294 256 1.45 2;dove 200 122 1.7
163|L~B@222;tablemt 236 224 1.45;starf 326 246 .7;ship 92 244 .95 N W 3
164|T/G@248;tent 336 246 1.1 R;tent 278 240 .8 Y;wings 120 198 1.15;horse 150 258 1.36 W R helm spear
165|L/G@248;tree 108 250 1.9 E 100;disc 176 176 1 R 11;dash 176 190 1 K 0 50 6;full 320 100 1.4;dash 200 236 1 K 150 -64 4 34
166|V~D@220;ship 124 238 1.2 N O 3;crown 302 150 .85;scroll 302 262 .95
167|S/G@250;stone 200 262 2.3 S;horse 196 182 .95 r-16 G G laurel
168|D/N@252;books 78 256 1.1 6;books 322 256 1.1 6;book 200 262 1.15 B;candle 200 236 1.7
169|L/G@250;line 200 256 1.5 5 B mitre gun 70
170|H/G@248;elephant 296 254 1.15 S 1;cannon 104 256 1.45;boom 176 206 .6 O;rain 200 250 1 26
171|C/H@248;fact 190 250 1.55 3;gear 340 226 1
172|M~B@214;hill 60 218 1 G 90 50;palm 44 184 .8;palm 86 190 .7;ship 240 240 1.35 N W 3;dash 110 252 1 W 280 -4 6 12
173|C;doc 122 258 1.5 0 1776;bell 292 244 1.55 Y 1
174|L~B@206;ship 72 220 .7 N W 3;ship 168 226 .8 N W 3;hill 340 256 1.4 O 90 46;tree 366 206 .9 G 90;hum 304 210 .95 N hair d spear N
175|S/H@248;castle 268 250 1.25;flame 268 128 1;fl2 60 258 1.9 |BWR
176|Y/R@250;clock 78 150 1;box 78 240 1 N 40 48;globe 160 168 1 B G 28;box 160 240 1 N 34 42;hum 300 258 1.7 B mong p . T 1;hum -222 262 1.2 R tri k . C
177|L/T@244;sphinx 252 246 1.25;hum 84 258 1.55 D bic d . C;stele 170 258 .7 K 1
178|B;box 200 330 1 R 420 170;fist 200 196 1.65 N;shack 200 214 1.15
179|A/R@254;hum 200 264 1.75 W laurel u . C 1;crown 200 94 .75
180|C/N@252;gavel 112 214 1.4;shack 280 150 1.05;doc 290 262 .75 1
181|S/W@240;onion 322 238 .7 GYR;flame 322 150 1.1;flame 282 196 .8;line 130 258 1.05 5 D bic gun 50;snow 200 250 1 30
182|L/G@246;mtn 90 246 1.2;mtn 318 246 1.4;horse 190 256 1.36 W B bic flag
183|P/N@252;hum 108 258 1.35 K hair p . C;hum -160 258 1.35 W long p . C 1;hum 246 258 1.35 D hair p . C;hum -298 258 1.35 R long p . C 1;candle 200 110 .6
184|M~B@212;hill 300 216 1.1 G 90 40;lion 308 190 .8 Y;casa 214 216 .7 4 W R;ship 96 238 1.05 N W 3;palm 372 216 .9
185|G/T@246;loco 118 250 1.3 K;wagon 262 250 1.15 G 4;wagon 366 250 1.15 G 4
186|L~B@222;casa 286 176 1.1 5 W W;casa 296 208 1.2 5 W W;casa 306 236 1.2 5 W W;ship 84 244 1 N W 3;boom 214 160 .7 O
187|O-Y/G@244;disc 200 150 1 Y 70;hum 104 256 1.35 W hair u . N;hum 200 256 1.5 R long u . N 1;hum 296 256 1.35 W hair u . N;chain 200 262 .8 7 1
188|M;fezb 128 218 1.35;doc 290 252 1.3 1
189|L~B@220;steam 112 240 1.15 K 1 1;junk 318 236 .95 N Y 2;boom 306 176 1.2 O 60
190|C~B@236;table 200 254 1.9 N 130;doc 164 188 .5 1;doc 236 188 .5 1;hum 56 258 1.45 R bic b . C;hum -344 258 1.45 B mong b . T 1
191|H/N@192;potato 200 192 1.75;cloud 90 90 1 S;cloud 300 84 1.1 S
192|O/S@250;barr 200 256 1.8;fl2 196 196 1.35 R 90 70;hum 110 180 .95 B cap u;hum 288 190 .95 N bowl r gun
193|L/T@230;mtn 330 232 1 N 0;river 60 262 1.2;hum 176 258 1.7 R somb b pan C;pile 310 258 1.5 Y 9
194|L/G@246;crystal 200 248 1.32
195|Y~B@222;fuji 296 222 .95 B;steam 140 240 1.45 K 1 1
196|D/N@250;bed 300 226 1;bed 330 258 1.2;hum 124 260 1.8 B nurse f lamp C 1
197|O/T@248;wall 282 250 1.3 R 210 92;dome 282 134 .4 R 60;hum 92 260 1.6 W turban r sword N
198|C;finch 116 134 1.35 1 N;finch 296 134 1.35 2 K;finch 116 250 1.35 3 E;finch 296 250 1.35 4 T
199|T/G@250;hum 108 260 1.65 B cap f gun C;hum -292 260 1.65 S cap f gun C;ln 200 60 1 K 0 200 4
200|Y/N@246;pine 200 200 1.3;sit 200 210 1.4 K topk;sit 60 262 1.05 B topk;sit 140 262 1.05 H topk;sit 260 262 1.05 B topk;sit 340 262 1.05 H topk
201|C/A@246;casa 300 246 1.4 4 A H;glamp 206 252 1.4;hum 84 258 1.5 K top d staff;hum 146 258 1.4 R hair d . T 1
202|Y;box 200 330 1 T 420 280;box 200 262 1 B 420 70;steam 120 236 1.05 W 1 0;steam 330 242 .8 R 1 0;camel 200 164 .85 1;palm 330 150 .7
203|L/T@248;loco 88 252 1.15 K;loco -312 252 1.15 D;dag 200 262 1.3 Y;boom 200 170 .4 Y 40
204|S;pickel 200 210 1.26;fl2 26 262 1.2 KWR;fl2 314 262 1.2 KWR
205|Y;phone 136 252 1.65;bub 300 176 1.5 W もしもし 84 -1
206|D;bulb 200 258 1.4
207|A/N@254;box 200 262 1 N 380 60;africut 200 168 1.05;hand 54 150 .9 r110 C;hand 346 150 .9 r-110 C
208|O/T@252;hum 60 258 1.3 W turban d . N 1;hum 130 258 1.3 K turban d book N 1;hum 200 258 1.3 O turban r . N 1;hum 270 258 1.3 B turban d . N 1;hum 340 258 1.3 G turban d book N 1
209|V;flower 334 128 .8 Y 12;tome 180 258 2 K 憲法
210|S~D@216;battle 116 232 1 S;battle -306 236 .95 H;boom 292 170 .8 O;jflag 76 176 .5
211|O/T@248;mtn 80 248 1 N 0;mtn 320 248 1.2 N 0;hum 110 260 1.5 W hair f round N;hum 200 260 1.7 Y plume f round N;hum 290 260 1.5 W hair f round N
212|K~D@222;battle 200 238 1.4 W;boom 200 166 1.8 O 60;smoke 236 110 1.2 H;palm 26 230 1
213|Y/T@248;cart 286 250 1.4;hum 104 260 1.6 N somb f gun C
214|T/S@248;wall 280 250 1.3 S 200 92 1;fl2 280 140 .6 B;hum 90 260 1.55 A helm r sword T
215|L/T@240;dune 130 244 1.2;flyer 214 132 1.45;hum 336 258 .9 K cap p . C
216|S~D@218;battle 186 238 1.55 S 1
217|K;sgrid 200 168 1.05;disc 200 176 1 Y 26;clock 84 96 .62 3 2;clock 316 96 .62 1 9;text 200 92 1 E=mc² 30 W
218|Y/T@250;cactus 60 254 1.4;cactus 346 254 1.1;hum 200 260 1.65 W somb f gun T
219|H/S@248;cgate 190 250 1.35 G 2;doc 340 262 .9 1;rain 200 250 1 26
220|L/T@252;fl2 40 262 1.8 RYBWK 110 84;braid 296 196 1.35
221|S/N@200;biplane 116 104 1;smoke 330 130 1 H;hum 86 252 1 G helm f gun;hum 156 254 1 G helm f gun;barb 262 200 1.1 3
222|L;locks 200 208 1.12
223|U/T@250;mtn 90 250 1.4 S;mtn 170 250 .8 S;flower 280 226 2.1 V 5
224|C;sykes 200 160 1.3
225|D/S@248;temple 200 206 1.1 G 8;fl2 70 236 1.5 R;fl2 254 236 1.5 R;crowd 200 258 1.55 11 KNH cap 1
226|M/S@250;bed 106 178 1.25;bed 106 252 1.35;hum 306 260 1.75 W mask d . C 1
227|L/S@250;tflag 60 200 1.3;tflag 158 190 1.2;ban 270 212 1.3 W 自由;ban 330 200 1.2 R 救国;crowd 200 256 1.6 11 WCB . 1
228|B/N@254;seats 200 246 1.55 4;hum 200 254 1.25 K hair r . C;box 200 262 1 N 60 34
229|Y/H@248;city 330 246 1.1 5;radio 252 252 .8 N;fordt 116 250 1.75;text 236 100 1 ♪ 46 R;text 290 120 1 ♫ 40 B
230|O~D@222;mosque 276 224 1.05 S H;disc 64 178 1 R 34;steam 112 242 .85 W 1 0
231|K-R/N@250;ryoun 210 252 1.25;flame 96 252 1.6;flame 330 252 1.5;flame 272 254 1;roof 60 256 .8 H N
232|S/H@252;graph 120 226 1.35 -1;line 296 260 1.15 4 KNHN bowl . 44
233|L~B@210;sun 60 90;box 200 330 1 C 420 84;hum 212 256 1.75 W no f staff N 1;walk 96 258 1 W T hair;salt 326 252 .9
234|K/N@230;stars 0 0 1 16;rail 200 236 1;boom 236 206 1.4 O 60;hum 90 262 1.3 E cap f gun
235|K-R/H@250;dome 216 246 1.5 S 76;flame 216 116 1.7;flame 150 180 1.2;flame 284 180 1.2;books 70 262 .8 5;flame 70 200 .9
236|H/N@248;bomber 100 90 .8 K;bomber 210 74 .7 K;bomber 310 98 .8 K;casa 190 250 1.35 6 T A;boom 250 200 1 O
237|Y~M@224;bridge 200 240 2.1 S 200;lion 96 178 .45 S;lion 200 164 .45 S;lion 304 178 .45 S
238|N/H@248;bomber 90 90 1 K;bomber 300 104 1 K;tank 86 254 1.05 S;tank 208 256 1.15 S;tank 332 254 1.05 S;smoke 370 200 .8
239|L~D@218;carrier 186 236 1.4 H;bomber 120 96 1 r38 B;bomber 214 74 .8 r38 B;boom 262 190 1.2 O
240|S~D@200;box 200 330 1 T 420 92;lcvp 104 226 1.25;hedge 262 250 .9;hedge 336 256 1;hum 196 256 1 E helm f gun
241|S/T@248;gdome 180 250 1.55;orizuru 324 148 1.1 R;orizuru 340 226 .8 Y
242|L/G@248;unhq 170 250 1.25;fl2 256 254 .9 B;fl2 296 254 .9 R;fl2 336 254 .9 G
243|M/G@248;diet 180 250 1.45;dove 326 112 1.4
244|O/T@244;ptrain 96 184 1.2;arr 172 160 1 K 50 0 8;ptrain -304 250 1.2;arr 228 226 1 K -50 0 8
245|L/T@240;steam 88 214 .8 K 1 0;hill 70 252 1 T 110 26;key 226 250 1.6;walk 312 254 1 N T hood staff;walk 360 258 .8 A T hood
246|W;hand 70 256 1.5 C;hand 156 256 1.5 N;hand 242 256 1.5 T;hand 328 256 1.5 #5a3826
247|R/S@250;cgate 200 250 1.55 R 2;disc 70 96 1 O 18;disc 330 96 1 O 18
248|D~B@252;umb 200 214 1.35;fl2 60 262 .9 BWR;fl2 110 262 .9 |BWR;fl2 262 262 .9 RWR;fl2 312 262 .9 |GWR
249|B;korea 196 166 1.25;dash 90 156 1 R 220 -4 9
250|O~B@226;ggb 200 232 1.05;doc 330 256 .8 2
251|O-Y/G@226;disc 60 112 1 R 26;heli 130 118 1.3 E;heli 296 88 .9 E;palm 350 232 1.3;rice 150 254 1.3;hum 268 258 1.1 N cone f
252|G/N@252;globe 200 106 1 B Y 44;hum 58 260 1.3 W turban d . N;hum 116 260 1.3 K fez d . T;hum 172 260 1.3 B cap d . T;hum 228 260 1.3 O plume d . N 1;hum 284 260 1.3 G gat d . C 1;hum 340 260 1.3 R turban d . N 1
253|Y~B@210;sunk 120 236 1.15;sunk -300 240 .85;jet 260 96 1 S;jet 130 80 .7 S
254|K;stars 0 0 1 26;earth 88 266 1 110;sput 252 138 1.5
255|C/T@256;fl2 44 172 1.25 |KYR 90 62;fl2 164 172 1.25 |BWR 90 62;fl2 284 172 1.25 KRY 90 62;fl2 44 262 1.25 |GWR 90 62;fl2 164 262 1.25 RWL 90 62;fl2 284 262 1.25 RWB 90 62
256|Y/T@248;capitol 296 246 .8 W;palm 46 250 1.4;tank 176 256 1.45 E;hum 176 178 .9 E wild u gun;hum 210 180 .8 E cap u
257|O;africa 200 168 1.4 G;afst 200 176 1.35
258|S/H@250;wallb 262 252 1.05 S 5;crane 90 250 1.1;hum 86 260 1.1 H hard c box C
259|B;stars 0 0 1 18;cosmo 200 214 1.3
260|K-O/E@248;palm 38 252 1.3;palm 372 252 1.2;mtruck 126 254 1.15 E;mtruck 290 258 1.15 E
261|S/G@250;obel 338 246 .9 W;temple 160 206 1.15 W 8;crowd 200 258 1.55 11 KWBN . 1;hum 326 262 1.05 K hair r sign N
262|L/G@240;fuji 96 240 1 B;shin 214 252 1.35;torch 350 208 .9
263|O/R@252;disc 200 130 1 R 60;crowd 200 200 1.3 13 EEB cap 1;crowd 200 258 1.7 9 EEB cap 1;rbooks 200 156 1.3 7
264|Y/T@240;jet 90 116 1.2 S;jet 212 90 1.2 S;jet 316 126 1.2 S;boom 200 236 1 O;boom 322 240 .7 O
265|V/H@250;peace 200 142 1.25 60 W;crowd 200 262 1.4 13 RYBM . 1
266|K/S@238;stars 0 0 1 26;earth 72 96 1 26;lander 264 246 1.5;astn 128 254 1.4
267|P/G@248;panda 116 250 1.45;shisa 298 250 1.45
268|O/H@250;pump 100 256 1.6 R;car 222 254 1 B;car 336 254 1 Y;text 280 130 1 品切れ 34 K
269|O/S@252;city 200 252 1.1 7 SSS;box 220 176 1 W 90 36;ladder 262 176 .8 90;heli 250 104 1.25 E;line 166 142 .5 5 WBNR . . 30
270|M/G@226;city 236 226 1.5 9;crane 90 226 1;rice 130 256 1.2;rice 290 260 1.2;hum 60 258 .9 B cone
271|O/T@250;azadi 200 220 1.2;crowd 200 262 1.55 11 KNH . 1
272|S/H@250;crane 86 224 1.25;crane 306 224 1.25;fl2 180 214 1.4 WR;crowd 200 260 1.5 11 BHK hard 1
273|L/W@246;sun 330 92 1.1;kreml 160 248 1.12;drops 160 262 1 B 6;crack 300 254 1 B
274|N-O/H@248;reactor 138 250 1.5 1;flame 124 140 1.2;smoke 140 96 1.1 K;ferris 338 250 1.05
275|V/S@250;brand 200 168 .9;wallb 78 252 1 W 4 1;wallb 330 252 1 W 4;crowd 90 166 .9 7 RBYG . 1;stone 212 256 .8;stone 240 258 .5
276|S/H@250;tank -240 256 1.35 E;tank -352 254 1.2 E;hum 88 258 1.25 W hair d
277|D/S@248;brand 200 250 1.6;fw 74 104 1 R;fw 330 100 1.1 Y
278|L/S@248;kreml 280 250 1.05;fl2 60 262 1.8 WBR 100 56;arr 166 200 1 R 0 44 9;arr 40 220 1 B 0 -44 9
279|D;crt 200 250 1.5 K;text 200 166 1 WWW 40 B;ln 44 100 1 L 60 40 3;ln 356 100 1 L -60 40 3;disc 40 98 1 Y 12;disc 360 98 1 Y 12;disc 36 210 1 G 10;disc 364 210 1 R 10;ln 44 208 1 L 60 -10 3;ln 356 208 1 L -60 -10 3
280|M;cup 200 180 1.1;earth 200 132 1 58
281|D;eu 200 160 1.35
282|Y/T@250;ballot 326 254 1.35;hum 36 258 1.2 R hair f . N;hum 90 258 1.2 G long f . N 1;hum 144 258 1.2 B hair f . C;hum 198 258 1.2 O hair f . N;hum 252 258 1.2 K long f . T 1
283|S/H@250;hanshin 200 230 1.05
284|D~B@232;city 258 232 1.5 8;fw 80 96 1 R;fw 170 76 .8 Y;junk 96 248 .8 N R 3
285|O;note 86 104 1 r-16 ฿;note 204 90 1 r10 ₩;note 310 110 1 r-8 $;graph 206 252 1.4 -1
286|O-Y/T@244;mtn 90 244 1.1 T 1;mtn 312 244 1.1 T 1;tref 200 142 1.3 40;crack 200 254 1.4
287|K~D@240;city 90 240 1 5 HHS 1;city 316 240 1 5 HHS 1;beam 188 240 1 L 0 -200 15;beam 214 240 1 L 0 -200 15
288|L~B@222;cargo 176 240 1.4;crane 340 226 1.35
289|G;africa 200 170 1.25 W;ring 200 162 1 Y 118 9
290|Y/T@248;palm 46 252 1.3;fstatue 192 252 1.35;tank -330 256 1.05 T
291|L/C@246;bigwave 128 252 1.35 B;palm 318 250 1.45;hut 366 256 .9
292|V;smart 200 256 1.52
293|S/H@250;tower2 70 250 1.2 170 L;tower2 130 250 1.1 140 B;graph 250 160 .9 -1;hum 226 258 1.3 D hair c box C;hum 310 258 1.3 R long c box C 1
294|O/T@252;tent 80 206 1 W;tent 160 196 1 B;tent 250 200 1 W;tent 330 206 1 R;crowd 200 258 1.6 11 KBRG . 1
295|S~B@236;reactor 330 236 .8 0;lonepine 110 246 1.15;wav 230 254 1.2 W;wav 330 262 1
296|T/S@250;ruinb 106 252 1.5 T;ruinb 226 250 1 S;walk 306 258 1 B T hood;walk 354 260 .7 R T hair
297|K;collide 200 160 1.1
298|B;crimea 200 200 1.8 Y;fl2 300 140 .8 WBR;arr 320 170 1 R -46 24 9
299|G/E@252;eiffel 104 254 1.3 G;thermo 220 252 1.3 .3 G;text 310 160 1 1.5℃ 44 W
300|D;eu11 164 160 1.3;arr 214 82 1 W 60 -4 7;estar 318 80 1;parl 330 256 .6
301|K/N@246;bhring 200 150 1.02;dish 60 252 .85;dish -340 252 .85
302|P;virus 200 158 1.38 R 12 R
303|T/S@240;mtn 80 240 1 N;mtn 330 240 1 N;airl 224 176 1.35 S;line 170 262 .9 6 KWBN hair . 44
304|S/E@246;ruinb 292 248 1.35 S;sunflower 98 256 1.5 3;smoke 330 120 .9 K
305|U;lap 126 250 1.35;net 126 184 .62;robot 296 250 1.2 S;brushp 352 236 1
306|N-O/T@250;ruinb 100 252 1.35 C;ruinb 210 250 1.1 S;smoke 120 100 1.1 K;smoke 230 130 .9 K;barb 326 256 .7 3
307|O/T@232;box 200 330 1 T 420 98;river 330 250 1.3;tent 60 226 .8;tent 130 236 .9;tent 210 228 .8;smoke 90 160 1 K;walk 200 262 1 O N hood
308|O/G@250;india 200 140 1.2 W;crowd 200 260 1.5 13 RYGBWOPB
309|R;earth 148 164 1 82;flame 148 82 1;flame 96 100 .8;flame 200 100 .8;thermo 326 250 1.4 1 R
310|K;globe 200 164 1 D S 92;flame 140 130 .7;flame 190 110 .7;flame 236 150 .7;flame 170 190 .7;flame 250 206 .7;flame 210 240 .7;flame 126 210 .7;flame 270 120 .7
311|L/W@248;mtn 200 250 1.7 S;jet 84 110 1.1 G;jet -316 110 1.1 O
312|K/T@248;dome 74 250 .8 W 50;azadi 330 250 .7;dash 316 170 1 O -200 10 7 -110;dash 90 180 1 Y 190 0 5 -60;boom 200 82 .8 Y
313|K;stars 0 0 1 28;planet 296 176 1 moon 92;earth 58 90 1 22;orion 124 160 1.15
314|K;stars 0 0 1 30;disc 40 100 1 Y 7;dash 60 104 1 Y 150 40 4;voy 278 160 1.5;text 130 92 1 1光日 26 Y
315|K/S@240;stars 0 0 1 26;bigrkt 250 238 .95 W;astn 110 256 1.35
316|O/G@248;bigrkt 236 236 1.15 W;fl2 60 256 1.2 OWG 80 60;cloud 130 230 1;cloud 330 236 1.1
317|C;tiles 200 186 1.12
318|K/S@240;stars 0 0 1 24;earth 330 92 1 24;lander 140 248 1.5 R;rover 296 254 1.2 W
319|D;brain 126 196 1.5 P;net 290 160 1.1;arr 186 150 1 Y 32 0 7
320|M/H@248;ev 96 256 1.55;car 232 254 1.45 G;pump 350 256 .9 S;x 350 214 1.1
321|V;toka 200 160 1.12
322|O/R@244;dune 300 248 .8 R;rocket 250 238 1.15 W S;astn 118 258 1.5;dust 250 252 1.4 T
323|D;earth 200 290 1 120;sat 84 110 .95;sat 316 110 .95;atom 200 100 .7 P;dash 120 100 1 P 160 0 5 -20
324|M/G@254;scale 200 258 1.55;fact 92 148 .42 2;tree 308 148 .6 G 96
325|Y/T@250;city 206 200 1.6 9 OBVG;crowd 200 256 1.75 10 ROYB hair
326|L~B@230;turb 100 238 1 W 120;turb 200 246 1.15 W 126;turb 300 238 1 W 120;derr 366 236 .6 K
327|Y;gwall 200 190 1.05;solar 110 262 1.1 3;turb 326 236 .8 W 110
328|D/K@248;stars 0 0 1 22;comet 250 118 1.25 L -24;tel 96 252 1;hum 146 254 .9 B hair r;hum 180 256 .6 R hair r
329|P/G@250;hum 88 256 1.45 B bun u . C;hum 160 256 1.4 R bun u . C 1;cake 298 256 1.4 90
330|O/T@244;sun 200 96 1.2;dome 316 244 .75 W 56;solar 116 254 1.25 3;cow 270 262 .8
331|Y/N@248;acacia 44 250 1;arm 130 252 1.3 O;arm -286 252 1.3 O;car 208 250 .95 G
332|L;bellc 200 238 1.12
333|M/S@252;tankb 116 254 1.45 L;arr 188 180 1 K 40 0 9;steak 302 214 1.45
334|O~B@214;city 176 236 1.45 8 SLHB;_;wav 120 240 1.2;wav 230 250 1;thermo 346 256 1.35 .95
335|K;stars 0 0 1 20;earth 200 160 1 74;sgridn 200 160 1.35
336|W;japan 150 168 1.55 G;line 326 236 .8 3 B hair . 34;text 326 110 1 ½ 44 R
337|K;stars 0 0 1 20;earth 200 330 1 130;depot 172 150 1.25;shipS 326 150 1.1 W R
338|K-B~D@236;stars 0 0 1 14;sela 200 236 1.25 220;wav 80 254 1;wav 320 254 1
339|O-Y/T@228;csp 200 236 1.15;camel 60 262 .6 1;dune 350 236 .5
340|K;stars 0 0 1 22;earth 66 220 1 66;full 330 96 1.7;dash 124 176 1 Y 160 -60 5 -26;airl 214 150 .7 r-22 W
341|K;stars 0 0 1 16;earth 200 330 1 130;beam 200 126 1 M 0 96 22;sps 200 118 1.35
342|L~B@226;dial 200 170 1.55;cloud 74 108 1.1;sun 330 100 1.1
343|K;sol 34 160 1 Y 60;ln 100 110 1 Y 96 22 3;ln 100 210 1 Y 96 -22 3;disc 210 160 1 S 42;ring 210 160 1 O 43 3;earth 346 160 1 32
344|K/S@230;stars 0 0 1 22;earth 60 92 1 22;bd 104 236 1.05 L 3;mdriver 262 224 .9
345|O/R@240;mtn 330 240 1.3 R 0;full 330 88 .5;bd 190 246 1.75 L 3;rover 340 262 .9
346|K;stars 0 0 1 22;earth 40 238 1 46;planet 362 84 1 mars 34;hab 200 160 2.3 S 44
347|K;stars 0 0 1 16;planet 324 262 1 mars 130;rock 156 146 1.15 N 90 54;base 150 100 1;shipS 300 96 .9 W B
348|D/K@246;torus 200 140 1.25;city 100 248 .8 5;city 310 248 .8 5
349|K;stars 0 0 1 20;ring 200 160 1 S 140 12 40;earth 200 160 1 76
350|L~B@222;sun 60 92;seapad 200 214 1.35;rocket 254 164 .7 W R
351|K;cylin 200 160 1.02
352|B/N@256;earth 110 104 1 34;full 200 96 1.2;planet 290 104 1 mars 34;seats 200 262 1.7 3
353|K;stars 0 0 1 18;rock 190 176 1.55 S 86 52;derr 190 110 .75 O;shipS 330 90 1 W Y
354|L~B@180;hexi 100 190 1.15 G;hexi 300 190 1.15 M;hexi 200 238 1.55 G
355|K/S@236;stars 0 0 1 20;hill 200 238 1.6 S 120 34;base 108 244 1.5;drops 230 196 1.2 L 5;tankb 300 250 1.15 S
356|L/G@248;arco 200 250 1.2;tree 40 252 .9;tree 364 252 .9
357|D/K@254;icecut 200 166 1;sub 240 178 .95 Y;vent 104 256 1.1
358|K;stars 0 0 1 20;earth 66 208 1 70;shield 172 200 .9 B *;beam 196 150 1 M 90 -40 9;rock 326 100 .9 N 56 40
359|M/G@240;city 300 206 1 5 SSS 0;tree 330 244 1.1 E 100;tree 250 240 .9 G 90;tree 60 246 1.3 E 104;deer 176 256 1.35
360|K;stars 0 0 1 20;earth 200 262 1 92;gauge 200 158 1.35 1.0 1 O
361|K;stars 0 0 1 20;lag 178 160 1.16
362|O;cloud 60 110 1.3 Y;cloud 330 90 1.2 Y;aerost 200 206 1.3;cloud 80 256 1.6 C;cloud 210 266 1.7 C;cloud 340 258 1.6 C
363|K/H@226;stars 0 0 1 16;planet 296 128 1 jup 72;base 90 236 1.4;base 160 250 1.2;ring 290 252 1 K 36 4 8
364|O/N@216;saturn 306 104 1.1 34;box 200 330 1 K 420 84;boat 120 256 1.5 W;ln 120 238 1 K 0 -60 4;base 300 230 1
365|K;stars 0 0 1 22;earth 34 252 1 34;beam 60 236 1 M 170 -76 14;sail 290 134 1.2 L 66
366|K;stars 0 0 1 20;einst 150 160 1.12;tel -318 220 1.3
367|K;stars 0 0 1 14;disc 6 160 1 Y 44;ssys 188 160 1.05
368|K;stars 0 0 1 14;rocks 200 110 1 9 N;rock 200 206 1.6 N 86 38;city 200 152 1 6
369|K;stars 0 0 1 12;planet 256 172 1 venus 96;disc 96 110 1 D 42;ring 96 110 1 Y 43 3;rain 250 240 .5 20 B
370|K;stars 0 0 1 12;earth 58 220 1 34;planet 186 92 1 mars 26;planet 330 200 1 jup 44;beam 84 200 1 M 84 -88 5;beam 210 104 1 M 90 74 5;beam 94 224 1 M 190 -14 5;packet 126 150 1.2;packet 262 146 1.2;packet 190 216 1.2
371|K;stars 0 0 1 14;hollow 200 162 1.3
372|D/K@256;icecut 200 160 1;bd 200 256 1.5 L 3;sub 90 168 .7 Y
373|K;stars 0 0 1 12;planet 200 160 1 jup 90;hab 76 110 .9;hab 326 120 1;hab 250 246 .9
374|K;sol 200 160 1 Y 52;pan 200 160 1.05 B 9 92;shipS 66 100 1 W B;shipS 330 236 1 W B
375|K;sol 370 60 1 Y 40;halfp 130 164 1.2
376|L/G@240;balloon 306 176 .85 R;giraffe 86 250 1;elephant 210 254 .95 S;tree 356 250 1.2;tree 30 250 .9 E
377|V;emb 200 160 1.12
378|K;stars 0 0 1 12;sol 46 160 1 Y 40;beam 96 140 1 M 170 -56 8;beam 100 160 1 M 200 6 8;beam 96 182 1 M 150 60 8;planet 290 78 1 mars 24;planet 336 168 1 jup 34;earth 268 246 1 22
379|K;stars 0 0 1 14;mirror 350 160 .8;marsg 180 162 1.12
380|O;jband 200 170 1.05;scoop 186 150 1.45
381|K;stars 0 0 1 12;saturn 116 118 1.6 40;rocks 260 220 .9 9 L;shipS -300 170 1.6 W O
382|K;stars 0 0 1 12;planet 110 176 1 nep 100;hab 300 120 1.2;tankb 306 250 .8 B
383|K;stars 0 0 1 26;arro 200 180 1.6;disc 44 80 1 Y 5
384|L/G@232;mtn 316 232 1.2 R 0;river 230 256 1.2;hum 100 256 1.5 O hair u . T;tree 176 240 .8;fir 356 246 1
385|K;stars 0 0 1 26;genship 206 160 1.08
386|K;sol 200 160 1 Y 34;dots 200 160 1.1 L 150 150;text 200 86 1 1兆人 34 W
387|K;stars 0 0 1 14;dy40 200 160 1.15
388|N-O/T@240;sol 110 106 1 Y 36;sol 250 88 1 O 18;bd 200 246 1.6 L 3
389|K;stars 0 0 1 12;slift 200 196 .94
390|K/D@238;sol 288 150 1 R 74 A;base 80 244 1.5;base 150 256 1.1;stars 0 0 1 10
391|K;stars 0 0 1 18;ram 214 160 1.05
392|K;stars 0 0 1 8;ring 200 160 1 T 150 12 46;ring 200 160 1 N 94 8 28;sol 200 160 1 O 32;hab 330 120 .8
393|K;stars 0 0 1 28;dytree 200 226 1.12
394|K;stars 0 0 1 8;rocks 200 130 1.1 14 N;planet 200 180 1 green 50;ring 200 180 1 L 66 5;boom 262 132 .5 O
395|K;disc 14 160 1 R 58;planet 108 160 1 mer 13;planet 146 160 1 venus 14;planet 184 160 1 mars 13;planet 222 160 1 green 14;planet 262 160 1 ura 15;planet 304 160 1 nep 16;planet 346 160 1 ice 14
396|K;stars 0 0 1 14;swarm 200 214 1.2 50 6 B Y;gauge 200 132 1.05 2.0 1 Y
397|K;stars 0 0 1 16;sol 236 160 1 Y 58;mirror 110 160 1.2 S;arr 316 160 1 M 54 0 10
398|K;smap 200 160 1.1 20
399|K;stars 0 0 1 22;dsph 200 160 1.2
400|K;stars 0 0 1 14;hour 200 250 1.6;sol 90 120 1 Y 30;sol 316 200 1 O 40
401|K/S@246;stars 0 0 1 18;vault 176 248 1.25;books 330 252 .8 6;dna 356 170 .5
402|K;stars 0 0 1 20;dock 200 160 1.05
403|K;stars 0 0 1 10;snet 200 160 1.15
404|K;stars 0 0 1 12;gal 200 160 1.3 Y W 0 1;ring 200 160 1.3 G 62 9 39
405|K/H@246;sol 112 112 1 L 46 B;disc 200 76 1 W 8;fact 240 248 1.3 3
406|K;stars 0 0 1 18;disc 200 160 1 W 26;ring 200 160 1 O 60 14 60;ring 200 160 1 S 92 5 30;beam 226 150 1 M 150 -60 8
407|K;stars 0 0 1 18;obl 180 150 1.15;hab 340 236 .9
408|K;ring 200 160 1.15 T 140 34 44;ring 200 160 1.15 N 92 12 28;sol 200 160 1 L 32 B;shipS 90 226 1 W O;shipS -320 100 .9 W O
409|N-O/H@248;planet 90 116 1 nep 46;planet 214 86 1 mars 26;planet 320 130 1 green 38;city 200 250 1.3 9
410|K;stars 0 0 1 14;sol 66 200 1 Y 24;sol 330 100 1 R 20;beam 92 188 1 P 214 -76 6;packet 150 160 1.4;packet 246 126 1.4;text 220 220 1 4年 40 W
411|K;stars 0 0 1 16;probe 66 160 .8;probe 170 104 .7;probe 170 216 .7;probe 300 76 .6;probe 300 132 .6;probe 300 188 .6;probe 300 244 .6;arr 106 146 1 Y 26 -18 4;arr 106 174 1 Y 26 18 4;arr 208 96 1 Y 40 -10 4;arr 208 112 1 Y 40 10 4;arr 208 208 1 Y 40 -10 4;arr 208 224 1 Y 40 10 4
412|D;pleia 190 160 1.5
413|K;stars 0 0 1 16;betel 146 160 1.15;dish -324 250 1.2
414|D;stars 0 0 1 26;shake 200 166 1.25
415|K;helix 200 140 1.15;box 200 268 1 N 420 22;hum 80 262 .8 B hair p;hum 330 262 .8 R long d . T 1
416|T/N@252;hum 60 258 1 B hair d . N;hum 128 258 1.75 V no d . C 1;hum 204 258 1.2 M hair u . L;hum 268 258 .75 O wild d . S;hum 336 258 1.45 G long d . P 1
417|K;neb 200 160 1.5 P V;disc 190 130 1 Y 12;disc 222 146 1 W 10;disc 200 166 1 L 11;ring 90 190 1 T 30 7 10;disc 90 190 1 O 9;ring 320 110 1 T 26 6 9;disc 320 110 1 O 8;shipS 300 220 1.1 W B
418|U/N@254;sglobe 200 238 1.2;hum 60 260 1.05 B hair d . T;hum -340 260 1.05 R long d . C 1
419|K;stars 0 0 1 12;bh 130 160 1.35 30 O;clock 314 100 .8 1 0;clock 314 214 .8 9 6
420|K;many 200 160 1.05
421|K;stars 0 0 1 18;ringn 170 150 1.2;airl 306 232 .7 W
422|K;stars 0 0 1 12;shells 190 170 1.12
423|K;stars 0 0 1 12;gal 200 160 1.35 Y S 0 1;ring 272 194 1 M 40 6;disc 272 194 1 M 10
424|K;gal 200 160 1.35 Y D 0 1;smap 200 160 .85 14
425|K;stars 0 0 1 14;beam 400 40 1 P -190 84 30;shield 176 190 1.2 B *;earth 76 220 1 48
426|K/D@248;stars 0 0 1 34;q 270 146 1 ? 150 W;dish 104 256 1.6
427|K;stars 0 0 1 16;gal 98 180 .8 Y L -20;gal 302 130 1 Y W 30;arr 150 164 1 R 34 -10 8;arr 240 146 1 R -34 10 8
428|B;stars 0 0 1 16;pillars 180 164 .98;hab 320 110 .9
429|K;neb 200 160 1.35 B R;pulsar 200 160 1.15
430|K;stars 0 0 1 14;sol 330 120 1 L 60 B;ln 290 130 1 L -120 36 16;bh 126 176 1.2 28 O
431|K;stars 0 0 1 14;etac 170 160 1;shield 350 230 1 M *
432|K;gal 200 160 1.4 Y W 0 1;dash 292 190 1 R -190 -56 8 -70;ban 98 136 .6 R
433|K;stars 0 0 1 12;galh 200 160 1.35
434|K;stars 0 0 1 14;ring 200 160 1 L 160 3 52;bh 200 160 1.6 32 O;hab 340 96 .8;hab 60 226 .8
435|K;gal 200 214 1.15 Y W 0 1;gauge 200 130 1.15 3.0 1 V
436|K;stars 0 0 1 22;gal 270 130 1.25 Y L -30;shipS 80 226 1.1 W R;shipS 140 250 .9 W R;shipS 60 176 .8 W R
437|K;stars 0 0 1 16;sol 130 160 1 Y 56;ln 180 160 1 S 80 0 12;box 286 184 1 S 60 48;flame 330 160 1.2 r90 O;ring 130 160 1 S 76 6 20
438|K/H@250;dots 200 150 1.6 Y 90 130;dots 190 140 1.4 O 60 130;city 200 252 1.35 9
439|K;stars 0 0 1 10;arms4 200 160 1.35
440|K/D@244;glob 200 146 1.7 Y 54 110;bd 200 252 1.35 L 3
441|K;stars 0 0 1 10;edge 200 218 1.3 W Y;dish 200 150 1
442|K;stars 0 0 1 10;gal 200 100 .55 Y W;dish 66 252 1.15;dish 334 252 1.15;dash 96 180 1 M 210 0 5;dash 86 188 1 M 110 -72 4;dash 314 188 1 M -110 -72 4
443|K;stars 0 0 1 10;ln 84 110 1 M 116 100 6;ln 200 210 1 M 120 -90 6;ln 84 110 1 M 236 10 6;bh 84 110 .8 26 O;bh 320 118 .8 26 V;bh 200 210 .8 26 B
444|K;stgrid 190 160 1.25
445|K;stars 0 0 1 14;irr 230 146 2 L 30;shipS 80 230 1.2 W R;shipS 170 246 .9 W R
446|K;stars 0 0 1 14;irr 250 140 1.35 r40 U 20;base 90 250 1.7;box 90 258 1 S 130 12
447|K;stars 0 0 1 10;glob 270 130 1.2 S 60 60;sat 116 200 1.3 O;beam 150 186 1 M 90 -44 5
448|K;stars 0 0 1 10;m33 200 160 1.2;probe 70 90 .8;probe 330 236 .8
449|K;gal 70 100 .4 Y W 10;gal 200 80 .5 O L -20;gal 330 120 .45 Y P 30;gal 120 220 .45 Y M 0;gal 290 230 .55 O W 20;ring 200 160 1 G 34 4;ring 200 160 1 G 54 3;q 200 160 .8 ? 80 G
450|K;stars 0 0 1 12;web 200 120 1.05 V;road 200 210 1.3
451|K;stars 0 0 1 10;wormh 200 160 1.15 L P;earth 74 160 .5 40
452|K;casi 200 156 1.15
453|L/H@246;casa 200 246 1.5 8 C R;port 120 194 1 26 V P 50;port 292 194 1 26 B G 50;hum 156 258 1.2 R hair f;hum -250 258 1.2 G long f . T 1
454|D/H@248;port 220 156 1.45 60 O L;crate 80 252 1.1 地球;crate 336 252 1.1 火星;truck 200 256 .9 B
455|K;stars 0 0 1 10;planet 96 160 1 jup 90;port 304 160 1.15 50 V L;chain 206 160 .75 4
456|V;clock 200 150 1.7 4 7;arr 84 210 1 R 0 -90 9;no 330 210 .9
457|K;stars 0 0 1 30;disc 44 90 1 Y 6;port 226 164 1.4 54 S D;rocks 160 220 .7 8 L
458|K;bh 200 160 1.3 28 O;port 80 90 .5;port 320 90 .5;port 60 220 .5;port 340 220 .5;port 200 70 .45;port 200 250 .45
459|K;metro 200 160 1.1
460|K;glob 200 130 1.45 Y 58 100;port 200 214 1 60 V D 26;stars 0 0 1 8
461|S/H@252;scaf 200 164 1.05;port 200 160 1.3 54 V L;hum 70 260 1.05 O hard p;arm -340 256 .9 O
462|K;wormh 200 160 .9 K K;bh 80 160 1 28 O;bh 320 160 1 28 O
463|K;stars 0 0 1 10;irr 90 110 1.1 L 18;irr 300 220 .8 U 14;port 220 130 .8 44 V L;port 190 226 .5 44 V L
464|K;gal 76 160 .66 Y W -20;gal 324 160 .7 Y L 30;wormh 200 160 .62 V V
465|V/N@252;gal 200 104 .6 Y W;seats 200 258 1.65 2;ring 200 196 1.4 N 60 12 16
466|K;port 76 100 .75 50 V K;irr 76 100 .4 L 10;port 200 90 .75 50 V K;irr 200 90 .4 U 10;port 324 100 .75 50 V K;irr 324 100 .4 P 10;port 76 218 .75 50 V K;irr 76 218 .4 M 10;port 200 226 .75 50 V K;irr 200 226 .4 L 10;port 324 218 .75 50 V K;irr 324 218 .4 U 10
467|D/N@256;contour 200 180 1.2;hum 54 262 1 B hair p;hum -350 262 1 V long p . T 1
468|D;bprint 200 160 1.3
469|K;stars 0 0 1 12;m87 150 176 1.15
470|K;expg 200 160 1.05
471|K;glob 90 130 .9 O 50 40;glob 300 110 .8 P 50 34;glob 210 230 .8 Y 50 34;port 190 126 .55 50 V L;port 270 190 .5 50 V L;port 126 210 .5 50 V L
472|K;lani 196 160 1.15
473|K/N@256;web 200 110 1 P;seats 200 262 1.8 3 VPU
474|K;glob 70 90 .7 Y 60 40;glob 200 80 .8 O 60 46;glob 330 100 .7 P 60 40;glob 130 226 .8 W 60 46;glob 280 226 .8 M 60 46;dash 96 104 1 V 80 -20 6;dash 226 86 1 V 80 12 6;dash 160 216 1 V 90 6 6
475|K;web 200 150 1.05 D;high 200 200 1
476|D;curv 200 146 1.12
477|K;gwg 200 130 1;base 200 252 1.2;ring 200 236 1 S 60 2 26
478|V/N@252;flask 130 256 1.45;flask 290 256 1.05
479|O/T@216;sol 206 96 1 Y 56 R;wreck 116 236 1.15;crack 300 240 1.1;bones 300 210 1
480|K;stars 0 0 1 16;cosph 200 186 .98;text 200 84 1 K=4.0 34 W
`;
const L={};S.trim().split("\n").forEach(r=>{const i=r.indexOf("|");L[r.slice(0,i)]=r.slice(i+1);});
window.EV_LINES=L;Object.entries(L).forEach(([k,v])=>EVP.add("h:"+k,v));
})();
