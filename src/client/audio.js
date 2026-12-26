// Two streaming decks share a single Web Audio graph with the existing effects.
const tracks=['First Light','Campus Loop','Quiet Stacks','Shuttle Run','Full Charge','Golden Hour','After Hours','Court Time']
const mixDefaults={master:80,music:32,vehicle:88,environment:65,npc:80,interaction:85,ui:75,sports:90}
const mixer={...mixDefaults},channels={},savedMix=read('mix',{})
for(const name in mixer)if(Number.isFinite(savedMix[name]))mixer[name]=clamp(savedMix[name],0,100)
const radio={
  enabled:read('musicEnabled',true)===true,streamer:read('streamer',false)===true,paused:false,
  mode:savedChoice('station',['Auto','Manual','Shuffle'],'Auto'),
  selection:savedChoice('selection',tracks.map((_,i)=>i),0),
  current:null,previous:null,pending:null,candidate:-1,since:0,changed:-100,failed:new Set(),
  next:0,notice:0,opened:false,activeFx:0
}
function createMixer(){
  for(const name in mixer){
    const gain=channels[name]=ac.createGain()
    gain.gain.value=mixer[name]/100
    gain.connect(name==='master'?ac.destination:channels.master)
  }
}
function musicAllowed(){
  return sound&&radio.enabled&&!radio.streamer&&!radio.paused&&!document.hidden&&!frozen271
}
function contextTrack(){
  if(!started)return 0
  if(life.game)return 7
  if(mode===3||mode===0||isBoosting||Math.abs(car.speed)>18)return 4
  if(mode===2||life.trip?.aboard)return 3
  if(tod===3)return 6
  if(tod===1||tod===2)return 5
  if(onFoot||active271?.kind==='cycle')return 2
  return active271?.kind==='car'?3:1
}
function chooseTrack(){
  if(radio.mode==='Auto')return contextTrack()
  if(radio.mode==='Shuffle')return (radio.selection+1+Math.floor(Math.random()*(tracks.length-1)))%tracks.length
  return radio.selection
}
function disposeDeck(deck){
  if(!deck||deck.disposed)return
  deck.disposed=true
  const el=deck.el
  el.onerror=el.onended=null;el.pause();el.removeAttribute('src');el.load()
  deck.src.disconnect();deck.gain.disconnect()
}
function dropDecks(){
  for(const slot of ['pending','current','previous']){
    disposeDeck(radio[slot]);radio[slot]=null
  }
}
function pauseDecks(){
  disposeDeck(radio.pending);radio.pending=null
  for(const deck of [radio.current,radio.previous])deck?.el.pause()
}
function resumeDecks(){
  if(!ac||!musicAllowed())return
  for(const deck of [radio.current,radio.previous])if(deck&&deck.el.paused&&!deck.el.ended)
    deck.el.play().catch(()=>{})
  radio.next=0
}
function musicFailure(deck){
  if(deck.disposed)return
  radio.failed.add(deck.index);radio.selection=deck.index
  if(radio.current===deck)radio.current=null
  if(radio.pending===deck)radio.pending=null
  disposeDeck(deck)
  radio.next=performance.now()+900
  radioNotice('Track unavailable')
}
function playTrack(index,seconds=3){
  if(!musicAllowed()||!ac||!initial.music?.length||radio.failed.size===tracks.length)return
  while(radio.failed.has(index))index=(index+1)%tracks.length
  if(radio.pending?.index===index)return
  disposeDeck(radio.pending);radio.pending=null
  // Re-selecting a live station must preserve its stream and playhead.
  if(radio.current?.index===index){
    radio.current.el.loop=radio.mode!=='Shuffle'
    resumeDecks()
    return
  }
  disposeDeck(radio.previous);radio.previous=null
  if(radio.current&&radio.current.until>ac.currentTime){
    const param=radio.current.gain.gain
    const value=param.value
    param.cancelScheduledValues(0);param.setValueAtTime(value,ac.currentTime)
    param.setTargetAtTime(1,ac.currentTime,.08)
  }
  const el=new Audio(),gain=ac.createGain(),src=ac.createMediaElementSource(el)
  src.connect(gain).connect(channels.music);gain.gain.value=0
  const deck=radio.pending={el,src,gain,index}
  el.preload='none';el.loop=radio.mode!=='Shuffle'
  el.onerror=()=>musicFailure(deck)
  el.onended=()=>{if(radio.current===deck)radio.next=0}
  el.src='./'+initial.music[index]
  el.play().then(()=>{
    if(deck.disposed||radio.pending!==deck)return
    if(!musicAllowed()){pauseDecks();return}
    const before=radio.previous=radio.current
    radio.pending=null;radio.current=deck
    radio.selection=index;radio.changed=ac.currentTime
    radio.candidate=contextTrack();radio.since=ac.currentTime
    deck.until=ac.currentTime+seconds
    const up=new Float32Array(48),down=new Float32Array(48)
    // A quick skip can interrupt a fade. Never jump instantaneous gain to 1.
    const from=before?.gain.gain.value??0
    for(let i=0;i<48;i++){up[i]=S(i*PI/94);down[i]=from*C(i*PI/94)}
    gain.gain.setValueCurveAtTime(up,ac.currentTime,seconds)
    if(before){
      const old=before.gain.gain
      old.cancelScheduledValues(0);old.setValueCurveAtTime(down,ac.currentTime,seconds)
    }
    radioNotice(tracks[index])
  }).catch(error=>{
    if(deck.disposed)return
    if(error.name==='NotAllowedError'){disposeDeck(deck);radio.pending=null;radio.next=Infinity}
    else musicFailure(deck)
  })
}
function musicTick(now){
  if(!ac||now<radio.next||!musicAllowed()||ac.state!=='running')return
  radio.next=now+250
  const deck=radio.current,time=ac.currentTime
  if(deck&&radio.previous&&time>=deck.until){
    disposeDeck(radio.previous);radio.previous=null
  }
  if(radio.pending)return
  if(radio.failed.has(radio.selection)&&radio.failed.size<tracks.length){playTrack(radio.selection);return}
  if(deck)deck.el.loop=radio.mode!=='Shuffle'
  if(!deck||deck.el.ended||(!deck.el.loop&&deck.el.duration-deck.el.currentTime<2.5)){
    playTrack(chooseTrack(),deck?2:1.5);return
  }
  // Backgrounding or pausing cancels a pending stream. Honor the selected
  // station on resume even if the previous deck is still available.
  if(radio.mode==='Manual'&&deck.index!==radio.selection)playTrack(radio.selection,1.15)
  if(radio.mode!=='Auto')return
  const next=contextTrack()
  if(radio.candidate!==next){radio.candidate=next;radio.since=time}
  if(next===deck.index||radio.failed.has(next))return
  const urgent=next===7||deck.index===7||!started||deck.index===0
  if(time-radio.since>(urgent?.8:3)&&time-radio.changed>(urgent?3:15))
    playTrack(next,next===6?6:next===7?2.5:4)
}
// Use a fresh gesture to resume after mobile interruptions. Never fetch on page load.
function unlockAudio(e){
  if(!e.isTrusted||e.repeat||!sound||document.hidden||frozen271)return
  if(!ac||ac.state!=='running'||radio.current?.el.paused||radio.next===Infinity){
    wake();resumeDecks()
  }
}
addEventListener('pointerdown',unlockAudio,{capture:true})
addEventListener('keydown',unlockAudio,{capture:true})
addEventListener('pagehide',dropDecks)
function radioNotice(text){
  clearTimeout(radio.notice)
  label('nowPlaying',text);show('nowPlaying',true)
  radio.notice=setTimeout(()=>show('nowPlaying',false),3100)
  updateRadio()
}
function updateRadio(){
  const status=!sound?'Muted':radio.streamer?'Streamer mode':!radio.enabled?'Music off':radio.paused?'Paused':
    radio.current?tracks[radio.current.index]:radio.failed.size===tracks.length?'Music unavailable':'Campus radio'
  label('stationName',status);label('miniStation',status)
  for(const id of ['radioPause','miniPause'])label(id,radio.paused?'Play':'Pause')
  for(const id of ['radioPause','miniPause','miniNext','miniPrev','radioNext','radioPrev','trackPick','station']){
    const el=$(id)
    if(el)el.disabled=!sound||radio.streamer||!radio.enabled
  }
  if($('trackPick'))$('trackPick').value=tracks[radio.selection]
  if($('station'))$('station').value=radio.mode
}
function radioCommand(step){
  if(!sound||radio.streamer||!radio.enabled)return
  wake()
  if(step===0){
    radio.paused=!radio.paused
    if(radio.paused)pauseDecks()
    else resumeDecks()
  }else{
    radio.paused=false;radio.failed.clear()
    radio.mode='Manual';save('station',radio.mode)
    radio.selection=(radio.selection+step+tracks.length)%tracks.length
    save('selection',radio.selection)
    playTrack(radio.selection,1.15)
  }
  updateRadio()
}
function musicPanel(){
  return '<details id="audioPanel"><summary>Campus radio and volume</summary>'+
    '<div class="station-strip"><span id="stationName"></span><button id="radioPrev" aria-label="Previous track">‹</button><button id="radioPause">Pause</button><button id="radioNext" aria-label="Next track">›</button></div>'+
    optionRow('Music','musicOn',['On','Off'],radio.enabled?'On':'Off')+
    optionRow('Streamer mode','streamer',['Off','On'],radio.streamer?'On':'Off')+
    optionRow('Playback','station',['Auto','Manual','Shuffle'],radio.mode)+
    optionRow('Track','trackPick',tracks,tracks[radio.selection])+
    Object.keys(mixer).map(name=>'<label class="tune">'+({ui:'Interface',npc:'Characters'}[name]||name[0].toUpperCase()+name.slice(1))+
      '<input type="range" min="0" max="100" value="'+mixer[name]+'" data-channel="'+name+'"><output>'+mixer[name]+'%</output></label>').join('')+
    '</details>'
}
function bindMusic(){
  for(const el of document.querySelectorAll('[data-channel]'))el.oninput=()=>{
    const name=el.dataset.channel
    mixer[name]=+el.value;save('mix',mixer)
    if(ac)channels[name].gain.setTargetAtTime(mixer[name]/100,ac.currentTime,.025)
    el.nextElementSibling.textContent=el.value+'%'
  }
  for(const [id,key] of [['musicOn','enabled'],['streamer','streamer']])$(id).onchange=e=>{
    radio[key]=e.target.value==='On';save(key==='enabled'?'musicEnabled':key,radio[key])
    if(!musicAllowed())dropDecks()
    else{wake();radio.failed.clear();radio.next=0}
    updateRadio()
  }
  $('station').onchange=e=>{
    radio.mode=e.target.value;save('station',radio.mode)
    radio.paused=false;radio.failed.clear();wake()
    if(radio.mode==='Manual')save('selection',radio.selection)
    const next=chooseTrack()
    if(radio.current?.index!==next)playTrack(next)
    else resumeDecks()
    updateRadio()
  }
  $('trackPick').onchange=e=>radioCommand(tracks.indexOf(e.target.value)-radio.selection||tracks.length)
  for(const [id,step] of [['radioPrev',-1],['radioNext',1],['radioPause',0]])on(id,()=>radioCommand(step))
  updateRadio()
}
for(const [id,step] of [['miniPrev',-1],['miniNext',1],['miniPause',0]])on(id,()=>radioCommand(step))
on('radioButton',()=>{
  radio.opened=!radio.opened
  $('radioButton').setAttribute('aria-expanded',String(radio.opened))
  show('radioBar',radio.opened);updateRadio()
})

let nextBird=0,nextRoad=0
function ambientScene(){
  if(!ac||!sound||phase!=='play'||!camera)return
  const ref=onFoot?player:car
  function spatial(x,z,range,volume,f,h,d,kind){
    const dx=x-ref.x,dz=z-ref.z,distance=hypot(dx,dz)
    if(distance>=range)return
    const pan=(camera.r[0]*dx+camera.r[2]*dz)/Math.max(1,distance)
    fx(f,h,d,volume*(1-distance/range)**2,kind,'environment',pan)
  }
  if(tod!==3&&ac.currentTime>=nextBird){
    nextBird=ac.currentTime+4+Math.random()*7
    const bird=birds.find(b=>hypot(b.cx-ref.x,b.cz-ref.z)<110)
    if(bird)spatial(bird.cx,bird.cz,120,.018,1840+Math.random()*420,3150,.105,'sine')
  }
  if(ac.currentTime>=nextRoad){
    nextRoad=ac.currentTime+.36+Math.random()*.22
    if(car.braking&&Math.abs(car.speed)>5)fx(290,114,.17,.011,'triangle','vehicle')
    if(trafficEnabled){
      const passing=traffic.find(n=>n.auto&&n.speed>1&&dist(n,ref)<21)
      if(passing)spatial(passing.x,passing.z,22,.017,76+passing.speed*7,79,.5,'triangle')
    }
  }
}
