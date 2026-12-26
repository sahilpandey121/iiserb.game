initFleet271()
// Occasional, optional requests come from the existing roadside population.
function nearRide271(){
  const h=life.hail
  if(!h||onFoot||life.trip||active271?.kind!=='rickshaw'||h.expires<=playing||dist(h.npc,car)>5.8)return null
  return {type:'hail',n:h.npc,label:'Offer ride'}
}
function updateHail271(random=Math.random){
  const eligible=!onFoot&&active271?.kind==='rickshaw'&&!active271.brokenAt&&!life.trip&&!life.game&&mode===1
  if(life.hail){
    const h=life.hail
    if(!eligible||dist(h.npc,car)>30||h.expires<=playing){
      h.npc.react=0;life.hail=null;life.nextHail=playing+13
    }else h.npc.yaw=facing270(h.npc,car)
    return
  }
  if(!eligible||playing<life.nextHail||Math.abs(car.speed)<.45)return
  life.nextHail=playing+2.3
  if(random()>.36)return
  aroundActors270(t,car)
  let best=null,score=19
  for(const n of crowd){
    const d=dist(n,car)
    if(d>=score||d<4||n.bench||n.dropped>playing||!daylight270(n)||
      (n.x-car.x)*S(car.yaw)-(n.z-car.z)*C(car.yaw)<.12*d||
      !nearby(n.x,n.z).some(r=>r.L&&roadDist(n.x,n.z,r)<(r.w||2)+4.8))continue
    if(blocked(n.x,n.z,.22))continue
    best=n;score=d
  }
  if(!best)return
  const list=[0,44,13,17,9,10,19,8,11].map(i=>targets[i]).filter(o=>dist(o,car)>44)
  const dest=list[Math.floor(random()*list.length)]
  if(!dest)return
  best.pausedAt=t;best.speed=0;best.react=playing+15;best.yaw=facing270(best,car)
  life.hail={npc:best,dest,expires:playing+15}
  toast('A wave by the road  ·  '+dest.name+'?',2.6)
}
function offerRide271(n){
  if(nearRide271()?.n!==n||Math.abs(car.speed)>.85)return
  const {dest}=life.hail
  life.hail=null;life.nextHail=playing+35;n.react=0
  panel270(n.role+'  ·  '+todShort[tod],n.role,'Could you drop me at '+dest.name+'?',[
    ['Hop in',()=>{
      if(onFoot||active271?.kind!=='rickshaw'||active271.brokenAt||life.trip||dist(car,n)>5.8)return
      life.trip={npc:n,dest,ride:true,hailed:true,aboard:true,trail:[],wait:0,lastX:n.x,lastZ:n.z}
      attachTrip(life.trip)
      n.until=0;n.speed=0;car.speed=0;marker=dest;routeNext=0;route()
    }],['Maybe later',()=>{n.react=playing+1}],['Step out',()=>leaveVehicle271()]
  ],n,'person')
}

