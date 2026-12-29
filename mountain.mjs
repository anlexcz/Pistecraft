import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
const host=document.querySelector('#map'), status=document.querySelector('#status');
const scene=new T.Scene();scene.background=new T.Color(0x9db9ca);
const camera=new T.OrthographicCamera(-50,50,50,-50,.1,500);
const renderer=new T.WebGLRenderer({antialias:false});host.append(renderer.domElement);
const H=(x,z)=>3+32*Math.exp(-((x+8)**2/420+(z+18)**2/650))+24*Math.exp(-((x-36)**2/350+(z+38)**2/450))+19*Math.exp(-((x+65)**2/650+(z+45)**2/500))+2*Math.sin(x*.15)*Math.cos(z*.13);
const route=p=>[ -8+5*Math.sin(p*6),-18+59*p ];
function noise(x,z){let n=Math.imul(Math.floor(x)+1000,374761393)+Math.imul(Math.floor(z)+1000,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
const geo=new T.PlaneGeometry(180,180,180,180);geo.rotateX(-Math.PI/2);
const pos=geo.attributes.position,colors=[];
for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i);pos.setY(i,H(x,z));let p=(z+18)/59, trail=p>=0&&p<=1&&Math.abs(x-route(p)[0])<5;let slope=Math.hypot(H(x+1,z)-H(x-1,z),H(x,z+1)-H(x,z-1))/2;let col=new T.Color(trail?0xf9fcff:slope>1.55?0x9caab5:0xc9dce9);col.multiplyScalar(trail?.98+.02*Math.cos((x-route(p)[0])*3):.94+.06*noise(x,z));colors.push(col.r,col.g,col.b)}
geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const ground=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));scene.add(ground);ground.receiveShadow=true;
scene.add(new T.HemisphereLight(0xffffff,0x8294aa,1.25));const sun=new T.DirectionalLight(0xfff5dc,2.4);sun.position.set(-45,70,25);scene.add(sun);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-115,right:115,top:115,bottom:-115,near:1,far:240});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.12;sun.shadow.bias=-.0002;
const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}));return mats.get(c)}
const cube=new T.BoxGeometry(1,1,1),cone=new T.ConeGeometry(1,1,5);
function box(parent,x,y,z,w,h,d,c,shape=cube){const m=new T.Mesh(shape,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;parent.add(m);return m}
let seed=42;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const forest=new T.Group();scene.add(forest);for(let i=0;i<1100;i++){let x=rand()*174-87,z=rand()*174-87;if(Math.sin(x*.09)*Math.cos(z*.08)+rand()*.65<.15)continue;let p=(z+18)/59;if(p>=-.08&&p<=1.08&&(Math.abs(x-route(p)[0])<8||Math.abs(x-5)<5))continue;let y=H(x,z),s=.65+rand()*1.1;box(forest,x,y+s*.5,z,.35,s,.35,0x72583e);for(let j=0;j<3;j++){box(forest,x,y+s*(1.4+j*.75),z,s*(1.5-j*.35),s*1.8,s*(1.5-j*.35),0x315e50,cone);box(forest,x,y+s*(1.8+j*.75),z,s*(1.15-j*.25),s*1.15,s*(1.15-j*.25),0xeaf4fa,cone)}}
// Batch static forest geometry by material and shape.
const batches=new Map();forest.updateMatrixWorld(true);for(const m of forest.children){let key=m.geometry.uuid+':'+m.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(m)}
for(const group of batches.values()){let inst=new T.InstancedMesh(group[0].geometry,group[0].material,group.length);group.forEach((m,i)=>inst.setMatrixAt(i,m.matrixWorld));inst.castShadow=true;scene.add(inst)}scene.remove(forest);
function station(x,z){let y=H(x,z);box(scene,x,y+1,z,5,2,4,0x795b43);box(scene,x,y+2.2,z,5.6,.5,4.6,0xf5faff);box(scene,x,y+1,z+2.02,3,1,.08,0x354e60);box(scene,x+2.52,y+1,z, .08,1,2.5,0x354e60)}
station(5,41);station(5,-18);
const supports=Array.from({length:8},(_,i)=>-18+i*59/7);const cableY=z=>{let u=Math.max(0,Math.min(7,(z+18)*7/59)),i=Math.min(6,Math.floor(u)),p=u-i;return (H(5,supports[i])+5)*(1-p)+(H(5,supports[i+1])+5)*p-.7*4*p*(1-p)};
for(const z of supports){let y=H(5,z);box(scene,5,y+2.5,z,.4,5,.4,0x536777);box(scene,5,y+5,z,3,.25,.35,0x536777)}
for(const x of [4,6]){let pts=[];for(let j=0;j<=236;j++){let z=-18+j/4;pts.push(new T.Vector3(x,cableY(z),z))}scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x344653})))}
// Grooming grooves follow the terrain, with piste markers and short safety nets.
const grooveMat=new T.LineBasicMaterial({color:0xc6d8e4,transparent:true,opacity:.48});
for(let lane=-3.6;lane<=3.7;lane+=.65){const pts=[];for(let i=0;i<=120;i++){let [x,z]=route(i/120);x+=lane;pts.push(new T.Vector3(x,H(x,z)+.075,z))}scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),grooveMat))}
for(let i=1;i<12;i++){let [x,z]=route(i/12);for(const side of [-1,1]){let a=x+side*5.2,y=H(a,z);box(scene,a,y+.5,z,.08,1,.08,0x536777);box(scene,a,y+1,z,.38,.32,.12,0x3278bb)}}
for(let i=0;i<8;i++){let [x,z]=route(.82+i*.02);x+=5.5;let y=H(x,z);box(scene,x,y+.55,z,.08,1.1,.08,0xd66c39);if(i<7){let [a,b]=route(.82+(i+1)*.02);a+=5.5;const pts=[new T.Vector3(x,y+.9,z),new T.Vector3(a,H(a,b)+.9,b),new T.Vector3(a,H(a,b)+.25,b),new T.Vector3(x,y+.25,z),new T.Vector3(x,y+.9,z)];scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xe98b50}))) }}
const palette=[0xe34c43,0x326bb1,0xe3ad38,0x8357a5];
function person(parent,x,y,z,i,seated=false){box(parent,x,y+.58,z,.42,.48,.32,palette[i%4]);box(parent,x,y+.94,z,.3,.28,.3,0x344653);box(parent,x,y+.91,z+.16,.24,.08,.04,0xa9d7e9);for(const side of [-1,1]){box(parent,x+side*.25,y+.53,z,.13,.36,.15,palette[i%4]);box(parent,x+side*.12,y+.23,z+(seated?.17:0),.15,.36,.17,0x344653);if(!seated){const pole=box(parent,x+side*.36,y+.35,z-.13,.035,.75,.035,0x536777);pole.rotation.x=-.3}}}
const chairs=[];for(let i=0;i<24;i++){let o=new T.Group();scene.add(o);box(o,0,-.8,0,1.3,.16,.55,0x485b69);box(o,0,-.3,0,.1,1,.1,0x485b69);box(o,0,-.55,-.25,1.3,.5,.1,0x485b69);box(o,0,-.45,.32,1.35,.07,.07,0x9caab5);if(i<12){person(o,-.32,-1,0,i,true);person(o,.32,-1,0,i+1,true)}chairs.push(o)}
const skiers=[];for(let i=0;i<75;i++){let o=new T.Group();scene.add(o);person(o,0,0,0,i);for(let x of [-.18,.18])box(o,x,.05,0,.09,.08,1.15,0x344653);skiers.push({o,phase:rand(),speed:.018+rand()*.013,lane:(rand()-.5)*5})}
let az=Math.PI/4,zoom=1,paused=false,t=0,last=0,target=new T.Vector3(0,10,0);
function view(){let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(Math.max(1,Math.floor(w*.8)),Math.max(1,Math.floor(h*.8)),false);let a=w/h,s=100/zoom;camera.left=-s*Math.max(1,a);camera.right=-camera.left;camera.top=s*Math.max(1,1/a);camera.bottom=-camera.top;camera.position.copy(target).add(new T.Vector3(Math.sin(az)*100,95,Math.cos(az)*100));camera.lookAt(target);camera.updateProjectionMatrix()}
new ResizeObserver(view).observe(host);view();
function frame(now){let dt=Math.min(.05,(now-last)/1000||0);last=now;if(!paused)t+=dt;skiers.forEach(({o,phase,speed,lane},i)=>{let p=(phase+t*speed)%1,[x,z]=route(p);x+=lane+Math.sin(p*45+i)*1.3;o.position.set(x,H(x,z)+.08,z);o.rotation.z=.16*Math.sin(p*45+i);o.rotation.y=Math.atan2(5*6*Math.cos(p*6)+58.5*Math.cos(p*45+i),59)});chairs.forEach((o,i)=>{let p=(t*.025+i%12/12)%1,z=i<12?41-59*p:-18+59*p;o.position.set(i<12?4:6,cableY(z),z)});renderer.render(scene,camera);requestAnimationFrame(frame)}
document.querySelector('#rotate').onclick=()=>{az+=Math.PI/2;view()};function scale(v){zoom=Math.max(.6,Math.min(12,zoom*v));view()}document.querySelector('#zoom').onclick=()=>scale(1.25);document.querySelector('#out').onclick=()=>scale(.8);document.querySelector('#pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'Pokračovat':'Pauza'};
// Pan in camera screen coordinates, so the grabbed point follows the pointer.
function pan(dx,dy){camera.updateMatrixWorld();let right=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,1);target.addScaledVector(right,-dx*(camera.right-camera.left)/host.clientWidth);target.addScaledVector(up,dy*(camera.top-camera.bottom)/host.clientHeight);view()}
function anchoredScale(v,x,y){let r=host.getBoundingClientRect(),dx=x-r.left-r.width/2,dy=y-r.top-r.height/2,old=zoom;scale(v);pan(dx*(1-zoom/old),dy*(1-zoom/old))}
const pointers=new Map();let tap=null;host.onpointerdown=e=>{if(pointers.size===0)tap={id:e.pointerId,x:e.clientX,y:e.clientY};else tap=null;host.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])};host.onpointermove=e=>{if(!pointers.has(e.pointerId))return;if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>8)tap=null;let old=pointers.get(e.pointerId),other=[...pointers].find(([id])=>id!==e.pointerId)?.[1];if(other){let a=Math.hypot(old[0]-other[0],old[1]-other[1]),b=Math.hypot(e.clientX-other[0],e.clientY-other[1]);if(a>5)anchoredScale(b/a,(old[0]+other[0])/2,(old[1]+other[1])/2);pan((e.clientX-old[0])/2,(e.clientY-old[1])/2)}else pan(e.clientX-old[0],e.clientY-old[1]);pointers.set(e.pointerId,[e.clientX,e.clientY])};host.onpointerup=e=>{if(tap?.id===e.pointerId&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=8&&mode!=='pan')pick(e);tap=null;pointers.delete(e.pointerId)};host.onpointercancel=host.onlostpointercapture=e=>{tap=null;pointers.delete(e.pointerId)};host.onwheel=e=>{e.preventDefault();anchoredScale(Math.exp(-e.deltaY*.001),e.clientX,e.clientY)};const ray=new T.Raycaster(),ndc=new T.Vector2(),selection=new T.Group();scene.add(selection);
let mode='pan',points=[];
const tools=document.querySelectorAll('[data-mode]'),clear=document.querySelector('#clear');
function reset(){for(const o of [...selection.children]){selection.remove(o);o.geometry.dispose();o.material.dispose()}points=[]}
function message(){status.textContent=mode==='pan'?'PC-04A · Pohyb mapy':mode==='inspect'?'Klepni na terén pro výběr místa':mode==='piste'?'Sjezdovka: vyber průchozí body (zatím náhled)':'Lanovka: vyber dvě stanice (zatím náhled)'}
for(const b of tools)b.onclick=()=>{mode=b.dataset.mode;reset();for(const t of tools)t.setAttribute('aria-pressed',String(t===b));message()};
clear.onclick=()=>{reset();message()};
function pick(e){const r=host.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);camera.updateMatrixWorld();ray.setFromCamera(ndc,camera);const hit=ray.intersectObject(ground)[0];if(!hit)return;const p=hit.point.clone();if(mode==='inspect'||(mode==='lift'&&points.length===2))reset();points.push(p);
const marker=new T.Mesh(new T.SphereGeometry(.65,8,6),new T.MeshBasicMaterial({color:0xff9d36}));marker.position.copy(p);marker.position.y+=.65;selection.add(marker);
if(points.length>1){const a=points.at(-2),b=points.at(-1),n=Math.max(2,Math.ceil(a.distanceTo(b)*2)),v=[];for(let i=0;i<=n;i++){let q=a.clone().lerp(b,i/n);q.y=mode==='lift'?q.y+3:H(q.x,q.z)+.2;v.push(q)}selection.add(new T.Line(new T.BufferGeometry().setFromPoints(v),new T.LineBasicMaterial({color:0xff9d36,depthTest:false})))}
const slope=Math.atan(Math.hypot(H(p.x+.5,p.z)-H(p.x-.5,p.z),H(p.x,p.z+.5)-H(p.x,p.z-.5)))*180/Math.PI;
status.textContent='Bod '+points.length+' · X '+p.x.toFixed(1)+' / Z '+p.z.toFixed(1)+' · výška '+p.y.toFixed(1)+' · sklon '+slope.toFixed(1)+'°'}
message();requestAnimationFrame(frame);
