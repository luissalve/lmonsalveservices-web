# L Monsalve Services

Luis Monsalve's bilingual portfolio at [lmonsalveservices.com](https://lmonsalveservices.com/).
The root is English and [the Spanish page](https://lmonsalveservices.com/es/) has its own canonical URL.
Keep both HTML pages in sync and preserve links to `#work`, `#proof`, `#capabilities`, `#about` and `#contact`.
The `#it-services` section prepares an email with a selected service. Custom AI work links to NovAIFlow.

## Local preview

No build or installation is required. Serve the repository as the site root over HTTP, for example with
`python -m http.server 8080 --bind 127.0.0.1`. Opening the file directly will not load the modules.

- Run `node --test tests/portfolio.test.mjs` and `node --check main.js`.
- Visit both languages at phone and desktop sizes. Check keyboard navigation and Escape in the menu, both themes, three public projects and three IT services.
- Check each animation's pause control and reduced motion. Turn off JavaScript and verify that static artwork, all entries and email links remain available.

The scenes in `assets/motion/` use the canvas engine in `motor.mjs`.
Each renderer is loaded as it approaches the viewport. The static WebP illustrations, fonts and social image are served locally.
Font licenses are included in `assets/fonts/`. The voice visualization uses a synthetic signal and does not request microphone access.

GitHub Pages publishes the root of `main`. Keep the existing `CNAME` and `.nojekyll` files intact.
