import { esc, index, pad, para, icon, currents } from '../components.mjs'
import { person, quotes } from '../content/profile.mjs'
import { milestones, education, background, photographs } from '../content/journey.mjs'
import { workingOn } from './priorities.mjs'

const about = `<section class="about spread" id="about" aria-labelledby="intro-line">
  ${index(1, 'About me')}
  <h2 id="intro-line" data-in>${esc(person.intro).replace('Billu.', '<em>Billu.</em>')}</h2>
  <div class="bio">
    <aside data-in><h3 class="eyebrow">The name</h3>${esc(person.nickname)}</aside>
    <div>${person.biography.map(para).join('')}</div>
  </div>
</section>`

const detail = (name, body) => `<details>
  <summary>${name}${icon('plus')}</summary>
  <div class="details-body">${body}</div>
</details>`

const career = `<section class="journey spread" id="journey" aria-labelledby="career-title">
  ${index(3, 'Career & experience')}
  <h2 id="career-title" data-in>My <em>journey.</em></h2>
  <div class="timeline">
    <div class="dial" aria-hidden="true">
      <div class="date">${esc(milestones[0].year)}</div>
      <div class="ticks"></div>
      <div class="step-count meta"><span>01</span> / ${pad(milestones.length)}</div>
    </div>
    <ol class="chapters">
      ${milestones
        .map(
          (item) => `<li data-year="${esc(item.year)}">
        <div class="meta">${item.period ? esc(item.period) + ' <i></i> ' : ''}${esc(item.role)}</div>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.text)}</p>
      </li>`,
        )
        .join('')}
    </ol>
  </div>
  <div class="echo" aria-hidden="true">${currents()}</div>
  <div class="details" data-in>
    ${detail('Education', education.map((item) => `<div><span class="meta">${esc(item.period)}</span><h3>${esc(item.name)}</h3><p>${esc(item.study)}</p></div>`).join(''))}
    ${detail('Experience', milestones.map((m) => `<div><span class="meta">${esc(m.period || m.year)}</span><h3>${esc(m.title)}</h3><p>${esc(m.role)}</p></div>`).join(''))}
    ${detail('Creative background', background.map(([name, text]) => `<div><h3>${esc(name)}</h3><p>${esc(text)}</p></div>`).join(''))}
  </div>
</section>`

function photo(n) {
  const [name, w, h, caption, alt, width, rate] = photographs[n - 1]
  const path = './assets/img/' + name
  return `<figure class="shot shot-${n}" style="--width:${width}%" data-shift="${rate}">
    <div class="print" data-in>
      <img loading="lazy" decoding="async" width="${w}" height="${h}" alt="${esc(alt)}"
        src="${path}.jpeg" srcset="${path}-560.webp 560w, ${path}.jpeg ${w}w"
        sizes="(max-width:700px) ${width > 38 ? '94' : '74'}vw, ${width}vw">
    </div>
    <figcaption><span>${pad(n)}</span> ${esc(caption)}</figcaption>
  </figure>`
}

const gallery = `<section class="frames" id="frames" aria-labelledby="frames-title">
  <div class="atmosphere" aria-hidden="true">${currents()}</div>
  <div class="folio">
    ${index(4, 'Photographs')}
    <h2 id="frames-title" data-in>Life <em>in frames.</em></h2>
    <div class="pair first">${photo(1)}${photo(2)}</div>
    <div class="pair middle">${photo(3)}
      <div class="aside">
        <blockquote data-in>“${esc(quotes.gallery).replace('different lens.', '<em>different lens.</em>')}”</blockquote>
        ${photo(4)}
      </div>
    </div>
    <div class="pair dusk">${photo(5)}${photo(6)}</div>
    <div class="pair last">${photo(7)}${photo(8)}</div>
  </div>
</section>`

export const story = about + workingOn + career + gallery
