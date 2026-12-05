// Coordinates are measured in each 1536 by 1024 cutout, in standard Gamepad API order.
const photoControls = {
  xbox: {
    sticks: [[373,286,99],[968,530,99]],
    faces: [[1166,395],[1267,293],[1066,290],[1166,195]],
    dpad: [570,540], shoulders: [242,46,298,58],
    center: [[657,291,35,35],[879,291,35,35],[768,149,58,58],[768,376,45,24]]
  },
  dualsense: {
    sticks: [[525,520,103],[1013,520,103]],
    faces: [[1267,412],[1382,299],[1152,299],[1267,182]],
    dpad: [274,299], shoulders: [156,14,237,65],
    center: [[398,128,19,33],[1139,128,19,33],[768,508,51,39]],
    touch: 'M456 38Q766 8 1080 38Q1092 48 1080 93L1031 290Q1017 350 957 352H579Q518 352 504 299L455 97Q444 51 456 38Z'
  },
  edge: {
    sticks: [[522,526,104],[1013,526,104]],
    faces: [[1262,416],[1373,303],[1153,303],[1262,192]],
    dpad: [278,302], shoulders: [181,18,221,64],
    center: [[395,134,19,33],[1140,134,19,33],[768,504,47,37]],
    touch: 'M458 54Q768 18 1078 54L1036 285Q1026 346 962 348H574Q512 348 501 289Z'
  }
};
function makeBody(model){
  const layout=photoControls[model];
  const xbox=model==='xbox';
  const ellipse=([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
  const shapes=layout.faces.map(([x,y])=>ellipse([x,y,xbox?46:49,xbox?46:49]));
  const [x,y,w,h]=layout.shoulders;
  // Two visible tiers follow the slope of each photographed shoulder.
  const shoulderFaces=[];
  const tiers=[
    'M0 66Q6 35 33 23Q115 -8 220 -3Q236 -1 237 17L235 39Q121 41 13 83Q1 87 0 66Z',
    'M19 30L23 3Q27 -25 52 -43Q116 -76 196 -65Q219 -62 223 -39L229 -10Q130 -15 32 30Q19 37 19 30Z'
  ];
  for(const [tier,path] of tiers.entries()){
    for(let side=0;side<2;side++){
      const label=(xbox?[['LB','RB'],['LT','RT']]:[['L1','R1'],['L2','R2']])[tier][side];
      const position=`translate(${side?1536-x:x} ${y-13}) scale(${(side?-1:1)*w/237} ${h/65})`;
      const shape=`<path transform="${position}" d="${path}"/>`;
      shapes.push(shape);
      const labelX=x+w*.54;
      shoulderFaces.push(`<g fill="url(#shoulder-${tier})" stroke="#131419" stroke-width="4">${shape}</g>
        <text transform="translate(${side?1536-labelX:labelX} ${y-13+(tier?-37:25)*h/65}) rotate(${side?9:-9})" text-anchor="middle" dominant-baseline="central" fill="#d2d3d5" font-family="Arial,sans-serif" font-weight="bold" font-size="29">${label}</text>`);
    }
  }
  shapes.push(...layout.center.slice(0,2).map(ellipse));
  shapes.push(...layout.sticks.map(([sx,sy])=>ellipse([sx,sy,91,92])));
  const [dx,dy]=layout.dpad;
  for(const angle of [0,180,-90,90]){
    const outline=xbox?'M-33 -104Q0 -115 33 -104V-43H-33Z':'M-43 -115Q-43 -132 -24 -133H24Q43 -132 43 -114V-68Q43 -58 33 -49L8 -24Q0 -17 -8 -24L-33 -49Q-43 -58 -43 -68Z';
    shapes.push(`<path transform="translate(${dx} ${dy}) rotate(${angle})" d="${outline}"/>`);
  }
  shapes.push(ellipse(layout.center[2]),xbox?ellipse(layout.center[3]):`<path d="${layout.touch}"/>`);
  const highlights=shapes.map((shape,i)=>`<g data-button="${i}" opacity="0"><g class="cap" fill="#94f4d0" fill-opacity=".49" stroke="#cbffed" stroke-width="5">${shape}</g></g>`).join('');
  return {sticks:layout.sticks,markup:`<defs>
    <linearGradient id="shoulder-0" x2=".12" y2="1"><stop stop-color="#6c6d71"/><stop offset=".45" stop-color="#414247"/><stop offset="1" stop-color="#1b1c21"/></linearGradient>
    <linearGradient id="shoulder-1" x2=".18" y2="1"><stop stop-color="#737478"/><stop offset=".35" stop-color="#47484c"/><stop offset="1" stop-color="#232428"/></linearGradient></defs><image id="body-photo" href="${model}.png" width="1536" height="1024"/>${shoulderFaces.join('')}${highlights}`};
}
