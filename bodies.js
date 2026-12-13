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
  const shapes=[disc(1274,527,50),disc(1383,429,50),disc(1170,427,50),disc(1279,327,50)];
  const bumper='M115 216Q122 154 188 130Q273 103 405 97Q420 96 427 102L458 128L413 180Q206 185 121 225Z';
  const trigger='M175 134L228 34Q234 23 248 22L298 16Q320 15 327 34L351 100Q233 110 175 134Z';
  for(const path of [bumper,trigger]){
    shapes.push(`<path d="${path}"/>`,`<path transform="translate(1536) scale(-1 1)" d="${path}"/>`);
  }
  shapes.push(disc(677,400,27),disc(857,400,27),disc(509,630,97),disc(1024,630,97));
  for(const angle of [0,180,-90,90]){
    shapes.push(`<path transform="translate(256 425) rotate(${angle})" d="M-39 -44V-107Q-39 -121 -22 -121H22Q39 -121 39 -107V-44L0 -8Z"/>`);
  }
  shapes.push(disc(767,587,60));
  const masks=shapes.map((shape,i)=>`<clipPath id="tarantula-key-${i}">${shape}</clipPath>`).join('');
  // Foreshorten only the top plane, anchored just below the bumpers.
  const shoulderTransform='translate(0 46) scale(1 .8)';
  const keys=shapes.map((shape,i)=>`<g data-button="${i}" opacity="0" transform="${i>=4 && i<=7 ? shoulderTransform : ''}" clip-path="url(#tarantula-key-${i})"><g class="cap" fill="var(--press-color)" fill-opacity=".72">${shape}</g></g>`).join('');
  const finish=id=>`
    <image id="raw-${id}" href="tarantula-${id}.png?v=6" width="1536" height="1024" clip-path="url(#tarantula-outline)"/>
    <g id="finish-${id}">
      <use href="#raw-${id}" transform="${shoulderTransform}" clip-path="url(#tarantula-top)"/>
      <use href="#raw-${id}" clip-path="url(#tarantula-front)"/>
    </g>`;
  return {
    sticks:[[509,630,115],[1024,630,115]],
    markup:`<defs>${masks}
      <clipPath id="tarantula-outline"><path d="M0 530L69 170L145 123L220 0H1316L1391 123L1467 170L1536 530V1024H1356C1192 1010 1199 791 1131 748Q1031 805 929 750Q910 739 875 739H661Q626 739 607 750Q505 805 405 748C337 791 344 1010 180 1024H0Z" fill-rule="evenodd"/></clipPath>
      <clipPath id="tarantula-top"><rect width="1536" height="232"/></clipPath>
      <clipPath id="tarantula-front"><rect y="230" width="1536" height="794"/></clipPath>
      ${finish('orange')}${finish('menard')}
    </defs><use id="tarantula-photo" href="#finish-orange"/>${keys}`
  };
}
function makeBody(model){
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
