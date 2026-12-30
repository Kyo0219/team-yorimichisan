import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Clock3, Dices, Heart, Search, Sparkles, Wallet } from 'lucide-react'
import { consult, supportsModel } from '../ai/consult'
import type { ModelMessage } from '../ai/interpret'
import { noFilters } from '../lib/roulette'
import { companions, moods, type Criteria, type Tag } from '../types'
import { Dialog } from './Dialog'

type EditorProps = { initial: Criteria; apply: (criteria: Criteria) => void }

function CriteriaEditor({ initial, apply, direct }: EditorProps & { direct: boolean }) {
  const [value, set] = useState(initial)
  function toggle(tag: Tag) {
    const group = (companions as readonly string[]).includes(tag)
    const next = value.tags.filter(t => !group || !(companions as readonly string[]).includes(t))
    set({ ...value, tags: value.tags.includes(tag) ? value.tags.filter(t => t !== tag) : [...next, tag] })
  }

  return (
    <form onSubmit={e => { e.preventDefault(); apply(value) }} className="filter-form">
      <div className="filter-row">
        <label htmlFor="budget"><Wallet />予算の上限</label>
        <span className="number-wrap">
          <input id="budget" type="number" min="0" max="99999" inputMode="numeric" placeholder="指定なし"
            value={value.budget ?? ''} onChange={e => set({ ...value, budget: e.target.value === '' ? null : e.target.valueAsNumber })} /> 円
        </span>
      </div>
      <div className="chips">
        {[null, 0, 300, 500, 1000].map(n => <button key={String(n)} type="button" aria-pressed={value.budget === n}
          onClick={() => set({ ...value, budget: n })}>{n === null ? '指定なし' : n === 0 ? '無料' : `${n}円`}</button>)}
      </div>
      <div className="filter-row">
        <label htmlFor="minutes"><Clock3 />使える時間</label>
        <span className="number-wrap">
          <input id="minutes" type="number" min="1" max="1440" inputMode="numeric" placeholder="指定なし"
            value={value.minutes ?? ''} onChange={e => set({ ...value, minutes: e.target.value === '' ? null : e.target.valueAsNumber })} /> 分
        </span>
      </div>
      <div className="chips">
        {[null, 20, 30, 40, 60].map(n => <button key={String(n)} type="button" aria-pressed={value.minutes === n}
          onClick={() => set({ ...value, minutes: n })}>{n === null ? '指定なし' : `${n}分`}</button>)}
      </div>
      <p className="fine">駅からの往復徒歩と滞在時間の合計です。</p>
      <div className="filter-row"><strong><Heart />気分・過ごし方</strong><small>複数選択可</small></div>
      <div className="chips">
        {[...companions, ...moods].map(tag => <button type="button" key={tag} aria-pressed={value.tags.includes(tag)} onClick={() => toggle(tag)}>{tag}</button>)}
      </div>
      <div className="form-actions">
        <button type="button" className="subtle-link" onClick={() => set(noFilters)}>すべてリセット</button>
        <button className="button primary" type="submit">
          {direct ? <><Search />この条件で探す</> : <><Dices />この条件で回す</>}
        </button>
      </div>
    </form>
  )
}

type FiltersProps = EditorProps & {
  ai: boolean
  direct: boolean
  onResult: (criteria: Criteria) => void
  close: () => void
}
const example = '授業で疲れた。ひとりで静かに過ごしたい。500円までで、40分しかない'
const exampleChips = [
  'テスト期間で疲れた…',
  'ワンコインで甘いもの食べたい',
  '雨の日でも行ける静かな場所',
  '30分くらいでリフレッシュしたい',
]

export function Filters({ ai, direct, initial, apply, onResult, close }: FiltersProps) {
  const [manual, setManual] = useState(!ai)
  const [supported, setSupported] = useState<boolean | null>(null)
  const [text, setText] = useState('')
  const [message, setMessage] = useState<ModelMessage | null>(null)
  const cancel = useRef<() => void>(null)
  useEffect(() => {
    if (ai) void supportsModel().then(setSupported)
    return () => cancel.current?.()
  }, [ai])

  function start() {
    setMessage({ type: 'progress', percent: 0, loading: false })
    try {
      cancel.current = consult(text.trim(), update => {
        if (update.type === 'result') onResult(update.criteria)
        else setMessage(update)
      })
    } catch {
      setMessage({ type: 'error' })
    }
  }

  function editManually() {
    cancel.current?.()
    setMessage(null)
    setManual(true)
  }

  const busy = message?.type === 'progress' || message?.type === 'inferring'
  const heading = manual ? '条件を選ぶ' : '言葉で相談'

  return (
    <Dialog title={heading} close={close} className="filters-dialog">
      <div className="dialog-body">
        <h2>{!manual && <Sparkles />}{heading}</h2>
        {manual
          ? <CriteriaEditor initial={initial} apply={apply} direct={direct} />
          : <div className="ai-form">
              <p className="sub">今の気分や使える時間を教えてください。条件に合う場所をすぐに表示します。</p>
              <textarea value={text} maxLength={240} onChange={e => setText(e.target.value)} disabled={busy}
                aria-label="今の気分や希望" placeholder={example} rows={4} />
              <div className="example-chips" aria-label="例文">
                {exampleChips.map(chip =>
                  <button key={chip} type="button" disabled={busy} aria-pressed={text === chip}
                    onClick={() => setText(chip)}>{chip}</button>
                )}
              </div>
              <button className="subtle-link" disabled={busy} onClick={() => setText(example)}>例文を入れる</button>
              <div className="ai-note">
                <strong>初回の通信は約360 MB。Wi-Fi 推奨</strong>
                <p>Qwen3 0.6B（4ビット版）がこの端末で条件を読み取ります。相談文や定期区間は外部に送信しません。モデルがブラウザに保存されていれば、次回は再利用します。</p>
              </div>
              {supported === false && <p className="error" role="status">この環境では端末内AIを使えません。WebGPU と半精度演算に対応したブラウザが必要です。手動で同じ条件を選べます。</p>}
              {message?.type === 'error' && (
                <p className="error" role="alert">
                  AIで読み取れませんでした。
                  {message.stage === 'inference' ? '文章を短くしてお試しください。'
                    : message.stage === 'timeout' ? '2分間進捗がなかったため中止しました。通信環境をご確認ください。'
                    : 'モデルの準備に失敗しました。通信や空き容量をご確認ください。'}
                  手動でも条件を選べます。
                </p>
              )}
              {busy ? (
                <div className="ai-progress">
                  <p role="status">{message.type === 'inferring' ? '端末内で読み取り中…'
                    : `${message.loading ? 'モデルを準備中' : 'モデルを取得中'}　${message.percent}%`}</p>
                  <progress aria-label="端末内AIの進捗" max="100" value={message.type === 'progress' ? message.percent : undefined} />
                  <button className="button outline wide" onClick={() => { cancel.current?.(); setMessage(null) }}>キャンセル</button>
                </div>
              ) : supported !== false && (
                <button className="button primary wide" onClick={start} disabled={!text.trim() || !supported}>
                  {message?.type === 'error' ? 'もう一度試す' : 'モデルを取得して探す'}<ArrowRight />
                </button>
              )}
              <button className="text-button center" onClick={editManually}>手動で条件を選ぶ<ArrowRight /></button>
            </div>}
      </div>
    </Dialog>
  )
}
