import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  cpSync,
  unlinkSync,
  rmdirSync,
  readdirSync,
} from 'node:fs'
import { readArticles, site } from '../src/blog/articles.mjs'
import { articlePage, listing, rssFeed, rssPreview, sitemap } from '../src/blog/views.mjs'

export function buildBlog() {
  const posts = readArticles()
  mkdirSync('dist/blog', { recursive: true })
  // Remove old generated pages when an article is renamed or unpublished.
  const live = new Set(posts.map((p) => p.slug))
  for (const dir of readdirSync('dist/blog', { withFileTypes: true })) {
    if (!dir.isDirectory() || live.has(dir.name) || !/^[a-z0-9-]+$/.test(dir.name)) continue
    const path = 'dist/blog/' + dir.name
    if (
      existsSync(path + '/index.html') &&
      readFileSync(path + '/index.html', 'utf8').includes('"@type":"BlogPosting"')
    ) {
      unlinkSync(path + '/index.html')
      if (!readdirSync(path).length) rmdirSync(path)
    }
  }
  const css = ['00-base', '45-insights', '99-motion']
    .map((name) => readFileSync('src/styles/' + name + '.css', 'utf8'))
    .join('\n')
  writeFileSync('dist/journal.css', css)
  cpSync('src/blog/feed.js', 'dist/feed.js')
  cpSync('src/blog/client.js', 'dist/journal.js')
  if (posts.some(post => post.hasCalculator)) {
    for (const ext of ['js', 'css'])
      cpSync('src/blog/position-size.' + ext, 'dist/position-size.' + ext)
  }
  writeFileSync('dist/blog/index.html', listing(posts))
  for (const post of posts) {
    const folder = 'dist/blog/' + post.slug
    mkdirSync(folder, { recursive: true })
    writeFileSync(folder + '/index.html', articlePage(post, posts))
  }
  mkdirSync('dist/rss', { recursive: true })
  cpSync('src/blog/preview.css', 'dist/rss/preview.css')
  writeFileSync('dist/rss/index.html', rssPreview(posts))
  writeFileSync('dist/feed.xml', rssFeed(posts))
  writeFileSync('dist/sitemap.xml', sitemap(posts))
  writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + site + 'sitemap.xml\n')
  writeFileSync('dist/.nojekyll', '')
  return posts
}
