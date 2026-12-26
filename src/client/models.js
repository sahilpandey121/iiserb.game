// Body coordinates face -Z. Front steering, rear axle and separately rotating wheels.
const enamel = '#e73322', red = '#bd241c', seat = '#24353d', rubber = '#191f26', metal = '#c2c9cc', gold = '#ffbe2e', milk = '#f8f6e9'
const rod = (a, b, r = .021, k = chrome, m = 8, n = 8) => tube(a, b, r, k, m, n, r, true)
const wheelMesh = mesh(() => {
  rod([-.065, 0, 0], [.065, 0, 0], .283, rubber, 0, 32)
  for (let j of [-1, 1]) {
    const ax = (x, r, k, m = 8) => rod([j * (x - .015), 0, 0], [j * x, 0, 0], r, k, m, 32)
    ax(.078, .27, '#22272b', 0); ax(.081, .218, '#111a21', 0); ax(.085, .186, metal); ax(.089, .148, '#778492'); ax(.099, .073, chrome)
    for (let i = 0; i < 8; i++) {
      let a = i * PI / 4
      rod([j * .086, S(a) * .112, C(a) * .112], [j * .091, S(a) * .112, C(a) * .112], .023, rubber, 0, 7)
      if (i % 2 === 0) rod([j * .095, S(a) * .049, C(a) * .049], [j * .106, S(a) * .049, C(a) * .049], .01, seat)
    }
  }
})
function roundedRoof(y, w, d, z, col) {
  box(0, y, z, w, .095, d - .16, col, 9)
  box(0, y, z, w - .16, .095, d, col, 9)
  for (let j of [-1, 1]) for (let k of [-1, 1]) rod([j * (w * .5 - .08), y - .047, z + k * (d * .5 - .08)], [j * (w * .5 - .08), y + .047, z + k * (d * .5 - .08)], .08, col, 9, 14)
}
function ell(x, y, z, rx, ry, rz, k, m = 0, n = 10, rings = 7) {
  const loc = (i, j) => { let a = TAU * i / n, b = (j / rings - .5) * PI; return [x + S(a) * C(b) * rx, y + S(b) * ry, z + C(a) * C(b) * rz] }
  for (let i = 0; i < n; i++)for (let j = 0; j < rings; j++)quad(loc(i, j), loc(i + 1, j), loc(i + 1, j + 1), loc(i, j + 1), k, m, 1, 1, uni([S((i + .5) * TAU / n) * C(((j + .5) / rings - .5) * PI), S(((j + .5) / rings - .5) * PI), C((i + .5) * TAU / n) * C(((j + .5) / rings - .5) * PI)]))
}
const bodyMesh = mesh(() => {
  box(0, .31, .16, 1.09, .13, 2.05, seat)
  box(0, .425, .10, 1.19, .145, 2.16, enamel, 9)
  box(0, .503, .10, 1.16, .025, 2.1, '#4b5457')
  box(0, .51, -.98, .92, .29, .13, enamel, 9)
  box(0, .745, -1.09, .9, .31, .154, enamel, 9)
  box(0, .91, -1.074, .91, .049, .145, red, 9)
  box(0, .68, -.18, .79, .36, .49, red, 9)
  box(0, .873, -.19, .86, .112, .51, seat)
  box(0, 1.07, .059, .81, .44, .069, seat)
  box(0, .64, .91, 1.145, .39, .53, enamel, 9)
  box(0, .87, .91, 1.17, .105, .53, seat)
  box(0, 1.04, 1.15, 1.145, .36, .066, seat)
  box(0, .71, 1.176, 1.165, .6, .106, enamel, 9)
  box(0, .426, 1.304, 1.24, .092, .133, chrome, 8)
  box(0, .545, 1.237, 1.152, .076, .049, gold, 10)
  for (let r = 0; r < 3; r++)box(0, .667 + r * .051, 1.234, .82, .021, .048, red, 9)
  for (let i = 0; i < 11; i++) { box((i - 5) * .097, .924, .90, .007, .005, .41, '#52636c'); box((i - 5) * .097, 1.063, 1.113, .007, .23, .009, '#52636c') }
  for (let i of [-1, 1]) {
    const sx = i * .572
    for (let z of [1.161, .12]) { rod([sx, .495, z], [sx, 1.91, z], .025, enamel, 9); rod([sx + i * .017, .55, z + .02], [sx + i * .017, 1.87, z + .02], .012) }
    rod([sx, 1.19, .12], [sx, 1.19, 1.16], .022)
    rod([sx, .932, .15], [sx, 1.19, .35], .021)
    rod([sx, 1.14, .665], [sx, .849, .665], .016)
    rod([sx, 1.13, .71], [sx, .907, 1.11], .018)
    rod([sx, .32, -.78], [sx, .32, .48], .023)
    box(i * .607, .334, -.18, .185, .032, 1.12, seat)
    box(i * .602, .427, .04, .017, .034, 2.02, gold, 10)
    for (let z of [-.75, -.145, .4]) rod([sx, .32, z], [sx, .42, z])
    box(i * .488, .804, 1.238, .156, .245, .053, seat)
    for (let j of [-1, 1]) box(i * .488, .813 + j * .056, 1.27, .127, .096, .017, j > 0 ? gold : '#ae1414', j > 0 ? 9 : 13)
    box(i * .493, .55, -.946, .09, .25, .11, enamel, 9)
    box(i * .38, .771, -1.18, .102, .084, .035, gold, 13)
    rod([i * .431, .92, -1.101], [i * .49, 1.901, -.823], .037, enamel, 9)
    rod([i * .396, .94, -1.102], [i * .456, 1.84, -.836], .013, seat)
    rod([i * .395, 1.035, -1.041], [i * .641, 1.31, -.996], .015)
    const rim = (s, depth, r) => [i * .658 + .086 * C(s) * r, 1.358 + .113 * S(s) * r, -.965 + i * .032 * C(s) * r - depth]
    for (let j = 0; j < 32; j++) {
      let a = TAU * j / 32, b = TAU * (j + 1) / 32
      quad(rim(a, 0, 1), rim(b, 0, 1), rim(b, .046, .89), rim(a, .046, .89), rubber)
      tri(rim(a, .046, .89), rim(b, .046, .89), rim(b, .072, 0), rubber)
      quad(rim(a, 0, 1), rim(b, 0, 1), rim(b, 0, .89), rim(a, 0, .89), '#1c242d', 8)
    }
    for (let j = 0; j < 32; j++) {
      for (let k of [j, j + 1, -1]) {
        let t = k * TAU / 32, u = k < 0 ? 0 : C(t), v = k < 0 ? 0 : S(t)
        // Rear camera right points to driver left. Reverse U, keep V upright.
        push([i * .658 + .078 * u, 1.358 + .103 * v, -.964 + i * .029 * u], [.165 * i, 0, .986], [1, 1, 1], .5 - i * .207 - .207 * u, .51 + .413 * v, mirrorMaterial)
      }
    }
    rod([sx, 1.85, -.87], [sx, 1.85, 1.17], .023)
    for (let j of [-1, 1]) rod([sx, 1.97, j * .86 + .14], [sx, 2.08, j * .86 + .14], .015)
    rod([sx, 2.08, -.74], [sx, 2.08, 1.05], .015)
    box(i * .555, .606, .827, .216, .09, .678, red, 9)
    box(i * .605, .63, .818, .139, .028, .65, gold)
  }
  for (let z of [-.74, -.28, .15, .60, 1.05]) rod([-.57, 2.08, z], [.57, 2.08, z], .012)
  for (let i = 0; i < 5; i++)rod([-.553, 1.28 + i * .115, 1.16], [.553, 1.28 + i * .115, 1.16], .011)
  for (let i = -3; i <= 3; i++)rod([i * .136, 1.23, 1.16], [i * .136, 1.83, 1.16], .009)
  rod([-.562, 1.21, 1.17], [.562, 1.21, 1.17], .024)
  rod([-.45, .93, -1.122], [.45, .93, -1.122], .026, metal)
  rod([-.47, 1.81, -.893], [.47, 1.81, -.893], .022, rubber)
  rod([-.443, .36, -1.12], [.443, .36, -1.12], .031)
  rod([0, .783, -1.155], [0, .783, -1.251], .155, chrome, 8, 22)
  rod([0, .783, -1.25], [0, .783, -1.276], .126, '#fff0bf', 10, 22)
  rod([0, .783, -1.277], [0, .783, -1.283], .085, white, 10, 22)
  for (let i of [-1, 1]) rod([i * .102, .286, -1.09], [i * .102, .85, -.964], .025, chrome)
  for (let k = 0; k < 16; k++) {
    let v = (x, i) => [x, .286 + .346 * S(i * PI / 16), -1.09 + .346 * C(i * PI / 16)]
    quad(v(-.121, k), v(.121, k), v(.121, k + 1), v(-.121, k + 1), enamel, 9, 1, 1, [0, S((k + .5) * PI / 16), C((k + .5) * PI / 16)])
  }
  roundedRoof(1.901, 1.245, 2.19, .14, enamel)
  box(0, 1.84, .14, 1.204, .035, 2.084, seat)
  box(0, 1.835, -.889, 1.02, .131, .117, red, 9)
  sign(0, 1.838, -.95, .90, .098, 'IISER BHOPAL', '#183e45', '#fffbe9', '', -1)
  box(0, 1.80, 1.193, 1.135, .19, .054, navy)
  sign(0, 1.80, 1.224, 1.08, .16, 'IISER BHOPAL', '#183e45')
  box(0, .465, 1.384, .37, .125, .023, gold)
  sign(0, .465, 1.397, .365, .12, 'MP 04  E  27', '#ffb627', '#132327')
  for (let j of [-1, 1]) box(j * .514, 1.862, 1.211, .115, .066, .065, gold, 13)
  rod([0, .608, -.786], [0, 1.122, -.70], .041, seat)
  rod([-.38, 1.116, -.71], [.38, 1.116, -.71], .021)
  for (let j of [-1, 1]) { rod([j * .247, 1.11, -.705], [j * .398, 1.11, -.705], .037, rubber); box(j * .198, 1.118, -.689, .074, .095, .08, seat) }
  box(0, 1.146, -.751, .291, .163, .12, seat)
  sign(0, 1.157, -.689, .238, .105, 'E  •  DRIVE', '#0d2023', '#6ce5c6')
})
const spare = mesh(() => {
  rod([0, 1.022, 1.232], [0, 1.022, 1.394], .306, rubber, 0, 36)
  rod([0, 1.022, 1.39], [0, 1.022, 1.414], .273, '#282f33', 0, 36)
  rod([0, 1.022, 1.413], [0, 1.022, 1.448], .233, '#f5e8c9', 9, 36)
  rod([0, 1.022, 1.447], [0, 1.022, 1.452], .195, '#163c3f', 0, 36)
  quad([-.041, 1.002, 1.455], [.122, 1.047, 1.455], [.052, 1.047, 1.455], [-.071, 1.003, 1.455], gold, 10)
  tri([-.105, 1.004, 1.457], [.085, 1.171, 1.457], [.028, 1.004, 1.457], gold, 10)
  tri([.10, 1.043, 1.457], [-.081, .875, 1.457], [-.034, 1.043, 1.457], gold, 10)
})
const skin = '#b3704e', shirt = '#145568'
const hands = mesh(() => {
  for (let j of [-1, 1]) {
    rod([j * .305, .89, -.312], [j * .31, 1.12, -.69], .048, skin, 0); ell(j * .31, 1.13, -.69, .064, .054, .065, skin)
  }
})
const rearLights = mesh(() => { for (let j of [-1, 1]) box(j * .488, .757, 1.286, .126, .09, .014, '#ff2a18', 10) })
const under = mesh(() => { disk(0, 0, 0, .62, '#29302f', 11, 30, 1.23) })
const packMesh = mesh(() => {
  let k = '#ffd02c'
  box(0, 0, 0, .56, .79, .24, '#124445', 9)
  for (let i of [-1, 1]) {
    box(i * .291, 0, 0, .055, .83, .263, k, 10); box(0, i * .4, 0, .609, .05, .26, k, 10); box(0, .462, 0, .222, .09, .158, k, 10)
    tri([-.183, -.028, i * .127], [.096, .309, i * .127], [.023, -.028, i * .127], k, 10)
    tri([-.107, -.31, i * .127], [.178, .045, i * .127], [-.018, .045, i * .127], k, 10)
  }
})
const pickupRing = mesh(() => oval(0, 0, 1.05, 1.05, .112, gold, 0, 40))
const waypoint = mesh(() => { oval(0, 0, 3.9, 3.9, .16, '#43efc0', 0, 48); oval(0, 0, 3.44, 3.44, .09, white, 0, 48) })
// Articulated pedestrians follow clear stretches of pavement. Their phase is tied to stride length.
const walkingRoutes = sidewalkers.filter(s => {
  const { lo, hi, L } = s
  for (let i = 0; i <= L; i += 1.35) {
    let x = mix(lo[0], hi[0], i / L), z = mix(lo[1], hi[1], i / L)
    if (blocked(x, z, .46) || surface(x, z) !== 1) return false
  }
  return true
})
// Campus dogs • dimensions in metres. Faces point down local -Z, as on the rickshaw.
// Geometry is shared by coat. No random calls or advancing state in the mirror pass.
const dogCoats = [
  ['#cd823c', '#774124', '#e93524', '#fff0d2'],
  ['#eba957', '#a96728', '#147fce', '#ffedbf'],
  ['#734530', '#382621', '#ffb92c', '#fce9c9'],
  ['#f8e3bd', '#c48954', '#df3824', '#fff3e0'],
  ['#322c2b', '#201e22', '#05bcb0', '#e7a259']
]
const dogShadow = mesh(() => {
  disk(0, 0, 0, .228, '#665543', 11, 16, .478)
  disk(0, .003, -.025, .15, '#403831', 11, 14, .343)
})
const dogRigs = dogCoats.map(([fur, tips, collar, bib]) => {
  const dark = '#201b19', light = '#fff6e5'
  // A sitting dog carries its weight on folded haunches.
  const torso = sit => mesh(() => {
    if (sit) {
      ell(0, .2, .115, .181, .177, .223, fur)
      tube([0, .213, .116], [0, .423, -.155], .17, fur, 0, 10, .156)
      for (const s of [-1, 1]) {
        ell(s*.127, .138, .086, .088, .137, .157, fur, 0, 8, 6)
        ell(s*.156, .037, -.046, .052, .036, .101, bib, 0, 7, 5)
      }
    } else {
      ell(0, .45, .014, .145, .148, .349, fur, 0, 12, 8)
      ell(0, .443, .225, .149, .14, .158, fur)
    }
    ell(0, .437, -.179, .157, .19, .202, fur)
    ell(0, .436, -.285, .106, .163, .119, bib)
    tube([0, .457, -.212], [0, .652, -.325], .14, fur, 0, 10, .108)
    tube([0, .566, -.275], [0, .61, -.302], .134, collar, 0, 12, .13)
    ell(0, .49, -.411, .032, .039, .01, '#ffce4d', 8, 8, 5)
  })
  const head = mesh(() => {
    ell(0, .056, -.05, .132, .132, .15, fur, 0, 13, 9)
    for (const s of [-1,1]) {
      const a = [s*.04,.144,-.112], b = [s*.141,.076,-.061]
      const c = [s*.149,.282,-.018], d = [s*.072,.119,.027]
      for (const face of [[a,b,c],[a,c,d],[c,b,d],[b,a,d]]) tri(...face,tips)
      tri([s*.062,.145,-.111],[s*.117,.109,-.081],[s*.129,.244,-.05],'#bf7a62')
      ell(s*.069, .08, -.175, .021, .022, .017, dark, 0, 7, 5)
      ell(s*.067, .087, -.19, .006, .006, .004, light, 0, 5, 4)
      ell(s*.074, .114, -.152, .027, .012, .017, bib, 0, 6, 4)
      ell(s*.07, .013, -.142, .049, .044, .048, bib, 0, 7, 5)
    }
    ell(0, .072, -.187, .022, .071, .016, bib, 0, 7, 5)
    tube([0,.017,-.148],[0,-.004,-.287],.075,bib,0,10,.046)
    ell(0, .012, -.286, .044, .033, .026, dark, 0, 8, 5)
    ell(0, -.044, -.235, .05, .016, .056, dark, 0, 8, 5)
    ell(0, -.064, -.256, .026, .039, .013, '#de796b', 0, 7, 5)
  })
  const leg = rear => mesh(() => {
    const knee = rear ? -.046 : .012, ankle = rear ? .049 : .012
    tube([0,0,0],[0,-.163,knee],rear ? .077 : .055,fur,0,7,.044)
    tube([0,-.156,knee],[0,-.266,ankle],.045,fur,0,7,.029)
    tube([0,-.262,ankle],[0,-.367,0],.032,bib,0,7,.027)
    ell(0,-.371,-.022,.046,.033,.067,bib,0,8,5)
  })
  const tail = mesh(() => {
    tube([0,0,0],[0,.117,.155],.045,fur,0,7,.034)
    tube([0,.115,.155],[0,.261,.139],.035,fur,0,7,.026)
    tube([0,.258,.14],[0,.317,.035],.027,bib,0,7,.013)
  })
  return { body:torso(false), sit:torso(true), head, front:leg(false), rear:leg(true), tail }
})
const dogHut = viewsAt.get(105), hutPoint = localFace(dogHut).point
// Keep the road arrival for waypoint guidance. Free roam looks directly into the entrance.
{
  const [x,z] = hutPoint(0,17.7), yaw = angle(dogHut.orient + PI)
  if (fitsCar(x,z,yaw,.28)) targets[56].freeRoam = { x,z,yaw }
}
// Keep the central aisle free. The pairs on the grass, at the entrance
// and under the canopy occupy separate patches clear of posts and chairs.
function hutDog(u, v, rig, ph, facing, rx = 0, rz = 0, sitting = false) {
  const [cx, cz] = hutPoint(u, v)
  return { cx, cz, hut:true, u, v, rig, ph, facing, rx, rz, sitting, sp:.62 + rig*.053 }
}
const campusDogs = [
  hutDog(-2.64, 11.68, 0, .3, .41, 0, 0, true),
  hutDog(2.84, 12.42, 3, 2.7, -.75),
  hutDog(-5.96, 12.97, 1, 1.3, 0, 1.62, .98),
  hutDog(5.51, 12.12, 4, 4.9, 0, 1.15, .84),
  hutDog(-2.27, 5.82, 3, 4.1, 0, .96, 1.22),
  hutDog(2.46, 7.34, 2, 1.6, -.52, 0, 0, true),
  // Lawn centres allow a clear 3 m radius around each orbit.
  { cx:-483.91, cz:153.79, rig:0, sp:.44, ph:.6 }, // H4
  { cx:-486.91, cz:143.79, rig:3, sp:.36, ph:2.9 },
  { cx:-512.80, cz:69.63, rig:1, sp:.48, ph:1.1 }, // H5
  { cx:-515.80, cz:62.63, rig:4, sp:.40, ph:4 },
  { cx:-376.38, cz:102.97, rig:2, sp:.39, ph:2.2 }, // H2
  { cx:-475.24, cz:134.43, rig:0, sp:.42, ph:3.7 }, // H3
  { cx:-525.50, cz:15.91, rig:1, sp:.37, ph:.9 },   // H6
  { cx:-499.80, cz:-65.89, rig:3, sp:.35, ph:5.1 }, // H7
  { cx:-622.64, cz:-41.77, rig:4, sp:.45, ph:1.5 }, // H8
  { cx:-218.55, cz:49.72, rig:2, sp:.38, ph:4.4 },  // H1
]
function dogMotion(d, tm) {
  if (d.hut && !d.rx) return { x:d.cx, z:d.cz, yaw:dogHut.orient + d.facing, gait:0, phase:0 }
  // Slow down through a sniff. Pose, stride and travel all use the same clock.
  const beat = tm * .79 + d.ph
  const clock = tm - .93 * S(beat) / .79
  const rate = 1 - .93 * C(beat)
  if (d.hut) {
    const a = clock*d.sp + d.ph
    const [x,z] = hutPoint(d.u + d.rx * S(a), d.v + d.rz * C(a))
    const heading = Math.atan2(d.rx*C(a), -d.rz*S(a))
    return { x, z, yaw:dogHut.orient + heading, gait:Math.min(1, rate*.66), phase:a*Math.round(4*(d.rx + d.rz)) }
  }
  const a = clock*d.sp + d.ph, b = 2*a + d.ph
  const x = d.cx + 1.79*S(a), z = d.cz + 1.04*C(a) + .32*S(b)
  const vx = 1.79*C(a), vz = -1.04*S(a) + .64*C(b)
  return { x,z,yaw:Math.atan2(vx,-vz),gait:Math.min(1,rate*.7),phase:12*a }
}
function drawDogs(tm,ref){drawDogLife(tm,ref)}
// Campus Life • procedural student models. A shared set of buffers, never regenerated during play.
const life={focus:null,nextAction:0,avatar:read('life.avatar',0)===1?1:0,turn:0,preview:0,trip:null,act:null,dialog:null,
  dog:null,throw:null,game:null,enter:null,sinceHorn:-20,match:null,store:null,hint:'',clock:0}
const footShade=mesh(()=>disk(0,0,0,.258,'#5c4a3e',11,18,.233))
// Smooth ellipsoids, and tapering, swept tufts with an elliptical cross section.
function surfaceGrid(N,M,sample,colour){
  const ink=rgb(colour)
  let row=Array.from({length:N},(_,j)=>sample(j*TAU/N,0))
  const emit=q=>push(q[0],q[1],ink,0,0,0)
  for(let i=1;i<=M;i++){
    const next=Array.from({length:N},(_,j)=>sample(j*TAU/N,i/M))
    for(let k=0;k<N;k++){
      const l=(k+1)%N
      emit(row[k]);emit(row[l]);emit(next[l]);emit(row[k]);emit(next[l]);emit(next[k])
    }
    row=next
  }
}
function soft(x,y,z,w,h,d,k,n=10,m=6,jaw=0){
  surfaceGrid(n,m,(a,t)=>{
    const b=PI*(t-.5),v=S(b),u=S(a)*C(b),r=C(a)*C(b)
    return [[x+w*u*(1+jaw*v),y+h*v,z+d*r+jaw*.08*v],uni([u/w,(v-jaw*.34)/h,r/d])]
  },k)
}
function lock3(A,B,D,w,h,k,n=7){
  surfaceGrid(n,8,(a,t)=>{
    const p=A.map((v,j)=>v*(1-t)**2+2*t*(1-t)*B[j]+t*t*D[j])
    const dir=uni(add(mul(sub(B,A),1-t),mul(sub(D,B),t))),u=uni(cross(dir,[0,0,1])),v=cross(dir,u)
    const radius=Math.pow(Math.max(0,S(PI*t)),.57)*(1.22-.55*t)
    const norm=add(mul(u,C(a)),mul(v,S(a)))
    return [add(p,mul(add(mul(u,C(a)*w),mul(v,S(a)*h)),radius)),uni(add(norm,mul(dir,-.52*C(PI*t))))]
  },k)
}
function chain3(points,r,k,segments=6){
  for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,k,0,segments,r,false)
}
const styles270=[
  // skin, hair, highlights, main fabric, sleeves, trousers, bag, shoes, cut, glasses
  ['#bd7751','#251416','#492c22','#ff9823','#222e48','#32425b','#283749','#a53c2c',0,1],
  ['#c5835d','#291823','#552b33','#157d80','#eddfc3','#283c55','#913d39','#fff0cd',1,1],
  ['#805139','#1d1517','#301f1c','#3761a8','#ece1cb','#394152','#754c38','#f7eadd',2,1],
  ['#bc794f','#2e1920','#47232b','#bd4f62','#972945','#45596d','#254356','#ffe8c8',3,0],
  ['#cd875d','#321f19','#573225','#ecb432','#fff0db','#79573e','#34425f','#563226',0,0],
  ['#955d3d','#140f18','#38242a','#6e4b95','#9574b2','#243249','#906531','#f7efe3',1,0],
  ['#a56344','#191415','#412c25','#1b8067','#196055','#433942','#2d4855','#aa5134',2,0],
  ['#d38d6b','#3f2423','#633436','#d65a3a','#f4caa7','#385677','#5d3846','#272234',3,1]
]
function studentKit([skin,hair,streak,shirt,sleeve,pants,bag,shoe,cut,specs],idx){
  const female=cut%2===1, ink='#16131b',white='#fff8ec',cuff='#e1d5b9'
  const pts=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n))
  const head=mesh(()=>{
    soft(0,0,0,.199,.221,.188,skin,24,16,.134)
    if(idx===10||idx===15||idx===12){
      const hat=idx===10?'#22344c':idx===12?'#fff9ef':'#f6b038'
      soft(0,.191,0,.244,.146,.246,hat,14,8)
      soft(0,.171,-.194,.196,.017,.139,hat,14,6)
    }
    soft(0,-.045,-.181,.025,.019,.025,skin,12,7)
    for(const s of [-1,1]){
      soft(.193*s,-.018,.006,.041,.056,.034,skin)
      soft(.206*s,-.018,-.019,.017,.031,.009,'#9f5140',8)
      if(female)soft(s*.209,-.063,-.006,.012,.012,.011,'#f5b34a',8,5)
      const brow=t=>[s*(.029+.097*t),.065+.014*S(PI*t)-t*.01,-.18+.038*t]
      chain3(pts(7,brow),female?.008:.012,hair,7)
      for(let j of [0,1])soft(...brow(j),.009,.009,.009,hair,6,4)
      if(specs){
        chain3(pts(22,t=>[s*(.079+.071*C(t*TAU)),.001+.064*S(t*TAU),-.208+.018*C(t*TAU)]),.0058,ink)
        chain3([[s*.15,.009,-.188],[s*.201,.02,-.049],[s*.197,.01,.032]],.006,ink)
      }
    }
    if(specs)tube([-.013,.005,-.222],[.013,.005,-.222],.004,ink)
    // Fringe, hairline, shaped locks and a swept-back ponytail with a tie.
    soft(0,.108,.018,.21,.149,.188,hair,18,10)
    soft(0,.028,.102,.202,.19,.127,hair,16,10)
    for(let s of [-1,1])soft(.174*s,.067,.004,.034,.1,.107,hair,9,7)
    if(cut===2){
      for(let i=0;i<24;i++){
        const a=i*2.399,rad=.182*Math.sqrt(i/24)
        soft(C(a)*rad,.227-.112*i/24+.01*S(a*3),S(a)*rad,.065,.061,.068,i%4?hair:streak,7,5)
      }
    }else if(!female){
      for(let j=0;j<6;j++){
        const z=-.1+j*.045
        lock3([-.167,.109,z],[.035,.351+j*.004,z-.099],[.225-j*.018,.189,z+.032],.062,.071,j%2?streak:hair,9)
      }
      lock3([-.143,.192,-.073],[-.019,.066,-.236],[.138,.195,-.14],.041,.052,streak)
      lock3([-.074,.216,-.112],[-.188,.187,-.189],[-.219,.06,-.041],.05,.049,hair)
    }else{
      for(let s of [-1,1]){
        soft(.162*s,-.018,.127,.077,.211,.106,hair,12,8)
        for(let j=0;j<4;j++){
          lock3([.041,.237-j*.018,-.06],[s*(.161+j*.007),.219-j*.035,-.171+j*.006],[s*(.206-j*.004),-.01-j*.023,-.077+j*.013],.055,.051,j===1?streak:hair)
          if(cut===3)lock3([s*.156,.114,.085],[s*.246,-.115,.067],[s*(.252-.03*j),-.255,.029+j*.032],.057,.069,j%2?streak:hair)
        }
      }
      lock3([.072,.212,-.092],[.004,.117,-.189],[-.176,.064,-.116],.057,.04,hair)
      if(cut===1){
        soft(0,.137,.208,.083,.079,.072,shirt)
        for(let s of [-1,1])lock3([0,.168,.197],[s*.092,.093,.326],[s*.054,-.249,.284],.079,.092,s<0?streak:hair,10)
      }
    }
  })
  const eyes=mesh(()=>{
    for(let s of [-1,1]){
      soft(.076*s,0,-.167,.047,.044,.026,white,14,8)
      soft(.074*s,0,-.189,.029,.033,.009,'#69371e',12,8)
      soft(.073*s,0,-.196,.02,.025,.006,ink,12,6)
      soft(.073*s-.008,.013,-.202,.0076,.0078,.0028,'#ffffff',7,4)
      soft(.073*s+.009,-.011,-.202,.003,.003,.002,white,6,4)
      chain3(pts(10,t=>[s*(.076+.045*C(PI*t)),.042*S(PI*t),-.174+.019*C(PI*t)]),female?.0047:.0033,hair)
    }
  })
  const smile=mesh(()=>{
    const v=(x,y)=>[x,y,-.174+2.92*x*x]
    for(let i=0;i<12;i++){
      const a=(i-6)/6,b=(i-5)/6, p=(q,h)=>v(.064*q,h*(1-q*q)+.017*q*q)
      quad(p(a,.003),p(b,.003),p(b,-.024),p(a,-.024),'#562623',0,1,1,[0,0,-1])
      if(i>0&&i<11)quad(...[p(a,.002),p(b,.002),p(b,-.009),p(a,-.009)].map(([x,y,z])=>[x,y,z-.002]),white,0,1,1,[0,0,-1])
    }
  })
  const torso=mesh(()=>{
    soft(0,.015,0,.166,.087,.108,pants)
    soft(0,.21,0,female?.173:.184,.261,.132,shirt,14,9)
    tube([0,.008,0],[0,.39,0],.146,shirt,0,14,.156)
    soft(0,.40,0,.191,.084,.141,shirt,12,6)
    tube([0,.424,0],[0,.578,0],.068,skin,0,10)
    soft(0,.405,.096,.194,.11,.131,shirt)
    box(0,.213,-.155,.009,.411,.011,cuff)
    for(let s of [-1,1]){
      lock3([s*.121,.471,.089],[s*.204,.479,-.119],[0,.394,-.165],.039,.035,shirt)
      tube([s*.056,.423,-.153],[s*.046,.296,-.155],.0045,white)
      box(s*.046,.292,-.156,.009,.021,.01,ink)
      tube([s*.041,.184,-.146],[s*.133,.123,-.092],.006,cuff)
    }
    box(.073,.261,-.142,.055,.023,.009,'#fff3da')
    box(.073,.26,-.148,.036,.007,.004,shirt)
    if(idx===10||idx===11)box(.076,.312,-.145,.068,.052,.015,'#e7e1ba')
    if(idx===15)for(let y of [.165,.251])box(0,y,0,.335,.032,.279,'#fbef92')
    if(idx===12||idx===13){box(0,.157,-.143,.221,.386,.028,idx===12?'#345867':'#fbdbb1');box(0,.103,-.165,.139,.081,.014,shirt)}
  })
  const pack=mesh(()=>{
    soft(0,.232,.194,.166,.238,.106,bag,14,9)
    soft(0,.141,.257,.146,.118,.067,bag)
    for(let s of [-1,1]){
      chain3([[s*.105,.34,.19],[s*.14,.478,.014],[s*.128,.437,-.116],[s*.148,.239,-.093],[s*.13,.062,.171]],.023,bag)
      box(s*.144,.27,-.126,.046,.02,.012,cuff)
    }
    box(0,.202,.307,.183,.008,.01,cuff);box(.078,.18,.314,.01,.038,.009,white)
    box(0,.319,.288,.077,.04,.016,shirt)
    box(0,.319,.297,.037,.008,.006,white)
  })
  function limb(length,rad1,rad2,col,hand=false){
    return mesh(()=>{
      tube([0,0,0],[0,-length,0],rad1,col,0,10,rad2)
      soft(0,0,0,rad1,rad1*.94,rad1,col,9,5)
      soft(0,-length,0,rad2,rad2*.65,rad2,col,9,5)
      if(hand){
        tube([0,-length+.047,0],[0,-length+.009,0],rad2+.005,shirt)
        soft(0,-length-.041,-.006,.034,.055,.049,skin,10,7)
        soft(.003,-length-.044,-.048,.022,.034,.022,skin,7,5)
        for(let j=0;j<4;j++){
          const z=-.039+j*.022,reach=[.036,.041,.037,.028][j]
          soft(0,-length-.078,z,.017,reach,.0125,skin,7,5)
        }
      }
    })
  }
  const foot=mesh(()=>{
    tube([0,.068,0],[0,.013,0],.063,cuff,0,10,.062)
    soft(0,-.009,-.043,.071,.067,.138,shoe)
    soft(0,-.05,-.048,.074,.03,.143,white)
    for(let i=0;i<3;i++)box(0,.044-i*.005,-.05-i*.025,.085,.009,.008,cuff)
  })
  const light=mesh(()=>{
    tube([0,0,0],[0,.43,0],.145,shirt,0,7,.184)
    ell(0,.648,0,.184,.215,.184,skin,0,8,6)
    ell(0,.775,.015,.207,.128,.211,hair,0,8,5)
    ell(0,.639,.114,.191,.189,.107,hair,0,7,4)
    if(female)ell(0,.531,.181,.146,.17,.09,hair,0,7,4)

  })
  const farleg=mesh(()=>{tube([0,.036,0],[0,-.755,0],.079,pants,0,6,.051);ell(0,-.745,-.036,.069,.062,.122,shoe,0,6,4)})
  const fararm=mesh(()=>{tube([0,.036,0],[0,-.514,-.043],.061,sleeve,0,6,.039);ell(0,-.547,-.05,.038,.065,.045,skin,0,6,4)})
  return {head,eyes,smile,torso,pack,upper:limb(.253,.077,.057,sleeve),arm:limb(.231,.06,.046,sleeve,true),
    thigh:limb(.397,.089,.066,pants),calf:limb(.37,.069,.052,pants),foot,light,farleg,fararm}
}
const roles271=['Student','Student','Student','Student','Student','Student','Student','Student',
  'Faculty','Faculty','Security','Staff','Canteen worker','Vendor','Driver','Maintenance','Visiting parent','Visiting parent','Local resident','Local resident']
const clothes271=[
  ['#588391','#d3e6e5','#303843'],['#81455a','#eda197','#39263b'],['#434e65','#5c708c','#252f44'],
  ['#a49d8b','#bdbaa4','#39444b'],['#f7f0d7','#fff4e6','#35434c'],['#498b6e','#84c799','#57443d'],
  ['#c6a266','#e9d494','#4c4646'],['#ee872f','#314454','#344258'],['#475489','#6a86ae','#393c4a'],
  ['#946785','#d28da4','#4e3340'],['#538582','#d0e3cd','#63544d'],['#7a665b','#d1b9a3','#393840']]
for(const [j,[shirt,sleeve,pants]] of clothes271.entries()){
  const q=styles270[(j*3+1)%8].slice()
  if([0,1,8,9,11].includes(j)){q[1]=j%2?'#544540':'#504d50';q[2]=j===11?'#cdc4af':'#a39991'}
  q[3]=shirt;q[4]=sleeve;q[5]=pants;q[8]=[2,3,0,1,1,2,2,0,0,3,1,2][j];q[9]=[0,1,3,8,10,11].includes(j)
  styles270.push(q)
}
const kits=styles270.map(studentKit)
const readerBook=mesh(()=>{
  box(0,0,0,.267,.032,.19,'#92431b')
  box(0,.017,0,.254,.015,.177,'#faeed3')
  box(0,.028,0,.004,.003,.177,'#bfb4aa')
  for(let i=0;i<6;i++)for(let s of [-1,1])box(s*.063,.026,i*.019-.064,.096,.002,.003,'#877963')
})
const studentPhone=mesh(()=>{box(0,0,0,.075,.014,.134,'#19202b');box(0,.008,0,.063,.002,.118,'#c2ebf2',13)})
const treatMesh=mesh(()=>{tube([0,0,0],[0,.023,0],.068,'#c77429',0,9);for(let i=0;i<4;i++)box(.031*C(i*2),.022,.031*S(i*2),.012,.009,.012,'#703c25')})

finishAtlas()
function rickshaw271(car, tm, inside = false, hideDriver = false) {
  const { x, z, yaw, lean, spin, bounce, steer } = car
  const height = groundY(x, z), sy = S(yaw), cy = C(yaw), f = groundY(x + sy, z - cy), b = groundY(x - sy, z + cy)
  const bank = Math.atan(grade(x, z, yaw + PI / 2, .65)), tilt = Math.atan((f - b) / 2), y = height + .066 + bounce
  let tr = pose(x, y, z, yaw, tilt, lean + bank)
  const th = carThemes[paintIdx] || carThemes[0]
  gl.uniform1f(mat.uPaintMode, 1.0)
  gl.uniform3fv(mat.uBodyTint, th.body)
  gl.uniform3fv(mat.uAccentTint, th.accent)
  draw(bodyMesh, tr)
  gl.uniform1f(mat.uPaintMode, 0.0)
  draw(spare); if (car.braking) draw(rearLights)
  if (!hideDriver && inside) draw(hands)
  else if (!hideDriver) passengerRig(tr,yaw,tm,life.avatar,true)
  if (!hideDriver && started && ((mode===2 && passenger) || life.trip?.aboard)) passengerRig(tr,yaw,tm,life.trip?.npc.style ?? (stopIndex%6+2),false)
  for (let [wx, wz] of [[0, -1.09], [-.544, .821], [.544, .821]]) {
    const a = local(tr, [wx, 0, wz])
    draw(wheelMesh, pose(a[0], groundY(a[0], a[2]) + .334, a[2], yaw + (wx === 0 ? steer : 0), -spin))
  }
}

// ==================== BHOURI 2.0: PARTICLES, FIREFLIES, TRAFFIC & BIRDS ====================
const particles = []
function spawnParticle(x, y, z, vx, vy, vz, life, size, r, g, b, a = 0.85) {
  if (particles.length >= graphics.particles) return
  particles.push({ x, y, z, vx, vy, vz, life, maxLife: life, size, r, g, b, a })
}
function burstParticles(x, y, z, n, r, g, b, spd = 3.2, size = 0.35) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, s = (0.35 + Math.random() * 0.65) * spd
    spawnParticle(x, y, z, C(a) * s, 0.9 + Math.random() * 2.4, S(a) * s, 0.45 + Math.random() * 0.45, size, r, g, b, 0.95)
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.life -= dt
    if (p.life <= 0) { particles.splice(i, 1); continue }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt
    p.vy -= 1.4 * dt
  }
}

// Floating golden fireflies around Niralaya Lake, Satyavatika & LHC Lawn
const fireflies = []
for (let i = 0; i < 42; i++) {
  const zone = i % 3
  const base = zone === 0 ? [-746, -68] : zone === 1 ? [D(405, 240)[0], D(405, 240)[1]] : [quadOrigin[0] - 60, quadOrigin[1] - 18]
  fireflies.push({ bx: base[0] + (Math.random() - 0.5) * 70, bz: base[1] + (Math.random() - 0.5) * 60, ph: Math.random() * TAU, sp: 0.4 + Math.random() * 0.6 })
}

// Soaring campus birds over Niralaya, Flag Circle & Cricket Ground
const birdMesh = mesh(() => {
  tri([0, 0, -.25], [-.75, .14, .18], [0, 0, .20], '#1f282c', 0)
  tri([0, 0, -.25], [0, 0, .20], [.75, .14, .18], '#2b363b', 0)
})
const birds = []
for (let i = 0; i < 16; i++) {
  const hub = i < 6 ? [-748, -68] : i < 11 ? flagCentre : D(639, 321)
  birds.push({ cx: hub[0], cz: hub[1], rad: 28 + (i % 5) * 14, h: 28 + (i % 4) * 7, spd: 0.20 + (i % 3) * 0.06, ph: i * 1.17 })
}
function drawBirds(tm) {
  for (const b of birds) {
    const a = tm * b.spd + b.ph
    const x = b.cx + C(a) * b.rad, z = b.cz + S(a) * b.rad
    const y = terrainAt(b.cx, b.cz) + b.h + S(tm * 1.8 + b.ph) * 1.6
    if(!inView(x,y,z,2,2,2))continue
    const yaw = Math.atan2(-S(a), -C(a))
    draw(birdMesh, pose(x, y, z, yaw, 0, 0.22 * S(tm * 6.5 + b.ph)))
  }
  drawRomance(tm)
}

// ---- Romantic "my best seat" 3D flapping lovebirds & 64 swirling flower petals ----
const loveBirdBody = mesh(() => {
  ell(0, 0, 0, .09, .075, .17, '#fff7ef', 0, 9, 6)
  ell(0, .025, -.13, .062, .058, .072, '#f5d2c8', 0, 8, 5)
  tube([0, .02, -.19], [0, .01, -.26], .018, '#f0a83e', 0, 5, .004)
  tri([0, .01, .14], [-.06, .03, .31], [.06, .03, .31], '#d9b5ac', 0)
})
const loveBirdWingL = mesh(() => {
  tri([-.04, .01, -.08], [-.34, .04, .02], [-.06, .01, .10], '#fff3eb', 0)
  tri([-.34, .04, .02], [-.48, .02, .12], [-.14, .01, .12], '#f4b6c2', 0)
})
const loveBirdWingR = mesh(() => {
  tri([.04, .01, -.08], [.06, .01, .10], [.34, .04, .02], '#fff3eb', 0)
  tri([.34, .04, .02], [.14, .01, .12], [.48, .02, .12], '#f4b6c2', 0)
})
const petalMeshes = ['#ff8fab', '#ffb3c6', '#ffe5ec', '#ffd6a5'].map(col => mesh(() => {
  tri([0, 0, -.095], [-.065, .016, .01], [0, .008, .085], col, 0)
  tri([0, 0, -.095], [0, .008, .085], [.065, .016, .01], col, 0)
}))
const romanticPetals = Array.from({ length: 64 }, (_, i) => ({
  mesh: i % petalMeshes.length,
  seed: i * 1.6180339,
  side: ((i * 73) % 100) / 100 * 24 - 12,
  dist: 1.4 + ((i * 41) % 100) / 100 * 14.5,
  hSpd: .10 + ((i * 19) % 100) / 100 * .14,
  vSpd: .06 + ((i * 29) % 100) / 100 * .09,
  swirl: .6 + ((i * 13) % 100) / 100 * 1.15,
  sc: .72 + ((i * 37) % 100) / 100 * .72
}))
const romanticFlock = Array.from({ length: 12 }, (_, i) => ({
  hero: i < 2,
  sideOffset: i === 0 ? -.42 : i === 1 ? .42 : ((i * 31) % 10 - 5) * .6,
  dist: i < 2 ? 7.2 : 9.5 + (i % 5) * 3.1,
  ampX: i < 2 ? 4.8 : 6.5 + (i % 4) * 2.4,
  ampZ: i < 2 ? 2.6 : 3.2 + (i % 3) * 1.6,
  hBase: i < 2 ? 2.65 : 3.6 + (i % 4) * 1.15,
  spd: i < 2 ? .52 : .34 + (i % 4) * .06,
  ph: i < 2 ? (i === 0 ? 0 : -.16) : i * .79,
  flap: i < 2 ? 8.2 : 6.4 + (i % 3) * 1.4,
  sc: i < 2 ? 1.25 : .92 + (i % 3) * .22
}))
function scaleMat(tr, s) {
  const m = tr.slice()
  for (let i = 0; i < 3; i++) { m[i] *= s; m[4 + i] *= s; m[8 + i] *= s }
  return m
}
function syncRomanceFx() {
  const el = $('romanceFx')
  if (!el) return
  el.style.opacity = romanceMix.toFixed(3)
  el.classList.toggle('active', romanceMix > 0.05)
}
function playRomanceChime() {
  // Soft dreamy ascending harp arpeggio (Cmaj9) when relaxing on "my best seat"
  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66]
  notes.forEach((f, idx) => {
    setTimeout(() => { fx(f, f * 1.004, .58, .022, 'sine') }, idx * 145)
  })
}
function drawRomance(tm) {
  if (romanceMix < 0.01 || !bestSeat) return
  const fx = S(bestSeat.yaw), fz = -C(bestSeat.yaw)
  const rx = C(bestSeat.yaw), rz = S(bestSeat.yaw)
  const baseX = bestSeat.x, baseY = bestSeat.y, baseZ = bestSeat.z
  // 1) Flapping lovebirds & graceful soaring companion flock over the terraced lawn!
  for (const b of romanticFlock) {
    const a = tm * b.spd + b.ph
    const ox = S(a) * b.ampX + b.sideOffset
    const oz = b.dist + S(a * 2) * b.ampZ
    const lift = (1 - romanceMix) * -2.2
    const x = baseX + fx * oz + rx * ox
    const z = baseZ + fz * oz + rz * ox
    const y = baseY + b.hBase + S(a * 2 + .6) * .78 + lift
    const dx = C(a) * b.ampX * b.spd, dz = C(a * 2) * 2 * b.ampZ * b.spd
    const vx = fx * dz + rx * dx, vz = fz * dz + rz * dx
    const yaw = Math.atan2(vx, -vz)
    const bank = clamp(-dx * .045, -.38, .38)
    const bScale = b.sc * mix(.25, 1, romanceMix)
    const bodyTr = scaleMat(pose(x, y, z, yaw, S(a * 2 + .6) * -.12, bank), bScale)
    const flap = S(tm * b.flap + b.ph * 5) * .62 + .18
    draw(loveBirdBody, bodyTr)
    draw(loveBirdWingL, scaleMat(pose(x, y, z, yaw, 0, bank + flap), bScale))
    draw(loveBirdWingR, scaleMat(pose(x, y, z, yaw, 0, bank - flap), bScale))
  }
  // 2) 64 3D swirling flower petals tumbling across the breeze!
  for (const p of romanticPetals) {
    const t = tm * p.hSpd + p.seed
    const cyc = (t % 1 + 1) % 1
    const forward = 1.1 + ((tm * p.vSpd * 1.4 + p.seed * 3.1) % 1) * 14.5
    const across = ((p.side + cyc * 24 + 12) % 24) - 12 + S(tm * p.swirl + p.seed) * 1.1
    const height = 5.4 - (((tm * p.vSpd * 1.85 + p.seed * 2.3) % 1) * 5.05) + C(tm * p.swirl * 1.2 + p.seed) * .35
    const px = baseX + fx * forward + rx * across
    const pz = baseZ + fz * forward + rz * across
    const py = baseY + Math.max(.22, height)
    const sc = p.sc * 1.18 * romanceMix
    if (sc < .08) continue
    const pTr = scaleMat(pose(px, py, pz, tm * 1.3 + p.seed, tm * 1.85 + p.seed * 2, tm * 2.1 + p.seed), sc)
    draw(petalMeshes[p.mesh], pTr)
  }
}

// AI Campus Shuttles & Cars gliding along real geo road loops!
const aiBodyMesh = mesh(() => {
  box(0, .52, 0, 1.56, .52, 3.25, '#f2efe4', 9)
  box(0, .98, -.05, 1.44, .48, 1.88, '#2d4552', 9)
  box(0, 1.24, -.05, 1.38, .08, 1.65, '#f7f5eb', 9)
  for (const s of [-1, 1]) {
    box(s * .52, .56, -1.63, .30, .14, .06, '#fff4cf', 13)
    box(s * .52, .56, 1.63, .30, .14, .06, '#ff2e22', 13)
    for (const z of [-1.05, 1.05]) rod([s * .74, .28, z], [s * .84, .28, z], .28, '#1b2024', 0, 14)
  }
})
const aiRoutesRaw = [
  [[1803, 447], [1610, 489], [1442, 413], [1345, 365], [1252, 355], [1131, 364], [1038, 376], [900, 330], [743, 305], [600, 360], [566, 324], [586, 259], [704, 262], [879, 251], [1046, 344], [1345, 365], [1610, 489]],
  [[1285, 445], [1252, 417], [1252, 355], [1255, 251], [1157, 195], [1023, 139], [917, 173], [859, 307], [1013, 321], [1112, 394], [1252, 417]],
  [[1541, 551], [1629, 581], [1717, 553], [1612, 490], [1490, 533]],
  [[687, 467], [602, 527], [481, 422], [488, 273], [586, 259], [686, 392]]
]
const traffic = []
let trafficRegistry271=null
function initTraffic() {
  if(trafficRegistry271){traffic.splice(0,traffic.length,...trafficRegistry271);nextScan271=0;return}
  const tints = [[0.92, 0.94, 0.96], [0.22, 0.56, 0.86], [0.95, 0.72, 0.18], [0.78, 0.25, 0.22], [0.18, 0.68, 0.54], [0.46, 0.52, 0.58]]
  for (let ri = 0; ri < aiRoutesRaw.length; ri++) {
    const pts = aiRoutesRaw[ri]
    // Expand into road-snapped polyline
    const routePts = []
    for (let i = 0; i < pts.length; i++) {
      const p0 = locate(...pts[i], true, 0.8)
      const p1 = locate(...pts[(i + 1) % pts.length], true, 0.8)
      if (!p0 || !p1) { routePts.length = 0; break }
      const seg = pathTo(p0, p1, true)
      if (!seg.length) { routePts.length = 0; break }
      for (let j = 0; j < seg.length - 1; j++) {
        if (!routePts.length || dist(routePts[routePts.length - 1], seg[j]) > 2.5) routePts.push({ x: seg[j].x, z: seg[j].z })
      }
    }
    if (routePts.length < 4) continue
    const count = ri === 0 ? 3 : 2
    for (let c = 0; c < count; c++) {
      const startIdx = Math.floor((c+.17) * routePts.length / count)
      const p = routePts[startIdx]
      traffic.push({
        route: routePts,
        idx: startIdx,
        x: p.x, z: p.z, yaw: 0,
        speed: 5.5 + (c % 2) * 1.4,
        baseSpeed: 5.5 + (c % 2) * 1.4,
        tint: tints[(ri * 2 + c) % tints.length],
        lane: c % 2 === 0 ? 1 : -1,
        hornWait: 0,
      })
    }
  }
}
initTraffic()

// Collect all additive glow halos (Street lamps, globes, floodlights, car lights, batteries, fireflies, particles)
function renderAllGlows(cam, tm) {
  resetGlows()
  const tp = todParams[tod]
  const gAmt = clamp(tp.evening * 0.68 + tp.night * 1.08 + tp.golden * 0.18, 0, 1.15)
  // 1) Street lights & globes & stadium floodlights
  if (gAmt > 0.05) {
    const maxD = phase === 'tour' ? 280 : (aerial ? 320 : 195)
    const maxD2 = maxD * maxD
    for (let i = 0; i < allLights.length; i++) {
      const l = allLights[i]
      const dx = l.x - cam.eye[0], dz = l.z - cam.eye[2]
      if (dx * dx + dz * dz > maxD2) continue
      const f = cam.look[0] * dx + cam.look[2] * dz
      if (f < -8) continue
      addGlow(l.x, l.y, l.z, l.glowSize * (0.85 + 0.4 * gAmt), l.r, l.g, l.b, Math.min(1, 0.85 * gAmt))
    }
  }
  // 2) Player e-rickshaw headlight & taillight halos
  const hl = phase === 'tour' ? 0 : effectiveHeadlights()
  const cy = groundY(car.x, car.z), fx = S(car.yaw), fz = -C(car.yaw), rx = C(car.yaw), rz = S(car.yaw)
  if (hl > 0.1 && !roadView) {
    addGlow(car.x + fx * 1.32, cy + 0.86, car.z + fz * 1.32, 1.65 + hl * 0.55, 1.0, 0.94, 0.72, Math.min(1, hl * 0.62))
  }
  if (!roadView && (car.braking || hl > 0.1) && phase !== 'tour') {
    const a = car.braking ? 0.95 : 0.45
    const sz = car.braking ? 0.95 : 0.52
    for (const s of [-1, 1]) {
      addGlow(car.x - fx * 1.31 + rx * 0.49 * s, cy + 0.81, car.z - fz * 1.31 + rz * 0.49 * s, sz, 1.0, 0.10, 0.06, a)
    }
  }
  // 3) Glowing Battery Pickups
  if (started && mode !== 1) {
    for (const p of packs) {
      if (!p.live || dist(car, p) > 130) continue
      addGlow(p.x, groundY(p.x, p.z) + 1.05 + S(tm * 2.7 + p.id) * .14, p.z, 1.85, 1.0, 0.84, 0.25, 0.42 + 0.18 * S(tm * 3 + p.id))
    }
  }
  // 4) Fireflies at Sunset / Night
  if (tp.night > 0.15 || tp.evening > 0.6) {
    const fa = clamp(tp.night * 0.95 + (tp.evening - 0.6) * 0.6, 0, 0.9)
    for (const ff of fireflies) {
      const fx0 = ff.bx + S(tm * ff.sp + ff.ph) * 4.5
      const fz0 = ff.bz + C(tm * ff.sp * 0.8 + ff.ph) * 4.5
      if (hypot(fx0 - cam.eye[0], fz0 - cam.eye[2]) > 95) continue
      const fy0 = groundY(fx0, fz0) + 1.1 + S(tm * 1.6 + ff.ph) * 0.85
      const blink = Math.max(0, S(tm * 2.9 + ff.ph * 3.1))
      addGlow(fx0, fy0, fz0, 0.42, 0.96, 1.0, 0.45, fa * blink)
    }
  }
  // 4b) Warm rose-gold & champagne sparkle motes over the lawn when relaxing on "my best seat"
  if (romanceMix > 0.02 && bestSeat) {
    const fx = S(bestSeat.yaw), fz = -C(bestSeat.yaw)
    const rx = C(bestSeat.yaw), rz = S(bestSeat.yaw)
    for (let i = 0; i < 28; i++) {
      const ph = i * 2.39996
      const fwd = 2.0 + ((i * 1.9 + tm * .25) % 15.5)
      const side = S(tm * .32 + ph) * (3.2 + (i % 5) * 1.6)
      const hgt = .55 + ((i * .47 + tm * .28) % 4.6)
      const blink = .35 + .65 * Math.pow(Math.max(0, S(tm * 1.85 + ph)), 1.4)
      const warm = i % 3 === 0 ? [1.0, .74, .84] : i % 3 === 1 ? [1.0, .89, .68] : [1.0, .94, .96]
      addGlow(bestSeat.x + fx * fwd + rx * side, bestSeat.y + hgt, bestSeat.z + fz * fwd + rz * side, .42 + (i % 3) * .16, warm[0], warm[1], warm[2], .58 * romanceMix * blink)
    }
  }
  // 5) Active Particles (Dust, Boost, Pickup burst, Sparks)
  for (const p of particles) {
    const k = p.life / p.maxLife
    addGlow(p.x, p.y, p.z, p.size * (0.6 + 0.8 * (1 - k)), p.r, p.g, p.b, p.a * k)
  }
  flushGlows(cam)
}

function items(car, tm, show, target) {
  if (show) for (let p of packs) {
    if (!p.live || dist(car, p) > 125) continue
    let y = groundY(p.x, p.z); draw(pickupRing, pose(p.x, y + .082, p.z))
    draw(packMesh, pose(p.x, y + 1.09 + S(tm * 2.7 + p.id) * .143, p.z, tm * 1.35))
  }
  if (target) draw(waypoint, pose(target.x, groundY(target.x, target.z) + .084, target.z))
}


