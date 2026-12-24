"""Three more worlds: Red Canyon, Lantern Market and Snow Peak, plus the tunnel that joins them."""
import math,random
import world as W
from kit import *
from world import CREAM,CORAL,TEAL,DEEP,MUST,PINK,TERRA,WOOD,WOOD2,DARK,LEAF,LEAF2,WHITE,NAVY,RAIL
sn=math.sin; TAU=2*math.pi

# ------------------------------------------------------------------ red canyon
STR=['#a8442c','#c95a35','#e2793f','#d0633a','#ee9a5c','#c4512f','#f2b078','#b34a2e']
def strata(z,j=0): return STR[int(max(0,z+j)*.95)%len(STR)]
def cliff(c,name,loc,seed,H=13.,step=1.0):
    """24 m of terraced rock wall that tiles end to end; faces +X"""
    R=random.Random(seed); b=Build(name); nu,nv=20,11; ph=[R.uniform(0,TAU) for _ in range(6)]
    J=[[R.uniform(-.35,.35) for _ in range(nv+1)] for _ in range(nu)]
    def P(i,k):
        y=24*i/nu; a=TAU*i/nu; z=H*k/nv; i%=nu
        h=H*(.80+.14*sn(a+ph[0])+.10*sn(3*a+ph[1])); z=min(z,h) if k<nv else h
        x=-(.5+1.1*(k//3)*step+.8*(sn(a+ph[2])+1)+.55*(sn(3*a+ph[3])+1)+.35*sn(5*a+ph[4]+k)+J[i][k]*(k>0))
        return (x,y,z)
    t=bmesh.new(); g=[[t.verts.new(P(i,k)) for k in range(nv+1)]+[t.verts.new((-17,24*i/nu,H*.86))] for i in range(nu+1)]
    for i in range(nu):
        for k in range(nv+1): t.faces.new((g[i][k],g[i+1][k],g[i+1][k+1],g[i][k+1]))
    for e in(0,nu): t.faces.new(g[e]+[t.verts.new((-17,24*e/nu,0))])     # solid ends, seen where a cliff meets open ground
    bmesh.ops.triangulate(t,faces=t.faces); bmesh.ops.recalc_face_normals(t,faces=t.faces)
    if sum(f.normal.x for f in t.faces)<0: bmesh.ops.reverse_faces(t,faces=t.faces)
    b.add(t,lambda co:strata(co.z,.5*sn(co.y*.26*1.0)),angle=1)
    for k in range(6):
        y=R.uniform(1,23); r=R.uniform(.4,1.0); b.ico((r,r*1.1,r*.8),(R.uniform(.1,.9),y,r*.3),R.choice(STR),sub=1,jit=.22)
    b.ao(3.0,18,lo=.5); return b.done(c,loc,weighted=False)
def cactus(b,x,y,s=1,g='#4f9a4a'):
    d='#3c7f3f'; b.tube([(x,y,0),(x,y,1.5*s),(x,y,3.1*s)],[.30*s,.34*s,.27*s],g,seg=9)
    b.tube([(x,y,1.2*s),(x+.75*s,y,1.25*s),(x+.85*s,y,1.7*s),(x+.85*s,y,2.4*s)],[.17*s,.19*s,.19*s,.16*s],g,seg=8)
    b.tube([(x,y,1.7*s),(x-.65*s,y,1.75*s),(x-.75*s,y,2.1*s),(x-.75*s,y,2.6*s)],[.15*s,.17*s,.17*s,.14*s],d,seg=8)
    b.ico(.13*s,(x,y,3.35*s),PINK,sub=1); b.ico(.1*s,(x+.85*s,y,2.56*s),MUST,sub=1)
def canyon(c):
    cliff(c,'CliffA',(-30,-40,0),3); cliff(c,'CliffB',(-30,-66,0),8,H=11.5,step=1.25)
    b=Build('CanyonRim'); R=random.Random(4)                      # the open side: a low rim over the desert
    for k in range(15): r=R.uniform(.45,1.25); b.ico((r,r*1.25,r*.75),(-8.7+R.uniform(-.7,.4),.9+k*1.6,r*.15),R.choice(STR),sub=1,jit=.2)
    for k in range(7):
        b.box((.16,.16,1.25),(-7.75,1.7+k*3.43,.62),WOOD2,bevel=.03,rot=(R.uniform(-5,5),0,0))
        if k<6: b.tube([(-7.75,1.7+k*3.43,1.05),(-7.75,3.4+k*3.43,.82),(-7.75,5.13+k*3.43,1.05)],.045,'#caa574',seg=5)
    b.ao(1.2,14); b.done(c,(-20,-40,0),weighted=False)
    b=Build('Cactus'); cactus(b,0,0); b.ico((.55,.5,.22),(.3,-.4,.05),STR[4],sub=1,jit=.2); b.ico((.3,.35,.2),(-.6,.3,.05),STR[1],sub=1,jit=.2); b.ao(1,12); b.done(c,(-14,-40,0),weighted=False)
    b=Build('Shack'); R=random.Random(6)
    for k in range(12): b.box((.12,.40,2.9),(0,-2.4+k*.436,1.5),R.choice([WOOD,'#b9784a','#96592f']),bevel=.02)
    b.box((3.6,5.1,2.9),(-1.85,0,1.48),'#8a5230'); b.prism([(.95,2.75),(-1.85,4.15),(-4.2,2.9),(-4.2,2.75),(-1.85,3.95),(.95,2.58)],5.7,(0,0,0),'#5c8f94',axis='Y',bevel=.02)
    b.box((.18,1.1,2.1),(.05,1.2,1.1),DARK); b.box((.2,.95,1.95),(.07,1.2,1.05),'#d98b3f',bevel=.02); b.box((.16,1.3,1.0),(.05,-1.1,1.7),CREAM,bevel=.02); b.box((.18,1.1,.8),(.06,-1.1,1.7),mat='Glass')
    b.box((.2,2.9,.62),(.30,0,3.35),CORAL,bevel=.04); b.box((.24,2.3,.16),(.31,0,3.35),CREAM); b.cyl(.36,.8,(.8,-2.3,.42),'#b3703c',seg=12,bevel=.04); b.cyl(.38,.07,(.8,-2.3,.62),RAIL,seg=12)
    b.split(1.8).ao(1.4); b.done(c,(-11,-40,0))
    b=Build('WaterTower')
    for sx in(-1,1):
        for sy in(-1,1): b.tube([(sx*1.05,sy*1.05,0),(sx*.7,sy*.7,4.6)],.09,WOOD2,seg=6)
    for z in(1.5,3.1): b.box((1.9,.09,.09),(0,.9-z*.06,z),WOOD); b.box((1.9,.09,.09),(0,-.9+z*.06,z),WOOD); b.box((.09,1.9,.09),(.9-z*.06,0,z),WOOD)
    b.cyl(1.35,2.3,(0,0,5.8),'#b9784a',seg=18,bevel=.05)
    for z in(5.0,5.8,6.6): b.cyl(1.38,.08,(0,0,z),RAIL,seg=18)
    b.cyl(1.55,.95,(0,0,7.4),'#5c8f94',r2=.06,seg=18); b.ao(1.2,12); b.done(c,(-6,-40,0))
    b=Build('RockArch')                                                # spans the whole street, 12 m clear
    pts=[];n=26
    for i in range(n+1): a=math.pi*i/n; pts.append((-13.5*math.cos(a),1.0*sn(a*3),-1+15.6*max(0,sn(a))**.62))
    t=bmesh.new(); R=random.Random(11); rg=[]
    for i,p in enumerate(pts):
        q=Vector(pts[min(i+1,n)])-Vector(pts[max(i-1,0)]); q.normalize(); u=Vector((0,1,0)); w=q.cross(u).normalized(); rr=2.6-1.0*sn(math.pi*i/n)
        rg.append([t.verts.new(Vector(p)+(u*math.cos(a)*1.25+w*sn(a))*rr*R.uniform(.82,1.12)) for a in[TAU*j/9 for j in range(9)]])
    for A,B in zip(rg,rg[1:]):
        for j in range(9): t.faces.new((A[j],A[(j+1)%9],B[(j+1)%9],B[j]))
    bmesh.ops.triangulate(t,faces=t.faces); bmesh.ops.recalc_face_normals(t,faces=t.faces); b.add(t,lambda co:strata(co.z),angle=1); b.done(c,(10,-46,0),weighted=False)
    b=Build('Mesa'); R=random.Random(9)
    for cx,cy,r,h in((0,0,9,15),(15,5,6,10),(-14,4,5,19),(27,-2,3.4,14)):
        t=bmesh.new(); n=13; rg=[]; J=[R.uniform(.85,1.12) for _ in range(n)]
        for z,k in((-3,1.7),(h*.28,1.28),(h*.32,1.02),(h*.6,.96),(h*.64,.86),(h,.80)): rg.append([t.verts.new((cx+r*k*J[j]*math.cos(TAU*j/n),cy+r*k*J[j]*sn(TAU*j/n),z+R.uniform(-.2,.2))) for j in range(n)])
        for A,B in zip(rg,rg[1:]):
            for j in range(n): t.faces.new((A[j],A[(j+1)%n],B[(j+1)%n],B[j]))
        t.faces.new(rg[-1]); b.add(t,lambda co:strata(co.z*.55),angle=1)
    b.done(c,(60,150,0),weighted=False)
    # obstacles
    b=Build('CanyonLow'); R=random.Random(2)
    for s in(-1,1): b.box((.16,.62,.16),(s*.82,0,.08),WOOD2,bevel=.02); b.box((.14,.14,.92),(s*.82,-.12,.46),WOOD2,rot=(18,0,0),bevel=.02); b.box((.14,.14,.92),(s*.82,.12,.46),WOOD2,rot=(-18,0,0),bevel=.02)
    b.cyl(.20,2.05,(0,0,.72),WOOD,rot=(0,90,0),seg=10,bevel=.03)
    for s in(-1,1): b.cyl(.165,.02,(s*1.03,0,.72),'#e0b27a',rot=(0,90,0),seg=10)
    for x in(-.45,0,.45): b.cyl(.205,.16,(x,0,.72),CORAL if x else WHITE,rot=(0,90,0),seg=10)
    for k in range(5): r=R.uniform(.14,.25); b.ico((r,r,r*.8),(-.65+k*.33,R.uniform(-.1,.1),.10),R.choice(STR),sub=1,jit=.2)
    b.ao(.9,14); b.done(c,(14,-40,0))
    b=Build('CanyonHigh')
    for s in(-1,1): b.box((.24,.26,2.7),(s*1.02,0,1.35),WOOD2,bevel=.04); b.ico((.3,.35,.2),(s*1.02,0,.05),STR[3],sub=1,jit=.2)
    b.box((2.5,.30,.26),(0,0,2.52),WOOD,bevel=.04); b.box((1.9,.18,.62),(0,0,1.95),'#c98a50',bevel=.05); b.box((1.8,.18,.42),(0,0,1.32),'#b3703c',bevel=.05,rot=(0,2,0))
    for s in(-1,1):
        y=s*.10
        for x in(-.55,0,.55): b.prism([(x-.17,2.12),(x+.17,2.12),(x,1.78)],.04,(0,y,0),CREAM); 
        b.box((1.4,.03,.10),(0,y,1.32),MUST,mat='Paint'); b.ball(.10,(s*.98,-.17,2.18),mat='Glow',u=10,v=8)
    b.ao(.9,14); b.done(c,(17,-40,0))
    b=Build('CanyonBlock'); R=random.Random(5)                         # loaded mine cart
    b.box((1.9,1.35,.18),(0,.72,.42),DARK,bevel=.03)
    for x in(-.72,.72):
        for y in(.25,1.2): b.cyl(.26,.12,(x,y,.26),'#4b4a5c',rot=(0,90,0),seg=14); b.cyl(.1,.14,(x,y,.26),RAIL,rot=(0,90,0),seg=8)
    b.box((1.55,1.05,1.15),(0,.72,1.08),'#6b7f8c',taper=(1.28,1.30),bevel=.05,mat='Paint')
    for z in(.72,1.45): b.box((2.02 if z>1 else 1.78,1.42 if z>1 else 1.2,.12),(0,.72,z),CORAL,bevel=.02,mat='Paint')
    for k in range(16):
        a=k*2.4; r=.72*math.sqrt((k+.5)/16); q=R.uniform(.22,.36); b.ico(q,(r*math.cos(a)*1.05,.72+r*sn(a)*.72,1.78+(1-r/.75)*.62),R.choice(STR+['#ffcf4a','#ffcf4a','#6fe0e6']),sub=1,jit=.12)
    b.ao(1,14); b.done(c,(20,-40,0))
    W.track(c,(24,-40,0),'TrackCanyon',dict(base='#dc9a68',bed='#c07a4c',ties=['#7a4a30','#8b5638','#6d4029'],pave=['#e8ac7a','#c98254','#f0bd8e'],curb='#a4663e',walk='#e3a06c',tiles=STR,ca=CORAL,cb=CREAM),'canyon')

# ------------------------------------------------------------------ snow peak
SN=['#ffffff','#eef6ff','#dfeeff']
def pine(b,x,y,s=1,seed=1,cols=('#2f7a63','#3a8c6c')):
    R=random.Random(seed); b.cyl(.20*s,1.0*s,(x,y,.4*s),WOOD2,seg=7)
    for k in range(4):
        r=(1.55-.33*k)*s; z=(1.15+.95*k)*s; b.cyl(r,1.35*s,(x,y,z+.3*s),cols[k%2],r2=.10*s,seg=9,rot=(0,0,k*17)); b.cyl(r*.80,.98*s,(x,y,z+.52*s),SN[k%2],r2=.05*s,seg=9,rot=(0,0,k*17+9))
def chalet(c,name,loc,w,wall,trim,floors=2,seed=1):
    b=Build(name); D=5.; g=2.7; H=g*floors; R=random.Random(seed)
    b.box((D,w,H),(-D/2,0,H/2),wall,bevel=.04); b.box((D+.2,w+.2,.9),(-D/2,0,.42),'#9fa9ba',bevel=.08)
    for k in range(int((H-.9)/.38)): b.box((.10,w-.05,.05),(.03,0,1.05+k*.38),trim)
    for s in(-1,1): b.box((.22,.24,H),(.04,s*(w/2-.1),H/2),trim,bevel=.03)
    h=w*.46                                                           # gable faces the street
    b.prism([(-w/2,H-.05),(w/2,H-.05),(0,H+h)],D-.1,(-D/2,0,0),wall,axis='X')
    for s in(-1,1):
        a=math.degrees(math.atan2(h,w/2)); L=math.hypot(h,w/2)+1.0
        b.box((D+1.5,L,.18),(-D/2+.35,s*(w/4+.22),H+h/2-.02),trim,rot=(-s*a,0,0)); b.box((D+1.7,L+.05,.38),(-D/2+.35,s*(w/4+.24),H+h/2+.24),SN[0],rot=(-s*a,0,0),bevel=.16,seg=2)
        for k in range(6): b.cyl(.055,R.uniform(.25,.6),(1.12,s*(w/2+.42-k*.42),H-.32+k*.36),'#cfeaff',r2=.004,seg=6,rot=(180,0,0),mat='Paint')
    n=2 if w<6.5 else 3
    for f in range(floors):
        for i in range(n):
            y=(i-(n-1)/2)*(w-1.0)/n; z=f*g+1.65
            if f==0 and i==n-1:
                b.box((.16,1.15,2.0),(.05,y,1.25),trim,bevel=.03); b.box((.2,.92,1.8),(.06,y,1.2),CORAL if seed%2 else TEAL,bevel=.03); b.torus(.2,.07,(.2,y,1.6),'#2f7a63',rot=(0,90,0),seg=14,ring=6); b.ball(.05,(.26,y,1.41),CORAL,u=8,v=6); continue
            b.box((.14,1.12,1.22),(.05,y,z),WHITE,bevel=.03); b.box((.17,.92,1.02),(.05,y,z),'#ffcf78',mat='Neon'); b.box((.2,.07,1.0),(.05,y,z),WHITE); b.box((.2,.92,.07),(.05,y,z),WHITE)
            for s in(-1,1): b.box((.08,.36,1.2),(.08,y+s*.78,z),CORAL if seed%2 else TEAL,bevel=.02)
            b.box((.36,1.35,.14),(.18,y,z-.68),SN[0],bevel=.05)
    if floors>1:
        b.box((1.0,w-.3,.14),(.5,0,g+.12),trim,bevel=.03); b.box((.08,w-.3,.12),(.96,0,g+.95),trim); 
        for k in range(int(w/.42)): b.box((.05,.2,.72),(.96,-w/2+.35+k*.42,g+.55),wall if k%2 else trim)
        b.box((.2,w-.2,.12),(.96,0,g+1.05),SN[0],bevel=.05)
    b.cyl(.55,.05,(.10,0,H+h*.40),trim,rot=(0,90,0),seg=16); b.cyl(.42,.08,(.10,0,H+h*.40),'#ffcf78',rot=(0,90,0),seg=16,mat='Neon')
    b.box((.7,.7,1.5),(-2.8,w*.22,H+h*.75),'#9fa9ba',bevel=.04); b.box((.9,.9,.24),(-2.8,w*.22,H+h*.75+.82),SN[0],bevel=.08)
    b.split(1.9).ao(1.6); return b.done(c,loc)
def snow(c):
    chalet(c,'ChaletA',(-30,-90,0),6.4,'#a8693d','#7a4527',2,1); chalet(c,'ChaletB',(-30,-100,0),7.6,'#c98a5a','#8a5230',2,2); chalet(c,'ChaletC',(-30,-110,0),5.8,'#8d5a3c','#5f3823',1,3)
    b=Build('PineA'); pine(b,0,0,1.15,1); b.ico((.9,.9,.25),(0,0,.05),SN[1],sub=2,jit=.05); b.ao(1.2,12); b.done(c,(-20,-90,0),weighted=False)
    b=Build('PineB'); pine(b,0,0,1.5,2,('#2b6e6a','#37847a')); pine(b,1.5,1.1,.85,3); b.ico((1.7,1.5,.3),(.5,.4,.04),SN[1],sub=2,jit=.05); b.ao(1.2,12); b.done(c,(-16,-90,0),weighted=False)
    b=Build('SnowRidge'); R=random.Random(3)                      # soft 24 m bank behind the houses and along the open side
    t=bmesh.new(); nu,nv=24,7; ph=[R.uniform(0,TAU) for _ in range(4)]
    def P(i,k):
        a=TAU*i/nu; u=k/nv; return (-u*13,24*i/nu,-.1+(1.3+.5*sn(a+ph[0])+.35*sn(2*a+ph[1]))*sn(min(1,u*1.6)*math.pi/2)*(1+u*1.5)+.18*sn(3*a+ph[2]+k))
    g=[[t.verts.new(P(i,k)) for k in range(nv+1)] for i in range(nu+1)]
    for i in range(nu):
        for k in range(nv): t.faces.new((g[i][k],g[i+1][k],g[i+1][k+1],g[i][k+1]))
    bmesh.ops.recalc_face_normals(t,faces=t.faces)
    if sum(f.normal.z for f in t.faces)<0: bmesh.ops.reverse_faces(t,faces=t.faces)
    b.add(t,lambda co:SN[0] if co.z>1.6 else SN[1],angle=80); b.done(c,(-10,-90,0),weighted=False)
    b=Build('SnowFence'); R=random.Random(8)
    for k in range(9): b.box((.16,.2,1.15),(0,-10.7+k*2.68,.6),'#8a5230',bevel=.03); b.ico((.17,.2,.11),(0,-10.7+k*2.68,1.2),SN[0],sub=1)
    for z in(.5,.88): b.box((.09,24,.16),(.08,0,z),'#a8693d'); b.box((.13,24,.06),(.08,0,z+.10),SN[0])
    b.done(c,(-6,-90,0))
    b=Build('SnowMan')
    b.ball((.62,.62,.56),(0,0,.5),SN[0],u=18,v=12); b.ball(.44,(0,0,1.3),SN[0],u=16,v=11); b.ball(.32,(0,0,1.92),SN[0],u=16,v=11)
    b.cyl(.05,.36,(0,-.44,1.9),'#ff8a2a',r2=.006,seg=8,rot=(90,0,0)); b.torus(.33,.075,(0,0,1.65),CORAL,seg=16,ring=6)
    for s in(-1,1): b.ball(.04,(s*.12,-.29,2.0),DARK,u=8,v=6); b.tube([(s*.4,0,1.4),(s*.8,-.05,1.7),(s*1.0,-.05,1.65)],.03,WOOD2,seg=5)
    for z in(1.2,1.42): b.ball(.04,(0,-.43,z),DARK,u=8,v=6)
    b.cyl(.36,.05,(0,0,2.16),DEEP,seg=16); b.cyl(.23,.36,(0,0,2.34),DEEP,seg=16); b.ao(.9,14); b.done(c,(-2,-90,0))
    b=Build('FairyLights'); n=26; q=[(-8.5+17*i/n,0,11.4-1.6*(1-(2*i/n-1)**2)) for i in range(n+1)]; b.tube(q,.03,DARK,seg=5)
    for i in range(1,n): b.ball((.12,.12,.16),(q[i][0],0,q[i][2]-.2),['#ff6a5a','#ffd45a','#5ae0c8','#ff9ad8','#8ab4ff'][i%5],mat='Neon',u=8,v=6)
    b.done(c,(4,-90,0),weighted=False)
    b=Build('Peaks'); R=random.Random(12)
    for cx,cy,r,h in((0,0,17,27),(20,6,14,19),(-19,5,13,22),(36,2,12,15),(-35,3,11,14)):
        t=bmesh.new(); n=11; J=[R.uniform(.75,1.2) for _ in range(n)]; rg=[[t.verts.new((cx+r*k*J[j]*math.cos(TAU*j/n+k),cy+r*k*J[j]*sn(TAU*j/n+k),z+R.uniform(-.6,.6))) for j in range(n)] for z,k in((-3,1.),(h*.35,.62),(h*.62,.36),(h*.84,.15))]; ap=t.verts.new((cx,cy,h))
        for A,B in zip(rg,rg[1:]):
            for j in range(n): t.faces.new((A[j],A[(j+1)%n],B[(j+1)%n],B[j]))
        for j in range(n): t.faces.new((rg[-1][j],rg[-1][(j+1)%n],ap))
        bmesh.ops.triangulate(t,faces=t.faces); b.add(t,lambda co,h=h:SN[0] if co.z>h*.5 else('#c3d6ee' if co.z>h*.25 else '#8aa6cc'),angle=1)
    b.done(c,(170,150,0),weighted=False)
    b=Build('SnowLow'); 
    for k,(x,z) in enumerate(((0,.18),(0,.18),(0,.50))): b.cyl(.19,2.0-.1*(k==2),(0,(-.2,.2,0)[k],z),(WOOD,'#96592f','#b3703c')[k],rot=(0,90,0),seg=10,bevel=.02); [b.cyl(.15,.02,(s*(1.01-.05*(k==2)),(-.2,.2,0)[k],z),'#e8c08a',rot=(0,90,0),seg=10) for s in(-1,1)]
    b.ball((.95,.27,.18),(0,0,.70),SN[0],u=18,v=8)
    for s in(-1,1): b.box((.1,.1,.86),(s*.86,-.36,.43),CORAL,bevel=.02,mat='Paint'); b.ball((.1,.1,.08),(s*.86,-.36,.88),SN[0],u=8,v=6)
    b.ao(.9,14); b.done(c,(14,-90,0))
    b=Build('SnowHigh'); R=random.Random(7)
    for s in(-1,1):
        for k in range(4): b.box((.42,.42,.66),(s*1.03,0,.33+k*.62),['#bfe6ff','#a5d8fb'][k%2],bevel=.07,mat='Paint')
    b.box((2.5,.44,.46),(0,0,2.42),'#bfe6ff',bevel=.09,mat='Paint'); b.ball((1.35,.32,.22),(0,0,2.64),SN[0],u=18,v=8)
    b.box((1.7,.2,.5),(0,0,2.0),'#d9f1ff',bevel=.05,mat='Paint')
    for k in range(9): l=.78-.30*abs(sn(k*1.3)); b.cyl(.105,l,(-.8+k*.2,0,1.82-l/2),'#d4efff' if k%2 else '#a9dcff',r2=.006,seg=7,rot=(180,0,0),mat='Paint')
    b.ao(.8,14); b.done(c,(17,-90,0))
    b=Build('SnowBlock')                                              # an enormous snowman in the lane
    b.ball((1.02,.78,.86),(0,.74,.78),SN[0],u=24,v=16); b.ball((.70,.62,.58),(0,.74,1.88),SN[0],u=22,v=14)
    b.cyl(.09,.5,(0,-.02,1.86),'#ff8a2a',r2=.01,seg=9,rot=(90,0,0)); b.torus(.62,.13,(0,.74,1.42),CORAL,seg=22,ring=8); b.box((.24,.10,.55),(.42,.08,1.12),CORAL,rot=(8,12,0),bevel=.04)
    for s in(-1,1): b.ball(.085,(s*.24,.17,2.04),DARK,u=10,v=8); b.ball(.028,(s*.24-.03,.095,2.08),WHITE,u=6,v=5); b.box((.22,.05,.05),(s*.25,.18,2.22),DARK,rot=(0,s*18,0)); b.tube([(s*.85,.7,1.2),(s*1.02,.55,1.55),(s*.98,.5,1.85)],.045,WOOD2,seg=6)
    for k in range(6): b.ball(.036,(-.2+k*.08,.145,1.70-.05*sn(k/5*math.pi)),DARK,u=6,v=5)
    for z in(.72,1.05): b.ball(.075,(0,-.02+(.02 if z>1 else 0),z),DARK,u=8,v=6)
    b.cyl(.66,.08,(0,.74,2.30),DEEP,seg=20,bevel=.02); b.cyl(.44,.42,(0,.74,2.52),DEEP,seg=20,bevel=.03); b.cyl(.455,.12,(0,.74,2.40),MUST,seg=20)
    b.ao(1,16); b.done(c,(20,-90,0))
    W.track(c,(24,-90,0),'TrackSnow',dict(base='#dbe8f6',bed='#b9c9de',ties=['#7f563c','#8b5f43','#74503a'],pave=['#ffffff','#edf5ff','#e2eefc'],curb='#c6d6ea',walk='#e6f0fb',tiles=SN,ca=CORAL,cb=CREAM),'snow')

# ------------------------------------------------------------------ lantern market
NP='#ff4fa0';NT='#2ff0e0';NO='#ffa02e';NY='#ffe46a';NV='#a06bff';NR='#ff5a4a'
def lantern(b,x,y,z,s=1,col=NR,cap=MUST): b.ball((.27*s,.27*s,.32*s),(x,y,z),col,mat='Neon',u=12,v=9); b.cyl(.13*s,.07*s,(x,y,z+.31*s),cap,seg=8); b.cyl(.13*s,.07*s,(x,y,z-.31*s),cap,seg=8); b.box((.03,.03,.2*s),(x,y,z-.44*s),cap)
def nighthouse(c,name,loc,w,floors,wall,trim,neon,seed):
    b=Build(name); D=5.; g=3.3; fh=2.6; H=g+floors*fh; R=random.Random(seed)
    b.box((D,w,H),(-D/2,0,H/2),wall,bevel=.05); b.box((.2,w-.5,2.7),(.02,0,1.4),'#241c3f'); b.box((.22,w-.9,2.2),(.03,0,1.35),'#ffb866',mat='Neon')
    for k in range(int((w-.9)/.62)+1): b.box((.28,.07,2.2),(.03,-(w-.9)/2+k*.62,1.35),'#4a2c3f')
    b.box((.3,w-.8,.6),(.10,0,.42),'#5b3350',bevel=.03)
    for i in range(3): y=(i-1)*(w-1.2)/3; b.box((.05,(w-1.2)/3-.12,.72),(.42,y,2.35),[CORAL,DEEP,MUST][(i+seed)%3],bevel=.01); b.cyl(.15,.06,(.45,y,2.36),CREAM,rot=(0,90,0),seg=12)
    b.prism([(0,3.35),(1.25,2.82),(1.32,2.92),(0,3.62)],w+.2,(0,0,0),trim,axis='Y',bevel=.03); b.box((.05,w+.1,.06),(1.33,0,2.84),neon,mat='Neon')
    for f in range(floors):
        z=g+f*fh+1.35; n=2 if w<6.6 else 3
        for i in range(n):
            y=(i-(n-1)/2)*(w-.8)/n; lit=R.random()<.72; b.box((.12,1.35,1.55),(.02,y,z),trim,bevel=.03); b.box((.15,1.12,1.32),(.03,y,z),R.choice(['#ffc56e','#ffd99a','#ff9d6a','#8fe8ff']) if lit else '#2b2450',mat='Neon' if lit else 'Paint')
            for q in(-.28,.28): b.box((.18,.05,1.32),(.03,y+q,z),trim)
            b.box((.18,1.12,.05),(.03,y,z),trim)
        b.prism([(0,z+1.12),(.75,z+.90),(.78,z+.98),(0,z+1.30)],w+.1,(0,0,0),trim,axis='Y',bevel=.02)
        if f%2==0: [lantern(b,.62,s*(w/2-.55),z+.55,.8,[NR,NO,NP][seed%3]) for s in(-1,1)]
    # upright neon sign
    y=(w/2-.45)*(1 if seed%2 else -1); zc=g+fh*.95; b.box((.95,.22,2.9),(.95,y,zc),'#1d1838',bevel=.05,mat='Paint'); 
    for s in(-1,1):
        yy=y+s*.12; b.torus(.27,.045,(.95,yy,zc+.92),neon,rot=(90,0,0),seg=18,ring=6,mat='Neon')
        for k,(ww,cc) in enumerate(((.5,NY),(.3,neon),(.5,neon),(.38,NY))): b.box((ww,.05,.12),(.95,yy,zc+.35-k*.36),cc,mat='Neon')
    for x in(.45,1.45): b.box((.05,.27,2.95),(x,y,zc),neon,mat='Neon')
    b.box((D+.3,w+.3,.25),(-D/2,0,H+.05),trim,bevel=.05)
    if seed%2: b.prism([(-w/2-.3,H+.15),(w/2+.3,H+.15),(w/2-.7,H+1.3),(-w/2+.7,H+1.3)],D+.4,(-D/2,0,0),trim,axis='X',bevel=.05)
    else:
        b.box((.25,w*.72,1.5),(-.5,0,H+1.2),'#1d1838',bevel=.04); [b.box((.3,w*.72*k,.12),(-.48,0,H+1.65-i*.42),cc,mat='Neon') for i,(k,cc) in enumerate(((.8,neon),(.5,NY),(.8,NT)))]; b.cyl(.5,.9,(-3,w*.2,H+.6),'#3d3563',seg=12)
    b.split(2.0).ao(1.5); return b.done(c,loc)
def market(c):
    nighthouse(c,'NightA',(-30,-140,0),6.4,3,'#4a3570','#2c2150',NP,1); nighthouse(c,'NightB',(-30,-150,0),7.6,2,'#36427e','#222a58',NT,2); nighthouse(c,'NightC',(-30,-160,0),6.0,4,'#5a3064','#331d45',NO,3); nighthouse(c,'NightD',(-30,-170,0),7.2,3,'#2f4a78','#1f2d55',NV,4)
    for nm,c1,c2,lc in(('StallA',CORAL,CREAM,NO),('StallB',TEAL,MUST,NP)):
        b=Build(nm); b.box((1.5,2.6,.95),(0,0,.5),'#6b3f4f',bevel=.04); b.box((1.7,2.8,.1),(0,0,1.0),'#e8c08a',bevel=.03); b.box((.06,2.4,.6),(.78,0,.52),c1,bevel=.02)
        for sx in(-1,1):
            for sy in(-1,1): b.box((.08,.08,1.7),(sx*.68,sy*1.22,1.85),'#8a5a4a')
        for i in range(8): y=-1.5+(i+.5)*3/8; b.prism([(-1.0,2.62),(0,3.15),(1.15,2.55),(1.15,2.47),(0,3.05),(-1.0,2.54)],3/8,(0,y,0),c1 if i%2 else c2,axis='Y',mat='Paint')
        b.box((.06,2.9,.07),(1.16,0,2.44),lc,mat='Neon')
        for k in range(3): b.cyl(.27,.2,(.1,-.85+k*.85,1.15),WOOD,seg=14,bevel=.02); [b.ball((.1,.1,.08),(.1+.13*math.cos(a*2.1),-.85+k*.85+.13*sn(a*2.1),1.29),[CREAM,'#ffb866',PINK][k],u=8,v=6) for a in range(3)]
        for y in(-1.0,0,1.0): lantern(b,.95,y,2.1,.72,lc)
        b.ao(1.1,14); b.done(c,(-20 if c1==CORAL else -16,-140,0))
    b=Build('LanternPost'); b.cyl(.14,.3,(0,0,.28),'#2c2150',seg=10); b.cyl(.06,3.3,(0,0,1.9),'#2c2150',seg=8); b.box((1.5,.07,.07),(0,0,3.45),'#2c2150'); lantern(b,-.62,0,2.98,1.1,NR); lantern(b,.62,0,2.98,1.1,NO); b.done(c,(-12,-140,0))
    b=Build('LanternLine'); n=16; q=[(-8.7+17.4*i/n,0,11.6-1.8*(1-(2*i/n-1)**2)) for i in range(n+1)]; b.tube(q,.03,DARK,seg=5)
    for i in range(1,n): lantern(b,q[i][0],0,q[i][2]-.55,1.15,[NR,NO,NP,NY][i%4])
    b.done(c,(4,-140,0),weighted=False)
    b=Build('Skyline'); R=random.Random(21)
    for k in range(17):
        x=-46+k*5.7; w=R.uniform(3.6,6); h=R.uniform(11,33); y=R.uniform(-3,5); wl=R.choice(['#2a2558','#332a66','#252f66']); b.box((w,4,h),(x,y,h/2-3),wl)
        for i in range(int(w/1.05)):
            for j in range(int(h/1.9)-1):
                if R.random()<.44: b.box((.5,.1,.8),(x-w/2+.75+i*1.05,y-2.03,j*1.9+.2),R.choice(['#ffc56e','#ffd99a','#8fe8ff','#ff8ac0']),mat='Neon')
        if h>24: b.box((.3,.3,4),(x,y,h-1),wl); b.ball(.35,(x,y,h+1.1),NR,mat='Neon',u=8,v=6)
    b.done(c,(-90,150,0),weighted=False)
    b=Build('MarketLow')
    for s in(-1,1): b.cyl(.22,.1,(s*.84,0,.05),'#2c2150',seg=14); b.cyl(.06,.7,(s*.84,0,.4),MUST,seg=8); lantern(b,s*.84,0,.70,.62,NR)
    b.box((1.7,.12,.34),(0,0,.60),'#2c2150',bevel=.03,mat='Paint'); b.box((1.7,.10,.12),(0,0,.24),NP,mat='Neon',bevel=.02)
    for k in range(6): x=-.68+k*.27; b.prism([(x-.12,.48),(x+.02,.48),(x+.12,.72),(x-.02,.72)],.15,(0,0,0),NY,mat='Neon')
    b.done(c,(14,-140,0))
    b=Build('MarketHigh')
    for s in(-1,1): b.box((.36,.5,.14),(s*1.02,0,.07),'#1d1838',bevel=.03); b.box((.14,.14,2.6),(s*1.02,0,1.3),'#4a3570',bevel=.03,mat='Paint'); b.box((.05,.17,2.4),(s*1.02,0,1.35),NT,mat='Neon')
    b.box((2.3,.14,.14),(0,0,2.6),'#4a3570',bevel=.03,mat='Paint'); b.box((1.86,.2,1.36),(0,0,1.75),'#1d1838',bevel=.06,mat='Paint')
    for s in(-1,1):
        y=s*.11
        for z in(1.10,2.40): b.box((1.8,.05,.055),(0,y,z),NP,mat='Neon')
        for x in(-.9,.9): b.box((.055,.05,1.3),(x,y,1.75),NP,mat='Neon')
        b.torus(.36,.04,(0,y,1.78),NO,rot=(90,0,0) if s>0 else (-90,0,0),arc=180,seg=12,ring=6,mat='Neon',scale=(1,1,1)) if 0 else b.prism([(-.44,1.72),(.44,1.72),(.30,1.36),(-.30,1.36)],.05,(0,y,0),NO,mat='Neon'); b.box((1.0,.05,.055),(0,y,1.80),NY,mat='Neon')
        for x in(-.22,0,.22): b.tube([(x,y,1.90),(x+.05,y,1.99),(x-.04,y,2.08),(x+.02,y,2.18)],.026,NT,seg=6,mat='Neon')
    b.done(c,(17,-140,0))
    b=Build('MarketBlock')                                            # a pair of glowing vending machines
    for x,cc,nn in((-.51,CORAL,NY),(.51,TEAL,NT)):
        b.box((.98,1.35,2.5),(x,.72,1.30),cc,bevel=.06,mat='Paint'); b.box((.82,.06,1.25),(x,.04,1.70),'#fff3d0',mat='Neon',bevel=.01); b.box((.86,.08,.3),(x,.03,2.46),nn,mat='Neon',bevel=.02)
        for j in range(3):
            b.box((.8,.12,.04),(x,.04,1.22+j*.42),'#3d3563')
            for i in range(4): b.cyl(.075,.26,(x-.28+i*.187,.0,1.37+j*.42),[CORAL,TEAL,MUST,PINK,'#7a5cff'][(i+j*2)%5],seg=8,mat='Paint')
        b.box((.62,.08,.3),(x,.03,.52),DARK,bevel=.02); b.box((.12,.08,.2),(x+.3,.03,.88),NY,mat='Neon')
    b.box((2.05,1.4,.1),(0,.72,.05),DARK); b.box((2.06,1.4,.16),(0,.72,2.62),'#2c2150',bevel=.04); b.ao(1,12); b.done(c,(20,-140,0))
    W.track(c,(24,-140,0),'TrackMarket',dict(base='#3b3266',bed='#2c2550',ties=['#5b4568','#664d70','#523d60'],pave=['#4b4180','#443a76','#554a8c'],curb='#5f5398',walk='#352c5e',tiles=['#4a4080','#40376f','#54498c','#4d4488'],ca=NP,cb=NT),'market')

# ------------------------------------------------------------------ tunnel, pads and gates
def common(c):
    H4=4.0; half=5.0; prof=[(-half,-.1),(-half,H4)]+[(-half*math.cos(a),H4+4.8*sn(a)) for a in[math.pi*k/12 for k in range(1,12)]]+[(half,H4),(half,-.1)]
    b=Build('Tunnel'); t=bmesh.new(); n=8; rg=[[t.verts.new((x,24*i/n,z)) for x,z in prof] for i in range(n+1)]
    for A,B in zip(rg,rg[1:]):
        for j in range(len(prof)-1): t.faces.new((B[j],B[j+1],A[j+1],A[j]))
    t.normal_update()
    if sum(f.normal.dot(Vector((0,0,4))-Vector((f.calc_center_median().x,0,f.calc_center_median().z))) for f in t.faces)<0: bmesh.ops.reverse_faces(t,faces=t.faces)
    b.add(t,lambda co:'#6d6485' if co.z<1.2 else('#857b9c' if co.z<4.1 else '#5d5577'),angle=40)
    for i in range(6):                                                  # ribs and lamps
        y=2+i*4; q=[(x*.985,y,z if z<4 else 4+(z-4)*.985) for x,z in prof]; b.tube(q,.17,'#4b4466',seg=6,round_ends=False)
        for s in(-1,1): b.box((.10,.9,.24),(s*4.86,y+2,2.9),[NO,NT][i%2],mat='Neon',bevel=.03)
        b.box((.8,1.5,.08),(0,y+2,8.68),'#fff0c0',mat='Neon')
    b.done(c,(0,-200,0),weighted=False)
    for nm,rock,top,trim in(('PortalTown','#cdb78f','#6fae5c','#f3e6cb'),('PortalCanyon','#c95a35','#e2793f','#8a5230'),('PortalMarket','#3f3570','#2c2550','#5f5398'),('PortalSnow','#a9bcd6','#ffffff','#e6f0fb')):
        b=Build(nm); R=random.Random(5); arch=[(x*1.0,z) for x,z in prof]
        # wall with a hole: fan strips from arch to a jagged skyline
        t=bmesh.new(); m=len(arch); sky=[]
        for k,(x,z) in enumerate(arch):
            u=k/(m-1); a=math.pi*(1-u); sky.append((38*math.cos(a)*(1 if abs(math.cos(a))>.02 else 1),-.1 if k in(0,m-1) else 6+19*max(0,sn(a))**.8+R.uniform(-1.2,1.2)))
        A=[t.verts.new((x,0,z)) for x,z in arch]; mid=[t.verts.new((x*.42+X*.58 if 0<k<m-1 else X*.5,1.2+R.uniform(-.4,.8),z*.42+Z*.58)) for k,((x,z),(X,Z)) in enumerate(zip(arch,sky))]; B=[t.verts.new((X,6+R.uniform(-1,1),Z)) for X,Z in sky]; Bk=[t.verts.new((X*1.02,30,max(-1,Z-3))) for X,Z in sky]
        for P,Q in((A,mid),(mid,B),(B,Bk)):
            for j in range(m-1): t.faces.new((P[j],P[j+1],Q[j+1],Q[j]))
        bmesh.ops.triangulate(t,faces=t.faces); bmesh.ops.recalc_face_normals(t,faces=t.faces)
        if sum(f.normal.y*f.calc_area() for f in t.faces)>0: bmesh.ops.reverse_faces(t,faces=t.faces)
        b.add(t,lambda co:top if co.z>15 or co.y>5 else(strata(co.z) if nm=='PortalCanyon' else rock),angle=1)
        for k in range(len(arch)-1):                                    # dressed stones round the mouth
            (x0,z0),(x1,z1)=arch[k],arch[k+1]; L=math.hypot(x1-x0,z1-z0); s=max(1,round(L/1.25)); a=math.degrees(math.atan2(z1-z0,x1-x0))
            for i in range(s): u=(i+.5)/s; x=x0+(x1-x0)*u; z=z0+(z1-z0)*u; q=math.hypot(x,z-3.4); b.box((L/s-.05,.8,.85),(x*(1+.42/max(q,1)),-.1,z+(z-3.4)*.42/max(q,1) if z>3.9 else z),trim,rot=(0,-a,0),bevel=.08)
        b.box((3.4,.5,1.2),(0,-.35,9.9),DEEP,bevel=.1,mat='Paint'); b.box((3.0,.55,.16),(0,-.36,10.3),MUST,mat='Neon'); b.box((2.2,.55,.16),(0,-.36,9.9),CREAM,mat='Neon'); b.box((3.0,.55,.16),(0,-.36,9.5),MUST,mat='Neon')
        for s in(-1,1): b.ball(.34,(s*5.9,-.7,4.4),mat='Glow',u=12,v=9); b.box((.14,.6,.14),(s*5.9,-.4,4.0),DARK)
        b.done(c,(-150+90*['PortalTown','PortalCanyon','PortalMarket','PortalSnow'].index(nm),-240,0),weighted=False)
    b=Build('Pad',mat='Paint'); b.cyl(.98,.16,(0,0,.10),DEEP,seg=26,bevel=.04); b.torus(.90,.09,(0,0,.24),MUST,seg=28,ring=8); b.cyl(.82,.05,(0,0,.24),CORAL,seg=26)
    for k in range(2): b.prism([(-.42,-.30+k*.34),(0,.02+k*.34),(.42,-.30+k*.34),(.42,-.10+k*.34),(0,.22+k*.34),(-.42,-.10+k*.34)],.04,(0,0,.28),'#fff6c8',axis='Z',mat='Neon')
    b.done(c,(0,-215,0))
    b=Build('Gate',mat='Paint'); pts=[(-1.12,0,0),(-1.12,0,1.7)]+[(-1.12*math.cos(a),0,1.7+1.05*sn(a)) for a in[math.pi*k/10 for k in range(1,10)]]+[(1.12,0,1.7),(1.12,0,0)]
    b.tube(pts,.10,CREAM,seg=8,round_ends=False); q=[(x*.90,-.02,z if z<1.7 else 1.7+(z-1.7)*.88) for x,_,z in pts]; b.tube(q,.045,'#ffe25a',seg=6,round_ends=False,mat='Neon')
    for s in(-1,1): b.box((.36,.5,.14),(s*1.12,0,.07),CORAL,bevel=.04)
    b.cyl(.46,.16,(0,0,2.98),CORAL,rot=(90,0,0),seg=24,bevel=.03)
    for s in(-1,1): b.ball((.27,.03,.18),(0,s*.09,3.02),CREAM,u=14,v=8); b.box((.5,.05,.06),(0,s*.09,2.80),CREAM,bevel=.01)
    b.done(c,(4,-215,0))
    b=Build('Chili',mat='Paint'); b.tube([(0,0,.30),(.05,0,.12),(.06,0,-.08),(0,0,-.26),(-.12,0,-.40)],[.15,.17,.14,.09,.02],'#f0301f',seg=12); b.cyl(.14,.08,(0,0,.36),LEAF,r2=.10,seg=10); b.tube([(0,0,.40),(.02,0,.50),(.09,0,.56)],.03,LEAF,seg=6); b.done(c,(8,-215,0))
def build(coll):
    def C(n): c=bpy.data.collections.new(n); coll.children.link(c); return c
    canyon(C('Red Canyon')); snow(C('Snow Peak')); market(C('Lantern Market')); common(C('Tunnel, pads and gates'))
