import bpy,numpy as np,sys,math
from skimage import measure
from mathutils import Vector
args=dict(a.split('=') for a in sys.argv[1:] if '=' in a)
OUT=args.get('out','/home/claude/larry/p.png');RES=int(args.get('res',480));SPP=int(args.get('spp',48));VIEW=args.get('view','portrait');H=float(args.get('h',.016))
rng=np.random.default_rng(7);F=np.float32
A=lambda *v:np.array(v,F)
# ---------- distance helpers (P is (...,3))
def ell(P,c,r):
    r=A(*r);q=(P-A(*c));k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(P,a,b,r1,r2=None):
    r2=r1 if r2 is None else r2;a=A(*a);b=A(*b);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(r1+(r2-r1)*t)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def poly(P,pts,r):
    d=None
    for i in range(len(pts)-1):
        r1=r[i] if hasattr(r,'__len__') else r;r2=r[i+1] if hasattr(r,'__len__') else r
        e=cap(P,pts[i],pts[i+1],r1,r2);d=e if d is None else np.minimum(d,e)
    return d
def mir(P):
    Q=P.copy();Q[...,0]=np.abs(Q[...,0]);return Q
EY=A(.385,-.80,.17);ER=.205
# ---------- face
def base(P):
    Q=mir(P)
    d=ell(P,(0,.12,.44),(.99,1.08,1.00));d=smin(d,ell(Q,(.42,-.34,.60),(.45,.48,.44)),.22)
    d=smin(d,ell(P,(0,-.12,-.32),(.84,.86,.97)),.28)
    d=smin(d,ell(Q,(.38,-.18,-.80),(.26,.42,.27)),.32)     # square jaw
    d=smin(d,ell(P,(0,-.60,-1.10),(.29,.25,.20)),.30)      # chin
    d=smin(d,ell(Q,(.46,-.70,-.24),(.24,.16,.20)),.28)     # high cheekbones
    d=smin(d,ell(Q,(.38,-.84,.385),(.29,.12,.07)),.16)      # low brow
    return d
def front(x,z,f=base):
    x=np.atleast_1d(np.asarray(x,F));z=np.atleast_1d(np.asarray(z,F));p=np.stack([x,np.full_like(x,-2.2),z],-1).astype(F)
    for _ in range(70):p[:,1]+=np.clip(f(p),-.05,.2)*.8
    return p
MW,MZ=.35,-.600
def mouth2(x,z):   # crescent smile; <0 inside
    u=np.clip(np.abs(x)/MW,0,1.6);top=MZ+.115*u**2.2;bot=MZ-.150+.262*u**2.0
    return np.maximum(np.maximum(z-top,bot-z)*.9,np.abs(x)-MW)
mu=np.linspace(-1,1,25);mt=np.stack([mu*MW,MZ+.115*np.abs(mu)**2.2],-1);mb=np.stack([mu*MW,MZ-.150+.262*np.abs(mu)**2],-1)
def on(xz,off=0,f=base):
    p=front(xz[:,0],xz[:,1],f);p[:,1]-=off;return p
FOLD=on(np.array([[.215,-.24],[.31,-.29],[.40,-.37],[.47,-.45],[.51,-.52]]),-.004)
CR=on(np.array([[.60,-.40],[.64,-.55],[.62,-.70]]),0)
CF=[on(np.array(a),.0) for a in([[.68,.21],[.79,.27]],[[.69,.15],[.82,.16]],[[.68,.09],[.79,.05]])]
FL=[on(np.array([[x,z+.018*math.cos(x*5)] for x in np.linspace(-.42,.42,7)])) for z in(.70,.81)]
GL=[on(np.array([[s*.075,.36],[s*.062,.50]])) for s in(1,-1)]
BAG=on(np.array([[.22,.02],[.34,-.045],[.48,-.04],[.60,.03]]),0)
LT=on(mt,-.012);LB=on(mb,-.004)
def face(P):
    Q=mir(P);d=base(P)
    d=smax(d,-ell(Q,(.36,-1.02,.18),(.25,.17,.13)),.13)
    # nose: long and straight
    d=smin(d,cap(P,(0,-.93,.34),(0,-1.18,-.17),.085,.130),.13)
    d=smin(d,ell(P,(0,-1.21,-.19),(.150,.135,.122)),.08)
    d=smin(d,ell(Q,(.150,-1.05,-.22),(.105,.125,.092)),.055)
    d=smax(d,-ell(Q,(.075,-1.14,-.325),(.045,.065,.04)),.03)
    # lids
    lid=np.linalg.norm(Q-EY,axis=-1)-(ER+.026)
    d=smin(d,lid,.075)
    u=(Q[...,0]-EY[0])/.185;zz=Q[...,2]-EY[2]-.02*u
    op=np.maximum(zz-.084*(1-u*u),-.066*(1-u*u)-zz);op=np.where(np.abs(u)>1,.1,op);op=np.maximum(op,Q[...,1]+.72)
    d=smax(d,-op,.018)
    d=smax(d,-(poly(Q,BAG,.0)+.025),.05)
    # smile lines
    d=smin(d,ell(Q,(.43,-.80,-.27),(.17,.06,.12)),.20)
    d=smax(d,-(poly(Q,FOLD,[-.010,-.006,-.006,-.010,-.02])),.075)
    d=smax(d,-(poly(Q,CR,[.002,.006,.002])),.06)
    for c in CF:d=smax(d,-(poly(Q,c,[.008,.001])),.035)
    for c in FL:d=smax(d,-(poly(P,c,.004)),.035)
    for c in GL:d=smax(d,-(poly(P,c,.006)),.045)
    # lips and mouth
    d=smin(d,poly(P,LT,[.018+.020*(1-abs(m)**2) for m in mu]),.045)
    d=smin(d,poly(P,LB,[.018+.030*(1-abs(m)**2) for m in mu]),.055)
    m=np.maximum(mouth2(P[...,0],P[...,2]),np.maximum(P[...,1]+.35,-1.6-P[...,1]))
    d=smax(d,-m,.022)
    # ears
    e=ell(Q,(.945,.10,.02),(.105,.20,.29));e=smax(e,-ell(Q,(1.06,.0,.05),(.075,.12,.19)),.05);d=smin(d,e,.05)
    # neck
    d=smin(d,cap(P,(0,.22,-.9),(0,.16,-2.9),.52,.57),.10)
    d=smin(d,cap(Q,(.40,.05,-1.05),(.12,-.34,-1.95),.05),.10)
    return d
def grid(f,lo,hi,h):
    ax=[np.arange(l,u,h,dtype=F) for l,u in zip(lo,hi)];V=np.empty([len(a) for a in ax],F)
    Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij')
    for i in range(0,len(ax[0]),12):
        xs=ax[0][i:i+12];P=np.empty((len(xs),)+Y.shape+(3,),F);P[...,0]=xs[:,None,None];P[...,1]=Y;P[...,2]=Z;V[i:i+12]=f(P)
    v,t,_,_=measure.marching_cubes(V,0,spacing=(h,)*3);return v+A(*lo),t[:,::-1]
def obj(name,v,t,mat,col=None,smooth=True,sub=0):
    m=bpy.data.meshes.new(name);m.from_pydata(np.asarray(v).tolist(),[],np.asarray(t).tolist() if not isinstance(t,list) else t);m.update()
    if smooth:m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    if col is not None:
        a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([col,np.ones((len(col),1))],1).astype(F).ravel())
    m.materials.append(mat);o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    if sub:s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    return o
def lin(h):
    c=np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]);return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
def mat(name,color='#ffffff',rough=.5,attr=False,sss=0,coat=0,spec=.5,bump=None,sheen=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*lin(color),1);b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=spec
    if attr:a=n.nodes.new('ShaderNodeAttribute');a.attribute_name='Col';n.links.new(a.outputs['Color'],b.inputs['Base Color'])
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(1,.35,.2);b.inputs['Subsurface Scale'].default_value=.07
    if coat:b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if sheen:b.inputs['Sheen Weight'].default_value=sheen
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bump[0];u=n.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump[1];u.inputs['Distance'].default_value=.02
        c=n.nodes.new('ShaderNodeTexCoord');n.links.new(c.outputs['Object'],t.inputs['Vector']);n.links.new(t.outputs['Fac'],u.inputs['Height']);n.links.new(u.outputs['Normal'],b.inputs['Normal'])
    return m
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
SK=mat('skin',rough=.42,attr=True,sss=.32,spec=.45)
tan,blush,lip,dark,scalp=map(lin,('#c67a59','#b95438','#ad5a48','#2a0b0b','#a98a68'))
# ---------- hairline by angle round the head (0 = front)
HA=[0,.18,.40,.62,.80,.93,1.02,1.14,1.24,1.40,1.62,1.80,2.0,3.2];HZ=[.98,1.02,1.17,1.23,1.10,.78,.30,.02,.05,.34,.40,.10,-.45,-.75]
def hairy(p,soft=0):
    a=np.arctan2(np.abs(p[:,0]),-(p[:,1]-.12));z=np.interp(a,HA,HZ);z=z+.05*np.sin(p[:,0]*3+.6)*(a<.7);return p[:,2]-z
v,t=grid(face,(-1.25,-1.45,-2.55),(1.25,1.35,1.55),H)
x,y,z=v.T;ax=np.abs(x);g=lambda q,s:np.exp(-(q/s)**2)
c=np.repeat(tan[None],len(v),0)
def mix(c,k,w):w=np.clip(w,0,1)[:,None];return c*(1-w)+k*w
c=mix(c,blush,.60*g(ax-.52,.24)*g(z+.24,.20)*(y<-.3)+.45*g(x,.17)*g(z+.21,.14)*(y<-.95)+.30*(ax>.96)*g(z,.35)+.22*g(z-.62,.22)*(y<-.5)+.25*g(z+1.15,.15)*g(x,.3))
c=mix(c,lin('#b5664f'),.30*np.exp(-np.abs(poly(mir(v),FOLD,0))/.035)+0*x)
m=mouth2(x,z);fy=np.interp(ax,[0,.45],[-.90,-.72])
dl=np.minimum(poly(v,LT,0),poly(v,LB,0))
c=mix(c,lip,.85*np.clip((.060-dl)/.022,0,1))
c=mix(c,dark,((m<.006)&(y>-.86)&(y<0)&(ax<.45)&(z>-.73)&(z<-.42)&(dl>.035)).astype(float))
hd=hairy(v);c=mix(c,scalp,np.clip(hd/.05,0,1)*.95*(z>-.8)*(ax<.99))
obj('head',v,t,SK,c)
# ---------- eyes
def uv(name,cn,r,mt,rot=None,seg=64,sc3=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r,location=cn);o=bpy.context.object
    if sc3:o.scale=sc3
    if rot:o.rotation_euler=rot
    o.data.materials.append(mt);bpy.ops.object.shade_smooth();return o
em=mat('eye',rough=.08,coat=1);n=em.node_tree;b=n.nodes['Principled BSDF'];tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');r=n.nodes.new('ShaderNodeValToRGB')
n.links.new(tc.outputs['Normal'],sp.inputs[0]);n.links.new(sp.outputs['Z'],r.inputs[0]);n.links.new(r.outputs[0],b.inputs['Base Color'])
el=r.color_ramp.elements;el[0].position=0;el[0].color=(*lin('#f1ece6'),1);el[1].position=1;el[1].color=(0,0,0,1)
for p_,h in((.868,'#f1ece6'),(.880,'#173a66'),(.900,'#2f78c4'),(.950,'#6db4ee'),(.966,'#07090d')):
    e=el.new(p_);e.color=(*lin(h),1)
for s in(1,-1):
    uv('eye',(s*EY[0],EY[1],EY[2]),ER,em,rot=(math.radians(90),0,math.radians(-s*3)))
# upper lash line
LM=mat('lash','#3a2417',.6)
def tube(name,pts,rad,mt,cyc=False,taper=None):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=rad;cu.bevel_resolution=4;cu.use_fill_caps=True;s=cu.splines.new('POLY');s.points.add(len(pts)-1)
    for i,q in enumerate(pts):s.points[i].co=(*map(float,q),1);s.points[i].radius=1 if taper is None else float(taper[i])
    s.use_cyclic_u=cyc;cu.materials.append(mt);o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);return o
for s in(1,-1):
    u=np.linspace(-.98,.98,24);xx=u*.185;zz=.084*(1-u*u)+.02*u+.004;yy=-np.sqrt(np.maximum((ER+.026)**2-xx**2-zz**2,0))
    tube('lash',np.stack([s*(EY[0]+xx),EY[1]+yy,EY[2]+zz],-1),.0125,LM,taper=.35+.65*(1-np.abs(u)**3))
# ---------- teeth
TM=mat('teeth','#f7f3ec',.16,sss=.1,coat=.4)
wid=[.080,.072,.068,.062,.052];xx=0
for i,w in enumerate(wid):
    for s in(1,-1):
        cx=s*(xx+w/2);h=.165-.008*i;zt=MZ+.115*(abs(cx)/MW)**2.2;yy=front([cx],[MZ-.03])[0,1]+.085+.05*(abs(cx)/MW)**2
        bpy.ops.mesh.primitive_cube_add(size=1,location=(cx,yy,zt-h/2+.030));o=bpy.context.object;o.scale=(w*.985,.07,h);o.rotation_euler=(0,0,s*(abs(cx)*.95))
        bpy.ops.object.transform_apply(location=False,rotation=False);bv=o.modifiers.new('b','BEVEL');bv.width=.017;bv.segments=4;o.data.materials.append(TM);bpy.ops.object.shade_smooth()
    xx+=w
# ---------- hair
def grad(f,p,e=.004):
    G=np.stack([f(p+A(*(e*np.eye(3)[i])))-f(p-A(*(e*np.eye(3)[i]))) for i in range(3)],-1);return G/np.maximum(np.linalg.norm(G,axis=-1,keepdims=True),1e-9)
def strands(name,roots,dirf,L,lift,rad,cols,mt,n=12,f=base,curlend=0):
    N=len(roots);P=np.empty((N,n,3),F);p=roots.astype(F).copy();P[:,0]=p-grad(f,p)*.02
    d=None
    for k in range(1,n):
        g_=grad(f,p);w=dirf(p);w=w-(w*g_).sum(-1,keepdims=True)*g_;w/=np.maximum(np.linalg.norm(w,axis=-1,keepdims=True),1e-6)
        d=w if d is None else d*.45+w*.55;p=p+d*(L/(n-1))[:,None]
        s=k/(n-1);tgt=lift*np.sin(math.pi*min(1,s*.95+.05))**.7 if curlend==0 else lift*(1-(1-s)**2)
        g_=grad(f,p);p=p+g_*(tgt-f(p))[:,None]*.8;P[:,k]=p
    cu=bpy.data.hair_curves.new(name);cu.add_curves([n]*N);cu.points.foreach_set('position',P.ravel())
    tp=np.linspace(0,1,n);R=(rad[:,None]*np.clip(1.15-tp**3,.15,1)).astype(F)
    a=cu.attributes.get('radius') or cu.attributes.new('radius','FLOAT','POINT');a.data.foreach_set('value',R.ravel())
    a=cu.attributes.new('Col','FLOAT_COLOR','CURVE');a.data.foreach_set('color',np.concatenate([cols,np.ones((N,1))],1).astype(F).ravel())
    cu.materials.append(mt);o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o)
HM=mat('hair',rough=.42,attr=True,spec=.45)
q=rng.normal(size=(60000,3)).astype(F);q/=np.linalg.norm(q,axis=1,keepdims=True);p=A(0,.12,.42)+q*1.6
for _ in range(40):p=p-(p-A(0,.12,.42))/np.linalg.norm(p-A(0,.12,.42),axis=1,keepdims=True)*(base(p)*.9)[:,None]
edge=hairy(p);keep=(edge>rng.uniform(0,.05,len(p)))&(p[:,2]>-.7);p=p[keep][:21000]
PART=0
def flow(p):
    x,y,z=p.T;top=np.clip((z-.92)/.28,0,1);w=np.sin(x*9+1)*.35+np.sin(x*23+y*7)*.35
    T_=np.stack([x*.55+w*.8,np.full_like(x,.85),np.full_like(x,.35)],-1);S_=np.stack([np.sign(x)*.1,np.full_like(x,.5),np.full_like(x,-1.)],-1)
    return T_*top[:,None]+S_*(1-top[:,None])
tp=np.clip((p[:,2]-.90)/.35,0,1);N=len(p)
L=(.11+.20*tp)*rng.uniform(.75,1.2,N);L*=np.where((hairy(p)<.14)&(tp>.2),.8,1)
lift=(.022+.115*tp)*rng.uniform(.25,1.05,N)**.8
gk=rng.random(N);side=1-tp
cols=np.where((gk<.34+.22*side)[:,None],lin('#b59d7c'),np.where((gk<.74)[:,None],lin('#9a7448'),lin('#77552f')))*rng.uniform(.85,1.12,(N,1))
strands('hair',p,flow,L,lift,rng.uniform(.0055,.0090,N),cols,HM)
# brows: low, light brown, fairly straight
for s in(1,-1):
    n_=760;u=rng.random(n_);bx=.17+.47*u;bz=.375+.060*np.sin(np.clip(u*1.05,0,1)*2.5)-.045*u+rng.normal(0,1,n_)*.026*(1-.5*u)
    r_=front(s*bx,bz,face);cols=np.where((rng.random(n_)<.6)[:,None],lin('#a17a4e'),lin('#cdb594'))*rng.uniform(.8,1.15,(n_,1))
    strands('brow',r_,lambda p,s=s:np.stack([np.full(len(p),s*1.),np.zeros(len(p)),.45-1.1*(np.abs(p[:,0])-.17)/.47],-1).astype(F),rng.uniform(.09,.14,n_),rng.uniform(.012,.045,n_),np.full(n_,.0062),cols,HM,n=7,f=face,curlend=1)
# ---------- goatee and moustache
BZ=[-1.42,-1.34,-1.18,-1.0,-.80,-.62,-.50,-.42,-.35,-.30];BW=[.04,.18,.32,.40,.44,.46,.44,.37,.25,.08]
bx=rng.uniform(-.6,.6,60000);bz=rng.uniform(-1.42,-.30,60000);k=np.abs(bx)<np.interp(bz,BZ,BW)*rng.uniform(.84,1.06,60000)
Pb=np.stack([bx,np.zeros_like(bx),bz],-1).astype(F);u=np.abs(bx)/MW;topz=MZ+.115*np.minimum(u,1.2)**2.2;botz=MZ-.150+.262*np.minimum(u,1.2)**2
tache=(bz>topz+.045)&(u<1.18);low=(bz<botz-.062)|(u>=1.18);k&=tache|low;bx,bz,tache,topz=[a[k][:15000] for a in(bx,bz,tache,topz)]
r_=front(bx,bz);n_=len(bx);gone=np.abs(base(r_))<.03
def bflow(p):
    x,y,z=p.T;up=(z>MZ+.02)&(np.abs(x)<.44);return np.stack([np.where(up,np.sign(x)*(.35+1.5*np.abs(x)),-x*.45+.22*np.sin(x*31+z*17)),np.full_like(x,-.05),np.full_like(x,-1.)],-1)
bl=np.where(tache,np.minimum(.15,np.maximum(.045,bz-topz+.018)),.15)*rng.uniform(.8,1.2,n_);lf=np.where(tache,.070,.062)*rng.uniform(.35,1.1,n_)
wh=rng.random(n_);chin=np.clip((-.75-bz)/.35,0,1)
cb=np.where((wh<.45+.35*chin)[:,None],lin('#ece2d3'),np.where((wh<.82)[:,None],lin('#d3b590'),lin('#b98f66')))*rng.uniform(.85,1.1,(n_,1))
strands('beard',r_[gone],bflow,bl[gone],lf[gone],rng.uniform(.0040,.0066,n_)[gone],cb[gone],HM,n=9,curlend=1)
# ---------- shirt
def torso(P):
    Q=mir(P);d=ell(P,(0,.18,-3.0),(1.30,.82,1.28));d=smin(d,cap(Q,(.35,.16,-1.98),(1.12,.18,-2.28),.30,.36),.25);return smin(d,ell(P,(0,.12,-3.9),(1.12,.72,1.1)),.3)
E1,W1=(2.0,-.05,-3.22),(1.76,-1.02,-2.95)
E2,W2=(-1.86,.05,-3.45),(-1.74,-.30,-4.4)
def sleeves(P):
    a=cap(P,(1.12,.16,-2.33),(1.72,.04,-2.93),.37,.40);b=cap(P,(-1.12,.16,-2.33),(-1.66,.09,-3.0),.37,.40)
    def cut(d,p0,n):n=A(*n);n=n/np.linalg.norm(n);return smax(d,(P-A(*p0))@n,.04)
    a=cut(a,(1.62,.05,-2.83),(.6,-.12,-.62));b=cut(b,(-1.57,.1,-2.90),(-.54,-.07,-.67));return np.minimum(a,b)
def shirt(P):
    d=smin(torso(P),sleeves(P),.16)
    vv=np.abs(P[...,0])*1.0-(P[...,2]+2.42)*.52;vv=np.maximum(vv,P[...,1]-.1)          # open placket
    hole=np.minimum(vv,cap(P,(0,.16,-1.2),(0,.16,-2.02),.59))
    return smax(d,-hole,.03)
v,t=grid(shirt,(-2.3,-.95,-4.6),(2.3,1.2,-1.55),min(H,.013))
x,y,z=v.T;navy,az,cy=lin('#141d52'),lin('#1f6fd0'),lin('#35b7e6');c=np.repeat(navy[None],len(v),0)
CL=mat('cloth',rough=.72,attr=True,bump=(60,.25),sheen=.25);obj('shirt',v,t,CL,c)
# chest skin seen through the open collar
v,t=grid(lambda P:smin(cap(P,(0,.16,-1.7),(0,.16,-2.3),.57),ell(P,(0,.18,-2.9),(.95,.62,1.03)),.2),(-.9,-1.0,-2.9),(.9,.95,-1.8),H*1.5);obj('chest',v,t,SK,np.repeat(tan[None],len(v),0))
# folded collar
def collar(sg):
    nu,nv=40,12;V=[]
    for i in range(nu):
        a=i/(nu-1);th=.16+a*(math.pi-.16)
        fr_=max(0,1-a*2.6)
        for j in range(nv):
            b_=j/(nv-1)
            ln=.40+.24*fr_**1.5
            if b_<.25:k=b_/.25;rad=.615+.02*k;zz=-1.74+.12*k
            else:k=(b_-.25)/.75;rad=.635+.61*ln*k+.05*math.sin(k*math.pi);zz=-1.62-.86*ln*k**1.25
            zz-=.20*fr_**1.6;t2=th+ (.10*fr_*max(0,(b_-.25)))
            V.append((sg*math.sin(t2)*rad,.16-math.cos(t2)*rad*(1.02),zz+.10*a))
    f=[(i*nv+j,i*nv+j+1,(i+1)*nv+j+1,(i+1)*nv+j) for i in range(nu-1) for j in range(nv-1)]
    o=obj('collar',V,f,mat('col','#141d52',.7,bump=(60,.2),sheen=.2));s=o.modifiers.new('t','SOLIDIFY');s.thickness=.045;s.offset=1;b=o.modifiers.new('s','SUBSURF');b.render_levels=2
    edge=[V[i*nv+nv-1] for i in range(nu)];front_=0
collar(1);collar(-1)
# white anchors printed on the shirt
for o_ in bpy.data.objects:
    if o_.name.split('.')[0] in ('shirt','collar','chest','armL'):o_.location.z+=.20
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();WH=mat('anchor','#f3f5fb',.7)
def hit(x,z):
    ok,l,n,i,o,_=sc.ray_cast(dg,Vector((x,-6,z)),Vector((0,1,0)));n=n if n.y<0 else -n;return (l+n*.003,o.name.split('.')[0]) if ok else (None,'')
def anchor(cx,cz,rot,s=1.):
    a=np.linspace(math.pi*1.08,math.pi*1.92,11);st=[[(0,.075),(0,.03),(0,-.02),(0,-.075)],[(-.036,.040),(0,.040),(.036,.040)],[(.020*math.cos(t),.095+.020*math.sin(t)) for t in np.linspace(0,2*math.pi,11)],[(.068*math.cos(t),-.012+.066*math.sin(t)) for t in a],[(-.082,-.044),(-.066,-.014),(-.044,-.040)],[(.082,-.044),(.066,-.014),(.044,-.040)]]
    c_,s_=math.cos(rot),math.sin(rot);out=[];names=set()
    for l in st:
        pts=[]
        for u,w in l:
            h,n=hit(cx+s*(u*c_-w*s_),cz+s*(u*s_+w*c_));names.add(n)
            if h is None:return
            pts.append(h)
        out.append(pts)
    if len(names)!=1 or not names<={'shirt','collar'}:return
    ys=[p.y for l in out for p in l]
    if max(ys)-min(ys)>.17:return
    for l in out:tube('anc',l,.0066,WH)
r3=np.random.default_rng(4)
for i in range(-6,7):
    for j in range(8):anchor(i*.36+(j%2)*.18+r3.uniform(-.03,.03),-1.46-j*.21+r3.uniform(-.02,.02),r3.uniform(-.45,.45),.86)
# ---------- backdrop, light, camera
BG=args.get('bg','#dcc7a2')
bm=mat('bg',BG,1,spec=0);obj('wall',[(-30,7,-20),(30,7,-20),(30,7,20),(-30,7,20)],[(0,1,2,3)],bm)
BACK='back' in args
def area(loc,to,size,pw,col=(1,1,1)):
    if BACK:
        if to[1]==7:return
        loc=(-loc[0],-loc[1],loc[2])
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=pw;l.color=col;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
area((-3.6,-5.5,4.2),(0,0,-.3),3.0,430,(1,.96,.91));area((5,-5,1.2),(0,0,-.5),4.5,170,(.93,.96,1))
area((3.8,2.6,3.4),(0,0,.3),1.8,330);area((-4,2.6,2.6),(0,0,.2),1.8,250);area((0,2,-1),(0,7,0),7,330)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.85,.9,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.42
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);bpy.context.collection.objects.link(co);sc.camera=co;cam.type='PERSP';cam.sensor_width=36
cx,cz,wd=(0,-.20,3.84) if VIEW=='portrait' else (.10,-1.12,5.7)
if 'cam' in args:cx,cz,wd=map(float,args['cam'].split(','))
D=13;cam.lens=36*D/wd;co.location=(cx,D if BACK else -D,cz+.25);co.rotation_euler=(Vector((cx,0,cz))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6
sc.render.resolution_x=sc.render.resolution_y=RES;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.25
if args.get('cut'):bpy.data.objects['wall'].hide_render=True;sc.render.film_transparent=True
sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
