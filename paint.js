import * as T from './three.js';
import {houses,river,bridgeWidth} from './adventure.js';

const canvas=document.querySelector('#view');
const context=canvas.getContext('webgl2',{antialias:true,alpha:false});
if(!context){
  document.querySelector('main').textContent='すいか日和 3D には WebGL 2 が必要です。ブラウザーのハードウェアアクセラレーションを有効にして、もう一度開いてください。';
  throw new Error('WebGL 2 unavailable');
}
const renderer=new T.WebGLRenderer({canvas,context});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene();
scene.background=new T.Color(0x99e4ff);
scene.fog=new T.Fog(0xb1e5f5,19,48);
export const camera=new T.PerspectiveCamera(48,1,.08,100);
function resize(){
  const {clientWidth:w,clientHeight:h}=canvas;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.fov=w<h?61:48;
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener('resize',resize);
scene.add(new T.HemisphereLight(0xfff8eb,0xb7caff,1.85));
const sun=new T.DirectionalLight(0xffedc9,2.15);
sun.position.set(-13,32,15);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-24,right:24,top:37,bottom:-37,far:85});
sun.shadow.bias=-.0004;
sun.shadow.normalBias=.035;
scene.add(sun);
const geometries={
  box:new T.BoxGeometry(), ball:new T.SphereGeometry(1,14,10),
  rock:new T.DodecahedronGeometry(1,0),
  cylinder:new T.CylinderGeometry(1,1,1,12),
  cone:new T.ConeGeometry(1,1,9),
  band:new T.TorusGeometry(1,.055,5,32),
  ring:new T.RingGeometry(.91,1,48),
  arc:new T.RingGeometry(.73,1,32,1,0,Math.PI*.86),
  disk:new T.CircleGeometry(1,40)
};
const materials=new Map();
const white=new T.MeshStandardMaterial({color:0xffffff,flatShading:true});
const ink=0x31283b,red=0xf33736,gold=0xffba22,wood=0x87432c,skin=0xffbf88;

function group(parent,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);
  parent.add(g);
  return g;
}
function mesh(parent,shape,color,x,y,z,w,h,d){
  if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,flatShading:true}));
  const part=new T.Mesh(geometries[shape],materials.get(color));
  part.position.set(x,y,z);
  part.scale.set(w,h,d);
  part.castShadow=true;
  part.receiveShadow=true;
  parent.add(part);
  return part;
}
const box=(g,...args)=>mesh(g,'box',...args);
const ball=(g,...args)=>mesh(g,'ball',...args);
const rock=(g,...args)=>mesh(g,'rock',...args);
const tube=(g,x,y,z,r,h,c)=>mesh(g,'cylinder',c,x,y,z,r,h,r);

// Combine static pieces by geometry while keeping each building independently hideable.
function batch(g){
  const shapes=new Map();
  g.updateWorldMatrix(true,true);
  const inverse=g.matrixWorld.clone().invert();
  g.traverse(part=>{
    if(!part.isMesh)return;
    if(!shapes.has(part.geometry))shapes.set(part.geometry,[]);
    shapes.get(part.geometry).push(part);
  });
  g.clear();
  for(const [geometry,parts] of shapes){
    const instances=new T.InstancedMesh(geometry,white,parts.length);
    parts.forEach((part,i)=>{
      instances.setMatrixAt(i,inverse.clone().multiply(part.matrixWorld));
      instances.setColorAt(i,part.material.color);
    });
    instances.castShadow=instances.receiveShadow=true;
    g.add(instances);
  }
}

let seed=79;
function random(){
  seed=seed*16807%2147483647;
  return seed/2147483647;
}
const scenery=group(scene);
const water=box(scenery,0x13aaca,0,-.38,0,110,.23,120);
const ground=(z,len,color)=>box(scenery,color,0,-.46,z,31,.92,len);
ground(17,22,0x89cb53);
ground(-4.5,13,0x69bd58);
ground(-21.5,21,0xffd582);
box(scenery,0xeebc73,0,.008,17,3,.02,22);
box(scenery,0xf7c97f,0,.011,18,21,.025,2.6);
box(scenery,0xe9b674,0,.006,-4.5,2.8,.02,13);
box(scenery,0xe8b973,0,.012,-4,16,.02,2.4);
for(let i=0;i<12;i++){
  box(scenery,i%2?0xba6334:0xd48640,0,.035,1.8+i*.4,bridgeWidth*2,.14,.38);
}
for(const sign of [-1,1]){
  const x=sign*bridgeWidth;
  for(let i=0;i<5;i++){
    tube(scenery,x,.33,1.75+i*1.12,.12,.94,wood);
    tube(scenery,x,.82,1.75+i*1.12,.135,.1,gold);
  }
  box(scenery,wood,x,.65,4,.14,.16,4.7);
  for(let i=0;i<55;i++){
    const z=28-i*1.09;
    rock(scenery,i%2?0x8a9692:0x758486,sign*15.6,-.18,z,.64,.36+random()*.63,.9);
  }
  for(let i=0;i<14;i++){
    rock(scenery,0x488f86,sign*(25+random()*10),-2,26-i*5,6,4+random()*8,6);
  }
}
for(let i=0;i<200;i++){
  const x=random()*30-15;
  const z=random()*38-11;
  if(Math.abs(z-river)<2.2)continue;
  if(Math.abs(x)<1.5 || Math.abs(z-18)<1.3 || Math.abs(z+4)<1.2){
    box(scenery,0xffda94,x,.032,z,.09+random()*.22,.02,.12);
    continue;
  }
  const color=[0xfff4bf,0xff8192,0xffc521,0xfefefe][i%4];
  for(let j=0;j<3;j++){
    const a=x+random()*.65;
    box(scenery,0x469954,a,.1,z,.055,.22,.055);
    rock(scenery,color,a,.24,z,.115,.1,.11);
  }
}
for(let i=0;i<85;i++){
  const x=random()*29-14.5;
  const z=-12-random()*18;
  rock(scenery,i%4?0xe5b06b:0xffefe3,x,.015,z,.11,.045,.085);
}
for(let i=0;i<100;i++){
  const x=random()*66-33;
  const z=i<40?random()*3.5+2.25:-32-random()*15;
  box(scenery,0xa3f8ed,x,-.235,z,.3+random(),.04,.07);
}
for(let i=0;i<18;i++){
  const a=i*2.4;
  for(let j=-2;j<=2;j++)ball(scenery,0xffffff,Math.sin(a)*34+j*1.7,7+i%4,Math.cos(a)*34,2,1+random(),1.6);
}
batch(scenery);

const obstacles=[];
function house(x,z,blue){
  const g=group(scene,x,0,z);
  const tiles=blue?0x277bb4:0xdb4233;
  box(g,0xffedbe,0,1.45,0,5.2,2.9,4);
  for(const i of [-2.53,2.53])for(const j of [-1.96,1.96])box(g,wood,i,1.5,j,.2,3,.2);
  box(g,wood,0,.23,0,5.36,.46,4.13);
  box(g,0x743628,0,1,2.07,1.15,2,.16);
  ball(g,gold,.36,1,2.2,.08,.08,.08);
  for(const side of [-1,1]){
    const a=side*1.6;
    box(g,wood,a,1.56,2.05,1.22,1.25,.16);
    box(g,0x68c1d2,a,1.56,2.15,1.04,1.05,.08);
    box(g,wood,a,1.56,2.21,.075,1,.08);
    box(g,wood,a,1.56,2.21,1.04,.08,.08);
    box(g,wood,a,.86,2.22,1.38,.22,.34);
    for(let j=-2;j<=2;j++) rock(g,j%2?red:gold,a+j*.23,1.05,2.23,.16,.17,.15);
    for(let j=0;j<7;j++){
      const y=4.02-j*.22;
      box(g,tiles,0,y,side*(.17+j*.38),6.18,.23,.62).rotation.x=side*.51;
    }
  }
  box(g,blue?0x1b527a:0xa6322d,0,4.22,0,6.3,.24,.32);
  box(g,0xac5845,1.8,4,-.7,.6,1.65,.6);
  box(g,0x794338,1.8,4.85,-.7,.78,.24,.78);
  batch(g);
  obstacles.push({g,r:3.5});
}
houses.forEach(([x,z],i)=>house(x,z,!!(i%2)));
export const trees=[];
function tree(x,z,size){
  const g=group(scene,x,0,z);
  g.scale.setScalar(size);
  tube(g,0,1,0,.27,2,wood);
  rock(g,0x157c50,0,2.1,0,1.48,1.12,1.23);
  rock(g,0x27aa50,.25,2.8,-.1,1.15,1.24,1.12);
  rock(g,0x79ca37,-.37,3.15,.25,.9,.92,.82);
  if(random()<.4)for(const a of [-.55,.42])rock(g,0xff6f2e,a,2.2,1,.19,.2,.2);
  batch(g);
  obstacles.push({g,r:1.6});
  trees.push([x,z]);
}
for(const sign of [-1,1]){
  for(let i=0;i<15;i++)tree(sign*(13+random()),27-i*2.6,.85+random()*.5);
  for(const [x,z] of [[4,9],[7,8],[10,8],[4,1],[8,0],[10,-1],[3,-8],[5,-9],[8,-9],[11,-10],[11,18]]){
    tree(sign*x,z,.85+random()*.36);
  }
}
const festival=group(scene);
for(const z of [11,19]){
  for(const x of [-4.8,4.8])tube(festival,x,1.85,z,.09,3.7,wood);
  for(let i=-10;i<=10;i++){
    const x=i*.48,y=3.1+i*i*.005;
    box(festival,ink,x,y,z,.49,.035,.035);
    if(i%3===0){
      tube(festival,x,y-.25,z,.185,.45,i%2?0xff543b:0xfff5b7);
      tube(festival,x,y-.49,z,.13,.06,ink);
    }
  }
}
batch(festival);

function person(hero){
  const g=group(scene);
  const body=group(g);
  const legs=[];
  for(const side of [-1,1]){
    const leg=group(body,side*.145,.5,0);
    box(leg,0x344462,0,-.2,0,.21,.39,.24);
    box(leg,0x633832,0,-.39,.04,.23,.18,.33);
    legs.push(leg);
    ball(body,skin,side*.39,.65,.04,.115,.14,.12);
    box(body,hero?0x349bce:0xff839a,side*.335,.83,0,.18,.26,.32);
  }
  box(body,hero?0x167cbb:0xc45479,0,.72,0,.55,.55,.42);
  box(body,cream,0,.56,0,.57,.085,.44);
  ball(body,ink,0,1.33,0,.51,.49,.48);
  ball(body,skin,0,1.25,.12,.455,.416,.43);
  for(const side of [-1,1]){
    ball(body,ink,side*.17,1.27,.52,.04,.081,.039);
    ball(body,0xff8e78,side*.27,1.18,.46,.057,.026,.035);
  }
  if(hero){
    tube(body,0,1.63,0,.71,.09,0xffcd42);
    tube(body,0,1.76,0,.46,.25,gold);
    tube(body,0,1.72,0,.475,.095,red);
    tube(body,0,1,0,.362,.14,red);
    box(body,red,.16,.82,-.36,.19,.57,.09).rotation.x=.5;
    const blade=group(body,-.44,.69,.12);
    box(blade,0xdffaff,0,.05,.61,.105,.12,1.12);
    box(blade,0x51d2fe,0,.12,.65,.07,.06,.97);
    box(blade,gold,0,.04,.13,.12,.45,.12);
    g.userData.blade=blade;
  }else{
    ball(body,0x543343,0,1.76,-.07,.23,.21,.23);
    ball(body,red,-.33,1.57,.21,.12,.12,.12);
  }
  g.userData.legs=legs;
  g.userData.body=body;
  return g;
}
const cream=0xfff2cb;
export const hero=person(true);
let boss;
export function model(item){
  const g=item.name && !item.id?person(false):group(scene);
  g.position.set(item.x,0,item.z);
  if(!item.id && item.name)return g;
  if(!item.id){
    ball(g,0x50be3c,0,.65,0,.77,.69,.77);
    for(let i=0;i<6;i++){
      const stripe=mesh(g,'band',0x165e3c,0,.65,0,.77,.69,.77);
      stripe.rotation.y=i*Math.PI/6;
    }
    tube(g,0,1.4,0,.05,.2,0x2d7842);
  }else if(!item.hp){
    box(g,wood,0,.42,0,1.15,.8,.78);
    for(const x of [-.42,.42])box(g,gold,x,.42,0,.1,.84,.82);
    box(g,gold,0,.54,0,1.18,.08,.82);
    box(g,gold,0,.48,.44,.2,.24,.12);
  }else{
    const color={a:0x12cced,b:0xffecd0,d:gold,e:0xff5031,B:0xf23b19}[item.id];
    ball(g,color,0,.72,0,.73,.67,.7);
    if(item.id==='a')mesh(g,'cone',color,0,1.28,0,.29,.6,.29);
    if(item.id==='b'){
      ball(g,0xb92b68,0,1.3,0,1,.48,1);
      for(let i=0;i<7;i++)ball(g,cream,.65*Math.sin(i),1.64,.65*Math.cos(i),.15,.1,.15);
    }
    for(const side of [-1,1]){
      ball(g,ink,side*.24,.8,.64,.075,.14,.065);
      if(item.id==='d'){
        ball(g,0xc3f9ff,side*.69,1.26,0,.44,.26,.2);
        tube(g,0,.56,0,.72,.18,ink);
      }
      if(item.id==='e')ball(g,color,side*.88,.86,.22,.34,.41,.36);
      if(item.boss){
        mesh(g,'cone',cream,side*.41,1.35,0,.21,.61,.21);
        box(g,ink,side*.24,.99,.61,.38,.085,.12).rotation.z=side*.38;
        ball(g,0xff9b16,side*.79,.48,.25,.28,.31,.31);
      }
    }
    if(item.boss){
      boss=g;
      g.scale.setScalar(2.1);
      for(let i=0;i<14;i++)mesh(g,'cone',gold,Math.sin(i*.45)*.92,.74+Math.cos(i*.45)*.92,-.34,.19,.56,.18).rotation.z=-i*.45;
      for(const part of g.children){
        part.userData.solid=part.material;
        const faded=part.material.clone();
        faded.transparent=true;
        faded.opacity=.23;
        part.userData.faded=faded;
      }
    }
  }
  return g;
}

export function light(shape,color,size,alpha=1){
  const material=new T.MeshBasicMaterial({color,transparent:true,opacity:alpha,side:T.DoubleSide,depthWrite:false});
  const obj=new T.Mesh(geometries[shape],material);
  obj.scale.setScalar(size);
  scene.add(obj);
  return obj;
}
export function discard(obj){
  scene.remove(obj);
  obj.material.dispose();
}

const projected=new T.Vector3();
export function place(node,x,y,z){
  projected.set(x,y,z).project(camera);
  node.hidden=projected.z>1 || Math.abs(projected.x)>1 || Math.abs(projected.y)>1;
  node.style.left=(projected.x+1)*50+'%';
  node.style.top=(1-projected.y)*50+'%';
}

const caster=new T.Raycaster();
const floor=new T.Plane(new T.Vector3(0,1,0),0);
export function pick(x,y){
  const pointer=new T.Vector2(x/canvas.clientWidth*2-1,1-y/canvas.clientHeight*2);
  caster.setFromCamera(pointer,camera);
  return caster.ray.intersectPlane(floor,new T.Vector3());
}

export function draw(s,yaw,shake){
  const dx=Math.sin(yaw),dz=Math.cos(yaw);
  camera.position.set(s.x+dx*8,7.4+shake,s.z+dz*8);
  camera.lookAt(s.x-dx*2.35+shake,.6,s.z-dz*2.35);
  for(const {g,r} of obstacles){
    const x=g.position.x-s.x,z=g.position.z-s.z;
    const behind=x*dx+z*dz;
    g.visible=!(behind>.15 && behind<5.8 && Math.abs(x*dz-z*dx)<r);
  }
  if(boss.visible){
    const x=boss.position.x-s.x,z=boss.position.z-s.z;
    const depth=x*dx+z*dz;
    const blocked=depth>-.7 && depth<4.7 && Math.abs(x*dz-z*dx)<2;
    for(const part of boss.children)part.material=blocked?part.userData.faded:part.userData.solid;
  }
  renderer.render(scene,camera);
}
