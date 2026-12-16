import http from 'node:http'
import {randomUUID} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {createMatch,step,launch,equipUnit} from './web/rules.js'
const rooms=new Map()
function remove(r,token){
 r.members.delete(token)
 if(!r.members.size)rooms.delete(r.code)
}
function api({action,code,mode,token,a,p,k,gear}){
 let r=rooms.get(code)
 if(action==='create'){
  if(rooms.size>=100)throw Error('房间已满')
  do code=randomUUID().slice(0,6).toUpperCase();while(rooms.has(code))
  r={code,mode:mode==='raid'?'raid':'pvp',members:new Map(),game:null}
  rooms.set(code,r)
 }
 if(!r)throw Error('房间不存在或已关闭')
 if(action==='join'||action==='create'){
  if(r.game)throw Error('对局已开始')
  const ids=[...r.members.values()].map(m=>m.id)
  const id=(r.mode==='raid'?[0,2]:[0,1,2,3]).find(i=>!ids.includes(i))
  if(id===undefined)throw Error('房间已满')
  token=randomUUID();r.members.set(token,{id,gear})
 }
 const m=r.members.get(token)
 if(!m)throw Error('已离开房间')
 m.last=Date.now()
 const host=r.members.keys().next().value===token
 if(action==='leave'){remove(r,token);return {}}
 if(action==='start'&&host&&!r.game){
  r.game=createMatch(r.mode);r.started=performance.now()
  for(const player of r.members.values()){
   const u=r.game.units[player.id];u.ready=0;equipUnit(u,player.gear)
  }
 }
 if(action==='fire'&&r.game)launch(r.game,m.id,a,p,k)
 return {code,token,id:m.id,host,mode:r.mode,ids:[...r.members.values()].map(x=>x.id),game:r.game}
}
setInterval(()=>{
 for(const r of rooms.values()){
  for(const [token,m] of r.members)if(Date.now()-m.last>15000)remove(r,token)
  if(r.game&&r.game.winner===null){
   const elapsed=(performance.now()-r.started)/1000
   const ids=[...r.members.values()].map(m=>m.id)
   while(r.game.winner===null&&r.game.time+1/60<=elapsed)step(r.game,ids,1/60)
  }
 }
},1000/60)
http.createServer(async(req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1)
 if(file==='match'&&req.method==='POST'){
  res.setHeader('Content-Type','application/json')
  res.setHeader('Access-Control-Allow-Origin','*')
  res.setHeader('Cache-Control','no-store')
  try{
   let body=''
   for await(const chunk of req){body+=chunk;if(body.length>1024)throw Error()}
   res.end(JSON.stringify(api(JSON.parse(body))))
  }catch(e){res.end(JSON.stringify({error:e.message||'无效请求'}))}
  return
 }
 if(!/^[\w.-]+$/.test(file)||file.startsWith('.'))return res.writeHead(404).end()
 try{
  const data=await readFile(new URL('./web/'+file,import.meta.url))
  res.setHeader('Content-Type',({html:'text/html',js:'application/javascript',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'})[file.split('.').pop()]||'text/plain')
  res.end(data)
 }catch{res.writeHead(404).end()}
}).listen(Number(process.env.PORT||8188),process.env.HOST||'127.0.0.1')
