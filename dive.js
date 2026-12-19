// 数値は通常時と改造後。色を切り替えるたびに共鳴が進む。
const equipment = [
  ['魚雷', '赤', 1, 'torpedo', {hit:[7,11]}],
  ['防護膜', '青', 1, 'shield', {guard:[6,10]}],
  ['索敵波', '青', 1, 'radar', {mark:[3,5],draw:[1,2]}],
  ['電磁砲', '赤', 2, 'bolt', {hit:[15,21]}],
  ['散弾魚雷', '赤', 1, 'burst', {hit:[3,4],times:3}],
  ['緊急潜航', '青', 0, 'dive', {guard:[4,7]}],
  ['迎撃機雷', '青', 1, 'mine', {guard:[5,8],counter:[7,11]}],
  ['再充電', '青', 0, 'battery', {energy:[1,1],draw:[1,2],once:true}],
  ['音響弾', '赤', 1, 'radar', {hit:[6,9],draw:[1,2]}],
  ['重装甲', '青', 2, 'shield', {guard:[16,23]}],
  ['貫通槍', '赤', 0, 'spear', {hit:[4,7]}],
  ['収束砲', '赤', 2, 'beam', {hit:[12,18],scale:'guard'}],
  ['深海修理', '青', 1, 'repair', {heal:[6,10],once:true}],
  ['共鳴弾', '赤', 1, 'echo', {hit:[5,9],charge:[1,2]}],
  ['標的照射', '赤', 1, 'laser', {mark:[4,6],hit:[4,6]}],
  ['逆流機関', '青', 1, 'echo', {guard:[6,9],charge:[1,2]}],
  ['過給装置', '赤', 1, 'battery', {power:[3,5],once:true}],
  ['閃光弾', '青', 1, 'burst', {reduce:[6,10],draw:[1,1]}],
  ['双発砲', '赤', 2, 'torpedo', {hit:[10,14],times:2}],
  ['潜航推進', '青', 1, 'dive', {guard:[4,7],next:[1,2]}],
  ['深圧弾', '赤', 1, 'mine', {hit:[6,10],scale:'spent'}],
  ['緊急隔壁', '青', 2, 'shield', {guard:[11,14],counter:[12,17]}]
];

export const cards = equipment.flatMap(([title,color,cost,icon,values],index)=>
  [0,1].map(upgrade=>{
    const card = {id:index*2+upgrade,title:title+(upgrade?'＋':''),color,cost,icon};
    for (const [key,val] of Object.entries(values)) card[key] = Array.isArray(val)?val[upgrade]:val;
    return card;
  })
);

export function describe(c) {
  const lines = [];
  if (c.mark) lines.push('命中ごとに＋'+c.mark+'（今ターン）');
  if (c.hit) lines.push('攻撃 '+c.hit+(c.times?' × '+c.times:''));
  if (c.scale==='guard') lines.push('現在の防壁分を加算');
  if (c.scale==='spent') lines.push('捨て札1枚につき＋2');
  if (c.guard) lines.push('防壁 ＋'+c.guard);
  if (c.reduce) lines.push('敵の攻撃 −'+c.reduce);
  if (c.counter) lines.push('敵の攻撃時に反撃 '+c.counter);
  if (c.energy) lines.push('電力 ＋'+c.energy);
  if (c.next) lines.push('次ターン電力 ＋'+c.next);
  if (c.heal) lines.push('船体 ＋'+c.heal);
  if (c.power) lines.push('戦闘中、攻撃力 ＋'+c.power);
  if (c.charge) lines.push('共鳴 ＋'+c.charge);
  if (c.draw) lines.push(c.draw+'枚引く');
  if (c.once) lines.push('戦闘中1回');
  return lines;
}

export const modules = [
  ['増幅ソナー','共鳴時のダメージ＋6'],
  ['整備ドローン','戦闘勝利時に船体を6修理'],
  ['蓄電コイル','戦闘の最初のターンに電力＋1'],
  ['耐圧ガラス','毎ターン開始時に防壁＋2'],
  ['複合弾頭','攻撃カードの命中ごとにダメージ＋1'],
  ['拡張船殻','船体上限＋16、船体を16修理'],
  ['予備センサー','毎ターン1枚多く引く'],
  ['偏光レンズ','共鳴で得る防壁＋5'],
  ['残響器','共鳴が2つたまった状態で戦闘開始'],
  ['水圧発電機','3ターンごとに電力＋1'],
  ['棘の装甲','毎ターン反撃＋3'],
  ['救難ポッド','船体が半分以下で戦闘開始時、船体を10修理']
];

const enemies = [
  // 体力と行動パターン（攻撃、防壁）
  ['灯火クラゲ','jelly',36,[[6,0],[9,0],[0,5],[12,0]]],
  ['針歯アンコウ','fish',40,[[9,0],[5,4],[13,0]]],
  ['甲殻ヤドカリ','crab',43,[[4,7],[10,0],[7,4]]],
  ['電磁イカ','squid',44,[[7,3],[7,0],[14,0]]],
  ['海門の大鋏','crab',87,[[9,5],[13,0],[0,10],[20,0]]],
  ['深淵の誘灯','fish',140,[[14,4],[19,0],[8,10],[25,0]]],
  ['海底の主・ネレウス','squid',201,[[18,6],[21,0],[13,10],[30,0]]]
];
export const routes = [
  ['戦闘'],['戦闘','沈没船'],['整備','強敵','交易'],['海域主'],
  ['強敵','戦闘'],['交易','沈没船','戦闘'],['強敵','整備'],['海域主'],
  ['戦闘','強敵'],['沈没船','戦闘','交易'],['整備','交易'],['海域主']
];
export const regions = ['陽光の棚海','群青の断崖','無明の海溝'];
export const region = s=>Math.floor((s.depth-1)/4);
const pick = list=>list[Math.floor(Math.random()*list.length)];
function shuffled(list) {
  const copy = list.slice();
  for(let i=copy.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}
const rewards = ()=>shuffled(cards.filter(c=>c.id>=8 && c.id%2===0)).slice(0,3).map(c=>c.id);
const available = s=>modules.map((_,i)=>i).filter(i=>!s.mods.includes(i));
const repair = (s,n)=>{ s.hp = Math.min(s.max,s.hp+n); };

export function create() {
  const s = {hp:64,max:64,depth:1,deck:[0,0,0,0,2,2,2,2,4,6],mods:[],gold:35,
    wins:0,pulses:0,path:['戦闘'],message:''};
  fight(s,'戦闘');
  return s;
}

function fight(s,kind) {
  s.phase = 'battle';
  const area = region(s);
  const boss = kind==='海域主';
  const elite = kind==='強敵';
  const id = boss ? 4+area : s.depth===1 ? 0 : pick([0,1,2,3]);
  const [name,art,base] = enemies[id];
  const hp = base+(boss?0:area*24)+(elite?22:0);
  s.b = {name:(elite?'変異・':'')+name,art,hp,max:hp,id,kind,guard:0,turn:0,
    draw:shuffled(s.deck),hand:[],discard:[],charge:0,last:null,power:Number(s.mods.includes(4)),
    next:Number(s.mods.includes(2)),extra:boss?0:area*4+(elite?4:0)};
  if (s.mods.includes(8)) s.b.charge=2;
  if (s.mods.includes(11) && s.hp<=s.max/2) repair(s,10);
  begin(s);
  s.message = '赤と青を交互に使って共鳴を起こそう。';
}

function draw(b,n) {
  while(n-->0) {
    if (!b.draw.length) {
      b.draw = shuffled(b.discard);
      b.discard = [];
    }
    if (!b.draw.length) return;
    b.hand.push(b.draw.pop());
  }
}

function begin(s) {
  const b = s.b;
  b.turn++;
  b.energy = 3+b.next+(b.turn%3===0 && s.mods.includes(9)?1:0);
  b.next = b.mark = 0;
  b.counter = s.mods.includes(10)?3:0;
  b.block = s.mods.includes(3)?2:0;
  const plan = enemies[b.id][3];
  const [attack,armor] = plan[(b.turn-1)%plan.length];
  b.attack = attack ? attack+b.extra+Math.floor((b.turn-1)/plan.length)*3 : 0;
  b.armor = armor;
  draw(b,s.mods.includes(6)?6:5);
}

export function endTurn(s) {
  if (s.phase!=='battle') return;
  const b = s.b;
  const loss = Math.max(0,b.attack-b.block);
  s.hp = Math.max(0,s.hp-loss);
  if (!s.hp) {
    s.phase='lost';
    s.message=b.name+'の攻撃で船体が大破した。';
    return;
  }
  const counter = b.attack ? b.counter : 0;
  b.hp -= counter;
  if (b.hp<=0) return victory(s);
  b.guard = b.armor;
  b.discard.push(...b.hand);
  b.hand = [];
  begin(s);
  s.message='船体ダメージ '+loss+(counter?'　反撃 '+counter:'')+'　手札と電力を補充';
}

function damage(b,n) {
  const absorbed = Math.min(b.guard,n);
  b.guard-=absorbed;
  b.hp-=n-absorbed;
}

export function play(s,index) {
  if (s.phase!=='battle') return;
  const b = s.b;
  const c = cards[b.hand[index]];
  if (!c || c.cost>b.energy) return;
  const old = b.hp;
  b.energy-=c.cost;
  b.hand.splice(index,1);
  b.mark+=c.mark || 0;
  b.power+=c.power || 0;
  b.block+=c.guard || 0;
  b.counter+=c.counter || 0;
  b.next+=c.next || 0;
  b.energy+=c.energy || 0;
  b.attack=Math.max(0,b.attack-(c.reduce || 0));
  repair(s,c.heal || 0);
  if (c.hit) {
    let hit = c.hit+b.mark+b.power;
    if (c.scale==='guard') hit+=b.block;
    if (c.scale==='spent') hit+=b.discard.length*2;
    damage(b,hit*(c.times || 1));
  }
  draw(b,c.draw || 0);
  if (!c.once) b.discard.push(c.id);
  b.charge+=(b.last && c.color!==b.last ? 1 : 0)+(c.charge || 0);
  b.last=c.color;
  const pulse = b.charge>=3;
  if (pulse) {
    b.charge-=3;
    s.pulses++;
    damage(b,s.mods.includes(0)?14:8);
    b.block+=s.mods.includes(7)?10:5;
  }
  s.message=c.title+(pulse?'　共鳴発動！':'')+(old>b.hp?'　敵に'+(old-b.hp)+'ダメージ':'');
  if (b.hp<=0) victory(s);
}

function victory(s) {
  const kind=s.b.kind;
  s.b.hp=0;
  s.wins++;
  const gold=kind==='海域主'?60:kind==='強敵'?50:28;
  s.gold+=gold;
  if (s.mods.includes(1)) repair(s,6);
  if (kind==='海域主') repair(s,12);
  s.message=s.b.name+'を撃破　＋'+gold+' G';
  if (s.depth===routes.length) {
    s.phase='won';
    return;
  }
  s.phase='reward';
  s.offers=rewards();
  s.parts=kind==='戦闘'?[]:shuffled(available(s)).slice(0,2);
}

function equip(s,id) {
  s.mods.push(id);
  if (id===5) {
    s.max+=16;
    repair(s,16);
  }
}

function map(s) {
  s.phase='route';
  s.message='次の潜航先を選択';
}

export function choose(s,value) {
  if (s.phase==='reward') {
    if (value!==-1 && !s.offers.includes(value)) return;
    if (value!==-1) s.deck.push(value);
    if (s.parts.length) s.phase='part';
    else map(s);
  } else if (s.phase==='part' && s.parts.includes(value)) {
    equip(s,value);
    map(s);
  } else if (s.phase==='route' && routes[s.depth].includes(value)) {
    s.depth++;
    s.path.push(value);
    s.message='';
    if (value==='整備') s.phase='camp';
    else if (value==='交易') {
      s.phase='shop';
      s.offers=rewards();
      s.parts=shuffled(available(s)).slice(0,2);
      s.removed=false;
    } else if (value==='沈没船') {
      s.phase='wreck';
      s.parts=shuffled(available(s)).slice(0,1);
    } else fight(s,value);
  } else if (s.phase==='camp') {
    if (value==='repair') repair(s,24);
    else if (s.deck[value]%2===0) s.deck[value]++;
    else return;
    map(s);
  } else if (s.phase==='wreck') {
    if (value==='gold') s.gold+=44;
    else if (value==='part' && s.hp>9 && s.parts.length) {
      s.hp-=9;
      equip(s,s.parts[0]);
    } else return;
    map(s);
  } else if (s.phase==='shop' && value==='leave') map(s);
}

export function buy(s,type,id) {
  if (s.phase!=='shop') return;
  if (type==='remove' && !s.removed && s.gold>=35 && s.deck.length>5 && cards[s.deck[id]]) {
    s.gold-=35;
    s.deck.splice(id,1);
    s.removed=true;
  } else if (type==='card' && s.offers.includes(id) && s.gold>=28) {
    s.gold-=28;
    s.deck.push(id);
    s.offers.splice(s.offers.indexOf(id),1);
  } else if (type==='part' && s.parts.includes(id) && s.gold>=65) {
    s.gold-=65;
    equip(s,id);
    s.parts.splice(s.parts.indexOf(id),1);
  }
}
