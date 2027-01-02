# Stray Away: Mittens and the Kittens, and Max's puppies, in the same style as cats.py and max.py (it borrows from both). (c) 2027 TrixOn Games.
# python3 family.py OUTDIR who=mittens|kittens|pups [res=640] [spp=40] [st=ah] [only=0,3]
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));args=dict(a.split('=') for a in sys.argv[2:] if '=' in a);WHO=args['who']
CS=open(HERE+'/cats.py').read();MS=open(HERE+'/max.py').read()
SC=1.16 if WHO=='mittens' else .80                       # size of the body next to the head: little ones are mostly head
VIEW,MID=(3.42,-.17) if WHO=='mittens' else (2.86,.08)
def sub(s,a,b):
    assert s.count(a)==1,(a,s.count(a));return s.replace(a,b)
CS=sub(CS,'cam.lens=36*D/3.12',f'cam.lens=36*D/{VIEW}');CS=sub(CS,'ct=Vector((.06,0,-.04))',f'ct=Vector((.06,0,{MID}))')
WRAP='PC=A(0,0,-.1);_b=body;body=lambda P:SC*_b((P-PC)/SC+PC);TL=(TL-PC)*SC+PC;TR=TR*SC\n'
MAPPED='U=V.copy();m_=(part==1)|(part==2);U[m_]=(V[m_]-PC)/SC+PC;x,y,z=U.T;'
def collar(col,tagc,dz=.30,rk=1):
    def um(P):return (P-PC)/SC+PC
    v,t=grid(lambda P:np.maximum(np.abs(body(P)-.03)-.03,(np.abs(um(P)[...,2]+dz-.22*um(P)[...,1])-.065)*SC),(-1.1,-1.2,-.95),(1.1,1.1,.15),.010)
    obj('collar',v,t[:,::-1],mat('collar',col,.45,coat=.2));tg=mat('tag',tagc,.25,coat=.5);tg.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.6;return tg
def front(z):                                           # where the chest is, for the tag
    p=A(0,-1.6,z)
    for _ in range(90):p[1]+=float(np.clip(body(p[None])[0],-.05,.15))*.8
    return p[1]
if WHO!='pups':
    CS=sub(CS,'def cat(P)',WRAP+'def cat(P)');CS=sub(CS,'x,y,z=V.T;',MAPPED)
    CS=sub(CS,'(-1.15,-1.0,-1.55),(1.35,.95,1.5)','(-1.25,-1.1,-1.85),(1.6,1.05,1.5)')
    CS=sub(CS,"    c=mix(c,f('#f0a0a0'","""    if k==10:                                                                                                                                # Mittens: gray, four white mittens
        mit=(1-S(-1.13,-1.07,z+wob*.5))*(part==1)*(y<.05);bl=(1-S(.03,.08,ax_-(.50-z)*.16+wob*.4))*(y<-.3)*(part==0)*(z<.62)
        c=mix(f('#737d90'),f('#5b6477'),STR*.35);c=mix(c,W,np.maximum.reduce([muz,chest,mit,bl,tip]))
    c=mix(c,f('#f0a0a0'""")
    CS=sub(CS,"'#63c08c']","'#63c08c','#7cc65a']")
    CS=sub(CS,"if k==7:c=mix(f('#93694a'),f('#3f2a1e'),STR)","if k==7:c=mix(f('#a47a55'),f('#3a271c'),STR)")          # Millennium, the tabby
    if WHO=='mittens':
        CS=sub(CS,'def area',"tg=collar('#8a3fb0','#ffd35a',.27);sph('bell',(0,front(-.50)-.05,-.50),.10,tg);sph('slot',(0,front(-.50)-.145,-.535),.026,ink,(1.9,.5,.7))\ndef area")
        args['only']='10';sys.argv.append('only=10')
    exec(CS)
else:
    PUPS=[  # name, ears, fluff, eyes, collar
     ('Minnie','hang',1.5,'#6a4022','#f2699c'),('Waffles','hang',1.1,'#7a4a22','#2f7fd6'),('Scout','hang',.5,'#6e4220','#2c9a58'),('Banjo','semi',1.2,'#8a5428','#f09a1c'),
     ('Tater','semi',.5,'#5e3a20','#2aa7a7'),('Freckles','hang',.4,'#6a4022','#d3121f'),('Hershey','hang',.9,'#a8702c','#f4c531'),('Cotton','up',1.3,'#5a3820','#4f63d2'),
     ('Maple','up',.9,'#7a4a22','#7a3fb0'),('Ranger','up',1.0,'#5fb0e6','#e8572a')]
    k=int(args['only']);NAME,EARS,FL,EYE,COL=PUPS[k]      # one puppy each run, since every one has its own shape
    MS=MS[:MS.index('V,T=grid(dog')].replace('os.path.dirname(os.path.abspath(__file__))','HERE').replace("SRC=open(os.path.join(HERE,'cats.py')).read()","SRC=CS")
    MS=sub(MS,'return a*(np.sin','return FL*a*(np.sin')
    MS=sub(MS,'tail=lambda P',WRAP+'tail=lambda P')
    if EARS=='hang':MS=MS.replace('EAR=[(.50,.04,.80),(.66,.02,1.00),(.84,-.05,1.02),(.96,-.13,.86),(.985,-.18,.66)]','EAR=[(.46,.04,.84),(.74,.0,.90),(.92,-.07,.66),(.97,-.12,.34),(.95,-.15,.10)]').replace('[.25,.25,.215,.10]','[.20,.25,.27,.20]')
    if EARS=='up':MS=MS.replace('EAR=[(.50,.04,.80),(.66,.02,1.00),(.84,-.05,1.02),(.96,-.13,.86),(.985,-.18,.66)]','EAR=[(.47,.02,.78),(.52,.0,.94),(.57,-.01,1.08),(.61,-.02,1.22),(.64,-.02,1.34)]').replace('[.25,.25,.215,.10]','[.30,.27,.18,.07]')
    exec(MS)
    V,T=grid(dog,(-1.3,-1.1,-1.45),(1.4,.95,1.55),.0165);T=T[:,::-1];V=V.astype(F)
    fur=mat('fur','#fff',.85,sheen=.35,bump=(34,.8),vc=True);C=obj('pup',V,T,fur);att=C.data.color_attributes.new('c','FLOAT_COLOR','POINT')
    part=np.argmin(np.stack([np.minimum(np.minimum(skull(V),muzzle(V)),jaw(V)),body(V),tail(V),ears(V)],-1),-1)
    exec(MAPPED);ax_=np.abs(x);wob=.035*np.sin(9*x+4*z)+.03*np.sin(7*z-6*y+1.3)+.02*np.sin(31*ax_+9*z)*np.sin(23*z)
    def mix(b,c,w):return b+(c-b)*np.clip(w,0,1)[:,None]
    f=lambda s:np.repeat(hx(s)[None],len(V),0);H=part==0;B=part==1;TT=part==2;E=part==3;W=f('#fffaf2')
    ti=np.argmin(((V[:,None]-TL[None].astype(F))**2).sum(-1),1)/len(TL)
    snout=H*(1-S(.9,1.1,np.sqrt((x/.40)**2+((z-.10)/.27)**2)+wob))*(y<-.35)
    blaze=H*(1-S(.05,.11,ax_-np.clip(.62-z,0,1)*.14+wob*.5))*(y<.2)*(z<1.0)
    chest=B*(1-S(.85,1.1,np.sqrt((x/.34)**2+((z+.50)/.50)**2)+wob))*(y<-.1)
    sock=lambda h:B*(1-S(h,h+.09,z+wob*.8))*(y<.1)
    tip=TT*S(.74,.82,ti);inner=E*(y<.02)
    eye=lambda s:H*(1-S(.8,1.15,np.sqrt(((x-.335*s)/.25)**2+((z-.46)/.27)**2)+wob))*(y<-.2)
    if k==0:c=mix(W,f('#ffe9d8'),E*.35)
    if k==1:c=mix(f('#e3a652'),f('#c8853a'),E*.8);c=mix(c,f('#f6d9a4'),np.maximum.reduce([snout*.8,chest*.9,sock(-1.3)*.7]))
    if k==2:
        sad=B*S(-.80,-.72,z+wob)*S(-.02,.06,y+.12*ax_);c=mix(f('#b9692e'),f('#8f4a1d'),E*.9);c=mix(c,f('#2b2422'),np.maximum(sad,TT*1.));c=mix(c,W,np.maximum.reduce([snout,blaze,chest,sock(-.98),tip]))
    if k==3:c=mix(f('#232027'),W,np.maximum.reduce([snout,blaze,chest,sock(-1.15),tip]))
    if k==4:c=mix(f('#dcb283'),f('#33282a'),np.maximum(snout*.95,E*.95));c=mix(c,f('#f0d3ab'),chest*.8)
    if k==5:
        rng=np.random.default_rng(11);s=np.zeros(len(V));pts=V[rng.choice(len(V),150,replace=False)];keep=[]
        for p in pts:
            if p[2]<.95 and not(p[1]<-.45 and abs(p[0])<.30 and p[2]>-.2) and not(p[1]<-.2 and abs(abs(p[0])-.335)<.24 and abs(p[2]-.44)<.24) and all(np.linalg.norm(p-q)>.27 for q in keep):keep.append(p)
        for p in keep:r=rng.uniform(.045,.085);s=np.maximum(s,1-S(r*.85,r*1.15,np.linalg.norm(V-p,axis=1)))
        c=mix(W,f('#2b2729'),np.maximum(s,E*(x>0)*1.));c=mix(c,f('#2b2729'),eye(1)*.0)
    if k==6:c=mix(f('#6b3d22'),f('#4f2a17'),E*.8);c=mix(c,f('#8d5836'),np.maximum(snout*.6,chest*.5))
    if k==7:c=mix(W,f('#f1c98e'),np.maximum(E*.85,eye(-1)*.0));c=mix(c,f('#f3d3a2'),B*S(-.6,-.5,z+wob)*(y>.0)*.5)
    if k==8:c=mix(f('#d9702c'),f('#b8551c'),E*.4);c=mix(c,W,np.maximum.reduce([snout,blaze,chest,sock(-1.10),tip]))
    if k==9:
        face=H*(y<-.05)*np.maximum(1-S(.62,.72,np.sqrt(((ax_-.34)/.62)**2+((z-.30)/.62)**2)+wob),0)*(z<.72)
        c=mix(f('#6c7482'),f('#4b515d'),E*.6);c=mix(c,W,np.maximum.reduce([snout,face,chest,sock(-.95),H*(1-S(.06,.11,np.sqrt(((ax_-.20)/1)**2+((z-.74)/1)**2)+wob*.4))*(y<-.1)]))
    c=mix(c,f('#f0b0a4' if k not in(3,6) else '#a8706a'),inner*(EARS=='up')*(1-S(.8,1.05,np.sqrt(((ax_-.56)/.10)**2+((z-1.02)/.20)**2)))*.9)
    att.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).astype(F).ravel())
    LIGHT=k not in(3,6)
    iris=mat('iris',EYE,.12,coat=1);pup=mat('pup','#0c0a0d',.08,coat=1);rim=mat('rim','#1a1214',.5);nose=mat('nose','#17151a' if k!=6 else '#3a1f16',.28,coat=.8);ink=mat('ink','#33221f' if LIGHT else '#e4cfae',.6);pink=mat('tongue','#f0788e',.35,coat=.4);deep=mat('mouth','#5a1a26',.7)
    a=MS and open(HERE+'/max.py').read();exec(a[a.index("wht=mat('w'"):a.index('# his collar')])
    tg=collar(COL,'#ffe08a' if k%2 else '#dfe5ee');sph('tag',(0,front(-.44)-.05,-.45),.078,tg,(1,.35,1))
    exec(cut('def area','for k in (['))
    if k in(0,5,7):sc.view_settings.exposure=.75                                                  # white coats read as white, not gray
    for st in args.get('st','ah'):
        for o in op:o.hide_render=st=='h'
        for o in hp:o.hide_render=st!='h'
        sc.render.filepath=f'{OUT}/p{k}{st}.png';bpy.ops.render.render(write_still=True)
