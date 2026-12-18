# L Monsalve Services

Luis Monsalve's bilingual portfolio at [lmonsalveservices.com](https://lmonsalveservices.com/).
The root is English and [the Spanish page](https://lmonsalveservices.com/es/) has its own canonical URL.
Keep both HTML pages in sync and preserve links to `#work`, `#proof`, `#capabilities`, `#about` and `#contact`.
The `#it-services` section prepares an email with a selected service. Custom AI work links to NovAIFlow.

## Local preview

No build or installation is required. Serve the repository as the site root over HTTP, for example with
`python -m http.server 8080 --bind 127.0.0.1`. Opening the file directly will not load the modules.

- Run `node --test tests/portfolio.test.mjs tests/evidence.test.mjs` and `node --check main.js`.
- Open `#proof` in both languages. Check all five studies, the disclosure controls and the three fictional
  work order options with the keyboard. Both dimension formats should show the same sketch with distinct
  explanations. A description with no measurements should keep the instructions without drawing a frame.
- Visit both languages at phone and desktop sizes. Check keyboard navigation and Escape in the menu, both themes, three public projects and three IT services.
- Check each animation's pause control and reduced motion. Turn off JavaScript and verify that static artwork, all entries and email links remain available.

The scenes in `assets/motion/` use the canvas engine in `motor.mjs`.
Each renderer is loaded as it approaches the viewport. The static WebP illustrations, fonts and social image are served locally.
Font licenses are included in `assets/fonts/`. The voice visualization uses a synthetic signal and does not request microphone access.

GitHub Pages publishes the root of `main`. Keep the existing `CNAME` and `.nojekyll` files intact.

## Case study scope

Each article in `#proof` has its own static page at `/cases/<slug>/` or `/es/casos/<slug>/`.
The site also bundles these articles into the locale entry points. Share `/?case=<slug>` or
`/es/?caso=<slug>` to open a full article and its demo without requesting a new directory
from the CDN. With JavaScript disabled, the original links request the static pages, which
can encounter a browser challenge. Keep the site protection settings unchanged.
The pages embed the original WebP files from `assets/cases/` as data URLs, just like
the motion previews. This keeps the covers visible when independent image requests encounter a
browser challenge. When replacing a cover, update its source and both embedded copies. The evidence
tests compare the bytes for each case. Preserve the five section IDs and both language versions.

Run `node scripts/build-cases.mjs` then `node scripts/bundle-reader.mjs` to regenerate the ten
case pages and both locale entry points. Run `node --test tests/*.test.mjs`
to check the articles, local links and simulations. Edit the source files in `scripts/` first.
The demos use fictional data in the browser and make no external requests. The article, evidence,
language selector and next case are available without JavaScript.

Each measurement belongs to one comparison, audit or controlled check. Keep the population, event and
review step explicit when updating both locales. Matching a customer record to a company is separate
from applying payments to invoices. Keep examples fictional and source material private, including in
test files, page metadata, screenshots and repository history. Round public percentages and group volumes.
