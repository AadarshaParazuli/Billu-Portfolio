(() => {
'use strict'
const { one, all, reduced, fine, clamp, follow, motion, observeActivity } = window.Billu
const root = document.documentElement
const hero = one('.hero')
const header = one('.bar')
root.classList.add('menu-on')
const menu = one('.menu')
const directory = one('#directory')

function setMenu(open) {
  header.classList.toggle('visible', open)
  menu.setAttribute('aria-expanded', String(open))
  one('span', menu).textContent = open ? 'Close' : 'Menu'
  directory.hidden = !open
}
menu.addEventListener('click', () => setMenu(directory.hidden))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !directory.hidden) {
    setMenu(false)
    menu.focus()
  }
})
document.addEventListener('click', (e) => {
  if (e.target.closest('a') || !header.contains(e.target)) setMenu(false)
  if (e.target.closest('a[href^="#"]')) root.classList.remove('opening')
})
document.addEventListener('focusin', (e) => {
  if (!directory.hidden && !header.contains(e.target)) setMenu(false)
})
matchMedia('(max-width:900px)').addEventListener('change', () => setMenu(false))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') root.classList.remove('opening')
})
setTimeout(() => root.classList.remove('opening'), 2800)

let previous = window.scrollY
function updateNavigation() {
  const y = window.scrollY
  const fixed = y > hero.offsetHeight - 76
  header.classList.toggle('fixed', fixed)
  if (!fixed || y - previous > 5) header.classList.remove('show')
  else if (previous - y > 5) header.classList.add('show')
  if (Math.abs(previous - y) > 5) previous = y
}
addEventListener('scroll', updateNavigation, { passive: true })
updateNavigation()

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
  return (x, y, scale, t, dx, dy) => {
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
    hit
  const mobile = () => !fine.matches || innerWidth <= 700
  function label() {
    hint.textContent = held
      ? 'Clear reveal'
      : mobile()
        ? 'Tap to reveal'
        : reduced.matches
          ? 'Reveal clay'
          : 'Hover to reveal'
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
    if (active) goal = initialSize + (maxSize - initialSize) * remainingEnergy(time)
    const duration = goal === 0 ? 116 : goal > strength ? 115 : 250
    strength += (goal - strength) * (1 - Math.exp(-dt / duration))
    if (!goal && strength < 0.006) {
      reset(true)
      return
    }
    const amount = strength
    const dx = clamp(tailX - x, -0.12, 0.12),
      dy = clamp(tailY - y, -0.12, 0.12)
    shape.setAttribute('d', brush(x, y, amount, time * 0.00164, dx, dy))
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
    if (active || Math.abs(goal - strength) > 0.002 || Math.hypot(tailX - tx, tailY - ty) > 0.001)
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
    goal = strength = 0
    active = held = false
    region.classList.remove('tracing', 'painting', 'static-patch')
    wire.style.removeProperty('transform')
    label()
  }
  function leave() {
    active = false
    region.classList.remove('tracing')
    wire.style.removeProperty('transform')
    if (!held && strength > 0) {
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
    if (e.pointerType === 'touch' || !fine.matches || reduced.matches || held || !canClip) return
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
  function toggle(e) {
    if (held) {
      held = false
      label()
      if (reduced.matches || !canClip) reset()
      else leave()
      return
    }
    if (e?.currentTarget === region && !inside(e)) return
    if (e?.currentTarget !== region) {
      tx = 0.49
      ty = 0.405
    }
    held = true
    active = false
    label()
    region.classList.remove('tracing')
    wire.style.removeProperty('transform')
    if (!canClip) {
      region.classList.add('static-patch')
      return
    }
    x = tailX = tx
    y = tailY = ty
    if (reduced.matches) {
      shape.setAttribute('d', brush(x, y, 1, 1, 0, 0))
      region.classList.add('painting')
    } else {
      goal = Math.max(1.12, strength)
      schedule()
    }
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
    region.addEventListener('click', toggle)
    button.addEventListener('click', toggle)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') reset()
    })
    fine.addEventListener('change', reset)
    reduced.addEventListener('change', reset)
    addEventListener('blur', leave)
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

// Keep native disclosures if JavaScript fails. Enhanced panels overlap in a
// single grid cell so even the tallest answer is accounted for before hover.
function categories(container) {
  const items = all('details', container),
    group = container.closest('section')
  const tabs = document.createElement('div'),
    panels = document.createElement('div')
  tabs.className = 'choices'
  panels.className = 'answers'
  tabs.setAttribute('role', 'tablist')
  tabs.setAttribute('aria-label', group.id === 'markets' ? 'Market topics' : 'Background')
  const buttons = [],
    answers = []
  let active = -1
  function select(i) {
    if (i === active) return
    active = i
    buttons.forEach((btn, n) => {
      const current = i === n
      btn.setAttribute('aria-selected', String(current))
      btn.tabIndex = current ? 0 : -1
      answers[n].setAttribute('aria-hidden', String(!current))
      answers[n].inert = !current
    })
    container.style.setProperty('--choice', String(i))
    if (group.id === 'journey') one('.echo', group).style.setProperty('--choice', String(i))
    else one('.orbit', group).style.setProperty('--choice', String(i))
  }
  const narrow = matchMedia('(max-width:700px)')
  function orientation() {
    tabs.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical')
  }
  orientation()
  narrow.addEventListener('change', orientation)
  items.forEach((entry, i) => {
    const tab = document.createElement('button'),
      answer = one('.details-body', entry)
    tab.innerHTML = one('summary', entry).innerHTML
    tab.type = 'button'
    tab.id = group.id + '-tab-' + i
    answer.id = group.id + '-panel-' + i
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-controls', answer.id)
    answer.setAttribute('role', 'tabpanel')
    answer.setAttribute('aria-labelledby', tab.id)
    answer.tabIndex = 0
    tab.addEventListener('pointerenter', (e) => {
      if (fine.matches && e.pointerType === 'mouse' && !panels.contains(document.activeElement))
        select(i)
    })
    tab.addEventListener('click', () => select(i))
    tab.addEventListener('focus', () => select(i))
    tab.addEventListener('keydown', (e) => {
      const n = items.length
      const dest = {
        Home: 0,
        End: n - 1,
        ArrowLeft: (i + n - 1) % n,
        ArrowRight: (i + 1) % n,
        ArrowUp: (i + n - 1) % n,
        ArrowDown: (i + 1) % n,
      }[e.key]
      if (dest !== undefined) {
        e.preventDefault()
        select(dest)
        buttons[dest].focus()
      }
    })
    buttons.push(tab)
    answers.push(answer)
    tabs.append(tab)
    panels.append(answer)
  })
  container.replaceChildren(tabs, panels)
  container.classList.add('interactive')
  select(0)
}
all('.details').forEach(categories)
function bindSky(section) {
  const sky = one('.sky', section)
  follow(section, (x, y) => {
    sky.style.setProperty('--mx', x * 1.65 + '%')
    sky.style.setProperty('--my', y * 2.1 + '%')
  })
}
bindSky(hero)
for (const frame of all('.print')) {
  follow(frame, (x, y, over) => {
    frame.style.setProperty('--ix', (-x * 1.28).toFixed(2) + '%')
    frame.style.setProperty('--iy', (-y * 1.28).toFixed(2) + '%')
    frame.classList.toggle('explore', over)
  })
}
const ornaments = all('.sculpture,.echo,.sky,.atmosphere')
observeActivity(ornaments)
for (const ornament of all('.sculpture,.echo')) {
  const parent = ornament.closest('section')
  follow(parent, (x, y, on) => {
    ornament.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg')
    ornament.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg')
    ornament.style.setProperty('--ax', (x * 1.75).toFixed(2) + '%')
    ornament.style.setProperty('--ay', (y * 2.3).toFixed(2) + '%')
    ornament.classList.toggle('responding', on)
  })
}
for (const part of all('.sculpture')) {
  follow(part, (x, y, hover) => {
    part.style.setProperty('--tilt', x * 8 + 'deg')
    part.style.setProperty('--lean', -y * 7 + 'deg')
    part.classList.toggle('close-up', hover)
  })
}

// All scroll-linked effects use document scrolling. Only intersecting elements
// are measured, and a frame is scheduled only in response to actual changes.
function mountStory() {
  const timeline = one('.timeline'),
    list = one('.chapters')
  const entries = all('li', list)
  const date = one('.date'),
    number = one('.step-count span')
  const frames = one('.frames'),
    atmosphere = one('.atmosphere')
  const phrase = one('.philosophy blockquote')
  const stages = all('.about,.journey,.business,.markets,.philosophy,.now,.socials,.contact')
  const mobile = matchMedia('(max-width:700px)')
  let step = -1
  let frame = 0
  const visible = new Set()
  const animated = new Set()
  const watched = [timeline, frames, phrase, ...stages, ...all('[data-shift],[data-turn]')]

  function splitText(node) {
    // Preserve the quote verbatim, including the inline italic phrase.
    for (const item of [...node.childNodes]) {
      if (item.nodeType === Node.TEXT_NODE) {
        const parts = item.textContent.split(/(\s+)/).map((token) => {
          if (!token.trim()) return token
          const span = document.createElement('span')
          span.className = 'word'
          span.textContent = token
          return span
        })
        item.replaceWith(...parts)
      } else if (item.nodeType === Node.ELEMENT_NODE) splitText(item)
    }
  }
  const titles = all('h2:not(.eyebrow),blockquote')
  const labels = titles.map((title) => title.innerText.trim().replace(/\s+/g, ' '))
  titles.forEach((title, i) => {
    if (title.matches('h2')) title.setAttribute('aria-label', labels[i])
    splitText(title)
  })
  // Stagger words on a shared scroll timeline. Allow extra time for the key ideas.
  const words = all('.word', phrase)
  const overlap = 5
  let duration = 0
  words.forEach((word, i) => {
    word.style.setProperty('--cue', duration / overlap)
    if (i < words.length - 1)
      duration += word.closest('em') || /emotion/i.test(word.textContent) ? 1.55 : 1
  })
  function revealPhrase(height, rect) {
    const begin = height * 0.95
    const finish = Math.max(height * 0.16, height * 0.59 - rect.height / 2)
    const progress = clamp((begin - rect.top) / (begin - finish))
    const position = (progress * (1 + duration / overlap)).toFixed(5)
    if (phrase.style.getPropertyValue('--quote-position') !== position)
      phrase.style.setProperty('--quote-position', position)
  }

  function play(el, keyframes, options) {
    if (reduced.matches || !el.animate) return
    const instance = el.animate(keyframes, { easing: 'cubic-bezier(.18,.76,.22,1)', ...options })
    animated.add(instance)
    const clear = () => animated.delete(instance)
    instance.onfinish = clear
    instance.oncancel = clear
  }
  const pending = new WeakMap()
  const enter = new IntersectionObserver(
    (batch) => {
      let order = 0
      for (const { target: el, isIntersecting, boundingClientRect: r } of batch) {
        if (!isIntersecting) {
          // Rearm only after backing up past the start of the section.
          if (r.top > innerHeight * 0.95) pending.delete(el)
          continue
        }
        if (reduced.matches || pending.has(el) || r.bottom < 0 || r.top < -30) continue
        pending.set(el, true)
        const delay = Math.min(order++, 3) * motion.step
        if (el.matches('h2:not(.eyebrow),blockquote')) {
          const quote = el.matches('blockquote'),
            closing = el.id === 'connect'
          const pieces = all('.word', el)
          pieces.forEach((word, i) => {
            const offset = i * Math.min(quote ? 44 : 85, 400 / pieces.length)
            play(
              word,
              [
                {
                  clipPath: 'inset(-10% -15% 105% -15%)',
                  translate: '0 ' + (quote ? '36%' : '68%'),
                  rotate: quote ? '0deg' : closing ? '-4deg' : '1.5deg',
                  opacity: 0.12,
                },
                {
                  clipPath: 'inset(-16% -15% -25% -15%)',
                  translate: '0 0',
                  rotate: '0deg',
                  opacity: 1,
                },
              ],
              {
                duration: closing ? 1150 : motion.long,
                delay: delay + offset,
                fill: 'backwards',
              },
            )
          })
        } else if (el.matches('.print')) {
          const odd = el.closest('figure').className.match(/shot-[1357]/)
          play(
            el,
            [
              { clipPath: odd ? 'inset(0 0 92% 0)' : 'inset(13% 0 0 95%)' },
              { clipPath: 'inset(0)' },
            ],
            { duration: 1120, delay, fill: 'backwards' },
          )
          play(
            el.nextElementSibling,
            [
              { opacity: 0, translate: '-10px 6px' },
              { opacity: 1, translate: '0 0' },
            ],
            { duration: 610, delay: delay + 275, fill: 'backwards' },
          )
        } else if (el.matches('.chapter,.kicker,.eyebrow')) {
          play(
            el,
            [{ clipPath: 'inset(0 100% 0 -20px)' }, { clipPath: 'inset(-20% -10% -20% -20px)' }],
            { duration: 720, delay, fill: 'backwards' },
          )
        } else if (el.matches('.network,.now li,.choices button')) {
          play(
            el,
            [
              { opacity: 0.18, translate: '-14px 0', clipPath: 'inset(-5px 90% -6px -25%)' },
              { opacity: 1, translate: '0 0', clipPath: 'inset(-5px -25% -6px -25%)' },
            ],
            { duration: 740, delay, fill: 'backwards' },
          )
        } else if (el.matches('.plans>div,.bio aside,.play-link')) {
          play(
            el,
            [
              { clipPath: 'inset(0 0 95% 0)', translate: '0 16px' },
              { clipPath: 'inset(-8% -6% -12% -6%)', translate: '0 0' },
            ],
            { duration: 870, delay, fill: 'backwards' },
          )
        } else if (!el.matches('.details')) {
          play(
            el,
            [
              { opacity: 0, translate: '0 22px' },
              { opacity: 1, translate: '0 0' },
            ],
            { duration: motion.normal, delay, fill: 'backwards' },
          )
        }
      }
    },
    { rootMargin: '0px 0px -3% 0px' },
  )
  all('[data-in],.play-link,.choices button,.sign-off,.answers').forEach((el) =>
    enter.observe(el),
  )

  function updateJourney(height, rect) {
    const line = height * 0.48
    const progress = clamp((line - rect.top) / rect.height)
    let current = 0
    entries.forEach((el, i) => {
      if (one('.meta', el).getBoundingClientRect().top < line + 12) current = i
    })
    timeline.style.setProperty('--fraction', progress.toFixed(4))
    if (current === step) return
    step = current
    entries.forEach((el, i) => el.classList.toggle('current', i === step))
    date.textContent = entries[current].dataset.year
    date.classList.toggle('undated', !/^\d{4}$/.test(date.textContent))
    number.textContent = String(current + 1).padStart(2, '0')
    if (!mobile.matches)
      play(
        date,
        [
          { opacity: 0.15, translate: '0 12%', clipPath: 'inset(25% 0)' },
          { opacity: 1, translate: '0 0', clipPath: 'inset(-8% -4%)' },
        ],
        { duration: 540 },
      )
  }

  function paint() {
    frame = 0
    const height = innerHeight
    const measurements = [...visible].map((element) => [element, element.getBoundingClientRect()])
    for (const [element, rect] of measurements) {
      // A shot is translated, so measure its untransformed position by subtracting the last shift.

      const view = clamp((height - rect.top) / (height + rect.height))
      if (element === timeline) {
        updateJourney(height, rect)
        continue
      }
      if (reduced.matches) continue
      if (stages.includes(element)) {
        const amount = clamp((height - rect.top) / (height * 0.73))
        const arch = Math.sin(Math.PI * amount)
        element.style.setProperty('--roll', arch.toFixed(3))
        if (element.matches('.about')) hero.style.setProperty('--pass', amount.toFixed(3))
      } else if (element === frames)
        atmosphere.style.setProperty('--shift', clamp((height * 0.4 - rect.top) / rect.height))
      else if (element === phrase) {
        revealPhrase(height, rect)
      } else if (element.hasAttribute('data-turn')) {
        element.style.setProperty('--angle', ((view - 0.5) * 48).toFixed(2) + 'deg')
      } else {
        const naturalTop = rect.top - (element._shift || 0)
        const distance = clamp((height - naturalTop) / (height + rect.height)) - 0.5
        const offset = Math.round(
          distance *
            Math.min(1200, height) *
            Number(element.dataset.shift) *
            (mobile.matches ? 0.5 : 2),
        )
        element._shift = offset
        element.style.setProperty('--dy', offset + 'px')
        element.style.setProperty('--zoom', String(1.002 + Math.abs(distance) * 0.027))
      }
    }
  }
  function schedule() {
    if (!frame && visible.size) frame = requestAnimationFrame(paint)
  }
  const viewObserver = new IntersectionObserver(
    (batch) => {
      for (const entry of batch) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      schedule()
    },
    { rootMargin: '120px 0px' },
  )
  function preference() {
    for (const animation of animated) animation.cancel()
    root.classList.toggle('moving', !reduced.matches)
    for (const el of watched) {
      el._shift = 0
      for (const name of ['--dy', '--angle', '--zoom']) el.style.removeProperty(name)
    }
    phrase.style.removeProperty('--quote-position')
    atmosphere.style.removeProperty('--shift')
    hero.style.removeProperty('--pass')
    for (const stage of stages) stage.style.removeProperty('--roll')
    schedule()
  }
  root.classList.add('timeline-on')
  preference()
  watched.forEach((el) => viewObserver.observe(el))
  reduced.addEventListener('change', preference)
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', schedule)
  all('details').forEach((d) => d.addEventListener('toggle', schedule))
  document.fonts?.ready.then(schedule)
  addEventListener('pagehide', () => {
    for (const a of animated) a.cancel()
    cancelAnimationFrame(frame)
    frame = 0
  })
  addEventListener('pageshow', schedule)
}
if ('IntersectionObserver' in window) mountStory()

bindSky(one('.contact'))
for (const network of all('.network:not([aria-disabled])')) {
  follow(network, (x, y) => {
    network.style.setProperty('--drift', x * 9 + 'px')
    network.style.setProperty('--lift', y * 4 + 'px')
  })
}
function mountCopy(button, link, status, kind, rest = '') {
  if (!button || !link || !status) return
  let expiry
  button.hidden = false
  button.addEventListener('click', async () => {
    clearTimeout(expiry)
    const address = link.textContent.trim()
    let success = false
    try {
      await navigator.clipboard.writeText(address)
      success = true
    } catch {
      // Browsers can restrict clipboard access on local files.
      const range = document.createRange()
      range.selectNodeContents(link.firstChild)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      try {
        success = document.execCommand('copy')
      } catch {}
      if (success) selection.removeAllRanges()
    }
    button.classList.toggle('done', success)
    status.textContent = success ? kind + ' copied' : kind + ' selected. Use Copy.'
    expiry = setTimeout(
      () => {
        button.classList.remove('done')
        status.textContent = rest
      },
      success ? 2600 : 7000,
    )
  })
}
mountCopy(one('.copy-email'), one('.email-line a'), one('.email-line [role="status"]'), 'Email')

})()