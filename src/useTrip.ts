import { createContext, useContext, useEffect, useState } from 'react'
import { addRecent, addVisit, emptyBook, parseBook, progress, STORAGE_KEY } from './lib/notebook'
import { lineOf, routeStations, sample } from './lib/route'
import { forSection } from './lib/guide'
import { japanDate, published } from './lib/calendar'
import type { Notebook, Route, Spot } from './types'

export const pages = ['home', 'search', 'saved', 'record'] as const
export type Page = typeof pages[number]
type Overlay = 'help' | 'route' | 'lines' | 'credits' | Spot | null
type Toast = { text: string }

function fromHash(): Page {
  const page = location.hash.slice(1)
  return pages.find(id => id === page) ?? 'home'
}

function read() {
  try {
    return { book: parseBook(localStorage.getItem(STORAGE_KEY)), unavailable: false }
  } catch {
    return { book: emptyBook, unavailable: true }
  }
}

export function useTripState() {
  const [{ book, unavailable }, setStorage] = useState(read)
  const [date, setDate] = useState(() => japanDate())
  const [page, setPage] = useState(fromHash)
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [toast, notify] = useState<Toast | null>(null)
  const route = book.route ?? sample
  const line = lineOf(route.lineId)!
  const section = routeStations(route)
  const visibleSpots = forSection(section, date)
  const stats = progress(book.visits, section)

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === STORAGE_KEY) setStorage(read())
    }
    const checkDate = () => {
      const today = japanDate()
      setDate(today)
      // 画面を開いたまま会期を過ぎた場合にも古い詳細を残さない。
      setOverlay(current => current && typeof current === 'object' && !published(current, today) ? null : current)
    }
    const onHash = () => {
      setOverlay(null)
      notify(null)
      setPage(fromHash())
      window.scrollTo(0, 0)
    }
    const timer = window.setInterval(checkDate, 60_000)
    window.addEventListener('focus', checkDate)
    document.addEventListener('visibilitychange', checkDate)
    window.addEventListener('hashchange', onHash)
    window.addEventListener('storage', onStorage)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', checkDate)
      document.removeEventListener('visibilitychange', checkDate)
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => notify(null), 2400)
    return () => window.clearTimeout(timer)
  }, [toast])

  function navigate(next: Page) {
    setOverlay(null)
    notify(null)
    setPage(next)
    if (fromHash() !== next) location.hash = next
    window.scrollTo(0, 0)
  }

  // 端末への書き込みに失敗しても、開いている間は操作を続けられる。
  function save(update: Partial<Notebook>) {
    const next = { ...book, ...update }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setStorage({ book: next, unavailable: false })
    } catch {
      setStorage({ book: next, unavailable: true })
    }
  }

  function setRoute(route: Route | null) {
    save({ route })
    navigate(route ? page : 'home')
  }

  function toggleFavorite(id: string) {
    const remove = book.favorites.includes(id)
    save({ favorites: remove ? book.favorites.filter(key => key !== id) : [id, ...book.favorites] })
    if (!overlay) notify({ text: remove ? '「行きたい」から外しました' : '「行きたい」に保存しました' })
  }

  function visit(spot: Spot) {
    save({ visits: addVisit(book.visits, spot, date) })
  }

  function unvisit(id: string) {
    save({ visits: book.visits.filter(v => v.spotId !== id) })
    if (!overlay) notify({ text: '訪問記録を取り消しました' })
  }

  // スポット詳細を開いたら「最近見た」に残し、あとで見返せるようにする。
  function show(next: Overlay) {
    setOverlay(next)
    if (next && typeof next === 'object') {
      const recent = addRecent(book.recent, next.id)
      if (recent.join() !== (book.recent ?? []).join()) save({ recent })
    }
  }

  function clearRecent() {
    save({ recent: [] })
  }

  return {
    book, unavailable, page, navigate, overlay, show, toast, date, line, section, visibleSpots, stats,
    setRoute, toggleFavorite, visit, unvisit, clearRecent,
  }
}

export const TripContext = createContext<ReturnType<typeof useTripState> | null>(null)

export function useTrip() {
  const trip = useContext(TripContext)
  if (!trip) throw new Error('TripContext がありません')
  return trip
}
