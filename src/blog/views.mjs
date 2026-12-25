import { contactAssets, contactButton, contactDialog } from '../contact/views.mjs'
import { esc, icon, index, framedMark, faviconLink, slash } from '../components.mjs'
import { person } from '../content/profile.mjs'
import { categories, cover, site } from './articles.mjs'

const name = 'Insights & Thoughts'
const archive = site + 'blog/'
const previewUrl = site + 'rss/'
const feedTitle = esc(name + ' by ' + person.name)
const label = 'Insights &amp; <em>Thoughts.</em>'
const rss = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="5" cy="19" r="1.5" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/></svg>`
const copyButton = `<button class="journal-action" type="button" data-feed-copy>${icon('copy')}${icon('check')}<span>Copy RSS Link</span></button>`
const rssLink = (
  base,
) => `<button type="button" class="journal-link feed-trigger" aria-haspopup="dialog" aria-controls="feed-panel" hidden>${rss}<span>SUBSCRIBE TO INSIGHTS</span></button>
  <noscript><a class="journal-link" href="${base}rss/index.html">Open RSS Feed</a></noscript>`
export const discovery = (base) =>
  `<link rel="alternate" type="application/rss+xml" title="${feedTitle}" href="${base}feed.xml">
<script defer src="${base}feed.js"></script>`

export const feedPanel = (
  base,
) => `<dialog id="feed-panel" aria-labelledby="feed-title" aria-describedby="feed-help">
  <div class="feed-sheet">
    <div class="feed-head">
      <div class="eyebrow">${rss} RSS subscription</div>
      <button type="button" class="feed-close circle" aria-label="Close subscription panel" autofocus>
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 5 14 14M19 5 5 19"/></svg>
      </button>
      <h2 id="feed-title">Subscribe to <br><span>Insights.</span></h2>
    </div>
    <div class="feed-body">
      <p id="feed-help">RSS delivers new articles to your feed reader. Copy this link, then paste it into “Add feed” in your reader.</p>
      <label class="feed-address"><span class="eyebrow">RSS link</span>
        <input type="url" readonly spellcheck="false" value="${site}feed.xml">
      </label>
      <div class="feed-actions">
        ${copyButton}
        <a class="journal-link" href="${base}rss/index.html" target="_blank" rel="noopener noreferrer" aria-label="Open RSS Feed in a new tab">Open RSS Feed ${icon('out')}</a>
      </div>
      <p class="feed-status" role="status" aria-live="polite"></p>
    </div>
  </div>
</dialog>`

// A fan of turning pages, drawn with the same ink and contours as the homepage.
function leaves() {
  const pages = Array.from({ length: 19 }, (_, i) => {
    const angle = (i - 9) * 7.4
    return `<path d="M0 0 Q-5 -80 12 -186 L98 -225 Q76 -102 0 0Z" transform="rotate(${angle})"
      fill="${i === 11 ? 'var(--lime)' : i < 11 ? 'var(--olive)' : 'var(--paper)'}"
      stroke="${i < 11 ? 'var(--paper)' : 'var(--olive)'}"/>`
  }).join('')
  return `<svg class="leaves" aria-hidden="true" viewBox="-195 -259 452 305" fill="none">
    <g stroke-width="1.65" stroke-linejoin="round">${pages}</g>
    <path d="M-134 12 Q-48 -11 0 8 Q54 -8 147 12" stroke="currentColor" stroke-width="3"/>
    <circle cy="10" r="6" fill="currentColor"/></svg>`
}

function meta(p) {
  return `<div class="entry-meta"><span>${esc(p.category)}</span><time datetime="${p.date}">${p.displayDate}</time><span>${p.minutes} min read</span></div>`
}
function previews(posts, base, location) {
  return `<div class="entries">${posts
    .map(
      (
        p,
      ) => `<article class="entry" ${location === 'home' ? 'data-in' : ''} data-category="${esc(p.filters.join(' / '))}" ${location === 'list' ? `data-text="${esc([p.text, ...p.tags].join(' '))}"` : ''}>
    <a data-page href="${base}blog/${p.slug}/index.html">
    <div class="entry-media"><img src="${base}${esc(p.image)}" alt="${esc(p.alt)}" loading="lazy" decoding="async"></div>
    ${meta(p)}<h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>
    <span class="journal-link">Read Article ${icon('out')}</span></a></article>`,
    )
    .join('')}</div>`
}

export function highlights(posts) {
  return `<section class="spread insights" id="insights" aria-labelledby="writing">
    ${index(9, 'Writing')}
    <div class="journal-intro">
      <div><h2 id="writing" data-in>${label}</h2>
        ${!posts.length ? '<p class="waiting" data-in>No articles published yet.</p>' : ''}
        <div class="journal-links" data-in><a class="journal-action explore" data-page href="./blog/index.html"><span>EXPLORE ALL ARTICLES</span><span class="explore-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="22" height="22"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></span></a>${rssLink('./')}${contactButton()}</div></div>
      <div data-in>${leaves()}</div>
    </div>
    ${posts.length ? previews(posts.slice(0, 3), './', 'home') : ''}
  </section>`
}

function documentPage(body, schema, { post, preview = false } = {}) {
  const base = post ? '../../' : '../'
  const title = esc(
    (post?.title || (preview ? name + ' — RSS Feed' : name)) + ' — ' + person.name,
  )
  const desc = esc(
    post?.description ||
      (preview &&
        'Read the latest Insights & Thoughts by ' +
          person.name +
          ' and subscribe in your RSS reader.') ||
      'Articles by ' +
        person.name +
        ' on financial markets, investing, entrepreneurship, technology, cryptocurrency, economics, geopolitics and personal experiences.',
  )
  const url = post?.url || (preview ? previewUrl : archive)
  const image = site + (post?.image || cover)
  const navigation = preview
    ? `<a class="journal-link rss-back" data-page href="../blog/index.html">${icon('up')} Back to Blog</a>`
    : `${post ? ' <a data-page class="journal-link" href="../index.html">All articles</a>' : rssLink(base)}<a data-page class="journal-link" href="${base}index.html#insights">Home ${icon('out')}</a>`
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="author" content="${esc(person.name)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${post ? 'article' : 'website'}">
<meta property="og:site_name" content="${feedTitle}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(image)}">
${post ? `<meta property="article:published_time" content="${post.date}"><meta property="article:section" content="${esc(post.topics[0])}">${(post.tags.length ? post.tags : post.topics).map((t) => `<meta property="article:tag" content="${esc(t)}">`).join('')}` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${esc(image)}">
${post?.alt ? `<meta property="og:image:alt" content="${esc(post.alt)}"><meta name="twitter:image:alt" content="${esc(post.alt)}">` : ''}
${post?.hasCalculator ? `<link rel="stylesheet" href="${base}position-size.css"><script type="module" src="${base}position-size.js"></script>` : ''}
${discovery(base)}
${faviconLink(base)}
<link rel="stylesheet" href="${base}journal.css">${preview ? '<link rel="stylesheet" href="./preview.css">' : ''}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...schema }).replaceAll('<', '\\u003c')}</script>
${contactAssets(base)}
<script defer src="${base}shared.js"></script><script defer src="${base}journal.js"></script>
</head><body class="journal">
<a href="#reading" class="skip">Skip to content</a>
<header class="journal-bar"><a data-page aria-label="Billu, home" href="${base}index.html#home">${framedMark}</a>
<nav aria-label="Blog navigation">${navigation}</nav></header>
<main id="reading">${body}</main>
<footer class="journal-bar"><span>© ${esc(person.name)}</span>${post ? '' : contactButton()}${preview ? `<a class="journal-link" href="#reading">Back to top ${icon('up')}</a>` : rssLink(base)}</footer>
${preview ? '' : feedPanel(base)}
${contactDialog(post?.title)}
</body></html>`
}

const author = { '@type': 'Person', name: person.name, url: site }
const info = (p) => ({
  '@type': 'BlogPosting',
  headline: p.title,
  description: p.description,
  url: p.url,
  mainEntityOfPage: p.url,
  author,
  datePublished: p.date,
  articleSection: p.topics,
  keywords: p.tags.length ? p.tags : undefined,
  wordCount: p.words,
  timeRequired: 'PT' + p.minutes + 'M',
  isAccessibleForFree: true,
  image: site + p.image,
  inLanguage: 'en',
})

export function listing(posts) {
  const choices = [...new Set([...categories, ...posts.flatMap((p) => p.filters)])]
  return documentPage(
    `<div class="archive-head"><p class="eyebrow">${slash} Writing by ${esc(person.name)}</p>
    <h1>${label}</h1></div>
    <form hidden role="search" class="journal-tools">
      <label class="search"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input name="q" type="search" aria-label="Search articles" placeholder="Search articles" maxlength="200"></label>
      <select name="category" aria-label="Filter by category"><option value="">All categories</option>${choices.map((c) => `<option>${esc(c)}</option>`).join('')}</select>
    </form>
    <div class="journal-result"><span role="status"></span><button type="reset" hidden>Clear filters</button></div>
    ${
      posts.length
        ? previews(posts, '../', 'list')
        : `<div class="empty-journal">${leaves()}<p>No articles published yet.</p></div>`
    }`,
    { '@type': 'Blog', name, url: archive, author, blogPost: posts.map(info) },
  )
}

export function articlePage(p, posts) {
  const relevance = (other) => other.filters.filter((t) => p.filters.includes(t)).length
  const related = posts
    .filter((other) => other.slug !== p.slug)
    .sort((a, b) => relevance(b) - relevance(a))
    .slice(0, 3)
  return documentPage(
    `<article class="story-page">
    <header>${meta(p)}<h1>${esc(p.title)}</h1><p class="standfirst">${esc(p.description)}</p><p class="byline">By ${esc(person.name)}</p></header>
    <img class="story-image" src="../../${esc(p.image)}" alt="${esc(p.alt)}" fetchpriority="high">
    <div class="prose">${p.html}</div>
    <footer class="sharing">
      <button hidden class="journal-action" data-share>Share ${icon('out')}</button>
      <button hidden class="journal-link" data-copy>Copy link ${icon('copy')}</button>
      ${contactButton()}
      <span role="status"></span><input hidden readonly aria-label="Article URL" value="${p.url}">
    </footer></article>
    ${related.length ? `<section class="related" aria-labelledby="related"><h2 id="related">Related articles</h2>${previews(related, '../../', 'related')}</section>` : ''}
    <a data-page class="journal-link" href="../index.html">EXPLORE ALL ARTICLES ${icon('out')}</a>`,
    info(p),
    { post: p },
  )
}

export function rssPreview(posts) {
  return documentPage(
    `<div class="rss-intro">
      <header class="archive-head">
        <p class="eyebrow"><span class="rss-emblem">${rss}</span> RSS feed</p>
        <h1>${label}</h1>
      </header>
      <div class="rss-subscribe">
        <p>RSS brings new articles straight to your feed reader. Copy the link below and paste it into your reader’s “Add feed” field to subscribe.</p>
        <div class="feed-actions">${copyButton}<span class="feed-status" role="status" aria-live="polite"></span></div>
        <label class="feed-address"><span class="eyebrow">RSS link</span>
          <input type="url" spellcheck="false" readonly value="${site}feed.xml">
        </label>
      </div>
    </div>
    <section class="rss-latest" aria-labelledby="latest">
      <h2 id="latest" class="eyebrow">${slash} Latest articles</h2>
      ${posts.length ? previews(posts, '../', 'feed') : '<p>No articles published yet.</p>'}
    </section>`,
    {
      '@type': 'CollectionPage',
      name: name + ' — RSS Feed',
      url: previewUrl,
      author,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: posts.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: p.url,
          name: p.title,
        })),
      },
    },
    { preview: true },
  )
}

export function rssFeed(posts) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${feedTitle}</title><link>${archive}</link><description>Latest articles by ${esc(person.name)}</description>
<language>en</language><atom:link href="${site}feed.xml" rel="self" type="application/rss+xml"/>
${posts
  .map(
    (
      p,
    ) => `<item><title>${esc(p.title)}</title><link>${p.url}</link><guid isPermaLink="true">${p.url}</guid>
<pubDate>${new Date(p.date).toUTCString()}</pubDate>${p.topics.map((t) => `<category>${esc(t)}</category>`).join('')}
<description>${esc(p.description)}</description></item>`,
  )
  .join('\n')}
</channel></rss>`
}

export function sitemap(posts) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[site, archive, site + 'bookshelf/', ...posts.map((p) => p.url)].map((url) => `<url><loc>${url}</loc></url>`).join('\n')}
</urlset>`
}
