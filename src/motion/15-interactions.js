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
    frame.classList.toggle('photo-hover', over)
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
