/* 3D scenes. Bundled by build-3d.sh into assets/scene3d.js as window.S3D. */
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';

let live=[];
const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.55,metalness:.15,...o});
const metal=c=>mat(c,{metalness:.8,roughness:.3});
function add(parent,geo,m,x=0,y=0,z=0){const e=new T.Mesh(geo,m);e.position.set(x,y,z);parent.add(e);return e}
const box=(p,w,h,d,m,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(p,rt,rb,h,m,x,y,z,seg=28)=>add(p,new T.CylinderGeometry(rt,rb,h,seg),m,x,y,z);
const ball=(p,r,m,x,y,z)=>add(p,new T.SphereGeometry(r,20,14),m,x,y,z);
const tube=(p,pts,r,m)=>add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)),false,'catmullrom',.05),48,r,10),m);

function stage(canvas,bg,camPos){
 const renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 const scene=new T.Scene();scene.background=new T.Color(bg);
 const camera=new T.PerspectiveCamera(42,1,.1,400);camera.position.set(...camPos);
 scene.add(new T.HemisphereLight(0xffffff,0x334433,1.6));const sun=new T.DirectionalLight(0xffffff,2);sun.position.set(6,10,7);scene.add(sun);
 const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.enablePan=false;controls.minDistance=4;controls.maxDistance=60;
 const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(canvas.width!==Math.round(w*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}};
 const s={scene,camera,controls,renderer,tick:()=>{},paused:false,t:0};
 let last=0;renderer.setAnimationLoop(now=>{const dt=last?Math.min(now-last,50)/1000:0;last=now;if(!s.paused)s.t+=dt;size();s.tick(s.t,s.paused?0:dt);controls.update();renderer.render(scene,camera)});
 live.push(()=>{renderer.setAnimationLoop(null);controls.dispose();renderer.dispose();renderer.forceContextLoss()});
 return s;
}
export function stop(){live.forEach(f=>f());live=[]}
export const supported=()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch(e){return false}};

/* electrons travelling along a path */
function stream(parent,pts,n,color=0x5ec8ff,r=.09){
 const curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)),false,'catmullrom',.05),m=mat(color,{emissive:color,emissiveIntensity:.6});
 const dots=Array.from({length:n},()=>ball(parent,r,m));let phase=0;
 return(dt,speed)=>{phase=(phase+dt*speed+1)%1;dots.forEach((d,i)=>d.position.copy(curve.getPointAt((i/n+phase)%1)))};
}

/* ---------- electronic components ---------- */
const BAND=['#141414','#7a4a1e','#d32f2f','#ef6c00','#fdd835','#2e7d32','#1565c0','#7b1fa2','#757575','#f5f5f5'];
export function component(canvas,id){
 const s=stage(canvas,0x0f1a2a,[0,4.4,13.5]),g=new T.Group();s.scene.add(g);
 const shells=[],inner=new T.Group();g.add(inner);
 const shell=m=>{m.transparent=true;shells.push(m);return m};
 const floor=add(s.scene,new T.RingGeometry(4.2,4.4,64),mat(0x5ec8ff,{side:T.DoubleSide}),0,-2.2,0);floor.rotation.x=Math.PI/2;
 let value=.3,anim=()=>{},apply=()=>{};
 const leads=(y=0,len=4.6)=>{const m=metal(0xcfd6da);tube(g,[[-len,-2,0],[-len+.4,y,0],[-1.6,y,0]],.11,m);tube(g,[[1.6,y,0],[len-.4,y,0],[len,-2,0]],.11,m)};
 if(id==='resistor'){
  leads();const body=shell(mat(0xd8b98a));const a=cyl(g,.95,.95,3.2,body);a.rotation.z=Math.PI/2;
  const bands=[-1,-.45,.1,1].map((x,i)=>{const b=cyl(g,.99,.99,.26,shell(mat(i<3?0x000000:0xc9a227)),x,0,0);b.rotation.z=Math.PI/2;return b});
  const core=cyl(inner,.45,.45,3,mat(0xf2efe6));core.rotation.z=Math.PI/2;
  const helix=[];for(let i=0;i<=160;i++){const a2=i/160*Math.PI*16;helix.push([-1.4+i/160*2.8,Math.cos(a2)*.52,Math.sin(a2)*.52])}tube(inner,helix,.05,mat(0x3a3a3a));
  const e=stream(inner,[[-4.6,-2,0],[-4.2,0,0],[-1.6,0,0],[1.6,0,0],[4.2,0,0],[4.6,-2,0]],22);
  apply=v=>{const ohm=Math.round(10**(2+v*3));let d=String(ohm),mult=d.length-2;[+d[0],+d[1],mult].forEach((n,i)=>bands[i].material.color.set(BAND[n]))};
  anim=(t,dt)=>e(dt,.28-value*.24);
 }else if(id==='capacitor'){
  const m=metal(0xcfd6da);[-.45,.45].forEach(x=>cyl(g,.09,.09,2,m,x,-2,0));
  cyl(g,1.5,1.5,3,shell(mat(0x1f4f8b)),0,.5,0);cyl(g,1.52,1.52,.18,metal(0xb8c2c8),0,2.05,0);
  const plates=[];for(let i=0;i<6;i++){const p=cyl(inner,1.15-i*.0,1.15,.08,i%2?metal(0xd9a066):metal(0xc8d0d4),0,-.6+i*.42,0);plates.push(p)}
  const q=[];for(let i=0;i<40;i++){const a=i*2.4;q.push(ball(inner,.08,mat(i%2?0xff6b5e:0x5ec8ff,{emissive:i%2?0x66110a:0x0a3a66}),Math.cos(a)*(i%5)*.23,-.6+(i%6)*.42+.12,Math.sin(a)*(i%5)*.23))}
  anim=t=>{const fill=(Math.sin(t*1.6)+1)/2;q.forEach((d,i)=>d.visible=i<fill*(8+value*32))};
 }else if(id==='inductor'){
  leads(0);const core=cyl(g,.62,.62,3.4,shell(mat(0x3b403e)));core.rotation.z=Math.PI/2;
  const coil=[];for(let i=0;i<=240;i++){const a=i/240*Math.PI*18;coil.push([-1.6+i/240*3.2,Math.cos(a)*.85,Math.sin(a)*.85])}tube(g,coil,.09,metal(0xd9813f));
  const rings=[1.6,2.2,2.8].map(r=>{const t=add(g,new T.TorusGeometry(r,.025,8,64),new T.MeshBasicMaterial({color:0x5ec8ff,transparent:true}));t.rotation.x=Math.PI/2;return t});
  const e=stream(inner,coil,40,0x5ec8ff,.08);
  anim=(t,dt)=>{const i=Math.sin(t*2);e(dt,i*.12);rings.forEach((r,k)=>{r.scale.set(1.2,.4+Math.abs(i)*(.4+value),1);r.material.opacity=Math.abs(i)*(.25+value*.6)})};
 }else if(id==='diode'){
  leads();const glass=shell(mat(0x22272b));const a=cyl(g,.9,.9,3.2,glass);a.rotation.z=Math.PI/2;
  const band=cyl(g,.93,.93,.35,shell(mat(0xd9dee0)),1.05,0,0);band.rotation.z=Math.PI/2;
  const P=box(inner,1.2,1.1,1.1,mat(0xc4534a),-.66,0,0),N=box(inner,1.2,1.1,1.1,mat(0x2f6fb0),.66,0,0),dep=box(inner,.12,1.14,1.14,mat(0xf2c94c,{transparent:true,opacity:.8}),0,0,0);
  const e=stream(inner,[[4.6,-2,0],[4.2,0,0],[1.4,0,0],[-1.4,0,0],[-4.2,0,0],[-4.6,-2,0]],20);const holder=inner.children.slice(-20);
  anim=(t,dt)=>{const v=-5+value*6.2,on=v>.7;dep.scale.x=on?.4:1+Math.max(0,-v)*1.6;holder.forEach(d=>d.visible=on);e(dt,on?(v-.7)*.35:0)};
 }else if(id==='transistor'){
  cyl(g,1.5,1.5,2,shell(mat(0x1b1f22)),0,.9,0);const m=metal(0xcfd6da);[-.8,0,.8].forEach(x=>cyl(g,.1,.1,2.4,m,x,-1.2,0));
  box(inner,1.9,.4,1.2,mat(0x2f6fb0),0,1.55,0);box(inner,1.9,.28,1.2,mat(0xc4534a),0,1.15,0);box(inner,1.9,.6,1.2,mat(0x2f6fb0),0,.65,0);
  const gate=ball(inner,.16,mat(0xf2c94c,{emissive:0x664400}),1.05,1.15,0),e=stream(inner,[[-.8,-2.4,0],[-.8,0,0],[-.4,.6,0],[-.3,1.6,0],[.4,1.8,0],[.8,.8,0],[.8,-2.4,0]],24);const dots=inner.children.slice(-24);
  anim=(t,dt)=>{const on=Math.max(0,value*5-.7);dots.forEach(d=>d.visible=on>0);gate.scale.setScalar(.6+value);e(dt,on*.09)};
 }else{ /* PCB system */
  box(g,7,.25,4.6,shell(mat(0x0f6b43)),0,-.5,0);
  const trace=metal(0xd9a441),paths=[[[-3,-.33,1.5],[-1,-.33,1.5],[-1,-.33,0]],[[1,-.33,0],[2.4,-.33,-1.4],[3,-.33,-1.4]],[[0,-.33,-1],[0,-.33,-2]],[[-1,-.33,-.4],[-3,-.33,-.4]]];
  const moving=paths.map(p=>{tube(g,p,.06,trace);return stream(inner,p,5)});
  box(g,1.9,.4,1.9,mat(0x15181a),0,-.15,0);for(let i=0;i<7;i++)[-1.05,1.05].forEach(x=>box(g,.25,.08,.12,metal(0xd0d5d8),x,-.3,-.75+i*.25));
  cyl(g,.45,.45,1,mat(0x1f4f8b),-2.4,.1,-1.4);cyl(g,.3,.3,.7,mat(0x1f4f8b),-1.5,0,-1.5);box(g,.9,.3,.35,mat(0xd8b98a),2,-.2,1.4);box(g,.9,.3,.35,mat(0x3b403e),2,-.2,.7);
  const led=ball(g,.22,mat(0xff4d3d,{emissive:0xff2a1a}),3,-.15,1.7);box(g,1.1,.6,.9,metal(0xb8c2c8),3,-.1,0);
  anim=(t,dt)=>{moving.forEach(m=>m(dt,.1+value*.6));led.material.emissiveIntensity=Math.sin(t*(2+value*10))>0?1.6:.05};
 }
 let spin=true;apply(value);
 const api={set:v=>{value=v;apply(v)},cutaway:on=>shells.forEach(m=>{m.opacity=on?.22:1;m.depthWrite=!on}),spin:on=>spin=on,
  pause:()=>s.paused=!s.paused,reset:()=>{s.camera.position.set(0,4.4,13.5);g.rotation.y=0}};
 api.cutaway(true);s.tick=(t,dt)=>{if(spin)g.rotation.y+=dt*.35;anim(t,dt)};
 return api;
}

/* ---------- water-analogy land: ten stations round an island ---------- */
export function world(canvas){
 const s=stage(canvas,0x9fd3ef,[0,30,38]);const root=s.scene;
 cyl(root,19,17,2,mat(0x74a84f,{flatShading:true}),0,-1.1,0,40);cyl(root,60,60,.4,mat(0x2f7fb5),0,-2,0,48);
 const R=13,water=()=>mat(0x2b9be0,{transparent:true,opacity:.85}),stone=mat(0x9aa39e,{flatShading:true}),wood=mat(0x8a5a33),pipe=metal(0x7d8b92),white=mat(0xf2f4f3),roof=mat(0xb8503c,{flatShading:true});
 for(let i=0;i<60;i++){const a=i*2.39,r=4+((i*37)%140)/10;if(Math.abs(r-R)<3.2)continue;const x=Math.cos(a)*r,z=Math.sin(a)*r;cyl(root,.08,.12,.6,wood,x,.2,z,6);cyl(root,0,.55,1.3,mat(0x3f7d3a,{flatShading:true}),x,1.1,z,7)}
 const ring=add(root,new T.TorusGeometry(R,.28,10,120),pipe,0,.25,0);ring.rotation.x=Math.PI/2;
 const loop=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2;loop.push([Math.cos(a)*R,.62,Math.sin(a)*R])}const flow=stream(root,loop,90,0x8fe0ff,.16);
 const stations=[],updates=[];
 for(let i=0;i<10;i++){
  const a=i/10*Math.PI*2,g=new T.Group();g.position.set(Math.cos(a)*R,0,Math.sin(a)*R);g.rotation.y=-a+Math.PI/2;root.add(g);stations.push(g);
  let u=()=>{};
  if(i===0){box(g,.5,4,2.4,stone,0,2,0);const w=box(g,2.4,1,2,water(),-1.45,1,0);const jet=box(g,2,.35,.35,water(),1.25,.6,0);u=n=>{w.scale.y=.5+n*3;w.position.y=w.scale.y/2;jet.scale.x=.3+n;jet.position.x=.25+jet.scale.x}}
  if(i===1){const p=cyl(g,.8,.8,4,mat(0xbfe6ff,{transparent:true,opacity:.35}),0,1.2,0);p.rotation.z=Math.PI/2;const e=stream(g,[[-2,1.2,0],[0,1.3,.1],[2,1.2,0]],14,0x1480d0,.18);u=(n,t,dt)=>e(dt,.15+n)}
  if(i===2){const p=cyl(g,.7,.7,4,pipe,0,1.2,0);p.rotation.z=Math.PI/2;const v=box(g,.4,2.2,.4,mat(0xc4534a),0,2.6,0);const wheel=add(g,new T.TorusGeometry(.7,.14,8,24),mat(0xc4534a),0,3.9,0);wheel.rotation.x=Math.PI/2;u=n=>{v.position.y=3-n*1.4;wheel.rotation.z=n*9}}
  if(i===3){const w=new T.Group();w.position.y=2;g.add(w);add(w,new T.TorusGeometry(1.7,.18,8,28),wood);for(let k=0;k<8;k++){const q=k*Math.PI/4,b=box(w,.5,.5,.8,wood,Math.cos(q)*1.7,Math.sin(q)*1.7,0);b.rotation.z=q;const sp=box(w,3.4,.1,.1,wood);sp.rotation.z=q}const lamp=ball(g,.45,mat(0xffd65a,{emissive:0xffb300}),2.4,3,0);cyl(g,.08,.08,3,pipe,2.4,1.5,0);u=(n,t,dt)=>{w.rotation.z-=dt*(.4+n*5);lamp.material.emissiveIntensity=.1+n*2}}
  if(i===4){box(g,4,.15,3,water(),0,.1,0);const pole=box(g,.14,5,.14,white,0,1.5,0);for(let k=0;k<9;k++)box(g,.5,.07,.2,mat(k===4?0x0a5c3b:0x333333),0,k*.45,0);const buoy=ball(g,.4,mat(0xff5a48),.6,2,0);u=(n,t)=>buoy.position.y=.2+n*3.4+Math.sin(t*2)*.08}
  if(i===5){cyl(g,1.6,1.6,3.6,mat(0xbfe6ff,{transparent:true,opacity:.3}),0,1.8,0);const w=cyl(g,1.5,1.5,1,water(),0,.5,0);u=n=>{w.scale.y=.2+n*3.3;w.position.y=w.scale.y/2}}
  if(i===6){box(g,3.4,.2,3.4,stone,0,.1,0);const drops=Array.from({length:45},(_,k)=>ball(g,.32,mat(0x2b9be0),(k%3)*.7-.7,.5+Math.floor(k/9)*.62,(Math.floor(k/3)%3)*.7-.7));u=n=>drops.forEach((d,k)=>d.visible=k<4+n*41)}
  if(i===7){const tank=cyl(g,1,1,2.6,mat(0xbfe6ff,{transparent:true,opacity:.3}),0,1.6,0),w=cyl(g,.9,.9,1,water(),0,1,0);u=(n,t)=>{const r=.6+n;tank.scale.set(r,1,r);w.scale.set(r,1.4+Math.sin(t*4)*(1-n)*.8,r);w.position.y=.3+w.scale.y/2}}
  if(i===8){const w=new T.Group();w.position.y=2;g.add(w);const rim=add(w,new T.TorusGeometry(1.6,.2,10,30),metal(0x8a6a3a));for(let k=0;k<6;k++){const sp=box(w,3.2,.12,.12,pipe);sp.rotation.z=k*Math.PI/6}u=(n,t,dt)=>{rim.scale.z=1+n*3;w.rotation.z-=dt*(3.5-n*2.8)}}
  if(i===9){const c=cyl(g,.9,.9,3.6,mat(0xbfe6ff,{transparent:true,opacity:.3}),0,1.2,0);c.rotation.z=Math.PI/2;const pis=cyl(g,.85,.85,.4,mat(0xc4534a),0,1.2,0);pis.rotation.z=Math.PI/2;u=(n,t)=>pis.position.x=Math.sin(t*(.5+n*5.5)*Math.PI*2)*1.4}
  box(g,1.2,1,1.2,white,-2.8,.5,1.6);cyl(g,0,1.1,.8,roof,-2.8,1.4,1.6,4).rotation.y=Math.PI/4;
  updates.push(u);
 }
 const goal=new T.Vector3(0,30,38),look=new T.Vector3();let flying=true,current=0,level=.4;
 s.controls.addEventListener('start',()=>flying=false);s.controls.maxPolarAngle=1.45;
 s.tick=(t,dt)=>{flow(dt,.02+level*.05);updates.forEach((u,i)=>u(i===current?level:.4,t,dt));
  if(flying){s.camera.position.lerp(goal,.05);s.controls.target.lerp(look,.05)}};
 return{
  focus(i){current=i;const a=i/10*Math.PI*2;look.set(Math.cos(a)*R,1.6,Math.sin(a)*R);goal.set(Math.cos(a+.2)*(R+11),8.5,Math.sin(a+.2)*(R+11));flying=true},
  overview(){look.set(0,0,0);goal.set(0,30,38);flying=true},
  set(n){level=n},pause:()=>s.paused=!s.paused};
}

/* ---------- atom sandbox: tap a particle ---------- */
export function atom(canvas,onPick){
 const s=stage(canvas,0x0f1a2a,[0,5,13]),g=new T.Group();s.scene.add(g);
 const pick=[];const tag=(m,id)=>{m.userData.id=id;pick.push(m);return m};
 for(let i=0;i<14;i++){const y=1-i/13*2,r=Math.sqrt(1-y*y),a=i*2.39996,p=i%2===0;tag(ball(g,.42,mat(p?0xff6b5e:0xa9b4b0),Math.cos(a)*r*.75,y*.75,Math.sin(a)*r*.75),p?'proton':'neutron')}
 const orbits=[[2.6,2,0],[4.4,4,.5],[4.4,1,-.7]].map(([R,n,tilt])=>{const o=new T.Group();o.rotation.z=tilt;o.rotation.x=tilt/2;g.add(o);add(o,new T.TorusGeometry(R,.015,6,90),new T.MeshBasicMaterial({color:0x3d5a6e})).rotation.x=Math.PI/2;
  return{R,es:Array.from({length:n},()=>tag(ball(o,.22,mat(0x5ec8ff,{emissive:0x0a4a80})),'electron'))}});
 s.tick=t=>orbits.forEach(({R,es},k)=>es.forEach((e,i)=>{const a=t*(1.6-k*.4)+i/es.length*Math.PI*2;e.position.set(Math.cos(a)*R,0,Math.sin(a)*R)}));
 const ray=new T.Raycaster(),p=new T.Vector2();let down=[0,0];
 canvas.onpointerdown=e=>down=[e.clientX,e.clientY];
 canvas.onpointerup=e=>{if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)return;const b=canvas.getBoundingClientRect();p.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(p,s.camera);const hit=ray.intersectObjects(pick)[0];if(hit)onPick(hit.object.userData.id)};
 return{pause:()=>s.paused=!s.paused};
}
