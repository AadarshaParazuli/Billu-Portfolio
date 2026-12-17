;(() => {
  const { one, all, observeActivity, follow, reduced, motion } = window.Billu
  const stage = one('.stage')
  if (!stage) {
    const head = one('.marquee')
    observeActivity([one('.sprite')])
    follow(head, (x, y) => {
      head.style.setProperty('--lean', x * 15 + 'deg')
      head.style.setProperty('--tilt', -y * 14 + 'deg')
    })
    const reveal =
      'IntersectionObserver' in window
        ? new IntersectionObserver((batch) => {
            for (const { target, isIntersecting } of batch)
              if (isIntersecting) {
                reveal.unobserve(target)
                if (!reduced.matches && target.animate) {
                  target.animate(
                    [
                      { clipPath: 'inset(0 0 85% 0)', translate: '0 16px' },
                      { clipPath: 'inset(-14px)', translate: '0 0' },
                    ],
                    { duration: motion.normal, easing: motion.ease },
                  )
                }
              }
          })
        : null
    for (const cover of all('.cover')) {
      reveal?.observe(cover.closest('article'))
      follow(cover, (x, y) => {
        const s = cover.style
        s.setProperty('--x', -x + '%')
        s.setProperty('--y', -y + '%')
        s.setProperty('--dx', x * 25 + 'px')
        s.setProperty('--dy', y * 18 + 'px')
        s.setProperty('--pitch', -y * 1.6 + 'deg')
        s.setProperty('--yaw', x * 1.8 + 'deg')
      })
    }
    return
  }
  const help = one('.help'),
    expand = one('.expand'),
    loading = one('.load'),
    failure = one('.problem')
  if (matchMedia('(max-width:760px),(max-height:600px)').matches) help.open = false
  let game, timer
  function unload() {
    clearTimeout(timer)
    game?.remove()
    game = null
    document.body.classList.remove('theatre')
  }
  function problem() {
    unload()
    loading.hidden = true
    failure.hidden = false
  }
  function start() {
    if (game) return
    loading.hidden = false
    failure.hidden = true
    const frame = document.createElement('iframe')
    frame.title = stage.dataset.title + ' game'
    frame.allow = 'fullscreen; gamepad'
    frame.allowFullscreen = true
    frame.src = stage.dataset.game
    game = frame
    frame.addEventListener(
      'error',
      () => {
        if (frame === game) problem()
      },
      { once: true },
    )
    frame.addEventListener(
      'load',
      () => {
        if (game !== frame) return
        clearTimeout(timer)
        // Some browsers fire load even for an HTTP error document.
        if (location.protocol !== 'file:') {
          try {
            const body = frame.contentDocument?.body
            if (
              !body ||
              !body.childElementCount ||
              (!body.innerText.trim() && !body.querySelector('canvas,svg,video,iframe,img'))
            )
              return problem()
          } catch {
            return problem()
          }
        }
        loading.hidden = true
        if (!document.activeElement || document.activeElement === document.body)
          frame.focus({ preventScroll: true })
      },
      { once: true },
    )
    stage.append(frame)
    timer = setTimeout(() => {
      if (game === frame) problem()
    }, 30000)
  }
  function label() {
    const full = !!document.fullscreenElement || document.body.classList.contains('theatre')
    const txt = full ? 'Exit fullscreen' : 'Fullscreen'
    expand.setAttribute('aria-label', txt)
    one('span', expand).textContent = txt
  }
  expand.addEventListener('click', async () => {
    if (!game) return
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    if (document.body.classList.contains('theatre')) {
      document.body.classList.remove('theatre')
      label()
      return
    }
    try {
      await stage.requestFullscreen()
    } catch {
      document.body.classList.add('theatre')
    }
    label()
    game?.focus()
  })
  one('.shrink').addEventListener('click', () => document.exitFullscreen?.())
  document.addEventListener('fullscreenchange', label)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.body.classList.remove('theatre')
      label()
    }
  })
  addEventListener('pagehide', unload)
  addEventListener('pageshow', () => {
    start()
    label()
  })
  start()
})()
