import test from 'node:test'
import assert from 'node:assert/strict'
import { start, work, next, estimate, threat, options, respond, recap } from './guild.mjs'
import { calculate, thisWeek } from './modifiers.mjs'

function ready(week = 1) {
  const s = start(() => 0.42)
  s.pages = []
  s.week = week
  s.history = Array.from({ length: week - 1 }, () => ({ action: 'rest' }))
  s.route.forEach((r) => {
    r.notices = []
    r.event = 3
  })
  return s
}
function read(s) {
  for (let i = 0; i < 20 && s.pages.length && !s.pages[0].respond && !s.ended; i++) {
    assert.ok(s.pages[0].line)
    next(s)
  }
}
test('21週の予定と週間イベントの保存・更新', () => {
  const s = start()
  assert.equal(s.route.length, 21)
  assert.ok(s.route.some((r) => !r.notices.length))
  read(s)
  s.route[0].notices = ['order', 'rush']
  s.route[1].notices = []
  assert.deepEqual(thisWeek(JSON.parse(JSON.stringify(s))), thisWeek(s))
  work(s, 'dev')
  read(s)
  assert.equal(s.week, 2)
  assert.deepEqual(thisWeek(s), [])
})
test('割合は加算・最終値で丸める', () => {
  assert.equal(
    calculate(
      20,
      [25, 20, 15, 30].map((rate) => ({ rate })),
    ).value,
    38,
  )
  assert.equal(calculate(40, [{ rate: -200 }]).value, 0)
})
test('3行動の固定費、上限下限と実行値', () => {
  for (const action of ['dev', 'rest', 'fix']) {
    const s = ready()
    s.hp = 99
    s.route[0].notices = ['order', 'break']
    const p = estimate(s, action, 7)
    work(s, action, 7)
    assert.equal(s.hp, 99 + p.hp)
    assert.equal(s.cash, 110 + p.cash)
    assert.equal(p.cash, action === 'dev' ? 42 : -10)
    if (action === 'rest') assert.equal(p.hp, 1)
    if (action === 'fix') assert.equal(s.remaining[7], p.left)
    next(s)
    assert.ok(s.pages[0].line)
  }
  const s = ready()
  s.hp = 2
  s.cash = 4
  const p = estimate(s, 'fix', 0)
  assert.deepEqual([p.hp, p.cash], [-2, -4])
  work(s, 'fix', 0)
  next(s)
  assert.ok(s.ended)
})
test('小数工数を蓄積し、悪化しても改善した分は維持', () => {
  const s = ready()
  s.route[0].event = 0
  work(s, 'fix', 1)
  assert.equal(s.remaining[1], 1.3)
  const before = estimate(s, 'dev').metrics.damage.rate
  read(s)
  assert.equal(s.remaining[1], 2.3)
  assert.equal(estimate(s, 'dev').metrics.damage.rate, before + 15)
  work(s, 'fix', 1)
  assert.equal(s.remaining[1], 1.6)
})
test('共同作業、横槍、正負のシナジー、再発', () => {
  const s = ready()
  s.remaining = { 1: 2, 3: 2 }
  assert.equal(estimate(s, 'dev').metrics.damage.rate, 75)
  s.route[0].notices = ['pair']
  work(s, 'fix', 3)
  read(s)
  assert.ok(!(3 in s.remaining))
  s.route[1].notices = ['meeting']
  assert.equal(estimate(s, 'fix', 1).step, 1.5)
  work(s, 'fix', 1)
  read(s)
  s.route[2].event = 0
  work(s, 'fix', 1)
  assert.ok(!(1 in s.remaining))
  read(s)
  assert.equal(s.remaining[1], 2)
  assert.equal(s.worse[1], undefined)
})
test('全負債を除去しても各章の基本対応が必ず発生', () => {
  for (const [week, base] of [
    [7, 2],
    [14, 3],
    [21, 4],
  ]) {
    const s = ready(week)
    s.remaining = {}
    assert.equal(threat(s).max, base)
    work(s, 'rest')
    assert.equal(s.pages[1].load, base)
    read(s)
    assert.equal(options(s).length, 2)
    assert.equal(s.pages[0].load, base)
    respond(s, 0)
    assert.equal(s.hp, 92)
    if (base > 2) respond(s, 0)
    assert.equal(s.pages[0].load, 0)
  }
})
test('締切当週の改善で追加分を防ぎ、基本対応だけ残る', () => {
  const s = ready(7)
  s.remaining = { 0: 0.5 }
  assert.equal(threat(s).max, 5)
  work(s, 'fix', 0)
  read(s)
  assert.equal(s.pages[0].load, 2)
  respond(s, 1)
  assert.equal(s.cash, 78)
  read(s)
  assert.equal(s.week, 8)
  assert.equal(s.avoided, 3)
})
test('危機に悪化と連鎖が加算。対応中は週を進めず、負債も残る', () => {
  const s = ready(14)
  s.worse[1] = 1
  s.cash = 150
  assert.equal(threat(s).max, 16)
  work(s, 'rest')
  read(s)
  const before = JSON.stringify(s)
  next(s)
  work(s, 'rest')
  assert.equal(JSON.stringify(s), before)
  const first = options(s)[0]
  respond(s, 0)
  assert.equal(s.hp, 100 + first.hp)
  assert.equal(s.pages[0].load, 14)
  assert.ok(options(s)[0].hp < first.hp)
  const cash = s.cash
  respond(s, 1)
  assert.equal(s.cash, cash - 31)
  assert.equal(s.week, 14)
  respond(s, 1)
  respond(s, 1)
  for (let i = 0; i < 3; i++) respond(s, 0)
  assert.deepEqual(s.remaining, JSON.parse(before).remaining)
  read(s)
  assert.equal(s.week, 15)
})
for (const choice of [0, 1]) {
  test('最終危機の突破とゼロ時の敗北 ' + choice, () => {
    for (const lose of [false, true]) {
      const s = ready(21)
      s.remaining = { 7: 3 }
      work(s, 'rest')
      read(s)
      if (lose) s[choice ? 'cash' : 'hp'] = 1
      for (let i = 0; i < 5 && options(s).length; i++) respond(s, choice)
      read(s)
      assert.ok(s.ended)
      assert.equal(s.hp === 0 || s.cash === 0, lose)
      assert.equal(recap(s).left.length, 1)
    }
  })
}
