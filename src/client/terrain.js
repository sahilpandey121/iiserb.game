await loadingBreak('Preparing paths and terrain',.24)
const geo = initial.geo
const projection = [C(-2 * rad), S(-2 * rad)]
const roads = [], obstacles = [], footprints = [], places = [], trees = [], fields = [], packs = [], lamps = [], allLights = [], speedBumps = [], stops = [], buckets = new Map(), routeNodes = [], sites = [], targets = []
const ext = [-1110, 1130, -477, 459], white = '#f9f6ea', chrome = '#ced4d6', rooftop = '#d6d0bf', navy = '#153940'
function D(x, z) { let a = (x - 988) / .82, b = (z - 328) / .82; return [a * projection[0] - b * projection[1], a * projection[1] + b * projection[0]] }
function inv(x, z) { return [988 + .82 * (x * projection[0] + z * projection[1]), 328 + .82 * (-x * projection[1] + z * projection[0])] }
function reg(it, x, z, w, d) {
  for (let i = Math.floor((x - w) / 20); i <= Math.floor((x + w) / 20); i++)for (let j = Math.floor((z - d) / 20); j <= Math.floor((z + d) / 20); j++) { let k = i * 1000 + j; if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(it) }
}
const nearby = (x, z) => buckets.get(Math.floor(x / 20) * 1000 + Math.floor(z / 20)) || []
function obstacle(x, z, w, d, h, kind = 'Wall', r = 0) { let a = { x, z, w: w / 2, d: d / 2, h, kind, r }; obstacles.push(a); reg(a, x, z, w / 2 + 4, d / 2 + 4); return a }
function barrier(a, b, h, kind, r = .055) {
  let vx = b[0] - a[0], vz = b[1] - a[1], len2 = vx * vx + vz * vz
  if (len2 < 1e-6) return
  let t = { x: a[0], z: a[1], vx, vz, len2, r, h, kind }; obstacles.push(t)
  reg(t, a[0] + vx / 2, a[1] + vz / 2, Math.abs(vx) * .5 + r + 4, Math.abs(vz) * .5 + r + 4); return t
}
function separation(x, z, a) {
  if (a.len2) { let k = clamp(((x - a.x) * a.vx + (z - a.z) * a.vz) / a.len2, 0, 1); return hypot(x - a.x - k * a.vx, z - a.z - k * a.vz) - a.r }
  if (a.r) return hypot(x - a.x, z - a.z) - a.r
  let dx = Math.abs(x - a.x) - a.w, dz = Math.abs(z - a.z) - a.d
  return hypot(Math.max(0, dx), Math.max(0, dz)) + Math.min(0, Math.max(dx, dz))
}
function insidePoly(x, z, poly) {
  let yes = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { let a = poly[i], b = poly[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) yes = !yes }
  return yes
}
function insideObject(x, z, a) {
  let yes = false, pts = a.entryPoly || a.poly
  for (let i = 0; i < a.edges.length; i += 2) { let u = pts[a.edges[i]], v = pts[a.edges[i + 1]]; if ((u[1] > z) !== (v[1] > z) && x < (v[0] - u[0]) * (z - u[1]) / (v[1] - u[1]) + u[0]) yes = !yes }
  return yes
}
function blocked(x, z, r = 1) { return nearby(x, z).some(a => a.kind ? separation(x, z, a) < r : a.poly && insideObject(x, z, a)) || insidePoly(x, z, geo.water) }
function place(x, z, name, short = name, rank = 1) { let p = { x, z, name, short, rank }; places.push(p); return p }
function pos(x, z, name, rank = 2) { return place(...D(x, z), name, name, rank) }
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }
// Relative heights in metres. The referenced forecourts and grounds are level.
// Smooth transitions between these terraces are estimates, not survey points.
function districtHeight(x, z) {
  const [u, v] = inv(x, z), axis = v - .22 * (u - 1090)
  const smooth = (a, b, v) => ease((v - a) / (b - a))
  let west = 4.8 * smooth(205, 345, u)
  // Main campus climbs westwards from the gate and eastwards from the grounds.
  let bench = west + 10.75 * smooth(788, 971, u)
  bench *= 1 - smooth(1348, 1772, u)
  let south = 1 - smooth(394, 578, v - .07 * (u - 1230))
  bench *= .28 + .72 * south
  let north = 27.2 * smooth(705, 1010, u) * (1 - smooth(1320, 1665, u)) * (1 - smooth(-65, 207, axis))
  let shoulder = 8.2 * smooth(396, 652, u) * (1 - smooth(786, 963, u)) * (1 - smooth(-10, 151, v - .20 * (u - 642)))
  let rise = 3.4 * (1 - smooth(256, 510, u)) * (1 - smooth(85, 156, v))
  const d = 1 - smooth(333, 448, u)
  let back = 4 * smooth(400, 584, v) * d
  // Level platforms allow the sports grounds and courts to meet their access paths cleanly.
  let h = bench + north + shoulder + rise + back
  let pitch = smooth(470, 555, u) * (1 - smooth(777, 829, u)) * smooth(107, 139, v - .235 * (u - 640)) * (1 - smooth(407, 480, v))
  h = mix(h, 4.8, pitch)
  const southGround = smooth(969, 1050, u) * (1 - smooth(1184, 1255, u)) * smooth(476, 544, v) * (1 - smooth(610, 662, v))
  h = mix(h, 5.2, southGround)
  let flats = 1 - smooth(43, 80, hypot((u - 1317) * .87, v - 364))
  h = mix(h, 15.55, flats)
  // Ridges above the academic spine and the hollows between them. These are approximate.
  const wild = smooth(171, 75, axis) * smooth(405, 548, u) * (1 - smooth(1501, 1719, u))
  let ridge = 2.71 * S((u + 83) * .025 + v * .008) + 1.94 * S(.045 * v - .019 * u)
  ridge += .84 * S((u + v) * .053) * C(.057 * v)
  h += wild * ridge
  const valley = smooth(790, 735, u) * smooth(330, 422, u) * smooth(179, 111, v)
  h += valley * (1.13 * S(.052 * u + .034 * v) - .38 * C(.046 * v))
  const park = smooth(1363, 1490, u) * (1 - smooth(1687, 1773, u)) * smooth(313, 410, v)
  h += park * (.86 * C(u * .043 + v * .03) + .51 * S(.044 * v))



  return h
}
const mapStride = 641, mapRows = 289, gridStep = 4, contours = new Float32Array(mapStride * mapRows)
for (let j = 0; j < mapRows; j++)for (let i = 0; i < mapStride; i++)contours[j * mapStride + i] = districtHeight(4 * i - 1280, 4 * j - 576)
let upperBank = null
function terrainAt(x, z) {
  let y = bareHeight(x, z)
  return upperBank && x < -360 && x > -620 && z > 50 && z < 270 ? upperBank(x, z, y) : y
}
function bareHeight(x, z) {
  let u = clamp((x + 1280) * .25, 0, mapStride - 1.0001), v = clamp((z + 576) * .25, 0, mapRows - 1.0001)
  let i = u | 0, j = v | 0, k = i + j * mapStride
  u -= i; v -= j
  let a = contours[k], b = contours[k + 1], c = contours[k + mapStride], d = contours[k + mapStride + 1]
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v)
}
function groundY(x, z) { return landBaking ? 0 : terrainAt(x, z) }
function grade(x, z, yaw, r = 1.5) {
  let a = S(yaw) * r, b = -C(yaw) * r
  return (terrainAt(x + a, z + b) - terrainAt(x - a, z - b)) / (2 * r)
}
landBaking = true


// Fit level building pads, courts and pitches to the broad ridges. Limit the
// rise between adjacent samples before rounding crests and drainage hollows.
function levelPlatforms() {
  const W = mapStride, H = mapRows, L = W * H
  const pad = new Float32Array(L).fill(NaN)
  function stamp(l, t, r, b, h, keep) {
    for (let j = Math.floor(t / 4) + 144; j <= Math.ceil(b / 4) + 144; j++)
      for (let i = Math.floor(l / 4) + 320; i <= Math.ceil(r / 4) + 320; i++) {
        let x = i * 4 - 1280, z = j * 4 - 576
        if (keep(x, z)) pad[i + j * W] = h
      }
  }
  const grades = { 101: 7.35, 104: 10.7, 111: 15.55, 112: 15.55, 113: 15.55, 123: 15.55, 124: 15.55, 125: 15.55, 126: 15.55, 127: 27.7, 130: 5.86, 137: 11.55, 138: 11.55, 139: 10.65, 146: 8.15, 147: 9.3, 148: 10.1, 149: 12.4, 152: 7.53, 211: 5.86, 212: 5.86, 213: 5.86 }
  for (let [id, , poly, edges] of geo.buildings) {
    let xs = poly.map(p => p[0]), zs = poly.map(p => p[1])
    let l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...zs), b = Math.max(...zs)
    let h = grades[id] ?? terrainAt((l + r) * .5, (t + b) * .5), f = { poly, edges }
    const delta = id >= 99 && id <= 156 ? 6 : 3.1
    stamp(l - delta, t - delta, r + delta, b + delta, h, (x, z) => {
      if (insideObject(x, z, f)) return true
      for (let j = 0; j < edges.length; j += 2) {
        let [u, v] = poly[edges[j]], [a, b] = poly[edges[j + 1]], dx = a - u, dz = b - v, k = clamp(((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz || 1), 0, 1)
        if ((x - u - k * dx) ** 2 + (z - v - k * dz) ** 2 < delta ** 2) return true
      }
      return false
    })
  }
  for (let [u, v, w, d, a, h] of [[952, 285, 81, 74, 19, 12.68], [1120, 569, 120, 71, 3.4, 5.2], [863, 332, 15, 9, 20, 7.59], [743, 307, 18, 29, 20, 4.8], [771, 310, 18, 26, 110, 4.8], [763, 336, 18, 24, 109, 4.8], [512, 351, 17, 10, 17, 4.8]]) {
    let [x, z] = D(u, v), c = C((a - 2) * rad), s = S((a - 2) * rad), k = Math.max(w, d) * .82 + 5
    stamp(x - k, z - k, x + k, z + k, h, (i, j) => Math.abs((i - x) * c + (j - z) * s) < w / 1.64 + 6 && Math.abs((j - z) * c - (i - x) * s) < d / 1.64 + 6)
  }
  for (let [u, v, w, d, a] of [[639, 321, 53, 73, 18.6], [700, 201, 85, 40, 19]]) {
    let [x, z] = D(u, v), c = C((a - 2) * rad), s = S((a - 2) * rad)
    stamp(x - 128, z - 128, x + 128, z + 128, 4.8, (i, j) => (((i - x) * c + (j - z) * s) / (w / .82 + 12)) ** 2 + (((j - z) * c - (i - x) * s) / (d / .82 + 12)) ** 2 < 1)
  }
  const lo = contours.slice(), hi = contours.slice(), step = .398, diag = step * 1.414214
  for (let pass = 0; pass < 2; pass++) {
    if (pass === 1) {
      lo.fill(-99); hi.fill(99)
      for (let i = 0; i < L; i++)if (Number.isFinite(pad[i])) lo[i] = hi[i] = pad[i]
    }
    for (let dir of [1, -1]) {
      for (let j = 1; j < H - 1; j++)for (let i = 1; i < W - 1; i++) {
        let k = dir > 0 ? j * W + i : L - 1 - j * W - i, p = k - dir, q = k - dir * W
        lo[k] = Math.max(lo[k], lo[p] - step, lo[q] - step, lo[q - 1] - diag, lo[q + 1] - diag)
        hi[k] = Math.min(hi[k], hi[p] + step, hi[q] + step, hi[q - 1] + diag, hi[q + 1] + diag)
      }
    }
    for (let k = 0; k < L; k++)contours[k] = pass === 0 || lo[k] > hi[k] ? .5 * (lo[k] + hi[k]) : clamp(contours[k], lo[k], hi[k])
  }
  // Relax sharp cross-slopes on the motor roads. Taper to the surroundings outside each shoulder.
  const sums = new Float32Array(L), weights = new Float32Array(L)
  for (let [a, b, width, type] of geo.edges) {
    if (type) continue
    let [x, z] = geo.nodes[a], [x1, z1] = geo.nodes[b], dx = x1 - x, dz = z1 - z, len = hypot(dx, dz)
    if (len < .2) continue
    let margin = width * .5 + 9
    let u0 = Math.floor((Math.min(x, x1) - margin + 1280) / 4), u1 = Math.ceil((Math.max(x, x1) + margin + 1280) / 4)
    let v0 = Math.floor((Math.min(z, z1) - margin + 576) / 4), v1 = Math.ceil((Math.max(z, z1) + margin + 576) / 4)
    for (let j = v0; j <= v1; j++)for (let i = u0; i <= u1; i++) {
      let k = j * W + i
      if (!Number.isNaN(pad[k])) continue
      let X = i * 4 - 1280, Z = j * 4 - 576, t = clamp(((X - x) * dx + (Z - z) * dz) / (len * len), 0, 1)
      let U = x + dx * t, V = z + dz * t, offset = hypot(U - X, V - Z), p = ease((margin - offset) / 8)
      if (p <= 0) continue
      let y = terrainAt(U, V), d = clamp(y - contours[k], -.44, .44)
      sums[k] += d * p; weights[k] += p
    }
  }
  for (let i = 0; i < L; i++)if (weights[i]) contours[i] += .879 * sums[i] / Math.max(1, weights[i])



  let scratch = contours.slice()
  for (let n = 0; n < 7; n++) {
    for (let j = 1; j < H - 1; j++)for (let i = 1; i < W - 1; i++) {
      const k = j * W + i
      scratch[k] = .4 * contours[k] + .15 * (contours[k - 1] + contours[k + 1] + contours[k - W] + contours[k + W])
    }
    contours.set(scratch)
  }
}
levelPlatforms()
// Keep the existing horizontal route. Filter vertical noise by travelled
// distance rather than node count, since hairpins have many more nodes.
// All heights here are relative to the game's gate, not surveyed altitudes.
const hillside = (() => {
  let parts = [], length = 0
  for (const [u, v, w, type, name] of geo.edges) {
    if (name !== 'Hillside Road') continue
    const [x, z] = geo.nodes[u], [b, c] = geo.nodes[v], L = hypot(b - x, c - z)
    if (L < .001) continue
    parts.push({ x, z, dx: (b - x) / L, dz: (c - z) / L, L, start: length })
    length += L
  }
  function point(s) {
    let r = parts.find(r => r.start + r.L >= s) ?? parts.at(-1)
    let t = clamp(s - r.start, 0, r.L)
    return [r.x + r.dx * t, r.z + r.dz * t]
  }
  const n = Math.ceil(length / 2), ds = length / n
  const raw = Array.from({ length: n + 1 }, (_, i) => bareHeight(...point(i * ds)))
  const fair = raw.map((h, i) => {
    let sum = 0, weight = 0
    for (let k = -32; k <= 32; k++) {
      const f = Math.exp(-.5 * (k * ds / 21) ** 2)
      sum += f * raw[clamp(i + k, 0, n)]; weight += f
    }
    const [x, z] = point(i * ds)
    return mix(h, sum / weight, .91 * ease((-z - 120) / 115) * ease((x + 495) / 150) * ease((505 - x) / 170))
  })
  const closest = new Float32Array(contours.length).fill(Infinity)
  const desired = contours.slice()
  for (const p of parts) {
    if (p.z > -86 || p.x > 530) continue
    const x2 = p.x + p.L * p.dx, z2 = p.z + p.L * p.dz
    const l = Math.floor((Math.min(p.x, x2) + 1280 - 25) / 4), r = Math.ceil((Math.max(p.x, x2) + 1280 + 25) / 4)
    const top = Math.floor((Math.min(p.z, z2) + 576 - 25) / 4), bt = Math.ceil((Math.max(p.z, z2) + 576 + 25) / 4)
    for (let j = top; j <= bt; j++)for (let i = l; i <= r; i++) {
      let k = j * mapStride + i, dx = i * 4 - 1280 - p.x, dz = j * 4 - 576 - p.z
      let s = clamp(dx * p.dx + dz * p.dz, 0, p.L), d = hypot(dx - p.dx * s, dz - p.dz * s)
      if (d > 23 || d >= closest[k]) continue
      closest[k] = d
      const f = (p.start + s) / ds, a = Math.floor(f), h = mix(fair[a], fair[a + 1] ?? fair[a], f - a)
      const x = i * 4 - 1280, z = j * 4 - 576
      const w = ease((23 - d) / 18) * ease((-z - 126) / 89) * ease((x + 493) / 95) * ease((492 - x) / 134)
      desired[k] = mix(contours[k], h, w * .95)
    }
  }
  // Blend where nearby arms of a switchback share a shoulder.
  for (let pass = 0; pass < 3; pass++) {
    const prior = desired.slice()
    for (let k = mapStride; k < prior.length - mapStride; k++)if (closest[k] < 22 && desired[k] !== contours[k])
      desired[k] = mix(prior[k], (prior[k - 1] + prior[k + 1] + prior[k - mapStride] + prior[k + mapStride]) / 4, .46)
  }
  contours.set(desired)
  function nearest(x, z) {
    let best = Infinity, s = 0
    for (const p of parts) {
      let dx = x - p.x, dz = z - p.z, t = clamp(dx * p.dx + dz * p.dz, 0, p.L), d = (dx - t * p.dx) ** 2 + (dz - t * p.dz) ** 2
      if (d < best) { best = d; s = p.start + t }
    }
    return { s, d: Math.sqrt(best) }
  }
  return { point, nearest, parts, length }
})()
// Shared contours for the wheels, road mesh, foundations and shadow bake.
const quadOrigin = [189.553, 4.309], h9Centre = [-209.16263, -112.54364]
const libraryGrade = 15.55, stairRise = 2.56, lowerGrade = libraryGrade - stairRise
const lawnAngle = Math.atan2(.30934, .95095), hostelAngle = PI / 10
// Local frames shared by the paving, structural meshes, navigation and maps.
const localPlan = (x, z, theta) => { const f = geoFrame(x, z, theta); return (u, v) => flat(f, u, v) }
const acad = localPlan(...quadOrigin, lawnAngle), arena = localPlan(-346, -11, .30), outside = localPlan(...D(1803, 447), -.247)
const hallPlan = localPlan(-590.1, 48, -.32)
const surveyInk = [], districtLabels = [], extraNames = {}, corridorSpans = []
// In the LHC quad three mitred edges wrap around one open lawn.
const run = 8.2, footStepX = -52.2, bend = -28.6, rearStepLine = -36.6, stepCornerX = -65.4, axisStair = -22
const tangent = (bend - rearStepLine) / (footStepX - stepCornerX), cosB = 1 / hypot(1, tangent), sinB = cosB * tangent
function breakLine(t) {
  return [[-65.7, rearStepLine - t], [stepCornerX + t * (1 - cosB) / sinB, rearStepLine - t], [footStepX + t, bend + t * (sinB - 1) / cosB], [footStepX + t, -8.3]]
}
function clearPatch271(x,z){
  const dx=x-quadOrigin[0],dz=z-quadOrigin[1],u=dx*C(lawnAngle)+dz*S(lawnAngle),d=dx*S(lawnAngle)-dz*C(lawnAngle)
  return (u>=-39.2&&u<=-9.85&&d>=8.8&&d<35.5)||
    (u>=-103&&u<=-83.4&&d>7&&d<28.4)||
    (u>=-83.4&&u< -64&&d>34.6&&d<=45)||
    (u>=-65&&u<=-39&&d>61&&d<69)||(u>42.8&&u<49&&d>26&&d<48)
}
// The door faces negative v. d is distance outward from the library.
const lawnTiers271=[{d:35.28,gap:-67.63},{d:37.94,gap:-73.39},{d:40.6,gap:-67.63}]
function quadFloor271(u,d){
  if(u>=-75.3&&u<=-65.69&&d>=35.28&&d<=43.48){
    const i=Math.min(2,Math.floor((d-35.28+.00001)/2.66)),q=lawnTiers271[i]
    return lowerGrade+.087+.45*i+.45*(Math.abs(u-q.gap)<1.17?clamp((d-q.d+.16)/1.12,0,1):1)
  }
  if(u>=-38.84&&u<=-13.08&&d>=30.23&&d<=36.16){
    return libraryGrade+.126+.42*clamp((-u-13.08)/2.32,0,1)
  }
  if(u>=-39.43&&u<=-12.32&&d>=8&&d<=29.01)return libraryGrade+.139
  return -Infinity
}
function quadWorks271(){
  const saved=levelBase,f=geoFrame(...quadOrigin,lawnAngle),p=(u,d)=>acad(u,-d)
  const solid=(l,r,near,far,y0,y1,c,m)=>{chunk(...p((l+r)/2,(near+far)/2));box(...f((l+r)/2,-(near+far)/2,(y0+y1)/2),r-l,y1-y0,far-near,c,m,lawnAngle)}
  levelBase=libraryGrade
  // Light stone edge course and a raised entrance platform with a side ramp.
  solid(-39.48,30.19,28.11,29.03,.121,.139,'#c9bcb1',5)
  solid(-38.84,-15.4,30.23,36.16,-.04,.546,'#c8bcae',5)
  for(let i=0;i<8;i++)solid(-15.4+.29*i,-15.4+.29*(i+1),30.23,36.16,.025,.546-.0525*i,'#d6c8b5',5)
  for(let u=-37;u< -17;u+=2.7)solid(u,u+.02,30.38,36.16,.546,.55,'#998e83',5)
  barrier(p(-38.8,30.32),p(-38.8,36.1),.55,'Platform edge',.08).vehicleOnly=true
  barrier(p(-13.11,30.28),p(-13.11,36.1),.55,'Platform ramp',.08).vehicleOnly=true
  // One sign on the uncluttered eastern return of the actual AB2 tower.
  chunk(...p(-41.54,72.14))
  solid(-44.17,-38.91,72.05,72.46,16.71,19.12,'#f1eade',52)
  solid(-44.17,-38.91,72.01,72.09,16.57,16.73,'#d69a3a',5)
  signPanel(f(-41.54,-71.998,17.915),5.04,2.36,lawnAngle,tileText('AB2','#f1eade','#21394c','',2.01))
  // A switchback of three flights. The openings alternate right, left, right.
  levelBase=lowerGrade
  for(let [i,{d,gap}] of lawnTiers271.entries()){
    const y=.087+.45*i,top=y+.45,end=i===2?43.48:d+2.66
    for(let [a,b] of [[-75.3,gap-1.17],[gap+1.17,-65.69]]){
      solid(a,b,d,end,-.34,top-.02,'#b7ab98',5)
      solid(a,b,d,d+.19,top-.026,top+.023,'#e4ddc9',5)
      solid(a,b,d+.19,end,top-.03,top,'#94bd6c',2)
      barrier(p(a,d),p(b,d),3,'Lawn retaining wall',.067).tier271=true
    }
    for(let j=0;j<3;j++)solid(gap-1.17,gap+1.17,d+j*.34,d+(j+1)*.34,-.35,y+.15*(j+1),'#e2d6c1',5)
    solid(gap-1.17,gap+1.17,d+1.02,end,-.35,top,'#94bd6c',2)
    barrier(p(gap-1.17,d),p(gap+1.17,d),2,'Lawn stair',.065).vehicleOnly=true
    trace([p(-75.3,d),p(-65.69,d)],'#f1e8d3',.26)
  }
  barrier(p(-75.3,35.32),p(-75.3,43.49),2,'Terrace cheek',.066)
  barrier(p(-75.3,43.49),p(-65.68,43.49),2,'Upper tier edge',.066)
  levelBase=saved
}
function terraceGrade(u, v) {
  const apron = clamp((u + 86) / 21, 0, 1)
  const x = Math.max(u - footStepX, rearStepLine - v, sinB * (u - footStepX) - cosB * (v - bend))
  const q = clamp((x - .82) / (run - .95), 0, 1)
  const base = mix(Math.min(apron, q), apron, ease((-v - 43.9) / 2.4))
  return mix(base, ease((u + 73) / 29), ease((v + 9) / 11))
}
for (const [n, u, v] of [[19, -87, -55.25], [27, -87, -46.7], [392, -87, -36.3], [717, -77.4, -28.2], [718, -77.4, -10.3]]) geo.nodes[n] = acad(u, v)
// The former boundary cut straight across both carriageways behind the gate.
geo.border.splice(24, 2, outside(35.8, -41), outside(35.8, -12.5), outside(35.8, 12.5), outside(35.8, 152))
function drawSurvey(m, light) {
  m.save(); m.lineJoin = 'round'; m.lineCap = 'round'
  for (const [q, fill, w, alt] of surveyInk) {
    m.beginPath()
    q.forEach(([x, z], i) => i ? m.lineTo(x, z) : m.moveTo(x, z))
    const col = light ? (alt || fill) : fill
    if (w > 0) { m.lineWidth = w; m.strokeStyle = col; m.stroke() }
    else { m.closePath(); m.fillStyle = col; m.fill() }
  }
  m.restore()
}
function trace(q, fill, w = 0, alt) { surveyInk.push([q, fill, w, alt]) }
function along(a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t)] }
function plinth(q, lo, hi, col, tex = 5, edge = col) {
  const pt = (p, h) => [p[0], h, p[1]]
  chunk(...q[0])
  for (let i = 0; i < 4; i++) {
    const a = q[i], b = q[(i + 1) % 4]
    quad(pt(a, lo), pt(b, lo), pt(b, hi), pt(a, hi), edge, tex, dist2(a, b) / 3, 1)
  }
  quad(...q.map(v => pt(v, hi)), col, tex, dist2(q[0], q[1]) / 3, dist2(q[1], q[2]) / 3, upVec)
}
function gradeSite(origin, angle, r, profile) {
  const c = C(angle), s = S(angle)
  for (let j = Math.floor((576 + origin[1] - r) / 4); j <= (576 + origin[1] + r) / 4; j++)
    for (let i = Math.floor((1280 + origin[0] - r) / 4); i <= (1280 + origin[0] + r) / 4; i++) {
      let dx = i * 4 - 1280 - origin[0], dz = j * 4 - 576 - origin[1], k = j * mapStride + i
      contours[k] = profile(dx * c + dz * s, dz * c - dx * s, contours[k])
    }
}
gradeSite(quadOrigin, lawnAngle, 248, (u, v, h) => {
  // A low ensemble court with a ramp to the north and a longer grade on the south approach.
  const apron = ease((u + 212) / 49) * ease((v + 99) / 33) * ease((81 - v) / 39)
  const blend = terraceGrade(u, v)
  const match = ease((-u - 31) / 10)
  const natural=mix(h,lowerGrade+blend*stairRise,apron*match)
  // Keep the underlying ground below the three lawn shelves.
  const bed=ease((u+80)/4)*ease((-u-61)/5)*ease((-v-31)/3.5)*ease((v+49)/5)
  return mix(natural,lowerGrade-.12+clamp((-v-36)/7,0,1)*1.09,bed)
})
gradeSite(h9Centre, hostelAngle, 135, (u, v, h) => {
  const x = h9Centre[0] + u * C(hostelAngle) - v * S(hostelAngle)
  const z = h9Centre[1] + u * S(hostelAngle) + v * C(hostelAngle)
  const away = z < -140 ? ease((hillside.nearest(x, z).d - 9) / 35) : 1
  return mix(h, 5.56, (1 - clamp((Math.abs(u) - 53) / 50, 0, 1)) * ease((111 - Math.abs(v)) / 36) * away)
})

// Mess 3 / Brain Space. Chainage follows the lower spur, measured from the mess junction.
// Limit the cut to this lane. The east bank carries the higher hostel loop and H3.
const lowerLane = (() => {
  const [x, z] = geo.nodes[620], q = geo.nodes[622], L = hypot(q[0] - x, q[1] - z)
  const dx = (q[0] - x) / L, dz = (q[1] - z) / L
  function at(s, n = 0) { return [x + s * dx + n * dz, z + s * dz - n * dx] }
  const grade = (v) => { let u = clamp(v, 0, 1); return u * u * (3 - 2 * u) * .32 + u * .68 }
  const low = .16, crest = terrainAt(...at(-12)), height = crest - low
  for (let j = 0; j < mapRows; j++)for (let i = 0; i < mapStride; i++) {
    let a = 4 * i - 1280 - x, b = 4 * j - 576 - z, s = a * dx + b * dz, n = a * dz - b * dx
    if (n < -111 || n > 14 || s < -23 || s > 141) continue
    const k = j * mapStride + i, orig = contours[k]
    const cut = ease((s + 23) / 12) * (1 - ease((s - 76) / 65)) * ease((n + 111) / 49) * (1 - ease((n - 5.8) / 6.6))
    // The two buildings on the inside of the bend have their own level foundations.
    const grades = crest - height * grade((s + 12.5) / 54)
    const terrace = 1 - ease((n + 12.25) / 10.5)
    const shelf = mix(crest - .89, low, ease((s - 7) / 11))
    const west = mix(crest, shelf, ease((s + 17) / 7))
    contours[k] = mix(orig, mix(grades, west, terrace), cut)
  }
  return { at, dx, dz, begin: -3, end: 96, bank: 6.8 }
})()

// Hostel 8 / Satyavatika pond sits in a sunken basin ~2.15 m below the surrounding garden lawn.
const pondWaterY = 2.65, pondBedY = 2.05, pondRimBank = 5.8
  ; (() => {
    const w = geo.water, n = w.length
    for (let j = 0; j < mapRows; j++) {
      const z = 4 * j - 576
      if (z < -172 || z > 18) continue
      for (let i = 0; i < mapStride; i++) {
        const x = 4 * i - 1280
        if (x < -788 || x > -716) continue
        let minD2 = 1e9
        for (let e = 0; e < n; e++) {
          const p = w[e], q = w[(e + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1]
          const t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1)
          const d2 = (x - p[0] - dx * t) ** 2 + (z - p[1] - dz * t) ** 2
          if (d2 < minD2) minD2 = d2
        }
        const d = Math.sqrt(minD2), k = j * mapStride + i, orig = contours[k]
        // Keep West pond road (north edge around z = -157..-161) intact while carving a deep clean basin beneath the embankment
        const localRim = z < -149 ? 2.4 : pondRimBank
        let h = orig
        if (insidePoly(x, z, w)) {
          h = mix(pondWaterY - .28, pondBedY, ease(d / 3.4))
        } else if (d < localRim) {
          h = mix(pondWaterY - .28, orig, Math.pow(clamp(d / localRim, 0, 1), 1.9))
        }
        // Carve open-air notch for the Satyavatika timber viewing deck & descending steps (x=-752..-738.5, z=-77..-69)
        if (x > -755 && x < -736 && z > -79 && z < -67) {
          const zFade = clamp(1 - Math.max(0, Math.abs(z + 73) - 2.6) / 3.2, 0, 1)
          const stepCut = mix(pondBedY, orig, Math.pow(clamp((x + 748.0) / 9.2, 0, 1), 1.55))
          if (zFade > 0 && stepCut < h) h = mix(h, stepCut, ease(zFade))
        }
        contours[k] = h
      }
    }
  })()

const cp = (p, y) => [p[0], y, p[1]]
function sign(x, y, z, w, h, t, bg, fg, small = '', side = 1) {
  let q = w * side / 2; quad([x - q, y - h / 2, z], [x + q, y - h / 2, z], [x + q, y + h / 2, z], [x - q, y + h / 2, z], white, signTile(t, bg, fg, small))
}
function plane(x, y, z, w, d, k, m = 0, u = 1, v = 1) { quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], k, m, u, v) }
function roadDist(x, z, a) { let t = clamp(((x - a.x) * a.dx + (z - a.z) * a.dz) / a.l2, 0, 1); return hypot(x - a.x - a.dx * t, z - a.z - a.dz * t) }
function surface(x, z) {
  let s = 2
  for (let a of nearby(x, z)) {
    if (a.dx !== undefined) { let h = roadDist(x, z, a); if (h <= a.w) { if (!a.type) return 0; s = 1 } else if (h < a.w + a.edge) s = 1 }
    else if (a.field && insidePoly(x, z, a.field)) { if (a.courtDrive) return 0; s = 1 }
  }
  return s
}
function strip(a, b, w, y, k, m, scale, offset = 0) {
  let dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz); if (l < .01) return
  if (l > 4.15 && landBaking && levelBase === null) {
    let mid = [a[0] + dx / 2, a[1] + dz / 2]; strip(a, mid, w, y, k, m, scale, offset); strip(mid, b, w, y, k, m, scale, offset); return
  }
  const hx = dz / l, hz = -dx / l, pt = (q, i) => { let x = q[0] + hx * (offset + i), z = q[1] + hz * (offset + i); return [x, y + groundY(x, z), z] }
  quad(pt(a, -w / 2), pt(b, -w / 2), pt(b, w / 2), pt(a, w / 2), k, m, l / scale, w / scale, [0, 1, 0])
}
function oval(x, z, rx, rz, w, col, y = .06, sides = 72) {
  for (let i = 0; i < sides; i++) {
    let v = (a, t) => [x + C(a * TAU / sides) * (rx + t), y, z + S(a * TAU / sides) * (rz + t)]
    quad(v(i, 0), v(i + 1, 0), v(i + 1, w), v(i, w), col, 0, 1, 1, [0, 1, 0])
  }
}
function makeGround() {
  // Every diagonal is shared with terrainAt, including the grade used by the wheels.
  for (let x = -1152; x < 1152; x += 32)for (let z = -512; z < 512; z += 32) {
    const h = terrainAt(x, z)
    let l = 4
    if (terrainAt(x + 32, z) === h && terrainAt(x, z + 32) === h && terrainAt(x + 32, z + 32) === h && terrainAt(x + 16, z + 16) === h && terrainAt(x + 8, z + 24) === h && terrainAt(x + 24, z + 8) === h) l = 32
    chunk(x + 16, z + 16)
    for (let i = x; i < x + 32; i += l)for (let j = z; j < z + 32; j += l) {
      let a = terrainAt(i, j), dx = (a - terrainAt(i + l, j)) / l, dz = (a - terrainAt(i, j + l)) / l
      quad([i, 0, j + l], [i + l, 0, j + l], [i + l, 0, j], [i, 0, j], '#f1efdb', 2, l / 4, l / 4, uni([dx, 1, dz]))
    }
  }
  return mesh(() => {
    for (let x = -1536; x < 1536; x += 32)for (let z = -864; z < 864; z += 32) {
      let within = x >= -1152 && x < 1152 && z >= -512 && z < 512
      const reach = (x, z) => {
        let out = Math.max(Math.abs(x) - 1152, Math.abs(z) - 512)
        let fold = (4.1 * S(x * .027 + z * .014) + 5.9 * C(z * .027 - x * .018) + 2.6 * S(x * .081 - z * .013) - 4) * ease(out / 138)
        let field = 7 * Math.exp(-((out - 183) ** 2) / 5900) * (1 + S(x * .024 + z * .027))
        return [x, fold + field - (within ? 4 : .16), z]
      }
      let A = reach(x, z + 32), B = reach(x + 32, z + 32), Q = reach(x + 32, z), R = reach(x, z)
      let k = within ? '#d1d1c1' : ['#bebc96', '#abaa82', '#bdb580', '#a6b280', '#9cab7f'][Math.floor((1 + C(Math.floor(x / 64) * 57 + Math.floor(z / 96) * 18)) * 2.49)]
      quad(A, B, Q, R, k, 2, 8, 8, uni(cross(sub(B, A), sub(R, A))))
    }
    // Keep the same seeded campus planting when the distant landscape changes.
    for (let j = 0; j < 512; j++)rnd()
  })
}



const ground = makeGround()
// Close the high side of the wall with a grass terrace and sample that same
// surface for the wheels. The lower pavement keeps its original height right up to the face.
{
  const { at, dx, dz, bank, begin, end } = lowerLane, [ox, oz] = at(0, 0)
  const Blend = s => ease((s - begin) / 10) * ease((end - s) / 21)
  const bed = (s, n, base) => mix(base, Math.max(base, bareHeight(...at(s, 14.8)) - .03 * (14.8 - n)), Blend(s) * (1 - ease((n - 12.55) / 2.25)))
  upperBank = (x, z, base) => {
    const a = x - ox, b = z - oz, s = a * dx + b * dz, n = a * dz - b * dx
    if (n < bank - .002 || n > 14.8 || s < begin || s > end) return base
    return bed(s, n, base)
  }
  const bankVertex = (s, n) => {
    let p = at(s, n)
    return cp(p, bed(s, n, bareHeight(...p)) + .012)
  }
  let prior = levelBase; levelBase = 0
  for (let s = begin; s < end; s += 1.5) {
    chunk(...at(s, bank))
    for (let i = 0; i < 6; i++) {
      let n = bank + 8 * i / 6, r = bank + 8 * (i + 1) / 6
      quad(bankVertex(s, n), bankVertex(s, r), bankVertex(s + 1.5, r), bankVertex(s + 1.5, n), '#e7e6c6', 2, .327, .371, [0, 1, 0])
    }
  }
  levelBase = prior
}
for (let [i, [x, z]] of geo.nodes.entries()) routeNodes.push({ x, z, i, edges: [] })
for (let [u, v, width, type, name, src] of geo.edges) {
  let a = routeNodes[u], b = routeNodes[v], x = a.x, z = a.z, dx = b.x - x, dz = b.z - z, l2 = dx * dx + dz * dz, L = Math.sqrt(l2), w = width / 2, edge = type ? 0 : src === 161 && width >= 6.3 ? 3.48 : src === 161 && width >= 5.1 ? 2.38 : name === 'Hostel loop' ? 2.72 : width >= 4.85 ? 1.69 : .28
  if (l2 < .001) continue
  let road = { x, z, dx, dz, l2, L, w, edge, type, name, src, u, v }
  reg(road, x + dx / 2, z + dz / 2, Math.abs(dx) / 2 + w + 4, Math.abs(dz) / 2 + w + 4); roads.push(road)
  let weight = L * [1, 1.15, 2][type]
  a.edges.push([b, weight, road]); b.edges.push([a, weight, road])
}
const mainFloors = [], porches = [], sidewalkers = [], stands = [], scenery = [], extras = [], shadePatches = [], benches = [], upVec = [0, 1, 0]
let bestSeat = null, romanceMix = 0, lastRomanceTs = 0
function floorArea(p, r, h = .4) { shadePatches.push([p[0], p[1], r, h]) }
function spotOK(x, z, r = .35) {
  return !(nearby(x, z).some(o => o.L && roadDist(x, z, o) < o.w + .45 + r) || blocked(x, z, r))
}
function pinObject(p, r, h = .8, type = 'Post') {
  if (spotOK(...p, r)) obstacle(...p, 2 * r, 2 * r, h, type, r)
}
function signFamily(msg) {
  return /[ऀ-ॿ]/.test(msg) ? '"Nirmala UI","Noto Sans Devanagari",sans-serif' : 'Arial,"Liberation Sans",sans-serif'
}
function tileText(text, bg, tint = '#fffdf5', sub = '', bx = 1) {
  let key = [text, bg, tint, sub, bx].join('!'); if (words.has(key)) return words.get(key)
  if (nextTile === 176) nextTile = 196; if (nextTile >= 254) throw Error('Atlas full')
  ctx.clearRect(0, 0, 256, 256); if (bg) paint(bg)
  ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'center'
  function lettering(msg, yy, maxH, wt) {
    ctx.save(); ctx.font = msg === 'Ideation Hut' ? 'italic 900 40px "Georgia",serif' : msg === 'café coffee day' ? '40px Impact,"Arial Black",sans-serif' : wt + ' 40px ' + signFamily(msg)
    let w0 = ctx.measureText(msg).width, scale = Math.min(244 / w0, maxH / 40 / bx)
    ctx.translate(128, yy); ctx.scale(scale, bx * scale); ctx.fillStyle = tint; ctx.fillText(msg, 0, 0); ctx.restore()
  }
  lettering(text, sub ? 83 : 133, sub ? 105 : 185, 800)
  if (sub) lettering(sub, 187, 85, 700)
  ctx.restore(); upload(nextTile); words.set(key, nextTile); return nextTile++
}
function signPanel(center, width, height, a, tex) {
  let [x, y, z] = center, dx = C(a) * width * .5, dz = S(a) * width * .5, h = height / 2
  quad([x - dx, y - h, z - dz], [x + dx, y - h, z + dz], [x + dx, y + h, z + dz], [x - dx, y + h, z - dz], white, tex, 1, 1, [-S(a), 0, C(a)])
}
