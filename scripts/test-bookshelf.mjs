import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { bookshelfHome, library, collection, shelfPage } from '../src/bookshelf/views.mjs'
import { site } from '../src/blog/articles.mjs'
const read = (file) => readFileSync('dist/' + file, 'utf8')
const home = read('index.html')
const page = read('bookshelf/index.html')
new Script(read('bookshelf.js'))
assert(home.indexOf('id="insights"') < home.indexOf('id="bookshelf"'))
assert(home.indexOf('id="bookshelf"') < home.indexOf('id="socials"'))
assert(home.includes('data-page href="./bookshelf/"'))
assert(read('sitemap.xml').includes(site + 'bookshelf/'))
assert(read('bookshelf.css').includes('prefers-reduced-motion'))
const ids = (html) => [...html.matchAll(/<li id="book-([^"]+)"/g)].map((m) => m[1])
function check(model, excerpt, full) {
  const { books, done, current, queue } = model
  assert.deepEqual(
    ids(full),
    books.map((b) => b.id),
  )
  assert.deepEqual(
    ids(excerpt),
    [...current, ...done.slice(-3), ...queue.slice(0, 4)].map((b) => b.id),
  )
  const percent = Number(((done.length * 100) / (books.length || 1)).toFixed(1))
  assert(full.includes('aria-valuenow="' + percent + '"'))
  assert(full.includes('<span>' + books.length + ' books</span>'))
  for (const [i, group] of [books, done, current, queue].entries())
    assert(
      full.includes(
        ['All Books', 'Completed', 'Currently Reading', 'To Read'][i] +
          ' <span>' +
          group.length +
          '</span>',
      ),
    )
  const schema = JSON.parse(full.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])
  assert.equal(schema.url, site + 'bookshelf/')
  assert.deepEqual(
    schema.mainEntity.itemListElement.map((e) => [e.position, e.item.name, e.item['@type']]),
    books.map((b) => [b.order, b.title, 'Book']),
  )
}
check(library, home, page)
// Independent fixture exercises a status change without touching the public list.
const sample = Array.from({ length: 7 }, (_, i) => ({
  id: 'case-' + i,
  title: 'Case ' + i,
  author: 'Fixture',
  order: i + 1,
  status: i ? 'To Read' : 'Currently Reading',
}))
for (const status of ['Currently Reading', 'Completed']) {
  sample[0].status = status
  if (status === 'Completed') sample[1].status = 'Currently Reading'
  const model = collection([...sample].reverse())
  check(model, bookshelfHome(model), shelfPage(model))
}
assert.throws(() => collection([...sample, sample[0]]))
console.log(
  'PASS • Bookshelf order, status changes, queue, statistics, navigation and structured data.',
)
