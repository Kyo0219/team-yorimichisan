import { useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, Bookmark, Compass, GraduationCap, History, SearchX } from 'lucide-react'
import { savedSpot } from '../lib/guide'
import { matchesQuickFilters, quickFilters, sortSpots, spotSorts, type QuickFilter, type SpotSort } from '../lib/display'
import { genres, type Genre } from '../types'
import { useTrip } from '../useTrip'
import { Cards } from './SpotCard'
import { RouteButton } from './Route'
import { LegList } from './JourneySearch'
import { legStations, lineOf } from '../lib/route'

export function Explore() {
  const { line, section, visibleSpots, stats, book, date } = useTrip()
  const legs = book.route?.legs
  const markers = new Map(legs?.slice(1).map((leg, i) => [leg.from, leg.from === legs[i].to ? '乗換' : '徒歩連絡']))
  const colors = new Map(legs?.flatMap(leg => legStations(leg).map(st => [st.id, lineOf(leg.lineId)!.color] as const)))
  const rail = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState('')
  const [genre, setGenre] = useState<Genre | ''>('')
  const [student, setStudent] = useState(false)
  const [quick, setQuick] = useState<QuickFilter[]>([])
  const [sort, setSort] = useState<SpotSort>('recommended')
  const selected = section.some(st => st.id === current) ? current : ''
  const shown = sortSpots(visibleSpots.filter(spot =>
    (!selected || selected === spot.stationId) && (!genre || genre === spot.genre)
    && (!student || spot.discount) && matchesQuickFilters(spot, quick, date)
  ), sort)
  const filtered = !!(selected || student || genre || quick.length)
  function choose(id: string) {
    setCurrent(id)
    const index = section.findIndex(st => st.id === id)
    const track = rail.current
    if (!track) return
    const node = track.children[index] as HTMLElement | undefined
    track.scrollLeft = node ? node.offsetLeft + node.clientWidth / 2 - track.clientWidth / 2 : 0
  }
  const reset = () => { choose(''); setGenre(''); setStudent(false); setQuick([]) }
  const toggleQuick = (value: QuickFilter) =>
    setQuick(quick.includes(value) ? quick.filter(item => item !== value) : [...quick, value])

  return (
    <section className="inner-page">
      <div className="page-heading"><h1><Compass />さがす</h1><RouteButton /></div>
      <div className="explore-filters">
        <div className="rail-heading">
          <strong><span className="line-dot" style={{ background: line.color }} />{legs ? '乗り換え' + (legs.length - 1) + '回の経路' : line.name}</strong>
          <button className="text-button" onClick={() => choose('')} aria-pressed={!selected}>全駅を表示</button>
        </div>
        {legs && <details className="explore-legs">
          <summary>路線と乗換駅を見る</summary>
          <LegList legs={legs} />
        </details>}
        {section.length > 7 && (
          <label className="jump-station">駅を選ぶ
            <select value={selected} onChange={e => choose(e.target.value)}>
              <option value="">区間内の全{section.length}駅</option>
              {section.map(s => <option key={s.id} value={s.id}>{s.code && s.code + '　'}{s.name}</option>)}
            </select>
          </label>
        )}
        <div ref={rail} className="rail" role="group" aria-label="駅を選ぶ" style={{ '--rail': line.color } as CSSProperties}>
          {section.map(station =>
            <button key={station.id} style={legs ? { '--rail': colors.get(station.id) } as CSSProperties : undefined} onClick={() => choose(station.id === current ? '' : station.id)}
              aria-pressed={station.id === selected}>
              <span className={stats.visited.has(station.id) ? 'rail-node visited' : 'rail-node'}
                data-long={station.code.length > 4 || undefined}>{station.code || <span className="rail-stop" />}</span>
              {station.name}
              {markers.has(station.id) && <small className="rail-transfer">{markers.get(station.id)}</small>}
            </button>
          )}
        </div>
        <div className="chips" role="group" aria-label="ジャンルで絞り込み">
          <button aria-pressed={!genre} onClick={() => setGenre('')}>すべて</button>
          {genres.map(choice => <button key={choice} aria-pressed={genre === choice}
            onClick={() => setGenre(choice === genre ? '' : choice)}>{choice}</button>)}
          <button className="student-chip" aria-pressed={student} onClick={() => setStudent(!student)}><GraduationCap size={17} />学割あり</button>
        </div>
        <div className="quick-row">
          <span>クイック絞り込み</span>
          <div className="chips" role="group" aria-label="クイック絞り込み">
            {quickFilters.map(choice => <button key={choice.value} aria-pressed={quick.includes(choice.value)}
              onClick={() => toggleQuick(choice.value)}>{choice.label}</button>)}
          </div>
        </div>
      </div>
      <div className="list-head">
        <strong aria-live="polite">{shown.length}件の{shown.some(s => s.kind === 'station') ? 'よりみち候補' : 'スポット'}</strong>
        {filtered && <button className="subtle-link" onClick={reset}>絞り込みを解除</button>}
        {!filtered && !book.route && <span className="fine">サンプルの区間を表示中</span>}
        <label className="sort-select">並び替え
          <select value={sort} onChange={e => setSort(e.target.value as SpotSort)}>
            {spotSorts.map(choice => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
          </select>
        </label>
      </div>
      {shown.length ? <Cards list={shown} /> : (
        <div className="empty">
          <SearchX /><h2>条件に合うスポットがありません</h2>
          <p>駅・ジャンル・クイック絞り込みのどれかをゆるめてみましょう。</p>
          <button className="button outline" onClick={reset}>すべてのスポットを見る</button>
        </div>
      )}
    </section>
  )
}

export function Saved() {
  const { book, date, navigate, clearRecent } = useTrip()
  const saved = book.favorites.flatMap(id => savedSpot(id, date) ?? [])
  const recent = (book.recent ?? []).flatMap(id => savedSpot(id, date) ?? [])
  return (
    <section className="inner-page">
      <div className="page-heading"><h1><Bookmark />行きたい</h1><span>{saved.length}件</span></div>
      {saved.length ? <Cards list={saved} /> : (
        <div className="empty">
          <Bookmark /><h2>気になる場所を集めよう</h2>
          <p>スポットのしおりを押すと、ここから見返せます。</p>
          <button className="button primary" onClick={() => navigate('search')}>スポットをさがす<ArrowRight /></button>
        </div>
      )}
      {book.favorites.length > saved.length && <p className="fine">掲載期間外のスポットは非表示です。</p>}
      {!!recent.length && (
        <section className="recent-spots" aria-label="最近見たスポット">
          <div className="list-head">
            <strong><History />最近見たスポット</strong>
            <button className="subtle-link" onClick={clearRecent}>履歴を消す</button>
          </div>
          <Cards list={recent} />
        </section>
      )}
    </section>
  )
}
