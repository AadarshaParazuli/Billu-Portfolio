import { readFileSync } from 'node:fs'
export const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const pad = (n) => String(n).padStart(2, '0')
// Inline the same mark in the loader, navigation, footer and arcade.
const brandAsset = (file) =>
  readFileSync(new URL('../assets/' + file, import.meta.url), 'utf8')
    .trim()
    .replace('fill="#25291E"', 'fill="currentColor"')
export const mark = `<span class="bill">${brandAsset('symbol.svg')}${brandAsset('billu.svg')}</span>`
export const shapes = {
  up: '<path d="M12 21V3M4 11l8-8 8 8"/>',
  down: '<path d="M12 3v18m8-8-8 8-8-8"/>',
  out: '<path d="M4 20 20 4M5 4h15v15"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.8" ry="10"/><path d="M2 12h20M4 6.5q8 3 16 0M4 17.5q8-3 16 0"/>',
  cursor: '<path d="m3 2 6 18 3-7 7-3Z" fill="none"/><path d="m12 13 8 8"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
  check: '<path d="m3 12 6 6L21 6"/>',
  plus: '<path d="M3 12h18M12 3v18"/>',
  discord:
    '<path d="M5 5 9 3.6l1 2a14 14 0 0 1 4 0l1-2L19 5q3 4 3 12l-5 3-1.5-2.5a12 12 0 0 1-7 0L7 20l-5-3Q2 10 5 5Z"/><circle cx="8.5" cy="12" r="1.3"/><circle cx="15.5" cy="12" r="1.3"/><path d="M6 16q6 4 12 0"/>',
  game: '<path d="M7 5h10q3 0 4 5l1 6q0 5-4 3l-4-4h-4l-4 4q-4 2-4-3l1-6q1-5 4-5Z"/><path d="M5.5 10h5M8 7.5v5M15 11h1M18 9h1"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  instagram:
    '<rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="5"/><circle cx="18" cy="6" r=".55" fill="currentColor"/>',
  x: '<path d="M3 3h5l13 18h-5zM21 3l-7 8M10 14l-7 7"/>',
  tiktok: '<path d="M12 3h4q0 4 5 5v4q-3 0-5-2v6a6.5 6.5 0 1 1-7-6.5v4a2.5 2.5 0 1 0 3 2.5Z"/>',
  github:
    '<path d="M9 21.5a10 10 0 1 1 6 0v-3q0-1-.9-2c5-.4 6-5 3.8-8 .3-.8.3-2 0-3q-1.5 0-3.5 1.3a10 10 0 0 0-5 0Q8 5.5 6 5.5q-.5 1.5 0 3c-2.2 3-1.2 7.6 3.8 8-.5.45-.8 1-.8 2ZM9 19.5Q6 20 5 17"/>',
  youtube:
    '<rect x="1.5" y="4.7" width="21" height="14.6" rx="4"/><path d="m10 9 5 3-5 3Z" fill="currentColor"/>',
}
export const icon = (id) =>
  `<svg class="icon ${id}" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${shapes[id]}</svg>`
export const slash = '<i class="slashes" aria-hidden="true"></i>'
export const label = (name) => `<div class="kicker" data-in>${slash}${esc(name)}</div>`
export const index = (n, name) =>
  `<div class="chapter" data-in><span>${pad(n)}</span><i></i>${esc(name)}</div>`
export const para = (text) => `<p data-in>${esc(text)}</p>`
const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / (n - 1), i)).join('')
// Three hand-drawn ridgelines with interpolated contours. The larger gaps
// leave quiet areas for the headline and the center of the face.
export function currents() {
  const layers = [
    [
      'M-90 490 C40 545 20 735 215 787 S365 918 515 935 S660 845 785 880 S922 986 935 1100',
      'M-90 745 C60 760 -50 885 125 903 S245 1105 426 1097 S642 978 716 1005 S821 1075 851 1195',
      8,
    ],
    [
      'M-160 149 C140 148 204 254 347 181 S399 3 570 12 S788 124 969 -130',
      'M-160 -7 C85 -49 203 131 265 75 S319 -98 529 -98 S812 -25 800 -160',
      6,
    ],
    [
      'M724 -108 C735 78 987 18 922 227 S1033 506 824 591 S570 854 788 1012',
      'M1204 -108 C1215 145 1635 84 1574 263 S1830 459 1627 583 S1311 853 1623 1077',
      15,
    ],
  ]
  const lines = layers
    .map(([start, end, n]) => {
      const points = end.match(/-?\d+/g).map(Number)
      return series(n, (t) => {
        let i = 0
        const u = t + 0.024 * Math.sin(t * 12)
        const path = start.replace(/-?\d+/g, (v) =>
          Math.round((1 - u) * Number(v) + u * points[i++]),
        )
        return `<path d="${path}"/>`
      })
    })
    .join('')
  return `<svg class="currents" aria-hidden="true" viewBox="0 0 1600 960" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.25">${lines}</svg>`
}

export function sculpture(type) {
  const lines =
    type === 'venture'
      ? series(
          18,
          (t, i) =>
            `<path transform="rotate(${i * 1.65}) scale(${0.1 + t * 0.89})" d="M-290 0 C-324 -102 -198 -101 -155 -225 S72 -322 143 -262 S172 -124 245 -55 S297 150 211 178 S132 293 24 298 S-96 235 -170 219 S-251 106 -290 0Z"/>`,
        )
      : series(
          25,
          (_, i) =>
            `<ellipse rx="${296 - i * 2.3}" ry="${102 + i * 2.5}" transform="rotate(${i * 7.1})"/>`,
        )
  return `<svg class="sculpture ${type}" data-turn aria-hidden="true" viewBox="-360 -360 720 720" stroke="currentColor" fill="none" stroke-width="1.65"><g>${lines}</g></svg>`
}
