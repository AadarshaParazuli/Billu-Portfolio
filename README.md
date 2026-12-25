# Aadarsha Upadhayaya · Billu / BillGates

[Website](https://aadarshaparazuli.github.io/Billu-Portfolio/) · [Insights & Thoughts](https://aadarshaparazuli.github.io/Billu-Portfolio/blog/) · [BILLU ARCADE](https://aadarshaparazuli.github.io/Billu-Portfolio/games/)

## Deploy to Vercel

In [New Project](https://vercel.com/new), import the existing GitHub repository `AadarshaParazuli/Billu-Portfolio`. Keep the project root at the repository root and the production branch on `main`. Use the Other preset and keep the repository settings in [vercel.json](vercel.json). The build runs `npm test`, which builds the static pages and checks them before publishing `dist`.

The project reads [Vercel’s production domain](https://vercel.com/docs/environment-variables/system-environment-variables) at build time for canonical URLs, share links, RSS and the sitemap. Keep system environment variables enabled. To choose a specific canonical address, set `SITE_URL` to the full HTTPS base URL and redeploy. GitHub Pages keeps its project path when neither variable is set.

After import, check the homepage, a refreshed article URL, `/feed.xml`, `/bookshelf/` and `/games/`. If the form provider restricts domains, allow the new hostname there.

## Update What I’m Working On

Edit [src/content/priorities.mjs](src/content/priorities.mjs). Change `title` and `description` directly. Use a unique lowercase, hyphenated `id` for each new entry. Lower `order` values appear first. The visible rows are numbered automatically.

Add both `linkLabel` and `href` for a link within the site, using a relative destination such as `./bookshelf/` or `./games/`. Omit both for plain text. Remove an entry or set `visible: false` to hide it from the page. Keep private material out of the source, which is public on GitHub.

Run `npm test` to rebuild and check the site. Run `npm run preview` and visit [the priorities section](http://127.0.0.1:4173/#priorities) locally. Pushing to main publishes the site.

## Update My Bookshelf

Edit [src/content/books.json](src/content/books.json) and run `npm test` to rebuild both views. See [Bookshelf maintenance](BOOKSHELF.md) for status values, optional fields, cover sources and preview instructions.

## Write an article

See the [Markdown publishing guide](PUBLISHING.md). Commits to main build and test the portfolio before GitHub Pages deploys the generated site. Only the contents of `dist` are deployed.

## Make changes

Edit the source and run `npm run build` from this folder. Changes under `dist` are generated and may be overwritten. To use only the finished website on another computer, copy the full `dist` folder.

### Adjust typography and spacing

Edit the shared custom properties in [00-base.css](src/styles/00-base.css). The fluid sizes scale between 390px and 1440px at the default browser text size. Each size starts with a mobile value in rem, then adds one `--type-step` per pixel of growth. For example, `calc(2rem + 24 * var(--type-step))` grows from 32px to 56px.

Use `--body` for everyday text, `--reading` for article prose, `--heading` and `--subheading` for section titles, and `--control` for buttons. About Me and Life in Frames have their own display sizes. Adjust `--space` for section padding, `--block-gap` and `--item-gap` for internal spacing, and `--measure` for the maximum content width. Run `npm test` and check the result with `npm run preview`.

The `--s4` through `--s96` spacing values use rem units. Use `--grid-gap` between cards and `--gutter` at page edges.

The homepage hero and its navigation follow the published layout independently. [10-opening.css](src/styles/10-opening.css) sets their local `--cover-edge` and `--cover-gutter` values and navigation breakpoints. [20-hero.css](src/styles/20-hero.css) sets the name, title, portrait and controls. Keep the portrait square so the liquid mask, avatar and wireframe align.

Edit [breakpoints.mjs](src/breakpoints.mjs) to change shared media queries. The build expands a reference such as `(--bp-mobile)` in both CSS and JavaScript before it generates the cache keys. Preview the built files in `dist`. Check the hero on a short laptop, a tall monitor and a rotated phone after any sizing changes.

### Replace the logo

[billu.svg](assets/billu.svg) is the transparent lime logo used on the footer, loading screen, bookshelf and arcade. [billu-bg.svg](assets/billu-bg.svg) includes the forest background for the homepage header, blog, articles, RSS preview and favicon. [brand.mjs](src/brand.mjs) keeps the drawing intact and adjusts the space around it. The build generates `dist/assets/favicon.svg` and inlines the logo in each page that uses it.

The introductory mask follows the shape of the B. Its timing is in [10-opening.css](src/styles/10-opening.css). Open the homepage without a URL fragment in a fresh tab to preview the first visit. Returning visitors in the same tab, direct section links and reduced-motion visitors skip the introduction.

### Edit profiles and personal information

The `socials` list in [profile.mjs](src/content/profile.mjs) sets the order, displayed `handle` and destination `href`. Keep the existing IDs for icon selection. Leave a URL empty to disable it. The same list supplies the Person metadata. All six supplied profiles are active, with Discord second. The email address is `person.email`. The email button opens the shared contact form. The copy button selects the address for manual copying if clipboard access is blocked.

[journey.mjs](src/content/journey.mjs) holds milestones, education, the creative background and photo captions. The Experience selector reuses the original milestones. My Journey Education keeps the label “Early on” because its dates are unconfirmed. Design studies have only a supplied start year. [interests.mjs](src/content/interests.mjs) contains the business and market sections.

### Adjust a gallery photograph

Edit the `photographs` list in [journey.mjs](src/content/journey.mjs). Each entry keeps the source width and height. Its `{ x, y }` percentages set the crop and hover anchor inside a 4:5 frame. Use a smaller `y` to retain more sky or headroom, or a larger `x` to favor the right side of a landscape. For a wide group photo, use `{ x: 50, y: 50, fit: 'contain' }` to show the entire photograph. Run `npm test` to rebuild and check the site.

### Contact form and Web3Forms

The free **BILLU Portfolio Contact** form is configured for `parazulibillgates77@gmail.com`. The homepage, blog, RSS preview and arcade use [the same popup](src/contact/views.mjs). Every article uses its title as the initial subject. Visitors can edit it.

To change the form or recipient later, follow these steps.

1. Sign in to the [Web3Forms dashboard](https://app.web3forms.com/dashboard) using the receiving email address. Open **BILLU Portfolio Contact** or create a free form for the new recipient. Verify the address and use `https://aadarshaparazuli.github.io/Billu-Portfolio/` for the website URL.
2. Open the form’s setup page and copy the **Form Access Key**. This [public form ID](https://docs.web3forms.com/getting-started/faq) is visible in static HTML. Never put a password, one-time code, dashboard token or private API key here.
3. Edit the single `accessKey` constant in [src/contact/views.mjs](src/contact/views.mjs). For a new address, also edit `person.email` in [src/content/profile.mjs](src/content/profile.mjs). The form ID determines delivery. The profile address controls the visible text and copy button.
4. Commit to `main` and check **Publish portfolio** under GitHub Actions. For local builds, use `npm test` and then `npm run preview`. Submitting from a local preview also sends real mail.
5. Send one test through the deployed form. Confirm it arrived in the intended inbox and that replying uses the visitor’s email. Check spam and the dashboard if missing. Success means [the API](https://docs.web3forms.com/getting-started/api-reference) accepted the request. After an uncertain network result, check for delivery before retrying.

The form checks the fields, rejects a filled hidden bot field, blocks concurrent requests and checks the last successful submission for two minutes in the same tab. Where supported, only its fingerprint and timestamp go into session storage. Closing the dialog retains unsent fields on the current page. No email application, server code or GitHub secret is required.

### Add a game

1. Make a folder such as `games/your-game/`. Use a unique lowercase ID with letters, numbers and hyphens. Put the working game export in that folder. Keep all relative asset paths. If a project requires its own build, export the playable static files first. Use `index.html` as the entry document or set another relative path in the manifest. The generated player reserves `play.html` at the root of the game folder.
2. Open the game locally and play a round. Capture a real gameplay frame, crop to 16:9 without stretching and save a WebP around 960 × 540 as `thumbnail.webp`. A replacement cover can use the same name. Each cover comes from its supplied game. Most Wanted uses its original 1280 × 720 pursuit screenshot. SKYBREAK uses a crop from portrait gameplay.
3. Duplicate an entry in [games.mjs](src/content/games.mjs). Set `id`, `title`, `genre`, `description`, `thumbnail`, `html`, `instructions`, `desktop`, `mobile`, `fullscreen` and `published`. The HTML and thumbnail paths are relative to the game's folder. Keep `published: false` until the export works. Array order sets the collection order. The first visible game is featured.
4. Set `published: true` to include the game in your local build. Run `npm test`, then `npm run preview` if no server is already running. Check the card, keyboard, touch support, sound, fullscreen and the return link. Set the flag back to false and rebuild if a problem remains. This setting controls inclusion in the static output and does not upload anything.
5. The player appears at `/games/your-game/play.html`. For a new file format, add the corresponding content type to [serve.mjs](scripts/serve.mjs) if needed. Use trusted games only. The same-origin iframe separates styles, input and audio while keeping local saves available. It is not a security sandbox. Give each game a unique local storage key.

## Playing

Select **WANNA PLAY SOME GAMES?** in the contact section, then choose **Play now**. The arcade list loads thumbnails only. The selected player creates one iframe and removes it when you leave. Use **How to play** for title-specific instructions. On phones it starts collapsed. Fullscreen has a small exit control at the top center. If a game itself takes over fullscreen, use its menu or the browser's fullscreen controls. When the native fullscreen API is unavailable the player can fill the tab.

| Game | Controls |
| --- | --- |
| Most Wanted | Select Play and choose a mode. Use WASD or the arrow keys, Space to brake or drift, and Escape to pause. Touch controls are on screen. |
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

The Billu logo and interactive portrait sit on warm ivory paper (`#F2F1E7`). The chapter backgrounds alternate between cream (`#E5E5D6`), deep olive (`#303426`) and forest (`#202419`). The lime accent (`#D4FC19`) marks the surname, the timeline position and key controls. Original contour drawings recur behind the portrait, in the gallery and at the close. Edit the palette in [00-base.css](src/styles/00-base.css).

The local typefaces are Anton, Mona Sans and Bodoni Moda. Their SIL Open Font License files are in [assets/fonts](assets/fonts).
