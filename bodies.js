// Coordinates are measured in each 1536 by 1024 cutout, in standard Gamepad API order.
const photoControls = {
  xbox: {
    sticks:[[373,317,99],[969,550,99]],
    faces: [[1165,423],[1268,326],[1065,320],[1164,228]],
    dpad: [569,565],
    center: [[657,320,35,35],[879,320,35,35],[768,182,58,58],[768,402,45,24]],
    shoulders: ["M220 141Q223 122 236 114Q339 52 505 52L558 78Q556 88 526 91Q369 92 238 141Z","M260 87Q280 43 329 20Q369 3 388 17Q405 29 420 50Q326 59 260 87Z"]
  },
  dualsense: {
    sticks:[[526,552,103],[1011,553,103]],
    faces: [[1262,449],[1374,343],[1151,341],[1262,234]],
    dpad: [278,339],
    center: [[400,193,19,32],[1134,193,19,32],[768,536,51,39]],
    shoulders: ["M165 131Q167 105 185 92Q268 54 358 63Q379 66 384 105Q304 126 176 136Z","M180 87Q212 38 266 16Q320 -2 351 13Q369 22 373 58Q276 47 180 87Z"],
    touch: "M458 80Q768 43 1077 80Q1090 90 1079 130L1027 337Q1016 389 957 391H579Q522 390 504 336L455 138Q444 99 458 80Z"
  },
  edge: {
    sticks:[[522,570,104],[1012,570,104]],
    faces: [[1260,471],[1368,358],[1151,357],[1259,249]],
    dpad: [278,353],
    center: [[393,190,20,34],[1140,190,20,34],[767,542,47,37]],
    shoulders: ["M172 130Q180 91 199 84Q277 59 368 64Q386 66 391 101Q300 121 187 133Z","M194 83Q211 34 266 14Q325 -1 355 15Q371 25 374 60Q281 53 194 83Z"],
    touch: "M456 106Q768 65 1076 105Q1085 116 1074 155L1031 344Q1020 390 969 394H572Q522 391 506 345L457 158Q449 120 456 106Z"
  }
};
// Both renders use the same camera and 1536 by 1024 control layout.
function makeTarantula(){
  const disc=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const shapes=[disc(1265,420,50),disc(1369,319,50),disc(1161,318,50),disc(1263,215,50)];
  const bumper='M132 151Q151 39 395 43Q424 42 440 74Q220 79 132 151Z';
  const trigger='M242 50L259 22Q264 12 280 12H332Q350 12 355 24L364 40Q297 42 242 50Z';
  for(const path of [bumper,trigger]){
    shapes.push(`<path d="${path}"/>`,`<path transform="translate(1536) scale(-1 1)" d="${path}"/>`);
  }
  shapes.push(disc(678,292,27),disc(857,292,27),disc(512,524,95),disc(1023,524,95));
  for(const angle of [0,180,-90,90]){
    shapes.push(`<path transform="translate(272 312) rotate(${angle})" d="M-39 -44V-107Q-39 -121 -22 -121H22Q39 -121 39 -107V-44L0 -8Z"/>`);
  }
  shapes.push(disc(768,487,60));
  const finish=id=>`<image id="finish-${id}" href="tarantula-${id}.png?v=7" width="1536" height="1024" clip-path="url(#tarantula-outline)"/>`;
  return {
    sticks:[[512,524,112],[1023,524,112]],
    markup:`<defs>
      <clipPath id="tarantula-outline"><path d="M0 0H1536V1024H1240C1140 880 1165 661 1092 676Q1023 698 940 671Q768 662 596 671Q513 698 444 676C371 661 396 880 296 1024H0Z"/></clipPath>
      ${finish('orange')}${finish('menard')}
    </defs><use id="tarantula-photo" href="#finish-orange"/>${gameSirKeys('tarantula',shapes)}`
  };
}
function gameSirKeys(model,shapes){
  return shapes.map((shape,i)=>{
    const id=model+'-key-'+i;
    return `<clipPath id="${id}">${shape}</clipPath>
      <g data-button="${i}" opacity="0" clip-path="url(#${id})">
        <g class="cap" fill="var(--press-color)" fill-opacity=".72">${shape}</g>
      </g>`;
  }).join('');
}
// All G7 finishes use the same silhouette and input layout.
const g7Finishes={
  black:'#161618',white:'#e1e1e1',aimlabs:'#00575b',
  yakuza:'#b4b1b2',nioh3:'#19191a',champion:'#191819'
};
function makeG7(){
  const disc=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const shapes=[disc(1132,411,51),disc(1233,313,51),disc(1036,313,51),disc(1131,220,51)];
  const pair=path=>shapes.push(`<path d="${path}"/>`,`<path transform="translate(1536) scale(-1 1)" d="${path}"/>`);
  pair('M204 136Q257 30 447 36Q523 36 525 75Q317 76 204 136Z');
  pair('M275 62Q292 23 314 24L372 21Q389 21 398 34Q323 40 275 62Z');
  const sticks=[[383,311,96],[940,532,95]];
  shapes.push(disc(588,197,34),disc(937,197,34),disc(383,311,89),disc(940,532,89));
  for(const angle of [0,180,-90,90]){
    shapes.push(`<path transform="translate(560 528) rotate(${angle})" d="M0 0L-81 -81A115 115 0 0 1 81 -81Z"/>`);
  }
  shapes.push(disc(765,235,59),'<rect x="716" y="329" width="96" height="46" rx="23"/>');
  // Composite within a single silhouette so PNG alpha cannot change the grip or shoulder edges.
  const finish=([id,color])=>`<g id="finish-${id}" mask="url(#g7-outline)">
    <rect width="1536" height="1024" fill="${color}"/>
    <image href="g7-${id}.png?v=3" width="1536" height="1024"/>
  </g>`;
  return {sticks,markup:`<defs>
    <mask id="g7-outline" maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024"><path fill="white" d="M182 170L203 136Q225 92 275 62Q291 24 314 24L372 21Q389 21 398 34Q514 33 525 77L529 86H1007L1011 77Q1022 33 1138 34Q1147 21 1164 21L1222 24Q1245 24 1261 62Q1311 92 1333 136L1354 170C1455 376 1523 624 1520 810Q1515 1008 1359 1008C1180 1008 1197 725 1022 725H514C339 725 356 1008 177 1008Q21 1008 16 810C13 624 81 376 182 170Z"/></mask>
    ${Object.entries(g7Finishes).map(finish).join('')}
    <g id="g7-caps">
      <svg width="180" height="180" viewBox="295 223 176 176" overflow="hidden"><use href="#g7-photo"/></svg>
      <svg x="180" width="180" height="180" viewBox="854 446 172 172" overflow="hidden"><use href="#g7-photo"/></svg>
    </g>
  </defs><use id="g7-photo" href="#finish-black"/>${gameSirKeys('g7',shapes)}`};
}
// All DualSense finishes share one photograph and the same control coordinates.
const dualSenseFinishes={
  classic:null, midnight:[47,48,55], cosmic:[185,18,64],
  starlight:[24,172,226], nova:[234,38,127], galactic:[95,57,181]
};
function dualSensePhotos(layout){
  const half='M0 0H165L151 126Q147 145 179 143L373 116Q430 104 383 73L375 0H451L443 87Q425 108 443 180L484 330C494 395 434 414 355 538C243 715 190 931 146 1007L0 1024Z M218 1018Q342 698 425 702L425 1024Z';
  const panels=`<clipPath id="ds-panels"><path d="${half}"/><path transform="translate(1536) scale(-1 1)" d="${half}"/><path d="M398 0H1138V83L1080 90Q1093 105 1070 186L1029 336Q1012 392 951 392H585Q524 392 507 336L466 186Q443 105 456 90L398 83Z"/></clipPath>`;
  const controls=layout.faces.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="47"/>`).join('')+
    [0,90,180,270].map(a=>`<path transform="translate(278 339) rotate(${a}) translate(0 -15) scale(.79 .82)" d="M-50 -102Q-52 -134 0 -134Q52 -134 50 -102L46 -65Q45 -53 36 -46L13 -22Q0 -11 -13 -22L-36 -46Q-45 -53 -46 -65Z"/>`).join('');
  const gray='<feColorMatrix values=".33 .59 .08 0 0 .33 .59 .08 0 0 .33 .59 .08 0 0 0 0 0 1 0"/>';
  const finishes=Object.entries(dualSenseFinishes).map(([id,rgb])=>{
    if(!rgb) return '';
    // Map the white shell's shadows, midtones and highlights to each finish.
    const channels=rgb.map((v,i)=>{
      const p=v/255;
      const values=[0,.03,.08,p*.34,p*.55,p*.72,p*.86,p,p+(1-p)*.43];
      return `<feFunc${'RGB'[i]} type="table" tableValues="${values.join(' ')}"/>`;
    }).join('');
    return `<filter id="ds-${id}" color-interpolation-filters="sRGB">${gray}<feComponentTransfer>${channels}</feComponentTransfer></filter>
      <g id="finish-${id}"><use href="#finish-classic"/>
        <use href="#finish-classic" filter="url(#ds-${id})" clip-path="url(#ds-panels)"/>
        <use href="#finish-classic" filter="url(#ds-keys)" clip-path="url(#ds-buttons)"/>
      </g>`;
  }).join('');
  return `<filter id="ds-alpha" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="1.25" intercept="-.25"/></feComponentTransfer></filter>
    <image id="finish-classic" href="dualsense.png?v=2" filter="url(#ds-alpha)" width="1536" height="1024"/>
    ${panels}<clipPath id="ds-buttons">${controls}</clipPath>
    <filter id="ds-keys" color-interpolation-filters="sRGB">${gray}<feComponentTransfer>
      ${['R','G','B'].map(c=>`<feFunc${c} type="table" tableValues="0 .04 .13 .52 .95 .8 .09 .16 .72"/>`).join('')}
    </feComponentTransfer></filter>${finishes}`;
}
function makeBody(model){
  if(model==='g7') return makeG7();
  if(model==='tarantula') return makeTarantula();
  const layout=photoControls[model];
  const xbox=model==='xbox';
  const ellipse=([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
  const shapes=layout.faces.map(([x,y])=>ellipse([x,y,xbox?46:49,xbox?46:49]));
  for(const path of layout.shoulders){
    shapes.push(`<path d="${path}"/>`,`<path transform="translate(1536) scale(-1 1)" d="${path}"/>`);
  }
  for(const [side,[x,y,rx,ry]] of layout.center.slice(0,2).entries()){
    shapes.push(xbox?ellipse([x,y,rx,ry]):`<rect x="${x-rx}" y="${y-ry}" width="${2*rx}" height="${2*ry}" rx="${rx}" transform="rotate(${side?15:-15} ${x} ${y})"/>`);
  }
  shapes.push(...layout.sticks.map(([sx,sy])=>ellipse([sx,sy,91,92])));
  const [dx,dy]=layout.dpad;
  for(const angle of [0,180,-90,90]){
    const outline=xbox?'M-33 -104Q0 -115 33 -104V-43H-33Z':'M-43 -115Q-43 -132 -24 -133H24Q43 -132 43 -114V-68Q43 -58 33 -49L8 -24Q0 -17 -8 -24L-33 -49Q-43 -58 -43 -68Z';
    shapes.push(`<path transform="translate(${dx} ${dy}) rotate(${angle})" d="${outline}"/>`);
  }
  const [hx,hy]=layout.center[2];
  shapes.push(xbox?ellipse(layout.center[2]):`<path transform="translate(${hx} ${hy})" d="M-14 -39L12 -32Q35 -27 33 -6Q32 6 19 8L10 6V-12Q10 -17 5 -19V35L-14 29ZM-19 2V11L-34 16L-20 17V25Q-46 26 -49 18Q-51 12 -37 7ZM10 15Q35 6 49 15Q52 21 41 25L10 35V26L33 19Q28 17 10 23Z"/>`);
  shapes.push(xbox?'<rect x="725" y="381" width="86" height="42" rx="21"/>':`<path d="${layout.touch}"/>`);
  const masks=shapes.map((shape,i)=>`<clipPath id="body-key-${i}">${shape}</clipPath>`).join('');
  const highlights=shapes.map((shape,i)=>{
    const touchpad=!xbox && i===17;
    return `<g data-button="${i}" opacity="0" clip-path="url(#body-key-${i})">
      ${touchpad?shape.replace('<path','<path fill="#191c22"'):''}
      <g class="cap">
        ${touchpad?'<use href="#body-photo"/>':''}
        <g class="press-face">${shape}</g>
      </g></g>`;
  }).join('');
  const photo=model==='dualsense'
    ? `<defs>${dualSensePhotos(layout)}</defs><use id="body-photo" href="#finish-classic"/>`
    : `<image id="body-photo" href="${model}.png?v=2" width="1536" height="1024"/>`;
  return {sticks:layout.sticks,markup:`<defs>${masks}</defs>${photo}${highlights}`};
}
