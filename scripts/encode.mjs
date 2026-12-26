// Run manually after measuring the masters. No FFmpeg dependency at build or run time.
import {execFileSync} from 'node:child_process'
import {mkdirSync,statSync} from 'node:fs'
const integrated=[-19.53,-9.31,-18.18,-9.24,-13.87,-15.37,-18.15,-17.40]
mkdirSync('src/music',{recursive:true})
for(const [index,lufs] of integrated.entries()){
  const id=String(index+1).padStart(2,'0')
  const file='src/music/'+id+'.mp3'
  const gain=Math.min(0,-19.5-lufs).toFixed(2)
  execFileSync('ffmpeg',['-loglevel','error','-y','-i','audio-incoming/music-'+id+'.wav','-map_metadata','-1',
    '-af','volume='+gain+'dB','-ar','48000','-ac','2','-c:a','libmp3lame','-b:a','160k',file])
  const bytes=statSync(file).size
  if(bytes>4_000_000)throw Error('Encode exceeds private media budget')
  console.log(id,bytes,gain+' dB')
}
