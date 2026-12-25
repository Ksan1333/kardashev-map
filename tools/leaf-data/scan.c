// 全文を1回だけ読む：候補の題名がいくつの記事に出てくるかを数え、候補の記事から年のある段落を書き出す
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
typedef uint32_t u32;typedef uint64_t u64;
#define HB 25
#define HS (1u<<HB)
static u64 *K;static u32 *V;static u32 nn=1;            // 辺 (節,文字)→節
static int32_t *term;static u32 *cnt,*last,*cn2,*las2;static u32 NT;
static unsigned char *isc;                               // 候補のpageid
static inline u32 h64(u64 x){x*=0x9E3779B97F4A7C15ull;return x>>(64-HB);}
static inline u32 get(u32 n,u32 c){u64 k=((u64)n<<21|c)+1;u32 h=h64(k);while(K[h]){if(K[h]==k)return V[h];h=(h+1)&(HS-1);}return 0;}
static u32 put(u32 n,u32 c){u64 k=((u64)n<<21|c)+1;u32 h=h64(k);while(K[h]){if(K[h]==k)return V[h];h=(h+1)&(HS-1);}K[h]=k;V[h]=++nn;return nn;}
static inline int dec(const unsigned char*s,u32*c){if(s[0]<0x80){*c=s[0];return 1;}if(s[0]<0xE0){*c=(s[0]&31)<<6|(s[1]&63);return 2;}if(s[0]<0xF0){*c=(s[0]&15)<<12|(s[1]&63)<<6|(s[2]&63);return 3;}*c=(s[0]&7)<<18|(s[1]&63)<<12|(s[2]&63)<<6|(s[3]&63);return 4;}
static inline int cl(u32 c){if((c>='0'&&c<='9')||(c>='a'&&c<='z')||(c>='A'&&c<='Z')||(c>=0xC0&&c<0x250))return 1;if((c>=0x30A1&&c<=0x30FA)||c==0x30FC)return 2;if((c>=0x4E00&&c<=0x9FFF)||c==0x3005)return 3;if(c>=0x3041&&c<=0x3096)return 4;return 0;}
int main(int ac,char**av){
  K=calloc(HS,8);V=calloc(HS,4);term=malloc(4*(size_t)40000000);memset(term,255,4*(size_t)40000000);isc=calloc(8000000,1);
  FILE*f=fopen(av[1],"rb");static char ln[1<<16];u32 cap=700000;cnt=calloc(cap,4);last=calloc(cap,4);cn2=calloc(cap,4);las2=calloc(cap,4);
  while(fgets(ln,sizeof ln,f)){char*t=strchr(ln,'\t');*t=0;u32 id=atoi(ln);t++;t[strcspn(t,"\n")]=0;if(id<8000000)isc[id]=1;u32 n=1,c;int L=0;const unsigned char*s=(void*)t;while(*s){s+=dec(s,&c);n=put(n,c);L++;}if(L>=2)term[n]=NT;NT++;}
  fclose(f);fprintf(stderr,"titles %u nodes %u\n",NT,nn);
  FILE*o=fopen(av[2],"wb");size_t bs=1<<22;char*b=malloc(bs);u32 pcur=0,pn=0;u64 lines=0;
  static u32 cp[1<<21];static unsigned char k[1<<21];
  while(1){ssize_t r=getline(&b,&bs,stdin);if(r<=0)break;lines++;
    char*p=strstr(b,"\"pageid\": ");if(!p)continue;u32 pid=atoi(p+10);char*t=strstr(p,"\"text\": \"");if(!t)continue;t+=9;char*e=strstr(t,"\", \"html_tag\"");if(!e)e=b+r;*e=0;
    if(pid<8000000&&isc[pid]){if(pid!=pcur){pcur=pid;pn=0;}int hy=0;for(char*q=t;q<e-3;q++)if(q[0]>='0'&&q[0]<='9'&&q[1]>='0'&&q[1]<='9'&&q[2]>='0'&&q[2]<='9'){hy=1;break;}
      if(hy&&pn<16){pn++;size_t l=e-t;if(l>1500){l=1500;while((t[l]&0xC0)==0x80)l--;}char*sc=strstr(p,"\"section\": \"");char sec[128]="";if(sc){sc+=12;size_t q=strcspn(sc,"\"");if(q>120)q=120;memcpy(sec,sc,q);sec[q]=0;}fprintf(o,"%u\t%s\t",pid,sec);fwrite(t,1,l,o);fputc('\n',o);}}
    int N=0;const unsigned char*s=(void*)t;while(s<(unsigned char*)e&&N<(1<<21)-2){u32 c;s+=dec(s,&c);cp[N]=c;k[N]=cl(c);N++;}k[N]=0;cp[N]=0;
    for(int i=0;i<N;i++){if(i&&k[i]&&k[i]==k[i-1])continue;if(k[i]==0&&cp[i]<0x2000)continue;u32 n=1;int j=i,best=-1,bj=0;while(j<N&&(n=get(n,cp[j]))){j++;if(term[n]>=0&&!(k[j]&&k[j]==k[j-1])){best=term[n];bj=j;}}
      if(best>=0){if(last[best]!=pid){last[best]=pid;cnt[best]++;}if(i&&(cp[i-1]==0x300E||cp[i-1]==0x300C)&&(cp[bj]==0x300F||cp[bj]==0x300D)&&las2[best]!=pid){las2[best]=pid;cn2[best]++;}i=bj-1;}}
    if(lines%2000000==0)fprintf(stderr,"%lu\n",(unsigned long)lines);
  }
  fclose(o);f=fopen(av[3],"wb");for(u32 i=0;i<NT;i++)fprintf(f,"%u\t%u\n",cnt[i],cn2[i]);fclose(f);return 0;}
