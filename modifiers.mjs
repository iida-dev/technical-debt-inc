import { debts } from './content.mjs'

// 同じ週に二つまで。空の週を含む7枚を章ごとにシャッフルする。
export const notices = {
  order: ['大口の追加発注', 'dev', 'sales', 50],
  rush: ['金田の即納宣言', 'dev', 'damage', 50],
  pair: ['腐佐田と二人三脚', 'fix', 'advance', 100],
  meeting: ['金田の長い朝礼', 'fix', 'advance', -50],
  night: ['深夜の保守枠', 'fix', 'damage', 50],
  tea: ['腐佐田の差し入れ', 'fix', 'damage', -50],
  focus: ['金田の出張', 'fix', 'advance', 50],
  audit: ['決算前の呼び出し', 'fix', 'damage', 25],
  break: ['待望の三連休', 'rest', 'heal', 60],
  phone: ['休日の顧客電話', 'rest', 'heal', -35],
}
export function calendar(shuffle) {
  const good = shuffle(['order', 'pair', 'focus', 'break', 'tea'])
  const bad = shuffle(['rush', 'meeting', 'audit', 'phone', 'night'])
  return shuffle([
    [],
    [good[0]],
    [bad[0]],
    [good[1], bad[1]],
    [good[2], bad[2]],
    [good[3], bad[3]],
    [bad[4]],
  ])
}
export const thisWeek = (s) => (s.route[s.week - 1].notices || []).map((key) => notices[key])

export function calculate(base, parts, limit = Infinity) {
  const rate = parts.reduce((sum, p) => sum + p.rate, 0)
  const value = Math.min(limit, Math.max(0, Math.round((base * (100 + rate)) / 100)))
  return { base, parts, rate, value }
}

export function effort(s, id) {
  const source = debts[id].fasterWith
  const canSave = source != null && !s.credited?.[id]
  return { canSave, faster: canSave && !(source in s.remaining) }
}
export const initial = () => Object.fromEntries(debts.map((d, id) => [id, d.units]))
export const total = (s, id) => debts[id].units + (s.worse[id] || 0)
export const penalty = (s, id) => 15 * (s.worse[id] || 0)

export function estimate(s, action, id, week = thisWeek(s)) {
  const hits = new Set()
  const metrics = {}
  const parts = {}
  function add(key, name, rate, source) {
    ;(parts[key] ??= []).push({ name, rate, source })
  }
  for (const [name, type, key, rate] of week) if (type === action) add(key, name, rate, '今週')
  function metric(key, base, limit) {
    const m = calculate(base, parts[key] || [], limit)
    metrics[key] = m
    return m.value
  }
  function debt(i, key, rate, other) {
    if (!(i in s.remaining) || (other != null && !(other in s.remaining))) return
    hits.add(i)
    if (other == null && s.worse[i])
      add(key, debts[i].name + 'の悪化', Math.sign(rate) * penalty(s, i), '悪化')
    if (other != null) hits.add(other)
    const name = debts[i].name + (other == null ? '' : ' × ' + debts[other].name)
    add(key, name, rate, other == null ? '負債' : '連鎖')
  }
  let hp = 0,
    cash = -weekly,
    step = 0,
    done = false,
    left
  if (action === 'dev') {
    debt(0, 'damage', 20)
    debt(0, 'damage', 20, 6)
    debt(1, 'damage', 20)
    debt(1, 'damage', 30, 3)
    debt(2, 'sales', -20)
    debt(3, 'damage', 25)
    debt(4, 'damage', 25)
    debt(5, 'damage', 20)
    debt(5, 'damage', 20, 7)
    debt(7, 'damage', 25)
    hp = -metric('damage', 9)
    cash += metric('sales', 44)
  } else if (action === 'rest') {
    debt(2, 'heal', -15)
    debt(5, 'heal', -15)
    hp = metric('heal', 40, 100 - s.hp)
  } else if (action === 'fix') {
    debt(3, 'damage', 25)
    debt(0, 'advance', -15)
    debt(6, 'advance', -15)
    hp = -metric('damage', 6)
    if (id != null && effort(s, id).faster)
      add('advance', debts[debts[id].fasterWith].name + 'を除去', 100, '改善')
    // 100分の1工数単位の整数で計算し、差し引いた後で工数に戻す。
    const available = metric('advance', 100)
    const before = id == null ? available : Math.round(s.remaining[id] * 100)
    step = Math.min(available, before) / 100
    metrics.advance.base = 1
    metrics.advance.value = step
    left = Math.max(0, before - available) / 100
    done = id != null && left === 0
  } else throw Error('unknown action')
  return {
    hp: Math.max(-s.hp, hp),
    cash: Math.max(-s.cash, cash),
    hits: [...hits],
    metrics,
    step,
    done,
    left,
  }
}
export const weekly = 10
