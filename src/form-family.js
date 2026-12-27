// All three shells share the two-arm IK chain. Their lower chassis, optics and gait are independent.
export function rabbit({
  T,
  body,
  head,
  legs,
  arms,
  coat,
  graphite,
  porcelain,
  display,
  frost,
  ice,
  group,
  box,
  oval,
  panel,
  wheel,
  bake,
  shared,
  enamel,
}) {
  const pink = shared('rabbit-pad', () => enamel(0xff94a0))
  const ears = [],
    eyes = group(head, 0, 0, 0.352)
  box(head, porcelain, 0, -0.013, 0, 0.798, 0.604, 0.634, 0.246, 5)
  panel(head, coat, -0.019, 0.222, 0.384, 0.239, 0.141)
  panel(head, display, -0.019, 0.246, 0.343, 0.206, 0.128)
  box(head, coat, 0, -0.033, -0.262, 0.558, 0.328, 0.181, 0.09, 3)
  for (const i of [-1, 1]) {
    const ear = group(head, i * 0.151, 0.197, -0.05)
    ears.push(ear)
    wheel(ear, graphite, 0, 0.056, 0, 0.083, 0.171, 'x')
    box(ear, coat, 0, 0.261, 0, 0.205, 0.505, 0.16, 0.079, 4)
    box(ear, porcelain, 0, 0.291, 0.061, 0.154, 0.372, 0.059, 0.028, 3)
    box(ear, pink, 0, 0.298, 0.09, 0.099, 0.283, 0.026, 0.013, 2)
    box(ear, graphite, 0, 0.19, -0.079, 0.124, 0.034, 0.009, 0.004)
    bake(ear)
    wheel(head, coat, i * 0.386, -0.002, 0, 0.126, 0.113, 'x', 28)
    wheel(head, porcelain, i * 0.451, -0.002, 0, 0.082, 0.022, 'x', 28)
    wheel(head, graphite, i * 0.468, -0.002, 0, 0.036, 0.018, 'x', 22)
    oval(eyes, ice, i * 0.134, 0.01, 0.023, 0.052, 0.085, 0.021, 20)
    oval(eyes, frost, i * 0.134, 0.01, 0.038, 0.043, 0.075, 0.013, 20)
    box(head, pink, i * 0.211, -0.094, 0.357, 0.083, 0.023, 0.018, 0.009, 2)
    oval(head, frost, i * 0.022, -0.083, 0.371, 0.024, 0.016, 0.01)
    const leg = legs[(i + 1) / 2]
    leg.scale.set(1, 1, 1.12)
    for (let j = -1; j <= 1; j++) oval(leg, porcelain, j * 0.056, -0.21, 0.188, 0.036, 0.032, 0.036)
    oval(body, coat, i * 0.119, 0.286, 0.202, 0.108, 0.046, 0.039, 20).rotation.z = i * 0.37
  }
  oval(body, graphite, 0, 0.309, 0, 0.143, 0.093, 0.128)
  oval(body, porcelain, 0, 0.154, 0, 0.246, 0.236, 0.21, 28)
  oval(body, coat, 0, 0.149, 0.011, 0.251, 0.119, 0.227, 28)
  wheel(body, porcelain, 0, 0.15, 0.235, 0.074, 0.029, 'z')
  wheel(body, display, 0, 0.15, 0.251, 0.052, 0.014, 'z')
  wheel(body, ice, 0, 0.15, 0.261, 0.026, 0.012, 'z')
  oval(body, porcelain, 0, 0.126, -0.265, 0.153, 0.147, 0.15, 24)
  bake(head)
  bake(body)
  bake(eyes)
  return (t, walk, work, wave, action) => {
    const a = t * 7.4,
      lift = walk ? Math.pow(Math.max(0, Math.sin(a)), 1.5) : 0
    const blink = Math.max(0, 1 - Math.abs((t % 3.6) - 1.4) / 0.088)
    eyes.scale.y = 1 - 0.92 * blink
    for (let k = 0; k < 2; k++) {
      const i = k * 2 - 1
      ears[k].rotation.z =
        i * (-0.259 + 0.073 * Math.sin(t * 2.4) + 0.15 * lift - 0.15 * wave) +
        0.086 * Math.sin(t * 3.1)
      ears[k].rotation.x =
        (walk ? -0.33 + 0.11 * Math.sin(a) : -0.088) + 0.052 * i * Math.cos(3 * t) + 0.214 * work
      if (walk) {
        legs[k].position.y = 0.33 + 0.108 * lift
        legs[k].rotation.x = 0.19 * lift + Math.sin(a) * 0.22
      }
    }
    if (walk) body.position.y = 0.34 + lift * (action === 'carry' ? 0.046 : 0.115)
  }
}
export function orbit({
  T,
  root,
  body,
  head,
  legs,
  arms,
  coat,
  graphite,
  porcelain,
  display,
  frost,
  ice,
  group,
  box,
  oval,
  wheel,
  link,
  bake,
  part,
  shared,
  enamel,
}) {
  const amber = shared('orb-amber', () => enamel(0xffc339, 0.2, 0.65)),
    pi = Math.PI
  const ring = (p, m, x, y, z, r, d) =>
    part(
      p,
      shared('orbit-ring' + r + ':' + d, () => new T.TorusGeometry(r, d, 10, 48)),
      m,
      x,
      y,
      z,
    )
  legs.forEach((x) => (x.visible = false))
  const lens = group(head, 0, 0.003, 0.39),
    turbines = []
  head.position.y = 0.612
  oval(head, coat, 0, 0.025, -0.02, 0.435, 0.42, 0.395, 36)
  oval(head, porcelain, 0, 0.025, 0.084, 0.427, 0.389, 0.333, 34)
  oval(head, display, 0, 0.025, 0.158, 0.399, 0.35, 0.28, 36)
  const arc = ring(head, amber, 0, 0.035, -0.005, 0.546, 0.023)
  arc.rotation.set(1.23, 0.27, -0.11)
  const spin = group(head, 0, 0.035, -0.005)
  spin.rotation.copy(arc.rotation)
  oval(spin, coat, 0.546, 0, 0, 0.096, 0.096, 0.096, 20)
  oval(spin, porcelain, -0.546, 0, 0, 0.051)
  for (let j = -1; j <= 1; j++) {
    box(
      lens,
      j ? ice : frost,
      j * 0.132,
      0.018,
      j ? 0.032 : 0.055,
      0.056,
      j ? 0.106 : 0.168,
      0.043,
      0.021,
      3,
    )
  }
  wheel(body, graphite, 0, 0.289, 0, 0.195, 0.107)
  oval(body, coat, 0, 0.126, 0, 0.296, 0.218, 0.246, 26)
  wheel(body, graphite, 0, 0.034, 0, 0.217, 0.081)
  wheel(body, porcelain, 0, -0.019, 0, 0.201, 0.03)
  const power = group(body, 0, -0.024, 0)
  for (let k = 0; k < 3; k++)
    wheel(power, k === 1 ? frost : ice, 0, -0.07 * k, 0, 0.168 - 0.047 * k, 0.026)
  for (let i of [-1, 1]) {
    const hub = group(body, 0.411 * i, 0.228, -0.142)
    turbines.push(hub)
    wheel(hub, graphite, 0, 0.041, 0, 0.135, 0.24)
    wheel(hub, coat, 0, 0.057, 0, 0.147, 0.163)
    wheel(hub, porcelain, 0, -0.021, 0, 0.15, 0.043)
    wheel(hub, ice, 0, -0.092, 0, 0.097, 0.057)
    bake(hub)
  }
  bake(lens)
  bake(spin)
  bake(head)
  bake(power)
  bake(body)
  return (t, walk, work, wave) => {
    const { sin, cos } = Math
    body.position.y = 0.414 + 0.05 * sin(t * 3.15)
    body.rotation.z += 0.044 * cos(3.15 * t)
    head.rotation.x += walk ? 0.099 : 0
    power.scale.y = 1 + 0.12 * sin(19 * t) + (walk ? 0.22 : 0)
    lens.scale.y = work
      ? 0.92 + 0.23 * cos(13 * t)
      : 1 - 0.72 * Math.max(0, cos(t * 1.57 + 1.19)) ** 72
    spin.rotation.z = t * 1.8
    turbines.forEach((o, i) => {
      o.rotation.x = walk ? 0.47 : 0
      o.rotation.z = (i ? 1 : -1) * (0.1 + 0.08 * cos(t * 3.15) + 0.38 * wave)
    })
  }
}
export function panda({
  T,
  body,
  head,
  legs,
  arms,
  coat,
  graphite,
  porcelain,
  display,
  frost,
  ice,
  group,
  box,
  oval,
  wheel,
  bake,
  part,
  shared,
  enamel,
}) {
  const ears = [],
    pupils = group(head, 0, 0.013, 0.365)
  const pink = shared('panda-red', () => enamel(0xf89088)),
    rubber = shared('bear-black', () => enamel(0x1d2741, 0.32, 0.4))
  oval(head, porcelain, 0, -0.002, -0.013, 0.503, 0.37, 0.399, 36)
  oval(head, coat, 0, 0.032, -0.149, 0.493, 0.364, 0.356, 34)
  head.position.y = 0.665
  for (const i of [-1, 1]) {
    const ear = group(head, 0.36 * i, 0.264, -0.101)
    ears.push(ear)
    oval(ear, rubber, 0, 0, 0, 0.193, 0.193, 0.116, 26)
    wheel(ear, coat, 0, 0.003, 0.09, 0.119, 0.045, 'z', 30)
    wheel(ear, graphite, 0, 0.003, 0.115, 0.082, 0.018, 'z', 26)
    wheel(ear, ice, 0, 0.003, 0.127, 0.033, 0.012, 'z')
    bake(ear)
    const mask = oval(head, display, i * 0.215, 0.006, 0.306, 0.149, 0.177, 0.077, 26)
    mask.rotation.set(0, i * 0.32, -i * 0.49)
    oval(pupils, ice, 0.195 * i, 0.017, 0.02, 0.063, 0.076, 0.026, 24)
    oval(pupils, graphite, 0.194 * i, 0.017, 0.036, 0.042, 0.052, 0.016, 20)
    oval(pupils, frost, 0.194 * i - 0.013, 0.035, 0.05, 0.017, 0.017, 0.009)
    oval(head, pink, 0.318 * i, -0.122, 0.269, 0.058, 0.031, 0.026).rotation.y = i * 0.49
    const leg = legs[(i + 1) / 2]
    oval(leg, rubber, 0, -0.206, 0.069, 0.148, 0.105, 0.197, 22)
    for (let m = -1; m <= 1; m++) oval(leg, porcelain, 0.047 * m, -0.23, 0.247, 0.019, 0.022, 0.02)
    const hand = arms[(i + 1) / 2].fore
    oval(hand, rubber, 0, -0.218, 0.002, 0.115, 0.104, 0.109, 20)
    oval(hand, coat, i * 0.08, -0.207, 0.074, 0.048, 0.056, 0.035)
  }
  oval(head, porcelain, 0, -0.109, 0.344, 0.139, 0.099, 0.085, 26)
  oval(head, graphite, 0, -0.078, 0.426, 0.065, 0.042, 0.027, 22)
  box(head, graphite, 0, -0.133, 0.428, 0.012, 0.046, 0.009, 0.004)
  wheel(body, graphite, 0, 0.283, 0, 0.179, 0.152)
  oval(body, coat, 0, 0.145, 0, 0.289, 0.238, 0.248, 26)
  oval(body, porcelain, 0, 0.122, 0.124, 0.214, 0.185, 0.16, 24)
  wheel(body, graphite, 0, 0.124, 0.278, 0.09, 0.015, 'z')
  wheel(body, coat, 0, 0.124, 0.289, 0.068, 0.013, 'z')
  for (let a of [-1, 1])
    box(
      body,
      frost,
      a * 0.02,
      0.123 + (a === 1 ? 0.006 : 0),
      0.303,
      0.016,
      a > 0 ? 0.083 : 0.046,
      0.016,
      0.007,
    ).rotation.z = a > 0 ? -0.74 : 0.75
  const strap = part(
    body,
    shared('bear-wrap', () => new T.TorusGeometry(0.24, 0.066, 14, 36)),
    coat,
    0,
    0.309,
    0.012,
  )
  strap.rotation.x = Math.PI / 2
  box(body, coat, 0.149, 0.209, 0.234, 0.117, 0.246, 0.076, 0.038, 2).rotation.z = 0.18
  box(body, graphite, 0, 0.16, -0.214, 0.373, 0.272, 0.117, 0.057, 2)
  box(body, coat, 0, 0.16, -0.277, 0.331, 0.222, 0.071, 0.034, 2)
  bake(pupils)
  bake(head)
  bake(body)
  return (t, walk, work, wave) => {
    const { sin, cos } = Math
    pupils.scale.y = 1 - 0.92 * Math.max(0, cos(1.79 * t + 1.45)) ** 95
    head.rotation.z += 0.052 * sin(2.24 * t)
    ears.forEach((o, i) => {
      o.rotation.y = (i * 2 - 1) * (0.114 * sin(4 * t) + 0.16 * wave)
    })
    if (walk) {
      body.rotation.z += 0.074 * sin(t * 9.4)
      body.rotation.y = 0.083 * cos(t * 9.4)
    } else body.rotation.y = 0
    if (work) head.rotation.x += 0.056 * Math.max(0, cos(t * 5.31))
  }
}
