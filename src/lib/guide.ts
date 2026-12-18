import { spots } from '../data'
import { databaseUrl, mlitUrl, prefectures, railDate, stationMap } from '../data/rail'
import placeRows from '../data/rail/places.json' with { type: 'json' }
import type { Genre, MapSpot, Spot, Station, Tag } from '../types'
import { closed, published } from './calendar'
import { stationLabel } from './route'

export const placesUrl = 'https://docs.overturemaps.org/guides/places/'
const suggestions = {
  park: ['散歩', '園内をひと回りして、季節の色を一つ探してみよう。', 'リフレッシュ', '写真', 'のんびり'],
  plaza: ['散歩', '広場から街を眺めて、気になる通りを一つ歩いてみよう。', 'リフレッシュ', 'のんびり'],
  garden: ['散歩', '季節の草花の中から、好きな一色を探して歩こう。', 'リフレッシュ', '写真', 'のんびり'],
  view: ['散歩', 'ひと息ついて、いつもと違う角度から街を眺めてみよう。', '写真', 'リフレッシュ'],
  bookstore: ['買い物', '普段は通らない棚に寄って、表紙が気になる一冊を探そう。', 'のんびり', '雨の日'],
  cafe: ['カフェ', '気になる飲み物を一つ選んで、帰り道にひと息。', 'のんびり', 'リフレッシュ'],
  museum: ['学び', 'ひとつの展示に注目して、知らなかったことを持ち帰ろう。', '雨の日', 'のんびり'],
  gallery: ['アート', '今日の気分に合う作品を一つ見つけてみよう。', '雨の日', 'のんびり'],
  library: ['学び', '気になる本を一冊手に取って、最初の数ページを読んでみよう。', '静か', '雨の日', 'のんびり'],
} satisfies Record<string, [Genre, string, ...Tag[]]>

type Place = [string, string, keyof typeof suggestions, string, number, number]
const byStation = new Map((placeRows as Place[]).map(row => [row[0], row]))
const byId = new Map<string, Spot>(spots.map(s => [s.id, s]))
const curated = new Map<string, Spot[]>()
for (const spot of spots) {
  if (!curated.has(spot.stationId)) curated.set(spot.stationId, [])
  curated.get(spot.stationId)!.push(spot)
}

function distance(st: Station, lat: number, lng: number) {
  const meters = 111195 * Math.hypot(st.lat - lat, (st.lng - lng) * Math.cos(st.lat * Math.PI / 180))
  return Math.max(10, Math.round(meters / 10) * 10)
}

function mapSpot(st: Station, place?: Place): MapSpot {
  const common = {
    stationId: st.id, closedDays: [], checkedAt: railDate, walkMinutes: null, stayMinutes: null,
    priceYen: null, priceNote: '料金は未確認です。', hours: '営業日時は未確認です。', discount: null,
    exit: '出口・徒歩経路は地図でご確認ください。',
  }
  if (place) {
    const [, key, category, name, lat, lng] = place
    const [genre, action, ...tags] = suggestions[category]
    return {
      ...common, id: `place-${st.id}-${key}`, kind: 'place', name, genre, action,
      tags: ['ひとり', '友だち', ...tags], sourceUrl: placesUrl,
      distance: distance(st, lat, lng), mapQuery: `${lat},${lng}`,
    }
  }
  return {
    ...common, id: `walk-${st.id}`, kind: 'station', genre: '散歩', name: `${stationLabel(st.id)}の周辺を探す`,
    action: '駅の周辺地図を開いて、公園やカフェから気になる場所を探しましょう。',
    tags: ['ひとり', '友だち', 'リフレッシュ', 'のんびり'],
    sourceUrl: st.id.startsWith('sc') ? mlitUrl : databaseUrl, mapQuery: `${st.lat},${st.lng}`,
  }
}

// データ全件を毎回走査せず、選択区間や保存先で必要になった駅だけを組み立てる。
function guide(st: Station, stationOnly = false): MapSpot {
  const place = stationOnly ? undefined : byStation.get(st.id)
  const id = place ? `place-${st.id}-${place[1]}` : `walk-${st.id}`
  const found = byId.get(id)
  if (found && (found.kind === 'station' || found.kind === 'place')) return found
  const result = mapSpot(st, place)
  byId.set(id, result)
  return result
}

export function forSection(section: Station[], date: string): Spot[] {
  return section.flatMap(st => {
    const choices = curated.get(st.id)?.filter(s => published(s, date))
    if (!choices?.length) return [guide(st)]
    // 閉館と分かっている施設を、地図データの別名で再び薦めない。
    if (choices.every(s => closed(s, date))) return [...choices, guide(st, true)]
    return choices
  })
}

export function savedSpot(id: string, date: string): Spot | undefined {
  const found = byId.get(id)
  if (found) return published(found, date) ? found : undefined
  const [, sid] = /^(?:place|walk)-([a-zA-Z0-9]+)(?:-|$)/.exec(id) ?? []
  const station = stationMap.get(sid)
  if (!station) return
  const candidate = guide(station, id.startsWith('walk-'))
  if (candidate.id === id) return candidate
}

export function nearQuery(id: string, term: string) {
  const st = stationMap.get(id)!
  return `${prefectures[st.prefecture]} ${stationLabel(st.id)} 周辺 ${term}`
}
