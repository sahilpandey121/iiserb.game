// Resolution applies to WebGL only. The map and interface stay at CSS resolution.
const profiles={
  Potato:{width:608,shadow:512,range:160,lights:3,mirror:3,detail:.46,actors:7,particles:12},
  Performance:{width:800,shadow:640,range:195,lights:5,mirror:4,detail:.6,actors:9,particles:24},
  Low:{width:930,shadow:896,range:230,lights:8,mirror:5,detail:.73,actors:9,particles:50},
  Medium:{width:1350,shadow:1536,range:335,lights:16,mirror:8,detail:.9,actors:13,particles:80},
  High:{width:1980,shadow:2048,range:465,lights:24,mirror:15,detail:1,actors:16,particles:120},
  Ultra:{width:2880,shadow:3072,range:545,lights:24,mirror:24,detail:1.3,actors:22,particles:120}
}
const presetNames=[...Object.keys(profiles),'Adaptive','Custom']
const customOptions={
  width:['Render width',800,930,1280,1350,1600,1980,2560,2880],
  shadow:['Shadow map',768,1024,1536,2048,3072],range:['View range (m)',205,235,335,400,465,545],
  lights:['Local lights',6,10,16,24],mirror:['Mirror Hz',4,5,8,15,24],
  detail:['Detail distance',.68,.8,.9,1,1.3],actors:['Pedestrian detail',9,13,16,22],particles:['Particle budget',0,24,50,80,120]
}
function savedChoice(key,options,fallback){
  const value=read(key,fallback)
  return options.includes(value)?value:fallback
}
function getCustom(){
  const saved=read('custom',{})
  const out={...profiles.Medium}
  for(const key in out)if(customOptions[key].slice(1).includes(saved[key]))out[key]=saved[key]
  return out
}
function profile(name){
  if(name==='Custom')return getCustom()
  if(name==='Adaptive')return {...profiles.Medium}
  return profiles[name]
}
function baseDetail(cfg){
  return cfg.width>=1980?'High':cfg.width<=930?'Low':'Balanced'
}
const caps=[0,30,45,60,90,120,144]
let nextDisplay=0,windowMs=0,windowFrames=0,headroom=0,pressure=0
function adapt(ms){
  if(preset!=='Adaptive'||phase!=='play'||ms<=0||ms>250)return
  windowMs+=ms;windowFrames++
  if(windowMs<1600)return
  const ratio=windowMs*Math.min(targetFPS,fpsCap||Infinity)/(1000*windowFrames)
  windowMs=windowFrames=0
  // A capped or vsynced device cannot beat its target. Probe after a longer steady interval.
  headroom=ratio<.91?headroom+1:ratio<1.025?headroom+.25:0
  pressure=ratio>1.12?pressure+1:0
  if(pressure>=2||headroom>=3){
    const prior=level
    level=clamp(level+(pressure>=2?1:-1),0,7)
    headroom=pressure=0
    if(level===prior)return
    graphics.mirror=Math.max(4,8-level*2)
    graphics.lights=Math.max(8,16-level*4)
    graphics.particles=Math.max(24,80-level*16)
    graphics.shadow=level>=2?1024:1536
    renderScale=1-Math.max(0,level-2)*.07
    resize()
  }
}
function applyProfile(name){
  const cfg=profile(name)
  if(!setQuality(baseDetail(cfg)))return false
  preset=name;graphics=cfg;save('graphics',name)
  renderScale=1;level=nextDisplay=pressure=headroom=windowMs=windowFrames=0
  resize()
  return true
}
function optionRow(name,id,options,current,suffix=''){
  return '<label class="tune">'+name+'<select id="'+id+'">'+options.map(value=>
    '<option value="'+value+'"'+(value===current?' selected':'')+'>'+(value===0&&id==='fpsCap'?'Uncapped':value+suffix)+'</option>').join('')+'</select></label>'
}
function graphicsPanel(){
  return optionRow('Preset','profile',presetNames,preset)+
    (preset==='Adaptive'?optionRow('Target FPS','targetFPS',caps.slice(1),targetFPS):'')+
    optionRow('Frame limit','fpsCap',caps,fpsCap)+
    '<details><summary>Rendering and camera</summary>'+
    optionRow('Pixel ratio cap','ratio',[1,1.25,1.5,2,3],ratioCap)+
    optionRow('Anti-aliasing · next load','aa',['Off','On'],antialias?'On':'Off')+
    (preset==='Custom'?Object.entries(customOptions).map(([id,[title,...choices]])=>optionRow(title,'gfx-'+id,choices,graphics[id])).join(''):'')+
    optionRow('Camera sensitivity','sensitivity',[.5,.75,1,1.25,1.5,2],sensitivity,'×')+
    optionRow('Field of view offset','fov',[-10,-5,0,5,10,15],fovOffset,'°')+
    optionRow('Camera shake','shake',['Off','On'],cameraShake?'On':'Off')+
    optionRow('Reduced motion','motion',['Off','On'],reduceMotion?'On':'Off')+
    optionRow('HUD size','hudSize',[85,95,100,105,110],hudSize,'%')+
    '<button class="choice" id="resetGraphics">Reset graphics and camera</button></details>'
}
function syncAccessibility(){
  document.body.classList.toggle('gentle',reduceMotion)
  $('hud').style.setProperty('--hud-size',hudSize/100)
}
function bindGraphics(){
  const bind=(id,fn)=>$(id).onchange=e=>fn(e.target.value)
  const refresh=(name,open=false)=>{
    if(!applyProfile(name)){label('sheetTag','Graphics unavailable');return}
    settings()
    if(open)$('sheetBody').querySelector('details').open=true
    $('profile').focus({preventScroll:true})
  }
  bind('profile',v=>refresh(v,v==='Custom'))
  if(preset==='Custom')for(const key in customOptions)bind('gfx-'+key,v=>{
    save('custom',{...graphics,[key]:+v});refresh('Custom',true)
  })
  if(preset==='Adaptive')bind('targetFPS',v=>save('targetFPS',targetFPS=+v))
  bind('fpsCap',v=>{nextDisplay=0;save('fpsCap',fpsCap=+v)})
  bind('ratio',v=>{save('ratio',ratioCap=+v);resize()})
  bind('sensitivity',v=>save('sensitivity',sensitivity=+v))
  bind('fov',v=>save('fovOffset',fovOffset=+v))
  bind('shake',v=>save('cameraShake',cameraShake=v==='On'))
  bind('aa',v=>save('antialias',antialias=v==='On'))
  bind('motion',v=>{save('motion',reduceMotion=v==='On');syncAccessibility()})
  bind('hudSize',v=>{save('hudSize',hudSize=+v);syncAccessibility()})
  on('resetGraphics',()=>{
    save('custom',{});save('ratio',ratioCap=3);save('antialias',antialias=!touch)
    save('sensitivity',sensitivity=1);save('fovOffset',fovOffset=0);save('hudSize',hudSize=100)
    save('cameraShake',cameraShake=true);save('motion',reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches)
    save('targetFPS',targetFPS=touch?30:60);save('fpsCap',fpsCap=0);syncAccessibility()
    refresh(touch?'Adaptive':'High')
  })
}
