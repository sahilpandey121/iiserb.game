function todIconName() { return tod === 0 ? 'sun' : tod === 1 ? 'sunset' : tod === 2 ? 'sunset' : 'moon' }
function syncTodButtons() {
  document.querySelectorAll('.tod-btn').forEach(b => {
    b.innerHTML = icon(todIconName()) + '<span class="pill-txt">' + todNames[tod] + '</span>'
    b.classList.toggle('active', tod >= 2)
  })
  const tt = $('tourTodBtn'); if (tt) tt.innerHTML = icon(todIconName()) + ' ' + todNames[tod]
  document.querySelectorAll('[data-tod]').forEach(b => b.classList.toggle('selected', Number(b.dataset.tod) === tod))
  document.querySelectorAll('[data-paint]').forEach(b => b.classList.toggle('selected', Number(b.dataset.paint) === paintIdx))
  document.querySelectorAll('[data-paint]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.paint) === paintIdx))
  const now = carThemes[paintIdx].name
  document.querySelector('.sunbar .paint-row').setAttribute('aria-label', 'Vehicle paint · ' + now)
  const sun = document.querySelector('#home .tod-btn')
  sun.title = todNames[tod] + ' · Switch lighting (L)'; sun.setAttribute('aria-label', sun.title)
  const lb = $('lightsBtn')
  if (lb) {
    const on = effectiveHeadlights() > 0.1
    lb.classList.toggle('active', on && headlightMode !== 2)
    lb.classList.toggle('mint-active', headlightMode === 2)
  }
}
function setTod(n) {
  tod = ((n % 4) + 4) % 4
  save('tod', tod)
  syncTodBodyAttr()
  syncTodButtons()
  tourDirty = true
  if (phase === 'play') toast(todNames[tod] + (tod >= 2 ? ' • Street lights ON' : ''), 1.15)
}
function cycleHeadlights() {
  headlightMode = (headlightMode + 1) % 4
  save('headlights', headlightMode)
  syncTodButtons()
  toast('Headlights: ' + ['Auto', 'Low beam', 'High beam', 'Off'][headlightMode], 1.0)
  fx(520, 680, .06, .03, 'triangle','ui')
}
function setPaint(i) {
  paintIdx = clamp(i, 0, carThemes.length - 1)
  save('paint', paintIdx)
  syncTodButtons()
  fx(440, 580, .07, .03, 'triangle')
}
function chooseMode(i) {
  mode = i; save('mode', i)
  document.querySelectorAll('[data-mode]').forEach(b => { let on = Number(b.dataset.mode) === i; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on) })
  label('brief', desc[i])
  const rec = i === 0 ? 'Best clean drive <strong>' + distance(stats.clean) + '</strong>'
    : i === 1 ? stops.length + ' stops • ' + allLights.length + ' street lights'
      : i === 2 ? (stats.time ? 'Fastest shift <strong>' + clock(stats.time) + '</strong>' : 'Best shift <strong>' + stats.jobs + ' / 5 trips</strong>')
        : (stats.lap ? 'Best campus lap <strong>' + clock(stats.lap) + '</strong>' : '8 checkpoints • Main Gate loop')
  $('record').innerHTML = icon(i === 1 ? 'map' : i === 3 ? 'flag' : 'cup') + rec
  syncTodButtons()
}
function clearInput() {
  physicalKeys.clear()
  for (let k in keys) delete keys[k]; pressed.clear(); document.querySelectorAll('.held').forEach(e => e.classList.remove('held')); drag = null; resetFor = 0
  joyId = null; joyX = joyY = 0; joyOrigin = null
  const jz = $('joyZone'), jk = $('joyKnob')
  if (jz) jz.classList.remove('active')
  if (jk) jk.style.transform = 'translate3d(0,0,0)'
}
function transition(s) {
  if (s !== 'play' && s !== 'social' && document.pointerLockElement === cvs) document.exitPointerLock()
  if (phase === 'map' && s !== 'map') pauseMapReturn = false; if (s === 'home') selectNav($('start'))
  show("tour", s === "tour")
  life.focus=null;show('arrival270',s==='choose');show('talk270',s==='social');show('lifePrompt',false)
  clearInput(); nextDisplay=0; phase = s; show('home', s === 'home'); show('hud', s === 'play'); show('modal', s === 'modal'); show('atlas', s === 'map')
  document.body.classList.toggle('mobile', pads); motor(); previous = performance.now()
}
function home() {
  started = false; resetCar(); inside = false; nav = null; marker = null; path = []; chooseMode(mode); audioIcon(); transition('home')
}
function start() {
  wake(); resetCar(); startVehicle271(); inside = false; started = true; playing = 0; liveTime = 0; trips = 0; passenger = false; remaining = 480; stopIndex = 0; cpIndex = 0; boostFuel = 100; isBoosting = false; boostSpent = false; boostCamera = 0; lastBumpId = null; helpTime = 14; toastFor = 0; routeNext = 0; nav = null; marker = null; path = []; acc = 0; particles.length = 0
  for (let p of packs) { p.live = true; p.used = -1; p.other.clear() }
  if (mode === 1) { const p = targets[48]; warp(p.x - 1.58 * C(p.yaw), p.z - 1.58 * S(p.yaw), p.yaw); arrivalLabel = p; car.lock = 0 }
  if (mode === 2) mission(false, true)
  if (mode === 3) {
    const s = targets[timeTrialIdx[0]]
    warp(s.x, s.z, s.yaw); cpIndex = 1; nav = targets[timeTrialIdx[1]]; routeNext = 0
    toast('GO! Hit Checkpoint 1 → Flag Circle', 1.8); chime([[523, 0, .12], [659, 90, .12], [784, 180, .24]])
  }
  transition('play'); route(); syncTodButtons(); hud()
}
function clock(v) { return Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0') }
function distance(v) { return v >= 1000 ? (v / 1000).toFixed(2) + ' km' : Math.floor(v) + ' m' }
function toast(msg, time = 1.8) { report = msg; toastFor = time }
function record() {
  if (!started || mode === 1) return
  if (mode === 0) { stats.clean = Math.max(stats.clean, Math.floor(runClean)); stats.total = Math.max(stats.total, Math.floor(car.miles)) }
  if (mode === 2) { stats.jobs = Math.max(stats.jobs, trips); if (trips >= 5 && (!stats.time || playing < stats.time)) stats.time = Math.ceil(playing) }
  if (mode === 3 && cpIndex >= timeTrialIdx.length) { if (!stats.lap || playing < stats.lap) stats.lap = Math.ceil(playing) }
  save('records', stats)
}
function mission(riding, first = false) {
  passenger = riding
  let next = first ? 1 : (stopIndex + (riding ? 1 : 3)) % stops.length
  if (!first) {
    const pool = stops.map((p, i) => ({ i, d: dist(p, car) })).filter(n => n.d > (riding ? 110 : 36) && n.d < (riding ? 340 : 190))
    if (pool.length) next = choose(pool).i
  }
  stopIndex = next; nav = stops[next]; routeNext = 0
}
function pickup(p) {
  p.live = false; p.used = car.miles; p.other.clear()
  for (let q of packs) if (!q.live && q !== p) q.other.add(p.id)
  const g = Math.min(100 - car.battery, 20); car.battery += g; car.packs++; routeNext = 0
  toast('Battery  +' + Math.round(g) + '%', 1.3); fx(385, 946, .16, .055, 'triangle')
}
function route() {
  routeNext = playing + 1.15
  if (mode === 3) {
    nav = targets[timeTrialIdx[Math.min(cpIndex, timeTrialIdx.length - 1)]]
  } else if (mode !== 2) {
    nav = marker
    if (mode === 0 && !marker && car.battery <= 32) {
      let low = Infinity, chosen
      const near = packs.filter(p => p.live).sort((a, b) => dist(a, car) - dist(b, car)).slice(0, 5)
      for (let p of near) {
        let list = pathTo(car, p), cost = 0
        if (!list.length) continue
        for (let j = 1; j < list.length; j++) cost += dist(list[j], list[j - 1])
        if (cost < low) { chosen = p; low = cost }
      }
      nav = chosen
    }
  }
  path = nav ? pathTo({ ...(onFoot?player:car) }, nav) : []
}
function switchGear() {
  if (onFoot || phase!=='play') return
  if (car.speed!==0) { toast('Brake to a stop first'); return }
  car.manualReverse = car.gear===1
  car.gear = car.manualReverse ? -1 : 1
  toast(car.manualReverse ? 'Manual R · GO reverses' : 'Drive', .85)
  hud()
}
function switchView() { if (onFoot && !aerial && !roadView) { inside = !inside; camTilt = 0; toast(inside ? 'First person' : 'Follow camera', .9); return } if (roadView) { roadCamera(false); return } if (aerial) { changeAerial(false); return } inside = !inside; camDrag = camTilt = 0; camYaw = car.yaw; toast(inside ? 'Driver view' : 'Chase view', .8) }
function warp(x, z, yaw = PI / 2) {
  if(active271?.brokenAt)active271=loanVehicle271({x,z,yaw})
  contact271=false;nextScan271=0
  resetLife270()
  document.body.classList.remove('foot')
  player.sitting = false; player.bench = null; joyX = joyY = 0
  onFoot = false; player.onLadder = false; player.ladder = null; player.nearLadder = null
  player.nearCar = false; player.flying = false; isBoosting = false; boostSpent = false; car.braking = false; car.bump = 0; car.surface = surface(x, z)
  Object.assign(car, { x, z, yaw, gear: 1, manualReverse: false, speed: 0, steer: 0, lean: 0, bounce: 0, lastSafe: { x, z, yaw }, lock: .3 }); camYaw = yaw; camDrag = camTilt = 0; history = []; hitID = null; clearInput(); routeNext = 0
}
function recover() {
  let p = car.lastSafe; warp(p.x, p.z, p.yaw); car.clean = 0; car.recoveries++; toast('Back on track'); fx(180, 95, .15)
}
function collide() {
  const cfg=config271(active271);localFleet271(car,6)
  let contact = null, peak = 0
  let a = car.yaw, forwardX = S(a), fz = -C(a)
  for (let rep = 0; rep < 3; rep++)for (let u of cfg.discs) {
    let x = car.x + forwardX * u, z = car.z + fz * u, r = cfg.radius
    for (let o of nearby(x, z)) {
      if (!o.kind) continue
      let dx = x - o.x, dz = z - o.z
      if (o.len2) { const k = clamp((dx * o.vx + dz * o.vz) / o.len2, 0, 1); dx -= k * o.vx; dz -= k * o.vz } else if (!o.r) { dx -= clamp(dx, -o.w, o.w); dz -= clamp(dz, -o.d, o.d) }
      let rr = o.r + r, d2 = dx * dx + dz * dz; if (d2 >= rr * rr) continue
      let d = Math.sqrt(d2) || .0001, nx = dx / d, nz = dz / d, dep = rr - d + .001
      car.x += nx * dep; car.z += nz * dep
      let normal = Math.max(0, -(forwardX * nx + fz * nz) * car.speed)
      if (!contact || normal > peak) { contact = o; peak = normal }
    }
    const cross=fleetContact271(x,z,r)
    if(cross&&(!contact||cross.norm>peak)){contact=cross.obj;peak=cross.norm}
    let tx = clamp(x, ext[0] + r, ext[1] - r), tz = clamp(z, ext[2] + r, ext[3] - r)
    if (tx !== x || tz !== z) { car.x += tx - x; car.z += tz - z; peak = Math.abs(car.speed); contact = 'boundary' }
  }
  if (contact) {
    if(!contact271&&impact271(active271,peak))fx(138,33,.32,.18,'sawtooth','vehicle')
    contact271=true
    if (peak > 1.3 || Math.abs(car.speed) < .7) car.speed = 0; else car.speed *= Math.max(.12, 1 - peak * .24)
    hitID = contact; clearTime = 0
  }
  return contact
}
function held(k) {
  if (keys[k]) return true
  for (const code of physicalKeys) {
    const action = (onFoot && footArrow(code)) || control[code]
    if (action === k) return true
  }
  for (const v of pressed.values()) if (v === k) return true
  return false
}
function tick(dt) {
  const c = car;fleetTick271();tickLife270(dt)
  playing += dt; liveTime += dt; toastFor = Math.max(0, toastFor - dt); shake *= Math.exp(-dt * 10); impactFlash = Math.max(0, impactFlash - dt); c.lock = Math.max(0, c.lock - dt); beamFlash = Math.max(0, beamFlash - dt)
  if (mode === 2) { remaining -= dt; if (remaining <= 0) { finish('Time’s up'); return } }
  if (onFoot) {
    if (held('reset')) {
      resetFor += dt
      if(resetFor>=1){
        if(life.game)abandon270()
        if(active271&&!active271.brokenAt){
          onFoot=false;player.onLadder=false;player.sitting=false;player.flying=false;player.ladder=player.bench=null
          document.body.classList.remove('foot');roadCamera(false);inside=aerial=false
          camYaw=car.yaw;camDrag=camTilt=camVelX=camHoldUntil=0;clearInput();toast('Returned to your vehicle.');return
        }
        const [x,z]=safeFoot271(player)
        Object.assign(player,{x,z,y:playerGroundY(x,z,groundY(x,z)),vx:0,vy:0,vz:0,speed:0,onLadder:false,ladder:null,sitting:false,bench:null,grounded:true})
        clearInput();resetFor=0;toast('Moved to nearby clear ground.');return
      }
    } else resetFor = 0
    const keepYaw = camYaw, keepDrag = camDrag, keepTilt = camTilt
    tickFoot(dt)
    if (aerial) { camYaw = keepYaw; camDrag = keepDrag; camTilt = keepTilt }
    if (playing >= routeNext) route()
    updateTraffic(dt)
    updateParticles(dt)
    if (sound && tod === 3 && Math.random() < dt * 0.45) fx(4200 + Math.random() * 500, 4100, .06, .004, 'sine','environment')
    return
  }
  if(active271?.brokenAt){leaveVehicle271(true);return}
  if (held('reset')) { resetFor += dt; if (resetFor >= 1) recover() } else resetFor = 0
  let x = c.x, z = c.z, old = c.surface, s = surface(x, z); c.surface = s
  let speed = Math.abs(c.speed)
  const go = held('gas'), rev = held('reverse')
  let gas = false, brake = held('brake') || (go && rev)
  // Only the stopped selector latches R. Automatic reverse leaves GO in normal mode.
  if (!brake && (go || rev)) {
    const requested = rev || c.manualReverse ? -1 : 1
    if (c.gear !== requested && speed > .25) brake = true
    else { c.gear = requested; gas = c.lock <= 0 }
  }
  c.braking = brake
  // Turbo Boost (Shift)
  const boostHeld = held('boost')
  if (!boostHeld) boostSpent = false
  isBoosting = boostHeld && !boostSpent && gas && c.gear === 1 && boostFuel > 1 && c.lock <= 0
  if (isBoosting) {
    boostFuel = Math.max(0, boostFuel - dt * 28)
    if (boostFuel <= 1) boostSpent = true
  }
  else boostFuel = Math.min(100, boostFuel + dt * 13)
  // Speed-responsive steering with extra handbrake snap
  let turn = Number(held('right')) - Number(held('left'))
  const cfg=config271(active271),limp=active271?.crashes>=CRASH_SLOW
  let steerTarget = turn * cfg.steer * mix(.66, brake && speed > 5 ? .42 : .28, clamp(speed / 9, 0, 1))
  c.steer = mix(c.steer, steerTarget, 1 - Math.exp(-(turn ? 8.5 : 11.5) * dt))
  // Punchier electric torque & faster reverse!
  let vmax=(c.gear===1?cfg.limits[s]*(isBoosting?1.23:1)/3.6:cfg.reverse)*(limp?.52:1)
  let drag = s === 2 ? 1.15 : .68
  let slope = grade(x, z, c.yaw) * c.gear
  let accel = cfg.acc*(isBoosting?1.56:1)*(limp?.5:1) * (1 - .46 * speed / vmax)
  // At rest the parking brake holds. When coasting, gravity opposes
  // uphill travel and reduces drag on descents, in either gear.
  const gravity = clamp(9.81 * slope / Math.sqrt(1 + slope * slope), -1.65, 1.65)
  let force = gas ? accel - gravity : speed < .045 ? -drag : -drag - gravity - .0011 * speed * speed
  if (brake) force = -15.5
  if (speed > vmax) force = Math.min(force, -2.4)
  speed = clamp(speed + dt * force, 0, Math.max(speed, vmax))
  c.speed = c.gear * speed
  const turnRate = cfg.turn*(brake && speed > 4 ? .796 : 1)
  c.yaw = angle(c.yaw + c.speed / turnRate * Math.tan(c.steer) * dt)
  c.x += S(c.yaw) * c.speed * dt; c.z -= C(c.yaw) * c.speed * dt
  let contact = collide();if(onFoot)return
  if (!contact) { clearTime += dt; if(clearTime>.11){hitID=null;contact271=false} }
  let travel = Math.min(hypot(c.x - x, c.z - z), speed * dt)
  if (travel < .00001) travel = 0
  c.spin = (c.spin + travel / .283 * c.gear) % TAU
  c.lean = mix(c.lean, clamp(c.steer * speed * speed * .007, -.135, .135), 1 - Math.exp(-7 * dt))
  if (old !== s && speed > .9) c.bump = .045
  // Physical speed breaker bump!
  const hitBump = speedBumps.find(b => hypot(c.x - b.x, c.z - b.z) < b.r)
  if (hitBump && lastBumpId !== hitBump && speed > 1.8) {
    c.bump = Math.min(.14, .035 + speed * .008)
    shake = Math.max(shake, Math.min(.09, speed * .004))
    fx(110, 48, .12, .055, 'triangle','vehicle')
    lastBumpId = hitBump
  } else if (!hitBump) lastBumpId = null
  c.bump = (c.bump || 0) * .88; c.bounce = (s === 2 ? .022 : s === 1 ? .008 : .003) * S(c.miles * 6.1) * speed / 6 + c.bump
  c.miles += travel
  if (!contact) c.clean += travel
  runClean = Math.max(runClean, c.clean)
  // Subtle particles: grass dust, boost trail
  if (speed > 2.5 && s === 2 && Math.random() < 0.35) {
    spawnParticle(c.x - S(c.yaw) * 1.1, groundY(c.x, c.z) + .2, c.z + C(c.yaw) * 1.1, (Math.random() - .5) * .8, .6 + Math.random() * .5, (Math.random() - .5) * .8, .42, .45, .82, .72, .52, .36)
  }
  if (isBoosting && Math.random() < 0.6) {
    spawnParticle(c.x - S(c.yaw) * 1.35 + (Math.random() - .5) * .5, groundY(c.x, c.z) + .45, c.z + C(c.yaw) * 1.35 + (Math.random() - .5) * .5, (Math.random() - .5) * .4, .35, (Math.random() - .5) * .4, .28, .38, .36, .95, .82, .65)
  }
  if (!contact && !blocked(c.x, c.z, 1.8) && travel > 0 && (history.length === 0 || dist(c, history.at(-1)) > 1.75)) {
    history.push({ x: c.x, z: c.z, yaw: c.yaw }); if (history.length > 3) c.lastSafe = history.shift()
  }
  if (mode === 0 || mode === 2) {
    c.battery = Math.max(0, c.battery - travel * [.085, .10, .145][s] * (isBoosting ? 1.35 : 1) * clamp(1 + slope * 3.8, .68, 1.55))
    if (c.battery < .000001) { c.battery = 0; finish('Out of charge'); return }
    for (let p of packs) {
      if (!p.live && c.miles - p.used >= 500 && p.other.size >= 2) p.live = true
      if (p.live && c.battery < 99.99 && dist(p, c) < 2.45) {
        pickup(p)
        burstParticles(p.x, groundY(p.x, p.z) + 1.0, p.z, 14, 1.0, 0.85, 0.25, 3.8, 0.42)
      }
    }
  }
  if (mode === 2 && nav && dist(c, nav) < 6.0 && Math.abs(c.speed) < 1.1) {
    if (passenger) {
      trips++; if (trips === 5) { chime([[523, 0, .15], [659, 100, .15], [784, 200, .15], [1046, 320, .32]]); finish('Shift complete'); return }
      c.battery = Math.min(100, c.battery + 22); remaining += 30; toast('Rider dropped off  •  +30 s'); mission(false)
      chime([[587, 0, .12], [880, 100, .2]])
    } else { toast('Rider on board!'); mission(true); chime([[440, 0, .12], [659, 90, .18]]) }
    burstParticles(nav.x, groundY(nav.x, nav.z) + 1.1, nav.z, 12, .38, .96, .78, 3.2, 0.38)
  }
  if (mode === 3 && nav && dist(c, nav) < 7.8) {
    cpIndex++
    burstParticles(nav.x, groundY(nav.x, nav.z) + 1.3, nav.z, 16, 1.0, .82, .25, 4.5, 0.48)
    if (cpIndex >= timeTrialIdx.length) {
      chime([[523, 0, .15], [659, 90, .15], [784, 180, .15], [1046, 290, .36]])
      finish('Campus Lap Complete!'); return
    }
    nav = targets[timeTrialIdx[cpIndex]]; routeNext = 0
    toast('Checkpoint ' + (cpIndex - 1) + ' / ' + (timeTrialIdx.length - 1) + '  •  Next: ' + nav.name, 1.8)
    chime([[523, 0, .1], [784, 80, .18]])
  }
  if (!life.trip && marker && dist(c, marker) < 5.5) { marker = null; routeNext = 0; toast('Waypoint reached'); chime([[523, 0, .12], [659, 80, .18]]) }
  if (playing >= routeNext) route()
  if (!drag) {
    if (Math.abs(camVelX) > .001) { camDrag = angle(camDrag + camVelX * dt); camVelX *= Math.exp(-dt * 6.5) }
    if (liveTime > camHoldUntil) { camDrag *= Math.exp(-dt * 2.2); camTilt *= Math.exp(-dt * 2.8) }
  }
  camYaw += angle(c.yaw - camYaw) * (1 - Math.exp(-dt * 6.5))
  updateTraffic(dt)
  updateParticles(dt)
  // Night cricket ambient pulse
  if (sound && tod === 3 && Math.random() < dt * 0.45) fx(4200 + Math.random() * 500, 4100, .06, .004, 'sine','environment')
}
// Dedicated color and depth attachments. Material 178 remains hostel trim.
function createRearTarget(size) {
  const color = gl.createTexture(), depth = gl.createRenderbuffer(), fb = gl.createFramebuffer()
  let complete = false
  try {
    if (!color || !depth || !fb) return null
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, color)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, size, size)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, size, size)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
    complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE && gl.getError() === gl.NO_ERROR
    return complete ? { fb, color, depth, size } : null
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindRenderbuffer(gl.RENDERBUFFER, null)
    gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0)
    if (!complete) { gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(depth); gl.deleteTexture(color) }
  }
}
function rearPass(x, y, z, a, tm) {
  if (cvs.width < 256 || cvs.height < 256 || gl.isContextLost()) { hasReflection = false; return }
  const size = quality === 'Low' ? (graphics.width < 800 ? 96 : 160) : 256
  if (rearTarget && rearTarget.size !== size) {
    gl.deleteTexture(rearTarget.color); gl.deleteRenderbuffer(rearTarget.depth); gl.deleteFramebuffer(rearTarget.fb)
    rearTarget = null; hasReflection = false
  }
  if (rearTarget === null) rearTarget = createRearTarget(size) || false
  if (!rearTarget) { hasReflection = false; return }
  if (hasReflection && mirrorOrigin && tm >= mirrorTick && tm - mirrorTick < 1 / graphics.mirror &&
    (quality === 'Low' ? hypot(x - mirrorOrigin.x, z - mirrorOrigin.z) < 7 && Math.abs(angle(a - mirrorOrigin.a)) < .26 :
      hypot(x - mirrorOrigin.x, z - mirrorOrigin.z) < 1 && Math.abs(angle(a - mirrorOrigin.a)) < .05) && mirrorOrigin.tod === tod) return
  const f = uni([-S(a), -.109 - grade(x, z, a), C(a)])
  const cam = view([x + S(a) * .52, y + 1.427, z - C(a) * .52], f, 63 * rad, 1.69, 260)
  hasReflection = false
  try {
    world(cam, x, z, tm, true)
    drawTraffic(); streetLife(tm, car); drawDogs(tm, onFoot ? player : car)
    mirrorTick = tm; mirrorOrigin = { x, z, a, tod }; hasReflection = true
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, cvs.width, cvs.height)
  }
}



function render() {
  const nowMs = performance.now()
  const rDt = lastRomanceTs ? clamp((nowMs - lastRomanceTs) / 1000, 0, .08) : .016
  lastRomanceTs = nowMs
  const rTarget = (started && phase === 'play' && onFoot && player.sitting && player.bench?.name === 'my best seat') ? 1 : 0
  if (Math.abs(romanceMix - rTarget) > .001) {
    romanceMix = rTarget > romanceMix ? Math.min(1, romanceMix + rDt * .85) : Math.max(0, romanceMix - rDt * .65)
    syncRomanceFx()
  }
  if(phase==='choose'){showStudent();return}
  if(phase==='social'&&showConversation())return
  if (phase === 'tour') { drawTour(); return }
  const ar = cvs.width / cvs.height, mm = !started
  let y = groundY(car.x, car.z), e, look, fov
  if (mm) {
    let a0 = spawn.yaw - PI / 2 + (reduceMotion?0:0.14 * S(t * 0.22)), vec = (x, y, z) => [car.x + x * C(a0) - z * S(a0), groundY(car.x, car.z) + y, car.z + x * S(a0) + z * C(a0)]
    if (ar <= 1) { e = vec(3.61, 1.54, 4.19); fov = clamp(42 / ar, 49, 78); look = uni(sub(vec(0, 1.08 + 2.28 * Math.tan(fov * PI / 360), 0), e)) }
    else {
      const a = ar < 1.55 ? 1.18 : 1
      e = vec(3.65 * a, 1.56 + (reduceMotion?0:0.12 * S(t * 0.35)), 4.18 * a); look = uni(sub(vec(-.96, .96, .75), e)); fov = clamp(45 * 1.7 / ar, 44, 61)
    }
  } else if (aerial) {
    const a = camDrag, d = altitude * (.29 + camTilt * .71)
    const subject = onFoot ? player : car, h = onFoot ? player.y : y
    e = [subject.x - S(a) * d, h + altitude, subject.z + C(a) * d]
    look = uni(sub([subject.x, h, subject.z], e)); fov = clamp(61 * 1.72 / ar, 45, 67)
  } else if (onFoot) {
    const a = camYaw + camDrag
    const sitting = !!player.sitting
    const d = sitting ? 5.65 : player.onLadder ? 4.35 : 3.9 + clamp(player.speed / 5.6, 0, 1) * .65
    const target = [player.x, player.y + (sitting ? .62 : 1.38), player.z]
    const to = [-S(a) * d, (sitting ? 1.55 : player.onLadder ? .85 : 1.05) + camTilt * 2.8, C(a) * d]
    let cut = 1
    if (!player.flying) {
      for (let k = .22; k < 1; k += .05) {
        let x = target[0] + to[0] * k, z = target[2] + to[2] * k
        if (cameraBlocked271(x,z,target[1]+to[1]*k)||nearby(x, z).some(o => o.kind && o.h > target[1] + to[1] * k - groundY(x, z) - .12 && separation(x, z, o) < .24)) { cut = Math.max(.25, k - .06); break }
      }
    }
    const st = stairBelow(player.x, player.z)
    if (st) to[1] -= clamp((skyFloor - terrainAt(...st.r.low)) / st.r.length * C(a - lawnAngle) * d, -1.28, 1.24)
    e = add(target, mul(to, cut))
    e[1] = Math.max(e[1], terrainAt(e[0], e[2]) + .45)
    look = uni(sub([player.x + S(a) * (sitting ? 2.8 : .5), player.y + (sitting ? .58 : 1.28), player.z - C(a) * (sitting ? 2.8 : .5)], e))
    fov = (sitting ? 76 : clamp(60 * 1.7 / ar, 54, 70)) + (sitting ? 0 : 4.5 * player.sprintMix * ease(player.speed / 4.2))
    if (cameraShake && !reduceMotion && shake > .001) e[1] += shake * S(t * 109)
    if (inside || roadView) {
      const sway = !reduceMotion && player.grounded && !sitting ? S(player.stride * 2) * Math.min(.019, player.speed * .005) : 0
      e = [player.x, player.y + (sitting ? .74 : 1.613) + sway - player.landingDip * .32, player.z]
      const st = stairBelow(player.x, player.z)
      const rise = st ? (skyFloor - terrainAt(...st.r.low)) / st.r.length * C(a - lawnAngle) : 0
      let pitch = clamp(rise, -.48, .42) - (sitting ? .03 : .086) + (inside ? 1 : -1) * camTilt
      look = uni([S(a), pitch, -C(a)]); fov = sitting ? 82 : 71
    }
    world(view(e, look, clamp(fov+(started&&!aerial?fovOffset:0),34,100) * rad, ar), player.x, player.z, t)
    items(car, t, started && (mode === 0 || mode === 2), started ? nav : null); streetLife(t, player); drawTraffic(); drawBirds(t); drawDogs(t, player); vehicle(car, t, false, true); if (!inside && !roadView) drawHero(player, t); renderAllGlows(camera, t)
    return
  } else if (roadView) {
    let a = car.yaw + camDrag
    e = [car.x, y + 1.59 + (reduceMotion?0:car.bounce * .71), car.z]
    const slope = (groundY(car.x + S(a) * 3, car.z - C(a) * 3) - groundY(car.x - S(a) * 3, car.z + C(a) * 3)) / 6
    look = uni([S(a), -.087 - camTilt + slope, -C(a)]); fov = clamp(60 * 1.72 / ar, 53, 70)
  } else if (inside) {
    e = [car.x + S(car.yaw) * .315, y + config271(active271).seat + (reduceMotion?0:car.bounce), car.z - C(car.yaw) * .315]
    look = uni([S(car.yaw + camDrag), -.114 + camTilt + grade(car.x, car.z, car.yaw), -C(car.yaw + camDrag)]); fov = 73
  } else {
    const a = camYaw + camDrag, v = Math.abs(car.speed), d = 7.15 + v * .075
    const target = [car.x, y + 1.27, car.z], to = [-S(a) * d, 1.90 + camTilt * 3.4, C(a) * d]
    let cut = 1
    for (let k = .22; k < 1; k += .04) {
      let x = target[0] + to[0] * k, z = target[2] + to[2] * k
      if (cameraBlocked271(x,z,target[1]+to[1]*k)||nearby(x, z).some(o => o.kind && o.h > target[1] + to[1] * k - groundY(x, z) - .16 && separation(x, z, o) < .27)) { cut = Math.max(.19, k - .055); break }
    }
    e = add(target, mul(to, cut)); e[1] += Math.max(0, (.67 - cut) * 4.3); e[1] = Math.max(e[1], groundY(e[0], e[2]) + .54)
    let slope = (groundY(car.x + S(a) * 2, car.z - C(a) * 2) - groundY(car.x - S(a) * 2, car.z + C(a) * 2)) / 4
    e[1] -= slope * d * cut; e[1] = Math.max(e[1], groundY(e[0], e[2]) + .55)
    let gaze = [car.x + S(a) * 1.72, y + 1.24 + Math.min(.21, v * .02) + slope * 1.72, car.z - C(a) * 1.72]
    const dFlag = hypot(flagCentre[0] - car.x, flagCentre[1] - car.z), toward = ((flagCentre[0] - car.x) * S(a) - (flagCentre[1] - car.z) * C(a)) / Math.max(1, dFlag)
    let flagView = reduceMotion?0:ease((153 - dFlag) / 46) * ease((dFlag - 14) / 33) * ease((toward - .67) / .26)
    gaze[1] += .87 * flagView
    look = uni(sub(gaze, e)); fov = clamp(61 * 1.7 / ar, 57, 72) + 11 * flagView + (reduceMotion?0:7.5 * boostCamera)
    if (cut < .51) look = uni(sub(target, e))
  }
  if (cameraShake && !reduceMotion && shake > .001) e[1] += shake * S(t * 109)
  if (inside && started && !aerial && !roadView&&active271?.kind==="rickshaw") rearPass(car.x, y, car.z, car.yaw, t)
  world(view(e, look, clamp(fov+(started&&!aerial?fovOffset:0),34,100) * rad, ar), onFoot ? player.x : car.x, onFoot ? player.z : car.z, t)
  items(car, t, started && (mode === 0 || mode === 2), started ? nav : null); streetLife(t, car); drawTraffic(); drawBirds(t); drawDogs(t, car); if (!roadView) vehicle(car, t, inside, onFoot); if (onFoot) drawHero(player, t); renderAllGlows(camera, t)
}

// The 2D and 3D renderers share every footprint, road segment and landmark.
const chart = document.createElement('canvas'), mapW = 2310, mapH = 1000
let aerial = false, altitude = 144, arrivalLabel = null
