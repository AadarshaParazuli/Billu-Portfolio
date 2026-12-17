;(() => {
  const { one, all } = window.Billu
  const form = one('.journal-tools')
  if (form) {
    const search = one('input', form)
    const category = one('select', form)
    const clear = one('.journal-result button')
    const status = one('.journal-result [role="status"]')
    const entries = all('.entries .entry')
    const normalize = (text) => text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    const index = entries.map((entry) => normalize(entry.textContent + ' ' + entry.dataset.text))
    const params = new URLSearchParams(location.search)
    search.value = (params.get('q') || '').slice(0, 200)
    category.value = params.get('category') || ''
    if (category.selectedIndex < 0) category.value = ''
    function filter() {
      const q = normalize(search.value.trim())
      const terms = q.split(/\s+/)
      let found = 0
      entries.forEach((entry, i) => {
        entry.hidden =
          !!(category.value && !entry.dataset.category.split(' / ').includes(category.value)) ||
          !terms.every((t) => index[i].includes(t))
        if (!entry.hidden) found++
      })
      clear.hidden = !q && !category.value
      status.textContent = !entries.length
        ? ''
        : !found
          ? 'No matching articles.'
          : found + (found === 1 ? ' article' : ' articles')
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      filter()
    })
    search.addEventListener('input', filter)
    category.addEventListener('change', filter)
    clear.addEventListener('click', () => {
      form.reset()
      filter()
      search.focus()
    })
    addEventListener('pageshow', filter)
    filter()
    form.hidden = false
  }
  const sharing = one('.sharing')
  if (sharing) {
    const share = one('[data-share]', sharing),
      copy = one('[data-copy]', sharing)
    const status = one('[role="status"]', sharing),
      url = one('link[rel="canonical"]').href
    const data = { title: one('h1').textContent, url }
    const manual = one('input', sharing)
    async function copyLink() {
      try {
        await navigator.clipboard.writeText(url)
        manual.hidden = true
        status.textContent = 'Link copied.'
      } catch {
        manual.hidden = false
        manual.select()
        status.textContent = 'Select and copy this link.'
      }
    }
    copy.hidden = false
    copy.addEventListener('click', copyLink)
    if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      share.hidden = false
      share.addEventListener('click', async () => {
        try {
          await navigator.share(data)
        } catch (error) {
          if (error.name !== 'AbortError') await copyLink()
        }
      })
    }
  }
  // Keep offline index.html links, with canonical directory URLs on the hosted site.
  if (location.protocol.startsWith('http')) {
    for (const a of all('a[data-page]')) a.href = a.href.replace(/\/index\.html(?=#|$)/, '/')
  }
})()
