import * as T from './three.module.min.js'
const $=id=>document.getElementById(id), pi=Math.PI
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
document.body.append(renderer.domElement)
const scene=new T.Scene(), camera=new T.OrthographicCamera()
scene.fog=new T.Fog(0xbbeeff,47,87)
function lights(s){
 s.add(new T.HemisphereLight(0xfffaff,0xe0c8ff,1.95))
 const sun=new T.DirectionalLight(0xffefd2,2.06)
 sun.position.set(-6,10,5);s.add(sun)
}
lights(scene)
function place(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
const group=(p,x=0,y=0,z=0)=>place(p,new T.Group(),x,y,z)
const mats=new Map()
function mesh(p,geo,c,x,y,z){
 if(!mats.has(c))mats.set(c,typeof c==='string'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.74}))
 return place(p,new T.Mesh(geo,mats.get(c)),x,y,z)
}
const sphere=new T.SphereGeometry(1,24,16),rock=new T.DodecahedronGeometry(1),cube=new T.BoxGeometry()
function ball(p,c,x,y,z,w,h=w,d=w,g=sphere){let m=mesh(p,g,c,x,y,z);m.scale.set(w,h,d);return m}
const box=(...a)=>ball(...a,cube)
const cyl=(p,c,x,y,z,r,b,h,n=12)=>mesh(p,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
let seed=194
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const white=0xfff9ed,ink=0x291e35,blue=0x1574ed,orange=0xf9691d
function hero(kind){
 const fox=kind===1,bear=kind>=2,panda=kind===2
 const a=new T.Group(),fur=fox?orange:kind===3?0xc67a42:white,cloth=[blue,0xd72941,0x18a687,0xed8124][kind]
 if(fox){
  ball(a,orange,-.75,.8,-.38,.45,.86,.37).rotation.z=.78
  ball(a,white,-1.23,1.3,-.38,.31,.35,.29)
 }else ball(a,white,-.58,.5,-.33,.32)
 ball(a,cloth,0,.74,0,.62,.65,.53)
 ball(a,white,0,.66,.3,.42,.5,.27)
 ball(a,cloth,-.73,1.08,-.34,.7,.15,.13).rotation.z=.25
 ball(a,cloth,0,1.17,0,.76,.23,.68)
 ball(a,fur,0,1.94,0,1.03,.94,.91)
 for(let s of [-1,1]){
  const ear=group(a,.53*s,2.56,0);ear.rotation.z=-s*(fox?.37:.23)
  if(bear){
   ball(ear,panda?ink:fur,.16*s,.12,0,.42,.43,.31)
   ball(ear,panda?0x625465:0xffc776,.16*s,.12,.19,.25,.25,.16)
   if(panda)ball(a,0x423849,s*.42,1.97,.752,.245,.31,.126).rotation.z=-s*.46
  }else if(fox){
   cyl(ear,orange,0,.32,0,.06,.43,1.12)
   cyl(ear,0x68263b,0,.38,.17,.01,.26,.7)
   ball(a,white,.51*s,1.68,.42,.52,.39,.43)
  }else{
   ball(ear,white,0,.46,0,.286,.86,.27)
   ball(ear,0xff92a1,0,.51,.155,.165,.64,.13)
  }
  ball(a,panda?ink:fur,.4*s,.22,.14,.35,.24,.42)
  ball(a,panda?ink:fur,.59*s,.85,.3,.25,.36,.27).rotation.z=s*.55
  ball(a,ink,s*.39,1.99,.84,.105,.164,.082)
  ball(a,'#fff',s*.39-.026,2.047,.913,.036)
  ball(a,0xff8387,s*.63,1.79,.712,.15,.075,.059)
  ball(a,white,s*.108,1.73,.873,.17,.138,.1)
 }
 ball(a,fox||bear?ink:0xfa7785,0,1.8,.98,.1,.064,.053)
 if(fox){
  ball(a,ink,0,2.56,0,.95,.13,.8)
  for(let s of [-1,1]){
   ball(a,0x643326,.36*s,2.65,.61,.39,.35,.18)
   ball(a,0xffb228,.36*s,2.65,.69,.345,.312,.17)
   ball(a,0x196388,.36*s,2.65,.77,.28,.242,.14)
   ball(a,0x7af8fb,.36*s-.06,2.72,.895,.135,.04,.025).rotation.z=.5
  }
 }else if(bear){
  ball(a,panda?0x77cc2d:0xffc13e,.26,2.83,.34,.34,.12,.14).rotation.z=.45
  ball(a,0xffc13e,0,1.1,.69,.14)
 }else{
  ball(a,blue,0,2.59,-.055,1.03,.42,.89)
  ball(a,0x2498ff,0,2.47,.63,1.04,.095,.58)
  ball(a,0xffc228,0,2.75,.801,.17,.17,.056)
 }
 return a
}
const models=animals.map((_,i)=>hero(i)),portraits=[]
const actors=models.slice(0,2).map(a=>a.clone())
renderer.setSize(256,256)
models.forEach((a,i)=>{
 let s=new T.Scene();lights(s);s.add(a)
 let cam=new T.OrthographicCamera(-1.43,1.43,1.43,-1.43,.1,10)
 cam.position.set(0,2.03,6);renderer.render(s,cam);portraits.push(renderer.domElement.toDataURL())
 if(i<2){place(scene,actors[i],0,0,0);$('avatar'+i).src=portraits[i]}
})
// Bake the static landscape into batches by material.
import {mergeGeometries} from './merge.js'
const land=group(scene),rotors=[],sky=[]
function tree(p,x,y,z,h){
 let a=group(p,x,y,z);a.scale.setScalar(h)
 cyl(a,0x975537,0,.22,0,.05,.07,.44)
 for(let i=0;i<3;i++)cyl(a,[0x078877,0x13b873,0x76d94e][i],0,.43+i*.2,0,0,.33-.05*i,.56,8)
}
function island(x,y,z,r,near){
 const a=group(land,x,y,z)
 cyl(a,0x91513e,0,-r*.55,0,r*.96,r*.53,r*.95)
 for(let j=0;j<17;j++){
  let t=j*2*pi/17
  ball(a,[0xb36942,0xd38b50,0x95523e,0xe9a159][j%4],Math.cos(t)*r*.76,-r*(.72+rnd()*.18),Math.sin(t)*r*.76,r*.266,r*(.48+rnd()*.14),r*.27,rock)
 }
 cyl(a,0xffb450,0,-.72,0,r*.99,r*.95,.7)
 cyl(a,0x5cbe38,0,-.33,0,r*1.01,r,.55)
 cyl(a,0xa5df36,0,-.09,0,r,r*1.01,.18)
 for(let i=0;i<38;i++){
  let t=i*2*pi/38
  ball(a,i%3?0x86d52d:0x9de032,r*.96*Math.sin(t),-.24,r*.96*Math.cos(t),r*.11,.2+rnd()*.45,r*.1,rock)
 }
 if(!near)return
 const sign=Math.sign(x)
 for(let i=0;i<7;i++)tree(a,sign*(1+rnd()*3),0,-1-rnd()*2.5,1+rnd()*3.7)
 for(let i=0;i<26;i++){
  let X=sign*(1.1+rnd()*3.5)
  ball(a,i%2?0x32b94b:0x74d323,X,.12,rnd()*4-2,.3+rnd()*.5,rnd()*.86,.57,rock)
 }
 for(let i=0;i<84;i++){
  let X=rnd()*10-5,Z=1+rnd()*3.5
  if(Math.hypot(X,Z)>r-.1)continue
  if(i%4)ball(a,i%2?0x79c023:0xd9ef38,X,.07,Z,.07,.2*rnd()+.06,.07,rock).rotation.z=rnd()-.5
  else{
   cyl(a,0x409328,X,.17,Z,.024,.03,.33)
   for(let k=0;k<5;k++)ball(a,i%8?0xff7353:white,X+.114*Math.cos(k*1.256),.33+.114*Math.sin(k*1.256),Z,.097)
   ball(a,0xffbb05,X,.33,Z+.077,.083)
  }
 }
 ball(a,0x699f2c,-2.5*sign,.008,0,1.18,.025,.61)
}
island(-11.5,0,0,6,true);island(11.5,.45,0,6,true)
for(let i=0;i<17;i++){
 let x=rnd()*38-19,y=rnd()*6-5,z=-23-rnd()*14,r=2+rnd()*4
 cyl(land,0x359ebb,x,y-9,z,r*.61,r*1.3,18)
 ball(land,0x66cdb3,x,y,z,r*.61,1.65,r*.61,rock)
}
function mill(x,y,z){
 cyl(land,0xffecd2,x,y+1,z,.52,.86,2.4)
 cyl(land,0xe84925,x,y+2.7,z,0,.94,1.26)
 box(land,0x784433,x,y+.39,z+.78,.51,.78,.14)
 let rotor=group(scene,x,y+1.92,z+.92);rotors.push(rotor)
 for(let i=0;i<4;i++){
  let arm=group(rotor);arm.rotation.z=pi*i/2
  box(arm,0x733628,0,1,0,.078,2,.1)
  box(arm,white,.19,1.34,0,.33,1.27,.08)
  box(arm,0xea532d,.19,1.82,.05,.33,.16,.04)
 }
 ball(rotor,0xffae32,0,0,.1,.23)
}
island(0,-2.3,-13,3.6);mill(0,-2.3,-13)
for(let i of [-1,1,2,-2])tree(land,i*1.39,-2.3,-13,-.25+Math.abs(i)*1.22)
for(let i=0;i<6;i++)box(land,i%2?0x48deff:0x80f6ff,-1.8+i*.27,-7.7,-9.65,.28,10.65,.26)
for(let i=0;i<19;i++){
 let a=group(land,rnd()*50-25,rnd()*19-7,-18-rnd()*10)
 for(let j=-2;j<=2;j++)ball(a,'#ffffff',j*1.11,0,0,1.46,1.42-Math.abs(j)*.43,.98)
}
for(let i of [-1,1]){
 let a=group(scene,i*(i<0?5.2:6.2),i<0?6:5.3,-10)
 sky.push(a);a.scale.setScalar(i<0?.76:.47)
 for(let j=0;j<12;j++){
  let t=j*pi/6
  ball(a,j%2?white:i<0?0xff5c38:0xffad19,.68*Math.cos(t),0,.68*Math.sin(t),.446,1.27,.446)
 }
 cyl(a,0xdd4729,0,-1.09,0,.66,.32,.59)
 cyl(a,0xa66237,0,-1.76,0,.34,.25,.44)
 for(let s of [-1,1])box(a,0x69342a,s*.23,-1.4,0,.042,.44,.045)
}
mergeGeometries(land)
function resize(){
 const ratio=innerWidth/innerHeight,w=ratio<1?26:Math.max(31,ratio*15),h=w/ratio
 Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2,near:.1,far:120})
 camera.position.set(0,10,40);camera.lookAt(0,3,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
}
window.onresize=resize;resize()
function pin(node,x,y){
 let v=new T.Vector3(x,y,0).project(camera)
 node.style.left=(1+v.x)*50+'%';node.style.top=(1-v.y)*50+'%'
}
const dots=Array.from({length:50},()=>ball(scene,'#ffffff',0,0,0,.086))
for(let dot of dots)ball(dot,"#398cbe",0,0,-.96,1.36,1.36,.25)
const items=[...document.querySelectorAll('[data-type]')],modal=document.querySelector('dialog')
function sound(freq,duration,end){
 if(muted||!ctx)return
 let o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
 o.connect(gain);gain.connect(ctx.destination);o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
 gain.gain.setValueAtTime(.12,t);gain.gain.exponentialRampToValueAtTime(.001,t+duration)
 o.start();o.stop(t+duration)
}
function speaker(){
 $('sound').innerHTML='<svg viewBox="0 0 24 24" fill="white"><path d="M2 9H6L12 4V20L6 15H2Z"/><path fill="none" stroke="white" stroke-width="2" d="'+(muted?'M15 9L22 16M22 9L15 16':'M15 8Q19 12 15 16M18 4Q26 12 18 20')+'"/></svg>'
}
$('sound').onclick=()=>{muted=!muted;speaker();sound(400,.18,800)}
import {createMatch,step,launch,scoreOf,reward,point,trajectory,collision,spells,animals,weapons,attack,cooldown,cost,maxLevel,profile,purchase,equipUnit,loadout} from './rules.js'
let muted=false,ctx,hold,angle=42,power=61,type=0,clock=0,mode='pvp'
speaker()
let game,me=0,humans=[0],running=false,settled=false,room=null,requesting=false,netTime=0
const gemColors=weapons.map(w=>new T.MeshBasicMaterial({color:w.color}))
const colors=spells.map(s=>new T.MeshBasicMaterial({color:s.color}))
const shots=Array.from({length:20},()=>{
 const orb=ball(scene,'#fff',0,0,0,.25)
 for(let j=1;j<=4;j++)ball(orb,'#fff',0,0,0,.7-j*.12)
 return orb
})
const bursts=Array.from({length:4},()=>Array.from({length:9},()=>ball(scene,'#fff',0,0,0,.1,.1,.1,rock)))
for(let i=0;i<2;i++)actors.push(place(scene,actors[i].clone(),0,0,0))
const tags=actors.map(()=>{
 const node=document.createElement('div')
 node.className='tag';node.innerHTML='<span></span><i></i><b></b>'
 $('hud').append(node);return node
})
const name=id=>['蓝一','红一','蓝二','红二'][id]
const title=modal.querySelector('h2')
const store=$('store'),saveKey='skyhop-wallet'
let wallet=profile(),focusGear=0,temporary=false
function refreshWallet(){
 if(temporary)return
 try{wallet=profile(JSON.parse(localStorage.getItem(saveKey)))}catch{temporary=true}
}
function save(change){
 refreshWallet()
 if(change(wallet)===false)return false
 try{localStorage.setItem(saveKey,JSON.stringify(wallet))}catch{temporary=true}
 return true
}
refreshWallet()
const glyphs=[
 'M40 16 46 32 64 33 50 44 55 61 40 51 25 61 30 44 16 33 34 32Z',
 'M18 48Q13 22 60 18Q65 55 31 56L49 30 23 53 18 60 14 58Z',
 'M40 11 59 35 40 67 21 35Z M40 22 31 35 40 53 49 35Z',
 'M42 11 20 44 36 44 29 67 62 31 45 31 55 11Z',
 'M37 11Q63 25 57 39L64 34Q70 61 41 65Q11 62 18 33L27 40Q38 33 37 11ZM40 37Q22 55 41 59Q55 55 40 37Z'
]
function emblem(i){
 const tone=weapons[i].color
 return `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" fill="#142d50" stroke="${tone}" stroke-width="3"/><path d="M11 38Q33 -8 67 28Q47 13 11 38" fill="#fff" opacity=".35"/><path d="${glyphs[i]}" fill="${tone}" stroke="white" fill-rule="evenodd" stroke-width="1.8" stroke-linejoin="round"/><path d="M68 4l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="white"/></svg>`
}
function drawShop(message=''){
 const i=focusGear,w=weapons[i],level=wallet.levels[i],owned=level>=0
 const hit=attack({weapon:i,level:Math.max(level,0),animal:wallet.animal})
 $('gold').textContent=wallet.coins+' 金币'
 $('catalog').innerHTML=weapons.map((v,j)=>`<button data-view="${j}" class="${i===j?'active':''}" style="--tone:${v.color}"><b>${v.rank}</b>${emblem(j)}${v.name}<span class="${wallet.weapon===j?'owned':''}">${wallet.levels[j]<0?v.price+' 金币':(wallet.weapon===j?'已装备 ':'已拥有 ')+'+'+wallet.levels[j]}</span></button>`).join('')
 const price=owned?cost(level):w.price,maxed=level===maxLevel
 $('detail').innerHTML=`<div><strong>${w.name} ${owned?'+'+level:''} · ${w.skill}</strong><br>每第三次普攻${w.desc}<br><span>普攻上限 ${hit}${owned&&!maxed?' → '+(hit+2):''}　冷却 ${cooldown(wallet).toFixed(2)} 秒</span></div>
 <div><button id="trade" ${maxed||wallet.coins<price?'disabled':''}>${maxed?'强化已满':(owned?'强化 ':'购买 ')+price+' 金币'}</button>${owned&&wallet.weapon!==i?'<button id="equip">装备</button>':''}</div>`
 $('zoo').innerHTML=animals.map((a,j)=>`<button data-animal="${j}" class="${wallet.animal===j?'active':''}"><img src="${portraits[j]}" alt="">${a.name} · ${a.trait}<span>${a.desc}</span></button>`).join('')
 $('notice').textContent=temporary?'存储不可用，进度仅本次有效':message||(!maxed&&wallet.coins<price?'还差 '+(price-wallet.coins)+' 金币，完成对战即可赚取':'购买后自动装备 · 强化必定成功，最高 +5')
 function trade(action){
  const ok=save(data=>purchase(data,i,action))
  drawShop(ok?(action==='upgrade'?w.name+' 强化至 +'+wallet.levels[i]:'已装备 '+w.name):'余额或装备已更新，请重新选择')
 }
 $('trade').onclick=()=>trade(owned?'upgrade':'buy')
 if($('equip'))$('equip').onclick=()=>trade('equip')
}
$('catalog').onclick=e=>{
 const button=e.target.closest('button')
 if(button){focusGear=+button.dataset.view;drawShop()}
}
$('zoo').onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 save(data=>{data.animal=+button.dataset.animal})
 drawShop('已选择 '+animals[wallet.animal].name)
}
$('shop').onclick=$('openShop').onclick=()=>{
 if(room||running||requesting)return
 hold=null;refreshWallet();focusGear=wallet.weapon;drawShop();store.showModal()
}
$('closeShop').onclick=()=>store.close()
store.onclose=()=>{
 if(!running&&!room){
  equipUnit(game.units[0],loadout(wallet))
  if(modal.open)$('summary').textContent=balance()
 }
}
window.addEventListener('storage',e=>{
 if(e.key!==saveKey)return
 refreshWallet()
 if(store.open)drawShop()
 else if(!room&&!running)equipUnit(game.units[0],loadout(wallet))
})
function balance(){return '累计经验 '+wallet.xp+'　金币 '+wallet.coins}
function select(m){
 mode=m
 for(const id of ['pvp','raid'])$(id).classList.toggle('active',m===id)
 $('rules').textContent=(m==='raid'?'双人挑战赤尾王 · 60 秒内获胜\n全队被击败 4 次即失败':'60 秒即时对战 · 先得 6 分获胜\n每次击败得 1 分，倒计时结束比总分')+'\n个人分 = 伤害 + 治疗 + 击败×40 + 助攻×20'
}
for(const id of ['pvp','raid'])$(id).onclick=()=>select(id)
function dialogState(view){
 hold=null
 const lobby=view==='lobby',waiting=view==='waiting'
 $('choices').hidden=!lobby
 $('openShop').hidden=!lobby||running||!!room
 $('start').hidden=!waiting||!room?.host
 $('leave').hidden=lobby
 $('resume').hidden=waiting||settled
 $('waiting').textContent=''
 $('error').textContent=''
 $('summary').textContent=balance()
 title.textContent=lobby?'选择模式':waiting?'房间 '+room.code:room?'联机对战进行中':'游戏暂停'
 if(view==='pause')$('summary').textContent+='\n↑ ↓ 调角度，← → 调力度，空格发射\n轻点直接发射，按住蓄力。特殊技能每局各一次。'
 if(!modal.open)modal.showModal()
}
function reset(m){
 refreshWallet();game=createMatch(m);me=0;humans=[0];game.units[0].ready=0
 equipUnit(game.units[0],loadout(wallet))
 running=false;settled=false;type=0;angle=42;power=61;hold=null
 select(m);modal.close()
}
function finish(){
 if(settled)return
 settled=true;running=false
 const u=game.units[me],r=reward(game,u)
 save(data=>{data.xp+=r.xp;data.coins+=r.coins})
 dialogState('result')
 title.textContent=game.winner===-1?'平局':game.winner===u.side?'胜利！':'挑战失败'
 $('summary').textContent='个人分 '+scoreOf(u)+'　经验 +'+r.xp+'　金币 +'+r.coins+'\n'+
 '伤害 '+u.damage+'　治疗 '+u.heal+'　击败 '+u.kills+'　助攻 '+u.assists+'\n'+balance()+'\n\n'+
 [...game.units].filter(v=>!v.boss).sort((a,b)=>scoreOf(b)-scoreOf(a)).map((v,i)=>
 (i+1)+'　'+name(v.id)+(v.id===me?'（我）':'')+'　'+scoreOf(v)+' 分').join('\n')
}
$('menu').onclick=()=>dialogState(room?'pause':'lobby')
$('pause').onclick=()=>dialogState('pause')
$('resume').onclick=()=>modal.close()
$('solo').onclick=()=>reset(mode)
modal.oncancel=e=>{if(settled||requesting&&!room||room&&!running)e.preventDefault()}
$('address').value=location.protocol==='file:'||location.hostname==='appassets.androidplatform.net'?'':location.origin
async function call(base,data){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),4000)
 try{
  const response=await fetch(base+'/match',{method:'POST',body:JSON.stringify(data),signal:abort.signal})
  const result=await response.json()
  if(result.error)throw Error(result.error)
  return result
 }finally{clearTimeout(timer)}
}
function sync(result){
 const {game:state,...meta}=result
 Object.assign(room,meta)
 me=room.id;humans=room.ids
 if(!state){
  $('start').hidden=!room.host
  $('waiting').textContent=(room.mode==='raid'?'组队副本':'红蓝 2v2')+' · 你是'+name(me)+'\n已加入 '+humans.map(name).join('、')+'\n'+(room.host?'开始后空位由电脑补齐':'等待房主开始')
  return
 }
 if(!running&&!settled){
  angle=42;power=me<2?61:68;type=0;running=true;modal.close()
 }
 game=state;netTime=performance.now()
 if(game.winner!==null)finish()
}
async function connect(action){
 if(requesting)return
 const base=$('address').value.trim().replace(/\/+$/,'')
 if(!/^https?:\/\/[^/]+$/.test(base)){$('error').textContent='请填写服务器地址和端口';return}
 requesting=true;$('error').textContent='连接中…'
 for(const id of ['solo','resume','join','create'])$(id).disabled=true
 try{
  const result=await call(base,{action,code:$('code').value.trim().toUpperCase(),mode,gear:loadout(wallet)})
  room={base,...result};running=false;settled=false
  dialogState('waiting');sync(result)
 }catch(e){$('error').textContent=/[\u4e00-\u9fff]/.test(e.message)?e.message:'连接失败，请检查房间服务和地址'}
 finally{
  requesting=false
  for(const id of ['solo','resume','join','create'])$(id).disabled=false
 }
}
$('create').onclick=()=>connect('create');$('join').onclick=()=>connect('join')
function leave(){
 const old=room;room=null
 if(old)call(old.base,{action:'leave',code:old.code,token:old.token}).catch(()=>{})
 reset(mode);dialogState('lobby')
}
$('leave').onclick=leave
let pending=null
async function send(action,extra={}){
 const current=room
 if(!current||settled)return
 if(requesting){if(action!=='poll')pending={action,extra};return}
 requesting=true
 try{
  const result=await call(current.base,{action,code:current.code,token:current.token,...extra})
  if(current===room)sync(result)
 }catch{
  if(current===room){leave();$('error').textContent='连接中断，已返回大厅'}
 }finally{
  requesting=false
  const next=pending;pending=null
  if(next&&current===room)send(next.action,next.extra)
 }
}
setInterval(()=>send('poll'),100)
$('start').onclick=()=>send('start')
function adjust(a,p){
 if(store.open||modal.open)return
 angle=Math.min(75,Math.max(15,angle+a));power=Math.max(15,Math.min(100,p))
}
$('slider').oninput=e=>adjust(0,+e.target.value)
$('minus').onclick=()=>adjust(-1,power);$('plus').onclick=()=>adjust(1,power)
items.forEach((b,i)=>b.onclick=()=>type=i)
function begin(){
 if(!store.open&&!modal.open&&!$('fire').disabled&&hold==null){
  if(!ctx&&window.AudioContext)ctx=new AudioContext()
  hold=clock
 }
}
function release(){
 if(hold==null)return
 hold=null
 if(room)send('fire',{a:angle,p:power,k:type})
 else if(launch(game,me,angle,power,type))running=true
 sound(260,.38,960)
}
$('fire').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);begin()}
$('fire').onpointerup=release;$('fire').onpointercancel=()=>hold=null
$('fire').onclick=e=>{if(!e.detail){begin();release()}}
window.onkeydown=e=>{
 if(store.open||modal.open)return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)begin()}
 if(e.key.startsWith('Arrow')){e.preventDefault();adjust((e.key==='ArrowUp')-(e.key==='ArrowDown'),power+(e.key==='ArrowRight')-(e.key==='ArrowLeft'))}
 if(e.key==='Escape')dialogState('pause')
}
window.onkeyup=e=>{if(e.code==='Space')release()}
document.onvisibilitychange=()=>{if(document.hidden&&!store.open&&!modal.open&&!room)dialogState('pause')}
function draw(){
 const g=game,u=g.units[me]
 if(!u)return
 const extra=room&&running?Math.min(.1,(performance.now()-netTime)/1000):0
 if(u.used[type])type=0
 const cd=Math.max(0,u.ready-g.time)
 $('round').textContent='0'+Math.floor(Math.ceil(60-g.time)/60)+':'+String(Math.ceil(60-g.time)%60).padStart(2,'0')
 $('wind').textContent='风力 '+Math.abs(g.wind).toFixed(1)+(g.wind<0?' ←':' →')
 document.querySelectorAll('.team').forEach((node,i)=>{
  const team=g.units.filter(v=>v.side===i)
  const hp=team.reduce((s,v)=>s+v.hp,0),max=team.reduce((s,v)=>s+v.max,0)
  node.querySelector('strong').textContent=g.raid?i?'赤尾王':'挑战队':i?'红队':'蓝队'
  node.querySelector('small').textContent=g.raid?i?'首领':'倒下 '+g.score[1]+'/4':g.score[i]+' / 6'
  node.querySelector('i').style.width=100*hp/max+'%'
  node.querySelector('b').textContent=hp+' / '+max
 })
 $('banner').textContent=!running&&!settled?'首次发射开战 · '+(g.raid?'组队副本':'红蓝 2v2'):room?'房间 '+room.code+' · '+humans.length+' 人在线':''
 $('stats').textContent='个人分 '+scoreOf(u)+'　击败 '+u.kills+'　助攻 '+u.assists+'　'+(g.raid?'副本 ×1':'对战 ×3')
 $('angle').textContent=angle+'°';$('power').textContent=power+'%';$('slider').value=power
 const full=type===4&&!g.units.some(v=>v.side===u.side&&v.hp&&v.hp<v.max)
 $('fire').disabled=!u.hp||cd>0||full||settled
 $('fire').textContent=!u.hp?'复活 '+Math.ceil(u.revive-g.time):cd?cd.toFixed(1)+'s':full?'已满血':type===4?'治 疗':'发 射'
 $('shop').hidden=!!room||running
 const w=weapons[u.weapon]
 if(items[0].dataset.gear!==String(u.weapon)){
  items[0].dataset.gear=u.weapon
  items[0].innerHTML=emblem(u.weapon)+w.name
 }
 $('tip').textContent=type?((type===4&&u.animal===3?'全队存活成员各回复 35 生命':spells[type].desc)+' · 冷却 '+spells[type].cd+'s'):
  w.name+' +'+u.level+' · 上限 '+attack(u)+' · '+w.skill+' '+(u.casts%3===2?'已就绪':u.casts%3+'/3')
 items.forEach((b,i)=>{b.disabled=u.used[i];b.classList.toggle('selected',type===i);if(i)b.lastChild.textContent=u.used[i]?0:1})
 actors.forEach((actor,id)=>{
  const v=g.units[id],tag=tags[id]
  actor.visible=!!v?.hp;tag.hidden=!v
  if(!v){bursts[id].forEach(part=>part.visible=false);return}
  if(actor.userData.animal!==v.animal){
   actor.clear();actor.add(models[v.animal].clone());actor.userData.animal=v.animal
   actor.rotation.y=v.side?-.57:.57
   if(id<2)$('avatar'+id).src=portraits[v.animal]
  }
  const ev=g.events.filter(e=>e.id===id).at(-1),age=ev?g.time-ev.time:1
  const scale=v.boss?1.24:.78
  actor.scale.set(scale,scale*(1+.016*Math.sin(clock*3+id)),scale)
  actor.position.set(v.x,v.y+.36*Math.max(0,Math.sin(Math.min(.4,age)*7.85)),0)
  tag.className='tag'+(v.side?' foe':'')+(id===me?' mine':'')
  tag.firstChild.textContent=v.hp?(v.boss?'赤尾王':name(id)+(id===me?' · 我':humans.includes(id)?'':' · AI')):'复活 '+Math.ceil(v.revive-g.time)
  tag.children[1].style.width=v.hp/v.max*100+'%'
  tag.lastChild.style.color=ev?.n<0?'#76ffbb':'#ffe064'
  bursts[id].forEach((part,i)=>{
   part.visible=age<.5
   if(!part.visible)return
   const r=.48+age*3.4
   part.material=colors[ev.k]
   part.scale.setScalar(.2*(1-2*age))
   part.position.set(v.x+r*Math.sin(i*.698),v.y+1.4+r*Math.cos(i*.698),1)
  })
  tag.lastChild.textContent=ev?(ev.n<0?'+':'−')+Math.abs(ev.n):''
  pin(tag,v.x,v.y+(v.boss?4.9:3.55)+(id>=2?.4:0))
 })
 let visible=!!u.hp&&type!==4
 const preview=trajectory(g,u,angle,power,type)
 dots.forEach((m,i)=>{
  const pos=point(preview,g.time+(i+1)*.065/1.55)
  if(collision(g,preview,pos))visible=false
  m.visible=visible;m.position.set(pos.x,pos.y,.48)
 })
 shots.forEach((m,i)=>{
  const q=g.shots[i];m.visible=!!q
  if(!q)return
  const pos=point(q,g.time+extra)
  const size=q.k===2||q.special?.42:.25
  m.material=q.k?colors[q.k]:gemColors[g.units[q.id].weapon];m.position.set(pos.x,pos.y,.5);m.scale.setScalar(size)
  m.children.forEach((trail,j)=>{
   const prev=point(q,Math.max(q.start,g.time+extra-.022*(j+1)))
   trail.position.set((prev.x-pos.x)/size,(prev.y-pos.y)/size,0)
   trail.material=q.special?colors[5]:m.material
  })
 })
 rotors[0].rotation.z=clock*.55
 sky.forEach((o,i)=>o.position.y=5.7-i*.5+.26*Math.sin(clock+i))
 renderer.render(scene,camera)
}
reset('pvp')
let last=performance.now()
function animate(now){
 requestAnimationFrame(animate)
 let dt=Math.min(.25,(now-last)/1000);last=now
 if(store.open||modal.open&&(!room||!running))return
 clock+=dt
 if(hold!=null&&clock-hold>.23)adjust(0,Math.round(100-Math.abs(((clock-hold-.23)*60+50)%170-85)))
 if(!room&&running){
  while(dt>0){step(game,humans,Math.min(dt,1/60));dt-=1/60}
  if(game.winner!==null)finish()
 }
 draw()
}
requestAnimationFrame(animate)
if('serviceWorker'in navigator&&location.hostname!=='appassets.androidplatform.net')navigator.serviceWorker.register('./sw.js')
