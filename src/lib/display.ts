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
