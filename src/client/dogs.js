function settleDog(n,tm){
  const m=dogMotion(n.home,tm)
  Object.assign(n,{x:m.x,z:m.z,step:m.phase,yaw:m.yaw,gait:m.gait,sit:n.home.sitting,mode:'home',speed:0})
  n.sleep=tod===3&&n.awake<playing&&n.i%3!==1
  if(n.sleep){n.x=n.home.cx;n.z=n.home.cz;n.sit=true;n.gait=0;n.yaw=n.home.ph}
}
function nearDog270(radius){
  let best=null
  for(const n of dogs270){
    if(n.mode==='home'){
      if(Math.abs(n.home.cx-player.x)>radius+14||Math.abs(n.home.cz-player.z)>radius+14)continue
      settleDog(n,t)
    }
    if(Math.abs(n.x-player.x)>radius||Math.abs(n.z-player.z)>radius||Math.abs(player.y-groundY(n.x,n.z))>1.7)continue
    const r=dist(n,player)
    if(r<radius){best=n;radius=r}
  }
  return best
}
function dogPraise(n){
  n.happy=playing+3
  if(playing-n.bondAt>=2.1){n.bondAt=playing;credits270.bonds[n.i]=Math.min(5,credits270.bonds[n.i]+1);save('dogTrust',credits270.bonds)}
  fx(368,687,.091,.034,'triangle','npc')
}
function commandDog(n,action){
  if(life.dog&&life.dog!==n)life.dog.mode='back'
  life.dog=n;n.awake=playing+55;n.sit=false;n.sleep=false;n.stall=0;n.until=playing+3
  life.throw=null;n.mode=action;n.yaw=facing270(n,player)
  if(action==='fetch'){
    let landing=null,run=0
    for(let off of [0,.62,-.62,1.24,-1.24,2.25,-2.25,PI]){
      for(let d=.25;d<7;d+=.25){
        let x=n.x+S(player.yaw+off)*d,z=n.z-C(player.yaw+off)*d
        if(blocked(x,z,.31)||hypot(x-car.x,z-car.z)<1.66)break
        if(d>run){run=d;landing={x,z}}
      }
    }
    if(run<1.55){n.mode='stay';toast('Find open ground for fetch.');return}
    life.throw={x:player.x,z:player.z,landing,start:playing}
    player.yaw=facing270(player,landing);gesture270('shoot',.72);n.until=playing+12
    toast('Fetch!');return
  }
  if(action==='pet'||action==='feed'){
    player.yaw=facing270(player,n);gesture270('bend',1.82)
    if(!roadView)inside=false
    dogPraise(n)
    toast((action==='pet'?'A happy tail wag':'Biscuit shared')+'  ·  Trust '+credits270.bonds[n.i]+'/5')
  }else if(action==='call'){gesture270('wave');toast('The dog heard you.')}
  else if(action==='follow')toast('The dog will follow while you walk.')
  else if(action==='sit'){n.until=playing+12;n.sit=true;toast('The dog sits beside you.')}
  else if(action==='stay'){n.until=playing+16;n.sit=true;toast('The dog will wait here.')}
  else if(action==='back'){life.dog=null;toast('The dog heads back.')}
}
function whistle270(){
  if(!onFoot||player.onLadder||life.game||phase!=='play'||mode!==1)return
  const n=nearDog270(26)
  chime([[932,0,.11],[1245,80,.15],[1060,188,.13]])
  if(!n){toast('No dogs in earshot. Try Ideation Hut.');return}
  commandDog(n,'call')
}
function dogPanel(n){
  const bond=credits270.bonds[n.i]
  panel270('IDEATION  /  CAMPUS DOGS',n.sleep?'Resting nearby':bond>=4?'A familiar face':'Campus dog',
    (n.sleep?'Curled up for the night. ':n.mode==='follow'?'Walking with you. ':'A pair of curious eyes looks up. ')+'Trust '+bond+' / 5',
    [['Pet','pet'],['Give a biscuit','feed'],['Whistle','call'],['Follow me','follow'],['Wait here','stay'],['Play fetch','fetch'],['Sit','sit'],['Go back','back']].map(([label,action])=>[label,()=>commandDog(n,action)]),n,'dog')
}
function tickDogs(dt){
  for(let n of dogs270){
    if(n.mode==='home' && (Math.abs(n.home.cx-car.x)>12||Math.abs(n.home.cz-car.z)>12) &&
       (!onFoot||Math.abs(n.home.cx-player.x)>28||Math.abs(n.home.cz-player.z)>28))continue
    if(n.mode==='home')settleDog(n,t)
    // Step out of a moving vehicle's projected path, including reversing.
    let vehicle=null
    if(Math.abs(car.speed)>.68&&dist(car,n)<7)vehicle=car
    else if(trafficEnabled&&onFoot&&dist(player,n)<20)vehicle=traffic.find(a=>a.speed>.8&&dist(a,n)<6)
    if(vehicle){
      const ax=vehicle.x+S(vehicle.yaw)*vehicle.speed*.18,az=vehicle.z-C(vehicle.yaw)*vehicle.speed*.18
      if(hypot(n.x-ax,n.z-az)<3.55){
        const side=(n.x-ax)*C(vehicle.yaw)+(n.z-az)*S(vehicle.yaw)<0?-1:1
        n.mode='avoid';n.safe={x:n.x+side*3*C(vehicle.yaw),z:n.z+side*3*S(vehicle.yaw)}
        n.until=playing+.76;n.awake=playing+10;n.sleep=false
        if(life.dog===n){life.throw=null;life.dog=null}
      }
    }
    if(n.mode==='home')continue
    n.sit=false;n.speed=0
    if((!onFoot||dist(n,player)>35)&&n.mode!=='avoid'&&n.mode!=='back'){
      n.mode='back';if(life.dog===n){life.dog=null;life.throw=null}
    }
    if(n.mode==='avoid'){
      advanceActor(n,n.safe,dt,4,.25,true)
      if(playing>n.until)n.mode='back'
    }else if(n.mode==='back'){
      const m=dogMotion(n.home,t)
      if(dist(n,m)<.44||dist(n,onFoot?player:car)>50||playing>n.until+26)settleDog(n,t)
      else advanceActor(n,m,dt,2.56,.19,true)
    }else if(n.mode==='fetch'||n.mode==='bring'){
      const outward=n.mode==='fetch',target=outward?life.throw.landing:player,stop=outward?.39:1.14
      if(playing>n.until){n.mode='stay';life.throw=null;n.until=playing+4}
      else if(dist(n,target)<stop+.075){
        if(outward){if(playing-life.throw.start>.89)n.mode='bring'}
        else{n.mode='sit';life.throw=null;n.until=playing+4;dogPraise(n);toast('Ball returned!  ·  Trust '+credits270.bonds[n.i]+'/5')}
      }else advanceActor(n,target,dt,4.14,stop,true)
    }else{
      const follow=n.mode==='follow'||n.mode==='call',contact=n.mode==='pet'||n.mode==='feed'
      const r=contact?.82:1.29
      if(follow||contact)advanceActor(n,player,dt,follow?3.97:2.31,r,true)
      if(contact&&dist(n,player)<.74){
        const x=player.x+.81*S(player.yaw),z=player.z-.81*C(player.yaw)
        if(!blocked(x,z,.24)){n.x=x;n.z=z}
      }
      n.sit=n.mode==='sit'||n.mode==='stay'||(n.mode==='pet'&&dist(n,player)<.91)
      if(n.mode==='call'&&dist(n,player)<1.47){n.mode='sit';n.until=playing+9;n.happy=playing+2}
      if(n.mode!=='follow'&&playing>n.until){
        if(contact){n.mode='sit';n.until=playing+5}else {n.mode='back';if(life.dog===n)life.dog=null}
      }
    }
    n.gait=clamp(n.speed/2.8,0,1)
  }
}
function drawDogLife(tm,ref){
  if(aerial&&phase!=='tour')return
  for(const n of dogs270){
    if(n.mode==='home'&&life.dialog?.subject!==n)settleDog(n,tm)
    const d=n.home,{x,z}=n,range=dist(n,ref)
    if(range>(quality==='Low'?35:75)||(x-camera.eye[0])*camera.look[0]+(z-camera.eye[2])*camera.look[2]<-1.26)continue
    if(!inView(x,groundY(x,z)+.55,z,1.5,1.5,1.5))continue
    const pet=n.mode==='pet',close=life.dialog?.subject===n,sit=n.sit,yaw=close?facing270(n,player):n.yaw
    const rig=dogRigs[d.rig],floor=campusPaving(x,z,groundY(x,z))+(d.hut&&dist2([x,z],hutPoint(0,4.9))<5.21?.118:.03)
    const swing=S(n.step)*n.gait,asleep=n.sleep&&!close
    draw(dogShadow,pose(x,floor+.011,z,yaw))
    if(asleep){
      const tr=pose(x,floor+.018+.009*S(tm*1.9+d.ph),z,yaw)
      for(const j of [1,5,9])tr[j]*=.56
      draw(rig.sit,tr);draw(rig.head,pose(...local(tr,[.044,.37,-.345]),yaw+.57,-.29,.17))
      for(const s of [-1,1])draw(rig.front,pose(...local(tr,[s*.098,.312,-.243]),yaw,1.43))
      draw(rig.tail,pose(...local(tr,[0,.16,.222]),yaw+1.43,.12));continue
    }
    const body=pose(x,floor+.012*Math.abs(swing),z,yaw)
    draw(sit?rig.sit:rig.body,body)
    const neck=local(body,[0,.635,-.316])
    let turn=.25*S(tm*1.17+d.ph*3)
    if(range<10&&!n.gait)turn=mix(turn,clamp(angle(facing270(n,ref)-yaw),-.89,.89),.85*clamp((10-range)/4,0,1))
    const sniff=n.mode==='feed'?-.62:pet?.24:sit?.056:-.43*Math.max(0,C(tm*.79+d.ph))**5
    draw(rig.head,pose(...neck,yaw+turn,sniff+.056*S(tm*2+d.ph),.09*S(tm*.94+d.ph)+(close?.135:0)))
    for(const s of [-1,1]){
      draw(rig.front,pose(...local(body,[s*.093,.407,-.227]),yaw,s*.53*swing))
      if(!sit)draw(rig.rear,pose(...local(body,[s*.093,.407,.213]),yaw,-s*.53*swing))
    }
    const tail=local(body,sit?[0,.15,.254]:[0,.493,.309])
    draw(rig.tail,pose(...tail,yaw+.69*S(tm*(playing<n.happy?14:6.8)+d.ph),sit?.86:.12))
    if(n.mode==='feed'&&playing<n.until-1.06)draw(treatMesh,pose(...local(body,[0,.04,-.68])))
    if(n.mode==='bring')draw(balls270[0],pose(...local(body,[0,.616,-.608])))
  }
  if(life.throw&&life.dog?.mode==='fetch'){
    const m=life.throw,f=clamp((playing-m.start)/.88,0,1),x=mix(m.x,m.landing.x,f),z=mix(m.z,m.landing.z,f)
    draw(balls270[0],pose(x,groundY(x,z)+.118+1.11*(1-f)+5.2*f*(1-f),z))
  }
}

// Interactions are offered only in Free roam. No additional ground-type checks on the car.
const balls270=['#e0f548','#f2752b','#fff1cb'].map((k,i)=>mesh(()=>{
  const r=[.085,.12,.114][i]
  soft(0,0,0,r,r,r,k,12,8)
  for(let j=0;j<2;j++){
    const p=Array.from({length:21},(_,m)=>[j*r*C(m*PI/10),r*S(m*PI/10),(1-j)*r*C(m*PI/10)])
    chain3(p,i===2?.009:.004,i?'#2d2627':white,4)
  }
}))
const cycleMesh270=mesh(()=>{
  const points=[[0,.335,.555],[0,.333,0],[0,.824,.183],[0,.335,.555],[0,.334,0],[0,.79,-.346],[0,.824,.183]]
  chain3(points,.027,'#058884')
  tube([0,.935,-.29],[0,.335,-.56],.024,'#394951')
  tube([-.27,.986,-.32],[.27,.986,-.32],.016,ink270())
  tube([0,.71,.148],[0,.884,.181],.019,'#b7b4aa')
  soft(0,.875,.156,.112,.047,.171,ink270())
  for(let s of [-1,1]){
    tube([s*.22,.986,-.32],[s*.287,.986,-.32],.025,ink270())
    tube([0,.338,s*.55],[0,.681,s*.398],.018,'#afc6c9')
  }
  soft(0,.8,-.39,.049,.04,.04,'#ffefbb',8,5)
})
