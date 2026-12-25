import './build.mjs'
import './test-bookshelf.mjs'
import './test-priorities.mjs'
import './test-brand.mjs'
import './test-position-size.mjs'
import { games } from '../src/content/games.mjs'
import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { Script } from 'node:vm'
import { person, socials, quotes } from '../src/content/profile.mjs'
import { esc } from '../src/components.mjs'
import { photographs, milestones } from '../src/content/journey.mjs'
const read = (file) => readFileSync('dist/' + file, 'utf8')
const html = read('index.html')
const css = read('site.css')
const js = read('site.js')
new Script(js)
new Script(read('journal.js'))
new Script(read('feed.js'))
for (const file of ['site.css', 'journal.css', 'bookshelf.css', 'arcade.css', 'rss/preview.css',
  'contact.css', 'arcade.js', 'site.js']) {
  assert.doesNotMatch(read(file), /\(--bp-/, 'Unresolved media query in ' + file)
}
assert.match(html, /rel="preload" href="\.\/assets\/fonts\/mona-sans\.woff2"/)
assert(html.includes('EXPLORE ALL ARTICLES') && html.includes('href="./blog/index.html"'))
for (const page of [html, read('blog/index.html')]) {
  assert(page.includes('SUBSCRIBE TO INSIGHTS'))
  assert(page.includes('aria-controls="feed-panel"') && page.includes('<dialog id="feed-panel"'))
  assert(page.includes('type="application/rss+xml"') && page.includes('data-feed-copy'))
  assert(page.includes('feed.js"'))
}
assert(html.includes('id="insights"') && html.includes('hero_03_helmet'))
assert(
  html.indexOf('id="future"') < html.indexOf('id="insights"') &&
    html.indexOf('id="insights"') < html.indexOf('id="socials"'),
)
for (const paragraph of person.biography) assert(html.includes(esc(paragraph)))
assert(read('blog/index.html').includes('name="category"'))
assert(read('feed.xml').includes('<rss version="2.0"'))
assert(read('robots.txt').includes('sitemap.xml'))
assert(read('sitemap.xml').includes('/blog/'))
const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1])
assert.equal(ids.length, new Set(ids).size, 'IDs must be unique')
for (const [, id] of html.matchAll(/(?:href="#|aria-labelledby="|aria-controls=")([^"]+)"/g)) {
  assert(ids.includes(id), 'Missing target ' + id)
}
const images = html
  .split('<section class="spread insights"')[0]
  .match(/<img\b[^>]*>/g)
  .filter((tag) => !tag.includes('class="topology"'))
assert(
  /<img class="topology"[^>]*src="\.\/assets\/img\/hero_03_helmet-720\.webp"/.test(html) &&
    /<div class="photo clay"><img [^>]*hero_02_clay-/.test(html) &&
    !html.includes('hero_02_helmet'),
)
assert.equal(images.length, 10)
assert.equal(new Set(images).size, 10)
for (const [i, img] of images.entries()) {
  assert.match(img, /alt="[^"]+"/)
  assert.match(img, /srcset=/)
  if (i < 2) assert.match(img, /hero_0[12].*fetchpriority="high"/)
  else assert.match(img, /loading="lazy".*gallery_0[1-8]/s)
}
for (const [name, , , caption] of photographs) {
  assert.equal(images.filter((i) => i.includes(name)).length, 1)
  assert(html.includes(esc(caption)))
}
for (const path of (html + css).match(/assets\/[\w./-]+\.(?:woff2|webp|png|jpeg|svg)/g)) {
  assert(existsSync('dist/' + path), 'Missing ' + path)
}
assert.equal((html.match(/<li data-year/g) || []).length, milestones.length)
assert(html.includes(esc(person.nickname)))
const text = html.replace(/<[^>]*>/g, '')
for (const quote of Object.values(quotes)) assert.equal(text.split(esc(quote)).length, 2, quote)
for (const { href } of socials.filter((s) => s.href))
  assert(html.includes('href="' + esc(href) + '"'))
assert.equal(
  (html.match(/aria-disabled="true"/g) || []).length,
  socials.filter((s) => !s.href).length,
)
assert(html.includes(person.email) && html.includes('class="copy-email"'))
new Script(read('contact.js'))
assert(read('contact.css').includes('prefers-reduced-motion'))
function checkContact(page) {
  assert.doesNotMatch(page, /href="(?:mailto:|https?:\/\/mail\.google\.com)/i)
  assert.equal((page.match(/<dialog id="contact-panel"/g) || []).length, 1)
  assert(page.includes('aria-controls="contact-panel"') && page.includes('data-contact'))
  assert.match(page, /contact\.css\?v=[a-f0-9]{12}"/)
  assert(page.includes('contact.js"'))
  for (const field of ['name', 'email', 'subject', 'message'])
    assert.match(page, new RegExp('name="' + field + '"[^>]* required'))
  assert(page.includes('name="botcheck"') && page.includes('name="access_key"'))
  assert(page.includes('Send Message'))
}
for (const page of [
  html,
  read('blog/index.html'),
  read('rss/index.html'),
  read('bookshelf/index.html'),
  read('games/index.html'),
])
  checkContact(page)
assert(html.split('id="insights"')[1].split('</section>')[0].includes('data-contact'))
assert(html.split('id="contact"')[1].split('</section>')[0].includes('data-contact'))
assert(!html.includes('href="tel:'))
assert(css.includes('prefers-reduced-motion'))
new Script(read('shared.js'))
assert(read('shared.js').includes('prefers-reduced-motion'))
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)</)[1])
assert.equal(schema.name, person.name)
assert.deepEqual(
  schema.sameAs,
  socials.filter((s) => s.href).map((s) => s.href),
)
const shelf = read('games/index.html')
new Script(read('arcade.js'))
assert(!shelf.includes('<iframe') && !html.includes('<iframe'))
assert(!html.includes('/thumbnail.webp') && html.includes('WANNA PLAY SOME GAMES?'))
const playable = games.filter((game) => game.published)
const cards = [...shelf.matchAll(/<article class="game( feature)?">\s*<a href="\.\/([\w-]+)\/play\.html"/g)]
assert.deepEqual(cards.map((card) => card[2]), playable.map((game) => game.id))
assert.deepEqual(cards.filter((card) => card[1]).map((card) => card[2]), playable.slice(0, 1).map((game) => game.id))
for (const game of games) {
  const base = 'games/' + game.id + '/'
  const href = './' + game.id + '/play.html'
  assert.equal(shelf.includes('href="' + href + '"'), game.published)
  if (!game.published) continue
  for (const key of ['title', 'description', 'genre', 'instructions', 'html', 'thumbnail'])
    assert.ok(game[key], key)
  for (const flag of ['desktop', 'mobile', 'fullscreen'])
    assert.equal(typeof game[flag], 'boolean')
  const play = read(base + 'play.html')
  checkContact(play)
  assert(
    play.includes('data-game="./' + game.html + '"') && play.includes(esc(game.instructions)),
  )
  assert(shelf.includes('./' + game.id + '/' + game.thumbnail))
  assert(!shelf.includes('./' + game.id + '/' + game.html + '"'))
  assert(existsSync('dist/' + base + game.thumbnail))
  assert.match(read(base + game.html), /<html|<!doctype/i)
}
assert.deepEqual(
  socials.map((s) => s.id),
  ['x', 'discord', 'instagram', 'youtube', 'github', 'tiktok'],
)
console.log(
  'PASS • Arcade navigation, manifests and ' +
    games.filter((g) => g.published).length +
    ' isolated game folders.',
)
console.log(
  'PASS • Static files, script syntax, anchors, all images, captions, quotes, contact, social links and metadata.',
)
