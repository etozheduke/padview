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
// The face photographs share a 600-unit design grid. Only the shoulder assembly
// uses the elevated render, so its camera cannot distort the grips or cutout.
function makeTarantula(){
  const disc=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const bumper='M157 111Q159 92 179 82Q237 54 351 54Q448 49 486 65V100Q318 98 204 120Q152 130 157 111Z';
  const trigger='M199 74Q235 20 279 17Q357 4 402 51Q282 48 199 74Z';
  const left='translate(94 120) scale(.222 .27)';
  const right='translate(598 0) scale(-1 1) '+left;
  const mount='M155 114Q158 90 181 83Q190 66 209 54Q232 19 280 14Q355 2 405 50Q454 48 488 64V118L465 159H187L155 165Z';
  const register='translate(25 42) scale(.96) scale(3) translate(-43 -131)';
  const shapes=[disc(449,234,14),disc(479,205,14),disc(418,205,14),disc(449,179,14)];
  for(const path of [bumper,trigger]){
    for(const transform of [left,right]) shapes.push(`<path transform="${transform}" d="${path}"/>`);
  }
  shapes.push(disc(273,199,7),disc(325,199,7),disc(218,254,29),disc(373,254,29));
  for(const angle of [0,180,-90,90]){
    shapes.push(`<path transform="translate(149 204) rotate(${angle})" d="M-12 -8V-30Q-12 -35 -7 -35H9Q14 -35 14 -30V-8L1 3Z"/>`);
  }
  shapes.push(disc(298,251,16));
  const keys=shapes.map((shape,i)=>`<g data-button="${i}" opacity="0" clip-path="url(#tarantula-key-${i})"><g class="cap" fill="white" fill-opacity=".72">${shape}</g></g>`).join('');
  const finish=(id,face)=>`<g id="finish-${id}" transform="${register}"><use href="#tarantula-shoulder" transform="${left}"/><use href="#tarantula-right-shoulder" transform="${right}"/>${face}</g>`;
  return {
    sticks:[[529,403,97],[978,403,97]],
    markup:`<defs>
      ${shapes.map((shape,i)=>`<clipPath id="tarantula-key-${i}">${shape}</clipPath>`).join('')}
      <clipPath id="tarantula-top"><path d="${bumper}"/><path d="${trigger}"/></clipPath>
      <g id="tarantula-shoulder"><path d="${mount}" fill="#242427"/><image href="tarantula-orange.png?v=3" width="1536" height="1024" clip-path="url(#tarantula-top)"/></g>
      <g id="tarantula-right-shoulder"><path d="${mount}" fill="#242427"/><g clip-path="url(#tarantula-top)"><image href="tarantula-orange.png?v=3" width="1536" height="1024" transform="translate(1536) scale(-1 1)"/></g></g>
      <clipPath id="tarantula-cable"><path d="M0 0H280V143H320V0H600V600H0Z"/></clipPath>
      ${finish('orange','<image href="tarantula-orange-face.png" width="600" height="600"/>')}
      ${finish('menard','<g clip-path="url(#tarantula-cable)"><image href="tarantula-menard-face.png" x="-1.33" y="-44.33" width="600" height="600"/></g>')}
    </defs><use id="tarantula-photo" href="#finish-orange"/><g transform="${register}">${keys}</g>`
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
