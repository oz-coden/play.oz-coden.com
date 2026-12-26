# oz-coden Play

HTTP と Cloudflare のエラーを題材にした日本語のミニゲーム集。図鑑は /errors/、各作品は /errors/{code}/、実績一覧は /awards/。作品ページは正常な HTML として配信し、存在しない URL にだけ実際の 404 を返す。

## 遊び方

検索や未クリアなどの条件を選び、一覧からゲームを開く。「ランダムに遊ぶ」は絞り込み結果から選ぶ。ゲーム内では現在の作品を除く全作品から選ぶ。開始を押すと計測が始まり、結果は再挑戦するまで残る。上級では時間制限が加わるか、操作の猶予が短くなる。手数はゲームごとの操作数で、通常と上級でそれぞれ最速と最少を別々に保存する。ランダムな問題の記録は同じ難易度内で共通。

どちらかの難易度でクリアすれば収集率に加算する。504 の「時の番人」は表示が 5.00 秒になったときに獲得できる。ゲーム記録はブラウザの localStorage に保存し、アプリから送信しない。サイトデータを消すと記録も消える。別のホストでの記録は引き継がれない。

## ビルド

Node.js 22 以上で npm test を実行すると、静的サイトを _site に生成して検査する。外部の実行時依存はない。ローカル確認は python3 -m http.server 8080 --directory _site で行う。

Cloudflare Workers Builds では main を接続し、Worker 名に oz-coden-play、ビルドに npm test、デプロイに npx wrangler deploy を指定する。配信は Workers Static Assets のみ。ドメインはダッシュボードで割り当てる。

## 構成

- catalog.js でコードの説明、出典、制限時間を管理する。418 と 483 は標準のエラーと区別する。公開カタログの変更時には oz-coden.com のサイト横断検索も更新する。
- game.js は盤面と操作、levels.mjs は生成面、records.js は記録と実績を担当する。
- 初期の10作は oz-coden/tools.oz-coden.com の errors から移植した。共通UIは npm run sync:ui -- ../oz-coden.com で更新し、shared-ui.json と一緒にコミットする。

### 任意のブラウザテスト

npm test の後に以下を実行する。Chromium が既にある場合はブラウザのインストールを省略し、環境変数 CHROMIUM_PATH に実行ファイルのパスを指定できる。

```sh
npm install --no-save --package-lock=false playwright@1.56.1
npx playwright install chromium
node browser.cjs
```

乱数と時計を固定し、ローカルの生成物だけで通常・上級の各30作、実績、記録、検索とランダム移動、失敗後の再挑戦を検査する。人間が遊んだときの難易度を保証するテストではない。

## 利用条件

共通 UI を含め、このリポジトリの自作部分には再利用ライセンスを付与していません。第三者の著作物には各権利者の利用条件が適用されます。
