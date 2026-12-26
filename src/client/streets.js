function decorate() {
  // Tree-lined campus spine. Keep transport surfaces, ramps and open sports areas clear.
  for (let r of roads) {
    seed = plantingSeed[roads.indexOf(r)] ?? seed
    if (r.type || r.w < 2.45 || r.L < 9) continue
    for (let s of [-1, 1]) for (let k = 6; k < r.L - 1; k += 11.8) {
      let i = r.w + r.edge + (1.25 + rnd() * .76), x = r.x + r.dx * k / r.L + s * r.dz / r.L * i, z = r.z + r.dz * k / r.L - s * r.dx / r.L * i
      if (freePlot(x, z, 2.7) && rnd() > .12) {
        const ave = ['Campus avenue', 'IISER Bhopal Road', 'Academic link', 'Library drive'].includes(r.name)
        const sz = .8 + rnd() * .44
        tree(x, z, ave ? sz * 1.21 : sz, false, true)
        if (ave) {
          const a = Math.atan2(r.dz, r.dx), F = geoFrame(x, z, a)
          hedge(flat(F, -1.15, -.33 * s), flat(F, 1.15, -.33 * s), 1.38, .51)
        }
      }
      if (s > 0 && Math.floor(k / 13) % 3 === 0) {
        x += 5.5 * r.dx / r.L; z += 5.5 * r.dz / r.L
        if (freePlot(x, z, 1.6)) lamp(x, z)
      }
    }
  }
  for (let k = 0; k < 5900; k++) {
    if (k % 50 === 0) seed = groveSeed[k / 50]
    let u = 145 + rnd() * 1693, v = -5 + rnd() * 670
    if ((v > 420 && u < 1330 && u > 595) || v < 245 && u < 330) continue
    let [x, z] = D(u, v)
    if (!freePlot(x, z, 3.5)) continue
    let forest = v < 177 + (u - 1070) * .33 && u > 850 || v < 125 || u < 510
    if (forest || rnd() < .25) tree(x, z, .68 + rnd() * .77)
  }
  seed = 1785592092
  for (let i = 0; i < 148; i++) {
    let u = 169 + rnd() * 1620, z = i % 2 ? 752 : -73
    tree(...D(u, z), 1.42, true)
  }
}
function globe(x, z, h = 3.27) {
  chunk(x, z)
  tube([x, 0, z], [x, h, z], .058, '#eeeae0', 8, 8, .034)
  tube([x, .02, z], [x, .29, z], .103, '#a5a297', 5, 8)
  tube([x, h - .23, z], [x, h - .094, z], .06, '#554c43', 8, 8, .143)
  for (let k = 0; k < 6; k++) {
    const rad = .171, pt = i => [x, h + rad * S(PI * (i / 6 - .5)), z], r = i => Math.max(.003, rad * C(PI * (i / 6 - .5)))
    tube(pt(k), pt(k + 1), r(k), '#fff7d7', 13, 8, r(k + 1), false)
  }
  addLightHead(x, h + .04, z, 1.0, .86, .56, 17, 0.72, 0, 1.45)
  lamps.push({ x, z, globe: true })
  pinObject([x, z], .07, h, 'Globe lamp')
}
seed = 3256898610
for (let [p, a, n, canopy] of mainFloors) {
  if ([p, [p[0] + 2.6 * C(a), p[1] + 2.6 * S(a)], [p[0] - 2.6 * C(a), p[1] - 2.6 * S(a)]].every(t => spotOK(...t, .94))) cycleShelter(...p, a, n, canopy)
}
{
  let prev = seed
  for (let id of sunbirdBlocks) {
    let { point } = localFace(viewsAt.get(id))
    seed = 15231 + id * 41
    for (let [u, v, t] of [[-16.7, 7.2, 1.42], [17.56, 7.82, 1.11], [-23.6, 13.15, .93], [18.6, 16.45, 1.06]]) {
      let p = point(u, v)
      if (spotOK(...p, 1.39)) tree(...p, t, false, true)
    }
  }
  seed = prev
}
function landscapedTerraces() {
  // The garden and the two lateral paths coincide with the lawn in the supplied scene.
  let q = geo.lawn
  function loc(u, v) { let A = mix(q[3][0], q[2][0], u), B = mix(q[3][1], q[2][1], u); return [mix(A, mix(q[0][0], q[1][0], u), v), mix(B, mix(q[0][1], q[1][1], u), v)] }
  function patch(u, v, w, d, tint, tex, y = .032, scale = 4) {
    let a = loc(u, v + d), b = loc(u + w, v + d), c = loc(u + w, v), d0 = loc(u, v)
    chunk(...a)
    tile([d0, c, b, a], tint, tex, y, [dist2(a, b) / scale, dist2(a, d0) / scale])
  }
  patch(0, 0, 1, 1, '#eef0df', 54, .023, 9)
  for (let k = 0; k < 3; k++) {
    let u = .044 + k * .316
    patch(u, .086, .275, .82, ['#d9a54b', '#b5c36e', '#bac68c'][k], 2, .046, 3.8)
    for (let j = 0; j < 14; j++) {
      let v = .104 + j * .057
      patch(u + .018, v, .24, .048, j % 2 === 0 ? '#ffffee' : '#f5f3df', 191 + k, .108, 3.32)
    }
    for (let j = 0; j < 6; j++) { let v = .103 + j * .146; hedge(loc(u, v), loc(u, v + .109), .58, .61); hedge(loc(u + .275, v), loc(u + .275, v + .109), .58, .61) }
    for (let v of [.08, .915]) hedge(loc(u, v), loc(u + .28, v), .72, .655, k === 2)
  }
  for (let v of [.04, .95]) for (let i = 0; i < 6; i++) {
    let p = loc(.049 + i * .18, v); if (spotOK(...p, .61)) globe(...p)
  }
  for (let side of [.008, .99]) for (let i = 0; i < 6; i++) {
    let p = loc(side, .14 + i * .142)
    if (spotOK(...p, 1.61)) tree(...p, .768, false, true)
  }
  // Special "my best seat" bench & overhanging tree branch with a bird nest right on the east lawn walkway
  {
    const bp = loc(.976, .252), tp = loc(.99, .282)
    const p0 = loc(0, .252), p1 = loc(1, .252)
    const eUx = p1[0] - p0[0], eUz = p1[1] - p0[1]
    // Orient bench front (+v in geoFrame) facing WEST across the terraced lawn
    const bTheta = Math.atan2(eUx, -eUz)
    const bf = geoFrame(bp[0], bp[1], bTheta), by = groundY(bp[0], bp[1]) + .032
    const bat = (u, v, h) => bf(u, v, by + h)
    const iron = '#232724', woodA = '#b77c49', woodB = '#9e6638'
    chunk(bp[0], bp[1])
    // Warm wooden slat seat & slightly reclined backrest
    for (let i = 0; i < 4; i++) {
      box(...bat(0, .196 - i * .121, .463), 1.96, .052, .106, i % 2 ? woodA : woodB, 0, bTheta)
      box(...bat(0, -.24 - i * .039, .597 + i * .126), 1.96, .104, .058, i % 2 ? woodB : woodA, 0, bTheta)
    }
    // Wrought-iron legs, crossbars & curved armrests
    for (let s of [-.81, .81]) {
      for (let t of [.19, -.195]) tube(bat(s, t * 1.25, .01), bat(s, t, .462), .038, iron, 8, 6)
      tube(bat(s, .20, .434), bat(s, .20, .72), .029, iron, 8, 6)
      tube(bat(s, .20, .72), bat(s, -.32, .72), .028, iron, 8, 6)
      tube(bat(s, -.218, .393), bat(s, -.41, 1.03), .035, iron, 8, 6)
    }
    // Crisp "my best seat" plaque mounted cleanly clear of all backrest slats (readable front & back!)
    const plaqueTex = tileText('my best seat', '#4b2c17', '#fff3c4', '', 6.0)
    box(...bat(0, -.305, .985), 1.76, .25, .045, '#3b2110', 0, bTheta)
    signPanel(bat(0, -.278, .985), 1.70, .225, bTheta, plaqueTex)
    // Rear copy of the plaque behind the backrest so it's readable from behind too
    signPanel(bat(0, -.392, .985), 1.70, .225, bTheta + PI, plaqueTex)
    barrier(flat(bf, -.95, 0), flat(bf, .95, 0), 1.08, 'Bench', .36)
    floorArea(bp, 1.25, .36)
    benches.push({ x: bp[0], z: bp[1], y: terrainAt(bp[0], bp[1]) + .032 + .48, yaw: angle(bTheta + PI), name: 'my best seat' })

    // Graceful tree branch curving cleanly below the canopy directly above the bench
    const ty = groundY(tp[0], tp[1])
    const bark = '#6e5c4c'
    const bStart = [tp[0], ty + 2.05, tp[1]]
    const bMid = [mix(tp[0], bp[0], .55), by + 2.38, mix(tp[1], bp[1], .55)]
    const nestPt = [bp[0], by + 2.52, bp[1]]
    const bTip = [bp[0] - (tp[0] - bp[0]) * .65, by + 2.68, bp[1] - (tp[1] - bp[1]) * .45]
    chunk(tp[0], tp[1])
    tube(bStart, bMid, .095, bark, 12, 8, .078, false)
    tube(bMid, nestPt, .078, bark, 12, 8, .062, false)
    tube(nestPt, bTip, .058, bark, 12, 7, .022, false)
    // Supporting side fork twig cradling the bird nest cleanly
    const forkTip = [nestPt[0] + .38, nestPt[1] + .18, nestPt[2] - .44]
    tube(bMid, forkTip, .042, bark, 12, 6, .016, false)

    // Woven twig bird nest sitting right on the branch directly above the "my best seat" bench
    const [nx, ny, nz] = [nestPt[0], nestPt[1] + .055, nestPt[2]]
    chunk(nx, nz)
    // Solid outer woven twig cup (layered rings + organic twig base)
    tube([nx, ny - .03, nz], [nx, ny + .11, nz], .26, '#7a5430', 5, 14, .34)
    tube([nx, ny + .10, nz], [nx, ny + .21, nz], .34, '#946b40', 5, 14, .355)
    // Soft pale straw/moss inner lining
    disk(nx, ny + .192, nz, .265, '#dcc58e', 5, 14)
    // Protruding crisscrossing twigs around the nest rim for unmistakable natural detail
    for (let j = 0; j < 16; j++) {
      const ang = TAU * j / 16 + (j % 3) * .17
      const r0 = .23 + (j % 2) * .045, r1 = .40 + (j % 3) * .055
      const y0 = ny + .04 + (j % 3) * .05, y1 = y0 + (j % 2 ? .10 : .02)
      tube([nx + C(ang) * r0, y0, nz + S(ang) * r0], [nx + C(ang + .55) * r1, y1, nz + S(ang + .55) * r1], .016, j % 2 ? '#5d3e22' : '#a87d4e', 0, 4)
    }
    // Local ellipsoid helper (ell() is defined in a later script block)
    const eggBall = (cx, cy, cz, rx, ry, rz, col) => {
      const rings = 5, segs = 9
      for (let r = 0; r < rings; r++) {
        const p0 = -PI * .5 + PI * r / rings, p1 = -PI * .5 + PI * (r + 1) / rings
        const pt = (p, t) => [cx + rx * C(p) * C(t), cy + ry * S(p), cz + rz * C(p) * S(t)]
        for (let s = 0; s < segs; s++) {
          const t0 = TAU * s / segs, t1 = TAU * (s + 1) / segs
          quad(pt(p0, t0), pt(p0, t1), pt(p1, t1), pt(p1, t0), col, 0)
        }
      }
    }
    // 3 pale sky-blue bird eggs tucked snugly inside the nest lining
    for (const [ex, ez] of [[-.085, -.035], [.088, -.02], [0, .078]]) {
      eggBall(nx + ex, ny + .225, nz + ez, .056, .072, .056, '#a9d9ea')
    }
    // Cute little bird perched right on the nest rim facing the lawn
    const bx = nx + .26 * C(bTheta + .5), bz = nz + .26 * S(bTheta + .5), byBird = ny + .29
    const birdF = geoFrame(bx, bz, bTheta)
    eggBall(...birdF(0, 0, byBird), .092, .080, .122, '#6a584a') // body
    eggBall(...birdF(0, .042, byBird - .024), .066, .056, .084, '#f0e4ce') // warm breast
    eggBall(...birdF(0, .098, byBird + .088), .066, .064, .068, '#5a493c') // head
    tube(birdF(0, .155, byBird + .092), birdF(0, .225, byBird + .074), .020, '#f0b03b', 0, 5, .004) // beak
    tube(birdF(0, -.105, byBird + .012), birdF(0, -.22, byBird + .098), .028, '#4e3f33', 0, 5, .009) // tail
    for (const s of [-1, 1]) eggBall(...birdF(s * .044, .128, byBird + .108), .013, .013, .013, '#111418') // eyes
    // Save exact coordinates for the romantic flying lovebirds & swirling blossom petals!
    bestSeat = {
      x: bp[0], z: bp[1], y: terrainAt(bp[0], bp[1]) + .032,
      seatY: terrainAt(bp[0], bp[1]) + .032 + .48,
      yaw: angle(bTheta + PI), bTheta,
      nestX: nx, nestY: ny + .34, nestZ: nz
    }
  }
  const a = 18 * rad; campusGardens()
  // External cooling unit banks on the service buildings.
  for (let n of [110, 123, 126, 147, 148, 149]) {
    let o = bldgById.get(n)
    if (!o) continue
    const { x, z, h } = o, at = geoFrame(x, z, a); chunk(x, z)
    let lx = terrainAt(x, z); levelBase = lx
    for (let i = -1; i < 2; i++)for (let j = -1; j < 2; j++) {
      let u = i * 3.34, v = j * 3.14
      if (!insideObject(...flat(at, u, v), o)) continue
      box(...at(u, v, h + 1.32), 2.92, 2.59, 2.74, '#ececea', 5, a)
      rectAt(at, u, v, 2.79, 2.58, h + 2.633, white, 59)
      for (let s of [-1, 1]) {
        for (let k = 0; k < 9; k++)box(...at(u, v + s * 1.388, h + .48 + k * .204), 2.66, .136, .032, '#414c4e', 0, a)
      }
    }
    levelBase = null
  }
}
landscapedTerraces()



function cycleShelter(x, z, angle, n = 6, covered = true) {
  const f = geoFrame(x, z, angle), w = n * .64 + .6, y = groundY(x, z), at = (u, v, h) => f(u, v, y + h)
  chunk(x, z)
  rectAt(f, 0, 0, w + .56, 2.74, y + .044, '#afaa9e', 5)
  if (covered) {
    for (let end of [-1, 1]) {
      let X = end * (w / 2 - .21)
      tube(at(X, -.86, 0), at(X, -.86, 2.44), .06, '#696d72', 8, 6)
      tube(at(X, -.86, 1.82), at(X, .71, 2.75), .05, '#696d72', 8, 6)
    }
    for (let i = 0; i < 9; i++) {
      let k = t => [t * .34 - 1.55, 2.375 + .51 * S(.42 + t * .26)]
      let [v, h] = k(i), [q, b] = k(i + 1)
      quad(at(-w / 2, v, h), at(w / 2, v, h), at(w / 2, q, b), at(-w / 2, q, b), '#789296', 5, w / 3, 1, upVec)
      tube(at(-w / 2, v, h), at(w / 2, v, h), .022, chrome, 8, 4)
    }
  }
  if(covered)for(const k of [-1,1])barrier(flat(f,k*w/2,-.05),flat(f,k*w/2,.05),2.4,'Stand post',.096)
  floorArea([x, z], w * .66, .46)
  for (let i = 0; i < n; i++) {
    if (rnd() < .19) continue
    let u = (i + .5 - n * .5) * .64, shade = choose(['#376278', '#1d272f', '#32333a', '#a73322', '#2e5247', '#e0b338']), a = rnd() * .29 - .1
    planned271.push(['cycle',...flat(f,u,0),angle-a])
  }
}
{
  const prev = seed, T = geoFrame(...h9Centre, hostelAngle)
  cycleShelter(...flat(T, 22.8, 13.4), hostelAngle, 8, false)
  cycleShelter(...flat(T, 37.5, 13.1), hostelAngle + .16, 7, false)
  seed = prev
}
for (let { o, w, d, host } of stands) {
  seed = ({ "1": 1437500407, "101": 1437500407, "102": 1437500407, "103": 1437500407, "106": 1437500407, "107": 3528194637, "108": 3528194637, "109": 3528194637, "111": 3528194637, "114": 279213533, "115": 279213533, "116": 279213533, "117": 279213533, "121": 279213533, "130": 3390600991, "131": 279213533, "139": 279213533, "150": 279213533, "151": 1774221288, "152": 2242861125, "153": 885056970, "154": 165648523, "155": 540574630 })[o.num] ?? seed
  if ([105, 114, 137, 139].includes(o.num)) continue
  const f = (u, v) => { let [x, y, z] = o.at(u, v, 0); return [x, z] }
  for (let s of [1, -1]) {
    let u = s * (w / 2 + 6.2), v = d + 1.4
    let corners = [-3.53, 0, 3.53].flatMap(k => [-1.6, 0, 1.6].map(t => f(u + k, v + t)))
    if (corners.every(p => spotOK(...p, 1.13))) {
      let p = f(u, v)
      if (host || o.num === 139 || o.num === 121 || o.num === 106 || o.num === 118 || o.num === 111) cycleShelter(...p, o.orient, host ? 9 : 6, !!host || o.num === 111)
      else bench(...p, o.orient + PI, true)
      break
    }
  }
}
const roadsideHedges = []
function furnish() {
  for (let [i, r] of roads.entries()) {
    seed = furnitureSeed[i] ?? seed
    let t = Math.atan2(r.dz, r.dx), v = r.w + r.edge, loc = (k, b) => [r.x + C(t) * k - S(t) * b, r.z + S(t) * k + C(t) * b]
    let [u, z] = inv(...loc(r.L / 2, 0)), avenue = r.name === 'Campus avenue', sports = avenue && u > 545 && u < 902
    let path = avenue || r.name === 'Staff Quarters Road' || r.name === 'Academic link' || r.name === 'Hostel loop' || r.name === 'Shopping Complex road'
    if (r.type || r.L < 4 || isLhcEntranceRoad(r)) continue
    if ((avenue || r.name === 'Academic link' || r.name === 'IISER Bhopal Road' || r.name === 'Staff Quarters Road') && r.L > 16) {
      for (let l = 9; l < r.L - 2; l += 31) {
        let side = avenue ? -1 : 1, b = loc(l, side * (v - .34))
        const ccdPlaza = coffeeFront.at(-23.55, 62.6, 0)
        if (spotOK(...b, .33) && clearFront(...b, .33) && hypot(b[0] - ccdPlaza[0], b[1] - ccdPlaza[2]) > 5.0) lamp(...b, t - side * PI / 2)
      }
    }
    for (let sign of [-1, 1]) {
      if (path && r.L > 8 && r.edge >= 1.4) {
        for (let i = 3; i < r.L - 4; i += 8.24) {
          let p = loc(i, sign * (v - .47)), b = loc(i + 4, sign * (v - .47))
          if (!spotOK(...p, .26) || !spotOK(...b, .26) || !clearFront(...p, .6)) continue
          if ((i === 3 && r.L > 21 && rnd() < .40) || rnd() < .062 || (sports && Math.abs(i - r.L * .34) < 4.12 && sign < 0)) {
            const ccdPlaza = coffeeFront.at(-23.55, 62.6, 0)
            if (hypot(p[0] - ccdPlaza[0], p[1] - ccdPlaza[2]) > 7.5) bench(...p, t + (sign === 1 ? PI : 0), avenue && r.L > 26)
          } else if (!sports && rnd() < .25) hedge(p, b, .66, .47, rnd() < .23)
        }
      }
      if ((sports || avenue && u < 1021 || r.name === 'Hostel loop' && u > 553 && u < 793 && z < 425 || r.name === 'Hillside Road' && z < 188) && r.L > 6) {
        let d = v + .95
        const cricket = loc(r.L * .5, d), ac = loc(r.L * .5, -d)
        let [a, b] = D(639, 321)
        let side = sports ? sign === 1 || u < 796 : avenue ? S(t) * sign < 0 || sign === -1 : r.name === 'Hillside Road' ? sign === 1 : hypot(cricket[0] - a, cricket[1] - b) < hypot(ac[0] - a, ac[1] - b) ? sign === 1 : sign === -1
        if (side && ![620, 621, 622, 633, 634, 640, 623, 624].includes(r.v)) {
          let length = r.L > 26 ? Math.floor(r.L / 41) : 1, step = r.L / length
          for (let j = 0; j < length; j++) {
            let p = loc(j * step + 1.4, sign * d), q = loc((j + 1) * step - 1.3, sign * d)
            masonry(p, q, avenue ? .86 : .78)
            // On Campus avenue (LHC to Hostel 7), trees live inside crisp square bushes ON the footpath via footpathTrees().
            if (!avenue) {
              for (let l = j * step + 4; l < (j + 1) * step - 1.7; l += 8 + rnd() * 5) {
                let b = loc(l, sign * (v + 2.34 + rnd() * .79))
                if (spotOK(...b, .75) && clearFront(...b, 1.3)) tree(...b, .81 + rnd() * .57, false, true)
              }
            }
          }
        }
      }
      let isMain = r.name === 'IISER Bhopal Road' || r.name === 'Flag circle' || r.name === 'Academic link'
      if ((isMain || avenue && u > 1020) && r.L > 7) {
        for (let k = 2.7; k < r.L - 3; k += 7.25) {
          let d = sign * (v + .36), p = loc(k, d), q = loc(Math.min(k + 5.7, r.L - 1.8), d)
          if (!spotOK(...p, .49) || !spotOK(...q, .49) || !clearFront(...p, .1)) continue
          roadsideHedges.push([p, q, .75, r.name === 'Flag circle' ? .49 : .73, i % 4 === 1])
        }
      }
      if (r.L > 22 && r.edge >= 1.55 && path && rnd() < .86) {
        let lo = loc(3, sign * (r.w + r.edge * .45)), hi = loc(r.L - 3, sign * (r.w + r.edge * .45))
        if (blocked(...lo, .54) || blocked(...hi, .54)) continue
        sidewalkers.push({ lo, hi, L: dist2(lo, hi), offset: rnd(), angle: t, f: rnd() })
      }
    }
    if (avenue && r.L > 42 && i % 2 === 1 || [387, 510, 541, 547, 560, 419, 407, 253].includes(i)) {
      chunk(r.x, r.z)
      let offset = avenue ? 6.4 : i === 419 ? r.L * .51 : r.L * .61, lanes = r.w < 3 ? 2 : 3, d = (r.w - .74) / lanes
      for (let j = -lanes; j <= lanes; j++)linePath(loc(offset, j * d), loc(offset + 2.58, j * d), .455, 0, '#e3decc', .081)
      for (let j of [-1, 1]) {
        let k = offset + 1.29 + j * 2.94
        linePath(loc(k, .18 * j), loc(k, (r.w - .48) * j), .138, 0, '#d8d3c2', .082)
      }
    }
  }
  // encloseCourt owns the sports fences and their matching barriers.
}
furnish()

seed = 948965277


// Small roadside sets in open spaces. Never reduce lane or sidewalk clearance.
const parkingPads = [], waitingBays = []
function compactCar(f, a, col) {
  planned271.push(['car',...flat(f,0,0),a])
  for (let d of [-1.13,0,1.13])floorArea(flat(f,0,d),1.32,.64)
}
function shell271(f,a,col){
  let mint = '#d7dedb', black = '#27292b', tyre = '#262425', win = '#405461', steel = '#c3c6c7'
  const b = (x, z, y, w, d, h, c, m = 0) => box(...f(x, z, y), w, h, d, c, m, a)
  // Rounded, tapered bonnet, roof pillars and windows.
  const rings = [
    [-1.92, .69, .305, .57], [-1.81, .819, .21, .765], [-1.34, .856, .21, .856], [-.99, .86, .204, .924],
    [.71, .86, .204, .936], [1.52, .844, .21, .939], [1.81, .755, .31, .823]]
  function shell(rings, c, top = c, m = 0) {
    let prev = null
    for (let i = 0; i < rings.length; i++) {
      let [z, w, y, topY] = rings[i], ds = (topY - y) * .155
      let pts = [[-w * .886, y], [-w, y + ds], [-w, topY - ds], [-w * .915, topY], [0, topY + .012], [w * .915, topY], [w, topY - ds], [w, y + ds], [w * .886, y]].map(([u, h]) => f(u, z, h))
      if (prev) for (let k = 0; k < 9; k++) { let j = (k + 1) % 9; quad(prev[k], pts[k], pts[j], prev[j], k === 3 || k === 4 ? top : c, m) }
      if (!i || i === rings.length - 1) for (let k = 0; k < 9; k++) {
        let j = (k + 1) % 9; tri(pts[k], pts[j], f(0, z, (y + topY) * .5), c, m, i ? [-S(a), 0, C(a)] : [S(a), 0, -C(a)])
      }
      prev = pts
    }
  }
  shell(rings, col, col, 8)
  shell([[-1.084, .77, .869, .93], [-.246, .661, .889, 1.498], [1.052, .679, .883, 1.515], [1.56, .786, .868, .962]], win, win, 9)
  shell([[-.307, .648, 1.486, 1.505], [.05, .652, 1.488, 1.548], [1.09, .66, 1.49, 1.552], [1.132, .64, 1.483, 1.518]], col, col, 8)
  for (let s of [-1, 1]) {
    for (let [x, z, r, cc] of [[-1.046, -.224, .046, col], [1.526, 1.018, .094, col], [.36, .36, .054, black]]) tube(f(s * .778, x, .91), f(s * .653, z, 1.49), r, cc, 0, 6)
    b(s * .861, -.86, .961, .214, .183, .125, col, 8); b(s * .895, -.771, .957, .133, .02, .079, win, 9)
    b(s * .855, .074, .412, .031, 1.475, .091, black)
    for (let k of [.19, 1.036]) b(s * .857, k, .824, .042, .18, .041, steel, 8)
    b(s * .541, -1.88, .659, .361, .114, .158, mint, 8)
    b(s * .634, 1.767, .772, .248, .163, .239, '#a1211e')
    b(s * .614, 1.856, .741, .132, .029, .053, '#ffc24a')
    b(s * .45, 1.81, .435, .157, .064, .048, '#bc2c20')
  }
  b(0, -1.925, .46, .86, .055, .24, black)
  for (let y of [.407, .504, .618]) b(0, -1.958, y, .897, .021, .033, steel, 8)
  b(0, 1.823, .371, 1.23, .039, .056, black); b(0, 1.129, 1.532, 1.39, .204, .036, col)
  for (let k of [-1.981, 1.819]) {
    b(0, k, .487, .433, .02, .102, '#efede6')
    for (let j = 0; j < 9; j++)b(j * .037 - .145, k * 1.0075, .493, .019, .014, .05, black)
  }
}
function roadsidePlot(u, v, side, w, d, run) {
  let pref = D(u, v)
  let candidates = []
  for (let t of roads) {
    if (t.type || t.w < 2.17 || t.L < w + 4.6 || roadDist(...pref, t) > 40) continue
    let a = Math.atan2(t.dz, t.dx), f = geoFrame(t.x, t.z, a)
    for (let q = 3 + w / 2; q < t.L - w / 2 - 2; q += 2)for (let s of [side, -side]) {
      let p = flat(f, q, s * (t.w + t.edge + d * .5 + .23)), score = dist2(p, pref) + (s === side ? 0 : 5)
      if (score < 44) candidates.push({ p, score, t, angle: a + (s === 1 ? PI : 0) })
    }
  }
  candidates.sort((a, b) => a.score - b.score)
  for (let { p, angle: a, t } of candidates) {
    let f = geoFrame(...p, a), ok = true, centre = terrainAt(...p)
    for (let x = -w / 2 + .4; ok && x < w / 2 + .4; x += 1.21)for (let z = -d / 2 + .25; z < d / 2; z += .85) {
      let b = flat(f, x, z)
      if (!freePlot(...b, .91) || Math.abs(terrainAt(...b) - centre) > .19) { ok = false; break }
    }
    if (!ok) continue
    if ([-w * .43, 0, w * .43].some(x => blocked(...flat(f, x, d / 2 + .28), .3))) continue
    reserve(...p, hypot(w, d) * .53); chunk(...p); run(f, a, t, p)
    return true
  }
  return false
}
function carPark(u, v, s, k) {
  const n = 3, w = n * 2.75 + .42, d = 5.34
  roadsidePlot(u, v, s, w, d, (f, a, r, p) => {
    parkingPads.push(p)
    // Cross the sidewalk with a continuous brick apron and a short sloped curb cut.
    for (let j = -1; j <= 1; j++) {
      let q = d / 2 + .23 + r.edge
      rectAt(f, j * w / 3, (q + d / 2) * .5, w / 3, q - d / 2, .071, '#d7c3ab', 3)
      const seg = (p, v, y, z) => quad(f(j * w / 3 - w / 6, p, y), f(j * w / 3 + w / 6, p, y), f(j * w / 3 + w / 6, v, z), f(j * w / 3 - w / 6, v, z), '#bcb5a8', 5, 1, 1, upVec)
      seg(q - .99, q - .15, .074, .184); seg(q - .15, q + .082, .184, .184); seg(q + .082, q + .625, .184, .069)
    }
    for (let j = 0; j < 3; j++)for (let i = 0; i < 2; i++)rectAt(f, (j - 1) * w / 3, (i - .5) * d / 2, w / 3, d / 2, .053, '#c4beb1', 54)
    for (let j = 0; j <= n; j++)rectAt(f, (j - 1.5) * 2.75, 0, .073, 4.96, .064, '#ece3d1')
    for (let j = 0; j < n; j++) {
      let x = (j - 1) * 2.75
      box(...f(x, -2.31, .112), 1.47, .126, .21, '#79746a', 5, a)
      if (j === k % 3) continue
      let col = ['#fdf9ef', '#70818e', '#b5babc', '#773534', '#d6d7d2', '#324357', '#d6d4c5'][(j + k) % 7]
      let h = geoFrame(...flat(f, x, -.077), a + ((j + k) % 4 === 0 ? 0 : PI) + .014 * (j - 1))
      compactCar(h, a + ((j + k) % 4 === 0 ? 0 : PI) + .014 * (j - 1), col)
    }
  })
}
function waitingBay(u, v, side, title) {
  roadsidePlot(u, v, side, 5.54, 2.54, (f, a, r, p) => {
    waitingBays.push(p)
    rectAt(f, 0, .17, 5.57, 3.1, .058, '#e3cbb1', 3)
    let steel = '#47535b', cream = '#f1e8d6'
    for (let j of [-1, 1]) {
      let b = 2.34 * j
      tube(f(b, -.79, .01), f(b, -.79, 2.71), .084, steel, 8)
      tube(f(b, -.78, 1.95), f(b, 1.1, 2.72), .048, steel, 8, 5)
      tube(f(b, -1.08, 2.55), f(b, 1.17, 2.64), .059, steel, 8, 6)
      pinObject(flat(f, b, -.79), .14, 2.76, 'Canopy post')
      for (let k of [-.8, .8]) box(...f(b * .56 + k * .58, -.31, .281), .115, .484, .458, steel, 8, a)
    }
    for (let i = 0; i < 12; i++) {
      let p = (v, z) => f(v, z * .217 - 1.19, 2.54 + .414 * S(.24 * z + .11))
      quad(p(-2.77, i + 1), p(2.77, i + 1), p(2.77, i), p(-2.77, i), cream, 5, 1, 1, upVec)
      for (let k of [-1, 1]) tube(p(k * 2.77, i), p(k * 2.77, i + 1), .06, steel, 8, 4)
    }
    for (let j = 0; j < 5; j++) {
      box(...f(0, -.603 + j * .134, .551), 4.02, .068, .121, '#895432', 0, a)
      box(...f(0, -.74 - j * .022, .736 + j * .103), 4.04, .088, .047, '#976641', 0, a)
    }
    barrier(flat(f, -2, -.49), flat(f, 2, -.49), 1.29, 'Shelter bench', .458)
    floorArea(p, 2.68, .56)
    box(...f(0, 1.358, 2.43), 5.574, .534, .16, '#143949', 0, a)
    signPanel(f(0, 1.451, 2.43), 5.43, .482, a, tileText(title, '#153d4b', '#fff7db', '', 10.43))
    box(...f(0, 1.451, 2.111), 5.55, .062, .116, '#e7ad32', 0, a)
  })
}
function streetSets() {
  for (let [u, v, s, title] of [[1585, 488, 1, 'AUDITORIUM'], [1252, 255, 1, 'ACADEMIC BLOCKS'], [1059, 381, -1, 'LECTURE HALL COMPLEX'], [890, 326, -1, 'HAWK HOSTEL'], [1519, 536, 1, 'STAFF QUARTERS'], [683, 390, -1, 'SPORTS COMPLEX']]) waitingBay(u, v, s, title)
  for (let [k, [u, v, s]] of [[1195, 263, -1], [1122, 190, 1], [1360, 309, -1], [1252, 417, -1], [1128, 396, -1], [898, 335, 1], [1526, 535, 1], [1556, 565, 1], [1406, 394, 1], [1042, 344, 1], [870, 199, -1], [553, 375, 1]].entries()) carPark(u, v, s, k)
}
streetSets()

function nearAcademicDoors(q) {
  const o = viewsAt.get(114)
  return hypot(q[0] - o.cx, q[1] - o.cz) < 51
}
for (let [a, b, w, h, col] of roadsideHedges) {
  const L = dist2(a, b), N = Math.ceil(L / .35)
  const v = k => [mix(a[0], b[0], k / N), mix(a[1], b[1], k / N)]
  let start = -1
  for (let k = 0; k <= N; k++) {
    let q = v(k), open = k < N && !parkingPads.some(p => dist2(p, q) < 5.83) && !waitingBays.some(p => dist2(p, q) < 3.64) && (!nearAcademicDoors(q) || clearFront(...q, .34))
    if (open && start < 0) start = k
    if (!open && start >= 0) { hedge(v(start), v(k), w, h, col); start = -1 }
  }
}

// IISERB footpath avenue trees planted inside neatly trimmed square box hedges on the red brick footpath.
function footpathTrees() {
  const prior = seed; seed = 41928371
  const eligible = new Set(['Campus avenue', 'IISER Bhopal Road', 'Academic link', 'Hostel loop', 'Shopping Complex road', 'Library drive', 'Staff Quarters Road', 'CCD access road'])
  const placed = []
  const nearHedge = p => roadsideHedges.some(([a, b]) => {
    const vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz
    const k = l2 > 1e-5 ? clamp(((p[0] - a[0]) * vx + (p[1] - a[1]) * vz) / l2, 0, 1) : 0
    return hypot(p[0] - (a[0] + vx * k), p[1] - (a[1] + vz * k)) < 1.9
  })
  for (let r of roads) {
    if (r.type || !eligible.has(r.name) || r.edge < 1.65 || r.L < 11 || isLhcEntranceRoad(r)) continue
    const isAve = r.name === 'Campus avenue' || r.name === 'IISER Bhopal Road'
    const t = Math.atan2(r.dz, r.dx), loc = (k, b) => [r.x + C(t) * k - S(t) * b, r.z + S(t) * k + C(t) * b]
    const step = isAve ? 13.5 : 16.0
    const boxW = r.edge >= 2.6 ? 1.56 : 1.34
    const boxD = r.edge >= 2.6 ? 1.38 : r.edge >= 2.2 ? 1.16 : .94
    const boxH = r.edge >= 2.6 ? .74 : .66
    const lateral = r.w + r.edge - boxD * .5 - .10
    for (let sign of [-1, 1]) {
      for (let l = 6.2; l < r.L - 5.2; l += step) {
        const p = loc(l, sign * lateral)
        if (!spotOK(...p, .55) || !clearFront(...p, 1.15)) continue
        if (parkingPads.some(q => dist2(q, p) < 6.4) || waitingBays.some(q => dist2(q, p) < 4.5)) continue
        if (lamps.some(q => dist2([q.x, q.z], p) < 2.2)) continue
        if (placed.some(q => dist2(q, p) < 9.2)) continue
        if (!isAve && trees.some(q => dist2([q.x, q.z], p) < 6.2)) continue
        if (!isAve && nearHedge(p)) continue
        if (nearby(...p).some(o => o !== r && o.dx !== undefined && roadDist(...p, o) < o.w + (o.edge || .8) + .6)) continue
        // Keep CCD brick entrance & tent completely unobstructed
        const cdx = p[0] - coffeeFront.cx, cdz = p[1] - coffeeFront.cz
        const cu = -coffeeFront.nz * cdx + coffeeFront.nx * cdz, cv = coffeeFront.nx * cdx + coffeeFront.nz * cdz
        if (cu > -34 && cu < -13 && cv > 6 && cv < 33) continue
        // Yellow tactile patch neatly aligned on the curb side beside the tree box
        const tac = loc(l - boxW * .5 - .42, sign * (r.w + .62))
        if (!nearby(...tac).some(o => o !== r && o.dx !== undefined && roadDist(...tac, o) < o.w + .2)) {
          const yT = groundY(...tac) + .056
          chunk(...tac)
          quad(
            [loc(l - boxW * .5 - .82, sign * (r.w + .19))[0], yT, loc(l - boxW * .5 - .82, sign * (r.w + .19))[1]],
            [loc(l - boxW * .5 - .02, sign * (r.w + .19))[0], yT, loc(l - boxW * .5 - .02, sign * (r.w + .19))[1]],
            [loc(l - boxW * .5 - .02, sign * (r.w + 1.02))[0], yT, loc(l - boxW * .5 - .02, sign * (r.w + 1.02))[1]],
            [loc(l - boxW * .5 - .82, sign * (r.w + 1.02))[0], yT, loc(l - boxW * .5 - .82, sign * (r.w + 1.02))[1]],
            '#e0c678', 40, .8, .8, upVec
          )
        }
        // EVERY square bush always encloses a real tree trunk rising straight from its center!
        squareTreeBush(p[0], p[1], boxW, boxD, boxH, t)
        tree(p[0], p[1], isAve ? (.86 + rnd() * .24) : (.78 + rnd() * .28), false, true)
        placed.push(p)
      }
    }
  }
  seed = prior
}
footpathTrees()

decorate()

// ==================== BHOURI 2.0: COMPLETE STREET LIGHT NETWORK ====================
function lampFree(x, z, minLampDist = 11.0, minRoadClear = 0.45) {
  if (nearCorridor([x, z], .32) || junctionClearance(x, z)) return false
  if (!insidePoly(x, z, geo.border)) return false
  if (blocked(x, z, 0.42)) return false
  if (fields.some(f => insidePoly(x, z, f.poly))) return false
  if (nearby(x, z).some(o => o.dx !== undefined && roadDist(x, z, o) < o.w + minRoadClear)) return false
  if (lamps.some(l => hypot(l.x - x, l.z - z) < minLampDist)) return false
  return true
}

function buildContinuousChains(filterFn) {
  const used = new Set(), chains = []
  const adj = new Map()
  for (let i = 0; i < roads.length; i++) {
    const r = roads[i]
    if (!filterFn(r)) continue
    if (!adj.has(r.u)) adj.set(r.u, [])
    if (!adj.has(r.v)) adj.set(r.v, [])
    adj.get(r.u).push(i); adj.get(r.v).push(i)
  }
  const keyOf = r => r.name + '|' + r.type
  for (let i = 0; i < roads.length; i++) {
    if (used.has(i) || !filterFn(roads[i])) continue
    const r0 = roads[i], k = keyOf(r0)
    // Walk backwards to start if possible, then forward
    const chain = [i]; used.add(i)
    function extend(atEnd) {
      while (true) {
        const cur = roads[atEnd ? chain[chain.length - 1] : chain[0]]
        const node = atEnd ? (chain.length === 1 ? cur.v : (cur._end ?? cur.v)) : (chain.length === 1 ? cur.u : (cur._start ?? cur.u))
        const prevNode = atEnd ? (chain.length === 1 ? cur.u : cur._start) : (chain.length === 1 ? cur.v : cur._end)
        const curDirX = (routeNodes[node].x - routeNodes[prevNode].x) / Math.max(.01, cur.L)
        const curDirZ = (routeNodes[node].z - routeNodes[prevNode].z) / Math.max(.01, cur.L)
        let bestIdx = -1, bestDot = 0.25
        for (const ni of (adj.get(node) || [])) {
          if (used.has(ni)) continue
          const nr = roads[ni]
          if (keyOf(nr) !== k) continue
          const other = nr.u === node ? nr.v : nr.u
          const d = ((routeNodes[other].x - routeNodes[node].x) * curDirX + (routeNodes[other].z - routeNodes[node].z) * curDirZ) / Math.max(.01, nr.L)
          if (d > bestDot) { bestDot = d; bestIdx = ni }
        }
        if (bestIdx < 0) break
        const nr = roads[bestIdx]
        const other = nr.u === node ? nr.v : nr.u
        if (atEnd) { nr._start = node; nr._end = other; chain.push(bestIdx) }
        else { nr._end = node; nr._start = other; chain.unshift(bestIdx) }
        used.add(bestIdx)
      }
    }
    r0._start = r0.u; r0._end = r0.v
    extend(true); extend(false)
    chains.push(chain)
  }
  return chains
}

function walkChain(chain, spacing, fn) {
  let acc = spacing * 0.35
  for (const idx of chain) {
    const r = roads[idx]
    const n0 = routeNodes[r._start], n1 = routeNodes[r._end]
    const dx = n1.x - n0.x, dz = n1.z - n0.z, L = hypot(dx, dz)
    if (L < 0.2) continue
    const tx = dx / L, tz = dz / L, nx = -tz, nz = tx
    let s = acc
    while (s <= L) {
      fn(n0.x + tx * s, n0.z + tz * s, tx, tz, nx, nz, r)
      s += spacing
    }
    acc = s - L
  }
}

function floodlightMast(x, z, aimX, aimZ, h = 15.5) {
  if (blocked(x, z, 0.55) || nearby(x, z).some(o => o.dx !== undefined && roadDist(x, z, o) < o.w + 0.5)) return
  const dir = Math.atan2(aimZ - z, aimX - x)
  chunk(x, z)
  tube([x, -.1, z], [x, h, z], .26, '#cfd4d6', 8, 8, .125)
  box(x, h + .32, z, .42, .85, 2.35, '#3b4449', 8, dir)
  for (let k of [-.78, 0, .78]) {
    for (let row of [0, .58]) {
      const lx = x - S(dir) * k + C(dir) * .22
      const lz = z + C(dir) * k + S(dir) * .22
      box(lx, h + row, lz, .14, .44, .56, '#eaf4ff', 13, dir)
    }
  }
  addLightHead(x + C(dir) * 2.5, h, z + S(dir) * 2.5, .86, .94, 1.0, 74, 1.45, 1, 4.6)
  obstacle(x, z, .52, .52, h, 'Floodlight mast', .28)
  lamps.push({ x, z, flood: true })
}

function buildStreetLights() {
  const priorLevel = levelBase; levelBase = null
  const primary = new Set(['IISER Bhopal Road', 'Campus avenue', 'Flag circle', 'Academic link', 'Library drive', 'Shopping Complex road', 'CCD access road', 'Arrival court'])
  const secondary = new Set(['Hostel loop', 'Staff Quarters Road', 'Professor Colony', 'West pond road', 'Hillside Road', 'South road', 'South road link', 'Service road', 'Solar park'])

  // 1) Primary avenues: dense, crisp LED street lamps (staggered on both sides for wide roads!)
  let pFlip = 0
  for (const ch of buildContinuousChains(r => !r.type && primary.has(r.name))) {
    walkChain(ch, 19.5, (px, pz, tx, tz, nx, nz, r) => {
      const wide = r.w >= 3.0 || r.name === 'IISER Bhopal Road' || r.name === 'Campus avenue'
      const sides = wide ? [pFlip % 2 ? 1 : -1, pFlip % 2 ? -1 : 1] : [pFlip % 2 ? 1 : -1]
      pFlip++
      const off = r.w + Math.max(r.edge * 0.55, 1.15)
      for (const s of sides) {
        const lx = px + nx * s * off, lz = pz + nz * s * off
        if (lampFree(lx, lz, wide ? 11.5 : 13.5, 0.55)) {
          const aimDir = Math.atan2(-nz * s, -nx * s)
          lamp(lx, lz, aimDir)
        }
        if (!wide) break
      }
    })
  }

  // 2) Secondary roads (Hostel loop, Hillside Road, Professor Colony, South road, West pond, Service roads):
  //    fills EVERY missing curve & short segment!
  let sFlip = 0
  for (const ch of buildContinuousChains(r => !r.type && secondary.has(r.name))) {
    walkChain(ch, 21.5, (px, pz, tx, tz, nx, nz, r) => {
      const side = (sFlip++ % 2) ? 1 : -1
      const off = r.w + Math.max(r.edge * 0.52, 0.98)
      for (const s of [side, -side]) {
        const lx = px + nx * s * off, lz = pz + nz * s * off
        if (lampFree(lx, lz, 13.0, 0.45)) {
          lamp(lx, lz, Math.atan2(-nz * s, -nx * s))
          break
        }
      }
    })
  }

  // 3) Major junctions: ensure no dark intersection anywhere
  const deg = new Int32Array(routeNodes.length)
  for (const r of roads) if (!r.type) { deg[r.u]++; deg[r.v]++ }
  for (let i = 0; i < routeNodes.length; i++) {
    if (deg[i] < 3) continue
    const n = routeNodes[i]
    if (lamps.some(l => hypot(l.x - n.x, l.z - n.z) < 12.5)) continue
    for (let k = 0; k < 8; k++) {
      const a = k * PI / 4
      const lx = n.x + C(a) * 6.4, lz = n.z + S(a) * 6.4
      if (lampFree(lx, lz, 11.0, 0.85)) { lamp(lx, lz, a + PI); break }
    }
  }

  // 4) Footpaths, Campus walks, Pond walk, Satyavatika, Hill trail: warm pedestrian globe lamps!
  let gFlip = 0
  for (const ch of buildContinuousChains(r => r.type > 0)) {
    walkChain(ch, 20.5, (px, pz, tx, tz, nx, nz, r) => {
      const s = (gFlip++ % 2) ? 1 : -1
      const off = r.w + 0.72
      const lx = px + nx * s * off, lz = pz + nz * s * off
      if (lampFree(lx, lz, 11.5, 0.35)) globe(lx, lz, 3.35)
    })
  }

  // 5) Flag Circle decorative uplight ring illuminating the 100-ft Tricolor!
  const [fx, fz] = flagCentre
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + PI / 8
    const lx = fx + C(a) * 14.3, lz = fz + S(a) * 14.3
    if (!lamps.some(l => hypot(l.x - lx, l.z - lz) < 4.5)) globe(lx, lz, 2.8)
  }
  addLightHead(fx, 4.2, fz, 1.0, .92, .74, 34, 1.25, 0, 2.4)
  addLightHead(fx + 2.5, 29.0, fz + .5, 1.0, .95, .86, 22, 0.9, 0, 1.8)

  // 6) Register existing Crescent floodlights into allLights
  const cr = viewsAt.get(132)
  if (cr) {
    const crBase = terrainAt(bldgById.get(132).x, bldgById.get(132).z)
    for (const s of [-1, 1]) {
      const p = localFace(cr).point(38.68 * s, -6)
      allLights.push({ x: p[0], y: crBase + 16.2, z: p[1], r: .88, g: .95, b: 1.0, range: 76, intensity: 1.5, kind: 1, glowSize: 4.5 })
    }
  }

  // 7) Sports Stadium Floodlight Masts (Cricket Ground, Athletic Ground, Football Ground, Courts, South Ground)
  const sportsSites = [
    [639, 321, 66, 86, 18.6, 4],     // Cricket Ground (C-05)
    [691.2, 198, 90, 52, 19, 4],     // Athletic Ground (C-06)
    [952, 285, 52, 47, 19, 4],       // Football Ground
    [1120, 569, 68, 43, 3.4, 4],     // South Ground
  ]
  for (const [u, v, rx, rz, ang, cnt] of sportsSites) {
    const [cx, cz] = D(u, v)
    const loc = localRect(u, v, 0, 0, ang)
    for (let i = 0; i < cnt; i++) {
      const a = (i + 0.5) * TAU / cnt
      const [mx, mz] = loc(rx * C(a), rz * S(a))
      floodlightMast(mx, mz, cx, cz, 16.0)
    }
  }
  // Courts (Tennis / Volleyball / Basketball / Kho-Kho)
  for (const [u, v, dx, dz] of [[743, 307, -13, 0], [771, 310, 14, 0], [731, 340, -13, 0], [763, 336, 14, 0]]) {
    const [cx, cz] = D(u, v), [mx, mz] = D(u + dx, v + dz)
    floodlightMast(mx, mz, cx, cz, 10.5)
  }

  // 8) Main Gate Lodge Twin Highway Lamps & warm arch wash
  {
    const [gx, gz] = gate, ga = -.247, gf = geoFrame(gx, gz, ga)
    for (const s of [-1, 1]) {
      const p = flat(gf, 6.2, s * 10.8)
      lamp(p[0], p[1], ga - s * PI / 2)
    }
    addLightHead(gx, 7.6, gz, 1.0, .86, .55, 34, 1.25, 0, 2.8)
  }
  levelBase = priorLevel
}

// ==================== REAL BHOPAL BYPASS HIGHWAY (NH-46) OUTSIDE MAIN GATE ====================
// Join the visual bypass at the actual intersections of the gate approach.
// Added after furnishing because these lanes already have custom meshes.
function connectOutsideRoads() {
  const node = (u, v) => {
    let [x, z] = outside(u, v), i = routeNodes.length
    routeNodes.push({ x, z, i, edges: [] }); return i
  }
  function link(u, v, width, name) {
    const A = routeNodes[u], B = routeNodes[v], dx = B.x - A.x, dz = B.z - A.z, L = hypot(dx, dz)
    const r = { x: A.x, z: A.z, dx, dz, L, l2: L * L, u, v, w: width / 2, edge: 0, type: 0, name, src: 900 }
    roads.push(r); A.edges.push([B, L, r]); B.edges.push([A, L, r])
    reg(r, A.x + dx / 2, A.z + dz / 2, Math.abs(dx) / 2 + r.w + 2, Math.abs(dz) / 2 + r.w + 2)
  }
  for (const [a, b, u] of [[119, 118, 47.8], [118, 117, 60.2]]) {
    const A = routeNodes[a], B = routeNodes[b]
    const from = gateUV(A.x, A.z), to = gateUV(B.x, B.z)
    const c = node(u, mix(from[1], to[1], (u - from[0]) / (to[0] - from[0])))
    const old = roads.find(r => r.u === b && r.v === a)
    roads.splice(roads.indexOf(old), 1)
    A.edges = A.edges.filter(t => t[0] !== B); B.edges = B.edges.filter(t => t[0] !== A)
    for (const list of buckets.values()) { const idx = list.indexOf(old); if (idx >= 0) list.splice(idx, 1) }
    link(a, c, old.w * 2, old.name); link(c, b, old.w * 2, old.name)
    for (let sign of [-1, 1]) link(c, node(u, sign * 191.5), 8.8, 'NH-46 Bhopal Bypass')
  }
  for (let sign of [-1, 1]) link(117, node(66.95, sign * 78), 4.18, 'Bhouri market lane')
  Object.assign(targets[0], snapRoad({ x: outside(24, 0)[0], z: outside(24, 0)[1] }, true, 1.68))
  targets[0].yaw = -.247 - PI / 2
  for (let i of [54, 63]) {
    let q = targets[i], pr = snapRoad(q, true, 1.25)
    q.a = pr.a; q.u = pr.u
  }
}
function gateUV(x, z) {
  const dx = x - gate[0], dz = z - gate[1]
  return [dx * C(-.247) + dz * S(-.247), dz * C(-.247) - dx * S(-.247)]
}
function junctionClearance(x, z) {
  if (x < 1028 || x > 1090) return false
  const [u, v] = gateUV(x, z)
  return u > 40.35 && u < 69.4 && Math.abs(v) < 16
}
function marketFrontage() {
  // The shop row, parking strip, road paint and driveable surface use one frame.
  const prior = levelBase; levelBase = null
  for (let sign of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const v = j * 10 * sign, w = v + 10 * sign
      chunk(...outside(66.95, v))
      strip(outside(66.95, v), outside(66.95, w), 4.24, .135, '#ede5d5', 1, 5.1)
      if (j > 0) {
        for (let u of [64.94, 68.96]) strip(outside(u, v), outside(u, w), .12, .148, '#f3deb0', 0, 1)
        for (let k = 0; k < 2; k++) {
          const off = v + sign * k * 5
          strip(outside(69.23, off), outside(72.09, off + sign * .56), .098, .123, '#f2ebd3', 0, 1)
        }
      }
    }
    const m = outside(54, sign * 8.5), n = outside(54, sign * 195.9)
    barrier(m, n, .32, 'Bypass divider', 1.72)
    for (let k = 0; k < 13; k++) {
      const v = sign * (10 + k * 14.4), p = outside(54, v)
      chunk(...p)
      for (let side of [-1, 1]) {
        const z = outside(54 + side * 1.48, v)
        box(z[0], .405, z[1], .13, .48, .12, '#343634', 8, -.247)
        box(z[0], .56, z[1], .153, .128, .131, '#ffbf5a', 13, -.247)
      }
    }
    for (let u of [47.8, 60.2]) {
      for (let v of [36, 102, 165]) {
        // Left-hand traffic on the two carriageways.
        const dir = u < 54 ? -1 : 1, position = sign * v
        for (let lane of [-2.12, 2.12]) {
          const x = u + lane
          chunk(...outside(x, position))
          strip(outside(x, position - dir * 1.7), outside(x, position + dir * 1.5), .16, .168, '#e3dfcb', 0, 1)
          for (let side of [-1, 1]) strip(outside(x, position + dir * 1.57), outside(x + side * .66, position + dir * .39), .195, .168, '#e3dfcb', 0, 1)
        }
      }
    }
  }
  trace(cornersAt(outside, 66.95, 0, 4.2, 160), '#d6cfbb', 0, '#fff2db')
  for (let i of [-1, 1]) trace([outside(54, 8.6 * i), outside(54, 195.8 * i)], '#718453', 3.4, '#7a994f')
  levelBase = prior
}
function buildBhopalBypass() {
  const priorLevel = levelBase; levelBase = null
  const [gx, gz] = gate, ga = -.247, gf = geoFrame(gx, gz, ga)
  const halfSpan = 196, roadCenterU = 54
  // Dual 2-lane highway with central grass median running north-south outside the Main Gate!
  for (let z = -halfSpan; z < halfSpan; z += 16) {
    const p0 = flat(gf, roadCenterU, z), p1 = flat(gf, roadCenterU, Math.min(z + 16, halfSpan))
    chunk(...p0)
    const baseY = 0.105
    // Westbound & eastbound carriageways (each 9m wide, median 3m wide)
    for (const laneU of [roadCenterU - 6.2, roadCenterU + 6.2]) {
      const a = flat(gf, laneU, z), b = flat(gf, laneU, Math.min(z + 16, halfSpan))
      strip(a, b, 8.8, baseY, '#fdfcf8', 1, 5.2)

    }
    // Dashed lane lines on both sides
    if (Math.abs(z + 6) > 10 && z + 10 < halfSpan) {
      for (const du of [-6.2, 6.2]) {
        const a = flat(gf, roadCenterU + du, z + 2), b = flat(gf, roadCenterU + du, z + 10)
        strip(a, b, 0.18, baseY + 0.038, '#fff7dc', 0, 1)
      }
    }
    // Shoulder edge lines
    if (Math.abs(z + 8) > 14) for (const du of [-10.3, -2.0, 2.0, 10.3]) {
      strip(flat(gf, roadCenterU + du, z), flat(gf, roadCenterU + du, Math.min(z + 16, halfSpan)), 0.16, baseY + 0.034, '#e5dec6', 0, 1)
    }
    // The two directions share one opening directly across from the security gate.
    for (let dir of [-1, 1]) for (let j = 0; j < 8; j++) {
      const t = z + 2 * j
      if (Math.abs(t + 1) < 9 || t >= halfSpan) continue
      const u = 54 + dir * 1.65
      if (dir === 1) strip(outside(54, t), outside(54, t + 2), 3.06, .18, '#84914a', 2, 3)
      strip(outside(u, t), outside(u, t + 2), .31, .22, j % 2 ? '#dedbcf' : '#1e2627', 0, 2)
    }
    // Twin-arm NH-46 Highway Mast Street Lights every 32m along the median!
    if (Math.floor((z + halfSpan) / 16) % 2 === 0 && Math.abs(z + 8) > 12 && z + 8 < halfSpan) {
      const [mx, mz] = flat(gf, roadCenterU, z + 8)
      const my = 0; obstacle(mx, mz, .32, .32, 9.4, "Bypass lamp", .162)
      tube([mx, my, mz], [mx, my + 9.2, mz], .14, '#c8cfd2', 8, 7, .075)
      for (const s of [-1, 1]) {
        tube([mx, my + 8.6, mz], [mx + C(ga) * s * 2.4, my + 9.2, mz + S(ga) * s * 2.4], .05, '#c8cfd2', 8, 5)
        box(mx + C(ga) * s * 2.55, my + 9.18, mz + S(ga) * s * 2.55, .8, .12, .32, '#484e52', 8, ga)
        box(mx + C(ga) * s * 2.55, my + 9.11, mz + S(ga) * s * 2.55, .68, .05, .28, '#fff5cc', 13, ga)
        addLightHead(mx + C(ga) * s * 2.55, 9.05, mz + S(ga) * s * 2.55, 1.0, .85, .52, 34, 1.15, 1, 2.5)
      }
      lamps.push({ x: mx, z: mz, highway: true })
    }
  }
  // Connecting apron from Main Gate outer plaza to Bhopal Bypass
  for (let u = 26; u < roadCenterU - 10; u += 6) {
    const a = flat(gf, u, 0), b = flat(gf, u + 6, 0)
    chunk(...a)
    strip(a, b, 15.0, 0.116, '#ede8de', 1, 5.2)
  }
  // Iconic Green Highway Overhead Sign Gantry facing IISER Bhopal Gate exit
  {
    const gx0 = roadCenterU - 12.6, gp = flat(gf, gx0, 0), gy = 0
    chunk(...gp)
    for (const s of [-1, 1]) {
      const p = flat(gf, gx0, s * 10.5)
      obstacle(...p, .46, .46, 7.6, "Overhead sign", .24); tube([p[0], gy, p[1]], [p[0], gy + 7.6, p[1]], .22, '#bcc4c7', 8, 8)
    }
    box(...gf(gx0, 0, gy + 6.9), .28, 1.65, 18.8, '#0c5c3e', 0, ga)
    const tk = tileText('←  BHOPAL      •      NH-46      •      INDORE  →', '#0c5c3e', '#fffef4', 'BHOPAL BYPASS • IISER BHAURI JUNCTION', 10.2)
    signPanel(gf(gx0 - .18, 0, gy + 6.9), 18.2, 1.52, ga - PI / 2, tk)
    signPanel(gf(gx0 + .18, 0, gy + 6.9), 18.2, 1.52, ga + PI / 2, tk)
  }
  chunk(...outside(54, 0))
  onGround(cornersAt(outside, 54, 0, 21.31, 16.61), '#fffef9', 1, .165, true)
  for (let s of [-1, 1]) {
    for (let j = 0; j < 11; j++) {
      const u = 54 + s * 6.2 + (j - 5) * .725
      strip(outside(u, 13 * s - 1.5), outside(u, 13 * s + 1.5), .398, .172, '#efece3', 0, 1)
    }
    reg({ field: cornersAt(outside, 54 + s * 6.2, 0, 9.41, 387), courtDrive: true }, ...outside(54, 0), 62, 200)
  }
  onGround(cornersAt(outside, 71.97, 0, 14.82, 166), '#d1b899', 5, .081)
  trace(cornersAt(outside, 71.97, 0, 14.82, 166), '#b5a285')
  trace(cornersAt(outside, 54, 0, 22.6, 393), '#766f62')
  for (let i of [-1, 1]) trace(cornersAt(outside, 54 + 6.2 * i, 0, 8.8, 393), '#c2c3b9', 0, '#fffdf4')
  trace(cornersAt(outside, 54, 0, 22.2, 16.6), '#c2c3b9', 0, '#fffdf4')
  for (let j of [-1, 1]) {
    const p = outside(54, j * 10)
    chunk(...p)
    for (let k = 0; k < 6; k++)bush(...outside(54, j * (10 + k * 2.2)), .78, k % 2 === 0)
  }
  levelBase = priorLevel
}

// ==================== EXTRA IISER BHOPAL LANDMARKS & REALISM ====================
function buildCampusExtras() {
  const priorLevel = levelBase; levelBase = null

  // 1) Health Centre (D-04, id 138) fascia signage + red cross!
  const hc = bldgById.get(138)
  if (hc) {
    const face = facet(hc, 0), { signBoard, panel } = localFace(face), hy = terrainAt(hc.x, hc.z)
    chunk(hc.x, hc.z)
    levelBase = hy
    face.bandBox(0, .9, 3.85, 8.6, 1.12, 1.85, '#f9f8f4', 5)
    signBoard(0, 3.85, 1.86, 7.6, 1.0, '✚ HEALTH CENTRE • D-04', 'चिकित्सा केंद्र • 24×7 EMERGENCY', '#c42422', '#fffdf8')
    // Warm porch light at Health Centre
    const hcp = localFace(face).point(0, 2.2)
    addLightHead(hcp[0], 3.3, hcp[1], 1.0, .95, .86, 22, 1.0, 0, 1.8)
    levelBase = null
  }

  const sc = viewsAt.get(137)
  if (sc) { const [x, z] = localFace(sc).point(0, 3.8); addLightHead(x, 3.4, z, 1, .88, .62, 28, 1.15, 0, 2.2) }

  // 3) Niralaya / West Pond Promenade: wooden viewing deck lowered to sunken water + descending steps & lily pads!
  {
    const prevPondLevel = levelBase
    levelBase = 0
    const wx = -750.2, wz = -73, deckY = pondWaterY + .36
    const topX = -739.4, topY = Math.max(deckY + .6, terrainAt(topX, wz))
    chunk(wx, wz)
    const df = geoFrame(wx, wz, 0.08)
    // Timber viewing deck hovering neatly out over the lowered water surface on sturdy pilings
    for (let i = -3; i <= 3; i++) {
      box(...df(i * 1.05, 0, deckY + .08), .98, .14, 5.2, i % 2 ? '#8f6239' : '#7d5430', 12, 0.08)
    }
    // Timber support pilings anchored down into the sunken pond bed
    for (const pxOff of [-3.2, 0, 3.2]) {
      for (const pzOff of [-2.2, 2.2]) {
        const [sx, sz] = flat(df, pxOff, pzOff)
        tube([sx, pondBedY - .15, sz], [sx, deckY, sz], .14, '#4e3927', 12, 6)
      }
    }
    // Descending wide stone/timber steps linking Satyavatika garden edge (~4.80 m) cleanly down to the sunken deck
    const stepCount = 9, sx0 = -746.4, sx1 = topX
    for (let k = 0; k < stepCount; k++) {
      const t = (k + .5) / stepCount
      const stX = mix(sx0, sx1, t), stZ = wz + (stX - wx) * .06
      const stY = mix(deckY + .10, topY + .06, t)
      box(stX, stY - .18, stZ, (sx1 - sx0) / stepCount + .08, .38, 4.2, k % 2 ? '#986743' : '#a9744d', 12, 0.06)
    }
    // Top stone landing pad tying seamlessly to the garden walk
    box(topX + .85, topY - .12, wz + .64, 2.2, .32, 4.4, '#d6b594', 5, 0.06)
    // Side rail posts along steps & deck with soft warm cap globes
    for (const s of [-1, 1]) {
      for (const d of [-2.4, 0, 2.4]) {
        const [px, pz] = flat(df, s * 3.45, d)
        tube([px, deckY, pz], [px, deckY + 1.08, pz], .075, '#4b3726', 12, 6)
        if (d === 2.4) {
          box(px, deckY + 1.14, pz, .18, .16, .18, '#ffeaad', 13, 0.08)
          addLightHead(px, deckY + 1.2, pz, 1.0, .84, .52, 16, 0.65, 0, 1.25)
        }
      }
      for (const t of [0, .5, 1]) {
        const rx = mix(sx0, sx1, t), rz = wz + (rx - wx) * .06 + s * 2.02, ry = mix(deckY + .10, topY + .06, t)
        tube([rx, ry, rz], [rx, ry + .92, rz], .065, '#4b3726', 12, 6)
      }
      tube([sx0, deckY + 1.02, wz + (sx0 - wx) * .06 + s * 2.02], [sx1, topY + .98, wz + (sx1 - wx) * .06 + s * 2.02], .055, '#6a4b32', 12, 6)
    }
    // Lily pads floating gracefully across the lowered Niralaya Lake surface
    const pr = stableRand(wx, wz, 902)
    for (let i = 0; i < 42; i++) {
      const lx = -766 + pr() * 32, lz = -138 + pr() * 124
      if (!insidePoly(lx, lz, geo.water)) continue
      chunk(lx, lz)
      disk(lx, pondWaterY + .045, lz, .42 + pr() * .48, pr() < .5 ? '#3a6f35' : '#4a8140', 0, 9)
      if (pr() < .28) disk(lx + .06, pondWaterY + .095, lz - .04, .14, pr() < .5 ? '#ffbad2' : '#fff4d9', 0, 7)
    }
    levelBase = prevPondLevel
  }

  // 4) Campus Speed Breakers (Rumble Strips) on major straight approaches!
  const bumpSpots = [
    [1738, 463], [1485, 424], [1222, 336], [1072, 379], [906, 331], [748, 303], [595, 360], [670, 444], [1295, 426]
  ]
  for (const [u, v] of bumpSpots) {
    const p = locate(u, v, true, 0.5)
    if (!p || !p.a || p.a.type) continue
    const a = Math.atan2(p.a.dz, p.a.dx)
    const w = p.a.w * 2 - 0.18
    chunk(p.x, p.z)
    const f = geoFrame(p.x, p.z, a)
    for (let k = -3; k <= 3; k++) {
      const col = k % 2 ? '#1f2326' : '#f2be2e'
      box(...f(0, k * (w / 7), 0.088), 1.38, 0.095, w / 7.05, col, 0, a)
    }
    speedBumps.push({ x: p.x, z: p.z, w: p.a.w, r: 1.55 })
  }

  // 5) Multi-way Junction Directional Signposts at iconic IISER Bhopal intersections
  const signJuncs = [
    [1342, 372, '← SHOPPING • D-03', 'LIBRARY • ADMIN →'],
    [1055, 368, '← LHC • ENSEMBLE', 'HOSTELS 1–9 →'],
    [832, 314, '← HAWK • H1–H4', 'CRICKET • H5–H8 ↑'],
    [1246, 260, '← AB1 • 4D • THERM', 'AB2 • LIBRARY →'],
  ]
  for (const [u, v, l1, l2] of signJuncs) {
    const p = locate(u, v, true, 0.5)
    if (!p || !p.a) continue
    const a = Math.atan2(p.a.dz, p.a.dx) + PI / 2
    const ox = p.x + C(a) * (p.a.w + p.a.edge + 1.55), oz = p.z + S(a) * (p.a.w + p.a.edge + 1.55)
    if (blocked(ox, oz, 0.5)) continue
    const oy = 0; chunk(ox, oz)
    const f = geoFrame(ox, oz, a), blue = '#154293'
    for (let side of [-1, 1]) {
      tube(f(side * .87, 0, .07), f(side * .87, 0, 3.116), .057, '#d1d3cf', 8, 6)
      pinObject(flat(f, side * .87, 0), .095, 3.14, 'Sign post')
      box(...f(0, 0, 2.49), 3.58, 1.624, .127, '#e7ebec', 0, a)
      box(...f(0, 0, 2.49), 3.47, 1.51, .149, blue, 0, a)
      const tex = tileText(l1, blue, '#fffef4', l2, 2.44)
      signPanel(f(0, .092 * side, 2.49), 3.369, 1.389, a + (side > 0 ? 0 : PI), tex)
    }
    let y = 2.415
    const [mx, mz] = flat(f, -.06, -2 * (p.a.w + p.a.edge + 1.55))
    if (spotOK(mx, mz, .5)) {
      chunk(mx, mz); const g = geoFrame(mx, mz, a + .35)
      tube(g(0, 0, .02), g(0, 0, y), .068, '#f5eeea', 8, 7)
      pinObject([mx, mz], .102, 2.62, 'Road mirror')
      tube(g(0, -.116, y), g(0, .116, y), .605, '#d3312c', 5, 20)
      for (let s of [-1, 1]) {
        tube(g(0, .116 * s, y), g(0, .137 * s, y), .521, '#848e96', 8, 20)
        tube(g(0, .14 * s, y), g(0, .205 * s, y), .503, '#c3d4d5', 8, 20, .21)
        tube(g(0, .202 * s, y), g(0, .211 * s, y), .214, '#f1f7f8', 8, 18)
      }
    }
  }

  levelBase = priorLevel
}

buildStreetLights()
buildBhopalBypass()
buildCampusExtras()
marketFrontage()
connectOutsideRoads()


// 2.7.1 • Library axis, looking out towards the mustard screens.
// Local U runs to the right of the door, D is forward. Distances estimated from the photographs.
function campusPaving(x,z,h) {
  if (x<80 || x>253 || z< -116 || z>34) return h
  const dx=x-quadOrigin[0], dz=z-quadOrigin[1],u=dx*C(lawnAngle)+dz*S(lawnAngle), d=dx*S(lawnAngle)-dz*C(lawnAngle)
  const surface271=quadFloor271(u,d)
  if(Number.isFinite(surface271))return surface271
  if (Math.abs(u)<9.32 && d>0 && d<8.82) return h+Math.max(.09,.475*clamp((8.83-d)/1.52,0,1))
  if(u>=-43.63 && u<=31 && d>5 && d<32) {
    if(u< -38.88)return Math.max(libraryGrade+.109,h+.104)
    if(u>11.1 && u<30.1 && d>26.9 && d<31.71){
      if(d>=29.17)return h+1.006
      if(Math.abs(u-12.94)<1.7||Math.abs(u-25.51)<2.15)return h+.106+.90*clamp((d-26.9)/2.32,0,1)
    }
    return h+.102
  }
  if(u>=-44 && u< -43.63 && d>19.8 && d<24.2)return libraryGrade+.127
  if(u<footStepX && u>-75.4 && Math.abs(d-22)<2.03) return h+.085*clamp((u+75.4)/1.5,0,1)
  if(u>=-59.5 && u< -56.5 && Math.abs(d-7.6)<1.24) return Math.max(h+.082,lowerGrade+.107+1.208*clamp((u+59.5)/3,0,1))
  if(u>=-56.5 && u< -53.65 && d>4.11 && d<8.84) return Math.max(h,lowerGrade+1.315)
  if(u>=-53.65 && u< -41.8 && Math.abs(d-5.36)<1.25) return Math.max(h+.097,lowerGrade+1.315+1.354*clamp((u+52.86)/5.72,0,1))
  if(u< -59.5 && u>-97 && Math.abs(d-7.58)<1.82)return h+.078
  return h
}
function libraryWalk270(){
  const saved=seed,oldBase=levelBase, a=lawnAngle, F=geoFrame(...quadOrigin,a), f=(u,d,y)=>F(u,-d,y), P=(u,d)=>acad(u,-d)
  const slab=(u,d,w,l,y,k,m=5)=>{chunk(...P(u,d));rectAt(F,u,-d,w,l,y,k,m)}
  const bar=(u,d,y,w,h,l,c,m=5)=>{chunk(...P(u,d));box(...f(u,d,y),w,h,l,c,m,a)}
  const screen='#eda435', cream='#f6efe2', dark='#393b40', granite='#878682'
  seed=943308;levelBase=null
  // Stone flags separated by turf. Use one textured quad per slab and no per-slab draw calls.
  slab(-4.65,18.54,69.75,21.17,.126,'#766e4f',2)
  for(let i=-25;i<=19;i++)for(let j=0;j<13;j++){
    const u=i*1.55,d=8.74+j*1.55
    slab(u,d,1.516,1.516,.137,['#d7c8bf','#d0bfb4','#c8b8b1','#ccbeb8','#c4b5ac'][((i+49)*79+j*41+j*i*3)%5],5)
  }
  // Centre stone. Both faces are closed, with an inscribed medallion toward the door.
  slab(0,16.9,3.94,2.74,.162,'#b9bcb7',8)
  const base=(s,i)=>f(i===1?0:i===0?-1.12:1.12,16.9+s*.255,i===1?1.23:.166)
  for(let s of [-1,1])tri(base(s,0),base(s,1),base(s,2),s<0?'#777a7b':'#676c70',5,[-S(a)*-s,0,C(a)*-s])
  const pt=(s,i)=>f(.835*C(PI*.5*i),16.9+s*.17,1.405+.835*S(PI*.5*i))
  for(let i=0;i<4;i++){
    quad(pt(-1,i),pt(-1,i+1),pt(1,i+1),pt(1,i),'#25272a',5)
    if(i<2)quad(base(-1,i),base(-1,i+1),base(1,i+1),base(1,i),'#a2a4a2',5)
  }
  for(let s of [-1,1])quad(...[0,1,2,3].map(i=>pt(s,i)),'#15161a',0,1,1,[S(a)*s,0,-C(a)*s])
  ctx.save();ctx.clearRect(0,0,256,256);ctx.translate(128,128)
  ctx.fillStyle=ctx.strokeStyle='#d2c7b6';ctx.lineWidth=2
  for(const r of [118,109,29]){ctx.beginPath();ctx.arc(0,r===29?-51:0,r,0,TAU);ctx.stroke()}
  ctx.textAlign='center';ctx.font='700 20px serif';ctx.fillText('IISER BHOPAL',0,12)
  ctx.font='15px serif';ctx.fillText('CENTRAL LIBRARY',0,41)
  for(let j=0;j<8;j++){ctx.save();ctx.translate(0,-51);ctx.rotate(j*PI/4);ctx.beginPath();ctx.ellipse(0,-9,4,12,0,0,TAU);ctx.stroke();ctx.restore()}
  ctx.restore();const emblem=nextTile++;upload(emblem)
  signPanel(f(0,16.722,1.406),.756,.756,a,emblem)
  // Raised garden on the far edge. Leave both spurs of the existing forecourt route open.
  for(const [l,r] of [[-39,-5.8],[.38,11.23],[14.65,23.35],[27.7,30]]){
    let mid=(l+r)/2
    bar(mid,29.7,.56,r-l,1.06,1.27,'#67564b')
    for(let j=0;j<4;j++){
      const len=(r-l)/Math.ceil((r-l)/.53)
      for(let k=0;k<(r-l)/len;k++){
        const x=l+(k+.5)*len
        bar(x,29.034,.24+j*.211,len-.017,.197,.12,['#766657','#837267','#77665c','#918377'][(j+k*7)%4])
      }
    }
    bar(mid,29.62,1.092,r-l,.088,1.53,'#a19080')
    barrier(P(l,29.62),P(r,29.62),1.14,'Garden wall',.675)
    if(l< -20)hedge(P(-10.55,28.38),P(r,28.38),.81,.84,true)
    else hedge(P(l,28.38),P(r,28.38),.81,.9,true)
  }
  for(const [u,w] of [[12.94,3.37],[25.51,4.28]]){
    for(let i=0;i<6;i++)bar(u,27.1+.388*i,.149+.075*i,w,.15*(i+1),.391,'#675e57')
    barrier(P(u-w/2,27.16),P(u+w/2,27.16),1,'Garden steps',.09).vehicleOnly=true
  }
  bar(20.58,30.44,.53,18.95,1.015,2.54,'#8d8376')
  // Arcade behind the planting. A through-bay clears the diagonal access to Elements.
  bar(0,36.27,6.8,24.58,5.99,4.31,cream,52)
  for(let [u,w] of [[3.96,10.65],[-10.8,2.98]]) {
    bar(u,36.27,1.93,w,3.89,4.31,cream,52)
    barrier(P(u-w/2,34.1),P(u+w/2,34.1),9,'Academic portico',.14)
  }
  for(const s of [-1,1]){
    const mid=s*6.79
    if(s>0)bar(mid,33.13,1.26,8.03,.48,.42,screen)
    bar(mid,33.13,3.8,8.03,.72,.42,screen)
    for(let i=0;i<=11;i++){
      const u=mid+(i-5.5)*.694
      if(s<0 && u> -7 && u< -2.45)continue
      bar(u,33.13,2.47,.334,2.37,.42,screen)
    }
    if(s<0)bar(-9.03,33.13,1.26,3.55,.48,.42,screen)
    else barrier(P(2.77,33.13),P(10.82,33.13),4,'Ochre screen',.22)
    for(let j=0;j<2;j++){
      const h=2.38+j*3.99
      bar(s*1.09,33.94,h,.37,2.85,.36,screen)
      bar(s*.47,33.97,h,.884,2.58,.19,'#e3dcc6')
      bar(s*.47,33.84,h+.35,.77,1.35,.08,'#495051',9)
      bar(s*.47,33.78,h+.78,.85,.068,.076,'#e7dfd3')
      bar(0,33.84,h+1.435,2.87,.17,.84,'#d6c7b4')
    }
  }
  // The actual through arcade is at the west edge of this tiled court.
  quadWorks271()
  for(const [u,d] of [[-6.45,18.16],[6.45,18.16],[19.4,18.16],[-12.4,13.6],[23.7,26.92]]){
    chunk(...P(u,d));tube(f(u,d,.11),f(u,d,3.52),.047,'#faf9f0',0,8,.034)
    tube(f(u,d,3.49),f(u,d,3.78),.086,'#fdf9df',13,12,.213)
    tube(f(u,d,3.78),f(u,d,3.84),.237,'#97968c',8,12,.076)
    obstacle(...P(u,d),.08,.08,3.74,'Library lamp',.048)
  }
  for(let [u,d] of [[-14.86,26.7],[-12.2,26.7],[-9.55,26.7],[-12.5,12.89],[21.4,11.87]])bench(...P(u,d),d>21?a:a+PI)
  for(const [u,d,scale] of [[-10.4,22.27,1.19],[10.7,27.09,.99],[-14.24,16.71,.97],[13.84,20.14,.87],[13.84,13.92,.76],[22.26,20.14,.87],[22.26,13.92,.78],[28.73,20.14,.85]]){
    if(u>12){
      hedge(P(u-1.53,d),P(u+1.53,d),2.94,.54)
      slab(u,d,2.99,2.96,.151,'#496335',2)
    }
    if(!blocked(...P(u,d),.25))tree(...P(u,d),scale,false,true)
  }
  for(let i=0;i<4;i++)bush(...P(-10.36-i*.87,10.85),1.68)
  // LHC walk. The video ends at the narrow flight at the side of the main tiers.
  for(let s of [-1,1]){
    strip(P(-97,7.58+2.57*s),P(-60.5,7.58+2.57*s),1.59,.086,'#c9907a',3,1.71)
    strip(P(-94,7.58+1.96*s),P(-61,7.58+1.96*s),.31,.089,'#dfbc6c',5,.7)
    for(let u=-93;u< -60;u+=4.53) {
      let q=P(u,7.58+2.53*s)
      if(spotOK(...q,.24))courtyardPot(q,.89,'#a7432c',true)
    }
  }
  strip(P(-97,7.58),P(-60,7.58),3.66,.088,'#bcb2a1',5,3.2)
  for(let i=0;i<7;i++)for(let j=-1;j<=1;j++)slab(-63.89+i*.648,7.6+.664*j,.56,.571,.12,'#bbaba4')
  // Connect the small stair to a shaded side landing, clear of the drive.
  levelBase=lowerGrade
  for(let i=0;i<8;i++)bar(-59.31+i*.378,7.6,.148+i*.077, .383,(i+1)*.154,2.46,'#c8b9a5')
  bar(-55.08,6.475,.49,2.86,1.66,4.73,'#c9bba6')
  bar(-53.24,5.36,.49,.835,1.66,2.5,'#c9bba6')
  for(let j=0;j<9;j++){
    const u=-52.86+(j+.5)*5.72/9,h=1.32+(j+1)*1.35/9
    bar(u,5.36,h*.5-.14,5.72/9+.003,h+.28,2.5,'#c8b7a4')
    bar(u-.267,5.36,h+.004,.074,.015,2.48,'#f4ebdc')
  }
  bar(-44.47,5.36,1.171,5.36,3,2.5,'#d9cfc1')
  for(let d of [4.17,6.55]){
    let prev
    for(let i=0;i<=8;i++){
      const u=-53.5+i*1.28, h=1.32+1.35*clamp((u+52.86)/5.72,0,1)
      let v=f(u,d,h+.8);tube(f(u,d,h-.11),v,.026,'#54555b',0,6)
      if(prev)tube(prev,v,.033,'#676970',0,6)
      prev=v
    }
    barrier(P(-53.51,d),P(-43.26,d),.84,'Side stair rail',.045)
  }
  barrier(P(-56.48,4.19),P(-53.5,4.19),1.3,'Side landing',.068)
  bar(-54.99,4.19,1.43,3.02,.27,.15,'#e3d5c8')
  barrier(P(-59.48,6.42),P(-59.48,8.78),1.28,'Side stairs',.07).vehicleOnly=true
  levelBase=null
  for(let [u,d] of [[-61,4.99],[-57.32,9.09],[-53.6,13.1]])if(!blocked(...P(u,d),.56))tree(...P(u,d),.91,false,true)
  for(let [u,d] of [[-89,10.74],[-74,11.4],[-63,11.4]]){
    if(!spotOK(...P(u,d),.12))continue
    chunk(...P(u,d))
    tube(f(u,d,0),f(u,d,4.88),.025,'#abaa9b',8,6)
    tri(f(u,d,3.6),f(u,d,4.88),f(u+.84,d+.21,4.12),'#d63d6d',0,upVec)
  }
  seed=saved;levelBase=oldBase
}
libraryWalk270()
// Second pitch behind Ensemble. The frame is outside the line and the net
// has no backing collider. All of the grass stays open to driving.
const lifePitch=localRect(952,285,81,74,19), lifeCourt=localRect(771,310,18,26,110)
function goals270(){
  for(let side of [-1,1]){
    const pt=(u,d,h)=>cp(lifePitch(u,side*d),h)
    chunk(...lifePitch(0,side*34))
    for(let s of [-1,1]){
      tube(pt(s*3,34,.04),pt(s*3,34,2.49),.06,white)
      tube(pt(s*3,34,2.49),pt(s*3,35.3,.09),.029,white)
      pinObject(lifePitch(s*3,side*34),.062,2.48,'Goal frame')
    }
    tube(pt(-3,34,2.45),pt(3,34,2.45),.064,white)
    for(let j=0;j<=24;j++)tube(pt(-3+j*.25,34,2.45),pt(-3+j*.25,35.3,.1),.009,'#d2d4c5',0,3)
    for(let j=0;j<11;j++)tube(pt(-3,34+j*.13,2.45-j*.235),pt(3,34+j*.13,2.45-j*.235),.008,'#e8e6dc',0,3)
    disk(...pt(0,25,.067),.23,white)
  }
}
goals270()

seed = 3749499896
function roadBoard(u, v, words) {
  let p = locate(u, v, true, 1.1); if (!p) return
  let a = p.a, yaw = Math.atan2(a.dz, a.dx) + PI / 2, tx = C(yaw), tz = S(yaw)
  for (let sg of [-1, 1]) {
    let r = (a.w + a.edge + 1.9) * sg, x = p.x + r * tx, z = p.z + r * tz
    if (!freePlot(x, z, 1.6)) continue
    let y = groundY(x, z); chunk(x, z)
    tube([x, y, z], [x, y + 2.26, z], .069, chrome, 8, 6); obstacle(x, z, .19, .19, 2.8, 'Sign', .11)
    box(x, y + 2.36, z, 3.32, .72, .11, navy, 0, yaw)
    for (let sign of [-1, 1]) {
      const corner = (c, h) => [x + sign * (c * tx - .06 * tz), y + h, z + sign * (c * tz + .06 * tx)]
      quad(corner(-1.62, 2.02), corner(1.62, 2.02), corner(1.62, 2.7), corner(-1.62, 2.7), white, signTile(words, '#15564a'))
    }
    return
  }
}
for (let [u, v, name] of [[1748, 460, 'IISER BHOPAL'], [1480, 425, 'VISITORS’ HOSTEL'], [848, 307, 'HOSTEL 9'], [879, 325, 'HAWK HOSTEL'], [628, 239, 'CRICKET GROUND'], [1001, 366, 'LHC'], [564, 328, 'HOSTELS'], [1473, 528, 'STAFF QUARTERS'], [1270, 257, 'ACADEMIC BLOCKS'], [1089, 389, 'CAFÉ COFFEE DAY'], [1302, 430, 'SHOPPING COMPLEX'], [602, 169, 'HILLSIDE ROAD'], [704, 390, 'SPORTS COMPLEX']]) roadBoard(u, v, name)
// Ground occlusion, building contact and traffic patina baked once on load.
let ambientTex = null, lightmapWidth = 0
function bakeLightmap(preset) {
  const W = Math.min(preset === 'High' ? 4096 : 2048, gl.getParameter(gl.MAX_TEXTURE_SIZE))
  // A full bake already owns a filtered 2048-wide level. Reuse it on
  // downshift, keeping initial low-end loads at their original allocation.
  if (ambientTex && W <= lightmapWidth) {
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, ambientTex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, W === lightmapWidth ? 0 : 1)
    gl.activeTexture(gl.TEXTURE0)
    return true
  }
  const m = document.createElement('canvas'), H = W / 2, q = W / 2360
  m.width = W; m.height = H
  const b = m.getContext('2d', { alpha: false })
  b.fillStyle = '#ff0000'; b.fillRect(0, 0, W, H)
  b.setTransform(q, 0, 0, q, W * .5, H * .5)
  b.lineCap = 'round'; b.lineJoin = 'round'
  for (let r of roads) {
    if (r.type) continue
    b.strokeStyle = 'rgba(180,0,0,.35)'; b.lineWidth = 2 * (r.w + r.edge) + 1
    b.beginPath(); b.moveTo(r.x, r.z); b.lineTo(r.x + r.dx, r.z + r.dz); b.stroke()
    b.lineWidth = r.w * 2 - .09; b.strokeStyle = '#ff0000'; b.stroke()
    for (let f of [-.71, -.23, .23, .71]) {
      let x = r.x + f * r.w * r.dz / r.L, z = r.z - f * r.w * r.dx / r.L
      b.beginPath(); b.moveTo(x, z); b.lineTo(x + r.dx, z + r.dz); b.strokeStyle = 'rgba(255,188,0,.55)'; b.lineWidth = .62; b.stroke()
    }
  }
  for (let o of footprints) {
    b.beginPath()
    for (let i = 0; i < o.edges.length; i += 2) { b.moveTo(...o.poly[o.edges[i]]); b.lineTo(...o.poly[o.edges[i + 1]]) }
    for (let [d, a] of [[14, .12], [5, .21], [1.6, .44]]) { b.lineWidth = d; b.strokeStyle = 'rgba(26,0,0,' + a + ')'; b.stroke() }
  }
  let sprite = document.createElement('canvas'); sprite.width = sprite.height = 48
  let c = sprite.getContext('2d'), g = c.createRadialGradient(24, 24, 2, 24, 24, 24)
  g.addColorStop(0, '#000'); g.addColorStop(.55, '#0007'); g.addColorStop(1, '#0000')
  c.fillStyle = g; c.fillRect(0, 0, 48, 48)
  for (let [x, z, s, a] of shadePatches) { b.globalAlpha = a; b.drawImage(sprite, x - s, z - s, 2 * s, 2 * s) }
  const light = b.getImageData(0, 0, W, H)
  for (let j = 0; j < H; j++)for (let i = 0; i < W; i++)light.data[4 * (j * W + i) + 2] = Math.round(terrainAt((i + .5 - W / 2) / q, (j + .5 - H / 2) / q) * 255 / 52)
  const next = gl.createTexture()
  if (!next) return false
  try {
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, next)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, light)
    if (gl.getError() !== gl.NO_ERROR) return false
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    if (gl.getError() !== gl.NO_ERROR) return false
    if (ambientTex) gl.deleteTexture(ambientTex)
    ambientTex = next; lightmapWidth = W
    return true
  } finally {
    if (next !== ambientTex) gl.deleteTexture(next)
    gl.bindTexture(gl.TEXTURE_2D, ambientTex)
    gl.activeTexture(gl.TEXTURE0); m.width = m.height = 1
  }
}
function setQuality(preset) {
  try {
    if (!bakeLightmap(preset)) return false
    quality = preset; save('detail', preset)
    return true
  } catch (e) { console.warn('Lightmap update failed', e); return false }
}
await loadingBreak('Baking terrain lighting',.55)
if (!bakeLightmap(quality) && !bakeLightmap('Low')) throw Error('Lightmap unavailable')
landBaking = false

// ==================== CLIMBABLE CAMPUS LADDERS & LOOKOUT DECKS ====================
const ladders = [], platforms = []
function addLadder(x, z, yaw, height, name, deckW = 2.6, deckD = 2.4) {
  const fx = S(yaw), fz = -C(yaw), rx = C(yaw), rz = S(yaw)
  const baseY = terrainAt(x, z), topY = baseY + height
  const deckX = x + fx * (deckD * .5 + .18), deckZ = z + fz * (deckD * .5 + .18)
  const prior = levelBase; levelBase = null
  chunk(deckX, deckZ)
  const steel = '#3c4852', yellow = '#f0c03e', railCol = '#52616d', deckCol = '#c8c4b9'
  const legPos = (u, v) => [deckX + rx * u + fx * v, deckZ + rz * u + fz * v]
  for (const sU of [-1, 1]) for (const sV of [-1, 1]) {
    const [lx, lz] = legPos(sU * (deckW * .5 - .14), sV * (deckD * .5 - .14))
    const ly = terrainAt(lx, lz)
    tube([lx, ly - .1, lz], [lx, topY - .08, lz], .075, '#7e868d', 8, 8)
    tube([lx, ly - .05, lz], [lx, ly + .18, lz], .14, '#5a5e60', 5, 8)
    pinObject([lx, lz], .12, height, 'Tower leg')
  }
  for (const sU of [-1, 1]) {
    const a = legPos(sU * (deckW * .5 - .14), -deckD * .5 + .14)
    const b = legPos(sU * (deckW * .5 - .14), deckD * .5 - .14)
    tube([a[0], baseY + height * .2, a[1]], [b[0], baseY + height * .68, b[1]], .028, railCol, 8, 5)
    tube([a[0], baseY + height * .68, a[1]], [b[0], baseY + height * .2, b[1]], .028, railCol, 8, 5)
  }
  box(deckX, topY - .09, deckZ, deckW, .18, deckD, deckCol, 5, yaw)
  box(deckX, topY + .004, deckZ, deckW - .16, .016, deckD - .16, '#9fa2a0', 54, yaw)
  for (const sU of [-1, 1]) {
    const [sx, sz] = legPos(sU * (deckW * .5 - .04), 0)
    box(sx, topY + .012, sz, .08, .022, deckD, yellow, 0, yaw)
  }
  const [bx, bz] = legPos(0, deckD * .5 - .04)
  box(bx, topY + .012, bz, deckW, .022, .08, yellow, 0, yaw)
  const railH = 1.02
  const post = (u, v) => {
    const [px, pz] = legPos(u, v)
    tube([px, topY, pz], [px, topY + railH, pz], .032, railCol, 8, 6)
    return [px, pz]
  }
  const pBL = post(-deckW * .5 + .07, deckD * .5 - .07), pBR = post(deckW * .5 - .07, deckD * .5 - .07)
  const pFL = post(-deckW * .5 + .07, -deckD * .5 + .07), pFR = post(deckW * .5 - .07, -deckD * .5 + .07)
  post(-deckW * .5 + .07, 0); post(deckW * .5 - .07, 0)
  for (const yy of [topY + railH, topY + railH * .52]) {
    tube([pBL[0], yy, pBL[1]], [pBR[0], yy, pBR[1]], .026, yy > topY + .8 ? yellow : railCol, 8, 6)
    tube([pFL[0], yy, pFL[1]], [pBL[0], yy, pBL[1]], .026, yy > topY + .8 ? yellow : railCol, 8, 6)
    tube([pFR[0], yy, pFR[1]], [pBR[0], yy, pBR[1]], .026, yy > topY + .8 ? yellow : railCol, 8, 6)
  }
  signPanel([bx + fx * .04, topY + railH * .76, bz + fz * .04], Math.min(2.1, deckW - .4), .36, yaw + PI, tileText(name.toUpperCase(), '#163b47', '#ffe278', 'CLIMB • F', 5.2))
  const railHalf = .26
  for (const s of [-1, 1]) {
    const lx = x + rx * railHalf * s, lz = z + rz * railHalf * s
    tube([lx, baseY - .05, lz], [lx, topY + .06, lz], .029, steel, 8, 8)
    tube([lx, topY + .06, lz], [lx, topY + .92, lz], .028, yellow, 8, 8)
    tube([lx, topY + .92, lz], [lx + fx * .34, topY + .92, lz + fz * .34], .028, yellow, 8, 8)
    tube([lx + fx * .34, topY + .92, lz + fz * .34], [lx + fx * .44, topY + .02, lz + fz * .44], .024, steel, 8, 6)
  }
  for (let ry = .32; ry <= height + .02; ry += .32) {
    tube([x - rx * railHalf, baseY + ry, z - rz * railHalf], [x + rx * railHalf, baseY + ry, z + rz * railHalf], .021, yellow, 8, 6)
  }
  platforms.push({ x: deckX, z: deckZ, yaw, hw: deckW * .5, hd: deckD * .5, y: topY, name })
  ladders.push({ x, z, yaw, fx, fz, rx, rz, baseY, topY, height, name, deckX, deckZ, deckW, deckD })
  levelBase = prior
}
function placeLadderNear(tx, tz, yaw, height, name, deckW = 2.6, deckD = 2.4) {
  const fx = S(yaw), fz = -C(yaw)
  const offsets = [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [6, 5], [-6, 5], [6, -5], [-6, -5], [9, 0], [-9, 0], [0, 9], [0, -9], [12, 6], [-12, 6], [12, -6], [-12, -6]]
  for (const [ox, oz] of offsets) {
    const lx = tx + ox, lz = tz + oz
    const dx = lx + fx * (deckD * .5 + .18), dz = lz + fz * (deckD * .5 + .18)
    const testPts = [[lx, lz], [dx, dz], [dx + deckW * .45, dz + deckD * .45], [dx - deckW * .45, dz - deckD * .45], [lx - fx * .8, lz - fz * .8]]
    const clear = testPts.every(([px, pz]) => !blocked(px, pz, .65) && insidePoly(px, pz, geo.border) && !nearby(px, pz).some(o => o.dx !== undefined && roadDist(px, pz, o) < o.w + (o.edge || .8) + .45))
    if (clear && Math.abs(terrainAt(lx, lz) - terrainAt(dx, dz)) < .85) {
      addLadder(lx, lz, yaw, height, name, deckW, deckD)
      return true
    }
  }
  return false
}
{
  const [sx, sz] = D(704, 262)
  placeLadderNear(sx + 5.5, sz - 10.5, -.32, 4.16, 'Sports Ave Lookout', 2.8, 2.5)
  const [lx, lz] = acad(-64.2, 22.0)
  placeLadderNear(lx, lz, lawnAngle + PI * .5, 4.48, 'Library Lawn Deck', 2.7, 2.5)
  const [cx, , cz] = coffeeFront.at(-37.2, 16.5, 0)
  placeLadderNear(cx, cz, coffeeFront.orient + PI, 3.84, 'CCD Terrace Deck', 2.6, 2.4)
  const [kx, kz] = D(648, 296)
  placeLadderNear(kx, kz, .15, 4.80, 'Cricket Watch Tower', 3.0, 2.6)
}

await prepareCells()

// All static colliders now exist. Keep target identities (including stops)
// and authored camera shots stable. Never route through a wall to a door.
classifyAccess()
const pedestrianEntrances = new Map([
  [22, localFace(viewsAt.get(132)).point(0, 4)],
  [56, localFace(viewsAt.get(105)).point(0, 6)],
  [60, hallPlan(0, 16)]
])
for (const [i, p] of targets.entries()) {
  const entrance = pedestrianEntrances.get(i)
  if (!entrance && vehicleSnap(p)) continue
  // Badminton's pedestrian path meets Hostel loop at (-623,90).
  // The Animal Facility has a separate western service-road approach.
  const approach = i === 60 ? { x: -623, z: 90 } : i === 58 ? routeNodes[25] : p
  const q = vehicleSnap(approach, true)
  if (!q) throw Error('Missing vehicle access for ' + p.name)
  const [x, z] = entrance || [p.x, p.z]
  // Preserve legacy Free roam spawns at the park and academic walks.
  // Only waypoint guidance needs the separate on-road arrival there.
  if (!entrance) p.freeRoam = { x: p.x, z: p.z, yaw: p.yaw }
  p.foot = { x, z }
  Object.assign(p, q, { yaw: Math.atan2(x - q.x, q.z - z) })
}


