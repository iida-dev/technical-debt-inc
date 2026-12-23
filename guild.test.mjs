import test from 'node:test'
import assert from 'node:assert/strict'
import { start, effort, recap, work, next, estimate, held, encounter } from './guild.mjs'

function ready(week = 1) {
  const s = start(() => 0.42)
  s.pages = []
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
  assert.equal(estimate(s, 'dev').hp, -17)
  work(s, 'fix', 3)
  assert.equal(s.progress[3], 50)
  assert.equal(s.week, 1)
  read(s)
  work(s, 'fix', 3)
  assert.deepEqual(held(s), [1])
  assert.equal(estimate(s, 'dev').hp, -9)
  assert.equal(s.pages[0].face, 1)
})

test('設備投資は固定費と費用を払って一度で除去。資金不足なら未実行', () => {
  const s = ready()
  s.cash = 30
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
  s.progress = { 0: 50 }
  work(s, 'fix', 0)
  read(s)
  assert.equal(s.week, 8)
  assert.equal(s.cash, 85)
  assert.equal(s.hp, 83)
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
  assert.equal(estimate(ready(), 'fix').hp, -7)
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
    assert.match(s.pages[0].unlock, /1週短縮/)
    read(s)
    for (let i = weeks[id] - 1; i > 0; i--) {
      assert.equal(effort(s, id).remaining, i)
      assert.equal(estimate(s, 'buy', id).cash, -10 - i * 10)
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
  assert.equal(r.after.sales, 32)
  assert.equal(r.before.damage - r.after.damage, 3)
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
