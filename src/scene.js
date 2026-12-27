import * as T from 'three'
import { bot } from './town-bot.js'
import { box, cyl, emit, group, shade, tex } from './town-map.js'
import { illumination } from './v4-light.js'
import { roster } from '../examples/team.js'
const ink = 0x151d3e,
  blue = 0x364977,
  soft = 0x95a7ce,
  cloud = 0xd2def1,
  white = 0xf8f7f2,
  orange = 0xff9a24
const tau = Math.PI * 2
function ring(g, x, y, z, r, mat, d = 0.018) {
  const o = new T.Mesh(new T.TorusGeometry(r, d, 6, 50), mat)
  o.rotation.x = Math.PI / 2
  o.position.set(x, y, z)
  g.add(o)
  return o
}
export function buildScene(canvas, open) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 3, -3, 0.1, 120),
    renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    })
  illumination(scene)
  const base = group(scene),
    mint = emit(0x73ffda),
    ice = emit(0xbdfaff),
    sun = emit(0xffb64c),
    strip = emit(0x759fff),
    gloss = new T.MeshStandardMaterial({ color: 0x293c6e, roughness: 0.28, metalness: 0.55 })
  const disk = (g, x, y, z, r, mat, d = 0.022) => ring(g, x, y, z, r, mat, d)
  const platform = (x, w, h, a) => {
    const g = group(base, x)
    for (const [y, b, c, m] of [
      [-0.57, 0.26, 0.86, ink],
      [-0.41, 0.17, 0.945, blue],
      [-0.29, 0.09, 0.956, a],
      [-0.16, 0.18, 1, gloss],
      [-0.04, 0.105, 0.99, soft],
    ])
      box(g, m, 0, y, 0, w * c, b, h * c, 0.09)
    for (let k = -1; k <= 1; k++)
      for (let j = -1; j <= 1; j++)
        box(
          g,
          cloud,
          (k * (w - 0.08)) / 3,
          0.016,
          (j * (h - 0.08)) / 3,
          (w - 0.11) / 3,
          0.042,
          (h - 0.11) / 3,
          0.027,
        )
    for (const i of [-1, 1]) {
      box(g, ink, i * (w * 0.5 - 0.45), -0.178, h / 2, 0.61, 0.184, 0.064, 0.033)
      for (const k of [-1, 0, 1])
        box(
          g,
          a,
          i * (w * 0.5 - 0.45) + k * 0.15,
          -0.17,
          h / 2 + 0.038,
          0.066,
          0.075,
          0.018,
        ).rotation.z = -0.4
      box(g, a, i * (w * 0.5 - 0.08), 0.062, 0, 0.029, 0.029, h - 0.22)
    }
    for (let j = -3; j <= 3; j++) box(g, soft, j * 0.158, -0.162, h / 2, 0.077, 0.046, 0.035)
    return g
  }
  const sides = [-1, 1].map((dir, i) => {
    const a = i ? sun : strip,
      g = platform(dir * 3.25, 3.16, 3.18, a)
    const m = group(g, dir * 0.7, 0, -0.95, -dir * 0.38)
    box(m, ink, 0, 0.19, 0, 1.1, 0.26, 0.46, 0.08)
    box(m, blue, 0, 0.65, 0, 0.24, 0.83, 0.15, 0.03)
    box(m, gloss, 0, 1.31, 0, 1.81, 1.05, 0.16, 0.1)
    box(m, emit(0x14284a), 0, 1.31, 0.092, 1.68, 0.9, 0.024, 0.03)
    for (let k = 0; k < 3; k++)
      box(m, k === 0 ? a : strip, -0.68 + 0.12 * k, 1.655, 0.112, 0.073, 0.055, 0.025)
    for (let k = 0; k < 4; k++) {
      box(m, k === 0 ? ice : strip, -0.68, 1.48 - k * 0.138, 0.113, 0.055, 0.05, 0.018)
      box(
        m,
        k === 0 ? ice : k === 2 ? a : soft,
        -0.56 + (0.4 - k * 0.055),
        1.48 - k * 0.138,
        0.113,
        0.8 - k * 0.11,
        0.044,
        0.012,
      )
    }
    for (let k = 0; k < 4; k++)
      box(
        m,
        k === 2 ? a : mint,
        0.33 + k * 0.11,
        1.063 + 0.056 * k,
        0.124,
        0.072,
        0.22 + 0.105 * k,
        0.02,
      )
    const s = group(g, dir * 1.19, 0, 0.55)
    box(s, ink, 0, 0.43, 0, 0.47, 0.79, 0.75, 0.08)
    box(s, blue, 0, 0.79, 0, 0.5, 0.08, 0.79, 0.04)
    for (let j = 0; j < 3; j++) {
      box(s, soft, 0, 0.25 + 0.16 * j, 0.38, 0.37, 0.115, 0.026, 0.012)
      box(s, j ? mint : a, 0.085, 0.25 + 0.16 * j, 0.397, 0.11, 0.044, 0.014)
    }
    cyl(s, a, 0, 0.869, 0, 0.116, 0.065)
    for (let j = -1; j <= 1; j++)
      box(g, ink, j * 0.2, 0.061, 1.35, 0.12, 0.033, 0.18).rotation.y = -0.35
    return g
  })
  const island = platform(0, 3.26, 2.69, mint)
  for (let i = 0; i < 3; i++)
    cyl(
      island,
      [ink, blue, gloss][i],
      0,
      0.072 + i * 0.065,
      -0.43,
      1.025 - i * 0.055,
      0.075,
      1.025 - i * 0.055,
      70,
    )
  disk(island, 0, 0.25, -0.43, 0.83, mint)
  disk(island, 0, 0.246, -0.43, 0.75, strip, 0.009)
  for (let j = -6; j <= 6; j++) box(island, j * 0.208, 0.055, 1.07, 0.1, 0.026, 0.077)
  const halo = tex(128, (g) => {
    let r = g.createRadialGradient(64, 64, 0, 64, 64, 63)
    r.addColorStop(0, 'white')
    r.addColorStop(1, '#ffffff00')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
  })
  const light = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      opacity: 0.45,
      transparent: true,
      color: 0x4fffd5,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  island.add(light)
  light.position.set(0, 0.63, -0.5)
  light.scale.set(3, 1.5, 1)
  const artifact = group(island, 0, 1.14, -0.52)
  box(artifact, ink, 0, 0, -0.06, 1.59, 1.36, 0.16, 0.086)
  box(artifact, mint, 0, 0, 0.021, 1.5, 1.28, 0.03, 0.041)
  const paper = new T.Mesh(new T.PlaneGeometry(1.456, 1.236), emit(0xffffff))
  artifact.add(paper)
  paper.position.z = 0.07
  artifact.rotation.x = -0.18
  function drawCard(title, body) {
    const map = tex(512, (g, n) => {
      g.fillStyle = '#f3fcff'
      g.fillRect(0, 0, n, n)
      g.fillStyle = '#1e3556'
      g.fillRect(0, 0, n, 117)
      g.fillStyle = '#abffe6'
      g.font = 'bold 43px sans-serif'
      g.fillText(title, 35, 80, 440)
      g.fillStyle = '#19354a'
      g.font = 'bold 56px sans-serif'
      g.fillText(body, 34, 208, 445)
      for (let k = 0; k < 4; k++) {
        g.fillStyle = ['#12ac99', '#7697d1', '#ffad56', '#92b6f8'][k]
        g.fillRect(36, 254 + k * 60, 38, 34)
        g.fillStyle = '#6885a5'
        g.fillRect(94, 262 + k * 60, 342 - k * 43, 18)
      }
    })
    paper.material.map?.dispose()
    paper.material.map = map
    paper.material.needsUpdate = true
  }
  const actors = [0, 1, 2].map((_, n) => {
    const parent = group(base),
      a = bot(parent, n, roster[n][4], roster[n][3])
    shade(parent, 0, 0.004, 0, 1.7, 1.27, 0.7)
    return { parent, a }
  })
  const cargo = group(base)
  box(cargo, orange, 0, 0, 0, 0.72, 0.47, 0.46, 0.056)
  box(cargo, ink, 0, 0, 0, 0.118, 0.48, 0.472, 0.015)
  box(cargo, white, 0.19, 0, 0.237, 0.16, 0.115, 0.01)
  box(cargo, mint, 0.19, 0.009, 0.245, 0.119, 0.032, 0.009)
  let selected = [0, 2],
    step = 2,
    rot = 0,
    baseline = 0,
    begin,
    enabled = false,
    frame,
    origin = 0,
    paused = false,
    last = 0,
    elapsed = 0,
    onstep,
    old = -1
  const low = matchMedia('(prefers-reduced-motion: reduce)')
  const smooth = (p) => T.MathUtils.smoothstep(p, 0, 1)
  const mix = (a, b, t) => a + (b - a) * smooth(t)
  const phases = [0, 3200, 6100, 9600]
  const getStep = () => (elapsed < phases[1] ? 0 : elapsed < phases[2] ? 1 : 2)
  let local = false,
    pulseAt = -1,
    pulseFrame
  function render() {
    const f = local && pulseAt >= 0 ? Math.min(1, (performance.now() - pulseAt) / 2400) : 1
    const t = local ? f * 2.4 : elapsed * 0.001,
      k = getStep(),
      p = (elapsed - phases[k]) / (phases[k + 1] - phases[k])
    const walking = k === 0 || k === 2
    const inwards = smooth(p / 0.39) - smooth((p - 0.61) / 0.39)
    const pass = smooth((p - 0.39) / 0.22)
    const lean = walking ? inwards : 0
    const sign = k === 2 ? -1 : 1
    base.rotation.y = rot
    sides[0].visible = !local
    artifact.visible = !local ? k === 2 && p >= 0.56 : step === 2 && f > 0.42
    artifact.scale.setScalar(
      local ? smooth((f - 0.42) / 0.27) : Math.max(0.02, smooth((p - 0.55) / 0.25)),
    )
    light.visible = artifact.visible
    cargo.visible = local ? f > 0.01 && f < 0.48 : walking && p > 0.025 && p < 0.91
    cargo.position.set(
      sign * mix(-1, 1, pass) * mix(2.46, 0.31, inwards),
      0.73 + 0.13 * Math.sin(pass * Math.PI),
      0.694,
    )
    if (local)
      cargo.position.set(mix(2.46, 0.36, f / 0.47), 0.73 + 0.13 * Math.sin(f * 6.28), 0.694)
    cargo.rotation.y = 0
    cargo.scale.setScalar(
      local
        ? 1 - smooth((f - 0.42) / 0.06)
        : smooth((p - 0.025) / 0.065) * (1 - smooth((p - 0.83) / 0.08)),
    )
    actors.forEach(({ parent }, i) => (parent.visible = selected.includes(i)))
    selected.forEach((n, j) => {
      const { parent, a } = actors[n],
        d = j ? 1 : -1
      parent.visible = !local || j === 1
      const motion = walking && !local
      const travel = local ? smooth(f / 0.42) - smooth((f - 0.6) / 0.4) : motion ? lean : 0
      const home = 2.91
      parent.position.set(d * mix(home, 1.01, travel), 0.048, 0.56 + (j === 1 ? 0.04 : 0))
      a.scale.setScalar(n === 2 ? 1.22 : 1.3)
      const toward = -d * 1.51
      const outward = d * 1.38
      a.rotation.y = motion
        ? mix(
            mix(-d * 0.5, toward, p * 7),
            mix(toward, mix(outward, -d * 0.5, (p - 0.83) / 0.17), (p - 0.59) / 0.14),
            smooth((p - 0.54) / 0.14),
          )
        : -d * 0.5
      const hand = motion && p >= 0.38 && p < 0.62
      const carrying = (d === -sign ? pass < 0.5 : pass >= 0.5) && cargo.visible
      const walkingNow = motion && ((p > 0.05 && p < 0.37) || (p > 0.65 && p < 0.96))
      const action = hand
        ? d === -sign
          ? 'give'
          : 'take'
        : walkingNow
          ? carrying
            ? 'carry'
            : 'walk'
          : carrying
            ? 'carry'
            : 'idle'
      if (local) {
        a.rotation.y = mix(-0.5, -1.44, travel)
        a.userData.act(
          1.6 + t,
          f < 0.4 ? 'carry' : f < 0.54 ? 'give' : f > 0.6 && f < 0.97 ? 'walk' : 'idle',
          n,
          smooth((f - 0.4) / 0.14),
        )
      } else {
        a.userData.act(1.6 + t, action, n, hand ? pass : p)
        if (carrying) {
          const u = a.userData.cargo.position.clone()
          u.y += 0.19
          u.multiplyScalar(a.scale.x).applyQuaternion(a.quaternion).add(parent.position)
          const hold = 1 - smooth((p - 0.33) / 0.06) + smooth((p - 0.61) / 0.06)
          cargo.position.lerp(u, hold)
          cargo.rotation.y = (a.rotation.y - toward) * hold
        }
      }
    })
    renderer.render(scene, camera)
  }
  function size() {
    let w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const u = Math.min(w / (local ? 7 : 10.46), h / 4.3)
    renderer.setPixelRatio(Math.min(1.8, devicePixelRatio))
    renderer.setSize(w, h, false)
    camera.left = -w / (2 * u)
    camera.right = -camera.left
    camera.top = h / (2 * u)
    camera.bottom = -camera.top
    const mid = local ? 1.55 : 0
    camera.position.set(mid, 5.85, 11.6)
    camera.lookAt(mid, 0.47, 0)
    camera.updateProjectionMatrix()
    render()
  }
  function tick(ts) {
    if (!enabled || paused) return
    if (ts - last >= 31) {
      last = ts
      elapsed = Math.min(9600, ts - origin)
      let k = getStep()
      if (k !== old) {
        old = k
        onstep(k)
      }
      render()
      if (elapsed >= 9600) {
        enabled = false
        onstep(3)
        return
      }
    }
    frame = requestAnimationFrame(tick)
  }
  function deposit() {
    if (low.matches || !local) return
    pulseAt = performance.now()
    function framePulse() {
      render()
      if (performance.now() - pulseAt < 2400) pulseFrame = requestAnimationFrame(framePulse)
      else {
        pulseAt = -1
        render()
      }
    }
    framePulse()
  }
  function stop() {
    pulseAt = -1
    cancelAnimationFrame(pulseFrame)
    enabled = false
    paused = false
    cancelAnimationFrame(frame)
  }
  function seek(k) {
    stop()
    step = k
    elapsed = [1470, 4370, 9600][k]
    render()
  }
  function play(cb) {
    stop()
    enabled = true
    elapsed = 0
    old = -1
    onstep = cb
    origin = performance.now()
    frame = requestAnimationFrame(tick)
  }
  function pause() {
    if (!enabled) return
    paused = !paused
    if (paused) cancelAnimationFrame(frame)
    else {
      origin = performance.now() - elapsed
      frame = requestAnimationFrame(tick)
    }
  }
  const observer = new ResizeObserver(size)
  observer.observe(canvas)
  let moved = false
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    begin = e.clientX
    baseline = rot
    moved = false
  }
  canvas.onpointermove = (e) => {
    if (begin == null) return
    let dx = e.clientX - begin
    if (Math.abs(dx) > 4) moved = true
    rot = T.MathUtils.clamp(baseline + dx * 0.004, -0.42, 0.42)
    render()
  }
  canvas.onlostpointercapture = () => (begin = null)
  canvas.onpointerup = (e) => {
    if (moved || !artifact.visible) return
    const b = canvas.getBoundingClientRect(),
      ray = new T.Raycaster()
    ray.setFromCamera(
      { x: (2 * (e.clientX - b.x)) / b.width - 1, y: 1 - (2 * (e.clientY - b.y)) / b.height },
      camera,
    )
    if (ray.intersectObject(artifact, true).length) open()
  }
  return {
    deposit,
    select(ids, title, text, k, isLocal = false) {
      selected = ids
      local = isLocal
      rot = 0
      drawCard(title, text)
      seek(k)
      size()
    },
    seek,
    play,
    pause,
    stop,
    reset() {
      rot = 0
      render()
    },
    frame(t) {
      elapsed = t
      render()
    },
  }
}
