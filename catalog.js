const entries=[
[400,'Bad Request','ばらばらのリクエスト','文字を順番に選んで REQUEST を組み立てよう。','形式が壊れているなど、クライアント側の問題でリクエストを処理できない。',6,'Put a scrambled request back in order.'],
[401,'Unauthorized','金庫の暗証番号','赤・青・緑を重複ありで3色選んで「判定」。位置も合った色の数を頼りに8回以内で開けよう。','必要な認証情報がないか、有効な認証情報として受け付けられなかった。',45,'Crack the safe’s color code.'],
[403,'Forbidden','鍵はどこ？','1〜31のどれかが鍵。ヒントを頼りに5回以内で当てよう。','サーバーはリクエストを理解したものの、処理を拒否した。ログイン済みでも権限が足りない場合などに起きる。',15,'Find the key in five guesses.'],
[404,'Not Found','迷子のページ','青い丸を動かして、迷路の出口 ◎ まで案内しよう。','対象が見つからないか、存在を明かさない場合の応答。移転前のリンクでも起きる。',30,'Guide a lost page through a maze.'],
[405,'Method Not Allowed','制約付き電卓','0から始めて、足し算と2倍だけで目標に合わせよう。超えたら失敗。','そのリソースでは指定したメソッドが使えない。応答の Allow ヘッダーに利用できるメソッドが並ぶ。',10,'Reach a target by adding and doubling.'],
[408,'Request Timeout','パケットリレー','番号を1から順にタップ。10秒以内にすべて届けよう。','サーバーが待てる時間内にリクエストを最後まで受け取れなかった。',5,'Deliver the packets in order.'],
[409,'Conflict','列車のすれ違い','左右の列車を入れ替えよう。列車を押すと前の空きマスに進むか、向かいの1両を飛び越える。後退はできない。','対象の現在の状態と操作が競合した。別の人がすでに同じ名前を使っている場合など。',30,'Get two trains past each other.'],
[410,'Gone','一度きりの道','通った足場は消えていく。壁を避け、すべての足場を通ってから出口 ◎ へ。','対象は以前ここにあったが、今後も利用できないと見込まれる。',40,'Cross every tile before it disappears.'],
[411,'Length Required','目分量で何バイト？','見本と同じ長さにスライダーを合わせて送信。差が3以内なら成功。','サーバーが Content-Length のないリクエストを拒否した。',5,'Estimate a length in bytes.'],
[413,'Content Too Large','ぴったり梱包','荷物を選んで目標の容量に合わせよう。選んだ荷物はもう一度押すと戻せる。','リクエストの内容がサーバーの受け入れ可能なサイズを超えた。',15,'Pack a box to its exact capacity.'],
[414,'URI Too Long','のびるアドレス','矢印で先頭の丸を動かし、壁や自分の尾を避けて文字を6つ集めよう。','リクエストの対象を指定する URI が長すぎる。検索条件を URL に詰めすぎた場合など。',30,'Collect letters without hitting your tail.'],
[415,'Unsupported Media Type','形式の仕分け','表示されたファイルの種類を6回続けて当てよう。','送られたデータの形式やエンコードを、その操作では扱えない。',7,'Sort files by format.'],
[418,"I'm not a teapot",'紅茶をぴったり','3杯分と5杯分のポットを使って、大きい方に紅茶を4杯分だけ残そう。','コーヒーをいれるように頼まれたティーポットのジョーク。RFC 2324 の原文は “I’m a teapot”。現在の HTTP では未使用。',16,'Measure four cups of tea with two pots.'],
[421,'Misdirected Request','配送センター','荷札の先頭2文字と一致する宛先に、6個の荷物を続けて届けよう。','その宛先に応答できないサーバーにリクエストが届いた。接続の再利用で起きることもある。',7,'Match parcels to destinations.'],
[423,'Locked','鍵のスライド','空白の隣を押して移動。1〜8を左上から順に並べ、右下を空けよう。','WebDAV で操作しようとしたリソースがロックされている。',45,'Slide the numbered tiles into order.'],
[425,'Too Early','フライング注意','「今！」に変わってから0.65秒以内に押そう。先に押すと失敗。','リクエストを再送されるリスクがあり、サーバーが早期データの処理を避けた。',4,'Wait for the signal, then tap.'],
[429,'Too Many Requests','連打はお断り','1秒以上、2秒以内の間隔で、3回続けてリクエストを送ろう。','一定時間に送ったリクエストが多すぎる。Retry-After で待ち時間が示される場合がある。',5,'Time three requests without sending too many.'],
[483,"I'm not a freezer",'すべる冷凍庫','冷凍庫は壁まで滑り続ける。雪の結晶の上でぴったり止めよう。','サーバーは冷凍庫ではない、というユーモアを込めた提案。Internet-Draft で、標準の HTTP ステータスではない。',25,'Slide a freezer onto the snowflake.'],
[500,'Internal Server Error','サーバー復旧班','押したマスと上下左右が反転。9台すべてをオンにしよう。','予期しない状況がサーバーで起き、処理を完了できなかった。',15,'Bring all nine servers back online.'],
[502,'Bad Gateway','途切れた配管','マスを押すと90度回転。左上の左端から右下の右端まで全マスを通ってつなごう。','ゲートウェイが上流サーバーから無効な応答を受け取った。',25,'Rotate the pipes to connect the endpoints.'],
[503,'Service Unavailable','ただいま整備中','整備の手順を覚えて、表示を隠してから同じ順番で作業しよう。','過負荷やメンテナンスなどで、一時的にサービスを提供できない。',7,'Memorize a maintenance sequence.'],
[504,'Gateway Timeout','見えないストップウォッチ','2秒で時計が隠れる。5秒ちょうどで止めよう。通常は±0.30秒、上級は±0.10秒。','ゲートウェイが上流サーバーから時間内に応答を受け取れなかった。',0,'Stop an invisible stopwatch at five seconds.'],
[507,'Insufficient Storage','ディスク整理','ブロックを選んで空きに移し、同じ文字をひとまとめに。順番は自由。','WebDAV の操作を完了するためのデータを保存できない。',18,'Rearrange blocks on a disk.'],
[508,'Loop Detected','終わらない転送','番号から矢印をたどって、ループに含まれる番号だけをすべて選ぼう。','WebDAV の処理中に循環を検出し、操作全体を中止した。',12,'Find the cycle in a chain of redirects.'],
[520,'Web Server Returns an Unknown Error','まぎれたバグ','1つだけ違う文字を3回続けて探そう。','配信元から空の応答や想定外の応答が返り、Cloudflare が処理できなかった。',9,'Spot the odd character.'],
[521,'Web Server Is Down','落ちるサーバー','落下する箱の列を選んで受け止めよう。5台救出で成功。','配信元が Cloudflare からの接続を拒否した。停止や接続の遮断が考えられる。',0,'Catch the falling servers.'],
[522,'Connection Timed Out','回線をつなげ','動く丸が中央の帯に入ったら接続。3回続けて成功させよう。','Cloudflare と配信元の間で接続や応答確認が時間切れになった。',7,'Time your connection as the marker moves.'],
[523,'Origin Is Unreachable','孤島に橋を','両端の島をつなごう。1か所押すと、その場所と右隣の橋が反転する。','Cloudflare から配信元までの経路が確保できない。配信元の IP 設定などを確認する。',12,'Connect two islands with bridges.'],
[525,'SSL Handshake Failed','鏡の握手','左手の動きを左右反転して右手で再現。上下はそのまま。6回成功でクリア。','Cloudflare と配信元の間で TLS の接続交渉に失敗した。',7,'Mirror a sequence of hand movements.'],
[526,'Invalid SSL Certificate','証明書の鑑定士','同じ月の架空の証明書。宛先一致・期限内・信頼済みなら有効。5枚を正しく判定できれば合格。','Cloudflare が配信元の証明書を検証できなかった。期限切れやホスト名の不一致などが原因になる。',16,'Decide which fictional certificates are valid.']
]
export const games=entries.map(([code,title,name,help,info,limit,descriptionEn])=>({
 code,title,name,help,info,limit,descriptionEn,
 group:code>=520?'Cloudflare':code===418?'ジョーク':code===483?'提案':code<500?'HTTP 4xx':'HTTP 5xx',
 url:code>=520?'https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-'+code+'/':
 code===483?'https://datatracker.ietf.org/doc/html/draft-banffy-httpbis-not-a-freezer-00':
 code===418?'https://www.rfc-editor.org/rfc/rfc2324#section-2.3.2':'https://www.iana.org/assignments/http-status-codes/'
}))

// Standalone games have their own rules and do not count toward the error collection.
export const standalone=[
 {slug:'aurora-rhythm',title:'Aurora Rhythm',group:'リズムゲーム',color:'violet',
  description:'音に合わせて鍵盤を叩き、夜空にオーロラを描く。手持ちの音源で譜面も作れます。',
  descriptionEn:'Play along with the music or make charts for your own audio.',
  keywords:'音ゲー オーロラリズム 譜面作成 キーボード タッチ'},
 {slug:'metructure',title:'Metructure',group:'街づくりパズル',color:'green',
  description:'住宅1軒で何億点出せる？ 道路と地下鉄で街をつなぐ、全80枚の街づくりパズル。',
  descriptionEn:'How much can one house score? Connect a city of 80 tiles with roads and metro lines.',
  keywords:'街作り 都市開発 地下鉄 スコアアタック Simpludify'}
]
