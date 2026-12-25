import { bookshelfHome, bookDialog, shelfPage } from '../src/bookshelf/views.mjs'
import { contactAssets, contactDialog } from '../src/contact/views.mjs'
import { buildBlog } from './blog.mjs'
import { site, cover } from '../src/blog/articles.mjs'
import { highlights, discovery, feedPanel } from '../src/blog/views.mjs'
import { buildArcade } from './arcade.mjs'
import { createHash } from 'node:crypto'
import { posix } from 'node:path'
import { readFileSync, writeFileSync, cpSync, mkdirSync, readdirSync } from 'node:fs'
import { person, socials } from '../src/content/profile.mjs'
import { games } from '../src/content/games.mjs'
import { esc } from '../src/components.mjs'
import { favicon, faviconLink } from '../src/brand.mjs'
import { heroSrc, header, home } from '../src/sections/home.mjs'
import { story } from '../src/sections/story.mjs'
import { focus } from '../src/sections/focus.mjs'
import { closing } from '../src/sections/closing.mjs'
import { expandBreakpoints } from '../src/breakpoints.mjs'

mkdirSync('dist', { recursive: true })
cpSync('assets', 'dist/assets', { recursive: true })
writeFileSync('dist/assets/favicon.svg', favicon)
cpSync('src/shared.js', 'dist/shared.js')
cpSync('src/contact/contact.css', 'dist/contact.css')
cpSync('src/contact/contact.js', 'dist/contact.js')
for (const [dir, ext] of [
  ['styles', 'css'],
  ['motion', 'js'],
]) {
  const files = readdirSync('src/' + dir)
    .filter((f) => f.endsWith('.' + ext))
    .sort()
  const body = files.map((f) => readFileSync(`src/${dir}/${f}`, 'utf8')).join('\n')
  writeFileSync('dist/site.' + ext, ext === 'js' ? `(() => {\n'use strict'\n${body}\n})()` : body)
}

mkdirSync('dist/bookshelf', { recursive: true })
writeFileSync('dist/bookshelf.css', ['00-base', '47-bookshelf', '99-motion']
  .map(file => readFileSync('src/styles/' + file + '.css', 'utf8')).join('\n'))
cpSync('src/bookshelf/client.js', 'dist/bookshelf.js')
writeFileSync('dist/bookshelf/index.html', shelfPage())
const posts = buildBlog()
const title = esc(person.name + ' — ' + person.role)
const description = esc(person.description)
const structured = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: person.name,
  url: site,
  image: site + cover,
  alternateName: person.aliases,
  jobTitle: person.role,
  homeLocation: { '@type': 'Place', name: person.city + ', ' + person.country },
  sameAs: socials.filter((s) => s.href).map((s) => s.href),
}
writeFileSync(
  'dist/index.html',
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#f2f1e7">
<link rel="canonical" href="${site}">
${discovery('./')}
<meta property="og:url" content="${site}">
<meta property="og:image" content="${site + cover}">
<meta property="og:type" content="profile">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
${faviconLink('./')}
<link rel="preload" href="./assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="./assets/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
${heroSrc.map((src) => `<link rel="preload" as="image" fetchpriority="high" ${src.replace('src=', 'href=').replace('srcset=', 'imagesrcset=').replace('sizes=', 'imagesizes=')}>`).join('\n')}
<link rel="stylesheet" href="./site.css">
${contactAssets('./')}
<script type="application/ld+json">${JSON.stringify(structured).replaceAll('<', '\\u003c')}</script>
<script>
  document.documentElement.classList.add('js')
  try {
    if(!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches && !sessionStorage.getItem('billu:intro')){
      document.documentElement.classList.add('opening')
      sessionStorage.setItem('billu:intro','1')
    }
  } catch {}
</script>
<script defer src="./shared.js"></script>
<script defer src="./site.js"></script>
<script defer src="./bookshelf.js"></script>
</head>
<body>
${header}
<main>
${home}
${story}
${focus}
${highlights(posts)}
${bookshelfHome()}
</main>
${closing}
${bookDialog}
${feedPanel('./')}
${contactDialog()}
</body>
</html>`,
)
buildArcade()

// Scope cache keys to the generated portfolio bundles, leaving game files untouched.
const bundles = [
  ...(posts.some(post => post.hasCalculator) ? ['position-size.css', 'position-size.js'] : []),
  'site.css', 'site.js', 'journal.css', 'bookshelf.css', 'arcade.css',
  'contact.css', 'rss/preview.css', 'arcade.js',
]
const versions = new Map(bundles.map((name) => {
  const path = 'dist/' + name
  const source = readFileSync(path, 'utf8')
  const bundle = expandBreakpoints(source)
  if (bundle !== source) writeFileSync(path, bundle)
  const hash = createHash('sha256').update(bundle).digest('hex')
  return [name, hash.slice(0, 12)]
}))
const pages = [
  'index.html', 'bookshelf/index.html', 'blog/index.html', 'rss/index.html', 'games/index.html',
  ...posts.map((post) => 'blog/' + post.slug + '/index.html'),
  ...games.filter((game) => game.published).map((game) => 'games/' + game.id + '/play.html'),
]
for (const page of pages) {
  const path = 'dist/' + page
  const html = readFileSync(path, 'utf8')
  const versioned = html.replace(/(?:href|src)="((?:\.\.?\/)+[\w.-]+)(?=")/g, (attr, url) => {
    const version = versions.get(posix.join(posix.dirname(page), url))
    return version ? attr + '?v=' + version : attr
  })
  writeFileSync(path, versioned)
}
console.log('Built personal site and arcade')
