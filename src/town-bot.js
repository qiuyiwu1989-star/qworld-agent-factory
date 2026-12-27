import { whale, crab } from './form-tide.js'
import { build as fox } from './form-fox.js'
import { build as rover } from './form-rover.js'
import { build as owl } from './form-owl.js'
import { rabbit, orbit, panda } from './form-family.js'
import { look, formFor } from './form-registry.js'
const constructors = [null, fox, rover, owl, rabbit, orbit, panda, whale, crab]
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const colors = [0x03afef, 0xff741e, 0x4964ee, 0x11c3a8, 0x913ff2, 0xff4d53, 0xffbd13]
const pi = Math.PI,
  cache = new Map(),
  V = (...p) => new T.Vector3(...p)
function shared(key, fn) {
  if (!cache.has(key)) cache.set(key, fn())
  return cache.get(key)
}
const enamel = (color, roughness = 0.27, clearcoat = 0.66) =>
  new T.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.065,
    clearcoat,
    clearcoatRoughness: 0.235,
  })
const graphite = new T.MeshStandardMaterial({ color: 0x18243f, roughness: 0.5, metalness: 0.12 })
const porcelain = enamel(0xf4faff, 0.27, 0.49)
const display = new T.MeshPhysicalMaterial({
  color: 0x0b1230,
  emissive: 0x050b1a,
  metalness: 0.09,
  roughness: 0.285,
  clearcoat: 0.39,
  clearcoatRoughness: 0.22,
  envMapIntensity: 0.27,
})
const frost = new T.MeshBasicMaterial({ color: 0xe1ffff, toneMapped: false })
const ice = new T.MeshBasicMaterial({ color: 0x51e6ff, toneMapped: false })
const beam = new T.MeshBasicMaterial({ color: 0x2f789d, toneMapped: false })
function part(p, geo, m, x, y, z) {
  const o = new T.Mesh(geo, m)
  o.position.set(x, y, z)
  p.add(o)
  return o
}
function group(p, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  o.position.set(x, y, z)
  p.add(o)
  return o
}
function box(p, m, x, y, z, w, h, d, r, seg = 1) {
  return part(
    p,
    shared('b' + [w, h, d, r, seg], () => new RoundedBoxGeometry(w, h, d, seg, r)),
    m,
    x,
    y,
    z,
  )
}
function oval(p, m, x, y, z, w, h = w, d = w, n = 14) {
  const o = part(
    p,
    shared('o' + n, () => new T.SphereGeometry(1, n, Math.round(n * 0.65))),
    m,
    x,
    y,
    z,
  )
  o.scale.set(w, h, d)
  return o
}
function wheel(p, m, x, y, z, r, h, axis = 'y', n = 22) {
  const o = part(
    p,
    shared('d' + [r, h, n], () => new T.CylinderGeometry(r, r, h, n)),
    m,
    x,
    y,
    z,
  )
  if (axis === 'x') o.rotation.z = pi / 2
  if (axis === 'z') o.rotation.x = pi / 2
  return o
}
function link(p, m, a, b, r) {
  const u = V(...a),
    v = V(...b),
    delta = v.clone().sub(u)
  const o = wheel(p, m, ...u.lerp(v, 0.5).toArray(), r, delta.length(), 'y', 10)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), delta.normalize())
  return o
}
// Continuous convex, softly squared display. The eye elements sit on its dome.
function panel(p, m, y, z, w, h, depth) {
  const geo = shared('p' + [w, h, depth], () => {
    const pts = [0, 0, depth],
      idx = [],
      N = 64,
      sign = (x) => Math.sign(x) * Math.sqrt(Math.abs(x))
    for (let j = 0; j < 7; j++) {
      const theta = ((j + 1) * pi) / 14,
        r = Math.sin(theta)
      for (let i = 0; i < N; i++) {
        const a = (i * 2 * pi) / N,
          ii = 1 + j * N + i,
          jj = 1 + j * N + ((i + 1) % N)
        pts.push(w * r * sign(Math.cos(a)), h * r * sign(Math.sin(a)), depth * Math.cos(theta))
        if (!j) idx.push(0, ii, jj)
        else idx.push(ii - N, ii, jj, ii - N, jj, jj - N)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  })
  return part(p, geo, m, 0, y, z)
}
// Keep pivots for walking and gestures separate and bake static details locally.
function bake(g) {
  const buckets = new Map()
  for (const o of [...g.children]) {
    if (!o.isMesh) continue
    if (!buckets.has(o.material)) buckets.set(o.material, [])
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    o.updateMatrix()
    geo.applyMatrix4(o.matrix)
    for (const k of Object.keys(geo.attributes))
      if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k)
    buckets.get(o.material).push(geo)
    g.remove(o)
  }
  for (const [m, arr] of buckets) {
    const q = part(g, arr.length === 1 ? arr[0] : mergeGeometries(arr), m, 0, 0, 0)
    q.castShadow = !m.isMeshBasicMaterial
    q.receiveShadow = !m.isMeshBasicMaterial
  }
}
export function bot(parent, index = 0, paint, style) {
  index = ((index % 7) + 7) % 7
  const member = paint === undefined && style === undefined
  const form = member ? look(index).form : formFor(style, 0)
  const tint = Number.isFinite(paint) ? paint : look(index).paint
  const coat = shared('coat:' + tint, () => enamel(tint, 0.24, 0.72))
  const root = group(parent),
    body = group(root, 0, 0.34, 0),
    head = group(body, 0, 0.696, 0.01)
  const eyes = group(head, 0, -0.04, 0.412),
    arms = [],
    legs = []
  const cargo = group(root, 0, 0.3, 0.54)
  cargo.name = 'cargo'
  root.name = 'robot-' + index
  if (!form) {
    // Helmet, inset OLED surround, headphones and a rear service panel.
    box(head, coat, 0, 0.01, -0.032, 0.917, 0.711, 0.672, 0.241, 4)
    box(head, graphite, 0, 0.001, -0.348, 0.45, 0.225, 0.05, 0.024, 2)
    box(head, coat, 0, 0.001, -0.371, 0.427, 0.202, 0.035, 0.017)
    for (let i = -1; i <= 1; i++)
      box(head, graphite, 0, 0.002 + i * 0.041, -0.389, 0.223, 0.015, 0.011, 0.005)
    panel(head, graphite, -0.033, 0.228, 0.435, 0.274, 0.192)
    panel(head, display, -0.033, 0.267, 0.419, 0.257, 0.162)
    for (const j of [-1, 1]) {
      wheel(head, graphite, j * 0.448, 0.009, -0.018, 0.171, 0.097, 'x', 32)
      wheel(head, porcelain, j * 0.496, 0.009, -0.018, 0.129, 0.018, 'x', 28)
      oval(head, coat, j * 0.507, 0.009, -0.018, 0.043, 0.12, 0.12, 20)
      if (index === 2 || index === 3 || index === 6)
        wheel(head, graphite, j * 0.55, 0.009, -0.018, 0.042, 0.009, 'x', 18)
      oval(eyes, beam, 0.158 * j, 0.003, 0.006, 0.056, 0.096, 0.013)
      oval(eyes, ice, 0.158 * j, 0.005, 0.013, 0.052, 0.093, 0.019, 18)
      oval(eyes, frost, 0.158 * j, 0.008, 0.021, 0.048, 0.085, 0.017, 18)
      if (index === 1 || index === 4)
        box(head, ice, j * 0.235, -0.115, 0.405, 0.052, 0.009, 0.009, 0.004)
    }
    function aerial(j, h, r, z = -0.085) {
      const x = j * 0.217,
        end = x + j * 0.066
      wheel(head, graphite, x, 0.352, z, 0.043, 0.038)
      link(head, graphite, [x, 0.356, z], [end, h, z], 0.016)
      oval(head, coat, end, h, z, r)
      oval(
        head,
        porcelain,
        end - j * 0.016,
        h + r * 0.4,
        z + r * 0.82,
        r * 0.26,
        r * 0.21,
        r * 0.15,
        10,
      )
    }
    switch (0) {
      case 0: // short forward peak and split route marker
        box(head, coat, 0, 0.225, 0.309, 0.86, 0.071, 0.282, 0.035, 3).rotation.x = 0.07
        box(head, porcelain, 0, 0.369, 0.008, 0.259, 0.021, 0.061, 0.01)
        break
      case 1: // single antenna and miniature boom mic
        aerial(1, 0.49, 0.059)
        link(head, graphite, [0.502, -0.084, 0.015], [0.386, -0.217, 0.306], 0.014)
        link(head, graphite, [0.386, -0.217, 0.306], [0.266, -0.194, 0.38], 0.016)
        box(head, graphite, 0.26, -0.195, 0.377, 0.117, 0.066, 0.059, 0.028)
        break
      case 2: // raised navigation camera
        box(head, coat, 0, 0.372, 0.01, 0.285, 0.162, 0.275, 0.065, 2)
        box(head, graphite, 0, 0.387, 0.137, 0.212, 0.096, 0.038, 0.018)
        wheel(head, ice, 0, 0.389, 0.161, 0.037, 0.011, 'z')
        wheel(head, display, 0, 0.389, 0.168, 0.024, 0.014, 'z')
        box(head, porcelain, 0, 0.452, 0.014, 0.135, 0.014, 0.091, 0.007)
        break
      case 3: // twin gimbal transceivers
        for (const j of [-1, 1]) {
          link(head, graphite, [0.457 * j, 0.053, -0.079], [0.47 * j, 0.29, -0.13], 0.017)
          oval(head, coat, 0.47 * j, 0.289, -0.13, 0.043, 0.081, 0.046)
        }
        box(head, porcelain, 0, 0.362, -0.005, 0.079, 0.026, 0.281, 0.012)
        break
      case 4: // asymmetric swept fins
        for (const j of [-1, 1])
          oval(
            head,
            coat,
            0.059 * j,
            0.368,
            -0.06,
            0.052,
            0.052,
            j === 1 ? 0.186 : 0.128,
            18,
          ).rotation.x = j === 1 ? 0.55 : 0.32
        break
      case 5: // twin signal stems on a narrow headband
        aerial(-1, 0.443, 0.048)
        aerial(1, 0.467, 0.048)
        box(head, porcelain, 0, 0.369, -0.075, 0.352, 0.019, 0.062, 0.009)
        break
      case 6: // inspection lamp on a ridged safety helmet
        box(head, coat, 0, 0.334, -0.012, 0.126, 0.116, 0.482, 0.055, 2)
        wheel(head, graphite, 0, 0.297, 0.21, 0.099, 0.113, 'z', 28)
        wheel(head, porcelain, 0, 0.297, 0.272, 0.081, 0.02, 'z')
        wheel(head, frost, 0, 0.297, 0.291, 0.059, 0.023, 'z')
        box(head, coat, 0, 0.226, 0.288, 0.814, 0.068, 0.233, 0.034, 2)
        break
    }
    // Layered chest, neck joint and removable tool pack.
    wheel(body, graphite, 0, 0.348, 0, 0.17, 0.099)
    box(body, graphite, 0, 0.154, -0.179, 0.389, 0.239, 0.173, 0.062, 2)
    box(body, coat, 0, 0.16, -0.236, 0.31, 0.198, 0.106, 0.049, 2)
    box(body, coat, 0, 0.154, 0.008, 0.518, 0.37, 0.388, 0.14, 3)
    box(body, porcelain, 0, 0.146, 0.187, 0.319, 0.189, 0.065, 0.032, 2)
    box(body, graphite, 0, 0.171, 0.215, 0.172, 0.055, 0.028, 0.014)
    box(body, ice, -0.028, 0.172, 0.232, 0.083, 0.022, 0.008, 0.004)
    wheel(body, coat, 0.073, 0.092, 0.221, 0.023, 0.009, 'z', 14)
  }
  for (const j of [-1, 1]) {
    const leg = group(root, 0.144 * j, 0.328, 0)
    legs.push(leg)
    wheel(leg, graphite, 0, -0.089, -0.01, 0.075, 0.163)
    box(leg, coat, 0, -0.131, -0.005, 0.178, 0.107, 0.188, 0.041, 2)
    box(leg, graphite, 0, -0.265, 0.041, 0.252, 0.122, 0.333, 0.058, 2)
    box(leg, coat, 0, -0.224, 0.048, 0.261, 0.144, 0.335, 0.069, 2)
    box(leg, porcelain, 0, -0.22, 0.211, 0.12, 0.021, 0.016, 0.008)
    const shoulder = group(body, 0.283 * j, 0.269, 0),
      fore = group(shoulder, 0.042 * j, -0.181, 0)
    oval(shoulder, graphite, 0, -0.019, 0, 0.097, 0.101, 0.102)
    box(shoulder, coat, 0.033 * j, -0.086, 0, 0.172, 0.199, 0.198, 0.082, 2)
    wheel(shoulder, porcelain, 0.114 * j, -0.071, 0, 0.05, 0.011, 'x')
    wheel(fore, graphite, 0, -0.026, 0, 0.071, 0.117)
    box(fore, coat, 0, -0.093, 0, 0.157, 0.132, 0.182, 0.062, 2)
    wheel(fore, graphite, 0, -0.156, 0, 0.069, 0.043)
    oval(fore, porcelain, 0, -0.218, 0.004, 0.098, 0.092, 0.097, 16)
    oval(fore, porcelain, -0.074 * j, -0.212, 0.026, 0.044, 0.054, 0.049)
    bake(shoulder)
    bake(fore)
    bake(leg)
    const piston = wheel(fore, graphite, 0, 0, 0, 0.059, 1, 'y', 12)
    arms.push({ shoulder, fore, piston, rest: fore.position.clone() })
  }
  if (!form) {
    bake(eyes)
    bake(head)
    bake(body)
  }
  const animate = constructors[form]?.({
    T,
    root,
    body,
    head,
    arms,
    legs,
    tint,
    coat,
    graphite,
    porcelain,
    display,
    frost,
    ice,
    beam,
    group,
    part,
    box,
    oval,
    wheel,
    link,
    panel,
    bake,
    shared,
    enamel,
  })
  function tick(t, walking = false, working = false, greet = 0) {
    cargo.position.set(0, 0.3, 0.54)
    const phase = t + index * 0.793,
      stride = t * 9.4 + index,
      wave = Math.sin(stride)
    const bob = walking ? 0.032 * Math.abs(wave) : 0.009 * Math.sin(phase * 2.31)
    body.position.y = 0.34 + bob
    body.rotation.y = 0
    body.rotation.z = walking ? 0.044 * wave : 0.011 * Math.sin(phase * 1.43)
    body.rotation.x = walking ? 0.094 : working ? 0.095 : 0
    head.rotation.x = walking
      ? 0.04 * Math.sin(stride * 2)
      : working
        ? 0.099 + 0.041 * Math.sin(phase * 3.73)
        : 0.036 * Math.sin(phase * 1.18)
    head.rotation.y = (walking ? 0.028 : working ? 0.077 : 0.116) * Math.sin(phase * 1.31)
    head.rotation.z = 0.029 * Math.sin(phase * 1.71)
    const blink = phase % (3.68 + 0.106 * index)
    eyes.scale.y = 1 - 0.942 * Math.max(0, 1 - Math.abs(blink - 2.14) / 0.095)
    for (let i = 0; i < 2; i++) {
      const j = i === 0 ? -1 : 1,
        leg = legs[i],
        { shoulder, fore, piston, rest } = arms[i]
      fore.position.copy(rest)
      piston.visible = false
      piston.position.y = 0
      piston.scale.y = 0.046
      shoulder.rotation.y = 0
      fore.rotation.y = 0
      leg.rotation.x = walking ? 0.53 * j * wave : 0
      leg.position.y =
        0.328 +
        (walking ? 0.047 * Math.max(0, -Math.cos(stride) * j) + 0.033 * Math.max(0, j * wave) : 0)
      shoulder.rotation.z = walking ? 0.13 * j : working ? -0.134 * j : 0.12 * j
      shoulder.rotation.x = walking
        ? -0.44 * j * wave - 0.069
        : working
          ? -1.26 + 0.16 * j * Math.sin(t * 10.7 + index)
          : -0.127 + 0.055 * j * Math.sin(phase * 1.7)
      fore.rotation.x = walking
        ? -0.31
        : working
          ? -0.51 - 0.115 * j * Math.sin(t * 10.7 + index)
          : -0.348
      if (i === 1 && greet > 0) {
        shoulder.rotation.z += greet * (1.99 + 0.16 * Math.sin(t * 6))
        shoulder.rotation.x -= 0.32 * greet
        fore.rotation.z = greet * (0.76 + 0.45 * Math.sin(t * 6))
        head.rotation.z -= 0.08 * greet
      } else fore.rotation.z = 0
    }
  }
  // Two-link arm solution in body space. A short sliding graphite sleeve
  // extends the wrist for handoffs without stretching the fingers.
  const upper = arms[0].rest.length(),
    lower = 0.218
  const restAxis = arms.map((a) => a.rest.clone().normalize())
  const down = V(0, -1, 0),
    dir = V(),
    bend = V(),
    elbow = V(),
    wrist = V(),
    inv = new T.Quaternion()
  function reach(i, x, y, z) {
    const j = 2 * i - 1,
      { shoulder, fore, piston, rest } = arms[i]
    inv.copy(body.quaternion).invert()
    dir.set(x, y, z).sub(body.position).applyQuaternion(inv).sub(shoulder.position)
    const d = Math.max(0.001, dir.length())
    dir.divideScalar(d)
    const slide = Math.max(0, d - upper - lower + 0.026),
      r = lower + slide
    const length = (d * d + upper * upper - r * r) / (2 * d)
    bend.set(j * 0.84, -1, 0)
    bend.addScaledVector(dir, -dir.dot(bend)).normalize()
    elbow
      .copy(dir)
      .multiplyScalar(length)
      .addScaledVector(bend, Math.sqrt(Math.max(0, upper * upper - length * length)))
    shoulder.quaternion.setFromUnitVectors(restAxis[i], elbow.multiplyScalar(1 / upper))
    inv.copy(shoulder.quaternion).invert()
    wrist
      .copy(dir)
      .multiplyScalar(d)
      .addScaledVector(elbow, -upper)
      .applyQuaternion(inv)
      .normalize()
    fore.quaternion.setFromUnitVectors(down, wrist)
    fore.position.copy(rest).addScaledVector(wrist, slide)
    piston.visible = slide > 0.014
    piston.position.y = slide * 0.5
    piston.scale.y = slide + 0.046
  }
  const { sin, cos } = Math,
    smooth = T.MathUtils.smoothstep
  function act(t, action = 'idle', kind = index, step = 0.5) {
    const moving = action === 'walk' || action === 'carry'
    tick(t, moving)
    if (action === 'idle' || action === 'walk') return
    const w = t + index * 0.793,
      p = T.MathUtils.clamp(step, 0, 1)
    if (action === 'carry' || action === 'give' || action === 'take') {
      // The packet stays upright in root space even as the body rolls.
      const carry = action === 'carry',
        give = action === 'give'
      const handoff = carry ? 0 : smooth(give ? p : 1 - p, 0.06, 0.84)
      const lift = carry ? 0.012 * Math.abs(sin(t * 9.4 + index)) : 0.006 * sin(pi * p)
      const slope = carry ? 0 : (give ? 1 : -1) * 0.102 * sin(pi * p)
      cargo.position.set(0, 0.3 + lift + 0.033 * handoff + slope, 0.54 + 0.09 * handoff)
      body.rotation.x = (carry ? 0.024 : 0.045) + 0.063 * handoff
      body.rotation.z *= 0.43
      head.rotation.x = carry ? 0.014 * cos(t * 9.4) : 0.085 + 0.062 * sin(pi * p)
      head.rotation.y = -0.084 + 0.045 * sin(w * 2.1)
      for (let i = 0; i < 2; i++)
        reach(i, (2 * i - 1) * 0.365, cargo.position.y + 0.19, cargo.position.z - 0.128)
      return
    }
    if (action !== 'work') return
    const f = w * 3.9,
      focus = smooth(Math.min(p, 1 - p), 0, 0.12)
    body.rotation.x = 0.048 + focus * (0.048 + 0.019 * sin(f))
    body.rotation.z = 0.025 * sin(f * 0.62)
    head.rotation.x = 0.066 + 0.08 * focus + 0.036 * sin(1.2 * f)
    head.rotation.y = -0.28 + 0.095 * sin(f * 0.61)
    head.rotation.z = 0.044 * sin(f * 0.73)
    if (kind === 3) head.rotation.y += 0.26 * sin(f * 0.63)
    if (kind === 6) head.rotation.x += 0.077 * sin(f * 1.4)
    for (let i = 0; i < 2; i++) {
      const j = 2 * i - 1
      let x = j * 0.218,
        y = 0.51,
        z = 0.365
      switch (kind) {
        case 0: // Alternating keys and a short reach for Return.
          x += 0.042 * sin(f * 1.24 + j)
          y += 0.036 * j * sin(f * 3.6)
          z += 0.039 * cos(f * 1.8 + j)
          break
        case 1: // Hold the sheet with the left hand and trace a loop.
          if (i) {
            x += 0.123 * sin(f)
            z += 0.077 * cos(f)
            y += 0.023 * sin(2 * f)
          } else {
            x -= 0.032
            y += 0.008 * sin(f)
            z -= 0.026
          }
          break
        case 2: {
          // Press alternating test switches, then release.
          const press = Math.pow(Math.max(0, j * cos(f * 1.59)), 3)
          y += 0.078 - 0.11 * press
          z += 0.062 * press
          x += 0.045 * j * sin(f)
          break
        }
        case 3: // Browse left to right and scroll the results.
          x += 0.086 * sin(f * 0.63)
          y += 0.046 + 0.064 * sin(f + j)
          z += 0.046 * cos(f + j)
          break
        case 4: {
          // Open two branches from a common centre.
          const spread = 0.5 - 0.5 * cos(f)
          x = j * (0.13 + 0.219 * spread)
          y += 0.071 * sin(f)
          z += 0.044 * cos(f)
          break
        }
        case 5: // Lift, slide and lay down alternating stacks.
          x += 0.088 * sin(f)
          y += 0.104 * Math.max(0, j * cos(f))
          z += 0.049 * j * sin(f)
          break
        case 6: // Trace a line, then mark it checked.
          if (i) {
            x += 0.112 * sin(f * 0.76)
            y += 0.057 - 0.082 * Math.pow(Math.max(0, cos(f * 1.4)), 5)
            z += 0.044 * cos(f)
          } else {
            y += 0.054 * sin(0.73 * f)
            z -= 0.033
          }
          break
      }
      reach(i, x, y, z)
    }
  }
  root.userData.form = form
  root.userData.tint = tint
  if (member) root.userData.agentIndex = index
  root.userData.tick = (t, moving = false, busy = false, greet = 0) => {
    tick(t, moving, busy, greet)
    animate?.(t, moving, busy, greet, moving ? 'walk' : busy ? 'work' : 'idle', 0.5)
  }
  root.userData.act = (t, a = 'idle', k = index, p = 0.5) => {
    act(t, a, k, p)
    animate?.(t, a === 'walk' || a === 'carry', a === 'work', 0, a, p)
  }
  root.userData.cargo = cargo
  root.userData.tick(0.4)
  return root
}

export function restyle(scene, index) {
  let items = []
  scene.traverse((o) => {
    if (o.userData.agentIndex === index) items.push(o)
  })
  for (const o of items) {
    const temp = new T.Group(),
      fresh = bot(temp, index)
    o.traverse((n) => {
      n.geometry?.dispose()
      if (n.isInstancedMesh) n.dispose()
    })
    o.clear()
    o.add(...fresh.children.slice())
    o.userData = fresh.userData
  }
}
