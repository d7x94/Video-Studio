/* canh-loat.js: khai bao canh cho loat clip chibi kho doc (rut tu 6 video "quy luat ky la" ngay 15/12/2026).
 * Nap bang: khuon_canh.py PROJECT --loat (chen truoc tools/do-hoa.js va canh.js). Chi dung cho kho 1080x1920.
 * Trong canh.js moi canh mot lenh:
 *   canh("s01", { nen: "pho",                      // pho | dem | hem | chieu | cho | ruong | nha | nha_tre | kham | tiem | mat_tien
 *     the: "Tiem sach · 14:30", tong: "dem", can: true, bien: "SACH CU",
 *     nguoi: [["ong-bay", 330, { expr, act, play, luc, tu, dir, s, y, doi: ["tu", "bieu-cam"] }]],
 *     ve: ({ bk, fr, t, ppl, d }) => { hien(em(fr, "?", 540, 800, 90), t("tu")); },   // dao cu rieng
 *     nhan: [["CHỮ", 430, "tu"], ["CHỮ 2", 540, 0, { nen: "#fff" }]],                 // tu = 0: hien tu dau canh
 *     cam: [1.0, 1.05, 540, 1000], luc2: "tu",       // day may nhe mot lan
 *     may: [[0, 1.0, 540, 1000], ["tu", 1.28, 400, 1050]],  // thay cam: cat goc may theo tu [moc, zoom, tam x, tam y]
 *     lia: ["tu1", "tu2", 1.3, 300, 800],          // lia theo nguoi chay: tu moc, den moc, zoom, tam x dau, tam x cuoi; thay cam va may
 *     tinh: true });                                 // tat may va chim nen
 * ve() co them M("tu") = giay trong canh, dung cho ppl[ai].luc(M("tu"), c => c.play("nhay", 1.5)).
 * Tu moc viet dang chuoi truc tiep trong khai bao de khuon_canh.py kiem duoc truoc khi dung.
 */
const G = 1400, OL = "#3b2620";
const R = (x,y,w,h,f,s,rx)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx||0}" fill="${f}" stroke="${s===0?'none':OL}" stroke-width="6"/>`;
const C_ = (x,y,r,f,s)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s===0?'none':OL}" stroke-width="6"/>`;
const PA = (d,f,w,s)=>`<path d="${d}" fill="${f||'none'}" stroke="${s||OL}" stroke-width="${w==null?6:w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const full = (p,inner)=>svg(p,0,0,1080,1920,inner,"0 0 1080 1920");
function nha(x,w,h,mau,mai,dem){ const y=G-h; let s=R(x,y,w,h,mau)+PA(`M${x-24} ${y} L${x+w/2} ${y-110} L${x+w+24} ${y} Z`,mai);
  s+=R(x+w*0.12,y+50,w*0.3,90,dem?"#ffd86b":"#bfe3f5",1,10)+R(x+w*0.58,y+h-190,w*0.28,190,"#8a5a3b",1,8); return s; }
function nenNhaTre(bk){
  let s=R(0,0,1080,1920,"#ffe9c7",0)+R(0,G,1080,520,"#9fd3c7",0)+PA(`M0 ${G} H1080`);
  s+=R(90,620,260,280,"#bfe3f5",1,14)+PA("M220 620 V900 M90 760 H350");
  [["#e5484d",620],["#ffd84a",760],["#7cc6ff",900]].forEach(a=>{ s+=R(a[1],680,110,110,a[0],1,18); });
  s+=R(600,800,440,26,"#8a5a3b",1,6)+C_(150,1360,52,"#ff9fb2")+R(860,1290,100,110,"#8e4ec6",1,12)+R(885,1200,100,90,"#f0a020",1,12);
  s+=`<ellipse cx="540" cy="1660" rx="430" ry="120" fill="#f7b2ad" stroke="${OL}" stroke-width="6"/>`; full(bk,s);
}
function nen(bk,kind){
  if(kind==="nha_tre") return nenNhaTre(bk);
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
// ---- dao cu dung chung (tien to h_; do-hoa.js cua clip KHONG khai lai cac ten nay) ----
// Goc TAM (x,y la tam): h_cb(p,x,y,r,mau) bong bong | h_bong(p,x,y,r) cuc bong | h_mat(p,x,y,r,[mau]) mat cuoi
//   h_dam(p,n,cx,cy,rx,ry,r,[mangMau]) dam tron (mangMau la mang mau, bo trong thi dung mau mac dinh)
// Goc TREN TRAI, rong w (cao theo ti le hinh): h_goi goi | h_noi(p,x,y,w,[mau]) noi | h_ot ot | h_giay giay | h_cam gio cam
//   h_cong cong | h_meo meo | h_loa loa | h_vali vali | h_bienchi bien chi duong  (cung dang (p,x,y,w))
// Khac: h_hangot(p,n,x,y,dx,w) hang ot | h_luoi(p,n,cot,x0,y0,dx,dy,r) luoi mat cuoi (x0,y0 goc tren trai)
//   h_hangchu(p,n,x0,y0,x1,y1,[co]) hang chu co chan tu (x0,y0) den (x1,y1), di chieu nao cung duoc (giu x trong 200..880)
//   h_khoi(p,x,y,t) khoi | h_bay(el,t,d,dx,dy) bay vao tu lech (dx,dy)
const h_Y = "#ffd84a", h_B = "#7cc6ff";
const h_cb = (p,x,y,r,f)=>gd(p,x-r,y-r,2*r,2*r,`<circle cx="50" cy="50" r="46" fill="${f}" fill-opacity="0.75" stroke="${OL}" stroke-width="5"/><path d="M28 36 Q36 24 50 22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,"0 0 100 100");
function h_dam(p,n,cx,cy,rx,ry,r,mau){ let s=""; mau=mau||[h_Y,h_B,"#ff9fb2"]; for(let i=0;i<n;i++){ const a=i*2.399963, u=Math.sqrt((i+0.5)/n), rr=r*(0.7+((i*7)%5)/10);
  s+=`<circle cx="${r+rx+Math.cos(a)*rx*u}" cy="${r+ry+Math.sin(a)*ry*u}" r="${rr}" fill="${mau[i%mau.length]}" fill-opacity="0.72" stroke="${OL}" stroke-width="4"/>`; }
  return gd(p,cx-rx-r,cy-ry-r,2*rx+2*r,2*ry+2*r,s,`0 0 ${2*rx+2*r} ${2*ry+2*r}`); }
function h_bay(e,t,d,dx,dy){ e.style.opacity="0"; di(e,t,d,{x:-dx,y:-dy,opacity:0},{x:0,y:0,opacity:1},"power1.out"); return e; }
const h_goi = (p,x,y,w)=>gd(p,x,y,w,w*0.6,`<rect x="8" y="8" width="184" height="104" rx="30" fill="#fff6e0" stroke="${OL}" stroke-width="7"/><path d="M40 30 Q100 48 160 30 M40 92 Q100 74 160 92" fill="none" stroke="#e8c98a" stroke-width="5"/>`,"0 0 200 120");
const h_bong = (p,x,y,r)=>gd(p,x-r,y-r,2*r,2*r,`<circle cx="50" cy="50" r="44" fill="#fff" stroke="${OL}" stroke-width="6"/><circle cx="34" cy="38" r="14" fill="#f1f1f1"/><circle cx="62" cy="40" r="12" fill="#f8f8f8"/>`,"0 0 100 100");
const h_noi = (p,x,y,w,mau)=>gd(p,x,y,w,w*0.7,`<ellipse cx="100" cy="46" rx="86" ry="16" fill="${mau||'#f4a259'}" stroke="${OL}" stroke-width="7"/><path d="M14 46 C14 150 186 150 186 46" fill="${mau||'#f4a259'}" stroke="${OL}" stroke-width="7"/><path d="M0 70 H14 M186 70 H200" stroke="${OL}" stroke-width="9" stroke-linecap="round"/>`,"0 0 200 140");
const h_ot = (p,x,y,w)=>gd(p,x,y,w,w*160/70,`<path d="M30 20 C40 10 52 14 56 26 C70 70 40 130 14 150 C26 100 14 56 30 20 Z" fill="#e5322d" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/><path d="M30 20 L38 4" stroke="#2f9e44" stroke-width="9" stroke-linecap="round"/>`,"0 0 70 160");
function h_hangot(p,n,x,y,dx,w){ const a=[]; for(let i=0;i<n;i++) a.push(h_ot(p,x+i*dx,y+((i*29)%40),w)); return a; }
const h_giay = (p,x,y,w)=>gd(p,x,y,w,w*100/185,`<path d="M10 70 V30 C10 18 22 14 34 18 L60 30 C80 42 120 40 150 58 C170 66 176 82 170 90 H12 Z" fill="#c8553d" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><path d="M10 90 H172" stroke="${OL}" stroke-width="12"/><path d="M62 32 L70 22 M82 40 L90 30" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,"0 0 185 100");
const h_cam = (p,x,y,w)=>gd(p,x,y,w,w*130/160,`<path d="M30 20 C30 -6 130 -6 130 20" fill="none" stroke="${OL}" stroke-width="7"/><circle cx="55" cy="36" r="22" fill="#ff9f1c" stroke="${OL}" stroke-width="6"/><circle cx="105" cy="36" r="22" fill="#ff9f1c" stroke="${OL}" stroke-width="6"/><circle cx="80" cy="30" r="22" fill="#ffb02e" stroke="${OL}" stroke-width="6"/><path d="M10 46 H150 L136 120 H24 Z" fill="#d9a066" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><path d="M42 54 L48 114 M80 54 V116 M118 54 L112 114" stroke="${OL}" stroke-width="4"/>`,"0 0 160 130");
const h_cong = (p,x,y,w)=>gd(p,x,y,w,w,`<rect x="10" y="20" width="22" height="200" fill="#9b6b43" stroke="${OL}" stroke-width="7"/><rect x="208" y="20" width="22" height="200" fill="#9b6b43" stroke="${OL}" stroke-width="7"/><path d="M32 40 H208 M32 100 H208 M32 160 H208" stroke="${OL}" stroke-width="7"/><path d="M60 40 V190 M100 40 V190 M140 40 V190 M180 40 V190" stroke="#c99a6b" stroke-width="12"/>`,"0 0 240 240");
const h_meo = (p,x,y,w)=>gd(p,x,y,w,w*160/220,`<path d="M20 90 L24 28 L62 54 C84 48 116 48 138 54 L176 28 L180 90 C180 150 20 150 20 90 Z" fill="#fff" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><circle cx="68" cy="88" r="7" fill="${OL}"/><circle cx="132" cy="88" r="7" fill="${OL}"/><path d="M92 106 Q100 114 108 106" fill="none" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="M40 102 Q4 88 8 76 M40 114 Q2 120 0 132 M160 102 Q196 88 192 76 M160 114 Q198 120 200 132" fill="none" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`,"-10 0 220 160");
const h_mat = (p,x,y,r,mau)=>gd(p,x-r,y-r,2*r,2*r,`<circle cx="50" cy="50" r="44" fill="${mau||'#ffe6a8'}" stroke="${OL}" stroke-width="6"/><circle cx="34" cy="42" r="5" fill="${OL}"/><circle cx="66" cy="42" r="5" fill="${OL}"/><path d="M32 62 Q50 80 68 62" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>`,"0 0 100 100");
function h_luoi(p,n,cols,x0,y0,dx,dy,r){ let s=""; for(let i=0;i<n;i++){ const cx=r+(i%cols)*dx, cy=r+Math.floor(i/cols)*dy;
  s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffe6a8" stroke="${OL}" stroke-width="5"/><circle cx="${cx-r*0.32}" cy="${cy-r*0.12}" r="${r*0.09}" fill="${OL}"/><circle cx="${cx+r*0.32}" cy="${cy-r*0.12}" r="${r*0.09}" fill="${OL}"/><path d="M${cx-r*0.35} ${cy+r*0.28} Q${cx} ${cy+r*0.62} ${cx+r*0.35} ${cy+r*0.28}" fill="none" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`; }
  const W=2*r+(cols-1)*dx, H=2*r+(Math.ceil(n/cols)-1)*dy; return gd(p,x0,y0,W,H,s,`0 0 ${W} ${H}`); }
function h_hangchu(p,n,x0,y0,x1,y1,co){ const L=["A","ơ","ư","ẩ","N","ô","ê","đ","ợ","H"]; let s=""; co=co||60;
  for(let i=0;i<n;i++){ const u=n>1?i/(n-1):0.5, x=x0-Math.min(x0,x1)+(x1-x0)*u+20, y=y0-Math.min(y0,y1)+(y1-y0)*u+co;
    s+=`<text x="${x}" y="${y+((i*37)%30)}" font-size="${co}" font-weight="800" fill="#2b2b2b" stroke="#fff" stroke-width="5" paint-order="stroke" text-anchor="middle" font-family="sans-serif">${L[i%L.length]}</text><path d="M${x-8} ${y+((i*37)%30)+4} l-6 16 M${x+8} ${y+((i*37)%30)+4} l8 14" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`; }
  const W=Math.abs(x1-x0)+60, H=Math.abs(y1-y0)+co+90; return gd(p,Math.min(x0,x1)-20,Math.min(y0,y1)-co,W,H,s,`0 0 ${W} ${H}`); }
const h_loa = (p,x,y,w)=>gd(p,x,y,w,w*130/240,`<path d="M20 50 H70 L170 8 V122 L70 80 H20 Z" fill="#d9a066" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><path d="M170 8 V122" stroke="${OL}" stroke-width="12"/><path d="M190 30 Q210 65 190 100 M204 14 Q236 65 204 116" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>`,"0 0 240 130");
const h_vali = (p,x,y,w)=>gd(p,x,y,w,w*130/160,`<rect x="6" y="20" width="148" height="100" rx="14" fill="#2f86d6" stroke="${OL}" stroke-width="7"/><path d="M52 20 V4 H108 V20" fill="none" stroke="${OL}" stroke-width="7"/><path d="M30 48 V96 M130 48 V96" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,"0 0 160 130");
const h_bienchi = (p,x,y,w)=>gd(p,x,y,w,w*240/190,`<rect x="86" y="30" width="20" height="200" fill="#9b6b43" stroke="${OL}" stroke-width="7"/><path d="M10 40 H130 L160 62 L130 84 H10 Z" fill="#fff6e0" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><path d="M180 100 H66 L38 122 L66 144 H180 Z" fill="#ffd84a" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`,"0 0 190 240");
function h_khoi(p,x,y,t){ bui(p,x,y,t,{n:16,r:150,mau:"#9aa0a6"}); bui(p,x+40,y-60,t+0.2,{n:12,r:120,mau:"#c4c8cc"}); }
// ---- chuyen dong (ban thu 2026-12-16 duoc nguoi dung khen "thu vi hon") ----
// canh() tu them may troi va chim bay cho pho | chieu | cho | ruong (tat: tinh:true).
// h_roi(el,t,[cao]) roi tu tren xuong roi nay (truoc t thi an) | h_dap(fr,x,y,t) rung khung + bui luc cham (t cua h_roi + 0.32)
// h_vang(el,t,dx) van khoi khung | h_lac(el,t,n) lac n nhip. Vat roi/van doi data-giu thanh data-bay: may van giu
// cho dung cua no trong khung, kiem_bo_cuc.py khong bao loi luc dang bay (nen tu xem anh cho vat luc nam yen).
function h_nenDong(id){ const {bk}=lop(id), d=VIS[id], t0=at(id,0);
  [[80,620,230,90],[620,470,300,-70]].forEach(a=>{ const e=svg(bk,a[0],a[1],a[2],a[2]*0.5,PA("M30 80 C0 80 5 40 40 42 C42 8 100 2 116 34 C140 14 185 30 175 55 C200 58 198 80 170 80 Z","#fff",5),"0 0 200 100");
    di(e,t0,d,{x:0},{x:a[3]*d/3},"none"); });
  for(let i=0;i<3;i++){ const e=svg(bk,-90-i*80,680+i*40,60,30,PA("M2 20 Q15 2 30 18 Q45 2 58 20",null,6),"0 0 60 30");
    di(e,t0+i*0.1,d,{x:0},{x:330*d},"none");
    for(let k=0;k*0.36<d-0.4;k++){ di(e,t0+k*0.36,0.17,{scaleY:1},{scaleY:-0.5}); di(e,t0+k*0.36+0.18,0.17,{scaleY:-0.5},{scaleY:1}); } } }
const h_tha = (el)=>{ el.removeAttribute("data-giu"); el.setAttribute("data-bay",""); };
function h_roi(el,t,cao){ cao=cao||700; h_tha(el); el.style.opacity="0";
  di(el,t,0.32,{y:-cao,rotation:-35,opacity:1},{y:0,rotation:0,opacity:1},"power2.in");
  di(el,t+0.33,0.14,{y:0,scaleY:0.65,scaleX:1.2},{y:-70,scaleY:1.08,scaleX:0.96},"power2.out");
  di(el,t+0.48,0.16,{y:-70,scaleY:1.08,scaleX:0.96},{y:0,scaleY:1,scaleX:1},"power2.in"); return el; }
function h_dap(fr,x,y,t){ rung(document.getElementById("stage"),t); rung(fr,t); bui(fr,x,y,t,{n:16,r:220}); }
function h_vang(el,t,dx){ h_tha(el); di(el,t,0.55,{x:0,y:0,rotation:0,opacity:1},{x:dx,y:-500,rotation:dx>0?540:-540,opacity:0},"power1.out"); return el; }
function h_lac(el,t,n){ for(let i=0;i<(n||4);i++){ const g=i%2?9:-9; di(el,t+i*0.2,0.09,{rotation:0},{rotation:g}); di(el,t+i*0.2+0.1,0.09,{rotation:g},{rotation:0}); } return el; }
// Vat nem: bay vong cung tu cho dang dat toi (x+dx, y+dy), cao them `cao` px o giua duong, vua bay vua xoay.
function h_nem(el,t,dx,dy,cao,d){ d=d||0.6; cao=cao==null?220:cao; h_tha(el); const xoay=dx<0?-360:360;
  di(el,t,d,{x:0},{x:dx},"none"); di(el,t,d,{rotation:0},{rotation:xoay},"none");
  di(el,t,d/2,{y:0},{y:Math.min(0,dy)-cao},"power1.out"); di(el,t+d/2,d/2,{y:Math.min(0,dy)-cao},{y:dy},"power1.in"); return el; }
// lia: canh() goi khi co o.lia; may zoom co dinh, truot tam ngang tu x0 sang x1 trong khoang giay a..b cua canh.
function e_lia(id,a,b,z,x0,x1,y){ const L=lop(id), els=[L.bk,L.fr,document.getElementById("stage")];
  const p=(cx)=>({scale:z, x:Math.min(0,Math.max(1080*(1-z),540-z*cx)), y:Math.min(0,Math.max(1920*(1-z),y*(1-z)))});
  tl.fromTo(els,p(x0),Object.assign(p(x0),{duration:Math.max(0.01,a-0.002),immediateRender:false}),at(id,0));
  di(els,at(id,a),Math.max(0.05,b-a),p(x0),p(x1),"sine.inOut");
  tl.fromTo(els,p(x1),Object.assign(p(x1),{duration:Math.max(0.01,VIS[id]-b-0.002),immediateRender:false}),at(id,b)); }
// ---- tuong tac hai nguoi (ppl = o.ve nhan duoc; a, b la ma nhan vat; s = giay trong canh, lay bang M("tu")) ----
// h_tay(ai) -> [x,y] uoc luong cho ban tay khi voi ra, de dat vat hay cho h_nem xuat phat.
// h_cam_tay(ppl,a,s,hinh) a cam `hinh` (chuoi SVG quanh goc 0,0; vd V_GIAY, V_HOP) tu giay s; hinh=null la buong.
// h_giat(ppl,a,b,s,hinh) a giat vat tu tay b. h_om(ppl,a,b,s,d) hai nguoi om nhau d giay.
// h_duoi(ppl,truoc,sau,s,x) truoc chay toi x, sau bam theo cham 0,3 giay (x ngoai khung thi ca hai chay khoi khung).
const V_GIAY = `<path d="M-30 4 V-22 C-30 -30 -20 -32 -12 -28 L6 -18 C20 -10 38 -12 48 -2 C54 2 52 10 46 10 H-28 Z" fill="#c8553d" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`;
const V_HOP = `<rect x="-26" y="-30" width="52" height="44" rx="6" fill="#ffd84a" stroke="${OL}" stroke-width="5"/><path d="M0 -30 V14 M-26 -8 H26" stroke="#e5484d" stroke-width="6"/>`;
const h_tay = (r)=>[r.x + r.dir*95*r.s, r.y - 100*r.s];
function h_cam_tay(ppl,a,s,hinh){ ppl[a].luc(s,c=>c.hold(hinh)); }
function h_giat(ppl,a,b,s,hinh){ ppl[a].luc(s,c=>{ c.expr("angry"); c.act("giat",1.1); }); ppl[a].luc(s+0.25,c=>c.hold(hinh));
  ppl[b].luc(s+0.25,c=>{ c.hold(null); c.expr("surprised"); }); }
function h_om(ppl,a,b,s,d){ [a,b].forEach(k=>ppl[k].luc(s,c=>{ c.expr("happy"); c.act("hug",d||1.8); })); }
function h_duoi(ppl,truoc,sau,s,x){ const lui = x>ppl[truoc].x ? -240 : 240;
  const deu = c=>120/({elder:70,child:105,baby:60}[c.spec.build]||120);   // cu gia, tre em chay cung toc do nguoi lon
  ppl[truoc].luc(s,c=>{ c.expr("surprised"); c.runTo(x,deu(c)); }); ppl[sau].luc(s+0.3,c=>{ c.expr("angry"); c.runTo(x+lui,deu(c)); }); }
// ---- khong khi va ke chuyen (1.78: hoc cach lam tu video mau, khong lay nhan vat hay hinh cua mau) ----
// nen "tiem" (trong tiem: ke hang, quay) va "mat_tien" (mat tien tiem, o.bien = chu tren bien).
// o.the:"Tiem sach · 14:30" the noi va gio goc tren trai | o.tong:"dem"|"xua"|"am" phu mau ca canh
// o.can:true lam mo phong (dung voi may zoom gan)
// h_bang(fr,t,tieuDe,[["dong luat", M("tu")],...]) bang noi quy, moi dong hien va sang len dung luc doc
// h_giai(fr,t,[["TIEU DE","noi dung ngan", M("tu")],...]) toi da 3 khung giai thich cu lat, hien lan luot
//   (khung che giua man hinh: canh do khong dat bien, khong dat nhan vat)
function nenTiem(bk,kind,chu){
  if(kind==="mat_tien"){ let s=R(0,0,1080,1920,"#aee0f7",0)+R(110,560,860,G-560,"#f6d9a0")+PA("M70 560 H1010 L960 470 H120 Z","#d9603f")
      +R(240,620,600,110,"#2f6b57",1,14)+R(180,800,440,430,"#bfe3f5",1,10)+PA("M180 1015 H620 M400 800 V1230")+R(700,860,200,G-860,"#8a5a3b",1,10)+C_(730,1140,10,"#ffd84a")
      +R(0,G,1080,520,"#cbbfae",0)+PA(`M0 ${G} H1080`); full(bk,s);
    if(chu) box(bk,240,638,600,null,{textAlign:"center",fontSize:Math.min(62,Math.floor(900/chu.length))+"px",fontWeight:800,color:"#ffe9a8",whiteSpace:"nowrap"},chu); return; }
  let s=R(0,0,1080,1920,"#f2d9ae",0); const mau=["#e5484d","#2f86d6","#f0a020","#2f9e8f","#8e4ec6","#fff6e0"];
  for(let h=0;h<4;h++){ const y=520+h*150; for(let i=0,x=80;x<960;i++){ const w=34+((i*37+h*11)%34), c=92+((i*53+h*29)%34); s+=R(x,y+130-c,w,c,mau[(i+h*2)%mau.length],1,5); x+=w+8; } s+=R(60,y+130,960,20,"#8a5a3b",1,6); }
  s+=R(0,1150,1080,G-1150,"#a9744a")+R(0,1140,1080,34,"#8a5a3b",1,8)+R(0,G,1080,520,"#c98d5b",0)+PA(`M0 ${G} H1080`); full(bk,s);
}
const TONG = { dem:"rgba(16,24,70,.42)", xua:"rgba(150,105,50,.36)", am:"rgba(255,150,40,.16)" };
function h_the(sec,chu){ return box(sec,36,118,null,null,{width:"auto",padding:"8px 24px",borderRadius:"40px",zIndex:20,background:"#2a241f",color:"#fff",fontSize:"34px",fontWeight:700,whiteSpace:"nowrap"},"● "+chu); }
function h_bang(p,t,tieu,dong){
  const e=box(p,90,440,900,null,{background:"#2f5d4a",border:"14px solid #8a5a3b",borderRadius:"20px",padding:"28px 36px 36px",color:"#fff",textAlign:"left"},
    `<div data-giu="" style="font-size:54px;font-weight:800;color:#ffe14d;text-align:center;margin-bottom:12px">${tieu}</div>`);
  dong.forEach((d,i)=>{ const r=box(e,0,0,null,null,{position:"relative",left:"0",top:"0",width:"auto",fontSize:"46px",fontWeight:700,lineHeight:1.3,marginTop:"18px",padding:"6px 14px",borderRadius:"12px",opacity:0},`${i+1}. ${d[0]}`);
    di(r,t(d[1]),0.3,{opacity:0,x:-40},{opacity:1,x:0},"power2.out");
    di(r,t(d[1]),0.3,{backgroundColor:"rgba(255,225,77,0)"},{backgroundColor:"rgba(255,225,77,.32)"});
    if(dong[i+1]) di(r,t(dong[i+1][1]),0.3,{backgroundColor:"rgba(255,225,77,.32)"},{backgroundColor:"rgba(255,225,77,0)"}); });
  return e; }
function h_giai(p,t,khung){ return khung.slice(0,3).map((k,i)=>{ const e=box(p,100,420+i*260,880,226,{boxSizing:"border-box",background:"#232a4d",border:"7px solid #fff",borderRadius:"26px",padding:"24px 34px",color:"#fff"},
    `<div data-giu="" style="font-size:44px;font-weight:800;color:#ffe14d">${k[0]}</div><div style="font-size:42px;font-weight:700;line-height:1.3;margin-top:8px">${k[1]}</div>`);
  hien(e,t(k[2])); return e; }); }
// ---- con vat (1.79) ----
// h_thu(p,loai,x,y,w,[o]) ve con vat: x = tam, y = cho dat chan, w = be ngang. o.lat:true quay sang trai; o.mau doi mau than.
//   loai: cho meo ga gacon vit heo trau bo de tho chuot ech rua voi khi ca chim buom
// h_thu_di(el,t,d,dx) di dx px trong d giay, nhun theo buoc | h_thu_nhay(el,t,n,cao) nhay n lan | h_vay(el,t,d) vay duoi
const THU = {
  cho:{m:"#d9a066",tai:"cup",duoi:"cong",mom:1}, meo:{m:"#f5a35c",tai:"nhon",duoi:"dai",rau:1}, heo:{m:"#f79ab0",tai:"nhon",duoi:"xoan",mui:1},
  trau:{m:"#7d7f88",tai:"ngang",sung:"cong",duoi:"chom",mui:1,to:1}, bo:{m:"#fff6e0",tai:"ngang",sung:"nho",duoi:"chom",mui:1,dom:"#8a5a3b",to:1},
  de:{m:"#e9e2d4",tai:"ngang",sung:"nho",duoi:"cut",rau_cam:1}, tho:{m:"#ffffff",tai:"dai",duoi:"tron",rau:1}, chuot:{m:"#b9b3bd",tai:"tron",duoi:"dai",rau:1},
  voi:{m:"#a9b4c2",tai:"quat",duoi:"chom",voi:1,to:1}, khi:{m:"#a8714a",tai:"tron",duoi:"xoan",mat_na:"#f1d0b6"},
};
function thuBon(k,mau){ const c=THU[k], m=mau||c.m; let duoi="", s="";
  duoi = c.duoi==="cong"?PA("M62 120 Q22 112 30 74",null,20)+PA("M62 120 Q22 112 30 74",null,9,m)
    : c.duoi==="dai"?PA("M62 130 Q10 140 18 80 Q22 56 40 62",null,18)+PA("M62 130 Q10 140 18 80 Q22 56 40 62",null,7,m)
    : c.duoi==="xoan"?PA("M62 118 q-34 -2 -26 -24 q10 -18 22 0 q4 14 -14 12",null,9)
    : c.duoi==="chom"?PA("M62 112 Q30 120 30 160",null,9)+C_(30,166,11,OL,0)
    : c.duoi==="tron"?C_(56,126,18,"#fff"):PA("M62 112 L40 90",null,16);
  s+=`<g data-duoi="">${duoi}</g>`;
  [72,100,140,168].forEach(x=>{ s+=R(x-11,150,22,48,m,1,10); });
  s+=`<ellipse cx="118" cy="130" rx="68" ry="44" fill="${m}" stroke="${OL}" stroke-width="6"/>`;
  if(c.dom) s+=`<ellipse cx="96" cy="118" rx="24" ry="17" fill="${c.dom}"/><ellipse cx="130" cy="150" rx="18" ry="12" fill="${c.dom}"/>`;
  const T={ nhon:PA("M140 62 L138 14 L178 42 Z",m)+PA("M228 62 L232 14 L192 42 Z",m),
    cup:PA("M146 46 Q112 40 118 100 Q140 108 156 70 Z","#9a6a3c")+PA("M222 46 Q256 40 250 100 Q228 108 212 70 Z","#9a6a3c"),
    ngang:PA("M142 70 Q104 58 106 84 Q122 98 146 88 Z",m)+PA("M226 70 Q264 58 262 84 Q246 98 222 88 Z",m),
    dai:PA("M160 52 Q136 -34 160 -38 Q184 -34 180 50 Z",m)+PA("M192 50 Q188 -34 212 -38 Q236 -34 212 54 Z",m),
    tron:C_(140,52,27,m)+C_(228,52,27,m)+C_(140,52,13,"#f6c3c8",0)+C_(228,52,13,"#f6c3c8",0),
    quat:PA("M146 56 Q80 20 86 92 Q96 138 150 112 Z",m)+PA("M222 56 Q288 20 282 92 Q272 138 218 112 Z",m) }[c.tai];
  s+=T;
  if(c.sung) s+= c.sung==="cong"?PA("M154 46 Q112 34 112 6 M214 46 Q256 34 256 6",null,16)+PA("M154 46 Q112 34 112 6 M214 46 Q256 34 256 6",null,7,"#e8dcc0")
    : PA("M164 46 L154 16 M204 46 L214 16",null,14)+PA("M164 46 L154 16 M204 46 L214 16",null,6,"#e8dcc0");
  s+=C_(184,86,52,m);
  if(c.mat_na) s+=`<ellipse cx="184" cy="96" rx="36" ry="32" fill="${c.mat_na}"/>`;
  s+=C_(166,78,7,OL,0)+C_(204,78,7,OL,0)+C_(169,75,2.5,"#fff",0)+C_(207,75,2.5,"#fff",0);
  if(c.mui) s+=`<ellipse cx="185" cy="110" rx="30" ry="20" fill="#f6b7bf" stroke="${OL}" stroke-width="5"/>`+C_(174,110,4,OL,0)+C_(196,110,4,OL,0);
  else if(c.voi) s+=PA("M184 96 Q182 152 216 160 Q232 160 228 146",null,32)+PA("M184 96 Q182 152 216 160 Q232 160 228 146",null,21,m);
  else s+=(c.mom?`<ellipse cx="185" cy="108" rx="26" ry="18" fill="#fff6e0"/>`:"")+C_(185,100,7,OL,0)+PA("M172 112 Q179 122 185 112 Q191 122 198 112",null,4);
  if(c.rau) s+=PA("M148 102 L112 94 M148 112 L114 118 M222 102 L258 94 M222 112 L256 118",null,3);
  if(c.rau_cam) s+=PA("M174 134 Q184 166 196 134 Z","#fff",5);
  return {vb:"0 -44 290 248",s,tile:248/290,goc:"62 120"}; }
function thuKhac(k,mau){
  const mat=(x,y)=>C_(x,y,7,OL,0)+C_(x+2,y-3,2.5,"#fff",0);
  if(k==="ga"||k==="gacon"||k==="vit"){ const con=k==="gacon", m=mau||(con?"#ffe14d":k==="vit"?"#ffffff":"#e0803a");
    let s=`<g data-duoi="">${con?"":k==="vit"?PA("M40 96 L14 70 L60 80 Z",m):PA("M44 100 Q0 90 8 40 Q36 50 40 70 Q44 36 70 40 Q56 70 70 92 Z","#2f6b57")}</g>`;
    s+=PA("M82 150 V188 M66 188 H94 M122 150 V188 M108 188 H136",null,9,"#f08a1d")+`<ellipse cx="96" cy="112" rx="62" ry="46" fill="${m}" stroke="${OL}" stroke-width="6"/>`+PA("M62 108 Q92 146 124 112",null,5)+C_(136,66,40,m);
    if(k==="ga") s+=PA("M112 34 Q116 6 130 24 Q140 0 150 24 Q166 12 160 38 Z","#e5322d",5)+PA("M160 92 Q168 118 150 106 Z","#e5322d",4);
    s+= k==="vit"?PA("M166 62 Q204 62 200 78 Q196 90 162 84 Z","#f08a1d",5):PA("M170 60 L196 72 L170 84 Z","#f6a81c",5);
    return {vb:"0 0 210 196",s:s+mat(146,58),tile:196/210,goc:"50 95"}; }
  if(k==="ech"){ const m=mau||"#7fbf4d"; return {vb:"0 0 200 160",tile:0.8,goc:"100 120",
    s:PA("M40 130 Q0 150 20 156 H60 M160 130 Q200 150 180 156 H140",null,16)+PA("M40 130 Q0 150 20 156 H60 M160 130 Q200 150 180 156 H140",null,7,m)+`<ellipse cx="100" cy="102" rx="74" ry="50" fill="${m}" stroke="${OL}" stroke-width="6"/>`+C_(62,48,28,m)+C_(138,48,28,m)+C_(62,46,14,"#fff")+C_(138,46,14,"#fff")+mat(62,48)+mat(138,48)+PA("M58 104 Q100 134 142 104",null,6)}; }
  if(k==="rua"){ const m=mau||"#5f9a4e"; return {vb:"0 0 240 160",tile:2/3,goc:"30 110",
    s:`<g data-duoi="">${PA("M40 112 L12 122 L42 126 Z","#b9d18a",5)}</g>`+[60,86,134,158].map(x=>R(x-12,110,24,40,"#b9d18a",1,10)).join("")+PA("M32 122 C36 20 180 20 186 122 Z",m)+PA("M70 70 L100 52 L134 62 L148 96 L116 112 L80 102 Z",null,5)+C_(200,88,32,"#b9d18a")+mat(208,80)+PA("M200 102 Q212 110 222 98",null,4)}; }
  if(k==="ca"){ const m=mau||"#ff9f1c"; return {vb:"0 0 210 140",tile:2/3,goc:"60 70",
    s:`<g data-duoi="">${PA("M60 70 L10 26 Q26 70 10 114 Z",m)}</g>`+`<ellipse cx="122" cy="70" rx="72" ry="48" fill="${m}" stroke="${OL}" stroke-width="6"/>`+PA("M100 24 Q126 0 150 26",m)+PA("M110 44 Q92 70 110 98",null,5)+C_(160,56,15,"#fff")+mat(163,57)+PA("M186 82 Q174 90 166 82",null,5)}; }
  if(k==="chim"){ const m=mau||"#6fb7e8"; return {vb:"0 0 190 150",tile:150/190,goc:"46 80",
    s:`<g data-duoi="">${PA("M50 80 L6 62 L14 98 Z",m)}</g>`+PA("M84 122 V144 M108 122 V144",null,7,"#f08a1d")+C_(98,80,48,m)+PA("M66 76 Q92 130 122 86 Q96 98 66 76 Z","#fff6e0",5)+PA("M140 66 L176 78 L140 92 Z","#f6a81c",5)+mat(116,62)}; }
  if(k==="buom"){ const m=mau||"#f7a8c0"; return {vb:"0 0 180 150",tile:150/180,goc:"90 75",
    s:`<g data-duoi="">${PA("M86 70 C20 -10 -6 60 76 80 C10 96 40 168 88 96 Z",m)+PA("M94 70 C160 -10 186 60 104 80 C170 96 140 168 92 96 Z",m)}</g>`+`<ellipse cx="90" cy="82" rx="10" ry="40" fill="${OL}"/>`+PA("M86 44 Q76 20 66 18 M94 44 Q104 20 114 18",null,5)}; }
  return null; }
const THU_CO = { chuot:0.8 };
// V_THU(loai,[be ngang],[mau]) chuoi SVG con vat quanh goc 0,0 de nhan vat be: ppl[ma].luc(s, c => c.cradle(V_THU("meo")))
function V_THU(loai,w,mau){ const d=THU[loai]?thuBon(loai,mau):thuKhac(loai,mau); if(!d) throw new Error("V_THU: khong co con vat "+loai);
  const [x0,y0,W,H]=d.vb.split(" ").map(Number), k=(w||92)/W; return `<g transform="scale(${k}) translate(${-(x0+W/2)} ${-(y0+H/2)})">${d.s}</g>`; }
// h_cong_ngo(p,x,y,w) cong nha co mai ngoi (x = tam, y = chan cong, w = be ngang): dat o bk de nhan vat dung truoc
const h_cong_ngo = (p,x,y,w)=>gd(p,x-w/2,y-w,w,w,
  R(30,110,60,290,"#d98a5f")+R(310,110,60,290,"#d98a5f")+PA("M30 170 H90 M30 240 H90 M30 310 H90 M310 170 H370 M310 240 H370 M310 310 H370",null,4)
  +R(90,190,70,190,"#7a5236")+R(240,190,70,190,"#7a5236")+PA("M108 190 V380 M140 190 V380 M258 190 V380 M290 190 V380",null,4)
  +PA("M0 112 Q200 40 400 112 L368 62 Q200 6 32 62 Z","#c8452f")+R(20,110,360,30,"#8a5a3b",1,6),"0 0 400 400");
function h_thu(p,loai,x,y,w,o){ o=o||{}; const d=THU[loai]?thuBon(loai,o.mau):thuKhac(loai,o.mau);
  if(!d) throw new Error("h_thu: khong co con vat "+loai);
  const h=w*d.tile, e=gd(p,x-w/2,y-h,w,h,d.s,d.vb); e.__duoi=d.goc; e.__lat=o.lat?-1:1;
  if(o.lat) e.firstChild.style.transform="scaleX(-1)"; return e; }
function h_thu_di(e,t,d,dx){ h_tha(e); di(e,t,d,{x:0},{x:dx},"none"); for(let k=0;k*0.3<d-0.29;k++){ di(e,t+k*0.3,0.14,{y:0},{y:-16},"power1.out"); di(e,t+k*0.3+0.15,0.14,{y:-16},{y:0},"power1.in"); } return e; }
function h_thu_nhay(e,t,n,cao){ cao=cao||110; for(let k=0;k<(n||2);k++){ di(e,t+k*0.5,0.24,{y:0},{y:-cao},"power2.out"); di(e,t+k*0.5+0.25,0.22,{y:-cao},{y:0},"power2.in"); } return e; }
function h_vay(e,t,d){ const g=e.querySelector("[data-duoi]"); if(!g) return e;
  for(let k=0;k*0.3<d-0.29;k++){ di(g,t+k*0.3,0.14,{rotation:-13,svgOrigin:e.__duoi},{rotation:13,svgOrigin:e.__duoi}); di(g,t+k*0.3+0.15,0.14,{rotation:13,svgOrigin:e.__duoi},{rotation:-13,svgOrigin:e.__duoi}); } return e; }
// ---- khai bao canh ----
const AI = { "anh-tuan":[2.05,1620], "ong-bay":[2.05,1590], "ba-sau":[2.05,1570], "co-giao-hoa":[2.05,1620], "be-an":[2.1,1590], "be-mai":[2.1,1590],
  "anh-duc":[2.05,1620], "chi-nam":[2.05,1620], "anh-khoa":[2.05,1620], "bac-si-minh":[2.05,1620], "can-bo-thu":[2.05,1620],
  "be-bo":[2.05,1760], "be-na":[2.05,1760], "be-tin":[2.1,1590], "ban-khoi":[2.05,1620], "ban-vy":[2.05,1620], "anh-huy":[2.05,1620], "chi-thao":[2.05,1620], "chu-tam":[2.05,1620], "co-ut":[2.05,1620], "bac-hai":[2.05,1620], "ba-tu":[2.05,1590], "cu-loi":[2.05,1590] };
function canh(id, o){
  const {bk,fr}=lop(id), ppl={}, M=(w)=>{ if(typeof w==="number") return w; const p=w.split("#"); return m(id,p[0],+(p[1]||1)); }, t=(w)=>at(id,M(w));
  if(o.nen==="tiem"||o.nen==="mat_tien") nenTiem(bk,o.nen,o.bien); else nen(bk,o.nen||"pho");
  if(o.can) bk.style.filter="blur(9px)";
  if(!o.tinh && ["pho","chieu","cho","ruong"].includes(o.nen||"pho")) h_nenDong(id);
  (o.nguoi||[]).forEach(a=>{ let [who,x,q={}]=a; const s=q.s||(AI[who]||AI["anh-duc"])[0]*((o.nguoi.length>2)?0.86:1), y=q.y||(AI[who]||AI["anh-duc"])[1];
    x=Math.max(250,Math.min(830,x)); if(who==="chi-nam") x=Math.max(300,Math.min(770,x)); const k=nv(id,who,q.tu!=null?q.tu:x,y,s,q.dir||(x<540?1:-1)); ppl[who]=k;
    if(q.tu!=null) k.luc(0,c=>c.walkTo(x));
    if(q.expr) k.luc(0.05,c=>c.expr(q.expr));
    if(q.act) k.luc(q.luc||0.4,c=>c.act(q.act,Math.max(1,VIS[id]-(q.luc||0.4))));
    if(q.play) k.luc(q.luc||0.2,c=>c.play(q.play,Math.max(1,VIS[id]-(q.luc||0.2))));
    if(q.doi) k.luc(M(q.doi[0]), c=>c.expr(q.doi[1]));
  });
  if(o.tong) box(fr,0,0,1080,1920,{background:TONG[o.tong]||o.tong});   // phu truoc ve(): nhan vat bi phu, bang va khung ve sau thi khong
  if(o.ve) o.ve({bk,fr,t,M,id,ppl,d:VIS[id]});
  if(o.the) h_the(fr.parentElement,o.the);
  // canh co lia: nhan dat tren section (khong theo may) de dung yen cho doc duoc
  const cho=o.lia?fr.parentElement:fr;
  (o.nhan||[]).forEach(a=>{ const [txt,y,w,q={}]=a; const e=nhan(cho,q.x||540,y,txt,{co:Math.min(q.co||60,Math.floor(1350/txt.length)),rong:980,nen:q.nen||"#ffe14d",mau:q.mau});
    if(w!=null && w!==0) hien(e,t(w)); else nay(e,at(id,0.15),1.1); });
  const c=o.cam||[1.0,1.05,540,1000], w2=o.luc2!=null?M(o.luc2):VIS[id]*0.5;
  if(o.lia){ const [a,b,z,x0,x1,y]=o.lia; e_lia(id,M(a),M(b),z,x0,x1,y==null?1100:y); return; }
  cam(id, o.may ? o.may.map(a=>[M(a[0]),a[1],a[2],a[3]]) : [[0,c[0]],[w2,c[1],c[2],c[3]]]);
}
