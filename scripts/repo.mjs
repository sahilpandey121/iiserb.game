import {execFileSync} from 'node:child_process'
import {realpathSync} from 'node:fs'
import assert from 'node:assert/strict'
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:16000000})
assert.equal(realpathSync(git('rev-parse','--show-toplevel').trim()),realpathSync('.'),'Open the repository root')
const files=git('ls-files','-s','-z').split('\0').filter(Boolean)
assert(files.length>0,'Stage the intended source files before checking')
const bad=[]
const allowed=/^(?:src\/|tests\/|scripts\/|docs\/|\.github\/|[A-Z0-9_-]+\.md$|\.gitignore$|\.gitattributes$|\.vercelignore$|package(?:-lock)?\.json$|vercel\.json$)/
for(const row of files){
  const [ref,path]=row.split('\t')
  if(!path||!ref.startsWith('100')||!allowed.test(path)||/(?:^|\/)(?:node_modules|dist|protected|\.local|\.vercel|\.env|\.git)(?:\/|$)|\.(?:pem|key|sqlite|zip|map|db|sql|log|wav)$/i.test(path)){
    bad.push(path);continue
  }
  if(/^src\/music\/0[1-8]\.mp3$/.test(path))continue
  if(/\.(?:png|jpg)$/i.test(path))continue
  const blob=git('cat-file','blob',ref.split(' ')[1])
  if(/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|postgres(?:ql)?:\/\/[^\s'"]+:[^\s'"]+@|(?:^|\n)\s*(?:DATABASE_URL|PLAYER_HASHES|TEST_PLAYER_CODE)[ \t]*=[ \t]*[^\s#]|gh[pousr]_[a-zA-Z0-9]{30,}|github_pat_[a-zA-Z0-9_]{40,}|\bAKIA[A-Z0-9]{16}/.test(blob))bad.push(path)
}
if(bad.length){console.error('Check staged paths or credential patterns. Values withheld.',bad);process.exitCode=1}
else console.log('Reviewed',files.length,'tracked paths and common credential signatures.')
