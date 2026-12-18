// 左半分を反転して描く12×12のドット絵
const sprites = {
  fox:    '1...../12..../122.../123222/.22222/.24122/.21123/..3331/...333/..2222/.232.2',
  owl:    '1...../12...2/122222/.23333/231114/231414/233333/.22224/.21333/..2123/...44.',
  slime:  '....../....3./....23/...232/..2222/.23222/.22412/222112/222222/.11111',
  wolf:   '.1..../.21.../.221.2/122222/.23222/..1142/.22223/..2133/.22113/..2211/...2.1',
  turtle: '....../....11/...122/..1223/.12222/122233/122314/111333/.22.33/.11...',
  mage:   '.....4/....22/...232/..2222/122222/.13333/.13143/..1333/...242/.23222/122332',
  tree:   '...222/.22332/223222/.22232/222222/..2111/12.144/.22111/..1112/...112/..1221/.11..1',
  dragon: '1....1/21..12/221.22/232122/222233/.21144/.21222/.12313/..1233/.22212/12.112',
  golem:  '....11/...122/..1233/.11111/123144/122222/122113/121224/111222/..1222/..111.',
  meteor: '....3./...32./..3222/..3223/.32233/.22234/..2334/..1233/...122/....11',
  rain:   '...3../..323./.32223/222222/...1../.4...4/.2...2/...4../...2../.4...4',
  moon:   '.....4/...444/.4.433/..4333/.43333/..4333/.4.433/...444/.....4'
};
const hues = [12,218,148,38,187,157,271,128,245,4,202,43,18,216,52];
export function artwork(card) {
  const canvas = document.createElement('canvas');
  canvas.width = 44;
  canvas.height = 28;
  const ctx = canvas.getContext('2d');
  const hue = hues[card.id];
  const color = light => `hsl(${hue} 75% ${light}%)`;
  const sky = ctx.createLinearGradient(0,0,0,28);
  sky.addColorStop(0,color(15));
  sky.addColorStop(1,color(62));
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,44,28);
  ctx.fillStyle = color(83);
  for(let i=0;i<20;i++) ctx.fillRect((i*13+card.id)%44,(i*i+card.id)%23,1,1);
  ctx.fillStyle = color(22);
  for(let i=0;i<44;i++) ctx.fillRect(i,19+Math.floor(4*Math.sin(i*.41)),1,15);
  const palette = ['', '#17142d',color(53),color(84),'#ffed99'];
  const rows = sprites[card.art].split('/');
  for (const outline of [true,false]) {
    rows.forEach((row,y)=>[...row].forEach((pixel,x)=>{
      if (pixel==='.') return;
      ctx.fillStyle = outline ? '#101024' : palette[pixel];
      for(const col of [x,11-x]) {
        const left = 10+col*2;
        if (outline) ctx.fillRect(left-1,2+y*2,4,4);
        else ctx.fillRect(left,3+y*2,2,2);
      }
    }));
  }
  return canvas;
}
