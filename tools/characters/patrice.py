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
EY=A(.385,-.772,.17);ER=.205
# ---------- face
def base(P):
    Q=mir(P)
    d=ell(P,(0,.12,.44),(.96,1.05,.98))
    d=smin(d,ell(P,(0,-.12,-.32),(.745,.85,.93)),.30)
    d=smin(d,ell(Q,(.29,-.20,-.80),(.20,.40,.22)),.34)     # square jaw
    d=smin(d,ell(P,(0,-.64,-1.10),(.18,.20,.17)),.32)      # chin
    d=smin(d,ell(Q,(.43,-.72,-.22),(.22,.13,.17)),.30)     # high cheekbones
    d=smin(d,ell(Q,(.38,-.82,.40),(.27,.09,.06)),.18)      # low brow
    return d
def front(x,z,f=base):
    x=np.atleast_1d(np.asarray(x,F));z=np.atleast_1d(np.asarray(z,F));p=np.stack([x,np.full_like(x,-2.2),z],-1).astype(F)
    for _ in range(70):p[:,1]+=np.clip(f(p),-.05,.2)*.8
    return p
MW,MZ=.385,-.575
def mouth2(x,z):   # crescent smile; <0 inside
    u=np.clip(np.abs(x)/MW,0,1.6);top=MZ+.115*u**2.2;bot=MZ-.135+.245*u**2.0
    return np.maximum(np.maximum(z-top,bot-z)*.9,np.abs(x)-MW)
mu=np.linspace(-1,1,25);mt=np.stack([mu*MW,MZ+.115*np.abs(mu)**2.2],-1);mb=np.stack([mu*MW,MZ-.135+.245*np.abs(mu)**2],-1)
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
    d=smin(d,cap(P,(0,-.93,.34),(0,-1.12,-.17),.050,.072),.13)
    d=smin(d,ell(P,(0,-1.15,-.195),(.094,.105,.085)),.07)
    d=smin(d,ell(Q,(.090,-1.02,-.210),(.066,.09,.060)),.05)
    d=smax(d,-ell(Q,(.058,-1.10,-.295),(.034,.05,.03)),.03)
    # lids
    lid=np.linalg.norm(Q-EY,axis=-1)-(ER+.026)
    d=smin(d,lid,.11)
    u=(Q[...,0]-EY[0])/.185;zz=Q[...,2]-EY[2]-.02*u
    op=np.maximum(zz-.082*(1-u*u),-.056*(1-u*u)-zz);op=np.where(np.abs(u)>1,.1,op);op=np.maximum(op,Q[...,1]+.72)
    d=smax(d,-op,.018)
    d=smax(d,-(poly(Q,BAG,.0)+.2),.05)
    # smile lines
    d=smin(d,ell(Q,(.44,-.80,-.27),(.17,.06,.12)),.20)
    d=smax(d,-(poly(Q,FOLD,[-.045,-.034,-.030,-.036,-.05])),.075)
    d=smax(d,-(poly(Q,CR,[-.2,-.2,-.2])),.06)
    
    
    
    # lips and mouth
    d=smin(d,poly(P,LT,[.018+.036*(1-abs(m)**2) for m in mu]),.04)
    d=smin(d,poly(P,LB,[.018+.058*(1-abs(m)**2) for m in mu]),.045)
    m=np.maximum(mouth2(P[...,0],P[...,2]),np.maximum(P[...,1]+.35,-1.6-P[...,1]))
    d=smax(d,-m,.022)
    # ears
    e=ell(Q,(.93,.12,.0),(.105,.20,.29));e=smax(e,-ell(Q,(1.04,.02,.03),(.075,.12,.19)),.05);d=smin(d,e,.05)
    # neck
    d=smin(d,cap(P,(0,.22,-.9),(0,.16,-2.9),.40,.46),.10)
    d=smin(d,cap(Q,(.30,.12,-1.05),(.10,.0,-1.95),.05),.10)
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
SK=mat('skin',rough=.52,attr=True,sss=.32,spec=.45)
tan,blush,lip,dark,scalp=map(lin,('#dea07d','#d9775f','#c9585a','#2a0b0b','#a3683a'))
# ---------- hairline by angle round the head (0 = front)
HA=[0,.18,.40,.62,.80,.93,1.02,1.14,1.24,1.40,1.62,1.80,2.0,3.2];HZ=[.86,.86,.84,.78,.62,.40,.20,.0,-.1,-.1,-.1,-.2,-.45,-.75]
def hairy(p,soft=0):
    a=np.arctan2(np.abs(p[:,0]),-(p[:,1]-.12));z=np.interp(a,HA,HZ);z=z+.05*np.sin(p[:,0]*3+.6)*(a<.7);return p[:,2]-z
v,t=grid(face,(-1.25,-1.45,-2.55),(1.25,1.35,1.55),H)
x,y,z=v.T;ax=np.abs(x);g=lambda q,s:np.exp(-(q/s)**2)
c=np.repeat(tan[None],len(v),0)
def mix(c,k,w):w=np.clip(w,0,1)[:,None];return c*(1-w)+k*w
c=mix(c,blush,.60*g(ax-.52,.24)*g(z+.24,.20)*(y<-.3)+.45*g(x,.17)*g(z+.21,.14)*(y<-.95)+.30*(ax>.96)*g(z,.35)+.22*g(z-.62,.22)*(y<-.5)+.25*g(z+1.15,.15)*g(x,.3))
c=mix(c,lin('#b5664f'),.15*np.exp(-np.abs(poly(mir(v),FOLD,0))/.035)+0*x)
m=mouth2(x,z);fy=np.interp(ax,[0,.45],[-.90,-.72])
dl=np.minimum(poly(v,LT,0),poly(v,LB,0))
c=mix(c,lip,.95*np.clip((.074-np.minimum(poly(v,LT,0),poly(v,LB,0)-.030*(1-np.clip(ax/MW,0,1)**2)))/.018,0,1))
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
for p_,h in((.868,'#f1ece6'),(.880,'#22455c'),(.900,'#4a86a6'),(.950,'#8fc0d2'),(.966,'#07090d')):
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
    u=np.linspace(-.98,.98,24);xx=u*.185;zz=.082*(1-u*u)+.02*u+.004;yy=-np.sqrt(np.maximum((ER+.026)**2-xx**2-zz**2,0))
    tube('lash',np.stack([s*(EY[0]+xx),EY[1]+yy,EY[2]+zz],-1)  ,.0185,LM,taper=.35+.65*(1-np.abs(u)**3))
# ---------- teeth
TM=mat('teeth','#f7f3ec',.16,sss=.1,coat=.4)
wid=[.084,.076,.072,.066,.056];xx=0
for i,w in enumerate(wid):
    for s in(1,-1):
        cx=s*(xx+w/2);h=.150-.008*i;zt=MZ+.115*(abs(cx)/MW)**2.2;yy=front([cx],[MZ-.03])[0,1]+.085+.05*(abs(cx)/MW)**2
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
# shoulder length waves, built in locks that fall away from the face
PX=-.20
def env(P):
    d=ell(P,(0,.16,.42),(1.04,1.14,1.06));return smin(d,ell(P,(0,.24,-.52),(1.30,.88,1.12)),.35)
def fallf(p):
    x,y,z=p.T;s=np.where(x>PX,1.,-1.);top=np.clip((z-.35)/.75,0,1);fr=np.clip((-y-.10)/.45,0,1)*np.clip((.95-np.abs(x))/.35,0,1)
    return np.stack([s*(1.15*top+1.9*fr),.10+.75*fr+.25*top,-.25-1.0*(1-top)],-1)
q=rng.normal(size=(30000,3)).astype(F);q/=np.linalg.norm(q,axis=1,keepdims=True);p=A(0,.12,.42)+q*1.6
for _ in range(40):p=p-(p-A(0,.12,.42))/np.linalg.norm(p-A(0,.12,.42),axis=1,keepdims=True)*(base(p)*.9)[:,None]
p=p[(hairy(p)>.05)&(p[:,2]>-.25)];NG=900
# spread the locks evenly
sel=[0];dm=np.linalg.norm(p-p[0],axis=1)
for _ in range(NG-1):i=int(dm.argmax());sel.append(i);dm=np.minimum(dm,np.linalg.norm(p-p[i],axis=1))
gr=p[sel];yy=np.linspace(-.92,.55,46);pr=[]
for sd_ in(-1,1):
    e_=np.stack([np.full(46,PX+sd_*.022)+rng.normal(0,.008,46),yy,np.full(46,1.9)],-1).astype(F)
    for _ in range(60):e_[:,2]-=np.clip(base(e_),-.05,.2)*.7
    pr.append(e_[hairy(e_)>.05])
gr=np.concatenate([gr]+pr);NG=len(gr);K=72;LN=np.clip(1.62+(gr[:,2]+.1)*.95,1.3,3.0)*rng.uniform(.88,1.08,NG);lay=rng.uniform(.0,1,NG)
C=np.empty((NG,K,3),F);c_=gr.copy();C[:,0]=c_;d=None
for k in range(1,K):
    s=k/(K-1);G_=grad(env,c_);w=fallf(c_);w=w-(w*G_).sum(-1,keepdims=True)*G_;w/=np.maximum(np.linalg.norm(w,axis=-1,keepdims=True),1e-6)
    d=w if d is None else d*.6+w*.4;c_=c_+d*(LN/(K-1))[:,None]
    tgt=-.15+.19*lay;e=env(c_);G_=grad(env,c_);c_=c_+G_*((tgt-e)*min(1,.22+s*1.1))[:,None]
    b_=base(c_);G2=grad(base,c_);c_=c_+G2*np.maximum(.045-b_,0)[:,None];C[:,k]=c_
M=40;n=K;N=NG*M;t_=np.linspace(0,1,K);az=np.arctan2(np.abs(gr[:,0]-PX),-(gr[:,1]-.12));ph=az*1.5-gr[:,2]*2.35*3.0+(gr[:,0]>PX)*1.7+rng.normal(0,.17,NG);fq=2.35+.15*np.sin(az*4)+rng.normal(0,.05,NG);am=.100+rng.normal(0,.010,NG)
tan_=np.gradient(C,axis=1);tan_/=np.maximum(np.linalg.norm(tan_,axis=-1,keepdims=True),1e-6);nor=grad(env,C.reshape(-1,3)).reshape(C.shape);bi=np.cross(tan_,nor)
ramp=np.clip((t_-.02)/.40,0,1)**.8;arg=2*math.pi*fq[:,None]*t_*(LN/2)[:,None]+ph[:,None]
C2=C+bi*(np.sin(arg)*am[:,None]*ramp)[...,None]+nor*(np.cos(arg)*am[:,None]*.6*ramp)[...,None]
ra=np.sqrt(rng.random((NG,M)));th_=rng.uniform(0,6.28,(NG,M));ra=np.where(rng.random((NG,M))<.04,ra*1.5,ra);wd=(.085*(1-.35*t_**2))
P=C2[:,None]+(bi[:,None]*(np.cos(th_)*ra)[...,None,None]*1.25+nor[:,None]*(np.sin(th_)*ra)[...,None,None]*.7)*wd[None,None,:,None]
P=P.reshape(N,K,3).astype(F);col=np.repeat(rng.uniform(.93,1.07,NG),M)[:,None];r_=rng.random(N)
cols=np.where((r_<.45)[:,None],lin('#c08850'),np.where((r_<.78)[:,None],lin('#d9a86c'),lin('#a56c3a')))*col*rng.uniform(.90,1.10,(N,1))
cu=bpy.data.hair_curves.new('hair');cu.add_curves([K]*N);cu.points.foreach_set('position',P.ravel())
R=(rng.uniform(.0028,.0045,N)[:,None]*np.clip(1.15-t_**5,.2,1)).astype(F);a=cu.attributes.get('radius') or cu.attributes.new('radius','FLOAT','POINT');a.data.foreach_set('value',R.ravel())
a=cu.attributes.new('Col','FLOAT_COLOR','CURVE');a.data.foreach_set('color',np.concatenate([cols,np.ones((N,1))],1).astype(F).ravel());cu.materials.append(HM);o=bpy.data.objects.new('hair',cu);bpy.context.collection.objects.link(o)
# brows: low, light brown, fairly straight
for s in(1,-1):
    n_=330;u=rng.random(n_);bx=.17+.47*u;bz=.385+.095*np.sin(np.clip(u*1.05,0,1)*2.5)-.045*u+rng.normal(0,1,n_)*.010*(1-.6*u)
    r_=front(s*bx,bz,face);cols=np.where((rng.random(n_)<.6)[:,None],lin('#7a4a28'),lin('#9c6a3e'))*rng.uniform(.8,1.15,(n_,1))
    strands('brow',r_,lambda p,s=s:np.stack([np.full(len(p),s*1.),np.zeros(len(p)),.45-1.1*(np.abs(p[:,0])-.17)/.47],-1).astype(F),rng.uniform(.09,.14,n_),rng.uniform(.008,.024,n_),np.full(n_,.0062),cols,HM,n=7,f=face,curlend=1)
# ---------- lashes, shoulders, dress, necklace, earrings
for s in(1,-1):
    for u in np.linspace(-.55,1.0,15):
        xx_=u*.185;zz_=.082*(1-u*u)+.02*u+.006;yy_=-math.sqrt(max((ER+.03)**2-xx_**2-zz_**2,0));b0=np.array([s*(EY[0]+xx_),EY[1]+yy_,EY[2]+zz_]);l_=.045+.040*max(0,u+.2)
        d1=np.array([s*(.15+.75*u),-.55,.75]);d1/=np.linalg.norm(d1);pt=[b0+d1*l_*t+np.array([s*.10*u,0,.35])*l_*t*t for t in np.linspace(0,1,6)];tube('lashes',pt,.0058,LM,taper=np.linspace(1,.15,6))
def tors(P):
    Q=mir(P);d=ell(P,(0,.18,-3.0),(1.02,.62,1.22));d=smin(d,cap(Q,(.25,.17,-1.98),(.92,.17,-2.16),.22,.26),.22);d=smin(d,cap(P,(0,.16,-1.4),(0,.16,-2.3),.41,.46),.16);d=smin(d,cap(Q,(.95,.17,-2.20),(1.25,.14,-3.6),.255,.21),.12);return smin(d,ell(Q,(.36,-.32,-2.95),(.36,.30,.34)),.22)
v,t=grid(tors,(-1.7,-.9,-3.7),(1.7,1.0,-1.75),H*1.2);x,y,z=v.T;obj('body',v,t,SK,mix(np.repeat(tan[None],len(v),0),blush,.15*g(x,.5)*g(z+2.35,.3)))
def dress(P):
    Q=mir(P);d=tors(P)-.028
    nk=np.maximum(Q[...,0]*.90-(P[...,2]+2.78)*.55,P[...,1]-.15);nk2=np.maximum(Q[...,0]-(.52+.0*P[...,2]),np.maximum(-P[...,1]+.0,-2.42-P[...,2]))
    arm=(Q[...,0]-.70)+np.clip(P[...,2]+2.75,-1,0)*.35
    return smax(smax(smax(d,-nk,.03),-nk2,.03),arm,.03)
v,t=grid(dress,(-1.2,-1.0,-3.7),(1.2,1.0,-1.7),.0125);x,y,z=v.T
tx=np.mod(x+.0,.17)-.085;tz=np.mod(z,.17)-.085;r1=np.hypot(tx,tz);an=np.arctan2(tz,tx);cx_=np.floor(x/.17)+np.floor(z/.17)
soft=lambda d,w=.008:np.clip(d/w+.5,0,1)
c=np.repeat(lin('#fbfaf6')[None],len(v),0);pet=.058*np.abs(np.cos(2*an))**.6+.012;c=mix(c,lin('#3f6fd0'),soft(pet-r1)*soft(r1-.022))
tx2=np.mod(x+.085,.17)-.085;tz2=np.mod(z+.085,.17)-.085;c=mix(c,lin('#7fb0ea'),soft(.030-np.abs(tx2)-np.abs(tz2)));c=mix(c,lin('#f0568f'),soft(.020-r1)*(np.mod(cx_,2)==0))
obj('dress',v,t,mat('cloth',rough=.75,attr=True,bump=(60,.15),sheen=.2),c)
for o_ in bpy.data.objects:
    if o_.name.split('.')[0] in ('body','dress'):o_.location.z+=.20
bpy.context.view_layer.update()
for nm in('hair','brow'):
    for o in bpy.data.objects:
        if o.name.startswith(nm):o.hide_viewport=True
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
def hit(x,z):
    ok,l,n,i,o,_=sc.ray_cast(dg,Vector((x,-6,z)),Vector((0,1,0)));n=n if n.y<0 else -n;return l+n*.022 if ok else Vector((x,-.4,z))
TQ=mat('turq','#2fb8a8',.25,coat=.6);SV=mat('silver','#d9d4cc',.22);SV.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
sm=lambda L:[sum((L[min(max(i+k,0),len(L)-1)] for k in(-2,-1,0,1,2)),Vector())/5 for i in range(len(L))]
for s in(1,-1):
    zz=np.linspace(-1.50,-2.10,40);xx=s*.40*np.clip((zz+2.13)/.63,0,1)**.60;L=sm([hit(a_,b_) for a_,b_ in zip(xx,zz)]);tube('chain',L,.0085,SV)
    for k,(i,r) in enumerate(((12,.026),(20,.030),(27,.036),(31,.044),(35,.050))):
        dv=(L[i+1]-L[i-1]).normalized();o=uv('bead',L[i],r,TQ,seg=24);o.scale=(.8,.8,1.45);o.rotation_euler=dv.to_track_quat('Z','Y').to_euler()
    bpy.ops.mesh.primitive_torus_add(major_radius=.115,minor_radius=.0115,major_segments=48,minor_segments=12,location=(s*.86,-.22,-.44),rotation=(math.radians(90),0,s*.5));bpy.context.object.data.materials.append(SV)
# little turquoise elephant
ec=hit(0,-2.215);sd=lambda P:smin(smin(smin(ell(P,(0,0,0),(.12,.05,.085)),ell(P,(-.12,-.01,.035),(.068,.05,.062)),.03),poly(P,[(-.17,-.01,.03),(-.205,-.01,-.03),(-.195,-.01,-.08),(-.225,-.01,-.095)],[.03,.022,.017,.012]),.02),np.minimum(cap(P,(-.06,0,-.04),(-.06,0,-.115),.03),cap(P,(.07,0,-.04),(.07,0,-.115),.03)),.02)
sd2=lambda P:np.minimum(sd(P),ell(P,(-.085,-.055,.03),(.045,.018,.055)));v,t=grid(sd2,(-.27,-.12,-.17),(.17,.1,.13),.0065);obj('eleph',v+np.array(ec)+A(.02,-.04,0),t,TQ)
for o in bpy.data.objects:o.hide_viewport=False
# ---------- backdrop, light, camera
BG=args.get('bg','#bdb2d6')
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
cx,cz,wd=(0,-.31,4.10) if VIEW=='portrait' else (.10,-1.12,5.7)
if 'cam' in args:cx,cz,wd=map(float,args['cam'].split(','))
D=13;cam.lens=36*D/wd;co.location=(cx,D if BACK else -D,cz+.25);co.rotation_euler=(Vector((cx,0,cz))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6
sc.render.resolution_x=sc.render.resolution_y=RES;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.25
if args.get('cut'):bpy.data.objects['wall'].hide_render=True;sc.render.film_transparent=True
sc.render.filepath=OUT;bpy.ops.render.render(write_still=True)
