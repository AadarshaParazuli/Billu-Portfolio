// A compact scalar field follows the pointer. Trace just its outer contours,
// including islands, into a shared SVG cutout without resampling either face.
function liquidBrush() {
  const side = 64,
    stride = side + 1,
    field = new Float32Array(stride * stride)
  const cases = [
    [],
    [3, 0],
    [0, 1],
    [3, 1],
    [1, 2],
    [3, 0, 1, 2],
    [0, 2],
    [3, 2],
    [2, 3],
    [0, 2],
    [0, 1, 2, 3],
    [1, 2],
    [1, 3],
    [0, 1],
    [3, 0],
    [],
  ]
  const mix = (a, b) => a / (a - b)
  return (x, y, scale, t, dx, dy, spread = 0) => {
    const sin = Math.sin,
      cos = Math.cos
    const u = sin(t),
      v = cos(t * 0.83),
      spin = 0.38 * sin(t * 0.67) - 0.24
    const c = cos(spin),
      s = sin(spin)
    // Elliptical drops, two capillary lobes and a delayed wake.
    const drops = [
      [0, 0, 0.106 + 0.009 * v, 0.072 + 0.01 * u],
      [-0.077, 0.035 + 0.026 * u, 0.056, 0.044],
      [0.09 + 0.019 * u, -0.035, 0.047 + 0.006 * v, 0.037],
      [0.065 + 0.029 * v, 0.108 + 0.017 * u, 0.027, 0.022],
      [-0.13 - 0.024 * v, -0.073 + 0.024 * u, 0.023, 0.017],
      [dx * c + dy * s, dy * c - dx * s, 0.05, 0.038],
    ]
    // Bring the smaller drops into the central pool as the whole portrait opens.
    if (spread) {
      const merge = Math.min(1, spread * 1.45)
      for (const drop of drops) {
        drop[0] *= 1 - 0.56 * merge
        drop[1] *= 1 - 0.56 * merge
      }
      drops[0][2] += (0.15 - drops[0][2]) * merge
      drops[0][3] += (0.15 - drops[0][3]) * merge
    }
    const step = 0.5 / side
    let k = 0
    for (let j = 0; j <= side; j++) {
      const py = j * step - 0.25
      for (let i = 0; i <= side; i++) {
        const px = i * step - 0.25
        let val = -1
        for (let b = 0; b < drops.length; b++) {
          const d = drops[b],
            a = (px - d[0]) / d[2],
            f = (py - d[1]) / d[3]
          const r = a * a + f * f
          val += 1.28 / ((r + 0.13) * (r + 0.13))
        }
        field[k++] = val
      }
    }
    // Marching squares. Shared edge IDs join the segments into closed loops.
    const nodes = new Map()
    function link(id, other, a, b) {
      if (!nodes.has(id)) nodes.set(id, { p: [a * step - 0.25, b * step - 0.25], next: [] })
      nodes.get(id).next.push(other)
    }
    for (let j = 0; j < side; j++)
      for (let i = 0; i < side; i++) {
        const n = j * stride + i,
          a = field[n],
          b = field[n + 1],
          c0 = field[n + stride + 1],
          d = field[n + stride]
        const mask = (a > 0) | ((b > 0) << 1) | ((c0 > 0) << 2) | ((d > 0) << 3)
        if (!mask || mask === 15) continue
        const edges = [
          [n * 2, i + mix(a, b), j],
          [n * 2 + 3, i + 1, j + mix(b, c0)],
          [(n + stride) * 2, i + mix(d, c0), j + 1],
          [n * 2 + 1, i, j + mix(a, d)],
        ]
        const pairs = cases[mask]
        for (let a = 0; a < pairs.length; a += 2) {
          const [id, x1, y1] = edges[pairs[a]],
            [other, x2, y2] = edges[pairs[a + 1]]
          link(id, other, x1, y1)
          link(other, id, x2, y2)
        }
      }
    const coord = ([a, b]) =>
      (x + (a * c - b * s) * scale).toFixed(5) + ' ' + (y + (a * s + b * c) * scale).toFixed(5)
    let path = ''
    for (const start of nodes.keys()) {
      let id = start
      const pts = []
      while (nodes.has(id)) {
        const { p, next } = nodes.get(id)
        pts.push(p)
        nodes.delete(id)
        id = nodes.has(next[0]) ? next[0] : next[1]
      }
      if (pts.length < 4) continue
      const mid = (p, q) => coord([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])
      path += 'M' + mid(pts.at(-1), pts[0])
      for (let i = 0; i < pts.length; i++)
        path += 'Q' + coord(pts[i]) + ' ' + mid(pts[i], pts[(i + 1) % pts.length])
      path += 'Z'
    }
    return path || 'M0 0Z'
  }
}
function mountPortrait() {
  const region = one('.portrait'),
    button = one('.switch'),
    hint = one('.hint'),
    wire = one('.topology'),
    shape = one('#ink-shape')
  // The wire's opacity follows only the hero's visibility. Pointer motion owns its pose.
  observeActivity([hero])
  function syncWire() {
    wire.classList.toggle('ready', !!wire.naturalWidth && !document.hidden && !reduced.matches)
  }
  wire.addEventListener('load', syncWire)
  document.addEventListener('visibilitychange', syncWire)
  reduced.addEventListener('change', syncWire)
  addEventListener('pageshow', syncWire)
  syncWire()

  const brush = liquidBrush()
  const initialSize = 0.68,
    maxSize = 1.72
  let energy = 0,
    lastMotion = -Infinity
  // Keep a short memory between passes. Decay is independent of the pointer event rate.
  function remainingEnergy(now) {
    return energy * Math.exp(-Math.max(0, now - lastMotion - 180) / 840)
  }
  const canClip =
    CSS.supports('clip-path', 'url(#clay-ink)') && CSS.supports('mask', 'url(#ink-cut)')
  let tx = 0.5,
    ty = 0.4,
    x = tx,
    y = ty,
    tailX = x,
    tailY = y,
    strength = 0,
    goal = 0,
    last = 0,
    frame = 0,
    active = false,
    held = false,
    progress = 0,
    press = null,
    hit
  const mobile = () => !fine.matches || innerWidth <= 700
  function label() {
    hint.textContent = held ? 'Clear reveal' : mobile() ? 'Tap to reveal' : 'Press to reveal'
    button.setAttribute('aria-pressed', String(held))
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function draw(time) {
    frame = 0
    const dt = clamp(time - last, 1, 42)
    if (active && time - last < 22 && Math.hypot(x - tx, y - ty) < 0.001) {
      schedule()
      return
    }
    last = time
    const move = 1 - Math.exp(-dt / 48),
      trail = 1 - Math.exp(-dt / 135)
    x += (tx - x) * move
    y += (ty - y) * move
    tailX += (x - tailX) * trail
    tailY += (y - tailY) * trail
    if (held || progress) {
      progress = clamp(progress + dt / (held ? 860 : -660))
      if (progress === 1) {
        // Stop drawing and remove both masks. The wire has its own timeline.
        region.classList.remove('painting')
        region.classList.add('revealed')
        return
      }
    }
    if (active) goal = initialSize + (maxSize - initialSize) * remainingEnergy(time)
    const duration = goal === 0 ? 116 : goal > strength ? 115 : 250
    strength += (goal - strength) * (1 - Math.exp(-dt / duration))
    if (!held && !progress && !goal && strength < 0.006) {
      reset(true)
      return
    }
    const spread = progress * progress * (3 - 2 * progress)
    // Recenter and cover the farthest corner, even from a press on a shoulder.
    const amount = strength + (5.35 - strength) * spread
    const dx = clamp(tailX - x, -0.12, 0.12),
      dy = clamp(tailY - y, -0.12, 0.12)
    shape.setAttribute(
      'd',
      brush(
        x + (0.5 - x) * spread,
        y + (0.5 - y) * spread,
        amount,
        time * 0.00164,
        dx,
        dy,
        spread,
      ),
    )
    region.classList.remove('revealed')
    region.classList.add('painting')
    if (active) {
      const a = x - 0.5,
        b = y - 0.5
      wire.style.transform =
        'perspective(950px) translate3d(' +
        a * 2.5 +
        '%,' +
        b * 2 +
        '%,0) rotateY(' +
        a * 7 +
        'deg) rotateX(' +
        -b * 5 +
        'deg) rotateZ(' +
        a * 2 +
        'deg) scale(1.054)'
    }
    if (
      active ||
      progress ||
      Math.abs(goal - strength) > 0.002 ||
      Math.hypot(tailX - tx, tailY - ty) > 0.001
    )
      schedule()
  }
  function reset(keepMomentum = false) {
    if (keepMomentum !== true) {
      energy = 0
      lastMotion = -Infinity
    }
    cancelAnimationFrame(frame)
    frame = 0
    last = 0
    goal = strength = progress = 0
    press = null
    active = held = false
    region.classList.remove('tracing', 'painting', 'revealed')
    wire.style.removeProperty('transform')
    label()
  }
  function leave() {
    active = false
    region.classList.remove('tracing')
    wire.style.removeProperty('transform')
    if (!held && (strength > 0 || progress > 0)) {
      goal = 0
      schedule()
    } else if (!held) reset(true)
  }
  function inside(e) {
    const r = region.getBoundingClientRect(),
      u = (e.clientX - r.left) / r.width,
      v = (e.clientY - r.top) / r.height
    if (u < 0 || u >= 1 || v < 0 || v >= 1) return false
    const valid = hit
      ? hit[(Math.floor(v * 96) * 96 + Math.floor(u * 96)) * 4 + 3] > 40
      : Math.abs(u - 0.51) < clamp(0.235 + (v - 0.68) * 0.85, 0.235, 0.5) && v > 0.015
    if (!valid) return false
    tx = u
    ty = v
    return true
  }
  function track(e) {
    if (
      e.pointerType === 'touch' ||
      !fine.matches ||
      reduced.matches ||
      held ||
      progress ||
      !canClip
    )
      return
    const previousX = tx,
      previousY = ty
    if (!inside(e)) {
      if (active) leave()
      return
    }
    if (!strength) {
      x = tailX = tx
      y = tailY = ty
    }
    // Measure travel in portrait units so touchpad and mouse sweeps feel alike.
    const distance = Math.hypot(tx - previousX, ty - previousY)
    if (!active || distance > 0) {
      const now = performance.now()
      const boost = active ? Math.min(0.14, distance * 0.85) : now - lastMotion < 1800 ? 0.16 : 0
      energy = clamp(remainingEnergy(now) + boost)
      lastMotion = now
    }
    active = true
    region.classList.add('tracing')
    schedule()
  }
  function reveal(e) {
    if (!progress && !strength) {
      if (e.currentTarget !== region) {
        tx = 0.49
        ty = 0.405
      }
      x = tailX = tx
      y = tailY = ty
    }
    held = true
    active = false
    goal = strength
    label()
    region.classList.remove('tracing')
    wire.style.removeProperty('transform')
    if (reduced.matches || !canClip) {
      region.classList.add('revealed')
      return
    }
    if (!frame) last = performance.now()
    schedule()
  }
  function restore() {
    press = null
    held = false
    label()
    if (reduced.matches || !canClip) reset()
    else leave()
  }
  // A short tap pins the avatar. A sustained press previews it until release.
  function beginPress(e) {
    if (press || !e.isPrimary || e.button !== 0) return
    if (!held && e.currentTarget === region && !inside(e)) return
    press = { id: e.pointerId, start: e.timeStamp, pinned: held, target: e.currentTarget }
    if (!held) reveal(e)
  }
  function endPress(e) {
    if (press?.id !== e.pointerId) return
    const { start, pinned, target } = press
    press = null
    const cancelled = e.type === 'pointercancel' || !target.contains(e.target)
    if (pinned ? !cancelled : cancelled || e.timeStamp - start >= 500) restore()
  }
  function toggle(e) {
    // Keyboard and assistive technology generate clicks without a pointer sequence.
    if (e.detail && 'PointerEvent' in window) return
    if (held) restore()
    else if (e.currentTarget !== region || inside(e)) reveal(e)
  }
  function start() {
    // Alpha testing ignores the empty corners around the silhouette.
    try {
      const c = document.createElement('canvas')
      c.width = c.height = 96
      const ctx = c.getContext('2d')
      ctx.drawImage(one('.formal img'), 0, 0, 96, 96)
      hit = ctx.getImageData(0, 0, 96, 96).data
    } catch {} // Local files may be subject to canvas readback restrictions.
    button.classList.add('live')
    label()
    region.addEventListener('pointermove', track)
    region.addEventListener('pointerenter', track)
    region.addEventListener('pointerleave', leave)
    region.addEventListener('pointercancel', leave)
    for (const target of [region, button]) {
      target.addEventListener('pointerdown', beginPress)
      target.addEventListener('click', toggle)
    }
    addEventListener('pointerup', endPress)
    addEventListener('pointercancel', endPress)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') restore()
    })
    fine.addEventListener('change', reset)
    reduced.addEventListener('change', reset)
    addEventListener('blur', () => (press ? restore() : leave()))
    addEventListener('resize', label)
    addEventListener('pagehide', reset)
    if ('IntersectionObserver' in window)
      new IntersectionObserver(([v]) => {
        if (!v.isIntersecting) reset()
      }).observe(region)
  }
  const clay = one('.clay img')
  if (clay.complete && clay.naturalWidth) start()
  else clay.addEventListener('load', start, { once: true })
}
mountPortrait()
