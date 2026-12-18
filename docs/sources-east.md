# 九段下・竹橋・大手町の情報更新メモ

2026年12月17日に確認。編集先は [east.json](../src/data/east.json) です。各スポットの `sourceUrl` と `additionalUrls` から、料金・開館日・営業時間を再確認してください。往復の徒歩時間に足す滞在時間は、紹介したことを一つ試す場合のチームの目安です。構内移動や行列の時間には余裕をみてください。

美術館のカレンダーは自動取得時に HTTP 403 を返したため、公式サイトの検索結果と美術館の公表資料を照合しました。発表前に実機でもリンクを確認してください。

## 発表前に確認すること

- **1月16日は東京国立近代美術館の所蔵作品展の会期外です。** [美術館の2027年予定表の4ページ](https://www.momat.go.jp/wp-content/uploads/2026/10/MOMAT_2027schedule_release_1020.pdf#page=4) では、今の会期は1月11日まで、次は2月9日〜5月9日。次の会期では一般1,000円、大学生500円に変わる予定です。`momat` の期限を延ばすだけでは古い料金が表示されます。更新は [開館カレンダー](https://www.momat.go.jp/calendar) で次の会期と例外日を確認してから行い、時間帯別料金と特典も見直してください。
- [国立美術館キャンパスメンバーズ加盟校一覧](https://www.campusmembers.jp/members.html) の**東京国立近代美術館の欄**を確認します。2026年10月版では早稲田大学と慶應義塾大学が対象です。[窓口で利用を伝え、学生証を提示](https://www.campusmembers.jp/faq.html)します。[所蔵作品展と企画展の条件](https://www.campusmembers.jp/exhibition.html)は違います。今の会期の夜間料金は [館の所蔵作品展案内](https://www.momat.go.jp/events/20260929) に掲載されています。同ページで案内される秋のイベントは終了しているため、アプリの候補には含めていません。
- 1月16日に学割を試す候補は [昭和館の常設展示](https://www.showakan.go.jp/information/) です。高校・大学生200円、中学生以下無料。学生証の提示要否は案内に明記がないため要確認です。
- [国立公文書館のエレベーター工事のお知らせ](https://www.archives.go.jp/news/pdf/20261113.pdf) では2026年12月15日〜2027年2月27日に閲覧室が原則閉室予定です。紹介先は常設展示室です。[展示室の開館情報](https://www.archives.go.jp/guide/visitorsguide.html) と当日の利用経路を確認してください。
- 毎週の定休日に加え、[内閣府の祝日一覧](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) と各施設の案内を照合して2027年3月までの例外日を入れました。[東御苑は1月11日に公開、翌12日は休園](https://www.kunaicho.go.jp/visit/higashigyoen/gyoen-close.html)です。[丸の内オアゾは1月11日に法定点検で休館](https://www.marunouchi.com/news/11526/)します。年末年始や臨時の営業時間は店舗ごとに確認が必要です。4月以降は祝日と振替休業の再確認が必要です。

## 価格とアクセスの補足

| 場所 | 判断の根拠 |
| --- | --- |
| 千鳥ヶ淵緑道 | [千代田区](https://www.city.chiyoda.lg.jp/shisetsu/koen/chidorigafuchi-ryokudo.html) は徒歩3分、[千代田区観光協会](https://visit-chiyoda.tokyo/app/spot/detail/446) と [GO TOKYO](https://www.gotokyo.org/jp/spot/45/index.html) は徒歩5分。長い方を採用し、遊歩道の散策だけを案内。 |
| DIXANS 九段下店 | [運営元の営業時間](https://deboncoeur.com/?mode=f8&tid=2) を採用し、[千代田区観光協会](https://visit-chiyoda.tokyo/app/spot/detail/843) はアクセスとメニューの参考に使用。セット価格は未確認のため `null`。 |
| タリーズ 九段会館テラス店 | 祝日の営業時間は [施設のテナント案内](https://kudan-kaikan-terrace.jp/facility/clinicmall-shop/?tab=shop) で確認。商品価格は [チェーンの標準価格](https://www.tullys.co.jp/menu/drink/coffee/todays.html)。 |
| すずのおむすび 一ツ橋店 | [ビルの開店記事](https://palaceside.jp/guide/mai-guide-1693) のツナマヨ1個を例示。[1b出口からビル直結](https://palaceside.jp/floor-guide)。店舗までの館内移動は目安。 |
| 大手町の森・丸の内オアゾ | [東京メトロの東西線の案内](https://www.tokyometro.jp/safety/barrierfree/progress/tozai/index.html) で大手町タワーは西改札、オアゾはB2c出口と確認。館内移動は目安。森は [常時開放の通路](https://tatemono.com/news/20251210-2.html) での散歩だけを案内。 |
| ティールーム Rose・dari K | [Roseの単品価格](https://sankeikaikan.co.jp/rose/) と [dari Kの定番商品紹介](https://www.dari-k.com/news_post/special_cacao/) を参照。売り切れや価格変更もあるため、店頭で再確認。 |
