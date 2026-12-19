// Run from the project root using Node and sharp. Bake the DS4's neutral
// object-space paint into the original GLB UV layout (glTF has V down).
const fs=require('node:fs');
const sharp=require('sharp');
const dir='textures/ds4/';
const glb=fs.readFileSync('ds4-web.glb');
const length=glb.readUInt32LE(12);
const json=JSON.parse(glb.toString('utf8',20,20+length));
const size=4096, pixels=size*size;
const clamp=t=>Math.max(0,Math.min(1,t));
function smooth(a,b,v){
  const t=clamp((v-a)/(b-a));
  return t*t*(3-2*t);
}
const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
const encode=Array.from({length:65536},(_,i)=>Math.round(255*(i<206?12.92*i/65535:1.055*(i/65535)**(1/2.4)-.055)));
const srgb=v=>encode[Math.round(clamp(v)*65535)];
function accessor(i,stride){
  const a=json.accessors[i],v=json.bufferViews[a.bufferView];
  const Type={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
  return new Type(glb.buffer,glb.byteOffset+length+28+(v.byteOffset||0)+(a.byteOffset||0),a.count*stride);
}
function raster(name,paint){
  const prim=json.meshes[json.nodes.find(n=>n.name===name && n.mesh!=null).mesh].primitives[0];
  const idx=accessor(prim.indices,1),uv=accessor(prim.attributes.TEXCOORD_0,2);
  const pos=accessor(prim.attributes.POSITION,3),norm=accessor(prim.attributes.NORMAL,3);
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    const x=uv[2*a]*size-.5,y=uv[2*a+1]*size-.5;
    const bx=uv[2*b]*size-.5-x,by=uv[2*b+1]*size-.5-y;
    const cx=uv[2*c]*size-.5-x,cy=uv[2*c+1]*size-.5-y;
    const det=bx*cy-by*cx;
    if(Math.abs(det)<1e-8) continue;
    const x1=Math.max(0,Math.ceil(x+Math.min(0,bx,cx))),x2=Math.min(size-1,x+Math.max(0,bx,cx));
    const y1=Math.max(0,Math.ceil(y+Math.min(0,by,cy))),y2=Math.min(size-1,y+Math.max(0,by,cy));
    for(let v=y1;v<=y2;v++) for(let u=x1;u<=x2;u++){
      const s=((u-x)*cy-(v-y)*cx)/det,t=((v-y)*bx-(u-x)*by)/det;
      if(s<0 || t<0 || s+t>1) continue;
      const attr=(data,k)=>data[3*a+k]*(1-s-t)+data[3*b+k]*s+data[3*c+k]*t;
      paint(v*size+u,attr(pos,0),attr(pos,1),attr(pos,2),attr(norm,2));
    }
  }
}
async function bake(){
  const {data:art,info}=await sharp('sakura.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
  const base=await sharp(dir+'shell.png').raw().toBuffer();
  const rough=await sharp(dir+'finish.png').extractChannel(1).raw().toBuffer();
  const coverage=new Uint8Array(pixels).fill(255);
  const flowers=Buffer.alloc(pixels*3);
  const occupied=new Uint8Array(pixels);
  // Extend painted texels across UV seams for bilinear and mip filtering.
  function bleed(touch){
    for(let n=1;n<=10;n++){
      for(let i=0;i<pixels;i++){
        if(occupied[i]) continue;
        let src=-1;
        if(i>=size && occupied[i-size] && occupied[i-size]<=n) src=i-size;
        else if(i+size<pixels && occupied[i+size] && occupied[i+size]<=n) src=i+size;
        else if(i%size && occupied[i-1] && occupied[i-1]<=n) src=i-1;
        else if(i%size<size-1 && occupied[i+1] && occupied[i+1]<=n) src=i+1;
        if(src<0) continue;
        occupied[i]=n+1;
        if(!touch) coverage[i]=coverage[src];
        for(let k=0;k<3;k++) flowers[3*i+k]=flowers[3*src+k];
      }
    }
  }
  const cream=[.86,.738,.626];
  function print(touch){
    flowers.fill(Buffer.from(cream.map(srgb)));
    occupied.fill(0);
    raster(touch?'Touchpad':'Front',(i,x,y,z,facing)=>{
      occupied[i]=1;
      if(!touch){
        let mask=smooth(1.97,2.06,Math.hypot(Math.abs(x)-4.89,y-8.69));
        if(Math.abs(x)<1.46 && y>9.7 && y<11) mask*=smooth(-.075,-.02,z-(y*.30-.31));
        coverage[i]=Math.round(255*mask);
      }
      const u=384+x*(touch?26:25.6),v=touch?131-y*24:179+(12.93-y)*26;
      if(facing<=.22 || u<0 || u>=768 || v<0 || v>=512) return;
      const px=clamp(u/768)*(info.width-1),py=clamp(v/512)*(info.height-1);
      const dx=px%1,dy=py%1;
      const j=3*(Math.floor(py)*info.width+Math.floor(px));
      function channel(k){
        const p=j+k,q=p+3*info.width;
        return (1-dy)*((1-dx)*linear[art[p]]+dx*linear[art[p+3]])+
          dy*((1-dx)*linear[art[q]]+dx*linear[art[q+3]]);
      }
      const r=channel(0),g=channel(1),b=channel(2);
      const pink=smooth(.03,.13,b-g+.38*(r-g)-.025);
      const branch=touch?u>320&&u<515&&v>61&&v<192:
        (u<135&&v<414&&(u<62||v<107||v>255))||(u>520&&v<105&&u<618)||
        (u>641&&v<338&&(u>716||(u>681&&v<158)||v>268));
      const f=Math.max(pink,branch?1-smooth(.06,.55,g):0)*smooth(.22,.75,facing);
      for(let k=0;k<3;k++){
        const color=cream[k]*(1-f)+[r,g,b][k]*f;
        const alpha=touch?1:coverage[i]/255;
        flowers[i*3+k]=srgb(color*alpha+linear[base[i*3+k]]*(1-alpha));
      }
    });
    bleed(touch);
  }
  const save=(data,name)=>sharp(data,{raw:{width:size,height:size,channels:3}})
    .webp({lossless:true,effort:4}).toFile(dir+name+'.webp');
  print(false);
  await save(flowers,'sakura');
  print(true);
  await save(flowers,'sakura-touchpad');
  for(const [name,rgb] of Object.entries({blue:[41,65,126],red:[235,6,30],purple:[113,65,160],silver:[183,189,202]})){
    const paint=rgb.map(c=>linear[c]),out=Buffer.alloc(pixels*3);
    for(let i=0;i<pixels;i++){
      const weight=coverage[i]/255;
      const grain=Math.round((rough[i]-100)/(name==='silver'?9:17));
      for(let k=0;k<3;k++){
        const j=i*3+k;
        out[j]=Math.min(255,Math.max(0,srgb(linear[base[j]]+paint[k]*weight)+Math.round(weight*grain)));
      }
    }
    await save(out,name);
  }
}
bake().catch(error=>{console.error(error);process.exitCode=1;});
