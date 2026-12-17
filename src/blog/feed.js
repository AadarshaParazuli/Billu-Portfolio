;(() => {
  // Both surfaces copy the XML address, even when the visitor is already on /rss/.
  function bindCopy(root) {
    const address = root.querySelector('.feed-address')
    const input = address.querySelector('input')
    const copy = root.querySelector('[data-feed-copy]')
    const message = root.querySelector('.feed-status')
    let feedback,
      session = 0
    function resetCopy() {
      session++
      clearTimeout(feedback)
      copy.classList.remove('copied')
      copy.querySelector('span').textContent = 'Copy RSS Link'
      message.textContent = ''
    }
    input.addEventListener('click', () => input.select())
    copy.addEventListener('click', async () => {
      resetCopy()
      const current = session
      try {
        await navigator.clipboard.writeText(input.value)
        if (current !== session) return
        copy.classList.add('copied')
        copy.querySelector('span').textContent = 'Link copied'
        message.textContent = 'RSS link copied to clipboard.'
        feedback = setTimeout(resetCopy, 3000)
      } catch {
        if (current !== session) return
        address.hidden = false
        input.focus()
        input.select()
        message.textContent = 'Link selected. Use Copy on your device.'
      }
    })
    return resetCopy
  }

  const preview = document.querySelector('.rss-subscribe')
  if (preview) {
    bindCopy(preview)
    preview.querySelector('.feed-address').hidden = true
    preview.classList.add('can-copy')
  }
  const dialog = document.getElementById('feed-panel')
  if (!dialog) return
  const resetCopy = bindCopy(dialog)
  const close = dialog.querySelector('.feed-close')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const link = dialog.querySelector('.feed-actions a')
  if (location.protocol.startsWith('http')) link.href = link.href.replace(/\/index\.html$/, '/')
  let opener, exit

  function finish() {
    clearTimeout(exit)
    dialog.close()
    dialog.classList.remove('is-closing')
    resetCopy()
    opener?.focus({ preventScroll: true })
  }
  function dismiss() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return
    if (reduced.matches) return finish()
    dialog.classList.add('is-closing')
    exit = setTimeout(finish, 210)
  }
  for (const button of document.querySelectorAll('.feed-trigger')) {
    button.hidden = false
    button.addEventListener('click', () => {
      if (!dialog.showModal) {
        location.assign(link.href)
        return
      }
      opener = button
      dialog.showModal()
      dialog.querySelector('input').scrollLeft = 0
    })
  }
  const explore = document.querySelector('.explore')
  if (explore && location.protocol.startsWith('http')) explore.href = './blog/'
  close.addEventListener('click', dismiss)
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dismiss()
  })
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault()
    dismiss()
  })
  dialog.addEventListener('animationend', (e) => {
    if (e.animationName === 'feed-out' && dialog.classList.contains('is-closing')) finish()
  })
})()
