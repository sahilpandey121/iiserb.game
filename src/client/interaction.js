function aimed271(n,range,view=camYaw+camDrag){
  const dx=n.x-player.x,dz=n.z-player.z
  if(Math.abs(dx)>range||Math.abs(dz)>range)return Infinity
  const q=hypot(dx,dz)
  if(player.speed>.55)view=player.yaw
  if(q>range||q>.16&&(dx*S(view)-dz*C(view))<q*.39)return Infinity
  const y=groundY(n.x,n.z)
  if(Math.abs(player.y-y)>1.72)return Infinity
  for(let i=.22;i<q-.28;i+=.32){
    const x=player.x+i*dx/q,z=player.z+i*dz/q
    if(nearby(x,z).some(o=>o.kind&&!o.vehicleOnly&&o.h>.76&&separation(x,z,o)<.06))return Infinity
  }
  return q
}
function nearest270(){
  if(phase!=='play'||!started||aerial||roadView||life.game)return null
  if(!onFoot){
    if(Math.abs(car.speed)>.85)return null
    const hail=nearRide271()
    return hail||{label:'Exit vehicle',type:'exit',n:active271}
  }
  if(player.onLadder||!player.grounded||player.sitting)return null
  let best=null,d=Infinity
  const check=(n,type,label,r)=>{
    const q=aimed271(n,r)
    if(q<d){d=q;best={type,label,n}}
  }
  for(const n of localFleet271(player,4.1,true)){
    if(n.brokenAt||Math.abs(n.speed||0)>.7)continue
    check(n,'enter','Enter vehicle',n.kind==='car'?3.1:n.kind==='rickshaw'?2.73:2.13)
  }
  if(mode!==1)return best
  aroundActors270(t,player)
  for(const n of dogs270){
    if(n.mode==='home')settleDog(n,t)
    check(n,'dog','Meet dog',2.44)
  }
  for(const n of crowd){
    if(!daylight270(n)&&life.trip?.npc!==n||life.trip?.npc===n&&life.trip.aboard)continue
    check(n,'talk',life.trip?.npc===n?'Trip':'Talk',2.42)
  }
  for(const n of spots270){
    if(n.type==='cycle'||n.type==='sport'&&life.trip)continue
    check(n,n.type,n.type==='sport'?(n.hoop?'Play basketball':'Play football'):n.name,n.type==='sport'?1.86:Math.min(3.35,n.r))
  }
  return best
}
function interact270(){
  if(phase!=='play'||life.game||!life.focus||performance.now()<life.nextAction||$('lifePrompt').classList.contains('hidden')||$('do270').classList.contains('hidden'))return
  const ctx=nearest270()
  if(!ctx||ctx.type!==life.focus.type||ctx.n!==life.focus.n){hud270();return}
  life.nextAction=performance.now()+400;life.focus=null
  const {type,n}=ctx
  if(type==='enter')takeVehicle271(n)
  else if(type==='exit')toggleFoot()
  else if(type==='hail')offerRide271(n)
  else if(type==='dog')dogPanel(n)
  else if(type==='talk')talk270(n)
  else if(type==='shop')shop270(n)
  else if(type==='board')campusCard270(true)
  else if(type==='stone')panel270('LIBRARY FORECOURT','Facing the lawn','Turn left through the white pillars and follow the gallery to the steps down to LHC Lawn.',[['Look left',()=>{camYaw=lawnAngle-PI/2;camDrag=0;inside=true}],['Face the entrance',()=>{camYaw=lawnAngle+PI;camDrag=0;inside=true}]])
  else if(type==='sport')panel270('FIVE SHOTS',n.name,'Press Space or tap when the pointer is inside the green band. Each successful shot earns five credits.',[['Start practice',()=>{if(aimed271(n,1.86)<Infinity)startSport(n)}]])
  if(phase==='play')hud270()
}
function placePrompt271(){
  const el=$('lifePrompt')
  if(!pads){if(el.dataset.last271){el.style.left=el.style.bottom=el.dataset.last271=''}return}
  if(!el.getBoundingClientRect||typeof HTMLElement==='undefined')return
  const key=[innerWidth,innerHeight,$('do270').textContent,!!life.trip,!!life.game,onFoot,$('call270').classList.contains('hidden')].join('/')
  if(el.dataset.last271===key)return
  el.dataset.last271=key
  const blocks=['panel','joyZone','footActions','hint','miniBtn','stepBtn','hornHudBtn'].map(id=>$(id)?.getBoundingClientRect()).filter(b=>b&&b.width>0&&b.height>0)
  for(const b of document.querySelectorAll('#pads .steering button,#pads .pedals button,#pads .aux button')){
    const r=b.getBoundingClientRect();if(r.width&&r.height)blocks.push(r)
  }
  const w=el.offsetWidth,h=el.offsetHeight
  for(const y of [.77,.66,.56,.46,.35,.26,.87,.19])for(const x of [.5,.44,.56,.38,.62]){
    const cx=innerWidth*x,cy=innerHeight*y
    if(cx-w/2<4||cx+w/2>innerWidth-4||cy-h/2<24)continue
    if(blocks.some(b=>cx+w/2+6>b.left&&cx-w/2-6<b.right&&cy+h/2+6>b.top&&cy-h/2-6<b.bottom))continue
    el.style.left=cx+'px';el.style.bottom=(innerHeight-cy-h/2)+'px';return
  }
}
function hud270(){
  const can=started&&phase==='play'&&!aerial&&!roadView, g=can&&life.game
  const p=can?nearest270():null;life.focus=p
  const whistle=can&&mode===1&&onFoot&&!player.sitting&&!player.onLadder&&!g&&!!nearDog270(26)
  const end=can&&!!(life.trip||g)
  show('lifePrompt',!!(p||g||whistle||end))
  if(!can)return
  show('do270',!!(p||g))
  if(p)label('do270',(pads?'':'E · ')+p.label)
  if(g)label('do270',g.shot?'In flight':(pads?'':'Space · ')+(g.p.hoop?'Shoot':'Kick'))
  show('call270',whistle);label('call270',pads?'Whistle':'X · Whistle')
  show('exit270',end);label('exit270',pads?'End':'Z · End');show('power270',!!g)
  if(g)$('needle270').style.left=(aim270(g)*100).toFixed(2)+'%'
  if(p||g||whistle||end)placePrompt271()
}
function resetLife270(full=false){
  cancelTicket(life.game||life.trip)
  if(life.trip){marker=null;nav=null;path=[]}
  life.dialog=life.enter=life.act=life.dog=life.throw=life.trip=life.game=null
  life.hail=null;life.nextHail=0;life.nextAction=0;life.focus=null
  life.sinceHorn=-10
  if(full){life.snack=0;}
  for(let n of dogs270){n.awake=n.happy=0;n.bondAt=-10;settleDog(n,t)}
  clearCrowd270()
}
function tickLife270(dt){
  if(mode!==1)return
  if(life.game)tickSport()
  if(life.trip)companion270(dt)
  updateHail271()
  tickDogs(dt)
}

const starts270=['avenue270','library270','ideation270']
function pickStudent(){
  life.preview=life.avatar;life.turn=0;life.wide=false;life.previewTime=t;life.startPlace=0
  transition('choose');paintPicker()
}
function paintPicker(){
  $('chooseMale').setAttribute('aria-pressed',String(!life.preview))
  $('chooseFemale').setAttribute('aria-pressed',String(!!life.preview))
  starts270.forEach((k,i)=>$(k).setAttribute('aria-pressed',String(i===life.startPlace)))
  show('where270',mode===1)
  label('see270',life.wide?'Close up':'Full body')
  label('pickText',mode===1&&life.startPlace?'Start walking':'Start '+names[mode])
  label('how270',mode!==1?'Choose Free roam for campus activities.':pads?'Drag to turn. Tap a prompt near a student or dog.':'Drag to turn. E to enter, exit or interact. X to whistle.')
}
function showStudent(){
  const ar=cvs.width/cvs.height,portrait=ar<1, fov=34*rad, dist=life.wide?(portrait?6.74:3.46):(portrait?3.05:1.87)
  const offset=portrait?0:.435*ar*dist*Math.tan(fov/2)
  const [x,z]=acad(1.8,-12), [cx,cz]=acad(1.8-offset,-12+dist)
  let y=groundY(x,z)+.14,h=y+(life.wide?.935:1.325)-(portrait?.45*dist*Math.tan(fov/2):0)
  const e=[cx,h+.055,cz],look=uni([S(lawnAngle),-.055/dist,-C(lawnAngle)])
  world(view(e,look,fov,ar,520),x,z,t)
  const elapsed=t-life.previewTime
  student(life.preview,x,y,z,lawnAngle+PI+life.turn+.137+.06*S(t*.83),t,0,0,{wave:S(PI*clamp((elapsed-.16)/1.86,0,1)),look:-.095})
}
function begin270(){
  if(phase!=='choose')return
  life.avatar=life.preview;save('life.avatar',life.avatar)
  const place=life.startPlace
  start()
  if(mode!==1||!place)return
  const p=targets[place===1?44:56]
  jumpTo(p);toggleFoot()
  const [x,z]=place===1?acad(0,-9.42):hutPoint(2.82,15.07),yaw=place===1?lawnAngle:dogHut.orient+PI
  if(!blocked(x,z,.355)){
    Object.assign(player,{x,z,y:playerGroundY(x,z,terrainAt(x,z)),yaw});camYaw=yaw
  }
  life.enter=null;inside=place===1;camTilt=.026;camDrag=0;helpTime=0
  toast(place===1?'Library steps  ·  Look left toward LHC Lawn':'Ideation Hut  ·  Approach a dog or whistle',2.4)
  hud()
}
function setPreview(k){life.preview=k;life.previewTime=t;life.turn=0;paintPicker()}
on('chooseMale',()=>setPreview(0));on('chooseFemale',()=>setPreview(1))
starts270.forEach((id,i)=>on(id,()=>{life.startPlace=i;paintPicker()}))
on('pickBack',home);on('pickGo',begin270);on('see270',()=>{life.wide=!life.wide;paintPicker()})
const turnPad=$('turn270')
turnPad.onpointerdown=e=>{safeCap(turnPad,e.pointerId);life.drag={id:e.pointerId,x:e.clientX,a:life.turn}}
turnPad.onpointermove=e=>{if(life.drag?.id===e.pointerId)life.turn=life.drag.a+(e.clientX-life.drag.x)*8/innerWidth}
turnPad.onpointerup=turnPad.onpointercancel=turnPad.onlostpointercapture=()=>life.drag=null
function endLifePanel(){
  if(phase!=='social')return
  life.dialog=null;life.nextAction=performance.now()+400;transition('play');acc=0;hud()
}
function chooseAction(i){
  const fn=life.dialog?.options[i]?.[1]
  if(!fn||phase!=='social')return
  endLifePanel();fn();hud()
}
function panel270(kicker,title,text,options,subject=null,kind=''){
  life.focus=null;life.dialog={subject,kind,options};$('talk270').classList.toggle('subtitle271',kind==='person')
  transition('social')
  label('kicker270',kicker);label('who270',title);label('say270',text)
  label('pocket270',credits270.coins+' credits  ·  '+todNames[tod]+(pads?'':'  ·  Esc to leave'))
  const grid=$('answers270');grid.replaceChildren()
  options.forEach(([text],i)=>{
    const b=document.createElement('button');b.textContent=(pads?'':(i+1)+'  ')+text
    b.onclick=()=>chooseAction(i);grid.appendChild(b)
  })
  $('end270').focus()
}
function showConversation(){
  const d=life.dialog,n=d.subject,ar=cvs.width/cvs.height
  if(!n||ar<1||d.kind==='person')return false
  const dog=d.kind==='dog', head=dog?.51:n.bench?1.12:1.29
  const a=Math.atan2(n.x-player.x,player.z-n.z), span=dog?1.98:2.02
  let u=span*.413*ar*Math.tan(25*rad)
  const g=[n.x+u*C(a),groundY(n.x,n.z)+head,n.z+u*S(a)]
  const e=[g[0]-span*S(a),g[1]+(dog?.55:.18),g[2]+span*C(a)]
  if(blocked(e[0],e[2],.1)){e[0]=player.x;e[2]=player.z}
  world(view(e,uni(sub(g,e)),50*rad,ar,430),n.x,n.z,t)
  streetLife(t,player);drawDogs(t,player)
  return true
}
function lifeKeys(k,e){
  if(phase==='choose'){
    if(!['Enter','Space','Escape','ArrowRight','ArrowLeft','KeyA','KeyD','KeyC'].includes(k))return true
    if((k==='Enter'||k==='Space')&&e.target?.tagName==='BUTTON'&&$('arrival270').contains?.(e.target))return true
    e.preventDefault();if(e.repeat)return true
    if(k==='Escape')home()
    else if(k==='Enter'||k==='Space')begin270()
    else if(k==='KeyC'){life.wide=!life.wide;paintPicker()}
    else setPreview(1-life.preview)
    return true
  }
  if(phase==='social'){
    if(k==='Escape'||k==='KeyE'){e.preventDefault();if(!e.repeat&&(k==='Escape'||performance.now()>=life.nextAction))endLifePanel()}
    else if(/^Digit[1-9]$/.test(k)){e.preventDefault();if(!e.repeat)chooseAction(+k.slice(-1)-1)}
    return true
  }
  if(phase!=='play')return false
  if(life.game && k==='Space'){e.preventDefault();if(!e.repeat)shoot270();return true}
  if(k==='KeyE'||k==='KeyX'||k==='KeyZ'&&(life.trip||life.game)){
    e.preventDefault();if(!e.repeat){if(k==='KeyE')interact270();else if(k==='KeyX')whistle270();else abandon270()}
    return true
  }
  return false
}
on('end270',endLifePanel);on('do270',()=>life.game?shoot270():interact270());on('call270',whistle270);on('exit270',abandon270)
