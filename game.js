'use strict';
import {code,game,expert,saveResult} from './play.js'
const board = document.querySelector('#board');
const controls = document.querySelector('#controls');
const message = document.querySelector('#message');
const reset = document.querySelector('#reset');
const another = document.querySelector('#another');
const levels = JSON.parse(document.querySelector('#levels')?.textContent || '[]');
let finished, timer, move, layout, previousWord;

function shuffle(values) {
    const items = [...values];
    for (let i=items.length-1; i>0; i--) {
        const j = Math.floor(Math.random()*(i+1));
        [items[i],items[j]] = [items[j],items[i]];
    }
    return items;
}

function button(label, action, parent = controls) {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'ui-button';
    node.textContent = label;
    node.onclick = () => { if (!finished) {if(active && !move && ![401,403,409,418].includes(code))count(); action(node);} };
    parent.append(node);
    return node;
}
let begin, actions, tick, exact, active=false
const clock=document.querySelector('#clock'), counter=document.querySelector('#steps')
const limit=expert?game.limit:code===408?10:0
function count(){
    actions++
    counter.textContent=actions+'手'
}
let streak=0
window.addEventListener('pagehide',()=>{streak=0})
function end(text, win = true, event) {
    if(finished)return
    const ms=Math.round(performance.now()-begin)
    if(limit && ms>limit*1000){win=false;text='制限時間を過ぎました。'}
    active=false
    clearInterval(tick)
    clock.textContent=(ms/1000).toFixed(2)+'秒'
    let mark=win ? event : undefined
    if(code===425 || code===508){
        const consecutive=code===425 ? event==='early' : win
        streak=consecutive ? streak+1 : 0
        if(streak===5)mark=code===425?'early':'loop'
    }
    if(win || mark)text+=saveResult({win,ms,moves:actions,exact,mark})
    finished = true;
    clearInterval(timer);
    message.toggleAttribute('data-win', win);
    message.toggleAttribute('data-loss', !win);
    message.textContent = (win ? 'クリア！ ' : '失敗。 ') + text;
    document.querySelectorAll('#controls button, #controls input, #board button').forEach(b => b.disabled = true);
    reset.textContent = levels.length ? '同じ面でもう一度' : 'もう一度試す';
    message.focus();
}
function grid(n) {
    board.className = 'grid';
    board.style.setProperty('--n', n);
}
function request() {
    const goal = 'REQUEST';
    let word = '';
    const paint = () => board.textContent = word.padEnd(goal.length,'_').split('').join(' ');
    paint();
    let letters=shuffle(goal).join('');
    while (letters===previousWord || letters===goal) letters=letters.slice(1)+letters[0];
    previousWord=letters;
    for (const ch of letters) button(ch, node => {
        if (ch !== goal[word.length]) {
            message.textContent = '次は '+goal[word.length]+' です。';
            return;
        }
        word += ch;
        node.disabled = true;
        message.textContent = '';
        paint();
        if (word === goal) end('200 OK · リクエストを受け付けました。');
    });
}
function keyGame() {
    const secret = Math.floor(Math.random()*31)+1;
    let lo=1, hi=31, turns=5;
    const input = document.createElement('input');
    input.type='number';
    input.min='1'; input.max='31'; input.value='16';
    input.setAttribute('aria-label','鍵の番号');
    controls.append(input);
    const paint=()=> board.textContent=lo+' 〜 '+hi+'　残り'+turns+'回';
    paint();
    const submit=button('試す',()=>{
        const n = input.valueAsNumber;
        if (!Number.isInteger(n) || n<lo || n>hi) {
            message.textContent='表示された範囲の整数を選んでください。';
            return;
        }
        count(); if (n===secret) {
            board.textContent='鍵の番号 '+secret;
            return end((6-turns)+'回目で解錠できました。');
        }
        if (--turns===0) {
            board.textContent='鍵の番号 '+secret;
            return end('5回以内に解錠できませんでした。',false);
        }
        if (n<secret) lo=n+1;
        else hi=n-1;
        message.textContent=n+(n<secret?' より大きいです。':' より小さいです。');
        input.min=lo; input.max=hi; input.value='';
        paint();
        input.focus();
    });
    input.onkeydown=e=>{if(e.key==='Enter' && !e.isComposing) {
        e.preventDefault();
        if (!e.repeat) submit.click();
    }};
}
function maze() {
    const ice = code===483, vanish = code===410;
    const n=Math.sqrt(layout.length), exit=layout.indexOf('G');
    const walkable=layout.replaceAll('#','').length;
    const gone = new Set();
    let position=0, steps=0;
    grid(n);
    function next(pos,delta) {
        const to=pos+delta;
        if (to<0 || to>=n*n || gone.has(to) || layout[to]==='#') return pos;
        if (Math.abs(delta)===1 && Math.floor(pos/n)!==Math.floor(to/n)) return pos;
        return to;
    }
    function paint() {
        board.replaceChildren();
        for (let i=0;i<n*n;i++) {
            const cell=document.createElement('span');
            const wall=layout[i]==='#';
            cell.className=i===position?'here':i===exit?'exit':wall?'wall':gone.has(i)?'gone':'';
            cell.textContent=i===position?'●':i===exit?(ice?'❄︎':'◎'):gone.has(i)?'×':'';
            if (ice && i===position) {
                cell.textContent='';
                cell.classList.add('freezer');
            }
            cell.setAttribute('role','img');
            cell.setAttribute('aria-label', (Math.floor(i/n)+1)+'行'+(i%n+1)+'列 '+({
                here:ice?'冷凍庫':'現在地',exit:'ゴール',wall:'壁',gone:'通過済み'
            }[cell.classList[0]]||'通路'));
            board.append(cell);
        }
    }
    const directions={ArrowLeft:-1,ArrowUp:-n,ArrowDown:n,ArrowRight:1};
    move=key=>{
        if(finished) return;
        const delta=directions[key];
        let to=next(position,delta);
        if (to===position) { message.textContent='そちらには進めません。'; return; }
        if (ice) while (next(to,delta)!==to) to=next(to,delta);
        if (vanish) gone.add(position);
        count(); position=to;
        steps++;
        paint();
        if (position===exit) {
            if (vanish && gone.size!==walkable-1) return end('まだ足場が残っています。',false);
            return end(steps+'手で到着！ '+(ice?'ここまで来ても、冷やせません。':'出口が見つかりました。'));
        }
        if(vanish && Object.values(directions).every(d=>next(position,d)===position))
            return end('行き止まりです。',false);
        message.textContent=steps+'手目 · '+(Math.floor(position/n)+1)+'行'+(position%n+1)+'列';
    };
    Object.keys(directions).forEach((key,i)=>{
        button('←↑↓→'[i],()=>move(key)).setAttribute('aria-label','左上下右'[i]+'へ');
    });
    message.textContent='矢印キーでも移動できます。';
    paint();
}
function tea() {
    const amount=[0,0], capacity=[3,5];
    let steps=0;
    board.className='pots';
    function paint() {
        board.replaceChildren();
        capacity.forEach((max,i)=>{
            const vessel=document.createElement('div');
            const pot=document.createElement('div');
            pot.className='pot';
            for(let j=max;j>0;j--) {
                const unit=document.createElement('i');
                if(j<=amount[i]) unit.className='full';
                pot.append(unit);
            }
            const label=document.createElement('span');
            label.textContent=amount[i]+' / '+max+' 杯';
            vessel.append(pot,label);
            board.append(vessel);
        });
    }
    function action(label,change) {
        button(label,()=>{
            const before=amount.join();
            change();
            if(before===amount.join()) {message.textContent='量は変わりません。';return;}
            steps++;
            paint();
            count(); if (amount[1]===4) end(steps+'手で4杯分。お茶が入りました。');
            else message.textContent=steps+'手目 · 小 '+amount[0]+' 杯、大 '+amount[1]+' 杯';
        });
    }
    for (const i of [0,1]) {
        const name=['小','大'][i];
        action(name+'を満たす',()=>amount[i]=capacity[i]);
        action(name+'を空にする',()=>amount[i]=0);
        action(i?'大 → 小':'小 → 大',()=>{
            const j=1-i, poured=Math.min(amount[i],capacity[j]-amount[j]);
            amount[i]-=poured;
            amount[j]+=poured;
        });
    }
    paint();
}
function timing() {
    const rhythm=code===429;
    let last=begin, hits=0;
    board.textContent=rhythm?'0 / 3':'0.00 秒';
    if (!rhythm) timer=setInterval(()=>{
        const t=(performance.now()-last)/1000
        board.textContent=t<2?t.toFixed(2)+' 秒':'?.?? 秒'
        if(t>=2)clearInterval(timer)
    },30)
    button(rhythm?'送る':'ストップ',()=>{
        const now=performance.now()
        const ms=now-last;
        if (!rhythm) {
            board.textContent=(ms/1000).toFixed(2)+' 秒';
            exact=(ms/1000).toFixed(2)==="5.00";
            const ok=Math.abs(ms-5000)<=(expert?100:300);
            return end(ok?'間に合いました！':ms<5000?'少し早かったようです。':'タイムアウト！',ok);
        }
        last=now;
        const good=ms>=1000 && ms<=2000;
        hits=good?hits+1:0;
        board.textContent=hits+' / 3';
        message.textContent=(ms/1000).toFixed(2)+' 秒 · '+(good?'その調子！':ms<1000?'速すぎます。':'もう少し早く。');
        if(hits===3) end('すべてのリクエストを受け付けました。');
    });
}
function servers() {
    grid(3);
    const on=Array(9).fill(true);
    let steps=0;
    function toggle(i) {
        on.forEach((value,j)=>{
            if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1) on[j]=!value;
        });
    }
    [0,4,7].forEach(toggle);
    const cells=on.map((_,i)=>button('',()=>{
        toggle(i);
        steps++;
        paint();
        if(on.every(Boolean)) end(steps+'手で全台復旧！');
    },board));
    function paint() {
        cells.forEach((cell,i)=>{
            cell.textContent=on[i]?'ON':'OFF';
            cell.setAttribute('aria-pressed',String(on[i]));
            cell.setAttribute('aria-label',(i+1)+'号機');
        });
        message.textContent=on.filter(Boolean).length+' / 9 台が稼働中';
    }
    paint();
}
function maintenance() {
    const tasks=['点検','交換','清掃','再起動'];
    const order=shuffle(tasks);
    let index=0;
    board.textContent=order.join(' → ');
    button('覚えた',()=>{
        controls.replaceChildren();
        board.textContent='0 / 4';
        for (const task of tasks) button(task,node=>{
            if (task!==order[index]) {
                board.textContent=order.join(' → ');
                return end('次は「'+order[index]+'」でした。',false);
            }
            node.disabled=true;
            board.textContent=++index+' / 4';
            if (index===order.length) end('メンテナンス完了。営業を再開しました。');
            else message.textContent=task+'完了。次の作業は？';
        });
        controls.firstElementChild.focus();
    });
}
function ready(change=false){
    if(active)streak=0
    clearInterval(tick)
    clearInterval(timer)
    active=false
    move=null
    finished=false
    board.replaceChildren()
    board.className=''
    controls.replaceChildren()
    reset.hidden=another.hidden=true
    counter.textContent=''
    clock.textContent=limit?(expert?'上級':'通常')+' · 制限 '+limit+'秒':code===521?(expert?'上級 · 1台0.7秒':'通常 · 1台1.4秒'):expert?'上級 · ±0.10秒':'通常'
    message.removeAttribute('data-win')
    message.removeAttribute('data-loss')
    message.textContent=code===429?'開始してから1〜2秒後に最初の送信を。':'開始すると計測が始まります。'
    button('ゲーム開始',()=>start(change)).classList.add('ui-button-primary')
}
function start(change=false) {
    begin=performance.now()
    actions=0
    exact=false
    active=true
    counter.textContent='0手'
    clock.textContent=''
    if(code!==504 && code!==429){
        tick=setInterval(()=>{
            const t=(performance.now()-begin)/1000
            clock.textContent=limit?'残り '+Math.max(0,limit-t).toFixed(1)+'秒':t.toFixed(1)+'秒'
            if(limit && t>limit)end('時間切れです。',false)
        },75)
    }
    if (levels.length && (!layout || change)) {
        const choices=levels.filter(item=>item!==layout);
        layout=choices[Math.floor(Math.random()*choices.length)];
        another.hidden=false;
    }
    clearInterval(timer);
    finished=false;
    move=null;
    board.replaceChildren();
    board.className='';
    controls.replaceChildren();
    message.textContent='';
    message.removeAttribute('data-win');
    message.removeAttribute('data-loss');
    reset.hidden=false;
    reset.textContent=levels.length?'同じ面をやり直す':'やり直す';
    const run={400:request,403:keyGame,404:maze,410:maze,418:tea,429:timing,483:maze,500:servers,503:maintenance,504:timing};
    (run[code]||extra[code])();
    const first=controls.querySelector('input,button')||board.querySelector('button')
    first?.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{
    if(!active || e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.target.closest('dialog,select,input,textarea,[contenteditable]')) return;
    if(code===401 && e.key==='Backspace'){
        e.preventDefault()
        if(!e.repeat)controls.querySelector('[data-erase]').click()
        return
    }
    if(!move)return
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
        e.preventDefault();
        move(e.key);
    }
});
reset.onclick=another.onclick=e=>{
    ready(e.currentTarget===another);
    document.querySelector('#board button, #controls input, #controls button')?.focus({preventScroll:true});
};
const random=n=>Math.floor(Math.random()*n)
const pick=a=>a[random(a.length)]
function combination(){
    const colors=['赤','青','緑'], goal=Array.from({length:3},()=>pick(colors))
    const guess=[], log=[]
    board.className='history'
    const palette=colors.map(c=>button(c,()=>{
        guess.push(c)
        paint()
        if(guess.length===3)submit.focus({preventScroll:true})
    }))
    const erase=button('← 戻す',()=>{
        guess.pop()
        paint()
        palette[0].focus({preventScroll:true})
    })
    erase.dataset.erase=''
    erase.setAttribute('aria-label','最後の色を1つ戻す')
    const submit=button('判定',()=>{
        const n=guess.filter((v,i)=>v===goal[i]).length
        log.push(guess.join(' ')+'　'+n+' / 3')
        guess.length=0
        paint()
        if(n===3)return end('暗証番号が一致しました。')
        if(log.length===8)return end('正解は '+goal.join(' '),false)
        palette[0].focus({preventScroll:true})
    })
    function paint(){
        const full=guess.length===3
        palette.forEach(b=>b.disabled=full)
        erase.disabled=!guess.length
        submit.disabled=!full
        board.textContent=[...log,guess.join(' ')+' ＿'.repeat(3-guess.length)].join('\n')
        // Keep the original scoring unit: one move per submitted color.
        actions=3*log.length+guess.length
        counter.textContent=actions+'手'
        message.textContent=full?'「判定」で確定します。':'残り '+(8-log.length)+' 回'
    }
    paint()
}
function arithmetic(){
    const goal=12+random(19)
    let value=0,ones=true
    const paint=()=>board.textContent=value+' → '+goal
    paint()
    for(const label of ['+1','+3','×2'])button(label,()=>{
        if(label!=='+1')ones=false
        value=label==='×2'?value*2:value+Number(label)
        paint()
        if(value>=goal)end('結果は '+value+' です。',value===goal,ones?'ones':undefined)
    })
}
function packets(){
    grid(3)
    let next=1
    for(const n of shuffle('123456789'))button(n,b=>{
        if(+n!==next)return end('次は '+next+' です。',false)
        b.disabled=true
        if(++next===10)end('全パケット到着！')
    },board)
}
function trains(){
    let cars=[1,1,0,-1,-1]
    const history=[]
    grid(5)
    const goal=state=>state.join()==='-1,-1,0,1,1'
    function legal(state,i){
        const j=state.indexOf(0),d=state[i]
        return d!==0&&(j===i+d||j===i+2*d&&state[i+d]===-d)
    }
    function advance(state,i){
        const next=state.slice()
        next[state.indexOf(0)]=state[i]
        next[i]=0
        return next
    }
    // Every train moves strictly forward, so no position can recur.
    function hint(state){
        return state.findIndex((_,i)=>{
            if(!legal(state,i))return false
            const next=advance(state,i)
            return goal(next)||hint(next)!==-1
        })
    }
    const cells=cars.map((_,i)=>button('',()=>{
        history.push(cars)
        cars=advance(cars,i)
        paint()
        if(goal(cars))end('両路線とも開通！')
    },board))
    const undo=button('← 1手戻す',()=>{
        cars=history.pop()
        paint()
    })
    button('ヒント',()=>{
        const i=hint(cars)
        if(i===-1){
            message.textContent='この配置からは入れ替えられません。1手戻してみよう。'
            return
        }
        cells[i].classList.add('hint')
        message.textContent='左から'+(i+1)+'番目の列車を'+(Math.abs(i-cars.indexOf(0))===2?'飛び越えさせよう。':'空きマスに進めよう。')
    })
    function paint(){
        actions=history.length
        counter.textContent=actions+'手'
        undo.disabled=!actions
        cells.forEach((b,i)=>{
            b.classList.remove('hint')
            b.textContent=['◀','·','▶'][cars[i]+1]
            b.setAttribute('aria-label',(i+1)+'番目 '+['左行き','空き','右行き'][cars[i]+1])
            b.disabled=!legal(cars,i)
        })
        message.textContent=cells.every(b=>b.disabled)?'行き止まりです。1手戻せます。':'目標　◀ ◀ · ▶ ▶'
    }
    paint()
}
function ruler(){
    const length=15+random(71)
    board.innerHTML='<div class="bar"><i style="width:'+length+'%"></i></div>'
    const input=document.createElement('input')
    input.type='range';input.min='0';input.max='100';input.setAttribute('aria-label','送信サイズ')
    controls.append(input)
    button('送信',()=>{
        const diff=Math.abs(Number(input.value)-length)
        exact=diff===0
        end('見本 '+length+'、送信 '+input.value+'。差は '+diff+'。',diff<=3)
    })
}
function packing(){
    const sizes=shuffle([2,3,5,7,9,11,13,17])
    const goal=sizes[0]+sizes[1]+sizes[2]
    let total=0
    const paint=()=>board.textContent=total+' / '+goal+' MB'
    paint()
    for(const n of shuffle(sizes))button(n+' MB',b=>{
        const selected=b.getAttribute('aria-pressed')==='true'
        total+=selected?-n:n
        b.setAttribute('aria-pressed',!selected)
        paint()
        if(total===goal)end('空き容量ゼロ！')
    })
}
const arrows=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight']
function snake(){
    grid(5)
    const body=[0]
    const letters='SERVER'
    // Keep targets on the open perimeter, so a clockwise tour always works.
    const route=[0,1,2,3,4,9,14,19,24,23,22,21,20,15,10,5]
    const targets=[2,5,7,10,12,15].map(i=>route[i-random(2)])
    function paint(){
        board.replaceChildren()
        for(let i=0;i<25;i++){
            const cell=document.createElement('span')
            cell.textContent=i===body[0]?'●':body.includes(i)?'•':i===targets[0]?letters[body.length-1]:''
            cell.className=body.includes(i)?'here':''
            board.append(cell)
        }
    }
    move=key=>{
        if(finished)return
        count()
        const d=[-1,-5,5,1][arrows.indexOf(key)],p=body[0],q=p+d
        if(q<0||q>=25||(Math.abs(d)===1&&Math.floor(p/5)!==Math.floor(q/5))||body.includes(q))return end('衝突しました。',false)
        body.unshift(q)
        if(q===targets[0])targets.shift()
        else body.pop()
        paint()
        if(!targets.length)end('SERVER が完成しました。')
    }
    arrows.forEach((key,i)=>button('←↑↓→'[i],()=>move(key)))
    paint()
}
function quiz(){
    const labels={415:['画像','音声','動画'],421:['JP','US','GB'],525:['←','↑','↓','→'],526:['有効','無効']}[code]
    let answer,round=0
    const total=code===526?5:6
    function question(){
        answer=random(labels.length)
        if(code===415)board.textContent='data.'+pick([['png','webp','jpg'],['mp3','wav','flac'],['avi','mp4','mkv']][answer])
        if(code===421)board.textContent=labels[answer]+'-'+(100+random(900))
        if(code===525)board.textContent='左手　'+'→↑↓←'[answer]+'　｜　右手 ？'
        if(code===526){
            const fault=answer?1+random(3):0
            board.textContent='宛先 A ・ 今日 15日\n証明書 '+(fault===1?'B':'A')+' ・ 期限 '+(fault===2?'10':'20')+'日\n'+(fault===3?'未信頼':'信頼済み')
        }
        message.textContent=(round+1)+' / '+total+' 問目'
    }
    labels.forEach((label,i)=>button(label,()=>{
        if(answer!==i)return end('正解は「'+labels[answer]+'」です。',false)
        if(++round===total)return end('全問正解！')
        question()
    }))
    question()
}
function slide(){
    grid(3)
    const a=[1,2,3,4,5,6,7,8,0]
    function adjacent(i,j){return Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))===1}
    function swap(i){const j=a.indexOf(0);a[j]=a[i];a[i]=0;return j}
    let prev=-1
    for(let k=0;k<13;k++)prev=swap(pick(a.map((_,i)=>i).filter(i=>i!==prev&&adjacent(i,a.indexOf(0)))))
    const cells=a.map((_,i)=>button('',()=>{
        if(!adjacent(i,a.indexOf(0)))return
        swap(i);paint()
        if(a.join('')==='123456780')end('解錠成功！')
    },board))
    function paint(){cells.forEach((b,i)=>{b.textContent=a[i]||'';b.disabled=!adjacent(i,a.indexOf(0))})}
    paint()
}
function reaction(){
    let cue
    board.textContent='待って…'
    button('押す',()=>{
        if(!cue)return end('早すぎました。',false,'early')
        const delta=Math.round(performance.now()-cue)
        end(delta+' ミリ秒',delta<=650,delta<=200?'quick':undefined)
    })
    timer=setTimeout(()=>{
        cue=performance.now();board.textContent='今！'
        timer=setTimeout(()=>end('時間切れです。',false),651)
    },1100+random(1800))
}
function pipes(){
    // Use a winding channel with straights in the middle of each row.
    const targetTiles=['─','─','┐','┌','─','┘','└','─','─']
    const corners='└┌┐┘'
    grid(3);board.classList.add('pipes')
    const orientations=targetTiles.map(t=>t==='─'?'─│':corners)
    const tiles=orientations.map(pick)
    tiles[0]='│'
    tiles.forEach((t,i)=>button(t,b=>{
        const set=orientations[i]
        b.textContent=tiles[i]=set[(set.indexOf(tiles[i])+1)%set.length]
        if(tiles.every((v,j)=>v===targetTiles[j]))end('全区間がつながりました。')
    },board))
    message.textContent='入口は左上、出口は右下。9マスすべてを通ります。'
}
function disk(){
    const blocks=shuffle('ABACBC_')
    const complete=()=>['A','B','C'].every(c=>blocks.join('').includes(c+c))
    if(complete())blocks.splice(0,7,...'ABACBC_')
    function paint(){
        board.textContent=blocks.join(' ')
        cells.forEach((b,i)=>{b.disabled=blocks[i]==='_';b.textContent=blocks[i]})
    }
    const cells=blocks.map((_,i)=>button('',()=>{
        blocks[blocks.indexOf('_')]=blocks[i];blocks[i]='_';paint()
        if(complete())end('断片化を解消しました。')
    }))
    paint()
}
function cycle(){
    const chain=shuffle([1,2,3,4,5,6])
    const loop=chain.slice(1+random(4))
    const links=chain.map((n,i)=>[n,chain[i+1]||loop[0]]).sort(([a],[b])=>a-b)
    board.textContent=links.map(([a,b])=>a+'→'+b).join('　')
    const chosen=new Set()
    for(const [n] of links)button(n,b=>{
        if(chosen.has(n))chosen.delete(n)
        else chosen.add(n)
        b.setAttribute('aria-pressed',chosen.has(n))
        if(chosen.size===loop.length&&loop.every(x=>chosen.has(x)))end(loop.join(' → ')+' → '+loop[0])
    })
}
function anomaly(){
    grid(4)
    let round=0
    function next(){
        const [base,odd]=pick(['未末','土士','人入','牛午','日目','鳥烏'])
        const target=random(16)
        board.replaceChildren()
        for(let i=0;i<16;i++)button(i===target?odd:base,()=>{
            if(i!==target)return end('違う文字は「'+odd+'」でした。',false)
            if(++round===3)return end('すべてのバグを発見！')
            next()
        },board)
        message.textContent=(round+1)+' / 3 問目'
    }
    next()
}
function catchBox(){
    let lane,fall,round=0
    board.innerHTML='<div class="tower"><i>▣</i></div>'
    const box=board.querySelector('i'),span=expert?700:1400
    function next(){
        lane=random(3);fall=performance.now()
        box.style.left=(lane*100/3)+'%';box.style.top='0px'
        message.textContent=round+' / 5 台救出'
    }
    ;['左','中央','右'].forEach((label,i)=>button(label,()=>{
        if(i!==lane||performance.now()-fall>span)return end('キャッチ失敗。',false)
        if(++round===5)return end('全台救出！')
        next()
    }))
    next()
    timer=setInterval(()=>{
        const f=(performance.now()-fall)/span
        if(f>1)return end('落下しました。',false)
        box.style.top=f*100+'px'
    },20)
}
function connect(){
    let hits=0,x=0
    board.innerHTML='<div class="track"><i></i></div>'
    const dot=board.querySelector('i')
    timer=setInterval(()=>{
        x=50-48*Math.cos((performance.now()-begin)/350)
        dot.style.left=x+'%'
    },16)
    let locked=false
    button('接続',()=>{
        if(locked)return
        hits=x>=40&&x<=60?hits+1:0
        message.textContent=hits+' / 3 接続'
        if(hits===3)return end('接続完了！')
        locked=true
        setTimeout(()=>{locked=false},380)
    })
}
function bridge(){
    const open=Array.from({length:6},()=>random(2))
    open[0]=0
    function paint(){
        board.textContent='島 '+open.map(n=>n?'━':'·').join('')+' 島'
        cells.forEach((b,i)=>b.setAttribute('aria-pressed',!!open[i]))
    }
    const cells=open.map((_,i)=>button(i+1,()=>{
        open[i]^=1
        if(i<5)open[i+1]^=1
        paint()
        if(open.every(Boolean))end('島まで開通！')
    }))
    paint()
}
const extra={401:combination,405:arithmetic,408:packets,409:trains,411:ruler,413:packing,414:snake,415:quiz,421:quiz,423:slide,425:reaction,502:pipes,507:disk,508:cycle,520:anomaly,521:catchBox,522:connect,523:bridge,525:quiz,526:quiz}
ready()
