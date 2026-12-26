// Campus actors. Roaming simulation is independent of the render passes.
function makeStudent(pos,idx,zone='',job='',yaw=0,way=null,bench=null){
  const style=(idx*13+9)%roles271.length,role=roles271[style]
  const age=style<8?18+idx%8:[8,9,16,17,19].includes(style)?42+(idx*7)%23:24+(idx*9)%26
  const height=.907+((idx*83)%251)*.00072,build=.86+((idx*37)%79)*.0043
  return {style,role,age,height,build,x:pos[0],z:pos[1],ox:pos[0],oz:pos[1],yaw,a:yaw,idx,job,zone,way,bench,step:idx*.537,speed:0,until:0,react:0,visits:0,active:true}
}
const crowd=walkingRoutes.map((w,i)=>makeStudent(w.lo,i,'','walk',w.angle,w))
const lounge270=[]
function around270(x,z,r=.4,minimum=.57){
  for(let i=0;i<80;i++){
    const radius=i===0?0:Math.sqrt(i)*minimum,a=i*2.399
    const u=x+S(a)*radius,v=z+C(a)*radius
    if(!blocked(u,v,r) && !nearby(u,v).some(q=>q.L&&!q.type&&roadDist(u,v,q)<q.w+.25))return [u,v]
  }
  return null
}
for(const [i,zone] of [[11,'academic'],[10,'academic'],[8,'market'],[44,'academic'],[48,'sport'],[49,'sport'],[21,'sport'],[22,'sport'],[36,'sport'],[60,'sport'],[9,'cafe'],[0,'market'],[63,'market'],[4,'garden'],[61,'garden'],[34,'academic'],[57,'academic'],[29,'academic'],[41,'academic'],[45,'academic'],[56,'cafe'],...[13,14,15,16,17,18,19,20,24,26,50].map(j=>[j,'hostel'])]){
  const p=targets[i].freeRoam||targets[i]
  const start=i===44?acad(4.6,-14.1):i===11?acad(-70,-17):i===56?hutPoint(-4.79,9.67):[p.x+3.4*C(p.yaw),p.z+3.4*S(p.yaw)]
  const q=around270(...start,.53)
  if(!q)continue
  const dir=Math.atan2(p.x-q[0],q[1]-p.z)
  crowd.push(makeStudent(q,crowd.length,zone,i%3?'chat':'phone',dir))
  const r=around270(q[0]+1.47*S(dir),q[1]-1.47*C(dir),.45)
  if(r&&dist2(q,r)>1.02&&dist2(q,r)<2.1){
    crowd.at(-1).yaw=crowd.at(-1).a=Math.atan2(r[0]-q[0],q[1]-r[1])
    crowd.push(makeStudent(r,crowd.length,zone,'chat',crowd.at(-1).yaw+PI))
  }
}
for(let [i,b] of benches.entries()){
  if(b.name!=='Campus bench'||!(i%10===3||dist(b,targets[44])<15&&i%3===0))continue
  const n=makeStudent([b.x,b.z],crowd.length,'','book',b.yaw,null,b)
  lounge270.push(n);crowd.push(n)
}
function daylight270(n){return !n.bench||tod!==3||n.idx%3===0}
function nearestZone(p){
  let best=Infinity,k=0
  for(let i=0;i<targets.length;i++){
    const a=targets[i],d=(p.x-a.x)**2+(p.z-a.z)**2
    if(d<best){k=i;best=d}
  }
  return [13,14,15,16,17,18,19,20,24,26,46,50].includes(k)?'hostel':
    [22,21,23,36,39,48,49,60,35].includes(k)?'sport':[9,56].includes(k)?'cafe':
    [8,31,63,0,54].includes(k)?'market':[4,25,61,62,43].includes(k)?'garden':'academic'
}
const exchanges270={
  hostel:[['I left my lab notebook in the room. Hostel chalein?',19],['We’re one player short for the evening match. Come along?',49],['Badminton before dinner? I have a spare racquet.',60],['Mess ka time ho gaya. Walk back with me?',50]],
  academic:[['I found a quiet table in the Library. Want to study together?',44],['One more problem set, then chai. Library chalein?',44],['That seminar ran long. Shall we grab coffee?',9],['Kal quiz hai. One last revision session at the hostel?',18]],
  sport:[['The football pitch is free. Penalties?',49],['They need an opener. Cricket ground chalein?',21],['Let’s get a few rallies in before the court fills up.',60],['Last game’s over. Head back to the hostel?',19]],
  cafe:[['Coffee first, then the morning lecture?',10],['I saved you a seat outside the café. Chalein?',9],['We could catch the sunset from the lawn.',11],['Bas, enough caffeine. Back to the hostel?',17]],
  market:[['I need a pen for the lab. Coming to the shops?',8],['Chai at the stalls outside the gate?',63],['Have you tried the snacks at Ideation Hut?',56],['I’m heading back before it gets too late. Coming?',20]],
  garden:[['The fountain is running. Want to take a walk?',4],['The gazebo should be in shade by now. Let’s go.',62],['Can we catch the last light at the pond?',25],['It’s quiet here. Let’s walk back to the gate.',0]]
}
const zones270={hostel:'Hostels',academic:'Academics',sport:'Sports',cafe:'Café',market:'Shops',garden:'Gardens'}
function conversation270(n){
  const zone=n.zone||nearestZone(n),[line,id]=exchanges270[zone][tod]
  const backup={hostel:[21,60,19,17],academic:[10,11,56,19],sport:[21,49,56,17],cafe:[44,11,9,18],market:[63,8,9,17],garden:[62,4,26,20]}[zone][tod]
  const alt=dist(n,targets[id])<18||n.visits%2===1
  let dest=targets[alt?backup:id]
  if(dist(n,dest)<18)dest=targets[tod===3?13:11]
  const phrase=alt?(tod===3?'Getting late. Walk with me to ':'Chalo, let’s meet the others at ')+dest.name+'?':line
  return {phrase,dest,zone}
}
const savedTrust=read('dogTrust',[])
const credits270={...initial.wallet,bonds:campusDogs.map((_,i)=>{
  const value=savedTrust?.[i]
  return Number.isInteger(value)?clamp(value,0,5):0
})}
const facing270=(n,p)=>Math.atan2(p.x-n.x,n.z-p.z)
function gesture270(what,len=1.27){life.act={what,at:t,len}}
function talk270(n){
  if(life.trip?.npc===n)return journeyPanel()
  const {phrase,dest,zone}=conversation270(n)
  n.visits++;n.until=playing+3.3;n.react=playing+2.5
  if(n.way){n.pausedAt=t}
  if(!n.bench)n.yaw=facing270(n,player)
  player.yaw=facing270(player,n)
  const actions=life.trip?[]:[['Walk together',()=>invite270(n,dest,false)],['Offer a ride',()=>invite270(n,dest,true)]]
  actions.push(['Wave goodbye',()=>{gesture270('wave');n.react=playing+1.6;toast('See you around!')}])
  const line=n.role==='Student'?phrase:(tod===3?'I’m heading back. ':'I’m on my way to ')+dest.name+(tod===3?' is on the way. Coming?':'. Care to join me?')
  panel270(n.role+'  ·  '+zones270[zone]+'  /  '+todShort[tod],n.role,line,actions,n,'person')
}
function invite270(n,dest,ride){
  life.trip={npc:n,dest,ride,aboard:false,lastX:n.x,lastZ:n.z,trail:[],wait:0}
  attachTrip(life.trip)
  marker=ride?null:dest;route()
  gesture270('wave');n.until=0;n.react=0
  toast(ride?'Walk back to your rickshaw together. Press F or tap Enter.':'Walk together to '+dest.name,2.7)
}
function journeyPanel(){
  const j=life.trip
  panel270('TOGETHER',j.dest.name,j.ride?(j.aboard?'Stop near the destination to drop off your passenger.':'Walk back together and get into the rickshaw.'):'Your classmate will follow on foot. Wait at corners if they fall behind.',
    [['Keep going',()=>{}],['End trip',abandon270]],j.aboard?null:j.npc,'person')
}
function finishJourney(done=false){
  const j=life.trip
  if(!j)return
  const n=j.npc
  if(j.aboard){
    const pt=safeDoor271(car,car.yaw,active271,true)||safeFoot271(car)
    if(pt){n.x=pt[0];n.z=pt[1]}
  }
  n.dropped=playing+8;n.yaw=facing270(n,car);n.react=playing+1.55;n.speed=0
  life.trip=null;marker=null;routeNext=0;path=[];nav=null
  if(!done){cancelTicket(j);return}
  const point=j.ride?car:player
  const data={...positionOf(point),speed:point.speed,transport:j.ride?active271?.kind:'foot'}
  if(!j.ticket)return
  submitAction('arrive',data,j.ticket).then(result=>{
    if(!result)return
    toast((j.hailed?'Thank you!':j.ride?'Thanks for the ride!':'We made it!')+'  +'+result.credit+' credits',2.8)
    fx(880,1160,.19,.06,'triangle','npc')
  })
}
function abandon270(){
  if(life.game){cancelTicket(life.game);life.game=null;toast('Practice ended');return}
  if(life.trip){finishJourney();toast('Trip ended')}
}
// A short trail turns corners with the player. Candidate steps are checked against physical obstructions.
function advanceActor(n,goal,dt,speed,stop=.22,dog=false){
  const target=facing270(n,goal),remaining=dist(n,goal)-stop
  n.speed=0
  n.yaw=angle(n.yaw+angle(target-n.yaw)*Math.min(1,dt*9))
  if(remaining<.018)return false
  const stride=Math.min(speed*dt,remaining)
  for(let a of [0,.6,-.6,1.19,-1.19,1.62,-1.62]){
    const x=n.x+stride*S(target+a),z=n.z-stride*C(target+a)
    if(blocked(x,z,dog?.217:.278) || Math.abs(terrainAt(x,z)-terrainAt(n.x,n.z))>.38)continue
    if(!dog&&hypot(x-car.x,z-car.z)<1.14)continue
    n.x=x;n.z=z;n.speed=stride/dt;n.step+=stride*(dog?7:4.11)
    return true
  }
  return false
}
function companion270(dt){
  const j=life.trip
  if(!j)return
  const n=j.npc
  if(!j.aboard){
    const target=onFoot?player:car,range=dist(n,target),trail=j.trail
    if(onFoot&&range>1.45&&(!trail.length||dist(trail.at(-1),player)>.56)){
      trail.push({x:player.x,z:player.z});if(trail.length>96)trail.shift()
    }
    while(trail.length&&dist(n,trail[0])<.56)trail.shift()
    if(range<1.51)trail.length=0
    if(onFoot)advanceActor(n,trail[0]||player,dt,clamp(player.speed+.6+range*.33,1.6,6.15),trail.length?.22:1.37)
    else advanceActor(n,car,dt,3.35,1.67)
    if(j.ride&&!onFoot&&active271?.kind==="rickshaw"&&range<4.3&&Math.abs(car.speed)<1.2){
      j.aboard=true;marker=j.dest;route();toast('Passenger aboard  ·  '+j.dest.name,2.3)
    }else if(range>57||(!j.ride&&!onFoot)){abandon270();return}
    if(!j.ride&&onFoot&&dist(player,j.dest)<7.9&&range<5)finishJourney(true)
  }else if(dist(car,j.dest)<8.5&&Math.abs(car.speed)<.83)finishJourney(true)
}
function clearCrowd270(){
  for(const n of crowd){n.x=n.ox;n.z=n.oz;n.yaw=n.a;n.frame271=undefined;n.dropped=0;n.react=0;n.until=0;n.speed=0;n.pausedAt=undefined;n.delay=0}
  life.lastActors=-10
}
function aroundActors270(now,ref){
  if(now===life.lastActors&&life.rx===ref.x&&life.rz===ref.z)return
  life.rx=ref.x;life.rz=ref.z;life.lastActors=now
  for(const n of crowd){
    if(life.hail?.npc===n||life.trip?.npc===n||n.dropped>playing||life.dialog?.subject===n)continue
    if(n.dropped){
      // A chase camera can still see passengers well beyond 32 m. Return to
      // the original route only after both endpoints leave the draw radius.
      if(dist(n,ref)<76||hypot(n.ox-ref.x,n.oz-ref.z)<76)continue
      n.dropped=0;n.x=n.ox;n.z=n.oz;n.frame271=undefined
    }
    const w=n.way
    if(w){
      // Route bounds, not last position. Returning to the district samples its clock directly.
      const dx=Math.max(0,Math.abs(ref.x-(w.lo[0]+w.hi[0])*.5)-Math.abs(w.hi[0]-w.lo[0])*.5)
      const dz=Math.max(0,Math.abs(ref.z-(w.lo[1]+w.hi[1])*.5)-Math.abs(w.hi[1]-w.lo[1])*.5)
      if(dx*dx+dz*dz>78*78)continue
    }
    if(w){
      if(n.until>playing){n.speed=0;continue}
      if(n.pausedAt!==undefined){n.delay=(n.delay||0)+Math.max(0,now-n.pausedAt);n.pausedAt=undefined}
      const len=Math.max(.1,w.L-2),run=n.role==='Student'&&n.idx%5===1
      const rate=(run?3.32:1.02+w.f*.38)*(n.age>52?.87:1), travel=(now-(n.delay||0))*rate+w.offset*len*2
      const loop=((travel%(len*2))+len*2)%(len*2),dir=loop<len,span=dir?loop:len*2-loop
      const easeLen=Math.min(len*.36,run?1.66:.91),near=Math.min(span,len-span)
      const r=clamp(near/easeLen,0,1),blend=near<easeLen?easeLen*r*r*(2-r):near
      const frac=(1+(span<len/2?blend:len-blend))/w.L
      const tx=mix(w.lo[0],w.hi[0],frac),tz=mix(w.lo[1],w.hi[1],frac)
      if(Math.abs(tx-ref.x)>71||Math.abs(tz-ref.z)>71){n.frame271=undefined;n.x=tx;n.z=tz;continue}
      const dt=clamp(now-(n.frame271??now-1),0,.35),a=w.angle+(dir?PI/2:-PI/2)
      const desired=rate*(4*r-3*r*r),delta=angle(a-n.yaw)
      n.yaw=angle(n.yaw+delta*(1-Math.exp(-dt*9.7)))
      n.speed=mix(n.speed,desired,1-Math.exp(-dt*11))
      n.step+=hypot(tx-n.x,tz-n.z)*TAU/(run?2.04:1.37);n.x=tx;n.z=tz;n.frame271=now
    }else{
      if(Math.abs(n.ox-ref.x)>72||Math.abs(n.oz-ref.z)>72)continue
      n.x=n.ox;n.z=n.oz
      if(n.until<=playing)n.yaw=angle(n.yaw+angle(n.a-n.yaw)*(1-Math.exp(-Math.max(0,now-(n.frame271??now-.03))*6)))
      n.frame271=now
    }
    if(Math.abs(n.x-car.x)<7&&Math.abs(n.z-car.z)<7&&!n.bench){
      const d=dist(n,car)
      if(d<2.76){
        let a=facing270(car,n)
        const x=n.x+S(a)*(2.76-d),z=n.z-C(a)*(2.76-d)
        if(!blocked(x,z,.23)){n.x=x;n.z=z}
      }
      if(playing-life.sinceHorn<1.42)n.yaw=facing270(n,car)
    }
  }
}
const queue270=[]
function streetLife(tm,ref){
  if(aerial&&phase!=='tour')return
  aroundActors270(tm,ref)
  const q=queue270;q.length=0
  const eye=camera.eye,look=camera.look,low=quality==='Low',far=low?34:61
  for(const n of crowd){
    if(life.trip?.npc===n&&life.trip.aboard)continue
    const dx=n.x-eye[0],dz=n.z-eye[2],dd=dx*dx+dz*dz
    const priority=n===life.hail?.npc||n===life.trip?.npc||n===life.dialog?.subject
    if(dd<.097||(!priority&&(dd>far*far||!daylight270(n))))continue
    if(!priority&&!inView(n.x,terrainAt(n.x,n.z)+1,n.z,1.4,2.5,1.4))continue
    n.priority=priority
    n.d2=dd;q.push(n)
  }
  q.sort((a,b)=>Number(b.priority)-Number(a.priority)||a.d2-b.d2)
  let count=0
  for(let n of q){
    if(count>=graphics.actors&&!n.priority)break
    const seated=n.bench&&!n.dropped&&life.trip?.npc!==n,chat=life.dialog?.subject===n
    if(seated&&!chat&&n.d2>(low?14:27)**2)continue
    const near=n.d2<45&&phase==='play'&&onFoot,wave=(playing-life.sinceHorn<1.46&&dist(n,car)<10)||n.react>playing
    const read=chat||wave||n.dropped||life.trip?.npc===n||near?null:seated?'book':n.job==='phone'?'phone':null
    const h=terrainAt(n.x,n.z)
    const y=seated?n.bench.y+.071:Math.max(h+.065,playerGroundY(n.x,n.z,h)+.034)
    const threshold=low?80:203
    const farModel=n.distant=!n.priority&&!seated&&!wave&&(n.d2>threshold*(n.distant?.84:1.12)||count>=(low?3:6))
    const head=chat||near?clamp(angle(facing270(n,player)-n.yaw),-.81,.81):0
    student(n.style,n.x,y,n.z,n.yaw,tm+n.idx*.31,n.step,n.speed,
      {npc:true,ground:true,build:n.build,far:farModel,seat:!!seated,read,wave:wave&&!chat?1:0,look:head,chat:chat?1:n.job==='chat'&&!n.speed&&S(tm*1.83+n.idx*PI)>0?.7:0,scale:n.height})
    count++
  }
  if(mode===1&&started)props270(tm,ref)
}

// Individual home ranges and trust are keyed by slot. No names or floating identities.
const dogs270=campusDogs.map((home,i)=>({home,i,mode:'home',step:0,bondAt:-9,until:0,speed:0,awake:0}))
