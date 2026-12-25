// gl.js - nen ve bang shader (WebGL phan mem): troi may, mat nuoc, mat dat phoi canh, bien may, hanh tinh, bo loc net co. Cung he may quay voi e.js.
const GLC = document.createElement('canvas'); GLC.width = 540; GLC.height = 960;
const GG = GLC.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: true, antialias: false });
if (!GG) throw new Error('khong co WebGL2');
const _prog = {}, _tex = {};
const GLSL0 = `#version 300 es
precision highp float; out vec4 O; uniform float T; uniform vec2 uR; uniform vec2 uO; uniform float uK;
// toa do diem anh theo khung 1080x1920, goc tren trai
vec2 PX(){ return vec2(gl_FragCoord.x, uR.y-gl_FragCoord.y)/uK+uO; }
float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
vec2 h2(vec2 p){ vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); a+=dot(a,a.yzx+33.33); return fract((a.xx+a.yz)*a.zy); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
const mat2 M2=mat2(.8,.6,-.6,.8);
float fb(vec2 p,int n){ float a=.5,s=0.,w=0.; for(int i=0;i<n;i++){ s+=a*n2(p); w+=a; p=M2*p*2.03+13.7; a*=.5; } return s/w; }
// fbm bot nhieu theo co diem anh px (don vi cua p)
float fbL(vec2 p,int n,float px){ float a=.5,s=0.,w=0.; for(int i=0;i<n;i++){ float k=1.-smoothstep(.25,.7,px); s+=a*mix(.5,n2(p),k); w+=a; p=M2*p*2.03+13.7; px*=2.03; a*=.5; } return s/w; }
float sat(float x){ return clamp(x,0.,1.); }
`;
function _bd(id, frag) { if (_prog[id]) return _prog[id]; const S = (t, s) => { const x = GG.createShader(t); GG.shaderSource(x, s); GG.compileShader(x); if (!GG.getShaderParameter(x, GG.COMPILE_STATUS)) throw new Error('shader ' + id + ': ' + GG.getShaderInfoLog(x)); return x; };
  const P = GG.createProgram(); GG.attachShader(P, S(GG.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); GG.attachShader(P, S(GG.FRAGMENT_SHADER, GLSL0 + frag)); GG.bindAttribLocation(P, 0, 'p'); GG.linkProgram(P); if (!GG.getProgramParameter(P, GG.LINK_STATUS)) throw new Error(GG.getProgramInfoLog(P)); return _prog[id] = { P, u: {} }; }
GG.bindBuffer(GG.ARRAY_BUFFER, GG.createBuffer()); GG.bufferData(GG.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), GG.STATIC_DRAW); GG.enableVertexAttribArray(0); GG.vertexAttribPointer(0, 2, GG.FLOAT, false, 0, 0);
const c3 = h => rgb(h).map(v => v / 255);
// chay shader len vung (x,y,w,h) cua khung 1080x1920 voi ti le K, tra ve canvas dung chung
function shade(id, frag, x, y, w, h, K, U, tex) {
  const cw = Math.max(2, Math.round(w * K)), ch = Math.max(2, Math.round(h * K)); if (GLC.width !== cw || GLC.height !== ch) { GLC.width = cw; GLC.height = ch; }
  const p = _bd(id, frag); GG.viewport(0, 0, cw, ch); GG.useProgram(p.P); GG.clearColor(0, 0, 0, 0); GG.clear(GG.COLOR_BUFFER_BIT);
  const A = Object.assign({ uR: [cw, ch], uO: [x, y], uK: K }, U);
  for (const k in A) { const loc = k in p.u ? p.u[k] : (p.u[k] = GG.getUniformLocation(p.P, k)); if (loc == null) continue; let v = A[k]; if (typeof v === 'string') v = c3(v); if (typeof v === 'number') GG.uniform1f(loc, v); else if (v.length === 2) GG.uniform2f(loc, ...v); else if (v.length === 3) GG.uniform3f(loc, ...v); else GG.uniform4f(loc, ...v); }
  if (tex) { let i = 0; for (const k in tex) { GG.activeTexture(GG.TEXTURE0 + i); const o = _tex[k + i] || (_tex[k + i] = GG.createTexture()); GG.bindTexture(GG.TEXTURE_2D, o); GG.pixelStorei(GG.UNPACK_FLIP_Y_WEBGL, false); GG.pixelStorei(GG.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); GG.texImage2D(GG.TEXTURE_2D, 0, GG.RGBA, GG.RGBA, GG.UNSIGNED_BYTE, tex[k]); for (const [a, b] of [[GG.TEXTURE_MIN_FILTER, GG.LINEAR], [GG.TEXTURE_MAG_FILTER, GG.LINEAR], [GG.TEXTURE_WRAP_S, GG.CLAMP_TO_EDGE], [GG.TEXTURE_WRAP_T, GG.CLAMP_TO_EDGE]]) GG.texParameteri(GG.TEXTURE_2D, a, b); const loc = GG.getUniformLocation(p.P, k); if (loc) GG.uniform1i(loc, i); i++; } }
  GG.drawArrays(GG.TRIANGLES, 0, 3); return GLC;
}
function shVe(g, id, frag, x, y, w, h, K, U, tex) { if (w < 2 || h < 2) return; const c = shade(id, frag, x, y, w, h, K, U, tex); g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, w, h); g.restore(); }

// ---------- troi va may tich (nuong 1 lan moi id, 2 lop troi rieng) ----------
const BIL = `float wo(vec2 p){ vec2 i=floor(p),f=fract(p); float m=1.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y); vec2 r=o+h2(i+o)*.8+.1-f; m=min(m,dot(r,r)); } return 1.-sqrt(m); }
float bi(vec2 p,int n){ float a=.55,s=0.,w=0.; for(int i=0;i<n;i++){ s+=a*wo(p); w+=a; p=M2*p*2.13+5.3; a*=.47; } return s/w; }`;
const F_TROI = BIL + `uniform vec3 c0,c1,c2,mS,mT,sC; uniform vec4 sun; uniform vec4 cl; uniform float uHY,uTi,uCi,uM,uLo,uSt;
float sta(vec2 p,float g,float th){ vec2 i=floor(p/g),f=fract(p/g); float k=h1(i+3.1); if(k<th) return 0.; vec2 c=.2+.6*h2(i+7.); float l=length(f-c)*g,m=(k-th)/(1.-th),rr=.8+m*m*2.2; return exp(-l*l/(rr*rr))*(.5+.5*m)+m*m*.22*exp(-l/(rr*3.)); }
// mot cum may: tam b, ban rong a, cao h; day phang
float cum(vec2 p,vec2 b,float a,float h,float sd){ vec2 q=(p-b)/vec2(a,h); float up=-q.y; float w=fb(vec2(q.x*1.7+sd*7.,sd),3); float top=(1.-q.x*q.x)*(.35+1.15*w); float d=up<0.? .16*(1.-q.x*q.x)+up*2.6: .16*(1.-q.x*q.x)+(top-up)*.85*smoothstep(0.,.25,up)+(top)*.0; d=min(d,(1.-abs(q.x))*1.5); float n1=wo(p/(h*.95)+sd*13.), n=bi(p/(h*.42)+sd*13.,4); float k=.55+.45*smoothstep(-.1,.45,up); return d+((n1-.62)*1.05+(n-.62)*.75)*k; }
float gom(vec2 p,out float yb){ float m=-9.; yb=0.; for(int i=0;i<7;i++){ float f=float(i)+uLo*19.+uTi*7.; float r1=h1(vec2(f,3.)),r2=h1(vec2(f,9.)),r3=h1(vec2(f,17.)); float dp=float(i)/6.; float y=uHY*(cl.z-dp*cl.w-.05*r2); float s=cl.y*(.45+.75*dp)*(.75+.5*r3); vec2 b=vec2(mod((float(i)*.382+r1*.22)*1.0,1.)*1700.-160.,y); if(r2<cl.x) continue; float d=cum(p,b,s*(1.1+.8*r1),s*.62,f); if(d>m){m=d;yb=(y-p.y)/(s*.62);} } return m; }
void main(){ vec2 p=PX(); vec4 o=vec4(0.); float ds=length((p-sun.xy)*vec2(1.,1.1)); float v=sat(p.y/uHY); vec3 c=mix(c0,c1,smoothstep(0.,.62,v)); c=mix(c,c2,smoothstep(.45,1.0,v));
 if(uM<.5){ c+=sC*(exp(-ds/sun.z)*.55+exp(-ds/(sun.z*3.5))*.28)*sun.w; float ci=fb(vec2(p.x*.0012+p.y*.0012,p.y*.0072)+uTi,6); ci=smoothstep(.50,.82,ci)*uCi*(1.-smoothstep(.45,.95,v)); c=mix(c,mix(mS,vec3(1.),.35),ci*.5); 
  // dai may mong sat chan troi
  float st=fb(vec2(p.x*.0022,p.y*.021)+uTi*3.,5); st=smoothstep(.52,.72,st)*smoothstep(.55,.85,v)*uCi; c=mix(c,mix(mT,mS,.55),st*.38); if(uSt>0.) c+=vec3(.92,.94,1.)*uSt*(sta(p,26.,.90)*.6+sta(p+91.,58.,.80)+sta(p+313.,150.,.55)*1.1)*(1.-smoothstep(.45,.95,v)); o=vec4(c,1.); }
 float yb; float d=gom(p,yb); float a=smoothstep(.0,.05,d); if(a>.002){ vec2 L=normalize(sun.xy-p+.01); float y2; float d2=gom(p+L*cl.y*.085,y2); float d3=gom(p+L*cl.y*.20,y2); float li=.50+(d-d2)*2.4+(d-d3)*.9; li+=.28*(sat(yb*.9)-.35); li=smoothstep(.10,.95,li); li=mix(li,floor(li*4.+.5)/4.,.45); vec3 m=mix(mT,mS,li); m=mix(m,c2,.40*(1.-smoothstep(-.1,.5,yb))); m=mix(m,mS*1.03,(1.-smoothstep(0.,.13,d))*.45); m+=sC*exp(-ds/(sun.z*1.9))*sun.w*.32; m=mix(m,mix(c,c2,.3),uM<.5?.30:.04); o=vec4(mix(o.rgb,m,a),max(o.a,a)); }
 if(uM<=.5) o.rgb+=(h1(gl_FragCoord.xy)-.5)*.008; O=o; }`;
const _tm = new Map();
// o: {id, c:[tren,giua,chan troi], hy, sun:[x,y,r,manh], sc, may:[thua 0..1, co, day 0..1, trai cao], mS, mT, ti, ci, gio, dx, gan:false}
function troiMay(g, t, o) { const hy = o.hy || H, hB = o.hB || 900, UP = 420, id = o.id || JSON.stringify([o.c, o.may, o.ti, o.mS, o.mT, o.sun && [o.sun[0], Math.round((o.hy0 || hy) - o.sun[1]), o.sun[2], o.sun[3]], o.sao, o.sc, o.ci, o.gan, o.hB]); let L = _tm.get(id);
  if (!L) { const U = { T: 0, c0: o.c[0], c1: o.c[1], c2: o.c[2], mS: o.mS || '#fffaf0', mT: o.mT || '#9fb0d8', sC: o.sc || '#ffd9a0', sun: [(o.sun ? o.sun[0] : 800) + 150, hB - ((o.hy0 || hy) - (o.sun ? o.sun[1] : 300)), o.sun ? o.sun[2] : 220, o.sun ? o.sun[3] : .7], uHY: hB, uTi: o.ti || 0, uCi: o.ci ?? .7, uSt: o.sao || 0 }; const m = o.may || [.25, 360, .93, .62]; L = [];
    for (const lop of [0, 1]) { const c = cv(1380 * .8, (hB + UP) * .8); if (lop === 0 || o.gan !== false) { const s = shade('troi', F_TROI, 0, -UP, 1380, hB + UP, .8, Object.assign({}, U, { uM: lop, uLo: lop, cl: lop ? [Math.min(.98, m[0] + .30), m[1] * 1.5, m[2] - .30, m[3] * .72] : m })); c.getContext('2d').drawImage(s, 0, 0); } L.push(netCo(c, 2)); }
    _tm.set(id, L); }
  g.save(); g.imageSmoothingQuality = 'high'; const v = o.gio ?? 5, dx = clamp(-150 - (o.dx || 0) * .06, -290, -10); const yy = hy - hB - UP + 2; if (yy > 0) { g.fillStyle = o.c[0]; g.fillRect(0, 0, W, yy + 2); } g.drawImage(L[0], dx, yy, 1380, hB + UP); if (o.gan !== false) { const x = clamp(-150 - (o.dx || 0) * .12 - (60 - Math.abs(60 - t % 120)) * v + 20 * v, -290, -5); g.drawImage(L[1], x, yy, 1380, hB + UP); } g.restore(); }

// ---------- mat phang phoi canh dung chung ----------
const PLANE = `uniform float uH,uHY,uZ,uX,uZ0; // uH: do cao mat may so voi mat phang
vec3 PL(vec2 p){ float s=max(1e-4,(p.y-uHY)/uH); float d=uZ*1000./s; return vec3(uX+(p.x-540.)/s, d-1000.+uZ0, s); }
vec2 FW(float s){ float d=uZ*1000./s; return vec2(1./(s*uK), d/(s*uH*uK)); }`;
const plU = (C, y) => ({ uZ0: C.cz || 0, uH: y - C.eye, uHY: C.HY, uZ: C.z, uX: C.x });

// ---------- mat nuoc ----------
const F_NUOC = PLANE + `uniform vec3 cS,cN,cK,cSun; uniform vec4 w; uniform vec2 sun; uniform float uL,uRf,uFo,uDir,uFog,uSp,uBand; uniform vec3 cF; uniform sampler2D ref;
float hW(vec2 p,float t,vec2 fw){ vec2 q=p; float s=0.; float c=cos(uDir),n=sin(uDir); vec2 r=vec2(c*q.x+n*q.y,-n*q.x+c*q.y);
  float wa=fb(r*.35+t*.05,3)-.5; r+=wa*1.5; float f=max(fw.x,fw.y);
  s+=.42*sin(r.y*1.7+t*1.05+wa*3.)*(1.-smoothstep(.5,2.2,f*1.7)); s+=.24*sin(r.y*3.1+r.x*.9-t*1.5+wa*5.)*(1.-smoothstep(.5,2.2,f*3.1));
  s+=.9*(fbL(vec2(r.x*.9,r.y*2.)+vec2(t*.10,-t*.32),4,f*2.)-.5); s+=.55*(fbL(vec2(r.x*2.3,r.y*5.)-vec2(t*.22,t*.45),3,f*5.)-.5); return s; }
void main(){ vec2 p=PX(); p.y=max(p.y,uHY+.7); vec3 P=PL(p); vec2 fw=FW(P.z)/w.y; vec2 q=P.xy/w.y; float t=T*w.z; float e=.05+max(fw.x,fw.y)*.4;
 float h0=hW(q,t,fw), hx=hW(q+vec2(e,0),t,fw), hy=hW(q+vec2(0,e),t,fw); vec2 n=vec2(h0-hx,h0-hy)/e*w.x; 
 float dist=1.-exp(-(p.y-uHY)/uFog); 
 // phan chieu
 vec2 rp=vec2(p.x+n.x*uRf*(.25+dist), 2.*uL-p.y-abs(n.y)*uRf*.9*(.2+dist)+n.y*uRf*.5); rp.y=clamp(min(rp.y,uL-9.),2.,1918.); rp.x=1079.-abs(1079.-abs(rp.x)); vec3 rf=texture(ref,rp/vec2(1080.,1920.)).rgb;
 float fr=mix(.92,w.w,smoothstep(0.,1.,dist)); fr*=sat(1.-n.y*.30); 
 vec3 bd=mix(cS,cN,smoothstep(.0,.95,dist)); float hh=h0*.5+.5; hh=mix(hh,floor(hh*5.)/5.+.1,uBand); bd=mix(bd*.80,mix(bd,cK,.62),smoothstep(.15,.95,hh)); 
 vec3 c=mix(bd,rf,sat(fr)); c=mix(c,c*.80,sat(-n.y*.55)*(1.-fr*.5)); c+=cK*.16*sat(n.y*.8);
 // vet nang lap lanh
 float col=exp(-pow(abs(p.x-sun.x)/(sun.y*(.55+1.6*dist)),1.6)); float g=fbL(vec2(q.x*3.,q.y*6.5)+vec2(t*.7,-t*.9),3,max(fw.x*3.,fw.y*3.)); float gl=smoothstep(.62,.72,g+n.y*.10)*col*mix(1.,.42,smoothstep(.45,1.,dist)); c+=cSun*(gl*uSp+col*.20*uSp*(1.-dist*.6));
 // bot dau song
 float cr=h0+.35*(fbL(q*7.+t*.3,3,fw.x*7.)-.5); float fo=smoothstep(.62,.80,cr)*uFo; fo*=smoothstep(.30,.62,fbL(q*vec2(9.,15.)+t*.2,3,fw.x*9.)); c=mix(c,cF,sat(fo));
 float hz=1.-smoothstep(0.,1.,dist*2.2); c=mix(c,rf,hz*.35); O=vec4(c,1.); }`;
let _ref; // ban chup phan tren mat nuoc de phan chieu
function chupRef(g) { if (!_ref) _ref = cv(270, 480); const x = _ref.getContext('2d'); x.drawImage(g.canvas, 0, 0, 270, 480); return _ref; }
// o: {y: cao do mat nuoc, line: do cao man hinh cua mep nuoc xa, y0, y1, xa, gan, dinh, bot, nang, amp, sc, v, ref0, sunX, sunW, sp, fo, dir, K}
function matNuoc(g, C, t, o) { const y = o.y || 0, top = Math.max(C.HY + 1, o.y0 ?? C.HY + 1, 0), bot = o.y1 ?? H; if (top >= bot) return; const ref = chupRef(g);
  shVe(g, 'nuoc', F_NUOC, 0, Math.floor(top), W, Math.ceil(bot - top), o.K || .62, Object.assign(plU(C, y), { T: t, cS: o.xa || '#8fb8c4', cN: o.gan || '#2f6a78', cK: o.dinh || '#cfeee6', cSun: o.nang || '#fff0c0', cF: o.bot || '#ffffff', w: [o.amp ?? .5, o.sc ?? 170, o.v ?? 1, o.ref ?? .32], sun: [o.sunX ?? -2000, o.sunW ?? 130], uL: o.line ?? top, uRf: o.rf ?? 46, uFo: o.fo ?? 0, uDir: o.dir ?? .25, uFog: o.fog ?? 420, uSp: o.sp ?? .8, uBand: o.band ?? .35 }), { ref }); }

// ---------- mat dat ----------
const F_DAT = PLANE + `uniform vec3 a,b,d; uniform float kind,uSd,uWet,uHz,uSc; uniform vec3 cH; uniform sampler2D ref; uniform float uL;
vec3 vor(vec2 p){ vec2 i=floor(p),f=fract(p); float m=9.; vec2 mr,mg; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y); vec2 r=o+h2(i+o)*.86-f; float l=dot(r,r); if(l<m){m=l;mr=r;mg=o;} } float e=9.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ vec2 o=mg+vec2(x,y); vec2 r=o+h2(i+o)*.86-f; if(dot(mr-r,mr-r)>1e-4) e=min(e,dot(.5*(mr+r),normalize(r-mr))); } return vec3(e,h1(i+mg),sqrt(m)); }
void main(){ vec2 p=PX(); p.y=max(p.y,uHY+.7); vec3 P=PL(p); vec2 fw=FW(P.z); vec2 q=P.xy; float f=max(fw.x,fw.y*.5); vec3 c; float sh=0.;
 float big=fbL(q/520.+uSd,4,f/520.), med=fbL(q/120.+uSd*2.,4,f/120.), sm=fbL(vec2(q.x/26.,q.y/40.)+uSd,3,f/26.);
 if(kind<.5){ // dat, duong lang: vet co, soi, dam loang
  c=mix(a,b,smoothstep(.30,.72,big*.6+med*.4)); c*=.90+.20*sm; float so=smoothstep(.73,.80,fbL(q/18.+7.,2,f/18.)); c=mix(c,d,so*.16); float cr=abs(med-.5); c*=1.-.10*(1.-smoothstep(0.,.03,cr))*step(uSc,500.); if(uSc>500.) c*=.97+.05*sin(q.y/15.+fbL(q/80.,3,f/80.)*10.)*(1.-smoothstep(4.,12.,f)); }
 else if(kind<1.5){ // ruong nut
  vec2 w=q/uSc+ (fbL(q/70.,3,f/70.)-.5)*.35; vec3 v=vor(w); float wd=.030+.050*big; float aa=f/uSc*1.3; float ck=1.-smoothstep(wd,wd+.022+aa,v.x); c=mix(a,b,v.y*.55+med*.45); c*=.88+.24*sm; float lip=smoothstep(wd,wd+.10,v.x)*(1.-smoothstep(wd+.10,wd+.24,v.x)); c+=(.10*lip); c*=1.-.18*smoothstep(.35,.7,v.z); vec3 v2=vor(w*2.7+3.); float c2=(1.-smoothstep(.012,.04+aa*2.7,v2.x))*.45*(1.-smoothstep(.02,.12,aa)); c=mix(c,d,max(ck*(1.-smoothstep(.25,.6,aa)*.55),c2*.8)); }
 else if(kind<2.5){ // co
  c=mix(a,b,smoothstep(.28,.74,big*.55+med*.45)); float bl=fbL(vec2(q.x/8.,q.y/20.)+uSd,3,f/7.); c*=.84+.34*bl; float li=smoothstep(.60,.78,fbL(vec2(q.x/12.,q.y/26.)+4.,3,f/11.)); c=mix(c,d,li*.5); }
 else if(kind<3.5){ // be tong, duong hem uot
  c=mix(a,b,smoothstep(.3,.7,big*.5+med*.5)); c*=.90+.20*fbL(q/9.,3,f/9.); vec2 g=abs(fract(q/vec2(420.,360.)+.5)-.5)*vec2(420.,360.); float jn=1.-smoothstep(2.5+f*.7,5.+f*1.6,min(g.x,g.y)); c=mix(c,d,jn*.55*(1.-smoothstep(3.,16.,f))); float ck=abs(fbL(q/150.+9.,4,f/150.)-.5); c=mix(c,d,(1.-smoothstep(.0,.012+f/900.,ck))*.35); }
 else if(kind<4.5){ // bun, bai trieu
  c=mix(a,b,smoothstep(.30,.68,big*.5+med*.5)); float r=sin(q.y/17.+fbL(q/90.,3,f/90.)*9.); r=mix(r,0.,smoothstep(4.,14.,f)); c*=.93+.09*r; c=mix(c,d,smoothstep(.55,.72,fbL(vec2(q.x/210.,q.y/90.)+2.,3,f/90.))*.65); }
 else { // gach bong
  vec2 ti=q/uSc; vec2 g=abs(fract(ti)-.5); float ch=mod(floor(ti.x)+floor(ti.y),2.); float aa=f/uSc; c=mix(a,b,mix(ch,.5,smoothstep(.3,.8,aa))); vec2 c0=fract(ti)-.5; float rr=length(c0); float ar=atan(c0.y,c0.x); float fl=smoothstep(.02+aa,.0,abs(rr-.24-.07*cos(ar*4.))); c=mix(c,d,fl*.55*(1.-smoothstep(.05,.25,aa))); float jn=smoothstep(.485-aa,.5,max(g.x,g.y)); c=mix(c,d,jn*.6*(1.-smoothstep(.1,.5,aa))); c*=.94+.12*med; }
 if(uWet>0.){ float pu=smoothstep(.44,.60,fbL(q/vec2(330.,250.)+uSd*3.,4,f/330.)); float rg=0.; for(int i=0;i<3;i++){ vec2 g=q/vec2(95.,95.)+float(i)*7.3; vec2 id=floor(g); float tt=fract(T*.9+h1(id+float(i))); vec2 ce=h2(id+floor(T*.9+h1(id+float(i))))*.5+.25; float l=length(fract(g)-ce); rg+=sin((l-tt*.34)*70.)*exp(-abs(l-tt*.34)*36.)*(1.-tt); } rg*=1.-smoothstep(4.,16.,f);
  vec2 nn=vec2(fbL(q/60.+T*.2,2,f/60.)-.5,fbL(q/60.-T*.2+5.,2,f/60.)-.5); vec2 rp=vec2(p.x+(nn.x*46.+rg*20.*uHz)*(.3+pu),2.*uL-p.y+(nn.y*60.+rg*16.*uHz)); rp.y=clamp(min(rp.y,uL-9.),2.,1918.); vec3 rf=vec3(0.); for(int i=0;i<5;i++) rf+=texture(ref,(rp+vec2(0.,float(i-2)*(26.-18.*pu)))/vec2(1080.,1920.)).rgb; rf/=5.; float k=uWet*mix(.34,.80,pu); c=mix(c*(1.-.35*uWet),c*.25+rf*.95,k); }
 float hz=exp(-(p.y-uHY)/(uHz>0.?170.:120.)); c=mix(c,cH,hz*.85*step(uWet,.01)+hz*.35*step(.01,uWet)); O=vec4(c,1.); }`;
const KIND = { dat: 0, nut: 1, co: 2, hem: 3, bun: 4, gach: 5 };
// o: {kind, a, b, d, hz: mau chan troi, wet, mua, line, sd, sc, y0}
function matDat(g, C, t, o) { const y = o.y || 0, top = Math.max(C.HY + 1, o.y0 ?? 0, 0); if (top >= H) return; shVe(g, 'dat', F_DAT, 0, Math.floor(top), W, Math.ceil(H - top), o.K || .75, Object.assign(plU(C, y), { T: t, a: o.a, b: o.b, d: o.d, cH: o.hz || o.a, kind: KIND[o.kind || 'dat'], uSd: o.sd || 1, uWet: o.wet || 0, uHz: o.mua || 0, uSc: o.sc || 170, uL: o.line ?? top }), { ref: o.wet ? chupRef(g) : (_ref || chupRef(g)) }); }

// ---------- bien may (nhin tu tren cao) ----------
const F_BMAY = PLANE + BIL + `uniform vec3 mS,mT,cH; uniform float uSc,uCo; uniform vec2 L;
float hh(vec2 q,float f){ float w=fbL(q*.55+T*.006,4,f*.6); vec2 r=q+w*.6; float b=.52*wo(r*1.3)+.30*mix(.5,wo(r*2.9+3.),1.-smoothstep(.15,.5,f*2.9))+.18*mix(.5,wo(r*6.3+7.),1.-smoothstep(.15,.5,f*6.3)); return b*.62+w*.52-.05; }
void main(){ vec2 p=PX(); p.y=max(p.y,uHY+.7); vec3 P=PL(p); vec2 fw=FW(P.z)/uSc; vec2 q=P.xy/uSc; float f=max(fw.x,fw.y*.5); float a=hh(q,f), b=hh(q+L*.20,f), c=hh(q+L*.5,f); float li=sat(.55+(a-b)*3.4+(a-c)*1.2); li=smoothstep(.1,.95,li); vec3 k=mix(mT,mS,li); k=mix(k,mS*1.05,smoothstep(.62,.8,a)*.5); float al=smoothstep(uCo,uCo+.13,a); float hz=exp(-(p.y-uHY)/210.); k=mix(k,cH,hz*.9); al=mix(al,1.,hz); O=vec4(k*al,al); }`;
function bienMay(g, C, t, o) { const top = Math.max(C.HY + 1, 0); if (top >= H) return; shVe(g, 'bmay', F_BMAY, 0, Math.floor(top), W, Math.ceil(H - top), o.K || .5, Object.assign(plU(C, o.y || 0), { T: t, mS: o.mS || '#fff8ee', mT: o.mT || '#b9bfe0', cH: o.hz || '#ffe6c8', uSc: o.sc || 700, uCo: o.co ?? .2, L: o.L || [.6, .8] })); }

// ---------- vu tru ----------
const F_SAO = `uniform vec3 a,b,d; uniform vec2 of; uniform float uA,uD,uZm; 
float st(vec2 p,float g,float th,out vec3 tc){ vec2 i=floor(p/g),f=fract(p/g); vec2 r=h2(i+7.); float k=h1(i+3.1); tc=mix(vec3(.72,.82,1.),vec3(1.,.86,.70),h1(i+9.)); if(k<th) return 0.; vec2 c=.2+.6*r; float l=length(f-c)*g; float m=(k-th)/(1.-th); float tw=.78+.22*sin(T*(1.+2.*r.x)+k*80.); float rr=.75+m*m*2.1; return tw*(exp(-l*l/(rr*rr))+ m*m*.20*exp(-l/(rr*3.2))); }
void main(){ vec2 p=(PX()-vec2(540.,960.))*uZm+vec2(540.,960.)+of; float c=cos(uA),s=sin(uA); vec2 q=mat2(c,-s,s,c)*(p-vec2(540.,900.)); float w=fb(q/330.+4.,4)-.5; float band=exp(-pow((q.y+w*330.)/300.,2.)); float n=fb(q/190.+w*2.,6); float du=smoothstep(.42,.72,fb(vec2(q.x/210.,q.y/95.)+w*2.5+9.,6)); vec3 k=mix(a*.35,a,sat(1.-length(p-vec2(540.,800.))/1700.)); k=mix(k,b,band*n*1.15*uD); k+=d*band*band*pow(n,2.2)*.95*uD; k*=1.-.62*du*band*uD; k+=vec3(.50,.28,.55)*.16*smoothstep(.55,.85,fb(q/260.+21.,5))*uD;
 vec3 t1; float v; float dn=.55+.45*band; vec2 pp=(PX()-vec2(540.,960.))*mix(1.,uZm,.7)+of; v=st(pp,15.,.93-.10*band*uD,t1); k+=t1*v*.55*dn; v=st(pp*1.02+311.,34.,.86,t1); k+=t1*v*.85; v=st(pp*1.05+77.,120.,.72,t1); k+=t1*v*1.15; O=vec4(k,1.); }`;
function vuTru(g, t, o = {}) { shVe(g, 'sao', F_SAO, 0, 0, W, H, o.K || .8, { T: t, a: o.a || '#131238', b: o.b || '#3b3f8f', d: o.d || '#c9a7e0', of: [o.x || 0, o.y || 0], uA: o.ang ?? -.9, uD: o.dai ?? 1, uZm: o.zm || 1 }); }
// hanh tinh: kind 0 sao Moc, 1 sao Tho, 2 Trai Dat, 3 Mat Troi
const F_HT = `uniform vec4 pl; uniform vec3 L; uniform float kind,uRo,uTl; uniform sampler2D ref; 
vec3 joT(vec2 u){ float y=u.y; float w=fb(vec2(u.x*2.4,y*9.)+3.,4)-.5; float w2=fb(vec2(u.x*6.,y*20.)+T*.015,5)-.5; float yy=y+w*.045+w2*.030*(.4+abs(sin(y*22.))); float b=.5+.5*sin(yy*23.)+.35*sin(yy*51.+1.3)+.2*sin(yy*9.); b/=1.35; vec3 c=mix(vec3(.62,.38,.24),vec3(.97,.90,.78),smoothstep(.15,.85,b)); c=mix(c,vec3(.80,.55,.36),smoothstep(.35,.65,fb(vec2(u.x*3.,yy*30.),4))*.45); c=mix(c,vec3(.70,.74,.80),smoothstep(.55,.85,abs(y))*.55);
 vec2 s=vec2((u.x-1.05)*1.,(y-(-.27))*2.05); float rr=length(s)/.36; float an=atan(s.y,s.x); float sw=fb(vec2(rr*7.-an*.9-T*.05,rr*5.+an*1.1),4); vec3 rd=mix(vec3(.70,.24,.13),vec3(.93,.52,.34),sw); c=mix(c,vec3(.98,.92,.82),(1.-smoothstep(.95,1.35,rr))*.75); c=mix(c,rd,1.-smoothstep(.78,1.0,rr)); return c; }
vec3 saT(vec2 u){ float y=u.y+ (fb(vec2(u.x*2.,u.y*12.),3)-.5)*.025; float b=.5+.5*sin(y*19.)+.25*sin(y*43.); return mix(vec3(.72,.55,.36),vec3(.98,.88,.66),sat(b*.72)); }
vec3 eaT(vec2 u){ float lat=asin(clamp(u.y,-.9999,.9999)); vec2 tc=vec2(fract((u.x)/6.2831853+.5), .5-lat/3.14159265); vec2 tx=texture(ref,tc).rg; float n=fb(vec2(u.x*5.,lat*5.)+4.,5), n2_=fb(vec2(u.x*17.,lat*17.),4); float land=smoothstep(.42,.58,tx.r); float al=abs(lat);
 vec3 oc=mix(vec3(.03,.15,.38),vec3(.10,.46,.66),smoothstep(.0,.55,tx.g)); oc*=.92+.16*n2_;
 float dry=smoothstep(.20,.36,al)*(1.-smoothstep(.62,.80,al)); float kho=0.; float lo=u.x-6.2831853*floor((u.x+3.14159265)/6.2831853); kho=max(kho,smoothstep(1.75,1.35,lo)*smoothstep(-.35,-.15,lo)*step(0.,lat)); kho=max(kho,smoothstep(1.95,2.1,lo)*smoothstep(2.62,2.5,lo)*step(lat,0.)); kho=max(kho,.35*step(lo,-1.6)); vec3 xa=mix(vec3(.13,.38,.17),vec3(.33,.55,.24),smoothstep(.35,.65,n)); vec3 cat=mix(vec3(.72,.58,.36),vec3(.86,.74,.50),n2_); vec3 la=mix(xa,cat,sat(dry*kho*1.35+smoothstep(.60,.75,n)*.25)); la=mix(la,vec3(.42,.48,.32),smoothstep(.95,1.15,al)*.7); la=mix(la,vec3(.94,.96,.99),smoothstep(1.12,1.25,al)); la*=.86+.28*n2_; vec3 c=mix(oc,la,land); c=mix(c,vec3(.95),smoothstep(1.36,1.42,al)); vec2 q=vec2(u.x*1.7+T*.008,u.y*3.0+.35*sin(u.x*2.1)); vec2 wv=vec2(fb(q*1.6+1.7,5),fb(q*1.6+8.3,5))-.5; float cl=fb(q*1.5+wv*2.6,7); cl+=(fb(q*7.+wv*5.,4)-.5)*.22; float ca=smoothstep(.52,.70,cl); float sh=smoothstep(.52,.70,fb((q+vec2(.03,-.04))*1.5+wv*2.6,5)); c*=1.-.35*sh*(1.-ca); return mix(c,mix(vec3(.80,.86,.96),vec3(1.),smoothstep(.55,.78,cl)),ca*.94); }
void main(){ vec2 p=(PX()-pl.xy)/pl.z; float c0=cos(pl.w),s0=sin(pl.w); p=mat2(c0,s0,-s0,c0)*p; p.y=-p.y; float r=length(p); vec4 o=vec4(0.); float px=1./(pl.z*uK);
 if(kind>2.5){ float al=smoothstep(1.,1.-px*2.2,r), z=sqrt(max(0.,1.-r*r)); vec2 u=vec2(atan(p.x,z+.001)+uRo,p.y); float n=fb(u*9.+vec2(T*.05,-T*.03),5), m=fb(u*2.6+T*.02,4);
   vec3 c=mix(vec3(.93,.36,.06),vec3(1.,.80,.30),smoothstep(.25,.72,n*.6+m*.4)); c=mix(c,vec3(1.,.95,.72),smoothstep(.58,.80,n)*.7+z*.25); c*=.70+.30*sqrt(z); c=mix(c,vec3(.55,.18,.04),smoothstep(.70,.80,m)*.7);
   float a=atan(p.y,p.x), gl=exp(-max(r-1.,0.)*8.)*(.75+.5*fb(vec2(cos(a),sin(a))*3.+T*.06,4))*(1.-smoothstep(1.10,1.33,r)); vec3 gc=vec3(1.,.55,.16)*sat(gl)*.9; O=vec4(mix(gc,c,al),max(al,sat(gl)*.9)); return; } vec3 Lr=normalize(vec3(mat2(c0,-s0,s0,c0)*L.xy,L.z));
 if(r<1.){ vec3 n=vec3(p,sqrt(1.-r*r)); vec2 u=vec2(atan(n.x,n.z)+uRo,n.y); vec3 c=kind<.5?joT(u):kind<1.5?saT(u):eaT(u); float d=dot(n,Lr); float li=smoothstep(-.12,.75,d); if(kind>.5&&kind<1.5){ vec3 e=n+Lr*(-n.y/ (abs(Lr.y)<.05?.05:Lr.y)); float er=length(e.xz); if(-n.y/Lr.y>0.&&er>1.25&&er<2.25) li*=.45; }
   vec3 am=vec3(.10,.09,.20); c=c*(li*1.05*vec3(1.,.96,.90)+am*(1.-li)*1.1); float lim=pow(1.-n.z,3.); if(kind>1.5) c+=vec3(.35,.62,1.)*lim*(.25+li)*.95; else c*=1.-.30*lim; float al=smoothstep(1.,1.-px*2.2,r); o=vec4(c*al,al); }
 if(kind>1.5){ float gl=exp(-(r-1.)*9.)*step(1.,r); float ls=smoothstep(-.5,.7,dot(normalize(vec3(p,.001)),Lr)); vec3 gc=vec3(.35,.62,1.)*gl*.75*ls; o.rgb+=gc*(1.-o.a); }
 if(kind>.5&&kind<1.5){ float ti=.30; vec2 rp=vec2(p.x,p.y/ti); float rr=length(rp); if(rr>1.24&&rr<2.30){ float fr=step(p.y,0.); float vis=(r>1.||fr>.5)?1.:0.; float x=(rr-1.24)/1.06; float d=.55+.45*n2(vec2(x*38.,1.))*n2(vec2(x*11.,5.))*1.7; d*=smoothstep(0.,.05,x)*(1.-smoothstep(.95,1.,x)); d*=1.-.88*(smoothstep(.60,.625,x)*(1.-smoothstep(.665,.69,x))); d*=mix(.45,1.,smoothstep(.16,.30,x)); vec3 rc=mix(vec3(.64,.50,.36),vec3(.98,.89,.70),n2(vec2(x*22.,9.))); vec3 w=vec3(rp.x,0.,-rp.y); float al=dot(w,Lr); float pe=length(w-Lr*al); float shd=(al<0.)?smoothstep(.92,1.02,pe):1.; rc*=mix(.10,1.,shd); float A=sat(d*.95)*vis; o=vec4(mix(o.rgb,rc,A),max(o.a,A)); } }
 O=vec4(o.rgb,sat(max(o.a,max(o.r,max(o.g,o.b))*(kind>1.5?1.:0.)))); }`;
function hanhTinh(g, t, kind, x, y, r, o = {}) { const m = kind === 1 ? 2.4 : 1.35, x0 = Math.max(0, Math.floor(x - r * m)), y0 = Math.max(0, Math.floor(y - r * m)), x1 = Math.min(W, Math.ceil(x + r * m)), y1 = Math.min(H, Math.ceil(y + r * m)); if (x1 <= x0 || y1 <= y0) return; shVe(g, 'ht', F_HT, x0, y0, x1 - x0, y1 - y0, o.K || .8, { T: t, pl: [x, y, r, o.tilt || 0], L: o.L || [-.75, .4, .5], kind, uRo: o.ro || 0, uTl: o.tl || 3 }, kind === 2 ? { ref: banDoTD() } : null); }

// ---------- bo loc net co (Kuwahara) dung khi nuong lop nen ----------
const F_KUWA = `uniform sampler2D ref; uniform float uRa; uniform vec2 uTx;
void main(){ vec2 uv=gl_FragCoord.xy/uR; uv.y=1.-uv.y; vec4 best=vec4(0.); float bv=1e9; int R=int(uRa); for(int k=0;k<4;k++){ vec4 m=vec4(0.); vec3 s=vec3(0.); float n=0.; for(int j=0;j<=R;j++)for(int i=0;i<=R;i++){ vec2 o=vec2(k==0||k==2?-i:i,k<2?-j:j); vec4 c=texture(ref,uv+o*uTx); m+=c; s+=c.rgb*c.rgb; n+=1.; } m/=n; s=abs(s/n-m.rgb*m.rgb); float v=s.r+s.g+s.b; if(v<bv){bv=v;best=m;} } O=best; }`;
function netCo(c, r = 3) { if (c.width > 4096 || c.height > 4096) return c; const o = cv(c.width, c.height); const k = shade('kuwa', F_KUWA, 0, 0, c.width, c.height, 1, { uRa: r, uTx: [1 / c.width, 1 / c.height] }, { ref: c }); o.getContext('2d').drawImage(k, 0, 0); return o; }
// ---------- dam may roi, mep ro khoi bong: nuong san theo hat giong ----------
const F_CUM = BIL + `uniform vec3 mS,mT; uniform float sd; uniform vec2 L;
float cu(vec2 p){ vec2 q=(p-vec2(500.,330.))/vec2(440.,250.); float up=-q.y; float w=fb(vec2(q.x*2.1+sd*5.,sd),3); float top=(1.-q.x*q.x)*(.42+.72*w); float d=up<0.? (.30+up*1.5)*(1.-q.x*q.x) : .30*(1.-q.x*q.x)+(top-up)*.8*smoothstep(0.,.3,up); d=min(d,(1.-abs(q.x))*1.3); float a=wo(p/165.+sd*3.7), b=bi(p/74.+sd*2.3,4); d+=(a-.62)*.95+(b-.62)*.62; vec2 e=min(p,vec2(1000.,520.)-p); return min(d,(min(e.x,e.y)-10.-70.*b)/110.); }
void main(){ vec2 p=PX(); float d=cu(p); float a=smoothstep(0.,.045,d); float d2=cu(p+L*26.),d3=cu(p+L*70.); float li=.52+(d-d2)*2.3+(d-d3)*.9+.22*(1.-p.y/250.); li=smoothstep(.12,.92,li); li=mix(li,floor(li*4.+.5)/4.,.5); vec3 m=mix(mT,mS,li); m=mix(m,mS,(1.-smoothstep(0.,.10,d))*.5); O=vec4(m*a,a); }`;
const _cum = new Map();
function dMay(g, x, y, w, seed = 1, o = {}) { const mS = o.mS || '#fffdf8', mT = o.mT || '#c6b8ea', k = seed + mS + mT + (o.L || ''); let c = _cum.get(k); if (!c) { c = cv(1000, 520); c.getContext('2d').drawImage(shade('cum', F_CUM, 0, 0, 1000, 520, 1, { T: 0, mS, mT, sd: seed, L: o.L || [-.5, -.8] }), 0, 0); c = netCo(c, 2); _cum.set(k, c); } g.save(); g.globalAlpha *= o.a ?? 1; g.imageSmoothingQuality = 'high'; g.translate(x, y); if (seed % 2) g.scale(-1, 1); g.drawImage(c, -w / 2, -w * .33, w, w * .52); g.restore(); }
