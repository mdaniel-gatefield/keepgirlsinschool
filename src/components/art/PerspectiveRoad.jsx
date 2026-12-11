/**
 * A road running across the screen, seen from slightly above: the far edge is
 * the road's top, the near edge is the bottom of the box. Markings are
 * projected from a ground plane, so dashes taper towards a vanishing point and
 * grow nearer the viewer. Drawn wide (4000 units) and sliced to the box, so it
 * keeps its proportions at any width.
 */
const W = 4000
const H = 300
const CX = W / 2
// Ground depth runs from Z_NEAR (bottom of the box) to Z_FAR (top).
const Z_NEAR = 1
const Z_FAR = 2.4
const C = H / (1 / Z_NEAR - 1 / Z_FAR) // focal length that fits the road to H
const HORIZON = C / Z_FAR // distance of the horizon above the top edge

const sx = (x, z) => CX + (x * C) / z
const sy = (z) => C / z - HORIZON

const quad = (x0, x1, zNear, zFar) =>
  `M${sx(x0, zNear).toFixed(1)} ${sy(zNear).toFixed(1)}` +
  `L${sx(x1, zNear).toFixed(1)} ${sy(zNear).toFixed(1)}` +
  `L${sx(x1, zFar).toFixed(1)} ${sy(zFar).toFixed(1)}` +
  `L${sx(x0, zFar).toFixed(1)} ${sy(zFar).toFixed(1)}Z`

const band = (zNear, zFar) => quad(-20, 20, zNear, zFar)

const DASH = 0.26
const GAP = 0.17
const LANE = [1.42, 1.53] // depth of the centre line
const span = (CX * LANE[1]) / C + DASH
const dashes = []
for (let x = -span; x < span; x += DASH + GAP) dashes.push(quad(x, x + DASH, LANE[0], LANE[1]))
const DASH_PATH = dashes.join('')

export default function PerspectiveRoad({ className = '' }) {
  return (
    <svg
      className={`perspective-road ${className}`}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <rect width={W} height={H} fill="var(--ink)" />
      {/* cream edge line along the far side */}
      <path d={band(2.22, 2.3)} fill="var(--cream)" opacity="0.85" />
      <path d={DASH_PATH} fill="var(--cream)" />
      <path d={band(1.05, 1.1)} fill="var(--cream)" />
    </svg>
  )
}

