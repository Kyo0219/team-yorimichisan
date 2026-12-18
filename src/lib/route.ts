import { lineMap, stationMap } from '../data/rail'
import { canTransfer, maxTransfers } from './transfers'
import type { Direction, Leg, Line, Route, Station } from '../types'

export { lines, stations } from '../data/rail'

export const sample: Route = { lineId: 'tokyo-tozai', from: 'T03', to: 'T09', sample: true }
export const yamanote: Route = { lineId: 'jr-yamanote', from: 'JY20', to: 'JY13', direction: 'outer', sample: false }

export function stationName(id: string) {
  return stationMap.get(id)?.name ?? id
}

export function stationLabel(id: string) {
  const name = stationName(id)
  return /駅(前)?$|ステーション$|停留場$/.test(name) ? name : name + '駅'
}

export function lineOf(id: string) {
  return lineMap.get(id)
}

export function directionName(line: Line, direction: Direction) {
  return line.circle?.[direction === 'inner' ? 0 : 1]
}

function ends(line: Line) {
  const [first, last] = line.ends ?? [0, line.stations.length - 1]
  const valid = (s: Station) => !s.restriction
  const start = line.stations[first]
  const end = line.stations[last]
  return [
    valid(start) ? start : line.stations.find(valid) ?? start,
    valid(end) ? end : line.stations.filter(valid).at(-1) ?? end,
  ]
}

export function defaultRoute(line: Line): Route {
  if (line.id === yamanote.lineId) return yamanote
  const [start, end] = ends(line)
  const route = { lineId: line.id, from: start.id, to: end.id, sample: false }
  if (line.loop) return { ...route, direction: shorterDirection(route) }
  return route
}

const graphCache = new WeakMap<Line, Set<number>[]>()

function graph(line: Line) {
  const cached = graphCache.get(line)
  if (cached) return cached
  const edges = line.stations.map(() => new Set<number>())
  const connect = (path: number[], reverse: boolean) => {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i]
      edges[a].add(b)
      if (reverse) edges[b].add(a)
    }
  }
  line.tracks?.forEach(path => connect(path, true))
  line.oneWay?.forEach(path => connect(path, false))
  graphCache.set(line, edges)
  return edges
}

// 分岐のある路線だけを探索する。駅の再訪を避け、方向制限も守る。
// 同じ長さのときは出発・到着を交換しても同じ経由になる順にする。
function branches(line: Line, a: number, b: number) {
  const edges = graph(line)
  const paths: number[][] = []
  const seen = new Set<number>()
  function visit(i: number) {
    if (seen.has(i)) return
    seen.add(i)
    if (i === b) paths.push([...seen])
    else for (const next of edges[i]) visit(next)
    seen.delete(i)
  }
  visit(a)
  const key = (path: number[]) => (a < b ? path : [...path].reverse()).join(',')
  paths.sort((x, y) => x.length - y.length || key(x).localeCompare(key(y), 'en', { numeric: true }))
  return paths.map(path => path.map(i => line.stations[i]))
}

export function routeOptions(route: Leg): Station[][] {
  const line = lineOf(route.lineId)
  if (!line || route.from === route.to) return []
  const list = line.stations
  const a = list.findIndex(s => s.id === route.from)
  const b = list.findIndex(s => s.id === route.to)
  if (a < 0 || b < 0 || list[a].restriction || list[b].restriction) return []
  if (line.loop) {
    if (route.direction !== 'inner' && route.direction !== 'outer') return []
    const step = route.direction === 'inner' ? 1 : -1
    const count = ((b - a) * step + list.length) % list.length + 1
    return [Array.from({ length: count }, (_, i) => list[(a + i * step + list.length) % list.length])]
  }
  if (route.direction !== undefined) return []
  const valid = (s: Station) => !s.restriction
  if (line.tracks || line.oneWay) return branches(line, a, b).map(path => path.filter(valid))
  const section = list.slice(Math.min(a, b), Math.max(a, b) + 1).filter(valid)
  return [a < b ? section : section.reverse()]
}

// 分岐の選択は配列番号ではなく、その経路だけにある駅IDで保存する。
export function optionVia(options: Station[][], index: number) {
  const others = new Set(options.filter((_, i) => i !== index).flat())
  return options[index].find(station => !others.has(station))?.id
}

export function legStations(route: Leg): Station[] {
  const paths = routeOptions(route)
  if (route.via === undefined) return paths[0] ?? []
  return paths.find((_, i) => paths.length > 1 && optionVia(paths, i) === route.via) ?? []
}

export function legsOf(route: Route): Leg[] {
  return route.legs ?? [route]
}

export function routeKey(route: Route) {
  return legsOf(route).map(r => [r.lineId, r.from, r.to, r.direction, r.via].join(':')).join('/')
}

// 乗り換え駅の二重計上を防ぐ。破損した経路の一部だけを復元すると定期外の駅を
// 出してしまうので、経路全体の両端、各区間、接続の整合性を検査する。
export function routeStations(route: Route): Station[] {
  if (route.legs === undefined) return legStations(route)
  const legs = route.legs
  if (route.sample || !Array.isArray(legs) || legs.length < 2 || legs.length > maxTransfers + 1
    || route.direction !== undefined || route.via !== undefined || !legs.every(leg => leg && typeof leg === 'object')
    || legs[0].lineId !== route.lineId || legs[0].from !== route.from || legs.at(-1)!.to !== route.to) return []
  const section: Station[] = []
  for (const [index, leg] of legs.entries()) {
    const path = legStations(leg)
    if (!path.length) return []
    const last = section.at(-1)
    if (last && !canTransfer(last.id, legs[index - 1].lineId, leg.from, leg.lineId)) return []
    section.push(...(last?.id === leg.from ? path.slice(1) : path))
  }
  return new Set(section.map(s => s.id)).size === section.length ? section : []
}

export function shorterDirection(route: Route): Direction {
  const length = (direction: Direction) => routeStations({ ...route, direction }).length
  return length('inner') <= length('outer') ? 'inner' : 'outer'
}

export function routeLabel(route: Route) {
  return `${stationName(route.from)} 〜 ${stationName(route.to)}`
}

export function lineRange(line: Line) {
  if (line.circle) return `全${line.stations.length}駅・${line.circle.join('／')}`
  const [first, last] = ends(line)
  return `${first.name} 〜 ${last.name}`
}

export function viaLabel(section: Station[]) {
  const via = section.slice(1, -1)
  if (!via.length) return '隣の駅'
  const hubs = via.filter(s => ['東京', '上野', '池袋', '新宿', '渋谷', '品川', '大阪', '天王寺', '栄', '金山'].includes(s.name))
  return `${hubs.length ? hubs.slice(0, 2).map(s => s.name).join('・') : via[0].name}経由`
}
