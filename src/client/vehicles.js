
// Vehicle identities outlive the player controller. Every road vehicle, parked
// cycle and traffic car uses the same impact, save, repair and possession rules.
const CRASH_SLOW = 3, CRASH_BROKEN = 5, REPAIR_MS = 15 * 60 * 1000, MIN_CRASH_SPEED = 4
const handling271={
  rickshaw:{radius:carRadius,discs:capsule,turn:1.91,steer:1,acc:5.8,limits:[61,47,35],reverse:5.2,seat:1.66},
  car:{radius:.885,discs:[-1.12,-.55,0,.55,1.12],turn:2.32,steer:1.31,acc:8.46,limits:[91,69,42],reverse:6.8,seat:1.29},
  bike:{radius:.367,discs:[-.66,-.33,0,.33,.66],turn:1.49,steer:1.07,acc:7.1,limits:[70,55,36],reverse:2.3,seat:1.68},
  cycle:{radius:.25,discs:[-.56,-.28,0,.28,.56],turn:1.23,steer:1.16,acc:3.16,limits:[24,22,16],reverse:1.66,seat:1.61}
}
const fleet271=[],lots271=[],fleetIndex271=new Map(),nearVehicles271=[]
let active271=null,primary271=null,stockClock271=0,lastRepair271=0,saveDue271=0,contact271=false,loan271=0
let anchorX271=1e6,anchorZ271=1e6,nextScan271=0
const config271=n=>handling271[n?.kind]||handling271.rickshaw
function addVehicle271(n,kind,id){
  Object.assign(n,{id,kind,crashes:0,brokenAt:0,steer:0,spin:0,lean:0,bounce:0,braking:false,dirty:false,model:fleet271.length%6})
  n.speed=n.speed||0;n.yaw=n.yaw||0
  if(!n.auto)n.speed=0
  fleet271.push(n);fleetIndex271.set(id,n);nextScan271=0;return n
}
function syncVehicle271(){
  if(!active271||!Number.isFinite(car.x))return
  active271.x=car.x;active271.z=car.z;active271.yaw=car.yaw
  active271.speed=onFoot?0:car.speed;active271.spin=car.spin;active271.steer=car.steer
}
function storeFleet271(){
  if(!fleet271.length)return
  syncVehicle271()
  const rows=[]
  for(const v of fleet271)if(v.dirty||v.crashes||v.brokenAt||v.loan){
    rows.push({id:v.id,kind:v.kind,x:v.x,z:v.z,yaw:v.yaw,crashes:v.crashes,brokenAt:v.brokenAt,auto:!!v.auto,loan:!!v.loan})
  }
  save('vehicles.271',{v:1,rows,parkedHome:!!(primary271.dirty&&(active271!==primary271||onFoot||primary271.brokenAt))})
  saveDue271=Date.now()+2500
}
function restoreFleet271(data,spawn){
  if(data?.v!==1||!Array.isArray(data.rows))return
  const prior=new Set(),now=Date.now()
  for(const a of data.rows.slice(0,1200)){
    if(!a||typeof a.id!=='string'||prior.has(a.id)||![a.x,a.z,a.yaw,a.brokenAt].every(Number.isFinite)
      ||a.x<=ext[0]||a.x>=ext[1]||a.z<=ext[2]||a.z>=ext[3]||Math.abs(a.yaw)>20||!Number.isInteger(a.crashes)||a.crashes<0||a.crashes>CRASH_BROKEN
      ||a.brokenAt<0||a.brokenAt>now||!!a.brokenAt!==(a.crashes===CRASH_BROKEN))continue
    if(a.id.length>20||insidePoly(a.x,a.z,geo.water))continue
    let n=fleetIndex271.get(a.id)
    if(!n&&a.loan===true&&/^loan[0-9]{1,5}$/.test(a.id)&&a.kind==='rickshaw'){
      n=addVehicle271({loan:true},a.kind,a.id);loan271=Math.max(loan271,Number(a.id.slice(4)))
    }
    if(!n||n.kind!==a.kind)continue
    if(spawn&&n.kind==='cycle'&&hypot(a.x-spawn.x,a.z-spawn.z)<7)continue
    prior.add(a.id)
    Object.assign(n,{x:a.x,z:a.z,yaw:a.yaw,crashes:a.crashes,brokenAt:a.brokenAt,dirty:true,speed:0,auto:false})
    if(n.brokenAt&&now-n.brokenAt>=REPAIR_MS)n.brokenAt=n.crashes=0
  }
  nextScan271=0
}
function repairFleet271(now=Date.now()){
  let changed=false
  for(const v of fleet271)if(v.brokenAt&&now-v.brokenAt>=REPAIR_MS){
    v.brokenAt=0;v.crashes=0;v.dirty=true;v.speed=0;v.auto=false;changed=true
  }
  if(changed)storeFleet271()
  lastRepair271=now;return changed
}
function protectedView271(x,z){
  const dx=x-quadOrigin[0],dz=z-quadOrigin[1],u=dx*C(lawnAngle)+dz*S(lawnAngle),v=dz*C(lawnAngle)-dx*S(lawnAngle)
  return u> -102&&u<33.6&&v< -3.1&&v> -50.6
}
function initFleet271(){
  primary271=addVehicle271({x:targets[48].x,z:targets[48].z,yaw:targets[48].yaw},'rickshaw','home')
  const home=targets[48],spawnX=home.x-1.58*C(home.yaw),spawnZ=home.z-1.58*S(home.yaw)
  for(let i=0;i<planned271.length;i++){
    const [kind,x,z,yaw]=planned271[i]
    addVehicle271({x,z,yaw},kind,'bay'+i)
  }
  for(const [i,b] of cycles270.entries()){
    const clear=(x,z)=>hypot(x-spawnX,z-spawnZ)>7&&!protectedView271(x,z)&&roomAt(x,z,.96)&&!fleet271.some(v=>hypot(x-v.x,z-v.z)<2.61)&&
      !nearby(x,z).some(p=>p.L&&roadDist(x,z,p)<Math.max(p.w||0,1.7)+1.42)&&targets.every(o=>hypot(o.x-x,o.z-z)>4.2)
    if(!clear(b.x,b.z))for(let k=0;k<900;k++){
      const r=2+1.5*Math.sqrt(k),x=b.x+r*C(2.4*k),z=b.z+r*S(2.4*k)
      if(clear(x,z)){b.x=x;b.z=z;break}
    }
    addVehicle271(b,'cycle','cycle'+i)
  }
  for(const [i,a] of traffic.entries()){
    const next=a.route[(a.idx+(a.lane>0?1:a.route.length-1))%a.route.length]
    a.yaw=Math.atan2(next.x-a.x,a.z-next.z)
    a.x-=C(a.yaw)*1.15;a.z-=S(a.yaw)*1.15;a.auto=true
    addVehicle271(a,'car','road'+i)
  }
  // Choose empty parking bays independent of proposed drive routes and stops.
  for(const [j,id] of [48,19,44,11,8,56,49,0,60,36,57,26,9,21].entries()){
    const base=targets[id].freeRoam||targets[id],a=base.yaw||0
    for(let side of [-1,1]){
      for(let k=0;k<120;k++){
        const t=a+k*2.39996,r=6+Math.sqrt(k)*1.41,x=base.x+r*S(t),z=base.z-r*C(t)
        if(protectedView271(x,z)||!roomAt(x,z,2.18)||fleet271.some(q=>hypot(q.x-x,q.z-z)<4.3)||targets.some(q=>hypot(q.x-x,q.z-z)<5.7)
          ||nearby(x,z).some(p=>p.L&&!p.kind&&roadDist(x,z,p)<p.w+2.45)
          ||spots270.some(q=>hypot(q.x-x,q.z-z)<3.22)||Math.abs(grade(x,z,a,2))>.09)continue
        const kind=side===-1?'rickshaw':j%2?'bike':'car'
        lots271.push({x,z,yaw:a,id})
        addVehicle271({x,z,yaw:a},kind,'lot'+id+'-'+side);break
      }
    }
  }
  trafficRegistry271=traffic.slice()
  const data=read('vehicles.271',null)
  restoreFleet271(data,{x:spawnX,z:spawnZ})
  if(primary271.dirty&&!primary271.brokenAt&&data?.parkedHome)primary271.preserve=true
}
function loanVehicle271(p){
  return addVehicle271({x:p.x,z:p.z,yaw:p.yaw,loan:true,dirty:true},'rickshaw','loan'+(++loan271))
}
function replenish271(){
  let available=0
  const ref=onFoot?player:car
  for(const site of lots271)if(fleet271.some(v=>v!==active271&&!v.brokenAt&&!v.auto&&dist(v,site)<2.1))available++
  if(available>=Math.min(8,lots271.length))return
  for(const site of lots271){
    if(dist(site,ref)<45||fleet271.some(n=>dist(site,n)<4.6))continue
    const spare=fleet271.find(q=>q.loan&&q!==active271&&!q.brokenAt&&dist(q,ref)>110&&!lots271.some(p=>dist(p,q)<3.1))
    if(spare){Object.assign(spare,{x:site.x,z:site.z,yaw:site.yaw});nextScan271=0}
    else loanVehicle271(site)
    storeFleet271();break
  }
}
function startVehicle271(){
  repairFleet271()
  active271=primary271.brokenAt||primary271.preserve
    ?fleet271.find(n=>n.loan&&!n.brokenAt&&!n.preserve)||loanVehicle271(car)
    :primary271
  active271.dirty=true;contact271=false;nextScan271=0
}
function localFleet271(ref,r,includeActive=false){
  if(playing>=nextScan271||nextScan271>playing+.41||Math.abs(ref.x-anchorX271)>6||Math.abs(ref.z-anchorZ271)>6){
    nearVehicles271.length=0;anchorX271=ref.x;anchorZ271=ref.z;nextScan271=playing+.35
    for(const n of fleet271)if(Math.abs(ref.x-n.x)<28&&Math.abs(ref.z-n.z)<28&&(!n.auto||trafficEnabled))nearVehicles271.push(n)
  }
  const a=[]
  if(includeActive&&active271&&dist(ref,car)<r){syncVehicle271();a.push(active271)}
  for(const n of nearVehicles271)if(n!==active271&&(!n.auto||trafficEnabled)&&Math.abs(n.x-ref.x)<r&&Math.abs(n.z-ref.z)<r)a.push(n)
  return a
}
function cameraBlocked271(x,z,y){
  if(y-groundY(x,z)>2.29)return false
  for(const n of nearVehicles271){
    if((n===active271&&!onFoot)||(n.auto&&!trafficEnabled)||Math.abs(x-n.x)>3.2||Math.abs(z-n.z)>3.2)continue
    if(y-groundY(n.x,n.z)<(n.kind==='rickshaw'?2.25:1.77)&&vehicleDistance271(n,x,z)<.31)return true
  }
  return false
}
function vehicleDistance271(n,x,z){
  const cfg=config271(n),dx=x-n.x,dz=z-n.z,t=clamp(dx*S(n.yaw)-dz*C(n.yaw),cfg.discs[0],cfg.discs.at(-1))
  return hypot(dx-S(n.yaw)*t,dz+C(n.yaw)*t)-cfg.radius
}
function safeDoor271(carPos,heading,record,force=false){
  const cfg=config271(record),side=cfg.radius+.69,ends=cfg.discs.at(-1)+cfg.radius+.69
  const exits=[[-side,0],[side,0],[-side,-.58],[side,-.58],[-side,.62],[side,.62],[0,-ends],[0,ends]]
  if(force)for(let i=0;i<80;i++){const t=2.399*i,r=1.75+.046*i;exits.push([C(t)*r,S(t)*r])}
  for(const [u,w] of exits){
    const x=carPos.x+C(heading)*u+S(heading)*w,z=carPos.z+S(heading)*u-C(heading)*w
    if(!roomAt(x,z,.39)||vehicleDistance271({...carPos,kind:record?.kind},x,z)<.39)continue
    if(crowd.some(n=>hypot(n.x-x,n.z-z)<.75)||localFleet271(carPos,9).some(v=>v!==record&&vehicleDistance271(v,x,z)<.45))continue
    let clear=true
    for(let k=.25;k<1;k+=.16)if(blocked(mix(carPos.x,x,k),mix(carPos.z,z,k),.19)){clear=false;break}
    if(clear)return [x,z]
  }
  return null
}
function clearSeat271(){
  const arrows=[...physicalKeys].filter(k=>k==='ArrowLeft'||k==='ArrowRight')
  clearInput()
  for(const key of arrows)physicalKeys.add(key)
}
function leaveVehicle271(force=false){
  if(onFoot||!started||!active271)return
  if(!force&&Math.abs(car.speed)>1.5)return toast('Slow down to step out.',1.5)
  const door=safeDoor271(car,car.yaw,active271,force)
  if(!door&&!force){toast('Leave a little space beside the vehicle.');return}
  const [px,pz]=door||safeFoot271(car)
  car.speed=0;car.steer=0;car.braking=false;isBoosting=false;active271.dirty=true;syncVehicle271()
  const a=car.yaw,side=Math.sign((px-car.x)*C(a)+(pz-car.z)*S(a))
  life.enter={x:mix(car.x,px,.45),z:mix(car.z,pz,.45),side,at:t}
  onFoot=true;document.body.classList.add('foot');roadCamera(false);inside=aerial=false;clearSeat271()
  if(life.trip?.aboard)finishJourney(false)
  Object.assign(player,{x:px,z:pz,y:playerGroundY(px,pz,groundY(px,pz)),yaw:a,vx:0,vy:0,vz:0,speed:0,grounded:true,flying:false,
    stride:0,lastStep:0,lean:0,turnLean:0,landingDip:0,onLadder:false,ladder:null,sitting:false,bench:null,nearLadder:null,nearCar:true})
  camYaw=a;camDrag=0;camTilt=.06;camHoldUntil=0;camVelX=0;nextScan271=0;life.focus=null;life.nextAction=performance.now()+400
  if(!force)fx(190,125,.09,.04,'triangle')
  else{toastFor=0;report=''}
  storeFleet271();hud()
}
function safeFoot271(p){
  for(let i=1;i<410;i++){
    const r=2.4+Math.sqrt(i)*.48,x=p.x+S(i*2.4)*r,z=p.z+C(i*2.4)*r
    if(roomAt(x,z,.46)&&!fleet271.some(n=>vehicleDistance271(n,x,z)<.45)&&!crowd.some(n=>hypot(n.x-x,n.z-z)<.74))return [x,z]
  }
  return player.lastClear271||[p.lastSafe?.x??p.x,p.lastSafe?.z??p.z]
}
function takeVehicle271(n){
  if(!onFoot||!n||n.brokenAt||Math.abs(n.speed)>.7||dist(n,player)>3.33||player.onLadder||life.game)return
  if(life.trip?.ride&&n.kind!=='rickshaw')finishJourney(false)
  if(player.sitting)toggleSit()
  player.flying=false
  syncVehicle271()
  if(active271)active271.dirty=true
  active271=n;n.preserve=false;n.auto=false;n.dirty=true;n.speed=0;n.steer=0;contact271=false
  Object.assign(car,{x:n.x,z:n.z,yaw:n.yaw,speed:0,spin:n.spin||0,lean:0,steer:0,bounce:0,braking:false,gear:1,manualReverse:false,lock:0,
    surface:surface(n.x,n.z),lastSafe:{x:n.x,z:n.z,yaw:n.yaw}})
  onFoot=false;life.enter=life.focus=null;life.nextAction=performance.now()+400;document.body.classList.remove('foot')
  inside=aerial=false;roadCamera(false);clearSeat271();camYaw=car.yaw;camDrag=camTilt=0;camVelX=0;camHoldUntil=0
  history=[];hitID=null;clearTime=0;nextScan271=0;routeNext=0;storeFleet271();hud()
}
function impact271(v,normal){
  if(!v||v.brokenAt||normal<MIN_CRASH_SPEED)return false
  v.crashes++;v.dirty=true
  if(v===active271){car.hits++;car.clean=0;shake=.13;car.lock=.28}
  if(v.crashes>=CRASH_BROKEN){
    v.brokenAt=Date.now();v.speed=0;v.auto=false
    if(v===active271){car.speed=0;leaveVehicle271(true)}
  }
  storeFleet271();return true
}
function fleetContact271(x,z,r){
  let norm=0,obj=null
  for(const v of nearVehicles271){
    if(v===active271||v.auto&&!trafficEnabled||Math.abs(x-v.x)>4||Math.abs(z-v.z)>4)continue
    const cfg=config271(v),a=v.yaw,k=clamp((x-v.x)*S(a)-(z-v.z)*C(a),cfg.discs[0],cfg.discs.at(-1))
    const dx=x-v.x-k*S(a),dz=z-v.z+k*C(a),len=hypot(dx,dz)||.0001,depth=cfg.radius+r-len
    if(depth<=0)continue
    const nx=dx/len,nz=dz/len
    car.x+=nx*(depth+.001);car.z+=nz*(depth+.001)
    const impact=Math.max(0,-(S(car.yaw)*nx-C(car.yaw)*nz)*car.speed)
    if(!obj||impact>norm){norm=impact;obj=v}
  }
  return obj&&{obj,norm}
}
function fleetTick271(){
  if(!active271)return
  const now=Date.now()
  if(Math.abs(now-lastRepair271)>800)repairFleet271(now)
  if(playing>=stockClock271||stockClock271>playing+5){stockClock271=playing+4;replenish271()}
  if(!onFoot&&(now>=saveDue271||saveDue271>now+3000))storeFleet271()
}
function peopleContact271(p,oldX,oldZ){
  const near=localFleet271(p,4,true)
  function push(x,z,r){
    const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz)
    if(d>=r)return
    const a=d>.001?Math.atan2(dz,dx):p.yaw+PI
    p.x=x+C(a)*(r+.002);p.z=z+S(a)*(r+.002)
  }
  for(const v of near){
    if(Math.abs(p.y-groundY(v.x,v.z))>1.94)continue
    const cfg=config271(v),a=v.yaw,k=clamp((p.x-v.x)*S(a)-(p.z-v.z)*C(a),cfg.discs[0],cfg.discs.at(-1))
    push(v.x+S(a)*k,v.z-C(a)*k,.34+cfg.radius)
  }
  for(const n of crowd)if(Math.abs(n.x-p.x)<.8&&Math.abs(n.z-p.z)<.8&&daylight270(n)&&!n.bench&&Math.abs(p.y-groundY(n.x,n.z))<1.85)push(n.x,n.z,.585)
  if(nearby(p.x,p.z).some(o=>o.kind&&!o.vehicleOnly&&!(o.skySupport271&&p.y>o.skySupport271-.69)&&!(o.skySide&&p.y>skyFloor-.6)&&p.y<terrainAt(o.x,o.z)+(o.h||2)&&separation(p.x,p.z,o)<.297)){
    p.x=oldX;p.z=oldZ
  }else if(p.grounded&&playing-(p.safeTime271||-2)>.45){p.lastClear271=[p.x,p.z];p.safeTime271=playing}
}
// Reuse a conservative square for every sample along a car's braking corridor.
const corridorCars=[],corridorPeople=[]
let trafficStep=0
function updateTraffic(dt){
  if(!trafficEnabled)return
  const ref=onFoot?player:car
  trafficStep++
  for(let index=0;index<traffic.length;index++){
    const a=traffic[index]
    if(!a.auto||a.brokenAt||a===active271)continue
    const distance2=(ref.x-a.x)**2+(ref.z-a.z)**2
    if(distance2>184*184){a.sensed=false;continue}
    const n=a.route.length,j=(a.idx+(a.lane>0?1:n-1))%n,q=a.route[j],src=a.route[a.idx]
    const yaw=Math.atan2(q.x-src.x,src.z-q.z),x=q.x-C(yaw)*1.15,z=q.z-S(yaw)*1.15
    if(hypot(x-a.x,z-a.z)<1.15){a.idx=j;continue}
    const turn=angle(Math.atan2(x-a.x,a.z-z)-a.yaw)
    a.steer=clamp(turn,-.49,.49);a.yaw=angle(a.yaw+clamp(turn,-dt*1.6,dt*1.6))
    // Stagger distant sensing only. Motion and steering keep the original timestep.
    let stop=a.braking
    if(!a.sensed||distance2<55*55||(trafficStep+index)%(distance2<115*115?2:4)===0){
      stop=false;a.sensed=true
      const ahead=3.2+a.speed*.98
      corridorCars.length=corridorPeople.length=0
      for(const o of fleet271)if(o!==a&&o!==active271&&!o.auto&&Math.abs(o.x-a.x)<ahead+4&&Math.abs(o.z-a.z)<ahead+4)corridorCars.push(o)
      for(const o of crowd)if(!o.bench&&Math.abs(o.x-a.x)<ahead+2&&Math.abs(o.z-a.z)<ahead+2)corridorPeople.push(o)
      for(let d=1.1;d<ahead+.6;d+=.65){
        const px=a.x+S(a.yaw)*d,pz=a.z-C(a.yaw)*d
        if(blocked(px,pz,.94)||hypot(px-car.x,pz-car.z)<2.46||onFoot&&hypot(px-player.x,pz-player.z)<1.68||
          traffic.some(o=>o!==a&&o.auto&&hypot(px-o.x,pz-o.z)<2.29)||corridorCars.some(o=>Math.abs(o.x-px)<3&&Math.abs(o.z-pz)<3&&vehicleDistance271(o,px,pz)<.99)
          ||corridorPeople.some(o=>(o.x-px)**2+(o.z-pz)**2<1.44)){stop=true;break}
      }
    }
    a.braking=stop;a.speed=stop?Math.max(0,a.speed-11*dt):Math.min(a.baseSpeed,a.speed+2.4*dt)
    const dx=a.speed*dt*S(a.yaw),dz=-a.speed*dt*C(a.yaw)
    if(stop&&a.speed<.26||hypot(a.x+dx-ref.x,a.z+dz-ref.z)<(onFoot?2.87:4.25)){a.speed=0;continue}
    a.x+=dx;a.z+=dz;a.spin+=a.speed*dt/.326
  }
}
const colours271=['#a03435','#eee9d9','#315774','#b8bfc4','#265d59','#d79839']
const shells271=colours271.map((c,i)=>mesh(()=>{
  shell271(geoFrame(0,0,0),0,c)
  for(const k of [-1,1]){
    box(.526*k,.643,-1.932,.366,.148,.037,'#253446',8)
    box(.526*k,.657,-1.958,.318,.087,.018,'#d6eded',9)
    box(.642*k,.762,1.843,.297,.15,.025,'#991d30')
    box(.789*k,.648,-1.714,.052,.086,.117,'#dd8a29')
    box(.865*k,1.054,-.72,.038,.026,.221,'#232830')
  }
  box(0,.723,-1.914,.087,.061,.039,'#adb8be',8)
  box(0,.335,-1.94,1.328,.073,.065,'#303741')
  box(0,.294,1.827,1.29,.077,.098,'#272f36')
  if(i%3===1){
    for(const k of [-1,1])box(k*.57,1.586,.42,.054,.064,1.21,'#434750',8)
    box(0,1.30,1.462,1.27,.059,.235,c,8)
  }else if(i%3===2){
    box(0,1.557,.37,1.01,.039,.836,'#243947',9)
    box(0,1.045,1.672,1.48,.054,.225,c,8)
    for(const k of [-1,1])box(k*.577,.968,1.635,.083,.154,.115,'#353a3f')
  }
}))
const scooter271=mesh(()=>{
  const a=0,m=geoFrame(0,0,0),body='#2b6894'
          for (let v of [-.7, .69]) {
      tube(m(-.082, v, .428), m(.083, v, .428), .297, '#22242a', 0, 12)
      tube(m(-.09, v, .428), m(.093, v, .428), .173, '#9b9891', 8, 9)
    }
    box(...m(0, .43, .82), .52, .53, .87, body, 9, a)
    box(...m(0, .32, 1.097), .56, .15, .948, '#312c2a', 0, a)
    box(...m(0, -.07, .529), .487, .159, .966, '#363c41', 8, a)
    tube(m(0, -.691, .41), m(0, -.43, 1.51), .104, '#33393c', 8, 7)
    box(...m(0, -.62, .885), .43, .51, .24, body, 9, a)
    tube(m(-.39, -.436, 1.42), m(.39, -.436, 1.42), .046, '#262327', 0, 7)
    box(...m(0, -.469, 1.386), .438, .229, .257, body, 9, a)
    box(...m(0, -.616, 1.391), .301, .159, .076, '#ede5d4', 8, a)
    for (let k of [-1, 1]) {
      tube(m(k * .249, -.438, 1.432), m(k * .409, -.453, 1.686), .015, '#252429', 0, 4)
      box(...m(k * .407, -.473, 1.69), .154, .116, .05, '#2b2825', 8, a)
    }

})
const crank271=mesh(()=>{
  for(const side of [-1,1]){
    tube([side*.071,.0,0],[side*.083,-side*.157,0],.015,'#48494b',8,5)
    tube([side*.071,-side*.157,0],[side*.155,-side*.157,0],.027,'#282b2d',0,5)
  }
})
const tire271=mesh(()=>{
  tube([-.096,0,0],[.096,0,0],.327,'#212127',0,18)
  tube([-.101,0,0],[.101,0,0],.226,'#bbc4cc',8,16)
  tube([-.104,0,0],[.104,0,0],.189,'#303441',0,16)
  for(let j=0;j<6;j++){
    const a=j*PI/3
    for(const k of [-1,1])tube([k*.109,0,0],[k*.109,.18*S(a),.18*C(a)],.021,'#c6cace',8,5)
  }
})
// Beyond spoke visibility, draw all four tires and hubs in one submission.
const parkedWheels271=mesh(()=>{
  for(const s of [-1,1])for(const z of [-1.166,1.13]){
    rod([s*.72,.331,z],[s*.91,.331,z],.327,'#212127',0,12)
    rod([s*.91,.331,z],[s*.92,.331,z],.19,'#9ca4ad',8,10)
  }
})
const distantRickshaw271=mesh(()=>{
  box(0,.42,.1,1.19,.16,2.16,enamel,9)
  box(0,.7,-1.04,.92,.46,.18,enamel,9)
  box(0,.78,.92,1.16,.61,.54,enamel,9)
  box(0,.91,-.16,.84,.19,.52,seat)
  box(0,1.9,.14,1.25,.11,2.19,enamel,9)
  for(const s of [-1,1]){
    rod([s*.44,.9,-1.1],[s*.49,1.9,-.82],.04,enamel,9,5)
    for(const z of [.12,1.16])box(s*.57,1.18,z,.06,1.38,.06,enamel,9)
    rod([s*.46,.27,.82],[s*.63,.27,.82],.28,rubber,0,10)
  }
  rod([-.08,.27,-1.09],[.08,.27,-1.09],.28,rubber,0,10)
})
const brake271=mesh(()=>{for(let k of [-1,1])box(k*.628,.779,1.862,.256,.166,.037,'#ff3d23',6)})
const signal271=mesh(()=>{box(0,.741,1.861,.112,.11,.044,'#ffb31e',6);box(0,.638,-1.93,.113,.101,.056,'#ffae27',6)})
const beams271=mesh(()=>{for(const k of [-1,1])box(k*.525,.665,-1.975,.35,.141,.034,'#fffce4',6)})
const dash271=mesh(()=>{
  box(0,.888,-.97,1.63,.26,.53,'#222a30');box(0,1.02,-.98,1.55,.024,.47,'#353941')
  for(let j=0;j<24;j++){
    const p=i=>[S(i*PI/12)*.193,.96+C(i*PI/12)*.193,-.706]
    tube(p(j),p(j+1),.022,'#21242b',0,6)
  }
  box(0,.966,-.71,.361,.049,.049,'#434c54',8)
})
function size271(tr,w,h,l){
  const m=tr.slice()
  for(let k=0;k<3;k++){m[k]*=w;m[k+4]*=h;m[k+8]*=l}
  return m
}
function vehicle(p,tm,interior=false,hideDriver=false){
  if(!started||!active271||active271.kind==='rickshaw')return rickshaw271(p,tm,interior,hideDriver)
  drawUnit271(active271,p,tm,interior,hideDriver,0)
}
function drawUnit271(n,p,tm,interior,parked,d){
  const {x,z,yaw}=p,tilt=Math.atan(grade(x,z,yaw,1.12)),y=groundY(x,z)+.062
  const tr=pose(x,y,z,yaw,tilt,p.lean||0)
  if(interior){if(n.kind==='car')draw(dash271,tr);return}
  if(n.kind==='rickshaw'){
    if(d<44*graphics.detail)return rickshaw271(p,tm,false,true)
    const theme=carThemes[paintIdx]||carThemes[0]
    gl.uniform1f(mat.uPaintMode,1);gl.uniform3fv(mat.uBodyTint,theme.body);gl.uniform3fv(mat.uAccentTint,theme.accent)
    draw(distantRickshaw271,tr)
    gl.uniform1f(mat.uPaintMode,0);return
  }
  if(n.kind==='cycle'||n.kind==='bike'){
    if(n.kind==='cycle'){
      draw(cycleMesh270,tr)
      if(d<12)draw(crank271,pose(...local(tr,[0,.335,0]),yaw,p.spin))
      if(d<34)for(const side of [-1,1])draw(rim270,pose(...local(tr,[0,.338,side*.55]),yaw+(side<0?p.steer:0),-p.spin))
    }else draw(scooter271,tr)
    if(!parked){
      const motor=n.kind==='bike',hip=local(tr,[0,motor?.224:.028,.15])
      student(life.avatar,...hip,yaw,tm,motor?0:p.spin,Math.abs(p.speed),{cycle:true,motor,noShadow:true})
    }
    return
  }
  if(d>(quality==='Low'?27:44)){
    gl.uniform1f(mat.uPaintMode,2);gl.uniform3fv(mat.uBodyTint,n.tint||carThemes[n.model%carThemes.length].body)
    draw(aiBodyMesh,tr)
    gl.uniform1f(mat.uPaintMode,0);return
  }
  const k=n.model%3,scale=[.926,1.043,1][k],m=size271(tr,1,[.945,1.07,1][k],scale)
  draw(shells271[n.model],m)
  if(d<28)draw(dogShadow,size271(pose(x,y-.038,z,yaw,tilt),2.85,1,2.93))
  if(d>16*graphics.detail)draw(parkedWheels271,size271(tr,1,1,scale))
  else for(const side of [-1,1])for(const axle of [-1.166,1.13])
    draw(tire271,pose(...local(tr,[side*.813,.331,axle*scale]),yaw+(axle<0?p.steer:0),-p.spin))
  if(p.braking||n.brokenAt)draw(brake271,m)
  if(tod!==0&&(!parked||n.auto))draw(beams271,m)
  if(Math.abs(p.steer)>.164&&Math.floor(tm*2.88)%2)draw(signal271,size271(pose(...local(tr,[.729*Math.sign(p.steer),0,0]),yaw,tilt),1,1,scale))
}
function drawTraffic(){
  const eye=camera.eye,low=quality==='Low'
  let distant=0
  for(const n of fleet271){
    if(n===active271||n.auto&&!trafficEnabled||!started&&n===primary271)continue
    const dx=n.x-eye[0],dz=n.z-eye[2],d=dx*dx+dz*dz
    if(d>(low?6724:22500)||!inView(n.x,groundY(n.x,n.z)+1,n.z,3,2,3))continue
    if((n.kind==='cycle'||n.kind==='bike')&&d>(low?380:1120)||d>1936&&++distant>(low?8:22))continue
    drawUnit271(n,n,t,false,true,Math.sqrt(d))
  }
}

