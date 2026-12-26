// Static cells stay resident. Use bounds of emitted vertices (buildings can span many cells).
async function prepareCells(){
  let deadline=performance.now()+12
  for(let i=0;i<chunks.length;i++){
    const c=chunks[i],v=c.v
    c.cx=(v.minX+v.maxX)*.5;c.cy=(v.minY+v.maxY)*.5;c.cz=(v.minZ+v.maxZ)*.5
    c.rx=(v.maxX-v.minX)*.5+1;c.ry=(v.maxY-v.minY)*.5+1;c.rz=(v.maxZ-v.minZ)*.5+1
    c.farCount=c.midCount=v.count
    if(v.trim.length)v.partition(c)
    Object.assign(c,uploadMesh(v))
    delete c.v
    if(performance.now()>deadline){
      await loadingBreak('Preparing campus · '+(i+1)+' / '+chunks.length,.65+.25*(i+1)/chunks.length)
      deadline=performance.now()+12
    }
  }
  chunkMap.clear();buf=null
}
const planes=new Float32Array(24)
function setPlanes(vp){
  for(let i=0;i<6;i++){
    const row=i>>1,sign=i%2?-1:1
    for(let j=0;j<4;j++)planes[i*4+j]=vp[j*4+3]+sign*vp[j*4+row]
  }
}
function inView(x,y,z,w,h,d){
  for(let i=0;i<24;i+=4){
    const a=planes[i],b=planes[i+1],c=planes[i+2]
    if(a*x+b*y+c*z+planes[i+3]+Math.abs(a)*w+Math.abs(b)*h+Math.abs(c)*d<0)return false
  }
  return true
}
function cellTier(last,distance2,scale){
  const near=(last===0?126:112)*scale,far=(last===2?210:232)*scale
  return distance2<near*near?0:distance2<far*far?1:2
}
function submitCells(matrix,x,z,range,pass){
  setPlanes(matrix)
  const scale=pass==='rear'?.55:pass==='shadow'?1:graphics.detail*clamp(cvs.height/800,.85,1.75)
  for(const cell of chunks){
    if(!cell.count)continue
    const dx=Math.max(0,Math.abs(cell.cx-x)-cell.rx),dz=Math.max(0,Math.abs(cell.cz-z)-cell.rz)
    const d2=dx*dx+dz*dz
    if(d2>range*range||!inView(cell.cx,cell.cy,cell.cz,cell.rx,cell.ry,cell.rz))continue
    const tier=cell[pass]=cellTier(cell[pass],d2,scale)
    const count=tier===0?cell.count:tier===1?cell.midCount:cell.farCount
    if(count)draw(cell,null,count)
  }
}
