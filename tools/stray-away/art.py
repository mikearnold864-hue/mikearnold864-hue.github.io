# Stray Away: quilted logo, quilt backdrops and icon. (c) 2027 TrixOn Games
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf
S=sys.argv[1];hx=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],float)
TH={'patch':['#dd5a50','#7db4e0','#f7d25c','#86b86c','#b79be0','#f09a4c','#62c4b6','#f3a5c0','#cbb08c','#5670b0'],
'moon':['#8c4f92','#4673b8','#b39539','#468a66','#6c5bc0','#b46c46','#36909b','#b95c7e','#7a8299','#2f3f86'],
'bed':['#e66f54','#87a6e8','#f5da4c','#98c95e','#c29fe2','#f2a239','#79cfab','#f28bad','#b28a64','#6d62b4']}
def pat(k,w,h,t,col):
    a=4;im=Image.new('RGB',(w,h),tuple(int(v) for v in hx(col)));d=ImageDraw.Draw(im,'RGBA');c=(255,255,255,105)
    for y in range(-t,h+t,t):
        for x in range(-t,w+t,t):
            P=lambda *q:[(x+a_*t,y+b_*t) for a_,b_ in q]
            if k==0:
                for o in((.25,.25),(.75,.75)):d.ellipse([x+(o[0]-.12)*t,y+(o[1]-.12)*t,x+(o[0]+.12)*t,y+(o[1]+.12)*t],fill=c)
            if k==1:d.rectangle([x,y,x+.3*t,y+t-1],fill=c)
            if k==2:d.rectangle([x,y,x+.5*t,y+t-1],fill=(255,255,255,62));d.rectangle([x,y,x+t-1,y+.5*t],fill=(255,255,255,62))
            if k==3:d.polygon(P((0,.5),(.5,0),(.8,0),(0,.8)),fill=c);d.polygon(P((.5,1),(1,.5),(1,.8),(.8,1)),fill=c)
            if k==4:d.polygon(P((.5,.16),(.6,.4),(.84,.5),(.6,.6),(.5,.84),(.4,.6),(.16,.5),(.4,.4)),fill=c)
            if k==5:d.rectangle([x,y+.12*t,x+t-1,y+.26*t],fill=c);d.rectangle([x,y+.62*t,x+t-1,y+.76*t],fill=c)
            if k==6:d.line(P((0,.4),(.25,.15),(.5,.4),(.75,.15),(1,.4)),fill=c,width=max(2,t//8))
            if k==7:
                for o in((.38,.38),(.62,.38)):d.ellipse([x+(o[0]-.15)*t,y+(o[1]-.15)*t,x+(o[0]+.15)*t,y+(o[1]+.15)*t],fill=c)
                d.polygon(P((.25,.45),(.75,.45),(.5,.8)),fill=c)
            if k==8:d.rectangle([x,y+.44*t,x+t-1,y+.56*t],fill=c);d.rectangle([x+.44*t,y,x+.56*t,y+t-1],fill=c)
            if k==9:
                for o in((.5,.24),(.76,.5),(.5,.76),(.24,.5)):d.ellipse([x+(o[0]-.11)*t,y+(o[1]-.11)*t,x+(o[0]+.11)*t,y+(o[1]+.11)*t],fill=c)
    return np.asarray(im,float)
rng=np.random.default_rng(5)
def light(rgb,hgt,ao,amp=1,wrap=False):
    h,w=hgt.shape;g=(lambda a,ax:(np.roll(a,-1,ax)-np.roll(a,1,ax))/2) if wrap else (lambda a,ax:np.gradient(a,axis=ax))
    nx,ny=-g(hgt,1)*amp,-g(hgt,0)*amp;nz=1/np.sqrt(nx*nx+ny*ny+1);nx*=nz;ny*=nz;L=np.array([-.5,-.62,.6]);L/=np.linalg.norm(L)
    s=np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1);w_=gf(rng.normal(0,1,(h,w)),.6,mode='wrap');w_/=w_.std();sh=(.50+.86*s)*ao*(1+.022*w_)
    sp=np.clip(s,0,1)**18*16;return np.clip(rgb*sh[...,None]+sp[...,None],0,255)
def quilt(R,C,cell,tile=None,wrap=True):
    n,m=R.shape;H,W=n*cell,m*cell;rgb=np.zeros((H,W,3));id_=np.kron(R,np.ones((cell,cell),int))
    for k in np.unique(R):
        p=pat(k,W,H,cell//2,C[k]);rgb[id_==k]=p[id_==k]
    big=np.pad(id_,cell,mode='wrap');e=(big!=np.roll(big,1,0))|(big!=np.roll(big,1,1));d=edt(~e)[cell:-cell,cell:-cell]/cell
    w=gf(rng.normal(0,1,(H,W)),cell*.07,mode='wrap');w/=w.std();u=np.clip(d/.42,0,1);hg=gf(1-(1-u)**2,cell*.075,mode='wrap')+.045*w*(1-u)
    return light(rgb,hg,.66+.34*np.clip(d/.07,0,1)**.7,cell*.24,True)
def stitched(im,mask,inset,sz,gap,col):   # a running stitch that follows an edge, inset from it
    from skimage import measure
    d=edt(mask);dr=ImageDraw.Draw(im)
    for c in measure.find_contours(d,inset):
        L=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]
        if L[-1]<sz*4:continue
        k=max(3,round(L[-1]/(sz+gap)));st=L[-1]/k
        for i in range(k):
            q=np.linspace(i*st,i*st+sz,6);pts=[(np.interp(v,L,c[:,1]),np.interp(v,L,c[:,0])) for v in q]
            dr.line([(x+1,y+2) for x,y in pts],fill=(40,10,20,110),width=max(2,int(sz*.3)));dr.line(pts,fill=col,width=max(2,int(sz*.3)),joint='curve')
def logo(C,out):
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont as inst
    f=TTFont(S+'/outfit.woff2');f=inst(f,{'wght':900});f.flavor=None;f.save('/tmp/o9.ttf');F=ImageFont.truetype('/tmp/o9.ttf',330)
    W,H=1120,760;rgb=np.zeros((H,W,3));M=np.zeros((H,W),bool);D=np.zeros((H,W));parts=[]
    for word,y,cs in(('Stray',300,[0,1,2,3,7]),('Away',640,[5,4,6,0])):
        adv=[F.getlength(ch)-2 for ch in word];x=(W-sum(adv))/2
        for ch,a,k in zip(word,adv,cs):
            im=Image.new('L',(W,H));rot=(-1)**(k)*2.0;ImageDraw.Draw(im).text((x,y),ch,font=F,fill=255,anchor='ls');im=im.rotate(rot,center=(x+a/2,y-90),resample=Image.BICUBIC);m=np.asarray(im)>127;m&=~M
            p=pat(k,W,H,46,C[k]);rgb[m]=p[m];d=edt(m);u=np.clip(d/26,0,1);D[m]=(1-(1-u)**2.2)[m];M|=m;parts.append(m);x+=a
    out_=edt(~M)<20;ds=edt(~M);base=np.zeros((H,W,4),np.uint8)
    col=light(rgb,gf(D,1.2),.62+.38*np.clip(edt(M)/9,0,1),15);
    felt=np.ones((H,W,3))*hx('#fff6e4');ed=edt(out_);felt=light(felt,gf(1-(1-np.clip(ed/9,0,1))**2,1),.8+.2*np.clip(ed/6,0,1),7)
    final=np.where(M[...,None],col,felt*(1-.30*np.exp(-np.clip(ds,0,99)/5)[...,None]))
    sh=Image.fromarray((out_*255).astype(np.uint8));can=Image.new('RGBA',(W,H+20))
    for i in range(16,0,-1):can.paste((92,20,40,255),(0,i),sh)
    s2=Image.new('RGBA',(W,H+20));s2.paste((40,5,15,120),(0,20),sh);s2=s2.filter(ImageFilter.GaussianBlur(8));can=Image.alpha_composite(s2,can)
    top=Image.fromarray(np.dstack([final,out_*255]).astype(np.uint8),'RGBA');can.alpha_composite(top)
    for m in parts:stitched(can,m,10,11,8,(255,250,240,255))
    b=can.getbbox();can=can.crop(b).resize(((b[2]-b[0])*3//4,(b[3]-b[1])*3//4),Image.LANCZOS);can.save(out,quality=88,method=6);print(out,can.size)
Q=np.array([[0,1,2,3],[4,5,6,7],[2,8,0,9],[6,3,4,1]])
if __name__=='__main__':
    for t,C in TH.items():
        q=quilt(Q,C,150)
        im=Image.fromarray(q.astype(np.uint8));dr=ImageDraw.Draw(im,'RGBA')
        for i in range(4):
            for j in range(4):
                for s in range(6):
                    a=150*(.115+.77*s/6);b=a+13;o=14
                    for l in(((a,o),(b,o)),((a,149-o),(b,149-o)),((o,a),(o,b)),((149-o,a),(149-o,b))):dr.line([(j*150+x,i*150+y) for x,y in l],fill=(255,250,240,235),width=3)
        im.save(f'{S}/img/quilt-{t}.webp',quality=82,method=6)
    logo(TH['patch'],S+'/img/logo.webp')
    c=Image.open('cats/0a.png').convert('RGBA');q=Image.fromarray(quilt(Q[:2,:2]*0+np.array([[1,7],[2,3]]),TH['patch'],256).astype(np.uint8)).convert('RGBA');dr=ImageDraw.Draw(q)
    for i in range(2):
        for j in range(2):
            for s in range(7):
                a=256*(.10+.8*s/7);b=a+20;o=20
                for l in(((a,o),(b,o)),((a,255-o),(b,255-o)),((o,a),(o,b)),((255-o,a),(255-o,b))):dr.line([(j*256+x,i*256+y) for x,y in l],fill=(255,250,240),width=5)
    c=Image.open('cats/big.png').convert('RGBA').resize((520,520),Image.LANCZOS);al=c.split()[3];g=Image.new('L',(512,512));g.paste(al.filter(ImageFilter.MaxFilter(13)),(-4,-2));o=Image.new('RGBA',(512,512),(255,250,240,255));sh=Image.new('RGBA',(512,512),(40,10,20,130));q.paste(sh,(0,10),g.filter(ImageFilter.GaussianBlur(10)));q.paste(o,(0,0),g);q.alpha_composite(c.crop((4,2,516,514)))
    q=q.convert('RGB')
    for s in(512,192,180):q.resize((s,s),Image.LANCZOS).save(f'{S}/icon-{s}.png',optimize=True)
