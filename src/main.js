import * as THREE from 'three';
import './style.css';

const root = document.querySelector('#game');
const speedEl = document.querySelector('#speed');
const coinsEl = document.querySelector('#coins');
const messageEl = document.querySelector('#message');
const isTouch = matchMedia('(hover: none), (max-width: 760px)').matches;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8dd9e8);
scene.fog = new THREE.Fog(0x9bd9df, 65, 230);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .1, 500);
camera.position.set(0, 6.8, 12);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9f7ff, 0x34533c, 2.0));
const sun = new THREE.DirectionalLight(0xfff3d5, 2.5);
sun.position.set(-25, 35, 15); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const loader = new THREE.TextureLoader();
const tex = (name, repeat=1) => { const t=loader.load(`/assets/textures/${name}`); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(repeat,repeat); t.colorSpace=THREE.SRGBColorSpace; return t; };
const sandMap=tex('beach_sand_albedo.jpg',5), soilMap=tex('jungle_soil_albedo.jpg',7), rockMap=tex('weathered_rock_albedo.jpg',2), foamMap=tex('water_foam_detail.jpg',3);

// River channel and textured banks
const riverWidth=22, riverLength=520;
const waterGeo=new THREE.PlaneGeometry(riverWidth,riverLength,100,260);
waterGeo.rotateX(-Math.PI/2);
const waterMat=new THREE.MeshStandardMaterial({color:0x087eaa,metalness:.22,roughness:.24,transparent:false});
const water=new THREE.Mesh(waterGeo,waterMat); water.position.set(0,0,-190); water.receiveShadow=true; scene.add(water);
const banks=[];
for(const side of [-1,1]){
  const bank=new THREE.Mesh(new THREE.PlaneGeometry(35,riverLength),new THREE.MeshStandardMaterial({map:sandMap,color:0xd5c28d,roughness:.95}));
  bank.rotation.x=-Math.PI/2; bank.position.set(side*28,-.12,-190); scene.add(bank); banks.push(bank);
  const soil=new THREE.Mesh(new THREE.PlaneGeometry(24,riverLength),new THREE.MeshStandardMaterial({map:soilMap,roughness:1}));
  soil.rotation.x=-Math.PI/2; soil.position.set(side*48,-.18,-190); scene.add(soil);
}
// Far shoreline rocks and stylized palms/trees
const rockMat=new THREE.MeshStandardMaterial({map:rockMap,roughness:1});
const trunkMat=new THREE.MeshStandardMaterial({color:0x68472b,roughness:1});
const leafMat=new THREE.MeshStandardMaterial({color:0x17664a,roughness:.9});
for(let i=0;i<85;i++){
  const z=20-i*6.2;
  for(const side of [-1,1]){
    const x=side*(17+Math.random()*19);
    if(Math.random()<.52){
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.22,2.8+Math.random()*2,7),trunkMat); trunk.position.set(x,1.2,z); trunk.rotation.z=(Math.random()-.5)*.16; scene.add(trunk);
      const crown=new THREE.Mesh(new THREE.SphereGeometry(1.35+Math.random()*.6,7,6),leafMat); crown.scale.set(1.2,.65,1); crown.position.set(x,3.2+Math.random(),z); scene.add(crown);
    }else{
      const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.7+Math.random()*1.2,0),rockMat); rock.position.set(x,-.05,z); rock.scale.y=.65; rock.rotation.set(Math.random(),Math.random(),Math.random()); scene.add(rock);
    }
  }
}

// Build a detailed stylized 3D personal watercraft
const craft=new THREE.Group(); scene.add(craft);
const hullMat=new THREE.MeshStandardMaterial({color:0xf0f4f6,metalness:.38,roughness:.28});
const blueMat=new THREE.MeshStandardMaterial({color:0x06a8d5,metalness:.48,roughness:.23});
const darkMat=new THREE.MeshStandardMaterial({color:0x101b25,roughness:.35});
const seatMat=new THREE.MeshStandardMaterial({color:0x171d25,roughness:.75});
const hull=new THREE.Mesh(new THREE.CapsuleGeometry(.72,2.45,5,12),hullMat); hull.scale.set(.92,.55,1.05); hull.rotation.x=Math.PI/2; hull.position.y=.55; craft.add(hull);
const nose=new THREE.Mesh(new THREE.ConeGeometry(.7,1.75,5),blueMat); nose.rotation.x=-Math.PI/2; nose.position.set(0,.62,-2.05); nose.scale.set(1,.65,1); craft.add(nose);
const sideStripe=new THREE.Mesh(new THREE.BoxGeometry(1.55,.18,2.8),blueMat); sideStripe.position.set(0,.67,-.2); craft.add(sideStripe);
const deck=new THREE.Mesh(new THREE.BoxGeometry(1.15,.18,1.7),darkMat); deck.position.set(0,.92,.25); craft.add(deck);
const seat=new THREE.Mesh(new THREE.BoxGeometry(.88,.34,1.1),seatMat); seat.position.set(0,1.12,.65); seat.rotation.x=-.15; craft.add(seat);
const handle=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,1.5,10),darkMat); handle.rotation.z=Math.PI/2; handle.position.set(0,1.48,-.75); craft.add(handle);
for(const x of [-.68,.68]){const grip=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.28,8),blueMat);grip.rotation.z=Math.PI/2;grip.position.set(x,1.48,-.75);craft.add(grip);}
const rear=new THREE.Mesh(new THREE.BoxGeometry(1.3,.22,.5),hullMat);rear.position.set(0,.48,1.55);craft.add(rear);

// Seated rider, assembled from 3D meshes
const rider=new THREE.Group(); craft.add(rider); rider.position.set(0,0,0.28);
const skin=new THREE.MeshStandardMaterial({color:0xc98b63,roughness:.8});
const suit=new THREE.MeshStandardMaterial({color:0x123c58,roughness:.72});
const pants=new THREE.MeshStandardMaterial({color:0x182a3b,roughness:.8});
const helmetMat=new THREE.MeshStandardMaterial({color:0xff6b24,metalness:.2,roughness:.25});
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.62,5,10),suit);torso.position.set(0,1.85,.12);torso.rotation.x=-.28;rider.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.29,16,12),skin);head.position.set(0,2.48,-.04);rider.add(head);
const helmet=new THREE.Mesh(new THREE.SphereGeometry(.33,16,12,0,Math.PI*2,0,Math.PI*.62),helmetMat);helmet.position.set(0,2.55,-.04);rider.add(helmet);
const visor=new THREE.Mesh(new THREE.BoxGeometry(.42,.12,.12),new THREE.MeshStandardMaterial({color:0x172d3c,metalness:.6,roughness:.12}));visor.position.set(0,2.48,-.3);rider.add(visor);
for(const side of [-1,1]){
 const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.58,4,8),suit);arm.position.set(side*.43,1.95,-.48);arm.rotation.x=1.0;arm.rotation.z=side*.42;rider.add(arm);
 const hand=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),skin);hand.position.set(side*.65,1.48,-.75);rider.add(hand);
 const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.62,4,8),pants);leg.position.set(side*.25,1.23,.65);leg.rotation.x=1.12;leg.rotation.z=side*.2;rider.add(leg);
}

// Wake spray behind the craft
const wakeMat=new THREE.MeshBasicMaterial({color:0xc8f8ff,transparent:true,opacity:.5});
const wake=new THREE.Mesh(new THREE.ConeGeometry(.8,4,16),wakeMat);wake.rotation.x=Math.PI/2;wake.position.set(0,.22,3.2);craft.add(wake);

// Coins placed in a winding river line
const coinGroup=new THREE.Group();scene.add(coinGroup);
const coinGeo=new THREE.TorusGeometry(.42,.12,10,22);
const coinMat=new THREE.MeshStandardMaterial({color:0xffc928,metalness:.8,roughness:.2,emissive:0x7c4700,emissiveIntensity:.25});
const coins=[];
for(let i=0;i<46;i++){
 const coin=new THREE.Mesh(coinGeo,coinMat);const z=-18-i*8.3;const x=Math.sin(i*.57)*5.2;
 coin.position.set(x,1.45+Math.sin(i)*.18,z);coin.rotation.y=Math.PI/2;coin.castShadow=true;coinGroup.add(coin);coins.push({mesh:coin,taken:false});
}

const input={left:false,right:false,gas:false,brake:false,jump:false};
const keyMap={KeyW:'gas',ArrowUp:'gas',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'brake',KeyC:'brake',ArrowDown:'brake',Space:'jump'};
addEventListener('keydown',e=>{const k=keyMap[e.code];if(k){input[k]=true;e.preventDefault();}});
addEventListener('keyup',e=>{const k=keyMap[e.code];if(k){input[k]=false;e.preventDefault();}});
for(const btn of document.querySelectorAll('[data-control]')){
 const key=btn.dataset.control;
 const down=e=>{e.preventDefault();input[key]=true;btn.classList.add('pressed');};
 const up=e=>{e.preventDefault();input[key]=false;btn.classList.remove('pressed');};
 btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('pointerleave',up);
}

let speed=0, steer=0, coinsCount=0, jumpV=0, jumpY=0, distance=0;
const clock=new THREE.Clock();
const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.035), t=clock.elapsedTime;
 const targetSpeed=input.gas?22:input.brake?3:12;
 speed=THREE.MathUtils.damp(speed,targetSpeed, input.gas?1.7:input.brake?4:.65,dt);
 const steerTarget=(input.left?1:0)-(input.right?1:0);
 steer=THREE.MathUtils.damp(steer,steerTarget,5,dt);
 craft.position.x=THREE.MathUtils.clamp(craft.position.x+steer*speed*.095*dt,-8.2,8.2);
 distance+=speed*dt*.75;
 craft.position.z=-3;
 if(input.jump&&jumpY<=.001)jumpV=7.8;
 jumpV-=18*dt;jumpY=Math.max(0,jumpY+jumpV*dt);if(jumpY===0)jumpV=0;
 craft.position.y=jumpY+Math.sin(t*5)*.045*(speed/22);
 craft.rotation.z=THREE.MathUtils.damp(craft.rotation.z,-steer*.28,5,dt);
 craft.rotation.x=THREE.MathUtils.damp(craft.rotation.x,Math.min(.16,(speed-10)*.006),2,dt);
 rider.rotation.z=THREE.MathUtils.damp(rider.rotation.z,-steer*.12,4,dt);
 wake.scale.setScalar(.65+speed/22*.7);wake.material.opacity=.25+speed/22*.35;
 // Move river world toward player to create forward motion
 water.position.z+=speed*dt*.65;if(water.position.z>70)water.position.z=-190;
 for(const obj of scene.children){if(obj.userData.movingRiver){obj.position.z+=speed*dt*.65;if(obj.position.z>55)obj.position.z-=520;}}
 // Scroll collectible coins toward the rider
 for(const c of coins){if(c.taken)continue;c.mesh.position.z+=speed*dt*.65;c.mesh.rotation.z+=dt*2.2;if(c.mesh.position.z>8){c.mesh.position.z-=390;c.mesh.position.x=Math.sin((t+c.mesh.position.z)*.4)*5.2;}
  if(Math.abs(c.mesh.position.z-(-3))<1.1&&Math.abs(c.mesh.position.x-craft.position.x)<1.25&&jumpY<2.2){c.taken=true;coinGroup.remove(c.mesh);coinsCount++;coinsEl.textContent=coinsCount;messageEl.textContent='+'+(coinsCount%5===0?'5':'1')+' МОНЕТА';setTimeout(()=>{if(messageEl.textContent.startsWith('+'))messageEl.textContent='СОБИРАЙ МОНЕТЫ';},650);}
 }
 camera.position.x=THREE.MathUtils.damp(camera.position.x,craft.position.x*.48,2.2,dt);
 camera.position.y=THREE.MathUtils.damp(camera.position.y,6.4+jumpY*.18,2,dt);
 camera.lookAt(craft.position.x*.35,1.1+jumpY*.35,-8);
 speedEl.textContent=Math.round(speed*5.2);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
if(isTouch)messageEl.textContent='УПРАВЛЯЙ И СОБИРАЙ МОНЕТЫ';
