import { acts, debts, jobs, events } from './content.mjs'
import { start, work, next, held, chapter, project, estimate, weekly, due, encounter } from './guild.mjs'

const $ = (selector) => document.querySelector(selector)
const dialog = $('dialog')
const key = 'iida-story-1'
let s
try {
  s = JSON.parse(localStorage.getItem(key))
} catch {}
s ??= start()

const icon = (id) => `<i style="background-position:${((id % 4) * 100) / 3}% ${id < 4 ? 0 : 100}%"></i>`
const delta = (n, label) =>
  n ? `<b class="${n > 0 ? 'good' : 'bad'}">${label}${n > 0 ? '+' : ''}${n}${label ? '' : '万'}</b>` : ''
const numbers = (p) => delta(p.hp, 'HP') + delta(p.cash, '')
const portrait = (row, col, cls = '') =>
  `<div class="actor ${cls}" style="background-position:${col * 25}% ${row * 50}%"></div>`
const progress = (id) => `${s.progress[id]}%${s.extra[id] ? ' ・ 追加作業' + s.extra[id] + '回' : ''}`
const gain = (id) =>
  debts[id].name +
  ' ' +
  (!(id in s.progress) ? '獲得' : s.progress[id] ? '改善が0%に戻る' : '追加作業＋1回')
const button = (action, title, hint = '') =>
  `<button data-action="${action}">${title}${hint ? '<small>' + hint + '</small>' : ''}</button>`

function currentLabel() {
  return s.pages.length ? 'ひとふで開発室' : '今週の依頼　' + jobs[project(s)]
}

function drawScene(p, open) {
  const who = p.who
  const other = who === '金田' ? 1 : who === '腐佐田' ? 2 : 0
  const mood = s.hp <= 24 ? 4 : 0
  $('#actors').innerHTML =
    portrait(0, other ? mood : p.face, other ? 'listener' : '') +
    (other ? portrait(other, p.face) : open ? portrait(1, 1, 'back') + portrait(2, 0, 'back') : '')
  const light = debts.reduce((sum, _, id) => sum + (s.progress[id] ?? 100), 0) / debts.length
  $('#day').style.setProperty('--dawn', light * 1.36 - 18 + '%')
  $('#caption').textContent = open ? '技術的負債株式会社' : p.title || currentLabel()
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
      '今週の依頼は「' +
      jobs[project(s)] +
      '」。' +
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
  if (!current) {
    const pending = chapter(s).checks.filter(([i]) => i in s.progress)
    $('#story').insertAdjacentHTML(
      'beforeend',
      '<div class="memo">' +
        (pending.length
          ? '本番までに直したい　' + pending.map(([id]) => debts[id].name).join('・')
          : '本番の準備は万全だ。') +
        '</div>',
    )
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
    footer.innerHTML =
      button('dev', '開発', numbers(estimate(s, 'dev'))) +
      button('fix', 'リファクタリング', numbers(estimate(s, 'fix'))) +
      button('rest', '休息', numbers(estimate(s, 'rest')) || 'HP満タン') +
      button('buy', '設備投資', numbers(estimate(s, 'buy')))
  } else if (s.ended && s.pages.length === 1) footer.innerHTML = button('restart', 'もう一度、入社する')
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

function show(title, body) {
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
    (s.extra[id] ? '先に追加作業を1回ずつ片づけます。' : '') +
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
  const changes = s.route
    .slice(s.week - 1, due(s))
    .map((r, i) => [s.week + i, events[r.event]])
    .filter(
      ([week, e]) =>
        e?.gain != null &&
        (week > s.week || !s.history[s.week - 1] || s.pages.some((p) => p.after && p.change == null)),
    )
  show(
    '第' + due(s) + '週　' + chapter(s).goal,
    'その週の行動後、残っている負債だけが発動します。' +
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
function plan(action, id) {
  const p = estimate(s, action, id)
  if (p.step && id == null) {
    const list = held(s)
    show(
      action === 'fix' ? '自分で直す' : '金田社長に設備を申請',
      numbers(p) +
        '　固定費込み' +
        (list.map((i) => button(action + '-' + i, icon(i) + debts[i].name, progress(i))).join('') ||
          '<p>全部直した。今日は定時で帰ろう。</p>'),
    )
    return
  }
  const risky = p.hp + s.hp <= 0 || p.cash + s.cash <= 0
  const blocked = action === 'buy' && risky
  show(
    { dev: jobs[project(s)], rest: '休息', fix: 'リファクタリング', buy: '設備投資' }[action],
    (p.step
      ? info(id) +
        '<p class="good">' +
        (s.extra[id] ? '追加作業を1回分完了' : p.done ? '改善100% ・ 負債除去' : '改善＋50%') +
        '</p>'
      : p.impacts
          .map(
            ({ key, damage, lost, linked }) =>
              '<p><strong>' +
              debts[key].name +
              '</strong>' +
              (linked == null ? '' : ' × ' + debts[linked].name) +
              numbers({ hp: -damage, cash: -lost }) +
              '</p>',
          )
          .join('')) +
      (action === 'dev' ? '<p>基本　HP−6 ・ 売上44万</p>' : '') +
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
      (blocked ? '' : button('do-' + action + '-' + id, 'この行動で進む')),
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
        '万円。HPが尽きれば退職、残金が尽きれば倒産です。<p>開発で売上44万円。自力で改善＋50%、設備投資26万円で100%。負債をタップして効果を確認できます。</p><p>上の予告を押して、危機までに直すものを決めましょう。</p>' +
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
  if (cmd === 'do') work(s, arg, Number(index))
  else if (cmd === 'restart') s = start()
  else next(s, cmd === 'accept')
  dialog.close()
  render()
})
render()
