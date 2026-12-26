await loadingBreak('Building campus landmarks',.37)
function geoFrame(x, z, a) {
  let co = C(a), si = S(a)
  return (u, v, y = 0) => [x + co * u - si * v, y, z + si * u + co * v]
}
function flat(f, u, v) { let [x, , z] = f(u, v, 0); return [x, z] }
function linePath(a, b, w = 1.9, tex = 3, col = '#f5f0dc', y = .033) {
  let l = dist2(a, b)
  if (l < .2) return
  chunk(...a); strip(a, b, w, y, col, tex, 2.65)
}
function dist2(a, b) { return hypot(a[0] - b[0], a[1] - b[1]) }
function rectAt(f, x, z, w, d, y, col, tex = 0) {
  quad(f(x - w * .5, z + d * .5, y), f(x + w * .5, z + d * .5, y), f(x + w * .5, z - d * .5, y), f(x - w * .5, z - d * .5, y), col, tex, w / 2.6, d / 2.6, [0, 1, 0])
}
function hedge(a, b, w = .56, h = .77, flowers = false) {
  const l = dist2(a, b); if (l < .25) return
  let n = Math.max(1, Math.ceil(l / 5)), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, dir = Math.atan2(b[1] - a[1], b[0] - a[0]), f = geoFrame(x, z, dir)
  chunk(x, z)
  for (let [t, d] of [[-l / 2, -1], [l / 2, 1]]) {
    let p = flat(f, t, 0), y = groundY(...p)
    quad(f(t, -w / 2, y), f(t, w / 2, y), f(t, w / 2, y + h), f(t, -w / 2, y + h), '#e2e6c8', 35, .68, .9, [C(dir) * d, 0, S(dir) * d])
  }
  for (let i = 0; i < n; i++) {
    let s = l * (i / n - .5), t = l * ((i + 1) / n - .5)
    function v(k, b, r) { let [x, y, z] = f(k, b, 0); return [x, groundY(x, z) + r, z] }
    for (let side of [-1, 1]) {
      let d = w * .5 * side
      quad(v(s, d, -.035), v(t, d, -.035), v(t, d, h * 1.1), v(s, d, h * 1.1), '#eeecc2', flowers ? 22 : 21, (t - s) / 1.44, 1, [-S(dir) * side, .48, C(dir) * side])
    }
    quad(v(s, w * .48, h * .89), v(t, w * .48, h * .89), v(t, -w * .48, h * .89), v(s, -w * .48, h * .89), '#e8eba4', 35, (t - s) / 1.42, .8, upVec)
    floorArea(flat(f, (s + t) / 2, 0), Math.min(2.4, (t - s) * .54 + .5), .29)
  }
}
function bush(x, z, sz = 1, flowers = false) {
  if(clearPatch271(x,z))return
  let y = groundY(x, z) - .03
  chunk(x, z)
  for (let j = 0; j < 4; j++) {
    let a = .785 * j, dx = C(a) * sz * .65, dz = S(a) * sz * .65
    quad([x - dx, y, z - dz], [x + dx, y, z + dz], [x + dx, y + sz * 1.07, z + dz], [x - dx, y + sz * 1.07, z - dz], flowers ? '#fff6e5' : '#ddeeb5', flowers ? 19 : 17, 1, 1, upVec)
  }
  floorArea([x, z], sz * .93, .44)
}
// Neatly trimmed square/rectangular box hedge surrounding a footpath tree (IISERB avenue style).
function squareTreeBush(x, z, w = 1.46, d = 1.24, h = .72, dir = 0) {
  if(clearPatch271(x,z))return
  const f = geoFrame(x, z, dir), y = groundY(x, z) + .03
  chunk(x, z)
  // Subtle recessed soil/planter base border on the brick footpath
  box(...f(0, 0, y + .035), w + .09, .07, d + .09, '#493729', 5, dir)
  // Main dense trimmed box hedge body
  const hw = w * .5, hd = d * .5, ch = h * .86
  const c = (u, v, yy) => f(u, v, y + yy)
  for (let [a, b, n] of [
    [[-hw, hd], [hw, hd], [-S(dir), .28, C(dir)]],
    [[hw, hd], [hw, -hd], [C(dir), .28, S(dir)]],
    [[hw, -hd], [-hw, -hd], [S(dir), .28, -C(dir)]],
    [[-hw, -hd], [-hw, hd], [-C(dir), .28, -S(dir)]]
  ]) {
    const len = dist2(a, b)
    quad(c(a[0], a[1], .02), c(b[0], b[1], .02), c(b[0], b[1], ch), c(a[0], a[1], ch), '#e5f0ae', 21, len / 1.18, .92, uni(n))
  }
  quad(c(-hw, hd, ch), c(hw, hd, ch), c(hw, -hd, ch), c(-hw, -hd, ch), '#e9f3a8', 35, w / 1.15, d / 1.15, upVec)
  // Slightly inset plush upper trimmed crown for soft rounded box silhouette
  const iw = hw * .92, id = hd * .92, th = h
  for (let [a, b, n] of [
    [[-iw, id], [iw, id], [-S(dir), .55, C(dir)]],
    [[iw, id], [iw, -id], [C(dir), .55, S(dir)]],
    [[iw, -id], [-iw, -id], [S(dir), .55, -C(dir)]],
    [[-iw, -id], [-iw, id], [-C(dir), .55, -S(dir)]]
  ]) {
    const len = dist2(a, b)
    quad(c(a[0], a[1], ch - .02), c(b[0], b[1], ch - .02), c(b[0], b[1], th), c(a[0], a[1], th), '#edf6b4', 21, len / 1.12, .45, uni(n))
  }
  quad(c(-iw, id, th), c(iw, id, th), c(iw, -id, th), c(-iw, -id, th), '#f1f7b2', 35, w / 1.08, d / 1.08, upVec)
  floorArea([x, z], Math.max(w, d) * .68, .32)
}
function isLhcEntranceRoad(r) {
  if (r.type || r.name !== 'Academic link') return false
  const mx = r.x + r.dx * .5 - quadOrigin[0], mz = r.z + r.dz * .5 - quadOrigin[1]
  const u = mx * C(lawnAngle) + mz * S(lawnAngle), v = mz * C(lawnAngle) - mx * S(lawnAngle)
  return u > -79 && u < -62 && v > 0 && v < 49
}
function clearFront(x, z, r = 1) {
  if (nearCorridor([x, z], r) || junctionClearance(x, z)) return false
  if (reserved.some(p => hypot(x - p.x, z - p.z) < p.r + r)) return false
  if (hypot(x - gate[0], z - gate[1]) < 19) return false
  if (porches.some(p => hypot(x - p.x, z - p.z) < p.r + r)) return false
  return true
}
function customPath(a, b, pad = 1.5, tex = 3) { linePath(a, b, pad, tex, '#f7f2df', .041) }
function roadPt(x, z, r = 65) {
  let d = r, p
  for (let rd of roads) {
    let k = clamp(((x - rd.x) * rd.dx + (z - rd.z) * rd.dz) / rd.l2, 0, 1), a = rd.x + k * rd.dx, b = rd.z + k * rd.dz, v = hypot(a - x, b - z)
    if (v < d && !rd.type) { d = v; p = [a, b] }
  }
  return p
}


function stoneAndBrick() {
  let s = seed; seed = 18055
  // Red I-section pavers interlock across the full width of the footway.
  function paving(t, yellow) {
    paint(yellow ? '#8a754f' : '#75615a')
    for (let i = -1; i < 11; i++)for (let j = -1; j < 21; j++) {
      let x = i * 25.6, y = j * 12.8
      ctx.save(); ctx.translate(x, y); ctx.scale(25.6, 12.8)
      ctx.beginPath()
      let path = [[0, 0], [.23, 0], [.32, .16], [.68, .16], [.77, 0], [1, 0], [1, 1], [.77, 1], [.68, 1.16], [.32, 1.16], [.23, 1], [0, 1]]
      for (let [a, b] of path) ctx.lineTo(a, b)
      ctx.closePath(); ctx.fillStyle = yellow ? choose(['#c7ac70', '#cbb677', '#c0a267', '#caba85']) : choose(['#a97060', '#a66c5f', '#b27c6c', '#ab7366', '#97685f', '#b07d6c'])
      ctx.fill(); ctx.lineWidth = .048; ctx.strokeStyle = '#49342d91'; ctx.stroke()
      ctx.restore()
      line(x + .8, y + .8, x + 5.1, y + .8, .7, '#e9d3aeab'); line(x + 8.7, y + 2.45, x + 16.8, y + 2.45, .7, '#e9d3aeab')
    }
    speck(24); upload(t)
  }
  paving(3, false); paving(40, true)
  paint('#333432')
  for (let i = 0; i < 2; i++) {
    paint(i ? '#d9d8cf' : '#292b2c', 128 * i + 1, 0, 126, 256)
    paint(i ? '#eeeae1' : '#44433e', 128 * i + 1, 0, 3, 256)
    for (let k = 0; k < 580; k++) {
      let x = i * 128 + rnd() * 128, y = rnd() * 256
      if (k % 3 === 0) x = i * 128 + ((k % 2 === 0) ? rnd() * 8 : 128 - rnd() * 8)
      oval2(x, y, rnd() * 2.1, rnd() * 3.5, choose(['#746a598a', '#87756447', '#b3a99938']))
    }
  }
  speck(25); upload(38)
  paint('#453c38')
  for (let i = 0; i < 8; i++)for (let j = -1; j < 4; j++) {
    let x = 64 * j + 32 * (i % 2), y = 32 * i
    paint(choose(['#574d46', '#60554a', '#63554b', '#66574b', '#65584f', '#554f49']), x + 1.2, y + 1.3, 61.7, 29.5)
    paint('#9c8c7870', x + 1, y + 1, 61, 2); paint('#2e292665', x + 62, y + 3, 1.5, 28)
  }
  speck(37); upload(39)
  paint('#8e814c')
  for (let k = 0; k < 18000; k++) { let u = rnd() * 256, v = rnd() * 256; line(u, v, u + rnd() * 3 - 1.5, v - rnd() * 4, 1, choose(['#ac9a59', '#78813e', '#a99d64', '#7c734a', '#b1986d'])) } speck(25); upload(41)
  seed = s
}
stoneAndBrick()
function pavementSpan(t, pt, lo, hi, side) {
  const w = t.w, b = w + .08, limit = w + t.edge, l = hi - lo
  function layer(a, z, i, r, m, col = white) {
    quad(pt(a, z * side, .043), pt(i, z * side, .043), pt(i, r * side, .043), pt(a, r * side, .043), col, m, (i - a) / 2.5, (r - z) / 2.5, upVec)
  }
  let a = lo
  while (a < hi - .0001) {
    let start = (a + .001) % 9.25, isStripe = start < .72 && t.edge > 1.05
    let p = Math.min(hi, a + (isStripe ? .72 - start : 9.25 - start))
    if (p <= a + .0001) p += .003
    layer(a, w, p, limit, isStripe ? 40 : 3, isStripe ? white : "#ffd1c2")
    a = p
  }
}
function kerbstone(pt, j, w, l, h, dx, dz, L) {
  let [px, , pz] = pt((l + h) * .5, j * w, .1), [u, v] = inv(px, pz)
  if (hypot(px - quadOrigin[0], pz - quadOrigin[1]) < 176) { let dx = px - quadOrigin[0], dz = pz - quadOrigin[1]; if (Math.abs(dz * C(lawnAngle) - dx * S(lawnAngle) + 16.4) < 3.04 && dx * C(lawnAngle) + dz * S(lawnAngle) < -151) return }
  if (u > 1797 && Math.abs(v - 447 + .226 * (u - 1803)) < 9.5) return
  // Keep the CCD red-brick walkway crossing open seamlessly into the main road footpaths.
  {
    const cdx = px - 158.079, cdz = pz - 14.822
    const cu = -0.9509504384989552 * cdx + -0.30934327779773185 * cdz
    const cv = -0.30934327779773185 * cdx + 0.9509504384989552 * cdz
    // Keep the straight CCD red-brick boulevard open seamlessly to Campus avenue.
    if (cu > -28.0 && cu < -19.0 && cv > 22.6 && cv < 52.0) return
  }
  if (u > 1229 && u < 1304 && v > 324 && v < 377) {
    const [x, z] = D(1269, 334), a = 18 * rad
    const cross = (px - x) * C(a) + (pz - z) * S(a), along = (pz - z) * C(a) - (px - x) * S(a)
    if (Math.abs(cross) < 25 && along > 0 && along < 30) return
  }
  let a = w - .02, b = w + .157
  function side(n, m, edge = false) {
    let u = l / 1.01, v = h / 1.01, normal = edge ? [j * dz / L, 0, -j * dx / L] : upVec
    let p = pt(l, n * j, .168), q = pt(h, n * j, .168), r = pt(h, m * j, edge ? .034 : .168), s = pt(l, m * j, edge ? .034 : .168)
    for (let [point, x, y] of [[p, u, .04], [q, v, .04], [r, v, .55], [p, u, .04], [r, v, .55], [s, u, .55]]) push(point, normal, rgb('#fffefb'), x, y, 38)
  }
  side(a, b); side(a, a, true); side(b, b, true)
}


// Edge drainage, marker studs and leaf fall. All points share the pavement's curve.
function vergeDetails(t, pt, exposed) {
  if (t.type || t.edge < .8 || t.L < 15) return
  let { L, w, x, z } = t, rand = stableRand(x, z, 429 + t.v), avenue = t.name === 'Campus avenue', main = t.name === 'IISER Bhopal Road'
  const paint = (l, h, side, width, y, k) => {
    let s = side - width / 2, r = side + width / 2
    quad(pt(l, s, y), pt(h, s, y), pt(h, r, y), pt(l, r, y), k, 0, 1, 1, upVec)
  }
  const focus = (p) => { let [x, , z] = p; chunk(x, z) }
  // The entry court has a continuous stone apron.
  if (inv(x, z)[0] > 1796 && main) return
  for (let j of [-1, 1]) {
    for (let l = 8.4 + 5 * rand(); l < L - 5; l += 29 + rand() * 10) {
      let b = j * (w - .185), p = pt(l, b, 0); focus(p)
      if (!exposed(l, b) || nearby(p[0], p[2]).some(r => r !== t && r.L && roadDist(p[0], p[2], r) < r.w + .25)) continue
      paint(l - .42, l + .42, b, .312, .078, '#4d4a40')
      paint(l - .38, l + .38, b, .25, .082, '#1e2123')
      for (let n = 0; n < 10; n++)paint(l - .363 + n * .078, l - .337 + n * .078, b, .266, .086, '#80786c')
    }
    for (let i = 7; i < L - 4.3; i += 11.45) {
      let s = j * (w - .376)
      if (!exposed(i, s)) continue
      focus(pt(i, s, 0))
      if (avenue || main) {
        paint(i - .06, i + .06, s, .138, .079, '#575349')
        paint(i - .05, i + .05, s, .122, .086, '#c7b998')
        paint(i - .055, i - .019, s, .093, .093, '#efac3f')
        paint(i + .02, i + .055, s, .093, .093, '#f2efdb')
      }
      const n = avenue ? 22 : 11
      for (let m = 0; m < n; m++) {
        const r = rand(), l = i + (rand() - .5) * 9.8, d = j * (w + (r > .39 ? .26 + rand() ** 1.8 * (t.edge - .41) : -.083 - .9 * rand() ** 3))
        let y = Math.abs(d) > w ? .068 : .083
        let size = .029 + rand() * .057, c = rand() * TAU
        let X = size * C(c), Z = size * S(c), T = pt(l, d, y + .016)
        let col = ['#bc8d59', '#dcb776', '#ae8b4a', '#765835', '#91703d', '#757039'][Math.floor(rand() * 6)]
        let P = (a, b) => [T[0] + X * a - Z * b, T[1] - .012, T[2] + Z * a + X * b]
        tri(P(-1, 0), P(.18, -.45), P(.91, .056), col, 0, upVec)
        tri(P(-1, 0), P(.91, .056), P(.1, .46), col, 0, upVec)
      }
    }
  }
  // A few recessed service covers on long sections.
  if (L > 43 && rand() < .45) {
    let a = L * .46, s = (rand() - .5) * w * 1.34, [cx, , cz] = pt(a, s, 0)
    if (exposed(a, s)) {
      chunk(cx, cz)
      disk(cx, .08, cz, .383, '#747269', 0, 18); disk(cx, .084, cz, .329, '#292d2c', 0, 18); disk(cx, .088, cz, .298, '#524f48', 0, 18)
      for (let x = -.22; x < .235; x += .056) {
        let b = Math.sqrt(.26 ** 2 - x * x)
        strip([cx - b, cz + x], [cx + b, cz + x], .016, .093, '#363332', 0, 1)
      }
    }
  }
}


function pave() {
  const junctions = routeNodes.map(() => []), up = [0, 1, 0], baseCol = rgb(white)
  for (let r of roads) { junctions[r.u].push(r); junctions[r.v].push(r) }
  // Use both adjacent directions to evaluate the same centre and normal at each seam.
  function join(r, k) {
    let links = junctions[k]
    if (links.length !== 2) return null
    let b = links.find(t => t !== r)
    if (b.type !== r.type || Math.abs(b.w - r.w) > .02) return null
    const flip = (r.u === k) === (b.u === k) ? -1 : 1, X = b.dx / b.L * flip, Z = b.dz / b.L * flip
    const p = r.dx / r.L, q = r.dz / r.L, dot = clamp(p * X + q * Z, -1, 1)
    if (dot < -.28) return null
    // Bound the displacement from the survey tracing to 0.58 m and avoid folds on the inside kerb.
    let turn = Math.sqrt(2 - 2 * dot), h = Math.min(15, Math.min(b.L, r.L) * .445, 2.32 / Math.max(.06, turn))
    if (h < .56 || dot < .25 || h * (1 + dot) < (r.w + Math.max(r.edge, b.edge)) * turn * 1.12 || r.type === 2)
      return { nx: (q + Z) / (1 + dot), nz: -(p + X) / (1 + dot), miter: true, h: Math.min(2.7, .42 * r.L) }
    return { X, Z, h, turn }
  }


  // World-space UVs keep the bitumen consistent through turns, slopes and intersection caps.
  function vertex(p, kind) {
    let tex = kind === 0 ? 1 : kind === 2 ? 5 : 3, k = kind === 0 ? 5 : 3.3
    push(p, up, baseCol, p[0] / k, p[2] / k, tex)
  }
  function height(x, z, y) { return [x, groundY(x, z) + y + .005, z] }
  for (let t of roads) {
    if (['Arrival court', 'Ensemble walk', 'Lawn ramp', 'Upper walk', 'Mess walk', 'Manikarnika walk'].includes(t.name)) continue
    let { x, z, dx, dz, L, type, w, edge } = t, n1 = join(t, t.u), n2 = join(t, t.v)
    let step = (Math.abs(terrainAt(x, z) - terrainAt(x + dx, z + dz)) > .0005 || Math.abs(terrainAt(x + dx / 2, z + dz / 2) - terrainAt(x, z)) > .0001 || z < -110) ? 2.6 : 8
    if (n1?.turn > .025 || n2?.turn > .025) step = Math.min(step, 1.63)
    const N = Math.max(1, Math.ceil(L / step))
    function pt(l, side, y) {
      let u = dx / L, v = dz / L, X = x + l * u, Z = z + l * v
      let node = l < (n1?.h || 0) ? n1 : L - l < (n2?.h || 0) ? n2 : null
      if (node) {
        let dir = node === n1 ? 1 : -1, d = dir === 1 ? l : L - l, t = .5 * (1 - d / node.h)
        if (node.miter) return height(X + side * mix(v, node.nx, t * 2), Z + side * mix(-u, node.nz, t * 2), y)
        X += dir * node.h * t * t * (u - node.X); Z += dir * node.h * t * t * (v - node.Z)
        u = mix(u, node.X, t); v = mix(v, node.Z, t)
        let len = hypot(u, v); u /= len; v /= len
      }
      return height(X + side * v, Z - side * u, y)
    }


    function panel(l, h, side, width, y, tex, col) {
      let a = pt(l, side - width / 2, y), b = pt(h, side - width / 2, y), c = pt(h, side + width / 2, y), d = pt(l, side + width / 2, y)
      if (tex < 0) quad(a, b, c, d, col, 0, 1, 1, up)
      else for (let p of [a, b, c, a, c, d]) vertex(p, tex)
    }
    function exposed(l, side) {
      let [u, , v] = pt(l, side, 0)
      return !nearby(u, v).some(q => q !== t && q.L && (!q.type || q.name === 'Manikarnika walk' || q.name === 'Library forecourt' || q.name === 'Ensemble walk') && roadDist(u, v, q) < q.w + (q.type ? .95 : .06) && Math.abs((dx * q.dx + dz * q.dz) / L / q.L) < .968)
    }
    vergeDetails(t, pt, exposed)
    for (let i = 0; i < N; i++) {
      let lo = i * L / N, hi = (i + 1) * L / N; chunk(x + dx * i / N, z + dz * i / N)
      if (type) {
        panel(lo, hi, 0, w * 2, .03, type)
        if (type === 2) for (let m = lo; m < hi; m += .7)panel(m, Math.min(m + .1, hi), 0, w * 2, .036, -1, '#8b7860')
        continue
      }
      if (edge > .35) for (let j of [-1, 1]) pavementSpan(t, pt, lo, hi, j)
      if (step < 4 && w > 1.69) {
        let div = Math.ceil(w * .93)
        for (let j = 0; j < div; j++)panel(lo, hi, w * ((j + .5) * 2 / div - 1), 2 * w / div, .052, 0)
      } else panel(lo, hi, 0, w * 2, .052, 0)
      if (L > 11) for (let j of [-1, 1]) {
        let a = pt(lo, j * (w - .77), .057), b = pt(hi, j * (w - .77), .057), c = pt(hi, j * w, .057), d = pt(lo, j * w, .057)
        if (exposed((lo + hi) / 2, j * (w - .12))) for (let [v, g] of [[a, 1], [b, 1], [c, .78], [a, 1], [c, .78], [d, .78]]) push(v, up, [g, g, g], v[0] / 5, v[2] / 5, 1)
      }
      if (edge > .35 || w >= 2.6) for (let j of [-1, 1]) for (let p = lo; p < hi - 1e-4; p += 1.5) {
        let q = Math.min(hi, p + 1.5)
        if (!exposed((p + q) / 2, j * (w - .12))) continue
        if (w >= 2.4) panel(p, q, j * (w - .24), .11, .068, -1, '#f3c263')
        if (edge > .45) kerbstone(pt, j, w, p, q, dx, dz, L)
      }
      if (w >= 2.95) for (let p = Math.floor(lo / 6.4) * 6.4; p < hi; p += 6.4) {
        let from = Math.max(lo, p + .35), to = Math.min(hi, p + 3.18)
        if (to > from + .02 && exposed((from + to) / 2, 0)) panel(from, to, 0, .137, .071, -1, '#f1c46a')
      }
    }
  }
  for (let [k, a] of junctions.entries()) {
    if (!a.length || join(a[0], k)) continue
    let { x, z } = routeNodes[k]; chunk(x, z)
    let b = a.reduce((a, b) => a.w >= b.w ? a : b)
    if (['Arrival court', 'Ensemble walk', 'Lawn ramp', 'Upper walk', 'Mess walk', 'Manikarnika walk'].includes(b.name)) continue
    function cap(w, y, kind) {
      function f(t) { return height(x + w * C(t * PI / 10), z + w * S(t * PI / 10), y) }
      let p = height(x, z, y)
      for (let i = 0; i < 20; i++)for (let v of [p, f(i + 1), f(i)]) vertex(v, kind)
    }
    if (!b.type && b.edge > .35) cap(b.w + b.edge, .021, 1)
    cap(b.w, b.type ? .03 : .052, b.type)
  }
}
pave()
function boundary(loop, water = false) {
  if (water) {
    const prevBase = levelBase
    levelBase = 0
    const n = loop.length
    const outN = loop.map((p, i) => {
      const a = loop[(i - 1 + n) % n], b = loop[(i + 1) % n]
      const edgeOut = (u, v) => {
        const dx = v[0] - u[0], dz = v[1] - u[1], l = hypot(dx, dz) || 1
        let nx = dz / l, nz = -dx / l
        const mx = (u[0] + v[0]) * .5, mz = (u[1] + v[1]) * .5
        if (insidePoly(mx + nx * .45, mz + nz * .45, loop)) { nx = -nx; nz = -nz }
        return [nx, nz]
      }
      const n0 = edgeOut(a, p), n1 = edgeOut(p, b)
      let sx = n0[0] + n1[0], sz = n0[1] + n1[1], sl = hypot(sx, sz) || 1
      sx /= sl; sz /= sl
      const d = sx * n0[0] + sz * n0[1]
      const k = d > .2 ? Math.min(1.45, 1 / d) : 1
      return [sx * k, sz * k]
    })
    const upQuad = (a, b, c, d, k, m, u, v) => {
      const n = cross(sub(b, a), sub(c, a))
      if (n[1] >= 0) quad(a, b, c, d, k, m, u, v, uni(n))
      else quad(a, d, c, b, k, m, u, v, uni([-n[0], -n[1], -n[2]]))
    }
    const bankW = 4.95, rimW = .72
    const northRoadDist = (x, z) => {
      const ax = -768.4, az = -160.7, bx = -736.2, bz = -157.2, dx = bx - ax, dz = bz - az
      const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1)
      return hypot(x - ax - dx * t, z - az - dz * t)
    }
    for (let i = 0; i < n; i++) {
      const a = loop[i], b = loop[(i + 1) % n]
      const na = outN[i], nb = outN[(i + 1) % n]
      const segs = Math.max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 6))
      for (let j = 0; j < segs; j++) {
        const t0 = j / segs, t1 = (j + 1) / segs
        const p = [mix(a[0], b[0], t0), mix(a[1], b[1], t0)]
        const q = [mix(a[0], b[0], t1), mix(a[1], b[1], t1)]
        const np = [mix(na[0], nb[0], t0), mix(na[1], nb[1], t0)]
        const nq = [mix(na[0], nb[0], t1), mix(na[1], nb[1], t1)]
        chunk(...p)
        barrier(p, q, 2.3, 'Pond', .22)
        // Keep embankments neatly inside West pond road shoulder on the north curve
        const pW = clamp(Math.min(bankW, northRoadDist(...p) - 2.9), 1.35, bankW)
        const qW = clamp(Math.min(bankW, northRoadDist(...q) - 2.9), 1.35, bankW)
        const pO = [p[0] + np[0] * pW, p[1] + np[1] * pW]
        const qO = [q[0] + nq[0] * qW, q[1] + nq[1] * qW]
        const pyTop = Math.max(pondWaterY + .68, terrainAt(...pO) + .14)
        const qyTop = Math.max(pondWaterY + .68, terrainAt(...qO) + .14)
        const lSeg = hypot(q[0] - p[0], q[1] - p[1])
        // 3 stepped terracotta brick embankment tiers from submerged lip up to rim path (always proud of terrain!)
        const tiers = 3
        for (let s = 0; s < tiers; s++) {
          const f0 = s / tiers, f1 = (s + 1) / tiers
          const r0p = mix(-.08, pW, f0), r1p = mix(-.08, pW, f1)
          const r0q = mix(-.08, qW, f0), r1q = mix(-.08, qW, f1)
          const lift0 = Math.sin(f0 * Math.PI) * .28, lift1 = Math.sin(f1 * Math.PI) * .28
          const p0 = [p[0] + np[0] * r0p, mix(pondWaterY - .14, pyTop, f0) + lift0, p[1] + np[1] * r0p]
          const q0 = [q[0] + nq[0] * r0q, mix(pondWaterY - .14, qyTop, f0) + lift0, q[1] + nq[1] * r0q]
          const q1 = [q[0] + nq[0] * r1q, mix(pondWaterY - .14, qyTop, f1) + lift1, q[1] + nq[1] * r1q]
          const p1 = [p[0] + np[0] * r1p, mix(pondWaterY - .14, pyTop, f1) + lift1, p[1] + np[1] * r1p]
          upQuad(p0, q0, q1, p1, s === 0 ? '#935c49' : s === 1 ? '#ab6f58' : '#b87d65', 5, lSeg / 2.6, .85)
          if (s > 0) {
            const pL = [p0[0], p0[1] - .11, p0[2]], qL = [q0[0], q0[1] - .11, q0[2]]
            upQuad(pL, qL, q0, p0, '#7d4d3c', 5, lSeg / 2.6, .25)
          }
        }
        // Pale stone coping / rim walkway wrapping the top lip of the sunken embankment
        const pR = [pO[0] + np[0] * rimW, pO[1] + np[1] * rimW]
        const qR = [qO[0] + nq[0] * rimW, qO[1] + nq[1] * rimW]
        const pRT = Math.max(pyTop, terrainAt(...pR) + .09), qRT = Math.max(qyTop, terrainAt(...qR) + .09)
        upQuad([pO[0], pyTop + .05, pO[1]], [qO[0], qyTop + .05, qO[1]], [qR[0], qRT + .05, qR[1]], [pR[0], pRT + .05, pR[1]], '#ccc0a9', 5, lSeg / 2.4, .5)
        // Outer retaining skirt tucking neatly into the garden lawn
        upQuad([pR[0], pRT + .05, pR[1]], [qR[0], qRT + .05, qR[1]], [qR[0], qRT - .45, qR[1]], [pR[0], pRT - .45, pR[1]], '#9f9583', 5, lSeg / 2.4, .35)
      }
    }
    // Bold white stone "IISERB" embankment lettering on the west narrow waist facing Satyavatika & Hostel 8
    {
      const sA = loop[1], sB = loop[0] // south -> north = left -> right when viewed from Satyavatika / H8
      const dx = sB[0] - sA[0], dz = sB[1] - sA[1], L = hypot(dx, dz)
      const tx = dx / L, tz = dz / L
      let nx = -tz, nz = tx
      const cx = (sA[0] + sB[0]) * .5, cz = (sA[1] + sB[1]) * .5
      if (insidePoly(cx + nx * .6, cz + nz * .6, loop)) { nx = -nx; nz = -nz }
      const rStart = .42, rEnd = 4.55, yStart = pondWaterY + .30
      const yEnd = Math.max(pondWaterY + 2.15, terrainAt(cx + nx * rEnd, cz + nz * rEnd) + .16)
      const run = rEnd - rStart, rise = yEnd - yStart, sLen = hypot(run, rise)
      const uUp = [nx * run / sLen, rise / sLen, nz * run / sLen]
      const fNorm = uni(cross([tx, 0, tz], uUp))
      const signFace = fNorm[0] * (-nx) + fNorm[2] * (-nz) >= 0 ? 1 : -1
      const faceN = [fNorm[0] * signFace, fNorm[1] * signFace, fNorm[2] * signFace]
      const ptSlope = (u, v, h = 0) => [
        cx + tx * u + nx * rStart + uUp[0] * v + faceN[0] * h,
        yStart + uUp[1] * v + faceN[1] * h,
        cz + tz * u + nz * rStart + uUp[2] * v + faceN[2] * h
      ]
      chunk(cx, cz)
      // Smooth flat terracotta slab apron backing the white stone IISERB letters
      const padHalf = 7.9, padTop = sLen + .15
      upQuad(ptSlope(-padHalf, -.25, .28), ptSlope(padHalf, -.25, .28), ptSlope(padHalf, padTop, .28), ptSlope(-padHalf, padTop, .28), '#a96b54', 5, 6, 2)
      // Subtle front concrete ledge right at waterline beneath IISERB
      box(cx + nx * .2, pondWaterY + .16, cz + nz * .2, padHalf * 2 + .4, .38, .72, '#c4b8a2', 5, Math.atan2(tz, tx))
      const glyphs = {
        I: [[.36, 0, .64, 1], [.16, .84, .84, 1], [.16, 0, .84, .16]],
        S: [[.12, .84, .88, 1], [.12, .43, .88, .58], [.12, 0, .88, .16], [.12, .43, .34, 1], [.66, 0, .88, .58]],
        E: [[.12, 0, .34, 1], [.12, .84, .88, 1], [.12, .43, .78, .58], [.12, 0, .88, .16]],
        R: [[.12, 0, .34, 1], [.12, .84, .86, 1], [.12, .44, .86, .59], [.64, .44, .86, 1], [.46, .22, .70, .48], [.62, 0, .86, .26]],
        B: [[.12, 0, .34, 1], [.12, .84, .80, 1], [.12, .43, .82, .58], [.12, 0, .82, .16], [.62, .54, .84, .92], [.64, .08, .86, .48]]
      }
      const word = 'IISERB', cw = 1.72, gap = .46, ch = 2.65, totalW = word.length * cw + (word.length - 1) * gap
      const v0 = (sLen - ch) * .5 + .14
      const strokeBox = (u0, w0, u1, w1) => {
        const h0 = .28, h1 = .52
        const b0 = ptSlope(u0, w0, h0), b1 = ptSlope(u1, w0, h0), b2 = ptSlope(u1, w1, h0), b3 = ptSlope(u0, w1, h0)
        const t0 = ptSlope(u0, w0, h1), t1 = ptSlope(u1, w0, h1), t2 = ptSlope(u1, w1, h1), t3 = ptSlope(u0, w1, h1)
        quad(t0, t1, t2, t3, '#f9f9f5', 5, 1, 1, faceN)
        quad(b0, b1, t1, t0, '#d9d8cf', 5, 1, 1)
        quad(b1, b2, t2, t1, '#d9d8cf', 5, 1, 1)
        quad(b2, b3, t3, t2, '#d9d8cf', 5, 1, 1)
        quad(b3, b0, t0, t3, '#d9d8cf', 5, 1, 1)
      }
      for (let i = 0; i < word.length; i++) {
        const ox = -totalW * .5 + i * (cw + gap)
        for (const [x0, y0, x1, y1] of glyphs[word[i]]) {
          strokeBox(ox + x0 * cw, v0 + y0 * ch, ox + x1 * cw, v0 + y1 * ch)
        }
      }
    }
    // Stepped concrete spillway / weir at the north end of the pond (steps cascading south into the water!)
    {
      const wx = -756.3, wz = -153.2, yaw = -.08
      chunk(wx, wz)
      const f = geoFrame(wx, wz, yaw)
      // Crest weir beam + 3 descending spillway steps facing +z (into the pond) + twin concrete abutment walls
      box(...f(0, 0, pondWaterY + .55), 6.9, 1.35, .86, '#ccc7ba', 5, yaw)
      for (let k = 0; k < 3; k++) {
        box(...f(0, .74 + k * .70, pondWaterY + .42 - k * .22), 6.2, .32, .68, k % 2 ? '#b4afa3' : '#c0bbb0', 5, yaw)
      }
      for (const sx of [-3.45, 3.45]) {
        box(...f(sx, 1.05, pondWaterY + .52), .48, 1.48, 3.1, '#bbb6aa', 5, yaw)
      }
    }
    levelBase = prevBase
    return
  }
  for (let i = 0; i < loop.length; i++) {
    let a = loop[i], b = loop[(i + 1) % loop.length], n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 9)
    const loc = k => [mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]
    for (let j = 0; j < n; j++) {
      let p = loc(j), q = loc(j + 1), base = groundY(...p), top = groundY(...q)
      if (i === 25) continue // keep the forecourt open between the two return walls
      chunk(...p)
      barrier(p, q, 2.3, 'Campus edge', .24)
      let dx = q[0] - p[0], dz = q[1] - p[1], l = hypot(dx, dz), a = Math.atan2(dz, dx)
      let mid = (base + top) * .5, h = 2.28 + Math.abs(base - top)
      box(p[0] + dx / 2, mid + 1.06, p[1] + dz / 2, l + .04, h, .44, '#dfd4be', 5, a)
      box(p[0] + dx / 2, mid + 1.12 + h * .5, p[1] + dz / 2, l, .13, .48, '#956e57', 5, a)
    }
  }
}
boundary(geo.border); boundary(geo.water, true)
{
  const prevBase = levelBase
  levelBase = pondWaterY
  for (let i = 0; i < geo.waterTris.length; i += 3) {
    let v = geo.waterTris.slice(i, i + 3).map(j => cp(geo.water[j], .02)); chunk(v[0][0], v[0][2])
    tri(...v, '#2f6f74', 15, [0, 1, 0])
  }
  levelBase = prevBase
}


const portalIndex = { 1: 1, 101: 0, 103: 2, 106: 0, 111: 5, 114: 9, 118: 23, 120: 18, 121: 15, 131: 0, 139: 6, 140: 3, 141: 1, 150: 26, 151: 26, 152: 7, 153: 26, 154: 26, 155: 26, 156: 26 }
const matching = { 106: 'INFINITY', 107: 'ELEMENTS', 108: 'ELEMENTS', 111: 'CELL', 114: '4D', 115: 'THERM', 116: 'GRAVITY', 117: 'BINARY', 118: 'CAFÉ COFFEE DAY', 120: 'PLASMA', 121: 'ENSEMBLE', 139: 'VISITORS’ HOSTEL', 130: 'MANIKARNIKA', 211: 'DINING HALL • H9', 101: 'DINING HALL 1', 1: 'DINING HALL 2', 102: 'DINING HALL 3', 103: 'DINING HALL 4', 131: 'DINING HALL 5', 141: 'DINING HALL 6' }
const hostelNumber = { 140: 8, 150: 4, 151: 5, 152: 1, 153: 2, 154: 3, 155: 6, 156: 7 }
const hallSet = new Set([1, 101, 102, 103, 131, 141, 211])
function stockWall(o) {
  const { l, h, base, cx, cz, num, at, bandBox, floors, floorH, small, hasBalcony, idx, nx, nz } = o
  let acc = academic.has(num), host = !!hostelNumber[num], dh = hallSet.has(num), hall = num === 121, main = num === 120
  const raw = '#d0cabb', ochre = main ? '#dd8f23' : num === 107 || num === 108 ? '#efa22a' : '#f6b729'
  const bays = Math.max(1, Math.round(l / (host ? 5.15 : hall ? 5.45 : dh ? 5.4 : 5.89)))
  function wall(m, y, z, l0, count, tint = white, v = 0) {
    let s = l0 / 2; quad(at(s, v, y), at(-s, v, y), at(-s, v, z), at(s, v, z), tint, m, count, 1, [nx, 0, nz])
  }
  let blank = l < 3.4 || hall && [3, 9, 11, 17, 34].includes(idx) || main && [15, 17, 9].includes(idx)
  if (num === 142) {
    wall(5, -.05, h, l, 1, '#ddcbb0'); wall(29, h * .33, h * .79, l, 1, white, .04)
    bandBox(0, .09, h * .82, l + .08, .23, .4, '#c5a252', 0)
    bandBox(0, .09, h, l + .18, .25, .41, '#52504d', 0)
    return
  }
  const m6H8 = num === 141
  wall(5, -.09, h, l, bays, m6H8 ? '#f3deba' : host ? '#efe1c9' : hall || main ? '#c5bfb3' : '#ebe5d8')
  for (let k = 0; k < floors && !blank; k++) {
    let tile = host ? 26 + (idx + k + num) % 3 : hasBalcony ? 28 : acc ? 24 + (num % 2) : 33
    if (hall) tile = [2, 7, 15].includes(idx) ? 29 : 30
    if (num === 118 || dh) tile = k === 0 ? (m6H8 ? 49 : 29) : (m6H8 ? 48 : 31)
    if ([124, 147, 148, 146, 132].includes(num)) tile = 32
    if ((main || acc) && k === 0 && l > 12) tile = 29
    if (num === 139) tile = 27
    let y = k * floorH
    wall(tile, y + .06, y + floorH - .07, l, bays, m6H8 ? '#fff6e8' : host ? '#fffaf4' : '#fffdf8', .018)
    if (!small && l > 6) {
      let trim = m6H8 ? (k === floors - 1 ? '#ad774c' : '#d6af7c') : acc ? '#c9c4b7' : host ? '#f3e6d0' : dh ? '#ebe4d9' : '#ddd7c9'
      bandBox(0, .12, y + floorH - .18, l, .32, acc ? .74 : .46, trim)
      if (m6H8) bandBox(0, .19, y + .31, l, .30, .62, k === 0 ? '#92603c' : '#d6af7c')
      if (host && l > 12) {
        bandBox(0, .18, y + floorH * .86, l, .11, .67, '#d4c1a1')
        if (k > 0) { bandBox(0, .27, y + .44, l, .55, .1, num === 140 ? '#b5c5c6' : '#d9c6a6'); bandBox(0, .34, y + .92, l, .048, .058, '#4c4a42', 8) }
      }
      if ((main || acc) && !hall && l > 10) {
        bandBox(0, .13, y + floorH * .85, l, .148, .76, raw)
        if (k !== 0) bandBox(0, .13, y + floorH * .237, l, .15, .44, ochre, 0)
      }
    }
  }
  if (l > 2.2) bandBox(0, 0, h + .23, l + .065, .54, .245, m6H8 ? '#ad774c' : acc ? raw : '#ece4d6')
  if (l > 8 && !small) {
    if (acc || host || dh || hasBalcony) {
      for (let b = 0; b <= bays; b++) {
        let e = b === 0 || b === bays
        let pillar = m6H8 ? (e || b % 3 === 1 ? '#a96c3f' : '#f3deba') : host && num === 140 ? '#f9f6ec' : acc ? raw : dh ? '#e3c7a3' : '#eee3cc'
        if (hall && blank && !e) continue
        bandBox((b / bays - .5) * l, .11, h * .5, e ? .61 : acc ? .43 : .285, h + .23, acc ? .82 : .46, pillar)
        if (!e && b % 3 === 1 && host && l > 25) bandBox((b / bays - .5) * l, .316, h * .5, .17, h + .23, .19, num === 140 ? '#58768e' : '#ad7e54', 0)
      }
    }
    if (acc && l > 18) {
      let u = l * .5 - 1.22
      bandBox(u, .45, h * .51, 2.03, h * 1.034, .78, raw)
      if (num !== 121) bandBox(u - .91, .91, h * .52, .28, h * .98, .26, ochre, 0)
    }
    if (hall && [7, 15].includes(idx)) {
      for (let i = 0; i < 15; i++)bandBox((i - 7) * l / 16, .75, h * .52, .17, h * .958, 1.19, i % 5 === 0 ? ochre : '#c5bfb2')
    }
    if (host && l > 16) {
      for (let end of [-1, 1]) {
        let u = end * (l / 2 - .62)
        tube(at(u, .47, .05), at(u, .47, h + .21), .071, '#847e71', 0, 6)
      }
    }
    bandBox(0, .087, .24, l, .49, .34, m6H8 ? '#867153' : '#777268')
  }
}
function stockEntry(o) {
  const { l, h, base, cx, cz, num, name, orient, at, bandBox, floors, floorH, nx, nz } = o
  let main = num === 120, hall = num === 121, host = hostelNumber[num], lab = academic.has(num), dh = hallSet.has(num), cafe = num === 118
  const h8Style = num === 150 || num === 141
  let w = Math.min(l * .9, main ? 23.2 : hall ? 21.6 : host ? 11.7 : dh ? 13 : cafe ? 15.2 : lab ? 13.2 : 10.9)
  if (num === 114) w = 10.66
  if (num === 106) w = 12.15
  if (w < 4) return
  let d = main ? 6.9 : hall ? 4.25 : host ? 3.45 : lab ? 3.7 : 2.73, H = main ? 5.38 : hall ? 5.9 : host ? 3.65 : Math.min(4.06, h * .75), pt = (u, v) => { let [a, , b] = at(u, v, 0); return [a, b] }
  let free = roadPt(cx, cz)
  if (free) d = Math.min(d, Math.max(.85, dist2(free, [cx, cz]) - 3.32))
  if (num === 150) d = 2.09
  let sp = pt(0, d + 2)
  porches.push({ x: sp[0], z: sp[1], r: w * .52 + 1.4 })
  let glass = (x, y, width, height, v, m = 29) => quad(at(x + width * .5, v, y), at(x - width * .5, v, y), at(x - width * .5, v, y + height), at(x + width * .5, v, y + height), white, m, 1, 1, [nx, 0, nz])
  const cl = h8Style ? '#92603c' : cafe ? '#85252b' : dh ? '#c6783f' : hall ? '#e6a620' : host ? '#efdfc5' : '#c8c5bd', gw = w * .61
  bandBox(0, .54, H * .5, w + .09, H, 1.1, cl)
  glass(0, .53, gw, H - .69, 1.14)
  for (let side of [-1, 1]) {
    bandBox(side * gw * .147, 1.177, 1.88, gw * .282, 2.72, .07, '#244048', 9)
    bandBox(side * .126, 1.236, 1.75, .038, 1.03, .09, '#beb9a4', 8)
    bandBox(side * gw * .3, 1.17, 1.91, .09, 2.86, .1, '#c9cbbb')
    if (main || hall) bandBox(side * w * .431, .98, H * .47, w * .098, H * .9, .67, '#ecad26', 0)
  }
  let risers = host ? 4 : 5
  for (let k = 0; k < risers; k++)bandBox(0, d + .14 - k * .32, k * .115 + .062, w * .77, .127, .83, h8Style ? '#867153' : host ? '#718593' : '#b4afa6')
  bandBox(0, d * .5, .268, w * .767, .52, Math.max(.8, d - .46), h8Style ? '#756858' : host ? '#798b8d' : '#bdbbb1')
  if (d > 2) {
    for (let side of [-1, 1]) {
      let u = side * w * .434
      bandBox(u, d - .54, H * .5, main ? .95 : .48, H, main ? 1.05 : .46, h8Style ? '#eddbb9' : lab ? '#b9b6ab' : '#e7dbbf')
      pinObject(pt(u, d - .54), main ? .63 : .29, H, 'Porch')
      tube(at(u * .71, Math.max(1.03, d - 1.3), 1.42), at(u * .71, d + .6, .89), .043, chrome, 8, 6)
    }
  }
  let fascia = main ? 1.85 : hall ? 1.66 : host ? 1.5 : 1.22
  bandBox(0, d * .5, H, w + .58, .41, d + 1.8, h8Style ? '#f3deba' : '#e0dfd9')
  bandBox(0, d + .54, H + fascia / 2 - .28, w + .58, fascia, .84, h8Style ? '#d6af7c' : main || hall ? '#c9c3b5' : cafe ? '#98242c' : '#ebe3cf')
  bandBox(0, d + .56, H + fascia - .26, w + .74, .129, .99, h8Style ? '#ad774c' : main || hall ? '#a7a196' : '#cdc2ac')
  let text = host ? 'HOSTEL - ' + host : matching[num] || name.toUpperCase(), sub = host ? 'छात्रावास - ' + host : dh ? 'भोजन कक्ष - ' + (num === 211 ? 9 : num === 1 ? 2 : num === 141 ? 6 : num - 100) : ''
  if (dh && num === 131) sub = 'भोजन कक्ष - 5'
  if (dh && num === 103) sub = 'भोजन कक्ष - 4'
  if (num === 102) sub = 'भोजन कक्ष - 3'
  let txt = main || hall ? text.split('').join(' ') : text, bannerW = w * (main || hall ? .66 : host ? .81 : .88), bh = fascia * .976
  let tk = tileText(sub || txt, cafe ? '#96242d' : null, h8Style ? '#2b1d12' : cafe ? '#fdf8ed' : dh ? '#15603a' : main ? '#282e35' : hall ? '#232e3a' : '#293d40', sub ? text : '', bannerW / bh)
  signPanel(at(0, d + .995, H + fascia / 2 - .28), bannerW, bh, orient + PI, tk)
  if (main || hall) {
    for (let s of [-1, 1]) {
      bandBox(w * .415 * s, 1.2, H * 1.16, w * .142, Math.min(h - .5, H * 2.08), 1.19, '#bfb9ae')
      for (let j = 0; j < 5; j++)bandBox(w * .415 * s, 1.85, H * 1.58 + j * .5, w * .115, .12, .11, '#867f79', 0)
    }
    if (hall) {
      let wh = h - H - 1
      glass(0, H + .85, w * .66, wh, 1.12)
      for (let j = -4; j <= 4; j++)bandBox(j * w * .077, 1.19, H + .85 + wh / 2, .195, wh, .61, '#ecdcca')
      for (let j = -3; j <= 3; j++)for (let i = 0; i < 2; i++) {
        let xx = j * w * .082, yy = H + 4.3 + 2 * i
        tube(at(xx, 1.18, yy), at(xx, 1.27, yy), .486, '#d6d7d172'.slice(0, 7), 0, 20)
        tube(at(xx, 1.31, yy), at(xx, 1.38, yy), .361, '#314454', 0, 20)
      }
    }
  }
  if (!main && (d > 2.67 || num === 150) && w > 8) barrier(pt(-w * .35, d + .33), pt(w * .35, d + .33), .58, 'Steps', .075)
  let entrance = pt(0, d + .47), access = roadPt(...entrance, 53)
  if (num === 106 || num === 114 || num === 152) {
    if (num === 106) access = roadPt(...pt(0, 33), 16)
    if (num === 114) access = roadPt(...pt(29, 6.6), 20)
    if (access) {
      for (let i = 0; i <= 5; i++)reserve(mix(entrance[0], access[0], i / 5), mix(entrance[1], access[1], i / 5), num === 106 ? 6.04 : 4.58)
    }
  }
  if (access) {
    let dl = dist2(entrance, access)
    let setback = nearby(...access).reduce((d, r) => r.L && !r.type && roadDist(...access, r) < .32 ? Math.max(d, r.w + .12) : d, 1.12)
    let savedLevel = levelBase; levelBase = null
    if (dl > setback + .16) customPath(entrance, [mix(access[0], entrance[0], setback / dl), mix(access[1], entrance[1], setback / dl)], Math.min(7.5, w * .52))
    levelBase = savedLevel
    if (dist2(entrance, access) > 9) {
      for (let s of [-1, 1]) {
        let a = pt(w * .35 * s, d + .6), b = pt(w * .35 * s, d + Math.min(7, dist2(entrance, access) - 3))
        if (spotOK(...a) && spotOK(...b)) hedge(a, b, .71, .72, true)
      }
    }
  }
  for (let s of [-1, 1]) {
    let q = pt(s * (w / 2 + .92), d + .4)
    if (spotOK(...q, .48)) bush(...q, 1.46, true)
  }
  floorArea(entrance, w * .4, .37)
  if (host || lab || dh || num === 139) stands.push({ o, w, d, host })
  if (num === 114) {
    const prior = levelBase; levelBase = null
    const { plane } = localFace(o)
    // A small paved turning area at the right-angle meeting of the academic entrances.
    for (let i = 0; i < 3; i++)for (let j = 0; j < 3; j++)plane(3.51 + i * 3.65, 6.43 + j * 3.14, 3.66, 3.15, .062, '#eee0c9', 54, 4)
    reserve(...pt(8, 12), 6.64)
    levelBase = prior
  }
}


const reserved = [], viewsAt = new Map()
const heights = { 106: 24.25, 107: 25, 108: 16.9, 109: 12.8, 110: 5.7, 111: 24.6, 112: 15.6, 113: 21.25, 114: 23.85, 115: 24.7, 116: 12.1, 117: 13.3, 118: 12.67, 120: 12.8, 121: 8.55, 122: 7.4, 123: 8.5, 124: 3.6, 126: 8.4, 127: 11, 128: 7.6, 129: 10, 130: 23.7, 131: 5.15, 134: 9.4, 135: 10.3, 137: 8.54, 138: 4, 139: 8.15, 140: 30.75, 141: 7.4, 143: 22, 144: 23, 145: 25, 149: 10.8, 150: 19.7, 151: 19.62, 152: 10.98, 153: 19.6, 154: 19.6, 155: 19.55, 156: 19.55 }
const levels = { 106: 6, 107: 6, 108: 4, 109: 3, 111: 6, 112: 4, 113: 5, 114: 6, 115: 6, 116: 3, 117: 3, 118: 3, 120: 3, 121: 2, 122: 2, 124: 1, 130: 7, 131: 1, 137: 2, 139: 2, 140: 9, 141: 2, 143: 7, 144: 7, 145: 8, 150: 6, 151: 6, 152: 3, 153: 6, 154: 6, 155: 6, 156: 6 }
const limestone = '#fffef9', cream = '#f3ecda', shadeStone = '#ccc4b7', sunstone = '#e3ae62', terracotta = '#a96c3f', coal = '#343438'
const academyTowers = new Set([106, 107, 111, 113, 114, 115])
function reserve(x, z, r) { reserved.push({ x, z, r }) }
function solarBank(x, y, z, a, w, d) {
  const f = geoFrame(x, z, a)
  for (let s of [-1, 1]) box(...f(s * w * .38, 0, y + .28), .125, .56, d * .81, '#87878b', 8, a)
  let p = (u, v) => f(u, v, y + .55 - v * .165)
  quad(p(-w * .5, d * .5), p(w * .5, d * .5), p(w * .5, -d * .5), p(-w * .5, -d * .5), '#ffffff', 56, 3, 1, [S(a) * -.16, .99, C(a) * .16])
  for (let u of [-w / 2, w / 2]) tube(p(u, -d * .5), p(u, d * .5), .042, '#bdc1c9', 8, 4)
}
function localFace(o) {
  const { at, cx, cz, nx, nz, orient } = o
  const panel = (u, y, d, w, h, col, m = 0, r = 1, t = 1) => {
    let l = u + w / 2, b = u - w / 2
    quad(at(l, d, y), at(b, d, y), at(b, d, y + h), at(l, d, y + h), col, m, r, t, [nx, 0, nz])
  }
  const signBoard = (u, y, d, w, h, str, small = '', tint = '#282727', bg = null) => signPanel(at(u, d, y), w, h, orient + PI, tileText(str, bg, tint, small, w / h))
  const plane = (u, v, w, d, y, c, m = 0, repeat = 1) => quad(at(u + w / 2, v + d / 2, y), at(u - w / 2, v + d / 2, y), at(u - w / 2, v - d / 2, y), at(u + w / 2, v - d / 2, y), c, m, w / repeat, d / repeat, upVec)
  const point = (u, v) => { let [x, , z] = at(u, v, 0); return [x, z] }
  return { panel, plane, point, signBoard }
}
// Three-dimensional façade details, modeled in each wall's own coordinate system.
function envelope(o, acad, dorm, tall, admin, library, lhc, n, step, depth, finish, h8Col = tall) {
  let { at, num, idx, l, h, floors, floorH: fh, bandBox: b, nx, nz, orient } = o
  const { panel, point } = localFace(o), random = stableRand(num, idx, 978)
  if (l < 5.6) return
  const lab = academyTowers.has(num)
  const principal = portalIndex[num] === idx
  const frontDoor = u => principal && Math.abs(u) < (admin ? 9 : library ? 14 : tall ? 10 : 8)
  const paint = admin ? '#f7f4ea' : h8Col ? '#e9cc9d' : dorm ? '#e5ded1' : '#e3d9c8'
  const umber = '#866d55', cable = '#8e887b', grey = '#77776d'
  const horizontal = (x, y, v, w, t, d, k) => b(x, v, y, w, t, d, k, 5)
  function pipe(u) {
    let z = depth + .11
    tube(at(u, z, .27), at(u, z, h + .21), .057, grey, 8, 6, .057, false)
    for (let f = 0; f < floors; f++)b(u, z, .78 + f * fh, .182, .068, .156, '#555851', 8)
    tube(at(u, z, .29), at(u, z + .194, .113), .069, grey, 8, 6)
  }
  if ((lab || dorm) && l > 16 && !admin && num !== 156) {
    let u = -l * .5 + (tall ? 2.9 : lab ? 4.6 : .35)
    if (!frontDoor(u) && !tall) pipe(u)
  }
  let numColumns = Math.ceil(l / 14)
  // Louvered service shafts, ochre vertical returns, glazing ribs and sun shades.
  if (lab && l > 22 && idx % 3 !== 1) {
    let off = -l / 2 + step * (Math.ceil(n * .53))
    if (!frontDoor(off)) {
      b(off, .85, h / 2 + .71, 1.94, h + 1.51, 1.17, '#bc864a')
      panel(off, .4, 1.451, 1.35, h + .44, '#414749', 49, 1, floors)
      for (let k = 0; k < floors; k++)for (let j = 0; j < 5; j++)
        b(off, 1.543, k * fh + j * .385 + 1.52, 1.49, .074, .28, '#c39665', 5)
      for (let s of [-1, 1]) b(off + s * .94, 1.29, h / 2 + .66, .21, h + 1.47, .82, '#e8dfcd')
    }
  }
  for (let j = 0; j < n; j++) {
    let u = (j + .5) * step - l * .5, aw = step - (dorm ? .72 : admin ? .59 : .53)
    if (frontDoor(u) || lab && j === n - 1) continue
    if (tall && (j < 2 || j >= n - 2)) continue
    let acStack = lab && l > 18 && j % 6 === 2 || [108, 109, 116, 117].includes(num) && j % 5 === 1
    for (let f = 0; f < floors; f++) {
      if (tall && !f || lhc && f === 0) continue
      let y = f * fh, sill = y + fh * (dorm ? .29 : .449)
      let top = y + fh - .32, windowH = top - sill
      // A slim reveal at the glass and a real projecting stone sill with a drip edge.
      if (acad || tall) {
        horizontal(u, sill, .291, aw + .072, .093, .65, paint)
        horizontal(u, top, .18, aw, .077, .31, umber)
        if (!tall && step >= 3.4) {
          for (let s of [-1, 1]) b(u + aw * s * .167, .085, (top + sill) / 2, .058, windowH, .11, '#343633', 8)
        }
        if (!dorm && !admin && !library && random() < .16) {
          const side = random() < .5 ? 1 : -1
          panel(u + side * aw * .32, sill + .078, .082, aw * .212, windowH - .15, '#b6aa8a', 5)
        }
      }
      if (acStack && f > 0 && random() < .73) {
        for (let side of [-1, 1]) {
          let unit = side * .53
          b(u + unit, .319, y + .975, .966, .695, .47, '#e5dfd2')
          panel(u + unit, y + .639, .574, .949, .67, white, 177)
          b(u + unit, .38, y + .564, .85, .052, .669, '#766955', 8)
        }
        tube(at(u + 1.08, .322, y + 1.29), at(u + .98, .15, y + 1.66), .04, '#d7d4c0', 0, 5)
      }
      if (dorm && !tall) {
        let side = j % 2 ? 1 : -1
        if (random() < .64) {
          let t = side * aw * (.35 - .18 * random())
          let k = chooseStable(random, ['#e3d9c6', '#c9b79c', '#8a9f9c', '#b7a390', '#d2b48b'])
          panel(u + t, sill + .08, .066, aw * .243, windowH - .1, k, 178)
        }
        if (num === 156 || f < 3) {
          horizontal(u, sill, .32, aw, .083, .72, '#c8c6bd')
          for (let k = 1; k <= 4; k++)b(u + (k / 5 - .5) * aw, .193, (sill + top) / 2, .019, windowH, .02, '#d2d4c7', 8)
          b(u, .208, sill + .66, aw, .035, .026, '#c6c2b3')
        }
      }
      // Recess shading under the two long wings of the contemporary hostel.
      if (tall && f > 0) {
        horizontal(u, y + .63, .811, aw, .089, .36, '#f7e5c8')
        for (let q of [-1, 1]) b(u + q * .374 * aw, .815, y + .972, .027, .696, .039, '#49413c', 8)
        horizontal(u, y + 1.316, .81, aw, .032, .069, '#534637')
      }
    }
  }
  if (lhc && l > 12) {
    let beam = h * .51
    b(0, .82, beam, l, .48, 2.39, '#f8f0d9')
    for (let j = 0; j <= n; j++) {
      let u = j * step - l * .5
      if (frontDoor(u)) continue
      b(u, 1.56, beam / 2, .49, beam, .61, finish)
      if (spotOK(...point(u, 1.56), .34)) pinObject(point(u, 1.56), .32, beam, 'Walkway column')
      if (j < n && idx % 2 === 0) {
        for (let k = 1; k < 6; k++)b(u + k * step / 6, .743, beam + fh * .48, .09, fh * .81, .89, '#e2a042')
      }
    }
  }
  if ((admin || library || lab) && l > 19 && num !== 118) {
    let start = -l / 2 + 2.24
    for (let k = 0; k < numColumns; k++) {
      let u = start + k * (l - 4.48) / (Math.max(1, numColumns - 1))
      if (frontDoor(u) || !spotOK(...point(u, 1.16), .65)) continue
      let q = point(u, 1.16)
      bush(...q, .924 + random() * .376, random() > .31)
    }
  }
}
function chooseStable(fn, a) { return a[Math.floor(fn() * a.length)] }
function buildTrim() {
  let old = seed; seed = 45135
  paint('#dfded7')
  for (let y = 30; y < 250; y += 9)paint('#b3afa7', 4, y, 242, 3)
  rectStroke(3, 3, 249, 249, '#766e62', 4)
  paint('#f1ede6', 187, 7, 61, 236); paint('#4b6371', 192, 40, 51, 11)
  oval2(100, 127, 78, 107, '#414749'); oval2(100, 127, 72, 99, '#181c20')
  for (let j = 0; j < 9; j++) {
    let a = j * TAU / 9; oval2(100 + 38 * C(a), 128 + 47 * S(a), 32, 18, '#5a5c5b', a + .7)
  }
  for (let r = 10; r <= 73; r += 7) {
    ctx.beginPath(); ctx.ellipse(100, 128, r, r * 1.354, 0, 0, TAU); ctx.strokeStyle = '#aca89f'; ctx.lineWidth = 1.54; ctx.stroke()
  }
  for (let n = 0; n < 7; n++)line(100, 128, 100 + 74 * C(n * TAU / 7), 128 + 98 * S(n * TAU / 7), 2, '#9e9b94')
  speck(9); upload(177)
  paint('#efe8da')
  for (let j = 0; j < 14; j++)fillGrad(0, j * 18, 256, 18, '#8c8582', '#f1f0ea')
  for (let x = 0; x < 256; x += 21)paint('#22242419', x, 0, 8, 256)
  for (let i = 0; i < 16; i++)paint('#ccc8bb', 0, 16 * i, 256, 2)
  rectStroke(0, 0, 256, 256, '#575957', 8); upload(178)
  seed = old
}
buildTrim()


// Paired room bays, perforated piers, and separate covered and open cycle stands.
// Reuse this front on the five matching hostel blocks without changing H1, H4 or H8.
const sunbirdBlocks = new Set([151, 153, 154, 155, 156])
function hostelMaterials() {
  const s = stableRand(144, 284, 521)
  ctx.save()
  function grit(amount) {
    let im = ctx.getImageData(0, 0, 256, 256), data = im.data
    for (let i = 0; i < data.length; i += 4) {
      let b = amount * (s() + s() - 1)
      for (let j = 0; j < 3; j++)data[i + j] += b
    }
    ctx.putImageData(im, 0, 0)
  }
  for (let i = 0; i < 4; i++) {
    paint(['#dfbc7d', '#e5c48c', '#ebc78b', '#d9b47c'][i])
    fillGrad(0, 0, 256, 39, '#654424c9', '#865e3400')
    paint('#756752', 11, 28, 234, 163)
    paint('#ede7d7', 13, 29, 230, 158)
    for (let j = 0; j < 3; j++) {
      let x = 18 + j * 74
      paint('#4b4540', x - 1, 32, 72, 153)
      fillGrad(x, 33, 70, 149, '#18212a', ['#414449', '#50575c', '#2c3033', '#43423e'][(j + i) % 4])
      if (i === 1 && j === 0 || i === 3 && j === 2) {
        fillGrad(x, 59, 65, 120, '#514c47', '#9a8871')
        for (let k = 0; k < 9; k++)paint('#28201b37', x + k * 7, 59, 3, 121)
      }
      if (i === 2 && j === 2) paint('#181b21', x, 59, 67, 119)
      for (let b = 0; b < 10; b++)paint('#ddd4ba59', x, 65 + b * 12, 70, 1.35)
      for (let b of [17, 51]) paint('#d4c6b265', x + b, 59, 1.3, 124)
      paint('#eee7da', x - 1, 53, 73, 4.4)
      paint('#26201b7a', x, 58, 70, 2)
    }
    paint('#6c5636', 11, 187, 234, 3)
    fillGrad(11, 190, 234, 10, '#976331ae', '#b27b3900')
    fillGrad(0, 0, 256, 81, '#150e0999', '#18111000')
    for (let j = 0; j < 30; j++) {
      ctx.globalAlpha = .38 * (1 - j / 30) ** 2
      paint('#36291f', j, 0, 1, 256); paint('#554733', 255 - j, 0, 1, 256)
    }
    ctx.globalAlpha = 1; grit(5); upload(179 + i)
  }
  // Slate-grey blocks on the cut face of the lower hostel road.
  paint('#817769')
  for (let j = 0; j < 8; j++)for (let i = -1; i < 4; i++) {
    let x = i * 64 + (j % 2) * 32, y = j * 32
    paint(['#a39e96', '#99938d', '#b7afa5', '#a09991', '#a69d93'][Math.floor(s() * 5)], x + 1, y + 1, 62, 30)
    paint('#dbd5c670', x + 1, y + 1, 62, 2); paint('#332d2939', x + 1, y + 29, 62, 2)
    paint('#332a211d', x + 1, y + 1, 2, 30)
  }
  grit(19); upload(183); ctx.restore()
}
hostelMaterials()
function sunbirdWall(o) {
  const { l, h, num, idx, bandBox: b, at, floors, floorH: fh } = o
  const { panel } = localFace(o)
  const face = portalIndex[num] === idx, wall = '#fff9eb', trim = '#eee6d6'
  panel(0, -.19, 0, l, h + .65, wall, 52, Math.max(1, l / 7), h / 7)
  if (face) {
    const count = 7, step = (l - .66) / count, depth = .69, post = 1.19, rib = .34
    for (let i = 0; i < count; i++) {
      const u = (i - (count - 1) * .5) * step, w = (step - post - rib) * .5
      for (let s of [-1, 1]) {
        let c = u + s * (w + rib) / 2
        for (let j = 0; j < floors; j++) {
          if (j === 0 && Math.abs(c) < 5.18) continue
          let y = j * fh + .22
          panel(c, y, .047, w + .032, fh - .42, '#fff9ee', 179 + (i * 5 + j * 3 + num + (s > 0 ? 1 : 0)) % 4)
          b(c, .133, y + (fh - .42) * .262, w * .94, .047, .195, '#d1be9d')
        }
      }
      b(u, depth / 2, h * .5, rib, h + .38, depth, wall)
    }
    for (let i = 0; i <= count; i++) {
      let u = (i - count / 2) * step
      if (i === 0 || i === count) { b(u, depth / 2, h * .5, .66, h + .4, depth, wall); continue }
      for (let sign of [-1, 1]) b(u + sign * .467, depth / 2, h * .5, .264, h + .35, depth, wall)
      panel(u, .13, .035, .69, h - .1, '#2e251e')
      for (let j = 0; j < floors; j++) {
        let y = j * fh
        if (j >= 2) for (let k = 1; k <= 2; k++)b(u, depth / 2, y + .2 + k * (fh - .4) / 3, .68, .134, depth, wall)
        if (j < 2) panel(u, y + .14, .055, .675, fh - .24, '#382a24')
      }
    }
    for (let j = 0; j <= floors; j++)b(0, .326, j * fh, l + .035, j === floors ? .59 : .453, .756, wall)
    b(0, .34, h + .42, l + .05, .42, .72, wall)
    b(0, .364, h + .64, l + .16, .075, .825, trim)
    b(0, .35, .12, l + .04, .29, .759, '#b9a893')
  } else if (l > 2.22) {
    let n = Math.max(1, Math.round(l / 3.04)), pitch = l / n
    for (let j = 0; j < floors; j++) {
      panel(0, j * fh + .19, .038, l - .2, fh - .35, '#fdf9f0', 179 + (j + idx + num) % 4, n, 1)
      b(0, .18, (j + 1) * fh, l, .41, .55, wall)
    }
    for (let j = 0; j <= n; j++) {
      let u = (j - n / 2) * pitch
      b(u, .205, h * .5, j === 0 || j === n ? .32 : j % 2 ? .36 : .66, h + .35, .54, wall)
      if (j % 2 === 0 && j > 0 && j < n) {
        for (let k = 0; k < floors; k++)panel(u, k * fh + .25, .49, .32, fh - .48, '#4b4035')
      }
    }
    b(0, .21, h + .31, l + .03, .59, .545, wall)
  } else b(0, .124, h + .26, l + .03, .47, .39, trim)
}
function sunbirdEntry(o) {
  const { num, at, orient, bandBox: b } = o
  const { panel, plane, point, signBoard } = localFace(o)
  const id = hostelNumber[num], w = 14.1, d = 6.6, H = 3.84, ivory = '#fff8e9'
  viewsAt.set(num, { ...o, d, w })
  // The deep central lobby is recessed behind the square columns.
  b(0, .48, 1.87, 10.28, 3.74, 1.31, '#756858')
  panel(0, .27, 1.16, 9.18, 3.27, '#413f3b', 49, 3, 1)
  panel(0, .29, 1.19, 4.36, 2.98, '#181f20')
  for (let s of [-1, 1]) {
    b(s * 1.12, 1.23, 1.58, 2.17, 2.51, .07, '#203139', 9)
    b(s * .186, 1.35, 1.66, .05, .76, .065, '#d6d4c2', 8)
    b(s * 4.8, .89, 1.87, .72, 3.75, 1.44, ivory)
    b(s * 5.35, 1.59, 1.85, 1.2, .88, .068, '#29475b')
    for (let v of [2.1, d - 1.2]) {
      b(s * 4.32, v, H / 2, .75, H, .86, ivory)
      b(s * 4.32, v, .206, .79, .412, .89, '#c3b49f')
      pinObject(point(s * 4.32, v), .49, H, 'Portico column')
    }
    b(s * 4.35, 3.28, H - .36, .71, .43, 6.24, '#e7dac2')
    let x = s * 5.94
    b(x, 3.8, .44, .63, .88, .67, s < 0 ? '#215e58' : '#34669b')
    b(x, 3.8, .91, .7, .11, .7, s < 0 ? '#164c49' : '#164576')
    pinObject(point(x, 3.8), .38, .94, 'Bin')
  }
  barrier(point(-3.96, 6.45), point(3.96, 6.45), .31, 'Entrance steps', .052)
  for (let i = 0; i < 3; i++)b(0, 3.53 - i * .16, .05 + .104 * i, 7.96, .106, 5.93 - .32 * i, '#9d9080')
  b(0, d / 2, H - .14, w, .43, d + .17, '#e5dccc')
  b(0, d - .185, H + .277, w, 1.18, .59, ivory)
  b(0, d / 2, H + .843, w + .12, .108, d + .32, ivory)
  for (let side of [-1, 1]) b(side * (w * .5 - .116), d / 2, H + .341, .247, 1.02, d, ivory)
  signBoard(0, H + .235, d + .154, 4.25, 1.113, 'छात्रावास-' + id, 'HOSTEL-' + id, '#30241d')
  const old = levelBase; levelBase = null
  // Tiled forecourt follows the same surface as the vehicle and the access spur.
  for (let j = 0; j < 4; j++) {
    for (let i = -4; i <= 4; i++)plane(i * 3.6, 1.94 + 3.66 * j, 3.605, 3.67, .054, '#e8ddca', 54, 4.65)
  }
  for (let s of [-1, 1]) {
    plane(s * 5.4, 10.45, 1.18, 8.1, .077, '#d19276', 3, 2.55)
    const v = s > 0 ? 8.38 : 8.83
    mainFloors.push([point(10.79 * s, v), orient, s > 0 ? 10 : 12, s > 0])
    if (s < 0) mainFloors.push([point(-11.83, 5.41), orient, 10, false], [point(-8.37, 12.36), orient, 7, false])
    if (s > 0) hedge(point(7.1, 11.92), point(15.89, 11.92), 1.07, .74)
    else hedge(point(-11.89, 12.04), point(-15.97, 12.04), .95, .51)
    hedge(point(s * 16.32, 3.66), point(s * 16.32, 12.65), .9, .73)
    for (let i = 0; i < 3; i++)bush(...point(s * (15.83 + .8 * i), 12.58), .91, i === 1)
  }
  // Red fire main and side valves beside the covered stand.
  let x = 7.11, v = 11.04
  tube(at(x, v, 0), at(x, v, 1.08), .114, '#b63324', 0, 8)
  tube(at(x - .26, v, .88), at(x + .26, v, .88), .109, '#ba402b', 0, 8)
  for (let s of [-1, 1]) tube(at(x + s * .25, v, .88), at(x + s * .31, v, .88), .138, '#88271b', 0, 8)
  tube(at(x, v, 1.06), at(x, v, 1.15), .163, '#be3620', 0, 9, .069)
  pinObject(point(x, v), .214, 1.16, 'Hydrant')
  const span = ({ 151: 23.3, 153: 22.05, 154: 21.85, 155: 27.79, 156: 24.92 })[num]
  if (id === 5) customPath(point(0, 12.76), point(0, span + 1), 5.34, 54)
  for (let s of [-1, 1]) {
    let p = point(s * 14.88, span - 2.65)
    if (spotOK(...p, .28)) sunbirdLight(p, orient)
  }
  reserve(...point(0, 14), 18.7)
  const a = point(0, 4.22); porches.push({ x: a[0], z: a[1], r: 8.42 })
  floorArea(a, 7.62, .56)
  levelBase = old
}
function sunbirdLight([x, z], a) {
  chunk(x, z)
  const v = (d, h) => [x + C(a) * d, h, z + S(a) * d]
  tube(v(0, -.1), v(0, .31), .167, '#d6d1c7', 5, 8)
  tube(v(0, .29), v(0, 7.39), .108, '#f2eee5', 0, 8, .061)
  tube(v(0, 7.37), v(0, 7.72), .103, '#ece6dd', 0, 8, .011)
  for (let d of [-1, 1]) {
    let arm = t => v(d * (1.82 * t), 7.013 + .42 * t + .086 * S(t * PI))
    for (let k = 0; k < 5; k++)tube(arm(k / 5), arm((k + 1) / 5), .045, '#f4efe3', 0, 6, .042, false)
    box(...v(d * 1.987, 7.429), .73, .091, .216, '#494545', 8, a)
    box(...v(d * 1.987, 7.376), .62, .039, .192, '#fff4cf', 13, a)
    addLightHead(x + C(a) * d * 1.987, 7.35, z + S(a) * d * 1.987, 1.0, .84, .54, 29, 1.1, 1, 2.2)
  }
  obstacle(x, z, .255, .255, 7.38, 'Lamp', .127); lamps.push({ x, z })
}
// Retaining wall. The facing, cap and edge barrier share the same continuous centreline.
function brainSpaceWall() {
  const { at, dx, dz, begin, end, bank } = lowerLane
  const prior = levelBase; levelBase = 0
  const facing = Math.atan2(dz, dx)
  const high = s => terrainAt(...at(s, bank)) + .79
  const pt = (s, n, y) => cp(at(s, n + bank), y)
  const cap = (s, n = 0, b = 0) => pt(s, n, high(s) + b)
  const foot = s => terrainAt(...at(s, 2.7)) - .75
  for (let s = begin; s < end; s += 3) {
    const r = s + 3
    chunk(...at(s, bank))
    reserve(...at(s, bank), 1.65)
    for (let a of [-1, 1]) {
      let n = a * .31
      quad(pt(s, n, foot(s)), pt(r, n, foot(r)), cap(r, n, -.12), cap(s, n, -.12), '#c6b39d', 183, 1.2, (high(s) - foot(s)) * .485, [a * dz, 0, -a * dx])
      const edge = a * .417
      quad(cap(s, edge, -.21), cap(r, edge, -.21), cap(r, edge), cap(s, edge), '#eee5d5', 5, 1, .22, [a * dz, 0, -a * dx])
    }
    quad(cap(s, -.417), cap(s, .417), cap(r, .417), cap(r, -.417), '#f3eddb', 5, 1, 1, upVec)
    if (s === begin || r === end) {
      let t = s === begin ? s : r
      quad(pt(t, -.31, foot(t)), pt(t, .31, foot(t)), cap(t, .31), cap(t, -.31), '#c0b09b', 183, .25, 2)
    }
    if ((s - begin) % 6 === 0) {
      const t = s + .22, h = high(t), lo = foot(t)
      box(...pt(t, 0, (h + lo) / 2), .35, h - lo + .1, .84, '#b7ad9c', 5, facing)
      for (let a of [-1, 1]) box(...pt(t, .436 * a, h - .39), .24, .17, .036, '#f0b03c', 0, facing)
    }
    barrier(at(s, bank), at(r, bank), high(s) - foot(s), 'H4 retaining wall', .42)
  }
  levelBase = prior
}
brainSpaceWall()
// Anchor the café independently of the library entrance. Its original shopfront,
// map point and direction are retained below the first-floor overhang.
const coffeeFront = (() => {
  const [cx, cz, nx, nz] = [158.079, 14.822, -0.30934327779773185, 0.9509504384989552]
  const orient = Math.atan2(nx, -nz)
  const at = (u, v, y) => [cx - nz * u + nx * v, y, cz + nx * u + nz * v]
  const bandBox = (u, v, y, w, h, d, k, m = 5) => box(...at(u, v, y), w, h, d, k, m, orient)
  return { cx, cz, nx, nz, orient, at, bandBox }
})()
function cafeArcade() {
  const { at, bandBox: b } = coffeeFront
  const { point, panel, plane, signBoard } = localFace(coffeeFront)
  chunk(...point(-23.55, 0))
  const old = levelBase
  // Glass and canopy stay on the original axes, while the library is rotated above.
  b(-23.55, .77, 1.83, 10.53, 3.65, .31, '#25292a')
  panel(-23.55, .14, .966, 10.05, 3.35, '#afbac1', 49, 3, 1)
  b(-23.55, 1.64, 3.85, 10.41, .722, 3.8, '#ded3bc', 0)
  for (let side of [-1, 1]) {
    b(-23.55 + side * .82, 1.012, 1.50, 1.59, 2.76, .068, '#26363a', 9)
    b(-23.55 + side * .12, 1.117, 1.48, .041, .76, .078, '#dad3b8', 8)
    b(-23.55 + side * 1.68, 1.044, 1.77, .097, 3.39, .092, '#b4b4ac', 8)
    b(-23.55 + side * 5.19, 1.13, 1.76, .301, 3.6, .48, '#75332e')
  }
  // Lintel spans the covered south-side arcade. End columns sit clear of the glass.
  b(-27.01, 3.63, 4.203, 16.08, .29, 6.68, '#f0ebe0')

  for (let x of [-32.84, -30.29]) {
    panel(x, .36, .979, 2.19, 3.31, '#f5eee1', 44)
    b(x, .916, 1.05, 2.28, 1.28, .24, '#d69237')
    b(x, 1.009, 1.701, 2.29, .069, .248, '#f2e6c9')
  }
  for (let x of [-34.12, -31.56, -28.99]) b(x, 1.098, 2.1, .24, 4.19, .55, '#eee4d1')
  coffeeTerrace(coffeeFront)
  const coffee = point(-23.55, 4.31)
  place(...coffee, 'Café Coffee Day', 'CCD', 2)
  levelBase = null
  coffeeWalk(coffeeFront)
  floorArea(point(-23.55, 3.9), 5.71, .67)
  levelBase = old
}
function libraryOverhang(o) {
  // Only the upper two floors follow the projecting bay. Its ground floor opens
  // onto the original café, with collisions following the inset entrance line.
  const rise = o.floorH, at = (u, v, y) => o.at(u, v, y + rise)
  const bandBox = (u, v, y, ...rest) => o.bandBox(u, v, y + rise, ...rest)
  skinWall({ ...o, at, bandBox, h: o.h - rise, floors: o.floors - 1, aboveCafe: true })
}
function cafeCamera(u, v, y) {
  const p = coffeeFront.at(u, v, y), b = bldgById.get(118)
  p[1] += terrainAt(b.x, b.z)
  return p
}
function skinWall(o) {
  if (o.num === 121) return ensembleFacade(o)
  if (o.num === 118 && o.idx === 3) return libraryMurals(o)
  if (o.num === 118 && o.idx >= 8 && o.idx <= 11 && !o.aboveCafe) return libraryOverhang(o)
  if (sunbirdBlocks.has(o.num)) return sunbirdWall(o)
  const { num, h, l, bandBox: b, at, floors, floorH: fh, idx, major, orient } = o
  let dorm = !!hostelNumber[num], tall = num === 140, h8Col = num === 140 || num === 150, library = num === 118, admin = num === 120, lhc = num === 121
  let acad = academic.has(num) || [112, 113, 122, 129].includes(num)
  if (!dorm && !acad) { stockWall(o); return }
  const { panel, plane, point } = localFace(o)
  const finish = dorm ? (h8Col ? '#f3deba' : '#fdfdf9') : admin ? '#fffcf7' : '#fffdfa'
  let stair = academyTowers.has(num) && l < 7.05 || l < 2.99 || lhc && idx === 34 || admin && [15, 17].includes(idx)
  panel(0, -.16, 0, l, h + .65, finish, admin || library ? 176 : 52, Math.max(1, l / 6.4), Math.max(1, h / 6.4))
  let bay = dorm ? (tall ? 3.24 : 3.44) : admin ? 3.64 : lhc ? 5.65 : 3.88
  let n = Math.max(1, Math.round(l / bay)), step = l / n
  if (!stair) {
    const thick = dorm ? .53 : admin ? .49 : lhc ? .64 : .43, depth = tall ? .895 : admin ? .52 : lhc ? .82 : dorm ? .535 : .68
    const reveal = h8Col ? '#a9855e' : dorm ? '#bfb9ae' : '#c0b2a0'
    let guard = 0
    for (let j = 0; j < floors; j++) {
      let y = j * fh
      let light = (j + num + idx) % 5
      if (h8Col && j === 0) {
        panel(0, .16, .024, l, fh - .16, '#867153', 49, n)
        b(0, .1, fh - .03, l, .64, 1.66, '#92603c')
        continue
      }
      let margin = dorm ? .36 : admin ? .143 : .226, openH = fh - (dorm ? .71 : admin ? .374 : .44)
      let m = h8Col ? 48 : dorm ? (light === 0 ? 47 : 46) : admin || library || lhc || num === 116 || num === 117 ? (light === 2 ? 45 : 44) : 50
      if (lhc && j === 0) m = 49
      panel(0, y + margin, .03, l, openH, white, m, n, 1)
      if (dorm) {
        b(0, .155, y + fh - .055, l, .71, depth * 1.58, h8Col && j >= floors - 2 ? '#ad774c' : h8Col ? '#f3e2c4' : '#f6f4ea')
        if (h8Col) b(0, .23, y + .31, l, .38, tall ? 1.08 : .82, '#d6af7c')
      } else {
        b(0, .095, y + fh - .04, l, .28, depth * 1.77, '#e6e0d3')
        if (!lhc || j !== 0) {
          let k = y + margin + openH * .432
          b(0, .112, k, l, .107, .306, '#c8c1b2')
          if (admin || library) b(0, .076, y + .723, l, 1.14, .146, '#e2a23e')
        }
      }
      if (lhc && j === 1) b(0, .145, h - .095, l, .66, 1.66, limestone)
    }
    const keptSeed = seed
    envelope(o, acad, dorm, tall, admin, library, lhc, n, step, depth, finish, h8Col)
    seed = keptSeed; chunk(o.cx, o.cz)
    for (let j = 0; j <= n; j++) {
      let u = (j - n * .5) * step, end = j === 0 || j === n
      let accent = h8Col && j % 6 === 2
      let width = end ? .48 : accent ? 1.17 : (admin && j % 2 === 0 ? 1.46 : dorm && j % 2 === 0 ? .74 : thick)
      if (end) u += (j === 0 ? 1 : -1) * width * .48
      b(u, depth * .47, h / 2 + .11, width, h + .57, depth + .07, accent ? terracotta : finish)
      if (!end && dorm && j % 2 === 0 && !h8Col) {
        panel(u, .58, depth + .054, .48, h - .93, '#605452')
        for (let k = 1; k < floors; k++)panel(u, k * fh - .3, depth + .062, width, .58, '#e1ded4')
      }
      if ((h8Col || acad) && l > 15 && !end && j % 3 === 0) b(u, .17, h / 2, .169, h + .21, depth + 1.1, accent ? terracotta : finish)
    }
  }
  b(0, .14, h + .46, l + .086, .81, .73, finish)
  b(0, .108, h + .913, l + .17, .122, .86, h8Col ? '#d6af7c' : '#e4e1d8')
  b(0, .115, .13, l, .34, .73, h8Col ? '#867153' : '#a29683')
  if (num === 150 && l > 18) b(0, .35, h - .62, l, .72, .95, terracotta)
  if (academyTowers.has(num) && l > 17) {
    // Solid lift cores break the roofline and divide the paired bays.
    let u = l * .5 - 1.99
    b(u, .25, h * .5 + 1.35, 4.02, h + 2.7, 2.09, '#efe2cc')
    panel(u, .03, 1.317, 4, h + 2.69, finish, 52, 1, 4)
    for (let j = 0; j < floors; j++)panel(u - .76, j * fh + 1.13, 1.347, 1.22, 1.59, '#f9f2df', 58)
    panel(u + 1.69, .32, 1.343, .38, h + .75, '#b2753d')
    b(u, .12, h + 2.78, 4.24, .21, 2.43, limestone)
    for (let z of [-1, 1]) b(l * .33 * z, .19, h + .31, .232, h * .054, 1.17, finish)
    if (l > 23 && idx % 2 === 0) {
      let v = -l * .5 + 2.17
      b(v, .04, h * .5 + .51, 4.43, h + 1.04, 1.83, '#d9ab66')
      panel(v, .66, .966, 2.39, h + .06, '#96a7b3', 49, 1, floors)
    }
  }
  if (tall && l > 30) {
    let count = l > 75 ? 4 : 2
    for (let j = 0; j < count; j++) {
      const u = (j / (count - 1) - .5) * (l - 7.6), edge = j === 0 || j === count - 1, extra = edge ? 1.9 : 2.3
      b(u, .296, h / 2 + extra / 2, edge ? 5.63 : 4.9, h + extra, 3.38, edge ? '#eddbb9' : '#ba8557')
      if (edge) {
        for (let jf = 0; jf < floors; jf++)panel(u, jf * fh + .315, 2.065, 2.63, fh - .41, '#f6e8c9', 58, 1, 1)
        b(u - 2.62, 1.7, h / 2 + 1, .227, h + 2, .91, '#f2e2bf')
      } else {
        panel(u, .59, 2.002, 2.53, h + 1.2, '#c4d1db', 49, 1, 9)
        for (let side of [-1, 1]) b(u + side * 1.58, 1.72, h * .51, .36, h + 2.3, 1.22, '#9e6648')
      }
    }
    b(0, .41, h - .71, l, .86, 1.95, terracotta)
  }
  if (num === 156 && idx === 3) {
    for (let u of [-l * .5 + 2.8, 0, l * .5 - 2.8]) b(u, -2.1, h + 1.37, 4.74, 2.65, 3.58, '#e5e2d8')
  }
}


function portal(o) {
  viewsAt.set(o.num, o)
  if (o.num === 137) return shoppingEntry(o)
  if (o.num === 121) { viewsAt.set(o.num, o); return }
  if (o.num === 139) return visitorsEntry(o)
  if (sunbirdBlocks.has(o.num)) return sunbirdEntry(o)
  if (![118, 120, 140, 156].includes(o.num)) { stockEntry(o); return }
  const { num, l, h, at, bandBox: b, orient, nx, nz } = o, { panel, plane, point, signBoard } = localFace(o)
  const lib = num === 118, admin = num === 120, host = num === 156, tall = num === 140, w = lib ? 18.1 : admin ? 16.8 : tall ? 14.4 : 12.9
  const porchH = lib ? 9.14 : admin ? 4.42 : tall ? 5.32 : 3.77, d = lib ? 7.27 : admin ? 6.8 : tall ? 5.88 : 5.83
  const center = point(0, 0)
  let P = point(0, d)
  portalPad(o, d, w)
  function stony(u, v, y, w, h, th, k = '#eeece4') {
    b(u, v, y, w, h, th, k)
    panel(u, y - h / 2, v + th / 2 + .01, w, h, '#fffefa', 52, Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 6)))
  }
  b(0, .793, porchH / 2, w * .83, porchH, 1.54, '#262b2d')
  panel(0, .24, 1.58, w * .745, porchH - .32, '#81898f', 49, 3, lib ? 3 : 1)
  b(0, 1.69, 1.77, 4.86, 2.8, .26, '#1a2027')
  for (let j of [-1, 1]) {
    panel(j * 1.12, .56, 1.838, 2.18, 2.45, '#8b9496', 49)
    b(.138 * j, 1.883, 1.72, .046, .87, .048, chrome, 8)
  }
  let stairW = lib ? 18.5 : w * .73
  const toe = d + 1.36
  for (let j = -stairW * .5; j < stairW * .5 - .01; j += .54) {
    let left = point(j, toe), right = point(j + .54, toe)
    if ([left, right].every(p => !nearby(...p).some(r => r.L && roadDist(...p, r) < r.w + .45))) barrier(left, right, .47, 'Entrance steps', .115).vehicleOnly = lib
  }
  let stairs = host ? 3 : 4
  b(0, (d + .15) / 2, .235, stairW, .47, d + .1, lib ? '#685e52' : '#aaa197')
  for (let j = 0; j < stairs; j++) {
    let width = stairW - .22 * j, sy = .46 / stairs
    b(0, d + 1.24 - j * .388, (j + .5) * sy, width, sy, .52, lib ? '#423e3c' : '#968c7d')
    b(0, d + 1.508 - j * .388, (j + 1) * sy, width, .035, .03, '#cbc2ae')
  }
  if (lib) {
    // Curved entrance drum, individual radial column faces and two glazed stair towers.
    for (let s of [-1, 1]) {
      let u = 10.71 * s
      stony(u, .59, 7.95, 5.43, 16.18, 4.52)
      panel(u - s * .87, 3.65, 2.87, 1.19, 10.46, '#e7eff7', 49, 1, 6)
      b(u, .68, 16.1, 5.59, .19, 4.71, '#e6e4dc')
    }
    stony(0, .52, 11.43, 17.67, 5.31, 3.5)
    function arc(t, y, e = 0) {
      let a = (.5 - t) * 1.89
      return at((11.14 + e) * S(a), -3.67 + (11.14 + e) * C(a), y)
    }
    function engraved(text) {
      const first = nextTile
      for (let i = 0; i < 4; i++) {
        ctx.clearRect(0, 0, 256, 256); ctx.save()
        ctx.font = 'bold 78px ' + signFamily(text)
        ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillStyle = '#252425'
        ctx.translate(512 - 256 * i, 131); ctx.scale(940 / ctx.measureText(text).width, 2.52); ctx.fillText(text, 0, 0)
        ctx.restore(); upload(nextTile++)
      }
      return first
    }
    const hindi = engraved('केन्द्रीय पुस्तकालय एवं कम्प्यूटर केन्द्र')
    const english = engraved('CENTRAL LIBRARY & COMPUTER CENTRE')
    for (let j = 0; j < 48; j++) {
      let a = j / 48, q = (j + 1) / 48
      let p = arc(a, 9.08), r = arc(q, 9.08), N = uni([(p[0] - r[0]) * -1, 0, r[2] - p[2]])
      let norm = [-N[2], 0, N[0]]
      quad(p, r, arc(q, 12.47), arc(a, 12.47), '#f4f2e9', 5, 1, 1, norm)
      tri(arc(a, 12.47), arc(q, 12.47), at(0, 0, 12.47), shadeStone, 5, [0, 1, 0])
      tri(p, r, at(0, 0, 9.08), '#c5bcb0', 5, [0, -1, 0])
      if (j % 4 === 0) tube(arc(a, 9.08, .017), arc(a, 12.46, .017), .018, '#a1998a', 0, 4)
      if (j >= 8 && j < 40) for (let [tk, y, hh] of [[hindi, 10.79, .98], [english, 9.83, .87]]) {
        let part = Math.floor((j - 8) / 8)
        for (let [t, v] of [[a, 1], [q, 1], [q, 0], [a, 1], [q, 0], [a, 0]]) push(arc(t, y + (1 - v) * hh, .046), norm, rgb(white), .002 + .996 * (t * 6 - 1 - part), .015 + v * .97, tk + part)
      }
    }
    for (let j = 0; j <= 5; j++) {
      let t = j / 5, theta = (.5 - t) * 1.89, p = arc(t, 4.77, -.47)
      box(...p, 1.03, 8.95, 1.07, '#efebe1', 52, orient + theta)
      pinObject([p[0], p[2]], .576, 9.1, 'Library column')
    }
    for (let side of [-1, 1]) {
      let u = side * 10.55
      let t = point(u, d + 1.52)
      bush(...t, 2.32); bush(...point(u, d + 2.8), 1.78)
      for (let j = 0; j < 4; j++)bush(...point(side * (11.7 + j * 1.64), d + 2.03), 1.71, j % 2 === 0)
    }
    cafeArcade(); chunk(...center)
    pinObject(point(0,16.9), .89, 2.25, 'Sculpture')
  } else {
    let color = tall ? '#c79863' : '#f1efe8'
    for (let side of [-1, 1]) {
      let u = side * w * .39
      b(u, d - .66, porchH / 2, admin ? .96 : .74, porchH, admin ? 1.38 : .86, color)
      pinObject(point(u, d - .66), .49, porchH, 'Portico column')
    }
    b(0, d * .5, porchH, w + .47, .38, d + 1.46, color)
    b(0, d + .45, porchH + .47, w + .47, 1.26, .61, color)
    b(0, d + .46, porchH - .16, w + .57, .096, .69, admin ? '#998e81' : '#c9c4b9')
    if (admin) {
      for (let side of [-1, 1]) {
        stony(side * 6.64, .83, 6.76, 1.68, 13.4, 1.72)
        stony(side * 5.26, .82, 6.26, .46, 4.03, 1.38)
        b(side * 5.55, 1.44, 2.4, 1.55, 4.62, .74, '#dbd6c6')
      }
      stony(0, 1.04, 11.73, 13.41, 3.29, 2.04)
      panel(0, 7.86, 1.28, 10.8, 2.27, '#a4acb3', 49, 3, 1)
      stony(0, 1.1, 6.74, 11.62, 2.62, 1.54)
      panel(0, 10.72, 2.13, 2.03, 2.03, white, 57)
      signBoard(0, porchH + .455, d + .779, 8.51, 1.16, 'प्रशासनिक भवन', 'ADMINISTRATIVE BUILDING', '#201c1a')
      // The entire approach is laid out together in administrationCourt().
    } else {
      signBoard(0, porchH + .464, d + .79, 5.27, 1.17, host ? 'छात्रावास - 7' : 'छात्रावास - 8', host ? 'HOSTEL - 7' : 'HOSTEL - 8', '#222426')
      if (host) {
        for (let s of [-1, 1]) {
          b(s * 6.68, 1.16, 3.81, 1.1, 7.56, 1.32, '#ecebe5')
          b(s * 4.1, 1.11, 3.51, .77, 6.99, 1.25, '#ebeae4')
        }
      } else {
        for (let s of [-1, 1]) {
          b(s * 8.18, 1.22, 7.68, 2.02, 15.37, 2.47, '#bf8852')
          panel(s * 9.05, .64, 2.47, .246, 13.88, '#926642')
        }
      }
    }
  }
  const e = point(0, d + .51)
  for (let sign of [-1, 1]) {
    let p = point(sign * (w * .44 + 1.86), d + .29)
    if (spotOK(...p)) bush(...p, 1.87, true)
  }
  floorArea(e, w * .45, .65)
  viewsAt.set(num, { ...o, d, w })
}
function gardenOval(o, u, v, rx, rz) {
  const { at } = o
  const rim = (t, r, y) => at(u + rx * C(t) * r, v + rz * S(t) * r, y)
  for (let i = 0; i < 36; i++) {
    let a = i * PI / 18, q = (i + 1) * PI / 18
    quad(rim(a, .11, .178), rim(a, 1, .178), rim(q, 1, .178), rim(q, .11, .178), '#b0c984', 2, 1, 1, upVec)
    quad(rim(a, 1, .072), rim(a, 1, .232), rim(q, 1, .232), rim(q, 1, .072), '#afa497', 5)
    let p = rim(a, .928, 0), r = rim(q, .928, 0)
    hedge([p[0], p[2]], [r[0], r[2]], .57, .68)
    if (i % 2 === 0) { p = rim(a, .53, 0); bush(p[0], p[2], 1.1, true) }
  }
}
function portalPad(o, d, w) {
  if (o.num === 120) return
  let { point, plane } = localFace(o), admin = o.num === 120, lib = o.num === 118, h7 = o.num === 156
  let span = admin ? 30 : lib ? 24.3 : h7 ? 32 : 22
  let pad = h7 ? 20.8 : admin ? 51 : lib ? 37 : 17
  for (let j = 0; j < 5; j++) {
    let l = j * span / 5, r = (j + 1) * span / 5
    const saved = levelBase; levelBase = null
    plane(0, (l + r) / 2, pad, r - l, admin ? .083 : .04, white, admin ? 54 : lib ? 61 : 54, 5.3)
    levelBase = saved
  }
  if (h7 || o.num === 140) {
    for (let s of [-1, 1]) {
      plane(s * 5.73, 13.7, 1.36, 24.4, .049, '#c89175', 3, 2.4)
      let p = point(s * 8.9, 12.21), q = point(s * 8.9, 18.4)
      mainFloors.push([p, o.orient, 8, false], [q, o.orient, 8, false])
    }
    if (h7) for (let i = 0; i < 89; i++)o.bandBox((i - 44) * .124, 28.32, .067, .074, .045, .45, '#403d36', 0)
  }
  let distance = lib ? 26 : admin ? 22 : 27
  let p = point(0, distance * .63)
  reserve(...p, distance * .76)
  porches.push({ x: p[0], z: p[1], r: w * .53 })
}


const buildingLabels = {
  1: 'Dining Hall 2 • Mess 2', 99: 'Staff Residences • F-Series', 100: 'Apartment Tower B', 101: 'Dining Hall 1 • Mess 1', 102: 'Dining Hall 3 • Mess 3', 103: 'Dining Hall 4 • Mess 4', 104: 'Institute Works (IWD) • E', 105: 'Ideation Hut Café • D-05',
  106: 'Infinity • AB1 (A-01)', 107: 'Elements • AB2 (A-02)', 108: 'Elements Annex • A-02', 109: 'Elements West Wing', 111: 'Cell • AB3 (A-03)', 114: '4D • AB4 (A-04)', 115: 'Therm • A-05', 116: 'Gravity • A-06', 117: 'Binary • A-07', 118: 'Central Library & CC • Lumen (A-08)', 120: 'Administrative Building • Plasma (A-09)', 121: 'Ensemble • LHC (A-10)', 123: 'Animal Facility', 124: 'Bicycle Parking', 125: 'Solvent Store', 127: 'BSL-3 Facility', 128: 'Rock Cutting Facility', 130: 'Manikarnika • Hostel 9 (B-09)', 211: 'Dining Hall • Hostel 9', 212: 'Hostel 9 • New Wing', 131: 'Dining Hall 5 • Mess 5', 132: 'Crescent • Sports Complex (C-02)', 133: 'Open Stage • C-03', 134: 'Institute Club & Crèche • D-01', 135: 'Community Centre • D-02', 137: 'Shopping Centre • D-03', 138: 'Health Centre • D-04', 139: 'Visitors’ Hostel • D-06', 140: 'Sky Lark • H8 (B-08)', 141: 'Dining Hall 6 • Mess 6', 142: 'Main Gate • Bhopal Bypass', 144: 'Apartment Tower A', 145: 'Single-bed Housing', 146: 'Substation 1 • E', 147: 'Substation 2A • E', 148: 'Substation 2 • E', 149: 'IWD Office • E', 150: 'Brain Space • H4 (B-04)', 151: 'Crane • H5 (B-05)', 152: 'Hawk • H1 (B-01)', 153: 'Eagle • H2 (B-02)', 154: 'Silver Bill • H3 (B-03)', 155: 'Swan • H6 (B-06)', 156: 'Sunbird • H7 (B-07)', 236: 'Director’s Residence • F-01'
}
const academic = new Set([106, 107, 108, 109, 111, 114, 115, 116, 117, 118, 120, 121])
const hostelIds = new Set([140, 150, 151, 152, 153, 154, 155, 156])
const bldgById = new Map()
// Building-local coordinates use u along the fascia and d towards the observer.
function frontage(num, center, orient, l, h) {
  const [cx, cz] = center, nx = S(orient), nz = -C(orient)
  const at = (u, d, y = 0) => [cx + u * C(orient) + d * nx, y, cz + u * S(orient) + d * nz]
  const bandBox = (u, d, y, w, t, b, col, m = 5) => box(...at(u, d, y), w, t, b, col, m, orient)
  return { num, at, bandBox, cx, cz, nx, nz, l, h, orient }
}
function facet(obj, j) {
  let a = obj.poly[obj.edges[2 * j]], b = obj.poly[obj.edges[2 * j + 1]]
  return frontage(obj.num, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], Math.atan2(b[1] - a[1], b[0] - a[0]), dist2(a, b), obj.h)
}
function levelAt(n, fn) {
  const obj = bldgById.get(n), save = levelBase
  levelBase = terrainAt(obj.x, obj.z); chunk(obj.x, obj.z); fn(viewsAt.get(n), obj)
  levelBase = save
}
function districtPaving(a, b, w, edge = .48, tex = 54, y = .106) {
  const l = dist2(a, b), n = Math.ceil(l / 1.3), f = (k) => [mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]
  for (let i = 0; i < n; i++) {
    let p = f(i), q = f(i + 1); chunk(...p)
    let dx = (a[1] - b[1]) / l, dz = (b[0] - a[0]) / l
    let v = (p, d, h) => [p[0] + dx * d, h, p[1] + dz * d]
    const span = (lo, hi, m, c, h) => {
      const k = rgb(c)
      for (let pt of [v(p, lo, h), v(p, hi, h), v(q, hi, h), v(p, lo, h), v(q, hi, h), v(q, lo, h)])
        push(pt, upVec, k, pt[0] / 4, pt[2] / 4, m)
    }
    for (let j = -3; j < 3; j++)span(j * w / 6, (j + 1) * w / 6, tex, '#f5f5ee', y)
    if (edge) for (let s of [-1, 1]) span(s * w / 2, s * (w / 2 + edge), 3, '#e59379', y - .01)
  }
}
function canopy(o, u, v, width, depth, spring, rise, color, skin, spac = .95, trim = '#adb9c2') {
  const p = (x, t, r = 0) => o.at(u + x, v - (depth * .5 + r) * C(t), spring + (rise + r) * S(t))
  for (let j = 0; j < 18; j++) {
    let a = j * PI / 18, b = (j + 1) * PI / 18, mid = (a + b) / 2
    const Y = S(mid) * depth * .5, Z = -C(mid) * rise, r = hypot(Y, Z)
    quad(p(-width / 2, a), p(width / 2, a), p(width / 2, b), p(-width / 2, b), color, skin, width / 2, .35, [o.nx * Z / r, Y / r, o.nz * Z / r])
    for (let s of [-1, 1]) {
      let x = s * width / 2
      quad(p(x, a), p(x, b), p(x, b, -.19), p(x, a, -.19), trim, 8, 1, 1, [C(o.orient) * s, 0, S(o.orient) * s])
    }
  }
  const count = Math.round(width / spac)
  for (let i = 0; i <= count; i++)for (let j = 0; j < 12; j++) {
    let x = width * (i / count - .5)
    tube(p(x, j * PI / 12, .012), p(x, (j + 1) * PI / 12, .012), .038, trim, 8, 4, .038, false)
  }
  for (let s of [-1, 1]) o.bandBox(u, v + s * (depth / 2 - .05), spring - .08, width, .17, .12, trim, 8)
}
function balusters(o, x, z, h, w, height = 1.15) {
  for (let y of [.08, height]) o.bandBox(x, z, h + y, w, .071, .072, '#e2e2df', 8)
  const n = Math.ceil(w / .32)
  for (let j = 0; j <= n; j++)o.bandBox(x + w * (j / n - .5), z, h + height * .5, j % 8 ? .035 : .067, height, .049, '#e5e1dc', 8)
}
function roofPanel(obj, color) {
  const q = i => cp(obj.poly[obj.tris[i]], obj.h)
  for (let i = 0; i < obj.tris.length; i += 3)tri(q(i), q(i + 1), q(i + 2), color, 5, upVec)
}
function dappledMaterials() {
  const before = seed; seed = 45862; ctx.save()
  paint('#ffffff'); upload(184); upload(185)
  // Stone with a cut floral grille.
  paint('#ffefcf')
  for (let i = 0; i < 8; i++)for (let j = 0; j < 8; j++) {
    let a = (i + .5) * 32, b = (j + .5) * 32; ctx.fillStyle = '#765334'
    for (let l = 0; l < 4; l++) {
      ctx.save(); ctx.translate(a, b); ctx.rotate(l * PI / 2 + .785)
      ctx.beginPath(); ctx.ellipse(0, 8, 3.3, 6.8, 0, 0, TAU); ctx.fill(); ctx.restore()
    }
    paint('#92683e', a - 2, b - 2, 4, 4)
  }
  upload(186)
  for (let id = 187; id <= 188; id++) {
    let blue = id === 187
    paint(blue ? '#f4eddf' : '#214664')
    function limb(x, y, theta, l, w, n) {
      let a = x + C(theta) * l, b = y + S(theta) * l
      ctx.lineCap = 'round'; ctx.lineWidth = w
      ctx.strokeStyle = blue ? (n > 3 ? '#216d76' : n > 1 ? '#4e6064' : '#885846') : (n > 2 ? '#e4b767' : '#f9eab5')
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + C(theta + .24) * l * .6, y + S(theta + .24) * l * .6, a, b); ctx.stroke()
      if (n) {
        for (let k of [-1, 1]) limb(a, b, theta + k * (.38 + rnd() * .59), l * (.61 + .17 * rnd()), Math.max(1.2, w * .66), n - 1)
        if (n > 3) limb(a, b, theta + .2, l * .63, w * .63, n - 1)
      } else {
        ctx.fillStyle = blue ? choose(['#537e78', '#7b4b36', '#a77447']) : '#ead9a3'
        ctx.beginPath(); ctx.ellipse(a, b, 2.6, 4, theta, 0, TAU); ctx.fill()
      }
    }
    limb(128, 260, -PI / 2, 72, 15, 6); upload(id)
  }
  // Paired louvred sashes, deep reveals, coloured plaster and cream trim.
  for (let k = 189; k <= 190; k++) {
    paint('#fff5dc'); paint('#d2b486', 9, 9, 238, 238); paint('#5c4a38', 14, 12, 230, 222)
    paint('#897661', 24, 33, 204, 192)
    for (let x of [32, 131]) {
      paint('#dbd3bd', x, 40, 96, 179)
      let g = ctx.createLinearGradient(0, 52, 0, 212); g.addColorStop(0, '#23292a'); g.addColorStop(1, k === 189 ? '#536269' : '#988372')
      paint(g, x + 5, 45, 86, 169)
      for (let y = 62; y < 213; y += 11)paint('#b4b09d90', x + 5, y, 86, 1.8)
      paint('#e6dac7', x + 5, 86, 86, 4)
    }
    paint('#fff2d5', 6, 235, 244, 12); upload(k)
  }
  for (let m = 191; m <= 193; m++) {
    let palette = [['#854723', '#db9332', '#f5b634', '#ffcf4c'], ['#55793a', '#b2bb68', '#f8e990', '#f4eeba'], ['#62834a', '#cedca3', '#e4ecc6', '#fffaed']][m - 191]
    paint(palette[0])
    for (let i = 0; i < 6300; i++) {
      let x = rnd() * 256, y = rnd() * 256
      ctx.fillStyle = i < 4900 ? palette[i % 2] : palette[2 + i % 2]
      ctx.beginPath(); ctx.arc(x, y, (i < 4900 ? 3.8 : 1.9) * (.55 + rnd()), 0, TAU); ctx.fill()
    }
    upload(m)
  }
  paint('#ebebec')
  for (let i = 0; i < 256; i += 16) { paint('#9eaaa7', i, 0, 2, 256); paint('#fcfcfa', i + 2, 0, 2, 256) }
  upload(194)
  paint('#cfdad8')
  for (let i = 0; i < 256; i += 32) {
    paint('#394843', i, 2, 30, 29); paint('#8d9d98', i + 2, 3, 24, 25)
    for (let j = 0; j < 256; j += 32)paint('#465453', i + 1, j + 2, 29, 27)
  }
  upload(195)
  paint('#ffffff'); upload(254)
  paint('#969696')
  for (let i = 0; i < 11960; i++) {
    const b = 90 + Math.floor(166 * rnd())
    oval2(256 * rnd(), 256 * rnd(), .9 + 3.3 * rnd(), .63 + 1.16 * rnd(), 'rgb(' + b + ',' + b + ',' + b + ')', rnd() * PI)
  }
  upload(255)
  seed = before; ctx.restore()
}
dappledMaterials()
function landmarkDetails() {
  const save = seed, done = new Set()
  for (const r of roads) {
    if (['Ensemble walk', 'Lawn ramp', 'Upper walk', 'Manikarnika walk', 'Mess walk'].includes(r.name)) {
      let a = [r.x, r.z], b = [r.x + r.dx, r.z + r.dz]
      districtPaving(a, b, 2 * r.w)
      // Flush joins keep the tiles continuous at the meeting of two paths.
      for (let id of [r.u, r.v]) {
        if (done.has(id) || id === 726) continue
        done.add(id)
        const [x, z] = geo.nodes[id], k = rgb('#efeee7')
        chunk(x, z)
        for (let i = 0; i < 18; i++) {
          const t = i * TAU / 18
          for (let a of [[x, z], [x + r.w * C(t), z + r.w * S(t)], [x + r.w * C(t + TAU / 18), z + r.w * S(t + TAU / 18)]]) {
            push(cp(a, .098), upVec, k, a[0] / 4, a[1] / 4, 54)
          }
        }
      }
    }
  }
  levelAt(121, ensembleRoof)
  levelAt(118, librarySolar)
  levelAt(120, adminRoof)
  levelAt(211, hostelGate)
  lhcLawn()
  administrationCourt()
  fountain()
  seed = save; levelBase = null
}
// Two storeys on the outside of Ensemble. The lecture theatre rises behind the facade.
function ensembleFacade(o) {
  const { idx, l, h, at, orient, bandBox: b } = o, { panel, point } = localFace(o)
  const long = l > 6, auditorium = [7, 9, 15, 17, 34].includes(idx)
  panel(0, -.22, 0, l, h + .43, '#fdf9ef', 52, l / 5, 1.8)
  b(0, .08, h + .1, l + .12, .47, .44, limestone)
  if (!long) return
  const bays = Math.max(1, Math.round(l / (auditorium ? 3.4 : 4.45))), pitch = l / bays
  for (let i = 0; i < bays; i++) {
    let u = -l / 2 + (i + .5) * pitch, w = pitch - .44
    if ((idx === 12 || idx === 9) && Math.abs(u) < 3.6) continue
    if (!auditorium && i % 4 === 0) continue
    panel(u, .22, .055, w, 6.92, '#a69b80', 5)
    b(u, .081, 1.02, w, 1.65, .12, '#e2aa51')
    panel(u, 1.79, .19, w, 2.49, '#afbdc0', 49)
    b(u, .13, 5.62, w, 2.71, .19, i % 3 === 0 ? '#e8af49' : '#ecb452')
    b(u, .27, 4.28, w, .15, .44, limestone)
    for (let j of [-1, 0, 1]) b(u + j * w * .265, .239, 3.02, .046, 2.49, .049, '#595752', 8)
    b(u, .247, 3.72, w, .051, .046, '#474745', 8)
  }
  for (let i = 0; i <= bays; i++) {
    const u = -l / 2 + i * pitch
    if ((idx === 12 || idx === 9) && Math.abs(u) < 3.3) continue
    b(u, .29, 3.81, .46, 7.71, .79, limestone)
  }
  b(0, .29, 7.83, l + .38, 1.49, .78, '#faf6e9')
  if (idx === 12 || idx === 9) {
    // ICH (Indian Coffee House) entrances on BOTH orange- & blue-highlighted LHC walls
    const { signBoard } = localFace(o)
    const du = idx === 9 ? -1.45 : 0
    const sw = idx === 9 ? 5.25 : 6.45
    panel(du, 0, .26, sw - .3, 3.65, '#2b2420', 49)
    for (let k = -2; k <= 2; k++) b(du + k * (sw - .5) / 4, .30, 1.82, .07, 3.62, .11, chrome, 8)
    b(du, .30, 2.95, sw - .2, .11, .12, chrome, 8)
    b(du, .72, 3.86, sw + .55, .86, 1.42, '#5a3222', 0)
    b(du, .72, 4.34, sw + .75, .12, 1.56, '#e8d5b5', 5)
    signBoard(du, 3.86, 1.44, sw, .74, 'ICH • INDIAN COFFEE HOUSE', 'LHC CAFETERIA • इंडियन कॉफी हाउस', '#fff8e6', '#5a3222')
    for (let k = 0; k < 2; k++) b(du, .75 + k * .22, .08 + k * .08, sw + .35 - k * .3, .16, 1.85 - k * .4, '#a69d92')
  }
  if (idx === 2 || idx === 32) {
    b(-1, 1.08, 3.36, 3.42, 6.92, 2.32, '#db8e23')
    barrier(point(-2.7, 1.08), point(.7, 1.08), 6.8, 'Service riser', 1.07)
  }
}
function entryFrame(o, x, w, d, label, sub, gold = false) {
  const { bandBox: b } = o, { panel, signBoard, point } = localFace(o)
  panel(x, 0, .87, w - .25, 3.8, '#383c3c', 49)
  for (let k = -3; k <= 3; k++)b(x + k * (w - .4) / 6, .91, 1.82, .066, 3.64, .095, chrome, 8)
  b(x, .92, 3.08, w, .108, .12, chrome, 8)
  b(x, d / 2, 3.96, w + .69, .87, d + .5, gold ? '#f4bc50' : limestone)
  for (let k of [-1, 1]) {
    let a = x + k * (w * .5 - .17)
    b(a, d - .23, 1.81, .41, 3.66, .48, limestone)
    obstacle(...point(a, d - .23), .48, .48, 3.6, 'Porch column', .265)
  }
  for (let k = 0; k < 3; k++)b(x, d * .5, .095 + k * .095, w + .72 - k * .2, .19, d + 2.3 - k * .59, '#a19e9a')
  signBoard(x, 3.96, d + .27, w - .37, .806, label, sub)
  barrier(point(x - w * .5, 1), point(x + w * .5, 1), 3.73, 'Glass doors', .12)
}
function ensembleDoor(o) {
  entryFrame(o, 0, 9.3, 4.4, 'व्याख्यान कक्ष परिसर', 'ENSEMBLE • LECTURE HALL COMPLEX')
  const { plane, point } = localFace(o)
  plane(0, 4.85, 15, 9.69, .11, '#dedaca', 54, 6)
  reserve(...point(0, 6), 13)
}
function ensembleRoof() {
  const a = lawnAngle, f = geoFrame(...quadOrigin, a), p = (u, v) => flat(f, u, v)
  function mass(u, v, w, d, h) {
    chunk(...p(u, v))
    box(...f(u, v, 8.57 + h * .5), w, h, d, '#f4f0e7', 52, a)
    box(...f(u, v, 8.57 + h + .04), w + .22, .14, d + .22, '#bbbbb3', 5, a)
    for (let s of [-1, 1]) {
      box(...f(u + s * w / 2, v, 8.61 + h), .19, .53, d, limestone, 5, a)
      box(...f(u, v + s * d / 2, 8.61 + h), w, .53, .19, limestone, 5, a)
      if (h > 2.35) {
        let n = Math.round(d / 5.3)
        for (let i = 0; i < n; i++) {
          let z = v + d * ((i + .5) / n - .5)
          box(...f(u + s * (w * .5 + .09), z, 8.52 + h * .5), .08, h - 1.07, d / n - .54, '#d0c8bd', 52, a)
          box(...f(u + s * (w * .5 + .24), z, 8.59 + h - .47), .5, .12, d / n - .41, '#f0ede3', 5, a)
        }
      }
    }
  }
  mass(-115, -25.1, 29.4, 40, 2.87)
  mass(-115.4, 11.2, 33, 32.4, 1.41)
  mass(-105, 3, 8, 10, 2.03)
  const bow = frontage(121, p(-115, 12), a + PI / 2, 32, 12)
  canopy(bow, 0, 0, 29, 15, 10.07, 2.13, '#c2cbd0', 194, 1.53, '#eae7df')
  for (let s of [-1, 1]) for (let i = -7; i <= 7; i++) {
    let h = 2.1 * Math.sqrt(1 - i * i / 56.25)
    bow.bandBox(s * 14.48, i, 10 + h * .5, .113, h, 1.015, '#dbdcd9')
  }
  for (let t of [-37, -31, -25, -19, -13]) solarBank(...f(-115, t, 11.55), a, 18, 3.49)
  for (let k = 0; k < 6; k++) {
    let q = -141.8 + k * 3.85
    box(...f(q, 5.7, 9.21), 2.34, 1.26, 1.42, '#dadbd9', 5, a)
    disk(...f(q, 5.7, 9.874), .49, '#424647', 8, 10)
  }
  // Low portico and shaded bays on the field side.
  chunk(...p(-143, -28))
  box(...f(-139.56, -34, 2.01), 8.32, 4.21, 19.6, '#fbf7e9', 52, a)
  box(...f(-140.21, -34, 4.32), 9.94, .45, 20.4, limestone, 5, a)
  let t = frontage(121, p(-143.77, -34), a - PI / 2, 19.6, 4.1), { panel } = localFace(t)
  for (let j = -1; j <= 1; j++)panel(j * 5.84, 1.2, .033, 4.62, 2.32, '#8b9694', 49)
  for (let j of [-43.8, -24.2]) barrier(p(-143.77, j), p(-134.5, j), 4.11, 'Ensemble wing')
  barrier(p(-143.77, -43.8), p(-143.77, -24.2), 4.11, 'Ensemble wing')
  for (let [u, v, w, d] of [[-139.3, -22.11, 11.87, 4.51], [-141.2, -7.56, 5.4, 7.23]]) {
    box(...f(u, v, 3.99), w, .42, d, limestone, 5, a)
    for (let s of [-1, 1]) for (let side of [-1, 1]) {
      let x = u + s * (w / 2 - .31), z = v + side * (d / 2 - .31)
      box(...f(x, z, 1.93), .38, 3.91, .38, limestone, 5, a)
      obstacle(...p(x, z), .43, .43, 4, 'Colonnade', .24)
    }
  }
  box(...f(-149.83, -1.48, 3.46), 2.34, 6.99, 3.04, '#ca8128', 5, a)
  barrier(p(-150.96, -2.91), p(-150.96, .04), 6.98, 'Ensemble stairwell', .23)
  // ONLY 2 diagonal ("cross") entrances on LHC (matching the yellow highlights; SW 3rd entrance & detached walkway roof removed!)
  {
    const nwFace = frontage(121, [66.6, -49.1], Math.atan2(-.783, .622), 6.8, 7.8)
    entryFrame(nwFace, 0, 6.2, 3.3, 'ENSEMBLE', 'LECTURE HALL COMPLEX', false)
    reserve(66.6, -49.1, 8.5)
    const seFace = frontage(121, [104.8, -34.6], Math.atan2(.883, .469), 6.8, 7.8)
    entryFrame(seFace, 0, 6.2, 3.3, 'LECTURE HALL COMPLEX', 'व्याख्यान कक्ष परिसर', true)
    reserve(104.8, -34.6, 11.5)
  }
  // ICH (Indian Coffee House) — white Ideation-Hut-style tensile tent replacing the old solid building #122!
  ichCafe()
}
function ichCafe() {
  const saveBase = levelBase
  const cx = 111.67, cz = -88.93
  levelBase = terrainAt(cx, cz)
  chunk(cx, cz)
  // Aligned with LHC idx=12 (ICH door) & b[122] footprint (21.55 × 10.32 m)
  const orient = Math.atan2(.881, .473) // outward normal [+0.881, -0.473] away from LHC
  const o = frontage(122, [cx, cz], orient, 21.2, 5.5)
  const { at, bandBox: b } = o, { point, signBoard } = localFace(o)
  reserve(cx, cz, 12.5)
  // Continuous warm terracotta-stone courtyard paving under the tent + apron connecting straight to ICH door
  b(0, -.35, -.04, 21.8, .36, 11.4, '#c49674', 54)
  b(0, -6.2, -.05, 16.5, .32, 3.8, '#ccb092', 54)
  // White tensile-membrane canopy (matching Ideation Hut's exact scalloped curved fabric geometry!)
  const hw = 10.35, hd = 5.05
  const anchors = [[-hw, hd], [0, hd], [hw, hd], [hw, 0], [hw, -hd], [0, -hd], [-hw, -hd], [-hw, 0]]
  const milk = '#fffaed', bone = '#e9e2cd'
  for (let i = 0; i < anchors.length; i++) {
    const [x, z] = anchors[i], [X, Z] = anchors[(i + 1) % anchors.length]
    const node = (r, t) => {
      const pull = .045 * Math.sin(t * PI) * r
      return at(mix(x, X, t) * (r - pull), mix(z, Z, t) * (r - pull), 3.65 + 3.10 * (1 - r) ** 2.28 - .28 * r * S(t * PI))
    }
    for (let j = 0; j < 9; j++) {
      const a0 = .05 + .105 * j, e0 = a0 + .105
      for (let k = 0; k < 5; k++) {
        const s = k / 5, t = (k + 1) / 5
        quad(node(a0, s), node(e0, s), node(e0, t), node(a0, t), (i + j) % 4 ? '#fff6e1' : '#fffaf0', 5, 1.2, 1.2, upVec)
      }
      tube(node(a0, 0), node(e0, 0), .03, '#d6cbb6', 0, 5, .03, false)
    }
    for (let k = 0; k < 6; k++) tube(node(1, k / 6), node(1, (k + 1) / 6), .058, bone, 8, 5, .058, false)
    const ax = x * .905, az = z * .885
    tube(at(ax, az, .05), at(ax, az, 3.45), .078, milk, 8, 7)
    tube(at(ax, az, .05), at(ax, az, .26), .145, '#dad4c8', 5, 8)
    tube(at(ax, az, 2.75), at(x, z, 3.66), .06, milk, 8, 6)
    tube(at(ax, az, 3.36), at(X * .905, Z * .885, 3.36), .056, milk, 8, 6)
    obstacle(...point(ax, az), .18, .18, 3.6, 'ICH tent post', .12)
  }
  // Central tensile mast cap, tension cables & warm pendant lantern
  tube(at(0, 0, 6.25), at(0, 0, 6.72), .68, milk, 5, 14, .46)
  tube(at(0, 0, 5.45), at(0, 0, 6.75), .115, bone, 8, 8)
  for (const [u, v] of anchors) tube(at(u * .905, v * .885, 3.30), at(0, 0, 5.85), .022, '#9b9284', 8, 4)
  tube(at(0, 0, 5.45), at(0, 0, 3.85), .02, '#45484a', 8, 5)
  tube(at(0, 0, 3.55), at(0, 0, 3.88), .22, '#ffe5a3', 13, 12, .12)
  { const lp = point(0, 0); addLightHead(lp[0], 3.52, lp[1], 1.0, .82, .48, 16, .85, 0, 1.35) }
  // Crisp ICH signboard facing outward toward campus path & LHC Lawn
  b(0, 4.62, 2.92, 4.8, .92, .14, '#5a3222', 0)
  signBoard(0, 2.92, 4.71, 4.45, .82, 'ICH', 'INDIAN COFFEE HOUSE', '#fff8e6', '#5a3222')
  // Ideation-Hut-style café tables & chairs with ceramic tea cups & saucers
  const teaCup = (u, v, filled = true, liftY = 0, tilt = 0) => {
    const ty = .95 + liftY
    tube(at(u, v, ty), at(u, v, ty + .018), .088, '#f5f2ea', 0, 10)
    tube(at(u + tilt * .01, v, ty + .018), at(u + tilt * .02, v, ty + .092), .046, '#ffffff', 0, 10, .039)
    if (filled) disk(...at(u, v, ty + .088), .039, '#6e3b1f', 0, 9)
    else disk(...at(u + tilt * .018, v, ty + .086), .036, '#3a2b22', 0, 9)
    // tiny handle loop on side of cup
    tube(at(u + .044, v, ty + .068), at(u + .066, v, ty + .054), .009, '#f2efe8', 0, 4)
    tube(at(u + .066, v, ty + .054), at(u + .042, v, ty + .032), .009, '#f2efe8', 0, 4)
  }
  const tables = [
    [-7.2, -2.0, 0.2, '#d63738'], [-2.4, -2.0, 1.1, '#287ac7'], [2.4, -2.0, 2.0, '#d63738'], [7.2, -2.0, 0.6, '#287ac7'],
    [-7.2, 2.1, 1.5, '#287ac7'], [-2.4, 2.1, 0.3, '#d63738'], [2.4, 2.1, 2.5, '#287ac7'], [7.2, 2.1, 1.2, '#d63738']
  ]
  for (let idx = 0; idx < tables.length; idx++) {
    const [u, v, r, col] = tables[idx]
    patioSet(o, u, v, r, col, 3)
    // Serve hot tea cups & saucers on the café tables
    teaCup(u + .16, v - .12, idx !== 5)
    if (idx % 2 === 0) teaCup(u - .18, v + .14, true)
  }
  // Person in a white dress standing beside table [-2.4, 2.1] picking up an empty tea cup!
  {
    const pu = -1.66, pv = 2.05
    const [sx, sz] = point(pu, pv)
    const pf = geoFrame(sx, sz, Math.atan2(.473, -.881)) // facing directly toward table [-2.4, 2.1]
    const whiteDress = '#fcfbf7', dressShade = '#eae7de', skin = '#d5a47e', hair = '#241c1a', shoe = '#4c3e36'
    const pAt = (x, y, z) => pf(x, z, y)
    // Feet & shoes resting cleanly on courtyard paving
    for (const side of [-.10, .10]) {
      tube(pAt(side, .12, .02), pAt(side, .24, .0), .055, skin, 0, 7)
      box(...pAt(side, .14, .06), .09, .065, .20, shoe, 0, orient)
    }
    // Flowing flared white dress skirt + crisp white bodice + subtle gold/cream belt
    tube(pAt(0, .24, 0), pAt(0, .62, -.02), .29, whiteDress, 0, 14, .21)
    tube(pAt(0, .62, -.02), pAt(0, 1.00, -.05), .21, dressShade, 0, 14, .145)
    tube(pAt(0, .98, -.05), pAt(0, 1.03, -.05), .158, '#c8b288', 0, 12, .158)
    tube(pAt(0, 1.02, -.05), pAt(0, 1.38, -.09), .165, whiteDress, 0, 12, .145)
    // Short puffy white sleeves
    tube(pAt(-.17, 1.34, -.09), pAt(-.22, 1.18, -.04), .062, whiteDress, 0, 8, .052)
    tube(pAt(.17, 1.34, -.09), pAt(.22, 1.20, -.03), .062, whiteDress, 0, 8, .052)
    // Neck, smooth rounded head & neat dark hair bun
    const ichOrb = (ox, oy, oz, rx, ry, rz, col) => {
      const lat = 7, lon = 10
      for (let a = 0; a < lat; a++) {
        const p0 = -PI / 2 + PI * a / lat, p1 = -PI / 2 + PI * (a + 1) / lat
        for (let c = 0; c < lon; c++) {
          const t0 = TAU * c / lon, t1 = TAU * (c + 1) / lon
          const pt = (p, t) => pAt(ox + rx * C(p) * C(t), oy + ry * S(p), oz + rz * C(p) * S(t))
          quad(pt(p0, t0), pt(p0, t1), pt(p1, t1), pt(p1, t0), col, 0)
        }
      }
    }
    tube(pAt(0, 1.37, -.09), pAt(0, 1.49, -.11), .050, skin, 0, 8, .046)
    ichOrb(0, 1.59, -.12, .102, .122, .104, skin)
    ichOrb(0, 1.635, -.115, .108, .092, .109, hair)
    ichOrb(0, 1.60, -.01, .062, .058, .054, hair)
    // Right arm reaching gracefully forward & down, hand picking up empty white ceramic tea cup!
    tube(pAt(.21, 1.20, -.03), pAt(.26, 1.04, .16), .042, skin, 0, 7, .036)
    tube(pAt(.26, 1.04, .16), pAt(.14, 1.05, .42), .036, skin, 0, 7, .031)
    const cupPt = pAt(.11, 1.06, .48)
    tube([cupPt[0], cupPt[1] - .01, cupPt[2]], [cupPt[0], cupPt[1] + .065, cupPt[2]], .048, '#ffffff', 0, 10, .040)
    disk(cupPt[0], cupPt[1] + .060, cupPt[2], .038, '#382a23', 0, 8) // empty cup interior
    // Left arm holding a small dark round serving tray at waist height
    tube(pAt(-.21, 1.18, -.04), pAt(-.24, 1.02, .12), .042, skin, 0, 7, .036)
    tube(pAt(-.24, 1.02, .12), pAt(-.16, 1.04, .29), .036, skin, 0, 7, .031)
    const trayPt = pAt(-.18, 1.05, .31)
    tube([trayPt[0], trayPt[1] - .015, trayPt[2]], [trayPt[0], trayPt[1] + .01, trayPt[2]], .20, '#3a2b24', 8, 14)
    tube([trayPt[0], trayPt[1] + .01, trayPt[2]], [trayPt[0], trayPt[1] + .07, trayPt[2]], .044, '#ffffff', 0, 9, .038)
    pinObject([sx, sz], .28, 1.72, 'ICH staff')
  }
  levelBase = saveBase
}
function lhcLawn() {
  const f = geoFrame(...quadOrigin, lawnAngle), p = (u, v) => flat(f, u, v)
  const footprint = [p(-96, -43.5), p(-41, -43), p(-41, -4), p(-95, -4)]
  fields.push({ poly: footprint, col: '#80a65b', type: 'lawn' })
  for (let [u, v, r] of [[-69, -23, 26], [-89, -26, 19], [-52, -25, 18], [-142, -16, 17], [-175, -17, 18], [-152, -24, 18], [-91, -44, 11]]) reserve(...p(u, v), r)
  for (let [u, v, w, d] of [[-67.1, -23.1, 22.7, 29.4], [-90.1, -22.94, 9.2, 28.1], [-144, -14.1, 14.8, 19.7]]) {
    tile([p(u - w / 2, v - d / 2), p(u + w / 2, v - d / 2), p(u + w / 2, v + d / 2), p(u - w / 2, v + d / 2)], '#a9d475', 2, .045, [w / 6.4, d / 6.4])
  }
  districtPaving(p(-96.5, -24), p(-77.4, -24), 3.9, .55, 54, .122)
  districtPaving(p(-132.4, -16.25), p(-160, -16.4), 3.16, .2, 61, .1)
  districtPaving(p(-160, -16.4), p(-184, -9), 2.85, .17, 61, .092)
  districtPaving(p(-163.7, -30.9), p(-157.3, -49.6), 2.8, .17, 61, .096)
  districtPaving(p(-157.3, -49.6), p(-150, -58), 2.8, .16, 61, .096)
  districtPaving(p(-150.5, -55), p(-150.5, -36), 3.82, .12, 54)
  chunk(...p(-160, -28.41)); disk(...f(-160, -28.41, .142), 1.98, '#89ab55', 2, 28); globe(...p(-160, -28.41), 3.5)
  oval(...p(-160, -28.41), 2.02, 2.02, .17, '#e2ded4', .158, 36)
  for (let i = 0; i < 10; i++)bush(...p(-160 + 1.28 * C(TAU * i / 10), -28.41 + 1.28 * S(TAU * i / 10)), .56, i % 2)
  // Stone flags on grass meet the one broad stair, aligned with the gallery opening.
  for (let i = 0; i < 17; i++)for (let j = -1; j <= 1; j++) {
    let u = -74.48 + i * 1.337, z = axisStair + 1.37 * j
    chunk(...p(u, z)); rectAt(f, u, z, 1.215, 1.238, .094, j == 0 ? '#c3ada0' : '#bba69c', 5)
  }
  trace([p(-78, axisStair), p(-52, axisStair)], '#cf967b', 4.06)
  levelBase = lowerGrade
  const gap = 2.18
  function sector(t, ix) {
    const [a, b, c, d] = breakLine(t)
    return [[a, b], [b, c], [c, [c[0], axisStair - gap]], [[c[0], axisStair + gap], d]][ix]
  }
  for (let j = 0; j < 4; j++) {
    const t0 = j * run / 4, t1 = (j + 1) * run / 4, h = (j + 1) * .64 + .075
    for (let i = 0; i < 4; i++) {
      function piece(start, end, low, high, col, tex, side) {
        const [a, b] = sector(start, i), [c, d] = sector(end, i)
        const q = [a, b, d, c].map(t => p(...t))
        plinth(q, low, high, col, tex, side)
        if (tex === 2) trace(q, '#77aa55')
        else if (start === t0) trace(q, '#eee3ce')
      }
      piece(t0, t1, -.38, h - .042, '#c9c2b0', 5, '#bab39f')
      piece(t0, t0 + .55, h - .062, h + .038, '#ebe4d3', 5, '#dad4c2')
      piece(t0 + .55, t1, h - .04, h + .014, '#a4cf79', 2)
      const [a, b] = sector(t0 + .02, i)
      barrier(p(...a), p(...b), .67, 'LHC seating tier', .072)
    }
  }
  // 16 risers, four short landings. Each landing is level with its seating row.
  for (let j = 0; j < 16; j++) {
    let r = j % 4, w = r === 3 ? run / 4 - 1.17 : .39, u = footStepX + Math.floor(j / 4) * run / 4 + .39 * r, h = (j + 1) * .16 + .108
    chunk(...p(u, axisStair))
    box(...f(u + w / 2, axisStair, h / 2 - .22), w + .007, h + .44, 2 * gap, '#b6aa96', 5, lawnAngle)
    box(...f(u + w / 2 - .013, axisStair, h - .004), w + .031, .062, 2 * gap + .015, '#f3e9d8', 5, lawnAngle)
    trace([p(u, axisStair - gap), p(u, axisStair + gap)], '#efe3cc', .24)
  }
  for (const edge of [breakLine(0), breakLine(run)]) {
    const x = edge[2][0]
    barrier(p(x, axisStair - gap), p(x, axisStair + gap), 2.62, 'Library steps', .084).vehicleOnly = true
    if (x > footStepX + 1) for (let i = 0; i < 4; i++) {
      const [a, b] = sector(run, i)
      barrier(p(...a), p(...b), 2.62, 'LHC seating tier', .084)
    }
  }
  for (let j of [0, 3]) barrier(p(...breakLine(0)[j]), p(...breakLine(run)[j]), 2.66, 'Terrace edge', .085)
  levelBase = null
  
  hedge(p(-52, -7.81), p(-44.6, -7.81), .83, .96, true)
  levelBase = lowerGrade
  chunk(...p(-87, -43))
  for (let u of [-91, -83]) {
    box(...f(u, -43, 3.24), .67, 6.57, 1.35, limestone, 52, lawnAngle)
    obstacle(...p(u, -43), .68, 1.36, 6.58, 'LHC gate', .52)
  }
  box(...f(-87, -43, 6.1), 8.68, .94, 1.35, limestone, 52, lawnAngle)
  box(...f(-94.45, -43.03, 3.97), 7.48, 1, 2.6, limestone, 52, lawnAngle)
  for (let u of [-96, -93]) {
    box(...f(u, -43, 2), .42, 4, .46, limestone, 52, lawnAngle)
    obstacle(...p(u, -43), .43, .48, 4, 'Post', .25)
  }
  levelBase = libraryGrade
  lawnGallery(f, p)
  levelBase = null
  districtPaving(p(-41.5, -45.6), p(-41.5, -7.6), 4.87, .23, 61, .133)
  districtPaving(p(-41.5, -7.6), p(-8.4, -7.6), 3.83, .18, 61, .121)
  for (let u of [-73, -63, -55.1]) for (let v of [-19.1, -24.9]) courtyardPot(p(u, v), .88, '#a1452e', true)
  for (let j = 1; j <= 4; j++)for (let s of [-1, 1]) {
    const pt = p(-77.4 + 3.75 * s, -26.25 + j * 3.44)
    if (spotOK(...pt, .27)) courtyardPot(pt, .93, '#ad4c2b', true)
  }
  for (let [u, v] of [[-72, -17], [-60.5, -27.14], [-51, -6.76]]) {
    const pt = p(u, v)
    if (spotOK(...pt, .28) && hypot(pt[0] - 104.8, pt[1] + 34.6) > 10.5) globe(...pt, 3.27)
  }
  for (let i = 0; i < 5; i++) {
    let a = -88.9 - i * 2.48, z = -33.32
    if (!spotOK(...p(a, z), .24)) continue
    chunk(...p(a, z))
    tube(f(a, z, .12), f(a, z, 5.17), .037, '#ebedef', 8, 6)
    tri(f(a, z, 4.11), f(a, z, 5.13), f(a + .29, z + 1.25, 4.18), ['#d85344', '#457cca', '#f1b632', '#12a682', '#cd558d'][i], 0, upVec)
    courtyardPot(p(a, z), .76)
  }
  for (let z of [-35]) {
    hedge(p(-38.7, z - 1.42), p(-38.7, z + 1.42), 1.14, 1.26, true)
    for (let i = -1; i <= 1; i++)bush(...p(-38.83, z + i), 1.16, true)
  }
  for (let u of [-81, -73.6]) for (let v of [-28, -25, -18, -14, -11]) {
    if (!spotOK(...p(u, v), .21)) continue
    chunk(...p(u, v)); tube(f(u, v, 0), f(u, v, .65), .092, '#373934', 8, 7)
    tube(f(u, v, .47), f(u, v, .56), .096, '#f4d767', 13, 7); pinObject(p(u, v), .1, .69, 'Bollard')
  }
  for (let [u, v] of [[-77.3, -30], [-62.3, -37.2], [-152, -6]]) {
    if (spotOK(...p(u, v), .2)) sunbirdLight(p(u, v), lawnAngle)
  }
  lhcEntranceRoad(f, p)
}
// Signature entrance road between LHC (Ensemble) and Library entering LHC Lawn from main road.
function lhcEntranceRoad(f, p) {
  const prior = seed; seed = 7104219
  const vStart = 4.2, vEnd = 45.4
  const uMid = v => mix(-71.0, -70.2, (v - 3.7) / (47.2 - 3.7))
  const a0 = p(uMid(vStart), vStart), a1 = p(uMid(vEnd), vEnd)
  // Concrete/weathered grey entrance driveway centered between LHC & Library
  strip(a0, a1, 4.65, .076, '#b0aca2', 5, 3.6)
  strip(a0, a1, 2.1, .079, '#939088', 5, 4.0)
  for (let side of [-1, 1]) {
    const edgeA = p(uMid(vStart) + side * 3.18, vStart), edgeB = p(uMid(vEnd) + side * 3.18, vEnd)
    // Red terracotta interlocking brick tile side borders
    strip(edgeA, edgeB, 1.72, .068, '#e8b3a2', 3, 2.4)
    // Yellow tactile edge band nestled along the brick walkway
    const tacA = p(uMid(vStart) + side * 2.46, vStart + 1.0), tacB = p(uMid(vEnd) + side * 2.46, vEnd - .8)
    strip(tacA, tacB, .34, .081, '#ebd384', 40, .9)
    // Black-and-white striped curb stones along the outer left border (and neat low curb on right)
    if (side === -1) {
      for (let v = vStart + 1.5; v < vEnd - 1.5; v += 1.45) {
        const q = p(uMid(v) - 4.10, v)
        chunk(...q)
        box(...f(uMid(v) - 4.10, v, .115), .22, .19, 1.42, '#fffefb', 38, lawnAngle)
      }
    }
    // Low trimmed bright green border hedges separating the entrance from the green lawns
    for (let v = vStart + 3.0; v < vEnd - 5.5; v += 7.5) {
      const ha = p(uMid(v) + side * 4.55, v), hb = p(uMid(v + 5.8) + side * 4.55, v + 5.8)
      if (spotOK(...ha, .35) && spotOK(...hb, .35)) hedge(ha, hb, .64, .58, v > 15 && v < 28)
    }
    // Row of terracotta potted leafy green shrubs lining both sides of the entrance road
    for (let k = 0; k < 9; k++) {
      const v = 6.8 + k * 4.55, pt = p(uMid(v) + side * 3.16, v)
      if (!blocked(...pt, .22)) courtyardPot(pt, 1.08, '#b85334', k % 3 === 1)
    }
    // Shady overhanging leafy trees framing both sides of the corridor
    for (let k = 0; k < 5; k++) {
      const v = 9.2 + k * 7.6, pt = p(uMid(v) + side * 5.95, v)
      if (spotOK(...pt, .85)) tree(...pt, 1.02 + (k % 2) * .18, false, true)
    }
  }
  // Subtle green campus lawns extending outward behind the potted borders
  for (const [ua, ub] of [[-79.8, -75.2], [-65.2, -59.5]]) {
    tile([p(ua, vStart + 2), p(ub, vStart + 2), p(ub, vEnd - 2), p(ua, vEnd - 2)], '#7ca853', 2, .025, [3, 6])
  }
  // Pedestrian lamp posts along the left brick border (matching photo)
  for (let v of [13.5, 27.5, 40.5]) {
    const lp = p(uMid(v) - 4.02, v)
    if (spotOK(...lp, .25)) globe(...lp, 3.85)
  }
  // Small blue directional campus sign on the left edge entering LHC Lawn
  {
    const su = uMid(21.5) - 4.08, sv = 21.5, sp = p(su, sv)
    chunk(...sp)
    tube(f(su, sv, .05), f(su, sv, 2.38), .038, '#a4aab0', 8, 6)
    box(...f(su, sv, 2.08), .96, .42, .05, '#1950a3', 0, lawnAngle)
    signPanel(f(su, sv + .032, 2.08), .90, .37, lawnAngle, tileText('LHC LAWN ↑', '#1950a3', '#ffffff', 'ENSEMBLE • A-10', 2.4))
    signPanel(f(su, sv - .032, 2.08), .90, .37, lawnAngle + PI, tileText('MAIN ROAD', '#1950a3', '#ffffff', 'ACADEMIC LINK', 2.4))
    pinObject(sp, .08, 2.4, 'Sign post')
  }
  // Keep driveway lane marked clean for navigation & reserve against random street props
  reserve(...p(uMid(25), 25), 5.0)
  seed = prior
}
function libraryMurals(o) {
  const { l, h, bandBox: b } = o, { panel } = localFace(o)
  panel(0, -.34, 0, l, h + .62, limestone, 176, l / 6, h / 6)
  for (let s of [-1, 1]) {
    b(s * 5.9, .052, 6.27, 9.14, 12.53, .14, '#fbf4e6')
    panel(s * 5.9, 1.22, .14, 8.83, 10.85, white, 187)
    b(s * 1.27, .15, 6.29, .49, 12.7, .39, '#f2f0e8')
    b(s * 10.82, .17, 6.29, .41, 12.7, .42, limestone)
  }
  panel(0, .74, .1, 1.89, 11.3, '#dbd5c1', 49, 1, 4)
  for (let y of [4.22, 8.45, 12.58]) b(0, .221, y, 2.52, .34, .38, limestone)
  b(0, 0, h + .24, l + .15, .48, .68, limestone)
}
function librarySolar(o) {
  const { at, orient, bandBox: b, h } = o
  for (let x of [-51, -35, -19, -3, 13, 24]) {
    chunk(...localFace(o).point(x, -11))
    for (let z of [4.1, 8, 11.9, 15.8, 19.7]) {
      if (x === 24 && z > 16 || x === -3 && z < 8) continue
      solarBank(...at(x, -z, h + .15), orient, x === 24 ? 9.41 : 15.52, 3.53)
    }
  }
  b(1, -4.3, h + 1.16, 7.38, 2.34, 4.06, limestone)
  for (let x of [-42, -34, -26]) b(x, -22.7, h + .65, 5.5, 1.28, 1.45, '#cecabf')
}
function adminRoof(o) {
  const { at, orient, bandBox: b, h } = o
  const { point } = localFace(o)
  for (let [u, w, list] of [[-34, 12, [4, 8, 12, 16]], [-21, 10.3, [-7, -3, 1, 5, 9]], [-13.5, 22, [4, 8, 31, 35]], [-20, 9.6, [13, 17, 21, 25]], [9, 21, [4, 8.3, 30, 26]], [15.5, 18, [41, 45]]]) {
    chunk(...point(u, -list[0]))
    for (let z of list) solarBank(...at(u, -z, h + .08), orient, w, 3.61)
  }
  b(-.9, -16, 13.78, 18, 1.9, 12.3, '#e1d8c6')
  canopy(o, -.9, -16, 18, 12.3, 14.73, 1.65, '#adaba8', 194, 1.46, '#c9c4bb')
  for (let [x, z] of [[-31, 29], [16, 19], [.5, 4]]) {
    b(x, -z, 14.55, 5.26, 3.49, 4.94, '#ede6d4')
    b(x, -z, 16.32, 5.67, .18, 5.33, '#f3eddf')
    for (let s of [-1, 1]) b(x + s * 1.15, -z + 2.5, 14.97, .91, .71, .18, '#80867f')
  }
  for (let x of [-32, -29, -26, -23, -20, -17]) {
    b(x, -20, 13.85, 2.31, 2.03, 3.26, '#e1dcd2')
    for (let z of [-20.81, -19.2]) disk(...at(x, z, 14.889), .66, '#434c50', 0, 12)
  }
}
function administrationCourt() {
  const o = viewsAt.get(120), { point, plane } = localFace(o)
  for (let v of [9, 23]) for (let u of [-41, -24, -7, 8]) reserve(...point(u, v), 12.8)
  // A flush drive wraps the drop-off island. Keep the entrance and the flag circle open.
  function slab(u0, u1, v0, v1) {
    const outline = [point(u0, v0), point(u1, v0), point(u1, v1), point(u0, v1)]
    tile(outline, '#e1deda', 54, .102, [(u1 - u0) / 5.7, (v1 - v0) / 5.7])
    let c = point((u0 + u1) / 2, (v0 + v1) / 2)
    reg({ field: outline, courtDrive: true }, ...c, u1 - u0 + 1, v1 - v0 + 1)
  }
  slab(-47.5, 14.55, .1, 32.2); slab(-51, -47.5, 6.23, 31.08)
  for (let r of roads.filter(q => q.name === 'Arrival court')) {
    districtPaving([r.x, r.z], [r.x + r.dx, r.z + r.dz], 5.52, 0, 54, .09)
  }
  for (let [u, v, rx, rz] of [[-3.29, 20.64, 7.83, 4.79], [-35.75, 20.32, 6.43, 3.28]]) {
    gardenOval(o, u, v, rx, rz)
    for (let i = 0; i < 48; i++) {
      const p = (a, r, y) => o.at(u + rx * C(a) * r, v + rz * S(a) * r, y), a = i * TAU / 48, b = (i + 1) * TAU / 48
      chunk(...point(u, v))
      quad(p(a, .04, .29), p(b, .04, .29), p(b, .9, .29), p(a, .9, .29), '#8c4849', 35, .61, 1.44, upVec)
      if (i % 6 === 0) {
        let x = u + rx * C(a) * .9, z = v + rz * S(a) * .9
        o.bandBox(x, z, .56, .21, .94, .21, '#46423b', 8)
        o.bandBox(x, z, 1.05, .245, .19, .245, '#fff4bd', 13)
      }
      if (i % 2 === 0) barrier(point(u + rx * C(a) * .99, v + rz * S(a) * .99), point(u + rx * C(a + TAU / 24) * .99, v + rz * S(a + TAU / 24) * .99), .74, 'Garden kerb', .12)
    }
    let q = point(u, v); bush(...q, 1.32, true)
  }
  for (let x of [13.79]) for (let [a, b] of [[2, 8], [22.4, 26.22]]) {
    if (x < 0) continue
    hedge(point(x, a), point(x, b), 1.12, .62, true)
  }
  for (let i = 0; i < 9; i++) {
    let x = 10.53 - i * 2.87
    chunk(...point(x, 34)); plane(x, 34.9, .087, 5.39, .138, '#fff9ed')
    plane(x - 1.05, 37.45, 2.11, .105, .139, '#fff9ed')
  }
  slab(-14.4, 13.32, 32.2, 38.1)
  for (let i = 0; i < 5; i++)hedge(point(12.8 - i * 5.23, 38.47), point(7.62 - i * 5.23, 38.47), 1.23, .67, i === 1 || i === 4)
  for (let x of [-44, -15, 12.6]) for (let z of [4.2, 31.55]) if (spotOK(...point(x, z), .3)) globe(...point(x, z), 4.61)
  for (let z of [13.5, 22]) for (let u of [19, 49, 78, 100]) if (spotOK(...point(u, z), .28)) globe(...point(u, z), 4.1)
}
function campusGardens() {
  let save = seed
  const o = viewsAt.get(120), { point } = localFace(o)
  for (let u = 20; u <= 94; u += 6.6) {
    let v = 104 - .062 * u
    if (spotOK(...point(u, v), 1)) tree(...point(u, v), .97, false, true)
    if (spotOK(...point(u, 23.64), .67)) tree(...point(u, 23.64), .61, false, true)
  }
  for (let v = 25; v < 95; v += 5.55)if (spotOK(...point(14.2, v), .8)) tree(...point(14.2, v), .91, false, true)
  for (let v of [42.4, 59.4, 74.5, 89.5]) for (let u of [-1.5, 6.7]) if (spotOK(...point(u, v), 1.16)) tree(...point(u, v), .84, false, true)
  const f = geoFrame(...quadOrigin, lawnAngle)
  for (let [x, z, s] of [[-90, -31, .76], [-88, -16, .53], [-91, -10, .67], [-60, -10, .67], [-48, -41.35, .73], [-148, -32, .72], [-147.5, -23.78, .51], [-151, -28, .49], [-164, -5, .64], [-33, -33, .71], [-12, -28, .72]]) {
    let p = flat(f, x, z)
    if (spotOK(...p, .72)) tree(...p, s, false, true)
  }
  for (let v of [-33.14, -29.34, -18.71, -12.61]) bush(...flat(f, -37.64, v), 1.31, true)
  for (let u of [-36.6, -33.1, -29.6, -26.1, -22.6, -19.1, -15.6]) {
    const spot = flat(f, u, -11.21)
    if (spotOK(...spot, .37)) courtyardPot(spot, .81, '#ad5130', u % 2 < .5)
  }
  let h = geoFrame(...h9Centre, hostelAngle)
  for (let u = -53; u <= 53; u += 6)for (let v of [74, -74]) {
    const p = flat(h, u, v)
    if (spotOK(...p, 1.21)) tree(...p, .72, false, true)
  }
  for (let v = -64; v < 64; v += 7) {
    if (Math.abs(v) < 28) continue
    const p = flat(h, 58.1, v)
    if (spotOK(...p, .91)) tree(...p, .54, false, true)
  }
  monsoonPlanting()
  seed = save
}
function visitorsEntry(o) {
  const { at, bandBox: b } = o, { point, plane, signBoard, panel } = localFace(o)
  reserve(...point(0, 11), 15.9); reserve(...point(0, 21), 14)
  plane(0, 5.37, 23, 11, .091, '#e2dfd4', 54, 4)
  panel(0, 0, .92, 9.42, 4.05, '#d8e3de', 49, 3)
  for (let j = -3; j <= 3; j++)b(j * 1.27, .965, 1.98, .087, 4.05, .1, '#e9e5d5')
  for (let j = 0; j < 4; j++)b(0, 3.4, .082 + j * .102, 8.94, .18, 5.8 - j * .7, '#7e7b76')
  b(0, 3.646, 4.05, 12.93, .379, 7.89, '#f9f9f2')
  b(0, 7.08, 4.43, 13.79, 1.204, 1.13, '#fcfaf2')
  for (let u of [-4.17, -3.89, 3.89, 4.17]) {
    b(u, 6.32, 2.08, .49, 4.23, .62, limestone)
    obstacle(...point(u, 6.32), .56, .62, 4.32, 'Porch column', .34)
    b(u, 4.12, 3.845, .44, .061, .44, '#ffffdb', 13)
  }
  for (let u of [-8.21, 8.21]) balusters(o, u, 6.84, .28, 1.38, .84)
  signBoard(0, 4.433, 7.672, 5.69, 1.12, 'आगंतुक आवास', 'VISITORS’ HOSTEL', '#26282b')
  for (let i = -1; i <= 1; i += 2) {
    b(i * 2.19, 1.36, 2.05, .35, 3.96, .725, '#d6cdc3')
    panel(i * 1.01, .49, 1.13, 1.96, 3.24, '#414c4e', 9)
    b(i * .186, 1.21, 1.73, .043, .65, .08, '#dcd4c6', 8)
    b(i * 1.06, 1.22, 2.85, 2.04, .162, .091, '#c6c2ae')
  }
  for (let j = 0; j < 13; j++)courtyardPot(point(-5.6 - j * .482, 5.94), .65 + .08 * S(j), '#b8684c', j % 2 === 0)
  for (let v of [3.71, 5.35]) {
    for (let j = 0; j < 6; j++)tube(at(-12.05 + 1.57 * j, v, .15 + j * .073), at(-12.05 + 1.57 * j, v, .984 + j * .073), .037, '#b4b8b5', 8, 6)
    for (let h of [.46, .73, .99]) tube(at(-12.05, v, h), at(-4.2, v, h + .37), .034, '#b7b9b6', 8, 6)
  }
  quad(at(-12.1, 5.46, .13), at(-4.21, 5.46, .471), at(-4.21, 3.62, .471), at(-12.1, 3.62, .13), '#b4aaa0', 5, 3, 1, upVec)
  barrier(point(-12.05, 5.32), point(-4.16, 5.32), 1.16, 'Ramp railing', .058)
  for (let s of [-1, 1]) {
    hedge(point(s * 9.14, 6.66), point(s * 11.21, 6.66), .86, .64)
    globe(...point(s * 10.57, 5.8), 2.7)
  }
}
function fountain() {
  const o = viewsAt.get(139), { point } = localFace(o), [x, z] = point(0, 20.74)
  chunk(x, z); reserve(x, z, 8.7)
  const y = terrainAt(x, z)
  levelBase = y
  function section(r, r2, lo, hi, c, m = 5) { tube([x, lo, z], [x, hi, z], r, c, m, 56, r2) }
  section(3.18, 3.18, -.52, .51, '#85919c')
  section(3.219, 3.219, .51, .623, '#bfccd2')
  disk(x, .638, z, 3.063, '#81b2b6', 185, 60)
  oval(x, z, 3.056, 3.056, .055, '#eff9ff', .651)
  section(.278, .14, .64, 2.16, '#d1d6ce', 8)
  for (let j = 0; j < 3; j++) {
    let v = .852 + j * .527, r = .773 - .19 * j
    section(r * .44, r, v, v + .143, '#cfd4d2', 8)
    section(r, r, v + .144, v + .165, '#cee8e2', 184)
    for (let i = 0; i < 21; i++) {
      let a = TAU * i / 21
      tube([x + r * C(a), v + .166, z + r * S(a)], [x + r * 1.11 * C(a), v - .38, z + r * 1.11 * S(a)], .022, white, 184, 4, .035, false)
    }
  }
  function plume(a, r0, r1, y0, y1, h, r, lean = 0) {
    const pos = t => {
      let v = mix(r0, r1, t), m = a + lean * t
      return [x + C(m) * v, -.092 + y0 + (y1 - y0) * t + 4 * h * t * (1 - t), z + S(m) * v]
    }
    for (let j = 0; j < 14; j++) {
      let t = j / 14, u = (j + 1) / 14
      tube(pos(t), pos(u), r * (.8 + t * .33), white, 254, 4, r * (.8 + u * .33), false)
    }
  }
  const rng = stableRand(x, z, 335)
  for (let i = 0; i < 44; i++) {
    const a = TAU * i / 44
    plume(a, 3.92, .25, .81, 2.16, 3.25 + .42 * rng(), i % 3 ? .021 : .031, .11)
    plume(a, .31, .8 + rng() * .41, 2.51, 1.61, 2.42 + .89 * rng(), .027 + rng() * .022)
    if (i % 2 === 0) plume(a, 1.65, 3.8, .8, .84, .47, .024, .15)
    if (i % 4 === 0) {
      let v = [x + 2.464 * C(a), .751, z + 2.464 * S(a)]
      tube([v[0], .8, v[2]], v, .16, '#4e4646', 8, 7)
      disk(v[0], .868, v[2], .12, '#ff4658', 184, 8)
    }
  }
  for (let n = 0; n < 260; n++) {
    let a = TAU * rng(), r = 1.24 * rng(), v = 5.38 + .93 * rng() - r * .6
    let q = [x + r * C(a), v, z + r * S(a)]
    tube(q, [q[0] + C(a) * .018, v - .058, q[2] + S(a) * .018], .017, white, 254, 3, .009, false)
  }
  fountainGarden(x, z)
  levelBase = null; obstacle(x, z, 13.66, 13.66, .72, 'Visitors’ Hostel fountain', 6.83)
  place(x, z, 'Visitors’ Hostel fountain', 'Fountain', 2)
  for (let j = 0; j < 4; j++)globe(x + 6.23 * C(.02 + j * PI / 2), z + 6.23 * S(.02 + j * PI / 2), 1.67)
}
// The curved residential block sits south of the square dining hall. The second
// arc shares the same structural grid and currently stops at exposed concrete.
function hostelBlock(obj) {
  const { num, h, x, z, poly } = obj, rear = [212, 213, 239].includes(num), curved = num === 130 || num === 212
  const T = geoFrame(...h9Centre, hostelAngle)
  const P = (u, v) => flat(T, u, v)
  if (num === 211) {
    roofPanel(obj, '#d7d4c9')
    for (let i = 0; i < 4; i++) {
      let o = facet(obj, i), { panel } = localFace(o), { l, bandBox: b } = o
      panel(0, -.31, 0, l, h + .36, '#ca8e42', 5, 4, 2)
      b(0, .018, 5.29, l + .028, 3.56, .099, '#e7ba66')
      for (let k of [0, 1]) for (let j = -2; j <= 2; j++) {
        const u = j * l / 5, y = .77 + k * 3.53
        if (i === 1 && k === 0 && j === 0) continue
        b(u, .103, y + 1.031, 2.53, 2.19, .16, '#fff3cc')
        panel(u, y, .198, 2.36, 2.05, '#747777', 49, 1)
        for (let t of [-1, 0, 1]) b(u + .56 * t, .23, y + 1.02, .047, 2.071, .06, '#cfc1a6', 8)
        b(u, .21, y - .029, 2.59, .09, .33, '#fff1cf')
      }
      b(0, .06, h - .076, l + .11, 1.03, .29, '#a36a3c')
      b(0, .08, h + .489, l + .24, .129, .42, '#fff2cf')
      if (i === 1) {
        viewsAt.set(211, o)
        entryFrame(o, 0, 7.28, 3.04, 'भोजन कक्ष', 'DINING HALL • H9')
      }
    }
    for (let i = -1; i <= 1; i++)canopy(frontage(211, P(-8, i * 6.32), hostelAngle, 12, 10), 0, 0, 12.8, 6.27, 8.49, 1.24, '#f4f2e7', 194, 2.15)
    for (let i of [-1, 0, 1]) solarBank(...T(6.7, i * 5.22, 8.39), hostelAngle, 10, 3.71)
    diningWalk(T, P)
    return
  }
  if (rear) {
    // Individual slabs and posts leave the unfinished upper floors open to the sky.
    for (let j = 0; j < obj.tris.length; j += 3) {
      let q = i => poly[obj.tris[j + i]]
      for (let k = 0; k < 6; k++)tri(cp(q(0), .11 + k * 3.05), cp(q(1), .11 + k * 3.05), cp(q(2), .11 + k * 3.05), '#b3aaa0', 5, upVec)
    }
  } else roofPanel(obj, '#dfd9c3')
  for (let i = 0; i < obj.edges.length / 2; i++) {
    const o = facet(obj, i), { bandBox: b, l } = o, { panel, point } = localFace(o)
    const outside = curved && i < 32
    chunk(o.cx, o.cz)
    if (rear) {
      const n = Math.max(1, Math.round(l / 5.26))
      for (let k = 0; k <= 5; k++) {
        b(0, .026, k * 3.05, l + .14, .34, .42, '#b2aba2')
        if (k === 5) continue
        for (let j = 0; j < n; j++) {
          let u = l * ((j + .5) / n - .5)
          if (k < 2 && (i + k + j) % 3 !== 0) b(u, 0, k * 3.05 + 1.11, l / n, 2.21, .22, '#a76649', 5)
          b(u - l / n * .5, 0, k * 3.05 + 1.54, .44, 3.08, .47, '#aeaaa1')
          if (k === 4) for (let s of [-1, 1]) b(u - l / n * .5 + s * .126, 0, 16, .032, 2.07, .034, '#504439', 8)
        }
      }
      if (outside) {
        for (let j of [-1, 1]) b(l * .45 * j, .76, 7.91, .055, 16, .063, '#656864', 8)
        for (let y = 1; y < 16; y += 2)b(0, .76, y, l + .19, .059, .061, '#626463', 8)
        tube(o.at(-l / 2, .76, 3.02), o.at(l / 2, .76, 8.92), .046, '#776754', 8, 4)
        if ((i > 3 && i < 8) || (i > 18 && i < 24)) panel(0, .18, .82, l + .04, 9.44, '#3d8580', 194, 1, 1)
      }
      continue
    }
    const ochre = '#cb8840', yellow = outside ? '#efbd69' : '#deb364', trim = '#fff6df', tone = outside ? ochre : '#bc8842'
    panel(0, -.34, .002, l + .012, h + .54, tone, 5, Math.max(1, l / 4), 6)
    b(0, .031, (h + 6.41) / 2, l + .021, h - 6.41, .13, yellow)
    b(0, .132, h + .09, l + .23, .37, .41, trim)
    b(0, .024, h + .59, l + .09, .73, .19, '#e9af59')
    panel(0, h + .27, .143, l + .028, .53, white, 186, Math.max(1, l / 4), .18)
    b(0, .06, h + .97, l + .11, .14, .28, trim)
    const pier = outside && [1, 2, 14, 17, 29, 30].includes(i)
    if (pier) {
      b(0, .32, h * .5 + .65, l + .02, h + 1.42, .68, '#d69645')
      for (let y of [1.01, 7.31, 13.61, 19.91]) {
        b(0, .72, y + 2.3, 1.28, 4.85, .19, trim)
        panel(0, y, .826, 1.044, 4.56, white, 186, .8, 3)
      }
      continue
    }
    const n = curved && l < 6 ? 1 : Math.max(1, Math.round(l / 3.48)), pitch = l / n
    let balcony = outside && [5, 6, 7, 8, 21, 22, 23, 24].includes(i)
    for (let k = 0; k < 7; k++) {
      let y = .18 + 3.32 * k
      if (balcony && k === 5) {
        panel(0, y, .15, l + .016, 2.64, '#413d36', 5)
        b(0, .485, y, l + .13, .21, 1.12, trim)
        b(0, .476, y + 2.66, l + .16, .24, 1.06, trim)
        balusters(o, 0, .962, y + .1, l, 1.02)
      } else {
        for (let j = 0; j < n; j++) {
          const x = ((j + .5) / n - .5) * l, w = Math.min(pitch * .66, 1.95), wh = k === 0 ? 2.19 : 1.75
          const y0 = y + .79
          // Integrated reveals cast a small shadow into the inset glazing.
          const depth = .43, ww = w + .26, whh = wh + .23
          panel(x, y0, .129, w, wh, '#b7b6a7', (k * 11 + j * 17 + i) % 6 === 2 ? 190 : 189)
          for (let t of [-1, 1]) {
            b(x + t * (w + .129) / 2, .269, y0 + wh * .5, .14, whh, depth, trim)
            b(x, .272, y0 + wh * .5 + t * (wh + .115) / 2, ww, .133, depth, trim)
          }
          if (k === 0) {
            for (let t of [-1, 1]) b(x + t * (w + .129) / 2, .27, 3.84, .14, 1.49, .421, trim)
          }
        }
      }
    }
  }
  if (num === 130) {
    for (let x of [-41.2, 41.2]) for (let z of [20.5, 25.67])
      box(...T(x, z, 24.56), 6.4, 2.53, 5.2, '#daa14c', 5, hostelAngle)
    for (let u of [-1, 1]) for (let j = 0; j < 4; j++)solarBank(...T(u * 21.58, 24.8 + j * 1.24 - 2, 24.1), hostelAngle, 14.5, 1.04)
  }
  if (num === 238) for (let j = 0; j < 5; j++)solarBank(...T(0, 33.7 + j * 5.18, 24), hostelAngle, 7.27, 3.55)
}
function hostelGate() {
  const f = geoFrame(...h9Centre, hostelAngle), P = (u, v) => flat(f, u, v)
  const o = frontage(130, P(52.1, 0), hostelAngle + PI / 2, 39.4, 10.3)
  const { at, bandBox: b } = o, { point, signBoard } = localFace(o)
  viewsAt.set(130, o)
  // Bowed gateway between the two spring points of the arc.
  const z = x => 2.64 - .0068 * x * x
  for (let i = -4; i <= 4; i++) {
    let u = i * 4.33, v = z(u), a = o.orient + Math.atan(.0136 * u)
    const frame = frontage(130, point(u, v), a, 4.52, 10), { bandBox: q } = frame, { panel } = localFace(frame)
    chunk(frame.cx, frame.cz)
    q(0, 0, 9.54, 4.56, 1.22, .83, '#e6af56')
    q(0, 0, 10.19, 4.57, .17, .99, cream)
    if (Math.abs(i) < 1.5) continue
    q(0, 0, 4.54, 4.63, 9.28, .52, '#d7b975')
    const mural = Math.abs(i) === 4
    panel(0, .43, .274, 4.15, 8.44, white, mural ? i > 0 ? 187 : 188 : 186, 1, mural ? 1 : 2)
    for (let s of [-1, 1]) q(s * 2.15, .213, 4.7, .225, 9.55, .31, cream)
    if (!mural) q(0, .24, 4.45, 4.48, .27, .36, cream)
    barrier(point(u - 2.2, z(u - 2.2)), point(u + 2.2, z(u + 2.2)), 10, 'Manikarnika gate', .23)
  }
  b(0, 2.79, 8.74, 13.22, 1.86, 1.08, limestone)
  signBoard(0, 8.74, 3.36, 7.78, 1.62, 'MANIKARNIKA', 'GIRLS HOSTEL • 9', '#3f3a31')
  for (let i of [-1, 1]) {
    b(i * 6.27, 2.4, 4.15, .52, 8.3, .94, '#f4c76c')
    for (let u of [8.62, 13.11, 17.21]) b(i * u, 3.04, .41, 4.25, .86, 1.15, '#e6d5b6')
    for (let k = 0; k < 14; k++)bush(...point(i * (7.42 + .88 * k), 3.27), 1.24, k % 3 === 0)
    for (let q of [-1, 1]) {
      let v = i * 15.9, x = q * 5.1
      box(...f(x, v, 3.61), 4.05, .28, 7.42, '#dddacf', 5, hostelAngle)
      for (let s of [-1, 1]) {
        const u = x + s * 1.93
        box(...f(u, v, 3.82), .16, .52, 7.51, '#bc803d', 5, hostelAngle)
        for (let y of [4.16, 4.44, 4.72]) tube(f(u, v - 3.66, y), f(u, v + 3.66, y), .039, '#686563', 8, 5)
        for (let t = -3; t <= 3; t++)tube(f(u, v + t, 3.91), f(u, v + t, 4.72), .034, '#686563', 8, 5)
      }
    }
  }
  reserve(...P(53, 0), 22); reserve(...P(22, 0), 21)
  for (let x of [-55, -23, 1, 24, 49]) for (let v of [-35, 37]) reserve(...P(x, v), 26.1)
  for (let i = -1; i <= 1; i += 2) {
    const length = i === 1 ? 63 : 54
    for (let j = 0; j < 3; j++) {
      const u = 60.36 + j * 1.63
      hedge(P(u, i * (26 + j * 4)), P(u, i * (length - 1.64 * j)), .54, .53)
      hedge(P(u, i * (length - 1.64 * j)), P(35 + j * 6, i * (length - 1.64 * j)), .54, .53)
      hedge(P(35 + j * 6, i * (length - 1.64 * j)), P(u, i * (26 + j * 4)), .54, .53)
    }
    for (let x = -47; x < 45; x += 8.44)hedge(P(x, i * 72.15), P(x + 7.46, i * 72.15), 1.12, .64)
  }
  for (let u of [-1, 1]) {
    hedge(P(55, u * 23), P(55, u * 59), .66, .74, true)
    for (let z of [23, 32, 41, 50, 59]) bush(...P(54.3, z * u), .91, true)
    for (let z of [16, 55]) sunbirdLight(P(60, z * u), hostelAngle)
  }
  const fence = frontage(212, P(0, -16.3), hostelAngle + PI, 104, 2.5)
  for (let i = -7; i <= 7; i++) {
    fence.bandBox(i * 6.77, 0, 1.15, 6.78, 2.3, .151, i % 2 ? '#54847d' : '#628f8c', 194)
    fence.bandBox(i * 6.77, 0, 2.3, 6.8, .09, .23, cream, 8)
  }
  barrier(P(-50, -16.3), P(50, -16.3), 2.31, 'Site fence', .12)
  for (let x of [-46, 46]) {
    const p = P(x, -16.3)
    signPanel([p[0], 1.44, p[1]], 5.14, .81, hostelAngle, tileText('UNDER CONSTRUCTION', '#ffcd5c', '#292b2b', '', 6))
  }
}
function crescent(obj) {
  // Edge zero is the long, west-facing side on the cricket oval.
  const front = facet(obj, 0), { at, bandBox: b, orient } = front
  const { point, signBoard, panel } = localFace(front)
  viewsAt.set(132, front)
  for (let u of [-21, 0, 21]) reserve(...point(u, 1), 17.11)
  // Lower brick ground-floor mass (top sits cleanly at 5.36 beneath the balcony slab — zero z-fighting or slits!)
  b(0, -5.94, 2.62, 56.44, 5.48, 12.1, '#704635', 5)
  // Upper mint gym rooms block (front face at d = -2.74)
  b(0, -7.42, 7.52, 54.6, 4.82, 9.36, '#acd6cc', 52)
  b(0, -6.54, 9.68, 55.98, .31, 11.85, '#8fada4')
  b(-.9, -9, 10.93, 6.36, 3.52, 4.67, '#93bdb6', 5)
  b(0, -10, 11.93, 6.67, .19, 3.71, '#d0ddd5')
  for (let k = -4; k <= 4; k++) {
    let x = k * 5.65
    panel(x, 3.13, .16, 3.33, .88, '#9b9493', 49)
    for (let y of [5.54]) panel(x, y, -2.58, k % 2 === 0 ? 3.22 : 1.48, k % 2 === 0 ? 2.07 : 2.46, '#788787', 49)
    if (k % 2 === 0) panel(x, 6.17, -12.153, 3.2, 1.22, '#a6b7b9', 49)
  }
  for (let s of [-1, 1]) {
    const back = frontage(132, point(s * 28.28, -6.1), orient + s * PI / 2, 12, 9)
    for (let j of [-3, 0, 3]) localFace(back).panel(j, 2.81, .04, 2.1, 1.51, '#84928e', 49)
  }
  // Upper balcony floor sealed flush back to the mint gym wall (d = -2.78) without overlapping the brick steps!
  b(0, .31, 5.52, 44.80, .31, 6.18, '#b9dbd2')
  for (let s of [-1, 1]) {
    // Rear gallery wings behind the brick end staircases (sealed flush to d = -2.78)
    b(s * 25.31, -1.49, 5.52, 5.82, .31, 2.58, '#b9dbd2')
    // Slim front railing curb stopping cleanly at the end of the white balustrade (u = ±26.0)
    b(s * 24.20, 3.16, 5.52, 3.60, .31, .34, '#b9dbd2')
  }
  b(0, 3.36, 5.18, 35.85, 1.15, .23, '#bbe1d8')
  signBoard(-9.52, 5.18, 3.496, 6.72, 1.03, 'CRESCENT', '', '#163939')
  signBoard(10.23, 5.18, 3.496, 5.28, 1.01, 'क्रिसेंट', '', '#163939')
  // UNISEX GYM fascia signboard mounted cleanly on the upper balcony wall above the central gym double doors
  b(0, -2.56, 8.12, 6.48, 1.02, .14, '#133131', 8)
  b(0, -2.485, 8.61, 6.48, .055, .04, '#5df2c8', 8)
  b(0, -2.485, 7.63, 6.48, .055, .04, '#5df2c8', 8)
  signBoard(0, 8.12, -2.46, 6.18, .88, 'UNISEX GYM', 'FITNESS & WELLNESS • 1ST FLOOR', '#fff9e6', '#163939')
  for (let s of [-1, 1]) b(s * 1.76, -2.62, 6.62, .18, 2.02, .18, '#163939', 8)
  balusters(front, 0, 3.21, 5.72, 52, 1.01)
  // Frame the central UNISEX GYM sign with twin posts at ±3.45 instead of a center post blocking the lettering
  for (const u of [-25.98, -21.65, -17.32, -12.99, -8.66, -3.45, 3.45, 8.66, 12.99, 17.32, 21.65, 25.98]) {
    tube(at(u, 2.9, 5.53), at(u, 4.36, 9.07), .088, '#2c4642', 8, 7)
    tube(at(u, 2.9, 5.53), at(u, 2.9, 8.53), .062, '#2c4642', 8, 7)
  }
  // Projecting bottle-green corrugated roof and rolled leading edge.
  canopy(front, 0, -3.33, 58.9, 16.58, 8.48, 3.12, '#268778', 194, .55, '#96bfad')
  b(0, 4.96, 8.47, 58.95, .18, .21, '#19594f', 8)
  panel(0, 0, .21, 4.44, 3.29, '#adb1b1', 49)
  for (let x of [-2.21, -.829, 0, .829, 2.21]) b(x, .27, 1.61, .098, 3.2, .17, '#343c3c', 8)
  b(0, .4, 3.14, 4.75, .26, .84, '#664630')
  // 6 clean overlapping concrete center entrance steps extending flush to the ground-floor doorway
  for (let j = 0; j < 6; j++) {
    const y = .08 + j * .072
    b(0, 6.35 - j * 1.12, (y - .14) * .5, 4.52, y + .14, 1.24, '#a7a6a1')
  }
  for (let s of [-1, 1]) {
    // Low starter plinth along the bottom of the bleachers for realistic climb height
    b(s * 17.88, 7.60, .055, 30.40, .41, .42, '#9b9a95')
    // 6 full-width concrete bleacher tiers reaching cleanly into the outer side stair wall (zero wedge gap!)
    for (let j = 0; j < 6; j++) {
      const v = 6.84 - j * 1.12, y = .44 + j * .402, w = 30.40
      b(s * (2.68 + w / 2), v, (y - .14) * .5, w, y + .14, 1.22, '#908f8a')
      b(s * (2.68 + w / 2), v, y + .041, w + .042, .1, 1.22, '#c7c9c8')
      b(s * 2.46, v, (y + .67 - .14) * .5, .38, y + .67 + .14, 1.22, '#ac7247')
    }
    // Solid concrete backing behind the top bleacher flush to the main brown brick wall (zero gap!)
    b(s * 17.85, .38, 1.20, 30.50, 2.68, 1.08, '#908f8a')
    b(s * 17.85, .38, 2.50, 30.50, .10, 1.08, '#c7c9c8')
    // 11 solid brick end steps reaching below terrain level & meeting top balcony floor flush at y = 5.68
    for (let j = 0; j < 11; j++) {
      let x = s * (22.79 + j * .87), y = 5.56 - j * .302
      b(x, 1.4, (y - .15) * .5, .90, y + .15, 3.28, '#b57e4b')
      b(x, 1.4, y + .06, .92, .12, 3.32, '#dbad76')
    }
    // Solid brick corner landing connecting bottom brick step seamlessly to outer grey steps & rear wall
    b(s * 33.36, .35, 1.21, 3.12, 2.72, 1.22, '#b57e4b')
    b(s * 33.36, .35, 2.53, 3.12, .10, 1.22, '#c9c6bc')
    // Outer brick cheek capping the outer corner cleanly behind the concrete steps
    b(s * 33.95, -.25, 1.28, 1.94, 2.86, .36, '#b57e4b')
    // Outer side stairs (12 solid steps seated into terrain & flush into corner landing)
    for (let k = 0; k < 12; k++) {
      let y = .214 * (k + 1)
      b(s * 33.95, 7 - k * .58, (y - .15) * .5, 1.92, y + .15, .62, '#c9c6bc')
    }
    // Center doorway brick cheek block sealed flush to front wall
    b(s * 2.46, .38, 1.56, .38, 3.28, .64, '#ac7247')
    // Keep vehicle barriers around Crescent so e-rickshaws stay clear while solid player collision handles every wall/stair
    const b1 = barrier(point(s * 2.51, 7.62), point(s * 34.96, 7.62), 2.54, 'Crescent stands')
    if (b1) b1.vehicleOnly = true
    for (let x of [2.51, 34.96]) {
      const b2 = barrier(point(s * x, 7.62), point(s * x, -.38), 2.56, 'Crescent aisle')
      if (b2) b2.vehicleOnly = true
    }
    const b3 = barrier(point(s * 27.84, -.38), point(s * 34.96, -.38), 2.7, 'End stairs')
    if (b3) b3.vehicleOnly = true
    // Main side walls kept solid for vehicles too
    const bwSide = barrier(point(s * 28.25, .15), point(s * 28.25, -12.05), 5.6, 'Crescent wall')
    if (bwSide) bwSide.vehicleOnly = true
    // Ground lights either side of the stand, behind the bowl.
    const x = 38.68 * s
    if (spotOK(...point(x, -6), .58)) {
      tube(at(x, -6, -.05), at(x, -6, 16.42), .24, '#d2d1cf', 8, 8, .128)
      for (let k = -1; k < 2; k++)for (let j = 0; j < 2; j++) {
        b(x + k * .72, -6, 16 + j * .64, .69, .6, .24, '#4d5759', 8)
        b(x + k * .72, -5.854, 16 + j * .64, .62, .53, .1, '#e4ecee', 13)
      }
      obstacle(...point(x, -6), .49, .49, 16, 'Floodlight', .25)
    }
  }
  const bwBack = barrier(point(-28.25, -12.05), point(28.25, -12.05), 5.6, 'Crescent back wall')
  if (bwBack) bwBack.vehicleOnly = true
}
// Small landscape and furnishing meshes shared by the four courtyards.
function courtyardPot(p, s = 1, col = '#aa5236', bloom = false) {
  if(clearPatch271(...p))return
  const [x, z] = p
  chunk(x, z)
  tube([x, .065, z], [x, .44 * s, z], .135 * s, col, 5, 9, .246 * s)
  tube([x, .401 * s, z], [x, .479 * s, z], .268 * s, col, 5, 9)
  disk(x, .48 * s, z, .212 * s, '#46342b', 5, 9)
  tube([x, .48 * s, z], [x, .91 * s, z], .025 * s, '#745236', 0, 5)
  const leaves = (y, r, h, k) => { tube([x, y * s, z], [x, (y + h * .4) * s, z], r * .22 * s, k, 0, 7, r * s, false); tube([x, (y + h * .4) * s, z], [x, (y + h) * s, z], r * s, k, 0, 7, .052 * s) }
  leaves(.59, .249, .68, '#56913a'); leaves(.83, .208, .59, '#82a642')
  if (bloom) for (let i = 0; i < 5; i++) {
    const a = TAU * i / 5
    tube([x + .13 * s * C(a), 1.15 * s, z + .13 * s * S(a)], [x + .21 * s * C(a), (1.26 + .12 * (i % 2)) * s, z + .21 * s * S(a)], .026 * s, i % 3 ? '#dd4f49' : '#ffb75a', 0, 5, .063 * s)
  }
  pinObject(p, .18 * s, .95 * s, 'Planter')
}
function patioSet(o, u, v, r, tone = '#d63738', seatCount = 3) {
  let [x, z] = localFace(o).point(u, v)
  chunk(x, z)
  tube([x, .13, z], [x, .91, z], .055, '#3c4145', 8, 6)
  tube([x, .87, z], [x, .946, z], .57, '#e9e5dd', 5, 12)
  for (let j = 0; j < seatCount; j++) {
    let a = r + j * TAU / seatCount, m = a + o.orient, col = tone === '#d63738' && j === 1 ? '#3089ce' : tone
    let [cx, cz] = localFace(o).point(u + .94 * S(a), v - .94 * C(a)), f = geoFrame(cx, cz, o.orient - a)
    box(...f(0, 0, .562), .48, .076, .47, col, 0, o.orient - a)
    box(...f(0, .205, .817), .49, .485, .075, col, 0, o.orient - a)
    for (let s of [-1, 1]) for (let t of [-1, 1]) tube(f(s * .23, t * .209, .085), f(s * .18, t * .16, .57), .021, '#646e75', 8, 4)
    pinObject([cx, cz], .27, .85, 'Chair')
  }
  pinObject([x, z], .61, .91, 'Café table')
  floorArea([x, z], 1.19, .39)
}
function coffeeTerrace(o) {
  const { point, signBoard, panel } = localFace(o), { bandBox: b } = o, mid = -23.55
  const { at } = o
  // --- Big, perfectly square-bottom white tensile tent canopy in front of CCD ---
  const tentHalf = 5.65 // 11.3 m × 11.3 m PERFECT SQUARE base!
  const vBack = 6.60, vFront = vBack + tentHalf * 2 // 6.60 .. 17.90
  const vMid = (vBack + vFront) * .5 // 12.25
  const uL = mid - tentHalf, uR = mid + tentHalf
  const rimY = 3.96, peakY = 7.08
  const tentTop = '#fcfaf4', tentUnder = '#eae4d8', fasciaCol = '#f4f1ea', postCol = '#f7f5ef', seamCol = '#d5d1c6'
  const tentQuad = (p0, p1, p2, p3, topC = tentTop, botC = tentUnder) => {
    const n = uni(cross(sub(p1, p0), sub(p2, p0)))
    const nTop = n[1] >= 0 ? n : [-n[0], -n[1], -n[2]]
    quad(p0, p1, p2, p3, topC, 5, 1, 1, nTop)
    quad(p3, p2, p1, p0, botC, 5, 1, 1, [-nTop[0], -nTop[1], -nTop[2]])
  }
  // Smooth concave pyramidal tensile tent height (0 on exact square perimeter -> peakY at center)
  const tentSurfY = (s, t) => {
    // s,t in [-1, 1] across the square
    const edgeDist = 1 - Math.max(Math.abs(s), Math.abs(t)) // 0 on rim, 1 at center
    const curve = Math.pow(edgeDist, 1.32)
    const billow = .12 * (1 - s * s) * (1 - t * t)
    return rimY + (peakY - rimY) * curve + billow
  }
  // Subdivided 4-sided white pyramidal tensile roof for crisp concave tent silhouette from every angle
  const N = 8
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const s0 = -1 + 2 * i / N, s1 = -1 + 2 * (i + 1) / N
    const t0 = -1 + 2 * j / N, t1 = -1 + 2 * (j + 1) / N
    const p0 = at(mid + s0 * tentHalf, vMid + t0 * tentHalf, tentSurfY(s0, t0))
    const p1 = at(mid + s1 * tentHalf, vMid + t0 * tentHalf, tentSurfY(s1, t0))
    const p2 = at(mid + s1 * tentHalf, vMid + t1 * tentHalf, tentSurfY(s1, t1))
    const p3 = at(mid + s0 * tentHalf, vMid + t1 * tentHalf, tentSurfY(s0, t1))
    const edgeShade = (i === 0 || i === N - 1 || j === 0 || j === N - 1) ? '#f3efe6' : tentTop
    tentQuad(p0, p1, p2, p3, edgeShade, tentUnder)
  }
  // Crisp diagonal tension ridge seams from all 4 square corners to the center peak
  const peakPt = at(mid, vMid, peakY + .03)
  for (const [cs, ct] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    for (let k = 0; k < 4; k++) {
      const a = k / 4, c = (k + 1) / 4
      tube(
        at(mid + cs * (1 - a) * tentHalf, vMid + ct * (1 - a) * tentHalf, tentSurfY(cs * (1 - a), ct * (1 - a)) + .02),
        at(mid + cs * (1 - c) * tentHalf, vMid + ct * (1 - c) * tentHalf, tentSurfY(cs * (1 - c), ct * (1 - c)) + .02),
        .036, seamCol, 8, 6
      )
    }
  }
  // Central tensile mast cap & finial at the pyramid apex
  tube(at(mid, vMid, peakY - .12), at(mid, vMid, peakY + .28), .18, '#e8e4da', 8, 12, .05)
  tube(at(mid, vMid, peakY + .26), at(mid, vMid, peakY + .48), .04, '#cbd0d4', 8, 8, .018)
  // Thick, perfectly level, razor-sharp square bottom perimeter fascia frame on ALL 4 sides
  const fH = .24, fT = .22, fY = rimY - fH * .4
  b(mid, vFront, fY, tentHalf * 2 + fT, fH, fT, fasciaCol, 5)
  b(mid, vBack, fY, tentHalf * 2 + fT, fH, fT, fasciaCol, 5)
  b(uL, vMid, fY, fT, fH, tentHalf * 2 + fT, fasciaCol, 5)
  b(uR, vMid, fY, fT, fH, tentHalf * 2 + fT, fasciaCol, 5)
  // Clean flat white inner ceiling linking the glass storefront (v=0.6) seamlessly to the square tent
  b(mid, 3.60, rimY - .06, tentHalf * 2, .12, 6.20, '#f5f2ea', 5)
  // Straight vertical white steel columns around the exact square perimeter (no tilted awning poles!)
  const colPts = [
    [uL + .18, vFront - .18], [uR - .18, vFront - .18],
    [mid - 3.0, vFront - .18], [mid + 3.0, vFront - .18],
    [uL + .18, vMid], [uR - .18, vMid],
    [uL + .18, vBack + .18], [uR - .18, vBack + .18],
    [uL + .18, 2.2], [uR - .18, 2.2]
  ]
  for (const [cu, cv] of colPts) {
    tube(at(cu, cv, .08), at(cu, cv, rimY - .06), .092, postCol, 8, 10)
    tube(at(cu, cv, .08), at(cu, cv, .32), .165, '#dad4c8', 5, 10)
    pinObject(point(cu, cv), .14, rimY, 'CCD canopy post')
  }
  // Subtle steel tie beams spanning inside the rim for crisp structural realism under the tent
  tube(at(uL + .18, vMid, rimY - .14), at(uR - .18, vMid, rimY - .14), .032, '#dcd8ce', 8, 6)
  tube(at(mid, vBack + .18, rimY - .14), at(mid, vFront - .18, rimY - .14), .032, '#dcd8ce', 8, 6)
  // Warm hanging pendant lantern under the center of the tent ceiling
  tube(at(mid, vMid, peakY - .2), at(mid, vMid, 4.35), .02, '#45484a', 8, 5)
  tube(at(mid, vMid, 4.05), at(mid, vMid, 4.38), .22, '#ffe5a3', 13, 12, .12)
  { const lp = point(mid, vMid); addLightHead(lp[0], 4.02, lp[1], 1.0, .82, .48, 16, .85, 0, 1.35) }
  // Continuous light stone patio floor covering the ENTIRE 11.3 × 11.3 square tent floor + glass arcade
  strip(point(mid, .65), point(mid, vFront + .15), tentHalf * 2 + .35, .098, '#f0e8d7', 54, 3.0)

  // Crisp black "café coffee day" signboard mounted cleanly at the FRONT edge of the white square tent
  b(mid, vFront + .24, 3.62, 10.55, .98, .22, '#1c2022', 0)
  b(mid, vFront + .24, 4.14, 10.82, .08, .32, fasciaCol, 5)
  signBoard(mid - .44, 3.62, vFront + .37, 8.35, .94, 'café coffee day', '', '#ffffff', '#1c2022')
  b(mid + 4.46, vFront + .26, 3.62, .88, .92, .22, '#b21d32', 0)
  signBoard(mid + 4.46, 3.62, vFront + .39, .78, .78, 'CAFÉ', 'CCD', '#fffae2', '#b21d32')

  // Glass storefront, wooden slat trim & warm glowing café seating under the huge white square tent
  for (let side of [-1, 1]) {
    b(mid + side * 2.36, 1.31, 1.89, .64, 3.33, .59, '#a17852')
    b(mid + side * 3.77, 1.143, 1.76, 2.23, 3.13, .26, '#203038', 9)
    b(mid + side * 3.77, 1.27, 2.74, 2.23, .085, .053, '#454949')
    // Two rows of café patio tables neatly spaced under the big square tent
    patioSet(o, mid + side * 3.35, 9.8, PI * .5, '#914127', 3)
    patioSet(o, mid + side * 3.35, 14.3, PI * .5, '#2f2c2a', 3)
    courtyardPot(point(mid + side * 5.05, vFront - .55), 1.36, '#34494b')
    b(mid + side * 1.65, 4.2, rimY - .15, .54, .06, .17, '#ffeacc', 13)
    // Warm interior café pendant glow visible through glass storefront
    b(mid + side * 3.45, 1.45, 2.95, .36, .22, .36, '#ffd37a', 13)
    { const lp = point(mid + side * 3.45, 2.2); addLightHead(lp[0], 2.85, lp[1], 1.0, .78, .44, 12, .65, 0, .95) }
  }
  b(mid, 1.55, 3.05, .45, .22, .45, '#ffd57f', 13)
  for (let i = 0; i < 4; i++) b(mid, 2.04, .137 + i * .106, 4.71, .196, 2.65 - .48 * i, '#544947')

  // Pair of front menu standee boards on the left side right outside the tent edge
  b(mid + 4.35, vFront + .48, 1.05, 1.22, 1.85, .16, '#862038', 0)
  signBoard(mid + 4.35, 1.53, vFront + .575, 1.08, .64, 'COLD', 'COFFEE', '#fff9ec', '#aa2844')
  panel(mid + 4.35, .41, vFront + .58, 1.05, .71, '#f6deaf', 5)
  for (let i = 0; i < 4; i++) b(mid + 4.35, vFront + .60, .55 + i * .137, .68, .03, .01, '#b13e35')
  pinObject(point(mid + 4.35, vFront + .48), .52, 1.99, 'Menu')

  b(mid + 3.12, vFront + .52, .99, 1.02, 1.76, .14, '#efe9dd', 0)
  signBoard(mid + 3.12, 1.44, vFront + .605, .92, .54, 'CAFÉ', 'MENU', '#fff9ec', '#b21d32')
  panel(mid + 3.12, .36, vFront + .608, .90, .72, '#f7f3eb', 5)
  for (let i = 0; i < 3; i++) b(mid + 3.12, vFront + .62, .52 + i * .16, .62, .028, .01, '#a82838')
  pinObject(point(mid + 3.12, vFront + .52), .42, 1.85, 'Menu')
}
function coffeeWalk(o) {
  const { point } = localFace(o), u = -23.55
  reserve(...point(u, 12), 15.5); reserve(...point(u, 21), 9.5)
  const rand = stableRand(29, 291, 24)
  // ONE continuous dead-straight red-brick boulevard from the CCD white square tent (v = 17.45)
  // straight to Campus avenue north kerb (v = 51.35) along the single axis u = -23.55!
  strip(point(u, 17.45), point(u, 51.35), 5.38, .096, '#bc7162', 5, 1.54)
  // Crisp symmetric running-bond terracotta pavers running uninterrupted from tent front to Campus avenue
  const rows = 80
  for (let j = 0; j < rows; j++) {
    const v = 17.55 + j * .424
    if (v > 50.95) break
    const rowShift = (j % 2) * .12
    for (let i = 0; i < 11; i++) {
      const x = clamp(u - 2.40 + i * .48 + rowShift, u - 2.48, u + 2.48)
      const [X, Z] = point(x, v)
      chunk(X, Z)
      const isBand = v > 50.25 && v < 50.95
      box(X, .105, Z, .45, .016, .405, isBand ? '#e4c16d' : ['#b66455', '#b46752', '#ba7159', '#b26c5a', '#a65a49'][Math.floor(rand() * 5)], 5, o.orient)
    }
  }
  // Subtle tactile yellow crossing bands at the tent crossing and Campus avenue north kerb
  strip(point(u, 23.25), point(u, 23.68), 5.30, .112, '#ead282', 40, .85)
  strip(point(u, 28.92), point(u, 29.35), 5.30, .112, '#ead282', 40, .85)
  strip(point(u, 50.30), point(u, 50.85), 5.32, .112, '#ead282', 40, .85)
  // Smooth flush lateral tie-in linking the west curved CCD access road & east Academic footpath
  strip(point(u - 5.2, 26.65), point(u + 6.4, 26.65), 4.65, .086, '#e7a999', 3, 2.3)
  // Slightly wider flush brick corners outside the straight hedges so footpaths tie in cleanly
  strip(point(u - 4.0, 29.3), point(u - 4.0, 34.8), 2.15, .084, '#e6a695', 3, 2.3)
  // Straight collinear double-layered trimmed hedges, brown soil beds, fallen autumn leaves & avenue trees on BOTH sides
  for (const side of [-1, 1]) {
    const hu = u + side * 2.96
    // Tent-front entrance hedge segment (v = 17.85..23.15)
    hedge(point(hu, 17.85), point(hu, 23.15), .96, .78)
    hedge(point(hu, 17.88), point(hu, 23.12), .76, .88)
    barrier(point(hu, 17.90), point(hu, 23.08), .65, 'Café hedge', .36)
    // Tent-front brown soil bed & rich fallen gulmohar petal carpet
    strip(point(u + side * 5.55, 17.8), point(u + side * 5.55, 22.8), 4.65, .062, '#b86e4c', 2, 4)
    for (let i = 0; i < 360; i++) {
      const edgeDrift = i > 250
      const [x, z] = point(u + side * (edgeDrift ? (1.25 + rand() * 1.25) : (2.25 + rand() * 5.45)), 17.8 + rand() * 5.2), y = .118 + rand() * .018
      const w = .022 + .082 * rand()
      tri([x - w, y, z], [x + w, y, z + w], [x + w * .81, y, z - w * .76], i % 5 === 0 ? '#f0ab65' : i % 3 ? '#cb482c' : '#fa6244', 0, upVec)
    }
    for (const v of [18.8, 22.4]) globe(...point(u + side * 4.05, v), 3.55)
    // Extended straight hedge collinear with the tent hedge all the way down to Campus avenue!
    // Keep the east (-u, side=-1) Academic/Library footpath opening clear (v = 29.5..34.65)
    // Leave room for a rickshaw turning from Campus avenue, including the rear axle.
    const v0 = side === -1 ? 34.65 : 29.45, v1 = 47.75
    hedge(point(hu, v0), point(hu, v1), .96, .78)
    hedge(point(hu, v0 + .03), point(hu, v1 - .03), .76, .88)
    barrier(point(hu, v0 + .05), point(hu, v1 - .05), .65, 'Café hedge', .34)
    // Continuous dark-brown soil bed directly beside the straight hedge & avenue trees
    const soilU = u + side * 5.25
    strip(point(soilU, v0 - .25), point(soilU, v1 + .35), 3.65, .064, '#a6603f', 2, 4)
    // Scattered fallen orange / red / amber autumn gulmohar leaves across the brown soil bed
    for (let i = 0; i < 240; i++) {
      const lv = mix(v0 - .15, v1 + .25, rand())
      const lu = u + side * (3.55 + rand() * 3.35)
      const [x, z] = point(lu, lv), y = .088 + rand() * .018, w = .028 + .078 * rand()
      tri([x - w, y, z], [x + w, y, z + w], [x + w * .81, y, z - w * .76], i % 5 === 0 ? '#f0ab65' : i % 3 ? '#cb482c' : '#fa6244', 0, upVec)
    }
    // Evenly spaced avenue trees planted directly in the brown soil on BOTH sides of the straight road
    const treeStops = side === -1 ? [37.4, 42.1, 46.8] : [32.2, 37.2, 42.0, 46.8]
    for (const tv of treeStops) {
      const [tx, tz] = point(soilU, tv)
      if (spotOK(tx, tz, .45)) tree(tx, tz, 1.05, false, true)
    }
  }
  // U-shaped 3-bench sitting plaza directly across Campus avenue facing toward CCD (open side north/-v!)
  {
    const bu = u, bv = 62.6
    strip(point(bu, bv - 1.9), point(bu, bv + 1.9), 4.8, .068, '#d9cbb5', 54, 2.2)
    bench(...point(bu, bv + 1.38), o.orient)          // Back bench facing straight toward CCD (-v)
    bench(...point(bu + 1.35, bv), o.orient + PI / 2) // West/left bench facing inward (-u)
    bench(...point(bu - 1.35, bv), o.orient - PI / 2) // East/right bench facing inward (+u)
  }
}
function shoppingWall(o) {
  const { l, h, idx, bandBox: b } = o, { panel } = localFace(o)
  panel(0, -.53, 0, l + .03, h + .6, '#fbf7ee', 52, l / 6, 2)
  b(0, 0, h + .14, l + .12, .398, .38, '#fffdf4')
  if (l < 4.6) return
  const front = idx === 6, n = front ? 5 : Math.max(1, Math.round(l / 5.6))
  for (let j = 0; j < n; j++) {
    let u = l * ((j + .5) / n - .5), w = l / n * .79
    if (front && j === 2) continue
    for (let k = 0; k < 2; k++) {
      if (front && j === 4 && k === 1) continue
      let y = .92 + 4.17 * k
      b(u, .045, y - .454, w, .916, .172, '#d6c1a5')
      panel(u, y, .065, w, 2.68, '#a3a7a8', 49, 2)
      b(u, .198, y + 2.66, w, .16, .28, '#ded9cd')
      for (let t of [-.5, 0, .5]) b(u + t * w, .129, y + 1.31, .102, 2.64, .18, '#5b5650', 8)
    }
  }
}
function shoppingEntry(o) {
  const { bandBox: b } = o, { point, signBoard, panel } = localFace(o)
  b(0, .44, 5.14, 6.38, 10.36, .89, '#e6cfad')
  b(0, .4, 10.35, 6.46, .178, 1.02, '#f3e1ca')
  b(0, .928, 1.94, 4.33, 3.84, .137, '#262927', 0)
  panel(0, .25, 1.017, 3.59, 3.17, '#918680', 49)
  b(0, 1.089, 1.71, .087, 3.11, .09, '#43362a', 8)
  panel(0, 5.81, .921, 4.46, 2.53, '#bebfc2', 49, 2, 1)
  for (let u of [-2.29, 0, 2.29]) b(u, .96, 7.1, .106, 2.65, .165, '#534b44', 8)
  signBoard(0, 4.846, .971, 4.93, 1.47, 'शॉपिंग सेंटर', 'SHOPPING CENTRE', '#282529')
  for (let i = 0; i < 3; i++)b(0, 1.32, .102 + i * .119, 4.35, .19, 2.36 - i * .64, '#827e75')
  for (let i of [0, 1]) for (let j of [0, 1]) b(3.89 + i * .68, .162, 7.18 + j * .67, .51, .51, .051, '#393a37', 9)
  for (let s of [-1, 1]) barrier(point(s * 3, 0), point(s * 3, .97), 9.43, 'Shopping Complex', .24)
  barrier(point(-3, .82), point(3, .82), 9.87, 'Shopping Complex', .17)
  levelBase = null; reserve(...point(0, 12.4), 16)
  for (let u of [-11.25, -3.75, 3.75, 11.25]) strip(point(u, .02), point(u, 21), 7.51, .092, '#c57660', 54, 3.18)
  for (let j = -3; j <= 3; j++)strip(point(j * 4.26, 20.98), point(j * 4.26, 26.56), 4.29, .1, '#ccb8a1', 54, 3.18)
  for (let s of [-1, 1]) {
    let u = 2.37 * s
    strip(point(u, 1.28), point(u, 21.1), .269, .147, '#edbf54', 5, 2.71)
    for (let k = 0; k < 4; k++)courtyardPot(point(s * (4.22 + k * 1.13), 1.62), .87, '#a74a34', k % 2)
    hedge(point(s * 12.55, 2), point(s * 12.55, 17), 1.28, .6, true)
    globe(...point(s * 11, 14), 3.1)
  }
}
// Tensioned fabric, eased ridge lines and cable bracing over an open café.
function ideation(obj) {
  const wall = facet(obj, 3), centre = localFace(wall).point(-.6, -10.3)
  const o = frontage(105, centre, wall.orient + PI, 27, 7.65)
  const { at, bandBox: b } = o, { point, signBoard } = localFace(o)
  viewsAt.set(105, o); chunk(...centre)
  reserve(...centre, 25.2)
  b(0, 0, -.128, 26, .49, 18.8, '#b58b6b', 54)
  const anchors = [[-12.85, 9.22], [-4.93, 9.22], [4.93, 9.22], [12.85, 9.22], [12.85, 0], [12.85, -9.22], [4.93, -9.22], [-4.93, -9.22], [-12.85, -9.22], [-12.85, 0]]
  const milk = '#fffaed', bone = '#e9e2cd'
  for (let i = 0; i < anchors.length; i++) {
    let [x, z] = anchors[i], [X, Z] = anchors[(i + 1) % anchors.length]
    const node = (r, t) => {
      let pull = .044 * Math.sin(t * PI) * r
      return at(mix(x, X, t) * (r - pull), mix(z, Z, t) * (r - pull), 4.21 + 3.82 * (1 - r) ** 2.34 - .31 * r * S(t * PI))
    }
    for (let j = 0; j < 10; j++) {
      let a = .046 + .0954 * j, e = a + .0954
      for (let k = 0; k < 6; k++) {
        let s = k / 6, t = (k + 1) / 6, q = [node(a, s), node(e, s), node(e, t), node(a, t)]
        quad(...q, (i + j) % 4 ? '#fff6e1' : '#fff9e9', 5, 1.25, 1.25, upVec)
      }
      tube(node(a, 0), node(e, 0), .034, '#d6cbb6', 0, 5, .034, false)
    }
    for (let k = 0; k < 7; k++)tube(node(1, k / 7), node(1, (k + 1) / 7), .063, bone, 8, 5, .063, false)
    let ax = x * .903, az = z * .885
    tube(at(ax, az, .03), at(ax, az, 3.82), .083, milk, 8, 7)
    tube(at(ax, az, 3.05), at(x, z, 4.22), .067, milk, 8, 6)
    tube(at(ax, az, 3.71), at(X * .903, Z * .885, 3.71), .063, milk, 8, 6)
    for (let t of [.23, .79]) {
      let u = t < .5 ? ax : X * .903, v = t < .5 ? az : Z * .885
      tube(at(u, v, 2.85), node(1, t), .045, bone, 8, 5)
    }
    obstacle(...point(ax, az), .2, .2, 4.17, 'Hut post', .138)
  }
  tube(at(0, 0, 7.51), at(0, 0, 7.96), .77, milk, 5, 16, .52)
  tube(at(0, 0, 6.55), at(0, 0, 7.98), .132, bone, 8, 8)
  for (let [u, v] of anchors) tube(at(u * .903, v * .885, 3.65), at(0, 0, 6.81), .023, '#9b9284', 8, 4)
  b(0, 8.31, 3.061, 8.9, 1.241, .148, '#203b92', 0)
  signBoard(0, 3.061, 8.41, 6.89, 1.19, 'Ideation Hut', '', '#fffdf6', '#203b92')
  for (let s of [-1, 1]) {
    tube(at(3.866 * s, 8.391, 3.06), at(3.866 * s, 8.45, 3.06), .359, '#e5eee9', 0, 16)
    tube(at(3.866 * s, 8.45, 3.06), at(3.866 * s, 8.49, 3.06), .221, '#67a4cc', 0, 12)
    tube(at(s * 4.17, 8.3, 3.57), at(s * 4.17, 8.3, 3.93), .034, milk, 8, 6)
  }
  // The adjacent snack kiosk has a pitched red tile roof and timber lattices.
  let x = -6.43, z = -4.84
  b(x, z, 1.84, 7.1, 3.61, 5.43, '#f1d9ab')
  b(x, z + 2.746, 2, 6.88, 1.8, .12, '#322622', 0)
  b(x, z + 3.05, 1.188, 6.91, .123, .694, '#503b32')
  for (let i = -2; i <= 2; i++)b(x + i * 1.69, z + 2.93, 1.553, .081, 2.85, .15, '#765343')
  for (let u of [-2.52, 2.52]) for (let k = -4; k <= 4; k++)for (let t of [-1, 1]) {
    let l = Math.max(-.767, k * .29 - .767), r = Math.min(.767, k * .29 + .767)
    tube(at(x + u + l, z + 2.927, 2.07 + t * (l - k * .29)), at(x + u + r, z + 2.927, 2.07 + t * (r - k * .29)), .029, '#bd8650', 0, 4)
  }
  for (let s of [-1, 1]) {
    quad(at(x - 4, z, 4.16), at(x + 4, z, 4.16), at(x + 4, z + 3.31 * s, 3.51), at(x - 4, z + 3.31 * s, 3.51), '#ad4a36', 5, 4, 3, upVec)
    b(x, z + s * 3.25, 3.46, 8.15, .196, .22, '#9d412e')
    for (let j = -15; j <= 15; j++)tube(at(x + j * .262, z, 4.18), at(x + j * .262, z + 3.34 * s, 3.54), .057, '#bf6045', 5, 5, .057, false)
  }
  signBoard(x, 3.119, z + 2.99, 4.45, .633, 'Indian Spices', '', '#5e3b2b', '#f5deb6')
  for (let s of [-1, 1]) {
    barrier(point(x + s * 3.52, z - 2.72), point(x + s * 3.52, z + 2.72), 3.62, 'Indian Spices', .09)
    barrier(point(x - 3.55, z + s * 2.72), point(x + 3.55, z + s * 2.72), 3.62, 'Indian Spices', .1)
  }
  b(-10.82, -1.96, .625, .696, 1.08, .71, '#24614c')
  b(-10.82, -1.96, 1.186, .78, .14, .803, '#164436'); pinObject(point(-10.82, -1.96), .376, 1.28, 'Bin')
  let j = 0
  for (let [u, v] of [[-9.1, 2.3], [-4.6, 2.7], [0, -2.6], [4.9, -4.53], [8.88, -5], [4.87, 1.8], [8.94, 4.64], [-7.78, 6.14], [1.16, 4.31]]) {
    patioSet(o, u, v, j++ * 1.39, j % 4 === 1 ? '#287ac7' : '#d63738', 3)
  }
  levelBase = null
  for (let s of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      let u = s * (3.59 + i * .72), v = 9.84 + .22 * C(i * .39)
      let p = point(u, v); chunk(...p)
      for (let t = 0; t < 3; t++) {
        let k = point(u + .29 * C(t * 2), v + .289 * S(t * 2))
        tube(cp(k, .08), cp(k, .41), .31, '#61363c', 5, 6, .424, false)
        tube(cp(k, .41), cp(k, .66 + .068 * S(i + t)), .425, (i + t) % 3 ? '#7b3c46' : '#8c5150', 5, 6, .19)
      }
    }
    barrier(point(3.34 * s, 9.84), point(12.9 * s, 9.84), .61, 'Hut garden', .32)
  }
  for (let [u, v, r] of [[-10.3, 15.3, .3], [8.52, 14.58, .53], [-16.3, 8.17, -.59], [12.65, 20.52, 2.16]]) {
    if (spotOK(...point(u, v), 1.61)) patioSet(o, u, v, r, '#db3437', 2)
  }
  for (let j of [-1, 1]) for (let v of [0, 5]) globe(...point(12.32 * j, v), 2.98)
}
function guestWall(o) {
  const { l, bandBox: b } = o, { panel } = localFace(o)
  panel(0, -.38, .01, l, 8.49, '#fcfaf4', 52, 5, 2)
  for (let i = -2; i <= 2; i++) {
    let u = i * 5.31
    b(u, .082, 3.8, 5.02, 6.37, .19, Math.abs(i) < 2 ? '#dba68d' : '#e9e2cf')
    for (let f of [0, 1]) {
      let y = .79 + f * 3.4
      panel(u, y, .199, 4.57, 2.67, '#777e7a', 49, 2)
      for (let j of [-2, -1, 0, 1, 2]) b(u + j * .93, .259, y + 1.32, .068, 2.64, .089, '#524c46', 8)
    }
  }
  b(0, .19, 7.395, l + .09, 1.02, .76, '#fbf8ef')
}
function monsoonPlanting() {
  seed = 8372031
  let [c, a, b, h] = [coffeeFront, ...[137, 139, 105].map(n => viewsAt.get(n))].map(o => localFace(o).point)
  for (let s of [-1, 1]) {
    // Keep the big white square CCD tent & signboard/logo completely unobstructed from front & side!
    for (let v of [19.8, 22.3]) {
      let p = c(-23.55 + s * (7.4 + .2 * C(v)), v)
      if (spotOK(...p, .36)) tree(...p, 1.08, false, true)
    }
    for (let v of [12.0, 16.0]) {
      let p = c(-23.55 + s * 10.35, v)
      if (spotOK(...p, .45)) tree(...p, 1.15, false, true)
    }
    for (let v of [5, 11, 17.6]) {
      let p = a(s * 13.84, v)
      if (spotOK(...p, .5)) tree(...p, 1.12, false, true)
    }
    for (let v of [4.5, 10.12]) {
      let p = b(s * 12.24, v)
      if (spotOK(...p, .42)) tree(...p, 1.06, false, true)
    }
    for (let v of [-6.4, -1.8, 6.44]) {
      let p = h(s * 14.73, v)
      if (spotOK(...p, .42)) tree(...p, 1.09, false, true)
    }
  }
}
function fountainGarden(x, z) {
  const random = stableRand(x, z, 2741)
  const q = (a, r, y) => [x + r * C(a), y, z + r * S(a)]
  for (let i = 0; i < 96; i++) {
    let a = TAU * i / 96, t = TAU * (i + 1) / 96
    let c = ['#79a947', '#b6d541', '#bd4e32', '#91b638', '#598d36', '#ca7547'][Math.floor(i / 8) % 6]
    const H = .435 + .045 * C(a * 6)
    for (let j = 0; j < 3; j++) {
      let u = 3.211 + j * 1.08, v = u + 1.083
      quad(q(a, u, H), q(t, u, H), q(t, v, H), q(a, v, H), c, 255, .201, .44, upVec)
    }
    quad(q(a, 6.45, .12), q(a, 6.45, H), q(t, 6.45, H), q(t, 6.45, .12), '#54752e', 255, .21, .23, [C(a), 0, S(a)])
    let color = (i >> 1) % 2 ? '#e0ae38' : '#17715c'
    quad(q(a, 6.679, -.145), q(a, 6.679, .24), q(t, 6.679, .24), q(t, 6.679, -.145), color, 5, .62, .52, [C(a), 0, S(a)])
    quad(q(a, 6.42, .24), q(t, 6.42, .24), q(t, 6.68, .24), q(a, 6.68, .24), color, 5, .26, .34, upVec)
    for (let j = 0; j < 19; j++) {
      let radius = 3.28 + 3.13 * random(), angle = mix(a, t, random()), y = H + .02 + .1 * random()
      tri(q(angle, radius - .122, H - .02), q(angle + .013, radius, y), q(angle - .013, radius + .11, H - .03), j % 3 === 0 ? '#98b83e' : c, 0, upVec)
    }
    if (i % 12 === 0) {
      let [u, y, v] = q(a + .13, 5.4, H)
      for (let j = 0; j < 22; j++) {
        let phi = 2.39 * j, r = .36 + .51 * random(), h = .84 + random() * .61
        const A = [u + .12 * S(phi), H, v - .12 * C(phi)], B = [u - .12 * S(phi), H, v + .12 * C(phi)], tip = [u + r * C(phi), h, v + r * S(phi)]
        const middle = [u + .32 * r * C(phi), (h + H) / 2 + .16, v + .32 * r * S(phi)]
        tri(A, middle, tip, '#7b9744', 0, upVec); tri(B, middle, tip, '#b9ca6d', 0, upVec)
      }
    }
    if (i % 6 === 0 && i % 12) courtyardPot([x + 6.59 * C(a), z + 6.59 * S(a)], .78, '#1d7265')
  }
}
function diningWalk(T, P) {
  const color = '#fff4de', body = '#f7e6c9', lead = '#665d54'
  chunk(...P(32, 3))
  // A deep porte-cochère with a clear driving line between the two rows of piers.
  const old = levelBase
  levelBase = null
  for (let v of [-11.6, -5, 1.6, 8.2, 14.8]) {
    strip(P(14.9, v), P(51.84, v), 6.62, .139, '#827d77', 54, 4.19)
  }
  levelBase = old; chunk(...P(33, 0))
  box(...T(33.77, 0, 6.35), 33.13, .591, 8.91, body, 5, hostelAngle)
  for (const side of [-1, 1]) {
    const v = side * 4.21
    box(...T(33.77, v, 6.68), 33.17, .68, .51, color, 5, hostelAngle)
    for (let j = 0; j < 7; j++) {
      let u = 18.1 + 5.23 * j
      box(...T(u, v, 3.14), .564, 6.28, .59, color, 5, hostelAngle)
      box(...T(u, v, .208), .676, .41, .703, lead, 5, hostelAngle)
      obstacle(...P(u, v), .595, .61, 6.24, 'Dining arcade', .38)
      box(...T(u, side * 2.87, 6.027), 1.26, .097, .27, '#fffddc', 13, hostelAngle)
    }
  }
  box(...T(50.04, 0, 6.67), .54, .7, 8.89, color, 5, hostelAngle)
  // Parked scooters on the edge of the court.
  for (let j = 0; j < 4; j++) {
    const x = 27.48 + j * 1.71, z = 13.52 + .13 * S(j * 7), body = ['#2a3237', '#305b7b', '#a44338', '#242b39'][j]
    let a = hostelAngle + .11 + .21 * C(j * 1.31), p = P(x, z), m = geoFrame(...p, a)
    planned271.push(['bike',...p,a])
  }
}
function lawnGallery(f, p) {
  const stone = '#faf6eb'
  // The ribbed barrel roof terminates at the white, flat library gallery.
  const shade = frontage(118, p(-64.9, -46.76), lawnAngle, 25.6, 5)
  chunk(...p(-65, -46.7))
  canopy(shade, 0, 0, 25.6, 5.52, 3.41, 2.26, '#8f959d', 194, 1.09, '#f1eddf')
  for (let u of [-77.25, -73, -68.7, -64.4, -60.1, -55.8, -52.4]) for (let v of [-49.24, -44.28]) {
    const y = terrainAt(...p(u, v)) - libraryGrade
    box(...f(u, v, (y + 3.53) * .5), .27, 3.61 - y, .27, stone, 52, lawnAngle)
    if (spotOK(...p(u, v), .18)) obstacle(...p(u, v), .28, .28, 4.4, 'Barrel roof pillar', .18)
  }
  box(...f(-46.67, -46.72, 3.75), 10.94, .72, 5.05, stone, 52, lawnAngle)
  box(...f(-41.47, -44.32, 3.76), 5.42, .7, 4.92, stone, 52, lawnAngle)
  trace([p(-77.7, -46.76), p(-52.1, -46.76)], '#939fa7', 5.47)
  trace([p(-52.1, -46.76), p(-41.5, -46.76), p(-41.5, -7.6), p(-9.1, -7.6)], '#e8e4d3', 4.97)
  chunk(...p(-41, -25))
  function column(x, v) {
    chunk(...p(x, v))
    box(...f(x, v, 1.83), .45, 3.87, .446, stone, 52, lawnAngle)
    box(...f(x, v, .191), .541, .415, .514, '#ccc8bc', 5, lawnAngle)
    obstacle(...p(x, v), .48, .48, 3.89, 'Gallery pier', .264)
  }
  for (let v of [-43.48, -38.3, -33.4, -29.89, -27.51, -20.53, -16.6, -12.59, -7.73]) {
    for (let u of [-43.88, -39.06]) column(u, v)
  }
  // Lower sill spans only fixed edges, leaving the centre path and crossing open.
  for (let [z, d] of [[-33.94, 12.25], [-16.61, 7.82]]) {
    box(...f(-39.06, z, .667), .361, 1.26, d, stone, 52, lawnAngle)
    barrier(p(-39.06, z - d * .5), p(-39.06, z + d * .5), 1.26, 'Gallery sill', .18)
  }
  box(...f(-41.47, -24.09, 3.76), 5.42, .7, 37.89, stone, 52, lawnAngle)
  box(...f(-41.47, -24.09, 4.14), 5.48, .099, 37.91, '#dedbd3', 5, lawnAngle)
  box(...f(-24.18, -7.64, 3.76), 29.21, .7, 4.99, stone, 52, lawnAngle)
  box(...f(-24.18, -7.64, 4.14), 29.24, .099, 5.02, '#dedbd3', 5, lawnAngle)
  for (let j = 0; j < 8; j++) {
    const u = -37 + j * 3.86
    for (let v of [-9.76, -5.52]) column(u, v)
    box(...f(u, -7.67, 3.368), .18, .086, 1.06, '#f9f5d6', 13, lawnAngle)
  }
  // Short yellow lobby facing the upper end of the steps.
  const q = viewsAt.get(109)
  if (q) {
    let { point, signBoard, panel } = localFace(q), b = q.bandBox
    b(-.73, 1.398, 3.798, 13.28, 1.568, 3.362, '#ebac2e', 5)
    for (let u of [-6.8, -1.02, 5.35]) {
      b(u, 2.82, 1.538, .433, 3.1, .49, '#edaa20')
      pinObject(point(u, 2.82), .29, 3.23, 'Academic porch')
    }
    for (let j of [-1, 0, 1]) b(.71 + j * 1.16, 3.097, 3.82, .69, .586, .078, '#362f29', 0)
    b(1.963, 2.92, .69, 6.79, 1.34, .28, '#efae2d')
    barrier(point(-1.25, 2.92), point(5.28, 2.92), 1.42, 'Porch wall', .14)
    b(-7.5, .82, 8.62, 10.79, 8.69, 1.35, '#eeeae1', 52)
    // AB2 lettering is on the tower return, above the new covered connection.
  }
}
// Reshape Mess 5 (131) to face due South (+z) and match H2/H3/H5/H6/H7 footprints to H4's clean flat-backed shape.
{
  const m5 = geo.buildings.find(b => b[0] === 131)
  if (m5) {
    const cx = m5[2].reduce((s, p) => s + p[0], 0) / m5[2].length
    const cz = m5[2].reduce((s, p) => s + p[1], 0) / m5[2].length
    const hw = 9.75, hl = 20.85
    m5[1] = 5.15
    m5[2] = [[cx - hw, cz + hl], [cx + hw, cz + hl], [cx + hw, cz - hl], [cx - hw, cz - hl]]
    m5[3] = [1, 0, 0, 3, 3, 2, 2, 1]
    m5[4] = [0, 2, 1, 0, 3, 2]
  }
  const h4 = geo.buildings.find(b => b[0] === 150)
  if (h4) {
    const [, , hp, he, ht] = h4, pi4 = 26
    const a4 = hp[he[2 * pi4]], b4 = hp[he[2 * pi4 + 1]]
    const cx4 = (a4[0] + b4[0]) / 2, cz4 = (a4[1] + b4[1]) / 2
    const ang4 = Math.atan2(b4[1] - a4[1], b4[0] - a4[0])
    const c4 = C(ang4), s4 = S(ang4)
    const localH4 = hp.map(p => {
      const dx = p[0] - cx4, dz = p[1] - cz4
      return [dx * c4 + dz * s4, dx * s4 - dz * c4]
    })
    for (const [id, oldPi] of [[153, 3], [154, 3], [151, 25], [155, 20], [156, 3]]) {
      const entry = geo.buildings.find(b => b[0] === id)
      if (!entry) continue
      const ep = entry[2], ee = entry[3]
      const ea = ep[ee[2 * oldPi]], eb = ep[ee[2 * oldPi + 1]]
      const ecx = (ea[0] + eb[0]) / 2, ecz = (ea[1] + eb[1]) / 2
      const eang = Math.atan2(eb[1] - ea[1], eb[0] - ea[0])
      const ec = C(eang), es = S(eang)
      entry[2] = localH4.map(([u, d]) => [ecx + u * ec + d * es, ecz + u * es - d * ec])
      entry[3] = he.slice()
      entry[4] = ht.slice()
    }
  }
}
