# CodeKitab Resume Builder (resume.codekitab.com)

Free ATS-friendly resume builder for students. Resumes are made and saved in the visitor's browser; nothing is uploaded and there is no database. The server only sends pages and the live book list from the Shopify store.

## Run locally
    npm install
    npm run dev      # http://localhost:3090
    npm test         # reads every sample back out of its PDF and Word file and checks the text and order

## How it fits together
- `shared/model.js`: data shape, templates, and `buildBlocks`, the one list the preview, PDF, Word file, checklist and job match all use
- `shared/layout.js`: places words on A4 with exact font widths (`shared/metrics.js`), so the preview and PDF match
- `src/pdf.js`, `src/docx.js`: file writers, loaded only when someone downloads
- `shared/check.js`: checklist rules. `shared/skills.js`: known skills and which book teaches each
- `shared/samples.js`, `shared/pages.js`: first seven profiles. `shared/profiles-more.js`: the other 15, sample and page copy together; add new profiles there
- `data/books-seed.json`: books shown if the store cannot be reached
- `scripts/build-fonts.py`: rebuilds the font files and widths. `scripts/og.html`: source of the share image

New books appear by themselves within an hour. To suggest a new book for a skill, add its title words to `BOOK` in `shared/skills.js`.

## Deploy
Coolify project from this repo, Docker Compose, domain `https://resume.codekitab.com` on service `web` port 3000. DNS: A record `resume` to the VPS. Push to `main`, then Redeploy. To roll back, redeploy the previous commit.

## Search pages
Sample pages come from `shared/pages.js` and `shared/profiles-more.js`, guides from `shared/guides.js`. Both go into `/sitemap.xml` by themselves. Change `UPDATED` in `shared/guides.js` when page text changes.

## Numbers
`/stats` shows anonymous daily totals (downloads, designs, samples, book clicks). It asks for a password: set `STATS_KEY` in Coolify and leave the user name as anything. Only event names from a fixed list are stored, in the `stats` volume. Locally, copy `.env.example` to `.env`.

Interview questions are in `shared/questions.js`.

Fonts: Tinos, Arimo and Carlito (open licences, same widths as Times New Roman, Arial and Calibri).
