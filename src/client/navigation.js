function project(p, a) {
  let u = clamp(((p.x - a.x) * a.dx + (p.z - a.z) * a.dz) / a.l2, 0, 1)
  return { x: a.x + u * a.dx, z: a.z + u * a.dz, a, u }
}
function snapRoad(p, main = false, desired = 1.58) {
  let best = 1e9, q = null
  for (let a of roads) {
    if (main && a.type) continue
    let h = project(p, a), d = dist(h, p)
    if (d < best && !blocked(h.x, h.z, desired)) { q = h; best = d }
  }
  return q
}
// Manual controls, map pins and guidance share the three collision discs.
// A path name or surface type never grants or denies the player access.
const capsule = [-.79, 0, .79], carRadius = .635
const overhang = Math.max(...capsule.map(Math.abs))
const turnEnvelope = overhang + carRadius
function roomAt(x, z, r) {
  return x >= ext[0] + r && x <= ext[1] - r && z >= ext[2] + r && z <= ext[3] - r && !blocked(x, z, r)
}
function fitsCar(x, z, yaw, margin = 0) {
  const dx = S(yaw), dz = -C(yaw)
  return capsule.every(u => roomAt(x + dx * u, z + dz * u, carRadius + margin))
}
// Check the actual body from rear to front. The extra radius covers
// gaps between consecutive samples on the centre line.
function clearDrive(a, b, fullTurn = false) {
  const len = dist(a, b)
  if (!Number.isFinite(len) || !roomAt(a.x, a.z, carRadius) || !roomAt(b.x, b.z, carRadius)) return false
  if (len < 1e-6) return fullTurn ? roomAt(a.x, a.z, turnEnvelope) : pinHeading(a.x, a.z, a.yaw || 0) !== null
  const dx = (b.x - a.x) / len, dz = (b.z - a.z) / len
  const extra = fullTurn ? 0 : overhang, span = len + extra * 2
  // Reject long obstructed links cheaply before sampling the full sweep.
  if (len > 20) for (let u = 0.8; u < len; u += 1.2)
    if (!roomAt(a.x + dx * u, a.z + dz * u, carRadius)) return false
  const n = Math.ceil(span / (fullTurn ? .25 : .20))
  const radius = fullTurn ? turnEnvelope + span / (2 * n) : hypot(carRadius, span / (2 * n))
  for (let i = 0; i <= n; i++) {
    const u = span * i / n - extra
    if (!roomAt(a.x + dx * u, a.z + dz * u, radius)) return false
  }
  return true
}
function pinHeading(x, z, prefer) {
  if (!roomAt(x, z, carRadius)) return null
  // Front and rear are symmetric. Try the road alignment first,
  // then rotate in small steps to fit an angled parking space.
  for (let i = 0; i < 180; i++) {
    const yaw = prefer + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * rad
    if (fitsCar(x, z, yaw)) return angle(yaw)
  }
  return null
}
function freePin(x, z) {
  if (!roomAt(x, z, carRadius)) return null
  let yaw = Number.isFinite(car.yaw) ? car.yaw : 0, gap = Infinity
  for (const r of nearby(x, z)) {
    if (!r.L) continue
    const d = roadDist(x, z, r) - r.w
    if (d < gap && d <= 2) {
      gap = d
      yaw = Math.atan2(r.dx, -r.dz)
      if (C(yaw - car.yaw) < 0) yaw += PI
    }
  }
  yaw = pinHeading(x, z, yaw)
  return yaw === null ? null : { x, z, yaw, exact: true }
}
function classifyAccess() {
  for (const r of roads) {
    const a = routeNodes[r.u], b = routeNodes[r.v]
    r.room = clearDrive(a, b, true)
    r.driveClear = r.room || clearDrive(a, b)
    r.access = { pedestrian: true, vehicle: r.driveClear, provisional: false }
    r.routable = r.driveClear
    // Prefer room to manoeuvre on longer trips. Narrow paths stay
    // eligible and remain available to the player at all times.
    r.costFactor = (!r.room || r.w < turnEnvelope) ? 2.25 : 1
  }
}
// A narrow passage can be clear when aligned but block a corner.
// Check the swept nose and tail only at turns close to an obstacle.
function turnsFit(points) {
  let prev = points[0], heading
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    if (dist(prev, p) < 1e-5) continue
    const yaw = Math.atan2(p.x - prev.x, prev.z - p.z)
    if (heading !== undefined && !roomAt(prev.x, prev.z, turnEnvelope)) {
      let arc = angle(yaw - heading)
      // The symmetric footprint also fits a reversing manoeuvre.
      if (Math.abs(arc) > PI / 2) arc -= Math.sign(arc) * PI
      const n = Math.max(1, Math.ceil(Math.abs(arc) / (.04)))
      const pad = overhang * Math.abs(arc) / (2 * n)
      for (let j = 0; j <= n; j++)if (!fitsCar(prev.x, prev.z, heading + arc * j / n, pad)) return false
    }
    heading = yaw; prev = p
  }
  return true
}
function vehicleSnap(p, parking = false, wide = false, ai = false) {
  if (!Number.isFinite(p.x + p.z)) return null
  const candidates = []
  for (const edge of roads) {
    if (!edge.routable || (wide && !edge.room) || (ai && edge.w < turnEnvelope)) continue
    const q = project(p, edge)
    q.gap = dist(p, q)
    candidates.push(q)
  }
  candidates.sort((a, b) => a.gap - b.gap)
  // Test local approaches in order of distance. Bound the cost of
  // failed guidance outside the road network. The pin stays usable.
  let tries = 0
  for (const q of candidates) {
    if (!parking && ++tries > 24) break
    if (parking) {
      if (roomAt(q.x, q.z, turnEnvelope)) return q
    } else if (q.gap < 1e-5 || clearDrive(p, q, wide)) return q
  }
  return null
}
// A short edge immediately after a sharp bend can ask the driver to
// steer back before the front wheel has cleared the junction. Blend only
// inside paved junctions, and recheck every proposed chord for clearance.
function junctionPath(points) {
  const out = [points[0]]
  for (let i = 1; i < points.length - 1; i++) {
    const a = out.at(-1), p = points[i], b = points[i + 1]
    const u = dist(a, p), v = dist(p, b)
    if (u < .001 || v < .001) continue
    const cosine = ((p.x - a.x) * (b.x - p.x) + (p.z - a.z) * (b.z - p.z)) / (u * v)
    // Skip a redundant near-collinear waypoint on short junction stubs.
    if (cosine > .99 && Math.min(u, v) < 4 && clearDrive(a, b, true)) continue
    if (cosine < -.35 && u > 4 && v > 4) {
      const trim = Math.min(6, .9 * u, .9 * v)
      const cut = (q, d) => ({ x: mix(p.x, q.x, trim / d), z: mix(p.z, q.z, trim / d) })
      const entry = cut(a, u), exit = cut(b, v)
      if (surface((entry.x + exit.x) / 2, (entry.z + exit.z) / 2) === 0 && clearDrive(entry, exit, true)) {
        out.push(entry, exit)
        continue
      }
    }
    out.push(p)
  }
  out.push(points.at(-1))
  return out
}
function pathTo(from, to, ai = false) {
  // A pin stays where it was placed. Never draw guidance through a wall.
  if (!ai && to.exact && dist(from, to) < 60 && clearDrive(from, to)) return [from, to]
  if (!ai) {
    const path = roadPath(from, to, false)
    if (path.length && turnsFit(path)) return path
  }
  const roomy = roadPath(from, to, true, ai)
  if (roomy.length) return roomy
  if (!ai && clearDrive(from, to)) return [from, to]
  return []
}
function roadPath(from, to, wide, ai = false) {
  const a = vehicleSnap(from, false, wide, ai), b = vehicleSnap(to, false, wide, ai)
  if (!a || !b) return []
  if (a.a === b.a) return [from, a, b, to]
  const best = new Float64Array(routeNodes.length).fill(Infinity), prev = new Int32Array(routeNodes.length).fill(-1), done = new Uint8Array(routeNodes.length), heap = []
  function push(i, d, last) {
    if (best[i] <= d) return
    best[i] = d; prev[i] = last
    let k = heap.length
    while (k > 0 && heap[(k - 1) >> 1][0] > d) { heap[k] = heap[(k - 1) >> 1]; k = (k - 1) >> 1 } heap[k] = [d, i]
  }
  function pop() {
    let x = heap[0], y = heap.pop(), k = 0
    if (heap.length) {
      while (2 * k + 1 < heap.length) {
        let v = 2 * k + 1; if (v + 1 < heap.length && heap[v + 1][0] < heap[v][0]) v++
        if (heap[v][0] >= y[0]) break; heap[k] = heap[v]; k = v
      }
      heap[k] = y
    }
    return x
  }
  for (let i of [a.a.u, a.a.v]) push(i, dist(a, routeNodes[i]), -1)
  let low = Infinity, last = -1
  while (heap.length) {
    let [d, i] = pop()
    if (done[i]) continue
    if (d > low) break
    done[i] = 1
    let p = routeNodes[i]
    if (i === b.a.u || i === b.a.v) { let r = d + dist(p, b); if (r < low) { low = r; last = i } }
    for (let [q, c, edge] of p.edges)
      if (edge.routable && (!wide || edge.room) && (!ai || edge.w >= turnEnvelope) && !done[q.i]) push(q.i, d + c * edge.costFactor, i)
  }
  if (last < 0) return []
  const path = [b, to]
  while (last >= 0) { path.unshift(routeNodes[last]); last = prev[last] }
  return junctionPath([from, a, ...path])
}
function locate(u, v, main = false, desired = 1.7) {
  let [x, z] = D(u, v); return snapRoad({ x, z }, main, desired)
}
function directionAt(p, reverse = false) { return angle(Math.atan2(p.a.dx, -p.a.dz) + (reverse ? PI : 0)) }
function pointAt(p, dx, dz) { let t = directionAt(p); return angle(t + (S(t) * dx - C(t) * dz < 0 ? PI : 0)) }
const arrivals = [
  ['Main Gate', 1843, 439, -1, .2], ['Auditorium approach', 1610, 489, -1, 0], ['National Flag', 1384, 336, -1, .55], ['Main Building', 1308, 371, -1, 0], ['Visitors’ Hostel • Fountain', 1442, 413, 1, 1], ['Staff Quarters Road', 1541, 551, 1, .3], ['Community Centre', 1629, 581, -1, 0], ['Tower B', 1541, 557, 0, 1], ['Shopping Complex', 1285, 445, 0, 1],
  ['Café Coffee Day', 1131, 364, 0, -1], ['Ensemble • Lecture Hall Complex', 1046, 344, -1, 0], ['LHC Lawn', 1097.32, 298.85, 1, 0], ['Institute Works', 936, 410, 1, 0], ['Hawk • H1', 881, 381, 0, -1], ['Eagle • H2', 687, 467, -1, 0], ['Silver Bill • H3', 616, 412, 1, 0], ['Brain Space • H4', 529, 504, -1, -.4], ['Crane • H5', 579, 388, 0, -1], ['Swan • H6', 566, 324, 0, -1], ['Sunbird • H7', 586, 259, 0, -1], ['Sky Lark • H8', 487, 276, 0, 1],
  ['Cricket Ground', 564, 325, 0, -1], ['Crescent • Sports Complex', 701, 388, 1, 0], ['Athletic Ground', 671, 250, 1, .3], ['Hostel 9 • Manikarnika', 879.14, 251.38, -1, -.31], ['West Pond', 402, 184, 1, 0], ['Satyavatika', 401, 240, 1, .7], ['Hillside bends', 1045, 29, 1, -1], ['Cell • AB3', 1014, 138, 1, 0], ['Infinity • AB1', 1200, 257, 0, 1], ['Professor Colony', 848, 482, 1, 0], ['Shopping Complex junction', 1261, 420, -1, 0], ['Therm • A05', 1309, 274, 1, 0], ['Rock Cutting Facility', 919, 118, 0, 1], ['Bicycle Parking', 964, 177, -1, 0], ['South Ground', 1096, 505, 1, 0], ['Open Stage', 731, 271, 1, 0], ['Hillside Road', 663, 111, 1, .25], ['BSL-3', 1263, 90, .8, 1], ['Hawk junction', 810, 300, 1, 0], ['Flag approach', 1363, 311, 1, .75], ['Elements • AB2', 1181, 313, 0, 1], ['4D • AB4', 1214, 232, 1, 0], ['Visitor lawn', 1419, 400, -1, 1]]
arrivals.push(['Central Library', 1150, 318, -.31, .95], ['Administrative Building', 1260, 353, .35, -1], ['Hostel 7 forecourt', 577, 266, -1, -.3])
arrivals.push(['Library steps', 1118.08, 307.73, -1, -.31])
arrivals.push(['Sports Avenue', 704, 262, -1, -.31])
arrivals.push(['Football Ground • Ensemble', 938, 344, 1, 0], ['Mess • Hostel 9', 819.81, 229.78, -1, -.31], ['Library drive', 1244.12, 340.64, -1, -.31], ['Health Centre • D-04', 1280, 476, 0, -1], ['Director’s Residence • F-01', 1396, 480, 0, -1], ['NH-46 Bhopal Bypass', 1848, 444, 1, 0], ['Institute Club • D-01', 1576, 515, -1, 0])
// Orient the map arrival and the "Drive here" action to the visible gate.
const streetArrivals = {
  9: [118, -24, 16], 13: [152, 0, 23], 14: [153, 0, 24.9], 15: [154, 0, 24.8], 16: [150, 0, 13.1],
  17: [151, 0, 26], 18: [155, 0, 31.4], 19: [156, 0, 28], 29: [106, 0, 32],
  42: [114, 7.8, 12.82], 44: [118, 0, 24.25], 46: [156, 0, 18]
}
for (let [name, u, v, dx, dz] of arrivals) {
  let spec = streetArrivals[targets.length]
  if (spec) {
    const [id, U, V] = spec, cafe = targets.length === 9, o = cafe ? coffeeFront : viewsAt.get(id)
    const { point } = localFace(o), [x, z] = point(U, V), aim = point(cafe ? -23.55 : 0, cafe ? 2 : 0)
    let p = snapRoad({ x, z }, targets.length !== 44, 1.68)
    if (id === 114 && !blocked(x, z, 1.7)) p = { ...p, x, z }
    const yaw = Math.atan2(aim[0] - p.x, p.z - aim[1])
    targets.push({ ...p, name, yaw })
  } else {
    let p = locate(u, v, name !== 'Satyavatika', 1.68)
    targets.push({ ...p, name, yaw: pointAt(p, dx, dz) })
  }
}
function landmarkStop(index, n, u, v, a, b, onRoad = false) {
  const { point } = localFace(viewsAt.get(n)), [x, z] = point(u, v), aim = point(a, b)
  let next = snapRoad({ x, z }, false, 1.69)
  if (!onRoad && !blocked(x, z, 1.65)) next = { ...next, x, z }
  targets[index] = { ...next, name: targets[index].name, yaw: Math.atan2(aim[0] - next.x, next.z - aim[1]) }
}
landmarkStop(4, 139, 0, 32, 0, 2, true)
landmarkStop(11, 118, -77.4, 22, -43, 23)
landmarkStop(22, 132, 0, 36, 0, 0)
landmarkStop(24, 130, 0, 25, 0, -8, true)
landmarkStop(45, 120, 8, 28, 0, 1)
landmarkStop(47, 118, -41.5, 23, -83, 23)
landmarkStop(49, 118, -174, 29, -132, 19)
landmarkStop(50, 211, 0, 19.2, 0, 0)
landmarkStop(51, 120, 24, 17.77, 106, 18.6, true)
landmarkStop(8, 137, 0, 22, 0, 1)
{
  const pt = localFace(coffeeFront).point(-23.55, 26.17), q = snapRoad({ x: pt[0], z: pt[1] }, true, 1.7)
  targets[9] = { ...q, name: 'Café Coffee Day', yaw: Math.atan2(-coffeeFront.nx, coffeeFront.nz) }
  targets.push({ name: 'Ideation Hut', x: 0, z: 0 })
  landmarkStop(targets.length - 1, 105, 0, 33, 0, 0)
}
// Doorstep destinations retain their road projection for navigation.
function arrivalAt(id, name, p, aim, aliases) {
  let [x, z] = p
  if (blocked(x, z, 1.62)) {
    const fallback = snapRoad({ x, z }, false, 1.71); x = fallback.x; z = fallback.z
  }
  const road = snapRoad({ x, z }, false, 1.62)
  targets[id] = { ...road, x, z, name, yaw: Math.atan2(aim[0] - x, z - aim[1]) }
  extraNames[id] = aliases
}
arrivalAt(26, 'Satyavatika • H8 park', [-721.94, -68], [-703, -66], 'satyavatika satyavatica h8 park skylark garden hostel 8 park satya vatika')
arrivalAt(36, 'Open Stage • Caged court', arena(18, -16), arena(0, -16), 'open stage cage cement court crescent side')
arrivalAt(54, 'NH-46 Bhopal Bypass', outside(60.2, -28), outside(60.2, 12), 'highway bypass nh46')
arrivalAt(57, 'Infinite Corridor • Skywalk', skyStairs[1].at(-4.6, 2.8), skyStairs[1].at(4.4), 'infinite corridor skywalk sky walk infinity corridor')
arrivalAt(58, 'Animal Facility • A11', acad(-204, -71), acad(-229, -63), 'animal facility a11')
arrivalAt(59, 'Gravity • Binary crossing', acad(81, -66), acad(112, -66.4), 'gravity binary admin end of corridor')
arrivalAt(60, 'Indoor Badminton Court', hallPlan(0, 18.8), hallPlan(0, 11), 'badminton court indoor sports hall h5 h6')
arrivalAt(61, 'Ekta Udyan', [367, 128.22], [415, 138], 'ekta udyan garden shopping complex garden')
arrivalAt(62, 'Visitors’ garden • Gazebo', [508, 108], [519, 121], 'gazebo visitors garden visitor hostel lawn')
arrivalAt(63, 'Main Gate market • Bhouri', outside(66.97, 0), outside(79, -2.7), 'stalls shops market main gate shops bhouri bazaar outside')
for (let i of [10, 9, 12, 13, 14, 15, 17, 19, 20, 21, 23, 24, 28, 29, 3, 4, 5, 6, 0, 1, 8, 30, 37, 41]) stops.push(targets[i])
const origin = locate(1038, 376, true, 1.68), spawn = { ...origin, yaw: pointAt(origin, 1, 0) }
const energyPoints = [
  [1761, 457], [1612, 490], [1513, 454], [1416, 353], [1327, 354], [1255, 251], [1157, 195], [1023, 139], [917, 173], [859, 307], [1013, 321], [1112, 394], [1274, 422], [1361, 445], [1490, 533], [1607, 575], [1717, 553], [1829, 520], [1747, 633], [1559, 656], [1420, 604], [1317, 591], [1194, 518], [1030, 493], [866, 509], [720, 489], [602, 527], [481, 422], [488, 273], [564, 338], [686, 392], [794, 348], [866, 424], [930, 410], [729, 271], [604, 232], [478, 212], [358, 170], [322, 262], [208, 199], [158, 91], [273, 65], [608, 157], [739, 107], [856, 156], [926, 69], [1038, 42], [1120, 39], [1227, 37], [1324, 168], [1408, 234], [1511, 314], [1602, 373], [1718, 385], [1572, 408], [1726, 538], [848, 641], [685, 631], [550, 615], [426, 538], [386, 609], [1105, 473], [1173, 350], [1076, 355], [1348, 341], [1532, 574], [944, 148], [580, 397], [688, 469], [1598, 489], [515, 483], [574, 301]]
for (let pair of energyPoints) {
  let pt = locate(...pair, true, 1.65)
  if (!pt || packs.some(p => dist(p, pt) < 46) || dist(spawn, pt) < 36) continue
  packs.push({ x: pt.x, z: pt.z, id: packs.length, live: true, age: 0, used: -1, other: new Set() })
}
function freePlot(x, z, r = 2.5) {
  if (x > 1027 && z < 295) return false
  if (!clearFront(x, z, r)) return false
  if (x > gate[0] - 8 && Math.abs(z - gate[1] + .251 * (x - gate[0])) < 14.8) return false
  if (!insidePoly(x, z, geo.border) || blocked(x, z, r) || surface(x, z) !== 2 || hypot(x - flagCentre[0], z - flagCentre[1]) < 15) return false
  if (fields.some(f => insidePoly(x, z, f.poly))) return false
  if (nearby(x, z).some(o => o.dx !== undefined && roadDist(x, z, o) < o.w + o.edge + .43)) return false
  return !targets.some(p => hypot(x - p.x, z - p.z) < 3.4)
}
// Independent scenery seeds keep an edit to a forecourt from moving trees on other roads.
const plantingSeed = { "0": 948965277, "1": 948965277, "15": 948965277, "32": 948965277, "55": 270378204, "64": 3859259025, "96": 1854183214, "117": 2102708825, "123": 3231616512, "128": 866764351, "131": 2710667580, "134": 2364823686, "135": 2364823686, "136": 729521541, "139": 1318001590, "140": 1575097756, "141": 3373309980, "142": 3373309980, "143": 2264132526, "144": 3132270371, "145": 2160629558, "146": 3818109863, "147": 2066660694, "150": 413907231, "155": 986590930, "160": 1028528778, "161": 296639817, "192": 586171234, "213": 586171234, "224": 586171234, "228": 3862550732, "235": 723177366, "237": 4034181428, "239": 1734549363, "240": 4226328887, "241": 2120456363, "242": 3295791846, "244": 4200468571, "246": 443202978, "248": 3512076731, "250": 3487082869, "256": 513081470, "257": 141986288, "276": 1870843571, "288": 391625042, "292": 391625042, "309": 696810128, "312": 382747042, "320": 3528346745, "352": 435566269, "384": 2265209512, "390": 4009663665, "405": 3725007110, "415": 4135819634, "416": 4135819634, "419": 231182083, "420": 1115521493, "423": 1115521493, "448": 1501345588, "480": 4181795280, "490": 676096468, "512": 1024491472, "530": 114676628, "539": 1290247747, "540": 3016944878, "541": 1068557873, "542": 1377370981, "543": 2883591071, "544": 2173225240, "547": 191145794, "548": 453957790, "568": 1569807448, "576": 1569807448, "595": 456646945, "608": 488829770, "640": 136285916, "658": 136285916, "666": 136285916, "667": 136285916, "668": 136285916, "672": 421281907, "673": 421281907, "674": 421281907, "684": 4078885941, "685": 3912981539, "686": 3779366989, "691": 20660267, "692": 427983039, "704": 3675619984, "736": 663200926, "749": 663200926, "750": 663200926, "751": 663200926, "762": 663200926, "764": 663200926, "765": 663200926, "766": 663200926, "768": 663200926 }, furnitureSeed = { "0": 3390600991, "1": 3390600991, "15": 3390600991, "32": 3390600991, "55": 3390600991, "64": 3390600991, "96": 3390600991, "117": 3390600991, "123": 3390600991, "128": 3390600991, "131": 3125232988, "134": 2738941089, "135": 2738941089, "136": 171206222, "139": 3473390642, "140": 3115468034, "141": 2551198220, "142": 2781127676, "143": 3123887033, "144": 2606284173, "145": 3459395926, "146": 237026590, "147": 1032881931, "150": 3944868417, "155": 2565956737, "160": 3580251031, "161": 1389973062, "192": 3726630793, "213": 3726630793, "224": 3726630793, "228": 1501018120, "235": 799889518, "237": 2036248326, "239": 2009022131, "240": 1948900917, "241": 2022124386, "242": 3514355165, "244": 3945638129, "246": 2111460269, "248": 142992954, "250": 1620511908, "256": 4189009128, "257": 1503371932, "276": 743757765, "288": 3621472043, "292": 3621472043, "309": 1671302305, "312": 1671302305, "320": 4133427240, "352": 2354380857, "384": 3291411877, "390": 3291411877, "405": 3291411877, "415": 2303763908, "416": 2303763908, "419": 1168355089, "420": 4020850039, "423": 4020850039, "448": 2576698393, "480": 4290133908, "490": 4290133908, "512": 4290133908, "530": 2679076243, "539": 3921256828, "540": 3921256828, "541": 3921256828, "542": 3921256828, "543": 3921256828, "544": 3921256828, "547": 3921256828, "548": 3921256828, "568": 3921256828, "576": 3921256828, "595": 4202618701, "608": 3584350324, "640": 1106219861, "658": 1106219861, "666": 1106219861, "667": 1106219861, "668": 1106219861, "672": 1387653272, "673": 1387653272, "674": 1276856161, "684": 3878923695, "685": 1418749056, "686": 3252727210, "691": 31520264, "692": 948965277, "704": 948965277, "736": 948965277, "749": 948965277, "750": 948965277, "751": 948965277, "762": 948965277, "764": 948965277, "765": 948965277, "766": 948965277, "768": 948965277 }, groveSeed = [1402248576, 2300435155, 3587967857, 2453468086, 4101025883, 1010435874, 62980307, 4156356041, 1213888833, 1856219968, 2956374924, 4229198333, 2811552101, 2234341896, 461440895, 388375069, 3056386511, 3353503128, 705787521, 1918475363, 4191715778, 964746584, 3613411406, 1430553162, 1676910034, 3789845789, 1383989557, 3101160589, 3235823093, 2520321880, 182070716, 422770955, 2817094633, 1491187520, 1194598812, 2756641553, 2779310502, 3658496253, 3842645594, 115612839, 752325257, 2926005027, 1313757812, 926712325, 2908163352, 3935872656, 220452285, 1852703880, 1142156237, 3179069544, 4154766264, 3335970467, 437652249, 2792192058, 4040079255, 2237506481, 2405499951, 1164807520, 806594563, 3449810084, 4103455823, 2320825363, 2133461294, 3524331980, 3325843428, 3218551525, 663945056, 1945219156, 2855697366, 298812704, 1246012557, 2402947188, 3292694793, 2227007456, 851655844, 1475404689, 2250289513, 3081777903, 579703522, 2502977524, 1965776431, 3530903392, 1112804391, 3852090200, 535019329, 318017739, 4220502742, 95210712, 2398848083, 320529267, 3180345311, 2130314862, 2892232508, 3111082803, 3402651081, 1797281767, 4052488919, 2456227629, 680783986, 1923476485, 551376384, 73534701, 440055441, 4173778524, 3804368864, 2966651230, 3238338358, 1475913951, 1184066116, 592047887, 2636511332, 1278940338, 4185655743, 4250941922, 2570395016, 1965400872, 1330794740, 1948712202]
