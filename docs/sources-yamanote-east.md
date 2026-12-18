# 山手線の東京〜大塚、品川〜有楽町

[スポット一覧](../src/data/yamanote-east.json) は2026年12月17日に確認。駅ごとに、曜日による休みのない無料の立ち寄り方を1つ以上収録しています。各項目の `sourceUrl` に主な出典、`additionalUrls` に地図・料金などの補足を入れています。

## 更新時のチェック

- **無料の範囲**　広場・公道・公園での散歩や屋外作品の鑑賞が対象です。交通費や施設への入館、乗船、催しへの参加は含みません。開放時間の記載がない場所は、24時間使えるとは案内していません。
- **時間**　往復の歩行と短い滞在を想定しています。片道の公表値がない場合は出口からの目安であることを `hours` に記載しました。滞在時間は編集上の目安です。現地の通行規制や臨時休業は当日の案内を確認してください。
- **寛永寺**　[中陣の拝観カレンダー](https://kaneiji.jp/tenjyo_schedule) で「×」と外陣のみの「▲」を除外しています。[2027年1月](https://kaneiji.jp/tenjyo_schedule?esc_month=2027-01)・[2月](https://kaneiji.jp/tenjyo_schedule?esc_month=2027-02)・[3月](https://kaneiji.jp/tenjyo_schedule?esc_month=2027-03) は各月11日も外陣のみです。3月11日は表が「●」でも欄外に制限があるため、除外しました。高校生以下は無料で、学生証の提示を求められる場合があります。4月以降の更新時には `closedDates` と `closedRanges` を見直してください。
- **飲食**　[ほんのり屋の塩むすび](https://foods.jr-cross.co.jp/honnoriya/menu/detail/6308.html) は公式表示の下限額、[タリーズのバニラ](https://www.tullys.co.jp/menu/ice/van.html) と [ドトールのブレンド](https://www.doutor.co.jp/app/dcs/menu/detail/20110907153810.html) はブランドの標準価格で、いずれも税込です。販売状況や店舗ごとの価格変更に注意してください。通常時の営業時間を載せ、年末年始は各店や [グランスタの案内](https://www.gransta.jp/news/info/20200601eigyousaikai/) を参照するようにしました。

## 見落としやすい点

- 神田駅西口は [商店街の案内](https://kandaeki-nishiguchi.com/) と [千代田区観光協会の掲載店情報](https://visit-chiyoda.tokyo/app/spot/detail/750) で入口を確認できます。商店の休業日は通りの休みには含めていません。
- [上野恩賜公園](https://www.kensetsu.metro.tokyo.lg.jp/jimusho/toubuk/ueno/kouenannai) は都の利用案内に合わせて開園時間を記載。駒込の桜や大塚のバラは、開花していない季節にも楽しめる内容です。
- [日暮里富士見坂](https://www.ktr.mlit.go.jp/chiiki/fujimi0053.html) は西日暮里駅からの散歩です。富士山の眺望は前提にせず、街灯を探す内容にしました。[田端ふれあい橋](https://www.kanko.city.kita.lg.jp/spot/485-2/) では列車の通過時刻を保証していません。
- [竹芝](https://www.tptc.co.jp/terminal/access) は客船ターミナル前のマストがある広場です。[東京国際フォーラム](https://www.t-i-forum.co.jp/contact/faq/) は地上広場に限定しています。更新時は [施設の修繕予定](https://www.t-i-forum.co.jp/mt_images/organizer/repair.pdf) も確認してください。
