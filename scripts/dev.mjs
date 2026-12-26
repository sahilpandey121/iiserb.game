import {build} from './build.mjs'
import {serveStatic} from './static.mjs'
await build()
const app=await serveStatic({dir:'dist',port:Number(process.env.PORT||4173)})
console.log('Campus Drive ready at '+app.origin+' (no backend, fresh game on every reload)\nPress Ctrl+C to stop.')
process.on('SIGINT',async()=>{await app.close();process.exit(0)})
