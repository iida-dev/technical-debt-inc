import test from 'node:test'
import assert from 'node:assert/strict'
import { start, work, next, estimate, held, encounter } from './guild.mjs'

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

test('重複コードとテスト不在が重なると修正漏れ。任意の負債を2回で除去', () => {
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
  s.cash = 36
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
    assert.equal(1 in s.progress, before === 0)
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
