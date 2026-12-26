// The exterior shell and non-enterable perimeter remain part of the campus.
// Each separately authored room/floor keeps its state when its visual mesh is released.
const interiors=[]
function registerInterior(room){
  interiors.push({...room,state:{},mesh:null,loading:false,inside:false})
}
function prepareInterior(room){
  if(room.mesh||room.loading)return
  const old=buf,baking=landBaking,base=levelBase
  room.loading=true
  try{
    buf=new VertexStore();landBaking=true;levelBase=room.base
    room.build(room.state)
    room.mesh=uploadMesh(buf)
  }finally{
    buf=old;landBaking=baking;levelBase=base;room.loading=false
  }
}
function unloadInterior(room){
  if(!room.mesh)return
  const {vao,b,indexBuffer,bytes}=room.mesh
  gl.deleteVertexArray(vao);gl.deleteBuffer(b);gl.deleteBuffer(indexBuffer)
  residentSize-=bytes;room.mesh=null
}
function drawInteriors(cam,rear){
  for(const room of interiors){
    const [x,z]=room.center,dx=x-cam.eye[0],dz=z-cam.eye[2],d2=dx*dx+dz*dz
    const actor=onFoot?player:car
    if(!rear){
      const [ex,ez]=room.entrance
      const approach=(actor.x-ex)**2+(actor.z-ez)**2<35**2
      const inside=!!(onFoot&&room.contains?.(player))
      if(room.inside!==inside){
        room.inside=inside
        room.activate?.(inside,room.state)
      }
      if(!inside&&!approach&&d2>185**2){unloadInterior(room);continue}
      if(approach||inside)prepareInterior(room)
    }
    if(d2>145**2||!inView(x,room.base+5,z,18,8,18)||room.visible?.(cam,room.state)===false)continue
    prepareInterior(room)
    draw(room.mesh)
  }
}
