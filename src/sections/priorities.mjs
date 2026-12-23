import { esc, icon, index, pad } from '../components.mjs'
import { priorities } from '../content/priorities.mjs'

export function priorityList(items = priorities) {
  const ids = new Set()
  return items
    .filter((item) => item.visible !== false)
    .sort((a, b) => a.order - b.order)
    .map(({ id, order, title, description, href, linkLabel }, i) => {
      if (
        !/^[a-z0-9-]+$/.test(id || '') ||
        ids.has(id) ||
        !Number.isFinite(order) ||
        !title?.trim() ||
        !description?.trim() ||
        !!href !== !!linkLabel ||
        (href && !/^\.\/[a-z0-9][a-z0-9._/-]*$/i.test(href))
      )
        throw new Error('Check homepage priority ' + (id || i + 1))
      ids.add(id)
      const link = href
        ? `<a class="priority-link" data-page href="${esc(href)}">${esc(linkLabel)}${icon('out')}</a>`
        : ''
      return `<li class="priority" id="priority-${id}" data-in>
        <span class="priority-number" aria-hidden="true">${pad(i + 1)}</span>
        <h3>${esc(title)}</h3>
        <div class="priority-copy"><p>${esc(description)}</p>${link}</div>
      </li>`
    })
    .join('')
}

export const workingOn = `<section class="priorities spread" id="priorities" aria-labelledby="priorities-title">
  ${index(2, 'Priorities')}
  <div class="priorities-head">
    <h2 id="priorities-title" data-in>What I’m<br> <em>working on</em></h2>
    <p data-in>My current priorities, ongoing projects, and areas of exploration.</p>
  </div>
  <ol role="list">${priorityList()}</ol>
</section>`
