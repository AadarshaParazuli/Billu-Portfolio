;(() => {
  const dialog = document.getElementById('feed-panel')
  if (!dialog) return
  const close = dialog.querySelector('.feed-close')
  const input = dialog.querySelector('input')
  const copy = dialog.querySelector('[data-feed-copy]')
  const message = dialog.querySelector('.feed-status')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let opener,
    feedback,
    exit,
    session = 0

  function resetCopy() {
    clearTimeout(feedback)
    copy.classList.remove('copied')
    copy.querySelector('span').textContent = 'Copy RSS Link'
    message.textContent = ''
  }
  function finish() {
    clearTimeout(exit)
    dialog.close()
    dialog.classList.remove('is-closing')
    resetCopy()
    opener?.focus({ preventScroll: true })
  }
  function dismiss() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return
    session++
    if (reduced.matches) return finish()
    dialog.classList.add('is-closing')
    exit = setTimeout(finish, 210)
  }
  for (const button of document.querySelectorAll('.feed-trigger')) {
    button.hidden = false
    button.addEventListener('click', () => {
      if (!dialog.showModal) {
        location.assign(dialog.querySelector('a').href)
        return
      }
      opener = button
      session++
      dialog.showModal()
      input.scrollLeft = 0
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
  input.addEventListener('click', () => input.select())
  copy.addEventListener('click', async () => {
    const current = session
    resetCopy()
    try {
      await navigator.clipboard.writeText(input.value)
      if (current !== session) return
      copy.classList.add('copied')
      copy.querySelector('span').textContent = 'Link copied'
      message.textContent = 'RSS link copied to clipboard.'
      feedback = setTimeout(resetCopy, 3000)
    } catch {
      if (current !== session) return
      input.focus()
      input.select()
      message.textContent = 'Link selected. Use Copy on your device.'
    }
  })
})()
