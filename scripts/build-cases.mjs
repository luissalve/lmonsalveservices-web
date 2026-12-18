import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cases, stories } from './case-copy.mjs';
import { experiment, initExperiment, experimentStyles } from './experiments.mjs';
import { formatSize, compareShipment, initDrawing, drawing, initFreight, freight } from './workshop.mjs';

const repo = new URL('../', import.meta.url);
const nova = existsSync(new URL('src/index.html', repo));
const out = nova ? new URL('src/', repo) : repo;
const origin = nova ? 'https://novaiflow.com' : 'https://lmonsalveservices.com';
const brand = nova ? 'NovAIFlow' : 'L Monsalve Services';
const key = nova ? 'nf-theme' : 'lm-theme';
const css = readFileSync(new URL('case-design.css', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const pathFor = (es, slug) => (es ? '/es/casos/' : '/cases/') + slug + '/';
const code = fn => fn.toString().replaceAll('\r\n','\n');

function logo() {
  if (!nova) return '<span aria-hidden="true">LM</span><b>L Monsalve Services</b>';
  return ['light','dark'].map(t =>
    '<img class="on-' + t + '" src="/assets/brand/novaiflow-modular-horizontal-' + t + '.svg" width="160" height="40" alt="">'
  ).join('');
}

function interactive(slug, es) {
  if (slug === 'manufacturing') return {html:drawing(es),script:`(${code(initDrawing)})(root, ${es}, ${code(formatSize)});`};
  if (slug === 'freight') return {html:freight(es),script:`(${code(initFreight)})(root, ${es}, ${code(compareShipment)});`};
  return {html:experiment(slug,es),script:`(${code(initExperiment)})(root, '${slug}', ${es});`};
}

function render(slug, es) {
  const lang = es ? 'es' : 'en';
  const home = es ? '/es/' : '/';
  const back = home + (nova ? '#case-studies' : '#proof');
  const copy = stories(es,nova);
  const story = copy[slug];
  const url = origin + pathFor(es,slug);
  const next = cases[(cases.indexOf(slug)+1)%cases.length];
  const image = '/assets/cases/' + slug + '.webp';
  const source = nova ? image : 'data:image/webp;base64,' + readFileSync(new URL(image.slice(1),out)).toString('base64');
  const demo = interactive(slug,es);
  const title = story.title + ' · ' + brand;
  const section = es ? 'Casos de estudio' : 'Case studies';
  const alternate = es ? 'Switch to English' : 'Cambiar a español';
  const theme = es ? 'Tema oscuro' : 'Dark theme';
  const check = es ? (nova ? 'Cómo lo verificamos' : 'Cómo lo comprobé') : (nova ? 'How we verified it' : 'How I checked it');
  const decision = es ? (nova ? 'Qué cambiamos' : 'La decisión técnica') : (nova ? 'What we changed' : 'The engineering decision');
  const notice = es ? 'Simulación con datos ficticios. Todo ocurre en tu navegador.' : 'Simulation with fictional data. Everything runs in your browser.';
  const fonts = nova ? `<link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <!-- impeccable-disable-next-line overused-font -- The Modular brand requires Space Grotesk and Inter under ADR-0010. -->
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&amp;family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;500&amp;display=swap">` :
    '<link rel="preload" href="/assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>';
  return `<!doctype html>
<html lang="${lang}" data-theme="${nova ? 'light' : 'dark'}" class="${nova ? 'nova' : 'lm'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${story.lead}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${origin + pathFor(false,slug)}">
  <link rel="alternate" hreflang="es" href="${origin + pathFor(true,slug)}">
  <link rel="alternate" hreflang="x-default" href="${origin + pathFor(false,slug)}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${story.lead}">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="${brand}">
  <meta property="og:image" content="${origin + image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <script>
    try {
      const savedTheme = localStorage.getItem('${key}');
      if (savedTheme === 'light' || savedTheme === 'dark') document.documentElement.dataset.theme = savedTheme;
      ${nova ? "else if (matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.theme = 'dark';" : ''}
    } catch { /* Keep the site default when storage is disabled. */ }
  </script>
  ${fonts}
  <link rel="stylesheet" href="/styles.css">
  <style>
${css}
${['manufacturing','freight'].includes(slug) ? '' : experimentStyles}
  </style>
</head>
<body>
  <a class="jump" href="#main">${es ? 'Saltar al contenido' : 'Skip to content'}</a>
  <header class="case-top frame">
    <a class="signature" href="${home}" aria-label="${brand}">${logo()}</a>
    <a id="language" href="${pathFor(!es,slug)}" hreflang="${es ? 'en' : 'es'}" lang="${es ? 'en' : 'es'}" aria-label="${alternate}">${es ? 'EN' : 'ES'}</a>
    <button type="button" id="theme" aria-label="${theme}" title="${theme}" hidden>
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
        <g class="on-dark"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></g>
        <path class="on-light" d="M20.8 14.3A9 9 0 0 1 9.7 3.2 9 9 0 1 0 20.8 14.3Z"/>
      </svg>
    </button>
  </header>
  <main id="main" tabindex="-1" class="frame">
    <a id="all-cases" href="${back}"><span aria-hidden="true">←</span> ${section}</a>
    <article>
      <div class="opening">
        <div class="headline">
          <h1>${story.title}</h1>
          <p>${story.lead}</p>
          <a class="go" href="#demo">${es ? 'Probar la demo' : 'Try the demo'} <span aria-hidden="true">↓</span></a>
        </div>
        <figure class="cover"><img src="${source}" alt="${story.title}" width="860" height="450" fetchpriority="high"></figure>
      </div>
      <section class="stage" id="demo" aria-labelledby="demo-title" tabindex="-1">
        <div class="stage-head">
          <div><h2 id="demo-title">${story.demo}</h2><p class="note">${notice}</p></div>
          <button id="reset" type="button" hidden><span aria-hidden="true">↺</span> ${es ? 'Reiniciar' : 'Reset'}</button>
        </div>
        <noscript><p>${es ? 'Activa JavaScript para interactuar. El caso completo está disponible abajo.' : 'Enable JavaScript to try the demo. Read the full case below.'}</p></noscript>
        <div class="lab" id="lab" hidden>${demo.html}</div>
      </section>
      <div class="analysis">
        <section><h2>${decision}</h2><p>${story.decision}</p></section>
        <section><h2>${check}</h2><p>${story.evidence}</p><p class="scope">${story.limit}</p></section>
      </div>
    </article>
    <nav class="turn" aria-label="${section}">
      <a href="${back}">← ${section}</a>
      <a id="next-case" href="${pathFor(es,next)}"><span>${es ? 'Siguiente caso' : 'Next case'} →</span><strong>${copy[next].title}</strong></a>
    </nav>
  </main>
  <script>
    (() => {
      const theme = document.querySelector('#theme');
      const page = document.documentElement;
      function updateTheme() {
        theme.setAttribute('aria-pressed', String(page.dataset.theme === 'dark'));
      }
      theme.hidden = false;
      theme.addEventListener('click', () => {
        page.dataset.theme = page.dataset.theme === 'dark' ? 'light' : 'dark';
        updateTheme();
        try { localStorage.setItem('${key}', page.dataset.theme); } catch { /* Optional preference. */ }
      });
      updateTheme();
      const reset = document.querySelector('#reset');
      const original = document.querySelector('#lab').cloneNode(true);
      function mount() {
        const root = original.cloneNode(true);
        document.querySelector('#lab').replaceWith(root);
        ${demo.script}
        root.hidden = false;
      }
      mount();
      reset.hidden = false;
      reset.addEventListener('click', mount);
    })();
  </script>
</body>
</html>
`.replace(/[ \t]+$/gm,'');
}

for (const es of [false, true]) {
  for (const slug of cases) {
    const folder = new URL(pathFor(es,slug).slice(1),out);
    mkdirSync(folder,{recursive:true});
    writeFileSync(new URL('index.html',folder),render(slug,es));
  }
}
