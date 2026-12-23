import test from 'node:test'
import assert from 'node:assert/strict'
import { start, cascade, effort, recap, work, next, estimate, held, encounter } from './guild.mjs'

function ready(week = 1) {
  const s = start(() => 0.42)
  s.pages = []
  s.route.forEach((r) => (r.notices = []))
  s.week = week
  s.history = Array.from({ length: week - 1 }, () => ({ action: 'rest' }))
  return s
}

function read(s) {
  for (let i = 0; i < 20 && s.pages.length && !s.ended; i++) next(s)
  assert.ok(s.ended || !s.pages.length)
}

test('21週の予定は保存され、会話の途中には行動できない', () => {
  const s = start()
  assert.equal(s.route.length, 21)
  assert.equal(s.route.filter((r) => r.event === null).length, 3)
  const saved = JSON.stringify(s)
  work(s, 'dev')
  assert.equal(JSON.stringify(s), saved)
  read(s)
  assert.equal(s.week, 1)
  assert.equal(held(s).length, 8)
})

test('重複コードとテスト不在が重なると修正漏れ。テスト不在を2回で除去', () => {
  const s = ready()
  s.route[0].event = 3
  s.progress = { 1: 0, 3: 0 }
  assert.equal(estimate(s, 'dev').hp, -20)
  work(s, 'fix', 3)
  assert.equal(s.progress[3], 50)
  assert.equal(s.week, 1)
  read(s)
  work(s, 'fix', 3)
  assert.deepEqual(held(s), [1])
  assert.equal(estimate(s, 'dev').hp, -13)
  assert.equal(s.pages[0].face, 1)
})

test('設備投資は固定費と費用を払って一度で除去。資金不足なら未実行', () => {
  const s = ready()
  s.cash = 32
  work(s, 'buy', 6)
  assert.equal(s.history.length, 0)
  s.cash++
  work(s, 'buy', 6)
  assert.equal(s.cash, 1)
  assert.ok(!(6 in s.progress))
})

test('飛び込み変更は改善後退、未着手なら追加作業、除去済みなら再獲得', () => {
  for (const before of [50, 0, undefined]) {
    const s = ready()
    s.route[0].event = 0
    if (before === undefined) delete s.progress[1]
    else s.progress[1] = before
    work(s, 'rest')
    next(s)
    assert.equal(s.progress[1], 0)
    assert.equal(s.extra[1] || 0, before === 0 ? 1 : 0)
    assert.equal(s.pages[0].change, before === undefined ? '獲得' : '悪化')
    read(s)
    work(s, 'buy', 1)
    assert.ok(!(1 in s.progress))
    assert.ok(!s.extra[1])
  }
})

test('コピーの提案を受けた場合だけ前金と負債が入る', () => {
  for (const accept of [true, false]) {
    const s = ready(8)
    delete s.progress[1]
    assert.equal(encounter(s).deal, 1)
    work(s, 'rest')
    next(s)
    next(s, accept)
    assert.equal(s.cash, 85 + (accept ? 24 : 0))
    assert.equal(1 in s.progress, accept)
  }
})

test('危機当週の改善も有効。次章の会話後に行動できる', () => {
  const s = ready(7)
  s.progress = { 0: 68 }
  work(s, 'fix', 0)
  read(s)
  assert.equal(s.week, 8)
  assert.equal(s.cash, 85)
  assert.equal(s.hp, 82)
})

test('旧基盤だけが残る場合は延長費だけが発生。後日談も変化', () => {
  const s = ready(21)
  s.progress = { 7: 0 }
  work(s, 'rest')
  read(s)
  assert.equal(s.cash, 43)
  assert.equal(s.hp, 100)
  assert.match(JSON.stringify(s.pages), /延長契約/)
  assert.doesNotMatch(JSON.stringify(s.pages), /元社員/)
})

test('最後に引き継ぎを終えれば静かな月曜日', () => {
  const s = ready(21)
  s.progress = { 2: 50 }
  work(s, 'fix', 2)
  assert.ok(s.pages.some((p) => p.who === '腐佐田' && p.face === 1))
  read(s)
  assert.equal(s.pages.at(-1).line, '何も起きなかった。それが、あなたの仕事の成果だった。')
})

test('退職・倒産で打ち切り。危機中に倒産しても次の被害は適用しない', () => {
  const s = ready()
  s.hp = 1
  work(s, 'dev')
  next(s)
  assert.equal(s.pages[0].title, '退職届')
  const last = ready(21)
  last.cash = 40
  work(last, 'rest')
  read(last)
  assert.equal(last.hp, 100)
  assert.equal(last.pages[0].title, '最後の給与明細')
})

test('8種の基準工数と3組の短縮。途中の週数と見積もりが一致する', () => {
  const weeks = [3, 2, 3, 2, 1, 2, 2, 4]
  assert.equal(estimate(ready(), 'fix').hp, -8)
  for (const [id, n] of weeks.entries()) {
    const s = ready()
    for (let i = 0; i < n; i++) {
      s.route[i].event = 3
      assert.equal(effort(s, id).remaining, n - i)
      work(s, 'fix', id)
      read(s)
    }
    assert.ok(!(id in s.progress))
  }
  for (const [first, id] of [
    [3, 1],
    [6, 2],
    [0, 7],
  ]) {
    const s = ready()
    s.route.forEach((r) => (r.event = 3))
    work(s, 'buy', first)
    assert.match(s.pages[0].unlock, /＋100%/)
    read(s)
    for (let i = weeks[id] - 1; i > 0; i--) {
      assert.equal(effort(s, id).remaining, i)
      assert.equal(
        estimate(s, 'buy', id).cash,
        -10 - (i === weeks[id] - 1 ? Math.round(weeks[id] * 11 * 0.75) : i * 11),
      )
      work(s, 'fix', id)
      read(s)
    }
    assert.ok(!(id in s.progress))
  }
})

test('作業途中にコードを整理しても移行は1週だけ短縮', () => {
  const s = ready()
  s.route.forEach((r) => (r.event = 3))
  for (const [action, id] of [
    ['fix', 7],
    ['buy', 0],
    ['fix', 7],
  ]) {
    work(s, action, id)
    read(s)
  }
  assert.equal(s.progress[7], 75)
  assert.equal(effort(s, 7).remaining, 1)
})

test('再取得と悪化を区別し、同じ締め処理で比較', () => {
  const s = ready()
  s.route[0].event = 0
  work(s, 'buy', 1)
  read(s)
  s.route[1].event = 1
  work(s, 'dev')
  read(s)
  work(s, 'buy', 6)
  const r = recap(s)
  assert.deepEqual([r.removed, r.acquired, r.deliveries], [2, 1, 1])
  assert.equal(r.before.sales, 26)
  assert.equal(r.after.sales, 33)
  assert.equal(r.before.damage - r.after.damage, 2)
  assert.equal(s.extra[4], 1)
})

test('回避は到達した判定だけを記録し、再表示しても重複しない', () => {
  const s = ready(7)
  work(s, 'buy', 0)
  assert.equal(recap(s).avoided, 0)
  read(s)
  assert.equal(recap(s).avoided, 1)
  assert.equal(recap(JSON.parse(JSON.stringify(s))).avoided, 1)
  const last = ready(21)
  delete last.progress[2]
  last.cash = 40
  work(last, 'rest')
  read(last)
  assert.equal(recap(last).avoided, 0)
  assert.equal(recap(last).company, '倒産')
})

import { calculate, thisWeek } from './modifiers.mjs'

test('補正は加算し、最後に一度だけ丸めて下限と上限を適用', () => {
  const rates = (...list) => list.map((rate) => ({ rate }))
  assert.equal(calculate(20, rates(25, 20, 15, 30)).value, 38)
  assert.equal(calculate(11, rates(25, 25)).value, 17)
  assert.equal(calculate(40, rates(-120)).value, 0)
  assert.equal(calculate(40, rates(50), 10).value, 10)
})

test('週の開始前に予定が決まり、保存再開で変化せず、週をまたぐと補正が切れる', () => {
  const s = start(() => 0.37)
  assert.ok(s.route.some((r) => !r.notices.length))
  assert.ok(s.route.some((r) => r.notices.length === 2))
  assert.ok(s.route.every((r) => r.notices.length <= 2))
  read(s)
  s.route[0].notices = ['rush', 'order']
  s.route[0].event = 3
  s.route[1].notices = []
  assert.deepEqual(thisWeek(JSON.parse(JSON.stringify(s))), thisWeek(s))
  work(s, 'dev')
  assert.equal(s.pages[0].metrics.damage.parts.at(0).rate, 40)
  read(s)
  assert.deepEqual(thisWeek(s), [])
  assert.ok(!estimate(s, 'dev').metrics.sales.parts.some((x) => x.source === '今週'))
})

test('4行動の見積もりどおりにHP、残金、進捗が変わる', () => {
  for (const [action, id, notices] of [
    ['dev', null, ['rush', 'order']],
    ['fix', 7, ['pair', 'night']],
    ['buy', 7, ['sale']],
    ['rest', null, ['phone']],
  ]) {
    const s = ready()
    delete s.progress[0]
    s.hp = 60
    s.route[0].notices = notices
    const p = estimate(s, action, id)
    if (action === 'fix') {
      assert.equal(p.metrics.advance.rate, 200)
      assert.equal(p.after, 75)
      assert.equal(p.hp, -12)
    }
    if (action === 'buy') assert.equal(p.cash, -30)
    if (action === 'rest') assert.equal(p.hp, 20)
    work(s, action, id)
    assert.equal(s.hp, 60 + p.hp)
    assert.equal(s.cash, 95 + p.cash)
    assert.deepEqual(s.pages[0].metrics, p.metrics)
    if (action === 'fix') assert.equal(s.progress[id], p.after)
    if (action === 'buy') assert.ok(!(id in s.progress))
  }
})

test('横槍で残った追加作業を翌週に片付け、余りを本作業へ', () => {
  const s = ready()
  s.extra[5] = 1
  s.route[0].notices = ['meeting']
  s.route[0].event = 3
  work(s, 'fix', 5)
  assert.equal(s.extra[5], 0.5)
  read(s)
  work(s, 'fix', 5)
  assert.equal(s.extra[5], 0)
  assert.equal(s.progress[5], 25)
})

test('複合危機も資金と体力で突破可能。余力がなければ連鎖で倒産', () => {
  for (const cash of [100, 101, 150]) {
    const s = ready(21)
    s.cash = cash
    s.progress = { 2: 0, 7: 0 }
    assert.deepEqual(cascade(s).hits, [7, 2])
    work(s, 'rest')
    read(s)
    assert.equal(s.cash, cash - 100)
    assert.equal(s.hp, 50)
    assert.equal(recap(s).title, cash === 100 ? '技術的負債の犠牲者' : '資金でつないだ明日')
  }
  const s = ready(21)
  s.progress = { 2: 0 }
  s.hp = 22
  assert.equal(cascade(s), null)
  work(s, 'dev')
  read(s)
  assert.equal(recap(s).title, '技術的負債の犠牲者')
})

test('身を削って生き延びた結末。週の売上特典は入社時比較に入れない', () => {
  const s = ready(21)
  s.progress = { 2: 0 }
  s.route[20].notices = ['order']
  s.hp = 50
  work(s, 'dev')
  read(s)
  assert.equal(recap(s).title, '第二の腐佐田')
  assert.equal(recap(s).after.sales, 33)
  assert.match(JSON.stringify(s.pages), /飯田さんしか/)
})
