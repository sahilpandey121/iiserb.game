// Derived from the supplied campus model. Map data © OpenStreetMap contributors, ODbL 1.0.
import original from './campus.json' with { type:'json' }
function prepareWorld() {
  const geo=structuredClone(original), C=Math.cos, S=Math.sin, rad=Math.PI/180
  const projection = [C(-2 * rad), S(-2 * rad)]
  function D(x, z) { let a = (x - 988) / .82, b = (z - 328) / .82; return [a * projection[0] - b * projection[1], a * projection[1] + b * projection[0]] }
  // CAMPUS DRIVE | Campus model, desktop edition
  // Plan coordinates x east and z south in metres. The visual map and physics share these primitives.
  {
    const walk = (u, v) => [158.079 - .9509504385 * u - .3093432778 * v, 14.822 - .3093432778 * u + .9509504385 * v]
    // Align the CCD-to-Campus-avenue spur strictly collinear with the CCD tent entrance axis (u = -23.55).
    for (const [n, u, v] of [[705, -23.55, 32.8], [706, -23.55, 39.5], [710, -23.55, 55.158], [712, -23.55, 29.0], [711, -23.55, 26.8], [713, -21.2, 25.85], [714, -5.65, 24.04]]) geo.nodes[n] = walk(u, v)
    // Preserve the player's removal of the cross-court path. The remaining
    // lane runs between the fences, with a west spur to the volleyball gate.
    const courtLane = (u,v) => {
      const a = 20*rad
      const x = 743 + u*C(a) - v*S(a), z = 307 + u*S(a) + v*C(a)
      return D(x,z)
    }
    geo.nodes[684] = courtLane(11.7,35.11)
    geo.nodes[685] = courtLane(11.7,0)
    geo.nodes[731] = courtLane(-17.98,35.11)
    // Remove the unnecessary red footpath cutting straight through the Tennis & Volleyball courts
    geo.edges = geo.edges.filter(e => {
      if (e[4] !== 'Footpath') return true
      const a = geo.nodes[e[0]], b = geo.nodes[e[1]]
      const p = [Math.cos(-2 * Math.PI / 180), Math.sin(-2 * Math.PI / 180)]
      const uv = q => [988 + .82 * (q[0] * p[0] + q[1] * p[1]), 328 + .82 * (-q[0] * p[1] + q[1] * p[0])]
      const au = uv(a), bu = uv(b)
      const match = (u, x, z) => Math.hypot(u[0] - x, u[1] - z) < 3
      if (match(au, 749.4, 277.7) && match(bu, 746.0, 287.0)) return false
      if (match(au, 746.0, 287.0) && match(bu, 719.0, 348.0)) return false
      return true
    })
    geo.nodes[690] = courtLane(-8.78,35.11)
  }
  return geo
}
export const world = prepareWorld()
