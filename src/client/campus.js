for (let [num, height, poly, edges, tris] of geo.buildings) {
  let xs = poly.map(p => p[0]), zs = poly.map(p => p[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2
  let name = buildingLabels[num], h = heights[num] || ({ 1: 7.8, 101: 7, 102: 7.6, 103: 7.6, 105: 4.8, 119: 4.4, 124: 3.5, 125: 5.7, 131: 7.3, 132: 10.2, 142: 3.8, 146: 6.7, 147: 5.6, 148: 5.6 })[num] || height, base = groundY(x, z)
  levelBase = terrainAt(x, z)
  const foot = Math.min(-.14, ...poly.map(p => terrainAt(...p) - levelBase - .18))
  if (num === 119 || num === 133 || num === 122) { levelBase = null; continue }
  let obj = { x, z, poly, edges, h, name, num, tris }
  if (num === 118) { obj.entryPoly = poly.slice(); obj.entryPoly.splice(13, 3, ...[[174.1042, 21.6717], [174.3486, 20.9204], [190.9997, 26.337]]) }
  footprints.push(obj); bldgById.set(num, obj)
  if (num !== 105) reg(obj, x, z, (Math.max(...xs) - Math.min(...xs)) * .5 + 2, (Math.max(...zs) - Math.min(...zs)) * .5 + 2)
  if (name && num !== 142) place(x, z, name, name, academic.has(num) || hostelIds.has(num) ? 3 : 1)
  chunk(x, z)
  if (num === 105) { ideation(obj); levelBase = null; continue }
  if ([130, 132, 211, 212, 213, 237, 238, 239].includes(num)) {
    for (let j = 0; j < edges.length; j += 2) {
      const bEdge = barrier(poly[edges[j]], poly[edges[j + 1]], h, name || 'Hostel 9', .095)
      if (bEdge && num === 132) bEdge.vehicleOnly = true
    }
    if (num === 132) crescent(obj)
    else hostelBlock(obj)
    levelBase = null
    continue
  }
  let hasBalcony = hostelIds.has(num) || [143, 144, 145, 100, 139].includes(num), small = num < 99 && num !== 1, major = academic.has(num) || hasBalcony
  let tint = hasBalcony ? '#f4ebdb' : academic.has(num) ? '#fffef6' : small ? '#d8cebf' : '#efe8d9', band = hasBalcony ? '#eed6b0' : '#f7f6eb', brick = academic.has(num) ? '#ac785c' : '#a58772'
  let floors = levels[num] || (num === 139 ? 3 : Math.max(1, Math.round(h / (academic.has(num) ? 3.88 : 3.43)))), floorH = h / floors, best = null
  if (num === 131) {
    // Indoor Badminton Court–style 1-floor pitched corrugated white gable roof oriented cleanly due South
    const f5 = geoFrame(x, z, 0), hw = 9.75, hl = 20.85, ovX = 10.45, ovZ = 21.35, rise = 2.4
    const eaveY = base + h
    for (const s of [-1, 1]) {
      const roof = (u, vz, off) => f5(s * u, vz, eaveY + rise - (rise / ovX) * u + off)
      quad(roof(0, -ovZ, 0), roof(ovX, -ovZ, 0), roof(ovX, ovZ, 0), roof(0, ovZ, 0), '#fffdf2', 5, 3, 8, [s * .22, .975, 0])
      quad(roof(0, ovZ, -.04), roof(ovX, ovZ, -.04), roof(ovX, -ovZ, -.04), roof(0, -ovZ, -.04), '#dfd9ca', 5, 3, 8, [0, -1, 0])
      tri(f5(0, hl * s, eaveY + rise), f5(-hw, hl * s, eaveY), f5(hw, hl * s, eaveY), '#eeeada', 52)
      for (let j = -14; j <= 14; j++) tube(roof(0, j * 1.48, .02), roof(ovX, j * 1.48, .02), .045, '#ddd9ce', 8, 4)
      box(...f5(s * ovX, 0, eaveY - .04), .18, .34, ovZ * 2, '#cfc7b4', 8, 0)
    }
    box(...f5(0, 0, eaveY + rise + .02), .36, .18, ovZ * 2 + .06, '#e0dfd9', 8, 0)
  } else {
    for (let k = 0; k < tris.length; k += 3) {
      let v = tris.slice(k, k + 3).map(i => cp(poly[i], base + h))
      tri(...v, num === 132 || num === 124 ? '#849794' : [140, 150, 141].includes(num) ? '#e0cca6' : hasBalcony ? '#d8cdb9' : rooftop, 5, [0, 1, 0])
    }
  }
  if (major && ![118, 120, 121].includes(num) || num === 104 || num === 137 || num === 135) {
    let placed = [], bestAxis = 0, max = 0
    for (let i = 0; i < edges.length; i += 2) {
      let a = poly[edges[i]], b = poly[edges[i + 1]], n = hypot(b[0] - a[0], b[1] - a[1])
      if (n > max) { bestAxis = Math.atan2(b[1] - a[1], b[0] - a[0]); max = n }
    }
    let limit = Math.min(10, Math.ceil((Math.max(...xs) - Math.min(...xs)) * (Math.max(...zs) - Math.min(...zs)) / 620))
    for (let i = 0; i < 290 && placed.length < limit; i++) {
      let u = mix(Math.min(...xs), Math.max(...xs), (i * .618034 + .5) % 1), v = mix(Math.min(...zs), Math.max(...zs), (i * .414214 + .5) % 1)
      if (placed.some(p => hypot(p[0] - u, p[1] - v) < 11.5)) continue
      let at = (x, z) => [u + x * C(bestAxis) - z * S(bestAxis), v + x * S(bestAxis) + z * C(bestAxis)]
      if (![[0, 0], [-3, -2], [3, 2], [3, -2], [-3, 2], [-3, 0], [3, 0]].every(p => insideObject(...at(...p), obj))) continue
      let t = placed.length % 4, y = h + base
      if (academic.has(num) && num !== 121 && t !== 0) {
        placed.push([u, v]); solarBank(u, y, v, bestAxis, 5.5, 3.59)
        continue
      }
      placed.push([u, v])
      if (t === 0) {
        box(u, y + 1.34, v, 5.2, 2.68, 3.9, '#e5dac5', 5, bestAxis)
        box(u, y + 2.74, v, 5.6, .18, 4.22, '#c3b7a5', 5, bestAxis)
        box(...cp(at(0, 2), y + 1.04), 1.14, 2.09, .08, navy, 0, bestAxis)
      } else if (t === 1 || hasBalcony) {
        box(u, y + .21, v, 5.1, .42, 2.4, '#aba797', 5, bestAxis)
        for (let q of [-1.19, 1.19]) { let p = at(q, 0); tube(cp(p, y + .4), cp(p, y + 1.91), .96, '#626860', 0, 10); tube(cp(p, y + 1.91), cp(p, y + 2.07), .93, '#434b4e', 0, 10, .65) }
      } else {
        box(u, y + .26, v, 5.75, .49, 3.52, '#a7aaa5', 5, bestAxis)
        for (let a = -2; a <= 2; a++)box(...cp(at(a * 1.1, 0), y + .54), 1.03, .13, 3.35, '#425364', 0, bestAxis)
      }
    }
  }
  for (let j = 0; j < edges.length; j += 2) {
    let a = poly[edges[j]], b = poly[edges[j + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz)
    if (l < .015) continue
    let cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, nx = dz / l, nz = -dx / l, orient = Math.atan2(dz, dx)
    let at = (u, v, y) => [cx + u * dx / l + v * nx, base + y, cz + u * dz / l + v * nz]
    const bandBox = (u, v, y, w, t, d, c, m = 5) => box(...at(u, v, y), w, t, d, c, m, orient)
    if (num === 118 && j >= 16 && j <= 22) {
      const p = obj.entryPoly[edges[j]], q = obj.entryPoly[edges[j + 1]]
      const P = y => cp(p, y), Q = y => cp(q, y)
      quad(P(-.18), Q(-.18), Q(floorH + .08), P(floorH + .08), '#f7efdf', 52, Math.max(1, dist2(p, q) / 5.4), 1)
      barrier(p, q, floorH + .08, name, .095)
    } else barrier(a, b, h + base, name || 'Building', .095)
    let face = { num, l, name, cx, cz, orient, at, bandBox, h, base, nx, nz, floors, floorH, major, hasBalcony, small, idx: j / 2 }
    if (foot < -.15) quad(at(l / 2, 0, foot), at(-l / 2, 0, foot), at(-l / 2, 0, .19), at(l / 2, 0, .19), '#b3a697', 5, Math.ceil(l / 3), 1, [nx, 0, nz])
    if (num === 137) shoppingWall(face); else if (num === 139 && j === 12) guestWall(face); else skinWall(face)
    if (name && l > 4.1) {
      let rd = roads.reduce((d, r) => Math.min(d, roadDist(cx + nx * 5, cz + nz * 5, r)), 1e3)
      let score = portalIndex[num] === j / 2 ? 1e4 : Math.min(25, l) - rd * .62 + (l > 11 ? 9 : 0)
      if (!best || best.score < score) best = { ...face, score }
    }
  }
  if (best && num !== 142) portal(best)
  levelBase = null
}
landmarkDetails()
// Fields are mapped separately from roof panels.
function localRect(x, z, w, h, ang = 0) {
  let c = C(ang * rad), s = S(ang * rad)
  return (u, v) => D(x + c * u - s * v, z + s * u + c * v)
}
function tile(q, col, m = 0, y = .032, uv = [1, 1]) {
  const [a, b, c, d] = q, n = Math.ceil(dist2(a, b) / 2.55), h = Math.ceil(dist2(a, d) / 2.55)
  if (n <= 1 && h <= 1) { chunk(...a); quad(cp(d, y), cp(c, y), cp(b, y), cp(a, y), col, m, ...uv, upVec); return }
  const f = (u, v) => [mix(mix(a[0], b[0], u), mix(d[0], c[0], u), v), mix(mix(a[1], b[1], u), mix(d[1], c[1], u), v)]
  const k = rgb(col)
  for (let i = 0; i < n; i++)for (let j = 0; j < h; j++) {
    let s = i / n, t = (i + 1) / n, l = j / h, r = (j + 1) / h
    chunk(...f(s, l))
    for (let [u, v] of [[s, r], [t, r], [t, l], [s, r], [t, l], [s, l]]) push(cp(f(u, v), y), upVec, k, u * uv[0], v * uv[1], m)
  }
}


function field(x, z, w, h, a, type, name, rank = 1) {
  const loc = localRect(x, z, w, h, a), corners = (w, h) => [loc(-w / 2, -h / 2), loc(w / 2, -h / 2), loc(w / 2, h / 2), loc(-w / 2, h / 2)]
  let outline = corners(w, h), col = { court: '#577f85', pitch: '#c0996c', grass: '#6c9956', sand: '#c29b6b', basket: '#9b6344' }[type]
  fields.push({ poly: outline, col, type }); pos(x, z, name, rank)
  if (type === 'grass' || type === 'pitch') {
    tile(outline, type === 'grass' ? '#93b465' : '#e2b081', type === 'grass' ? 2 : 5, .025, [w / 4.6, h / 4.6])
  } else {
    tile(outline, col, 0, .053); let [px, pz] = D(x, z)
    reg({ field: outline }, px, pz, w + h, w + h)
  }
  // Painted practice courts. Leave the middle open for free play.
  const paint = (u0,v0,u1,v1) => strip(loc(u0,v0),loc(u1,v1),.092,.107,white,0,1)
  if (name === 'Tennis Courts' || name === 'Volleyball Court') {
    const tennis = name === 'Tennis Courts'
    const x = tennis ? 4.5 : 3.69, z = tennis ? 9.75 : 7.38
    tile(corners(x*2,z*2),tennis ? '#467a98' : '#ce865b',0,.074)
    for (const s of [-1,1]) {
      paint(-x,s*z,x,s*z)
      paint(s*x,-z,s*x,z)
      if (tennis) {
        paint(s*3.376,-z,s*3.376,z)
        paint(-3.376,s*5.25,3.376,s*5.25)
        paint(0,s*z,0,s*(z-.16))
      } else paint(-x,s*2.46,x,s*2.46)
    }
    if (tennis) paint(0,-5.25,0,5.25)
    paint(-x,0,x,0)
    return loc
  }
  if (type === 'basket') {
    const half = 6.15, end = 11.48
    const arc = (v,r,lo,hi) => {
      const point = i => loc(r*C(i),v+r*S(i))
      for (let i=0;i<36;i++) strip(point(mix(lo,hi,i/36)),point(mix(lo,hi,(i+1)/36)),.092,.107,white,0,1)
    }
    tile(corners(half*2,end*2),'#b66b49',0,.072)
    paint(-half,0,half,0)
    arc(0,1.47,0,TAU)
    for (const k of [-1,1]) {
      const y = k*end, key = k*6.64
      tile([loc(-2,y),loc(2,y),loc(2,key),loc(-2,key)],'#427779',0,.088)
      paint(-half,y,half,y)
      paint(k*half,-end,k*half,end)
      paint(-2,key,2,key)
      for (const j of [-1,1]) {
        paint(j*2,y,j*2,key)
        paint(j*5.53,y,j*5.53,k*10.2)
      }
      arc(key,1.47,0,TAU)
      arc(k*10.2,5.53,0,-k*PI)
      const F = (u,v,h) => cp(loc(u,k*v),h)
      let [bx,bz] = loc(0,k*h*.475)
      const rot = Math.atan2(loc(1,0)[1]-loc(0,0)[1],loc(1,0)[0]-loc(0,0)[0])
      chunk(bx,bz)
      box(bx,1.72,bz,.164,3.44,.164,navy,8,rot)
      obstacle(bx,bz,.19,.19,3.62,'Hoop',.112)
      tube(F(0,h*.475,3.39),F(0,10.49,3.39),.08,navy,8,6)
      tube(F(0,h*.475,2.63),F(0,10.49,3.39),.06,navy,8,6)
      box(...F(0,10.49,3.45),1.8,1.11,.103,white,0,rot)
      for (const s of [-1,1]) {
        box(...F(s*.233,10.44,3.27),.046,.46,.033,navy,0,rot)
        box(...F(0,10.44,3.27+s*.17),.604,.045,.033,navy,0,rot)
      }
      const rim = (i,f=0) => F((.187-.07*f)*S(i*TAU/16),10.205+(.187-.07*f)*C(i*TAU/16),3.05-f*.377)
      for (let j=0;j<16;j++) {
        tube(rim(j),rim(j+1),.023,'#f85521',8,6)
        for(const d of [-1,1]) tube(rim(j),rim(j+2*d,1),.0075,white,0,4)
      }
    }
    return loc
  }
  let line = (a, b) => strip(a, b, .12, .076, white, 0, 1)
  let rect = corners(w * .9, h * .92)
  for (let i = 0; i < 4; i++)line(rect[i], rect[(i + 1) % 4])
  line(loc(-w * .45, 0), loc(w * .45, 0))
  if (type === 'court') for (let k of [-1, 1]) line(loc(-w * .45, h * k * .22), loc(w * .45, h * k * .22))
  return loc
}
function ovalField(x, z, rx, rz, angle, name, track = false) {
  let loc = localRect(x, z, 0, 0, angle), outline = [], ell = (a, r) => loc((rx + r) * C(a), (rz + r) * S(a))
  for (let i = 0; i < 96; i++) {
    let a = i * TAU / 96, b = (i + 1) * TAU / 96, p = ell(a, 0)
    outline.push(p); chunk(...p)
    function ring(l, u, h, col) { quad(cp(ell(a, l), h), cp(ell(b, l), h), cp(ell(b, u), h), cp(ell(a, u), h), col, 0, 1, 1, [0, 1, 0]) }
    ring(-.19, 0, .025, white)
    if (track) { ring(0, 5.2, .015, '#b0906d'); for (let j = 1; j <= 5; j++)ring(j - .09, j, .023, '#ecd6b0') }
  }
  fields.push({ poly: outline, col: track ? '#8c9969' : '#6b9053', type: 'field' }); pos(x, z, name, 3)
  return loc
}
const cg = ovalField(639, 321, 53, 73, 18.6, 'Cricket Ground')
for (let i = 0; i < 96; i++) {
  let p = cg(0, 0), a = cg(53 * C(TAU * i / 96), 73 * S(TAU * i / 96)), b = cg(53 * C(TAU * (i + 1) / 96), 73 * S(TAU * (i + 1) / 96))
  chunk(...a); for (let v of [p, a, b]) push(cp(v, .012), upVec, rgb('#88bf71'), v[0] / 5, v[1] / 5, 2)
}
tile([cg(-1.9, -10), cg(1.9, -10), cg(1.9, 10), cg(-1.9, 10)], '#dec78c', 5, .023)
for (let s of [-1, 1]) {
  strip(cg(-1.75, s * 8), cg(1.75, s * 8), .13, .025, white, 0, 1)
  for (let j of [-1, 0, 1]) { let p = cg(.112 * j, s * 8.4); box(p[0], .39, p[1], .059, .75, .059, '#fde4aa') }
}
const ath = ovalField(691.2, 198, 76.7, 40, 19, 'Athletic Ground', true)
for (let k of [-1, 1]) {
  let p = ath(k * 60, 0), a = ath(k * 60, -3), b = ath(k * 60, 3)
  for (let g of [a, b]) { box(g[0], 1.24, g[1], .12, 2.48, .12, white); obstacle(...g, .14, .14, 2.5, 'Goal post', .08) }
  tube(cp(a, 2.48), cp(b, 2.48), .064, white)
}
// One perimeter pass for each real enclosure. A gap in the wire is also
// a gap in the collision geometry. Door offsets are in world metres.
const sportsDoors = []
function encloseCourt(cs, entries, name, stage = false) {
  const iron = '#284342', kind = stage ? 'Open Stage cage' : 'Court cage'
  for (let i = 0; i < 4; ++i) {
    const A = cs[i], B = cs[(i + 1) % 4], length = dist2(A,B)
    const th = Math.atan2(B[1]-A[1],B[0]-A[0]), f = geoFrame(...A,th)
    const point = x => flat(f,x,0)
    function post(x) {
      chunk(...point(x))
      box(...f(x,0,2.35), .114,4.76,.114,iron,8,th)
      box(...f(x,0,.238), .285,.48,.285,'#9d9889',5,th)
    }
    function span(start, end) {
      const count = Math.ceil((end-start)/3.85), w = (end-start)/count
      barrier(point(start),point(end),4.64,kind,stage ? .105 : .11)
      for (let j=0; j<count; ++j) {
        const x = start + w*j
        post(x)
        box(...f(x+w/2,0,.16),w,.29,.208,'#e5dfcd',5,th)
        for (const y of [.33,2.37,4.59]) box(...f(x+w/2,0,y),w,.079,.074,iron,8,th)
        quad(f(x,0,.28),f(x+w,0,.28),f(x+w,0,4.58),f(x,0,4.58),'#bad3c4',34,w*.54,2.31)
      }
    }
    if (!Object.hasOwn(entries,i)) { span(0,length); continue }
    const center = length/2+entries[i], half = stage ? 2 : 1.7
    span(0,center-half)
    post(center-half)
    span(center+half,length)
    chunk(...point(center))
    const w = 2*half
    box(...f(center,0,2.946),w,.11,.132,iron,8,th)
    box(...f(center,0,4.59),w,.08,.08,iron,8,th)
    quad(f(center-half,0,3),f(center+half,0,3),f(center+half,0,4.58),f(center-half,0,4.58),'#bad3c4',34,w*.54,.78)
    for (const off of [-half,half]) box(...f(center+off,0,1.24),.135,.25,.135,'#f0c66a',8,th)
    if (!stage) {
      // Paved threshold from the court to its approach. Both sides of a
      // centre lane share the paving rather than leaving a grass gap.
      const reach = name === 'TENNIS' ? 2.95 : name === 'BASKETBALL' ? 2.82 : 3.62
      strip(flat(f,center,-reach),flat(f,center,.46),3.01,.088,'#dca887',3,1.3)
      box(...f(center,0,3.32),3.22,.64,.15,iron,8,th)
      const badge = tileText(name,'#154b4a','#fffce9','',5.5)
      signPanel(f(center,-.083,3.32),3.14,.57,th+PI,badge)
      signPanel(f(center,.083,3.32),3.14,.57,th,badge)
    }
    sportsDoors.push({ name, center:point(center), yaw:th+PI, width:w })
  }
}
function courtCage(x,z,w,h,a,entries,name) {
  const p = localRect(x,z,w,h,a)
  encloseCourt(cornersAt(p,0,0,w,h),entries,name)
}
field(743, 307, 18, 29, 20, 'court', 'Tennis Courts')
courtCage(743, 307, 18.6, 29.6, 20, {1:0}, 'TENNIS')
field(731, 340, 17, 28, 20, 'court', 'Volleyball Court')
courtCage(731, 340, 17.6, 28.6, 20, {1:0,3:0}, 'VOLLEYBALL')
field(771, 310, 18, 26, 110, 'basket', 'Basketball Court')
// Line up with the opposite tennis door, clear of the hoop.
courtCage(771, 310, 18.6, 26.6, 110, {2:-8.24}, 'BASKETBALL')
field(763, 336, 18, 24, 109, 'sand', 'Kho Kho & Kabaddi')
// The indoor hall and the caged open stage use their own footprints.
field(863, 332, 15, 9, 20, 'court', 'Hawk Court')
field(952, 285, 81, 74, 19, 'grass', 'Football Ground', 2)
pos(...inv(...acad(-67, -22)), 'LHC Lawn', 3)
field(1120, 569, 120, 71, 3.4, 'grass', 'South Ground')
fields.push({ poly: geo.lawn, col: '#759451', type: 'lawn' })
pos(1320, 364, 'National Flag', 3); pos(1797, 449, 'Main Gate', 3); pos(...inv(520, 122), 'Visitors’ Hostel Lawn', 2)
pos(877, 488, 'Professor Colony', 2); pos(376, 285, 'West Pond', 2); place(-703, -65, 'Satyavatika', 'Satyavatika', 2)
pos(1086, 33, 'Hillside Road', 2); pos(1490, 204, 'Wooded ridge'); pos(1671, 476, 'IISER Bhopal Road')
pos(1522, 545, 'Staff Quarters Road'); pos(1042, 328, 'LHC entrance'); pos(1628, 480, 'Auditorium approach')
const flagCentre = D(1317.5, 364.2)
function flag() {
  let [x, z] = flagCentre; chunk(x, z)
  disk(x, .071, z, 13.9, '#b6aca2', 0, 96)
  disk(x, .081, z, 13.64, '#a16d62', 3, 96)
  disk(x, .094, z, 11.96, '#793634', 35, 96)
  disk(x, .113, z, 5.57, '#c39083', 0, 64)
  oval(x, z, 13.65, 13.65, .205, '#ddcfba', .155)
  oval(x, z, 5.56, 5.56, .175, '#dcc7b0', .154)
  for (let k = 0; k < 96; k++) {
    let a = k * TAU / 96, q = (k + 1) * TAU / 96, pt = (t, r, h) => [x + r * C(t), h, z + r * S(t)]
    quad(pt(a, 13.89, .012), pt(a, 13.89, .157), pt(q, 13.89, .157), pt(q, 13.89, .012), '#c4b9a8', 5)
    if ((k + 1) % 24 >= 3) for (let radius of [6.21, 11.51]) {
      let p = pt(a, radius, 0), r = pt(q, radius, 0)
      hedge([p[0], p[2]], [r[0], r[2]], .62, .53, k % 4 === 1)
      if (radius < 7) {
        for (let y of [7.2, 8.9, 10.6]) {
          let l = pt(a, y, 0), m = pt(q, y, 0)
          quad(pt(a, y - .9, .49), pt(q, y - .9, .49), pt(q, y + .9, .49), pt(a, y + .9, .49), y === 8.9 ? '#b55348' : '#9e3541', 35, .67, .74, upVec)
        }
      }
    }
    if (k % 24 === 0) {
      let f = geoFrame(x, z, a); rectAt(f, 8.8, 0, 6.67, 1.86, .139, '#d19176', 3)
      let p = flat(f, 10.2, 1.44); globe(p[0], p[1], 3.2)
    }
  }
  reserve(x, z, 14.62)



  tube([x, .08, z], [x, .54, z], 3.08, '#c9bba8', 5, 28); tube([x, .54, z], [x, 1.42, z], 2.13, white, 5, 26)
  tube([x, 1, z], [x, 30.48, z], .23, chrome, 8, 14, .084)
  obstacle(x, z, 6.16, 6.16, 30.5, 'Flag base', 3.08)
  // Independently tessellated cloth, with 24 spokes on both faces.
  const flagVertex = (j, k) => [x + j * .252, 30.38 - k * .173 - .27 * j / 32, z + S(j * .205) * .35]
  for (let j = 0; j < 32; j++)for (let k = 0; k < 30; k++) {
    for (let [a, b] of [[j, k + 1], [j + 1, k + 1], [j + 1, k], [j, k + 1], [j + 1, k], [j, k]]) push(flagVertex(a, b), [0, 0, 1], [1, 1, 1], a / 32, b / 30, 42)
  }
}

flag()
let gate = D(1803, 447)
function gateHouse() {
  const [x, z] = gate, a = -.247, f = geoFrame(x, z, a), spot = (u, v) => flat(f, u, v)
  let yellow = '#e4b34d', stone = '#ddd5c3', ink = '#25231f', bar = '#222524'
  chunk(x, z); reserve(x, z, 33.6)
  rectAt(f, 7.5, 0, 51, 21.59, .082, '#eee6d9', 1)
  rectAt(f, 22, 0, 20, 31.4, .095, '#ddd2bb', 5)
  for (let s of [-1, 1]) {
    for (let u of [-4.6, 5.2]) {
      let v = s * 8.94
      tube(f(u, v, 0), f(u, v, .37), .81, '#a48451', 5, 22)
      tube(f(u, v, .37), f(u, v, 7.37), .542, yellow, 0, 32, .583)
      for (let k = 0; k < 5; k++)tube(f(u, v, 1.4 + k * 1.34), f(u, v, 1.44 + k * 1.34), .598, '#b79449', 0, 24)
      pinObject(spot(u, v), .64, 7.62, 'Gate pillar')
    }
    let u = -1.3, v = s * 9.23
    box(...f(u, v, 1.98), 7.67, 4.02, 4.1, stone, 52, a)
    box(...f(u + 2, v, .88), 4.47, 1.67, 4.43, stone, 52, a)
    box(...f(u + 2, v, 2.34), 4.48, 1.37, 4.46, '#3d4443', 9, a)
    for (let i = -2; i < 3; i++) {
      box(...f(u + 4.252, v + i * .91, 2.31), .126, 1.5, .087, '#665746', 0, a)
      box(...f(u + 2 + .91 * i, v - s * 2.23, 2.31), .081, 1.5, .141, '#5a554d', 0, a)
    }
    box(...f(u + 2, v, 3.17), 5.08, .43, 4.84, stone, 52, a)
    box(...f(u + 1, v, 4.04), 9.73, .271, 4.54, stone, 5, a)
    for (let g of [-2.5, 0, 2.5]) pinObject(spot(u + g, v), 1.65, 4.3, 'Gate lodge')
    // Leaves of the iron gate remain recessed at each side of the drivable opening.
    for (let j = 0; j <= 21; j++) {
      let offset = s * (3.87 + j * .282)
      box(...f(4.03, offset, 1.3), .056, 2.44, .053, bar, 8, a)
      tube(f(4.03, offset, 2.52), f(4.03, offset, 2.73), .05, bar, 0, 4, .004)
    }
    for (let h of [.21, .39, 2.28, 2.48]) box(...f(4.04, s * 6.83, h), .075, .071, 5.97, bar, 8, a)
    let m = spot(4.04, s * 3.88), q = spot(4.04, s * 9.8)
    barrier(m, q, 2.59, 'Iron gate', .11)
    for (let out of [s * 4.1, s * 9.4]) box(...f(4.07, out, 1.35), .183, 2.65, .198, '#222422', 8, a)
    box(...f(6.86, s * 5.84, .927), .45, 1.75, .58, '#1b2547', 0, a)
    box(...f(7.02, s * 5.84, 2.34), .206, 1.76, .739, '#30395c', 0, a)
    signPanel(f(7.16, s * 5.84, 2.37), .73, 1.61, a - PI / 2, tileText('IISER', '#1a3054', '#f7f6ea', 'BHOPAL', .46))
    // Vine-covered entrance wings with pale blossoms along the base.
    const green = (t, y, k = 0) => f(3.62 + 5.47 * t * t + k, s * (10.37 + 19.28 * t), y)
    for (let i = 0; i < 36; i++) {
      let p = i / 36, q = (i + 1) / 36, high = 4.49 - .36 * p
      quad(green(p, .06), green(q, .06), green(q, high), green(p, high), white, 55, .74, 2.5, [C(a), 0, S(a)])
      quad(green(p, high), green(q, high), green(q, high + .221), green(p, high + .221), stone, 5)
      const P = green(p, 0), Q = green(q, 0)
      if (spotOK(P[0], P[2], .43) && spotOK(Q[0], Q[2], .4)) barrier([P[0], P[2]], [Q[0], Q[2]], high, 'Garden wall', .13)
      quad(green(p, .04, 1.08), green(q, .04, 1.08), green(q, .88, 1.08), green(p, .88, 1.08), white, 60, 1, 1)
      quad(green(p, .87, 1.08), green(q, .87, 1.08), green(q, .83, .07), green(p, .83, .07), white, 60, 1, 1, upVec)
    }
    // Flower spikes and low leaves break up the clipped planting at the gate.
    const random = stableRand(x + 22 * s, z, 126)
    for (let j = 0; j < 82; j++) {
      let t = (j + .5) / 82, m = .32 + random() * .58, top = .87 + random() * .36
      for (let n = 0; n < 2; n++) {
        let k = m + .04 * n
        quad(green(t - .02, .4, k), green(t + .02, .4, k + .19), green(t + .02, top, k + .19), green(t - .02, top, k), '#acbe80', 17, 1, 1, upVec)
      }
      for (let i = 0; i < 13; i++) {
        let h = .35 + random() * (top - .29), w = t + .019 * (random() - .5), d = .034 + .046 * random()
        let P = green(w, h, 1.115 + .098 * random()), c = random() < .76 ? '#f3f0de' : '#bdce85'
        if (h > .85) P = green(w, h, m + .25)
        let q = (du, dv) => [P[0] - S(a) * du, P[1] + dv, P[2] + C(a) * du]
        quad(q(-d * .64, -d * .16), q(d * .15, -d * .65), q(.62 * d, d * .1), q(-d * .16, d * .8), c, 0, 1, 1, upVec)
      }
    }


    let txt = s > 0 ? 'भारतीय विज्ञान शिक्षा एवं अनुसंधान संस्थान' : 'Indian Institute of Science Education and Research'
    let labelId = tileText(txt, null, '#ffc651', s > 0 ? 'भोपाल' : 'Bhopal', 6.1)
    for (let i = 0; i < 40; i++) {
      let j = s > 0 ? 39 - i : i
      for (let [n, m] of [[i, 1], [i + 1, 1], [i + 1, 0], [i, 1], [i + 1, 0], [i, 0]]) push(green(.041 + n / 40 * .835, 1.11 + 2.78 * (1 - m), .108), [C(a), 0, S(a)], rgb(white), s > 0 ? 1 - n / 40 : n / 40, m, labelId)
    }
  }
  tube(f(0, 0, 7.12), f(0, 0, 7.41), 13.71, '#927643', 0, 108)
  tube(f(0, 0, 7.41), f(0, 0, 8.68), 13.72, yellow, 0, 128)
  tube(f(0, 0, 8.68), f(0, 0, 8.78), 13.745, '#f9dc87', 0, 96)
  tube(f(0, 0, 8.78), f(0, 0, 8.84), 13.66, '#c6b792', 0, 96)
  for (let j = 0; j < 36; j++) {
    let t = TAU * j / 36; tube(f(0, 0, 7.075), f(C(t) * 13.62, S(t) * 13.62, 7.075), .015, '#a38346', 0, 4)
    tube(f(C(t) * 12.07, S(t) * 12.07, 7.087), f(C(t) * 12.07, S(t) * 12.07, 7.15), .096, '#fff5d9', 13, 9)
  }
  function arcText(words, phase, y, span, size) {
    let parts = words.split('|'), sum = parts.reduce((q, t) => q + t.length + .34, 0), t = phase + span / 2
    for (let title of parts) {
      let ang = span * (title.length + .34) / sum, tk = tileText(title, null, ink, '', 13.755 * ang / size)
      for (let j = 0; j < 18; j++) {
        for (let [u, v] of [[j, 1], [j + 1, 1], [j + 1, 0], [j, 1], [j + 1, 0], [j, 0]]) {
          let pi = t - ang * u / 18
          push(f(C(pi) * 13.757, S(pi) * 13.757, y + size * (.5 - v)), [C(pi + a), 0, S(pi + a)], rgb(white), .005 + .99 * u / 18, .005 + .99 * v, tk)
        }
      } t -= ang
    }
  }
  arcText('Indian|Institute|of Science|Education|and Research|Bhopal', 0, 8.06, 1.64, .964)
  arcText('IISER BHOPAL', PI, 8.04, 1.18, 1.07)
  for (let i = 0; i < 2; i++) {
    let u = -19 - i * 21
    let p = spot(u, 0)
    if (spotOK(...p, 1.22)) {
      tube(f(u, 0, .1), f(u, 0, 8.2), .11, chrome, 8, 10, .066)
      for (let k of [-1, 1]) {
        tube(f(u, 0, 7.43), f(u, k * 1.86, 8.4), .041, chrome, 8, 6)
        box(...f(u, k * 1.83, 8.4), .27, .12, .82, '#dedddb', 5, a)
        box(...f(u, k * 1.83, 8.33), .24, .05, .72, '#fff5cc', 13, a)
        const lpG = spot(u, k * 1.83); addLightHead(lpG[0], 8.28, lpG[1], 1.0, .86, .54, 30, 1.15, 1, 2.3)
      }
      pinObject(p, .14, 8.2, 'Lamp')
    }
  }
}
gateHouse()



// The western panel rows and the treatment basin in the eastern service loop.
for (let [x, z, n, rows] of [[234, 108, 16, 6], [207, 169, 11, 7]]) {
  let f = localRect(x, z, 0, 0, 26), w = n * 3.12, h = rows * 2.61
  let poly = [f(-w, -h), f(w, -h), f(w, h), f(-w, h)]
  fields.push({ poly, col: '#526575', type: 'utility' })
  for (let j = 0; j < rows; j++) {
    let k = -h + j * 5.22 + 2.61, a = f(-w, k), b = f(w, k)
    chunk(...a)
    barrier(a, b, 2.74, 'Panel frame', 1.89)
    for (let i = 0; i < n; i++) {
      let u = -w + 3.12 + i * 6.24, t = f(u, k)
      box(...cp(t, 1.03), .13, 2.06, .15, chrome)
      for (let p of [-1, 1]) for (let q of [-1, 1]) {
        let point = (s, d) => cp(f(u + p * 1.55 + s, k + q * .77 + d), 1.86 - (q * .77 + d) * .38)
        quad(point(-1.52, .74), point(1.52, .74), point(1.52, -.74), point(-1.52, -.74), '#354f64', 0)
      }
    }
  }
}
pos(228, 135, 'Solar park', 2)
{
  let p = D(1522, 350), rx = 13.2; chunk(...p)
  tube(cp(p, 0), cp(p, 2.24), rx, '#b5afa3', 5, 48)
  disk(p[0], 2.26, p[1], rx - .78, '#2c5054', 0, 48)
  tube(cp(p, 2.24), cp(p, 3.31), 1.34, '#868580', 0, 14)
  box(...cp(p, 2.72), 25.8, .38, 1.35, '#abb0a9', 0, .65)
  obstacle(...p, rx * 2, rx * 2, 3.3, 'Treatment basin', rx)
  fields.push({ poly: Array.from({ length: 48 }, (_, i) => [p[0] + rx * C(TAU * i / 48), p[1] + rx * S(TAU * i / 48)]), col: '#365a65', type: 'utility' })
  pos(1522, 350, 'Water treatment')
}
// Small planar paths are valid driving surfaces and appear in both map modes.
function onGround(q, c, m, y = .06, asphalt = false) {
  const ax = q.reduce((s, p) => s + p[0], 0) / 4, az = q.reduce((s, p) => s + p[1], 0) / 4
  tile(q, c, m, y, [dist2(q[0], q[1]) / 3.4, dist2(q[1], q[2]) / 3.4])
  reg({ field: q, courtDrive: asphalt }, ax, az, Math.max(...q.map(p => Math.abs(p[0] - ax))) + 1, Math.max(...q.map(p => Math.abs(p[1] - az))) + 1)
}
function cornersAt(p, x, z, w, d) {
  return [p(x - w / 2, z - d / 2), p(x + w / 2, z - d / 2), p(x + w / 2, z + d / 2), p(x - w / 2, z + d / 2)]
}
function flowerPath(path, w = 3.18, col = '#ebe0c5', m = 5, y = .084) {
  trace(path, '#d7b697', w, '#f4dfb8')
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], len = dist2(a, b); if (len < .04) continue
    const p = localPlan(...a, Math.atan2(b[1] - a[1], b[0] - a[0]))
    onGround(cornersAt(p, len / 2, 0, len + .09, w), col, m, y + i * .00021)
    if (i > 1) disk(a[0], y + .007, a[1], w / 2, col, m, 14)
  }
}
function circlePoints(p, r, z = r, n = 32, a = 0) {
  return Array.from({ length: n }, (_, i) => [p[0] + r * C(TAU * i / n) * C(a) - z * S(TAU * i / n) * S(a), p[1] + r * C(TAU * i / n) * S(a) + z * S(TAU * i / n) * C(a)])
}
function parkTree(p, s = .76) {
  if (spotOK(...p, 1.19) && !trees.some(q => hypot(p[0] - q.x, p[1] - q.z) < 3.45)) tree(...p, s, false, true)
}
function parkSign(p, a, name, sub, w = 4.3, bg = '#145455') {
  chunk(...p)
  const f = geoFrame(...p, a)
  for (let s of [-1, 1]) {
    const t = flat(f, s * w * .43, 0)
    box(...f(s * w * .43, 0, 1), .1, 2.19, .1, '#263c40', 8, a)
    pinObject(t, .076, 2.12, 'Signpost')
  }
  box(...f(0, 0, 1.71), w + .12, 1.14, .14, '#e2d9bd', 8, a)
  let tx = tileText(name, bg, '#fffbe7', sub, w)
  for (let side of [-1, 1]) signPanel(f(0, side * .082, 1.71), w, 1, a + (side < 0 ? PI : 0), tx)
}
function setName(pt, name, short, sz = 2.1) {
  place(...pt, name, short, 2); districtLabels.push([pt, short, sz])
}
function perimeter(q, h, type, r = .08) {
  q.forEach((a, i) => barrier(a, q[(i + 1) % q.length], h, type, r))
  const [x, z] = along(q[0], q[2], .5), span = dist2(q[0], q[2]) * .54
  reg({ poly: q, edges: [0, 1, 1, 2, 2, 3, 3, 0], h }, x, z, span, span)
}
function smallLamp(p, h = 3.24) { if (spotOK(...p, .31)) globe(...p, h) }
function nearCorridor(p, pad = 0) {
  return corridorSpans.some(([a, b]) => {
    let dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz), 0, 1)
    return hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t) < 2.4 + pad
  })
}
// Animal Facility, Cell, Elements, the academic road, and the gap between Gravity and Binary.
const corridorLine = [[-229, -69.4], [-229, -72.1], [-208, -72.1], [-179.35, -72.1], [-164, -86.65], [-105.1, -86.65], [-85.5, -66.4], [-85.5, -56.1], [-45, -56.1], [-36, -58], [-10.75, -58], [-10.75, -43.83], [32.88, -44.31], [54.27, -44.31], [54.27, -56.52], [78.33, -56.52], [78.33, -67.56], [99, -67.56], [122.3, -67.56]].map(q => acad(...q))
// Walking and rendering share the same deck coordinates and stair profiles.
// The stair access points are gameplay approximations pending a street survey.
const skyHeight = 20.82, skyFloor = skyHeight + .0615
const skySegments = [], skyStairs = [], skyCorners = []
const skyEntries = [
  [-200.4, -72.10, 13.8, 'Cell', 'Animal Facility'],
  [-145.6, -86.65, 16.3, 'Central stairs', 'Cell  /  Elements'],
  [59.35, -56.52, 10.9, 'Infinity', 'Gravity  /  Binary'],
  [-80.18,-56.1,17.38,'LHC Lawn','Elements  /  LHC'],
  [46.6,-44.31,15.28,'Library east','Library  /  Infinity']
]
function skyPaths() {
  const prior = levelBase; levelBase = null
  // Connect stair aprons to the nearest strips of paving with a fine mesh
  // that can follow the uneven ground underneath the corridor.
  for (let [i, s] of skyStairs.entries()) {
    const at = s.at
    const paths = [
      [[0, 0], [-3.25, 0], [-3.25, -7.5], [14.7, -7.5]],
      [[0, 0], [-4.8, 0], [-4.8, -17.5], [17.8, -17.5]],
      [[0, 0], [-3.8, 0]]
    ][i]||[[0,0],[-3.8,0]]
    const patch = (s0, s1, l, r, tex, col, y) => {
      let n = Math.max(1, Math.ceil((s1 - s0) / 1.14)), m = Math.max(1, Math.ceil((r - l) / 1.14))
      for (let j = 0; j < n; j++)for (let k = 0; k < m; k++) {
        const p = mix(s0, s1, j / n), q = mix(s0, s1, (j + 1) / n), a = mix(l, r, k / m), b = mix(l, r, (k + 1) / m)
        const pt = (u, v) => { const [x, z] = at(u, v); return [x, y, z] }
        chunk(...at(p, a))
        quad(pt(p, b), pt(q, b), pt(q, a), pt(p, a), col, tex, (q - p) / 2.5, (b - a) / 2.5, upVec)
      }
    }
    const edge = i >= 2 ? -3.84 : -6.4
    patch(edge, .02, -3.25, i === 1 ? 4.72 : 3.25, 3, '#ecd1ba', .047)
    patch(edge + .21, -.14, -1.57, 1.57, 5, '#eadfca', .065)
    patch(-.78, -.36, -1.48, 1.48, 40, '#f8cb63', .082)
    patch(edge + .21, -.78, -.173, .173, 40, '#ffdb87', .082)
    trace(cornersAt(at, (edge + .02) / 2, 0, .02 - edge, 6.5), '#caa582')
    if (i < 2) {
      const x = paths[1][0], w = paths[2][1], end = paths[3][0]
      patch(x - 1.15, x + 1.15, w - 1.14, -3.2, 3, '#e5c5ac', .059)
      patch(x + 1.15, end, w - 1.14, w + 1.14, 3, '#e5c5ac', .061)
      trace(paths.map(q => at(...q)), '#ceb397', 2.3)
    }
    const pad = cornersAt(at, edge / 2, 0, -edge, 6.5)
    reg({ field: pad }, ...at(edge / 2), 8, 8)
    for (let j = 1; j < paths.length; j++) {
      const [x, z] = paths[j - 1], [u, v] = paths[j]
      reg({ field: cornersAt(at, (u + x) / 2, (v + z) / 2, Math.abs(u - x) + 2.2, Math.abs(v - z) + 2.2) }, ...at((x + u) / 2, (z + v) / 2), 14, 14)
    }
  }
  levelBase = 0
  // Eye-level direction plates sit over the existing parapet, opposite each flight.
  for (const [i, [u, v]] of skyEntries.entries()) {
    const f = geoFrame(...acad(u, v), lawnAngle)
    chunk(...acad(u, v))
    const top = i<3?'←  Animal Facility     •     Administration  →':'←  Elements     •     Infinity  →'
    const links = ['Cell   /   West stairs', 'Central stairs   /   Elements', 'Infinity   /   Gravity   /   Binary','LHC Lawn   /   Library','Library   /   East steps'][i]
    for (let x of [-1.32, 1.32]) box(...f(x, -2.04, skyFloor + 1.28), .06, 1.21, .06, '#566665', 8, lawnAngle)
    box(...f(0, -2.04, skyFloor + 1.61), 3.45, .74, .105, '#f7ecd7', 0, lawnAngle)
    signPanel(f(0, -1.976, skyFloor + 1.61), 3.34, .666, lawnAngle, tileText(top, '#214866', '#fff6d8', links, 5.01))
    box(...f(0, -1.91, skyFloor + 2), 3.52, .075, .34, '#18364a', 8, lawnAngle)
    box(...f(0, -1.84, skyFloor + 1.95), 3.19, .019, .091, '#fff1d6', 13, lawnAngle)
    addLightHead(f(0, -1.4)[0], skyFloor + 2, f(0, -1.4)[2], 1, .88, .61, 8, .84, 0, .7)
  }
  levelBase = prior
}
function makeSkyStairs() {
  for (let [u, v, length, name, links] of skyEntries) {
    const low = acad(u, v + 2.11 + length), high = acad(u, v + 2.11)
    const a = lawnAngle - PI / 2, f = geoFrame(...low, a)
    const at = (s, w = 0) => flat(f, s, w)
    const bridge=name==='LHC Lawn'||name==='Library east'
    const base = terrainAt(...low) + .04, rise = skyFloor - base, steps = Math.ceil(rise / .166)
    const rest = 1.22, tread = (length - 2 * rest) / steps, h = rise / steps
    let run = 0, gain = 0
    const runs = [], half = 1.54
    chunk(...at(length / 2))
    const makePart = (d, count) => {
      const end = run + d, y0 = base + gain, y1 = y0 + count * h
      runs.push({ s: run, end, y0, y1 })
      for (let i = 0; i < Math.max(count, 1); i++) {
        const w = count ? tread : d, s = run + i * w, top = y0 + (i + 1) * (count ? h : 0)
        box(...f(s + w / 2, 0, top - .238), w + .002, .476, half * 2, '#d3cbbb', 52, a)
        box(...f(s + w / 2, 0, top - .026), w + .009, .052, half * 2 + .02, '#e6e0d1', 5, a)
        box(...f(s + .035, 0, top + .005), .06, .01, 2 * half - .03, i === 0 ? '#dda437' : '#928c7a', 0, a)
      }
      for (const side of [-1, 1]) {
        const e = side * (half - .082)
        for (const y of [.36, .66, 1.025]) tube(f(run, e, y0 + y), f(end, e, y1 + y), y === 1.025 ? .047 : .025, '#526267', 8, 7)
        const nr = Math.ceil(d / 1.12)
        for (let j = 0; j < nr; j++) {
          const x = mix(run, end, j / nr), y = mix(y0, y1, j / nr)
          tube(f(x, e, y - .02), f(x, e, y + 1.035), .037, '#515d64', 8, 6)
        }
        if (!count) {
          const post = run + d * .5, floor = terrainAt(...at(post, e))
          const q=at(post,e*.86)
          if(!bridge||!nearby(...q).some(o=>o.L&&roadDist(...q,o)<o.w+.42)){
            box(...f(post,e*.86,(y1+floor)/2-.22),.42,y1-floor+.08,.4,'#efe8d7',52,a)
            if(bridge)obstacle(...q,.42,.4,Math.max(.1,y1-floor-.54),'Stair pier',.27).skySupport271=y1
          }
          box(...f(post, e, y1 + .42), .44, .1, .075, '#fff8d9', 13, a)
        }
      }
      run = end; gain += count * h
    }
    for (let section = 0; section < 3; section++) {
      let n = Math.round((section + 1) * steps / 3) - Math.round(section * steps / 3)
      makePart(tread * n, n)
      if (section < 2) makePart(rest, 0)
    }
    const stairs = {
      low, high, half, steps, name, length, at,
      xy(x, z) { let dx = x - low[0], dz = z - low[1]; return [dx * C(a) + dz * S(a), dz * C(a) - dx * S(a)] },
      level(s) {
        for (const r of runs) if (s <= r.end) return mix(r.y0, r.y1, clamp((s - r.s) / (r.end - r.s), 0, 1))
        return skyFloor
      }
    }
    skyStairs.push(stairs)
    let toe=length-.06
    if(bridge){
      toe=.5
      while(toe<length-.1&&stairs.level(toe)-terrainAt(...at(toe))<2.81)toe+=.1
      barrier(at(toe,-half),at(toe,half),2.45,'Stair soffit',.075).skySupport271=stairs.level(toe)
    }
    for (let sign of [-1, 1]) {
      const wall = barrier(at(.02, sign * half), at(toe, sign * half), 2, 'Stair handrail', .055)
      wall.skySide = true
    }
    const front = barrier(at(.06, -half), at(.06, half), .32, 'Skywalk stairs')
    front.vehicleOnly = true
    const A = at(length - .1, -half), B = at(length - .1, half)
    const back = barrier(A, B, 2, 'Stair support'); back.skySide = true
    trace([low, high], '#5c5144', 3.45, '#6e6058')
    trace([low, high], '#edc36e', 2.94, '#ffe2a2')
    for (let x = .52; x < length; x += 1.28) trace([at(x, -1.48), at(x, 1.48)], '#725e44', .32)
    // Landings double as lit wayfinding signs, readable from the ground.
    const off = -2.36, q = at(.44, off), y = terrainAt(...q)
    for (let w of [-.59, .59]) box(...f(.44, off + w, y + .87), .075, 1.8, .074, '#34484a', 8, a)
    box(...f(.44, off, y + 1.53), .108, .74, 1.51, '#1d3448', 0, a)
    signPanel(f(.378, off, y + 1.53), 1.51, .74, lawnAngle, tileText('SKYWALK  ↑', '#1a475c', '#fff5d2', links, 2.04))
    obstacle(...q, 1.15, .43, 1.93, 'Skywalk directory', .64)
    addLightHead(at(length * .72)[0], stairs.level(length * .72) + 1.47, at(length * .72)[1], 1, .83, .55, 10, .75, 0, 1.6)
  }
}
function inSkyArea(x, z) { return x > -35 && x < 351 && z > -185 && z < 18 }
function stairBelow(x, z, pad = 0) {
  if (!inSkyArea(x, z)) return null
  for (const r of skyStairs) {
    if (Math.abs(x - r.low[0]) > 11 || Math.abs(z - r.low[1]) > 21) continue
    const [s, w] = r.xy(x, z)
    if (s >= -.05 && s <= r.length + .34 && Math.abs(w) <= r.half + pad) return { r, s, w, y: r.level(s) }
  }
  return null
}
function deckHere(x, z) {
  if (!inSkyArea(x, z)) return false
  for (const r of skySegments) {
    let a = x - r.A[0], b = z - r.A[1], u = a * r.dx + b * r.dz
    if (u >= -.013 && u <= r.l + .013 && Math.abs(a * r.dz - b * r.dx) < r.w - .09) return true
  }
  for (const [a, b] of skyCorners) if (hypot(x - a, z - b) < 2.04) return true
  return false
}
function walkingLevel(x, z) {
  if (deckHere(x, z)) return skyFloor
  return stairBelow(x, z)?.y ?? -Infinity
}
// Only apply the rail to someone already on the deck. Cars and walkers
// below the bridge continue to use ground-level streets and pier colliders.
function keepOnSkywalk(p, ox, oz) {
  if (!inSkyArea(ox, oz) || p.y < terrainAt(ox, oz) + .33) return
  const prev = walkingLevel(ox, oz)
  if (!Number.isFinite(prev) || p.y < prev - .58) return
  const fits = (x, z) => {
    for (const [dx, dz] of railSamples) {
      let h = walkingLevel(x + dx, z + dz)
      if (!Number.isFinite(h) || Math.abs(h - prev) > .59) return false
    }
    return true
  }
  if (fits(p.x, p.z)) return
  let dx = p.x - ox, dz = p.z - oz
  for (const angle of [lawnAngle, lawnAngle + PI / 2, 0, PI / 2]) {
    let d = dx * C(angle) + dz * S(angle), nx = ox + d * C(angle), nz = oz + d * S(angle)
    if (Math.abs(d) > .00005 && fits(nx, nz)) { p.x = nx; p.z = nz; return }
  }
  p.x = ox; p.z = oz
}
const railSamples = Array.from({ length: 8 }, (_, j) => [.36 * C(j * PI / 4), .36 * S(j * PI / 4)])
function buildSkywalk() {
  const saved = levelBase, whiteStone = '#fff6e6', deck = skyHeight
  const spans = [corridorLine, [acad(-10.75,-58),acad(-10.75,-89.95)], [acad(-208, -72.1), acad(-208.18, -84.89)], [acad(-138, -86.65), acad(-138, -107.5)], [acad(-54.2, -56.1), acad(-54.2, -65.57)], [acad(54.27, -56.52), acad(54.27, -66.83)], [acad(99, -67.56), acad(99, -61.04)], [acad(90, -67.56), acad(90, -77.1)]]
  // A single vertical datum keeps the slab level above the sloping campus paths.
  // Retain the exterior parapet, and cut full-width openings where two spans meet.
  const supports = [], strips = spans.flatMap((path, idx) => path.slice(1).map((B, i) => {
    const A = path[i], l = dist2(A, B)
    return { A, B, dx: (B[0] - A[0]) / l, dz: (B[1] - A[1]) / l, l, w: idx ? 1.76 : 2.15 }
  }))
  skySegments.push(...strips)
  skyCorners.push(...corridorLine.slice(1, -1))
  // Subtract each stair opening from the rail just like a side corridor.
  for (const [u, v, length] of skyEntries) {
    let A = acad(u, v), B = acad(u, v + length + 2.1)
    strips.push({ A, B, dx: -S(lawnAngle), dz: C(lawnAngle), l: length + 2.1, w: 1.55 })
  }
  function openEdges(A, B, v, x0, x1, pt) {
    let out = [[x0, x1]]
    const [x, z] = pt(0, v), [b, c] = pt(1, v), dx = b - x, dz = c - z
    for (const s of strips) {
      if (s.A === A && s.B === B) continue
      let low = x0, high = x1
      function clip(a, b, m, M) {
        if (Math.abs(b) < 1e-7) { if (a < m || a > M) high = -Infinity; return }
        let p = (m - a) / b, q = (M - a) / b
        low = Math.max(low, Math.min(p, q)); high = Math.min(high, Math.max(p, q))
      }
      let u = x - s.A[0], r = z - s.A[1]
      clip(u * s.dx + r * s.dz, dx * s.dx + dz * s.dz, -.025, s.l + .025)
      clip(r * s.dx - u * s.dz, dz * s.dx - dx * s.dz, -s.w, s.w)
      if (high <= low) continue
      out = out.flatMap(([start, end]) => [[start, Math.min(low, end)], [Math.max(high, start), end]]).filter(([a, b]) => b - a > .045)
    }
    return out
  }
  levelBase = 0
  for (const [branch, path] of spans.entries()) {
    const half = branch ? 1.76 : 2.15
    for (let j = 1; j < path.length; j++) {
      const start = path[j - 1], end = path[j], len = dist2(start, end), a = Math.atan2(end[1] - start[1], end[0] - start[0])
      corridorSpans.push([start, end])
      const f = geoFrame(...start, a), pt = (u, v) => flat(f, u, v)
      const n = Math.ceil(len / 6.9), gap = len / n
      for (let k = 0; k < n; k++) {
        const u = (k + .5) * gap, xy = pt(u, 0)
        chunk(...xy); reserve(...xy, 3.9)
        if(xy[0]>68&&xy[0]<290){
          box(...f(u,0,deck+3.17),gap+.032,.192,half*2+.38,'#eeeadd',52,a)
          for(const side of [-1,1]){
            box(...f(u,side*(half+.135),deck+3.06),gap+.022,.16,.087,'#8a9698',8,a)
            const sideV=side*(half-.135)
            if(openEdges(start,end,sideV,u-.13,u+.13,pt).length)
              box(...f(u,sideV,deck+1.86),.12,2.47,.12,'#ddd9cd',52,a)
          }
        }
        box(...f(u, 0, deck - .275), gap + .02, .55, half * 2, whiteStone, 52, a)
        box(...f(u, 0, deck + .028), gap + .017, .067, 2 * half - .24, '#d9d2be', 5, a)
        box(...f(u, 0, deck - .584), 1.86, .084, .26, '#fff2ce', 13, a)
        if (k % 2 === 0) addLightHead(xy[0], deck - .82, xy[1], 1, .89, .67, 12, .61, 0, 1.62)
        for (const side of [-1, 1]) {
          const v = side * (half - .11), u0 = k * gap, u1 = u0 + gap
          for (const [left, right] of openEdges(start, end, v, u0, u1, pt)) {
            const centre = (left + right) * .5, w = right - left, n = Math.ceil(w / 2.31)
            box(...f(centre, v, deck + .31), w + .012, .62, .23, whiteStone, 52, a)
            box(...f(centre, v, deck + .662), w + .012, .073, .272, '#c7bca9', 5, a)
            for (const h of [.87, 1.077]) box(...f(centre, v, deck + h), w + .013, .05, .061, '#656d69', 8, a)
            for (let i = 0; i <= n; i++)box(...f(left + i * w / n, v, deck + .877), .062, .445, .067, '#686863', 8, a)
          }
        }
        for (let edge of k === n - 1 ? [k, k + 1] : [k]) {
          const x = edge * gap
          for (let sign of [-1, 1]) {
            const v = sign * (half - .21), q = pt(x, v)
            if(skyEntries.some(([u,v])=>dist2(q,acad(u,v+2.14))<2.11))continue
            if (supports.some(p => dist2(p, q) < 1.61) || blocked(...q, .49)) continue
            if (nearby(...q).some(o => o.L && roadDist(...q, o) < (o.type ? 1.63 : o.w + .63))) continue
            const g = terrainAt(...q), h = deck - g - .51
            supports.push(q)
            box(...f(x, v, g + h * .5 - .12), .47, h + .3, .48, '#efe9d9', 52, a)
            box(...f(x, v, g + .22), .66, .59, .69, '#cbc2ab', 5, a)
            box(...f(x, v, deck - .72), 1.13, .4, .72, whiteStone, 52, a)
            obstacle(...q, .59, .59, h, 'Skywalk pier', .38)
          }
        }
      }
      // Join corner slabs over the bends with their own coping.
      if (j < path.length - 1) {
        chunk(...end); box(end[0], deck - .252, end[1], 2 * half, .55, 2 * half, whiteStone, 52, lawnAngle)
      }
    }
    trace(path, '#544e46', half * 2 + .82, '#796555')
    trace(path, '#fff1cd', half * 2 - .42, '#ffe5b5')
  }
  for(const [u,v] of [[-54.2,-65.57],[-10.75,-89.95]]){
    const f=geoFrame(...acad(u,v),lawnAngle)
    chunk(...acad(u,v))
    box(...f(0,.28,skyFloor+1.33),2.78,2.77,.23,'#e6dfd2',52,lawnAngle)
    for(const side of [-1,1]){
      box(...f(side*.635,.416,skyFloor+1.28),1.225,2.51,.047,'#3c5361',9,lawnAngle)
      box(...f(side*.135,.463,skyFloor+1.23),.032,.54,.073,'#ddd6c4',8,lawnAngle)
    }
    box(...f(0,.57,skyFloor+.052),3.48,.108,.98,'#dad6cb',5,lawnAngle)
  }
  makeSkyStairs()
  skyPaths()
  // Provide a continuous coping and handrail at the outside of every elbow.
  for (let j = 1; j < corridorLine.length - 1; j++) {
    const p = corridorLine[j], prev = corridorLine[j - 1], next = corridorLine[j + 1]
    const a = Math.atan2(p[1] - prev[1], p[0] - prev[0]), b = Math.atan2(next[1] - p[1], next[0] - p[0])
    const turn = angle(b - a)
    if (Math.abs(turn) < .02) continue
    const at = (u, y) => [p[0] + 2.04 * C(a + turn * u - Math.sign(turn) * PI / 2), deck + y, p[1] + 2.04 * S(a + turn * u - Math.sign(turn) * PI / 2)]
    chunk(...p)
    const n = Math.ceil(Math.abs(turn) * 6)
    for (let k = 0; k < n; k++) {
      const u = k / n, v = (k + 1) / n
      quad(at(u, -.36), at(v, -.36), at(v, .62), at(u, .62), whiteStone, 52)
      for (let h of [.66, .87, 1.077]) tube(at(u, h), at(v, h), h === .66 ? .078 : .033, '#717c78', 8, 6)
      if (k % 4 === 0) tube(at(u, .63), at(u, 1.1), .034, '#566463', 8, 6)
    }
  }
  for (const [u, z, len] of [[-128, -86.65, 8.4], [25, -44.19, 8.4], [107, -67.56, 8.4]]) {
    const f = geoFrame(...acad(u, z), lawnAngle); chunk(...acad(u, z))
    for (let s of [1, -1]) signPanel(f(0, s * 2.168, deck - .02), len, .95, lawnAngle + (s < 0 ? PI : 0), tileText('INFINITE  CORRIDOR', '#23426a', '#fffdec', 'ANIMAL FACILITY     •     ADMINISTRATION', 8.84))
  }
  levelBase = saved
  setName(acad(-135, -86.6), 'Infinite Corridor • Skywalk', 'Infinite Corridor', 1.86)
  setName(acad(-228, -61), 'Animal Facility • A11', 'Animal Facility', 2.3)
  districtLabels.push([acad(96, -53), 'Gravity', 2.38], [acad(95, -87), 'Binary', 2.37])
}
function openStage() {
  const p = arena, a = .30, f = geoFrame(-346, -11, a), iron = '#284342', base = '#a6a59e'
  const panel = cornersAt(p, 0, -19, 22.6, 43.6)
  trace(panel, '#b5b1a8')
  encloseCourt(panel, {1:3}, 'OPEN STAGE', true)
  setName(p(0, -19), 'Open Stage • C-03', 'Caged court', 3.7)
  for (let z of [-35, -19, -4]) reserve(...p(0, z), 15.2)
  // Poured concrete bays with narrow weathered joints, unroofed.
  onGround(panel, '#b4b1a7', 5, .061)
  for (let j = 0; j < 10; j++)for (let i = 0; i < 5; i++) {
    const pt = p(-9.04 + i * 4.52, -38.62 + j * 4.36)
    tile(cornersAt(p, -9.04 + i * 4.52, -38.62 + j * 4.36, 4.485, 4.324), ['#d3cfc4', '#c8c7bf', '#d2cec4', '#d4d0c5'][(j * 3 + i * 7) % 4], 5, .078, [1.35, 1.35])
    chunk(...pt)
  }
  chunk(...p(11.3, -16))
  box(...f(11.3, -16, 3.44), .16, 1.04, 4.45, iron, 8, a)
  signPanel(f(11.395, -16, 3.44), 4.36, .96, a - PI / 2, tileText('OPEN STAGE', '#174842', '#fffcef', 'IISER BHOPAL     •     C-03', 4.56))
  flowerPath([p(11.41, -16), p(18, -16)], 3.74, '#ddad92', 3)
  for (const s of [-1, 1]) for (const z of [-39, -23, -4]) {
    chunk(...p(s * 11.3, z))
    tube(f(s * 11.3, z, 3.44), f(s * 11.3, z, 6.1), .069, iron, 8, 7)
    box(...f(s * 11.3, z, 6.1), .34, .48, .95, '#30383a', 8, a)
    box(...f(s * 11.13, z, 6.07), .061, .361, .78, '#fbffec', 13, a)
    localLamp(p(s * 11.04, z), 6, 1, .947, .85, 21, .75, 1, 2.15)
  }
  for (let z of [-30, -24, -7]) bench(...p(13.33, z), a + PI / 2)
  // The stepped green terrace along the cricket side stays outside the enclosure.
  for (let j = 0; j < 5; j++) {
    const x = -14.8 - j * 1.18, h = (5 - j) * .39
    chunk(...p(x, -28))
    box(...f(x, -28, h / 2), 1.2, h, 16.7 - j * .74, '#a0977c', 5, a)
    box(...f(x, -28, h), 1.194, .116, 16.62 - j * .74, '#53834b', 2, a)
    barrier(p(x, -36 + j * .34), p(x, -20 - j * .34), h, 'Stage terraces', .59)
  }
  for (const z of [-38.5, -17.6, -10.2]) parkTree(p(-16.1, z), .74)
}
function indoorHall() {
  const p = hallPlan, ang = -.32, f = geoFrame(...p(0, 0), ang), q = cornersAt(p, 0, 0, 16.4, 23.6)
  const b = (u, v, h, w, d, t, c, m = 52) => box(...f(u, v, h), w, t, d, c, m, ang)
  reserve(...p(0, 0), 18.6); chunk(...p(0, 0))
  perimeter(q, 10.65, 'Indoor badminton hall', .113)
  trace(q, '#789dab', 0, '#f7f6e8')
  setName(p(0, 0), 'Indoor Badminton Court', 'Indoor badminton', 1.79)
  let prev = levelBase; levelBase = terrainAt(...p(0, 0))
  // Timber playing floor and net are visible through the tall side glazing.
  b(0, 0, .12, 16.54, 23.78, .34, '#b1aaa0', 5)
  registerInterior({id:'badminton',center:p(0,0),entrance:p(0,12),base:levelBase,
    build(){
      b(0, 0, .31, 15.96, 23.3, .075, '#bf926a', 12)
      b(0, 0, .36, 6.11, 13.42, .045, '#488876', 0)
      for (let s of [-1, 1]) {
        for (let y of [6.7, 5.94, 1.98]) b(0, s * y, .39, 6.1, .052, .016, '#fff9e8', 0)
        for (let x of [2.59, 3.05]) b(s * x, 0, .392, .045, 13.4, .018, '#fff9e8', 0)
        b(s * 3.05, 0, 1.145, .072, .086, 1.51, '#376376', 8)
      }
      quad(f(-3.05, 0, .94), f(3.05, 0, .94), f(3.05, 0, 1.93), f(-3.05, 0, 1.93), '#ffffff', 34, 5, 1)
      b(0, 0, 1.936, 6.15, .045, .061, '#fffbe7', 0)
    }
  })
  for (let s of [-1,1]) {
    for (let j = 0; j < 6; j++) {
      let z = -9.83 + 3.933 * j
      b(8.12 * s, z, 1.02, .22, 3.928, 1.68, '#d9d0b7')
      b(8.12 * s, z, 6.78, .21, 3.929, 2.94, '#efe8d5')
      b(8.12 * s, z, 8.82, .21, 3.929, 1.3, '#5e7b7d', 9)
      b(8.12 * s, z, 9.64, .26, 3.929, .61, '#fcf6e8')
      b(8.01 * s, z, 3.58, .06, 3.916, 3.49, '#d7dedc', 34)
      b(s * 8.12, z, 3.52, .09, .092, 3.59, '#34434a', 8)
      b(s * 8.12, z, 4.68, .1, 3.92, .108, '#34434a', 8)
    }
    for (let j = -3; j <= 3; j++)b(s * 8.19, j * 3.933, 4.99, .47, .414, 10.12, '#fbf6e9')
    b(0, 11.7 * s, 4.91, 16.44, .29, 9.96, '#faf4de')
    for (let j = -2; j <= 2; j++) {
      b(j * 2.86, 11.91 * s, 7.4, 2.41, .093, 1.78, '#456471', 9)
      for (let v = -2; v <= 2; v++)b(j * 2.86, 12 * s, 7.4 + .271 * v, 2.42, .18, .063, '#eae4d8', 8)
    }
    b(s * 7.83, 0, 9.64, .18, 24.4, .19, '#bcb9ac', 8)
    const roof = (u, z, h) => f(s * u, z, 10.95 - .137 * u + h)
    quad(roof(0, -12.31, 0), roof(8.76, -12.31, 0), roof(8.76, 12.31, 0), roof(0, 12.31, 0), '#fffdf2', 5, 3, 8, [s * .136, .99, 0])
    tri(f(0, 11.71 * s, 10.94), f(-8.21, 11.71 * s, 9.73), f(8.21, 11.71 * s, 9.73), '#eeeada', 52)
    for (let j = -14; j <= 14; j++)tube(roof(0, j * .86, .014), roof(8.76, j * .86, .014), .041, '#ddd9ce', 8, 4)
    b(8.71 * s, 0, 9.72, .155, 24.62, .32, '#cfc7b4', 8)
  }
  b(0, 0, 10.957, .31, 24.67, .164, '#e0dfd9', 8)
  b(0, 11.984, 2.13, 5.73, .12, 3.65, '#374f56', 9)
  b(0, 12.02, 4.5, 8.1, .34, 1.22, '#edd9bb')
  b(0, 13.01, 3.86, 7.93, 2.71, .23, '#f4eddb')
  for (let x of [-3.52, 3.52]) b(x, 13.9, 1.95, .28, .28, 3.91, '#f1efe4')
  for (let x of [-2.83, -1.52, 0, 1.52, 2.83]) b(x, 12.081, 1.93, .089, .08, 3.54, '#dbd6c4', 8)
  for (let j = 0; j < 3; j++)b(0, 13.04 + j * .52, .242 - j * .068, 6.97, .51, .19, '#afaba2', 5)
  const plate = tileText('INDOOR BADMINTON COURT', '#f3e8d4', '#222d36', 'बैडमिंटन हॉल', 7.85)
  signPanel(f(0, 12.214, 4.56), 7.94, 1.04, ang, plate)
  signPanel(f(8.498, 0, 6.73), 9.74, 1.22, ang - PI / 2, plate)
  barrier(p(-3.55, 14), p(3.55, 14), .44, 'Badminton steps', .14)
  levelBase = prev; floorArea(p(0, 0), 13, .43)
  flowerPath([p(0, 14.33), p(0, 18.66), [-599, 80], [-611, 88], [-623, 90]], 2.84, '#e4b193', 3)
  flowerPath([p(0, 18.66), p(-12, 18.66), p(-12, -14.6), p(10.8, -14.6), [-565, 44], [-539, 44], [-523, 34]], 2.68)
  for (const j of [-8, 0, 8]) { smallLamp(p(-14.86, j)); parkTree(p(-18.26, j), .78) }
  for (let j of [-5, 5]) { courtyardPot(p(j, 12.96), 1); parkTree(p(j - 3, 21.4), .67) }
  localLamp(p(0, 13), 3.53, 1, .93, .76, 14, .81, 0, 1.55)
}
function gardenCircle(x, z, r = 3.95) {
  const a = [x, z], arc = circlePoints(a, r + 1.92, r + 1.92, 40)
  reserve(x, z, r + 4); flowerPath([...arc, arc[0]], 3.81, '#efe5d5', 5, .089)
  chunk(x, z); disk(x, .105, z, r + .04, '#86a855', 2, 36)
  trace(circlePoints(a, r), '#54944e')
  for (let j = 0; j < 20; j++) {
    let t = j * TAU / 20, u = (j + 1) * TAU / 20, b = [x + r * C(t), z + r * S(t)], c = [x + r * C(u), z + r * S(u)]
    strip(b, c, .24, .132, '#e7dbbc', 5, 1)
    if (j % 2 === 0) bush(x + r * .78 * C(t), z + r * .78 * S(t), .81, j % 4 === 0)
  }
  parkTree(a, .85)
}
function flowerRosette(x, z, color, sz = 1, angle = 0) {
  const a = [x, z]; chunk(...a)
  for (let j = 0; j < 5; j++) {
    const t = TAU * j / 5 + angle, p = localPlan(x, z, t), c = p(2.15 * sz, 0)
    const points = circlePoints(c, 1.55 * sz, .91 * sz, 14, t)
    trace(points, color)
    for (let k = 0; k < points.length; k++) {
      const A = points[k], B = points[(k + 1) % points.length]
      tri(cp(c, .24), cp(A, .2), cp(B, .2), color, 2, upVec)
      strip(A, B, .135, .2, '#c4b696', 5, 2)
    }
    for (let k = 0; k < 9; k++) {
      const xy = p((1.1 + k * .262) * sz, .47 * sz * S(k * 2.3))
      tube(cp(xy, .183), cp(xy, .4 + .066 * S(j + k)), sz * .4, color, 0, 6, .28 * sz)
      if (k % 2 === 0) disk(xy[0], .477, xy[1], .13, k % 4 ? '#fbac51' : '#fde8a7', 0, 6)
    }
  }
  tube(cp(a, .16), cp(a, .58), .43 * sz, '#d5a348', 5, 12, .52 * sz)
}
function satyavatika() {
  const rings = [[-691.8, -93.7], [-697.8, -65.2], [-704, -36.8]]
  setName(rings[1], 'Satyavatika • Skylark park', 'Satyavatika', 1.43)
  // A broad garden walk follows the east shore of the existing, two-lobed pond.
  for (const p of [[-712, -79], [-710, -53], [-703, -39], [-696, -80], [-688, -98], [-711, -28]]) reserve(...p, 14.2)
  flowerPath([[-699, -113], [-695, -106], [-691.8, -99.9]], 3.3)
  for (let i = 0; i < 2; i++)flowerPath([along(rings[i], rings[i + 1], .21), along(rings[i], rings[i + 1], .79)], 3.92)
  flowerPath([[-704, -30.9], [-706, -20], [-714, -6]], 3.41)
  flowerPath([[-697, -94], [-707, -92], [-714, -87], [-720.9, -74], [-719.6, -54], [-715.1, -42], [-709, -37]], 4.63)
  flowerPath([[-703, -65.3], [-712.6, -65.5], [-721.4, -64.4]], 3.86)
  flowerPath([[-691.4, -65], [-686.7, -63], [-681.58, -61.7]], 2.76)
  for (let [x, z] of rings) gardenCircle(x, z, 3.99)
  // Three five-petal parterres in the paved strip, facing the lake.
  flowerPath([[-711.9, -82.6], [-712.5, -67], [-710.3, -49.8]], 9.56, '#e6d6bd', 54, .111)
  for (let [x, z, col, sz, an] of [[-712.1, -79, '#678536', 1.03, .25], [-712.5, -66, '#ab5044', 1.18, -.4], [-710.9, -53.2, '#527a36', 1.03, .58]]) flowerRosette(x, z, col, sz, an)
  for (const p of [[-714, -95], [-726, -94], [-730, -84], [-729, -62], [-723, -37], [-713, -23], [-697, -24], [-685, -78], [-679, -95], [-707, -106]]) parkTree(p, .96)
  for (let j = 0; j < 3; j++) {
    const [x, z] = rings[j]
    smallLamp([x - 4, z - 7.95]); smallLamp([x + 5.07, z + 6.69])
    const b = [x - 5.8, z + 6.7]
    if (spotOK(...b, .54)) bench(...b, -2.48)
  }
  for (let [x, z] of [[-725, -85], [-726, -63], [-720, -41], [-706, -78], [-704, -54], [-694, -45]]) smallLamp([x, z])
  parkSign([-708, -99.2], .22, 'SATYAVATIKA', 'सत्यवाटिका   •   SKYLARK', 5.36)
  // A separate waterside stroll stops neatly at the top landing of the descending deck steps.
  flowerPath([[-722, -73], [-732, -72.2], [-738.8, -73]], 2.81, '#d6b594', 3)
  for (let [x, z] of [[-737, -78], [-737, -67], [-727, -55], [-731, -88]]) {
    if (spotOK(x, z, 1.46)) bench(x, z, 1.52)
  }
  for (let [x, z, w] of [[-711, -19, 8], [-735, -87, 6], [-728, -52, 5]]) for (let i = -3; i <= 3; i++)bush(x + i * .6, z + i * w / 7, .97, i % 2 === 0)
}
function summerHouse(x, z, ang) {
  const prev = levelBase; levelBase = terrainAt(x, z)
  chunk(x, z); const f = geoFrame(x, z, ang), a = [x, z]
  const tip = cp(a, 5.3), ap = cp(a, 4.77)
  for (let j = 0; j < 8; j++) {
    let t = TAU * j / 8 + ang, v = t + PI / 4
    const edge = (u, r, h) => [x + r * C(u), h, z + r * S(u)]
    const a0 = edge(t, 3.79, 0), a1 = edge(t, 3.79, 3.12), e0 = edge(t, 4.73, 3.04), e1 = edge(v, 4.73, 3.04)
    tube(a0, a1, .135, '#fff3d1', 5, 7)
    tube(a1, ap, .078, '#d8b381', 5, 6)
    tri(e0, e1, tip, j % 2 ? '#cb6849' : '#a9442f', 0, upVec)
    tube(e0, tip, .078, '#e39067', 0, 5)
    tube(e0, e1, .143, '#793b27', 5, 6)
    obstacle(a0[0], a0[2], .28, .28, 3.33, 'Gazebo post', .16)
    if (j % 2 === 1) {
      const s = edge(t, 3.63, .69), d = edge(v, 3.63, .69)
      tube(s, d, .235, '#9d5d3b', 12, 6)
      barrier([s[0], s[2]], [d[0], d[2]], .83, 'Pavilion bench', .21)
    }
  }
  tube(cp(a, -.68), cp(a, .196), 4.18, '#e6dabf', 5, 8)
  tube(cp(a, 5.23), cp(a, 5.68), .137, '#ffc471', 8, 8, .04)
  trace(circlePoints(a, 4.67, 4.67, 8, ang), '#cc7554')
  addLightHead(x, 2.95, z, 1, .74, .43, 12, .74, 1, 1.68)
  levelBase = prev
}
function ektaGardens() {
  // A woodland margin on the Shopping Complex side and finer planting toward the guest lawn.
  const g = [[364, 128], [385, 130], [407, 135.5], [429, 139.7], [451, 144.2], [467, 141], [476, 137.4], [489, 126], [501, 112], [514, 104], [529, 112]]
  const lawn = [[368, 116], [421, 127], [462, 137], [471, 154], [439, 180], [385, 182], [362, 170]]
  fields.push({ poly: lawn, col: '#628949', type: 'lawn' })
  setName([419, 151], 'Ekta Udyan • Shopping Complex garden', 'Ekta Udyan', 1.55)
  districtLabels.push([[516, 120], 'Visitors’ garden', 2.47])
  for (const pt of g) reserve(...pt, 9)
  for (let pt of [[386, 157], [411, 157], [432, 154], [453, 149], [494, 124], [516, 121]]) reserve(...pt, 16.42)
  flowerPath([[357, 135], g[0], g[1], g[2], g[3], g[4], [468, 138.8], [474, 132.4]], 3.85, '#e0b295', 3, .108)
  flowerPath([[484.7, 126.9], [499, 112.6], [514, 104], [529, 112], [537, 114]], 3.43, '#e1b498', 3, .109)
  flowerPath([[373, 129], [378, 146], [392, 159], [409, 166], [424, 163], [435, 153], [444, 143]], 3.27)
  flowerPath([[393, 159], [397, 149], [403, 142], [413, 136.6]], 2.55)
  flowerPath([[402, 157], [416, 152], [435, 153], [448, 156], [463, 147], [468, 139]], 2.6)
  gardenCircle(418, 152, 3.21)
  flowerRosette(386, 143, '#ac5846', 1.15, .3)
  flowerRosette(430, 146.3, '#829438', .85, .9)
  parkSign([370.4, 134.42], 2.96, 'EKTA UDYAN', 'एकता उद्यान', 4.67)
  const random = stableRand(418, 141, 65)
  for (let i = 0; i < 21; i++) {
    const x = 369 + 4.12 * i
    parkTree([x, 118 + .218 * (x - 369) + random() * 2.2], .91 + random() * .37)
    if (i < 17) parkTree([x, 172 + 5.59 * S(i * .22) + random() * 2], 1 + random() * .35)
  }
  for (let i = 0; i < 11; i++)parkTree([364 + random() * 7, 136 + i * 3.96], .81 + random() * .29)
  for (const pt of [[381, 151], [391, 138], [403, 157], [416, 141], [437, 160], [451, 150], [461, 157], [481, 120], [493, 111], [501, 104], [513, 96], [526, 102], [530, 131], [516, 135], [508, 133], [488, 145]]) parkTree(pt, .95)
  for (let j = 1; j <= 4; j++) {
    const [x, z] = g[j]
    bench(x, z - 3.6, .21); smallLamp([x + 4, z - 2.39])
    hedge([x - 7, z - 5.45], [x + 8, z - 2.36], .72, .62, true)
  }
  for (const t of [[378, 139], [387, 158], [401, 145], [418, 159], [437, 146], [452, 160], [466, 135], [494, 115], [506, 104], [518, 110]]) smallLamp(t)
  // Leave the main flag-side meadow open, with a tree-lined verge.
  for (let j = 0; j < 13; j++) {
    const x = 355 + j * 8.81
    parkTree([x, 87 + .185 * (x - 355)], .97)
    if (j < 10) parkTree([469 + j * 7.5, 115 - j * 6.57], 1.13)
  }
  for (let j = 0; j < 4; j++)for (let k = 0; k < 5; k++) {
    let x = 387 + k * 15.3 + j * 3.1, z = 55 + j * 9.68 + k * 1.9
    if (spotOK(x, z, 2.3)) bush(x, z, .7 + random() * .61)
  }
  // Small square ornamental pool and red octagonal gazebo beside Visitors' Hostel.
  let basin = localPlan(499, 126, -.76), pool = cornersAt(basin, 0, 0, 12, 10.6)
  const old = levelBase; levelBase = terrainAt(499, 126)
  plinth(pool, -.96, .29, '#67a2a1', 0, '#b8b09a')
  trace(pool, '#77b4bd')
  perimeter(pool, .45, 'Garden pool', .21)
  for (let i = 0; i < 4; i++)strip(pool[i], pool[(i + 1) % 4], .56, .353, '#ebdfcc', 5, 1.76)
  chunk(499, 126); tube([499, .28, 126], [499, .8, 126], .84, '#e0d7b9', 5, 14, .37)
  for (let i = 0; i < 4; i++)oval(499, 126, 1.24 + i * .63, 1 + i * .63, .053, '#c1e8df', .301)
  levelBase = old
  summerHouse(517.8, 119.5, .04)
  flowerPath([[506, 108.8], [514.7, 116.6]], 2.33)
  flowerPath([[521.3, 122.4], [525.4, 126.1]], 2.73)
  for (let j = 0; j < 8; j++)bush(...basin(-5.5 + j * 1.56, 6.23), 1.31, j % 2 === 0)
}
function roadsideMarket() {
  const face = PI * .5 - .247, metal = '#343f47', milk = '#fff3da'
  const random = stableRand(998, 110, 963)
  // Small irregular plots, sheet roofs and a continuous service strip opposite the arch.
  const shops = [
    [-66, 7.8, 78.7, 6.3, 3.94, '#cf845e', '#564841', 'GENERAL STORE', 'किराना'],
    [-56.9, 7.7, 79, 7.2, 3.28, '#bcb3a0', '#255878', 'PHOTOCOPY', 'PRINT   •   STATIONERY'],
    [-43, 8.6, 78.7, 8.1, 4.28, '#ddbb84', '#377360', 'FRESH JUICE', 'फल एवं जूस'],
    [-33.3, 9.2, 78.9, 6.3, 3.57, '#ffdda4', '#a23625', 'चाय  •  पोहा', 'TEA   &   SNACKS'],
    [-21, 6.6, 79.4, 8.2, 3.96, '#f4ca91', '#385077', 'CYCLE REPAIR', 'साइकिल रिपेयर'],
    [-13, 8.3, 78.6, 7.1, 4.43, '#a1b5ae', '#973727', 'BHOJ ANALAYA', 'भोजनालय'],
    [-2.3, 8.7, 78.63, 2.83, 4.21, '#f7f1db', '#0f7185', 'AANJANEYA DENTAL CARE', 'DENTAL CLINIC'],
    [9.7, 7.6, 80.4, 6.3, 3.57, '#dab99c', '#ce4636', 'SNACKS', 'नाश्ता'],
    [20.8, 6.4, 78.4, 8.3, 4.02, '#d3caac', '#304977', 'MOBILE REPAIR', 'मोबाइल'],
    [28, 7.2, 79, 7.6, 3.62, '#f2cb9b', '#7b3736', 'TEA POINT', 'चाय और समोसा'],
    [42, 8.5, 78.2, 4.24, 3.68, '#b2c9c4', '#336653', 'FRUIT MARKET', 'फल भंडार'],
    [57.5, 8.23, 80.22, 7.1, 4.28, '#e9b293', '#a23a1e', 'HARDWARE', 'हार्डवेयर'],
    [73, 10.23, 80.5, 9.2, 3.83, '#d6cab3', '#41586c', 'AUTO SERVICE', 'वर्कशॉप']
  ]
  for (let i = 0; i < shops.length; i++) {
    let [z, w, u, d, h, clay, accent, name, tag] = shops[i], xy = outside(u, z), f = geoFrame(...xy, face), p = (x, v) => flat(f, x, v)
    const b = (x, v, y, W, D, H, c, m = 5) => box(...f(x, v, y), W, H, D, c, m, face)
    const q = cornersAt(p, 0, -d / 2, w, d)
    trace(q, '#d9c4a3', 0, '#fff4ce')
    perimeter(q, h, 'Main Gate shops')
    chunk(...xy); floorArea(xy, w * .49, .49)
    b(0, -d * .5 - .28, h * .5 - .1, w, d - .56, h + .26, clay)
    b(0, -.06, .121, w + .121, 2.22, .282, '#a5a39a')
    b(0, -.51, h * .39, w - .56, .085, h * .79, '#302e29', 0)
    for (let side of [-1, 1]) b(side * (w * .5 - .175), -.12, h * .48, .32, .97, h * .98, clay)
    let roof = i % 4 === 2 ? '#95604f' : i % 3 === 1 ? '#80919e' : '#c4c5ba'
    b(0, -d * .5 + .14, h, w + .32, d + .72, .159, roof, 8)
    for (let x = -w / 2; x <= w / 2; x += .435)b(x, -d * .5 + .14, h + .091, .034, d + .72, .051, roof, 8)
    if (i === 6 || i === 4) {
      b(0, -.356, 1.47, w - .76, .12, 2.31, '#628189', 9)
      for (let j = -2; j <= 2; j++)b(j * w * .171, -.21, 1.46, .081, .18, 2.48, '#eee9db', 8)
      b(0, -.18, .58, w - .76, .12, .66, milk)
    } else if (i === 1 || i === 8 || i === 11) {
      for (let j = 0; j < 18; j++)b(-w * .205, -.054, .39 + j * .118, .496 * w, .067, .113, j % 2 ? '#919ea2' : '#7b898a', 8)
    } else {
      b(-.184 * w, .03, .71, .477 * w, .76, .92, accent, 5)
      b(-.184 * w, .03, 1.18, .489 * w, .85, .093, '#e5ce9c', 8)
      for (let k = 0; k < 7; k++)b((-.37 + k * .062) * w, .27, 1.33, .236, .24, .21 + random() * .22, ['#c65843', '#e8ab31', '#739558', '#cecbb4'][k % 4], 0)
      for (let k = 0; k < 5; k++)b(w * .301, -.31, .55 + k * .33, w * .203, .36, .105, '#aa8057', 12)
    }
    const y = h - .56
    b(0, .154, y, w + .07, .18, .951, metal, 8)
    signPanel(f(0, .26, y), w - .06, .92, face, tileText(name, accent, milk, tag, (w - .06) / .92))
    if (i % 4 !== 0) {
      const rise = y - .51, reach = 1.48 + random() * .77
      for (let j = 0; j < 14; j++) {
        const x = w * (j / 14 - .5), end = x + w / 14 + .001, c = j % 2 ? accent : '#efe1b5'
        quad(f(x, .17, rise), f(end, .17, rise), f(end, reach, rise - .35), f(x, reach, rise - .35), c, 0, 1, 1, [0, 1, 0])
        b((x + end) * .5, reach, rise - .45, end - x, .044, .21, c, 0)
      }
      for (let s of [-1, 1]) {
        let x = (w * .5 - .23) * s; tube(f(x, reach, .02), f(x, reach, rise - .31), .041, metal, 8, 5)
        obstacle(...p(x, reach), .115, .115, h - .7, 'Awning post', .075)
      }
    }
    b(0, .21, y - .62, 1.65, .107, .06, '#fff3bf', 13)
    localLamp(p(0, .77), y - .77, 1, .77, .43, 10, .76, 0, 1.4)
  }
  // Wheeled vendor carts, sun canopies, stacked jars and tea urns.
  for (let [i, z] of [-51, -27.85, -8.15, 4.91, 15.64, 35.97, 50.8].entries()) {
    const xy = outside(73.8 + i % 2 * .2, z), a = face + .07 * S(i * 1.8), f = geoFrame(...xy, a)
    const c = ['#ce422b', '#2b8877', '#d78526', '#2b699c'][i % 4]
    chunk(...xy); floorArea(xy, 1.76, .61)
    barrier(flat(f, -.91, 0), flat(f, .91, 0), 2.41, 'Vendor cart', .66)
    for (let s of [-1, 1]) for (let j of [-1, 1]) {
      let x = s * .88, v = j * .52
      tube(f(x, v - .047, .395), f(x, v + .05, .395), .333, '#222733', 8, 12)
      tube(f(x, v - .059, .395), f(x, v + .064, .395), .27, '#9b9488', 8, 12)
      tube(f(x, v, .81), f(x, v, 2.3), .031, metal, 8, 5)
    }
    box(...f(0, 0, .75), 2.39, .53, 1.18, c, 5, a)
    box(...f(0, 0, 1.061), 2.47, .113, 1.27, '#d2b990', 12, a)
    const top = f(0, 0, 2.82), pp = t => f(1.69 * C(t), 1.054 * S(t), 2.26)
    for (let k = 0; k < 10; k++) {
      const m = pp(k * TAU / 10), n = pp((k + 1) * TAU / 10), col = k % 2 ? c : '#fff7d9'
      tri(m, n, top, col, 0, upVec); quad(m, n, [n[0], 2.111, n[2]], [m[0], 2.111, m[2]], col, 0)
    }
    for (let j = -3; j <= 3; j++) {
      let x = j * .297
      tube(f(x, .031, 1.12), f(x, .031, 1.38), .129, j < 0 ? '#cc7034' : '#a8bd8d', 5, 7)
      tube(f(x, .031, 1.37), f(x, .031, 1.41), .133, milk, 8, 7)
    }
    tube(f(-.72, -.4, 1.11), f(-.72, -.4, 1.69), .224, '#ced1c2', 8, 10)
    tube(f(-.72, -.4, 1.69), f(-.72, -.4, 1.74), .23, metal, 8, 10)
  }
  for (let [k, z] of [-60, -36, -17, 22, 27, 65].entries()) {
    const p = outside(70.54, z), a = -.247 + .12 * S(z)
    chunk(...p); compactCar(geoFrame(...p, a), a, ['#ebe8dd', '#902c2a', '#566f86'][k % 3])
  }
  for (let v of [-73, -50, -25.6, -6.98, 16.85, 35.28, 49, 67, 82]) parkTree(outside(76.25, v), .98)
  for (let v of [-41, -28, 31, 45]) parkTree(outside(40, v), .82)
  setName(outside(78, -6), 'Main Gate market • Bhouri', 'Gate shops', 1.74)
}
{
  const savedSeed = seed
  // Build these first so later procedural planting respects paths and doors.
  seed = 220612
  buildSkywalk()
  openStage()
  indoorHall()
  satyavatika()
  ektaGardens()
  for (let [u, z] of [[-231, -80], [-220, -80], [-212, -62], [-195, -62], [-182, -60], [-174, -54], [-160, -77], [-149, -70], [-142, -77], [-136, -67], [-123, -72], [-116, -76], [-152, -94], [-125, -97], [-154, -52], [-183, -34], [-185, -8], [-197, -24], [-211, -17], [-189, -48], [-167, -13], [-67, -62], [16, -34], [24, -32], [63, -48], [71, -48], [119, -53]]) parkTree(acad(u, z), .88)
  roadsideMarket()
  levelBase = null
  seed = savedSeed
}


function stableRand(x, z, salt = 1) {
  let n = Math.imul(Math.floor(x * 99), 97561) ^ Math.imul(Math.floor(z * 113), 67759) ^ salt
  return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296 }
}


function tree(x, z, s = 1, decor = false, avenue = false) {
  let y = groundY(x, z), sz = (.82 + rnd() * .48) * s, h = sz * (avenue ? 6.57 : 7.33), w = (2.94 + rnd() * 2.28) * sz
  if (inSkyArea(x, z) && corridorSpans.length && stairBelow(x, z, 3.25)) { h *= .83; w = Math.min(w, 2.08) }
  let k = rnd(), kind = k < .035 ? 19 : k < .058 ? 20 : k < .45 ? 16 : k < .73 ? 17 : 18
  if (avenue && x < 0) kind = choose([16, 17, 17, 18])
  if (avenue && w > 4.75) w = Math.min(6.72, 4.75 + (w - 4.75) * .83)
  chunk(x, z)
  let a0 = rnd() * TAU, lean = (rnd() - .5) * .58
  let r = .145 * sz + (rnd() * .063)
  const skipTree=clearPatch271(x,z)
  if (!decor&&!skipTree) { obstacle(x, z, r * 2.1, r * 2.1, h * .54, 'Tree', r * 1.19); trees.push({ x, z }); floorArea([x, z], w * 1.02, .53); floorArea([x, z], .94, .42) }
  let sparse = avenue && rnd() < .29, bcount = avenue ? (sparse ? 7 : 5) : 3
  const clr = choose(['#fff7e1', '#eff3d9', '#eee9d5', '#f5efdb', '#ffffed'])
  // Isolate botanical variation from the deterministic planting plan.
  for (let i = 0; i < 5 * bcount; i++)rnd()
  if(skipTree)return
  const random = stableRand(x, z, 557)
  const bark = chooseTone(['#a4a29e', '#888786', '#b4afa9', '#b7aca0'])
  function chooseTone(a) { return a[Math.floor(random() * a.length)] }
  const at = (dx, b, dz) => [x + dx + lean * b * .22, y + b, z + dz + lean * b * .135]
  let axis = at(lean * .65, h * (.246 + .13 * random()), .13 * lean)
  tube(at(0, -.17, 0), axis, r * 1.29, bark, 12, avenue ? 8 : 5, r * .91, false)
  const crown = at(lean * .7, h * .79, .14)
  tube(axis, crown, r * .94, bark, 12, 5, r * .17, false)
  if (avenue) {
    for (let j = 0; j < 4; j++) {
      const a = a0 + j * 1.59, b = (1.7 + random()) * r
      tube(at(b * C(a), -.048, b * S(a)), at(.016, h * .08, .025), r * .43, bark, 12, 4, r * .54, false)
    }
  }
  function cluster(P, u, v, a, tilt, id, shade) {
    let tx = P[0], ty = P[1], tz = P[2], dx = u * C(a), dz = u * S(a), mx = tilt * S(a), mz = -tilt * C(a)
    let pt = (side, t) => [tx + dx * side + mx * t, ty + v * t, tz + dz * side + mz * t]
    let col = rgb(clr).map(t => clamp(t * shade, 0, 1)), n = uni([-S(a) * .57, .84, C(a) * .57])
    quad(pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1), col, id, 1, 1, n)
  }
  let broad = random() < .49
  w *= avenue ? (broad ? 1.29 : 1.1) : 1.15
  h *= broad ? .943 : 1.14
  for (let i = 0; i < bcount; i++) {
    let a = a0 + i * 2.39 + .47 * random(), X = C(a), Z = S(a), len = w * (.448 + random() * .35)
    let Y = h * (broad ? .653 + .247 * random() : .618 + .34 * random()), side = (random() - .5) * 1.12
    let root = [axis[0], axis[1] + .08, axis[2]], mid = at(X * len * .49 - Z * side, Y * (.705 + .11 * random()), Z * len * .49 + X * side)
    let tip = at(X * len, Y, Z * len)
    tube(root, mid, r * (.446 + random() * .21), bark, 12, avenue ? 5 : 4, r * .308, false)
    tube(mid, tip, r * .36, bark, 12, 4, .024, false, true)
    let u = ((sparse ? .32 : .48) + random() * .238) * w, v = Math.min(((sparse ? .121 : .185) + .108 * random()) * h, Math.max(1, Y - 2.64))
    let tone = .79 + random() * .23
    cluster(tip, u, v, a, .43 + random() * .86, kind, tone)
    cluster(tip, u * .88, v * 1.02, a + 1.55, -.52 - random() * .63, kind, tone)
    if (avenue) {
      cluster(tip, u * .91, v * .41, a + .73, u * .72, kind, tone * .85)
      for (let q of [-1, 1]) {
        let s = q * u * (.38 + .27 * random()), reach = len * (.66 + random() * .33)
        let fork = at(X * reach - Z * s, Y + v * (random() - .63), Z * reach + X * s)
        tube(mid, fork, r * .219, bark, 12, 4, .009, false, true)
        cluster(fork, u * .649, v * .75, a + q * 1.233 + random(), q * v * .28, random() > .6 ? 16 : kind, tone)
      }
    }
  }
  // Upper sprays bridge the branch gaps when looking down from balconies or on the map.
  for (let j = 0; j < (avenue ? 5 : 4); j++) {
    let a = a0 + 2.399 * j, reach = w * (.207 + random() * .236)
    let p = at(C(a) * reach, h * (.904 + .084 * random()), S(a) * reach)
    cluster(p, w * (.604 + random() * .135), h * .117, a + 1.57, w * .672, kind, .893 + .231 * random())
  }
  for (let i = 0; i < 3; i++)cluster(at(lean * .34, h * (.885 + i * .068), 0), w * (sparse ? .61 : .74), h * (sparse ? .2 : .274), a0 + i * 1.05, (i - 1) * w * .36, kind, 1.12)
}


function localLamp([x, z], h, ...args) { addLightHead(x, h, z, ...args) }
function addLightHead(x, localH, z, r = 1.0, g = .82, b = .52, range = 26, intensity = 1.0, kind = 1, glowSize = 1.9) {
  const y = (levelBase ?? terrainAt(x, z)) + localH
  if (allLights.some(l => Math.abs(l.x - x) < 1.2 && Math.abs(l.z - z) < 1.2 && Math.abs(l.y - y) < 1.2)) return
  allLights.push({ x, y, z, r, g, b, range, intensity, kind, glowSize })
}
function lightHeadMesh(x, y, z, dir, armLen = 1.95, poleH = 6.85) {
  const v = (d, h) => [x + C(dir) * d, y + h, z + S(dir) * d], tint = '#d9d9ce'
  tube(v(0, 0), v(0, .31), .185, '#7a756b', 5, 8)
  tube(v(0, .3), v(0, poleH), .098, tint, 8, 7, .056)
  tube(v(0, poleH - .03), v(0, poleH + .17), .072, tint, 8, 7, .016)
  for (let k = 0; k < 4; k++) {
    let arm = t => v(armLen * t, poleH - .42 + .15 * S(t * PI) - .02 * t)
    tube(arm(k / 4), arm((k + 1) / 4), .046, tint, 8, 5, .044, false)
  }
  box(...v(armLen + .05, poleH - .43), .68, .095, .26, '#50575a', 8, dir)
  box(...v(armLen + .05, poleH - .485), .56, .045, .24, '#fff2cb', 13, dir)
  addLightHead(x + C(dir) * (armLen + .05), poleH - .52, z + S(dir) * (armLen + .05), 1.0, .82, .50, 27, 1.05, 1, 2.05)
}
function lamp(x, z, dir) {
  chunk(x, z); let y = groundY(x, z)
  if (dir === undefined) { let p = roadPt(x, z); dir = p ? Math.atan2(p[1] - z, p[0] - x) : 0 }
  lightHeadMesh(x, y, z, dir, 1.97, 6.86)
  obstacle(x, z, .24, .24, 6.96, 'Lamp', .119); lamps.push({ x, z })
}
function bench(px, pz, theta, twin = false) {
  let f = geoFrame(px, pz, theta), iron = '#242824'
  let cs = twin ? [-1.32, 1.32] : [0]
  for (let c of cs) for (let u of [-.96, 0, .96]) for (let v of [-.42, 0, .42]) {
    let [x, z] = flat(f, c + u, v)
    if (nearby(x, z).some(o => o.L && roadDist(x, z, o) < o.w + .45)) return
  }
  let y = groundY(px, pz) + .052
  chunk(px, pz)
  let at = (u, z, h) => f(u, z, y + h)
  for (let c of cs) {
    for (let i = 0; i < 4; i++) {
      box(...at(c, .196 - i * .121, .463), 1.92, .049, .105, i % 2 ? '#b77c49' : '#a16b3f', 0, theta)
      box(...at(c, -.24 - i * .039, .597 + i * .126), 1.92, .102, .058, i % 2 ? '#995d33' : '#b57946', 0, theta)
    }
    for (let s of [-.796, .796]) {
      for (let t of [.19, -.195]) tube(at(c + s, t * 1.25, .02), at(c + s, t, .462), .037, iron, 8, 6)
      tube(at(c + s, .2, .434), at(c + s, .2, .72), .028, iron, 8, 6)
      tube(at(c + s, .2, .72), at(c + s, -.318, .72), .027, iron, 8, 6)
      tube(at(c + s, -.218, .393), at(c + s, -.41, 1.015), .034, iron, 8, 6)
    }
    let p = flat(f, c - .87, 0), q = flat(f, c + .87, 0)
    if (spotOK(...p) && spotOK(...q)) barrier(p, q, 1, 'Bench', .286)
    floorArea(flat(f, c, 0), 1.31, .47)
    const sc = flat(f, c, -.02)
    benches.push({ x: sc[0], z: sc[1], y: terrainAt(sc[0], sc[1]) + .052 + .48, yaw: angle(theta + PI), name: 'Campus bench' })
  }
}
function masonry(a, b, h = .91) {
  let X = b[0] - a[0], Z = b[1] - a[1], l = hypot(X, Z)
  if (l < .73) return
  const n = Math.ceil(l / 3.5), angle = Math.atan2(Z, X), f = geoFrame(...a, angle)
  for (let j = 0; j < n; j++) {
    let u = j * l / n, v = (j + 1) * l / n, p = flat(f, u, 0), q = flat(f, v, 0)
    if ([p, q].some(([x, z]) => nearby(x, z).some(o => o.L && roadDist(x, z, o) < o.w + .26 || o.kind && o.kind !== 'Stone wall' && separation(x, z, o) < .31))) continue
    chunk(...p)
    const point = (x, s, v) => { let [a, b] = flat(f, x, s); return [a, groundY(a, b) + v, b] }
    for (let s of [-.174, .174]) {
      quad(point(u, s, -.04), point(v, s, -.04), point(v, s, h), point(u, s, h), '#ddd6c9', 39, (v - u) / 1.43, h / 1.45, [-S(angle) * Math.sign(s), 0, C(angle) * Math.sign(s)])
    }
    quad(point(u, .199, h), point(v, .199, h), point(v, -.199, h), point(u, -.199, h), '#827467', 5, 1, 1, upVec)
    for (let k of [u, v]) quad(point(k, .174, -.02), point(k, -.174, -.02), point(k, -.174, h), point(k, .174, h), '#564b41', 5)
    barrier(p, q, h, 'Stone wall', .176)
  }
}



// Road projection and shortest paths share the extracted centre lines.
