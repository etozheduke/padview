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
// The near-frontal Aimlabs render has its own button positions and stick textures.
function aimlabsLayout(){
  const disc=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const shapes=[disc(1132,383,49),disc(1227,296,49),disc(1036,296,49),disc(1132,212,49)];
  const pair=path=>shapes.push(`<path d="${path}"/>`,`<path transform="translate(1536) scale(-1 1)" d="${path}"/>`);
  pair('M214 106Q237 44 391 45Q473 44 504 57Q518 63 524 80Q316 70 214 106Z');
  pair('M266 60Q316 12 409 44Q337 43 266 60Z');
  const sticks=[[392,291,99],[940,502,91]];
  shapes.push(disc(593,197,33),disc(941,197,33),disc(392,291,89),disc(940,502,84));
  for(const angle of [0,180,-90,90]){
    shapes.push(`<path transform="translate(569 494) rotate(${angle})" d="M0 0L-76 -76A107 107 0 0 1 76 -76Z"/>`);
  }
  shapes.push(disc(768,228,52),'<rect x="724" y="303" width="87" height="46" rx="23"/>');
  pair('M525 80Q525 66 539 66H574Q590 66 590 83Z');
  return {sticks,shapes};
}
function makeG7(aimlabs){
  const disc=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const shapes=[disc(1132,410,48),disc(1226,327,48),disc(1034,327,48),disc(1132,244,48)];
  // Project the shoulder plane and its press masks together at the face seam.
  const tilt='translate(0 59.5) scale(1 .65)';
  const addPair=path=>{
    for(const mirror of ['', 'translate(1536) scale(-1 1)']){
      shapes.push(`<path transform="${tilt} ${mirror}" d="${path}"/>`);
    }
  };
  addPair('M237 147Q262 113 445 118C497 118 501 145 558 145H608Q619 145 617 159H275Q240 162 237 147Z');
  addPair('M233 142Q262 58 299 25Q318 5 367 8Q408 8 425 29Q455 64 481 119Q320 98 233 142Z');
  const sticks=[[398,320,105],[952,523,105]];
  shapes.push(disc(593,228,31),disc(940,228,31),...sticks.map(([x,y])=>disc(x,y,89)));
  for(const angle of [0,180,-90,90]){
    shapes.push(`<path transform="translate(575 521) rotate(${angle})" d="M0 0L-76 -76A107 107 0 0 1 76 -76Z"/>`);
  }
  shapes.push(disc(768,259,51),'<rect x="725" y="334" width="86" height="44" rx="22"/>');
  // Optional mini bumpers when the device supplies independent inputs 18/19.
  addPair('M488 112Q486 101 501 101H570Q598 101 612 139H552Q522 139 489 121Z');
  const finish=id=>`<image id="g7-${id}" href="g7-${id}.png?v=2" width="1536" height="1024" clip-path="url(#g7-outline)"/>
    <g id="finish-${id}">
      <use href="#g7-${id}" transform="${tilt}" clip-path="url(#g7-top)"/>
      <use href="#g7-${id}" clip-path="url(#g7-front)"/>
    </g>`;
  const layout=aimlabs?aimlabsLayout():{sticks,shapes};
  return {sticks:layout.sticks,markup:`<defs>
    <clipPath id="aimlabs-outline"><path d="M189 133L213 106Q223 80 266 60Q318 11 409 44Q511 46 524 76Q528 65 541 65H573Q590 65 590 84H946Q946 65 963 65H995Q1008 65 1012 76Q1025 46 1127 44Q1218 11 1270 60Q1313 80 1323 106L1347 133C1453 332 1521 647 1517 820Q1511 1006 1356 1006C1141 1006 1215 703 1022 703H514C321 703 395 1006 180 1006Q25 1006 19 820C15 647 83 332 189 133Z"/></clipPath>
    <image id="finish-aimlabs" href="g7-aimlabs.png" width="1536" height="1024" clip-path="url(#aimlabs-outline)"/>
    <g id="aimlabs-caps">
      <svg width="180" height="180" viewBox="305 204 174 174" overflow="hidden"><use href="#finish-aimlabs"/></svg>
      <svg x="180" width="180" height="180" viewBox="859 421 162 162" overflow="hidden"><use href="#finish-aimlabs"/></svg>
    </g>
    <clipPath id="g7-outline"><path d="M200 169Q208 136 239 102L288 34Q310 6 358 6Q408 6 430 35L479 96H683Q699 78 722 78H814Q837 78 853 96H1057L1106 35Q1128 6 1178 6Q1226 6 1248 34L1297 102Q1328 136 1336 169C1440 373 1510 648 1506 816Q1502 1016 1358 1016C1140 1016 1210 741 1035 741H501C326 741 396 1016 178 1016Q34 1016 30 816C26 648 96 373 200 169Z"/></clipPath>
    <clipPath id="g7-top"><rect width="1536" height="172"/></clipPath>
    <clipPath id="g7-front"><rect y="170" width="1536" height="854"/></clipPath>
    ${finish('black')}${finish('white')}
  </defs><use id="g7-photo" href="#finish-black"/>${gameSirKeys('g7',layout.shapes)}`};
}
function makeBody(model,aimlabs){
  if(model==='g7') return makeG7(aimlabs);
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
  return {sticks:layout.sticks,markup:`<defs>${masks}</defs><image id="body-photo" href="${model}.png?v=2" width="1536" height="1024"/>${highlights}`};
}
