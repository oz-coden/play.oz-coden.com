import {gamePage} from './nice-try/page.mjs'
import {games,standalone} from './catalog.js'
import {levels} from './levels.mjs'
import {header,mainTarget,crumbs,footer,iconLink,directoryTags,directoryFilters,row,sitemapFiles} from './vendor/ui/site.mjs'
import {readFileSync,writeFileSync,mkdirSync,rmSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
for(const [file,hash] of Object.entries(JSON.parse(readFileSync('shared-ui.json')).hashes)){
 if(createHash('sha256').update(readFileSync('vendor/ui/'+file)).digest('hex')!==hash)throw Error(file)
}
rmSync('_site',{recursive:true,force:true})
mkdirSync('_site')
for(const f of ['game.css','game.js','records.js','aurora-awards.js','aurora-index.js','catalog.js','play.js','vendor/ui/ui.js','vendor/ui/ui.css']){
 copyFileSync(f,'_site/'+f.split('/').pop())
}
const nav=header({site:'play',home:'/',source:'https://github.com/oz-coden/play.oz-coden.com'})
const foot=footer('play')
const random='<button class="ui-button ui-button-primary" data-random>ランダムに遊ぶ</button>'
const modes='<div class="modes ui-switch" role="group" aria-label="難易度"><button data-mode="normal">通常</button><button data-mode="expert">上級</button></div>'
const privacy='<p class="fine" id="privacy">記録はこのブラウザ内に保存します。ゲームの操作や成績は送信しません。</p>'
const publicRoutes=new Set()
function page(path,title,body,{script='play.js',description,stage=false}={}){
 const canonical='/'+path
 publicRoutes.add(canonical)
 const match=games.find(g=>path==='errors/'+g.code+'/')
 description ??= match?match.name+'。'+match.info:path==='awards/'?'Aurora Rhythm、Metructure、エラー図鑑の実績と称号を確認できます。':'HTTPやCloudflareのエラーの意味をミニゲームで学べる図鑑です。'
 mkdirSync('_site/'+path,{recursive:true})
 writeFileSync('_site/'+path+'index.html',`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${directoryTags('play',canonical,title,description)}<meta name="description" content="${description}">
<title>${title} | oz-coden Play</title>${iconLink}<script src="/ui.js"></script><link rel="stylesheet" href="/ui.css"><link rel="stylesheet" href="/game.css">${script?'<script type="module" src="/'+script+'"></script>':''}</head>
<body>${stage?'<div class="play-window">':''}${nav}<noscript>ゲームと記録の表示には JavaScript が必要です。</noscript>${body}${stage?'</div>':''}${foot}</body></html>`)
}
const groupLabel=group=>['ジョーク','提案'].includes(group)?'ジョーク・提案':group
const labels=['未クリア','クリア済み',...new Set(games.map(g=>groupLabel(g.group)))]
const summary=`<section class="summary"><div class="line"><strong id="rank"></strong><a href="/awards/">実績を見る →</a></div><progress max="${games.length}" value="0"></progress><div class="line fine"><span id="count"></span><span id="hard"></span></div></section>`
const list=games.map(({code,name,title,group})=>row({
 href:'/errors/'+code+'/',title:name,description:title,group:code+' · '+group,
 color:code>=520?'orange':code>=500?'violet':'blue',recordId:code,descriptionLang:'en'
})).join('')
const catalog=`<main ${mainTarget} class="ui-main ui-directory">
<div class="ui-heading"><h1>エラー図鑑<span aria-hidden="true">.</span></h1>
<p class="ui-description">エラーコードを遊んで覚える、${games.length}のミニゲーム。どこから始めても大丈夫。</p></div>
${summary}<div class="line game-actions">${modes}${random}</div>
${directoryFilters({name:'ゲームを検索',placeholder:'番号・名前・説明で検索',group:'絞り込み',all:'すべて',selectId:'filter',choices:labels})}
<div class="ui-list" id="list">${list}</div><p class="fine">通常・上級のどちらかでクリアするとクリア率に加算。最速タイムと最少手数は難易度別に記録します。</p>${privacy}</main>`
page('errors/','エラー図鑑',catalog)
const collection=[
 ...standalone.map(g=>({...g,href:'/'+g.slug+'/'})),
 {href:'/errors/',title:'エラー図鑑',group:'ミニゲーム集',description:'迷路やパズルで HTTP や Cloudflare のエラーを覚える、'+games.length+'のミニゲーム。'}
]
page('','ゲーム一覧',`<main ${mainTarget} class="ui-main ui-directory collection">
<div class="ui-heading"><h1>ゲーム一覧<span aria-hidden="true">.</span></h1><a href="/awards/">実績と称号 →</a></div>
<div class="ui-list">${collection.map(row).join('')}</div></main>`,
 {script:null,description:'ブラウザで遊べるゲームの一覧です。'})
for(const {slug,title,description} of standalone){
 if(!/^[a-z0-9-]+$/.test(slug)||publicRoutes.has('/'+slug+'/')) throw Error('Invalid game path: '+slug)
 page(slug+'/',title,`<main ${mainTarget}><h1 class="sr-only">${title}</h1>
 <iframe src="runner.html" title="${title}" allow="fullscreen"${slug==='metructure'?' data-expandable':''}></iframe></main>`,{script:null,description,stage:true})
 copyFileSync('releases/'+slug+'/runner.html','_site/'+slug+'/runner.html')
}
// Read the catalogue at build time. Opening the shelf never loads the game.
const auroraHash=readFileSync('releases/aurora-rhythm/runner.html','utf8').match(/<meta name="aurora-awards-sha256" content="([a-f0-9]{64})">/)?.[1]
if(auroraHash!==createHash('sha256').update(readFileSync('aurora-index.js')).digest('hex')){
 throw Error('Update the Aurora Rhythm runner and aurora-index.js from the same build')
}
const runner=readFileSync('releases/metructure/runner.html','utf8')
const index=runner.match(/<script type="application\/json" id="metructure-awards">([^<]+)<\/script>/)?.[1]
if(!index||!Array.isArray(JSON.parse(index)))throw Error('Missing Metructure award catalogue')
page('awards/','実績と称号',`<main ${mainTarget} class="ui-main shelf">${crumbs([['/','Play'],[null,'実績と称号']])}<div class="ui-heading line"><h1>実績と称号</h1>
<div class="line"><button id="expandAll" class="ui-button ui-button-quiet">すべて開く</button><button id="collapseAll" class="ui-button ui-button-quiet">すべて閉じる</button></div></div>
<details class="award-game" open id="aurora-rhythm"><summary>Aurora Rhythm <span id="auroraCount" class="fine"></span></summary>
<div id="auroraAwards"></div><a href="/aurora-rhythm/">演奏する →</a></details>
<details class="award-game" open id="metructure"><summary>Metructure <span id="metructureCount" class="fine"></span></summary>
<script type="application/json" id="metructure-awards">${index}</script>
<div id="metructureAwards"></div><a href="/metructure/">街をつくる →</a></details>
<details class="award-game" open><summary>エラー図鑑 <span id="earned" class="fine"></span></summary>
${summary.replace('<a href="/awards/">実績を見る →</a>','<a href="/errors/">図鑑へ →</a>')}
<div id="awards"></div>${random}</details>${privacy}</main>`)
for(const {code,title,name,help,group,info,url,limit} of games){
 const maps=[404,410,483].includes(code)?'<script type="application/json" id="levels">'+JSON.stringify(levels(code))+'</script>':''
 page('errors/'+code+'/',code+' '+title,`<main ${mainTarget} class="ui-main play" data-code="${code}" style="--ink:var(--${code>=520?'orange':code>=500?'violet':'blue'})">
 <div class="line">${crumbs([['/','Play'],['/errors/','エラー図鑑'],[null,String(code)]])}${modes}</div>
 <div class="ui-heading"><p class="ui-eyebrow">${code} · ${group}</p><h1 lang="en">${title}</h1></div>
 <section class="ui-panel"><h2>${name}</h2><p class="ui-description">${help}</p>
 <div class="line fine"><strong id="clock"></strong><span id="steps"></span></div>
 <div id="board"></div>${maps}<div id="controls"></div><p role="status" tabindex="-1" id="message"></p>
 <div class="replay"><button class="ui-button ui-button-quiet" id="reset" hidden>やり直す</button><button class="ui-button ui-button-quiet" id="another" hidden>別の面へ</button></div>
 </section><div class="line fine personal"><span id="best"></span><a href="/awards/">実績と称号 →</a></div>
 <section class="note"><h2>${code} って？</h2><p>${info}</p><a href="${url}" rel="noreferrer">出典を読む ↗</a></section>
 <div class="line"><a href="/errors/">図鑑に戻る</a>${random}</div>${privacy}</main>`,{script:'game.js'})
}
for(const [name,body] of Object.entries(sitemapFiles('https://play.oz-coden.com',publicRoutes))){
 writeFileSync('_site/'+name,body)
}
writeFileSync('_site/404.html',`<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>404 | Play</title>${iconLink}<link rel="stylesheet" href="/ui.css"><script src="/ui.js"></script></head>
<body>${nav}<main ${mainTarget} class="ui-main"><h1>404 · 迷子のページ</h1><p>ページが見つかりません。</p><a href="/errors/404/">迷路で遊ぶ</a> · <a href="/errors/">エラー図鑑</a></main>${foot}</body></html>`)

writeFileSync('_site/_redirects', readFileSync('decoys.txt'))

const hidden = '_site/errors/nice-try'
mkdirSync(hidden, {recursive:true})
// Keep search as a regular link: this page does not fetch a search index.
writeFileSync(hidden+'/index.html', gamePage(nav.replace('oz-icon oz-find"', 'oz-icon"'), iconLink,foot,mainTarget))
copyFileSync('nice-try/mine.js', hidden+'/mine.js')
copyFileSync('nice-try/headers', '_site/_headers')
