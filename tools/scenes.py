"""Draw the window, road and rooftop views, Hacettepe and the castle, from the skyline plates,
and set them all on one grid of blocks.

    python3 tools/scenes.py docs docs      (needs numpy and Pillow)
"""
import sys,math,random,warnings
import numpy as np
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter,ImageFont
D=Path(sys.argv[1]);OUT=Path(sys.argv[2]);W,H=887,444
Z=2  # coordinates are on an 887 x 444 grid; every unit is Z pixels
hx=lambda s:tuple(int(s[i:i+2],16) for i in (1,3,5))
HERE=Path(__file__).parent
NIGHT=Image.open(HERE/'skyline-night.webp').convert('RGB');DAY=Image.open(HERE/'skyline-day.webp').convert('RGBA')
def ramp(v,st):
    p=[a for a,_ in st];c=np.array([hx(b) for _,b in st],float)
    return np.stack([np.interp(v,p,c[:,i]) for i in range(3)],-1)
def indigo():
    a=np.asarray(NIGHT).astype(float)/255;L=a@[.3,.59,.11];w=np.clip((a[...,0]-a[...,2]-.05)/.2,0,1)[...,None]
    c=ramp(L,[(0,'#04051a'),(.05,'#080b29'),(.12,'#131a45'),(.3,'#34427e'),(.5,'#6f7cb0'),(.9,'#e8e2dc')])
    o=c*(1-w)+a*255*w;al=np.asarray(DAY)[...,3]
    return Image.fromarray(np.dstack([o,al]).clip(0,255).astype('uint8'),'RGBA')
mix=lambda a,b,k:tuple(round(u+(v-u)*k) for u,v in zip(a,b))
PL={'night':indigo(),'day':DAY}
yy,xx=np.mgrid[0:H*Z,0:W*Z]/Z
BAYER=np.tile(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47,(H*Z//4+1,W*Z//4+1))[:H*Z,:W*Z]
q=lambda v:round(v*Z)
warnings.simplefilter('ignore',RuntimeWarning)
# Everything is drawn finely, then set on one grid of PX-pixel blocks in a limited
# palette. motion.js draws on the same grid, so keep the two numbers equal.
PX=2
LP=3   # the fixed signs are lettered in slightly larger blocks, to stay readable
def pixelate(im,colours=160):
    im=im.convert('RGBA');w,h=-(-im.width//PX),-(-im.height//PX)
    a=Image.new('RGBA',(w*PX,h*PX));a.paste(im,(0,0))
    b=np.asarray(a).astype(float).reshape(h,PX,w,PX,4).transpose(0,2,1,3,4).reshape(h,w,PX*PX,4)
    weight=b[...,3:]/255+1e-6;mean=(b[...,:3]*weight).sum(2)/weight.sum(2)
    # between the block's average and the one real pixel closest to it: firm edges, no speckle
    far=((b[...,:3]-mean[:,:,None])**2).sum(-1)+(b[...,3]<128)*1e9
    rgb=mean*.2+np.take_along_axis(b[...,:3],far.argmin(2)[:,:,None,None],2)[:,:,0]*.8
    top=b[...,3].max(2);solid=(top>200)&((b[...,3].min(2)<top*.8)|(top>250));cover=b[...,3].mean(2)
    alpha=np.where(solid&(cover>70),255,0)
    # glows become a few dithered rings
    step=255/5;dither=np.tile(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47,(h//4+1,w//4+1))[:h,:w]
    alpha=np.where(solid,alpha,np.clip(np.round(cover/step-.35+dither*.5)*step,0,255)).round();on=alpha>0
    # push neighbouring blocks apart, but never past the colours already around them
    pad=lambda a,r:np.pad(a,((r,r),(r,r),(0,0)),'edge')
    near=lambda a:np.stack([pad(a,1)[1+j:1+j+h,1+i:1+i+w] for j in (-1,0,1) for i in (-1,0,1)])
    seen=near(np.where(on[...,None],rgb,np.nan))
    with np.errstate(all='ignore'):
        soft=np.nanmean(seen,0);low=np.nanmin(seen,0);high=np.nanmax(seen,0)
    rgb=np.where(on[...,None],np.clip(rgb+(rgb-soft)*1.5,low,high),rgb)
    rgb=np.nan_to_num(rgb)
    rgb=np.where(on[...,None],rgb,0).clip(0,255).astype('uint8')
    # the palette counts rare colours generously, so small red and blue things survive
    bins,first,count=np.unique((rgb[on]>>3).astype(int)@[1024,32,1],return_index=True,return_counts=True)
    sample=np.repeat(rgb[on][first],np.ceil(count**.62).astype(int),0);side=math.ceil(math.sqrt(len(sample)))
    sample=np.resize(sample,(side,side,3)).astype('uint8')
    palette=Image.fromarray(sample).quantize(colours,method=Image.MEDIANCUT,kmeans=4,dither=0)
    rgb=np.asarray(Image.fromarray(rgb).quantize(palette=palette,dither=0).convert('RGB'))
    return Image.fromarray(np.dstack([rgb,alpha]).astype('uint8'),'RGBA')
# Lettering is set on the same grid, in letters of a few blocks.
CAPS={'D':'xx. x.x x.x x.x xx.','U':'x.x x.x x.x x.x xxx','R':'xx. x.x xx. x.x x.x','A':'.x. x.x xxx x.x x.x','K':'x.x x.x xx. x.x x.x'}
SMALL={'H':'x.x x.x xxx x.x x.x x.x','a':'... ... xx. .xx x.x xxx','c':'... ... .xx x.. x.. .xx','e':'... ... .x. x.x xx. .xx','t':'.x. xxx .x. .x. .x. ..x','p':'... ... xx. x.x x.x xx. x..'}
BIG={'5':'xxxx x... xxx. ...x ...x x..x .xx.','0':'.xx. x..x x..x x..x x..x x..x .xx.'}
# Hacettepe's emblem: a red barrel with a white line inside it, and the h with its flag.
EMBLEM="""
..rrrrrrr..
.rwwwwwwwr.
.rwrrrrrwr.
rwrrrwrrrwr
rwrwwrrrrwr
rwrrwrrrrwr
rwrrwrrrrwr
rwrrwwwrrwr
rwrrwrrwrwr
rwrrwrrwrwr
rwrrwrrwrwr
rwrrwrrwrwr
.rwrrrrrwr.
.rwwwwwwwr.
..rrrrrrr..""".split()
across=lambda text,font:sum(len(font[ch].split()[0])+1 for ch in text)-1
class Scene:
    def __init__(s,t): s.t=t;s.n=t=='night';s.signs=[];s.hold=Image.new('L',(W,H),0);s.im=Image.new('RGBA',(W*Z,H*Z),(0,0,0,0));s.d=ImageDraw.Draw(s.im);s.fine=False
    def c(s,n,d): return hx(n if s.n else d)+(255,)
    def poly(s,p,n,d):
        """Filled on the grid of blocks, so a slanted edge climbs in even steps."""
        if s.fine:return s.d.polygon([(q(x),q(y)) for x,y in p],fill=s.c(n,d))
        m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon([(round(x-.5),round(y-.5)) for x,y in p],fill=1)
        s.d.bitmap((0,0),m.resize(s.im.size,Image.NEAREST),fill=s.c(n,d))
    def line(s,p,n,d,w=1):
        if s.fine or w<.7:return s.d.line([(q(x),q(y)) for x,y in p],fill=s.c(n,d),width=max(1,q(w)),joint='curve')
        for a,b in zip(p,p[1:]):s.step(a,b,n,d,max(1,round(w)))
    def step(s,a,b,n,d,w=1):
        """A line of whole blocks, w thick, with no gaps."""
        (x0,y0),(x1,y1)=a,b;k=max(1,math.ceil(max(abs(x1-x0),abs(y1-y0))));flat=abs(x1-x0)>=abs(y1-y0)
        for i in range(k+1):
            x,y=math.floor(x0+(x1-x0)*i/k),math.floor(y0+(y1-y0)*i/k)
            if flat:s.rect(x,y-(w-1)//2,x,y+w//2,n,d)
            else:s.rect(x-(w-1)//2,y,x+w//2,y,n,d)
    def rect(s,x0,y0,x1,y1,n,d): s.d.rectangle((q(x0),q(y0),max(q(x0),q(x1+1)-1),max(q(y0),q(y1+1)-1)),fill=s.c(n,d))
    def ell(s,x0,y0,x1,y1,n,d): s.d.ellipse((q(x0),q(y0),q(x1+1)-1,q(y1+1)-1),fill=s.c(n,d))
    def mask(s,p):
        m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon([(round(x-.5),round(y-.5)) for x,y in p],fill=255);return np.asarray(m.resize((W*Z,H*Z),Image.NEAREST))>0
    def shade(s,m,v,stn,std,levels=9):
        # dithered tone, so gradients keep the texture of pixel art
        v=np.clip(v+BAYER/levels,0,1);v=np.round(v*levels)/levels
        a=np.array(s.im);a[m,:3]=ramp(v,stn if s.n else std)[m];a[m,3]=255
        s.im=Image.fromarray(a);s.d=ImageDraw.Draw(s.im)
    def glow(s,x,y,rx,ry,col,k,day=False):
        if not s.n and not day:return
        g=np.exp(-(((xx-x)/rx)**2+((yy-y)/ry)**2)*2)*k;g=np.clip(g+BAYER*.05*(g>.03),0,1)
        a=np.array(s.im).astype(float);on=a[...,3:]>0
        a[...,:3]=np.where(on,a[...,:3]+(np.array(hx(col))-a[...,:3])*g[...,None],a[...,:3])
        s.im=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA');s.d=ImageDraw.Draw(s.im)
    def plate(s,box,scale,x,y,flip=False,fade=0,soft=False):
        x,y=round(x),round(y);p=PL[s.t].crop(box)
        if flip:p=p.transpose(Image.FLIP_LEFT_RIGHT)
        p=p.resize((q(p.width*scale),q(p.height*scale)),Image.LANCZOS)
        if soft:   # feathered oval, so a pasted hill has no visible edge
            a=np.array(p).astype(float);v,u=np.mgrid[-1:1:p.height*1j,-1:1:p.width*1j]
            a[...,3]*=np.clip((1-np.sqrt(u*u+v*v))/.45,0,1);p=Image.fromarray(a.astype('uint8'))
        if fade:
            a=np.array(p);a[...,3]=(a[...,3]*np.clip(np.arange(p.height)/(fade*Z),0,1)[:,None]).astype('uint8');p=Image.fromarray(a)
        s.im.alpha_composite(p,(max(0,q(x)),max(0,q(y))),(max(0,-q(x)),max(0,-q(y))));s.d=ImageDraw.Draw(s.im)
    def tree(s,x,y,r,seed,lit=0,tones=None):
        """Dark mass, then clumps of leaves lit from above; lit=1 or -1 adds lamplight from that side."""
        R=random.Random(seed)
        T=tones or [('#070a26','#4a7a4e'),('#10163c','#5f9058'),('#1b2350','#82ad66'),('#2d3870','#aacb7c')]
        dab=lambda a,b,k,c:s.ell(a-k,b-k*.8,a+k-.5,b+k*.8-.5,*c)
        if r>=18:   # trunk and two limbs
            w=r*.07;s.poly([(x-w,y+r*.4),(x+w,y+r*.4),(x+w*1.5,y+r*1.75),(x-w*1.5,y+r*1.75)],'#151838','#7d6346');s.poly([(x-w,y+r*.4),(x-w*.2,y+r*.4),(x-w*.4,y+r*1.75),(x-w*1.5,y+r*1.75)],'#2e2c50','#a08462')
            s.line([(x,y+r*1.05),(x-r*.4,y+r*.5)],'#1c1e42','#8a6e4e',w);s.line([(x,y+r*1.15),(x+r*.4,y+r*.55)],'#151838','#75593e',w)
        for i in range(int(10+r*1.6)):
            a=R.random()*6.28;f=r*.78*math.sqrt(R.random());dab(x+f*math.cos(a),y+f*.85*math.sin(a),r*(.2+.16*R.random())+.6,T[0])
        clumps=[]
        for i in range(int(7+r*1.1)):
            a=R.random()*6.28;f=r*.85*math.sqrt(R.random());clumps.append((y+f*.85*math.sin(a),x+f*math.cos(a)))
        for cy,cx in sorted(clumps,reverse=True):
            cr=r*(.2+.1*R.random())+.4;up=(y-cy)/r
            dab(cx,cy+cr*.14,cr*.97,T[0]);dab(cx,cy,cr*.92,T[1])
            for j in range(int(5+cr*cr*1.5) if r>5 else 4):
                a=R.random()*6.28;f=cr*math.sqrt(R.random());dx,dy=f*math.cos(a),f*.8*math.sin(a)
                h=-dy/cr+up*.7-dx/cr*.35+R.random()*.5
                if h<.1:continue
                c=T[3] if h>.95 else T[2]
                if s.n and lit and dx*lit>-cr*.1 and (cx-x)*lit>-r*.2 and R.random()<.5:c=(R.choice(('#8a5a30','#c07c34','#e09a44')),c[1])
                dab(cx+dx,cy+dy,.6+R.random()*min(1.3,r*.05)+(.25 if r>12 else 0),c)
        if r>5:   # loose leaves break up the outline and the seams between clumps
            for i in range(int(r*r*.75)):
                a=R.random()*6.28;f=r*1.04*math.sqrt(R.random());dx,dy=f*math.cos(a),f*.85*math.sin(a);h=-dy/r-dx/r*.3+R.gauss(0,.45)
                dab(x+dx,y+dy,.5+R.random()*.7,T[3] if h>.9 else T[2] if h>.15 else T[1] if h>-.5 else T[0])
    def house(s,x,y,w,h,seed,fl=3,cols=3,side=.25,roof='tile',balcony=None):
        """An Ankara apartment block: plaster, balconies, curtains, and whatever people put on the roof."""
        R=random.Random(seed);A=Art(s,x-8,y-26,x+w+8,y+h);fw=w*(1-side);sw=w*side;fh=h/fl;cw=fw/cols
        wall,shade,trim,tint=[(('#2a3466','#efd9ae'),('#181f4a','#cbb08a'),('#4d5b96','#fbf0d8'),('#222b58','#e4cb9c')),
            (('#303866','#e9c39c'),('#1c2149','#c49a78'),('#57629a','#fbe9d2'),('#272e5a','#dcb28a')),
            (('#2a3b66','#dfe0c8'),('#17234a','#b5b89e'),('#4f6797','#fafaf0'),('#22315a','#d0d2b6')),
            (('#33355f','#e7d0c0'),('#1e2046','#bfa494'),('#5c5f92','#fbf0ea'),('#2a2c54','#d9beac'))][seed%4]
        A.box(x,y,fw,h,*wall);A.box(x+fw,y,sw,h,*shade)
        for i in range(int(h/7)):   # weathered plaster
            a=R.random()*fw*.9;A.box(x+a,y+R.random()*h,2+R.random()*fw*.12,.5,*tint)
        for f in range(1,fl):
            A.box(x,y+f*fh-.7,fw,.9,*tint);A.box(x,y+f*fh-1.1,fw,.45,*trim);A.box(x+fw,y+f*fh-.9,sw,.8,'#10163c','#b0956f')
        def window(a,b,ww,wh,on,dim=False):
            A.box(a-.9,b-.9,ww+1.8,wh+1.8,*(('#111741','#c7b48f') if not dim else ('#0c1136','#a08a68')));A.box(a-.5,b-.5,ww+1,wh+1,*trim)
            if on and s.n:
                hot=R.choice((('#ffe09a','#ffb74a','#f08c22'),('#ffd27a','#ffa636','#dd7a1c'),('#fff0c4','#ffcd74','#f3a23c')))
                for i,c in enumerate(hot):A.box(a,b+wh*i/3,ww,wh/3+.1,c,'#fff')
                if R.random()<.65:   # curtains drawn back
                    k=ww*(.16+.14*R.random())
                    A.poly([(a,b),(a+k,b),(a+k*.6,b+wh),(a,b+wh)],'#c9762c','#fff');A.poly([(a+ww,b),(a+ww-k,b),(a+ww-k*.6,b+wh),(a+ww,b+wh)],'#c9762c','#fff')
                if R.random()<.25:A.ell(a+ww*.3,b+wh*.55,ww*.28,wh*.3,'#8a4a1c','#fff');A.box(a+ww*.4,b+wh*.75,ww*.1,wh*.25,'#8a4a1c','#fff')
            else:
                A.box(a,b,ww,wh,'#121a48',R.choice(('#6f9fb6','#7fb0c4','#6793ab')))
                A.poly([(a,b),(a+ww*.62,b),(a+ww*.18,b+wh),(a,b+wh)],'#1c2659','#a5cddb')
                if R.random()<.55:
                    k=ww*(.2+.2*R.random());A.box(a,b,k,wh,'#232d5f','#f3efe2');A.box(a+ww-k,b,k,wh,'#1e2858','#e6e0cf')
                if R.random()<.2:A.box(a,b,ww,wh*(.3+.35*R.random()),'#333e74','#ddd2ba')   # roller shutter
            A.box(a+ww/2-.3,b,.6,wh,*(('#7a4418','#f7f3e6') if on and s.n else trim));A.box(a-1.2,b+wh+.6,ww+2.4,.9,*trim);A.box(a-.8,b+wh+1.5,ww+1.6,.6,*tint)
        for f in range(fl):
            by=y+f*fh
            for c in range(cols):
                a=x+cw*c;on=R.random()<.55
                if balcony is not None and c in balcony:
                    A.box(a+cw*.04,by+fh*.14,cw*.92,fh*.78,*(('#1a2150','#d3b88f')))
                    window(a+cw*.14,by+fh*.2,cw*.3,fh*.66,on);window(a+cw*.56,by+fh*.2,cw*.32,fh*.4,on)
                    if R.random()<.45:   # awning
                        n=7;tone=R.choice((('#5a3550','#c65a3c'),('#274a63','#4f8a78'),('#6a5230','#dfa63c')))
                        for i in range(n):A.poly([(a+cw*(.02+.96*i/n),by+fh*.12),(a+cw*(.02+.96*(i+1)/n),by+fh*.12),(a+cw*(-.02+1.04*(i+1)/n),by+fh*.28),(a+cw*(-.02+1.04*i/n),by+fh*.28)],*(tone if i%2 else ('#525c8c','#f6ecd8')))
                    A.box(a-.5,by+fh*.9,cw+1,fh*.08,*trim);A.box(a-.5,by+fh*.97,cw+1,fh*.035,*shade)
                    A.box(a,by+fh*.6,cw,.8,'#7683bb','#8c7c6c')
                    k=int(cw/1.7)
                    for i in range(k+1):A.box(a+i*(cw-.5)/k,by+fh*.6,.45,fh*.3,'#5d69a2','#9d8c7a')
                    for i in range(3):   # flower boxes
                        if R.random()<.6:A.ell(a+cw*(.1+.28*i),by+fh*.52,cw*.2,fh*.12,'#1d3550','#6f9f58');A.ell(a+cw*(.15+.28*i),by+fh*.52,cw*.05,fh*.05,'#a85a5a','#d8574a')
                else:
                    window(a+cw*.2,by+fh*.22,cw*.58,fh*.5,on)
                    if R.random()<.22 and fh>14:   # air conditioner
                        u=a+cw*.66;v=by+fh*.8;A.box(u,v,cw*.28,fh*.15,'#5d6898','#f1efe6');A.ell(u+cw*.03,v+fh*.015,cw*.13,fh*.12,'#2b3463','#a9aaa4');A.box(u,v+fh*.15,cw*.28,.5,'#141a44','#a79373')
            if sw>13:window(x+fw+sw*.34,by+fh*.24,sw*.3,fh*.4,R.random()<.4,True)
        A.box(x+fw-1.3,y,1.1,h,'#3d4880','#c9b491');A.box(x+fw-.5,y,.4,h,'#151b45','#a78f6b')   # downpipe, corner
        A.box(x,y,fw,2.2,'#141a44','#bfa37b')   # shade under the eaves
        def dish(a,b,k):A.line([(a,b),(a,b+k)],.5,'#59659a','#8d8f8c');A.ell(a-k*.5,b-k*.55,k,k,'#8b96c4','#f4f3ee');A.ell(a-k*.3,b-k*.4,k*.72,k*.75,'#5a669c','#cfd1cb')
        if roof=='tile':
            rh=min(13,h*.12+3);A.poly([(x-3,y+.5),(x+w*.1,y-rh),(x+w*.9,y-rh),(x+w+3,y+.5)],'#4a3a5c','#c4623f')
            for i in range(1,int(rh/1.6)):
                u=i*1.6/rh;A.line([(x-3+(w*.1+3)*u,y+.5-rh*u),(x+w+3-(w*.1+3)*u,y+.5-rh*u)],.4,'#33294a','#a24c30')
            for i in range(int(w/2.6)):
                u=i/int(w/2.6);A.line([(x-3+(w+6)*u,y+.5),(x+w*.1+w*.8*u,y-rh)],.3,'#5d4a6c','#d77a52')
            A.line([(x+w*.1,y-rh),(x+w*.9,y-rh)],.9,'#8a6a80','#eb9a70');A.box(x-3.5,y,w+7,1.3,*trim)
            for u in (.26,.68):
                a=x+w*u;A.box(a,y-rh-5,w*.055+2,rh*.7+4,'#333c6c','#d9a883');A.box(a+w*.035+1.2,y-rh-5,w*.02+.8,rh*.7+4,'#1d244e','#b58263');A.box(a-.7,y-rh-5.8,w*.055+3.4,1.3,*trim)
            dish(x+w*.48,y-rh-4,5 if w>55 else 3)
        else:
            A.box(x-2.5,y-3.5,w+5,4,*trim);A.box(x-2.5,y-.4,w+5,1,*shade);A.box(x-2.5,y-3.5,w+5,.7,'#8793c8','#ffffff')
            A.box(x+w*.4,y-15,w*.24,12,*wall);A.box(x+w*.56,y-15,w*.08,12,*shade);A.box(x+w*.39,y-16,w*.26,1.4,*trim);window(x+w*.45,y-11,w*.05,5,True)
            for a in (x+w*.07,x+w*.72):   # solar water heaters
                A.ell(a,y-13,3,4,'#8b96c4','#f4f3ee');A.box(a+1.5,y-13,w*.14,4,'#707cae','#e6e6e0');A.ell(a+w*.14,y-13,3,4,'#59659a','#c9cac4')
                A.poly([(a+1,y-9),(a+w*.14,y-9),(a+w*.17,y-3.5),(a-2,y-3.5)],'#1c2c66','#44687e');A.line([(a+w*.07,y-9),(a+w*.075,y-3.5)],.4,'#42568f','#9dbccb');A.line([(a-.5,y-6.3),(a+w*.155,y-6.3)],.4,'#42568f','#9dbccb')
            dish(x+w*.34,y-8,6);dish(x+w*.95,y-8,5)
            A.line([(x+w*.5,y-16),(x+w*.5,y-25)],1.3,'#59659a','#7d8383')
            for i in range(2):A.line([(x+w*.5-4+i*.6,y-24+i*3),(x+w*.5+4-i*.6,y-24+i*3)],1.2,'#59659a','#7d8383')
        A.done()
    def sign(s,text,font,x,y,n,d):
        """Lettering for save() to add, its top left corner at block x, y."""
        s.signs.append((text,font,round(x),round(y),s.c(n,d)))
    def save(s,n): publish(s.im.crop((0,0,1774,887)),f'{n}-{s.t}',s.signs,s.hold)
# "Buraya bakarlar", pasted up over the top two floors of the block by the bus stop.
# The eye in seven reds, dark to light, one digit to a 2px block.
EYE='555555555565566666666666666666666666666665556666666666 '\
    '555555555555555555666666666555555554444333334455666666 '\
    '445555555555555555555555554443332222222222222233456666 '\
    '444444444444444444444433322222122221111122333344445666 '\
    '444444444444433333322111111111111111223344455555555566 '\
    '433333333333222111111111111111111223444455555555556666 '\
    '333333332211111111100011111111222334444555555555556666 '\
    '333322221111110000000111111122223334445555555555556666 '\
    '322222111111000000011111111122223333444455555555555666 '\
    '222221111110011111111111111111222233344444555555555556 '\
    '222111111111111111111111111111112223334444444555555556 '\
    '222111111111111111111111111111111122233344444444555556 '\
    '222111111111111111111111110111222111112334444444455556 '\
    '222111221111111111000000000000000122211123344444455555 '\
    '222222222211111110000000000013200000111111233444455556 '\
    '222222222222111100110000000025620121000111112344455556 '\
    '222222222222211112210000000001221244310001112344455566 '\
    '322222222222211122210011000001222255432100112234455666 '\
    '333333222222211223310111000001222366543210001223556666 '\
    '333333333332212233331111111111222566654222222334566666 '\
    '444333333322222233332111111111225666654333344555566666 '\
    '444444554333222223333311111111256666544333445556666666 '\
    '555555554433332222233332211224555555443334455566666666 '\
    '555555555444443333333333333444455444333444455666666666 '\
    '555555555544333222332333334444444433334444556666666666 '\
    '666555555444332222222222233333333333444445566666666666 '\
    '666555555554443222122222222333333333444455666666666666 '\
    '666665555555554432222222222233333334445556666666666666 '\
    '666666666666655544333222222333334444455566666666666666 '\
    '666666666666665555444433333334444455556666666666666666 '\
    '666666666666666555555554444444555555666666666666666666 '
CAPS=dict(B='xx. x.x xx. x.x xx.',U='x.x x.x x.x x.x xxx',R='xx. x.x xx. x.x x.x',A='.x. x.x xxx x.x x.x',Y='x.x x.x .x. .x. .x.',K='x.x x.x xx. x.x x.x',L='x. x. x. x. xx')
def poster(im,night):
    a=np.array(im.convert('RGBA'));dark,white,top=('#070817','#b9bad2','#4f1a30') if night else ('#0a0a0c','#f7f5f0','#8a2430')
    reds=('#0a0614','#1c0a1a','#300f20','#461527','#5b1c2e','#702535','#8c3a48') if night else ('#100406','#2a080c','#460d12','#62141a','#7e1c22','#96242a','#ba3a3c')
    for y in range(388,506):a[y,1450:1570,:3]=np.median(a[y,1568:1570,:3],0)   # a blind wall there
    x,y=1452,400;a[y:y+84,x:x+116,:3]=hx(dark);a[y:y+2,x:x+116,:3]=hx(top)
    a[y+84:y+86,x+2:x+118,:3]=(a[y+84:y+86,x+2:x+118,:3]*.8).astype('uint8')   # its shadow
    a[y+20:y+82,x+4:x+112,:3]=np.array([[hx(reds[int(v)]) for v in row] for row in EYE.split()],'uint8').repeat(2,0).repeat(2,1)
    x+=2;y+=6
    for ch in 'BURAYA BAKARLAR':
        if ch==' ':x+=4;continue
        rows=CAPS[ch].split()
        for j,row in enumerate(rows):
            for i,v in enumerate(row):
                if v=='x':a[y+2*j:y+2*j+2,x+2*i:x+2*i+2,:3]=hx(white)
        x+=2*len(rows[0])+2
    return Image.fromarray(a)
def publish(im,name,signs=(),hold=None):
    size=im.size;raw=im;im=pixelate(im)
    if hold:   # already drawn block by block: keep those exactly as they are
        a=np.array(im);b=np.asarray(raw)[::PX,::PX];m=np.asarray(hold)[:b.shape[0],:b.shape[1]]>0;a[:m.shape[0],:m.shape[1]][m]=b[m];im=Image.fromarray(a)
    im=im.resize((im.width*PX,im.height*PX),Image.NEAREST).crop((0,0)+size)
    letters=Image.new('RGBA',(size[0]//LP+1,size[1]//LP+1),(0,0,0,0));d=ImageDraw.Draw(letters)
    for text,font,x,y,tone in signs:
        if font=='emblem':
            for j,row in enumerate(text):
                for i,v in enumerate(row):
                    if v!='.':d.point((x+i,y+j),fill=tone[v])
            continue
        for ch in text:
            rows=font[ch].split()
            for j,row in enumerate(rows):
                for i,v in enumerate(row):
                    if v=='x':d.point((x+i,y+j),fill=tone)
            x+=len(rows[0])+1
    im.alpha_composite(letters.resize((letters.width*LP,letters.height*LP),Image.NEAREST).crop((0,0)+size))
    if name.startswith('road'):im=poster(im,name.endswith('night'))
    im.save(OUT/f'{name}.webp',lossless=True,method=6)
class Art:
    """A patch of a scene drawn K times larger and scaled down, for fine detail."""
    def __init__(s,scene,x0,y0,x1,y1,K=5,whole=False):
        s.whole=whole;s.s=scene;s.o=(q(x0),q(y0));s.k=K*Z;s.K=K;s.x,s.y=s.o[0]/Z,s.o[1]/Z
        s.im=Image.new('RGBA',((q(x1)-s.o[0])*K,(q(y1)-s.o[1])*K),(0,0,0,0));s.d=ImageDraw.Draw(s.im)
    def p(s,x,y):return (round((x-s.x)*s.k),round((y-s.y)*s.k))
    def box(s,x,y,w,h,n,d):
        a,b=s.p(x,y);e,f=s.p(x+w,y+h);s.d.rectangle((a,b,max(a,e-1),max(b,f-1)),fill=s.s.c(n,d))
    def ell(s,x,y,w,h,n,d):
        a,b=s.p(x,y);e,f=s.p(x+w,y+h);s.d.ellipse((a,b,max(a,e-1),max(b,f-1)),fill=s.s.c(n,d))
    def poly(s,pts,n,d):s.d.polygon([s.p(*v) for v in pts],fill=s.s.c(n,d))
    def wash(s,pts,tone,k):   # a thin coat of light or shade over what is there
        m=Image.new('L',s.im.size,0);ImageDraw.Draw(m).polygon([s.p(*v) for v in pts],fill=round(255*k));flat=Image.new('RGB',s.im.size,tone);a=s.im.getchannel('A');s.im=Image.composite(flat,s.im.convert('RGB'),m).convert('RGBA');s.im.putalpha(a);s.d=ImageDraw.Draw(s.im)
    def line(s,pts,w,n,d):s.d.line([s.p(*v) for v in pts],fill=s.s.c(n,d),width=max(1,round((max(w,1.08) if s.whole else w)*s.k)),joint='curve')
    def done(s):
        im=s.im.resize((s.im.width//s.K,s.im.height//s.K),Image.BOX);x,y=s.o
        if s.whole:   # one sample from the middle of every block
            c=s.k//2;im=Image.fromarray(np.asarray(s.im)[c::s.k,c::s.k]);im=im.resize((im.width*Z,im.height*Z),Image.NEAREST)
        s.s.im.alpha_composite(im,(max(0,x),max(0,y)),(max(0,-x),max(0,-y)));s.s.d=ImageDraw.Draw(s.s.im)

def anitkabir(s,cx,base,n,P=3,a=1,ph=7,stone=('#3a3f70','#5a5474','#8a6c6a','#b08a72'),leaf=('#141a44','#232c60')):
    """The mausoleum, block by block and after the photograph: one flat-topped block of honey
    stone, a thin carved cornice over a plain band, tall dark openings between square pillars,
    thicker at the corners, on a stepped terrace. n openings, P blocks apart, pillars a blocks thick."""
    big=a>1;pier=a+(2 if big else 1);deep=3 if big else 1;w=2*pier+n*P-a;x0=round(cx-(w+deep)/2);y0=round(base)-ph
    layer=Image.new('RGBA',s.im.size);pen=ImageDraw.Draw(layer)
    def b(x,y,w,h,n,d):pen.rectangle((x*Z,y*Z,(x+w)*Z-1,(y+h)*Z-1),fill=s.c(n,d))
    foot=y0+ph;band=4 if big else 2;top=y0-band-1;W=w+deep
    # terrace: steps with a lit edge, and the wide stair up the middle
    y=foot;out=[3,7,12] if big else [2,5,8]
    for k,o in enumerate(out):
        for r in range(2 if big and k else 1):b(x0-o,y,W+2*o,1,stone[2-k] if r or not big else stone[3],('#f6e9ca','#e6d3ab','#d2bb90')[k] if not r else ('#dcc79e','#cdb489','#b99f76')[k]);y+=1
    mid=x0+w//2;half=5 if big else 2
    for k in range(y-foot):b(mid-half,foot+k,2*half+w%2,1,('#c79a5e','#8a6a58')[k%2],('#fff8e6','#d9c49b')[k%2])
    for side in (-1,1):   # clipped trees beside the hall, and a lower clump at both ends
        def tree(k,ground,h):
            tx=x0-1-k if side<0 else x0+W+k
            b(tx,ground-h,1,h,leaf[0],'#6f9a58');b(tx,ground-h,1,1,leaf[1],'#93b873')
        for k in range(out[0]+(7 if big else 4)):tree(k,foot+(k>=out[0])+(k>=out[1]),((2,3,4,4,3) if big else (2,3,3,2))[k%(5 if big else 4)])
        for k,h in enumerate((2,3,3,2) if big else (2,2,1)):tree(out[-1]+k,y,h)
    # the side, turned from the sun
    b(x0+w,top+1,deep,foot-top-1,'#4a2a1c','#7a5936');b(x0+w,top+1,deep,1,'#6a4026','#97733f')
    if big:b(x0+w+1,y0+1,1,ph-1,'#2c1712','#523a24')
    # front wall, then the openings
    b(x0,top+1,w,foot-top-1,'#f0c684','#ecd09a' if big else '#f3dcae')
    b(x0,top+1+(band+1)//2,w,1,'#dca960','#e2c288')          # courses in the band
    for i in range(n):
        x=x0+pier+i*P;g=P-a
        for r in range(ph):
            u=r/max(1,ph-1);b(x,y0+r,g,1,mixed(('#5a2a12','#a8581a','#e58f2e','#ffce68'),u),mixed(('#3a2a1e','#463424','#5c4630') if big else ('#5a4531','#6a5239','#856a4b'),u))
        b(x,y0,1,ph-(2 if big else 1),'#7a3e18','#2f2219' if big else '#4c3a29')    # the pillar's shadow
        if big and i%3!=1:b(x+1,y0+4,1,ph-4,'#ffdc8c','#8b6a3e')   # a wall of the hall catching the light
    if big:
        for i in range(n-1):b(x0+pier+i*P+P-1,y0,1,ph,'#d9a058','#d3b179')   # shaded side of each pillar
        b(x0+w-1,y0,1,ph,'#d9a058','#d3b179')
    # cornice
    b(x0-1,top,W+1+(0 if big else 1),1,'#ffe9bd','#fbeecb')
    if big:
        b(x0,top+1,w,1,'#c98f4c','#c9a76c')
        for x in range(x0,x0+w,2):b(x,top+1,1,1,'#f0c684','#ecd09a')
    # far off: each block takes a little from its neighbours, the contrast is low, and the
    # outline lets some of the hill through, as in the city around it
    soft=.14 if s.n else .3;a=np.asarray(layer).astype(float)[::Z,::Z];k=a[...,3:]/255;on=k[...,0]>0;near=np.zeros(a.shape[:2]+(3,));count=np.zeros(k.shape);inner=on.copy()
    for i,j in ((0,1),(0,-1),(1,0),(-1,0)):
        near+=np.roll(a[...,:3]*k,(i,j),(0,1));count+=np.roll(k,(i,j),(0,1));inner&=np.roll(on,(i,j),(0,1))
    rgb=a[...,:3]*(1-soft)+near/np.maximum(count,1)*soft;mean=rgb[on].mean(0);rgb=mean+(rgb-mean)*(1-soft*.5)
    out=np.dstack([rgb,np.where(on,np.where(inner,.95,1-soft),0)*255]).clip(0,255).astype('uint8')
    s.im.alpha_composite(Image.fromarray(out,'RGBA').resize(s.im.size,Image.NEAREST));s.hold.paste(255,(0,0),Image.fromarray((on*255).astype('uint8')))
def mixed(tones,u):
    u*=len(tones)-1;i=min(int(u),len(tones)-2);return '#%02x%02x%02x'%tuple(round(p+(q-p)*(u-i)) for p,q in zip(hx(tones[i])[:3],hx(tones[i+1])[:3]))

def window(t):
    s=Scene(t)
    s.plate((524,120,1774,887),.27,453,218-380*.27)
    s.plate((150,535,390,640),.27,490,228-8,soft=True)
    anitkabir(s,521.5,230,7,ph=6)
    hacettepe(s,1120,526,146,3,INDIGO,8)
    s.plate((700,625,1500,870),.46,453,276,fade=10)
    s.rect(453,380,840,384,'#04051a','#5d8a55')
    # hanging branch
    R=random.Random(11)
    def leaf(x,y,a,l):
        ex,ey=x+l*math.cos(a),y+l*math.sin(a);nx,ny=-math.sin(a)*l*.3,math.cos(a)*l*.3;mx,my=x+(ex-x)*.42,y+(ey-y)*.42
        k=R.randrange(3)
        s.poly([(x,y),(mx+nx,my+ny),(ex,ey),(mx-nx,my-ny)],('#27316a','#36437e','#1c2552')[k],('#6f9a55','#8bb565','#587f4b')[k])
        s.line([(x,y),(ex,ey)],'#56639c','#b4cf80',.5)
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
    wall=np.ones(yy.shape,bool)&~s.mask([(453,55),(830,41),(830,383),(453,383)])&~s.mask([(384,14),(448,52),(448,381),(384,404)])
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
    refl=PL[t].crop((700,380,1100,880)).resize((122,270),Image.LANCZOS);ra=np.array(refl).astype(float);ra[...,3]*=.5
    s.im.alpha_composite(Image.fromarray(ra.astype('uint8'),'RGBA'),(774,470));s.d=ImageDraw.Draw(s.im)
    s.poly([(392,60),(404,67),(404,395),(392,400)],'#10164a','#d7ecf0') if not s.n else s.line([(436,50),(436,384)],'#1a2358','#ffffff',2)
    fr=lambda p,n,d:s.poly(p,n,d)
    fr([(377,8),(386,13),(386,409),(377,413)],'#7a4a48','#fff9ee');fr([(445,48),(453,52),(453,383),(445,386)],'#c9773f','#f6e6c8')
    fr([(377,8),(453,50),(453,59),(377,19)],'#6a4250','#f1dfc0');fr([(377,397),(453,371),(453,385),(377,413)],'#b86e42','#ecd7b2')
    s.line([(386,19),(386,397)],'#2a1f3c','#c9b08a');s.line([(445,56),(445,373)],'#3a2236','#c9b08a');s.line([(453,52),(453,384)],'#ffb060','#fffdf6');s.line([(377,8),(377,413)],'#31284f','#d8c19a');s.line([(384,396),(446,374)],'#ffa657','#fffaf0')
    for a,b in (((380.5,16),(380.5,406)),((448.5,54),(448.5,381))):s.line([a,b],'#a8684a','#fffdf6',.5)
    s.line([(383,15),(449,52)],'#8a5650','#fffaf0');s.line([(383,405),(449,380)],'#e0954f','#fffaf0')
    s.ell(379,206,384,211,'#1b1d45','#9a9c98');s.rect(379,209,384,241,'#1b1d45','#9a9c98');s.ell(379,239,384,244,'#1b1d45','#9a9c98');s.rect(379.5,209,380,241,'#5d466a','#d5d7d2')
    s.rect(381,210.5,400,213.5,'#d98a52','#c3c6c2');s.ell(398,210.5,402.5,213.5,'#d98a52','#c3c6c2');s.rect(381,210.5,400,210.5,'#ffc98a','#f2f4f0');s.rect(381,214,401,214,'#5a3a48','#7f8280')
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
    desk(s)
    # tea: a tulip glass on a red and white saucer
    cx=668;A=Art(s,cx-42,328,cx+50,414,6)
    A.ell(cx-38,400,84,12,'#15163a','#c9ab80')
    A.ell(cx-35,391,70,19,'#70749c','#c6cfd3');A.ell(cx-35,389,70,18,'#eeeae6','#ffffff')
    for k in range(20):
        a0=k*18;a,b=A.p(cx-31,390.4);e,f=A.p(cx+31,404);A.d.pieslice((a,b,e,f),a0,a0+9,fill=s.c('#c8372c','#d0392c'))
    A.ell(cx-25,391.8,50,11,'#e2dcdc','#fbfaf6');A.ell(cx-17,393,34,8,'#b4aebb','#dfe3e2')
    prof=[(349,16.4),(353,15.6),(358,14),(364,12.1),(370,11.4),(376,12.2),(383,14.2),(389,14),(393,11.8),(397,9.4)]
    hw=lambda v:float(np.interp(v,[a for a,_ in prof],[b for _,b in prof]))
    side=lambda a,b,f=1,g=0:[(cx-hw(v)*f+g,v) for v in np.linspace(a,b,40)]+[(cx+hw(v)*f-g,v) for v in np.linspace(b,a,40)]
    A.poly(side(349,397),'#8d8ba4','#e3eeef')
    tea=('#3d0709','#6a0d0d','#98180f','#c42c12','#e04a18','#f2702a') if s.n else ('#7a160c','#97200e','#b83212','#d04a18','#e5682a','#f48a44')
    for i,c in enumerate(tea):   # darker at the edge, glowing in the middle
        f=.93-.13*i;A.poly([(cx-1.5*i*.4+(px-cx)*f,py) for px,py in side(359+i*.4,394-i*1.6)],c,c)
    A.ell(cx-hw(359)*.93,357.3,hw(359)*1.86,3.6,'#f08a3c','#f7a45c');A.ell(cx-hw(359)*.8,357.9,hw(359)*1.6,2.4,'#c23a16','#dd5a22')
    A.line([(cx-hw(v)*.72,v) for v in np.linspace(362,391,30)],1.1,'#ffb98c','#ffe4cf');A.line([(cx+hw(v)*.8,v) for v in np.linspace(366,388,30)],.5,'#e88a5a','#ffd0ae')
    A.line([(cx-hw(v)*.8,v) for v in np.linspace(350.5,357,9)],.8,'#ffffff','#ffffff')
    A.ell(cx-16.4,347,32.8,4.6,'#e4dfe2','#ffffff');A.ell(cx-15.3,347.7,30.6,3.2,'#3a3c64','#cfdfe2')
    A.ell(cx-11,394,22,4.4,'#c9c4ce','#f4f8f8')
    # motion.js puts the spoon in, so that it can stir
    A.done();s.glow(cx,398,46,14,'#ff9a4a',.18)
    return s
def desk(s):
    """Against the wall, left of the window, so the light comes from the right."""
    back,front=387,421
    top=s.mask([(0,back),(349,back),(364,front),(0,front)]);v=np.clip((xx-40)/330,0,1)*.75+np.clip((yy-back)/34,0,1)*.2
    s.shade(s.mask([(0,front+7),(352,front+7),(352,444),(0,444)]),.2+.3*np.clip(xx/360,0,1),[(0,'#03041a'),(1,'#0d1034')],[(0,'#dccaa8'),(1,'#e0cfae')],8)
    s.shade(top,v,[(0,'#15122c'),(.5,'#33243e'),(1,'#8a5646')],[(0,'#b98d62'),(.6,'#cda173'),(1,'#e3bd8c')],14)
    R=random.Random(5)
    for i in range(46):   # grain
        y=back+2+(front-back-3)*R.random();x=R.uniform(-20,330);s.line([(x,y),(min(350,x+20+60*R.random()),y+.4)],R.choice(('#1b1632','#3d2a42')),R.choice(('#b98c60','#d8ae7f','#c39769')),.5)
    s.rect(0,front,364,front+7,'#1c1531','#a87b52');s.line([(0,front),(364,front)],'#a8684a','#f2d3a6',.7);s.line([(0,front+7.5),(364,front+7.5)],'#080920','#7f5c3d',.5)
    s.line([(349,back),(364,front)],'#c9773f','#f6dcb4',.7);s.line([(364.3,front),(364.3,front+7)],'#c9773f','#f2d3a6',.7)
    # lamplight on the wall and desk, softer by day
    warm,k=('#ffb765',1) if s.n else ('#ffdf9a',.75)
    s.glow(32,336,74,62,warm,.42*k,True);s.glow(32,282,40,26,warm,.34*k,True);s.glow(38,402,92,17,warm,.5*k,True)
    A=Art(s,0,262,372,432,5)
    def sh(x,y,w,h):A.ell(x,y,w,h,'#120f27','#a97f57')
    # a lamp, switched on, standing behind the plant
    A.ell(11,393,42,7,'#241a2c','#a97f57');A.ell(18,390.5,28,7,'#4a3138','#8f6a3e');A.ell(18,389,28,6.6,'#c98a4c','#d9ab63');A.ell(24,389.6,13,3,'#f0bd7c','#f0cf90')
    A.box(30.7,308,2.6,84,'#a06a3e','#b98a4a');A.box(32.2,308,1.1,84,'#e8ad68','#ecca88')
    A.ell(12,308,40,7,'#fff1c8','#fff6d8')   # looking up into the light
    A.poly([(21,277),(43,277),(52.5,311),(11.5,311)],'#f2a552','#f3cf8d')
    for f,n,d in ((.78,'#f9b966','#f8dba0'),(.54,'#ffcf85','#fde7b6'),(.28,'#ffe2a8','#fff2cf')):A.poly([(32-11*f,277),(32+11*f,277),(32+20.5*f,311),(32-20.5*f,311)],n,d)
    A.line([(21,277),(43,277)],1.2,'#d98a45','#d9ab63');A.line([(11.5,311),(52.5,311)],1.2,'#ffe0a0','#e3b870');A.box(31,273.5,2,3.5,'#c98a4c','#c99a52')
    # a small plant in a clay pot
    class P:   # drawn at full size around its foot, then set down smaller
        at=lambda x,y:(51+(x-48)*.72,408+(y-402)*.72)
        poly=lambda pts,n,d:A.poly([P.at(*v) for v in pts],n,d)
        line=lambda pts,w,n,d:A.line([P.at(*v) for v in pts],w*.85,n,d)
        box=lambda x,y,w,h,n,d:A.box(*P.at(x,y),w*.72,h*.72,n,d)
        ell=lambda x,y,w,h,n,d:A.ell(*P.at(x,y),w*.72,h*.72,n,d)
    P.ell(22,398,52,10,'#241a2c','#a97f57');px,py=48,371
    R=random.Random(12)
    def leaf(x0,y0,x1,y1,w,tone):
        dx,dy=x1-x0,y1-y0;n=math.hypot(dx,dy);nx,ny=-dy/n*w,dx/n*w
        pts=[(x0+dx*u+nx*f,y0+dy*u+ny*f) for u,f in ((0,0),(.18,.62),(.42,1),(.7,.8),(.9,.34),(1,0),(.9,-.34),(.7,-.8),(.42,-1),(.18,-.62))]
        P.poly(pts,*tone);P.poly(pts[:6],*((('#2b3a74','#8fb866') if tone[1]!='#4f7c46' else ('#18224f','#5d8c50'))));P.line([(x0,y0),(x1,y1)],.5,'#46548c','#c5dc9c')
    for x1,y1,w,d in ((22,338,6,1),(74,342,6,1),(34,316,6.5,1),(64,318,6.5,1),(47,306,6.5,0),(25,355,5.5,0),(72,358,5.5,0),(38,332,6,0),(58,334,6,0)):
        bx,by=px+(x1-px)*.45,py-(py-y1)*.5;P.line([(px,py),(bx,by)],1,'#1c2856','#5f8a4e');leaf(bx,by,x1,y1,w,('#141d47','#4f7c46') if d else ('#1f2c62','#6f9e54'))
    P.poly([(34,373),(62,373),(58.5,402),(37.5,402)],'#5e3340','#c4714a');P.poly([(52,373),(62,373),(58.5,402),(51,402)],'#94513f','#dd8d62');P.poly([(34,373),(38,373),(40.5,402),(37.5,402)],'#3c2238','#a65b3b')
    P.box(32,369,32,6,'#7a4342','#d27e55');P.box(54,369,10,6,'#b5684a','#eaa076');P.box(32,374.4,32,.8,'#371f33','#9a5436');P.ell(34.5,368,27,3,'#1a1228','#5b4130')
    # laptop, turned a little towards the monitor: lid, then the keyboard deck
    turn,lean=math.radians(20),math.radians(14)
    def at(a,b,up=0):   # across, towards us, up
        X,F=a*math.cos(turn)+b*math.sin(turn),b*math.cos(turn)-a*math.sin(turn);k=1+F*.0016
        return 127+X*k,392+F*.3*k-up*k
    # monitor on its stand
    sh(222,396,66,8);A.poly([(252,362),(268,362),(270,396),(250,396)],'#363d6a','#aab0b0');A.poly([(262,362),(268,362),(270,396),(263,396)],'#5b648f','#ced3d1')
    A.ell(230,391.5,60,8.5,'#2b315c','#98a0a0');A.ell(230,390,60,8,'#4a527f','#c6cbca')
    A.box(194,284,132,82,'#1d2350','#262d31');A.box(194,284,132,.9,'#4d568a','#69757a');A.box(325,284,1,82,'#b0704e','#8d999c');A.box(197,287,126,73,'#0f1838','#1f2d36')
    A.box(197,287,25,73,'#141f45','#263741');A.box(222,287,101,5,'#18244e','#2c404b');A.box(224,287,24,5,'#0f1838','#1f2d36');A.box(227,289,16,1.6,'#b9c6ea','#c3d4da')
    for k in range(11):A.box(200+(2.5 if k%4 else 0),294+5.6*k,(15,11,14,9,16,12,10,15,12,10,14)[k],1.6,'#4a5c94' if k!=5 else '#e39a52','#5f7a86' if k!=5 else '#e8a868')
    C={'k':('#d98ac0','#d796c0'),'f':('#7fb4f0','#86b9e0'),'s':('#f0a860','#eab070'),'t':('#b4c0e4','#bccdd4'),'g':('#6fcf97','#7bcb9c'),'c':('#50608f','#627d88')}
    code=((0,'k8 f16 t6'),(1,'t12 k4 s14'),(1,'f12 t18'),(2,'k6 t14 g10'),(2,'t9 f13 s9'),(1,'k9 t8'),(0,''),(0,'c34'),(0,'k8 f20 t8'),(1,'t10 g16'),(1,'k9 t12 s8'))
    for k,(ind,line) in enumerate(code):
        y=295.5+5.6*k;A.box(225,y,2.2,1.4,'#3a4a7e','#4a636e');x=231+5*ind
        for w in line.split():A.box(x,y-.1,int(w[1:]),1.7,*C[w[0]]);x+=int(w[1:])+2
    for k in range(22):A.box(312,294+2.8*k,(4,6,7,5,8,3,6,8,5,2,0,7,8,4,6,5,0,0,0,0,0,0)[k],.9,'#33447c','#48616d')   # overview strip
    A.ell(259,361.6,2,2,'#7fb4f0','#9fb0b4')
    # keyboard and mouse
    sh(204,411,104,5);A.poly([(210,402),(302,402),(306,413),(206,413)],'#4d5583','#e8e9e5');A.poly([(206,413),(306,413),(305.5,415),(206.5,415)],'#2a3060','#b4b9b6')
    for rr in range(4):
        y=403+2.4*rr;a,b=211.5-.9*rr,300.5+.9*rr;n=18
        for k in range(n):
            if rr==3 and 5<=k<=11:continue
            A.box(a+(b-a)*k/n,y,(b-a)/n-.8,1.7,'#232954' if (rr,k)!=(0,0) else '#d9814a','#ffffff' if (rr,k)!=(0,0) else '#e99a62')
        if rr==3:A.box(a+(b-a)*5/n,y,(b-a)*7/n-.8,1.7,'#232954','#ffffff')
    A.poly([(313,400),(343,400),(349,417),(315,417)],'#171a3e','#59666b')
    A.ell(323,403,13,10.5,'#10122c','#3c464a');A.ell(323.5,402,12,10,'#5d6694','#f3f4f1');A.ell(330,403,5,8,'#8a7f9c','#ffffff');A.line([(329.3,402.3),(329.3,406.5)],.5,'#2a3060','#aab1b0')
    A.done()
    # The laptop leans across the grid, so it is built from whole blocks: every edge
    # and every line on its screen climbs in the same even steps.
    lid=lambda a,v:at(a,-v*math.sin(lean),1.5+v*math.cos(lean))
    quad=lambda f,a,b,c,e,n,d:s.poly([f(a,b),f(c,b),f(c,e),f(a,e)],n,d)
    deck=lambda a,b:at(a,b,1.5)
    s.poly([at(-46,2),at(44,-1),at(47,60),at(-43,64)],'#120f27','#a97f57')
    quad(lid,-43,65,43,0,'#59618f','#c9cecd');quad(lid,-41,63,41,3,'#0a0c22','#1f2629');quad(lid,-39,60,39,6,'#101a3a','#22323b');quad(lid,-39,60,39,56.5,'#1c2a56','#31454f')
    s.step(lid(-43,65.5),lid(43,65.5),'#9aa3cf','#f4f6f4');s.step(lid(43.4,65),lid(43.4,0),'#a8684a','#f4f6f4')
    for k,c in enumerate((('#e0604a','#d9705c'),('#e8b24a','#e0b45c'),('#5fb87a','#6fbb83'))):x,y=lid(-36.5+3*k,58.5);s.rect(int(x),int(y),int(x),int(y),*c)
    for k in range(8):   # a test run, all green
        v=52-6*k;x,y=(int(c) for c in lid(-36,v))
        for i,j in ((0,0),(1,1),(2,0),(3,-1)):s.rect(x+i,y+j,x+i,y+j,'#63d08c','#72d397')
        s.step(lid(-29,v),lid(-29+(34,27,41,30,22,38,12,25)[k],v),'#8fa6d8','#a9c0c8')
        if k<7:s.step(lid(24,v),lid(33,v),'#3d5288','#57727d')
    quad(deck,-43,0,43,58,'#6b74a4','#dde0de');s.step(deck(-43,59),deck(43,59),'#a3abd6','#ffffff');s.step(*[(x,y+1) for x,y in (deck(-43,59),deck(43,59))],'#3a4170','#b4bab8')
    s.step(deck(-43,.6),deck(43,.6),'#2a3060','#969d9c');quad(deck,-39,5,39,34,'#262c56','#59656a')
    for rr in range(4):   # keys
        for k in range(15):a=-37.6+5.1*k;s.step(deck(a,9+7*rr),deck(a+3,9+7*rr),'#4a5488','#8b989d')
    quad(deck,-14,38,14,53,'#59618f','#c4c9c7')
    s.glow(40,352,24,44,'#ffb765',.36)   # lamplight catching the leaves
    # the screens light the desk and wall at night
    s.glow(260,325,100,66,'#5a78d8',.2);s.glow(260,404,64,14,'#6f8ae0',.28);s.glow(137,354,62,44,'#4f72cc',.16);s.glow(137,394,44,10,'#6f8ae0',.22)
def road(t):
    s=Scene(t);vx,vy=590,325
    s.poly([(290,322),(344,279),(400,276),(400,330),(290,330)],'#0b0f31','#a5bf92');s.poly([(690,243),(705,243),(760,262),(760,330),(690,330)],'#0b0f31','#b3c9a0')
    s.plate((0,120,1774,887),.2,609-1328*.2,266-380*.2)
    anitkabir(s,396.5,280.5,6,ph=5)
    s.poly([(0,312),(345,312),(420,332),(700,332),(887,326),(887,444),(0,444)],'#080b29','#82aa64')
    hacettepe(s,990,618,140,3,INDIGO,8)
    # left bank
    for x,y,w,h,seed,fl,cols,roof,bal in ((46,258,86,68,3,4,5,'tile',(1,)),(136,280,74,50,6,3,4,'flat',(2,)),(260,287,60,42,5,3,4,'tile',()),(328,295,50,32,8,2,3,'tile',()),(406,305,38,24,9,2,3,'tile',())):s.house(x,y,w,h,seed,fl,cols,.25,roof,bal)
    for i,(x,y,r) in enumerate(((10,285,44),(84,318,24),(112,324,20),(150,322,20),(232,312,27),(252,322,20),(322,322,17),(388,318,20),(406,323,15),(455,324,12),(486,326,9))):s.tree(x,y,r,i+20,1 if i in(2,4,5,8) else 0)
    # right bank
    s.house(800,118,116,230,41,6,4,.24,'flat',(1,3));s.house(724,192,86,154,42,5,3,.28,'tile',(1,));s.house(674,260,50,70,43,3,3,.28,'tile',())
    for i,(x,y,r) in enumerate(((868,300,34),(800,292,36),(748,318,28),(706,326,19),(680,328,12),(662,329,8))):s.tree(x,y,r,i+50,-1)
    for i,(x,y,r) in enumerate(((880,358,20),(838,350,17),(800,344,14),(768,341,11),(742,339,9),(720,337,7),(700,335,6))):s.tree(x,y,r,i+70,-1)
    # pavements and road
    rd=s.mask([(552,328),(628,328),(887,424),(887,444),(0,444),(0,404)])
    s.poly([(626,328),(640,326),(887,392),(887,424)],'#2a2a52','#cbb995')
    for k in range(46):   # paving joints
        z=1/(1+.11*k);s.line([(vx+300*z,vy+67*z),(vx+300*z,vy+101*z)],'#1f2148','#b3a07c',.5)
    for f in (.33,.66):s.line([(627+5*f,328),(887,424-32*f)],'#1f2148','#b3a07c',.5)
    s.line([(628,328),(887,424)],'#7a6a7c','#f3ead6',2);s.line([(630,331),(887,427)],'#12143a','#8f8a80',2)
    v=.25+.35*np.clip((yy-vy)/120,0,1)
    s.shade(rd,v,[(0,'#171c47'),(1,'#0a0d2c')],[(0,'#b1b5b2'),(1,'#8b9092')],12)
    # worn asphalt: patches, tyre tracks, a manhole
    R=random.Random(21)
    for i in range(900):
        z=.12+.88*R.random()**.6;x=vx+(R.random()*1200-760)*z;y=vy+119*z
        if 0<=x<W and y<H and rd[q(y)-1 if q(y)>=H*Z else q(y),q(x) if q(x)<W*Z else -1]:s.line([(x,y),(x+(1+4*R.random())*z,y)],R.choice(('#1b214f','#0c1030')),R.choice(('#9aa09f','#b9bdb9','#a2a7a5')),.5)
    s.ell(452,398,480,405,'#080b28','#767c7e');s.ell(454,399,478,404,'#1a2050','#8f9596')
    for k in range(4):s.line([(457+5*k,400),(457+5*k,403)],'#080b28','#767c7e',.5)
    # garden wall on the left
    top=lambda x:np.interp(x,[0,552],[334,326]);bot=lambda x:np.interp(x,[0,552],[388,329])
    s.poly([(0,top(0)+16),(552,326),(552,329),(0,388)],'#262c58','#d9c6a2')
    for x in np.arange(2,540,3.2):   # railing
        if bot(x)-top(x)>7:
            k=(bot(x)-top(x))/54;s.line([(x,top(x)+1),(x,top(x)+17*k)],'#39437c','#5f6a6c',.5);s.ell(x-.7,top(x)-.6,x+.2,top(x)+.4,'#6a76ae','#7f8a8c')
    s.line([(0,top(0)+4),(552,326)],'#39437c','#5f6a6c',.5)
    R=random.Random(4)   # coursed stone
    face=lambda x:(top(x)+16*(bot(x)-top(x))/54,bot(x))
    for k in range(5):
        x=-6*R.random()
        while x<548:
            z=(bot(min(551,max(0,x)))-top(min(551,max(0,x))))/54;L=(9+9*R.random())*max(.12,z);x1=min(552,x+L)
            if L>1.6:
                a,b=face(max(0,x));c,e=face(x1);f0,f1=k/5,(k+1)/5;g=.35
                s.poly([(x+g,a+(b-a)*f0+g),(x1-g,c+(e-c)*f0+g),(x1-g,c+(e-c)*f1-g),(x+g,a+(b-a)*f1-g)],*R.choice((('#2c3363','#dccaa6'),('#262c58','#d0bb94'),('#323a6c','#e6d6b4'),('#2a2f5c','#c9b38c'))))
            x=x1
    a,_=face(0);s.line([(0,a),(552,327)],'#59639a','#f6ead0',1.2);s.line([(0,a+1.2),(552,327.5)],'#161b45','#b39d78',.5)
    for k in range(34):
        z=1/(1+.145*k);x=vx-600*z+10
        if 0<=x<552:
            w=max(1,9*z);h=bot(x)-top(x)
            s.rect(x-w,top(x)-1,x+w,bot(x),'#39406f','#ead9b8');s.rect(x+w*.4,top(x)-1,x+w,bot(x),'#1f2450','#c9b288')
            if w>2.5:
                for j in range(1,5):s.line([(x-w,top(x)+h*j/5),(x+w,top(x)+h*j/5)],'#2a3060','#d3bf9a',.5)
                s.rect(x-w,top(x)-1,x-w,bot(x),'#5a649a','#fbf2de')
            s.rect(x-w-1.5*z-.5,top(x)-3.5*z-.5,x+w+1.5*z+.5,top(x)-1,'#a06a48','#fff4dc');s.rect(x-w-1.5*z-.5,top(x)-1.6*z-.5,x+w+1.5*z+.5,top(x)-1,'#5e4250','#cdb78f')
            if w>2:s.ell(x-w*.55,top(x)-3.5*z-w*1.1,x+w*.55,top(x)-3.5*z,'#7c5a58','#f1e3c4')
    s.poly([(0,397),(552,330),(552,333),(0,406)],'#12173f','#a2a6a3')
    s.poly([(0,388),(552,328),(552,330),(0,397)],'#34345e','#dccaa6');s.line([(0,397),(552,330)],'#c27a42','#fff6e0')
    # two lanes each way. f runs from the left kerb (0) to the right one (1);
    # motion.js uses the same lanes to place the traffic
    lx=lambda f,y:(552-7.667*(y-332))*(1-f)+(630+2.677*(y-331))*f
    at=lambda f,z:(lx(f,326+122*z),326+122*z)
    far=.025   # just over the crest
    def stripe(f,w,z0,z1,n='#8d90b4',d='#fffaf0'):
        ys=[z0+(z1-z0)*k/8 for k in range(9)];s.poly([at(f-w,z) for z in ys]+[at(f+w,z) for z in reversed(ys)],n,d)
        if w<.01:s.line([at(f,z) for z in ys],n,d)      # never thinner than one block
    for a,b in ((.06,.25),(.275,.462),(.54,.735),(.76,.955)):   # wheel tracks
        for m in (.28,.72):stripe(a+(b-a)*m,.014,far,1,'#0f133a','#989d9d')
    for f in (.05,.97):stripe(f,.0035,far,1)
    # Lane dividers, row by row: evenly spaced dashes from under the bonnet to the crest.
    # Far off they shorten to a block with a block between, and never run together.
    rows=[];y=434;k=0
    while y>=329:
        a,b=(326+122/(1.13+.36*k+e) for e in (0,.17));n=max(1,round(a-b));rows+=[y-i for i in range(n)]
        k+=1;y=min(y-n-1,round(326+122/(1.13+.36*k)))
    for f in (.2625,.7475):
        for y in rows:
            w=.0045*(lx(1,y)-lx(0,y));a,b=sorted((lx(f,y),lx(f,y+1)));a,b=(a,b) if b-a>3 else (lx(f,y)-w,lx(f,y)+w)
            x0=round(a);s.rect(x0,y,x0+max(1,round(b-a))-1,y,'#8d90b4','#fffaf0')
    for f,z,flip in ((.636,.5,0),(.859,.5,0)):   # arrows on the tarmac
        m=lambda u:z*(1+.0)*(1.28**(-u if flip else u))
        col=('#7d81a8','#f3efe4')
        s.poly([at(f-.007,m(1)),at(f+.007,m(1)),at(f+.007,m(-.2)),at(f-.007,m(-.2))],*col);s.poly([at(f-.026,m(-.2)),at(f+.026,m(-.2)),at(f,m(-1))],*col)
    for k in range(9):   # yellow zigzag where the buses stop
        a,b=.2+.028*k,.2+.028*(k+1);f0,f1=(.945,.915) if k%2 else (.915,.945)
        s.poly([at(f0-.003,a),at(f0+.003,a),at(f1+.003,b),at(f1-.003,b)],'#b5803a','#f0b92a')
    # planted median with a kerb
    m0,m1=.475,.525;zs=[far+(1.02-far)*(k/30)**1.6 for k in range(31)];up=lambda f,z,h:(at(f,z)[0],at(f,z)[1]-h*z)
    stripe(.455,.003,far,1.02);stripe(.545,.003,far,1.02)
    s.poly([at(m0,z) for z in zs]+[at(m1,z) for z in reversed(zs)],'#2c3160','#b9b4a4')
    s.poly([up(m0,z,5) for z in zs]+[up(m1,z,5) for z in reversed(zs)],'#4d5486','#f0eadb')
    s.poly([up(m0+.007,z,5) for z in zs]+[up(m1-.007,z,5) for z in reversed(zs)],'#141a3c','#86ab5e')
    for k in range(26):   # kerb stones, alternately dark
        z0=1.02/(1+.2*k);z1=1.02/(1+.2*k+.1)
        for a,b in ((m0,m0+.007),(m1-.007,m1)):s.poly([up(a,z0,5),up(b,z0,5),up(b,z1,5),up(a,z1,5)],'#3a4070','#d3cab6')
    R=random.Random(77)
    for k in range(34,-1,-1):   # clipped shrubs and flowers
        z=1/(1+.17*k);x,y=up(.5+.006*R.uniform(-1,1),z,5);rr=10.5*z*R.uniform(.8,1.1)
        s.tree(x,y-rr*.45,rr,k+300,0)
        if z>.16:
            for i in range(int(16*z)+2):
                fx,fy=x+rr*R.uniform(-.9,.9),y-rr*R.uniform(-.1,1.0);s.ell(fx,fy,fx+1.3*z,fy+1.1*z,*R.choice((('#7a4560','#e8607a'),('#8c6a50','#ffd35a'),('#6d6f9c','#ffffff'))))
    # wet road, lit from the lamps
    lamps=[254/(1+.95*k) for k in range(5)]
    foot=lambda dx:((328+(vx+dx-628)*.3707)+(326+(vx+dx-640)*.2672))/2-.3   # middle of the pavement
    if s.n:
        R=random.Random(9)
        for k,dx in enumerate(lamps):
            for side in (1,):
                x=vx+dx*.74;y0=vy+dx*.3+4;ln=78*dx/254+9
                for j in range(int(ln*2.6)):
                    e=R.random();yj=y0+ln*e;wj=max(.6,dx*.032*(1-e*.6)*(.3+R.random()))
                    if 0<=x<W and yj<H and rd[int(yj*Z),int(min(W-1,max(0,x))*Z)]:
                        s.line([(x-wj+R.uniform(-2,2),yj),(x+wj+R.uniform(-2,2),yj)],R.choice(('#ff9a35','#c9691f','#7d431f','#e58428','#a85a20')),'#ffffff',.5)
    # street lamps, far to near
    for dx in reversed(lamps):
        x=vx+dx;y=foot(dx);h=dx*1.1;w=max(1,round(dx/55))
        w=max(.5,dx/58);a=dx*.17;hy=y-h
        s.poly([(x,hy),(x+w*.8,hy),(x+w,y),(x-w*.15,y)],'#8e522c','#828c8f');s.poly([(x,hy),(x+w*.3,hy),(x+w*.25,y),(x-w*.15,y)],'#f09a4a','#c3cbcc')
        if w>1.4:s.rect(x-w*.4,y-h*.2,x+w*1.2-1,y,'#6f4130','#727d80');s.rect(x-w*.4,y-h*.2,x-w*.1-.5,y,'#c27a42','#aeb7b8');s.rect(x-w*.6,y-h*.205,x+w*1.4-1,y-h*.19,'#a8683c','#98a2a4')
        s.line([(x+w*.4,hy+dx*.03),(x-a*.25,hy-a*.1),(x-a*.75,hy-a*.16)],'#c47a3c','#8d979a',max(.5,w*.45))
        g=dx*.1;s.poly([(x-a*.62,hy-a*.22),(x-a*.62-g*.5,hy-a*.22-g*.16),(x-a*.62-g*1.1,hy-a*.16),(x-a*.62-g*1.1,hy-a*.16+g*.12),(x-a*.6,hy-a*.1)],'#a8683c','#8d979a')
        s.ell(x-a*.62-g*1.05,hy-a*.16-g*.02,x-a*.62-g*.1,hy-a*.16+max(.6,g*.2),'#fff0c4','#dfe5e3')
    for dx in lamps:
        a=dx*.16;s.glow(vx+dx-a,foot(dx)-dx*1.1,dx*.16+3,dx*.12+3,'#ffa540',.75)
        s.glow(vx+dx,foot(dx),dx*.4,dx*.16,'#ff9435',.2)
    bus_stop(s)
    # bonnet and wipers
    s.poly([(0,444),(0,438),(200,433),(640,433),(887,438),(887,444)],'#05061c','#49565c')
    s.line([(70,436),(180,427),(305,431)],'#03041a','#39454b',3);s.line([(600,433),(720,426),(850,433)],'#03041a','#39454b',3)
    # halo pixels round the lamps over open sky
    if s.n:
        a=np.array(s.im);free=a[...,3]<10;g=np.zeros(yy.shape)
        for dx in lamps:g=np.maximum(g,np.exp(-(((xx-(vx+dx*.84))/(dx*.13+3))**2+((yy-(foot(dx)-dx*1.11))/(dx*.1+3))**2)*2))
        a[free]=np.dstack([np.full(yy.shape,255),np.full(yy.shape,150),np.full(yy.shape,50),np.clip(g+BAYER*.08*(g>.04),0,1)*150]).astype('uint8')[free];s.im=Image.fromarray(a);s.d=ImageDraw.Draw(s.im)
    return s
def bus_stop(s):
    """A glass shelter on the right-hand pavement, where motion.js keeps people waiting."""
    inner=lambda y:630+2.677*(y-331);outer=lambda y:640+3.742*(y-326)
    A=Art(s,690,225,850,410,5,True);o=lambda x,y:(x,y)
    ya,yb=361,374;pos=lambda g,y,h=0:o(inner(y)+(outer(y)-inner(y))*g,y-h*1.75*(y-326))
    F,B=.36,.9;frame=('#4a5288','#59686d');dark=('#20264f','#3f4c50')
    A.poly([pos(F-.05,yb+1),pos(B,yb+1),pos(B,ya),pos(F-.05,ya)],'#1a1d45','#ab9a78')
    lit=('#8f93b8','#cfe3e4')
    A.poly([pos(B,ya),pos(B,yb),pos(B,yb,.93),pos(B,ya,.93)],*lit)                      # back glass
    A.poly([pos(F,ya),pos(B,ya),pos(B,ya,.93),pos(F,ya,.93)],'#767ba6','#bcd6da')        # far end
    A.poly([pos(B,366,.1),pos(B,372.6,.1),pos(B,372.6,.8),pos(B,366,.8)],'#ffd18a','#e8743c');A.poly([pos(B,367,.2),pos(B,371.6,.2),pos(B,371.6,.45),pos(B,367,.45)],'#e07a3a','#fff3d8')
    A.poly([pos(.72,ya+1,.27),pos(.72,yb-1,.27),pos(B,yb-1,.27),pos(B,ya+1,.27)],'#a5683a','#b98350');A.line([pos(.74,yb-1.5,.27),pos(.74,yb-1.5)],.6,*dark)
    for g,y in ((F,ya),(B,ya),(B,yb),(F,yb)):A.line([pos(g,y),pos(g,y,.95)],1.1,*frame)
    A.poly([pos(F-.2,ya-.5,.95),pos(B+.06,ya-.5,.95),pos(B+.06,yb+.6,.95),pos(F-.2,yb+.6,.95)],*dark)      # roof, from below
    A.poly([pos(F-.2,yb+.6,.93),pos(B+.06,yb+.6,.93),pos(B+.06,yb+.6,1.1),pos(F-.2,yb+.6,1.1)],'#2f56b4','#2f66bd')
    A.poly([pos(F-.2,ya-.5,.94),pos(F-.2,yb+.6,.93),pos(F-.2,yb+.6,1.1),pos(F-.2,ya-.5,1.1)],'#4a72cf','#4d86d8')
    x,y=pos((F-.2+B+.06)/2,yb+.6,1.015);s.sign('DURAK',CAPS,x*Z/LP-9.5,y*Z/LP-2.5,'#fff6e0','#ffffff')
    # the flag sign, at the far end of the bay
    x,f=inner(356)+5,356;A.line([(x,f),(x,f-56)],.9,*frame);A.box(x-5,f-57,10,11.5,'#f4efe2','#ffffff');A.box(x-4.3,f-56.3,8.6,10.1,'#2f56b4','#2f66bd')
    s.sign('D',CAPS,x*Z/LP-1.5,(f-51.2)*Z/LP-2.5,'#fff6e0','#ffffff');A.box(x-3.6,f-44,7.2,6.5,'#c9c3d8','#eef0ea')
    # speed limit
    x,f=822,402;A.line([(x,f),(x,f-140)],1.8,'#5a6296','#9aa5a8');A.line([(x-.5,f),(x-.5,f-140)],.5,'#8a93c4','#d3dadb')
    A.ell(x-16.5,f-163,33,33,'#6a2434','#b9bdb8');A.ell(x-16,f-162.5,32,32,'#cf3a35','#d8342c');A.ell(x-11.6,f-158.1,23.2,23.2,'#f1ead8','#ffffff')
    s.sign('50',BIG,x*Z/LP-4.5,(f-146.6)*Z/LP-3.5,'#14141c','#14141c')
    A.done()
    G=Art(s,690,225,850,410,5,True)   # near end, clear glass
    G.d.polygon([G.p(*v) for v in (pos(F,yb),pos(B,yb),pos(B,yb,.93),pos(F,yb,.93))],fill=(150,170,215,46) if s.n else (225,243,245,90))
    G.d.polygon([G.p(*v) for v in (pos(.55,yb),pos(.68,yb),pos(.86,yb,.93),pos(.73,yb,.93))],fill=(220,225,255,40) if s.n else (255,255,255,90));G.done()
    s.glow(775,345,34,34,'#ffd9a0',.3)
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
        s.shade(m,np.clip(g+(R.rand(*yy.shape)-.5)*.16,0,1),[(0,'#1c1c45'),(.45,'#5e4256'),(1,'#d08a4c')],[(0,'#9b8a70'),(.55,'#c9b08a'),(1,'#ead6ae')],8)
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
    # the sign: emblem and lettering in blocks, on a frame of thin posts
    tw=across('Hacettepe',SMALL);bx=round((left+(w-face)/2)/LP-(tw+13)/2);by=round((top-3)/LP)-15
    for k in range(1,tw+13,5):box((bx+k)*LP,(by+14)*LP,LP*.7,top-(by+14)*LP,T['band'],'#8b938f')
    s.signs.append((EMBLEM,'emblem',bx,by,{'r':s.c('#e02733','#e5202a'),'w':s.c('#ffffff','#ffffff')}))
    for dx,dy in ((-1,0),(1,0),(0,-1),(0,1),(1,1)):s.sign('Hacettepe',SMALL,bx+13+dx,by+7+dy,'#0b0e2c','#3d5947')   # an edge, so white reads on the hills
    s.sign('Hacettepe',SMALL,bx+13,by+7,'#ffffff','#ffffff')
    tx,ty,tw,cap=(bx+13)*LP,(by+13)*LP,tw*LP,6*LP
    im=im.resize((im.width//K,im.height//K),Image.BOX)
    if s.n:   # the lettering glows a little
        g=Image.new('L',s.im.size);ImageDraw.Draw(g).rectangle((tx-2,ty-cap-1,tx+tw+2,ty+1),fill=70);g=g.filter(ImageFilter.GaussianBlur(4))
        halo=Image.new('RGBA',s.im.size,(255,214,160,0));halo.putalpha(g);s.im.alpha_composite(halo)
    s.im.alpha_composite(im,(x0-pad,top-pad));s.d=ImageDraw.Draw(s.im)
    leaf=list(zip(T['leaf'],('#5a8a4c','#6b9a55','#86b066','#a3c67c')));u=unit/4
    for i in range(int(w/2/u)+3):s.tree(x0/2-3+i*u*1.05,base/2+R.uniform(0,1.2),u*(.75+R.random()*.55),seed*50+i,0,leaf)
def campus(t):
    """Hacettepe for the Research skyline. Clear everywhere else: it lies over that plate."""
    s=Scene(t);hacettepe(s,948,646,226,4,TEAL,10)
    anitkabir(s,132.5,284.5,9,4,2,11,('#1f4c57','#3f6468','#86806a','#b8a67c'),('#0b2a34','#16444c'))
    return s
def paving(s,L):
    """The flat roof: square slabs in perspective, set block by block. Every slab has its own
    slight tone, the joints are single unbroken lines and the light falls off in calm steps."""
    y,x=np.mgrid[:H,:W].astype(float)+.5;d=y-L(x);on=d>=0;R=np.random.default_rng(5)
    rows=np.array([0,19,32,50,74,105,144,190]);row=np.clip(np.searchsorted(rows,d,side='right')-1,0,6)
    u=(x+620*d/240)/(1+d/240);col=np.floor(u/46+row%2*.5).astype(int)    # joints fan out towards us
    tone=R.uniform(-1,1,(8,64))[row,col%64]
    fall=np.clip(d/130,0,1);fall=np.floor(fall*7+(BAYER[::Z,::Z][:H,:W]*.5))/7
    a,b=[np.array([int(c[i:i+2],16) for i in (1,3,5)],float) for c in (('#15183c','#080a24') if s.n else ('#d9b592','#bb9170'))]
    rgb=a+(b-a)*np.clip(fall,0,1)[...,None]+tone[...,None]*(1.6 if s.n else 4)
    joint=np.zeros(on.shape,bool);joint[1:]|=row[1:]!=row[:-1];joint[:,1:]|=(col[:,1:]!=col[:,:-1])&(row[:,1:]==row[:,:-1]);lit=np.roll(joint,1,0)&~joint
    rgb=np.where(joint[...,None],rgb*(.62 if s.n else .86),np.where(lit[...,None],rgb*(1.18 if s.n else 1.035),rgb))
    im=Image.fromarray(np.dstack([rgb,on*255.]).clip(0,255).astype('uint8'),'RGBA').resize((W*Z,H*Z),Image.NEAREST)
    s.im.alpha_composite(im);s.d=ImageDraw.Draw(s.im);s.hold.paste(255,(0,0),Image.fromarray((on*255).astype('uint8')))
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
    s.plate((1340,120,1774,887),k,681,y0,flip=True);s.plate((1340,120,1610,887),k,811,y0)   # and on, past the chimney
    s.plate((560,430,1010,650),k,672,277,soft=True)   # hides the mirrored road
    s.plate((0,120,1774,887),k,150,y0)
    anitkabir(s,230,320.5,8,ph=7)
    hacettepe(s,848,670,150,3,INDIGO,8)
    s.plate((60,660,960,880),.5,-6,334,fade=8)
    L=lambda x:425-109*x/887
    body=s.mask([(0,L(0)),(887,L(887)),(887,444),(0,444)])
    paving(s,L)
    s.poly([(0,L(0)-1),(887,L(887)-1),(887,L(887)+9),(0,L(0)+6)],'#20234c','#f0dcb9')
    s.line([(0,L(0)-1),(887,L(887)-1)],'#e28a3e','#fffaf0',2);s.line([(0,L(0)+7),(887,L(887)+10)],'#07081f','#a98564',2)
    for x in range(60,887,92):s.line([(x,L(x)),(x+1,L(x)+8)],'#0c0e2c','#c3a27c')
    # the chimney's shadow: its own outline, shaft, cap and pot, laid over the ledge and slabs away from the light
    at=lambda u,v:(786+66*u+.62*v,327+v-8*u*min(1,v/14))
    m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon([at(*c) for c in ((0,0),(0,44),(-.09,44),(-.09,49),(.18,49),(.18,59),(.82,59),(.82,49),(1.09,49),(1.09,44),(1,44),(1,0))],fill=95 if s.n else 58)
    dark=Image.new('RGBA',(W,H),'#03041a' if s.n else '#4a2c2c');dark.putalpha(m);s.im.alpha_composite(dark.resize(s.im.size,Image.NEAREST));s.d=ImageDraw.Draw(s.im)
    # chimney
    s.rect(786,236,852,328,'#2a2d58','#e3c3a0');R=random.Random(6)
    for j in range(17):
        x=786-(j%2)*5.5
        while x<853:
            a,b=max(786,x),min(852.5,x+10.2);k=(a-786)/67
            if b>a+.6:
                n,d=R.choice((('#1b1f4a','#c98d68'),('#161a42','#bd7f5c'),('#20244f','#d59a74'),('#191c46','#c48462'))) if k<.7 else R.choice((('#0d1030','#a86f52'),('#0a0c28','#9c6549')))
                if k<.04:n='#9a5c3a'
                s.rect(a,236.5+5.5*j,b-1,236.5+5.5*j+4-.0,n,d)
            x+=11
    s.rect(780,228,858,237,'#252954','#e6cda8');s.rect(780,228,858,229,'#c27a42','#fffaf0');s.rect(780,228,782,237,'#a0623c','#fff2d8')
    s.rect(798,212,840,228,'#1c204a','#b9785a');s.rect(798,210,840,213,'#b36d3e','#f0d3ae')
    for x in (804,816,828):s.rect(x,216,x+6,226,'#07081f','#70432f')
    s.line([(887,170),(880,200),(868,222),(852,232)],'#0a0c28','#5d5148')
    # aerial
    s.rect(759,180,762,L(760),'#2a2036','#6c7376');s.line([(759,180),(759,L(760))],'#a8663a','#a9b1b3')
    for y in (212,250,290):s.rect(757,y,764,y+3,'#3a2c40','#565e62')
    s.line([(708.5,204),(812.5,173)],'#c17a44','#7d8689',2)   # balanced on the pole
    for j in range(8):
        x=760.5+12.5*(j-3.5);y=188.5-31*(x-760.5)/104;s.line([(x-7,y-7),(x+7,y+6)],'#b06d40','#8d979a',.7)
    s.rect(757,185,764,191,'#3a2c40','#565e62')
    s.line([(760,206),(752,222),(757,250)],'#141638','#4c5356')
    return s
def rider(A,cx,top,k,look,floor,face=False):
    """Someone seen through glass, from behind or, with face, from the front."""
    hair,coat,skin=((('#10122e','#3a2c26'),('#1c2350','#4f6a72'),('#3a2f4c','#a07c68')),(('#141228','#241f1e'),('#33203f','#84524a'),('#3a2f4c','#a07c68')),
        (('#1a1a3a','#57412e'),('#20304e','#5d7050'),('#352b48','#8f6d5a')),(('#0f1230','#2b2726'),('#232a5e','#4c5a86'),('#3a2f4c','#a07c68')))[look%4]
    w=8.4*k;y=top+10*k
    A.poly([(cx-2*k,y-2*k),(cx+2*k,y-2*k),(cx+2.6*k,y+k),(cx+6*k,y+2.2*k),(cx+7.4*k,y+5*k),(cx+7.6*k,floor),(cx-7.6*k,floor),(cx-7.4*k,y+5*k),(cx-6*k,y+2.2*k),(cx-2.6*k,y+k)],*coat)
    A.box(cx-1.8*k,y-2.4*k,3.6*k,3.2*k,*skin)
    A.ell(cx-w/2,top,w,10*k,*(skin if face else hair))
    if face:
        A.ell(cx-w/2,top-.4*k,w,5*k,*hair);A.box(cx-w/2,top+2*k,1.4*k,3.6*k,*hair)
    elif look%2:A.box(cx-w/2,top+5*k,w,5.4*k,*hair)   # longer hair
def glazing(A,x0,x1,X0,X1,y0,y1,people=()):
    """A window, narrower at the top, with riders behind its reflections."""
    A.poly([(X0,y1),(x0,y0),(x1,y0),(X1,y1)],'#1c2350','#3a525c');A.poly([(X0+(x0-X0)*.45,y1-(y1-y0)*.45),(x0,y0),(x1,y0),(X1+(x1-X1)*.45,y1-(y1-y0)*.45)],'#222a5a','#466069')
    for who in people:rider(A,*who[:4],y1,*who[4:])
    w=x1-x0;h=y1-y0;at=lambda f:x0+w*f
    for a,b in ((.06,.2),(.25,.3)):A.wash([(at(a+.1),y0),(at(b+.1),y0),(at(b)-h*.32,y1),(at(a)-h*.32 if at(a)-h*.32>X0 else X0,y1)],'#8fb6cc' if A.s.n else '#d6ecf2',.26 if A.s.n else .4)
    A.poly([(x0,y0),(x1,y0),(x1+(X1-x1)*.07,y0+h*.07),(x0+(X0-x0)*.07,y0+h*.07)],'#0d1030','#1d2a30')   # shadow of the roof edge
def polish(A,x0,x1,y0,y1):
    """Light from the left and above, shade to the right and below, in gentle steps."""
    w=x1-x0;h=y1-y0;dark='#050720' if A.s.n else '#23283a'
    for k in (.16,.1,.045):A.wash([(x1-w*k,y0),(x1,y0),(x1,y1),(x1-w*k,y1)],dark,.05)
    for k in (.5,.68,.86):A.wash([(x0,y0+h*k),(x1,y0+h*k),(x1,y1),(x0,y1)],dark,.045)
def wheels(A,xs,y,w,h):
    for x in xs:
        A.ell(x,y,w,h,'#05060f','#1f2224');A.box(x,y+h*.18,w,h*.42,'#05060f','#1f2224')
        for k in (.24,.5,.76):A.box(x+w*k-.6,y+h*.5,1.2,h*.42,'#171a38','#3a4043')   # tread
def car(t,kind):
    """Seen from behind, 110 units wide. motion.js drives them along the road."""
    s=Scene(t);tall=40 if kind=='dolmus' else 0;A=Art(s,0,0,110,80+tall,6);font=lambda k:ImageFont.truetype(str(D/'sans.woff'),round(k*A.k))
    # body: main, lit top, roof, pillars, lower panel, seams
    P={'taxi':(('#df8a1b','#f5b921'),('#f4a02a','#ffcb3a'),('#ffc04a','#ffe07a'),('#d88418','#f0b322'),('#b0641a','#d1971a'),('#96520f','#bd8613')),
       'sedan':(('#8d94bd','#e9ebe8'),('#b4bad9','#fafbf8'),('#c9cee6','#ffffff'),('#7d84b0','#dadedc'),('#646b98','#c3c9c8'),('#4c537f','#a9b0b0')),
       'hatch':(('#8e2230','#c63a34'),('#b5333c','#dd5245'),('#cc4a4c','#ee7460'),('#7f1e2d','#b53230'),('#61182a','#98292b'),('#4a1223','#7d2126')),
       'dolmus':(('#3d6fa6','#3f86bd'),('#5c8fc4','#63a5d6'),('#cfd6ea','#ffffff'),('#aab3d2','#f1f3f0'),('#2b5282','#2f6c9e'),('#22406b','#285d88'))}[kind]
    main,top,roof,pillar,low,seam=P;o=tall
    def text(x,y,v,k,w=0):A.d.text(A.p(x,y),v,font=font(k),fill=s.c('#14141c','#14141c'),anchor='mm',stroke_width=w,stroke_fill=s.c('#14141c','#14141c'))
    def lamp(x,y,w,h,inner):
        A.box(x-.6,y-.6,w+1.2,h+1.2,'#4a1418','#7d2620');A.box(x,y,w,h,'#e8251a','#c23022');A.box(x,y,w,h*.34,'#ff6a45','#dc5a42')
        if w>h:A.box(x+(w*.68 if inner else 0),y,w*.32,h,'#ffd9a8','#f1e4cf');A.box(x+(0 if inner else w*.75),y+h*.55,w*.25,h*.45,'#ff9a3a','#e58a2e')
        else:A.box(x,y+h*.42,w,h*.24,'#ff9a3a','#e58a2e');A.box(x,y+h*.68,w,h*.2,'#ffd9a8','#f1e4cf')
        A.box(x+1,y+1,min(4,w*.4),1.6,'#ffd0b8','#ffc9b4')   # a glint
    wheels(A,(11,84),56+o,15,22)
    A.box(6,62+o,98,8,'#0a0b1c','#2b2f31')
    if kind=='dolmus':
        A.poly([(12,14),(16,8),(94,8),(98,14),(104,62),(106,102),(4,102),(6,62)],*main)
        A.poly([(11.4,14),(15.6,8),(94.4,8),(98.6,14),(103.3,55),(6.7,55)],*pillar);A.wash([(95,10),(98.6,14),(103.3,55),(98,55)],'#23283a',.07);A.poly([(16,8),(94,8),(96,11),(14,11)],*roof)
        glazing(A,19.5,90.5,16,94,18,50,((27.5,30,1.05,0),(43.5,32,1,1),(66,31,1,2),(83,30,1.05,3)))
        A.box(54,18,2,32,*pillar);polish(A,4,106,54,102);A.poly([(6.8,56),(103.2,56),(103.8,60),(6.2,60)],*top);A.box(54.2,60,1.6,17,*seam);A.poly([(18,66),(52,66),(52,76),(18,76)],*low);A.poly([(58,66),(92,66),(92,76),(58,76)],*low);A.box(18,74.6,34,1.6,*top);A.box(58,74.6,34,1.6,*top)
        lamp(8,70,8,22,0);lamp(94,70,8,22,1);A.poly([(5,94),(105,94),(106,102),(4,102)],*low)
    elif kind=='hatch':
        A.poly([(16,40),(26,12),(31,7.5),(79,7.5),(84,12),(94,40)],*pillar);A.poly([(28,10),(32,7.5),(78,7.5),(82,10)],*roof);A.box(27,10,56,1.8,*low)
        glazing(A,31,79,23,87,13.5,37,((40.5,19.5,1.1,1),(69,19.5,1.1,0)))
        A.line([(54,36.4),(71,31)],1.4,'#05060f','#12181b')
        A.poly([(12,38),(98,38),(105,47),(106,62),(4,62),(5,47)],*main);polish(A,4,106,41,62);A.poly([(12,38),(98,38),(100.5,41),(9.5,41)],*top);A.poly([(4,56),(106,56),(106,62),(4,62)],*low)
        A.line([(24,42),(22.6,57.4),(87.4,57.4),(86,42)],1.2,*seam);A.box(26,42.4,58,1.6,*top);lamp(8,40,9,15,0);lamp(93,40,9,15,1)
    else:
        A.poly([(19,32),(29,11),(34,8.5),(76,8.5),(81,11),(91,32)],*pillar);A.poly([(31,10.5),(35,9),(75,9),(79,10.5)],*roof)
        glazing(A,33,77,25,85,13.5,30,((42,16.5,1,3 if kind=='taxi' else 0),(68,17,1,2 if kind=='taxi' else 1)))
        A.poly([(26,28),(84,28),(85,30),(25,30)],'#0b0e28','#1b272d')
        A.poly([(14,30),(96,30),(104,39),(6,39)],*top);A.poly([(17,30.5),(93,30.5),(95,33),(15,33)],*roof)
        A.poly([(6,38),(104,38),(107,46),(106,62),(4,62),(3,46)],*main);polish(A,3,107,40,62);A.poly([(6,38),(104,38),(105,40),(5,40)],*top)
        A.poly([(4,56),(106,56),(106,62),(4,62)],*low);A.line([(29,41),(28.4,56.4),(81.6,56.4),(81,41)],1.2,*seam)
        lamp(7,45,20,9,1);lamp(83,45,20,9,0)
    y=46.5+(34 if kind=='dolmus' else 0)
    A.box(48,y-4.2,14,1.8,*seam);A.box(3,60+o,104,7.5,'#23264a','#4b5357');A.box(3,60+o,104,1.8,'#6d74a6','#9aa4a8');A.box(3,65.8+o,104,1.7,'#15183a','#363d40')
    for x in (8,92):A.box(x,64.5+o,10,1.6,'#a3231a','#a3362a')
    A.ell(74,67+o,7,3.6,'#4b5078','#7d878b');A.ell(75,67.7+o,5,2.2,'#05060f','#17191b')
    A.done();return s
def bus(t):
    """City bus from behind, 160 x 200."""
    s=Scene(t);A=Art(s,0,0,160,200,5);font=lambda k:ImageFont.truetype(str(D/'sans.woff'),round(k*A.k))
    def text(x,y,v,k,n,d,w=0):A.d.text(A.p(x,y),v,font=font(k),fill=s.c(n,d),anchor='mm',stroke_width=w,stroke_fill=s.c(n,d))
    wheels(A,(17,121),164,22,34)
    A.box(10,172,140,13,'#0a0b1c','#2b2f31')
    A.poly([(12,16),(18,8),(142,8),(148,16),(152,60),(153,178),(7,178),(8,60)],'#b9bfdc','#f4f4ee')
    A.poly([(18,8),(142,8),(146,13),(14,13)],'#d9ddf0','#ffffff');A.box(45,3,70,6,'#8d94bd','#d9ddd9');A.box(48,4.4,64,1,'#646b98','#b9c0bf')
    A.wash([(145,14),(148,16),(152,60),(152,100),(147,100)],'#23283a',.07);A.poly([(7.2,100),(152.8,100),(153.8,178),(6.2,178)],'#93303a','#d0403a');polish(A,6,154,100,178);A.poly([(8,100),(152,100),(152,104),(8,104)],'#bb4a4c','#ea6a58');A.poly([(6.4,161.5),(153.6,161.5),(153.8,178),(6.2,178)],'#64202e','#a52f2f')
    A.poly([(17,39.5),(143,39.5),(146.4,90.5),(13.6,90.5)],'#151a3e','#2c3d45')
    glazing(A,19.5,140.5,16.5,143.5,42,88,((34,56,1.45,0),(58,58,1.4,1),(101,56,1.45,3),(125,58,1.4,2)))
    A.box(78.6,42,2.8,46,'#151a3e','#2c3d45');A.box(18,84,124,2,'#3a4478','#7d959e')   # a handrail
    A.box(37,108,86,38,'#7c2832','#b5342f')
    for k in range(6):A.box(40,111+k*6,80,3,'#551a28','#8f2628');A.box(40,114+k*6,80,1,'#a83c44','#dc5a4c')
    A.line([(31,106),(31,157),(129,157),(129,106)],1.6,'#64202e','#a02c2d');A.box(74,151,12,2.4,'#551a28','#8f2628')
    for x in (11,136):
        A.box(x-.8,111,14.6,46,'#4a1418','#7d2620')
        for y,n,d in ((112,'#e8251a','#c23022'),(126.5,'#ff9a3a','#e58a2e'),(141,'#ffd9a8','#f1e4cf')):A.ell(x,y,13,13.5,n,d);A.ell(x+2.5,y+1.5,5,4,'#fff0d8','#ffffff' if d=='#f1e4cf' else '#f0a080')
    for x in (30,112):A.box(x,92.5,18,3,'#e8251a','#c23022')
    A.box(5,177,150,9,'#23264a','#4b5357');A.box(5,177,150,2,'#6d74a6','#9aa4a8')
    for x in (12,134):A.box(x,181,14,2.2,'#a3231a','#a3362a')
    A.done();return s
def oncoming(t,kind):
    """Seen from the front, 110 units wide, like car()."""
    s=Scene(t);van=kind=='front-dolmus';o=40 if van else 0;A=Art(s,0,0,110,80+o,6);font=lambda k:ImageFont.truetype(str(D/'sans.woff'),round(k*A.k))
    main,top,roof,pillar,low,seam={'front-taxi':(('#b56f1c','#f5b921'),('#c9822a','#ffcb3a'),('#d89a44','#ffe07a'),('#a8651a','#f0b322'),('#854c16','#d1971a'),('#6b3c0e','#bd8613')),
       'front-sedan':(('#27525f','#3c8c86'),('#34687a','#57a79f'),('#447c8c','#7cc0b5'),('#1f4552','#347b77'),('#17343f','#29625f'),('#0f2630','#1f4d4b')),
       'front-dolmus':(('#34608f','#3f86bd'),('#4a78a8','#63a5d6'),('#b3bbd6','#ffffff'),('#949dc0','#f1f3f0'),('#244872','#2f6c9e'),('#1b365a','#285d88'))}[kind]
    def text(x,y,v,k,w=0):A.d.text(A.p(x,y),v,font=font(k),fill=s.c('#14141c','#14141c'),anchor='mm',stroke_width=w,stroke_fill=s.c('#14141c','#14141c'))
    def lamp(x,y,w,h,amber):
        A.box(x-.7,y-.7,w+1.4,h+1.4,*seam);A.box(x,y,w,h,'#fff3cf','#eef3f2');A.box(x+1,y+1,w-2,h*.4,'#ffffff','#ffffff');A.box(x+w*.36,y+h*.55,w*.3,h*.3,'#ffe29a','#cfdcdf');A.box(x+(0 if amber else w-3.6),y,3.6,h,'#ff9a3a','#f0a040')
    wheels(A,(11,84),56+o,15,22)
    A.box(6,62+o,98,8,'#0a0b1c','#2b2f31');glass=('#1a2048','#31434c');shine=('#283064','#6a8894')
    if van:
        for x in (1,101):A.box(x,36,8,15,'#1c2040','#2b2f31');A.box(x+1,37.5,6,11,*pillar)
        A.poly([(12,14),(16,8),(94,8),(98,14),(104,66),(106,102),(4,102),(6,66)],*main);A.poly([(12,14),(16,8),(94,8),(98,14),(103,58),(7,58)],*pillar);A.poly([(16,8),(94,8),(96,11),(14,11)],*roof)
        glazing(A,19,91,14,96,20,56,((36,31,1.15,1,True),(74,30,1.2,0,True)));A.ell(64,48.5,20,11,'#05060f','#12181b');A.ell(66.4,50.6,15.2,8,'#1c2350','#3a525c');A.poly([(14.4,53.4),(95.6,53.4),(96,56),(14,56)],'#0b0e28','#1b272d');polish(A,4,106,62,102)
        A.line([(26,55),(46,47)],1.4,'#05060f','#12181b');A.line([(54,55),(72,47)],1.4,'#05060f','#12181b')
        A.poly([(6,62),(104,62),(104.6,66),(5.6,66)],*top);A.box(29.4,71.4,51.2,16,*seam)
        for k in range(4):A.box(31.5,73.2+3.6*k,47,1.8,*top)
        lamp(9,73,17,13,1);lamp(84,73,17,13,0);y=90
    else:
        for x in (10,91):A.ell(x,20,9,7,*main);A.ell(x,20,9,4,*top)
        A.poly([(18,33),(29,11),(34,8.5),(76,8.5),(81,11),(92,33)],*pillar);A.poly([(31,10.5),(35,9),(75,9),(79,10.5)],*roof)
        glazing(A,32,78,22,88,13,33,((69,16,1.05,0,True),)+(() if kind=='front-taxi' else ((42,16.6,1,1,True),)));A.ell(60,25.5,18,10,'#05060f','#12181b');A.ell(62.2,27.5,13.6,7,'#1c2350','#3a525c');A.poly([(23.2,30.6),(86.8,30.6),(88,33),(22,33)],'#0b0e28','#1b272d')
        A.line([(32,32),(49,27)],1.4,'#05060f','#12181b');A.line([(55,32),(72,27)],1.4,'#05060f','#12181b')
        A.poly([(18,32),(92,32),(104,42),(6,42)],*top);A.poly([(30,33),(80,33),(84,41),(26,41)],*roof)
        A.poly([(6,41),(104,41),(107,47),(106,63),(4,63),(3,47)],*main);polish(A,3,107,42,63);A.poly([(4,57),(106,57),(106,63),(4,63)],*low)
        A.box(30,44,50,9,*seam)
        for k in range(3):A.box(31.2,45+2.8*k,47.6,1.5,'#8d94bd','#c8cfcd')
        A.ell(51.5,45.2,7,6.6,'#c9cee6','#f0f3f1');A.ell(53,46.6,4,3.8,*seam);lamp(8,43.5,19,10,1);lamp(83,43.5,19,10,0)
        y=55
    A.box(3,60+o,104,8,'#23264a','#4b5357');A.box(3,60+o,104,1.8,'#6d74a6','#9aa4a8')
    A.box(3,66+o,104,2,'#15183a','#363d40')
    A.done();return s
def cat(t,cross=False):
    """Sitting with its back to us, 72 x 108, the lamplight on its left side. Cross, it has turned round."""
    K=6;m=Image.new('L',(144*K,216*K));d=ImageDraw.Draw(m);u=lambda *v:[c*4*K for c in v]
    if not cross:
        for a,b,rx,ry in ((19,39,12.4,15),(16.8,26,8.2,10),(14.5,13.8,7.7,6.8),(12,49,7,4.5),(25.5,49,7,4.5)):d.ellipse(u(a-rx,b-ry,a+rx,b+ry),fill=255)
        d.polygon(u(8.6,20,21,20,25,30,9.5,30),fill=255);d.rectangle(u(8,44,30.5,51),fill=255)
        for e in ((6.9,12.5,6.6,2.6,12.6,7.4),(16.4,7.4,22.4,2.6,22.1,12.5)):d.polygon(u(*e),fill=255)
    else:
        for a,b,rx,ry in ((18,41,12,12),(17.5,30,10,9),(17,17,10,9.8),(13,49.5,5,3.5),(22.5,49.5,5,3.5)):d.ellipse(u(a-rx,b-ry,a+rx,b+ry),fill=255)
        d.rectangle(u(9,44,28,51),fill=255)
        for e in ((8.5,18.5,.3,11.5,9.5,10.6),(25.5,18.5,33.7,11.5,24.5,10.6)):d.polygon(u(*e),fill=255)             # ears flat out sideways
        for y,x in ((25,8.5),(30,7.5),(35,6.6),(40,6.2),(45,6.6)):                                      # every hair on end
            d.polygon(u(x+3,y-1.5,x-3.6,y-3.4,x+3,y+3),fill=255);d.polygon(u(36-x-2.4,y-1.5,36-x+4,y-3.4,36-x-2.4,y+3),fill=255)
    # One sample per 2px block, then shaded block by block, so the outline stays clean.
    a=np.asarray(m.filter(ImageFilter.GaussianBlur(K*1.1)).resize((36,54),Image.BOX))>127;a[52:]=False
    n=t=='night';by=lambda x,y:np.roll(np.roll(a,x,1),y,0);Y,X=np.mgrid[0:54,0:36]
    out=np.zeros((54,36,4),'uint8');out[...,3]=a*255
    def tone(mask,c):out[mask&a,:3]=hx(c)
    C=dict(zip('base cool cooler warm warmer line tuft rim top far'.split(),('#0d0f26','#141a40','#1e2756','#2a1c2c','#4a2a30','#2a3468','#1a1e42','#f39a48','#b0663e','#4a5aa4') if n else ('#2b2527','#342c2f','#40363a','#43373a','#5a4a48','#5a4d51','#3b3235','#a88a79','#8d766a','#67595f')))
    tone(a,C['base'])
    tone(~by(-6,0)|~by(-4,-3),C['cool']);tone(~by(-3,0),C['cooler'])                 # away from the lamp
    tone(~by(6,0)|~by(5,2),C['warm']);tone(~by(3,0)|~by(2,2),C['warmer'])              # towards it
    if not cross:
        for x,y,r,q in ((26,42,10,10),(15,28,9,8)):                                        # haunch and shoulder
            d=((X-x)/r)**2+((Y-y)/q)**2;tone((d>.82)&(d<1.08)&(Y<y+4)&(X>x-6 if x>20 else X<x+2)&by(3,0)&by(-3,0),C['line'])
        for x,y,k in ((17,21,3),(19,24,3),(16,27,3),(20,30,4),(17,33,3),(21,36,4),(15,38,3),(18,41,4),(12,35,3),(12,43,3),(24,33,3),(26,40,3),(23,45,4),(16,46,3),(28,46,3)):   # fur, lying down the back
            for i in range(k):tone((X==x+i//2)&(Y==y+i),C['tuft'] if x>18 else C['warm'])
        for x in (13,15,17):tone((X==x)&(Y>=11)&(Y<14),C['cool'] if x>13 else C['warm'])     # stripes between the ears
    # one closed line all the way round, lit from the left
    tone(~by(0,1)&(Y<51),C['top']);tone(~by(-1,0)&(Y<51),C['far']);tone(~by(1,0)&(Y<51),C['rim'])
    if cross:
        def dot(c,*spots):
            for x,y in spots:out[y,x]=(*hx(c),255)
        def bar(c,x,y,w,h=1):dot(c,*((x+i,y+j) for i in range(w) for j in range(h)))
        for x in range(9,26):dot(C['line'],(x,27+int(2.4*math.sin((x-9)/16*math.pi))))                 # chin over the chest
        for x,y,k in ((13,31,3),(17,32,4),(21,31,3),(15,36,2),(19,36,2)):bar(C['tuft'] if x>16 else C['warm'],x,y,1,k)
        bar(C['line'],17,40,1,12);bar(C['cooler'],18,40,1,12)                                             # two front legs
        for x in (10,13,21,24):bar(C['line'],x,49,1,3)
        dot('#6a3a44' if n else '#8a6460',(4,13),(5,13),(6,13),(6,14),(7,14),(27,14),(28,14),(28,13),(29,13),(30,13))
        for x,m in ((10,1),(20,-1)):                                                                      # eyes, narrowed
            bar('#ffd45a',x,16,5,2);bar('#fff0a8',x+(3 if m>0 else 1),16,1);bar('#0a0b1e',x+2,15,1,3)
            dot('#0a0b1e',*((x+i,14+(i if m>0 else 4-i)//2) for i in range(5)),*((x+i,15) for i in ((3,4) if m>0 else (0,1))))
        bar('#e58a8a',16,18,3);dot('#e58a8a',(17,19))
        bar('#4a0f1c',13,20,9,5);bar('#4a0f1c',14,25,7);bar('#d9566a',15,23,5,2)                          # and all the teeth
        bar('#fff6e4',13,20,2,2);dot('#fff6e4',(13,22),(21,22),(15,20),(17,20),(19,20),(15,24),(19,24));bar('#fff6e4',20,20,2,2)
        dot('#c9c6d8' if n else '#fff6e4',(6,20),(5,20),(4,19),(3,19),(6,22),(5,22),(4,23),(3,23),(28,20),(29,20),(30,19),(31,19),(28,22),(29,22),(30,23),(31,23))
    return Image.fromarray(out,'RGBA')
CARS=('taxi','hatch','dolmus','sedan');FRONTS=('front-taxi','front-sedan','front-dolmus')
def draw(job):
    name,t=job
    if name=='skyline':return skyline(t)
    if name in ('cat','cat-cross'):return cat(t,name!='cat').save(OUT/f'{name}-{t}.webp',lossless=True)
    s=car(t,name) if name in CARS else oncoming(t,name) if name in FRONTS else {'bus':bus,'window':window,'road':road,'roof':roof,'campus':campus,'castle':castle}[name](t)
    size={'castle':(160,100),'bus':(320,400),**{c:(220,240 if 'dolmus' in c else 160) for c in CARS+FRONTS}}.get(name)
    if name=='castle':publish(s.im.crop((0,0)+size),f'{name}-{t}')
    elif size:s.im.crop((0,0)+size).save(OUT/f'{name}-{t}.webp',lossless=True)
    else:s.save(name)
def skyline(t):publish(NIGHT if t=='night' else DAY,'ankara' if t=='night' else 'ankara-day')
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    only=sys.argv[3:]   # names of pictures, to draw just those
    with ProcessPoolExecutor(4) as pool:list(pool.map(draw,[(n,t) for t in ('night','day') for n in ('skyline','window','road','roof','campus','castle','cat','cat-cross','bus',*CARS,*FRONTS) if not only or n in only]))
