import { useEffect, useId, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { prefectures, selectable } from '../data/rail'
import { linesAt } from '../lib/journeys'
import { searchStations } from '../lib/railSearch'
import type { Station } from '../types'

export type FieldValue = { text: string; station?: Station }

export function stationValue(station?: Station): FieldValue {
  return { text: station?.name ?? '', station }
}

type Props = {
  label: string
  placeholder: string
  value: FieldValue
  change: (value: FieldValue) => void
}

export function stationInfo(station: Station) {
  const services = linesAt(station.id)
  const names = services.slice(0, 2).map(line => line.shortName).join('・')
  return prefectures[station.prefecture] + '　' + (names ? names + (services.length > 2 ? ' ほか' : '') : '現在は選べません')
}

export function StationField({ label, placeholder, value, change }: Props) {
  const id = useId()
  const field = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [cursor, setCursor] = useState(-1)
  const [limit, setLimit] = useState(7)
  const open = expanded && !!value.text.trim() && !value.station
  const all = open ? searchStations(value.text) : []
  const hits = all.slice(0, limit)

  // blur はボタンの click よりも早い。先に候補を畳むとタップ先がずれるため、
  // ポインタの場合はクリック確定時、キーボードの場合は Tab で閉じる。
  useEffect(() => {
    if (!open) return
    const outside = (e: MouseEvent) => {
      if (!field.current?.contains(e.target as Node)) setExpanded(false)
    }
    document.addEventListener('click', outside, true)
    return () => document.removeEventListener('click', outside, true)
  }, [open])

  function select(station: Station) {
    if (!selectable.has(station.id)) return
    change(stationValue(station))
    setExpanded(false)
    setCursor(-1)
    input.current?.blur()
  }

  function type(text: string) {
    change({ text })
    setCursor(-1)
    setLimit(7)
    setExpanded(true)
  }

  return (
    <div ref={field} className="station-field">
      <div className="station-control">
        <label htmlFor={id}>{label}</label>
        <input ref={input} id={id} name={label} role="combobox" autoComplete="off" maxLength={70}
          aria-expanded={open} aria-controls={open ? id + '-list' : undefined} aria-autocomplete="list"
          aria-activedescendant={open && hits[cursor] ? id + '-' + cursor : undefined}
          placeholder={placeholder} value={value.text} enterKeyHint="search"
          onFocus={e => { setExpanded(true); e.target.select() }} onChange={e => type(e.target.value)}
          onKeyDown={e => {
            if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return
            if (e.key === 'Tab') setExpanded(false)
            if (open && e.key === 'Escape') {
              e.preventDefault()
              setExpanded(false)
            } else if (open && hits.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
              e.preventDefault()
              const next = e.key === 'ArrowUp'
                ? (cursor < 1 ? hits.length - 1 : cursor - 1)
                : (cursor + 1) % hits.length
              setCursor(next)
              document.getElementById(id + '-' + next)?.scrollIntoView({ block: 'nearest' })
            } else if (open && e.key === 'Enter' && hits[cursor]) {
              e.preventDefault()
              select(hits[cursor].station)
            }
          }} />
        {value.text && <button type="button" className="clear-station" aria-label={label + 'をクリア'}
          onClick={() => { type(''); input.current?.focus() }}><X size={16} /></button>}
      </div>
      {value.station && <small className="station-picked">{stationInfo(value.station)}</small>}
      {open && (
        <div className="station-hits" onMouseDown={e => e.preventDefault()}>
          <div id={id + '-list'} role="listbox" aria-label={label + 'の候補'}>
            {hits.map(({ station }, i) => (
              <button key={station.id} id={id + '-' + i} type="button" role="option"
                aria-selected={i === cursor} tabIndex={-1} onClick={() => select(station)}
                disabled={!selectable.has(station.id)}>
                <b>{station.name}</b><small>{stationInfo(station)}</small>
              </button>
            ))}
          </div>
          {!hits.length && <p className="fine">駅が見つかりません。ひらがなでも探せます。</p>}
          {all.length > hits.length && <button type="button" className="subtle-link"
            onClick={() => setLimit(limit + 10)}>候補をもっと見る</button>}
        </div>
      )}
    </div>
  )
}
