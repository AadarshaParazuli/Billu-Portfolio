import { contactAssets, contactButton, contactDialog } from '../contact/views.mjs'
import { esc, icon, mark, pad, slash } from '../components.mjs'
const arrowBack =
  '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 12H2m9-9-9 9 9 9"/></svg>'
const play =
  '<svg class="icon" aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M4 2 18 10 4 18Z"/></svg>'
// A tiny pixel portrait with swept hair and dark glasses for the arcade masthead.
const pixels = [
  '         xxxx      ',
  '     xxxxx xxxxx   ',
  '   xxxx   xxxxxxx  ',
  '  xxx  xxxxxxxxxx  ',
  '  x  xxxxxxxxxxxxx ',
  ' xx xxxxxxxxxxxxxx ',
  ' xxxxxxxx   xxxxxx ',
  ' xxxx  xxxxxxx  xx ',
  ' xxx xxxxxxxxxx xx ',
  ' xx             xx ',
  ' x  xx   x  xx   x ',
  ' xx              x ',
  '  x      x      xx ',
  '  xx    xxx    xx  ',
  '   xxxxxxxxxxxxx   ',
  '   xxxx     xxxx   ',
  '    xxxxxxxxxxx    ',
  '     xxxxxxxxx     ',
  '        xxxx       ',
]
const portrait =
  '<svg class="pixel" aria-hidden="true" viewBox="0 0 24 23" fill="currentColor" shape-rendering="crispEdges"><g transform="translate(2 2)">' +
  pixels
    .map((row, y) =>
      Array.from(row, (ch, x) =>
        ch === 'x' ? '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02"/>' : '',
      ).join(''),
    )
    .join('') +
  '</g><path fill="var(--paper)" d="M5 12h2v1H5zM13 12h2v1h-2z"/></svg>'
function page(path, title, mode, body) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="theme-color" content="#202419">
<link rel="icon" href="${path}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${path}assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${path}arcade.css">
${contactAssets(path)}
<script defer src="${path}shared.js"></script>
<script defer src="${path}arcade.js"></script>
</head>
<body class="${mode}">
${body}
${contactDialog()}
</body>
</html>`
}
function card(game, i) {
  const name = esc(game.title)
  const title = i === 0 ? name.replace(' ', '<br> ') : name
  return `<article class="game${i === 0 ? ' feature' : ''}">
 <a href="./${game.id}/play.html" aria-label="Play now · ${name}" data-page>
  <div class="cover">
   <img width="960" height="540" src="./${game.id}/${esc(game.thumbnail)}" alt="${name} gameplay" decoding="async" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>
   <div class="start-disc">${play}</div>
  </div>
  <div class="game-info">
   <div class="game-meta"><span>${pad(i + 1)}</span> <i></i> ${esc(game.genre)}</div>
   <h2>${title}</h2>
   <p>${esc(game.description)}</p>
   <span class="launch">${play} Play now ${icon('out')}</span>
  </div>
 </a>
 </article>`
}
export function collection(list) {
  return page(
    '../',
    'Billu Arcade — Games by Aadarsha Upadhayaya',
    'arcade',
    `
 <header class="arc-bar">
  <a href="../index.html#home" aria-label="Billu home" data-page>${mark}</a>
  <a href="../index.html#home" class="back" data-page data-magnet>${arrowBack} Back to home</a>
 </header>
 <main>
  <div class="marquee">
   <div>
    <h1><span>Billu</span> <span>Arcade</span></h1>
    <p>I built these games for the browser. Pick one and play.</p>
   </div>
   <div class="sprite">${portrait}<i></i><i></i><i></i></div>
  </div>
  <section aria-label="Game collection" class="rack">
    ${list.map(card).join('')}
  </section>
 </main>
 <footer><span>Games by Aadarsha Upadhayaya</span>${contactButton('back')}<a class="back" data-page href="../index.html#home">${arrowBack} Back to home</a></footer>`,
  )
}
export function player(game) {
  const title = esc(game.title)
  return page(
    '../../',
    game.title + ' — Billu Arcade',
    'player',
    `
 <header class="game-bar">
  <a class="back" href="../index.html" aria-label="Back to arcade" data-page>${arrowBack}<span><b>Back to </b>arcade</span></a>
  <h1>${title}</h1>
  <button type="button" class="expand" ${game.fullscreen ? '' : 'hidden'} aria-label="Fullscreen">${icon('expand')} <span>Fullscreen</span></button>
 </header>
 <main>
  <div class="stage" data-game="./${esc(game.html)}" data-title="${title}">
   <button type="button" class="shrink" title="Exit fullscreen" aria-label="Leave fullscreen">${icon('expand')}</button>
   <div class="load" role="status"><span class="kicker">${slash} Loading ${title}</span></div>
   <div class="problem" hidden role="alert"><h2>Game unavailable</h2><p>Check that the game folder is intact and try again.</p><a href="./play.html">Retry</a> · <a href="../index.html">Back to arcade</a></div>
   <noscript><a href="./${esc(game.html)}">Open the game directly</a></noscript>
  </div>
  <details class="help" open>
    <summary>How to play ${icon('plus')}</summary>
    <p>${esc(game.instructions)} ${game.mobile ? '' : 'Use a desktop keyboard.'}${game.desktop ? '' : 'Use a touchscreen.'} ${contactButton('help-contact')}</p>
  </details>
 </main>`,
  )
}
