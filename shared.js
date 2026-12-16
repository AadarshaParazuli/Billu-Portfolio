// Small common utilities for the personal site and the two arcade views.
window.Billu = (() => {
  const one = (selector, el = document) => el.querySelector(selector)
  const all = (selector, el = document) => Array.from(el.querySelectorAll(selector))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const fine = matchMedia('(hover: hover) and (pointer: fine)')
  const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x))
  const motion = { ease: 'cubic-bezier(.18,.76,.22,1)', long: 960, normal: 680, step: 55 }
  try {
    const next = sessionStorage.getItem('billu:arrive')
    if (next) {
      sessionStorage.removeItem('billu:arrive')
      if (next === location.href && !reduced.matches) document.body.classList.add('arriving')
    }
  } catch {}
  const jobs = new Set()
  let frame = 0
  function tick() {
    frame = 0
    for (const job of jobs) job()
    jobs.clear()
  }
  function queue(job) {
    jobs.add(job)
    if (!frame) frame = requestAnimationFrame(tick)
  }
  const stops = new Set()
  function finish() {
    cancelAnimationFrame(frame)
    frame = 0
    jobs.clear()
    for (const stop of stops) stop()
  }
  addEventListener('pagehide', finish)
  reduced.addEventListener('change', finish)
  fine.addEventListener('change', finish)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) finish()
  })
  function follow(el, render) {
    if (!el) return
    let point
    function update() {
      if (!point) return
      const r = el.getBoundingClientRect()
      render(
        clamp((point.clientX - r.left) / r.width) * 2 - 1,
        clamp((point.clientY - r.top) / r.height) * 2 - 1,
        true,
      )
    }
    function stop() {
      if (!point) return
      point = null
      stops.delete(stop)
      jobs.delete(update)
      render(0, 0, false)
    }
    function move(e) {
      if (reduced.matches || e.pointerType === 'touch' || !fine.matches) return
      point = e
      stops.add(stop)
      queue(update)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', stop)
    el.addEventListener('pointercancel', stop)
  }
  function observeActivity(items) {
    if (!('IntersectionObserver' in window)) return
    const watch = new IntersectionObserver((batch) => {
      for (const e of batch) e.target.classList.toggle('in-view', e.isIntersecting)
    })
    for (const el of items) watch.observe(el)
  }
  for (const link of all('[data-magnet]')) {
    follow(link, (x, y) => {
      link.style.setProperty('--pull-x', (x * 5).toFixed(1) + 'px')
      link.style.setProperty('--pull-y', (y * 3).toFixed(1) + 'px')
    })
  }
  // Native links still support modified clicks, browser history and offline use.
  let leaving = false
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-page]')
    if (
      !link ||
      e.defaultPrevented ||
      e.button ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      reduced.matches ||
      leaving
    )
      return
    e.preventDefault()
    leaving = true
    document.body.classList.add('departing')
    try {
      sessionStorage.setItem('billu:arrive', link.href)
    } catch {}
    setTimeout(() => location.assign(link.href), 245)
  })
  addEventListener('pageshow', () => {
    leaving = false
    document.body.classList.remove('departing')
  })
  return { one, all, reduced, fine, clamp, follow, motion, observeActivity }
})()
