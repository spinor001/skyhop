export const weapons=[
 {name:'星愿珠',rank:'普通',color:'#8cd9ff',price:0,hit:26,skill:'星闪',desc:'本次伤害上限 +8'},
 {name:'青叶铃',rank:'精良',color:'#54eeb0',price:45,hit:26,skill:'回春',desc:'为自己恢复 12 点生命'},
 {name:'霜雪晶',rank:'稀有',color:'#549eff',price:90,hit:27,skill:'凝霜',desc:'命中后延长目标冷却 1 秒'},
 {name:'紫电球',rank:'史诗',color:'#cb93ff',price:150,hit:28,skill:'电弧',desc:'命中后对另一目标造成 12 点伤害'},
 {name:'曦焰石',rank:'传说',color:'#ffbe43',price:240,hit:29,skill:'日冕',desc:'本次伤害上限 +16'}
]
export const animals=[
 {name:'疾风兔',trait:'轻盈',desc:'普攻冷却缩短 10%'},
 {name:'赤尾狐',trait:'灵巧',desc:'普攻伤害上限 +3'},
 {name:'熊猫',trait:'厚实',desc:'最大生命 +25'},
 {name:'蜜糖熊',trait:'分享',desc:'春芽为每位队友多恢复 10 点'}
]
export const maxLevel=5
export const cost=level=>20*(level+1)
export function profile(data={}){
 const valid=n=>Number.isSafeInteger(n)&&n>=0
 const levels=weapons.map((_,i)=>{
  const n=data?.levels?.[i]
  return valid(n)&&n<=maxLevel?n:i===0?0:-1
 })
 return {coins:valid(data?.coins)?data.coins:0,xp:valid(data?.xp)?data.xp:0,levels,
  animal:valid(data?.animal)&&data.animal<animals.length?data.animal:0,
  weapon:valid(data?.weapon)&&levels[data.weapon]>=0?data.weapon:0}
}
export function purchase(w,i,action){
 const level=w.levels[i]
 if(!Number.isInteger(i)||!weapons[i])return false
 if(action==='equip'&&level>=0){w.weapon=i;return true}
 const price=action==='buy'&&level===-1?weapons[i].price:
  action==='upgrade'&&level>=0&&level<maxLevel?cost(level):Infinity
 if(w.coins<price)return false
 w.coins-=price;w.levels[i]++
 if(action==='buy')w.weapon=i
 return true
}
export function loadout(w){return {animal:w.animal,weapon:w.weapon,level:w.levels[w.weapon]}}
export function equipUnit(u,gear){
 if(!gear||u.boss)return
 const {animal,weapon,level}=gear
 if(![animal,weapon,level].every(Number.isInteger)||!animals[animal]||!weapons[weapon]||level<0||level>maxLevel)return
 u.animal=animal;u.weapon=weapon;u.level=level
 u.max=u.hp=animal===2?125:100
}
export const attack=u=>weapons[u.weapon].hit+2*u.level+(u.animal===1?3:0)
export const cooldown=u=>u.animal===0?1.395:1.55
export const spells=[
 {name:'星光弹',color:'#39baff',hit:26,cd:1.55,desc:'无限次 · 单次最高 26'},
 {name:'三连弹',color:'#cd83ff',hit:13,cd:2.2,desc:'三颗散射 · 每颗最高 13'},
 {name:'烈焰弹',color:'#ff8b19',hit:42,cd:2.4,desc:'高爆发 · 单次最高 42'},
 {name:'冰晶',color:'#4cefff',hit:19,cd:2,desc:'最高 19 · 命中延长冷却 1.2 秒'},
 {name:'春芽',color:'#49ea87',hit:0,cd:2.6,desc:'全队存活成员各回复 25 生命'},
 {name:'雷云',color:'#ffe448',hit:22,cd:2.1,desc:'最高 22 · 连锁另一目标 14'}
]
// All simulation times are seconds. Even slots are blue, odd slots red.
export function createMatch(mode){
 const raid=mode==='raid'
 const units=Array.from({length:raid?3:4},(_,id)=>{
  const side=id%2,boss=raid&&side===1,max=boss?640:100
  return {id,side,boss,max,animal:side,weapon:0,level:0,casts:0,hp:max,x:(side?1:-1)*(boss?9:id<2?7.7:10.7),y:side*.45,
   ready:1+id*.45,revive:0,used:spells.map(()=>false),heal:0,damage:0,kills:0,assists:0,contributors:{}}
 })
 return {raid,units,time:0,wind:1.2,shots:[],events:[],score:[0,0],winner:null}
}
export function point(q,time){
 const t=(time-q.start)*1.55
 return {x:q.x+q.vx*t+.27*q.wind*t*t,y:q.y+q.vy*t-5*t*t}
}
export function trajectory(g,u,a,p,k){
 const d=u.side?-1:1,r=a*Math.PI/180,v=p*.197
 return {id:u.id,start:g.time,x:u.x+d*.85,y:u.y+1.18,vx:d*v*Math.cos(r),vy:v*Math.sin(r),wind:g.wind,k}
}
export function collision(g,q,pos){
 const {x,y}=pos
 return Math.abs(x)>18||y< -4||(Math.abs(x)>5.5&&y<=(x>0?.45:0))||
 g.units.some(v=>v.hp&&v.side!==q.id%2&&Math.hypot(x-v.x,y-v.y-(v.boss?1.8:1.2))<(v.boss?1.5:.96))
}
export function launch(g,id,a,p,k){
 const u=g.units[id]
 if(g.winner!==null||!u?.hp||g.time<u.ready||![a,p,k].every(Number.isInteger)||a<15||a>75||p<15||p>100||k<0||k>=spells.length||u.used[k])return false
 if(k===4){
  const allies=g.units.filter(v=>v.hp&&v.side===u.side&&v.hp<v.max)
  if(!allies.length)return false
  for(const v of allies){
   const n=Math.min(u.animal===3?35:25,v.max-v.hp)
   v.hp+=n;u.heal+=n;g.events.push({time:g.time,id:v.id,n:-n,k})
  }
 }
 if(k)u.used[k]=true
 if(k===0)u.casts++
 const special=k===0&&u.casts%3===0
 if(special&&u.weapon===1){
  const n=Math.min(12,u.max-u.hp)
  if(n){u.hp+=n;u.heal+=n;g.events.push({time:g.time,id,n:-n,k:4})}
 }
 if(k!==4)for(const delta of k===1?[-4,0,4]:[0]){
  const shot=trajectory(g,u,a,p+delta,k)
  shot.special=special
  g.shots.push(shot)
 }
 u.ready=g.time+(k?spells[k].cd:cooldown(u))
 return true
}
export function scoreOf(u){return u.damage+u.heal+40*u.kills+20*u.assists}
export function reward(g,u){
 const points=scoreOf(u)
 if(!points||g.winner===null)return {xp:0,coins:0}
 const factor=g.raid?1:3,bonus=g.winner===u.side?10:g.winner===-1?5:0
 return {xp:factor*(bonus+Math.ceil(points/5)),coins:factor*(bonus+Math.ceil(points/10))}
}
function impact(g,q,pos){
 const u=g.units[q.id]
 const targets=g.units.filter(v=>v.side!==u.side&&v.hp)
 const distance=v=>Math.hypot(pos.x-v.x,pos.y-v.y-(v.boss?1.8:1.2))
 targets.sort((a,b)=>distance(a)-distance(b))
 const special=q.special?u.weapon:-1
 const hit=q.k?spells[q.k].hit:attack(u)+(special===0?8:special===4?16:0)
 let chained=0
 for(const v of targets){
  const dist=distance(v)
  const n=Math.min(v.hp,chained||Math.round(hit*Math.min(1,Math.max(0,(3.1+(v.boss?.6:0)-dist)/2))))
  if(!n)continue
  if(q.k===5||special===3)chained=q.k===5?14:12
  if(special===2)v.ready=Math.max(v.ready,g.time)+1
  if(q.k===3)v.ready=Math.max(v.ready,g.time)+1.2
  v.hp-=n;u.damage+=n;v.contributors[u.id]=true
  g.events.push({time:g.time,id:v.id,n,k:q.k})
  if(!v.hp){
   u.kills++;g.score[u.side]++;v.revive=g.time+3
   for(const id in v.contributors)if(+id!==u.id)g.units[id].assists++
   v.contributors={}
  }
 }
}
function bot(g,u){
 const targets=g.units.filter(v=>v.side!==u.side&&v.hp)
 if(!targets.length)return
 const v=targets[Math.floor(Math.random()*targets.length)]
 const p=Math.sqrt(Math.abs(v.x-u.x)-.85)*16+Math.random()*13-6.5
 launch(g,u.id,38+Math.floor(Math.random()*12),Math.round(p),0)
 u.ready+=u.boss?-.3:.8+Math.random()*.8
}
export function step(g,humans,dt){
 if(g.winner!==null)return
 const before=g.time
 g.time=Math.min(60,g.time+dt)
 if(Math.floor(before/8)!==Math.floor(g.time/8))g.wind=Math.round(Math.random()*60-30)/10
 g.events=g.events.filter(e=>g.time-e.time<.7)
 for(const u of g.units){
  if(!u.hp&&g.time>=u.revive&&!u.boss){u.hp=u.max;u.ready=g.time+.15}
  if(!humans.includes(u.id)&&u.hp&&g.time>=u.ready)bot(g,u)
 }
 g.shots=g.shots.filter(q=>{
  const pos=point(q,g.time)
  if(!collision(g,q,pos))return true
  impact(g,q,pos);return false
 })
 const [blueScore,redScore]=g.score
 if(g.raid){
  if(blueScore)g.winner=0
  else if(redScore>=4||g.time>=60)g.winner=1
 }else if(Math.max(...g.score)>=6||g.time>=60)g.winner=blueScore===redScore?-1:Number(redScore>blueScore)
}
