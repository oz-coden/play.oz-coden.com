# oz-coden Play

ブラウザゲームの一覧は /、Aurora Rhythm は /aurora-rhythm/、Metructure は /metructure/、エラー図鑑は /errors/、各作品は /errors/{code}/、実績一覧は /awards/。作品ページは正常な HTML として配信し、存在しない URL にだけ実際の 404 を返す。

[遊び方](#遊び方) · [ビルド](#ビルド) · [ゲームの追加](#ゲームを追加する) · [ブラウザテスト](#任意のブラウザテスト)

## 遊び方

Aurora Rhythm はキーボードとタッチ操作に対応するリズムゲーム。収録曲のほか、手元の音源でも譜面を作成できる。手動で最後まで演奏した回を初プレイとして記録する。ゲーム右上のトロフィーと「実績と称号」では、演奏15件、ORIGIN 6件、IGNITION 7件、譜面制作3件、隠し実績4件の計35件を確認できる。全曲・全譜面の実績は各シリーズの5曲・20譜面を個別に集計する。エラー図鑑の実績は隠し実績7件を含む26件。クリア率と称号は図鑑内だけで集計する。

収録譜面の実績は同じ譜面のミラー・6鍵の記録をまとめて判定する。エディタでノーツ配置を変更した譜面をこのブラウザ内で自作として扱う。自作の識別情報と追加の達成フラグは localStorage に保存し、音源や曲名は含めない。実績の通知は「設定」→「表示」で切り替える。「設定」→「データ」のバックアップには獲得済みの実績と自作譜面の識別情報も含まれる。

Metructure は、住宅や道路など80枚のタイルで街をつくるパズル。時間制限はない。道路と地下鉄で商業やオフィスを住宅につなぐと、1棟ごとに住宅の得点が2倍になる。マップ番号を押して同じ番号を指定すると、同じ地形と手札で遊べる。

Metructure の実績は街づくり5件、交通網5件、スコア6件、隠し実績3件の計19件。ゲーム右上のトロフィーと「実績と称号」で確認できる。右上のボタンは左から実績、全画面表示、設定の順に並ぶ。テーマは自動で Play に合わせるか、ゲームだけライト・ダークを指定できる。編集中の街、アルバム、実績、設定はこのブラウザの localStorage に保存する。「設定」→「データ」で JSON の保存と復元ができる。

エラー図鑑の検索では英字の大小と全角・半角を区別せず、空白で区切った語をすべて含むものを表示する。検索と絞り込みは URL のフラグメントに保存し、難易度を切り替えても保持する。未クリアなどの条件を選び、一覧からゲームを開く。「ランダムに遊ぶ」は絞り込み結果から選ぶ。ゲーム内では現在の作品を除く全作品から選ぶ。開始を押すと計測が始まり、結果は再挑戦するまで残る。上級では時間制限が加わるか、操作の猶予が短くなる。手数はゲームごとの操作数で、通常と上級でそれぞれ最速と最少を別々に保存する。ランダムな問題の記録は同じ難易度内で共通。

どちらかの難易度でクリアすれば収集率に加算する。グループ別の実績は図鑑の分類に従う。連続記録は同じページで結果が出た後に再挑戦すると続き、条件を外れた回、途中のやり直し、ページ移動でリセットされる。獲得済みの実績は残る。504 の「時の番人」は表示が 5.00 秒になったときに獲得できる。ゲーム記録はブラウザの localStorage に保存し、アプリから送信しない。サイトデータを消すと記録も消える。別のホストでの記録は引き継がれない。

## ビルド

Node.js 22 以上で `npm test` を実行すると、静的サイトを _site に生成して検査する。外部の実行時依存はない。ローカル確認は `python3 -m http.server 8080 --bind 127.0.0.1 --directory _site` で行う。

Cloudflare Workers Builds では main を接続し、Worker 名に oz-coden-play、ビルドに npm test、デプロイに npx wrangler deploy を指定する。配信は Workers Static Assets のみ。ドメインはダッシュボードで割り当てる。

## 構成

- ゲーム一覧・図鑑・実績・公開ゲームの正規 URL から `sitemap.xml` と `robots.txt` を生成する。ゲーム本体の配信用 HTML、隠しページと 404 は含めない。
- サイト間の同期により公開カタログから横断検索とメニューを更新する。共有画像はメインサイトのビルドで生成する。
- catalog.js でコードの説明、出典、制限時間を管理する。418 と 483 は標準のエラーと区別する。公開カタログの変更時には oz-coden.com のサイト横断検索も更新する。
- game.js は盤面と操作、levels.mjs は生成面、records.js は記録と実績を担当する。
- 初期の10作は oz-coden/tools.oz-coden.com の errors から移植した。共通UIは npm run sync:ui -- ../oz-coden.com で更新し、shared-ui.json と一緒にコミットする。

## ゲームを追加する

### 独立したゲーム

- `catalog.js` の `standalone` に掲載情報を登録し、配布版を `releases/{slug}/runner.html` に置く。ゲーム一覧では本体を読み込まず、各作品を開いたときに同一オリジンの iframe で起動する。カタログ変更時は [サイト間の同期](https://github.com/oz-coden/web-infrastructure#共通-ui-と横断検索の同期) を行う。
- Metructure は [c72180f](https://github.com/oz-coden/Metructure/commit/c72180feaff5a1e6a9590087edf9468ec902b9dc) の配布版。更新時はゲーム側で `npm ci`、`npm test`、`npm run build`、`npm run test:browser` を実行し、通知を含む `dist/index.html` を `releases/metructure/runner.html` にコピーする。Play 側でも `npm test` と下記のブラウザテストで起動、配置、セーブの復元、テーマ連動、全画面の代替表示、実績を確認する。
- Metructure の実績の一覧は配布 HTML 内の `#metructure-awards` からビルド時に読み取る。「実績と称号」では各項目の保存キーを参照し、獲得済みのときだけ隠し実績の名前と条件を表示する。収録数を変えた場合は、テストの期待件数と本ページの内訳を更新する。
- Aurora Rhythm は [2481747](https://github.com/oz-coden/Aurora-Rhythm/commit/2481747f70ff3a3b114b43a85f51624511e04412) の配布版。更新時はゲーム側で `npm ci`、`npm run check`、`npm test`、`npm run build`、`npm run test:browser` を実行する。第三者の通知を含む `dist/index.html` を `releases/aurora-rhythm/runner.html` に、同じビルドの `dist/aurora-index.js` をルートの `aurora-index.js` にコピーする。Play のビルドは両者の組み合わせを SHA-256 で検査する。
- `aurora-awards.js` は IndexedDB の `aurora.rhythm` から通し演奏の集計行だけを読み取る。判定処理と収録譜面の識別子はゲーム側から生成した `aurora-index.js` を使う。判定条件は Aurora Rhythm の `src/award-catalog.ts` で変更する。更新後は `npm test` と `node rhythm.browser.mjs` でゲーム内の表示と実績一覧の一致を確認する。実績一覧はゲーム本体や音源を読み込まない。

### エラー図鑑のミニゲーム

1. [catalog.js](catalog.js) の `entries` にコード、名称、ゲーム名、遊び方、エラーの説明、上級の制限秒数、英語の紹介文の順で1行追加する。コードは URL と保存記録の識別子になる。既存のものを流用しない。分類と出典 URL も確認する。
2. [game.js](game.js) に開始時の盤面と操作、成功・失敗・再挑戦の処理を登録する。時間制限が `0` の場合は共通の制限時間による終了がない。面を生成するときは [levels.mjs](levels.mjs) と [ビルド処理](build.mjs) を確認する。
3. [records.js](records.js) の達成条件、[単体テスト](play.test.mjs) の収録数と記録、[ブラウザテスト](browser.cjs) の攻略手順と全クリア時の件数を確認し、新しいゲームを検査対象に含める。
4. `npm test` を実行し、下記のブラウザテストで通常・上級のクリアと記録を確認する。図鑑からの移動、キーボード操作、狭い画面での再挑戦も試す。
5. 管理者は公開カタログをサイト間で同期し、横断検索と共有画像を確認する。図鑑外のページは `entries` に追加しない。

### 任意のブラウザテスト

npm test の後に以下を実行する。Chromium が既にある場合はブラウザのインストールを省略し、環境変数 CHROMIUM_PATH に実行ファイルのパスを指定できる。

```sh
npm install --no-save --package-lock=false playwright@1.56.1
npx playwright install chromium
node browser.cjs
node rhythm.browser.mjs
node metructure.browser.mjs
```

乱数と時計を固定し、ローカルの生成物だけで通常・上級の全収録ゲーム、実績、記録、検索とランダム移動、失敗後の再挑戦を検査する。人間が遊んだときの難易度を保証するテストではない。

## 利用条件

共通 UI を含め、このリポジトリの自作部分には再利用ライセンスを付与していません。第三者の著作物には各権利者の利用条件が適用されます。
