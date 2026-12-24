"""Small modelling kit on top of bmesh: coloured, weighted, bevelled primitives."""
import bpy, bmesh, math
from mathutils import Matrix, Vector, Euler

def lin(h):
    h=h.lstrip('#'); h=''.join(x*2 for x in h) if len(h)==3 else h; c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1.0,)

MATS={}
def material(name,color=None,rough=.7,metal=0.,emit=0.):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); m.use_nodes=True
    nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if color is None:
        a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; a.location=(-300,200)
        nt.links.new(a.outputs['Color'],b.inputs['Base Color'])
        if name=='Neon': nt.links.new(a.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.2
    else:
        b.inputs['Base Color'].default_value=lin(color); m.diffuse_color=lin(color)
    if emit:
        b.inputs['Emission Color'].default_value=lin(color or '#ffe2a0'); b.inputs['Emission Strength'].default_value=emit
    MATS[name]=m; return m

def trs(loc=(0,0,0),rot=(0,0,0),scale=(1,1,1)):
    return Matrix.LocRotScale(Vector(loc),Euler([math.radians(a) for a in rot]),Vector(scale))

class Build:
    def __init__(s,name,mat='Palette'):
        s.name=name; s.bm=bmesh.new(); s.col=s.bm.loops.layers.float_color.new('Col')
        s.df=s.bm.verts.layers.deform.new(); s.mats=[]; s.groups=[]; s.mat=mat; s.X=Matrix(); s.w=None
    def _m(s,n):
        if n not in s.mats: s.mats.append(n)
        return s.mats.index(n)
    def _g(s,n):
        if n not in s.groups: s.groups.append(n)
        return s.groups.index(n)
    def add(s,t,color='#ffffff',mat=None,M=Matrix(),w=None,angle=38):
        t.normal_update(); mi=s._m(mat or s.mat); M=s.X@M; flip=M.determinant()<0; w=w or s.w
        for e in t.edges:
            e.smooth = not (len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(angle))
        new={}
        for v in t.verts:
            n=s.bm.verts.new(M@v.co); new[v]=n
            if w:
                d=w(n.co) if callable(w) else {w:1.}
                for g,x in d.items():
                    if x>.001: n[s.df][s._g(g)]=x
        for f in t.faces:
            vs=[new[v] for v in f.verts]
            if flip: vs.reverse()
            try: nf=s.bm.faces.new(vs)
            except ValueError: continue
            nf.material_index=mi; nf.smooth=True
            for l in nf.loops:
                c=color(l.vert.co) if callable(color) else color
                l[s.col]=lin(c) if isinstance(c,str) else c
        for e in t.edges:
            if not e.smooth:
                ne=s.bm.edges.get((new[e.verts[0]],new[e.verts[1]]))
                if ne: ne.smooth=False
        t.free(); return s
    # --- primitives
    def box(s,size,loc=(0,0,0),color='#fff',bevel=0,seg=1,rot=(0,0,0),taper=None,**k):
        t=bmesh.new(); bmesh.ops.create_cube(t,size=1)
        for v in t.verts:
            if taper and v.co.z>0: v.co.x*=taper[0]; v.co.y*=taper[1]
            v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
        if bevel: bmesh.ops.bevel(t,geom=t.edges[:],offset=bevel,segments=seg,profile=.5,affect='EDGES',clamp_overlap=True)
        return s.add(t,color,M=trs(loc,rot),angle=50 if bevel else 30,**k)
    def ball(s,r,loc=(0,0,0),color='#fff',u=16,v=10,rot=(0,0,0),cut=None,**k):
        r=(r,)*3 if isinstance(r,(int,float)) else r
        t=bmesh.new(); bmesh.ops.create_uvsphere(t,u_segments=u,v_segments=v,radius=1)
        if cut is not None: bmesh.ops.delete(t,geom=[x for x in t.verts if x.co.z<cut-1e-4],context='VERTS')
        for x in t.verts: x.co=Vector((x.co.x*r[0],x.co.y*r[1],x.co.z*r[2]))
        return s.add(t,color,M=trs(loc,rot),angle=80,**k)
    def ico(s,r,loc=(0,0,0),color='#fff',sub=2,rot=(0,0,0),jit=0,**k):
        import random; R=random.Random(str(loc))
        r=(r,)*3 if isinstance(r,(int,float)) else r
        t=bmesh.new(); bmesh.ops.create_icosphere(t,subdivisions=sub,radius=1)
        for x in t.verts: q=1+R.uniform(-jit,jit); x.co=Vector((x.co.x*r[0]*q,x.co.y*r[1]*q,x.co.z*r[2]*q))
        return s.add(t,color,M=trs(loc,rot),angle=80,**k)
    def cyl(s,r1,h,loc=(0,0,0),color='#fff',r2=None,seg=16,rot=(0,0,0),bevel=0,caps=True,**k):
        t=bmesh.new(); bmesh.ops.create_cone(t,cap_ends=caps,cap_tris=False,segments=seg,radius1=r1,radius2=r1 if r2 is None else r2,depth=h)
        if bevel: bmesh.ops.bevel(t,geom=[e for e in t.edges if e.calc_face_angle(0)>1],offset=bevel,segments=1,profile=.5,affect='EDGES')
        return s.add(t,color,M=trs(loc,rot),angle=50,**k)
    def torus(s,R,r,loc=(0,0,0),color='#fff',seg=20,ring=8,rot=(0,0,0),arc=360,scale=(1,1,1),**k):
        t=bmesh.new(); n=seg if arc==360 else seg+1; g=[]
        for i in range(n):
            a=math.radians(arc)*i/seg
            g.append([t.verts.new(((R+r*math.cos(b))*math.cos(a),(R+r*math.cos(b))*math.sin(a),r*math.sin(b))) for b in [2*math.pi*j/ring for j in range(ring)]])
        for i in range(seg):
            A=g[i];B=g[(i+1)%n]
            for j in range(ring): t.faces.new((A[j],B[j],B[(j+1)%ring],A[(j+1)%ring]))
        if arc!=360: t.faces.new(g[0][::-1]); t.faces.new(g[-1])
        bmesh.ops.recalc_face_normals(t,faces=t.faces)
        return s.add(t,color,M=trs(loc,rot,scale),angle=60,**k)
    def tube(s,pts,rad,color='#fff',seg=10,flat=1,round_ends=True,**k):
        pts=[Vector(p) for p in pts]; rad=list(rad) if hasattr(rad,'__len__') else [rad]*len(pts)
        if round_ends:
            a=(pts[0]-pts[1]).normalized(); b=(pts[-1]-pts[-2]).normalized(); ra,rb=rad[0],rad[-1]
            pts=[pts[0]+a*ra*.9,pts[0]+a*ra*.6]+pts+[pts[-1]+b*rb*.6,pts[-1]+b*rb*.9]
            rad=[ra*.35,ra*.8]+rad+[rb*.8,rb*.35]
        t=bmesh.new(); rings=[]; up=None
        for i,p in enumerate(pts):
            d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
            if up is None: up=Vector((1,0,0)) if abs(d.x)<.8 else Vector((0,1,0))
            sx=(up-d*up.dot(d)).normalized(); up=sx; sy=d.cross(sx)
            rings.append([t.verts.new(p+(sx*math.cos(a)+sy*math.sin(a)*flat)*rad[i]) for a in [2*math.pi*j/seg for j in range(seg)]])
        for A,B in zip(rings,rings[1:]):
            for j in range(seg): t.faces.new((A[j],A[(j+1)%seg],B[(j+1)%seg],B[j]))
        t.faces.new(rings[0][::-1]); t.faces.new(rings[-1])
        return s.add(t,color,angle=75,**k)
    def prism(s,poly,depth,loc=(0,0,0),color='#fff',axis='Y',bevel=0,rot=(0,0,0),**k):
        """poly in (u,v): axis Y -> (x,z), axis X -> (y,z), axis Z -> (x,y)"""
        t=bmesh.new(); f=lambda u,v,d:{'Y':(u,d,v),'X':(d,u,v),'Z':(u,v,d)}[axis]
        a=[t.verts.new(f(u,v,-depth/2)) for u,v in poly]; b=[t.verts.new(f(u,v,depth/2)) for u,v in poly]
        t.faces.new(a); t.faces.new(b[::-1]); n=len(poly)
        for i in range(n): t.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n]))
        bmesh.ops.recalc_face_normals(t,faces=t.faces)
        if bevel: bmesh.ops.bevel(t,geom=t.edges[:],offset=bevel,segments=1,profile=.5,affect='EDGES',clamp_overlap=True)
        return s.add(t,color,M=trs(loc,rot),angle=40,**k)
    def shade(s,z0,z1,lo=.72):
        """soft contact darkening towards the ground, painted into the vertex colours"""
        for f in s.bm.faces:
            for l in f.loops:
                k=max(0,min(1,(l.vert.co.z-z0)/(z1-z0))); k=lo+(1-lo)*k; c=l[s.col]; l[s.col]=(c[0]*k,c[1]*k,c[2]*k,1)
        return s
    def split(s,limit=1.7):
        """cut long edges so baked shading has points to live on"""
        for _ in range(4):
            e=[e for e in s.bm.edges if e.calc_length()>limit and len(e.link_faces)==2]
            if not e: break
            bmesh.ops.subdivide_edges(s.bm,edges=e,cuts=1,use_grid_fill=True)
        return s
    def ao(s,reach=1.5,rays=22,ground=True,lo=.40):
        """bake ambient occlusion into the vertex colours: soft shade under sills, awnings and wheels"""
        import random; from mathutils.bvhtree import BVHTree
        s.bm.normal_update(); T=BVHTree.FromBMesh(s.bm); Q=random.Random(1); D=[]
        for i in range(rays):
            z=math.sqrt(1-(i+.5)/rays); a=i*2.39996; r=math.sqrt(1-z*z); D.append((r*math.cos(a),r*math.sin(a),z))
        skip={i for i,m in enumerate(s.mats) if m in('Glass','Glow','Neon')}; memo={}
        for f in s.bm.faces:
            if f.material_index in skip: continue
            c=f.calc_center_median()
            for l in f.loops:
                v=l.vert; n=v.normal if all(e.smooth for e in v.link_edges) else f.normal
                k=(v.index,round(n.x,1),round(n.y,1),round(n.z,1)); o=memo.get(k)
                if o is None:
                    p=v.co.lerp(c,.06)+n*.012; t=n.orthogonal().normalized(); b=n.cross(t); h=0
                    for x,y,z in D:
                        d=t*x+b*y+n*z; hit=T.ray_cast(p,d,reach)[3]
                        if ground and d.z<-1e-3 and p.z>0: g=p.z/-d.z; hit=g if hit is None else min(hit,g)
                        if hit is not None and hit<reach: h+=(1-hit/reach)
                    o=memo[k]=max(lo,1-1.15*h/rays)
                q=l[s.col]; l[s.col]=(q[0]*o**.92,q[1]*o,q[2]*o**.90,1)
        return s
    def done(s,coll,loc=(0,0,0),weighted=True):
        me=bpy.data.meshes.new(s.name); s.bm.to_mesh(me); s.bm.free()
        for m in s.mats: me.materials.append(MATS[m])
        me.color_attributes.active_color_index=0; me.color_attributes.render_color_index=0
        o=bpy.data.objects.new(s.name,me); coll.objects.link(o); o.location=loc
        for g in s.groups: o.vertex_groups.new(name=g)
        if weighted:
            w=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL'); w.keep_sharp=True; w.weight=60
        return o
