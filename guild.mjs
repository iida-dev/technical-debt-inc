import { calendar, initial, total, effort, estimate, weekly } from './modifiers.mjs'
export { effort, estimate, weekly }
import { acts, debts, events } from './content.mjs'

export const chapter = (s) => acts[Math.floor((s.week - 1) / 7)]
export const due = (s) => Math.ceil(s.week / 7) * 7
export const alive = (s) => s.hp > 0 && s.cash > 0
export const held = (s) => debts.map((_, i) => i).filter((i) => i in s.remaining)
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
    if (a === 1) deck.unshift(8)
    if (a < 2) deck.splice(1 + Math.floor(random() * 2), 0, a)
    const schedule = calendar(shuffle)
    return schedule.map((notices, i) => ({ notices, event: i === 6 ? null : deck[i] }))
  })
  const s = {
    week: 1,
    hp: 96,
    cash: 110,
    route,
    remaining: initial(),
    worse: {},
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
    const id = p.gain
    if (id in s.remaining) {
      s.remaining[id] = Math.round(s.remaining[id] * 100 + 100) / 100
      s.worse[id] = (s.worse[id] || 0) + 1
      p.change = '悪化'
      p.detail = '残り' + s.remaining[id] + '工数 ・ 日常の悪影響が15ポイント増加'
    } else {
      s.remaining[id] = debts[id].units
      p.change = '獲得'
    }
  }
}

export function work(s, action, id) {
  if (s.pages.length || s.ended) return
  if (action === 'fix' && !(id in s.remaining)) return
  const p = estimate(s, action, id)

  const result = { ...p, who: '心', face: 0, title: '今週の仕事' }
  if (action === 'fix') {
    const d = debts[id]
    result.id = id
    if (p.done) {
      delete s.remaining[id]
      delete s.worse[id]
      if (s.credited) delete s.credited[id]
      const target = debts.findIndex((x) => x.fasterWith === id)
      if (target in s.remaining && effort(s, target).faster)
        result.unlock = debts[target].name + 'の次の改善が＋100%！'
      result.face = 1
      result.line = d.joy
      result.change = '除去'
    } else {
      if (action === 'fix' && effort(s, id).faster) (s.credited ??= {})[id] = true
      s.remaining[id] = p.left
      result.line = d.work + '。今週は' + p.step + '工数分、未来の僕を助けたぞ。'
    }
    result.title = '改善'
  } else if (action === 'rest') {
    result.title = '休憩'
    result.face = 1
    result.line = [
      '昼まで寝て、起きて、また寝た。夢の中の僕まで定時退社だ。',
      '川沿いを歩いた。頭の中で回り続けていたループが、ようやく止まった。',
    ][s.week % 2]
  } else {
    result.title = '開発'
    result.face = p.hp <= -26 ? 4 : p.hp < -15 ? 3 : 1
    const thoughts = [
      '印刷を直したら税額が変わった。絡まった糸の先が見えない。',
      '同じ修正を何度書いただろう。もう手が覚えている。',
      '腐佐田さんの会議が終わるまで、僕の仕事も止まった。',
      '画面と紙を交互に見すぎて、まぶたの裏まで請求書だ。',
      '「８」を検索したら八千件。どれが税率なんだ……。',
      '一店ずつ配っていたら、外はもう真っ暗だ。',
      '仕様を聞ける人を探して、僕は社内を三周した。',
      '古い環境でしか動かない。倉庫から変換ケーブルを掘り出した。',
    ]
    result.line = p.hits.length
      ? thoughts[p.hits[s.history.length % p.hits.length]]
      : 'もう完成だ。昔なら今ごろ、どこを直すか探してたのに。'
  }
  s.history.push({ action, id, removed: result.change === '除去' })
  s.pages.push(result)
  apply(s, result)
  if (!alive(s)) return
  if (s.week === due(s)) return crisis(s)
  const e = encounter(s)
  s.pages.push({ ...e, title: '終業まぎわ', after: true })
}

export function threat(s) {
  const parts = chapter(s).checks.map(([id, bad, good, base]) => {
    const hit = id in s.remaining
    const worse = s.worse[id] || 0
    return {
      id,
      name: debts[id].name + (hit && worse ? '（悪化＋' + worse + '）' : ''),
      units: hit ? base + worse : 0,
      line: hit ? bad : good,
    }
  })
  const hits = parts.filter((x) => x.units)
  if (hits.length >= 2)
    parts.push({
      name: '障害の連鎖',
      units: 2 * (hits.length - 1),
      line: hits.map((x) => debts[x.id].name).join(' × ') + '。一つ直すと、別の場所が壊れる……。',
    })
  const base = chapter(s).base
  return { base, parts, max: parts.reduce((n, x) => n + x.units, base) }
}

export function options(s) {
  const p = s.pages[0]
  if (!p?.respond) return []
  const fatigue = p.round
  const hp = 8 + 3 * fatigue + (3 in s.remaining ? 2 : 0)
  const cash = 22 + 5 * fatigue + (2 in s.remaining ? 4 : 0)
  return [
    { name: '自力対応', hp: -Math.min(hp, s.hp), cash: 0, units: Math.min(2, p.load) },
    { name: '外部応援', hp: 0, cash: -Math.min(cash, s.cash), units: Math.min(3, p.load) },
  ]
}
export function respond(s, index) {
  const pick = options(s)[index]
  if (!pick) return
  const p = s.pages[0]
  apply(s, { ...pick, climax: true })
  p.previous = p.load
  p.load -= pick.units
  p.round++
  if (!alive(s)) return end(s)
  p.respond = p.load > 0
  p.face = p.load ? 3 : 1
  p.title = p.load ? '緊急対応 ・ ' + p.round + '回完了' : '危機突破'
  p.line =
    pick.name +
    'で' +
    pick.units +
    '工数を処理。' +
    (p.load
      ? '長引くほど負担が増す。次はどうする？'
      : threat(s).max === chapter(s).base
        ? '予定どおり終わった。あのとき直しておいてよかった！'
        : '動いた！ でも、根っこはまだ残っている。')
}

function crisis(s) {
  const { goal, checks } = chapter(s)
  const hits = checks.filter(([id]) => id in s.remaining)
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
  const { base, parts, max } = threat(s)
  Object.assign(s.pages.at(-1), { previous: 0, load: base, max, detail: '基本対応 ＋' + base + '工数' })
  let load = base
  for (const { id, name, units, line } of parts) {
    load += units
    s.pages.push({
      title: name + (units ? ' ＋' + units + '工数' : ' ・ 回避'),
      who: '心',
      face: units ? 4 : 1,
      line,
      avoided: !units,
      hits: units && id != null ? [id] : [],
      previous: load - units,
      load,
      max,
      climax: true,
    })
  }
  s.pages.push({
    title: hits.length ? '緊急対応' : '基本対応のみ',
    who: '心',
    face: hits.length ? 3 : 1,
    line: hits.length
      ? '今は復旧に集中だ。対応が長引くほど負担が増える。'
      : [
          '全店舗の検収だけだ。やり直しが一件もない！',
          'あとは出荷の最終確認だけ。二本分の徹夜を覚悟してたのに！',
          'あとは稼働確認と引き継ぎだけだ。笑って送り出せそうだ。',
        ][s.week / 7 - 1],
    load,
    max,
    respond: true,
    round: 0,
    climax: true,
  })
  if (s.week === 21)
    s.pages.push({
      who: '腐佐田',
      face: 2 in s.remaining ? 3 : 1,
      line:
        2 in s.remaining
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
  if (s.hp <= 25 || (2 in s.remaining && left.length >= 3))
    return [
      '第二の腐佐田',
      '「飯田さんしか分からないんです」。新人の声に、僕は昔の自分を聞いた。机には、あの人と同じ二つのマウス。',
    ]
  if (s.crisisCost >= 40)
    return [
      '資金でつないだ明日',
      '金田さんの通帳には、僕らが稼いだ分だけ穴が開いた。買えたのは、直すための時間だ。',
    ]
  if (left.length <= 2 && !(2 in s.remaining) && !(7 in s.remaining))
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
        : 2 in s.remaining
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
          (s.remaining[id] < total(s, id)
            ? ' 途中まで直した続きを、僕は開いた。'
            : s.worse[id]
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
  if (s.pages[0]?.respond || !s.pages.length || (s.ended && s.pages.length === 1)) return
  const page = s.pages.shift()
  if (!s.ended && !alive(s)) return end(s)
  if (page.after === true) {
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
  else if (2 in s.remaining && 7 in s.remaining) title = '黒魔術の継承者'

  // 週間イベントと固定費を除いて開発を比較する。
  function quote(remaining, worse = {}) {
    const { hp, cash } = estimate({ ...s, remaining, worse, hp: 100 }, 'dev', null, [])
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
    before: quote(initial()),
    after: quote(s.remaining, s.worse),
  }
}
