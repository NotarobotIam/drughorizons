import * as THREE from 'three';
import { regionAt } from './body-regions.js';
import { subdivideBody } from './body-detail.js';
import { softwareRenderer } from './body-software-renderer.js';
const host=document.getElementById('bodyMap');
if(host){
 const canvas=host.querySelector('canvas'),status=document.getElementById('bodyMapStatus'),label=document.getElementById('bodyMapSelection');
 let renderer,software=false;
 try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});}catch{try{renderer=softwareRenderer(canvas);software=true}catch{} if(!renderer){status.textContent='3D is unavailable in this browser. Use the body-system buttons to explore trials.';canvas.hidden=true;host.classList.add('body-map-unavailable');}}
 if(renderer){
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,50);camera.position.set(0,1.8,8.8);camera.lookAt(0,1.8,0);
 scene.add(new THREE.HemisphereLight(0xe8ffff,0x334751,2.4));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(-3,5,5);scene.add(light);const rim=new THREE.DirectionalLight(0x63ddd0,2);rim.position.set(3,3,-4);scene.add(rim);
 const body=new THREE.Group();scene.add(body);let yaw=-.2,pitch=0,zoom=1,selected='Brain',hover=null,selectedRegion=null,modelData=null;
 const parts=[];
 function material(){const m=new THREE.MeshStandardMaterial({color:0x849da7,roughness:.7,metalness:.02});return m;}
 function mesh(geometry,pos,scale,area,name,region){const m=new THREE.Mesh(geometry,material());m.position.set(...pos);if(scale)m.scale.set(...scale);m.userData={area,name,region};body.add(m);parts.push(m);return m;}
 // Continuous CC0 MakeHuman mesh. Surface regions are approximate navigation zones.
 const script=document.querySelector('script[src*="body-map.js"]');
 const detail=document.getElementById('bodyMeshDetail');detail.value=software?'standard':'high';
 function buildBody(){
  if(!modelData)return;hover=null;
  for(const p of parts){body.remove(p);p.geometry.dispose();p.material.dispose()}parts.length=0;
  const data=detail.value==='high'?subdivideBody(modelData.positions,modelData.indices):modelData;
  const full=new THREE.BufferGeometry();full.setAttribute('position',new THREE.Float32BufferAttribute(data.positions,3));full.setIndex(data.indices);full.computeVertexNormals();const surface=full.toNonIndexed(),p=surface.attributes.position,n=surface.attributes.normal,zones=new Map();
  for(let i=0;i<p.count;i+=3){const region=regionAt((p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3);if(!zones.has(region.id))zones.set(region.id,{region,positions:[],normals:[]});const zone=zones.get(region.id);for(let j=0;j<3;j++){zone.positions.push(p.getX(i+j),p.getY(i+j),p.getZ(i+j));zone.normals.push(n.getX(i+j),n.getY(i+j),n.getZ(i+j))}}
  for(const zone of zones.values()){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(zone.positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(zone.normals,3));mesh(geometry,[0,0,0],null,zone.region.area,zone.region.name,zone.region)}
  document.getElementById('bodyMeshStats').textContent=(p.count/3).toLocaleString()+' triangles · '+zones.size+' surface regions'+(software?' · software rendering':' · GPU rendering');full.dispose();surface.dispose();sync();status.textContent='Drag to rotate · choose a region, then a condition';
 }
 detail.onchange=()=>{status.textContent='Updating mesh detail…';requestAnimationFrame(buildBody)};
 fetch(new URL('assets/body-human.json',script.src),{signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw Error('model');return r.json()}).then(data=>{modelData=data;buildBody()}).catch(()=>{status.textContent='The body model could not load. Use the body-system buttons to explore trials.'});
 const floor=new THREE.Mesh(new THREE.CircleGeometry(.88,64),new THREE.MeshBasicMaterial({color:0x4bbbae,transparent:true,opacity:.12,side:THREE.DoubleSide}));floor.rotation.x=-Math.PI/2;floor.position.y=.015;scene.add(floor);
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
 function render(){body.rotation.set(pitch,yaw,0);camera.zoom=zoom;camera.updateProjectionMatrix();renderer.render(scene,camera)}
 function recolor(){const isDark=document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);parts.forEach(p=>{const active=selectedRegion?p.userData.region.id===selectedRegion.id:p.userData.area===selected||selected==='Skin'||selected==='Blood',over=p===hover;p.material.color.set(over?0x9dd6ce:active?0x6fbdb2:isDark?0xa7b5bf:0xb9c5cc);p.material.emissive.set(active?0x0b3b36:0x000000);p.material.emissiveIntensity=active?.25:0});render()}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render()}
 new ResizeObserver(resize).observe(host);
 function hit(event){const box=canvas.getBoundingClientRect();pointer.set((event.clientX-box.left)/box.width*2-1,-(event.clientY-box.top)/box.height*2+1);raycaster.setFromCamera(pointer,camera);const intersection=raycaster.intersectObjects(parts,false)[0];if(!intersection)return null;const local=body.worldToLocal(intersection.point.clone());return {object:intersection.object,region:regionAt(local.x,local.y,local.z)}}
 function select(region){selectedRegion=region;label.textContent=region.name;recolor();const panel=document.getElementById('bodyRegionOptions');panel.hidden=false;panel.replaceChildren();const heading=document.createElement('h3');heading.textContent=region.name+' research';panel.append(heading);const note=document.createElement('p');note.textContent='Choose a condition to browse trials. Location alone does not identify a disease or establish eligibility.';panel.append(note);for(const condition of region.conditions){const button=document.createElement('button');button.className='chip';button.textContent=condition;button.onclick=()=>document.dispatchEvent(new CustomEvent('dh-body-condition',{detail:{area:region.area,condition,region:region.name}}));panel.append(button)}}
 let drag=null;
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved ||= Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>5;if(drag.moved){yaw+=dx*.009;pitch=THREE.MathUtils.clamp(pitch+dy*.004,-.3,.3);render()}drag.x=e.clientX;drag.y=e.clientY;}else{const next=hit(e);if(next?.region.id!==hover?.userData.region?.id){hover=next?.object||null;canvas.style.cursor=hover?'pointer':'grab';status.textContent=next?next.region.name+' · select for research options':'Drag to rotate · select a region to explore';recolor()}}});
 canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved){const target=hit(e);if(target)select(target.region)}drag=null;});canvas.addEventListener('pointercancel',()=>{drag=null});canvas.addEventListener('pointerleave',()=>{if(!drag){hover=null;recolor()}});
 function rotate(delta){yaw+=delta;render()}
 document.getElementById('bodyRotateLeft').onclick=()=>rotate(-Math.PI/6);document.getElementById('bodyRotateRight').onclick=()=>rotate(Math.PI/6);document.getElementById('bodyReset').onclick=()=>{yaw=-.2;pitch=0;zoom=1;render()};document.getElementById('bodyZoomIn').onclick=()=>{zoom=Math.min(1.5,zoom+.1);render()};document.getElementById('bodyZoomOut').onclick=()=>{zoom=Math.max(.8,zoom-.1);render()};
 canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-.2:.2)}});
 function sync(){const active=document.querySelector('#areas [aria-pressed="true"]');selected=active?.dataset.area||'Brain';if(selectedRegion&&selectedRegion.area!==selected)selectedRegion=null;label.textContent=selectedRegion?selectedRegion.name:active?document.getElementById('areaLabel').textContent:'Choose a body system';recolor()}
 document.getElementById('areas').addEventListener('click',()=>{selectedRegion=null;document.getElementById('bodyRegionOptions').hidden=true;sync()});
 new MutationObserver(sync).observe(document.getElementById('areas'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']});document.addEventListener('dh-theme-change',recolor);sync();resize();
 }
}
