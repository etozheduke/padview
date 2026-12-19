import * as T from './vendor/three/three.module.min.js';

// Distances to the DS4's openings in the unposed front housing's local space.
// They attenuate indirect light around the rims without a full-screen AO pass.
const cavities=`
  vec2 panelPoint=localPos.xy;
  vec2 p=vec2(abs(panelPoint.x),panelPoint.y);
  vec2 crossDelta=abs(panelPoint-vec2(9.612,12.932));
  vec2 nearestKey=vec2(max(crossDelta.x,crossDelta.y)-2.197,min(crossDelta.x,crossDelta.y));
  float keys=length(nearestKey)-.96;
  vec2 dir=abs(panelPoint-vec2(-9.608,12.933));
  vec2 armDist=vec2(max(dir.x,dir.y),min(dir.x,dir.y));
  float dpad=length(max(abs(armDist-vec2(1.40,0.))-vec2(1.03,.72),0.));
  float ring=distance(p,vec2(4.89,8.69));
  float center=distance(p,vec2(0.,8.51))-.76;
  float smallKey=length(vec2(p.x-6.25,max(abs(p.y-16.01)-.34,0.)))-.43;
  vec2 padDist=abs(panelPoint-vec2(0.,14.70))-vec2(4.84,2.54);
  float touchEdge=length(max(padDist,0.))-.38;
  float edge=min(min(keys,dpad),min(center,min(smallKey,touchEdge)));
  float occlusion=.72*(1.-smoothstep(-.04,.52,edge));
  occlusion=max(occlusion,.68*(1.-smoothstep(1.9,2.36,ring)));
  float contact=1.-occlusion*smoothstep(.75,2.,localPos.z);
  reflectedLight.indirectDiffuse*=contact;
  reflectedLight.indirectSpecular*=contact;
  reflectedLight.directDiffuse*=mix(1.,contact,.42);
`;

// Fine moulded plastic grain. Mipmaps filter it as the model recedes.
function grainTexture(){
  let seed=127;
  const pixels=new Uint8Array(256*256*4);
  for(let i=0;i<pixels.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    pixels[i]=seed>>>24;
  }
  const map=new T.DataTexture(pixels,256,256);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

export function setupGraphics({photo,renderer,scene,materials,key,fill,rim,ambient,studioMap}){
  let current,studioHDR,grain;
  const original=scene.environment;
  const edge=new T.DirectionalLight(0xffebd8,0);
  edge.position.set(-11,3,-7);
  scene.add(edge);

  const entries=[];
  for(const mat of materials){
    if(!mat.isMeshStandardMaterial || !mat.map) continue;
    const compile=mat.onBeforeCompile;
    const cacheKey=mat.customProgramCacheKey();
    const shell=mat.name==='MAT_1';
    const rubber=mat.name==='MAT_4';
    const buttons=mat.name==='MAT_5';
    const trigger=mat.name==='MAT_6';
    const touch=mat.name==='MAT_3';
    const roughness=mat.roughness;
    const intensity=mat.envMapIntensity;
    const glossy=buttons && mat.isMeshPhysicalMaterial;
    entries.push((enhanced,ultra,real,rebuild)=>{
      // Three r160 can reuse a previous program with the last preset's uniforms.
      // Release the material binding so grainMap never samples the shell atlas.
      // Textures and the material itself remain available for the next draw.
      if(rebuild) mat.dispose();
      if(trigger && mat.isMeshPhysicalMaterial) mat.anisotropy=real ? .25 : 0;
      mat.roughness=enhanced?roughness*(buttons ? .57:rubber?1.08:touch ? .88:trigger ? .84:.9):roughness;
      mat.envMapIntensity=enhanced?(rubber ? .6:buttons?1.1:.88):intensity;
      if(glossy){
        mat.clearcoat=real ? .23 : enhanced ? .64:0;
        mat.clearcoatRoughness=.19;
      }
      mat.customProgramCacheKey=()=>cacheKey+'-'+mat.name+'-'+current;
      mat.onBeforeCompile=shader=>{
        compile.call(mat,shader);
        if(!enhanced) return;
        let code=shader.fragmentShader;
        if(shell){
          code=code.replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+cavities);
          if(ultra){
            shader.uniforms.grainMap={value:grain};
            code='uniform sampler2D grainMap;\n'+code.replace('#include <normal_fragment_maps>',`
              #include <normal_fragment_maps>
              vec3 fleck=texture2D(grainMap,vMapUv*13.).rgb-.5;
              normal=normalize(normal+fleck*.072);
              roughnessFactor=clamp(roughnessFactor+fleck.z*.10,.16,1.);
            `);
          }
        }
        code=code.replace('#include <tonemapping_fragment>',`
          vec3 sceneRGB=gl_FragColor.rgb;
          #include <tonemapping_fragment>
          vec3 tone=gl_FragColor.rgb;
          // Preserve the hue of pigmented plastic where AgX lifts saturated reds.
          ${shell?`
            float range=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b)
                       -min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);
            vec3 hue=sceneRGB/(1.+sceneRGB);
            tone=mix(tone,hue,.60*smoothstep(.04,.40,range));
          `:''}
          float y=dot(tone,vec3(.2126,.7152,.0722));
          vec3 saturated=mix(vec3(y),tone,1.29);
          gl_FragColor.rgb=clamp(pow(max(saturated,vec3(0.)),vec3(1.045)),0.,1.);
        `);
        shader.fragmentShader=real ? photo.shade(shader,code) : code;
      };
      mat.needsUpdate=true;
    });
  }
  return preset=>{
    if(current===preset) return false;
    const rebuild=current!==undefined;
    current=preset;
    const enhanced=preset!=='standard',real=preset==='photo',ultra=real || preset==='ultra';
    if(enhanced) studioHDR??=studioMap(renderer,true);
    if(ultra) grain??=grainTexture();
    scene.environment=enhanced?studioHDR:original;
    // Variance maps let the two soft lights blur shadow edges on Ultra.
    renderer.shadowMap.type=ultra?T.VSMShadowMap:T.PCFSoftShadowMap;
    key.shadow.radius=ultra?15:1;
    key.shadow.blurSamples=12;
    fill.shadow.radius=10;
    fill.shadow.blurSamples=10;
    renderer.toneMapping=enhanced?T.AgXToneMapping:T.ReinhardToneMapping;
    renderer.toneMappingExposure=enhanced?1.18:1.14;
    ambient.intensity=enhanced ? .86:1.35;
    key.intensity=enhanced?2.45:2.1;
    fill.intensity=enhanced ? .74:1.05;
    rim.intensity=enhanced?2.1:2.4;
    edge.intensity=enhanced?1.1:0;
    if(ultra!==fill.castShadow){
      for(const light of [key,fill]){
        light.shadow.map?.dispose();
        light.shadow.mapPass?.dispose();
        light.shadow.map=light.shadow.mapPass=null;
      }
      fill.castShadow=ultra;
      Object.assign(fill.shadow.camera,{left:-18,right:18,bottom:-16,top:16,near:.1,far:65});
      fill.position.set(6,3,8).multiplyScalar(3);
      fill.shadow.camera.updateProjectionMatrix();
      fill.shadow.mapSize.set(1024,1024);
      fill.shadow.normalBias=.04;
      fill.shadow.bias=-.0003;
    }
    photo.setEnabled(real);
    for(const apply of entries) apply(enhanced,ultra,real,rebuild);
    return true;
  };
}
