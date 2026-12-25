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
  const about = one('.about')
  const stages = all('.about,.priorities,.journey,.business,.markets,.philosophy,.now,.insights,.bookshelf,.socials,.contact')
  const mobile = matchMedia('(--bp-mobile)')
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
  const titles = all('h2:not(.eyebrow):not(#contact-title),blockquote')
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
  const above = new WeakSet()
  const enter = new IntersectionObserver(
    (batch) => {
      let order = 0
      for (const { target: el, isIntersecting, boundingClientRect: r } of batch) {
        const priority = el.closest('.priorities')
        if (!isIntersecting) {
          // Priority rows can enter from either edge. Keep the original behavior elsewhere.
          if (priority) {
            if (r.bottom <= 0) above.add(el)
            else above.delete(el)
          }
          if (priority || r.top > innerHeight * 0.95) pending.delete(el)
          continue
        }
        if (reduced.matches || pending.has(el) || r.bottom < 0 || (!priority && r.top < -30)) continue
        pending.set(el, true)
        // A large wheel step can place the entire row on screen in a single frame.
        const fromTop = above.has(el)
        const delay = Math.min(order++, 3) * motion.step
        if (el.matches('.priority')) {
          if (el.matches(':focus-within')) continue
          const parts = Array.from(el.children)
          if (fromTop) parts.reverse()
          parts.forEach((part, i) => {
            play(
              part,
              [
                { opacity: 0, transform: 'translateY(' + (fromTop ? -14 : 18) + 'px)' },
                { opacity: 1, transform: 'translateY(0)' },
              ],
              { duration: motion.normal, delay: delay + i * motion.step * 1.5, fill: 'backwards' },
            )
          })
        } else if (el.matches('h2:not(.eyebrow),blockquote')) {
          const quote = el.matches('blockquote'),
            closing = el.id === 'connect'
          const pieces = all('.word', el)
          if (fromTop) pieces.reverse()
          pieces.forEach((word, i) => {
            const offset = i * Math.min(quote ? 44 : 85, 400 / pieces.length)
            play(
              word,
              [
                {
                  clipPath: fromTop ? 'inset(105% -15% -10% -15%)' : 'inset(-10% -15% 105% -15%)',
                  translate: '0 ' + (fromTop ? '-46%' : quote ? '36%' : '68%'),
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
        if (element === about) hero.style.setProperty('--pass', amount.toFixed(3))
      } else if (element === frames)
        atmosphere.style.setProperty('--shift', clamp((height * 0.4 - rect.top) / rect.height))
      else if (element === phrase) {
        revealPhrase(height, rect)
      } else if (element.hasAttribute('data-turn')) {
        element.style.setProperty('--angle', ((view - 0.5) * 48).toFixed(2) + 'deg')
      } else if (element.hasAttribute('data-shift')) {
        // Each gallery image moves within the overscan of its zoom. The frame stays put.
        const distance = view - 0.5
        const drift = distance * clamp(Number(element.dataset.shift), -0.08, 0.08)
        element.style.setProperty('--dy', (drift * (mobile.matches ? 6 : 12)).toFixed(3) + '%')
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
  // Recheck the active rows and masks after late font or image layout changes.
  document.fonts?.ready.then(schedule)
  document.addEventListener('load', (event) => {
    if (event.target instanceof HTMLImageElement) schedule()
  }, true)
  addEventListener('pagehide', () => {
    for (const a of animated) a.cancel()
    cancelAnimationFrame(frame)
    frame = 0
  })
  addEventListener('pageshow', schedule)
}
if ('IntersectionObserver' in window) mountStory()
