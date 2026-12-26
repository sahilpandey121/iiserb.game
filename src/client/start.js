syncAccessibility()
syncTodBodyAttr()
const readyScene = loadStreets().catch(err => console.warn(err.message)).then(() => {
  home(); syncTodButtons(); orient(); render(); loadingStep('Campus ready',1); $('loading').classList.add('ready'); label('loadstate', 'Bhouri campus ready')
  return new Promise(done => requestAnimationFrame(() => setTimeout(() => { show('loading', false); requestAnimationFrame(frame); done() }, 40)))
}).catch(error => { show('loading'); label('loadstate', 'Unable to start the 3D scene. ' + error.message); throw error })


