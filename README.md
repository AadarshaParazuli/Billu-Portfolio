# Aadarsha Upadhayaya · Billu / BillGates

[Website](https://aadarshaparazuli.github.io/Billu-Portfolio/) · [Insights & Thoughts](https://aadarshaparazuli.github.io/Billu-Portfolio/blog/) · [BILLU ARCADE](https://aadarshaparazuli.github.io/Billu-Portfolio/games/)

## Write an article

See the [Markdown publishing guide](PUBLISHING.md). Commits to main build and test the portfolio before GitHub Pages deploys the generated site. Only the contents of `dist` are deployed.

## Make changes

Edit the source and run `npm run build` from this folder. Changes under `dist` are generated and may be overwritten. To use only the finished website on another computer, copy the full `dist` folder.

### Replace the logo

Replace [assets/billu.svg](assets/billu.svg) with a standalone SVG. Keep `class="bill"` on the outer SVG, set a tight `viewBox` and omit fixed dimensions. Use `fill="currentColor"` for shapes that should switch between dark and light backgrounds. A path with `class="mark-accent"` uses the site’s lime. Use a trusted static SVG without scripts, external references or embedded styles. The build inlines this file into the loading screen, header, footer and arcade. The tab icon is [assets/favicon.svg](assets/favicon.svg). The loading screen also displays BILLGATES in [home.mjs](src/sections/home.mjs).

### Edit profiles and personal information

The `socials` list in [profile.mjs](src/content/profile.mjs) sets the order, displayed `handle` and destination `href`. Keep the existing IDs for icon selection. Leave a URL empty to disable it. The same list supplies the Person metadata. All six supplied profiles are active, with Discord second. The email address is `person.email`. Mail opens the visitor’s email app. The copy button selects the address for manual copying if clipboard access is blocked.

[journey.mjs](src/content/journey.mjs) holds milestones, education, the creative background and photo captions. The Experience selector reuses the original milestones. My Journey Education keeps the label “Early on” because its dates are unconfirmed. Design studies have only a supplied start year. [interests.mjs](src/content/interests.mjs) contains the business and market sections.

### Add a game

1. Make a folder such as `games/your-game/`. Use a unique lowercase ID with letters, numbers and hyphens. Put the working game export in that folder. Keep all relative asset paths. If a project requires its own build, export the playable static files first. Use `index.html` as the entry document or set another relative path in the manifest. The generated player reserves `play.html` at the root of the game folder.
2. Open the game locally and play a round. Capture a real gameplay frame, crop to 16:9 without stretching and save a WebP around 960 × 540 as `thumbnail.webp`. A replacement cover can use the same name. Each of the five current images comes from its supplied game. SKYBREAK uses a crop from portrait gameplay.
3. Duplicate an entry in [games.mjs](src/content/games.mjs). Set `id`, `title`, `genre`, `description`, `thumbnail`, `html`, `instructions`, `desktop`, `mobile`, `fullscreen` and `published`. The HTML and thumbnail paths are relative to the game's folder. Keep `published: false` until the export works. Array order sets the collection order. The first visible game is featured.
4. Set `published: true` to include the game in your local build. Run `npm test`, then `npm run preview` if no server is already running. Check the card, keyboard, touch support, sound, fullscreen and the return link. Set the flag back to false and rebuild if a problem remains. This setting controls inclusion in the static output and does not upload anything.
5. The player appears at `/games/your-game/play.html`. For a new file format, add the corresponding content type to [serve.mjs](scripts/serve.mjs) if needed. Use trusted games only. The same-origin iframe separates styles, input and audio while keeping local saves available. It is not a security sandbox. Give each game a unique local storage key.

## Playing

Select **WANNA PLAY SOME GAMES?** in the contact section, then choose **Play now**. The arcade list loads thumbnails only. The selected player creates one iframe and removes it when you leave. Use **How to play** for title-specific instructions. On phones it starts collapsed. Fullscreen has a small exit control at the top center. If a game itself takes over fullscreen, use its menu or the browser's fullscreen controls. When the native fullscreen API is unavailable the player can fill the tab.

| Game | Controls |
| --- | --- |
| Kathmandu Rush | Choose a route and press Race. Use WASD, Space and Shift or on-screen driving controls. Turn the phone sideways. |
| Street Run | Use the arrow keys or swipe. Press P to pause. |
| Orbit Rush | Press Space, click or tap as the ship crosses the bright arc. |
| Skybreak | Use the arrow keys or drag. Space or the EMP control activates the special move. The playfield stays vertical. |
| Market Rush 3D | Select a fictional market. Press Space to start or pause. Use B, S and H or the onscreen buttons. The round uses virtual cash. |

## Local development

Use Node.js 22. Run `npm ci --ignore-scripts` once in the folder containing `package.json`. The complete ZIP also includes a built `dist/index.html` that you can open directly. Use the local server to test games and browser features.

| Command | Result |
| --- | --- |
| `npm run dev` | Builds, watches source files and serves the result locally. Refresh the browser after editing. |
| `npm run build` | Generates the personal site, game shelf and individual players in `dist`. |
| `npm test` | Checks the build, scripts, images, quotes, metadata, social links, game configurations and player paths. |
| `npm run preview` | Serves the existing build at [127.0.0.1:4173](http://127.0.0.1:4173/). |

When a preview is already running on port 4173, use a second port for development. In PowerShell run `$env:PORT = '4175'` before the development command, then open [the development site](http://127.0.0.1:4175/). Press Ctrl+C to stop a server started in your terminal.

## Motion and assets

[10-portrait.js](src/motion/10-portrait.js) traces merging drops into matching SVG masks on `hero_01_professional` and `hero_02_clay`. Pointer travel and quick return visits expand the reveal up to a fixed limit. It shrinks at rest. Press and hold to reveal the full clay portrait until release. A short click or tap keeps the complete portrait visible until a second activation or Escape. The transparent black `hero_03_helmet` wireframe stays at 105.4% scale. Its independent 12-second cycle fades to 50% over 1.5 seconds, holds for 4 seconds, fades out over 1.5 seconds and stays clear for 5 seconds. It pauses offscreen. The personal philosophy quote follows scroll position in both directions. Reduced motion keeps the quote readable, hides the wireframe and preserves the full static clay reveal.

The site keeps native scrolling. [shared.js](src/shared.js) coordinates pointer updates, timing, page navigation and visibility. [15-interactions.js](src/motion/15-interactions.js) provides automatic desktop selection and tap controls. Use Tab to reach a category, then arrow keys, Home or End. With JavaScript off, native disclosure elements remain. [20-scroll.js](src/motion/20-scroll.js) coordinates headings, the timeline, images and quotations. Hovering over a photo scales the image to 1.043 within its frame. [60-interaction.css](src/styles/60-interaction.css) holds the motion styling.

The Billu wordmark and interactive portrait sit on warm ivory paper (`#F2F1E7`). The chapter backgrounds alternate between cream (`#E5E5D6`), deep olive (`#303426`) and forest (`#202419`). The lime accent (`#D4FC19`) marks the surname, the timeline position and key controls. Original contour drawings recur behind the portrait, in the gallery and at the close. Edit the palette in [00-base.css](src/styles/00-base.css).

The local typefaces are Anton, Mona Sans and Bodoni Moda. Their SIL Open Font License files are in [assets/fonts](assets/fonts).
