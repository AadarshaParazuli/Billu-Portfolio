import { strict as assert } from 'node:assert'
import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  mkdtempSync,
  rmSync,
  cpSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildBlog } from './blog.mjs'
import { highlights } from '../src/blog/views.mjs'
import { site, categories } from '../src/blog/articles.mjs'

// The build fixture stays outside both the public articles folder and the deployment.
const cwd = process.cwd()
const dir = mkdtempSync(join(tmpdir(), 'article-check-'))
const write = (id, text) => writeFileSync('articles/' + id + '.md', text)
const read = (path) => readFileSync('dist/' + path, 'utf8')
try {
  for (const path of [
    'src/styles',
    'src/blog/client.js',
    'src/blog/feed.js',
    'src/blog/preview.css',
    'src/blog/position-size.js',
    'src/blog/position-size.css',
    'assets/img/hero_01_professional-1254.webp',
  ])
    cpSync(path, join(dir, path), { recursive: true })
  process.chdir(dir)
  mkdirSync('articles')
  assert.equal(buildBlog().length, 0)
  assert(highlights([]).includes('EXPLORE ALL ARTICLES'))
  assert(highlights([]).includes('href="./blog/index.html"'))
  assert.equal((read('blog/index.html').match(/id="feed-panel"/g) || []).length, 1)
  assert(read('blog/index.html').includes('SUBSCRIBE TO INSIGHTS'))
  assert(read('blog/index.html').includes(site + 'feed.xml'))
  assert(!read('feed.xml').includes('<item>'))
  assert(read('rss/index.html').includes('No articles published yet.'))
  assert(existsSync('dist/rss/preview.css'))
  assert(!read('blog/index.html').includes('<article '))
  for (const cat of categories) assert(read('blog/index.html').includes(cat))
  const sample = (i, live = true) => `---
title: "Local check ${i} & verification"
description: 'Testing <escaping> & punctuation'
date: 2025-04-0${i}
category: ${i === 4 ? categories[0] : categories[i - 1]}
published: ${live}
---
## Section

**test** [link](https://example.com)

${'unit '.repeat(222)}
`
  for (let i = 1; i <= 5; i++) write('case-' + i, sample(i, i < 5))
  const posts = buildBlog()
  assert.deepEqual(
    posts.map((p) => p.slug),
    ['case-4', 'case-3', 'case-2', 'case-1'],
  )
  const preview = highlights(posts)
  assert.equal((preview.match(/<article /g) || []).length, 3)
  assert(!preview.includes('case-1'))
  const listing = read('blog/index.html')
  const feed = read('feed.xml')
  const map = read('sitemap.xml')
  assert.equal((feed.match(/<item>/g) || []).length, 4)
  const rssPage = read('rss/index.html')
  assert(![listing, feed, map, rssPage].some((file) => file.includes('case-5')))
  assert(rssPage.includes('rel="canonical" href="' + site + 'rss/"'))
  assert(rssPage.includes('href="../blog/index.html"') && rssPage.includes('Back to Blog'))
  assert(rssPage.includes('data-feed-copy') && rssPage.includes('value="' + site + 'feed.xml"'))
  assert(rssPage.includes('type="application/rss+xml"') && !rssPage.includes('id="feed-panel"'))
  assert.deepEqual(
    Array.from(rssPage.matchAll(/href="\.\.\/blog\/([^/]+)\/index\.html"/g), (link) => link[1]),
    posts.map((post) => post.slug),
  )
  assert.equal((rssPage.match(/Read Article/g) || []).length, posts.length)
  assert(rssPage.includes('Testing &lt;escaping&gt; &amp; punctuation'))
  for (const html of [listing, read('blog/case-1/index.html')]) {
    assert.match(html, /<a [^>]*href="(?:\.\.\/)+rss\/index\.html"[^>]*>Open RSS Feed/)
    assert.doesNotMatch(html, /<a [^>]*href="[^"]*feed\.xml"/)
  }
  for (const post of posts) {
    const page = read('blog/' + post.slug + '/index.html')
    const schema = JSON.parse(page.match(/<script type="application\/ld\+json">([^<]+)/)[1])
    assert.equal(schema['@type'], 'BlogPosting')
    assert.equal(schema.headline, post.title)
    assert.equal((page.match(/id="contact-panel"/g) || []).length, 1)
    assert(page.includes('data-contact') && page.includes('../../contact.js'))
    assert(!page.includes('mailto:'))
    const subject = page.match(/<textarea name="subject"[^>]*>([^<]*)<\/textarea>/)[1]
    assert.equal(subject.replaceAll('&amp;', '&'), post.title)
    assert.equal(schema.url, site + 'blog/' + post.slug + '/')
    assert(page.includes('rel="canonical" href="' + post.url + '"'))
    assert(page.includes('property="og:url" content="' + post.url + '"'))
    assert(page.includes('<strong>test</strong>'))
    assert(page.includes('2 min read'))
    assert(feed.includes(post.url) && map.includes(post.url))
  }
  const related = read('blog/case-4/index.html').split('class="related"')[1]
  assert(related.indexOf('case-1') < related.indexOf('case-3'))
  write(
    'case-2',
    sample(2).replace('category: Investing', 'category: Financial Literacy / Investing'),
  )
  const crossListed = buildBlog().find((p) => p.slug === 'case-2')
  assert.deepEqual(crossListed.topics, ['Financial literacy', 'Investing'])
  assert(read('blog/index.html').includes('<option>Financial literacy</option>'))
  assert(
    read('feed.xml').includes(
      '<category>Financial literacy</category><category>Investing</category>',
    ),
  )
  assert(read('blog/case-2/index.html').includes('aria-controls="feed-panel"'))
  const withTools = sample(4).replace('category: Financial markets', 'category: Trading & Risk Management\ntags: [Position Sizing, Financial Markets]')
  write('case-4', withTools + '\n## 5. Test\n\n| Price | Size |\n|---|---|\n| $50 | 100 |\n\n```position-size\n```\n\n## 6. Test\n')
  const [sizing] = buildBlog()
  const result = read('blog/case-4/index.html')
  assert.deepEqual(sizing.filters, ['Trading & Risk Management', 'Financial markets'])
  assert.match(result, /<td>\$50<\/td>[\s\S]+data-position-size[\s\S]+<h2>6\. Test/)
  assert(result.includes('position-size.js') && existsSync('dist/position-size.css'))
  assert(!read('blog/case-1/index.html').includes('position-size.js'))
  assert(read('feed.xml').includes('Trading &amp; Risk Management'))
  assert(read('blog/index.html').includes('Position Sizing'))
  assert(result.includes('property="article:tag" content="Position Sizing"'))
  write('case-4', sample(4, false))
  buildBlog()
  assert(!existsSync('dist/blog/case-4/index.html'))
  assert(!read('sitemap.xml').includes('case-4'))
  assert(!read('rss/index.html').includes('case-4'))
  write('case-1', sample(1).replace('2025-04-01', '2025-02-30'))
  assert.throws(buildBlog, /valid YYYY/)
  console.log(
    'PASS • Blog drafts, publishing, previews, Markdown, metadata, related articles, RSS and removal.',
  )
} finally {
  process.chdir(cwd)
  rmSync(dir, { recursive: true, force: true })
}
