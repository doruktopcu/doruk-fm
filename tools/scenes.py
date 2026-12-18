"""Draw the window, road and rooftop views, Hacettepe and the castle, from the skyline plates.

    python3 tools/scenes.py docs docs      (needs numpy and Pillow)
"""
import sys,math,random
import numpy as np
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter,ImageFont
D=Path(sys.argv[1]);OUT=Path(sys.argv[2]);W,H=887,444
hx=lambda s:tuple(int(s[i:i+2],16) for i in (1,3,5))
NIGHT=Image.open(D/'ankara.webp').convert('RGB');DAY=Image.open(D/'ankara-day.webp').convert('RGBA')
def ramp(v,st):
    p=[a for a,_ in st];c=np.array([hx(b) for _,b in st],float)
    return np.stack([np.interp(v,p,c[:,i]) for i in range(3)],-1)
def indigo():
    a=np.asarray(NIGHT).astype(float)/255;L=a@[.3,.59,.11];w=np.clip((a[...,0]-a[...,2]-.05)/.2,0,1)[...,None]
    c=ramp(L,[(0,'#04051a'),(.05,'#080b29'),(.12,'#131a45'),(.3,'#34427e'),(.5,'#6f7cb0'),(.9,'#e8e2dc')])
    o=c*(1-w)+a*255*w;al=np.asarray(DAY)[...,3]
    return Image.fromarray(np.dstack([o,al]).clip(0,255).astype('uint8'),'RGBA')
PL={'night':indigo(),'day':DAY}
yy,xx=np.mgrid[0:H,0:W].astype(float)
BAYER=np.tile(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47,(H//4+1,W//4+1))[:H,:W]
class Scene:
    def __init__(s,t): s.t=t;s.n=t=='night';s.im=Image.new('RGBA',(W,H),(0,0,0,0));s.d=ImageDraw.Draw(s.im);s.over=[]
    def c(s,n,d): return hx(n if s.n else d)+(255,)
    def poly(s,p,n,d): s.d.polygon([(round(x),round(y)) for x,y in p],fill=s.c(n,d))
    def line(s,p,n,d,w=1): s.d.line([(round(x),round(y)) for x,y in p],fill=s.c(n,d),width=w)
    def rect(s,x0,y0,x1,y1,n,d): s.d.rectangle((round(x0),round(y0),round(x1),round(y1)),fill=s.c(n,d))
    def ell(s,x0,y0,x1,y1,n,d): s.d.ellipse((round(x0),round(y0),round(x1),round(y1)),fill=s.c(n,d))
    def mask(s,p):
        m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon([(round(x),round(y)) for x,y in p],fill=255);return np.asarray(m)>0
    def shade(s,m,v,stn,std,levels=9):
        # dithered tone, so gradients keep the texture of pixel art
        v=np.clip(v+BAYER/levels,0,1);v=np.round(v*levels)/levels
        a=np.array(s.im);a[m,:3]=ramp(v,stn if s.n else std)[m];a[m,3]=255
        s.im=Image.fromarray(a);s.d=ImageDraw.Draw(s.im)
    def glow(s,x,y,rx,ry,col,k,solid=True):
        if not s.n:return
        g=np.exp(-(((xx-x)/rx)**2+((yy-y)/ry)**2)*2)*k;g=np.clip(g+BAYER*.05*(g>.03),0,1)
        a=np.array(s.im).astype(float);on=a[...,3:]>0
        a[...,:3]=np.where(on,a[...,:3]+(np.array(hx(col))-a[...,:3])*g[...,None],a[...,:3])
        s.im=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA');s.d=ImageDraw.Draw(s.im)
    def plate(s,box,scale,x,y,flip=False,fade=0,soft=False):
        p=PL[s.t].crop(box)
        if flip:p=p.transpose(Image.FLIP_LEFT_RIGHT)
        p=p.resize((round(p.width*scale),round(p.height*scale)),Image.LANCZOS)
        if soft:   # feathered oval, so a pasted hill has no visible edge
            a=np.array(p).astype(float);v,u=np.mgrid[-1:1:p.height*1j,-1:1:p.width*1j]
            a[...,3]*=np.clip((1-np.sqrt(u*u+v*v))/.45,0,1);p=Image.fromarray(a.astype('uint8'))
        if fade:
            a=np.array(p);a[...,3]=(a[...,3]*np.clip(np.arange(p.height)/fade,0,1)[:,None]).astype('uint8');p=Image.fromarray(a)
        s.im.alpha_composite(p,(max(0,round(x)),max(0,round(y))),(max(0,-round(x)),max(0,-round(y))));s.d=ImageDraw.Draw(s.im)
    def tree(s,x,y,r,seed,lit=0,tones=None):
        R=random.Random(seed)
        for i in range(int(r*7)):
            a=R.random()*6.28;q=r*math.sqrt(R.random());px=x+q*math.cos(a);py=y+q*.85*math.sin(a);k=1+R.random()*r*.16
            h=(y-py)/r+ (px-x)/r*(.5 if lit>0 else -.5)+R.random()*.5
            if i<r*3:n,d='#080b28','#4d7c50'
            elif h>.75:n,d=('#b9762f' if lit and R.random()<.55 else '#2c376c'),'#a9c977'
            elif h>.2:n,d='#1a2250','#82aa64'
            else:n,d='#0d1234','#5d8a55'
            if tones:n,d=tones[0 if i<r*3 else 3 if h>.75 else 2 if h>.2 else 1]
            s.ell(px-k,py-k*.8,px+k,py+k*.8,n,d)
    def house(s,x,y,w,h,seed,fl=3,cols=3,side=.25):
        R=random.Random(seed);sw=w*side
        s.rect(x,y,x+w,y+h,'#26305f','#ecd3a6');s.rect(x+w-sw,y,x+w,y+h,'#171e47','#cfae84')
        s.rect(x-2,y-2,x+w+2,y,'#46528a','#cf7a54');s.rect(x+w*.3,y-7,x+w*.45,y-3,'#2d376a','#b98a6a')
        for f in range(fl):
            for c in range(cols):
                wx=x+w*(1-side)*(c+.28)/cols;wy=y+h*(f+.25)/fl;ww=max(2,w*(1-side)/cols*.5);wh=max(2,h/fl*.45)
                on=R.random()<.6
                s.rect(wx-1,wy-1,wx+ww+1,wy+wh+1,'#10153a','#fff4dc')
                s.rect(wx,wy,wx+ww,wy+wh,'#ffae42' if on else '#1b2452','#86b3c6')
                if ww>5:s.line([(wx+ww/2,wy),(wx+ww/2,wy+wh)],'#7a4418' if on else '#10153a','#e9f2f0')
    def save(s,n):
        im=s.im.resize((W*2,H*2),Image.NEAREST)
        for o in s.over:im.alpha_composite(o)
        im.crop((0,0,1774,887)).save(OUT/f'{n}-{s.t}.webp',quality=86,method=6)

def window(t):
    s=Scene(t)
    s.plate((524,120,1774,887),.27,453,218-380*.27)
    s.plate((150,535,390,640),.27,490,228-8,soft=True)
    hacettepe(s,1120,526,146,3,INDIGO,8)
    s.plate((700,625,1500,870),.46,453,276,fade=10)
    s.rect(453,380,840,384,'#04051a','#5d8a55')
    # hanging branch
    R=random.Random(11)
    def leaf(x,y,a,l):
        ex,ey=x+l*math.cos(a),y+l*math.sin(a);nx,ny=-math.sin(a)*l*.3,math.cos(a)*l*.3;mx,my=x+(ex-x)*.42,y+(ey-y)*.42
        k=R.randrange(3)
        s.poly([(x,y),(mx+nx,my+ny),(ex,ey),(mx-nx,my-ny)],('#27316a','#36437e','#1c2552')[k],('#6f9a55','#8bb565','#587f4b')[k])
        s.line([(x,y),(ex,ey)],'#56639c','#b4cf80')
    for pts in ([(822,44),(780,58),(735,66),(690,62),(652,72)],[(822,66),(790,84),(760,104),(738,108)],[(822,92),(800,116),(786,138)]):
        s.line(pts,'#1b2250','#7a6446',2)
        for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
            for k in range(4):
                u=(k+.5)/4;x=x0+(x1-x0)*u;y=y0+(y1-y0)*u
                leaf(x,y,1.2+R.random()*1.3,11+R.random()*7)
                if R.random()<.45:leaf(x,y,-1.9-R.random()*.8,8+R.random()*5)
        leaf(*pts[-1],2.2,15);leaf(*pts[-1],1.2,14)
    # balcony
    for x in range(474,815,36):
        s.rect(x,313,x+1,380,'#5a4152','#6b7478');s.rect(x-2,334,x+3,341,'#7c5350','#7f898c');s.rect(x-1,336,x+2,339,'#2a2347','#59636a')
    s.rect(453,310,830,313,'#8a5740','#7f898c');s.rect(453,310,830,310,'#d98a48','#c3cacb');s.rect(453,314,830,314,'#1a1538','#4c565b')
    # wall with the opening cut out of it
    wall=np.ones((H,W),bool)&~s.mask([(453,55),(830,41),(830,383),(453,383)])&~s.mask([(384,14),(448,52),(448,381),(384,404)])
    v=np.clip((xx-150)/420,0,1)*.45+np.clip((yy-250)/300,0,1)*.15
    s.shade(wall,v,[(0,'#04051a'),(1,'#141a42')],[(0,'#f5ecdc'),(1,'#e6d3b4')],14)
    # a slant of light on the wall
    if not s.n:s.shade(s.mask([(60,444),(205,444),(372,170),(372,60)])&wall,.2+0*xx,[(0,'#000000'),(1,'#000000')],[(0,'#fff8e8'),(1,'#fbeed6')],6)
    # head and frame around the opening
    s.poly([(446,49),(832,34),(832,42),(446,57)],'#20254f','#d9c3a0');s.line([(450,57),(832,43)],'#b9683f','#fff6e4',2);s.line([(446,48),(832,33)],'#3a3f70','#fffaf0')
    # the open casement seen at an angle: glass, reflections, then the frame
    g=s.mask([(386,18),(447,54),(447,379),(386,402)])
    a=np.array(s.im);src=np.array(s.im);m=g
    col=ramp(np.clip((yy-40)/340,0,1),[(0,'#080b2a'),(.55,'#0d1238'),(1,'#05071e')] if s.n else [(0,'#b9dfe9'),(.5,'#e3ece0'),(.62,'#a9c48f'),(1,'#8fb277')])
    a[m,:3]=col[m];a[m,3]=255;s.im=Image.fromarray(a);s.d=ImageDraw.Draw(s.im)
    refl=PL[t].crop((700,380,1100,880)).resize((61,135),Image.LANCZOS);ra=np.array(refl).astype(float);ra[...,3]*=.5
    s.im.alpha_composite(Image.fromarray(ra.astype('uint8'),'RGBA'),(387,235));s.d=ImageDraw.Draw(s.im)
    s.poly([(392,60),(404,67),(404,395),(392,400)],'#10164a','#d7ecf0') if not s.n else s.line([(436,50),(436,384)],'#1a2358','#ffffff',2)
    fr=lambda p,n,d:s.poly(p,n,d)
    fr([(377,8),(386,13),(386,409),(377,413)],'#7a4a48','#fff9ee');fr([(445,48),(453,52),(453,383),(445,386)],'#c9773f','#f6e6c8')
    fr([(377,8),(453,50),(453,59),(377,19)],'#6a4250','#f1dfc0');fr([(377,397),(453,371),(453,385),(377,413)],'#b86e42','#ecd7b2')
    s.line([(386,19),(386,397)],'#2a1f3c','#c9b08a');s.line([(445,56),(445,373)],'#3a2236','#c9b08a');s.line([(453,52),(453,384)],'#ffb060','#fffdf6');s.line([(377,8),(377,413)],'#31284f','#d8c19a');s.line([(384,396),(446,374)],'#ffa657','#fffaf0')
    s.rect(380,207,384,244,'#141638','#8d8f8c');s.rect(380,210,402,214,'#d98a52','#b9bcb8');s.rect(380,215,402,215,'#31284f','#777a78')
    # sill
    s.poly([(448,383),(840,383),(840,392),(440,392)],'#2a2850','#d9c3a0');s.line([(450,383),(832,383)],'#d98348','#fffaf0',2)
    sill=s.mask([(436,392),(850,392),(860,418),(400,418)])
    s.shade(sill,np.exp(-((xx-610)/85)**2)*.95+.08,[(0,'#2a2a56'),(.4,'#7a4a48'),(1,'#ffab52')],[(0,'#eedcbc'),(1,'#fff7e6')],10)
    s.poly([(400,418),(860,418),(860,424),(396,424)],'#0c0f30','#cfb48c')
    # curtain, in folds
    cur=s.mask([(815,22),(887,18),(887,424),(838,422),(820,414),(800,416),(790,405),(772,407)])
    u=(xx-(772+(815-772)*(1-np.clip((yy-22)/385,0,1))))/np.maximum(1,887-(772+(815-772)*(1-np.clip((yy-22)/385,0,1))))
    fold=.5+.36*np.sin(u*22+.8*np.sin(yy/95))+.14*np.sin(u*47+1)
    rim=np.exp(-u*9)
    s.shade(cur,np.clip(fold*(.78-.35*u)+rim*.35,0,1),[(0,'#0c1034'),(.35,'#2b3468'),(.7,'#6d6488'),(1,'#e09a62')],[(0,'#cdbfa8'),(.4,'#eee3d0'),(1,'#fffdf7')],11)
    # tea
    cx=668
    s.ell(cx-38,401,cx+46,411,'#15163a','#c9ab80')
    s.ell(cx-34,391,cx+34,408,'#8f93b4','#d7dde0');s.ell(cx-34,389,cx+34,405,'#e9e4e0','#ffffff')
    for k in range(16):
        a0=k*22.5;s.d.pieslice((cx-30,390,cx+30,403),a0,a0+11,fill=s.c('#c8372c','#d0392c'))
    s.ell(cx-20,392,cx+20,401,'#cfc9cf','#f3f3ee')
    prof=[(351,16),(356,15),(362,12.5),(369,11),(376,12),(384,14),(391,13),(396,9)]
    hw=lambda y:np.interp(y,[p[0] for p in prof],[p[1] for p in prof])
    for y in range(351,397):
        w=hw(y)
        for x in range(int(cx-w),int(cx+w)+1):
            q=(x-cx)/w
            if y<361:
                if abs(q)>.86 or y==351:s.im.putpixel((x,y),s.c('#d9d3d6','#ffffff'))
                elif (x+y)%5==0:s.im.putpixel((x,y),s.c('#3c3f68','#e2eef0'))
            elif y>393:s.im.putpixel((x,y),s.c('#a8a4b8','#f2f6f6'))
            else:
                v=.5-.5*q+.25*math.sin(y*.35)*(abs(q)<.5);col=('#4a0a0c','#8f1610','#c92c12','#f26a1e') if s.n else ('#7a160c','#b42d12','#d94c18','#f58a35')
                s.im.putpixel((x,y),hx(col[max(0,min(3,int(v*3.4)))])+(255,))
                if abs(q)>.92:s.im.putpixel((x,y),s.c('#e7b59a','#ffe9da'))
    s.line([(cx+4,360),(cx+16,336)],'#d8d2d6','#8f999c',2);s.line([(cx+15,338),(cx+18,332)],'#f5efe6','#7f898c',3)
    s.line([(cx-9,364),(cx-7,374)],'#ffb08a','#ffd9bd')
    s.glow(cx,398,46,14,'#ff9a4a',.18)
    return s
def road(t):
    s=Scene(t);vx,vy=590,325
    s.poly([(290,322),(344,279),(400,276),(400,330),(290,330)],'#0b0f31','#a5bf92');s.poly([(690,243),(705,243),(760,262),(760,330),(690,330)],'#0b0f31','#b3c9a0')
    s.plate((0,120,1774,887),.2,609-1328*.2,266-380*.2)
    s.poly([(0,330),(345,318),(420,332),(700,332),(887,326),(887,444),(0,444)],'#080b29','#82aa64')
    hacettepe(s,990,618,140,3,INDIGO,8)
    # left bank
    for i,(x,y,w,h) in enumerate(((50,262,82,62),(138,284,70,46),(262,290,58,38),(330,296,48,30),(408,306,36,22))):s.house(x,y,w,h,i+3,3 if h>45 else 2,4 if w>60 else 3)
    for i,(x,y,r) in enumerate(((10,285,44),(84,318,24),(112,324,20),(150,322,20),(232,312,27),(252,322,20),(322,322,17),(388,318,20),(406,323,15),(455,324,12),(486,326,9))):s.tree(x,y,r,i+20,1 if i in(2,4,5,8) else 0)
    # right bank
    s.house(800,118,110,230,41,5,3,.3);s.house(726,196,82,150,42,4,3,.3);s.house(676,262,46,66,43,3,2,.3)
    for f in range(5):s.rect(806,118+46*f+36,880,118+46*f+38,'#4a568c','#b98f6e');[s.line([(x,118+46*f+26),(x,118+46*f+36)],'#36417a','#9c7a60') for x in range(806,881,5)]
    for i,(x,y,r) in enumerate(((868,300,34),(800,292,36),(748,318,28),(706,326,19),(680,328,12),(662,329,8))):s.tree(x,y,r,i+50,-1)
    for i,(x,y,r) in enumerate(((880,358,20),(838,350,17),(800,344,14),(768,341,11),(742,339,9),(720,337,7),(700,335,6))):s.tree(x,y,r,i+70,-1)
    # pavements and road
    rd=s.mask([(552,328),(628,328),(887,424),(887,444),(0,444),(0,404)])
    s.poly([(626,328),(640,326),(887,392),(887,424)],'#2a2a52','#cbb995')
    for k in range(18):
        z=1/(1+.3*k);s.line([(vx+300*z,vy+68*z),(vx+300*z,vy+100*z)],'#1b1d44','#b3a07c')
    s.line([(628,328),(887,424)],'#7a6a7c','#f3ead6',2);s.line([(630,331),(887,427)],'#12143a','#8f8a80',2)
    v=.25+.35*np.clip((yy-vy)/120,0,1)
    s.shade(rd,v,[(0,'#171c47'),(1,'#0a0d2c')],[(0,'#b1b5b2'),(1,'#8b9092')],12)
    # garden wall on the left
    top=lambda x:np.interp(x,[0,552],[334,326]);bot=lambda x:np.interp(x,[0,552],[388,329])
    s.poly([(0,top(0)+16),(552,326),(552,329),(0,388)],'#262c58','#d9c6a2')
    for k in range(1,5):s.line([(0,350+8*k),(552,326+.7*k)],'#1a1f47','#c0aa84')
    for k in range(34):
        z=1/(1+.145*k);x=vx-600*z*1.0+10
        if 0<=x<552:
            h=bot(x)-top(x);w=max(1,9*z)
            s.rect(x-w,top(x)-1,x+w,bot(x),'#39406f','#ead9b8');s.rect(x-w-1,top(x)-3,x+w+1,top(x)-1,'#a06a48','#fff4dc');s.rect(x+w*.4,top(x),x+w,bot(x),'#1f2450','#cdb78f')
    for x in range(2,540,5):
        if bot(x)-top(x)>12:s.line([(x,top(x)+1),(x,top(x)+15*(bot(x)-top(x))/54)],'#1d2350','#6b7478')
    s.poly([(0,388),(552,328),(552,330),(0,397)],'#34345e','#dccaa6');s.line([(0,397),(552,330)],'#c27a42','#fff6e0');s.line([(0,404),(552,332)],'#6f7098','#f7f3e8')
    # lane marks
    for off,dash in ((-95,0),(-310,0),(75,0)):
        for k in range(12):
            z0=1/(1+.5*k);z1=1/(1+.5*k+.2)
            f=lambda z,w:(vx+(off+w)*z*1.15,vy+122*z)
            if z0*122>4:s.poly([f(z0,-5),f(z0,5),f(z1,5),f(z1,-5)],'#d98a48' if off<0 else '#b9a8a8','#fffaf0')
    # wet road, lit from the lamps
    lamps=[(430*.591/(1+.55*k)) for k in range(15)]
    if s.n:
        R=random.Random(9)
        for k,dx in enumerate(lamps[:9]):
            for side in (1,-1):
                x=vx+dx*(1 if side>0 else -1.45)-dx*.22*side;y0=vy+dx*.25+4;ln=78*dx/254+9
                for j in range(int(ln*1.5)):
                    q=R.random();yj=y0+ln*q;wj=max(.6,dx*.032*(1-q*.6)*(.3+R.random()))
                    if 0<=x<W and yj<H and rd[int(yj),int(min(W-1,max(0,x)))]:
                        s.line([(x-wj+R.uniform(-2,2),yj),(x+wj+R.uniform(-2,2),yj)],R.choice(('#ff9a35','#c9691f','#7d431f','#e58428')),'#ffffff')
    # street lamps, far to near
    for dx in reversed(lamps):
        x=vx+dx;y=vy+dx*.22;h=dx*1.1;w=max(1,round(dx/55))
        s.rect(x,y-h,x+w-1,y,'#b86a30' if dx<200 else '#a05c34','#8d979a')
        if w>2:s.rect(x,y-h,x,y,'#ff9d45','#c9d0d1');s.rect(x-1,y-h*.28,x+w,y,'#8a4f34','#79848a')
        a=dx*.16;s.line([(x,y-h),(x-a,y-h-a*.12)],'#c47a3c','#8d979a',max(1,w//2))
        s.ell(x-a-dx*.075,y-h-a*.12-max(1,dx*.014),x-a+dx*.03,y-h-a*.12+max(1,dx*.018),'#ffe9b0','#aab3b5')
    for dx in lamps[:8]:
        a=dx*.16;s.glow(vx+dx-a,vy+dx*.22-dx*1.1,dx*.16+3,dx*.12+3,'#ffa540',.75)
        s.glow(vx+dx,vy+dx*.2,dx*.4,dx*.16,'#ff9435',.2)
    # bonnet and wipers
    s.poly([(0,444),(0,438),(200,433),(640,433),(887,438),(887,444)],'#05061c','#49565c')
    s.line([(70,436),(180,427),(305,431)],'#03041a','#39454b',3);s.line([(600,433),(720,426),(850,433)],'#03041a','#39454b',3)
    # halo pixels round the lamps over open sky
    if s.n:
        a=np.array(s.im);free=a[...,3]<10;g=np.zeros((H,W))
        for dx in lamps[:8]:g=np.maximum(g,np.exp(-(((xx-(vx+dx*.84))/(dx*.13+3))**2+((yy-(vy-dx*.9))/(dx*.1+3))**2)*2))
        a[free]=np.dstack([np.full((H,W),255),np.full((H,W),150),np.full((H,W),50),np.clip(g+BAYER*.08*(g>.04),0,1)*150]).astype('uint8')[free];s.im=Image.fromarray(a);s.d=ImageDraw.Draw(s.im)
    return s
def castle(t):
    """Ankara Kalesi, small and far off. motion.js sets it on a hilltop and flies the flag."""
    s=Scene(t);R=np.random.RandomState(3)
    # the summit it stands on, in the colours of the far hills
    hill=s.mask([(0,42),(8,37),(16,35),(58,35),(68,39),(80,47),(80,50),(0,50)])
    s.shade(hill,np.clip((yy-34)/16,0,1),[(0,'#12153c'),(1,'#0a0d2d')],[(0,'#bccb9c'),(1,'#b0cb9c')],6)
    rock=s.mask([(12,39),(17,33),(56,33),(62,38),(50,41),(24,41)])
    s.shade(rock,np.clip(.45+.5*np.sin(xx*1.9+yy*.5),0,1),[(0,'#15173c'),(1,'#3d3152')],[(0,'#a99f82'),(1,'#cdbd98')],5)
    def wall(x0,x1,y0,lit):
        m=s.mask([(x0,y0),(x1,y0),(x1,35),(x0,35)])
        g=lit*(.35+.65*np.clip((yy-y0)/(35-y0),0,1)) if s.n else lit+0*xx
        s.shade(m,np.clip(g+(R.rand(H,W)-.5)*.16,0,1),[(0,'#1c1c45'),(.45,'#5e4256'),(1,'#d08a4c')],[(0,'#9b8a70'),(.55,'#c9b08a'),(1,'#ead6ae')],8)
        for x in range(x0,x1,3):s.rect(x,y0-2,x+1,y0-1,'#8d5f50' if lit>.5 else '#3a2f55','#e2ca9f' if lit>.5 else '#ab9a7c')
    wall(14,19,27,.2);wall(18,24,23,.35);wall(23,37,19,.8);wall(37,42,21,.3);wall(42,57,18,1)
    s.rect(37,4,37,20,'#b9b4c8','#f4f6f4')
    s.rect(21,31,33,35,'#5d4350','#dcc6a0');s.rect(20,30,34,30,'#94523c','#c0684a')
    for x in (23,27,31):s.rect(x,32,x,33,'#ffbe5a','#7d98a0')
    tones=[('#080a26','#6f9668'),('#0d1135','#7ea473'),('#171d48','#93b67f'),('#222a5a','#abc98f')]
    for x,y,r in ((46,34,3),(51,35,3),(57,36,3),(62,38,3),(13,38,3),(9,40,2),(67,40,2),(36,37,2)):s.tree(x,y,r,x,0,tones)
    return s
TEAL=dict(wall='#2f606b',side='#1b414c',back='#214c57',top='#6d9fa5',band='#275360',frame='#12333d',dark='#16404c',leaf=('#03141b','#07222b','#0e3038','#1a444b'))
INDIGO=dict(wall='#3c477f',side='#202756',back='#2b3468',top='#7c89c0',band='#323d72',frame='#161c48',dark='#1c2454',leaf=('#070a24','#0d1234','#161d4a','#222b5c'))
def hacettepe(s,x0,base,w,floors,tone,unit,seed=12):
    """The hospital wing with its roof sign. x0, base and w are in plate pixels, finer
    than the scene grid: the city around it has that much detail. unit is the floor height."""
    R=random.Random(seed);T=tone;K=8;pad=40;h=floors*unit+round(unit*.5);top=base-h
    im=Image.new('RGBA',((w+2*pad)*K,(h+2*pad)*K),(0,0,0,0));d=ImageDraw.Draw(im)
    X=lambda x:round((x-x0+pad)*K);Y=lambda y:round((y-top+pad)*K);C=lambda n,o:hx(n if s.n else o)+(255,)
    def box(x,y,a,b,n,o):d.rectangle((X(x),Y(y),X(x+a)-1,Y(y+b)-1),fill=C(n,o))
    face=round(w*.1);left=x0+face;right=x0+w
    # blocks behind: stair towers and the far wing
    for bx,bw,up in ((x0-round(w*.06),round(w*.17),.9),(x0+round(w*.25),round(w*.14),1.35),(right-round(w*.09),round(w*.12),.35)):
        y=top-round(unit*up);box(bx,y,bw,base-y,T['back'],'#e0d3b4');box(bx+bw*.72,y,bw*.28,base-y,T['side'],'#c9ba98');box(bx-1,y-1,bw+2,2,T['top'],'#fbf4e0')
    box(x0+round(w*.28),top-unit*.75,unit*.3,unit*.32,T['frame'],'#7898a4');box(x0+round(w*.31),top-unit*.75,unit*.3,unit*.32,'#ffb743','#7898a4')
    # end wall in shade, long front in light, a cornice over both
    box(x0,top+1,face,h-1,T['side'],'#cfc09d');box(left,top,w-face,h,T['wall'],'#efe6cf')
    ww=round(unit*.56);wh=round(unit*.52);gap=round(unit*.95)
    s.lit=[]
    def pane(x,y,a,b,on):
        box(x-1,y-1,a+2,b+2,T['frame'],'#a99f88')
        if on and s.n:
            hot=R.choice((('#ffd778','#ffa62c'),('#ffc455','#f58d1c'),('#ffe39a','#ffb545')))
            box(x,y,a,b/2,hot[0],'#fff');box(x,y+b/2,a,b/2,hot[1],'#fff')
        else:
            glass=R.choice(('#7fb3cb','#8fbfd2','#6fa3bd'))
            box(x,y,a,b,T['dark'],glass);box(x,y,a,b*.35,T['band'],'#b9dbe4')
        box(x+a/2-.3,y,.6,b,'#a85a18' if on and s.n else T['frame'],'#e9eeea')
        if on and s.n:s.lit.append([x,y,a,b])
    for f in range(floors):
        y=top+round(unit*.45)+f*unit
        box(left,y+wh+1.6,w-face,1,T['band'],'#d8ccae');box(x0,y+wh+1.6,face,1,T['frame'],'#bbab88')
        x=left+round(unit*.4);n=0
        while x+ww<right-2:
            wide=ww*2 if n in (3,11) else ww
            if x+wide<right-2:pane(x,y,wide,wh,R.random()<.62)
            x+=wide+gap-ww+ww;x-=round(unit*.18);n+=1
        for q in (.2,.6):pane(round(x0+face*q),y,max(2,round(ww*.55)),wh,R.random()<.4)
    box(left-1,top-2,w-face+2,3,T['top'],'#fffaf0');box(x0-1,top-1,face,2,T['band'],'#e8dcc0')
    # the sign: emblem, lettering, and the frame that holds them
    cap=unit*(1.1 if unit>8 else 1.3);font=ImageFont.truetype(str(D/'sans.woff'),round(cap/.7*K))
    try:font.set_variation_by_axes([700])
    except Exception:pass
    ew,eh=cap*1.05,cap*1.6;sx=x0+w*.42;foot=top-2-unit*.5;ty=foot-cap*.31
    tw=d.textlength('Hacettepe',font=font)/K;tx=sx+ew+cap*.3
    for k in range(int((tw+ew)/4)+1):
        x=sx+1+k*4;box(x,foot-1,.7,top-foot,T['band'],'#8b938f')
    box(sx,foot+unit*.1,tw+ew+cap*.3,.6,T['band'],'#8b938f')
    d.rounded_rectangle((X(sx),Y(foot-eh),X(sx+ew),Y(foot)),radius=ew*.28*K,fill=C('#d22a40','#b4253a'))
    ex=lambda q:X(sx+ew*q);ey=lambda q:Y(foot-eh+eh*q);lw=round(ew*.15*K);cream=C('#fff4e4','#ffffff')
    d.line([(ex(.34),ey(.15)),(ex(.34),ey(.84))],fill=cream,width=lw)
    d.arc((ex(.34)-lw/2,ey(.42),ex(.72)+lw/2,ey(.42)+ (ex(.72)-ex(.34))+lw),180,360,fill=cream,width=lw)
    d.line([(ex(.72),ey(.42)+(ex(.72)-ex(.34)+lw)/2),(ex(.72),ey(.84))],fill=cream,width=lw)
    d.text((X(tx),Y(ty)),'Hacettepe',font=font,fill=cream if s.n else C('#fff','#26343b'),anchor='ls',stroke_width=round(.22*K),stroke_fill=cream if s.n else C('#fff','#26343b'))
    im=im.resize((im.width//K,im.height//K),Image.BOX)
    full=Image.new('RGBA',(W*2,H*2),(0,0,0,0))
    if s.n:   # the lettering glows a little
        g=Image.new('L',(W*2,H*2));ImageDraw.Draw(g).rectangle((tx-2,ty-cap-1,tx+tw+2,ty+1),fill=70);g=g.filter(ImageFilter.GaussianBlur(4))
        full.paste(Image.new('RGBA',full.size,(255,214,160,255)),(0,0),g)
    full.alpha_composite(im,(x0-pad,top-pad))
    # trees along the foot, on the scene's own grid
    g=Scene(s.t);leaf=list(zip(T['leaf'],('#5a8a4c','#6b9a55','#86b066','#a3c67c')));q=unit/4
    for i in range(int(w/2/q)+3):g.tree(x0/2-3+i*q*1.05,base/2+R.uniform(0,1.2),q*(.75+R.random()*.55),seed*50+i,0,leaf)
    full.alpha_composite(g.im.resize((W*2,H*2),Image.NEAREST));s.over.append(full)
def campus(t):
    """Hacettepe for the Research skyline. Clear everywhere else: it lies over that plate."""
    s=Scene(t);hacettepe(s,948,646,226,4,TEAL,10);return s
def roof(t):
    s=Scene(t)
    # dusk along the horizon, dithered into a clear sky
    if s.n:
        a=np.array(s.im);q=np.clip((yy-70)/235,0,1)
        c=ramp(q,[(0,'#0b0e33'),(.45,'#1c2160'),(.75,'#463072'),(.92,'#99456f'),(1,'#d9707a')])
        al=np.clip(q*1.15+BAYER*.09,0,1)*(.35+.6*q)
        a[...,:3]=c;a[...,3]=(al*255).clip(0,255);s.im=Image.fromarray(a.astype('uint8'));s.d=ImageDraw.Draw(s.im)
    k=.3;y0=298-380*k
    s.poly([(0,318),(160,312),(700,290),(887,300),(887,444),(0,444)],'#0e1338','#b6cda2')
    s.plate((330,120,850,887),k,150-520*k+1,y0,flip=True)
    s.plate((1340,120,1774,887),k,681,y0,flip=True)
    s.plate((0,120,1774,887),k,150,y0)
    hacettepe(s,848,670,150,3,INDIGO,8)
    s.plate((60,660,960,880),.5,-6,334,fade=8)
    L=lambda x:425-109*x/887
    body=s.mask([(0,L(0)),(887,L(887)),(887,444),(0,444)])
    s.shade(body,np.clip((yy-(425-109*xx/887))/90,0,1),[(0,'#141738'),(.35,'#0a0c28'),(1,'#05061a')],[(0,'#d8b894'),(.3,'#c79f7c'),(1,'#b48a69')],9)
    s.poly([(0,L(0)-1),(887,L(887)-1),(887,L(887)+9),(0,L(0)+6)],'#20234c','#f0dcb9')
    s.line([(0,L(0)-1),(887,L(887)-1)],'#e28a3e','#fffaf0',2);s.line([(0,L(0)+7),(887,L(887)+10)],'#07081f','#a98564',2)
    for x in range(60,887,92):s.line([(x,L(x)),(x+1,L(x)+8)],'#0c0e2c','#c3a27c')
    for j in range(5):s.line([(470+60*j,444),(887,372+16*j)],'#10132f','#a67f60')
    for j in range(9):s.line([(560+44*j,444),(700+34*j,392-4*j)],'#10132f','#a67f60')
    # chimney
    s.rect(786,236,852,328,'#171a40','#c98d68');s.rect(786,236,790,328,'#8a5238','#e9b58c');s.rect(834,236,852,328,'#0c0e2c','#a86f52')
    for j in range(8):
        s.line([(786,246+11*j),(852,246+11*j)],'#2a2d58','#e3c3a0')
        for x in range(794+(j%2)*9,852,18):s.line([(x,246+11*j),(x,256+11*j)],'#2a2d58','#e3c3a0')
    s.rect(780,228,858,237,'#252954','#e6cda8');s.rect(780,228,858,229,'#c27a42','#fffaf0');s.rect(780,228,782,237,'#a0623c','#fff2d8')
    s.rect(798,212,840,228,'#1c204a','#b9785a');s.rect(798,210,840,213,'#b36d3e','#f0d3ae')
    for x in (804,816,828):s.rect(x,216,x+6,226,'#07081f','#70432f')
    s.line([(887,170),(880,200),(868,222),(852,232)],'#0a0c28','#5d5148')
    # aerial
    s.rect(759,180,762,L(760),'#2a2036','#6c7376');s.line([(759,180),(759,L(760))],'#a8663a','#a9b1b3')
    for y in (212,250,290):s.rect(757,y,764,y+3,'#3a2c40','#565e62')
    s.line([(668,215),(772,184)],'#c17a44','#7d8689',2)
    for j in range(8):
        x=674+12.5*j;y=215-31*(x-668)/104;s.line([(x-7,y-7),(x+7,y+6)],'#b06d40','#8d979a')
    s.line([(760,206),(752,222),(757,250)],'#141638','#4c5356')
    return s
def draw(job):
    name,t=job
    s={'window':window,'road':road,'roof':roof,'campus':campus,'castle':castle}[name](t)
    if name=='castle':s.im.crop((0,0,80,50)).resize((160,100),Image.NEAREST).save(OUT/f'{name}-{t}.webp',lossless=True)
    else:s.save(name)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as pool:list(pool.map(draw,[(n,t) for t in ('night','day') for n in ('window','road','roof','campus','castle')]))
