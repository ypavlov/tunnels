const view=document.querySelector('#view'),hud=document.querySelector('#hud'),depth=document.querySelector('#depth')
const slot='tunnels.act1.v1', names=['Шахта','Старый колодец','Грибная поляна','Лазарет','Завал','Тихий грот','Ясли мотыльков','Зубы','Кристальная зала','Потерянный гонец','Кухня','Соляная жила','Подземная река','Последний свод']
const descriptions=[
 'Старик у подъёмника шепчет. «Дважды стучит она. Ты отвечай один раз». В руке у него обрывок каната.',
 'Ведро ещё качается. На мокром ободе отпечатались маленькие пальцы.',
 'Из-под шляпок сочится белое молоко. В траве шуршит дичь.',
 'Кто-то аккуратно разложил инструменты. На койке ещё тепло.',
 'Под грудой камней видны доски от вагонетки.',
 'Здесь не слышно стука. Можно перевести дух.',
 'Сквозь шёлк коконов проступают очертания человеческих лиц.',
 'Пол под ногами вздрагивает. Между зубами блестит рукоять.',
 'Из глубины кристаллов доносится твой собственный голос.',
 '«Дай воды. Я отдам всё, что осталось от моей смены».',
 'В котле кипит похлёбка. На дне поблёскивает обручальное кольцо.',
 'Слои соли хрустят под ногами. В белой пыли свежие следы.',
 'На том берегу девочка в знакомом платье. Вода чёрная и быстрая.',
 'Два удара из глубины. «Папа, ты слышишь меня?»'
]
const items={
 water:['Фляга', 'Жажда +42'],can:['Консервы','Сытость +42'],rag:['Ткань','Остановить кровь'],band:['Бинт','Жизнь +18, снять травму'],wood:['Щепа','Топливо'],knife:['Нож','Удар 9 за 1 ОД'],pipe:['Труба','Удар 17 за 2 ОД'],rope:['Верёвка','Для плота и копья'],board:['Доска','Для плота или костра'],tar:['Смола','Для факела'],rock:['Камень','В бою оглушает'],tea:['Настой','Рассудок +25'],torch:['Факел','Защита разума на 8 ходов'],splint:['Шина','Лечит конечность'],meal:['Жаркое','Сытость +34'],med:['Аптечка','Жизнь +35, снять травму'],meat:['Сырое мясо','Сытость +20, риск болезни 40%'],fungus:['Сырой гриб','Сытость +15, риск болезни 40%'],rot:['Гниль','Несъедобно'],spear:['Копьё','Удар 26 за 2 ОД'],raft:['Плот','Безопасная переправа']
}
const recipes=[
 ['band','rag','water'],['torch','wood','rag','tar'],['spear','knife','wood','rope'],['splint','board','rag'],
 ['raft','board','board','board','rope'],['meal','meat','wood'],['meal','fungus','wood'],['tea','fungus','water']
]
const beasts=[
 ['Жижа',['Отросток','Пасть','Ядро'],[8,10,24]],
 ['Червь-колокол',['Усики','Колокол','Сердце'],[10,12,32]],
 ['Отражение',['Рука','Голова','Торс'],[12,15,36]],
 ['Улыбка',['Глаза','Челюсть','Бездна'],[15,20,62]]
]
const zones=['Голова','Торс','Левая рука','Правая рука','Левая нога','Правая нога']
const stats=['Жизнь','Разум','Сытость','Жажда','Отдых']
let s,mode='title',msg='',buttons=[],chosen=[],locked=false,saved,audio,volume,storage=true
try{saved=JSON.parse(localStorage.getItem(slot))}catch{storage=false}
function persist(){
 try{
   if(s.end){saved=null;localStorage.removeItem(slot)}
   else{localStorage.setItem(slot,JSON.stringify(s));saved=s}
 }catch{storage=false}
}
function tone(freq=150,duration=.2,level=.09,delay=0){
 if(!audio)return
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 o.type='triangle';o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.43,t+duration)
 g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g).connect(volume);o.start(t);o.stop(t+duration)
}
const sound=document.querySelector('#sound')
sound.onclick=()=>{
 if(!audio){
   audio=new AudioContext();volume=audio.createGain();volume.connect(audio.destination)
   for(const f of [48,48.14,72.07]){
     let o=audio.createOscillator(),g=audio.createGain()
     o.frequency.value=f;g.gain.value=.038;o.connect(g).connect(volume);o.start()
   }
   setInterval(()=>tone(760+Math.random()*260,.68,.026),5100)
 }else volume.gain.value=1-volume.gain.value
 sound.textContent=volume.gain.value?'Звук вкл.':'Звук выкл.'
}
const roll=()=> (s.rng=Math.imul(s.rng,1664525)+1013904223>>>0)/4294967296
const pick=a=>a[Math.floor(roll()*a.length)]
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(roll()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function generate(){
 const safe=shuffle([3,5,9]),other=shuffle([1,2,4,6,7,8,10,11])
 const sizes=shuffle([2,2,2,2,3])
 let layers=[[0]]
 sizes.forEach((size,i)=>{
   const ids=i%2?[]:[safe.pop()]
   while(ids.length<size)ids.push(other.pop())
   layers.push(shuffle(ids))
 })
 layers.push([12],[13])
 const nodes=names.map((_,id)=>({id,links:[],floor:[],left:id>11?0:pick([2,3,4]),seen:id===0,foe:({7:0,8:2,11:1})[id]??-1}))
 function link(a,b){
   if(!nodes[a].links.includes(b)){nodes[a].links.push(b);nodes[b].links.push(a)}
 }
 layers.forEach((row,i)=>{
   const prev=layers[i-1]
   row.forEach((id,j)=>{
     Object.assign(nodes[id],{layer:i,y:(j+1)/(row.length+1)})
     if(i)link(id,pick(prev))
   })
   if(i)prev.forEach(id=>link(id,pick(row)))
 })
 const seen=new Set([0])
 for(const id of seen)nodes[id].links.forEach(n=>seen.add(n))
 if(seen.size!==nodes.length)return generate()
 return nodes
}
function start(){
 const seed=crypto.getRandomValues(new Uint32Array(1))[0]
 s={seed,rng:seed,turn:0,id:0,v:[95,85,84,86,90],w:Array(6).fill(0),bag:[],kills:0,lit:0,noise:0}
 s.name=pick(['Мирон','Яков','Илья','Матвей','Савва','Лев'])
 s.nodes=generate();chosen=[];mode='intro';msg='';render()
}
const room=()=>s.nodes[s.id],has=k=>s.bag.some(o=>o.k===k)
const legs=()=>s.w[4]+s.w[5],cost=()=>Math.ceil(5*(legs()>=4?2:legs()?1.5:1))+(s.v[3]<20?2:0)
function take(k){s.bag.splice(s.bag.findIndex(o=>o.k===k),1)}
function add(k){
 const o={k}
 if(['meat','fungus'].includes(k))o.until=s.turn+6
 const full=s.bag.length>=8
 ;(full?room().floor:s.bag).push(o)
 msg+=' '+items[k][0]+(full?' на полу.':'.')
}
function change(i,n){s.v[i]=Math.max(0,Math.min(100,s.v[i]+n))}
function check(){
 if(!s.v[0]||!s.v[1])s.end=s.v[0]?'Разум угас':'Сердце остановилось'
 return s.end
}
function injure(i){
 s.w[i]=Math.min(2,s.w[i]+1);s.bleed=true;msg+=' Рана — '+zones[i]+'. Кровотечение!'
}
function tick(rest=0){
 s.turn++;change(4,-rest);change(2,-2);change(3,-3)
 if(s.v[2]<20)change(0,-1)
 if(s.v[3]<20){change(0,-2);change(1,-2)}
 if(s.bleed)change(0,-3)
 for(const a of [s.bag,...s.nodes.map(n=>n.floor)])for(const o of a)if(o.until<=s.turn){
   o.k='rot';delete o.until;if(a===s.bag)msg+=' Еда испортилась.'
 }
 s.noise=Math.max(0,s.noise-3)
 if(!check()&&s.v[4]<10&&!s.fight&&!s.sleeping){msg+=' Ты провалился в сон.';sleep(false,true)}
}
function fight(id){
 s.fight={id,hp:[...beasts[id][2]],ap:3,turn:0}
 mode='room';s.noise=65
}
function sleep(warm,forced=false){
 if(warm)take(has('wood')?'wood':'board')
 if(!forced){s.sleeping=true;tick();s.sleeping=false}
 if(check())return
 change(4,warm?46:19);change(1,warm?6:s.id===5?0:-7)
 if(warm)change(0,5)
 if(!check()&&roll()<(warm?.1:.32)+s.noise/1000){
   msg+=' Засада!';fight(pick([0,1]))
 }else msg+=' Ты проснулся.'
}
function move(to){
 if(!room().links.includes(to)||to===13)return
 const price=cost()
 s.prev=s.id;s.id=to;room().seen=true
 change(1,s.lit>s.turn?0:-1)
 if(roll()<.24){
   if(roll()<.5){msg='В расщелине блестит находка.';add(pick(['rock','rag','wood']))}
   else{msg='Из стены зовёт дочь. Разум −4.';change(1,-4);tone(105,.6)}
 }
 tick(price)
 if(!check()&&!s.fight&&room().foe>=0)fight(room().foe)
 if(to===12){tone(135,.32,.23,.6);tone(135,.32,.23,1.05)}
}
function cross(safe){
 if(safe)take('raft')
 else{
   change(0,-18)
   if(s.bag.length&&roll()<.5)msg='Река забрала предмет — '+items[s.bag.splice(Math.floor(roll()*s.bag.length),1)[0].k][0]+'.'
 }
 s.id=13;room().seen=true;tick(0)
}
function search(){
 room().left--;s.noise=Math.min(100,s.noise+12);tick(3)
 if(check())return
 let r=roll()
 if(r<.1)msg+=' Пусто.'
 else if(r<.17){change(1,-6);msg+=' Шёпот. Разум −6.'}
 else if(r<.23){change(0,-6);injure(pick([4,5]))}
 else add(pick(['water','wood','can','rag','band','board','rock','rope','tar',...([[ 'rope'],['water','water'],['fungus','meat'],['med','band'],['board','board'],['tea'],['rag','torch'],['knife'],['rock'],['can'],['meat'],['wood']][s.id])]))
}
const actions=[
 ['Взять верёвку',()=>add('rope')],
 ['Набрать воду',()=>{add('water');add('water')}],
 ['Собрать грибы',()=>{add('fungus');add('fungus')}],
 ['Лечиться',()=>{s.w.fill(0);s.bleed=false;change(0,35);msg='Раны обработаны.'}],
 ['Разобрать завал',()=>{for(let i=0;i<3;i++)add('board')}],
 ['Посидеть в тишине',()=>{change(1,18);change(4,20);msg='Тишина лечит.'}],
 ['Снять шёлк',()=>{add('band');add('rag')}],
 ['Достать нож · −6 жизни',()=>{change(0,-6);add('knife')}],
 ['Вслушаться · −5 разума',()=>{change(1,-5);add('torch')}],
 ['Обменять воду на аптечку',()=>{take('water');add('med')}],
 ['Поесть · −12 разума',()=>{change(1,-12);change(2,55);msg='Голод отступает.'}],
 ['Вскрыть ящик',()=>{add('pipe');add('wood')}]
]
function intent(){
 const e=s.fight
 const special=e.turn%2===1&&e.hp[1]>0
 const mind=special&&[1,2].includes(e.id)
 const dmg=special?[15,19,16,32][e.id]:Math.ceil([8,10,13,16][e.id]*(e.hp[0]?1:.5))
 const zone=(e.turn*5+e.id+3)%6
 return {dmg,mind,zone,label:(special?['Укус','Звон','Шёпот','Укус'][e.id]:'Удар')+' · '+(mind?'разум':zones[zone])+' −'+dmg}
}
function spend(ap){
 const e=s.fight;e.ap-=ap
 if(!e.hp[2]){
   s.kills++;s.fight=null;mode='room'
   if(e.id===3){s.end='За рекой';s.win=true;msg='Оскал раскололся. Из глубины тянется маленькая рука. На этот раз она тёплая.'}
   else{msg+=' Враг повержен.';room().corpse=true;if(room().foe===e.id)room().foe=-1;tick()
     if(!s.fight&&!check()&&room().foe>=0)fight(room().foe)}
   return
 }
 if(e.ap>0)return
 const {dmg,mind,zone}=intent(),loss=e.stun?0:e.guard?Math.ceil(dmg*.4):dmg
 change(mind?1:0,-loss)
 msg+=loss?' Получено −'+loss+(mind?' разума.':' жизни.'):' Враг оглушён.'
 if(loss&&!mind&&!e.guard&&roll()<.28)injure(zone)
 e.turn++;e.ap=3;e.guard=e.stun=false;tick();tone(94,.31,.17,.18)
}
function weapon(){
 const heavy=s.w[3]<2
 const [name,power,ap]=heavy&&has('spear')?['Копьё',26,2]:heavy&&has('pipe')?['Труба',17,2]:has('knife')?['Нож',9,1]:['Кулак',5,1]
 return [name,Math.ceil(power*(s.w[3]?.5:1)*(s.v[2]<20?.7:1)),ap]
}
function attack(i){
 const e=s.fight,[,dmg,ap]=weapon()
 e.hp[i]=Math.max(0,e.hp[i]-dmg);msg='Урон '+dmg+'.'
 if(!e.hp[i])msg+=[' Удар ослаблен.',' Особая атака отключена.',''][i]
 tone(210,.18,.28);const el=document.querySelector('canvas');el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')
 spend(ap)
}
function use(i){
 const k=s.bag[i].k
 s.bag.splice(i,1)
 if(k==='rock')s.fight.stun=true
 if(k==='torch')s.lit=s.turn+8
 if(k==='water')change(3,42)
 if(k==='tea')change(1,25)
 if(k==='can')change(2,42)
 if(k==='meal')change(2,34)
 if(['fungus','meat'].includes(k)){
   change(2,k==='fungus'?15:20)
   if(roll()<.4){change(0,-12);msg='Отравление. Жизнь −12.'}
 }
 if(['band','med','rag'].includes(k))s.bleed=false
 if(['band','med','splint'].includes(k)){
   change(0,k==='med'?35:k==='band'?18:0)
   const j=s.w.findIndex((v,n)=>v&&(k!=='splint'||n>1))
   if(j>=0)s.w[j]=0
 }
 mode='room'
 if(!check()&&s.fight)spend(1)
}

function button(label,fn,disabled=false,cls='',attrs=''){
 const n=buttons.push(fn)
 return '<button data-n="'+(n-1)+'" '+(disabled?'disabled':'')+' class="'+cls+'" '+attrs+'>'+label+'</button>'
}
const openMode=m=>{mode=m;render()}
function act(fn,delay=0){
 return ()=>{
   const run=()=>{mode='room';msg='';fn();check();s.last=msg;persist();render()}
   if(!delay)return run()
   locked=true
   if(delay===1000){
     cave.walk();tone(115,.24,.14);tone(103,.27,.16,.38)
     view.innerHTML='<div class="scene"><em>Переход по тоннелю…</em></div>'
   }else{
     view.innerHTML='<div class="scene"><em id="wheel">Поиск…</em></div>'
     let i=0
     const spin=setInterval(()=>{
       const el=document.querySelector('#wheel')
       if(!el)return clearInterval(spin)
       el.textContent='Поиск   /   '+items[Object.keys(items)[i++%16]][0];tone(470,.08,.04)
     },90)
   }
   setTimeout(()=>{locked=false;run()},delay)
 }
}
function panel(title,body,close=true){
 return '<div class="panel">'+(close?button('Закрыть · Esc',()=>openMode('room'),false,'close'):'')+'<h2>'+title+'</h2>'+body+'</div>'
}
const note=()=>'<p class="notice">'+msg+'</p>'
function mapView(){
 let lines='',nodes=''
 const x=n=>5+n.layer*12.8,y=n=>n.y*100
 for(const n of s.nodes){
   for(const id of n.links){
     if(id<n.id)continue
     const b=s.nodes[id]
     lines+='<line x1="'+x(n)+'%" y1="'+y(n)+'%" x2="'+x(b)+'%" y2="'+y(b)+'%" stroke="'+(n.seen||b.seen?'#ae9d83':'#3c3b37')+'" stroke-dasharray="5 4"/>'
   }
   const near=room().links.includes(n.id)&&n.id!==13
   nodes+=button((n.seen||near?names[n.id]:'?')+(n.floor.length?' ◆':''),act(()=>move(n.id),1000),!near,n.id===s.id?'here':'','style="left:'+x(n)+'%;top:'+y(n)+'%"')
 }
 return panel('Карта шахт','<p>Выбери соседнюю комнату · −'+cost()+' отдыха. ◆ Вещи на полу. Переправа доступна у реки.</p><div class="map"><svg>'+lines+'</svg>'+nodes+'</div>')
}
function inventory(){
 let html='<p>Использование в бою стоит 1 ОД. Оружие экипируется автоматически.</p><div class="grid">'
 s.bag.forEach(({k,until},i)=>{
   const usable=['water','tea','can','meal','fungus','meat','rag','med','band','splint','torch'].includes(k)||k==='rock'&&s.fight
   html+='<div>'+button(items[k][0]+'<small>'+items[k][1]+(until?' · осталось ходов '+(until-s.turn):'')+'</small>',act(()=>use(i)),!usable)
   if(!s.fight)html+=button('Оставить',act(()=>{room().floor.push(s.bag.splice(i,1)[0]);mode='bag'}))
   html+='</div>'
 })
 html+='</div>'
 if(!s.fight&&room().floor.length){
   html+='<em>На полу</em><nav>'
   room().floor.forEach(({k},i)=>html+=button('Взять · '+items[k][0],act(()=>{s.bag.push(room().floor.splice(i,1)[0]);mode='bag'}),s.bag.length>=8))
   html+='</nav>'
 }
 return panel('Сумка · '+s.bag.length+' / 8',html+note())
}
function camp(){
 let html='<p>Сон у огня требует щепу или доску. Шум повышает вероятность засады.</p><nav>'
 html+=button('Костёр · +46 отдыха',act(()=>sleep(true)),!has('wood')&&!has('board'))
 html+=button('Сон в холоде · +19 отдыха',act(()=>sleep(false)))+'</nav><br><em>Ремесло</em><div class="grid">'
 recipes.forEach(([result,...needs])=>{
   const enough=needs.every(k=>s.bag.filter(o=>o.k===k).length>=needs.filter(n=>n===k).length)
   html+=button(items[result][0]+'<small>'+needs.map(k=>items[k][0]).join(' + ')+'</small>',act(()=>{
     needs.forEach(take);add(result);tick();if(!s.fight)mode='camp'
   }),!enough)
 })
 return panel('Лагерь',html+'</div>'+note())
}
function combat(){
 const e=s.fight,[name,parts]=beasts[e.id],[w,dmg,ap]=weapon()
 let html='<em>'+name+'　 /　 '+e.ap+' ОД　 /　 '+w+' · '+dmg+' урона за '+ap+' ОД</em>'
 html+='<p>Далее — '+(e.stun?'оглушение':intent().label)+(e.guard?' · защита активна':'')+'</p>'+note()+'<nav>'
 parts.forEach((p,i)=>html+=button((s.w[0]?'?':p)+' · '+e.hp[i]+'<small>'+['Ослабить удар','Снять спецатаку','Убить'][i]+'</small>',act(()=>attack(i)),!e.hp[i]||ap>e.ap))
 html+=button('Защита · 1',act(()=>{e.guard=true;spend(1)}),e.guard)
 html+=button('Конец хода',act(()=>spend(e.ap)))
 html+=button('Бежать · 2',act(()=>{
   if(roll()<.65){s.fight=null;[s.id,s.prev]=[s.prev,s.id];tick(cost());msg+=' Ты отступил.'}
   else{msg='Путь перекрыт.';spend(2)}
 }),legs()>0||s.prev==null||s.id===13||e.ap<2)
 return html+'</nav>'
}
function explore(){
 const n=room(),id=s.id
 const description=n.used?['Канат обрезан. Старик больше не дышит.','Ведро сорвалось в воду.','Под ногами остался только мицелий.','На белых простынях темнеют пятна крови.','За досками открылась глухая стена.','Где-то далеко упала капля.','В пустых коконах гуляет ветер.','Челюсти сомкнулись.','Кристаллы замолчали.','Гонец уснул, прижимая к себе флягу.','На дне котла осталось кольцо.','Крышка ящика расколота.'][id]:descriptions[id]
 let html='<h2>'+names[id]+'</h2><p>'+description+'</p>'+note()+'<nav>'
 if(id===13){
   for(let i=1;i<=3;i++)html+=button(['Ответить один раз','Ответить дважды','Позвать дочь'][i-1],act(()=>{
     fight(3);if(i===1){s.fight.hp[1]=0;msg='Челюсть заклинило. Укус невозможен.'}
     else{change(1,-12);msg='Голос смеётся. Разум −12.'}
   }))
 }else if(id===12){
   html+=button('Плыть · −18 жизни<small>50% потерять предмет</small>',act(()=>cross(false),1000))
   html+=button('На плоту<small>В лагере · 3 доски и верёвка</small>',act(()=>cross(true),1000),!has('raft'))
 }else{
   if(!n.used)html+=button(actions[id][0],act(()=>{n.used=true;actions[id][1]();tick(2)}),id===9&&!has('water'))
   html+=button('Обыскать · −3 отдыха<small>Осталось попыток · '+n.left+'</small>',act(search,810),!n.left)
   if([2,11].includes(id)&&!n.hunt)html+=button('Охотиться',()=>openMode('hunt'))
   if(n.corpse)html+=button('Разделать · −14 разума',act(()=>{n.corpse=false;change(1,-14);tick(3);add('meat');add('rag')}))
 }
 if(n.floor.length)html+=button('На полу · '+n.floor.length,()=>openMode('bag'))
 if(id!==13)html+=button('Выбрать путь →<small>−'+cost()+' отдыха</small>',()=>openMode('map'))
 return html+'</nav>'
}
function status(){
 let body='<svg viewBox="0 0 54 85" width="42" height="60" aria-label="Травмы">'
 ;['M27 10v3','M27 28v15','M13 27L7 48','M41 27L47 48','M21 51L16 75','M33 51L38 75'].forEach((d,i)=>{
   body+='<path d="'+d+'" stroke="'+['#aeaca2','#dda857','#de2424'][s.w[i]]+'" stroke-linecap="round" stroke-width="'+[14,18,7,7,9,9][i]+'"><title>'+zones[i]+' — '+['норма','рана','перелом'][s.w[i]]+'</title></path>'
 })
 body+='</svg>'
 return stats.map((name,i)=>'<div class="stat '+(s.v[i]<25?'bad':'')+'">'+name+' '+s.v[i]+'<meter max="100" value="'+s.v[i]+'"></meter></div>').join('')+body+
 button('I · Сумка '+s.bag.length+'/8',()=>openMode('bag'))+
 button('C · Лагерь',()=>openMode('camp'),!!s.fight)+
 button('M · Карта',()=>openMode('map'),!!s.fight||s.id===13)
}
function render(){
 buttons=[];hud.innerHTML=''
 depth.textContent=storage?'T U N N E L S   /   I':'Сохранение недоступно'
 const title=mode==='title'||mode==='intro'||mode==='load'
 cave.show(title?-1:s.id,title?893:s.seed,title?null:s.fight,mode==='camp',!title&&s.bleed,!title&&s.w[0])
 if(mode==='title'){
   view.innerHTML='<div class="title"><em>Акт I　 /　 Первая смена</em><h1>TUNNELS</h1><nav>'+
   (saved?button('Продолжить',()=>{s=saved;mode='room';msg=s.last||'';render()}):'')+
   button('Новый спуск　→',start)+'</nav></div>';return
 }
 if(mode==='intro'){
   view.innerHTML='<div class="scene"><em>'+s.name+'　 /　 Последнее письмо</em><h2>«Папа, здесь тоже идёт дождь»</h2><p>Письмо нашли у колодца через три дня после исчезновения дочери. Ты сжимаешь её кольцо. Люди в белых масках уже тянут цепь подъёмника.</p><nav>'+button('Собрать вещи',()=>openMode('load'))+button('Назад',()=>openMode('title'))+'</nav></div>';return
 }
 if(mode==='load'){
   let html='<p>Выбери четыре предмета. Для первого спуска пригодятся вода, нож, бинт и еда.</p><div class="grid">'
   Object.keys(items).slice(0,16).forEach(k=>{
     const selected=chosen.includes(k)
     html+=button(items[k][0]+'<small>'+items[k][1]+'</small>',()=>{
       if(selected)chosen.splice(chosen.indexOf(k),1);else chosen.push(k);render()
     },!selected&&chosen.length>=4,selected?'chosen':'')
   })
   html+='</div><nav>'+button('Спуститься · '+chosen.length+'/4',act(()=>{chosen.forEach(add);msg='Цепь лопнула. Клетка ударилась о дно.'},1000),chosen.length!==4)+button('Назад',()=>openMode('title'))+'</nav>'
   if(saved)html+='<p class="bad">Спуск заменит текущий забег.</p>'
   view.innerHTML=panel('Снаряжение',html,false);return
 }
 if(s.end){
   view.innerHTML='<div class="scene"><em>'+(s.win?'Акт пройден':'Ты погиб')+'</em><h2>'+s.end+'</h2><p>'+msg+'</p><p>'+s.name+' · Ходов '+s.turn+' · Комнат '+s.nodes.filter(n=>n.seen).length+' · Побед '+s.kills+' · Мир '+s.seed+'</p>'+button('Новый спуск',start)+'</div>';return
 }
 const wounds=zones.filter((_,i)=>s.w[i]).join(', ')
 depth.innerHTML=(storage?s.name+' / День '+(1+Math.floor(s.turn/3))+' / Ход '+s.turn+' / Шум '+s.noise:'Сохранение недоступно')+
 (s.lit>s.turn?' / Факел '+(s.lit-s.turn):'')+'<span class="bad">'+(wounds?' / '+wounds:'')+(s.bleed?' / Кровотечение':'')+'</span>'
 if(mode==='map')view.innerHTML=mapView()
 else if(mode==='bag')view.innerHTML=inventory()
 else if(mode==='camp')view.innerHTML=camp()
 else if(mode==='hunt'){
   const hunt=fast=>act(()=>{
     room().hunt=true;tick(fast?10:4);if(fast)s.noise=80
     if(roll()<(fast?.9:.55))add('meat');else msg+=' Добыча ушла.'
   })
   view.innerHTML=panel('Следы в пыли','<nav>'+button('Погоня · 90% · −10 отдыха',hunt(true))+button('Засада · 55% · −4 отдыха',hunt(false))+'</nav>')
 }else if(mode==='pause')view.innerHTML=panel('Пауза','<p>Мир '+s.seed+' · Цель — пересечь реку и найти дочь.</p><p>1–9 — выбор · M — карта · I — сумка · C — лагерь · Esc — закрыть</p>'+button('В главное меню',()=>openMode('title')))
 else view.innerHTML='<div class="scene">'+(s.fight?combat():explore())+'</div>'
 hud.innerHTML=status()
}
document.addEventListener('click',event=>{
 const el=event.target.closest('[data-n]')
 if(!locked&&el&&!el.disabled){tone(330,.075,.035);buttons[+el.dataset.n]()}
})
document.addEventListener('keydown',event=>{
 if(locked||event.repeat||event.ctrlKey||event.altKey||event.metaKey)return
 const code=event.code
 if(/^Digit[1-9]$/.test(code)){
   const els=view.querySelectorAll('button:not(.close)')
   els[Number(code.slice(-1))-1]?.click();return
 }
 if(!s||s.end||['title','intro','load'].includes(mode))return
 if(code==='Escape')openMode(mode==='room'?'pause':'room')
 const dest={KeyM:'map',KeyC:'camp',KeyI:'bag'}[code]
 if(dest&&(dest==='bag'||!s.fight)&&!(dest==='map'&&s.id===13))openMode(mode===dest?'room':dest)
})
render()
