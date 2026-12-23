import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { esc, pad } from '../src/components.mjs'
import { priorities } from '../src/content/priorities.mjs'
import { priorityList } from '../src/sections/priorities.mjs'
import { socials } from '../src/content/profile.mjs'

const page = readFileSync('dist/index.html', 'utf8')
const sections = [...page.matchAll(/<section\b[^>]*\sid="([^"]+)"/g)].map((m) => m[1])
const about = sections.indexOf('about')
assert.deepEqual(sections.slice(about, about + 3), ['about', 'priorities', 'journey'])
const numbers = [...page.matchAll(/class="chapter" data-in><span>(\d+)<\/span>/g)]
assert.deepEqual(
  numbers.map((m) => m[1]),
  Array.from({ length: 11 }, (_, i) => pad(i + 1)),
)
assert(page.includes('href="#priorities"'))
const section = page.split('id="priorities"')[1].split('</section>')[0]
const rows = [
  ...section.matchAll(/<li class="priority" id="priority-([^"]+)"[^>]*>([\s\S]*?)<\/li>/g),
]
const shown = priorities.filter((p) => p.visible !== false).sort((a, b) => a.order - b.order)
assert.deepEqual(
  rows.map((m) => m[1]),
  shown.map((p) => p.id),
)
for (const [i, { title, description, href, linkLabel }] of shown.entries()) {
  const row = rows[i][2]
  assert(row.includes('>' + pad(i + 1) + '</span>'))
  assert(row.includes('<h3>' + esc(title) + '</h3>'))
  assert(row.includes('<p>' + esc(description) + '</p>'))
  if (href) {
    assert(row.includes('data-page href="' + esc(href) + '">' + esc(linkLabel)))
    assert(existsSync('dist/' + href + (href.endsWith('/') ? 'index.html' : '')), href)
  }
}

// Test reordering and visibility without modifying the author's public content.
const example = { title: 'A & B', description: '<test>' }
const sample = priorityList([
  { ...example, id: 'second', order: 20 },
  { ...example, id: 'hidden', order: 5, visible: false },
  { ...example, id: 'first', order: 10 },
])
assert.match(sample, /priority-first[^]*?>01<[^]*?priority-second[^]*?>02</)
assert(!sample.includes('priority-hidden'))
assert(sample.includes('A &amp; B') && sample.includes('&lt;test&gt;'))
const x = socials.find((s) => s.id === 'x')
assert.equal(x.href, 'https://x.com/' + x.handle.slice(1))
assert(page.includes('class="handle">' + esc(x.handle) + '</span>'))
console.log('PASS • Priority placement, numbering, order, links, visibility and X profile.')
