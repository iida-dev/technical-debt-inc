import { total, penalty, thisWeek } from './modifiers.mjs'
import { acts, debts, events } from './content.mjs'
import {
  start,
  threat,
  options,
  respond,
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
if (!s.remaining) {
  s.remaining = {}
  s.worse = {}
  for (const [id, percent] of Object.entries(s.progress)) {
    const n = Math.ceil(s.extra[id] || 0)
    s.worse[id] = n
    s.remaining[id] = (debts[id].units * (100 - percent) + 100 * n) / 100
  }
  delete s.progress
  delete s.extra
  for (const r of s.route) r.notices = r.notices?.map((k) => ({ sale: 'focus', yen: 'audit' })[k] || k)
  for (const page of s.pages) {
    if (page.title === '投資' || page.title === '改善') {
      page.title = '改善'
      if (!page.change) page.line = '前の週までの仕事を引き継いだ。'
    }
    if (page.change === '悪化') page.detail = '負債が悪化した。'
  }
}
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

// 旧版で危機を予告中・対応中だった場合だけ、未計上の基本工数を加える。
if (s.pages.some((p) => p.respond || p.max === 0)) {
  const { base, max } = threat(s)
  for (const p of s.pages) {
    if (p.max !== max - base) continue
    p.max = max
    p.load += base
    if (p.previous != null) p.previous += base
    if (p.round === 0 && !p.respond) {
      Object.assign(p, {
        respond: true,
        title: '基本対応のみ',
        line: '追加の障害はなし。あとは僕らの手で最後の確認だ。',
      })
    }
  }
}
const icon = (id) => `<i style="background-position:${((id % 4) * 100) / 3}% ${id < 4 ? 0 : 100}%"></i>`
const delta = (n, label) =>
  n ? `<b class="${n > 0 ? 'good' : 'bad'}">${label}${n > 0 ? '+' : ''}${n}${label ? '' : '万'}</b>` : ''
const numbers = (p) =>
  (p.hp === 0 && p.metrics ? '<b>HP±0</b>' : delta(p.hp, 'HP')) +
  (p.cash === 0 && p.metrics ? '<b>±0万</b>' : delta(p.cash, ''))
const portrait = (row, col, cls = '') =>
  `<div class="actor ${cls}" style="background-position:${col * 25}% ${row * 50}%"></div>`
function progress(id) {
  return (s.worse[id] ? '悪化 ・ ' : '') + '残り' + s.remaining[id] + '工数'
}
function gauge(id) {
  const n = total(s, id)
  return (
    '<em class="gauge" style="--unit:' + 100 / n + '%;--left:' + (100 * s.remaining[id]) / n + '%"></em>'
  )
}
const gain = (id) =>
  debts[id].name + (id in s.remaining ? '悪化（＋1工数、悪影響＋15ポイント）' : '獲得')
const effect = (id) =>
  debts[id].effect +
  (s.worse[id]
    ? '<strong class="bad"> 悪化で基本の悪影響がさらに' + penalty(s, id) + 'ポイント増加。</strong>'
    : '')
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
  const light =
    debts.reduce((sum, _, id) => sum + (100 - (100 * (s.remaining[id] || 0)) / total(s, id)), 0) /
    debts.length
  $('#day').style.setProperty('--dawn', light * 1.36 - 18 + '%')
  $('#caption').textContent = open
    ? '技術的負債株式会社'
    : p.title || (s.pages.length ? 'ひとふで開発室' : '今週の行動')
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
  const { parts, max } = threat(s)
  const targets = parts
    .filter((x) => x.id != null)
    .map(
      ({ id, units }) =>
        '<span class="' +
        (units ? 'pending' : 'ready') +
        '">' +
        debts[id].name +
        (units ? '＋' + units : ' 済') +
        '</span>',
    )
    .join('')
  $('#warning').innerHTML =
    `<div>ACT ${Math.ceil(s.week / 7)}　${chapter(s).goal}<span>${eta ? 'あと' + eta + '週' : '今週'} ・ 予想${max}工数 〉</span></div><div>${targets}</div>`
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
  if (p.load != null) {
    $('#story').insertAdjacentHTML(
      'afterbegin',
      '<div class="bossbar">対応工数 ' +
        p.load +
        ' / ' +
        p.max +
        '<em style="--hp:' +
        (100 * p.load) / (p.max || 1) +
        '%"></em></div>',
    )
    if (p.max && p.previous != null && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const bar = $('.bossbar em')
      bar.style.background = '#e2cdb9'
      bar.innerHTML =
        '<span style="display:block;height:100%;background:#de364e;width:' +
        (100 * p.load) / p.max +
        '%"></span>'
      bar.firstChild.animate(
        [{ width: (100 * p.previous) / p.max + '%' }, { width: (100 * p.load) / p.max + '%' }],
        { duration: 550, easing: 'ease-out' },
      )
    }
    if (p.respond)
      $('#story').insertAdjacentHTML(
        'beforeend',
        '<small>毎回 HP負担＋3・費用＋5万' +
          (3 in s.remaining ? ' ／ テスト不在 HP負担＋2' : '') +
          (2 in s.remaining ? ' ／ 属人化＋4万' : '') +
          '</small>',
      )
  }
  $('#story').scrollTop = 0
  $('#belt').innerHTML =
    left
      .map(
        (id) =>
          `<button data-action="info-${id}" aria-label="${debts[id].name} ${progress(id)}" class="${s.worse[id] ? 'worse' : ''} ${p.gain === id ? 'gain' : p.hits?.includes(id) ? 'hit' : ''}">${icon(id)}${gauge(id)}</button>`,
      )
      .join('') || '技術的負債なし　・　今日も正常稼働'
  const footer = $('footer')
  footer.className = current ? 'reading' : ''
  if (p.respond) {
    footer.classList.add('battle')
    footer.innerHTML = options(s)
      .map((o, i) =>
        button(
          'respond-' + i,
          o.name,
          (o.hp ? 'HP' + o.hp : '残金' + o.cash + '万') +
            ' ／ −' +
            o.units +
            '工数' +
            (s.hp + o.hp <= 0 || s.cash + o.cash <= 0 ? '・敗北' : ''),
        ),
      )
      .join('')
    return
  }
  if (!current) {
    footer.innerHTML = ['dev', 'rest', 'fix'].map((action) => actionButton(action, left)).join('')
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
    effect(id) +
    '<p>改善策　' +
    d.work +
    '</p>' +
    '<p>今週の改善＋' +
    estimate(s, 'fix', id).step +
    '工数</p>' +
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
  const { parts, max } = threat(s)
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
    'ACT ' +
      Math.ceil(s.week / 7) +
      ' ' +
      chapter(s).title +
      ' ・ 第' +
      due(s) +
      '週　' +
      chapter(s).goal,
    '基本対応' +
      chapter(s).base +
      '工数を含めて合計' +
      max +
      '工数。2件目から連鎖で各＋2工数。' +
      parts
        .map((x) =>
          x.id == null
            ? '<p>連鎖 ＋' + x.units + '工数</p>'
            : x.units
              ? button('info-' + x.id, icon(x.id) + x.name, '＋' + x.units + '工数')
              : '<p class="good">' + x.name + ' ・ 対策済み</p>',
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
      ? '<span class="good">' + name + '除去済み ・ 改善＋100%</span>'
      : name + 'を先に直すと改善＋100%'
  }
  const target = debts.findIndex((d) => d.fasterWith === id)
  return target in s.remaining && effort(s, target).canSave
    ? '除去で' + debts[target].name + 'の改善＋100%'
    : ''
}

function actionButton(action, ids) {
  if (action === 'fix' && !ids.length) return button(action, '改善', '負債なし')
  const p = estimate(s, action)
  const rates = Object.entries(p.metrics).map(([key, m]) => {
    const values =
      key === 'advance' ? ids.map((id) => estimate(s, action, id).metrics.advance.rate) : [m.rate]
    const low = Math.min(...values),
      high = Math.max(...values)
    return (
      '<span class="stat">' +
      labels[key] +
      percentage(key, low) +
      (low === high ? '' : '〜' + percentage(key, high)) +
      '</span>'
    )
  })
  return button(
    action,
    actionName[action],
    '<span class="net">' + numbers(p) + '</span>' + rates.join(''),
  )
}
function targetButton(action, id) {
  const p = estimate(s, action, id)
  return button(
    'fix-' + id,
    (chapter(s).checks.some(([key]) => key === id)
      ? '<span class="priority" aria-label="今章の危機対象">!</span>'
      : '') +
      icon(id) +
      debts[id].name,
    gauge(id) +
      '残り' +
      s.remaining[id] +
      ' → ' +
      (p.done ? '除去' : p.left) +
      '<span class="hint">' +
      (s.worse[id] ? '<span class="bad">悪化 </span>' : '') +
      p.step +
      '工数 ' +
      percentage('advance', p.metrics.advance.rate) +
      '</span>',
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
 <h3>残存負債と残り工数</h3>
 ${notes ? '<ul>' + notes + '</ul>' : '何も残っていない。僕の仕事は、ここまでだ。'}
 </div>
 <footer class="reading">${button('restart', 'もう一度、入社する')}</footer>`
  page.scrollTop = 0
}

const actionName = { dev: '開発', fix: '改善', rest: '休憩' }
const labels = { damage: 'ダメージ', sales: '売上', advance: '改善量', heal: '回復' }
function percentage(key, rate) {
  const good = key === 'damage' ? rate < 0 : rate > 0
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
        ({ sales: '万', advance: '工数' }[key] || '') +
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
  const after = { ...s, remaining: { ...s.remaining } }
  if (p.done) delete after.remaining[id]
  const { max } = threat(after)
  return '<small>この後の危機　対応' + max + '工数</small>'
}
function plan(action, id) {
  if (action === 'fix' && id == null) {
    show(
      actionName[action] + 'の対象を選ぶ',
      numbers(estimate(s, 'fix')) +
        '　！今章の危機対象' +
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

  let change = ''
  if (p.step) {
    const result = p.done ? '負債除去' : '改善後 残り' + p.left + '工数'
    change =
      icon(id) +
      '<h3>' +
      debts[id].name +
      '　' +
      progress(id) +
      '</h3><p>' +
      debts[id].work +
      ' ・ ' +
      effect(id) +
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
      '（固定費' +
      weekly +
      '万込み）</p>' +
      (risky
        ? '<p class="bad">' +
          (p.hp + s.hp <= 0 ? 'HPが尽きて退職します。' : '残金が尽きて倒産します。') +
          '</p>'
        : '') +
      (risky ? '' : crisisPreview(p, id)) +
      button('do-' + action + (id == null ? '' : '-' + id), 'この行動で進む'),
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
        '万円。HPが尽きれば退職、残金が尽きれば倒産です。<p>開発で売上40万円。改善は基本1工数。悪化すると残り工数が1増え、基本の悪影響も15ポイント増えます。今週の補正は行動の確定前に内訳を確認できます。負債をタップして効果を確認できます。</p><p>上の予告を押して、危機までに直すものを決めましょう。</p>' +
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
  if (['dev', 'rest', 'fix'].includes(cmd)) return plan(cmd, id)
  if (cmd === 'respond') respond(s, id)
  else if (cmd === 'do') work(s, arg, index == null ? null : Number(index))
  else if (cmd === 'recap') s.report = true
  else if (cmd === 'restart') s = start()
  else next(s, cmd === 'accept')
  dialog.close()
  render()
})
render()
