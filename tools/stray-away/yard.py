# Stray Away: the yard behind the title, at dusk, at night and in the morning. (c) 2027 TrixOn Games. python3 yard.py OUTDIR [spp=]
import bpy,math,random,sys
from mathutils import Vector,noise
OUT=sys.argv[1];SPP=int(dict(a.split('=') for a in sys.argv[2:]).get('spp',48));random.seed(4)
hx=lambda s:tuple((int(s[i:i+2],16)/255)**2.2 for i in(1,3,5))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;M={}
def mat(n,c,r=.8,em=0):
    if n in M:return M[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*hx(c),1);b.inputs['Roughness'].default_value=r
    if em:b.inputs['Emission Color'].default_value=(*hx(c),1);b.inputs['Emission Strength'].default_value=em
    M[n]=m;return m
def add(o,m,bev=0,smooth=False):
    o.data.materials.append(m)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3
    if smooth or bev:o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    return o
def box(c,s,m,bev=.03,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=rot);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False);return add(o,m,bev)
def ball(c,r,m,sq=(1,1,1),lump=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=r,location=c);o=bpy.context.object;o.scale=sq
    if lump:
        for v in o.data.vertices:v.co*=1+lump*noise.noise(v.co*(2.2/r)+Vector(c))
    return add(o,m,0,True)
def cyl(c,r,h,m,r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=r,radius2=r if r2 is None else r2,depth=h,location=c);return add(bpy.context.object,m,0,True)
# ground: soft hills
bpy.ops.mesh.primitive_grid_add(x_subdivisions=160,y_subdivisions=80,size=1);g=bpy.context.object;g.scale=(60,34,1);bpy.ops.object.transform_apply();g.location=(0,13,0)
for v in g.data.vertices:
    y=v.co.y+13;v.co.z=max(0,(y-9)*.13)+.5*noise.noise(Vector((v.co.x*.11,y*.13,0)))*min(1,max(0,(y-4)/5))+.02*noise.noise(Vector((v.co.x*2,y*2,3)))
add(g,mat('grass','#6fa552'),0,True)
path=mat('path','#dcc3a0')
for i in range(9):ball((-4.4+.25*math.sin(i*.9),2.9+i*.62,.03+.0*i),.34,path,(1.2,.8,.12),.15)
# cottage with a lit porch
W,R,T=mat('wall','#f3e2cf'),mat('roof','#a5435a'),mat('trim','#fffaf0');X=-4.6;Y=10
box((X,Y,1.45),(4.4,3.2,2.9),W);
for i in range(9):box((X,Y-1.615,.35+i*.3),(4.42,.03,.02),mat('line','#dcc7b0'),0)
for s in(1,-1):box((X,Y+s*.98,3.55),(5.1,2.55,.16),R,.05,(s*-.62,0,0))
box((X+1.3,Y+.4,4.5),(.55,.55,1.3),mat('brick','#b4644f'))
box((X,Y-2.3,.16),(4.5,1.5,.3),mat('deck','#b98a5e'));box((X,Y-2.3,2.55),(4.9,1.75,.13),R,.04,(-.16,0,0))
for x in(-2.05,-.75,.75,2.05):box((X+x,Y-2.95,1.35),(.13,.13,2.2),T)
box((X-.05,Y-1.64,1.15),(.95,.08,1.75),mat('door','#3f7f86'));ball((X+.28,Y-1.72,1.1),.05,mat('knob','#f0c24a',.3))
GL=mat('glow','#ffcf70',.5,5)
for x in(-1.45,1.4):
    box((X+x,Y-1.63,1.5),(.92,.05,.95),GL,0);box((X+x,Y-1.67,1.5),(.06,.06,.98),T,0);box((X+x,Y-1.67,1.5),(.95,.06,.06),T,0)
    for q in(-.5,.5):box((X+x+q,Y-1.67,1.5),(.1,.08,1.1),T)
    for q in(-.48,.52):box((X+x,Y-1.67,1.5+q),(1.1,.09,.09),T)
ball((X+.72,Y-1.82,2.0),.13,mat('lamp','#ffe2a0',.4,16))
bulb=bpy.data.lights.new('p','POINT');bulb.color=(1,.66,.3);bulb.shadow_soft_size=.25;o=bpy.data.objects.new('p',bulb);o.location=(X+.7,Y-2.3,1.95);bpy.context.collection.objects.link(o)
for x in(-1.9,1.9):
    cyl((X+x,Y-3.25,.2),.2,.4,mat('pot','#c8694a'),.26)
    for k in range(7):ball((X+x+random.uniform(-.2,.2),Y-3.25+random.uniform(-.2,.2),.52+random.uniform(0,.2)),.11,mat('fl%d'%(k%3),('#f28bad','#ffd95e','#fff3f6')[k%3]))
# trees and bushes
G=[mat('leaf%d'%i,c) for i,c in enumerate(('#4f8f4a','#5fa052','#3f7f4a','#78b25c'))]
def tree(x,y,s,z=0):
    cyl((x,y,z+.8*s),.17*s,1.7*s,mat('bark','#7d5a40'),.11*s)
    for k in range(7):ball((x+random.uniform(-.65,.65)*s,y+random.uniform(-.4,.4)*s,z+(1.9+random.uniform(-.2,.95))*s),random.uniform(.55,.8)*s,G[k%4],(1,1,.92),.35)
for x,y,s,z in((5.4,9.5,1.5,.1),(8.6,11,1.25,.3),(-10.2,10.5,1.5,.2),(1.3,13.5,1.1,.7),(12.4,12,1.6,.5),(-14,13,1.5,.6),(3.1,15.5,1.0,1.0),(16,14,1.5,.8)):tree(x,y,s,z)
for i in range(16):
    x=-15+i*2.1+random.uniform(-.5,.5)
    if abs(x-X)>2.9:ball((x,8.3+random.uniform(-.5,.8),.32),random.uniform(.38,.6),G[i%4],(1.15,1,.8),.35)
# picket fence, with a flat rail on top for a cat
for i in range(112):
    x=-20+i*.36;box((x,3.3,.50),(.22,.05,.92),T,.015)
box((0,3.3,.98),(41,.15,.07),T,.02);box((0,3.34,.35),(41,.05,.1),T,.01)
for i in range(90):
    x=random.uniform(-15,15);y=3.0-random.uniform(0,.9);c=random.choice(('#f28bad','#ffd95e','#fff3f6','#b79be0','#f0735f'));h=random.uniform(.18,.42);cyl((x,y,h/2),.012,h,G[1]);ball((x,y,h),random.uniform(.05,.085),mat('f'+c,c),(1,1,.7))
for i in range(60):
    x=random.uniform(-15,15);y=2.8-random.uniform(0,1);ball((x,y,.05),random.uniform(.12,.24),G[i%4],(1,1,.8),.4)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);bpy.context.collection.objects.link(co);sc.camera=co;cam.lens=34;co.location=(0,-6.6,2.35);co.rotation_euler=(Vector((0,10,1.75))-co.location).to_track_quat('-Z','Y').to_euler();cam.shift_y=.02
sun=bpy.data.lights.new('s','SUN');so=bpy.data.objects.new('s',sun);bpy.context.collection.objects.link(so);w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background']
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.render.resolution_x=1600;sc.render.resolution_y=760;sc.render.film_transparent=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Punchy'
for n,sc_,se,sd,wc,ws,ge,be,ex in(('patch','#ffb088',2.3,(.9,.35,.0),'#e7a9b8',.62,7,140,.45),('moon','#9fb4ff',1.0,(.5,-.5,0),'#3a4593',.38,10,260,.5),('bed','#fff0cf',3.4,(.7,.6,0),'#bfe0ff',.85,1.2,10,.25)):
    sun.color=hx(sc_);sun.energy=se;sun.angle=.08;so.rotation_euler=sd;bg.inputs[0].default_value=(*hx(wc),1);bg.inputs[1].default_value=ws;bulb.energy=be;M['glow'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=ge;sc.view_settings.exposure=ex
    sc.render.filepath=f'{OUT}/{n}.png';bpy.ops.render.render(write_still=True)
