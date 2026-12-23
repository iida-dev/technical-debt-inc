import { thisWeek } from './modifiers.mjs'
import { acts, debts, events } from './content.mjs'
import {
  start,
  cascade,
  effort,
  recap,
  work,
  next,
  held,
  chapter,
  estimate,
  weekly,
  due,
  encounter,
} from './guild.mjs'

const $ = (selector) => document.querySelector(selector)
const dialog = $('dialog')
const key = 'iida-story-1'
let s
try {
  s = JSON.parse(localStorage.getItem(key))
} catch {}
s ??= start()
// 旧版が進捗値を会話の印と誤認して保存した、台詞のないページだけを送る。
if (s.pages[0]?.who === '心' && s.pages[0].line == null && !s.ended) next(s)

if (!s.route[0].notices) {
  const fresh = start()
  s.route.forEach((r, i) => (r.notices = fresh.route[i].notices))
}
if (s.avoided == null) {
  s.partial = s.week >= 7
  s.avoided = 0
}

const icon = (id) => `<i style="background-position:${((id % 4) * 100) / 3}% ${id < 4 ? 0 : 100}%"></i>`
const delta = (n, label) =>
  n ? `<b class="${n > 0 ? 'good' : 'bad'}">${label}${n > 0 ? '+' : ''}${n}${label ? '' : '万'}</b>` : ''
const numbers = (p) => delta(p.hp, 'HP') + delta(p.cash, '')
const portrait = (row, col, cls = '') =>
  `<div class="actor ${cls}" style="background-position:${col * 25}% ${row * 50}%"></div>`
const extraPercent = (id, n) => Math.round(n * effort(s, id).base) + '%分'
const progress = (id) =>
  `${s.progress[id]}%${s.extra[id] ? ' ・ 追加作業' + extraPercent(id, s.extra[id]) : ''}`
const gain = (id) =>
  debts[id].name +
  ' ' +
  (!(id in s.progress) ? '獲得' : s.progress[id] ? '改善が0%に戻る' : '追加作業＋1回')
const button = (action, title, hint = '') =>
  `<button data-action="${action}">${title}${hint ? '<small>' + hint + '</small>' : ''}</button>`

function drawScene(p, open) {
  const who = p.who
  const other = who === '金田' ? 1 : who === '腐佐田' ? 2 : 0
  const mood = s.hp <= 24 ? 4 : 0
  $('#actors').classList.toggle('handoff', Boolean(other && p.change))
  $('#actors').innerHTML =
    portrait(0, other ? mood : p.face, other ? 'listener' : '') +
    (other ? portrait(other, p.face) : open ? portrait(1, 1, 'back') + portrait(2, 0, 'back') : '')
  const light = debts.reduce((sum, _, id) => sum + (s.progress[id] ?? 100), 0) / debts.length
  $('#day').style.setProperty('--dawn', light * 1.36 - 18 + '%')
  $('#caption').textContent = open
    ? '技術的負債株式会社'
    : p.title || (s.pages.length ? 'ひとふで開発室' : '今週の固定費 ' + weekly + '万')
  $('#scene').className = p.climax ? 'crisis' : p.change === '除去' ? 'clear' : ''
  const id = p.gain ?? p.id
  if (p.change)
    $('#actors').insertAdjacentHTML(
      'beforeend',
      `<div class="burst" data-change="${p.change}">${icon(id)}${p.change}</div>`,
    )
}

function render() {
  try {
    localStorage.setItem(key, JSON.stringify(s))
  } catch {}
  $('main').hidden = !!s.report
  $('#recap').hidden = !s.report
  if (s.report) return showRecap()
  const left = held(s)
  const open = s.week === 1 && !s.history.length && s.pages.length === acts[0].intro.length
  const eta = due(s) - s.week
  const current = s.pages[0]
  const e = encounter(s)
  const p = current || {
    who: '心',
    face: s.hp < 25 ? 4 : 0,
    line:
      (e?.gain != null ? '今週末、' + e.who + 'さんの変更で' + gain(e.gain) + '。' : '') +
      (eta === 0
        ? '本番前、最後の一手だ。'
        : s.hp < 35
          ? 'さすがに少し休みたい……。'
          : '僕の一週間、何に使おう？'),
  }
  $('#week').textContent = '第' + s.week + '週 / 21'
  $('#hp').innerHTML = 'HP ' + s.hp + '<em style="--hp:' + s.hp + '%"></em>'
  $('#cash').textContent = '残金 ' + s.cash + '万'
  $('#warning').innerHTML =
    `<span>ACT ${Math.ceil(s.week / 7)}　${chapter(s).title}</span>${chapter(s).goal}　${eta ? 'あと' + eta + '週' : '今週'} 〉`
  drawScene(p, open)
  const thought = p.who === '心'
  const status = p.change
    ? `<b class="${p.change === '除去' ? 'good' : 'bad'}">${debts[p.gain ?? p.id].name} ${p.change}</b>`
    : p.step
      ? debts[p.id].name + ' ' + progress(p.id)
      : ''
  const hits =
    p.detail || (p.hits?.length ? '発動　' + p.hits.map((id) => debts[id].name).join('・') : '')
  $('#story').innerHTML =
    `<div class="speaker">${thought ? '飯田　／　心の声' : p.who}${numbers(p)}${status}</div>
 <div class="${thought ? 'thought' : ''}">${p.line}</div>${hits ? '<small class="bad">' + hits + '</small>' : ''}`
  if (p.unlock)
    $('#story').insertAdjacentHTML('beforeend', '<small class="good">' + p.unlock + '</small>')
  if (!current) {
    $('#story').insertAdjacentHTML('beforeend', '<div class="memo">' + notices() + '</div>')
  }
  $('#story').scrollTop = 0
  $('#belt').innerHTML =
    left
      .map(
        (id) =>
          `<button data-action="info-${id}" aria-label="${debts[id].name} ${progress(id)}" class="${p.gain === id ? 'gain' : p.hits?.includes(id) ? 'hit' : ''}">${icon(id)}<em style="--hp:${s.progress[id]}%"></em></button>`,
      )
      .join('') || '技術的負債なし　・　今日も正常稼働'
  const footer = $('footer')
  footer.className = current ? 'reading' : ''
  if (!current) {
    footer.innerHTML = ['dev', 'rest', 'fix', 'buy'].map((action) => actionButton(action, left)).join('')
  } else if (s.ended && s.pages.length === 1) footer.innerHTML = button('recap', '僕の仕事を振り返る　›')
  else if (p.deal != null)
    footer.innerHTML = button('offer', '条件を見る', '前金＋24万') + button('next', '断る')
  else
    footer.innerHTML = button(
      'next',
      open
        ? '入社する　›'
        : s.pages.length === 1 && s.history.length < s.week
          ? '今週の行動へ　›'
          : '次へ　›',
    )
}

function show(title, body, layout = '') {
  dialog.className = layout
  $('article').innerHTML = '<h2>' + title + '</h2>' + body
  if (!dialog.open) dialog.showModal()
  $('article').scrollTop = 0
}
function info(id) {
  const d = debts[id]
  return (
    icon(id) +
    '<h3>' +
    d.name +
    '　' +
    progress(id) +
    '</h3>' +
    d.effect +
    '<p>改善策　' +
    d.work +
    '</p>' +
    '<p>今週の改善＋' +
    estimate(s, 'fix', id).step +
    '% ／ 投資' +
    -estimate(s, 'buy', id).cash +
    '万円（固定費込み）</p>' +
    synergy(id) +
    acts
      .flatMap((a, i) =>
        a.checks
          .filter((c) => c[0] === id)
          .map(() => '<p>第' + (i + 1) * 7 + '週 ・ ' + a.goal + 'に影響</p>'),
      )
      .join('')
  )
}
function forecast() {
  const chain = cascade(s)
  const changes = s.route
    .slice(s.week - 1, due(s))
    .map((r, i) => [s.week + i, events[r.event]])
    .filter(
      ([week, e]) =>
        e?.gain != null &&
        (week > s.week ||
          !s.history[s.week - 1] ||
          s.pages.some((p) => p.after === true && p.change == null)),
    )
  show(
    '第' + due(s) + '週　' + chapter(s).goal,
    'その週の行動後、残った負債が発動。2件以上で連鎖します。' +
      (chain ? '<p>今のままなら連鎖でさらに' + numbers(chain) + '</p>' : '') +
      chapter(s)
        .checks.map(([id, , , hp, cash]) =>
          id in s.progress
            ? button('info-' + id, icon(id) + debts[id].name, numbers({ hp, cash }))
            : '<p class="good">' + debts[id].name + ' ・ 回避済み</p>',
        )
        .join('') +
      changes
        .map(
          ([w, e]) =>
            '<p>第' +
            w +
            '週末　' +
            e.who +
            'さんの変更で「' +
            debts[e.gain].name +
            '」が発生・悪化します。</p>',
        )
        .join(''),
  )
}
function synergy(id) {
  const { canSave, faster } = effort(s, id)
  if (canSave) {
    const name = debts[debts[id].fasterWith].name
    return faster
      ? '<span class="good">' + name + '除去済み ・ 改善＋100%／投資−25%</span>'
      : name + 'を先に直すと改善＋100%／投資−25%'
  }
  const target = debts.findIndex((d) => d.fasterWith === id)
  return target in s.progress && effort(s, target).canSave
    ? '除去で' + debts[target].name + 'の進捗＋100%'
    : ''
}

function actionButton(action, ids) {
  const targeted = action === 'fix' || action === 'buy'
  if (targeted && !ids.length) return button(action, actionName[action], '負債なし')
  const quotes = targeted ? ids.map((id) => estimate(s, action, id)) : [estimate(s, action)]
  const range = (values) => {
    const lo = Math.min(...values),
      hi = Math.max(...values)
    return lo === hi ? lo : lo + '〜' + hi
  }
  const lines = Object.keys(quotes[0].metrics).map((key) => {
    const metrics = quotes.map((p) => p.metrics[key])
    const rates = metrics.map((m) => m.rate)
    const lo = Math.min(...rates),
      hi = Math.max(...rates)
    const rate = percentage(key, lo) + (lo === hi ? '' : '〜' + percentage(key, hi))
    const value = range(metrics.map((m) => m.value))
    const unit = { sales: '万', cost: '万', advance: '%' }[key] || ''
    return (
      '<span class="stat">' +
      (key === 'damage' ? 'HP−' : labels[key]) +
      value +
      unit +
      ' ' +
      rate +
      '</span>'
    )
  })
  if (action === 'buy') lines.push('<span class="stat">最大3週分</span>')
  if (action === 'rest')
    lines.push('<span class="stat">HP ' + s.hp + ' → ' + (s.hp + quotes[0].hp) + '</span>')
  return button(action, actionName[action], lines.join(''))
}
function targetButton(action, id) {
  const p = estimate(s, action, id)
  const key = action === 'fix' ? 'advance' : 'cost'
  const m = p.metrics[key]
  const value = action === 'fix' ? '進捗＋' + p.step + '%' : '費用' + m.value + '万'
  const target = debts.findIndex((d) => d.fasterWith === id)
  const unlock = target in s.progress && effort(s, target).canSave
  const next = p.done
    ? unlock
      ? '除去 → ' + debts[target].name + '短縮'
      : '負債除去'
    : p.extraAfter
      ? '追加作業 残り' + extraPercent(id, p.extraAfter)
      : '改善後 ' + p.progressAfter + '%'
  return button(
    action + '-' + id,
    icon(id) + debts[id].name,
    value + ' ' + percentage(key, m.rate) + '<span class="hint">' + next + '</span>',
  )
}
function showRecap() {
  const r = recap(s)
  const quote = (q) => q.damage + 'ダメージ ・ 売上' + q.sales + '万'
  const notes = r.left
    .map((id) => '<li>' + icon(id) + debts[id].name + '　' + progress(id) + '</li>')
    .join('')
  const last = s.hp && s.cash
  const words = r.avoided
    ? 'あなたが防いだ障害を、誰も知らない。それこそが、あなたの仕事の成果だった。'
    : last
      ? '僕が触れたコードの先で、今日も誰かが請求書を開いている。'
      : '僕は引き出しに一冊のノートを残した。次の誰かが、同じところで迷わないように。'
  const page = $('#recap')
  page.innerHTML = `
 <div class="souvenir">
 ${portrait(0, last ? 1 : 0)}
 <div><small>飯田の仕事ノート　／　${s.week}週間</small>
 <h1>${r.title}</h1>
 ${r.company}<br>HP ${s.hp}　残金 ${s.cash}万円</div>
 </div>
 <div class="journal">
 <blockquote>${words}</blockquote>
 <p>僕が納品したのは<strong>${r.deliveries}件</strong>。負債を<strong>${r.removed}件</strong>取り除き、新たに<strong>${r.acquired}件</strong>抱えた。</p>
 <p>未然に防いだ重大障害　<strong>${r.avoided}件</strong>${s.partial ? '<small>旧セーブのため更新後の回避分のみ</small>' : ''}</p>
 <h3>開発の変化 ・ 週間イベントなし</h3>
 <div>入社時　${quote(r.before)}</div>
 <strong>最終日　${quote(r.after)}</strong>
 <h3>残存負債と追加作業</h3>
 ${notes ? '<ul>' + notes + '</ul>' : '何も残っていない。僕の仕事は、ここまでだ。'}
 </div>
 <footer class="reading">${button('restart', 'もう一度、入社する')}</footer>`
  page.scrollTop = 0
}

const actionName = { dev: '開発', fix: '改善', buy: '投資', rest: '休憩' }
const labels = { damage: 'ダメージ', sales: '売上', advance: '進捗', cost: '費用', heal: '回復' }
function percentage(key, rate) {
  const good = ['damage', 'cost'].includes(key) ? rate < 0 : rate > 0
  return (
    '<span class="' +
    (rate ? (good ? 'good' : 'bad') : '') +
    '">' +
    (rate > 0 ? '＋' : '') +
    rate +
    '%</span>'
  )
}
function notices() {
  const list = thisWeek(s)
  return (
    list
      .map(
        ([name, action, key, rate]) =>
          '<div>' +
          name +
          '　' +
          actionName[action] +
          '・' +
          labels[key] +
          percentage(key, rate) +
          '</div>',
      )
      .join('') || '今週はいつもどおり。'
  )
}
function breakdown(p) {
  const metrics = Object.entries(p.metrics)
  const summary = metrics
    .map(
      ([key, m]) =>
        labels[key] +
        m.value +
        ({ sales: '万', cost: '万', advance: '%' }[key] || '') +
        '（' +
        percentage(key, m.rate) +
        '）',
    )
    .join(' ／ ')
  return (
    '<details class="math"><summary>' +
    summary +
    '<small>補正の内訳を見る</small></summary>' +
    metrics
      .map(
        ([key, m]) =>
          '<p><strong>' +
          labels[key] +
          '　基本 ' +
          m.base +
          '</strong></p>' +
          m.parts
            .map(
              (part) =>
                '<div>' + part.source + ' ・ ' + part.name + ' ' + percentage(key, part.rate) + '</div>',
            )
            .join('') +
          '<p>合計 ' +
          percentage(key, m.rate) +
          ' → ' +
          m.value +
          '</p>',
      )
      .join('') +
    '<small>基本値に合計率を適用して四捨五入。回復と改善は残り分まで。</small></details>'
  )
}
function crisisPreview(p, id) {
  if (s.week !== due(s)) return ''
  const after = { ...s, progress: { ...s.progress } }
  if (p.done) delete after.progress[id]
  const chain = cascade(after)
  const loss = { hp: chain?.hp ?? 0, cash: chain?.cash ?? 0 }
  for (const [key, , , hp, cash] of chapter(s).checks) {
    if (key in after.progress) {
      loss.hp += hp
      loss.cash += cash
    }
  }
  const fails = s.hp + p.hp + loss.hp <= 0 || s.cash + p.cash + loss.cash <= 0
  const label = chain ? '危機・連鎖込み' : cascade(s) ? '危機・連鎖回避' : '危機'
  return (
    '<small>' +
    label +
    '　' +
    (numbers(loss) || '<span class="good">被害なし</span>') +
    (fails ? ' <span class="bad">突破不可</span>' : '') +
    '</small>'
  )
}
function plan(action, id) {
  if (['fix', 'buy'].includes(action) && id == null) {
    show(
      actionName[action] + 'の対象を選ぶ',
      (action === 'fix'
        ? numbers(estimate(s, 'fix')) + '　今週の進捗を表示'
        : '基本工数で最大3週分 ・ 固定費は別') +
        '<div class="targets">' +
        (held(s)
          .map((i) => targetButton(action, i))
          .join('') || '<p>全部直した。今日は定時で帰ろう。</p>') +
        '</div>',
      'repair',
    )
    return
  }
  const p = estimate(s, action, id)
  const risky = p.hp + s.hp <= 0 || p.cash + s.cash <= 0
  const blocked = action === 'buy' && risky
  let change = ''
  if (p.step) {
    const result = p.done
      ? '改善100% ・ 負債除去'
      : '改善後 ' +
        p.progressAfter +
        '%' +
        (s.extra[id] ? ' ／ 追加作業 残り' + extraPercent(id, p.extraAfter) : '')
    change =
      icon(id) +
      '<h3>' +
      debts[id].name +
      '　' +
      progress(id) +
      '</h3><p>' +
      debts[id].work +
      ' ・ ' +
      debts[id].effect +
      '</p><strong class="good">' +
      result +
      '</strong><small>' +
      synergy(id) +
      '</small>'
  }
  show(
    actionName[action],
    change +
      breakdown(p) +
      '<p>今週の結果　' +
      numbers(p) +
      '（固定費込み）</p>' +
      (risky
        ? '<p class="bad">' +
          (blocked
            ? '資金不足です。'
            : p.hp + s.hp <= 0
              ? 'HPが尽きて退職します。'
              : '残金が尽きて倒産します。') +
          '</p>'
        : '') +
      (risky ? '' : crisisPreview(p, id)) +
      (blocked ? '' : button('do-' + action + (id == null ? '' : '-' + id), 'この行動で進む')),
    'repair',
  )
}
document.addEventListener('click', (event) => {
  const el = event.target.closest('button')
  if (!el) return
  if (el.id === 'close') return dialog.close()
  if (el.id === 'warning') return forecast()
  if (el.id === 'menu')
    return show(
      '技術的負債株式会社',
      '請求ソフト「ひとふで」を育てる21週間。毎週の固定費は' +
        weekly +
        '万円。HPが尽きれば退職、残金が尽きれば倒産です。<p>開発で売上44万円。改善は基本2〜5週。投資は基本工数1週につき11万円で最大3週分。行動ボタンの売上と費用は固定費を含みません。幅のある数値は対象によって変わります。今週の補正は行動の確定前に内訳を確認できます。負債をタップして効果を確認できます。</p><p>上の予告を押して、危機までに直すものを決めましょう。</p>' +
        button('reset', '最初からやり直す'),
    )
  const [cmd, arg, index] = el.dataset.action.split('-')
  const id = arg == null ? undefined : Number(arg)
  if (cmd === 'reset') return show('今の記録を消しますか？', button('restart', '記録を消して入社する'))
  if (cmd === 'info') return show('技術的負債', info(id))
  if (cmd === 'offer') {
    const i = s.pages[0].deal
    return show(
      '前金＋24万円',
      icon(i) + gain(i) + '<p>' + debts[i].effect + '</p>' + button('accept', '引き受ける'),
    )
  }
  if (['dev', 'rest', 'fix', 'buy'].includes(cmd)) return plan(cmd, id)
  if (cmd === 'do') work(s, arg, index == null ? null : Number(index))
  else if (cmd === 'recap') s.report = true
  else if (cmd === 'restart') s = start()
  else next(s, cmd === 'accept')
  dialog.close()
  render()
})
render()
