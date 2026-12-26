function absoluteCamera(x, z, y) { let p = D(x, z); return [p[0], terrainAt(...p) + y, p[1]] }
function frameSite(n, x, v, y) {
  let p = viewsAt.get(n), worldP = p.at(x, v, y)
  worldP[1] += terrainAt(bldgById.get(n).x, bldgById.get(n).z)
  return worldP
}
const shots = [
  ['Flag circle & academics', 2, frameSite(120, -116, 134, 75), frameSite(120, 7, 13, 5), 46],
  ['Administrative Building', 45, frameSite(120, -3.3, 38, 2.44), frameSite(120, 0, 0, 5.47), 37],
  ['Central Library · North entrance', 44, frameSite(118, 0, 27, 2.63), frameSite(118, 0, 1.4, 6.94), 48],
  ['LHC Lawn · Library steps', 11, frameSite(118, -92, 2.8, 8.53), frameSite(118, -62, 24, .25), 59],
  ['Ensemble · Football Ground', 49, frameSite(118, -188, 34, 10.55), frameSite(118, -134, 16, 1.61), 46],
  ['LHC Lawn · Ensemble', 11, frameSite(118, -48, 11, 2.52), frameSite(118, -87, 34, 1.8), 57],
  ['Library · Looking out from the doors', 44, frameSite(118, 0, 9.2, 1.7), frameSite(118, 0, 24, 1.8), 55],
  ['Administration · Library drive', 51, frameSite(120, -29, 50, 35), frameSite(120, 44, 19, 3), 55],
  ['Visitors’ Hostel · Fountain', 4, frameSite(139, -8.62, 36, 2.96), frameSite(139, 0, 10, 2.61), 44],
  ['Hostel 9 · Manikarnika', 24, frameSite(130, 42, 24, 3.44), frameSite(130, 26, -14, 11.42), 60],
  ['Hostel 9 · Dining hall & new wing', 50, frameSite(130, 51, 93, 89), frameSite(130, 1, -49, 5.6), 48],
  ['Crescent · Cricket Ground', 22, frameSite(132, 2, 62, 3.23), frameSite(132, 0, 0, 4.21), 40],
  ['Hostel 7 · Sunbird', 46, frameSite(156, 2.4, 34.21, 2.12), frameSite(156, 0, 0, 8.73), 45],
  ['Hostel 8 · Sky Lark', 20, frameSite(140, -63.4, 33.8, 2.32), frameSite(140, -41, 0, 15.02), 61],
  ['Main gate', 0, absoluteCamera(1838, 439, 2.43), absoluteCamera(1803, 447, 4.26), 49],
  ['Academic ridge', 29, absoluteCamera(1326, 302, 56), absoluteCamera(1157, 237, 14), 54],
  ['Hillside Road', 27, absoluteCamera(1119, 109, 67), absoluteCamera(1110, 24, 3.6), 55],
  ['Sports Avenue', 48, absoluteCamera(704, 262, 1.65), absoluteCamera(640, 240, 2), 55],
  ['Infinity · North entrance', 29, frameSite(106, 2, 31.75, 2.21), frameSite(106, 0, 0, 9.93), 49],
  ['Flag circle', 2, absoluteCamera(1357, 410, 15), absoluteCamera(1293, 352, 10), 54],
  ['Hostel 1 · Hawk', 13, frameSite(152, 3.4, 32.8, 2.33), frameSite(152, 0, 0, 8.4), 43],
  ['Hostel 2 · Eagle', 14, frameSite(153, 1.7, 32.7, 2.34), frameSite(153, 0, 0, 8.5), 47],
  ['Hostel 3 · Silver Bill', 15, frameSite(154, 2.2, 31.6, 2.33), frameSite(154, 0, 0, 8.51), 48],
  ['Hostel 4 · Lower lane', 16, frameSite(150, -24, 17.1, 3.01), frameSite(150, 0, 1.45, 6.71), 57],
  ['Hostel 5 · Crane', 17, frameSite(151, -2.2, 31.8, 2.31), frameSite(151, 0, 0, 8.57), 48],
  ['Hostel 6 · Swan', 18, frameSite(155, -4.9, 34.89, 2.26), frameSite(155, 0, 0, 8.46), 45],
  ['4D · West entrance', 42, frameSite(114, 14.7, 18.45, 2.82), frameSite(114, 0, 1, 6.1), 52],
  ['Café Coffee Day · Brick walk', 9, cafeCamera(-23.55, 25.12, 1.72), cafeCamera(-23.55, 3.35, 2.36), 47],
  ['Mess 3 to Hostel 4', 16, absoluteCamera(563.25, 392.4, 3.96), absoluteCamera(579, 446.1, 2.3), 58],
  ['Hostel 7 · Cycle stands', 46, frameSite(156, -10, 30, 2.3), frameSite(156, -13, 5, 6.3), 53],
  ['Hostel 4 · Upper bank', 16, frameSite(150, -24, 34, 12), frameSite(150, 0, 11, 3.2), 54],
  ['NH-46 Bhopal Bypass', 54, absoluteCamera(1868, 468, 12), absoluteCamera(1816, 446, 5), 54],
  ['Niralaya Lake Deck', 25, [-728, 10.4, -59], [-751, 5.05, -75], 54],
  ['Ideation Hut · Campus dogs', 56, frameSite(105, .6, 16.7, 1.14), frameSite(105, .2, 9, 1.33), 55],
  ['Shopping Complex', 8, frameSite(137, -4, 26, 2.11), frameSite(137, 0, 0, 3.56), 49],
  ['Ideation Hut · Indian Spices', 56, frameSite(105, 4, 8, 1.63), frameSite(105, -6, -5, 1.91), 54],
  ['Manikarnika · Dining courtyard', 50, frameSite(211, 12, 33, 1.72), frameSite(211, 6, 3, 5.65), 63],
  ['LHC Lawn · Colonnade', 11, frameSite(118, -72, 23, -.91), frameSite(118, -41, 23, 1.37), 49],
  ['Visitors’ Hostel · Garden', 4, frameSite(139, 0, 33.65, 2.14), frameSite(139, 0, 0, 3.49), 46],
  ['Health Centre • Shopping', 52, absoluteCamera(1292, 495, 11), absoluteCamera(1264, 448, 4), 54]
]
function siteView(name, id, from, y, toward, h, fov = 51) {
  function at(q, h) { return [q[0], terrainAt(...q) + h, q[1]] }
  shots.push([name, id, at(from, y), at(toward, h), fov])
}
siteView('LHC Lawn · Stair layout', 11, acad(-79, 6), 65, acad(-69, -26), .32, 55)
siteView('Infinite Corridor · Animal Facility', 58, acad(-243, -35), 38, acad(-181, -79), 4, 54)
siteView('Infinite Corridor · Cell to Elements', 57, acad(-158, -74), 12, acad(-108, -88), 4.81, 49)
siteView('Skywalk · Gravity & Binary', 59, acad(76, -69), 22, acad(111, -68), 2, 58)
siteView('Open Stage · Crescent', 36, arena(37, 21), 34, arena(.5, -13), 1.8, 50)
siteView('Indoor Badminton · H5 & H6', 60, hallPlan(-10, 31.5), 13.5, hallPlan(0, 5), 4.25, 50)
siteView('Satyavatika · Skylark', 26, [-749, -40], 61, [-709, -66], 0, 60)
siteView('Satyavatika · Lakeside walk', 26, [-722, -83], 3.46, [-709, -61], .9, 55)
siteView('Ekta Udyan · Shopping Complex', 61, [367, 118], 29, [417, 146], 1.5, 54)
siteView('Visitors’ garden · Gazebo', 62, [482, 107], 21, [517, 120], 1, 55)
siteView('Main Gate · Bhouri market', 63, outside(51, 6.4), 3.17, outside(79, -4), 2, 57)
siteView('Main Gate · Bypass crossing', 54, outside(4, -62), 58, outside(50, 0), .4, 54)
const skyPicture = (u, v, h) => { let [x, z] = acad(u, v); return [x, skyFloor + h, z] }
shots.push(['Infinite Corridor · Deck level', 57, skyPicture(-154, -86.65, 1.65), skyPicture(-111, -86.65, -1.2), 65])
siteView('Skywalk · Central stairs', 57, skyStairs[1].at(-11, 3.1), 2.6, skyStairs[1].at(9), 3.22, 55)
{
  const s = hillPeak * hillside.length
  siteView('Hillside · Crest', 27, hillside.point(s - 32), 3.34, hillside.point(s - 6), .88, 65)
}
siteView('Bhouri · Market lane', 63, outside(67, -37), 2.75, outside(73, -17), 1.72, 63)
function goView(idx) {
  tourIndex = (idx + shots.length) % shots.length
  let [name, target, eye, aim, fov] = shots[tourIndex], p = sub(eye, aim), len = hypot(...p)
  tourState = { len, original: len, angle: Math.atan2(p[0], p[2]), pitch: Math.asin(p[1] / len), fov }
  tourAim = aim; tourOrigin = eye; tourDirty = true; tourDrag = null
  label('placeName', name); if ($('tourJump')) $('tourJump').value = String(tourIndex); label('stepNo', String(tourIndex + 1).padStart(2, '0') + '  /  ' + String(shots.length).padStart(2, '0'))
}
function openViews() {
  if (phase !== 'play' && phase !== 'home') return
  $('tour').classList.remove('clearView')
  tourHome = phase === 'home'; transition('tour'); goView(tourHome ? 0 : tourIndex); show('toSite', tourHome || mode === 1)
}
function leaveViews() {
  if (tourHome) home(); else resume()
}
function tourKeys(key, e) {
  if (phase === 'tour') {
    e.preventDefault()
    if (e.repeat) return true
    if (['Escape', 'KeyB', 'KeyP'].includes(key)) leaveViews()
    else if (key === 'ArrowRight' || key === 'KeyD') goView(tourIndex + 1)
    else if (key === 'ArrowLeft' || key === 'KeyA') goView(tourIndex - 1)
    else if (key === 'Enter' && (tourHome || mode === 1)) driveView()
    else if (key === 'KeyR') goView(tourIndex)
    else if (key === 'KeyF') $('tour').classList.toggle('clearView')
    else if (key === 'Space') { tourAutoOrbit = !tourAutoOrbit; $('tourOrbitBtn').classList.toggle('orbit-on', tourAutoOrbit) }
    return true
  }
  if (key === 'KeyB' && (phase === 'home' || phase === 'play')) {
    e.preventDefault(); if (!e.repeat) openViews(); return true
  }
  return false
}
function driveView() {
  if (phase !== 'tour' || !tourHome && mode !== 1) return
  let p = shots[tourIndex][0] === 'Hillside · Crest' ? hillStop(hillPeak) : targets[shots[tourIndex][1]]
  backToHome = tourHome
  jumpTo(p)
  let face = ({ 1: 120, 2: 118, 12: 156, 13: 140 })[tourIndex]
  if (face) {
    let front = viewsAt.get(face)
    car.yaw = camYaw = car.lastSafe.yaw = Math.atan2(front.cx - p.x, p.z - front.cz)
  }
}
function drawTour() {
  let v = tourState, a = v.angle, dist = v.len * clamp(C(v.pitch), .05, 1)
  let eye = add(tourAim, [S(a) * dist, S(v.pitch) * v.len, C(a) * dist])
  eye[1] = Math.max(eye[1], terrainAt(eye[0], eye[2]) + 1.26)
  let look = uni(sub(tourAim, eye)), aspect = cvs.width / cvs.height
  let fov = clamp(v.fov * Math.max(1, 1.49 / aspect), 32, 83)
  world(view(eye, look, fov * rad, aspect, 840), tourAim[0], tourAim[2], shots[tourIndex][1] === 4 ? performance.now() * .001 : t)
  streetLife(t, { x: tourAim[0], z: tourAim[2] }); drawDogs(t, { x: tourAim[0], z: tourAim[2] }); drawTraffic(); drawBirds(t); renderAllGlows(camera, t); tourDirty = false
}
on('views', openViews); on('returnView', leaveViews); on('prv', () => goView(tourIndex - 1)); on('nxt', () => goView(tourIndex + 1)); on('toSite', driveView)
$('tour').onpointerdown = e => {
  if (e.button !== 0 || e.target.closest('button')) return
  $('tour').setPointerCapture(e.pointerId)
  tourDrag = { x: e.clientX, y: e.clientY, a: tourState.angle, p: tourState.pitch }
}
$('tour').onpointermove = e => {
  if (!tourDrag) return
  tourState.angle = tourDrag.a - (e.clientX - tourDrag.x) * 4 / innerWidth
  tourState.pitch = clamp(tourDrag.p + (e.clientY - tourDrag.y) * 2.1 / innerHeight, -.38, 1.52)
  tourDirty = true
}
$('tour').onpointerup = $('tour').onlostpointercapture = $('tour').onpointercancel = () => tourDrag = null
$('tour').onwheel = e => { e.preventDefault(); let v = tourState; v.len = clamp(v.len * (e.deltaY > 0 ? 1.10 : .91), v.original * .48, v.original * 1.91); tourDirty = true }


// Offline atlas. The fifteen precomputed surface samples use only patches from the supplied photographs.
async function loadStreets() {
  loadingStep('Finishing campus textures',.94)
  const im = await photoAtlas
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, atlas)
  if (im) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
    const patches = [1, 16, 17, 18, 19, 20, 44, 45, 46, 47, 48, 50, 51, 57, 176]
    for (let [n, id] of patches.entries()) {
      ctx.clearRect(0, 0, 256, 256)
      ctx.drawImage(im, 256 * (n % 4), 256 * (n >> 2), 256, 256, 0, 0, 256, 256)
      upload(id)
    }
    ctx.restore()
  } else {
    paint('#e6dfd2'); speck(5); upload(176)
  }
  finishAtlas()
}


for (const [id, i] of [['quickSky', 57], ['quickHill', 27], ['quickGate', 63]]) {
  on(id, () => { $('landmarks').value = String(i); $('landmarks').onchange(); $('plan').focus?.() })
}
on('stepBtn', toggleFoot)
on('toggleLampsMap', () => { mapShowLamps = !mapShowLamps; $('toggleLampsMap').classList.toggle('selected', mapShowLamps); drawMap(true) })
on('toggleZonesMap', () => { mapShowZones = !mapShowZones; $('toggleZonesMap').classList.toggle('selected', mapShowZones); drawMap(true) })
on('centerCarMap', () => { if (started) { centreX = (onFoot ? player : car).x; centreZ = (onFoot ? player : car).z; mapScale = Math.max(mapScale, 2.2); constrain(); drawMap(true) } })
document.querySelectorAll('#zoneChips [data-cat]').forEach(b => b.onclick = () => {
  mapFilterCat = b.dataset.cat
  document.querySelectorAll('#zoneChips [data-cat]').forEach(x => x.classList.toggle('selected', x === b))
  drawMap(true)
})
const compactName = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
function findStop(text) {
  const key = compactName(text); if (!key) return -1
  if (['dog','dogs','campusdogs','indies','ideation','hut','indianspices'].includes(key)) return 56
  if (['hill', 'hills', 'hillside', 'hillroad', 'hilltop', 'summit'].includes(key)) return 27
  if (['skywalk', 'infinite', 'infinitecorridor', 'corridor', 'skybridge'].includes(key)) return 57
  if (['market', 'outside', 'shops', 'gatestalls', 'gateshops', 'outsidemaingate'].includes(key)) return 63
  if (key === 'garden' || key === 'shoppinggarden') return 61
  const exact = targets.findIndex(p => compactName(p.name) === key)
  if (exact >= 0) return exact
  const direct = { library: 44, centrallibrary: 44, flag: 2, nationalflag: 2, hostel9mess: 50, h9mess: 50, mess9: 50 }
  if (Object.hasOwn(direct, key)) return direct[key]
  const byName = targets.findIndex(p => compactName(p.name).startsWith(key))
  if (byName >= 0) return byName
  const keys = { 4: 'visitors hostel visitor hostel guest house fountain', 8: 'shopping centre shopping center', 9: 'ccd cafe coffee day', 10: 'lecture hall complex ensemble', 11: 'lhc lawn', 22: 'crescent sports complex', 24: 'hostel 9 h9 manikarnika', 44: 'library', 45: 'admin building', 50: 'mess 9 dining hall 9 dining hall mess h9', 56: 'ideation hut indian spices' }
  Object.assign(keys, extraNames)
  for (let i = 1; i <= 8; i++)keys[12 + i] = 'hostel ' + i + ' h' + i
  const alias = Object.keys(keys).find(i => compactName(keys[i]).includes(key))
  return alias === undefined ? targets.findIndex(p => compactName(p.name).includes(key)) : +alias
}
$('mapSearch').oninput = e => {
  lastMapTap = null
  mapSearchQ = e.target.value.trim().toLowerCase()
  const index = findStop(mapSearchQ), hit = mapSearchQ ? texts.find(t => compactName(t[2]).includes(compactName(mapSearchQ))) : null
  focusPlace = index >= 0 ? targets[index] : null
  $('landmarks').value = focusPlace ? String(index) : ''
  $('driveTo').disabled = $('aerialTour').disabled = !focusPlace
  if (focusPlace || hit) {
    [centreX, centreZ] = focusPlace ? [mapArrival(focusPlace).x, mapArrival(focusPlace).z] : D(hit[0], hit[1])
    mapScale = 3.16; constrain()
  } else { centreX = centreZ = 0; mapScale = 1 }
  label('mapHelp', mapSearchQ ? focusPlace?.name || hit?.[2] || 'No matching place' : 'Choose a landmark or drag to pan.')
  updateMobileMapSheet(); drawMap(true)
}
$('mapSearch').onkeydown = e => {
  if (e.key === 'Enter' && focusPlace) { e.preventDefault(); e.target.blur(); if (!$('driveTo').classList.contains('hidden')) $('driveTo').focus() }
}
$('plan').addEventListener('pointermove', e => {
  if (phase !== 'map' || pan) { show('mapHover', false); return }
  const rect = $('plan').getBoundingClientRect()
  const [u, v] = cursor(e)
  const wx = u / mapScale + centreX, wz = v / mapScale + centreZ
  const best = !exactPin && !e.shiftKey && nearStop(wx, wz)
  const hv = $('mapHover')
  if (best && hv) {
    hv.classList.remove('hidden')
    hv.style.left = (e.clientX - rect.left) + 'px'
    hv.style.top = (e.clientY - rect.top) + 'px'
    hv.innerHTML = '<b>' + best.name + '</b><small>' + (started ? distance(dist(best, onFoot ? player : car)) + ' away' : 'Start Free roam here') + '</small>'
  } else if (hv) hv.classList.add('hidden')
})
$('plan').addEventListener('pointerleave', () => show('mapHover', false))
on('todBtn', () => setTod(tod + 1))
document.querySelector('#home .tod-btn').onclick = () => setTod(tod + 1)
on('lightsBtn', cycleHeadlights)
on('hornHudBtn', horn)
on('aerialBtn', () => changeAerial(!aerial))
on('viewsHudBtn', openViews)
on('tourTodBtn', () => setTod(tod + 1))
on('tourOrbitBtn', () => { tourAutoOrbit = !tourAutoOrbit; $('tourOrbitBtn').classList.toggle('orbit-on', tourAutoOrbit) })
on('tourHideBtn', () => $('tour').classList.toggle('clearView'))
for (let i = 0; i < shots.length; i++) {
  const opt = document.createElement('option'); opt.value = String(i); opt.textContent = String(i + 1).padStart(2, '0') + ' · ' + shots[i][0]
  $('tourJump').appendChild(opt)
}
$('tourJump').onchange = () => goView(+$('tourJump').value)
document.querySelectorAll('[data-tod]').forEach(b => b.onclick = () => setTod(+b.dataset.tod))
document.querySelectorAll('[data-paint]').forEach(b => b.onclick = () => setPaint(+b.dataset.paint))

