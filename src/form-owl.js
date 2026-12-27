// Observatory owl: linked iris optics, articulated feather foils and a
// coaxial lift ring. The supplied forelimbs keep the common handoff rig.
export function build({
  T,
  body,
  head,
  legs,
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
  bake,
  shared,
  enamel,
}) {
  const { sin, cos, PI } = Math
  legs.forEach((leg) => (leg.visible = false))
  const gold = shared('owl:brass', () => enamel(0xffbc36, 0.241, 0.52))
  const amber = shared('owl:amber', () => enamel(0xf77621, 0.26, 0.48))
  const dark = shared('owl:optics', () => enamel(0x17365d, 0.195, 0.56))
  const jet = shared(
    'owl:jet',
    () =>
      new T.MeshBasicMaterial({
        color: 0x82f7fe,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        toneMapped: false,
      }),
  )
  function hoop(p, m, x, y, z, r, b, flat = false) {
    const geo = shared('owl:ring:' + r + ',' + b, () => new T.TorusGeometry(r, b, 6, 36))
    const o = part(p, geo, m, x, y, z)
    if (flat) o.rotation.x = PI * 0.5
    return o
  }
  // Smooth tapered sheets curved towards the trailing edge. Mirror their
  // winding on the port side so the normals stay outward on both wings.
  function foil(p, m, side, x, y, z, len, w, thick, bend, pitch) {
    const geo = shared(['owl:foil', side, len, w, thick, bend].join(':'), () => {
      const verts = [],
        faces = [],
        n = 12,
        k = 10
      for (let a = 0; a <= k; a++) {
        const f = a / k
        const r = Math.max(0.006, Math.pow(sin(f * PI), 0.53) * (1.3 - 0.72 * f))
        for (let i = 0; i < n; i++) {
          const u = (i * 2 * PI) / n
          verts.push(side * len * f, bend * f * f + w * r * cos(u), thick * r * sin(u))
          const l = a * n + i,
            v = a * n + ((i + 1) % n)
          if (a < k) {
            if (side > 0) faces.push(l, v, l + n, l + n, v, v + n)
            else faces.push(l, l + n, v, l + n, v + n, v)
          }
        }
      }
      const geom = new T.BufferGeometry()
      geom.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
      geom.setIndex(faces)
      geom.computeVertexNormals()
      return geom
    })
    part(p, geo, m, x, y, z).rotation.z = side * pitch
  }
  const skull = group(head),
    chassis = group(body),
    eyes = [],
    wings = []
  box(skull, coat, 0, 0.003, -0.045, 0.916, 0.717, 0.662, 0.279, 4)
  oval(skull, coat, 0, 0.063, -0.022, 0.458, 0.333, 0.354, 28)
  // Scalloped white face mask and optic receivers on the temples.
  for (const j of [-1, 1]) {
    const x = j * 0.217
    oval(skull, porcelain, x, -0.043, 0.157, 0.262, 0.281, 0.176, 24)
    wheel(skull, graphite, 0.441 * j, -0.013, -0.034, 0.126, 0.081, 'x')
    wheel(skull, coat, 0.482 * j, -0.013, -0.034, 0.11, 0.042, 'x')
    wheel(skull, gold, 0.506 * j, -0.013, -0.034, 0.061, 0.019, 'x')
    wheel(skull, graphite, 0.518 * j, -0.013, -0.034, 0.032, 0.013, 'x')
    // Swept sensor vanes are seated in the helmet, behind the brows.
    foil(skull, coat, j, j * 0.179, 0.21, -0.098, 0.405, 0.117, 0.102, 0.055, 0.763)
    foil(skull, graphite, j, j * 0.244, 0.264, -0.016, 0.287, 0.065, 0.031, 0.044, 0.785)
    foil(skull, gold, j, j * 0.294, 0.327, 0.009, 0.169, 0.024, 0.012, 0.023, 0.749)
    foil(skull, porcelain, j, j * 0.038, 0.173, 0.229, 0.364, 0.056, 0.054, 0.052, 0.238)
    // Lenses: satin body, knurled bezel, luminous reticle and two glints.
    wheel(skull, graphite, x, -0.021, 0.278, 0.212, 0.123, 'z', 36)
    hoop(skull, coat, x, -0.021, 0.333, 0.205, 0.017)
    hoop(skull, gold, x, -0.021, 0.347, 0.181, 0.011)
    oval(skull, display, x, -0.021, 0.317, 0.175, 0.175, 0.077, 28)
    const iris = group(head, x, -0.021, 0.39)
    wheel(iris, dark, 0, 0, 0, 0.127, 0.018, 'z', 28)
    hoop(iris, beam, 0, 0, 0.01, 0.114, 0.012)
    hoop(iris, ice, 0, 0, 0.013, 0.097, 0.017)
    oval(iris, display, 0, 0, 0.011, 0.084, 0.084, 0.021, 20)
    oval(iris, frost, -0.036, 0.045, 0.032, 0.034, 0.034, 0.01, 14)
    oval(iris, ice, 0.042, -0.031, 0.035, 0.015, 0.015, 0.006, 10)
    bake(iris)
    eyes.push(iris)
    for (let i = 0; i < 3; i++) {
      const a = 0.121 * i - 0.121
      box(
        skull,
        porcelain,
        x + 0.195 * sin(a),
        -0.021 + 0.195 * cos(a),
        0.354,
        0.013,
        0.023,
        0.008,
        0.003,
      ).rotation.z = -a
    }
    for (let i = 0; i < 2; i++)
      oval(skull, gold, j * (0.258 + i * 0.046), -0.234 + 0.023 * i, 0.276, 0.013, 0.011, 0.012, 10)
  }
  // Hooked gold upper mandible and small amber lower shell.
  oval(skull, amber, 0, -0.219, 0.31, 0.069, 0.071, 0.061, 16)
  const beak = shared('owl:bill', () => {
    const geo = new T.CylinderGeometry(0.087, 0.009, 0.136, 16)
    geo.scale(1, 1, 0.762)
    geo.rotateX(-0.36)
    return geo
  })
  part(skull, beak, gold, 0, -0.19, 0.365)
  oval(skull, gold, 0, -0.134, 0.342, 0.087, 0.035, 0.067, 16)
  // Rear access cover, indicator port and feather-pattern grille.
  box(skull, graphite, 0, 0.027, -0.371, 0.37, 0.208, 0.041, 0.02, 2)
  box(skull, coat, 0, 0.027, -0.393, 0.331, 0.172, 0.031, 0.015)
  for (let j = -1; j <= 1; j++)
    box(
      skull,
      graphite,
      0,
      0.026 + j * 0.042,
      -0.412,
      0.185 - 0.039 * Math.abs(j),
      0.015,
      0.011,
      0.005,
    )
  box(skull, porcelain, 0, 0.382, -0.032, 0.082, 0.022, 0.153, 0.01)
  bake(skull)

  wheel(chassis, graphite, 0, 0.339, 0, 0.17, 0.113)
  oval(chassis, coat, 0, 0.153, -0.016, 0.279, 0.23, 0.242, 24)
  oval(chassis, porcelain, 0, 0.148, 0.121, 0.207, 0.201, 0.141, 20)
  for (const j of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const v = i * 0.054
      box(
        chassis,
        i ? coat : graphite,
        j * 0.047,
        0.143 - v,
        0.261 - v * 0.27,
        0.095,
        0.026,
        0.015,
        0.007,
      ).rotation.z = 0.355 * j
    }
  }
  wheel(chassis, graphite, 0, 0.236, 0.249, 0.052, 0.018, 'z')
  wheel(chassis, gold, 0, 0.236, 0.263, 0.034, 0.018, 'z')
  box(chassis, graphite, 0, 0.166, -0.24, 0.311, 0.223, 0.101, 0.049, 2)
  wheel(chassis, coat, 0, 0.175, -0.283, 0.101, 0.031, 'z')
  hoop(chassis, ice, 0, 0.175, -0.306, 0.061, 0.009)
  wheel(chassis, graphite, 0, -0.045, 0, 0.218, 0.076)
  wheel(chassis, coat, 0, -0.087, 0, 0.196, 0.034)
  hoop(chassis, ice, 0, -0.109, 0, 0.165, 0.013, true)
  wheel(chassis, dark, 0, -0.12, 0, 0.142, 0.046)
  wheel(chassis, frost, 0, -0.145, 0, 0.104, 0.017)
  bake(chassis)
  const plume = part(
    body,
    shared('owl:plume', () => new T.CylinderGeometry(0.108, 0.052, 0.119, 18, 1, true)),
    jet,
    0,
    -0.208,
    0,
  )
  const halo = hoop(body, ice, 0, -0.24, 0, 0.074, 0.006, true)
  for (const j of [-1, 1]) {
    const joint = group(body, j * 0.221, 0.253, -0.188)
    const wing = group(joint)
    wheel(wing, graphite, 0, 0, 0, 0.076, 0.118, 'z')
    wheel(wing, gold, 0, 0, -0.064, 0.047, 0.025, 'z')
    link(wing, graphite, [0, 0, 0], [0.232 * j, 0.048, 0], 0.039)
    // Stagger the outer primaries and overlap their inner coverts.
    foil(wing, coat, j, 0.042 * j, 0.035, 0.001, 0.487, 0.081, 0.044, 0.044, 0.16)
    foil(wing, porcelain, j, 0.073 * j, -0.019, 0.012, 0.422, 0.074, 0.039, -0.018, 0.017)
    foil(wing, coat, j, 0.077 * j, -0.052, 0.026, 0.36, 0.067, 0.033, -0.037, -0.19)
    foil(wing, porcelain, j, 0.065 * j, -0.091, 0.033, 0.265, 0.06, 0.032, -0.04, -0.34)
    foil(wing, gold, j, 0.248 * j, 0.091, 0.043, 0.229, 0.019, 0.011, 0.026, 0.193)
    foil(wing, coat, j, 0.004 * j, 0.021, 0.052, 0.264, 0.095, 0.042, 0.035, -0.143)
    foil(wing, graphite, j, 0.042 * j, 0.009, -0.045, 0.246, 0.046, 0.011, 0.022, 0.076)
    foil(wing, ice, j, 0.083 * j, 0.019, -0.061, 0.164, 0.014, 0.006, 0.016, 0.046)
    bake(wing)
    wings.push(joint)
  }
  return (t, walking = false, working = false, greet = 0, action = 'idle', step = 0) => {
    const loaded = action === 'carry' || action === 'give' || action === 'take'
    const busy = working || loaded || action === 'work'
    const fly = walking || action === 'walk' || action === 'carry'
    const wave = Math.max(0, Math.min(1, +greet || 0))
    // Local motion only. Keep shoulders and wrist IK in the supplied frame.
    const hover = 0.014 * sin(t * 2.72)
    skull.position.y = hover
    chassis.position.y = hover * 0.61
    const beat = sin(t * (fly ? 9.46 : 3.71))
    const blink = 1 - 0.946 * Math.max(0, 1 - Math.abs((t % 4.217) - 3.422) / 0.114)
    for (let i = 0; i < 2; i++) {
      const j = i * 2 - 1,
        eye = eyes[i],
        wing = wings[i]
      eye.position.y = -0.021 + hover + 0.007 * sin(t * 2.59)
      eye.position.x = 0.217 * j + 0.011 * sin(t * 0.943)
      eye.scale.y = blink
      wing.rotation.z =
        j * ((fly ? 0.101 : busy ? -0.593 : -0.955) + 0.901 * wave + (fly ? 0.451 : 0.088) * beat)
      wing.rotation.y = j * ((fly ? 0.069 : busy ? 0.16 : 0.239) - 0.036 * beat)
      wing.position.y = 0.253 + hover
      wing.scale.set(1, fly ? 0.927 : 0.85, 1)
    }
    halo.position.y = -0.236 + 0.022 * beat
    halo.scale.setScalar(1 + 0.117 * beat)
    plume.scale.y = 0.815 + 0.144 * beat
  }
}
