import { readFileSync } from 'node:fs'
import { esc, pad, icon, index, mark, slash } from '../components.mjs'
import { site } from '../blog/articles.mjs'
import { person } from '../content/profile.mjs'
import { contactAssets, contactProps, contactDialog } from '../contact/views.mjs'

const statuses = ['Completed', 'Currently Reading', 'To Read']
export function collection(rows) {
  const books = [...rows].sort((a, b) => a.order - b.order)
  const ids = new Set()
  for (const [i, b] of books.entries()) {
    if (
      !/^[a-z0-9-]+$/.test(b.id || '') ||
      ids.has(b.id) ||
      b.order !== i + 1 ||
      !b.title?.trim() ||
      !b.author?.trim() ||
      !statuses.includes(b.status) ||
      (b.cover && !/^(https:\/\/covers\.openlibrary\.org\/b\/|assets\/)/.test(b.cover)) ||
      (b.progress != null &&
        !(Number.isFinite(b.progress) && b.progress >= 0 && b.progress <= 100)) ||
      (b.rating != null && !(Number.isFinite(b.rating) && b.rating >= 0 && b.rating <= 5))
    )
      throw Error('Check bookshelf entry at position ' + (i + 1))
    ids.add(b.id)
  }
  const [done, current, queue] = statuses.map((s) => books.filter((b) => b.status === s))
  return {
    books,
    done,
    current,
    queue,
    percent: Number(((100 * done.length) / (books.length || 1)).toFixed(1)),
  }
}
export const library = collection(
  JSON.parse(readFileSync(new URL('../content/books.json', import.meta.url), 'utf8')),
)
const url = site + 'bookshelf/'
const image = (b, base) => (b.cover?.startsWith('assets/') ? base + b.cover : b.cover)
const details = (b) =>
  [
    ['Category', b.category],
    ['Started', b.startDate],
    ['Completed', b.completionDate],
    ['Progress', b.progress != null ? b.progress + '%' : ''],
    ['Rating', b.rating != null ? b.rating + ' / 5' : ''],
    ['Notes', b.notes],
    ['Reflection', b.reflection],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `<p><b>${k}</b> ${esc(v)}</p>`)
    .join('')

function card(b, home = false) {
  const src = image(b, home ? './' : '../')
  const title = esc(b.title),
    author = esc(b.author)
  return `<li id="book-${b.id}" data-state="${b.status}" value="${b.order}">
    <button type="button" class="volume" aria-haspopup="dialog" aria-controls="book-dialog" aria-label="${pad(b.order)} · ${title} by ${author} · ${b.status}">
      <span class="jacket"><span class="jacket-missing" ${src ? 'hidden' : ''}>Cover unavailable</span>
        ${src ? `<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(src)}${src.startsWith('https:') ? '?default=false' : ''}" alt="Cover of ${title} by ${author}">` : ''}
      </span>
      <span class="book-copy">
        <span class="book-label"><span>${pad(b.order)}</span> ${b.status}</span>
        <strong>${title}</strong><span class="byline">${author}</span>
        <span class="book-extra">${icon('plus')}</span>
      </span>
    </button>
    <template>${details(b)}</template>
  </li>`
}
const grid = (list, home = false) =>
  `<ol class="book-grid" role="list">${list.map((b) => card(b, home)).join('')}</ol>`
export const bookDialog = `<dialog id="book-dialog" aria-labelledby="book-name">
  <div class="book-sheet">
    <button class="circle book-close" aria-label="Close book details" type="button" autofocus>${icon('plus')}</button>
    <div class="book-art"></div><div class="book-info"><div role="heading" aria-level="2" id="book-name"></div></div>
  </div>
</dialog>`

export function bookshelfHome({ current, done, queue } = library) {
  const group = (heading, list, style) =>
    list.length
      ? `<div class="${style}">
    <h3 class="kicker" data-in>${slash}${heading}</h3>${grid(list, true)}</div>`
      : ''
  return `<section class="spread bookshelf" id="bookshelf" aria-labelledby="reading-title">
    ${index(10, 'Reading')}
    <div class="shelf-intro"><h2 id="reading-title" data-in>My <em>Bookshelf</em></h2>
    <p data-in>A collection of books shaping the way I think about money, business, strategy, and life.</p></div>
    <div class="shelf-pair">${group('Currently Reading', current, 'reading-now')}${group('Completed Books', done.slice(-3), 'reading-done')}</div>
    ${group('Upcoming Reading', queue.slice(0, 4), 'reading-next')}
    <a class="journal-action explore" data-page href="./bookshelf/">VIEW ALL BOOKS<span class="explore-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="22" height="22"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></span></a>
  </section>`
}

// Folded leaves echo the line illustrations in the portfolio.
function leaves() {
  const paths = Array.from({ length: 15 }, (_, i) => {
    const x = 32 + i * 9,
      y = 103 - i * 6
    return `<path d="M200 191 Q${135 + i * 3} ${139 - i * 7} ${x} ${y} l-19 54 Q120 ${142 - i * 4} 200 217Z"/>`
  }).join('')
  return `<svg class="book-lines" aria-hidden="true" viewBox="0 0 400 230" fill="none" stroke="currentColor" stroke-width="1.4"><g>${paths}</g><g transform="translate(400) scale(-1 1)">${paths}</g></svg>`
}
export function shelfPage({ books, done, current, queue, percent } = library) {
  const title = 'My Bookshelf — ' + esc(person.name)
  const description =
    'Explore ' +
    esc(person.name) +
    '’s reading list, from completed books to current and upcoming reads on money, business, strategy and life.'
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'My Bookshelf',
    url,
    description,
    author: { '@type': 'Person', name: person.name, url: site },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: books.length,
      itemListElement: books.map((b) => ({
        '@type': 'ListItem',
        position: b.order,
        item: {
          '@type': 'Book',
          name: b.title,
          isbn: b.isbn,
          url: url + '#book-' + b.id,
          image: image(b, site),
          genre: b.category,
          author: b.author.split(/ and | with /).map((name) => ({ '@type': 'Person', name })),
        },
      })),
    },
  }
  const home = `<a class="shelf-link" data-page href="../index.html#bookshelf">Back to home ${icon('out')}</a>`
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<meta name="theme-color" content="#202419"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${title}">
<meta property="og:description" content="${description}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(image(current[0] || books[0] || {}, site) || site + 'assets/favicon.svg')}">
<link rel="icon" href="../assets/favicon.svg"><link rel="preload" href="../assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../bookshelf.css">
${contactAssets('../')}
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
<script defer src="../shared.js"></script><script defer src="../bookshelf.js"></script></head>
<body class="library"><a class="skip" href="#collection">Skip to books</a>
<header><a data-page href="../index.html#home" aria-label="Billu home">${mark}</a>${home}</header>
<main>
<div class="library-head">
<div class="shelf-intro"><div><h1>My <span>Bookshelf</span></h1>
<p>Reading, learning, and building a better understanding of the world.</p></div>${leaves()}</div>
<div class="read-meter"><span>${books.length} books</span><span>${percent}% complete</span></div>
<div class="read-track" role="progressbar" aria-label="Books completed" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><i style="width:${percent}%"></i></div>
</div>
<section id="collection" aria-label="Reading list">
<div class="book-tools">
<div role="group" aria-label="Filter by reading status">${['All Books', ...statuses].map((s, i) => `<button type="button" data-filter="${i ? s : ''}" aria-pressed="${!i}">${s} <span>${[books, done, current, queue][i].length}</span></button>`).join('')}</div>
<label><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" placeholder="Search by title or author" aria-label="Search by title or author"></label>
</div>
<p class="book-result" role="status"></p>${grid(books)}
</section></main>
<footer><a class="shelf-link" href="https://openlibrary.org/" rel="noreferrer">Covers via Open Library ${icon('out')}</a><button class="shelf-link" ${contactProps}>Contact</button>${home}</footer>
${bookDialog}${contactDialog()}</body></html>`
}
