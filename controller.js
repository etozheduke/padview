const shell = document.getElementById('shell');
// Trace the cutout and control faces in the photograph's native pixel coordinates.
const upperOutline = 'M0 787C0 683 18 571 42 478C50 430 50 364 75 277Q90 213 143 122Q148 102 159 99C157 72 169 30 194 14Q213 0 249 0H281Q315 1 338 18Q360 38 368 75L384 77Q399 94 412 108Q430 121 493 119H1042Q1105 122 1127 106L1152 79 1168 75Q1178 29 1200 15Q1225 0 1256 0H1290Q1325 1 1345 17Q1370 40 1378 98Q1389 105 1395 126C1435 202 1465 279 1477 368Q1485 438 1497 493C1520 595 1535 691 1535 783';
const outline = upperOutline + 'C1534 883 1523 956 1487 989Q1447 1026 1376 1023C1301 1024 1261 997 1236 952C1210 905 1182 816 1153 749Q1136 704 1110 715C1050 746 966 758 892 711Q873 699 850 699H686Q661 698 644 710C569 755 493 748 425 717Q398 705 379 746C352 811 326 891 297 952C268 1006 223 1024 157 1023Q88 1022 49 986C14 951 4 876 0 806Z';
const topTrigger='M164 77Q176 26 200 15Q222 1 263 3Q320 1 341 25Q357 42 363 74Q338 41 273 42Q197 39 164 77Z';
const shoulder='M161 92Q177 52 247 51Q333 47 361 82Q369 107 342 113Q261 128 178 113Q157 110 161 92Z';
const upKey='M223 250Q223 230 246 230H279Q304 230 304 251V290Q303 304 292 315L273 334Q264 344 253 333L232 311Q223 302 223 287Z';
const buttonShapes=[
  '<circle cx="1274" cy="468" r="48"/>','<circle cx="1380" cy="358" r="48"/>',
  '<circle cx="1166" cy="358" r="48"/>','<circle cx="1272" cy="252" r="48"/>',
  '<path d="'+shoulder+'"/>','<path transform="translate(1536) scale(-1 1)" d="'+shoulder+'"/>',
  '<path d="'+topTrigger+'"/>','<path transform="translate(1536) scale(-1 1)" d="'+topTrigger+'"/>',
  '<rect x="419" y="168" width="43" height="85" rx="21"/>','<rect x="1071" y="168" width="44" height="85" rx="21"/>',
  '<ellipse cx="516" cy="570" rx="101" ry="104"/>','<ellipse cx="1015" cy="570" rx="101" ry="104"/>',
  ...[0,180,-90,90].map(angle=>'<path transform="rotate('+angle+' 264 359)" d="'+upKey+'"/>'),
  '<circle cx="767" cy="577" r="41"/>','<path d="M512 124H1023Q1032 124 1033 137V364Q1033 394 1007 396H529Q503 396 503 367V142Q503 125 512 124Z"/>'
];
const pigments={blue:[.22,.36,.66],silver:[.84,.85,.87],purple:[.50,.32,.67]};
function pigmentFilter([id,tone]){
  // Keep neutral rubbers and highlights, recoloring only the red/green difference.
  const matrix=tone.map(t=>[t,1-t,0,0,0].join(' ')).join(' ');
  return `<filter id="pigment-${id}" color-interpolation-filters="sRGB"><feColorMatrix values="${matrix} 0 0 0 1 0"/></filter>`;
}
const wells=[516,1015].map((x,i)=>`<g data-well="${i}" transform="translate(${x} 570)">
  <circle id="stick-recess-${i}" r="96" fill="#08090b"/>
  <g data-moving-stick="${i}"><g data-stick-pose="${i}"><g data-stick-rim="${i}" clip-path="url(#stick-rim-clip)">
    <use data-rim-photo="${i}" href="#rubber-cap-source" transform="scale(1.06) translate(${-90-i*180} -90)"/>
    <circle r="88" fill="url(#rim-light)" opacity=".16"/>
  </g><g clip-path="url(#stick-cap-clip)"><use data-cap-photo="${i}" href="#rubber-cap-source" transform="translate(${-90-i*180} -90)"/><circle data-surface-grain="${i}" r="89" fill="url(#rubber-grain)" opacity="0" style="mix-blend-mode:soft-light"/></g><circle data-click="${i}" r="89" fill="var(--press-color)" fill-opacity=".85" opacity="0"/></g></g>
  <g clip-path="url(#well-clip-${i})" data-trace="${i}" fill="none" stroke="#d4f7e9" stroke-linecap="round" stroke-width="6" opacity="0.78"></g>
  </g>`).join('');
shell.setAttribute('viewBox','-8 -8 1552 1040');
shell.innerHTML=`<defs>
  ${[0,1].map(i=>`<clipPath id="well-clip-${i}"><use href="#stick-recess-${i}"/></clipPath>`).join('')}
  <clipPath id="stick-rim-clip"><circle r="88"/></clipPath>
  <clipPath id="stick-cap-clip"><circle r="89"/></clipPath>
  <image id="rubber-cap-source" href="stick-caps.png" width="360" height="180"/>
  <pattern id="rubber-grain" x="-104" y="-104" width="208" height="208" patternUnits="userSpaceOnUse" viewBox="0 0 208 208">
    <image href="stick-grain.png" width="208" height="208"/>
  </pattern>
  <linearGradient id="rim-light" x2=".28" y2="1">
    <stop style="stop-color:var(--rim-highlight,#595a5c)"/><stop offset=".5" style="stop-color:var(--rim-mid,#333438)"/><stop offset="1" style="stop-color:var(--rim-shadow,#1c1d20)"/>
  </linearGradient>
  <filter id="ivory-cap" color-interpolation-filters="sRGB"><feComponentTransfer>
    <feFuncR type="linear" slope="1.7" intercept=".54"/><feFuncG type="linear" slope="1.65" intercept=".49"/><feFuncB type="linear" slope="1.6" intercept=".44"/>
  </feComponentTransfer></filter>
  <filter id="cherry-press" color-interpolation-filters="sRGB"><feColorMatrix values="-.45 0 0 0 1  0 -.88 0 0 .91  0 0 -.67 0 .87  0 0 0 1 0"/></filter>
  <clipPath id="silhouette"><path d="${outline}"/></clipPath>
  <clipPath id="sakura-outline"><path d="${upperOutline}C1533 886 1514 964 1474 998C1449 1017 1414 1023 1380 1023C1301 1022 1260 972 1229 912C1200 856 1182 802 1155 746Q1139 709 1114 709Q1011 778 909 702H623Q519 778 414 709Q391 707 374 746C354 793 337 853 311 909C278 974 232 1021 158 1023C91 1023 53 990 32 941C11 893 2 841 1 800Z"/></clipPath>
  <image id="studio-photo" href="controller-hd.png?v=2" width="1536" height="1024"/>
  <g id="shell-photo" clip-path="url(#silhouette)"><use href="#studio-photo"/></g>
  ${Object.entries(pigments).map(pigmentFilter).join('')}
  <g id="finish-sakura" clip-path="url(#sakura-outline)"><image href="sakura.png?v=5" width="1536" height="1024"/></g>
  <use id="finish-red" href="#shell-photo"/>
  ${Object.keys(pigments).map(id=>`<use id="finish-${id}" href="#shell-photo" filter="url(#pigment-${id})"/>`).join('')}
  ${buttonShapes.map((shape,i)=>`<g id="key-${i}">${shape}</g><clipPath id="key-clip-${i}">${shape}</clipPath>`).join('')}
  </defs><g id="original-body"><use id="finish-photo" href="#shell-photo"/>
  ${buttonShapes.map((_,i)=>`<g data-button="${i}" opacity="0" clip-path="url(#key-clip-${i})">
    <use href="#key-${i}" fill="#090a0d"/>
    <g class="cap"><use href="#finish-photo" style="filter:var(--press-filter,none)"/><use class="press-face" href="#key-${i}"/></g></g>`).join('')}</g><g id="alternate-body"></g>${wells}`;
// Hardware Share (8) lights the touchpad (17), and clicking the touchpad lights Share.
const inputOverrides = new Map([[17, 8], [8, 17]]);
let buttonNodes=[];
let renderedBody;
let renderedAimlabs=false;
function showBody(model,skin){
  const aimlabs=model==='g7' && skin==='aimlabs';
  if(model===renderedBody && aimlabs===renderedAimlabs) return;
  renderedAimlabs=aimlabs;
  const original=model==='ds4';
  shell.dataset.body=model;
  const photo=document.getElementById('original-body');
  const alternate=document.getElementById('alternate-body');
  photo.style.display=original?'':'none';
  const body=original?{markup:'',sticks:[[516,570,96],[1015,570,96]]}:makeBody(model,aimlabs);
  alternate.innerHTML=body.markup;
  body.sticks.forEach(([x,y,radius],i)=>{
    const graphic=stickGraphics[i];
    graphic.radius=radius;
    const source=aimlabs?'#aimlabs-caps':'#rubber-cap-source';
    graphic.photo.setAttribute('href',source);
    graphic.rim.querySelector('use').setAttribute('href',source);
    graphic.capScale=model==='tarantula'?1.10:1;
    graphic.recess.setAttribute('r',radius);
    graphic.well.setAttribute('transform',`translate(${x} ${y})`);
  });
  buttonNodes=Array.from((original?photo:alternate).querySelectorAll('[data-button]'),node=>{
    const index=Number(node.dataset.button);
    return {node,cap:node.querySelector('.cap'),index,inputIndex:original?(inputOverrides.get(index) ?? index):index,last:-1};
  });
  renderedBody=model;
}
function drawButtons(buttons,deviceId=''){
  const ds5=renderedBody==='dualsense' || renderedBody==='edge';
  // With an Xbox input device, retain the DS4 overlay's View-to-touchpad shortcut.
  const emulateTouch=ds5 && (!buttons?.[17] || /xbox|xinput/i.test(deviceId));
  for(const part of buttonNodes){
    const input=emulateTouch?(inputOverrides.get(part.index) ?? part.inputIndex):part.inputIndex;
    const button=buttons?.[input];
    const value=button?.value || (button?.pressed ? 1 : 0);
    if(value===part.last) continue;
    part.last=value;
    if(part.index===10 || part.index===11){
      const pressed=Boolean(button?.pressed || value>=0.5);
      stickGraphics[part.index-10].click.setAttribute('opacity',pressed?'1':'0');
      continue;
    }
    const travel=renderedAimlabs && (part.index===6 || part.index===7 || part.index>=18)?1:
      part.index===6||part.index===7?9:part.index===17 && renderedBody!=='xbox'?6:3;
    part.cap.setAttribute('transform','translate(0 '+travel*value+')');
    part.node.setAttribute('opacity',value);
  }
}
const stickGraphics=[0,1].map(i=>({
  trace:shell.querySelector('[data-trace="'+i+'"]'),
  recess:document.getElementById('stick-recess-'+i),
  well:shell.querySelector('[data-well="'+i+'"]'),
  cap:shell.querySelector('[data-moving-stick="'+i+'"]'),
  pose:shell.querySelector('[data-stick-pose="'+i+'"]'),
  grain:shell.querySelector('[data-surface-grain="'+i+'"]'),
  rim:shell.querySelector('[data-stick-rim="'+i+'"]'),
  photo:shell.querySelector('[data-cap-photo="'+i+'"]'),
  click:shell.querySelector('[data-click="'+i+'"]')
}));
