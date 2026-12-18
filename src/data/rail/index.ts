import east from './stations-east.json' with { type: 'json' }
import west from './stations-west.json' with { type: 'json' }
import lineRows from './lines.json' with { type: 'json' }
import type { Line, Station } from '../../types'

export const databaseUrl = 'https://github.com/Seo-4d696b75/station_database/tree/v20261130'
export const mlitUrl = 'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html'
export const railDate = '2026-12-18'

export const regions = [
  ['北海道・東北', '北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県'],
  ['関東', '茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県'],
  ['中部', '新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県'],
  ['近畿', '三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県'],
  ['中国・四国', '鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県'],
  ['九州・沖縄', '福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県'],
]
export const prefectures = ['', ...regions.flatMap(([, list]) => list.split(' '))]

// 生成元は scripts/rail/build.py。同じ駅が別路線では異なる駅番号になるので別々に読み込む。
type StationRow = [string, string, string, number, number, number, string?]
type LineRow = Pick<Line, 'id' | 'name' | 'operator' | 'color' | 'search'>
  & Partial<Pick<Line, 'shortName' | 'note' | 'sourceUrl' | 'circle' | 'tracks' | 'oneWay' | 'ends'>>
  & { stops: string[][]; restrictions?: Record<number, string | undefined> }

export const stationMap = new Map<string, Station>()
for (const [id, name, kana, prefecture, lat, lng, alias] of [...east, ...west] as StationRow[]) {
  stationMap.set(id, { id, name, kana, prefecture, lat, lng, alias, code: '' })
}

export const lines: Line[] = (lineRows as LineRow[]).map(({ stops, restrictions, ...row }) => {
  const stations = stops.map(([id, code], index) => {
    const station = stationMap.get(id)!
    if (!station.code && code) station.code = code
    return { ...station, code, restriction: restrictions?.[index] }
  })
  return {
    shortName: row.name.replace(/^JR/, ''), note: '', checkedAt: railDate, sourceUrl: databaseUrl,
    ...row, loop: !!row.circle, stations,
  }
})

export const stations = [...stationMap.values()]
export const featuredStations = stations.filter(s => !s.id.startsWith('s'))
export const lineMap = new Map(lines.map(line => [line.id, line]))
export const selectable = new Set(lines.flatMap(line => line.stations.filter(s => !s.restriction).map(s => s.id)))
export const catalogLabel = `全国${stations.length.toLocaleString('ja-JP')}駅・${lines.length}路線／系統`
