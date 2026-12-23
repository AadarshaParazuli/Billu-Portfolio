import { contactProps } from '../contact/views.mjs'
import { mark, icon, esc, slash, currents } from '../components.mjs'
import { person } from '../content/profile.mjs'
export const routes = [
  ['home', 'Home'],
  ['about', 'About'],
  ['priorities', 'Priorities'],
  ['journey', 'Journey'],
  ['frames', 'Photographs'],
  ['interests', 'Interests'],
  ['markets', 'Markets'],
  ['philosophy', 'Philosophy'],
  ['currently', 'Currently'],
  ['future', 'Looking ahead'],
  ['insights', 'Insights'],
  ['bookshelf', 'Bookshelf'],
  ['socials', 'Socials'],
  ['contact', 'Contact'],
]
export const heroSrc = ['hero_01_professional', 'hero_02_clay'].map((name) => {
  const path = './assets/img/' + name
  return `src="${path}-1254.webp" srcset="${path}-720.webp 720w, ${path}-1254.webp 1254w" sizes="(max-aspect-ratio: 4/5) 110vw, (max-width: 700px) 100vw, 60vw"`
})
const nav = (menu = false) =>
  routes
    .filter(
      ([id]) =>
        menu ||
        ['about', 'priorities', 'journey', 'frames', 'interests', 'insights', 'bookshelf', 'socials', 'contact'].includes(
          id,
        ),
    )
    .map(
      ([id, name], n) =>
        `<a href="#${id}"${id === 'contact' ? ' ' + contactProps : ''} class="${id === 'contact' ? 'contact-link' : ''}" style="--i:${n}">${name}${id === 'contact' ? icon('out') : ''}</a>`,
    )
    .join('')
export const header = `
<a class="skip" href="#about">Skip introduction</a>
<div class="intro" aria-hidden="true">
  <div class="intro-brand">${mark}</div>
</div>
<header class="bar">
  <a href="#home" class="logo" aria-label="Billu, home">${mark}</a>
  <nav aria-label="Main" class="links">${nav()}</nav>
  <button class="menu" type="button" aria-expanded="false" aria-controls="directory"><span>Menu</span><i></i></button>
  <nav id="directory" aria-label="All sections" hidden>${nav(true)}</nav>
</header>`

const [first, ...family] = person.name.toUpperCase().split(' ')
const last = family.join(' ')
const occupation = esc(person.role).replace(' Financial', '<br> Financial')
export const home = `<section class="hero" id="home" aria-labelledby="who">
  <div class="sky" aria-hidden="true">${currents()}</div>
  <div class="portrait">
    <div class="photo formal"><img ${heroSrc[0]} width="1254" height="1254" alt="${esc(person.name)} in sunglasses and a dark blazer" fetchpriority="high" draggable="false"></div>
    <svg class="brush-defs" width="0" height="0" aria-hidden="true">
      <defs>
        <clipPath id="clay-ink" clipPathUnits="objectBoundingBox"><path id="ink-shape" d="M0 0Z"/></clipPath>
        <mask id="ink-cut" maskContentUnits="objectBoundingBox" maskUnits="objectBoundingBox" x="0" y="0" width="1" height="1">
          <rect width="1" height="1" fill="white"/><use href="#ink-shape" fill="black"/>
        </mask>
      </defs>
    </svg>
    <div class="photo clay"><img ${heroSrc[1]} width="1254" height="1254" alt="Grayscale clay portrait of ${esc(person.name)}" fetchpriority="high" draggable="false"></div>
    <img class="topology" width="1254" height="1254" alt="" aria-hidden="true" draggable="false" src="./assets/img/hero_03_helmet-720.webp" srcset="./assets/img/hero_03_helmet-720.webp 720w, ./assets/img/hero_03_helmet-1254.webp 1254w" sizes="(max-width:700px) 100vw, 58vw" decoding="async" fetchpriority="low">
  </div>
  <div class="hero-copy">
    <div class="kicker">${slash}${person.aliases.map(esc).join(' <span>/</span> ')}</div>
    <h1 id="who"><span><b>${esc(first)}</b></span> <span><b>${esc(last)}</b></span></h1>
    <p class="occupation">${occupation}</p>
    <p class="location">${icon('globe')}<span>From ${esc(person.origin)} <i>·</i> Based in ${esc(person.city)}, ${esc(person.country)}</span></p>
  </div>
  <div class="hero-foot">
    <a href="#about" class="scroll"><span class="circle">${icon('down')}</span> <span>Scroll to explore</span></a>
    <button class="switch" aria-label="Reveal the full clay portrait" aria-pressed="false" type="button"><span class="hint">Press to reveal</span><span class="circle">${icon('cursor')}</span></button>
  </div>
</section>`
