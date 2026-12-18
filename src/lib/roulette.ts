import type { Criteria, Spot, Station } from '../types'
import { closed, published } from './calendar'

export const noFilters: Criteria = { budget: null, minutes: null, tags: [] }

export function totalMinutes(spot: Spot) {
  return spot.walkMinutes === null ? null : spot.walkMinutes * 2 + spot.stayMinutes
}

export function priceText(yen: number | null) {
  if (yen === null) return '料金要確認'
  return yen === 0 ? '無料' : `${yen.toLocaleString('ja-JP')}円`
}

export function alongRoute(spots: Spot[], section: Station[], date: string) {
  return section.flatMap(s => spots.filter(spot =>
    spot.stationId === s.id && published(spot, date)
  ))
}

export function matches(spot: Spot, criteria: Criteria) {
  const duration = totalMinutes(spot)
  return (criteria.budget === null || (spot.priceYen !== null && spot.priceYen <= criteria.budget))
    && (criteria.minutes === null || (duration !== null && duration <= criteria.minutes))
    && criteria.tags.every(tag => spot.tags.includes(tag))
}

export function candidates(spots: Spot[], criteria: Criteria, date: string) {
  return spots.filter(s => published(s, date) && !closed(s, date) && matches(s, criteria))
}

// 相談後は条件に合う行き先を一覧で返す。個別の調査情報と未訪問の駅を優先し、
// 同順位なら乗車駅からの順序を保つ。表示順に乱数を使わない。
export function searchPlaces(options: Spot[], visits: Set<string>, preferNew: boolean) {
  const rank = (spot: Spot) => {
    const source = spot.kind === 'station' ? 2 : spot.kind === 'place' ? 1 : 0
    return source * 2 + Number(preferNew && visits.has(spot.stationId))
  }
  return [...options].sort((a, b) => rank(a) - rank(b))
}

// 駅ごとの掲載数の差で当たりやすさが変わらないように、駅 → スポットの順で抽選。
export function draw(
  options: Spot[], visits: Set<string>, preferNew: boolean, previousId?: string, random = Math.random,
): Spot | null {
  const different = options.filter(s => s.id !== previousId)
  const pool = different.length ? different : options
  const unseen = preferNew ? pool.filter(s => !visits.has(s.stationId)) : []
  const eligible = unseen.length ? unseen : pool
  const named = eligible.filter(s => s.kind !== 'station')
  const choices = named.length ? named : eligible
  if (!choices.length) return null
  const ids = [...new Set(choices.map(s => s.stationId))]
  const stationId = ids[Math.floor(random() * ids.length)]
  const atStation = choices.filter(s => s.stationId === stationId)
  return atStation[Math.floor(random() * atStation.length)] ?? null
}

// 検索結果が実際に増える緩め方だけを案内する。
export function relaxations(spots: Spot[], criteria: Criteria, date: string) {
  const changes: { label: string; value: Criteria }[] = []
  if (criteria.budget !== null) changes.push({ label: '予算の上限を外す', value: { ...criteria, budget: null } })
  if (criteria.minutes !== null) changes.push({ label: '時間の上限を外す', value: { ...criteria, minutes: null } })
  for (const tag of criteria.tags) {
    changes.push({ label: `「${tag}」を外す`, value: { ...criteria, tags: criteria.tags.filter(t => t !== tag) } })
  }
  const useful = changes.filter(c => candidates(spots, c.value, date).length)
  if (!useful.length && candidates(spots, noFilters, date).length) {
    return [{ label: '条件をリセット', value: noFilters }]
  }
  return useful
}
