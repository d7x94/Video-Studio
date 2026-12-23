// r.cpp: rasterizer deferred cho diorama: bong mem PCSS, AO nuong + 1 lan doi sang (BVH), SSAO, phan xa phang, motion blur, DOF, bloom, tonemap.
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdint>
#include <omp.h>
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
static std::vector<Mesh> M_(32768); static std::vector<Mat> MT_(1024); static std::vector<Tex> TX_(512);
EX void r_mesh(int id,int nv,int nt,const float*P,const float*N,const float*C,const float*UV,const int*T,const float*PP){
 Mesh&m=M_[id];m.nv=nv;m.nt=nt;m.P.assign(P,P+nv*3);m.N.assign(N,N+nv*3);if(C)m.C.assign(C,C+nv*4);else m.C.assign(nv*4,1);
 if(UV)m.UV.assign(UV,UV+nv*2);else m.UV.assign(nv*2,0);m.T.assign(T,T+nt*3);if(PP)m.PP.assign(PP,PP+nv*3);else m.PP.clear();m.B.clear();}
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
static void raster(std::vector<Pix>&G,int W,int H,const Cam&C,float asp,const float*items,int n,std::vector<Xf>&XF,bool mirror,float my){
 float tx=C.ty*asp;
 #pragma omp parallel
 { int nt=omp_get_num_threads(),id=omp_get_thread_num();
  // chia bang ngang xen ke 16 dong de can tai
  for(int k=0;k<n;k++){const float*it=items+k*NI;int fl=(int)it[2];if((fl&128)||(mirror&&(fl&32)))continue;Mesh&m=M_[(int)it[0]];Xf&x=XF[k];
   for(int t=0;t<m.nt;t++){CV v[3],o[4];int no=0;for(int j=0;j<3;j++){int q=m.T[t*3+j];V3 p=x.w[q];if(mirror)p.y=2*my-p.y;V3 d=p-C.p;v[j]={dot(d,C.r),dot(d,C.u),dot(d,C.f),j==1?1.f:0.f,j==2?1.f:0.f};}
    const float nz=.05f;if(v[0].z<nz&&v[1].z<nz&&v[2].z<nz)continue;
    // loai nhanh ngoai khung
    {int a=0,b=0,c=0,d=0;for(int j=0;j<3;j++){float zz=std::max(v[j].z,nz);a+=v[j].x>zz*tx;b+=v[j].x<-zz*tx;c+=v[j].y>zz*C.ty;d+=v[j].y<-zz*C.ty;}if((a==3||b==3||c==3||d==3)&&v[0].z>nz&&v[1].z>nz&&v[2].z>nz)continue;}
    for(int j=0;j<3;j++){CV A=v[j],B=v[(j+1)%3];bool ia=A.z>=nz,ib=B.z>=nz;if(ia)o[no++]=A;if(ia!=ib){float s=(nz-A.z)/(B.z-A.z);o[no++]={A.x+(B.x-A.x)*s,A.y+(B.y-A.y)*s,nz,A.b1+(B.b1-A.b1)*s,A.b2+(B.b2-A.b2)*s};}}
    for(int f=1;f+1<no;f++){CV tv[3]={o[0],o[f],o[f+1]};float sx[3],sy[3],iz[3];for(int j=0;j<3;j++){iz[j]=1/tv[j].z;sx[j]=(tv[j].x*iz[j]/tx*.5f+.5f)*W;sy[j]=(.5f-tv[j].y*iz[j]/C.ty*.5f)*H;}
     float area=(sx[1]-sx[0])*(sy[2]-sy[0])-(sx[2]-sx[0])*(sy[1]-sy[0]);if(fabsf(area)<1e-9f)continue;
     int x0=std::max(0,(int)floorf(std::min({sx[0],sx[1],sx[2]}))),x1=std::min(W-1,(int)ceilf(std::max({sx[0],sx[1],sx[2]})));
     int y0=std::max(0,(int)floorf(std::min({sy[0],sy[1],sy[2]}))),y1=std::min(H-1,(int)ceilf(std::max({sy[0],sy[1],sy[2]})));
     if(x0>x1||y0>y1)continue;float ia=1/area;
     for(int y=y0;y<=y1;y++){if(((y>>4)%nt)!=id){y|=15;continue;}float py=y+.5f;
      float A0=-(sy[2]-sy[1])*ia,A1=-(sy[0]-sy[2])*ia,A2=-(sy[1]-sy[0])*ia;
      float px0=x0+.5f;float e0=((sx[2]-sx[1])*(py-sy[1])-(sy[2]-sy[1])*(px0-sx[1]))*ia,e1=((sx[0]-sx[2])*(py-sy[2])-(sy[0]-sy[2])*(px0-sx[2]))*ia,e2=((sx[1]-sx[0])*(py-sy[0])-(sy[1]-sy[0])*(px0-sx[0]))*ia;
      Pix*row=&G[(size_t)y*W];
      for(int xx=x0;xx<=x1;xx++,e0+=A0,e1+=A1,e2+=A2){if(e0<-1e-5f||e1<-1e-5f||e2<-1e-5f)continue;float izp=e0*iz[0]+e1*iz[1]+e2*iz[2];float z=1/izp;Pix&P=row[xx];if(z>=P.z)continue;
       float w0=e0*iz[0]*z,w1=e1*iz[1]*z,w2=e2*iz[2]*z;P.z=z;P.it=k;P.tri=t;P.b1=w0*tv[0].b1+w1*tv[1].b1+w2*tv[2].b1;P.b2=w0*tv[0].b2+w1*tv[1].b2+w2*tv[2].b2;}}}
   }}
 }}
// ---------- bong do ----------
struct Sh{int S;V3 c,r,u,f;float rad;std::vector<float> d;};
static void shadowmap(Sh&s,const float*items,int n,std::vector<Xf>&XF){int S=s.S;s.d.assign((size_t)S*S,1e9f);float k=S/(2*s.rad);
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
 float lit=0;const int N=28;for(int i=0;i<N;i++){float ox=PD[i][0],oy=PD[i][1];float fx=x+(ox*cr-oy*sr)*pen-.5f,fy=y+(ox*sr+oy*cr)*pen-.5f;fx=clampf(fx,0,S-2);fy=clampf(fy,0,S-2);int ix=(int)fx,iy=(int)fy;float a=fx-ix,b=fy-iy;const float*q=&s.d[(size_t)iy*S+ix];
   float zz=z-pen/k*.25f;lit+=mixf(mixf(q[0]>zz,q[1]>zz,a),mixf(q[S]>zz,q[S+1]>zz,a),b);}
 return lit/N;}

// ---------- tham so moi truong ----------
struct Env{V3 sun,sunc,skyc,gndc,filld,fillc,fogc;float fog,soft,exposure,sat,vig,bloom,warm;int np;V3 pp[20],pc[20];float pr[20];int no;V3 op[160];float orad[160];V3 skyt,skyh;float clouds,water_y,ript;int refl;float contrast,lift;};
static Env E;
EX void r_env(const float*f,const float*pts,int np,const float*occ,int no){int i=0;auto g=[&](){V3 v=v3(f[i],f[i+1],f[i+2]);i+=3;return v;};
 E.sun=norm(g());E.sunc=g();E.skyc=g();E.gndc=g();E.filld=norm(g());E.fillc=g();E.fogc=g();E.fog=f[i++];E.soft=f[i++];E.exposure=f[i++];E.sat=f[i++];E.vig=f[i++];E.bloom=f[i++];E.warm=f[i++];E.skyt=g();E.skyh=g();E.clouds=f[i++];E.water_y=f[i++];E.ript=f[i++];E.refl=(int)f[i++];E.contrast=f[i++];E.lift=f[i++];
 E.np=np>20?20:np;for(int k=0;k<E.np;k++){E.pp[k]=v3(pts[k*7],pts[k*7+1],pts[k*7+2]);E.pc[k]=v3(pts[k*7+3],pts[k*7+4],pts[k*7+5]);E.pr[k]=pts[k*7+6];}
 E.no=no>160?160:no;for(int k=0;k<E.no;k++){E.op[k]=v3(occ[k*4],occ[k*4+1],occ[k*4+2]);E.orad[k]=occ[k*4+3];}}
static inline V3 skycol(V3 d){float t=sat(d.y*1.6f);V3 c=mix3(E.skyh,E.skyt,powf(t,.6f));if(E.clouds>0&&d.y>0){V3 q=v3(d.x/(d.y+.25f)*1.3f,0,d.z/(d.y+.25f)*1.3f);float n=fbm(q+v3(0,fbm(q*2.f,3,0)*.8f,0),5,.01f);float m=smooth(.52f,.78f,n)*E.clouds*smooth(0.f,.18f,d.y);c=mix3(c,v3(1.05f,1.0f,.95f),m);}
 float s=std::max(0.f,dot(d,E.sun));c=c+E.sunc*(powf(s,220.f)*.5f+powf(s,8.f)*.05f);return c;}

// ---------- vat lieu ----------
struct Surf{V3 alb;V3 n;float rough,spec,wrap,emis,ao;float trans;};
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
  float low=smooth(1.6f,0.f,wp.y);s.alb=s.alb*(1-.22f*low*fbm(q*2.f,4,f*2));float crack=fabsf(fbm(q*1.3f+v3(7,7,7),5,f*1.3f)-.5f);s.alb=s.alb*(1-.16f*(1-smooth(.001f,.006f+f*.02f,crack))*smooth(.55f,.65f,a));s.n=bumpn(s.n,op,sc*3.5f,m.bump,4,fp);}break;
 case 4:{ // gom trang men
  float a=fbm(q*2.f,4,f*2),b=fbm(v3(q.x*5,q.y*.8f,q.z*5),4,f*5);float drip=smooth(.42f,.62f,b+(op.y*sc*.25f-.2f));s.alb=mix3(m.col2,m.col,drip)*(.85f+.3f*a);float sp=vnoise(q*28.f);s.alb=s.alb*(1-.4f*smooth(.8f,.9f,sp)*sat(1-f*40));s.n=bumpn(s.n,op,sc*4,m.bump,3,fp);s.rough=m.rough+(a-.5f)*.15f;}break;
 case 5:{ // kim loai thiec
  float a=fbm(v3(q.x*2,q.y*30,q.z*2),3,f*20),b=fbm(q*3.f,4,f*3);s.alb=mix3(m.col2,m.col,sat((b-.45f)*2.5f+.6f))*(.85f+.3f*a);s.n=bumpn(s.n,op,sc*3,m.bump,3,fp);s.rough=sat(m.rough+(b-.5f)*.4f);}break;
 case 6:{ // anh UV (bien, nhan, to lich)
  V3 c=m.tex>=0?texs(TX_[m.tex],u,v):m.col;float a=fbm(v3(u*40,v*40,seed),3,fp*40);s.alb=c*m.col*(.92f+.16f*a);s.n=bumpn(s.n,op,30,m.bump,2,fp);if(m.wrap>0)s.trans=m.wrap;}break;
 case 7:{ // hat gao
  float a=h31((int)(seed*97),(int)(seed*31),1);float b=fbm(q*2.f,2,f*2);s.alb=mix3(m.col2,m.col,sat(a*.8f+b*.5f));s.trans=.25f;}break;
 case 8:{ // vo mot
  float r=fbm(v3(q.x*9,q.y*9,q.z*2),3,f*9);float a=fbm(q*2.f,3,f*2);s.alb=mix3(m.col2,m.col,sat((a-.5f)*2+.6f));float grv=fbm(v3(q.x*40,q.y*40,q.z*40),2,fp*40);float k=sat(1-fp*40);s.alb=s.alb*(1-.3f*smooth(.55f,.75f,grv)*k);s.n=bumpn(s.n,op,sc*6,m.bump,3,fp);s.rough=m.rough+(r-.5f)*.2f;}break;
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
 default: s.alb=m.col;
 }}

// ---------- to bong ----------
static std::vector<float> HDR,DEP,VEL,AOB,REFL;
static void shade(const std::vector<Pix>&G,int W,int H,const Cam&C,float asp,const float*items,std::vector<Xf>&XF,const Sh&sh,std::vector<float>&out,const std::vector<float>*ao,const std::vector<float>*refl,int rw,int rh,bool mirror){
 float tx=C.ty*asp;float pixa=2*C.ty/H;
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){const Pix&P=G[(size_t)y*W+x];float*o=&out[((size_t)y*W+x)*3];
  float nx=((x+.5f)/W*2-1)*tx,ny=(1-(y+.5f)/H*2)*C.ty;V3 rd=norm(C.f+C.r*nx+C.u*ny);
  if(P.it<0){V3 d=rd;V3 c=skycol(d);if(E.fog>0)c=mix3(c,E.fogc,sat(1-d.y*3)*.5f);o[0]=c.x;o[1]=c.y;o[2]=c.z;continue;}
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
  Surf s;s.n=n;s.ao=vc[3];material(mt,ops,wp,u,v,seed,fp,s);n=s.n;
  s.alb=s.alb*v3(vc[0],vc[1],vc[2]);
  if(mt.type==12){V3 c=s.alb*(1+s.emis);o[0]=c.x;o[1]=c.y;o[2]=c.z;continue;}
  float AO=s.ao;float cont=1;
  if(ao&&!mirror){AO*=(*ao)[(size_t)(y/2)*(W/2)+std::min(x/2,W/2-1)];}
  // che khuat tu qua cau (nhan vat) - khong tu che minh
  for(int k=0;k<E.no;k++){V3 d=E.op[k]-wp;float l2=dot(d,d),r=E.orad[k];if(l2>r*r*16||!(fl&16))continue;float l=sqrtf(l2)+1e-5f;float nl=sat(dot(gn,d)/l*.75f+.25f);float occ=nl*std::min(1.f,r*r/l2);cont*=1-.85f*occ*smooth(4.f,2.f,l/r);}
  float rot=h31(x,y,11)*6.2832f;float vis=1;float ndl=dot(n,E.sun);float ndlw=sat((ndl+s.wrap)/(1+s.wrap));
  if(ndlw>0&&!(fl&4))vis=shadow(sh,wp,gn,E.soft,rot);
  float gndl=dot(gn,E.sun);if(!(s.wrap>0.01f)&&s.trans<=0)vis*=smooth(-.08f,.06f,gndl);
  V3 amb=mix3(E.gndc,E.skyc,n.y*.5f+.5f);
  V3 bounce=v3(0,0,0);if(!m.B.empty()){bounce=v3(m.B[i0*3]*b0+m.B[i1*3]*b1+m.B[i2*3]*b2,m.B[i0*3+1]*b0+m.B[i1*3+1]*b1+m.B[i2*3+1]*b2,m.B[i0*3+2]*b0+m.B[i1*3+2]*b1+m.B[i2*3+2]*b2)*1.15f;}
  float ao2=AO*cont;
  V3 col=s.alb*(E.sunc*(ndlw*vis*mixf(1.f,cont,.5f)) + amb*ao2 + bounce*mixf(1.f,cont*AO,.5f) + E.fillc*(sat(dot(n,E.filld)*.7f+.3f)*ao2));
  if(s.trans>0){float bl=sat(-dot(n,E.sun)*.6f+.4f);col=col+s.alb*E.sunc*(s.trans*bl*vis*(.35f+.65f*powf(sat(-dot(Vd,E.sun)),3.f)));}
  for(int k=0;k<E.np;k++){V3 L=E.pp[k]-wp;float l2=dot(L,L);float l=sqrtf(l2);L=L*(1/(l+1e-6f));float at=1/(1+l2/(E.pr[k]*E.pr[k]));col=col+s.alb*E.pc[k]*(sat((dot(n,L)+.2f)/1.2f)*at*mixf(1,ao2,.6f));}
  // bong loang
  if(s.spec>0){V3 h=norm(E.sun+Vd);float nh=sat(dot(n,h));float a=std::max(.03f,s.rough*s.rough);float a2=a*a;float d=a2/(3.14159f*powf(nh*nh*(a2-1)+1,2)+1e-7f);float fr=.04f+.96f*powf(1-sat(dot(Vd,h)),5);col=col+E.sunc*(std::min(d*fr*.8f,6.f)*s.spec*vis*sat(ndl*4));
   V3 R=n*(2*dot(n,Vd))-Vd;float fz=.04f+.96f*powf(1-sat(dot(n,Vd)),5);V3 env=mix3(E.gndc,E.skyc,smooth(-.3f,.5f,R.y))*1.6f;float win=sat((dot(R,E.filld)-(1-.22f*(s.rough+.3f)))*9);env=env+(E.fillc*1.5f+E.sunc*.35f)*(win*(1-s.rough));env=env+E.sunc*(powf(sat(dot(R,E.sun)),14.f/(s.rough*s.rough+.05f))*.2f);
   float ff=fz*s.spec*(1-s.rough*.7f);if(mt.type==5){col=col*.25f+env*s.alb*(.9f*AO)+E.sunc*s.alb*(std::min(d*.25f,5.f)*vis);}else col=col+env*(ff*AO*cont);}
  // vien sang nguoc nhe
  float rim=powf(1-sat(dot(n,Vd)),3.f);col=col+E.fillc*(rim*.35f*ao2*sat(dot(n,E.filld)*.5f+.6f))*(s.alb*1.5f+v3(.05f,.05f,.05f));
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
 }}

// ---------- SSAO nua phan giai ----------
static void ssao(const std::vector<Pix>&G,int W,int H,const Cam&C,float asp,std::vector<float>&ao,float rad){int w=W/2,h=H/2;std::vector<float>z(w*(size_t)h),a(w*(size_t)h);float tx=C.ty*asp;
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
 std::vector<Pix>G((size_t)W*H,Pix{1e9f,-1,0,0,0});raster(G,W,H,C,asp,items,n,XF,false,0);
 std::vector<float>ao;ssao(G,W,H,C,asp,ao,.16f);
 std::vector<float>refl;int rw=OW/2,rh=OH/2;
 if(E.refl){std::vector<Pix>GR((size_t)rw*rh,Pix{1e9f,-1,0,0,0});
   // anh guong: lat hinh hoc qua mat nuoc
   raster(GR,rw,rh,C,asp,items,n,XF,true,E.water_y);std::vector<Xf>XM=XF;for(int k=0;k<n;k++){for(auto&p:XM[k].w)p.y=2*E.water_y-p.y;for(auto&q:XM[k].n)q.y=-q.y;}refl.assign((size_t)rw*rh*3,0);
   // to bong voi hinh hoc goc (bong do, anh sang dung), tia nhin lay tu camera guong
   shade(GR,rw,rh,C,asp,items,XF,sh,refl,nullptr,nullptr,0,0,true);}
 std::vector<float>hdr((size_t)W*H*3);shade(G,W,H,C,asp,items,XF,sh,hdr,&ao,E.refl?&refl:nullptr,rw,rh,false);
 // thu nho ve phan giai xuat (loc hop co trong so), kem do sau va van toc
 std::vector<float>img((size_t)OW*OH*3),dep((size_t)OW*OH),vel((size_t)OW*OH*2,0);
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
 mblur(img,dep,vel,OW,OH);
 dof(img,dep,OW,OH,cam[8],cam[9]);
 softpass(img,dep,OW,OH,C,asp);
 bloom(img,OW,OH,E.bloom);
 #pragma omp parallel for
 for(int y=0;y<OH;y++)for(int x=0;x<OW;x++){size_t o=((size_t)y*OW+x)*3;float c[3]={img[o]*E.exposure,img[o+1]*E.exposure,img[o+2]*E.exposure};
  float dx=(x-OW*.5f)/OH,dy=(y-OH*.46f)/OH;float vg=1-E.vig*smooth(.18f,.72f,sqrtf(dx*dx*1.7f+dy*dy));for(int k=0;k<3;k++)c[k]*=vg;
  c[0]*=1+E.warm;c[2]*=1-E.warm;{float mx=std::max({c[0],c[1],c[2],1e-5f});float tm=aces(mx)/mx;for(int k=0;k<3;k++)c[k]=mixf(aces(c[k]),c[k]*tm,.55f);}
  float l=.2126f*c[0]+.7152f*c[1]+.0722f*c[2];for(int k=0;k<3;k++){float v=sat(l+(c[k]-l)*E.sat);v=v<=.0031308f?v*12.92f:1.055f*powf(v,1/2.4f)-.055f;
    v=sat(v+E.contrast*(v-.5f)*(1-fabsf(v*2-1))+E.lift*(1-v)*(1-v));float dn=(h31(x,y,k)-.5f)/255.f;out[o+k]=(uint8_t)(sat(v+dn)*255+.5f);}}
}
