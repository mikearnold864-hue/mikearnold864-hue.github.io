# Stray Away: Max and Mittens running and playing on the front page, seen from the side. Heads come from max.py and family.py, so they match the quilt pictures. (c) 2027 TrixOn Games.
# python3 play.py OUTDIR who=max|mittens [do=run,play] [res=340] [frames=0,1,..]
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));args=dict(a.split('=') for a in sys.argv[2:] if '=' in a);ME=args['who'];DOG=ME=='max'
sys.argv=sys.argv[:2]+['who=mittens','res='+args.get('res','340'),'spp='+args.get('spp','28')]
FS=open(HERE+'/family.py').read();_a=dict(args);exec(FS[:FS.index("    exec(CS)\n")].replace('os.path.dirname(os.path.abspath(__file__))','HERE'));args=_a
CS0=open(HERE+'/cats.py').read();cut=lambda a,b:CS0[CS0.index(a):CS0.index(b)]
exec(cut('import bpy','def head(P)'));args=_a;exec(cut('def grid','V,T=grid'));exec(cut('def sph','iris=mat'));exec(cut('def tube','for s in(1,-1):\n    q='))
S=lambda e0,e1,v:(lambda t:t*t*(3-2*t))(np.clip((v-e0)/(e1-e0),0,1))
if DOG:
    M=open(HERE+'/max.py').read();exec(M[M.index('def locks'):M.index('def body')]);hd=lambda P:smin(head(P),ears(P),.06)
else:
    exec(cut('def head','def body'));hd=head;locks=lambda P,a:0
def mix(b,c,w):return b+(c-b)*np.clip(w,0,1)[:,None]
fur=mat('fur','#fff',.85,sheen=.35,bump=(34,.7 if DOG else .55),vc=True)
HS=.80                                                         # how big the head is next to the running body
def rot(yaw,nod):
    a,b=math.cos(yaw),math.sin(yaw);c,d=math.cos(nod),math.sin(nod);return np.array([[a,-b,0],[b,a,0],[0,0,1]])@np.array([[c,0,d],[0,1,0],[-d,0,c]])
# ---- poses: where the hips, chest, head, feet and tail are. Feet: front near, front far, hind near, hind far. The ground is z=-.95
def run(ph):
    a=2*math.pi*ph;up=.10*(1+math.cos(a))+.03;p=.09*math.sin(a);ft=[]
    for o,side in((0,-1),(.55,1)):
        t=a+o*.9;ft.append((.50+.58*math.cos(t),.17*side,-.84+up*.6+.26*max(0,math.sin(t))))
    for o,side in((0,-1),(.55,1)):
        t=a+o*.9;ft.append((-.58-.56*math.cos(t),.17*side,-.84+up*.6+.24*max(0,-math.sin(t))))
    return dict(hip=(-.52,-.16+up+p),chest=(.36,-.10+up-p),head=(.80,.50+up-p*.8),yaw=.80,nod=.10*math.sin(a),feet=ft,tail=.25*math.sin(a),lift=.1)
def play(ph):
    a=2*math.pi*ph
    if DOG:                                                    # a play bow: front down, tail up and wagging
        b=.05*abs(math.sin(a));return dict(hip=(-.56,.10+b),chest=(.26,-.44+b*.5),head=(.66,-.02+b*1.6),yaw=.72,nod=.10*math.sin(a),feet=[(.74,-.19,-.84),(.84,.17,-.84),(-.52,-.19,-.84),(-.66,.17,-.84)],tail=.42*math.sin(2*a),lift=.55)
    s=math.sin(a);r=max(0,s);l=max(0,-s)                       # up on her haunches, batting with one mitten, then the other
    return dict(hip=(-.34,-.48),chest=(.10,.02+.03*abs(s)),head=(.34,.66+.03*abs(s)),yaw=.80,nod=.10*s,feet=[(.58+.34*r,-.22,-.10+.46*r),(.56+.34*l,.16,-.10+.46*l),(.06,-.24,-.84),(-.02,.22,-.84)],tail=.3*math.cos(a),lift=.1)
def parts(p):
    hx_,hz=p['hip'];cx,cz=p['chest'];H,C=(hx_,0,hz),(cx,0,cz)
    T=curve([(hx_-.28,0,hz+.12),(hx_-.62,p['tail']*.3,hz+.24+p['lift']*.5),(hx_-.80,p['tail']*.7,hz+.58+p['lift']*.4),(hx_-.66,p['tail'],hz+.92+p['lift']*.2)]);tr=np.linspace(.16,.17,len(T)) if DOG else np.linspace(.125,.09,len(T))
    R=rot(p['yaw'],p['nod']);hc=np.array([p['head'][0]+.04,-.08,p['head'][1]+.05])
    toH=lambda P:((P-hc)@R/HS).astype(F)
    def torso(P):
        d=cap(P,H,C,.37,.36);d=smin(d,ell(P,((hx_+cx)/2,0,(hz+cz)/2-.05),(.50,.35,.36)),.12);return smin(d,cap(P,C,(hc[0]-.10,0,hc[2]-.22),.27,.25),.14)+locks(P,.016)
    def legs(P):
        d=None
        for i,(x,y,z) in enumerate(p['feet']):
            fr=i<2;o=(cx+.08,y*.9,cz-.10) if fr else (hx_-.02,y*1.05,hz-.10);k=((o[0]+x)/2+(.05 if fr else .13),y,(o[2]+z)/2+(.02 if fr else .04))
            e=chain(P,[o,k,(x,y,z)],[.21 if fr else .25,.145,.12]);e=smin(e,ell(P,(x+.07,y,z-.01),(.175,.135,.105)),.05);d=e if d is None else np.minimum(d,e)
        return d
    return torso,legs,(lambda P:chain(P,T,tr)+locks(P,.018)),(lambda P:hd(toH(P))*HS),toH,R,hc,T
def paint(V,fn,p):
    torso,legs,tail,hf,toH,R,hc,T=fn;D=np.stack([hf(V),torso(V),tail(V),legs(V)],-1);w=np.argmin(D,-1);U=toH(V);n=len(V);f=lambda s:np.repeat(hx(s)[None],n,0);g=dict(globals());g.update(V=U,f=f)
    X,Y,Z=V.T;wb=.03*np.sin(9*X+4*Z)+.03*np.sin(7*Z-6*Y+1.3);ti=np.argmin(((V[:,None]-T[None].astype(F))**2).sum(-1),1)/len(T);hx_,hz=p['hip'];cx,cz=p['chest']
    foot=np.min(np.stack([np.linalg.norm((V-np.array([x+.03,y,z]))*[1,1,1.0],axis=1) for x,y,z in p['feet']],-1),-1)
    if DOG:
        g['part']=np.where(w==0,np.where(ears(U)<np.minimum(np.minimum(skull(U),muzzle(U)),jaw(U)),3,0),9)
        src=M[M.index('x,y,z=V.T;ax_'):M.index('att.data')];exec(src,g);hc_=g['c']
        c=f('#232027');c=mix(c,f('#cf8a48'),(w==3)*(1-S(.26,.36,foot+wb)));c=mix(c,f('#e2a869'),(w==3)*(1-S(.12,.20,foot+wb)))
        c=mix(c,f('#e3b07a'),(w==1)*(1-S(.14,.22,np.sqrt((X-cx-.24)**2+(Z-cz-.02)**2)+wb)))
    else:
        g['part']=np.where(w==0,0,9);g['ti']=np.zeros(n);src=CS[CS.index(MAPPED)+len(MAPPED):CS.index('EYC=[')]
        src=src.replace('ax_=np.abs(x);ti=np.argmin(((V[:,None]-TL[None])**2).sum(-1),1)/len(TL)','ax_=np.abs(x)');g.update(zip('xyz',U.T));exec(src,g);hc_=g['coat'](10)
        st=(np.abs((X*3.0+.12*np.sin(5*Z))%1-.5)<.12)*(Z>hz-.12);W_=f('#fffaf2');c=f('#737d90');c=mix(c,f('#626b7e'),(w==1)*st*.8)
        c=mix(c,W_,(w==3)*(1-S(.17,.21,foot+wb*.4)));c=mix(c,W_,(w==2)*S(.80,.86,ti));c=mix(c,W_,(w==1)*(1-S(.16,.24,np.sqrt((X-cx-.28)**2+(Z-cz+.02)**2)+wb)))
    c=np.where((w==0)[:,None],hc_,c)
    blend=np.clip(.5+.5*(D[:,0]-D[:,1])/.03,0,1)*(w<=1);return c
# ---- a ball of yarn, to chase
if 'yarn' in args.get('do',''):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;rng=np.random.default_rng(5);N_=rng.normal(size=(26,3));N_/=np.linalg.norm(N_,axis=1)[:,None]
    def wool(P):
        r=np.linalg.norm(P,axis=-1);u=P/np.maximum(r,1e-4)[...,None];b=np.zeros(r.shape);own=np.zeros(r.shape)
        for i,m in enumerate(N_):
            q=np.arcsin(np.clip(u@m,-1,1));w=(np.abs(q)<.30);h=np.sqrt(np.maximum(0,np.cos(q*math.pi/.10+1.5)*.5+.5))*.055+.020*(i%7)/7;h=np.where(w,h+.03*(1-(q/.30)**2),0);own=np.where(h>b,i,own);b=np.maximum(b,h)
        return r-(.90+b),own
    V,t=grid(lambda P:wool(P)[0],(-1.1,)*3,(1.1,)*3,.017);o=obj('yarn',V,t[:,::-1],mat('wool','#fff',.8,sheen=.5,bump=(60,.5),vc=True));own=wool(V)[1];c=np.array([hx(x) for x in('#f0407a','#f4568b','#e83570')])[own.astype(int)%3]
    o.data.color_attributes.new('c','FLOAT_COLOR','POINT').data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).astype(F).ravel())
# ---- the face, made once in head space and hung on an empty that follows the head
YARN='yarn' in args.get('do','')
if not YARN:bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;fur=mat('fur','#fff',.85,sheen=.35,bump=(34,.7 if DOG else .55),vc=True)
if YARN:hp=[]
elif DOG:exec(M[M.index("iris=mat('iris'"):M.index('# his collar')])
else:exec(CS[CS.index("iris=mat('iris'"):CS.index("tg=collar(")]);iris.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*hx('#7cc65a'),1)
for o in hp:o.hide_render=True
face=[o for o in bpy.data.objects if o.type=='MESH'];E_=bpy.data.objects.new('head',None);bpy.context.collection.objects.link(E_)
if not YARN:
    for o in face:o.parent=E_
exec(cut('def area','area((-3,-4.5'))
area((-2,-4.5,4.5),(0,0,0),2.6,330,(1,.95,.88));area((4,-3.6,1),(0,0,0),3.5,130,(.92,.95,1));area((1,3,3.5),(0,0,.2),2,380,(1,.86,.76))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.9,.93,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);bpy.context.collection.objects.link(co);sc.camera=co;cam.type='ORTHO';cam.ortho_scale=3.72;co.location=(0,-9,1.1);co.rotation_euler=(Vector((.0,0,.42))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.render.resolution_x=RES;sc.render.resolution_y=int(RES*.88);sc.render.film_transparent=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Punchy';sc.view_settings.exposure=.4
band=mat('band','#d3121f' if DOG else '#8a3fb0',.45,coat=.2);tg=mat('tag','#dfe5ee' if DOG else '#ffd35a',.25,coat=.5)
from mathutils import Matrix
if YARN:cam.ortho_scale=2.1;co.location=(0,-9,0);co.rotation_euler=(math.pi/2,0,0);sc.render.resolution_x=sc.render.resolution_y=RES;sc.render.filepath=f'{OUT}/yarn.png';bpy.ops.render.render(write_still=True);sys.exit()
for act in args.get('do','run,play').split(','):
    for k in ([int(i) for i in args['frames'].split(',')] if 'frames' in args else range(8)):
        for n in('beast','band','tag_'):
            if n in bpy.data.objects:bpy.data.objects.remove(bpy.data.objects[n])
        p=(run if act=='run' else play)(k/8);fn=parts(p);torso,legs,tail,hf,toH,R,hc,T=fn
        def beast(P):
            P=P.astype(F);return smin(smin(smin(torso(P),legs(P),.09),tail(P),.06),hf(P),.05)
        V,t=grid(beast,(-1.72,-1.0,-1.08),(1.95,.95,1.95),.0215);V=V.astype(F);o=obj('beast',V,t[:,::-1],fur)
        c=paint(V,fn,p);a=o.data.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).astype(F).ravel())
        n0=np.array([p['chest'][0],0,p['chest'][1]]);n1=np.array([hc[0]-.10,0,hc[2]-.22]);ax=(n1-n0)/np.linalg.norm(n1-n0);mid=n0+(n1-n0)*.62
        v,t=grid(lambda P:np.maximum(np.abs(torso(P.astype(F))-.02)-.025,np.maximum(np.abs((P-mid)@ax)-.05,np.linalg.norm(P-mid,axis=-1)-.40)),(mid[0]-.55,-.55,mid[2]-.55),(mid[0]+.55,.55,mid[2]+.55),.018);obj('band',v,t[:,::-1],band)
        M4=Matrix([[*(R[i]*HS),hc[i]] for i in range(3)]+[[0,0,0,1]]);E_.matrix_world=M4
        sc.render.filepath=f'{OUT}/{ME}-{act}{k}.png';bpy.ops.render.render(write_still=True)
