import { useState } from 'react'
import { ArrowRight, ArrowRightLeft, ChevronRight, MapPin, PencilLine, Search, Ticket } from 'lucide-react'
import { useTrip } from '../useTrip'
import {
  defaultRoute, directionName, lineOf, lineRange, lines, routeLabel, optionVia, routeOptions, routeStations,
  sample, shorterDirection, stationName, viaLabel, yamanote,
} from '../lib/route'
import type { LineHit } from '../lib/railSearch'
import type { Direction, Line, Route } from '../types'
import { Dialog } from './Dialog'
import { LineSearch } from './LineSearch'
import { JourneySearch, transferSummary } from './JourneySearch'

export function RouteButton() {
  const { book, show, section, line } = useTrip()
  const route = book.route ?? sample
  return (
    <button className="route-button" onClick={() => show('route')}>
      <span className="route-type">
        <span className="line-dot" style={{ background: line.color }} />
        {route.sample && 'サンプル · '}{route.legs
          ? '乗換' + (route.legs.length - 1) + '回・' + transferSummary(route.legs) + '経由'
          : line.shortName}{route.direction && ' ' + directionName(line, route.direction)}
        {route.via && `（${stationName(route.via)}経由）`}
      </span>
      <strong>
        <span>{stationName(route.from)}</span> <ArrowRight size={16} /> <span>{stationName(route.to)}</span>
      </strong>
      <span className="station-count">{section.length}駅</span>
      <span className="route-edit"><PencilLine size={15} /><span><span className="sr-only">定期区間を</span>変更</span></span>
    </button>
  )
}

// 乗降駅の変更で全国分の選択肢を作り直さない。
const groups = new Map<string, Line[]>()
for (const line of lines) {
  if (!groups.has(line.operator)) groups.set(line.operator, [])
  groups.get(line.operator)!.push(line)
}
const lineOptions = [...groups].map(([operator, list]) => (
  <optgroup label={operator} key={operator}>
    {list.map(l => (
      <option key={l.id} value={l.id} disabled={l.stations.every(s => s.restriction)}>{l.name}</option>
    ))}
  </optgroup>
))

export function RouteDialog({ startWithList }: { startWithList: boolean }) {
  const { book, show, setRoute } = useTrip()
  const [list, setList] = useState(startWithList)
  const [journey, setJourney] = useState(!startWithList)
  const [input, setInput] = useState<[string, string]>()
  const [route, set] = useState<Route>({ ...(book.route && !book.route.legs ? book.route : yamanote), sample: false })
  const line = lineOf(route.lineId)!
  const section = routeStations(route)
  const options = routeOptions(route)
  const close = () => show(null)

  function choose(next: Route) {
    const updated = { ...next, via: undefined }
    if (lineOf(next.lineId)?.loop) updated.direction = shorterDirection(updated)
    set(updated)
  }

  function select({ line, matches }: LineHit) {
    const initial = defaultRoute(line)
    const [start, end] = matches
    if (start) {
      const to = end?.id ?? (start.id === initial.to ? initial.from : initial.to)
      choose({ ...initial, from: start.id, to })
    } else if (line.id !== route.lineId) {
      set(initial)
    }
    setList(false)
  }

  function reverse() {
    const next = { ...route, from: route.to, to: route.from }
    if (route.direction) next.direction = route.direction === 'inner' ? 'outer' : 'inner'
    set(routeStations(next).length ? next : { ...next, via: undefined })
  }

  if (list) return <LineSearch select={select} close={close} compare={pair => {
    setInput(pair)
    setList(false)
    setJourney(true)
  }} />

  const stationOptions = line.stations.map(station =>
    <option key={station.id} value={station.id} disabled={!!station.restriction}>
      {station.name}{station.restriction && `（${station.restriction}）`}
    </option>
  )
  const blocked = line.stations.find(s => s.restriction && (s.id === route.from || s.id === route.to))
  const message = blocked ? `${blocked.name}は${blocked.restriction}です。ほかの駅を選んでください。`
    : route.from === route.to ? '乗車駅と降車駅は別の駅を選んでください。'
      : 'この向きには進めません。乗降駅を見直してください。'

  return (
    <Dialog title="定期区間を選ぶ" close={close} className="route-dialog">
      <div className="dialog-body">
        <h2><Ticket />定期区間を選ぶ</h2>
        <div className="route-tabs" role="group" aria-label="探し方">
          <button aria-pressed={journey} onClick={() => setJourney(true)}>駅から探す</button>
          <button aria-pressed={!journey} onClick={() => setJourney(false)}>路線から選ぶ</button>
        </div>
        {journey ? <JourneySearch initial={input} direct={() => setJourney(false)} /> : <>
        <p className="sub">路線を選び、定期券に含まれる区間を指定してください。</p>
        <button className="find-line" onClick={() => setList(true)}>
          <Search size={18} />駅名・路線名で探す<ChevronRight size={16} />
        </button>
        <div className="route-form">
          <label htmlFor="line">路線</label>
          <select id="line" value={route.lineId} onChange={e => set(defaultRoute(lineOf(e.target.value)!))}>
            {lineOptions}
          </select>
          <p className="line-range"><span className="line-dot" style={{ background: line.color }} />
            {line.name.length > 13 && line.name + ' ／ '}{lineRange(line)}
          </p>
          <div className="station-inputs">
            <label>乗車駅<select value={route.from} onChange={e => choose({ ...route, from: e.target.value })}>{stationOptions}</select></label>
            <button className="icon-button swap" aria-label="乗車駅と降車駅を入れ替える" onClick={reverse}>
              <ArrowRightLeft size={19} />
            </button>
            <label>降車駅<select value={route.to} onChange={e => choose({ ...route, to: e.target.value })}>{stationOptions}</select></label>
          </div>
          {(stationName(route.from).length > 10 || stationName(route.to).length > 10) &&
            <p className="selected-stations">{routeLabel(route)}</p>}
          {line.loop && !!section.length && (
            <div className="choose-direction" role="group" aria-label="経路の向き">
              {(['inner', 'outer'] as Direction[]).map(direction => {
                const through = routeStations({ ...route, direction })
                return (
                  <button key={direction} aria-pressed={route.direction === direction}
                    onClick={() => set({ ...route, direction })}>
                    <b>{directionName(line, direction)} <span>{through.length}駅</span></b>
                    <small>{viaLabel(through)}</small>
                  </button>
                )
              })}
            </div>
          )}
          {options.length > 1 && (
            <div className="choose-direction" role="group" aria-label="経由駅">
              {options.map((path, index) => {
                const via = optionVia(options, index)
                const value = index === 0 ? undefined : via
                return (
                  <button key={index} aria-pressed={route.via === value}
                    onClick={() => set({ ...route, via: value })}>
                    <b>{via ? stationName(via) + '経由' : '本線'} <span>{path.length}駅</span></b>
                  </button>
                )
              })}
            </div>
          )}
          <p className={section.length ? 'route-notice' : 'error'} role="status">
            <MapPin size={16} />
            {section.length ? `両端を含む ${section.length}駅から探します` : message}
          </p>
          {!!section.length && (
            <details className="route-preview">
              <summary>区間内の駅を確認する</summary>
              <p>{section.map(s => s.name).join(' → ')}</p>
            </details>
          )}
          {line.note && <p className="fine route-note">{line.note}</p>}
        </div>
        <button className="button primary wide" disabled={!section.length} onClick={() => setRoute(route)}>
          この区間で探す <ArrowRight />
        </button>
        </>}
        <button className="text-button center" onClick={() => setRoute(sample)}>サンプルで試す <ChevronRight /></button>
        <p className="fine">サンプルは東西線の高田馬場〜大手町です。区間を変えても保存先や訪問記録は残ります。</p>
        {book.route && <button className="subtle-link center" onClick={() => setRoute(null)}>区間の設定を解除して最初の画面に戻る</button>}
      </div>
    </Dialog>
  )
}
