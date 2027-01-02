# The plain Heart in Play as, for every TrixOn game. (c) 2026 TrixOn Games. python3 heart.py OUT.png
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));O=sys.argv[1];sys.argv=[sys.argv[0],'/tmp','res=640']
C=open(HERE+'/../stray-away/cats.py').read();cut=lambda a,b:C[C.index(a):C.index(b)]
exec(cut('import bpy','TL=curve'));exec(cut('def grid','V,T=grid'))
def heart(P):
    x,y,z=P[...,0]/.98,P[...,1]/.72,(P[...,2]+.05)/.90;a=x*x+2.25*y*y+z*z-1;return a*a*a-x*x*z*z*z-.1125*y*y*z*z*z
V,T=grid(heart,(-1.3,-.8,-1.3),(1.3,.8,1.4),.02);m=mat('h','#e8001f',.16,coat=1);b=m.node_tree.nodes['Principled BSDF'].inputs;b['Subsurface Weight'].default_value=.12;b['Subsurface Radius'].default_value=(.5,.08,.06);o=obj('heart',V,T,m);q=o.modifiers.new('s','SMOOTH');q.factor=.5;q.iterations=30
exec(C[C.index('def area'):C.index('for k in ([')]);cam.lens=36*D/3.05;ct=Vector((0,0,.03));co.location=(0,-D*math.cos(.10),D*math.sin(.10));co.rotation_euler=(ct-co.location).to_track_quat('-Z','Y').to_euler()
sc.view_settings.look='AgX - High Contrast';sc.view_settings.exposure=.2;sc.render.filepath=O;bpy.ops.render.render(write_still=True)
