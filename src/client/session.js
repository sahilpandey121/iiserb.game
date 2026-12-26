// This file is the first part of a single private-scope client bundle.
// Runs entirely in memory with no backend, login, cookies, or browser persistence.
function newWallet(){return {coins:80,walks:0,rides:0,goals:0,hoops:0,revision:0}}
const localLocations=JSON.parse(__LOCATIONS_JSON__)
const localPrices={drink:5,food:10}
const localFares={walk:15,ride:25,hail:5}
const localAllowedTargets=new Set([0,4,8,9,10,11,13,17,18,19,20,21,22,25,26,44,49,50,54,56,60,62,63])
const localHailTargets=new Set([0,44,13,17,9,10,19,8,11])
const localDistance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const localInside=p=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<=1200&&Math.abs(p.z)<=600
const localNear=(p,kind,range)=>localLocations.sites.find(site=>site.type===kind&&localDistance(p,site)<=range)
const makeId=()=>{
  if(typeof crypto!=='undefined'&&typeof crypto.randomUUID==='function')return crypto.randomUUID()
  return ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,c=>(c^(Math.random()*16|0)&15>>c/4).toString(16))
}
function requireLocal(ok,code='invalid_request'){
  if(!ok)throw Error(code)
}
function hasLocalFields(p,keys){
  requireLocal(p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===keys.length&&keys.every(k=>Object.hasOwn(p,k)))
}
function validLocalActivity(a,p,kind,now){
  requireLocal(a?.id===p.id&&a.kind===kind&&now>=a.started&&now-a.started<3600000,'activity_expired')
}
function decideLocal(current,op,p,now){
  const state=JSON.parse(JSON.stringify(current))
  const w=state.wallet
  const result={}
  switch(op){
    case 'beginTrip': {
      hasLocalFields(p,['x','z','destination','mode'])
      requireLocal(localInside(p)&&Number.isInteger(p.destination)&&localAllowedTargets.has(p.destination)
        &&typeof p.mode==='string'&&Object.hasOwn(localFares,p.mode))
      const d=localDistance(p,localLocations.targets[p.destination])
      requireLocal(d>=(p.mode==='hail'?36:10),'too_close')
      if(p.mode==='hail')requireLocal(localHailTargets.has(p.destination))
      state.activity={kind:'trip',mode:p.mode,target:p.destination,started:now,id:makeId(),
        earliest:now+Math.max(1000,(d-10)*1000/(p.mode==='walk'?12:32))}
      result.id=state.activity.id
      break
    }
    case 'arrive': {
      hasLocalFields(p,['id','x','z','speed','transport'])
      const a=state.activity
      validLocalActivity(a,p,'trip',now)
      const foot=a.mode==='walk'
      requireLocal(localInside(p)&&Number.isFinite(p.speed)&&localDistance(p,localLocations.targets[a.target])<=(foot?8:8.6)
        &&now>=a.earliest&&(foot?p.transport==='foot':p.transport==='rickshaw'&&Math.abs(p.speed)<.84),'arrival_rejected')
      result.credit=localFares[a.mode]
      w.coins+=result.credit
      w[foot?'walks':'rides']++
      state.activity=null
      break
    }
    case 'practice': {
      hasLocalFields(p,['x','z'])
      const site=localInside(p)&&localNear(p,'sport',1.95)
      requireLocal(site,'outside_court')
      state.activity={kind:'practice',id:makeId(),hoop:site.hoop,round:1,started:now,ready:now}
      result.id=state.activity.id
      break
    }
    case 'shot': {
      hasLocalFields(p,['id','round','elapsed'])
      const a=state.activity
      validLocalActivity(a,p,'practice',now)
      requireLocal(p.round===a.round&&Number.isFinite(p.elapsed)&&p.elapsed>=0&&p.elapsed<=3600
        &&now>=a.ready&&p.elapsed*1000<=now-a.ready+350,'shot_rejected')
      const v=.49*Math.sin(p.elapsed*(2.54+a.round*.23)-1.57)
      result.hit=Math.abs(v)<=.1
      result.credit=result.hit?5:0
      if(result.hit){w.coins+=result.credit;w[a.hoop?'hoops':'goals']++}
      a.ready=now+(a.hoop?1120:850)
      if(++a.round>5)state.activity=null
      break
    }
    case 'purchase': {
      hasLocalFields(p,['x','z','item'])
      requireLocal(localInside(p)&&localNear(p,'shop',3.5)&&typeof p.item==='string'&&Object.hasOwn(localPrices,p.item))
      const cost=localPrices[p.item]
      requireLocal(w.coins>=cost,'insufficient_credits')
      w.coins-=cost
      result.seconds=cost*9
      break
    }
    case 'cancel': {
      hasLocalFields(p,['id'])
      requireLocal(typeof p.id==='string'&&state.activity?.id===p.id,'activity_expired')
      state.activity=null
      break
    }
    default: throw Error('unknown_action')
  }
  w.revision++
  return {state,result}
}
function loadingStep(text,fraction){
  const label=document.getElementById('loadstate')
  if(label)label.textContent=text
  const fill=document.querySelector?.('.loadStroke i')
  if(fill)fill.style.clipPath='inset(0 '+(100-fraction*100)+'% 0 0)'
}
async function loadingBreak(label,fraction){
  loadingStep(label,fraction)
  await new Promise(resolve=>setTimeout(resolve,0))
}
const initial={geo:JSON.parse(__WORLD_JSON__),music:__MUSIC_JSON__,wallet:newWallet()}
let localState={wallet:newWallet(),activity:null}
const photoAtlas=new Promise(resolve=>{
  if(typeof Image==='undefined')return resolve(null)
  const image=new Image()
  image.onload=()=>resolve(image);image.onerror=()=>resolve(null)
  image.src='./__ATLAS__'
})
await loadingBreak('Preparing campus materials',.1)
const positionOf=({x,z})=>({x,z})
let queued=Promise.resolve()
function submitAction(op,data,ticket=null){
  // Serialize in-memory updates so a pending cancellation never overtakes a new trip.
  const next=queued.then(async()=>{
    if(ticket){
      const issued=await ticket
      if(!issued)return null
      data={...data,id:issued.id}
    }
    const {state,result}=decideLocal(localState,op,data,Date.now())
    localState=state
    Object.assign(credits270,state.wallet)
    return {wallet:{...state.wallet},...result}
  })
  queued=next.catch(error=>{
    if(typeof toast==='function'){
      toast(error.message==='insufficient_credits'?'Earn credits through activities first.':
        'Activity could not be completed. Please retry.',3.5)
    }
    return null
  })
  return queued
}
function attachTrip(j){
  j.ticket=submitAction('beginTrip',{...positionOf(j.hailed?car:player),destination:targets.indexOf(j.dest),
    mode:j.hailed?'hail':j.ride?'ride':'walk'})
  j.ticket.then(r=>{if(!r&&life.trip===j)finishJourney(false)})
}
function cancelTicket(activity){
  if(!activity?.ticket||activity.round===5&&activity.shot)return
  return submitAction('cancel',{},activity.ticket)
}
