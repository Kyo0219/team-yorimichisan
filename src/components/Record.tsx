import { ArrowRight, ChevronRight, Stamp as StampIcon, Undo2 } from 'lucide-react'
import { savedSpot } from '../lib/guide'
import { stationLabel } from '../lib/route'
import { useTrip } from '../useTrip'
import { RouteButton } from './Route'
import { Stamp } from './Stamp'

export function Record() {
  const { section, stats, book, navigate, show, unvisit, date } = useTrip()
  const allDone = stats.count === section.length
  return (
    <section className="inner-page records">
      <div className="page-heading"><h1><StampIcon />きろく</h1><RouteButton /></div>
      <div className="stamp-book">
        <div className="book-title">
          <h2>駅のスタンプ帳</h2>
          <span>訪問 <b>{stats.count}</b> / {section.length}駅</span>
          <span>探索率 <b>{stats.percent}</b> %</span>
        </div>
        <progress value={stats.count} max={section.length} aria-label="区間内の訪問駅数" />
        <div className="stamp-grid">
          {section.map(st => (
            <div className="stamp-slot" key={st.id}>
              {stats.visited.has(st.id)
                ? <><Stamp stationId={st.id} code={st.code} /><span className="sr-only">{stationLabel(st.id)} 訪問済み</span></>
                : <div className="blank-stamp"><span>{st.code}</span><b className={st.name.length > 10 ? 'long-name' : ''}>{st.name}</b><span className="sr-only">未訪問</span></div>}
            </div>
          ))}
        </div>
        <p className="sub">{allDone ? '全駅のスタンプがそろいました！' : 'スポットの「行ってきた！」で、駅ごとに1つスタンプが押されます。'}</p>
      </div>
      <div className="section-head"><h2>よりみちの足あと</h2><span className="fine">すべての区間</span></div>
      {!book.visits.length && (
        <div className="empty compact">
          <p>まだ訪問記録がありません。</p>
          <button className="text-button" onClick={() => navigate('search')}>最初のよりみちを探す<ArrowRight /></button>
        </div>
      )}
      {book.visits.map(v => {
        const spot = savedSpot(v.spotId, date)
        const outside = !section.some(s => s.id === v.stationId)
        return (
          <div key={v.spotId} className="history">
            <button className="history-item" disabled={!spot} onClick={() => spot && show(spot)}>
              <small>{v.date.replaceAll('-', '.')}　{stationLabel(v.stationId)} {outside && '・区間外'}</small>
              <strong>{spot?.name ?? '掲載期間外のスポット'} {spot && <ChevronRight size={16} />}</strong>
            </button>
            <button className="undo" aria-label={`${spot?.name ?? v.date}の記録を取り消す`} onClick={() => unvisit(v.spotId)}>
              <Undo2 size={16} />取り消す
            </button>
          </div>
        )
      })}
    </section>
  )
}
