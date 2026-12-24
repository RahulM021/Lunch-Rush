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
renderer.toneMapping=THREE.NeutralToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,900);scene.fog=new THREE.Fog(0xffffff,70,176);
const U={bend:{value:new THREE.Vector2(0,-.0009)},time:{value:0},dist:{value:0}};
const BEND='float bd=max(0.,-mvPosition.z-7.);mvPosition.xy+=uBend*bd*bd;';
const bend=m=>{m.onBeforeCompile=s=>{s.uniforms.uBend=U.bend;s.vertexShader='uniform vec2 uBend;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+BEND+'gl_Position=projectionMatrix*mvPosition;')};return m};
const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;
Object.assign(sun.shadow.camera,{left:-17,right:17,top:34,bottom:-16,near:1,far:110});scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,1.6);scene.add(hemi);
// four times of day; the run drifts through them
const col=h=>new THREE.Color(h);
const MOODS=[
 {top:'#2a9be0',hor:'#c9f0f4',sun:'#fff0d2',si:2.7,sky:'#e4f4ff',gnd:'#ecdcc6',hi:2.25,glow:.35,win:0,sea:'#17a3b8',sea2:'#7fe0dc',star:0,sd:[-.55,.72,.42]},
 {top:'#4a86d8',hor:'#ffd9a0',sun:'#ffcf8a',si:2.7,sky:'#fff0dc',gnd:'#e8c8a8',hi:1.95,glow:.6,win:.10,sea:'#1f8fae',sea2:'#ffd9a4',star:0,sd:[-.75,.46,.38]},
 {top:'#5b4aa8',hor:'#ff9a78',sun:'#ff9a62',si:2.3,sky:'#eec0e4',gnd:'#c08c98',hi:1.8,glow:1.2,win:.55,sea:'#5e62ae',sea2:'#ffab86',star:.25,sd:[-.8,.36,.30]},
 {top:'#141f55',hor:'#4a68b4',sun:'#a9c4ff',si:1.5,sky:'#8fa9f5',gnd:'#5e5ea0',hi:1.7,glow:2.2,win:1.25,sea:'#20408c',sea2:'#86a8ea',star:1,sd:[-.45,.75,.40]}
].map(m=>{for(const k of['top','hor','sun','sky','gnd','sea','sea2'])m[k]=col(m[k]);m.sd=new THREE.Vector3(...m.sd).normalize();return m});
const M={};for(const k in MOODS[0])M[k]=MOODS[0][k].clone?MOODS[0][k].clone():MOODS[0][k];
function mood(d){const x=(d/650)%4,i=x|0,t=clamp((x-i-.55)/.45,0,1),A=MOODS[i],B=MOODS[(i+1)%4],e=t*t*(3-2*t);
  for(const k in M)if(typeof M[k]==='number')M[k]=lerp(A[k],B[k],e);else M[k].copy(A[k]).lerp(B[k],e);M.sd.normalize();
  scene.fog.color.copy(M.hor);sun.color.copy(M.sun);sun.intensity=M.si;hemi.color.copy(M.sky);hemi.groundColor.copy(M.gnd);hemi.intensity=M.hi;
  MAT.Glow.emissiveIntensity=M.glow;MAT.Glass.emissiveIntensity=M.win}
const skyU={top:{value:M.top},hor:{value:M.hor},sunc:{value:M.sun},sd:{value:M.sd},star:{value:0},time:U.time};
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,20),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 top,hor,sunc,sd;uniform float star,time;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5);}
 void main(){vec3 n=normalize(d);float y=clamp((n.y+.05)/.62,0.,1.);vec3 c=mix(hor,top,pow(y,.75));vec3 s=normalize(vec3(sd.x*.75,.30,-1.));float a=max(dot(n,s),0.);c+=sunc*(pow(a,24.)*.22+smoothstep(.9984,.9988,a)*.8);
 vec3 g=floor(n*130.);float r=h(g);vec3 f=fract(n*130.)-.5;c+=star*step(.9965,r)*smoothstep(.45,.0,length(f))*smoothstep(.05,.4,n.y)*(.6+.4*sin(time*2.+r*900.));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
// sea
const seaU={uBend:U.bend,a:{value:M.sea},b:{value:M.sea2},hor:{value:M.hor},time:U.time,dist:U.dist};
const sea=new THREE.Mesh(new THREE.PlaneGeometry(520,250,60,60).rotateX(-Math.PI/2).translate(0,-1.35,-95),new THREE.ShaderMaterial({uniforms:seaU,
 vertexShader:`uniform vec2 uBend;uniform float dist;varying vec2 w;varying float z;void main(){w=vec2(position.x,position.z-dist);vec4 mvPosition=modelViewMatrix*vec4(position,1.);z=-mvPosition.z;${BEND}gl_Position=projectionMatrix*mvPosition;}`,
 fragmentShader:`uniform vec3 a,b,hor;uniform float time;varying vec2 w;varying float z;
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1,0),vec2(12.9,78.2)),dot(i+vec2(0,1),vec2(12.9,78.2)),dot(i+1.,vec2(12.9,78.2))))*43758.);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
 void main(){vec2 p=vec2(w.x,mod(w.y,4096.));float q=n(p*vec2(.22,.5)+time*.25)+n(p*vec2(.45,1.1)-time*.35)*.6;float foam=smoothstep(1.12,1.2,q);float g=smoothstep(.55,1.05,q);
 vec3 c=mix(a,b,g*.38+clamp((z-30.)/150.,0.,.45));c=mix(c,vec3(1.),foam*.75);float edge=abs(w.x);c=mix(c,mix(a,b,.6),smoothstep(14.,9.,edge)*.5);c=mix(c,hor,smoothstep(80.,190.,z));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sea.frustumCulled=false;scene.add(sea);

/* ---------- models from Blender ---------- */
const bin=atob(window.LUNCH_RUSH_GLB),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);window.LUNCH_RUSH_GLB=null;
const gltf=await new GLTFLoader().parseAsync(buf.buffer,'');load(82,'Hanging the shop signs');
// one small painted room for reflections on paintwork, glass and coins
const env=(()=>{const s=new THREE.Scene(),g=new THREE.SphereGeometry(10,24,16),c=[],p=g.attributes.position,v=new THREE.Color();for(let i=0;i<p.count;i++){const y=p.getY(i)/10;v.set(y>.02?'#8fd2f5':'#c7a878').lerp(col(y>.02?'#ffffff':'#fbe6c0'),y>.02?Math.exp(-y*4):Math.exp(y*6));c.push(v.r,v.g,v.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));const l=new THREE.Mesh(new THREE.SphereGeometry(1.6),new THREE.MeshBasicMaterial({color:new THREE.Color(7,6.4,5)}));l.position.set(-4,7,3);s.add(l);const pm=new THREE.PMREMGenerator(renderer);return pm.fromScene(s,.03).texture})();
const std=o=>bend(new THREE.MeshStandardMaterial({envMap:env,...o}));
const MAT={Palette:bend(new THREE.MeshLambertMaterial({vertexColors:true})),Paint:std({vertexColors:true,roughness:.38,envMapIntensity:.55}),Glass:std({color:'#2f7fa0',roughness:.08,metalness:.2,envMapIntensity:1.1,emissive:'#ffc560',emissiveIntensity:0}),
 Glow:std({color:'#ffe9b8',emissive:'#ffd27a',emissiveIntensity:.5,envMapIntensity:.3}),Gold:std({color:'#ffc21a',roughness:.28,metalness:.35,envMapIntensity:1,emissive:'#e08a00',emissiveIntensity:.55}),Chrome:std({color:'#cfd9e2',roughness:.3,metalness:.55,envMapIntensity:1})};
const floats=(a,n)=>{const o=new Float32Array(a.count*n);for(let i=0;i<a.count;i++)for(let k=0;k<n;k++)o[i*n+k]=a.getComponent(i,k);return new THREE.BufferAttribute(o,n)};
gltf.scene.updateMatrixWorld(true);
const byName={};gltf.scene.traverse(o=>{if(o.name)byName[o.name]=o});
function parts(name,m=new THREE.Matrix4()){const out=[];byName[name].traverse(o=>{if(!o.isMesh||(o.parent.name.startsWith('GullWing')&&!name.startsWith('GullWing')))return;const g=new THREE.BufferGeometry(),s=o.geometry.attributes;g.setAttribute('position',floats(s.position,3));g.setAttribute('normal',floats(s.normal,3));
  g.setAttribute('color',s.color?floats(s.color,3):new THREE.BufferAttribute(new Float32Array(s.position.count*3).fill(1),3));g.setIndex(o.geometry.index);g.applyMatrix4(o.matrixWorld).applyMatrix4(m);out.push([o.material.name,g])});return out}
const cache={};
/** merge a list of parts into one mesh per material */
function bake(list,cast=true,receive=true){const by={};for(const[m,g]of list)(by[m]??=[]).push(g);const grp=new THREE.Group();for(const m in by){const g=by[m].length>1?BGU.mergeGeometries(by[m]):by[m][0];g.computeBoundingSphere();g.boundingSphere.radius+=9;const e=new THREE.Mesh(g,MAT[m]);e.castShadow=cast&&m!=='Glow';e.receiveShadow=receive;grp.add(e)}return grp}
const proto=n=>cache[n]??=bake(parts(n));
const pools={};const take=n=>{const o=pools[n]?.pop()||proto(n).clone();o.userData.k=n;o.visible=true;o.scale.setScalar(1);o.rotation.set(0,0,0);scene.add(o);return o};const give=o=>{scene.remove(o);(pools[o.userData.k]??=[]).push(o)};

/* ---------- town, built from slabs 24 m long ---------- */
const SL=24,mx=(x,y,z,ry=0,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry),new THREE.Vector3(s,s,s));
const slabGeo=(c,x0,x1,y,h)=>{const g=new THREE.BoxGeometry(x1-x0,h,SL,3,1,4).toNonIndexed();g.deleteAttribute('uv');const n=g.attributes.position.count,a=new Float32Array(n*3),k=col(c);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.setIndex([...Array(n).keys()]);g.translate((x0+x1)/2,y-h/2,-SL/2);return['Palette',g]};
// left-hand sides: facades look towards +X; right-hand sides are the same slab turned round
const HOUSES=['HouseCoral','HouseCream','HousePink','HouseTeal','HouseMustard','HouseSky'],HW={HouseCoral:6.3,HouseCream:7.9,HousePink:6.3,HouseTeal:6.7,HouseMustard:7.9,HouseSky:6.3};
const TOWN=[['HouseCoral','HouseMustard','HouseTeal'],['HouseCream','HousePink','HouseSky'],['HouseTeal','HouseCream','HouseCoral'],['HouseSky','HouseMustard','HousePink'],['HouseMustard','HouseTeal','HouseSky'],['HousePink','HouseCoral','HouseCream']];
function town(i){const l=[],row=TOWN[i],used=row.reduce((a,h)=>a+HW[h],0),gap=(SL-used)/3;let z=-gap/2;
  l.push(slabGeo('#cbb990',-40,-8.2,.13,1.8));
  for(const h of row){l.push(...parts(h,mx(-8.7,.13,z-HW[h]/2)));z-=HW[h]+gap}
  const back=TOWN[(i+3)%6];back.forEach((h,k)=>l.push(...parts(h,mx(-17.5-k%2*2,1.2,-4-k*8,0,1.12))));
  const P=(n,x,z,r=0,s=1)=>l.push(...parts(n,mx(x,.15,z,r,s)));
  P('Lamp',-4.75,-3);P('Lamp',-4.75,-15);
  if(i%2){P('Tree',-5.3,-9,0,.85);P('Bench',-7.6,-19.5);P('Planter',-7.9,-1.6)}else{P('Cafe',-6.5,-8.2);P('Planter',-5.0,-20.5);P('Tree',-5.4,-11.6,1,.8)}
  if(i%3===0)P('Pole',-4.65,-22,0,1.22);return l}
function harbour(i){const l=[],P=(n,x,z,r=0,s=1,y=.15)=>l.push(...parts(n,mx(x,y,z,r,s)));
  P('Railing',-8.35,-6);P('Railing',-8.35,-18);P('Lamp',-4.75,-3);P('Lamp',-4.75,-15);
  if(i===0){P('Palm',-6.6,-8,.5);P('Bench',-7.1,-5.2,Math.PI);P('BoatA',-14,-10,.5,1.5,-1.4);P('Palm',-6.8,-20,2.2,.9)}
  if(i===1){P('Cafe',-6.4,-7.5);P('Cafe',-6.4,-12.2);P('Planter',-7.7,-20);P('BoatB',-13,-15,-.4,1.7,-1.4);P('BoatA',-25,-7,1.1,1.9,-1.4)}
  if(i===2){P('Palm',-6.7,-10.5,1.4,1.05);P('Planter',-7.7,-4);P('Lighthouse',-31,-12,0,1.35,-1.6);P('BoatA',-16,-20,-.5,1.5,-1.4)}
  if(i===3){P('Tree',-6.3,-9,0,.9);P('Bench',-7.1,-14,Math.PI);P('Tree',-6.3,-19,2,.8);P('BoatB',-17,-6,.3,1.7,-1.4);P('BoatA',-30,-16,.2,2,-1.4);P('Pole',-4.65,-22,0,1.22)}
  return l}
const flip=new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0,0,-SL);
const SIDES={};for(const[k,n,f]of[['T',6,town],['H',4,harbour]])for(let i=0;i<n;i++){const l=f(i);SIDES['L'+k+i]=bake(l);SIDES['R'+k+i]=bake(l.map(([m,g])=>[m,g.clone().applyMatrix4(flip)]));}
cache.Street=bake([...parts('Track'),...parts('Track',mx(0,0,-12))],false);for(const k in SIDES)cache[k]=SIDES[k];
let slabs=[],slabS=0,zone={L:'T',R:'H',n:5},last={L:-1,R:-1};
function slab(s){const o={s,m:[take('Street')]};if(--zone.n<0){const r=R();[zone.L,zone.R]=r<.34?['T','H']:r<.66?['H','T']:r<.9?['T','T']:['H','H'];zone.n=3+R()*4|0}
  for(const d of['L','R']){const t=zone[d],n=t==='T'?6:4;let i=R()*n|0;if(i===last[d])i=(i+1)%n;last[d]=i;o.m.push(take(d+t+i))}
  if(R()<.3){const b=take('Bunting');b.userData.dz=-6;o.m.push(b)}slabs.push(o)}
// far scenery that never comes close
const clouds=[];for(let i=0;i<11;i++){const c=bake(parts('Cloud'),false,false);c.children[0].material=new THREE.MeshLambertMaterial({color:'#fff',fog:false,emissive:'#fff',emissiveIntensity:.25});const s=7+R()*9;c.scale.set(s,s*.8,s);c.position.set((i-5)*52+R()*20,44+R()*60,-280-R()*140);c.traverse(o=>o.frustumCulled=false);scene.add(c);clouds.push(c)}
const isles=[];for(const[x,z,s]of[[-120,-150,1.7],[105,-165,1.5],[62,-150,.8]]){const c=bake(parts('Island'),false,false);c.scale.setScalar(s);c.position.set(x,-2,z);c.userData.x=x;c.traverse(o=>o.frustumCulled=false);scene.add(c);isles.push(c)}

/* ---------- hero ---------- */
const rig=byName.PipRig;scene.add(rig);rig.position.set(0,0,0);const skin={};
rig.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;const n=o.material.name;skin[n]=o.material=std({color:o.material.color,roughness:n==='ink'?.12:n==='shoe'||n==='bag'?.45:.72,envMapIntensity:n==='ink'?1.3:.45})}});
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
const save={coins:0,best:0,own:[0],wear:0,set:0,job:[0,0,0]};try{Object.assign(save,JSON.parse(localStorage.getItem('lunch-rush')||'{}'))}catch{}
const store=()=>{try{localStorage.setItem('lunch-rush',JSON.stringify(save))}catch{}};
// [stat, target, text, counted within one run]
const JOBS=[[['coins',60,'Collect 60 coins in one run',1],['jumps',15,'Jump 15 times'],['dist',500,'Run 500 m in one run',1]],
 [['rolls',20,'Roll 20 times'],['roof',150,'Run 150 m on tram roofs'],['coins',120,'Collect 120 coins in one run',1]],
 [['powers',5,'Pick up 5 power-ups'],['dist',1000,'Run 1,000 m in one run',1],['ducked',25,'Slip under 25 signs']],
 [['fly',2,'Fly the glider twice'],['coins',220,'Collect 220 coins in one run',1],['trams',30,'Pass 30 moving trams']],
 [['roof',250,'Run 250 m on roofs in one run',1],['smash',4,'Smash 4 things with a shield'],['dist',1800,'Run 1,800 m in one run',1]],
 [['coins',400,'Collect 400 coins in one run',1],['powers',6,'Pick up 6 power-ups in one run',1],['dist',2600,'Run 2,600 m in one run',1]]];
const jobs=()=>JOBS[save.set]||[];
function stat(k,n=1){run.st[k]=(run.st[k]||0)+n;jobs().forEach((j,i)=>{if(j[0]!==k||save.job[i]>=j[1])return;save.job[i]=j[3]?Math.max(save.job[i],Math.min(j[1],Math.floor(run.st[k]))):Math.min(j[1],save.job[i]+n);if(save.job[i]>=j[1]){toast('Job done!');Sound.play('job')}})}
const jobRows=el=>{el.replaceChildren(...jobs().map((j,i)=>{const d=document.createElement('div');d.className='job'+(save.job[i]>=j[1]?' done':'');const a=document.createElement('span'),b=document.createElement('span');a.textContent=j[2];b.textContent=save.job[i]>=j[1]?'done':`${Math.floor(save.job[i])}/${j[1]}`;d.append(a,b);return d}))};
const jobHead=()=>jobs().length?`Today’s jobs: finish all three for a x${save.set+2} score`:`All jobs finished. Your score counts x${save.set+1}`;

/* ---------- run state ---------- */
const LANE=2.5,ROOF=2.9,G=35,VJ=11.6;
let mode='title',run,items=[],coinL=[],genS=0,block=[0,0,0],pass=1,nextPower=0,camT=0,shake=0;
const pl={};
const speedAt=d=>13+17*(1-Math.exp(-d/2600));
function reset(){
  for(const o of items)give(o.m);items=[];coinL=[];P=[];for(const s of slabs)s.m.forEach(give);slabs=[];zone={L:'T',R:'H',n:5};
  slabS=-72;while(slabS<190){slab(slabS);slabS+=SL}
  run={dist:0,score:0,coins:0,st:{},mult:save.set+1,chase:4,pw:{},grace:0,dead:0,combo:0,comboT:0,revives:0,t:0,fly:0};
  Object.assign(pl,{lane:1,x:0,y:0,vy:0,ground:true,roll:0,buf:null,bufT:0,lx:0,tilt:0,h:1.35,stum:0,from:1,on:null});
  genS=46;block=[0,0,0];pass=1;nextPower=130;shake=0;U.dist.value=0;
}
const flying=()=>run.pw.glider>0;

/* ---------- level generator: every row leaves at least one lane you can get through ---------- */
const BOX={BarrierLow:{h:.95,a:-.15,b:.15,lo:0},Crates:{h:.95,a:-.35,b:.35,lo:0},BarrierHigh:{h:2.55,a:-.12,b:.12,lo:1.02},Kiosk:{h:2.75,a:-.1,b:1.45,lo:0},Tram:{h:ROOF,a:0,b:12,lo:0},Ramp:{h:ROOF,a:-5.2,b:0,lo:0}};
const TRAMS=['TramTeal','TramCoral','TramMustard'];
function put(k,lane,s,mv=0,model){const m=take(model||(k==='Tram'?(R()<.3&&!mv?'Wagon':pick(TRAMS)):k));m.position.x=(lane-1)*LANE;const o={k,lane,s,z0:s,mv,m,box:BOX[k],hit:0};items.push(o);return o}
const coin=(lane,s,y=.85)=>coinL.push({x:(lane-1)*LANE,s,y,g:0});
const line=(lane,s0,s1,y=.85,st=1.9)=>{for(let s=s0;s<=s1;s+=st)coin(lane,s,y)};
const arc=(lane,s,v,base=0)=>{const T=2*VJ/G,L=v*T;for(let i=-3;i<=3;i++){const u=i/3*.42;coin(lane,s+u*L,base+.75+VJ*VJ/(2*G)*(1-(u*2)**2))}};
function power(lane,s,y=1.05){const r=R(),k=r<.27?'Magnet':r<.52?'Shield':r<.76?'Double':r<.90?'GliderIcon':'LunchBox';const m=take(k);m.position.x=(lane-1)*LANE;m.scale.setScalar(1.35);items.push({k:'Power',p:k,lane,s,z0:s,y,m,mv:0});nextPower=s+190+R()*150}
const near=()=>{const c=[pass-1,pass,pass+1].filter(l=>l>=0&&l<3&&(l!==pass||R()<.45));return c.length?pick(c):pass};
function gen(){
  const v=speedAt(genS),D=clamp(genS/2600,0,1),gap=(v*(1.12-.14*D)+4)*(genS<150?1.25:1),r=R();
  if(genS<150||r<.40){                                         // rows of street clutter
    const n=genS<150?2:2+(R()*2|0);for(let i=0;i<n;i++){const p=pass=near(),s=genS;let kind='';
      for(let l=0;l<3;l++){const q=R();let k='';
        if(l===p)k=q<.34-.16*D?'':q<.68?pick(['BarrierLow','Crates']):'BarrierHigh';
        else if(genS<150)k=q<.5?'Kiosk':q<.75?'BarrierLow':'';else k=q<.42?'Kiosk':q<.62?pick(['BarrierLow','Crates']):q<.82?'BarrierHigh':D>.5?'Kiosk':'';
        if(k)put(k,l,s);if(l===p)kind=k}
      if(!kind){if(s>nextPower)power(p,s);else line(p,s-7,s+7)}else if(kind==='BarrierHigh')line(p,s-6,s+6,.45);else arc(p,s,v);
      genS+=gap}
  }else if(r<.74){                                             // parked trams, sometimes with a ramp to the roofs
    const all=D>.22&&R()<.32+.2*D,two=all||R()<.35+.4*D,free=near();pass=free;const L=[0,1,2].filter(l=>l!==free);if(!two)L.splice(R()*2|0,1);if(all)L.push(free);
    const rl=all?free:R()<.62?pick(L):-1;let end=genS;const s0=genS+(rl>=0?5.2:0);
    for(const l of L){const n=l===rl?2+(R()*2|0):1+(R()*3|0),off=l===rl?0:(R()*2|0)*4;for(let i=0;i<n;i++)put('Tram',l,s0+off+i*12.05);const e=s0+off+n*12.05;end=Math.max(end,e);
      if(l===rl){put('Ramp',l,s0);for(let i=0;i<3;i++)coin(l,s0-4+i*1.7,.9+(1.2+i*1.7)/5.2*ROOF);if(s0>nextPower)power(l,s0+n*6,ROOF+1.05);line(l,s0+2,e-3,ROOF+.85)}
      else if(R()<.5&&L.includes(rl))line(l,s0+off+3,e-3,ROOF+.85)}
    if(!all){const len=end-s0;if(len>22&&len<60){const m=s0+len*.55,k=pick(['BarrierLow','Crates','BarrierHigh']);put(k,free,m);k==='BarrierHigh'?line(free,m-6,m+6,.45):arc(free,m,v)}else line(free,s0,end-2)}
    genS=end+gap*.95
  }else if(r<.93){                                             // moving trams, one wave after another
    const n=2+(R()*(1+2*D)|0);genS+=4;let e=0;for(let i=0;i<n;i++){const p=pass=near(),L=[0,1,2].filter(l=>l!==p);if(R()>.3+.6*D)L.splice(R()*2|0,1);for(const l of L)put('Tram',l,genS,.45);if(genS>nextPower&&i)power(p,genS);else line(p,genS-6,genS+7);e=genS;genS+=gap+8}
    const clear=e+42;let s=e+gap*.9;while(s<clear){pass=near();line(pass,s,Math.min(clear,s+10));s+=17}genS=Math.max(genS,clear)
  }else{let l=pass;for(let i=0;i<4;i++){line(l,genS,genS+8);genS+=11.5;l=clamp(l+pick([-1,1]),0,2)}pass=l;if(genS>nextPower)power(l,genS);genS+=gap*.7}
}

/* ---------- actions ---------- */
function lane(d){if(mode!=='run'||run.dead)return;const t=pl.lane+d;if(t<0||t>2){bump(d*.35);return}pl.from=pl.lane;pl.lane=t;pl.tilt=d;Sound.play('lane')}
function jump(){if(mode!=='run'||run.dead||flying())return;if(pl.ground){pl.vy=VJ;pl.ground=false;pl.roll=0;anim('Jump',.06,1.15);Sound.play('jump');stat('jumps');puff(pl.x,pl.y+.1,0,5,'#fff1d8',1.6,.11,.8)}else{pl.buf='j';pl.bufT=.16}}
function roll(){if(mode!=='run'||run.dead||flying())return;if(!pl.ground){pl.vy=-25;pl.buf='r';pl.bufT=.6}else{pl.roll=.66;anim('Roll',.05,1.05);Sound.play('roll');stat('rolls');puff(pl.x,pl.y+.1,0,4,'#fff1d8',1.6,.10,.6)}}
function bump(){if(run.grace>0)return;Sound.play('bump');shake=.35;$('hurt').style.opacity=.55;setTimeout(()=>$('hurt').style.opacity=0,160);
  if(run.chase>0&&run.t>4.5&&!(run.pw.shield>0)){crash('The gulls got lunch');return}run.chase=7;Sound.play('gull');anim('Stumble',.06,1.5);pl.stum=.36}
function crash(why){if(run.dead)return;run.dead=.0001;run.why=why;anim('Crash',.05,1.2);Sound.play('crash');Sound.music(false);shake=calm?0:.8;puff(pl.x,pl.y+.6,0,18,'#ffe9c4',4,.2,3,.8);puff(pl.x,pl.y+.9,0,10,'#ffc02e',4,.1,5,.9)}
function hit(o){if(o.hit||run.grace>0)return;
  if(run.pw.shield>0){run.pw.shield=0;o.hit=1;run.grace=1.25;Sound.play('smash');stat('smash');shake=.4;if(o.k==='Tram'||o.k==='Ramp'){pl.vy=15.5;pl.y=Math.max(pl.y,1.3);pl.ground=false;pl.roll=0;anim('Jump',.05,.8)}else{o.m.visible=false}puff(pl.x,pl.y+.8,-.6,22,'#8ff0e6',5,.18,4,.7);toast('Saved!');return}
  crash(o.k==='Tram'&&o.mv?'Hit by a tram':'Lunch dropped')}
function grab(o){const k=o.p;Sound.play('power');stat('powers');puff(pl.x,pl.y+1,0,12,'#ffe27a',3,.1,3);
  if(k==='LunchBox'){const n=20+(R()*5|0)*10;addCoins(n);toast(`+${n} coins`);return}
  const n={Magnet:'magnet',Shield:'shield',Double:'double',GliderIcon:'glider'}[k];run.pw[n]=PW[n][1];toast(PW[n][2]);
  if(n==='glider'){stat('fly');pl.roll=0;anim('Fly',.2);const v=speedAt(run.dist);let l=pl.lane;for(let s=run.dist+v*1.1;s<run.dist+v*(PW.glider[1]-.4);s+=15){line(l,s,s+9,FLY+.75);l=clamp(l+pick([-1,0,1]),0,2)}}}
const PW={magnet:['Magnet',11,'Coin magnet!'],shield:['Shield',22,'Bubble shield!'],double:['Double score',12,'Double score!'],glider:['Glider',6.5,'Up you go!']},FLY=8.9;
function addCoins(n){run.coins+=n;save.coins+=n;stat('coins',n)}

/* ---------- simulation ---------- */
const itemS=o=>o.mv?o.s+Math.min(62,Math.max(-40,o.s-run.dist))*o.mv:o.s;
function step(dt){
  run.t+=dt;U.time.value+=dt;
  if(run.dead){run.dead+=dt;if(run.dead>1.5&&mode==='run')over();
    pl.vy-=G*dt;pl.y=Math.max(pl.gy||0,pl.y+pl.vy*dt);return}
  const v=speedAt(run.dist)*(run.t<.8?clamp(run.t/.8,.25,1):1)*(pl.stum>0?.86:1),d0=run.dist;run.v=v;run.dist+=v*dt;U.dist.value=run.dist;
  while(genS<run.dist+185)gen();while(slabS<run.dist+195){slab(slabS);slabS+=SL}
  for(const k in run.pw)if(run.pw[k]>0){run.pw[k]-=dt;if(run.pw[k]<=0){Sound.play('end');if(k==='glider'){run.grace=2.2;pl.ground=false;pl.vy=0;anim('Jump',.2,.7)}}}
  run.grace=Math.max(0,run.grace-dt);run.bumpT=Math.max(0,(run.bumpT||0)-dt);run.chase=Math.max(0,run.chase-dt);pl.stum=Math.max(0,pl.stum-dt);pl.bufT-=dt;run.comboT-=dt;if(run.comboT<0)run.combo=0;
  const tx=(pl.lane-1)*LANE,sp=LANE/clamp(.185-.002*(v-13),.145,.185),dx=clamp(tx-pl.x,-sp*dt,sp*dt),px=pl.x;pl.x+=dx;pl.tilt=damp(pl.tilt,Math.abs(tx-pl.x)>.15?Math.sign(tx-pl.x):0,14,dt);
  if(pl.roll>0){pl.roll-=dt;if(pl.roll<=0&&pl.ground)anim('Run',.1)}
  const H=pl.roll>0?.68:1.35;
  // floor under the feet: street, ramps and roofs
  let floor=0,on=null;
  if(!flying()){pl.vy-=G*dt;if(pl.ground)pl.vy=0}
  for(const o of items){if(o.k==='Power')continue;o.z0=itemS(o);const a=o.z0+o.box.a,b=o.z0+o.box.b,lx=Math.abs((o.lane-1)*LANE-pl.x);
    if(lx<1.28&&run.dist>a-.25&&run.dist<b+.2){if(o.k==='Ramp'){const y=ROOF*clamp((run.dist-a)/5.2,0,1);if(pl.y>y-.75&&y>floor){floor=y;on=o}}else if(o.k==='Tram'&&pl.y>ROOF-.7&&pl.y+pl.vy*dt<=ROOF+3){if(ROOF>floor){floor=ROOF;on=o}}}}
  if(flying()){pl.y=damp(pl.y,FLY,3.2,dt);pl.ground=false;pl.vy=0}
  else{if(pl.ground){if(floor<pl.y-.35){pl.ground=false;pl.vy=0;if(pl.roll<=0)anim('Jump',.15,.9)}else pl.y=floor}
    if(!pl.ground){pl.y+=pl.vy*dt;if(pl.y<=floor&&pl.vy<=0){const f=pl.vy;pl.y=floor;pl.vy=0;pl.ground=true;Sound.play('land');if(f<-9)puff(pl.x,pl.y+.08,0,6,'#fff1d8',2.2,.12,.7);const b=pl.bufT>0?pl.buf:null;pl.buf=null;if(b==='j')jump();else if(b==='r')roll();else anim('Run',.1,run.v/11.8)}}}
  pl.gy=floor;if(pl.ground&&floor>=ROOF-.1)stat('roof',run.dist-d0);
  if(pl.ground&&pl.roll<=0&&act!==clips.Run&&pl.stum<=0)anim('Run',.12);if(act===clips.Run)act.timeScale=v/11.8;
  // collisions
  if(!flying())for(const o of items){if(o.k==='Power'||o.hit||run.dead)continue;const a=o.z0+o.box.a,b=o.z0+o.box.b;if(run.dist<a-.3||run.dist>b+.25)continue;
    const ox=(o.lane-1)*LANE,lap=1.05+.30-Math.abs(ox-pl.x);if(lap<=0)continue;let lo=o.box.lo,hi=o.box.h;if(o.k==='Ramp'){hi=ROOF*clamp((run.dist-a)/5.2,0,1)}
    if(pl.y>=hi-(o.k==='Ramp'?.76:o.k==='Tram'?.7:.22)||pl.y+H<=lo)continue;
    const was=o.in;o.in=1;if(run.bumpT>0)continue;
    if(run.grace>0){                                              // still protected: hop onto trams, smash everything else
      if(o.k==='Tram'){if(pl.vy<9){pl.vy=15.5;pl.y=Math.max(pl.y,1.3);pl.ground=false;pl.roll=0;anim('Jump',.05,.8);puff(pl.x,pl.y+.4,-.5,10,'#8ff0e6',4,.14,3)}run.grace=Math.max(run.grace,.5)}
      else if(o.k!=='Ramp'){o.hit=1;o.m.visible=false;Sound.play('smash');puff(pl.x,pl.y+.8,-.6,18,'#ffe9c4',5,.17,4,.7)}continue}
    const side=pl.x!==tx||dx?1:0,away=Math.abs(ox-tx)>1;
    if(side&&(was||run.dist-(v*dt*2.5)>a-.3)&&!away){pl.lane=pl.from;pl.x=px;bump();if(!run.dead)run.bumpT=.22;break}   // clipped its flank
    if(away||lap<.32)continue;                                    // already leaving the lane
    hit(o)}
  // pickups
  for(const o of items)if(o.k==='Power'&&!o.hit&&Math.abs(o.s-run.dist)<.8&&Math.abs((o.lane-1)*LANE-pl.x)<1.1&&Math.abs(o.y-pl.y-.7)<1.4){o.hit=1;o.m.visible=false;grab(o)}
  const mag=run.pw.magnet>0;
  for(const c of coinL){const dz=c.s-run.dist;if(c.g){c.g+=dt*4;const k=Math.min(1,c.g);c.x=lerp(c.x,pl.x,k*.5);c.y=lerp(c.y,pl.y+.8,k*.5);c.s=lerp(c.s,run.dist,k*.5)+v*dt*(1-k*.5)}
    else if(mag&&dz<11&&dz>-1&&Math.abs(c.y-pl.y)<4.5)c.g=.01;
    if(Math.abs(c.s-run.dist)<.75&&Math.abs(c.x-pl.x)<.9&&Math.abs(c.y-(pl.y+H*.55))<1.05){c.s=-1e9;addCoins(1);run.score+=5*run.mult;run.combo=run.comboT>0?run.combo+1:0;run.comboT=.45;Sound.play('coin',run.combo);puff(pl.x+(c.x-pl.x)*.5,c.y,-.3,2,'#ffd84a',1.6,.07,2,.32)}}
  // passed things
  for(const o of items){if(!o.past&&o.k!=='Power'&&run.dist>o.z0+o.box.b+.4){o.past=1;if(o.k==='BarrierHigh'&&Math.abs((o.lane-1)*LANE-pl.x)<1&&pl.y<1)stat('ducked');if(o.mv)stat('trams')}
    if(o.mv&&!o.rang&&o.s-run.dist<v*1.5){o.rang=1;if(Math.abs((o.lane-1)*LANE-pl.x)<3.2)Sound.play('bell')}}
  items=items.filter(o=>{if(o.z0+(o.box?.b||0)<run.dist-9){give(o.m);return false}return true});coinL=coinL.filter(c=>c.s>run.dist-6);
  while(slabs.length&&slabs[0].s+SL<run.dist-(run.dist>30?14:80))slabs.shift().m.forEach(give);
  if(run.hints&&run.t>run.hints[0][0])toast(run.hints.shift()[1]),run.hints.length||(run.hints=null);
  run.score+=v*dt*run.mult*(run.pw.double>0?2:1);stat('dist',v*dt);
  if(pl.ground&&pl.roll<=0&&R()<dt*9)puff(pl.x+(R()-.5)*.3,pl.y+.06,.3,1,'#f6e3c0',.7,.09,.7,.35);
  Sound.tempo(126+(v-13)*1.7);
}

/* ---------- drawing ---------- */
const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),v3=new THREE.Vector3(),s3=new THREE.Vector3(),e3=new THREE.Euler(),cp=new THREE.Vector3(),ct=new THREE.Vector3(),ha=new THREE.Vector3(),hb=new THREE.Vector3();
let camY=0,swing={x:0,y:0};
function place(dt){
  const T=U.time.value,d=run.dist;mood(d+(mode==='title'?0:0));
  skyU.star.value=M.star;sky.position.copy(cam.position);
  const bx=Math.sin(d/210)*.00055*clamp(d/200,0,1),by=-.00072-.00022*Math.sin(d/330);U.bend.value.set(bx,by);
  for(const s of slabs)for(const m of s.m){m.position.z=-(s.s-d)+(m.userData.dz||0);if(m.userData.k==='Bunting')m.position.y=2.6}
  for(const o of items){const z=-((o.k==='Power'?o.s:itemS(o))-d);o.m.position.z=z;if(o.k==='Power'){o.m.position.y=o.y+Math.sin(T*3+o.s)*.12;o.m.rotation.y=T*2.4}else o.m.position.y=0}
  let n=0;for(const c of coinL){if(n>=MAXC||c.s<-1e8)continue;e3.set(0,T*4+c.s*.25,0);m4.compose(v3.set(c.x,c.y,-(c.s-d)),q4.setFromEuler(e3),s3.setScalar(c.g?Math.max(.3,1-c.g*.7):1));coins.setMatrixAt(n++,m4)}coins.count=n;coins.instanceMatrix.needsUpdate=true;
  P=P.filter(p=>(p.t+=dt)<p.l);P.forEach((p,i)=>{p.x+=p.vx*dt;p.y=Math.max(.04,p.y+p.vy*dt);p.vy-=6*dt;p.z+=p.vz*dt+(run.dead||mode==='title'?0:run.v||0)*dt*.8;const k=1-p.t/p.l;m4.compose(v3.set(p.x,p.y,p.z),q4.identity(),s3.setScalar(p.s*Math.sqrt(k)));puffs.setMatrixAt(i,m4);puffs.setColorAt(i,p.c)});puffs.count=P.length;puffs.instanceMatrix.needsUpdate=true;puffs.instanceColor.needsUpdate=true;
  // hero
  rig.position.set(pl.x,pl.y+(act===clips.Crash?0:0),0);rig.rotation.set(0,-pl.tilt*(flying()?.12:.34),-pl.tilt*(flying()?.42:.12));
  if(run.grace>0&&!flying()&&pl.stum<=0&&run.t>1)rig.visible=(T*16|0)%3!==0;else rig.visible=true;
  mixer.update(dt);rig.updateMatrixWorld(true);
  glider.visible=flying();if(glider.visible){hands[0].getWorldPosition(ha);hands[1].getWorldPosition(hb);const k=clamp((PW.glider[1]-run.pw.glider)*4,0,1);glider.position.set((ha.x+hb.x)/2,(ha.y+hb.y)/2+.02,(ha.z+hb.z)/2-.18);glider.rotation.set(.08,0,-pl.tilt*.35);glider.scale.setScalar(k*1.05)}
  bubble.visible=run.pw.shield>0&&(run.pw.shield>3||(T*8|0)%2);bubble.position.set(pl.x,pl.y+.74,-.02);bubble.scale.set(1,1.02+.02*Math.sin(T*5),1);
  blob.position.set(pl.x,(pl.gy||0)+.17,.05);blob.visible=!renderer.shadowMap.enabled&&!flying();blob.scale.setScalar(clamp(1-(pl.y-(pl.gy||0))*.2,.3,1));
  // gulls
  const c=mode==='title'?0:run.dead?1:clamp(run.chase/1.2,0,1);gulls.forEach((g,i)=>{const p=T*9+g.ph,f=Math.sin(p);g.W[0].rotation.z=-f*.75;g.W[1].rotation.z=f*.75;let x,y,z,ry=0;
    if(mode==='title'){const a=T*.45+i*2.1;x=Math.cos(a)*3.4+.4;z=3.6+Math.sin(a)*2.6;y=2.7+i*.35+Math.sin(T*1.4+i)*.2;ry=-a+Math.PI}
    else if(run.dead){const a=T*2.4+i*2.1;x=pl.x+Math.cos(a)*1.05;z=.6+Math.sin(a)*1.05;y=pl.y+1.25+.2*Math.sin(T*5+i);ry=-a+Math.PI}
    else{x=pl.x*.9+g.x+Math.sin(T*1.7+i)*.2;y=pl.y+[1.5,1.8,2.35][i]+Math.sin(T*3+i)*.14;z=lerp(8,[1.0,.7,.2][i],c)}
    g.g.position.lerp(v3.set(x,y,z),1-Math.exp(-(run.dead?6:10)*dt));g.g.rotation.y=ry;g.g.visible=mode==='title'||c>0});
  clouds.forEach((k,i)=>{k.position.x+=dt*(.6+i%3*.4);if(k.position.x>300)k.position.x=-300});isles.forEach(k=>{k.position.x=k.userData.x-bx*24000});
  // sun follows the player
  sun.position.copy(M.sd).multiplyScalar(52).add(v3.set(0,0,-9));sun.target.position.set(0,0,-9);
  // camera
  const tall=cam.aspect<.8;camY=damp(camY,pl.ground||flying()?pl.y:Math.max(pl.gy||0,pl.y*.55),flying()?5:7,dt);camT=damp(camT,mode==='title'?0:1,mode==='title'?4:3.4,dt);
  const e=camT*camT*(3-2*camT);
  v3.set(pl.x*.72,camY+(tall?3.75:3.25)+(flying()?-.2:0),tall?6.1:5.0);s3.set(pl.x*.8,camY+(tall?1.15:1.0),-7.5);
  const ty=tall?.95:.85;cp.set(tall?-.55:-1.2,1.12,tall?-5.1:-3.7).lerp(v3,e);if(e<1)cp.x+=Math.sin(e*Math.PI)*3.2;ct.set(0,ty,0).lerp(s3,e);
  shake=Math.max(0,shake-dt*1.6);if(shake&&!calm){cp.x+=Math.sin(T*71)*shake*.22;cp.y+=Math.sin(T*93)*shake*.18}
  cam.position.copy(cp);cam.lookAt(ct);const fv=(tall?69:58)+clamp(((run.v||13)-13)*.55,0,9)*e-(1-e)*(tall?21:20);cam.fov=fv;const W=innerWidth,Hh=innerHeight,off=tall?0:-W*.2*(1-e);   // on the title, Pip stands right of the panels
  if(Math.abs(off)>.5)cam.setViewOffset(W,Hh,off,0,W,Hh);else{if(cam.view?.enabled)cam.clearViewOffset();cam.updateProjectionMatrix()}
}
/* ---------- interface ---------- */
const svg={magnet:'<path d="M5 4v9a7 7 0 0014 0V4h-5v9a2 2 0 01-4 0V4z" fill="#f4573a"/><path d="M5 4h5v4H5zM14 4h5v4h-5z" fill="#123645"/>',shield:'<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z" fill="#0b9a9a"/><path d="M12 6l4 1.6V12c0 2.700-2 4.400-4 5.600-2-1.200-4-2.900-4-5.600V7.600z" fill="#fff4de"/>',double:'<path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300L12 18.100l-6.500 3.500 1.300-7.300L1.500 9.200l7.300-1z" fill="#ffb51f"/><text x="12" y="16" font-size="9" font-weight="800" text-anchor="middle" fill="#123645">x2</text>',glider:'<path d="M1 11C5 4 19 4 23 11l-5-1-6 2-6-2z" fill="#f4573a"/><path d="M7 11l5 9 5-9" fill="none" stroke="#123645" stroke-width="2"/>'};
const pwEl={};for(const k in PW){const d=document.createElement('div');d.className='pw';d.hidden=true;d.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${svg[k]}</svg><div>${PW[k][0]}<u><i></i></u></div>`;$('powers').append(d);pwEl[k]=d}
const fmt=n=>Math.floor(n).toLocaleString('en-US');
function hud(){$('pts').textContent=fmt(run.score);$('cn').textContent=fmt(run.coins);$('mult').textContent='x'+run.mult*(run.pw.double>0?2:1);for(const k in PW){const t=run.pw[k]>0;pwEl[k].hidden=!t;if(t)pwEl[k].querySelector('i').style.transform=`scaleX(${run.pw[k]/PW[k][1]})`}}
function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
const speaker=on=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${on?'<path d="M16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/>':'<path d="M17 9.500l5 5M22 9.500l-5 5"/>'}</svg>`;
const sndUI=()=>document.querySelectorAll('.snd').forEach(b=>b.innerHTML=speaker(Sound.on));
let look=save.wear;
function dress(i){const c=WEAR[i].c;for(const k in c)skin[k]?.color.set(c[k])}
function titleUI(){const w=WEAR[look],own=save.own.includes(look);$('bank').textContent=fmt(save.coins);$('wn').textContent=w.n;$('ws').textContent=own?(save.wear===look?'Running today':'Ready to run'):`Costs ${fmt(w.cost)} coins`;$('buy').hidden=own;$('buy').textContent=save.coins>=w.cost?`Hire ${w.n}`:`${fmt(w.cost-save.coins)} coins to go`;$('buy').disabled=save.coins<w.cost;$('play').hidden=!own;$('best').textContent=save.best?`Best ${fmt(save.best)}`:'';$('jobsH').textContent=jobHead();jobRows($('jobL'));dress(look)}
function title(){mode='title';document.body.classList.remove('playing');for(const k of['pause','over'])$(k).hidden=true;$('title').hidden=false;look=save.wear;reset();items.forEach(o=>give(o.m));items=[];coinL=[];anim('Idle',.2);titleUI();hud();Sound.music(false)}
function start(){Sound.init();if(!save.own.includes(look))return;save.wear=look;store();reset();mode='run';document.body.classList.add('playing');$('title').hidden=$('over').hidden=$('pause').hidden=true;anim('Run',.15);act.timeScale=1;Sound.music(true);if(!save.best){const k=matchMedia('(hover:hover)').matches;run.hints=[[.7,k?'← → change lane':'Swipe sideways'],[2.7,k?'↑ to jump':'Swipe up to jump'],[4.9,k?'↓ to roll':'Swipe down to roll']]}
  Sound.play('gull');hud();canvas.focus?.()}
function pause(v){if(v&&mode==='run'&&!run.dead){mode='pause';$('pause').hidden=false;Sound.duck(1);$('resume').focus()}else if(!v&&mode==='pause'){mode='run';$('pause').hidden=true;Sound.duck(0)}}
function over(){mode='over';const s=Math.floor(run.score),best=s>save.best;if(best)save.best=s;
  let up=0;if(jobs().length&&jobs().every((j,i)=>save.job[i]>=j[1])){save.set++;save.job=[0,0,0];up=1}
  store();$('oh').textContent=run.why;$('os').textContent=fmt(s);$('ob').textContent=up?`All jobs finished! Scores now count x${save.set+1}.`:best?'That is a new best!':`Best ${fmt(save.best)}`;
  $('stats').innerHTML=[[fmt(run.st.dist||0)+' m','distance'],[fmt(run.coins),'coins'],[Math.round((run.v||0)*3.6)+' km/h','top speed']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');
  $('ojh').textContent=jobHead();jobRows($('ojl'));const c=100*2**run.revives;$('revive').hidden=up||save.coins<c;$('revive').textContent=`Carry on for ${c} coins`;$('revive').dataset.c=c;$('over').hidden=false;$('again').focus();document.body.classList.remove('playing')}
function revive(){const c=+$('revive').dataset.c;if(save.coins<c)return;save.coins-=c;store();run.revives++;run.dead=0;run.t=1;run.chase=0;pl.stum=0;mode='run';$('over').hidden=true;document.body.classList.add('playing');
  items=items.filter(o=>{if(itemS(o)<run.dist+speedAt(run.dist)*2.2){give(o.m);return false}return true});pl.y=0;pl.gy=0;pl.vy=0;pl.ground=true;pl.x=(pl.lane-1)*LANE;run.grace=2.5;anim('Run',.1);Sound.music(true);toast('Off you go!')}
const ui=(id,f)=>$(id).addEventListener('click',()=>{Sound.init();Sound.play('ui');f()});
ui('play',start);ui('again',()=>{look=save.wear;dress(look);start()});ui('home',title);ui('quit',()=>{mode='run';run.why='Run ended';over();$('pause').hidden=true;Sound.music(false);Sound.duck(0)});ui('resume',()=>pause(false));ui('pauseBtn',()=>pause(true));ui('revive',revive);
ui('prev',()=>{look=(look+WEAR.length-1)%WEAR.length;titleUI()});ui('next',()=>{look=(look+1)%WEAR.length;titleUI()});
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
function tick(dt){if(mode==='pause')return;if(mode==='run'){for(let r=dt;r>1e-5;r-=1/90)step(Math.min(r,1/90));hud()}else{U.time.value+=dt;if(mode==='over')run.dead+=dt}place(dt)}
sndUI();title();camT=0;place(.016);renderer.compile(scene,cam);load(100);$('load').hidden=true;requestAnimationFrame(t=>{prev=t;frame(t)});
window.LunchRush={get mode(){return mode},get run(){return run},get items(){return items},pl,step,tick,lane,jump,roll,start,itemS,save,scene,renderer,cam,grab,toast,titleUI,draw(){renderer.render(scene,cam)},stop(){live=false},LANE,BOX,ROOF,gulls};
})();
