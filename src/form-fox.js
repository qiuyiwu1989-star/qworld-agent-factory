// Ceramic fox. All dimensions are local to the shared biped rig.
export function build({
  T,
  body,
  head,
  legs,
  tint = 0xff751e,
  coat,
  graphite,
  porcelain,
  display,
  frost,
  ice,
  group,
  part,
  box,
  oval,
  wheel,
  bake,
  shared,
  enamel,
}) {
  const pi = Math.PI,
    V = (...p) => new T.Vector3(...p)
  coat = coat || shared('fox-enamel:' + tint, () => enamel(tint, 0.245, 0.7))
  const glow = shared(
    'fox-blue',
    () => new T.MeshBasicMaterial({ color: 0x00abff, toneMapped: false }),
  )
  const enamelDark = shared('fox-inner:' + tint, () =>
    enamel(new T.Color(tint).multiplyScalar(0.6), 0.36, 0.33),
  )
  // Loft through closed rings. The same construction works for ear domes
  // and tapered tail sleeves; no flat sprite surfaces are used.
  function shell(g, m, key, n, k, point, flip = false) {
    const geom = shared('fox:' + key, () => {
      const vs = [],
        is = []
      for (let j = 0; j <= k; j++)
        for (let i = 0; i < n; i++) {
          const v = point(j, (2 * pi * i) / n)
          vs.push(v.x, v.y, v.z)
          if (j === k) continue
          const a = j * n + i,
            b = j * n + ((i + 1) % n),
            c = a + n,
            d = b + n
          if (flip) is.push(a, c, b, b, c, d)
          else is.push(a, b, c, b, d, c)
        }
      const mesh = new T.BufferGeometry()
      mesh.setAttribute('position', new T.Float32BufferAttribute(vs, 3))
      mesh.setIndex(is)
      mesh.computeVertexNormals()
      return mesh
    })
    part(g, geom, m, 0, 0, 0)
  }
  // Rounded, curved inlays follow the helmet rather than sitting on a plane.
  function inlay(key, m, pts, z, depth, bevel, curve) {
    const geom = shared('fox:face:' + key, () => {
      const edge = new T.CatmullRomCurve3(
        pts.map(([x, y]) => V(x, y, 0)),
        true,
        'centripetal',
      )
      const shape = new T.Shape(
        edge
          .getPoints(pts.length * 5)
          .slice(0, -1)
          .map((p) => new T.Vector2(p.x, p.y)),
      )
      const geo = new T.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 3,
      })
      const ps = geo.getAttribute('position')
      for (let i = 0; i < ps.count; i++)
        ps.setZ(i, ps.getZ(i) + z - curve * ps.getX(i) ** 2 - 0.41 * ps.getY(i) ** 2)
      geo.computeVertexNormals()
      return geo
    })
    part(head, geom, m, 0, 0, 0)
  }
  // Tapered helmet with an uninterrupted midnight glass visor.
  box(head, coat, 0, 0.013, -0.027, 0.943, 0.618, 0.638, 0.268, 4)
  box(head, enamelDark, 0, -0.009, -0.332, 0.409, 0.202, 0.043, 0.021, 2)
  box(head, coat, 0, -0.01, -0.354, 0.372, 0.178, 0.028, 0.014, 2)
  const glass = [
    [0, 0.179],
    [-0.227, 0.196],
    [-0.363, 0.15],
    [-0.404, 0.058],
    [-0.376, -0.037],
    [-0.222, -0.136],
    [0, -0.191],
    [0.222, -0.136],
    [0.376, -0.037],
    [0.404, 0.058],
    [0.363, 0.15],
    [0.227, 0.196],
  ]
  inlay(
    'bezel',
    graphite,
    glass.map(([x, y]) => [1.048 * x, y * 1.1]),
    0.245,
    0.07,
    0.017,
    0.61,
  )
  inlay('visor', display, glass, 0.296, 0.053, 0.014, 0.61)
  const eyes = group(head, 0, 0.026, 0),
    ears = []
  for (const s of [-1, 1]) {
    const ear = group(head, s * 0.294, 0.192, -0.038)
    ears.push(ear)
    // A nested, swept triangular ceramic receiver with a smoked inset.
    function cup(key, m, rows) {
      shell(
        ear,
        m,
        key + s,
        26,
        rows.length - 1,
        (j, a) => {
          const [y, x, z, w, d] = rows[j]
          return V(s * x + w * Math.cos(a), y, z + d * Math.sin(a))
        },
        true,
      )
    }
    cup('outer', coat, [
      [-0.083, -0.016, 0, 0.002, 0.002],
      [-0.03, -0.012, 0.002, 0.165, 0.111],
      [0.022, 0, 0.005, 0.19, 0.135],
      [0.095, 0.021, 0.006, 0.175, 0.125],
      [0.206, 0.066, 0, 0.126, 0.097],
      [0.341, 0.132, -0.016, 0.068, 0.059],
      [0.427, 0.171, -0.024, 0.032, 0.032],
      [0.444, 0.176, -0.027, 0.018, 0.021],
      [0.453, 0.177, -0.027, 0.001, 0.001],
    ])
    cup('insert', graphite, [
      [0.016, 0, 0.087, 0.01, 0.01],
      [0.052, 0.011, 0.1, 0.133, 0.044],
      [0.108, 0.029, 0.103, 0.128, 0.044],
      [0.192, 0.065, 0.088, 0.092, 0.035],
      [0.309, 0.124, 0.049, 0.039, 0.022],
      [0.374, 0.152, 0.024, 0.002, 0.002],
    ])
    cup('lining', enamelDark, [
      [0.071, 0.025, 0.133, 0.009, 0.008],
      [0.098, 0.036, 0.139, 0.082, 0.017],
      [0.146, 0.056, 0.128, 0.076, 0.018],
      [0.218, 0.087, 0.101, 0.05, 0.013],
      [0.311, 0.127, 0.068, 0.002, 0.003],
    ])
    bake(ear)
    // White cheek fins meet below the nose and sweep back round the jaw.
    const cheek = [
      [0.02, -0.157],
      [0.18, -0.145],
      [0.341, -0.095],
      [0.512, 0.003],
      [0.521, -0.045],
      [0.455, -0.145],
      [0.316, -0.219],
      [0.11, -0.281],
      [0.03, -0.25],
    ]
    inlay(
      'cheek' + s,
      porcelain,
      cheek.map(([x, y]) => [s * x, y]),
      0.225,
      0.14,
      0.022,
      0.71,
    )
    wheel(head, graphite, s * 0.455, 0.042, -0.055, 0.107, 0.027, 'x', 24)
    wheel(head, porcelain, s * 0.475, 0.042, -0.055, 0.079, 0.019, 'x', 24)
    wheel(head, coat, s * 0.486, 0.042, -0.055, 0.05, 0.014, 'x')
    // Matching chevrons make the rear view readable at map scale.
    box(head, porcelain, s * 0.069, -0.011, -0.372, 0.145, 0.035, 0.018, 0.009, s * 0.42)
    const x = s * 0.163
    oval(eyes, glow, x, 0, 0.35, 0.066, 0.094, 0.017, 18).rotation.z = -s * 0.112
    oval(eyes, ice, x, 0, 0.36, 0.054, 0.086, 0.019, 18).rotation.z = -s * 0.112
    oval(eyes, frost, x, 0.011, 0.371, 0.033, 0.066, 0.014, 16).rotation.z = -s * 0.112
    for (let i = 0; i < 2; i++)
      box(
        head,
        ice,
        s * (0.276 + i * 0.038),
        -0.052 + i * 0.012,
        0.325 - i * 0.014,
        0.024,
        0.011,
        0.012,
        0.005,
      ).rotation.y = s * 0.34
  }
  // Snout and a small, inverted triangular ranging sensor.
  oval(head, porcelain, 0, -0.194, 0.312, 0.15, 0.108, 0.101, 22)
  inlay(
    'nose',
    graphite,
    [
      [0, -0.136],
      [-0.056, -0.145],
      [-0.042, -0.18],
      [0, -0.211],
      [0.042, -0.18],
      [0.056, -0.145],
    ],
    0.397,
    0.029,
    0.009,
    0.53,
  )
  box(head, porcelain, 0, -0.15, 0.427, 0.053, 0.01, 0.009, 0.004)
  bake(eyes)
  bake(head)
  // Ivory bib, dark collar and glowing chest sensor.
  wheel(body, graphite, 0, 0.344, 0, 0.171, 0.107)
  box(body, coat, 0, 0.155, 0, 0.504, 0.362, 0.389, 0.145, 3)
  oval(body, porcelain, 0, 0.159, 0.145, 0.177, 0.171, 0.071, 20)
  wheel(body, enamelDark, 0, 0.301, 0, 0.205, 0.051)
  wheel(body, graphite, 0, 0.207, 0.21, 0.061, 0.032, 'z')
  wheel(body, ice, 0, 0.207, 0.229, 0.039, 0.014, 'z')
  for (let i = 0; i < 2; i++) {
    const boot = group(legs[i])
    box(boot, porcelain, 0, -0.221, 0.174, 0.236, 0.105, 0.108, 0.05, 2)
    bake(boot)
  }
  // Curved articulation runs from the sacrum to a raised porcelain brush.
  const tail = group(body, 0, 0.12, -0.164)
  const path = new T.CatmullRomCurve3(
    [
      [0, 0, 0],
      [0.087, -0.053, -0.21],
      [0.246, 0.004, -0.438],
      [0.384, 0.168, -0.61],
      [0.445, 0.425, -0.671],
      [0.408, 0.658, -0.599],
      [0.285, 0.836, -0.492],
    ].map((p) => V(...p)),
  )
  const frames = path.computeFrenetFrames(100, false)
  const radius = (u) => 0.084 + 0.139 * Math.sin(pi * u * 0.89) ** 1.7
  function brush(name, m, a, b, count, profile) {
    shell(tail, m, 'tail' + name, 24, count, (i, theta) => {
      const p = i / count,
        u = a + (b - a) * p,
        r = profile(u, p),
        j = Math.round(u * 100)
      return path
        .getPointAt(u)
        .addScaledVector(frames.normals[j], r * Math.cos(theta))
        .addScaledVector(frames.binormals[j], r * 0.95 * Math.sin(theta))
    })
  }
  brush('joint', graphite, 0, 0.736, 32, (u) => radius(u) * 0.91)
  for (const [n, a, b] of [
    [0, 0.009, 0.191],
    [1, 0.197, 0.391],
    [2, 0.398, 0.604],
  ]) {
    brush(n, coat, a, b, 12, (u, p) => radius(u) * (0.87 + 0.13 * Math.pow(Math.sin(pi * p), 0.37)))
  }
  brush(
    'tip',
    porcelain,
    0.61,
    1,
    26,
    (u, p) =>
      radius(u) * (0.89 + 0.11 * Math.min(1, Math.sqrt(p * 7))) * Math.sqrt(Math.max(0, 1 - p * p)),
  )
  bake(tail)
  bake(body)
  return (t, walking, working, greet = 0) => {
    const sin = Math.sin,
      beat = t * 9.4 + 1.3
    const blink = (t + 0.81) % 3.87
    eyes.scale.y = 1 - 0.947 * Math.max(0, 1 - Math.abs(blink - 2.03) / 0.105)
    tail.rotation.y =
      (walking ? 0.135 : working ? 0.07 : 0.096) * sin(walking ? beat : t * 2.26) +
      greet * 0.115 * sin(t * 7.4)
    tail.rotation.x = 0.045 * sin(t * 2.11) + (walking ? 0.069 * sin(beat * 2) : 0)
    for (let i = 0; i < 2; i++) {
      const twitch = Math.max(0, sin(t * 2.43 + i * 0.67)) ** 19
      ears[i].rotation.z = (2 * i - 1) * (-0.026 - 0.105 * twitch - 0.079 * greet)
      ears[i].rotation.x =
        (working ? 0.075 : 0) + (walking ? 0.064 * sin(beat + i) : 0.018 * sin(t * 2.64 + i))
    }
  }
}
