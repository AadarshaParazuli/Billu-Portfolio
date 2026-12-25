// Shared media queries for the portfolio CSS and matchMedia calls. The build
// expands them to ordinary queries so static pages need no runtime polyfill.
const queries = {
  narrow: '(max-width: 26.875em)',
  phone: '(max-width: 35em)',
  mobile: '(max-width: 43.75em)',
  collection: '(max-width: 47.5em)',
  tablet: '(max-width: 56.25em)',
  laptop: '(max-width: 62.5em)',
  'gallery-pair': '(min-width: 37.5em)',
  'gallery-row': '(min-width: 75em)',
}

export function expandBreakpoints(source) {
  return source.replace(/\(--bp-([\w-]+)\)/g, (_, name) => {
    if (!queries[name]) throw new Error('Unknown portfolio breakpoint ' + name)
    return queries[name]
  })
}
