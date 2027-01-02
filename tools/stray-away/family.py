# Stray Away: Mittens and the Kittens, and Max's puppies, in the same style as cats.py and max.py (it borrows from both). (c) 2027 TrixOn Games.
# python3 family.py OUTDIR who=mittens|kittens|persians|pups [res=640] [spp=40] [st=ah] [only=0,3]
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
    CS=sub(CS,"if k==7:c=mix(f('#93694a'),f('#3f2a1e'),STR)","if k==7:c=mix(f('#ecc566'),f('#686d78'),STR)")          # Millennium, the tabby
    CS=sub(CS,"if k==3:c=mix(f('#8b94a3'),f('#aeb6c2'),np.maximum(muz*.7,chest*.6))","if k==3:c=mix(f('#8d94a2'),f('#b4bac5'),np.maximum(muz*.6,chest*.6))")      # Gizmo, gray Persian
    CS=sub(CS,"if k==8:c=mix(f('#f6cf94'),f('#e0a75f'),STR*.55);c=mix(c,f('#fff4e0'),np.maximum(muz,chest))","if k==8:g1=S(.0,.10,x-.06+wob*1.5)*(part==0)*S(.30,.42,z+wob);g2=(part==1)*np.maximum(S(.16,.26,-x+wob)*(z>-1.0),S(.30,.40,x+wob)*(z<-.8));c=mix(f('#f5dcb0'),f('#8a909c'),np.maximum.reduce([g1,g2,(part==2)*(ti>.45)*1.]));c=mix(c,f('#fff4e0'),np.maximum(muz,chest*.9))")   # Dixie, gray and cream Persian
    if WHO=='persians':
        args.setdefault('only','3,8');sys.argv.append('only='+args['only'])
        CS=sub(CS,'def head(P)','''def locks(P,a):
    x,y,z=P[...,0],P[...,1],P[...,2];w=.5*np.sin(5*z+3*x)
    return a*(np.sin(19*x+3.1*w+5*z)*np.sin(17*y+2*w+4*z)+.55*np.sin(33*x-9*z+2)*np.sin(11*z+21*y))
def head(P)''')
        CS=sub(CS,'ell(Q,(.40,-.28,.20),(.38,.36,.31)),.22)','ell(Q,(.54,-.12,.12),(.44,.42,.40)),.22)+locks(P,.022)*np.clip((np.abs(P[...,0])-.42)/.2+np.clip((.3+P[...,1])/.3,0,1),0,1)')
        CS=sub(CS,'(.125,-.655,.165),(.165,.13,.115)','(.125,-.625,.15),(.175,.12,.12)')
        CS=sub(CS,'q=Q-A(.53,-.02,.93);','q=(Q-A(.57,-.02,.84))/.74;')
        CS=sub(CS,'(.545,-.14,.99),(.105,.13,.17)','(.58,-.115,.885),(.078,.10,.125)')
        CS=sub(CS,'return smin(d,ear,.07)','return smin(d,ear*.74,.07)')
        CS=sub(CS,'((ax_-.545)/.10)**2+((z-.99)/.16)**2)<1.05)*(y<.04)*(part==0)*(z>.8)','((ax_-.58)/.075)**2+((z-.885)/.12)**2)<1.05)*(y<.04)*(part==0)*(z>.74)')
        CS=sub(CS,'TR=np.linspace(.145,.115,len(TL))','TR=np.linspace(.20,.24,len(TL))')
        CS=sub(CS,"(.17,.24,.11)),.05)\n    return d","(.17,.24,.11)),.05)\n    return smin(d,ell(P,(0,-.10,-.34),(.66,.58,.40)),.12)+locks(P,.026)*np.clip((P[...,2]+1.25)/.2,0,1)")
        CS=CS.replace('fy(0,.245)-.012,.25),.062','fy(0,.285)-.012,.29),.058').replace("'#f0b429','#4aa3e8'","'#ee9a2c','#4aa3e8'")
    if WHO=='mittens':
        CS=sub(CS,'def area',"tg=collar('#8a3fb0','#ffd35a',.27);sph('bell',(0,front(-.50)-.05,-.50),.10,tg);sph('slot',(0,front(-.50)-.145,-.535),.026,ink,(1.9,.5,.7))\ndef area")
        args['only']='10';sys.argv.append('only=10')
    exec(CS)
else:
    PUPS=[  # name, ears, fluff, eyes, collar
     ('Minnie','up',1.2,'#4fa9e6','#f2699c'),('Waffles','hang',1.1,'#7a4a22','#2f7fd6'),('Scout','hang',.5,'#6e4220','#2c9a58'),('Banjo','semi',1.2,'#8a5428','#f09a1c'),
     ('Huntz','long',.9,'#b0762c','#2c9a58'),('Freckles','hang',.4,'#6a4022','#d3121f'),('Hershey','spaniel',1.5,'#9a6428','#f4c531'),('Bupa','scottie',1.2,'#4a2c1a','#c8202f'),
     ('Maple','up',.9,'#7a4a22','#7a3fb0'),('Rein','semi',1.2,'#4fa9e6','#2f7fd6')]
    k=int(args['only']);NAME,EARS,FL,EYE,COL=PUPS[k]      # one puppy each run, since every one has its own shape
    MS=MS[:MS.index('V,T=grid(dog')].replace('os.path.dirname(os.path.abspath(__file__))','HERE').replace("SRC=open(os.path.join(HERE,'cats.py')).read()","SRC=CS")
    MS=sub(MS,'return a*(np.sin','return FL*a*(np.sin')
    MS=sub(MS,'tail=lambda P',WRAP+'tail=lambda P')
    if EARS=='hang':MS=MS.replace('EAR=[(.50,.04,.80),(.66,.02,1.00),(.84,-.05,1.02),(.96,-.13,.86),(.985,-.18,.66)]','EAR=[(.46,.04,.84),(.74,.0,.90),(.92,-.07,.66),(.97,-.12,.34),(.95,-.15,.10)]').replace('[.25,.25,.215,.10]','[.20,.25,.27,.20]')
    E0='EAR=[(.50,.04,.80),(.66,.02,1.00),(.84,-.05,1.02),(.96,-.13,.86),(.985,-.18,.66)]';R0='[.25,.25,.215,.10]'
    if EARS=='long':MS=sub(sub(MS,E0,'EAR=[(.48,.04,.80),(.76,.0,.82),(.91,-.06,.52),(.95,-.10,.16),(.92,-.12,-.10)]'),R0,'[.18,.25,.27,.17]')
    if EARS=='spaniel':                                     # a cocker: long curly ears set low, and a soft topknot
        MS=sub(sub(MS,E0,'EAR=[(.54,.04,.64),(.78,-.02,.62),(.91,-.06,.30),(.95,-.08,-.02),(.92,-.10,-.24)]'),R0,'[.20,.26,.31,.25]');MS=sub(MS,'/1.5+locks(P,.020)','/1.5+locks(P,.020)')
        MS=sub(MS,'return d+locks(P,.010)*S(-.45,-.15,P[...,1])','return smin(d,ell(P,(0,-.06,1.00),(.40,.36,.20)),.14)+locks(P,.009)*S(.70,.95,P[...,2])+locks(P,.010)*S(-.45,-.15,P[...,1])')
    if EARS=='scottie':                                     # a Scottie: small sharp ears, big eyebrows and a beard
        MS=sub(sub(MS,E0,'EAR=[(.38,.02,.84),(.42,.0,.98),(.455,-.01,1.10),(.48,-.02,1.21),(.50,-.02,1.31)]'),R0,'[.25,.21,.14,.05]')
        MS=sub(MS,'def jaw(P):return ell(P,(0,-.66,-.06),(.20,.24,.13))','def jaw(P):return smin(smin(ell(P,(0,-.66,-.06),(.20,.24,.13)),ell(P,(0,-.60,-.20),(.33,.25,.25)),.06),ell(mir(P),(.27,-.64,.10),(.17,.20,.19)),.08)+locks(P,.030)*np.clip((.02-P[...,2])/.1+(np.abs(P[...,0])-.2)/.1,0,1)')
        MS=sub(MS,'return d+locks(P,.010)*S(-.45,-.15,P[...,1])','return smin(d,cap(mir(P),(.20,-.60,.70),(.47,-.53,.69),.085,.065)+locks(P,.022),.05)+locks(P,.010)*S(-.45,-.15,P[...,1])')
    if EARS in('up','scottie'):MS=sub(MS,'/1.5+locks(P,.020)','/1.5+locks(P,.005)')
    if EARS=='up':MS=MS.replace('EAR=[(.50,.04,.80),(.66,.02,1.00),(.84,-.05,1.02),(.96,-.13,.86),(.985,-.18,.66)]','EAR=[(.47,.02,.78),(.52,.0,.94),(.57,-.01,1.08),(.61,-.02,1.22),(.64,-.02,1.34)]').replace('[.25,.25,.215,.10]','[.30,.27,.18,.07]')
    exec(MS)
    V,T=grid(dog,(-1.42,-1.1,-1.45),(1.45,.95,1.55),.0165);T=T[:,::-1];V=V.astype(F)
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
    husky=lambda dark,ear,leg,ch:mix(mix(f(dark),f(ear),E*.6),W,np.maximum.reduce([snout,H*(y<-.05)*(1-S(.62,.72,np.sqrt(((ax_-.34)/.62)**2+((z-.30)/.62)**2)+wob))*(z<.72),np.clip(ch,0,1),sock(leg),tip,H*(1-S(.06,.11,np.sqrt((ax_-.20)**2+(z-.74)**2)+wob*.4))*(y<-.1)]))
    if k==0:c=husky('#8f98a6','#747d8b',-.70,B*(1-S(.85,1.1,np.sqrt((x/.46)**2+((z+.55)/.62)**2)+wob))*(y<.0))
    if k==1:c=mix(f('#e3a652'),f('#c8853a'),E*.8);c=mix(c,f('#f6d9a4'),np.maximum.reduce([snout*.8,chest*.9,sock(-1.3)*.7]))
    if k==2:
        sad=B*S(-.80,-.72,z+wob)*S(-.02,.06,y+.12*ax_);c=mix(f('#b9692e'),f('#8f4a1d'),E*.9);c=mix(c,f('#2b2422'),np.maximum(sad,TT*1.));c=mix(c,W,np.maximum.reduce([snout,blaze,chest,sock(-.98),tip]))
    if k==3:c=mix(f('#232027'),W,np.maximum.reduce([snout,blaze,chest,sock(-1.15),tip]))
    if k==4:                                            # Huntz: a liver head, and a white coat ticked with liver
        tick=np.clip((np.sin(27*x+5*np.sin(9*z))*np.sin(25*z+4*np.sin(11*x))*np.sin(23*y+2)-.10)*5,0,1);sad=B*S(.34,.44,ax_+wob)*(z>-.95);c=f('#5d3420');c=mix(c,f('#f4ece0'),(B+TT*S(.35,.45,ti))*1.);c=mix(c,f('#6a3d26'),np.maximum((B+TT)*tick*.75,sad));c=mix(c,f('#4a2817'),E*.7);c=mix(c,f('#7a4a2e'),snout*.55);c=mix(c,f('#f4ece0'),H*(1-S(.03,.07,ax_-np.clip(.9-z,0,1)*.05+wob*.4))*(y<.1)*(z>.34)*(z<.98))
    if k==5:
        rng=np.random.default_rng(11);s=np.zeros(len(V));pts=V[rng.choice(len(V),150,replace=False)];keep=[]
        for p in pts:
            if p[2]<.95 and not(p[1]<-.45 and abs(p[0])<.30 and p[2]>-.2) and not(p[1]<-.2 and abs(abs(p[0])-.335)<.24 and abs(p[2]-.44)<.24) and all(np.linalg.norm(p-q)>.27 for q in keep):keep.append(p)
        for p in keep:r=rng.uniform(.045,.085);s=np.maximum(s,1-S(r*.85,r*1.15,np.linalg.norm(V-p,axis=1)))
        c=mix(W,f('#2b2729'),np.maximum(s,E*(x>0)*1.));c=mix(c,f('#2b2729'),eye(1)*.0)
    if k==6:c=mix(f('#6e3d21'),f('#532b17'),E*.7);c=mix(c,f('#8a5232'),np.maximum.reduce([snout*.5,chest*.45,H*S(.95,1.1,z)*.4]))
    if k==7:c=mix(W,f('#fbe8cc'),np.maximum(B*S(-.6,-.5,z+wob)*(y>.0)*.35,jaw(V)*0))
    if k==8:c=mix(f('#d9702c'),f('#b8551c'),E*.4);c=mix(c,W,np.maximum.reduce([snout,blaze,chest,sock(-1.10),tip]))
    if k==9:                                                # Rein: a blue merle, with copper points and one blue eye
        m=np.sin(6.1*x+2.2*np.sin(5*z)+1)*np.sin(5.3*z+1.7*np.sin(6*y))+.55*np.sin(13*x-4*z)*np.sin(11*z+7*y+2);c=mix(f('#98a3b3'),f('#2b2d35'),S(.16,.30,m+wob));c=mix(c,f('#3a3d47'),E*.75)
        c=mix(c,f('#c47a3c'),np.maximum(H*(y<.12)*(1-S(.55,1.35,np.sqrt(((ax_-.66+.3*(.1-z))/.15)**2+((z-.02)/.24)**2)+wob*2.5))*.85,H*(y<-.2)*(1-S(.8,1.15,np.sqrt(((ax_-.25)/.085)**2+((z-.70)/.06)**2)+wob))))
        c=mix(c,f('#c47a3c'),B*(1-S(-.85,-.75,z+wob))*(y<-.05)*(ax_<.45));c=mix(c,W,np.maximum.reduce([snout,blaze,chest,sock(-1.08),tip]))
    c=mix(c,f('#f0b0a4' if k not in(3,6) else '#a8706a'),inner*(EARS in('up','scottie'))*(1 if EARS=='up' else .0)*(1-S(.8,1.05,np.sqrt(((ax_-.56)/.10)**2+((z-1.02)/.20)**2)))*.9)
    att.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).astype(F).ravel())
    LIGHT=k not in(3,4,6)
    iris=mat('iris',EYE,.12,coat=1);pup=mat('pup','#0c0a0d',.08,coat=1);rim=mat('rim','#1a1214',.5);nose=mat('nose','#17151a' if k not in(4,6) else '#3a1f16',.28,coat=.8);ink=mat('ink','#33221f' if LIGHT else '#e4cfae',.6);pink=mat('tongue','#f0788e',.35,coat=.4);deep=mat('mouth','#5a1a26',.7)
    a=MS and open(HERE+'/max.py').read();exec(a[a.index("wht=mat('w'"):a.index('# his collar')])
    if k==9:op[6].data.materials.clear();op[6].data.materials.append(mat('iris2','#8a5428',.12,coat=1))
    tg=collar(COL,'#ffe08a' if k%2 else '#dfe5ee');sph('tag',(0,front(-.44)-.05,-.45),.078,tg,(1,.35,1))
    exec(cut('def area','for k in (['))
    if k in(5,7):sc.view_settings.exposure=.75                                                  # white coats read as white, not gray
    for st in args.get('st','ah'):
        for o in op:o.hide_render=st=='h'
        for o in hp:o.hide_render=st!='h'
        sc.render.filepath=f'{OUT}/p{k}{st}.png';bpy.ops.render.render(write_still=True)
