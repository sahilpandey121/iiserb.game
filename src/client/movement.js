const icons = {
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0Z"/><circle cx="12" cy="10" r="3"/>',
  bulb: '<path d="M9 18h6m-5 3h4M12 2a7 7 0 00-4 12.7c.6.5 1 1.2 1 2h6c0-.8.4-1.5 1-2A7 7 0 0012 2z"/>',
  bolt: '<path fill="currentColor" d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/>',
  sunset: '<path d="M12 10V4m-6.36 6.36L4.22 8.95m14.14 1.41l1.42-1.41M2 18h20M5 22h14m-2-4a5 5 0 00-10 0"/>',
  moon: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  aerial: '<path d="M12 3l8 5v8l-8 5-8-5V8l8-5zM12 8v8m-4-4h8"/>',
  flag: '<path d="M5 3v18M5 4h11l-2 4 2 4H5"/>',
  gear: '<path d="M9 4l1-2h4l1 2 2 1 3 0 2 4-2 2v2l2 2-2 4h-3l-2 1-1 2h-4l-1-2-2-1H4l-2-4 2-2v-2L2 9l2-4h3z"/><circle cx="12" cy="12" r="3.2"/>',
  help: '<circle cx="12" cy="12" r="9.4"/><path d="M9 9a3 3 0 116 0c0 2-3 2-3 5m0 3h.01"/>',
  play: '<path fill="currentColor" d="M6 4l14 8-14 8Z"/>', pause: '<path stroke-width="4.5" d="M8 5v14m8-14v14"/>',
  sound: '<path d="M3 9v6h4l5 4V5L7 9zm13-1q4 4 0 8m3-11q7 7 0 14"/>', mute: '<path d="M3 9v6h4l5 4V5L7 9zm13 1 6 5m0-5-6 5"/>',
  horn: '<path d="M3 10v4h5l10 5V5L8 10zM9 14l1 6H7l-1-6m15-4v4"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>', left: '<path stroke-width="3.3" d="M15 5l-7 7 7 7"/>', right: '<path stroke-width="3.3" d="M9 5l7 7-7 7"/>',
  map: '<path d="M2 5l7-3 7 3 6-3v17l-6 3-7-3-7 3zM9 2v17m7-14v17"/>',
  cam: '<path d="M2 7h5l2-3h6l2 3h5v13H2z"/><circle cx="12" cy="13" r="4"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  battery: '<rect x="1" y="6" width="19" height="12" rx="2"/><path d="M23 10v4m-11-6-4 4h5l-3 4"/>',
  cup: '<path d="M6 3h12v5a6 6 0 01-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v6m-5 1h10"/>',
  reset: '<path d="M4 10a8.5 8.5 0 118 10m-8-10V4m0 6h6"/>',
  rotate: '<rect x="2" y="8" width="20" height="11" rx="2"/><path d="M3 5a9 9 0 0112-2l2 2m0-4v4h-4"/>', x: '<path d="M5 5l14 14M5 19 19 5"/>'
}
function icon(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[k] + '</svg>' }
document.querySelectorAll('[data-icon]').forEach(e => e.innerHTML = icon(e.dataset.icon))
const on = (id, fn) => { const el = $(id); if (el) el.onclick = fn }, show = (id, on = true) => { const el = $(id); if (el) el.classList.toggle('hidden', !on) }, label = (id, v) => { const el = $(id); if (el && el.textContent !== String(v)) el.textContent = v }
const names = ['Endurance', 'Free roam', 'Shuttle', 'Time Trial']
const desc = [
  'Collect batteries and beat your longest clean drive.',
  'Drive anywhere the rickshaw fits, with unlimited charge.',
  'Pick up students and finish five trips against the clock.',
  'Race through eight checkpoints and return to the main gate.'
]
const timeTrialIdx = [0, 2, 45, 44, 29, 10, 19, 22, 0] // Main Gate -> Flag -> Admin -> Library -> AB1 -> LHC -> H7 -> Crescent -> Main Gate
let cpIndex = 0, boostFuel = 100, isBoosting = false, boostSpent = false, boostCamera = 0, lastBumpId = null
let mode = clamp(+read('mode', 1), 0, 3), sound = read('sound', true), pads = read('pads', touch), upright = false, inside = false, phase = 'home', fromSheet = 'home', modalType = '', t = 0, playing = 0, skyClock = 0, camDrag = 0, camTilt = 0, drag = null, previous = 0, acc = 0, camYaw = 0, liveTime = 0, nav = null, path = [], report = '', toastFor = 0, shake = 0, resetFor = 0, stats = safeRecords(), routeNext = 0
let car = {}, trips = 0, passenger = false, remaining = 0, stopIndex = 0, goalLabel = '', impactFlash = 0, started = false, helpTime = 0, marker = null, hitID = null, clearTime = 0, history = [], runClean = 0
const keys = {}, physicalKeys = new Set(), pressed = new Map(), startX = spawn.x, startZ = spawn.z
let ac, whine, vol, windGain, windFilter, cricketTimer = 0
function wake() {
  if(frozen271||document.hidden)return
  if (!sound) return
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)()
      createMixer()
      whine = ac.createOscillator(); vol = ac.createGain(); whine.type = 'triangle'; vol.gain.value = 0; whine.connect(vol).connect(channels.vehicle); whine.start()
      // Subtle speed wind / tire hum noise layer
      const bufSz = ac.sampleRate * 2, nb = ac.createBuffer(1, bufSz, ac.sampleRate), nd = nb.getChannelData(0)
      for (let i = 0; i < bufSz; i++) nd[i] = Math.random() * 2 - 1
      const noise = ac.createBufferSource(); noise.buffer = nb; noise.loop = true
      windFilter = ac.createBiquadFilter(); windFilter.type = 'bandpass'; windFilter.frequency.value = 320; windFilter.Q.value = 1.2
      windGain = ac.createGain(); windGain.gain.value = 0
      noise.connect(windFilter).connect(windGain).connect(channels.vehicle); noise.start()
    }
    if (ac.state !== 'running') ac.resume().catch(() => { })
  } catch (e) { sound = false }
}
function fx(f, h, d, v = .06, kind = 'sine',bus='interaction',pan=0) {
  if (!ac || !sound || ac.state!=='running'||radio.activeFx>=16) return
  let o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime
  o.type = kind; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(h, a + d); g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(v, a + .012); g.gain.exponentialRampToValueAtTime(.0001, a + d)
  radio.activeFx++
  const panner=pan&&ac.createStereoPanner?ac.createStereoPanner():null
  o.connect(g)
  if(panner){panner.pan.value=clamp(pan,-1,1);g.connect(panner).connect(channels[bus])}
  else g.connect(channels[bus])
  o.onended=()=>{o.disconnect();g.disconnect();panner?.disconnect();radio.activeFx--}
  o.start(); o.stop(a + d + .01)
}
function chime(notes) {
  if (!ac || !sound) return
  notes.forEach(([f, delay, dur]) => setTimeout(() => fx(f, f * 1.01, dur, .055, 'triangle'), delay))
}
function motor() {
  if (!ac) return
  let speed = onFoot?0:Math.abs(car.speed||0), boostAdd = isBoosting ? 55 : 0
  whine.frequency.setTargetAtTime(active271?.kind==='car'?65+speed*10:active271?.kind==='bike'?112+speed*19:88 + 38 * speed + boostAdd, ac.currentTime, .06)
  vol.gain.setTargetAtTime(phase === 'play' && sound && active271?.kind!=='cycle' ? Math.min(.032, speed * .0045 + (isBoosting ? .012 : 0)) : 0, ac.currentTime, .06)
  if (windGain && windFilter) {
    ambientScene()
    const rough = car.surface === 2 ? 220 : car.surface === 1 ? 360 : 520
    windFilter.frequency.setTargetAtTime(rough + speed * 26, ac.currentTime, .08)
    windGain.gain.setTargetAtTime(phase === 'play' && sound ? Math.min(.028, speed * .0014) : 0, ac.currentTime, .08)
  }
}
function horn() {
  life.sinceHorn=playing
  fx(356, 348, .28, .055, 'square','vehicle'); fx(448, 440, .29, .05, 'sawtooth','vehicle')
  beamFlash = Math.max(beamFlash, 0.25)
  if (phase === 'play') toast('Beep beep!', .6)
}
function audioIcon() { document.querySelector('.audio').innerHTML = icon(sound ? 'sound' : 'mute') }
function mute() {
  sound=!sound;save('sound',sound)
  if(sound){wake();resumeDecks()}
  else{dropDecks();ac?.suspend().catch(()=>{})}
  audioIcon();motor();updateRadio()
}
let roadView = false
function roadCamera(on) {
  roadView = on; document.body.classList.toggle('clean', roadView); camDrag = camTilt = 0; camYaw = onFoot ? player.yaw : car.yaw
  if (on) { inside = false; aerial = false }
}
function resetCar() {
  if(active271){storeFleet271();active271.speed=0;active271=null}
  resetLife270(true)
  roadView = false; document.body.classList.remove('clean')
  aerial = false; arrivalLabel = null; onFoot = false; document.body.classList.remove('foot')
  player.onLadder = false; player.ladder = null; player.sitting = false; player.bench = null; player.flying = false; player.vx = player.vy = player.vz = player.speed = 0; player.grounded = true
  joyX = joyY = 0; camHoldUntil = 0; camVelX = 0
  car = { x: startX, z: startZ, yaw: spawn.yaw, speed: 0, steer: 0, spin: 0, gear: 1, manualReverse: false, braking: false, lean: 0, bounce: 0, battery: 100, clean: 0, miles: 0, hits: 0, packs: 0, surface: 0, lastSafe: { x: startX, z: startZ, yaw: spawn.yaw }, lock: 0, recoveries: 0 }
  camYaw = car.yaw; camDrag = camTilt = shake = impactFlash = resetFor = 0; hitID = null; clearTime = 0; history = []; runClean = 0
}
let joyId = null, joyX = 0, joyY = 0, joyOrigin = null, camHoldUntil = 0, camVelX = 0
let onFoot = false
const player = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vy: 0, vz: 0, speed: 0, grounded: true, flying: false, stride: 0, lastStep: 0, lean: 0, turnLean: 0, landingDip: 0, onLadder: false, ladder: null, climbPhase: 0, lastRung: 0, surface: 0, headYaw: 0, nearCar: false, nearLadder: null, sitting: false, bench: null, nearBench: null }
// Walkable Crescent grandstand geometry (concrete bleachers, outer stairs, brick end stairs, upper balcony deck!)
function crescentLocal(x, z) {
  const cr = viewsAt.get(132), bld = bldgById.get(132)
  if (!cr || !bld) return null
  const dx = x - cr.cx, dz = z - cr.cz
  const u = dx * C(cr.orient) + dz * S(cr.orient)
  const v = dx * S(cr.orient) - dz * C(cr.orient)
  if (Math.abs(u) > 36.6 || v < -13.2 || v > 8.8) return null
  return { u, v, cr, baseY: terrainAt(bld.x, bld.z) }
}
// Single source of truth for Crescent solid volumes: [u0, u1, d0, d1, topY, botY]
function crescentSolids(baseY) {
  const gnd = baseY - 1.0
  const out = [
    // Main ground-floor brick block & upper mint gym room block (solid from all 4 sides!)
    [-28.25, 28.25, -12.05, 0.15, baseY + 5.36, gnd],
    [-27.35, 27.35, -12.12, -2.68, baseY + 9.95, baseY + 5.05],
    // Upper balcony floor sealed flush back to mint gym wall (only blocks vertically at balcony height so players walk freely underneath!)
    [-22.40, 22.40, -2.78, 3.40, baseY + 5.675, baseY + 5.36]
  ]
  // 6 overlapping center entrance steps
  for (let j = 0; j < 6; j++) {
    const d = 6.35 - j * 1.12
    out.push([-2.26, 2.26, d - 0.62, d + 0.62, baseY + .08 + j * .072, gnd])
  }
  for (const s of [-1, 1]) {
    const pushBox = (uA, uB, d0, d1, topY, botY = gnd) => out.push([Math.min(uA, uB), Math.max(uA, uB), d0, d1, topY, botY])
    // Balcony rear wing & slim outer railing curb (floating slabs — clear overhead!)
    pushBox(s * 22.40, s * 28.22, -2.78, -0.20, baseY + 5.675, baseY + 5.36)
    pushBox(s * 22.40, s * 26.00, 2.98, 3.33, baseY + 5.675, baseY + 5.36)
    // Center doorway brick cheek wall
    pushBox(s * 2.27, s * 2.65, 0.06, 7.45, baseY + 3.20)
    // Bleacher starter plinth & 6 full-width concrete bleacher tiers reaching into outer steps
    pushBox(s * 2.68, s * 33.08, 7.39, 7.81, baseY + .26)
    for (let j = 0; j < 6; j++) {
      const d = 6.84 - j * 1.12, y = .44 + j * .402 + .091
      pushBox(s * 2.68, s * 33.08, d - 0.61, d + 0.61, baseY + y)
    }
    // Solid top-bleacher rear slab against brown brick wall
    pushBox(s * 2.60, s * 33.10, -0.16, 0.92, baseY + 2.55)
    // 11 solid brick end stairs (step-up = 0.302 m, impenetrable from front/back/sides below step height!)
    for (let j = 0; j < 11; j++) {
      const uc = s * (22.79 + j * .87), topY = baseY + 5.56 - j * .302 + .12
      pushBox(uc - .46, uc + .46, -0.24, 3.06, topY)
    }
    // Solid brick corner landing + rear cheek connecting outer steps cleanly to brick stair & building
    pushBox(s * 31.80, s * 34.92, -0.43, 0.96, baseY + 2.58)
    // 12 outer side concrete stairs
    for (let k = 0; k < 12; k++) {
      const dc = 7 - k * .58
      pushBox(s * 32.99, s * 34.91, dc - 0.31, dc + 0.31, baseY + .214 * (k + 1))
    }
  }
  return out
}
function crescentGroundY(x, z, curY) {
  const c = crescentLocal(x, z)
  if (!c) return -Infinity
  const { u, v, baseY } = c
  let best = -Infinity
  for (const [u0, u1, d0, d1, topY] of crescentSolids(baseY)) {
    if (u >= u0 - .04 && u <= u1 + .04 && v >= d0 - .04 && v <= d1 + .04 && curY >= topY - .48) {
      if (topY > best) best = topY
    }
  }
  return best
}
function collideCrescent(p) {
  const cr = crescentLocal(p.x, p.z)
  if (!cr) return
  const solids = crescentSolids(cr.baseY)
  const pr = .34
  let u = cr.u, v = cr.v
  for (let rep = 0; rep < 2; rep++) {
    for (const [u0, u1, d0, d1, topY, botY] of solids) {
      // Only act as a solid wall if player vertically overlaps this slab and is below comfortable step-up height!
      if (p.y >= topY - .48 || p.y + 1.65 <= botY) continue
      const cu = clamp(u, u0, u1), cv = clamp(v, d0, d1)
      const du = u - cu, dv = v - cv
      const d2 = du * du + dv * dv
      if (d2 >= pr * pr) continue
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2), push = pr - d + .002
        u += du / d * push; v += dv / d * push
      } else {
        // Inside box — push cleanly out along nearest face
        const dl = u - u0, dr = u1 - u, db = v - d0, df = d1 - v
        const m = Math.min(dl, dr, db, df)
        if (m === dl) u = u0 - pr
        else if (m === dr) u = u1 + pr
        else if (m === db) v = d0 - pr
        else v = d1 + pr
      }
    }
  }
  // Upper balcony safety railing (leaves both brick stair openings clear at |u| > 27.6!)
  if (p.y >= cr.baseY + 5.15) {
    if (Math.abs(u) <= 27.6 && v > 3.04) v = 3.04
    if (v < -2.38) v = -2.38 // flush right up to the UNISEX GYM upper wall!
  }
  if (u !== cr.u || v !== cr.v) {
    p.x = cr.cr.cx + u * C(cr.cr.orient) + v * cr.cr.nx
    p.z = cr.cr.cz + u * S(cr.cr.orient) + v * cr.cr.nz
  }
}
function findNearBench() {
  let best = null, bestD = 2.65
  for (const b of benches) {
    if (Math.abs(player.y - (b.y - .48)) > 1.35) continue
    if(lounge270.some(n=>n.bench===b&&!n.dropped&&life.trip?.npc!==n&&daylight270(n)))continue
    const d = hypot(player.x - b.x, player.z - b.z)
    if (d < bestD) { best = b; bestD = d }
  }
  return best
}
function toggleSit() {
  if (phase !== 'play' || !started || !onFoot || player.onLadder) return
  if(life.game)return
  if (player.sitting && player.bench) {
    const b = player.bench
    player.sitting = false; player.bench = null
    player.x = b.x + S(b.yaw) * .82; player.z = b.z - C(b.yaw) * .82
    player.y = playerGroundY(player.x, player.z, b.y)
    player.vx = player.vz = player.vy = player.speed = 0; player.grounded = true
    camDrag = 0; camTilt = .06
    fx(185, 235, .08, .03, 'triangle')
    toast('Standing up', .85)
    return
  }
  const b = findNearBench()
  if (!b) { toast('Walk closer to a bench to sit', 1.1); return }
  player.sitting = true; player.bench = b
  player.x = b.x; player.z = b.z; player.y = b.y
  player.yaw = b.yaw; player.vx = player.vy = player.vz = player.speed = 0; player.grounded = true
  camYaw = b.yaw; camDrag = 0; camTilt = .04; camHoldUntil = liveTime + 3.0; camVelX = 0
  if (b.name === 'my best seat') {
    playRomanceChime()
    toast('♪ My best seat  •  Enjoy the breeze, birds & petals', 3.0)
  } else {
    fx(220, 165, .10, .032, 'triangle')
    toast('Relaxing on ' + b.name + '  •  ' + (pads ? 'Tap STAND' : 'Press T') + ' to stand', 2.0)
  }
}
function toggleFlight() {
  if (phase !== 'play' || !started || !onFoot) return
  if (!player.flying && (mode !== 1 || life.game || life.trip)) {
    toast('FLYOVERME is only available in Free roam.', 2)
    return
  }
  player.flying = !player.flying
  player.sitting = false; player.bench = null
  player.onLadder = false; player.ladder = null
  player.vx = player.vy = player.vz = 0; player.speed = 0
  player.grounded = false
  if (player.flying) toast('Flight enabled · WASD move · Shift/Run rise · Space/Jump descend', 3)
  else toast('Flight disabled · landing', 2)
}
function playerGroundY(x, z, curY) {
  let h = terrainAt(x, z)
  // Four flights of four risers share the LHC mesh's treads and landings.
  if (x > 125 && x < 172 && z > -57 && z < 9) {
    const dx = x - quadOrigin[0], dz = z - quadOrigin[1]
    const u = dx * C(lawnAngle) + dz * S(lawnAngle) - footStepX, v = dz * C(lawnAngle) - dx * S(lawnAngle) - axisStair
    if (Math.abs(v) < 2.18 && u >= -.32 && u <= run + .4) {
      let flight = clamp(Math.floor(u / (run / 4)), 0, 3)
      return lowerGrade + .127 + .64 * flight + .16 * clamp((u - flight * run / 4 + .19) / .39, 0, 4)
    }
  }
  h = campusPaving(x,z,h)
  const crY = crescentGroundY(x, z, curY)
  if (Number.isFinite(crY)) h = Math.max(h, crY)
  const walk = walkingLevel(x, z)
  if (curY >= walk - .58) h = Math.max(h, walk)
  for (const pl of platforms) {
    const dx = x - pl.x, dz = z - pl.z
    const u = dx * C(pl.yaw) + dz * S(pl.yaw), v = dx * S(pl.yaw) - dz * C(pl.yaw)
    if (Math.abs(u) <= pl.hw + .14 && Math.abs(v) <= pl.hd + .14 && curY >= pl.y - .58) {
      h = Math.max(h, pl.y)
    }
  }
  return h
}
function findNearLadder() {
  let best = null, bestD = 2.0
  for (const L of ladders) {
    const dBot = hypot(player.x - L.x, player.z - L.z)
    const dTop = hypot(player.x - (L.x + L.fx * .35), player.z - (L.z + L.fz * .35))
    if (Math.abs(player.y - L.baseY) < 1.25 && dBot < bestD) { best = { L, fromTop: false }; bestD = dBot }
    else if (Math.abs(player.y - L.topY) < 1.2 && dTop < 1.9 && dTop < bestD) { best = { L, fromTop: true }; bestD = dTop }
  }
  return best
}
function mountLadder(L, fromTop = false) {
  player.onLadder = true; player.ladder = L; player.vx = player.vy = player.vz = player.speed = 0; player.grounded = false
  player.yaw = L.yaw; player.headYaw = 0
  player.x = L.x - L.fx * .34; player.z = L.z - L.fz * .34
  player.y = fromTop ? L.topY - .22 : L.baseY + .08
  player.climbPhase = (player.y - L.baseY) / .32 * PI
  player.lastRung = Math.round(player.climbPhase / PI)
  camDrag = 0; camTilt = .06
  fx(210, 260, .06, .035, 'triangle')
  toast('Climbing ' + L.name + '  •  W/S climb · Space drop', 1.4)
}
function toggleFoot() {
  if(life.game)return
  if (phase !== 'play' || !started) return
  if(!onFoot)return leaveVehicle271()
  if (player.sitting) toggleSit()
  if (player.onLadder) {
    const L = player.ladder
    player.onLadder = false; player.ladder = null
    player.x = L.x - L.fx * .68; player.z = L.z - L.fz * .68; player.vy = 0
    toast('Released ladder', .85); return
  }
  const nl=findNearLadder()
  if(nl){mountLadder(nl.L,nl.fromTop);return}
  const v=localFleet271(player,4,true).filter(n=>!n.brokenAt&&Math.abs(n.speed)<.7&&dist(n,player)<3.29&&Math.abs(player.y-groundY(n.x,n.z))<1.8).sort((a,b)=>dist(a,player)-dist(b,player))[0]
  if(v)takeVehicle271(v)
  else toast('Stand beside a parked vehicle or a ladder.',1.35)
}
function tickFoot(dt) {
  const p = player
  car.speed = 0; car.braking = false
  if(life.game)return
  p.landingDip *= Math.exp(-dt * 12)
  const fFwd = clamp((Number(held('gas')) - Number(held('reverse'))) + joyY, -1, 1)
  const fRight = clamp((Number(held('right')) - Number(held('left'))) + joyX, -1, 1)
  const sprinting = held('boost')
  p.sprintMix = mix(p.sprintMix || 0, sprinting ? 1 : 0, 1 - Math.exp(-dt * 2.2))
  // Always track proximity prompts
  p.nearCar=life.focus?.type==='enter'
  p.nearLadder = findNearLadder()
  p.nearBench = findNearBench()
  if (p.flying) {
    p.nearCar = false; p.nearLadder = null; p.nearBench = null
    const camA = (aerial ? 0 : camYaw) + camDrag
    const inLen = hypot(fRight, fFwd), inMag = clamp(inLen, 0, 1)
    let wantVx = 0, wantVz = 0
    if (inLen > .04) {
      const nf = fFwd / inLen, nr = fRight / inLen
      const moveX = S(camA) * nf + C(camA) * nr
      const moveZ = -C(camA) * nf + S(camA) * nr
      wantVx = moveX * 8.2 * inMag; wantVz = moveZ * 8.2 * inMag
      p.yaw = mix(p.yaw, Math.atan2(moveX, -moveZ), 1 - Math.exp(-dt * 5))
    }
    const blend = 1 - Math.exp(-dt * 4.5)
    p.vx += (wantVx - p.vx) * blend; p.vz += (wantVz - p.vz) * blend
    p.x = clamp(p.x + p.vx * dt, ext[0] + 1, ext[1] - 1)
    p.z = clamp(p.z + p.vz * dt, ext[2] + 1, ext[3] - 1)
    const vertical = Number(sprinting) - Number(held('brake'))
    p.y = Math.max(playerGroundY(p.x, p.z, p.y) + .85, p.y + vertical * 5.2 * dt)
    p.vy = 0; p.grounded = false; p.speed = hypot(p.vx, p.vz)
    p.surface = p.y > terrainAt(p.x, p.z) + .5 ? 3 : surface(p.x, p.z)
    p.lean = mix(p.lean, clamp(p.speed * .025, 0, .2), 1 - Math.exp(-dt * 7))
    return
  }
  // ---- RELAXED BENCH SITTING MODE ----
  if (p.sitting && p.bench) {
    p.x = p.bench.x; p.z = p.bench.z; p.y = p.bench.y
    p.yaw = p.bench.yaw; p.speed = p.vx = p.vz = p.vy = 0; p.grounded = true
    if (held('brake')) { toggleSit(); return }
    if (!drag && Math.abs(camVelX) > .001) { camDrag = angle(camDrag + camVelX * dt); camVelX *= Math.exp(-dt * 5.2) }
    return
  }
  // ---- LADDER CLIMBING MODE ----
  if (p.onLadder && p.ladder) {
    const L = p.ladder
    const climbDir = fFwd
    const cSpeed = climbDir * mix(1.55, 2.35, p.sprintMix)
    p.y += cSpeed * dt
    p.x = L.x - L.fx * .34; p.z = L.z - L.fz * .34
    p.yaw = L.yaw; p.speed = Math.abs(cSpeed)
    p.climbPhase = (p.y - L.baseY) / .32 * PI
    const rungIdx = Math.round(p.climbPhase / PI)
    if (rungIdx !== p.lastRung && Math.abs(cSpeed) > .1) {
      fx(310 + (rungIdx % 2) * 35, 220, .032, .016, 'triangle')
      p.lastRung = rungIdx
    }
    // Space hops off the ladder
    if (held('brake')) {
      p.onLadder = false; p.ladder = null
      p.vx = -L.fx * 1.9; p.vz = -L.fz * 1.9; p.vy = 2.6
      fx(170, 240, .07, .025, 'triangle'); return
    }
    // Step cleanly onto top platform deck when reaching the top rung
    if (p.y >= L.topY + .02) {
      p.onLadder = false; p.ladder = null
      p.x = L.x + L.fx * .72; p.z = L.z + L.fz * .72; p.y = L.topY
      p.vy = 0; p.grounded = true; p.landingDip = .04
      fx(140, 180, .07, .03, 'triangle')
      toast(L.name + '  •  Walk back to ladder edge + F or S to descend', 1.6)
      return
    }
    // Step cleanly back onto ground at bottom rung
    if (p.y <= L.baseY && climbDir < 0) {
      p.onLadder = false; p.ladder = null
      p.x = L.x - L.fx * .68; p.z = L.z - L.fz * .68; p.y = L.baseY
      p.vy = 0; p.grounded = true
      return
    }
    camYaw += angle(p.yaw - camYaw) * (1 - Math.exp(-dt * 4))
    return
  }
  // ---- NORMAL ON-FOOT MOVEMENT (camera-relative, smooth inertia, jump & gravity) ----
  if (!aerial && !drag) camYaw = angle(camYaw + dt * 1.89 * (Number(held('panRight')) - Number(held('panLeft'))))
  const camA = (aerial ? 0 : camYaw) + camDrag
  const inLen = hypot(fRight, fFwd)
  const inMag = clamp(inLen, 0, 1)
  let wantVx = 0, wantVz = 0
  const maxSpd = mix(2.65, life.snack > playing ? 6.35 : 5.65, p.sprintMix) * inMag
  if (inLen > .04) {
    const nf = fFwd / inLen, nr = fRight / inLen
    const moveX = S(camA) * nf + C(camA) * nr
    const moveZ = -C(camA) * nf + S(camA) * nr
    wantVx = moveX * maxSpd; wantVz = moveZ * maxSpd
    const targetYaw = Math.atan2(moveX, -moveZ)
    const dYaw = angle(targetYaw - p.yaw)
    p.yaw = angle(p.yaw + dYaw * (1 - Math.exp(-dt * (sprinting ? 11.5 : 9.2))))
    p.turnLean = mix(p.turnLean, clamp(dYaw * p.speed * .045, -.14, .14), 1 - Math.exp(-dt * 9))
  } else {
    p.turnLean = mix(p.turnLean, 0, 1 - Math.exp(-dt * 10))
  }
  const accel = p.grounded ? (inLen > .01 ? mix(12.4, 8.9, p.sprintMix) : 14.5) : 4.5
  p.vx += (wantVx - p.vx) * (1 - Math.exp(-dt * accel))
  p.vz += (wantVz - p.vz) * (1 - Math.exp(-dt * accel))
  p.speed = hypot(p.vx, p.vz)
  const oldX = p.x, oldZ = p.z
  p.x += p.vx * dt; p.z += p.vz * dt
  // Smooth sliding collision against campus obstacles (height-aware!)
  const pr = .34
  for (let rep = 0; rep < 2; rep++) {
    for (const o of nearby(p.x, p.z)) {
      if (!o.kind || (o.vehicleOnly)) continue
      if(o.tier271&&p.y>skyFloor-.5||o.skySupport271&&p.y>o.skySupport271-.69)continue
      if (o.skySide && p.y > skyFloor - .6) continue
      const baseO = terrainAt(o.x, o.z)
      if (p.y > baseO + (o.h || 2) + .12) continue // clear above low props when on elevated decks!
      let dx = p.x - o.x, dz = p.z - o.z
      if (o.len2) { const k = clamp((dx * o.vx + dz * o.vz) / o.len2, 0, 1); dx -= k * o.vx; dz -= k * o.vz }
      else if (!o.r) { dx -= clamp(dx, -o.w, o.w); dz -= clamp(dz, -o.d, o.d) }
      const rr = (o.r || 0) + pr, d2 = dx * dx + dz * dz
      if (d2 >= rr * rr) continue
      const d = Math.sqrt(d2) || .0001, nx = dx / d, nz = dz / d, dep = rr - d + .001
      p.x += nx * dep; p.z += nz * dep
    }
    peopleContact271(p,oldX,oldZ)
    // Keep player gently inside platform deck safety guardrails (leaving front ladder opening at -hd clear)
    for (const pl of platforms) {
      if (Math.abs(p.y - pl.y) > .45) continue
      const dx = p.x - pl.x, dz = p.z - pl.z
      const u = dx * C(pl.yaw) + dz * S(pl.yaw), v = dx * S(pl.yaw) - dz * C(pl.yaw)
      if (Math.abs(u) <= pl.hw + .5 && Math.abs(v) <= pl.hd + .5) {
        const padU = pl.hw - .28, padV = pl.hd - .28
        let cu = u, cv = v
        if (v > padV && Math.abs(u) < pl.hw + .3) cv = padV // back rail (+hd)
        if (u < -padU && v > -pl.hd - .1) cu = -padU // left rail
        if (u > padU && v > -pl.hd - .1) cu = padU // right rail
        if (cu !== u || cv !== v) {
          p.x = pl.x + cu * C(pl.yaw) + cv * S(pl.yaw)
          p.z = pl.z + cu * S(pl.yaw) - cv * C(pl.yaw)
        }
      }
    }
  }
  keepOnSkywalk(p, oldX, oldZ)
  // Solid 3D collision against all Crescent walls, stairs, landings, bleachers & upper balcony railing!
  collideCrescent(p)
  // Keep inside campus boundary and out of pond water
  if (insidePoly(p.x, p.z, geo.water)) { p.x = oldX; p.z = oldZ; p.vx *= -.1; p.vz *= -.1 }
  p.x = clamp(p.x, ext[0] + 1, ext[1] - 1); p.z = clamp(p.z, ext[2] + 1, ext[3] - 1)
  // Auto-mount ladder effortlessly when walking into the base holding W, or top edge holding S
  if (p.nearLadder && p.grounded) {
    const { L, fromTop } = p.nearLadder
    const dBot = hypot(p.x - L.x, p.z - L.z)
    const moveDot = p.vx * L.fx + p.vz * L.fz
    if (!fromTop && dBot < .95 && moveDot > .65) { mountLadder(L, false); return }
    if (fromTop && moveDot < -.85 && hypot(p.x - (L.x + L.fx * .35), p.z - (L.z + L.fz * .35)) < .95) { mountLadder(L, true); return }
  }
  // Jump & gravity
  if (p.grounded && held('brake')) {
    p.vy = 5.35; p.grounded = false
    fx(145, 220, .08, .03, 'triangle')
  }
  const gH = playerGroundY(p.x, p.z, p.y)
  if (!p.grounded) {
    p.vy -= 14.5 * dt
    p.y += p.vy * dt
    if (p.y <= gH) {
      if (p.vy < -3.5) {
        p.landingDip = Math.min(.16, -p.vy * .022)
        fx(85, 48, .09, .035, 'triangle')
      }
      p.y = gH; p.vy = 0; p.grounded = true
    }
  } else {
    if (p.y - gH > .28) p.grounded = false
    else p.y = mix(p.y, gH, 1 - Math.exp(-dt * 24))
  }
  // Stride phase locked directly to actual ground travel (zero foot sliding!)
  const stepDist = hypot(p.x - oldX, p.z - oldZ)
  if (p.grounded && stepDist > .0002) {
    const strideLen = mix(1.31,2.39,ease((p.speed-1.3)/4.25))
    p.stride += (stepDist / strideLen) * TAU
    const stepIdx = Math.floor(p.stride / PI)
    if (stepIdx !== p.lastStep) {
      const sf = surface(p.x, p.z)
      fx((stairBelow(p.x,p.z)?185:sf===2?78:sf===1?128:108)+Math.random()*8,44,.045,sprinting?.022:.012,'triangle','environment')
      p.lastStep = stepIdx
    }
  }
  p.surface = p.y >= skyFloor - .46 && deckHere(p.x, p.z) ? 4 :
    stairBelow(p.x, p.z) ? 5 : p.y > terrainAt(p.x, p.z) + .5 ? 3 : surface(p.x, p.z)
  p.lean = mix(p.lean, clamp(p.speed * (sprinting ? .032 : .016), 0, .20), 1 - Math.exp(-dt * 9))
  // GTA Vice City Mobile camera feel: apply thumb inertia & hold look angle after release
  if (!drag && !aerial) {
    if (Math.abs(camVelX) > .001) { camDrag = angle(camDrag + camVelX * dt); camVelX *= Math.exp(-dt * 6.5) }
    if (liveTime > camHoldUntil) {
      if (Math.abs(camDrag) > .0001) { camYaw = angle(camYaw + camDrag); camDrag = 0 }
      if (p.speed > .35 && fFwd > .2 && Math.abs(fRight) < .2 && !held("panRight") && !held("panLeft")) {
        camYaw += angle(p.yaw - camYaw) * (1 - Math.exp(-dt * 1.9))
      }
      camTilt *= Math.exp(-dt * 2.2)
    }
  }
}
// The same kinematic chain drives avatar, portrait, passenger and nearby students.
function scaled(m,s){for(let i=0;i<12;i++)m[i]*=s;return m}
function student(style,x,y,z,yaw,tm,stride=0,speed=0,opts={}){
  gl.uniform1f(mat.uPaintMode,3)
  const k=kits[style],size=opts.scale||1,sit=opts.seat,climb=opts.climb,cycle=opts.cycle,driver=opts.driver
  const crouch=opts.bend||0,air=opts.air,gesture=opts.wave||0,chat=opts.chat||0,run=ease((speed-2.54)/2.7)
  const step=clamp(speed/1.15,0,1),breath=.005*S(tm*2.57),wave=S(stride)*step
  const bounce=step*(.026+.025*run)*C(2*stride),toe=.074,lean=opts.lean||0
  const pelvis=sit?0:cycle?.883:climb?.824:crouch?.799-.371*crouch:.819+bounce-(opts.dip||0)
  const twist=.103*wave+.02*S(tm*1.38),tilt=climb?-.15:cycle?-.258:sit?-.036:-lean-crouch*.56+breath
  const waist=scaled(pose(x,y+pelvis*size,z,yaw+twist,tilt,(opts.roll||0)-.022*wave),size)
  if(opts.build)for(const i of [0,1,2,8,9,10])waist[i]*=opts.build
  if(!climb&&!sit&&!air&&!opts.noShadow)draw(footShade,pose(x,y+.019,z,yaw))
  if(opts.far){
    draw(k.light,waist)
    for(let s of [-1,1]){
      draw(k.farleg,pose(...local(waist,[s*.088,0,0]),yaw,s*.385*wave))
      draw(k.fararm,pose(...local(waist,[s*.193,.412,0]),yaw,-s*.273*wave+.1))
    }
    gl.uniform1f(mat.uPaintMode,0);return
  }
  draw(k.torso,waist)
  if(!sit&&!opts.npc)draw(k.pack,waist)
  const yawH=yaw+(opts.look||0)+.057*S(tm*1.17)+.022*wave
  const nod=(climb?.22:opts.read?-.29:-.12*crouch)+.023*S(tm*1.81)+chat*.061*S(tm*5.2)
  const head=scaled(pose(...local(waist,[0,.696+breath,-.034]),yawH,nod,.034*S(tm*1.52)),size)
  draw(k.head,head)
  const blink=clamp(Math.abs(((tm+style*.437)%3.64)-1.86)*13,.055,1)
  const eye=scaled(pose(...local(head,[0,0,0]),yawH,nod,.034*S(tm*1.52)),size)
  for(let i=4;i<=6;i++)eye[i]*=blink
  draw(k.eyes,eye)
  const mouth=scaled(pose(...local(head,[0,-.097,0]),yawH,nod,.034*S(tm*1.52)),size)
  for(let i=4;i<=6;i++)mouth[i]*=1+chat*(.54+.58*S(tm*14))
  draw(k.smile,mouth)
  for(let s of [-1,1]){
    const p=stride+(s<0?PI:0),q=S(p),fwd=step*q,hip=local(waist,[s*.088,0,0])
    let th=0,shin=0,ank=0
    if(opts.kick&&s===1){th=1.19*opts.kick;shin=th-.32;ank=-.29}
    else if(sit){th=1.504;shin=driver?.212:.056}
    else if(climb){th=.61+.51*S(p);shin=th-1.16+.17*C(p);ank=.12}
    else if(air){th=.45+.31*s;shin=th-1.03;ank=-.36}
    else {
      // Lock the stance phase to ground travel, swing toe up on the forward pass.
      let swing=Math.max(0,C(p)),F=(.292+.051*run)*step*(.79*q+.21*(2/PI)*Math.asin(q))
      let lift=(.124+.105*run)*step*swing*swing
      if(cycle){F=opts.motor?.39:.15+.157*S(p);lift=opts.motor?.272:.261-.157*C(p)}
      else if(crouch){F=.146*s*crouch;lift=0}
      else if(opts.ground && step>.03){
        const g=playerGroundY(hip[0]+F*S(yaw),hip[2]-F*C(yaw),y)
        lift+=clamp(g-y,-.089,.15)
      }
      const V=pelvis-toe-lift,reach=clamp(hypot(F,V),.038,.7669),direction=Math.atan2(F,V)
      th=direction+Math.acos(clamp((reach*reach+.397**2-.37**2)/(.794*reach),-1,1))
      shin=direction-Math.acos(clamp((reach*reach+.37**2-.397**2)/(.74*reach),-1,1))
      ank=cycle?-.12:-.24*step*swing
    }
    const thigh=scaled(pose(...hip,yaw,th),size)
    const calf=scaled(pose(...local(thigh,[0,-.397,0]),yaw,shin),size)
    draw(k.thigh,thigh);draw(k.calf,calf);draw(k.foot,scaled(pose(...local(calf,[0,-.37,0]),yaw+s*.048,ank),size))
    let ask=-fwd*(.344+.225*run)-.067-.31*run,bend=.26+.68*run,spread=s*.135,az=yaw
    if(sit||opts.read){ask=driver?.912:.339;bend=driver?.492:.914;spread=s*.07;az=yaw-s*(opts.read?.33:.15)}
    if(cycle){ask=opts.motor?1.069:.568;bend=opts.motor?.748:.528;spread=.168*s}
    if(climb){ask=1.813-.58*q;bend=.69+.235*q}
    if(air){ask=.31-.26*s;spread=.5*s;bend=.844}
    if(crouch){ask=.76*crouch+.09*S(tm*9);bend=.186;spread=.09*s}
    if(gesture&&s===1){ask=mix(ask,1.18,gesture);bend=mix(bend,1.483,gesture);spread+=gesture*(.515+.189*S(tm*9))}
    if(chat&&s===-1){ask+=.29*chat;bend+=chat*(.994+.19*S(tm*5.15))}
    if(opts.shoot){ask+=opts.shoot*1.94;bend+=opts.shoot*.42}
    const upper=scaled(pose(...local(waist,[s*.188,.405,0]),az,ask,spread),size)
    const lower=scaled(pose(...local(upper,[0,-.253,0]),az,ask+bend,gesture&&s===1?-.322*gesture+.23*S(tm*10)*gesture:spread*.09),size)
    draw(k.upper,upper);draw(k.arm,lower)
    if(opts.read==='phone'&&s===1)draw(studentPhone,pose(...local(lower,[0,-.277,-.043]),yaw,-.608))
  }
  gl.uniform1f(mat.uPaintMode,0)
  if(opts.read==='book')draw(readerBook,pose(...local(waist,[0,.131,-.385]),yaw,-.34))
}
function passengerRig(tr,yaw,tm,style,driver){
  const pos=local(tr,driver?[0,.959,-.164]:[-.114,.95,.902])
  student(style,...pos,yaw,tm,0,0,{seat:true,driver,scale:.919,look:driver?car.steer*.44:.19*S(tm*.75)})
}
function drawHero(p,tm){
  const act=life.act,q=act?clamp((tm-act.at)/act.len,0,1):0,gesture=S(PI*q)
  const opts={seat:p.sitting,climb:p.onLadder,air:!p.grounded&&!p.onLadder,ground:true,
    look:clamp(angle(camYaw+camDrag-p.yaw),-.87,.87)*.41,lean:p.lean,roll:-p.turnLean,dip:p.landingDip,
    kick:act?.what==='kick'?gesture:0,wave:act?.what==='wave'?gesture:0,bend:act?.what==='bend'?gesture:0,shoot:act?.what==='shoot'?gesture:0}
  let bx=p.x,bz=p.z,by=p.y+(p.sitting?.072:.019),yaw=p.yaw
  if(life.enter && tm-life.enter.at<.53 && !p.sitting){
    const u=ease((tm-life.enter.at)/.53)
    bx=mix(life.enter.x,p.x,u);bz=mix(life.enter.z,p.z,u)
    by+=.29*(1-u);yaw+=life.enter.side*.74*S(PI*u);opts.bend+=.4*(1-u)
  }
  student(life.avatar,bx,by,bz,yaw,tm,p.onLadder?p.climbPhase:p.stride,p.speed,opts)
}


