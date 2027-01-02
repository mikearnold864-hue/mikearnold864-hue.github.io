# Stray Away: Max the Dog, sculpted and rendered in Blender to match the cats. (c) 2027 TrixOn Games. python3 max.py OUTDIR [res=360] [spp=40] [st=ah]
# Modeled on photos of the real Max as a puppy. Shapes, materials, lights and camera come from cats.py, so the two always match.
import os
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cats.py')).read();cut=lambda a,b:SRC[SRC.index(a):SRC.index(b)]
exec(cut('import bpy','TL=curve'));exec(cut('def grid','V,T=grid'));exec(cut('def sph','iris=mat'));exec(cut('def tube','for s in(1,-1):\n    q='))
S=lambda e0,e1,v:(lambda t:t*t*(3-2*t))(np.clip((v-e0)/(e1-e0),0,1))
TL=curve([(.30,.42,-1.18),(.74,.36,-1.20),(1.06,.20,-1.00),(1.16,.12,-.68),(1.02,.10,-.42),(.80,.10,-.44),(.76,.08,-.64)]);TR=np.linspace(.17,.15,len(TL))+.05*np.sin(np.linspace(0,np.pi,len(TL)))
# fur: little locks that run down the coat, and bigger tufts where a puppy is fluffiest
def locks(P,a):
    x,y,z=P[...,0],P[...,1],P[...,2];w=.5*np.sin(5*z+3*x)
    return a*(np.sin(19*x+3.1*w+5*z)*np.sin(17*y+2*w+4*z)+.55*np.sin(33*x-9*z+2)*np.sin(11*z+21*y))
EAR=[(.50,.04,.80),(.66,.02,1.00),(.84,-.05,1.02),(.96,-.13,.86),(.985,-.18,.66)]
def ears(P):
    Q=mir(P);k=A(1,1.9,1);p=curve(EAR,9);return chain(Q*k,p*k,np.interp(np.linspace(0,1,len(p)),[0,.35,.7,1],[.25,.25,.215,.10]))/1.5+locks(P,.020)
def skull(P):
    Q=mir(P);d=ell(P,(0,0,.42),(.84,.70,.66));d=smin(d,ell(Q,(.46,-.20,.16),(.42,.40,.36)),.2)
    return d+locks(P,.010)*S(-.45,-.15,P[...,1])
def muzzle(P):
    Q=mir(P);d=ell(P,(0,-.62,.20),(.27,.34,.20));d=smin(d,ell(Q,(.13,-.78,.13),(.17,.18,.13)),.08);return d
def jaw(P):return ell(P,(0,-.66,-.06),(.20,.24,.13))
def head(P):
    d=smin(smin(skull(P),muzzle(P),.14),jaw(P),.08);return np.maximum(d,-ell(P,(0,-.86,.0),(.165,.26,.085)))
def body(P):
    Q=mir(P);d=ell(P,(0,.10,-.72),(.64,.56,.78));d=smin(d,ell(P,(0,-.20,-.50),(.48,.38,.44)),.2)
    d=smin(d,ell(Q,(.49,.02,-1.10),(.35,.47,.35)),.10)+locks(P,.014);d=smin(d,cap(Q,(.23,-.34,-.70),(.24,-.45,-1.26),.20,.19),.07)
    d=smin(d,ell(Q,(.24,-.56,-1.32),(.215,.25,.145)),.05);d=smin(d,ell(Q,(.60,-.42,-1.35),(.19,.27,.125)),.05)
    for a in(.165,.315):d=np.maximum(d,-cap(Q,(a,-.84,-1.27),(a,-.78,-1.42),.016))     # toes
    return d
tail=lambda P:chain(P,TL,TR)+locks(P,.018)
def dog(P):return smin(smin(smin(head(P),ears(P),.06),body(P),.10),tail(P),.05)
V,T=grid(dog,(-1.3,-1.1,-1.55),(1.45,.95,1.45),.0165);T=T[:,::-1];V=V.astype(F)
fur=mat('fur','#fff',.85,sheen=.35,bump=(34,.8),vc=True);C=obj('max',V,T,fur);att=C.data.color_attributes.new('c','FLOAT_COLOR','POINT')
part=np.argmin(np.stack([np.minimum(np.minimum(skull(V),muzzle(V)),jaw(V)),body(V),tail(V),ears(V)],-1),-1)
x,y,z=V.T;ax_=np.abs(x);wob=.035*np.sin(9*x+4*z)+.03*np.sin(7*z-6*y+1.3)+.03*np.sin(31*ax_+9*z)*np.sin(23*z)
def mix(b,c,w):return b+(c-b)*np.clip(w,0,1)[:,None]
f=lambda s:np.repeat(hx(s)[None],len(V),0);blob=lambda cx,cz,rx,rz,s=.25:1-S(1-s,1+s,np.sqrt(((ax_-cx)/rx)**2+((z-cz)/rz)**2)+wob)
c=mix(f('#232027'),f('#3a2c28'),(part==3)*.6);H=part==0;B=part==1
c=mix(c,f('#d08a48'),blob(.235,.685,.085,.062,.4)*.9*H*(y<-.2))                                           # the two spots over his eyes
c=mix(c,f('#d9985a'),blob(.68-.30*(.30-z),.10,.17,.30)*H*(y<.12))                            # cheeks
c=mix(c,f('#ecd0a2'),blob(.73-.30*(.28-z),.06,.11,.22,.5)*H*(y<.12)*.8)
c=mix(c,f('#4a3a36'),H*(y<-.55)*(ax_<.27)*(1-S(.02,.10,z)))                                                    # chin
c=mix(c,f('#e3b07a'),blob(.25,-.60,.15,.12,.4)*B*(y<-.2))                                               # two patches on his chest
c=mix(c,f('#cf8a48'),(1-S(-1.05,-.84,z+wob*1.3))*B*(y<-.15)*(1-S(.42,.52,ax_)))                       # front legs
c=mix(c,f('#cf8a48'),(1-S(-1.25,-1.15,z+wob))*B*(y<.1));c=mix(c,f('#e2a869'),(1-S(-1.36,-1.24,z+wob*.6))*B*(y<-.3))
c=mix(c,f('#b98350'),(part==3)*(1-S(.05,.11,np.abs(ax_-.80+(z-.75)*-.25)+wob*.6))*(1-S(.90,1.0,z+wob))*(y<.0))                                         # the tan edge inside each ear
att.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).astype(F).ravel())
iris=mat('iris','#8a5428',.12,coat=1);pup=mat('pup','#0c0a0d',.08,coat=1);rim=mat('rim','#0e0b0e',.5);nose=mat('nose','#17151a',.28,coat=.8);ink=mat('ink','#e4cfae',.6);pink=mat('tongue','#f0788e',.35,coat=.4);deep=mat('mouth','#5a1a26',.7)
wht=mat('w','#ffffff',.5);e=wht.node_tree.nodes['Principled BSDF'].inputs;e['Emission Color'].default_value=(1,1,1,1);e['Emission Strength'].default_value=2.2
def fy(x,z):
    p=A(x,-1.6,z)
    for _ in range(80):p[1]+=float(np.clip(skull(p[None])[0],-.05,.15))*.8
    return p[1]
op=[];hp=[]
for s in(1,-1):
    X=.335*s;Z=.44;Y=fy(X,Z)
    op+=[sph('e',(X,Y+.075,Z),.160,rim,(1.02,.72,1.06)),sph('i',(X,Y+.060,Z),.150,iris,(1,.80,1.06)),sph('p',(X*.985,Y-.004,Z+.005),.110,pup,(1,.62,1.12)),sph('g',(X+.045-.01*s,Y-.072,Z+.065),.036,wht,(1,.5,1)),sph('g2',(X-.045,Y-.064,Z-.06),.018,wht,(1,.5,1))]
    hp.append(tube('h',[(a,fy(a,b)-.005,b) for a,b in((s*(.335+u*.15),.41+.085*(1-u*u)) for u in np.linspace(-1,1,9))],.026,ink))
sph('n',(0,-.965,.285),.115,nose,(1.15,.70,.78))
sph('m',(0,-.70,.0),.14,deep,(1.1,.9,.62));sph('t',(0,-.83,-.055),.12,pink,(.92,1.15,.42))
# his collar, red (Mike's choice; the real one was gray) with a honeycomb of light dots, and a silver ring and tag
v,t=grid(lambda P:np.maximum(np.abs(body(P)-.03)-.03,np.abs(P[...,2]+.30-.22*P[...,1])-.065),(-.9,-1,-.75),(.9,.9,.1),.009)
K=obj('collar',v,t[:,::-1],mat('collar','#fff',.5,vc=True));a=np.arctan2(v[:,0],-v[:,1])*.5/.075;h=(v[:,2]+.30-.22*v[:,1])/.062
dot=((a%1-.5)**2*1.3+(h*.55)**2)<.085;kc=mix(np.repeat(hx('#d3121f')[None],len(v),0),np.repeat(hx('#ffe3dc')[None],len(v),0),dot*1.)
K.data.color_attributes.new('c','FLOAT_COLOR','POINT').data.foreach_set('color',np.concatenate([kc,np.ones((len(v),1))],1).astype(F).ravel())
tag=mat('tag','#dfe5ee',.25,coat=.5);tag.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.6
sph('tag',(0,-.70,-.56),.085,tag,(1,.28,1))
exec(cut('def area','for k in (['))
for st in args.get('st','ah'):
    for o in op:o.hide_render=st=='h'
    for o in hp:o.hide_render=st!='h'
    sc.render.filepath=f'{OUT}/m{st}.png';bpy.ops.render.render(write_still=True)
