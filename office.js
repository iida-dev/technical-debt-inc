const ctx = document.querySelector('canvas').getContext('2d');
function box(x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.fillRect(x,y,w,h);
}

function plant(x,y) {
  box(x,y,10,10,'#d47756');
  box(x-1,y,12,3,'#ffbd86');
  box(x+4,y-16,2,16,'#346262');
  for (let i=0;i<4;i++) box(x+(i%2)*7-3,y-6-i*4,8,5,i%2?'#27977c':'#78cf86');
}

function desk(x,y,i) {
  const shirt = ['#675ada','#de775a','#3886be','#32947b','#c55480','#edb347'][i];
  const hair = ['#20294a','#883e36','#393351'][i%3];
  box(x,y+14,57,9,'#b48474');
  box(x,y,54,4,'#673e49');
  box(x+2,y,4,19,'#674d58');
  box(x+48,y,4,19,'#674d58');
  box(x-2,y-6,58,8,'#ffcf92');
  box(x+8,y-24,24,17,'#263757');
  box(x+10,y-22,20,13,'#46608b');
  for(let j=0;j<4;j++) box(x+12+j%2*3,y-20+j*3,9-j,1,j%2?'#7ae5ce':'#e4b4ff');
  box(x+18,y-7,4,3,'#263757');
  box(x+10,y-3,18,3,'#eee9de');
  box(x+1,y-11,5,6,'#f9f1de');
  box(x+32,y-13,15,18,shirt);
  box(x+29,y-8,6,7,shirt);
  box(x+26,y-5,5,4,'#f6b588');
  box(x+33,y-27,15,14,'#ffc697');
  box(x+32,y-29,17,5,hair);
  box(x+35,y-32,11,4,hair);
  box(x+40,y-25,10,10,hair);
  box(x+34,y-21,2,3,'#342f43');
  box(x+36,y,16,13,'#2c405c');
  box(x+38,y+1,12,8,'#536588');
  box(x+42,y+12,4,7,'#273350');
  box(x+36,y+18,16,3,'#273350');
}

export function office(count,month) {
  const evening = month%3===0;
  box(0,0,320,138,'#f1d9bd');
  box(0,0,320,52,evening?'#ef9e93':'#8fd7ff');
  box(0,25,320,30,evening?'#ffce92':'#bceafa');
  for(let i=0;i<24;i++) {
    const y = 12+(i*23)%30;
    box(i*14,y,13,52-y,i%2?'#809bc3':'#9bb9d9');
    for(let j=y+3;j<48;j+=6) box(i*14+3,j,6,3,evening?'#ffdf99':'#c7e3ed');
  }
  for(let x=0;x<=320;x+=40) box(x,0,4,52,'#465779');
  box(0,49,320,5,'#465779');
  box(0,54,320,84,'#efbf89');
  for(let y=55;y<138;y+=10) {
    box(0,y,320,1,'#d99f74');
    for(let x=y%30;x<320;x+=46) box(x,y,1,10,'#d99f74');
  }
  for(let x of [52,157,260]) {
    box(x,0,2,12,'#263757');
    box(x-6,10,14,4,'#384967');
    box(x-10,14,22,4,'#384967');
    box(x-5,18,12,2,'#fff7cb');
  }
  plant(10,48);
  plant(299,48);
  plant(10,116);
  plant(299,116);
  for(let i=0;i<count;i++) desk(37+(i%3)*94,65+Math.floor(i/3)*47,i);
}
