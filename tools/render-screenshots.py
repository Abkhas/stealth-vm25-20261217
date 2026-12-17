#!/usr/bin/env python3
"""Render the 4 judge screenshots (1024x640) for YOUR SCENT
ARRIVES BEFORE YOU. PIL mirrors game/scene.js: bright noon,
huge wardens, mint safe upwind, one thick pink scent ribbon."""
from PIL import Image, ImageDraw, ImageFont
import math, os

OUT = os.path.join(os.path.dirname(__file__), "..", "screenshots")
os.makedirs(OUT, exist_ok=True)
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def f(sz, bold=True): return ImageFont.truetype(B if bold else R, sz)
INK=(43,30,16); CREAM=(255,248,230); SAND=(242,214,158); SAND2=(232,196,134)
TEAL=(10,105,100); RED=(198,44,24); ORG=(246,128,20); GOLD=(233,178,36)
GREEN=(44,128,72); MINT=(191,232,200); PINK=(240,90,140)
FOOT="36 GARDENS x 4 WINDS = 144 LEVELS · 9 DISTRICTS · 9 NOSE KINDS · 432 MEDALS · BOT 144/144 UNSEEN"

def pill(d,x,y,text,sz=15,bg=CREAM,fg=INK):
    w=d.textlength(text,font=f(sz))+22
    d.rounded_rectangle([x-w/2,y,x+w/2,y+sz+13],9,fill=bg,outline=INK,width=2)
    d.text((x-w/2+11,y+5),text,font=f(sz),fill=fg); return w

def floor(d,x0,y0,x1,y1):
    for ty in range(y0,y1,46):
        for tx in range(x0,x1,46):
            c=SAND if ((tx//46+ty//46)%2) else SAND2
            d.rectangle([tx,ty,min(tx+46,x1),min(ty+46,y1)],fill=c)

def safe_wash(im,px,py,wind):
    ov=Image.new("RGBA",im.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
    # mint half-plane upwind of the player, clipped to playfield
    pts=[]
    for (x,y) in [(0,54),(724,54),(724,594),(0,594)]:
        along=(x-px)*math.cos(wind)+(y-py)*math.sin(wind)
        pts.append((x,y,along))
    # simple: big rotated rectangle via polygon corners
    nx,ny=math.cos(wind+math.pi/2),math.sin(wind+math.pi/2)
    dx,dy=math.cos(wind),math.sin(wind)
    poly=[(px+nx*800,py+ny*800),(px-nx*800,py-ny*800),
          (px-nx*800-dx*900,py-ny*800-dy*900),(px+nx*800-dx*900,py+ny*800-dy*900)]
    od.polygon(poly,fill=(110,220,150,88))
    im.alpha_composite(ov)
    d=ImageDraw.Draw(im)
    d.line([(px+nx*700,py+ny*700),(px-nx*700,py-ny*700)],fill=GREEN,width=4)

def plume(im,px,py,wind,length=270,half=86,label=None):
    ov=Image.new("RGBA",im.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
    ex,ey=px+math.cos(wind)*length,py+math.sin(wind)*length
    nx,ny=math.cos(wind+math.pi/2),math.sin(wind+math.pi/2)
    pts=[(px,py)]
    for i in range(1,21):
        t=i/20; w=16+(half-16)*math.sin(t*math.pi*0.72)
        pts.append((px+math.cos(wind)*length*t+nx*w,py+math.sin(wind)*length*t+ny*w))
    for i in range(19,-1,-1):
        t=i/20; w=16+(half-16)*math.sin(t*math.pi*0.72)
        pts.append((px+math.cos(wind)*length*t-nx*w,py+math.sin(wind)*length*t-ny*w))
    od.polygon(pts,fill=(240,90,140,112))
    od.line(pts+[pts[0]],fill=(214,58,114,255),width=3)
    im.alpha_composite(ov)
    if label:
        d=ImageDraw.Draw(im)
        mx,my=px+math.cos(wind)*length*0.52,py+math.sin(wind)*length*0.52
        pill(d,mx,my-15,label,16,(255,227,238),(140,20,64))

def cone(im,x,y,dir_,length=168,half=0.5):
    ov=Image.new("RGBA",im.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
    pts=[(x,y)]+[(x+length*math.cos(dir_-half+2*half*i/24),
                  y+length*math.sin(dir_-half+2*half*i/24)) for i in range(25)]
    od.polygon(pts,fill=(246,170,30,58))
    od.line([pts[0],pts[1]],fill=(198,44,24,220),width=3)
    od.line([pts[0],pts[-1]],fill=(198,44,24,220),width=3)
    im.alpha_composite(ov)

def hedge(d,x,y,w,h):
    d.rounded_rectangle([x,y,x+w,y+h],20,fill=(62,138,58),outline=INK,width=3)
    for i in range(int(w*h/900)):
        cx,cy=x+14+(i*47)%max(20,w-28),y+12+(i*31)%max(16,h-24)
        d.ellipse([cx-8,cy-8,cx+8,cy+8],fill=(87,168,78))
    for j in range(int(w/34)):
        cx,cy=x+20+j*34,y+h/2+(8 if j%2 else -8)
        d.ellipse([cx-5,cy-5,cx+5,cy+5],fill=(246,200,216))

def awning(d,x,y,w,h,c1,c2):
    for i in range(6):
        d.rectangle([x+w*i/6,y,x+w*(i+1)/6,y+h],fill=c1 if i%2 else c2)
    d.rectangle([x,y,x+w,y+h],outline=INK,width=3)

def crate(d,x,y,s=56):
    d.rectangle([x,y,x+s,y+s],fill=(172,118,62),outline=INK,width=3)
    d.line([(x,y),(x+s,y+s)],fill=(120,78,36),width=3)
    d.line([(x+s,y),(x,y+s)],fill=(120,78,36),width=3)

def fountain(d,x,y,r=52):
    d.ellipse([x-r,y-r,x+r,y+r],fill=(126,200,227),outline=INK,width=3)
    d.ellipse([x-r*0.55,y-r*0.55,x+r*0.55,y+r*0.55],fill=(191,232,245),outline=INK,width=3)
    d.ellipse([x-10,y-10,x+10,y+10],fill=GOLD,outline=INK,width=2)

def warden(d,x,y,dir_,color,hat,sniff=0,dozing=False):
    d.ellipse([x-36,y+26,x+36,y+44],fill=(190,160,110))
    d.ellipse([x-38,y-38,x+38,y+38],fill=color,outline=INK,width=3)
    d.ellipse([x-21,y-27,x+21,y+15],fill=(255,217,176),outline=INK,width=3)
    d.pieslice([x-24,y-38,x+24,y+10],180,360,fill=hat,outline=INK,width=3)
    d.rectangle([x-30,y-16,x+30,y-9],fill=hat,outline=INK,width=2)
    nx,ny=x+math.cos(dir_)*24,y-4+math.sin(dir_)*14
    d.ellipse([nx-8,ny-8,nx+8,ny+8],fill=(242,166,90),outline=INK,width=2)
    d.ellipse([x-11,y-11,x-5,y-5],fill=INK); d.ellipse([x+5,y-11,x+11,y-5],fill=INK)
    if dozing: d.text((x+28,y-42),"z z",font=f(22),fill=(38,74,118))
    if sniff>0:
        d.arc([x-48,y-54,x+48,y+42],200,290,fill=(216,216,216),width=7)
        d.arc([x-48,y-54,x+48,y+42],200,200+90*min(1,sniff),
              fill=RED if sniff>0.7 else ORG,width=7)

def player(d,x,y):
    d.ellipse([x-34,y+24,x+34,y+42],fill=(190,160,110))
    d.ellipse([x-36,y-36,x+36,y+36],fill=TEAL,outline=INK,width=3)
    d.ellipse([x-19,y-27,x+19,y+11],fill=(255,217,176),outline=INK,width=3)
    d.pieslice([x-21,y-37,x+21,y+5],180,360,fill=(18,63,60),outline=INK,width=3)
    d.rounded_rectangle([x+16,y+2,x+36,y+32],6,fill=(255,92,150),outline=INK,width=3)
    d.rectangle([x+21,y-6,x+31,y+3],fill=GOLD,outline=INK,width=2)

def header(d,level,place,purse,wary=True):
    d.rectangle([0,0,1024,54],fill=(43,30,16))
    d.text((14,6),"YOUR SCENT ARRIVES BEFORE YOU",font=f(19),fill=(246,183,60))
    d.text((14,32),level,font=f(14),fill=CREAM)
    d.text((452,6),place,font=f(14),fill=CREAM)
    pill(d,560,30,"1 Steal $500 vial   2 Out unseen",13)
    d.text((812,6),purse,font=f(22),fill=(246,183,60))
    pill(d,955,10,"WARY" if wary else "CALM",16,RED if wary else GREEN,(255,255,255))

def footer(d):
    d.rectangle([0,594,1024,640],fill=(43,30,16))
    d.text((14,598),"WASD move · Shift sprint (plume widens) · C crouch · 1-6 tools · E exit · G almanac · T next wind · R retry",font=f(14),fill=CREAM)
    d.text((14,618),FOOT,font=f(16),fill=(246,183,60))

def rail(d,smelled,peak,veer="Wind veers in 6.2s — safe side moves."):
    x=736
    d.rectangle([x,54,1024,594],fill=(255,243,214))
    d.text((x+14,66),"NEXT MOVE",font=f(20),fill=INK)
    opts=[("1  SPRINT UPWIND · 4s","mint side · plume trails behind",(223,243,226)),
          ("2  WASH · $16","plume 3m · lose the $60 medal",CREAM),
          ("3  CEDAR SMOKE · $22","they sneeze · search +2s after",(255,233,214))]
    for i,(a,b,c) in enumerate(opts):
        y=96+i*58
        d.rounded_rectangle([x+12,y,x+276,y+50],8,fill=c,outline=INK,width=2)
        d.text((x+22,y+6),a,font=f(16),fill=INK)
        d.text((x+22,y+28),b,font=f(14,False),fill=INK)
    d.text((x+14,286),"PETRA VANE, MASTER NOSE",font=f(17),fill=INK)
    d.text((x+14,310),"names the vial in 2.8s downwind.",font=f(15,False),fill=INK)
    d.text((x+14,332),veer,font=f(14,False),fill=INK)
    d.rectangle([x+14,360,x+274,380],fill=(232,232,232),outline=INK,width=2)
    d.rectangle([x+14,360,x+14+260*smelled/100,380],fill=RED if smelled>70 else ORG)
    d.text((x+14,388),f"SMELLED {smelled}% · peak {peak}%",font=f(15),fill=INK)
    d.text((x+14,420),"TOOLS · priced, each with a loss",font=f(15),fill=INK)
    tools=["1 Wash $16","2 Cedar $22","3 Onion $28","4 Rose $35","5 Coat $44","6 Key $55"]
    for i,t in enumerate(tools):
        tx,ty=x+12+(i%2)*134,444+(i//2)*42
        d.rounded_rectangle([tx,ty,tx+128,ty+36],7,fill=CREAM,outline=INK,width=2)
        d.text((tx+8,ty+9),t,font=f(13),fill=INK)

def banner(d,text,y=64):
    w=d.textlength(text,font=f(21))+36
    d.rounded_rectangle([362-w/2,y,362+w/2,y+40],10,fill=RED,outline=INK,width=3)
    d.text((362-w/2+18,y+8),text,font=f(21),fill=(255,255,255))

def garden(im,player_xy,wind,wardens,plume_len=270,label="YOUR SCENT → 9m"):
    d=ImageDraw.Draw(im)
    floor(d,0,54,724,594)
    safe_wash(im,player_xy[0],player_xy[1],wind)
    d=ImageDraw.Draw(im)
    awning(d,36,116,190,40,RED,CREAM); awning(d,500,110,190,40,TEAL,CREAM)
    for c in [(40,240,190,52),(300,300,170,52),(520,240,170,52),
              (90,430,180,52),(470,470,190,52)]:
        hedge(d,*c)
    crate(d,268,392); crate(d,596,340); fountain(d,640,520)
    pill(d,640,566,"FOUNTAIN GATE · EXIT",14,MINT)
    plume(im,player_xy[0],player_xy[1],wind,plume_len,86,label)
    d=ImageDraw.Draw(im)
    for (x,y,dir_,col,hat,sniff,doz,name) in wardens:
        cone(im,x,y,dir_)
    d=ImageDraw.Draw(im)
    for (x,y,dir_,col,hat,sniff,doz,name) in wardens:
        warden(d,x,y,dir_,col,hat,sniff,doz)
        pill(d,x,y+44,name,13)
    player(d,*player_xy)
    pill(d,player_xy[0],player_xy[1]+44,"you · $500 vial on your back",13)
    sx=player_xy[0]-math.cos(wind)*150; sy=player_xy[1]-math.sin(wind)*150
    pill(d,max(90,min(634,sx)),max(62,sy-15),"SAFE — UPWIND",15,GREEN,(255,255,255))

# 1 — cover: level 65, East wind, near miss 87%
im=Image.new("RGBA",(1024,640),CREAM)
garden(im,(190,415),0,[
    (140,235,0.4,TEAL,(6,66,63),0,False,"Odo · turns in 3.1s"),
    (365,225,1.4,(116,54,140),(70,32,92),0,True,"Bram · dozing"),
    (600,235,2.6,(38,74,118),(22,48,79),0,False,"Tove · watching"),
    (505,415,3.14,RED,(122,22,8),0.87,False,"Petra Vane · names it in 2.8s"),
    (130,530,-0.6,GREEN,(26,82,48),0.3,False,"Mireille · sniffing")])
d=ImageDraw.Draw(im); header(d,"LEVEL 65 OF 144","Fountain Market · East wind","$118")
pill(d,362,62,"Your scent arrives 9m before you — stay upwind",17,(43,30,16),(246,183,60))
banner(d,"NEAR MISS 87% — a sneeze, heard not seen",102)
rail(d,87,87); footer(d)
im.convert("RGB").save(os.path.join(OUT,"1-your-scent-arrives.png"))

# 2 — the wind veers south: safe side moves
im=Image.new("RGBA",(1024,640),CREAM)
garden(im,(330,255),math.pi/2,[
    (140,255,0.4,TEAL,(6,66,63),0,False,"Odo · patrolling"),
    (570,240,2.2,(184,134,11),(122,90,8),0,False,"Sabel · lantern cone"),
    (345,500,-1.57,RED,(122,22,8),0.62,False,"Petra Vane · sniffing"),
    (605,420,3.4,(140,44,80),(92,28,52),0,False,"Rune · turns fast"),
    (130,520,-0.4,GREEN,(26,82,48),0,False,"Mireille · sniffing")],
    plume_len=250,label="YOUR SCENT ↓ 10m")
d=ImageDraw.Draw(im); header(d,"LEVEL 97 OF 144","The Pink Ribbon · South wind","$96")
pill(d,362,62,"The wind veered — yesterday's safe corner is downwind",16,(43,30,16),(246,183,60))
banner(d,"WIND VEERS IN 3s — MOVE UPWIND",102)
rail(d,62,74,"Wind veers in 2.8s — safe side moves."); footer(d)
im.convert("RGB").save(os.path.join(OUT,"2-the-wind-veers.png"))

# 3 — almanac: 9 noses, 6 priced tools, 4 winds
im=Image.new("RGBA",(1024,640),CREAM); d=ImageDraw.Draw(im)
d.rectangle([0,0,1024,594],fill=(255,243,214))
header(d,"ALMANAC","The House of Noses · 9 kinds","$118",wary=False)
d.text((28,68),"NINE NOSES — learn the trait, plan the route",font=f(24),fill=INK)
noses=[("Petra Vane","Master Nose · names it in 2.8s",RED),
       ("Sniffer","smells the plume 2x as far",GREEN),
       ("Lantern","wide bright cone",GOLD),
       ("Dozer","sleeps, wakes on a sneeze",(116,54,140)),
       ("Watcher","cone never moves",(38,74,118)),
       ("Searcher","sniff meter decays slowest",ORG),
       ("Sweeper","turns fast, in place",(140,44,80)),
       ("Vialkeeper","reaches scent before it fades",(68,85,102)),
       ("Patroller","loops a fixed beat",TEAL)]
for i,(n,t,c) in enumerate(noses):
    x,y=28+(i%3)*330,108+(i//3)*86
    d.rounded_rectangle([x,y,x+314,y+74],10,fill=CREAM,outline=INK,width=2)
    d.ellipse([x+14,y+14,x+60,y+60],fill=c,outline=INK,width=3)
    d.ellipse([x+30,y+30,x+44,y+44],fill=(242,166,90),outline=INK,width=2)
    d.text((x+72,y+10),n,font=f(18),fill=INK)
    d.text((x+72,y+36),t,font=f(14,False),fill=INK)
d.text((28,378),"SIX TOOLS — priced, each with a loss",font=f(22),fill=INK)
tools=[("Wash $16","plume 3m · lose $60 medal"),("Cedar $22","sneeze · search +2s"),
       ("Onion $28","kitchen scent · slow"),("Rose $35","plume misdirects · ring 3"),
       ("Coat $44","5s scentless · loud sneeze"),("Key $55","side gate · chime tolls")]
for i,(n,t) in enumerate(tools):
    x,y=28+(i%3)*330,414+(i//3)*62
    d.rounded_rectangle([x,y,x+314,y+52],9,fill=(223,243,226),outline=INK,width=2)
    d.text((x+14,y+6),n,font=f(17),fill=INK)
    d.text((x+14,y+28),t,font=f(14,False),fill=INK)
pill(d,512,548,"4 winds: plume 9m → 12m · veer 18s → 14s · naming 2.8s → 2.2s",16,MINT)
footer(d); im.convert("RGB").save(os.path.join(OUT,"3-house-of-noses.png"))

# 4 — debrief: out unseen, report card
im=Image.new("RGBA",(1024,640),CREAM); d=ImageDraw.Draw(im)
floor(d,0,54,724,594)
d.rectangle([724,54,1024,594],fill=(255,243,214))
header(d,"DEBRIEF · LEVEL 65","Fountain Market · East wind","$118",wary=False)
awning(d,36,116,190,40,RED,CREAM); awning(d,500,110,190,40,TEAL,CREAM)
hedge(d,40,240,190,52); hedge(d,300,300,170,52); hedge(d,520,240,170,52)
hedge(d,90,430,180,52); hedge(d,470,470,190,52); fountain(d,640,520)
warden(d,140,235,0.4,TEAL,(6,66,63)); pill(d,140,279,"Odo · patrolling",13)
warden(d,365,225,1.4,(116,54,140),(70,32,92),0,True); pill(d,365,269,"Bram · dozing",13)
warden(d,600,235,2.6,(38,74,118),(22,48,79)); pill(d,600,279,"Tove · watching",13)
plume(im,190,415,0,270,86,"where your scent went")
d=ImageDraw.Draw(im)
warden(d,505,415,3.14,RED,(122,22,8),0.2)
pill(d,505,459,"Petra · wrong corner",13)
player(d,640,430); pill(d,640,474,"you · out unseen",13)
pill(d,640,566,"FOUNTAIN GATE · EXIT",14,MINT)
banner(d,"OUT UNSEEN — never noticed",84)
pill(d,362,140,"Peak smelled 58% · near miss once · $0 spent",16,MINT)
x=736
d.text((x+14,80),"REPORT CARD",font=f(22),fill=INK)
rows=[("Vial kept","$500"),("Peak smelled","58%"),("Near misses","1"),
      ("Tools spent","$0"),("Medals","3 of 3"),("Watch","CALM")]
for i,(a,b) in enumerate(rows):
    y=124+i*52
    d.rounded_rectangle([x+12,y,x+276,y+42],8,fill=CREAM,outline=INK,width=2)
    d.text((x+22,y+10),a,font=f(16),fill=INK)
    d.text((x+196,y+10),b,font=f(16),fill=GREEN)
d.text((x+14,452),"“I smelled jasmine.",font=f(16,False),fill=INK)
d.text((x+14,476),"I never smelled you.”",font=f(16,False),fill=INK)
d.text((x+14,504),"— Petra Vane, Master Nose",font=f(14,False),fill=INK)
pill(d,x+144,540,"BOT 144/144 UNSEEN",15,GREEN,(255,255,255))
footer(d); im.convert("RGB").save(os.path.join(OUT,"4-out-unseen.png"))
print("rendered 4 screenshots")
