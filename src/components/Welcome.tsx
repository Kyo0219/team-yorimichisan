import { ArrowRight, ChevronRight, MapPinned, Ticket, TrainFront } from 'lucide-react'
import { closed } from '../lib/calendar'
import { sample } from '../lib/route'
import { catalogLabel } from '../data/rail'
import { useTrip } from '../useTrip'
import { SpotCard } from './SpotCard'

// 初回の読み物に使う写真付きの候補。終了・休業分は表示しない。
const picks = ['chidorigafuchi', 'momat', 'canal-cafe', 'akagi-shrine', 'haruki-library',
  'otemon', 'kitanomaru', 'waseda-shochiku', 'sotobori-park', 'otemachi-forest']

function Postmark() {
  return (
    <svg className="postmark" viewBox="0 0 190 114" aria-hidden="true">
      <defs>
        <path id="top-arc" d="M96 57a39 39 0 0 1 78 0" />
        <path id="bottom-arc" d="M89 57a46 46 0 0 0 92 0" />
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="135" cy="57" r="52" />
        <circle cx="135" cy="57" r="34" strokeWidth="1.3" />
        {[0, 8, 16, 24].map(d => <path key={d} d={`M3 ${45+d}q13 -8 33 0t34 0q12 -6 21 0`} />)}
      </g>
      <g fontSize="11" fill="currentColor" textAnchor="middle" letterSpacing="3" fontFamily="Georgia, serif" fontWeight="bold">
        <text><textPath href="#top-arc" startOffset="50%">JAPAN</textPath></text>
        <text><textPath href="#bottom-arc" startOffset="50%">LOCAL TRIP</textPath></text>
      </g>
      <TrainFront x="115" y="37" width="40" height="40" strokeWidth="1.5" />
    </svg>
  )
}

export function Welcome() {
  const { visibleSpots, date, setRoute, show, navigate } = useTrip()
  const highlights = picks.flatMap(id =>
    visibleSpots.filter(s => s.id === id && !closed(s, date))
  ).slice(0, 4)

  return (
    <>
      <section className="welcome">
        <div className="hero-art">
          <picture>
            <source media="(max-width: 640px)" srcSet={`${import.meta.env.BASE_URL}railway-small.webp`} />
            <img src={`${import.meta.env.BASE_URL}railway.webp`} width="1774" height="887" fetchPriority="high" alt="" />
          </picture>
          <Postmark />
        </div>
        <div className="hero-copy">
          <h1>いつもの通学路に、<br />小さな<span>よりみち</span>を。</h1>
          <p>通学定期の区間から、今日の気分に合う<br className="desktop-break" />駅とスポットをひとつ提案します。</p>
        </div>
        <div className="welcome-actions">
          <button className="button primary" onClick={() => show('route')}><Ticket />自分の定期で探す</button>
          <button className="button outline" onClick={() => setRoute(sample)}>サンプルで試す<ArrowRight /></button>
        </div>
        <button className="supported" onClick={() => show('lines')}>
          <span className="line-swatches" aria-hidden="true"><i /><i /><i /></span>
          {catalogLabel}の対応区間を見る <ChevronRight size={15} />
        </button>
      </section>

      <section className="discover">
        <div className="section-head">
          <h2><MapPinned />東西線のおすすめ</h2>
          <button className="text-button" onClick={() => navigate('search')}>すべて見る <ChevronRight /></button>
        </div>
        <div className="shelf">
          {highlights.map(s => <SpotCard key={s.id} spot={s} />)}
        </div>
      </section>
    </>
  )
}
