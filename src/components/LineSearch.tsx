import { useState } from 'react'
import { ChevronRight, Search, TrainFront } from 'lucide-react'
import { catalogLabel, prefectures, railDate, regions, selectable, stations } from '../data/rail'
import { lineRange } from '../lib/route'
import { hitLabel, searchLines, type LineHit } from '../lib/railSearch'
import { Dialog } from './Dialog'

const pageSize = 20

type Props = { select: (hit: LineHit) => void; close: () => void; compare: (pair: [string, string]) => void }

export function LineSearch({ select, close, compare }: Props) {
  const [query, setQuery] = useState('')
  const [pref, setPref] = useState(0)
  const [limit, setLimit] = useState(pageSize)
  const hits = searchLines(query, pref)
  const words = query.trim().split(/[\s→〜～]+/u)

  function search(text: string, code: number) {
    setQuery(text)
    setPref(code)
    setLimit(pageSize)
  }

  return (
    <Dialog title="対応路線と区間" close={close} className="line-dialog route-dialog">
      <div className="dialog-body">
        <h2><TrainFront />路線・駅を探す</h2>
        <p className="sub">{catalogLabel}</p>
        <div className="line-query route-form">
          <label className="rail-search">
            <span className="sr-only">駅名・路線名</span>
            <Search size={18} />
            <input type="search" placeholder="例　新宿 八王子、やまのてせん" value={query}
              maxLength={80} onChange={e => search(e.target.value, pref)}
              onKeyDown={e => {
                if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return
                if (hits.length === 1 && hits[0].line.stations.some(s => !s.restriction)) {
                  // 開いたばかりのダイアログの「閉じる」に Enter を引き継がない。
                  e.preventDefault()
                  select(hits[0])
                }
              }} />
          </label>
          <label>
            <span className="sr-only">都道府県</span>
            <select value={pref} onChange={e => search(query, Number(e.target.value))}>
              <option value="0">全国</option>
              {regions.map(([region, list]) => (
                <optgroup key={region} label={region}>
                  {list.split(' ').map(name => <option key={name} value={prefectures.indexOf(name)}>{name}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
        </div>
        <p className="fine">駅名を2つ、スペースで区切ると両方を通る路線が見つかります。</p>
        {words.length === 2 && <button className="find-line" onClick={() => compare([words[0], words[1]])}>
          <Search size={16} />乗り換えを含めて探す<ChevronRight size={16} />
        </button>}
        <div className="line-summary">
          <b role="status">{query || pref ? `${hits.length}件の路線・系統` : '主な路線から探す'}</b>
          {!!(query || pref) && <button className="subtle-link" onClick={() => search('', 0)}>条件をクリア</button>}
        </div>
        {!hits.length && <p className="sub">一致する路線がありません。駅名をひとつにするか、ひらがなでお試しください。</p>}
        <div className="line-group">
          {hits.slice(0, limit).map(hit => {
            const { line, matches } = hit
            const limited = line.stations.every(s => s.restriction)
            return (
              <button key={line.id} disabled={limited} onClick={() => select(hit)}>
                <span className="line-dot" style={{ background: line.color }} />
                <span className="line-match">
                  <b>{line.name}</b>
                  <small>{lineRange(line)}{!line.loop && ` ・ ${line.stations.length}駅`}</small>
                  {!!matches.length && <small className="match-stations">{hitLabel(hit)}</small>}
                  {limited && <small>{line.note}</small>}
                </span>
                {!limited && <ChevronRight />}
              </button>
            )
          })}
        </div>
        {hits.length > limit && <button className="button outline wide show-lines"
          onClick={() => setLimit(limit + pageSize)}>さらに{Math.min(hits.length - limit, pageSize)}件表示</button>}
        <p className="fine">{railDate} 時点のデータです。収録した{stations.length.toLocaleString('ja-JP')}駅のうち、区間に選べるのは{selectable.size.toLocaleString('ja-JP')}駅です。長期運休区間や臨時駅などは選択対象から外しています。</p>
      </div>
    </Dialog>
  )
}
