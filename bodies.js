// Geometry uses the same coordinate system as the original photographic shell.
function makeBody(model){
  const xbox = model === 'xbox';
  const edge = model === 'edge';
  const sticks = xbox ? [[332,336],[974,570]] : [[535,566],[1001,566]];
  const cross = xbox ? [565,566] : [314,347];
  const face = xbox ? [1218,345] : [1222,347];
  const path = xbox
    ? 'M371 111Q458 93 554 132Q768 174 982 132Q1098 86 1194 116Q1356 158 1422 402Q1507 666 1494 833Q1484 968 1380 969Q1301 963 1191 807L1097 696Q771 735 439 696L330 831Q219 985 136 967Q30 947 43 798Q66 535 156 308Q223 143 371 111Z'
    : 'M342 109Q478 64 609 107Q768 139 927 107Q1060 64 1194 109Q1331 163 1390 311Q1496 569 1511 858Q1518 1003 1432 990Q1359 978 1245 812L1133 676Q1082 701 1001 698H535Q454 701 403 676L291 812Q177 978 104 990Q18 1003 25 858Q40 569 146 311Q205 163 342 109Z';
  const circle = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const rect = (x,y,w,h,r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  const key = (i,shape,label='',x=0,y=0,ink='#edf0f3',finish='url(#pv-key)') =>
    `<g><g fill="${finish}" stroke="#11141a" stroke-width="6">${shape}</g>
    <g data-button="${i}" opacity="0"><g class="cap" fill="#9ce6c9" stroke="#dcfff3" stroke-width="6">${shape}</g></g>
    <text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" fill="${ink}" font-family="Arial,sans-serif" font-size="46" font-weight="bold">${label}</text></g>`;
  const dpad = [0,180,-90,90].map((angle,i)=>key(12+i,
    `<path transform="translate(${cross}) rotate(${angle})" d="M-32 -88Q-32 -98 -20 -98H20Q32 -98 32 -88V-37L0 -9L-32 -37Z"/>`)).join('');
  const faces = [[0,86],[86,0],[-86,0],[0,-86]].map(([dx,dy],i)=>{
    const x=face[0]+dx,y=face[1]+dy;
    return key(i,circle(x,y,39),(xbox?['A','B','X','Y']:['×','○','□','△'])[i],x,y,
      xbox?['#8eda74','#ff948c','#80caff','#ffd45c'][i]:'#f4f4f6');
  }).join('');
  const shoulders = [0,1].map(side=>{
    const x=side?1103:245;
    return key(6+side,rect(x+15,63,156,58,27))+key(4+side,rect(x,106,187,49,22));
  }).join('');
  const touch = '<path d="M523 160Q768 123 1013 160Q1038 164 1026 192L966 328Q953 347 930 347H606Q583 347 570 328L510 192Q498 164 523 160Z"/>';
  const center = xbox
    ? key(8,circle(674,375,29),'▣',674,374)+key(9,circle(862,375,29),'≡',862,373)
      +key(16,circle(768,243,48),'X',768,241)+key(17,rect(735,435,66,34,17),'↑',768,448)
    : `<path d="M493 167L552 331Q568 363 601 364H935Q968 363 984 331L1043 167" fill="none" stroke="#679bff" stroke-width="13"/>`
      +key(17,touch,'',0,0,'',edge?'url(#pv-key)':'url(#pv-white)')
      +key(8,rect(465,208,27,64,13))+key(9,rect(1044,208,27,64,13))
      +key(16,circle(768,526,30),'⌂',768,525)
      +'<rect x="738" y="607" width="60" height="10" rx="5" fill="#979ba2"/>';
  const grips = xbox?'':`<path d="M102 939Q216 657 389 505Q453 455 527 457H1009Q1083 455 1147 505Q1320 657 1434 939Q1315 826 1133 661Q1060 706 1001 698H535Q476 706 403 661Q221 826 102 939Z" fill="url(#pv-key)"/>`;
  const thumbsticks = sticks.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="111" fill="#15171c" stroke="#51545a" stroke-width="6"/>`
    +key(i+10,circle(x,y,93))+(edge?rect(x-34,y+109,68,31,13).replace('<rect','<rect fill="#494c54" stroke="#191b21" stroke-width="4"'):'')).join('');
  const gradients = `<defs><linearGradient id="pv-white" x2=".28" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fafafa"/><stop offset=".52" stop-color="#d9dce2"/><stop offset="1" stop-color="#9298a4"/></linearGradient><linearGradient id="pv-key" x2=".3" y2="1"><stop stop-color="#454a53"/><stop offset=".48" stop-color="#2a2d34"/><stop offset="1" stop-color="#181a20"/></linearGradient></defs>`;
  return {sticks, markup:gradients+shoulders+`<path d="${path}" fill="url(#pv-${xbox?'key':'white'})" stroke="#171a21" stroke-width="8"/>`+grips+center+dpad+faces+thumbsticks};
}
