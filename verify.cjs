const {chromium}=require('playwright'), assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 const errors=[]
 async function open(url='http://127.0.0.1:8188/'){
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await p.waitForSelector('.mine')
  return p
 }
 try{
 const a=await open(),b=await open()
 await a.tap('#menu');await a.tap('#create')
 await a.waitForSelector('#start')
 const code=(await a.textContent('h2')).split(' ')[1]
 await b.tap('#menu');await b.fill('#code',code);await b.tap('#join')
 await b.waitForSelector('#waiting:text("红一")')
 await a.tap('#start')
 await Promise.all([a,b].map(async p=>{
  await p.waitForSelector('dialog',{state:'hidden'})
  await p.tap('[data-type="5"]')
  await p.tap('#fire')
  await p.waitForSelector('[data-type="5"]:disabled')
  await p.waitForFunction(()=>!document.querySelector('#stats').textContent.includes('个人分 0'))
 }))
 console.log('Two clients',await a.textContent('#stats'),await b.textContent('#stats'))
 await b.tap('#pause');await b.tap('#leave');await b.close()
 await a.waitForSelector('#banner:text("1 人在线")')
 await a.tap('#pause');await a.tap('#leave')
 await a.tap('#raid');await a.tap('#solo')
 await a.waitForSelector('.tag span:text("赤尾王")')
 await a.tap('[data-type="4"]');await a.waitForSelector('#fire:disabled')
 await a.tap('[data-type="2"]');await a.tap('#fire')
 await a.waitForFunction(()=>!document.querySelector('#stats').textContent.includes('个人分 0'))
 console.log('Raid',await a.textContent('#stats'))
 await a.evaluate(()=>navigator.serviceWorker.ready)
 await a.context().setOffline(true);await a.reload()
 await a.waitForSelector('.mine')
 await a.tap('#plus');await a.waitForSelector('#angle:text("43°")')
 console.log('Offline OK')
 const f=await open('file://'+process.cwd()+'/Skyhop.html')
 await f.tap('#fire');await f.waitForFunction(()=>!document.querySelector('#stats').textContent.includes('个人分 0'))
 assert.deepEqual(errors,[])
 console.log('Single file OK')
 }finally{await browser.close()}
})()
