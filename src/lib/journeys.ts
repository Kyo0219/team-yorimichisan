import { lines, selectable } from '../data/rail'
import type { Leg, Line, Route, Station } from '../types'
import { legStations, lineOf, optionVia, routeOptions } from './route'
import { canTransfer, maxTransfers, walkTo } from './transfers'

export type JourneyQuery = { from: string; to: string; via?: string; changeAtVia?: boolean; premium?: boolean }
export type Journey = { route: Route; legs: Leg[]; section: Station[]; cost: number }
type Step = { leg: Leg; stops: Station[]; weight: number }
type PartialTrip = { legs: Leg[]; section: Station[]; cost: number; passedVia: boolean }

export function needsTicket(line: Line) {
  return line.name.includes('新幹線') || line.id === 'jp-11328'
}

// 長い直通系統と、その一部の普通の路線が同じ駅順なら後者を先に見せる。
function combined(line: Line) {
  return line.id.startsWith('through-') || ['jp-sotetsu', 'jp-ueno-takasaki', 'jp-ueno-joban', 'jp-rinkai-saikyo',
    'jp-yokosuka-sobu', 'jp-musashino-keiyo', 'jp-chuo-ome', 'jp-11343', 'jp-11311'].includes(line.id)
}

const services = new Map<string, Line[]>()
for (const line of lines) {
  for (const stop of line.stations) {
    if (stop.restriction) continue
    if (!services.has(stop.id)) services.set(stop.id, [])
    services.get(stop.id)!.push(line)
  }
}

export function linesAt(id: string) {
  return services.get(id) ?? []
}

// 各駅から目的地までに最低限必要な区間数を逆向きに調べ、届かない探索を省く。
// 一方向の路線はここでは過小評価してもよい。実際の乗車可否は必ず routeOptions で判定する。
function distances(to: string, premium: boolean) {
  const result = new Map<string, number>([[to, 0]])
  const seen = new Set<Line>()
  let front = [to]
  for (let n = 1; n <= maxTransfers + 1 && front.length; n++) {
    const next: string[] = []
    for (const end of front) {
      for (const line of linesAt(end)) {
        if (seen.has(line) || (!premium && needsTicket(line))) continue
        seen.add(line)
        for (const st of line.stations) {
          if (st.restriction) continue
          if (!result.has(st.id)) result.set(st.id, n)
          next.push(st.id, ...walkTo(st.id))
        }
      }
    }
    front = next
  }
  return result
}

// 駅数しか見ないと遠くの快速停車駅まで戻る案が上位になる。駅間の概算距離も加える。
function weight(stops: Station[], line: Line) {
  let distance = 0
  for (let i = 1; i < stops.length; i++) {
    const prev = stops[i - 1], curr = stops[i]
    distance += 111.195 * Math.hypot(curr.lat - prev.lat, (curr.lng - prev.lng) * Math.cos(prev.lat * Math.PI / 180))
  }
  return (stops.length - 1) * 0.65 + distance * 0.55 + (combined(line) ? 0.1 : 0)
}

function rides(line: Line, from: string, to: string): Step[] {
  const base: Leg = { lineId: line.id, from, to }
  if (line.loop) {
    return (['inner', 'outer'] as const).map(direction => {
      const leg = { ...base, direction }
      const stops = legStations(leg)
      return { leg, stops, weight: weight(stops, line) }
    })
  }
  const paths = routeOptions(base)
  return paths.map((stops, index) => ({
    leg: index === 0 ? base : { ...base, via: optionVia(paths, index) }, stops, weight: weight(stops, line),
  })).filter(({ leg }, i) => !i || !!leg.via)
}

function join(legs: Leg[]): Route {
  const first = legs[0]
  if (legs.length === 1) return { ...first, sample: false }
  return { lineId: first.lineId, from: first.from, to: legs.at(-1)!.to, legs, sample: false }
}

function byCost(a: { cost: number }, b: { cost: number }) {
  return a.cost - b.cost
}

// 同じ乗換駅にほぼ同じ経路が集中しないよう、次の探索には異なる到着路線を残す。
function keep(front: Map<string, PartialTrip[]>, trip: PartialTrip) {
  const leg = trip.legs.at(-1)!
  const key = leg.to + (trip.passedVia ? '+' : '-')
  const group = front.get(key) ?? []
  const same = group.findIndex(p => p.legs.at(-1)!.lineId === leg.lineId
    || (p.section.length === trip.section.length && p.section.every((station, i) => station.id === trip.section[i].id)))
  if (same >= 0 && group[same].cost <= trip.cost) return
  if (same >= 0) group.splice(same, 1)
  group.push(trip)
  group.sort(byCost)
  front.set(key, group.slice(0, 3))
}

function varied(trips: Journey[]) {
  const primary: Journey[] = [], secondary: Journey[] = []
  const visited = new Set<string>(), patterns = new Set<string>()
  const best = trips[0] && Math.min(...trips.map(t => t.cost))
  for (const trip of trips.sort(byCost)) {
    const ids = trip.section.map(st => st.id).join('/')
    const single = trip.legs.length === 1
    // 同じ駅順の直通系統や、不必要な途中の乗り換えは省く。
    if (visited.has(ids) && (!single || combined(lineOf(trip.route.lineId)!))) continue
    visited.add(ids)
    const pattern = trip.legs.map(leg => leg.lineId).join('/')
    if ((single && trip.cost < best * 2 + 8) || (!single && !patterns.has(pattern))) primary.push(trip)
    else secondary.push(trip)
    patterns.add(pattern)
  }
  primary.sort((a, b) => a.legs.length - b.legs.length || byCost(a, b))
  // 先頭の数件が同じ乗換駅だけで埋まらないようにする。
  const changes = new Set<string>()
  const unique: Journey[] = [], similar: Journey[] = []
  for (const trip of primary) {
    const via = trip.legs.slice(1).map(leg => leg.from).join('/')
    if (via && changes.has(via)) similar.push(trip)
    else unique.push(trip)
    changes.add(via)
  }
  // 乗換回数は優先し、同回数の中で違う経由を先に出す。
  return [...unique, ...similar].sort((a, b) => a.legs.length - b.legs.length).concat(secondary).slice(0, 8)
}

// 乗車区間を1つずつ伸ばす。距離、駅間数、乗り換え、徒歩で並べ、時刻や運賃は推定しない。
export function searchJourneys({ from, to, via, changeAtVia = false, premium = false }: JourneyQuery): Journey[] {
  if (from === to || !selectable.has(from) || !selectable.has(to)
    || (via && (via === from || via === to || !selectable.has(via)))) return []
  const distance = distances(to, premium)
  if (!distance.has(from)) return []
  const results: Journey[] = []
  const steps = new Map<string, Step[]>()
  let best = Infinity
  let front: PartialTrip[] = [{ section: [], legs: [], passedVia: !via, cost: 0 }]
  const penalty = 5
  for (let changes = 0; changes <= maxTransfers && front.length; changes++) {
    const next = new Map<string, PartialTrip[]>()
    for (const trip of front) {
      const limit = best * 1.6 + 5
      if (trip.cost + (changes ? penalty + 1 : 0) > limit) continue
      const last = trip.section.at(-1)?.id ?? from
      const starts = changes ? [last, ...walkTo(last)] : [from]
      const used = new Set(trip.section.map(st => st.id))
      for (const start of starts) {
        const walking = start !== last
        if ((walking && (used.has(start) || start === to)) || (distance.get(start) ?? Infinity) > maxTransfers + 1 - changes) continue
        for (const line of linesAt(start)) {
          if ((!premium && needsTicket(line)) || trip.legs.some(leg => leg.lineId === line.id)) continue
          if (walking && !canTransfer(last, trip.legs.at(-1)!.lineId, start, line.id)) continue
          for (const end of line.stations) {
            if (start === end.id || end.restriction || used.has(end.id)) continue
            if (end.id !== to) {
              if (changes === maxTransfers) continue
              const enough = (id: string) => (distance.get(id) ?? Infinity) <= maxTransfers - changes
              if (!(linesAt(end.id).length > 1 && enough(end.id)) && !walkTo(end.id).some(enough)) continue
            }
            const key = [line.id, start, end.id].join(':')
            let options = steps.get(key)
            if (!options) {
              options = rides(line, start, end.id)
              steps.set(key, options)
            }
            for (const { leg, stops, weight } of options) {
              const cost = trip.cost + weight + (changes ? penalty : 0) + (walking ? 3 : 0)
              if (!stops.length || (changes && cost > limit)) continue
              if (stops.some((s, i) => i && (used.has(s.id) || (s.id === to && end.id !== to)))) continue
              const passedVia = trip.passedVia || end.id === via || start === via
                || (!changeAtVia && stops.some(s => s.id === via))
              if (!passedVia && changeAtVia && stops.some(s => s.id === via)) continue
              if (end.id === to && !passedVia) continue
              const section = trip.section.concat(changes && !walking ? stops.slice(1) : stops)
              const legs = [...trip.legs, leg]
              if (end.id === to) {
                results.push({ route: join(legs), legs, section, cost })
                best = Math.min(cost, best)
              } else if (cost + penalty + 1 <= limit) keep(next, { legs, section, cost, passedVia })
            }
          }
        }
      }
    }
    front = [...next.values()].flat().sort(byCost)
  }
  return varied(results.filter(t => t.legs.length === 1 || t.cost <= best * 1.6 + 5))
}
