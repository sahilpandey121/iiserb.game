import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {randomUUID} from 'node:crypto'
import {world} from '../src/data/world.mjs'
import locations from '../src/data/locations.json' with {type:'json'}

function makeSessionSource(){
  return readFileSync('src/client/session.js','utf8')
    .replaceAll('__ATLAS__','0123456789abcdef.png')
    .replaceAll('__MUSIC_JSON__',JSON.stringify([]))
    .replaceAll('__WORLD_JSON__',JSON.stringify(JSON.stringify(world)))
    .replaceAll('__LOCATIONS_JSON__',JSON.stringify(JSON.stringify(locations)))
}

function makeSandbox(extra={}){
  const errors=[]
  return {
    errors,
    ctx:{
      document:{getElementById:()=>({})},
      crypto:{randomUUID},
      setTimeout,
      toast:m=>errors.push(m),
      fetch:()=>{throw Error('Network fetch must never be called')},
      ...extra
    }
  }
}

test('Fresh session starts at 80 credits with no network calls and preserves action order',async()=>{
  const {ctx,errors}=makeSandbox({site:locations.sites.find(p=>p.hoop)})
  const code=makeSessionSource()
  const out=await runInNewContext(`(async()=>{${code}
    const credits270={...initial.wallet}
    const ticket=submitAction('practice',positionOf(site))
    cancelTicket({ticket})
    const trip=await submitAction('beginTrip',{x:0,z:0,destination:44,mode:'ride'})
    await queued
    return {wallet:credits270,activity:localState.activity,trip}
  })()`,ctx)
  assert.deepEqual(errors,[])
  assert.equal(out.wallet.coins,80)
  assert.equal(out.wallet.revision,3)
  assert.equal(out.activity.kind,'trip')
  assert.equal(out.activity.id,out.trip.id)
})

test('Café purchases deduct credits in memory and reject insufficient funds',async()=>{
  const shop=locations.sites.find(p=>p.type==='shop')
  const {ctx,errors}=makeSandbox({shop})
  const code=makeSessionSource()
  const out=await runInNewContext(`(async()=>{${code}
    const credits270={...initial.wallet}
    const buy=await submitAction('purchase',{x:shop.x,z:shop.z,item:'food'})
    localState.wallet.coins=2
    const denied=await submitAction('purchase',{x:shop.x,z:shop.z,item:'drink'})
    return {buy,denied,wallet:{...localState.wallet}}
  })()`,ctx)
  assert.equal(out.buy.seconds,90)
  assert.equal(out.buy.wallet.coins,70)
  assert.equal(out.denied,null)
  assert.equal(out.wallet.coins,2)
  assert.deepEqual(errors,['Earn credits through activities first.'])
})

test('Two separate loads start completely fresh with 80 credits and 0 progress',async()=>{
  const code=makeSessionSource()
  const load=async()=>{
    const {ctx}=makeSandbox({shop:locations.sites.find(p=>p.type==='shop')})
    return runInNewContext(`(async()=>{${code}
      const credits270={...initial.wallet}
      const before={...credits270}
      await submitAction('purchase',{x:shop.x,z:shop.z,item:'food'})
      return {before,after:{...credits270}}
    })()`,ctx)
  }
  const first=await load()
  const second=await load()
  assert.equal(first.after.coins,70)
  assert.deepEqual(JSON.parse(JSON.stringify(second.before)),{coins:80,walks:0,rides:0,goals:0,hoops:0,revision:0})
})
