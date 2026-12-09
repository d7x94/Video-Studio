# Dung: python3 sheet.py PROJECT ra.jpg s01 s08 ... : moi canh mot hang khung chup
import sys, glob
from PIL import Image, ImageDraw
P=sys.argv.pop(1)
rows=[]
for sid in sys.argv[2:]:
    fs=sorted(f for f in glob.glob(f"{P}/canh/{sid}/snaps/*.png") if "contact" not in f)
    ims=[Image.open(f).convert("RGB").resize((270,480)) for f in fs]
    r=Image.new("RGB",(270*max(1,len(ims)),480),"black")
    for i,m in enumerate(ims): r.paste(m,(270*i,0))
    ImageDraw.Draw(r).text((6,6),sid,fill="black")
    rows.append(r)
W=max(r.width for r in rows)
s=Image.new("RGB",(W,len(rows)*486),"gray")
for i,r in enumerate(rows): s.paste(r,(0,i*486))
s.save(sys.argv[1],quality=85)
