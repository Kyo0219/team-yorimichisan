import { closed } from './calendar'
import type { Spot, WeatherFit } from '../types'

// 「未確認」だけの行は、詳細画面で大事な情報の邪魔になるので表示しない。
// 「年末年始は要確認」のように、ほかの案内と一緒にある注意書きは残す。
export function isUnconfirmedInfo(value: string | null | undefined) {
  if (!value?.trim()) return true
  const text = value.trim().replace(/[。．.]$/, '')
  return /^(特典情報は|営業日時は|営業案内は|学割は)?(未確認です|未確認|記載はありません|記載なし|情報はありません|不明です|不明|なし|-|―)$/.test(text)
}

const outdoorWords = [
  '公園', '庭園', '広場', '並木', '遊歩道', '散策路', '緑道', '河川敷', '橋', '坂',
  '神社', '寺', '屋外', '外苑', '森', '川沿い', '展望テラス', 'デッキ',
]

// データで weather を指定すれば、その判定を最優先する。
// 指定がない既存スポットは、雨の日タグとジャンル・名前から仮判定する。
export function weatherFor(spot: Pick<Spot, 'genre' | 'name' | 'action' | 'tags' | 'weather'>): WeatherFit {
  if (spot.weather) return spot.weather
  if (spot.tags.includes('雨の日')) return 'rain-ok'
  if (spot.genre === '散歩') return 'sunny'
  const text = `${spot.name} ${spot.action}`
  return outdoorWords.some(word => text.includes(word)) ? 'sunny' : 'rain-ok'
}

export const weatherLabel: Record<WeatherFit, string> = {
  'rain-ok': '雨OK',
  sunny: '晴れ推奨',
}

// 「さがす」の並び替え。徒歩・時間・料金が未確認の地図候補は、どの順でも後ろに置く。
export type SpotSort = 'recommended' | 'walk' | 'minutes' | 'price'
export const spotSorts: { value: SpotSort; label: string }[] = [
  { value: 'recommended', label: '駅の順' },
  { value: 'walk', label: '徒歩が近い順' },
  { value: 'minutes', label: '短時間順' },
  { value: 'price', label: '安い順' },
]

function sortValue(spot: Spot, sort: SpotSort) {
  if (sort === 'walk') return spot.walkMinutes
  if (sort === 'minutes') return spot.walkMinutes === null ? null : spot.walkMinutes * 2 + spot.stayMinutes
  if (sort === 'price') return spot.priceYen
  return null
}

export function sortSpots(spots: Spot[], sort: SpotSort) {
  if (sort === 'recommended') return spots
  return spots
    .map((spot, index) => ({ spot, index, value: sortValue(spot, sort) }))
    .sort((a, b) =>
      (a.value === null ? 1 : 0) - (b.value === null ? 1 : 0)
      || (a.value ?? 0) - (b.value ?? 0)
      || a.index - b.index)
    .map(({ spot }) => spot)
}

// よく使う条件だけを1タップで足せるクイック絞り込み。複数選ぶと「すべて満たす」になる。
export type QuickFilter = 'rain-ok' | 'budget' | 'short' | 'open'
export const quickFilters: { value: QuickFilter; label: string }[] = [
  { value: 'rain-ok', label: '雨OK' },
  { value: 'budget', label: '500円以下' },
  { value: 'short', label: '30分以内' },
  { value: 'open', label: '本日休みでない' },
]

export function matchesQuickFilters(spot: Spot, filters: QuickFilter[], date: string) {
  return filters.every(filter => {
    if (filter === 'rain-ok') return weatherFor(spot) === 'rain-ok'
    if (filter === 'budget') return spot.priceYen !== null && spot.priceYen <= 500
    if (filter === 'short') return spot.walkMinutes !== null && spot.walkMinutes * 2 + spot.stayMinutes <= 30
    return !closed(spot, date)
  })
}

// 友だちに送る短い紹介文。料金や時間が未確認の候補では、その項目を書かない。
export function spotShareText(spot: Spot, station: string) {
  const facts = spot.walkMinutes === null
    ? [spot.genre, weatherLabel[weatherFor(spot)]]
    : [
        spot.walkMinutes ? `徒歩約${spot.walkMinutes}分` : '駅直結',
        `合計約${spot.walkMinutes * 2 + spot.stayMinutes}分`,
        spot.priceYen === null ? '料金要確認' : spot.priceYen === 0 ? '無料' : `${spot.priceYen.toLocaleString('ja-JP')}円`,
        weatherLabel[weatherFor(spot)],
      ]
  return `よりみち候補：${spot.name}（${station}・${spot.genre}）\n${facts.join('／')}\n${spot.action}`
}
