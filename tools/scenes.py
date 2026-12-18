"""Draw the window, road and rooftop views from the skyline plates.

    python3 tools/scenes.py docs docs      (needs numpy and Pillow)
"""
import sys,math,random
import numpy as np
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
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
    def __init__(s,t): s.t=t;s.n=t=='night';s.im=Image.new('RGBA',(W,H),(0,0,0,0));s.d=ImageDraw.Draw(s.im)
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
    def plate(s,box,scale,x,y,flip=False,fade=0):
        p=PL[s.t].crop(box)
        if flip:p=p.transpose(Image.FLIP_LEFT_RIGHT)
        p=p.resize((round(p.width*scale),round(p.height*scale)),Image.LANCZOS)
        if fade:
            a=np.array(p);a[...,3]=(a[...,3]*np.clip(np.arange(p.height)/fade,0,1)[:,None]).astype('uint8');p=Image.fromarray(a)
        s.im.alpha_composite(p,(max(0,round(x)),max(0,round(y))),(max(0,-round(x)),max(0,-round(y))));s.d=ImageDraw.Draw(s.im)
    def tree(s,x,y,r,seed,lit=0):
        R=random.Random(seed)
        for i in range(int(r*7)):
            a=R.random()*6.28;q=r*math.sqrt(R.random());px=x+q*math.cos(a);py=y+q*.85*math.sin(a);k=1+R.random()*r*.16
            h=(y-py)/r+ (px-x)/r*(.5 if lit>0 else -.5)+R.random()*.5
            if i<r*3:n,d='#080b28','#4d7c50'
            elif h>.75:n,d=('#b9762f' if lit and R.random()<.55 else '#2c376c'),'#a9c977'
            elif h>.2:n,d='#1a2250','#82aa64'
            else:n,d='#0d1234','#5d8a55'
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
    def save(s,n): s.im.resize((W*2,H*2),Image.NEAREST).crop((0,0,1774,887)).save(OUT/f'{n}-{s.t}.webp',quality=86,method=6)

def window(t):
    s=Scene(t)
    s.plate((524,120,1774,887),.27,453,218-380*.27)
    s.plate((150,535,390,640),.27,490,228-8)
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
    name,t=job;{'window':window,'road':road,'roof':roof}[name](t).save(name)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as pool:list(pool.map(draw,[(n,t) for t in ('night','day') for n in ('window','road','roof')]))
