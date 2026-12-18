import { AI, M } from './engine.js';

const $ = id => document.getElementById(id);
const winds = '東南西北';
const names = ['あなた', '楓', '凛', '蒼'];
const patterns = ['', '5', '19', '159', '1379', '13579', '134679', '1234679', '12346789', '123456789'];
const number = value => value.toLocaleString('ja-JP');
const label = p => p[0] === 'z' ? ' 東南西北白發中'[p[1]] :
  (p[1] === '0' ? '赤5' : p[1]) + {m:'萬',p:'筒',s:'索'}[p[0]];

function tiles(code) {
  return [...code.matchAll(/([mpsz])([0-9+=-]+)/g)].flatMap(([, suit, digits]) =>
    [...digits].filter(d => /\d/.test(d)).map(d => suit + d));
}

function face(p, tag = 'span') {
  const [suit, digit] = p;
  const rank = Number(digit) || 5;
  const tile = document.createElement(tag);
  tile.className = 'tile ' + suit;
  tile.title = label(p);
  tile.setAttribute('aria-label', label(p));
  if (digit === '0' || p === 'z7') tile.classList.add('red');
  if (p === 'z6') tile.classList.add('green');
  if (suit === 'z') tile.textContent = label(p);
  else if (suit === 'm') tile.innerHTML = ' 一二三四五六七八九'[rank] + '<small>萬</small>';
  else {
    const dots = document.createElement('span');
    dots.className = 'pips';
    for (const position of patterns[rank]) {
      const dot = document.createElement('i');
      dot.style.gridArea = Math.ceil(position / 3) + ' / ' + ((position - 1) % 3 + 1);
      if (rank === 1) dot.style.transform = 'scale(2.5)';
      dots.append(dot);
    }
    tile.append(dots);
  }
  return tile;
}

function group(list) {
  const div = document.createElement('div');
  div.className = 'faces';
  div.append(...list.map(p => face(p)));
  return div;
}

function action(text, click) {
  const button = document.createElement('button');
  button.textContent = text;
  button.onclick = click;
  $('actions').append(button);
}

class Human extends AI {
  render() {
    const board = this.model;
    $('center').innerHTML = `<strong>${winds[board.zhuangfeng]}${board.jushu + 1}局</strong>
      残り ${this.shan.paishu}枚<br>${board.changbang}本場 ・ 供託${board.lizhibang}`;
    $('center').append(group(this.shan.baopai));
    $('seats').replaceChildren();
    board.player_id.forEach((id, seat) => {
      const area = document.createElement('section');
      area.className = 'seat';
      area.style.setProperty('--angle', -90 * ((seat - this._menfeng + 4) % 4) + 'deg');
      const hand = board.shoupai[seat];
      area.innerHTML = `<div class="name ${seat === board.lunban ? 'active' : ''}">
        <b>${winds[seat]}</b>${names[id]} ${number(board.defen[id])} ${hand.lizhi ? '立直' : ''}</div>
        <div class="river"></div><div class="melds"></div>`;
      const river = board.he[seat]._pai;
      river.forEach((p, index) => {
        const tile = face(p);
        if (p.includes('*')) tile.classList.add('riichi');
        if (/[+=-]/.test(p)) tile.classList.add('called');
        if (seat === board.lunban && index === river.length - 1) tile.classList.add('last');
        area.querySelector('.river').append(tile);
      });
      for (const meld of hand._fulou) area.querySelector('.melds').append(group(tiles(meld)));
      $('seats').append(area);
    });
    $('actions').replaceChildren();
    $('status').textContent = '対局中';
    this.drawHand([]);
  }

  drawHand(legal, declare = false) {
    const list = tiles(this.shoupai.toString().split(',')[0]);
    const hand = $('hand');
    hand.replaceChildren();
    list.forEach((p, i) => {
      const button = face(p, 'button');
      const drawn = i === list.length - 1 && this.shoupai._zimo?.length === 2;
      const discard = p + (drawn ? '_' : '');
      if (drawn) button.classList.add('drawn');
      button.disabled = !legal.includes(discard);
      if (button.disabled && legal.length) button.classList.add('illegal');
      button.onclick = () => {
        if (button.classList.contains('chosen')) {
          this.reply({dapai: discard + (declare ? '*' : '')});
          return;
        }
        hand.querySelector('.chosen')?.classList.remove('chosen');
        button.classList.add('chosen');
        const after = this.shoupai.clone().dapai(discard);
        const distance = M.Util.xiangting(after);
        const improving = M.Util.tingpai(after).map(label).join(' ');
        $('status').textContent = `${label(p)}を切る ・ ${distance ? distance + '向聴' : '聴牌'}　${distance ? '有効牌' : '待ち'} ${improving}`;
      };
      hand.append(button);
    });
  }

  reply(choice) {
    $('actions').replaceChildren();
    $('status').textContent = '対局中';
    for (const button of $('hand').children) button.disabled = true;
    this._callback(choice);
  }

  discard(canDraw, rinshan = false) {
    const hand = this.shoupai;
    const legal = this.get_dapai(hand);
    const ready = canDraw && this.allow_lizhi(hand);
    const choose = declare => {
      $('actions').replaceChildren();
      $('status').textContent = declare ? 'リーチする打牌を選択' : '牌を選び、もう一度押して打牌';
      this.drawHand(declare ? ready : legal, declare);
      if (declare) return action('取り消す', () => choose(false));
      if (!canDraw) return;
      if (this.select_hule(null, rinshan)) action('ツモ和了', () => this.reply({hule:'-'}));
      if (ready) action('リーチ', () => choose(true));
      for (const m of this.get_gang_mianzi(hand) || []) {
        action('カン ' + label(tiles(m)[0]), () => this.reply({gang:m}));
      }
      if (this.select_pingju()) action('九種九牌', () => this.reply({daopai:'-'}));
    };
    choose(false);
    if (hand.lizhi && !$('actions').children.length) this.reply({dapai:legal[0]});
  }

  action_qipai() {
    this.render();
    this._callback();
  }

  action_zimo(data, rinshan) {
    this.render();
    if (data.l === this._menfeng) this.discard(true, rinshan);
    else this._callback();
  }

  action_fulou(data) {
    this.render();
    if (data.l === this._menfeng && tiles(data.m).length === 3) this.discard(false);
    else this._callback();
  }

  action_gang(data) { this.respond(data, true); }
  action_dapai(data) { this.respond(data, false); }

  respond(data, kan) {
    this.render();
    if (data.l === this._menfeng) return this._callback();
    if (this.select_hule(data, kan)) action('ロン', () => this.reply({hule:'-'}));
    if (!kan) {
      const p = data.p.slice(0, 2) + ['','+','=','-'][(data.l - this._menfeng + 4) % 4];
      const options = [
        ['ポン', this.get_peng_mianzi(this.shoupai, p)],
        ['チー', this.get_chi_mianzi(this.shoupai, p)],
        ['カン', this.get_gang_mianzi(this.shoupai, p)]
      ];
      for (const [name, melds] of options) {
        for (const m of melds || []) {
          action(name + ' ' + tiles(m).map(label).join(''), () => this.reply({fulou:m}));
        }
      }
    }
    if (!$('actions').children.length) return this._callback();
    $('status').textContent = names[this.model.player_id[data.l]] + 'の' + label(data.p || tiles(data.m).at(-1));
    action('見送り', () => this.reply());
  }

  result(title, description, changes, hand) {
    const details = $('details');
    details.innerHTML = `<h2>${title}</h2><p>${description}</p>`;
    if (hand) details.append(group(tiles(hand)));
    changes.forEach((value, seat) => {
      const line = document.createElement('p');
      line.textContent = names[this.model.player_id[seat]] + '　' + (value > 0 ? '+' : '') + number(value);
      details.append(line);
    });
    $('next').textContent = '続ける';
    $('next').onclick = () => {
      $('result').close();
      this._callback();
    };
    $('result').showModal();
  }

  action_hule(data) {
    const name = names[this.model.player_id[data.l]];
    const yaku = data.hupai.map(y => y.name).join(' ・ ');
    const score = data.damanguan ? '役満' : `${data.fu || ''}${data.fu ? '符' : ''}${data.fanshu}翻`;
    this.result(name + (data.baojia == null ? 'のツモ' : 'のロン'),
      `${yaku}<br>${score}　${number(data.defen)}点`, data.fenpei, data.shoupai);
  }

  action_pingju(data) { this.result(data.name, '流局', data.fenpei); }

  action_jieju(data) {
    $('details').innerHTML = '<h2>最終順位</h2>' + [1,2,3,4].map(rank => {
      const id = data.rank.indexOf(rank);
      return `<p>${rank}位　${names[id]}　${number(data.defen[id])}点</p>`;
    }).join('');
    $('next').textContent = 'もう一度遊ぶ';
    $('next').onclick = () => location.reload();
    $('result').showModal();
    this._callback();
  }
}

const length = localStorage.getItem('rounds') || '1';
$('length').value = length;
$('speed').value = localStorage.getItem('speed') || '1';
$('mode').textContent = $('length').selectedOptions[0].text;
$('settings').onclick = () => $('options').showModal();
$('back').onclick = () => $('options').close();
$('start').onclick = () => {
  localStorage.setItem('rounds', $('length').value);
  localStorage.setItem('speed', $('speed').value);
  location.reload();
};
$('result').oncancel = event => event.preventDefault();
const game = new M.Game([new Human(), new AI(), new AI(), new AI()], null, M.rule({'場数': Number(length)}));
game.speed = Number($('speed').value);
game.kaiju(0);
