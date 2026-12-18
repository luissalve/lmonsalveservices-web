// Publish direct permalinks on the existing locale entry points as well as the static pages.
// Each template reuses its matching home cover, keeping a single copy of the artwork.
import { readFileSync, writeFileSync } from 'node:fs';
import { cases, stories } from './case-copy.mjs';
import { experimentStyles } from './experiments.mjs';

const base = new URL('../',import.meta.url);
const read = file => readFileSync(new URL(file,base),'utf8').replaceAll('\r\n','\n');
const path = es => es ? '/es/?caso=' : '/?case=';
const directory = es => es ? 'es/casos/' : 'cases/';
const marker = '<!-- case-reader:start -->';
const end = '<!-- case-reader:end -->';

function buildReader(es) {
  const file = es ? 'es/index.html' : 'index.html';
  const text = stories(es,false);
  const home = read(file)
    .replace(/    <!-- case-reader:start -->[\s\S]*?<!-- case-reader:end -->\n/, '')
    .replace('<script type="module" src="/main.js"></script>',
      '<script type="module">if (!document.documentElement.classList.contains("lm")) await import("/main.js");</script>');
  const templates = [];
  const casesByName = [];
  for (const slug of cases) {
    const article = read(directory(es) + slug + '/index.html');
    const parts = article.match(/<body>\n([\s\S]+?)\n  <script>\n([\s\S]+?)\n  <\/script>\n<\/body>/);
    if (!parts) throw new Error('Unknown article structure: ' + slug);
    const markup = parts[1]
      .replace(/<figure class="cover"><img src="data:image\/webp;base64,[^"]+"[^>]+>/,
        '<figure class="cover" data-cover="' + slug + '">')
      .replace(/href="\/cases\/([a-z]+)\/"/g, 'href="/?case=$1"')
      .replace(/href="\/es\/casos\/([a-z]+)\/"/g, 'href="/es/?caso=$1"');
    if (!markup.includes('data-cover="' + slug + '"')) throw new Error('Missing artwork ' + slug);
    templates.push('<template data-case="' + slug + '">' + markup + '</template>');
    casesByName.push('case "' + slug + '": {\n' + parts[2] + '\n      break;\n    }');
  }
  const config = Object.fromEntries(cases.map(slug => [slug, text[slug].lead]));
  const reader = `    ${marker}
    <template id="case-skin"><style>
${read('scripts/case-design.css')}
${experimentStyles}
    </style></template>
    ${templates.join('\n    ')}
    <script>
    (() => {
      const links = Array.from(document.querySelectorAll('#proof .case-cover'));
      const variants = Array.from(document.querySelectorAll('template[data-case]'));
      for (const link of links) link.href = '${path(es)}' + link.closest('article').id;
      const requested = new URLSearchParams(location.search).get('${es?'caso':'case'}');
      const selected = variants.find(item => item.dataset.case === requested);
      if (!selected) return;
      const slug = selected.dataset.case;
      const cover = links.find(link => link.closest('article').id === slug).querySelector('img');
      const page = selected.content.cloneNode(true);
      const artwork = cover.cloneNode(true);
      artwork.loading = 'eager';
      artwork.alt = page.querySelector('h1').textContent;
      page.querySelector('[data-cover]').append(artwork);
      const title = page.querySelector('h1').textContent + ' · L Monsalve Services';
      const descriptions = ${JSON.stringify(config)};
      const description = descriptions[slug];
      const site = 'https://lmonsalveservices.com';
      const urls = {en:site+'/?case='+slug,es:site+'/es/?caso='+slug};
      const canonical = urls[document.documentElement.lang];
      document.title = title;
      document.querySelector('link[rel="canonical"]').href = canonical;
      for (const tag of document.querySelectorAll('link[hreflang]')) tag.href = urls[tag.hreflang] || urls.en;
      document.querySelector('meta[name="description"]').content = description;
      const meta = {title, description, type:'article', url:canonical, image:site+'/assets/cases/'+slug+'.webp', 'image:alt':title};
      for (const [field,value] of Object.entries(meta)) {
        const tag = document.querySelector('meta[property="og:' + field + '"]');
        if (tag) tag.content = value;
      }
      document.querySelector('script[type="application/ld+json"]')?.remove();
      document.head.append(document.querySelector('#case-skin').content.cloneNode(true));
      document.documentElement.classList.add('lm');
      document.body.replaceChildren(page);
      switch (slug) {
        ${casesByName.join('\n        ')}
      }
    })();
    </script>
    ${end}
`;
  const built = home.replace('  </body>', () => reader+'  </body>');
  if (!built.includes(marker) || built.split(marker).length !== 2) throw new Error('Missing reader slot in ' + file);
  writeFileSync(new URL(file,base),built);
}

for (const es of [false,true]) buildReader(es);
