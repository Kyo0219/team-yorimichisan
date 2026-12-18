# JRの乗り換え駅周辺

[スポット一覧](../src/data/jr-connections.json) を2026年12月17日に確認しました。中央・総武線各駅停車、京浜東北線、埼京線、横須賀線などで利用する26駅の分です。路線をまたぐときは同じ駅IDのデータを使います。各施設の案内は `sourceUrl`、補足の価格表・アクセス・臨時休館などは `additionalUrls` に記録しました。

## 料金と日付

- 無料の対象は `action` に記載した散歩、屋外作品の鑑賞、一般参拝などです。有料の乗り物、球場・ホールへの入場、祈祷、任意の買い物や交通費は含みません。屋外に定休を設けていない場合も、夜間の利用や臨時規制の有無は保証できません。
- [野球殿堂博物館の料金・休館日](https://baseball-museum.or.jp/visit/) により、大人800円を予算に用いています。高校生・大学生は学生証や通学定期等の提示で500円。休館は原則月曜で、2026年12月28日〜2027年1月1日の年末年始と [1月20日の臨時休館](https://baseball-museum.or.jp/exhibitions/basenall-photo-2026/) を登録。1月6日・8日は13時開館です。月曜の祝日と振替休日を例外に設定しました。[東京ドームの野球開催日](https://www.tokyo-dome.co.jp/dome/event) や春休みの特別開館が判明した際は `openDates` に加えてください。
- [ニコンミュージアム](https://www.jp.nikon.com/company/corporate/museum/guide/) は入館無料。日・月曜、祝日は休館です。[年末年始](https://www.jp.nikon.com/company/corporate/museum/) と [祝日](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) は2027年3月まで反映しました。日・月曜と重なる祝日は通常の休館日で除外します。
- [横濱ハーバー](https://harbour-world.jp/double_marron/) は単品の税込価格です。[そごう横浜店](https://www.sogo-seibu.jp/yokohama/topics/nenmatsunenshi-2026-2027) は2027年元日に休業します。十条の [むさしや](https://www.musashiya-kashiten.com/?pid=83029855) は公式通販の単品価格を参考にしています。川崎の [ブレンドコーヒー](https://www.doutor.co.jp/exc/menu/detail/20120509141245.html) と大森の [かけそば](https://foods.jr-cross.co.jp/kiraku/menu/category/hot.html) には標準価格を使用。各店の取扱いや価格、年末年始の営業時間が変わる場合があります。

## 現地で気をつけたいこと

- **出口と所要時間**　同名の駅でも乗り入れ路線によって改札が離れています。所要時間は記載の出口から片道分で、公表値がない場合は目安と明記しました。滞在時間は編集上の提案です。[大井町のトラックス口](https://www.jreast.co.jp/estation/station/info.aspx?StationCd=307) はICカード専用です。[武蔵小杉](https://www.jreast.co.jp/estation/station/info.aspx?StationCD=1527) は北改札から計測し、横須賀線ホームからの駅構内移動は含めていません。
- **見学範囲**　[千駄ケ谷の将棋堂](https://www.hatonomori-shrine.or.jp/pages/183/) は通常閉扉のため、建物を外から見る内容です。[飛鳥山公園](https://www.city.kita.lg.jp/parks/asukayamapark/1009570.html) の展示車両も外観を中心にしています。新川崎は [市の徒歩経路](https://www.city.kawasaki.jp/530/page/0000175654.html) に沿い、動物公園まで歩く時間がない日には鹿島田跨線橋だけでも立ち寄れるようにしました。
- **工事と季節**　[神田上水公園](https://www.city.shinjuku.lg.jp/seikatsu/midori01_002042.html) は人工の流れが停止中です。川沿いの散歩は桜の開花を前提にしていません。[大森貝塚遺跡庭園](https://shinagawa-kanko.or.jp/spot/oomorikaizuka/) は2027年3月末まで、[西大井広場の北側](https://www.city.shinagawa.tokyo.jp/kankyo/koenryokka/1009600/1004622.html) は2028年3月上旬まで改修予定で、候補から外しました。収録を検討する際には工事完了を確認してください。
