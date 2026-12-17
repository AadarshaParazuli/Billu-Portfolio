;(() => {
  const dialog = document.getElementById('contact-panel')
  if (!dialog) return
  const find = (selector) => dialog.querySelector(selector)
  const form = find('form')
  const fields = Array.from(form.querySelectorAll('[required]'))
  const controls = find('fieldset')
  const status = find('.letter-status')
  const receipt = find('.letter-receipt')
  const submitLabel = find('[type="submit"] span')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let opener,
    exitTimer,
    sending = false

  function finishClose() {
    clearTimeout(exitTimer)
    dialog.close()
    dialog.classList.remove('leaving')
    if (!receipt.hidden) {
      receipt.hidden = true
      form.hidden = false
    }
    opener?.focus({ preventScroll: true })
  }

  function close() {
    if (!dialog.open || dialog.classList.contains('leaving')) return
    if (reduced.matches) return finishClose()
    dialog.classList.add('leaving')
    exitTimer = setTimeout(finishClose, 220)
  }

  for (const trigger of document.querySelectorAll('[data-contact]')) {
    trigger.addEventListener('click', (event) => {
      event.preventDefault()
      if (dialog.open) return
      opener = trigger.closest('#directory') ? document.querySelector('.menu') : trigger
      dialog.showModal()
      dialog.scrollTop = 0
      if (!receipt.hidden) find('.letter-receipt h3').focus()
    })
  }
  find('.letter-close').addEventListener('click', close)
  find('.letter-receipt button').addEventListener('click', close)
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault()
    close()
  })
  let outside = false
  dialog.addEventListener('pointerdown', (e) => {
    outside = e.target === dialog
  })
  dialog.addEventListener('click', (e) => {
    if (outside && e.target === dialog) close()
    outside = false
  })
  dialog.addEventListener('animationend', (event) => {
    if (event.animationName === 'letter-out' && dialog.classList.contains('leaving'))
      finishClose()
  })

  function setError(field, message) {
    find('#error-' + field.name).textContent = message
    if (message) field.setAttribute('aria-invalid', 'true')
    else field.removeAttribute('aria-invalid')
  }
  function validate(field) {
    const value = field.value.trim()
    if (!value)
      return {
        name: 'Enter your full name.',
        email: 'Enter your email address.',
        subject: 'Add a subject.',
        message: 'Write a message.',
      }[field.name]
    if (
      field.type === 'email' &&
      (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    )
      return 'Enter a valid email address.'
    if (field.name === 'subject' && /[\r\n]/.test(value)) return 'Keep the subject on one line.'
    if (field.maxLength > 0 && value.length > field.maxLength)
      return 'Use up to ' + field.maxLength + ' characters.'
    return ''
  }
  for (const field of fields) {
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) setError(field, '')
      if (!sending) status.textContent = ''
    })
  }

  // Keep only a short-lived fingerprint in this tab. Never persist visitors' messages.
  const storageKey = 'billu:last-contact'
  let recent
  try {
    recent = JSON.parse(sessionStorage.getItem(storageKey))
  } catch {}
  async function fingerprint(text) {
    try {
      const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
      return Array.from(new Uint8Array(hash)).join('.')
    } catch {
      return null
    }
  }
  function busy(value) {
    sending = value
    controls.disabled = value
    form.setAttribute('aria-busy', String(value))
    submitLabel.textContent = value ? 'Sending…' : 'Send Message'
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (sending || form.hidden) return
    status.textContent = ''
    if (form.elements.namedItem('botcheck').checked) {
      status.textContent = 'The spam check failed. Please reload and try again.'
      return
    }
    for (const field of fields) setError(field, validate(field))
    const firstError = find('[aria-invalid="true"]')
    if (firstError) {
      firstError.focus()
      return
    }
    const key = form.elements.namedItem('access_key').value.trim()
    if (!key) {
      status.textContent = 'The contact form is unavailable. Please try again later.'
      return
    }
    const data = Object.fromEntries(fields.map((field) => [field.name, field.value.trim()]))
    busy(true)
    const id = await fingerprint(JSON.stringify(data))
    if (id && recent?.id === id && Date.now() - recent.at < 120000) {
      status.textContent = 'You already sent this message. Please wait before sending it again.'
      busy(false)
      if (dialog.open) status.scrollIntoView({ block: 'nearest' })
      return
    }
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 20000)
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        credentials: 'omit',
        redirect: 'error',
        signal: controller.signal,
        body: JSON.stringify({ access_key: key, from_name: 'BILLU Website', ...data }),
      })
      if (response.status === 429) {
        status.textContent = 'Too many attempts. Wait a few minutes and try again.'
        return
      }
      if (!response.ok || (await response.json()).success !== true) {
        status.textContent = 'Your message was not accepted. Check your details and try again.'
        return
      }
      if (id) {
        recent = { id, at: Date.now() }
        try {
          sessionStorage.setItem(storageKey, JSON.stringify(recent))
        } catch {}
      }
      form.reset()
      form.hidden = true
      receipt.hidden = false
      if (dialog.open) {
        dialog.scrollTop = 0
        find('.letter-receipt h3').focus({ preventScroll: true })
      }
    } catch {
      status.textContent = controller.signal.aborted
        ? 'The request timed out. Delivery is unconfirmed. Please wait before trying again.'
        : 'Could not confirm delivery. Check your connection before trying again.'
    } finally {
      clearTimeout(timeout)
      busy(false)
      if (status.textContent && dialog.open) status.scrollIntoView({ block: 'nearest' })
    }
  })
})()
