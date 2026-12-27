// r.cpp: rasterizer deferred cho diorama: bong mem PCSS, AO nuong + 1 lan doi sang (BVH), SSAO, phan xa phang, motion blur, DOF, bloom, tonemap.
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdint>
#include <omp.h>
#ifdef TIA
#include <embree4/rtcore.h>
#endif
#define EX extern "C"
struct V3{float x,y,z;};
static inline V3 v3(float x,float y,float z){return {x,y,z};}
static inline V3 operator+(V3 a,V3 b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
static inline V3 operator-(V3 a,V3 b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V3 operator*(V3 a,float s){return {a.x*s,a.y*s,a.z*s};}
static inline V3 operator*(V3 a,V3 b){return {a.x*b.x,a.y*b.y,a.z*b.z};}
static inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V3 cross(V3 a,V3 b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline float len(V3 a){return sqrtf(dot(a,a));}
static inline V3 norm(V3 a){float l=len(a);return l>1e-12f?a*(1.f/l):v3(0,1,0);}
static inline float clampf(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float sat(float x){return clampf(x,0,1);}
static inline float mixf(float a,float b,float t){return a+(b-a)*t;}
static inline V3 mix3(V3 a,V3 b,float t){return a+(b-a)*t;}
static inline float smooth(float a,float b,float x){float t=sat((x-a)/(b-a));return t*t*(3-2*t);}

// ---------- noise ----------
static inline float h31(int x,int y,int z){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2147483647u;h=(h^(h>>13))*1274126177u;return (h^(h>>16))*(1.f/4294967296.f);}
static inline float vnoise(V3 p){float fx=floorf(p.x),fy=floorf(p.y),fz=floorf(p.z);int i=(int)fx,j=(int)fy,k=(int)fz;float u=p.x-fx,v=p.y-fy,w=p.z-fz;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 float a=mixf(h31(i,j,k),h31(i+1,j,k),u),b=mixf(h31(i,j+1,k),h31(i+1,j+1,k),u),c=mixf(h31(i,j,k+1),h31(i+1,j,k+1),u),d=mixf(h31(i,j+1,k+1),h31(i+1,j+1,k+1),u);return mixf(mixf(a,b,v),mixf(c,d,v),w);}
// fbm co khu rang cua theo kich thuoc pixel: octave nho hon 2 pixel bi lam phang
static inline float fbm(V3 p,int oct,float fp){float s=0,a=.5f,f=1;for(int o=0;o<oct;o++){float k=sat(1.6f-fp*f*2.2f);s+=a*(k>0?mixf(.5f,vnoise(p*f+v3(o*17.1f,o*3.7f,o*9.2f)),k):.5f);f*=2.03f;a*=.5f;}return s+a;}

// ---------- du lieu ----------
struct Mesh{int nv=0,nt=0;std::vector<float> P,N,C,UV,B,PP;std::vector<int> T;};
struct Mat{int type;V3 col,col2;float rough,spec,scale,bump;int tex;float emis,wrap;};
struct Tex{int w,h;std::vector<float> d;};
#ifdef TIA
static RTCDevice DEV=nullptr;static std::vector<RTCScene> BL(32768,nullptr);
#endif
static std::vector<Mesh> M_(32768); static std::vector<Mat> MT_(1024); static std::vector<Tex> TX_(512);
EX void r_mesh(int id,int nv,int nt,const float*P,const float*N,const float*C,const float*UV,const int*T,const float*PP){
 Mesh&m=M_[id];m.nv=nv;m.nt=nt;m.P.assign(P,P+nv*3);m.N.assign(N,N+nv*3);if(C)m.C.assign(C,C+nv*4);else m.C.assign(nv*4,1);
#ifndef TIA
 if(UV)m.UV.assign(UV,UV+nv*2);else m.UV.assign(nv*2,0);m.T.assign(T,T+nt*3);if(PP)m.PP.assign(PP,PP+nv*3);else m.PP.clear();m.B.clear();}
#else
 if(UV)m.UV.assign(UV,UV+nv*2);else m.UV.assign(nv*2,0);m.T.assign(T,T+nt*3);if(PP)m.PP.assign(PP,PP+nv*3);else m.PP.clear();m.B.clear();if(BL[id]){rtcReleaseScene(BL[id]);BL[id]=nullptr;}}
#endif
EX void r_mat(int id,const float*f){Mat&m=MT_[id];m.type=(int)f[0];m.col=v3(f[1],f[2],f[3]);m.col2=v3(f[4],f[5],f[6]);m.rough=f[7];m.spec=f[8];m.scale=f[9];m.bump=f[10];m.tex=(int)f[11];m.emis=f[12];m.wrap=f[13];}
static inline float s2l(float c){return c<=.04045f?c/12.92f:powf((c+.055f)/1.055f,2.4f);}
EX void r_tex(int id,int w,int h,const uint8_t*rgb){Tex&t=TX_[id];t.w=w;t.h=h;t.d.resize((size_t)w*h*3);for(size_t i=0;i<t.d.size();i++)t.d[i]=s2l(rgb[i]/255.f);}
static inline V3 texs(const Tex&t,float u,float v){u=clampf(u,0,1)*(t.w-1);v=clampf(1-v,0,1)*(t.h-1);int i=(int)u,j=(int)v;int i1=std::min(i+1,t.w-1),j1=std::min(j+1,t.h-1);float a=u-i,b=v-j;
 auto g=[&](int x,int y){const float*p=&t.d[(y*(size_t)t.w+x)*3];return v3(p[0],p[1],p[2]);};return mix3(mix3(g(i,j),g(i1,j),a),mix3(g(i,j1),g(i1,j1),a),b);}

// item: mesh,mat,flags,seed, M[12], Mp[12]  (flags 1=do bong, 2=hai mat, 4=khong nhan bong, 8=khong nhoe, 16=tinh (BVH/nuong), 32=guong (khong ve vao phan xa))
#define NI 28
struct X{float m[12];};
static inline V3 xp(const float*m,V3 p){return {m[0]*p.x+m[1]*p.y+m[2]*p.z+m[3],m[4]*p.x+m[5]*p.y+m[6]*p.z+m[7],m[8]*p.x+m[9]*p.y+m[10]*p.z+m[11]};}
static inline void cof(const float*m,float*c){ // cofactor de bien doi phap tuyen
 c[0]=m[5]*m[10]-m[6]*m[9];c[1]=m[6]*m[8]-m[4]*m[10];c[2]=m[4]*m[9]-m[5]*m[8];
 c[3]=m[2]*m[9]-m[1]*m[10];c[4]=m[0]*m[10]-m[2]*m[8];c[5]=m[1]*m[8]-m[0]*m[9];
 c[6]=m[1]*m[6]-m[2]*m[5];c[7]=m[2]*m[4]-m[0]*m[6];c[8]=m[0]*m[5]-m[1]*m[4];}
static inline V3 xn(const float*c,V3 n){return norm(v3(c[0]*n.x+c[1]*n.y+c[2]*n.z,c[3]*n.x+c[4]*n.y+c[5]*n.z,c[6]*n.x+c[7]*n.y+c[8]*n.z));}

// ---------- BVH cho nuong AO / doi sang ----------
struct Tri{V3 a,e1,e2;V3 alb;V3 n;};
struct Node{V3 lo,hi;int l,r,s,c;};
static std::vector<Tri> TR;static std::vector<Node> ND;static std::vector<int> ID;
static int build(int s,int c){Node n;n.lo=v3(1e9f,1e9f,1e9f);n.hi=v3(-1e9f,-1e9f,-1e9f);V3 cl=n.lo,ch=n.hi;
 for(int i=s;i<s+c;i++){Tri&t=TR[ID[i]];V3 p[3]={t.a,t.a+t.e1,t.a+t.e2};for(int k=0;k<3;k++){n.lo={std::min(n.lo.x,p[k].x),std::min(n.lo.y,p[k].y),std::min(n.lo.z,p[k].z)};n.hi={std::max(n.hi.x,p[k].x),std::max(n.hi.y,p[k].y),std::max(n.hi.z,p[k].z)};}
  V3 m=(p[0]+p[1]+p[2])*(1/3.f);cl={std::min(cl.x,m.x),std::min(cl.y,m.y),std::min(cl.z,m.z)};ch={std::max(ch.x,m.x),std::max(ch.y,m.y),std::max(ch.z,m.z)};}
 n.s=s;n.c=c;n.l=n.r=-1;int me=ND.size();ND.push_back(n);
 if(c>4){V3 d=ch-cl;int ax=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);float mid=((&cl.x)[ax]+(&ch.x)[ax])*.5f;
  auto it=std::partition(ID.begin()+s,ID.begin()+s+c,[&](int i){Tri&t=TR[i];float m=(&t.a.x)[ax]+((&t.e1.x)[ax]+(&t.e2.x)[ax])/3.f;return m<mid;});
  int k=it-(ID.begin()+s);if(k==0||k==c)k=c/2;int l=build(s,k);int r=build(s+k,c-k);ND[me].l=l;ND[me].r=r;ND[me].c=0;}
 return me;}
static float trace(V3 o,V3 d,float tmax,int*hit){V3 inv={1/(d.x?d.x:1e-9f),1/(d.y?d.y:1e-9f),1/(d.z?d.z:1e-9f)};int st[64],sp=0;st[sp++]=0;float best=tmax;int bh=-1;if(ND.empty()){*hit=-1;return tmax;}
 while(sp){const Node&n=ND[st[--sp]];float t0=(n.lo.x-o.x)*inv.x,t1=(n.hi.x-o.x)*inv.x,a=std::min(t0,t1),b=std::max(t0,t1);t0=(n.lo.y-o.y)*inv.y;t1=(n.hi.y-o.y)*inv.y;a=std::max(a,std::min(t0,t1));b=std::min(b,std::max(t0,t1));t0=(n.lo.z-o.z)*inv.z;t1=(n.hi.z-o.z)*inv.z;a=std::max(a,std::min(t0,t1));b=std::min(b,std::max(t0,t1));
  if(b<std::max(a,0.f)||a>best)continue;
  if(n.c){for(int i=n.s;i<n.s+n.c;i++){const Tri&t=TR[ID[i]];V3 p=cross(d,t.e2);float det=dot(t.e1,p);if(fabsf(det)<1e-10f)continue;float id=1/det;V3 s=o-t.a;float u=dot(s,p)*id;if(u<0||u>1)continue;V3 q=cross(s,t.e1);float v=dot(d,q)*id;if(v<0||u+v>1)continue;float th=dot(t.e2,q)*id;if(th>1e-4f&&th<best){best=th;bh=ID[i];}}}
  else{st[sp++]=n.l;st[sp++]=n.r;}}
 *hit=bh;return best;}
// nuong: voi moi item tinh, moi dinh: AO (C.a) va anh sang doi B (rgb, da tinh mau). Ket qua luu theo mesh (moi mesh tinh dung 1 lan)
EX void r_bake(const float*items,int n,const float*sun,const float*sunc,const float*skyc,int rays,float dist){
 TR.clear();ND.clear();ID.clear();
 for(int k=0;k<n;k++){const float*it=items+k*NI;int fl=(int)it[2];if(!(fl&16)||(fl&128))continue;Mesh&m=M_[(int)it[0]];Mat&mt=MT_[(int)it[1]];const float*X=it+4;
  V3 alb=mix3(mt.col,mt.col2,.35f);
  for(int t=0;t<m.nt;t++){V3 p[3];for(int j=0;j<3;j++){int q=m.T[t*3+j];p[j]=xp(X,v3(m.P[q*3],m.P[q*3+1],m.P[q*3+2]));}Tri tr;tr.a=p[0];tr.e1=p[1]-p[0];tr.e2=p[2]-p[0];tr.n=norm(cross(tr.e1,tr.e2));int q0=m.T[t*3];tr.alb=alb*v3(m.C[q0*4],m.C[q0*4+1],m.C[q0*4+2]);TR.push_back(tr);}}
 if(TR.empty())return;ID.resize(TR.size());for(size_t i=0;i<TR.size();i++)ID[i]=i;build(0,TR.size());
 V3 S=norm(v3(sun[0],sun[1],sun[2])),SC=v3(sunc[0],sunc[1],sunc[2]),SK=v3(skyc[0],skyc[1],skyc[2]);
 for(int k=0;k<n;k++){const float*it=items+k*NI;int fl=(int)it[2];if(!(fl&16)||(fl&64))continue;Mesh&m=M_[(int)it[0]];const float*X=it+4;float cf[9];cof(X,cf);m.B.assign(m.nv*3,0);
  #pragma omp parallel for schedule(dynamic,64)
  for(int q=0;q<m.nv;q++){V3 p=xp(X,v3(m.P[q*3],m.P[q*3+1],m.P[q*3+2]));V3 N=xn(cf,v3(m.N[q*3],m.N[q*3+1],m.N[q*3+2]));V3 T=norm(cross(fabsf(N.y)<.9f?v3(0,1,0):v3(1,0,0),N)),Bt=cross(N,T);
   float occ=0;V3 b=v3(0,0,0);float rot=h31(q,k,7)*6.2832f;
   for(int i=0;i<rays;i++){float u=(i+.5f)/rays,r=sqrtf(u),a=i*2.399963f+rot;V3 d=T*(r*cosf(a))+Bt*(r*sinf(a))+N*sqrtf(1-u);int h;float th=trace(p+N*.006f,d,12.f,&h);
    if(h>=0){const Tri&tr=TR[h];V3 hn=dot(tr.n,d)>0?tr.n*-1.f:tr.n;V3 hp=p+d*th+hn*.006f;int h2;float nl=dot(hn,S);float vis=0;if(nl>0){trace(hp,S,50.f,&h2);vis=h2<0?1.f:0.f;}
     b=b+tr.alb*(SC*(nl>0?nl*vis:0)+SK*.35f);if(th<dist)occ+=1-th/dist;}}
   m.C[q*4+3]*=1-.92f*occ/rays;b=b*(1.f/rays);m.B[q*3]=b.x;m.B[q*3+1]=b.y;m.B[q*3+2]=b.z;}}
}

// ---------- rasterizer ----------
struct VV{float x,y,z,w;float wx,wy,wz;}; // clip + world
struct Pix{float z;int it,tri;float b1,b2;};
struct Cam{V3 p,f,r,u;float tx,ty;};
static inline Cam mkcam(const float*c){Cam k;k.p=v3(c[0],c[1],c[2]);V3 t=v3(c[3],c[4],c[5]);k.f=norm(t-k.p);k.r=norm(cross(k.f,v3(0,1,0)));k.u=cross(k.r,k.f);if(c[7]!=0){float cr=cosf(c[7]),sr=sinf(c[7]);V3 r=k.r*cr+k.u*sr;k.u=k.u*cr-k.r*sr;k.r=r;}k.ty=tanf(c[6]*.5f*3.14159265f/180);return k;}
struct Xf{std::vector<V3> w;std::vector<V3> n;std::vector<V3> pw;};
// tam giac trong khong gian camera (x phai, y len, z phia truoc), kem trong so barycentric goc de cat mat phang gan
struct CV{float x,y,z;float b1,b2;};
// Luot 1 chieu moi dinh dung mot lan, cat, bo tam giac ngoai khung roi xep vao bang ngang; luot 2 moi luong to mot bang, theo dung thu tu vat nen ket qua khong doi theo so luong
struct TG{float sx[3],sy[3],iz[3],b1[3],b2[3],ia;int it,tri;};
static void raster(std::vector<Pix>&G,int W,int H,const Cam&C,float asp,const float*items,int n,std::vector<Xf>&XF,bool mirror,float my){
 const int BG=16,KH=512;int nb=(H+BG-1)/BG;float tx=C.ty*asp;const float nz=.05f;
 std::vector<std::vector<V3>>CS(n);
 #pragma omp parallel for schedule(dynamic,4)
 for(int k=0;k<n;k++){int fl=(int)items[k*NI+2];if((fl&128)||(mirror&&(fl&32)))continue;const Mesh&m=M_[(int)items[k*NI]];const Xf&x=XF[k];std::vector<V3>&cs=CS[k];cs.resize(m.nv);int a=0,b=0,c=0,d=0,e=0;
  for(int q=0;q<m.nv;q++){V3 p=x.w[q];if(mirror)p.y=2*my-p.y;V3 r=p-C.p;V3 v=v3(dot(r,C.r),dot(r,C.u),dot(r,C.f));cs[q]=v;if(v.z<nz){e++;continue;}a+=v.x>v.z*tx;b+=v.x<-v.z*tx;c+=v.y>v.z*C.ty;d+=v.y<-v.z*C.ty;}
  if(e==m.nv||(!e&&(a==m.nv||b==m.nv||c==m.nv||d==m.nv)))cs.clear();}
 std::vector<std::pair<int,int>>KD; // khuc: vat, tam giac dau
 for(int k=0;k<n;k++)if(!CS[k].empty())for(int t=0,nt=M_[(int)items[k*NI]].nt;t<nt;t+=KH)KD.push_back({k,t});
 // gop nhieu khuc nho thanh nhom de khoi cap phat vun
 int nk=(int)KD.size(),ng=std::min(nk,128);if(!nk)return;static std::vector<std::vector<TG>>D(128);static std::vector<std::vector<std::vector<int>>>B(128);
 #pragma omp parallel for schedule(dynamic,1)
 for(int g=0;g<ng;g++){std::vector<TG>&L=D[g];auto&bin=B[g];L.clear();if((int)bin.size()<nb)bin.resize(nb);for(auto&b:bin)b.clear();
  for(int c=(int)((long)nk*g/ng);c<(int)((long)nk*(g+1)/ng);c++){int k=KD[c].first;const Mesh&m=M_[(int)items[k*NI]];const V3*cs=CS[k].data();int het=std::min(m.nt,KD[c].second+KH);
   for(int t=KD[c].second;t<het;t++){CV v[3],o[4];int no=0;for(int j=0;j<3;j++){V3 p=cs[m.T[t*3+j]];v[j]={p.x,p.y,p.z,j==1?1.f:0.f,j==2?1.f:0.f};}
    if(v[0].z<nz&&v[1].z<nz&&v[2].z<nz)continue;
    {int a=0,b=0,c=0,d=0;for(int j=0;j<3;j++){float zz=std::max(v[j].z,nz);a+=v[j].x>zz*tx;b+=v[j].x<-zz*tx;c+=v[j].y>zz*C.ty;d+=v[j].y<-zz*C.ty;}if((a==3||b==3||c==3||d==3)&&v[0].z>nz&&v[1].z>nz&&v[2].z>nz)continue;}
    for(int j=0;j<3;j++){CV A=v[j],B=v[(j+1)%3];bool ia=A.z>=nz,ib=B.z>=nz;if(ia)o[no++]=A;if(ia!=ib){float s=(nz-A.z)/(B.z-A.z);o[no++]={A.x+(B.x-A.x)*s,A.y+(B.y-A.y)*s,nz,A.b1+(B.b1-A.b1)*s,A.b2+(B.b2-A.b2)*s};}}
    for(int f=1;f+1<no;f++){const CV*tv[3]={&o[0],&o[f],&o[f+1]};TG q;for(int j=0;j<3;j++){q.iz[j]=1/tv[j]->z;q.sx[j]=(tv[j]->x*q.iz[j]/tx*.5f+.5f)*W;q.sy[j]=(.5f-tv[j]->y*q.iz[j]/C.ty*.5f)*H;q.b1[j]=tv[j]->b1;q.b2[j]=tv[j]->b2;}
     float area=(q.sx[1]-q.sx[0])*(q.sy[2]-q.sy[0])-(q.sx[2]-q.sx[0])*(q.sy[1]-q.sy[0]);if(fabsf(area)<1e-9f)continue;
     // tam giac lot giua cac tam diem anh: bo som (co hat dong tam giac con nho hon mot diem anh). Chua le .01 vi phep thu canh ben duoi co sai so
     float xa=std::min({q.sx[0],q.sx[1],q.sx[2]}),xb=std::max({q.sx[0],q.sx[1],q.sx[2]}),ya=std::min({q.sy[0],q.sy[1],q.sy[2]}),yb=std::max({q.sy[0],q.sy[1],q.sy[2]});
     if(floorf(xa-.51f)==floorf(xb-.49f)||floorf(ya-.51f)==floorf(yb-.49f)||xb<0||yb<0||xa>W||ya>H)continue;
     int y0=std::max(0,(int)floorf(ya)),y1=std::min(H-1,(int)ceilf(yb));if(y0>y1)continue;
     q.ia=1/area;q.it=k;q.tri=t;int id=(int)L.size();L.push_back(q);for(int b=y0/BG;b<=y1/BG;b++)bin[b].push_back(id);}}}}
 #pragma omp parallel for schedule(dynamic,1)
 for(int bg=0;bg<nb;bg++)for(int g=0;g<ng;g++)for(int id:B[g][bg]){const TG&q=D[g][id];const float*sx=q.sx,*sy=q.sy,*iz=q.iz;float ia=q.ia;
  int x0=std::max(0,(int)floorf(std::min({sx[0],sx[1],sx[2]}))),x1=std::min(W-1,(int)ceilf(std::max({sx[0],sx[1],sx[2]})));if(x0>x1)continue;
  int y0=std::max(bg*BG,(int)floorf(std::min({sy[0],sy[1],sy[2]}))),y1=std::min(std::min(H,(bg+1)*BG)-1,(int)ceilf(std::max({sy[0],sy[1],sy[2]})));
  float A0=-(sy[2]-sy[1])*ia,A1=-(sy[0]-sy[2])*ia,A2=-(sy[1]-sy[0])*ia;
  for(int y=y0;y<=y1;y++){float py=y+.5f;
   float px0=x0+.5f;float e0=((sx[2]-sx[1])*(py-sy[1])-(sy[2]-sy[1])*(px0-sx[1]))*ia,e1=((sx[0]-sx[2])*(py-sy[2])-(sy[0]-sy[2])*(px0-sx[2]))*ia,e2=((sx[1]-sx[0])*(py-sy[0])-(sy[1]-sy[0])*(px0-sx[0]))*ia;
   Pix*row=&G[(size_t)y*W];
   for(int xx=x0;xx<=x1;xx++,e0+=A0,e1+=A1,e2+=A2){if(e0<-1e-5f||e1<-1e-5f||e2<-1e-5f)continue;float izp=e0*iz[0]+e1*iz[1]+e2*iz[2];float z=1/izp;Pix&P=row[xx];if(z>=P.z)continue;
    float w0=e0*iz[0]*z,w1=e1*iz[1]*z,w2=e2*iz[2]*z;P.z=z;P.it=q.it;P.tri=q.tri;P.b1=w0*q.b1[0]+w1*q.b1[1]+w2*q.b1[2];P.b2=w0*q.b2[0]+w1*q.b2[1]+w2*q.b2[2];}}}
}
// dung lai bo nho giua cac khung: cap phat moi hang tram MB moi khung ton hon ca viec to tam giac
template<class T>static void xoa(std::vector<T>&a,size_t n,T v){a.resize(n);T*p=a.data();
 #pragma omp parallel for
 for(long i=0;i<(long)n;i++)p[i]=v;}
// ---------- bong do ----------
struct Sh{int S;V3 c,r,u,f;float rad;std::vector<float> d;};
static void shadowmap(Sh&s,const float*items,int n,std::vector<Xf>&XF){int S=s.S;xoa(s.d,(size_t)S*S,1e9f);float k=S/(2*s.rad);
 #pragma omp parallel
 {int nt=omp_get_num_threads(),id=omp_get_thread_num();
 for(int i=0;i<n;i++){const float*it=items+i*NI;if(!((int)it[2]&1))continue;Mesh&m=M_[(int)it[0]];Xf&x=XF[i];
  for(int t=0;t<m.nt;t++){float sx[3],sy[3],z[3];for(int j=0;j<3;j++){V3 d=x.w[m.T[t*3+j]]-s.c;sx[j]=(dot(d,s.r)+s.rad)*k;sy[j]=(dot(d,s.u)+s.rad)*k;z[j]=dot(d,s.f);}
   float area=(sx[1]-sx[0])*(sy[2]-sy[0])-(sx[2]-sx[0])*(sy[1]-sy[0]);if(fabsf(area)<1e-9f)continue;float ia=1/area;
   int x0=std::max(0,(int)floorf(std::min({sx[0],sx[1],sx[2]}))),x1=std::min(S-1,(int)ceilf(std::max({sx[0],sx[1],sx[2]})));int y0=std::max(0,(int)floorf(std::min({sy[0],sy[1],sy[2]}))),y1=std::min(S-1,(int)ceilf(std::max({sy[0],sy[1],sy[2]})));
   for(int y=y0;y<=y1;y++){if(((y>>5)%nt)!=id){y|=31;continue;}float py=y+.5f;for(int xx=x0;xx<=x1;xx++){float px=xx+.5f;float e0=((sx[2]-sx[1])*(py-sy[1])-(sy[2]-sy[1])*(px-sx[1]))*ia,e1=((sx[0]-sx[2])*(py-sy[2])-(sy[0]-sy[2])*(px-sx[2]))*ia,e2=1-e0-e1;if(e0<-1e-4f||e1<-1e-4f||e2<-1e-4f)continue;float zz=e0*z[0]+e1*z[1]+e2*z[2];float&D=s.d[(size_t)y*S+xx];if(zz<D)D=zz;}}}}}
}
static float PD[64][2];
static inline float shadow(const Sh&s,V3 p,V3 n,float soft,float rot){V3 d=(p+n*.012f)-s.c;int S=s.S;float k=S/(2*s.rad);float x=(dot(d,s.r)+s.rad)*k,y=(dot(d,s.u)+s.rad)*k,z=dot(d,s.f)-.012f;
 if(x<1||y<1||x>=S-2||y>=S-2)return 1;float cr=cosf(rot),sr=sinf(rot);
 float search=soft*1.2f*k;float bs=0;int bn=0;for(int i=0;i<12;i++){float ox=PD[i*5%64][0],oy=PD[i*5%64][1];int ix=(int)(x+(ox*cr-oy*sr)*search),iy=(int)(y+(ox*sr+oy*cr)*search);ix=ix<0?0:ix>=S?S-1:ix;iy=iy<0?0:iy>=S?S-1:iy;float D=s.d[(size_t)iy*S+ix];if(D<z-.01f){bs+=D;bn++;}}
 {float D=s.d[(size_t)(int)y*S+(int)x];if(D<z-.01f){bs+=D;bn++;}}
 if(!bn)return 1;float pen=clampf((z-bs/bn)*soft*.42f,soft*.06f,soft)*k;pen=std::max(pen,1.3f);
 float lit=0;const int N=28;for(int i=0;i<N;i++){if(i==10&&(lit<.001f||lit>9.999f))return lit>5?1:0; // 10 diem dau trai deu ca dia (buoc 11): cung kin hoac cung ho thi thoi
  int e=i*11%28;float ox=PD[e][0],oy=PD[e][1];float fx=x+(ox*cr-oy*sr)*pen-.5f,fy=y+(ox*sr+oy*cr)*pen-.5f;fx=clampf(fx,0,S-2);fy=clampf(fy,0,S-2);int ix=(int)fx,iy=(int)fy;float a=fx-ix,b=fy-iy;const float*q=&s.d[(size_t)iy*S+ix];
   float zz=z-pen/k*.25f;lit+=mixf(mixf(q[0]>zz,q[1]>zz,a),mixf(q[S]>zz,q[S+1]>zz,a),b);}
 return lit/N;}

// ---------- tham so moi truong ----------
struct Env{V3 sun,sunc,skyc,gndc,filld,fillc,fogc;float fog,soft,exposure,sat,vig,bloom,warm;int np;V3 pp[20],pc[20];float pr[20];int no;V3 op[160];float orad[160];V3 skyt,skyh;float clouds,water_y,ript;int refl;float contrast,lift;int ngoai;float suong,suong_g,suong_cao,suong_nang,suong_den;int bong_den;float agx;};
static Env E;
EX void r_env(const float*f,const float*pts,int np,const float*occ,int no){int i=0;auto g=[&](){V3 v=v3(f[i],f[i+1],f[i+2]);i+=3;return v;};
 E.sun=norm(g());E.sunc=g();E.skyc=g();E.gndc=g();E.filld=norm(g());E.fillc=g();E.fogc=g();E.fog=f[i++];E.soft=f[i++];E.exposure=f[i++];E.sat=f[i++];E.vig=f[i++];E.bloom=f[i++];E.warm=f[i++];E.skyt=g();E.skyh=g();E.clouds=f[i++];E.water_y=f[i++];E.ript=f[i++];E.refl=(int)f[i++];E.contrast=f[i++];E.lift=f[i++];E.ngoai=(int)f[i++];E.suong=f[i++];E.suong_g=f[i++];E.suong_cao=f[i++];E.suong_nang=f[i++];E.suong_den=f[i++];E.bong_den=(int)f[i++];E.agx=f[i++];
 E.np=np>20?20:np;for(int k=0;k<E.np;k++){E.pp[k]=v3(pts[k*7],pts[k*7+1],pts[k*7+2]);E.pc[k]=v3(pts[k*7+3],pts[k*7+4],pts[k*7+5]);E.pr[k]=pts[k*7+6];}
 E.no=no>160?160:no;for(int k=0;k<E.no;k++){E.op[k]=v3(occ[k*4],occ[k*4+1],occ[k*4+2]);E.orad[k]=occ[k*4+3];}}
static inline V3 skycol(V3 d){float t=sat(d.y*1.6f);V3 c=mix3(E.skyh,E.skyt,powf(t,.6f));if(E.clouds>0&&d.y>0){V3 q=v3(d.x/(d.y+.25f)*1.3f,0,d.z/(d.y+.25f)*1.3f);float n=fbm(q+v3(0,fbm(q*2.f,3,0)*.8f,0),5,.01f);float m=smooth(.52f,.78f,n)*E.clouds*smooth(0.f,.18f,d.y);c=mix3(c,v3(1.05f,1.0f,.95f),m);}
 float s=std::max(0.f,dot(d,E.sun));c=c+E.sunc*(powf(s,220.f)*.5f+powf(s,8.f)*.05f);return c;}

// ---------- bong cua den diem (ban khong do tia; ban do tia ban tia bong that) ----------
// Moi den mot hop 6 mat ghi do sau, nhu OmniLight3D cua Godot. Den nao co bong: E.bong_den den manh nhat trong cac den co tam > .3, giong dieu kien cua ban do tia
struct Den{int k;V3 p;Cam c[6];std::vector<float>z[6];};
static std::vector<Den>DN;static int DNK[20];static const int DS=512;
#ifndef TIA
static void bong_den(const float*items,int n,std::vector<Xf>&XF){for(int&k:DNK)k=-1;std::vector<std::pair<float,int>>o;
 for(int k=0;k<E.np;k++)if(E.pr[k]>.3f)o.push_back({-(E.pc[k].x+E.pc[k].y+E.pc[k].z)*E.pr[k]*E.pr[k],k});
 std::sort(o.begin(),o.end());int m=std::min({(int)o.size(),E.bong_den,8});if((int)DN.size()<m)DN.resize(m);if(!m)return;
 std::vector<V3>lo(n),hi(n);std::vector<float>it(items,items+(size_t)n*NI);
 #pragma omp parallel for schedule(dynamic,8)
 for(int k=0;k<n;k++){V3 a=v3(1e9f,1e9f,1e9f),b=a*-1.f;for(auto&p:XF[k].w){a=v3(std::min(a.x,p.x),std::min(a.y,p.y),std::min(a.z,p.z));b=v3(std::max(b.x,p.x),std::max(b.y,p.y),std::max(b.z,p.z));}lo[k]=a;hi[k]=b;}
 static std::vector<Pix>G;
 for(int j=0;j<m;j++){Den&d=DN[j];d.k=o[j].second;d.p=E.pp[d.k];DNK[d.k]=j;float R=E.pr[d.k]*6;
  // vat khong do bong, vat che nang vo hinh va vat ngoai tam sang: danh dau 128 de raster bo qua
  for(int k=0;k<n;k++){int fl=(int)items[k*NI+2];V3 q=v3(clampf(d.p.x,lo[k].x,hi[k].x),clampf(d.p.y,lo[k].y,hi[k].y),clampf(d.p.z,lo[k].z,hi[k].z))-d.p;it[k*NI+2]=(float)(((fl&1)&&dot(q,q)<R*R)?fl:(fl|128));}
  static std::vector<float>jt;jt=it;
  static const float F[6][3]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};
  for(int f=0;f<6;f++){Cam&c=d.c[f];c.p=d.p;c.f=v3(F[f][0],F[f][1],F[f][2]);c.r=f<4&&f>1?v3(1,0,0):v3(-c.f.z,0,c.f.x);c.u=cross(c.r,c.f);c.ty=1.02f;c.tx=1.02f; // rong hon 90 do mot chut: loc mep khong ho duong noi
   for(int k=0;k<n;k++){int fl=(int)it[k*NI+2];if(fl&128)continue;V3 a=lo[k]-d.p,b=hi[k]-d.p;auto mx=[&](V3 v){return std::max(a.x*v.x,b.x*v.x)+std::max(a.y*v.y,b.y*v.y)+std::max(a.z*v.z,b.z*v.z);};float z=mx(c.f)*c.ty; // hop bao nam ngoai mat nay: bo
    bool bo=z<=0||-mx(c.r*-1.f)>z||mx(c.r)<-z||-mx(c.u*-1.f)>z||mx(c.u)<-z;jt[k*NI+2]=(float)(bo?fl|128:fl);}
   xoa(G,(size_t)DS*DS,Pix{1e9f,-1,0,0,0});raster(G,DS,DS,c,1,jt.data(),n,XF,false,0);d.z[f].resize((size_t)DS*DS);for(size_t q=0;q<d.z[f].size();q++)d.z[f][q]=G[q].z;}}
}
#endif
static inline int mat_hop(V3 v){float ax=fabsf(v.x),ay=fabsf(v.y),az=fabsf(v.z);return ax>=ay&&ax>=az?(v.x>0?0:1):ay>=az?(v.y>0?2:3):(v.z>0?4:5);}
static inline float hop(const Den&d,V3 v,float le){int f=mat_hop(v);const Cam&c=d.c[f];float z=dot(v,c.f);if(z<.05f)return 1;float x=(dot(v,c.r)/z/c.ty*.5f+.5f)*DS-.5f,y=(.5f-dot(v,c.u)/z/c.ty*.5f)*DS-.5f;x=clampf(x,0,DS-1.001f);y=clampf(y,0,DS-1.001f);int i=(int)x,j=(int)y;float a=x-i,b=y-j;const float*q=&d.z[f][(size_t)j*DS+i];z-=le;return mixf(mixf(q[0]>z,q[1]>z,a),mixf(q[DS]>z,q[DS+1]>z,a),b);}
static inline float bong_mem(const Den&d,V3 p,V3 n,float rot){V3 v=p+n*.015f-d.p;float l=len(v);if(l<.06f)return 1;V3 w=v*(1/l),T=norm(cross(fabsf(w.y)<.9f?v3(0,1,0):v3(1,0,0),w)),B=cross(w,T);float s=0;const int N=12;float cr=cosf(rot),sr=sinf(rot);
 static float DX[N][2];static const bool ok=[]{for(int i=0;i<N;i++){int e=i*7%N;float r=sqrtf((e+.5f)/N)*.045f,a=e*2.399963f;DX[i][0]=cosf(a)*r;DX[i][1]=sinf(a)*r;}return true;}();(void)ok; // buoc 7: bon diem dau da trai khap dia
 for(int i=0;i<N;i++){float x=DX[i][0],y=DX[i][1];s+=hop(d,v+T*((x*cr-y*sr)*l)+B*((x*sr+y*cr)*l),.012f+.02f*l);if(i==3&&(s<.001f||s>3.999f))return s>2?1:0;}
 return s/N;}

// ---------- suong co the tich: vet nang qua cua so, quang quanh den ----------
// Cung mo hinh voi volumetric_fog_process.glsl cua Godot: tan xa Henyey-Greenstein, nang bi che theo ban do bong. Khac: di tung buoc theo tia nhin o phan tu do phan giai (khong dung luoi voxel), mau lech co dinh theo diem anh nen khong nhay giua cac khung
static inline float hg(float c,float g){return (1-g*g)/powf(std::max(1e-4f,1+g*g-2*g*c),1.5f);} // bo 1/(4 pi): suong_nang, suong_den ganh do lon
static void suongpass(std::vector<float>&img,const std::vector<float>&dep,int W,int H,const Cam&C,float asp,const Sh&sh){if(E.suong<=0)return;int w=W/4,h=H/4;float tx=C.ty*asp;const int N=40;const float XA=16;std::vector<float>o((size_t)w*h*4),t,z((size_t)w*h);
 #pragma omp parallel for schedule(dynamic,2)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){size_t q=(size_t)y*w+x;float dz=dep[(size_t)(y*4+2)*W+x*4+2];z[q]=dz;V3 d=C.f+C.r*(((x+.5f)/w*2-1)*tx)+C.u*((1-(y+.5f)/h*2)*C.ty);float dl=len(d);V3 rd=d*(1/dl);float L=std::min(dz*dl,XA);
  static const int B4[16]={0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5};float j=(B4[(y&3)*4+(x&3)]+.5f)/16;float T=1;V3 s=v3(0,0,0);float ps=hg(dot(rd,E.sun),E.suong_g);V3 am=mix3(E.gndc,E.skyc,.6f)*.08f; // troi, san: rat it, khong thi ca khung duc nhu sua
 float a0=0;
  for(int i=0;i<N;i++){float a1=L*powf((i+1.f)/N,1.4f),dt=a1-a0;V3 p=C.p+rd*(a0+dt*j);a0=a1;float de=E.suong;if(E.suong_cao>0)de*=expf(-std::max(0.f,p.y)/E.suong_cao);if(de<1e-5f)continue;
   V3 e=p-sh.c;float k=sh.S/(2*sh.rad),sx=(dot(e,sh.r)+sh.rad)*k,sy=(dot(e,sh.u)+sh.rad)*k,lit=E.ngoai?1.f:0.f;
   {float m=std::min({sx,sy,sh.S-1-sx,sh.S-1-sy})/sh.S;if(m>0){float v=sh.d[(size_t)(int)sy*sh.S+(int)sx]>dot(e,sh.f)-.02f?1.f:0.f;lit=mixf(lit,v,sat(m*12));}}
   V3 l=am+E.sunc*(lit*ps*E.suong_nang);
   for(int k2=0;k2<E.np;k2++){V3 v=E.pp[k2]-p;float l2=dot(v,v),r2=E.pr[k2]*E.pr[k2];if(l2>r2*40)continue;float at=1/(1+l2/r2)*sat(1.5f-l2/(r2*27));
#ifndef TIA
    if(DNK[k2]>=0)at*=hop(DN[DNK[k2]],v*-1.f,.03f);
#endif
    l=l+E.pc[k2]*(at*hg(dot(rd,v)/(sqrtf(l2)+1e-5f),E.suong_g)*E.suong_den);}
   float tr=expf(-de*dt);s=s+l*(T*(1-tr));T*=tr;}
  o[q*4]=s.x;o[q*4+1]=s.y;o[q*4+2]=s.z;o[q*4+3]=T;}
 // mau lech lap theo o 4x4: loc hop rong 4 (hai luot, ton trong do sau) xoa sach
 for(int ps=0;ps<4;ps++){t=o;int dx=ps&1?0:1,dy=1-dx;
  #pragma omp parallel for
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){size_t q=(size_t)y*w+x;float s[4]={0,0,0,0},ws=0;for(int i=-2;i<=2;i++){int xx=x+i*dx,yy=y+i*dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;size_t e=(size_t)yy*w+xx;float g=(abs(i)==2?.5f:1.f)*(1.f/(.02f+std::min(1.f,fabsf(std::min(z[e],XA)-std::min(z[q],XA))/(.15f*z[q]))));for(int k=0;k<4;k++)s[k]+=t[e*4+k]*g;ws+=g;}for(int k=0;k<4;k++)o[q*4+k]=s[k]/ws;}}
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){size_t p=((size_t)y*W+x);float fx=clampf((x+.5f)/4-.5f,0,w-1.001f),fy=clampf((y+.5f)/4-.5f,0,h-1.001f);int ix=(int)fx,iy=(int)fy;float a=fx-ix,b=fy-iy,s[4]={0,0,0,0},ws=0,zp=std::min(dep[p],XA);
  for(int j=0;j<2;j++)for(int i=0;i<2;i++){size_t e=(size_t)(iy+j)*w+ix+i;float g=((i?a:1-a)*(j?b:1-b)+.01f)/(.01f+fabsf(std::min(z[e],XA)-zp)/zp);for(int k=0;k<4;k++)s[k]+=o[e*4+k]*g;ws+=g;}
  for(int k=0;k<3;k++)img[p*3+k]=img[p*3+k]*(s[3]/ws)+s[k]/ws;}
}

// ---------- vat lieu ----------
struct Surf{V3 alb;V3 n;float rough,spec,wrap,emis,ao;float trans;float gx=0,gy=0;int gk=0;};
static V3 lat_ban(float r,float th,float id){V3 nep=mix3(v3(.66f,.62f,.40f),v3(.80f,.76f,.55f),id);float vo=smooth(.74f,1.0f,r);nep=mix3(nep,v3(.34f,.43f,.11f),vo*.80f);V3 dau=v3(.74f,.45f,.075f);V3 c=mix3(dau,nep,smooth(.62f,.68f,r));return r<.28f?v3(.78f,.52f,.40f):c;}
static inline V3 bumpn(V3 n,V3 p,float sc,float amp,int oct,float fp){if(amp<=0)return n;float k=sat(1.5f-fp*sc*3.f);if(k<=0)return n;const float e=.35f;V3 q=p*sc;float a=fbm(q,oct,fp*sc),bx=fbm(q+v3(e,0,0),oct,fp*sc),by=fbm(q+v3(0,e,0),oct,fp*sc),bz=fbm(q+v3(0,0,e),oct,fp*sc);V3 g=v3(bx-a,by-a,bz-a)*(1/e);g=g-n*dot(g,n);return norm(n-g*(amp*k));}
static void material(const Mat&m,V3 op,V3 wp,float u,float v,float seed,float fp,Surf&s){
 s.rough=m.rough;s.spec=m.spec;s.wrap=m.wrap;s.emis=m.emis;s.trans=0;float sc=m.scale;V3 q=op*sc+v3(seed*13.7f,seed*5.1f,seed*9.3f);float f=fp*sc;
 switch(m.type){
 case 0:{ // dat set / son mo
  float a=fbm(q*1.7f,4,f*1.7f),b=fbm(q*9.f,3,f*9.f);s.alb=mix3(m.col2,m.col,sat((a-.5f)*1.8f+.72f))*(.9f+.2f*b);s.n=bumpn(s.n,op+v3(seed,0,0),sc*5,m.bump,3,fp);s.rough=m.rough+(a-.5f)*.25f;}break;
 case 1:{ // san go van: tam chay theo truc z cua vat
  float pw=1.f/sc;float px=op.x/pw;int id=(int)floorf(px);float fx=px-id;float off=h31(id,3,9)*7.f;float lz=(op.z+off)/(pw*6.5f);int idz=(int)floorf(lz);float tone=h31(id,idz,21);
  V3 g=v3(op.x*sc*7.f,op.y*sc*7.f,(op.z+off)*sc*.55f+id*3.1f);float w=fbm(g*.55f,4,fp*sc*4.f);float grain=sinf((fx*9.f+w*14.f+tone*6)*1.9f);float gk=sat(1.3f-fp*sc*30.f);grain*=gk;
  V3 c=mix3(m.col2,m.col,sat(.55f+grain*.22f+(w-.5f)*1.1f));c=c*(.8f+.4f*tone);float fine=fbm(v3(op.x*sc*60,op.y*sc*60,(op.z+off)*sc*5),3,fp*sc*60);c=c*(.88f+.24f*fine);
  float kn=fbm(v3(op.x*sc*2.2f+id*9,(op.z+off)*sc*.9f,idz*5.f),3,f);c=c*(1-.45f*smooth(.72f,.8f,kn));
  float gap=1-smooth(.008f,.03f+fp/pw,fx)*smooth(.008f,.03f+fp/pw,1-fx);float fz=lz-idz;gap=std::max(gap,1-smooth(.001f,.005f+fp/(pw*6.5f),fz));
  s.alb=c*(1-.75f*gap);float e=.004f;float dx=(smooth(0,.05f,fx)*smooth(0,.05f,1-fx));(void)dx;V3 t=v3(1,0,0);float tilt=(fx<.05f?-(.05f-fx)*9:fx>.95f?(fx-.95f)*9:0);s.n=norm(s.n+t*(tilt*sat(1-fp*40)));s.n=bumpn(s.n,v3(op.x*9,op.y*9,op.z*1.3f),sc*1.5f,m.bump,3,fp);s.rough=m.rough+(w-.5f)*.3f+gap*.3f;s.spec=m.spec*(1-gap);(void)e;}break;
 case 2:{ // vai bo (det nong doc) theo UV
  float fu=u*sc,fv=v*sc;float k=sat(1.6f-fp*sc*2.6f);float wu=sinf(fu*6.2832f+fbm(v3(fv*.7f,fu*.2f,seed),2,0)*3.f),wv=sinf(fv*6.2832f+fbm(v3(fu*.6f,fv*.2f,seed+5),2,0)*3.f);
  int ci=(int)floorf(fu),cj=(int)floorf(fv);float over=((ci+cj)&1)?wu:wv;float weave=(over*.38f+wu*wv*.2f)*k;float fib=fbm(v3(u*sc*3.1f,v*sc*.45f,seed),2,fp*sc*3)+fbm(v3(u*sc*.45f,v*sc*3.1f,seed+9),2,fp*sc*3)-1.f;weave+=fib*.9f*k;float slub=h31(ci,(int)floorf(fv*.13f),5)-.5f+h31((int)floorf(fu*.13f),cj,8)-.5f;
  float a=fbm(v3(u*9,v*9,seed),5,fp*9);s.alb=mix3(m.col2,m.col,sat((a-.5f)*1.6f+.7f+weave*.28f+slub*.22f*k));
  V3 t=norm(cross(v3(0,1,0),s.n));V3 b=cross(s.n,t);s.n=norm(s.n+(t*(cosf(fu*6.2832f)*((ci+cj)&1?1.f:.35f))+b*(cosf(fv*6.2832f)*((ci+cj)&1?.35f:1.f)))*(m.bump*k));s.n=bumpn(s.n,op,7.f,.35f,3,fp);}break;
 case 3:{ // tuong voi
  float a=fbm(q*.9f,5,f),b=fbm(q*7.f,4,f*7.f),st=fbm(v3(q.x*2.5f,q.y*.35f,q.z*2.5f),4,f*2.5f);s.alb=mix3(m.col2,m.col,sat((a-.5f)*2.2f+.75f))*(.9f+.2f*b)*(1-.18f*smooth(.52f,.75f,st));
#ifndef TIA
  float low=smooth(1.6f,0.f,wp.y);s.alb=s.alb*(1-.22f*low*fbm(q*2.f,4,f*2));float crack=fabsf(fbm(q*1.3f+v3(7,7,7),5,f*1.3f)-.5f);s.alb=s.alb*(1-.16f*(1-smooth(.001f,.006f+f*.02f,crack))*smooth(.55f,.65f,a));s.n=bumpn(s.n,op,sc*3.5f,m.bump,4,fp);}break;
#else
  float low=smooth(1.6f,0.f,wp.y);s.alb=s.alb*(1-.22f*low*fbm(q*2.f,4,f*2));float crack=fabsf(fbm(q*1.3f+v3(7,7,7),5,f*1.3f)-.5f);s.alb=s.alb*(1-.16f*(1-smooth(.001f,.006f+f*.02f,crack))*smooth(.55f,.65f,a));float lo_=smooth(.60f,.66f,fbm(q*.55f+v3(3,1,9),5,f*.55f)+.10f*(b-.5f));s.alb=mix3(s.alb,m.col2*.72f,lo_*.55f);float vet=fbm(v3(q.x*5.f,q.y*.6f,1),4,f*5);s.alb=s.alb*(1-.20f*smooth(.50f,.72f,vet));s.n=bumpn(s.n,op,sc*13.f,m.bump*.38f,4,fp);}break;
#endif
 case 4:{ // gom trang men
#ifndef TIA
  float a=fbm(q*2.f,4,f*2),b=fbm(v3(q.x*5,q.y*.8f,q.z*5),4,f*5);float drip=smooth(.42f,.62f,b+(op.y*sc*.25f-.2f));s.alb=mix3(m.col2,m.col,drip)*(.85f+.3f*a);float sp=vnoise(q*28.f);s.alb=s.alb*(1-.4f*smooth(.8f,.9f,sp)*sat(1-f*40));s.n=bumpn(s.n,op,sc*4,m.bump,3,fp);s.rough=m.rough+(a-.5f)*.15f;}break;
#else
  float a=fbm(q*2.f,4,f*2),b=fbm(v3(q.x*5,q.y*.8f,q.z*5),4,f*5);float drip=smooth(.42f,.62f,b+(op.y*sc*.25f-.2f));s.alb=mix3(m.col2,m.col,drip)*(.85f+.3f*a);float sp=vnoise(q*28.f);s.alb=s.alb*(1-(m.rough<.1f?0.f:.4f)*smooth(.8f,.9f,sp)*sat(1-f*40));s.n=bumpn(s.n,op,sc*4,m.bump,3,fp);s.rough=m.rough+(a-.5f)*.15f;}break;
#endif
 case 5:{ // kim loai thiec
  float a=fbm(v3(q.x*2,q.y*30,q.z*2),3,f*20),b=fbm(q*3.f,4,f*3);s.alb=mix3(m.col2,m.col,sat((b-.45f)*2.5f+.6f))*(.85f+.3f*a);s.n=bumpn(s.n,op,sc*3,m.bump,3,fp);s.rough=sat(m.rough+(b-.5f)*.4f);}break;
 case 6:{ // anh UV (bien, nhan, to lich)
  V3 c=m.tex>=0?texs(TX_[m.tex],u,v):m.col;float a=fbm(v3(u*40,v*40,seed),3,fp*40);s.alb=c*m.col*(.92f+.16f*a);s.n=bumpn(s.n,op,30,m.bump,2,fp);if(m.wrap>0)s.trans=m.wrap;}break;
 case 7:{ // hat gao
  float a=h31((int)(seed*97),(int)(seed*31),1);float b=fbm(q*2.f,2,f*2);s.alb=mix3(m.col2,m.col,sat(a*.8f+b*.5f));s.trans=.25f;}break;
 case 8:{ // vo mot
  float r=fbm(v3(q.x*9,q.y*9,q.z*2),3,f*9);float a=fbm(q*2.f,3,f*2);s.alb=mix3(m.col2,m.col,sat((a-.5f)*2+.6f));float grv=fbm(v3(q.x*40,q.y*40,q.z*40),2,fp*40);float k=sat(1-fp*40);s.alb=s.alb*(1-.08f*smooth(.55f,.75f,grv)*k);s.n=bumpn(s.n,op,sc*1.6f,m.bump*.25f,2,fp);s.rough=m.rough+(r-.5f)*.05f;}break;
 case 9:{ // la
  float a=fbm(q*3.f,3,f*3);float mid=fabsf(u-.5f);float vein=smooth(.85f,1.f,fabsf(sinf((v*11+mid*9)*3.14159f)))*sat(1-fp*60)+ (1-smooth(0.f,.045f,mid));s.alb=mix3(m.col2,m.col,sat(a*.7f+v*.45f+h31((int)(seed*53),2,2)*.3f-.15f));s.alb=s.alb*(1+.35f*vein);s.trans=.6f;}break;
 case 10:{ // dat / bun
  float a=fbm(q*1.f,5,f),b=fbm(q*8.f,3,f*8);s.alb=mix3(m.col2,m.col,sat((a-.5f)*2+.5f))*(.75f+.5f*b);s.n=bumpn(s.n,op,sc*5,m.bump,4,fp);}break;
 case 12:{ s.alb=m.col;}break;
case 17:{ // lua den long
  float fib=fbm(v3(u*260.f,v*40.f,seed),3,fp*120);float slub=fbm(v3(u*30.f,v*130.f,seed+3),3,fp*90);s.alb=m.col2*(.8f+.4f*fib)*(.88f+.24f*slub);s.rough=m.rough;s.ao=1;}break;
 case 18:{ // gach bat trang
  float ts=1.f/sc;float rz=wp.z/ts;int iz=(int)floorf(rz);float rx=wp.x/ts+(iz&1)*.5f;int ix=(int)floorf(rx);float fx=rx-ix,fz=rz-iz;float tone=h31(ix,iz,7),tone2=h31(ix,iz,19);
  float wob=(fbm(v3(wp.x*14,0,wp.z*14),3,fp*14)-.5f)*.035f;float edge=std::min(std::min(fx,1-fx),std::min(fz,1-fz))+wob;float g=1-smooth(.012f,.03f+fp/ts,edge);
  float a=fbm(v3(wp.x*3.1f,1,wp.z*3.1f),5,fp*3.1f),b=fbm(v3(wp.x*23,2,wp.z*23),3,fp*23),sp=vnoise(v3(wp.x*70,3,wp.z*70));
  V3 c=mix3(m.col2,m.col,sat((a-.5f)*1.6f+.35f+tone*.6f))*(.82f+.36f*b)*(.84f+.32f*tone2);c=c*(1-.35f*smooth(.78f,.9f,sp)*sat(1-fp*70));
  float moss=smooth(.56f,.7f,fbm(v3(wp.x*1.7f,9,wp.z*1.7f),5,fp*1.7f));V3 grout=mix3(v3(.035f,.03f,.024f),v3(.02f,.045f,.014f),moss);
  s.alb=mix3(c,grout,g);float chip=smooth(.0f,.09f,edge);s.n=bumpn(s.n,wp,18.f,m.bump*(1.f+2.f*(1-chip)),4,fp);
  V3 tilt=v3((fx<.07f?-(.07f-fx):fx>.93f?(fx-.93f):0)*5,0,(fz<.07f?-(.07f-fz):fz>.93f?(fz-.93f):0)*5);s.n=norm(s.n+tilt*sat(1-fp*25)+v3((tone-.5f)*.03f,0,(tone2-.5f)*.03f));
  s.rough=m.rough+(b-.5f)*.3f+g*.3f+moss*.2f;s.spec=m.spec*(1-g);}break;
case 16:{ // go bong: van doc min
  V3 g=v3(op.x*9.f,op.y*.7f,op.z*9.f);float w=fbm(v3(op.x*2.2f,op.y*.9f,op.z*2.2f),3,f*2);float gr=sinf((op.x+op.z)*55.f+w*16.f);float k=sat(1.3f-fp*40.f);float fine=fbm(v3(op.x*70,op.y*4,op.z*70),3,fp*70);
  s.alb=mix3(m.col2,m.col,sat(.62f+gr*.18f*k+(fbm(g*.6f,3,f*5)-.5f)*.9f))*(.9f+.2f*fine);s.n=bumpn(s.n,v3(op.x*9,op.y,op.z*9),2.f,m.bump,2,fp);s.rough=m.rough+(fine-.5f)*.2f;}break;
 case 14:{ // tre / rom: soc doc theo v
  float a=fbm(v3(u*26,v*2.2f,seed),3,fp*26),b=fbm(v3(u*6,v*9,seed),3,fp*9);float node=1-smooth(.0f,.03f,fabsf((v*sc-floorf(v*sc))-.5f)-0.f);(void)node;s.alb=mix3(m.col2,m.col,sat((a-.5f)*2.2f+.65f))*(.85f+.3f*b);float fr=v*sc-floorf(v*sc);s.alb=s.alb*(1-.45f*(1-smooth(.015f,.06f,fabsf(fr-.5f)))*(m.bump>0));s.n=bumpn(s.n,op,30,.25f,2,fp);}break;
 case 15:{ // ro dan nan
  float fu=u*sc,fv=v*sc*.55f;int i=(int)floorf(fu),j=(int)floorf(fv);float a=fu-i,b=fv-j;bool d=((i+j)&1);float hh=d?sinf(b*3.14159f):sinf(a*3.14159f);float k=sat(1.5f-fp*sc*3);float t=h31(i,j,4);s.alb=mix3(m.col2,m.col,sat(.15f+.85f*mixf(.7f,sqrtf(std::max(0.f,hh)),k)))*(.8f+.4f*t);
  V3 tg=norm(cross(v3(0,1,0),s.n)),bt=cross(s.n,tg);s.n=norm(s.n+(d?bt*(-cosf(b*3.14159f)):tg*(-cosf(a*3.14159f)))*(m.bump*k));}break;
 case 20:{ // mat cat banh tet: nep, dau xanh, mo thit. op.xy la mat cat, scale la ban kinh
  float R=m.scale,x=op.x/R,y=op.y/R,r=sqrtf(x*x+y*y),th=atan2f(y,x);float w1=fbm(v3(x*2.2f+seed*31,y*2.2f,seed*7),3,fp/R*2.2f)-.5f,w2=fbm(v3(x*6.f,y*6.f+seed*19,3),3,fp/R*6)-.5f;float rr=r+w1*.11f+w2*.05f;
  // hat nep: o Voronoi keo dai, moi hat mot huong
  float gs=15.f;V3 q2=v3(x*gs+seed*5,y*gs,op.z/R*gs);int cx=(int)floorf(q2.x),cy=(int)floorf(q2.y),cz=(int)floorf(q2.z*.5f);float hm=-1,h2=-1,id=.5f;V3 gd=v3(0,0,0);
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){int X=cx+i,Y=cy+j;float jx=X+.1f+.8f*h31(X,Y,cz+1),jy=Y+.1f+.8f*h31(X,Y,cz+2),an=h31(X,Y,cz+3)*3.1416f,to=.9f+.25f*h31(X,Y,cz+6);float dx=q2.x-jx,dy=q2.y-jy,c=cosf(an),s_=sinf(an);float a=(dx*c+dy*s_),b=(-dx*s_+dy*c)+.10f*a*a;float A=1.12f*to,B=.50f*to;float d=a*a/(A*A)+b*b/(B*B);if(d>=1)continue;float r1=sqrtf(1-d),H=.65f*h31(X,Y,cz+5)+.50f*r1;if(H>hm){h2=hm;hm=H;id=h31(X,Y,cz+4);float w=.50f/std::max(.42f,r1),ga=a/(A*A)*w,gb=b/(B*B)*w;gd=v3(ga*c-gb*s_,ga*s_+gb*c,0);}else if(H>h2)h2=H;}
  float k=sat(1.35f-fp/R*gs*1.1f);float khe=(1-smooth(.12f,.62f,hm))*k;
  rr+=(fbm(v3(x*19,y*19,seed*5),3,fp/R*19)-.5f)*.055f;float dau=smooth(.665f,.635f,rr),mo=smooth(.30f,.27f,rr+.03f*sinf(th*3+seed*9));float nep=1-dau;
  V3 c=lat_ban(rr,th,id);
  float mealy=fbm(v3(x*38,y*38,op.z/R*38+seed),3,fp/R*38);V3 cn=c*(1-.42f*khe*nep)*(1+.13f*(id-.5f)*nep*k);float vb=0,vc_=0;if(dau>0){float e=.012f,fq=26.f;float m0=fbm(v3(x*fq,y*fq,seed),4,fp/R*fq);vb=(fbm(v3((x+e)*fq,y*fq,seed),4,fp/R*fq)-m0)/(e*fq);vc_=(fbm(v3(x*fq,(y+e)*fq,seed),4,fp/R*fq)-m0)/(e*fq);cn=cn*(1-.35f*dau*(1-mo)*smooth(.52f,.30f,m0));}
  cn=mix3(cn,cn*(.78f+.44f*mealy),dau*(1-mo));
  if(mo>0){float so=fbm(v3(x*7+seed*3,y*22,seed),4,fp/R*22);V3 nac=mix3(v3(.36f,.13f,.075f),v3(.56f,.27f,.17f),so),mb=mix3(v3(.80f,.62f,.48f),v3(.90f,.78f,.64f),mealy);float van=fbm(v3(x*3.4f+seed*11,y*15.f+2.f*sinf(x*5+seed*9),1),4,fp/R*15);float lop=std::max(smooth(.50f,.60f,fbm(v3(x*2.6f+seed*11,y*5.f,1),3,fp/R*6)+.12f*x),.85f*smooth(.56f,.64f,van));cn=mix3(cn,mix3(nac,mb,lop),mo);}
  s.alb=cn;V3 g=gd*(.62f*k*nep)-v3(vb,vc_,0)*(1.1f*dau*(1-.6f*mo));s.gx=g.x;s.gy=g.y;s.rough=mixf(mixf(.34f+.14f*id,.70f,dau),.30f,mo);s.spec=mixf(mixf(.50f*(1-khe),.10f,dau),.8f,mo);s.wrap=m.wrap;s.trans=.18f;}break;
 case 21:{ // la chuoi luoc: gan nho chay doc truc v, loang mau o liu, dom nau
  float U=u*sc,V=v*sc;float a=fbm(v3(op.x*3.1f+seed*7,op.y*2.1f,op.z*3.1f),4,fp*3.1f),b=fbm(v3(op.x*9+seed,op.y*5,op.z*9),4,fp*9);float wob=fbm(v3(U*3.1f,V*.5f,seed+4),3,fp*sc*4)*2.6f;float g1=(U+.012f*wob)*30.f;int gi_=(int)floorf(g1);float rnd=h31(gi_,17,5);float k=sat(1.5f-fp*sc*30.f*2.f);
  float ph=g1-gi_;float ridge=(1-smooth(.0f,.16f+.22f*rnd,fabsf(ph-.5f)))*(.25f+.75f*rnd*rnd);float g2=U*4.3f+.2f*wob;float big=1-smooth(.0f,.05f+fp*sc*4,fabsf(g2-floorf(g2)-.5f));float fine=fbm(v3(U*120,V*1.5f,seed),2,fp*sc*90);float cross_=fbm(v3(U*14,V*90,seed+2),2,fp*sc*70);
  V3 c=mix3(m.col2,m.col,sat((a-.5f)*1.7f+.45f+(h31(gi_/7,3,9)-.5f)*.35f));float nau=smooth(.54f,.80f,b+.10f*(rnd-.5f));c=mix3(c,v3(.17f,.125f,.028f),nau*.62f);c=mix3(c,m.col2*.55f,smooth(.55f,.75f,fbm(v3(op.x*2+9,op.y*1.6f,op.z*2+seed),4,fp*2))*.55f);
  s.alb=c*(.84f+.30f*ridge*k+.34f*(fine-.5f)+.16f*(cross_-.5f))*(1+.30f*big);float dr=(ph-.5f);s.gx=(fabsf(dr)<.38f?dr*2.f:0)*(-.42f)*(.25f+.75f*rnd)*k+(fine-.5f)*.35f*k;s.gy=0;s.gk=1;s.n=bumpn(s.n,op,7,m.bump,3,fp);s.rough=m.rough+(b-.5f)*.30f+nau*.12f;s.spec=m.spec*(.55f+.9f*a)*(1-.5f*nau);s.wrap=.10f;s.trans=.10f;}break;
 case 22:{ // lat tre: tho chay doc v
  float un=u*7.f+seed*3;int c0=(int)floorf(un);float fu=un-c0;float h0=h31(c0,(int)floorf(v*2.2f+h31(c0,1,2)*4),7),h1=h31((int)floorf(u*31.f+seed*5),(int)floorf(v*4.f),9);float b=fbm(v3(v*5+seed*3,u*2,1),3,fp*5);float kk=sat(1.4f-fp*160.f);
  V3 c=mix3(m.col2,m.col,sat(.18f+.62f*h0*kk+.31f*(1-kk)+.35f*b));c=mix3(c,v3(.44f,.47f,.17f),smooth(.50f,.70f,b)*.55f);c=mix3(c,v3(.36f,.21f,.07f),smooth(.60f,.76f,fbm(v3(v*13+seed,u*3,6),3,fp*13))*.6f);s.alb=c*(1-.38f*(1-smooth(.0f,.14f,std::min(fu,1-fu)))*kk)*(.86f+.28f*h1*kk+.14f*(1-kk));s.gx=(fu-.5f)*.9f*kk;s.gk=1;s.rough=m.rough+(h1-.5f)*.25f;}break;
 case 23:{ // chieu coi: soi ngang, vien soc mau
  float fu=op.x*sc,fv=op.z*sc*.28f;float k=sat(1.5f-fp*sc*1.8f);int i=(int)floorf(fu);float a=fu-i;float t=h31(i,(int)floorf(fv+((i&1)?.5f:0)),3);float hh=sinf(a*3.14159f);float cr=fbm(v3(op.x*2,0,op.z*2),4,fp*2);
  V3 c=mix3(m.col2,m.col,sat(.2f+.55f*t+.5f*(cr-.3f)));c=c*mixf(.86f,.55f+.45f*sqrtf(std::max(0.f,hh)),k);float bz=fv+((i&1)?.5f:0);bz-=floorf(bz);c=c*(1-.35f*(1-smooth(.0f,.10f,std::min(bz,1-bz)))*k);s.alb=c;s.n=norm(s.n+v3(-cosf(a*3.14159f)*m.bump*k,0,0));}break;
 default: s.alb=m.col;
 }}

#ifdef TIA

// ---------- do tia (Embree): anh sang doi, phan chieu ----------
static RTCScene TL=nullptr;static const float*RI=nullptr;static float RTQ=1;static int RTN=12;
EX void r_quality(int n){RTN=n;}
static RTCScene blas(int id,bool dyn){if(BL[id])return BL[id];Mesh&m=M_[id];if(m.nt<1)return nullptr;RTCGeometry g=rtcNewGeometry(DEV,RTC_GEOMETRY_TYPE_TRIANGLE);
 float*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,m.nv);memcpy(v,m.P.data(),m.nv*12);unsigned*t=(unsigned*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,m.nt);for(int i=0;i<m.nt*3;i++)t[i]=m.T[i];
 rtcSetGeometryMask(g,7); // mac dinh cua Embree 4 la 1: khong mo thi tia mask 2 (sang doi), 4 (phan chieu) khong trung vat nao
 rtcCommitGeometry(g);RTCScene sc=rtcNewScene(DEV);rtcSetSceneBuildQuality(sc,dyn?RTC_BUILD_QUALITY_LOW:RTC_BUILD_QUALITY_MEDIUM);rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);rtcCommitScene(sc);BL[id]=sc;return sc;}
static void tlas(const float*items,int n){if(!DEV)DEV=rtcNewDevice(nullptr);if(TL)rtcReleaseScene(TL);TL=rtcNewScene(DEV);rtcSetSceneBuildQuality(TL,RTC_BUILD_QUALITY_LOW);RI=items;
 for(int k=0;k<n;k++){const float*it=items+k*NI;const float*X=it+4;float d=X[0]*(X[5]*X[10]-X[6]*X[9])-X[1]*(X[4]*X[10]-X[6]*X[8])+X[2]*(X[4]*X[9]-X[5]*X[8]);if(fabsf(d)<1e-14f)continue;int fl=(int)it[2];
  RTCScene b=blas((int)it[0],(int)it[0]>=16000);if(!b)continue;RTCGeometry g=rtcNewGeometry(DEV,RTC_GEOMETRY_TYPE_INSTANCE);rtcSetGeometryInstancedScene(g,b);rtcSetGeometryTimeStepCount(g,1);rtcSetGeometryTransform(g,0,RTC_FORMAT_FLOAT3X4_ROW_MAJOR,X);
  rtcSetGeometryMask(g,((fl&1)?1:0)|((fl&128)?0:2)|((fl&(128|32))?0:4));rtcCommitGeometry(g);rtcAttachGeometryByID(TL,g,k);rtcReleaseGeometry(g);}
 rtcCommitScene(TL);}
static inline bool occl(V3 o,V3 d,float tm){RTCRay r;r.org_x=o.x;r.org_y=o.y;r.org_z=o.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=.001f;r.tfar=tm;r.time=0;r.mask=1;r.flags=0;r.id=0;rtcOccluded1(TL,&r);return r.tfar<0;}

static inline V3 envL(V3 d){if(E.ngoai)return skycol(d); // ngoai troi; trong nha: troi/san + hop den phia filld
 V3 c=mix3(E.gndc,E.skyc,smooth(-.35f,.55f,d.y));float k=sat((dot(d,E.filld)-.35f)/.65f);return c*.92f+E.fillc*(k*k*1.5f);}
static inline V3 envR(V3 d,float ro){if(E.ngoai)return skycol(d); // phan chieu; trong nha: cua so co chan song
 V3 c=mix3(E.gndc*.7f,E.skyc,smooth(-.3f,.5f,d.y));V3 f=E.filld;V3 x=norm(cross(v3(0,1,0),f)),y=cross(f,x);float z=dot(d,f);if(z>.05f){float a=dot(d,x)/z,b=dot(d,y)/z;float s=.03f+ro*.8f;
  float w=smooth(-.55f-s,-.55f+s,a)*smooth(.55f+s,.55f-s,a)*smooth(-.7f-s,-.7f+s,b)*smooth(.7f+s,.7f-s,b);float bar=1-(1-smooth(.02f,.03f+s,fabsf(a)))*sat(1-ro*2.5f);bar*=1-(1-smooth(.02f,.03f+s,fabsf(b-.15f)))*sat(1-ro*2.5f);c=c+(E.fillc*2.6f+E.sunc*.5f)*(w*bar);}
 return c;}
static V3 hitrad(const RTCRayHit&h,V3 o,V3 d,bool spec){int k=h.hit.instID[0];const float*it=RI+k*NI;const Mesh&m=M_[(int)it[0]];const Mat&mt=MT_[(int)it[1]];const float*X=it+4;int t=h.hit.primID;int a=m.T[t*3],b=m.T[t*3+1],c=m.T[t*3+2];float u=h.hit.u,v=h.hit.v,w=1-u-v;
 float cf[9];cof(X,cf);V3 n=xn(cf,v3(m.N[a*3]*w+m.N[b*3]*u+m.N[c*3]*v,m.N[a*3+1]*w+m.N[b*3+1]*u+m.N[c*3+1]*v,m.N[a*3+2]*w+m.N[b*3+2]*u+m.N[c*3+2]*v));if(dot(n,d)>0)n=n*-1.f;V3 p=o+d*h.ray.tfar;
 V3 al;if(mt.type==6&&mt.tex>=0)al=texs(TX_[mt.tex],m.UV[a*2]*w+m.UV[b*2]*u+m.UV[c*2]*v,m.UV[a*2+1]*w+m.UV[b*2+1]*u+m.UV[c*2+1]*v)*mt.col;
 else if(mt.type==20){float x=m.P[a*3]*w+m.P[b*3]*u+m.P[c*3]*v,y=m.P[a*3+1]*w+m.P[b*3+1]*u+m.P[c*3+1]*v;al=lat_ban(sqrtf(x*x+y*y)/mt.scale,atan2f(y,x),.5f);}
 else al=mix3(mt.col2,mt.col,.62f);
 al=al*v3(m.C[a*4]*w+m.C[b*4]*u+m.C[c*4]*v,m.C[a*4+1]*w+m.C[b*4+1]*u+m.C[c*4+1]*v,m.C[a*4+2]*w+m.C[b*4+2]*u+m.C[c*4+2]*v);
 if(mt.type==12)return al*(1+mt.emis);
 V3 L=mix3(E.gndc,E.skyc,n.y*.5f+.5f)*.55f+E.fillc*(sat(dot(n,E.filld)*.7f+.3f)*.5f);float nl=dot(n,E.sun);if(nl>0&&!occl(p+n*.008f,E.sun,60))L=L+E.sunc*nl;
 for(int q=0;q<E.np;q++){V3 l=E.pp[q]-p;float l2=dot(l,l);L=L+E.pc[q]*(sat(dot(n,l)/sqrtf(l2+1e-6f))/(1+l2/(E.pr[q]*E.pr[q])));}
 V3 r=al*L;if(mt.emis>0)r=r+al*mt.emis;if(spec&&mt.spec>0){V3 R=n*(-2*dot(n,d))+d;float f=.04f+.96f*powf(1-sat(-dot(n,d)),5);r=r+envR(R,mt.rough)*(f*mt.spec);}return r;}
static inline V3 ban_tia(V3 o,V3 d,unsigned mask,bool spec,float ro,float*dis){RTCRayHit h;h.ray.org_x=o.x;h.ray.org_y=o.y;h.ray.org_z=o.z;h.ray.dir_x=d.x;h.ray.dir_y=d.y;h.ray.dir_z=d.z;h.ray.tnear=.0015f;h.ray.tfar=60;h.ray.time=0;h.ray.mask=mask;h.ray.flags=0;h.ray.id=0;h.hit.geomID=RTC_INVALID_GEOMETRY_ID;h.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;rtcIntersect1(TL,&h);
 if(h.hit.geomID==RTC_INVALID_GEOMETRY_ID){if(dis)*dis=60;return spec?envR(d,ro):envL(d);}if(dis)*dis=h.ray.tfar;return hitrad(h,o,d,spec);}
// anh sang doi nua phan giai: mau nua cau xoay theo o 4x4, gom voi ket qua khung truoc, roi loc theo do sau, phap tuyen
struct GI{int w,h;std::vector<float>c,z;std::vector<V3>n;};static GI GG;
// Lich su: RTN tia cua moi diem chia thanh RTK phan xen ke, moi khung chi ban lai mot phan, cac phan kia chieu lai tu khung truoc
// (theo vi tri that cua diem tren vat, dung vat, dung mat, dung huong). Canh dung yen cho ket qua y het ban du tia; vat hay den doi thi tre toi da RTK-1 khung.
// Diem khong co lich su (dau canh, cho vua lo ra) ban du RTN tia. noi=0: khung sau khong noi tiep khung truoc, bo het
struct LS{int noi=0,co=0,w=0,h=0,fr=0,K=0;Cam C;float tx=0;std::vector<float>c,moi;std::vector<V3>P,n;std::vector<int>it;std::vector<float>items;std::vector<std::vector<V3>>dong;};static LS HS;
// Phan vua ban lai dung dung cac tia cua chinh no K khung truoc: hieu so cong theo o 8x8 (nhieu triet tieu) lon hon DOI thi anh sang o do vua doi, ban du tia ngay
static int RTK=4;static float DOI=.06f;
EX void r_noi(int k){HS.noi=k;}
EX void r_lich_su(int k,float doi){RTK=k;DOI=doi;} // k=1: tat, moi khung ban du tia
static void gipass(const std::vector<Pix>&G,int W,int H,const Cam&C,float asp,const float*items,int n_,std::vector<Xf>&XF,int OW,int OH){GI&g=GG;g.w=OW/2;g.h=OH/2;int w=g.w,h=g.h;size_t S=(size_t)w*h;g.c.assign(S*4,0);g.z.assign(S,1e6f);g.n.assign(S,v3(0,1,0));std::vector<V3>P(S);
 LS&L=HS;const int K=RTK>1&&RTN%RTK==0?RTK:1;bool bat=K>1,co=bat&&L.noi&&L.co&&L.w==w&&L.h==h&&L.K==K;if(!co)L.fr=0;int fr=L.fr++%K;
 // vat thu k cua khung nay co phai vat thu k cua khung truoc khong
 std::vector<uint8_t>kh(n_,0);if(co)for(int k=0;k<n_&&(size_t)k*NI<L.items.size();k++){const float*a=items+k*NI,*b=&L.items[k*NI];kh[k]=a[0]==b[0]&&a[1]==b[1]&&(a[0]<16000||L.dong[k].size()==(size_t)M_[(int)a[0]].nv);}
 std::vector<float>&hc=L.moi;std::vector<int>I(bat?S:0,-1);if(bat)hc.resize(S*4*K);
 std::vector<float>dl(co?S:0),da(co?S:0);std::vector<uint8_t>cc(co?S:0,0);
 // ban phan thu f (tia f, f+K, ...) cua diem q; o: anh sang trung binh va do ho
 auto ban=[&](size_t q,int x,int y,int f,float*o){V3 n=g.n[q],wp=P[q];V3 T=norm(cross(fabsf(n.y)<.9f?v3(0,1,0):v3(1,0,0),n)),B=cross(n,T);int cell=((x&3)*5+(y&3)*7+((x>>1)^(y))*3)&15;float rot=cell*(6.2832f/16)+.1f,du=(cell*7%16+.5f)/16;V3 s=v3(0,0,0);float a=0;
  for(int i=f;i<RTN;i+=K){float u=(i+du)/RTN,r=sqrtf(u),an=i*2.399963f+rot;V3 d=T*(r*cosf(an))+B*(r*sinf(an))+n*sqrtf(1-u);float ds;V3 l=ban_tia(wp+n*.004f,d,2,false,0,&ds);float mx=std::max({l.x,l.y,l.z});if(mx>3.f)l=l*(3.f/mx);s=s+l;a+=ds<.35f?1-ds/.35f:0;}
  float c=(float)K/RTN;o[0]=s.x*c;o[1]=s.y*c;o[2]=s.z*c;o[3]=1-a*c;};
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){const Pix&p=G[(size_t)((2*y+1)*H/(2*h))*W+(2*x+1)*W/(2*w)];size_t q=(size_t)y*w+x;if(p.it<0)continue;const float*it=items+p.it*NI;Mesh&m=M_[(int)it[0]];Xf&X=XF[p.it];int i0=m.T[p.tri*3],i1=m.T[p.tri*3+1],i2=m.T[p.tri*3+2];float b0=1-p.b1-p.b2;
  V3 wp=X.w[i0]*b0+X.w[i1]*p.b1+X.w[i2]*p.b2,n=norm(X.n[i0]*b0+X.n[i1]*p.b1+X.n[i2]*p.b2);bool lat=dot(n,C.p-wp)<0;if(lat)n=n*-1.f;P[q]=wp;g.z[q]=p.z;g.n[q]=n;if((int)MT_[(int)it[1]].type==12)continue;
  if(bat)I[q]=p.it;
  bool cu=false;float*hq=bat?&hc[q*4*K]:nullptr;
  if(co&&kh[p.it]){const float*Y=&L.items[p.it*NI+4];V3 v,vn=n;
   if(it[0]>=16000){const V3*d=L.dong[p.it].data();v=d[i0]*b0+d[i1]*p.b1+d[i2]*p.b2;}
   else{auto lp=[&](int i){return v3(m.P[i*3],m.P[i*3+1],m.P[i*3+2]);};auto ln=[&](int i){return v3(m.N[i*3],m.N[i*3+1],m.N[i*3+2]);};v=xp(Y,lp(i0)*b0+lp(i1)*p.b1+lp(i2)*p.b2);
    if(memcmp(Y,it+4,48)){float cf[9];cof(Y,cf);vn=norm(xn(cf,ln(i0))*b0+xn(cf,ln(i1))*p.b1+xn(cf,ln(i2))*p.b2);if(lat)vn=vn*-1.f;}}
   V3 d=v-L.C.p;float z=dot(d,L.C.f);if(z>.05f){float px=(dot(d,L.C.r)/z/L.tx*.5f+.5f)*w-.5f,py=(.5f-dot(d,L.C.u)/z/L.C.ty*.5f)*h-.5f;int ix=(int)floorf(px),iy=(int)floorf(py);float ax=px-ix,ay=py-iy,ws=0,tol=.004f*z+.003f;
    if(ix>=-1&&iy>=-1&&ix<w&&iy<h){float a[64]={0};for(int j=0;j<2;j++)for(int i=0;i<2;i++){int xx=ix+i,yy=iy+j;if(xx<0||yy<0||xx>=w||yy>=h)continue;size_t e=(size_t)yy*w+xx;
       if(L.it[e]!=p.it||dot(L.n[e],vn)<.9f||fabsf(dot(L.P[e]-v,vn))>tol)continue;float k=(i?ax:1-ax)*(j?ay:1-ay);const float*b=&L.c[e*4*K];for(int c=0;c<4*K;c++)a[c]+=b[c]*k;ws+=k;}
     if(ws>.1f){cu=true;for(int c=0;c<4*K;c++)hq[c]=a[c]/ws;}}}}
  if(!bat){float o[4];ban(q,x,y,0,o);for(int k=0;k<4;k++)g.c[q*4+k]=o[k];continue;}
  if(!cu){for(int f=0;f<K;f++)ban(q,x,y,f,hq+f*4);continue;}
  float o[4];ban(q,x,y,fr,o);float*a=hq+fr*4;dl[q]=o[0]+o[1]+o[2]-a[0]-a[1]-a[2];da[q]=o[3]-a[3];cc[q]=1;for(int k=0;k<4;k++)a[k]=o[k];}
 if(co){const int B8=8;
  #pragma omp parallel for collapse(2) schedule(dynamic,8)
  for(int by=0;by<h;by+=B8)for(int bx=0;bx<w;bx+=B8){float d=0,a=0,l=0;int m=0;int ye=std::min(h,by+B8),xe=std::min(w,bx+B8);
   for(int y=by;y<ye;y++)for(int x=bx;x<xe;x++){size_t q=(size_t)y*w+x;if(!cc[q])continue;const float*o=&hc[q*4*K+fr*4];d+=dl[q];a+=da[q];l+=o[0]+o[1]+o[2];m++;}
   if(!m||(fabsf(d)<DOI*l&&fabsf(a)<DOI*m))continue;
   for(int y=by;y<ye;y++)for(int x=bx;x<xe;x++){size_t q=(size_t)y*w+x;if(cc[q])for(int f=0;f<K;f++)if(f!=fr)ban(q,x,y,f,&hc[(q*K+f)*4]);}}}
 if(bat){
  #pragma omp parallel for
  for(long q=0;q<(long)S;q++)if(I[q]>=0)for(int k=0;k<4;k++){float v=0;for(int f=0;f<K;f++)v+=hc[(q*K+f)*4+k];g.c[q*4+k]=v/K;}
 }
 if(bat){L.co=1;L.w=w;L.h=h;L.K=K;L.C=C;L.tx=C.ty*asp;L.c.swap(L.moi);L.P=P;L.n=g.n;L.it.swap(I);L.items.assign(items,items+(size_t)n_*NI);L.dong.resize(n_);for(int k=0;k<n_;k++){if(items[k*NI]>=16000)L.dong[k]=XF[k].w;else L.dong[k].clear();}}
 std::vector<float>t(S*4);
 for(int ps=0;ps<3;ps++){int st=ps==0?1:ps==1?2:3;int R=2;
  #pragma omp parallel for schedule(dynamic,8)
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){size_t q=(size_t)y*w+x;if(g.z[q]>1e5f){for(int k=0;k<4;k++)t[q*4+k]=g.c[q*4+k];continue;}V3 n=g.n[q],p=P[q];float s[4]={0,0,0,0},ws=0;float tol=.006f*g.z[q]+.004f;
   for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){int xx=x+i*st,yy=y+j*st;if(xx<0||yy<0||xx>=w||yy>=h)continue;size_t e=(size_t)yy*w+xx;if(g.z[e]>1e5f)continue;float nd=dot(n,g.n[e]);if(nd<.75f)continue;float pd=fabsf(dot(n,P[e]-p));float wt=smooth(.75f,.97f,nd)*sat(1.5f-pd/tol)*(ps?1.f/(1+.35f*(i*i+j*j)):1.f);if(wt<=0)continue;for(int k=0;k<4;k++)s[k]+=g.c[e*4+k]*wt;ws+=wt;}
   if(ws>0)for(int k=0;k<4;k++)t[q*4+k]=s[k]/ws;else for(int k=0;k<4;k++)t[q*4+k]=g.c[q*4+k];}
  g.c.swap(t);}
}
static inline void gilay(float fx,float fy,float z,V3 n,float*o){const GI&g=GG;float x=clampf(fx*g.w-.5f,0,g.w-1.001f),y=clampf(fy*g.h-.5f,0,g.h-1.001f);int ix=(int)x,iy=(int)y;float a=x-ix,b=y-iy,ws=0;o[0]=o[1]=o[2]=o[3]=0;
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){size_t q=(size_t)(iy+j)*g.w+ix+i;float w=(i?a:1-a)*(j?b:1-b)+.02f;w*=1.f/(1e-3f+fabsf(g.z[q]-z)/(.02f*z))*.01f;float nd=sat(dot(n,g.n[q]));w*=nd*nd*nd*nd+1e-4f;for(int k=0;k<4;k++)o[k]+=g.c[q*4+k]*w;ws+=w;}
 for(int k=0;k<4;k++)o[k]/=ws+1e-20f;}
#endif
// ---------- to bong ----------
static float NGUONG=.03f;static int GOM=1;
EX void r_gom(int bat,float nguong){GOM=bat;NGUONG=nguong;} // tat gom mau de so chat luong
// ---------- anh dan (nhu Decal cua Godot): chieu anh theo -z cua mot hop len moi be mat nam trong hop ----------
struct Dan{float m[12];int tex,al;float a,rough;};static std::vector<Dan>DC;
EX void r_dan(int n,const float*f){DC.resize(n);for(int i=0;i<n;i++){Dan&d=DC[i];const float*q=f+i*16;for(int k=0;k<12;k++)d.m[k]=q[k];d.tex=(int)q[12];d.al=(int)q[13];d.a=q[14];d.rough=q[15];}}
static void dan(V3 p,V3 gn,Surf&s){for(const Dan&d:DC){V3 q=xp(d.m,p);if(fabsf(q.x)>.5f||fabsf(q.y)>.5f||fabsf(q.z)>.5f)continue;
  V3 z=norm(v3(d.m[8],d.m[9],d.m[10]));/* hang 3 cua ma tran nghich: truc chieu */float a=d.a*texs(TX_[d.al],q.x+.5f,q.y+.5f).x*smooth(.05f,.35f,dot(gn,z))*smooth(.5f,.42f,fabsf(q.z));if(a<=0)continue;
  s.alb=mix3(s.alb,texs(TX_[d.tex],q.x+.5f,q.y+.5f),a);if(d.rough>=0)s.rough=mixf(s.rough,d.rough,a);}}
static void shade(const std::vector<Pix>&G,int W,int H,const Cam&C,float asp,const float*items,std::vector<Xf>&XF,const Sh&sh,std::vector<float>&out,const std::vector<float>*ao,const std::vector<float>*refl,int rw,int rh,bool mirror,int K=1,float focus=1,float apert=0){
 // K>1: moi diem anh xuat gom K*K mau hinh hoc, cac mau cung be mat chi to bong mot lan (xem cuoi ham); dau chan hoa van tinh theo do thua do
 float tx=C.ty*asp;float pixa=2*C.ty/H*(K>1?K/1.5f:1.f);
 auto to=[&](int x,int y){const Pix&P=G[(size_t)y*W+x];float*o=&out[((size_t)y*W+x)*3];
  float nx=((x+.5f)/W*2-1)*tx,ny=(1-(y+.5f)/H*2)*C.ty;V3 rd=norm(C.f+C.r*nx+C.u*ny);
  if(P.it<0){V3 d=rd;V3 c=skycol(d);if(E.fog>0)c=mix3(c,E.fogc,sat(1-d.y*3)*.5f);o[0]=c.x;o[1]=c.y;o[2]=c.z;return;}
  const float*it=items+P.it*NI;int fl=(int)it[2];Mesh&m=M_[(int)it[0]];const Mat&mt=MT_[(int)it[1]];float seed=it[3];Xf&X=XF[P.it];
  int i0=m.T[P.tri*3],i1=m.T[P.tri*3+1],i2=m.T[P.tri*3+2];float b1=P.b1,b2=P.b2,b0=1-b1-b2;
  V3 wp=X.w[i0]*b0+X.w[i1]*b1+X.w[i2]*b2;V3 n=norm(X.n[i0]*b0+X.n[i1]*b1+X.n[i2]*b2);
  V3 op=v3(m.P[i0*3]*b0+m.P[i1*3]*b1+m.P[i2*3]*b2,m.P[i0*3+1]*b0+m.P[i1*3+1]*b1+m.P[i2*3+1]*b2,m.P[i0*3+2]*b0+m.P[i1*3+2]*b1+m.P[i2*3+2]*b2);
  // ty le vat: hoa van tinh theo kich thuoc that
  float sx=sqrtf(it[4]*it[4]+it[8]*it[8]+it[12]*it[12]),sy=sqrtf(it[5]*it[5]+it[9]*it[9]+it[13]*it[13]),sz=sqrtf(it[6]*it[6]+it[10]*it[10]+it[14]*it[14]);V3 ops=v3(op.x*sx,op.y*sy,op.z*sz);
  float u=m.UV[i0*2]*b0+m.UV[i1*2]*b1+m.UV[i2*2]*b2,v=m.UV[i0*2+1]*b0+m.UV[i1*2+1]*b1+m.UV[i2*2+1]*b2;
  float vc[4];for(int k=0;k<4;k++)vc[k]=m.C[i0*4+k]*b0+m.C[i1*4+k]*b1+m.C[i2*4+k]*b2;
  V3 V=rd*-1.f;V3 wpv=wp;V3 nn=n;if(mirror){wpv.y=2*E.water_y-wpv.y;} // diem nhin tu anh guong
  V3 Vd=V;if(mirror)Vd.y=-Vd.y;
  if(dot(n,Vd)<0&&(fl&2))n=n*-1.f;V3 gn=n;
  float dist=len(wpv-C.p);float fp=dist*pixa/std::max(.35f,fabsf(dot(n,Vd)));
  Surf s;s.n=n;s.ao=vc[3];material(mt,mt.type==20?op:ops,wp,u,v,seed,mt.type==20?fp/std::max(1e-4f,sx):fp,s);n=s.n;
  if(s.gx!=0||s.gy!=0){V3 ex,ey;if(s.gk==0){ex=norm(v3(it[4],it[8],it[12]));ey=norm(v3(it[5],it[9],it[13]));V3 ez=norm(v3(it[6],it[10],it[14]));if(fabsf(dot(gn,ez))<.6f){s.gx=s.gy=0;}}
   else{V3 e1=X.w[i1]-X.w[i0],e2=X.w[i2]-X.w[i0];float du1=m.UV[i1*2]-m.UV[i0*2],du2=m.UV[i2*2]-m.UV[i0*2],dv1=m.UV[i1*2+1]-m.UV[i0*2+1],dv2=m.UV[i2*2+1]-m.UV[i0*2+1];float dt=du1*dv2-du2*dv1;ex=norm((e1*dv2-e2*dv1)*(dt<0?-1.f:1.f));ey=v3(0,0,0);}
   n=norm(n+ex*s.gx+ey*s.gy);s.n=n;}
  s.alb=s.alb*v3(vc[0],vc[1],vc[2]);if(!DC.empty()&&!(fl&256))dan(wp,gn,s);
  if(mt.type==12){V3 c=s.alb*(1+s.emis);o[0]=c.x;o[1]=c.y;o[2]=c.z;return;}
  float AO=s.ao;float cont=1;
#ifndef TIA
  if(ao&&!mirror){AO*=(*ao)[(size_t)(y/2)*(W/2)+std::min(x/2,W/2-1)];}
#else
  float ssa=1;if(ao&&!mirror){ssa=(*ao)[(size_t)(y/2)*(W/2)+std::min(x/2,W/2-1)];AO*=.35f+.65f*ssa;}
#endif
  // che khuat tu qua cau (nhan vat) - khong tu che minh
#ifndef TIA
  for(int k=0;k<E.no;k++){V3 d=E.op[k]-wp;float l2=dot(d,d),r=E.orad[k];if(l2>r*r*16||!(fl&16))continue;float l=sqrtf(l2)+1e-5f;float nl=sat(dot(gn,d)/l*.75f+.25f);float occ=nl*std::min(1.f,r*r/l2);cont*=1-.85f*occ*smooth(4.f,2.f,l/r);}
#endif
  float rot=h31(x,y,11)*6.2832f;float vis=1;float ndl=dot(n,E.sun);float ndlw=sat((ndl+s.wrap)/(1+s.wrap));
  if(ndlw>0&&!(fl&4))vis=shadow(sh,wp,gn,E.soft,rot);
  float gndl=dot(gn,E.sun);if(!(s.wrap>0.01f)&&s.trans<=0)vis*=smooth(-.08f,.06f,gndl);
#ifndef TIA
  V3 amb=mix3(E.gndc,E.skyc,n.y*.5f+.5f);
  V3 bounce=v3(0,0,0);if(!m.B.empty()){bounce=v3(m.B[i0*3]*b0+m.B[i1*3]*b1+m.B[i2*3]*b2,m.B[i0*3+1]*b0+m.B[i1*3+1]*b1+m.B[i2*3+1]*b2,m.B[i0*3+2]*b0+m.B[i1*3+2]*b1+m.B[i2*3+2]*b2)*1.15f;}
  float ao2=AO*cont;
  V3 col=s.alb*(E.sunc*(ndlw*vis*mixf(1.f,cont,.5f)) + amb*ao2 + bounce*mixf(1.f,cont*AO,.5f) + E.fillc*(sat(dot(n,E.filld)*.7f+.3f)*ao2));
#else
  float gi[4]={0,0,0,1};V3 irr;if(!mirror){gilay((x+.5f)/W,(y+.5f)/H,P.z,gn,gi);irr=v3(gi[0],gi[1],gi[2]);
   // van sui chi tiet: xoay huong nhin troi theo phap tuyen da sui
   V3 e0=envL(gn),e1=envL(n);float l0=(e0.x+e0.y+e0.z)+.15f,l1=(e1.x+e1.y+e1.z)+.15f;irr=irr*clampf(l1/l0,.55f,1.6f);}
  else irr=mix3(E.gndc,E.skyc,n.y*.5f+.5f)*.8f;
  float ao2=AO;V3 sss=v3(1,1,1);if(mt.type==20||mt.type==7){/* nep: anh sang lot qua mep bong, am hon */sss=v3(1.0f,.93f,.80f);}
  V3 col=s.alb*(E.sunc*(ndlw*vis) + irr*ao2);
  if(s.wrap>.3f){float sc=sat(1-fabsf(vis*2-1));col=col+s.alb*sss*E.sunc*(sc*s.wrap*.16f*ndlw);}
#endif
  if(s.trans>0){float bl=sat(-dot(n,E.sun)*.6f+.4f);col=col+s.alb*E.sunc*(s.trans*bl*vis*(.35f+.65f*powf(sat(-dot(Vd,E.sun)),3.f)));}
#ifndef TIA
  for(int k=0;k<E.np;k++){V3 L=E.pp[k]-wp;float l2=dot(L,L);float l=sqrtf(l2);L=L*(1/(l+1e-6f));float at=1/(1+l2/(E.pr[k]*E.pr[k]));float nl=sat((dot(n,L)+.2f)/1.2f),g=nl*at*std::max({E.pc[k].x,E.pc[k].y,E.pc[k].z});if(DNK[k]>=0&&g>.008f)at*=mixf(1.f,mixf(.12f,1.f,bong_mem(DN[DNK[k]],wp,gn,rot)),smooth(.008f,.025f,g)); /* den qua yeu o diem nay thi khoi do bong */col=col+s.alb*E.pc[k]*(nl*at*mixf(1,ao2,.6f));}
#else
  for(int k=0;k<E.np;k++){V3 L=E.pp[k]-wp;float l2=dot(L,L);float l=sqrtf(l2);L=L*(1/(l+1e-6f));float at=1/(1+l2/(E.pr[k]*E.pr[k]));if(E.pr[k]>.3f&&!mirror&&occl(wp+gn*.01f,L,l-.05f))at*=.12f;col=col+s.alb*E.pc[k]*(sat((dot(n,L)+.2f)/1.2f)*at*mixf(1,ao2,.6f));}
#endif
  // bong loang
  if(s.spec>0){V3 h=norm(E.sun+Vd);float nh=sat(dot(n,h));float a=std::max(.03f,s.rough*s.rough);float a2=a*a;float d=a2/(3.14159f*powf(nh*nh*(a2-1)+1,2)+1e-7f);float fr=.04f+.96f*powf(1-sat(dot(Vd,h)),5);col=col+E.sunc*(std::min(d*fr*.8f,6.f)*s.spec*vis*sat(ndl*4));
#ifndef TIA
   V3 R=n*(2*dot(n,Vd))-Vd;float fz=.04f+.96f*powf(1-sat(dot(n,Vd)),5);V3 env=mix3(E.gndc,E.skyc,smooth(-.3f,.5f,R.y))*1.6f;float win=sat((dot(R,E.filld)-(1-.22f*(s.rough+.3f)))*9);env=env+(E.fillc*1.5f+E.sunc*.35f)*(win*(1-s.rough));env=env+E.sunc*(powf(sat(dot(R,E.sun)),14.f/(s.rough*s.rough+.05f))*.2f);
   /* mat nham khong len vien Fresnel het co; goc nhin xien trong cho khuat thi khong thay troi */fz=.04f+std::max(0.f,(1-s.rough)-.04f)*powf(1-sat(dot(n,Vd)),5);float che=AO*cont;che=sat(powf(sat(dot(n,Vd))+che,exp2f(-16*s.rough-1))-1+che);
   float ff=fz*s.spec*(1-s.rough*.7f);if(mt.type==5){col=col*.25f+env*s.alb*(.9f*AO)+E.sunc*s.alb*(std::min(d*.25f,5.f)*vis);}else col=col+env*(ff*che);}
#else
   V3 R=n*(2*dot(n,Vd))-Vd;{float g=dot(R,gn);if(g<.02f)R=norm(R+gn*(.02f-g));}float fz=.04f+.96f*powf(1-sat(dot(n,Vd)),5);bool kl=mt.type==5;float ff=kl?1:fz*s.spec*(1-s.rough*.6f)*1.6f;
   V3 env;if(mirror||(s.rough>.62f&&!kl))env=envR(R,s.rough)*gi[3];else{int nr=s.rough<.12f||(ff<.04f&&!kl)?1:s.rough<.3f?2:3; /* phan chieu yeu: mot tia la du */env=v3(0,0,0);V3 T=norm(cross(fabsf(R.y)<.9f?v3(0,1,0):v3(1,0,0),R)),B=cross(R,T);float ja=h31(x,y,3)*6.2832f,jr=h31(x,y,4);
     for(int q=0;q<nr;q++){float rr=sqrtf((q+jr)/nr)*s.rough*s.rough*1.1f,an=ja+q*2.4f;V3 d=norm(R+T*(rr*cosf(an))+B*(rr*sinf(an)));V3 L=ban_tia(wp+gn*.004f,d,4,true,s.rough,nullptr);float mx=std::max({L.x,L.y,L.z});if(mx>5.f)L=L*(5.f/mx);env=env+L;}env=env*(1.f/nr);}
   if(kl){col=col*.2f+env*s.alb*(.95f*AO)+E.sunc*s.alb*(std::min(d*.25f,5.f)*vis);}else col=col+env*(ff*AO);}
#endif
  // vien sang nguoc nhe
#ifndef TIA
  float rim=powf(1-sat(dot(n,Vd)),3.f);col=col+E.fillc*(rim*.35f*sat(powf(sat(dot(n,Vd))+ao2,2.f)-1+ao2)*sat(dot(n,E.filld)*.5f+.6f))*(s.alb*1.5f+v3(.05f,.05f,.05f));
#else
  float rim=powf(1-sat(dot(n,Vd)),3.f);col=col+E.fillc*(rim*.22f*ao2*gi[3]*sat(dot(n,E.filld)*.5f+.6f))*(s.alb*1.5f+v3(.05f,.05f,.05f));
#endif
  if(s.emis>0)col=col+s.alb*s.emis;
  if(mt.type==17){ // lua sang tu trong: tam sang o giua, mep toi, nan tre hien bong
   float lv=vc[3];col=col*(.24f+.76f*sat(lv*1.15f));float ndv=sat(dot(n,Vd));float nr=mt.scale;float rp=u*nr;float rd_=fabsf(rp-floorf(rp+.5f))/nr*6.2832f*.3f;float fw=fp*1.2f;
   float rib=1-smooth(.004f,.012f+fw,rd_);float hz=(v-.43f)/.27f;float core=expf(-hz*hz)*powf(ndv,3.f);float body=.18f+.82f*powf(ndv,1.6f);float vg=.55f+.45f*expf(-hz*hz*.5f);
   float thr=mixf(0.f,.5f*(sinf(u*2600.f)+sinf(v*760.f)),sat(1.f-fp*520.f));float weave=(1.f+.075f*thr)*(.74f+.52f*fbm(v3(u*190.f,v*70.f,seed),3,fp*110))+.16f*(fbm(v3(u*16.f,v*11.f,seed+2),3,fp*14)-.5f);
   V3 g=mt.col2*(body*vg*weave*1.5f)+mt.col*(core*core*1.35f+core*.35f)*weave;
   col=col+g*(lv*mt.bump)*(1-.55f*rib)+v3(0,0,0);}
  if(mt.type==11&&refl&&!mirror){ // nuoc: phan xa phang + gon
   float t=E.ript;V3 q=v3(wp.x*3.1f+t*.33f,t*.21f,wp.z*4.3f);float a=fbm(q,3,fp*4),bx=fbm(q+v3(.3f,0,0),3,fp*4),bz=fbm(q+v3(0,0,.3f),3,fp*4);V3 wn=norm(v3(-(bx-a)*.22f,1,-(bz-a)*.22f));
   float fr=.08f+.92f*powf(1-sat(dot(wn,Vd)),3.2f);float ox=wn.x*.09f*rw,oy=wn.z*.14f*rh/(1+dist*.15f);float rx=clampf((x+.5f)/W*rw+ox-.5f,0,rw-1.001f),ry=clampf((y+.5f)/H*rh+oy-.5f,0,rh-1.001f);int ix=(int)rx,iy=(int)ry;float ax=rx-ix,ay=ry-iy;
   auto g=[&](int X_,int Y_){const float*p=&(*refl)[((size_t)Y_*rw+X_)*3];return v3(p[0],p[1],p[2]);};V3 rc=mix3(mix3(g(ix,iy),g(ix+1,iy),ax),mix3(g(ix,iy+1),g(ix+1,iy+1),ax),ay);
   V3 base=mt.col*(E.sunc*(vis*.6f)+E.skyc)*.6f;col=mix3(base,rc,sat(fr+.12f));V3 h=norm(E.sun+Vd);col=col+E.sunc*(powf(sat(dot(wn,h)),600.f)*3.f*vis);}
  if(E.fog>0){float f=1-expf(-std::max(0.f,dist-5.f)*E.fog);col=mix3(col,E.fogc,f);}
  o[0]=col.x;o[1]=col.y;o[2]=col.z;
 };
 if(K<=1){
  #pragma omp parallel for schedule(dynamic,4)
  for(int y=0;y<H;y++)for(int x=0;x<W;x++)to(x,y);
  return;}
 // luot 1: moi nhom mau (cung vat, cung huong mat) to bong mot mau, cac mau kia chep lai: vien vat van du K*K mau
 int bw=W/K,bh=H/K,KK=K*K;static std::vector<uint8_t>da;xoa(da,(size_t)W*H,(uint8_t)0);
 auto pn=[&](const Pix&p){const Mesh&m=M_[(int)items[p.it*NI]];const Xf&X=XF[p.it];const int*t=&m.T[p.tri*3];return norm(X.n[t[0]]*(1-p.b1-p.b2)+X.n[t[1]]*p.b1+X.n[t[2]]*p.b2);};
 #pragma omp parallel for schedule(dynamic,2)
 for(int Y=0;Y<bh;Y++)for(int X=0;X<bw;X++){int rep[16],nr=0;for(int k=0;k<KK;k++){size_t q=(size_t)(Y*K+k/K)*W+X*K+k%K;const Pix&p=G[q];int r=-1;
   for(int j=0;j<nr&&r<0;j++){const Pix&a=G[rep[j]];if(a.it==p.it&&(p.it<0||a.tri==p.tri||(fabsf(a.z-p.z)<.02f*p.z&&dot(pn(a),pn(p))>.97f)))r=rep[j];}
   if(r<0){to(X*K+k%K,Y*K+k/K);da[q]=1;if(nr<16)rep[nr++]=(int)q;}
   else for(int j=0;j<3;j++)out[q*3+j]=out[(size_t)r*3+j];}}
 // luot 2: cho net ma mau doi gap so voi diem anh canh ben tren cung mot vat (chu, vien bong, dom sang) thi to bong du moi mau. Vung da mo vi xa tieu diem thi bo qua
 std::vector<float>l((size_t)bw*bh);
 #pragma omp parallel for
 for(int Y=0;Y<bh;Y++)for(int X=0;X<bw;X++){const float*c=&out[((size_t)Y*K*W+X*K)*3];float v=(.3f*c[0]+.6f*c[1]+.1f*c[2])*E.exposure;l[(size_t)Y*bw+X]=sqrtf(std::max(0.f,v/(1+v)));}
 #pragma omp parallel for schedule(dynamic,2)
 for(int Y=0;Y<bh;Y++)for(int X=0;X<bw;X++){const Pix&p=G[(size_t)Y*K*W+X*K];if(p.it<0||fabsf(apert*bh*(1-focus/p.z))>2.f)continue;float a=l[(size_t)Y*bw+X],d=0;
  for(int k=0;k<4;k++){int xx=X+(k==0)-(k==1),yy=Y+(k==2)-(k==3);if(xx<0||yy<0||xx>=bw||yy>=bh||G[(size_t)yy*K*W+xx*K].it!=p.it)continue;d=std::max(d,fabsf(l[(size_t)yy*bw+xx]-a));}
  if(d>NGUONG)for(int k=0;k<KK;k++){int x=X*K+k%K,y=Y*K+k/K;if(!da[(size_t)y*W+x])to(x,y);}}
}

// ---------- SSAO nua phan giai ----------
static void ssao(const std::vector<Pix>&G,int W,int H,const Cam&C,float asp,std::vector<float>&ao,float rad){int w=W/2,h=H/2;std::vector<float>z(w*(size_t)h),a(w*(size_t)h);float tx=C.ty*asp;
 #pragma omp parallel for
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){const Pix&p=G[(size_t)(y*2)*W+x*2];z[(size_t)y*w+x]=p.it<0?1e5f:p.z;}
 auto P=[&](int x,int y){float zz=z[(size_t)y*w+x];return v3(((x+.5f)/w*2-1)*tx*zz,(1-(y+.5f)/h*2)*C.ty*zz,zz);};
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){float zz=z[(size_t)y*w+x];if(zz>40){a[(size_t)y*w+x]=1;continue;}V3 p=P(x,y);
  V3 px1=P(std::min(x+1,w-1),y),px0=P(std::max(x-1,0),y),py1=P(x,std::min(y+1,h-1)),py0=P(x,std::max(y-1,0));
  V3 dx=fabsf(px1.z-p.z)<fabsf(p.z-px0.z)?px1-p:p-px0;V3 dy=fabsf(py1.z-p.z)<fabsf(p.z-py0.z)?py1-p:p-py0;V3 n=norm(cross(dx,dy));if(dot(n,p)>0)n=n*-1.f;
  float sr=rad/(zz*C.ty)*h*.5f;sr=clampf(sr,3,h*.06f);float rot=((x*3+y*5)%11)/11.f*6.2832f;float occ=0;const int N=14;
  for(int i=0;i<N;i++){float t=(i+.5f)/N,r=sr*(.15f+.85f*t),an=i*2.39996f+rot;int sx=(int)(x+cosf(an)*r),sy=(int)(y+sinf(an)*r);if(sx<0||sy<0||sx>=w||sy>=h)continue;V3 d=P(sx,sy)-p;float l=len(d)+1e-5f;float c=dot(n,d)/l;occ+=sat(c-.12f)*sat(1-(l/(rad*1.6f))*(l/(rad*1.6f)));}
  a[(size_t)y*w+x]=sat(1-occ/N*1.9f);}
 ao.assign(w*(size_t)h,1);
 #pragma omp parallel for
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){float zz=z[(size_t)y*w+x];float s=0,ws=0;for(int j=-3;j<=3;j++){int yy=y+j;if(yy<0||yy>=h)continue;for(int i=-3;i<=3;i++){int xx=x+i;if(xx<0||xx>=w)continue;float d=fabsf(z[(size_t)yy*w+xx]-zz);float wt=d<.04f*zz?1:0.02f;s+=a[(size_t)yy*w+xx]*wt;ws+=wt;}}ao[(size_t)y*w+x]=s/ws;}
}

// ---------- hau ky ----------
static void mblur(std::vector<float>&img,const std::vector<float>&dep,const std::vector<float>&vel,int W,int H){const int T=32;int tw=(W+T-1)/T,th=(H+T-1)/T;std::vector<float>tm(tw*th*2,0),nm(tw*th*2,0);float mx=0;
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){const float*v=&vel[((size_t)y*W+x)*2];int k=((y/T)*tw+x/T)*2;float l=v[0]*v[0]+v[1]*v[1];if(l>tm[k]*tm[k]+tm[k+1]*tm[k+1]){tm[k]=v[0];tm[k+1]=v[1];}if(l>mx)mx=l;}
 if(mx<2.f)return;
 for(int y=0;y<th;y++)for(int x=0;x<tw;x++){float best=0;int k=(y*tw+x)*2;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int xx=x+i,yy=y+j;if(xx<0||yy<0||xx>=tw||yy>=th)continue;int q=(yy*tw+xx)*2;float l=tm[q]*tm[q]+tm[q+1]*tm[q+1];if(l>best){best=l;nm[k]=tm[q];nm[k+1]=tm[q+1];}}}
 std::vector<float>src=img;
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){int k=((y/T)*tw+x/T)*2;float vx=nm[k],vy=nm[k+1];float l=sqrtf(vx*vx+vy*vy);if(l<1.5f)continue;size_t p=(size_t)y*W+x;float ox=vel[p*2],oy=vel[p*2+1];float ol=sqrtf(ox*ox+oy*oy);
  int N=std::min(56,std::max(8,(int)(l/1.6f)));float j=h31(x,y,5)-.5f;float s0=src[p*3],s1=src[p*3+1],s2=src[p*3+2],ws=1;float z=dep[p];
  for(int i=0;i<N;i++){float t=(i+.5f+j*.9f)/N-.5f;int sx=(int)(x+vx*t+.5f),sy=(int)(y+vy*t+.5f);if(sx<0||sy<0||sx>=W||sy>=H)continue;size_t q=(size_t)sy*W+sx;float ql=sqrtf(vel[q*2]*vel[q*2]+vel[q*2+1]*vel[q*2+1]);float dz=dep[q];float dis=fabsf(t)*l;
    float fg=sat(1-(dz-z)/(.05f*z+1e-3f)),bg=sat(1-(z-dz)/(.05f*z+1e-3f));float w=fg*sat(1-dis/(ql*.5f+1))+bg*sat(1-dis/(ol*.5f+1))+((ql*.5f>=dis&&ol*.5f>=dis)?1.f:0.f);w=sat(w);
    s0+=src[q*3]*w;s1+=src[q*3+1]*w;s2+=src[q*3+2]*w;ws+=w;}
  img[p*3]=s0/ws;img[p*3+1]=s1/ws;img[p*3+2]=s2/ws;}
}
static void dof(std::vector<float>&img,const std::vector<float>&dep,int W,int H,float focus,float apert){if(apert<=0)return;float k=apert*H; // coc (px) = k*|1/f - 1/z|*f
 std::vector<float>coc((size_t)W*H);float maxc=H*.022f;
 #pragma omp parallel for
 for(long i=0;i<(long)W*H;i++){float z=dep[i];float c=k*(1-focus/z);coc[i]=clampf(c,-maxc,maxc);}
 // nua phan giai cho vung mo lon
 int w=W/2,h=H/2;std::vector<float>hi((size_t)w*h*3),hc((size_t)w*h),hz((size_t)w*h);
 #pragma omp parallel for
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){size_t a=(size_t)(2*y)*W+2*x,b=a+1,c=a+W,d=c+1;size_t q=(size_t)y*w+x;for(int j=0;j<3;j++)hi[q*3+j]=.25f*(img[a*3+j]+img[b*3+j]+img[c*3+j]+img[d*3+j]);hc[q]=(coc[a]+coc[b]+coc[c]+coc[d])*.25f*.5f;hz[q]=std::min({dep[a],dep[b],dep[c],dep[d]});}
 // coc toi da lan can cho tien canh
 const int T=12;int tw=(w+T-1)/T,th=(h+T-1)/T;std::vector<float>tm(tw*th,0),nm(tw*th,0);
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){float c=fabsf(hc[(size_t)y*w+x]);float&t=tm[(y/T)*tw+x/T];if(c>t)t=c;}
 for(int y=0;y<th;y++)for(int x=0;x<tw;x++){float m=0;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){int xx=x+i,yy=y+j;if(xx>=0&&yy>=0&&xx<tw&&yy<th)m=std::max(m,tm[yy*tw+xx]);}nm[y*tw+x]=m;}
 std::vector<float>out((size_t)w*h*4);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){size_t p=(size_t)y*w+x;float R=std::max(fabsf(hc[p]),nm[(y/T)*tw+x/T]);float s0=hi[p*3],s1=hi[p*3+1],s2=hi[p*3+2],ws=1;if(R>.6f){int N=std::min(96,std::max(16,(int)(R*R*1.4f)));float rot=h31(x,y,9)*6.2832f;float zp=hz[p],cp=fabsf(hc[p]);
    s0*=1;for(int i=0;i<N;i++){float r=sqrtf((i+.5f)/N)*R,a=i*2.399963f+rot;int sx=(int)(x+cosf(a)*r+.5f),sy=(int)(y+sinf(a)*r+.5f);sx=sx<0?0:sx>=w?w-1:sx;sy=sy<0?0:sy>=h?h-1:sy;size_t q=(size_t)sy*w+sx;float cq=fabsf(hc[q]);if(hz[q]>zp*1.02f)cq=std::min(cq,cp*1.6f);float wt=sat(cq-r+1.f);if(wt<=0){wt=0;}
      float boost=1+ sat((std::max({hi[q*3],hi[q*3+1],hi[q*3+2]})-1.f))*1.5f;wt*=boost;s0+=hi[q*3]*wt;s1+=hi[q*3+1]*wt;s2+=hi[q*3+2]*wt;ws+=wt;}}
  out[p*4]=s0/ws;out[p*4+1]=s1/ws;out[p*4+2]=s2/ws;out[p*4+3]=R;}
 // lam min nhe ket qua nua phan giai roi tron theo coc
 std::vector<float>o2=out;
 #pragma omp parallel for
 for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++){size_t p=(size_t)y*w+x;if(fabsf(hc[p])<1.5f&&out[p*4+3]<2)continue;for(int j=0;j<3;j++){float s=0;for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++)s+=out[(p+dy*w+dx)*4+j]*((dx?1:2)*(dy?1:2));o2[p*4+j]=s/16;}}
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){size_t i=(size_t)y*W+x;float fx=clampf((x-.5f)*.5f,0,w-1.001f),fy=clampf((y-.5f)*.5f,0,h-1.001f);int ix=(int)fx,iy=(int)fy;float a=fx-ix,b=fy-iy;size_t p=(size_t)iy*w+ix;
  float nearc=0;for(int s=0;s<4;s++){size_t q=p+(s&1)+(s>>1)*w;float c=hc[q];if(c<0&&hz[q]<dep[i]*.98f)nearc=std::max(nearc,-c*2);}
  float c=std::max(fabsf(coc[i]),nearc);float t=smooth(.8f,2.6f,c);if(t<=0)continue;
  for(int j=0;j<3;j++){float v=mixf(mixf(o2[p*4+j],o2[(p+1)*4+j],a),mixf(o2[(p+w)*4+j],o2[(p+w+1)*4+j],a),b);img[i*3+j]=mixf(img[i*3+j],v,t);}}
}
static void bloom(std::vector<float>&img,int W,int H,float amt){if(amt<=0)return;std::vector<std::vector<float>>L;std::vector<int>ws,hs;int w=W/4,h=H/4;std::vector<float>a((size_t)w*h*3);
 #pragma omp parallel for
 for(int y=0;y<h;y++)for(int x=0;x<w;x++)for(int j=0;j<3;j++){float s=0;for(int dy=0;dy<4;dy++)for(int dx=0;dx<4;dx++){float v=img[(((size_t)y*4+dy)*W+x*4+dx)*3+j];s+=std::min(8.f,std::max(0.f,v-1.15f));}a[((size_t)y*w+x)*3+j]=s/16;}
 L.push_back(a);ws.push_back(w);hs.push_back(h);
 for(int l=1;l<4;l++){int pw=ws[l-1],ph=hs[l-1],nw=pw/2,nh=ph/2;std::vector<float>b((size_t)nw*nh*3);for(int y=0;y<nh;y++)for(int x=0;x<nw;x++)for(int j=0;j<3;j++){const std::vector<float>&s=L[l-1];b[((size_t)y*nw+x)*3+j]=.25f*(s[((size_t)2*y*pw+2*x)*3+j]+s[((size_t)2*y*pw+2*x+1)*3+j]+s[(((size_t)2*y+1)*pw+2*x)*3+j]+s[(((size_t)2*y+1)*pw+2*x+1)*3+j]);}L.push_back(b);ws.push_back(nw);hs.push_back(nh);}
 for(auto k=0;k<4;k++){int lw=ws[k],lh=hs[k];for(int it=0;it<2;it++){std::vector<float>t=L[k];for(int y=0;y<lh;y++)for(int x=0;x<lw;x++)for(int j=0;j<3;j++){float s=0;for(int d=-2;d<=2;d++){int xx=std::min(lw-1,std::max(0,x+d));s+=t[((size_t)y*lw+xx)*3+j]*(3-abs(d));}L[k][((size_t)y*lw+x)*3+j]=s/9;}t=L[k];for(int y=0;y<lh;y++)for(int x=0;x<lw;x++)for(int j=0;j<3;j++){float s=0;for(int d=-2;d<=2;d++){int yy=std::min(lh-1,std::max(0,y+d));s+=t[((size_t)yy*lw+x)*3+j]*(3-abs(d));}L[k][((size_t)y*lw+x)*3+j]=s/9;}}}
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float acc[3]={0,0,0};for(int k=0;k<4;k++){int lw=ws[k],lh=hs[k];float s=4<<k;float fx=clampf((x+.5f)/s-.5f,0,lw-1.001f),fy=clampf((y+.5f)/s-.5f,0,lh-1.001f);int ix=(int)fx,iy=(int)fy;float a_=fx-ix,b=fy-iy;const float*q=&L[k][((size_t)iy*lw+ix)*3];for(int j=0;j<3;j++)acc[j]+=mixf(mixf(q[j],q[j+3],a_),mixf(q[lw*3+j],q[lw*3+3+j],a_),b);}
  for(int j=0;j<3;j++)img[((size_t)y*W+x)*3+j]+=acc[j]*amt*.25f;}
}
static inline float aces(float x){return sat((x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f));}
// AgX theo tonemap.glsl va environment_storage.cpp cua Godot 4.8 (MIT): mau rat sang nga dan ve trang thay vi bet thanh mang bao hoa. Nhan 1.4 de do sang trung binh ngang duong cong aces o tren
static inline float awp(float x){const float k=1.25f,m=.18f,hi=16.29f;static const float mk=powf(m,k),ta=(1/m-1)*mk,sl=k*powf(m,k-1)*ta/((mk+ta)*(mk+ta)),sm=1-m,w=(hi-m)*(hi-m)/sm*sl;if(x<m){float t=powf(std::max(x,0.f),k);return t/(t+ta);}float s=x-m,q=sl*s;return q*(1+s/w)/(1+q/sm)+m;}
static inline void agx(const float*c,float*o){float r=std::max(0.f,c[0])*1.4f,g=std::max(0.f,c[1])*1.4f,b=std::max(0.f,c[2])*1.4f;
 float x=std::min(1.f,awp(.544814746f*r+.373787398f*g+.081397855f*b)),y=std::min(1.f,awp(.140416948f*r+.754137555f*g+.105445497f*b)),z=std::min(1.f,awp(.088810420f*r+.178871756f*g+.732317824f*b));
 o[0]=sat(1.964887412f*x-.855988496f*y-.108898916f*z);o[1]=sat(-.299313365f*x+1.326397965f*y-.027084600f*z);o[2]=sat(-.164352743f*x-.238183969f*y+1.402536712f*z);}

// ---------- hat mem: x,y,z,ban kinh, r,g,b, alpha, cong sang, do nhieu, hat giong ----------
static std::vector<float> SOFT;
EX void r_soft(int n,const float*d){SOFT.assign(d,d+(size_t)n*11);}
static void softpass(std::vector<float>&img,const std::vector<float>&dep,int W,int H,const Cam&C,float asp){
 int n=SOFT.size()/11;if(!n)return;float tx=C.ty*asp;
 std::vector<std::pair<float,int>>ord;for(int i=0;i<n;i++){const float*s=&SOFT[i*11];V3 d=v3(s[0],s[1],s[2])-C.p;float z=dot(d,C.f);if(z>.1f)ord.push_back({-z,i});}
 std::sort(ord.begin(),ord.end()); // xa ve truoc
 for(auto&o:ord){const float*s=&SOFT[o.second*11];V3 d=v3(s[0],s[1],s[2])-C.p;float z=-o.first,rad=s[3];
  float cx=(dot(d,C.r)/z/tx*.5f+.5f)*W,cy=(.5f-dot(d,C.u)/z/C.ty*.5f)*H,R=rad/(z*C.ty)*H*.5f;if(R<.5f)continue;
  int x0=std::max(0,(int)(cx-R)),x1=std::min(W-1,(int)(cx+R)+1),y0=std::max(0,(int)(cy-R)),y1=std::min(H-1,(int)(cy+R)+1);if(x0>x1||y0>y1)continue;
  float al=s[7],ad=s[8],nz_=s[9],sd=s[10];
  #pragma omp parallel for schedule(dynamic,8)
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float u=(x+.5f-cx)/R,v=(y+.5f-cy)/R,q=u*u+v*v;if(q>=1)continue;size_t p=(size_t)y*W+x;
   float soft=sat((dep[p]-(z-rad*.5f))/(rad+1e-4f));if(soft<=0)continue;float f=(1-q)*(1-q);
   if(nz_>0){float m=fbm(v3(u*2.2f+sd*7.3f,v*2.2f+sd*3.1f,sd),3,.01f);f*=sat(1+nz_*(m-.5f)*3.2f);}
   float a=sat(al*f*soft);for(int k=0;k<3;k++)img[p*3+k]=ad>0?img[p*3+k]+s[4+k]*a*3.f:mixf(img[p*3+k],s[4+k]*(E.skyc.x*.5f+E.sunc.x*.3f),a);}}
}

// cam: px,py,pz, tx,ty,tz, fov, roll, focus, aperture
EX void r_frame(const float*items,int n,const float*cam,const float*camp,int OW,int OH,int ss10,const float*shc,int shres,uint8_t*out){
 static bool init=false;if(!init){for(int i=0;i<64;i++){float r=sqrtf((i+.5f)/64),a=i*2.399963f;PD[i][0]=r*cosf(a);PD[i][1]=r*sinf(a);} // 28 diem dau phu deu ca dia
   for(int i=0;i<28;i++){float r=sqrtf((i+.5f)/28),a=i*2.399963f;PD[i][0]=r*cosf(a);PD[i][1]=r*sinf(a);}init=true;}
 float ss=ss10/10.f;int W=(int)(OW*ss+.5f),H=(int)(OH*ss+.5f);float asp=(float)OW/OH;Cam C=mkcam(cam),Cp=mkcam(camp);
 std::vector<Xf>XF(n);
 #pragma omp parallel for schedule(dynamic,4)
 for(int k=0;k<n;k++){const float*it=items+k*NI;Mesh&m=M_[(int)it[0]];Xf&x=XF[k];x.w.resize(m.nv);x.n.resize(m.nv);x.pw.resize(m.nv);const float*X=it+4,*Xp=it+16;float cf[9];cof(X,cf);const float*pp=m.PP.empty()?m.P.data():m.PP.data();
  for(int q=0;q<m.nv;q++){x.w[q]=xp(X,v3(m.P[q*3],m.P[q*3+1],m.P[q*3+2]));x.n[q]=xn(cf,v3(m.N[q*3],m.N[q*3+1],m.N[q*3+2]));x.pw[q]=xp(Xp,v3(pp[q*3],pp[q*3+1],pp[q*3+2]));}}
 static Sh sh;sh.S=shres;sh.c=v3(shc[0],shc[1],shc[2]);sh.rad=shc[3];sh.f=E.sun*-1.f;sh.r=norm(cross(sh.f,fabsf(sh.f.y)<.99f?v3(0,1,0):v3(1,0,0)));sh.u=cross(sh.r,sh.f);shadowmap(sh,items,n,XF);
#ifndef TIA
 bong_den(items,n,XF);
#endif
 static std::vector<Pix>G;xoa(G,(size_t)W*H,Pix{1e9f,-1,0,0,0});raster(G,W,H,C,asp,items,n,XF,false,0);
#ifndef TIA
 std::vector<float>ao;ssao(G,W,H,C,asp,ao,.16f);
#else
 std::vector<float>ao;ssao(G,W,H,C,asp,ao,.07f);tlas(items,n);gipass(G,W,H,C,asp,items,n,XF,OW,OH);
#endif
 std::vector<float>refl;int rw=OW/2,rh=OH/2;
 if(E.refl){static std::vector<Pix>GR;xoa(GR,(size_t)rw*rh,Pix{1e9f,-1,0,0,0});
   // anh guong: lat hinh hoc qua mat nuoc
   raster(GR,rw,rh,C,asp,items,n,XF,true,E.water_y);std::vector<Xf>XM=XF;for(int k=0;k<n;k++){for(auto&p:XM[k].w)p.y=2*E.water_y-p.y;for(auto&q:XM[k].n)q.y=-q.y;}refl.assign((size_t)rw*rh*3,0);
   // to bong voi hinh hoc goc (bong do, anh sang dung), tia nhin lay tu camera guong
   shade(GR,rw,rh,C,asp,items,XF,sh,refl,nullptr,nullptr,0,0,true);}
 static std::vector<float>hdr;hdr.resize((size_t)W*H*3);shade(G,W,H,C,asp,items,XF,sh,hdr,&ao,E.refl?&refl:nullptr,rw,rh,false,GOM&&ss10%10==0&&ss10<=40?ss10/10:1,cam[8],cam[9]);
 // thu nho ve phan giai xuat (loc hop co trong so), kem do sau va van toc
 static std::vector<float>img,dep,vel;img.resize((size_t)OW*OH*3);dep.resize((size_t)OW*OH);xoa(vel,(size_t)OW*OH*2,0.f);
 float tx=C.ty*asp,ptx=Cp.ty*asp;
 #pragma omp parallel for
 for(int y=0;y<OH;y++)for(int x=0;x<OW;x++){float x0=x*ss,x1=(x+1)*ss,y0=y*ss,y1=(y+1)*ss;float s[3]={0,0,0},ws=0;float zmin=1e9f;
  for(int j=(int)y0;j<y1&&j<H;j++){float wy=std::min(y1,j+1.f)-std::max(y0,(float)j);for(int i=(int)x0;i<x1&&i<W;i++){float wx=std::min(x1,i+1.f)-std::max(x0,(float)i);float w=wx*wy;const float*p=&hdr[((size_t)j*W+i)*3];
      float lum=1/(1+std::max({p[0],p[1],p[2]}));float ww=w*(.3f+.7f*lum);s[0]+=p[0]*ww;s[1]+=p[1]*ww;s[2]+=p[2]*ww;ws+=ww;zmin=std::min(zmin,G[(size_t)j*W+i].z);}}
  size_t o=(size_t)y*OW+x;for(int k=0;k<3;k++)img[o*3+k]=s[k]/ws;dep[o]=zmin>1e8f?200:zmin;
  int cx=std::min(W-1,(int)((x+.5f)*ss)),cy=std::min(H-1,(int)((y+.5f)*ss));const Pix&P=G[(size_t)cy*W+cx];
  V3 wpn,wpp;
  if(P.it>=0){const float*it=items+P.it*NI;Mesh&m=M_[(int)it[0]];Xf&X=XF[P.it];int i0=m.T[P.tri*3],i1=m.T[P.tri*3+1],i2=m.T[P.tri*3+2];float b0=1-P.b1-P.b2;wpn=X.w[i0]*b0+X.w[i1]*P.b1+X.w[i2]*P.b2;wpp=X.pw[i0]*b0+X.pw[i1]*P.b1+X.pw[i2]*P.b2;if((int)it[2]&8)continue;}
  else{float nx=((x+.5f)/OW*2-1)*tx,ny=(1-(y+.5f)/OH*2)*C.ty;wpn=C.p+(C.f+C.r*nx+C.u*ny)*200;wpp=wpn;}
  V3 d=wpp-Cp.p;float z=dot(d,Cp.f);if(z<.05f)continue;float px=(dot(d,Cp.r)/z/ptx*.5f+.5f)*OW,py=(.5f-dot(d,Cp.u)/z/Cp.ty*.5f)*OH;
  V3 d2=wpn-C.p;float z2=dot(d2,C.f);float qx=(dot(d2,C.r)/z2/tx*.5f+.5f)*OW,qy=(.5f-dot(d2,C.u)/z2/C.ty*.5f)*OH;
  float vx=(qx-px)*cam[10],vy=(qy-py)*cam[10];float l=sqrtf(vx*vx+vy*vy),mx=OH*.034f;if(l>mx){vx*=mx/l;vy*=mx/l;}vel[o*2]=vx;vel[o*2+1]=vy;}
 suongpass(img,dep,OW,OH,C,asp,sh);
 mblur(img,dep,vel,OW,OH);
 dof(img,dep,OW,OH,cam[8],cam[9]);
 softpass(img,dep,OW,OH,C,asp);
 bloom(img,OW,OH,E.bloom);
 #pragma omp parallel for
 for(int y=0;y<OH;y++)for(int x=0;x<OW;x++){size_t o=((size_t)y*OW+x)*3;float c[3]={img[o]*E.exposure,img[o+1]*E.exposure,img[o+2]*E.exposure};
  float dx=(x-OW*.5f)/OH,dy=(y-OH*.46f)/OH;float vg=1-E.vig*smooth(.18f,.72f,sqrtf(dx*dx*1.7f+dy*dy));for(int k=0;k<3;k++)c[k]*=vg;
  c[0]*=1+E.warm;c[2]*=1-E.warm;float g[3];if(E.agx>0)agx(c,g);{float mx=std::max({c[0],c[1],c[2],1e-5f});float tm=aces(mx)/mx;for(int k=0;k<3;k++)c[k]=mixf(aces(c[k]),c[k]*tm,.55f);if(E.agx>0)for(int k=0;k<3;k++)c[k]=mixf(c[k],g[k],E.agx);}
  float l=.2126f*c[0]+.7152f*c[1]+.0722f*c[2];for(int k=0;k<3;k++){float v=sat(l+(c[k]-l)*E.sat);v=v<=.0031308f?v*12.92f:1.055f*powf(v,1/2.4f)-.055f;
    v=sat(v+E.contrast*(v-.5f)*(1-fabsf(v*2-1))+E.lift*(1-v)*(1-v));float dn=(h31(x,y,k)-.5f)/255.f;out[o+k]=(uint8_t)(sat(v+dn)*255+.5f);}}
}
