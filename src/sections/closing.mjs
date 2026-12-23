import { contactProps } from '../contact/views.mjs'
import { index, esc, icon, currents, mark } from '../components.mjs'
import { person, socials } from '../content/profile.mjs'

function social({ id, name, href, handle }) {
  const tag = href ? 'a' : 'div'
  const props = href
    ? `href="${esc(href)}" target="_blank" rel="noopener noreferrer"`
    : 'role="link" aria-disabled="true"'
  const label = href ? esc(handle) || 'Visit profile' : 'Unavailable'
  return `<${tag} class="network net-${id}" ${props} data-in>
    ${icon(id)}
    <span class="network-name" data-title="${esc(name)}">${esc(name)}</span>
    <span class="handle">${label}</span>${href ? icon('out') : '<span class="dash" aria-hidden="true">—</span>'}
  </${tag}>`
}

export const closing = `<footer>
  <section id="socials" class="socials spread" aria-labelledby="find">
    ${index(11, 'Socials')}
    <h2 id="find" data-in>Find me <em>online.</em></h2>
    <div class="networks">${socials.map(social).join('')}</div>
  </section>
  <section id="contact" class="contact spread" aria-labelledby="connect">
    <div class="sky" aria-hidden="true">${currents()}</div>
    <div class="invitation">
      <h2 id="connect" data-in>LET'S<br>CONNECT<span>.</span></h2>
      <div class="say" data-in>
        <p>${esc(person.invitation)}</p>
        <div class="email-line">
          <button type="button" class="email-contact" ${contactProps} title="Send a message">${esc(person.email)}${icon('out')}</button>
          <button type="button" class="copy-email" aria-label="Copy email address" title="Copy email address" hidden>${icon('copy')}${icon('check')}</button>
          <span role="status" aria-live="polite"></span>
        </div>
      </div>
    </div>
    <div class="play-link"><a data-page data-magnet href="./games/index.html">${icon('game')}<span>WANNA PLAY SOME GAMES?</span>${icon('out')}</a></div>
    <div class="sign-off">
      <a href="#home" aria-label="Billu, home">${mark}</a>
      <span>© ${esc(person.name)}</span>
      <a class="top" href="#home">Back to top <span class="circle">${icon('up')}</span></a>
    </div>
  </section>
</footer>`
