# 鉄道・周辺地図データの出典

作成日 2026年12月18日。ここでは本アプリの収録・除外の判断を記録しています。各事業者の運行状況はその後変わることがあります。[作り直す手順と収録駅数](lines.md) ・ [検証記録](verification.md)

## 駅と路線

- Seo-4d696b75 [station_database v20261130](https://github.com/Seo-4d696b75/station_database/tree/v20261130) の [CSV](https://raw.githubusercontent.com/Seo-4d696b75/station_database/v20261130/out/main/csv.zip) から `line`、`station`、`register` を使用。[配布元の出典とライセンス](https://github.com/Seo-4d696b75/station_database/blob/v20261130/README.md) には [駅データ.jp](https://ekidata.jp/agreement.php)、[駅メモ！ 駅の思い出](https://ekimemo.com/database)、国土数値情報などが記載されています。
- 国土交通省 [国土数値情報「鉄道データ」2025年度版](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html)（2025年12月31日時点）の鉄道駅から鋼索線を抽出。位置は駅を表す線の各頂点の座標を平均し、路線名・読み・営業案内を補いました。各社の確認先は [鋼索線の一覧](../scripts/rail/cables.json) にあります。
- 上記2資料の利用条件は [クリエイティブ・コモンズ 表示 4.0 国際](https://creativecommons.org/licenses/by/4.0/deed.ja) です。駅・路線名、読み、都道府県、駅番号、座標、所属と駅順を取り出し、駅 ID の変換、名称の修正、座標の丸め、検索用表記、分岐・方向・運転区間・選択制限を加えています。配布元や鉄道会社による監修は受けていません。

### 集計の内訳

元データの現役扱いの602路線から旧事業者・旧ブランドで重複する4路線を整理し、追加の12系統、主な直通区間18系統、鋼索線18路線を加えています。路線と運転系統の重複区間を含むため、この646件は鉄道事業者数や日本の営業路線総数とは異なります。

元の現役路線に属する8,987駅から、日田彦山線の添田以南でバス転換した区間にのみ属する8駅を除き、鋼索線の43駅のうち既存の強羅・立山を除く41駅を追加しました。1つの ID に複数の駅番号が付く場合があります。名称が似ていても別 ID の場合は統合していません。

## 運休や乗降制限の見直し先

[運休区間と個別駅の設定](../scripts/rail/catalog.py) は手動更新です。一時的な運行情報も含むため、再開時は制限を見直します。期間限定や特別な入場条件のある駅も一律には網羅していません。

| 路線など | この版での扱い | 確認先 |
| --- | --- | --- |
| 津軽線 | 蟹田〜三厩を運休扱い | [JR東日本の運行情報](https://traininfo.jreast.co.jp/train_info/line.aspx?gid=4&lineid=tsugaruline)・[冬季の代替交通案内](https://www.jreast.co.jp/aas2026morioka20261127_mr54.pdf#page=1) |
| 釜石線 | 花巻〜遠野を運休扱い | [12月17日の続報](https://www.jreast.co.jp/aas2026morioka20261217_mr51.pdf#page=1) |
| 北上線 | ほっとゆだ〜横手を運休扱い | [JR東日本の運行情報](https://traininfo.jreast.co.jp/train_info/line.aspx?gid=4&lineid=kitakamiline) |
| 米坂線 | 今泉〜坂町を運休扱い | [JR東日本の運行情報](https://traininfo.jreast.co.jp/train_info/line.aspx?gid=4&lineid=yonesakaline) |
| 陸羽東線 | 鳴子温泉〜新庄を運休扱い | [JR東日本の運行情報](https://traininfo.jreast.co.jp/train_info/line.aspx?gid=4&lineid=riku-eastline) |
| 美祢線 | 厚狭〜長門市は選択対象外 | [JR西日本の代行バス案内](https://www.westjr.co.jp/press/article/2026/03/25/260319_00_press_Mineline.pdf#page=2) |
| 日田彦山線 | 鉄道部分は添田まで | [JR九州のBRT公式案内](https://www.jrkyushu.co.jp/train/hikoboshiline/?v=1) |
| 肥薩線 | 八代〜吉松は選択対象外 | [JR九州の運行状況](https://www.jrkyushu.co.jp/trains/info/inc/info_mid.html)・[吉松～隼人再開発表](https://www.jrkyushu.co.jp/common/inc/news/newtopics/__icsFiles/afieldfile/2026/05/27/20260527_The_Hisatsu_Line_Yoshimatsu_to_Hayato_will_resume_operation.pdf#page=1) |
| いすみ鉄道 | 全区間を運休扱い | [いすみ鉄道の運行情報](https://isumirail.co.jp/unkoualert) |
| 大井川本線 | 川根温泉笹間渡〜千頭を運休扱い | [大井川本線](https://daitetsu.jp/ft_main) |
| 黒部峡谷鉄道 | 冬季の運休扱い | [公式発表](https://www.kurotetu.co.jp/news-detail/?post=675) |
| 鶴見線 | 海芝浦の一般出場制限 | [JRによる利用上の注意](https://media.jreast.co.jp/articles/6364) |
| 富良野線・釧網本線 | ラベンダー畑、原生花園、細岡の営業時期 | [JR北海道の観光列車案内](https://www.jrhokkaido.co.jp/CM/Info/press/pdf/260325_KO_Furano-Biei.pdf#page=4)・[原生花園駅の案内](https://www.jrhokkaido.co.jp/okhotsk/genseikaen.html)・[細岡駅の営業期間](https://www.jrhokkaido.co.jp/CM/Info/press/pdf/20230609_KO_Actionplan.pdf#page=2) |
| 奥羽本線 | 津軽湯の沢、板谷、大沢の通過扱い | [津軽湯の沢の駅時刻表](https://timetables.jreast.co.jp/2612/timetable/tt1003/1003021.html)・[JR東日本の通過発表](https://www.jreast.co.jp/aas/20261028_%E5%86%AC%E6%9C%9F%E6%9C%9F%E9%96%93%E3%81%AB%E3%81%8A%E3%81%91%E3%82%8B%E5%A5%A5%E7%BE%BD%E6%9C%AC%E7%B7%9A%E3%80%80%E6%9D%BF%E8%B0%B7%E9%A7%85%E3%81%AE%E5%85%A8%E5%88%97%E8%BB%8A%E9%80%9A%E9%81%8E%E3%81%AB%E3%81%A4%E3%81%84%E3%81%A6.pdf#page=1)・[運行情報](https://traininfo.jreast.co.jp/train_info/line.aspx?gid=4&lineid=ouline_yamagataline) |
| 常磐線・鹿島線など | 偕楽園、鹿島サッカースタジアムの臨時停車 | [JR東日本の開設案内](https://media.jreast.co.jp/articles/2814)・[鹿島臨海鉄道](https://www.rintetsu.co.jp/route_map/kashima-stadium) |
| 予讃線・長崎本線など | 津島ノ宮、バルーンさがの臨時停車 | [JR四国の夏季運転案内](https://www.jr-shikoku.co.jp/03_news/pdf/20260514_20260927_rinji_summer.pdf#page=1)・[JR九州の臨時駅注記](https://www.jrkyushu.co.jp/sugoca/pressrelease/__icsFiles/afieldfile/2024/09/10/240910SUGOCArelease.pdf#page=1) |
| 久留里線 | 久留里〜上総亀山は今後の変更に注意 | [JRの方針](https://www.jreast.co.jp/press/2025/chiba/20260209_c01.pdf) |
| 立山・黒部・竜飛の鋼索線 | 冬季休業中は選択対象外 | [立山黒部アルペンルート](https://www.alpen-route.com/_wp/information/131669)・[青函トンネル記念館](https://seikan-tunnel-museum.jp/) |

## 分岐・方向・駅順

下表は [接続の指定](../scripts/rail/topology.py) と [路線の組み立て](../scripts/rail/catalog.py) で特に注意した箇所です。すべての時刻表や列車種別を検査したものではありません。

| 路線 | 重点的に確認する箇所 | 確認先 |
| --- | --- | --- |
| 山手線・大阪環状線 | 環状区間の接続と回り方 | [JR東日本 東京近郊図](https://www.jreast.co.jp/map/pdf/map_tokyo.pdf)・[高田馬場駅の方面](https://timetables.jreast.co.jp/timetable/list0938.html)・[JR西日本の大阪市内図](https://www.jr-odekake.net/railroad/ticket/guide/assets/pdf/stipulation/2024/covenant2-03.pdf#page=24) |
| 札幌市電・名城線・広電L | 環状区間の接続と回り方 | [札幌市交通事業振興公社の路線図付き時刻表](https://www.stsp.or.jp/wp-content/themes/stsp/images/time/time_sc01.pdf)・[名古屋市交通局の路線図](https://kotsu.city.nagoya.jp/rp/Jassets/pdf/subway/rosenzu/subwaymap.pdf)・[広島電鉄の2026年改正](https://www.hiroden.co.jp/topics/2026/0313-tramdia.html) |
| 函館・室蘭・千歳線 | 大沼、東室蘭、南千歳の分岐 | [JR北海道の営業区間](https://www.jrhokkaido.co.jp/corporate/company/com_02.html)・[渡島砂原経由の運行図](https://www3.jrhokkaido.co.jp/trainlocation/location.html) |
| 東北本線・仙石東北ライン | 岩切、石巻あゆみ野 | [JR東日本の案内図](https://www.jreast.co.jp/sendai/upload-images/2016/07/shinkansensyaryoukichi.pdf#page=3)・[2026年3月の停車拡大](https://media.jreast.co.jp/articles/5954) |
| 南武線・鶴見線 | 尻手、浅野、安善 | [JR南武支線の図](https://www.jreast.co.jp/press/2023/yokohama/20230724_y1.pdf)・[JRの支線説明](https://media.jreast.co.jp/articles/5534) |
| 中央本線・中央線快速 | 東京方面の駅順、岡谷〜塩尻 | [JR東京近郊路線図](https://www.jreast.co.jp/map/pdf/map_tokyo.pdf)・[JR区間図](https://www.jreast.co.jp/ass/2022/nagano/20220922_na01.pdf) |
| 京葉線・武蔵野線 | 西船橋、二俣新町の両経路 | [国交省「電車特定区間」別紙1](https://www.mlit.go.jp/common/001517073.pdf#page=3)・[JRの西船橋案内](https://media.jreast.co.jp/articles/6595) |
| 成田線・成田エクスプレス | 成田と品川の接続 | [JR千葉支社区間図 3ページ](https://www.jreast.co.jp/press/2023/chiba/20230519_c01.pdf#page=3)・[JR運行エリア](https://www.jreast.co.jp/multi/nex/) |
| 水郡線 | 上菅谷から常陸太田方面 | [JR水戸支社の区間図](https://www.jreast.co.jp/press/2024/mito/20240729_mt01.pdf) |
| 常磐線・上野東京ライン | 快速と各駅停車、直通先 | [JRの快速停車駅](https://media.jreast.co.jp/articles/2938)・[JR近郊図の常磐線各停と千代田線](https://www.jreast.co.jp/map/pdf/map_tokyo.pdf)・[JR上野東京ライン](https://media.jreast.co.jp/articles/2938) |
| 東武伊勢崎線・小泉線 | 曳舟、東小泉 | [東武路線図](https://www.tobu.co.jp/railway/guide/line/isesaki_line.html)・[東武小泉線の駅順](https://www.tobu.co.jp/railway/guide/line/koizumi_line.html) |
| 京成本線・東成田線 | 京成成田から東成田方面 | [京成電鉄の路線図](https://www.keisei.co.jp/keisei/tetudou/railmap/railmap_250401.pdf)・[東成田駅](https://www.keisei.co.jp/keisei/tetudou/accessj/higashi-narita.php) |
| 京王線 | 新宿〜笹塚の本線と新線 | [初台は京王新線](https://www.keio.co.jp/train/station/ko02_hatsudai/)・[笹塚の2方面](https://www.keio.co.jp/train/station/ko04_sasazuka/) |
| 丸ノ内線・大江戸線 | 中野坂上、都庁前 | [東京メトロ公式](https://www.tokyometro.jp/station/line_marunouchi/index.html)・[東京都交通局の都庁前駅隣接3駅](https://www.kotsu.metro.tokyo.jp/subway/stations/tochomae.html) |
| ユーカリが丘線・リゾートライン | 一方向の環状部 | [山万の駅案内](https://town.yukarigaoka.jp/yukariline/station/)・[運営元](https://www.tokyodisneyresort.jp/tdr/resortline/station.html) |
| 東海道・山陰・小野田線 | 大垣、長門市、雀田 | [JR東海の路線図](https://jr-central.co.jp/news/release/_pdf/000044001.pdf#page=1)・[JR西日本の仙崎支線時刻表](https://timetable.jr-odekake.net/line-timetable/2438)・[JR西日本の区間時刻表](https://timetable.jr-odekake.net/line-timetable/2430) |
| 予讃・内子線 | 向井原〜伊予大洲の経由 | [JR四国の駅番号図](https://www.jr-shikoku.co.jp/01_trainbus/jikoku/pdf/iyo-ohira.pdf#page=1) |
| 鹿児島・長崎本線 | 門司、喜々津〜浦上の経由 | [JR九州のエリア図](https://www.jrkyushu.co.jp/sugoca/area/pdf/area_202606.pdf?20260601=#page=1)・[JR九州の経路図](https://www.jrkyushu.co.jp/news/__icsFiles/afieldfile/2026/12/11/20261211_Spring_2027_timetable_revision.pdf#page=33) |
| 豊橋鉄道・福井鉄道 | 井原、福井城址大名町 | [豊橋鉄道の沿線マップ2ページ](https://www.toyotetsu.com/other/emap_akaiwa.pdf#page=2)・[福井鉄道の路線図](https://fukutetsu.jp/cms/uploads/upload_248.pdf) |
| 神戸高速・ポートライナー | 高速神戸、市民広場からの一方向区間 | [阪急の神戸高速線](https://odekake.hankyu.co.jp/routemap/kobekosoku)・[阪神の駅一覧](https://www.hanshin.co.jp/station/)・[経路の矢印がある公式図](https://www.knt-liner.co.jp/xn05/wp-content/uploads/2023/08/94d5d6a0f26e9ba3cf5d6f814cb47938.pdf) |
| 伊予鉄道市内電車 | 松山市駅と南堀端の接続、運行方向 | [伊予鉄の市内電車路線図](https://www.iyotetsu.co.jp/railbus/timetable/map/tram.pdf?894=)・[運行方向](https://www.iyotetsu.co.jp/railbus/timetable/time/tram.pdf?013=) |
| 富山地鉄の市内電車 | 環状部、片方向の電停、駅番号 | [富山地鉄の2026年環状線時刻表](https://www.chitetsu.co.jp/wp-content/uploads/2026/02/7a042e5a17a51de1989f2c493cbb1589.pdf)・[富山地鉄の停車案内](https://www.chitetsu.co.jp/english/img/feature/sushi_jp.pdf#page=3)・[富山地鉄の岩瀬浜方面](https://www.chitetsu.co.jp/wp-content/uploads/2026/02/f2e6abf72564e0ed26354f0b6ce301a7.pdf)・[稲荷町](https://www.chitetsu.co.jp/?station_info=%E7%A8%B2%E8%8D%B7%E7%94%BA%E9%A7%85) |
| 長崎電気軌道 | 昭和町通の停車方向 | [長崎電気軌道の電停間時間表の注記](https://www.naga-den.com/files/libs/6772/202602041817332449.pdf)・[電停案内](https://www.naga-den.com/files/libs/5265/202412170946313367.pdf#page=1) |
| 新幹線 | 北陸新幹線の東京方面、山形・秋田の駅順 | [JR東日本の全駅解説](https://media.jreast.co.jp/articles/4850)・[JR東日本の新幹線別駅一覧](https://timetables.jreast.co.jp/) |
| 四日市あすなろう鉄道・京都丹後鉄道 | 旧運営会社の重複を除く | [あすなろう鉄道の路線図](https://www.yar.co.jp/imgdata/202108031115143.pdf#page=2)・[京都丹後鉄道の事業移管](https://trains.willer.co.jp/corporate/profile/vision/) |
| 函館市電・くま川鉄道 | 現行駅名の確認 | [函館市の運転系統図](https://www.city.hakodate.hokkaido.jp/docs/2014012101042/file_contents/line_2025.pdf)・[運行再開と改称](https://kumagawa-rail.com/2026/09/19/4880/) |

## 路線をまたぐ区間

乗車駅と降車駅の間にある駅を選択できるように、[接続駅を照合してまとめた経路](../scripts/rail/through.py) を含めています。駅の一覧には、同じ列車では行けない駅の組み合わせもあります。

| 路線など | 接続・分岐の確認 | 確認先 |
| --- | --- | --- |
| 東京メトロ | 相互直通先の確認 | [事業概要](https://www.tokyometro.jp/corporate/ir/library/factbook/pdf/factbook_2025.pdf#page=10)・[東京メトロ路線・駅の情報](https://www.tokyometro.jp/station/index.html) |
| 中央線・東西線 | 中野、西船橋の先の東葉高速線と総武線 | [東西線の案内](https://www.tokyometro.jp/safety/customer/service/pdf/tozai_line_panph_2015.pdf#page=2)・[西船橋駅時刻表](https://www.tokyometro.jp/station/nishi-funabashi/timetable/index.html) |
| 日比谷線・半蔵門線 | 北千住、押上、渋谷 | [東武の路線図](https://www.tobu.co.jp/railway/guide/route_map/)・[東急の路線図](https://www.tokyu.co.jp/railway/map/) |
| 小田急線・千代田線・常磐線 | 代々木上原、綾瀬 | [小田急の路線図](https://www.odakyu.jp/station/)・[東京メトロの列車案内](https://www.tokyometro.jp/station/timetable.html?dr=b&dt=h&h=13&k=1&ln=chiyoda&m=29&st=yoyogi-uehara)・[JR近郊図の常磐線各停と千代田線](https://www.jreast.co.jp/map/pdf/map_tokyo.pdf) |
| 有楽町線・副都心線 | 和光市、小竹向原、渋谷、横浜 | [西武の駅・路線図](https://www.seiburailway.jp/railway/station/)・[東武の路線図](https://www.tobu.co.jp/railway/guide/route_map/)・[東急電鉄](https://www.tokyu.co.jp/company/news/detail/2363.html) |
| 南北線・三田線・目黒線 | 赤羽岩淵、目黒、日吉 | [埼玉高速鉄道](https://www.s-rail.co.jp/ticket/line/)・[東急目黒線](https://www.tokyu.co.jp/railway/train-history/mg/)・[東京都交通局の公式ガイド](https://www.kotsu.metro.tokyo.jp/toei-guide/guide2026.pdf) |
| 京急線・都営浅草線・京成押上線 | 京急蒲田、泉岳寺、押上など | [京急時刻表](https://www.keikyu.co.jp/ride/kakueki/pdf/schedule_all2026.pdf#page=138)・[東京都交通局の公式ガイド](https://www.kotsu.metro.tokyo.jp/toei-guide/guide2026.pdf)・[京成の路線図](https://www.keisei.co.jp/keisei/tetudou/railmap/railmap_250401.pdf) |
| 京急線 横浜・三崎口方面 | 金沢八景、堀ノ内 | [京急の各駅案内](https://www.keikyu.co.jp/ride/kakueki/)・[ダイヤ改正](https://www.keikyu.co.jp/company/news/2026/20261020HP_26095RK.html)・[三崎口時刻表](https://www.keikyu.co.jp/ride/kakueki/pdf/timetable/KK72_2026.pdf#page=1) |
| 京王相模原線・都営新宿線 | 調布、新宿 | [橋本駅の方面](https://www.keio.co.jp/train/station/ko45_hashimoto/)・[京王の路線図](https://www.keio.co.jp/assets/pdf/train/station/rosenzu_sp.pdf)・[東京都交通局の公式ガイド](https://www.kotsu.metro.tokyo.jp/toei-guide/guide2026.pdf) |
| 相鉄・JR、りんかい線・埼京線など | 羽沢横浜国大、大崎など | [JR・相鉄停車駅図](https://www.jreast.co.jp/press/2019/20190716.pdf)・[東京近郊](https://www.jreast.co.jp/map/pdf/map_tokyo.pdf) |
| 神戸市営地下鉄 | 新神戸など | [神戸市交通局の駅順](https://kotsu.city.kobe.lg.jp/subway/timetable/) |
| 北大阪急行・御堂筋線 | 江坂 | [北大阪急行](https://www.kita-kyu.co.jp/news/469/) |
| 空港線・筑肥線 | 姪浜 | [福岡市交通局](https://subway.city.fukuoka.lg.jp/subway/about/?lan=ja)・[JR九州](https://www.jrkyushu-timetable.jp/cgi-bin/sp/sp-tt_dep.cgi/2837802/) |
| 瀬戸大橋線 | 茶屋町、宇多津方面 | [快速マリンライナーの例](https://timetable.jr-odekake.net/train-timetable/75341?date=20261017)・[特急南風の例](https://timetable.jr-odekake.net/train-timetable/103991?date=20261017) |

## 乗換駅と徒歩連絡

駅 ID が同じ路線同士の接続に加え、[徒歩連絡の一覧](../src/data/rail/transfers.json) に135組を登録しました。各行は駅 ID 2つ、案内の出典 URL、確認箇所のメモです。駅名の一致や直線距離だけで別 ID の駅をつなぐ処理はありません。アプリ内「使い方」→「出典とクレジット」→「徒歩での乗り換え案内」からも参照できます。

- 新宿と新宿西口は丸ノ内線と都営大江戸線、東京と大手町はJR線と東西線・都営三田線の接続を指定しています。[徒歩連絡の条件](../src/lib/transfers.ts) を検索時と保存データを開くときの両方で使います。
- 乗換案内は徒歩での接続を確認するための参考です。改札内の移動、時間制限、連絡定期券の発売可否、途中下車の条件は各社で確認してください。
- 追加するときは両駅の ID と事業者の案内を照合し、片方向1行で登録します。検索は両方向に行います。特定の路線に限る条件がある場合は接続の判定も更新し、[経路テスト](../tests/journeys.test.ts) に往復の例を追加します。

## 周辺施設データ

[Overture Maps Foundation, Places](https://docs.overturemaps.org/guides/places/) の 2026-12-16.0 版から抽出しました。[出典一覧と利用条件](https://docs.overturemaps.org/attribution/#places) を参照してください。

| 採用したデータ提供元 | 利用条件 |
| --- | --- |
| Overture Maps Foundation、Microsoft、Uberall | [CDLA Permissive 2.0](../public/rail/CDLA-Permissive-2.0.txt) |
| Foursquare Labs, Inc. | [Apache License 2.0](../public/rail/Apache-2.0.txt) ・ [NOTICE と変更の説明](../public/rail/NOTICE.txt) |
| AllThePlaces | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

Foursquare のデータは Overture が共通形式に変換したものです。Copyright 2024 Foursquare Labs, Inc. All rights reserved. [配布元の NOTICE](https://opensource.foursquare.com/places-notice-txt/) も同梱しています。

本アプリでは日本の駅付近の地点を抽出し、施設の分類、座標の丸め、ローカル ID の付与、各駅の候補の選定を行いました。施設名・位置の誤り、移転や休業はあり得ます。提案文は制作チームの定型文で、営業、料金、所要時間、訪問できることは未確認です。個別に調べたスポットの確認日と出典は [各 JSON](lines.md#スポットの更新先) にあります。

アプリ単体を公開する場合も、アプリ内「出典とクレジット」と [public/rail](../public/rail/) 以下の表示・ライセンスを残します。利用時に駅や施設の一覧を取得する通信はありません。外部の地図や出典は利用者がリンクを開いたときにアクセスします。
