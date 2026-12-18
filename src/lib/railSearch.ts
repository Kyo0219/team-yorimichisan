import { lines, prefectures, stations } from '../data/rail'
import type { Line, Station } from '../types'

// 検索用だけを正規化する。正式な表記や、同名駅を区別するIDは変更しない。
export function normalizeRail(text: string) {
  return text.normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[ゖゕ]/g, 'け').replace(/っ/g, 'つ')
    .replace(/[一二三四五六七八九](?=丁目)/g, c => String('一二三四五六七八九'.indexOf(c) + 1))
    .replace(/遙/g, '遥').replace(/祗/g, '祇').replace(/曾/g, '曽').replace(/鴬/g, '鶯')
    .replace(/[・･\s()「」〈〉\-〜~／/]/gu, '')
}

type Item = { station: Station; terms: string[] }
type SearchLine = { line: Line; terms: string[]; stops: Item[] }
export type LineHit = { line: Line; matches: Station[]; score: number }

let index: SearchLine[] | undefined
const stationTerms = new Set<string>()

const aliases: Record<string, string> = {
  JY28: 'モノレール浜松町', s9961817: '我孫子', s9980609: '大手町駅前',
  s9992012: '東多良木', s9992003: '川村', sc009432: 'ラクテンチ下', sc009433: 'ラクテンチ上',
}

function createIndex(): SearchLine[] {
  const keys = new Map(stations.map(st => {
    // 「浦安(千葉)」の括弧内が千葉駅を検索したときに一致しないよう、県名は絞り込みに使う。
    const terms = [st.name, st.kana, aliases[st.id] ?? ''].map(normalizeRail).filter(Boolean)
    for (const term of terms) stationTerms.add(term)
    return [st.id, terms] as const
  }))
  return lines.map(line => ({
    line,
    terms: [line.name, line.shortName, line.operator, ...line.search.split(' '),
      line.name.replace(/^(JR|東京メトロ|OsakaMetro)/, '')].map(normalizeRail).filter(Boolean),
    stops: line.stations.map(station => ({
      station, terms: [...keys.get(station.id)!, normalizeRail(station.code)],
    })),
  }))
}

function rank(terms: string[], query: string) {
  let best = Infinity
  for (const term of terms) {
    if (term === query) return 0
    if (term.startsWith(query)) best = 1
    else if (best > 1 && term.includes(query)) best = 2
  }
  return best
}

// 例「横浜」「とうよこせん」「新宿 八王子」。2駅を指定した場合も同一路線内だけで検索する。
export function searchLines(query: string, prefecture = 0): LineHit[] {
  index ??= createIndex()
  const words = query.trim().split(/[\s→〜～]+/u).filter(Boolean).slice(0, 5)
  // 2駅が実在する場合は「大阪」を「新大阪」などの別駅で代用しない。
  const targets = words.map(input => {
    const word = normalizeRail(input)
    const short = word.length > 1 && word.endsWith('駅') ? word.slice(0, -1) : word
    const exact = stationTerms.has(word) || stationTerms.has(short)
    return { input, word, short, requireStation: exact && (words.length > 1 || word.endsWith('駅')) }
  }).filter(t => t.word)
  const results: LineHit[] = []
  for (const { line, terms, stops } of index) {
    if (prefecture && !stops.some(s => s.station.prefecture === prefecture)) continue
    let score = 0
    const matches: Station[] = []
    for (const { input, word, short, requireStation } of targets) {
      let best = requireStation ? Infinity : rank(terms, word) * 3 + 2
      let match: Station | undefined
      for (const { station, terms: keys } of stops) {
        if (prefecture && !matches.length && station.prefecture !== prefecture) continue
        const exact = keys.includes(word) || keys.includes(short)
        if (requireStation && !exact) continue
        // 「広島駅」と「広島」、「なんば」と「難波」があるので、表記の一致を最優先する。
        const candidate = station.name === input ? 0 : exact ? 1 : rank(keys, short) * 3
        if (candidate < best) {
          best = candidate
          match = station
          if (best === 0) break
        }
      }
      if (!Number.isFinite(best)) { score = Infinity; break }
      if (match && !matches.includes(match)) matches.push(match)
      score += best
    }
    if (targets.length === 2 && targets.every(t => t.requireStation) && matches.length !== 2) continue
    if (Number.isFinite(score)) results.push({ line, score, matches })
  }
  return results.sort((a, b) => a.score - b.score)
}

export function hitLabel(hit: LineHit) {
  return hit.matches.map(s => `${s.name}（${prefectures[s.prefecture]}${s.restriction ? '・' + s.restriction : ''}）`).join(' → ')
}

type StationHit = { station: Station; score: number }
let stationIndex: { station: Station; keys: string[]; count: number }[] | undefined

function indexStations() {
  const records = new Map(stations.map(station => [
    station.id, { station, keys: [station.name, station.kana, aliases[station.id] ?? ''].map(normalizeRail), count: 0 },
  ]))
  for (const line of lines) {
    for (const stop of line.stations) {
      const record = records.get(stop.id)!
      if (stop.code) record.keys.push(normalizeRail(stop.code))
      if (!stop.restriction) record.count++
    }
  }
  return [...records.values()]
}

// 例「なかの」「中野駅」「JY15」。同名駅をひとつにまとめず、選択時は駅IDを使う。
export function searchStations(text: string): StationHit[] {
  const query = normalizeRail(text)
  if (!query) return []
  stationIndex ??= indexStations()
  const key = query.length > 1 ? query.replace(/駅$/, '') : query
  return stationIndex.flatMap(({ station, keys, count }) => {
    const score = station.name === text.trim() ? 0
      : keys.includes(query) ? 1 : keys.includes(key) ? 2 : rank(keys, key) + 2
    return Number.isFinite(score) ? [{ station, score, count }] : []
  }).sort((a, b) => a.score - b.score || b.count - a.count || a.station.name.length - b.station.name.length)
}

// 候補をクリックせず入力を確定した場合、完全一致が1駅ならその駅を使う。
export function exactStation(text: string) {
  const [first, second] = searchStations(text)
  return first && first.score <= 2 && first.score !== second?.score ? first.station : undefined
}
