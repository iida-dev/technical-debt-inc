// 20 × 14 のグリッドに装備ごとのピクトグラムを描く。
export function icon(c) {
  const canvas=document.createElement('canvas');
  canvas.width=40;
  canvas.height=22;
  const ctx=canvas.getContext('2d');
  const red=c.color==='赤';
  const bright=red?'#ffb064':'#52f2e2';
  const shadow=red?'#a7354c':'#1670a3';
  const white='#fff9db';
  const gradient=ctx.createRadialGradient(20,10,1,20,10,22);
  gradient.addColorStop(0,shadow);
  gradient.addColorStop(1,red?'#321929':'#0c2643');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,40,22);
  function box(x,y,w,h,color=white) {
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function ring(r,color) {
    for(let i=0;i<48;i++) box(20+r*Math.cos(i*Math.PI/24),10+r*Math.sin(i*Math.PI/24),1,1,color);
  }
  for(let i=0;i<16;i++) box((i*17)%40,(i*i+3)%22,1,1,shadow);
  switch(c.icon) {
    case 'shield':
      for(let i=0;i<15;i++){
        const w=7-Math.max(0,i-8);
        box(20-w,4+i,2*w+1,1,bright);
        box(20-w,4+i,w,1,white);
        if(w>1) box(22-w,4+i,w-1,1,shadow);
      }
      break;
    case 'radar': case 'laser': case 'echo':
      ring(8,bright);
      ring(5,white);
      box(19,9,3,3,white);
      if(c.icon==='laser') {
        box(6,10,28,1,bright);
        box(20,0,1,22,bright);
      } else if(c.icon==='radar') {
        for(let i=0;i<8;i++) box(20+i,10-i,2,2,white);
      } else {
        for(let i=0;i<7;i++) box(11+i*3,7+i%3,2,8-(i%3)*2,bright);
      }
      break;
    case 'battery': case 'bolt':
      if (c.icon==='battery') {
        box(12,4,16,14,bright);
        box(13,5,14,12,shadow);
        box(17,2,6,2,white);
      }
      for(let i=0;i<16;i++) box(20-i*.6+(i>=8?6:0),3+i,5,1,i<8?white:bright);
      break;
    case 'mine': case 'burst':
      for(let i=0;i<8;i++) {
        for(let j=0;j<10;j++) box(19+j*Math.cos(i*Math.PI/4),10+j*Math.sin(i*Math.PI/4),2,2,bright);
      }
      box(15,6,10,10,shadow);
      ring(6,white);
      box(17,7,3,3);
      break;
    case 'dive':
      for(let i=-7;i<=7;i++) {
        box(19+i,10-Math.abs(i)*.8,2,3);
        box(19+i,16-Math.abs(i)*.8,2,3,bright);
      }
      break;
    case 'repair':
      box(12,8,16,6,bright);
      box(17,3,6,16,bright);
      box(13,9,14,3);
      box(18,4,3,14);
      break;
    case 'beam':
      for(let i=0;i<32;i++) box(4+i,17-i*.48,1,3);
      ring(7,bright);
      break;
    default:
      for(let i=0;i<21;i++) {
        const h=i<4?4:Math.min(c.icon==='spear'?1:3,20-i);
        box(9+i,16-i*.5-h,1,2*h+1,bright);
        box(9+i,16-i*.5-h,1,Math.max(1,h),white);
      }
      box(4,17,5,2,bright);
  }
  return canvas;
}
