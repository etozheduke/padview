import * as T from './vendor/three/three.module.min.js';

// Project a small spiral of neighbours into view space for this orthographic camera.
const occlusion=`
  vec2 uvAO=gl_FragCoord.xy/pvSize;
  vec2 axisAO=vec2(1.,0.);
  float sumAO=0.;
  for(int i=0;i<12;i++){
    float r=.065+.067*float(i);
    vec2 offsetAO=axisAO*r;
    float depthAO=texture2D(pvDepth,uvAO+offsetAO/pvSpan.xy).r;
    vec3 deltaAO=vec3(offsetAO,(gl_FragCoord.z-depthAO)*pvSpan.z);
    float facingAO=max(0.,dot(normal,deltaAO)-.022)/length(deltaAO);
    sumAO+=facingAO*(1.-smoothstep(.42,1.48,length(deltaAO)));
    axisAO=mat2(-.73737,.67549,-.67549,-.73737)*axisAO;
  }
  float visibilityAO=max(.38,1.-sumAO*.155);
  reflectedLight.indirectDiffuse*=visibilityAO;
  reflectedLight.indirectSpecular*=visibilityAO;
  reflectedLight.directDiffuse*=mix(1.,visibilityAO,.38);
`;

function buttonLenses(parts,ivory){
  const profile=[[.983,-.02],[.983,.095],[.97,.15],[.946,.19],[.91,.222],
    [.86,.24],[.68,.255],[.4,.267],[0,.275]];
  const geometry=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),96);
  geometry.rotateX(Math.PI/2);
  const lens=new T.MeshPhysicalMaterial({
    color:0x101016,transparent:true,opacity:.08,roughness:.18,
    clearcoat:1,clearcoatRoughness:.12,depthWrite:false
  });
  lens.onBeforeCompile=shader=>{
    shader.uniforms.ivory=ivory;
    shader.fragmentShader='uniform bool ivory;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      diffuseColor.a+=.52*edge*edge+.32*smoothstep(.15,.85,max(outgoingLight.r,outgoingLight.b));
      if(ivory){
        outgoingLight+=vec3(.87,.75,.65);
        diffuseColor.a*=.46;
      }
      #include <opaque_fragment>
    `);
  };
  return parts.slice(0,4).map(({group})=>{
    const mesh=new T.Mesh(geometry,lens);
    group.add(mesh);
    return mesh;
  });
}

// Split the housing once. Keep UV seams and sharp edges straight, and
// project only shared smooth midpoints towards the two tangent planes.
function smoothHousing(source){
  const {position,normal}=source.attributes;
  if(!source.index || !normal) return source;
  const attributes=Object.entries(source.attributes).map(([name,attr])=>({
    name,size:attr.itemSize,values:Array.from(attr.array)
  }));
  const points=attributes.find(a=>a.name==='position').values;
  const midpoints=new Map(),indices=[];
  const a=new T.Vector3(),b=new T.Vector3(),mid=new T.Vector3();
  const na=new T.Vector3(),nb=new T.Vector3();
  function split(i,j){
    const key=Math.min(i,j)*position.count+Math.max(i,j);
    const id=midpoints.get(key);
    if(id!==undefined){
      a.fromBufferAttribute(position,i);
      b.fromBufferAttribute(position,j);
      na.fromBufferAttribute(normal,i);
      nb.fromBufferAttribute(normal,j);
      if(na.dot(nb)>.75 && a.distanceToSquared(b)<1.44){
        mid.lerpVectors(a,b,.5);
        const da=mid.dot(na)-a.dot(na),db=mid.dot(nb)-b.dot(nb);
        mid.addScaledVector(na,-.25*da).addScaledVector(nb,-.25*db);
        mid.toArray(points,id*3);
      }
      return id;
    }
    const next=points.length/3;
    midpoints.set(key,next);
    for(const {size,values} of attributes){
      for(let k=0;k<size;k++) values.push((values[i*size+k]+values[j*size+k])*.5);
    }
    return next;
  }
  const input=source.index.array;
  for(let n=0;n<input.length;n+=3){
    const i=input[n],j=input[n+1],k=input[n+2];
    const ij=split(i,j),jk=split(j,k),ki=split(k,i);
    indices.push(i,ij,ki,ij,j,jk,ki,jk,k,ij,jk,ki);
  }
  const geometry=new T.BufferGeometry();
  for(const {name,size,values} of attributes){
    geometry.setAttribute(name,new T.Float32BufferAttribute(values,size));
  }
  geometry.setIndex(indices);
  geometry.normalizeNormals();
  return geometry;
}

export function createPhoto({ivory,model,renderer,scene,camera,parts,onChange}){
  const shell=model.getObjectByName('Front')?.getObjectByProperty('isMesh',true);
  const original=shell?.geometry;
  let smooth;
  let active=false,environment,pending,lenses,target;
  const depthPass=new T.MeshDepthMaterial({colorWrite:false});
  const supported=renderer.capabilities.isWebGL2 || renderer.extensions.has('WEBGL_depth_texture');
  const uniforms={
    pvSize:{value:new T.Vector2()},pvDepth:{value:null},
    pvSpan:{value:new T.Vector3(camera.right-camera.left,camera.top-camera.bottom,camera.far-camera.near)}
  };
  async function loadStudio(){
    const {RGBELoader}=await import('./vendor/three/RGBELoader.js');
    const url=new URL('./textures/ds4/studio_small_08_1k.hdr',import.meta.url);
    const hdr=await new RGBELoader().loadAsync(url.href);
    // Lower the studio by two stops to balance the existing key and rim lights.
    const pixels=hdr.image.data;
    for(let i=0;i<pixels.length;i++){
      if(i%4!==3) pixels[i]=T.DataUtils.toHalfFloat(T.DataUtils.fromHalfFloat(pixels[i])*.245);
    }
    const generator=new T.PMREMGenerator(renderer);
    try{
      environment=generator.fromEquirectangular(hdr);
      if(active){
        scene.environment=environment.texture;
        onChange();
      }
    }finally{
      hdr.dispose();
      generator.dispose();
    }
  }
  function setEnabled(enabled){
    active=enabled;
    if(original) shell.geometry=active ? (smooth??=smoothHousing(original)) : original;
    if(active){
      lenses??=buttonLenses(parts,ivory);
      if(environment) scene.environment=environment.texture;
      else pending??=loadStudio().catch(error=>{
        pending=null;
        console.warn('Using built-in studio lighting',error);
      });
    }else{
      target?.dispose();
      target=uniforms.pvDepth.value=null;
    }
    for(const lens of lenses??[]) lens.visible=active;
  }
  function prepass(){
    if(!active || !supported) return;
    const size=renderer.getDrawingBufferSize(uniforms.pvSize.value);
    const w=Math.min(size.x,1024),h=Math.max(1,Math.round(w*size.y/size.x));
    if(!target){
      target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h)});
    }else target.setSize(w,h);
    uniforms.pvDepth.value=target.depthTexture;
    const shadows=renderer.shadowMap.enabled,previous=renderer.getRenderTarget();
    const material=scene.overrideMaterial;
    try{
      renderer.shadowMap.enabled=false;
      scene.overrideMaterial=depthPass;
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
    }finally{
      renderer.setRenderTarget(previous);
      scene.overrideMaterial=material;
      renderer.shadowMap.enabled=shadows;
    }
  }
  function shade(shader,code){
    if(!supported) return code;
    Object.assign(shader.uniforms,uniforms);
    return 'uniform sampler2D pvDepth; uniform vec2 pvSize; uniform vec3 pvSpan;\n'+
      code.replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+occlusion);
  }
  return {get active(){return active;},setEnabled,prepass,shade};
}
