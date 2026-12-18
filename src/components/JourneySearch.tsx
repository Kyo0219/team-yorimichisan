import { useEffect, useRef, useState } from 'react'
import { ArrowLeftRight, ArrowRight, ArrowUpDown, Check, Footprints, Plus, Search, TrainFront, X } from 'lucide-react'
import { selectable, stationMap } from '../data/rail'
import { linesAt, needsTicket, searchJourneys, type Journey } from '../lib/journeys'
import { exactStation, searchStations } from '../lib/railSearch'
import { directionName, legStations, legsOf, lineOf, routeKey, routeStations, stationName } from '../lib/route'
import { maxTransfers, transferLink } from '../lib/transfers'
import { External } from './Dialog'
import type { Leg } from '../types'
import { useTrip } from '../useTrip'
import { StationField, stationValue, type FieldValue } from './StationField'

type Fields = { from: FieldValue; to: FieldValue; via?: FieldValue; changeAtVia?: boolean }
const labels = { from: '乗車駅', to: '降車駅', via: '経由駅' }

function changeLabel(leg: Leg, next: Leg) {
  const arrival = stationName(leg.to), departure = stationName(next.from)
  return leg.to === next.from ? arrival : arrival + ' → ' + departure
}

export function transferSummary(legs: Leg[]) {
  return legs.slice(1).map((leg, i) => changeLabel(legs[i], leg)).join('・')
}

export function LegList({ legs }: { legs: Leg[] }) {
  return (
    <span className="leg-list">
      {legs.map((leg, i) => {
        const line = lineOf(leg.lineId)!
        const next = legs[i + 1]
        return (
          <span key={i} className="journey-leg">
            <span className="journey-service">
              <span className="line-dot" style={{ background: line.color }} />
              <span>{line.name}{leg.direction && '・' + directionName(line, leg.direction)}
                {leg.via && '（' + stationName(leg.via) + '経由）'}
              </span>
            </span>
            <small>{stationName(leg.from)} → {stationName(leg.to)}</small>
            {next && <span className="change-point">
              {leg.to === next.from ? <ArrowLeftRight /> : <Footprints />}
              {changeLabel(leg, next)}{leg.to === next.from ? ' で乗り換え' : ' 徒歩で乗り換え'}
            </span>}
          </span>
        )
      })}
    </span>
  )
}

function Connection({ before, after }: { before: Leg; after: Leg }) {
  const walk = before.to !== after.from && transferLink(before.to, after.from)
  return (
    <div className="transfer-note">
      <b>{changeLabel(before, after)} {walk ? '徒歩で乗り換え' : 'で乗り換え'}</b>
      {walk && <External href={walk[2]}>乗り換え案内を確認</External>}
    </div>
  )
}

function Option({ trip, current, saved, pick }: { trip: Journey; current: boolean; saved: boolean; pick: () => void }) {
  const { legs, section } = trip
  const lines = legs.map(l => lineOf(l.lineId)!)
  const ticket = lines.some(needsTicket)
  const through = lines.some(line => line.operator === '直通区間')
  return (
    <article className="journey-option" data-selected={current}>
      <button type="button" className="pick-journey" aria-pressed={current} onClick={pick}>
        <span className="journey-meta">
          <span className="radio-check">{current && <Check size={13} />}</span>
          <b>{legs.length > 1 ? '乗換' + (legs.length - 1) + '回' : through ? '直通系統' : '乗換なし'}</b>
          <span>{section.length}駅</span>
          {saved && <span className="saved-journey">設定中の経路</span>}
          {ticket && <span className="premium-tag">特急券が必要</span>}
        </span>
        <LegList legs={legs} />
      </button>
      <details className="route-preview">
        <summary>途中駅を確認する</summary>
        {legs.map((leg, i) => (
          <div key={i}>
            {i > 0 && <Connection before={legs[i - 1]} after={leg} />}
            <p>{legStations(leg).map(s => s.name).join(' → ')}</p>
            {lines[i].note && <span className="fine">{lines[i].note}</span>}
          </div>
        ))}
      </details>
    </article>
  )
}

type Props = { initial?: [string, string]; direct: () => void }

export function JourneySearch({ initial, direct }: Props) {
  const { book, setRoute } = useTrip()
  const saved = !initial && !book.route?.sample ? book.route : null
  const [fields, setFields] = useState<Fields>(() => ({
    from: initial ? { text: initial[0] } : stationValue(saved ? stationMap.get(saved.from) : undefined),
    to: initial ? { text: initial[1] } : stationValue(saved ? stationMap.get(saved.to) : undefined),
  }))
  const [premium, setPremium] = useState(() => !!saved && legsOf(saved).some(l => needsTicket(lineOf(l.lineId)!)))
  const [error, setError] = useState('')
  const [results, setResults] = useState<Journey[] | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [selected, setSelected] = useState(0)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const [busy, setBusy] = useState(false)
  const request = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(request.current), [])
  useEffect(() => {
    if (results) {
      resultHeading.current?.focus({ preventScroll: true })
      resultHeading.current?.scrollIntoView({ block: 'start' })
    }
  }, [results])

  function reset(next: Fields) {
    window.clearTimeout(request.current)
    setFields(next)
    setResults(null)
    setSelected(0)
    setShowAll(false)
    setBusy(false)
    setError('')
  }

  function focusInput(label: string) {
    const control = form.current?.querySelector<HTMLInputElement>('input[name="' + label + '"]')
    control?.focus({ preventScroll: true })
    control?.scrollIntoView({ block: 'center' })
  }

  function search(input: Fields) {
    reset(input)
    const resolved = { ...input }
    for (const key of ['from', 'to', 'via'] as const) {
      const field = input[key]
      if (!field) continue
      const station = field.station ?? exactStation(field.text)
      if (!station) {
        focusInput(labels[key])
        if (!field.text.trim()) return setError(labels[key] + 'を入力してください。')
        return setError(labels[key] + (searchStations(field.text).length
          ? 'の候補から、都道府県や路線を確認して駅を選んでください。' : 'が見つかりません。駅名や読みを確認してください。'))
      }
      if (!selectable.has(station.id)) return setError(station.name + 'は運休などのため現在選べません。')
      resolved[key] = stationValue(station)
    }
    setFields(resolved)
    const from = resolved.from.station!.id, to = resolved.to.station!.id, via = resolved.via?.station?.id
    if (from === to) return setError('乗車駅と降車駅は別の駅を選んでください。')
    if (via === from || via === to) return setError('経由駅には途中の駅を選んでください。')
    if (!premium && [from, to, via].some(id => id && linesAt(id).every(needsTicket))) {
      return setError('この駅を選ぶには「新幹線・成田エクスプレスを含める」をオンにしてください。')
    }
    setBusy(true)
    request.current = window.setTimeout(() => {
      const found = searchJourneys({ from, to, via, changeAtVia: resolved.changeAtVia, premium })
      const same = saved && saved.from === from && saved.to === to && !via
        && legsOf(saved).every(l => premium || !needsTicket(lineOf(l.lineId)!))
      if (same) {
        const current = { route: saved, section: routeStations(saved), legs: legsOf(saved), cost: 0 }
        setResults([current, ...found.filter(t => routeKey(t.route) !== routeKey(saved))].slice(0, 8))
      } else setResults(found)
      setBusy(false)
    }, 20)
  }

  function change(key: keyof typeof labels, value: FieldValue) {
    const next = { ...fields, [key]: value }
    if (value.station && next.from.station && next.to.station && (!next.via || next.via.station)) search(next)
    else reset(next)
  }

  const choice = results?.[selected]
  return (
    <div className="journey-search">
      <form ref={form} onSubmit={e => { e.preventDefault(); search(fields) }}>
        <p className="sub">定期券の両端の駅を入力して、経路を比べましょう。</p>
        <div className="journey-inputs">
          <StationField label="乗車駅" placeholder="例　吉祥寺" value={fields.from} change={v => change('from', v)} />
          {fields.via && <StationField label="経由駅" placeholder="例　新宿" value={fields.via} change={v => change('via', v)} />}
          <StationField label="降車駅" placeholder="例　池袋" value={fields.to} change={v => change('to', v)} />
          <button className="icon-button swap-fields" type="button" aria-label="乗車駅と降車駅を入れ替える"
            onClick={() => {
              const next = { ...fields, from: fields.to, to: fields.from }
              if (results) search(next)
              else reset(next)
            }}><ArrowUpDown size={18} /></button>
        </div>
        <button className="via-button text-button" type="button"
          onClick={() => reset({ ...fields, via: fields.via ? undefined : stationValue(), changeAtVia: false })}>
          {fields.via ? <><X />経由駅を外す</> : <><Plus />経由駅を指定</>}
        </button>
        {fields.via && <label className="ticket-toggle">
          <input type="checkbox" checked={!!fields.changeAtVia} onChange={e => {
            const next = { ...fields, changeAtVia: e.target.checked }
            if (results) search(next)
            else reset(next)
          }} />
          経由駅で乗り換える
        </label>}
        <label className="ticket-toggle">
          <input type="checkbox" checked={premium} onChange={e => { setPremium(e.target.checked); reset(fields) }} />
          新幹線・成田エクスプレスを含める
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button className={results ? 'button outline wide' : 'button primary wide'} disabled={busy}>
          <Search size={18} />{busy ? '検索中…' : '経路を検索'}
        </button>
      </form>
      {results && (
        <section className="journey-results" aria-label="経路の候補">
          <div className="journey-result-header">
            <h3 ref={resultHeading} tabIndex={-1}>
              {results.length ? `${results.length}件の経路候補` : '経路が見つかりませんでした'}
            </h3>
            <button className="subtle-link" type="button" onClick={() => focusInput('乗車駅')}>駅を変更</button>
          </div>
          {!results.length ? (
            <>
              <p className="sub">乗り換えは{maxTransfers}回までです。{fields.via ? '経由駅を外すか、' : ''}
                区間を分けてお試しください。{!premium && '新幹線を使う場合は上の項目をオンにしてください。'}</p>
              <button className="text-button" onClick={direct}><TrainFront />路線を指定して探す</button>
            </>
          ) : (
            <>
              <p className="fine">定期券に記載された経路を選んでください。乗換回数は登録路線・系統の切り替えを数えています。実際の乗換や停車駅は列車によって異なります。</p>
              {results.slice(0, showAll ? results.length : 4).map((trip, i) =>
                <Option key={routeKey(trip.route)} trip={trip} saved={trip.route === saved}
                  current={i === selected} pick={() => setSelected(i)} />)}
              {results.length > 4 && !showAll && <button className="text-button center"
                onClick={() => setShowAll(true)}>ほかの経路を表示（{results.length - 4}件）</button>}
            </>
          )}
        </section>
      )}
      {choice && <div className="journey-confirm">
        <span aria-live="polite">{stationName(choice.route.from)} → {stationName(choice.route.to)} ・ {choice.section.length}駅
          <b>{choice.legs.length > 1 ? transferSummary(choice.legs) + '経由' : lineOf(choice.route.lineId)!.shortName}</b>
        </span>
        <button className="button primary wide" onClick={() => setRoute(choice.route)}>この経路で探す<ArrowRight /></button>
      </div>}
      {!choice && <p className="fine journey-note">乗り換えは{maxTransfers}回まで。時刻や運賃、定期券の有効範囲の判定は行いません。</p>}
    </div>
  )
}
