import {createHash} from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {Script} from 'node:vm'
const read=p=>fs.readFileSync(p,'utf8')
export function check(){
  const html=read('dist/index.html')
  const pageRefs=[...html.matchAll(/(?:src|href)="\.\/([0-9a-f]{16}\.\w+)"/g)].map(m=>m[1])
  assert.equal(pageRefs.length,2,'Expected hashed JS and CSS references in dist/index.html')
  const jsFile=pageRefs.find(n=>n.endsWith('.js'))
  const cssFile=pageRefs.find(n=>n.endsWith('.css'))
  assert(jsFile&&cssFile,'Missing hashed JS or CSS reference in dist/index.html')
  const names=fs.readdirSync('dist').sort()
  const mp3s=names.filter(n=>n.endsWith('.mp3'))
  const pngs=names.filter(n=>n.endsWith('.png'))
  const svgs=names.filter(n=>n.endsWith('.svg'))
  assert.equal(mp3s.length,8,'Expected 8 radio tracks in dist/')
  assert.equal(pngs.length,1,'Expected atlas PNG in dist/')
  assert.equal(svgs.length,1,'Expected QR SVG in dist/')
  assert.deepEqual(names,[...mp3s,...pngs,...svgs,jsFile,cssFile,'index.html'].sort(),'Unexpected files in dist/')
  const signature=/sourceMappingURL|sourceURL|sourcesContent|\.env\b|process\.env|DATABASE_URL|PLAYER_HASHES|cd_accounts|cd_limits|postgres(?:ql)?:\/\/|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bAKIA[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{30,}|\bsk-[a-zA-Z0-9_-]{30,}|\b(?:password|api[_-]?key|secret)\s*[:=]\s*['"][^'"]{10,}|__[A-Z]{2,}__|\/api\/game|localStorage|sessionStorage|document\.cookie/i
  for(const name of names){
    const path='dist/'+name
    assert(fs.lstatSync(path).isFile())
    const file=fs.readFileSync(path)
    if(name!=='index.html'){
      assert.match(name,/^[0-9a-f]{16}\.(?:js|css|png|svg|mp3)$/)
      assert.equal(name.slice(0,16),createHash('sha256').update(file).digest('hex').slice(0,16))
    }
    if(name.endsWith('.mp3')){
      assert(file.length>10000&&file.length<=4_000_000)
      assert(file.toString('ascii',0,3)==='ID3'||file[0]===255)
      continue
    }
    if(name.endsWith('.png'))continue
    const source=file.toString('utf8')
    assert(!signature.test(source),'Review possible secret, backend ref, storage ref, or placeholder in '+path)
    if(name.endsWith('.html'))assert(!/<script(?![^>]*\bsrc=)|\bon(?:click|error|load|input)\s*=/i.test(source))
    if(name.endsWith('.js')){
      new Script(source)
      assert(!/\beval\(|new Function\(|Campus profiler/.test(source))
    }
  }
  const bundle=read('dist/'+jsFile)
  assert(bundle.includes(pngs[0]),'Bundle missing atlas reference')
  assert(bundle.includes(svgs[0]),'Bundle missing donate QR reference')
  for(const track of mp3s)assert(bundle.includes(track),'Bundle missing track reference '+track)
  console.log('Checked static dist build ('+names.length+' files). HTML '+Buffer.byteLength(html)+' B. Bundle '+fs.statSync('dist/'+jsFile).size+' B.')
}
if(import.meta.main)check()
