function changeAerial(on) {
  roadCamera(false)
  aerial = on; inside = false; camDrag = camTilt = 0; camYaw = onFoot ? player.yaw : car.yaw
  if (!on) toast('Chase view', 1.0)
  else toastFor = 0
}
cvs.addEventListener('wheel', ev => {
  if (phase !== 'play' || !aerial) return
  ev.preventDefault(); altitude = clamp(altitude * (ev.deltaY > 0 ? 1.17 : .855), 32, 179)
}, { passive: false })
chart.width = 4620; chart.height = 2000
let mapScale = 1, centreX = 0, centreZ = 0, pan = null, backToHome = false, focusPlace = null
const campusZones = [
  { code: 'A', label: 'A • Academic', u: 1185, v: 268, rx: 145, rz: 105, col: 'rgba(205,212,190,0.22)', stroke: '#e6eadb' },
  { code: 'B', label: 'B • Hostels', u: 605, v: 350, rx: 155, rz: 125, col: 'rgba(226,162,102,0.22)', stroke: '#f0b67e' },
  { code: 'C', label: 'C • Sports', u: 715, v: 270, rx: 115, rz: 105, col: 'rgba(105,204,132,0.22)', stroke: '#79e09d' },
  { code: 'D', label: 'D • Amenities', u: 1380, v: 465, rx: 120, rz: 85, col: 'rgba(110,196,226,0.20)', stroke: '#87d6ed' },
  { code: 'F', label: 'F • Residential', u: 1620, v: 575, rx: 150, rz: 80, col: 'rgba(155,195,180,0.18)', stroke: '#9cd0bf' },
]
function bldgCategory(b) {
  if (academic.has(b.num) || [112, 113, 122, 129].includes(b.num)) return 'academic'
  if (hostelIds.has(b.num) || [130, 211, 212, 213, 237, 238, 239, 1, 101, 102, 103, 131, 141].includes(b.num)) return 'hostel'
  if ([132, 133].includes(b.num)) return 'sports'
  if ([105, 134, 135, 137, 138, 139].includes(b.num)) return 'amenity'
  return 'infra'
}
let mapHoverTarget = null
function mapBase() {
  let m = chart.getContext('2d'); m.setTransform(2, 0, 0, 2, chart.width / 2, chart.height / 2)
  m.clearRect(-mapW / 2, -mapH / 2, mapW, mapH)
  function shape(points, col, stroke = null, line = 1) {
    m.beginPath(); points.forEach(([x, z], i) => i ? m.lineTo(x, z) : m.moveTo(x, z)); m.closePath(); m.fillStyle = col; m.fill()
    if (stroke) { m.lineWidth = line; m.strokeStyle = stroke; m.stroke() }
  }
  shape(geo.border, '#315246', '#6da18c', 2.8)
  for (let j of [16, 10, 4]) {
    m.fillStyle = '#5e88692c'
    for (let x = -630; x < 676; x += 9)for (let z = -418; z < 0; z += 9)if (groundY(x, z) > j && insidePoly(x, z, geo.border)) m.fillRect(x, z, 9, 9)
  }
  // Bhopal Bypass NH-46 outside Main Gate on the 2D map!
  {
    const [gx, gz] = gate, ga = -.247, gf = geoFrame(gx, gz, ga)
    const pA = flat(gf, 54, -196), pB = flat(gf, 54, 196)
    m.strokeStyle = '#1c2b30'; m.lineWidth = 26; m.beginPath(); m.moveTo(...pA); m.lineTo(...pB); m.stroke()
    m.strokeStyle = '#5b6c6f'; m.lineWidth = 20; m.stroke()
    m.setLineDash([8, 8]); m.strokeStyle = '#ffcb38'; m.lineWidth = 2; m.beginPath(); m.moveTo(...pA); m.lineTo(...pB); m.stroke(); m.setLineDash([])
    // Connector apron
    const cA = flat(gf, 0, 0), cB = flat(gf, 54, 0)
    m.strokeStyle = '#8aa09a'; m.lineWidth = 10; m.beginPath(); m.moveTo(...cA); m.lineTo(...cB); m.stroke()
  }
  for (let p of trees) { m.fillStyle = '#1f3f32'; m.beginPath(); m.arc(p.x, p.z, 4.8, 0, TAU); m.fill(); m.fillStyle = '#385f47'; m.beginPath(); m.arc(p.x - 1, p.z - 1, 3, 0, TAU); m.fill() }
  for (let f of fields) shape(f.poly, f.col, '#a8cba0', f.type === 'field' ? 2.8 : .8)
  shape(geo.water, '#2f8c9b', '#7ad8dc', 1.6)
  m.lineCap = 'round'; m.lineJoin = 'round'
  for (let k of [0, 1]) for (let a of roads) {
    m.strokeStyle = k === 0 ? '#182e32' : a.type === 2 ? '#c1b18a' : a.type ? '#b9956b' : a.src === 160 || a.src === 163 ? '#92b3a9' : '#d2ded4'
    m.lineWidth = a.w * 2 + (1 - k) * 1.4
    m.beginPath(); m.moveTo(a.x, a.z); m.lineTo(a.x + a.dx, a.z + a.dz); m.stroke()
  }
  // Accurate local features at map zoom.
  {
    const Q = geoFrame(...quadOrigin, lawnAngle), P = (u, v) => flat(Q, u, v)
    drawSurvey(m, false)
    const { point } = localFace(viewsAt.get(120))
    shape([point(-48, 1), point(-48, 32.5), point(14.6, 32.5), point(14.6, 1)], '#bac4b6')
    for (let [u, v, a, b] of [[-3.29, 20.64, 7.83, 4.79], [-35.75, 20.32, 6.43, 3.28]]) {
      m.fillStyle = '#417057'; m.beginPath(); m.ellipse(...point(u, v), a, b, viewsAt.get(120).orient, 0, TAU); m.fill()
    }
    const pool = localFace(viewsAt.get(139)).point(0, 20.74)
    for (const [radius, col] of [[6.89, '#77ab47'], [3.28, '#a8dceb']]) {
      m.fillStyle = col; m.strokeStyle = '#e7f8ca'; m.lineWidth = .36; m.beginPath(); m.arc(...pool, radius, 0, TAU); m.fill(); m.stroke()
    }
    const stand = localFace(viewsAt.get(132)).point
    for (let s of [-1, 1]) shape([stand(s * 2.52, 0), stand(s * 34, 0), stand(s * 34, 7.4), stand(s * 2.52, 7.4)], '#a7bab5')
  }
  for (let b of footprints) {
    if (!insidePoly(b.x, b.z, geo.border) && b.x < 1033) continue
    m.beginPath()
    for (let j = 0; j < b.tris.length; j += 3) { let [a, c, d] = b.tris.slice(j, j + 3).map(i => b.poly[i]); m.moveTo(...a); m.lineTo(...c); m.lineTo(...d); m.closePath() }
    const cat = bldgCategory(b)
    m.fillStyle = [212, 213, 239].includes(b.num) ? '#8f8574'
      : cat === 'hostel' ? '#dfa26f'
        : cat === 'sports' ? '#3a9c82'
          : cat === 'academic' ? '#d4d8cb'
            : cat === 'amenity' ? '#6db8d2'
              : b.name ? '#92aba8' : '#7b9491'
    m.fill()
    m.beginPath()
    for (let i = 0; i < b.edges.length; i += 2) { m.moveTo(...b.poly[b.edges[i]]); m.lineTo(...b.poly[b.edges[i + 1]]) }
    m.strokeStyle = '#12292d'; m.lineWidth = .95; m.stroke()
  }
  const { at, begin, end, bank } = lowerLane
  m.strokeStyle = '#d3b189'; m.lineWidth = 1.85; m.beginPath(); m.moveTo(...at(begin, bank)); m.lineTo(...at(end, bank)); m.stroke()
  for (let n of [150, 151, 152, 153, 154, 155, 156, 106, 114, 118, 120, 139]) {
    let face = viewsAt.get(n), { point } = localFace(face), w = face.w ? face.w / 2 : 5.15, d = face.d || 3.9
    shape([point(-w, .17), point(w, .17), point(w, d), point(-w, d)], '#f6e5bd', '#172e34', .48)
  }
  // Draw ICH white/blue tensile tent sitting area & orange ICH entrance bar on LHC
  {
    const b122 = geo.buildings.find(b => b[0] === 122)
    if (b122) {
      shape(b122[2], '#a6d7ea', '#eef8fc', 1.1)
      const p = b122[2]
      m.strokeStyle = 'rgba(255,255,255,0.75)'; m.lineWidth = .7
      m.beginPath(); m.moveTo(...p[0]); m.lineTo(...p[2]); m.moveTo(...p[1]); m.lineTo(...p[3]); m.stroke()
    }
    m.strokeStyle = '#f29a48'; m.lineWidth = 2.6
    m.beginPath(); m.moveTo(98.48, -93.00); m.lineTo(106.60, -77.84); m.moveTo(72.22, -73.84); m.lineTo(77.40, -87.04); m.stroke()
  }
  m.fillStyle = '#ffcb38'; m.beginPath(); m.arc(...flagCentre, 5.5, 0, TAU); m.fill()
  m.strokeStyle = '#fff9df'; m.lineWidth = 1.6; m.stroke()
}
mapBase()
const texts = [
  [228, 141, 'West loop', 1], [372, 246, 'Pond', 1], [438, 270, 'Sky Lark', 1], [552, 252, 'Sunbird', 1], [518, 327, 'Swan', 1], [532, 378, 'Crane', 1], [528, 448, 'Brain Space', 1], [619, 473, 'Silver Bill', 1], [687, 432, 'Eagle', 1],
  [642, 330, 'Cricket', 1], [691, 198, 'Athletic Ground', 1], [698.17, 345.06, 'Crescent', 1], [835, 375, 'Hawk', 1], [805.51, 269.08, 'Hostel 9', 1], [819.81, 229.78, 'Mess · H9', 1.9], [834.12, 190.49, 'Under construction', 2.15],
  [945, 283, 'Football Ground', 1], [...inv(...acad(-66, -22)), 'LHC Lawn', 2.4], [1056, 304, 'LHC', 1], [1082.1, 258.3, 'ICH', 1.65], [1130.2, 340.8, 'Library', 1], [1222, 332, 'Library drive', 2.5], [1134.1, 354.6, 'CCD', 2.5], [1021, 190, 'Cell', 1], [1211, 283, 'AB1', 1], [1149, 244, 'Elements', 1], [1291, 288, 'Therm', 1],
  [1280, 321, 'Administration', 1.4], [1331, 392, 'Flag circle', 1], [1472, 473, 'Visitors’ Hostel', 1], [1524, 593, 'Staff Quarters', 1], [1623, 544, 'Community Centre', 1],
  [1776, 425, 'Main Gate', 1], [1111, -6, 'Hillside Road', 1], [1254, 466, 'Shopping Complex', 1], [858, 551, 'Professor Colony', 1], [1102, 562, 'South Ground', 1],
  [927, 387, 'IWD', 1], [1587, 459, 'IISER Bhopal Road', 1], [1268, 119, 'BSL-3', 1.28], [918, 89, 'Rock Cutting', 1.32], [800, 163, 'Hill trail', 1.55],
  [805, 411, 'Mess 1', 1.6], [647, 444, 'Mess 2', 1.8], [527, 410, 'Mess 3', 1.6], [523, 290, 'Mess 4', 1.65], [487, 397, 'Mess 5', 2], [...inv(...arena(1, -15)), 'Open Stage', 1.9],
  [580, 388, 'Ideation Hut', 1.7], [765, 341, 'Kho Kho', 2.25], [738, 352, 'Volleyball', 2.7], [1112, 189, 'Solvent Store', 1.8], [1144, 296, 'AB2', 2.05], [1238, 265, '4D', 2], [1239, 294, 'Binary', 2.5], [1233, 325, 'Gravity', 2.4], [979, 225, 'Animal Facility', 1.65], [956, 191, 'Bicycle Parking', 1.7],
  [1396, 480, 'Director’s Residence • F-01', 1.6], [1578, 532, 'Staff amenities', 1.65], [1553, 597, 'Tower B', 2.4], [1604, 612, 'Single-bed housing', 2], [1432, 446, 'Visitors’ Lawn', 2], [1230, 540, 'Substation 1 • E', 1.8], [1522, 350, 'Water treatment • E', 1.6], [1728, 579, 'Staff housing', 1.7], [1317, 364, '100ft Flag Mast', 2.0], [235, 107, 'Solar park', 1.5], [407, 238, 'Satyavatika', 1.7],
  [372, 260, 'Niralaya Lake', 1.2], [1274, 486, 'Health Centre • D-04', 1.5], [1576, 515, 'Institute Club • D-01', 1.7], [1868, 442, 'NH-46 Bhopal Bypass', 1.1], [1868, 370, '← Towards Bhopal', 1.5], [1868, 516, 'Towards Indore →', 1.5], [1166, 336, 'Lumen (Library)', 1.5], [1282, 304, 'Plasma (Admin)', 1.6]
]
texts.push(...districtLabels.map(([pt, t, sz]) => [...inv(...pt), t, sz]))
// Interactive profile samples the very same heightfield used by the tyres.
const hillSamples = Array.from({ length: 601 }, (_, i) => {
  const p = hillside.point(hillside.length * i / 600)
  return terrainAt(...p) - terrainAt(...gate)
})
const hillPeak = hillSamples.indexOf(Math.max(...hillSamples)) / 600
function hillStop(f) {
  const s = clamp(f, 0, 1) * hillside.length, [x, z] = hillside.point(s)
  const r = snapRoad({ x, z }, true, 1.65), p = hillside.point(s + 3), q = hillside.point(s - 3)
  if (f >= 1) { p.splice(0, 2, ...hillside.point(s - 3)); q.splice(0, 2, x, z) }
  return { ...r, yaw: Math.atan2(p[0] - q[0], q[1] - p[1]), name: 'Hillside Road', hillPoint: true }
}
function drawHillProfile(f) {
  const cv = $('hillLine'), m = cv.getContext('2d'), w = cv.width, h = cv.height
  const xmax = w - 12, ymin = h - 9
  const peak = Math.max(...hillSamples), xx = i => 6 + i * (xmax / 600), yy = v => ymin - v * (h - 24) / peak
  m.clearRect(0, 0, w, h)
  m.lineWidth = 2; m.strokeStyle = '#b8e2dd38'
  for (let k = 0; k <= 3; k++) { m.beginPath(); m.moveTo(6, yy(10 * k)); m.lineTo(w - 6, yy(10 * k)); m.stroke() }
  const bg = m.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#5de6c59c'); bg.addColorStop(1, '#5de6c510')
  m.beginPath(); hillSamples.forEach((v, i) => i ? m.lineTo(xx(i), yy(v)) : m.moveTo(xx(i), yy(v)))
  m.strokeStyle = '#83f2dc'; m.lineWidth = 3.5; m.lineJoin = 'round'; m.stroke()
  m.lineTo(w - 6, ymin); m.lineTo(6, ymin); m.closePath(); m.fillStyle = bg; m.fill()
  const i = Math.round(f * 600), x = xx(i), y = yy(hillSamples[i])
  m.beginPath(); m.moveTo(x, ymin); m.lineTo(x, y); m.strokeStyle = '#ff80ad'; m.stroke()
  m.fillStyle = '#ff77ab'; m.beginPath(); m.arc(x, y, 7, 0, TAU); m.fill(); m.lineWidth = 2.5; m.strokeStyle = '#fff'; m.stroke()
  label('hillStat', (hillSamples[i] >= 0 ? '+' : '') + hillSamples[i].toFixed(1) + ' m')
  $('hillCursor').value = String(i)
}
function pickHill(f) {
  focusPlace = hillStop(f)
  $('aerialTour').disabled = $('driveTo').disabled = false
  $('landmarks').value = ''; $('mapSearch').value = mapSearchQ = ''
  centreX = focusPlace.x; centreZ = focusPlace.z; mapScale = Math.max(3, mapScale); constrain(); updateMobileMapSheet(); drawMap(true)
}
function canWalkHere() { return (backToHome || mode === 1) && focusPlace === targets[57] }
function mapDetails() {
  const hill = focusPlace && (focusPlace.hillPoint || focusPlace === targets[27] || focusPlace === targets[37])
  show('hillCard', !!hill)
  if (hill) drawHillProfile(hillside.nearest(focusPlace.x, focusPlace.z).s / hillside.length)
  const hutWalk = (backToHome || mode === 1) && focusPlace === targets[56]
  label('walkStart', hutWalk ? 'Meet the dogs →' : 'Explore on foot →')
  show('walkStart', canWalkHere() || hutWalk)
  $('quickSky').classList.toggle('active', focusPlace === targets[57])
  $('quickHill').classList.toggle('active', !!hill)
  $('quickGate').classList.toggle('active', focusPlace === targets[63])

}
$('hillCursor').oninput = e => pickHill(+e.target.value / 600)
on('hillSummit', () => pickHill(hillPeak))
on('walkStart', () => {
  if (phase !== 'map') return
  if (canWalkHere()) return walkSkywalk()
  if (focusPlace !== targets[56] || !(backToHome || mode === 1)) return
  jumpTo(targets[56])
  toggleFoot()
  if (!onFoot) return
  const [x,z] = hutPoint(.5,15.6)
  if (!blocked(x,z,.42)) {
    Object.assign(player,{ x,z,y:terrainAt(x,z),yaw:car.yaw })
    camYaw = car.yaw; camDrag = camTilt = 0; inside = true
  }
  hud()
  toast(pads ? 'Swipe to look around · Walk to the hut' : 'WASD to walk · C to switch camera',2.2)
})
function walkSkywalk() {
  if (phase !== 'map' || !canWalkHere()) return
  const stair = skyStairs[1]
  jumpTo(targets[57]); toggleFoot()
  const pt = stair.at(-2.05)
  Object.assign(player, { x: pt[0], z: pt[1], y: terrainAt(...pt), yaw: lawnAngle, nearCar: false, nearLadder: null })
  camYaw = lawnAngle; camTilt = .14; camDrag = 0
  toast(pads ? 'Hold WALK to climb' : 'Hold W to climb · C for first person', 3.5); hud()
}
function drawFocusRoute(m, px) {
  if (!focusPlace) return
  const sky = focusPlace === targets[57] || focusPlace === targets[58] || focusPlace === targets[59]
  const hill = focusPlace.hillPoint || focusPlace === targets[27] || focusPlace === targets[37]
  const market = focusPlace === targets[54] || focusPlace === targets[63]
  if (!(sky || hill || market)) return
  m.save(); m.lineJoin = m.lineCap = 'round'
  function line(points, color, w) {
    m.beginPath(); points.forEach(([x, z], i) => i ? m.lineTo(x, z) : m.moveTo(x, z))
    m.strokeStyle = '#071922cc'; m.lineWidth = px * (w + 2.5); m.stroke()
    m.strokeStyle = color; m.lineWidth = px * w; m.stroke()
  }
  if (sky) {
    for (const p of corridorSpans.slice(corridorLine.length - 1)) line(p, '#c8f5de', 2.45)
    for (const st of skyStairs) {
      line([st.low, st.high], '#ffcb64', 3)
      m.fillStyle = '#ffcb64'; m.beginPath(); m.arc(...st.low, 4 * px, 0, TAU); m.fill()
    }
    line(corridorLine, '#77f3df', 3.4)
  } else if (hill) {
    line([...hillside.parts.map(p => [p.x, p.z]), hillside.point(hillside.length)], '#83f2dc', 3.3)
  } else {
    for (let u of [47.8, 60.2]) line([outside(u, -192), outside(u, 192)], '#83f2dc', 2.6)
    line([outside(67, -78), outside(67, 78)], '#ffcb64', 2.65)
    line([outside(-3, 0), outside(67, 0)], '#83f2dc', 3.2)
  }
  m.restore()
}
function drawMap(full = false) {
  const subject = onFoot ? player : car
  const el = full ? $('plan') : $('mini'), m = el.getContext('2d'), w = el.width, h = el.height
  const scale = full ? Math.min(w / mapW, h / mapH) * mapScale : w / 232
  const px = full ? w / Math.max(1, el.getBoundingClientRect().width) / scale : 1 / scale
  m.setTransform(1, 0, 0, 1, 0, 0)
  if (full) m.clearRect(0, 0, w, h)
  else { m.fillStyle = '#0e2228'; m.fillRect(0, 0, w, h) }
  m.translate(w / 2, h / 2); m.scale(scale, scale)
  if (full) m.translate(-centreX, -centreZ)
  else { if (!northUpMini) m.rotate(-subject.yaw); m.translate(-subject.x, -subject.z) }
  m.drawImage(chart, -mapW / 2, -mapH / 2, mapW, mapH)
  // Zone overlay circles on full map
  if (full && mapShowZones) {
    m.font = '800 ' + (13 * px) + 'px ' + 'Arial'
    m.textAlign = 'center'; m.textBaseline = 'middle'
    for (const z of campusZones) {
      const [zx, zz] = D(z.u, z.v)
      m.save(); m.beginPath(); m.ellipse(zx, zz, z.rx / .82, z.rz / .82, -2 * rad, 0, TAU)
      m.fillStyle = z.col; m.fill(); m.strokeStyle = z.stroke; m.lineWidth = 2 * px; m.setLineDash([7 * px, 5 * px]); m.stroke(); m.restore()
      m.fillStyle = z.stroke; m.strokeStyle = '#091b20'; m.lineWidth = 3 * px; m.strokeText(z.label, zx, zz - z.rz / .82 * .72); m.fillText(z.label, zx, zz - z.rz / .82 * .72)
    }
  }
  // Dim non-matching buildings when filtering categories on full map
  if (full && mapFilterCat !== 'all') {
    for (const b of footprints) {
      if (bldgCategory(b) !== mapFilterCat) continue
      m.beginPath()
      for (let j = 0; j < b.tris.length; j += 3) { let [a, c, d] = b.tris.slice(j, j + 3).map(i => b.poly[i]); m.moveTo(...a); m.lineTo(...c); m.lineTo(...d); m.closePath() }
      m.fillStyle = 'rgba(255,203,56,0.52)'; m.fill(); m.strokeStyle = '#ffdf6b'; m.lineWidth = 1.6 * px; m.stroke()
    }
  }
  // Street light overlay (allLights!) on full map AND subtle glowing dots on minimap at dusk/night!
  if ((full && mapShowLamps) || (!full && tod >= 2)) {
    const r = (full ? (mapScale > 2.4 ? 2.4 : 1.7) : 2.2) * px
    m.fillStyle = full ? 'rgba(255, 220, 96, 0.85)' : 'rgba(255, 222, 108, 0.65)'
    for (let i = 0; i < allLights.length; i++) {
      const l = allLights[i]
      if (!full && (Math.abs(l.x - subject.x) > 130 || Math.abs(l.z - subject.z) > 130)) continue
      m.beginPath(); m.arc(l.x, l.z, l.flood ? r * 1.9 : r, 0, TAU); m.fill()
    }
  }
  if (full) drawFocusRoute(m, px)
  // Glowing route polyline
  if (nav && path.length > 1) {
    m.strokeStyle = 'rgba(93, 242, 200, 0.30)'; m.lineWidth = (full ? 7.5 : 14) * px
    m.beginPath(); m.moveTo(path[0].x, path[0].z); for (let i = 1; i < path.length; i++) m.lineTo(path[i].x, path[i].z); m.stroke()
    m.strokeStyle = '#5df2c8'; m.lineWidth = (full ? 3.2 : 6.5) * px
    m.beginPath(); m.moveTo(path[0].x, path[0].z); for (let i = 1; i < path.length; i++) m.lineTo(path[i].x, path[i].z); m.stroke()
  }
  function spot(p, r, color) {
    m.beginPath(); m.arc(p.x, p.z, r * px, 0, TAU); m.fillStyle = color; m.fill(); m.lineWidth = (full ? 1.2 : 2) * px; m.strokeStyle = '#0d2228'; m.stroke()
  }
  // Live AI vehicles on minimap & full map
  if (trafficEnabled) {
    for (const a of traffic) {
      if(!a.auto)continue
      if (!full && (Math.abs(a.x - subject.x) > 125 || Math.abs(a.z - subject.z) > 125)) continue
      spot(a, full ? 2.8 : 4.5, '#72c8ff')
    }
  }
  if (started && (mode === 0 || mode === 2)) for (let p of packs) if (p.live) spot(p, full ? 3.8 : 7.0, '#ffcb38')
  if (full) {
    let occupied = [], fs = clamp((w / scale) * .0096, 10.6 * px, 13.5 * px)
    m.font = '800 ' + fs + 'px Arial'; m.lineJoin = 'round'; m.textBaseline = 'middle'; m.textAlign = 'center'
    for (let [x, z, name, min] of texts) {
      if (focusPlace && mapSearchQ) break
      if (mapScale < min) continue
      if (mapSearchQ && !name.toLowerCase().includes(mapSearchQ)) continue
      let [u, v] = D(x, z)
      let half = m.measureText(name).width / 2 + 3 * px
      if (focusPlace && Math.abs(focusPlace.x - u) < half + 56 * px && Math.abs(focusPlace.z - v) < 43 * px) continue
      if (!mapSearchQ && occupied.some(s => Math.abs(s.x - u) < half + s.dx && Math.abs(s.y - v) < fs * 1.18)) continue
      occupied.push({ x: u, y: v, dx: half })
      m.strokeStyle = '#081b20'; m.lineWidth = fs * .32; m.strokeText(name, u, v)
      m.fillStyle = mapSearchQ ? '#ffde6a' : (min > 1 ? '#cfe6e0' : '#fffdf0'); m.fillText(name, u, v)
    }
    if (focusPlace) {
      const pin = mapArrival(focusPlace)
      if (focusPlace.foot && pin === focusPlace) {
        spot(focusPlace.foot, 5, '#ffcb64')
        label('mapHelp', 'Pink · Vehicle access     Gold · On foot')
      }
      spot(pin, 7, '#ff679f')
      const title = focusPlace.name || 'Selected spot', b = clamp(pin.x, centreX - w / scale / 2 + m.measureText(title).width / 2 + 10 * px, centreX + w / scale / 2 - m.measureText(title).width / 2 - 10 * px)
      const y = pin.z + (pin.z - centreZ < -h / scale / 2 + 42 * px ? 32 : -26) * px
      m.strokeStyle = '#101630'; m.lineWidth = 4.3 * px; m.strokeText(title, b, y)
      m.fillStyle = '#ffe9a2'; m.fillText(title, b, y)
      m.strokeStyle = '#ff679f'; m.lineWidth = px * 2; m.beginPath(); m.arc(pin.x, pin.z, 15 * px, 0, TAU); m.stroke()
    }
  }
  if (nav) {
    m.save(); m.translate(nav.x, nav.z); m.rotate(PI / 4)
    let k = (full ? 7.2 : 10) * px
    m.fillStyle = '#5df2c8'; m.strokeStyle = '#0b2f2e'; m.lineWidth = 2 * px
    m.fillRect(-k, -k, 2 * k, 2 * k); m.strokeRect(-k, -k, 2 * k, 2 * k); m.restore()
  }
  if (started) {
    if (onFoot) {
      // Parked e-rickshaw marker so you can always spot where you left it
      m.save(); m.translate(car.x, car.z); m.rotate(car.yaw)
      const cs = (full ? 1.0 : 1.55) * px; m.scale(cs, cs)
      m.fillStyle = '#5df2c8'; m.strokeStyle = '#092324'; m.lineWidth = 2.0
      m.fillRect(-5, -9, 10, 18); m.strokeRect(-5, -9, 10, 18); m.restore()
      // Player arrow
      m.save(); m.translate(player.x, player.z); m.rotate(player.yaw)
      let size = (full ? 1.0 : 1.6) * px; m.scale(size, size)
      m.fillStyle = '#ffe278'; m.strokeStyle = '#0a1f24'; m.lineWidth = 2.2
      m.beginPath(); m.moveTo(0, -11); m.lineTo(8, 8); m.lineTo(0, 4.5); m.lineTo(-8, 8); m.closePath(); m.fill(); m.stroke()
      m.restore()
    } else {
      m.save(); m.translate(car.x, car.z); m.rotate(car.yaw)
      // Subtle heading view cone
      m.fillStyle = 'rgba(255, 203, 56, 0.20)'
      m.beginPath(); m.moveTo(0, 0); m.arc(0, 0, (full ? 26 : 38) * px, -PI / 2 - 0.36, -PI / 2 + 0.36); m.closePath(); m.fill()
      let size = (full ? 1.05 : 1.7) * px; m.scale(size, size)
      m.fillStyle = '#fffcee'; m.strokeStyle = '#0a1f24'; m.lineWidth = 2.4
      m.beginPath(); m.moveTo(0, -13); m.lineTo(9, 9); m.lineTo(0, 5.5); m.lineTo(-9, 9); m.closePath(); m.fill(); m.stroke()
      m.restore()
    }
  }
  if (full) {
    mapDetails()
    label('zoomReset', Math.round(mapScale * 100) + '%')
    let step = mapScale < 1.6 ? 200 : mapScale < 3.3 ? 100 : 50
    const sr = $('scaleRule'); if (sr) { sr.style.width = step / px + 'px'; label('scaleRule', step + ' m') }
    // Update GTA 5–style bottom-left uppercase district / landmark label
    const zoneName = (focusPlace && focusPlace.name) || (() => {
      const ref = focusPlace || (started ? (onFoot ? player : car) : { x: centreX, z: centreZ })
      let best = null, bestD = 1e9
      for (const t of targets) { const d = dist(t, ref); if (d < bestD) { best = t; bestD = d } }
      return best ? best.name : 'IISER BHOPAL'
    })()
    label('gtaZoneName', String(zoneName || 'IISER BHOPAL').split('•')[0].trim().toUpperCase())
    document.querySelectorAll('#gtaLegend button').forEach(b => {
      const idx = b.dataset.idx
      b.classList.toggle('active', idx !== 'me' && !!focusPlace && targets[+idx] === focusPlace)
    })
  }
}
function mapSize() {
  resetMapGesture()
  const el = $('plan')
  show('exactPin', backToHome || mode < 2)
  label('mapHelp', backToHome || mode === 1 ? 'Tap open ground to drive. Shift-click for an exact pin.' : mode === 0 ? 'Tap open ground to set a waypoint.' : mode === 2 ? 'Follow the mint shuttle route.' : 'Follow the route to the next checkpoint.')
  show('clearPin', mode === 0 && !!marker && !backToHome); show('driveTo', backToHome || mode < 2)
  label('driveTo', !backToHome && mode === 0 ? 'Set waypoint' : 'Drive here')
  document.querySelector('.legend small').style.display = started && mode !== 1 ? 'inline' : 'none'
  $('driveTo').disabled = !focusPlace
  show('aerialTour', backToHome || mode === 1); $('aerialTour').disabled = !focusPlace; show('centerCarMap', started && !backToHome)
  const frame = $('mapFrame'), w = Math.max(1, frame.clientWidth), h = Math.max(1, frame.clientHeight)
  el.width = w * 2; el.height = h * 2; constrain()
  updateMobileMapSheet(); drawMap(true)
}
function jumpTo(p, fly = false) {
  if (phase === 'map') {
    if (!backToHome && (mode >= 2 || fly && mode !== 1)) return
    resetMapGesture()
    $('mapSearch').blur()
  }
  const initial = backToHome
  if (initial) { chooseMode(1); start() }
  if (mode === 1) {
    const spawnPoint = p.freeRoam || p
    roadCamera(false); warp(spawnPoint.x, spawnPoint.z, spawnPoint.yaw ?? directionAt(p))
    arrivalLabel = p.name ? p : null
    if (fly) { altitude = 162; changeAerial(true) }
    else { aerial = false; inside = false; toast(p.name || 'Fast travel') }
  }
  else if (mode === 0) { marker = { x: p.x, z: p.z, exact: !!p.exact }; toast('Waypoint set'); route() }
  backToHome = false; resume()
}
function toggleMap() {
  if (phase === 'map' && pauseMapReturn) { pauseMapReturn = false; transition('play'); pause(); return }
  if (phase === 'map') { if (backToHome) { backToHome = false; home() } else resume(); return }
  if (phase !== 'play' && phase !== 'home') return
  $('mapSearch').value = mapSearchQ = ''; show('mapHover', false); show('pinNote', false)
  backToHome = phase === 'home'; centreX = centreZ = 0; mapScale = 1; focusPlace = null; pan = null; $('landmarks').value = ''
  transition('map'); mapSize()
}
function constrain() {
  const canvas = $('plan'), fit = Math.min(canvas.width / mapW, canvas.height / mapH) * mapScale
  const dx = Math.max(0, mapW / 2 - canvas.width / (2 * fit)), dz = Math.max(0, mapH / 2 - canvas.height / (2 * fit))
  centreX = clamp(centreX, -dx, dx); centreZ = clamp(centreZ, -dz, dz)
}
function zoom(f, ox = 0, oz = 0) {
  lastMapTap = null
  let prev = mapScale; mapScale = clamp(prev * f, 1, 6)
  centreX += ox * (1 / prev - 1 / mapScale); centreZ += oz * (1 / prev - 1 / mapScale); constrain(); drawMap(true)
}
function mapBasis() { const b = $('plan').getBoundingClientRect(); return Math.min(b.width / mapW, b.height / mapH) }
function cursor(e) { const b = $('plan').getBoundingClientRect(), k = mapBasis(); return [(e.clientX - b.left - b.width / 2) / k, (e.clientY - b.top - b.height / 2) / k] }
let exactPin = false, pinTimer
function pinNotice(s) {
  clearTimeout(pinTimer); label('pinNote', s); show('pinNote')
  pinTimer = setTimeout(() => show('pinNote', false), 2700)
}
on('exactPin', () => {
  lastMapTap = null
  exactPin = !exactPin
  $('exactPin').setAttribute('aria-pressed', String(exactPin))
  $('exactPin').classList.toggle('selected', exactPin)
  $('plan').classList.toggle('precise', exactPin)
  pinNotice(exactPin ? 'Tap any clear spot, even beside a landmark.' : 'Landmark selection is on.')
})
function mapArrival(p) { return ((mode === 1 || backToHome) && p.freeRoam) || p }
function nearStop(x, z) {
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches
  let best = null, d = Math.max(coarse ? 10 : 5, (coarse ? 22 : 13) / (mapBasis() * mapScale))
  for (let item of targets) {
    let v = hypot(item.x - x, item.z - z)
    if (item.foot) v = Math.min(v, hypot(item.foot.x - x, item.foot.z - z))
    if (mapArrival(item) !== item) v = Math.min(v, hypot(item.freeRoam.x - x, item.freeRoam.z - z))
    if (v < d) { best = item; d = v }
  }
  return best
}
function compactMap() {
  return !!(window.matchMedia && (window.matchMedia('(max-width: 915px)').matches || window.matchMedia('(pointer: coarse)').matches))
}
function rejectMapSelection() {
  lastMapTap = null
  focusPlace = null
  $('landmarks').value = $('mapSearch').value = mapSearchQ = ''
  show('mapHover',false)
  label('mapHelp','Choose a clear spot or a landmark.')
  updateMobileMapSheet()
  drawMap(true)
  pinNotice('No room for the rickshaw here. Try a clear spot nearby.')
}
function updateMobileMapSheet() {
  const sheet = $('mobileMapSheet'), frame = $('mapFrame')
  const ready = phase==='map' && !!focusPlace && (backToHome || mode < 2)
  const fly = backToHome || mode===1
  const showSheet = compactMap() && ready
  $('driveTo').disabled = !ready
  $('aerialTour').disabled = !ready || !fly
  $('mmsGo').disabled = !showSheet
  $('mmsAerial').disabled = !showSheet || !fly
  show('mmsAerial',fly)
  sheet.classList.toggle('visible', showSheet)
  frame.classList.toggle('has-sheet', showSheet)
  if (showSheet) {
    label('mmsName', focusPlace.name || 'Exact pin')
    label('mmsDist', started ? distance(dist(mapArrival(focusPlace), onFoot ? player : car)) + ' away' : 'Start Free roam here')
    label('mmsGo', !backToHome && mode === 0 ? 'Set Pin' : 'Drive here')
  } else {
    label('mmsName','')
    label('mmsDist','')
  }
}
const mapPointers = new Map()
let mapPinchDist = 0, mapPinchMid = null, lastMapTap = null
function resetMapGesture() {
  pan = lastMapTap = mapPinchMid = null
  mapPinchDist = 0
  mapPointers.clear()
}
$('atlas').addEventListener('pointerdown',e=>{
  if(e.target!==$('plan'))lastMapTap=null
},true)
const getPinch = () => {
  const pts = [...mapPointers.values()]
  if (pts.length < 2) return null
  const dx = pts[1].x - pts[0].x, dy = pts[1].y - pts[0].y
  const rect = $('plan').getBoundingClientRect(), k = mapBasis()
  return {
    dist: hypot(dx, dy) || 1,
    midClient: { x: (pts[0].x + pts[1].x) * .5, y: (pts[0].y + pts[1].y) * .5 },
    mid: [((pts[0].x + pts[1].x) * .5 - rect.left - rect.width * .5) / k, ((pts[0].y + pts[1].y) * .5 - rect.top - rect.height * .5) / k]
  }
}
$('plan').onwheel = e => { e.preventDefault(); zoom(e.deltaY > 0 ? .8 : 1.25, ...cursor(e)) }
$('plan').onpointerdown = e => {
  if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return
  safeCap($('plan'), e.pointerId)
  mapPointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (mapPointers.size === 1) {
    pan = { x: e.clientX, z: e.clientY, u: centreX, v: centreZ, changed: false }
    mapPinchDist = 0; mapPinchMid = null
  } else if (mapPointers.size === 2) {
    lastMapTap = null
    const g = getPinch()
    mapPinchDist = g.dist; mapPinchMid = g.midClient
    if (pan) pan.changed = true
  }
}
$('plan').onpointermove = e => {
  if (!mapPointers.has(e.pointerId)) return
  mapPointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (mapPointers.size >= 2) {
    const g = getPinch()
    if (mapPinchDist > 1) {
      const factor = g.dist / mapPinchDist
      const prev = mapScale; mapScale = clamp(prev * factor, 1, 6)
      centreX += g.mid[0] * (1 / prev - 1 / mapScale)
      centreZ += g.mid[1] * (1 / prev - 1 / mapScale)
      if (mapPinchMid) {
        const s = 1 / mapBasis() / mapScale
        centreX += (mapPinchMid.x - g.midClient.x) * s
        centreZ += (mapPinchMid.y - g.midClient.y) * s
      }
      constrain(); drawMap(true)
    }
    mapPinchDist = g.dist; mapPinchMid = g.midClient
    return
  }
  if (!pan) return
  let dx = pan.x - e.clientX, dz = pan.z - e.clientY, s = 1 / mapBasis() / mapScale
  if (hypot(dx, dz) > 6) { pan.changed = true; lastMapTap = null }
  if (pan.changed) { centreX = pan.u + dx * s; centreZ = pan.v + dz * s; constrain(); drawMap(true) }
}
$('plan').onpointerup = e => {
  const wasPinch = mapPointers.size >= 2
  mapPointers.delete(e.pointerId)
  if (mapPointers.size === 1) {
    const [rem] = mapPointers.values()
    pan = { x: rem.x, z: rem.y, u: centreX, v: centreZ, changed: true }
    mapPinchDist = 0; mapPinchMid = null
    return
  }
  if (!pan || wasPinch) { pan = null; mapPinchDist = 0; mapPinchMid = null; return }
  let click = !pan.changed; pan = null
  if (!click || phase!=='map' || !backToHome && mode >= 2) return
  const now = performance.now()
  const isCompact = compactMap()
  const zoomTap = isCompact && e.pointerType==='touch' && !exactPin && !e.shiftKey
  const first = lastMapTap
  lastMapTap = null
  // The first preview reframes immediately. Zoom from the view BEFORE that reframe.
  if (zoomTap && first && now-first.time<280 && hypot(e.clientX-first.x,e.clientY-first.y)<=16) {
    mapScale = first.scale
    centreX = first.cx; centreZ = first.cz
    if (first.scale===1) zoom(2.4,first.u,first.v)
    else { mapScale=1; centreX=centreZ=0; drawMap(true) }
    return
  }
  let [u, v] = cursor(e); let x = u / mapScale + centreX, z = v / mapScale + centreZ
  if (Math.abs(x) > mapW / 2 || Math.abs(z) > mapH / 2) return rejectMapSelection()
  const landmark = !exactPin && !e.shiftKey && nearStop(x,z)
  const p=landmark || freePin(x,z)
  if (!p) return rejectMapSelection()
  show('pinNote',false)
  if (isCompact) {
    if (zoomTap) lastMapTap = {time:now,x:e.clientX,y:e.clientY,scale:mapScale,cx:centreX,cz:centreZ,u,v}
    focusPlace = p
    $('mapSearch').value = mapSearchQ = ''
    const ti = targets.indexOf(p)
    if ($('landmarks')) $('landmarks').value = ti >= 0 ? String(ti) : ''
    centreX = mapArrival(p).x; centreZ = mapArrival(p).z; mapScale = Math.max(mapScale, 2.2); constrain()
    label('mapHelp', p.name || 'Selected spot')
    updateMobileMapSheet(); drawMap(true)
  } else {
    jumpTo(p)
  }
}
$('plan').onpointercancel = resetMapGesture
$('plan').onlostpointercapture = e => {
  // Normal release follows pointerup, which already removed the pointer.
  if (mapPointers.has(e.pointerId)) resetMapGesture()
}
on('zoomIn', () => zoom(1.4)); on('zoomOut', () => zoom(1 / 1.4)); on('zoomReset', () => { resetMapGesture(); mapScale = 1; centreX = centreZ = 0; drawMap(true) })
on('closeMap', toggleMap); on('clearPin', () => { marker = null; route(); resume() }); on('browseMap', toggleMap)
for (let p of [...targets].sort((a, b) => a.name.localeCompare(b.name))) {
  let opt = document.createElement('option'); opt.value = String(targets.indexOf(p)); opt.textContent = p.name; $('landmarks').appendChild(opt)
}
// GTA 5–style right-edge vertical landmark list (click to select & zoom, double-click to drive there)
{
  const gl = $('gtaLegend')
  if (gl) {
    const items = [
      ['Player', 'me', '#ffffff', '▲'],
      ['Main Gate', 0, '#9bd0c0', 'G'],
      ['Flag Circle', 2, '#ffcb38', 'F'],
      ['Admin • Plasma', 45, '#e8e4d8', 'A'],
      ['Central Library', 44, '#e8e4d8', 'L'],
      ['CCD', 9, '#5dc8ff', 'C'],
      ['LHC • Ensemble', 10, '#e8e4d8', 'E'],
      ['LHC Lawn', 11, '#58c98a', '◈'],
      ['Skywalk', 57, '#81f3e8', '≡'],
      ['AB1 • Infinity', 29, '#e8e4d8', '1'],
      ['Shopping Complex', 8, '#5dc8ff', 'S'],
      ['Visitors’ Hostel', 4, '#5dc8ff', 'V'],
      ['Ideation Hut', 56, '#ffd588', 'I'],
      ['Cricket Ground', 21, '#58c98a', '●'],
      ['Crescent', 22, '#58c98a', 'C'],
      ['Open Stage', 36, '#58c98a', 'O'],
      ['Football Ground', 49, '#58c98a', '■'],
      ['H1 • Hawk', 13, '#f09f68', '1'],
      ['H4 • Brain Space', 16, '#f09f68', '4'],
      ['H7 • Sunbird', 19, '#f09f68', '7'],
      ['H8 • Skylark', 20, '#f09f68', '8'],
      ['H9 • Manikarnika', 24, '#f09f68', '9'],
      ['Hillside Road', 27, '#ffcb38', '▲'],
      ['Gate Market', 63, '#5dc8ff', 'M']
    ].filter(([, idx]) => idx === 'me' || targets[idx])
    gl.innerHTML = items.map(([lbl, idx, bg, sym]) =>
      '<button type="button" data-idx="' + idx + '"><span>' + lbl + '</span><span class="gl-ico" style="background:' + bg + '">' + sym + '</span></button>'
    ).join('')
    gl.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        if (b.dataset.idx === 'me') {
          if (started) { centreX = (onFoot ? player : car).x; centreZ = (onFoot ? player : car).z; mapScale = Math.max(mapScale, 2.2); constrain() }
          focusPlace = null; $('landmarks').value = $('mapSearch').value = mapSearchQ = ''; updateMobileMapSheet(); drawMap(true); return
        }
        const i = +b.dataset.idx
        $('landmarks').value = String(i)
        $('landmarks').onchange()
      }
      b.ondblclick = () => {
        if (b.dataset.idx !== 'me' && targets[+b.dataset.idx]) jumpTo(targets[+b.dataset.idx])
      }
    })
  }
}
on('mobileFilterToggle', () => {
  const f = $('mapFilters'), btn = $('mobileFilterToggle')
  const open = f.classList.toggle('mob-collapsed') === false
  btn.classList.toggle('active', open)
  btn.setAttribute('aria-expanded', String(open))
  mapSize()
})
on('mmsGo', () => { if (focusPlace) jumpTo(focusPlace) })
on('mmsAerial', () => { if (focusPlace) jumpTo(focusPlace, true) })
$('landmarks').onchange = () => {
  lastMapTap = null
  $('mapSearch').value = mapSearchQ = ''
  const v = $('landmarks').value
  if (v === '') { focusPlace = null; mapScale = 1; centreX = centreZ = 0 }
  else { focusPlace = targets[+v]; mapScale = 3.2; centreX = mapArrival(focusPlace).x; centreZ = mapArrival(focusPlace).z; constrain() }
  $('aerialTour').disabled = $('driveTo').disabled = !focusPlace
  label('mapHelp', focusPlace?.name || 'Choose a landmark or drag to pan.'); updateMobileMapSheet(); drawMap(true)
}
on('driveTo', () => { if (focusPlace) jumpTo(focusPlace) })
on('aerialTour', () => { if (focusPlace) jumpTo(focusPlace, true) })


const compassTrackEl = () => $('compassTrack')
