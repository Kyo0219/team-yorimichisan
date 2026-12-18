# 高田馬場・早稲田・神楽坂・飯田橋の情報更新メモ

2026年12月17日に確認。編集先は [west.json](../src/data/west.json) です。出典は各スポットの `sourceUrl` と `additionalUrls` に入っています。徒歩は駅出口から片道、滞在は紹介した一つの行動の目安です。駅構内の移動、入場待ち、飲食店の行列などは含みません。

## 発表前に確認すること

- **2027年1月16日は大学の施設で開館状況が分かれます。** [早稲田大学 国際文学館](https://www.waseda.jp/culture/wihl/facility/visit) は公開カレンダーで10:00〜17:00に開館予定。1階で日本語版と翻訳版の表紙を比べる提案なら、徒歩往復14分と滞在20分で合計34分です。[東京理科大学 近代科学資料館](https://www.tus.ac.jp/info/setubi/museum/main/info.html) は当日休館です。公式カレンダーで両館の `closedRanges` を更新してください。
- 学生証を使う例は [早稲田松竹の通常の二本立て](https://wasedashochiku.co.jp/about) が分かりやすく、中学生以上の学生は提示すると1,200円です。一般1,500円で予算判定しています。見たい映画の時間は [当日の上映表](https://wasedashochiku.co.jp/) で確認してください。
- [新宿区立漱石山房記念館の企画展](https://soseki-museum.jp/tenji/14190/) は2027年4月18日まで。延長や次の展示は新しい会期・料金を確認してから反映します。隣の漱石公園には有料展示の休館日を適用していません。
- [印刷博物館の料金・開館情報](https://www.city.bunkyo.lg.jp/b014/p003841.html) は文京区の案内と館の公表内容を照合しました。通常の学生料金は200円、高校生100円。学生証の提示要否は案内に明記がないため、要確認としています。[アクセス](https://www.printing-museum.org/access/) と [展示予定](https://www.printing-museum.org/guide/schedule/) は検索結果と館のトップページで確認しました。個別ページの再取得では HTTP 502 が返ったため、公開前に実機でも開いてください。企画展中は料金が変わり、常設展だけの入場券は買えません。
- 定休日と [内閣府の祝日一覧](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) から、2027年3月までの祝日・振替休業を反映しました。不定休、臨時の営業時間、4月以降の祝日は再確認が必要です。カレンダーで開館が分かっても、訪問時刻に開いているとは限りません。

## 価格とアクセスの補足

| 場所 | 更新時の確認先と注意点 |
| --- | --- |
| 高田馬場駅の壁画・オーケー | [新宿観光振興協会](https://www.kanko-shinjuku.jp/spot/-/article_773.html) と [店舗案内](https://ok-corporation.jp/shop/takadanobaba.html) の早稲田口に向かう [地下鉄2番出口](https://transit.yahoo.co.jp/station/22790/exit) を採用。買い物の金額は商品で変わるため `null`。 |
| はなまるうどん | [かけうどん小](https://www.hanamaruudon.com/menu/02_6.html) の店内標準価格。店舗案内と [6番出口からの道順](https://tabelog.com/tokyo/A1305/A130503/13011128/) を照合。 |
| おにぎり屋かわしま | [店のメニュー](https://onigiri-kawashima.jp/) の「肉そぼろ＋卵黄醤油漬け」は470円。古い紹介記事と金額が違うため、店の価格表を優先。 |
| 神楽坂の3店 | [五十鈴](https://isuzu-wagashi.co.jp/info/) は日祝休業、こどもの日・お彼岸は例外。[かもめブックス](https://kamomebooks.jp/blog/986.html) は水曜と第2・4火曜休み。年始の年表記に揺れがあるため営業告知を再確認。カフェの価格と [AKOMEYAの量り売り](https://www.akomeya.jp/store_info/store/sinlakagu/) は未確定なので `null`。 |
| 外濠公園 | [飯田橋から2〜5分](https://www.kanko-shinjuku.jp/spot/-/article_396.html) のうち長い方を採用。JR西口へ向かうB2a出口を目安にしています。市ヶ谷まで歩き通す時間は含みません。 |
| CANAL CAFE | [屋外のデッキ席のメニュー例](https://www.canalcafe.jp/wp/wp-content/uploads/Deli-04.pdf) でプリン単品490円。日替わりのため売り切れや価格変更、天候、貸切に注意。 |
