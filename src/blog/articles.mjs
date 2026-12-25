import { existsSync, readFileSync, readdirSync } from 'node:fs'
import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'
import { calculator } from './calculator.mjs'

// Production links must be stable even in a Vercel preview or a local build.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
const base = new URL(process.env.SITE_URL || (productionHost
  ? 'https://' + productionHost
  : 'https://aadarshaparazuli.github.io/Billu-Portfolio/'))
if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash)
  throw Error('SITE_URL must be an HTTPS site address without credentials, query or fragment')
if (!base.pathname.endsWith('/')) base.pathname += '/'
export const site = base.href
export const categories = [
  'Financial markets',
  'Investing',
  'Entrepreneurship',
  'Technology',
  'Cryptocurrency',
  'Economics',
  'Geopolitics',
  'Personal experiences',
]
const allTopics = [...categories, 'Financial literacy', 'Trading & Risk Management']
export const cover = 'assets/img/hero_01_professional-1254.webp'
const markdown = new MarkdownIt({ html: false })
markdown.renderer.rules.table_open = () =>
  '<div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable data table"><table>\n'
markdown.renderer.rules.table_close = () => '</table></div>\n'
const renderFence = markdown.renderer.rules.fence
markdown.renderer.rules.fence = (tokens, i, ...rest) =>
  tokens[i].info.trim() === 'position-size' ? calculator : renderFence(tokens, i, ...rest)
const formatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })

function article(file) {
  const raw = readFileSync('articles/' + file, 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
  const parts = raw.match(/^---\n([\s\S]*?)\n---\s*\n([\s\S]*)$/)
  if (!parts) throw Error('Expected YAML between two --- lines, followed by article text')
  const data = parse(parts[1], { maxAliasCount: 0 })
  // Publication requires an explicit boolean. Drafts never enter HTML, search or feeds.
  if (data?.published !== true) return null
  const slug = file.slice(0, -3)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw Error('Use a lowercase, hyphenated filename')
  for (const key of ['title', 'description', 'date', 'category']) {
    if (typeof data[key] !== 'string' || !data[key].trim()) throw Error('Missing ' + key)
  }
  const { title, description, date, image = cover, alt = '' } = data
  const topics = [
    ...new Set(
      data.category.split('/').map((part) => {
        const label = allTopics.find((name) => name.toLowerCase() === part.trim().toLowerCase())
        if (!label) throw Error('Unknown category. Choose ' + allTopics.join(', '))
        return label
      }),
    ),
  ]
  const category = topics.join(' / ')
  const tags = data.tags ?? []
  if (!Array.isArray(tags) || tags.some(tag => typeof tag !== 'string' || !tag.trim()))
    throw Error('Tags must be a list of nonempty names')
  const filters = [...new Set([...topics, ...allTopics.filter(topic =>
    tags.some(tag => tag.toLowerCase() === topic.toLowerCase()))])]
  if (
    !/^\d{4}-\d\d-\d\d$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    throw Error('Enter a valid YYYY-MM-DD date')
  if (
    !/^assets\/(?:articles|img)\/[\w-]+\.(?:webp|jpe?g|png)$/i.test(image) ||
    !existsSync(image)
  )
    throw Error('Missing or invalid article image ' + image)
  if (typeof alt !== 'string') throw Error('Image alt text must be a string')
  const tokens = markdown.parse(parts[2], {})
  const widgets = tokens.filter(t => t.type === 'fence' && t.info.trim() === 'position-size')
  if (widgets.length > 1 || widgets[0]?.content.trim())
    throw Error('Use a single empty position-size code block')
  if (tokens.some((t) => t.tag === 'h1'))
    throw Error('The title is already the H1. Start sections with ##')
  const text = tokens
    .filter((t) => t.type === 'inline' || t.type === 'fence')
    .map((t) => t.content)
    .join(' ')
    .trim()
  if (!text) throw Error('Article text is empty')
  const html = markdown.renderer.render(tokens, markdown.options, {})
  const words = text.split(/\s+/u).length
  const minutes = Math.max(1, Math.ceil(words / 220))
  return {
    slug,
    title,
    description,
    date,
    category,
    topics,
    filters,
    tags,
    hasCalculator: widgets.length === 1,
    image,
    alt,
    html,
    text,
    minutes,
    words,
    displayDate: formatter.format(new Date(date)),
    url: site + 'blog/' + slug + '/',
  }
}

export function readArticles() {
  const posts = []
  for (const file of readdirSync('articles').filter((file) => file.endsWith('.md'))) {
    try {
      const post = article(file)
      if (post) posts.push(post)
    } catch (err) {
      throw Error('articles/' + file + ' — ' + err.message)
    }
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}
