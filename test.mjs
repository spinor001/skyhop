import assert from 'node:assert/strict'
import {createMatch,step,launch,scoreOf,reward} from './web/rules.js'
function fresh(mode='pvp'){
 const g=createMatch(mode)
 for(const u of g.units)u.ready=0
 return g
}
function advance(g,n){for(let i=0;i<60*n;i++)step(g,[0,1,2,3],1/60)}
for(const k of [0,1,2,3,5]){
 const g=fresh()
 assert(launch(g,0,42,61,k))
 assert(!launch(g,0,42,61,0))
 assert.equal(g.shots.length,k===1?3:1)
 assert(launch(g,1,42,61,0))
 advance(g,1.4)
 assert(g.units[0].damage>0&&g.units[1].damage>0)
 if(k===3)assert(g.units[1].ready>2.1)
 if(k===5)assert.equal(g.units[3].hp,86)
 advance(g,2)
 if(k)assert(!launch(g,0,42,61,k))
}
const g=fresh()
assert(!launch(g,0,42,61,4))
g.units[0].hp=98;g.units[2].hp=60
assert(launch(g,0,42,61,4));assert.equal(g.units[0].heal,27)
g.units[1].hp=5;g.units[1].contributors[0]=true
assert(launch(g,2,42,68,0))
advance(g,1.6)
assert.equal(g.units[1].hp,0);assert.equal(g.units[0].assists,1)
assert.equal(g.units[2].kills,1);assert.equal(scoreOf(g.units[0]),47)
advance(g,3);assert.equal(g.units[1].hp,100)
advance(g,60);assert.equal(g.winner,0)
const raid=fresh('raid')
raid.units[1].hp=5
assert(launch(raid,0,42,61,2));advance(raid,2);assert.equal(raid.winner,0)
const u=g.units[0],base=reward(raid,u)
assert.deepEqual(reward(g,u),{xp:base.xp*3,coins:base.coins*3})
assert.deepEqual(reward(g,g.units[3]),{xp:0,coins:0})
u.damage+=20;assert(reward(raid,u).coins>base.coins&&reward(raid,u).xp>base.xp)
console.log('spells, simultaneous fire, cooldown, assists, revival, modes and rewards OK')
const api=async data=>await (await fetch('http://127.0.0.1:8188/match',{method:'POST',body:JSON.stringify(data)})).json()
for(const mode of ['raid','pvp']){
 const host=await api({action:'create',mode}),code=host.code,players=[host]
 for(let i=1;i<(mode==='raid'?2:4);i++)players.push(await api({action:'join',code}))
 assert.deepEqual(players.map(p=>p.id),mode==='raid'?[0,2]:[0,1,2,3])
 assert((await api({action:'join',code})).error)
 assert.equal((await api({...players[1],action:'start'})).game,null)
 await api({...host,action:'start'})
 for(const p of players)assert((await api({...p,action:'fire',a:42,p:61,k:3})).game.units[p.id].used[3])
 for(const p of players)await api({...p,action:'leave'})
}
console.log('Rooms OK')

import {profile,loadout,equipUnit,purchase,attack,cooldown} from './web/rules.js'
const wallet=profile({xp:127,coins:0})
assert(!purchase(wallet,1,'buy'))
const prize=reward(g,u)
wallet.coins+=prize.coins
assert(purchase(wallet,1,'buy'))
assert.equal(wallet.coins,prize.coins-45)
assert(!purchase(wallet,1,'buy'))
wallet.coins+=300
for(let i=1;i<=5;i++)assert(purchase(wallet,1,'upgrade'))
assert(!purchase(wallet,1,'upgrade'))
assert.equal(wallet.coins,prize.coins-45)
assert.deepEqual(loadout(profile(JSON.parse(JSON.stringify(wallet)))),{animal:0,weapon:1,level:5})
for(let weapon=0;weapon<5;weapon++){
 const match=fresh(),player=match.units[0]
 equipUnit(player,{weapon,animal:0,level:1})
 assert.equal(cooldown(player),1.395)
 player.hp=75
 match.units[1].max=match.units[1].hp=125
 for(let n=0;n<3;n++){
  const hp=match.units[1].hp
  assert(launch(match,0,42,61,0))
  assert.equal(match.shots[0].special,n===2)
  advance(match,1.42)
  const bonus=n===2?[8,0,0,0,16][weapon]:0
  assert.equal(hp-match.units[1].hp,Math.min(hp,attack(player)+bonus))
  if(n===2&&weapon===4)assert.equal(match.units[1].hp,16)
 }
 if(weapon===1)assert.equal(player.hp,87)
 if(weapon===2)assert(match.units[1].ready>match.time)
 if(weapon===3)assert.equal(match.units[3].hp,88)
}
const match=fresh(),bear=match.units[0]
equipUnit(bear,{animal:3,weapon:0,level:0})
bear.hp=50;launch(match,0,42,61,4);assert.equal(bear.hp,85)
equipUnit(bear,{animal:1,weapon:0,level:5});assert.equal(attack(bear),39)
equipUnit(bear,{animal:1,weapon:4,level:999});assert.equal(attack(bear),39)
console.log('Earnings, purchase, upgrade cap, third casts, animal traits OK')
