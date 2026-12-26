function buildCompass() {
  const el = compassTrackEl(); if (!el) return
  const pts = [[0, 'N', 'north card'], [45, 'NE', ''], [90, 'E', 'card'], [135, 'SE', ''], [180, 'S', 'card'], [225, 'SW', ''], [270, 'W', 'card'], [315, 'NW', '']]
  el.innerHTML = pts.map(([deg, lbl, cls]) => '<span class="compass-tick ' + cls + '" data-deg="' + deg + '">' + lbl + '</span>').join('')
}
buildCompass()
function updateCompass() {
  const refX = onFoot ? player.x : car.x, refZ = onFoot ? player.z : car.z, refYaw = onFoot ? player.yaw : car.yaw
  const hDeg = ((refYaw * 180 / PI) % 360 + 360) % 360
  const tr = compassTrackEl(); if (!tr) return
  tr.querySelectorAll('.compass-tick').forEach(el => {
    let d = Number(el.dataset.deg) - hDeg
    if (d > 180) d -= 360; if (d < -180) d += 360
    const pct = 50 + d * 0.56
    el.style.left = pct + '%'; el.style.opacity = Math.abs(d) > 85 ? '0' : String(clamp(1 - Math.abs(d) / 92, 0, 1))
  })
  const cn = $('compassNav')
  if (cn && nav) {
    const nd = Math.atan2(nav.x - refX, refZ - nav.z) * 180 / PI
    let d = nd - hDeg; if (d > 180) d -= 360; if (d < -180) d += 360
    cn.classList.remove('hidden')
    cn.style.left = clamp(50 + d * 0.56, 6, 94) + '%'
  } else if (cn) cn.classList.add('hidden')
}

function hud() {
  hud270()
  const c = car, kmh = Math.round((onFoot ? player.speed : Math.abs(c.speed)) * 3.6)
  label('speed', String(kmh).padStart(2, '0')); label('meters', distance(c.miles))
  const arc = $('spdArc')
  if (arc) arc.setAttribute('stroke-dashoffset', String(Math.round(212 * (1 - clamp(kmh / (onFoot ? 22 : 120), 0, 1)))))
  const goText = c.manualReverse && !onFoot ? 'GO R' : 'GO'
  if ($('goLabel').textContent !== goText) {
    label('goLabel',goText)
    $('goPedal').setAttribute('aria-label', goText === 'GO' ? 'Accelerate' : 'Accelerate in reverse')
  }
  const dg = $('driveGear')
  if (dg) {
    label('driveGear',onFoot ? (life.game?'PLAY':player.flying ? 'FLY' : player.sitting ? 'RELAX' : player.onLadder ? 'CLIMB' : player.speed > 3.6 ? 'RUN' : 'WALK') : c.manualReverse ? 'R MAN' : isBoosting ? 'BOOST' : c.gear === 1 ? 'D' : 'R')
    dg.classList.toggle('rev', !onFoot && c.gear === -1)
    dg.classList.toggle('boost', onFoot ? player.flying || player.onLadder || player.sitting || player.speed > 3.6 : isBoosting)
  }
  const fsb = $('footSitBtn'), fsl = $('footSitLbl')
  if (fsb && fsl) {
    fsb.classList.toggle('visible', onFoot && !life.game && (player.sitting || !!player.nearBench))
    label('footSitLbl',player.sitting?'STAND':'SIT')
  }
  label('stepBtn', onFoot ? (player.onLadder ? 'Let go' : player.nearLadder ? 'Climb' : 'Enter') : 'Walk')
  document.body.classList.toggle('foot', onFoot)
  const fa = $('footActBtn'), fl = $('footActLbl')
  if (fa && fl) {
    const ctxLbl = player.onLadder ? 'DROP' : player.nearCar ? 'ENTER' : player.nearLadder ? 'CLIMB' : 'WALK'
    label('footActLbl',ctxLbl)
    fa.classList.toggle('context-hi', !!(player.nearCar || player.nearLadder || player.onLadder))
  }
  const fj = $('footJumpBtn')
  if(fj)fj.setAttribute('aria-label',player.flying?'Descend':'Jump')
  if(fa)fa.setAttribute('aria-label','Enter vehicle or climb ladder')
  document.body.classList.toggle('practising270',!!life.game)
  const jumpCaption=fj?.querySelector('span'),jumpName=player.flying?'DOWN':player.onLadder?'DROP':'JUMP'
  if(jumpCaption&&jumpCaption.textContent!==jumpName)jumpCaption.textContent=jumpName
  const fr = $('footRunBtn')
  if (fr) {
    const caption=fr.querySelector('span'),name=player.flying?'RISE':'RUN'
    if(caption&&caption.textContent!==name)caption.textContent=name
    fr.setAttribute('aria-label',player.flying?'Hold to rise':'Hold to run')
  }
  label('roadName', onFoot ? (player.onLadder ? 'LADDER' : ['ASPHALT', 'PATH', 'GRASS', 'PLATFORM', 'SKYWALK', 'STAIRS'][player.surface]) : ['ASPHALT', 'PATH', 'GRASS'][c.surface])
  label('charge', (mode === 1 || mode === 3) ? '∞' : Math.max(1, Math.round(c.battery)) + '%')
  $('powerFill').style.width = (mode === 1 || mode === 3 ? 100 : c.battery) + '%'
  $('energy').style.color = (mode === 1 || mode === 3) ? '#5df2c8' : c.battery < 18 ? '#ff7452' : c.battery < 36 ? '#ffcb38' : '#5df2c8'
  $('boostFill').style.width = Math.round(boostFuel) + '%'
  label('boostTxt', Math.round(boostFuel) + '%')
  $('speedFx').style.opacity = isBoosting && !reduceMotion ? clamp((kmh - 35) / 60, 0.25, 0.95) : 0
  const hl = effectiveHeadlights()
  const lp = $('lightPill')
  if (lp) {
    lp.textContent = ['AUTO', 'LOW', 'HIGH', 'OFF'][headlightMode]
    lp.classList.toggle('lit', hl > 0.1 && headlightMode !== 2)
    lp.classList.toggle('hi', headlightMode === 2)
  }
  label('todPill', todShort[tod])
  label('lampPill', allLights.length + ' LTS')
  const streak = mode === 2 ? 'TRIPS <b>' + trips + ' / 5</b><span class="sep"></span>' + clock(remaining)
    : mode === 3 ? 'CP <b>' + Math.max(0, cpIndex - 1) + ' / ' + (timeTrialIdx.length - 1) + '</b><span class="sep"></span>' + clock(playing)
      : mode === 1 ? ''
        : 'CLEAN <b>' + distance(c.clean) + '</b><span class="sep"></span>BEST ' + distance(stats.clean)
  const streakEl = $('streak')
  streakEl.style.display = streak ? '' : 'none'
  if (streak !== streakEl.innerHTML) streakEl.innerHTML = streak
  let goal = ''
  if (onFoot && player.sitting) goal = (pads ? 'Tap STAND' : 'Press T') + ' to stand from ' + (player.bench?.name || 'bench')
  else if (onFoot && player.onLadder) goal = 'Climbing ' + player.ladder.name + ' · W/S'
  else if (onFoot && player.nearBench) goal = (pads ? 'Tap SIT' : 'Press T') + ' to sit on ' + player.nearBench.name
  else if(onFoot&&life.focus?.type==='enter')goal=pads?'Tap Enter vehicle':'E · Enter vehicle'
  else if (onFoot && player.nearLadder) goal = (player.nearLadder.fromTop ? 'Press F or S to descend ' : 'Press F or W to climb ') + player.nearLadder.L.name
  else if (mode === 2 && nav) goal = (passenger ? 'Drop off → ' : 'Pick up → ') + nav.name + (dist(nav, c) < 12 ? ' • Brake to stop' : ' · ' + distance(dist(nav, c)))
  else if (mode === 3 && nav) goal = 'Checkpoint ' + cpIndex + ' → ' + nav.name + ' · ' + distance(dist(nav, c))
  else if (marker) goal = 'Waypoint · ' + distance(dist(marker,onFoot?player:c))
  else if (nav) goal = 'Low charge • Nearest battery ' + distance(dist(nav, c))
  if (onFoot && mode === 1 && !goal) goal = (player.surface === 4 && !pads ? '← → Turn · ' : '') + distance(dist(player, c)) + ' to last vehicle · ' + (pads ? 'Hold ↻' : 'Hold R') + (active271?.brokenAt?' for clear ground':' to return')
  if (!onFoot && mode === 1 && arrivalLabel === targets[57] && dist(c, arrivalLabel.freeRoam || arrivalLabel) < 10) goal = pads ? 'Tap Walk for the skywalk' : 'Press F to walk to the stairs'
  if (nav && !path.length && !onFoot) goal += ' · No clear route found'
  if(mode===1&&life.trip){
    const j=life.trip,subject=onFoot?player:c
    goal=j.ride&&!j.aboard?'Return together to your rickshaw  ·  '+distance(dist(subject,c)):(j.ride?'Drop off':'Walk together')+'  ·  '+j.dest.name+'  ·  '+distance(dist(subject,j.dest))
  }
  if(mode===1&&life.game){const g=life.game;goal=g.p.name+'  ·  '+g.round+'/5  ·  '+g.score+' scored'}
  if(life.hail&&!onFoot)goal='Hand raised  ·  Stop nearby for '+life.hail.dest.name
  label('goal', goal)
  const refLoc = onFoot ? player : c
  let close=places[0],bestScore=Infinity
  for(const place of places){
    const score=dist(place,refLoc)-place.rank*6
    if(score<bestScore){close=place;bestScore=score}
  }
  const q = nearby(refLoc.x, refLoc.z).find(o => o.dx !== undefined && roadDist(refLoc.x, refLoc.z, o) < o.w + 1)
  const onHill = q?.name === 'Hillside Road' || nearby(refLoc.x, refLoc.z).some(r => r.name === 'Hillside Road' && roadDist(refLoc.x, refLoc.z, r) < r.w + 3)
  show('gradeReadout', onHill)
  if (onHill) {
    const rel = terrainAt(refLoc.x, refLoc.z) - terrainAt(...gate)
    const slope = 100 * grade(refLoc.x, refLoc.z, refLoc.yaw, 3.4) * (!onFoot && car.gear < 0 ? -1 : 1)
    label('relHeight', '≈ ' + rel.toFixed(1) + ' m')
    label('localGrade', (slope > .05 ? '+' : '') + slope.toFixed(1) + '%')
  }
  // Doorway stops can be closer to a neighbouring building's centroid.
  // Prefer the signed entrance within a few metres, including on foot.
  let entrance=null,nearest2=100
  for(const stop of targets){
    const dx=stop.x-refLoc.x,dz=stop.z-refLoc.z,d2=dx*dx+dz*dz
    if(d2<nearest2&&stop.name){nearest2=d2;entrance=stop}
  }
  const locText = onFoot && player.surface === 4 ? 'Infinite Corridor' : onFoot && player.surface === 5 ? 'Skywalk stairs' : onHill ? 'Hillside Road' : q?.src === 900 && q.name !== 'IISER Bhopal Road' ? q.name : arrivalLabel && dist(arrivalLabel, refLoc) < 14 ? arrivalLabel.name : entrance ? entrance.name : dist(close, refLoc) > 67 ? (q?.name || 'Campus grounds') : close.name
  label('district', locText)
  const codeM = locText.match(/\b([A-F]-\d{2}|AB[1-4]|H[1-9]|LHC|NH-46)\b/)
  label('zoneBadge', codeM ? codeM[1] : '')
  label('message', resetFor > 0 ? 'Recovering ' + Math.floor(resetFor * 100) + '%' : toastFor > 0 ? report : '')
  $('impact').style.opacity = impactFlash * 1.9
  $('finder').classList.toggle('active', aerial)
  const ab = $('aerialBtn'); if (ab) ab.classList.toggle('active', aerial)
  const hintEl = $('hint')
  if (onFoot && player.flying) {
    if(!hintEl.firstChild)hintEl.innerHTML = '<span class="hitem"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Fly</span><span class="hitem"><kbd>Shift / Run</kbd> Rise</span><span class="hitem"><kbd>Space / Jump</kbd> Descend</span>'
  } else if(hintEl.firstChild)hintEl.replaceChildren()
  updateCompass()
  drawMap()
  if (nav && camera) {
    let v = sub([nav.x, groundY(nav.x, nav.z) + 2.6, nav.z], camera.eye), f = dot(v, camera.look), dx = dot(v, camera.r), dy = dot(v, camera.u), sx = dx / Math.max(.05, f) * camera.k / camera.ar, sy = -dy / Math.max(.05, f) * camera.k
    if (f < 0) { sx = dx > 0 ? 1 : -1; sy = .05 }
    const node = $('navPointer'); node.style.left = clamp(50 + sx * 50, 11, 89) + '%'; node.style.top = clamp(50 + sy * 50, pads && sx < -.49 ? 44 : 36, 63) + '%'
    const ang = Math.atan2(dx, f) * 180 / PI - 90
    const metres=distance(dist(nav,refLoc))
    if(!node.firstChild)node.innerHTML=icon('arrow')+metres
    else if(node.lastChild.textContent!==metres)node.lastChild.textContent=metres
    node.firstChild.style.transform = 'rotate(' + ang + 'deg)'
  } else if($('navPointer').firstChild)$('navPointer').replaceChildren()
}
function stat(a, b) { return '<div class="stat"><span>' + a + '</span><strong>' + b + '</strong></div>' }
function dialog(type, title, body, buttons, kicker = 'CAMPUS DRIVE') {
  $('modal').classList.toggle('paused', type === 'pause')
  $('modal').classList.toggle('credits-mode', type === 'credits')
  const lastOffset = phase === 'modal' && modalType === type ? $('sheet').scrollTop : 0
  transition('modal'); modalType = type; label('sheetTitle', title); label('sheetTag', kicker); $('sheetBody').innerHTML = body
  let bar = $('actions'); bar.replaceChildren()
  for (let [i, [name, fn]] of buttons.entries()) { let b = document.createElement('button'); b.className = i ? 'secondary' : 'primary'; b.textContent = name; b.onclick = fn; bar.appendChild(b) } $('sheet').scrollTop = lastOffset
}
function finish(reason) {
  record(); fx(253, 80, .47, .09, 'triangle')
  dialog('finish', reason, (mode === 2 ? stat('Trips', trips + ' / 5') : mode === 3 ? stat('Checkpoints', Math.max(0, cpIndex - 1) + ' / ' + (timeTrialIdx.length - 1)) : stat('Longest clean drive', distance(runClean))) + stat('Distance', distance(car.miles)) + stat('Time', clock(playing)) + stat('Batteries collected', car.packs) + stat('Impacts', car.hits), [['Drive again', start], ['Main menu', home]], names[mode].toUpperCase())
}
function resume() { wake(); transition('play'); hud() }
// Live, north-up street plan for the split pause screen.
let pauseMapReturn = false
function planPreview() {
  if (phase !== 'modal' || modalType !== 'pause') return
  const subject = onFoot ? player : car
  const cv = $('pausePlan'), { width: w, height: h } = cv.getBoundingClientRect(), p = Math.min(devicePixelRatio || 1, 2)
  if (!w || !h) return
  cv.width = Math.round(w * p); cv.height = Math.round(h * p)
  const m = cv.getContext('2d'), k = Math.min(w, h) / 365
  const tx = w / 2, ty = h / 2
  m.setTransform(p, 0, 0, p, 0, 0)
  m.fillStyle = '#b0cda0'; m.fillRect(0, 0, w, h)
  m.save(); m.translate(tx, ty); m.scale(k, k); m.translate(-subject.x, -subject.z)
  function poly(points, c, stroke = null, d = 1) {
    m.beginPath(); for (let i = 0; i < points.length; i++)i ? m.lineTo(...points[i]) : m.moveTo(...points[i])
    m.closePath(); m.fillStyle = c; m.fill()
    if (stroke) { m.strokeStyle = stroke; m.lineWidth = d; m.stroke() }
  }
  function near(x, z, b = 20) { return Math.abs(x - subject.x) < w / k / 2 + b && Math.abs(z - subject.z) < h / k / 2 + b }
  m.lineJoin = m.lineCap = 'round'
  poly(geo.border, '#78ae8a', '#367263', 3)
  for (const a of trees) if (near(a.x, a.z)) {
    m.fillStyle = '#579770'; m.beginPath(); m.arc(a.x, a.z, 4.9, 0, TAU); m.fill()
  }
  for (const a of fields) poly(a.poly, a.type === 'field' ? '#d8ce85' : '#96c984', '#568c68', 1.4)
  poly(geo.water, '#73cbef', '#b4f3ee', 2)
  const r = roads.filter(a => near(a.x, a.z, 25 + Math.abs(a.dx) + Math.abs(a.dz)))
  for (let pass = 0; pass < 3; pass++)for (let a of r) {
    if (pass === 0 ? !a.type : a.type) continue
    m.strokeStyle = ['#ecdeb8', '#161933', '#fff9ec'][pass]
    m.lineWidth = a.type ? Math.max(1.9, a.w * 1.65) : Math.max(a.w * 2, 4.2) + (pass === 1 ? 2 : -2.5)
    m.beginPath(); m.moveTo(a.x, a.z); m.lineTo(a.x + a.dx, a.z + a.dz); m.stroke()
  }
  drawSurvey(m, true)
  for (const b of footprints) {
    if (!near(b.x, b.z, 130)) continue
    for (let lift of [3, 0]) {
      m.beginPath()
      for (let j = 0; j < b.tris.length; j += 3) {
        for (let t = 0; t < 3; t++) { const [x, z] = b.poly[b.tris[j + t]]; t ? m.lineTo(x + lift, z + lift) : m.moveTo(x + lift, z + lift) }
        m.closePath()
      }
      m.fillStyle = lift ? '#708384' : [212, 213, 239].includes(b.num) ? '#decfb1' : '#fffdf3'; m.fill()
    }
    m.strokeStyle = '#6a8580'; m.lineWidth = 1
    m.beginPath()
    for (let j = 0; j < b.edges.length; j += 2) { m.moveTo(...b.poly[b.edges[j]]); m.lineTo(...b.poly[b.edges[j + 1]]) } m.stroke()
  }
  m.restore()
  const busy = [[tx - 40, ty - 37, tx + 40, ty + 37]]
  const font = clamp(w / 57, 10, 17)
  m.lineJoin = 'round'; m.font = '900 ' + font + 'px Arial'; m.textAlign = 'center'; m.textBaseline = 'middle'
  const placesClose = targets.filter(a => near(a.x, a.z)).sort((a, b) => dist(a, subject) - dist(b, subject))
  for (let a of placesClose) {
    const x = tx + (a.x - subject.x) * k, y = ty + (a.z - subject.z) * k, r = m.measureText(a.name).width / 2 + 9
    if (x < r || x > w - r || y < h * .17 || y > h * .82 || busy.some(([l, t, f, b]) => x + r > l && x - r < f && y + font > t && y - font < b)) continue
    m.strokeStyle = '#fffdf1'; m.lineWidth = 4; m.strokeText(a.name, x, y); m.fillStyle = '#151a35'; m.fillText(a.name, x, y)
    busy.push([x - r, y - font * 1.6, x + r, y + font * 1.6]); if (busy.length > 9) break
  }
  m.translate(tx, ty); m.rotate(subject.yaw); let a = clamp(w / 740, .75, 1.45); m.scale(a, a)
  m.fillStyle = '#ff51a673'; m.beginPath(); m.arc(0, 0, 28, 0, TAU); m.fill()
  let arrow = [[0, -21], [16, 16], [0, 10], [-16, 16]]
  poly(arrow, 'white', '#11132a', 10); poly(arrow, '#ff4692', 'white', 4)
  label('pauseMode', names[mode]); label('pauseLocation', placesClose[0]?.name || $('district').textContent || 'Bhouri campus')
}
function selectNav(b) {
  for (let el of b.parentElement.children) el.classList.toggle('chosen', el === b)
}
for (const el of document.querySelectorAll('.navlist button')) {
  el.onfocus = () => selectNav(el)
  el.onpointerenter = e => { if (e.pointerType !== 'touch') selectNav(el) }
}
function pause() {
  if (phase !== 'play') return
  record(); dialog('pause', 'Paused', '', []); selectNav($('continueRun')); planPreview()
}
function runStats() {
  dialog('stats', 'Drive stats', stat('Distance', distance(car.miles)) + stat('Drive time', clock(playing)) +
    stat('Longest clean stretch', distance(runClean)) + stat('Impacts', car.hits) + stat('Best clean drive', distance(stats.clean)) +
    stat('Best shuttle shift', stats.time ? clock(stats.time) : stats.jobs + ' / 5 trips') + stat('Best lap', stats.lap ? clock(stats.lap) : '—'),
    [['Back', back]], names[mode])
}
function planFromPause() {
  if (phase !== 'modal' || modalType !== 'pause') return
  transition('play'); toggleMap(); pauseMapReturn = true
}
function confirmRun(again) {
  dialog('leave', again ? 'Restart drive?' : 'Return to menu?', stat('Current run', distance(car.miles)) +
    '<p>This ends your current drive. Your records and settings stay saved.</p>',
    [['Cancel', back], [again ? 'Restart' : 'Main menu', again ? start : home]], names[mode])
}
on('continueRun', resume); on('statsRun', runStats); on('optionsRun', settings); on('helpRun', help)
on('mapRun', planFromPause); on('plaza', planFromPause); on('restartRun', () => confirmRun(true)); on('quitRun', () => confirmRun(false))
addEventListener('resize', planPreview)
function railKeys(k, e) {
  const paused = phase === 'modal' && modalType === 'pause'
  if (!paused && phase !== 'home') return false
  if (paused && k === 'KeyM') { e.preventDefault(); if (!e.repeat) planFromPause(); return true }
  const list = Array.from(document.querySelectorAll((paused ? '#pauseDeck' : '#home') + ' .navlist button'))
  const i = list.findIndex(b => b.classList.contains('chosen'))
  if (k === 'ArrowDown' || k === 'ArrowUp') {
    e.preventDefault(); list[(i + (k === 'ArrowDown' ? 1 : -1) + list.length) % list.length].focus({ preventScroll: true }); return true
  }
  if (!paused && (k === 'ArrowLeft' || k === 'ArrowRight')) {
    e.preventDefault(); const order = [1, 0, 2, 3]; chooseMode(order[(order.indexOf(mode) + (k === 'ArrowRight' ? 1 : 3)) % 4]); return true
  }
  if (k === 'Enter' && (e.target === document.body || list.includes(e.target))) {
    e.preventDefault(); if (!e.repeat) list[Math.max(i, 0)].click(); return true
  }
  return false
}
// Give touch users a way back from a clean photo.
$('tour').addEventListener('click', e => {
  if (e.target === $('tour')) $('tour').classList.remove('clearView')
})
{
  const q = document.createElement('canvas').getContext('2d')
  if (q) {
    const width = f => { q.font = '36px ' + f; return q.measureText('BHOuRi 268').width }
    document.documentElement.classList.toggle('altface', width('Impact,monospace') === width('monospace'))
  }
}
function back() { if (!started) home(); else if (modalType === 'pause') resume(); else if (modalType === 'finish') home(); else { transition('play'); pause() } }
function settings() {
  const seg = (id, opts, cur) => '<div class="seg-group">' + opts.map(([v, lbl]) => '<button data-s="' + id + '" data-v="' + v + '" class="' + (String(cur) === String(v) ? 'selected' : '') + '">' + lbl + '</button>').join('') + '</div>'
  const paints = '<div class="paint-row">' + carThemes.map((th, i) => '<button class="swatch ' + (paintIdx === i ? 'selected' : '') + '" data-sp="' + i + '" title="' + th.name + '" style="background:' + ['linear-gradient(135deg,#e73322 50%,#ffbe2e 50%)', 'linear-gradient(135deg,#1d6bb8 50%,#ffd84d 50%)', 'linear-gradient(135deg,#1f8d6c 50%,#b2f8dc 50%)', 'linear-gradient(135deg,#f0a512 50%,#1f333c 50%)', 'linear-gradient(135deg,#31424e 50%,#5df2c8 50%)'][i] + '"></button>').join('') + '</div>'
  dialog('settings', 'Settings & Garage',
    stat('Lighting', seg('tod', [[0, 'Day'], [1, 'Gold'], [2, 'Sunset'], [3, 'Night']], tod)) +
    stat('Headlights', seg('hl', [[0, 'Auto'], [1, 'Low'], [2, 'High'], [3, 'Off']], headlightMode)) +
    graphicsPanel() +
    stat('Ride Paint', paints) +
    stat('AI Traffic', '<button class="choice" id="traf">' + (trafficEnabled ? 'On' : 'Off') + '</button>') +
    stat('Minimap Mode', '<button class="choice" id="mm">' + (northUpMini ? 'North-Up' : 'Rotate') + '</button>') +
    musicPanel() +
    stat('All audio', '<button class="choice" id="audio">' + (sound ? 'On' : 'Off') + '</button>') +
    stat('Touch Pedals', '<button class="choice" id="touch">' + (pads ? 'On' : 'Off') + '</button>') +
    stat('Display', '<button class="choice" id="fs">' + (document.fullscreenElement ? 'Windowed' : 'Fullscreen') + '</button>'),
    [['Done', back]], 'IISER BHOPAL • 2.8 PREVIEW'
  )
  bindGraphics();bindMusic()
  document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    const k = b.dataset.s, v = b.dataset.v
    if (k === 'tod') setTod(+v)
    else if (k === 'hl') { headlightMode = +v; save('headlights', headlightMode); syncTodButtons() }
    settings()
  })
  document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { setPaint(+b.dataset.sp); settings() })
  on('traf', () => { trafficEnabled = !trafficEnabled; save('traffic', trafficEnabled); settings() })
  on('mm', () => { northUpMini = !northUpMini; save('northUp', northUpMini); settings() })
  on('audio', () => { mute(); settings() })
  on('touch', () => { pads = !pads; save('pads', pads); settings() })
  on('fs', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); settings() } catch (e) { label('fs', 'Use F11') } })
}
function help() {
  let h = pads
    ? stat('Steer & Drive', 'Left arrows · Right pedals (REV/BRK · BOOST · GO)') + stat('Reverse', 'Hold REV / BRK (auto-brakes then reverses like S)') + stat('Look Around', 'Swipe screen left/right like GTA mobile') + stat('Walk & Climb', 'Tap Walk → 360° Joystick + RUN / JUMP / ENTER') + stat('Map', 'Pinch to zoom · Drag to pan · Double-tap zoom · Quick chips') + stat('Recover', 'Hold circular arrow for 1 s')
    : stat('Accelerate / Brake / Rev', 'W / S or ↑ / ↓') + stat('Turbo Boost', 'Hold Shift') + stat('Handbrake / Drift', 'Space') + stat('Steer', 'A / D or ← / →') + stat('Exit / Enter & Climb Ladder', 'F  (W/S on ladder)') + stat('Manual reverse', 'Stop · Q then W · Q at rest for Drive') + stat('Lighting (4 modes)', 'L (Day / Golden / Sunset / Night)') + stat('Headlights / Flash', 'U  /  J') + stat('Camera / Aerial / Clear', 'C  /  V  /  G') + stat('Map / Views / Horn', 'M  /  B  /  H') + stat('Mouse look', 'Click the game once, then move the mouse · Esc unlocks and pauses') + stat('Pause / Recover', 'Esc  /  Hold R')
  dialog('help', 'Controls', stat('Campus radio',pads?'Tap ♫ for playback controls':'[ Previous · ] Next · \\ Pause or play')+stat('Campus Life · Free roam','Face a nearby object. E interacts or enters and exits vehicles. X whistles. Z ends practice or an outing. Space shoots during practice. Use a notice board for directions.')+h + '<p>Drive across any open surface. In Free roam, tap open ground on the map to travel. Use <strong>Exact pin</strong> or Shift-click to ignore landmark snapping. In Endurance, this sets a waypoint.</p><p>Open the map in Free roam. Select <strong>Skywalk → Explore on foot</strong> to climb the stairs. Use W to climb, the left and right arrow keys to turn, and C for first person. Hold R to return to the parked rickshaw. Select Hillside and drag the profile to choose a starting point. Heights above Main Gate are estimated.</p><p>Campus geometry is approximate. Map data © OpenStreetMap contributors · ODbL 1.0.</p>', [['Back', back]], 'CAMPUS DRIVE')
}
function credits() {
  dialog('credits', 'Donate & Credits',
    '<div class="donateQr" aria-label="Donate with UPI"><span>Support the ride</span><p>A little support goes a long way.</p><a href="upi://pay?pa=Q125399402@ybl&amp;pn=PhonePeMerchant&amp;mc=0000&amp;mode=02&amp;purpose=00" title="Open UPI payment"><img src="./__DONATE_QR__" alt="UPI QR code for Q125399402@ybl"></a><strong>Scan with any UPI app</strong></div>' +
    stat('Made by', 'Sahil Pandey · 4th year EECS') +
    stat('Special thanks', 'Sankul Rahate and Akshay Murmu') +
    stat('Also thanks to', 'Astra 6.3, Codex, and Helium') +
    stat('Map data', '© OpenStreetMap contributors · ODbL 1.0'),
    [['Back', back]], 'CAMPUS DRIVE')
}
function press(a) {
  if (phase !== 'play') return
  if (a === 'foot') toggleFoot(); else if (a === 'sit') toggleSit(); else if (a === 'eye') roadCamera(!roadView); else if (a === 'aerial') changeAerial(!aerial); else if (a === 'gear') switchGear(); else if (a === 'camera') switchView(); else if (a === 'map') toggleMap(); else if (a === 'horn') horn(); else if (a === 'headlights') cycleHeadlights(); else if (a === 'flash') { beamFlash = 0.35; fx(620, 740, .05, .02, 'triangle') } else keys[a] = true
}
function footArrow(code) { return code === 'ArrowLeft' ? 'panLeft' : code === 'ArrowRight' ? 'panRight' : null }
const control = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'gas', ArrowUp: 'gas', KeyS: 'reverse', ArrowDown: 'reverse', Space: 'brake', KeyQ: 'gear', ShiftLeft: 'boost', ShiftRight: 'boost', KeyU: 'headlights', KeyJ: 'flash', KeyC: 'camera', KeyF: 'foot', KeyT: 'sit', KeyG: 'eye', KeyV: 'aerial', KeyM: 'map', KeyH: 'horn', KeyR: 'reset' }
const flightCheat = 'FLYOVERME'
let flightCode = '', flightCodeTimer = 0
function captureFlightCode(k,e) {
  if (phase !== 'play' || !onFoot) { flightCode = ''; clearTimeout(flightCodeTimer); return false }
  if (flightCode && (k === 'ShiftLeft' || k === 'ShiftRight')) return true
  if (e.repeat) { if (flightCode) { e.preventDefault(); return true } return false }
  const pendingFootAction = flightCode === 'F'
  clearTimeout(flightCodeTimer)
  if (!/^Key[A-Z]$/.test(k)) {
    flightCode = ''
    if (pendingFootAction) press('foot')
    return false
  }
  const letter = k.slice(3), candidate = flightCode + letter
  if (flightCheat.startsWith(candidate)) flightCode = candidate
  else {
    flightCode = letter === 'F' ? 'F' : ''
    if (pendingFootAction) press('foot')
  }
  if (!flightCode) return false
  e.preventDefault()
  if (flightCode === flightCheat) {
    clearTimeout(flightCodeTimer)
    flightCode = ''
    toggleFlight()
  } else {
    flightCodeTimer = setTimeout(() => {
      const pendingFootAction = flightCode === 'F'
      flightCode = ''
      if (pendingFootAction) press('foot')
    }, 1000)
  }
  return true
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  let k = e.code
  if(phase==='modal'&&modalType==='settings'&&k!=='Escape')return
  if(phase==='play'&&['BracketLeft','BracketRight','Backslash'].includes(k)){
    e.preventDefault()
    if(!e.repeat)radioCommand(k==='BracketLeft'?-1:k==='BracketRight'?1:0)
    return
  }
  if (captureFlightCode(k,e)) return
  if(lifeKeys(k,e))return
  if (e.target.tagName === 'INPUT' && phase === 'map' && !e.target.closest?.('.hidden')) {
    if (k === 'Escape') { e.target.blur(); if (e.target.id === 'hillCursor') toggleMap() }
    return
  }
  if (k === 'KeyL' && ['play', 'tour', 'home'].includes(phase)) {
    e.preventDefault()
    if (!e.repeat) setTod(tod + 1)
    return
  }
  if (railKeys(k, e)) return
  if (tourKeys(k, e)) return
  if (k === 'Escape' || k === 'KeyP') { e.preventDefault(); if (e.repeat) return; if (phase === 'play') pause(); else if (phase === 'map') toggleMap(); else if (phase === 'modal') back(); return }
  if (phase === 'map' && (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') && k !== 'KeyM') return
  if (k === 'Enter' && phase === 'home' && e.target === document.body) { e.preventDefault(); pickStudent(); return }
  if ((phase === 'map' || phase === 'home') && k === 'KeyM' && !e.repeat) { toggleMap(); return }
  if (phase === 'play' && control[k]) {
    e.preventDefault()
    if (e.repeat) return
    if (['left', 'right', 'gas', 'reverse', 'boost', 'brake', 'reset'].includes(control[k])) physicalKeys.add(k)
    else press(control[k])
  }
})
addEventListener('keyup', e => physicalKeys.delete(e.code))
const safeCap = (el, pid) => { try { el.setPointerCapture(pid) } catch { } }
document.querySelectorAll('[data-key]').forEach(b => {
  b.onpointerdown = e => { if (phase !== 'play') return; e.preventDefault(); safeCap(b, e.pointerId); pressed.set(e.pointerId, b.dataset.key); b.classList.add('held') }
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => { pressed.delete(e.pointerId); b.classList.remove('held') }
})
// GTA Vice City Mobile camera swipe: slide thumb LEFT -> view turns LEFT, RIGHT -> RIGHT!
cvs.onpointerdown = e => {
  if (phase !== 'play') return
  if (!pads && e.pointerType === 'mouse' && cvs.requestPointerLock) {
    const request = cvs.requestPointerLock()
    if (request?.catch) request.catch(() => toast('Mouse capture unavailable.', 2))
    return
  }
  safeCap(cvs, e.pointerId)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, lt: performance.now(), a: camDrag, b: camTilt }
  camVelX = 0
}
cvs.onpointermove = e => {
  if (document.pointerLockElement === cvs) {
    const sens = 4.9 * sensitivity / Math.max(360, innerWidth)
    camDrag = angle(camDrag + e.movementX * sens)
    camTilt = clamp(camTilt + e.movementY * sensitivity * (inside ? -1.15 : 1.15) / Math.max(360, innerHeight), -.34, .62)
    camVelX = 0; camHoldUntil = liveTime + 1.9
    return
  }
  if (!drag || e.pointerId !== drag.id) return
  const now = performance.now(), dtMs = Math.max(8, now - drag.lt)
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y
  const sens = 4.9 * sensitivity / Math.max(360, innerWidth)
  const nextA = drag.a + dx * sens
  camVelX = clamp(((e.clientX - drag.lx) * sens) / (dtMs / 1000), -5.5, 5.5)
  camDrag = nextA
  camTilt = clamp(drag.b + dy * sensitivity * (inside ? -1.15 : 1.15) / Math.max(360, innerHeight), -.34, .62)
  drag.lx = e.clientX; drag.lt = now
  camHoldUntil = liveTime + 1.9
}
cvs.onpointerup = cvs.onlostpointercapture = cvs.onpointercancel = e => {
  if (drag?.id === e.pointerId) { drag = null; camHoldUntil = liveTime + 1.9 }
}
document.addEventListener('pointerlockchange', () => {
  drag = null; camVelX = 0
})
// Analog 360° walking joystick (multi-touch safe alongside right-thumb camera swipe!)
{
  const jz = $('joyZone'), jk = $('joyKnob')
  if (jz && jk) {
    const updateJoy = (e) => {
      const maxR = Math.max(38, jz.clientWidth * .31)
      const dx = e.clientX - joyOrigin.x, dy = e.clientY - joyOrigin.y
      const d = hypot(dx, dy)
      const cl = Math.min(d, maxR)
      const ux = d > 1e-4 ? dx / d : 0, uy = d > 1e-4 ? dy / d : 0
      jk.style.transform = 'translate3d(' + (ux * cl).toFixed(1) + 'px,' + (uy * cl).toFixed(1) + 'px,0)'
      const norm = cl / maxR
      const dead = .09
      const mag = norm <= dead ? 0 : (norm - dead) / (1 - dead)
      joyX = ux * mag
      joyY = -uy * mag // screen up (-dy) -> move forward (+joyY)
    }
    jz.onpointerdown = e => {
      if (phase !== 'play' || !onFoot) return
      e.preventDefault(); e.stopPropagation()
      safeCap(jz, e.pointerId)
      const r = jz.getBoundingClientRect()
      joyId = e.pointerId
      joyOrigin = { x: r.left + r.width * .5, y: r.top + r.height * .5 }
      jz.classList.add('active')
      updateJoy(e)
    }
    jz.onpointermove = e => {
      if (joyId !== e.pointerId) return
      e.preventDefault(); e.stopPropagation()
      updateJoy(e)
    }
    const endJoy = e => {
      if (joyId !== e.pointerId) return
      joyId = null; joyOrigin = null; joyX = joyY = 0
      jz.classList.remove('active')
      jk.style.transform = 'translate3d(0,0,0)'
    }
    jz.onpointerup = jz.onpointercancel = jz.onlostpointercapture = endJoy
  }
}
on('footActBtn', toggleFoot); on('footSitBtn', toggleSit)
let frozen271=false
function suspend() {
  frozen271=true;clearInput();acc=0;life.drag=null
  if(phase==='play')pause()
  pauseDecks()
  if(ac)ac.suspend().catch(()=>{})
  storeFleet271()
}
function regain271(){
  if(document.hidden||document.hasFocus&&!document.hasFocus())return
  frozen271=false;previous=performance.now();acc=0;repairFleet271()
  if(ac&&sound){ac.resume().then(resumeDecks).catch(()=>{})}
}
addEventListener('focus',regain271)
addEventListener('pagehide',suspend)
addEventListener('pageshow',regain271)
addEventListener('blur', suspend); document.addEventListener('visibilitychange', () => { if(document.hidden)suspend();else regain271() })
addEventListener('contextmenu', e => e.preventDefault())
function orient() { const portrait = innerHeight > innerWidth && touch && !upright; show('portrait', portrait); if (portrait && phase === 'play') pause(); if (phase === 'map') mapSize() }
addEventListener('resize', orient); on('vertical', () => { upright = true; orient() })
on('pauseBtn', pause); on('miniBtn', toggleMap); on('mapBtn', toggleMap); on('cam', switchView); on('hornBtn', horn)
document.querySelector('.gear').onclick = settings; document.querySelector('.how').onclick = help; on('creditsRun', credits); document.querySelector('.audio').onclick = mute
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => chooseMode(+b.dataset.mode))
on('start', pickStudent)
cvs.addEventListener('webglcontextlost', e => { e.preventDefault(); suspend(); show('loading'); label('loadstate', 'Restoring graphics…') })
cvs.addEventListener('webglcontextrestored', () => location.reload())
let lastRender = '', nextUi = 0
function frame(now) {
  if(frozen271||document.hidden){previous=now;requestAnimationFrame(frame);return}
  const elapsed=now-previous
  if(fpsCap){
    if(now+.5<nextDisplay){requestAnimationFrame(frame);return}
    const period=1000/fpsCap
    nextDisplay=(nextDisplay&&now-nextDisplay<period?nextDisplay:now)+period
  }
  adapt(elapsed);musicTick(now)
  let dt = clamp(elapsed / 1000, 0, .1); previous = now
  boostCamera = mix(boostCamera, isBoosting ? 1 : 0, 1 - Math.exp(-dt * 3.2))
  const key = [phase, tod, quality, cvs.width, cvs.height, started].join('-')
  if (phase === 'play') {
    t += dt; acc += dt
    while (acc >= 1 / 60 && phase === 'play') { tick(1 / 60); acc -= 1 / 60 }
    render(); if (playing >= nextUi || nextUi > playing + .2) { hud(); motor(); nextUi = playing + .05 }
  } else if ((phase === 'home' && !reduceMotion) || phase === 'tour' || phase==='choose' || phase==='social'&&life.dialog?.subject || key !== lastRender) {
    t += dt
    if (phase === 'home') updateTraffic(dt)
    if (phase === 'tour' && tourAutoOrbit) { tourState.angle += dt * 0.22; tourDirty = true }
    render()
  }
  lastRender = key; requestAnimationFrame(frame)
}
let tourDirty = true, tourIndex = 0, tourHome = false, tourAim = null, tourOrigin = null, tourState = null, tourDrag = null
