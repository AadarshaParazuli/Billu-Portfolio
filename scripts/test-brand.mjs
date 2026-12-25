import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { games } from '../src/content/games.mjs'

const read = (file) => readFileSync('dist/' + file, 'utf8')
const clear = read('assets/billu.svg')
const drawing = clear.match(/<path [^>]+\/>/)[0]
const bg = read('assets/billu-bg.svg')
const backdrop = bg.match(/<rect [^>]+\/>/)[0]
assert.match(drawing, /fill="#D4FC19"/)
assert.match(backdrop, /fill="#202419"/)
assert(bg.includes(drawing) && !clear.includes('<rect'))
const icon = read('assets/favicon.svg')
assert(icon.includes(backdrop) && icon.includes(drawing))

const pages = [
  'index.html', 'bookshelf/index.html', 'games/index.html', 'blog/index.html', 'rss/index.html',
  ...readdirSync('dist/blog', { withFileTypes: true })
    .filter((item) => item.isDirectory()).map((item) => 'blog/' + item.name + '/index.html'),
  ...games.filter((game) => game.published).map((game) => 'games/' + game.id + '/play.html'),
]
for (const path of pages) {
  const page = read(path)
  if (path === 'rss/index.html') assert.match(page, /preview\.css\?v=[a-f0-9]{12}"/)
  assert.match(page, /href="(?:\.\.?\/)+(?:site|bookshelf|journal|arcade)\.css\?v=[a-f0-9]{12}"/, path)
  if (path === 'index.html') assert.match(page, /src="\.\/site\.js\?v=[a-f0-9]{12}"/)
  const href = page.match(/<link rel="icon"[^>]*href="([^"?]+)/)?.[1]
  assert(href && join(dirname(path), href) === join('assets', 'favicon.svg'), path)
  assert.doesNotMatch(page, /brand-symbol|brand-word|mark-accent/)
  if (path.endsWith('play.html')) continue
  const marks = [...page.matchAll(/<svg class="site-mark"[^>]*>(.*?)<\/svg>/gs)]
  assert.equal(marks.length, path === 'index.html' ? 2 : 1, path)
  for (const [i, [, svg]] of marks.entries()) {
    const isHomeHeader = path === 'index.html' && i === 0
    assert(svg.includes(drawing), path)
    assert.equal(svg.includes(backdrop), isHomeHeader || /^(blog|rss)\//.test(path), path)
  }
}
const home = read('index.html')
assert(home.includes('<g mask="url(#billu-reveal)">' + drawing))
assert(home.includes('!location.hash') && home.includes('prefers-reduced-motion'))
assert(home.includes("!sessionStorage.getItem('billu:intro')"))
console.log('PASS • Original logo artwork, loading mask and favicons on ' + pages.length + ' pages.')
