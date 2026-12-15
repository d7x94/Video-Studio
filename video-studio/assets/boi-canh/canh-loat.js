/* canh-loat.js: khai bao canh cho loat clip chibi kho doc (rut tu 6 video "quy luat ky la" ngay 15/12/2026).
 * Nap bang: khuon_canh.py PROJECT --loat (chen truoc tools/do-hoa.js va canh.js). Chi dung cho kho 1080x1920.
 * Trong canh.js moi canh mot lenh:
 *   canh("s01", { nen: "pho",                      // pho | dem | hem | chieu | cho | ruong | nha | kham
 *     nguoi: [["ong-bay", 330, { expr, act, play, luc, tu, dir, s, y, doi: ["tu", "bieu-cam"] }]],
 *     ve: ({ bk, fr, t, ppl, d }) => { hien(em(fr, "?", 540, 800, 90), t("tu")); },   // dao cu rieng
 *     nhan: [["CHỮ", 430, "tu"], ["CHỮ 2", 540, 0, { nen: "#fff" }]],                 // tu = 0: hien tu dau canh
 *     cam: [1.0, 1.05, 540, 1000], luc2: "tu" });
 * Tu moc viet dang chuoi truc tiep trong khai bao de khuon_canh.py kiem duoc truoc khi dung.
 */
const G = 1400, OL = "#3b2620";
const R = (x,y,w,h,f,s,rx)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx||0}" fill="${f}" stroke="${s===0?'none':OL}" stroke-width="6"/>`;
const C_ = (x,y,r,f,s)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s===0?'none':OL}" stroke-width="6"/>`;
const PA = (d,f,w,s)=>`<path d="${d}" fill="${f||'none'}" stroke="${s||OL}" stroke-width="${w==null?6:w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const full = (p,inner)=>svg(p,0,0,1080,1920,inner,"0 0 1080 1920");
function nha(x,w,h,mau,mai,dem){ const y=G-h; let s=R(x,y,w,h,mau)+PA(`M${x-24} ${y} L${x+w/2} ${y-110} L${x+w+24} ${y} Z`,mai);
  s+=R(x+w*0.12,y+50,w*0.3,90,dem?"#ffd86b":"#bfe3f5",1,10)+R(x+w*0.58,y+h-190,w*0.28,190,"#8a5a3b",1,8); return s; }
function nen(bk,kind){
  const dem = kind==="dem"||kind==="hem";
  if(kind==="nha"||kind==="kham"){ let s=R(0,0,1080,1920,kind==="nha"?"#f6dcb4":"#d8efe9",0)+R(0,G,1080,520,kind==="nha"?"#c98d5b":"#a9cfc6",0)+PA(`M0 ${G} H1080`);
    s+=R(90,640,250,300,"#bfe3f5",1,14)+PA("M215 640 V940 M90 790 H340")+R(760,700,220,160,"#fff6e0",1,10)+PA("M785 830 L840 750 L885 810 L915 775 L955 830",null,5);
    return full(bk,s); }
  const sky = dem?"#26315c":(kind==="chieu"?"#f7b98a":"#aee0f7");
  let s=R(0,0,1080,1920,sky,0);
  s+= dem?C_(930,520,60,"#fdf3b0",0)+[[80,430],[250,600],[420,480],[640,560],[760,420],[1010,700],[120,780]].map(a=>C_(a[0],a[1],5,"#fff",0)).join("")
         :C_(940,520,70,kind==="chieu"?"#ff8a4c":"#ffe066",0);
  const c=dem?["#59649a","#4d5688","#647099"]:["#ffd59e","#f7b2ad","#c9e4a0"], m=dem?"#343c68":"#d9603f";
  if(kind==="ruong"){ s+=R(0,G-260,1080,260,"#d9b36c",0); for(let i=0;i<9;i++) s+=PA(`M${i*130} ${G} L${i*130+90} ${G-250}`,null,5,"#9a7438"); }
  else if(kind==="cho"){ [0,370,740].forEach((x,i)=>{ s+=R(x+20,G-300,300,300,c[i])+PA(`M${x} ${G-300} h340 l-30 -90 h-280 Z`,["#e5484d","#2f9e8f","#f0a020"][i]); }); }
  else s+=nha(30,290,520,c[0],m,dem)+nha(395,300,430,c[1],m,dem)+nha(765,290,560,c[2],m,dem);
  s+=R(0,G,1080,520,dem?"#3d4168":(kind==="ruong"?"#c49a5a":"#cbbfae"),0)+PA(`M0 ${G} H1080`);
  return full(bk,s);
}
// ---- dao cu (tra ve phan tu de hien/rung) ----
const gd = (p,x,y,w,h,inner,vb)=>{ const e=svg(p,x,y,w,h,inner,vb); e.setAttribute("data-giu",""); return e; };
function den(p,cx,cy,r,sang,nghieng){ const s=sang==null?1:sang; let tia="";
  for(let i=0;i<10;i++){const a=i*Math.PI/5; tia+=PA(`M${100+Math.cos(a)*68} ${90+Math.sin(a)*68} L${100+Math.cos(a)*(72+26*s)} ${90+Math.sin(a)*(72+26*s)}`,null,8,"#ffc400");}
  const e=gd(p,cx-r,cy-r,2*r,2*r, s?`<circle cx="100" cy="90" r="96" fill="#fff3a0" opacity="${0.45*s}"/>${tia}${C_(100,88,50,"#ffe14d")}${R(78,132,44,36,"#b9c0c8",1,8)}`
     :`${C_(100,88,50,"#d9dde2")}${R(78,132,44,36,"#b9c0c8",1,8)}`, "0 0 200 200");
  if(nghieng) e.firstChild.style.transform=`rotate(${nghieng}deg)`; return e; }
function may(p,cx,cy,w,t0,d,mua){ const h=w*0.55, n=mua===false?0:14; let s=PA("M50 110 C5 110 5 55 52 55 C55 10 125 0 145 40 C180 15 240 40 225 75 C260 80 255 120 215 115 Z","#8b93a8",6);
  const e=gd(p,cx-w/2,cy-h/2,w,h,s,"0 0 260 130");
  for(let i=0;i<n;i++){ const x=cx-w*0.42+(i*0.84*w/n), y=cy+h*0.4+((i*37)%50);
    const g=box(p,x,y,10,34,{background:"#2f86d6",borderRadius:"8px",opacity:0});
    for(let k=0;t0+k*0.6+(i%5)*0.11+0.55<t0+d;k++) di(g,t0+k*0.6+(i%5)*0.11,0.55,{y:0,opacity:1},{y:200,opacity:0},"power1.in"); }
  return e; }
function day(p,ds,mau){ return full(p, ds.map((a,i)=>PA(`M${a[0]} ${a[1]} C${(a[0]+a[2])/2} ${a[1]+(a[4]||160)} ${(a[0]+a[2])/2} ${a[3]+(a[4]||160)} ${a[2]} ${a[3]}`,null,9,mau||["#e5484d","#2f86d6","#f0a020","#2f9e8f","#8e4ec6"][i%5])).join("")); }
function roi(n,cx,cy,rx,ry){ const a=[]; for(let i=0;i<n;i++){const t=i*2.399963, u=t*1.7+1; a.push([cx+Math.cos(t)*rx, cy+Math.sin(t*1.3)*ry, cx+Math.cos(u)*rx, cy+Math.sin(u*1.1)*ry, 60+(i*53)%220]);} return a; }
function heo(p,x,y,w,thiu){ return gd(p,x,y,w,w*0.75,
  `${PA("M45 130 V152 M80 140 V160 M135 140 V160 M165 128 V150",null,18)}<ellipse cx="100" cy="90" rx="82" ry="58" fill="${thiu?'#b8c26a':'#f79ab0'}" stroke="${OL}" stroke-width="7"/>${PA("M55 42 L62 14 L88 34",thiu?'#b8c26a':'#f79ab0')}<ellipse cx="172" cy="92" rx="22" ry="26" fill="${thiu?'#8f9a45':'#ef7493'}" stroke="${OL}" stroke-width="6"/>${C_(135,70,8,OL,0)}${PA("M80 38 H122",null,10)}`,"0 0 200 165"); }
function may_dt(p,x,y,w){ return gd(p,x,y,w,w*1.7,R(8,8,84,154,"#2b2f3a",1,14)+R(17,24,66,116,"#7fd0ff",1,4)+C_(50,151,5,"#ddd",0)+PA("M28 50 H72 M28 74 H62 M28 98 H70",null,6,"#fff"),"0 0 100 170"); }
const em = (p,txt,cx,cy,co)=>box(p,cx-400,cy-co*0.7,800,null,{textAlign:"center",fontSize:co+"px",fontWeight:800,color:"#fff",WebkitTextStroke:"9px "+OL,paintOrder:"stroke fill",whiteSpace:"nowrap"},txt);
// ---- khai bao canh ----
const AI = { "anh-tuan":[2.05,1620], "ong-bay":[2.05,1590], "ba-sau":[2.05,1570], "co-giao-hoa":[2.05,1620], "be-an":[2.1,1590], "be-mai":[2.1,1590],
  "anh-duc":[2.05,1620], "chi-nam":[2.05,1620], "anh-khoa":[2.05,1620], "bac-si-minh":[2.05,1620], "can-bo-thu":[2.05,1620] };
function canh(id, o){
  const {bk,fr}=lop(id), ppl={}, M=(w)=>{ if(typeof w==="number") return w; const p=w.split("#"); return m(id,p[0],+(p[1]||1)); }, t=(w)=>at(id,M(w));
  nen(bk,o.nen||"pho");
  (o.nguoi||[]).forEach(a=>{ let [who,x,q={}]=a; const s=q.s||(AI[who]||AI["anh-duc"])[0]*((o.nguoi.length>2)?0.86:1), y=q.y||(AI[who]||AI["anh-duc"])[1];
    x=Math.max(250,Math.min(830,x)); if(who==="chi-nam") x=Math.max(300,Math.min(770,x)); const k=nv(id,who,q.tu!=null?q.tu:x,y,s,q.dir||(x<540?1:-1)); ppl[who]=k;
    if(q.tu!=null) k.luc(0,c=>c.walkTo(x));
    if(q.expr) k.luc(0.05,c=>c.expr(q.expr));
    if(q.act) k.luc(q.luc||0.4,c=>c.act(q.act,Math.max(1,VIS[id]-(q.luc||0.4))));
    if(q.play) k.luc(q.luc||0.2,c=>c.play(q.play,Math.max(1,VIS[id]-(q.luc||0.2))));
    if(q.doi) k.luc(M(q.doi[0]), c=>c.expr(q.doi[1]));
  });
  if(o.ve) o.ve({bk,fr,t,id,ppl,d:VIS[id]});
  (o.nhan||[]).forEach(a=>{ const [txt,y,w,q={}]=a; const e=nhan(fr,q.x||540,y,txt,{co:Math.min(q.co||60,Math.floor(1350/txt.length)),rong:980,nen:q.nen||"#ffe14d",mau:q.mau});
    if(w!=null && w!==0) hien(e,t(w)); else nay(e,at(id,0.15),1.1); });
  const c=o.cam||[1.0,1.05,540,1000], w2=o.luc2!=null?M(o.luc2):VIS[id]*0.5;
  cam(id, [[0,c[0]],[w2,c[1],c[2],c[3]]]);
}
