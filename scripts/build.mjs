import { bookshelfHome, bookDialog, shelfPage } from '../src/bookshelf/views.mjs'
import { contactAssets, contactDialog } from '../src/contact/views.mjs'
import { buildBlog } from './blog.mjs'
import { site, cover } from '../src/blog/articles.mjs'
import { highlights, discovery, feedPanel } from '../src/blog/views.mjs'
import { buildArcade } from './arcade.mjs'
import { readFileSync, writeFileSync, cpSync, mkdirSync, readdirSync } from 'node:fs'
import { person, socials } from '../src/content/profile.mjs'
import { esc } from '../src/components.mjs'
import { favicon, faviconLink } from '../src/brand.mjs'
import { heroSrc, header, home } from '../src/sections/home.mjs'
import { story } from '../src/sections/story.mjs'
import { focus } from '../src/sections/focus.mjs'
import { closing } from '../src/sections/closing.mjs'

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
console.log('Built personal site and arcade')
