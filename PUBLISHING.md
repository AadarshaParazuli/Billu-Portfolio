# Publishing Insights & Thoughts

The [article archive](https://aadarshaparazuli.github.io/Billu-Portfolio/blog/) is generated from Markdown. You can publish directly in GitHub without installing anything.

## Publish a new article

1. Upload a landscape JPG, PNG or WebP to [assets/articles](https://github.com/AadarshaParazuli/Billu-Portfolio/tree/main/assets/articles) using **Add file → Upload files**. Commit to `main`. Use a short lowercase filename and no spaces. You can skip this step and omit `image` and `alt` to use the existing portrait.
2. Open [articles](https://github.com/AadarshaParazuli/Billu-Portfolio/tree/main/articles) and select **Add file → Create new file**. Name it with lowercase letters, numbers and hyphens, ending in `.md`. For example, `my-first-post.md` would appear at `https://aadarshaparazuli.github.io/Billu-Portfolio/blog/my-first-post/`. Keep the filename stable to preserve shared links.
3. Copy the following template. Replace the sample values and bracketed text, enter a valid date like `2026-12-17` and choose your categories. Keep the two lines of three dashes. Put your own Markdown below the second line.

```markdown
---
title: "Your article title"
description: "A short summary for the preview and search results."
date: "YYYY-MM-DD"
category: "Technology"
image: "assets/articles/your-image.webp"
alt: "A brief description of your image"
published: false
---

[Your opening paragraph]

## [Your section heading]

[Your article text]
```

4. When the article is ready, set `published: true` and select **Commit changes** to `main`. The date controls the order and the displayed publication date. It does not schedule publishing.
5. Follow [Publish portfolio](https://github.com/AadarshaParazuli/Billu-Portfolio/actions) until the build and deployment succeed. Open the archive and check the new article. If a check fails, the prior site stays live. Open the build log to find the filename and error, then correct the file and commit again.

**Privacy** — This repository is public. `published: false` keeps a draft off the website, search, RSS and sitemap. Committed files, images and history are still public on GitHub. Keep private drafts on your own computer.

## Categories

Choose from Financial markets, Investing, Entrepreneurship, Technology, Cryptocurrency, Economics, Geopolitics, Personal experiences, Financial literacy and Trading & Risk Management. For an article covering two subjects, use `category: "Technology / Financial markets"`. The archive filters, related articles, metadata and RSS feed will use both subjects.

Optional front matter such as `tags: [Trading, Position Sizing, Risk Management, Financial Markets]` adds searchable terms and sharing metadata. Tags matching a category also help readers filter and discover related posts.

## Include the position size calculator

Put this empty fenced block on its own lines where the calculator should appear. Use it once per article.

```position-size
```

Only articles with that block load the calculator. The fields are processed locally in the reader’s browser. Markdown tables scroll horizontally inside the article when necessary.

## Edit, remove or share

- Open the Markdown file and use the pencil icon to edit it. Commit the change to rebuild. Keep the same filename when correcting a title.
- To remove an article from the site, set `published: false` and commit. Old shared URLs for that page will stop working.
- The homepage shows the three latest articles. Reading time uses 220 words per minute. Related articles prioritize the same category, then recent posts.
- Use `##` and `###` for subheadings. The title already provides the first heading. Standard Markdown links, lists, quotes, code, emphasis and tables work. Raw HTML is displayed as text. For an inline image, use `![Image description](../../assets/articles/image.webp)`.
- Copy link, email and the system share sheet where available use the canonical address. [RSS](https://aadarshaparazuli.github.io/Billu-Portfolio/feed.xml) and the [sitemap](https://aadarshaparazuli.github.io/Billu-Portfolio/sitemap.xml) update at build time.
- If the public domain changes, edit `site` in `src/blog/articles.mjs` and keep its trailing slash. The project includes `robots.txt`, but crawlers read the policy from the host root, outside this project's `/Billu-Portfolio/` path.

## Optional local preview

Install Node.js 22, open a terminal in the project folder and run `npm ci --ignore-scripts` once. Run `npm run dev` and open [the local archive](http://127.0.0.1:4173/blog/). Set `published: true` locally to preview an article and refresh after saving. Run `npm test` to rebuild and validate before committing. The generated `dist` folder is for preview and deployment. Edit your Markdown in `articles`.
