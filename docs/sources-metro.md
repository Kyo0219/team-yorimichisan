# 東京メトロと学生向け候補の情報更新メモ

2026年12月17日に調査。店舗、施設、行政や観光協会の情報をもとに、短時間でできることを編集しました。各候補の `sourceUrl` は主な案内ページで、出口や商品価格の補足は `additionalUrls` にあります。[路線別の編集先](lines.md#スポットの更新先) も参照してください。

## 駅の選び方と徒歩

- 出口から目的地までが片道の `walkMinutes` です。目安の位置や別の交通案内から推定した時間には `walkEstimate: true` を付けます。地下通路の移動、入場待ち、列車の待ち時間は計算しません。実際の利用前に最寄りの改札を確認してください。
- [東西線](../src/data/tozai.json) の落合は小滝橋側、[中央・総武線](../src/data/jr-connections.json) の東中野は別の入口から神田上水公園を案内します。[銀座線](../src/data/ginza.json) の末広町からは中央通りを散策します。店舗や建物は地図の目印です。
- [丸ノ内線](../src/data/marunouchi.json) の南阿佐ケ谷側と中央線の阿佐ケ谷側は、同じ商店街でも起点・歩く向き・記録を分けています。[高円寺ルック商店街](https://koenjilook.com/) と [鍋横商店街](https://nabeyoko.jp/access) は個店によって営業時間が異なります。商品の購入費は散策に含みません。
- [半蔵門線](../src/data/hanzomon.json) の清澄白河は無料の清澄公園と有料の [清澄庭園](https://www.tokyo-park.or.jp/park/kiyosumi/) を分けています。庭園は一般150円。小学生以下と都内在住・在学の中学生は無料です。[よくある質問](https://www.tokyo-park.or.jp/park/kiyosumi/faq/index.html) と年末年始の営業も見直してください。
- [日比谷線](../src/data/hibiya.json) の歌舞伎座や東京タワーは外観を楽しむ候補です。観劇や展望台への入場料は含みません。寺社の拝観時間や工事、催しによる規制は公式情報で確認します。

## 屋内で過ごす・軽食を買う

編集先は [student.json](../src/data/student.json) です。予算は登録した行動をする場合の一般料金または商品1個などの例示額で照合します。商品を選ぶまで値段が決まらないソウル市場や東急ストアは `priceYen: null` にしています。予算を指定した場合は対象外です。

- 渋谷は [岡本太郎の壁画の公開案内](https://www.asunoshinwa.or.jp/map/) と [おむすび権米衛の店舗](https://www.omusubi-gonbei.com/shoplist/tokyo/shibuchika.html) を参照。持ち帰りの [塩むすび](https://www.omusubi-gonbei.com/menu/hakumai/h_shiomusubi.html) は130円で計算し、袋代を含みません。
- 東京駅の [インターメディアテク](https://www.intermediatheque.jp/ja/info/guide) は入館無料です。[12月15〜29日の特別開館](https://www.intermediatheque.jp/ja/news/view/id/TN0215) と [12月30日〜1月4日の休館](https://www.intermediatheque.jp/ja/news/view/id/TN0216) を反映しました。次の季節の例外日は発表後に更新してください。
- [貨幣博物館](https://www.imes.boj.or.jp/cm/info/index.html) は無料ですが所持品検査があります。[消防博物館](https://www.gotokyo.org/jp/spot/996/index.html) は四谷三丁目の2番出口直結です。祝日の月曜日と振替休館日は館ごとに異なるので [祝日と休日](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) と各館のカレンダーを確認します。
- [アーティゾン美術館の「エトランゼたち」](https://www.artizon.museum/exhibition_sp/etranger2026/overview/) は2027年1月31日まで。大学生・専門学校生・高校生は日時指定の事前予約と入館時の学生証または生徒手帳で無料です。残席の判定はせず、検索には一般窓口の1,500円を使います。後続の展示へこの条件を流用しないでください。
- [マネケンのプレーン](https://www.manneken.co.jp/menu/stand/plain) はショップの価格、[新宿追分だんご本舗](https://oiwakedango.co.jp/dango/mitarashi/) は持ち帰り、[恵比寿駅前店](https://www.saint-marc-hd.com/saintmarccafe/shop/633/menu/category/drink/) はブレンドSの価格です。サンジェルマンと崎陽軒は公式の商品価格で、各店の当日の取扱い・在庫は未確認です。店舗の年末年始営業や売り切れも再確認してください。
