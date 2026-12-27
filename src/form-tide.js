// Independent aquatic and mechanical chassis. The standard cargo socket stays in root space.
const { sin, cos, PI } = Math
function kit(r) {
  const { T, root, body, legs, shared, enamel, part } = r
  body.visible = false
  legs.forEach((n) => (n.visible = false))
  const alloy = shared(
    'tide-rim',
    () => new T.MeshStandardMaterial({ color: 0x899ec2, metalness: 0.53, roughness: 0.25 }),
  )
  const amber = shared('tide-amber', () => enamel(0xff8e19, 0.29, 0.64))
  const ring = (p, m, x, y, z, R, w, side = false) => {
    const o = part(
      p,
      shared('tide-ring' + [R, w], () => new T.TorusGeometry(R, w, 10, 42)),
      m,
      x,
      y,
      z,
    )
    if (side) o.rotation.y = PI / 2
    return o
  }
  return { alloy, amber, ring }
}
export function whale(r) {
  const {
    root,
    coat,
    graphite,
    porcelain,
    display,
    ice,
    frost,
    beam,
    group,
    box,
    oval,
    wheel,
    panel,
    bake,
    link,
  } = r
  const { amber, alloy, ring } = kit(r)
  const hull = group(root, 0, 0.92, 0),
    tail = group(hull, 0, 0.035, -0.52),
    fluke = group(tail, 0, 0.129, -0.384)
  oval(hull, coat, 0, 0.008, 0.012, 0.554, 0.452, 0.659, 44)
  oval(hull, graphite, 0, -0.131, 0.045, 0.533, 0.359, 0.604, 36)
  oval(hull, porcelain, 0, -0.159, 0.053, 0.53, 0.35, 0.591, 36)
  oval(tail, coat, 0, 0.057, -0.149, 0.294, 0.234, 0.358, 32).rotation.x = 0.24
  oval(tail, porcelain, 0, 0.003, -0.154, 0.251, 0.181, 0.307, 24).rotation.x = 0.24
  wheel(tail, graphite, 0, 0.121, -0.344, 0.126, 0.285, 'x')
  for (let j of [-1, 1]) {
    wheel(tail, amber, j * 0.135, 0.12, -0.344, 0.078, 0.04, 'x')
    oval(fluke, coat, j * 0.19, 0.011, -0.108, 0.331, 0.064, 0.131, 26).rotation.y = 0.45 * j
    oval(fluke, ice, j * 0.319, 0.019, -0.222, 0.125, 0.034, 0.034, 20).rotation.y = 0.45 * j
  }
  // Cockpit and deep inset display
  panel(hull, graphite, -0.025, 0.414, 0.505, 0.285, 0.296)
  panel(hull, porcelain, -0.024, 0.451, 0.484, 0.261, 0.277)
  panel(hull, display, -0.018, 0.479, 0.454, 0.235, 0.262)
  const eyes = [],
    wings = [],
    jets = []
  for (let j of [-1, 1]) {
    const eye = group(hull, 0.179 * j, -0.013, 0.741)
    eye.rotation.y = j * 0.13
    oval(eye, beam, 0, 0, -0.008, 0.061, 0.102, 0.021, 22)
    oval(eye, ice, 0, 0, 0.002, 0.045, 0.086, 0.018, 24)
    oval(eye, frost, -0.006, 0.035, 0.013, 0.029, 0.035, 0.01)
    eyes.push(eye)
    for (let l = 0; l < 3; l++)
      oval(hull, ice, j * (0.261 + l * 0.033), -0.099, 0.711 - l * 0.007, 0.009, 0.014, 0.007)
    const wing = group(hull, j * 0.461, -0.117, -0.035)
    wings.push(wing)
    const fin = group(wing, 0.226 * j, 0, -0.093)
    fin.rotation.y = 0.47 * j
    oval(fin, graphite, 0, -0.01, 0.006, 0.362, 0.075, 0.165, 30)
    oval(fin, porcelain, 0, 0.018, 0.013, 0.365, 0.069, 0.158, 30)
    oval(fin, coat, 0.074 * j, 0.059, 0.007, 0.259, 0.046, 0.14, 26)
    oval(fin, amber, 0.306 * j, 0.042, 0, 0.064, 0.036, 0.08)
    const jet = group(hull, 0.483 * j, 0.037, -0.011)
    wheel(jet, porcelain, 0, 0, 0, 0.218, 0.233, 'x', 44)
    wheel(jet, graphite, 0.124 * j, 0, 0, 0.184, 0.041, 'x', 36)
    ring(jet, ice, 0.149 * j, 0, 0, 0.147, 0.016, true)
    wheel(jet, alloy, 0.158 * j, 0, 0, 0.068, 0.059, 'x')
    const turbine = group(jet, 0.154 * j, 0, 0)
    jets.push(turbine)
    for (let k = 0; k < 8; k++) {
      let blade = group(turbine)
      blade.rotation.x = (k * PI) / 4
      box(blade, alloy, 0, 0.093, 0, 0.018, 0.059, 0.024, 0.007).rotation.x = 0.32
    }
    for (let k = 0; k < 3; k++)
      box(
        hull,
        porcelain,
        0.368 * j,
        0.249,
        -0.232 + k * 0.083,
        0.047,
        0.057,
        0.049,
        0.014,
      ).rotation.z = -j * 0.74
  }
  oval(hull, coat, 0, 0.409, -0.238, 0.067, 0.225, 0.142, 28).rotation.x = -0.47
  oval(hull, porcelain, 0, 0.521, -0.31, 0.044, 0.104, 0.084, 20).rotation.x = -0.47
  wheel(hull, graphite, 0, 0.438, 0.103, 0.121, 0.058, 'y', 36)
  wheel(hull, ice, 0, 0.473, 0.103, 0.086, 0.016, 'y', 34)
  const spouts = []
  for (let k = -1; k <= 1; k++) {
    const p = group(hull, 0, 0.469, 0.103)
    p.rotation.z = k * 0.62
    oval(p, k ? ice : frost, 0, 0.13, 0, k ? 0.031 : 0.042, k ? 0.062 : 0.091, 0.034, 22)
    spouts.push(p)
  }
  for (const g of [hull, tail, fluke, ...eyes]) bake(g)
  return (t, moving, working, greet, act) => {
    const f = t * (moving ? 5.3 : 2.32)
    hull.position.y = 0.923 + 0.056 * sin(f) + (moving ? 0.048 : 0)
    hull.rotation.x = (working ? 0.185 : 0) + sin(f + 0.38) * 0.067
    hull.rotation.z = 0.065 * sin(t * 1.5) + greet * 0.17
    hull.rotation.y = (working ? 0.16 : 0.12) * sin(t * (working ? 2 : 1))
    tail.rotation.x = 0.25 * sin(f - 1.15) + 0.1
    fluke.rotation.x = 0.45 * sin(f - 1.83)
    wings.forEach((o, i) => {
      o.rotation.z = (2 * i - 1) * (-0.16 + 0.36 * sin(f - 0.55) + (i ? greet * 1.14 : 0))
      jets[i].rotation.x = t * (moving ? 11 : 3.4)
    })
    eyes.forEach(
      (o, i) =>
        (o.scale.y = 1 - 0.93 * Math.max(0, 1 - Math.abs((t % 3.8) - 2.4 - i * 0.04) / 0.103)),
    )
    spouts.forEach((o, i) => {
      o.scale.y = 0.52 + 0.28 * (1 + sin(f * 1.45 + i)) + 0.45 * greet
    })
  }
}
export function crab(r) {
  const {
    root,
    coat,
    graphite,
    porcelain,
    display,
    ice,
    frost,
    beam,
    group,
    box,
    oval,
    wheel,
    bake,
    link,
  } = r
  const { amber, alloy, ring } = kit(r)
  const hull = group(root, 0, 0.58, 0),
    limbs = [],
    eyes = [],
    hands = []
  box(hull, graphite, 0, -0.114, 0, 1.04, 0.382, 0.73, 0.186, 4)
  box(hull, porcelain, 0, -0.012, 0, 1.14, 0.385, 0.79, 0.168, 4)
  box(hull, coat, 0, 0.079, -0.015, 1.187, 0.351, 0.818, 0.155, 4)
  box(hull, graphite, 0, 0.037, 0.374, 0.731, 0.248, 0.103, 0.048, 3)
  box(hull, display, 0, 0.042, 0.418, 0.657, 0.205, 0.048, 0.024, 3)
  for (let k = -3; k <= 3; k++)
    box(hull, ice, k * 0.064, 0.036, 0.446, 0.033, 0.102 - Math.abs(k) * 0.014, 0.018, 0.009)
  for (let k = -2; k <= 2; k++)
    box(hull, graphite, k * 0.083, 0.26, -0.163, 0.049, 0.024, 0.248, 0.012)
  for (const j of [-1, 1]) {
    const stem = group(hull, j * 0.219, 0.201, 0.037)
    link(stem, graphite, [0, 0, 0], [j * 0.045, 0.347, 0], 0.063)
    wheel(stem, porcelain, 0, 0.081, 0, 0.09, 0.122)
    const eyepod = group(stem, j * 0.041, 0.39, 0)
    eyes.push({ stem, eyepod })
    oval(eyepod, coat, 0, 0, 0, 0.245, 0.259, 0.205, 34)
    ring(eyepod, porcelain, 0, 0, 0.122, 0.188, 0.035)
    wheel(eyepod, graphite, 0, 0, 0.157, 0.172, 0.052, 'z', 36)
    oval(eyepod, display, 0, 0, 0.176, 0.168, 0.164, 0.072, 30)
    ring(eyepod, beam, 0, 0, 0.241, 0.089, 0.013)
    const pupil = group(eyepod, 0, 0, 0.246)
    eyes.at(-1).pupil = pupil
    oval(pupil, ice, 0, 0, 0, 0.056, 0.084, 0.022, 23)
    oval(pupil, frost, -0.018, 0.033, 0.016, 0.029, 0.031, 0.012)
    wheel(eyepod, graphite, j * 0.229, 0, -0.02, 0.077, 0.053, 'x')
    wheel(eyepod, amber, j * 0.257, 0, -0.02, 0.05, 0.015, 'x')
    const arm = group(hull, j * 0.467, 0.047, 0.223),
      pinch = group(arm, j * 0.252, 0.185, 0.122)
    link(arm, graphite, [0, 0, 0], [j * 0.252, 0.185, 0.122], 0.089)
    wheel(arm, alloy, 0.135 * j, 0.094, 0.065, 0.074, 0.195, 'z')
    wheel(arm, ice, 0.135 * j, 0.094, 0.166, 0.046, 0.021, 'z')
    oval(pinch, coat, 0, 0.017, 0, 0.186, 0.176, 0.147, 28)
    wheel(pinch, graphite, 0, 0.021, 0.134, 0.097, 0.055, 'z')
    wheel(pinch, porcelain, 0, 0.021, 0.164, 0.066, 0.014, 'z')
    const jaws = []
    for (const k of [-1, 1]) {
      const jaw = group(pinch, k * 0.069, 0.074, 0)
      jaws.push(jaw)
      oval(jaw, coat, k * 0.047, 0.123, 0, 0.089, 0.192, 0.112, 26).rotation.z = -k * 0.19
      oval(jaw, porcelain, k * 0.002, 0.225, 0.002, 0.052, 0.097, 0.085, 24).rotation.z = k * 0.39
      box(jaw, alloy, -k * 0.019, 0.126, 0, 0.045, 0.099, 0.13, 0.014)
    }
    hands.push({ arm, j, pinch, jaws })
    for (let k = -1; k < 2; k++) {
      const g = group(root, j * 0.337, 0.312, k * 0.219)
      g.rotation.y = -k * j * 0.57
      link(g, graphite, [0, 0, 0], [j * 0.268, 0.046, 0], 0.064)
      box(g, coat, j * 0.147, 0.04, 0, 0.231, 0.136, 0.166, 0.044, 2).rotation.z = j * 0.19
      wheel(g, graphite, 0.28 * j, 0.037, 0, 0.084, 0.172, 'z')
      wheel(g, amber, 0.28 * j, 0.037, 0.094, 0.051, 0.015, 'z')
      const tibia = group(g, j * 0.278, 0.042, 0)
      link(tibia, alloy, [0, 0, 0], [j * 0.097, -0.269, 0], 0.059)
      box(tibia, porcelain, j * 0.061, -0.154, 0, 0.139, 0.249, 0.164, 0.05, 3).rotation.z =
        0.35 * j
      box(tibia, graphite, j * 0.1, -0.279, 0.021, 0.172, 0.123, 0.221, 0.043, 2)
      limbs.push({ g, tibia, k, j })
      bake(g)
      bake(tibia)
    }
    bake(arm)
    bake(pinch)
    bake(eyepod)
    bake(stem)
  }
  bake(hull)
  return (t, moving, working, greet, act) => {
    const f = t * (moving ? 8.2 : 2),
      carry = ['carry', 'give', 'take'].includes(act)
    hull.position.y = 0.58 + 0.021 * sin(f)
    hull.rotation.z = 0.037 * sin(f + 0.2)
    for (const { j, g, tibia, k } of limbs) {
      const w = f + (k === 0 ? PI : 0) + j * PI * 0.5
      g.rotation.z = j * (moving ? 0.29 * Math.max(sin(w), 0) : 0)
      g.rotation.y = -k * j * 0.57 + (moving ? 0.35 * cos(w) : 0)
      tibia.rotation.z = moving ? j * 0.2 * cos(w) : 0
    }
    hands.forEach(({ j, arm, pinch, jaws }, i) => {
      const w = t * 4.4 + PI * i
      arm.rotation.x = carry ? 0.83 : working ? 0.16 + 0.21 * cos(w) : 0.087 * sin(f)
      arm.rotation.z =
        j * (greet * i * 0.91 + (working ? 0.18 * sin(w) : 0.08 * sin(f)) - (carry ? 0.72 : 0))
      pinch.rotation.x = carry ? 1.22 : working ? 0.33 : 0.21
      jaws.forEach(
        (o, n) =>
          (o.rotation.z = (n * 2 - 1) * (-0.244 + (working || greet ? 0.22 : 0.085) * sin(w))),
      )
      const { stem, pupil, eyepod } = eyes[i]
      stem.rotation.z = -j * (0.064 + 0.068 * sin(f + 0.6))
      eyepod.rotation.x = working ? 0.36 : 0.04
      eyepod.rotation.y = 0.17 * sin(t * (working ? 3 : 1.4))
      pupil.scale.y = 1 - 0.944 * Math.max(0, 1 - Math.abs((t % 4.2) - 2.67 - i * 0.12) / 0.135)
    })
  }
}
