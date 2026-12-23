import { calendar, effort, estimate, weekly } from './modifiers.mjs'
export { effort, estimate, weekly }
import { acts, debts, events, jobs } from './content.mjs'

export const chapter = (s) => acts[Math.floor((s.week - 1) / 7)]
export const due = (s) => Math.ceil(s.week / 7) * 7
export const alive = (s) => s.hp > 0 && s.cash > 0
export const held = (s) => debts.map((_, i) => i).filter((i) => i in s.progress)
export const project = (s) => s.route[s.week - 1].job
export const encounter = (s) => events[s.route[s.week - 1].event]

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
    const schedule = calendar(shuffle)
    return order.map((job, i) => ({ job, notices: schedule[i], event: i === 6 ? null : deck[i] }))
  })
  const s = {
    week: 1,
    hp: 90,
    cash: 95,
    route,
    progress: Object.fromEntries(debts.map((_, id) => [id, 0])),
    extra: {},
    history: [],
    avoided: 0,
    pages: [],
    ended: false,
  }
  s.pages = intro(s)
  return s
}

function apply(s, p) {
  if (p.climax && p.cash < 0) s.crisisCost = (s.crisisCost || 0) - p.cash
  if (p.avoided) s.avoided = (s.avoided ?? 0) + 1
  s.hp = Math.max(0, Math.min(100, s.hp + (p.hp || 0)))
  s.cash = Math.max(0, s.cash + (p.cash || 0))
  if (p.gain != null) {
    if (s.credited) delete s.credited[p.gain]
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
  if (['buy', 'fix'].includes(action) && !(id in s.progress)) return
  const p = estimate(s, action, id)
  if (action === 'buy' && s.cash + p.cash <= 0) return
  const result = { ...p, who: '心', face: 0, title: '今週の仕事' }
  if (p.step) {
    const d = debts[id]
    result.id = id
    if (p.done) {
      delete s.progress[id]
      delete s.extra[id]
      if (s.credited) delete s.credited[id]
      const target = debts.findIndex((x) => x.fasterWith === id)
      if (target in s.progress && effort(s, target).faster)
        result.unlock = debts[target].name + 'の次の改善が＋100%！'
      result.face = 1
      result.line = d.joy
      result.change = '除去'
    } else {
      if (effort(s, id).faster) (s.credited ??= {})[id] = true
      const hadExtra = s.extra[id]
      s.progress[id] = p.after
      s.extra[id] = p.extraAfter
      result.line = hadExtra
        ? p.extraAfter
          ? '追加作業を進めた。残りは' + p.extraAfter + '回分。'
          : '追加作業が片づいた！ ようやく本題に戻れる。'
        : d.work + '。ここまで動いた！ 通常ならあと' + effort(s, id).remaining + '週だ。'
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

export function cascade(s) {
  const hits = chapter(s)
    .checks.map(([id]) => id)
    .filter((id) => id in s.progress)
  if (hits.length < 2) return null
  const final = due(s) === 21
  const loss = final ? 30 : 15 * (hits.length - 1)
  return {
    title: '連鎖障害 ・ 緊急対応',
    who: '心',
    face: 4,
    hits,
    climax: true,
    hp: -loss,
    cash: -loss,
    line: [
      '検収のやり直しが重なった。僕は全店を回り、速達で差し替えを送った。',
      '二本の出荷が同時に止まった。応援を呼んで、僕も朝まで復旧にあたった。',
      '延長した基盤を動かせる人がいない。僕は顧問料を上乗せして、腐佐田さんと夜を明かした。',
    ][due(s) / 7 - 1],
  }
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
      avoided: !failed,
      hits: failed ? [id] : [],
      hp: failed ? hp : 0,
      cash: failed ? cash : 0,
      climax: true,
    })
  }
  const chain = cascade(s)
  if (chain) s.pages.push(chain)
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

function outcome(s) {
  if (!alive(s)) return null
  const left = held(s)
  if (!left.length)
    return ['未来をつくる者', '僕がいなくても請求書は届く。来週、久しぶりに有休を取ろう。']
  if (s.hp <= 25 || (2 in s.progress && left.length >= 3))
    return [
      '第二の腐佐田',
      '「飯田さんしか分からないんです」。新人の声に、僕は昔の自分を聞いた。机には、あの人と同じ二つのマウス。',
    ]
  if (s.crisisCost >= 40)
    return [
      '資金でつないだ明日',
      '金田さんの通帳には、僕らが稼いだ分だけ穴が開いた。買えたのは、直すための時間だ。',
    ]
  if (left.length <= 2 && !(2 in s.progress) && !(7 in s.progress))
    return ['未来をつくる者', '僕が休んだ日の締め処理を、後輩が一人で終えていた。']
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
    const ending = outcome(s)
    if (ending) lines.push(ending[1])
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

// 全員が8種を抱えて入社する。悪化は新規発生に含めず、再取得は1件とする。
export function recap(s) {
  const left = held(s)
  const removed = s.history.filter((h) => h.removed).length
  const acquired = removed + left.length - debts.length
  const deliveries = s.history.filter((h) => h.action === 'dev').length
  const own = s.history.filter((h) => h.action === 'fix' && h.removed).length
  const avoided = s.avoided ?? 0
  const company = !s.cash ? '倒産' : !s.hp ? '会社は存続 ・ 飯田は退職' : '会社は存続'
  let title = 'ひとふでの守り手'
  if (!alive(s)) title = '技術的負債の犠牲者'
  else if (outcome(s)) title = outcome(s)[0]
  else if (own >= 3 && own === removed) title = '孤独なリファクタラー'
  else if (deliveries >= 8 && deliveries > removed && s.cash >= 100) title = '現金至上主義者'
  else if (2 in s.progress && 7 in s.progress) title = '黒魔術の継承者'
  else if (removed - own >= 4) title = '設備投資の達人'
  // 締め処理を同じ条件で再見積もり。週の固定費を除き、案件単体の売上を表示。
  const job = 0
  function quote(progress) {
    const { hp, cash } = estimate({ ...s, progress }, 'dev', null, job, [])
    return { damage: -hp, sales: cash + weekly }
  }
  return {
    title,
    company,
    removed,
    acquired,
    avoided,
    deliveries,
    left,
    job: jobs[job],
    before: quote(Object.fromEntries(debts.map((_, id) => [id, 0]))),
    after: quote(s.progress),
  }
}
