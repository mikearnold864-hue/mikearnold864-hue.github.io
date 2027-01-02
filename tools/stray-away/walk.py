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

# the cat that strolls along the fence: 8 steps, seen from the side, walking right
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
fur=mat('fur','#fff',.85,sheen=.35,bump=(30,.5),vc=True);dark=mat('pup','#0c0a0d',.1,coat=1);iris=mat('iris','#e8c531',.12,coat=1);nose=mat('nose','#e88590',.4)
def cat(P,ph):
    b=.035*math.sin(4*math.pi*ph);d=cap(P,(-.62,0,.02+b),(.50,0,.06+b),.36,.34);d=smin(d,ell(P,(-.02,0,-.06+b),(.60,.33,.33)),.12)
    hz=.52+b*.7;d=smin(d,cap(P,(.55,0,.15+b),(.86,0,.42+b*.7),.24,.24),.15);d=smin(d,ell(P,(.98,0,hz),(.40,.42,.36)),.10);d=smin(d,ell(P,(1.28,0,hz-.10),(.15,.17,.11)),.09)
    for s in(1,-1):d=smin(d,cap(P,(.88,.22*s,hz+.26),(.85,.28*s,hz+.52),.13,.03),.05)
    for x,s,o in((.50,1,0),(.50,-1,.5),(-.66,1,.25),(-.66,-1,.75)):
        t=2*math.pi*(ph+o);f=.30*math.sin(t);l=.16*max(0,math.cos(t));k=(x+f*.45+(.06 if x>0 else -.10),.17*s,-.44+l*.4);e=(x+f,.17*s,-.86+l)
        d=smin(d,chain(P,[(x,.15*s,-.08+b),k,e],[.20,.125,.105]),.08);d=smin(d,ell(P,(e[0]+.06,.17*s,e[2]-.02),(.15,.11,.085)),.05)
    w=.10*math.sin(2*math.pi*ph);T=curve([(-.90,0,.14+b),(-1.22,w*.4,.24),(-1.42,w,.58),(-1.36,w*1.3,.95),(-1.16,w*1.2,1.12)]);return smin(d,chain(P,T,np.linspace(.125,.085,len(T))),.06)
def area(loc,to,size,pw,col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=pw;l.color=col;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
area((-2,-4.5,4.5),(0,0,0),2.6,330,(1,.93,.85));area((4,-3,1),(0,0,0),3,110,(.9,.94,1));area((1,3,3.5),(0,0,.2),2,380,(1,.8,.7))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=.6
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);bpy.context.collection.objects.link(co);sc.camera=co;cam.type='ORTHO';cam.ortho_scale=3.3;co.location=(0,-9,.5);co.rotation_euler=(Vector((0,0,.14))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=True;sc.render.resolution_x=240;sc.render.resolution_y=180;sc.render.film_transparent=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Punchy';sc.view_settings.exposure=.35
v0,t0=grid(lambda P:ell(P,(0,0,0),(1,1,1)),(-1.1,)*3,(1.1,)*3,.1)
for k in range(8):
    for o in list(bpy.data.objects):
        if o.type=='MESH':bpy.data.objects.remove(o)
    ph=k/8;V,T=grid(lambda P:cat(P,ph),(-1.65,-.55,-1.05),(1.55,.55,1.35),.028);o=obj('w',V,T[:,::-1],fur);x,y,z=V.T
    c=np.repeat(hx('#8b94a3')[None],len(V),0);st=(np.abs((x*3.1+.12*np.sin(5*z))%1-.5)<.13)*(z>-.12)*(x<.75);c[st>0]=hx('#5b6473');c[(z<-.78)|((x>1.1)&(z<.47))|((z<-.18)&(z>-.4)&(np.abs(x)<.5))]=hx('#f2f2ef')
    a=o.data.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).astype(F).ravel())
    h=.52+.025*math.sin(4*math.pi*ph);obj('e',v0*A(.075,.05,.085)+A(1.18,-.30,h+.06),t0[:,::-1],iris);obj('p',v0*A(.045,.04,.07)+A(1.205,-.335,h+.06),t0[:,::-1],dark);obj('n',v0*A(.045,.05,.035)+A(1.43,0,h-.06),t0[:,::-1],nose)
    sc.render.filepath=f'{OUT}/w{k}.png';bpy.ops.render.render(write_still=True)
