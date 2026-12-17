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
mountCopy(one('.copy-email'), one('.email-line .email-contact'), one('.email-line [role="status"]'), 'Email')
