import { readFileSync } from 'node:fs'

// Keep the 1080px exports intact. The different square viewports trim only
// the space around the drawing, without stretching or recoloring its path.
const artwork = (name) => {
  const svg = readFileSync(new URL('../assets/' + name, import.meta.url), 'utf8')
  return svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>')).trim()
}
const clear = artwork('billu.svg')
const backed = artwork('billu-bg.svg')
const logo = (drawing, box) =>
  `<svg class="site-mark" aria-hidden="true" width="48" height="48" viewBox="${box}" fill="none">${drawing}</svg>`

export const mark = logo(clear, '268 268 544 544')
export const framedMark = logo(backed, '224 224 632 632')
export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="268 268 544 544" fill="none">${backed}</svg>`
export const faviconLink = (base) =>
  `<link rel="icon" type="image/svg+xml" href="${base}assets/favicon.svg?v=2">`

// The three invisible brush strokes follow the stem and the two bowls.
// A final solid mask guarantees a clean, complete silhouette at rest.
export const introMark = `<svg class="intro-brand" aria-hidden="true" viewBox="300 300 480 480" fill="none">
  <defs>
    <mask id="billu-reveal" maskUnits="userSpaceOnUse" x="300" y="300" width="480" height="480">
      <g stroke="white" stroke-linecap="round">
        <path class="stem" pathLength="1" stroke-width="110" d="M385 825 C451 693 472 513 456 364"/>
        <path class="upper" pathLength="1" stroke-width="160" d="M386 402 C534 352 683 362 669 422 C658 503 516 565 312 520"/>
        <path class="lower" pathLength="1" stroke-width="143" d="M572 519 C764 594 691 747 355 673"/>
      </g>
      <rect x="300" y="300" width="480" height="480" fill="white"/>
    </mask>
  </defs>
  <g mask="url(#billu-reveal)">${clear}</g>
</svg>`
