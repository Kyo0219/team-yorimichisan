import { useState } from 'react'
import { Bookmark, ChevronRight, Dices, ExternalLink, Share2, Sparkles, Stamp, Ticket } from 'lucide-react'
import { APP_NAME, TEAM_NAME, shareMessage } from '../config'
import { allPhotos } from '../data'
import { lines, routeLabel, sample } from '../lib/route'
import { catalogLabel, databaseUrl, mlitUrl, railDate } from '../data/rail'
import { placesUrl } from '../lib/guide'
import { maxTransfers, transfers } from '../lib/transfers'
import { useTrip } from '../useTrip'
import { Dialog, External } from './Dialog'

export function About() {
  const { show } = useTrip()
  const [message, setMessage] = useState('')
  async function share() {
    const url = location.href.split(/[?#]/)[0]
    try {
      if (navigator.share) await navigator.share({ title: APP_NAME, text: shareMessage(), url })
      else {
        await navigator.clipboard.writeText(`${shareMessage()} ${url}`)
        setMessage('共有文とリンクをコピーしました。')
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setMessage(`${shareMessage()} ${url}`)
    }
  }
  return (
    <Dialog title="使い方" close={() => show(null)}>
      <div className="dialog-body help">
        <h2>{APP_NAME}の使い方</h2>
        <ol>
          <li><Ticket /><span><b>定期の経路を選ぶ</b>乗車駅と降車駅を入力し、乗換駅や途中駅を見比べて選びます。経由駅を1つ指定できます。乗り換えは{maxTransfers}回まで。東西線のサンプル（{routeLabel(sample)}）も使えます。</span></li>
          <li><Dices /><span><b>駅とスポットを見つける</b>最初はおまかせで1件を提案します。予算・時間・気分を変えてルーレットを回したり、「さがす」で駅ごとに見比べたりできます。</span></li>
          <li><Sparkles /><span><b>言葉で相談する</b>対応ブラウザでは Qwen3 がこの端末で気分や予算を読み取ります。条件に合う場所がそのまま表示されます。初回の取得は約360 MB。手動でも条件を指定できます。</span></li>
          <li><Bookmark /><span><b>「行きたい」に保存する</b>しおりを押すと保存。もう一度押すと解除できます。</span></li>
          <li><Stamp /><span><b>「行ってきた！」でスタンプを押す</b>駅ごとに1つ。間違えたら「きろく」から取り消せます。</span></li>
        </ol>
        <button className="text-button center" onClick={() => show('lines')}>{catalogLabel}の対応区間を見る<ChevronRight /></button>
        <p className="fine">経路は駅の並びをもとにした候補です。時刻表や運行状況とは連動しません。環状線の向きや定期券に記載の路線・駅をご確認ください。</p>
        <p className="fine">「地図の候補」は公開データから抽出しています。料金・時間指定のときは確認済みのスポットから選びます。施設情報のない駅は周辺地図で公園やカフェを探せます。</p>
        <p className="fine">路線が違っても同じ駅のスタンプは共通です。徒歩は記載の出口からの目安です。列車の停車駅や乗り換えは事前にご確認ください。</p>
        <p className="fine">区間・保存先・訪問はこのブラウザにだけ残ります。サイトデータを消すと記録も消えます。位置情報は使いません。地図や公式情報は外部のサイトで開きます。</p>
        <p className="fine">運賃や定期券の有効範囲は判定しません。料金は目安です。営業状況・学割の適用条件は公式情報でご確認ください。</p>
        <button className="button outline wide" onClick={share}><Share2 />アプリを共有</button>
        <p className="fine" role="status">{message}</p>
        <button className="text-button center" onClick={() => show('credits')}>出典とクレジット<ChevronRight /></button>
      </div>
    </Dialog>
  )
}

export function Credits() {
  const { show } = useTrip()
  return (
    <Dialog title="出典とクレジット" close={() => show(null)}>
      <div className="dialog-body credits">
        <h2>出典とクレジット</h2>
        <p>制作チーム　{TEAM_NAME}</p>
        <details className="sources">
          <summary>鉄道データ・対応区間</summary>
          <p>{railDate} 作成。駅名・読み・座標・駅順を抽出し、旧路線の整理、支線と運転系統の追加、IDの変換を行いました。</p>
          <External href={databaseUrl}>Seo-4d696b75 / station_database v20261130</External>
          <External href="https://ekidata.jp/">原データ 駅データ.jp</External>
          <External href={mlitUrl}>国土交通省 国土数値情報「鉄道データ」2025年</External>
          <External href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</External>
          <p>一部路線の追加確認に使用した事業者などの案内</p>
          {lines.filter(line => line.sourceUrl !== databaseUrl).map(line => (
            <External key={line.id} href={line.sourceUrl}>{line.name} <ExternalLink size={14} /></External>
          ))}
        </details>
        <details className="sources">
          <summary>徒歩での乗り換え案内（{transfers.length}組）</summary>
          <p>駅名や駅IDが異なる駅をつなぐ際に参照した案内です。改札や定期券の扱いは各社にご確認ください。</p>
          {transfers.map(([a, b, url, title]) => (
            <External key={a + '-' + b} href={url}>{title}<ExternalLink size={14} /></External>
          ))}
        </details>
        <details className="sources">
          <summary>周辺地図の候補と利用条件</summary>
          <p>Overture Maps Foundation, Places 2026-12-16.0 を加工。駅周辺の施設の抽出、分類の整理、座標の丸めを行いました。施設・事業者による確認は受けていません。</p>
          <External href={placesUrl}>Overture Maps Places</External>
          <External href="https://docs.overturemaps.org/attribution/#places">データ提供元と利用条件</External>
          <p>Overture・Microsoft・Uberall</p>
          <External href="./rail/CDLA-Permissive-2.0.txt">CDLA Permissive 2.0</External>
          <External href="https://creativecommons.org/publicdomain/zero/1.0/">AllThePlaces（CC0 1.0）</External>
          <p>© Foursquare Labs, Inc. All rights reserved.</p>
          <External href="./rail/NOTICE.txt">Foursquare OS Places NOTICE</External>
          <External href="./rail/Apache-2.0.txt">Apache License 2.0</External>
        </details>
        <p>各スポットの出典やデータの確認日は詳細に掲載しています。鉄道会社や各施設とは独立した学生制作のアプリです。</p>
        <p>ホームの風景と食品などの挿絵は ImageGen で制作したイメージです。写真は季節や現在の様子と異なることがあります。</p>
        <p>書体　<External href="./fonts/Shippori-OFL.txt">Shippori Mincho</External> ／ <External href="./fonts/ZenMaru-OFL.txt">Zen Maru Gothic</External>（一部の文字を収録）</p>
        <p>端末内AI　<External href="https://github.com/mlc-ai/web-llm">WebLLM</External> ／ <External href="https://huggingface.co/mlc-ai/Qwen3-0.6B-q4f16_1-MLC">Qwen3 0.6B</External></p>
        <p><External href="./licenses.txt">使用ライブラリのライセンス</External></p>
        <h3>写真（{allPhotos.length}枚）</h3>
        <p>「駅周辺の風景」「駅の風景」は、その駅や周辺の街を紹介する参考写真です。</p>
        {allPhotos.map(p =>
          <div className="credit" key={p.file ?? p.imageUrl}>
            <External href={p.sourceUrl}>{p.title}</External> ／ {p.author} ／ <External href={p.licenseUrl}>{p.license}</External>
            <p className="fine">{p.note}</p>
          </div>
        )}
      </div>
    </Dialog>
  )
}
