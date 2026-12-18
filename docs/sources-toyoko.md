# 東横線・副都心線の情報更新メモ

2026年12月17日に確認。更新先は [toyoko.json](../src/data/toyoko.json) と [fukutoshin.json](../src/data/fukutoshin.json) です。出典はそれぞれの `sourceUrl` と `additionalUrls`、地図の検索語は `mapQuery` にあります。駅の出口から出発し、短い散策後に同じ駅へ戻る想定です。

- `walkEstimate: true` は公式の所要時間を特定できず、駅の出口案内と目的地の位置から見積もった項目です。例えば [中目黒・都立大学の散歩コース](https://www.city.meguro.tokyo.jp/bunkasports/areanavi/sanpo/index.html) は、駅近くの短い区間だけを紹介しています。全コースを歩くとそれぞれ約60分、85分かかります。
- 0円の範囲は、公道や屋外広場からの見学、園内の散策、通常の境内参拝に限ります。[ログロード代官山](https://www.logroad-daikanyama.jp/access.html) や [新宿イーストサイドスクエア](https://www.mjd.co.jp/projects/28233/) の店舗、[碑文谷公園](https://www.city.meguro.tokyo.jp/douro/shisetsu/sports/himonya.html) のボート、神社の祈祷などは対象外です。
- [多摩川台公園の一部通路](https://www.city.ota.tokyo.jp/shisetsu/park/closing_park.html) は季節によって閉鎖時刻が変わります。[綱島市民の森](https://www.city.yokohama.lg.jp/kurashi/machizukuri-kankyo/midori-koen/midori_up/1mori/forest/qa/faqrule2-5.html) は日の出から日没まで。[丸子橋地区](https://www.mlit.go.jp/river/kankyo/main/kankyou/machizukuri/map/kanto/kawasaki_shi.html) は天候や増水で河川敷を利用できない場合があります。
- [戸山公園の園路工事](https://www.tokyo-park.or.jp/park/toyama/news/index.html) と [鳩森八幡神社の冨士塚](https://www.hatonomori-shrine.or.jp/qa/) の立入規制は場所や日によって異なります。前者は大久保地区の園路を案内し、後者は境内からの見学に絞っています。年末年始の特別な参拝案内も掲載前に確認してください。
- [西早稲田駅](https://www.tokyometro.jp/station/nishi-waseda/index.html) の3番出口と [明治神宮前〈原宿〉駅](https://www.tokyometro.jp/station/meiji-jingumae/index.html) の5番出口には時間制限があります。利用できる出入口は東京メトロで確認できます。

## 屋内の立ち寄りと買い物

- [ハラカドの雑誌ライブラリー COVER](https://www.tokyu-plaza.com/harakado/shop/detail/020000001?tenant_cd=020000001) は [運営に携わる「ひらく」の案内](https://hiraku.info/news/2135/) で無料閲覧を確認しました。[年末年始の営業案内](https://www.tokyu-plaza.com/harakado/information/detail/84) に合わせ、12月31日を短縮、2027年1月1日を休館としています。
- [蜂の家の取扱商品一覧](https://www.hachinoya-shop.jp/hpgen/HPB/categories/20584.html) は同じ商品でも支店ごとに価格が異なります。モカクリームまめどらは自由が丘で200円。[本店](https://www.hachinoya-shop.jp/hpgen/HPB/entries/1.html) の営業時間と合わせ、年末年始の変更や欠品を確認してください。
- [イクミママ元住吉本店](https://ikumimama.com/view/company) は2階の事務所販売と1階の不定期販売が別です。[東急の記事](https://www.tokyu.co.jp/area/tama-plaza/article/arti-01K73SYCJX1NAN6QK622G61JSX/) で「のるるんどらやき」1個400円と解凍時間約1時間を確認。店の案内では当日の在庫・価格が分からないので、次回更新時は店頭情報を優先してください。
