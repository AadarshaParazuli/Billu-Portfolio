import { index, esc, para, sculpture, pad, slash, icon } from '../components.mjs'
import { quotes, current, ambitions, personal } from '../content/profile.mjs'
import { business, markets } from '../content/interests.mjs'

const venture = `<section class="spread business" id="interests" aria-labelledby="building">
  ${index(5, 'Entrepreneurship')}
  <h2 id="building" data-in>Building something<br> <em>of my own.</em></h2>
  <div class="venture-layout">
    ${sculpture('venture')}
    <div class="copy">${business.map(para).join('')}</div>
  </div>
</section>`

const research = `<section class="spread markets" id="markets" aria-labelledby="research">
  ${index(6, 'Financial markets')}
  <div class="markets-intro">
    <div>
      <h2 id="research" data-in>Understanding<br> <em>the markets.</em></h2>
      ${para(markets.description)}
    </div>
    ${sculpture('orbit')}
  </div>
  <div class="details" data-in>
    ${markets.subjects
      .map(
        ([name, text], i) => `<details>
      <summary><small class="meta">${pad(i + 1)}</small>${esc(name)}${icon('plus')}</summary>
      <div class="details-body"><p>${esc(text)}</p></div>
    </details>`,
      )
      .join('')}
  </div>
  <div class="idea">
    <div class="kicker" data-in>${slash}A favorite quote</div>
    <blockquote data-in>“${esc(quotes.investing)}”</blockquote>
    <p data-in>${esc(markets.disclaimer)}</p>
  </div>
</section>`

const philosophy = `<section class="spread philosophy" id="philosophy" aria-labelledby="thinking">
  <h2 class="eyebrow" id="thinking" data-in>${slash} Personal philosophy</h2>
  <blockquote>“${esc(quotes.philosophy).replace('to think,', '<em>to think,</em>')}”</blockquote>
</section>`

const now = `<section class="spread now" id="currently" aria-labelledby="now">
  ${index(7, 'Present')}
  <div class="now-layout">
    <h2 id="now" data-in>Currently<em>.</em></h2>
    <ul>${current.map((text, i) => `<li data-in><span class="meta">${pad(i + 1)}</span>${esc(text)}</li>`).join('')}</ul>
  </div>
</section>`

const ahead = `<section class="spread future" id="future" aria-labelledby="ahead">
  ${index(8, 'Looking ahead')}
  <h2 id="ahead" data-in>What I'm<br> <em>working toward.</em></h2>
  <div class="plans">
    ${ambitions.map(([name, text]) => `<div data-in><h3>${name}</h3><p>${esc(text)}</p></div>`).join('')}
  </div>
  <aside class="personal" data-in>${slash} <p>${esc(personal)}</p></aside>
</section>`

export const focus = venture + research + philosophy + now + ahead
