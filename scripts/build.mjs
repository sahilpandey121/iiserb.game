import {readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {minify} from 'terser'
import CleanCSS from 'clean-css'
import QRCode from 'qrcode'
import {world} from '../src/data/world.mjs'
import locations from '../src/data/locations.json' with {type:'json'}
import {check} from './check.mjs'
const read=p=>readFileSync('src/'+p,'utf8')
const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,16)
const emit=(dir,ext,content)=>{
  const name=hash(content)+'.'+ext
  writeFileSync(dir+'/'+name,content)
  return name
}
const css=source=>{
  const result=new CleanCSS({level:1,rebase:false}).minify(source)
  if(result.errors.length||result.warnings.length)throw Error(JSON.stringify([...result.errors,...result.warnings]))
  return result.styles
}
const compact=s=>s.replace(/<!--[\s\S]*?-->/g,'').replace(/\n[ \t]+/g,'\n').trim()
const transform=async source=>(await minify(source,{
  ecma:2022,compress:{passes:2,drop_debugger:true,unsafe:false},
  mangle:{toplevel:true,eval:false},toplevel:true,sourceMap:false,
  format:{comments:false,semicolons:true}
})).code
export function clientSource({atlas,donate,music}){
  const order=JSON.parse(read('client/order.json'))
  const parts=order.map(key=>read('client/'+key+'.js')).join('\n;\n')
  return parts
    .replaceAll('__ATLAS__',atlas)
    .replaceAll('__DONATE_QR__',donate)
    .replaceAll('__MUSIC_JSON__',JSON.stringify(music))
    .replaceAll('__WORLD_JSON__',JSON.stringify(JSON.stringify(world)))
    .replaceAll('__LOCATIONS_JSON__',JSON.stringify(JSON.stringify(locations)))
}
export async function build(){
  rmSync('dist',{recursive:true,force:true})
  mkdirSync('dist',{recursive:true})
  const music=[]
  for(let i=1;i<=8;i++){
    music.push(emit('dist','mp3',readFileSync('src/music/'+String(i).padStart(2,'0')+'.mp3')))
  }
  const atlas=emit('dist','png',readFileSync('src/client/atlas.png'))
  const style=emit('dist','css',css(read('client/game.css')))
  const donate=emit('dist','svg',await QRCode.toString('upi://pay?pa=Q125399402@ybl&pn=PhonePeMerchant&mc=0000&mode=02&purpose=00',{
    type:'svg',margin:3,width:280,
    color:{dark:'#10131a',light:'#fff8fc'}
  }))
  const raw=clientSource({atlas,donate,music})
  const wrapper=`(async function(){'use strict';\n${raw}\nawait readyScene;})().catch(function(err){
    const label=document.getElementById('loadstate')
    label.textContent=String(err.message).includes('WebGL')?'WebGL 2 is required. Enable hardware acceleration.':'Campus could not load. Reload to retry.'
    document.getElementById('loading').classList.remove('hidden')
  })`
  const script=emit('dist','js',await transform(wrapper))
  const play=read('client/play.html').replace('__SCRIPT__',script).replace('__STYLE__',style)
  writeFileSync('dist/index.html',compact(play))
  check()
}
if(import.meta.main)await build()
