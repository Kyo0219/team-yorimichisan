import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Clock3, Dices, Heart, RotateCw, Search, SearchX, Sparkles, Wallet } from 'lucide-react'
import { useTrip } from '../useTrip'
import type { Criteria } from '../types'
import { stationLabel } from '../lib/route'
import { candidates, draw, searchPlaces, noFilters, relaxations, priceText } from '../lib/roulette'
import { Filters } from './Filters'
import { RouteButton } from './Route'
import { Cards, SaveButton, SpotFacts, SpotPhoto } from './SpotCard'

type Mode = 'spin' | 'ai' | 'search'

export function Roulette() {
  const { date, visibleSpots, section, stats, show, page } = useTrip()
  const [criteria, setCriteria] = useState(noFilters)
  const [preferNew, setPreferNew] = useState(true)
  const [dialog, setDialog] = useState<'manual' | 'ai' | null>(null)
  const [more, setMore] = useState(false)
  const [mode, setMode] = useState<Mode>('spin')
  const [searchCount, setSearchCount] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [spinLabel, setSpinLabel] = useState('駅を探しています…')
  const spinTimers = useRef<number[]>([])
  const resultHeader = useRef<HTMLHeadingElement>(null)
  const direct = mode !== 'spin'
  const pool = candidates(visibleSpots, criteria, date)
  const options = direct ? searchPlaces(pool, stats.visited, preferNew) : pool
  useEffect(() => {
    if (searchCount) {
      resultHeader.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [searchCount])
  useEffect(() => () => {
    spinTimers.current.forEach(timer => window.clearTimeout(timer))
  }, [])
  const [selectedId, select] = useState(() => draw(options, stats.visited, preferNew)?.id)
  // 別タブから戻ったときも条件と提案を保持する。自由文は保存しない。
  if (page !== 'home') return null
  const selected = options.find(s => s.id === selectedId) ?? options[0]
  const number = section.find(s => s.id === selected?.stationId)?.code
  const hasUnknown = visibleSpots.some(spot => spot.walkMinutes === null)
  const alternatives = options.filter(s => s.id !== selected?.id)
  const canPrioritize = options.some(s => !stats.visited.has(s.stationId))
  const choices = [
    { icon: Wallet, label: '予算', value: criteria.budget === null ? '' : criteria.budget ? `〜${priceText(criteria.budget)}` : '無料' },
    { icon: Clock3, label: '時間', value: criteria.minutes ? `${criteria.minutes}分以内` : '' },
    { icon: Heart, label: '気分', value: criteria.tags.join('・') },
  ]

  function apply(next: Criteria, nextMode: Mode = direct ? 'search' : 'spin') {
    const nextOptions = candidates(visibleSpots, next, date)
    const result = nextMode === 'spin'
      ? draw(nextOptions, stats.visited, preferNew, selected?.id)
      : searchPlaces(nextOptions, stats.visited, preferNew)[0]
    setCriteria(next)
    setMode(nextMode)
    select(result?.id)
    setDialog(null)
    setMore(false)
    if (nextMode !== 'spin') setSearchCount(count => count + 1)
  }

  function spinAgain() {
    if (spinning) return
    const nextOptions = candidates(visibleSpots, criteria, date)
    const result = draw(nextOptions, stats.visited, preferNew, selected?.id)
    const reveal = () => {
      setSpinning(false)
      select(result?.id)
      setMore(false)
    }
    // 動きを減らす設定では、待たせずにすぐ結果を見せる。
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveal()
      return
    }
    setSpinLabel('駅を探しています…')
    setSpinning(true)
    spinTimers.current = [
      window.setTimeout(() => setSpinLabel('今日はここ！'), 700),
      window.setTimeout(reveal, 1000),
    ]
  }

  return (
    <section className="inner-page roulette">
      <div className="page-heading">
        <h1 ref={resultHeader} tabIndex={-1}>{direct
          ? <>{mode === 'ai' ? <Sparkles /> : <Search />}条件に合う場所</>
          : <><Dices />よりみちルーレット</>}</h1>
        <RouteButton />
      </div>
      {direct ? (
        <div className="quick-results">
          <div className="draw-top">
            <strong>{mode === 'ai' ? '読み取った条件' : '選んだ条件'}</strong>
            <button className="subtle-link" onClick={() => setDialog('manual')}>条件を変更</button>
          </div>
          <div className="result-criteria">
            {choices.filter(c => c.value).map(c => <span key={c.label}>{c.value}</span>)}
            {!choices.some(c => c.value) && <span>指定なし</span>}
            <b>{options.length}件</b>
          </div>
          <div className="result-nav">
            <button className="text-button" onClick={() => apply(noFilters, 'spin')}><ArrowLeft />ホームに戻る</button>
            <button className="ai-link" onClick={() => setDialog('ai')}><Sparkles />言葉で相談</button>
          </div>
        </div>
      ) : (
      <div className="draw-controls">
        <div className="draw-top">
          <h2>今日の条件</h2>
          <button className="ai-link" disabled={spinning} onClick={() => setDialog('ai')}><Sparkles />言葉で相談<span>AI</span></button>
        </div>
        <div className="draw-bar">
          {choices.map(({ icon: Icon, label, value }) =>
            <button key={label} className="field-button" disabled={spinning} onClick={() => setDialog('manual')}>
              <Icon /><span><small>{label}</small><strong>{value || 'おまかせ'}</strong></span><ChevronDown />
            </button>
          )}
          {alternatives.length
            ? <button className="button primary spin" disabled={spinning} onClick={spinAgain}><RotateCw className={spinning ? 'spin-icon' : undefined} />{spinning ? '回しています…' : 'もう一度回す'}</button>
            : <button className="button primary spin" disabled={spinning} onClick={() => setDialog('manual')}>条件を変更</button>}
        </div>
        <div className="draw-settings">
          <label><input type="checkbox" disabled={spinning} checked={preferNew} onChange={e => setPreferNew(e.target.checked)} />未訪問の駅を優先</label>
          <button className="subtle-link" disabled={spinning} onClick={() => apply(noFilters)}>条件をリセット</button>
        </div>
      </div>
      )}
      <div aria-live="polite" aria-atomic="true" aria-busy={spinning}>
        {selected ? (
          <article className={`suggestion${spinning ? ' is-spinning' : ''}`} key={selected.id}>
            {spinning && <div className="spin-overlay" role="status">
              <Dices aria-hidden="true" />
              <strong>{spinLabel}</strong>
              <span className="spin-dots" aria-hidden="true"><i /><i /><i /></span>
            </div>}
            <SpotPhoto spot={selected} caption />
            <div className="suggestion-body">
              <div className="suggestion-head">
                <p>{number && <span>{number}</span>}{stationLabel(selected.stationId)}でよりみち</p>
                <SaveButton spot={selected} />
              </div>
              <h2>{selected.name}</h2>
              <p className="action-copy">{selected.action}</p>
              <SpotFacts spot={selected} walk />
              <div className="suggestion-actions">
                <button className="button primary" disabled={spinning} onClick={() => show(selected)}>詳しく見る <ArrowRight /></button>
                {!direct && !!alternatives.length && <button className="button outline mobile-spin" disabled={spinning} onClick={spinAgain}><RotateCw className={spinning ? 'spin-icon' : undefined} />{spinning ? '回しています…' : 'もう一度回す'}</button>}
              </div>
            </div>
          </article>
        ) : (
          <div className="empty">
            <SearchX /><h2>条件に合う行き先がありません</h2>
            <p>{hasUnknown && (criteria.minutes !== null || criteria.budget !== null)
              ? '地図の候補は料金・所要時間が未確認のため、予算や時間を指定した検索には含めていません。'
              : '次の条件を変えて、もう一度探してみましょう。'}</p>
            <div className="chips">
              {relaxations(visibleSpots, criteria, date).map(change =>
                <button key={change.label} onClick={() => apply(change.value)}>{change.label}</button>
              )}
              <button onClick={() => show('route')}>区間を変更</button>
            </div>
          </div>
        )}
        {selected && preferNew && !canPrioritize &&
          <p className="sub">{section.length === stats.count ? '区間の全駅を訪問しました！' : '条件に合う未訪問の駅がありません。'} 訪問済みの駅からも提案します。</p>}
      </div>
      {selected && (
        <>
          <p className="fine draw-note">{selected.walkMinutes === null
            ? '地図の位置・施設名には誤差や変更があります。経路や営業状況を出発前にご確認ください。'
            : '時間は往復徒歩＋滞在の目安です。交通費・待ち時間は含みません。営業時間は出発前にご確認ください。'}</p>
          {direct ? (
            !!alternatives.length && <div className="search-alternatives">
              <h2>ほかの候補 <span>{alternatives.length}件</span></h2>
              <Cards list={more ? alternatives : alternatives.slice(0, 6)} />
              {!more && alternatives.length > 6 && <button className="text-button center" onClick={() => setMore(true)}>
                残りの{alternatives.length - 6}件を見る <ChevronDown />
              </button>}
            </div>
          ) : <>
          <div className="draw-bottom">
            {alternatives.length ? (
              <button className="text-button" disabled={spinning} aria-expanded={more} onClick={() => setMore(!more)}>
                ほかの候補 {alternatives.length}件 {more ? <ChevronUp /> : <ChevronDown />}
              </button>
            ) : <button className="text-button" onClick={() => setDialog('manual')}>候補は1件です。条件を変更</button>}
          </div>
          {more && <Cards list={alternatives} />}
          </>}
        </>
      )}
      {dialog && <Filters ai={dialog === 'ai'} direct={direct || dialog === 'ai'} initial={criteria}
        onResult={next => apply(next, 'ai')}
        apply={next => apply(next, direct || dialog === 'ai' ? 'search' : 'spin')}
        close={() => setDialog(null)} />}
    </section>
  )
}
