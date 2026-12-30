import type { Notebook, Spot, Station, Visit } from '../types'
import { routeStations } from './route'

// アプリの表示名や URL パスが変わっても同じオリジン内で引き継ぐ。
export const STORAGE_KEY = 'wf-trip-notebook:v1'
export const emptyBook: Notebook = { route: null, favorites: [], visits: [] }

export function parseBook(value: string | null): Notebook {
  if (!value) return emptyBook
  const saved = JSON.parse(value) as Notebook
  const route = saved?.route
  const favorites: string[] = Array.isArray(saved?.favorites)
    ? saved.favorites.filter(id => typeof id === 'string') : []
  const visits: Visit[] = Array.isArray(saved?.visits) ? saved.visits.filter(v =>
    typeof v?.stationId === 'string' && typeof v.spotId === 'string'
    && typeof v.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.date)
  ) : []
  const recent: string[] = Array.isArray(saved?.recent)
    ? [...new Set(saved.recent.filter(id => typeof id === 'string'))].slice(0, 8) : []
  return {
    route: route && routeStations(route).length && typeof route.sample === 'boolean' ? route : null,
    favorites: [...new Set(favorites)],
    visits: [...new Map(visits.map(v => [v.spotId, v])).values()],
    ...(recent.length ? { recent } : {}),
  }
}

export function addVisit(visits: Visit[], { id, stationId }: Spot, date: string) {
  return visits.some(v => v.spotId === id) ? visits : [{ stationId, spotId: id, date }, ...visits]
}

export function progress(visits: Visit[], section: Station[]) {
  const visited = new Set(visits.map(v => v.stationId))
  const count = section.filter(station => visited.has(station.id)).length
  const percent = section.length ? Math.round(count / section.length * 100) : 0
  return { visited, count, percent }
}

// 最近見たスポットは新しい順に最大8件。同じスポットは先頭へ移すだけにする。
export function addRecent(recent: string[] | undefined, id: string) {
  return [id, ...(recent ?? []).filter(key => key !== id)].slice(0, 8)
}
