const { one, all, reduced, fine, clamp, follow, motion, observeActivity } = window.Billu
const root = document.documentElement
const hero = one('.hero')
const header = one('.bar')
root.classList.add('menu-on')
const menu = one('.menu')
const directory = one('#directory')

function setMenu(open) {
  header.classList.toggle('visible', open)
  menu.setAttribute('aria-expanded', String(open))
  one('span', menu).textContent = open ? 'Close' : 'Menu'
  directory.hidden = !open
}
menu.addEventListener('click', () => setMenu(directory.hidden))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !directory.hidden) {
    setMenu(false)
    menu.focus()
  }
})
document.addEventListener('click', (e) => {
  if (e.target.closest('a') || !header.contains(e.target)) setMenu(false)
  if (e.target.closest('a[href^="#"]')) root.classList.remove('opening')
})
document.addEventListener('focusin', (e) => {
  if (!directory.hidden && !header.contains(e.target)) setMenu(false)
})
matchMedia('(max-width:900px)').addEventListener('change', () => setMenu(false))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') root.classList.remove('opening')
})
setTimeout(() => root.classList.remove('opening'), 2800)

let previous = window.scrollY
function updateNavigation() {
  const y = window.scrollY
  const fixed = y > hero.offsetHeight - 76
  header.classList.toggle('fixed', fixed)
  if (!fixed || y - previous > 5) header.classList.remove('show')
  else if (previous - y > 5) header.classList.add('show')
  if (Math.abs(previous - y) > 5) previous = y
}
addEventListener('scroll', updateNavigation, { passive: true })
updateNavigation()
