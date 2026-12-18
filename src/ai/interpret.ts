import type { Criteria, Tag } from '../types'

export const modelId = 'Qwen3-0.6B-q4f16_1-MLC'

const people = { solo: 'ひとり', friends: '友だち', unknown: null } as const
const goals = {
  quiet: '静か', refresh: 'リフレッシュ', meal: 'お腹すいた', sweets: '甘いもの',
  indoor: '雨の日', photo: '写真', relax: 'のんびり', unknown: null,
} as const

export const instructions = `Convert a Japanese user's request into JSON. Choose the closest activity they want. Do not guess missing fields.
with: solo (ひとり/一人/1人), friends (友達/友人/二人), unknown
goal: quiet (静か、読書), refresh (気分転換、散歩), meal (お腹すいた、腹ごしらえ、ご飯), sweets (ケーキ、おやつ), indoor (雨、屋内), photo (撮影), relax (のんびり、休憩), unknown
yen: max budget in yen, 0 if free, null if missing
minutes: time limit in minutes, null if missing
Examples:
雨だから室内がいい → {"with":"unknown","goal":"indoor","yen":null,"minutes":null}
友達とパフェが食べたい → {"with":"friends","goal":"sweets","yen":null,"minutes":null}
1人でランチ、700円以下 → {"with":"solo","goal":"meal","yen":700,"minutes":null}
静かな所で読書したい → {"with":"unknown","goal":"quiet","yen":null,"minutes":null}
お金をかけずに散歩でもしよう → {"with":"unknown","goal":"refresh","yen":0,"minutes":null}
ひとりでゆっくりしたい → {"with":"solo","goal":"relax","yen":null,"minutes":null}
20分だけ → {"with":"unknown","goal":"unknown","yen":null,"minutes":20}
外でリフレッシュしたい → {"with":"unknown","goal":"refresh","yen":null,"minutes":null}
友人と食事したい → {"with":"friends","goal":"meal","yen":null,"minutes":null}
おまかせ → {"with":"unknown","goal":"unknown","yen":null,"minutes":null}`

const amount = { type: ['integer', 'null'] }
export const schema = JSON.stringify({
  type: 'object',
  properties: {
    with: { type: 'string', enum: Object.keys(people) },
    goal: { type: 'string', enum: Object.keys(goals) },
    yen: amount,
    minutes: amount,
  },
  additionalProperties: false,
  required: ['with', 'goal', 'yen', 'minutes'],
})

type Extraction = {
  with: keyof typeof people
  goal: keyof typeof goals
  yen: number | null
  minutes: number | null
}

export type ModelMessage =
  | { type: 'progress'; percent: number; loading: boolean }
  | { type: 'inferring' }
  | { type: 'result'; criteria: Criteria }
  | { type: 'error'; stage?: 'loading' | 'inference' | 'timeout' }

// 小型モデルが例文の数字を補うことがある。金額や時間は本文から裏付けられる値に限定。
function verifyAmounts(input: string, result: Extraction) {
  const text = input.normalize('NFKC').replace(/[,\s]/g, '')
  const free = /無料|タダ|ただで|お?金を(使わ|かけな|かけず)|お?金なし/.test(text)
  const price = text.match(/(\d+)円|[¥￥](\d+)|予算(?:は|が)?(\d+)/)
  const yen = price && Number(price[1] ?? price[2] ?? price[3])
  const hours = text.match(/(\d+(?:\.\d+)?)時間(半)?/)
  const mins = text.match(/(\d+)分/)
  const duration = (hours ? Number(hours[1]) * 60 + (hours[2] ? 30 : 0) : 0) + Number(mins?.[1] ?? 0)
  let budget = free ? 0 : yen
  if (budget === null && /[一二三四五六七八九十百千万]円/.test(text)) budget = result.yen
  let minutes = duration || null
  if (!minutes && /[一二三四五六七八九十半](?:分間?|時間)/.test(text)) minutes = result.minutes
  return {
    budget: budget !== null && Number.isInteger(budget) && budget >= 0 && budget <= 99999 ? budget : null,
    minutes: minutes && Number.isInteger(minutes) && minutes > 0 && minutes <= 1440 ? minutes : null,
  }
}

export function interpret(input: string, raw: string): Criteria {
  const result: Extraction = JSON.parse(raw.replace(/^\s*<think>\s*<\/think>\s*/, ''))
  if (!result || !Object.hasOwn(people, result.with) || !Object.hasOwn(goals, result.goal)
      || ![result.yen, result.minutes].every(n => n === null || Number.isInteger(n))) {
    throw new Error('AIの出力形式を確認できませんでした')
  }
  const tags: Tag[] = []
  const person = people[result.with]
  const mood = goals[result.goal]
  // 数値しか指定されていないときの気分や同行者の補完を抑える。
  const onlyLimits = /^(?:今日|予算|時間|は|あと|だけ|まで|以内|で|しかない|くらい|約|円|分|半|、|。|[\s\d,])+$/u.test(input.normalize('NFKC'))
  if (person && !onlyLimits) tags.push(person)
  if (mood && !onlyLimits) tags.push(mood)
  return { tags, ...verifyAmounts(input, result) }
}
