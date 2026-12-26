import {createServer} from 'node:http'
import {createReadStream,existsSync,statSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {once} from 'node:events'
import {pipeline} from 'node:stream/promises'

const mime={
  '.html':'text/html; charset=utf-8',
  '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8',
  '.png':'image/png',
  '.jpg':'image/jpeg',
  '.svg':'image/svg+xml',
  '.mp3':'audio/mpeg',
  '.json':'application/json; charset=utf-8'
}

export async function serveStatic({dir='dist',port=0,host='127.0.0.1'}={}){
  const root=resolve(dir)
  const server=createServer(async(req,res)=>{
    if(!['GET','HEAD'].includes(req.method||'')){
      res.statusCode=405;return res.end()
    }
    const url=new URL(req.url||'/','http://'+host)
    let rel=decodeURIComponent(url.pathname)
    if(rel==='/')rel='/index.html'
    const target=resolve(join(root,'.'+rel))
    if((target!==root&&!target.startsWith(root+sep))||!existsSync(target)||!statSync(target).isFile()){
      res.statusCode=404;return res.end('Not found')
    }
    const ext=target.slice(target.lastIndexOf('.')).toLowerCase()
    const type=mime[ext]||'application/octet-stream'
    const {size}=statSync(target)
    res.setHeader('Content-Type',type)
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Cache-Control','no-store')
    if(ext==='.mp3'){
      res.setHeader('Accept-Ranges','bytes')
      let start=0,end=size-1
      const range=req.headers.range
      if(range!==undefined){
        const match=/^bytes=(\d*)-(\d*)$/i.exec(range)
        if(match?.[1]){
          start=Number(match[1])
          if(match[2])end=Math.min(end,Number(match[2]))
        }else if(match?.[2])start=Math.max(0,size-Number(match[2]))
        else start=size
        if(start>end||start>=size){
          res.statusCode=416
          res.setHeader('Content-Range','bytes */'+size)
          return res.end()
        }
        res.statusCode=206
        res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
      }
      res.setHeader('Content-Length',end-start+1)
      if(req.method==='HEAD')return res.end()
      try{await pipeline(createReadStream(target,{start,end}),res)}
      catch{if(!res.destroyed)res.end()}
      return
    }
    res.setHeader('Content-Length',size)
    if(req.method==='HEAD')return res.end()
    try{await pipeline(createReadStream(target),res)}
    catch{if(!res.destroyed)res.end()}
  })
  server.listen(port,host)
  await once(server,'listening')
  const origin='http://'+host+':'+server.address().port
  return {
    origin,
    async close(){
      server.closeAllConnections()
      await new Promise(r=>server.close(r))
    }
  }
}
