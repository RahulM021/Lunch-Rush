// Lunch Rush: three-lane runner. Models come from Blender (assets.js), three.js draws them.
(async()=>{
const $=id=>document.getElementById(id), clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, R=Math.random, pick=a=>a[R()*a.length|0];
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const load=(p,m)=>{document.querySelector('#bar i').style.width=p+'%';if(m)$('loadMsg').textContent=m};
let THREE,GLTFLoader,BGU;
try{
  load(15);THREE=await import('three');load(45,'Waking the red panda');
  ({GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js'));BGU=await import('three/addons/utils/BufferGeometryUtils.js');load(65,'Laying the tram tracks');
}catch(e){load(6,'The 3D engine could not load. Check the connection and reload the page.');throw e}

/* ---------- renderer, sky, light ---------- */
const canvas=$('view');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){load(6,'This browser has 3D graphics (WebGL) switched off, so the game cannot start.');throw e}
renderer.toneMapping=THREE.NeutralToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,900);scene.fog=new THREE.Fog(0xffffff,62,168);
const U={bend:{value:new THREE.Vector2(0,-.0009)},time:{value:0},dist:{value:0}};
const BEND='float bd=max(0.,-mvPosition.z-7.);mvPosition.xy+=uBend*bd*bd;';
const bend=m=>{m.onBeforeCompile=s=>{s.uniforms.uBend=U.bend;s.vertexShader='uniform vec2 uBend;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+BEND+'gl_Position=projectionMatrix*mvPosition;')};return m};
/* the journey: 600 m per map, the last 96 m of each is a tunnel into the next */
const SL=24,STAGE=600,TUN=96;let first=0;
const stage=s=>Math.max(0,Math.floor(s/STAGE)),inTunnel=s=>s>0&&s%STAGE>=STAGE-TUN,mapAt=s=>(first+stage(s))%4;
const glowU={uBend:U.bend,halo:{value:.3},pool:{value:0}},rimU={value:new THREE.Color()};
const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=1.6;
Object.assign(sun.shadow.camera,{left:-14,right:14,top:27,bottom:-12,near:1,far:100});scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,1.6);scene.add(hemi);
// every map has a mood at its start and one at its end; a run drifts through them like one long day
const col=h=>new THREE.Color(h);
const mood2=(a,b)=>[a,b].map(m=>{for(const k of['top','hor','sun','sky','gnd','sea','sea2'])m[k]=col(m[k]);m.sd=new THREE.Vector3(...m.sd).normalize();return m});
const MOODS=[
 mood2({top:'#2a9be0',hor:'#c9f0f4',sun:'#fff0d2',si:2.8,sky:'#e4f4ff',gnd:'#ecdcc6',hi:2.3,glow:.25,pool:0,win:0,sea:'#12a0b8',sea2:'#7fe0dc',foam:1,star:0,aur:0,sd:[-.55,.72,.42]},
       {top:'#4a8ade',hor:'#ffdca6',sun:'#ffcf8a',si:2.8,sky:'#fff0dc',gnd:'#e8c8a8',hi:2.0,glow:.55,pool:.25,win:.2,sea:'#1f8fae',sea2:'#ffd9a4',foam:1,star:0,aur:0,sd:[-.75,.50,.40]}),
 mood2({top:'#3b9fdc',hor:'#ffe6bc',sun:'#ffe6b8',si:3.0,sky:'#fff0dc',gnd:'#f2b48a',hi:2.0,glow:.3,pool:0,win:0,sea:'#dd9c62',sea2:'#f6cc96',foam:0,star:0,aur:0,sd:[-.5,.75,.4]},
       {top:'#6a48a4',hor:'#ff8f5e',sun:'#ffa062',si:2.7,sky:'#ffc8b4',gnd:'#d88a78',hi:1.8,glow:1.1,pool:.6,win:.5,sea:'#b8604e',sea2:'#ffab78',foam:0,star:.25,aur:0,sd:[-.8,.40,.32]}),
 mood2({top:'#1b1a58',hor:'#7a479f',sun:'#c0aaff',si:1.25,sky:'#a49cff',gnd:'#8a5aa0',hi:1.95,glow:2.0,pool:1,win:1.2,sea:'#2b2f7c',sea2:'#ff7ac0',foam:.12,star:.8,aur:0,sd:[-.45,.75,.40]},
       {top:'#0c1038',hor:'#403590',sun:'#a9b8ff',si:1.25,sky:'#8f98ff',gnd:'#6a4c98',hi:1.95,glow:2.2,pool:1,win:1.3,sea:'#1c2468',sea2:'#5ae0e0',foam:.12,star:1,aur:.25,sd:[-.45,.75,.40]}),
 mood2({top:'#14235c',hor:'#7f9fe0',sun:'#c4d4ff',si:1.5,sky:'#b4c8ff',gnd:'#a8b4e4',hi:1.65,glow:1.7,pool:.9,win:1,sea:'#7f9cd4',sea2:'#b8ccf2',foam:0,star:.9,aur:1,sd:[-.45,.70,.42]},
       {top:'#5aa4e4',hor:'#ffdfe6',sun:'#ffe6d6',si:2.0,sky:'#eaf2ff',gnd:'#dde2f6',hi:1.6,glow:.6,pool:.2,win:.3,sea:'#cfe2f6',sea2:'#ffffff',foam:0,star:0,aur:.12,sd:[-.65,.55,.40]})];
const M={};for(const k in MOODS[0][0])M[k]=MOODS[0][0][k].clone?MOODS[0][0][k].clone():MOODS[0][0][k];
let dark=0;                                                            // 1 inside a tunnel
function mood(d){const n=stage(d),u=d-n*STAGE,open=STAGE-TUN,t=clamp((u-open)/TUN,0,1);let A,B,e;
  if(t>0){A=MOODS[mapAt(d)][1];B=MOODS[mapAt(d+TUN)][0];e=clamp((t-.3)/.4,0,1);dark=clamp(Math.min(t,1-t)*7,0,1)}else{[A,B]=MOODS[mapAt(d)];e=clamp(u/open*1.15-.1,0,1);dark=0}e=e*e*(3-2*e);
  for(const k in M)if(typeof M[k]==='number')M[k]=lerp(A[k],B[k],e);else M[k].copy(A[k]).lerp(B[k],e);M.sd.normalize();
  scene.fog.color.copy(M.hor);sun.color.copy(M.sun);sun.intensity=M.si*(1-dark*.85);hemi.color.copy(M.sky);hemi.groundColor.copy(M.gnd);hemi.intensity=M.hi*(1-dark*.30);
  MAT.Glow.emissiveIntensity=M.glow;MAT.Glass.emissiveIntensity=M.win;MAT.Neon.color.setScalar(.92+M.pool*.35);glowU.halo.value=.03+.20*M.glow**1.3+dark*.25;glowU.pool.value=Math.max(M.pool,dark)*.55;rimU.value.copy(M.sky).multiplyScalar(.30+.25*M.pool)}
const skyU={top:{value:M.top},hor:{value:M.hor},sunc:{value:M.sun},sd:{value:M.sd},star:{value:0},aur:{value:0},time:U.time};
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,20),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 top,hor,sunc,sd;uniform float star,aur,time;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5);}
 void main(){vec3 n=normalize(d);float y=clamp((n.y+.05)/.62,0.,1.);vec3 c=mix(hor,top,pow(y,.75));vec3 s=normalize(vec3(sd.x*.75,.30,-1.));float a=max(dot(n,s),0.);c+=sunc*(pow(a,24.)*.22+smoothstep(.9984,.9988,a)*.8);
 vec3 g=floor(n*130.);float r=h(g);vec3 f=fract(n*130.)-.5;c+=star*step(.9965,r)*smoothstep(.45,.0,length(f))*smoothstep(.05,.4,n.y)*(.6+.4*sin(time*2.+r*900.));
 if(aur>.01){float w=n.x*2.6+sin(n.y*7.+time*.35)*.35+sin(n.x*5.-time*.2)*.3;float q=pow(.5+.5*sin(w*4.),2.5)*smoothstep(.08,.24,n.y)*smoothstep(.85,.32,n.y);c+=aur*q*mix(vec3(.10,.95,.62),vec3(.55,.35,1.),smoothstep(.25,.65,n.y))*.75;}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
// sea
const seaU={uBend:U.bend,foamK:{value:1},sunc:{value:M.sun},sx:{value:0},a:{value:M.sea},b:{value:M.sea2},hor:{value:M.hor},time:U.time,dist:U.dist};
const sea=new THREE.Mesh(new THREE.PlaneGeometry(520,250,60,60).rotateX(-Math.PI/2).translate(0,-1.35,-95),new THREE.ShaderMaterial({uniforms:seaU,
 vertexShader:`uniform vec2 uBend;uniform float dist;varying vec2 w;varying float z;void main(){w=vec2(position.x,position.z-dist);vec4 mvPosition=modelViewMatrix*vec4(position,1.);z=-mvPosition.z;${BEND}gl_Position=projectionMatrix*mvPosition;}`,
 fragmentShader:`uniform vec3 a,b,hor,sunc;uniform float time,foamK;varying vec2 w;varying float z;
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1,0),vec2(12.9,78.2)),dot(i+vec2(0,1),vec2(12.9,78.2)),dot(i+1.,vec2(12.9,78.2))))*43758.);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
 void main(){vec2 p=vec2(w.x,mod(w.y,4096.));float q=n(p*vec2(.22,.5)+time*.25)+n(p*vec2(.45,1.1)-time*.35)*.6;float foam=smoothstep(1.12,1.2,q)*foamK;float g=smoothstep(.55,1.05,q);
 vec3 c=mix(a,b,g*.38+clamp((z-30.)/150.,0.,.45));c=mix(c,vec3(1.),foam*.75);float edge=abs(w.x);c=mix(c,mix(a,b,.6),smoothstep(14.,9.,edge)*.5);float gl=smoothstep(1.02,1.3,n(p*vec2(1.3,3.2)+time*.9)+n(p*vec2(2.1,4.4)-time*1.1)*.7);c+=sunc*gl*foamK*.55*smoothstep(8.,40.,z)*exp(-abs(w.x+z*.35)*.035);c=mix(c,hor,smoothstep(75.,175.,z));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sea.frustumCulled=false;scene.add(sea);

/* ---------- models from Blender ---------- */
const bin=atob(window.LUNCH_RUSH_GLB),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);window.LUNCH_RUSH_GLB=null;
const gltf=await new GLTFLoader().parseAsync(buf.buffer,'');load(82,'Hanging the shop signs');
// one small painted room for reflections on paintwork, glass and coins
const env=(()=>{const s=new THREE.Scene(),g=new THREE.SphereGeometry(10,24,16),c=[],p=g.attributes.position,v=new THREE.Color();for(let i=0;i<p.count;i++){const y=p.getY(i)/10;v.set(y>.02?'#8fd2f5':'#c7a878').lerp(col(y>.02?'#ffffff':'#fbe6c0'),y>.02?Math.exp(-y*4):Math.exp(y*6));c.push(v.r,v.g,v.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));const l=new THREE.Mesh(new THREE.SphereGeometry(1.6),new THREE.MeshBasicMaterial({color:new THREE.Color(7,6.4,5)}));l.position.set(-4,7,3);s.add(l);const pm=new THREE.PMREMGenerator(renderer);return pm.fromScene(s,.03).texture})();
const std=o=>bend(new THREE.MeshStandardMaterial({envMap:env,...o}));
const MAT={Palette:bend(new THREE.MeshLambertMaterial({vertexColors:true})),Paint:std({vertexColors:true,roughness:.38,envMapIntensity:.55}),Glass:std({color:'#2f7fa0',roughness:.08,metalness:.2,envMapIntensity:1.1,emissive:'#ffc560',emissiveIntensity:0}),
 Glow:std({color:'#ffe9b8',emissive:'#ffd27a',emissiveIntensity:.5,envMapIntensity:.3}),Gold:std({color:'#ffc21a',roughness:.28,metalness:.35,envMapIntensity:1,emissive:'#e08a00',emissiveIntensity:.55}),Neon:bend(new THREE.MeshBasicMaterial({vertexColors:true})),Chrome:std({color:'#cfd9e2',roughness:.3,metalness:.55,envMapIntensity:1})};
const floats=(a,n)=>{const o=new Float32Array(a.count*n);for(let i=0;i<a.count;i++)for(let k=0;k<n;k++)o[i*n+k]=a.getComponent(i,k);return new THREE.BufferAttribute(o,n)};
gltf.scene.updateMatrixWorld(true);
const byName={};gltf.scene.traverse(o=>{if(o.name)byName[o.name]=o});
function parts(name,m=new THREE.Matrix4()){const out=[];byName[name].traverse(o=>{if(!o.isMesh||(o.parent.name.startsWith('GullWing')&&!name.startsWith('GullWing')))return;const g=new THREE.BufferGeometry(),s=o.geometry.attributes;g.setAttribute('position',floats(s.position,3));g.setAttribute('normal',floats(s.normal,3));
  g.setAttribute('color',s.color?floats(s.color,3):new THREE.BufferAttribute(new Float32Array(s.position.count*3).fill(1),3));g.setIndex(o.geometry.index);g.applyMatrix4(o.matrixWorld).applyMatrix4(m);out.push([o.material.name,g])});return out}
const cache={};
/* cheap light: additive halos that face the camera and soft pools on the ground */
const glowMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:glowU,
 vertexShader:`attribute vec2 corner;attribute vec3 tint;attribute vec2 kind;uniform vec2 uBend;uniform float halo,pool;varying vec2 c;varying vec3 t;void main(){c=corner;vec3 p=position;if(kind.y>.5)p.xz+=corner*kind.x;vec4 mvPosition=modelViewMatrix*vec4(p,1.);if(kind.y<.5){mvPosition.xy+=corner*kind.x;mvPosition.z+=.25;}${BEND}float f=1.-smoothstep(60.,150.,-mvPosition.z);t=tint*f*(kind.y>.5?pool:halo);gl_Position=projectionMatrix*mvPosition;}`,
 fragmentShader:'varying vec2 c;varying vec3 t;void main(){float r=dot(c,c);if(r>1.)discard;float k=1.-r;gl_FragColor=vec4(t*k*k,1.);}'});
function glowMesh(L){const P=[],C=[],T=[],K=[],I=[],k=new THREE.Color();L.forEach(([x,y,z,s,c,flat],i)=>{k.set(c);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x,y,z);C.push(a,b);T.push(k.r,k.g,k.b);K.push(s,flat?1:0)}const n=i*4;flat?I.push(n,n+2,n+1,n,n+3,n+2):I.push(n,n+1,n+2,n,n+2,n+3)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('corner',new THREE.Float32BufferAttribute(C,2));g.setAttribute('tint',new THREE.Float32BufferAttribute(T,3));g.setAttribute('kind',new THREE.Float32BufferAttribute(K,2));g.setIndex(I);g.computeBoundingSphere();g.boundingSphere.radius+=12;const m=new THREE.Mesh(g,glowMat);m.renderOrder=3;return m}
const HEAD=[[-.68,.9,.12,.95,'#ffe2a0'],[.68,.9,.12,.95,'#ffe2a0'],[0,.14,2.6,2.9,'#ffc870',1]];
const ITEMLIGHT={TramTeal:HEAD,TramCoral:HEAD,TramMustard:HEAD,MarketBlock:[[0,1.7,.3,2.0,'#ffd9a0'],[0,.14,1.6,2.4,'#ffb870',1]],MarketHigh:[[0,1.8,0,1.9,'#ff5aa8']],MarketLow:[[0,.6,.1,1.3,'#ff6ab0']],Gate:[[0,1.7,0,2.3,'#ffd84a'],[0,.14,0,2.2,'#ffd84a',1]],Pad:[[0,.5,0,1.7,'#ffd84a']],Chili:[[0,0,0,1.1,'#ff5a2a']],Magnet:[[0,0,0,1,'#ffb0a0']],Shield:[[0,0,0,1,'#8ff0e6']],Double:[[0,0,0,1,'#ffe27a']],GliderIcon:[[0,0,0,1.1,'#ffd0a0']],LunchBox:[[0,0,0,1.1,'#ffd0a0']]};
/** merge a list of parts into one mesh per material */
function bake(list,cast=true,receive=true,lights){const by={};for(const[m,g]of list)(by[m]??=[]).push(g);const grp=new THREE.Group();for(const m in by){const g=by[m].length>1?BGU.mergeGeometries(by[m]):by[m][0];g.computeBoundingSphere();g.boundingSphere.radius+=5;const e=new THREE.Mesh(g,MAT[m]);e.castShadow=cast&&m!=='Glow'&&m!=='Neon';e.receiveShadow=receive&&m!=='Neon';grp.add(e)}if(lights?.length)grp.add(glowMesh(lights));return grp}
const proto=n=>cache[n]??=bake(parts(n),true,true,ITEMLIGHT[n]);
const pools={};const take=n=>{const o=pools[n]?.pop()||proto(n).clone();o.userData.k=n;o.visible=true;o.scale.setScalar(1);o.rotation.set(0,0,0);scene.add(o);return o};const give=o=>{scene.remove(o);(pools[o.userData.k]??=[]).push(o)};

/* ---------- maps, built from slabs 24 m long ---------- */
const mx=(x,y,z,ry=0,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry),new THREE.Vector3(s,s,s));
const paint=(g,c)=>{g=g.toNonIndexed();g.deleteAttribute('uv');const n=g.attributes.position.count,a=new Float32Array(n*3),k=col(c);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.setIndex([...Array(n).keys()]);return g};
const ground=(c,x0,x1,y,h)=>['Palette',paint(new THREE.BoxGeometry(x1-x0,h,SL,3,1,4),c).translate((x0+x1)/2,y-h/2,-SL/2)];
// lights that belong to a prop: x, y, z, size, colour, 1 = pool on the ground
const W='#ffcf85',PROPLIGHT={Lamp:[[.64,3.62,0,1.5,W],[.64,.2,0,3.6,'#ffb95e',1]],LanternPost:[[-.62,2.98,0,1.2,'#ff6a55'],[.62,2.98,0,1.2,'#ffa84a'],[0,.2,0,3.6,'#ff7a5a',1]],StallA:[[1,2.3,0,2.2,'#ffa84a'],[1.5,.2,0,3.4,'#ffa04a',1]],StallB:[[1,2.3,0,2.2,'#ff6ab0'],[1.5,.2,0,3.4,'#ff6ab0',1]],
 NightA:[[1,5.8,-2.75,2.5,'#ff4fa0'],[1.9,.2,0,4.6,'#ff9d5a',1]],NightB:[[1,5.8,3.35,2.5,'#2ff0e0'],[1.9,.2,0,4.8,'#ffa860',1]],NightC:[[1,5.8,-2.55,2.5,'#ffa02e'],[1.9,.2,0,4.4,'#ff8a5a',1]],NightD:[[1,5.8,3.15,2.5,'#a06bff'],[1.9,.2,0,4.6,'#ffa060',1]],
 ChaletA:[[1.7,.2,0,4.4,'#ffb860',1],[.3,1.65,1.3,1.4,W]],ChaletB:[[1.7,.2,0,4.8,'#ffb860',1],[.3,1.65,2,1.4,W]],ChaletC:[[1.7,.2,0,4.0,'#ffb860',1],[.3,1.65,1.2,1.4,W]],Shack:[[1.4,.2,1,3,'#ffb050',1]]};
class Side{constructor(){this.h=[];this.p=[];this.l=[]}
  add(to,n,x,y,z,r,s){const m=mx(x,y,z,r,s),l=parts(n,m);to.push(...l);for(const[a,b,c,q,k,f]of PROPLIGHT[n]||[]){const v=new THREE.Vector3(a,b,c).applyMatrix4(m);this.l.push([v.x,v.y,v.z,q*s,k,f])}return l}
  P(n,x,z,r=0,s=1,y=.15){this.add(this.p,n,x,y,z,r,s);return this}
  G(...a){this.h.push(ground(...a));return this}
  // a building: drawn in full, but a plain box throws its shadow
  B(n,x,z,s=1,y=.13,far=0){const b=new THREE.Box3();for(const[,g]of this.add(this.h,n,x,y,z,0,s)){g.computeBoundingBox();b.union(g.boundingBox)}if(!far){const w=b.max.z-b.min.z-.5,h=(b.max.y-b.min.y)*.93;(this.x??=[]).push(['Shade',paint(new THREE.BoxGeometry(4.6*s,h,w),'#000').translate(x-2.4*s,y+h/2,(b.max.z+b.min.z)/2)])}return this}
  // back-row block: seen only over the rooftops, so walls and a roof are enough
  far(x,z,w,h,wall,roof){this.h.push(['Palette',paint(new THREE.BoxGeometry(5,h,w),wall).translate(x-2.5,h/2,z)],['Palette',paint(new THREE.ConeGeometry(1,1,4).rotateY(Math.PI/4),roof).scale(4,2,w*.76).translate(x-2.5,h+1,z)]);for(let k=0;k<(w>6?3:2);k++)for(const y of[h-1.7,h-4.3])this.h.push(['Glass',paint(new THREE.BoxGeometry(.1,1.3,.9),'#fff').translate(x+.03,y,z+(k-(w>6?1:.5))*2)]);return this}
  done(){const g=new THREE.Group();for(const c of[...bake(this.h,false).children,...bake(this.p,true).children,...(this.x?bake(this.x,true,false).children:[])])g.add(c);if(this.l.length)g.add(glowMesh(this.l));return g}}
MAT.Shade=bend(new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
const row=(S,list,gapW,y=.13,x=-8.7)=>{const used=list.reduce((a,h)=>a+gapW[h],0),gap=(SL-used)/list.length;let z=-gap/2;for(const h of list){S.B(h,x,z-gapW[h]/2,1,y);z-=gapW[h]+gap}};
const HW={HouseCoral:6.3,HouseCream:7.9,HousePink:6.3,HouseTeal:6.7,HouseMustard:7.9,HouseSky:6.3,NightA:6.8,NightB:8,NightC:6.4,NightD:7.6,ChaletA:7.4,ChaletB:8.6,ChaletC:6.8};
const TOWN=[['HouseCoral','HouseMustard','HouseTeal'],['HouseCream','HousePink','HouseSky'],['HouseTeal','HouseCream','HouseCoral'],['HouseSky','HouseMustard','HousePink'],['HouseMustard','HouseTeal','HouseSky'],['HousePink','HouseCoral','HouseCream']];
const NIGHT=[['NightA','NightB','NightC'],['NightD','NightC','NightA'],['NightB','NightD','NightA'],['NightC','NightB','NightD']];
const BUILD={
 T(i){const S=new Side().G('#cbb990',-40,-8.2,.13,1.8);row(S,TOWN[i],HW);S.far(-17,-5,6.5,10.5+i%3*1.6,['#ff9a80','#ffe0a0','#9fdcee'][i%3],'#d9573a').far(-19,-13,7.5,13-i%2*2,['#ffb3bf','#8ed8d0','#fff0d2'][i%3],'#c14a33').far(-17,-20.5,6,11+i%2*2,['#ffcf5c','#fff0d2','#ff9a80'][i%3],'#d9573a');S.P('Lamp',-4.75,-3).P('Lamp',-4.75,-15);
  if(i%2)S.P('Tree',-5.3,-9,0,.85).P('Bench',-7.6,-19.5).P('Planter',-7.9,-1.6);else S.P('Cafe',-6.5,-8.2).P('Planter',-5,-20.5).P('Tree',-5.4,-11.6,1,.8);if(i%3===0)S.P('Pole',-4.65,-22,0,1.22);return S},
 H(i){const S=new Side().P('Railing',-8.35,-6).P('Railing',-8.35,-18).P('Lamp',-4.75,-3).P('Lamp',-4.75,-15);
  if(i===0)S.P('Palm',-6.6,-8,.5).P('Bench',-7.1,-5.2,Math.PI).P('BoatA',-14,-10,.5,1.5,-1.4).P('Palm',-6.8,-20,2.2,.9);
  if(i===1)S.P('Cafe',-6.4,-7.5).P('Cafe',-6.4,-12.2).P('Planter',-7.7,-20).P('BoatB',-13,-15,-.4,1.7,-1.4).P('BoatA',-25,-7,1.1,1.9,-1.4);
  if(i===2)S.P('Palm',-6.7,-10.5,1.4,1.05).P('Planter',-7.7,-4).P('Lighthouse',-31,-12,0,1.35,-1.6).P('BoatA',-16,-20,-.5,1.5,-1.4);
  if(i===3)S.P('Tree',-6.3,-9,0,.9).P('Bench',-7.1,-14,Math.PI).P('Tree',-6.3,-19,2,.8).P('BoatB',-17,-6,.3,1.7,-1.4).P('BoatA',-30,-16,.2,2,-1.4).P('Pole',-4.65,-22,0,1.22);return S},
 C(i){const S=new Side().G('#dc9a68',-24,-8.2,.13,1.8).P(i%2?'CliffB':'CliffA',-8.6,0,0,1,0);
  if(i===0)S.P('Cactus',-6.4,-6,.4,.8).P('Cactus',-5.6,-17,2.2,.6);if(i===1)S.P('Shack',-7.9,-12).P('Lamp',-4.75,-6);if(i===2)S.P('WaterTower',-6.8,-9,.3,.72).P('Cactus',-5.7,-19,1,.7);if(i===3)S.P('Shack',-7.9,-6.5).P('Cactus',-6,-15,0,.85).P('CanyonBlock',-6.6,-20.5,.5,.8);return S},
 O(i){const S=new Side().P('CanyonRim',0,0,0,1,.1);
  if(i===0)S.P('Cactus',-6.3,-7,1,.8).P('Cactus',-19,-15,0,1.6,-1.4).P('Lamp',-4.75,-17);if(i===1)S.P('WaterTower',-6.7,-14,.8,.8).P('Cactus',-15,-5,2,1.4,-1.4).P('Mesa',-52,-14,.4,.8,-2);if(i===2)S.P('Cactus',-5.9,-4,0,.65).P('CanyonBlock',-6.4,-13,-.4,.85).P('Cactus',-24,-8,1,1.9,-1.4).P('Lamp',-4.75,-20);return S},
 N(i){const S=new Side().G('#2c2550',-40,-8.2,.13,1.8);row(S,NIGHT[i],HW);NIGHT[(i+2)%4].forEach((h,k)=>k<1&&S.B(h,-18,-13,1.25,1.2,1));
  S.P('LanternPost',-4.9,-11.8);if(i%2)S.P('StallA',-6.2,-5.4,0,.9).P('MarketBlock',-7.4,-19,Math.PI/2,.8);else S.P('StallB',-6.2,-17.6,0,.9).P('Planter',-7.7,-3.5);return S},
 K(i){const S=new Side().P('Railing',-8.35,-6).P('Railing',-8.35,-18).P('LanternPost',-4.9,-3).P('LanternPost',-4.9,-15);
  if(i===0)S.P('StallA',-6.6,-9,0,.95).P('BoatB',-14,-16,.4,1.6,-1.4);if(i===1)S.P('StallB',-6.6,-8.6,0,.95).P('StallA',-6.6,-20.4,0,.95).P('BoatA',-19,-12,-.3,1.7,-1.4);if(i===2)S.P('Tree',-6.4,-9.5,0,.85).P('Bench',-7.1,-20,Math.PI).P('BoatB',-22,-7,1,1.8,-1.4);return S},
 V(i){const S=new Side().G('#e6f0fb',-10,-8.2,.13,1.8).P('SnowRidge',-9.6,0,0,1,.05);const L=[['ChaletA','ChaletB'],['ChaletB','ChaletC'],['ChaletC','ChaletA'],['ChaletB','ChaletA']][i];S.B(L[0],-8.9,-6);S.B(L[1],-8.9,-18);S.P('PineA',-9.4,-12,0,1).P('PineB',-15.5,-3,1,1.25,1.8).P('PineA',-17,-15,0,1.6,2.2).P('Lamp',-4.75,-11.8);
  if(i%2)S.P('SnowMan',-5.8,-16,Math.PI/2+.5,.8);else S.P('PineA',-5.9,-22.6,0,.5);return S},
 Q(i){const S=new Side().P('SnowRidge',-9.2,0,0,1,-.1).P('SnowFence',-8.1,-12,0,1,.1).P('PineB',-13,-7,i,1.2,1).P('PineA',-16,-18,0,1.7,1.6).P('PineA',-12,-14.5,2,1,1);if(i===0)S.P('SnowMan',-6.2,-8,Math.PI/2,.85).P('Lamp',-4.75,-18);if(i===1)S.P('PineA',-6.4,-5,0,.7).P('PineB',-19,-2,1,1.7,2).P('Bench',-7,-16,Math.PI);if(i===2)S.P('Lamp',-4.75,-6).P('PineA',-6.2,-20,1,.6);return S}};
const COUNT={T:6,H:4,C:4,O:3,N:4,K:3,V:4,Q:3};
const MAPS=[{n:'Seaside Town',street:'Track',a:'T',b:'H',cross:['Bunting',.3],portal:'PortalTown',skin:{}},
 {n:'Red Canyon',street:'TrackCanyon',a:'C',b:'O',cross:['RockArch',.10],portal:'PortalCanyon',skin:{BarrierLow:'CanyonLow',Crates:'CanyonLow',BarrierHigh:'CanyonHigh',Kiosk:'CanyonBlock'}},
 {n:'Lantern Market',street:'TrackMarket',a:'N',b:'K',cross:['LanternLine',.5],portal:'PortalMarket',skin:{BarrierLow:'MarketLow',Crates:'MarketLow',BarrierHigh:'MarketHigh',Kiosk:'MarketBlock'}},
 {n:'Snow Peak',street:'TrackSnow',a:'V',b:'Q',cross:['FairyLights',.4],portal:'PortalSnow',skin:{BarrierLow:'SnowLow',Crates:'SnowLow',BarrierHigh:'SnowHigh',Kiosk:'SnowBlock'}}];
for(let i=0;i<4;i++){const t=MAPS[i].street;cache['S'+i]=bake([...parts(t),...parts(t,mx(0,0,-12))].map(([m,g])=>[m==='Paint'?'Palette':m,g]),false);  // the ground fills the screen, so it gets the cheapest material
  load(82+i*3,['Hanging the shop signs','Stacking the red rocks','Lighting the lanterns','Shovelling the snow'][i]);for(const k of[MAPS[i].a,MAPS[i].b])for(let j=0;j<COUNT[k];j++)cache[k+j]=BUILD[k](j).done();await new Promise(r=>setTimeout(r))}
cache.Tunnel=bake(parts('Tunnel'),false,false,[0,1,2,3,4,5].flatMap(i=>{const z=-(4+i*4),c=i%2?'#5af0e6':'#ffb050';return[[-4.1,2.9,z,1.2,c],[4.1,2.9,z,1.2,c],[-3.4,.2,z,2.6,c,1],[3.4,.2,z,2.6,c,1]]}));
for(const m of MAPS)cache[m.portal]=bake(parts(m.portal),false,true,[[-5.9,4.4,.8,1.7,W],[5.9,4.4,.8,1.7,W]]);
let slabs=[],slabS=0,zone={n:0},last={};
function slab(s){const o={s,m:[]},use=(n,dz=0,flip=0,y=0)=>{const g=take(n);g.userData.dz=dz;g.rotation.y=flip?Math.PI:0;g.position.y=y;o.m.push(g)},tun=inTunnel(s+1),u=(s%STAGE)-(STAGE-TUN);
  const mp=mapAt(tun&&u>=TUN/2?s+TUN:s),m=MAPS[mp];use('S'+mp);
  if(tun){use('Tunnel');if(u<1)use(m.portal);zone.n=0}
  else{if(--zone.n<0){const r=R();[zone.L,zone.R]=r<.36?[0,1]:r<.72?[1,0]:r<.92?[0,0]:[1,1];if(s<0)[zone.L,zone.R]=[0,1];zone.n=s<0?7:3+R()*3|0}
    for(const d of['L','R']){const t=zone[d]?m.b:m.a,n=COUNT[t];let i=R()*n|0;if(t+i===last[d])i=(i+1)%n;last[d]=t+i;use(t+i,d==='R'?-SL:0,d==='R')}
    if(R()<m.cross[1])use(m.cross[0],-6,0,m.cross[0]==='RockArch'?0:3.1)}slabs.push(o)}
// far scenery that never comes close
const FARM=bend(new THREE.MeshLambertMaterial({vertexColors:true,fog:false}));{const b=FARM.onBeforeCompile;FARM.onBeforeCompile=s=>{b(s);s.uniforms.hz={value:M.hor};s.fragmentShader='uniform vec3 hz;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,hz,.50);\n#include <opaque_fragment>')}}
const clouds=[];for(let i=0;i<11;i++){const c=bake(parts('Cloud'),false,false);c.children[0].material=new THREE.MeshLambertMaterial({color:'#fff',fog:false,emissive:'#fff',emissiveIntensity:.18});const s=7+R()*9;c.scale.set(s,s*.8,s);c.position.set((i-5)*52+R()*20,50+R()*60,-280-R()*140);c.traverse(o=>o.frustumCulled=false);scene.add(c);clouds.push(c)}
const isles=[];for(const[k,n,x,z,s]of[[0,'Island',-120,-150,1.7],[0,'Island',105,-165,1.5],[0,'Island',62,-150,.8],[1,'Mesa',-105,-172,2.0],[1,'Mesa',98,-168,2.2],[1,'Mesa',20,-190,1.5],[2,'Skyline',-92,-172,1.45],[2,'Skyline',92,-172,1.5],[2,'Skyline',0,-196,1.3],[3,'Peaks',-100,-176,2.0],[3,'Peaks',95,-172,2.1],[3,'Peaks',5,-200,1.9]]){const c=bake(parts(n),false,false);c.scale.setScalar(s);c.position.set(x,-3,z);c.userData={x,k};c.traverse(o=>{o.frustumCulled=false;if(o.material===MAT.Palette)o.material=FARM});scene.add(c);isles.push(c)}
// weather: petals, dust, sparks and snow share one cloud of points that wraps round the camera
const FX=[{c:'#ffd9e2',s:.075,v:[.05,-.05,.10],n:.5},{c:'#ffdca8',s:.055,v:[.12,.01,.05],n:.7},{c:'#ffb45a',s:.075,v:[.02,.07,.02],n:.6,add:1},{c:'#ffffff',s:.10,v:[.06,-.16,.05],n:1}];
const fxU={time:U.time,dist:U.dist,vel:{value:new THREE.Vector3()},tint:{value:new THREE.Color()},size:{value:.1},alpha:{value:1},h:{value:700},cy:{value:0},frac:{value:1}};
const weather=(()=>{const n=420,a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=R();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:fxU,
 vertexShader:`uniform float time,dist,size,h,cy;uniform vec3 vel;varying float a;void main(){vec3 b=vec3(30.,15.,46.);vec3 p=fract(position+vel*time*(.6+position.zxy*.8)+vec3(sin(time*.7+position.y*40.)*.012,0.,mod(dist,46.)/46.));p=p*b-vec3(15.,-cy+4.,42.);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(22.,size*h*(.5+position.x)/max(.5,-m.z));a=smoothstep(42.,30.,-m.z)*smoothstep(.4,2.,-m.z)*(.65+.35*sin(time*3.+position.x*60.));}`,
 fragmentShader:'uniform vec3 tint;uniform float alpha;varying float a;void main(){vec2 c=gl_PointCoord-.5;float k=smoothstep(.5,.18,length(c));if(k<.02)discard;gl_FragColor=vec4(tint,k*a*alpha);}'}));p.frustumCulled=false;p.renderOrder=5;scene.add(p);return p})();
// streaks at the edge of the screen when it gets fast
const streakU={k:{value:0},time:U.time,tint:{value:col('#ffffff')},asp:{value:1}};
const streaks=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:streakU,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 p;uniform float k,time,asp;uniform vec3 tint;float h(float n){return fract(sin(n*91.7)*4375.5);}void main(){vec2 q=vec2(p.x*asp,p.y+.12);float r=length(q),a=atan(q.y,q.x)*22.;float i=floor(a),f=abs(fract(a)-.5);float s=fract(h(i)+time*(1.6+h(i+7.)*1.8));float l=smoothstep(.0,.35,s)*smoothstep(1.,.5,s);float e=smoothstep(.62,1.25,r)*step(.55,h(i+3.))*smoothstep(.5,.1,f+(1.-r)*.1)*l;if(e*k<.01)discard;gl_FragColor=vec4(tint,e*k);}'}));streaks.frustumCulled=false;streaks.renderOrder=20;scene.add(streaks);

/* ---------- hero ---------- */
const rig=byName.PipRig;scene.add(rig);rig.position.set(0,0,0);const skin={};
rig.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;const n=o.material.name;skin[n]=o.material=std({color:o.material.color,roughness:n==='ink'?.12:n==='shoe'||n==='bag'?.45:.72,envMapIntensity:n==='ink'?1.3:.45});const b=o.material.onBeforeCompile;o.material.onBeforeCompile=s=>{b(s);s.uniforms.rim=rimU;s.fragmentShader='uniform vec3 rim;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=rim*pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);\n#include <opaque_fragment>')};o.material.customProgramCacheKey=()=>'rim'}});
const WEAR=[
 {n:'Pip',cost:0,c:{fur:'#d9502a',furDark:'#3a1a1c',cream:'#fff0d8',jacket:'#ffb81f',accent:'#10a7a0',bag:'#12868c',bagTrim:'#fff3dc',shoe:'#f23f5d'}},
 {n:'Yuzu',cost:300,c:{fur:'#f2a93b',furDark:'#6b3a1c',cream:'#fff6e2',jacket:'#e8456b',accent:'#3a4fb0',bag:'#3a4fb0',bagTrim:'#ffe08a',shoe:'#2bb39a'}},
 {n:'Sesame',cost:900,c:{fur:'#8f97aa',furDark:'#2c2f40',cream:'#f6f4f0',jacket:'#2fb58a',accent:'#ff7a45',bag:'#ff7a45',bagTrim:'#fff3dc',shoe:'#ffc02e'}},
 {n:'Nori',cost:2000,c:{fur:'#3c4a86',furDark:'#171a38',cream:'#d9f3ee',jacket:'#ff6a4d',accent:'#ffd24a',bag:'#ffd24a',bagTrim:'#ffffff',shoe:'#e9f6ff'}}];
const mixer=new THREE.AnimationMixer(rig),clips={};for(const a of gltf.animations)clips[a.name]=mixer.clipAction(a);
for(const n of['Jump','Roll','Stumble','Crash']){clips[n].setLoop(THREE.LoopOnce);clips[n].clampWhenFinished=true}
let act;function anim(n,fade=.12,ts=1){const a=clips[n];a.timeScale=ts;if(act===a&&a.loop===THREE.LoopRepeat)return;const o=act;a.reset().setEffectiveWeight(1).play();if(o&&o!==a)a.crossFadeFrom(o,fade,false);act=a}
const hands=['foreL','foreR'].map(n=>byName[n]);
const glider=take('Glider');glider.visible=false;
const bubble=new THREE.Mesh(new THREE.SphereGeometry(1.08,28,20),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.time},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;uniform float t;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(mix(vec3(.35,1.,.95),vec3(1.,.95,.7),f*.5+.3*sin(t*3.+n.y*5.)),pow(f,2.2)*.85+.05);}'}));bubble.visible=false;scene.add(bubble);
const blob=new THREE.Mesh(new THREE.CircleGeometry(.5,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x3a2a30,transparent:true,opacity:.28,depthWrite:false}));scene.add(blob);
// gulls
const gulls=[0,1,2].map(i=>{const g=new THREE.Group();g.add(bake(parts('GullBody')));const W=[-1,1].map(s=>{const p=new THREE.Vector3(s*.13,.07,-.06),w=bake(parts(s<0?'GullWingL':'GullWingR',new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z)));w.position.copy(p);g.add(w);return w});g.scale.setScalar(.62);g.traverse(o=>o.frustumCulled=false);scene.add(g);return{g,W,ph:i*2.1,x:[-1.35,1.35,0][i]}});
// coins and puffs are instanced
const MAXC=260,coins=new THREE.InstancedMesh(parts('Coin')[0][1],MAT.Gold,MAXC);coins.frustumCulled=false;coins.castShadow=true;scene.add(coins);
const MAXP=170,puffs=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),bend(new THREE.MeshLambertMaterial({emissive:'#fff',emissiveIntensity:.12})),MAXP);puffs.frustumCulled=false;scene.add(puffs);for(let i=0;i<MAXP;i++)puffs.setColorAt(i,col('#fff'));
let P=[];const puff=(x,y,z,n,c,sp=2,sz=.14,up=1.5,life=.5)=>{for(let i=0;i<n&&P.length<MAXP;i++){const a=R()*6.28,r=R()*sp;P.push({x,y,z,vx:Math.cos(a)*r,vy:up*(.4+R()),vz:Math.sin(a)*r,t:0,l:life*(.6+R()*.6),s:sz*(.6+R()*.8),c:col(c)})}};
load(96,'Lunch is ready');

/* ---------- saved progress and jobs ---------- */
const save={coins:0,best:0,own:[0],wear:0,map:0,set:0,job:[0,0,0]};try{Object.assign(save,JSON.parse(localStorage.getItem('lunch-rush')||'{}'))}catch{}
const store=()=>{try{localStorage.setItem('lunch-rush',JSON.stringify(save))}catch{}};
// [stat, target, text, counted within one run]
const JOBS=[[['coins',60,'Collect 60 coins in one run',1],['jumps',15,'Jump 15 times'],['dist',500,'Run 500 m in one run',1]],
 [['rolls',20,'Roll 20 times'],['roof',150,'Run 150 m on tram roofs'],['coins',120,'Collect 120 coins in one run',1]],
 [['powers',5,'Pick up 5 power-ups'],['dist',1000,'Run 1,000 m in one run',1],['ducked',25,'Slip under 25 signs']],
 [['fly',2,'Fly the glider twice'],['coins',220,'Collect 220 coins in one run',1],['trams',30,'Pass 30 moving trams']],
 [['roof',250,'Run 250 m on roofs in one run',1],['smash',4,'Smash 4 things with a shield'],['dist',1800,'Run 1,800 m in one run',1]],
 [['coins',400,'Collect 400 coins in one run',1],['powers',6,'Pick up 6 power-ups in one run',1],['dist',2600,'Run 2,600 m in one run',1]],
 [['gates',12,'Deliver 12 lunches'],['close',15,'Make 15 close calls'],['rush',3,'Start Lunch Rush 3 times']],
 [['smash',30,'Smash 30 things'],['maps',3,'See 3 new maps in one run',1],['gates',8,'Deliver 8 lunches in one run',1]]];
const jobs=()=>JOBS[save.set]||[];
function stat(k,n=1){run.st[k]=(run.st[k]||0)+n;jobs().forEach((j,i)=>{if(j[0]!==k||save.job[i]>=j[1])return;save.job[i]=j[3]?Math.max(save.job[i],Math.min(j[1],Math.floor(run.st[k]))):Math.min(j[1],save.job[i]+n);if(save.job[i]>=j[1]){toast('Job done!');Sound.play('job')}})}
const jobRows=el=>{el.replaceChildren(...jobs().map((j,i)=>{const d=document.createElement('div');d.className='job'+(save.job[i]>=j[1]?' done':'');const a=document.createElement('span'),b=document.createElement('span');a.textContent=j[2];b.textContent=save.job[i]>=j[1]?'done':`${Math.floor(save.job[i])}/${j[1]}`;d.append(a,b);return d}))};
const jobHead=()=>jobs().length?`Today’s jobs: finish all three for a x${save.set+2} score`:`All jobs finished. Your score counts x${save.set+1}`;

/* ---------- run state ---------- */
const LANE=2.5,ROOF=2.9,G=35,VJ=11.6,FLY=8.9;
let mode='title',run,items=[],coinL=[],genS=0,pass=1,nextPower=0,nextGate=0,camT=0,shake=0;
const pl={};
const speedAt=d=>11+23*(1-Math.exp(-d/2300));                          // 40 km/h at the start, climbing all the way to about 120
function reset(){
  for(const o of items)give(o.m);items=[];coinL=[];P=[];for(const s of slabs)s.m.forEach(give);slabs=[];zone={n:0};last={};
  first=save.map%4;slabS=-72;while(slabS<175){slab(slabS);slabS+=SL}
  run={dist:0,score:0,coins:0,st:{},mult:save.set+1,chase:4,pw:{},grace:0,dead:0,combo:0,comboT:0,revives:0,t:0,rush:0,rushT:0,boost:1,streak:0,slow:0,lvl:0,maps:0,v:0,top:0};
  Object.assign(pl,{lane:1,x:0,y:0,vy:0,ground:true,roll:0,buf:null,bufT:0,tilt:0,stum:0,from:1,laneT:-9});
  genS=58;pass=1;nextPower=120;nextGate=95;shake=0;U.dist.value=0;
}
const flying=()=>run.pw.glider>0,rushing=()=>run.rushT>0;

/* ---------- level generator: every row leaves at least one lane you can get through ---------- */
const BOX={BarrierLow:{h:.95,a:-.35,b:.35,lo:0},Crates:{h:.95,a:-.35,b:.35,lo:0},BarrierHigh:{h:2.55,a:-.15,b:.15,lo:1.02},Kiosk:{h:2.75,a:-.1,b:1.45,lo:0},Tram:{h:ROOF,a:0,b:12,lo:0},Ramp:{h:ROOF,a:-5.2,b:0,lo:0}};
const TRAMS=['TramTeal','TramCoral','TramMustard'],SOFT={Power:1,Gate:1,Pad:1};
function put(k,lane,s,mv=0){const skin=MAPS[mapAt(s)].skin,m=take(k==='Tram'?(R()<.3&&!mv?'Wagon':pick(TRAMS)):skin[k]||k);m.position.x=(lane-1)*LANE;const o={k,lane,s,z0:s,mv,m,box:BOX[k],hit:0};items.push(o);return o}
function extra(k,lane,s,y=0){const m=take(k);m.position.x=(lane-1)*LANE;items.push({k,lane,s,z0:s,y,m,mv:0})}
const coin=(lane,s,y=.85)=>coinL.push({x:(lane-1)*LANE,s,y,g:0});
const line=(lane,s0,s1,y=.85,st=1.9)=>{for(let s=s0;s<=s1;s+=st)coin(lane,s,y)};
const arc=(lane,s,v,V=VJ,n=3)=>{const T=2*V/G,L=v*T;for(let i=-n;i<=n;i++){const u=i/n*.42;coin(lane,s+u*L,.75+V*V/(2*G)*(1-(u*2)**2))}};
function power(lane,s,y=1.05){const tun=(stage(s)+1)*STAGE-TUN-s;let r=R(),k=r<.23?'Magnet':r<.45?'Shield':r<.66?'Double':r<.79?'GliderIcon':r<.90?'LunchBox':'Chili';if(k==='GliderIcon'&&tun<260)k='Chili';const m=take(k);m.position.x=(lane-1)*LANE;m.scale.setScalar(1.35);items.push({k:'Power',p:k,lane,s,z0:s,y,m,mv:0});nextPower=s+170+R()*130}
const near=()=>{const c=[pass-1,pass,pass+1].filter(l=>l>=0&&l<3&&(l!==pass||R()<.45));return c.length?pick(c):pass};
/** something nice in the clear stretch between two rows: a customer or a bounce pad */
function between(s,v,gap){
  if(s>nextGate){pass=near();extra('Gate',pass,s);nextGate=s+130+R()*90}
  else if(s>320&&R()<.17){extra('Pad',pass,s);arc(pass,s+v*.5,v,PADV,5);return gap*.55}
  return 0}
const PADV=17.5;
function gen(){
  const v=speedAt(genS),D=clamp(genS/3200,0,1),early=genS<170,gap=(v*(1.15-.15*D)+4)*(early?1.25:1),tn=(stage(genS)+1)*STAGE-TUN,left=tn-genS;
  if(left<gap*.8+6){                                           // the tunnel: a coin rush through the lights
    let l=pass;const a=Math.max(genS,tn+4),e=tn+TUN-20;for(let s=a;s<e;s+=11){line(l,s,Math.min(e,s+7.5));l=clamp(l+pick([-1,1]),0,2)}
    pass=clamp(l,0,2);if(R()<.45)power(pass,e+3);else extra('Gate',pass,e+4);nextGate=Math.max(nextGate,tn+TUN+60);genS=tn+TUN+gap*.55+6;return}
  const r=R();
  if(early||r<.42||left<135){                                  // rows of street clutter
    const n=early?2:2+(R()*2|0);for(let i=0;i<n&&genS<tn-4;i++){const p=pass=near(),s=genS;let kind='';
      for(let l=0;l<3;l++){const q=R();let k='';
        if(l===p)k=q<.34-.16*D?'':q<.68?pick(['BarrierLow','Crates']):'BarrierHigh';
        else if(early)k=q<.4?'Kiosk':q<.7?'BarrierLow':'';else k=q<.42?'Kiosk':q<.62?pick(['BarrierLow','Crates']):q<.82?'BarrierHigh':D>.5?'Kiosk':'';
        if(k)put(k,l,s);if(l===p)kind=k}
      if(!kind){if(s>nextPower)power(p,s);else line(p,s-7,s+7)}else if(kind==='BarrierHigh')line(p,s-6,s+6,.45);else arc(p,s,v);
      genS+=gap+(genS+gap<tn-8?between(s+gap*.55,v,gap):0)}
  }else if(r<.75){                                             // parked trams, sometimes with a ramp to the roofs
    const all=D>.18&&R()<.32+.2*D,two=all||R()<.35+.4*D,free=near();pass=free;const L=[0,1,2].filter(l=>l!==free);if(!two)L.splice(R()*2|0,1);if(all)L.push(free);
    const rl=all?free:R()<.62?pick(L):-1;let end=genS;const s0=genS+(rl>=0?5.2:0);
    for(const l of L){const n=l===rl?2+(R()*2|0):1+(R()*3|0),off=l===rl?0:(R()*2|0)*4;for(let i=0;i<n;i++)put('Tram',l,s0+off+i*12.05);const e=s0+off+n*12.05;end=Math.max(end,e);
      if(l===rl){put('Ramp',l,s0);for(let i=0;i<3;i++)coin(l,s0-4+i*1.7,.9+(1.2+i*1.7)/5.2*ROOF);if(s0>nextPower)power(l,s0+n*6,ROOF+1.05);line(l,s0+2,e-3,ROOF+.85)}
      else if(R()<.5&&L.includes(rl))line(l,s0+off+3,e-3,ROOF+.85)}
    if(!all){const len=end-s0;if(len>22&&len<60){const m=s0+len*.55,k=pick(['BarrierLow','Crates','BarrierHigh']);put(k,free,m);k==='BarrierHigh'?line(free,m-6,m+6,.45):arc(free,m,v)}else line(free,s0,end-2)}
    genS=end+gap*.95
  }else if(r<.94&&left>190){                                   // moving trams, one wave after another
    const n=2+(R()*(1+2*D)|0);genS+=4;let e=0;for(let i=0;i<n&&(genS<tn-75||!i);i++){const p=pass=near(),L=[0,1,2].filter(l=>l!==p);if(R()>.3+.6*D)L.splice(R()*2|0,1);for(const l of L)put('Tram',l,genS,.45);if(genS>nextPower&&i)power(p,genS);else line(p,genS-6,genS+7);e=genS;genS+=gap+8}
    const clear=e+42;let s=e+gap*.9;while(s<clear){pass=near();line(pass,s,Math.min(clear,s+10));s+=17}genS=Math.max(genS,clear)
  }else{let l=pass;for(let i=0;i<4;i++){line(l,genS,genS+8);genS+=11.5;l=clamp(l+pick([-1,1]),0,2)}pass=l;if(genS>nextPower)power(l,genS);else if(genS>nextGate)between(genS,v,gap);genS+=gap*.7}
}

/* ---------- actions ---------- */
function lane(d){if(mode!=='run'||run.dead)return;const t=pl.lane+d;if(t<0||t>2){bump();return}pl.from=pl.lane;pl.lane=t;pl.tilt=d;pl.laneT=run.t;Sound.play('lane')}
function jump(){if(mode!=='run'||run.dead||flying())return;if(pl.ground){pl.vy=VJ;pl.ground=false;pl.roll=0;anim('Jump',.06,1.15);Sound.play('jump');stat('jumps');puff(pl.x,pl.y+.1,0,5,'#fff1d8',1.6,.11,.8)}else{pl.buf='j';pl.bufT=.16}}
function roll(){if(mode!=='run'||run.dead||flying())return;if(!pl.ground){pl.vy=-25;pl.buf='r';pl.bufT=.6}else{pl.roll=.66;anim('Roll',.05,1.05);Sound.play('roll');stat('rolls');puff(pl.x,pl.y+.1,0,4,'#fff1d8',1.6,.10,.6)}}
function bump(){if(run.grace>0||rushing())return;Sound.play('bump');shake=.35;$('hurt').style.opacity=.55;setTimeout(()=>$('hurt').style.opacity=0,160);
  if(run.chase>0&&run.t>4.5&&!(run.pw.shield>0)){crash('The gulls got lunch');return}run.chase=7;Sound.play('gull');anim('Stumble',.06,1.5);pl.stum=.36}
function crash(why){if(run.dead)return;run.dead=.0001;run.why=why;run.slow=calm?0:.4;anim('Crash',.05,1.2);Sound.play('crash');Sound.music(false);shake=calm?0:.8;puff(pl.x,pl.y+.6,0,18,'#ffe9c4',4,.2,3,.8);puff(pl.x,pl.y+.9,0,10,'#ffc02e',4,.1,5,.9)}
function hit(o){if(o.hit||run.grace>0)return;
  if(run.pw.shield>0){run.pw.shield=0;o.hit=1;run.grace=1.25;Sound.play('smash');stat('smash');shake=.4;if(o.k==='Tram'){hop()}else o.m.visible=false;puff(pl.x,pl.y+.8,-.6,22,'#8ff0e6',5,.18,4,.7);toast('Saved!');return}
  crash(o.k==='Tram'&&o.mv?'Hit by a tram':'Lunch dropped')}
const hop=()=>{pl.vy=15.5;pl.y=Math.max(pl.y,1.3);pl.ground=false;pl.roll=0;anim('Jump',.05,.8)};
/** Rush mode: whatever is in the way goes flying */
function fling(o){const side=o.lane===1?pick([-1,1]):o.lane-1;o.hit=1;o.fly={t:0,x:0,y:0,s:0,vx:side*(7+R()*5),vy:11+R()*5,vs:(run.v||20)*1.5,rx:-(2+R()*3),rz:-side*(1.5+R()*3)};Sound.play('smash');stat('smash');const p=50*run.mult;run.score+=p;pop(`Smash! +${p}`);shake=Math.max(shake,.32);puff(pl.x,pl.y+1,-1,16,pick(['#ffe27a','#ff8a5a','#fff1d8']),7,.14,6,.6)}
function startRush(){run.rush=0;run.rushT=RUSH;stat('rush');Sound.play('rush');toast('Lunch Rush!');shake=.3;puff(pl.x,pl.y+1,-.8,20,'#ffd84a',6,.10,5,.7)}
const RUSH=7,charge=n=>{if(!rushing())run.rush=Math.min(1,run.rush+n)};
function grab(o){const k=o.p;Sound.play('power');stat('powers');puff(pl.x,pl.y+1,0,12,'#ffe27a',3,.1,3);
  if(k==='LunchBox'){const n=20+(R()*5|0)*10;addCoins(n);toast(`+${n} coins`);return}
  if(k==='Chili'){if(rushing())run.rushT=RUSH;else run.rush=1;return}
  const n={Magnet:'magnet',Shield:'shield',Double:'double',GliderIcon:'glider'}[k];run.pw[n]=PW[n][1];toast(PW[n][2]);
  if(n==='glider'){stat('fly');pl.roll=0;run.rushT=Math.min(run.rushT,.01);anim('Fly',.2);const v=speedAt(run.dist);let l=pl.lane;for(let s=run.dist+v*1.1;s<run.dist+v*(PW.glider[1]-.4);s+=15){line(l,s,s+9,(inTunnel(s+9)||inTunnel(s)?4.3:FLY)+.75);l=clamp(l+pick([-1,0,1]),0,2)}}}
const PW={magnet:['Magnet',11,'Coin magnet!'],shield:['Shield',22,'Bubble shield!'],double:['Double score',12,'Double score!'],glider:['Glider',6.5,'Up you go!']};
function addCoins(n){run.coins+=n;save.coins+=n;stat('coins',n)}
function deliver(ok){if(ok){run.streak++;const tip=5+5*Math.min(run.streak,7);addCoins(tip);charge(.2);stat('gates');Sound.play('deliver',run.streak);toast(run.streak>1?`Delivery x${run.streak}! +${tip}`:`Lunch delivered! +${tip}`);for(const c of['#ff6a4d','#ffd84a','#2ff0c8','#ff9fd0'])puff(pl.x,pl.y+1.6,-.4,7,c,5,.11,5,.9)}
  else if(run.streak>0){if(run.streak>1)pop('Missed a customer');run.streak=0}}

/* ---------- simulation ---------- */
const itemS=o=>o.mv?o.s+Math.min(62,Math.max(-40,o.s-run.dist))*o.mv:o.s;
function step(dt){
  run.t+=dt;U.time.value+=dt;
  if(run.dead){run.dead+=dt;if(run.dead>1.25&&mode==='run')over();pl.vy-=G*dt;pl.y=Math.max(pl.gy||0,pl.y+pl.vy*dt);return}
  run.boost=damp(run.boost,rushing()?1.32:1,3,dt);
  const base=speedAt(run.dist),v=base*run.boost*(run.t<.8?clamp(run.t/.8,.25,1):1)*(pl.stum>0?.86:1),d0=run.dist;run.v=v;run.top=Math.max(run.top,v);run.dist+=v*dt;U.dist.value=run.dist;
  const lv=(base-11)/3.2|0;if(lv>run.lvl){run.lvl=lv;pop('Faster!');Sound.play('faster')}
  if(stage(run.dist)>stage(d0)){run.maps++;stat('maps');toast(MAPS[mapAt(run.dist)].n);Sound.map(mapAt(run.dist));Sound.play('job')}
  while(genS<run.dist+185)gen();while(slabS<run.dist+175){slab(slabS);slabS+=SL}
  for(const k in run.pw)if(run.pw[k]>0){run.pw[k]-=dt;if(run.pw[k]<=0){Sound.play('end');if(k==='glider'){run.grace=2.2;pl.ground=false;pl.vy=0;anim('Jump',.2,.7)}}}
  if(run.rush>=1&&!flying())startRush();if(rushing()){run.rushT-=dt;if(run.rushT<=0){run.rushT=0;run.grace=Math.max(run.grace,1.4);Sound.play('end')}}
  run.grace=Math.max(0,run.grace-dt);run.bumpT=Math.max(0,(run.bumpT||0)-dt);run.chase=Math.max(0,run.chase-dt);pl.stum=Math.max(0,pl.stum-dt);pl.bufT-=dt;run.comboT-=dt;if(run.comboT<0)run.combo=0;
  const tx=(pl.lane-1)*LANE,sp=LANE/clamp(.19-.0022*(v-11),.135,.19),dx=clamp(tx-pl.x,-sp*dt,sp*dt),px=pl.x;pl.x+=dx;pl.tilt=damp(pl.tilt,Math.abs(tx-pl.x)>.15?Math.sign(tx-pl.x):0,14,dt);
  if(pl.roll>0){pl.roll-=dt;if(pl.roll<=0&&pl.ground)anim('Run',.1)}
  const H=pl.roll>0?.68:1.35;
  // floor under the feet: street, ramps and roofs
  let floor=0;
  if(!flying()){pl.vy-=G*dt;if(pl.ground)pl.vy=0}
  for(const o of items){if(SOFT[o.k]||o.fly)continue;o.z0=itemS(o);const a=o.z0+o.box.a,b=o.z0+o.box.b,lx=Math.abs((o.lane-1)*LANE-pl.x);
    if(lx<1.28&&run.dist>a-.25&&run.dist<b+.2){if(o.k==='Ramp'){const y=ROOF*clamp((run.dist-a)/5.2,0,1);if(pl.y>y-.75&&y>floor)floor=y}else if(o.k==='Tram'&&pl.y>ROOF-.7)floor=ROOF}}
  if(flying()){pl.y=damp(pl.y,inTunnel(run.dist+14)||inTunnel(run.dist)?4.3:FLY,3.2,dt);pl.ground=false;pl.vy=0}
  else{if(pl.ground){if(floor<pl.y-.35){pl.ground=false;pl.vy=0;if(pl.roll<=0)anim('Jump',.15,.9)}else pl.y=floor}
    if(!pl.ground){pl.y+=pl.vy*dt;if(pl.y<=floor&&pl.vy<=0){const f=pl.vy;pl.y=floor;pl.vy=0;pl.ground=true;Sound.play('land');if(f<-9)puff(pl.x,pl.y+.08,0,6,'#fff1d8',2.2,.12,.7);const b=pl.bufT>0?pl.buf:null;pl.buf=null;if(b==='j')jump();else if(b==='r')roll();else anim('Run',.1,run.v/11.8)}}}
  pl.gy=floor;if(pl.ground&&floor>=ROOF-.1)stat('roof',run.dist-d0);
  if(pl.ground&&pl.roll<=0&&act!==clips.Run&&pl.stum<=0)anim('Run',.12);if(act===clips.Run)act.timeScale=v/11.8;
  // collisions
  if(!flying())for(const o of items){if(SOFT[o.k]||o.hit||run.dead)continue;const a=o.z0+o.box.a,b=o.z0+o.box.b;if(run.dist<a-.3||run.dist>b+.25)continue;
    const ox=(o.lane-1)*LANE,lap=1.05+.30-Math.abs(ox-pl.x);
    if(!o.front&&run.dist>=a){o.front=1;                          // slipped out of its way at the last moment
      if((o.k==='Tram'||o.k==='Kiosk')&&!rushing()&&o.lane===pl.from&&o.lane!==pl.lane&&run.t-pl.laneT<.40&&pl.y<ROOF-.7){const p=25*run.mult;run.score+=p;charge(.12);stat('close');pop(`Close one! +${p}`);Sound.play('close')}}
    if(lap<=0)continue;const lo=o.box.lo;let hi=o.box.h;if(o.k==='Ramp')hi=ROOF*clamp((run.dist-a)/5.2,0,1);
    if(pl.y>=hi-(o.k==='Ramp'?.76:o.k==='Tram'?.7:.22)||pl.y+H<=lo)continue;
    if(rushing()){if(o.k!=='Ramp'&&lap>.3)fling(o);continue}
    const was=o.in;o.in=1;if(run.bumpT>0)continue;
    if(run.grace>0){                                              // still protected: hop onto trams, smash everything else
      if(o.k==='Tram'){if(pl.vy<9){hop();puff(pl.x,pl.y+.4,-.5,10,'#8ff0e6',4,.14,3)}run.grace=Math.max(run.grace,.5)}
      else if(o.k!=='Ramp'){o.hit=1;o.m.visible=false;Sound.play('smash');puff(pl.x,pl.y+.8,-.6,18,'#ffe9c4',5,.17,4,.7)}continue}
    const side=pl.x!==tx||dx?1:0,away=Math.abs(ox-tx)>1;
    if(side&&(was||run.dist-(v*dt*2.5)>a-.3)&&!away){pl.lane=pl.from;pl.x=px;bump();if(!run.dead)run.bumpT=.22;break}   // clipped its flank
    if(away||lap<.32)continue;                                    // already leaving the lane
    hit(o)}
  // pickups, customers and pads
  for(const o of items){if(!SOFT[o.k]||o.hit)continue;const ax=Math.abs((o.lane-1)*LANE-pl.x);
    if(o.k==='Power'){if(Math.abs(o.s-run.dist)<.8&&ax<1.1&&Math.abs(o.y-pl.y-.7)<1.4){o.hit=1;o.m.visible=false;grab(o)}}
    else if(run.dist>=o.s-.2){o.hit=1;if(o.k==='Gate'){if(!flying())deliver(ax<1.15&&pl.y<2.3)}
      else if(ax<1.1&&pl.y<.7&&!flying()){pl.vy=PADV;pl.ground=false;pl.roll=0;anim('Jump',.05,.62);Sound.play('pad');puff(pl.x,.3,0,12,'#ffd84a',4,.13,3);charge(.05);if(run.grace<.2)run.grace=.2}}}
  const mag=run.pw.magnet>0||rushing();
  for(const c of coinL){const dz=c.s-run.dist;if(c.g){c.g+=dt*4;const k=Math.min(1,c.g);c.x=lerp(c.x,pl.x,k*.5);c.y=lerp(c.y,pl.y+.8,k*.5);c.s=lerp(c.s,run.dist,k*.5)+v*dt*(1-k*.5)}
    else if(mag&&dz<11&&dz>-1&&Math.abs(c.y-pl.y)<4.5)c.g=.01;
    if(Math.abs(c.s-run.dist)<.75&&Math.abs(c.x-pl.x)<.9&&Math.abs(c.y-(pl.y+H*.55))<1.05){c.s=-1e9;addCoins(1);charge(.0125);run.score+=5*run.mult;run.combo=run.comboT>0?run.combo+1:0;run.comboT=.45;Sound.play('coin',run.combo);puff(pl.x+(c.x-pl.x)*.5,c.y,-.3,2,'#ffd84a',1.6,.07,2,.32)}}
  // passed things
  for(const o of items){if(SOFT[o.k])continue;if(!o.past&&run.dist>o.z0+o.box.b+.4){o.past=1;if(o.k==='BarrierHigh'&&Math.abs((o.lane-1)*LANE-pl.x)<1&&pl.y<1)stat('ducked');if(o.mv)stat('trams')}
    if(o.mv&&!o.rang&&o.s-run.dist<v*1.5){o.rang=1;if(Math.abs((o.lane-1)*LANE-pl.x)<3.2)Sound.play('bell')}
    if(o.fly){const f=o.fly;f.t+=dt;f.x+=f.vx*dt;f.y=Math.max(0,f.y+f.vy*dt);f.vy-=26*dt;f.s+=f.vs*dt}}
  items=items.filter(o=>{if(o.fly?o.fly.t>1.5:o.z0+(o.box?.b||0)<run.dist-9){give(o.m);return false}return true});coinL=coinL.filter(c=>c.s>run.dist-6);
  while(slabs.length&&slabs[0].s+SL<run.dist-(run.dist>30?14:80))slabs.shift().m.forEach(give);
  if(run.hints&&run.t>run.hints[0][0])toast(run.hints.shift()[1]),run.hints.length||(run.hints=null);
  run.score+=v*dt*run.mult*(run.pw.double>0||rushing()?2:1);stat('dist',v*dt);
  if(pl.ground&&pl.roll<=0&&R()<dt*9)puff(pl.x+(R()-.5)*.3,pl.y+.06,.3,1,['#f6e3c0','#f0b083','#8a7cc0','#ffffff'][mapAt(run.dist)],.7,.09,.7,.35);
  if(rushing()&&R()<dt*55)puff(pl.x+(R()-.5)*.5,pl.y+.2+R()*1.1,.35,1,['#ff5a4a','#ffb02e','#ffe76a','#4be0a8','#5ab4ff','#c07aff'][(run.t*9|0)%6],.5,.17,.5,.75);
  Sound.tempo(120+(base-11)*1.9+(rushing()?26:0));
}

/* ---------- drawing ---------- */
const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),v3=new THREE.Vector3(),s3=new THREE.Vector3(),e3=new THREE.Euler(),cp=new THREE.Vector3(),ct=new THREE.Vector3(),ha=new THREE.Vector3(),hb=new THREE.Vector3();
let camY=0,swing={x:0,y:0};
function place(dt){
  const T=U.time.value,d=run.dist;mood(d);
  skyU.star.value=M.star;skyU.aur.value=M.aur;seaU.foamK.value=M.foam;const now=mapAt(d+(d%STAGE>STAGE-TUN/2?TUN:0)),fx=FX[now],e0=1-Math.exp(-2*dt);
  fxU.vel.value.set(...fx.v);fxU.tint.value.lerp(col(fx.c),e0);fxU.size.value=fx.s;fxU.alpha.value=fx.n*(1-dark);fxU.h.value=canvas.height*.9;fxU.cy.value=camY*.8;weather.visible=dark<.98;
  streakU.asp.value=cam.aspect;const sk=calm?0:rushing()&&!run.dead?.85:mode==='run'&&!run.dead?clamp(((run.v||0)-19)/15,0,1)*.42:0;streakU.k.value=damp(streakU.k.value,sk,5,dt);streakU.tint.value.set(rushing()?'#ffe28a':'#ffffff');streaks.visible=streakU.k.value>.02;sky.position.copy(cam.position);
  const bx=Math.sin(d/210)*.00055*clamp(d/200,0,1),by=-.00072-.00022*Math.sin(d/330);U.bend.value.set(bx,by);
  for(const s of slabs)for(const m of s.m){m.position.z=-(s.s-d)+(m.userData.dz||0);}
  for(const o of items){o.m.position.z=-((o.fly?o.z0:itemS(o))-d);if(o.k==='Power'){o.m.position.y=o.y+Math.sin(T*3+o.s)*.12;o.m.rotation.y=T*2.4}
    else if(o.fly){const f=o.fly;o.m.position.set((o.lane-1)*LANE+f.x,f.y,o.m.position.z-f.s);o.m.rotation.set(f.rx*f.t,0,f.rz*f.t)}
    else if(o.k==='Pad'){o.m.position.y=0;o.m.scale.setScalar(1+.05*Math.sin(T*7))}else if(o.k==='Gate'){o.m.position.y=.05;o.m.scale.setScalar(1.06+.03*Math.sin(T*4))}else o.m.position.y=0}
  let n=0;for(const c of coinL){if(n>=MAXC||c.s<-1e8)continue;e3.set(0,T*4+c.s*.25,0);m4.compose(v3.set(c.x,c.y,-(c.s-d)),q4.setFromEuler(e3),s3.setScalar(c.g?Math.max(.3,1-c.g*.7):1));coins.setMatrixAt(n++,m4)}coins.count=n;coins.instanceMatrix.needsUpdate=true;
  P=P.filter(p=>(p.t+=dt)<p.l);P.forEach((p,i)=>{p.x+=p.vx*dt;p.y=Math.max(.04,p.y+p.vy*dt);p.vy-=6*dt;p.z+=p.vz*dt+(run.dead||mode==='title'?0:run.v||0)*dt*.8;const k=1-p.t/p.l;m4.compose(v3.set(p.x,p.y,p.z),q4.identity(),s3.setScalar(p.s*Math.sqrt(k)));puffs.setMatrixAt(i,m4);puffs.setColorAt(i,p.c)});puffs.count=P.length;puffs.instanceMatrix.needsUpdate=true;puffs.instanceColor.needsUpdate=true;
  // hero
  rig.position.set(pl.x,pl.y+(act===clips.Crash?0:0),0);rig.scale.setScalar(damp(rig.scale.x,rushing()?1.22:1,6,dt));rig.rotation.set(0,-pl.tilt*(flying()?.12:.34),-pl.tilt*(flying()?.42:.12));
  if(run.grace>0&&!flying()&&pl.stum<=0&&run.t>1)rig.visible=(T*16|0)%3!==0;else rig.visible=true;
  mixer.update(dt);rig.updateMatrixWorld(true);
  glider.visible=flying();if(glider.visible){hands[0].getWorldPosition(ha);hands[1].getWorldPosition(hb);const k=clamp((PW.glider[1]-run.pw.glider)*4,0,1);glider.position.set((ha.x+hb.x)/2,(ha.y+hb.y)/2+.02,(ha.z+hb.z)/2-.18);glider.rotation.set(.08,0,-pl.tilt*.35);glider.scale.setScalar(k*1.05)}
  bubble.visible=run.pw.shield>0&&(run.pw.shield>3||(T*8|0)%2);bubble.position.set(pl.x,pl.y+.74,-.02);bubble.scale.set(1,1.02+.02*Math.sin(T*5),1);
  blob.position.set(pl.x,(pl.gy||0)+.17,.05);blob.visible=!renderer.shadowMap.enabled&&!flying();blob.scale.setScalar(clamp(1-(pl.y-(pl.gy||0))*.2,.3,1));
  // gulls
  const c=mode==='title'?0:run.dead?1:rushing()?0:clamp(run.chase/1.2,0,1);gulls.forEach((g,i)=>{const p=T*9+g.ph,f=Math.sin(p);g.W[0].rotation.z=-f*.75;g.W[1].rotation.z=f*.75;let x,y,z,ry=0;
    if(mode==='title'){const a=T*.45+i*2.1;x=Math.cos(a)*3.4+.4;z=3.6+Math.sin(a)*2.6;y=2.7+i*.35+Math.sin(T*1.4+i)*.2;ry=-a+Math.PI}
    else if(run.dead){const a=T*2.4+i*2.1;x=pl.x+Math.cos(a)*1.05;z=.6+Math.sin(a)*1.05;y=pl.y+1.25+.2*Math.sin(T*5+i);ry=-a+Math.PI}
    else{x=pl.x*.9+g.x+Math.sin(T*1.7+i)*.2;y=pl.y+[1.5,1.8,2.35][i]+Math.sin(T*3+i)*.14;z=lerp(8,[1.0,.7,.2][i],c)}
    g.g.position.lerp(v3.set(x,y,z),1-Math.exp(-(run.dead?6:10)*dt));g.g.rotation.y=ry;g.g.visible=mode==='title'||c>0});
  clouds.forEach((k,i)=>{k.position.x+=dt*(.6+i%3*.4);if(k.position.x>300)k.position.x=-300});isles.forEach(k=>{k.visible=k.userData.k===now&&dark<.99;k.position.x=k.userData.x-bx*24000});
  // sun follows the player
  sun.position.copy(M.sd).multiplyScalar(52).add(v3.set(0,0,-9));sun.target.position.set(0,0,-9);
  // camera
  const tall=cam.aspect<.8;camY=damp(camY,pl.ground||flying()?pl.y:Math.max(pl.gy||0,pl.y*.55),flying()?5:7,dt);camT=damp(camT,mode==='title'?0:1,mode==='title'?4:3.4,dt);
  const e=camT*camT*(3-2*camT);
  v3.set(pl.x*.72,camY+(tall?3.75:3.25)+(flying()?-.2:0),tall?6.1:5.0);s3.set(pl.x*.8,camY+(tall?1.15:1.0),-7.5);
  const ty=tall?.95:.85;cp.set(tall?-.55:-1.2,1.12,tall?-5.1:-3.7).lerp(v3,e);if(e<1)cp.x+=Math.sin(e*Math.PI)*3.2;ct.set(0,ty,0).lerp(s3,e);
  shake=Math.max(0,shake-dt*1.6);if(shake&&!calm){cp.x+=Math.sin(T*71)*shake*.22;cp.y+=Math.sin(T*93)*shake*.18}
  cam.position.copy(cp);cam.lookAt(ct);if(!calm&&mode==='run')cam.rotateZ(-pl.tilt*.018);const fv=(tall?69:58)+clamp(((run.v||11)-11)*.62,0,17)*e-(1-e)*(tall?21:20);cam.fov=fv;const W=innerWidth,Hh=innerHeight,off=tall?0:-W*.2*(1-e);   // on the title, Pip stands right of the panels
  if(Math.abs(off)>.5)cam.setViewOffset(W,Hh,off,0,W,Hh);else{if(cam.view?.enabled)cam.clearViewOffset();cam.updateProjectionMatrix()}
}
/* ---------- interface ---------- */
const svg={magnet:'<path d="M5 4v9a7 7 0 0014 0V4h-5v9a2 2 0 01-4 0V4z" fill="#f4573a"/><path d="M5 4h5v4H5zM14 4h5v4h-5z" fill="#123645"/>',shield:'<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z" fill="#0b9a9a"/><path d="M12 6l4 1.6V12c0 2.700-2 4.400-4 5.600-2-1.200-4-2.900-4-5.600V7.600z" fill="#fff4de"/>',double:'<path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300L12 18.100l-6.500 3.500 1.300-7.300L1.500 9.200l7.300-1z" fill="#ffb51f"/><text x="12" y="16" font-size="9" font-weight="800" text-anchor="middle" fill="#123645">x2</text>',glider:'<path d="M1 11C5 4 19 4 23 11l-5-1-6 2-6-2z" fill="#f4573a"/><path d="M7 11l5 9 5-9" fill="none" stroke="#123645" stroke-width="2"/>'};
const pwEl={};for(const k in PW){const d=document.createElement('div');d.className='pw';d.hidden=true;d.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${svg[k]}</svg><div>${PW[k][0]}<u><i></i></u></div>`;$('powers').append(d);pwEl[k]=d}
const fmt=n=>Math.floor(n).toLocaleString('en-US');
function pop(t){const e=$('pop');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function hud(){$('kmh').textContent=Math.round((run.v||0)*3.6);$('meter').style.transform=`scaleX(${rushing()?run.rushT/RUSH:run.rush})`;$('rush').classList.toggle('hot',rushing());$('streak').hidden=run.streak<2;$('streak').textContent=`Deliveries x${run.streak}`;$('pts').textContent=fmt(run.score);$('cn').textContent=fmt(run.coins);$('mult').textContent='x'+run.mult*(run.pw.double>0||rushing()?2:1);for(const k in PW){const t=run.pw[k]>0;pwEl[k].hidden=!t;if(t)pwEl[k].querySelector('i').style.transform=`scaleX(${run.pw[k]/PW[k][1]})`}}
function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
const speaker=on=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${on?'<path d="M16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/>':'<path d="M17 9.500l5 5M22 9.500l-5 5"/>'}</svg>`;
const sndUI=()=>document.querySelectorAll('.snd').forEach(b=>b.innerHTML=speaker(Sound.on));
let look=save.wear;
function dress(i){const c=WEAR[i].c;for(const k in c)skin[k]?.color.set(c[k])}
function titleUI(){const w=WEAR[look],own=save.own.includes(look);$('bank').textContent=fmt(save.coins);$('wn').textContent=w.n;$('ws').textContent=own?(save.wear===look?'Running today':'Ready to run'):`Costs ${fmt(w.cost)} coins`;$('buy').hidden=own;$('buy').textContent=save.coins>=w.cost?`Hire ${w.n}`:`${fmt(w.cost-save.coins)} coins to go`;$('buy').disabled=save.coins<w.cost;$('play').hidden=!own;$('best').textContent=save.best?`Best ${fmt(save.best)}`:'';$('jobsH').textContent=jobHead();jobRows($('jobL'));dress(look);$('mn').textContent=MAPS[save.map%4].n;$('ms').textContent='Start here'}
function goMap(d){save.map=(save.map+d+4)%4;store();reset();anim('Idle',.1);titleUI()}
function title(){mode='title';document.body.classList.remove('playing');for(const k of['pause','over'])$(k).hidden=true;$('title').hidden=false;look=save.wear;reset();items.forEach(o=>give(o.m));items=[];coinL=[];anim('Idle',.2);titleUI();hud();Sound.music(false)}
function start(){Sound.init();if(!save.own.includes(look))return;save.wear=look;store();reset();mode='run';document.body.classList.add('playing');$('title').hidden=$('over').hidden=$('pause').hidden=true;anim('Run',.15);act.timeScale=1;Sound.map(first);Sound.music(true);if(!save.best){const k=matchMedia('(hover:hover)').matches;run.hints=[[.7,k?'← → change lane':'Swipe sideways'],[2.8,k?'↑ to jump':'Swipe up to jump'],[5.2,k?'↓ to roll':'Swipe down to roll'],[7.6,'Fill the bar for a rush!']]}
  Sound.play('gull');hud();canvas.focus?.()}
function pause(v){if(v&&mode==='run'&&!run.dead){mode='pause';$('pause').hidden=false;Sound.duck(1);$('resume').focus()}else if(!v&&mode==='pause'){mode='run';$('pause').hidden=true;Sound.duck(0)}}
function over(){mode='over';const s=Math.floor(run.score),best=s>save.best;if(best)save.best=s;
  let up=0;if(jobs().length&&jobs().every((j,i)=>save.job[i]>=j[1])){save.set++;save.job=[0,0,0];up=1}
  store();$('oh').textContent=run.why;$('os').textContent=fmt(s);$('ob').textContent=up?`All jobs finished! Scores now count x${save.set+1}.`:best?'That is a new best!':`Best ${fmt(save.best)}`;
  $('stats').innerHTML=[[fmt(run.st.dist||0)+' m','distance'],[fmt(run.coins),'coins'],[fmt(run.st.gates||0),'deliveries'],[Math.round(run.top*3.6)+' km/h','top speed']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');
  $('ojh').textContent=jobHead();jobRows($('ojl'));const c=100*2**run.revives;$('revive').hidden=up||save.coins<c;$('revive').textContent=`Carry on for ${c} coins`;$('revive').dataset.c=c;$('over').hidden=false;$('again').focus();document.body.classList.remove('playing')}
function revive(){const c=+$('revive').dataset.c;if(save.coins<c)return;save.coins-=c;store();run.revives++;run.dead=0;run.t=1;run.chase=0;pl.stum=0;mode='run';$('over').hidden=true;document.body.classList.add('playing');
  items=items.filter(o=>{if(itemS(o)<run.dist+speedAt(run.dist)*2.2){give(o.m);return false}return true});pl.y=0;pl.gy=0;pl.vy=0;pl.ground=true;pl.x=(pl.lane-1)*LANE;run.grace=2.5;anim('Run',.1);Sound.music(true);toast('Off you go!')}
const ui=(id,f)=>$(id).addEventListener('click',()=>{Sound.init();Sound.play('ui');f()});
ui('play',start);ui('again',()=>{look=save.wear;dress(look);start()});ui('home',title);ui('quit',()=>{mode='run';run.why='Run ended';over();$('pause').hidden=true;Sound.music(false);Sound.duck(0)});ui('resume',()=>pause(false));ui('pauseBtn',()=>pause(true));ui('revive',revive);
ui('prev',()=>{look=(look+WEAR.length-1)%WEAR.length;titleUI()});ui('next',()=>{look=(look+1)%WEAR.length;titleUI()});
ui('mprev',()=>goMap(-1));ui('mnext',()=>goMap(1));
ui('buy',()=>{const w=WEAR[look];if(save.coins<w.cost)return;save.coins-=w.cost;save.own.push(look);save.wear=look;store();Sound.play('power');titleUI()});
const snd=()=>{Sound.init();Sound.toggle();sndUI()};document.querySelectorAll('.snd').forEach(b=>b.addEventListener('click',snd));
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='m'&&!e.repeat){snd();return}
  if(mode==='run'){const f={arrowleft:()=>lane(-1),a:()=>lane(-1),arrowright:()=>lane(1),d:()=>lane(1),arrowup:jump,w:jump,' ':jump,arrowdown:roll,s:roll,p:()=>pause(true),escape:()=>pause(true)}[k];if(f){e.preventDefault();if(!e.repeat)f()}}
  else if(mode==='pause'&&(k==='p'||k==='escape')){e.preventDefault();pause(false)}
  else if(mode==='title'){if(k==='arrowleft')$('prev').click();else if(k==='arrowright')$('next').click();else if((k===' '||k==='enter')&&document.activeElement.tagName!=='BUTTON'&&!$('play').hidden){e.preventDefault();$('play').click()}}});
let sw=null;addEventListener('pointerdown',e=>{window.focus();if(e.target.closest('button'))return;sw={x:e.clientX,y:e.clientY,id:e.pointerId}});
addEventListener('pointermove',e=>{if(!sw||sw.id!==e.pointerId||mode!=='run')return;const x=e.clientX-sw.x,y=e.clientY-sw.y;if(Math.max(Math.abs(x),Math.abs(y))<26)return;Math.abs(x)>Math.abs(y)?lane(Math.sign(x)):y<0?jump():roll();sw=null});
addEventListener('pointerup',()=>sw=null);addEventListener('pointercancel',()=>sw=null);addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause(true);Sound.sleep(1);store()}else Sound.sleep(0)});addEventListener('blur',()=>pause(true));

/* ---------- loop with automatic quality ---------- */
let ratio=Math.min(devicePixelRatio||1,1.75);
function size(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
let prev=0,acc=0,slow=0,cnt=0,live=true;
function frame(t){if(!live)return;requestAnimationFrame(frame);const raw=(t-prev)/1000;prev=t;const dt=Math.min(raw,.05);tick(dt);renderer.render(scene,cam);
  if(raw<.2){acc+=raw;if(++cnt===50){const f=cnt/acc;cnt=acc=0;if(f<46&&!document.hidden){if(++slow>=2){slow=0;if(ratio>1.01)ratio=Math.max(1,ratio-.35);else if(sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null}else if(renderer.shadowMap.enabled){renderer.shadowMap.enabled=false;sun.castShadow=false;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}else if(ratio>.7)ratio=.7;size()}}else slow=0}}}
function tick(dt){if(mode==='pause')return;if(run.slow>0){run.slow-=dt;dt*=.35}if(mode==='run'){for(let r=dt;r>1e-5;r-=1/90)step(Math.min(r,1/90));hud()}else{U.time.value+=dt;if(mode==='over')run.dead+=dt}place(dt)}
sndUI();title();camT=0;place(.016);renderer.compile(scene,cam);load(100);$('load').hidden=true;requestAnimationFrame(t=>{prev=t;frame(t)});
window.LunchRush={reset,goMap,startRush,deliver,extra,put,SOFT,mapAt,inTunnel,speedAt,get mode(){return mode},get run(){return run},get items(){return items},pl,step,tick,lane,jump,roll,start,itemS,save,scene,renderer,cam,grab,toast,titleUI,draw(){renderer.render(scene,cam)},stop(){live=false},LANE,BOX,ROOF,gulls};
})();
