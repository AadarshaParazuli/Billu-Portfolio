import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  cpSync,
  existsSync,
  readdirSync,
  rmSync,
  realpathSync,
} from 'node:fs'
import { resolve, sep } from 'node:path'
import { collection, player } from '../src/arcade/views.mjs'
import { games } from '../src/content/games.mjs'

export function buildArcade() {
  const published = games.filter((g) => g.published)
  const known = new Set()
  const target = resolve('dist/games')
  for (const game of published) {
    if (!/^[a-z0-9-]+$/.test(game.id) || known.has(game.id))
      throw Error('Invalid or duplicate ID ' + game.id)
    known.add(game.id)
    const source = resolve('games', game.id)
    for (const file of [game.html, game.thumbnail]) {
      if (
        !file ||
        !resolve(source, file).startsWith(source + sep) ||
        !existsSync(resolve(source, file))
      )
        throw Error('Missing game asset ' + game.id + '/' + file)
    }
    if (existsSync(resolve(source, 'play.html')))
      throw Error('play.html is reserved for the player')
  }
  // dist/games is generated. Never follow links outside this project's build directory.
  if (existsSync(target)) {
    if (realpathSync(target) !== resolve(realpathSync('.'), 'dist', 'games'))
      throw Error('Unexpected output location')
    for (const d of readdirSync(target, { withFileTypes: true })) {
      if (d.isDirectory() && /^[a-z0-9-]+$/.test(d.name) && !known.has(d.name)) {
        const path = resolve(target, d.name)
        if (
          realpathSync(path) === path &&
          path.startsWith(target + sep) &&
          existsSync(resolve(path, 'play.html'))
        )
          rmSync(path, { recursive: true })
      }
    }
  }
  mkdirSync(target, { recursive: true })
  for (const game of published) {
    const folder = resolve(target, game.id)
    cpSync(resolve('games', game.id), folder, { recursive: true })
    writeFileSync(resolve(folder, 'play.html'), player(game))
  }
  writeFileSync('dist/games/index.html', collection(published))
  writeFileSync(
    'dist/arcade.css',
    ['styles/00-base.css', 'arcade/arcade.css', 'styles/99-motion.css']
      .map((path) => readFileSync('src/' + path, 'utf8'))
      .join('\n'),
  )
  cpSync('src/arcade/arcade.js', 'dist/arcade.js')
}
