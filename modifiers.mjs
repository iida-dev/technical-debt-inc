import { debts } from './content.mjs'

// 同じ週に二つまで。空の週を含む7枚を章ごとにシャッフルする。
export const notices = {
  order: ['大口の追加発注', 'dev', 'sales', 50],
  rush: ['金田の即納宣言', 'dev', 'damage', 40],
  pair: ['腐佐田と二人三脚', 'fix', 'advance', 100],
  meeting: ['金田の長い朝礼', 'fix', 'advance', -50],
  night: ['深夜の保守枠', 'fix', 'damage', 50],
  tea: ['腐佐田の差し入れ', 'fix', 'damage', -50],
  sale: ['決算セール', 'buy', 'cost', -30],
  yen: ['円安で機材高騰', 'buy', 'cost', 30],
  break: ['待望の三連休', 'rest', 'heal', 50],
  phone: ['休日の顧客電話', 'rest', 'heal', -50],
}
export function calendar(shuffle) {
  const good = shuffle(['order', 'pair', 'sale', 'break', 'tea'])
  const bad = shuffle(['rush', 'meeting', 'yen', 'phone', 'night'])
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

// 通常週に必要な工数。短縮は対象ごとの最初の一回のみ。
export function effort(s, id) {
  const { weeks, fasterWith } = debts[id]
  const base = Math.ceil(100 / weeks)
  const extra = s.extra[id] || 0
  const left = 100 - s.progress[id] + extra * base
  const normal = Math.ceil(left / base)
  const canSave = fasterWith != null && !s.credited?.[id] && normal > 1
  const faster = canSave && !(fasterWith in s.progress)
  return { base, left, extra, canSave, faster, remaining: normal - Number(faster), price: normal * 11 }
}

export function estimate(s, action, id, job = s.route[s.week - 1].job, week = thisWeek(s)) {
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
    if (!(i in s.progress) || (other != null && !(other in s.progress))) return
    hits.add(i)
    if (other != null) hits.add(other)
    const name = debts[i].name + (other == null ? '' : ' × ' + debts[other].name)
    add(key, name, rate, other == null ? '負債' : '連鎖')
  }
  let hp = 0,
    cash = -weekly,
    step = 0,
    done = false,
    after,
    extraAfter
  if (action === 'dev') {
    debt(0, 'damage', 25)
    debt(0, 'damage', 25, 6)
    debt(1, 'damage', 20)
    debt(1, 'damage', 35, 3)
    debt(3, 'damage', 30)
    debt(5, 'damage', 25)
    debt(5, 'damage', 25, 7)
    debt(6, 'sales', -15)
    if (job === 0) debt(2, 'sales', -25)
    if (job === 1) debt(4, 'damage', 60)
    if (job === 2) debt(7, 'damage', 60)
    hp = -metric('damage', 11)
    cash += metric('sales', 44)
  } else if (action === 'rest') {
    hp = metric('heal', 40, 100 - s.hp)
  } else if (action === 'fix' || action === 'buy') {
    if (action === 'fix') hp = -metric('damage', 8)
    if (id != null) {
      const e = effort(s, id)
      if (e.faster)
        add(
          action === 'fix' ? 'advance' : 'cost',
          debts[debts[id].fasterWith].name + 'を除去',
          action === 'fix' ? 100 : -25,
          '改善',
        )
      if (action === 'buy') {
        cash -= metric('cost', e.price)
        step = e.left
      } else step = metric('advance', e.base, e.left)
      // 追加作業を先に片づけ、余った進捗は本作業へ回す。
      const rest = e.left - step
      extraAfter = Math.max(0, rest - 100) / e.base
      after = Math.max(0, 100 - rest)
      done = rest === 0
    }
  } else throw Error('unknown action')
  return { hp, cash, hits: [...hits], metrics, step, done, after, extraAfter }
}
export const weekly = 10
