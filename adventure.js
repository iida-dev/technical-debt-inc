export const zones = ['風鈴の里','せせらぎ林','夕凪の浜'];
export const enemies = {
  jelly: {name:'しずくもち',hp:29,power:6,xp:8},
  mushroom: {name:'おばけ茸',hp:38,power:8,xp:10},
  hornet: {name:'みつばち将軍',hp:48,power:9,xp:12},
  crab: {name:'潮まねき',hp:56,power:10,xp:14},
  boss: {name:'日照り大王',hp:118,power:13,xp:30}
};

export const maps = [
  [
    'TTTTTTTTTTTTTTTTTTTTTTTTT',
    'TT.........TT..........TT',
    'T....H.....TT.....H....TT',
    'T..........T...........TT',
    'T....=...f........=.....T',
    'T....=............=.n...T',
    'T....=..g.....f...=.....T',
    'T....===================>',
    'T...........=......s....T',
    'T...f.......=..........TT',
    'T......n....=...f......TT',
    'TT..........=......c...TT',
    'TT..f.......=.........TTT',
    'TTTTT......===......TTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTT'
  ],
  [
    'TTTTTTTTTTT~~~TTTTTTTTTTT',
    'TT......TTT~~~T....c...TT',
    'T..c.....TT~~~T...f....TT',
    'T....f....T~~~T........TT',
    'T....=====a=======b==..TT',
    'TT...=.....~~~......=...T',
    'T....=..f..~~~..f...=...T',
    '<=====.....~~~......====>',
    'T....=.....~~~......=...T',
    'T....=.....~~~......=...T',
    'TT...===============d...T',
    'TT...f.....~~~.....f...TT',
    'TTT...n....~~~T.......TTT',
    'TTTT......T~~~TT.....TTTT',
    'TTTTTTTTTTT~~~TTTTTTTTTTT'
  ],
  [
    'TTTTTTTTTTTTTTT~~~~~~~~~~',
    'TT...........TTT~~~~~~~~~',
    'T....f........TTT~~~~~~~~',
    'T..c......f....TTT~~~~~~~',
    'TT...............TTT~~~~~',
    'T......f............~~~~~',
    'T...........f........~~~~',
    '<=======e=========B=w..~~',
    'T......................~~',
    'T....n.................~~',
    'TT...............f....~~~',
    'TTT....f.............~~~~',
    'TTTT...............~~~~~~',
    'TTTTT...........~~~~~~~~~',
    'TTTTTT~~~~~~~~~~~~~~~~~~~'
  ]
];

export function fresh() {
  return {zone:0,x:12,y:8,hp:42,mp:12,level:1,xp:0,items:3,done:[],won:false};
}
export const maxHp=s=>34+s.level*8;
export const maxMp=s=>10+s.level*2;
export const bells=s=>Number(s.done.includes('b'))+Number(s.done.includes('d'));
export const enemyAt={a:'jelly',b:'mushroom',d:'hornet',e:'crab',B:'boss'};
export const key=(s,x,y)=>s.zone+'-'+x+'-'+y;

export function tile(s,x,y) {
  const ch=maps[s.zone][y]?.[x] || 'T';
  if(enemyAt[ch] && s.done.includes(ch)) return '=';
  if(ch==='c' && s.done.includes(key(s,x,y))) return 'o';
  return ch;
}

export function ground(s,x,y) {
  if(s.zone===0 && y>=1 && y<=3 && (Math.abs(x-5)<=2 || Math.abs(x-18)<=2)) return false;
  return '.=fo'.includes(tile(s,x,y));
}

// タップ位置までの最短経路。人物や敵には隣のマスから話しかける。
export function pathTo(s,x,y) {
  const reach=ground(s,x,y)?0:1;
  const queue=[{x:s.x,y:s.y,path:[]}];
  const seen=new Set([s.x+s.y*25]);
  for(const pos of queue) {
    if(Math.abs(pos.x-x)+Math.abs(pos.y-y)<=reach) return pos.path;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx=pos.x+dx,ny=pos.y+dy;
      if(!ground(s,nx,ny) || seen.has(nx+ny*25)) continue;
      seen.add(nx+ny*25);
      queue.push({x:nx,y:ny,path:[...pos.path,[nx,ny]]});
    }
  }
  return null;
}

export function restore(s) {
  s.hp=maxHp(s);
  s.mp=maxMp(s);
}

export function startFight(id) {
  return {...enemies[enemyAt[id]],id,turn:1};
}
export function intent(f) {
  const heavy=f.turn%3===0;
  const rage=f.id==='B' && f.hp<=59;
  return {heavy,damage:f.power*(heavy?2:1)+(rage?3:0)};
}

export function heroMove(s,f,move) {
  let damage=0;
  if(move==='slash') damage=7+2*s.level;
  if(move==='wave') {
    if(s.mp<4) return null;
    s.mp-=4;
    damage=14+3*s.level;
  }
  if(move==='guard') s.mp=Math.min(maxMp(s),s.mp+5);
  if(move==='fruit') {
    if(s.items<1 || s.hp===maxHp(s)) return null;
    s.items--;
    s.hp=Math.min(maxHp(s),s.hp+30);
  }
  f.hp=Math.max(0,f.hp-damage);
  return damage;
}

export function enemyMove(s,f,guard) {
  const {damage,heavy}=intent(f);
  const loss=guard?0:damage;
  const counter=guard && heavy?10+s.level*2:0;
  s.hp=Math.max(0,s.hp-loss);
  f.hp=Math.max(0,f.hp-counter);
  f.turn++;
  return {loss,counter};
}

export function reward(s,f) {
  if(s.done.includes(f.id)) return;
  s.done.push(f.id);
  s.xp+=f.xp;
  if(s.xp>=10*s.level) {
    s.xp-=10*s.level;
    s.level++;
    restore(s);
  }
}
