"""Pip, the red panda courier: one skinned mesh, a 23-bone rig, seven actions. Faces +Y."""
import bpy, math
from mathutils import Matrix, Vector, Euler, Quaternion
from kit import *

SKIN={'fur':'#d9502a','furDark':'#3a1a1c','cream':'#fff0d8','jacket':'#ffb81f','accent':'#10a7a0','bag':'#12868c','bagTrim':'#fff3dc','shoe':'#f23f5d','ink':'#160f18','white':'#ffffff'}
BONES={ # name:(parent,head,tail)
 'hips':(None,(0,0,.46),(0,0,.58)),
 'spine':('hips',(0,0,.58),(0,0,.90)),
 'head':('spine',(0,0,.90),(0,0,1.42)),
 'earL':('head',(-.20,0,1.36),(-.29,0,1.58)),'earR':('head',(.20,0,1.36),(.29,0,1.58)),
 'armL':('spine',(-.19,0,.83),(-.29,0,.65)),'foreL':('armL',(-.29,0,.65),(-.33,.02,.44)),
 'armR':('spine',(.19,0,.83),(.29,0,.65)),'foreR':('armR',(.29,0,.65),(.33,.02,.44)),
 'legL':('hips',(-.105,0,.46),(-.115,.01,.27)),'shinL':('legL',(-.115,.01,.27),(-.115,0,.09)),'footL':('shinL',(-.115,0,.09),(-.115,.16,.04)),
 'legR':('hips',(.105,0,.46),(.115,.01,.27)),'shinR':('legR',(.115,.01,.27),(.115,0,.09)),'footR':('shinR',(.115,0,.09),(.115,.16,.04)),
 'tail1':('hips',(0,-.12,.45),(0,-.34,.40)),'tail2':('tail1',(0,-.34,.40),(0,-.57,.46)),'tail3':('tail2',(0,-.57,.46),(0,-.74,.64)),'tail4':('tail3',(0,-.74,.64),(0,-.80,.90)),
 'scarf1':('spine',(.10,-.17,.93),(.14,-.36,.95)),'scarf2':('scarf1',(.14,-.36,.95),(.17,-.58,.92)),
}
def chain(*names):
    """smooth weights along a chain of bones"""
    segs=[(n,Vector(BONES[n][1]),Vector(BONES[n][2])) for n in names]
    def f(p):
        best=None
        for i,(n,a,b) in enumerate(segs):
            d=b-a; t=(p-a).dot(d)/d.length_squared; q=a+d*max(0,min(1,t)); e=(p-q).length
            if best is None or e<best[0]-1e-6: best=(e,i,t)
        _,i,t=best; w={segs[i][0]:1.}
        if t>.72 and i+1<len(segs): k=min(1,(t-.72)/.56); w={segs[i][0]:1-k,segs[i+1][0]:k}
        elif t<.28 and i>0: k=min(1,(.28-t)/.56); w={segs[i][0]:1-k,segs[i-1][0]:k}
        return w
    return f

def build(coll):
    for n,c in SKIN.items(): material(n,c,rough={'ink':.15,'shoe':.45,'bag':.5}.get(n,.75))
    b=Build('Pip',mat='fur'); C='#ffffff'; A=lambda m,w:dict(color=C,mat=m,w=w)
    # body
    b.ball((.185,.165,.15),(0,0,.49),u=20,v=12,**A('accent','hips'))
    b.tube([(0,0,.52),(0,.005,.64),(0,0,.77),(0,0,.87)],[.178,.198,.182,.115],seg=20,flat=.86,**A('jacket',chain('hips','spine')))
    b.torus(.186,.018,(0,0,.555),scale=(1,.88,1),seg=24,ring=6,**A('white','hips'))
    b.box((.03,.02,.24),(0,.166,.70),rot=(4,0,0),bevel=.008,**A('white','spine'))
    # delivery bag
    b.box((.44,.27,.42),(0,-.285,.76),bevel=.055,seg=3,**A('bag','spine'))
    b.box((.455,.285,.075),(0,-.285,.93),bevel=.03,seg=2,**A('bagTrim','spine'))
    b.box((.452,.281,.035),(0,-.285,.64),bevel=.012,**A('bagTrim','spine'))
    b.cyl(.105,.02,(0,-.425,.775),rot=(90,0,0),seg=24,bevel=.006,**A('bagTrim','spine'))
    b.ball((.066,.018,.046),(0,-.434,.785),u=14,v=8,**A('jacket','spine'))     # little bun badge
    b.box((.13,.014,.016),(0,-.437,.738),bevel=.005,**A('shoe','spine'))
    b.tube([(-.07,-.285,.965),(-.05,-.285,1.0),(.05,-.285,1.0),(.07,-.285,.965)],.014,seg=6,**A('ink','spine'))
    for s in (-1,1):
        b.tube([(s*.12,-.15,.90),(s*.13,-.02,.915),(s*.135,.12,.84),(s*.14,.165,.70),(s*.15,.09,.60),(s*.15,-.12,.60)],.021,seg=6,flat=.7,**A('bag','spine'))
    # scarf
    b.torus(.135,.052,(0,0,.905),scale=(1,1,.85),seg=20,ring=8,**A('shoe','spine'))
    b.tube([(.08,-.10,.92),(.14,-.36,.95),(.155,-.47,.94),(.17,-.60,.92)],[.03,.055,.06,.065],seg=8,flat=.28,**A('shoe',chain('scarf1','scarf2')))
    # head
    H='head'
    b.ball((.335,.30,.285),(0,.01,1.17),u=28,v=18,**A('fur',H))
    for s in (-1,1):
        b.ball((.15,.10,.115),(s*.205,.185,1.085),u=14,v=10,rot=(0,s*18,s*-24),**A('cream',H))      # cheeks
        b.ball((.062,.03,.042),(s*.135,.27,1.305),u=10,v=8,rot=(-28,s*18,s*-18),**A('cream',H))        # brows
        b.ball((.045,.03,.10),(s*.115,.262,1.075),u=10,v=8,rot=(0,s*-22,s*-16),**A('furDark',H))      # tear marks
        b.ball((.056,.036,.072),(s*.118,.284,1.185),u=14,v=10,rot=(0,0,s*-20),**A('ink',H))          # eyes
        b.ball(.018,(s*.118-.014,.322,1.212),u=8,v=6,**A('white',H))
        b.ball(.009,(s*.118+.018,.322,1.165),u=6,v=5,**A('white',H))
        e='earL' if s<0 else 'earR'
        b.ball((.115,.055,.135),(s*.245,-.005,1.42),u=14,v=10,rot=(0,s*28,0),**A('cream',e))
        b.ball((.082,.05,.10),(s*.24,.022,1.41),u=12,v=8,rot=(0,s*28,0),**A('furDark',e))
        b.ball((.10,.04,.12),(s*.248,-.032,1.425),u=12,v=8,rot=(0,s*28,0),**A('fur',e))
    b.ball((.125,.095,.085),(0,.27,1.075),u=16,v=10,**A('cream',H))
    b.ball((.042,.03,.03),(0,.362,1.105),u=12,v=8,**A('ink',H))
    b.torus(.045,.009,(0,.352,1.062),rot=(82,0,180),arc=180,seg=8,ring=5,**A('ink',H))
    # cap
    b.ball((.352,.322,.30),(0,-.012,1.185),u=28,v=18,cut=.34,rot=(9,0,0),**A('jacket',H))
    b.torus(.332,.022,(0,-.028,1.288),scale=(1,.915,1),rot=(9,0,0),seg=26,ring=6,**A('accent',H))
    b.ball((.185,.165,.024),(0,.315,1.352),u=16,v=6,rot=(16,0,0),**A('accent',H))
    b.ball(.03,(0,-.06,1.484),u=8,v=6,**A('accent',H))
    # limbs
    for s,S in ((-1,'L'),(1,'R')):
        g=chain('arm'+S,'fore'+S); P=lambda x,y,z:(s*x,y,z)
        b.tube([P(.165,0,.835),P(.235,0,.76),P(.285,0,.66),P(.305,.008,.58),P(.318,.012,.53)],[.066,.07,.064,.062,.066],seg=12,**A('jacket',g))
        b.torus(.058,.018,P(.32,.013,.515),seg=12,ring=6,rot=(0,s*-9,0),**A('white','fore'+S))
        b.ball((.066,.07,.078),P(.333,.02,.445),u=12,v=9,**A('furDark','fore'+S))
        b.ball((.024,.03,.034),P(.29,.06,.46),u=8,v=6,**A('furDark','fore'+S))
        g=chain('leg'+S,'shin'+S)
        b.tube([P(.10,0,.47),P(.112,.005,.38),P(.118,.01,.31)],[.095,.098,.096],seg=12,**A('accent','leg'+S))
        b.tube([P(.112,.008,.34),P(.115,.01,.27),P(.115,.005,.19),P(.115,0,.12)],[.066,.064,.058,.056],seg=12,**A('furDark',g))
        b.torus(.052,.017,P(.115,0,.135),seg=12,ring=6,**A('white','shin'+S))
        F='foot'+S
        b.box((.145,.275,.05),P(.117,.045,.028),bevel=.022,seg=2,**A('white',F))
        b.ball((.076,.095,.078),P(.117,.09,.052),u=14,v=9,cut=-.15,**A('shoe',F))
        b.ball((.07,.085,.095),P(.117,-.02,.05),u=14,v=9,cut=-.15,**A('shoe',F))
        b.box((.085,.05,.014),P(.117,.075,.128),rot=(-28,0,0),bevel=.006,**A('white',F))
    # tail, striped
    pts=[Vector(p) for p in [(0,-.10,.46),(0,-.22,.41),(0,-.34,.395),(0,-.46,.41),(0,-.57,.46),(0,-.67,.54),(0,-.745,.645),(0,-.79,.77),(0,-.80,.90),(0,-.785,.99)]]
    rad=[.055,.085,.108,.125,.135,.138,.134,.12,.092,.04]
    def cr(P,i,t):
        g=lambda k:P[max(0,min(len(P)-1,k))]; a,c,d,e=g(i-1),g(i),g(i+1),g(i+2)
        return .5*((2*c)+(d-a)*t+(2*a-5*c+4*d-e)*t*t+(3*c-a-3*d+e)*t**3)
    N=4; fp=[cr(pts,i,j/N) for i in range(len(pts)-1) for j in range(N)]+[pts[-1]]; fr=[cr(rad,i,j/N) for i in range(len(rad)-1) for j in range(N)]+[rad[-1]]
    g=chain('hips','tail1','tail2','tail3','tail4'); g=chain('tail1','tail2','tail3','tail4')
    step=4; k=0
    for i in range(0,len(fp)-1,step):
        j=min(i+step,len(fp)-1); m='fur' if k%2==0 else ('cream' if j<len(fp)-1 else 'furDark'); k+=1
        if j==len(fp)-1: m='furDark'
        b.tube(fp[i:j+1],fr[i:j+1],seg=14,round_ends=(i==0 or j==len(fp)-1),**A(m,g))
    mesh=b.done(coll,weighted=False)
    # rig
    arm=bpy.data.armatures.new('PipRig'); rig=bpy.data.objects.new('PipRig',arm); coll.objects.link(rig)
    bpy.context.view_layer.objects.active=rig; bpy.ops.object.mode_set(mode='EDIT')
    for n,(p,h,t) in BONES.items():
        e=arm.edit_bones.new(n); e.head=h; e.tail=t
        if p: e.parent=arm.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh.parent=rig; m=mesh.modifiers.new('Rig','ARMATURE'); m.object=rig
    arm.display_type='STICK'; rig.show_in_front=True
    animate(rig); return rig

# ---------- animation: every pose is a function of time, in armature-space degrees ----------
S=lambda t:math.sin(2*math.pi*t)
Co=lambda t:math.cos(2*math.pi*t)
def ease(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t
def mix(A,B,t):
    out={}
    for k in set(A)|set(B): out[k]=tuple(lerp(x,y,t) for x,y in zip(A.get(k,(0,0,0)),B.get(k,(0,0,0))))
    return out

def run(t):
    p={'hipsLoc':(0,0,.035*abs(S(t))-.03+.03),'hips':(-10,0,5*S(t)),'spine':(-7,0,-11*S(t)),'head':(13,0,6*S(t)+0),
       'scarf1':(14*S(2*t),0,10*S(t)),'scarf2':(20*S(2*t-.15),0,12*S(t-.1)),
       'tail1':(10+6*S(2*t),0,12*S(t)),'tail2':(6*S(2*t-.12),0,14*S(t-.12)),'tail3':(8*S(2*t-.24),0,14*S(t-.24)),'tail4':(8*S(2*t-.36),0,12*S(t-.36)),
       'earL':(8*S(2*t-.2),-4+4*S(2*t),0),'earR':(8*S(2*t-.2),4-4*S(2*t),0)}
    for side,ph,sg in (('L',0,-1),('R',.5,1)):
        a=S(t+ph); c=Co(t+ph)           # +a : leg forward
        p['leg'+side]=(18+52*a,0,0)
        p['shin'+side]=(-(18+ 78*max(0,c)**1.0 + 12*max(0,-a)),0,0)
        p['foot'+side]=(-14*max(0,-a)*1.8+12*max(0,a),0,0)
        p['arm'+side]=(-52*a-4,sg*-6,0); p['fore'+side]=(82-14*a,0,sg*18)
    return p
def idle(t):
    look=22*ease((S(t)+.25)*2)-14
    p={'hipsLoc':(0,0,-.008+.008*S(2*t)),'hips':(0,3,0),'spine':(1.5*S(2*t),-3,0),'head':(2*S(2*t-.1),5*S(t),look),
       'legL':(4,-3,0),'legR':(6,5,0),'shinL':(-6,0,0),'shinR':(-8,0,0),'footL':(2,0,8),'footR':(2+16*max(0,S(4*t)),0,-10),
       'armR':(8+4*S(2*t),-26,0),'foreR':(20,-88,0),'armL':(4+5*S(2*t),12,0),'foreL':(22,0,-10),
       'tail1':(5,0,14*S(t)),'tail2':(8,0,18*S(t-.1)),'tail3':(6,0,20*S(t-.2)),'tail4':(4,0,20*S(t-.3)),
       'scarf1':(-4,0,4*S(t)),'scarf2':(26+6*S(t-.1),0,0),'earL':(0,-6*max(0,S(3*t))**4*3,0),'earR':(0,0,0)}
    return p
JUMP={'hipsLoc':(0,0,.02),'hips':(-6,0,0),'spine':(-4,0,0),'head':(10,0,0),'legL':(78,0,0),'shinL':(-96,0,0),'footL':(-12,0,0),'legR':(-14,0,0),'shinR':(-52,0,0),'footR':(-30,0,0),
      'armL':(58,58,0),'foreL':(30,30,0),'armR':(20,-78,0),'foreR':(16,-26,0),'tail1':(26,0,0),'tail2':(16,0,0),'tail3':(8,0,0),'scarf1':(34,0,0),'scarf2':(12,0,0),'earL':(-14,0,0),'earR':(-14,0,0)}
FALL={'hipsLoc':(0,0,0),'hips':(-4,0,0),'spine':(-8,0,0),'head':(4,0,0),'legL':(34,-6,0),'shinL':(-34,0,0),'footL':(6,0,0),'legR':(6,6,0),'shinR':(-30,0,0),'footR':(6,0,0),
      'armL':(6,92,0),'foreL':(0,34,0),'armR':(6,-92,0),'foreR':(0,-34,0),'tail1':(-26,0,0),'tail2':(-14,0,0),'scarf1':(60,0,0),'scarf2':(14,0,0),'earL':(18,8,0),'earR':(18,-8,0)}
def jump(t):
    a=mix(run(.08),JUMP,ease(t/.25)); return mix(a,FALL,ease((t-.5)/.4))
TUCK={'hipsLoc':(0,0,-.12),'spine':(-46,0,0),'head':(-34,0,0),'legL':(112,-6,0),'legR':(112,6,0),'shinL':(-128,0,0),'shinR':(-128,0,0),'armL':(70,10,0),'armR':(70,-10,0),'foreL':(70,0,-20),'foreR':(70,0,20),
      'tail1':(-52,0,0),'tail2':(-50,0,0),'tail3':(-46,0,0),'tail4':(-30,0,0),'scarf1':(-30,0,0),'scarf2':(-30,0,0)}
def roll(t):
    p=mix(run(.1),TUCK,ease(t/.16)); p=mix(p,run(.4),ease((t-.86)/.14))
    p['hips']=(-360*2*ease(t)-10*(1-ease(t/.1)),0,0); return p
def stumble(t):
    p=run(t*1.5); k=math.sin(math.pi*t)
    q=dict(p); q['hips']=(-26,14,18); q['spine']=(-20,10,-16); q['armL']=(60,80,0); q['armR']=(-30,-88,0); q['head']=(24,-10,0); q['hipsLoc']=(0,0,-.05)
    return mix(p,q,k)
LAND={'hipsLoc':(0,-.62,-.34),'hips':(84,0,8),'spine':(-22,0,0),'head':(-26,0,14),'legL':(46,-14,0),'legR':(24,16,0),'shinL':(-30,0,0),'shinR':(-12,0,0),'footL':(20,0,0),'footR':(24,0,0),
      'armL':(20,96,0),'armR':(10,-104,0),'foreL':(0,20,0),'foreR':(0,-24,0),'tail1':(-70,0,24),'tail2':(-20,0,26),'tail3':(-10,0,26),'scarf1':(-30,0,30)}
AIR={'hipsLoc':(0,-.3,.36),'hips':(34,0,4),'spine':(-10,0,0),'head':(-20,0,0),'legL':(70,-10,0),'legR':(52,12,0),'shinL':(-20,0,0),'shinR':(-30,0,0),'armL':(60,86,0),'armR':(60,-86,0),'tail1':(-40,0,0),'scarf1':(40,0,0)}
def crash(t):
    a=mix(run(0),AIR,ease(t/.28)); p=mix(a,LAND,ease((t-.26)/.3)); k=max(0,t-.56)
    b=abs(math.sin(k*18))*.10*math.exp(-k*9); x=list(p['hipsLoc']); x[2]+=b; p['hipsLoc']=tuple(x); return p
def fly(t):
    p={'hipsLoc':(0,0,.02*S(t)),'hips':(-52+3*S(t),4*S(t),0),'spine':(6,0,0),'head':(40,0,5*S(t)),'legL':(-14+9*S(t),-5,0),'legR':(-14-9*S(t),5,0),'shinL':(-20-8*S(t),0,0),'shinR':(-20+8*S(t),0,0),'footL':(-40,0,0),'footR':(-40,0,0),
       'armL':(34,132,0),'armR':(34,-132,0),'foreL':(0,20,0),'foreR':(0,-20,0),'tail1':(66+6*S(2*t),0,8*S(t)),'tail2':(8,0,12*S(t-.1)),'tail3':(-10,0,14*S(t-.2)),'scarf1':(46+10*S(3*t),0,6*S(2*t)),'scarf2':(14*S(3*t-.2),0,0),'earL':(26+4*S(4*t),0,0),'earR':(26+4*S(4*t),0,0)}
    return p
CLIPS={'Run':(run,16),'Idle':(idle,120),'Jump':(jump,22),'Roll':(roll,20),'Stumble':(stumble,16),'Crash':(crash,36),'Fly':(fly,48)}

def animate(rig):
    ad=rig.animation_data_create(); R={}
    for pb in rig.pose.bones:
        pb.rotation_mode='QUATERNION'; R[pb.name]=pb.bone.matrix_local.to_3x3()
    for name,(fn,n) in CLIPS.items():
        act=bpy.data.actions.new(name); act.use_fake_user=True; ad.action=act; prev={}
        for f in range(n+1):
            p=fn(f/n)
            for pb in rig.pose.bones:
                e=p.get(pb.name,(0,0,0)); B=R[pb.name]
                if pb.name=='hips':
                    q=Quaternion((0,0,1),math.radians(e[2]))@Quaternion((0,1,0),math.radians(e[1]))@Quaternion((1,0,0),math.radians(e[0])); m=q.to_matrix()
                else: m=Euler([math.radians(a) for a in e]).to_matrix()
                q=(B.inverted()@m@B).to_quaternion()
                if pb.name in prev and prev[pb.name].dot(q)<0: q.negate()
                prev[pb.name]=q.copy(); pb.rotation_quaternion=q; pb.keyframe_insert('rotation_quaternion',frame=f)
                if pb.name=='hips': pb.location=B.inverted()@Vector(p.get('hipsLoc',(0,0,0))); pb.keyframe_insert('location',frame=f)
        act.frame_range  # noqa
    ad.action=bpy.data.actions['Idle']
