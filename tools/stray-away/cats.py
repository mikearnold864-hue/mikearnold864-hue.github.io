# Stray Away: the ten cats, sculpted and rendered in Blender. (c) 2027 TrixOn Games. python3 cats.py OUTDIR [res=] [spp=] [only=i] 
import bpy,numpy as np,sys,math
from skimage import measure
from mathutils import Vector
OUT=sys.argv[1];args=dict(a.split('=') for a in sys.argv[2:] if '=' in a);RES=int(args.get('res',300));SPP=int(args.get('spp',40))
F=np.float32;A=lambda *v:np.array(v,F);hx=lambda s:np.array([(int(s[i:i+2],16)/255)**2.2 for i in(1,3,5)],F)
def ell(P,c,r):
    r=A(*r);q=P-A(*c);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(P,a,b,r1,r2=None):
    r2=r1 if r2 is None else r2;a=A(*a);b=A(*b);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(r1+(r2-r1)*t)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def mir(P):
    Q=P.copy();Q[...,0]=np.abs(Q[...,0]);return Q
def chain(P,pts,r):
    d=None
    for i in range(len(pts)-1):
        e=cap(P,pts[i],pts[i+1],r[i],r[i+1]);d=e if d is None else smin(d,e,.03)
    return d
def curve(p,n=18):
    p=np.array(p,float);o=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for t in np.linspace(0,1,n//3,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[p[-1]])
TL=curve([(.30,.42,-1.22),(.72,.34,-1.26),(1.02,.10,-1.16),(1.09,-.02,-.86),(.97,.0,-.58),(1.06,.02,-.36)])
TR=np.linspace(.145,.115,len(TL))
def head(P):
    Q=mir(P);d=ell(P,(0,0,.40),(.84,.70,.66));d=smin(d,ell(Q,(.40,-.28,.20),(.38,.36,.31)),.22)
    d=smin(d,ell(Q,(.125,-.655,.165),(.165,.13,.115)),.10);d=smin(d,ell(P,(0,-.58,.05),(.13,.11,.09)),.07)
    q=Q-A(.53,-.02,.93);e=np.maximum(np.abs(q[...,1]*1.0)-.02,0)
    # ears: a flat triangle with round edges
    a,b,c=A(-.26,-.10),A(.22,-.22),A(.10,.40);p2=q[...,[0,2]]
    def edge(u,v):
        n=A(v[1]-u[1],-(v[0]-u[0]));n/=np.linalg.norm(n);return (p2-u)@n
    tri=np.maximum(np.maximum(edge(a,b),edge(b,c)),edge(c,a));tri2=np.maximum(np.maximum(-edge(a,b),-edge(b,c)),-edge(c,a));tri=np.minimum(tri,tri2)
    front=q[...,1]-.0;dish=.10*np.clip(-tri/.14,0,1)*(front<.02)
    ear=np.linalg.norm(np.stack([np.maximum(tri+.03,0),np.maximum(np.abs(front-.03)-.035,0)],-1),axis=-1)-.05
    ear=np.maximum(ear,-(ell(Q,(.545,-.14,.99),(.105,.13,.17))))
    return smin(d,ear,.07)
def body(P):
    Q=mir(P);d=ell(P,(0,.10,-.72),(.60,.54,.78));d=smin(d,ell(P,(0,-.20,-.48),(.42,.34,.42)),.2)
    d=smin(d,ell(Q,(.47,.02,-1.12),(.33,.46,.33)),.10);d=smin(d,cap(Q,(.20,-.34,-.70),(.20,-.43,-1.28),.175,.16),.07)
    d=smin(d,ell(Q,(.20,-.53,-1.335),(.175,.22,.125)),.05);d=smin(d,ell(Q,(.53,-.42,-1.36),(.17,.24,.11)),.05)
    return d
def cat(P):return smin(smin(head(P),body(P),.12),chain(P,TL,TR),.05)
def grid(f,lo,hi,h):
    ax=[np.arange(l,u+h,h,dtype=F) for l,u in zip(lo,hi)];V=np.empty([len(a) for a in ax],F);Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij')
    for i,x in enumerate(ax[0]):V[i]=f(np.stack([np.full_like(Y,x),Y,Z],-1))
    v,t,_,_=measure.marching_cubes(V,0,spacing=(h,)*3);return v+np.array(lo),t
def mat(n,c,ro,sss=0,coat=0,bump=None,sheen=0,vc=False):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=ro
    if vc:
        a=N.new('ShaderNodeVertexColor');a.layer_name='c';L.new(a.outputs[0],b.inputs['Base Color'])
    else:b.inputs['Base Color'].default_value=(*hx(c),1)
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Sheen Weight'].default_value=sheen;b.inputs['Sheen Roughness'].default_value=.35
    if bump:
        t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bump[0];t.inputs['Detail'].default_value=4;mp=N.new('ShaderNodeMapping');tc=N.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],mp.inputs[0]);mp.inputs['Scale'].default_value=(1,1,.28);L.new(mp.outputs[0],t.inputs['Vector']);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump[1];u.inputs['Distance'].default_value=.05;L.new(t.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal'])
    return m
def obj(n,v,t,m):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(map(float,x)) for x in v],[],[tuple(map(int,x)) for x in t]);me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);return o
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
V,T=grid(cat,(-1.15,-1.0,-1.55),(1.35,.95,1.5),.0165);T=T[:,::-1]
fur=mat('fur','#fff',.85,sheen=.35,bump=(34,.55),vc=True);C=obj('cat',V,T,fur);att=C.data.color_attributes.new('c','FLOAT_COLOR','POINT')
dh=head(V.astype(F));db=body(V.astype(F));dt=chain(V.astype(F),TL,TR);part=np.argmin(np.stack([dh,db,dt],-1),-1)
x,y,z=V.T;ax_=np.abs(x);ti=np.argmin(((V[:,None]-TL[None])**2).sum(-1),1)/len(TL)
S=lambda e0,e1,v:(lambda t:t*t*(3-2*t))(np.clip((v-e0)/(e1-e0),0,1))
rng=np.random.default_rng(3)
wob=.035*np.sin(9*x+4*z)+.03*np.sin(7*z-6*y+1.3)
muz=1-S(.9,1.12,np.sqrt((x/.33)**2+((z-.10)/.20)**2)+wob);muz*=(y<-.35)*(part==0)
chest=(1-S(.85,1.1,np.sqrt((x/.30)**2+((z+.48)/.46)**2)+wob))*(y<-.1)*(part==1)
toes=(1-S(-1.27,-1.19,z+wob*.6))*(part==1)*(y<-.12)
tip=S(.80,.86,ti)*(part==2)
ear=(np.sqrt(((ax_-.545)/.10)**2+((z-.99)/.16)**2)<1.05)*(y<.04)*(part==0)*(z>.8)
def stripes():
    s=np.zeros(len(V));h=part==0;fr=(z>.62)*(y<.1)
    s=np.maximum(s,h*fr*(np.abs(np.sin(ax_*13+.05))<.0)*1.0)
    for c,w in((0,.045),(.17,.04),(.33,.035)):s=np.maximum(s,h*(1-S(w*.7,w*1.3,np.abs(ax_-c+ (z-.8)*.12)))*S(.66,.72,z)*(y<.25))
    for k in(.30,.14):s=np.maximum(s,h*(1-S(.022,.04,np.abs(z-k-(ax_-.6)*.35)))*S(.56,.62,ax_))
    b=part==1;s=np.maximum(s,b*(1-S(.035,.06,np.abs(((z+.25+ax_*.28)%.235)-.117)))*S(.30,.38,ax_)*(z>-1.25))
    t=part==2;s=np.maximum(s,t*(np.abs((ti*6)%1-.5)<.2)*1.0);return s
STR=stripes()
def mix(b,c,w):return b+(c-b)*np.clip(w,0,1)[:,None]
def coat(k):
    n=len(V);f=lambda s:np.repeat(hx(s)[None],n,0)
    W=f('#fffaf2')
    if k==0:c=mix(f('#f08a2e'),f('#c05a12'),STR);c=mix(c,W,np.maximum(muz,np.maximum(chest,toes)))           # Biscuit, orange tabby
    if k==1:
        blaze=(1-S(.06,.12,ax_-(.55-z)*.16+wob*.4))*(y<-.3)*(part==0)*(z<.75);c=mix(f('#25242c'),W,np.maximum.reduce([muz,chest,toes,blaze,tip]))    # Tux
    if k==2:
        c=W.copy();a=S(.0,.05,x-.16+wob*1.5)*(part==0)*S(.42,.5,z+wob);b=S(.0,.05,-x-.10+wob*1.5)*(part==0)*S(.34,.42,z-wob)
        a2=(part==1)*S(.28,.34,-x+wob)*(z>-1.1);b2=(part==1)*S(.30,.36,x+wob)*(z<-.55);c=mix(c,f('#35302f'),np.maximum(a,b2));c=mix(c,f('#ec9440'),np.maximum.reduce([b,a2,(part==2)*(ti<.7)*1.]))   # Patches, calico
    if k==3:c=mix(f('#8b94a3'),f('#aeb6c2'),np.maximum(muz*.7,chest*.6))                                                                     # Smoky
    if k==4:
        mask=(1-S(.75,1.15,np.sqrt((x/.46)**2+((z-.24)/.36)**2)))*(y<-.2)*(part==0);c=mix(f('#f4e4cb'),f('#5a3b30'),np.maximum.reduce([mask*.92,(z>.86)*(part==0)*(ax_>.34)*.95,toes,(part==2)*.95]))   # Duchess, Siamese
    if k==5:c=f('#1f1d26')                                                                                                                  # Midnight
    if k==6:c=W                                                                                                                             # Snowball
    if k==7:c=mix(f('#93694a'),f('#3f2a1e'),STR);c=mix(c,f('#ecd7b8'),np.maximum(muz,chest*.8))                                             # Gumbo, brown tabby
    if k==8:c=mix(f('#f6cf94'),f('#e0a75f'),STR*.55);c=mix(c,f('#fff4e0'),np.maximum(muz,chest))                                            # Peaches
    if k==9:c=mix(f('#b9bcc4'),f('#555a68'),STR);c=mix(c,W,np.maximum.reduce([muz,chest,toes]))                                             # Pepper, silver tabby
    c=mix(c,f('#f0a0a0' if k!=5 else '#8b5f68'),ear*.9);return c
EYC=['#8fc94a','#e8c531','#6fb844','#f0b429','#4aa3e8','#f2d02e','#58b6ea','#a9c93c','#d98f2b','#63c08c']
# eyes, nose, mouth, whiskers
def sph(n,c,r,m,s=(1,1,1)):
    v,t=grid(lambda P:ell(P,(0,0,0),(1,1,1)),(-1.1,)*3,(1.1,)*3,.07);o=obj(n,v*A(*s)*r+A(*c),t[:,::-1],m);return o
iris=mat('iris','#8fc94a',.12,coat=1);pup=mat('pup','#0c0a0d',.08,coat=1);wht=bpy.data.materials.new('w');wht.use_nodes=True;wht.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,1,1,1);wht.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2.2
nose=mat('nose','#e88590',.35,coat=.4);ink=mat('ink','#3a2626',.6);wk=mat('wk','#fffdf8',.5);rim=mat('rim','#1a1418',.5)
def fy(x,z):
    p=A(x,-1.6,z)
    for _ in range(80):p[1]+=float(np.clip(head(p[None])[0],-.05,.15))*.8
    return p[1]
op=[];hp=[]
for s in(1,-1):
    X=.335*s;Z=.385;Y=fy(X,Z)
    op+=[sph('e',(X,Y+.075,Z),.168,rim,(1.02,.72,1.10)),sph('i',(X,Y+.060,Z),.158,iris,(1,.80,1.10)),sph('p',(X*.985,Y-.008,Z+.005),.108,pup,(.98,.62,1.22)),sph('g',(X+.045-.01*s,Y-.075,Z+.075),.034,wht,(1,.5,1)),sph('g2',(X-.045,Y-.066,Z-.075),.017,wht,(1,.5,1))]
def tube(n,pts,r,m,r2=None):
    p=np.array(pts);rr=np.linspace(r,r2 or r,len(p));lo=p.min(0)-r*2;hi=p.max(0)+r*2;v,t=grid(lambda P:chain(P,p,rr),lo,hi,r*.55);return obj(n,v,t[:,::-1],m)
for s in(1,-1):
    q=[(s*(.335+u*.15),0,.36+.085*(1-u*u)) for u in np.linspace(-1,1,9)];hp.append(tube('h',[(a,fy(a,c)-.005,c) for a,_,c in q],.026,ink))
sph('n',(0,fy(0,.245)-.012,.25),.062,nose,(1.25,.7,.85))
m=[(0,.20),(0,.135),(.05,.085),(.12,.075),(.18,.11)]
mth=[]
for s in(1,-1):mth.append(tube('m',curve([(s*a,fy(s*a,c)-.004,c) for a,c in m],9),.0125,ink))
for s in(1,-1):
    for dz,up in((.20,.16),(.135,.02),(.07,-.10)):
        a=(s*.27,fy(.27,dz)+.01,dz);tube('wh',[a,(s*.62,a[1]-.05,dz+up*.55),(s*.93,a[1]+.02,dz+up)],.0085,wk,.004)
def area(loc,to,size,pw,col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=pw;l.color=col;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
area((-3,-4.5,4.5),(0,0,0),2.6,330,(1,.96,.9));area((4.5,-4,1),(0,0,-.2),4,120,(.92,.96,1));area((2.6,2.6,3.6),(0,0,.2),1.6,330);area((-3,2.4,2.4),(0,0,0),1.6,230)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.9,.93,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.5
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);bpy.context.collection.objects.link(co);sc.camera=co;cam.sensor_width=36;D=14;cam.lens=36*D/3.12
ct=Vector((.06,0,-.04));co.location=(.06,-D*math.cos(.24),D*math.sin(.24));co.rotation_euler=(ct-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.render.resolution_x=sc.render.resolution_y=RES;sc.render.film_transparent=True
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Punchy';sc.view_settings.exposure=.35
for k in ([int(i) for i in args['only'].split(',')] if 'only' in args else range(10)):
    c=coat(k);att.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).astype(F).ravel());C.data.update()
    iris.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*hx(EYC[k]),1)
    dark=k in(1,5);ink.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*hx('#d8ccd0' if k==5 or k==4 else '#33221f'),1)
    for st in args.get('st','ah'):
        if st=='h' and k==1:ink.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*hx('#e6dcdf'),1)
        for o in op:o.hide_render=st=='h'
        for o in hp:o.hide_render=st!='h'
        sc.render.filepath=f'{OUT}/{k}{st}.png';bpy.ops.render.render(write_still=True)
