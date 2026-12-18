# よりみちさん

通学定期の区間から、途中下車する駅と「そこでできること」をひとつ提案する学生向けの Web アプリです。制作チームは「よりみちさん」。Vite・React・TypeScript で作り、静的ファイルだけで配信できます。

**最初は「サンプルで試す」を1回押すと、提案が出ます。** ログイン、位置情報、モデルの取得は不要です。サンプルは東京メトロ東西線の高田馬場〜大手町（7駅）です。

**全国47都道府県の9,020駅、646路線・運転系統を収録**しています。2026年12月18日版で区間に選べるのは8,911駅、639路線・系統です。運休、季節営業、一般の出場制限などで選べない駅は、検索時に理由を表示します。

「自分の定期で探す」または区間の「変更」から、**乗車駅と降車駅を入力して経路を選べます**。

- 「立川」→「町田」で検索すると、八王子経由の13駅と登戸経由の22駅などが出ます。「途中駅を確認する」で定期券と照合し、候補を選んで「この経路で探す」を押します。指定する経由駅は1つまで。「経由駅で乗り換える」も選べます。
- 登録路線・系統の切り替えは最大3回、候補は最大8件です。同じ駅 ID での乗り換えと、[別の駅 ID を結ぶ135組の徒歩連絡](src/data/rail/transfers.json)に対応します。時刻表や運賃、定期券の有効性は判定しません。すべての経路が出るとは限りません。
- 使う路線が分かっている場合は「路線から選ぶ」→「駅名・路線名で探す」へ。`新宿 八王子` のように2駅をスペースで区切って両方を通る路線を検索できます。`やまのてせん` や `JY15` も使えます。同名駅は都道府県で絞れます。
- **個別に調べた259件（197駅）** は、詳細画面で施設や最寄り駅周辺の写真を見られます。この259件を優先し、ほかの駅には地図データから選んだ近くの施設や駅周辺の地図を表示します。料金・所要時間を指定すると未確認の候補は外れます。「無料」はスポットでの費用の目安です。
- ホームの「言葉で相談」では、ブラウザ内の Qwen3 が読み取った条件と、合致する場所をまとめて表示します。条件を変えたいときは「条件を変更」を押します。

[路線・駅の範囲と更新手順](docs/lines.md) ・ [鉄道と地図データの出典](docs/rail-sources.md)

## 自分のパソコンで動かす

[Node.js](https://nodejs.org/ja/download) 24 と付属の npm を推奨します。ターミナルで、この README と `package.json` があるフォルダに移動して実行します。初回の準備にはインターネット接続が必要です。

```sh
npm ci
npm run dev
```

ターミナルに出た `Local` の URL を開きます。手元での確認用に `http://127.0.0.1:5173/` に固定する場合は `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` を使います。停止は Control + C。2回目からは `npm run dev` だけで起動できます。チームで `package-lock.json` を更新したときは再び `npm ci` を実行します。API キーや .env の準備は不要です。

## 発表で試す操作

1. 「サンプルで試す」→「詳しく見る」→「行きたい」→「行ってきた！」→「きろくを見る」。スタンプを確認し、再読み込みして「行きたい」を開きます。
2. 「さがす」で九段下 → 学び → 学割あり → 昭和館。出口、徒歩、常設展示の学生料金と出典を確認します。「きろく」の「取り消す」で誤操作を戻せます。
3. 「変更」で乗車駅「立川」と降車駅「町田」を選び、八王子経由と登戸経由を比較。八王子経由で「この経路で探す」を押し、「さがす」で「八王子 乗換」を選んで八王子中央公園の写真と出典を確認します。
4. 「変更」→「路線から選ぶ」→「JR山手線」→ 渋谷から池袋。新宿経由の外回りなら8駅、品川・東京経由の内回りなら24駅です。「この区間で探す」で確定します。
5. 山手線の外回りかサンプル区間で「ホーム」→「言葉で相談」→「例文を入れる」→「モデルを取得して探す」。対応端末で利用者が同意して取得した場合に、端末内で実行します。「ひとり・静か・500円・40分」と場所が出たら、「条件を変更」から時間などを変え、「この条件で探す」で再検索します。

AI は初回約360 MB。発表用の端末では事前に Wi-Fi で**本番と同じ URL・ブラウザ**の例文を試してください。会場では全員がすぐに使える通常の抽選から始めます。非対応時や通信が不安定なときは「手動で条件を選ぶ」を使えます。[AI の仕組みと実測結果](docs/ai.md) に説明例があります。

## 3人の分担

| 担当 | 編集場所 | 次にすること |
| --- | --- | --- |
| 実装・AI | [表示名](src/config.ts)、[画面](src/components/)、[抽選・日付・記録](src/lib/)、[AI](src/ai/) | 発表用端末で実推論を確認。変更後にテストして公開を担当 |
| 駅・スポット調査 | [路線別の編集先](docs/lines.md)、[食事・屋内候補](src/data/student.json)、[駅と写真](src/data/) | 学生向けの店や散歩先を1件ずつ確認。出口・価格・出典・確認日をそろえる |
| 特典・実機・発表 | [九段下〜大手町](src/data/east.json)、[確認リスト](docs/verification.md) | 大学特典・展示・臨時休館を再確認。公開後は iPhone と Android で QR から通し練習 |

同じ JSON の同時編集を避け、担当ごとに変更を小さく分けて、別の1人が出典と画面を確認します。[路線別の調査メモ一覧](docs/lines.md#スポットの更新先) に出口・価格・会期・休業の確認先をまとめました。

## アプリ名を変える

[src/config.ts](src/config.ts) の `APP_NAME` だけを書き換えます。`TEAM_NAME` は「よりみちさん」で固定です。再起動・再ビルド後にロゴの文字、使い方、ページタイトル、共有文を確認してください。アプリ名に含まれる新しい文字には端末の代替フォントも使われます。

区間・お気に入り・訪問は localStorage の `wf-trip-notebook:v1` に保存します。**駅・スポットの ID と保存キーは変えません。** 同じブラウザで同じオリジン（プロトコル・ホスト・ポート）なら改名しても記録が残ります。端末間の同期はなく、サイトデータを消すと失われます。区間の解除は区間だけを消します。

## スポットを1件追加する

最初に `npm run stations -- 九段下` を実行します。出力の先頭にある `T07` が登録用の駅 ID です。`npm run stations -- 中野 東京` のように都道府県を足すと同名駅を絞れます。新しい場所は [地域別の編集先](docs/lines.md#スポットの更新先) から選びます。全国の駅一覧や自動抽出した地点ファイルは編集不要です。

例はサンプル区間の九段下駅を使います。有料の常設展と別に、無料の [昭和館4階図書室](https://www.showakan.go.jp/information/floor/4f/) を追加できます。下の例はまだ収録していません。追加時に [利用案内](https://www.showakan.go.jp/information/) も見直してください。

1. [east.json](src/data/east.json) の末尾で最後の `}` の後に半角カンマを1個付けます。
2. 最後の `]` の直前に、下の `{` から `}` までを貼ります。最後の項目の後にはカンマを付けません。

```json
{
  "id": "showakan-library",
  "stationId": "T07",
  "name": "昭和館 4階図書室",
  "genre": "学び",
  "action": "開架の本から気になる一冊を見つけて、戦後の暮らしと今の暮らしを比べてみよう。",
  "exit": "東京メトロ4番出口",
  "walkMinutes": 1,
  "stayMinutes": 25,
  "priceYen": 0,
  "priceNote": "4階の閲覧は無料。6・7階の常設展示は別料金。",
  "hours": "10:00〜17:30（入館17:00まで）。月曜休館、祝日・振替休日なら翌日休館。12/28〜1/4休館。",
  "closedDays": [1],
  "openDates": ["2027-01-11", "2027-03-22"],
  "closedDates": ["2027-01-12", "2027-03-23"],
  "closedRanges": [{ "from": "2026-12-28", "until": "2027-01-04" }],
  "discount": null,
  "tags": ["ひとり", "静か", "雨の日"],
  "sourceUrl": "https://www.showakan.go.jp/information/floor/4f/",
  "additionalUrls": ["https://www.showakan.go.jp/information/"],
  "mapQuery": "昭和館 千代田区九段南1-6-1",
  "checkedAt": "2026-12-17"
}
```

3. `npm test` で確認します。起動後「さがす」→ 九段下 → 学びで図書室が出れば成功です。「学割あり」はオフにします。

入力時は次のルールを使います。

- `id` はほかと重ならない半角英小文字・数字・ハイフン。`stationId` は [各路線の駅一覧](docs/lines.md) の `id`（高田馬場なら山手線からでも `T03`）、`genre` と `tags` は [選択肢](src/types.ts) から選びます。画面には `action` が出るので、現地でできる小さな行動を書きます。
- 予算の基準 `priceYen` は通常の一般料金か例示した商品価格。無料は `0`、未確認は `null` とし、予算指定時は未確認を抽選から外します。学割は `discount` に対象者・学生証・対象展示を書き、未確認なら `null`。自動で割引を適用しません。
- 時間は `walkMinutes`（出口から片道）× 2 ＋ `stayMinutes`（滞在目安）。地図などをもとに徒歩時間を推定した場合は `"walkEstimate": true` とします。駅構内の移動や待ち時間、交通費は含みません。
- `closedDays` は日曜が0、月曜が1、土曜が6。`closedWeeks` で第何曜日かも指定できます。`closedDates` と `closedRanges` の休業を最優先し、次に `openDates` の特別営業、最後に定休日を判定します。休業予定日は抽選から外し、一覧と詳細で知らせます。営業時間内かは判定しません。
- 期間限定は `validFrom` と `validUntil` を必ず対で入れます。日本時間の開始日から終了日まで表示し、その後は保存先からも隠します。訪問済みの駅は残ります。`checkedAt` は公式情報を実際に確認した日です。
- 個別写真がない場合は挿絵や「駅周辺の風景」、駅名入りのしおりを表示します。施設や店舗の写真がないときも、詳細には駅や街の参考写真を表示できます。写真を追加する場合は再利用条件を確認し、`public/photos/` と [該当の写真一覧](docs/lines.md#写真の追加) に画像・作者・原典・ライセンス・変更内容をそろえます。

## テストとビルド

```sh
npm run check
npm run preview
```

`check` は単体テスト、型チェック、本番ビルドを順に実行します。`preview` で `dist/` の内容を確認したら Control + C で止めます。以下の画面テストも本番ビルドを使います。先に `npm run check` を実行し、ポート4173を空けてください。

```sh
npx playwright install chromium webkit
npm run test:e2e
npm run test:webkit
```

テスト専用ブラウザの取得には通信が発生します。上記のテストは AI モデルを取得しません。実際のモデルによる試験は [AI の検証手順](docs/ai.md) に分けています。[検証結果と未確認項目](docs/verification.md) も参照してください。

## GitHub Pages で公開する

公開操作はリポジトリの管理者が行います。公開後は静的サイトとして配信され、開発用パソコンを停止できます。

1. GitHub Free で Pages を使う場合は、公開してよい内容だけで新しい公開リポジトリを用意します。ZIP を使う場合は展開し、**この README と package.json がリポジトリの直下**に並ぶように中身を追加します。隠しファイル `.github/workflows/pages.yml`、`.gitignore`、`.nvmrc` も含めます。Mac の Finder では Command + Shift + . で表示できます。
2. ファイル数が多いので、次のどちらかで追加します。ZIP 自体や親のフォルダ、`node_modules/`、`dist/`、テスト結果、`.env`、秘密鍵、モデル本体は含めません。追加後、GitHub で [.github/workflows/pages.yml](.github/workflows/pages.yml) と `public/photos/` が見えることを確認します。
   - **GitHub Desktop** で[新規リポジトリをクローン](https://docs.github.com/ja/desktop/adding-and-cloning-repositories/cloning-and-forking-repositories-from-github-desktop)し、その中に展開した `yorimichi-san` の中身をコピーします。変更一覧を確認してコミットし、Push origin で反映します。
   - **ブラウザ** では [1回100ファイルまで](https://docs.github.com/ja/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) です。まず `public` と `docs` を除いたルートのファイルとフォルダをまとめて追加します。次に同じルートに `docs` と、写真を除いてコピーした `public` を追加します。最後に GitHub 上の `public` を開き、`jr-` と `link-` で始まる写真82枚だけを入れた `photos` フォルダを追加します。`public/photos` を開き、ほかの写真も100枚以下に分けて直接追加してください。ファイル名の先頭で分けると、`town-`・`hub-`・`scene-` の計98枚、`view-` の191枚を名前順に前半と後半、その他の61枚の4回に分けられます。展開した元のフォルダは全ファイルがそろったままにします。
3. リポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選びます。
4. **Actions → GitHub Pages に公開 → Run workflow** で、公開したい既定ブランチを選んで実行します。アップロードだけでは公開されません。変更を配信するときも手動で実行します。
5. 成功したら `deploy` に表示される HTTPS の URL を開き、画面、写真、スタンプ、再読み込みを確認します。別の静的ホスティングを選ぶ場合は、`npm run check` 後の `dist/` の中身を丸ごと配置できます。

[GitHub Pages の利用条件](https://docs.github.com/ja/pages/getting-started-with-github-pages/what-is-github-pages) ・ [Actions による公開](https://docs.github.com/ja/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) ・ [手動実行](https://docs.github.com/ja/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)

### 公開 URL から QR を作る

スマホのモバイル回線で実際に開ける URL が決まったら、下の引用符の中をその URL に置き換えて実行します。

```sh
npm run qr -- 'ここに本番の https:// から始まる URL を貼る'
```

`qr/app.png`（スライド用）と `qr/app.svg`（拡大・印刷用）が手元にできます。外部の QR サービスには送信しません。localhost や IP アドレスなどは拒否しますが、実際の公開状況は検査しません。周囲の白い余白を残し、投影した状態でも必ず読み取ってください。

## 素材とライセンス

- 駅と路線は [station_database v20261130](https://github.com/Seo-4d696b75/station_database/tree/v20261130)（Seo-4d696b75、原データ [駅データ.jp](https://ekidata.jp/)）と [国土交通省 国土数値情報「鉄道データ」](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html) を加工しています。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- 周辺の施設は [Overture Maps Places](https://docs.overturemaps.org/attribution/#places) 2026-12-16.0 から抽出しています。配布時も [出典・変更内容](docs/rail-sources.md) と [ライセンス・NOTICE](public/rail/) を含めてください。
- 写真432点の原典、撮影者、個別の利用条件は [写真一覧](docs/lines.md#写真の追加) とアプリ内「出典とクレジット」にあります。各写真の詳細でも「写真と出典」から原典を開けます。改変・再配布時も条件を引き継いでください。[挿絵と生成プロンプト](docs/illustration.md) は別に記録しています。
- 見出しとロゴには [Shippori Mincho](https://github.com/google/fonts/tree/main/ofl/shipporimincho) と [Zen Maru Gothic](https://github.com/google/fonts/tree/main/ofl/zenmarugothic) の一部の文字を収録しています。[Shippori の OFL](public/fonts/Shippori-OFL.txt) ・ [Zen Maru の OFL](public/fonts/ZenMaru-OFL.txt)
- 配信する [ライブラリの表記](public/licenses.txt) は `npm run licenses` で再生成できます。依存関係を変えたら [対象一覧](scripts/licenses.mjs) も見直してください。
