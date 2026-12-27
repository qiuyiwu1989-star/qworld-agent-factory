import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const { sin, cos, PI } = Math,
  TAU = 2 * PI
const white = 0xfffef8,
  night = 0x252954,
  navy = 0x42497a,
  concrete = 0xd6def3,
  ice = 0x64efff,
  gold = 0xffb72d,
  violet = 0x6156e9
const V = (...xyz) => new T.Vector3(...xyz)
const group = (p, x = 0, y = 0, z = 0, a = 0) => {
  let g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.y = a
  p.add(g)
  return g
}
const geos = new Map(),
  mats = new Map()
function geometry(id, fn) {
  if (!geos.has(id)) geos.set(id, fn())
  return geos.get(id)
}
function mat(c) {
  if (c.isMaterial) return c
  if (!mats.has(c)) mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.65 }))
  return mats.get(c)
}
function emit(c) {
  return new T.MeshBasicMaterial({ color: c })
}
function part(p, c, geo, x, y, z) {
  const o = new T.Mesh(geo, mat(c))
  p.add(o)
  o.position.set(x, y, z)
  o.castShadow = o.receiveShadow = true
  return o
}
function box(p, c, x, y, z, w, h, d, r = 0) {
  return part(
    p,
    c,
    geometry('b' + [w, h, d, r], () =>
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    ),
    x,
    y,
    z,
  )
}
function cyl(p, c, x, y, z, r, h, top = r, n = 20) {
  return part(
    p,
    c,
    geometry('c' + [r, h, top, n], () => new T.CylinderGeometry(top, r, h, n)),
    x,
    y,
    z,
  )
}
function oval(p, c, x, y, z, w, h, d) {
  const o = part(
    p,
    c,
    geometry('o', () => new T.SphereGeometry(1, 12, 9)),
    x,
    y,
    z,
  )
  o.scale.set(w, h, d)
  return o
}
function ribbon(p, c, curve, d, n = 40) {
  return part(p, c, new T.TubeGeometry(curve, n, d, 8, false), 0, 0, 0)
}
function tex(n, fn) {
  let e = document.createElement('canvas')
  e.width = e.height = n
  fn(e.getContext('2d'), n)
  const t = new T.CanvasTexture(e)
  t.colorSpace = T.SRGBColorSpace
  return t
}
const shadow = tex(128, (g, n) => {
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#171741e0')
  grad.addColorStop(0.43, '#23255794')
  grad.addColorStop(1, '#23255700')
  g.fillStyle = grad
  g.fillRect(0, 0, n, n)
})
function shade(p, x, y, z, w, d, opacity = 0.56) {
  const m = part(
    p,
    new T.MeshBasicMaterial({ map: shadow, transparent: true, opacity, depthWrite: false }),
    geometry('p', () => new T.PlaneGeometry(1, 1)),
    x,
    y,
    z,
  )
  m.scale.set(w, d, 1)
  m.rotation.x = -PI / 2
  m.castShadow = m.receiveShadow = false
  return m
}
export { group, tex, shade, ribbon, box, cyl, emit, V }
