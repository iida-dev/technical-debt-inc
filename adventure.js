export const zones = ['風鈴の里','せせらぎ林','夕凪の浜'];
export const enemies = [
  {id:'a',name:'しずくもち',x:0,z:7,hp:29,power:6,xp:8},
  {id:'b',name:'おばけ茸',x:-6,z:-4,hp:45,power:8,xp:10,bell:true},
  {id:'d',name:'みつばち将軍',x:6,z:-4,hp:54,power:9,xp:12,bell:true},
  {id:'e',name:'潮まねき',x:1,z:-14,hp:67,power:10,xp:14},
  {id:'B',name:'日照り大王',x:0,z:-23,hp:160,power:13,xp:30,boss:true}
];
export const villagers = [
  {x:-2.7,z:17,name:'おばあちゃん',heal:true,text:'冷たい麦茶でひと休み。HPとMPが全回復したよ！'},
  {x:4,z:15,name:'祭りの世話人',text:'橋を渡って左右の森へ。風鈴を2つ鳴らせば、浜辺の大王に挑めるよ。'},
  {x:-5,z:-12,name:'浜辺の釣り人',text:'赤い円から飛び出して攻撃をかわせ！ 大王は体力が半分を切ると本気になるぞ。'}
];
export const chests = [
  {id:'village',x:4,z:22},{id:'forest',x:-10,z:-7},{id:'beach',x:10,z:-17}
];
export const melon = {x:0,z:-28};
export const houses = [[-7,15],[8,13],[-8,23],[10,23]];
export const river = 4;
export const bridgeWidth = 2.2;

export function fresh() {
  return {x:0,z:21,hp:42,mp:12,level:1,xp:0,items:3,done:[],won:false};
}
export const maxHp=s=>34+s.level*8;
export const maxMp=s=>10+s.level*2;
export const bells=s=>enemies.filter(e=>e.bell && s.done.includes(e.id)).length;
export const zone=s=>s.z>river?0:s.z>-11?1:2;
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function restore(s) {
  s.hp=maxHp(s);
  s.mp=maxMp(s);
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

export function walkable(x,z,trees) {
  if(Math.abs(x)>14 || z>26 || z< -30) return false;
  if(Math.abs(z-river)<2.1 && Math.abs(x)>bridgeWidth-.36) return false;
  if(houses.some(([a,b])=>Math.abs(x-a)<2.95 && Math.abs(z-b)<2.55))return false;
  return !trees.some(([a,b])=>(x-a)**2+(z-b)**2<.64);
}
