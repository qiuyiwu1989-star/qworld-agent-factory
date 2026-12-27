// A twin-track survey vehicle with a gimballed, variable-aperture cyclopean optic.
// Geometry is local to the common robot rig. Its hands retain the rig's normal IK.
export function build({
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
  bake,
  shared,
  enamel,
}) {
  const tau = Math.PI * 2,
    half = Math.PI / 2
  const orange = shared('rover-amber', () => enamel(0xffa318, 0.33, 0.48))
  const alloy = shared(
    'rover-metal',
    () => new T.MeshStandardMaterial({ color: 0x829cb4, metalness: 0.48, roughness: 0.34 }),
  )
  const rubber = shared(
    'rover-tyre',
    () => new T.MeshStandardMaterial({ color: 0x0b1421, roughness: 0.79 }),
  )
  const irisGlass = shared(
    'rover-glass',
    () =>
      new T.MeshPhysicalMaterial({
        color: 0x063255,
        emissive: 0x001327,
        roughness: 0.19,
        clearcoat: 1,
        clearcoatRoughness: 0.13,
      }),
  )
  function ring(p, m, x, y, z, r, d, side = false) {
    const o = part(
      p,
      shared('rover-ring' + [r, d], () => new T.TorusGeometry(r, d, 8, 42)),
      m,
      x,
      y,
      z,
    )
    if (side) o.rotation.y = half
    return o
  }
  for (const leg of legs) leg.visible = false
  const under = group(root, 0, 0.156, -0.059)
  const hull = group(body),
    shell = group(head)
  const rollers = []
  // Axles and a sprung, two-step chassis.
  box(under, graphite, 0, 0.034, 0, 0.856, 0.19, 0.584, 0.061)
  box(under, alloy, 0, 0.077, 0, 0.741, 0.145, 0.733, 0.047)
  box(under, coat, 0, 0.118, 0, 0.737, 0.092, 0.784, 0.043)
  box(under, graphite, 0, 0.049, 0.372, 0.577, 0.112, 0.088, 0.033)
  box(under, display, 0, 0.058, 0.412, 0.265, 0.057, 0.019, 0.008)
  for (let i = -2; i <= 2; i++) box(under, ice, i * 0.044, 0.06, 0.422, 0.022, 0.031, 0.005, 0.002)
  const straight = 0.488,
    r = 0.133,
    circ = 2 * straight + tau * r
  const n = 26
  const pads = new T.InstancedMesh(
    shared('rover-pad', () => new T.BoxGeometry(0.224, 0.036, 0.053)),
    graphite,
    2 * n,
  )
  const ridges = new T.InstancedMesh(
    shared('rover-lug', () => new T.BoxGeometry(0.13, 0.009, 0.023)),
    alloy,
    2 * n,
  )
  const padGroup = group(under)
  padGroup.add(pads, ridges)
  for (let o of [pads, ridges]) {
    o.castShadow = o.receiveShadow = true
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    o.boundingSphere = new T.Sphere(new T.Vector3(), 0.86)
  }
  for (const s of [-1, 1]) {
    const x = 0.462 * s
    box(under, rubber, x, 0, 0, 0.191, 0.256, straight, 0.039)
    for (let i = -1; i <= 1; i++) {
      const z = (i * straight) / 2
      wheel(under, rubber, x, 0, z, 0.133, 0.199, 'x', 30)
      const rim = group(under, x + s * 0.109, 0, z)
      rollers.push(rim)
      wheel(rim, alloy, 0, 0, 0, 0.113, 0.022, 'x', 28)
      wheel(rim, graphite, s * 0.011, 0, 0, 0.091, 0.023, 'x', 28)
      wheel(rim, i === 0 ? orange : coat, s * 0.023, 0, 0, 0.064, 0.019, 'x', 22)
      wheel(rim, porcelain, s * 0.037, 0, 0, 0.022, 0.013, 'x', 12)
      for (let k = 0; k < 3; k++) {
        const a = (tau * k) / 3
        box(
          rim,
          alloy,
          s * 0.027,
          0.063 * Math.cos(a),
          0.063 * Math.sin(a),
          0.01,
          0.03,
          0.017,
          0.004,
        ).rotation.x = a
      }
      bake(rim)
    }
    box(under, coat, x, 0.167, 0, 0.241, 0.043, 0.722, 0.021)
    box(under, porcelain, x, 0.19, -0.211, 0.188, 0.014, 0.067, 0.006)
    box(under, orange, s * 0.228, 0.056, 0.416, 0.081, 0.048, 0.013, 0.006)
  }
  bake(under)
  // A wide enamel breastplate with inset headlights and a high-visibility tow point.
  box(hull, coat, 0, 0.105, -0.061, 0.668, 0.253, 0.593, 0.091, 2)
  box(hull, porcelain, 0, 0.144, 0.206, 0.541, 0.161, 0.096, 0.046, 2)
  box(hull, graphite, 0, 0.147, 0.253, 0.458, 0.097, 0.038, 0.018)
  for (let s of [-1, 1]) {
    box(hull, frost, 0.153 * s, 0.15, 0.275, 0.092, 0.037, 0.011, 0.005)
    box(hull, alloy, s * 0.283, 0.173, -0.117, 0.106, 0.177, 0.33, 0.047)
    box(hull, porcelain, s * 0.223, 0.122, -0.352, 0.092, 0.17, 0.054, 0.022)
  }
  box(hull, orange, 0, 0.067, 0.269, 0.126, 0.078, 0.037, 0.017)
  box(hull, graphite, 0, 0.064, 0.286, 0.069, 0.032, 0.012, 0.005)
  wheel(hull, graphite, 0, 0.265, -0.004, 0.218, 0.099)
  wheel(hull, alloy, 0, 0.321, -0.004, 0.179, 0.048)
  wheel(hull, ice, 0, 0.347, -0.004, 0.151, 0.014)
  bake(hull)

  // Boxy sensor pod, short rain shade, twin filter housings and a telescopic aerial.
  box(shell, coat, 0, 0.015, -0.066, 0.868, 0.649, 0.664, 0.184, 4)
  box(shell, graphite, 0, 0.016, -0.373, 0.558, 0.361, 0.087, 0.043, 2)
  for (let i = -2; i <= 2; i++)
    box(shell, alloy, 0, 0.019 + i * 0.056, -0.416, 0.405, 0.023, 0.017, 0.008)
  box(shell, porcelain, 0, 0.311, -0.063, 0.539, 0.075, 0.494, 0.036)
  box(shell, coat, 0, 0.348, -0.065, 0.438, 0.035, 0.379, 0.017)
  for (let j = -1; j <= 1; j++)
    box(shell, graphite, 0, 0.366, -0.095 + j * 0.064, 0.308, 0.012, 0.032, 0.006)
  box(shell, coat, 0, 0.303, 0.192, 0.692, 0.072, 0.239, 0.036, 2)
  box(shell, porcelain, 0, 0.302, 0.311, 0.424, 0.037, 0.015, 0.007)
  for (let s of [-1, 1]) {
    wheel(shell, graphite, s * 0.424, 0.001, -0.068, 0.187, 0.071, 'x', 32)
    wheel(shell, alloy, s * 0.467, 0.001, -0.068, 0.153, 0.049, 'x', 32)
    wheel(shell, coat, s * 0.492, 0.001, -0.068, 0.137, 0.042, 'x', 32)
    ring(shell, porcelain, s * 0.515, 0.001, -0.068, 0.092, 0.012, true)
    wheel(shell, graphite, s * 0.516, 0.001, -0.068, 0.051, 0.021, 'x')
    wheel(shell, ice, s * 0.528, 0.001, -0.068, 0.031, 0.009, 'x')
    for (let i = 0; i < 3; i++)
      box(shell, orange, s * 0.374, 0.034 - i * 0.06, 0.23, 0.071, 0.029, 0.034, 0.012).rotation.z =
        -s * 0.2
  }
  wheel(shell, graphite, 0.298, 0.27, -0.197, 0.069, 0.114)
  wheel(shell, alloy, 0.298, 0.398, -0.197, 0.017, 0.17)
  wheel(shell, orange, 0.298, 0.484, -0.197, 0.049, 0.063)
  oval(shell, frost, 0.298, 0.518, -0.197, 0.032, 0.02, 0.032, 14)
  // Machined lens barrel with a stepped cyan reticle.
  wheel(shell, graphite, 0, -0.019, 0.231, 0.332, 0.135, 'z', 56)
  wheel(shell, porcelain, 0, -0.019, 0.301, 0.303, 0.057, 'z', 56)
  wheel(shell, display, 0, -0.019, 0.333, 0.276, 0.044, 'z', 56)
  ring(shell, beam, 0, -0.019, 0.356, 0.245, 0.01)
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16
    box(
      shell,
      i % 4 === 0 ? ice : alloy,
      0.245 * Math.sin(a),
      -0.019 + 0.245 * Math.cos(a),
      0.366,
      0.014,
      i % 4 === 0 ? 0.042 : 0.021,
      0.008,
      0.003,
    ).rotation.z = -a
  }
  oval(shell, irisGlass, 0, -0.019, 0.351, 0.223, 0.223, 0.052, 36)
  bake(shell)

  const iris = group(head, 0, -0.019, 0.386),
    focus = group(iris)
  wheel(focus, display, 0, 0, 0.016, 0.167, 0.025, 'z', 48)
  ring(focus, ice, 0, 0, 0.027, 0.149, 0.016)
  ring(focus, beam, 0, 0, 0.031, 0.119, 0.013)
  oval(focus, display, 0, 0, 0.031, 0.113, 0.113, 0.017, 24)
  oval(focus, frost, -0.061, 0.061, 0.048, 0.037, 0.037, 0.009, 16)
  oval(focus, ice, 0.049, -0.047, 0.048, 0.016, 0.016, 0.006, 12)
  bake(focus)
  const sweep = group(head, 0, -0.019, 0.371)
  part(
    sweep,
    shared('rover-tick', () => new T.TorusGeometry(0.244, 0.012, 6, 12, Math.PI * 0.27)),
    ice,
    0,
    0,
    0.006,
  )
  const m = new T.Matrix4()
  let elapsed = 0,
    last = 0,
    moving = false
  function drive(dt) {
    elapsed = (elapsed + dt * 0.871) % circ
    for (let i = 0; i < n; i++) {
      const u = ((i * circ) / n + elapsed) % circ
      let y, z, a
      if (u < straight) {
        y = r
        z = u - straight / 2
        a = 0
      } else if (u < straight + Math.PI * r) {
        a = (u - straight) / r
        y = r * Math.cos(a)
        z = straight / 2 + r * Math.sin(a)
      } else if (u < 2 * straight + Math.PI * r) {
        a = Math.PI
        y = -r
        z = straight / 2 - (u - straight - Math.PI * r)
      } else {
        a = Math.PI + (u - 2 * straight - Math.PI * r) / r
        y = r * Math.cos(a)
        z = -straight / 2 + r * Math.sin(a)
      }
      m.makeRotationX(a)
      for (let k = 0; k < 2; k++) {
        const x = (2 * k - 1) * 0.462
        pads.setMatrixAt(i + n * k, m.setPosition(x, y, z))
        ridges.setMatrixAt(
          i + n * k,
          m.setPosition(x, y + 0.018 * Math.cos(a), z + 0.018 * Math.sin(a)),
        )
      }
    }
    pads.instanceMatrix.needsUpdate = ridges.instanceMatrix.needsUpdate = true
    for (const o of rollers) o.rotation.x = elapsed / r
  }
  drive(0)
  return (t, walking, working, greet, action, step) => {
    const rolling = walking || action === 'walk' || action === 'carry',
      scan = working || action === 'work'
    // Slide the optical carriage aft on a forward lean, leaving handoff clearance.
    head.position.z =
      0.004 -
      0.696 * Math.max(0, Math.sin(body.rotation.x)) -
      0.07 * Math.abs(Math.sin(head.rotation.y))
    if (rolling) drive(moving ? Math.max(0, Math.min(0.12, t - last)) : 0)
    last = t
    moving = rolling
    const w = scan ? 5.3 : 1.25
    const blink = Math.max(0, 1 - Math.abs((t % 4.2) - 2.82) / 0.093)
    iris.position.x = (scan ? 0.045 : 0.021) * Math.sin(t * w)
    iris.position.y = -0.019 + (scan ? -0.033 : 0.013 * Math.sin(t * 0.82))
    const k = scan ? 0.853 + 0.072 * Math.sin(t * 8.7) : 1 + 0.027 * Math.cos(t * 2.13)
    focus.scale.set(k, k * (1 - 0.858 * blink), 1)
    sweep.rotation.z = scan ? -t * 3.51 : 1.38 + 0.264 * Math.sin(t * 0.92)
    // Lift the unoccupied grippers away from the fenders; leave IK entirely alone.
    if ((!action || action === 'idle' || action === 'walk') && !working) {
      for (let i = 0; i < arms.length; i++) {
        if (i === 1 && greet > 0) continue
        const { shoulder, fore } = arms[i]
        shoulder.rotation.x =
          -0.89 + (rolling ? 0.066 * Math.sin(t * 7 + i * Math.PI) : 0.028 * Math.sin(t * 2.4 + i))
        fore.rotation.x = -0.59
      }
    }
  }
}
