import { acts, debts, events, jobs } from './content.mjs'

export const chapter = (s) => acts[Math.floor((s.week - 1) / 7)]
export const due = (s) => Math.ceil(s.week / 7) * 7
export const alive = (s) => s.hp > 0 && s.cash > 0
export const held = (s) => debts.map((_, i) => i).filter((i) => i in s.progress)
export const project = (s) => s.route[s.week - 1].job
export const encounter = (s) => events[s.route[s.week - 1].event]
export const weekly = 10

function intro(s) {
  return chapter(s).intro.map(([who, face, line]) => ({ who, face, line }))
}

export function start(random = Math.random) {
  function shuffle(items) {
    const deck = [...items]
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[deck[i], deck[j]] = [deck[j], deck[i]]
    }
    return deck
  }
  // 飛び込み変更は最初の二章の前半だけ。予告から締切までに直せる。
  const ordinary = shuffle(events.keys()).filter((id) => events[id].gain == null && id !== 8)
  const route = acts.flatMap((_, a) => {
    const deck = ordinary.splice(0, [5, 4, 6][a])
    const order = shuffle([...jobs.keys(), ...jobs.keys(), a])
    if (a === 1) deck.unshift(8)
    if (a < 2) deck.splice(1 + Math.floor(random() * 2), 0, a)
    return order.map((job, i) => ({ job, event: i === 6 ? null : deck[i] }))
  })
  const s = {
    week: 1,
    hp: 90,
    cash: 95,
    route,
    progress: Object.fromEntries(debts.map((_, id) => [id, 0])),
    extra: {},
    history: [],
    pages: [],
    ended: false,
  }
  s.pages = intro(s)
  return s
}

export function estimate(s, action, id) {
  const hits = [],
    impacts = []
  let hp = 0,
    cash = -weekly
  function hit(key, damage, lost = 0, linked) {
    if (key in s.progress) {
      hits.push(key)
      impacts.push({ key, damage, lost, linked: linked in s.progress ? linked : null })
      hp -= damage
      cash -= lost
    }
  }
  if (action === 'dev') {
    hp = -6
    cash += 44
    hit(0, 4 + (6 in s.progress ? 3 : 0), 0, 6)
    hit(1, 3 + (3 in s.progress ? 4 : 0), 0, 3)
    hit(3, 4)
    hit(5, 3 + (7 in s.progress ? 3 : 0), 0, 7)
    hit(6, 0, 6)
    if (project(s) === 0) hit(2, 0, 12)
    if (project(s) === 1) hit(4, 8)
    if (project(s) === 2) hit(7, 8)
    if (5 in s.progress && 7 in s.progress && !hits.includes(7)) hits.push(7)
  } else if (action === 'rest') hp = Math.min(42, 100 - s.hp)
  else if (action === 'fix') hp = -7
  else if (action === 'buy') cash -= 26
  else throw Error('unknown action')
  const step = action === 'fix' ? 50 : action === 'buy' ? 100 : 0
  const done = step > 0 && !s.extra[id] && s.progress[id] + step >= 100
  return { hp, cash, hits, impacts, step, done }
}

function apply(s, p) {
  s.hp = Math.max(0, Math.min(100, s.hp + (p.hp || 0)))
  s.cash = Math.max(0, s.cash + (p.cash || 0))
  if (p.gain != null) {
    p.change = p.gain in s.progress ? '悪化' : '獲得'
    if (p.change === '悪化') {
      if (s.progress[p.gain] === 0) {
        // 新たな複製分も直す必要がある。進捗の表示は常に0〜100%。
        s.extra[p.gain] = (s.extra[p.gain] || 0) + 1
        p.detail = '追加作業＋1回'
      } else {
        s.progress[p.gain] = 0
        p.detail = '改善が0%に戻った'
      }
    } else s.progress[p.gain] = 0
  }
}

export function work(s, action, id) {
  if (s.pages.length || s.ended) return
  const p = estimate(s, action, id)
  if (p.step && !(id in s.progress)) return
  if (action === 'buy' && s.cash + p.cash <= 0) return
  const result = { ...p, who: '心', face: 0, title: '今週の仕事' }
  if (p.step) {
    const d = debts[id]
    result.id = id
    if (s.extra[id]) {
      s.extra[id]--
      result.line = '増えた分を片づけた。これで元の作業に戻れる。'
    } else if (p.done) {
      delete s.progress[id]
      result.face = 1
      result.line = d.joy
      result.change = '除去'
    } else {
      s.progress[id] += p.step
      result.line = d.work + '。半分まで来た。もう一週あれば、仕上げられるぞ。'
    }
    result.title = action === 'fix' ? 'リファクタリング' : '設備投資'
  } else if (action === 'rest') {
    result.face = 1
    result.line = [
      '昼まで寝て、起きて、また寝た。夢の中の僕まで定時退社だ。',
      '川沿いを歩いた。頭の中で回り続けていたループが、ようやく止まった。',
    ][s.week % 2]
  } else {
    result.title = jobs[project(s)] + 'を納品'
    result.face = p.hp <= -30 ? 4 : p.hp < -15 ? 3 : 1
    result.line =
      p.hits.length === 0
        ? 'もう納品できた。昔なら今ごろ、どこを直すか探してたのに。'
        : [
            s.progress[2] != null
              ? '腐佐田さんの会議が終わるまで、僕の締め処理も止まった。'
              : '手順どおり、僕だけで締められた。',
            s.progress[4] != null
              ? '「８」を検索したら八千件。どれが税率なんだ……。'
              : '設定を書き換えて仕様変更は完了。',
            s.progress[7] != null
              ? '古い環境でしか動かない。倉庫から変換ケーブルを掘り出した。'
              : '新環境のまま移せた。倉庫に走らなくていい。',
          ][project(s)]
  }
  s.history.push({ action, id, removed: result.change === '除去' })
  s.pages.push(result)
  apply(s, result)
  if (!alive(s)) return
  if (s.week === due(s)) return crisis(s)
  const e = encounter(s)
  s.pages.push({ ...e, title: '終業まぎわ', after: true })
}

function crisis(s) {
  const { goal, checks } = chapter(s)
  const hits = checks.filter(([id]) => id in s.progress)
  s.pages.push({
    title: '第' + s.week + '週 ・ ' + goal,
    who: '心',
    face: hits.length ? 3 : 0,
    line: [
      '全店舗のプリンターが一斉に鳴り始めた。僕は最初の一枚を引き抜いた。',
      '二つの製品が初めて同時に動く。僕はログを左右に並べた。',
      '午前零時。古い基盤のサポートが切れる。隣の席には段ボールが一つ。',
    ][s.week / 7 - 1],
    climax: true,
  })
  for (const [id, bad, good, hp, cash] of checks) {
    const failed = id in s.progress
    s.pages.push({
      title: debts[id].name + (failed ? ' ・ 発動' : ' ・ 回避'),
      who: '心',
      face: failed ? 4 : 1,
      line: failed ? bad : good,
      hits: failed ? [id] : [],
      hp: failed ? hp : 0,
      cash: failed ? cash : 0,
      climax: true,
    })
  }
  if (s.week === 21)
    s.pages.push({
      who: '腐佐田',
      face: 2 in s.progress ? 3 : 1,
      line:
        2 in s.progress
          ? '来月も呼んでくれ。……旅行は、また今度にするよ。'
          : 'お前、俺の仕事を全部なくしちまったな。ありがとう。明日から、妻と旅行なんだ。',
    })
  else
    s.pages.push({
      who: '金田',
      face: hits.length ? 3 : 1,
      line: hits.length
        ? 'なんとか納まったな。飯田君、今日はもう帰ろう。'
        : 'もう終わったのか？ ……そうか。君がずっと直してたのは、今日のためか。',
    })
}

function end(s) {
  s.ended = true
  const left = held(s)
  const dev = s.history.filter((h) => h.action === 'dev').length
  const fixed = s.history.filter((h) => h.action === 'fix' && h.removed).length
  const title = !s.cash
    ? '最後の給与明細'
    : !s.hp
      ? '退職届'
      : left.length
        ? '来月の僕へ'
        : '静かな月曜日'
  const lines = [
    !s.cash
      ? '金田さんが最後の給与を振り込んだ。僕は「ひとふで」の電源を落とした。'
      : !s.hp
        ? '体が動かなかった。僕は自分のために、退職届を書いた。'
        : 2 in s.progress
          ? '送別会の翌朝、僕はまた腐佐田さんに電話をかけた。'
          : '駅で腐佐田さんを笑って見送った。僕のポケットで、電話は一度も鳴らなかった。',
    '僕が納品したのは' +
      dev +
      '件。自分の手で最後まで直した負債は' +
      fixed +
      'つ。' +
      (fixed ? '消したコードのほうをよく覚えている。' : 'あの日の判断を、今も時々思い返す。'),
  ]
  if (alive(s)) {
    for (const id of left)
      lines.push(
        debts[id].future +
          (s.progress[id]
            ? ' 途中まで直した続きを、僕は開いた。'
            : s.extra[id]
              ? ' 同じ問題が別の現場にも残った。'
              : ''),
      )
    if (!left.length)
      lines.push(
        '請求書は届き、僕は温かいコーヒーを飲んだ。',
        '何も起きなかった。それが、あなたの仕事の成果だった。',
      )
  }
  s.pages = lines.map((line) => ({ title, who: '心', line, face: alive(s) ? (left.length ? 0 : 1) : 4 }))
}

// ページを開いた時だけ効果を反映。再表示や再読込では再適用しない。
export function next(s, accept = false) {
  if (!s.pages.length || (s.ended && s.pages.length === 1)) return
  const page = s.pages.shift()
  if (!s.ended && !alive(s)) return end(s)
  if (page.after) {
    const deal = page.deal != null
    s.pages.unshift({
      who: '心',
      face: deal && accept ? 3 : page.gain != null ? 4 : 0,
      line: deal
        ? accept
          ? '入金通知が来た。僕はそっと未来の自分に謝った。'
          : '今回は断った。来週の僕に、少し余白を残した。'
        : page.thought,
      ...(deal && accept ? { gain: page.deal, cash: 24 } : {}),
    })
  }
  if (s.pages.length) return apply(s, s.pages[0])
  if (s.history.length < s.week) return
  if (s.week === 21) return end(s)
  s.week++
  if (s.week % 7 === 1) s.pages = intro(s)
}
