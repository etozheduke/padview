// DS4 by shaielwolf (CC BY 4.0), rig by stefanomerinoderui. See DS4-CREDITS.md.
import * as T from './vendor/three/three.module.min.js';
import { setupGraphics } from './ds4-lighting.js?v=grain2';
import { createPhoto } from './ds4-photo.js?v=ivory';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';

// Softboxes appear in the plastic's reflections only. The OBS background stays clear.
function studioMap(renderer,enhanced=false){
  const studio=new T.Scene();
  studio.background=new T.Color(.082,.092,.11);
  const panel=new T.PlaneGeometry();
  function softbox(x,y,z,w,h,color,power){
    const material=new T.MeshBasicMaterial({color});
    material.color.multiplyScalar(power);
    const card=new T.Mesh(panel,material);
    card.position.set(x,y,z);
    card.scale.set(w,h,1);
    card.lookAt(0,0,0);
    studio.add(card);
  }
  softbox(3,3,9,7,4,0xe2edff,1.7);
  softbox(-5,7,5,9,4,0xfff4ea,8);
  softbox(8,3,2,2,9,0xc0d8ff,5);
  softbox(-8,0,-3,2,10,0xaccaff,6);
  softbox(0,6,-6,12,1,0xe0eaff,4);
  softbox(1,-6,4,9,1,0xc8dfff,.8);
  if(enhanced){
    studio.background=new T.Color(.035,.039,.05);
    softbox(-6,1,6,1.2,8,0xffeee0,2.4);
    softbox(4,6,-3,10,.65,0xe6f4ff,4.2);
    softbox(-4,-2,-6,5,1.2,0xb7d7ff,5);
    softbox(0,4,8,8,1,0xf6fbff,1.65);
  }
  const pmrem=new T.PMREMGenerator(renderer);
  const map=pmrem.fromScene(studio,enhanced ? .025 : .04).texture;
  studio.children.forEach(card=>card.material.dispose());
  panel.dispose();
  pmrem.dispose();
  return map;
}

export async function createDS4(canvas,inputMap,showProgress){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene=new T.Scene(),rig=new T.Group();
  scene.add(rig);
  const camera=new T.OrthographicCamera(-16,16,32/3,-32/3,.1,100);
  camera.position.z=50;
  const loader=new GLTFLoader();
  const lowMemory=navigator.deviceMemory && navigator.deviceMemory<=4;
  const useHD=!lowMemory && renderer.capabilities.maxTextureSize>=2048;
  async function load(file){
    showProgress(0);
    const controller=new AbortController();
    let timeout;
    function armTimeout(){
      clearTimeout(timeout);
      timeout=setTimeout(()=>controller.abort(),25000);
    }
    armTimeout();
    try{
      const response=await fetch(new URL(file,import.meta.url),{signal:controller.signal});
      if(!response.ok) throw new Error(file+' HTTP '+response.status);
      const total=Number(response.headers.get('content-length'));
      const reader=response.body.getReader(), chunks=[];
      let bytes=0,previous=0;
      while(true){
        const {done,value}=await reader.read();
        if(done) break;
        armTimeout();
        chunks.push(value);
        bytes+=value.length;
        const percent=total?Math.min(99,Math.floor(100*bytes/total)):0;
        if(percent!==previous) showProgress(previous=percent);
      }
      return loader.parseAsync(await new Blob(chunks).arrayBuffer(),'');
    }finally{
      clearTimeout(timeout);
    }
  }
  const medium=()=>load('./ds4-medium.glb');
  const {scene:model,animations}=await (useHD ? load('./ds4-web.glb').catch(medium) : medium());
  const box=new T.Box3().setFromObject(model,true);
  box.getCenter(model.position).negate();
  rig.add(model);
  scene.environment=studioMap(renderer);
  renderer.toneMapping=T.ReinhardToneMapping;
  renderer.toneMappingExposure=1.14;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  model.traverse(obj=>{
    if(!obj.isMesh) return;
    obj.castShadow=obj.receiveShadow=true;
    if(['MAT_5','MAT_6'].includes(obj.material.name)){
      const cap=new T.MeshPhysicalMaterial();
      T.MeshStandardMaterial.prototype.copy.call(cap,obj.material);
      obj.material=cap;
    }
    const mat=obj.material;
    mat.envMapIntensity=.85;
    for(const tex of [mat.map,mat.normalMap,mat.roughnessMap,mat.metalnessMap]){
      if(!tex) continue;
      tex.anisotropy=anisotropy;
      tex.minFilter=T.LinearMipmapLinearFilter;
      tex.needsUpdate=true;
    }
  });
  const ambient=new T.HemisphereLight(0xfffaff,0x96a6ca,1.35);
  scene.add(ambient);
  const key=new T.DirectionalLight(0xfff7f0,2.1);
  key.position.set(-16,21,24);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-18,right:18,bottom:-16,top:16,near:10,far:60});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(2048,2048);
  key.shadow.normalBias=.018;
  key.shadow.bias=-.0002;
  scene.add(key);
  const fill=new T.DirectionalLight(0xd4e7ff,1.05);
  fill.position.set(6,3,8);
  scene.add(fill);
  const rim=new T.DirectionalLight(0xbbd8ff,2.4);
  rim.position.set(12,5,-6);
  scene.add(rim);

  // The press clips reach full travel at their middle keyframe. Sample only
  // the downstroke, keeping analog triggers proportional even when held.
  const names=['Button_Cross','Button_Circle','Button_Square','Button_Triangle',
    'Bumper_L1','Bumper_R1','Trigger_L2','Trigger_R2','Button_Share','Button_Options',
    'Stick_Left_Click_L3','Stick_Right_Click_R3','DPad_Up','DPad_Down','DPad_Left',
    'DPad_Right','Button_PS','Touchpad'];
  const targets=[],parts=names.map((name,id)=>{
    const clip=animations.find(a=>a.name===(id===10||id===11?name:name+'_Press'));
    const group=model.getObjectByName(clip.tracks[0].name.split('.')[0]);
    const part={id,group,amount:0,materials:[],tracks:clip.tracks.map(track=>({
      property:track.name.split('.')[1],sample:track.createInterpolant()
    }))};
    if(!group.userData.part){
      group.userData.part=part;
      targets.push(group);
      group.traverse(mesh=>{
        if(!mesh.isMesh) return;
        mesh.material=mesh.material.clone();
        part.materials.push(mesh.material);
      });
    }
    return part;
  });
  // The stock caps only move 0.19 units, almost invisible head-on.
  // Extend the stem above the bezel and keep the bottom of the stroke
  // at the original GLB stop so the symbol cannot sink into the housing.
  const recess=new T.MeshStandardMaterial({color:0x050609,roughness:.8});
  const stem=new T.MeshStandardMaterial({color:0x17181d,roughness:.44});
  const socketGeo=new T.CylinderGeometry(1.055,1.08,.085,48);
  const stemGeo=new T.CylinderGeometry(.975,.93,.49,48);
  function liftCap(part,v){
    part.group.position.z+=.34*(1-v);
    part.group.scale.set(1-.10*v,1-.10*v,1);
  }
  for(const part of parts.slice(0,4)){
    const base=new T.Mesh(socketGeo,recess);
    base.rotation.x=Math.PI/2;
    base.position.copy(part.group.position);
    base.position.z-=.105;
    part.group.parent.add(base);
    const skirt=new T.Mesh(stemGeo,stem);
    skirt.rotation.x=Math.PI/2;
    skirt.position.z=-.42;
    part.group.add(skirt);
    liftCap(part,0);
  }
  const sticks=parts.slice(10,12);
  const pad=parts[12].group;
  const padOrigin=pad.position.clone();
  const axisGlow=new T.Vector4(0,0,0,0);
  for(const mat of parts[12].materials){
    mat.onBeforeCompile=shader=>{
      shader.uniforms.presses={value:axisGlow};
      shader.vertexShader='varying vec2 arm;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\narm=position.xy;');
      shader.fragmentShader='varying vec2 arm; uniform vec4 presses;\n'+shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',`
          float amount=abs(arm.y)>abs(arm.x)?(arm.y>0.?presses.x:presses.y):(arm.x<0.?presses.z:presses.w);
          totalEmissiveRadiance+=ink*.52*amount;
        `);
    };
  }
  // Keep the original normal and roughness maps. Only the front housing
  // receives the solid finishes, leaving caps, grips and legends intact.
  const finishes={
    blue:0x29417e, red:0xeb061e, silver:0xb7bdca, purple:0x7141a0
  };
  const tint={value:new T.Color(0)}, ivory={value:false}, print={value:null};
  const ink={value:new T.Color(0x0ccdff)};
  let skin,flowers;
  function setSkin(id){
    if(id===skin) return;
    skin=id;
    ivory.value=id==='sakura';
    // The recess and skirt are separate meshes below the animated cap.
    recess.color.setHex(ivory.value ? 0xd8bca9 : 0x050609);
    stem.color.setHex(ivory.value ? 0xf3dfcc : 0x17181d);
    ink.value.setHex(ivory.value?0xf31261:0x0ccdff);
    tint.value.setHex(finishes[id]??0);
    if(ivory.value && !flowers){
      flowers=new T.TextureLoader().load('sakura.png',()=>{
        print.value=flowers;
        dirty=true;
      });
      flowers.colorSpace=T.SRGBColorSpace;
      flowers.anisotropy=anisotropy;
    }
    for(const part of parts){
      for(const mat of part.materials) mat.emissive.copy(ink.value).multiplyScalar(part.amount*.65);
    }
    dirty=true;
  }
  // Coordinates are fixed to the rest pose, so the print follows the shell
  // when rotated and the touchpad when clicked.
  const baked=new Map();
  const customized=new Set();
  model.traverse(obj=>{
    if(!obj.isMesh || customized.has(obj.material)) return;
    const mat=obj.material;
    const front=mat.name==='MAT_1',touch=obj.name==='Touchpad';
    if(!(front || touch || ['MAT_2','MAT_4','MAT_5','MAT_6'].includes(mat.name))) return;
    if(obj.name==='Button_PS' || obj.name==='Buttons_1' || obj.name==='Joysticks_1') return;
    customized.add(mat);
    baked.set(mat,{value:false});
    const original=mat.onBeforeCompile;
    const mode=front?'front':touch?'touch':obj===pad?'pad':
      mat.name==='MAT_6'?'shoulder':'plain';
    mat.customProgramCacheKey=()=>mode;
    mat.onBeforeCompile=shader=>{
      original.call(mat,shader);
      Object.assign(shader.uniforms,{tint,ivory,printMap:print,ink,painted:baked.get(mat)});
      shader.vertexShader='varying vec3 localPos; varying float facing;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position; facing=normal.z;');
      shader.fragmentShader=`
        varying vec3 localPos; varying float facing;
        uniform vec3 tint,ink;
        uniform bool ivory,painted;
        uniform sampler2D printMap;
      `+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        if(!painted){
        vec3 neutral=diffuseColor.rgb;
        ${front?'diffuseColor.rgb+=tint;':''}
        if(ivory){
          vec3 porcelain=vec3(.86,.738,.626);
          diffuseColor.rgb=porcelain;
          ${mode==='shoulder'?'diffuseColor.rgb*=1.-smoothstep(.01,.12,neutral.r)*.18;':''}
          ${mat.name==='MAT_5'?`
            diffuseColor.rgb=mix(vec3(.75,.565,.455),vec3(.98,.857,.746),smoothstep(.1,.92,facing));
          `:''}
          ${front || touch ? `
            vec2 p=${touch?'vec2(384.+localPos.x*26.,131.-localPos.y*24.)':'vec2(384.+localPos.x*25.6,179.+(12.93-localPos.y)*26.)'};
            vec3 art=texture2D(printMap,vec2(p.x/768.,1.-p.y/512.)).rgb;
            float pink=smoothstep(.03,.13,art.b-art.g+0.38*(art.r-art.g)-.025);
            bool branch=${touch?'p.x>320. && p.x<515. && p.y>61. && p.y<192.':`(p.x<135. && p.y<414. && (p.x<62. || p.y<107. || p.y>255.))
              || (p.x>520. && p.y<105. && p.x<618.)
              || (p.x>641. && p.y<338. && (p.x>716. || (p.x>681. && p.y<158.) || p.y>268.))`};
            float mask=max(pink,branch?1.-smoothstep(.06,.55,art.g):0.);
            diffuseColor.rgb=mix(porcelain,art,mask*smoothstep(.22,.75,facing));
          `:''}
        }
        ${front?`
          vec2 pos=vec2(abs(localPos.x),localPos.y);
          float socket=distance(pos,vec2(4.89,8.69));
          float mask=smoothstep(1.97,2.06,socket);
          if(pos.x<1.46 && pos.y>9.7 && pos.y<11.0){
            mask*=smoothstep(-.075,-.02,localPos.z-(pos.y*.30-.31));
          }
          diffuseColor.rgb=mix(neutral,diffuseColor.rgb,mask);
        `:''}
        }
      `).replace('#include <lights_physical_fragment>',`
        ${['MAT_5','MAT_6'].includes(mat.name)?`
          if(ivory){
            metalnessFactor=0.;
            roughnessFactor=.36;
          }
        `:''}
        if(ivory) diffuseColor.rgb*=1.-smoothstep(0.,.42,totalEmissiveRadiance.r)*.90;
        #include <lights_physical_fragment>
      `);
    };
  });
  // Match GLB material slots by name, including the cloned button materials.
  // Mesh positions, animation tracks and live input stay intact during swaps.
  const detailMaps=[
    ['MAT_1','map','shell.png'],
    ['MAT_5','map','buttons.png'],
    ['MAT_3','map','touchpad.png'],
    ['MAT_1','roughnessMap','finish.png'],
    ['MAT_4','normalMap','sticks.jpg'],
    ['MAT_6','normalMap','triggers.jpg']
  ];
  const materials=new Set();
  model.traverse(o=>{ if(o.isMesh) materials.add(o.material); });
  const photo=createPhoto({ivory,model,renderer,scene,camera,parts,onChange:()=>{dirty=true;}});
  const changeLighting=setupGraphics({photo,renderer,scene,materials,key,fill,rim,ambient,studioMap});
  function setGraphics(preset){
    if(changeLighting(preset)) resize();
  }
  const slots=detailMaps.map(([name,property,file])=>{
    const owners=[...materials].filter(m=>m.name===name);
    const original=owners[0][property];
    // Metallic and roughness share one packed texture.
    const fields=[property,...(property==='roughnessMap'?['metalnessMap']:[])];
    const scales=new Map(owners.map(m=>[m,m.normalScale.clone()]));
    return {owners,original,fields,file,scales};
  });
  const paintFiles={
    'ds4-black':'shell.png', blue:'blue.webp', red:'red.webp',
    purple:'purple.webp', silver:'silver.webp', sakura:'sakura.webp'
  };
  function fileFor(slot,id){
    if(slot.file==='shell.png') return paintFiles[id];
    if(slot.file==='touchpad.png' && id==='sakura') return 'sakura-touchpad.webp';
    return slot.file;
  }
  let detailRequest,detailSkin;
  function applyTexture(slot,texture){
    for(const mat of slot.owners){
      for(const field of slot.fields) mat[field]=texture;
      if(slot.file==='shell.png'||slot.file==='touchpad.png'){
        const flag=baked.get(mat);
        if(flag) flag.value=texture!==slot.original;
      }
      if(slot.fields[0]==='normalMap'){
        mat.normalScale.copy(slot.scales.get(mat));
        if(texture!==slot.original) mat.normalScale.multiplyScalar(1.3);
      }
    }
    dirty=true;
  }
  function clearDetail(nextSkin){
    detailRequest?.abort();
    detailRequest=null;
    detailSkin=nextSkin;
    for(const slot of slots){
      if(!slot.high || (nextSkin && slot.loaded===fileFor(slot,nextSkin))) continue;
      applyTexture(slot,slot.original);
      slot.high.dispose();
      slot.high.image.close();
      slot.high=null;
    }
    dirty=true;
  }
  async function setDetail(enabled,report){
    if(!enabled){clearDetail();return;}
    if(detailRequest && detailSkin===skin) return;
    clearDetail(skin);
    if(renderer.capabilities.maxTextureSize<4096 || !window.createImageBitmap){
      report(-1);return;
    }
    const request=detailRequest=new AbortController();
    try{
      report(0);
      for(const [index,slot] of slots.entries()){
        const file=fileFor(slot,detailSkin);
        if(slot.high){
          report(Math.round((index+1)*100/slots.length));
          continue;
        }
        const url=new URL('./textures/ds4/'+file,import.meta.url);
        const timeout=setTimeout(()=>request.abort(),45000);
        let bitmap;
        try{
          const response=await fetch(url,{signal:request.signal});
          if(!response.ok) throw new Error(file+' HTTP '+response.status);
          bitmap=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none'});
        }finally{clearTimeout(timeout);}
        if(request!==detailRequest){bitmap.close();return;}
        slot.loaded=file;
        const tex=slot.high=new T.Texture(bitmap);
        tex.flipY=false;
        tex.colorSpace=slot.original.colorSpace;
        tex.wrapS=slot.original.wrapS;
        tex.wrapT=slot.original.wrapT;
        tex.anisotropy=anisotropy;
        tex.needsUpdate=true;
        applyTexture(slot,tex);
        report(Math.round((index+1)*100/slots.length));
      }
    }catch(error){
      if(request!==detailRequest) return;
      console.warn('DS4 textures',error);
      clearDetail();
      report(-1);
    }
  }
  function tiltPad(){
    pad.position.copy(padOrigin);
    pad.quaternion.identity();
    const offset=new T.Vector3(),rotation=new T.Quaternion();
    for(let i=0;i<4;i++){
      const part=parts[12+i];
      axisGlow.setComponent(i,part.amount);
      if(!part.amount) continue;
      for(const {property,sample} of part.tracks){
        const value=sample.evaluate(part.amount*.5);
        if(property==='position') pad.position.add(offset.fromArray(value).sub(padOrigin));
        else pad.quaternion.multiply(rotation.fromArray(value));
      }
    }
  }
  // Keep the grips inside the transparent viewport when orbiting.
  function fit(){
    rig.scale.setScalar(1);
    rig.updateMatrixWorld(true);
    const bounds=new T.Box3();
    model.traverse(o=>{if(o.isMesh) bounds.expandByObject(o,true);});
    const w=Math.max(bounds.max.x,-bounds.min.x);
    const h=Math.max(bounds.max.y,-bounds.min.y);
    rig.scale.setScalar(Math.min(1,15.65/w,10.36/h));
  }
  const ray=new T.Raycaster();
  let pointer, pressed, dirty=true, last=0;
  function reset(){
    rig.rotation.set(.28,0,0,'YXZ');
    fit();
    dirty=true;
  }
  reset();
  canvas.ondblclick=reset;
  canvas.onpointerdown=e=>{
    if(pointer || e.button!==0) return;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
    const hit=ray.intersectObjects(targets,true)[0];
    let obj=hit?.object;
    while(obj && !obj.userData.part) obj=obj.parent;
    pressed=obj?.userData.part;
    if(obj===pad){
      const {x,y}=pad.worldToLocal(hit.point);
      pressed=parts[Math.abs(y)>Math.abs(x)?(y>0?12:13):(x<0?14:15)];
    }
    if(pressed) pressed.until=performance.now()+95;
    pointer=e;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(pointer?.pointerId!==e.pointerId || pressed) return;
    const scale=3/canvas.clientWidth;
    rig.rotation.y=T.MathUtils.clamp(rig.rotation.y+(e.clientX-pointer.clientX)*scale,-.88,.88);
    rig.rotation.x=T.MathUtils.clamp(rig.rotation.x+(e.clientY-pointer.clientY)*scale,-.45,.76);
    pointer=e;
    fit();
    dirty=true;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{pointer=pressed=null};
  function resize(){
    if(!canvas.clientWidth){pointer=pressed=null;return;}
    renderer.setPixelRatio(T.MathUtils.clamp((photo.active?3600:2400)/canvas.clientWidth,1,photo.active?3:2.5));
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    dirty=true;
  }
  new ResizeObserver(resize).observe(canvas);

  for(const stick of sticks){
    const geometry=new T.BufferGeometry();
    for(const [key,n] of [['position',3],['color',4]]){
      geometry.setAttribute(key,new T.BufferAttribute(new Float32Array(160*n),n));
    }
    stick.trace=new T.Line(geometry,new T.LineBasicMaterial({
      vertexColors:true,transparent:true,depthTest:false,depthWrite:false
    }));
    model.add(stick.trace);
    stick.trace.position.copy(stick.group.position);
    stick.trace.position.z+=4;
    stick.trace.frustumCulled=false;
    stick.trace.renderOrder=10;
    stick.path=[];
  }
  function update(buttons,axes,now,trail){
    const dt=now-last;
    last=now;
    let padChanged=false;
    for(const part of parts){
      const {id,group}=part;
      const button=buttons?.[inputMap.get(id)??id];
      const target=pressed===part || now<part.until ? 1 : button?.value || (button?.pressed?1:0);
      if(target===part.amount) continue;
      const v=part.amount=T.MathUtils.clamp(target,part.amount-dt/85,part.amount+dt/48);
      dirty=true;
      if(group===pad){padChanged=true;continue;}
      for(const mat of part.materials) mat.emissive.copy(ink.value).multiplyScalar(v*(id<4 ? .53 : .76));
      for(const {property,sample} of part.tracks){
        group[property].fromArray(sample.evaluate(v*.5));
      }
      if(id<4) liftCap(part,v);
    }
    if(padChanged) tiltPad();
    sticks.forEach(({group,path,trace},i)=>{
      const {x,y}=axes[i];
      if(Math.abs(group.rotation.x-y*.349)+Math.abs(group.rotation.y-x*.349)>.0001){
        group.rotation.set(y*.349,x*.349,0);
        dirty=true;
        if(trail) path.push({x,y,now});
      }
      if(!trail || dt>200) path.length=0;
      while(path.length>160 || now-path[0]?.now>=520) path.shift();
      if(trace.visible || path.length>1) dirty=true;
      trace.visible=path.length>1;
      if(!trace.visible) return;
      const {position,color}=trace.geometry.attributes;
      path.forEach((point,j)=>{
        position.setXYZ(j,point.x*1.35,-point.y*1.35,0);
        color.setXYZW(j,1,1,1,.65*(1-(now-point.now)/520)**2);
      });
      position.needsUpdate=color.needsUpdate=true;
      trace.geometry.setDrawRange(0,path.length);
    });
    if(dirty){
      photo.prepass();
      renderer.render(scene,camera);
    }
    dirty=false;
  }
  return {update,reset,setSkin,setDetail,setGraphics};
}
