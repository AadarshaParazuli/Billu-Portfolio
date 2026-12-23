;(() => {
  const { one, all, reduced, motion } = window.Billu
  const dialog = one('#book-dialog')
  const cards = all('.book-grid li')
  const search = one('.book-tools input')
  const filters = all('[data-filter]')
  const result = one('.book-result')
  const close = one('.book-close', dialog)
  let trigger,
    closing,
    selected = ''
  function watchCover(art) {
    const img = one('img', art)
    if (!img) return
    const fallback = () => {
      img.hidden = true
      one('.jacket-missing', art).hidden = false
    }
    img.addEventListener('error', fallback, { once: true })
    if (img.complete && img.naturalWidth < 2) fallback()
  }
  function hide() {
    if (closing || !dialog.open) return
    if (reduced.matches) return dialog.close()
    dialog.classList.add('leaving')
    closing = setTimeout(() => dialog.close(), 190)
  }
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault()
    hide()
  })
  close.addEventListener('click', hide)
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) hide()
  })
  dialog.addEventListener('close', () => {
    clearTimeout(closing)
    closing = null
    dialog.classList.remove('leaving')
    trigger?.focus({ preventScroll: true })
  })
  const enter =
    'IntersectionObserver' in window
      ? new IntersectionObserver((batch) => {
          let n = 0
          for (const { target, isIntersecting } of batch)
            if (isIntersecting) {
              enter.unobserve(target)
              if (!reduced.matches && target.animate)
                target.animate(
                  [
                    { opacity: 0, translate: '0 18px' },
                    { opacity: 1, translate: '0 0' },
                  ],
                  {
                    duration: motion.normal,
                    delay: Math.min(n++, 3) * motion.step,
                    easing: motion.ease,
                    fill: 'backwards',
                  },
                )
            }
        })
      : null
  for (const li of cards) {
    const button = one('.volume', li)
    watchCover(button)
    enter?.observe(li)
    button.addEventListener('click', () => {
      trigger = button
      const jacket = one('.jacket', li).cloneNode(true)
      const img = one('img', jacket)
      if (img) img.loading = 'eager'
      one('.book-art', dialog).replaceChildren(jacket)
      watchCover(jacket)
      const name = one('#book-name', dialog)
      name.textContent = one('strong', li).textContent
      one('.book-info', dialog).replaceChildren(
        one('.book-label', li).cloneNode(true),
        name,
        one('.byline', li).cloneNode(true),
        one('template', li).content.cloneNode(true),
      )
      dialog.showModal()
      dialog.scrollTop = 0
    })
  }
  if (!search) return
  enter?.observe(one('.library h1'))
  const normalize = (s) =>
    s
      .toLowerCase()
      .replace(/[’'.]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
  const titles = cards.map((li) =>
    normalize(one('strong', li).textContent + ' ' + one('.byline', li).textContent),
  )
  function filter() {
    const q = normalize(search.value)
    let count = 0
    cards.forEach((li, i) => {
      const show = (!selected || selected === li.dataset.state) && titles[i].includes(q)
      li.hidden = !show
      if (show) count++
    })
    result.textContent = count
      ? q || selected
        ? count + ' ' + (count === 1 ? 'book' : 'books') + ' shown'
        : ''
      : 'No matching books. Try another title, author or filter.'
    const grid = one('.book-grid')
    if (!reduced.matches && grid.animate)
      grid.animate(
        [
          { opacity: 0.5, translate: '0 5px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 260, easing: motion.ease },
      )
  }
  for (const button of filters)
    button.addEventListener('click', () => {
      selected = button.dataset.filter
      filters.forEach((el) => el.setAttribute('aria-pressed', String(el === button)))
      filter()
    })
  search.addEventListener('input', filter)
  addEventListener('pageshow', () => {
    if (search.value || selected) filter()
  })
})()
