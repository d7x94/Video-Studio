# Sinh luoi ban tay 3D (SDF hop mem + marching cubes). Dau but o goc toa do.
import json, sys, numpy as np
from skimage import measure
n=lambda v: np.array(v,float)/np.linalg.norm(v)
d=n((0.66,-0.55,0.51)); n1=n((0.62,0.78,0.02)); n1=n(n1-d*d.dot(n1)); n2=n(np.cross(d,n1))
P=lambda s,a=0,b=0: d*s+n1*a+n2*b
F={ # chuoi (diem, ban kinh) tu dau ngon ve goc
 "tro":  [(P(1.55,.14,.40),.27),(P(2.35,.62,.62),.34),(P(3.45,1.22,.42),.38),(P(4.85,1.05,0),.54)],
 "cai":  [(P(1.95,-.46,.34),.31),(P(2.75,-.95,.40),.40),(P(3.85,-1.22,.05),.47),(P(5.45,-.65,-.35),.74)],
 "giua": [(P(1.55,.02,-.42),.28),(P(2.35,.72,-.66),.35),(P(3.45,1.62,-.55),.39),(P(5.00,1.50,-.55),.53)],
 "ap":   [(P(2.75,.30,-1.15),.29),(P(3.15,1.20,-1.40),.35),(P(4.05,1.80,-1.30),.38),(P(5.35,1.45,-1.20),.50)],
 "ut":   [(P(3.55,.20,-1.60),.26),(P(3.90,.90,-1.95),.31),(P(4.60,1.40,-1.95),.34),(P(5.70,.95,-1.65),.46)],
}
W=P(7.15,.15,-.65); E=W+np.array((2.3,-3.1,.5)); E2=W+np.array((13.5,-18.4,2.7))
def cone(X,a,ra,b,rb):
    ab=b-a; t=np.clip(((X-a)@ab)/ab.dot(ab),0,1)
    return np.linalg.norm(X-(a+t[...,None]*ab),axis=-1)-(ra+(rb-ra)*t)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
step=.075
lo=np.array((-.2,-7.4,-2.7)); hi=np.array((8.4,1.2,4.9))
ax=[np.arange(lo[i],hi[i],step,dtype=np.float32) for i in range(3)]
X=np.stack(np.meshgrid(*ax,indexing="ij"),-1)
palm=cone(X,W,1.02,E,.98)
for k,c in F.items(): palm=smin(palm,cone(X,c[-1][0],c[-1][1],W,.92),.55)
palm=smin(palm,cone(X,F["cai"][-1][0],.62,F["tro"][-1][0],.34),.45)  # mang tay
total=None; fingers={}
for k,c in F.items():
    f=None
    for (a,ra),(b,rb) in zip(c,c[1:]):
        s=cone(X,a,ra,b,rb); f=s if f is None else smin(f,s,.10)
    total=f if total is None else smin(total,f,.07)
total=smin(total,palm,.30)
v,f,nor,_=measure.marching_cubes(total,0,spacing=(step,)*3)
v+=np.array([a[0] for a in ax])
skin=np.array((1.0,0.80,0.66)); warm=np.array((0.97,0.65,0.54))
col=np.tile(skin,(len(v),1))
def tint(c,r,color,amt):
    w=np.clip(1-np.linalg.norm(v-c,axis=1)/r,0,1)[:,None]*amt
    col[:]=col*(1-w)+color*w
for k,c in F.items():
    tint(c[0][0],.75,warm,.7)
    for p,r in c[1:]: tint(p+n2*r*.7,r*1.2,warm,.32)
nails=[]
for k in ("tro","cai"):
    (a,ra),(b,rb)=F[k][0],F[k][1]
    axis=n(a-b); out=n(n2+(-n1*.5 if k=="cai" else n1*.25)); out=n(out-axis*axis.dot(out))
    c=a-axis*.12+out*(ra*.90)
    nails.append({"c":c.tolist(),"axis":axis.tolist(),"out":out.tolist(),"r":ra})
json.dump({"v":np.round(v,3).ravel().tolist(),"f":f[:, ::-1].ravel().tolist(),"c":np.round(col,3).ravel().tolist(),
 "nails":nails,"d":d.tolist(),"W":W.tolist(),"E":E.tolist(),"E2":E2.tolist()},open(sys.argv[1],"w"),separators=(",",":"))
print(len(v),"dinh",len(f),"mat")
