# My Bookshelf

Edit [src/content/books.json](src/content/books.json). Both the homepage and the full collection are generated from this file. Keep private information out of it. All fields in the repository may be public.

## Update the list

1. When you finish The Psychology of Money, change its `status` from `Currently Reading` to `Completed`. Set another book to `Currently Reading` when you actually start it.
2. To add a book, copy an existing entry, give it a unique lowercase hyphenated `id`, and use the next integer `order`. Supply `title`, `author` and one of `Completed`, `Currently Reading`, or `To Read`. Keep order numbers consecutive starting at 1.
3. Optional fields are `category`, `isbn` (string), `progress` (0–100), `startDate`, `completionDate` (YYYY-MM-DD), `rating` (0–5), `notes` and `reflection`. Only add details you want visitors to see. Omit unknown fields. Dates, ratings, progress, notes, categories and reflections appear in the detail dialog.
4. For `cover`, use an edition-specific Open Library URL such as `https://covers.openlibrary.org/b/id/15256769-L.jpg` without query parameters. Verify the edition using its ISBN. The [Open Library cover guidelines](https://openlibrary.org/dev/docs/api/covers) request direct image links. If you have permission to host an image, place it in `assets/books/` and use a path such as `assets/books/title.webp`. A missing image displays a fallback and keeps the title and author visible.

The homepage features current reads, up to three completed books from the end of the completed list, and the first four queued books in reading order. Empty groups disappear. The full list always retains reading order. Completion is the number of completed books divided by the total, rounded to one decimal place as a percentage.

## Preview

From the project folder with Node 22, run `npm ci --ignore-scripts` once, then `npm test` and `npm run preview`. Visit [the homepage section](http://127.0.0.1:4173/#bookshelf) or [the full list](http://127.0.0.1:4173/bookshelf/). Rebuild with `npm test` after changes and refresh. Files in `dist/` are generated.

Review locally before pushing. The existing main branch workflow publishes automatically to GitHub Pages. The public route will be `/Billu-Portfolio/bookshelf/`. No database, private workspace, or API key is needed.
