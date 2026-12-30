export const genres = ['散歩', 'カフェ', 'グルメ', 'アート', '買い物', '学び'] as const
export const companions = ['ひとり', '友だち'] as const
export const moods = ['静か', 'リフレッシュ', 'お腹すいた', '甘いもの', '雨の日', '写真', 'のんびり'] as const
export const tags = [...companions, ...moods] as const
export type Genre = typeof genres[number]
export type Tag = typeof tags[number]
// スポットカードの天気表示。データで指定しない場合は表示側で仮判定する。
export type WeatherFit = 'rain-ok' | 'sunny'

// id はスタンプやスポットで共有し、code は選択した路線の駅番号。
export type Station = {
  id: string
  code: string
  name: string
  kana: string
  prefecture: number
  lat: number
  lng: number
  alias?: string
  restriction?: string
}
export type Line = {
  id: string
  operator: string
  name: string
  shortName: string
  color: string
  search: string
  loop?: boolean
  circle?: string[]
  tracks?: number[][]
  oneWay?: number[][]
  ends?: number[]
  note: string
  sourceUrl: string
  checkedAt: string
  stations: Station[]
}
export type Direction = 'inner' | 'outer'
export type Leg = { lineId: string; from: string; to: string; direction?: Direction; via?: string }
// 旧版の1路線の保存形式を維持。複数区間では lineId は最初の路線、from/to は全体の両端。
export type Route = Leg & { sample: boolean; legs?: Leg[] }

type SpotBase = {
  id: string
  stationId: string
  name: string
  genre: Genre
  action: string
  exit: string
  walkEstimate?: boolean
  priceYen: number | null
  priceNote: string
  hours: string
  closedDays: number[]
  closedWeeks?: { day: number; weeks: number[] }[]
  closedDates?: string[]
  openDates?: string[]
  closedRanges?: { from: string; until: string }[]
  validFrom?: string
  validUntil?: string
  discount: string | null
  weather?: WeatherFit
  tags: Tag[]
  sourceUrl: string
  additionalUrls?: string[]
  mapQuery?: string
  checkedAt: string
}

export type ReviewedSpot = SpotBase & {
  kind?: 'reviewed'
  walkMinutes: number
  stayMinutes: number
}

// 地図から抽出した目印と駅周辺の案内は、料金と往復時間の絞り込みから必ず外す。
export type MapSpot = SpotBase & {
  kind: 'place' | 'station'
  walkMinutes: null
  stayMinutes: null
  priceYen: null
  discount: null
  distance?: number
}
export type Spot = ReviewedSpot | MapSpot

export type Criteria = { budget: number | null; minutes: number | null; tags: Tag[] }
export type Visit = { stationId: string; spotId: string; date: string }
// recent は後から足した項目なので、旧保存データには無くてもよい。
export type Notebook = { route: Route | null; favorites: string[]; visits: Visit[]; recent?: string[] }
