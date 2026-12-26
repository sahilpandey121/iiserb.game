function ink270(){return '#25272d'}
const rim270=mesh(()=>{
  chain3(Array.from({length:29},(_,i)=>[0,.316*C(i*TAU/28),.316*S(i*TAU/28)]),.023,ink270(),6)
  for(let j=0;j<12;j++)tube([0,0,0],[0,.31*C(j*PI/6),.31*S(j*PI/6)],.004,'#c3cacc',0,3)
})
const note270=mesh(()=>{
  for(let s of [-1,1])tube([s*.83,0,0],[s*.83,2.06,0],.046,'#253d47')
  box(0,1.39,0,1.85,1.15,.14,'#183f46')
  box(0,2,0,2.03,.096,.35,'#996344')
  for(let s of [-1,1])for(let j=0;j<3;j++){
    const x=.56*(j-1);box(x,1.396,s*.079,.447,.782,.021,['#fbce7e','#e9eedf','#ff9282'][j])
    box(x,1.571,s*.093,.32,.157,.01,'#305770')
    for(let l=0;l<5;l++)box(x,1.392-l*.066,s*.094,.3-(l%2)*.082,.015,.009,'#494746')
  }
})
const spots270=[],cycles270=[]
function addSite270([x,z],type,name,r=3.1,extra={}){
  const p={x,z,type,name,r,...extra};spots270.push(p);return p
}
function beside270(id,offset,type,name){
  const q=targets[id].freeRoam||targets[id],a=q.yaw||0
  let pt=around270(q.x+C(a)*offset,q.z+S(a)*offset,.54)
  if(!pt)return
  const p=addSite270(pt,type,name,3.16,{yaw:a,origin:pt,stop:id})
  if(type==='cycle')cycles270.push(p)
}
for(const i of [34,48,44,19,56,49,8,11,60,26,24])beside270(i,-4.97,'cycle','Borrow cycle')
for(const i of [10,48,19,8,57,34])beside270(i,5.9,'board','Notice board')
addSite270(acad(-6.95,-12.81),'board','Notice board',3.2,{yaw:lawnAngle,stop:44})
addSite270(acad(0,-16.9),'stone','Library stone',3.28)
const shops270=[
  [localFace(coffeeFront).point(-23.55,13.05),'Café Coffee Day','Cold coffee','Sandwich',8.4],
  [localFace(viewsAt.get(137)).point(0,4.51),'Shopping Complex','Lassi','Samosa',10.1],
  [hutPoint(-6.45,.1),'Indian Spices','Masala chai','Poha',5.6],
  [hutPoint(0,7.88),'Ideation Hut','Lemon tea','Sandwich',3.76],
  [outside(72,-3),'Gate stalls','Cutting chai','Kachori',8.2],
  [outside(72,-19),'Bhouri snacks','Chai','Pakora',7.25],
  [outside(72,13),'Gate stalls','Nimbu pani','Poha',7.2]]
for(let [pos,name,drink,food,r] of shops270)addSite270(pos,'shop',name,r,{drink,food})
for(let s of [-1,1]){
  addSite270(lifeCourt(0,6.64*s),'sport','Free throws',6.12,{hoop:true,goal:lifeCourt(0,10.205*s),s})
  addSite270(lifePitch(0,25*s),'sport','Penalty kicks',11.7,{hoop:false,goal:lifePitch(0,34*s),s})
}
function props270(tm,ref){
  for(const n of spots270){
    if(dist(n,ref)>47)continue
    if(n.type==='board')draw(note270,pose(n.x,groundY(n.x,n.z)+.05,n.z,n.yaw))
    if(n.type==='sport'&&!life.game)draw(balls270[n.hoop?1:2],pose(n.x,groundY(n.x,n.z)+(n.hoop?.227:.153),n.z))
  }
  const game=life.game
  if(!game)return
  const p=game.p, shot=game.shot
  const u=shot?clamp((playing-shot.at)/shot.duration,0,1):0
  const a=game.yaw,x=mix(p.x+S(a)*.42,p.goal[0]+C(a)*(shot?.miss||0),u),z=mix(p.z-C(a)*.42,p.goal[1]+S(a)*(shot?.miss||0),u)
  const y=mix(groundY(p.x,p.z)+(p.hoop?1.31:.157),groundY(...p.goal)+(p.hoop?3.05:.71),u)+4*u*(1-u)*(p.hoop?1.74:1.04)
  draw(balls270[p.hoop?1:2],pose(x,y,z,a,-u*6.2))
}
function startSport(p){
  if(blocked(player.x,player.z,.285))return toast('Stand clear of the wall first.')
  p={...p,x:player.x,z:player.z}
  const yaw=Math.atan2(p.goal[0]-p.x,p.z-p.goal[1])
  Object.assign(player,{yaw,vx:0,vy:0,vz:0,speed:0});gesture270('ready',.25)
  camYaw=yaw;inside=aerial=false;camTilt=camDrag=0
  life.game={p,yaw,score:0,round:1,shot:null,start:playing}
  const practice=life.game
  practice.total=0
  practice.ticket=submitAction('practice',positionOf(player))
  practice.ticket.then(ticket=>{
    if(life.game!==practice)return
    if(!ticket){life.game=null;return}
    practice.id=ticket.id;practice.start=playing
    toast('Time your shot in the green zone',2.1)
  })
  toast('Setting up practice…',1.3)
}
const aim270=g=>.5+.49*S((playing-g.start)*(2.54+g.round*.23)-1.57)
function shoot270(){
  const g=life.game
  if(!g||!g.id||g.shot)return
  const v=aim270(g)-.5
  g.shot={at:playing,duration:g.p.hoop?1.12:.85,miss:v*(g.p.hoop?1.85:30)}
  const shot=g.shot
  submitAction('shot',{id:g.id,round:g.round,elapsed:playing-g.start}).then(result=>{
    if(life.game!==g)return
    if(!result){life.game=null;return}
    shot.result=result
  })
  gesture270(g.p.hoop?'shoot':'kick',.81);fx(g.p.hoop?153:106,52,.106,.047,'triangle','sports')
}
function tickSport(){
  const g=life.game,b=g.shot
  if(!b?.result||playing-b.at<b.duration)return
  if(b.result.hit){g.score++;g.total+=b.result.credit;fx(570,932,.18,.06,'sine','sports')}
  if(g.round>=5){life.game=null;toast(g.p.name+'  ·  '+g.score+' / 5   ·   +'+g.total+' credits',3.4)}
  else{toast(b.result.hit?'In!  +'+b.result.credit+' credits':'Just wide!',.93);g.shot=null;g.round++;g.start=playing}
}
function shop270(p){
  panel270('CAMPUS CAFÉ',p.name,'Use game credits for a short burst of running energy. Earn more by walking with students, giving rides or playing sport.',
    [[p.drink+' · 5',()=>buy270(p.drink,'drink')],[p.food+' · 10',()=>buy270(p.food,'food')]])
}
async function buy270(label,item){
  const result=await submitAction('purchase',{...positionOf(player),item})
  if(!result)return
  life.snack=Math.max(life.snack||0,playing)+result.seconds;gesture270('wave')
  toast(label+'  ·  Faster sprint for '+Math.round(life.snack-playing)+' s',2.5)
}
function campusCard270(board=false){
  const c=credits270
  panel270(board?'NOTICE BOARD':'FREE ROAM',board?'Around Bhouri':'Campus life',
    board?'Choose a destination to mark on your map. Walk up to a student or one of the dogs at Ideation Hut.':
    c.walks+' walks  ·  '+c.rides+' rides  ·  '+c.hoops+' baskets  ·  '+c.goals+' goals. Choose a destination for walking directions.',
    [['Library',()=>visit270(44)],['Meet dogs',()=>visit270(56)],['LHC Lawn',()=>visit270(11)],['Café',()=>visit270(9)],['Free throws',()=>visit270(80)],['Penalties',()=>visit270(81)],['Cycle stand',()=>visit270(34)],['Hostel 7',()=>visit270(19)]])
}
// Board destinations are waypoints. Map travel and explicit starting locations
// have separate handlers and are the only ways to travel without moving.
function visit270(id){
  if(life.trip||life.game)return
  const s=id>=80?spots270.find(n=>n.type==='sport'&&n.hoop===(id===80)):id===34?cycles270.find(n=>n.stop===34):null
  const q=s||targets[id]
  if(!q)return
  marker={x:q.x,z:q.z,name:q.name};routeNext=0;route();toast('Marked · '+q.name)
}
