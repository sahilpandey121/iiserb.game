import {chromium} from 'playwright-core'
import {serveStatic} from '../scripts/static.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const app=await serveStatic({dir:'dist'})
const out=fs.mkdtempSync('test-results-')
const exe=process.env.CHROME || [process.env.PROGRAMFILES,process.env['PROGRAMFILES(X86)'],process.env.LOCALAPPDATA]
  .filter(Boolean).map(p=>p+'/Google/Chrome/Application/chrome.exe')
  .concat(['/usr/bin/google-chrome','/usr/lib/chromium/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']).find(p=>fs.existsSync(p))
let browser
try{
  assert(exe,'Set CHROME to the path to a Chrome installation')
  const software=process.env.SOFTWARE_GL==='1'
  browser=await chromium.launch({executablePath:exe,headless:true,chromiumSandbox:true,
    args:software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:[]})
  const page=await browser.newPage({viewport:{width:software?800:1280,height:software?450:720}})
  page.setDefaultTimeout(180000)
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('request',r=>{
    const u=r.url()
    if(u.includes('/api/'))errors.push('Unexpected API request: '+u)
    if(!u.startsWith(app.origin+'/')&&!u.startsWith('data:'))errors.push('Unexpected external request: '+u)
  })
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  page.on('console',m=>{if(/Content Security Policy|INVALID_|Uncaught/.test(m.text()))errors.push(m.text().slice(0,130))})
  await page.goto(app.origin,{waitUntil:'domcontentloaded'})
  console.log('Loading game directly without login gate')
  await page.waitForFunction(()=>document.getElementById('loading')?.classList.contains('hidden')||
    /could not|is required/.test(document.getElementById('loadstate')?.textContent||''),null,{polling:500})
  const state=await page.evaluate(()=>({
    text:document.getElementById('loadstate').textContent,
    home:!document.getElementById('home').classList.contains('hidden'),
    noSignOut:!document.getElementById('leaveSession'),
    noLocalStorage:localStorage.length===0,
    noSessionStorage:sessionStorage.length===0,
    noCookies:document.cookie==='',
    isolated:['reward270','life','targets','credits270','startSport','takeVehicle271','geo'].every(k=>!Object.hasOwn(window,k)),
    gl:document.getElementById('gl').getContext('webgl2')?.getError()
  }))
  console.log('Home',state)
  assert(state.home&&state.noSignOut&&state.noLocalStorage&&state.noSessionStorage&&state.noCookies&&state.isolated&&state.gl===0)
  await page.screenshot({path:out+'/home.jpg'})
  const click=id=>page.evaluate(key=>document.getElementById(key).click(),id)
  await click('start')
  await page.locator('#arrival270').waitFor({state:'visible'})
  await click('chooseFemale')
  await click('library270')
  await click('pickGo')
  await page.locator('#hud').waitFor({state:'visible'})
  console.log('Free roam started directly at the Library')
  await click('stepBtn')
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('panel')).display==='none'&&
    document.getElementById('hint').textContent.trim()==='')
  await page.keyboard.type('FLYOVERME',{delay:350})
  await page.waitForFunction(()=>document.getElementById('driveGear')?.textContent==='FLY')
  assert.equal(await page.locator('#footRunBtn span').textContent(),'RISE')
  assert.equal(await page.locator('#footJumpBtn span').textContent(),'DOWN')
  await page.keyboard.type('FLYOVERME',{delay:350})
  await page.waitForFunction(()=>document.getElementById('driveGear')?.textContent!=='FLY')
  await page.waitForFunction(()=>document.getElementById('hint').textContent.trim()==='')
  await page.keyboard.down('r')
  await page.waitForTimeout(1100)
  await page.keyboard.up('r')
  await page.waitForFunction(()=>document.getElementById('driveGear')?.textContent==='D')
  await page.keyboard.press('f')
  await page.waitForFunction(()=>document.body.classList.contains('foot'))
  await page.keyboard.press('f')
  await page.waitForFunction(()=>document.getElementById('driveGear')?.textContent==='D',null,{timeout:3000})
  await click('stepBtn')
  await page.waitForFunction(()=>document.body.classList.contains('foot'))
  await page.screenshot({path:out+'/library.jpg'})
  await page.keyboard.press('m')
  await page.locator('#atlas').waitFor({state:'visible'})
  await page.fill('#mapSearch','dogs')
  const persistenceAfterPlay=await page.evaluate(()=>({
    local:localStorage.length,session:sessionStorage.length,cookie:document.cookie
  }))
  assert.deepEqual(persistenceAfterPlay,{local:0,session:0,cookie:''})
  assert.equal(await page.evaluate(()=>document.getElementById('gl').getContext('webgl2').getError()),0)
  assert.deepEqual(errors,[])
  console.log('Passed static browser smoke test',browser.version(),out)
}finally{
  await browser?.close()
  await app.close()
}
