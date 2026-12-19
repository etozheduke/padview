const get = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const overlay = query.has('overlay');
document.documentElement.classList.toggle('overlay', overlay);
const bo5 = ['bo5-sunset','bo5-cute','bo5-silverhand','bo5-metallic','bo5-hunter','bo5-wolf','bo5-sakura','bo5-gyro','bo5-myth','bo5-ninja','bo5-mecha'];
const finishes = {
  edge:['edge-white','edge-midnight'],
  xbox:['carbon','robot','shock','pulse','volt','deep','velocity','astral'],
  ds4:['blue','red','silver','purple','sakura'],
  dualsense:['classic','midnight','cosmic','starlight','nova','galactic',...bo5],
  tarantula:['orange','menard'],
  g7:Object.keys(g7Finishes)
};
finishes['ds4-3d']=['ds4-black',...finishes.ds4];
const chosen = Object.fromEntries(Object.entries(finishes).map(([model,ids])=>
  [model,ids.includes(query.get('skin')) ? query.get('skin') : ids[0]]
));
const trail = get('trail'), zone = get('zone');
trail.value = query.get('trail') === '0' ? '0' : '1';
zone.value = Math.max(0,Math.min(40,Number(query.get('zone') ?? 5) || 0));
const smooth = get('smooth');
const initialSmooth = Number(query.get('smooth') ?? 65);
smooth.value = Number.isFinite(initialSmooth) ? Math.min(100, Math.max(0, initialSmooth)) : 65;
const bodySelect=get('body-model');
bodySelect.value=Array.from(bodySelect.options).some(option=>option.value===query.get('body'))?query.get('body'):'ds4';
bodySelect.onchange=configure;
const graphics=get('graphics');
const preset=query.get('graphics');
graphics.value=['standard','high','ultra','photo'].includes(preset)?preset:(overlay?'standard':'high');
const quality=get('texture-quality');
quality.value=query.get('quality')==='4k'?'4k':'auto';
let texturePreference=quality.value;
function syncGraphics(){
  const ultra=['ultra','photo'].includes(graphics.value);
  quality.value=ultra?'4k':texturePreference;
  quality.disabled=ultra;
}
syncGraphics();
graphics.onchange=()=>{syncGraphics();configure();};
let qualityProgress;
function qualityNote(){
  get('quality-note').textContent=qualityProgress===-1?t('qualityError'):
    quality.value==='auto'?t('qualityHint'):qualityProgress===100?t('qualityDone'):
    t('qualityLoad')+' · '+(qualityProgress||0)+'%';
}
quality.onchange=()=>{texturePreference=quality.value;qualityProgress=undefined;configure();};
let threeView, threeLoading, threeFailed=false, progress=0;
function showProgress(percent){
  progress=percent;
  get('loading-3d').textContent=t('threeLoad')+(percent?' · '+percent+'%':'…');
}
function selectView(model){
  const active=model==='ds4-3d';
  if(active && !threeLoading){
    threeLoading=import('./ds4-3d.js?v=ivory').then(async ({createDS4})=>{
      threeView=await createDS4(get('ds4-view'),inputOverrides,showProgress);
      configure();
    }).catch(error=>{
      console.error(error);
      threeFailed=true;
      configure();
    });
  }
  if(active && threeView){
    threeView.setSkin(chosen[model]);
    threeView.setGraphics(graphics.value);
  }
  if(threeView){
    if(!active) qualityProgress=undefined;
    threeView.setDetail(active && quality.value==='4k',percent=>{
      qualityProgress=percent;
      if(percent<0){
        texturePreference='auto';
        if(['ultra','photo'].includes(graphics.value)) graphics.value='high';
        syncGraphics();
        configure();
      }
      qualityNote();
    });
    qualityNote();
  }
  const loading=active && !threeView && !threeFailed;
  get('loading-3d').hidden=!loading;
  if(loading) showProgress(progress);
  get('three-controls').hidden=!active || loading;
  get('quality-box').hidden=threeFailed;
  const help=get('three-controls').querySelector('span');
  help.dataset.i18n=threeFailed?'threeError':'threeHelp';
  help.textContent=t(help.dataset.i18n);
  const reset=get('reset-view');
  reset.dataset.i18n=threeFailed?'threeRetry':'resetView';
  reset.textContent=t(reset.dataset.i18n);
  reset.onclick=threeFailed?()=>{
    threeFailed=false;
    threeLoading=null;
    progress=0;
    configure();
  }:threeView?.reset;
  get('ds4-view').hidden=!active || !threeView;
  shell.style.display=active && !threeFailed?'none':'';
  showBody(active?'ds4':model);
}
function configure(){
  const model=bodySelect.value;
  const options=finishes[model] ?? [];
  const selectedSkin=chosen[model] ?? chosen.ds4;
  get('prev').hidden=get('next').hidden=!options.length;
  selectView(model);
  if(model==='dualsense' || model==='xbox' || model==='edge'){
    const file=selectedSkin===options[0]?model:model==='edge'?selectedSkin:model+'-'+selectedSkin;
    get('body-photo').setAttribute('href',file+'.png?v=3');
  }
  if(model==='tarantula' || model==='g7') get(model+'-photo').setAttribute('href','#finish-'+selectedSkin);
  get('model-name').textContent=bodySelect.selectedOptions[0].textContent;
  get('body-finishes').hidden=!options.length;
  get('finish').hidden=get('body-finishes').hidden;
  shell.dataset.skin=selectedSkin;
  const preview=model==='ds4-3d' && finishes.ds4.includes(selectedSkin)?selectedSkin:chosen.ds4;
  get('finish-photo').setAttribute('href','#finish-'+(selectedSkin==='ds4-black'?'blue':preview));
  get('finish').textContent = t(selectedSkin);
  get('amount').textContent = zone.value+'%';
  get('smoothAmount').textContent = smooth.value+'%';
  get('bo5-collection').hidden=model!=='dualsense';
  for(const button of document.querySelectorAll('.skin')){
    button.hidden=!options.includes(button.dataset.skin);
    button.setAttribute('aria-pressed',String(button.dataset.skin===selectedSkin));
  }
  const link = new URL(location.href);
  link.hash = "";
  link.search = new URLSearchParams({overlay:'1',body:model,lang:language,skin:selectedSkin,trail:trail.value,zone:zone.value,smooth:smooth.value});
  if(!options.length) link.searchParams.delete('skin');
  if(model==='ds4-3d') link.searchParams.set('graphics',graphics.value);
  if(model==='ds4-3d' && quality.value==='4k') link.searchParams.set('quality','4k');
  get('open').href = link;
  get('copyFeedback').hidden=true;
}
// Grid order in finishes.png (six columns, five rows).
const thumbnails=[...finishes.dualsense,...finishes.ds4,...finishes.tarantula,...finishes.g7];
const extraThumbnails=[...finishes.xbox,...finishes.edge];
for(const [model,ids] of Object.entries(finishes)) for(const id of ids){
  if(model==='ds4-3d' && id!=='ds4-black') continue;
  const button = document.createElement('button');
  button.className = 'skin';
  button.dataset.skin = id;
  const extra=model==='xbox' || model==='edge';
  const tile=(extra?extraThumbnails:thumbnails).indexOf(id==='ds4-black'?'blue':id);
  const columns=extra?5:6, rows=extra?2:5;
  if(extra) button.classList.add('extra-skin');
  button.dataset.model=model;
  button.style.setProperty('--x', (tile%columns)*100/(columns-1)+'%');
  button.style.setProperty('--y', Math.floor(tile/columns)*100/(rows-1)+'%');
  const name=document.createElement('span');
  name.dataset.i18n=id==='ds4-black'?'black':id;
  button.append(name);
  button.onclick = () => {
    chosen[bodySelect.value]=id;
    configure();
    const view=document.querySelector('.view');
    if(view.getBoundingClientRect().bottom<100 && !button.matches(':focus-visible')){
      view.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  };
  get(bo5.includes(id)?'bo5-skins':'skins').append(button);
}
for(const [key,step] of [['prev',-1],['next',1]]){
  get(key).onclick=()=>{
    const model=bodySelect.value, ids=finishes[model];
    chosen[model]=ids[(ids.indexOf(chosen[model])+step+ids.length)%ids.length];
    configure();
  };
}
const tools=document.querySelectorAll('.tabs button');
function switchTool(id){
  for(const button of tools){
    const target=button.getAttribute('aria-controls');
    button.setAttribute('aria-pressed',String(target===id));
    get(target).hidden=target!==id;
  }
}
for(const button of tools) button.onclick=()=>switchTool(button.getAttribute('aria-controls'));
if(['test','motion'].includes(location.hash.slice(1))) switchTool('panel-'+location.hash.slice(1));
trail.onchange = zone.oninput = smooth.oninput = configure;
configure();
const copyFeedback=get('copyFeedback');
let feedbackTimer;
get('copy').onclick=async()=>{
  clearTimeout(feedbackTimer);
  const link=get('open').href;
  copyFeedback.hidden=false;
  try {
    await navigator.clipboard.writeText(link);
    copyFeedback.textContent=t('copied');
    feedbackTimer=setTimeout(()=>copyFeedback.hidden=true,4500);
  } catch {
    const field=document.createElement('input');
    field.readOnly=true;
    field.value=link;
    field.setAttribute('aria-label',t('obsLink'));
    copyFeedback.replaceChildren(t('manualCopy')+' ',field);
    field.focus();
    field.select();
  }
};
get('full').onclick = async () => {
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.querySelector('.view').requestFullscreen();
  } catch { get('hint').textContent=t('fullscreenHint'); }
};
const gauges = ['left','right'].map(key => {
  const box = document.createElement('div');
  box.className='meter';
  box.innerHTML='<canvas width="96" height="96" aria-hidden="true"></canvas><div><b data-i18n="'+key+'"></b><div class="axis"></div></div>';
  get('meters').append(box);
  return {ctx:box.querySelector('canvas').getContext('2d'),text:box.querySelector('.axis')};
});
const trailLifetime = 520;
const trails = stickGraphics.map(graphic => ({
  layer: graphic.trace, previous: null, segments: [], spare: []
}));

function clearTrail(trailState){
  trailState.previous = null;
  for(const segment of trailState.segments){
    segment.node.remove();
    trailState.spare.push(segment.node);
  }
  trailState.segments.length = 0;
}

function drawTrail(state, x, y, now){
  if(trail.value==='0'){
    clearTrail(state);
    return;
  }
  const previous = state.previous;
  if(previous && (previous.x !== x || previous.y !== y)){
    const node = state.spare.pop() ?? document.createElementNS('http://www.w3.org/2000/svg','line');
    node.setAttribute('x1',previous.x);
    node.setAttribute('y1',previous.y);
    node.setAttribute('x2',x);
    node.setAttribute('y2',y);
    state.layer.append(node);
    state.segments.push({node, time: now});
  }
  state.previous = {x,y};
  while(state.segments.length && now - state.segments[0].time >= trailLifetime){
    const expired = state.segments.shift().node;
    expired.remove();
    state.spare.push(expired);
  }
  for(const segment of state.segments){
    const remaining = 1 - (now - segment.time) / trailLifetime;
    segment.node.setAttribute('stroke-opacity',remaining * remaining);
  }
}
function dot(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function line(c,x,y,X,Y,color,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();
}
const filtered = [null, null];
let lastFrame;
function smoothPosition(previous, x, y, elapsed, strength){
  if (!previous || !strength || elapsed > 200) return {x, y};
  const distance = Math.hypot(x - previous.x, y - previous.y);
  // Give small fluctuations more damping and track deliberate movements faster.
  const responseMs = 150 * strength / (1 + 4 * distance * distance);
  const weight = -Math.expm1(-elapsed / responseMs);
  const next = {
    x: previous.x + (x - previous.x) * weight,
    y: previous.y + (y - previous.y) * weight
  };
  if (x === 0 && y === 0 && Math.hypot(next.x, next.y) < 0.003) return {x: 0, y: 0};
  return next;
}
let lastSource;
function applyLanguage(){
  renderLanguage();
  configure();
  lastSource=undefined;
}
get('language').onchange=event=>{
  language=event.target.value;
  try { localStorage.setItem('padview.language',language); } catch {}
  if(query.has('lang')){
    const url=new URL(location.href);
    url.searchParams.set('lang',language);
    window.history.replaceState(null,'',url);
  }
  applyLanguage();
};
applyLanguage();
let activeIndex;
let previousPresses = new Map();
const controllerModels = {
  '054c:05c4': 'Sony DualShock 4',
  '054c:09cc': 'Sony DualShock 4 (v2)',
  '054c:0ba0': 'Sony DualShock 4 (USB Wireless Adaptor)',
  '054c:0ce6': 'Sony DualSense',
  '054c:0df2': 'Sony DualSense Edge',
  '057e:2009': 'Nintendo Switch Pro Controller',
  '045e:028e': 'Xbox 360 Controller',
  '045e:02d1': 'Xbox One Controller',
  '045e:0b12': 'Xbox Wireless Controller (Series X|S)',
};
function controllerName(id){
  // Chromium labels the IDs; Firefox prefixes the device name with them.
  const ids = id.match(/\bVendor:\s*([\da-f]{4})\s+Product:\s*([\da-f]{4})\b/i)
    ?? id.match(/^([\da-f]{4})[-:]([\da-f]{4})\b/i);
  if(ids){
    const model = controllerModels[(ids[1] + ':' + ids[2]).toLowerCase()];
    if(model) return model;
  }
  if(/\bdualsense edge\b/i.test(id)) return 'Sony DualSense Edge';
  if(/\bdualsense\b/i.test(id)) return 'Sony DualSense';
  if(/\bdualshock\s*4\b/i.test(id)) return 'Sony DualShock 4';
  return id || t('unknownController');
}
function readActivePad(){
  const pads = Array.from(navigator.getGamepads()).filter(pad => pad?.connected);
  let selected = pads.find(pad => pad.index === activeIndex) ?? pads[0];
  const presses = new Map();
  for(const pad of pads){
    const previous = previousPresses.get(pad.index);
    const down = pad.buttons.map(button => button.pressed || button.value > 0.1);
    if(down.some((pressed,i) => pressed && !previous?.[i])) selected = pad;
    presses.set(pad.index,down);
  }
  previousPresses = presses;
  activeIndex = selected?.index;
  return selected;
}
function tiltStick(graphic,x,y){
  // Project the cap onto the face plane and expose its rear lip toward the socket.
  const travel=Math.min(1,Math.hypot(x,y));
  const angle=Math.atan2(y,x)*180/Math.PI;
  const depthScale=Math.cos(travel*38*Math.PI/180);
  graphic.pose.setAttribute('transform',`rotate(${angle}) scale(${depthScale} 1) rotate(${-angle})`);
  graphic.rim.setAttribute('transform',`translate(${-15*x} ${-15*y})`);
  graphic.grain.setAttribute('opacity',travel*.36);
}
function frame(time){
  let pad,denied=false;
  try {pad=readActivePad()} catch {denied=true}
  const source=pad ? pad.index+' '+pad.id : denied?'denied':'waiting';
  const elapsed = time - (lastFrame ?? time);
  lastFrame = time;
  if(source !== lastSource || elapsed > 200){
    filtered.fill(null);
    trails.forEach(clearTrail);
    get('status').textContent=pad?t('connected'):t('waiting');
    get('status').classList.toggle('connected',!!pad);
    get('hint').title=pad?.id ?? '';
    if(pad) get('hint').textContent=controllerName(pad.id);
    else get('hint').textContent=denied?t('deniedHint'):t('connectHint');
    lastSource=source;
  }
  const in3D=!get('ds4-view').hidden;
  if(!in3D) drawButtons(pad?.buttons,pad?.id);
  const axes = pad?.axes ?? [];
  for(let i=0;i<2;i++){
    let x=axes[i*2]||0,y=axes[i*2+1]||0;
    const length=Math.hypot(x,y);
    if(length<Number(zone.value)/100){x=0;y=0}
    else if(length>1){x/=length;y/=length}
    filtered[i] = smoothPosition(filtered[i], x, y, elapsed, Number(smooth.value) / 100);
    ({x, y} = filtered[i]);
    if(!in3D){
      const graphic=stickGraphics[i];
      const px=x*graphic.radius, py=y*graphic.radius;
      drawTrail(trails[i], px, py, time);
      graphic.cap.setAttribute('transform',`translate(${px} ${py}) scale(${graphic.capScale})`);
      tiltStick(graphic,x,y);
    }
    if(overlay)continue;
    const {ctx:g,text}=gauges[i];
    g.clearRect(0,0,96,96);dot(g,48,48,45,'#17191c');
    g.strokeStyle='#62656b';g.lineWidth=1.5;g.stroke();
    line(g,3,48,93,48,'#393d42',1);line(g,48,3,48,93,'#393d42',1);
    line(g,48,48,48+x*40,48+y*40,'#dc8558',2);dot(g,48+x*40,48+y*40,4,'#ff9055');
    text.textContent='X '+x.toFixed(2)+'    Y '+y.toFixed(2);
  }
  if(in3D) threeView?.update(pad?.buttons,filtered,time,trail.value==='1');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
