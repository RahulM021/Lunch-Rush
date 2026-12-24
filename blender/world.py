"""Everything that is not Pip. Track runs along +Y, lanes are 2.5 m apart, facades face +X."""
import math, random
from kit import *
CREAM='#fff1d9';CORAL='#ff6a4d';TEAL='#12a8a2';DEEP='#0c5f70';MUST='#ffbf2b';PINK='#ff9fb2';TERRA='#d9573a';TERRA2='#c14a33'
STONE='#e2cfae';STONE2='#cdb691';PAVE='#c9b795';PAVE2='#bba783';RAIL='#8b94a3';WOOD='#a8693d';WOOD2='#8a5230';DARK='#2b2a3a';LEAF='#3f9b4f';LEAF2='#6cbf4b';WHITE='#ffffff';SKY='#8fd8ee';NAVY='#24406e'
def mats():
    material('Palette',rough=.72); material('Paint',rough=.32); material('Glass','#2f6c86',rough=.12)
    material('Glow','#ffe3a3',rough=.4,emit=1.0); material('Neon',rough=.5); material('Gold','#ffc21f',rough=.25,metal=.35); material('Chrome','#dfe7ee',rough=.22,metal=.8)

# ---------------------------------------------------------------- trams
def tram(c,name,body,trim,stripe,loc):
    b=Build(name,mat='Paint'); W,H,L=2.12,2.9,12.; Y=L/2
    poly=lambda w,z0,z1,r:[(-w/2,z0),(w/2,z0),(w/2,z1-r),(w/2-r*.3,z1-r*.3),(w/2-r,z1),(-w/2+r,z1),(-w/2+r*.3,z1-r*.3),(-w/2,z1-r)]
    b.prism(poly(W,.38,1.28,.0001),L-.12,(0,Y,0),body,bevel=.05)
    b.box((W+.05,L-.05,.13),(0,Y,1.30),stripe,bevel=.03)
    b.prism(poly(W-.04,1.36,H-.10,.22),L-.16,(0,Y,0),trim,bevel=.05)
    b.box((W-.42,L-.5,.12),(0,Y,H-.06),STONE2,bevel=.03,mat='Palette')          # roof you can run on
    for i in range(12): b.box((W-.62,.12,.03),(0,.75+i*.955,H+.005),PAVE2,mat='Palette')
    for s in (-1,1):
        b.box((.09,L-.3,.13),(s*(W/2-.22),Y,H-.04),body,bevel=.03)
        for i in range(7):
            y=1.15+i*1.62
            if i in(1,5):
                b.box((.04,1.0,1.95),(s*W/2,y,1.42),stripe,bevel=.015); 
                for d in(-.24,.24): b.box((.05,.38,1.05),(s*(W/2+.012),y+d,1.78),mat='Glass',bevel=.01)
            else:
                b.box((.045,1.30,.95),(s*(W/2-.012),y,1.92),WHITE,bevel=.015); b.box((.06,1.14,.80),(s*(W/2-.008),y,1.92),mat='Glass',bevel=.01)
        b.box((.04,L-1.,.05),(s*(W/2+.012),Y,.62),trim)
    for y,s in ((.03,-1),(L-.03,1)):
        b.box((W-.42,.08,.92),(0,y,1.96),WHITE,bevel=.03); b.box((W-.56,.10,.78),(0,y+s*.01,1.96),mat='Glass',bevel=.03)
        b.box((.05,.12,.80),(0,y+s*.012,1.96),WHITE)
        b.box((1.15,.10,.26),(0,y+s*.02,2.58),DARK,bevel=.03); b.box((.95,.12,.13),(0,y+s*.025,2.58),mat='Glow')
        for x in(-.68,.68):
            b.cyl(.20,.10,(x,y+s*.03,.90),WHITE,rot=(90,0,0),seg=18,bevel=.02); b.cyl(.145,.13,(x,y+s*.035,.90),mat='Glow',rot=(90,0,0),seg=16)
        b.cyl(.17,.05,(0,y+s*.03,.88),trim,rot=(90,0,0),seg=18); b.box((.20,.07,.07),(0,y+s*.04,.88),stripe,bevel=.02)
        b.box((W+.02,.22,.20),(0,y+s*.03,.44),DARK,bevel=.05)
        for k in range(-3,4): b.box((.13,.23,.12),(k*.27,y+s*.035,.44),MUST if k%2 else DARK,rot=(0,28,0))
    b.box((W-.3,L-.6,.28),(0,Y,.24),DARK,mat='Palette')
    for y in(1.6,3.2,8.8,10.4):
        for s in(-1,1): b.cyl(.27,.12,(s*.72,y,.28),'#4b4a5c',rot=(0,90,0),seg=16,mat='Palette'); b.cyl(.12,.14,(s*.72,y,.28),RAIL,rot=(0,90,0),seg=10,mat='Palette')
    b.ao(1.1,16); return b.done(c,loc)

def flatcar(c,loc):
    """cargo wagon, same roof height as the trams, loaded with crates"""
    b=Build('Wagon'); L=12.;H=2.9
    b.box((2.1,L-.1,.28),(0,L/2,.62),DEEP,bevel=.04,mat='Paint'); b.box((1.7,L-.6,.2),(0,L/2,.40),DARK)
    for y in(1.4,2.8,9.2,10.6):
        for s in(-1,1): b.cyl(.27,.12,(s*.72,y,.28),'#4b4a5c',rot=(0,90,0),seg=16)
    for i,(col,tr) in enumerate(((TEAL,CREAM),(MUST,CORAL),(CORAL,CREAM))):
        y=.2+i*3.92+1.9
        b.box((2.02,3.76,H-.80),(0,y,(.78+H)/2),col,bevel=.05,mat='Paint')
        for k in range(8):
            for s in(-1,1): b.box((.06,.20,H-1.12),(s*1.015,y-1.55+k*.443,(.78+H)/2),col,bevel=.015,mat='Paint')
        for k in range(5):
            for s in(-1,1): b.box((.2,.05,H-1.12),(-.76+k*.38,y+s*1.885,(.78+H)/2),col,mat='Paint',bevel=.012)
        for s in(-1,1):
            b.cyl(.42,.05,(s*1.05,y,1.86),tr,rot=(0,90,0),seg=22); b.ball((.03,.27,.18),(s*1.075,y,1.92),MUST if col!=MUST else WHITE,u=12,v=8); b.box((.04,.54,.06),(s*1.075,y,1.70),DARK)
        b.box((1.7,3.4,.05),(0,y,H-.005),STONE2)
        for k in range(4): b.box((1.6,.1,.03),(0,y-1.3+k*.87,H+.02),PAVE2)
    b.ao(1.1,16); return b.done(c,loc)

def ramp(c,loc):
    b=Build('Ramp'); L=5.2;H=2.9                    # climbs from y=-L to y=0
    b.prism([(-L,.0),(-L,.09),(0,H),(0,H-.24),(-L+.45,.0)],2.1,(0,0,0),WOOD,axis='X')
    n=13
    a=math.degrees(math.atan2(H-.09,L))
    for i in range(n):
        t=(i+.5)/n; b.box((2.06,.36,.07),(0,-L+L*t,.09+(H-.09)*t+.02),CREAM if i%2 else CORAL,rot=(a,0,0),bevel=.015,mat='Paint')
    for s in(-1,1):
        b.prism([(-L,.0),(-L,.20),(0,H+.13),(0,H-.12),(-L+.4,.0)],.09,(s*1.05,0,0),TEAL,axis='X',bevel=.015,mat='Paint')
        for y in(-.15,-1.5,-2.9): z=.09+(H-.09)*(1+y/L); b.box((.13,.13,z-.1),(s*.9,y,z/2-.05),WOOD2)
        b.box((.08,2.3,.10),(s*.9,-1.1,1.0),WOOD2,rot=(28,0,0))
    b.box((1.8,.1,.14),(0,-.15,1.4),WOOD2)
    b.ao(1.1,16); return b.done(c,loc)

# ---------------------------------------------------------------- obstacles
def barrier_low(c,loc):
    b=Build('BarrierLow')       # jump it
    for s in(-1,1):
        b.box((.10,.55,.10),(s*.85,0,.05),DARK,bevel=.02); b.box((.10,.10,.95),(s*.85,0,.50),WHITE,bevel=.02,mat='Paint')
        b.ball(.11,(s*.85,0,1.04),mat='Glow',u=10,v=8)
    for z,h in((.76,.30),(.33,.20)):
        b.box((2.0,.09,h),(0,0,z),WHITE,bevel=.02,mat='Paint')
        for k in range(5):
            x=-.8+k*.4; u=h/2-.006; b.prism([(x-.17,z-u),(x+.03,z-u),(x+.17,z+u),(x-.03,z+u)],.105,(0,0,0),CORAL,mat='Paint')
    b.ao(1.1,16); return b.done(c,loc)
def crates(c,loc):
    b=Build('Crates')           # also a jump, market flavour
    R=random.Random(4)
    for x,col,fr in((-.56,WOOD,'#ff7a2e'),(.52,'#b87a48','#e6313f')):
        b.box((.98,.72,.10),(x,0,.10),WOOD2)
        for z in(.22,.42,.62):
            for s in(-1,1): b.box((1.0,.05,.15),(x,s*.36,z),col,bevel=.012)
            for s in(-1,1): b.box((.05,.72,.15),(x+s*.49,0,z),col,bevel=.012)
        for sx in(-1,1):
            for sy in(-1,1): b.box((.09,.09,.72),(x+sx*.46,sy*.33,.38),WOOD2)
        b.box((.92,.66,.1),(x,0,.60),WOOD2)
        for i in range(4):
            for j in range(3): b.ico(.135,(x-.33+i*.22,-.21+j*.21,.70+R.uniform(-.02,.05)),fr,sub=1); 
        for i in range(3): b.ico(.135,(x-.22+i*.22,R.uniform(-.1,.1),.84),fr,sub=1); b.box((.02,.02,.05),(x-.22+i*.22,0,.97),LEAF)
    b.ao(1.1,16); return b.done(c,loc)
def barrier_high(c,loc):
    b=Build('BarrierHigh')      # roll under it: a hanging shop sign on posts
    for s in(-1,1):
        b.box((.34,.5,.12),(s*1.0,0,.06),DARK,bevel=.03); b.box((.13,.13,2.55),(s*1.0,0,1.30),TEAL,bevel=.03,mat='Paint'); b.ball(.12,(s*1.0,0,2.64),mat='Gold',u=10,v=8)
    b.box((2.2,.11,.11),(0,0,2.42),TEAL,bevel=.02,mat='Paint')
    for x in(-.7,.7): b.cyl(.018,.3,(x,0,2.25),RAIL,seg=6)
    b.box((1.84,.16,1.12),(0,0,1.60),CREAM,bevel=.06,seg=2,mat='Paint'); b.box((1.86,.12,.16),(0,0,1.10),CORAL,bevel=.03,mat='Paint'); b.box((1.86,.12,.16),(0,0,2.10),CORAL,bevel=.03,mat='Paint')
    for s in(-1,1):              # steaming bowl on both faces, and a "duck" arrow
        y=s*.085
        b.prism([(-.42,1.66),(.42,1.66),(.30,1.36),(-.30,1.36)],.05,(0,y,0),CORAL,mat='Paint'); b.box((1.0,.06,.07),(0,y,1.68),DARK,bevel=.01)
        for x in(-.22,0,.22): b.tube([(x,y,1.77),(x+.05,y,1.84),(x-.03,y,1.91),(x+.02,y,1.98)],.024,TEAL,seg=6)
        for x in(-.7,.7): b.prism([(x-.12,1.62),(x+.12,1.62),(x,1.42)],.05,(0,y,0),CORAL,mat='Paint')
    b.ao(1.1,16); return b.done(c,loc)
def kiosk(c,loc):
    b=Build('Kiosk')            # dodge it: a full height bun stall
    b.box((2.0,1.5,1.0),(0,.75,.52),TEAL,bevel=.05,mat='Paint'); b.box((2.14,1.64,.10),(0,.75,1.06),CREAM,bevel=.03)
    for i in range(5): b.box((.2,.03,.82),(-.8+i*.4,-.005,.52),CREAM,mat='Paint')
    for sx in(-1,1):
        for y in(.08,1.42): b.box((.08,.08,1.5),(sx*.95,y,1.8),WHITE,bevel=.01)
    b.box((1.9,.08,1.4),(0,1.40,1.75),DEEP)
    for i in range(8):
        x=-1.05+(i+.5)*2.1/8; b.prism([(-.35,2.36),(1.55,2.80),(1.55,2.88),(-.35,2.46)],2.1/8,(x,0,0),CORAL if i%2 else WHITE,axis='X',mat='Paint'); b.cyl(2.1/16,.05,(x,-.35,2.36),CORAL if i%2 else WHITE,rot=(90,0,0),seg=10,mat='Paint')
    for x in(-.5,.35):
        for k in range(2): b.cyl(.30,.17,(x,.6,1.20+k*.19),WOOD,seg=18,bevel=.02)
        for a in range(5): b.ball((.10,.10,.075),(x+.15*math.cos(a*1.256),.6+.15*math.sin(a*1.256),1.53),CREAM,u=10,v=7)
    b.cyl(.10,.22,(.82,.45,1.22),CORAL,seg=10)
    b.ball(.10,(-.7,.35,2.2),mat='Glow',u=10,v=8); b.ball(.10,(.7,.35,2.2),mat='Glow',u=10,v=8)
    b.ao(1.1,16); return b.done(c,loc)

# ---------------------------------------------------------------- pickups
def pickups(c):
    b=Build('Coin',mat='Gold'); b.cyl(.34,.09,(0,0,0),rot=(90,0,0),seg=28,bevel=.025)
    for s in(-1,1): b.torus(.265,.022,(0,s*.045,0),rot=(90,0,0),seg=28,ring=6); b.ball((.15,.028,.105),(0,s*.048,.035),u=14,v=8); b.box((.27,.05,.035),(0,s*.045,-.105),bevel=.01)
    b.done(c,(0,-6,1))
    b=Build('Magnet',mat='Paint'); b.torus(.26,.10,(0,0,.05),CORAL,rot=(90,0,0),arc=180,seg=16,ring=10)
    for s in(-1,1): b.cyl(.10,.22,(s*.26,0,-.06),CORAL,seg=14); b.cyl(.102,.13,(s*.26,0,-.23),mat='Chrome',seg=14)
    b.done(c,(1.5,-6,1))
    b=Build('Shield',mat='Paint'); q=[(-.33,.28),(0,.40),(.33,.28),(.31,-.06),(.18,-.28),(0,-.42),(-.18,-.28),(-.31,-.06)]
    b.prism(q,.16,(0,0,0),TEAL,bevel=.04); b.prism([(x*.72,z*.72) for x,z in q],.20,(0,0,0),CREAM,bevel=.02); b.prism([(x*.45,z*.45) for x,z in q],.24,(0,0,0),TEAL,bevel=.02); b.done(c,(3,-6,1))
    b=Build('Double',mat='Paint'); st=[(math.sin(i*math.pi/5)*(.42 if i%2==0 else .21),math.cos(i*math.pi/5)*(.42 if i%2==0 else .21)) for i in range(10)]
    b.prism(st,.16,(0,0,0),MUST,bevel=.035)
    for s in(-1,1):
        for r in(-45,45): b.box((.30,.05,.07),(0,s*.085,-.01),WHITE,rot=(0,r,0),bevel=.01)
    b.done(c,(4.5,-6,1))
    b=Build('GliderIcon',mat='Paint'); kite(b,.30); b.done(c,(6,-6,1))
    b=Build('Glider',mat='Paint'); kite(b,1.0)
    b.tube([(-.62,.0,0),(.62,.0,0)],.026,DARK,seg=8)
    for s in(-1,1): b.tube([(s*.5,0,0),(s*.95,.05,.80)],.018,WHITE,seg=6); b.tube([(s*.5,0,0),(s*.12,-.35,.86)],.014,WHITE,seg=6)
    b.done(c,(9,-6,1))
    b=Build('LunchBox',mat='Paint')          # mystery parcel
    b.box((.52,.40,.34),(0,0,-.05),CORAL,bevel=.05,seg=2); b.box((.56,.44,.10),(0,0,.14),CREAM,bevel=.03); b.box((.10,.45,.36),(0,0,-.04),TEAL,bevel=.01); b.box((.10,.46,.05),(0,0,.19),TEAL,bevel=.01)
    for s in(-1,1): b.torus(.085,.03,(s*.09,0,.25),TEAL,rot=(90,s*25,0),seg=12,ring=6)
    b.done(c,(12,-6,1))
def kite(b,k):
    """paper-wing glider"""
    P=lambda x,y,z:(x*k,y*k,z*k); n=6
    for s in(-1,1):
        t=bmesh.new(); top=[];bot=[]
        for i in range(n+1):
            u=i/n; x=s*1.55*u; z=.92+.20*math.sin(u*math.pi*.9)-.10*u; f=.62-.50*u*u; r=-.62+.12*u
            for th,l in((.03,top),(-.03,bot)): l.append([t.verts.new(P(x,f,z+th)),t.verts.new(P(x,(f+r)/2,z+.07+th)),t.verts.new(P(x,r,z-.02+th))])
        def quad(*v):
            try:t.faces.new(v)
            except ValueError:pass
        for i in range(n):
            for A in(top,bot):
                for j in(0,1): quad(A[i][j],A[i+1][j],A[i+1][j+1],A[i][j+1])
            quad(top[i][0],top[i+1][0],bot[i+1][0],bot[i][0]); quad(top[i][2],top[i+1][2],bot[i+1][2],bot[i][2])
        quad(top[n][0],top[n][1],bot[n][1],bot[n][0]); quad(top[n][1],top[n][2],bot[n][2],bot[n][1])
        bmesh.ops.recalc_face_normals(t,faces=t.faces)
        def col(co,s=s): return [CORAL,WHITE,MUST][0 if abs(co.x)/k<.55 else 1 if abs(co.x)/k<1.05 else 2]
        # flat colour per panel
        t2=t; cols={}
        b.add(t2,lambda co:col(co),angle=30)
    b.tube([P(0,.66,.93),P(0,0,1.0),P(0,-.66,.92)],.035*k,TEAL,seg=8)

# ---------------------------------------------------------------- ground and town
TOWNP=dict(base='#d3bd97',bed='#b9a07a',ties=['#94623d','#a06c44','#8b5a37'],pave=['#e0cca6','#d9c49c','#e6d4b1'],curb='#f3e6cb',walk=PAVE,tiles=['#dcc9a5','#d2bd96','#e3d2b0','#d8c39e'],ca=CORAL,cb=CREAM)
def track(c,loc,name='Track',p=TOWNP,style='town'):
    """one 12 m slab: three pairs of rails, planted sleepers, pavements"""
    b=Build(name); L=12.; R=random.Random(2); gl='Paint' if style=='market' else 'Palette'
    b.box((8.2,L,.30),(0,L/2,-.17),p['base'])
    for x in(-2.5,0,2.5):
        b.box((1.72,L,.05),(x,L/2,-.015),p['bed'])
        for i in range(16): b.box((1.62,.30,.07),(x,.375+i*.75,.02),R.choice(p['ties']),bevel=.02)
        for s in(-1,1): b.box((.09,L,.10),(x+s*.60,L/2,.085),RAIL,mat='Chrome')
    for x in(-1.25,1.25):
        if style in('town','market'):
            for i in range(8): b.box((.62,1.44,.05),(x,.75+i*1.5,-.005),R.choice(p['pave']),bevel=.02,mat=gl)
        else:
            for i in range(14): b.ico((R.uniform(.12,.26),R.uniform(.16,.4),R.uniform(.03,.07)),(x+R.uniform(-.2,.2),R.uniform(.3,11.7),.0),R.choice(p['pave']),sub=1,jit=.15)
    for s in(-1,1):
        b.box((.32,L,.34),(s*4.18,L/2,.0),p['curb'],bevel=.04); b.box((4.1,L,.28),(s*6.35,L/2,.0),p['walk'])
        if style in('town','market'):
            for i in range(8):
                for j in range(3): b.box((1.2,1.42,.05),(s*(4.95+j*1.27),.75+i*1.5,.145),R.choice(p['tiles']),bevel=.02,mat=gl)
        if style=='town':
            for i in range(4): b.box((.34,1.4,.02),(s*4.18,1.5+i*3,.17),p['ca'] if i%2 else p['cb'])
        if style=='market': b.box((.07,L,.05),(s*4.06,L/2,.17),p['ca'] if s<0 else p['cb'],mat='Neon')
        if style=='canyon':
            for i in range(17): b.ico((R.uniform(.12,.5),R.uniform(.15,.6),R.uniform(.05,.2)),(s*R.uniform(4.7,8.0),R.uniform(.5,11.5),.14),R.choice(p['tiles']),sub=1,jit=.2)
            for i in range(6): b.box((.36,1.7,.12),(s*4.18,1+i*2,.17),R.choice(p['ties']),bevel=.03)
        if style=='snow':
            for i in range(13): b.ico((R.uniform(.35,.7),R.uniform(.7,1.3),R.uniform(.14,.34)),(s*R.uniform(4.25,4.5),.5+i*.92,.10),p['tiles'][i%3],sub=2,jit=.05)
            for i in range(7): b.ico((R.uniform(.6,1.2),R.uniform(.8,1.5),R.uniform(.08,.2)),(s*R.uniform(5.4,7.8),R.uniform(1,11),.12),p['tiles'][i%3],sub=2,jit=.05)
    return b.done(c,loc)

def window(b,y,z,w=.85,h=1.2,sh=None,box=False,arch=False):
    b.box((.12,w+.22,h+.22),(.02,y,z),WHITE,bevel=.02); b.box((.14,w,h),(.03,y,z),mat='Glass')
    b.box((.17,.06,h),(.03,y,0+z),WHITE); b.box((.17,w,.06),(.03,y,z+.08),WHITE)
    if arch: b.cyl(w/2+.11,.12,(.02,y,z+h/2+.03),WHITE,rot=(0,90,0),seg=16); b.cyl(w/2,.14,(.03,y,z+h/2+.03),mat='Glass',rot=(0,90,0),seg=16)
    if sh:
        for s in(-1,1):
            b.box((.07,w*.52,h+.14),(.07,y+s*(w*.78+.06),z),sh,bevel=.015)
            for k in range(4): b.box((.03,w*.40,.05),(.115,y+s*(w*.78+.06),z-h*.36+k*h*.24),CREAM)
    b.box((.26,w+.36,.09),(.09,y,z-h/2-.13),WHITE,bevel=.02)
    if box:
        b.box((.28,w+.1,.22),(.22,y,z-h/2+.0),TERRA,bevel=.03)
        R=random.Random(y*7+z)
        for k in range(5): b.ico(.13,(.24,y-w*.42+k*w*.21,z-h/2+.17),R.choice([LEAF,LEAF2]),sub=1); b.ico(.075,(.31,y-w*.42+k*w*.21+R.uniform(-.04,.04),z-h/2+.27),R.choice([PINK,CORAL,MUST,WHITE]),sub=1)

def awning(b,y,w,z,c1,c2=WHITE,d=1.15):
    n=max(6,int(w/.42)); s=w/n
    for i in range(n):
        yy=y-w/2+s*(i+.5); col=c1 if i%2 else c2
        b.prism([(0,z+.42),(d,z),(d,z-.05),(0,z+.35)],s,(0,yy,0),col,axis='Y',mat='Paint'); b.cyl(s/2,.04,(d-.02,yy,z-.03),col,rot=(0,90,0),seg=10,mat='Paint')
def shop(b,y,w,col,sign,aw):
    b.box((.14,w,2.5),(.03,y,1.42),col,bevel=.03,mat='Paint')
    b.box((.17,w*.52,1.45),(.04,y-w*.17,1.55),WHITE,bevel=.02); b.box((.19,w*.52-.16,1.3),(.045,y-w*.17,1.55),mat='Glass')
    b.box((.17,.95,2.1),(.04,y+w*.31,1.2),WHITE,bevel=.02); b.box((.19,.80,1.95),(.045,y+w*.31,1.17),sign,mat='Paint'); b.box((.21,.52,.9),(.045,y+w*.31,1.55),mat='Glass'); b.ball(.05,(.17,y+w*.31-.3,1.1),mat='Gold',u=8,v=6)
    b.box((.16,w*.8,.42),(.10,y,3.02),sign,bevel=.04,mat='Paint')
    R=random.Random(int(w*100)); x=y-w*.30
    while x<y+w*.28: q=R.uniform(.16,.34); b.box((.05,q,.15),(.19,x+q/2,3.02),CREAM,bevel=.01); x+=q+.09
    awning(b,y,w*.92,2.42,aw)
def tileroof(b,D,W,z,h,col,col2):
    """gable along Y, scalloped with ribs"""
    b.prism([(.40,z),(-D/2,z+h),(-D-.40,z),(-D-.40,z-.12),(.40,z-.12)],W+.5,(0,0,0),col,axis='Y',bevel=.03)
    n=int(W/.42); a=math.atan2(h,D/2+.40); L=math.hypot(h,D/2+.40)
    for i in range(n+1):
        y=-W/2-.12+i*(W+.24)/n; b.cyl(.075,L-.05,((.40-D/2)/2,y,z+h/2+.03),col2,seg=6,rot=(0,-(90-math.degrees(a)),0))
    b.cyl(.13,W+.5,(-D/2,0,z+h+.02),col2,rot=(90,0,0),seg=8)
def house(c,name,loc,W,floors,wall,trim,shut,roof='gable',shp=(TEAL,CORAL,CORAL),balc=None,seed=1,arch=False):
    b=Build(name); D=5.; g=3.35; fh=2.55; H=g+floors*fh+.35; R=random.Random(seed)
    b.box((D,W,H),(-D/2,0,H/2),wall,bevel=.06); b.box((.16,W+.06,.34),(.02,0,.17),STONE2,bevel=.03)
    b.box((.2,W+.12,.16),(.05,0,g+.05),trim,bevel=.04)
    for s in(-1,1):
        for k in range(int(H/.62)): b.box((.10,.34 if k%2 else .24,.50),(.015,s*(W/2-.13),.62+k*.62),trim,bevel=.03)
    shop(b,0,W-1.1,*shp)
    n=2 if W<7 else 3
    for f in range(floors):
        z=g+f*fh+1.42
        for i in range(n):
            y=(i-(n-1)/2)*(W-1.2)/n
            if balc==f and i==(n//2 if n==3 else 0):
                b.box((.14,1.15,2.0),(.03,y,z-.18),WHITE,bevel=.02); b.box((.16,.95,1.85),(.04,y,z-.2),mat='Glass'); b.box((.19,.06,1.85),(.03,y,z-.2),WHITE)
                b.box((.95,2.0,.14),(.47,y,z-1.2),WHITE,bevel=.03)
                for k in range(9): b.cyl(.022,.8,(.88,y-.92+k*.23,z-.76),DARK,seg=5)
                for s in(-1,1):
                    for k in range(3): b.cyl(.022,.8,(.25+k*.24,y+s*.94,z-.76),DARK,seg=5)
                    b.box((.85,.05,.05),(.46,y+s*.94,z-.35),DARK)
                b.box((.06,1.94,.05),(.88,y,z-.35),DARK)
                for k in range(4): b.ico((.17,.17,.20),(.70,y-.66+k*.44,z-.92),[LEAF,LEAF2][k%2],sub=1); b.ico(.08,(.80,y-.66+k*.44,z-.76),[PINK,CORAL][k%2],sub=1)
            else: window(b,y,z,sh=shut,box=R.random()<.5,arch=arch)
    b.box((.5,W+.36,.20),(-.02,0,H-.04),trim,bevel=.06)
    if roof=='gable':
        tileroof(b,D,W,H+.1,1.5,TERRA,TERRA2); b.box((.55,.55,1.3),(-1.2,W*.27,H+1.2),wall,bevel=.03); b.box((.68,.68,.14),(-1.2,W*.27,H+1.9),trim,bevel=.03)
    elif roof=='flat':
        for s in(0,1): b.box((.18,W+.1,.75),(-.05-s*(D-.12),0,H+.35),wall,bevel=.04)
        for s in(-1,1): b.box((D,.18,.75),(-D/2,s*(W/2-.05),H+.35),wall,bevel=.04)
        b.box((.32,W+.24,.12),(-.05,0,H+.76),trim,bevel=.04)
        b.cyl(.75,1.2,(-2.6,-W*.2,H+1.4),TEAL,seg=16,bevel=.05); b.cyl(.85,.4,(-2.6,-W*.2,H+2.2),DEEP,r2=.05,seg=16)
        for a in range(4): b.box((.09,.09,.9),(-2.6+.5*math.cos(a*1.57+.78),-W*.2+.5*math.sin(a*1.57+.78),H+.4),DARK)
        b.box((1.6,1.8,.06),(-2.0,W*.24,H+1.7),CORAL,rot=(0,-9,0))
        for x,y in((-1.3,.9),(-2.7,.9),(-1.3,-.9),(-2.7,-.9)): b.box((.07,.07,1.7),(x,W*.24+y*.85,H+.85),WHITE)
    elif roof=='step':
        for k,(w,h) in enumerate(((.95,.55),(.66,.55),(.36,.55))): b.box((.34,W*w,h),(-.08,0,H+.27+k*.55),wall,bevel=.04); b.box((.42,W*w+.12,.12),(-.08,0,H+.57+k*.55),trim,bevel=.03)
        b.cyl(.30,.10,(.10,0,H+.9),trim,rot=(0,90,0),seg=18); b.cyl(.22,.13,(.10,0,H+.9),mat='Glass',rot=(0,90,0),seg=18)
        tileroof(b,D,W-.3,H+.05,1.35,TERRA,TERRA2)
    b.shade(0,2.4,.84).split(1.9).ao(1.6); return b.done(c,loc)

def props(c,X):
    out=[]
    def D(b,**k):
        if b.name not in('Cloud','Bunting','Island','Lighthouse'): b.ao(1.0,14)
        o=b.done(c,(X[0],X[1],0),**k); X[0]+=4; return o
    b=Build('Lamp'); b.cyl(.17,.35,(0,0,.3),DEEP,r2=.11,seg=10); b.cyl(.055,3.6,(0,0,2.1),DEEP,seg=8); b.torus(.32,.035,(.32,0,3.85),DEEP,rot=(90,0,0),arc=180,seg=10,ring=6); b.ball((.2,.2,.24),(.64,0,3.62),mat='Glow',u=12,v=8); b.cyl(.24,.14,(.64,0,3.84),DEEP,r2=.06,seg=12); D(b)
    b=Build('Pole'); b.cyl(.15,.4,(0,0,.3),DARK,seg=10); b.cyl(.075,6.6,(0,0,3.4),'#44566b',seg=8); b.cyl(.045,4.6,(2.3,0,6.35),'#44566b',rot=(0,90,0),seg=6); b.tube([(.05,0,5.4),(.9,0,6.3)],.03,'#44566b',seg=5)
    b.box((.12,.12,.2),(4.2,0,6.2),CORAL); D(b)
    b=Build('Palm'); pts=[(.0,0,.1),(.06,.0,1.3),(.2,0,2.6),(.45,0,3.8),(.8,0,4.8)]; b.tube(pts,[.20,.16,.14,.12,.12],WOOD,seg=8)
    for i in range(13): t=i/13; p=Vector(pts[int(t*4)]).lerp(Vector(pts[int(t*4)+1]),t*4%1); b.torus(.165-.045*t,.03,p,WOOD2,seg=8,ring=4)
    for k in range(9):
        a=k*2*math.pi/9; t=bmesh.new(); prev=None; n=7
        for i in range(n+1):
            u=i/n; r=2.0*u; z=4.85+.55*math.sin(u*2.4)-1.55*u*u; w=.34*math.sin(min(1,u*1.15+.12)*math.pi)**.7 if u<1 else .02
            c0,s0=math.cos(a),math.sin(a); f=lambda q,dz:t.verts.new((.82+r*c0-q*s0,r*s0+q*c0,z+dz)); row=(f(-w,-.13),f(0,0),f(w,-.13))
            if prev: t.faces.new((prev[0],prev[1],row[1],row[0])); t.faces.new((prev[1],prev[2],row[2],row[1]))
            prev=row
        cc=[LEAF,LEAF2,'#4fae55'][k%3]; t2=t.copy(); bmesh.ops.reverse_faces(t2,faces=t2.faces); b.add(t,cc); b.add(t2,LEAF)
    for k in range(3): b.ico(.14,(.82+.17*math.cos(k*2.1),.17*math.sin(k*2.1),4.68),WOOD2,sub=1)
    D(b,weighted=False)
    b=Build('Tree'); b.box((1.1,1.1,.5),(0,0,.38),CREAM,bevel=.06); b.cyl(.13,1.7,(0,0,1.35),WOOD2,r2=.09,seg=8)
    for p,r,cc in(((0,0,2.7),.95,LEAF),((.45,.35,3.25),.68,LEAF2),((-.45,-.2,3.3),.70,'#4fae55'),((.05,-.45,3.75),.55,LEAF2)): b.ico(r,p,cc,sub=2,jit=.06)
    R=random.Random(3)
    for k in range(14): a=R.uniform(0,6.28);h=R.uniform(-.4,.8);r=.93*math.cos(h); b.ico(.10,(r*math.cos(a),r*math.sin(a),2.7+.93*math.sin(h)),MUST,sub=1)
    D(b,weighted=False)
    b=Build('Bench')
    for y in(-.7,.7): b.box((.5,.08,.45),(0,y,.36),DEEP,bevel=.02); b.box((.08,.08,.6),(-.24,y,.85),DEEP,rot=(0,-10,0))
    for k in range(3): b.box((.15,1.9,.06),(-.16+k*.18,0,.62),WOOD,bevel=.015)
    for k in range(2): b.box((.05,1.9,.15),(-.25-k*.03,0,.86+k*.2),WOOD,bevel=.015)
    D(b)
    b=Build('Cafe'); b.cyl(.42,.06,(0,0,.92),CREAM,seg=18,bevel=.015); b.cyl(.05,.8,(0,0,.52),DARK,seg=8); b.cyl(.28,.05,(0,0,.16),DARK,seg=12); b.cyl(.035,2.5,(0,0,1.6),WHITE,seg=8)
    t=bmesh.new(); 
    n=12; ap=t.verts.new((0,0,2.95)); ring=[t.verts.new((1.15*math.cos(2*math.pi*i/n),1.15*math.sin(2*math.pi*i/n),2.42)) for i in range(n)]; low=[t.verts.new((1.15*math.cos(2*math.pi*i/n),1.15*math.sin(2*math.pi*i/n),2.28)) for i in range(n)]
    t.free()
    for i in range(n):
        a0,a1=2*math.pi*i/n,2*math.pi*(i+1)/n; t=bmesh.new(); P=lambda r,a,z:t.verts.new((r*math.cos(a),r*math.sin(a),z)); A,B0,C0,D0,E0=P(0,0,2.95),P(1.15,a0,2.42),P(1.15,a1,2.42),P(1.15,a1,2.26),P(1.15,a0,2.26)
        t.faces.new((A,B0,C0)); t.faces.new((B0,E0,D0,C0)); t.faces.new((A,D0,E0)); b.add(t,TEAL if i%2 else WHITE,mat='Paint')
    for s in(-1,1): b.cyl(.21,.06,(0,s*.8,.62),CORAL,seg=14,bevel=.015); b.cyl(.04,.5,(0,s*.8,.38),DARK,seg=6); b.box((.36,.05,.4),(0,s*1.0,.88),CORAL,bevel=.02)
    b.cyl(.06,.12,(.12,.1,1.01),CORAL,seg=8); D(b,weighted=False)
    b=Build('Planter'); b.box((.55,1.7,.5),(0,0,.38),TERRA,bevel=.05); R=random.Random(9)
    for k in range(9): b.ico(R.uniform(.2,.3),(R.uniform(-.1,.1),-.7+k*.175,.72+R.uniform(0,.12)),R.choice([LEAF,LEAF2]),sub=1)
    for k in range(12): b.ico(.085,(R.uniform(-.25,.25),-.75+k*.136,.95+R.uniform(0,.12)),R.choice([PINK,MUST,WHITE,CORAL]),sub=1)
    D(b,weighted=False)
    b=Build('Railing')               # 12 m sea wall
    b.box((.5,12,.55),(0,0,.1),'#f3e6cb',bevel=.05)
    for k in range(6): b.box((.2,.2,1.0),(0,-5+k*2,.8),WHITE,bevel=.03); b.ball(.13,(0,-5+k*2,1.38),WHITE,u=10,v=8)
    for z in(.78,1.12): b.cyl(.035,12,(0,0,z),TEAL,rot=(90,0,0),seg=6)
    for k in range(3): 
        if k==1: b.torus(.26,.075,(.14,0,.85),CORAL,rot=(0,90,0),seg=16,ring=8); [b.box((.17,.17,.12),(.14,.26*math.cos(a*1.57),.85+.26*math.sin(a*1.57)),WHITE,rot=(-a*90,0,0)) for a in range(4)]
    D(b)
    for nm,h1,h2 in(('BoatA',CORAL,WHITE),('BoatB',TEAL,MUST)):
        b=Build(nm); 
        pts=[(0,2.6),(.62,1.3),(.80,-.4),(.70,-2.0),(-.70,-2.0),(-.80,-.4),(-.62,1.3)]
        t=bmesh.new(); top=[t.verts.new((x,y,.75+.35*max(0,y/2.6)**2)) for x,y in pts]; bot=[t.verts.new((x*.62,y*.86,-.1)) for x,y in pts]; t.faces.new(bot[::-1]); ins=[t.verts.new((x*.86,y*.93,.72+.35*max(0,y/2.6)**2)) for x,y in pts]; fl=[t.verts.new((x*.74,y*.85,.3)) for x,y in pts]
        m=len(pts)
        for i in range(m): j=(i+1)%m; t.faces.new((bot[i],bot[j],top[j],top[i])); t.faces.new((top[i],top[j],ins[j],ins[i])); t.faces.new((ins[i],ins[j],fl[j],fl[i]))
        t.faces.new(fl); bmesh.ops.recalc_face_normals(t,faces=t.faces); b.add(t,lambda co:h1 if co.z<.6 else h2,mat='Paint')
        if nm=='BoatA': b.cyl(.05,4.2,(0,.3,2.4),WOOD,seg=8); t=bmesh.new(); vs=[t.verts.new(p) for p in((.03,.2,4.3),(.03,.2,1.0),(.25,-1.9,1.1))]; v2=[t.verts.new((v.co.x-.04,v.co.y,v.co.z)) for v in vs]; t.faces.new(vs); t.faces.new(v2[::-1]); b.add(t,CREAM); b.box((.04,1.7,.06),(.05,-.75,1.0),WOOD)
        else: b.box((.95,1.1,1.0),(0,-.7,1.0),WHITE,bevel=.06); b.box((1.0,.6,.4),(0,-.6,1.2),mat='Glass'); b.box((1.1,1.3,.1),(0,-.7,1.55),CORAL,bevel=.03)
        D(b,weighted=False)
    b=Build('Lighthouse')
    b.ico((4.2,4.2,1.5),(0,0,-.4),'#a99a86',sub=2,jit=.12)
    z=.7
    for i in range(6): r=1.55-.13*i; b.cyl(r,1.8,(0,0,z+.9),CORAL if i%2 else WHITE,r2=r-.13,seg=24,mat='Paint'); z+=1.8
    b.cyl(1.15,.2,(0,0,z+.1),DEEP,seg=24,bevel=.04); b.cyl(.62,1.2,(0,0,z+.8),mat='Glow',seg=16)
    for k in range(8): b.box((.06,.06,1.2),(.66*math.cos(k*.785),.66*math.sin(k*.785),z+.8),DEEP)
    b.cyl(.95,.8,(0,0,z+1.8),CORAL,r2=.06,seg=24,mat='Paint'); b.ball(.12,(0,0,z+2.25),mat='Gold',u=8,v=6); D(b)
    # bunting that spans the street at 11 m, clear of the glider
    b=Build('Bunting'); n=22; W=17.
    q=[(-W/2+W*i/n,0,11.4-1.5*(1-(2*i/n-1)**2)) for i in range(n+1)]; b.tube(q,.03,WHITE,seg=5)
    cs=[CORAL,CREAM,TEAL,MUST,PINK]
    for i in range(n):
        x,_,z=q[i]; x2,_,z2=q[i+1]; b.prism([(x+.1,z-.02),(x2-.1,z2-.02),((x+x2)/2,(z+z2)/2-.72)],.03,(0,0,0),cs[i%5])
    D(b,weighted=False)
    b=Build('Cloud'); 
    for p,r in(((0,0,0),1.0),((1.0,.1,-.12),.78),((-1.05,0,-.15),.72),((.45,-.2,.42),.70),((-.5,.1,.35),.66),((1.7,0,-.3),.48),((-1.75,0,-.32),.45)): b.ico((r,r*.8,r*.72),p,WHITE,sub=2)
    D(b,weighted=False)
    b=Build('Island'); b.ico((14,8,5),(0,0,-1.2),'#78b06a',sub=2,jit=.12); b.ico((8,6,6.5),(6,2,-1),'#69a261',sub=2,jit=.12); b.ico((15.2,9,1.2),(0,0,-.6),'#f0dcae',sub=2,jit=.04)
    R=random.Random(5)
    for k in range(9): x=-9+k*2.1; b.box((1.3,1.3,1.6),(x,-5.6+abs(x)*.18,1.6),R.choice([CREAM,PINK,WHITE,MUST]),bevel=.05); b.cyl(1.05,.8,(x,-5.6+abs(x)*.18,2.8),TERRA,r2=.02,seg=4,rot=(0,0,45))
    D(b,weighted=False)
    return out

def gull(c,loc):
    """body plus two hinged wings, flapped by the game"""
    G=bpy.data.objects.new('Gull',None); c.objects.link(G); G.location=loc
    b=Build('GullBody'); b.ball((.19,.42,.18),(0,0,0),WHITE,u=14,v=10); b.ball((.15,.16,.15),(0,.42,.12),WHITE,u=12,v=9); b.cyl(.055,.24,(0,.64,.09),'#ff9a1f',r2=.008,seg=8,rot=(-90,0,0)); b.ball((.022,.022,.022),(0,.68,.03),'#e8412c',u=6,v=5)
    for s in(-1,1): b.ball(.03,(s*.115,.49,.17),DARK,u=8,v=6); b.box((.13,.02,.02),(s*.12,.50,.21),DARK,rot=(0,s*24,0)); b.tube([(s*.07,-.18,-.15),(s*.07,-.38,-.17)],.018,'#ff9a1f',seg=5)
    b.box((.24,.36,.035),(0,-.52,.03),'#c9d3dd',taper=(.8,1),bevel=.01); o=b.done(c); o.parent=G
    for s,n in((-1,'GullWingL'),(1,'GullWingR')):
        b=Build(n); P=[(0,.17),(s*.55,.22),(s*1.0,.02),(s*1.32,-.26),(s*.85,-.20),(s*.45,-.20),(0,-.20)]; 
        b.prism(P if s>0 else P[::-1],.045,(0,0,0),'#c9d3dd',axis='Z',bevel=.012); b.prism([(s*.93,.05),(s*1.34,-.27),(s*.95,-.215)],.055,(0,0,0),DARK,axis='Z'); w=b.done(c,(s*.13,.06,.07)); w.parent=G
    return G

def build(coll):
    mats(); X={}
    def C(n): c=bpy.data.collections.new(n); coll.children.link(c); return c
    t=C('Trams and ramp'); tram(t,'TramTeal',TEAL,CREAM,MUST,(-3.5,0,0)); tram(t,'TramCoral',CORAL,CREAM,DEEP,(0,0,0)); tram(t,'TramMustard',MUST,CREAM,CORAL,(3.5,0,0)); flatcar(t,(7,0,0)); ramp(t,(10.5,8,0))
    o=C('Obstacles'); barrier_low(o,(-3.5,-3,0)); crates(o,(-.5,-3,0)); barrier_high(o,(2.5,-3,0)); kiosk(o,(5.5,-3,0))
    pickups(C('Pickups')); track(C('Track'),(18,0,0)); import maps; maps.build(coll)
    h=C('Buildings'); y=26
    house(h,'HouseCoral',(0,y,0),6.0,2,'#ff8a70',CREAM,TEAL,'gable',(CREAM,TEAL,TEAL),balc=None,seed=1)
    house(h,'HouseCream',(0,y+9,0),7.6,2,'#fff0d2',CORAL,DEEP,'flat',(TEAL,CORAL,CORAL),balc=1,seed=2)
    house(h,'HousePink',(0,y+18,0),6.0,3,'#ffb3bf',WHITE,'#d5476a','step',(CREAM,'#d5476a','#d5476a'),balc=1,seed=3,arch=True)
    house(h,'HouseTeal',(0,y+27,0),6.4,1,'#5cc4bd',CREAM,CORAL,'gable',(MUST,DEEP,MUST),balc=0,seed=4)
    house(h,'HouseMustard',(0,y+36,0),7.6,3,'#ffcf5c',WHITE,TEAL,'gable',(CREAM,CORAL,TEAL),balc=2,seed=5)
    house(h,'HouseSky',(0,y+45,0),6.0,2,'#9fdcee',WHITE,NAVY,'step',(WHITE,NAVY,NAVY),balc=None,seed=6,arch=True)
    p=C('Props'); props(p,[18,-6]); gull(p,(14,-10,1.5))
