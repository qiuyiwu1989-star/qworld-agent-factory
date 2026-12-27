import * as T from 'three'
import { group, tex } from './town-map.js'
import { defaults } from './form-registry.js'
import { bot } from './town-bot.js'
export function illumination(s) {
  const env = tex(512, (g, n) => {
    let grad = g.createLinearGradient(0, 0, 0, n)
    for (let [y, c] of [
      [0, '#edf5ff'],
      [0.2, '#cadeff'],
      [0.4, '#a2badf'],
      [0.57, '#67729d'],
      [1, '#c7c1d5'],
    ])
      grad.addColorStop(y, c)
    g.fillStyle = grad
    g.fillRect(0, 0, n, n)
    g.fillStyle = '#ffffff'
    for (let i = 0; i < 5; i++) g.fillRect(i * 109 + 21, 80, 64, 118)
  })
  env.mapping = T.EquirectangularReflectionMapping
  s.environment = env
  s.environmentIntensity = 0.43
  const sun = new T.DirectionalLight(0xfff3db, 1.9),
    fill = new T.DirectionalLight(0xd4eaff, 0.65),
    hemi = new T.HemisphereLight(0xf7fbff, 0xc2c2ff, 1.19)
  sun.position.set(-9, 16, 8)
  fill.position.set(8, 8, -12)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -16,
    right: 16,
    top: 16,
    bottom: -16,
    near: 0.12,
    far: 48,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00012
  sun.shadow.normalBias = 0.021
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 2.12
  s.add(sun, fill, hemi)
  return { sun, fill, hemi }
}
export function portraits(s, r, hide) {
  const cam = new T.OrthographicCamera(-0.94, 0.94, 0.94, -0.94, 0.1, 40)
  cam.position.set(1.28, 1.98, 5.55)
  cam.lookAt(0, 0.84, 0)
  let result = []
  r.setPixelRatio(1)
  r.setSize(108, 108, false)
  const g = group(s)
  for (let i = 0; i < (hide ? defaults.length : 7); i++) {
    let b = hide ? bot(g, i, defaults[i], i) : bot(g, i)
    b.rotation.y = 0.1
    r.render(s, cam)
    result.push(r.domElement.toDataURL())
    g.remove(b)
  }
  s.remove(g)
  return result
}
