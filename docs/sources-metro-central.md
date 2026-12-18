# 有楽町線・南北線・千代田線の情報更新メモ

2026年12月17日に確認。更新先は [metro-central.json](../src/data/metro-central.json) です。各スポットの `sourceUrl` に主な出典を、`additionalUrls` にアクセスや料金などの補足を入れました。

## 料金と営業時間

- [豊島区立中央図書館](https://www.city.toshima.lg.jp/info/jp/library.html) は貸出や席の予約をせず、本棚の本を手に取って読む想定です。[直近の休館日](https://www.library.toshima.tokyo.jp/i/closei?lib=010) で2026年12月と2027年1月を確認。2027年1月11日は祝日ですが第2月曜で休館します。[豊島区の特別整理期間](https://www.city.toshima.lg.jp/documents/50209/20251113092719.pdf) は2026年度は6月。通常の休館日と合わせて次年度も確認してください。
- [豆源麻布十番本店](https://www.mamegen.com/?mode=f1) は火曜日が不定休です。火曜すべてを休業扱いにせず、[年末年始の告知](https://www.mamegen.com/) から年始の休業日を登録しました。12月31日の曜日に表記の揺れがあるため、当日の営業時間は店頭でも確認してください。[おとぼけ豆95g](https://www.mamegen.com/?pid=127005194) は通販で432円、店頭価格は未確定のため `priceYen` は `null` です。
- [日高屋 赤坂一ツ木通店](https://hidakaya.hiday.co.jp/hits/ja/shop/99/detail/468.html) は [中華そば](https://hidakaya.hiday.co.jp/hits/ja/menu/1/detail/1.html) 単品420円で計算しました。曜日ごとの営業時間を登録し、年末年始の特別営業は確認を促しています。

## 散策と見学

- 0円は公道からの見学、通りや公園の散策、境内での通常の参拝を指します。[東京ジャーミイ](https://tokyocamii.org/ja/visit/) や [ニコライ堂](https://visit-chiyoda.tokyo/app/spot/detail/470) は外観を楽しむ提案です。館内の見学時間や入場料、特別公開、祈祷や授与品、飲食は含みません。
- アクセス情報が複数ある場合は施設の公式ページを優先しました。[七社神社](https://nanasha.jp/access/) は西ケ原駅2番出口から徒歩2分。[高松くすのき公園](https://www.city.minato.tokyo.jp/shisetsu/koen/takanawa/kusunoki.html) は [地図の入口案内](https://map.yahoo.co.jp/v3/place/EQp4YYBzhvg) で1番出口を選び、時間は港区の4分を採用。[須藤公園](https://www.city.bunkyo.lg.jp/b014/p003835.html) も文京区の2分を採用しました。`walkEstimate: true` は編集時の片道の推定です。
- [文京区の休園一覧](https://www.city.bunkyo.lg.jp/b036/p004822.html) に江戸川公園と須藤公園は含まれていません。工事や [皇居外苑](https://www.env.go.jp/garden/kokyogaien/2_guide/kokyomaehiroba_wadakurafunsuikouen.html) の警備による通行規制、[湯島天満宮の初詣](https://www.yushimatenjin.or.jp/news/important-notice/20261211-177.html)、[根津神社の唐門の開閉時間](https://nedujinja.or.jp/openclose/) は訪問前に更新情報を確認してください。
