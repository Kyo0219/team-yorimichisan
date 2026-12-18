# 山手線西側・中央線の情報更新メモ

2026年12月17日に確認。更新先は [yamanote-west.json](../src/data/yamanote-west.json) と [chuo.json](../src/data/chuo.json) です。各項目の `sourceUrl` は主な出典、`additionalUrls` は補足です。片道の徒歩時間は駅を出てから案内した場所まで。所要時間に改札までの移動、行列、乗り換えは含みません。散策の途中で引き返す場合は、折り返して入口に戻る時間を滞在に含めました。

## 乗車と散策

- 土曜・休日の [高円寺](https://timetables.jreast.co.jp/timetable/list0663.html)、[阿佐ケ谷](https://timetables.jreast.co.jp/timetable/list0045.html)、[西荻窪](https://timetables.jreast.co.jp/timetable/list1152.html) では中央・総武線各駅停車を利用します。発表日の2027年1月16日も土曜日です。
- 橋や商店街の0円は公道やアーケードからの見学、広場は散策だけを指します。買い物、飲食、ボート、美術館の入館などは別です。散策路は通常の定休日が案内されていない場合に `closedDays` を空にしています。夜間の利用や工事・催事による通行規制の有無は現地で確認してください。
- [明治神宮](https://www.meijijingu.or.jp/sanpai/2.php) は月ごとに開閉門時刻が変わります。代々木口から本殿への往復は滞在時間に含みます。[初詣期間](https://www.meijijingu.or.jp/hatsumoude/) の導線と待ち時間も確認してください。
- [目黒川みんなのイルミネーション](https://www.minna-no-illumi.com/about) は大崎駅から五反田ふれあい水辺広場へ歩く案内です。点灯は2027年1月31日まで。ほかの催しには早く終了するものもあるため、通常の広場と点灯イベントを別々に登録しています。

## 開館日と価格

- [東京都写真美術館の企画展](https://topmuseum.jp/exhibition/5423/) は2027年1月17日まで。一般700円で予算を判定し、学生560円、高校生350円、1月2・3日の無料日を補足しました。成人の日は開館、翌日は休館。学生証の提示条件は当日窓口で確認してください。
- [明治大学博物館](https://www.meiji.ac.jp/museum/faq_answer.html) は一般の方も常設展を無料で見学できます。大学の2026年度の休館予定と [祝日一覧](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) に合わせ、冬季休業や入試時期など2027年3月までの例外を反映しました。4月以降は新年度の日程に更新してください。
- [小ざさ](https://www.ozasa.co.jp/index.php) は2026年12月の改定後の最中1個130円、[サンマルクカフェ](https://www.saint-marc-hd.com/saintmarccafe/shop/730/menu/category/bakery_okayama/) は新宿西口駅前店の単品260円を採用。年末年始の特別営業は未確定です。
- [富士そば](https://fujisoba.co.jp/menu/) のかけそば450円と [はなまるうどん](https://www.hanamaruudon.com/menu/02_6.html) のかけ小360円は各社の標準価格です。店ごとの差や売り切れはあり得ます。[富士そばの年始休業](https://www.fujisoba.co.jp/news/entry/entry002152.html) は1月1〜4日。[はなまるの変更一覧](https://www.hanamaruudon.com/news/hanamaru-cms/wp-content/uploads/2026/12/hours2026.pdf) に中野通り店の明記が見当たらないため、臨時休業は登録していません。
